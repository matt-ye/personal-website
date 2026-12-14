"""One-time local helper: get a LinkedIn member token and author URN for scripts/linkedin.py.

Run on your own computer (not in CI). It opens LinkedIn's consent page, catches the
redirect on localhost, exchanges the code server-side, reads `sub` from /v2/userinfo and
stores the token / URN as GitHub Actions secret / variable via `gh`. With --save-user-env
it also writes them to the Windows user environment so local tools can post. The token is
never printed unless you pass --print-token.

    export LINKEDIN_CLIENT_ID=... LINKEDIN_CLIENT_SECRET=...
    python scripts/linkedin_auth.py --repo matt-ye/personal-website --save-user-env
"""
import argparse
from datetime import date, timedelta
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import secrets
import subprocess
import sys
from urllib import parse, request
import webbrowser

AUTHORIZE_URL = "https://www.linkedin.com/oauth/v2/authorization"
TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken"
USERINFO_URL = "https://api.linkedin.com/v2/userinfo"
DEFAULT_REDIRECT = "http://localhost:3000/api/auth/callback/linkedin"
# openid+profile give us `sub` (the author URN); w_member_social lets the token post.
# email is deliberately not requested: the publishing flow never needs it.
SCOPES = "openid profile w_member_social"


def authorize_url(client_id, redirect_uri, state):
    return AUTHORIZE_URL + "?" + parse.urlencode({
        "response_type": "code", "client_id": client_id, "redirect_uri": redirect_uri,
        "state": state, "scope": SCOPES}, quote_via=parse.quote)


def read_callback(query, expected_state):
    params = parse.parse_qs(query)
    if params.get("error"):
        raise ValueError("linkedin_error:" + params["error"][0])
    if not secrets.compare_digest(params.get("state", [""])[0], expected_state):
        raise ValueError("state_mismatch")
    code = params.get("code", [""])[0]
    if not code:
        raise ValueError("missing_code")
    return code


def exchange(code, client_id, client_secret, redirect_uri, opener=request.urlopen):
    data = parse.urlencode({"grant_type": "authorization_code", "code": code,
                            "client_id": client_id, "client_secret": client_secret,
                            "redirect_uri": redirect_uri}).encode()
    req = request.Request(TOKEN_URL, data=data,
                          headers={"Content-Type": "application/x-www-form-urlencoded"})
    with opener(req, timeout=30) as response:
        token = json.load(response)
    if not token.get("access_token"):
        raise ValueError("missing_access_token")
    granted = set((token.get("scope") or "").replace(",", " ").split())
    if granted and "w_member_social" not in granted:
        raise ValueError("w_member_social_not_granted")
    return token


def author_urn(access_token, opener=request.urlopen):
    req = request.Request(USERINFO_URL, headers={"Authorization": "Bearer " + access_token})
    with opener(req, timeout=30) as response:
        sub = json.load(response).get("sub", "")
    if not sub or not all(c.isalnum() or c in "-_" for c in sub):
        raise ValueError("invalid_sub")
    return "urn:li:person:" + sub


def save_user_env(values):
    """Persist values to the Windows user environment (HKCU\\Environment)."""
    import ctypes
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment", 0, winreg.KEY_SET_VALUE) as key:
        for name, value in values.items():
            winreg.SetValueEx(key, name, 0, winreg.REG_SZ, value)
    # Broadcast WM_SETTINGCHANGE so newly started programs see the change.
    send = ctypes.windll.user32.SendMessageTimeoutW
    send.argtypes = [ctypes.c_void_p, ctypes.c_uint, ctypes.c_void_p, ctypes.c_wchar_p,
                     ctypes.c_uint, ctypes.c_uint, ctypes.c_void_p]
    send(0xFFFF, 0x001A, None, "Environment", 0x0002, 5000, None)


def wait_for_code(redirect_uri, state):
    target = parse.urlsplit(redirect_uri)
    if target.hostname not in ("localhost", "127.0.0.1") or target.scheme != "http":
        raise SystemExit("LINKEDIN_REDIRECT_URI 必須是 http://localhost:<port>/… 才能由本機接回呼")
    result = {}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            url = parse.urlsplit(self.path)
            if url.path != target.path:
                self.send_response(404)
                self.end_headers()
                return
            try:
                result["code"] = read_callback(url.query, state)
                message = "授權完成，可以關閉這個分頁回到終端機。"
            except ValueError as exc:
                result["error"] = str(exc)
                message = "授權失敗：" + str(exc)
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write(message.encode())

        def log_message(self, *args):  # keep the code out of the terminal log
            pass

    with HTTPServer((target.hostname, target.port or 80), Handler) as server:
        server.timeout = 300
        while not result:
            server.handle_request()
    if "error" in result:
        raise SystemExit("授權失敗：" + result["error"])
    return result["code"]


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--repo", help="owner/repo；給了就用 gh 寫入 secret 與 variable")
    parser.add_argument("--save-user-env", action="store_true",
                        help="同時寫入 Windows 使用者層環境變數，供本機其他工具發文"
                             "（明文存放，這台電腦上你執行的程式都讀得到）")
    parser.add_argument("--print-token", action="store_true", help="改為把 token 印在終端機（不建議）")
    args = parser.parse_args()
    client_id = os.environ.get("LINKEDIN_CLIENT_ID", "").strip()
    client_secret = os.environ.get("LINKEDIN_CLIENT_SECRET", "").strip()
    redirect_uri = os.environ.get("LINKEDIN_REDIRECT_URI", "").strip() or DEFAULT_REDIRECT
    if not client_id or not client_secret:
        raise SystemExit("請先設定 LINKEDIN_CLIENT_ID 與 LINKEDIN_CLIENT_SECRET")
    if not args.repo and not args.print_token and not args.save_user_env:
        raise SystemExit("請指定 --repo owner/repo（用 gh 寫入）、--save-user-env 或 --print-token")
    if args.save_user_env and sys.platform != "win32":
        raise SystemExit("--save-user-env 目前只支援 Windows")

    state = secrets.token_urlsafe(32)
    url = authorize_url(client_id, redirect_uri, state)
    print("在瀏覽器開啟 LinkedIn 授權頁（若沒自動開，請手動貼上）：\n" + url)
    webbrowser.open(url)
    code = wait_for_code(redirect_uri, state)
    token = exchange(code, client_id, client_secret, redirect_uri)
    urn = author_urn(token["access_token"])
    lifetime = int(token.get("expires_in") or 0)
    if lifetime <= 0:
        raise SystemExit("LinkedIn 沒有回傳 expires_in，無法記錄到期日；未寫入任何地方")
    expires = date.today() + timedelta(seconds=lifetime)
    print("LINKEDIN_AUTHOR_URN =", urn)
    print(f"token 到期日約 {expires.isoformat()}，到期前重跑這支腳本即可。")

    if token.get("refresh_token"):
        print("注意：LinkedIn 這次有回傳 refresh_token，可以改做自動續期（目前腳本未使用）。")

    if args.save_user_env:
        save_user_env({"LINKEDIN_ACCESS_TOKEN": token["access_token"],
                       "LINKEDIN_AUTHOR_URN": urn,
                       "LINKEDIN_TOKEN_EXPIRES": expires.isoformat()})
        print("已寫入使用者層環境變數：LINKEDIN_ACCESS_TOKEN、LINKEDIN_AUTHOR_URN、"
              "LINKEDIN_TOKEN_EXPIRES（新開的終端機才讀得到）")
    if args.repo:
        subprocess.run(["gh", "secret", "set", "LINKEDIN_ACCESS_TOKEN", "--repo", args.repo],
                       input=token["access_token"].encode(), check=True)
        for name, value in (("LINKEDIN_AUTHOR_URN", urn),
                            ("LINKEDIN_TOKEN_EXPIRES", expires.isoformat())):
            subprocess.run(["gh", "variable", "set", name, "--repo", args.repo,
                            "--body", value], check=True)
        print("已寫入 GitHub：secret LINKEDIN_ACCESS_TOKEN、"
              "variable LINKEDIN_AUTHOR_URN、LINKEDIN_TOKEN_EXPIRES")
    if args.print_token:
        print("LINKEDIN_ACCESS_TOKEN =", token["access_token"], file=sys.stderr)


if __name__ == "__main__":
    main()
