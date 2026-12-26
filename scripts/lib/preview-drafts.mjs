/*
 * 預覽部署要不要把 draft 文章也建出來。
 *
 * 起因：PR 的 Cloudflare 預覽站照正式規則 build，`draft: true` 的文章不會產出，
 * 審稿的人點進預覽只看得到首頁，要看草稿得自己在本機翻 draft 再 build。
 *
 * 規則——只有下面兩種情況顯示草稿，其餘一律照正式規則：
 *   ① Cloudflare Pages 的非 main 分支部署（CF_PAGES=1 且 CF_PAGES_BRANCH 不是 main）
 *   ② 本機手動指定 SHOW_DRAFTS=1（例：`SHOW_DRAFTS=1 npm run build`）
 *
 * 正式站（main 分支）與 GitHub Actions 的 build 兩個條件都不成立：
 * 正式站不會出現草稿，CI 的各項 verify 也照舊嚴格。
 * 判斷寫成「明確是預覽才開」，環境變數缺漏時的結果是不顯示草稿。
 *
 * 草稿頁只能從網址直接打開：不進 /writing/ 列表、RSS 與延伸閱讀
 * （那些走 src/lib/writing.ts，過濾條件沒有動）。
 */
const env = process.env;

export const SHOW_DRAFTS =
  env.SHOW_DRAFTS === '1' ||
  (env.CF_PAGES === '1' && Boolean(env.CF_PAGES_BRANCH) && env.CF_PAGES_BRANCH !== 'main');

/** 草稿頁 <head> 裡的記號。astro.config.mjs 的 hreflang 檢查靠它認出草稿頁並放行。 */
export const DRAFT_MARKER = '<meta name="draft-preview" content="true">';
