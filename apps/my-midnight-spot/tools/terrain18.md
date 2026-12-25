# V18 淡水與八里近岸地形、樓高

執行 `python tools/terrain18.py ntpc17.zip` 需要 pyproj、Numpy、Shapely 2。壓縮檔與 [V17 遠山](ridges17.py) 相同，來自[內政部地政司 2026 年版 20 公尺 DTM 新北市分幅](https://data.gov.tw/dataset/178729)，依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)改作。岸線與樓高估計使用 [tamsui.json](../src/tamsui.json)，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik Taiwan 2026-12-16。衍生資料 [terrain18.json](../src/terrain18.json) 依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。若更換建物順序，需重新產製。

將 TWD97 轉換到場景平面座標，聚合為 60 公尺網格。每格拆成兩個三角形，道路、公園沿同一組網格線及對角線切割，車流與樹木查詢同一高程。模型岸線採 3.2 公尺的基準高度，90 公尺內、橋端和漁港周圍壓平以保護接縫，往內陸漸變。高程取到 0.5 公尺，這只是儲存精度。近岸細微高差、邊坡、個別擋土牆和路堤仍未重建。

1,801 筆建物中，228 筆帶 OSM 高度或樓層。缺資料時以平面距離與占地面積對數差選擇五個樣本，取樓層中位數。相似樣本太遠則保守採用二或三層，另依面積限制最高樓層。這些推估使用每層 3.2 公尺，個別真實高度未確認。坡上建物以輪廓最高點為起算基準，基座向下延伸。窗帶、雨遮與簷口依距離和裝置分級。
