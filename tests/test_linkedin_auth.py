import io
import json
import sys
import unittest
from pathlib import Path
from urllib import parse

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import linkedin_auth as auth


def opener_returning(payload, seen):
    def opener(req, timeout):
        seen.append(req)
        return io.BytesIO(json.dumps(payload).encode())
    return opener


class LinkedInAuthTests(unittest.TestCase):
    def test_authorize_url_matches_oidc_spec(self):
        url = auth.authorize_url("cid", auth.DEFAULT_REDIRECT, "s1")
        parts = parse.urlsplit(url)
        query = parse.parse_qs(parts.query)
        self.assertEqual(parts.netloc + parts.path, "www.linkedin.com/oauth/v2/authorization")
        self.assertEqual(query["scope"], ["openid profile w_member_social"])
        self.assertEqual(query["redirect_uri"], [auth.DEFAULT_REDIRECT])
        self.assertIn("scope=openid%20profile", url)

    def test_callback_requires_matching_state(self):
        self.assertEqual(auth.read_callback("code=abc&state=s1", "s1"), "abc")
        for query in ("code=abc&state=evil", "code=abc", "state=s1", "error=user_cancelled&state=s1"):
            with self.assertRaises(ValueError):
                auth.read_callback(query, "s1")

    def test_exchange_posts_form_server_side(self):
        seen = []
        token = auth.exchange("abc", "cid", "sec", auth.DEFAULT_REDIRECT, opener_returning(
            {"access_token": "t", "expires_in": 5184000, "scope": "openid,profile,w_member_social"}, seen))
        self.assertEqual(token["access_token"], "t")
        req, = seen
        self.assertEqual(req.full_url, auth.TOKEN_URL)
        self.assertEqual(req.get_header("Content-type"), "application/x-www-form-urlencoded")
        self.assertEqual(parse.parse_qs(req.data.decode())["grant_type"], ["authorization_code"])

    def test_exchange_rejects_token_without_posting_scope(self):
        with self.assertRaises(ValueError):
            auth.exchange("abc", "cid", "sec", auth.DEFAULT_REDIRECT,
                          opener_returning({"access_token": "t", "scope": "openid,profile"}, []))

    def test_author_urn_from_userinfo(self):
        seen = []
        self.assertEqual(auth.author_urn("t", opener_returning({"sub": "AbC-12_x"}, seen)),
                         "urn:li:person:AbC-12_x")
        self.assertEqual(seen[0].full_url, "https://api.linkedin.com/v2/userinfo")
        with self.assertRaises(ValueError):
            auth.author_urn("t", opener_returning({"sub": "a b"}, []))


    @unittest.skipUnless(sys.platform == "win32", "Windows user environment only")
    def test_save_user_env_writes_each_value_to_hkcu_environment(self):
        from unittest import mock
        import winreg
        written = {}
        fake_key = mock.MagicMock()
        fake_key.__enter__.return_value = "KEY"
        with mock.patch.object(winreg, "OpenKey", return_value=fake_key) as open_key, \
             mock.patch.object(winreg, "SetValueEx",
                               side_effect=lambda k, n, r, t, v: written.__setitem__(n, (t, v))), \
             mock.patch("ctypes.windll") as windll:
            auth.save_user_env({"LINKEDIN_ACCESS_TOKEN": "tok", "LINKEDIN_AUTHOR_URN": "urn:li:person:x"})
        self.assertEqual(open_key.call_args.args[:2], (winreg.HKEY_CURRENT_USER, "Environment"))
        self.assertEqual(written, {"LINKEDIN_ACCESS_TOKEN": (winreg.REG_SZ, "tok"),
                                   "LINKEDIN_AUTHOR_URN": (winreg.REG_SZ, "urn:li:person:x")})
        self.assertEqual(windll.user32.SendMessageTimeoutW.call_args.args[:4],
                         (0xFFFF, 0x001A, None, "Environment"))


if __name__ == "__main__":
    unittest.main()
