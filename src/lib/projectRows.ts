/*
 * /projects/ 與 /templates/projects/ 共用的資料組裝：把 data/projects.ts 的兩份清單
 * 轉成 ProjectsBody 要的 ProjectRow，並從各專案的內容清單算出「規模」與「最近更新」。
 * 清單只有 projects.ts 一份；這裡只做轉換與計算，不另存專案。
 */
import { projects, moreProjects, projectKinds } from '../data/projects';
import { oneMoreStep } from '../data/oneMoreStep';
import { marketingUnits } from '../data/marketing';
import { familyInvestingCourseUnits } from '../data/familyInvestingCourse';
import { agentSkills } from '../data/agentSkills';
import { getPostsByLocale } from './writing';
import { localeHref } from './i18n';
import type { ProjectKind as KindOption, ProjectRow } from '../components/page-templates/ProjectsBody.astro';

const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1);
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** 站內網址走 localeHref（英文頁指向 /en/），查詢字串原樣保留 */
function href(url: string, internal: boolean | undefined, locale: string | undefined) {
  if (!internal) return url;
  const [path, query] = url.split('?');
  return localeHref(path, locale) + (query ? `?${query}` : '');
}

export async function getProjectRows(locale: string | undefined): Promise<{ kinds: KindOption[]; rows: ProjectRow[] }> {
  const en = locale === 'en';
  const unit = (n: number, zh: string, enOne: string, enMany = `${enOne}s`) =>
    en ? `${n} ${n === 1 ? enOne : enMany}` : `${n} ${zh}`;

  // 從內容清單算得出來的規模與最近更新。marketing.ts 的 date 是倒推的週次節奏，不是實際更新日，不拿來用
  const computed: Record<string, Pick<ProjectRow, 'scale' | 'updated'>> = {
    'winter-visit': { updated: oneMoreStep.find((d) => d.slug === 'winter-visit')?.date },
    'one-more-step': { scale: unit(oneMoreStep.length, '篇', 'note'), updated: latest(oneMoreStep.map((d) => d.date)) },
    marketing: { scale: unit(marketingUnits.length, '個單元', 'unit') },
    'family-investing-course': {
      scale: en ? `${familyInvestingCourseUnits.length} / 52 weeks` : `${familyInvestingCourseUnits.length} / 52 週`,
      updated: latest(familyInvestingCourseUnits.map((u) => u.published)),
    },
    'agent-skills': { scale: unit(agentSkills.length, '個 skill', 'skill') },
  };

  const rows: ProjectRow[] = [];
  for (const p of [...projects, ...moreProjects]) {
    let extra = computed[p.slug] ?? {};
    if (p.series) {
      const posts = await getPostsByLocale(locale, (d) => d.series === p.series);
      extra = { scale: unit(posts.length, '篇', 'post'), updated: latest(posts.map((x) => iso(x.data.pubDate))) };
    }
    rows.push({
      id: p.slug,
      title: en ? p.titleEn : p.title,
      href: href(p.url, p.internal, locale),
      external: !p.internal,
      desc: en ? p.descriptionEn : p.description,
      kind: p.kind,
      status: p.status === 'live' ? undefined : p.status,
      scale: extra.scale,
      updated: p.updated ?? extra.updated,
      img: { src: en ? p.image.srcEn : p.image.src, alt: en ? p.image.altEn : p.image.alt },
    });
  }

  return { kinds: projectKinds.map((k) => ({ id: k.id, label: en ? k.labelEn : k.label })), rows };
}
