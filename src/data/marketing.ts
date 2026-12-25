// Marketing Column units — the 52-week marketing learning roadmap made public.
// Same shape as OmsDoc; units are self-contained HTML under public/projects/marketing/<slug>/.
// Array order = curriculum order (W1 first); the hub page renders in this order.
// Dates are backdated one week apart (weekly-serial cadence); new units continue the rhythm.
import type { OmsDoc } from './oneMoreStep';

export const marketingUnits: OmsDoc[] = [
  {
    slug: 'marketing-foundations',
    title: '行銷基礎與 2026 趨勢',
    titleEn: 'Marketing Foundations & Trends',
    description: '漏斗演進三部曲（AIDA→AARRR→Flywheel）、AEO/GEO 與 zero-click 時代的對策，加上 JTBD、StoryBrand、Hook Model 三個必學框架。行銷學習地圖 W1-2。',
    /*
     * 這頁曾經刻意沒有英文版——內文有 13 處純中文未補譯，而 staticPageMeta 的
     * descriptionEn 同時是「要不要產生英文版」的判準，填了會生出翻譯不完整的頁。
     *
     * 那 13 處在 #241（2026-08，「marketing 五頁：把成對 span 之外的中文包起來」）
     * 就補完了，只是這裡與 lib/i18n.ts 的註解沒跟著改，於是這頁被兩行過時的說明
     * 擋在英文區外一個月。2026-09-07 驗過才放行：英文頁 <main> 內的可見中文只剩
     * 語言切換鈕的「中」（與已上線的另外四頁一致），中英可見字數比 1.68 也落在
     * 那四頁 1.53–1.76 的區間內——沒有整段漏譯。
     */
    descriptionEn:
      'The three-stage evolution of the funnel (AIDA to AARRR to Flywheel), what AEO/GEO and the zero-click era demand, plus three frameworks worth knowing: JTBD, StoryBrand and the Hook Model. Marketing Roadmap W1-2.',
    tags: ['行銷', '框架', 'AEO/GEO'],
    date: '2026-06-07',
    url: '/projects/marketing/marketing-foundations/',
  },
  {
    slug: 'social-platforms-2026',
    title: '社交平台 2026 生態',
    titleEn: 'Social Platform Ecosystems 2026',
    description: 'TikTok/Reels/Shorts 演算法差異、LinkedIn dwell time 機制、小紅書種草文化與 Pinterest 長尾流量——八大平台的經營邏輯與選擇框架。行銷學習地圖 W3-5。',
    tags: ['社群經營', '演算法', '短影音'],
    date: '2026-06-14',
    url: '/projects/marketing/social-platforms-2026/',
  },
  {
    slug: 'tech-publishing',
    title: '技術人發文平台：文化與禁忌',
    titleEn: 'Tech Publishing Platforms',
    description: 'Hacker News、Product Hunt、Reddit 的生存規則，canonical 跨發策略、build in public 的透明度取捨，與 GitHub README 行銷。行銷學習地圖 W6-7。',
    tags: ['開發者行銷', 'Launch', 'Build in Public'],
    date: '2026-06-21',
    url: '/projects/marketing/tech-publishing/',
  },
  {
    slug: 'short-video',
    title: '短影音製作方法',
    titleEn: 'Short-Form Video Production',
    description: '六種 hook 公式與四段式腳本、三平台規格與 safe zone、CapCut/DaVinci/Descript 工具選型，到一源多用 repurposing 系統與 social SEO 發布策略。行銷學習地圖 W8-10。',
    tags: ['短影音', '腳本', 'Repurposing'],
    date: '2026-06-28',
    url: '/projects/marketing/short-video/',
  },
  {
    slug: 'faceless-pipeline',
    title: '不露臉短影音 Pipeline',
    titleEn: 'The Faceless Video Pipeline',
    description: '五種 faceless 類型、中文 TTS 選型、AI 影片工具 2026 現況、n8n 自動化管線、YouTube/TikTok AI 政策紅線，與手作 process video 的零風險路線。行銷學習地圖 W11-12，Q1 完結。',
    tags: ['Faceless', 'AI 工具', '合規'],
    date: '2026-07-05',
    url: '/projects/marketing/faceless-pipeline/',
  },
  {
    slug: 'seo-aeo-geo',
    title: 'SEO 到 AEO/GEO',
    titleEn: 'From SEO to AEO/GEO',
    description: '爬取與索引、搜尋意圖、頁面優化，再到 AEO／GEO 的研究證據、AI 爬蟲控制與量測。行銷學習地圖 W13-15，Q2 開篇。',
    tags: ['SEO', 'AEO/GEO', 'AI 搜尋'],
    date: '2026-12-25',
    url: '/projects/marketing/seo-aeo-geo/',
  },
  {
    slug: 'email-newsletter',
    title: '電子報經營',
    titleEn: 'Email Newsletters',
    description: '平台選擇、名單成長、個資告知與退訂、寄送驗證與指標判讀，兩週做出訂閱頁和第一封信。行銷學習地圖 W16-17。',
    tags: ['電子報', '名單經營', 'Email'],
    date: '2026-12-25',
    url: '/projects/marketing/email-newsletter/',
  },
];
