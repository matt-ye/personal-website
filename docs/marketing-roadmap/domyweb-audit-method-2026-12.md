# 網站／作者稽核方法：集合、結構與分析（可重複使用版）

> 日期：2026-12-11。來源案例：Domyweb（https://domyweb.org/）稽核。
> 這份文件記錄的是那次稽核實際走過的流程、用的結構與 prompt，目的是下次要集合別人的網站、分析別的作者時，可以直接套用，不用每次重想。
> 它是一份方法筆記，不是 Domyweb 本身的完整報告。完整報告在研究目錄，稽核頁是 Muse 內部的 artifact `domyweb-site-audit`；這份文件只收方法與結構，Domyweb 的數字只作為範例出現。

## 0. 這套方法用在什麼時候

適用：

- 想把某個網站／作者當作「導流變現」的參考，研究它的網站結構、文章、漏斗與變現方式。
- 想比較它和自己的網站（這裡是 mattye.dev）差在哪裡，哪些可以直接學、哪些要改、哪些不要學。
- 想把研究結果留下來，之後換一個網站、換一個作者也能用同一套標準比較。

不適用：

- 只想看一篇文章的內容摘要，不需要整站結構。
- 需要對方真實的流量、營收、訂閱數等內部數字——這套方法只能記錄「對方自己公開說的數字」，並標為未驗證，不能憑空推算。
- 對方網站完全無法公開讀取（需登入、付費牆擋住全部內容）——先確認能讀到什麼，再決定做到哪一步。

## 1. 集合流程（實際走過的 9 步）

### 第 1 步：先寫下要回答的問題

不要直接開始爬。先用一句話寫清楚這次是為誰、為了什麼而查。

Domyweb 那次的問題是：

> 這個網站怎麼把搜尋與社群流量導到電子報與變現？它和 mattye.dev 比起來，缺了什麼、可以直接借用什麼？

同時寫下已知背景，避免研究時重複發明：

- 自己的網站是什麼（mattye.dev：Astro 靜態站，中英雙語，作者是職治博士候選人，另有 Tela Aurea Lab 捕夢網設計工具、ActOnRay 解剖模擬）。
- 已知的相關結論（Threads 在台灣沒有直接分潤，見 `docs/marketing-roadmap/threads-monetization-research-2026-12.md`，PR #309；所以 Threads 只能當陌生人流量入口，變現要發生在站外）。

### 第 2 步：先讀首頁，記下第一印象

用 `browser.open` 直接讀首頁，記下：

- 一句話定位（Domyweb：把複雜的東西，講成白話；寫作、SEO、Vibe Coding，一個人也能把內容做成事業）。
- 首頁的版面順序（hero → 診斷／學習路徑 → 電子報區塊 → footer），首頁有沒有文章列表。
- 導覽列有什麼（關於、課程、文章、免費工具、聯絡、登入、訂閱電子報）。
- 首頁的 CTA 是什麼、出現幾次、指向哪裡。

這一步的重點是「網站自己想讓你先看到什麼」，不是先跳進文章細節。

### 第 3 步：找網站的地圖與文章清單

依序試這四個入口，記下哪些有、哪些沒有：

1. `/sitemap.xml`（sitemap index）：列出它包含的子 sitemap。Domyweb 的是 `sitemap-post-type-post.xml`、`sitemap-post-type-page.xml`、`sitemap-post-type-cartflows_step.xml`。
2. `/blog/` 或 `/articles/` 這類文章索引頁：看它怎麼分類、怎麼排序、有沒有分頁或篩選。
3. `/feed/`（RSS）：拿文章的標題、連結、分類與發布日期，適合做完整清單。
4. 站內搜尋 `site:對方網域 關鍵字`：補抓 sitemap 沒列出的頁面，也能看到搜尋引擎實際收錄的樣子。

注意事項（Domyweb 實際遇到的坑）：

- sitemap 可能是舊的：Domyweb 的 sitemap index 最後一次被抓是 2026-02-23，裡面的 `sitemap-post-type-page.xml` 在 2026-12-11 讀取時回 404，不要斷言它存在。
- 文章索引頁顯示的日期可能是「更新日期」，RSS 的日期可能是「發布日期」，兩者會系統性不同。Domyweb 的 15 篇 SEO 文章在 `/blog/` 都顯示 2026.08.19，但在 feed 裡是 2025-09-02 至 2025-10-01。記錄時要註明你用的是哪一種日期。
- 首頁用文字抓取讀到的版本，可能和實際渲染的版本不同。Domyweb 首頁的文字版只有 SEO 路徑，實際頁面有四個診斷分頁（寫作／SEO／自我成長／行銷）。以實際渲染為準，文字版只作輔助。

### 第 4 步：把深挖交給一次完整的深度研究

不要一篇一篇手動讀完整站。把第 1–3 步得到的種子連結與問題，寫成一份自給自足的研究任務（mission），交給深度研究一次跑完。

任務裡必須包含：

- 起點網址與 sitemap、文章索引、RSS 的完整網址。
- 要回答的 6 個問題（見第 2 節）。
- 區分「直接讀到的」與「推論的」；每個價格、訂閱數、粉絲數都要標來源與日期，或明確寫「未驗證／無法查證」；不要發明流量、營收或訂閱數。
- 回傳格式：結構化報告＋文章清單表＋來源清單；摘要可以引用，不要整篇複製文章。

完整 prompt 模板見第 4 節。Domyweb 那次的研究目錄是 `~/workspace/research_notes/domyweb-site-audit-20261211-0807/`，報告是其中的 `report.md`。

### 第 5 步：讀報告，先對一次矛盾

研究回來後，不要直接照抄。先做三個檢查：

1. 數字是否一致：Domyweb 首頁寫電子報訂閱 10,706+，但 podcast 簡介寫最高訂閱數 8,000 人，兩者矛盾，兩個都要保留並標為自述、未驗證。
2. 你自己先讀到的首頁，和報告寫的是否一致：不一致時以實際渲染為準，並寫下差異。
3. 哪些是研究者「推論」的：例如 Domyweb 圖片來自 `cdn.sanity.io`，只能說「推論可能用 Sanity」，不能寫成「確定用 Sanity CMS」。

檢查完，把無法查證的項目集中寫進「Could not verify / open questions」一節，不要藏在正文裡當作定論。

### 第 6 步：用第 2 節的分析結構寫評估

不要只寫「這個網站很好」。評估的結構是固定的：可直接借用／調整後才適用／不要學，三個分頁；再加一張優先缺口清單（10 項以內）；最後給三步起步計畫（先做哪三件事、順序是什麼）。

評估要連回自己的網站，不要只評對方。Domyweb 的評估就是以 mattye.dev 為對照寫的。

### 第 7 步：做成一頁可篩選、可搜尋的 Audit Page

研究報告是給模型與未來自己讀的長文；Audit Page 是給人一眼看懂的版本。

Domyweb 那次的頁面結構（見第 3 節）是：

- 摘要與漏斗 → 網站結構 → 135 篇文章清單（可依分類篩選、可搜尋標題）→ 內容模型 → 變現與價格表 → 未驗證數字提醒 → 對 mattye.dev 的三段評估 → 10 項缺口 → 三步起步計畫。

做完要實際點一點互動：分類篩選、搜尋、展開按鈕、分頁切換，確認數字與報告一致（Domyweb：135 篇、分類 56／28／22／15／14）。

### 第 8 步：把方法與研究文件開 PR 放進個人網站 repo

依 `CLAUDE.md` 的規則：

- 每次需求開一個新 PR，不直接 push 到 `main`。
- PR 標題格式：`content:` + 一句話描述。
- PR 說明要包含：做了什麼、為什麼這樣做、需要注意的地方。
- 等 owner 明確說「可以 merge」後才 merge；merge 方式固定用 merge commit。

Domyweb 方法這份文件的 PR，就是照這個流程開的。研究文件本身（Threads 那次是 `docs/marketing-roadmap/threads-monetization-research-2026-12.md`，PR #309）也是同一個流程。

### 第 9 步：把可重用的結論寫進記憶

研究完成後，把會影響下次判斷的事寫進 `~/MEMORY.md`，例如：

- 這次查到的關鍵修正（Threads 無直接分潤、陌生人紅利期已過時、個人頁面可放 5 個連結）。
- 這次發現的坑（sitemap 可能過期、blog 日期是更新日、對方自述數字要標未驗證）。
- PR 號碼、分支、檔案位置、是否已合併。

不要把整份報告抄進記憶，記憶只留「下次不用重查的結論」。

## 2. 分析結構（每次都用同一套）

這是整套方法最核心的部分。無論換哪個網站、哪個作者，報告都照以下 6 節寫，方便以後比較。

### 2.1 網站結構

- 平台／技術訊號：現在用什麼做的、有什麼舊系統殘留（Domyweb：用 Vibe Coding 重做，舊 WordPress／CartFlows／WooCommerce 殘留還在 sitemap 裡）。
- 導覽列：有哪些項目、指向哪裡。
- 首頁版面順序：hero → 診斷／學習路徑 → 電子報 → footer（或對方實際的順序）。
- 文章索引的組織方式：分類、排序、每頁顯示什麼資訊（分類、日期、閱讀分鐘）。
- 作者／品牌身份：一個人還是團隊、背景故事、聯絡方式、公司資訊（有的話）。

### 2.2 文章清單（完整 inventory）

一張表，欄位固定：

| # | 標題 | 連結 | 分類 | 日期 | 閱讀分鐘 |
|---|---|---|---|---|---|

表後附三件事：

- 分類統計：每類幾篇（Domyweb：自我成長 56、行銷 28、生產力 22、SEO 15、寫作 14，共 135 篇）。
- 最新／最舊／更新模式：最新一篇是什麼時候、最舊一篇是什麼時候、是穩定每週發還是集中批次更新（Domyweb：2026-08-15／16／17／19 有大批更新，不是穩定週更）。
- 日期落差說明：blog 顯示更新日、feed 顯示發布日，兩者不同時要寫清楚。

### 2.3 內容模型

- 典型長度：多數文章幾分鐘、最長的幾篇是哪些（Domyweb：多數 3–16 分鐘，最長是思維模型入門 203 分鐘）。
- 固定版型：例如 Domyweb 是「一句話總結 → 步驟／表格／範例 → 文中 lead magnet → 動手做 → FAQ → 延伸閱讀」。
- 語氣與寫法：白話、第一人稱、查證／迷思破解、個人失敗經驗。
- 主題群集（topic cluster）：哪幾篇是支柱（pillar）、哪幾篇是分支（spoke）、內鏈怎麼連。Domyweb 的 SEO 群集是 15 篇，支柱是 `/seo/`。
- 學習路徑：首頁的診斷分頁怎麼排（Domyweb：每個主題 3 篇＋一個檢查表／工作表作結）。

### 2.4 變現與導流漏斗

先畫漏斗，再列價格表。

漏斗（Domyweb 的寫法）：

```
搜尋／社群（陌生人）
  → 長文（建立信任）
  → 文中／文末 lead magnet（留 email）
  → 每週電子報（雙重確認、歡迎信、培養＋銷售）
  → 課程／付費產品
```

價格表欄位固定：產品、價格／條件、出現位置。Domyweb 的例子：

| 產品 | 價格／條件 | 出現位置 |
|---|---|---|
| FLOW 觀點生產線（寫作課） | 自學 NT$4,890；批改實作 NT$4,990；名師指路 NT$12,880 | `/courses/`、footer、關於頁 |
| SEO 課 | NT$7,499（2026/6/30 後漲至 7,999） | `/courses/seo/` |
| Vibe Coding 實戰營 | 免費；學員自付 Claude 約 US$20/月＋Gemini API | `/courses/vibe-coding-camp/`、首頁橫幅 |
| 顧問（1 小時） | NT$10,000/小時（作為價格錨） | SEO 銷售頁 |

同時記錄「沒有在變現的東西」：Domyweb 沒有展示廣告、沒有付費牆、沒有在站上看到業配與聯盟連結（有教聯盟行銷，但沒驗證到連結）。

Lead magnet 清單也要列：Domyweb 是 80 項 SEO 檢查表、42 項寫作檢查表、受眾頭像工作表、每篇文章的 Notion 模板，全部要留 email、雙重確認、隨時可退訂。

### 2.5 SEO 與可見度

- 標題寫法：關鍵字＋年份／數字鉤子（例如「Title Tag 怎麼寫？11+ 範例教你提高 CTR（2026）」）。
- 內鏈與群集、FAQ 區塊、更新日期、E-E-A-T 訊號（作者簡介、親身經驗、自我更正、學員數截圖）。
- 對方自己宣稱的數字，全部列出並標「未驗證」：Domyweb 是 10,706+ 訂閱、約 60% 開信率、Threads 8,177 粉、五年課程營收破百萬、FLOW 4.9★／32 則評價。不要把這些當成事實引用。

### 2.6 對自己網站的評估

這節是整份報告對 owner 最有用的部分，固定寫成三個分頁＋一張缺口表＋三步計畫。

**（a）可直接借用（copy the mechanism, change the subject）**

Domyweb 的例子：診斷式首頁、3 步學習路徑＋檢查表、每篇文章的 lead magnet、文章版型、迷思破解格式、免費工具當 lead magnet、 plain-text 個人化週報。

**（b）調整後才適用（fits only with adaptation）**

Domyweb 的例子：SEO 群集結構可學，但 mattye.dev 的關鍵字更窄、要雙語，不需要一次做 15 篇；長篇銷售頁的形狀可學，但硬銷文案與漲價倒數不適合學術／臨床身份；Threads 玩法可學，但 Domyweb 自己也警告 Threads 戾氣重、要戴社交面具，博士候選人要把這當限制，不是註腳。

**（c）不要學（do not copy）**

Domyweb 的例子：135 篇橫跨 5 個鬆散分類的廣度策略（會稀釋主題權威）；攻擊性迷思破解語氣（對學術／臨床身份有聲譽風險）；先做大課再賣的順序（對方自己的檢討也說這是昂貴的錯誤）；把對方自述的訂閱／營收數字當目標。

**（d）優先缺口清單（10 項以內，具體可做）**

欄位：編號、缺口、具體做法。Domyweb 評估 mattye.dev 的 10 項是：

1. 沒有 lead magnet → 先做一個 email-gated 檢查表／工作表，綁在最強的現有頁面。
2. 完全沒有 email capture → 一個內嵌表單、每週或雙週、plain-text 個人格式、3 封歡迎信。
3. 沒有學習路徑漏斗 → 首頁診斷區，2–3 條路徑 × 各 3 步，重用現有頁面，每條路徑結尾是檢查表。
4. 沒有主題群集／內鏈 hub → 每個群集一個支柱頁，內鏈到分支頁，加延伸閱讀與 FAQ、顯示更新日期。
5. 沒有文章更新習慣 → 每季更新一次前 5 頁，標更新日期（集中批次更新也可以，Domyweb 也是這樣）。
6. 工具沒當漏斗用 → Tela Aurea Lab 與 ActOnRay 做一個 `/tools/` 式索引，每個工具頁結尾放 email capture＋一篇「做這個工具學到什麼」。
7. 沒有社群入口策略 → 只選一個陌生人流量管道（Threads 或同類），只用來導到 email capture，不在平台上直接賣。
8. 沒有 About 漏斗 → 故事＋原則＋NOW＋「從這裡開始」的 About 頁。
9. 沒有付費產品階梯 → 先不要做大課；階梯是免費工具 → 免費檢查表 →（之後）小額付費模板／指南。
10. 雙語 SEO 沒結構 → 每個群集決定語言（中文支柱＋英文摘要，或反過來），做好 hreflang／canonical，不要自動鏡像全部文章。

**（e）三步起步計畫（照順序，先做哪三件事）**

Domyweb 評估給 mattye.dev 的三步是：

1. 支柱頁＋lead magnet：先做一篇「Anatomy for OT：80/20 檢查表」式支柱頁（Domyweb 版型：一句話總結 → 三層 → 動手做 → FAQ → 延伸閱讀），附 email-gated 檢查表。
2. 首頁學習路徑：首頁加「你現在最想解決的是哪一件事？」診斷區，2–3 條路徑，各 3 步連到現有頁面，結尾是第 1 步的檢查表。
3. 查證型入口文章：寫一篇「N 個流傳說法，一次查證完」，切成 Threads 貼文（hook＋總結體、回覆、bio 連到檢查表），建立 Threads → email 的迴圈。等這三件都有了、名單開始成長，再考慮小額付費產品。

## 3. Audit Page 的結構（研究報告 → 給人看的頁面）

研究報告是長文，Audit Page 是同一份內容的「一眼看懂版」。Domyweb 那次的頁面結構如下，下次做新的稽核頁也照這個順序：

1. 摘要：網站是一句話定位＋一句話漏斗（搜尋／社群 → 長文 → email → 付費產品）。
2. 網站結構：平台／技術訊號、導覽、首頁版面、文章索引組織、作者身份。
3. 文章清單：完整表格，可依分類篩選、可搜尋標題；附分類長條圖與 blog／feed 日期落差說明。
4. 內容模型：文章版型、四條 3 步學習路徑、SEO 主題群集、Threads 篇要點。
5. 變現與導流：五步漏斗圖＋課程價格表＋lead magnet 清單＋「沒有在變現的東西」。
6. 未驗證數字提醒：把對方自述的訂閱／開信率／粉絲／營收數字集中標示，指出內部矛盾（Domyweb：8,000 vs 10,706+）。
7. 對自己網站的評估：三個分頁（可直接借用／調整後才適用／不要學）。
8. 缺口清單：10 項優先缺口表。
9. 三步起步計畫：照順序的三件事。
10. 來源連結：每一個關鍵主張都要能點回原文。

做完頁面要實際驗證互動：分類篩選、標題搜尋、展開按鈕、分頁切換、手機寬度下表格是否會橫向捲動。Domyweb 那次第一輪檢查就發現手機寬度表格會捲動，改成小螢幕堆疊卡片後才通過。

## 4. Prompt（可重複使用的模板）

### 4.1 深度研究任務（完整版，Domyweb 那次實際用的寫法）

把以下模板裡的 `[...]` 換成這次的實際內容，直接當作深度研究的 mission：

> Crawl and research the website [SITE URL] ([SITE NAME], tagline: [一句話定位]).
> Do a structured site audit, not a single-page summary.
>
> Start from the homepage, the sitemap index at [SITE]/sitemap.xml, the article index at [SITE]/blog/ (or the site's actual article index), and the RSS feed at [SITE]/feed/. Crawl the sitemaps and as many article pages as feasible.
>
> Answer with sources (title, URL, date where shown) and distinguish what you directly read from what you inferred:
> 1. Site structure: platform/CMS and tech signals, main navigation, categories, homepage layout and learning-path funnel, article index organisation, author/brand identity, language.
> 2. Full article inventory: list every article you can find with title, URL, category, date and reading time where shown; group by topic and count per group; note the newest and oldest dates and any update pattern.
> 3. Content model: typical article length/depth, structure, tone, use of examples, checklists, and internal linking/topic clusters — especially [THE SITE'S FLAGSHIP LEARNING PATH OR KEY ARTICLE, e.g. the SEO learning path and any Threads article].
> 4. Monetization and traffic-diversion model: what is sold or offered, and how? Free lead magnet, email newsletter (frequency, double opt-in, unsubscribe), any paid courses, ebooks, consulting, affiliate links, ads, or other products; where each CTA appears (homepage, article end, sidebar, pop-up); what the funnel is from search/social traffic to email list to sale; what is NOT monetized.
> 5. SEO and discoverability: how the site itself does SEO (titles, meta, internal links, topic clusters, sitemap, update dates), and any visible traffic/social proof (follower counts, subscriber claims, testimonials) — flag any claim you could not verify.
> 6. Evaluation as a reference for [YOUR SITE, e.g. mattye.dev (personal website, Astro static site, bilingual Chinese/English, owner is a PhD candidate in occupational therapy who also runs Tela Aurea Lab dreamcatcher design tool and ActOnRay anatomy simulation)]: what is directly transferable, what fits only with adaptation, and what does NOT fit. In particular connect to this earlier finding: [RELEVANT EARLIER FINDING, e.g. Threads pays creators nothing directly in Taiwan as of Dec 2026, so Threads is a stranger-traffic entry point to external monetization] — assess how [SITE] uses [ENTRY POINTS, e.g. Threads/SEO/search] as entry points and email as the owned asset, and what [YOUR SITE] currently lacks by comparison (lead magnet, email capture, learning-path funnel, topic clusters, article cadence). Give a prioritised, concrete gap list and a starter plan (first 3 articles/pages to build, in what order), without inventing traffic, revenue, or subscriber numbers for either site.
>
> Return a structured report with an article inventory table and a source list. Do not copy whole articles; summarise and cite.

Domyweb 那次實際的 mission，就是把上面模板的 `[SITE]` 填成 `https://domyweb.org/`、把第 3 點填成 SEO 學習路徑與 Threads 篇、把第 6 點的背景填成 mattye.dev 與 Threads 無直接分潤的結論。

### 4.2 快速版（只想先看骨架，不想跑完整研究）

> 研究 [SITE URL] 的網站結構與變現方式：首頁版面、導覽、文章分類與數量、免費 lead magnet、電子報頻率、付費產品與價格、CTA 出現位置。最後用三句話說：它怎麼把陌生人流量變成自己的名單？哪些可以直接借用到 mattye.dev？哪些不要學？每個數字都要附來源或標未驗證，不要發明數字。

快速版適合先判斷「這個網站值不值得跑完整版」。如果快速版看起來有參考價值，再用 4.1 的完整版跑一次。

### 4.3 呈現時的規則（給寫報告與做頁面的人）

- 每個具體數字（價格、訂閱數、粉絲數、文章數、閱讀分鐘）都要照研究報告的寫法原樣保留，連同它附的保留、 caveat 與缺口一起帶上；不要自己加選項、數字或連結。
- 研究報告裡標「verified live」或「index」的標籤是給內部用的，對外呈現時翻成白話：能確認的就直接說，不能確認的就說「我沒辦法確認，可以在這裡自己查」並給出處。
- 不要提瀏覽器、即時驗證、索引、重新導向、錯誤碼、被擋的網站、頁面版面、工具名稱或研究是怎麼做的——使用者只關心結論。
- 如果之前自己查到的東西和研究報告矛盾，要在回覆裡直接更正，不要讓兩個版本並存。

## 5. 證據規則與常見坑

- **價格、佣金、行情都要標日期與樣本。** 台灣市場數字多半是二手、小樣本，引用前要再核對官方頁面。不要把任何數字寫成行情表。
- **對方自述的數字不是事實。** 訂閱數、開信率、粉絲數、營收、評價星數，先記錄「對方頁面是這樣寫的」，再標未驗證；有內部矛盾時兩個都留下來。
- **日期要分清楚。** 文章索引頁的日期可能是更新日，RSS 的是發布日；課程價格可能有漲價日期（Domyweb SEO 課：2026/6/30 後漲至 7,999）。
- **Sitemap 會過期、會 404。** 讀不到不代表頁面不存在，讀得到也不代表是最新的；寫下你實際讀到的時間。
- **「沒看到」不等於「沒有」。** 沒看到廣告、業配、聯盟連結，要寫「未觀察到」，不是「確定沒有」。
- **不要把 Facebook 的規則套到 Threads。** Domyweb 與 Threads 研究都遇到同一類坑：Meta 2026 年 3 月的原創內容打擊是 Facebook only，不能轉用到 Threads。
- **不要複製對方的價格當自己的價格。** 報告裡的價格是對方的、或第三方的範圍，不是你的定價。

## 6. 工作範例：Domyweb（2026-12-11）

- 網站：https://domyweb.org/，Domyweb 多米，「把複雜的東西，講成白話」，寫作、SEO、Vibe Coding，一個人也能把內容做成事業。繁體中文，只有中文版。
- 結構：用 Vibe Coding 從 WordPress 重做；舊 WordPress／CartFlows 殘留還在 sitemap 裡；圖片來自 Sanity CDN（推論，未確認是 Sanity CMS）。
- 文章：135 篇，自我成長 56、行銷 28、生產力 22、SEO 15、寫作 14。最新 2026-10-27（十日內觀），最舊依 feed 是 2019-03-04（消費心理學）。更新是集中批次，不是穩定週更。
- 漏斗：SEO＋Threads 帶陌生人進來 → 長文建立信任 → 每篇文章的檢查表／Notion 模板留 email → 每週四電子報 → 三門課。沒有廣告、沒有付費牆、沒有在站上看到業配。
- 變現：FLOW 寫作課 NT$4,890–12,880、SEO 課 NT$7,499、Vibe Coding 實戰營免費、顧問 NT$10,000/小時作價格錨、舊 Hahow 課已下架（863 學生、57 則評價、NT$1,800）。
- Threads 篇：https://domyweb.org/threads/，2025-08-29 發布、2025-09-18 更新，27 分鐘；作者稱 8,177 粉、200 粉起步，Threads 是陌生人廣場、變現靠 bio（PPP+C）＋導到 email／LINE，直接賣東西的貼文會 flop。
- 對 mattye.dev 的評估：見第 2.6 節的 10 項缺口與三步計畫。最優先的三件是：支柱頁＋email 檢查表、首頁學習路徑、查證型入口文章。
- 稽核頁：Muse 內部 artifact `domyweb-site-audit`（135 篇清單可篩選、可搜尋；手機寬度表格改成堆疊卡片後通過檢查）。

## 7. 下次要分析新網站／新作者時的檢查清單

- [ ] 寫下這次要回答的問題與已知背景（第 1 步）。
- [ ] 讀首頁，記下定位、版面順序、導覽、CTA（第 2 步）。
- [ ] 試 sitemap、文章索引、RSS、站內搜尋，記下哪些有、哪些沒有（第 3 步）。
- [ ] 用第 4.1 節的模板寫一次深度研究任務，跑完整研究（第 4 步）。
- [ ] 讀報告，對一次數字矛盾與推論，列出無法查證的項目（第 5 步）。
- [ ] 照第 2 節的 6 節結構寫評估，包含三段分頁、10 項缺口、三步計畫（第 6 步）。
- [ ] 做 Audit Page，實際點過篩選、搜尋、分頁，確認數字一致（第 7 步）。
- [ ] 開 PR 放進個人網站 repo，等 owner 說可以 merge 才合併（第 8 步）。
- [ ] 把可重用的結論寫進 `~/MEMORY.md`（第 9 步）。
