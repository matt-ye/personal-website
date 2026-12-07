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
