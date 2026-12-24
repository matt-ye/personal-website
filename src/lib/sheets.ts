/*
 * Sheet 快照的讀取層（build 期執行）。
 *
 * 資料來自 src/data/sheets/*.json，由 scripts/fetch-sheets.mjs 產生、
 * .github/workflows/sync-sheets.yml 每日更新。頁面不再在瀏覽器端 fetch Google——
 * 內容因此進得了 HTML，爬蟲與 LLM 看得到，也不必等外部請求才畫得出畫面。
 *
 * ⚠ 這裡是唯一做「欄名 → 型別」對應的地方。Sheet 的中英欄位命名慣例並不一致
 *   （`_zh`/`_eng`/`_en`/無後綴/純英文欄名混用，見各 map 的註解），所以刻意
 *   逐表寫死對應，而不是用「猜後綴」的通則——通則遇到 `競賽名稱` / `Contest Name`
 *   這種完全不同名的配對就會安靜地取不到值。
 */

import speechesRaw from '../data/sheets/speeches.json';
import organizationsRaw from '../data/sheets/organizations.json';
import siteContentRaw from '../data/sheets/site-content.json';
import coreStrengthsRaw from '../data/sheets/core-strengths.json';
import experienceRolesRaw from '../data/sheets/experience-roles.json';
import personalAwardsRaw from '../data/sheets/personal-awards.json';
import menteesAwardsRaw from '../data/sheets/mentees-awards.json';
import testimonialsRaw from '../data/sheets/testimonials.json';
import publicationsRaw from '../data/sheets/publications.json';
import educationRaw from '../data/sheets/education.json';
import certificationsRaw from '../data/sheets/certifications.json';
import serviceRaw from '../data/sheets/service.json';

type Row = Record<string, string>;

export interface Bilingual {
  zh: string;
  en: string;
}

const bi = (zh?: string, en?: string): Bilingual => ({
  zh: (zh ?? '').trim(),
  en: (en ?? '').trim(),
});

/** 取顯示語言。英文缺值時退回中文——寧可顯示中文，也不要出現空白。 */
export const pick = (b: Bilingual, lang: 'zh' | 'en'): string =>
  lang === 'en' && b.en ? b.en : b.zh;

/** 英文缺值時要標回 `lang="zh-TW"`，讓爬蟲與朗讀器知道這段其實是中文。 */
export const langAttr = (b: Bilingual, lang: 'zh' | 'en'): string =>
  lang === 'en' && b.en ? 'en' : 'zh-TW';

/** Sheet 的 show 欄是字串 'TRUE'/'FALSE'；沒有這欄時視為顯示。 */
const visible = (r: Row) => (r.show ?? 'TRUE').toUpperCase() !== 'FALSE';

const num = (v?: string) => {
  const n = Number((v ?? '').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

/* URL 欄位在 Sheet 裡不保證乾淨——實際資料中有「報名資訊: https://… ⏎ 電子報：https://…」
   這種一格塞多個連結加說明文字的寫法。整格直接當 href 會產生壞連結
   （內容原本在瀏覽器端渲染，連結健檢掃不到，所以這個問題一直被藏著）。
   這裡只取第一個看起來完整的網址，取不到就當作沒有連結。 */
const firstUrl = (v?: string): string => {
  const m = (v ?? '').match(/https?:\/\/[^\s"'<>]+/);
  return m ? m[0] : '';
};

/** Sheet 的日期是 2020/9/7 這種格式，Date 建構子對它的解讀跨平台不一致，所以自己拆。 */
const toDate = (raw?: string): Date | null => {
  const m = (raw ?? '').match(/(\d{4})\/(\d{1,2})\/(\d{1,2})/);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
};

/* ── 單位字典（organizations） ─────────────────────────────────────
 *
 * 演講表只填單位的中文名，英文名／官網／類型都從這裡查。
 * 這樣同一個單位的資料只有一份，不會像以前那樣同一個機構在不同列有三種英文名。
 */

export interface Organization {
  name: string;
  nameEn: string;
  url: string;
  type: string;
  abbr: string;
}

/* 比對用的正規化：臺/台 異體字、空白、結尾括號縮寫都會造成對不上，
   但它們指的是同一個機構。 */
const normOrgKey = (s: string) =>
  (s ?? '')
    .trim()
    .replace(/臺/g, '台')
    .replace(/\s+/g, '')
    .replace(/[（(].*?[)）]\s*$/, '');

const ORG_INDEX: Map<string, Organization> = (() => {
  const idx = new Map<string, Organization>();
  for (const r of organizationsRaw as Row[]) {
    const name = (r['單位名稱'] ?? '').trim();
    if (!name) continue;
    const org: Organization = {
      name,
      nameEn: (r['單位名稱_eng'] ?? '').trim(),
      url: (r['官網URL'] ?? '').trim(),
      type: (r['類型'] ?? '').trim(),
      abbr: (r['簡稱'] ?? '').trim(),
    };
    idx.set(normOrgKey(name), org);
    /* 別名讓演講表保留歷史寫法也能對上——那 179 列不必因為字典改名而全部重打 */
    for (const alias of (r['別名'] ?? '').split('｜')) {
      const a = alias.trim();
      if (a) idx.set(normOrgKey(a), org);
    }
  }
  return idx;
})();

/** 查單位。查不到回 null——呼叫端要能接受「這個單位還沒進字典」，
 *  不然每新增一場演講都得先維護字典才 build 得起來。 */
export const findOrg = (name: string): Organization | null =>
  ORG_INDEX.get(normOrgKey(name)) ?? null;

/** 單位的顯示資訊：字典查得到就用字典的，查不到至少還有原始名稱可顯示 */
export interface OrgRef {
  name: string;      // 顯示用的中文名（字典優先，維持全站一致）
  nameEn: string;
  url: string;       // 空字串代表不做成連結
  type: string;
  abbr: string;
  matched: boolean;  // 是否對到字典，供 build 期回報用
}

export function orgRef(rawName: string, fallbackEn = ''): OrgRef | null {
  const raw = (rawName ?? '').trim();
  if (!raw || raw === '-') return null;
  const hit = findOrg(raw);
  return hit
    ? { name: hit.name, nameEn: hit.nameEn, url: hit.url, type: hit.type, abbr: hit.abbr, matched: true }
    : { name: raw, nameEn: fallbackEn, url: '', type: '', abbr: '', matched: false };
}

/** build 期用：列出演講表裡還沒進字典的單位，方便逐步補完 */
export function unmatchedOrgs(names: string[]): string[] {
  const miss = new Set<string>();
  for (const n of names) {
    const t = (n ?? '').trim();
    if (t && t !== '-' && !findOrg(t)) miss.add(t);
  }
  return [...miss];
}

export const allOrganizations = (): Organization[] =>
  [...new Set(ORG_INDEX.values())].sort((a, b) => a.name.localeCompare(b.name, 'zh-TW'));

/* ── 演講紀錄（index 的統計與 speeches 的列表共用同一份） ───────────── */

export interface Speech {
  date: string;
  dateObj: Date | null;
  year: number;
  /* 單位資訊全部來自 organizations 字典（英文名／官網／類型都在那裡），
     演講表只填中文名。查不到的單位 url 為空字串，顯示成純文字。 */
  host: OrgRef | null;
  coHost1: OrgRef | null;
  coHost2: OrgRef | null;
  topic: Bilingual;        // 主題 / 主題_eng
  eventType: string;       // 場次類型
  mode: string;            // 形式（線上／實體）
  language: string;
  audienceEdu: string;     // 聽眾教育程度
  attendees: number;       // 人數
  hours: number;
  youtubeUrl: string;      // 影片URL
  otherUrl: string;        // 報導URL
}

export function getSpeeches(): Speech[] {
  return (speechesRaw as Row[])
    .filter((r) => r['日期'] && r['主辦單位'])
    .map((r) => {
      const d = toDate(r['日期']);
      return {
        date: r['日期'] ?? '',
        dateObj: d,
        year: d ? d.getFullYear() : 0,
        host: orgRef(r['主辦單位']),
        coHost1: orgRef(r['協辦單位_1']),
        coHost2: orgRef(r['協辦單位_2']),
        topic: bi(r['主題'], r['主題_eng']),
        eventType: r['場次類型'] ?? '',
        mode: r['形式'] ?? '',
        language: r['語言'] ?? '',
        audienceEdu: r['聽眾教育程度'] ?? '',
        attendees: num(r['人數']),
        hours: num(r['小時']),
        youtubeUrl: firstUrl(r['影片URL']),
        otherUrl: firstUrl(r['報導URL']),
      };
    })
    .sort((a, b) => (b.dateObj?.getTime() ?? 0) - (a.dateObj?.getTime() ?? 0));
}

/** 演講表裡出現、但字典查不到的單位名稱（build 期印出來提醒逐步補完） */
export function speechesUnmatchedOrgs(): string[] {
  return unmatchedOrgs(
    (speechesRaw as Row[]).flatMap((r) => [r['主辦單位'], r['協辦單位_1'], r['協辦單位_2']])
  );
}

/* ── 首頁文案（key-value 表） ──────────────────────────────────────── */

export function getSiteContent(): Record<string, Bilingual> {
  const out: Record<string, Bilingual> = {};
  for (const r of siteContentRaw as Row[]) {
    if (r.key) out[r.key] = bi(r.value, r.value_eng);
  }
  return out;
}

/* ── 核心優勢 ─────────────────────────────────────────────────────── */

export interface CoreStrength {
  order: number;
  icon: string;
  title: Bilingual;        // title / title_eng
  description: Bilingual;
}

export function getCoreStrengths(): CoreStrength[] {
  return (coreStrengthsRaw as Row[])
    .filter(visible)
    .map((r) => ({
      order: num(r['排序']),
      icon: r.icon ?? '',
      title: bi(r.title, r.title_eng),
      description: bi(r.description, r.description_eng),
    }))
    .sort((a, b) => a.order - b.order);
}

/* ── 經歷與角色 ───────────────────────────────────────────────────── */

export interface ExperienceRole {
  order: number;
  icon: string;
  org: Bilingual;          // ⚠ org_zh / org_en（這張表用 _en 不是 _eng）
  title: Bilingual;        // title / title_eng
  description: Bilingual;
  period: string;
}

export function getExperienceRoles(): ExperienceRole[] {
  return (experienceRolesRaw as Row[])
    .filter(visible)
    .map((r) => ({
      order: num(r['排序']),
      icon: r.icon ?? '',
      org: bi(r.org_zh, r.org_en),
      title: bi(r.title, r.title_eng),
      description: bi(r.description, r.description_eng),
      period: r.period ?? '',
    }))
    .sort((a, b) => a.order - b.order);
}

/* ── 個人獎項 ─────────────────────────────────────────────────────── */

export interface PersonalAward {
  year: string;
  contest: Bilingual;      // 競賽名稱_zh / 競賽名稱_eng
  award: Bilingual;
  host: Bilingual;
  link: string;
  note: Bilingual;
  icon: string;
  id: string;
}

export function getPersonalAwards(): PersonalAward[] {
  return (personalAwardsRaw as Row[])
    .filter(visible)
    .map((r) => ({
      year: r['年份'] ?? '',
      contest: bi(r['競賽名稱_zh'], r['競賽名稱_eng']),
      award: bi(r['獎項_zh'], r['獎項_eng']),
      host: bi(r['主辦單位_zh'], r['主辦單位_eng']),
      link: firstUrl(r['連結']),
      note: bi(r['說明_zh'], r['說明_eng']),
      icon: r.icon ?? '',
      id: r.ID ?? '',
    }))
    .sort((a, b) => b.year.localeCompare(a.year));
}

/* ── 培訓戰績 ─────────────────────────────────────────────────────── */

export interface MenteeAward {
  year: string;
  contest: Bilingual;      // ⚠ 競賽名稱 / Contest Name（英文欄是獨立欄名，不是後綴）
  contestAbbr: string;
  team: string;
  award: string;
  prize: string;
  teamCount: string;
  urls: string;
  newsLink: string;
  highlight: Bilingual;    // ⚠ 訓練內容亮點_zh / 訓練內容亮點_en（這裡又是 _en）
}

export function getMenteesAwards(): MenteeAward[] {
  return (menteesAwardsRaw as Row[])
    .filter((r) => r['年分'] || r['競賽名稱'])
    .map((r) => ({
      year: r['年分'] ?? '',
      contest: bi(r['競賽名稱'], r['Contest Name']),
      contestAbbr: r['Contest Abbreviation'] ?? '',
      team: r['Mentee/Team Name'] ?? '',
      award: r['獎項'] ?? '',
      prize: r['獎金 (NTD)'] ?? '',
      teamCount: r['組數'] ?? '',
      urls: r['URLs'] ?? '',
      newsLink: r['報導連結'] ?? '',
      highlight: bi(r['訓練內容亮點_zh'], r['訓練內容亮點_en']),
    }))
    .sort((a, b) => b.year.localeCompare(a.year));
}

/* ── 學員回饋 ─────────────────────────────────────────────────────── */

export interface Testimonial {
  order: number;
  team: string;
  quote: Bilingual;        // quote / quote_eng
  context: Bilingual;
}

export function getTestimonials(): Testimonial[] {
  return (testimonialsRaw as Row[])
    .filter(visible)
    .filter((r) => r.quote)
    .map((r) => ({
      order: num(r['排序']),
      team: r['Mentee/Team Name'] ?? '',
      quote: bi(r.quote, r.quote_eng),
      context: bi(r.context, r.context_eng),
    }))
    .sort((a, b) => a.order - b.order);
}

/* ── CV 四張表：著作、學歷、證照、服務 ─────────────────────────────
 *
 * 這四張的欄名都是英文、`*_eng` 後綴一致，show 欄要明確寫 TRUE 才顯示
 * （範例列預設 FALSE，空白也不該意外上線）。
 *
 * ⚠ 表頭檢查是第二道防線：gviz 分頁名打錯會回 200 加第一個分頁（演講表）。
 *   fetch-sheets.mjs 已經會擋，但快照若被手動改壞，這裡讓 build 直接失敗，
 *   而不是在關於頁默默顯示一堆空白的「著作」。
 */

const shown = (r: Row) => (r.show ?? '').trim().toUpperCase() === 'TRUE';

function requireColumns(name: string, rows: Row[], cols: string[]): Row[] {
  const missing = rows.length ? cols.filter((c) => !(c in rows[0])) : cols;
  if (missing.length) {
    throw new Error(`[sheets] ${name}.json 表頭不符，缺少：${missing.join(', ')}（分頁名打錯？重跑 scripts/fetch-sheets.mjs）`);
  }
  return rows;
}

function oneOf<T extends string>(name: string, value: string, allowed: readonly T[]): T {
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`[sheets] ${name} 的值「${value}」不在 ${allowed.join('/')} 之內`);
  }
  return value as T;
}

/** 2019-09 → 2019.09；2023-05-20 → 2023.05.20（與 experience_roles 的 period 寫法一致） */
const fmtDate = (v: string) => v.trim().replace(/-/g, '.');

/** 起訖。end 空白＝至今；但 start 精確到日、end 空白的是單日活動（司儀、工作坊），只顯示那一天。 */
export function period(start: string, end: string): Bilingual {
  const s = start.trim(), e = end.trim();
  if (!s) return bi(fmtDate(e), fmtDate(e));
  if (e) return bi(`${fmtDate(s)} – ${fmtDate(e)}`, `${fmtDate(s)} – ${fmtDate(e)}`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return bi(fmtDate(s), fmtDate(s));
  return bi(`${fmtDate(s)} – 至今`, `${fmtDate(s)} – present`);
}

const yearOf = (v: string) => (v.match(/\d{4}/) ?? [''])[0];

/* 著作 */
export const PUB_TYPES = ['journal', 'conference'] as const;
export const PUB_STATUSES = ['published', 'accepted', 'in press', 'under review'] as const;

export interface Publication {
  id: string;
  type: (typeof PUB_TYPES)[number];
  year: number;
  month: number;            // 0 = 未填
  authors: string;
  title: string;
  venue: string;
  volume: string;
  issue: string;
  pages: string;
  location: string;
  presentation: string;     // oral | poster | ''
  status: (typeof PUB_STATUSES)[number];
  doi: string;
  url: string;
  award: PersonalAward | null;
  lang: 'zh' | 'en';
  firstAuthor: boolean;
}

const SELF = /Ye CW|葉淨維/;

export function getPublications(): Publication[] {
  const rows = requireColumns('publications', publicationsRaw as Row[], [
    'id', 'type', 'year', 'month', 'authors', 'title', 'venue', 'volume', 'issue', 'pages',
    'location', 'presentation', 'status', 'doi', 'url', 'award_id', 'lang', 'show',
  ]);
  const awards = new Map(getPersonalAwards().map((a) => [a.id, a]));
  return rows
    .filter(shown)
    .map((r) => {
      const awardId = (r.award_id ?? '').trim();
      const award = awardId ? awards.get(awardId) ?? null : null;
      if (awardId && !award) console.warn(`[sheets] publications ${r.id} 的 award_id=${awardId} 在 personal_awards 找不到（或該筆 show=FALSE）`);
      const authors = (r.authors ?? '').trim();
      return {
        id: r.id ?? '',
        type: oneOf(`publications ${r.id} type`, (r.type ?? '').trim(), PUB_TYPES),
        year: num(r.year),
        month: num(r.month),
        authors,
        title: (r.title ?? '').trim(),
        venue: (r.venue ?? '').trim(),
        volume: (r.volume ?? '').trim(),
        issue: (r.issue ?? '').trim(),
        pages: (r.pages ?? '').trim(),
        location: (r.location ?? '').trim(),
        presentation: (r.presentation ?? '').trim().toLowerCase(),
        status: oneOf(`publications ${r.id} status`, (r.status ?? '').trim().toLowerCase() || 'published', PUB_STATUSES),
        doi: (r.doi ?? '').trim(),
        url: firstUrl(r.url),
        award,
        lang: (r.lang ?? '').trim() === 'zh' ? 'zh' : 'en',
        firstAuthor: authors.search(SELF) === 0,
      } as Publication;
    })
    .sort((a, b) => b.year - a.year || b.month - a.month);
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 作者字串原樣輸出，只把本人名字加粗。先轉義再加 <strong>，給 set:html 用。 */
export const authorsHtml = (authors: string) =>
  escapeHtml(authors).replace(new RegExp(SELF.source, 'g'), '<strong>$&</strong>');

/* 學歷 */
export interface Education {
  order: number;
  degree: Bilingual;
  school: Bilingual;
  dept: Bilingual;
  start: string;
  period: Bilingual;
  advisor: Bilingual;
  thesis: Bilingual;
  note: Bilingual;
}

export function getEducation(): Education[] {
  const rows = requireColumns('education', educationRaw as Row[], [
    'order', 'degree', 'degree_eng', 'school', 'school_eng', 'dept', 'dept_eng', 'start', 'end',
    'advisor', 'advisor_eng', 'thesis', 'thesis_eng', 'note', 'note_eng', 'show',
  ]);
  return rows
    .filter(shown)
    .map((r) => ({
      order: num(r.order),
      degree: bi(r.degree, r.degree_eng),
      school: bi(r.school, r.school_eng),
      dept: bi(r.dept, r.dept_eng),
      start: yearOf(r.start ?? ''),
      period: period(r.start ?? '', r.end ?? ''),
      advisor: bi(r.advisor, r.advisor_eng),
      thesis: bi(r.thesis, r.thesis_eng),
      note: bi(r.note, r.note_eng),
    }))
    .sort((a, b) => a.order - b.order);
}

/* 證照與認證 */
export const CERT_CATEGORIES = ['license', 'teaching', 'ai', 'programming', 'other'] as const;

export interface Certification {
  order: number;
  category: (typeof CERT_CATEGORIES)[number];
  name: Bilingual;
  issuer: Bilingual;
  date: string;             // 已格式化（2023.05.20）
  year: string;
  expires: string;
  url: string;
  note: Bilingual;
}

export function getCertifications(): Certification[] {
  const rows = requireColumns('certifications', certificationsRaw as Row[], [
    'order', 'category', 'name', 'name_eng', 'issuer', 'issuer_eng', 'date', 'expires', 'url',
    'note', 'note_eng', 'show',
  ]);
  return rows
    .filter(shown)
    .map((r) => ({
      order: num(r.order),
      category: oneOf(`certifications ${r.order} category`, (r.category ?? '').trim(), CERT_CATEGORIES),
      name: bi(r.name, r.name_eng),
      issuer: bi(r.issuer, r.issuer_eng),
      date: fmtDate(r.date ?? ''),
      year: yearOf(r.date ?? ''),
      expires: fmtDate(r.expires ?? ''),
      url: firstUrl(r.url),
      note: bi(r.note, r.note_eng),
    }))
    .sort((a, b) => a.order - b.order);
}

/* 學術與專業服務 */
export const SERVICE_CATEGORIES = ['campus', 'professional', 'mc'] as const;

export interface Service {
  order: number;
  category: (typeof SERVICE_CATEGORIES)[number];
  org: Bilingual;
  title: Bilingual;
  start: string;
  period: Bilingual;
  note: Bilingual;
}

export function getService(): Service[] {
  const rows = requireColumns('service', serviceRaw as Row[], [
    'order', 'category', 'org', 'org_eng', 'title', 'title_eng', 'start', 'end', 'note', 'note_eng', 'show',
  ]);
  return rows
    .filter(shown)
    .map((r) => ({
      order: num(r.order),
      category: oneOf(`service ${r.order} category`, (r.category ?? '').trim(), SERVICE_CATEGORIES),
      org: bi(r.org, r.org_eng),
      title: bi(r.title, r.title_eng),
      start: yearOf(r.start ?? ''),
      period: period(r.start ?? '', r.end ?? ''),
      note: bi(r.note, r.note_eng),
    }))
    .sort((a, b) => a.order - b.order);
}
