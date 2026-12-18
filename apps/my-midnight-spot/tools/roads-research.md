# V12｜信義區的路有多寬

## 先區分街廓與行車面

[V9 候選清單](maps9.md)中的[臺北市道路寬度](https://data.gov.tw/dataset/137761)由都市發展局依都市計畫及地籍位置標註。SHP 的 road_width 和 angle 適合校核街廓尺度。本機應用的 dist 未見該圖層。松壽路與信義路若要補測，應先對照同一路段的兩側建築退縮、分隔島及人行道。分隔道路有兩條單向線時，將整條計畫寬度套在每一側會重複計算。

[OSM width](https://wiki.openstreetmap.org/wiki/Key:width) 通常量到路緣，可包含路面內的停車帶和自行車道，路緣外的人行道另計。舊標註口徑可能不同。[lanes](https://wiki.openstreetmap.org/wiki/Key:lanes) 是該線段的車道數，雙向要再辨別 forward 和 backward，[oneway=-1](https://wiki.openstreetmap.org/wiki/Key:oneway) 的車應沿線段反向行駛。中心線與車道數可以估出行車軌跡。精確車道邊界、轉向導引線、每座燈桿的位置和跨年交管時制仍未確認。

## Migu 的做法

沿用 V9 核對的 taiwan-diorama 版本 4eafa1b，以下為該專案的設計參考。公式、時制均為模型參數。

- [路寬推估](https://github.com/ianlkl11234s/taiwan-diorama/blob/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b/web/gen/build.js#L600-L612)依序查路名表、width、車道數乘 3.3 公尺加 2 公尺、道路分級。分隔道路再依單向條件處理。
- [道路細節](https://github.com/ianlkl11234s/taiwan-diorama/blob/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b/web/road-details.js#L82-L190)沿折線累計虛線間距，在路口留空。穿越點與號誌配對附近路段，排除明示無標線的點。相同材質的設施集中繪製。
- [近景車輛](https://github.com/ianlkl11234s/taiwan-diorama/blob/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b/web/vehicles.js#L24-L140)區分單向和逆向。對向共用燈相，垂直方向錯開半個週期。預先計算時間與里程的對照，拖曳播放時間也能重建停等狀態。
- [遠景車燈](https://github.com/ianlkl11234s/taiwan-diorama/blob/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b/web/traffic.js#L70-L168)以沿路累計距離定位頭尾燈，交給頂點著色器運算。與近景停等模型分開評估。

手機優先檢查路口近景的細節成本，以及從空橋切回遠景時，虛線和細斑馬紋是否閃爍。以上僅參考處理方式，毋須載入 Migu 的混合資料包或連線其服務。
