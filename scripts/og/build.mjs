// 專案 OG 圖產生器：用本機 Chrome（headless）把 HTML 模板截成圖，不需要任何 npm 套件。
//
//   node scripts/og/build.mjs                 全部專案
//   node scripts/og/build.mjs opengsa marketing   只做這幾個
//   node scripts/og/build.mjs --alternates <資料夾>   另外輸出 projects.mjs 裡的備選畫法
//   node scripts/og/build.mjs --capture dreamcatcher|exposome|opengsa   重抓外部專案的畫面素材
//
// 輸出到 public/images/projects/<slug>/：
//   share.jpg / share-en.jpg   1200×630，主視覺＋站台藍名稱條，給 og:image（JPG：Facebook 文件只列 JPEG/PNG/GIF）
//   card.webp（/ card-en.webp）  800×500，只有主視覺，給 /projects/ 圖卡；圖裡有中文才有英文版
//
// 需要：Chrome（環境變數 CHROME 可改路徑）、Noto Sans TC 字型（Windows 10/11 內建）。
// 載入外部網站時把 Google Analytics 網域導到無效位址，不送出流量。
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { projects, moreProjects } from '../../src/data/projects.ts';
import { ogProjects } from './projects.mjs';
import { visuals } from './visuals.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const OUT = join(ROOT, 'public/images/projects');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const SHARE = { w: 1200, h: 630, band: 150 }, CARD = { w: 800, h: 500 };
const BLUE = '#1d4ed8', FONT = "'Noto Sans TC', 'Microsoft JhengHei', sans-serif";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const asset = (p) => pathToFileURL(join(ROOT, p)).href;

/* ---------- Chrome（DevTools Protocol 的最小包裝） ---------- */
async function launch() {
  const port = 9300 + Math.floor(Math.random() * 600);
  const profile = mkdtempSync(join(tmpdir(), 'og-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', '--force-color-profile=srgb',
    '--host-resolver-rules=MAP *.googletagmanager.com 0.0.0.0, MAP googletagmanager.com 0.0.0.0, MAP *.google-analytics.com 0.0.0.0, MAP google-analytics.com 0.0.0.0',
    'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 50 && !list; i++) { await sleep(200); list = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => null); }
  if (!list) throw new Error(`Chrome 沒有啟動：${CHROME}`);
  const ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));
  let id = 0; const pending = new Map(), loaded = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method === 'Page.loadEventFired') loaded.splice(0).forEach((f) => f());
  });
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable');
  const page = {
    viewport: (width, height, deviceScaleFactor = 1) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor, mobile: false }),
    async eval(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async goto(url, settle = 300) {
      const done = new Promise((r) => loaded.push(r));
      await send('Page.navigate', { url }); await Promise.race([done, sleep(30000)]);
      await page.eval('document.fonts.ready.then(() => 1)'); await sleep(settle);
    },
    async rect(sel) { return page.eval(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height, scale: 1 }; })()`); },
    async shot(file, opts = {}) {
      const { data } = await send('Page.captureScreenshot', { format: 'png', ...opts, captureBeyondViewport: !!opts.clip });
      writeFileSync(file, Buffer.from(data, 'base64'));
    },
    async close() { try { ws.close(); } catch {} proc.kill(); await sleep(800); rmSync(profile, { recursive: true, force: true }); },
  };
  return page;
}

/* ---------- 模板 ---------- */
// 名稱條：先單行縮字到 60px，還放不下才改成兩行
const FIT = `<script>document.fonts.ready.then(() => {
  const t = document.querySelector('[data-fit]');
  if (t) { const maxW = t.parentElement.clientWidth; let maxH = +t.dataset.fit; let fs = parseFloat(getComputedStyle(t).fontSize);
    const over = () => t.offsetWidth > maxW || t.offsetHeight > maxH;
    while (over() && fs > 60) t.style.fontSize = (fs -= 2) + 'px';
    if (over()) { t.style.whiteSpace = 'normal'; t.style.maxWidth = maxW + 'px'; maxH -= 24; while (over() && fs > 30) t.style.fontSize = (fs -= 2) + 'px'; } }
  document.body.dataset.ready = 1; });</script>`;
const page = (w, h, inner) => `<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8">
<style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:#fff;font-family:${FONT}}</style>
<body><div style="position:relative;width:${w}px;height:${h}px;overflow:hidden">${inner}</div>${FIT}</body></html>`;

// 星形標誌從 public/og-logo.png 裁出（反白後以 screen 疊在藍底上，黑底變透明）
const LOGO = 72, LOGO_CROP = { x: 396, y: 74, s: 408 };
const logo = (right, bottom) => { const k = LOGO / LOGO_CROP.s;
  return `<div style="position:absolute;right:${right}px;bottom:${bottom}px;width:${LOGO}px;height:${LOGO}px;overflow:hidden;mix-blend-mode:screen">
    <img src="${asset('public/og-logo.png')}" style="position:absolute;width:${1200 * k}px;left:${-LOGO_CROP.x * k}px;top:${-LOGO_CROP.y * k}px;filter:invert(1)"></div>`; };

// 換兩行時不在連字號處斷開（Check-in 不會變成 Check- / in）
const nobreak = (t) => t.replace(/\S+-\S+/g, (w) => `<span style="white-space:nowrap">${w}</span>`);
const share = (visual, args, title) => { const { w, h, band } = SHARE;
  return page(w, h, `<div style="position:absolute;inset:0 0 auto 0">${visuals[visual](w, h - band, args, asset)}</div>
    <div style="position:absolute;left:0;bottom:0;width:${w}px;height:${band}px;background:${BLUE}"></div>
    <div style="position:absolute;left:64px;bottom:0;width:${w - 64 - 160}px;height:${band}px;display:flex;align-items:center">
      <span data-fit="${band - 24}" style="display:inline-block;font-size:76px;line-height:1.12;font-weight:900;color:#fff;white-space:nowrap;letter-spacing:.01em">${nobreak(title)}</span></div>
    ${logo(56, (band - LOGO) / 2)}`); };
const card = (visual, args) => page(CARD.w, CARD.h, visuals[visual](CARD.w, CARD.h, args, asset));

async function render(b, html, file, size, opts) {
  const tmp = join(tmpdir(), `og-page-${process.pid}.html`);
  writeFileSync(tmp, html);
  await b.viewport(size.w, size.h);
  await b.goto(pathToFileURL(tmp).href);
  await b.eval(`new Promise((r) => { const c = () => document.body.dataset.ready ? r(1) : setTimeout(c, 50); c(); })`);
  await b.eval(`Promise.all([...document.images].map((i) => i.decode().catch(() => 0)))`);
  await b.shot(file, opts);
  rmSync(tmp, { force: true });
  return Math.round(statSync(file).size / 1024);
}

/* ---------- 外部專案的素材擷取（站主自己的網站） ---------- */
const captures = {
  async dreamcatcher(b) {
    await b.viewport(1400, 900, 2);
    await b.goto('https://telaaurealab.com/?p=lotus&cw=1d4ed8&cr=0f172a&cb=ffffff&cd=1d4ed8', 4000);
    const f = join(tmpdir(), 'og-dreamcatcher.png'); await b.shot(f, { clip: await b.rect('#canvas') });
    console.log(`已存 ${f}：縮成 1000×1000 webp 後取代 scripts/og/assets/dreamcatcher.webp`);
  },
  async exposome(b) {
    await b.viewport(1400, 1000, 2);
    await b.goto('https://brain-exposome.mattye.dev/', 3000);
    await b.eval(`[...document.querySelectorAll('button')].find((x) => x.innerText.trim() === '直接開始')?.click()`); await sleep(500);
    await b.eval(`[...document.querySelectorAll('.mt-btn')].find((x) => x.innerText.includes('全球地圖')).click()`); await sleep(4000);
    await b.eval(`document.querySelector('#globe-stage').scrollIntoView({ block: 'center' })`);
    await b.eval(`(() => { const s = document.createElement('style'); s.textContent = '#globe-stage>*:not(canvas){visibility:hidden!important}'; document.head.append(s); })()`);
    // 地球會自轉：每 2.5 秒存一格，挑轉到亞洲的那張（記得同步 projects.mjs 的 width/cx/cy/r）
    for (let i = 0; i < 10; i++) { await sleep(2500); const f = join(tmpdir(), `og-globe-${i}.png`); await b.shot(f, { clip: await b.rect('#globe-stage') }); console.log(f); }
  },
  async opengsa(b) {
    await b.viewport(1400, 1000, 1);
    await b.goto('https://opengsa.mattye.dev/', 3000);
    await b.eval(`(() => { const s = document.querySelector('#range-mode'); s.value = 'fit'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`); await sleep(1500);
    console.log(await b.eval(`JSON.stringify((() => {
      let today = null; const rows = [];
      for (const plot of [...document.querySelectorAll('.gantt-row:not(.gantt-top) .gantt-plot')].slice(0, 40)) {
        const P = plot.getBoundingClientRect(), rel = (e) => { const r = e.getBoundingClientRect(); return [+((r.x - P.x) / P.width).toFixed(4), +(r.width / P.width).toFixed(4)]; };
        const t = plot.querySelector('[class*=today]'); if (t && today === null) { const [x, w] = rel(t); today = +(x + w / 2).toFixed(4); }
        const row = [...plot.querySelectorAll('.gantt-bar, .gantt-marker.end')].map((e) => {
          const c = e.className, [x, w] = rel(e);
          return [c.includes('marker') ? 'end' : c.includes('baseline') ? 'base' : c.includes('notice') ? 'est' : 'bar', x, c.includes('marker') ? 0 : w]; });
        if (row.length) rows.push(row);
      } return { today, rows }; })())`));
    console.log('↑ 挑近期、互不重複的 8 列貼回 projects.mjs 的 opengsa.args（window 設成這些長條的範圍）');
  },
};

/* ---------- 主程式 ---------- */
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); return i < 0 ? null : argv.splice(i, 2)[1]; };
const capture = flag('--capture'), altDir = flag('--alternates');
const titles = new Map([...projects, ...moreProjects].map((p) => [p.slug, p]));

const b = await launch();
try {
  if (capture) { await captures[capture](b); }
  else {
    const list = argv.length ? ogProjects.filter((p) => argv.includes(p.slug)) : ogProjects;
    for (const p of list) {
      const meta = titles.get(p.slug);
      if (!meta) throw new Error(`${p.slug} 不在 src/data/projects.ts`);
      if (!!p.argsEn !== (meta.image.srcEn !== meta.image.src)) throw new Error(`${p.slug}：projects.mjs 的 argsEn 與 projects.ts 的 projectImage(…, cardEn) 要一致`);
      const dir = join(OUT, p.slug); mkdirSync(dir, { recursive: true });
      const en = p.argsEn ?? p.args;
      const sizes = [
        await render(b, share(p.visual, p.args, p.title ?? meta.title), join(dir, 'share.jpg'), SHARE, { format: 'jpeg', quality: 80 }),
        await render(b, share(p.visual, en, p.titleEn ?? meta.titleEn), join(dir, 'share-en.jpg'), SHARE, { format: 'jpeg', quality: 80 }),
        await render(b, card(p.visual, p.args), join(dir, 'card.webp'), CARD, { format: 'webp', quality: 82 }),
      ];
      if (p.argsEn) sizes.push(await render(b, card(p.visual, p.argsEn), join(dir, 'card-en.webp'), CARD, { format: 'webp', quality: 82 }));
      console.log(`${p.slug}: ${sizes.join(' / ')} KB`);
      if (altDir) for (const a of p.alternates ?? []) {
        mkdirSync(altDir, { recursive: true });
        await render(b, share(a.visual, a.args, p.title ?? meta.title), join(altDir, `${p.slug}-${a.name}-share.jpg`), SHARE, { format: 'jpeg', quality: 80 });
        await render(b, card(a.visual, a.args), join(altDir, `${p.slug}-${a.name}-card.webp`), CARD, { format: 'webp', quality: 82 });
      }
    }
  }
} finally { await b.close(); }
