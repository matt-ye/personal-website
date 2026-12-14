import io
import os
import pathlib
import sys
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest.mock import Mock, patch

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "scripts"))
import threads_issue_publish as runner
import threads_content_post as tcp


@patch.dict(os.environ, GITHUB_REPOSITORY="owner/repo", THREADS_USER_ID="123",
            THREADS_ACCESS_TOKEN="secret-value")
class IssueTests(unittest.TestCase):
    def setUp(self):
        body = "```text\nfirst\n```\n配圖：https://example.org/p.png\n```text\nsecond\n```"
        self.event = {"action": "labeled", "label": {"name": "threads-approved"},
                      "sender": {"login": "owner"}, "issue": {"number": 8, "body": body}}
        self.live = {"state": "open", "body": body,
                     "labels": [{"name": "threads-draft"}, {"name": "threads-approved"}]}
        self.comments = []
        self.meta = Mock()
        self.status = Mock(return_value={"status": "FINISHED"})
        self.log = io.StringIO()

    def api(self, path, *args, body=None):
        if path.endswith("/comments?per_page=100"):
            return [[], self.comments]
        if path.endswith("/comments"):
            comment = dict(body, id=len(self.comments)+1, user={"login": "github-actions[bot]"})
            self.comments.append(comment)
            return comment
        if "/issues/comments/" in path:
            self.comments[int(path.split("/")[-1])-1].update(body)
        elif body and "state" in body:
            self.live.update(body)
        return self.live

    def execute(self):
        def publish(*args, **kwargs):
            return tcp.publish_thread(*args, **kwargs, post_fn=self.meta,
                                      status_fn=self.status, sleep_fn=Mock())
        with redirect_stderr(self.log), redirect_stdout(self.log):
            return runner.run(self.event, self.api, publish)

    def test_resume_second_after_timeout_with_same_container(self):
        self.meta.side_effect = [{"id": "10"}, {"id": "11"}, {"id": "20"}] + [
            RuntimeError('HTTP 503: {"code": 2, "message":"secret-value"}')] * 3
        self.assertEqual(self.execute(), 1)
        self.assertEqual(self.live["state"], "open")
        self.assertIn("第 2 則", self.comments[-1]["body"])
        self.assertIn("503 code=2", self.log.getvalue())
        self.assertNotIn("secret-value", self.log.getvalue() + str(self.comments))
        self.assertEqual(self.meta.call_args_list[2].args[1]["reply_to_id"], "11")
        self.assertEqual([c.args[1]["creation_id"] for c in self.meta.call_args_list[-3:]], ["20"]*3)
        self.status.return_value = {"status": "PUBLISHED"}
        self.meta.side_effect = [{"id": "21"}]
        self.assertEqual(self.execute(), 0)
        self.assertEqual(self.meta.call_count, 7)
        self.assertEqual(self.meta.call_args.args[1]["creation_id"], "20")
        self.assertIn("11, 21", self.comments[-1]["body"])
        self.assertEqual(self.live["state"], "closed")

    def test_cleanup_after_success_does_not_republish(self):
        self.live["labels"].append({"name": "threads-published"})
        self.assertEqual(self.execute(), 1)
        parsed = tcp.parse_issue_markdown(self.live["body"])
        state = {"post_ids": ["11", "21"], "pending": None}
        self.api("/comments", body={"body": runner.journal(state, parsed, "123")})
        self.assertEqual(self.execute(), 0)
        self.assertEqual(self.live["state"], "closed")
        self.meta.assert_not_called()

    def test_approval_guard(self):
        self.live["body"] += "edit"
        self.assertEqual(self.execute(), 1)
        self.live["labels"].pop()
        self.assertEqual(self.execute(), 0)
        self.event["sender"]["login"] = "outsider"
        self.assertEqual(self.execute(), 1)
        self.meta.assert_not_called()

    def test_confirmed_failure_can_fix_unsent_image_but_not_sent_text(self):
        self.meta.side_effect = [{"id": "10"}, {"id": "11"}, {"id": "20"}]
        self.status.side_effect = [{"status": "FINISHED"}, {"status": "ERROR"}]
        self.assertEqual(self.execute(), 1)
        original = self.live["body"]
        self.live["body"] = self.event["issue"]["body"] = original.replace("first", "edit")
        self.assertEqual(self.execute(), 1)
        self.assertIn("checkpoint_invalid_or_changed", self.comments[-1]["body"])
        self.live["body"] = self.event["issue"]["body"] = original.replace("p.png", "new.jpg")
        self.meta.side_effect = [{"id": "30"}, {"id": "31"}]
        self.status.side_effect = [{"status": "FINISHED"}]
        self.assertEqual(self.execute(), 0)
        self.assertEqual(self.meta.call_args_list[-2].args[1]["reply_to_id"], "11")

    def test_timeout_preserves_pending_and_ignores_non_bot_comments(self):
        self.comments.append({"user": {"login": "anyone"}, "body": runner.MARKER + "junk"})
        self.status.return_value = {"status": "IN_PROGRESS"}
        self.meta.return_value = {"id": "10"}
        self.assertEqual(self.execute(), 1)
        self.assertEqual(self.status.call_count, 5)
        self.assertEqual(self.meta.call_count, 1)
        self.assertIn('"pending": "10"', self.comments[1]["body"])
        self.assertIn("processing_timeout", self.comments[-1]["body"])
