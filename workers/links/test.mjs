// node workers/links/test.mjs —— 斷言 CSV 解析、日期篩選、UTM 合併、網址過濾、轉義。
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parseCSV, csvToObjects, isVisible, taipeiToday, addUtm, safeUrl, buildGroups, renderPage, thumbFor } from './src/lib.js';

// CSV：引號內逗號、"" 跳脫、引號內換行、CRLF、空行
assert.deepEqual(parseCSV('a,b\r\n"x, y","he said ""hi"""\n"line1\nline2",z\n\n'), [
  ['a', 'b'], ['x, y', 'he said "hi"'], ['line1\nline2', 'z'],
]);
assert.deepEqual(parseCSV('a,b\n1,'), [['a', 'b'], ['1', '']]);

// 表頭驗證：分頁名打錯時 gviz 給的是別張表
assert.throws(() => csvToObjects('"date","topic"\n"1","2"', ['url', 'title']), /header missing: url, title/);
assert.equal(csvToObjects('"Title","URL"\n"t","u"', ['url', 'title'])[0].url, 'u');

// 台北日期：UTC 16:00 已是台北隔天
assert.equal(taipeiToday(new Date('2027-01-10T15:59:00Z')), '2027-01-10');
assert.equal(taipeiToday(new Date('2027-01-10T16:00:00Z')), '2027-01-11');

// show／start／end（含頭尾、大小寫、斜線格式）
const r = (o) => ({ show: 'TRUE', start: '', end: '', ...o });
assert.equal(isVisible(r({ show: 'true' }), '2026-12-17'), true);
assert.equal(isVisible(r({ show: 'FALSE' }), '2026-12-17'), false);
assert.equal(isVisible(r({ show: '' }), '2026-12-17'), false);
assert.equal(isVisible(r({ end: '2027-01-10' }), '2027-01-10'), true);
assert.equal(isVisible(r({ end: '2027-01-10' }), '2027-01-11'), false);
assert.equal(isVisible(r({ start: '2026-12-20' }), '2026-12-19'), false);
assert.equal(isVisible(r({ start: '2026/12/20' }), '2026-12-20'), true);

// UTM 合併
assert.equal(addUtm('https://a.com/', 'x'), 'https://a.com/?utm_source=linktree&utm_medium=social&utm_campaign=x');
assert.equal(addUtm('https://a.com/p?lang=en#top', 'x'), 'https://a.com/p?lang=en&utm_source=linktree&utm_medium=social&utm_campaign=x#top');
assert.equal(addUtm('https://a.com/?utm_source=ig', ''), 'https://a.com/?utm_source=ig&utm_medium=social');

// 只收 http/https
assert.equal(safeUrl('javascript:alert(1)'), null);
assert.equal(safeUrl('mailto:a@b.c'), null);
assert.equal(safeUrl('not a url'), null);
assert.equal(safeUrl('https://mattye.dev/'), 'https://mattye.dev/');

// 排序、分組、英文退回中文、壞網址丟掉
const rows = [
  r({ order: '20', group: 'B', title: 'b1', url: 'https://b.com/' }),
  r({ order: '10', group: 'A', group_eng: 'A-en', title: 'a1', title_eng: 'a1-en', url: 'https://a.com/', utm: 'TRUE', utm_campaign: 'c' }),
  r({ order: '5', group: 'B', title: 'bad', url: 'javascript:x' }),
  r({ order: '30', group: 'A', title: 'a2', url: 'https://a2.com/', highlight: 'true' }),
];
const g = buildGroups(rows, 'en', '2026-12-17');
assert.deepEqual(g.map((x) => x.label), ['A-en', 'B']);
assert.deepEqual(g[0].links.map((l) => l.title), ['a1-en', 'a2']);
assert.equal(g[0].links[0].href, 'https://a.com/?utm_source=linktree&utm_medium=social&utm_campaign=c');
assert.equal(g[0].links[1].highlight, true);
assert.equal(g[1].links.length, 1);

// 轉義：Sheet 內容不能注入 HTML
const html = renderPage({ groups: buildGroups([r({ title: '<script>x</script>', url: 'https://a.com/?q="><b>' })], 'zh', '2026-12-17'), bio: '<i>', lang: 'zh' });
assert.ok(!html.includes('<script>x') && !html.includes('<i>') && !html.includes('"><b>'));
assert.ok(html.includes('<html lang="zh-TW">') && html.includes('noindex'));

// fallback.json 本身要能渲染出全部可見連結
const fb = JSON.parse(readFileSync(new URL('./fallback.json', import.meta.url)));
assert.ok(fb.rows.length >= 10 && fb.rows.every((x) => safeUrl(x.url)));

// 縮圖：thumb 欄優先且只收 http/https；空白時 mattye.dev 專案頁有 card.webp 才自動帶；其他 null（icon 卡）
const cards = ['opengsa'];
assert.equal(thumbFor({ thumb: 'https://x.com/a.png', url: 'https://mattye.dev/projects/opengsa/' }, cards), 'https://x.com/a.png');
assert.equal(thumbFor({ thumb: 'javascript:alert(1)', url: 'https://a.com/' }, cards), null);
assert.equal(thumbFor({ url: 'https://mattye.dev/projects/opengsa/' }, cards), 'https://mattye.dev/images/projects/opengsa/card.webp');
assert.equal(thumbFor({ url: 'https://mattye.dev/en/projects/opengsa/?utm_source=x' }, cards), 'https://mattye.dev/images/projects/opengsa/card.webp');
assert.equal(thumbFor({ url: 'https://mattye.dev/projects/nope/' }, cards), null);
assert.equal(thumbFor({ url: 'https://evil.dev/projects/opengsa/' }, cards), null);
assert.equal(thumbFor({ url: 'https://mattye.dev/' }, cards), null);
const th = renderPage({ groups: buildGroups([r({ title: 't', url: 'https://a.com/', thumb: 'https://x.com/a.png?a=1&b="' })], 'zh', '2026-12-17'), bio: '', lang: 'zh' });
assert.ok(th.includes('<img class="th" src="https://x.com/a.png?a=1&amp;b=%22" alt="" width="80" height="50" loading="lazy"'));
assert.ok(!renderPage({ groups: buildGroups([r({ title: 't', url: 'https://a.com/' })], 'zh', '2026-12-17'), bio: '', lang: 'zh' }).includes('class="th"'));

// project-cards.json 要與 repo 實際的 card.webp 一致（過期就重跑 gen-project-cards.mjs）
const projDir = new URL('../../public/images/projects/', import.meta.url);
const scanned = readdirSync(projDir).filter((s) => existsSync(new URL(`${s}/card.webp`, projDir))).sort();
const listed = JSON.parse(readFileSync(new URL('./project-cards.json', import.meta.url)));
assert.ok(Array.isArray(listed) && listed.every((s) => /^[a-z0-9-]+$/.test(s)));
assert.deepEqual(listed, scanned, 'project-cards.json 過期：node workers/links/gen-project-cards.mjs');

// 主題：同步 init script 在 <head> 最前面（charset 之後、<title>/<style> 之前），按鈕有雙語 aria-label 與 aria-pressed
const head = html.slice(html.indexOf('<head>'), html.indexOf('</head>'));
const initAt = head.indexOf("localStorage.getItem('theme')");
assert.ok(initAt > 0 && initAt < head.indexOf('<title>') && initAt < head.indexOf('<style>'));
assert.ok(html.includes('aria-label="切換深淺色" aria-pressed="false"'));
assert.ok(renderPage({ groups: [], bio: '', lang: 'en' }).includes('aria-label="Toggle color theme"'));
assert.ok(html.includes(":root[data-theme=dark]{") && html.includes(":root:not([data-theme=light])"));

console.log('ok');
