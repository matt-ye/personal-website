// 哪些 GA4 工作階段來源算「AI 助理」。
//
// GA4 2026-05 起有內建的 AI Assistant 管道，但它不追溯更早的資料，也漏掉部分來源
// （例如 Perplexity 會落在 Referral），所以「內建管道」與「來源網域」符合任一個就算。
// 手機 App 打開的連結多半沒有來源資訊，GA4 會記成 Direct，這裡抓不到，數字是下限。

export const AI_CHANNEL = 'AI Assistant';

const ASSISTANTS = [
  ['ChatGPT', 'chatgpt|openai\\.com'],
  ['Perplexity', 'perplexity'],
  ['Gemini', 'gemini\\.google|bard\\.google|^gemini$'],
  ['Claude', '(^|\\.)claude\\.(ai|com)|^claude$'],
  ['Copilot', 'copilot|edgeservices\\.bing'],
  ['DeepSeek', 'deepseek'],
  ['Grok', '(^|\\.)grok\\.com|(^|\\.)x\\.ai$|^grok$'],
  ['Meta AI', '(^|\\.)meta\\.ai$'],
  ['Mistral', '(^|\\.)mistral\\.ai$'],
  ['Felo', '(^|\\.)felo\\.ai$'],
  ['Kimi', '(^|\\.)kimi\\.(com|ai)$|moonshot\\.cn$'],
  ['Doubao', '(^|\\.)doubao\\.com$'],
  ['Poe', '(^|\\.)poe\\.com$'],
  ['You.com', '(^|\\.)you\\.com$'],
];
const MATCHERS = ASSISTANTS.map(([name, re]) => [name, new RegExp(re, 'i')]);

// 來源 → 助理名稱。GA4 認得、這份清單還不認得的，直接顯示來源網域。
export const assistantName = (source) => MATCHERS.find(([, re]) => re.test(source))?.[0] ?? source;

export const aiFilter = () => ({
  orGroup: { expressions: [
    { filter: { fieldName: 'sessionDefaultChannelGroup', stringFilter: { value: AI_CHANNEL } } },
    { filter: { fieldName: 'sessionSource', stringFilter: {
      matchType: 'PARTIAL_REGEXP', value: ASSISTANTS.map(([, re]) => re).join('|'),
    } } },
  ] },
});

// 同一個助理會有好幾種來源寫法（chatgpt.com、chat.openai.com…），合成一列。
export function groupAssistants(rows) {
  const byName = new Map();
  for (const { source, sessions } of rows ?? []) {
    const name = assistantName(source);
    byName.set(name, (byName.get(name) ?? 0) + sessions);
  }
  return [...byName].map(([name, sessions]) => ({ name, sessions })).sort((a, b) => b.sessions - a.sessions);
}
