// Analytics pipeline 設定：fetch script 與 dashboard 的單一資料來源。
// 要增減追蹤的專案，改這裡即可（無需動 script 或頁面）。

// GA4 自訂事件（與 src/components/AnalyticsEvents.astro、Sponsor.astro 對齊）
export const GA4_EVENTS = [
  'donate_open',
  'donate_start',
  'click_github',
  'click_project',
  'click_contact',
  'click_linktree',
  'read_complete',
];

// 主力專案：給中英標籤與自訂 site；一律置頂顯示，且不受 fork/archived/EXCLUDE 過濾影響。
// 其餘 repo 由 fetch-analytics 自動發現（GET /user/repos），用 repo 名 + GitHub description 顯示。
export const FEATURED = [
  {
    repo: 'matt-ye/personal-website',
    label: { zh: '個人網站', en: 'Personal Website' },
    site: 'https://mattye.dev',
  },
  {
    repo: 'matt-ye/dreamcatcher',
    label: { zh: '捕夢網產生器', en: 'Dreamcatcher' },
    site: 'https://telaaurealab.com/',
  },
  {
    repo: 'matt-ye/brain-exposome',
    label: { zh: '腦健康 Exposome', en: 'Brain Exposome' },
    site: 'https://brain-exposome.mattye.dev',
  },
  {
    repo: 'matt-ye/opengsa',
    label: { zh: 'OpenGSA 碩博士獎助', en: 'OpenGSA' },
    site: 'https://opengsa.mattye.dev',
  },
  {
    repo: 'matt-ye/The-Golden-Lag-Engine',
    label: { zh: 'The Golden Lag Engine', en: 'The Golden Lag Engine' },
    site: 'https://the-golden-lag-engine.mattye.dev',
  },
];

// 自動發現的過濾設定。要永久隱藏某個 repo，把它的 full name（owner/repo）加進 EXCLUDE。
export const EXCLUDE = [
  // 'matt-ye/some-scratch-repo',
];
export const INCLUDE_FORKS = false;    // fork 的 star 不是自己的貢獻，預設排除
export const INCLUDE_ARCHIVED = false; // 封存的 repo 已停更，預設排除

// 主站報表要保留的 host（其餘如 localhost、*.pages.dev 會被過濾）。
// 只放主站自己：子網域各自在 GA4_EXTRA_SITES 有一筆，放進來會把流量算進「個人網站」
// （2026-12 之前 brain-exposome 就是這樣混進主站數字的）。
export const HOSTS = ['mattye.dev'];

// 主站的 data stream ID（GA4 Admin → 資料串流 →「Matt的個人網站」）。
// 主站報表以 streamId + hostName 雙重過濾：property 裡還有其他網站的 stream，
// 且 2026-06-08 起 Google 代碼曾被合併（兩個目的地互灌），雙重過濾可回溯排除污染。
export const MAIN_STREAM_ID = '14990442923';

// 主站以外的網站。兩種型態都支援，差別只在有沒有給 propertyId：
//   - 有 propertyId → 該站自己一個 GA4 property
//   - 沒有         → 與主站同一個 property，靠 streamId + hostName 切分
// 兩種都與主站共用 GA4_SA_KEY，不需要額外 secret；但**獨立 property 必須
// 把同一個 service account 加為該 property 的檢視者**，否則 API 回 403。
// 用 Cloudflare Web Analytics 量的網站（沒有 GA4）。siteTag 是後台 Manage site 網址裡的 ID，
// 不是貼在頁面上的 site token；查錯會回零筆而不是錯誤。需要 secret CF_WA_TOKEN。
export const CF_WA_SITES = [
  {
    key: 'opengsa',
    label: { zh: 'OpenGSA 碩博士獎助', en: 'OpenGSA' },
    site: 'https://opengsa.mattye.dev',
    siteTag: 'a76e152268cf4ac2a377da1c8b8476fe',
  },
];

// Search Console 資源與底下要分開看的網域。service account 在每個資源都要有「限制」以上的權限。
// sc-domain: 開頭的是網域資源，一個資源涵蓋所有子網域；telaaurealab.com 是網址前置字元資源。
// 沒裝追蹤碼的 *.mattye.dev 會從 GitHub 的 Website 欄位自動補上，不要寫在這裡（公開 repo）。
export const GSC_PROPERTIES = [
  {
    property: 'sc-domain:mattye.dev',
    hosts: ['mattye.dev', 'brain-exposome.mattye.dev', 'opengsa.mattye.dev', 'links.mattye.dev'],
  },
  { property: 'https://telaaurealab.com/', hosts: ['telaaurealab.com'] },
  { property: 'sc-domain:cottagent.app', hosts: ['cottagent.app'] },
  { property: 'sc-domain:actonray.com', hosts: ['actonray.com'] },
  { property: 'sc-domain:actonray.app', hosts: ['actonray.app'] },
];

// GitHub 的 Website 欄位有網址、又用主站 property 的網站，收到資料後會自動出現，不必寫在這裡
// （scripts/ga4-auto-sites.mjs）。這裡只放需要獨立 property、固定串流或自訂名稱的。
export const GA4_EXTRA_SITES = [
  {
    // 頁面用的是主站的評估 ID，所以與主站同一個串流，只靠網域切分。
    key: 'brain-exposome',
    label: { zh: '腦健康 Exposome', en: 'Brain Exposome' },
    site: 'https://brain-exposome.mattye.dev',
    streamId: MAIN_STREAM_ID,
    hosts: ['brain-exposome.mattye.dev'],
  },
  {
    // 2026-11-07 起與 Cloudflare Web Analytics 並行；與主站同一個 property，靠串流與網域切分。
    key: 'opengsa-ga4',
    label: { zh: 'OpenGSA（GA4）', en: 'OpenGSA (GA4)' },
    site: 'https://opengsa.mattye.dev',
    streamId: '16291327860',
    hosts: ['opengsa.mattye.dev'],
  },
  {
    // workers/links 送的也是主站的評估 ID；2026-12 之前不在 HOSTS 裡，資料有進 GA4 但沒顯示。
    key: 'links',
    label: { zh: '連結頁', en: 'Links page' },
    site: 'https://links.mattye.dev',
    streamId: MAIN_STREAM_ID,
    hosts: ['links.mattye.dev'],
  },
  {
    // 獨立資源「Cottagent 網站流量」，2026-12-27 起收資料。
    key: 'cottagent',
    label: { zh: 'Cottagent', en: 'Cottagent' },
    site: 'https://cottagent.app',
    propertyId: '571677543',
    streamId: '16636298814',
    hosts: ['cottagent.app', 'www.cottagent.app'],
  },
  {
    // 獨立資源，2026-12-28 起收資料。兩個網域共用同一個串流，靠網域切分。
    key: 'actonray',
    label: { zh: 'ActOnRay 行動透視', en: 'ActOnRay' },
    site: 'https://actonray.com',
    propertyId: '571706960',
    streamId: '16637163296',
    hosts: ['actonray.com', 'www.actonray.com'],
  },
  {
    key: 'actonray-app',
    label: { zh: 'ActOnRay 帳號', en: 'ActOnRay accounts' },
    site: 'https://actonray.app',
    propertyId: '571706960',
    streamId: '16637163296',
    hosts: ['actonray.app', 'www.actonray.app'],
  },
  {
    key: 'dreamcatcher',
    label: { zh: '捕夢網 Tela Aurea', en: 'Dreamcatcher · Tela Aurea' },
    site: 'https://telaaurealab.com',
    /* 2026-08-14：捕夢網從主站 property 拆成獨立資源「捕夢網網站流量」。
       measurement ID 同時換成 G-KGQQ7E4JLG（網站端的 tag，此處用不到——
       Data API 認的是下面這個數字 property ID，不是 G- 開頭的評估 ID）。 */
    propertyId: '549920338',
    /* 新資源底下的串流「Tela Aurea Lab」。舊 property 的串流是 15024877509，
       那個 ID 在新資源裡不存在——沿用會過濾成零筆且不會報錯。 */
    streamId: '15435291446',
    hosts: ['telaaurealab.com', 'www.telaaurealab.com'],

    /* 拆分前的資料座標。**目前沒有任何程式讀這個欄位**——保留是為了「之後
       若要把拆分前的歷史接回 dashboard」時不必考古。

       這份舊資料是凍結的：網站 tag 已改為新資源的 G-KGQQ7E4JLG，舊串流
       不會再有新流量，所以 until 之後不必再看它。

       真要接的話要處理的是：兩邊指標定義一致（同為 GA4，基本一致）、
       以 until 為界不要重複計算、以及 dashboard 的圖表要能吃「兩段來源
       接起來」的 daily 陣列。owner 2026-08-14 的決定是先不做。 */
    previous: {
      propertyId: '539989003',   // 個人網站流量（與主站同一個資源）
      streamId: '15024877509',   // 串流「Tela Aurea Lab - Dreamcatcher Generator」
      until: '2026-08-14',       // 拆分日
    },
  },
];
