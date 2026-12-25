import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { submitPending } from './bing-submit.mjs';

const site = 'https://mattye.dev';
const manifestScript = fileURLToPath(new URL('./page-manifest.mjs', import.meta.url));
const saveScript = fileURLToPath(new URL('./bing-save-receipt.sh', import.meta.url));
const mockBing = ({ day = 100, month = 1500, after, status = 200 } = {}) => {
  const calls = [];
  let submitted = 0;
  return { calls, key: 'test', fetcher: async (url, init) => {
    if (init.method === 'POST') {
      calls.push(JSON.parse(init.body).urlList);
      submitted = calls.at(-1).length;
      return { status };
    }
    return { ok: true, json: async () => ({ d: {
      DailyQuota: day,
      MonthlyQuota: submitted ? after ?? month - submitted : month,
    } }) };
  } };
};
function fixture(t, count) {
  const cwd = mkdtempSync(join(tmpdir(), 'bing-offline-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'data'));
  mkdirSync(join(cwd, 'dist/md'), { recursive: true });
  writeFileSync(join(cwd, 'data/page-manifest.json'), JSON.stringify({ site, pages: {} }));
  for (let i = 0; i < count; i++) writeFileSync(join(cwd, 'dist/md', `page-${i}.md`), `content ${i}`);
  const cli = (...args) => execFileSync(process.execPath, [manifestScript, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return {
    cwd, cli,
    pending: () => JSON.parse(cli('bing-snapshot')),
    ack: receipt => {
      writeFileSync(join(cwd, 'receipt.json'), JSON.stringify(receipt));
      cli('bing-ack', 'receipt.json', '2026-12-18');
      return JSON.parse(readFileSync(join(cwd, 'data/page-manifest.json'), 'utf8')).pages;
    },
  };
}

test('136 pending: 100 accepted, 36 pending; unchanged accepted URLs stay out', async t => {
  const f = fixture(t, 136);
  const first = f.pending();
  const api = mockBing();
  const receipt = await submitPending(first, api);
  assert.equal(receipt.length, 100);
  assert.deepEqual(api.calls[0], receipt.map(({url}) => url));
  assert.equal(Object.keys(f.ack(receipt)).length, 100);
  assert.deepEqual(f.pending(), first.slice(100));
  const pages = f.ack(receipt);
  assert.equal(Object.keys(pages).length, 100);
  writeFileSync(join(f.cwd, 'dist/md/page-0.md'), 'revised after first submission');
  const next = f.pending();
  assert.equal(next.length, 37);
  assert.notEqual(next.find(e => e.url.endsWith('/page-0/')).hash, first[0].hash);
  const nextApi = mockBing();
  assert.equal((await submitPending(next, nextApi)).length, 37);
  assert.ok(!nextApi.calls[0].includes(first[1].url));
});

test('zero daily or monthly quota defers without making a submission', async () => {
  for (const quota of [{ day: 0 }, { month: 0 }]) {
    const api = mockBing(quota);
    assert.deepEqual(await submitPending([{ url: site + '/p/' }], api), []);
    assert.deepEqual(api.calls, []);
  }
});

test('rejected or unconfirmed batch is not acknowledged', async () => {
  const pending = [{ url: site + '/a/' }, { url: site + '/b/' }];
  await assert.rejects(submitPending(pending, mockBing({ status: 500 })), /HTTP 500/);
  await assert.rejects(submitPending(pending, mockBing({ after: 1499 })), /did not confirm/);
  await assert.rejects(submitPending(pending, mockBing({ after: 1500 })), /did not confirm/);
});

test('a post-build edit remains pending; replay cannot replace a newer acknowledgment', t => {
  const f = fixture(t, 1);
  const original = f.pending();
  writeFileSync(join(f.cwd, 'dist/md/page-0.md'), 'new build content');
  f.ack(original);
  const latest = f.pending();
  assert.equal(latest.length, 1);
  assert.equal(latest[0].previousHash, original[0].hash);
  f.ack(latest);
  const pages = f.ack(original);
  assert.equal(pages[latest[0].url].hash, latest[0].hash);
  assert.deepEqual(f.pending(), []);
});

test('a non-fast-forward push retries the receipt against main instead of losing either change', t => {
  const f = fixture(t, 1);
  const root = f.cwd;
  const remote = join(root, 'origin.git');
  const runner = join(root, 'runner');
  const other = join(root, 'other');
  const hooks = join(root, 'hooks');
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const put = (cwd, path, data) => writeFileSync(join(cwd, path), data);
  git(root, 'init', '--bare', '--initial-branch=main', remote);
  git(root, 'clone', remote, runner);
  git(runner, 'config', 'user.name', 'Tester');
  git(runner, 'config', 'user.email', 'tester@example.invalid');
  mkdirSync(join(runner, 'data'));
  mkdirSync(join(runner, 'scripts'));
  copyFileSync(manifestScript, join(runner, 'scripts/page-manifest.mjs'));
  put(runner, 'data/page-manifest.json', JSON.stringify({ site, pages: {} }));
  git(runner, 'add', '.');
  git(runner, 'commit', '-m', 'Initialize');
  git(runner, 'push', '-u', 'origin', 'main');
  git(root, 'clone', remote, other);
  git(other, 'config', 'user.name', 'Other');
  git(other, 'config', 'user.email', 'other@example.invalid');
  const concurrentUrl = site + '/other/';
  const concurrentHash = '123456789abcdef0';
  put(other, 'data/page-manifest.json', JSON.stringify({ site, pages: { [concurrentUrl]: { hash: concurrentHash, lastChanged: '2026-12-18' } } }));
  git(other, 'commit', '-am', 'Concurrent acknowledgment');
  mkdirSync(hooks);
  git(runner, 'config', 'core.hooksPath', hooks);
  writeFileSync(join(hooks, 'pre-push'), '#!/bin/sh\nif [ ! -e "$BING_TEST_RACE" ]; then\n  touch "$BING_TEST_RACE"\n  git -C "$BING_TEST_OTHER" push origin main >&2\nfi\n', { mode: 0o755 });
  const receipt = join(root, 'receipt.json');
  const records = f.pending();
  writeFileSync(receipt, JSON.stringify(records));
  execFileSync('bash', [saveScript, receipt], {
    cwd: runner,
    env: { ...process.env, BING_TEST_RACE: join(root, 'race'), BING_TEST_OTHER: other },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const pages = JSON.parse(git(root, '--git-dir', remote, 'show', 'main:data/page-manifest.json')).pages;
  assert.equal(pages[concurrentUrl].hash, concurrentHash);
  assert.equal(pages[records[0].url].hash, records[0].hash);
  assert.match(git(root, '--git-dir', remote, 'log', '-2', '--format=%s'), /Concurrent acknowledgment/);
});
