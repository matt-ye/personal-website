#!/usr/bin/env python3
"""
Automate Threads thread-draft generation and HITL-approved publishing for new
articles on matt-ye/personal-website (mattye.dev).

Reference design:
- matt-ye/opengsa scripts/threads_digest.py & docs/THREADS-DIGEST-DESIGN.md
- Standard library only (Python 3.13+): zero third-party pip dependencies.

Safety & HITL rules:
- Never publishes publicly unless `--publish-from-issue-file` is explicitly passed
  without `--dry-run`.
- Always redacts tokens from error messages, logs, and JSON output.
- Enforces Threads limits (<= 500 chars hard cap; <= 460 chars draft soft cap).
"""

from __future__ import annotations

import argparse
import html as html_lib
import json
import os
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE_ORIGIN = "https://mattye.dev"
THREADS_GRAPH_BASE = "https://graph.threads.net/v1.0"
THREADS_REFRESH_URL = "https://graph.threads.net/refresh_access_token"
THREADS_HARD_CHAR_LIMIT = 500
THREADS_SOFT_CHAR_LIMIT = 460
MAX_THREAD_POSTS = 6
DEFAULT_TIMEOUT_SECONDS = 20
BROWSER_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/128.0 Safari/537.36"


def redact_secret(text: str, *secrets: str | None) -> str:
    """Mask any non-empty secrets in logs or error strings."""
    out = str(text)
    for sec in secrets:
        if sec:
            out = out.replace(sec, "***")
    return out


def sanitize_topic_tag(tag: str | None) -> str:
    """Return a Threads API-safe topic_tag, or '' if invalid/empty.

    Threads rules:
    - Strip leading '#' and surrounding whitespace
    - 1..50 characters
    - Must not contain '.' or '&'
    """
    if not tag:
        return ""
    cleaned = tag.strip().lstrip("#").strip()
    if not cleaned or len(cleaned) > 50 or "." in cleaned or "&" in cleaned:
        return ""
    return cleaned


def _http_request(
    url: str,
    *,
    method: str = "GET",
    data: bytes | None = None,
    headers: dict[str, str] | None = None,
    timeout: int = DEFAULT_TIMEOUT_SECONDS,
    secrets: tuple[str | None, ...] = (),
) -> tuple[int, dict[str, Any]]:
    req_headers = {"User-Agent": BROWSER_UA, **(headers or {})}
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            return resp.status, json.loads(raw) if raw.strip() else {}
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace") if exc.fp else ""
        safe_body = redact_secret(body, *secrets)
        raise RuntimeError(f"HTTP {exc.code}: {safe_body[:300]}") from None
    except Exception as exc:
        raise RuntimeError(redact_secret(str(exc), *secrets)) from None


def _post_form(
    url: str,
    params: dict[str, str],
    secrets: tuple[str | None, ...] = (),
) -> dict[str, Any]:
    encoded = urllib.parse.urlencode(params).encode("utf-8")
    _, payload = _http_request(
        url,
        method="POST",
        data=encoded,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        secrets=secrets,
    )
    return payload


def verify_threads_auth(
    user_id: str,
    access_token: str,
    transport=_http_request,
) -> dict[str, Any]:
    """Read-only verification of THREADS_USER_ID and THREADS_ACCESS_TOKEN."""
    if not user_id or not access_token:
        return {"ok": False, "reason": "missing_threads_credentials"}
    qs = urllib.parse.urlencode({"fields": "id,username", "access_token": access_token})
    url = f"{THREADS_GRAPH_BASE}/{urllib.parse.quote(user_id, safe='') }?{qs}"
    try:
        status, data = transport(url, secrets=(access_token,))
        return {
            "ok": status == 200 and str(data.get("id")) == str(user_id),
            "username": data.get("username"),
            "id_match": str(data.get("id")) == str(user_id),
        }
    except Exception as exc:
        return {"ok": False, "reason": redact_secret(str(exc), access_token)}


def refresh_threads_token(
    access_token: str,
    transport=_http_request,
) -> dict[str, Any]:
    """Refresh a 60-day long-lived Threads token via graph.threads.net."""
    if not access_token:
        return {"ok": False, "reason": "missing_access_token"}
    qs = urllib.parse.urlencode(
        {"grant_type": "th_refresh_token", "access_token": access_token}
    )
    url = f"{THREADS_REFRESH_URL}?{qs}"
    try:
        _, data = transport(url, secrets=(access_token,))
        new_tok = data.get("access_token")
        if not new_tok:
            return {"ok": False, "reason": "missing_new_access_token"}
        return {
            "ok": True,
            "access_token": new_tok,
            "token_type": data.get("token_type", "bearer"),
            "expires_in": data.get("expires_in"),
        }
    except Exception as exc:
        return {"ok": False, "reason": redact_secret(str(exc), access_token)}


def parse_frontmatter_markdown(text: str) -> tuple[dict[str, Any], str]:
    """Parse minimal YAML frontmatter from blog markdown without PyYAML."""
    m = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n(.*)$", text, re.S)
    if not m:
        return {}, text
    raw_meta, body = m.group(1), m.group(2)
    meta: dict[str, Any] = {}
    for line in raw_meta.splitlines():
        if ":" not in line or line.lstrip().startswith("#"):
            continue
        key, val = line.split(":", 1)
        key = key.strip()
        val = val.strip()
        if (val.startswith('"') and val.endswith('"')) or (
            val.startswith("'") and val.endswith("'")
        ):
            val = val[1:-1]
        if val.lower() == "true":
            meta[key] = True
        elif val.lower() == "false":
            meta[key] = False
        elif val.startswith("[") and val.endswith("]"):
            items = [x.strip().strip("\"'") for x in val[1:-1].split(",") if x.strip()]
            meta[key] = items
        else:
            meta[key] = val
    return meta, body.strip()


def _strip_markdown(md: str) -> str:
    txt = re.sub(r"```[\s\S]*?```", " ", md)
    txt = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", txt)
    txt = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", txt)
    txt = re.sub(r"^#{1,6}\s+", "", txt, flags=re.M)
    txt = re.sub(r"[*_>`~|-]{1,3}", " ", txt)
    return re.sub(r"\s+", " ", txt).strip()


def _strip_html_fragment(raw_html: str) -> tuple[list[str], str]:
    cleaned = re.sub(r"<(script|style|svg)\b[^>]*>[\s\S]*?</\1>", " ", raw_html, flags=re.I)
    headings = [
        re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", " ", m.group(1)))).strip()
        for m in re.finditer(r"<h[1-3][^>]*>(.*?)</h[1-3]>", cleaned, flags=re.I | re.S)
    ]
    text = html_lib.unescape(re.sub(r"<[^>]+>", " ", cleaned))
    text = re.sub(r"\s+", " ", text).strip()
    return [h for h in headings if h], text


def _read_static_meta_entry(page_key: str, root: pathlib.Path = ROOT) -> dict[str, str]:
    meta_file = root / "src" / "data" / "staticPageMeta.ts"
    if not meta_file.exists():
        return {}
    raw = meta_file.read_text(encoding="utf-8")
    pattern = re.compile(
        rf'["\']?key["\']?\s*:\s*["\']{re.escape(page_key)}["\'](.*?)(?=\n\s*\}})',
        re.S,
    )
    m = pattern.search(raw)
    if not m:
        return {}
    block = m.group(1)
    out: dict[str, str] = {}
    for field in ("route", "title", "description", "ogTitle", "ogDescription", "canonical"):
        fm = re.search(rf'["\']?{field}["\']?\s*:\s*"((?:[^"\\]|\\.)*)"', block)
        if not fm:
            fm = re.search(rf"['\"]?{field}['\"]?\s*:\s*'((?:[^'\\]|\\.)*)'", block)
        if fm:
            out[field] = fm.group(1)
    return out


def _scan_social_images(slug: str, root: pathlib.Path = ROOT) -> list[str]:
    social_dir = root / "public" / "social" / slug
    if not social_dir.is_dir():
        return []
    files = sorted(
        p.name
        for p in social_dir.iterdir()
        if p.is_file() and p.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
    )
    return [f"{SITE_ORIGIN}/social/{slug}/{name}" for name in files]


def _series_display_name(series: str | None) -> str:
    mapping = {
        "one-more-step": "One More Step",
        "hardcore-presentation": "硬核簡報",
        "family-investing": "投資專欄",
        "management-3r": "管理專欄",
        "marketing": "行銷專欄",
    }
    if not series:
        return "Matt Ye 筆記"
    return mapping.get(series, series)


def load_content_item(source_path: pathlib.Path, root: pathlib.Path = ROOT) -> dict[str, Any]:
    """Load article metadata, excerpt, canonical URL, and matching social images."""
    rel = source_path.resolve().relative_to(root.resolve()).as_posix()
    raw = source_path.read_text(encoding="utf-8")

    if rel.startswith("src/content/blog/") and source_path.suffix == ".md":
        slug = source_path.stem
        meta, body = parse_frontmatter_markdown(raw)
        title = str(meta.get("title") or slug)
        desc = str(meta.get("description") or "")
        series = str(meta.get("series") or "隨筆")
        tags = meta.get("tags") if isinstance(meta.get("tags"), list) else []
        headings = re.findall(r"^#{2,3}\s+(.+)$", body, flags=re.M)
        plain = _strip_markdown(body)
        url = f"{SITE_ORIGIN}/writing/{slug}/"
        return {
            "slug": slug,
            "source_path": rel,
            "title": title,
            "description": desc,
            "series": _series_display_name(series),
            "tags": [str(t) for t in tags],
            "headings": [h.strip() for h in headings[:6]],
            "excerpt": plain[:2400],
            "url": url,
            "images": _scan_social_images(slug, root),
        }

    if rel.startswith("src/data/static-pages/") and source_path.suffix == ".html":
        page_key = source_path.stem
        parts = page_key.split("__")
        slug = parts[-1]
        series = parts[1] if len(parts) >= 3 else parts[0]
        smeta = _read_static_meta_entry(page_key, root)
        headings, plain = _strip_html_fragment(raw)
        title = smeta.get("ogTitle") or smeta.get("title") or (headings[0] if headings else slug)
        desc = smeta.get("ogDescription") or smeta.get("description") or plain[:160]
        route = smeta.get("route") or ("/" + "/".join(parts) + "/")
        url = smeta.get("canonical") or f"{SITE_ORIGIN}{route}"
        return {
            "slug": slug,
            "source_path": rel,
            "title": title,
            "description": desc,
            "series": _series_display_name(series),
            "tags": [],
            "headings": headings[:8],
            "excerpt": plain[:2400],
            "url": url,
            "images": _scan_social_images(slug, root),
        }

    raise ValueError(f"Unsupported content source path: {rel}")


def _extract_added_ts_urls(diff_text: str) -> list[str]:
    urls = []
    for line in diff_text.splitlines():
        if line.startswith("+") and not line.startswith("+++"):
            m = re.search(r"url\s*:\s*['\"](/[^'\"]+)['\"]", line)
            if m:
                urls.append(m.group(1))
    return urls


def detect_new_content(
    base_sha: str,
    head_sha: str,
    root: pathlib.Path = ROOT,
    git_runner=subprocess.check_output,
) -> list[dict[str, Any]]:
    """Detect newly added Chinese blog posts or static content pages in base..head."""
    diff_out = git_runner(
        ["git", "-C", str(root), "diff", "--name-status", base_sha, head_sha],
        text=True,
        encoding="utf-8",
    )
    items: list[dict[str, Any]] = []
    seen_urls: set[str] = set()
    ts_watchlist = {"src/data/oneMoreStep.ts", "src/data/marketing.ts", "src/data/essays.ts"}

    added_paths: list[str] = []
    modified_ts: list[str] = []
    for line in diff_out.splitlines():
        parts = line.split("\t")
        if len(parts) < 2:
            continue
        status, path = parts[0], parts[-1].replace("\\", "/")
        if status == "A":
            added_paths.append(path)
        elif status in {"A", "M"} and path in ts_watchlist:
            modified_ts.append(path)

    for rel in added_paths:
        p = root / rel
        if not p.exists():
            continue
        if rel.startswith("src/content/blog/") and not rel.startswith("src/content/blog/en/") and rel.endswith(".md"):
            meta, _ = parse_frontmatter_markdown(p.read_text(encoding="utf-8"))
            if meta.get("draft") is True or meta.get("lang") == "en":
                continue
            item = load_content_item(p, root)
            if item["url"] not in seen_urls:
                seen_urls.add(item["url"])
                items.append(item)
        elif rel.startswith("src/data/static-pages/") and rel.endswith(".html"):
            if not (rel.startswith("src/data/static-pages/projects__") or rel.startswith("src/data/static-pages/writing__")):
                continue
            item = load_content_item(p, root)
            if item["url"] not in seen_urls:
                seen_urls.add(item["url"])
                items.append(item)

    if modified_ts and not items:
        for ts_rel in modified_ts:
            patch = git_runner(
                ["git", "-C", str(root), "diff", "-U0", base_sha, head_sha, "--", ts_rel],
                text=True,
                encoding="utf-8",
            )
            for route in _extract_added_ts_urls(patch):
                key = route.strip("/").replace("/", "__")
                candidate = root / "src" / "data" / "static-pages" / f"{key}.html"
                if candidate.exists():
                    item = load_content_item(candidate, root)
                    if item["url"] not in seen_urls:
                        seen_urls.add(item["url"])
                        items.append(item)

    return items


def _clean_llm_json(raw_text: str) -> dict[str, Any] | None:
    cleaned = re.sub(r"<think>[\s\S]*?</think>", "", raw_text).strip()
    m = re.search(r"\{[\s\S]*\}", cleaned)
    if not m:
        return None
    try:
        parsed = json.loads(m.group(0))
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        return None


def _valid_generated_posts(posts: Any, canonical_url: str) -> list[str] | None:
    if not isinstance(posts, list) or not (2 <= len(posts) <= 4):
        return None
    out: list[str] = []
    for idx, p in enumerate(posts):
        if not isinstance(p, str):
            return None
        s = p.strip()
        if not s or len(s) > THREADS_SOFT_CHAR_LIMIT:
            return None
        if idx == 0 and ("http://" in s or "https://" in s):
            return None
        out.append(s)
    if canonical_url and canonical_url not in out[-1]:
        candidate = f"{out[-1]}\n\n{canonical_url}"
        if len(candidate) > THREADS_SOFT_CHAR_LIMIT:
            return None
        out[-1] = candidate
    return out


def _pick_groq_model(key: str, transport=_http_request) -> str:
    """Query Groq /models first (fallback to verified defaults) per API inventory discipline."""
    preferred = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"]
    try:
        _, payload = transport(
            "https://api.groq.com/openai/v1/models",
            headers={"Authorization": f"Bearer {key}"},
            secrets=(key,),
        )
        available = {
            m.get("id")
            for m in payload.get("data", [])
            if isinstance(m, dict) and isinstance(m.get("id"), str) and "whisper" not in m["id"]
        }
        for candidate in preferred:
            if candidate in available:
                return candidate
        if available:
            return sorted(available)[0]
    except Exception:
        pass
    return "openai/gpt-oss-20b"


def _generate_posts_via_llm(item: dict[str, Any]) -> tuple[list[str], str, str] | None:
    """Try Groq -> Mistral -> OpenRouter to condense an article into a Threads thread."""
    prompt = (
        "請把以下文章改寫成適合手機閱讀的 Threads 多段串文（共 3 到 4 則），輸出純 JSON。\n"
        "格式：{\"topic_tag\": \"純文字標籤\", \"posts\": [\"第1則\", \"第2則\", \"第3則\"]}\n"
        "嚴格規則：\n"
        "1. 繁體中文（臺灣用語）＋全形標點「，。：；！？「」（）」，口語自然、不加 AI 套話。\n"
        "2. 每則嚴格 <= 430 字元（硬上限 500）。\n"
        f"3. 第 1 則開頭必須為 `[{item['series']}] #<主題>`，點出痛點並引導往下看，且**絕不可包含 http 網址**。\n"
        f"4. 最後一則簡短收尾並附上唯一導流網址 `{item['url']}` 與 2 到 3 個 hashtag。\n"
        "5. `topic_tag` 為純文字，1-20 字，不含 #、. 或 &。\n\n"
        f"標題：{item['title']}\n"
        f"摘要：{item['description']}\n"
        f"小標：{' | '.join(item['headings'][:6])}\n"
        f"內文節錄：{item['excerpt'][:1400]}"
    )

    groq_key = os.environ.get("GROQ_API_KEY", "").strip()
    providers: list[tuple[str, str, str, str | None]] = [
        (
            "groq",
            groq_key,
            "https://api.groq.com/openai/v1/chat/completions",
            _pick_groq_model(groq_key) if groq_key else None,
        ),
        (
            "mistral",
            os.environ.get("MISTRAL_API_KEY", "").strip(),
            "https://api.mistral.ai/v1/chat/completions",
            "mistral-small-latest",
        ),
        (
            "openrouter",
            os.environ.get("OPENROUTER_API_KEY", "").strip(),
            "https://openrouter.ai/api/v1/chat/completions",
            "nvidia/nemotron-3-nano-30b-a3b:free",
        ),
    ]

    for name, key, endpoint, model in providers:
        if not key or not model:
            continue
        body = json.dumps(
            {
                "model": model,
                "temperature": 0.4,
                "messages": [
                    {"role": "system", "content": "你是謹慎的技術寫作編輯，只輸出合法 JSON。"},
                    {"role": "user", "content": prompt},
                ],
            }
        ).encode("utf-8")
        try:
            _, resp = _http_request(
                endpoint,
                method="POST",
                data=body,
                headers={
                    "Authorization": f"Bearer {key}",
                    "Content-Type": "application/json",
                },
                secrets=(key,),
            )
            content = resp["choices"][0]["message"]["content"]
            parsed = _clean_llm_json(content)
            if not parsed:
                continue
            valid_posts = _valid_generated_posts(parsed.get("posts"), item["url"])
            if valid_posts:
                tag = sanitize_topic_tag(parsed.get("topic_tag")) or sanitize_topic_tag(item["series"])
                return valid_posts, tag, name
        except Exception:
            continue
    return None


def build_deterministic_posts(item: dict[str, Any]) -> tuple[list[str], str]:
    """Build a reliable 3-post Threads thread directly from article metadata and headings."""
    topic_tag = sanitize_topic_tag(item["tags"][0] if item.get("tags") else item["series"]) or "新文章筆記"
    series = item["series"]
    title = item["title"]
    desc = item["description"].strip()
    headings = [h for h in item.get("headings", []) if h != title][:4]

    p1 = (
        f"[{series}] #{topic_tag}\n\n"
        f"剛在個人網站整理完這篇：\n「{title}」\n\n"
        f"{desc[:180]}\n\n"
        "把重點拆成幾個段落，往下看 👇"
    )
    bullets = "\n\n".join(f"{i}. {h}" for i, h in enumerate(headings, 1)) if headings else item["excerpt"][:240]
    p2 = f"這篇主要拆解幾個核心環節：\n\n{bullets}"
    p3 = (
        f"完整版筆記、圖解與延伸資料都放在網站上，歡迎有需要的人參考或討論：\n\n"
        f"{item['url']}\n\n"
        f"#{topic_tag} #MattYe筆記"
    )

    posts = [p[:THREADS_SOFT_CHAR_LIMIT] for p in (p1, p2, p3)]
    return posts, topic_tag


def format_issue_markdown(
    item: dict[str, Any],
    posts: list[str],
    topic_tag: str,
    generator: str,
) -> str:
    """Format an editable HITL GitHub Issue markdown document."""
    images = item.get("images") or []
    lines = [
        f"# Threads 發文草稿｜{item['title']}",
        "",
        f"- 原文網址：{item['url']}",
        f"- 來源檔案：`{item['source_path']}`",
        f"- 產生方式：`{generator}`",
        f"- Threads 主題標籤：`{sanitize_topic_tag(topic_tag) or 'MattYe筆記'}`",
        f"- 建議則數：{len(posts)} 則",
        "",
        "## 人工審核說明",
        "1. 可直接編輯下方各則 ```` ```text ... ``` ```` 內文、配圖網址或上方的 `Threads 主題標籤`。",
        "2. 每則須 <= 500 字元；**第 1 則建議保留純文字或搭配首圖、不放 http 連結**。",
        "3. 確認無誤後加上標籤 **`threads-approved`** 即自動發布至 Threads；若不發布，直接關閉本 Issue 即可。",
        "",
        "## 串文草稿",
        "",
    ]
    for idx, post in enumerate(posts, 1):
        img = images[idx - 1] if idx - 1 < len(images) else ""
        lines.append(f"### 第 {idx} 則（{len(post)} 字元）")
        if img:
            lines.append(f"- 配圖：`{img}`")
        lines.extend(["```text", post, "```", ""])
    return "\n".join(lines)


def parse_issue_markdown(markdown_text: str) -> dict[str, Any]:
    """Extract editable posts, optional per-post image URLs, and topic_tag from an Issue."""
    tag_match = re.search(r"Threads 主題標籤：\s*`([^`]+)`", markdown_text)
    topic_tag = sanitize_topic_tag(tag_match.group(1)) if tag_match else ""

    posts: list[dict[str, str | None]] = []
    # Find each ```text ... ``` block and inspect the preceding heading/bullet section for image URLs
    matches = list(re.finditer(r"```text\r?\n(.*?)\r?\n```", markdown_text, re.S))
    prev_end = 0
    for m in matches:
        header_chunk = markdown_text[prev_end : m.start()]
        prev_end = m.end()
        img_match = re.search(
            r"(?:配圖|image)\s*[：:]\s*`?(https://[^\s`]+)`?",
            header_chunk,
            re.I,
        )
        text = m.group(1).strip()
        if text:
            posts.append({"text": text, "image_url": img_match.group(1) if img_match else None})

    return {"topic_tag": topic_tag, "posts": posts}


def container_status(container_id: str, access_token: str) -> dict[str, Any]:
    _, data = _http_request(
        f"{THREADS_GRAPH_BASE}/{container_id}?fields=status,error_message",
        headers={"Authorization": f"Bearer {access_token}"},
        secrets=(access_token,),
    )
    return data


def _retry(operation, sleep_fn):
    """Retry only transient errors. Publishing always reuses the saved creation ID."""
    for attempt in range(3):
        try:
            return operation()
        except (RuntimeError, OSError) as exc:
            msg = str(exc)
            transient = (
                isinstance(exc, (TimeoutError, ConnectionError))
                or re.match(r"HTTP (408|429|5\d\d):", msg)
                or re.search(r'"is_transient"\s*:\s*true', msg)
                or re.search(r"timed out|connection reset|temporarily unavailable|remote end closed", msg, re.I)
            )
            if not transient or attempt == 2:
                raise
            sleep_fn(2 ** (attempt + 1))


def _publish_error(exc: Exception, token: str) -> str:
    # Do not echo Graph response bodies, request URLs or user-generated text.
    msg = redact_secret(str(exc), token, urllib.parse.quote_plus(token))
    http = re.match(r"HTTP (\d{3}):", msg)
    if http:
        codes = re.findall(r'"(code|error_subcode)"\s*:\s*(\d+)', msg)
        return "HTTP " + http[1] + "".join(f" {k}={v}" for k, v in codes)
    if re.fullmatch(r"container_(?:ERROR|EXPIRED)(?: [A-Z_]{1,60})?|processing_timeout|unexpected_status|missing_(?:creation|published)_id", msg):
        return msg
    if "timed out" in msg.lower() or isinstance(exc, TimeoutError):
        return "network_timeout"
    return type(exc).__name__ + " ***"


def publish_thread(
    posts: list[dict[str, str | None]] | list[str],
    user_id: str,
    access_token: str,
    *,
    topic_tag: str | None = None,
    dry_run: bool = False,
    post_fn=_post_form,
    sleep_fn=time.sleep,
    status_fn=container_status,
    progress=None,
    checkpoint=None,
) -> dict[str, Any]:
    """Publish a multi-post Threads thread (TEXT or IMAGE + reply chain)."""
    normalized: list[dict[str, str | None]] = [
        {"text": p, "image_url": None} if isinstance(p, str) else p for p in posts
    ]
    if not normalized:
        return {"published": False, "reason": "no_posts", "post_ids": []}
    if len(normalized) > MAX_THREAD_POSTS:
        return {"published": False, "reason": "post_count_exceeds_cap", "post_ids": []}
    for p in normalized:
        if not p["text"] or len(p["text"]) > THREADS_HARD_CHAR_LIMIT:
            return {"published": False, "reason": "post_exceeds_char_limit", "post_ids": []}

    clean_tag = sanitize_topic_tag(topic_tag)
    if dry_run:
        return {
            "published": False,
            "dry_run": True,
            "reason": "dry_run",
            "post_count": len(normalized),
            "topic_tag": clean_tag or None,
            "post_ids": [],
        }

    if not user_id or not access_token:
        return {"published": False, "reason": "missing_threads_credentials", "post_ids": []}

    user_seg = urllib.parse.quote(user_id, safe="")
    create_url = f"{THREADS_GRAPH_BASE}/{user_seg}/threads"
    publish_url = f"{THREADS_GRAPH_BASE}/{user_seg}/threads_publish"
    published_ids = list((progress or {}).get("post_ids", []))
    pending = (progress or {}).get("pending")
    if (len(published_ids) + int(pending is not None) > len(normalized)
            or any(not re.fullmatch(r"[0-9]+", str(v)) for v in published_ids + ([pending] if pending is not None else []))):
        return {"published": False, "reason": "invalid_progress", "post_ids": []}

    def save():
        if checkpoint:
            checkpoint({"post_ids": published_ids.copy(), "pending": pending})

    for idx in range(len(published_ids), len(normalized)):
        entry = normalized[idx]
        img = (entry.get("image_url") or "").strip()
        params = {
            "media_type": "IMAGE" if img else "TEXT",
            "text": entry["text"] or "",
            "access_token": access_token,
        }
        if img:
            params["image_url"] = img
        if clean_tag:
            params["topic_tag"] = clean_tag
        if published_ids:
            params["reply_to_id"] = published_ids[-1]

        stage = "create"
        try:
            if pending is None:
                created = _retry(lambda: post_fn(create_url, params, secrets=(access_token,)), sleep_fn)
                pending = str(created.get("id", ""))
                if not re.fullmatch(r"[0-9]+", pending):
                    raise RuntimeError("missing_creation_id")
                stage = "checkpoint"
                save()

            stage = "status"
            for poll in range(5):
                if poll:
                    sleep_fn(60)
                data = _retry(lambda: status_fn(pending, access_token), sleep_fn)
                status = data.get("status")
                if status in ("FINISHED", "PUBLISHED"):
                    break
                if status in ("ERROR", "EXPIRED"):
                    # Meta has confirmed this container cannot publish.
                    pending = None
                    stage = "checkpoint"
                    save()
                    stage = "status"
                    detail = str(data.get("error_message") or "")
                    suffix = " " + detail if re.fullmatch(r"[A-Z_]{1,60}", detail) else ""
                    raise RuntimeError(f"container_{status}{suffix}")
                if status != "IN_PROGRESS":
                    raise RuntimeError("unexpected_status")
            else:
                raise RuntimeError("processing_timeout")

            # Meta returns the original post ID for an already published container.
            stage = "publish"
            result = _retry(lambda: post_fn(
                publish_url, {"creation_id": pending, "access_token": access_token},
                secrets=(access_token,),
            ), sleep_fn)
            post_id = str(result.get("id", ""))
            if not re.fullmatch(r"[0-9]+", post_id):
                raise RuntimeError("missing_published_id")
            published_ids.append(post_id)
            pending = None
            stage = "checkpoint"
            save()
        except Exception as exc:
            return {"published": False, "reason": _publish_error(exc, access_token),
                    "stage": stage, "index": idx + 1, "post_ids": published_ids}

    return {"published": True, "reason": "ok", "post_ids": published_ids,
            "topic_tag": clean_tag or None}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="personal-website Threads draft & HITL publisher")
    parser.add_argument("--verify-auth", action="store_true", help="唯讀驗證 Threads 憑證與 LLM 環境變數狀態")
    parser.add_argument("--refresh-token", action="store_true", help="刷新 60 天 Threads 長效權杖")
    parser.add_argument("--token-output-file", type=pathlib.Path, default=None, help="寫入刷新後權杖的檔案路徑")
    parser.add_argument("--detect-new-content", action="store_true", help="偵測指定 git 區間內新增的中文文章")
    parser.add_argument("--base", default="HEAD~1", help="git diff base SHA")
    parser.add_argument("--head", default="HEAD", help="git diff head SHA")
    parser.add_argument("--generate-draft", action="store_true", help="從指定內容檔案產生 Threads 串文草稿與 issue.md")
    parser.add_argument("--source", type=pathlib.Path, default=None, help="文章原始檔案路徑")
    parser.add_argument("--repo-root", type=pathlib.Path, default=ROOT, help="網站 repo 根目錄（預設為腳本所屬 repo）")
    parser.add_argument("--output", type=pathlib.Path, default=pathlib.Path("work/threads-draft"), help="草稿輸出資料夾")
    parser.add_argument("--publish-from-issue-file", type=pathlib.Path, default=None, help="從審核通過的 Issue Markdown 檔發布")
    parser.add_argument("--dry-run", action="store_true", help="只驗證解析與字數，不實際呼叫 Threads 發布端點")

    args = parser.parse_args(argv)
    user_id = os.environ.get("THREADS_USER_ID", "").strip()
    token = os.environ.get("THREADS_ACCESS_TOKEN", "").strip()

    if args.verify_auth:
        res = verify_threads_auth(user_id, token)
        res["llm_keys"] = {
            "GROQ_API_KEY": bool(os.environ.get("GROQ_API_KEY", "").strip()),
            "MISTRAL_API_KEY": bool(os.environ.get("MISTRAL_API_KEY", "").strip()),
            "OPENROUTER_API_KEY": bool(os.environ.get("OPENROUTER_API_KEY", "").strip()),
        }
        print(json.dumps(res, ensure_ascii=False))
        return 0 if res.get("ok") else 1

    if args.refresh_token:
        refreshed = refresh_threads_token(token)
        if refreshed.get("ok") and args.token_output_file:
            args.token_output_file.parent.mkdir(parents=True, exist_ok=True)
            args.token_output_file.write_text(refreshed["access_token"], encoding="utf-8")
        safe_out = {k: v for k, v in refreshed.items() if k != "access_token"}
        print(json.dumps(safe_out, ensure_ascii=False))
        return 0 if refreshed.get("ok") else 1

    if args.detect_new_content:
        items = detect_new_content(args.base, args.head, root=ROOT)
        print(json.dumps({"items": items}, ensure_ascii=False))
        return 0

    if args.generate_draft:
        if not args.source or not args.source.exists():
            print(json.dumps({"ok": False, "reason": "source_not_found"}, ensure_ascii=False))
            return 1
        item = load_content_item(args.source, root=args.repo_root)
        llm_res = _generate_posts_via_llm(item)
        if llm_res:
            posts, topic_tag, generator = llm_res
        else:
            posts, topic_tag = build_deterministic_posts(item)
            generator = "deterministic-template"

        args.output.mkdir(parents=True, exist_ok=True)
        issue_md = format_issue_markdown(item, posts, topic_tag, generator)
        draft_payload = {
            "item": item,
            "topic_tag": topic_tag,
            "generator": generator,
            "posts": [
                {
                    "text": p,
                    "image_url": item["images"][idx] if idx < len(item["images"]) else None,
                }
                for idx, p in enumerate(posts)
            ],
        }
        (args.output / "draft.json").write_text(
            json.dumps(draft_payload, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        (args.output / "issue.md").write_text(issue_md, encoding="utf-8")
        print(
            json.dumps(
                {
                    "ok": True,
                    "title": item["title"],
                    "url": item["url"],
                    "topic_tag": topic_tag,
                    "generator": generator,
                    "post_count": len(posts),
                    "image_count": len(item["images"]),
                },
                ensure_ascii=False,
            )
        )
        return 0

    if args.publish_from_issue_file:
        body = args.publish_from_issue_file.read_text(encoding="utf-8")
        parsed = parse_issue_markdown(body)
        res = publish_thread(
            parsed["posts"],
            user_id,
            token,
            topic_tag=parsed["topic_tag"],
            dry_run=args.dry_run,
        )
        print(json.dumps(res, ensure_ascii=False))
        if args.dry_run:
            return 0 if res.get("dry_run") else 1
        return 0 if res.get("published") else 1

    parser.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
