// node --test tests/search-console.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_SINCE, createClient, fetchSearchConsole, hostFilter, planHosts, sumRows, topRows, windowTotals,
} from '../scripts/search-console.mjs';
import { aiFilter, assistantName, groupAssistants } from '../scripts/ai-referrals.mjs';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

test('a domain property is split by host; a sibling subdomain or lookalike never matches', () => {
  const { expression } = hostFilter('sc-domain:mattye.dev', 'mattye.dev');
  const re = new RegExp(expression);
  assert.ok(re.test('https://mattye.dev/writing/'));
  assert.ok(!re.test('https://links.mattye.dev/'));
  assert.ok(!re.test('https://mattyeXdev/'));
  assert.ok(!re.test('https://other.example/?u=https://mattye.dev/'));
  assert.equal(hostFilter('https://telaaurealab.com/', 'telaaurealab.com'), null);
});

test('position is weighted by impressions and left out when Google gives none', () => {
  const rows = [{ clicks: 1, impressions: 10, position: 2 }, { clicks: 0, impressions: 30, position: 10 }];
  assert.deepEqual(sumRows(rows), { clicks: 1, impressions: 40, position: 8 });
  assert.deepEqual(sumRows([{ clicks: 1, impressions: 5 }]), { clicks: 1, impressions: 5 });
  assert.deepEqual(sumRows([]), { clicks: 0, impressions: 0 });
});

test('rows with equal clicks are ordered by impressions', () => {
  const rows = [{ q: 'a', clicks: 0, impressions: 1 }, { q: 'b', clicks: 0, impressions: 9 }, { q: 'c', clicks: 1, impressions: 1 }];
  assert.deepEqual(topRows(rows, 2).map((r) => r.q), ['c', 'b']);
});

test('windows end on the last final day and count exactly that many days', () => {
  const daily = Array.from({ length: 10 }, (_, i) => ({ date: `2026-12-${String(i + 11).padStart(2, '0')}`, clicks: 1, impressions: 2 }));
  assert.equal(windowTotals(daily, '2026-12-20').d7.clicks, 7);
  assert.equal(windowTotals(daily, '2026-12-20').d28.clicks, 10);
});

test('subdomains without a tag are picked up from repo websites, others are not', () => {
  const plan = planHosts(
    [{ property: 'sc-domain:a.dev', hosts: ['a.dev', 'x.a.dev'] }, { property: 'https://b.com/', hosts: ['b.com'] }],
    ['x.a.dev', 'new.a.dev', 'new.a.dev', 'c.com', 'b.com', 'fakea.dev'],
  );
  assert.deepEqual(plan.map((p) => p.host), ['a.dev', 'x.a.dev', 'new.a.dev', 'b.com']);
});

test('AI requests carry the scope, never ask for queries and never start before the data exists', async () => {
  const bodies = [];
  const fetchImpl = async (_url, init) => {
    const body = JSON.parse(init.body);
    bodies.push(body);
    const keys = { date: '2026-12-20', query: 'q', page: 'https://mattye.dev/', country: 'twn', device: 'MOBILE' };
    return json({ rows: [{ keys: [keys[body.dimensions[0]]], clicks: 1, impressions: 4, ctr: 0.25, ...(body.scope ? {} : { position: 3.14 }) }] });
  };
  const out = await fetchSearchConsole({
    token: 't', properties: [{ property: 'sc-domain:mattye.dev', hosts: ['mattye.dev'] }], fetchImpl, today: '2026-12-22',
  });
  const [site] = out.sites;
  assert.equal(site.until, '2026-12-20');
  assert.equal(site.web.query.d28[0].position, 3.1);
  assert.equal(site.web.listed.d28.impressions, 4);
  assert.equal(site.ai.query, undefined);
  assert.equal('position' in site.ai.totals.d28, false);
  const ai = bodies.filter((b) => b.scope === 'generativeAi');
  assert.ok(ai.length && ai.every((b) => b.dimensions[0] !== 'query' && b.startDate >= AI_SINCE));
  assert.ok(bodies.filter((b) => b.scope === undefined).every((b) => b.endDate <= '2026-12-22'));
});

test('one failing site does not hide the others, and errors never carry the response body', async () => {
  const fetchImpl = async (url) => (url.includes('b.com')
    ? json({ error: { message: 'secret@example.iam project 123', errors: [{ reason: 'forbidden' }] } }, 403) : json({ rows: [] }));
  const properties = [{ property: 'https://a.com/', hosts: ['a.com'] }, { property: 'https://b.com/', hosts: ['b.com'] }];
  const { sites } = await fetchSearchConsole({ token: 't', properties, fetchImpl, today: '2026-12-22' });
  assert.equal(sites[0].error, undefined);
  assert.equal(sites[1].error, 'Search Console HTTP 403 forbidden');
  await assert.rejects(createClient('t', async () => json({ error: { errors: [{ reason: 'a b <x>' }] } }, 500))('p', {}), /HTTP 500$/);
});

test('assistants are recognised by source, merged by name, and lookalikes are not', () => {
  const rows = [
    { source: 'chatgpt.com', sessions: 2 }, { source: 'chat.openai.com', sessions: 1 },
    { source: 'claude.ai', sessions: 5 }, { source: 'new-assistant.example', sessions: 1 },
  ];
  assert.deepEqual(groupAssistants(rows).map((r) => [r.name, r.sessions]),
    [['Claude', 5], ['ChatGPT', 3], ['new-assistant.example', 1]]);
  for (const s of ['google', 'thank-you.com', 'netflix.ai', 'jean-claude.com.tw', 'l.facebook.com']) assert.equal(assistantName(s), s);
  const re = new RegExp(aiFilter().orGroup.expressions[1].filter.stringFilter.value, 'i');
  assert.ok(re.test('www.perplexity.ai') && re.test('gemini.google.com') && !re.test('google') && !re.test('bing'));
});
