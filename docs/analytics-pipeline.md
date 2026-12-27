# Analytics Pipeline 設定手冊

`/dashboard` 儀表板的資料管線：GitHub Actions **每 6 小時**（09:30 / 15:30 / 21:30 / 03:30 台北）
執行 `scripts/fetch-analytics.mjs`，抓取 GA4 + Search Console + Cloudflare + GitHub 數據後寫入 secret gist，
dashboard 頁面透過 Access 保護的 `dashboard-api` worker 取資料渲染。（public repo 的 Actions 免費不限量，頻率無成本壓力）

```
GA4 Data API ─┐
Search Console┤
Cloudflare  ──┼─→ fetch-analytics.mjs ─→ secret gist（summary.json + history.ndjson）
GitHub API  ──┘        (GitHub Actions)         ↑ 每日 upsert，長期累積
                                                └─← dashboard-api worker ─← /dashboard 瀏覽器端 fetch
```

**資料紅線（repo 是 public）：** gist 網址任何人拿到就能讀，所以它只能存在 repo secret 與 worker secret。
不可寫進 build 環境變數、HTML、Actions log；pipeline 不上傳 artifact（public repo 的 artifact
登入任何 GitHub 帳號都能下載），log 也不印流量數字。`/dashboard` 的 HTML 必須是外流也無妨的空殼。

任一 secret 未設定時，該來源自動跳過、其餘照常；dashboard 對缺少的區塊顯示「尚未設定」。
所以以下步驟**可以分次做**，不會擋住任何功能。

---

## 一次性設定步驟（全部約 45–50 分鐘）

### 1. Google Analytics Data API（~15 分鐘）

1. 到 [console.cloud.google.com](https://console.cloud.google.com) 建立專案（或用既有專案）
2. 「API 和服務」→ 啟用 **Google Analytics Data API**
3. 「IAM 與管理」→「服務帳戶」→ 建立服務帳戶（名稱隨意，如 `analytics-reader`），
   不用授予任何專案角色 → 建立金鑰（JSON）→ 下載
4. 到 [analytics.google.com](https://analytics.google.com) → Admin → Property →
   **Property Access Management** → 加入服務帳戶的 email（`xxx@xxx.iam.gserviceaccount.com`），
   角色選 **Viewer**
5. Admin → Property Settings → 記下 **Property ID**（純數字，**不是** `G-1RKL72DPPW` 那個）

### 1b. Search Console API（~5 分鐘，共用第 1 步的服務帳戶，不需要新的 secret）

1. 同一個 Google Cloud 專案 →「API 和服務」→ 啟用 **Google Search Console API**
2. [Search Console](https://search.google.com/search-console) → 選資源 → 設定 →「使用者和權限」→
   加入服務帳戶的 email，權限選 **限制**（只能讀就夠了）
3. 資源與網域的對應寫在 `scripts/analytics-config.mjs` 的 `GSC_PROPERTIES`。新的 `*.mattye.dev`
   子網域不用重新授權，網域資源已經涵蓋；全新的網域要先在 Search Console 驗證，再重複第 2 步

### 2. Cloudflare Analytics API（~5 分鐘）

1. [dash.cloudflare.com](https://dash.cloudflare.com) → My Profile → API Tokens → Create Token
2. 權限：**Zone → Analytics → Read**，Zone Resources 限定 `mattye.dev`
3. Zone ID 在 mattye.dev zone 的 Overview 頁右下角

### 3. GitHub tokens（~7 分鐘，需要兩把）

1. **fine-grained PAT**（[github.com/settings/personal-access-tokens](https://github.com/settings/personal-access-tokens)）：
   - Repository access：**All repositories**（pipeline 會自動發現 owner 名下所有 repo）
   - Permissions：**Administration: Read-only** + **Metadata: Read-only**
     + **Pull requests / Issues / Actions: Read-only**（dashboard「需要處理」清單用；少了私有 repo 會顯示「—」）
     （traffic API 需要 push-level access，Administration read 即可）
   - 注意：fine-grained PAT 最長一年，到期要重發並更新 secret
2. **classic PAT**（[github.com/settings/tokens](https://github.com/settings/tokens)）：
   只勾 **gist** scope（gist API 不支援 fine-grained PAT）

### 4. 存入 Actions Secrets（~5 分鐘）

repo Settings → Secrets and variables → Actions → New repository secret：

| Secret 名稱 | 內容 |
|---|---|
| `GA4_SA_KEY` | 服務帳戶 JSON 金鑰**全文** |
| `GA4_PROPERTY_ID` | GA4 property 數字 ID |
| `CF_API_TOKEN` | Cloudflare API token |
| `CF_ZONE_ID` | mattye.dev zone ID |
| `GH_TRAFFIC_TOKEN` | fine-grained PAT（名稱不能以 `GITHUB_` 開頭，是 Actions 的保留字） |
| `GIST_TOKEN` | classic PAT（gist scope） |
| `GIST_ID` | 首次執行後補（見下一步） |
| `CF_DEPLOY_TOKEN` | 自動化 token：Workers Scripts:Edit + D1:Edit + Workers Routes:Edit（第 10 步） |
| `CF_ACCOUNT_ID` | Cloudflare Account ID（第 10 步） |
| `CF_WA_TOKEN` | Cloudflare token，權限僅 Account Analytics:Read（第 9 步之後的 Web Analytics 網站） |
| `CF_D1_DB_ID` | D1 `telaaurea-auth` 的 Database ID（第 10 步） |
| `GH_DISPATCH_TOKEN` | fine-grained PAT，僅 personal-website、Actions:RW（第 10 步） |

### 5. 首次執行（~3 分鐘）

1. Actions → **analytics** → Run workflow
2. 首跑會自動建立 secret gist（log 不印 ID）。到 gist.github.com 找到它——
   - gist ID → 存成 Actions secret `GIST_ID`
   - `https://gist.githubusercontent.com/<user>/<id>/raw` → 存成 Actions secret `ANALYTICS_DATA_BASE`
3. 再手動跑一次確認 gist 正常 upsert（history 不會出現重複日期）

### 6. 把資料網址交給 worker（~2 分鐘）

Actions → **deploy-worker** → Run workflow，把 `ANALYTICS_DATA_BASE` 同步成 worker secret。
不要設 Cloudflare Pages 環境變數，build 內容不該碰資料網址。

### 7. 私人子網域三件組（~15 分鐘）

目標：`dashboard.mattye.dev` 進入、只有 owner 能看。

1. **DNS**：mattye.dev zone → DNS → 新增記錄
   `A` `dashboard` → `192.0.2.1`（佔位 IP，Proxied 開啟——流量只會進轉址規則，不會真的連到這個 IP）
2. **轉址**：Rules → Redirect Rules → Create rule
   - When：Hostname equals `dashboard.mattye.dev`
   - Then：Dynamic redirect 301 → `concat("https://mattye.dev/dashboard", "")`
     （或 static URL `https://mattye.dev/dashboard`）
3. **Cloudflare Access**（[one.dash.cloudflare.com](https://one.dash.cloudflare.com)，免費方案即可）：
   - Access → Applications → Add an application → Self-hosted
   - Application domain：`mattye.dev`，Path：`dashboard`
   - Policy：Allow → Include → Emails → `a0972210123@gmail.com`
   - 登入方式留預設 One-time PIN 即可（開頁 → 輸入 email → 收驗證碼）

### 8. GA4 key events（PR 1 merge 後，~3 分鐘）

GA4 Admin → Events → 等自訂事件出現後（通常 24h 內），將下列標為 **key event**：
`click_github`、`click_project`、`donate_start`（其餘視需要）。

### 9. 主站以外的網站（捕夢網）

GA4 帳戶 `Ching-Wei Ye`（396606977）底下目前有**四個 property**：

| Property | ID | 串流 | 串流 ID | 評估 ID |
|---|---|---|---|---|
| 個人網站流量 | 539989003 | `Matt的個人網站` | 14990442923 | G-1RKL72DPPW |
| 捕夢網網站流量 | 549920338 | `Tela Aurea Lab` | 15435291446 | G-KGQQ7E4JLG |
| Cottagent 網站流量 | 571677543 | （2026-12-27 建立） | 16636298814 | G-7P37G0R700 |
| ActOnRay | 571706960 | （2026-12-28 建立，actonray.com 與 actonray.app 共用） | 16637163296 | G-FQQGZNK85E |

OpenGSA 是主站 property 底下的第二個串流：`OpenGSA`，串流 ID 16291327860，評估 ID G-GEFSZXE0RE。
**這個串流的「遮蓋資料」必須涵蓋所有網址參數、加強型評估必須維持關閉**：載入時的第一筆 page_view 一律帶原始網址，
學生的搜尋條件會進 GA4（2026-11-07 攔截實測，只有遮蓋資料擋得住）。細節見 opengsa repo 的 `docs/DEPLOYMENT.md`。

**2026-08-14 之前**捕夢網是掛在主站 property 底下的第二個 stream
（舊 stream 15024877509），靠 streamId + hostName 切分。之後拆成獨立資源。

pipeline 兩種型態都支援，差別只在 `GA4_EXTRA_SITES` 有沒有給 `propertyId`：

- **有** → 查該站自己的 property（捕夢網現況）
- **沒有** → 查主站 property，靠 streamId + hostName 切分（舊模式，仍可用）

`propertyId` 放 config 不放 secret：它本身不授權任何存取（要讀資料得有
`GA4_SA_KEY`），且同檔案的 streamId 本來就是公開的。

> ⚠ **獨立 property 必須把 service account 加為該 property 的檢視者**，
> 否則 Data API 回 403。這是拆 property 後唯一需要人工做的授權動作。
>
> ⚠ **拆 property 後不要沿用舊的 streamId**——舊 ID 在新資源裡不存在，
> 過濾後是零筆資料，而且 API **不會報錯**，畫面只會安靜地變成 0。

**主站底下的子網域（brain-exposome、links）** 用的是主站的評估 ID，資料在同一個串流裡，
所以寫成 `streamId: MAIN_STREAM_ID` + 自己的 `hosts`。主站的 `HOSTS` 只放 `mattye.dev`；
同一個網域不可同時出現在 `HOSTS` 與 `GA4_EXTRA_SITES`，否則會重複計算（`tests/dashboard-model.test.mjs` 會擋）。

**其他網站會自動出現。** repo 的 Website 欄位填了網址，而且主站的 property 收到那個網域的資料，
下一次更新就會多一筆（`scripts/ga4-auto-sites.mjs`），不必改設定檔。步驟：

1. 頁面放追蹤碼：`*.mattye.dev` 用主站的評估 ID；其他網域在「個人網站流量」新增一個網站串流，用它的評估 ID。
2. 到那個 repo 填 Website。
3. 收到資料之前，後台顯示「未追蹤」。log 只印數量，不印網域。

需要獨立 property 或自訂名稱時才手動加：GA4 建 property（或在既有 property 建 stream）→ `GA4_EXTRA_SITES`
加一項（key / label / site / hosts＋`propertyId` 或 `streamId`）→ 若是獨立
property，記得授權 service account。

#### 拆分前的歷史資料（保留但未接上）

dashboard 的網站區塊讀的是 **GA4 即時資料**（`summary.ga4Sites`），不是 gist
累積的 history。所以捕夢網拆資源後，卡片上只會有**拆分日之後**的資料——
2026-08 之前的流量（例如 06/14 的 378 views 高峰）不會再出現在圖上。

**舊資料沒有消失**，它還在舊資源裡，而且是凍結的（網站 tag 已換，舊串流
不會再進新流量）。座標記在 `GA4_EXTRA_SITES` 的 `previous` 欄位：

```js
previous: { propertyId: '539989003', streamId: '15024877509', until: '2026-08-14' }
```

這個欄位**目前沒有任何程式讀它**，純粹是為了日後要接歷史時不必考古。
owner 2026-08-14 的決定是**先不接**——真要做的話得處理 until 邊界不重複
計算、以及讓圖表吃得下「兩段來源接起來」的 daily 陣列。

#### ⚠ 捕夢網數字偏低 ≠ pipeline 壞掉（先讀這段再除錯）

新資源 2026-08-14 才開始收資料。切換當天實測（run #46）近 28 天只有
**users 1 / views 3 / sessions 1**——那是測試流量。之後幾天才會長回來，
**7 天視窗最先變得有意義，90 天／半年／一年要更久才「填滿」**。

所以看到卡片數字很小，**先確認資料端是不是好的**，判斷方法是看 Actions
的 analytics log，只要這三行都在就代表 pipeline 正常，低只是因為資源年輕：

```
- GA4:dreamcatcher: property 549920338（獨立資源） / stream 15435291446
- GA4:dreamcatcher: ok
  dreamcatcher: 有資料
```

第一行證明查對資源與串流、第二行證明授權有效、第三行說有沒有資料。
**`ok` 不等於有資料**——查錯資源時 GA4 回零筆而不是報錯，兩者在 log 上
長得一樣，所以第三行才是關鍵（這行就是為了這件事加的）。

真的是零的話，往「網站端 tag 有沒有在送」查（`G-KGQQ7E4JLG` 是否還在
telaaurealab.com 上），而不是回頭改 pipeline。

#### 捕夢網 repo 那邊回報的三件事（2026-08-14 交叉確認）

換 tag 是捕夢網 SEO/GA4 線做的（他們的 PR #127）。對過程式碼後確認：

- **舊 tag 已完全移除**（全站唯一 `G-` 字串就是 `G-KGQQ7E4JLG`，無 GTM／其他分析工具），
  所以「舊資源已凍結」成立。但**2026-08-09～08-14 的資料在舊資源**，那段不是空窗
- **`*.pages.dev` 上有帶同一組 tag 的站台副本**（兩個 Cloudflare Pages 專案 build 同一個
  repo）。那些流量會被我方 hostName 過濾掉——行為正確，但代表**GA4 資源總量會大於
  dashboard 顯示的數字**，兩者對不起來時這是原因之一
- **自訂事件 49 個，與我方雜訊過濾清單零衝突**。`print_interest_click` /
  `print_interest_email` 已存在，會直接出現在熱門事件卡

> **不需要的參照連結**（GA4 後台設定，非程式碼）：新資料串流 `15435291446` 建立時
> 這份清單是空的，owner 已於 **2026-08-14 補上 `ecpay.com.tw` 與 `polar.sh`**。
>
> 為什麼要設：捕夢網付款會導向這兩個網域再回到 success 頁，不排除的話回導會被
> 算成新 session、來源記為付款商，**購買轉換的歸因會錯**。
>
> 兩件之後會再遇到的事：
> - 這個設定是**串流層級**的，**不會從舊串流繼承**——日後再建新串流要重設一次
> - 它**只對設定之後的流量生效，不回溯**。所以新資源在 2026-08-14 之前的流量
>   來源報表可能把付款商列為參照來源，那是已知的、不會再變的歷史，不用去查

### 9b. 用 Cloudflare Web Analytics 量的網站（OpenGSA）

OpenGSA 同時用 Web Analytics 與 GA4（2026-11-07 起）。Web Analytics 的設定在 `CF_WA_SITES`（`analytics-config.mjs`），
抓取在 `scripts/cf-web-analytics.mjs`，結果併進 `summary.ga4Sites`，以 `source: 'cf-wa'` 區分。

- `siteTag` 是後台 Manage site 網址裡的 ID，**不是**頁面 snippet 裡的 token；填錯回零筆而不是錯誤。
- 帳戶限制（2026-11 實測）：單次查詢最多 93 天、資料保留 184 天。d365 視窗實際只有 180 天。
- 只有 pageviews 與 visits，沒有不重複人數、新訪客、互動率。
- 測試分支：Actions → analytics → Run workflow，選分支並勾 `dry_run`，只看各來源 ok/error，不寫 gist（要看資料請在本機跑腳本，檔案在 `out/`）。
- `opengsa.mattye.dev` 走 Cloudflare 代理，zone 上有一條 Configuration Rule 關掉 RUM 自動注入，
  否則主站的 beacon 會被注入進去、流量混進 mattye.dev。

### 10. dashboard-api worker（真一鍵更新 + 註冊用戶數，~15 分鐘）

`workers/dashboard-api/` 是獨立的小 worker（與金流/AI worker 隔離），由
`.github/workflows/deploy-worker.yml` 自動部署——**不需要地端 wrangler**。
提供同源端點（`mattye.dev/api/dashboard/*`，Cloudflare Access 保護，worker 另驗 JWT 簽章與 aud）：
`POST /trigger`（一鍵觸發 analytics workflow）、`GET /users`（D1 即時用戶數）、
`GET /data/summary.json`、`GET /data/history.ndjson`（代讀 gist）。
Access app 重建後 AUD 會變，要更新 `wrangler.toml` 的 `ACCESS_AUD`，否則全部回 403。

1. **建自動化 token**：dash.cloudflare.com → My Profile → API Tokens → Create Custom Token，
   權限三條：**Account → Workers Scripts → Edit**、**Account → D1 → Edit**、
   **Zone → Workers Routes → Edit**（Zone Resources 限 mattye.dev）
2. **記兩個 ID**：Account ID（dash 首頁右欄）、D1 Database ID
   （Storage & Databases → D1 → `telaaurea-auth` → 右側 Database ID）
3. **建 GitHub PAT**（fine-grained）：僅勾 personal-website，權限 **Actions: Read and write**
4. **存 4 個 repo secrets**：`CF_DEPLOY_TOKEN`、`CF_ACCOUNT_ID`、`CF_D1_DB_ID`、`GH_DISPATCH_TOKEN`
5. **Access 加保護**：Zero Trust → Access → Applications → 新增 Self-hosted，
   domain `mattye.dev`、path `api/dashboard`，policy 與 dashboard 相同（僅 owner email）
6. merge 後 `deploy-worker` workflow 自動部署；`analytics` workflow 同時開始每 6 小時
   查 D1 用戶數（`SELECT COUNT(*) FROM user`）寫入 history，dashboard 捕夢網區塊
   出現 **Registered Users** 卡（快照 + 視窗內新增；mattye.dev 上另補 live 數）

> 用戶數查詢與 worker 部署共用同一把 `CF_DEPLOY_TOKEN`（analytics workflow 以
> `CF_D1_TOKEN` 名稱引用它）。未來個人網站電子報上線：D1 建表後在 pipeline 加一條
> query + dashboard `siteKey` 對應即可。

> ⚠️ **重要（2026-08 事故記錄）**：Google 代碼曾被「合併」為單一代碼、兩個目的地
> （G-1RKL72DPPW + G-4MY30R916S），導致 6/8 起兩站事件互灌、同站事件寫入兩個 stream。
> 已於 GA4 管理 Google 代碼頁移除多餘目的地拆開。**日後 Google 建議「合併代碼」時一律拒絕。**
> streamId + hostName 雙重過濾可回溯排除跨站污染；合併期間同站的重複計數則無法修復（GA 資料不可改）。

---

## 頁面分層（2026-12 起）

- 四個固定分頁：總覽／網站／GitHub／專案。網域在「網站」底下第二層，每個網域一頁，狀態在網址 hash（`#/site/opengsa.mattye.dev`）。
- 頁面骨架用全站的 `TemplateShell`（`width="xwide"`，1120px）。會改變內容的控制項（分頁、時間視窗、網站選單、資料來源、GitHub 公開／私人）都在同一條固定列，捲動時貼在站台頁首下方；
  切換分頁或網站時固定列不動，新內容從它下面開始（`rerender()`）。
- 每個網站分三段：流量／搜尋／AI，切換鈕在固定列，換網站時停在同一段。
  - **搜尋**：Search Console 的 Google 搜尋成效，含搜尋字詞。已包含 AI 摘要與 AI 模式。
  - **AI**：兩種來源，不能相加。一是 Google 的 AI 摘要與 AI 模式（Search Console，`scope: generativeAi`），
    二是從 ChatGPT、Perplexity、Gemini 等 AI 助理點進來的造訪（GA4，名單在 `scripts/ai-referrals.mjs`）。
- 同一個網域有兩個來源（OpenGSA 的 GA4 與 Web Analytics）會合成一頁，頁內切換，預設 GA4。
- GitHub 的瀏覽、clone 與星數讀 `history.ndjson`，跟著同一個時間視窗；GitHub 自己只留 14 天。看半年以上時每 7 天加總成一點。
  卡片裡的來源網站還是近 14 天，因為歷史檔沒有存這一項。
- 「未追蹤」的網站與「專案」的配對，都來自 GitHub repo 的 **Website 欄位**，不寫在設定檔裡——
  這個 repo 是公開的，私人專案的名稱不要寫進來。想讓專案對上網站，到那個 repo 填 Website 即可。
- 預覽部署（`*.pages.dev`）與本機讀不到真資料，會改用 `src/lib/dashboardDemo.mjs` 的示範資料，頁面上會標明。
- 資料整理是純函式，在 `src/lib/dashboardModel.mjs`；測試：`node --test tests/dashboard-model.test.mjs`。

## 資料格式

### `summary.json`（dashboard 主要讀這份）

```jsonc
{
  "schemaVersion": 2,   // v2：維度報表為「視窗 → 陣列」物件，dashboard 的視窗切換全頁適用
  "generatedAt": "2026-08-11T01:35:00Z",
  "ga4": {
    "configured": true,            // false = secret 未設定；有 error 欄位 = 本次抓取失敗
    "totals": { "d7": {...}, "d28": {...}, "d90": {...}, "d180": {...}, "d365": {...} },
    "daily": [{ "date": "2026-07-23", "users": 12, "views": 31, "sessions": 14 }],  // 最多 365 天
    "topPages":  { "d7": [{ "path": "/", "views": 30, "users": 22, "engagementSec": 900 }], "d28": [], "d90": [], "d180": [], "d365": [] },
    "channels":  { "d7": [{ "channel": "Organic Search", "sessions": 10 }], "...": [] },
    "devices":   { "d7": [{ "device": "mobile", "users": 12 }], "...": [] },
    "countries": { "d7": [{ "country": "Taiwan", "users": 15 }], "...": [] },
    "ai": {                        // AI 助理帶來的工作階段；抓取失敗時只有 error
      "assistants": { "d7": [{ "name": "ChatGPT", "sessions": 3 }], "...": [] },
      "pages": { "d7": [{ "path": "/writing/…/", "sessions": 2 }], "...": [] },
      "daily": [{ "date": "2026-07-23", "sessions": 1 }]
    },
    "events": [{ "name": "click_github", "d28": 12, "d90": 31, "windows": { "d7": 3, "d28": 12, "d90": 31, "d180": 31, "d365": 31 }, "topPages": [{ "path": "/", "count": 5 }] }]
  },
  "ga4Sites": [{                     // 同 property 的其他網站（GA4_EXTRA_SITES）——欄位形狀與 ga4 完全一致
    "key": "dreamcatcher", "label": { "zh": "捕夢網 Tela Aurea", "en": "Dreamcatcher · Tela Aurea" },
    "site": "https://telaaurealab.com", "configured": true,
    "totals": { "d7": {}, "...": {} }, "daily": [],
    "topPages": {}, "channels": {}, "devices": {}, "countries": {},
    "topEvents": { "d28": [{ "name": "purchase", "count": 3 }], "...": [] }
  }],
  "search": {                        // Search Console（scripts/search-console.mjs）
    "configured": true,
    "sites": [{
      "host": "mattye.dev", "property": "sc-domain:mattye.dev",
      "until": "2026-12-24",         // 最後一個定案的日子；各視窗都以這天為終點，不是今天
      "web": {                       // Google 搜尋全部成效
        "daily":  [{ "date": "2026-12-24", "clicks": 1, "impressions": 20, "position": 8.2 }],
        "totals": { "d7": { "clicks": 5, "impressions": 140, "position": 8.4 }, "...": {} },
        "query":  { "d7": [{ "query": "…", "clicks": 1, "impressions": 9, "position": 3.1 }], "...": [] },  // 前 100
        "listed": { "d7": { "count": 30, "clicks": 3, "impressions": 90 }, "...": {} },  // 有列出的字詞加總；與 totals 的差＝被 Google 隱藏的
        "page": {}, "country": {}, "device": {}
      },
      "ai": { "daily": [], "totals": {}, "page": {}, "country": {}, "device": {} }  // web 的一部分；沒有 query 與 position
    }]                               // 單一網域失敗時只有 host、property、error
  },
  "cloudflare": {
    "configured": true,
    "daily": [{ "date": "2026-07-23", "req": 900, "pv": 300, "uniq": 80, "bytes": 1, "cachedReq": 700, "cachedBytes": 1, "threats": 0 }],
    "topCountries": [{ "country": "TW", "requests": 900 }],
    "hosts": [{ "host": "mattye.dev", "requests": 1200 }],  // null = free plan 不支援 host 切分
    "notes": []
  },
  "github": {
    "configured": true,
    "repos": [{
      "repo": "matt-ye/dreamcatcher", "label": { "zh": "捕夢網產生器", "en": "Dreamcatcher" },
      "site": "https://...", "stars": 5, "forks": 1, "watchers": 2, "openIssues": 0,
      "health": { "prs": 1, "drafts": 0, "botPrs": 2, "issues": 0, "ci": "success" }, // null＝token 讀不到
      "views14": { "count": 40, "uniques": 12 }, "clones14": { "count": 3, "uniques": 2 },
      "referrers": [{ "referrer": "mattye.dev", "count": 10, "uniques": 4 }]
    }]
  }
}
```

### `history.ndjson`（每日一行，長期趨勢）

```jsonc
{"v":1,"date":"2026-07-23",
 "ga":{"users":12,"views":31,"sessions":14,"ev":{"click_github":2}},
 "gx":{"dreamcatcher":{"u":30,"v":80,"s":35}},
 "ru":{"dreamcatcher":128},
 "cf":{"req":900,"pv":300,"uniq":80,"bytes":1,"cachedReq":700,"cachedBytes":1,"threats":0},
 "gh":{"matt-ye/dreamcatcher":{"v":10,"vu":4,"c":1,"cu":1,"stars":5}}}
```

- 以日期為 key 做 per-source 冪等 upsert：GA 每次重寫近 90 天（GA 數據 48h 內會修正，自我修復）、
  CF 近 7 天、GitHub traffic 近 14 天、stars 只落當日快照
- 各來源保留原生日界：GA = property 時區、CF / GitHub = UTC（趨勢用途可容忍）
- dashboard 容錯規則：忽略未知欄位；缺欄位或 `configured:false` 視為未設定；
  `schemaVersion` 大於已知版本才拒讀

---

## 維運備忘

- **追蹤清單**：pipeline 自動發現 owner 名下所有 repo（預設排除 fork 與 archived）。
  要隱藏個別 repo → 加進 `scripts/analytics-config.mjs` 的 `EXCLUDE`；
  要給中英標籤 / 自訂 site / 置頂 → 加進 `FEATURED`；
  fork / archived 要不要納入 → `INCLUDE_FORKS` / `INCLUDE_ARCHIVED`
- **改排程**：`.github/workflows/analytics.yml` 的 cron（UTC）
- **立即更新資料**：Actions → analytics → Run workflow
- **PAT 到期**（fine-grained 最長一年）：重發後更新 `GH_TRAFFIC_TOKEN` secret
- **gist 壞掉**：gist 有版本歷史（Revisions），可回復；或刪掉 `GIST_ID` secret 讓下次執行重建
- **排程自動停用**：repo 60 天無 commit 時 GitHub 會停用排程 workflow（此 repo 活躍，實際上不會發生；
  真發生時 Actions 頁會有 re-enable 按鈕）
- **GA4 配額**：本管線每日用量 <1%（25k tokens/日），不需擔心
