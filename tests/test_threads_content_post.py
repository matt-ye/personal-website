import pathlib
import sys
import unittest
from unittest.mock import Mock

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
            return {"id": str(len(calls))}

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
            status_fn=lambda *_: {"status": "FINISHED"},
            sleep_fn=lambda _s: None,
        )
        self.assertTrue(res["published"])
        self.assertEqual(len(res["post_ids"]), 2)
        self.assertEqual(calls[0][1]["media_type"], "IMAGE")
        self.assertEqual(calls[0][1]["image_url"], "https://mattye.dev/social/x/01.png")
        self.assertEqual(calls[0][1]["topic_tag"], "前瞻設計")
        self.assertEqual(calls[2][1]["media_type"], "TEXT")
        self.assertEqual(calls[2][1]["reply_to_id"], res["post_ids"][0])

    def test_wait_for_media_and_save_each_checkpoint(self):
        snapshots = []
        post = Mock(side_effect=[{"id": "10"}, {"id": "11"}])
        status = Mock(side_effect=[{"status": "IN_PROGRESS"}, {"status": "FINISHED"}])
        res = tcp.publish_thread(
            [{"text": "圖", "image_url": "https://mattye.dev/test.png"}], "1", "TOKEN",
            post_fn=post, status_fn=status, sleep_fn=Mock(), checkpoint=snapshots.append,
        )
        self.assertTrue(res["published"])
        self.assertEqual(status.call_count, 2)
        self.assertEqual(post.call_args.args[1]["creation_id"], "10")
        self.assertEqual(snapshots, [
            {"post_ids": [], "pending": "10"},
            {"post_ids": ["11"], "pending": None},
        ])

    def test_processing_error_expiry_or_timeout_never_publishes(self):
        for state in ["ERROR", "EXPIRED", "IN_PROGRESS"]:
            with self.subTest(state=state):
                post = Mock(return_value={"id": "10"})
                status = Mock(return_value={"status": state, "error_message": "invalid TOKEN"})
                res = tcp.publish_thread(
                    ["第一則", "第二則"], "1", "TOKEN",
                    post_fn=post, status_fn=status, sleep_fn=Mock(),
                )
                self.assertFalse(res["published"])
                self.assertEqual(res["post_ids"], [])
                self.assertTrue(res["stage"])
                self.assertNotIn("TOKEN", str(res))
                self.assertEqual(status.call_count, 5 if state == "IN_PROGRESS" else 1)
                self.assertEqual(post.call_count, 1)

    def test_temporary_failure_retries_are_bounded(self):
        for code, attempts in [(503, 3), (400, 1)]:
            with self.subTest(code=code):
                post = Mock(side_effect=RuntimeError(f"HTTP {code}: temporary"))
                res = tcp.publish_thread(
                    ["貼文"], "1", "TOKEN", post_fn=post, status_fn=Mock(), sleep_fn=Mock(),
                )
                self.assertFalse(res["published"])
                self.assertEqual(post.call_count, attempts)

    def test_resume_reuses_published_container_and_replies_to_recovered_id(self):
        post = Mock(side_effect=[{"id": "22"}, {"id": "30"}, {"id": "33"}])
        status = Mock(side_effect=[{"status": "PUBLISHED"}, {"status": "FINISHED"}])
        res = tcp.publish_thread(
            ["已發", "待取回 ID", "接續回覆"], "1", "TOKEN",
            progress={"post_ids": ["11"], "pending": "20"},
            post_fn=post, status_fn=status, sleep_fn=Mock(),
        )
        self.assertEqual(res["post_ids"], ["11", "22", "33"])
        self.assertTrue(res["published"])
        self.assertEqual(post.call_args_list[0].args[1]["creation_id"], "20")
        reply = post.call_args_list[1].args[1]
        self.assertEqual(reply["text"], "接續回覆")
        self.assertEqual(reply["reply_to_id"], "22")

    def test_failed_checkpoint_stops_before_next_request(self):
        for fail_at in [1, 2]:
            with self.subTest(fail_at=fail_at):
                checkpoint = Mock(side_effect=[None] * (fail_at - 1) + [RuntimeError("offline")])
                post = Mock(side_effect=[{"id": "10"}, {"id": "11"}])
                res = tcp.publish_thread(
                    ["首則", "回覆"], "1", "TOKEN", post_fn=post,
                    status_fn=lambda *_: {"status": "FINISHED"}, sleep_fn=Mock(),
                    checkpoint=checkpoint,
                )
                self.assertFalse(res["published"])
                self.assertEqual(post.call_count, fail_at)
                self.assertEqual(res["post_ids"], [] if fail_at == 1 else ["11"])

    def test_fully_published_checkpoint_does_not_send_anything(self):
        post, status = Mock(), Mock()
        res = tcp.publish_thread(
            ["已發"], "1", "TOKEN", post_fn=post, status_fn=status, sleep_fn=Mock(),
            progress={"post_ids": ["11"], "pending": None},
        )
        self.assertTrue(res["published"])
        self.assertEqual(res["post_ids"], ["11"])
        post.assert_not_called()
        status.assert_not_called()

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
