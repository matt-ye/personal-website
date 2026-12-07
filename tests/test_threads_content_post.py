import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "scripts"))
import threads_content_post as tcp  # noqa: E402


class ThreadsContentPostTests(unittest.TestCase):
    def test_sanitize_topic_tag(self):
        self.assertEqual(tcp.sanitize_topic_tag(" #前瞻設計思考 "), "前瞻設計思考")
        self.assertEqual(tcp.sanitize_topic_tag("a.b"), "")
        self.assertEqual(tcp.sanitize_topic_tag("AI & UX"), "")
        self.assertEqual(tcp.sanitize_topic_tag("x" * 51), "")
        self.assertEqual(tcp.sanitize_topic_tag(""), "")

    def test_parse_issue_markdown_with_images_and_tag(self):
        md = """
# Draft
- Threads 主題標籤：`前瞻設計思考`

### 第 1 則
- 配圖：`https://mattye.dev/social/demo/01.png`
```text
[One More Step] #前瞻設計思考

第一段純文字 Hook
```

### 第 2 則
```text
第二段收尾 https://mattye.dev/projects/one-more-step/demo/
```
"""
        parsed = tcp.parse_issue_markdown(md)
        self.assertEqual(parsed["topic_tag"], "前瞻設計思考")
        self.assertEqual(len(parsed["posts"]), 2)
        self.assertEqual(parsed["posts"][0]["image_url"], "https://mattye.dev/social/demo/01.png")
        self.assertIsNone(parsed["posts"][1]["image_url"])

    def test_parse_issue_markdown_legacy_without_tag(self):
        md = """
### 第 1 則
```text
單則草稿測試
```
"""
        parsed = tcp.parse_issue_markdown(md)
        self.assertEqual(parsed["topic_tag"], "")
        self.assertEqual(len(parsed["posts"]), 1)

    def test_deterministic_posts_constraints(self):
        item = {
            "slug": "demo-post",
            "source_path": "src/content/blog/demo-post.md",
            "title": "測試標題",
            "description": "這是一段測試摘要，用來驗證字數與結構是否符合規範。",
            "series": "One More Step",
            "tags": ["前瞻設計"],
            "headings": ["段落一", "段落二", "段落三"],
            "excerpt": "內文節錄",
            "url": "https://mattye.dev/writing/demo-post/",
            "images": ["https://mattye.dev/social/demo-post/01.png"],
        }
        posts, tag = tcp.build_deterministic_posts(item)
        self.assertEqual(tag, "前瞻設計")
        self.assertEqual(len(posts), 3)
        self.assertNotIn("http", posts[0])
        self.assertIn(item["url"], posts[-1])
        for p in posts:
            self.assertLessEqual(len(p), 460)

    def test_publish_thread_mixed_image_and_text_with_redaction(self):
        calls = []

        def fake_post(url, params, secrets=()):
            calls.append((url, dict(params)))
            if url.endswith("/threads"):
                return {"id": f"cre_{len(calls)}"}
            return {"id": f"pub_{len(calls)}"}

        posts = [
            {"text": "第一則搭配圖片", "image_url": "https://mattye.dev/social/x/01.png"},
            {"text": "第二則純文字接續"},
        ]
        res = tcp.publish_thread(
            posts,
            "123456",
            "SECRET_TOKEN_ABC",
            topic_tag="#前瞻設計",
            post_fn=fake_post,
            sleep_fn=lambda _s: None,
        )
        self.assertTrue(res["published"])
        self.assertEqual(len(res["post_ids"]), 2)
        self.assertEqual(calls[0][1]["media_type"], "IMAGE")
        self.assertEqual(calls[0][1]["image_url"], "https://mattye.dev/social/x/01.png")
        self.assertEqual(calls[0][1]["topic_tag"], "前瞻設計")
        self.assertEqual(calls[2][1]["media_type"], "TEXT")
        self.assertEqual(calls[2][1]["reply_to_id"], res["post_ids"][0])

    def test_publish_thread_rejects_over_500_chars_and_redacts_errors(self):
        over = tcp.publish_thread(["字" * 501], "123", "TOK")
        self.assertFalse(over["published"])
        self.assertEqual(over["reason"], "post_exceeds_char_limit")

        def boom_post(url, params, secrets=()):
            raise RuntimeError(tcp.redact_secret("failed with SECRET_XYZ", *secrets))

        err = tcp.publish_thread(
            [{"text": "ok", "image_url": None}],
            "123",
            "SECRET_XYZ",
            post_fn=boom_post,
            sleep_fn=lambda _s: None,
        )
        self.assertFalse(err["published"])
        self.assertNotIn("SECRET_XYZ", err["reason"])
        self.assertIn("***", err["reason"])


if __name__ == "__main__":
    unittest.main()
