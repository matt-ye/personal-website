# 信義區夜景 · 圖資與重建

[望象山樣張](../src/taipei.png) · [空拍樣張](../../../docs/my-midnight-spot-xinyi-air.png) · [地形原始來源及政府資料開放授權聲明](./terrain.md)

## 街廓與圖資署名

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，經 [Geofabrik Taiwan](https://download.geofabrik.de/asia/taiwan.html) 取得。[修改後資料庫 xinyi.json](../src/xinyi.json) 依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供，操作頁也有下載連結。地形獨立載入，改作自內政部地政司 [2026 年版全臺灣20公尺網格數值地形模型DTM資料](https://data.gov.tw/dataset/178729)。此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。[政府資料開放授權條款第 1 版](https://data.gov.tw/license)。

頁面顯名，PNG 的 iTXt 欄位亦附聲明。社群平台可能清除中繼資料，公開轉貼樣張請在圖說附上述來源與授權。對外正式發布前另核對[顯名指引](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines)與使用方式。

## 重建

1. 在 app 目錄使用 Python 3.14.5 的獨立環境，執行 `python -m pip install osmium==4.4.0 shapely==2.2.0 pyproj==3.8.0`。
2. 下載 [2026-12-16 Taiwan PBF](https://download.geofabrik.de/asia/taiwan/taiwan-261216.osm.pbf)，執行 `python tools/xinyi.py taiwan-261216.osm.pbf`。腳本比對來源 MD5，若歷史檔下架，可直接使用已提交的 JSON。換版先核對雜湊與 101 建物 ID、位置，再重新統計、重拍兩張樣張。
3. 地形依 [terrain.md](./terrain.md) 獨立產生。兩檔以 TWD97/TM2 同一基準點為原點，東為 X、南為 Z，每 5 公尺一場景單位。依 OSM 主塔構件 198637969 包圍盒中心，將街廓與地形相對塔心向西北移約 31.5、32 公尺。地形用 40 公尺格點及三角形線性內插，公園遮罩直接貼合地表。
4. `npm run build` 後 `npm run preview`。完整 PBF 與原始地形 ZIP 均不進網站，瀏覽器只讀同源靜態資料。

## 覆蓋與限制

- 以 101 基地為中心裁 4.8 × 4.8 公里，跨越行政區界。2,234 條道路折線取自 OSM 道路中心線，按類別指定 6、10、14、18 公尺示意寬度。省略隧道、小徑、服務道路等，未分層重建橋梁。另有 975 個公園或草地輪廓。
- 13,930 個輪廓含部分裙樓。935 個有可解析的高度標記，4,398 個以樓層乘 3.2 公尺，8,597 個暫用 12 公尺。JSON 每筆依序是高度、來源代碼（2、1、0）及平面點列。山坡屋頂以首點地面加樓高，最低須高於所有角點 1 公尺。未逐棟測量，外牆與窗燈為美術表現。
- 閉合建物外框簡化容差 1.2 公尺，略去面積小於 24 平方公尺、跨裁切邊界、破損或需拼合的外框，不挖中庭。主塔用自製模型替代 1159328965，另取購物中心與三個低層構件。自製塔身比例、燈光、煙火均屬示意。
- 「望象山」從西北方朝東南看。控制器仍鎖定塔心，未開放飛行。地形覆蓋 6 × 6 公里，遠端可見資料邊界。
