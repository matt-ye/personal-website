# 管理專欄 PR／連結盤點（2026-12-14）

> 這個雲端 session 讀不到 GitHub API（repo 改名後無法掛上 matt-ye/personal-website），
> 也連不到 Windows 上的本地知識庫與 Zotero。以下是從 git 歷史、本機 build 與實測連線得出的結論，
> 第 2、3 節是可以直接貼到 PR 的留言稿。

## 1. 總表

| 項目 | 狀態 | 建議 |
|---|---|---|
| PR #94 管理專欄 #02、#03 草稿 | 已併入最新 main，並依 9 月新規範拆成中文檔＋`en/` 英文檔；build 通過 | 可先 merge 當存稿；或等你寫完編輯後記再 merge |
| PR #299 創業一手來源清單 | 只新增 `learning/research/startup-sources/`，沒有衝突 | 先和本地知識庫比對重複（見第 3 節），再決定 merge 或關閉 |
| PR #323（朋友 MurphyforCrystal 補的連結） | **已 merge**。改的是投資課程 Week 1 的 MIT OCW 連結（`src/data/course-weeks/week-01-tvm.html`），不是管理專欄 | 不用再處理 |
| 新分支 `fix/management-3r-lean-startup-link` | 已推上 GitHub，**PR 還沒開**（這個 session 開不了） | 到 https://github.com/matt-ye/personal-website/pull/new/fix/management-3r-lean-startup-link 開 PR |
| link-check 追蹤 Issue | 這個 session 看不到 Issue 內容 | 開 PR 時引用這份盤點；Issue 內容請在有 GitHub 權限的 session 對照 |

## 2. 管理專欄的外部連結（2026-12-14 實測）

管理專欄目前只有發刊詞上線（#02、#03 還是草稿）。在本機跑 `scripts/check-links.mjs`，發刊詞有 6 條被標成「需人工確認」，我逐條打開：

| 連結 | 結果 | 處理 |
|---|---|---|
| agilemanifesto.org | 200 | 正常，是 link-check 機器被擋 |
| rework.withgoogle.com（team effectiveness） | 200 | 正常 |
| gallup.com（CliftonStrengths 歷史） | 200 | 正常 |
| lean.org（A Brief History of Lean） | 200 | 正常 |
| whatmatters.com（OKR origin story） | 200 | 正常 |
| **theleanstartup.com/principles** | **失效**：link-check 回 503，今天實測 TLS 連線失敗（11 月時是 200） | **已換**：內文改連 Steve Blank 2013 HBR〈Why the Lean Start-Up Changes Everything〉，參考文獻改連出版社 PRH 書頁（https://www.penguinrandomhouse.com/books/210088/the-lean-startup-by-eric-ries/）；兩者都實測 200 |

#94 草稿用到的 4 條 HBR 連結也實測過，全部 200。

全站的 link-check 結果是：站內連結 0 個問題；外部連結 495 條「需人工確認」，絕大多數是這個環境的網路白名單擋住，不代表真的壞了；沒有任何「新失效」。
若 SEO 報告列出的失效連結不在上表，請把那份清單貼給我，我逐條找替代網址。

## 3. 留言稿：PR #299

> **盤點（2026-12-14）**
>
> 這個 PR 歸檔的是 11/16 的創業一手來源清單：81 筆核心集；14 個 DOI 已用 Crossref 驗證；120 條 URL 中有 90 條開啟成功。性質上和「創業知識匯入本地知識庫」是同一批題材。
>
> **重複度：未比對。** 這個雲端 session 連不到本地 agent 的知識庫與 Zotero，無法逐筆確認。建議請本地 session 用以下 key 比對：DOI（14 筆，見 `verification-2026-11-16.md` 第 2 節）＋ URL（核心集表格）。
> - 若大量重複：本 PR 只保留 `verification-2026-11-16.md` 的驗證結果和授權整理（本地庫不一定有這兩樣），其餘可以關閉。
> - 若重複不多：照原樣 merge，作為專欄取材索引。
>
> **若本地還沒有，建議抓下來儲存並萃取的（依優先序）：**
> 1. **開放授權、可完整保存**：MIT OCW 15.390／15.391／15.392／15.393 課程講義（CC BY-NC-SA 4.0）；YC Post-money SAFE primer PDF（CC BY-ND，原樣保存不改作）。
> 2. **開放取得的學術全文（NBER 工作論文）**：w20358 Kerr–Nanda–Rhodes-Kropf；w22587 Gompers 等（VC 決策）；w26278 Koning 等（A/B 測試）；w27492 Lerner–Nanda；w8764 Kaplan–Strömberg；w14219 Hall–Woodward。正式版 DOI 已驗證，Zotero 用 DOI 匯入、附 NBER PDF。
> 3. **創業者原文（公開可讀，只供個人萃取，不轉載）**：Paul Graham 11 篇（start、ds、growth、startupideas、aord、fundraising、foundermode、makersschedule、relres、mean、powerful）＋最新的 prepare、earn；pmarchive Part 4、Part 8；a16z〈The Struggle〉〈Peacetime CEO/Wartime CEO〉；Bezos 1997、2016 股東信；Spolsky〈Strategy Letter V〉；Gurley〈All Revenue is Not Created Equal〉。
> 4. **數據報告**：Kauffman《National Report on Early-Stage Entrepreneurship 2025》；Startup Genome GSER 2025。
> 5. **影片類只存連結與筆記**（YC Library、CS183B）：YouTube ID 仍未驗證，CS183B 課程站目前回 502。
>
> 建議：先比對重複，再決定 merge 或關閉。

## 4. 留言稿：PR #94

> **盤點（2026-12-14）**
>
> - 仍有效；main 上的 `learning/progress.md` 還是舊的作業式表格，以本 PR 為準。
> - 已併入最新 main。依 2026-09（29f18dd）的中英分檔規範，把 #02、#03 拆成 `src/content/blog/<slug>.md`＋`src/content/blog/en/<slug>.md`（內容未改）；README 3-A 同步更新。`npm run build` 通過（141 頁）。
> - 文中 4 條 HBR 連結今天實測都是 200。
> - 合併前還缺：Matt 審稿＋親筆編輯後記，再把中英兩檔的 `draft` 都改成 `false`、更新 `pubDate`。兩篇目前是草稿，merge 後不會出現在站上。
> - 建議：可以先 merge 當存稿。

## 5. 交接給本地 agent 的待辦

1. 把第 3、4 節的留言稿貼到 PR #299、#94（雲端 session 無法留言）。
2. 開 PR：`fix/management-3r-lean-startup-link` → main（標題建議 `fix: 管理專欄發刊詞替換不穩定的 theleanstartup.com 連結`），並在 link-check Issue 留言引用。
3. 用 DOI／URL 比對 #299 與本地知識庫、Zotero 的重複度，依第 3 節的規則決定保留或關閉，並把結果補進 #299 留言。
4. 對照 SEO 報告與 link-check Issue：如果有管理專欄的失效連結不在第 2 節表中，逐條找替代網址。
5. 不要 merge、不要關閉 PR，等 Matt 說「可以 merge」。不要動 `data/page-manifest.json`。
