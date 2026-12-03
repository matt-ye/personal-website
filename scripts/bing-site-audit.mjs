#!/usr/bin/env node
// Bing Webmaster Tools 帳戶健檢：列出帳戶底下每個網站的驗證狀態、已提交的 sitemap、
// URL 提交配額，並（預設）把「網站自己宣告、但 BWT 還沒收到」的 sitemap 補提交。
//
//   BING_KEY=… node scripts/bing-site-audit.mjs            # 健檢＋補提交
//   BING_KEY=… node scripts/bing-site-audit.mjs --dry-run  # 只看不動
//
// 金鑰是「帳戶層級」的（BWT → Settings → API access），所以一把就能看到帳戶裡
// 所有網站——不只 mattye.dev。這也是這支腳本放在本 repo 卻能查其他專案的原因。
//
// ⚠ 金鑰走 query string（微軟的設計）。任何情況都不要把整串 URL 印出來；
//   錯誤訊息只印方法名與狀態碼。
// ⚠ GetUserSites 會回每個網站的驗證碼（AuthenticationCode／DnsVerificationCode）。
//   那是能用來認領網站的憑證，這裡刻意不印。
import { appendFileSync } from 'node:fs';

const KEY = (process.env.BING_KEY ?? '').trim();
if (!KEY) { console.error('BING_KEY 沒有值（repo secret BING_WEBMASTER_API_KEY）'); process.exit(1); }
const DRY = process.argv.includes('--dry-run');
const BASE = 'https://ssl.bing.com/webmaster/api.svc/json';
const auth = `apikey=${encodeURIComponent(KEY)}`;
// 掛住的站不該拖住整份報告：每個請求各自限時，逾時當成該項查詢失敗
const TIMEOUT = 20_000;
// 自報身分：有些站（或它前面的 CDN）會擋沒有 UA 的機房流量
const UA = 'Mozilla/5.0 (compatible; mattye-site-audit/1.0; +https://mattye.dev)';

async function api(method, params = {}, body) {
  const qs = Object.entries(params).map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join('');
  const res = await fetch(`${BASE}/${method}?${auth}${qs}`, {
    signal: AbortSignal.timeout(TIMEOUT),
    ...(body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
    }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} HTTP ${res.status}: ${text.slice(0, 200)}`);
  try { return JSON.parse(text).d; } catch { return null; }
}
// 單一網站的某個查詢失敗不該讓整份報告消失
const safe = async (fn) => { try { return { ok: await fn() }; } catch (e) { return { err: e.message }; } };

// 網站自己宣告的 sitemap：robots.txt 的 Sitemap: 行為準，沒有才試慣例路徑。
// 只收真的回 200 且長得像 XML 的——把 404 頁提交給 Bing 只會多一筆錯誤。
// 回傳 { live, probes }：probes 記下每個探測的結果，這樣「讀不到」時報告能分辨是
// 網站真的沒有、還是 runner 被擋（首跑時四個站全數落空，卻看不出原因）。
async function discoverSitemaps(siteUrl) {
  const origin = new URL(siteUrl).origin;
  const found = new Set();
  const probes = [];
  const get = async (u) => {
    try {
      const r = await fetch(u, { redirect: 'follow', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(TIMEOUT) });
      return { status: r.status, text: r.ok ? await r.text() : '' };
    } catch (e) { return { status: 0, text: '', err: e.cause?.code ?? e.name }; }
  };
  const robots = await get(`${origin}/robots.txt`);
  for (const m of robots.text.matchAll(/^\s*sitemap:\s*(\S+)/gim)) found.add(m[1]);
  probes.push(`robots.txt ${robots.err ?? `HTTP ${robots.status}`}${robots.status === 200 ? `，宣告 ${found.size} 個` : ''}`);
  if (found.size === 0) for (const p of ['/sitemap-index.xml', '/sitemap.xml']) found.add(origin + p);
  const live = [];
  for (const u of found) {
    const r = await get(u);
    const isXml = /<(urlset|sitemapindex)/i.test(r.text.slice(0, 2000));
    if (isXml) live.push(u);
    probes.push(`${new URL(u).pathname} ${r.err ?? `HTTP ${r.status}`}${r.status === 200 && !isXml ? '（不是 sitemap XML）' : ''}`);
  }
  return { live, probes };
}

const norm = (u) => u.replace(/\/+$/, '').toLowerCase();
const date = (s) => { const m = /\/Date\((-?\d+)/.exec(s ?? ''); return m && +m[1] > 0 ? new Date(+m[1]).toISOString().slice(0, 10) : '—'; };

const out = [];
const say = (s = '') => { console.log(s); out.push(s); };

// GetFeeds 在網站沒有任何 sitemap 時回的 d 可能是 null，一律當空陣列處理
const listFeeds = async (siteUrl) => (await api('GetFeeds', { siteUrl })) ?? [];

const sites = await api('GetUserSites');
if (!Array.isArray(sites)) { console.error('GetUserSites 回應不是陣列（金鑰失效或 API 格式變動？）'); process.exit(1); }
say(`## Bing Webmaster Tools 帳戶健檢（${new Date().toISOString().slice(0, 16)}Z${DRY ? '，dry-run' : ''}）`);
say();
say(`帳戶內共 ${sites.length} 個網站。`);
say();
say('| 網站 | 已驗證 | BWT 內的 sitemap | 網站宣告的 sitemap | 本次動作 | 配額（日／月剩餘） |');
say('|---|---|---|---|---|---|');

let problems = 0;
const submitted = new Map(); // siteUrl → 本次送出的 sitemap，供最後複查
for (const s of sites) {
  const site = s.Url;
  const feeds = await safe(() => listFeeds(site));
  const quota = await safe(() => api('GetUrlSubmissionQuota', { siteUrl: site }));
  const { live: declared, probes } = await discoverSitemaps(site);
  const have = new Set((feeds.ok ?? []).map((f) => norm(f.Url)));
  const missing = declared.filter((u) => !have.has(norm(u)));

  const actions = [];
  if (!s.IsVerified) { actions.push('⚠ 未驗證，無法提交'); problems++; }
  else for (const u of missing) {
    if (DRY) { actions.push(`（dry-run）會提交 ${u}`); continue; }
    const r = await safe(() => api('SubmitFeed', {}, { siteUrl: site, feedUrl: u }));
    if (r.err) { actions.push(`✗ 提交失敗 ${u}：${r.err}`); problems++; }
    else { actions.push(`✓ 已提交 ${u}`); submitted.set(site, [...(submitted.get(site) ?? []), u]); }
  }
  if (s.IsVerified && declared.length === 0) { actions.push(`⚠ 讀不到網站宣告的 sitemap（${probes.join('；')}）`); problems++; }

  const feedCell = feeds.err ? `查詢失敗：${feeds.err}`
    : feeds.ok.length ? feeds.ok.map((f) => `${f.Url}（${f.UrlCount ?? '?'} 網址，上次抓 ${date(f.LastCrawled)}，狀態 ${f.Status ?? '?'}）`).join('<br>') : '無';
  say(`| ${site} | ${s.IsVerified ? '✓' : '✗'} | ${feedCell} | ${declared.join('<br>') || '無'} | ${actions.join('<br>') || '無需動作'} | ${quota.ok ? `${quota.ok.DailyQuota}／${quota.ok.MonthlyQuota}` : '—'} |`);
}

// 補提交後再查一次，確認 BWT 真的記下來了（同 URL 提交的教訓：成功回應分不出收了沒）
if (!DRY) {
  say();
  say('### 補提交後複查');
  for (const s of sites.filter((x) => x.IsVerified)) {
    const feeds = await safe(() => listFeeds(s.Url));
    if (feeds.err) { say(`- ${s.Url}：查詢失敗 ${feeds.err}`); continue; }
    const have = new Set(feeds.ok.map((f) => norm(f.Url)));
    // SubmitFeed 回成功卻沒出現在 GetFeeds 裡，才是真正要人看的情況
    const lost = (submitted.get(s.Url) ?? []).filter((u) => !have.has(norm(u)));
    if (lost.length) problems++;
    say(`- ${s.Url}：${feeds.ok.map((f) => f.Url).join('、') || '仍無 sitemap'}${lost.length ? `　⚠ 已送出但 BWT 沒記下：${lost.join('、')}` : ''}`);
  }
}

if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.join('\n') + '\n');
if (problems) { console.log(`::warning::有 ${problems} 項需要人工處理，見上表`); }
