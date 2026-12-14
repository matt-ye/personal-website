import io
import os
import sys
import unittest
from contextlib import redirect_stderr
from pathlib import Path
from unittest.mock import Mock, patch
from urllib.error import HTTPError

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import linkedin as li


@patch.dict(os.environ, GITHUB_REPOSITORY="owner/demo", LINKEDIN_AUTHOR_URN="urn:li:person:sample",
            LINKEDIN_VERSION="202611", LINKEDIN_ACCESS_TOKEN="test-token")
class LinkedInTests(unittest.TestCase):
    def setUp(self):
        body = li.draft_body("winter-visit")
        issue = dict(number=5, body=body, user={"login": "github-actions[bot]"})
        self.event = dict(action="labeled", label={"name": "linkedin-approved"},
                          sender={"login": "owner"}, issue=issue)
        self.live = dict(issue, state="open", labels=[{"name": name} for name in li.LABELS[:2]])
        self.send = Mock(side_effect=["urn:li:share:123", "456"])
        self.comments = []

    def api(self, path, *args, body=None):
        if path.endswith("/labels"):
            self.live["labels"] += [{"name": name} for name in body["labels"]]
        elif path.endswith("/comments"):
            self.comments.append(body["body"])
        elif args == ("--method", "DELETE"):
            self.live["labels"].remove({"name": path.split("/")[-1]})
        elif body:
            self.live.update(body)
        return self.live

    def test_slug_and_blocks(self):
        with self.assertRaises(ValueError):
            li.draft_body("../abc")
        with self.assertRaises(ValueError):
            li.split_copy("## LinkedIn post\nmissing fence")
        with self.assertRaises(ValueError):
            li.split_copy("## LinkedIn post\n" + li.FENCE + "text\n" + "x"*3001 + "\n"
                          + li.FENCE + "\n## First comment\n" + li.FENCE + "text\nok\n" + li.FENCE)
        self.assertIn("## First comment", self.live["body"])

    def test_existing_issue_not_duplicated(self):
        api = Mock(return_value=[[{**self.live, "title": "other", "html_url": "sample"}]])
        li.draft("winter-visit", api)
        self.assertEqual(api.call_count, 1)

    def test_draft_needs_no_linkedin_credentials(self):
        api = Mock(side_effect=[[], [[{"name": name} for name in li.LABELS]], {"html_url": "sample"}])
        with patch.dict(os.environ, LINKEDIN_ACCESS_TOKEN=""):
            li.draft("winter-visit", api)
        self.assertEqual(api.call_args.kwargs["body"]["labels"], ["linkedin-draft"])

    def test_only_edited_post_sent(self):
        text = self.live["body"].replace("text\n", "text\n測試 (demo)\n")
        self.event["issue"]["body"] = self.live["body"] = text
        li.publish(self.event, self.api, self.send)
        post, = self.send.call_args_list
        self.assertEqual(post.args[0], "posts")
        self.assertTrue(post.args[1]["commentary"].startswith(r"測試 \(demo\)"))
        self.assertEqual(self.live["state"], "closed")
        self.assertEqual(self.live["labels"], [{"name": "linkedin-published"}])
        li.publish(self.event, self.api, self.send)
        self.assertEqual(self.send.call_count, 1)

    def test_owner_and_current_approval_only(self):
        self.event["sender"]["login"] = "other"
        li.publish(self.event, self.api, self.send)
        self.event["sender"]["login"] = "owner"
        self.live["body"] += "changed"
        with self.assertRaises(SystemExit), redirect_stderr(io.StringIO()):
            li.publish(self.event, self.api, self.send)
        self.live["labels"].pop()
        li.publish(self.event, self.api, self.send)
        self.send.assert_not_called()

    def test_missing_configuration_keeps_draft(self):
        with patch.dict(os.environ, LINKEDIN_ACCESS_TOKEN=""):
            with self.assertRaises(SystemExit), redirect_stderr(io.StringIO()):
                li.publish(self.event, self.api, self.send)
        self.send.assert_not_called()
        self.assertEqual(self.live["state"], "open")
        self.assertEqual(len(self.live["labels"]), 2)

    def test_post_failure_blocks_retry(self):
        self.send.side_effect = HTTPError("", 403, "test-token", {}, None)
        with self.assertRaises(SystemExit), redirect_stderr(io.StringIO()):
            li.publish(self.event, self.api, self.send)
        self.assertIn("403", self.comments[-1])
        self.assertNotIn("test-token", str(self.comments))
        self.assertIn({"name": "linkedin-sending"}, self.live["labels"])
        li.publish(self.event, self.api, self.send)
        self.assertEqual(self.send.call_count, 1)

    def test_ambiguous_post_never_retried(self):
        self.send.side_effect = TimeoutError()
        with self.assertRaises(SystemExit), redirect_stderr(io.StringIO()):
            li.publish(self.event, self.api, self.send)
        li.publish(self.event, self.api, self.send)
        self.assertEqual(self.send.call_count, 1)
