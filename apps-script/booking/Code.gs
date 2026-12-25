/**
 * mattye.dev 預約會談後端（Google Apps Script）。
 *
 * 資料流：/booking 頁 → Cloudflare Worker（workers/booking-api，驗 Turnstile、限流）
 *         → 本腳本 doPost（驗共享密鑰）→ Calendar／Sheet／Gmail。
 * Matt 在信裡按「確認／婉拒」→ 本腳本 doGet（驗 HMAC 簽章）→ 加訪客＋建 Meet／刪暫留事件。
 *
 * 部署步驟見同資料夾 README.md。
 * ⚠ 本檔在公開 repo 裡：不要把任何 email、密鑰、日曆 ID 寫進來，一律放 Script Properties。
 *
 * 檔案結構：最上面是 CONFIG，接著是「純邏輯」（不碰任何 Google 服務，
 * test-logic.mjs 用 node 直接載入本檔測這一段），最後才是 GAS 的進入點與服務呼叫。
 * 所以本檔的頂層只能有宣告，不能直接呼叫 Google 服務——否則 node 測試載不起來。
 */

// ───────────────────────── 設定（可改） ─────────────────────────
// 已下架的服務（2026-12 併入「需求盤點」）。不能再被預約，只留給試算表裡既有的預約列
// 在確認／婉拒／到期時查名稱與時長用。
var LEGACY_SERVICES = {
  collab: { minutes: 60, zh: '合作洽詢', en: 'Collaboration inquiry' },
  talk: { minutes: 30, zh: '演講／工作坊邀約', en: 'Talk or workshop invitation' },
};
/** 既有預約列的服務：現行清單找不到就查已下架的。 */
function serviceOfRow_(id) {
  return CONFIG.services[id] || LEGACY_SERVICES[id];
}

var CONFIG = {
  // 服務：id 要與 Worker 的白名單、/booking 頁的選項一致（三處都改）
  services: {
    intake: { minutes: 15, zh: '需求盤點', en: 'Needs review' },
    coffee: { minutes: 30, zh: 'Coffee chat', en: 'Coffee chat' },
    research: { minutes: 30, zh: '研究交流', en: 'Research exchange' },
    mentoring: { minutes: 30, zh: '職涯／求學諮詢', en: 'Career & study advice' },
    bni: { minutes: 60, zh: 'BNI 1對1', en: 'BNI one-on-one' },
  },
  timeZone: 'Asia/Taipei',
  // 台灣沒有日光節約時間，所以用固定位移算時間。換到有 DST 的時區要改寫時間計算。
  utcOffsetMin: 480,
  // 下面兩項只在沒設 Script Property OPEN_CALENDAR_ID 時使用（過渡用）；
  // 設了之後，可約時段＝開放時段日曆上的活動，見 openWindowsFor()
  workDays: [1, 2, 3, 4, 5],                      // 0=週日 … 6=週六
  windows: [['10:00', '12:00'], ['14:00', '18:00']], // 每天可約的時間窗（會談要整段落在窗內）
  bufferMin: 15,        // 與既有行程前後至少隔多久
  minNoticeHours: 24,   // 最短提前量
  maxDaysAhead: 30,     // 最遠可約到幾天後
  slotStepMin: 30,      // 起始時間的間隔
  linkTtlHours: 72,     // 確認／婉拒連結的有效期；過期的暫留事件由 releaseExpired() 釋放
  retentionDays: 365,   // 試算表紀錄保存天數；隱私權頁寫「12 個月」，改了要同步
  sheetName: 'booking_log',
};

// ───────────────────────── 純邏輯（node 可測） ─────────────────────────
var MIN = 60000, HOUR = 3600000, DAY = 86400000;

function hmToMs(hm) {
  var p = hm.split(':');
  return Number(p[0]) * HOUR + Number(p[1]) * MIN;
}

/** UTC 毫秒 → '2027-01-04T10:00:00+08:00' */
function toLocalIso(ms, offMin) {
  var sign = offMin >= 0 ? '+' : '-';
  var a = Math.abs(offMin);
  var off = sign + ('0' + Math.floor(a / 60)).slice(-2) + ':' + ('0' + (a % 60)).slice(-2);
  return new Date(ms + offMin * MIN).toISOString().slice(0, 19) + off;
}

/** 'YYYY-MM' → [當月第一天 00:00, 下個月第一天 00:00)（UTC 毫秒，以設定時區計） */
function monthRange(month, offMin) {
  var m = /^(\d{4})-(\d{2})$/.exec(month || '');
  if (!m) return null;
  var y = Number(m[1]), mo = Number(m[2]);
  if (mo < 1 || mo > 12) return null;
  return [Date.UTC(y, mo - 1, 1) - offMin * MIN, Date.UTC(y, mo, 1) - offMin * MIN];
}

/** 可預約的最後一刻（UTC 毫秒） */
function bookableUntil(cfg, nowMs) {
  return nowMs + cfg.maxDaysAhead * DAY;
}

/**
 * 開放時段日曆的活動標題 → 開放給哪些服務。
 * 'BNI'（不分大小寫）→ 只有 bni；'一般'／general → bni 以外；'全部'／all → 全部。
 * 英文關鍵字要是完整單字（'small' 不算 all）。多個關鍵字取聯集；都沒有回 []。
 */
function tagServices(title, serviceIds) {
  var t = String(title || '');
  var all = /全部/.test(t) || /\ball\b/i.test(t);
  var bni = all || /bni/i.test(t);
  var general = all || /一般/.test(t) || /\bgeneral\b/i.test(t);
  return serviceIds.filter(function (id) { return id === 'bni' ? bni : general; });
}

/**
 * 開放時段日曆的活動 → 某服務可用的時間窗 [{start, end}]（UTC 毫秒，已排序、相連或重疊的併成一段）。
 * events：[{ title, start, end, allDay }]。全天活動忽略（不然一個「全部」全天活動會把半夜也開放）。
 */
function openWindowsFor(events, service, serviceIds) {
  var wins = (events || []).filter(function (ev) {
    return !ev.allDay && ev.end > ev.start && tagServices(ev.title, serviceIds).indexOf(service) >= 0;
  }).map(function (ev) { return { start: ev.start, end: ev.end }; })
    .sort(function (a, b) { return a.start - b.start; });
  var out = [];
  wins.forEach(function (w) {
    var last = out[out.length - 1];
    if (last && w.start <= last.end) last.end = Math.max(last.end, w.end);
    else out.push(w);
  });
  return out;
}

/** [startMs, endMs) 是否整段落在某個開放時間窗內（送單時伺服器端驗證用） */
function withinWindows(wins, startMs, endMs) {
  return wins.some(function (w) { return startMs >= w.start && endMs <= w.end; });
}

/** 沒設開放日曆時的固定時間窗（CONFIG.workDays × CONFIG.windows），回 [{start, end}] */
function fixedWindows(cfg, fromMs, toMs) {
  var OFF = cfg.utcOffsetMin * MIN, out = [];
  for (var day = Math.floor((fromMs + OFF) / DAY) * DAY - OFF; day < toMs; day += DAY) {
    if (cfg.workDays.indexOf(new Date(day + OFF).getUTCDay()) < 0) continue;
    for (var w = 0; w < cfg.windows.length; w++) {
      out.push({ start: day + hmToMs(cfg.windows[w][0]), end: day + hmToMs(cfg.windows[w][1]) });
    }
  }
  return out;
}

/**
 * 產生 [fromMs, toMs) 之間可約的起始時間。
 * busy：[{start, end}]（UTC 毫秒），來自 FreeBusy；前後各加 bufferMin 當作不可用。
 * openWins：開放時段日曆給這個服務的時間窗；null／undefined＝沒設開放日曆，用固定時間窗。
 * 起始時間從每個時間窗的開頭每 slotStepMin 一格，會談要整段落在窗內。
 */
function generateSlots(cfg, durationMin, busy, nowMs, fromMs, toMs, openWins) {
  var earliest = Math.max(fromMs, nowMs + cfg.minNoticeHours * HOUR);
  var latest = Math.min(toMs, bookableUntil(cfg, nowMs));
  var out = [];
  if (earliest >= latest) return out;
  var buf = cfg.bufferMin * MIN, dur = durationMin * MIN, step = cfg.slotStepMin * MIN;
  var wins = openWins == null ? fixedWindows(cfg, earliest, latest) : openWins;
  for (var w = 0; w < wins.length; w++) {
    for (var s = wins[w].start; s + dur <= wins[w].end; s += step) {
      if (s < earliest || s >= latest) continue;
      var e = s + dur;
      var clash = busy.some(function (b) { return s < b.end + buf && e + buf > b.start; });
      if (!clash) out.push(toLocalIso(s, cfg.utcOffsetMin));
    }
  }
  return out;
}

var EMAIL_RE = /^[^\s@<>()\[\],;:"]+@[^\s@<>()\[\],;:"]+\.[^\s@<>()\[\],;:"]{2,}$/;
var START_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+08:00$/;

/** 清掉控制字元（含換行）再 trim：姓名會進信件主旨與日曆標題 */
function cleanLine(v) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
}

/** 驗證送單欄位。回傳 { ok, field?, data? }。Worker 也會驗一次，這裡是最後一道。 */
function validateBooking(body, cfg) {
  var b = body || {};
  var service = String(b.service || '');
  if (!Object.prototype.hasOwnProperty.call(cfg.services, service)) return { ok: false, field: 'service' };
  var start = String(b.start || '');
  if (!START_RE.test(start) || isNaN(Date.parse(start))) return { ok: false, field: 'start' };
  var name = cleanLine(b.name);
  if (name.length < 1 || name.length > 80) return { ok: false, field: 'name' };
  var email = cleanLine(b.email);
  if (email.length > 254 || !EMAIL_RE.test(email)) return { ok: false, field: 'email' };
  var company = cleanLine(b.company);
  if (company.length > 120) return { ok: false, field: 'company' };
  var note = String(b.note == null ? '' : b.note).replace(/\r\n/g, '\n').trim();
  if (note.length > 1000) return { ok: false, field: 'note' };
  return {
    ok: true,
    data: { service: service, start: start, name: name, email: email, company: company, note: note, lang: b.lang === 'en' ? 'en' : 'zh' },
  };
}

/** 長度相同才逐字比較，比較過程不提早結束 */
function safeEqual(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var d = 0;
  for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** hmacB64：字串 → base64url（無 padding）的 HMAC-SHA256。GAS 與 node 各自實作後傳進來 */
function signLink(action, id, exp, hmacB64) {
  return hmacB64(action + '|' + id + '|' + exp);
}

/** 驗確認連結：'ok' | 'bad_request' | 'bad_sig' | 'expired' */
function checkLink(p, nowMs, hmacB64) {
  p = p || {};
  if (!/^(approve|decline)$/.test(p.action || '') || !p.id || !/^\d+$/.test(p.exp || '')) return 'bad_request';
  if (!safeEqual(signLink(p.action, p.id, p.exp, hmacB64), p.sig || '')) return 'bad_sig';
  if (Number(p.exp) < nowMs) return 'expired';
  return 'ok';
}

/**
 * 送單前查 booking_log：同一 email 已有 pending → 'email_pending'；
 * 與 pending／confirmed 的時段（含緩衝）重疊 → 'slot_unavailable'；都沒有 → null。
 * rows：[{ status, start, end, email }]（試算表的字串值）
 */
function bookingConflict(rows, startMs, endMs, email, bufferMin) {
  var buf = bufferMin * MIN, mail = String(email).toLowerCase();
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (r.status === 'pending' && String(r.email).toLowerCase() === mail) return 'email_pending';
  }
  for (var j = 0; j < rows.length; j++) {
    var x = rows[j];
    if (x.status !== 'pending' && x.status !== 'confirmed') continue;
    var s = Date.parse(x.start), e = Date.parse(x.end);
    if (isNaN(s) || isNaN(e)) continue;
    if (startMs < e + buf && endMs + buf > s) return 'slot_unavailable';
  }
  return null;
}

/** 會談開始時間已過（approve 前檢查，避免寄出過時的邀請） */
function startPassed(start, nowMs) {
  return !(Date.parse(start) > nowMs);
}

/** 確認連結的網址：Script Property WEBAPP_URL 優先，否則用 GAS 回報的網址；ok＝結尾是 /exec */
function resolveWebappUrl(prop, fallback) {
  var url = String(prop || fallback || '').trim();
  return { url: url, ok: /\/exec$/.test(url) };
}

/** 錯誤訊息進 log 前把 email 遮掉 */
function scrubEmail(msg) {
  return String(msg).replace(/[^\s@<>()"',;:]+@[^\s@<>()"',;:]+/g, '[email]');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// ───────────────────────── GAS 進入點 ─────────────────────────
var COLS = ['id', 'createdAt', 'expiresAt', 'status', 'service', 'start', 'end',
  'name', 'email', 'company', 'note', 'lang', 'eventId', 'decidedAt'];

function prop_(key) {
  return PropertiesService.getScriptProperties().getProperty(key);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function hmacB64_(s) {
  var key = prop_('HMAC_SECRET');
  if (!key) throw new Error('HMAC_SECRET 未設定，請先執行 setup()');
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(s, key)).replace(/=+$/, '');
}

/** Worker 轉呼的 API。body：{ secret, action: 'slots'|'request', ... } */
function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var secret = prop_('BOOKING_SHARED_SECRET');
    if (!secret || !safeEqual(body.secret || '', secret)) return json_({ ok: false, error: 'forbidden' });
    if (body.action === 'slots') return json_(handleSlots_(body));
    if (body.action === 'request') return json_(handleRequest_(body));
    return json_({ ok: false, error: 'bad_request' });
  } catch (err) {
    console.error('doPost failed: ' + (err && err.message));
    return json_({ ok: false, error: 'server' });
  }
}

/**
 * 查 FreeBusy，回 [{start, end}]（UTC 毫秒）。primary 一定算進去，暫留事件才擋得住後來的人。
 * 開放時段日曆一定排除：它的活動是「可約」，算成忙碌會把自己全部擋掉。
 */
function busyBetween_(fromMs, toMs) {
  var openId = String(prop_('OPEN_CALENDAR_ID') || '').trim();
  var ids = (prop_('BUSY_CALENDAR_IDS') || 'primary').split(',')
    .map(function (s) { return s.trim(); }).filter(function (s) { return s && s !== openId; });
  if (ids.indexOf('primary') < 0) ids.push('primary');
  var res = Calendar.Freebusy.query({
    timeMin: new Date(fromMs).toISOString(),
    timeMax: new Date(toMs).toISOString(),
    timeZone: CONFIG.timeZone,
    items: ids.map(function (id) { return { id: id }; }),
  });
  var busy = [];
  ids.forEach(function (id) {
    var c = res.calendars[id];
    // 查不到某本日曆時寧可整個失敗，也不要把忙碌時段當成空檔放出去
    if (!c || (c.errors && c.errors.length)) throw new Error('FreeBusy 查不到日曆（見 BUSY_CALENDAR_IDS）');
    (c.busy || []).forEach(function (b) { busy.push({ start: Date.parse(b.start), end: Date.parse(b.end) }); });
  });
  return busy;
}

/**
 * 讀開放時段日曆，回某服務在 [fromMs, toMs) 的時間窗。
 * 沒設 OPEN_CALENDAR_ID → null（呼叫端改用固定時間窗）。
 * 設了但讀不到（ID 錯、沒權限）→ []（沒有空檔），不退回固定時間窗，免得放出沒打算開的時間。
 * 一次請求只呼叫一次 Events.list（有分頁才會多翻幾頁），不逐日查。
 */
function openWindows_(service, fromMs, toMs) {
  var id = String(prop_('OPEN_CALENDAR_ID') || '').trim();
  if (!id) return null;
  try {
    var events = [], token;
    do {
      var res = Calendar.Events.list(id, {
        timeMin: new Date(fromMs).toISOString(), timeMax: new Date(toMs).toISOString(),
        singleEvents: true, orderBy: 'startTime', maxResults: 2500, pageToken: token,
      });
      (res.items || []).forEach(function (ev) {
        if (ev.status === 'cancelled') return;
        var allDay = !(ev.start && ev.start.dateTime);
        events.push({
          title: ev.summary || '', allDay: allDay,
          start: allDay ? 0 : Date.parse(ev.start.dateTime), end: allDay ? 0 : Date.parse(ev.end.dateTime),
        });
      });
      token = res.nextPageToken;
    } while (token);
    return openWindowsFor(events, service, Object.keys(CONFIG.services));
  } catch (err) {
    console.error('讀不到開放時段日曆（OPEN_CALENDAR_ID=' + id + '）：' + scrubEmail(err && err.message));
    return [];
  }
}

function handleSlots_(body) {
  var svc = CONFIG.services[body.service];
  var range = monthRange(body.month, CONFIG.utcOffsetMin);
  if (!svc || !range) return { ok: false, error: 'bad_request' };
  var now = Date.now();
  var until = bookableUntil(CONFIG, now);
  var slots = [];
  var from = Math.max(range[0], now), to = Math.min(range[1], until);
  if (from < to) {
    var pad = CONFIG.bufferMin * MIN;
    slots = generateSlots(CONFIG, svc.minutes, busyBetween_(from - pad, to + pad), now, range[0], range[1],
      openWindows_(body.service, from, to));
  }
  return { ok: true, timeZone: CONFIG.timeZone, slots: slots, bookableUntil: toLocalIso(until, CONFIG.utcOffsetMin) };
}

function handleRequest_(body) {
  var v = validateBooking(body, CONFIG);
  if (!v.ok) return { ok: false, error: 'invalid_field', field: v.field };
  var d = v.data, svc = CONFIG.services[d.service];
  var startMs = Date.parse(d.start), endMs = startMs + svc.minutes * MIN;

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    // 鎖內重查：只看這一天，確認這個起始時間仍在可約清單裡（同時涵蓋營業窗、提前量、衝突）
    var OFF = CONFIG.utcOffsetMin * MIN;
    var dayStart = Math.floor((startMs + OFF) / DAY) * DAY - OFF;
    var pad = CONFIG.bufferMin * MIN;
    var wins = openWindows_(d.service, dayStart, dayStart + DAY);
    // 有開放日曆時，申請的時間要整段落在給這個服務的開放時段內（防止直接打 API 約到沒開放的時間）
    if (wins && !withinWindows(wins, startMs, endMs)) return { ok: false, error: 'slot_unavailable' };
    var slots = generateSlots(CONFIG, svc.minutes, busyBetween_(dayStart - pad, dayStart + DAY + pad), Date.now(), dayStart, dayStart + DAY, wins);
    if (slots.indexOf(d.start) < 0) return { ok: false, error: 'slot_unavailable' };
    // FreeBusy 之外再查試算表：同一 email 只能有一筆 pending，且不能與 pending／confirmed 的預約重疊
    // （暫留事件若被手動刪掉，FreeBusy 就看不到它，試算表是第二道）
    var clash = bookingConflict(allRows_(), startMs, endMs, d.email, CONFIG.bufferMin);
    if (clash) return { ok: false, error: clash };

    var id = Utilities.getUuid();
    var event = Calendar.Events.insert({
      summary: '[待確認] ' + d.name,
      description: describe_(d, id),
      start: { dateTime: d.start, timeZone: CONFIG.timeZone },
      end: { dateTime: toLocalIso(endMs, CONFIG.utcOffsetMin), timeZone: CONFIG.timeZone },
    }, 'primary');

    var now = Date.now();
    var exp = now + CONFIG.linkTtlHours * HOUR;
    var row = {
      id: id, createdAt: new Date(now).toISOString(), expiresAt: new Date(exp).toISOString(), status: 'pending',
      service: d.service, start: d.start, end: toLocalIso(endMs, CONFIG.utcOffsetMin),
      name: d.name, email: d.email, company: d.company, note: d.note, lang: d.lang, eventId: event.id, decidedAt: '',
    };
    // 開頭是 = + - @ 的字串會被試算表當公式執行，前面補 ' 讓它保持純文字
    sheet_().appendRow(COLS.map(function (c) { return String(row[c]).replace(/^([=+\-@])/, "'$1"); }));
  } finally {
    lock.releaseLock();
  }

  // 寄信失敗不影響預約成立：事件與試算表都已寫入。寄 Matt 失敗時在該列 note 標註，表上看得到
  if (!notifyOwner_(row, exp)) markMailFailed_(row.id);
  mailVisitor_(row, 'received');
  return { ok: true };
}

function describe_(d, id) {
  return [
    '服務：' + CONFIG.services[d.service].zh,
    '姓名：' + d.name,
    'Email：' + d.email,
    '單位／公司：' + (d.company || '—'),
    '',
    '想聊什麼：',
    d.note || '—',
    '',
    '預約 ID：' + id,
  ].join('\n');
}

function allRows_() {
  var vals = sheet_().getDataRange().getDisplayValues();
  return vals.slice(1).map(function (v) {
    var row = {};
    COLS.forEach(function (c, i) { row[c] = v[i]; });
    return row;
  });
}

function markMailFailed_(id) {
  try {
    var hit = findRow_(id);
    if (!hit) return;
    hit.sheet.getRange(hit.r, COLS.indexOf('note') + 1).setValue('[mail_failed] ' + hit.row.note);
  } catch (err) {
    console.error('markMailFailed failed: ' + scrubEmail(err && err.message));
  }
}

function sheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('BOOKING_SHEET_ID');
  if (id) return SpreadsheetApp.openById(id).getSheets()[0];
  var ss = SpreadsheetApp.create(CONFIG.sheetName);
  var sh = ss.getSheets()[0];
  sh.getRange(1, 1, sh.getMaxRows(), COLS.length).setNumberFormat('@'); // 時間字串不要被自動轉成日期
  sh.appendRow(COLS);
  sh.setFrozenRows(1);
  props.setProperty('BOOKING_SHEET_ID', ss.getId());
  return sh;
}

function findRow_(id) {
  var sh = sheet_();
  var cell = sh.getRange('A:A').createTextFinder(id).matchEntireCell(true).findNext();
  if (!cell) return null;
  var r = cell.getRow();
  var vals = sh.getRange(r, 1, 1, COLS.length).getDisplayValues()[0];
  var row = {};
  COLS.forEach(function (c, i) { row[c] = vals[i]; });
  return { sheet: sh, r: r, row: row };
}

function setStatus_(hit, status) {
  hit.sheet.getRange(hit.r, COLS.indexOf('status') + 1).setValue(status);
  hit.sheet.getRange(hit.r, COLS.indexOf('decidedAt') + 1).setValue(new Date().toISOString());
}

function webappUrl_() {
  return resolveWebappUrl(prop_('WEBAPP_URL'), ScriptApp.getService().getUrl());
}

function decisionUrl_(action, id, exp) {
  var base = webappUrl_().url;
  return base + '?action=' + action + '&id=' + encodeURIComponent(id) + '&exp=' + exp +
    '&sig=' + signLink(action, id, String(exp), hmacB64_);
}

function fmtWhen_(row) {
  return String(row.start).replace('T', ' ').slice(0, 16) + '–' + String(row.end).slice(11, 16) + '（台北時間）';
}

/** 成功回 true；失敗只記錄訊息（不含 email）並回 false */
function notifyOwner_(row, exp) {
  try {
    var warn = webappUrl_().ok ? [] : [
      '⚠ 下面的確認連結可能不是正式網址：請到「專案設定 → 指令碼屬性」新增 WEBAPP_URL，',
      '  值填部署對話框裡結尾是 /exec 的網址（見 README）。', '',
    ];
    var to = Session.getEffectiveUser().getEmail();
    var body = warn.concat([
      '有一筆新的預約等你確認：',
      '',
      '服務：' + serviceOfRow_(row.service).zh,
      '時間：' + fmtWhen_(row),
      '姓名：' + row.name,
      'Email：' + row.email,
      '單位／公司：' + (row.company || '—'),
      '想聊什麼：',
      row.note || '—',
      '',
      '確認（會寄出含 Google Meet 的日曆邀請）：',
      decisionUrl_('approve', row.id, exp),
      '',
      '婉拒（刪除暫留事件並寄婉拒信）：',
      decisionUrl_('decline', row.id, exp),
      '',
      '連結 ' + CONFIG.linkTtlHours + ' 小時內有效、只能用一次。逾期未處理會自動釋放時段。',
    ]).join('\n');
    MailApp.sendEmail({ to: to, subject: '[預約待確認] ' + row.name + '｜' + fmtWhen_(row), body: body, replyTo: row.email });
    return true;
  } catch (err) {
    console.error('notifyOwner failed: ' + scrubEmail(err && err.message));
    return false;
  }
}

/**
 * kind：received | declined。
 * 信裡刻意不回顯訪客填的姓名：表單任何人都能填，回顯會讓這封信變成替別人寄廣告的管道。
 * 失敗只記錄訊息（不含 email），不影響流程。
 */
function mailVisitor_(row, kind) {
  try {
    var en = row.lang === 'en';
    var svc = serviceOfRow_(row.service)[en ? 'en' : 'zh'];
    var when = String(row.start).replace('T', ' ').slice(0, 16) + (en ? ' (Taipei time, UTC+8)' : '（台北時間）');
    var text;
    if (kind === 'received') {
      text = en
        ? ['Hi,', '', 'Thanks for booking a ' + svc + ' for ' + when + '.',
          'Your request is in. Once I confirm it, you will get a calendar invitation with a Google Meet link.',
          'If the time does not work out, I will let you know by email.', '', 'Matt Ye']
        : ['你好：', '', '已收到你預約的「' + svc + '」，時間 ' + when + '。',
          '我確認後，你會收到一封含 Google Meet 連結的日曆邀請。', '如果這個時間不行，我也會寫信告訴你。', '', '葉淨維 Matt Ye'];
    } else {
      text = en
        ? ['Hi,', '', 'Sorry, I cannot make the ' + svc + ' at ' + when + '.',
          'You are welcome to pick another time at https://mattye.dev/en/booking/', '', 'Matt Ye']
        : ['你好：', '', '很抱歉，' + when + ' 的「' + svc + '」我沒辦法赴約。',
          '歡迎到 https://mattye.dev/booking/ 另選時間。', '', '葉淨維 Matt Ye'];
    }
    var subject = kind === 'received'
      ? (en ? 'Booking received: ' : '已收到預約：') + svc
      : (en ? 'About your booking: ' : '關於你的預約：') + svc;
    MailApp.sendEmail({ to: row.email, subject: subject, body: text.join('\n'), name: 'Matt Ye' });
  } catch (err) {
    console.error('mailVisitor failed: ' + scrubEmail(err && err.message));
  }
}

/** Matt 點信中的確認／婉拒連結 */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!p.action) return page_('OK', '');
  var check = checkLink(p, Date.now(), hmacB64_);
  if (check === 'expired') return page_('連結已過期', '這個連結已超過 ' + CONFIG.linkTtlHours + ' 小時。');
  if (check !== 'ok') return page_('連結無效', '簽章不符或參數不完整。');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var hit = findRow_(p.id);
    if (!hit) return page_('找不到預約', '');
    var row = hit.row;
    if (row.status !== 'pending') return page_('已處理過', '這筆預約目前狀態：' + row.status);
    var svc = serviceOfRow_(row.service);

    if (p.action === 'approve' && startPassed(row.start, Date.now())) {
      try { Calendar.Events.remove('primary', row.eventId); } catch (err) { /* 已不存在 */ }
      setStatus_(hit, 'expired');
      return page_('已過時', '這筆預約的時間（' + fmtWhen_(row) + '）已經過了，沒有寄出邀請，狀態改為 expired。');
    }

    if (p.action === 'approve') {
      Calendar.Events.patch({
        summary: svc.zh + '｜' + row.name,
        attendees: [{ email: row.email }],
        conferenceData: { createRequest: { requestId: row.id, conferenceSolutionKey: { type: 'hangoutsMeet' } } },
      }, 'primary', row.eventId, { conferenceDataVersion: 1, sendUpdates: 'all' });
      setStatus_(hit, 'confirmed');
      return page_('已確認', row.name + '｜' + fmtWhen_(row) + '。Google 已寄出含 Meet 連結的邀請。');
    }

    try { Calendar.Events.remove('primary', row.eventId); } catch (err) { /* 已被手動刪除也沒關係 */ }
    setStatus_(hit, 'declined');
    mailVisitor_(row, 'declined');
    return page_('已婉拒', '暫留事件已刪除，並寄出婉拒信給 ' + row.name + '。');
  } finally {
    lock.releaseLock();
  }
}

function page_(title, msg) {
  var html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<div style="font-family:system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem;line-height:1.7">' +
    '<h1 style="font-size:1.4rem">' + escapeHtml(title) + '</h1><p>' + escapeHtml(msg) + '</p></div>';
  return HtmlService.createHtmlOutput(html).setTitle(title);
}

/**
 * 每日觸發：
 * 1. 逾期未處理的暫留事件刪掉、狀態改 expired，把時段放回去
 * 2. 超過 retentionDays 的紀錄整列刪除（隱私權頁寫的保存期限就是這個值，改了要同步）
 */
function releaseExpired() {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = sheet_();
    var vals = sh.getDataRange().getDisplayValues();
    var now = Date.now();
    // 由下往上走：刪列不會讓還沒處理的列號位移
    for (var i = vals.length - 1; i >= 1; i--) {
      var row = {};
      COLS.forEach(function (c, j) { row[c] = vals[i][j]; });
      if (Date.parse(row.createdAt) < now - CONFIG.retentionDays * DAY) {
        if (row.status === 'pending') { try { Calendar.Events.remove('primary', row.eventId); } catch (err) { /* 已不存在 */ } }
        sh.deleteRow(i + 1);
        continue;
      }
      if (row.status !== 'pending' || Date.parse(row.expiresAt) > now) continue;
      try { Calendar.Events.remove('primary', row.eventId); } catch (err) { /* 已不存在 */ }
      setStatus_({ sheet: sh, r: i + 1 }, 'expired');
    }
  } finally {
    lock.releaseLock();
  }
}

/**
 * 第一次部署時手動執行一次（可重複執行，不會換掉已存在的密鑰）：
 * 產生密鑰、建立 booking_log 試算表、安裝每日清理觸發器。
 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var rand = function () { return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''); };
  ['HMAC_SECRET', 'BOOKING_SHARED_SECRET'].forEach(function (k) {
    if (!props.getProperty(k)) props.setProperty(k, rand());
  });
  var sh = sheet_();
  var hasTrigger = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'releaseExpired'; });
  if (!hasTrigger) ScriptApp.newTrigger('releaseExpired').timeBased().everyDays(1).atHour(3).create();
  Logger.log('完成。到「專案設定 → 指令碼屬性」複製 BOOKING_SHARED_SECRET 的值，填進 GitHub repo secret。');
  Logger.log('預約紀錄試算表：' + sh.getParent().getUrl());
}
