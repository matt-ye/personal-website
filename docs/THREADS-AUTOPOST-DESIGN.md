# 文章上線自動產 Threads 串文草稿與 HITL 審核發布（設計說明）

參考 `matt-ye/opengsa` 的 `.github/workflows/threads-digest.yml` 與 `scripts/threads_digest.py`，為個人網站建立「新增內容 → 自動濃縮成 Threads 多段草稿 Issue → 人工（HITL）審閱貼標後發布」工作流。

---

## 1. 觸發與審核流程（`.github/workflows/content-threads-publish.yml`）

1. **偵測新文章（`push` 到 `main` 或手動 `workflow_dispatch`）**
   - 監聽 `src/content/blog/*.md`（自動排除 `en/` 與 `draft: true`）、`src/data/static-pages/*.html` 以及 `src/data/oneMoreStep.ts` / `marketing.ts` / `essays.ts` 的**新增內容**。
   - 若掃描到 `public/social/<slug>/` 底下有 PNG/JPG 圖檔，會自動帶入各則 `- 配圖：\`https://mattye.dev/social/<slug>/...\``。
   - 優先使用 `GROQ_API_KEY`（先查 `/v1/models`）→ `MISTRAL_API_KEY` → `OPENROUTER_API_KEY` 改寫為 3–4 則手機閱讀友善串文（每則 ≤ 460 字元）；若無金鑰或連線異常，自動退回確定性結構化模板，不阻斷流程。
   - **安全門檻**：只建立帶 `threads-draft` 標籤的 GitHub Issue，絕不自動發文。
2. **HITL 審核發布（`issues.labeled`）**
   - 限 `github.repository_owner` 將 open 狀態且具 `threads-draft`（未具 `threads-published`）的 Issue 貼上 **`threads-approved`** 標籤時觸發。
   - 呼叫 `scripts/threads_content_post.py --publish-from-issue-file`，對無圖則數送 `media_type=TEXT`、有圖則數送 `media_type=IMAGE` + `image_url`，依序以 `reply_to_id` 串接並統一掛上 `topic_tag`。
   - 發布成功後回報貼文 ID、將標籤切換為 `threads-published` 並關閉 Issue。
3. **手動發單篇串文（`.github/ISSUE_TEMPLATE/threads-post.yml`）**
   - 隨時可用 Issue 範本手動貼上多段草稿與配圖網址（預貼 `threads-draft`），確認後加上 `threads-approved` 即透過相同流程發布。

---

## 2. 憑證與 Secrets 清單

| 名稱 | 用途 | 必要／選用 | 本機是否已存在 |
|---|---|---|---|
| `THREADS_ACCESS_TOKEN` | Meta Threads Graph API 長效發文權杖（`@brown.yeh`） | **必要** | 是 |
| `THREADS_USER_ID` | Meta Threads 使用者 ID | **必要** | 是 |
| `THREADS_SECRET_ROTATE_TOKEN` | GitHub Fine-grained PAT（僅授本 repo `Secrets: Read & Write`），供每月 1／15 日自動續期並回寫 `THREADS_ACCESS_TOKEN` | 建議 | **否（需手動建）** |
| `GROQ_API_KEY` | 第一順位免費 LLM 草稿改寫 | 選用 | 是 |
| `MISTRAL_API_KEY` | 第二順位免費 LLM 草稿改寫 | 選用 | 是 |
| `OPENROUTER_API_KEY` | 第三順位 `:free` LLM 備援（可另存） | 選用 | 是 |

> ⚠ **與 `opengsa` 權杖獨立性**：本 repo 每月 1 日、15 日 `11:37`（`37 3 1,15 * *`）會呼叫 `refresh_access_token` 並透過 `THREADS_SECRET_ROTATE_TOKEN` 回寫本 repo 的 `THREADS_ACCESS_TOKEN`，與 `matt-ye/opengsa` 各自的 `OPENGSA_THREADS_ACCESS_TOKEN` 互不影響。

## 發布失敗與接續

- 只有擁有者核准的開啟中草稿才會發布。工作開始時若正文與核准事件不同，請重新核對再加標籤。每次發布都會先跑離線測試。
- `scripts/threads_issue_publish.py` 在原 Issue 使用一則 `github-actions[bot]` 進度留言。送出前先存容器 ID，每次成功後更新貼文 ID。請保留這則留言（包含隱藏的 JSON）。刪除或修改可能使續發失效或造成重複。
- [Meta 容器狀態說明](https://developers.facebook.com/documentation/threads/troubleshooting)︰`IN_PROGRESS` 每分鐘再查，最多查五輪。`FINISHED` 才送出，`PUBLISHED` 用相同容器取回既有 ID。`ERROR` 或 `EXPIRED` 清除失效容器並停止。暫時性網路和 HTTP 錯誤最多嘗試三次，間隔 2、4 秒。沒有確認結果時保留原容器。
- 發布失敗會在 Actions 和原 Issue 留下階段、則次及經過篩選的錯誤碼。若 GitHub 寫入失敗，請查看 Actions。若已完成發文但收尾失敗，先核對 ID 及標籤，勿另建草稿重發。
- 核對實際貼文和進度後，擁有者移除再加回 `threads-approved` 即可續發。已發及處理中部分的文字、配圖、主題和帳號須與紀錄一致。只修改尚未建立容器的後續內容時可以重新核准。若狀態不符，先比對草稿歷史及已發布貼文。
- 舊版失敗的工作沒有這份進度。先人工確認 Threads 上沒有任何已發段落，再決定是否重新核准。重跑舊的 Actions run 仍會使用舊版工作流程。
- 本機離線測試使用 `python -B -m unittest discover -s tests -p "test_threads*.py"`。不需要 Meta 憑證。
