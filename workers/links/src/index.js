// links.mattye.dev：讀公開 Sheet（gviz CSV）→ 伺服端渲染 link tree。
// 資料來源順序：60 秒快取 → 即時抓 Sheet → 上一份成功結果（長 TTL 快取）→ 打包的 fallback.json。
// Sheet 是公開鏡像（IMPORTRANGE），要改內容請改原檔，不要寫鏡像。
import { csvToObjects, buildGroups, renderPage, taipeiToday } from './lib.js';
import fallback from '../fallback.json';
import projectCards from '../project-cards.json';

const SHEET_ID = '1vYSAfnbqFzLNBNcPY5dd8XRxvVozt1IDd-kIqKO5swA';
const gviz = (sheet) =>
  `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheet)}`;
const FRESH_KEY = 'https://links.mattye.dev/__cache/fresh';
const LAST_GOOD_KEY = 'https://links.mattye.dev/__cache/last-good';
const FRESH_TTL = 60;
const LAST_GOOD_TTL = 30 * 24 * 3600;

async function fetchCSV(sheet) {
  const res = await fetch(gviz(sheet), { signal: AbortSignal.timeout(5000), cf: { cacheTtl: 0 } });
  if (!res.ok) throw new Error(`${sheet}: HTTP ${res.status}`);
  return res.text();
}

async function fetchLive() {
  const rows = csvToObjects(await fetchCSV('linktree'), ['url', 'title']);
  let bio = null;
  try {
    const kv = csvToObjects(await fetchCSV('site_content'), ['key', 'value']).find((r) => r.key === 'links_bio');
    if (kv?.value) bio = { zh: kv.value, en: kv.value_eng || '' };
  } catch { /* 簡介讀不到不影響連結，退回 fallback 文字 */ }
  return { rows, bio: bio || fallback.bio, fetchedAt: new Date().toISOString() };
}

const jsonResponse = (obj, ttl) => new Response(JSON.stringify(obj), {
  headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${ttl}` },
});

/** 回 { rows, bio, source: live|stale|fallback, fetchedAt, error? } */
async function getData(ctx) {
  const cache = caches.default;
  const hit = await cache.match(FRESH_KEY);
  if (hit) return hit.json();

  let data;
  try {
    data = { ...(await fetchLive()), source: 'live' };
    ctx.waitUntil(cache.put(LAST_GOOD_KEY, jsonResponse(data, LAST_GOOD_TTL)));
  } catch (err) {
    const error = String(err?.message || err).slice(0, 200);
    const last = await cache.match(LAST_GOOD_KEY);
    data = last
      ? { ...(await last.json()), source: 'stale', error }
      : { rows: fallback.rows, bio: fallback.bio, source: 'fallback', fetchedAt: null, error };
  }
  // 失敗時也寫入 60 秒快取：Google 掛掉期間不會每個請求都再打一次。
  ctx.waitUntil(cache.put(FRESH_KEY, jsonResponse(data, FRESH_TTL)));
  return data;
}

function pickLang(request, url) {
  const q = url.searchParams.get('lang');
  if (q === 'en' || q === 'zh') return q;
  return /^en\b/i.test(request.headers.get('Accept-Language') || '') ? 'en' : 'zh';
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method Not Allowed', { status: 405 });

    if (url.pathname === '/healthz') {
      const d = await getData(ctx);
      const visible = buildGroups(d.rows, 'zh', taipeiToday()).reduce((n, g) => n + g.links.length, 0);
      return new Response(JSON.stringify({
        source: d.source, rows: d.rows.length, visible, fetchedAt: d.fetchedAt, ...(d.error ? { error: d.error } : {}),
      }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }

    if (url.pathname !== '/') return new Response('Not Found', { status: 404 });

    const d = await getData(ctx);
    const lang = pickLang(request, url);
    const html = renderPage({
      groups: buildGroups(d.rows, lang, taipeiToday(), projectCards),
      bio: lang === 'en' ? d.bio?.en || d.bio?.zh : d.bio?.zh,
      lang,
    });
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
        'Vary': 'Accept-Language',
        'X-Data-Source': d.source,
      },
    });
  },
};
