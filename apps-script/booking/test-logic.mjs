// Code.gs 純邏輯的斷言測試（Apps Script 無法在本機跑）。
//   node apps-script/booking/test-logic.mjs
// 做法：把 Code.gs 原封不動丟進 vm，跟 GAS 一樣以全域腳本載入，再取出函式來測。
// 頂層只有宣告、不碰 Google 服務，所以不需要任何 stub。
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const ctx = vm.createContext({});
vm.runInContext(readFileSync(new URL('./Code.gs', import.meta.url), 'utf8'), ctx);
const { CONFIG, generateSlots: gen0, monthRange, toLocalIso, validateBooking, checkLink, signLink, safeEqual,
  bookingConflict, startPassed, resolveWebappUrl, scrubEmail, tagServices: tag0, openWindowsFor: ow0, withinWindows } = ctx;

// vm 裡建立的陣列屬於另一個 realm，deepStrictEqual 會因原型不同而判錯，所以展開成本地陣列
const generateSlots = (...a) => [...gen0(...a)];
const tagServices = (...a) => [...tag0(...a)];
const openWindowsFor = (...a) => [...ow0(...a)].map((w) => ({ start: w.start, end: w.end }));
const T = (iso) => Date.parse(iso);
const MIN = 60000;

// ── 時間工具 ──
assert.equal(toLocalIso(T('2027-01-04T02:00:00Z'), 480), '2027-01-04T10:00:00+08:00');
assert.deepEqual([...monthRange('2027-01', 480)], [T('2027-01-01T00:00:00+08:00'), T('2027-02-01T00:00:00+08:00')]);
assert.equal(monthRange('2027-13', 480), null);
assert.equal(monthRange('bad', 480), null);

// ── 時段產生 ──
// 現在 = 2027-01-01（週五）09:00 台北。最短提前 24h → 週五當天沒有；週末不開；週一 1/4 開始。
const now = T('2027-01-01T09:00:00+08:00');
const [jan, feb] = monthRange('2027-01', 480);
const coffee = generateSlots(CONFIG, 30, [], now, jan, feb);
const mon = coffee.filter((s) => s.startsWith('2027-01-04'));
assert.deepEqual(mon, [
  '2027-01-04T10:00:00+08:00', '2027-01-04T10:30:00+08:00', '2027-01-04T11:00:00+08:00', '2027-01-04T11:30:00+08:00',
  '2027-01-04T14:00:00+08:00', '2027-01-04T14:30:00+08:00', '2027-01-04T15:00:00+08:00', '2027-01-04T15:30:00+08:00',
  '2027-01-04T16:00:00+08:00', '2027-01-04T16:30:00+08:00', '2027-01-04T17:00:00+08:00', '2027-01-04T17:30:00+08:00',
], '週一完整的 30 分時段');
assert.ok(!coffee.some((s) => s.startsWith('2027-01-01')), '最短提前 24 小時');
assert.ok(!coffee.some((s) => s.startsWith('2027-01-02') || s.startsWith('2027-01-03')), '週末不開');
assert.ok(!coffee.some((s) => s >= '2027-01-31T09:00'), '最遠 30 天（1/31 09:00 之後沒有）');
assert.ok(coffee.some((s) => s.startsWith('2027-01-29')), '1/29（週五）還在 30 天內');

// 60 分：整段要落在窗內，所以上午最後 11:00、下午最後 17:00
const collabMon = generateSlots(CONFIG, 60, [], now, jan, feb).filter((s) => s.startsWith('2027-01-04'));
assert.equal(collabMon.at(0), '2027-01-04T10:00:00+08:00');
assert.ok(collabMon.includes('2027-01-04T11:00:00+08:00') && !collabMon.includes('2027-01-04T11:30:00+08:00'));
assert.equal(collabMon.at(-1), '2027-01-04T17:00:00+08:00');

// 衝突排除＋15 分緩衝：既有行程 1/4 14:30–15:00
const busy = [{ start: T('2027-01-04T14:30:00+08:00'), end: T('2027-01-04T15:00:00+08:00') }];
const withBusy = generateSlots(CONFIG, 30, busy, now, jan, feb).filter((s) => s.startsWith('2027-01-04T1'));
assert.ok(!withBusy.includes('2027-01-04T14:00:00+08:00'), '14:00–14:30 結束後離行程不到 15 分');
assert.ok(!withBusy.includes('2027-01-04T14:30:00+08:00'), '正好撞上');
assert.ok(!withBusy.includes('2027-01-04T15:00:00+08:00'), '行程結束後不到 15 分');
assert.ok(withBusy.includes('2027-01-04T15:30:00+08:00'), '15:30 已隔 30 分');
assert.ok(withBusy.includes('2027-01-04T11:30:00+08:00'), '上午不受影響');

// 下個月：2 月只會出現 1/31 09:00 之前的部分 → 全空
const [feb1, mar1] = monthRange('2027-02', 480);
assert.deepEqual([...generateSlots(CONFIG, 30, [], now, feb1, mar1)], []);

// ── 開放時段日曆（OPEN_CALENDAR_ID） ──
const IDS = Object.keys(CONFIG.services);
const NON_BNI = IDS.filter((id) => id !== 'bni');
assert.deepEqual(tagServices('BNI 1對1', IDS), ['bni']);
assert.deepEqual(tagServices('bni 時段', IDS), ['bni'], 'BNI 不分大小寫');
assert.deepEqual(tagServices('一般預約', IDS), NON_BNI);
assert.deepEqual(tagServices('General hours', IDS), NON_BNI);
assert.deepEqual(tagServices('全部', IDS), IDS);
assert.deepEqual(tagServices('Open: ALL', IDS), IDS, 'all 不分大小寫');
assert.deepEqual(tagServices('small talk', IDS), [], 'small 不算 all');
assert.deepEqual(tagServices('generally free', IDS), [], 'generally 不算 general');
assert.deepEqual(tagServices('午餐', IDS), [], '沒有關鍵字');
assert.deepEqual(tagServices('BNI＋一般', IDS), IDS, '多個關鍵字取聯集');

const ev = (title, s, e, allDay = false) => ({ title, start: T(s), end: T(e), allDay });
const events = [
  ev('BNI', '2027-01-05T10:00:00+08:00', '2027-01-05T11:00:00+08:00'),
  ev('一般', '2027-01-06T14:00:00+08:00', '2027-01-06T15:00:00+08:00'),
  ev('一般', '2027-01-06T15:00:00+08:00', '2027-01-06T15:30:00+08:00'), // 與上一段相連 → 併成一段
  ev('全部', '2027-01-07T20:00:00+08:00', '2027-01-07T21:00:00+08:00'), // 開放日曆可以開到晚上
  ev('全部', '2027-01-08T00:00:00+08:00', '2027-01-09T00:00:00+08:00', true), // 全天活動忽略
  ev('牙醫', '2027-01-08T10:00:00+08:00', '2027-01-08T11:00:00+08:00'),
];
assert.deepEqual(openWindowsFor(events, 'bni', IDS), [
  { start: T('2027-01-05T10:00:00+08:00'), end: T('2027-01-05T11:00:00+08:00') },
  { start: T('2027-01-07T20:00:00+08:00'), end: T('2027-01-07T21:00:00+08:00') },
]);
assert.deepEqual(openWindowsFor(events, 'coffee', IDS), [
  { start: T('2027-01-06T14:00:00+08:00'), end: T('2027-01-06T15:30:00+08:00') },
  { start: T('2027-01-07T20:00:00+08:00'), end: T('2027-01-07T21:00:00+08:00') },
]);

const ow = (svc) => openWindowsFor(events, svc, IDS);
assert.deepEqual(generateSlots(CONFIG, 60, [], now, jan, feb, ow('bni')),
  ['2027-01-05T10:00:00+08:00', '2027-01-07T20:00:00+08:00'], 'BNI 只開在 BNI／全部 時段，不受固定窗限制');
assert.deepEqual(generateSlots(CONFIG, 60, [], now, jan, feb, ow('coffee')),
  ['2027-01-06T14:00:00+08:00', '2027-01-06T14:30:00+08:00', '2027-01-07T20:00:00+08:00'],
  '60 分要整段落在窗內：14:00–15:30 → 14:00、14:30；相連的兩段可以跨');
assert.deepEqual(generateSlots(CONFIG, 30, [], now, jan, feb, ow('coffee')).filter((s) => s.startsWith('2027-01-06')),
  ['2027-01-06T14:00:00+08:00', '2027-01-06T14:30:00+08:00', '2027-01-06T15:00:00+08:00']);
assert.deepEqual(generateSlots(CONFIG, 30, [], now, jan, feb, []), [], '開放日曆沒有活動＝沒有空檔（不退回固定時段）');
assert.deepEqual(generateSlots(CONFIG, 30, [], now, jan, feb, openWindowsFor([events[4]], 'coffee', IDS)), [], '只有全天活動＝沒有空檔');
// 主日曆忙碌照扣：1/6 14:30–15:00 有事 → 加 15 分緩衝後 14:00、14:30、15:00 都不行
const busy6 = [{ start: T('2027-01-06T14:30:00+08:00'), end: T('2027-01-06T15:00:00+08:00') }];
assert.deepEqual(generateSlots(CONFIG, 30, busy6, now, jan, feb, ow('coffee')).filter((s) => s.startsWith('2027-01-06')), []);
// 最短提前量照扣：現在是 1/5 09:00 → 1/5 10:00 的 BNI 不到 24 小時
assert.deepEqual(generateSlots(CONFIG, 60, [], T('2027-01-05T09:00:00+08:00'), jan, feb, ow('bni')), ['2027-01-07T20:00:00+08:00']);

// 送單驗證：申請時間要整段落在該服務的開放時段內
const coffeeWins = ow('coffee'), bniWins = ow('bni');
const W = (s, min) => [T(s), T(s) + min * MIN];
assert.equal(withinWindows(coffeeWins, ...W('2027-01-06T15:00:00+08:00', 30)), true);
assert.equal(withinWindows(coffeeWins, ...W('2027-01-06T15:00:00+08:00', 60)), false, '超出開放時段末端');
assert.equal(withinWindows(coffeeWins, ...W('2027-01-06T13:30:00+08:00', 30)), false, '開放時段之前');
assert.equal(withinWindows(coffeeWins, ...W('2027-01-05T10:00:00+08:00', 30)), false, 'BNI 時段不給 coffee');
assert.equal(withinWindows(bniWins, ...W('2027-01-06T14:00:00+08:00', 60)), false, '一般時段不給 bni');
assert.equal(withinWindows(bniWins, ...W('2027-01-05T10:00:00+08:00', 60)), true);
assert.equal(withinWindows([], ...W('2027-01-05T10:00:00+08:00', 60)), false, '沒有開放時段一律拒絕');

// ── 欄位驗證 ──
const good = { service: 'coffee', start: '2027-01-04T10:00:00+08:00', name: ' 王小明 ', email: 'a@example.com', note: 'hi', lang: 'en' };
const v = validateBooking(good, CONFIG);
assert.equal(v.ok, true);
assert.equal(v.data.name, '王小明');
assert.equal(v.data.lang, 'en');
const bad = (patch) => validateBooking({ ...good, ...patch }, CONFIG).field;
assert.equal(bad({ service: 'other' }), 'service');
assert.equal(bad({ service: 'toString' }), 'service', '不能用原型上的屬性鑽過白名單');
assert.equal(bad({ service: 'bni' }), undefined, 'bni 在白名單');

// ── 三處服務清單一致（Code.gs／Worker SERVICES／booking.astro），時長也要對得上 ──
const gasServices = Object.fromEntries(Object.entries(CONFIG.services).map(([k, v]) => [k, v.minutes]));
const workerSrc = readFileSync(new URL('../../workers/booking-api/src/index.js', import.meta.url), 'utf8');
const workerIds = [...workerSrc.match(/const SERVICES = \[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
assert.deepEqual(workerIds.sort(), Object.keys(gasServices).sort(), 'Worker SERVICES 與 Code.gs 不一致');
const pageSrc = readFileSync(new URL('../../src/pages/[...lang]/booking.astro', import.meta.url), 'utf8');
const pageServices = Object.fromEntries([...pageSrc.matchAll(/id: '(\w+)', minutes: (\d+)/g)].map((m) => [m[1], Number(m[2])]));
assert.deepEqual(pageServices, gasServices, 'booking.astro 的服務 id／時長與 Code.gs 不一致');
assert.equal(bad({ start: '2027-01-04T10:00:00Z' }), 'start');
assert.equal(bad({ name: '   ' }), 'name');
assert.equal(bad({ name: 'x'.repeat(81) }), 'name');
assert.equal(bad({ email: 'not-an-email' }), 'email');
assert.equal(bad({ email: 'a@b' }), 'email');
assert.equal(bad({ note: 'x'.repeat(1001) }), 'note');
assert.equal(validateBooking({ ...good, name: 'A\r\nBcc: x@y.z' }, CONFIG).data.name, 'A  Bcc: x@y.z', '換行被清掉');

// ── HMAC 簽章連結 ──
const key = 'test-key';
const hmac = (s) => createHmac('sha256', key).update(s).digest('base64url');
const exp = String(now + 72 * 60 * MIN);
const sig = signLink('approve', 'abc', exp, hmac);
const p = { action: 'approve', id: 'abc', exp, sig };
assert.equal(checkLink(p, now, hmac), 'ok');
assert.equal(checkLink({ ...p, action: 'decline' }, now, hmac), 'bad_sig', '簽章綁 action');
assert.equal(checkLink({ ...p, id: 'abd' }, now, hmac), 'bad_sig', '簽章綁 id');
assert.equal(checkLink({ ...p, exp: String(Number(exp) + 1) }, now, hmac), 'bad_sig', '簽章綁期限');
assert.equal(checkLink({ ...p, sig: sig.slice(0, -1) }, now, hmac), 'bad_sig');
assert.equal(checkLink(p, Number(exp) + 1, hmac), 'expired');
assert.equal(checkLink({ ...p, action: 'delete' }, now, hmac), 'bad_request');
assert.equal(checkLink({ action: 'approve', id: 'abc' }, now, hmac), 'bad_request');
const otherKey = (s) => createHmac('sha256', 'other').update(s).digest('base64url');
assert.equal(checkLink(p, now, otherKey), 'bad_sig', '換金鑰就失效');
assert.equal(safeEqual('abc', 'abc'), true);
assert.equal(safeEqual('abc', 'abd'), false);
assert.equal(safeEqual('abc', 'ab'), false);

// ── 試算表衝突檢查（複查 #2、#4） ──
const rows = [
  { status: 'confirmed', start: '2027-01-04T14:00:00+08:00', end: '2027-01-04T15:00:00+08:00', email: 'x@example.com' },
  { status: 'declined', start: '2027-01-05T10:00:00+08:00', end: '2027-01-05T10:30:00+08:00', email: 'y@example.com' },
  { status: 'pending', start: '2027-01-06T10:00:00+08:00', end: '2027-01-06T10:30:00+08:00', email: 'Pending@Example.com' },
];
const bc = (start, min, email) => bookingConflict(rows, T(start), T(start) + min * MIN, email, CONFIG.bufferMin);
assert.equal(bc('2027-01-04T14:30:00+08:00', 30, 'a@b.co'), 'slot_unavailable', '與 confirmed 重疊');
assert.equal(bc('2027-01-04T15:00:00+08:00', 30, 'a@b.co'), 'slot_unavailable', '緊接在後、不到 15 分緩衝');
assert.equal(bc('2027-01-04T15:30:00+08:00', 30, 'a@b.co'), null, '隔 30 分可以');
assert.equal(bc('2027-01-04T13:00:00+08:00', 30, 'a@b.co'), null, '13:30 結束，離 14:00 剛好 30 分');
assert.equal(bc('2027-01-04T13:30:00+08:00', 30, 'a@b.co'), 'slot_unavailable', '14:00 結束，緩衝不足');
assert.equal(bc('2027-01-05T10:00:00+08:00', 30, 'a@b.co'), null, 'declined 不佔時段');
assert.equal(bc('2027-01-06T10:00:00+08:00', 30, 'a@b.co'), 'slot_unavailable', 'pending 佔時段');
assert.equal(bc('2027-01-20T10:00:00+08:00', 30, 'pending@example.com'), 'email_pending', '同 email（不分大小寫）已有 pending');
assert.equal(bc('2027-01-20T10:00:00+08:00', 30, 'x@example.com'), null, '只有 confirmed 的 email 可以再約');
assert.equal(bookingConflict([], T('2027-01-20T10:00:00+08:00'), T('2027-01-20T10:30:00+08:00'), 'a@b.co', 15), null);

// ── approve 前的過時檢查（複查 #7） ──
assert.equal(startPassed('2027-01-04T10:00:00+08:00', T('2027-01-04T09:59:00+08:00')), false);
assert.equal(startPassed('2027-01-04T10:00:00+08:00', T('2027-01-04T10:00:00+08:00')), true);
assert.equal(startPassed('2027-01-04T10:00:00+08:00', T('2027-01-05T00:00:00+08:00')), true);
assert.equal(startPassed('garbage', now), true, '讀不到時間就當作已過，不寄邀請');

// ── 確認連結網址與 log 遮罩（複查 #1、#5） ──
assert.equal(resolveWebappUrl('https://script.google.com/macros/s/AAA/exec', 'https://x/dev').url, 'https://script.google.com/macros/s/AAA/exec');
assert.equal(resolveWebappUrl('', 'https://script.google.com/macros/s/AAA/exec').ok, true, '沒設屬性就退回 GAS 網址');
assert.equal(resolveWebappUrl('', 'https://script.google.com/macros/s/AAA/dev').ok, false, '/dev 網址要警告');
assert.equal(resolveWebappUrl(null, null).ok, false);
assert.equal(scrubEmail('Invalid email: a.b@example.com, try again'), 'Invalid email: [email], try again');

console.log('test-logic: all assertions passed');
