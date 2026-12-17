// 純函式：CSV 解析、篩選、UTM、HTML 渲染。不碰 Workers 專屬 API，test.mjs 直接在 node 裡 import。

/** RFC 4180 CSV：引號內的逗號／換行、"" 跳脫。回傳二維陣列。 */
export function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

/** CSV → 物件陣列；表頭缺 required 任一欄就丟錯（gviz 分頁名打錯會回 200 給第一個分頁）。 */
export function csvToObjects(text, required) {
  const [header = [], ...body] = parseCSV(text);
  const keys = header.map((h) => h.trim().toLowerCase());
  const missing = required.filter((k) => !keys.includes(k));
  if (missing.length) throw new Error(`header missing: ${missing.join(', ')}`);
  return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
}

/** Asia/Taipei 的今天（YYYY-MM-DD）。台灣沒有日光節約，固定 +8。 */
export function taipeiToday(now = new Date()) {
  return new Date(now.getTime() + 8 * 3600e3).toISOString().slice(0, 10);
}

/** YYYY-MM-DD（容忍 YYYY/M/D）→ 補零字串；空白或格式不對回 ''（視為不限）。 */
function normDate(s) {
  const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(s || '');
  return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
}

const isTrue = (v) => String(v).trim().toLowerCase() === 'true';

/** show=TRUE 且今天落在 [start, end]（含頭尾）。 */
export function isVisible(row, today) {
  if (!isTrue(row.show)) return false;
  const start = normDate(row.start), end = normDate(row.end);
  if (start && today < start) return false;
  if (end && today > end) return false;
  return true;
}

/** 只接受 http/https；其他（javascript:、mailto: …）回 null。 */
export function safeUrl(raw) {
  try {
    const u = new URL(raw);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch { return null; }
}

/** 合併 UTM 進既有 query；網址上已有的 utm_* 以作者原本寫的為準。 */
export function addUtm(href, campaign) {
  const u = new URL(href);
  const add = { utm_source: 'linktree', utm_medium: 'social' };
  if (campaign) add.utm_campaign = campaign;
  for (const [k, v] of Object.entries(add)) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
  return u.href;
}

const pick = (zh, en, lang) => (lang === 'en' && en ? en : zh);

/** 縮圖：thumb 欄（http/https）優先；空白時，mattye.dev 專案頁且 cards（有 card.webp 的 slug）含該 slug → 用 card.webp；否則 null。 */
export function thumbFor(row, cards = []) {
  if (row.thumb) return safeUrl(row.thumb);
  const href = safeUrl(row.url);
  const u = href && new URL(href);
  const m = u && u.hostname === 'mattye.dev' && /^\/(?:en\/)?projects\/([a-z0-9-]+)\/?$/.exec(u.pathname);
  return m && cards.includes(m[1]) ? `https://mattye.dev/images/projects/${m[1]}/card.webp` : null;
}

/** 篩選、排序、分組。回傳 [{ label, links:[{id,title,note,href,icon,thumb,highlight}] }]，保持 group 首次出現順序。
 *  cards：有 card.webp 的專案 slug（project-cards.json）。 */
export function buildGroups(rows, lang, today, cards = []) {
  const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : Infinity; };
  const groups = new Map();
  rows
    .filter((r) => isVisible(r, today))
    .map((r, i) => ({ r, i }))
    .sort((a, b) => num(a.r.order) - num(b.r.order) || a.i - b.i)
    .forEach(({ r }) => {
      const href = safeUrl(r.url);
      if (!href) return;
      const key = r.group || '';
      if (!groups.has(key)) groups.set(key, { label: pick(r.group, r.group_eng, lang), links: [] });
      groups.get(key).links.push({
        id: r.id || r.order || '',
        title: pick(r.title, r.title_eng, lang),
        note: pick(r.note, r.note_eng, lang),
        href: isTrue(r.utm) ? addUtm(href, r.utm_campaign) : href,
        icon: r.icon,
        thumb: thumbFor(r, cards),
        highlight: isTrue(r.highlight),
      });
    });
  return [...groups.values()];
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 單色線條圖示（24×24，stroke=currentColor）。品牌圖示是簡化線條，不是官方標誌。
const ICONS = {
  gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  sparkles: '<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
  scholar: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><line x1="22" y1="10" x2="22" y2="16"/>',
  line: '<path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9L10 21l3.5-2.2C18.3 17.9 22 14.8 22 11c0-4.4-4.5-8-10-8z"/><path d="M7 9v4h2M11 9v4M14 13V9l3 4V9"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
  threads: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"/>',
  orcid: '<circle cx="12" cy="12" r="10"/><line x1="8" y1="10" x2="8" y2="17"/><line x1="8" y1="7" x2="8" y2="7.01"/><path d="M11 10h2.5a3.5 3.5 0 0 1 0 7H11z"/>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
};
const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[String(k).trim().toLowerCase()] || ICONS.link}</svg>`;

const GA_ID = 'G-1RKL72DPPW';
const AVATAR = 'https://mattye.dev/images/links/avatar.webp';
const OG_IMAGE = 'https://mattye.dev/og-logo.png';
const NAME = '葉淨維 Matt Ching-Wei Ye';

// 色彩對齊主站 src/styles/global.css 的 token（淺色 :root／深色 [data-theme=dark]）；主站改色時要手動同步。
const CSS = `
:root{color-scheme:light;--bg:#fff;--surface:#f7f8fa;--text:#111;--muted:#666;--border:#e8e8e8;--accent:#1d4ed8;--accent-hover:#1e40af;--accent-fg:#fff;
--font:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue','PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif}
:root[data-theme=dark]{color-scheme:dark;--bg:#0b0d18;--surface:#11142a;--text:#eef1ff;--muted:#8b93bf;--border:rgba(255,255,255,.08);--accent:#93c5fd;--accent-hover:#bfdbfe;--accent-fg:#0b1220}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){color-scheme:dark;--bg:#0b0d18;--surface:#11142a;--text:#eef1ff;--muted:#8b93bf;--border:rgba(255,255,255,.08);--accent:#93c5fd;--accent-hover:#bfdbfe;--accent-fg:#0b1220}}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:var(--font);background:var(--bg);color:var(--text);line-height:1.6;-webkit-text-size-adjust:100%}
main{max-width:480px;margin:0 auto;padding:1.5rem 1rem 2.5rem}
.top{display:flex;justify-content:flex-end;align-items:center;gap:.25rem;font-size:.875rem}
.top a,.top span{padding:.25rem .5rem}
.top span{color:var(--muted)}
.theme{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border:1px solid var(--border);border-radius:8px;background:none;color:var(--text);cursor:pointer}
.theme[hidden]{display:none}
.theme:hover{border-color:var(--accent)}
.theme:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.theme svg{width:18px;height:18px}
.theme .sun,[data-theme=dark] .theme .moon{display:none}
[data-theme=dark] .theme .sun{display:block}
a{color:var(--accent)}
a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
header{text-align:center;margin:.5rem 0 2rem}
.avatar{width:96px;height:96px;border-radius:50%;margin:0 auto 1rem;display:block;background:var(--surface);overflow:hidden;font-size:0}
h1{font-size:1.25rem;font-weight:700;line-height:1.4}
.bio{color:var(--muted);font-size:.875rem;margin-top:.5rem}
h2{font-size:.875rem;font-weight:600;color:var(--muted);margin:1.5rem 0 .5rem;letter-spacing:.04em}
ul{list-style:none;display:flex;flex-direction:column;gap:.5rem}
.card{display:flex;align-items:center;gap:.75rem;min-height:48px;padding:.75rem 1rem;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);text-decoration:none;transition:border-color .15s}
.card:hover{border-color:var(--accent)}
.card .ico{flex:none;color:var(--accent)}
.card .th{flex:none;width:80px;height:50px;border-radius:6px;object-fit:cover;background:var(--bg);border:1px solid var(--border)}
.card .t{display:block;font-weight:600}
.card .n{display:block;font-size:.875rem;color:var(--muted)}
.card.hl{background:var(--accent);border-color:var(--accent);color:var(--accent-fg)}
.card.hl:hover{background:var(--accent-hover);border-color:var(--accent-hover)}
.card.hl .ico,.card.hl .n{color:var(--accent-fg)}
footer{text-align:center;font-size:.875rem;margin-top:2.5rem;color:var(--muted)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

// 主題：與主站 BaseLayout／Header 同一個 localStorage key 'theme'（'light'|'dark'）。不同子網域的 localStorage 不共用，只是保持一致。
// THEME_INIT 放 <head> 最前面同步執行，第一次繪製前就套好 data-theme，避免閃白／閃黑；沒有存過就跟系統。
// JS 關掉時沒有 data-theme，CSS 退回 prefers-color-scheme；按鈕預設 hidden，由 THEME_BUTTON 打開。
const THEME_INIT = "try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)}catch(e){}";
const THEME_BUTTON = "(function(){var b=document.getElementById('theme'),h=document.documentElement;function s(){b.setAttribute('aria-pressed',String(h.getAttribute('data-theme')==='dark'))}s();b.hidden=false;b.addEventListener('click',function(){var n=h.getAttribute('data-theme')==='dark'?'light':'dark';h.setAttribute('data-theme',n);try{localStorage.setItem('theme',n)}catch(e){}s()})})();";
const SUN = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
const MOON = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

/** 整頁 HTML。所有來自 Sheet 的字串都經 esc()。 */
export function renderPage({ groups, bio, lang }) {
  const en = lang === 'en';
  const desc = bio || (en ? 'Links from Matt Ching-Wei Ye' : '葉淨維 Matt Ching-Wei Ye 的連結');
  const title = en ? 'Links · Matt Ching-Wei Ye' : '連結 · 葉淨維 Matt Ching-Wei Ye';
  const list = groups.map((g) => `${g.label ? `<h2>${esc(g.label)}</h2>` : ''}<ul>${g.links.map((l) =>
    `<li><a class="card${l.highlight ? ' hl' : ''}" href="${esc(l.href)}" data-link-id="${esc(l.id)}">${l.thumb ? `<img class="th" src="${esc(l.thumb)}" alt="" width="80" height="50" loading="lazy" decoding="async">` : icon(l.icon)}<span><span class="t">${esc(l.title)}</span>${l.note ? `<span class="n">${esc(l.note)}</span>` : ''}</span></a></li>`).join('')}</ul>`).join('');
  return `<!DOCTYPE html>
<html lang="${en ? 'en' : 'zh-TW'}">
<head>
<meta charset="utf-8">
<script>${THEME_INIT}</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${OG_IMAGE}">
<link rel="icon" href="https://mattye.dev/favicon.svg" type="image/svg+xml">
<style>${CSS}</style>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-link-id]');if(a)gtag('event','click_linktree',{link_id:a.dataset.linkId,link_url:a.href});});</script>
</head>
<body>
<main>
<div class="top"><nav aria-label="Language">${en ? '<a href="?lang=zh" hreflang="zh-TW" lang="zh-TW">中文</a><span aria-current="true">EN</span>' : '<span aria-current="true">中文</span><a href="?lang=en" hreflang="en" lang="en">EN</a>'}</nav>
<button type="button" class="theme" id="theme" aria-label="${en ? 'Toggle color theme' : '切換深淺色'}" aria-pressed="false" hidden>${SUN}${MOON}</button></div>
<header>
<img class="avatar" src="${AVATAR}" alt="${esc(NAME)}" width="96" height="96">
<h1>${esc(NAME)}</h1>
${bio ? `<p class="bio">${esc(bio)}</p>` : ''}
</header>
${list}
<footer><a href="https://mattye.dev/${en ? 'en/' : ''}">mattye.dev</a></footer>
</main>
<script>${THEME_BUTTON}</script>
</body>
</html>`;
}
