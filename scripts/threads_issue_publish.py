"""Owner-approved Threads publication with a durable, bot-authored Issue journal."""
import hashlib
import json
import os
import pathlib
import subprocess
import sys

from threads_content_post import parse_issue_markdown, publish_thread

MARKER = "<!-- threads-progress-v1 "


def gh(*args, body=None):
    # Never relay CLI stderr or pass Meta credentials to child processes.
    env = {k: v for k, v in os.environ.items() if not k.startswith("THREADS_")}
    cmd = ["gh", "api", *args]
    if body is not None:
        cmd.extend(["--input", "-"])
    response = subprocess.run(
        cmd, env=env, capture_output=True, timeout=30, check=True,
        input=json.dumps(body).encode() if body is not None else None,
    )
    return json.loads(response.stdout or b"null")


def fingerprint(parsed, user, count):
    payload = [user, parsed["topic_tag"], parsed["posts"][:count]]
    return hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()


def journal(state, parsed, user):
    ids = state["post_ids"]
    count = len(ids) + int(state["pending"] is not None)
    record = dict(state, fingerprint=fingerprint(parsed, user, count))
    return (MARKER + json.dumps(record) + " -->\n"
            + f"Threads 已發布 {len(ids)} 則。貼文 ID：{', '.join(ids) or '尚無'}"
            + ("。下一則已保存容器，等待確認。" if state["pending"] else "。"))


def restore(pages, parsed, user):
    for page in reversed(pages):
        for comment in reversed(page):
            if comment["user"]["login"] != "github-actions[bot]":
                continue
            line = (comment["body"] or "").partition("\n")[0]
            if not line.startswith(MARKER):
                continue
            state = json.loads(line.removeprefix(MARKER).removesuffix(" -->"))
            count = len(state["post_ids"]) + int(state["pending"] is not None)
            if count > len(parsed["posts"]) or (count and state["fingerprint"] != fingerprint(parsed, user, count)):
                raise ValueError("progress_mismatch")
            return state, comment["id"]
    return None, None


def run(event, api=gh, publish=publish_thread):
    repo = os.environ["GITHUB_REPOSITORY"]
    issue = event["issue"]
    if (event["action"] != "labeled" or event["label"]["name"] != "threads-approved"
            or event["sender"]["login"] != repo.split("/")[0] or "pull_request" in issue):
        return 1
    path = f"repos/{repo}/issues/{int(issue['number'])}"
    comments = path + "/comments"
    stage = "approval"
    reason = "github_read_failed"
    ids = []
    index = None
    try:
        live = api(path)
        labels = {label["name"] for label in live["labels"]}
        if (live["state"] != "open"
                or not {"threads-approved", "threads-draft"} <= labels):
            print("No active approval. Skipping.")
            return 0
        if live["body"] != issue["body"]:
            reason = "body_changed_since_approval"
            raise ValueError
        parsed = parse_issue_markdown(live["body"])
        user = os.environ.get("THREADS_USER_ID", "").strip()
        stage = "restore"
        pages = api(comments + "?per_page=100", "--paginate", "--slurp")
        reason = "checkpoint_invalid_or_changed"
        state, checkpoint_id = restore(pages, parsed, user)
        ids = (state or {}).get("post_ids", [])
        if "threads-published" in labels:
            # A previous attempt marked success but failed during GitHub cleanup.
            if not ids or len(ids) != len(parsed["posts"]) or state["pending"] is not None:
                reason = "published_without_matching_checkpoint"
                raise ValueError
            stage = "finalize"
            reason = "github_finalize_failed"
            api(path + "/labels/threads-approved", "--method", "DELETE")
            api(path, "--method", "PATCH", body={"state": "closed"})
            return 0
        stage = "publish"
        reason = "unexpected_failure"

        def save(progress):
            nonlocal checkpoint_id
            body = {"body": journal(progress, parsed, user)}
            if checkpoint_id is None:
                checkpoint_id = api(comments, body=body)["id"]
            else:
                api(f"repos/{repo}/issues/comments/{checkpoint_id}", "--method", "PATCH", body=body)

        result = publish(parsed["posts"], user, os.environ.get("THREADS_ACCESS_TOKEN", "").strip(),
                         topic_tag=parsed["topic_tag"], progress=state, checkpoint=save)
        ids = result["post_ids"]
        if not result["published"]:
            stage = result.get("stage", "validation")
            index = result.get("index")
            reason = "github_checkpoint_failed" if stage == "checkpoint" else result["reason"]
            raise ValueError

        stage = "finalize"
        reason = "github_finalize_failed"
        print(json.dumps(result), flush=True)
        api(comments, body={"body": "已透過 Threads API 發布完成，貼文 ID：" + ", ".join(ids)})
        api(path + "/labels", body={"labels": ["threads-published"]})
        api(path + "/labels/threads-approved", "--method", "DELETE")
        api(path, "--method", "PATCH", body={"state": "closed"})
        return 0
    except Exception:
        # Only fixed stage names, sanitized reason codes and numeric IDs are public.
        summary = {"stage": stage, "index": index, "reason": reason, "post_ids": ids}
        print(json.dumps(summary), file=sys.stderr, flush=True)
        position = f"第 {index} 則" if index else "流程"
        message = (f"Threads {position}失敗（{stage}）：{reason}。已確認 {len(ids)} 則。"
                   "請保留進度留言，核對後由擁有者移除再加回 threads-approved 以續發。")
        try:
            api(comments, body={"body": message})
        except Exception:
            print("Could not post Issue diagnostic. See log above.", file=sys.stderr)
        return 1


if __name__ == "__main__":
    event = json.loads(pathlib.Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8"))
    sys.exit(run(event))
