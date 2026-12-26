# CLAUDE.md — 個人網站開發規則

## 專案概覽

**Owner：** 葉淨維 Ching-Wei (Matt) Ye  
**GitHub：** https://github.com/matt-ye/personal-website  
**部署：** Cloudflare Pages（連接 GitHub `main` branch，push 自動 deploy）  
**網域：** https://mattye.dev（自訂網域，preview: personal-website-1m7.pages.dev）  
**Tech stack：** Astro 7 (static) · Plain CSS · Markdown content collections

---

## 開發環境

**建議：統一使用 `claude.ai/code`（瀏覽器版）**，手機和電腦都用這個，避免本地環境衝突。

- claude.ai/code 運行在 Anthropic 雲端 VM，直接操作 GitHub repo，不需要本地 node_modules
- 改內容 / 樣式 → merge 後 Cloudflare Pages 幾秒內自動 deploy，不需要本地預覽
- 例外：需要快速迭代 UI 時，可在桌機用本地 `npm run dev`，但要記得先 pull main

### 本機正本與工作樹（2026-12-15 整理，見 #334）

- **本機只有一份正本：`D:\Claude_Project_Space\personal-website`**，完整歷史、平時停在 `main`。
  不要再 clone 第二份，也不要用 `--depth` 或 `--single-branch`——shallow clone 下
  `git log --follow`、blame 查不到早期紀錄，`git rev-list origin/main..分支` 的數字也不可信
- **工作樹固定放 `D:\Claude_Project_Space\_worktrees\personal-website\<type>-<slug>`**，
  `<type>-<slug>` 對應分支名（分支 `fix/dead-links-307` → 資料夾 `fix-dead-links-307`）：
  `git worktree add ../_worktrees/personal-website/fix-dead-links-307 -b fix/dead-links-307 origin/main`
- 不放在與專案同層的資料夾，也不放系統暫存目錄（暫存目錄被清掉後會留下失效登記）
- **PR 合併後即移除**：`git worktree remove <路徑>` → 刪本機分支 → `git worktree prune`。
  Windows 上 `worktree remove` 可能因檔案被占用而只刪一半，這時手動刪掉殘留資料夾再 `prune`
- 判斷分支能不能刪，看 PR 是否已合併＋本機 tip 是否等於遠端 tip，不看資料夾名稱
- `scripts/_data_in/`（失智症圖層的原始資料，約 1.6GB，已 gitignore）只存在正本裡，
  沒有備份在 GitHub。淘汰或重建正本前先把它搬走

---

## 工作流程規則

1. **每次收到需求，開一個新 PR**，不直接 push 到 `main`
2. PR 標題格式：`feat:` / `fix:` / `content:` / `style:` / `chore:` + 一句話描述
3. PR 說明要包含：做了什麼、為什麼這樣做、需要注意的地方
4. 等待 owner review，owner 明確說「可以 merge」後才 merge
5. **Merge 前必做：** 用 `mcp__github__get_file_contents` 或 `list_commits` 確認 remote branch 的最新 commit SHA 與本地一致，確保所有 push 都已同步到 GitHub
6. **Merge 方式：** 固定使用 `merge commit`（非 squash、非 rebase）。Squash 在 claude.ai/code 環境中可能因 push proxy 延遲，導致遺漏後續 commit

### Merge 前 checklist
- [ ] Cloudflare Pages preview 已確認頁面內容正確
- [ ] `mcp__github__list_commits` 確認 PR branch 的最新 SHA 包含所有預期變更
- [ ] PR 狀態為 ready（非 draft）才能 merge

---

## 技術規範

### Astro
- 使用 Astro 7，**靜態輸出**（`output: 'static'`）
- Content collections 設定在 `src/content.config.ts`
- **`<T zh="…" en="…" />` 的兩個屬性是 JS 字串**，由 `{zh}` 插值輸出、Astro 會轉義一次。
  裡面寫 `&amp;` / `&nbsp;` / `&gt;` 這類 HTML entity，畫面上會直接看到 `&amp;` 字樣。
  一律填實際字元（`&`、`>`、nbsp 用 U+00A0 實字元）。這條只適用於「屬性／JS 字串」，
  模板標籤之間的文字（如 `<h1>演講 &amp; 工作坊</h1>`）照常寫 entity
- 文章放在 `src/content/blog/`，格式為 Markdown（`.md`）
- 頁面路由走 `src/pages/[...lang]/`：同一個檔案產出中文（`/…`）與英文（`/en/…`）兩個網址

### 雙語（i18n）——2026-08 全站遷移完成
- **政策：新內容一律雙語。中文先寫、英文隨後補**，兩者是獨立網址（`/…` 與 `/en/…`），
  各自有 canonical 與 hreflang，由 layout 統一產生
- **英文版的存在由資料推導，不維護清單**：英文 meta 欄位（`titleEn` 等）有填＋
  （手刻頁）對照表存在 → `/en/` 網址自動產出；沒填就單純沒有英文版
- 內容分三類，機制不同（細節與決策脈絡見 `docs/i18n-architecture-plan.md`）：
  1. **Astro 模板頁**（首頁、coaching…）：`<T zh en>` 成對輸出
  2. **手刻 HTML 頁**（one-more-step、marketing…）：內容片段在 `src/data/static-pages/`，
     英文由 `src/data/translations/<key>.mjs` 整頁對照表在建置期換出（機制 C）
  3. **課程週次頁**：內容片段在 `src/data/course-weeks/`，同走機制 C；
     生產流程見 `curriculum/README.md`「教材網頁的部署慣例」
- 對照表的驗證：`node scripts/check-translations.mjs`；build 期另有守衛，
  漏譯／殘留中文會直接讓 build 失敗

### 發佈前檢核（YAEO）
- SEO/AEO 檢核用 owner 自己的 skill（repo：`matt-ye/yaeo`，skills/seo-aeo-audit）：
  `node ~/.claude/skills/seo-aeo-audit/scripts/seo-check.mjs --dir ./dist --site https://mattye.dev`
  （腳本在 skill 裡，不在本 repo 的 `scripts/`；先 `npm run build` 產出 `dist/`）
- 大改版或新頁上線前跑一次，看 error/warn（info 不用歸零，`noindex` 等是刻意設計）
- 已知待修：英文 title 超過 60 字元（L1-TITLE-LONG）。2026-12-15 實測為 8 頁——投資課 5 篇在 #335、
  其餘 3 頁在 #325。新頁的英文 title 控制在 60 字元內，不要再加長這個名單

### 新頁上線前要做 OG 圖

- **何時做**：新專案（`src/data/projects.ts` 加一筆）一定要做；專案頁、專案索引頁上線前接上。
  一般文章頁目前沿用預設的 `/og-logo.png`，不在此列
- **規格**：每個專案一組，產在 `public/images/projects/<slug>/`——`share.jpg`／`share-en.jpg`
  （1200×630，主視覺＋站台藍名稱條，給 og:image）、`card.webp`（800×500，只有主視覺，給 /projects/ 圖卡）；
  主視覺裡有中文就另出 `card-en.webp`。share 用 JPG（Facebook 文件只列 JPEG/PNG/GIF），單張盡量 100KB 內
- **怎麼做**：`scripts/og/projects.mjs` 加一筆（畫法＋真實內容＋出處註解），`projects.ts` 用 `projectImage()`，
  頁面以 `projectShareImage(slug, isEn)` 傳 `image`／`imageAlt` 給 BaseLayout，再跑
  `node scripts/og/build.mjs <slug>`（要本機 Chrome 與 Noto Sans TC）
- **放什麼**：名稱條上的專案名是唯一的說明文字；主視覺用專案真實畫面、既有主題圖，或用專案真實內容
  畫的圖形（數字、字樣都要查得到出處）。**不放**：為了 OG 圖另外用 AI 生成的圖（專案本身既有的 AI 插畫，經 owner 同意可用，例：冬夜來信的狐狸）、人臉照片、自編數據、縮小後讀不到的小字、
  漸層／紫色／發光／玻璃效果
- **自查**：打開 share 與 card 逐張看——字沒被切、沒有方框缺字、繁體字形；縮到 290px 寬還認得出是哪個專案；
  build 後確認 `dist/` 裡 og:image 指到的檔案存在

### 頁面指紋清單 `data/page-manifest.json`（跨 session 的內容變更帳本）

每頁 markdown 分身的內容指紋，**進版控**。用途不只提交給搜尋引擎——它是
「**哪一頁的內容在哪一天真的變了**」的可讀紀錄，接手時直接查得到最新進度。

```json
"https://mattye.dev/about/": { "hash": "0b6b…", "lastChanged": "2026-08-30" }
```

```bash
node scripts/page-manifest.mjs diff                  # 列出與清單有差異的網址
node scripts/page-manifest.mjs build 2026-08-30      # 重算並直接寫回清單（不走 stdout）
```

- **指紋算在 `dist/md/` 的 markdown 分身，不是整份 HTML。** HTML 的 `<head>` 帶著
  vite 資源雜湊，改一次全站 CSS 會讓 119 頁全部「看起來變了」，但內容一個字沒動。
  分身只含 `<main>` 的語意內容。實測：同一份原始碼連續 build 兩次，指紋完全一致。
- `lastChanged` **只在指紋改變時才更新**，所以沒有內容變更的 build 不會產生雜訊 commit。
- ⚠ **不要用 `> data/page-manifest.json` 重導向產生它**——shell 會在腳本執行前先清空檔案，
  於是讀到空檔、`lastChanged` 全部重置。腳本自己寫檔就是為了避開這個坑。

### 搜尋引擎提交：Bing URL Submission API（`.github/workflows/bing-url-submission.yml`）

push 到 `main` 後，把**指紋有變動的頁**提交給 Bing。金鑰在 repo secret
`BING_WEBMASTER_API_KEY`（BWT → Settings → API access 取得）。

> ⚠ **配額是硬約束，其中每日那道最緊：實測 2026-09-07 為 DailyQuota 100、
> MonthlyQuota 2400，而全站已有 132 頁。**
> 所以**絕對不能改回「每次 push 送整份 sitemap」**——全站一次就超過當日上限，
> 而且會把額度花在一個字都沒改的頁上。
> 查當前配額：`GetUrlSubmissionQuota`。
>
> ⚠ 這兩個欄位回的是**剩餘量不是總額**。同一次 run 裡提交 28 頁後，
> 兩個數字各減 28（100→72、2400→2372）——workflow 就是靠這個差值確認
> Bing 真的收下了。所以看到「MonthlyQuota 2400」不要讀成「本月上限 2400」。
>
> 月配額曾經是 300（本檔到 2026-09-07 為止都這樣記），Bing 會依網站狀況調整，
> 別把數字當常數用——要判斷夠不夠就當場查一次。

- 成功回應是 `{"d":null}`，**光看狀態碼分不出有沒有真的收下**——workflow 會回查配額確認有扣。
- 配額不足時**不靜默截斷**：逐條列出未提交的網址，且 **manifest 不更新**，
  那些頁下次仍會被判為變動並重試。若照常更新 manifest，它們會被當成已處理、永遠不再送。
- 金鑰走 query string（微軟的設計）——**任何情況都不要把整串 URL 印進 log**。
- 回寫 manifest 的 commit 用預設 `GITHUB_TOKEN`，GitHub 刻意不讓這種 commit 觸發 workflow，
  所以不會遞迴（同 `sync-sheets.yml`）。

#### ⚠ 不要改回 IndexNow

`api.indexnow.org` 對本站一律回 **403 `UserForbiddedToAccessSite`**，2026-08 查證過，
**六個假設全部被實測推翻**：金鑰檔內容（三處逐位元組一致）、Cloudflare 攔截
（Security Events 篩該路徑 → 無事件）、Bing 抓不到（BWT Live URL 測試 → 可索引）、
需要 BWT 產生的金鑰（那顆 Generate 是公開文件頁的前端隨機產生器，重整值就變）、
尾端換行（拿掉仍 403）、`(host, key)` 組合卡住（換全新金鑰仍 403）。

決定性對照組：**同一份請求、同一把金鑰、同一個金鑰檔，Yandex 回 202、Bing 回 403。**
問題在 Bing 那一側，repo 裡沒有東西能修它。

Yandex 那條仍保留在同一支 workflow 裡（`continue-on-error`，零配額成本），
用的是 `public/121a93972fa37400d8b6c87a13075582.txt`。**那個金鑰檔不要刪。**

> 另一個教訓：舊版 workflow 把 IndexNow 的 **202 當成成功**，而 202 的語意是
> 「收到了，金鑰驗證排程中」。歷史上唯二的兩次綠勾都是 202，於是一個從未生效的
> 整合被綠勾蓋了四天。**判定「成功」之前，先確認那個狀態碼真的代表事情做完了。**

### Bing Webmaster 帳戶健檢（`.github/workflows/bing-site-audit.yml`）

每月 1 日（或手動、或 PR 改到這支 workflow／`scripts/bing-site-audit.mjs` 時）列出 BWT 帳戶內
**每個網站**的驗證狀態、已提交的 sitemap 與 URL 提交配額，並把「網站 robots.txt 有宣告、
BWT 還沒收到」的 sitemap 補提交。結果看該次 run 的 job summary。

- 金鑰是**帳戶層級**的，所以這支放在本 repo 卻會涵蓋其他專案的網站。
- ⚠ **本 repo 是公開的，job summary 與 log 任何人都看得到**——輸出只放網站網址、sitemap、配額。
  `GetUserSites` 回的驗證碼（`AuthenticationCode`／`DnsVerificationCode`）能用來認領網站，**不可印出**。
- 補提交 sitemap 不耗 URL 提交配額（那是 `SubmitUrlbatch` 的額度），已存在就不重送，可重複執行。
- `SubmitFeed` 回成功不代表收下：腳本提交後會再查一次 `GetFeeds`，沒出現就標 ⚠。
- 手動執行可勾 `dry_run` 只檢查不提交；PR 觸發一律是真的提交。
- ⚠ **runner 讀不到 ≠ 不存在。** 實測 2026-12-03：GitHub runner 讀各站 `robots.txt` 是 200，
  讀 sitemap XML 卻是 **403**（Cloudflare 擋機房 IP），而 Bing 自己抓得到。所以 `robots.txt` 有宣告的
  sitemap 即使 runner 被擋也照樣提交（表格中標 ⓘ），只有確定不存在（404／410／回的不是 XML）才跳過。
  **不要把這道改回「runner 確認是 XML 才提交」**——那會讓真正缺 sitemap 的站永遠補不上。

### CSS
- **不使用 Tailwind**，使用 plain CSS
- 所有全域樣式在 `src/styles/global.css`
- 用 CSS custom properties（變數）管理 design tokens
- 頁面特定樣式用 `<style>` 寫在 `.astro` 檔案的 scoped block
- Max content width：`680px`

### 元件結構
```
src/
├── components/     # 可重用元件（Header, Footer, PostCard）
├── content/blog/   # Markdown 文章
├── content.config.ts
├── data/           # 手刻 HTML 頁的 metadata 清單（essays, marketing…）
├── layouts/        # BaseLayout, PostLayout
├── lib/
│   └── writing.ts  # 文章來源的單一事實來源 ← 見下節
├── pages/          # 路由頁面（含 rss.xml.ts）
└── styles/
    └── global.css
```

### 內容來源與 RSS feed（重要）

站上的「文章」散在四個來源：`src/content/blog/`（Markdown）＋ `src/data/` 底下
三個清單（`oneMoreStep` / `marketingUnits` / `essays`，對應 `public/` 的手刻 HTML）。

**`src/lib/writing.ts` 的 `getWritingItems()` 是這四者合併後的單一事實來源**，
`/writing` 列表頁與 `/rss.xml` 都讀它。因此：

- 新增一篇文章（`.md` 或在 `src/data/` 加一筆）→ 列表頁與 feed **自動同步**，不需要動別的檔
- **新增第五種內容來源時，只改 `src/lib/writing.ts`**，兩邊會同時生效
- 不要在 `rss.xml.ts` 或 `writing/index.astro` 裡各自另建清單——feed 漏文章不會有人發現

Build 期有 `verifyRssFeed()`（`astro.config.mjs`）把關：feed 空掉、連結指向
不存在的頁、或網址不是絕對路徑，**build 直接失敗**（結束碼 1，Cloudflare 會擋下部署）。

### 文章 Frontmatter 規範
```yaml
---
title: 文章標題
description: 一句話描述（用於 SEO meta 和文章列表）
pubDate: YYYY-MM-DD
lang: zh   # zh 或 en
tags: [標籤1, 標籤2]   # 可選
draft: false   # true 時不顯示在列表
---
```

- **草稿在預覽站看得到**：`draft: true` 的文章在正式站與 CI 不會被 build；Cloudflare Pages 的
  非 main 分支部署會把它建出來（頁面標「草稿預覽」、noindex、不進列表與 RSS），只能從網址直接打開。
  規則在 `scripts/lib/preview-drafts.mjs`；本機要看用 `SHOW_DRAFTS=1 npm run build`
- 草稿可以先只有中文檔；翻成 `draft: false` 時，英文對應檔、`MIGRATED_PATHS` 登記、佔位字檢查照常擋
- PR 改到 `src/content/blog/` 時，`.github/workflows/preview-links.yml` 會在 PR 留言貼每篇文章的預覽直達連結

---

## SEO 規則
- 每篇文章必須有 `title` 和 `description`
- `description` 長度建議 50-160 字元
- `lang` 設定正確（`zh` → `zh-TW`，`en` → `en`）
- canonical URL 由 BaseLayout 自動處理
- RSS feed 在 `/rss.xml`，BaseLayout 已放 `<link rel="alternate">` 供自動發現

---

## 命名規範
- 文章 slug（檔名）：英文小寫、用連字號，例如 `my-first-post.md`
- 元件檔名：PascalCase，例如 `PostCard.astro`
- CSS class 名稱：kebab-case，例如 `.post-card-title`

---

## 待辦事項（之後的 PR）
- [x] 加入 Google Analytics 4（G-1RKL72DPPW）
- [x] Google Search Console 驗證（2026-08-08 完成，站已編入索引）
      驗證非走 meta tag，BaseLayout 不需要也不應該再加 verification 標籤
- [x] 建立 `llms.txt`
- [x] 加入個人照片（首頁 hero 三張輪播）
- [x] 設定自訂網域（mattye.dev）
- [x] 加入 RSS feed（`@astrojs/rss`）— `/rss.xml`，來源見「內容來源與 RSS feed」
- [x] 依賴漏洞清零（#200，2026-08-11）：Astro 6.4.2 → 7.2.0，`npm audit` 8 個（1 low／7 high）→ 0。
      留在 6.x 清不完（astro 的 3 個 XSS 修正只出在 7.0.4／7.0.6／7.0.10，sharp／esbuild 也被
      6.x 的依賴範圍卡住）。**升版的代價寫在上面 Astro 一節的 `<T>` 規範**，判讀方法見
      `docs/HANDOFF-seo-aeo.md` 的「Astro 7 的轉義陷阱」
- [x] 加入 sitemap（`@astrojs/sitemap`）
- [x] Dark mode support

---

## 禁止事項
- 不使用 JavaScript framework（React、Vue 等）
- 不使用 CSS framework（Tailwind、Bootstrap 等）
- 不使用 `npm run build` 以外的 build 工具
- 不修改 Cloudflare Pages 設定，除非 owner 明確要求
- **不把搜尋引擎提交改回「每次 push 送整份 sitemap」**——全站 132 頁一次就超過每日上限 100，而且會把額度花在沒改過的頁上（見〈搜尋引擎提交〉）
- **不改回 IndexNow**（`api.indexnow.org`）——對本站一律 403，六個假設實測全推翻，問題在 Bing 端
- **不刪 `public/121a93972fa37400d8b6c87a13075582.txt`**——那是仍在用的 Yandex IndexNow 金鑰檔
- **不把含 API 金鑰的網址印進 log**——Bing 的金鑰走 query string
