# V11 信義百貨裙樓

[模型資料](../src/podiums.json)取自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，使用 [Geofabrik Taiwan](https://download.geofabrik.de/asia/taiwan.html) 2026-12-16 版，衍生資料庫依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。部分總高取自 V10 [臺北市建築管理工程處套繪圖與使用執照摘要](./heights10.md)。此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。[政府資料開放授權條款第 1 版](https://data.gov.tw/license)

## 重建

在應用程式目錄使用 [xinyi.py 相同環境與 PBF](xinyi.md)，執行 `python tools/podiums.py taiwan-261216.osm.pbf`。腳本核對底圖、前版高度表與 PBF 雜湊。更新原始檔時，須重新檢查輪廓索引與對應的 OSM way ID。

- 使用原有 15 筆建物外輪廓作為裙樓，另從 OSM 抽取 25 筆上部 building:part，包含新光三越 A4、A8、A9、A11、遠百信義 A13、微風信義、微風松高、微風南山、ATT 4 FUN 等。手作南山廣場主塔維持原模型。上部裁至底座向內 0.45 公尺的邊界，再簡化至 0.7 公尺，減少共面閃爍。相鄰體塊可能重疊，不含挑空與室內結構。
- height 為裙樓頂，parts 各自的 height 為同一地面起算的上部頂高，totalHeight 為最高頂。單位均為公尺。樓層數參考 OSM 分部，例如 A9 的 392384917 和 392384916 分別標 3 和 9 層。將分區的低樓層延伸至整體輪廓作裙樓，是模型簡化。
- 有 OSM 分部公尺值時優先採用。其餘依 V10 使照或 OSM 總高度，按分部樓層比估算，裙樓每層最多取 5.5 公尺。統一國際大樓裙樓採 way 661685786 的 36.8 公尺。無可靠總高的 A8、A11、ATT、威秀、Neo19、微風南山按每層 4.5 公尺推估。A11 與 ATT 的 V10 單層估值改用多層分部。空橋橋面高度與裙樓屋頂不同。
- 名稱參考[新光三越分店資訊](https://www.skm.com.tw/branch/1/1122)與[北市府空橋位置圖](https://www-ws.gov.taipei/001/Upload/409/relfile/20313/9523335/b1017f3d-a70f-4887-859c-ec6b828cbdf1.pdf#page=10)。松壽路南側兩塊以信義威秀街廓西側、東側指稱。OSM way 269773066 標 A9，與北側 A9 館及市府連通關係不符，建物與商戶精確分界未確認。模型名稱用於定位，未核對逐層店家及產權。
