/*
 * 手刻頁 JSON-LD 的英文化。原本寫在 StaticPageLayout 裡；紀念頁改走 TemplateShell 之後
 * 也要用同一套規則，所以抽出來共用——兩份實作遲早會各說各話。
 *
 * 不手改、不重組，程式覆寫固定鍵後再序列化；解析失敗讓建置失敗。
 * 英文頁的 JSON-LD 若宣稱自己是中文頁的網址，等於告訴 Google「這兩個網址是同一個東西」。
 */
import type { StaticPageMeta } from '../data/staticPageMeta';

export function localizeJsonLd(raw: string, meta: StaticPageMeta, enHref: string): string {
  let node: Record<string, unknown>;
  try {
    node = JSON.parse(raw);
  } catch (e) {
    throw new Error(`${meta.key} 的 JSON-LD 無法解析，無法產生英文版：${(e as Error).message}`);
  }
  if (node.url) node.url = enHref;
  if (node.mainEntityOfPage) node.mainEntityOfPage = enHref;
  if (node.inLanguage) node.inLanguage = 'en';
  if (node.headline && meta.ogTitleEn) node.headline = meta.ogTitleEn;
  /* WebPage 用 name 承載標題，Article 用 headline——兩個都要換，
     不然紀念頁那種 WebPage 節點會留著中文標題。 */
  if (node['@type'] === 'WebPage' && node.name && meta.ogTitleEn) node.name = meta.ogTitleEn;
  if (node.description && meta.ogDescriptionEn) node.description = meta.ogDescriptionEn;

  /* 推導不出來的字串值逐條換（jobTitle、系列名之類），走整棵樹。
     人名不在這裡——那是 schema 的 name／alternateName 本來的用途。 */
  if (meta.jsonLdEn) {
    const swap = (v: unknown): unknown => {
      if (typeof v === 'string') return meta.jsonLdEn![v] ?? v;
      if (Array.isArray(v)) return v.map(swap);
      if (v && typeof v === 'object') {
        return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, swap(x)]));
      }
      return v;
    };
    node = swap(node) as Record<string, unknown>;
  }
  return JSON.stringify(node, null, 2);
}
