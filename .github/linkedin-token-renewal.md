LinkedIn 發文 token 將於 **{{EXPIRES}}** 到期。LinkedIn 不發 refresh token，沒辦法在 CI 自動續期，需要本人在自己電腦上重新授權一次，大約 2 分鐘。

## 最快的做法（Client ID 與 Secret 已存在本機時）

開一個新的 PowerShell 視窗：

```powershell
cd D:\Claude_Project_Space\personal-website
git fetch origin; git switch main; git pull
python scripts/linkedin_auth.py --repo {{REPO}} --save-user-env
```

瀏覽器會跳出 LinkedIn 授權頁，按「允許」。終端機印出兩行「已寫入」就完成了：

- GitHub：secret `LINKEDIN_ACCESS_TOKEN`、variables `LINKEDIN_AUTHOR_URN`、`LINKEDIN_TOKEN_EXPIRES`
- 本機使用者層環境變數：同名三個（新開的終端機才讀得到）

完成後關閉這張 Issue。

## 常用連結

| 用途 | 連結 |
|---|---|
| App 的 Auth 分頁（Client ID、Client Secret、Redirect URL、scopes） | https://www.linkedin.com/developers/apps/264662280/auth |
| App 的 Products 分頁（確認兩個產品還在） | https://www.linkedin.com/developers/apps/264662280/products |
| App 的 Settings 分頁（Page 驗證、Privacy policy URL） | https://www.linkedin.com/developers/apps/264662280/settings |
| 我的所有 App | https://www.linkedin.com/developers/apps |
| Token Inspector（貼 token 看到期日與 scopes） | https://www.linkedin.com/developers/tools/oauth/token-inspector |
| App 關聯的 Page | https://www.linkedin.com/company/mattye-dev |
| 這個 repo 的 Actions secrets 與 variables | https://github.com/{{REPO}}/settings/secrets/actions |
| LinkedIn API 版本清單（核對 `LINKEDIN_VERSION`） | https://learn.microsoft.com/en-us/linkedin/marketing/versioning |
| 完整說明 | https://github.com/{{REPO}}/blob/main/docs/LINKEDIN-PUBLISH.md |

App 名稱是 `mattye-dev-publisher`，關聯的 Page 是 `Matt Ye Projects`。

## 從頭來一次（換電腦，或本機的 Client ID／Secret 不見了）

1. 開 App 的 Auth 分頁（上表第一個連結）。如果被導到登入頁，登入後重新整理即可。
2. 把 Client ID 存到使用者層（把 `<Client ID>` 換成頁面上的值）：

   ```powershell
   [Environment]::SetEnvironmentVariable('LINKEDIN_CLIENT_ID', '<Client ID>', 'User')
   ```

3. 在頁面上按 Primary Client Secret 旁的複製圖示，然後跑這行，把它貼進提示（輸入時不會顯示）：

   ```powershell
   [Environment]::SetEnvironmentVariable('LINKEDIN_CLIENT_SECRET', [System.Net.NetworkCredential]::new('', (Read-Host "貼上 Client Secret" -AsSecureString)).Password, 'User')
   ```

4. **開一個新的 PowerShell 視窗**（舊視窗讀不到剛存的值），跑最上面「最快的做法」那三行。

需要 Python 3 與已登入的 GitHub CLI（`gh auth status` 可確認）。

## 確認有成功

```powershell
gh secret list --repo {{REPO}} | Select-String LINKEDIN
gh variable list --repo {{REPO}} | Select-String LINKEDIN
```

`LINKEDIN_ACCESS_TOKEN` 的更新時間應該是剛剛，`LINKEDIN_TOKEN_EXPIRES` 應該是大約 60 天後的日期。

本機可以這樣確認變數存在（只印名稱，不印值）：

```powershell
[Environment]::GetEnvironmentVariables('User').Keys | Where-Object { $_ -like 'LINKEDIN_*' }
```

## 常見狀況

- **腳本說「請先設定 LINKEDIN_CLIENT_ID 與 LINKEDIN_CLIENT_SECRET」**：目前這個視窗讀不到。開新視窗再試；還是不行就照「從頭來一次」重設。
- **瀏覽器顯示 redirect_uri 不符**：到 Auth 分頁確認 Authorized redirect URLs 裡有 `http://localhost:3000/api/auth/callback/linkedin`。
- **腳本一直等、沒有反應**：3000 埠被別的程式佔用，或授權頁沒按允許。關掉佔用 3000 埠的程式後重跑。
- **授權頁沒有「在 LinkedIn 上分享」的權限**：到 Products 分頁確認 Share on LinkedIn 與 Sign In with LinkedIn using OpenID Connect 都在 Added products。
- **過期後才處理**：發布流程會在草稿 Issue 留言 `HTTP 401`。照上面重新授權，再移除並重新加上 `linkedin-approved` 標籤。
- **懷疑 Client Secret 外洩**：在 Auth 分頁按 Generate a new Client Secret，再照「從頭來一次」的第 3 步重存，然後重新授權。

## 安全提醒

- Client Secret 只放在自己電腦的使用者層環境變數，不要貼進 repo、Issue、聊天視窗或任何檔案。
- 本機的使用者層環境變數是明文，這台電腦上你執行的程式都讀得到。
- 這把 token 可以用你的名義公開發文。交給 agent 使用前，先確認它發文前會等你核可。
