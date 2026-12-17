# 預約會談後端（Google Apps Script）

`/booking` 頁背後的日曆、試算表與寄信都在這裡，以 Matt 的 Google 帳號執行。
repo 只存一份程式碼供版控；**實際執行的是貼在 Apps Script 專案裡的那份**，改了這裡要記得重貼、重新部署。

```
/booking 頁 → workers/booking-api（Turnstile、限流）→ 本腳本 doPost（驗共享密鑰）
Matt 點信中連結 → 本腳本 doGet（驗 HMAC 簽章、72 小時、單次）
```

## 要貼的檔案

| 檔案 | 貼到哪 |
|---|---|
| `Code.gs` | 編輯器裡的 `Code.gs`（整份取代） |
| `appsscript.json` | 資訊清單（見步驟 3） |

`test-logic.mjs` 與本檔不用貼。

## 部署步驟

1. **用要當預約後端的 Google 帳號**開 <https://script.google.com> → 新專案，命名例如 `mattye-booking`。
2. 把 `Code.gs` 的內容整份貼進編輯器的 `Code.gs`，存檔。
3. 左側「專案設定」（齒輪）→ 勾選「在編輯器中顯示 appsscript.json 資訊清單檔案」→ 回編輯器打開
   `appsscript.json`，整份換成本資料夾的 `appsscript.json`，存檔。
4. 確認 Calendar 進階服務已啟用：左側「服務」底下要看到 `Calendar`。沒有的話按「＋」→ 選
   Google Calendar API（v3）、識別碼 `Calendar` → 新增。（步驟 3 的資訊清單已宣告，通常會自動出現。）
5. 上方函式選單選 `setup` → 執行。第一次會跳授權視窗：
   - 選自己的帳號 → 出現「Google 尚未驗證這個應用程式」→ 點「進階」→「前往 mattye-booking（不安全）」→ 允許。
     這是個人腳本的正常警告，**只能本人點**。
   - 執行記錄會顯示兩行：去哪裡複製密鑰、試算表網址。密鑰本身不會印出來。
6. 左側「專案設定」→ 最下面「指令碼屬性」：
   - 複製 `BOOKING_SHARED_SECRET` 的值 → 貼到 GitHub repo secret `BOOKING_SHARED_SECRET`。
   - （選填）新增 `BUSY_CALENDAR_IDS`：要算進忙碌時間的日曆 ID，逗號分隔，例如
     `primary,xxxx@group.calendar.google.com`。不填就只看主日曆。日曆 ID 在 Google 日曆
     → 該日曆的設定 → 「整合日曆」。主日曆一定會被算進去（暫留事件建在那裡）。
   - `HMAC_SECRET`、`BOOKING_SHEET_ID` 是 setup 自動建的，不用動。
   - `WEBAPP_URL` 等部署完再加（步驟 8）。
7. 右上「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
   - 執行身分：**我**
   - 存取權：**任何人**
   - 部署 → 複製「網頁應用程式網址」（結尾是 `/exec`）→ 貼到 GitHub repo secret `BOOKING_GAS_URL`。
8. 回到「專案設定 → 指令碼屬性」新增 `WEBAPP_URL`，值＝上一步複製的 `/exec` 網址。
   信裡的確認／婉拒連結用這個網址；沒設時退回 Apps Script 自己回報的網址，那可能是測試用的
   `/dev` 網址（只有你登入時能開）。網址結尾不是 `/exec` 時，通知信最上面會出現警告。
9. 驗證：瀏覽器直接開那個 `/exec` 網址，應看到只寫著 `OK` 的頁面。
10. 確認左側「觸發條件」（鬧鐘圖示）裡有 `releaseExpired`、每天執行一次。沒有就再跑一次 `setup`。

## 之後改程式

改完 `Code.gs` 重貼 → 「部署」→「管理部署作業」→ 鉛筆 → 版本選「新版本」→ 部署。
用「編輯既有部署」換新版本時 `/exec` 網址不變，`WEBAPP_URL` 不用改。
**不要新增另一個部署**——那會換一個 `/exec` 網址，Worker 就連不到了。

## 可以調的設定

都在 `Code.gs` 頂端的 `CONFIG`：服務與時長、可約星期、每日時間窗、緩衝、最短提前量、最遠天數、
起始間隔、確認連結有效期。改服務 id 時，`workers/booking-api/src/index.js` 的白名單與
`src/pages/[...lang]/booking.astro` 的選項也要一起改。

## 資料在哪

- 試算表 `booking_log`（setup 建在雲端硬碟根目錄）：每筆預約一列，狀態 `pending` → `confirmed`／`declined`／`expired`。
- 主日曆：送單時建「[待確認] 姓名」暫留事件；確認後改成正式標題、加訪客、附 Meet。
- 每天凌晨 3 點 `releaseExpired` 會把超過 72 小時沒處理的暫留事件刪掉、時段放回去（不另外通知訪客），
  並刪除超過 12 個月（`retentionDays`）的紀錄——隱私權頁寫的保存期限就是這個。已確認的日曆事件不會被刪。

## 換密鑰

到指令碼屬性刪掉 `BOOKING_SHARED_SECRET`（或 `HMAC_SECRET`）→ 再跑一次 `setup` → 把新值更新到
GitHub secret 並重跑 `deploy-booking-worker` workflow。換 `HMAC_SECRET` 會讓還沒點的確認連結全部失效。

## 測試

Apps Script 無法在本機跑，純邏輯（時段產生、衝突排除、欄位驗證、簽章）用 node 測：

```bash
node apps-script/booking/test-logic.mjs
```
