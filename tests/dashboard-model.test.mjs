// node --test tests/dashboard-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays, aiReferrals, buildProjects, byWeek, repoDaily, starDaily, buildSites, clickRate, countryName, dailyWindow, groupSites, pagePath, parseRoute, sumOrNull, viewsChange,
} from '../src/lib/dashboardModel.mjs';
import { GA4_EXTRA_SITES, HOSTS } from '../scripts/analytics-config.mjs';

const ok = { configured: true, totals: { d28: { users: 1 } } };
const summary = {
  ga4: ok,
  ga4Sites: [
    { key: 'opengsa', label: { zh: 'OpenGSA', en: 'OpenGSA' }, site: 'https://opengsa.mattye.dev', source: 'cf-wa', ...ok },
    { key: 'opengsa-ga4', label: { zh: 'OpenGSA（GA4）', en: 'x' }, site: 'https://opengsa.mattye.dev', ...ok },
    { key: 'shop', label: { zh: '商店', en: 'Shop' }, site: 'https://www.shop.example/', ...ok },
  ],
  github: { repos: [
    { repo: 'o/site', label: { zh: '個人網站', en: 'Site' }, site: 'https://mattye.dev', stars: 2 },
    { repo: 'o/profile', site: 'https://mattye.dev/', stars: 3 },
    { repo: 'o/skill', site: 'https://mattye.dev/projects/skills/#a', stars: 1 },
    { repo: 'o/new', site: 'https://new.mattye.dev', private: true },
    { repo: 'o/pages', site: 'https://o.github.io/' },
    { repo: 'o/plain', site: null },
    { repo: 'o/featured', label: { zh: '主力', en: 'F' }, site: null },
  ] },
};

test('config: every host is counted by exactly one GA4 scope', () => {
  const hosts = [...HOSTS, ...GA4_EXTRA_SITES.flatMap((s) => s.hosts)];
  assert.equal(new Set(hosts).size, hosts.length);
});

test('two sources of one host become one site, GA4 first, and fall back when GA4 fails', () => {
  const site = (s) => buildSites(s).find((x) => x.host === 'opengsa.mattye.dev');
  assert.deepEqual(site(summary).sources.map((x) => x.kind), ['ga4', 'cf-wa']);
  assert.equal(site(summary).label.zh, 'OpenGSA');
  const broken = { ...summary, ga4Sites: summary.ga4Sites.map((s) => (s.key === 'opengsa-ga4' ? { ...s, error: '403' } : s)) };
  assert.deepEqual(site(broken).sources.map((x) => x.kind), ['cf-wa', 'ga4']);
});

test('sites are grouped by root domain, main site first and untracked last', () => {
  const groups = groupSites(buildSites(summary));
  assert.deepEqual(groups.map((g) => [g.root, g.sites.map((s) => s.host)]), [
    ['mattye.dev', ['mattye.dev', 'opengsa.mattye.dev', 'new.mattye.dev']],
    ['shop.example', ['shop.example']],
  ]);
  assert.equal(groups[0].sites.at(-1).tracked, false);
});

test('projects join repos and sites by exact address; a path never borrows the main site numbers', () => {
  const rows = buildProjects(summary, buildSites(summary));
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));
  assert.deepEqual(by['mattye.dev'].repos.map((r) => r.repo), ['o/site', 'o/profile']);
  assert.equal(by['mattye.dev/projects/skills'].siteHost, null);
  assert.equal(by['repo:o/featured'].siteHost, null);
  assert.deepEqual(by['shop.example'].repos, []);
  assert.equal(rows.some((r) => r.repos.some((x) => x.repo === 'o/plain' || x.repo === 'o/pages')), false);
});

test('dailyWindow is by date, fills silent days, and does not invent days before the first record', () => {
  const daily = [{ date: '2026-12-01', views: 5 }, { date: '2026-12-20', views: 2 }, { date: '2026-12-26', views: 1 }];
  const w = dailyWindow(daily, 7, '2026-12-27');
  assert.deepEqual(w.map((d) => d.date), Array.from({ length: 7 }, (_, i) => addDays('2026-12-21', i)));
  assert.deepEqual(w.map((d) => d.views), [0, 0, 0, 0, 0, 1, 0]);
  assert.equal(dailyWindow(daily, 365, '2026-12-27')[0].date, '2026-12-01');
  assert.deepEqual(dailyWindow([], 7, '2026-12-27'), []);
});

test('viewsChange compares full days only and stays empty without a complete previous period', () => {
  const daily = Array.from({ length: 15 }, (_, i) => ({ date: addDays('2026-12-13', i), views: i < 7 ? 10 : 20 }));
  // 今天（12-27）不算：前 7 天 12-13..12-19 = 70，近 7 天 12-20..12-26 = 140
  assert.equal(viewsChange(daily, 7, '2026-12-27'), 100);
  assert.equal(viewsChange(daily.slice(1), 7, '2026-12-27'), null);
  assert.equal(viewsChange(daily.map((d, i) => ({ ...d, views: i < 7 ? 0 : 1 })), 7, '2026-12-27'), null);
});

test('sumOrNull never reports an unreadable value as zero', () => {
  assert.equal(sumOrNull([{ n: null }, {}], (x) => x.n), null);
  assert.equal(sumOrNull([{ n: 2 }, { n: null }], (x) => x.n), 2);
});

test('parseRoute falls back safely', () => {
  const sites = buildSites(summary);
  assert.deepEqual(parseRoute('', sites), { view: 'overview' });
  assert.deepEqual(parseRoute('#/nope', sites), { view: 'overview' });
  assert.deepEqual(parseRoute('#/github', sites), { view: 'github' });
  assert.deepEqual(parseRoute('#/site/shop.example', sites), { view: 'site', host: 'shop.example' });
  assert.deepEqual(parseRoute('#/site/gone.example', sites), { view: 'site', host: 'mattye.dev' });
});

test('search figures attach by host, also to a site without a tag, and AI visits always come from GA4', () => {
  const search = { configured: true, sites: [{ host: 'new.mattye.dev', web: {} }, { host: 'opengsa.mattye.dev', web: {} }] };
  const ga4Sites = summary.ga4Sites.map((s) => (s.key === 'opengsa-ga4' ? { ...s, ai: { assistants: {} } } : s));
  const by = Object.fromEntries(buildSites({ ...summary, search, ga4Sites }).map((s) => [s.host, s]));
  assert.equal(by['new.mattye.dev'].tracked, false);
  assert.ok(by['new.mattye.dev'].search);
  assert.equal(by['mattye.dev'].search, null);
  assert.deepEqual(aiReferrals(by['opengsa.mattye.dev']), { assistants: {} });
  assert.equal(aiReferrals(by['new.mattye.dev']), null);
  assert.equal(buildSites(summary)[0].search, null); // 舊資料沒有 search
});

test('search labels: rate, country and page path', () => {
  assert.equal(clickRate({ clicks: 1, impressions: 8 }), '12.5%');
  assert.equal(clickRate({ clicks: 0, impressions: 0 }), '—');
  assert.equal(countryName('jpn', 'en'), 'Japan');
  assert.equal(countryName('zzz', 'en'), 'ZZZ');
  assert.equal(pagePath('https://mattye.dev/writing/%E6%96%87/?a=1'), '/writing/文/?a=1');
  assert.equal(pagePath('https://mattye.dev/%E6%96'), '/%E6%96');
});

test('repoDaily sums repos, fills silent days, and stays empty when nothing was ever recorded', () => {
  const history = [
    { date: '2026-12-01', gh: { 'o/a': { v: 3, c: 1 }, 'o/b': { v: 2 }, 'o/x': { v: 99 } } },
    { date: '2026-12-03', gh: { 'o/a': { v: 1 }, 'o/b': { stars: 5 } } },
  ];
  assert.deepEqual(repoDaily(history, ['o/a', 'o/b'], '2026-12-04'), [
    { date: '2026-12-01', views: 5, clones: 1 }, { date: '2026-12-02', views: 0, clones: 0 },
    { date: '2026-12-03', views: 1, clones: 0 }, { date: '2026-12-04', views: 0, clones: 0 },
  ]);
  assert.deepEqual(repoDaily(history, ['o/none'], '2026-12-04'), []);
});

test('starDaily carries values over gaps and does not jump when a repo starts being recorded later', () => {
  const history = [
    { date: '2026-12-01', gh: { 'o/a': { stars: 2 } } },
    { date: '2026-12-03', gh: { 'o/a': { stars: 4 }, 'o/late': { stars: 10 } } },
  ];
  assert.deepEqual(starDaily(history, ['o/a', 'o/late'], '2026-12-04').map((d) => d.stars), [12, 12, 14, 14]);
  assert.deepEqual(starDaily(history, ['o/none'], '2026-12-04'), []);
});

test('byWeek groups back from the last day and drops the short first week', () => {
  const daily = Array.from({ length: 16 }, (_, i) => ({ date: addDays('2026-12-01', i), views: 1, clones: 2 }));
  assert.deepEqual(byWeek(daily), [{ date: '2026-12-03', views: 7, clones: 14 }, { date: '2026-12-10', views: 7, clones: 14 }]);
});
