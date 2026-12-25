/*
 * public/ 手刻頁的 head metadata——單一事實來源。
 *
 * 由 scripts/extract-static-pages.mjs 萃取。key 是把路徑的 / 換成 __，
 * 用來對應 src/data/static-pages/<key>.html 的內容片段。
 *
 * jsonLd 保留原始字串陣列：各頁的結構不同（Article／+CreativeWorkSeries／
 * +Person／WebPage），重組的風險大於收益。
 */
export interface StaticPageMeta {
  key: string;
  route: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  /* 英文版 meta。有填才會產出 /en/ 網址——StaticPageLayout 與 [...lang] 路由
     都讀這四個欄位判斷「這頁準備好了沒」，不另外維護一份清單。
     沒填的頁就單純沒有英文網址，也不輸出 hreflang（同 MIGRATED_PATHS 的判準）。 */
  titleEn?: string;
  descriptionEn?: string;
  ogTitleEn?: string;
  ogDescriptionEn?: string;
  ogType: string;
  ogImage: string;
  canonical: string;
  /** 覆寫用。不填就由路由推導（/en/ → en_US，其餘 → zh_TW），見 StaticPageLayout。 */
  ogLocale?: string;
  ogImageAlt?: string;
  ogImageAltEn?: string;
  twitterSite?: string;
  twitterCreator?: string;
  themeColor?: string;
  /**
   * 這頁自己需要的外部資源（字型等）。
   *
   * ⚠ 這個欄位是補上遷移時的缺口：手刻頁的 <head> 被 staticPageMeta 取代之後，
   *   原本寫在那裡的字型連結整批消失。症狀不是頁面壞掉，而是圖示變成
   *   ligature 文字（arrow_back、dark_mode）、字體退回系統字——
   *   畫面「看起來只是有點怪」，所以三個月沒有人發現。
   */
  headLinks?: { rel: string; href: string; crossorigin?: boolean }[];
  articlePublishedTime?: string;
  /** <html> 上的 data-* 屬性（各頁自己的主題／語言機制） */
  htmlAttrs?: Record<string, string>;
  jsonLd?: string[];
  /**
   * 英文路由要換掉的 JSON-LD 字串值，「中文原字 → English」。
   *
   * StaticPageLayout 的 localizeJsonLd 已經自動處理 url／inLanguage／
   * headline／description／name——那幾個能從既有的英文 meta 推導。
   * 推導不出來的（jobTitle、系列名之類）放這裡，逐條指定。
   *
   * ⚠ 人名不放這裡。schema.org 的 name／alternateName 本來就用來承載
   *   另一種語言的名字，那不是漏譯。
   */
  jsonLdEn?: Record<string, string>;
  /**
   * 套用站台版型（#342）。有填的頁改走 TemplateShell：站台頁首頁尾、麵包屑、延伸閱讀，
   * 片段自己的頂欄與頁尾拿掉、樣式收進容器。沒填的頁照舊走 StaticPageLayout。
   */
  template?: 'event' | 'evidence' | 'course';
  /** template: 'course' 的頁：側邊目錄，id 對應片段裡的錨點 */
  toc?: { id: string; label: string; labelEn: string }[];
  /** template: 'evidence' 的頁：頁籤（id 同片段裡的 <!--pt:id--> 區段）與有哪些固定區段 */
  evidence?: {
    tabs: { id: string; label: string; labelEn: string }[];
    parts: ('conclusion' | 'method' | 'sources')[];
  };
}

export const staticPageMeta: StaticPageMeta[] = [
  {
    "key": "projects__one-more-step__futures-thinking-yc",
    "template": "event",
    "route": "/projects/one-more-step/futures-thinking-yc/",
    "title": "AI 時代的前瞻設計思考：從未來錐、未來輪到 YC 創業選題 · One More Step",
    "description": "2026-12-06 Speculative Futures × IxDF 工作坊實作心得與通用模板：未來錐、三維互動情境矩陣、未來輪慢想、長照專稅原型與 YC 選題橋接。",
    "ogTitle": "AI 時代的前瞻設計思考：從未來錐、未來輪到 YC 創業選題",
    "ogDescription": "當 UI 與軟體開發變得極度容易，如何用未來錐、三維情境矩陣、未來輪與 What if 黃金圈畫布，對接 Paul Graham「Live in the future, then build what's missing」。附通用模板與互動矩陣。",
    "titleEn": "Futures Thinking & YC Startup Ideas | One More Step",
    "descriptionEn": "Notes and reusable templates from the 2026-12-06 Speculative Futures Taipei × IxDF workshop: Futures Cone, 3-axis 2×2 matrix, Futures Wheel, and YC ideas.",
    "ogTitleEn": "Futures Thinking in the AI Era: From Futures Cone to YC Startup Ideas",
    "ogDescriptionEn": "When building UI becomes effortless, use the Futures Cone, 3-axis scenario matrix, Futures Wheel, and Golden Circle canvas to live in the future and build what's missing.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "ogImageAlt": "葉淨維 Matt Ye — One More Step 系列文章預覽圖",
    "ogImageAltEn": "Ching-Wei (Matt) Ye — One More Step article preview",
    "canonical": "https://mattye.dev/projects/one-more-step/futures-thinking-yc/",
    "ogLocale": "zh_TW",
    "twitterSite": "@MattChingWeiYe",
    "twitterCreator": "@MattChingWeiYe",
    "articlePublishedTime": "2026-12-07T00:00:00+08:00",
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"AI 時代的前瞻設計思考：從未來錐、未來輪到 YC 創業選題\",\n    \"description\": \"當 UI 與軟體開發變得極度容易，如何用未來錐、三維情境矩陣、未來輪與 What if 黃金圈畫布，對接 Paul Graham「Live in the future, then build what's missing」。附通用模板與互動矩陣。\",\n    \"url\": \"https://mattye.dev/projects/one-more-step/futures-thinking-yc/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/futures-thinking-yc/\",\n    \"datePublished\": \"2026-12-07\",\n    \"dateModified\": \"2026-12-13\"\n  }"
    ]
  },
  {
    "key": "projects__marketing__faceless-pipeline",
    "template": "course",
    "toc": [
      {"id":"overview","label":"單元總覽","labelEn":"Overview"},
      {"id":"topic-types","label":"五種 Faceless 類型","labelEn":"5 Faceless Types"},
      {"id":"topic-tts","label":"AI 語音（中文選型）","labelEn":"AI Voice (Chinese)"},
      {"id":"topic-visuals","label":"畫面來源","labelEn":"Visual Sources"},
      {"id":"topic-automation","label":"n8n 自動化管線","labelEn":"n8n Automation"},
      {"id":"topic-policy","label":"平台 AI 政策紅線","labelEn":"AI Policy Red Lines"},
      {"id":"topic-process","label":"手作 Process Video","labelEn":"Process Video"},
      {"id":"topic-cases","label":"成功案例","labelEn":"Success Cases"},
      {"id":"topic-budget","label":"免費/低成本方案","labelEn":"Budget Stack"},
      {"id":"topic-blueprint","label":"自動化工程藍圖","labelEn":"Automation Blueprint"},
      {"id":"practice","label":"實作練習","labelEn":"Practice"}
    ],
    "route": "/projects/marketing/faceless-pipeline/",
    "title": "不露臉短影音 Pipeline — Faceless Video | Marketing Column · Matt Ye",
    "description": "Faceless 頻道類型、中文 TTS 選型、n8n 自動化管線、YouTube/TikTok 的 AI 內容政策紅線，與手作 process video 實戰。",
    "ogTitle": "不露臉短影音 Pipeline — Faceless Video Pipeline",
    "ogDescription": "AI 工具鏈、自動化、平台政策紅線與手作 process video。中英雙語學習單元 W11-12。",
    "jsonLdEn": {"行銷專欄 Marketing Column":"Marketing Column"},
    "titleEn": "The Faceless Video Pipeline | Marketing Column · Matt Ye",
    "descriptionEn": "Faceless channel formats, Mandarin TTS selection, n8n automation pipelines, the AI-content policy lines on YouTube and TikTok, and hands-on process video.",
    "ogTitleEn": "The Faceless Video Pipeline",
    "ogDescriptionEn": "AI toolchains, automation, platform policy lines, and hands-on process video. Bilingual learning unit W11-12.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/marketing/faceless-pipeline/",
    "ogLocale": "zh_TW",
    "htmlAttrs": {
      "data-theme": "light",
      "data-lang": "zh"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"不露臉短影音 Pipeline — Faceless Video Pipeline\",\n    \"description\": \"AI 工具鏈、自動化、平台政策紅線與手作 process video。中英雙語學習單元 W11-12。\",\n    \"url\": \"https://mattye.dev/projects/marketing/faceless-pipeline/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/marketing/faceless-pipeline/\",\n    \"isPartOf\": {\n      \"@type\": \"CreativeWorkSeries\",\n      \"name\": \"行銷專欄 Marketing Column\",\n      \"url\": \"https://mattye.dev/projects/marketing/\"\n    }\n  }"
    ]
  },
  {
    "key": "projects__marketing__seo-aeo-geo",
    "template": "course",
    "toc": [
      {
        "id": "overview",
        "label": "單元總覽",
        "labelEn": "Overview"
      },
      {
        "id": "topic-basics",
        "label": "爬取與索引",
        "labelEn": "Crawl & Index"
      },
      {
        "id": "topic-keywords",
        "label": "關鍵字與意圖",
        "labelEn": "Keywords & Intent"
      },
      {
        "id": "topic-onpage",
        "label": "頁面優化",
        "labelEn": "On-Page"
      },
      {
        "id": "topic-aeo",
        "label": "AEO",
        "labelEn": "AEO"
      },
      {
        "id": "topic-geo",
        "label": "GEO 研究",
        "labelEn": "GEO Research"
      },
      {
        "id": "topic-crawlers",
        "label": "AI 爬蟲",
        "labelEn": "AI Crawlers"
      },
      {
        "id": "topic-measure",
        "label": "量測與健檢",
        "labelEn": "Measure & Audit"
      },
      {
        "id": "practice",
        "label": "實作練習",
        "labelEn": "Practice"
      }
    ],
    "route": "/projects/marketing/seo-aeo-geo/",
    "title": "SEO 到 AEO/GEO — Search and AI Visibility | Marketing Column · Matt Ye",
    "description": "爬取與索引、搜尋意圖、頁面優化、AEO 與 GEO 的研究證據、AI 爬蟲控制與量測，附三週實作練習。",
    "ogTitle": "SEO 到 AEO/GEO：讓搜尋與 AI 找得到你",
    "ogDescription": "依官方文件與研究整理的三週學習單元。中英雙語 W13-15。",
    "jsonLdEn": {
      "行銷專欄 Marketing Column": "Marketing Column"
    },
    "titleEn": "From SEO to AEO/GEO | Marketing Column · Matt Ye",
    "descriptionEn": "Crawling and indexing, search intent, on-page work, AEO and GEO evidence, AI crawler controls and measurement, with three weeks of practice.",
    "ogTitleEn": "From SEO to AEO/GEO: Get Found by Search and AI",
    "ogDescriptionEn": "A three-week unit built on official docs and research. Bilingual, W13-15.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/marketing/seo-aeo-geo/",
    "ogLocale": "zh_TW",
    "htmlAttrs": {
        "data-theme": "light",
        "data-lang": "zh"
      },
    "jsonLd": [
      "{\n  \"@context\": \"https://schema.org\",\n  \"@type\": \"Article\",\n  \"headline\": \"SEO 到 AEO/GEO：讓搜尋與 AI 找得到你\",\n  \"description\": \"依官方文件與研究整理的三週學習單元。中英雙語 W13-15。\",\n  \"url\": \"https://mattye.dev/projects/marketing/seo-aeo-geo/\",\n  \"inLanguage\": \"zh-TW\",\n  \"image\": \"https://mattye.dev/og-logo.png\",\n  \"datePublished\": \"2026-12-25\",\n  \"author\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"publisher\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"mainEntityOfPage\": \"https://mattye.dev/projects/marketing/seo-aeo-geo/\",\n  \"isPartOf\": {\n    \"@type\": \"CreativeWorkSeries\",\n    \"name\": \"行銷專欄 Marketing Column\",\n    \"url\": \"https://mattye.dev/projects/marketing/\"\n  }\n}"
    ]
  },
  {
    "key": "projects__marketing__email-newsletter",
    "template": "course",
    "toc": [
      {
        "id": "overview",
        "label": "單元總覽",
        "labelEn": "Overview"
      },
      {
        "id": "topic-why",
        "label": "為什麼要名單",
        "labelEn": "Why a List"
      },
      {
        "id": "topic-platforms",
        "label": "平台選擇",
        "labelEn": "Platforms"
      },
      {"id": "topic-others", "label": "Medium 與其他", "labelEn": "Medium & Others"},
      {
        "id": "topic-growth",
        "label": "名單成長",
        "labelEn": "Growth"
      },
      {
        "id": "topic-law",
        "label": "同意與法規",
        "labelEn": "Consent & Law"
      },
      {
        "id": "topic-deliver",
        "label": "寄送設定",
        "labelEn": "Deliverability"
      },
      {"id": "topic-rss", "label": "RSS 自動寄", "labelEn": "RSS to Email"},
      {
        "id": "topic-metrics",
        "label": "看哪些數字",
        "labelEn": "Metrics"
      },
      {
        "id": "practice",
        "label": "實作練習",
        "labelEn": "Practice"
      }
    ],
    "route": "/projects/marketing/email-newsletter/",
    "title": "電子報經營 — Email Newsletters | Marketing Column · Matt Ye",
    "description": "平台選擇、名單成長、個資告知與退訂、SPF／DKIM／DMARC 寄送設定與指標判讀，附兩週實作練習。",
    "ogTitle": "電子報經營：養一份帶得走的名單",
    "ogDescription": "依官方文件整理的兩週學習單元。中英雙語 W16-17。",
    "jsonLdEn": {
      "行銷專欄 Marketing Column": "Marketing Column"
    },
    "titleEn": "Email Newsletters | Marketing Column · Matt Ye",
    "descriptionEn": "Choosing a platform, growing a list, consent and unsubscribe, SPF/DKIM/DMARC setup and reading metrics, with two weeks of practice.",
    "ogTitleEn": "Email Newsletters: Build a List You Can Take With You",
    "ogDescriptionEn": "A two-week unit built on official documentation. Bilingual, W16-17.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/marketing/email-newsletter/",
    "ogLocale": "zh_TW",
    "htmlAttrs": {
        "data-theme": "light",
        "data-lang": "zh"
      },
    "jsonLd": [
      "{\n  \"@context\": \"https://schema.org\",\n  \"@type\": \"Article\",\n  \"headline\": \"電子報經營：養一份帶得走的名單\",\n  \"description\": \"依官方文件整理的兩週學習單元。中英雙語 W16-17。\",\n  \"url\": \"https://mattye.dev/projects/marketing/email-newsletter/\",\n  \"inLanguage\": \"zh-TW\",\n  \"image\": \"https://mattye.dev/og-logo.png\",\n  \"datePublished\": \"2026-12-25\",\n  \"author\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"publisher\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"mainEntityOfPage\": \"https://mattye.dev/projects/marketing/email-newsletter/\",\n  \"isPartOf\": {\n    \"@type\": \"CreativeWorkSeries\",\n    \"name\": \"行銷專欄 Marketing Column\",\n    \"url\": \"https://mattye.dev/projects/marketing/\"\n  }\n}"
    ]
  },
  {
    "key": "projects__marketing__marketing-foundations",
    "template": "course",
    "toc": [
      {"id":"overview","label":"單元總覽","labelEn":"Overview"},
      {"id":"topic-funnels","label":"漏斗演進三部曲","labelEn":"Funnel Evolution"},
      {"id":"topic-content-ads","label":"內容 vs 廣告","labelEn":"Content vs Ads"},
      {"id":"topic-trends","label":"2025-26 趨勢","labelEn":"2025-26 Trends"},
      {"id":"topic-frameworks","label":"三個必學框架","labelEn":"3 Key Frameworks"},
      {"id":"practice","label":"實作練習","labelEn":"Practice"},
      {"id":"resources","label":"參考資源","labelEn":"Resources"}
    ],
    "route": "/projects/marketing/marketing-foundations/",
    "title": "行銷基礎與 2026 趨勢 — Marketing Foundations | Marketing Column · Matt Ye",
    "description": "行銷漏斗演進（AIDA→AARRR→Flywheel）、AEO/GEO、zero-click content、JTBD/StoryBrand/Hook Model。中英雙語行銷學習單元 W1-2。",
    "ogTitle": "行銷基礎與 2026 趨勢 — Marketing Foundations",
    "ogDescription": "行銷漏斗演進、AEO/GEO、zero-click、JTBD/StoryBrand/Hook Model。中英雙語學習單元。",
    "jsonLdEn": {"行銷專欄 Marketing Column":"Marketing Column"},
    "titleEn": "Marketing Foundations & Trends | Marketing Column · Matt Ye",
    "descriptionEn": "How the funnel evolved (AIDA to AARRR to Flywheel), what AEO/GEO and zero-click demand, plus JTBD, StoryBrand and the Hook Model. Bilingual unit W1-2.",
    "ogTitleEn": "Marketing Foundations & 2026 Trends",
    "ogDescriptionEn": "Funnel evolution, AEO/GEO, zero-click, and three frameworks worth knowing. Bilingual learning unit W1-2.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/marketing/marketing-foundations/",
    "ogLocale": "zh_TW",
    "htmlAttrs": {
      "data-theme": "light",
      "data-lang": "zh"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"行銷基礎與 2026 趨勢 — Marketing Foundations\",\n    \"description\": \"行銷漏斗演進、AEO/GEO、zero-click、JTBD/StoryBrand/Hook Model。中英雙語學習單元。\",\n    \"url\": \"https://mattye.dev/projects/marketing/marketing-foundations/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/marketing/marketing-foundations/\",\n    \"isPartOf\": {\n      \"@type\": \"CreativeWorkSeries\",\n      \"name\": \"行銷專欄 Marketing Column\",\n      \"url\": \"https://mattye.dev/projects/marketing/\"\n    }\n  }"
    ]
  },
  {
    "key": "projects__marketing__short-video",
    "template": "course",
    "toc": [
      {"id":"overview","label":"單元總覽","labelEn":"Overview"},
      {"id":"topic-structure","label":"四段式框架","labelEn":"4-Part Framework"},
      {"id":"topic-hooks","label":"Hook 公式庫","labelEn":"Hook Formulas"},
      {"id":"topic-specs","label":"規格與 Safe Zone","labelEn":"Specs & Safe Zones"},
      {"id":"topic-tools","label":"剪輯工具選型","labelEn":"Tool Selection"},
      {"id":"topic-captions","label":"字幕與封面","labelEn":"Captions & Covers"},
      {"id":"topic-repurpose","label":"一源多用","labelEn":"Repurposing"},
      {"id":"topic-publish","label":"發布策略","labelEn":"Publishing"},
      {"id":"practice","label":"實作練習","labelEn":"Practice"}
    ],
    "route": "/projects/marketing/short-video/",
    "title": "短影音製作方法 — Short-Form Video | Marketing Column · Matt Ye",
    "description": "Hook 公式、三平台規格與 safe zone、剪輯工具選型、一源多用 repurposing 系統，以及 social SEO 發布策略。",
    "ogTitle": "短影音製作方法 — Short-Form Video Production",
    "ogDescription": "腳本結構、剪輯工作流、一源多用系統。中英雙語學習單元 W8-10。",
    "jsonLdEn": {"行銷專欄 Marketing Column":"Marketing Column"},
    "titleEn": "Short-Form Video Production | Marketing Column · Matt Ye",
    "descriptionEn": "Hook formulas, specs and safe zones across three platforms, editing-tool selection, a repurposing system, and social-SEO publishing strategy.",
    "ogTitleEn": "Short-Form Video Production",
    "ogDescriptionEn": "Script structure, editing workflow, and a repurposing system. Bilingual learning unit W8-10.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/marketing/short-video/",
    "ogLocale": "zh_TW",
    "htmlAttrs": {
      "data-theme": "light",
      "data-lang": "zh"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"短影音製作方法 — Short-Form Video Production\",\n    \"description\": \"腳本結構、剪輯工作流、一源多用系統。中英雙語學習單元 W8-10。\",\n    \"url\": \"https://mattye.dev/projects/marketing/short-video/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/marketing/short-video/\",\n    \"isPartOf\": {\n      \"@type\": \"CreativeWorkSeries\",\n      \"name\": \"行銷專欄 Marketing Column\",\n      \"url\": \"https://mattye.dev/projects/marketing/\"\n    }\n  }"
    ]
  },
  {
    "key": "projects__marketing__social-platforms-2026",
    "template": "course",
    "toc": [
      {"id":"overview","label":"單元總覽","labelEn":"Overview"},
      {"id":"topic-tiktok","label":"TikTok","labelEn":"TikTok"},
      {"id":"topic-instagram","label":"Instagram","labelEn":"Instagram"},
      {"id":"topic-youtube","label":"YouTube","labelEn":"YouTube"},
      {"id":"topic-threads-x","label":"Threads / X","labelEn":"Threads / X"},
      {"id":"topic-linkedin","label":"LinkedIn","labelEn":"LinkedIn"},
      {"id":"topic-red","label":"小紅書","labelEn":"RED"},
      {"id":"topic-pinterest","label":"Pinterest","labelEn":"Pinterest"},
      {"id":"topic-facebook","label":"Facebook","labelEn":"Facebook"},
      {"id":"practice","label":"實作練習","labelEn":"Practice"}
    ],
    "route": "/projects/marketing/social-platforms-2026/",
    "title": "社交平台 2026 生態 — Social Platforms | Marketing Column · Matt Ye",
    "description": "TikTok/Reels/Shorts 演算法、Threads/X/LinkedIn、小紅書/Pinterest/Facebook 完整生態解析。中英雙語行銷學習單元 W3-5。",
    "ogTitle": "社交平台 2026 生態 — Social Platforms 2026",
    "ogDescription": "八大平台演算法邏輯、受眾輪廓、內容偏好與商業功能。中英雙語學習單元。",
    "jsonLdEn": {"行銷專欄 Marketing Column":"Marketing Column"},
    "titleEn": "Social Platform Ecosystems 2026 | Marketing Column · Matt Ye",
    "descriptionEn": "TikTok, Reels and Shorts algorithms; Threads, X and LinkedIn; Xiaohongshu, Pinterest and Facebook — a full ecosystem breakdown. Bilingual unit W3-5.",
    "ogTitleEn": "Social Platform Ecosystems 2026",
    "ogDescriptionEn": "Algorithm logic, audience profiles, content preferences and commerce features across eight platforms. Bilingual learning unit.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/marketing/social-platforms-2026/",
    "ogLocale": "zh_TW",
    "htmlAttrs": {
      "data-theme": "light",
      "data-lang": "zh"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"社交平台 2026 生態 — Social Platforms 2026\",\n    \"description\": \"八大平台演算法邏輯、受眾輪廓、內容偏好與商業功能。中英雙語學習單元。\",\n    \"url\": \"https://mattye.dev/projects/marketing/social-platforms-2026/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/marketing/social-platforms-2026/\",\n    \"isPartOf\": {\n      \"@type\": \"CreativeWorkSeries\",\n      \"name\": \"行銷專欄 Marketing Column\",\n      \"url\": \"https://mattye.dev/projects/marketing/\"\n    }\n  }"
    ]
  },
  {
    "key": "projects__marketing__tech-publishing",
    "template": "course",
    "toc": [
      {"id":"overview","label":"單元總覽","labelEn":"Overview"},
      {"id":"topic-chain","label":"Launch 鏈路總圖","labelEn":"Launch Chain"},
      {"id":"topic-hn","label":"Hacker News","labelEn":"Hacker News"},
      {"id":"topic-ph","label":"Product Hunt","labelEn":"Product Hunt"},
      {"id":"topic-reddit","label":"Reddit","labelEn":"Reddit"},
      {"id":"topic-devto","label":"dev.to / Medium","labelEn":"dev.to / Medium"},
      {"id":"topic-substack","label":"Substack","labelEn":"Substack"},
      {"id":"topic-bip","label":"Build in Public","labelEn":"Build in Public"},
      {"id":"topic-github","label":"GitHub","labelEn":"GitHub"},
      {"id":"practice","label":"實作練習","labelEn":"Practice"}
    ],
    "route": "/projects/marketing/tech-publishing/",
    "title": "技術人發文平台 — Tech Publishing | Marketing Column · Matt Ye",
    "description": "Hacker News、Product Hunt、Reddit、dev.to、Substack、build in public、GitHub 行銷的文化與禁忌。中英雙語行銷學習單元 W6-7。",
    "ogTitle": "技術人發文平台 — Tech Publishing Platforms",
    "ogDescription": "HN/PH/Reddit/dev.to/Substack/GitHub 的平台文化、成功模式與絕對禁忌。中英雙語學習單元。",
    "jsonLdEn": {"行銷專欄 Marketing Column":"Marketing Column"},
    "titleEn": "Tech Publishing Platforms | Marketing Column · Matt Ye",
    "descriptionEn": "Hacker News, Product Hunt, Reddit, dev.to, Substack, build in public and GitHub marketing — the culture and the taboos. Bilingual unit W6-7.",
    "ogTitleEn": "Tech Publishing Platforms",
    "ogDescriptionEn": "Platform culture, what works and what is absolutely off-limits on HN, PH, Reddit, dev.to, Substack and GitHub. Bilingual learning unit.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/marketing/tech-publishing/",
    "ogLocale": "zh_TW",
    "htmlAttrs": {
      "data-theme": "light",
      "data-lang": "zh"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"技術人發文平台 — Tech Publishing Platforms\",\n    \"description\": \"HN/PH/Reddit/dev.to/Substack/GitHub 的平台文化、成功模式與絕對禁忌。中英雙語學習單元。\",\n    \"url\": \"https://mattye.dev/projects/marketing/tech-publishing/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/marketing/tech-publishing/\",\n    \"isPartOf\": {\n      \"@type\": \"CreativeWorkSeries\",\n      \"name\": \"行銷專欄 Marketing Column\",\n      \"url\": \"https://mattye.dev/projects/marketing/\"\n    }\n  }"
    ]
  },
  {
    "key": "projects__one-more-step__atcc-judges",
    "template": "event",
    "route": "/projects/one-more-step/atcc-judges/",
    "title": "四位評審教我的事——職能治療師在商業競賽決賽現場的筆記 · One More Step",
    "description": "23rd ATCC 全國決賽現場觀察：四位評審的提問如何映照提案的缺口，整理成「評審提問四原型」「五道生死題」「五型專屬死穴」三個可直接使用的工具。",
    "ogTitle": "四位評審教我的事——職能治療師在商業競賽決賽現場的筆記",
    "ogDescription": "23rd ATCC 全國決賽現場觀察：四位評審的提問如何映照提案的缺口，整理成「評審提問四原型」「五道生死題」「五型專屬死穴」三個可直接使用的工具。",
    "titleEn": "What Four Judges Taught Me | One More Step · Matt Ye",
    "descriptionEn": "Notes from the 23rd ATCC national final: how four judges' questions expose a pitch's gaps — four archetypes, five life-or-death questions, five weak spots.",
    "ogTitleEn": "What Four Judges Taught Me — an occupational therapist's notes from the final of a business case competition",
    "ogDescriptionEn": "Notes from the 23rd ATCC national final: how four judges' questions expose a pitch's gaps, distilled into four archetypes, five life-or-death questions and five type-specific weak spots.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/atcc-judges/",
    "articlePublishedTime": "2026-07-05T00:00:00+08:00",
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"四位評審教我的事——職能治療師在商業競賽決賽現場的筆記\",\n    \"description\": \"23rd ATCC 全國決賽現場觀察：四位評審的提問如何映照提案的缺口，整理成「評審提問四原型」「五道生死題」「五型專屬死穴」三個可直接使用的工具。\",\n    \"url\": \"https://mattye.dev/projects/one-more-step/atcc-judges/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/atcc-judges/\",\n    \"datePublished\": \"2026-07-05\"\n  }"
    ]
  },
  {
    "key": "projects__one-more-step__aw32",
    "template": "event",
      "headLinks": [
        { "rel": "preconnect", "href": "https://fonts.googleapis.com" },
        { "rel": "preconnect", "href": "https://fonts.gstatic.com", "crossorigin": true },
          { "rel": "stylesheet", "href": "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0&display=swap" }
      ],
    "route": "/projects/one-more-step/aw32/",
    "title": "AppWorks 第 32 屆 Demo Day（AW#32）：19 家新創 | One More Step",
    "description": "AppWorks 第 32 屆 Demo Day（AW#32）×緯創：19 家新創解析、AW#33 四大 RFS、創辦人可信度與護城河矩陣。",
    "ogTitle": "AppWorks 第 32 屆 Demo Day（AW#32）：19 家新創 | One More Step",
    "ogDescription": "整理 AppWorks AW#32 × 緯創 Demo Day：19 家新創團隊解析、AW#33 四大 RFS（製造 AI／國防／鏈上金融／後量子密碼）、創辦人可信度與護城河矩陣，以及下一個創業風向觀點。",
    "ogTitleEn": "AppWorks Demo Day #32 (AW#32): 19 Startups | One More Step",
    "ogDescriptionEn": "AppWorks Demo Day #32 (AW#32) with Wistron: 19 startups analysed, the four AW#33 RFS themes (manufacturing AI, defence, on-chain finance, post-quantum cryptography), a founder-credibility and moat matrix, and a read on where the next wave is heading.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/aw32/",
    "titleEn": "AppWorks Demo Day #32 (AW#32): 19 Startups | One More Step",
    "descriptionEn": "AppWorks Demo Day #32 (AW#32) with Wistron: 19 startups analysed, the four AW#33 RFS themes, and a founder-credibility and moat matrix.",
    "twitterSite": "@MattChingWeiYe",
    "twitterCreator": "@MattChingWeiYe",
    "themeColor": "#6750A4",
    "htmlAttrs": {
      "data-theme": "light"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"AW#32 Demo Day: 19 Startups & the Next Big Bet\",\n    \"description\": \"整理 AppWorks AW#32 × 緯創 Demo Day：19 家新創團隊解析、AW#33 四大 RFS（製造 AI／國防／鏈上金融／後量子密碼）、創辦人可信度與護城河矩陣，以及下一個創業風向觀點。\",\n    \"datePublished\": \"2026-06-17\",\n    \"author\": {\n      \"@type\": \"Person\",\n      \"@id\": \"https://mattye.dev/#person\",\n      \"name\": \"Ching-Wei (Matt) Ye\"\n    },\n    \"publisher\": {\n      \"@type\": \"Person\",\n      \"@id\": \"https://mattye.dev/#person\",\n      \"name\": \"Ching-Wei (Matt) Ye\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/aw32/\",\n    \"inLanguage\": \"zh-TW\"\n  }"
    ]
  },
  {
    "key": "projects__one-more-step__boppps",
    "template": "course",
    "toc": [
      {"id":"boppps","label":"模型","labelEn":"The model"},
      {"id":"timing","label":"時間","labelEn":"Timing"},
      {"id":"isw","label":"ISW","labelEn":"ISW"},
      {"id":"online","label":"線上工具","labelEn":"Online tools"},
      {"id":"example","label":"課程範例","labelEn":"Worked example"},
      {"id":"references","label":"文獻","labelEn":"References"}
    ],
    "route": "/projects/one-more-step/boppps/",
    "title": "BOPPPS × ISW — 教學設計手冊 · One More Step",
    "description": "BOPPPS 六大模組（暖身、目標、前測、參與式學習、後測、總結）與其 ISW 起源，44 項研究驗證的建構主義教學框架。",
    "ogTitle": "BOPPPS × ISW — 教學設計手冊 · One More Step",
    "ogDescription": "結合 ISW 1979 年起源的教學技能工作坊，BOPPPS 六大模組（暖身、目標、前測、參與式學習、後測、總結）為核心，44 項研究驗證的建構主義學習框架，適用線上課程與工作坊設計。",
    "titleEn": "BOPPPS × ISW — Instructional Design Handbook | One More Step · Matt Ye",
    "descriptionEn": "The six BOPPPS components — bridge-in, objective, pre-assessment, participatory learning, post-assessment, summary — with their ISW origins and evidence base.",
    "ogTitleEn": "BOPPPS × ISW — Instructional Design Handbook",
    "ogDescriptionEn": "Combining the Instructional Skills Workshop (ISW), which began in 1979, with the six BOPPPS components — bridge-in, objective, pre-assessment, participatory learning, post-assessment, summary: a constructivist learning framework validated by 44 studies, for designing online courses and workshops.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/boppps/",
    "twitterSite": "@MattChingWeiYe",
    "twitterCreator": "@MattChingWeiYe",
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"BOPPPS × ISW — 教學設計手冊 · One More Step\",\n    \"description\": \"結合 ISW 1979 年起源的教學技能工作坊，BOPPPS 六大模組（暖身、目標、前測、參與式學習、後測、總結）為核心，44 項研究驗證的建構主義學習框架，適用線上課程與工作坊設計。\",\n    \"url\": \"https://mattye.dev/projects/one-more-step/boppps/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/boppps/\"\n  }"
    ]
  },
  {
    "key": "projects__one-more-step__daniels-talk",
    "template": "event",
      "headLinks": [
        { "rel": "preconnect", "href": "https://fonts.googleapis.com" },
        { "rel": "preconnect", "href": "https://fonts.gstatic.com", "crossorigin": true },
          { "rel": "stylesheet", "href": "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0&display=swap" }
      ],
    "route": "/projects/one-more-step/daniels-talk/",
    "title": "職涯四公式：才幹、人脈、領導與傳承 — One More Step",
    "description": "整理康寧科技大中華區總裁 曾崇凱 Daniel 的演講精華：四條職涯公式、Boss vs Leader、北極星思維、英雄之旅，以及三個實用演講技巧。",
    "ogTitle": "職涯四公式：才幹、人脈、領導與傳承 — One More Step",
    "ogDescription": "整理康寧科技大中華區總裁 曾崇凱 Daniel 的演講精華：四條職涯公式、Boss vs Leader、北極星思維、英雄之旅，以及三個實用演講技巧。",
    "ogTitleEn": "Four Competence Formulas — One More Step",
    "ogDescriptionEn": "Takeaways from Daniel Tseng, President of Corning Greater China: four career formulas, Boss vs Leader, North Star thinking, and three speaking techniques.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/daniels-talk/",
    "titleEn": "Four Competence Formulas — One More Step",
    "descriptionEn": "Takeaways from Daniel Tseng, President of Corning Greater China: four career formulas, Boss vs Leader, North Star thinking, and three speaking techniques.",
    "twitterSite": "@MattChingWeiYe",
    "twitterCreator": "@MattChingWeiYe",
    "themeColor": "#6750A4",
    "htmlAttrs": {
      "data-theme": "light"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"職涯四公式：才幹、人脈、領導與傳承 — One More Step\",\n    \"description\": \"整理康寧科技大中華區總裁 曾崇凱 Daniel 的演講精華：四條職涯公式、Boss vs Leader、北極星思維、英雄之旅，以及三個實用演講技巧。\",\n    \"url\": \"https://mattye.dev/projects/one-more-step/daniels-talk/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/daniels-talk/\"\n  }"
    ]
  },
  {
    "key": "projects__one-more-step__ga4-guide",
    "template": "course",
    "toc": [
      {"id":"overview","label":"概覽","labelEn":"Overview"},
      {"id":"topic-1","label":"GA4 基礎","labelEn":"Fundamentals"},
      {"id":"topic-2","label":"漏斗分析","labelEn":"Funnels"},
      {"id":"topic-3","label":"使用者行為","labelEn":"User Behavior"},
      {"id":"topic-4","label":"行銷應用","labelEn":"Marketing"},
      {"id":"topic-5","label":"爬蟲偵測","labelEn":"Bot Detection"},
      {"id":"topic-6","label":"進階功能","labelEn":"Advanced"},
      {"id":"resources","label":"資源清單","labelEn":"Resources"},
      {"id":"notices","label":"跨主題注意","labelEn":"Key Notes"}
    ],
    "route": "/projects/one-more-step/ga4-guide/",
    "title": "GA4 全攻略",
    "description": "GA4 完整教學：漏斗分析、使用者行為、行銷應用、爬蟲偵測、進階功能。中英雙語。",
    "ogTitle": "GA4 全攻略",
    "ogDescription": "GA4 完整教學：漏斗分析、使用者行為、行銷應用、爬蟲偵測、進階功能。中英雙語。",
    "ogTitleEn": "GA4 Complete Guide",
    "ogDescriptionEn": "A complete GA4 walkthrough: funnel analysis, user behaviour, marketing applications, bot detection and advanced features.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/ga4-guide/",
    "titleEn": "GA4 Complete Guide",
    "descriptionEn": "A complete GA4 walkthrough: funnel analysis, user behaviour, marketing applications, bot detection and advanced features.",
    "twitterSite": "@MattChingWeiYe",
    "twitterCreator": "@MattChingWeiYe",
    "htmlAttrs": {
      "data-theme": "light",
      "data-lang": "zh"
    },
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"GA4 全攻略\",\n    \"description\": \"GA4 完整教學：漏斗分析、使用者行為、行銷應用、爬蟲偵測、進階功能。中英雙語。\",\n    \"url\": \"https://mattye.dev/projects/one-more-step/ga4-guide/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/ga4-guide/\"\n  }"
    ]
  },
  {
    "key": "projects__one-more-step__investment-notes",
    "template": "evidence",
    "evidence": { "tabs": [], "parts": ["method"] },
    "route": "/projects/one-more-step/investment-notes/",
    "title": "台股 × 美股投資知識庫",
    "description": "台股筆記與美股估值、財報、指標全方位知識庫。融資、籌碼、法人、選擇權、可轉債等投資概念詳解。",
    "ogTitle": "台股 × 美股投資知識庫",
    "ogDescription": "台股筆記與美股估值、財報、指標全方位知識庫。融資、籌碼、法人、選擇權、可轉債等投資概念詳解。",
    "titleEn": "Taiwan × US Stock Investing Knowledge Base",
    "descriptionEn": "Taiwan market notes plus a US guide to valuation, financial statements and metrics — margin buying, chip data, institutions, options, convertible bonds.",
    "ogTitleEn": "Taiwan × US Stock Investing Knowledge Base",
    "ogDescriptionEn": "Taiwan market notes plus a US guide to valuation, financial statements and metrics — margin buying, chip data, institutions, options, convertible bonds.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/investment-notes/",
    "twitterSite": "@MattChingWeiYe",
    "twitterCreator": "@MattChingWeiYe",
    "jsonLd": [
      "{\n  \"@context\": \"https://schema.org\",\n  \"@type\": \"Article\",\n  \"headline\": \"台股 × 美股投資知識庫\",\n  \"description\": \"台股筆記與美股估值、財報、指標全方位知識庫。融資、籌碼、法人、選擇權、可轉債等投資概念詳解。\",\n  \"url\": \"https://mattye.dev/projects/one-more-step/investment-notes/\",\n  \"inLanguage\": \"zh-TW\",\n  \"image\": \"https://mattye.dev/og-logo.png\",\n  \"author\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"publisher\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/investment-notes/\"\n}"
    ]
  },
  {
    "key": "projects__one-more-step__lemon-squeezy",
    "template": "course",
    "toc": [
      {"id":"ch1","label":"創作者經濟","labelEn":"Creator Economy"},
      {"id":"ch2","label":"數位產品大全","labelEn":"Digital Products"},
      {"id":"ch3","label":"開設商店","labelEn":"Open a Store"},
      {"id":"ch4","label":"開始賺錢","labelEn":"Start Earning"},
      {"id":"checklist","label":"行動清單","labelEn":"Action List"}
    ],
    "route": "/projects/one-more-step/lemon-squeezy/",
    "title": "Lemon Squeezy 數位創業學習指南",
    "description": "從創作者經濟到開第一間網路商店：數位產品類型、平台功能全覽、結帳設定，以及互動測驗與行動清單。",
    "ogTitle": "Lemon Squeezy 數位創業學習指南",
    "ogDescription": "從創作者經濟到開第一間網路商店：數位產品類型、平台功能全覽、結帳設定，以及互動測驗與行動清單。",
    "titleEn": "Lemon Squeezy Digital Business Guide",
    "descriptionEn": "From the creator economy to your first online store: digital product types, a full tour of the platform, checkout setup, interactive quizzes and an action list.",
    "ogTitleEn": "Lemon Squeezy Digital Business Guide",
    "ogDescriptionEn": "From the creator economy to your first online store: digital product types, a full tour of the platform, checkout setup, interactive quizzes and an action list.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/lemon-squeezy/",
    "twitterSite": "@MattChingWeiYe",
    "twitterCreator": "@MattChingWeiYe",
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"Lemon Squeezy 數位創業學習指南\",\n    \"description\": \"從創作者經濟到開第一間網路商店：數位產品類型、平台功能全覽、結帳設定，以及互動測驗與行動清單。\",\n    \"url\": \"https://mattye.dev/projects/one-more-step/lemon-squeezy/\",\n    \"inLanguage\": \"zh-TW\",\n    \"image\": \"https://mattye.dev/og-logo.png\",\n    \"author\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"publisher\": {\n      \"@id\": \"https://mattye.dev/#person\"\n    },\n    \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/lemon-squeezy/\"\n  }"
    ]
  },
  {
    "key": "projects__one-more-step__quantum-photonics-investing",
    "template": "evidence",
    "evidence": {
      "tabs": [
        { "id": "concepts", "label": "概念地圖", "labelEn": "Concept map" },
        { "id": "glossary", "label": "術語字卡", "labelEn": "Term cards" },
        { "id": "siph", "label": "矽光子", "labelEn": "Silicon photonics" },
        { "id": "quantum", "label": "量子電腦", "labelEn": "Quantum computing" },
        { "id": "pqc", "label": "PQC", "labelEn": "PQC" },
        { "id": "etf", "label": "ETF", "labelEn": "ETF" }
      ],
      "parts": ["conclusion", "method", "sources"]
    },
    "route": "/projects/one-more-step/quantum-photonics-investing/",
    "title": "矽光子 × 量子電腦 × PQC — 趨勢與投資地圖 · One More Step",
    "description": "矽光子、量子電腦五大硬體路線、光子 EDA 與光互連物理層的技術地圖，以及 Nvidia 逾 65 億美元光子投資版圖與對應台股標的。",
    "ogTitle": "矽光子 × 量子電腦 × PQC — 趨勢與投資地圖",
    "ogDescription": "從 AppWorks AW#32 / AW#33 的 PQC 與矽光子趨勢出發，整理矽光子、量子電腦五大硬體路線、光子 EDA / 光運算、光互連物理層，以及 Nvidia 逾 65 億美元光子投資版圖與對應台股、美股標的。",
    "titleEn": "Silicon Photonics × Quantum Computing × PQC | One More Step · Matt Ye",
    "descriptionEn": "A technology map of silicon photonics, the five quantum hardware routes, photonic EDA and optical interconnects, plus Nvidia's $6.5bn+ photonics investments.",
    "ogTitleEn": "Silicon Photonics × Quantum Computing × PQC — Trends and Investment Map",
    "ogDescriptionEn": "Starting from the PQC and silicon-photonics threads at AppWorks AW#32 and AW#33: silicon photonics, the five quantum hardware routes, photonic EDA and optical computing, the optical-interconnect physical layer, and Nvidia's over-$6.5bn photonics investments with the matching Taiwan and US listings.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/quantum-photonics-investing/",
    "ogLocale": "zh_TW",
    "articlePublishedTime": "2026-06-25T00:00:00+08:00",
    "jsonLd": [
      "{\n    \"@context\": \"https://schema.org\",\n    \"@type\": \"Article\",\n    \"headline\": \"矽光子 × 量子電腦 × PQC — 趨勢與投資地圖\",\n    \"description\": \"從 AppWorks AW#32 / AW#33 的 PQC 與矽光子趨勢出發，整理矽光子、量子電腦五大硬體路線、光子 EDA / 光運算、光互連物理層，以及 Nvidia 光子投資版圖與對應台股、美股標的。\",\n    \"url\": \"https://mattye.dev/projects/one-more-step/quantum-photonics-investing/\",\n    \"datePublished\": \"2026-06-25\",\n    \"inLanguage\": \"zh-TW\",\n    \"author\": { \"@id\": \"https://mattye.dev/#person\" },\n    \"publisher\": { \"@id\": \"https://mattye.dev/#person\" }\n  }"
    ]
  },
  {
    "key": "writing__In-Memory-of-Miguel-Li",
    "route": "/writing/In-Memory-of-Miguel-Li/",
    "title": "懷念 Miguel 李維晏老師 ・ 教育是分享快樂的志業",
    "description": "李維晏（Miguel）老師紀念網站——彙整十餘年、數百位台大學生的課程回饋與留言，以及她的著作、研究計畫與開放式課程。",
    "ogTitle": "懷念 Miguel 李維晏老師 ・ 教育是分享快樂的志業",
    "ogDescription": "李維晏（Miguel）老師紀念網站——彙整十餘年、數百位台大學生的課程回饋與留言，以及她的著作、研究計畫與開放式課程。",
    "titleEn": "Remembering Miguel 李維晏 · Teaching is the work of sharing joy",
    "descriptionEn": "A memorial for 李維晏 (Miguel) — course feedback and messages from several hundred NTU students over more than a decade, with her writing and open courses.",
    "ogTitleEn": "Remembering Miguel 李維晏 · Teaching is the work of sharing joy",
    "ogDescriptionEn": "A memorial site for 李維晏 (Miguel) — course feedback and messages from several hundred NTU students over more than a decade, alongside her writing, research and open courses.",
    "ogType": "article",
    "ogImage": "https://mattye.dev/writing/In-Memory-of-Miguel-Li/og-miguel.jpg",
    "canonical": "https://mattye.dev/writing/In-Memory-of-Miguel-Li/",
    "ogLocale": "zh_TW",
    "ogImageAlt": "李維晏（Miguel）老師的照片，與「教育是分享快樂的志業」字樣",
    "ogImageAltEn": "A photograph of 李維晏 (Miguel), with the words \"Teaching is the work of sharing joy\"",
    "jsonLdEn": {
      "教師": "Teacher",
      "國立臺灣大學寫作教學中心副教授兼中心主任": "Associate Professor and Director, Academic Writing Education Center, National Taiwan University"
    },
    "jsonLd": [
      "{\"@context\": \"https://schema.org\", \"@type\": \"WebPage\", \"name\": \"懷念 Miguel 李維晏老師 ・ 教育是分享快樂的志業\", \"description\": \"李維晏（Miguel）老師紀念網站——彙整十餘年、數百位台大學生的課程回饋與留言，以及她的著作、研究計畫與開放式課程。\", \"url\": \"https://mattye.dev/writing/In-Memory-of-Miguel-Li/\", \"inLanguage\": \"zh-TW\", \"image\": \"https://mattye.dev/writing/In-Memory-of-Miguel-Li/og-miguel.jpg\", \"about\": {\"@type\": \"Person\", \"name\": \"李維晏 Miguel Li\", \"jobTitle\": \"教師\"}, \"author\": {\"@id\": \"https://mattye.dev/#person\"}, \"publisher\": {\"@id\": \"https://mattye.dev/#person\"}}",
      "{\"@context\": \"https://schema.org\", \"@type\": \"Person\", \"name\": \"李維晏\", \"alternateName\": [\"Wei-Yan Li\", \"Miguel Li\"], \"jobTitle\": \"國立臺灣大學寫作教學中心副教授兼中心主任\", \"affiliation\": {\"@type\": \"CollegeOrUniversity\", \"name\": \"National Taiwan University\"}, \"sameAs\": [\"https://orcid.org/0000-0002-1803-8088\", \"https://scholars.lib.ntu.edu.tw/handle/123456789/718759\"]}"
    ]
  },
  {
    "key": "projects__one-more-step__agent-talking-to-doing",
    "route": "/projects/one-more-step/agent-talking-to-doing/slides/",
    "title": "讓你的 Agent 從會說到會做｜投影片 · One More Step",
    "description": "臺大職能治療學系 AI 系列講座的投影片：把文獻檢索與資料萃取交給 Agent 定期去做，再把過程中學到的留下來，變成知識庫。",
    "ogTitle": "讓你的 Agent 從會說到會做｜投影片",
    "ogDescription": "臺大職能治療學系 AI 系列講座的投影片：把文獻檢索與資料萃取交給 Agent 定期去做，再把過程中學到的留下來，變成知識庫。",
    "ogType": "article",
    "ogImage": "https://mattye.dev/og-logo.png",
    "canonical": "https://mattye.dev/projects/one-more-step/agent-talking-to-doing/slides/",
    "articlePublishedTime": "2026-11-30T00:00:00+08:00",
    "jsonLd": [
      "{\n  \"@context\": \"https://schema.org\",\n  \"@type\": \"Article\",\n  \"headline\": \"讓你的 Agent 從會說到會做\",\n  \"description\": \"臺大職能治療學系 AI 系列講座的投影片：把文獻檢索與資料萃取交給 Agent 定期去做，再把過程中學到的留下來，變成知識庫。\",\n  \"url\": \"https://mattye.dev/projects/one-more-step/agent-talking-to-doing/slides/\",\n  \"inLanguage\": \"zh-TW\",\n  \"image\": \"https://mattye.dev/og-logo.png\",\n  \"author\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"publisher\": {\n    \"@id\": \"https://mattye.dev/#person\"\n  },\n  \"mainEntityOfPage\": \"https://mattye.dev/projects/one-more-step/agent-talking-to-doing/slides/\",\n  \"datePublished\": \"2026-11-30\"\n}"
    ]
  }
];
