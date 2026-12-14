"""Create a bilingual draft or publish an owner-approved LinkedIn Issue."""
import argparse
import html
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib import error, request

ROOT = Path(__file__).resolve().parents[1]
FENCE = chr(96) * 3
LABELS = ["linkedin-draft", "linkedin-approved", "linkedin-sending", "linkedin-published"]
MARKER = "<!-- linkedin-draft-v1:"


def split_copy(markdown):
    # One bilingual text post, then one separate first comment.
    block = rf"{FENCE}text\n(.*?)\n{FENCE}"
    text = markdown.replace("\r\n", "\n").strip()
    pair = re.fullmatch(rf"## LinkedIn post\s*\n{block}\s*## First comment\s*\n{block}", text, re.S)
    if not pair or text.count(FENCE) != 4:
        raise ValueError("invalid_blocks")
    post, comment = (part.strip() for part in pair.groups())
    if not post or not comment or len(post) > 3000 or len(comment) > 1250:
        raise ValueError("invalid_length")
    return post, comment


def excerpt(path):
    source = path.read_text(encoding="utf-8")
    title = re.search(r"<h1\b[^>]*>(.*?)</h1>", source, re.S)
    paragraph = re.search(r"<p>(.*?)</p>", source, re.S)
    if not title or not paragraph:
        raise ValueError("provide_copy")
    def plain(match):
        return html.unescape(re.sub(r"<[^>]+>", "", match[1])).strip()
    return f"【{plain(title)}】\n{plain(paragraph)}"


def draft_body(slug, root=ROOT):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,120}", slug):
        raise ValueError("invalid_slug")
    zh = root / f"src/data/static-pages/writing__{slug}.html"
    en = root / f"src/data/translations/{slug}.en.html"
    copy = root / f"social/linkedin/{slug}.md"
    if not (zh.is_file() or (root / f"src/content/blog/{slug}.md").is_file()):
        raise ValueError("missing_article")
    if copy.is_file():
        content = copy.read_text(encoding="utf-8").strip()
    else:
        url = f"writing/{slug}/"
        content = (f"## LinkedIn post\n{FENCE}text\n{excerpt(zh)}\n\n{excerpt(en)}\n\n"
                   f"https://mattye.dev/{url} https://mattye.dev/en/{url}\n{FENCE}\n\n"
                   f"## First comment\n{FENCE}text\n中文 https://mattye.dev/{url}\n"
                   f"English https://mattye.dev/en/{url}\n{FENCE}")
    split_copy(content)
    return (f"{MARKER}{slug} -->\n"
            "請先編輯下方兩段文字。擁有者加上 linkedin-approved 後，會公開發布一篇純文字貼文。首則留言僅供手動貼上。\n\n"
            + content)


def gh(path, *args, body=None):
    cmd = ["gh", "api", f"repos/{os.environ['GITHUB_REPOSITORY']}/{path}", *args]
    if body is not None:
        cmd.extend(["--input", "-"])
    env = {k: v for k, v in os.environ.items() if not k.startswith("LINKEDIN_")}
    response = subprocess.run(cmd, input=json.dumps(body).encode() if body is not None else None,
                              capture_output=True, timeout=40, check=True, env=env)
    return json.loads(response.stdout or b"null")


def draft(slug, api=gh):
    body = draft_body(slug)
    title = f"[LinkedIn] {slug}"
    for page in api("issues?state=all&per_page=100", "--paginate", "--slurp"):
        for item in page:
            if item["user"]["login"] == "github-actions[bot]" and (
                    item["title"] == title or (item.get("body") or "").startswith(f"{MARKER}{slug} -->")):
                print("Existing draft:", item["html_url"])
                return
    labels = {v["name"] for page in api("labels?per_page=100", "--paginate", "--slurp") for v in page}
    for name in LABELS:
        if name not in labels:
            api("labels", body={"name": name, "color": "0A66C2"})
    print(api("issues", body={"title": title, "body": body, "labels": [LABELS[0]]})["html_url"])


def linkedin(path, payload):
    headers = {"Authorization": "Bearer " + os.environ["LINKEDIN_ACCESS_TOKEN"],
               "Linkedin-Version": os.environ["LINKEDIN_VERSION"],
               "X-Restli-Protocol-Version": "2.0.0", "Content-Type": "application/json"}
    req = request.Request("https://api.linkedin.com/rest/" + path,
                          data=json.dumps(payload).encode(), headers=headers)
    with request.urlopen(req, timeout=30) as response:
        if response.status != 201:
            raise ValueError("unexpected_status")
        return response.headers.get("x-restli-id", "")


def publish(event, api=gh, send=linkedin):
    issue = event["issue"]
    owner = os.environ["GITHUB_REPOSITORY"].split("/")[0]
    if (event["action"] != "labeled" or event["sender"]["login"] != owner
            or event["label"]["name"] != "linkedin-approved" or "pull_request" in issue
            or issue["user"]["login"] != "github-actions[bot]"):
        return
    path = f"issues/{int(issue['number'])}"
    live = api(path)
    labels = {v["name"] for v in live["labels"]}
    if (live["state"] != "open" or not set(LABELS[:2]) <= labels
            or labels.intersection(LABELS[2:])):
        return
    stage = "核准版本與草稿格式"
    urn = ""
    try:
        body = live["body"]
        if body != issue["body"] or not body.startswith(MARKER):
            raise ValueError
        post, _ = split_copy(body[body.index("## LinkedIn post"):])
        author = os.environ.get("LINKEDIN_AUTHOR_URN", "")
        stage = "帳號、授權或 API 版本未設定"
        if (not re.fullmatch(r"urn:li:person:[\w-]+", author)
                or not re.fullmatch(r"20\d\d(?:0[1-9]|1[0-2])", os.environ.get("LINKEDIN_VERSION", ""))
                or not os.environ.get("LINKEDIN_ACCESS_TOKEN", "").strip()):
            raise ValueError
        # Durable claim before the external POST. Never auto-retry ambiguous requests.
        stage = "GitHub 發布鎖"
        api(path + "/labels", body={"labels": ["linkedin-sending"]})
        stage = "LinkedIn 本文"
        text = re.sub(r"([\\|{}@\[\]()<>#*_~])", r"\\\1", post)
        result = send("posts", {"author": author, "commentary": text, "visibility": "PUBLIC",
                      "distribution": {"feedDistribution": "MAIN_FEED", "targetEntities": [],
                                       "thirdPartyDistributionChannels": []},
                      "lifecycleState": "PUBLISHED", "isReshareDisabledByAuthor": False})
        if not re.fullmatch(r"urn:li:(?:share|ugcPost):[0-9]+", result):
            raise ValueError
        urn = result
        stage = "GitHub 本文紀錄"
        api(path + "/comments", body={"body": f"LinkedIn 本文已發布：{urn}"})
        api(path + "/labels", body={"labels": ["linkedin-published"]})
        for label in LABELS[:3]:
            api(path + "/labels/" + label, "--method", "DELETE")
        api(path, "--method", "PATCH", body={"state": "closed"})
    except Exception as exc:
        status = f" HTTP {exc.code}" if isinstance(exc, error.HTTPError) else ""
        notice = f"LinkedIn 流程中止（{stage}{status}）。{urn} 請核對實際發布狀態，勿直接重送。"
        print(notice, file=sys.stderr)
        api(path + "/comments", body={"body": notice})
        raise SystemExit(1) from None


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["draft", "publish"])
    args = parser.parse_args()
    if args.mode == "draft":
        draft(os.environ["ARTICLE_SLUG"])
    else:
        publish(json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text(encoding="utf-8")))
