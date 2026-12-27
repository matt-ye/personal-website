// 預覽部署與本機開發用的假資料。預覽網址（*.pages.dev）讀不到 Access 後面的真資料，
// 沒有這份就只看得到錯誤訊息。dashboard 只在網域不是 mattye.dev 時才載入它。
// 數字全部由公式產生，與真實流量無關；repo 只列公開的，未追蹤網站用 example.com。
const DAY_MS = 864e5;
const WIN = { d7: 7, d28: 28, d90: 90, d180: 180, d365: 365 };
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const perWin = (fn) => Object.fromEntries(Object.entries(WIN).map(([k, n]) => [k, fn(n)]));

function site(seed, scale, days, now) {
  const daily = Array.from({ length: days }, (_, i) => {
    const views = Math.max(0, Math.round(scale * (1 + 0.5 * Math.sin((i + seed) / 5) + 0.3 * Math.sin((i * seed) / 3))));
    return { date: iso(now - (days - 1 - i) * DAY_MS), views, users: Math.round(views * 0.6), sessions: Math.round(views * 0.7) };
  }).filter((d) => d.views > 0);
  const sum = (n, k) => daily.filter((d) => d.date > iso(now - n * DAY_MS)).reduce((a, d) => a + d[k], 0);
  const share = (n, parts, key, val) => parts.map(([name, p]) => ({ [key]: name, [val]: Math.round(sum(n, 'users') * p) }));
  return {
    configured: true, daily, ai: aiVisits(daily),
    totals: perWin((n) => ({ users: sum(n, 'users'), views: sum(n, 'views'), sessions: sum(n, 'sessions'), newUsers: Math.round(sum(n, 'users') * 0.7), engagementRate: 0.5 })),
    channels: perWin((n) => share(n, [['Organic Search', 0.5], ['Direct', 0.3], ['Organic Social', 0.2]], 'channel', 'sessions')),
    devices: perWin((n) => share(n, [['mobile', 0.6], ['desktop', 0.4]], 'device', 'users')),
    countries: perWin((n) => share(n, [['Taiwan', 0.7], ['United States', 0.2], ['Japan', 0.1]], 'country', 'users')),
    topPages: perWin((n) => [['/', 0.5], ['/writing/demo-article/', 0.3], ['/about/', 0.2]].map(([path, p]) => (
      { path, views: Math.round(sum(n, 'views') * p), users: Math.round(sum(n, 'users') * p), engagementSec: Math.round(sum(n, 'views') * p * 20) }))),
    topEvents: perWin((n) => [{ name: 'demo_event', count: Math.round(sum(n, 'views') * 0.1) }]),
  };
}

// Search Console 的形狀（見 scripts/search-console.mjs）
function search(host, scale, now, property = 'sc-domain:mattye.dev') {
  const until = iso(now - 3 * DAY_MS);
  const scope = (k, start, withPosition) => {
    const daily = Array.from({ length: 365 }, (_, i) => {
      const impressions = Math.round(scale * k * (1 + 0.4 * Math.sin(i / 6)));
      return { date: iso(now - (367 - i) * DAY_MS), clicks: Math.round(impressions * 0.06), impressions, ...(withPosition ? { position: 8 + 3 * Math.sin(i / 20) } : {}) };
    }).filter((d) => d.date >= start && d.impressions);
    const total = (n) => daily.filter((d) => d.date > iso(now - (n + 3) * DAY_MS))
      .reduce((a, d) => ({ clicks: a.clicks + d.clicks, impressions: a.impressions + d.impressions, ...(withPosition ? { position: 8.4 } : {}) }), { clicks: 0, impressions: 0 });
    const split = (key, parts) => perWin((n) => parts.map(([name, p], i) => ({
      [key]: name, clicks: Math.round(total(n).clicks * p), impressions: Math.round(total(n).impressions * p), ...(withPosition ? { position: 3 + i * 1.7 } : {}),
    })).filter((r) => r.impressions));
    const paths = ['/', '/writing/demo-article/', `/writing/${encodeURIComponent('示範文章')}/`, '/about/'];
    return {
      daily, totals: perWin(total),
      page: split('page', paths.map((path, i) => [`https://${host}${path}`, [0.4, 0.3, 0.2, 0.1][i]])),
      country: split('country', [['twn', 0.7], ['usa', 0.15], ['jpn', 0.1], ['zzz', 0.05]]),
      device: split('device', [['MOBILE', 0.6], ['DESKTOP', 0.37], ['TABLET', 0.03]]),
      ...(withPosition ? {
        query: split('query', Array.from({ length: 26 }, (_, i) => [`${['示範字詞', 'demo query', '很長很長的示範搜尋字詞用來檢查手機畫面會不會換行'][i % 3]} ${i + 1}`, 0.7 * 0.8 ** i * 0.2])),
        listed: perWin((n) => ({ count: 26, clicks: Math.round(total(n).clicks * 0.7), impressions: Math.round(total(n).impressions * 0.7) })),
      } : {}),
    };
  };
  return { host, property, until, web: scope(1, '', true), ai: scope(0.15, '2026-05-18', false) };
}

const aiVisits = (daily) => {
  const rows = daily.map((d, i) => ({ date: d.date, sessions: i % 3 ? 0 : Math.ceil(d.sessions * 0.1) })).filter((d) => d.sessions);
  const sum = (n) => { const last = daily.slice(-n)[0]?.date ?? ''; return rows.filter((d) => d.date >= last).reduce((a, d) => a + d.sessions, 0); };
  const split = (key, parts) => perWin((n) => parts.map(([name, p]) => ({ [key]: name, sessions: Math.round(sum(n) * p) })).filter((r) => r.sessions));
  return {
    assistants: split('name', [['ChatGPT', 0.5], ['Perplexity', 0.2], ['Gemini', 0.15], ['Claude', 0.1], ['Copilot', 0.05]]),
    pages: split('path', [['/writing/demo-article/', 0.6], ['/', 0.4]]),
    daily: rows,
  };
};

export function demoData(now = Date.now()) {
  const main = site(3, 20, 365, now);
  const events = ['read_complete', 'click_project', 'click_github', 'donate_open', 'donate_start'].map((name, i) => {
    const windows = perWin((n) => Math.round(n / (i + 1)));
    return { name, d28: windows.d28, d90: windows.d90, windows, topPages: [{ path: '/', count: 1 }] };
  });
  const repo = (name, zh, siteUrl, i, isPrivate = false) => ({
    repo: `matt-ye/${name}`, label: zh ? { zh, en: name } : null, site: siteUrl, description: '示範資料', private: isPrivate,
    stars: i, forks: 0, openIssues: i, health: { prs: i % 2, drafts: 0, botPrs: 0, issues: i, ci: i === 3 ? 'failure' : 'success' },
    views14: { count: 14 * (i + 1), uniques: 7 }, clones14: { count: 5, uniques: 3 }, referrers: [{ referrer: 'example.com', count: 3, uniques: 2 }],
  });
  const repos = [
    repo('personal-website', '個人網站', 'https://mattye.dev', 1),
    repo('dreamcatcher', '捕夢網產生器', 'https://telaaurealab.com/', 2),
    repo('brain-exposome', '腦健康 Exposome', 'https://brain-exposome.mattye.dev', 3),
    repo('opengsa', 'OpenGSA 碩博士獎助', 'https://opengsa.mattye.dev', 4),
    repo('yaeo', null, 'https://mattye.dev/projects/agent-skills/#yaeo', 5),
    repo('demo-untracked', null, 'https://example.com', 0, true),
    repo('Toutour', null, null, 6),
  ];
  const history = Array.from({ length: 208 }, (_, i) => ({
    v: 1, date: iso(now - (207 - i) * DAY_MS),
    cf: { req: 900 + ((i * 37) % 200), pv: 300, uniq: 80 + (i % 9), bytes: 5e7, cachedReq: 600, cachedBytes: 1e7, threats: 0 },
    gh: Object.fromEntries(repos.map((r, j) => [r.repo, {
      v: Math.round((j + 1) * (1 + i / 80) * (1 + 0.5 * Math.sin(i / 6 + j))), c: (i * (j + 1)) % 5, stars: Math.floor((r.stars * i) / 207),
    }])),
  }));
  return {
    summary: {
      schemaVersion: 2, generatedAt: new Date(now).toISOString(),
      ga4: { ...main, events },
      ga4Sites: [
        { key: 'brain-exposome', label: { zh: '腦健康 Exposome', en: 'Brain Exposome' }, site: 'https://brain-exposome.mattye.dev', ...site(5, 3, 200, now) },
        { key: 'opengsa-ga4', label: { zh: 'OpenGSA（GA4）', en: 'OpenGSA (GA4)' }, site: 'https://opengsa.mattye.dev', ...site(7, 12, 50, now) },
        { key: 'links', label: { zh: '連結頁', en: 'Links page' }, site: 'https://links.mattye.dev', ...site(2, 0.8, 30, now) },
        { key: 'dreamcatcher', label: { zh: '捕夢網 Tela Aurea', en: 'Dreamcatcher · Tela Aurea' }, site: 'https://telaaurealab.com', ...site(4, 9, 130, now) },
        { key: 'demo-new', label: { zh: '剛裝好的網站', en: 'New site' }, site: 'https://newsite.example', configured: true, totals: {}, daily: [] },
        { key: 'opengsa', label: { zh: 'OpenGSA 碩博士獎助', en: 'OpenGSA' }, site: 'https://opengsa.mattye.dev', source: 'cf-wa', ...site(7, 14, 80, now), ai: undefined },
      ],
      search: { configured: true, sites: [
        search('mattye.dev', 60, now), search('brain-exposome.mattye.dev', 6, now), search('opengsa.mattye.dev', 25, now),
        search('links.mattye.dev', 0, now), search('telaaurealab.com', 15, now, 'https://telaaurealab.com/'),
      ] },
      regUsers: { configured: false },
      cloudflare: { configured: true, daily: [], notes: [] },
      github: { configured: true, repos },
    },
    history,
  };
}
