import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const SITE = 'https://mattye.dev/';
const BASE = 'https://ssl.bing.com/webmaster/api.svc/json';

export async function submitPending(pending, { key, fetcher = fetch }) {
  if (!pending.length) return [];
  if (!key) throw new Error('BING_WEBMASTER_API_KEY is not configured');
  const auth = `apikey=${encodeURIComponent(key)}`;
  const quota = async () => {
    const response = await request(`GetUrlSubmissionQuota?${auth}&siteUrl=${encodeURIComponent(SITE)}`);
    if (!response.ok) throw new Error(`Bing quota HTTP ${response.status}`);
    const q = await response.json().catch(() => null);
    const value = q?.d;
    if (![value?.DailyQuota, value?.MonthlyQuota].every(n => Number.isInteger(n) && n >= 0)) {
      throw new Error('Invalid Bing quota response');
    }
    return value;
  };
  async function request(path, init) {
    // Avoid logging any request URL or raw response, including transport error causes.
    try { return await fetcher(`${BASE}/${path}`, { ...init, signal: AbortSignal.timeout(30_000) }); }
    catch { throw new Error('Bing request failed or timed out'); }
  }
  const before = await quota();
  const room = Math.min(pending.length, before.DailyQuota, before.MonthlyQuota, 500);
  if (!room) return [];
  const batch = pending.slice(0, room);
  const result = await request(`SubmitUrlbatch?${auth}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ siteUrl: SITE, urlList: batch.map(entry => entry.url) }),
  });
  if (result.status !== 200) throw new Error(`Bing submission HTTP ${result.status}`);
  const after = await quota();
  // Bing's response has no per-URL receipt. Only record the exact batch
  // when its reported monthly quota fell by the number submitted.
  if (before.MonthlyQuota - after.MonthlyQuota !== batch.length) {
    throw new Error('Bing did not confirm the full batch via quota; no URLs marked submitted');
  }
  return batch;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [pendingFile, receiptFile] = process.argv.slice(2);
  try {
    const pending = JSON.parse(await readFile(pendingFile, 'utf8'));
    const receipt = await submitPending(pending, { key: process.env.BING_KEY });
    if (receipt.length) await writeFile(receiptFile, JSON.stringify(receipt) + '\n', { flag: 'wx' });
    console.log(`Bing confirmed ${receipt.length}; ${pending.length - receipt.length} still pending.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
