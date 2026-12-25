# V12｜信義區車道與行穿線點位

[lanes.json](../src/lanes.json) 為 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 衍生資料，依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。沿用 [xinyi.json 的投影及資料版本](xinyi.md)，以 [Geofabrik Taiwan](https://download.geofabrik.de/asia/taiwan.html) 2026-12-16 的臺灣全島 PBF 重建。

依 xinyi.md 安裝 pyosmium、pyproj、Shapely，於應用程式目錄執行 `python tools/lanes.py taiwan-261216.osm.pbf`。程式先確認檔案 MD5，再將每條道路裁切、簡化、四捨五入至 0.1 公尺。逐筆核對等級、路徑與舊版索引，全部相符才輸出。

## 道路欄位

roads 與 xinyi.json 的 roads 以相同索引對照，2,234 筆。計數單位是裁切後的路段，同一條街可分段或分向。缺值省略，不代表數量為零。

| 欄位 | 有值路段 | 含義 |
| --- | ---: | --- |
| id、highway | 2,234 | 原 OSM way ID 和道路類型 |
| name | 2,067 | OSM 名稱 |
| lanes | 985 | 此段總車道數，分向繪製時只計單側 |
| forward、backward | 各 71 | lanes:forward 與 lanes:backward，方向相對於原折線 |
| oneway | 1,488 | 1 順折線單行、-1 逆向單行、0 明示雙向。本批有 1,241 段順向單行 |
| width | 12 | 可解析為公尺的寬度，最小值 1 公尺，使用前需檢查合理性 |
| sidewalk | 237 | both、left、right、separate 或 no |
| sidewalk:left、sidewalk:right | 各 190 | 左右側分開標記，separate 表示獨立繪製 |
| turn:lanes | 11 | 保留原始轉向字串，若有分向標記則另存對應欄位 |

例如信義路五段與松智路交口約在 (93, 117)。東向索引 1169 有三車道、1167 有四車道。西向 616 和 1642 各有三車道，中間的 1168 未標。只能從相鄰路段推估缺值，展寬漸變與車道中心的實際位置未確認。

## 點位與限制

crossings 有 3,218 點，signals 有 1,063 點。每筆為 [東向公尺、南向公尺、OSM node ID]，原點 121.5645°E、25.03396°N，東西南北各取 2,400 公尺。點位未預先吸附到簡化折線。

- 行穿線候選包含 highway=crossing 或另有 crossing 標記的 highway=traffic_signals。排除 crossing=no、unmarked、informal 及 crossing:markings=no。標線未註明時仍保留，實際是否為斑馬紋、寬度及角度未確認。
- 號誌取 highway=traffic_signals，可能代表整個路口或一側停止點，同一節點也可能是行穿線。無法據此確定燈桿的精確位置、朝向或時制。
- 未加入實際標線向量、逐車軌跡、交通流量及獨立人行道路網。圖資供微縮模型示意，請勿用於導航。
