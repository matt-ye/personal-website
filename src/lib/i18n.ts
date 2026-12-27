/*
 * i18n 的單一事實來源：哪些頁面已經有 /en/ 的獨立網址。
 *
 * 遷移是逐頁進行的（見 docs/i18n-architecture-plan.md），過程中站上同時存在
 * 兩種頁面。站內連結必須知道差別——否則在英文頁點一個連結會被踢回中文，
 * 或更糟，連到一個還不存在的 /en/ 網址。
 *
 * 遷移一頁就在 MIGRATED_PATHS 加一條。這裡是唯一需要改的地方：
 * BaseLayout 的 hreflang、Header/Footer 的連結、各頁的站內連結都讀這份清單。
 */

/**
 * 已經有 /en/ 對應網址的路徑。結尾一律帶斜線，與站上的網址格式一致。
 *
 * ⚠ 新增 [...lang] 頁面時**必須**同步加進來，否則那頁不會輸出 hreflang——
 * 而缺 hreflang 在畫面上完全看不出來。astro.config.mjs 的 verifyI18nHreflang
 * 會在建置期比對 dist 裡實際產出的 /en/ 頁面與這份清單，漏了就讓 build 失敗。
 */
export const MIGRATED_PATHS = [
  '/',
  '/about/',
  '/sponsor/',
  '/privacy/',
  /* 預約會談（上線前 noindex、不進 sitemap） */
  '/booking/',
  /* 服務與報價（noindex、不進導覽列與 sitemap） */
  '/services/',
  '/projects/',
  '/projects/my-midnight-spot/',
  '/writing/winter-visit/',
  '/coaching/',
  '/speeches/',
  '/projects/agent-skills/',
  '/projects/diet-calculator/',
  '/writing/',
  '/projects/marketing/',
  '/projects/one-more-step/',
  '/projects/family-investing-course/',
  /* marketing 專欄的手刻頁。這五頁的判準另有一層：staticPageMeta 要有填英文欄位
     （titleEn/descriptionEn），StaticPageLayout 與 [slug].astro 都讀那個判準。 */
  '/projects/marketing/faceless-pipeline/',
  '/projects/marketing/marketing-foundations/',
  '/projects/marketing/social-platforms-2026/',
  '/projects/marketing/tech-publishing/',
  '/projects/marketing/short-video/',
  '/projects/marketing/seo-aeo-geo/',
  '/projects/marketing/email-newsletter/',
  '/writing/symbolic-reminder/',
  /* 紀念頁：英文版由整頁對照表翻出（機制 C）。改走 TemplateShell 後 hreflang 由 BaseLayout 依這份清單輸出 */
  '/writing/In-Memory-of-Miguel-Li/',
  /* content collection 的 Markdown 文章。中文在 src/content/blog/<slug>.md、
     英文在 src/content/blog/en/<slug>.md，路由是 [...lang]/writing/[slug].astro。

     這批和上面的手刻頁不同，網址是從檔案推導出來的——所以 [slug].astro 的
     getStaticPaths 有一道守衛：中文檔沒有英文對應檔就讓 build 失敗，
     避免這份清單宣稱有英文版、hreflang 卻指到 404。 */
  '/writing/my-midnight-spot/',
  '/writing/hello-world/',
  '/writing/hardcore-presentation-00-roadmap/',
  '/writing/management-3r-01-manifesto/',
  /* #02、#03 目前是 draft，先登記：翻成 draft: false 時不必再改這裡 */
  '/writing/management-3r-02-what-is-management/',
  '/writing/management-3r-03-decision-traps/',
  '/writing/seo-rules-with-sources/',
  '/writing/family-investing-01-why-invest/',
  '/writing/family-investing-02-inflation/',
  '/writing/family-investing-03-interest-rate/',
  '/writing/family-investing-04-what-is-stock/',
  '/writing/family-investing-05-etf-dca/',
  '/writing/family-investing-06-economic-moat/',
  '/writing/family-investing-07-financial-statements/',
  '/writing/family-investing-08-capital-allocation-intro/',
  '/projects/one-more-step/aw32/',
  '/projects/one-more-step/daniels-talk/',
  /* atcc-judges 原本由 StaticPageLayout 依 meta 輸出 hreflang；改走 TemplateShell 後由這裡判斷 */
  '/projects/one-more-step/atcc-judges/',
  /* 同上（#342 套用資料與證據版型） */
  '/projects/one-more-step/quantum-photonics-investing/',
  '/projects/one-more-step/investment-notes/',
  '/projects/one-more-step/ga4-guide/',
  '/projects/one-more-step/futures-thinking-yc/',
  /* 課後回顧有英文版；投影片子頁 slides/ 只有中文，不登記 */
  '/projects/one-more-step/agent-talking-to-doing/',
  '/projects/one-more-step/ip-governance-ai/',
  /* 同上（#342 套用教材版型） */
  '/projects/one-more-step/boppps/',
  '/projects/one-more-step/lemon-squeezy/',
  '/projects/family-investing-course/week-01-tvm/',
  '/projects/family-investing-course/week-02-inflation/',
  '/projects/family-investing-course/week-03-interest-rates/',
  '/projects/family-investing-course/week-04-accounting/',
  '/projects/family-investing-course/week-05-income-statement/',
  '/projects/family-investing-course/week-06-balance-sheet/',
  '/projects/family-investing-course/week-07-cash-flow/',
  '/projects/family-investing-course/week-08-quality-red-flags/',
  '/projects/family-investing-course/week-09-dupont-ratios/',
  '/projects/family-investing-course/week-10-market-structure/',
  '/projects/family-investing-course/week-11-macro-indicators/',
  '/projects/family-investing-course/week-12-cycles-rotation/',
  '/projects/family-investing-course/week-13-q1-capstone/',
  '/projects/family-investing-course/week-14-asset-allocation/',
  '/projects/family-investing-course/week-15-mpt/',
  '/projects/family-investing-course/week-16-index-investing/',
  '/projects/family-investing-course/week-17-entry-strategy/',
  '/projects/family-investing-course/week-18-position-rebalancing/',
  '/projects/family-investing-course/week-19-relative-valuation/',
  '/projects/family-investing-course/week-20-dcf/',
  '/projects/family-investing-course/week-21-margin-of-safety/',
  '/projects/family-investing-course/week-22-moat-five-forces/',
  '/projects/family-investing-course/week-23-behavioral-finance/',
  '/projects/family-investing-course/week-24-buffett-letters/',
  '/projects/family-investing-course/week-25-marks-cycles/',
  '/projects/family-investing-course/week-26-q2-capstone-thesis/',
  '/projects/family-investing-course/week-27-returns-portfolio/',
  '/projects/family-investing-course/week-28-risk-measurement/',
  '/projects/family-investing-course/week-29-sharpe-family/',
  '/projects/family-investing-course/week-30-brinson-attribution/',
  '/projects/family-investing-course/week-31-benchmarks-tracking/',
  '/projects/family-investing-course/week-32-factor-investing/',
  '/projects/family-investing-course/week-33-derivatives-hedging/',
  '/projects/family-investing-course/week-34-execution/',
  '/projects/family-investing-course/week-35-fund-industry/',
  '/projects/family-investing-course/week-36-decision-process/',
  '/projects/family-investing-course/week-37-stress-testing/',
  '/projects/family-investing-course/week-38-journal-review/',
  '/projects/family-investing-course/week-39-q3-capstone-report/',
  '/projects/family-investing-course/week-40-cfo-overview/',
  '/projects/family-investing-course/week-41-capital-budgeting/',
  '/projects/family-investing-course/week-42-wacc-capm/',
  '/projects/family-investing-course/week-43-capital-structure/',
  '/projects/family-investing-course/week-44-dividend-policy/',
  '/projects/family-investing-course/week-45-working-capital/',
  '/projects/family-investing-course/week-46-financial-planning/',
  '/projects/family-investing-course/week-47-mergers-acquisitions/',
  '/projects/family-investing-course/week-48-treasury-hedging/',
  '/projects/family-investing-course/week-49-governance-fraud/',
  '/projects/family-investing-course/week-50-taxes-taiwan/',
  '/projects/family-investing-course/week-51-investor-relations/',
  '/projects/family-investing-course/week-52-annual-capstone/',
] as const;

/**
 * 把站內路徑轉成當前語言該去的網址。
 *
 * 尚未遷移的頁面**刻意維持原路徑**——連到中文版好過連到 404。
 * 使用者在那一頁仍可用切換鈕看英文（未遷移的頁面保留 CSS 雙語機制）。
 */
export function localeHref(path: string, locale: string | undefined): string {
  if (locale !== 'en') return path;
  return (MIGRATED_PATHS as readonly string[]).includes(path) ? `/en${path}` : path;
}

/** 這個路徑是否已經有英文版（決定要不要輸出 hreflang）。 */
export function hasEnglishRoute(pathname: string): boolean {
  const zhPath = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  return (MIGRATED_PATHS as readonly string[]).includes(zhPath);
}
