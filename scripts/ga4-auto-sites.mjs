// GitHub Website 欄位有網址、設定檔沒列、GA4 裡已經收到資料的網站，自動多一筆。
// 名單不寫進設定檔：這個 repo 是公開的，私人專案的名稱不該出現。
// 測試：node --test tests/ga4-auto-sites.test.mjs

const baseHost = (host) => host.replace(/^www\./, '');

// Website 欄位裡還沒有人負責的網域（去掉 www、去重複）
export function candidateHosts(repos, configuredHosts) {
  const taken = new Set(configuredHosts.map(baseHost));
  const out = new Set();
  for (const r of repos ?? []) {
    let host;
    try { host = baseHost(new URL(r.site).hostname); } catch { continue; }
    if (taken.has(host) || host === 'github.com' || host.endsWith('github.io')) continue;
    out.add(host);
  }
  return [...out];
}

// 候選網域裡，GA4 真的有資料的才算「有追蹤」；沒有的留給 dashboard 標成「未追蹤」。
export function autoSites(repos, candidates, hostsWithData) {
  const seen = new Set(hostsWithData.map(baseHost));
  return candidates.filter((host) => seen.has(host)).map((host) => {
    const repo = repos.find((r) => { try { return baseHost(new URL(r.site).hostname) === host; } catch { return false; } });
    return {
      key: host,
      label: repo?.label ?? { zh: host, en: host },
      site: `https://${host}`,
      hosts: [host, `www.${host}`],
    };
  });
}
