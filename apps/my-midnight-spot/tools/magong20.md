# 馬公地景 V20

以臺灣 OSM PBF 執行 `python tools/magong20.py taiwan.osm.pbf`，需要 osmium 和 Shapely 2。地圖資料 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，衍生資料按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。本版沿用 Geofabrik Taiwan 2026-12-16 快照（MD5 361de6492cde29c4fdff0ab614379d74）。

以東經 119.56、北緯 23.568 為原點，每度往東 102000 公尺、往南 110780 公尺。JSON 保留公尺，繪圖時除以 5。將海岸線與裁切框構成多邊形後，排除包含海上參考點的區域。橋心應在水上，觀音亭應落於陸地。橋與觀音亭交給獨立模型。

- banks、roads、buildings、parks、piers 取自 OSM ways，保留簡化輪廓。建物第二欄 2 為標示高度，1 為樓數乘 3.2 公尺，0 為示意高度，缺值預設 9.6 公尺。
- infill 為沿街生成的低樓層補景，trees 為模擬植栽。道路寬度、海堤、燈位、窗光及地面標高均為示意，沒有實測。
- 模型分地形、建物、植栽、燈面、光點五批。手機縮短細節距離。地形和屋頂提供碰撞面，樹和燈飾不參與碰撞。
