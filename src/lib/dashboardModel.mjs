// /dashboard 的資料整理（純函式，不碰 DOM）。測試：node --test tests/dashboard-model.test.mjs
//
// 分層：網站（依網域）與 GitHub（依 repo）是兩種不同的數字，永遠不相加；
// 「專案」只是把同一個專案的網站與 repo 並排。

export const WIN_DAYS = { d7: 7, d28: 28, d90: 90, d180: 180, d365: 365 };
export const MAIN_HOST = 'mattye.dev';

const parseUrl = (url) => { try { return new URL(url); } catch { return null; } };
export const hostOf = (url) => parseUrl(url)?.hostname.replace(/^www\./, '') ?? '';
// 目前的網域都是兩段（mattye.dev、telaaurealab.com）；出現 .com.tw 這類三段網域時要改這裡
export const rootOf = (host) => host.split('.').slice(-2).join('.');

const DAY_MS = 864e5;
export const addDays = (iso, n) => new Date(Date.parse(iso) + n * DAY_MS).toISOString().slice(0, 10);
const lastDate = (daily) => daily.reduce((m, d) => (d.date > m ? d.date : m), '');

// 取最近 N 天並把沒有資料的日子補 0。GA4 不回零流量的日子，流量小的子網域
// 若直接取最後 N 列，「7 天」會畫成跨好幾週。起點不早於第一筆資料，避免新站前面一長段假的 0。
export function dailyWindow(daily, days, end) {
  if (!daily?.length) return [];
  const byDate = new Map(daily.map((d) => [d.date, d]));
  const first = daily.reduce((m, d) => (d.date < m ? d.date : m), daily[0].date);
  const last = [end ?? '', lastDate(daily)].sort().at(-1);
  const start = [addDays(last, 1 - days), first].sort().at(-1);
  const out = [];
  for (let date = start; date <= last; date = addDays(date, 1)) {
    out.push(byDate.get(date) ?? { date, users: 0, views: 0, sessions: 0 });
  }
  return out;
}

// 瀏覽數跟上一段同長度期間比（%）。只比完整的日子，不含今天；
// 上一段沒有完整資料、或上一段是 0 時回 null（畫面顯示「—」）。
export function viewsChange(daily, days, end) {
  if (!daily?.length) return null;
  const first = daily.reduce((m, d) => (d.date < m ? d.date : m), daily[0].date);
  const last = addDays([end ?? '', lastDate(daily)].sort().at(-1), -1);
  const curStart = addDays(last, 1 - days);
  const prevStart = addDays(curStart, -days);
  if (first > prevStart) return null;
  let cur = 0;
  let prev = 0;
  for (const d of daily) {
    if (d.date >= curStart && d.date <= last) cur += d.views ?? 0;
    else if (d.date >= prevStart && d.date < curStart) prev += d.views ?? 0;
  }
  return prev ? Math.round(((cur - prev) / prev) * 100) : null;
}

const isUsable = (d) => !!(d && d.configured && d.totals && !d.error);

// 每個網域一筆。同一個網域有兩個來源（例如 GA4 與 Cloudflare Web Analytics）時合成一筆，
// sources[0] 是預設來源：GA4 優先，GA4 讀不到才用另一個。
export function buildSites(summary) {
  const entries = [
    { key: 'main', label: { zh: '個人網站', en: 'Personal site' }, site: `https://${MAIN_HOST}`, data: summary.ga4 ?? {} },
    ...(summary.ga4Sites ?? []).map((s) => ({ key: s.key, label: s.label, site: s.site, data: s })),
  ];
  const byHost = new Map();
  for (const e of entries) {
    const host = hostOf(e.site) || e.key;
    if (!byHost.has(host)) {
      byHost.set(host, { host, root: rootOf(host), site: e.site, label: null, isMain: host === MAIN_HOST, tracked: true, sources: [] });
    }
    byHost.get(host).sources.push({
      key: e.key, label: e.label, kind: e.data.source === 'cf-wa' ? 'cf-wa' : 'ga4',
      configured: isUsable(e.data), error: e.data.error, data: e.data,
    });
  }
  const rank = (s) => (s.configured ? 0 : 2) + (s.kind === 'ga4' ? 0 : 1);
  for (const site of byHost.values()) {
    site.sources.sort((a, b) => rank(a) - rank(b));
    // 名稱取 Cloudflare 那筆：GA4 那筆的標籤帶著「（GA4）」字尾
    site.label = (site.sources.find((s) => s.kind === 'cf-wa') ?? site.sources[0]).label;
  }

  // 沒有追蹤碼的網站：從 GitHub repo 的 Website 欄位找出來，提醒「這裡沒有數字」。
  // 名單只存在資料裡，不寫進設定檔——設定檔在公開 repo，私人專案的名稱不該出現。
  for (const r of summary.github?.repos ?? []) {
    const host = hostOf(r.site);
    if (!host || byHost.has(host) || host.endsWith('github.io') || host === 'github.com') continue;
    byHost.set(host, { host, root: rootOf(host), site: `https://${host}`, label: r.label ?? null, isMain: false, tracked: false, sources: [] });
  }

  // Search Console 的成效（一個網域一筆，跟流量來源無關；沒裝追蹤碼的網站也可能有）
  const search = new Map((summary.search?.sites ?? []).map((s) => [s.host, s]));
  for (const site of byHost.values()) site.search = search.get(site.host) ?? null;
  return [...byHost.values()];
}

// AI 助理的造訪只有 GA4 有；同時有 Web Analytics 的網站固定用 GA4 那筆，不跟著來源切換。
export const aiReferrals = (site) => site?.sources.find((s) => s.kind === 'ga4' && s.configured)?.data.ai ?? null;

export const clickRate = (t) => (t?.impressions ? `${((t.clicks / t.impressions) * 100).toFixed(1)}%` : '—');

// Search Console 的國家是三碼小寫，瀏覽器的 Intl 只吃兩碼。列常見的，其餘直接顯示代碼。
const COUNTRY2 = {
  twn: 'TW', hkg: 'HK', mac: 'MO', chn: 'CN', jpn: 'JP', kor: 'KR', sgp: 'SG', mys: 'MY', tha: 'TH', vnm: 'VN', phl: 'PH',
  idn: 'ID', ind: 'IN', aus: 'AU', nzl: 'NZ', usa: 'US', can: 'CA', mex: 'MX', bra: 'BR', arg: 'AR', gbr: 'GB', irl: 'IE',
  deu: 'DE', fra: 'FR', nld: 'NL', bel: 'BE', che: 'CH', aut: 'AT', ita: 'IT', esp: 'ES', prt: 'PT', swe: 'SE', nor: 'NO',
  dnk: 'DK', fin: 'FI', pol: 'PL', cze: 'CZ', ukr: 'UA', rus: 'RU', tur: 'TR', isr: 'IL', sau: 'SA', are: 'AE', egy: 'EG',
  zaf: 'ZA', nga: 'NG', ken: 'KE', pak: 'PK', bgd: 'BD', lka: 'LK', npl: 'NP',
};
export function countryName(code, locale) {
  const two = COUNTRY2[code];
  return two ? new Intl.DisplayNames([locale], { type: 'region' }).of(two) : String(code).toUpperCase();
}

// 完整網址 → 顯示用的路徑（中文網址還原成中文；壞掉的編碼照原樣）
export function pagePath(url) {
  const u = parseUrl(url);
  if (!u) return String(url);
  const path = u.pathname + u.search + u.hash;
  try { return decodeURI(path); } catch { return path; }
}

// 依主網域分組；mattye.dev 排第一，組內主站第一、未追蹤的排最後，其餘維持設定檔順序。
export function groupSites(sites) {
  const groups = new Map();
  for (const s of sites) {
    if (!groups.has(s.root)) groups.set(s.root, []);
    groups.get(s.root).push(s);
  }
  const rank = (s) => (s.host === s.root ? 0 : 1) + (s.tracked ? 0 : 2);
  return [...groups]
    .map(([root, list]) => ({ root, sites: list.sort((a, b) => rank(a) - rank(b)) }))
    .sort((a, b) => (a.root === MAIN_HOST ? -1 : b.root === MAIN_HOST ? 1 : 0));
}

// 專案＝網址相同的 repo 併成一列，再對上那個網域的流量。
// 網址帶路徑的（mattye.dev/projects/…）沒有自己的網域數字，siteHost 留空，不借用主站的數字。
export function buildProjects(summary, sites) {
  const rows = new Map();
  for (const r of summary.github?.repos ?? []) {
    const url = parseUrl(r.site);
    const host = hostOf(r.site);
    if (!r.label && (!host || host.endsWith('github.io') || host === 'github.com')) continue;
    const path = url ? url.pathname.replace(/\/+$/, '') : '';
    const id = host ? host + path : `repo:${r.repo}`;
    if (!rows.has(id)) rows.set(id, { id, label: r.label ?? null, url: r.site ?? null, siteHost: host && !path ? host : null, repos: [] });
    const row = rows.get(id);
    row.label ??= r.label ?? null;
    row.repos.push(r);
  }
  for (const s of sites) {
    if (!rows.has(s.host)) rows.set(s.host, { id: s.host, label: s.label, url: s.site, siteHost: s.host, repos: [] });
  }
  return [...rows.values()];
}

// 多個 repo 加總；全部讀不到時回 null（顯示「—」），不誤報成 0
export function sumOrNull(list, pick) {
  const vals = list.map(pick).filter((v) => typeof v === 'number');
  return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
}

const dayRange = (first, last) => {
  const out = [];
  for (let date = first; date <= last; date = addDays(date, 1)) out.push(date);
  return out;
};

// 幾個 repo 合計的每日瀏覽與 clone（history 的 gh.<repo>）。GitHub 自己只給 14 天，這裡是逐日存下來的累積。
// GitHub 不回沒有瀏覽的日子，從第一筆紀錄起補 0；完全沒有紀錄（token 讀不到）時回空陣列，不誤報成 0。
export function repoDaily(history, names, end) {
  const byDate = new Map();
  for (const row of history) {
    for (const name of names) {
      const g = row.gh?.[name];
      if (typeof g?.v !== 'number' && typeof g?.c !== 'number') continue;
      const d = byDate.get(row.date) ?? { date: row.date, views: 0, clones: 0 };
      d.views += g.v ?? 0;
      d.clones += g.c ?? 0;
      byDate.set(row.date, d);
    }
  }
  if (!byDate.size) return [];
  const dates = [...byDate.keys()].sort();
  const last = [end ?? '', dates.at(-1)].sort().at(-1);
  return dayRange(dates[0], last).map((date) => byDate.get(date) ?? { date, views: 0, clones: 0 });
}

// 幾個 repo 合計的每日星數。中途才開始記錄的 repo，往前沿用它的第一筆，圖上才不會憑空跳一段。
export function starDaily(history, names, end) {
  const series = names.map((name) => history
    .filter((row) => typeof row.gh?.[name]?.stars === 'number')
    .map((row) => ({ date: row.date, stars: row.gh[name].stars }))
    .sort((a, b) => a.date.localeCompare(b.date))).filter((list) => list.length);
  if (!series.length) return [];
  const first = series.map((list) => list[0].date).sort()[0];
  const last = [end ?? '', ...series.map((list) => list.at(-1).date)].sort().at(-1);
  const at = series.map(() => 0);
  return dayRange(first, last).map((date) => ({
    date,
    stars: series.reduce((sum, list, i) => {
      while (at[i] + 1 < list.length && list[at[i] + 1].date <= date) at[i]++;
      return sum + list[at[i]].stars;
    }, 0),
  }));
}

// 看半年以上時每天一點太密，改成每 7 天加總；從最後一天往回分，最前面不滿 7 天的不畫。
export function byWeek(daily) {
  const out = [];
  for (let to = daily.length; to >= 7; to -= 7) {
    const week = daily.slice(to - 7, to);
    out.unshift({ date: week[0].date, views: week.reduce((n, d) => n + d.views, 0), clones: week.reduce((n, d) => n + d.clones, 0) });
  }
  return out;
}

// 網址 hash → 畫面。認不得的一律回總覽；#/site 後面的網域不存在時回第一個網站。
export function parseRoute(hash, sites) {
  const [view, host] = String(hash ?? '').replace(/^#\/?/, '').split('/');
  if (view === 'github' || view === 'projects') return { view };
  if (view === 'site' && sites.length) {
    return { view, host: sites.some((s) => s.host === host) ? host : sites[0].host };
  }
  return { view: 'overview' };
}
