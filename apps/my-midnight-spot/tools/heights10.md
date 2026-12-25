# V10｜建物高度的兩階段套合

原始圖資來自臺北市建築管理工程處[臺北市建築執照套繪圖](https://data.gov.tw/dataset/151936)（taipei_1151005）與[臺北市歷年使用執照摘要](https://data.gov.tw/dataset/128203)（民國 90–114 年）。此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。[政府資料開放授權條款第 1 版](https://data.gov.tw/license)。

[高度表](../src/heights10.json) 以 [xinyi.json](../src/xinyi.json) 的建物陣列索引對應輪廓，衍生資料庫依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 釋出。街廓 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，經 Geofabrik 取得。參考 Migu [某處的來源說明](https://github.com/ianlkl11234s/taiwan-diorama/blob/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b/data/SOURCE.md) 以套繪圖校準樓層，沒有使用其混合資料包。

## 可重建步驟

在 app 目錄，以 Python 3.14、shapely 2.1.2、pyshp 3.2.0 執行。下載兩份公開檔到網站發布目錄以外的位置。原始 XML 含個人欄位，不要提交或隨站點發佈。下載端點會更新，[腳本](heights10.py) 將比對來源及底圖 SHA-256，版本變更須重新檢查。

~~~powershell
curl.exe -fL 'https://data.taipei/api/dataset/af067fb6-9e47-4f4c-a484-e72eba161319/resource/ccdfe8df-ef54-4c13-a93d-ba42968ced3b/download' -o "$env:TEMP/permit10.zip"
curl.exe -fL 'https://data.taipei/api/dataset/c876ff02-af2e-4eb8-bd33-d444f5052733/resource/0f3f9675-8356-4f1a-9908-1ce8892012fa/download' -o "$env:TEMP/occupancy10.xml"
python tools/heights10.py "$env:TEMP/permit10.zip" "$env:TEMP/occupancy10.xml"
~~~

1. 用使用執照 XML 的「原核發執照」年度與建字號配對套繪圖 budatt_no，再要求地上層數相同。保留單一公尺高度且平均每層 2.5–6 公尺的記錄。編號解讀是依資料比對推斷，非政府保證。
2. TWD97 TM2 121 以現有 101 原點轉為東正南正。取相交面積至少占 OSM 輪廓 65%、套繪面 45% 的配對。略過無效面、資料衝突、已有 OSM 高度及手刻地標。若 OSM 有樓層，須和執照吻合。沒有對應使照高度的建照超過 30 層時不外推，以免高塔高度套到裙樓。
3. 每筆只輸出建物索引、高度公尺、來源代碼。352 筆更新中，代碼 4 是 309 筆使用執照登載高度，其中 234 筆替換統一 12 公尺，75 筆替換 OSM 樓層推估。代碼 3 是 43 筆建照地上層數乘 3.2 公尺，均替換 12 公尺預設值。其餘沿用 [V2 資料](xinyi.md)。

登載高度不是現場測量。樓層換算、執照與輪廓配對都可能受增改建、拆除、一照多棟及輪廓誤差影響。資料僅供微縮模型示意，不作現況、飛行或法律依據。
