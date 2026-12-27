// node --test tests/ga4-auto-sites.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { autoSites, candidateHosts } from '../scripts/ga4-auto-sites.mjs';

const repos = [
  { site: 'https://main.example' },
  { site: 'https://www.new.example/path' },
  { site: 'https://new.example' },
  { site: 'https://quiet.example', label: { zh: '安靜', en: 'Quiet' } },
  { site: 'https://o.github.io/x' },
  { site: null },
];

test('candidates skip configured hosts, GitHub pages and duplicates', () => {
  assert.deepEqual(candidateHosts(repos, ['main.example']), ['new.example', 'quiet.example']);
});

test('only hosts that GA4 has data for become sites', () => {
  const list = autoSites(repos, ['new.example', 'quiet.example'], ['www.new.example']);
  assert.deepEqual(list, [{
    key: 'new.example', label: { zh: 'new.example', en: 'new.example' },
    site: 'https://new.example', hosts: ['new.example', 'www.new.example'],
  }]);
  assert.deepEqual(autoSites(repos, ['quiet.example'], ['quiet.example'])[0].label, { zh: '安靜', en: 'Quiet' });
});
