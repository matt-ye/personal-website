# 臺北市路燈點位｜第十版

來源為臺北市政府工務局公園處[臺北市路燈位置分布圖](https://data.taipei/dataset/detail?id=262e80cf-579c-4bfb-ba73-31621bc84616)。此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。[政府資料開放授權條款第 1 版](https://data.gov.tw/license)

本次[原始 CSV](https://tppkl.blob.core.windows.net/blobfs/TaipeiLight.csv) 伺服器最後修改時間為臺灣時間 2025-10-25，SHA-256 為 80c359ca8f05cecfabb35eae06539fef2fdc4036da999ba4dd71b6dbb083c291。已用 [xinyi.json](../src/xinyi.json) 建物輪廓作遮罩，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Geofabrik，提供[衍生點集](../src/lamps10.json)及 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 連結。

## 重建及核驗

在 app 目錄用 Python、pyproj 3.8.0、Shapely 2.1.2 執行 `python tools/lamps10.py`。若市府更新原檔，重新核對來源、欄位、雜湊、日期與數量，再更新此紀錄。

- 全市 145,919 筆。將 TWD97 TM2 121 分帶座標換為 xinyi.json 的東 X、南 Z 公尺座標，四捨五入到 0.1 公尺。以塔心 (31.5, 32) 為圓心，取 1,800 公尺內 14,519 筆。範圍包括鄰區，非行政區總數。
- 排除桿高或第一燈頭瓦數異常 103 筆、落在建物輪廓內或距塔心不足 45 公尺的 679 筆、同座標重複 1 筆。餘 13,736 處依距塔心由近至遠排序。OSM 遮罩只能過濾可能在室內的點，無法保證與現況完全一致。
- 每列為 `[x, z, 桿高公尺, 第一燈頭瓦數]`。8,870 處直接採用清冊桿高，4,866 處缺高或零值，以同瓦數至少 10 筆有效高度的中位數補值，樣本不足改用整區中位數。點位均來自原始清冊。第一燈頭瓦數僅作視覺分級，多燈頭未加總，亮度與色溫屬美術設定。
