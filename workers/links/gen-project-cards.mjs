// node workers/links/gen-project-cards.mjs —— 掃 public/images/projects/*/card.webp，寫出 project-cards.json。
// Worker 碰不到 repo，靠這份清單判斷專案頁有沒有圖卡。新增專案圖卡後重跑；test.mjs 會擋過期的清單。
import { readdirSync, existsSync, writeFileSync } from 'node:fs';
const dir = new URL('../../public/images/projects/', import.meta.url);
const slugs = readdirSync(dir).filter((s) => existsSync(new URL(`${s}/card.webp`, dir))).sort();
writeFileSync(new URL('./project-cards.json', import.meta.url), JSON.stringify(slugs, null, 2) + '\n');
console.log(`${slugs.length} slugs`);
