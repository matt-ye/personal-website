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
    configured: true, daily,
    totals: perWin((n) => ({ users: sum(n, 'users'), views: sum(n, 'views'), sessions: sum(n, 'sessions'), newUsers: Math.round(sum(n, 'users') * 0.7), engagementRate: 0.5 })),
    channels: perWin((n) => share(n, [['Organic Search', 0.5], ['Direct', 0.3], ['Organic Social', 0.2]], 'channel', 'sessions')),
    devices: perWin((n) => share(n, [['mobile', 0.6], ['desktop', 0.4]], 'device', 'users')),
    countries: perWin((n) => share(n, [['Taiwan', 0.7], ['United States', 0.2], ['Japan', 0.1]], 'country', 'users')),
    topPages: perWin((n) => [['/', 0.5], ['/writing/demo-article/', 0.3], ['/about/', 0.2]].map(([path, p]) => (
      { path, views: Math.round(sum(n, 'views') * p), users: Math.round(sum(n, 'users') * p), engagementSec: Math.round(sum(n, 'views') * p * 20) }))),
    topEvents: perWin((n) => [{ name: 'demo_event', count: Math.round(sum(n, 'views') * 0.1) }]),
  };
}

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
  const history = Array.from({ length: 60 }, (_, i) => ({
    v: 1, date: iso(now - (59 - i) * DAY_MS),
    cf: { req: 900 + ((i * 37) % 200), pv: 300, uniq: 80 + (i % 9), bytes: 5e7, cachedReq: 600, cachedBytes: 1e7, threats: 0 },
    gh: Object.fromEntries(repos.map((r, j) => [r.repo, { v: (i * (j + 2)) % 9 }])),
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
        { key: 'opengsa', label: { zh: 'OpenGSA 碩博士獎助', en: 'OpenGSA' }, site: 'https://opengsa.mattye.dev', source: 'cf-wa', ...site(7, 14, 80, now) },
      ],
      regUsers: { configured: false },
      cloudflare: { configured: true, daily: [], notes: [] },
      github: { configured: true, repos },
    },
    history,
  };
}
