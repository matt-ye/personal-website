/* 版型元件的介面文字。內容（標題、內文）由頁面傳入；這裡只放元件自己印的字。
   新增語言時只改這一份，元件不必各自寫 zh/en 分支。 */
export type PtLang = 'zh' | 'en';

export const PT_LABELS = {
  zh: {
    breadcrumb: '麵包屑',
    home: '首頁',
    related: '延伸閱讀',
    ad: '廣告',
    adPreview: '廣告預留位置（目前關閉，不會顯示）',
    toc: '本頁目錄',
    unit: '單元',
    prev: '上一課',
    next: '下一課',
    progress: (n: number, total: number) => `第 ${n} / ${total} 課`,
    conclusion: '結論',
    tabs: '資料切換',
    method: '方法與限制',
    sources: '資料來源',
    startHere: '從這裡開始',
    allUnits: '全部單元',
    takeaways: '收穫',
    eventInfo: '活動資訊',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    home: 'Home',
    related: 'Further reading',
    ad: 'Advertisement',
    adPreview: 'Ad slot (currently off, not shown)',
    toc: 'On this page',
    unit: 'Unit',
    prev: 'Previous',
    next: 'Next',
    progress: (n: number, total: number) => `Unit ${n} of ${total}`,
    conclusion: 'Bottom line',
    tabs: 'Data views',
    method: 'Method and limits',
    sources: 'Sources',
    startHere: 'Start here',
    allUnits: 'All units',
    takeaways: 'Takeaways',
    eventInfo: 'Event details',
  },
} as const;

export const ptLabels = (lang: PtLang = 'zh') => PT_LABELS[lang];
