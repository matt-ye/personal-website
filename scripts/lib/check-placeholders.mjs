/*
 * 未填文字檢查（#342）：寫稿時留的佔位字串不能上線。
 *
 * 起因：投資課第 05 篇帶著「差距約 0.x 個百分點」上線了好幾週，沒有任何東西攔下它。
 *
 * 掃的是 dist/md/ 的 markdown 分身（emitMarkdownTwins 產出），不是原始碼：
 *   - 分身只含 <main> 的可見內容，所以 <script>、CSS、HTML 註解裡的 TODO 不會誤報
 *   - Markdown 文章、手刻頁、課程週次、對照表翻出的英文、Google Sheet 同步的資料
 *     最後都落在這裡，一個入口全涵蓋；draft 文章本來就不會被建置，自然排除
 * 程式碼區塊（``` 圍起來的與 `行內`）先剝掉：教學文章舉例的 TODO 註解是正文的一部分。
 *
 * 規則刻意窄：寧可漏抓，不可誤擋發佈。
 *   ① 數字佔位：0.x、X.X、XX 後面緊接單位（個、%、百分點、倍、元…）。
 *      「0.x 版」「Astro 7.x」不是佔位，沒有單位所以不會中。
 *   ② 獨立的 TODO／TBD／FIXME：整行開頭、後接冒號，或被括號包住。
 *      「寫一個 TODO 清單」這種句中用法不會中。
 *   ③ 待補註記：「需作者補充」，或括號開頭的「待補／待填／待確認」。
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const UNIT = '(?:個|%|％|百分點|個百分點|倍|元|萬|億|人|次|年|天|週|percentage|pp\\b|points?\\b|percent\\b|times\\b)';
export const RULES = [
  { name: '數字佔位', re: new RegExp(`(?<![\\w.])(?:\\d+|[xX])\\.[xX]{1,3}\\s*${UNIT}`) },
  { name: '數字佔位', re: new RegExp(`(?<![\\w])XX\\s*${UNIT}`) },
  { name: '獨立的 TODO', re: /(?:^(?:[-*+>#|]|\d+\.)*\s*|[(（【\[]\s*)(?:TODO|TBD|FIXME)\b|\b(?:TODO|TBD|FIXME)\s*[:：]/ },
  { name: '待補註記', re: /需作者補充|[(（【\[]\s*(?:待補|待填|待確認)/ },
];

/** 回傳 [{ line, rule, match, text }]，line 從 1 起算。程式碼區塊內的不算。 */
export function findPlaceholders(markdown) {
  const hits = [];
  let fence = null;
  markdown.split('\n').forEach((raw, i) => {
    const f = raw.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      return;
    }
    if (fence) return;
    const line = raw.replace(/`+[^`]*`+/g, ' ');
    for (const r of RULES) {
      const m = line.match(r.re);
      if (m) { hits.push({ line: i + 1, rule: r.name, match: m[0].replace(/^(?:[-*+>#|]|\d+\.\s)*\s*/, ''), text: raw.trim().slice(0, 120) }); break; }
    }
  });
  return hits;
}

/** 掃整個 dist/md，回傳 { files, hits: [{ file, line, rule, match, text }] }。file 是相對 distRoot 的路徑。 */
export function scanTwins(distRoot, mdDir = 'md') {
  const hits = [];
  let files = 0;
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!e.endsWith('.md')) continue;
      files++;
      const rel = relative(distRoot, p).replace(/\\/g, '/');
      for (const h of findPlaceholders(readFileSync(p, 'utf8'))) hits.push({ file: rel, ...h });
    }
  };
  walk(join(distRoot, mdDir));
  return { files, hits };
}

/*
 * 分身的行號對作者沒用——要改的是原始檔。拿命中的字串回頭在 src/ 找，
 * 回傳「檔案:行」。找不到（字串在轉換時被拆開，或來自 Google Sheet）就回空陣列，
 * 呼叫端退回只報分身的位置。
 */
const SRC_EXT = /\.(md|mdx|html|astro|mjs|ts|json)$/;
export function locateInSource(projectRoot, match, dirs = ['src']) {
  const found = [];
  const walk = (d) => {
    let entries;
    try { entries = readdirSync(d); } catch { return; }
    for (const e of entries) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!SRC_EXT.test(e)) continue;
      readFileSync(p, 'utf8').split('\n').forEach((l, i) => {
        if (l.includes(match)) found.push(`${relative(projectRoot, p).replace(/\\/g, '/')}:${i + 1}`);
      });
    }
  };
  for (const d of dirs) walk(join(projectRoot, d));
  return found;
}

/*
 * 自我檢查：node scripts/lib/check-placeholders.mjs
 * 改規則時跑一次——應擋的與不應擋的各列幾句，任何一句判錯就以結束碼 1 退出。
 */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const block = [
    '定期定額的報酬差距約 0.x 個百分點',
    '年化報酬 X.X%',
    '費用率 XX 元',
    'the gap is about 0.x percentage points',
    'TODO',
    '- TODO 補上回測數據',
    'TODO：補出處',
    '這裡（TODO）之後再寫',
    '（需作者補充：實際場次）',
    '成交量【待補】',
    'TBD: add the source',
  ];
  const allow = [
    'Astro 升到 7.x 版之後',
    '0.x 版的 API 還不穩定',
    '在程式碼裡留一個 TODO 註解，提醒自己之後要改',
    '寫一個 TODO 清單 app 當練習',
    '用 `TODO:` 標記未完成的地方',
    '手機號碼 09XX-XXX-XXX 就是三的分組',
    '????.03.24 — 2026.05.20',
    '```\n// TODO: refactor\n```',
  ];
  let bad = 0;
  for (const s of block) if (!findPlaceholders(s).length) { console.error('應擋未擋：', s); bad++; }
  for (const s of allow) if (findPlaceholders(s).length) { console.error('誤擋：', s); bad++; }
  console.log(bad ? `✘ ${bad} 句判錯` : `✔ ${block.length} 句應擋、${allow.length} 句應放，全部正確`);
  process.exit(bad ? 1 : 0);
}
