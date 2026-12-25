# V18 河口橋梁校準

V17 使用一條拋物線畫八里引道，兩岸都只依固定里程截斷。V18 沿 [OSM](https://www.openstreetmap.org/#map=16/25.179/121.416) 兩岸四條道路的端點與方向分開銜接。對應 tamsui.json 中的 roads 索引 801、1027、1013、1014（從 0 開始）。每條橋面沿末段道路延伸 0.7 場景單位，鋪面高 0.718，接地道路高 0.716，兩者相差約 1 公分以免閃爍。兩端各向車行道含路側設施縮至 2.84 單位，配合現有地圖幹道。中間線形、坡度及斷面為插值，未取得施工竣工圖。這四個座標衍生自 © OpenStreetMap contributors，Geofabrik Taiwan 2026-12-16，沿用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。

[地工技術資料](https://www.geotech.org.tw/upload/column_zone_file/400_20220917144739497.pdf#page=1)區分基礎以上及水面以上的高度。場景零點在水面，主塔改用水面上約 200 公尺。依[施工資料](https://www.tpti.com.tw/upload/202507/175256101416713.pdf#page=5)保留 94 索與雙掌形狀，加入中央縫、邊線及錨區。橋面加車道線、側道、護欄與橋台，手機減少護欄與接縫。

[新北市政府](https://www.ntpc.gov.tw/ch/home.jsp?dataserno=201409020006&id=28&mcustomize=multimessages_view.jsp&parentpath=0%2C6%2C27)提到情人橋 14 根鋼纜、164 公尺，[觀旅網](https://newtaipei.travel/zh-tw/Attractions/Detail/403143)列 196 公尺，範圍差異未確認。保留 V17 依圖資定位的跨水橋段，改為兩側各 7 條纜線，補上欄杆、弧形燈帶及支座。索距與照明為示意。
