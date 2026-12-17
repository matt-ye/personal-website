// 預約會談 API（mattye.dev/api/booking/*）。只做守門，不存任何資料：
//   GET  /api/booking/slots?service=coffee&month=2027-01 — 可約時段（邊緣快取 120 秒）
//   POST /api/booking/request — 驗欄位、限流、Turnstile，再轉給 Apps Script
// Google 權限全部留在 Apps Script（apps-script/booking/Code.gs），這裡只帶共享密鑰轉呼。
// ⚠ 三個 secret 與請求內容都不寫進 log：BOOKING_GAS_URL 本身就是可呼叫後端的網址。

// 與 Code.gs 的 CONFIG.services、booking.astro 的選項一致（三處一起改）
const SERVICES = ['coffee', 'collab', 'talk', 'research', 'mentoring', 'bni'];
const SLOTS_TTL = 120;
const RATE_LIMIT = 5;          // 同 IP 每小時最多送單次數
const RATE_WINDOW = 3600;
const SLOTS_RATE_LIMIT = 30;   // 同 IP 每分鐘最多查時段次數
const SLOTS_RATE_WINDOW = 60;
const MONTHS_AHEAD = 2;        // /slots 只放行台北時間本月到本月+2（GAS 最遠可約 30 天，留餘裕）

const EMAIL_RE = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:"]{2,}$/;
const START_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+08:00$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

const json = (obj, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': cache },
  });

async function callGas(env, payload) {
  // Apps Script 的 /exec 會 302 到 googleusercontent.com，fetch 預設跟隨並改用 GET 取結果
  const res = await fetch(env.BOOKING_GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, secret: env.BOOKING_SHARED_SECRET }),
  });
  if (!res.ok) throw new Error(`upstream ${res.status}`);
  return res.json();
}

// ponytail: Cache API 計數是每個資料中心各自一份、讀寫非原子，擋得住單一來源連發，
// 擋不住分散式灌單。真的被灌再加 Cloudflare Rate Limiting 規則或 KV／Durable Object。
async function overLimit(bucket, ip, limit, windowSec) {
  const key = new Request(`https://booking-rate.invalid/${bucket}/${encodeURIComponent(ip)}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  const prev = hit ? await hit.json() : { n: 0, reset: Date.now() + windowSec * 1000 };
  if (prev.n >= limit) return true;
  const ttl = Math.max(1, Math.ceil((prev.reset - Date.now()) / 1000));
  await cache.put(key, new Response(JSON.stringify({ n: prev.n + 1, reset: prev.reset }), {
    headers: { 'Cache-Control': `max-age=${ttl}` },
  }));
  return false;
}

/** 台北時間本月起 MONTHS_AHEAD+1 個月的 'YYYY-MM' 清單 */
export function allowedMonths(nowMs = Date.now()) {
  const d = new Date(nowMs + 8 * 3600e3);
  const out = [];
  for (let i = 0; i <= MONTHS_AHEAD; i++) {
    out.push(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 1)).toISOString().slice(0, 7));
  }
  return out;
}

/** 回傳出錯的欄位名稱，全部正確回 null */
export function invalidField(b) {
  if (!b || typeof b !== 'object') return 'body';
  if (!SERVICES.includes(b.service)) return 'service';
  if (typeof b.start !== 'string' || !START_RE.test(b.start) || Number.isNaN(Date.parse(b.start))) return 'start';
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  if (name.length < 1 || name.length > 80) return 'name';
  if (typeof b.email !== 'string' || b.email.length > 254 || !EMAIL_RE.test(b.email.trim())) return 'email';
  if (b.company != null && (typeof b.company !== 'string' || b.company.trim().length > 120)) return 'company';
  if (b.note != null && (typeof b.note !== 'string' || b.note.trim().length > 1000)) return 'note';
  if (typeof b.turnstileToken !== 'string' || !b.turnstileToken || b.turnstileToken.length > 2048) return 'turnstile';
  return null;
}

async function turnstileOk(env, token, ip) {
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  if (!res.ok) return false;
  return (await res.json()).success === true;
}

const slotsCacheKey = (service, month) =>
  new Request(`https://booking-slots.invalid/${service}/${month}`);

async function handleSlots(request, url, env, ctx) {
  const service = url.searchParams.get('service') ?? '';
  const month = url.searchParams.get('month') ?? '';
  // 月份白名單：任意月份都會變成一次 GAS 呼叫（快取 key 也不同），所以範圍外直接擋
  if (!SERVICES.includes(service) || !MONTH_RE.test(month) || !allowedMonths().includes(month)) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (await overLimit('slots', ip, SLOTS_RATE_LIMIT, SLOTS_RATE_WINDOW)) return json({ ok: false, error: 'rate_limited' }, 429);

  const key = slotsCacheKey(service, month);
  const cached = await caches.default.match(key);
  if (cached) return json(await cached.json());

  const data = await callGas(env, { action: 'slots', service, month });
  if (!data.ok) return json({ ok: false, error: 'upstream' }, 502);
  const out = { ok: true, timeZone: data.timeZone, slots: data.slots, bookableUntil: data.bookableUntil };
  ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify(out), {
    headers: { 'Cache-Control': `max-age=${SLOTS_TTL}` },
  })));
  return json(out);
}

async function handleRequest(request, env, ctx) {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (await overLimit('request', ip, RATE_LIMIT, RATE_WINDOW)) return json({ ok: false, error: 'rate_limited' }, 429);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  const field = invalidField(body);
  if (field) return json({ ok: false, error: 'invalid_field', field }, 400);
  if (!(await turnstileOk(env, body.turnstileToken, ip))) return json({ ok: false, error: 'turnstile_failed' }, 403);

  const data = await callGas(env, {
    action: 'request',
    service: body.service,
    start: body.start,
    name: body.name.trim(),
    email: body.email.trim(),
    company: (body.company ?? '').trim(),
    note: (body.note ?? '').trim(),
    lang: body.lang === 'en' ? 'en' : 'zh',
  });
  if (data.ok) {
    // 本資料中心的時段快取作廢，送出的人回月曆時不會再看到剛約走的時段
    ctx.waitUntil(caches.default.delete(slotsCacheKey(body.service, body.start.slice(0, 7))));
    return json({ ok: true });
  }
  if (data.error === 'slot_unavailable') return json({ ok: false, error: 'slot_unavailable' }, 409);
  if (data.error === 'email_pending') return json({ ok: false, error: 'email_pending' }, 409);
  if (data.error === 'invalid_field') return json({ ok: false, error: 'invalid_field', field: data.field }, 400);
  return json({ ok: false, error: 'upstream' }, 502);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!env.BOOKING_GAS_URL || !env.BOOKING_SHARED_SECRET || !env.TURNSTILE_SECRET) {
      return json({ ok: false, error: 'not_configured' }, 503);
    }
    try {
      if (url.pathname === '/api/booking/slots' && request.method === 'GET') return await handleSlots(request, url, env, ctx);
      if (url.pathname === '/api/booking/request' && request.method === 'POST') return await handleRequest(request, env, ctx);
      return json({ ok: false, error: 'not_found' }, 404);
    } catch (err) {
      console.error('booking-api error:', err?.message); // 只記訊息，不記請求內容
      return json({ ok: false, error: 'upstream' }, 502);
    }
  },
};
