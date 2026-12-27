// 首頁與 /projects/ 共用的專案清單。抽出來的原因：首頁需要直接連到各個
// 子 hub（縮短點擊深度），但清單只能有一份，不然兩邊會各自漂移。
// `internal: true` 代表站內路徑，外部連結要另外加 target/rel。
//
// - `projects`：首頁與 /projects/ 都列的專案
// - `moreProjects`：只在 /projects/ 列的 Agent Skills 與三個寫作連載
// 兩份合起來就是 /projects/ 的全部項目（組裝在 src/lib/projectRows.ts，
// /templates/projects/ 也讀同一份）。
//
// 圖（image）：每個專案一組，由 scripts/og/build.mjs 產生在 public/images/projects/<slug>/
//   card.webp（800×500，/projects/ 圖卡，只有主視覺）、share.jpg（1200×630，og:image，有名稱條）、
//   圖裡有中文的另有 card-en.webp；share-en.jpg 每個專案都有（名稱條是英文標題）。
// 路徑規則只寫在 projectImage() 一處；alt 說明畫面內容，不重複專案名稱。

export type ProjectKind = 'tools' | 'notes' | 'serial' | 'works';

/** /projects/ 的類型篩選，順序即篩選鈕順序 */
export const projectKinds: { id: ProjectKind; label: string; labelEn: string }[] = [
  { id: 'tools', label: '工具', labelEn: 'Tools' },
  { id: 'notes', label: '教材與筆記', labelEn: 'Courses & notes' },
  { id: 'serial', label: '寫作連載', labelEn: 'Series' },
  { id: 'works', label: '作品與實驗', labelEn: 'Works & experiments' },
];

export interface Project {
  slug: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  status: 'live' | 'in-progress' | 'planned' | 'archived';  // 只有 live 以外的狀態會在 /projects/ 上標示
  url: string;
  internal?: boolean;
  kind: ProjectKind;
  /** 最近更新（ISO 日期）。沒填就顯示「—」，不推測。
      有內容清單的專案（One More Step、投資課、寫作連載）由 projectRows.ts 從清單算，不用填 */
  updated?: string;
  /** 寫作連載的 frontmatter series 值；有填就由文章數算規模與最近更新 */
  series?: string;
  /** alt 說明畫面內容，不重複專案名稱 */
  image: ProjectImage;
}

export interface ProjectImage { src: string; srcEn: string; share: string; shareEn: string; alt: string; altEn: string }

/** 圖檔路徑規則（產生端見 scripts/og/build.mjs）。cardEn：主視覺裡有中文、英文頁要換圖 */
function projectImage(slug: string, alt: string, altEn: string, cardEn = false): ProjectImage {
  const dir = `/images/projects/${slug}/`;
  return { src: `${dir}card.webp`, srcEn: `${dir}card${cardEn ? '-en' : ''}.webp`, share: `${dir}share.jpg`, shareEn: `${dir}share-en.jpg`, alt, altEn };
}

/** 專案頁的 og:image（1200×630）與 og:image:alt */
export function projectShareImage(slug: string, en: boolean): { src: string; alt: string } {
  const p = [...projects, ...moreProjects].find((x) => x.slug === slug);
  if (!p) throw new Error(`projectShareImage：找不到 ${slug}`);
  return en
    ? { src: p.image.shareEn, alt: `${p.titleEn} — ${p.image.altEn}` }
    : { src: p.image.share, alt: `${p.title}——${p.image.alt}` };
}

export const projects: Project[] = [
  {
    slug: 'cottagent',
    title: 'Cottagent',
    titleEn: 'Cottagent',
    description: '給工作中的 AI 一個溫暖的家。住在 Windows 桌面上，看得到 Claude、Codex 和 Antigravity 在做什麼、用量還剩多少。',
    descriptionEn: 'A warm home for the AI you work with. It lives on your Windows desktop and shows what Claude, Codex and Antigravity are doing and how much usage is left.',
    status: 'in-progress',
    url: '/writing/cottagent/',
    internal: true,
    kind: 'works',
    updated: '2026-12-27',
    image: projectImage('cottagent', '草原上的小屋，門口站著貓頭鷹、機械狐狸、虎斑貓和巫師', 'A little house in a meadow with an owl, a mechanical fox, a tabby cat and a wizard outside'),
  },
  {
    slug: 'my-midnight-spot',
    title: '私房煙火',
    titleEn: 'My Midnight Spot',
    description: '從西瀛虹橋下飛出去，抬頭剛好遇上煙火。換到淡水河口或台北 101，試試同一場夜色還能怎麼拍。',
    descriptionEn: 'Fly beneath Penghu’s Rainbow Bridge and look up as the fireworks open. Then find a different angle over Tamsui or Taipei 101.',
    status: 'live',
    url: '/projects/my-midnight-spot/',
    internal: true,
    kind: 'works',
    updated: '2026-12-21',
    image: projectImage('my-midnight-spot', '台北 101、淡江大橋與澎湖西瀛虹橋的煙火夜景', 'Fireworks over Taipei 101, Danjiang Bridge and Penghu’s Rainbow Bridge'),
  },
  {
    slug: 'winter-visit',
    title: '冬夜來信',
    titleEn: 'A Winter Visit',
    description: '聖誕禮物沿用捕夢網明信片，反而是工作坊的小練習一路做了下去。看看一張 2D 名片怎麼變成一場 3D 拜訪。',
    descriptionEn: 'I reused my dreamcatcher postcard for the Christmas gift. The workshop warm-up was the project I kept building, from a 2D card to a 3D visit.',
    status: 'live',
    url: '/writing/winter-visit/',
    internal: true,
    kind: 'works',
    image: projectImage('winter-visit', '三支手機畫面：2D 名片、雪地小徑、3D 小屋內部', 'Three phone screens: the 2D card, the snowy trail, and the 3D cabin inside', true),
  },
  {
    slug: 'dreamcatcher',
    title: '捕夢網產生器',
    titleEn: 'Dreamcatcher Generator',
    description: '根據使用者設定，即時繪製專屬的捕夢網圖案。探索幾何之美與個人化創作。',
    descriptionEn: 'Renders a personalized dreamcatcher pattern in real time based on user input — exploring geometric beauty and generative design.',
    status: 'live',
    /* 原本指向 a0972210123.github.io/dreamcatcher/，但那個 GitHub Pages 路徑
       早就 404（帳號改名前後都是）。捕夢網真正上線的位置是 telaaurealab.com。 */
    url: 'https://telaaurealab.com/',
    kind: 'works',
    image: projectImage('dreamcatcher', '產生器畫出的藍色蓮花捕夢網網紋', 'A blue lotus dreamcatcher web drawn by the generator'),
  },
  {
    slug: 'one-more-step',
    title: 'One More Step',
    /* 品牌名不翻譯。原本寫 'Learning Notes'，那是 tags 裡「學習筆記」的譯法，
       被誤套到標題上——英文頁的專案卡因此叫 Learning Notes，跟站上其他地方
       （/projects/one-more-step/ 的 h1、/writing 的分類、RSS）全部對不起來。 */
    titleEn: 'One More Step',
    description: '把複雜的東西搞懂，然後寫下來。學習筆記集，涵蓋 IP 治理、電商創業等主題。',
    descriptionEn: 'Understanding complex topics, then writing them down — a collection of learning notes spanning IP governance, e-commerce entrepreneurship, and more.',
    status: 'live',
    url: '/projects/one-more-step/',
    internal: true,
    kind: 'notes',
    image: projectImage('one-more-step', '由淺到深逐階升高的藍色台階，最後一階是虛線框', 'Blue steps rising from light to dark, the last one a dashed outline'),
  },
  {
    slug: 'marketing',
    title: '行銷專欄',
    titleEn: 'Marketing Column',
    description: '52 週行銷學習地圖的公開筆記：平台演算法、短影音、開發者行銷到品牌策略，每週一個可實作的單元。',
    descriptionEn: 'Public notes from a 52-week marketing learning roadmap — platform algorithms, short video, developer marketing, and brand strategy, one actionable unit at a time.',
    status: 'in-progress',
    url: '/projects/marketing/',
    internal: true,
    kind: 'notes',
    image: projectImage('marketing', 'AIDA 漏斗：Awareness、Interest、Desire、Action 四層逐層收窄', 'The AIDA funnel narrowing through Awareness, Interest, Desire and Action'),
  },
  {
    slug: 'family-investing-course',
    title: '給家人的投資課',
    titleEn: 'Family Investing Course',
    description: '52 週投資學習地圖的每週教材：複利、財報、估值到資產配置，含互動計算機與「教家人腳本」——與「寫給家人的投資入門」專欄連動。',
    descriptionEn: 'Weekly units from a 52-week investing curriculum — compounding, financial statements, valuation, and asset allocation, with interactive calculators and family-teaching scripts. Companion to the Family Investing column.',
    status: 'in-progress',
    url: '/projects/family-investing-course/',
    internal: true,
    kind: 'notes',
    image: projectImage('family-investing-course', '兩條複利曲線：30 年後名目 1005 萬、實質購買力 555 萬', 'Two compounding curves after 30 years: NT$10.05M nominal versus NT$5.55M in real terms', true),
  },
  {
    slug: 'diet-calculator',
    title: '體態管理計算機',
    titleEn: 'Body Composition Calculator',
    description: '以台灣 DRIs 第八版、ISSN、ACSM 文獻為基礎，估算 BMR、TDEE、巨量營養素與碳循環週計畫。純前端計算，不上傳不儲存。',
    descriptionEn: 'BMR, TDEE, macro, and carb-cycling calculator grounded in Taiwan DRIs 8th ed., ISSN, and ACSM literature. Fully client-side — nothing is uploaded or stored.',
    status: 'live',
    url: '/projects/diet-calculator/',
    internal: true,
    kind: 'tools',
    image: projectImage('diet-calculator', '一週七天的碳水直條：高強度日 315 公克、低強度日 245 公克、休息日 175 公克', 'Seven daily carb bars: 315 g on hard days, 245 g on light days, 175 g on rest days'),
  },
  {
    slug: 'dementia-exposome',
    title: '腦健康 Exposome 檢測',
    titleEn: 'Brain-Health Exposome Check-in',
    description: '以 2024 年 Lancet 失智症委員會 14 項可調整風險因子與居住地 PM2.5 累積暴露為基礎的教育性腦健康自我檢視，估算「腦齡加速」的教育性參考值。純前端計算，不上傳不儲存。',
    descriptionEn: 'An educational brain-health self-check based on the 2024 Lancet Commission’s 14 modifiable risk factors and lifelong PM2.5 exposure, giving an educational "brain-age acceleration" estimate. Fully client-side — nothing uploaded or stored.',
    status: 'live',
    url: 'https://brain-exposome.mattye.dev',
    internal: false,
    kind: 'tools',
    image: projectImage('dementia-exposome', '以 PM2.5 濃度上色的地球，亞洲與中東顏色最深', 'A globe shaded by PM2.5, darkest over Asia and the Middle East'),
  },
  {
    slug: 'opengsa',
    title: 'OpenGSA 碩博士獎助資訊',
    titleEn: 'OpenGSA: Grants for Taiwan Grad Students',
    description: '整理臺灣碩博士獎助與權益資訊的開源工具：用甘特圖一次看截止時間，未明資訊導回官方來源。把時間留給研究，把獎助檢索交給 OpenGSA。',
    descriptionEn: 'An open-source guide to grants and rights for graduate students in Taiwan. See deadlines on a single Gantt chart, with unclear details linked back to official sources.',
    status: 'live',
    url: 'https://opengsa.mattye.dev',
    internal: false,
    kind: 'tools',
    image: projectImage('opengsa', '三個圖示：學士帽、硬幣、研究海報', 'Three icons: a graduation cap, a coin, and a research poster'),
  },
];

export const moreProjects: Project[] = [
  {
    slug: 'agent-skills',
    title: 'AI Agent Skills',
    titleEn: 'AI Agent Skills',
    description: '開源的 AI agent skill：把重複的工作流程包成 agent 能直接執行的 skill，採通用 SKILL.md 格式。',
    descriptionEn: 'Open-source AI agent skills that package repeatable workflows in the universal SKILL.md format.',
    status: 'live',
    url: '/projects/agent-skills/',
    internal: true,
    kind: 'tools',
    image: projectImage('agent-skills', '深色面板上的檔案樹：skills 資料夾下有 yaeo、toutour、endnote-to-zotero', 'A file tree on a dark panel: yaeo, toutour and endnote-to-zotero under skills'),
  },
  {
    slug: 'hardcore-presentation',
    title: '人、環境、職能：硬核簡報的科學',
    titleEn: 'Hardcore Presentation',
    description: '從認知科學、語言學到表演藝術，拆解「簡報表達」這項職能。',
    descriptionEn: 'Deconstructing presentation as an occupation, from cognitive science and linguistics to the performing arts.',
    status: 'in-progress',
    /* ?series= 的值必須與 /writing 卡片的 data-category 完全相同（中文），篩選是直接字串比對 */
    url: '/writing/?series=硬核簡報',
    internal: true,
    kind: 'serial',
    series: 'hardcore-presentation',
    image: projectImage('hardcore-presentation', 'PEOP 文氏圖：人、環境、職能三圈交集為表現', 'PEOP Venn diagram: person, environment and occupation overlap in performance', true),
  },
  {
    slug: 'family-investing',
    title: '寫給家人：投資心態',
    titleEn: 'Letters to Family: An Investing Mindset',
    description: '從基礎金融知識到價值投資心法，寫給我的家人。',
    descriptionEn: 'From financial fundamentals to value-investing principles, written for my family.',
    status: 'in-progress',
    url: '/writing/?series=投資專欄',
    internal: true,
    kind: 'serial',
    series: 'family-investing',
    image: projectImage('family-investing', '損益表與現金流量表各以箭頭指向中間的資產負債表', 'Arrows from the income statement and the cash flow statement into the balance sheet', true),
  },
  {
    slug: 'management-3r',
    title: '天時、地利、人和：現代管理者的 3R 實踐指南',
    titleEn: 'Right Time, Right Place, Right People',
    description: '用「天時、地利、人和」對接策略、營運、組織三大管理面向。',
    descriptionEn: 'Mapping strategy, operations and organization onto Right Time, Right Place, Right People.',
    status: 'in-progress',
    url: '/writing/?series=管理專欄',
    internal: true,
    kind: 'serial',
    series: 'management-3r',
    image: projectImage('management-3r', '三列對照：天時對策略與變革、地利對營運與架構、人和對組織與文化', 'Three rows: Right Time to strategy and change, Right Place to operations and structure, Right People to organisation and culture', true),
  },
];
