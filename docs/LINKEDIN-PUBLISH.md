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

## 發布設定與故障處理

- GitHub Actions secret `LINKEDIN_ACCESS_TOKEN` 存個人授權的 OAuth token。Variables `LINKEDIN_AUTHOR_URN` 為相符的 `urn:li:person:…`，`LINKEDIN_VERSION` 為應用程式可用的六位年月版本。使用前依[版本清單](https://learn.microsoft.com/en-us/linkedin/marketing/versioning)核對支援狀態。
- [Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api) 列出個人發文權限 `w_member_social`。主文依 [little 格式](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/little-text-format) 跳脫保留字元。
- 設定缺漏會留下草稿並中止。若尚未送出，補齊後由擁有者移除再加核准標籤。開始送出前標記 `linkedin-sending`；遇到逾時、回應異常時保留鎖定，先在 LinkedIn 核對發送結果。若文章已上線，標記 `linkedin-published` 並關閉。若確認完全沒有發出，才移除 `linkedin-sending` 並重新核准。成功時自動記下貼文 URN，標記已發布並關閉。
- 離線測試 `python -B -m unittest discover -s tests -p test_linkedin.py` 使用模擬的 GitHub 與 LinkedIn 回應，不能驗證帳號授權或真實發文。


## 寫作檢核

- 從現場的一句話開始，交代自己原本想做什麼，哪個細節讓自己改變主意。選一個測試時真的遇到的問題，讓讀者看見取捨。
- 英文可縮短，保留相同的關鍵事實。避免替講者編對白或把私訊當引言。
- 讀者能直接試作品。若有延伸資料，留在留言草稿，由本人自行決定是否貼出。
- 參考 LinkedIn 對[原創觀點](https://news.linkedin.com/2026/ImprovingTheFeed)與[自動留言](https://news.linkedin.com/2026/authentic-content-and-conversations)的說明。流程不代發留言。
