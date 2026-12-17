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
const { CONFIG, generateSlots: gen0, monthRange, toLocalIso, validateBooking, checkLink, signLink, safeEqual } = ctx;

// vm 裡建立的陣列屬於另一個 realm，deepStrictEqual 會因原型不同而判錯，所以展開成本地陣列
const generateSlots = (...a) => [...gen0(...a)];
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

// ── 欄位驗證 ──
const good = { service: 'coffee', start: '2027-01-04T10:00:00+08:00', name: ' 王小明 ', email: 'a@example.com', note: 'hi', lang: 'en' };
const v = validateBooking(good, CONFIG);
assert.equal(v.ok, true);
assert.equal(v.data.name, '王小明');
assert.equal(v.data.lang, 'en');
const bad = (patch) => validateBooking({ ...good, ...patch }, CONFIG).field;
assert.equal(bad({ service: 'other' }), 'service');
assert.equal(bad({ service: 'toString' }), 'service', '不能用原型上的屬性鑽過白名單');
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

console.log('test-logic: all assertions passed');
