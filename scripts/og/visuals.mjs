// 主視覺的畫法。每個函式拿到可用寬高 (w, h)、該專案的 args、素材網址函式 asset()，
// 回傳填滿 w×h 的 HTML。同一個函式要同時撐得起 share（1200×480 的主視覺區）與
// card（800×500），所以尺寸一律由 w、h 推算，不寫死像素。
const BLUE = '#1d4ed8', NAVY = '#1e3a8a', INK = '#111111', SURF = '#f7f8fa', LINE = '#e3e8f0';
const AMBER = '#b45309', TEAL = '#0f766e', GREEN = '#047857';
const FONT = "'Noto Sans TC', 'Microsoft JhengHei', sans-serif";

const svg = (w, h, body, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;background:${bg}" font-family="${FONT}">${body}</svg>`;
const box = (w, h, bg, inner) => `<div style="position:relative;width:${w}px;height:${h}px;overflow:hidden;background:${bg}">${inner}</div>`;
/** 粗估字寬（em）：中日韓字 1、大寫 0.66、其他 0.56。用來讓英文標籤不超出框 */
const em = (s) => [...s].reduce((n, c) => n + (/[⺀-￯]/.test(c) ? 1 : /[A-Z]/.test(c) ? 0.66 : 0.56), 0);
/** 多行文字（\n 分行），以 (x, y) 為整段的垂直中心 */
const lines = (x, y, s, fs, attrs) => {
  const ls = s.split('\n'), lh = fs * 1.15, y0 = y - ((ls.length - 1) * lh) / 2 + fs * 0.35;
  return ls.map((l, i) => `<text x="${x}" y="${y0 + i * lh}" font-size="${fs}" ${attrs}>${l}</text>`).join('');
};
const widest = (s) => Math.max(...s.split('\n').map(em));

export const visuals = {
  // 手機實機畫面並排；寬幅時放大、下緣超出畫面，只露出上半部的重點
  phones(w, h, { shots }, asset) {
    const n = shots.length;
    const pw = Math.round(Math.min(h * 0.62, (w * 0.84) / (n + 0.25 * (n - 1)))), ph = pw * 2, gap = Math.round(pw * 0.25);
    const x0 = (w - (pw * n + gap * (n - 1))) / 2, y0 = ph < h ? (h - ph) / 2 : h * 0.1;
    return box(w, h, '#0f2236', shots.map((s, i) =>
      `<div style="position:absolute;left:${x0 + i * (pw + gap)}px;top:${y0 + Math.abs(i - (n - 1) / 2) * h * 0.06}px;width:${pw}px;height:${ph}px;border-radius:${pw * 0.1}px;border:${Math.max(4, pw * 0.03)}px solid #05101c;overflow:hidden;background:#000">
        <img src="${asset(s)}" style="width:100%;height:100%;object-fit:cover;object-position:top"></div>`).join(''));
  },

  // 單張方形畫面置中（圖檔四周本身有留白，fit > 1 也不會切到主體）
  image(w, h, { file, bg, fit }, asset) {
    const s = Math.min(w * 0.9, h * fit);
    return box(w, h, bg, `<img src="${asset(file)}" style="position:absolute;left:${(w - s) / 2}px;top:${(h - s) / 2}px;width:${s}px;height:${s}px">`);
  },

  // 一張橫幅圖鋪滿，超出的部分裁掉；pos 是要留住的位置（CSS object-position）
  cover(w, h, { file, pos }, asset) {
    return box(w, h, SURF, `<img src="${asset(file)}" style="width:100%;height:100%;object-fit:cover;object-position:${pos}">`);
  },

  // 截圖裡的地球，裁成圓形
  globe(w, h, { file, width, cx, cy, r }, asset) {
    const D = Math.min(w * 0.88, h * 0.94), s = D / (2 * r);
    return box(w, h, SURF, `<div style="position:absolute;left:${(w - D) / 2}px;top:${(h - D) / 2}px;width:${D}px;height:${D}px;border-radius:50%;overflow:hidden">
      <img src="${asset(file)}" style="position:absolute;width:${width * s}px;left:${-(cx - r) * s}px;top:${-(cy - r) * s}px"></div>`);
  },

  // 台階：steps 階實心＋一階虛線（「再一步」）
  stairs(w, h, { steps }) {
    const n = steps + 1, W = Math.min(w * 0.8, h * 2.2), H = h * 0.78, sw = W / n, sh = H / n, x0 = (w - W) / 2, yb = (h + H) / 2;
    let b = '';
    for (let i = 0; i < steps; i++) b += `<rect x="${x0 + i * sw}" y="${yb - (i + 1) * sh}" width="${sw + 0.5}" height="${(i + 1) * sh}" fill="${BLUE}" fill-opacity="${0.25 + (0.75 * (i + 1)) / steps}"/>`;
    b += `<rect x="${x0 + steps * sw + 3}" y="${yb - n * sh + 3}" width="${sw - 6}" height="${n * sh - 6}" fill="none" stroke="${BLUE}" stroke-width="5" stroke-dasharray="14 10"/>`;
    return svg(w, h, b, SURF);
  },

  // 漏斗：由上而下逐層收窄
  funnel(w, h, { stages }) {
    const n = stages.length, H = h * 0.8, g = H * 0.025, lh = (H - g * (n - 1)) / n, W = Math.min(w * 0.72, h * 1.5), y0 = (h - H) / 2;
    const wAt = (i) => W * (1 - (0.6 * i) / n);
    return svg(w, h, stages.map((s, i) => {
      const y = y0 + i * (lh + g), a = wAt(i), b = wAt(i + 1), fs = Math.min(lh * 0.42, (b * 0.8) / em(s));
      return `<path d="M${(w - a) / 2},${y} H${(w + a) / 2} L${(w + b) / 2},${y + lh} H${(w - b) / 2} Z" fill="${BLUE}" fill-opacity="${0.45 + (0.55 * (i + 1)) / n}"/>
        <text x="${w / 2}" y="${y + lh / 2 + fs * 0.35}" font-size="${fs}" font-weight="800" fill="#fff" text-anchor="middle">${s}</text>`;
    }).join(''), SURF);
  },

  // 複利雙曲線：名目終值（虛線）與實質購買力（實線），終點標金額
  compound(w, h, { monthly, rate, inflation, years, label }) {
    const m = rate / 12, pts = [];
    for (let k = 0; k <= years * 12; k++) { const nom = (monthly * ((1 + m) ** k - 1)) / m; pts.push([k, nom, nom / (1 + inflation) ** (k / 12)]); }
    const max = pts.at(-1)[1], end = pts.at(-1), fs = Math.min(w, h) * 0.085;
    const labelW = Math.max(em(label(end[1])), em(label(end[2]))) * fs + fs * 0.5;
    const PW = Math.min(w * 0.88, h * 1.7 + labelW), X0 = (w - PW) / 2, X1 = X0 + PW - labelW, Y0 = h * 0.88, Y1 = h * 0.12;
    const X = (k) => X0 + ((X1 - X0) * k) / (years * 12), Y = (v) => Y0 - ((Y0 - Y1) * v) / max;
    const path = (j) => pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[j]).toFixed(1)}`).join('');
    const sw = Math.max(4, h * 0.012);
    return svg(w, h, `<path d="${path(1)}L${X1},${Y0}L${X0},${Y0}Z" fill="${AMBER}" fill-opacity=".08"/>
      <path d="${path(2)}L${X1},${Y0}L${X0},${Y0}Z" fill="${BLUE}" fill-opacity=".10"/>
      <line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="#c9d2e0" stroke-width="2"/>
      <path d="${path(1)}" fill="none" stroke="${AMBER}" stroke-width="${sw}" stroke-dasharray="${sw * 2.5} ${sw * 1.6}"/>
      <path d="${path(2)}" fill="none" stroke="${BLUE}" stroke-width="${sw}"/>
      <circle cx="${X1}" cy="${Y(end[1])}" r="${sw * 1.8}" fill="${AMBER}"/><circle cx="${X1}" cy="${Y(end[2])}" r="${sw * 1.8}" fill="${BLUE}"/>
      <text x="${X1 + fs * 0.35}" y="${Y(end[1]) + fs * 0.35}" font-size="${fs}" font-weight="800" fill="${AMBER}">${label(end[1])}</text>
      <text x="${X1 + fs * 0.35}" y="${Y(end[2]) + fs * 0.35}" font-size="${fs}" font-weight="800" fill="${BLUE}">${label(end[2])}</text>`, '#ffffff');
  },

  // 一週七天的直條，依當天類型分深淺，柱頂標數值
  week(w, h, { values, types, unit }) {
    const n = values.length, W = Math.min(w * 0.84, h * 1.9), g = (W / n) * 0.22, bw = (W - g * (n - 1)) / n;
    const fs = Math.min(bw * 0.34, h * 0.07), H = h * 0.86 - fs * 1.6, max = Math.max(...values), x0 = (w - W) / 2, yb = h * 0.92;
    const fill = { high: BLUE, low: '#7aa0f0', rest: '#c3d3f7' };
    return svg(w, h, values.map((v, i) => {
      const x = x0 + i * (bw + g), bh = (H * v) / max;
      return `<rect x="${x}" y="${yb - bh}" width="${bw}" height="${bh}" rx="${bw * 0.08}" fill="${fill[types[i]]}"/>
        <text x="${x + bw / 2}" y="${yb - bh - fs * 0.45}" font-size="${fs}" font-weight="800" fill="${INK}" text-anchor="middle">${v}${unit}</text>`;
    }).join(''), SURF);
  },

  // 三個圖示並排：學生（學士帽）、錢（硬幣）、研究（架上的學術海報）。每個畫在 100×100 的格子裡
  studentMoneyResearch(w, h) {
    const cap = `<path d="M22 47V68C22 78 78 78 78 68V47L50 60Z" fill="${NAVY}"/><path d="M50 20L96 41L50 62L4 41Z" fill="${BLUE}"/>
      <path d="M50 41L88 47V70" fill="none" stroke="${AMBER}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="88" cy="75" r="5.5" fill="${AMBER}"/>`;
    const coin = `<circle cx="50" cy="50" r="40" fill="#f59e0b"/><circle cx="50" cy="50" r="31" fill="none" stroke="#fff" stroke-width="3.5"/>
      <text x="50" y="66" text-anchor="middle" font-size="45" font-weight="900" fill="#fff">$</text>`;
    const poster = `<path d="M34 78L26 95M66 78L74 95" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <rect x="12" y="8" width="76" height="72" rx="4" fill="#fff" stroke="${NAVY}" stroke-width="4"/><rect x="20" y="16" width="60" height="11" rx="2" fill="${BLUE}"/>
      <path d="M22 38H44M22 48H44M22 58H44M22 68H37" stroke="#a9bdf0" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M57 71V56M66 71V46M75 71V36" stroke="${BLUE}" stroke-width="7"/>`;
    const s = Math.min(h * 0.6, w * 0.25), gap = s * 0.3, x0 = (w - s * 3 - gap * 2) / 2, y = (h - s) / 2;
    return svg(w, h, [cap, coin, poster].map((g, i) => `<g transform="translate(${x0 + i * (s + gap)} ${y}) scale(${s / 100})">${g}</g>`).join(''), SURF);
  },
  // 關鍵字直排當主視覺
  words(w, h, { words }) {
    const fs = Math.min((h * 0.8) / (words.length * 1.12), (w * 0.8) / Math.max(...words.map(em))), lh = fs * 1.12;
    const x0 = (w - Math.max(...words.map(em)) * fs) / 2, y0 = (h - lh * words.length) / 2 + fs * 0.85;
    return svg(w, h, words.map((t, i) => `<text x="${x0}" y="${y0 + i * lh}" font-size="${fs}" font-weight="900" fill="${i % 2 ? INK : BLUE}">${t}</text>`).join(''), SURF);
  },

  // 檔案樹（深色面板）
  tree(w, h, { root, items }) {
    const ls = [root, ...items.map((s, i) => `${i === items.length - 1 ? '└─' : '├─'} ${s}/`)];
    const longest = Math.max(...ls.map((l) => l.length)), fs = Math.min(h * 0.1, (w * 0.84) / (longest * 0.55));
    const lh = fs * 1.55, x0 = (w - longest * fs * 0.55) / 2, y0 = (h - lh * ls.length) / 2 + fs;
    return svg(w, h, ls.map((l, i) => `<text x="${x0}" y="${y0 + i * lh}" font-family="Consolas, monospace" font-size="${fs}" font-weight="700" fill="${i ? '#e5e7eb' : '#93c5fd'}" xml:space="preserve">${l}</text>`).join(''), '#0f172a');
  },

  // 單字方塊格
  tiles(w, h, { chars }) {
    const cols = 4, rows = Math.ceil(chars.length / cols), g = Math.min(w, h) * 0.035;
    const c = Math.min((w * 0.84 - g * (cols - 1)) / cols, (h * 0.8 - g * (rows - 1)) / rows);
    const x0 = (w - (c * cols + g * (cols - 1))) / 2, y0 = (h - (c * rows + g * (rows - 1))) / 2;
    return svg(w, h, chars.map((ch, i) => { const x = x0 + (i % cols) * (c + g), y = y0 + Math.floor(i / cols) * (c + g);
      return `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="${c * 0.14}" fill="#eef3ff" stroke="#bfd0fb" stroke-width="3"/>
        <text x="${x + c / 2}" y="${y + c * 0.68}" font-size="${c * 0.5}" font-weight="800" fill="${BLUE}" text-anchor="middle">${ch}</text>`; }).join(''), '#ffffff');
  },

  // 三圓文氏圖
  venn(w, h, { sets, center }) {
    const r = Math.min(w * 0.24, h * 0.33), cx = w / 2, cy = h / 2 + r * 0.05;
    const C = [[cx, cy - r * 0.55, BLUE], [cx - r * 0.62, cy + r * 0.45, TEAL], [cx + r * 0.62, cy + r * 0.45, AMBER]];
    const off = [[0, -0.55], [-0.62, 0.4], [0.62, 0.4]];
    let s = C.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="4"/>`).join('');
    s += sets.map(([L, name], i) => {
      const x = C[i][0] + off[i][0] * r * 0.55, y = C[i][1] + off[i][1] * r * 0.7, fs = Math.min(r * 0.22, (r * 0.95) / em(name));
      return `<text x="${x}" y="${y}" font-size="${r * 0.4}" font-weight="900" fill="${C[i][2]}" text-anchor="middle" font-family="Segoe UI, sans-serif">${L}</text>
        <text x="${x}" y="${y + r * 0.26}" font-size="${fs}" font-weight="700" fill="${INK}" text-anchor="middle">${name}</text>`;
    }).join('');
    const cfs = Math.min(r * 0.22, (r * 0.9) / em(center));
    return svg(w, h, s + `<text x="${cx}" y="${cy + cfs * 0.45}" font-size="${cfs}" font-weight="900" fill="${INK}" text-anchor="middle">${center}</text>`, '#ffffff');
  },

  // 三張財報卡＋兩個箭頭（淨利 → 權益；期末現金 → 現金科目）
  statements(w, h, { names }) {
    const g = w * 0.055, cw = (w * 0.92 - 2 * g) / 3, ch = Math.min(h * 0.56, cw * 1.15), x0 = w * 0.04, y0 = (h - ch) / 2;
    const tint = [['#eef3ff', BLUE], ['#fff6e8', AMBER], ['#ecfaf3', GREEN]];
    const fs = Math.min(ch * 0.2, ...names.map((n) => (cw * 0.86) / widest(n)));
    let s = names.map((n, i) => { const x = x0 + i * (cw + g);
      return `<rect x="${x}" y="${y0}" width="${cw}" height="${ch}" rx="12" fill="${tint[i][0]}" stroke="${tint[i][1]}" stroke-width="3"/>
        <rect x="${x + cw * 0.14}" y="${y0 + ch * 0.18}" width="${cw * 0.72}" height="${ch * 0.06}" rx="4" fill="${tint[i][1]}" fill-opacity=".35"/>
        <rect x="${x + cw * 0.14}" y="${y0 + ch * 0.3}" width="${cw * 0.5}" height="${ch * 0.06}" rx="4" fill="${tint[i][1]}" fill-opacity=".35"/>
        ${lines(x + cw / 2, y0 + ch * 0.68, n, fs, `font-weight="800" fill="${INK}" text-anchor="middle"`)}`; }).join('');
    const ay = y0 + ch / 2, aw = Math.max(5, g * 0.09);
    const arrow = (xa, xb) => { const d = xb > xa ? 1 : -1;
      return `<line x1="${xa}" y1="${ay}" x2="${xb - d * aw * 2.2}" y2="${ay}" stroke="${INK}" stroke-width="${aw}"/><path d="M${xb},${ay} l${-d * aw * 3},${-aw * 2.2} v${aw * 4.4}z" fill="${INK}"/>`; };
    return svg(w, h, s + arrow(x0 + cw + g * 0.15, x0 + cw + g * 0.85) + arrow(x0 + 2 * cw + g * 1.85, x0 + 2 * cw + g * 1.15), '#ffffff');
  },

  // 三列對應矩陣（右欄可用 \n 換行，英文較長時用）
  matrix(w, h, { rows }) {
    const n = rows.length, rh = Math.min(h * 0.23, 130), g = rh * 0.25, W = w * 0.9;
    const kfs = Math.min(rh * 0.5, ...rows.map(([k]) => (rh * 2.4) / em(k)));
    const kw = Math.max(rh * 2.2, ...rows.map(([k]) => em(k) * kfs + rh * 0.5));
    const vfs = Math.min(rh * 0.4, ...rows.map(([, v]) => (W - kw - rh * 0.7) / widest(v)), ...rows.map(([, v]) => (rh * 0.8) / (v.split('\n').length * 1.15)));
    const Wr = Math.min(W, kw + rh * 0.7 + Math.max(...rows.map(([, v]) => widest(v))) * vfs + rh * 0.4);
    const x0 = (w - Wr) / 2, y0 = (h - (n * rh + (n - 1) * g)) / 2;
    return svg(w, h, rows.map(([k, v], i) => { const y = y0 + i * (rh + g);
      return `<rect x="${x0}" y="${y}" width="${Wr}" height="${rh}" rx="10" fill="#ffffff" stroke="${LINE}" stroke-width="2"/>
        <rect x="${x0}" y="${y}" width="${kw}" height="${rh}" rx="10" fill="${BLUE}"/>
        <text x="${x0 + kw / 2}" y="${y + rh / 2 + kfs * 0.36}" font-size="${kfs}" font-weight="900" fill="#fff" text-anchor="middle">${k}</text>
        ${lines(x0 + kw + rh * 0.35, y + rh / 2, v, vfs, `font-weight="700" fill="${INK}"`)}`; }).join(''), SURF);
  },
};
