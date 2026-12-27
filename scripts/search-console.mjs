// Google Search Console → dashboard 的「搜尋」與「AI」區塊。
//
// 每個網域抓兩份：
//   web：Google 搜尋的全部成效（含搜尋字詞）
//   ai ：其中來自 AI 摘要與 AI 模式的部分（API 參數 scope: generativeAi，2026-12 起支援）。
//        ai 已經包含在 web 裡，兩份不能相加；Google 不提供 AI 的搜尋字詞與排名。
//
// API 的限制（畫面上也要講）：
//   - 只回「已定案」的資料，通常落後 2～3 天，所以視窗的最後一天是 until，不是今天。
//   - 很少人搜尋的字詞會被 Google 隱藏，列出的字詞加總會小於總數（listed 記錄差距）。
//   - AI 資料從 2026-05-18 開始。
//
// 這個 repo 的 Actions log 是公開的：錯誤訊息只留狀態碼與代碼，不放 API 回應全文。

const API = 'https://www.googleapis.com/webmasters/v3/sites';
export const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
export const AI_SINCE = '2026-05-18';
const WINDOW_DAYS = { d7: 7, d28: 28, d90: 90, d180: 180, d365: 365 };
const TOP = { query: 100, page: 25, country: 10, device: 3 };
const ROW_LIMIT = 25_000; // API 單次上限；這些網站遠低於這個數字，不分頁

const DAY_MS = 86_400_000;
const addDays = (iso, n) => new Date(Date.parse(iso) + n * DAY_MS).toISOString().slice(0, 10);
const later = (a, b) => (a > b ? a : b);

// 網域資源涵蓋所有子網域，用網址開頭切開。網址前置字元資源本來就只有一個網域，不需要過濾。
export function hostFilter(property, host) {
  if (!property.startsWith('sc-domain:')) return null;
  return { dimension: 'page', operator: 'includingRegex', expression: `^https?://${host.replaceAll('.', '\\.')}/` };
}

// 平均排名要用曝光數加權；AI 沒有排名，整欄省略。
export function sumRows(rows) {
  let clicks = 0, impressions = 0, weighted = 0, hasPosition = false;
  for (const r of rows) {
    clicks += r.clicks;
    impressions += r.impressions;
    if (typeof r.position === 'number') { hasPosition = true; weighted += r.position * r.impressions; }
  }
  return { clicks, impressions, ...(hasPosition && impressions ? { position: weighted / impressions } : {}) };
}

// API 依點擊排序，點擊相同時順序不固定；小網站多半是 0 點擊，所以再依曝光排。
export function topRows(rows, n) {
  return [...rows].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, n);
}

const windowStart = (until, days) => addDays(until, 1 - days);

export function windowTotals(daily, until) {
  return Object.fromEntries(Object.entries(WINDOW_DAYS).map(([key, days]) => {
    const start = windowStart(until, days);
    return [key, sumRows(daily.filter((d) => d.date >= start && d.date <= until))];
  }));
}

const toRow = (name) => (r) => ({
  [name]: r.keys[0], clicks: r.clicks, impressions: r.impressions,
  ...(typeof r.position === 'number' ? { position: Math.round(r.position * 10) / 10 } : {}),
});

export function createClient(token, fetchImpl = fetch) {
  return async function query(property, body) {
    const res = await fetchImpl(`${API}/${encodeURIComponent(property)}/searchAnalytics/query`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ rowLimit: ROW_LIMIT, ...body }),
    });
    if (!res.ok) {
      const reason = (await res.json().catch(() => null))?.error?.errors?.[0]?.reason ?? '';
      throw new Error(`Search Console HTTP ${res.status}${/^\w+$/.test(reason) ? ` ${reason}` : ''}`);
    }
    return (await res.json()).rows ?? [];
  };
}

// 資源最後一個有定案資料的日子。用整個資源判斷，不用單一網域：小網站可能好幾天沒有曝光。
export async function lastFinalDate(query, property, today) {
  const rows = await query(property, { startDate: addDays(today, -14), endDate: today, dimensions: ['date'] });
  return rows.map((r) => r.keys[0]).sort().at(-1) ?? addDays(today, -3);
}

async function fetchScope(query, { property, host, until, scope, dimensions }) {
  const filter = hostFilter(property, host);
  const base = {
    endDate: until,
    ...(scope ? { scope } : {}),
    ...(filter ? { dimensionFilterGroups: [{ filters: [filter] }] } : {}),
  };
  const from = (days) => (scope ? later(windowStart(until, days), AI_SINCE) : windowStart(until, days));

  const daily = (await query(property, { ...base, startDate: from(WINDOW_DAYS.d365), dimensions: ['date'] }))
    .map(toRow('date'));
  const out = { daily, totals: windowTotals(daily, until) };
  for (const dim of dimensions) {
    out[dim] = {};
    await Promise.all(Object.entries(WINDOW_DAYS).map(async ([key, days]) => {
      const rows = (await query(property, { ...base, startDate: from(days), dimensions: [dim] })).map(toRow(dim));
      out[dim][key] = topRows(rows, TOP[dim]);
      if (dim === 'query') (out.listed ??= {})[key] = { count: rows.length, ...sumRows(rows) };
    }));
  }
  return out;
}

export async function fetchHost(query, { property, host, until }) {
  const [web, ai] = await Promise.all([
    fetchScope(query, { property, host, until, dimensions: ['query', 'page', 'country', 'device'] }),
    fetchScope(query, { property, host, until, scope: 'generativeAi', dimensions: ['page', 'country', 'device'] }),
  ]);
  return { host, property, until, web, ai };
}

// properties：[{ property, hosts }]。extraHosts 是 GitHub Website 欄位裡的網域，
// 落在網域資源底下的才查（沒有裝追蹤碼的網站也看得到搜尋成效）。
export function planHosts(properties, extraHosts = []) {
  const known = new Set(properties.flatMap((p) => p.hosts));
  return properties.flatMap(({ property, hosts }) => {
    const root = property.startsWith('sc-domain:') ? property.slice('sc-domain:'.length) : null;
    const extra = root ? extraHosts.filter((h) => !known.has(h) && h.endsWith(`.${root}`)) : [];
    return [...hosts, ...new Set(extra)].map((host) => ({ property, host }));
  });
}

// 一個網域失敗不影響其他網域；全部失敗才算整個來源失敗。
export async function fetchSearchConsole({ token, properties, extraHosts, fetchImpl, today = new Date().toISOString().slice(0, 10) }) {
  const query = createClient(token, fetchImpl);
  const until = new Map();
  const sites = [];
  for (const { property, host } of planHosts(properties, extraHosts)) {
    try {
      if (!until.has(property)) until.set(property, await lastFinalDate(query, property, today));
      sites.push(await fetchHost(query, { property, host, until: until.get(property) }));
    } catch (err) {
      sites.push({ host, property, error: String(err.message).slice(0, 200) });
    }
  }
  if (sites.length && sites.every((s) => s.error)) throw new Error(sites[0].error);
  return { configured: true, sites };
}
