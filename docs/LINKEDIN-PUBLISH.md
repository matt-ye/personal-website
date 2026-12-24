# LinkedIn 雙語貼文工作流程

## 編輯與審核

1. 在 GitHub Actions 打開 **LinkedIn article draft and owner approval**。由 repo 擁有者在 `main` 選 Run workflow，輸入 Writing 文章的 slug，例如 `winter-visit`。這一步只會建立公開的 GitHub Issue，無須 LinkedIn 憑證。避免放入私人訊息、未公開素材、相簿下載密碼或私人分享連結。
2. 流程優先採用 `social/linkedin/<slug>.md`，若無文案，讀 `src/data/static-pages/writing__<slug>.html` 及 `src/data/translations/<slug>.en.html` 的 h1 與第一段無屬性 p 作為摘錄。Markdown 文章需先備妥自訂文案。相同文章若已有機器人草稿，會顯示既有 Issue 網址，不覆蓋編輯，也不因關閉重建。
3. 在 Issue 直接編輯兩個文字區塊。建議先寫一個具體情境和一個判斷，再以短段落補上實作發現，英文保留相同事實。主文放文章和作品連結，首則留言可補主辦人觀點。分開放連結是版面偏好，曝光成效待觀察。此版只支援公開純文字貼文，首則留言僅供手動貼上，沒有代傳照片、影片、人物標註或排程。
4. 核對全文、連結、署名和素材授權，確認要公開發布後，**僅由擁有者**加上 `linkedin-approved`。流程只接受機器人產生、仍開啟且帶 `linkedin-draft` 的草稿。若核准後內容已變更則中止。請勿手動移除開頭識別碼。

自訂 Markdown 檔從下列第一個標題開始。中文和英文在同一篇，兩段分別限制在 3000 和 1250 個字元。

````markdown
## LinkedIn post
```text
【標題】
中文正文

English copy
```

## First comment
```text
中文 https://mattye.dev/writing/winter-visit/
English https://mattye.dev/en/writing/winter-visit/
```
````

## 取得 token 與作者 URN（每 60 天一次，在自己電腦上跑）

LinkedIn 的 OpenID Connect 只負責「你是誰」（回傳 `sub`），能發文的是另一個產品給的 `w_member_social`。兩個都要開，才拿得到可發文的 token 與 `urn:li:person:<sub>`。

1. [Developer Portal](https://www.linkedin.com/developers/apps) 建立 App（需關聯一個 LinkedIn Page）。
2. Products 分頁申請 **Sign In with LinkedIn using OpenID Connect** 與 **Share on LinkedIn**。
3. Auth 分頁的 Authorized redirect URLs 加入 `http://localhost:3000/api/auth/callback/linkedin`。
4. 本機執行（需已登入的 `gh`）：

   ```bash
   export LINKEDIN_CLIENT_ID=… LINKEDIN_CLIENT_SECRET=…
   python scripts/linkedin_auth.py --repo matt-ye/personal-website
   ```

   腳本開瀏覽器到授權頁、在 localhost 接回呼並比對 `state`、在本機換 token、讀 `/v2/userinfo` 的 `sub`，再用 `gh` 寫入 secret `LINKEDIN_ACCESS_TOKEN` 與 variables `LINKEDIN_AUTHOR_URN`、`LINKEDIN_TOKEN_EXPIRES`（到期日）。token 不會印出來（除非加 `--print-token`）。

5. 要讓本機其他工具也能發文，加 `--save-user-env`（僅 Windows）：同一次授權會把 `LINKEDIN_ACCESS_TOKEN`、`LINKEDIN_AUTHOR_URN`、`LINKEDIN_TOKEN_EXPIRES` 寫進使用者層環境變數，新開的終端機才讀得到。使用者層環境變數是明文，這台電腦上你執行的程式都讀得到，而這把 token 可以用你的名義發文；不想承擔就不要加這個參數，只留 GitHub 那份。把 `LINKEDIN_CLIENT_ID` 與 `LINKEDIN_CLIENT_SECRET` 也設在使用者層（同樣是明文，介意就每次續期時才臨時設定），之後續期只要一行指令加按一次允許：

   ```powershell
   python scripts/linkedin_auth.py --repo matt-ye/personal-website --save-user-env
   ```

- **不申請 `email`**：發文用不到，不多拿資料。
- **不用舊端點 `/v2/me` 與 `r_liteprofile`**：OIDC 權限下會 403，一律走 `/v2/userinfo`。
- **Client Secret 不進 repo、不進 GitHub**：只有換 token 這一步用到，而這一步在本機做。GitHub 上只存換出來的 token。
- **token 約 60 天到期，沒有 refresh token**，所以無法在 CI 全自動續期，一定要本人按一次允許。腳本會印出到期日並存成 `LINKEDIN_TOKEN_EXPIRES`；`linkedin-token-reminder.yml` 每週一檢查，到期前 14 天內開一張提醒 Issue。到期後發布會在 Issue 留言 `HTTP 401`，重跑上面的指令即可。若哪天腳本印出「有回傳 refresh_token」，代表 App 取得了續期資格，可以改做自動續期。
- 本站是靜態網站，沒有「用 LinkedIn 登入」的需求，所以不做網站端的登入流程，只用這支腳本取一次授權。

## 發布設定與故障處理

- GitHub Actions secret `LINKEDIN_ACCESS_TOKEN` 存個人授權的 OAuth token。Variables `LINKEDIN_AUTHOR_URN` 為相符的 `urn:li:person:…`，`LINKEDIN_VERSION` 為應用程式可用的六位年月版本。使用前依[版本清單](https://learn.microsoft.com/en-us/linkedin/marketing/versioning)核對支援狀態。
- [Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api) 列出個人發文權限 `w_member_social`。主文依 [little 格式](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/little-text-format) 跳脫保留字元。
- 設定缺漏會留下草稿並中止。若尚未送出，補齊後由擁有者移除再加核准標籤。開始送出前標記 `linkedin-sending`；遇到逾時、回應異常時保留鎖定，先在 LinkedIn 核對發送結果。若文章已上線，標記 `linkedin-published` 並關閉。若確認完全沒有發出，才移除 `linkedin-sending` 並重新核准。成功時自動記下貼文 URN，標記已發布並關閉。
- 離線測試 `python -B -m unittest discover -s tests -p 'test_linkedin*.py'` 使用模擬的 GitHub 與 LinkedIn 回應，不能驗證帳號授權或真實發文。


## 寫作檢核

- 從現場的一句話開始，交代自己原本想做什麼，哪個細節讓自己改變主意。選一個測試時真的遇到的問題，讓讀者看見取捨。
- 英文可縮短，保留相同的關鍵事實。避免替講者編對白或把私訊當引言。
- 讀者能直接試作品。若有延伸資料，留在留言草稿，由本人自行決定是否貼出。
- 參考 LinkedIn 對[原創觀點](https://news.linkedin.com/2026/ImprovingTheFeed)與[自動留言](https://news.linkedin.com/2026/authentic-content-and-conversations)的說明。流程不代發留言。
