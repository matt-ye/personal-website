# V10 信義行道樹清冊

來源為臺北市政府工務局公園處[臺北市行道樹及公園樹木分布圖](https://data.taipei/dataset/detail?id=7a49d00c-a5ff-4a6b-be9e-aaa6dc1ff7e8)，僅取[行道樹 CSV](https://tppkl.blob.core.windows.net/blobfs/TaipeiTree.csv)，公園樹及樹穴清冊未納入。此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。[政府資料開放授權條款第 1 版](https://data.gov.tw/license)。

## 重建

在 app 根目錄，沿用 Python 3.14、pyproj 3.8.0、Shapely 2.2.0，執行 `python tools/trees10.py` 透過 curl 取得現行檔案，或 `python tools/trees10.py TaipeiTree.csv` 使用本機副本。清冊持續更新，2026-12-18 版本的 SHA-256 為 `1cfd75f21558a80a78da589c60a776ca1211951fdf7fb00720c8f6c8477685f9`。日期代表檔案版本，並非逐株調查日期。篩選後有 5,042 筆調查於 2024 年、1,767 筆於 2023 年，其餘年份或日期不詳共 103 筆。

## 選取及輸出

1. 依 [xinyi.py](xinyi.py) 將經緯度原點 (121.5645, 25.03396) 投影至 TWD97 TM2 121 分帶 EPSG:3826。清冊 TWD97X 減原點東距、原點北距減 TWD97Y 得到東正、南正的水平座標，四捨五入至 0.1 公尺。全市 89,631 筆中保留半徑 1,550 公尺內 7,124 筆。
2. 排除未具有效樹種或樹高者 2 筆，再以 [xinyi.json](../src/xinyi.json) 的 OSM 圖形排除位於建物範圍內的 96 筆與道路中央的 114 筆。道路中心線依道路等級左右各排除 1.6、2.4、3.2 或 4 公尺，實際分隔島與道路寬度未確認。圖資年代與簡化誤差也可能造成少量錯刪或樹冠穿入建物。街廓 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，經 Geofabrik 取得。[街廓資料說明及 ODbL 授權](xinyi.md)。
3. 相同位置只保留一株，這版無重複。輸出 [trees10.json](../src/trees10.json) 共 6,912 筆，含 500 公尺內 1,323 筆。每筆依序是 x、z、清冊樹高、推估樹冠半徑，單位公尺，按距離由近至遠排序。樹高範圍 1.4 至 23.6 公尺。冠半徑是微縮造型參數，取樹高乘 0.33，椰子類乘 0.18，榕樹乘 0.40，限 0.5 至 5.5 公尺。實際顯示數量依前端預算決定。
