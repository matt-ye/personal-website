// OG 圖的資料：一個專案一筆。slug 要對到 src/data/projects.ts（名稱條的中英文標題從那裡讀）。
//
// - visual：visuals.mjs 裡的畫法；args：畫圖用的真實內容（數字、字樣都要查得到出處，寫在註解）
// - argsEn：圖裡有中文時才填，英文頁改用這組；有填就多輸出 card-en.webp
// - title / titleEn：名稱條要用比 projects.ts 短的名稱時才填
// - 圖的 alt 文字放在 projects.ts 的 image（網站與 og:image:alt 共用），這裡不重複
// - alternates：備選畫法，只在 `--alternates <資料夾>` 時輸出，不進 public/
//
// 新專案：先在 projects.ts 加專案，再在這裡加一筆，跑 `node scripts/og/build.mjs <slug>`。
const PHONES = 'public/images/winter-visit/';

export const ogProjects = [
  {
    // 冬夜來信的實機畫面：2D 名片 → 雪地小徑 → 3D 小屋內部（中英文介面各一組）
    slug: 'winter-visit', visual: 'phones',
    args: { shots: ['winter.png', 'trail.png', 'cabin.png'].map((f) => PHONES + f) },
    argsEn: { shots: ['winter-en.png', 'trail-en.png', 'cabin-en.png'].map((f) => PHONES + f) },
  },
  {
    // telaaurealab.com 產生器實際算圖（Lotus 圖樣、網線改站台藍），`--capture dreamcatcher` 重抓
    slug: 'dreamcatcher', visual: 'image',
    args: { file: 'scripts/og/assets/dreamcatcher.webp', bg: '#ffffff', fit: 1.15 },
  },
  {
    // 固定圖案：13 階實心＋1 階虛線（「再一步」）。13 是製圖當時（2026-12）的筆記篇數，
    // 之後不隨 oneMoreStep.ts 的篇數更新——這是圖案，不是計數器
    slug: 'one-more-step', visual: 'stairs',
    args: { steps: 13 },
  },
  {
    // 行銷專欄第一單元 marketing-foundations「漏斗演進三部曲」的 AIDA；
    // 單元中英文版都寫 Awareness → Interest → Desire → Action，所以不需要英文版
    slug: 'marketing', visual: 'funnel',
    args: { stages: ['Awareness', 'Interest', 'Desire', 'Action'] },
  },
  {
    // W2 通膨「雙雪球賽跑」計算機的預設值：每月 1 萬、年化 6%、通膨 2%、30 年
    // → 名目 1005 萬、實質 555 萬（由公式重算，與頁面一致）。英文金額寫法照 week-02 對照表（NT$1M）
    slug: 'family-investing-course', visual: 'compound',
    args: { monthly: 10000, rate: 0.06, inflation: 0.02, years: 30, label: (v) => `${Math.round(v / 1e4)}萬` },
    argsEn: { monthly: 10000, rate: 0.06, inflation: 0.02, years: 30, label: (v) => `NT$${(v / 1e6).toFixed(2)}M` },
  },
  {
    // 計算機「每日訓練強度與巨量營養素明細」表的碳水欄。2026-12-16 實際操作 /projects/diet-calculator/：
    // 飲食類型選「碳循環飲食（Carb Cycling）」，其餘全用頁面預設值——男性、30 歲、70 kg、170 cm、
    // 目標 65 kg、活動量 1.55、維持體態、蛋白質 1.6 g/kg、預設週排程（高低低休高低休）
    slug: 'diet-calculator', visual: 'week',
    args: { values: [315, 245, 245, 175, 315, 245, 175], types: ['high', 'low', 'low', 'rest', 'high', 'low', 'rest'], unit: 'g' },
  },
  {
    // brain-exposome.mattye.dev「全球地圖」分頁的 PM2.5 地球，轉到亞洲。`--capture exposome` 重抓
    slug: 'dementia-exposome', visual: 'globe',
    args: { file: 'scripts/og/assets/exposome-globe.webp', width: 1168, cx: 585, cy: 462, r: 430 },
  },
  {
    // opengsa.mattye.dev 甘特圖（時間範圍「涵蓋所有已知日期」），2026-12-16 擷取前 40 列中落在近期的 8 列：
    // 長條相對位置與種類照實際畫面（bar 申請期間、base 往年底帶、est 估計區間、end 截止標記），
    // 不畫名稱與日期。`--capture opengsa` 會印出新的資料
    slug: 'opengsa', visual: 'gantt', title: 'OpenGSA 碩博士獎助資訊',
    args: {
      window: [0.64, 0.95], today: 0.936,
      rows: [
        [['est', 0.8614, 0.0243], ['end', 0.8825, 0]],
        [['base', 0.8089, 0.0133], ['bar', 0.8097, 0.0157], ['end', 0.8222, 0]],
        [['bar', 0.7338, 0.1903], ['end', 0.9209, 0]],
        [['bar', 0.7917, 0.0204], ['end', 0.8089, 0]],
        [['base', 0.6742, 0.0532], ['bar', 0.6633, 0.0595], ['end', 0.7197, 0]],
        [['bar', 0.8309, 0.0438], ['end', 0.8716, 0]],
        [['est', 0.7032, 0.0243]],
        [['bar', 0.7807, 0.0478], ['end', 0.8254, 0]],
      ],
    },
    // 備選：網站品牌副標的三個字（頁面原文 "Grant Scholarships Award"）
    alternates: [{ name: 'words', visual: 'words', args: { words: ['Grant', 'Scholarships', 'Award'] } }],
  },
  {
    // src/data/agentSkills.ts 三個 skill 的 slug
    slug: 'agent-skills', visual: 'tree',
    args: { root: 'skills/', items: ['yaeo', 'toutour', 'endnote-to-zotero'] },
  },
  {
    // 硬核簡報連載的 PEOP 模型；英文字樣照 en/hardcore-presentation-00-roadmap
    slug: 'hardcore-presentation', visual: 'venn', title: '硬核簡報的科學',
    args: { sets: [['P', '人'], ['E', '環境'], ['O', '職能']], center: '表現' },
    argsEn: { sets: [['P', 'Person'], ['E', 'Environment'], ['O', 'Occupation']], center: 'Performance' },
  },
  {
    // 投資專欄「三張表，各回答一個問題」：淨利流入資產負債表、期末現金等於現金科目
    slug: 'family-investing', visual: 'statements',
    args: { names: ['損益表', '資產負債表', '現金流量表'] },
    argsEn: { names: ['Income\nStatement', 'Balance\nSheet', 'Cash Flow\nStatement'] },
  },
  {
    // 管理專欄「一張矩陣，看懂全局」；英文照 en/management-3r-01-manifesto 的表格
    slug: 'management-3r', visual: 'matrix', title: '現代管理者的 3R 實踐指南',
    args: { rows: [['天時', '策略與變革'], ['地利', '營運與架構'], ['人和', '組織與文化']] },
    argsEn: { rows: [['Right Time', 'Strategy\nand change'], ['Right Place', 'Operations\nand structure'], ['Right People', 'Organisation\nand culture']] },
  },
];
