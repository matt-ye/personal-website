# 私房煙火｜二十處候選場景共用圖資與還原度

**先決定鏡頭要多近。** 看得出港灣輪廓與地標，靠開放地形、岸線與少數精作模型就有機會達成。要從無人機降到屋頂、鑽過橋下，還得補橋底淨高、橋墩、欄杆與屋頂設備。以下查到的是資料產品與使用條件，二十處的實際下載、套合誤差、缺值比例和手機幀率均未確認。

## 信義區已做到哪裡

依 [場景載入程式](../apps/my-midnight-spot/src/main.js) 和 [資料目錄](../apps/my-midnight-spot/src/) 實際計數，信義區底圖有 13,930 筆建物、2,234 筆道路、975 筆公園圖徵，另有 352 筆樓高校正、6,912 筆樹木、13,736 筆燈位、20 筆空橋資料。這是打包檔案的紀錄數，可能含分段、估算與重複物件，畫面會依距離與裝置取捨。高度校正只覆蓋部分建物。評估新場景時應分開看三種鏡位。

| 鏡位 | 需要的資料與工作 | 主要風險 |
| --- | --- | --- |
| 遠望煙火 | 地形、岸線、橋塔位置、地標外形、施放方向與尺度 | 水面高程與岸邊不合、把觀賞點當施放點 |
| 沿街低飛 | 建物輪廓與樓高、裙樓、道路寬度、交通方向、樹燈位置 | 缺高度或時點不同，街廓看起來會像另一座城市 |
| 穿越、降落與反光 | 個別橋面與橋底、屋頂邊界與設備、玻璃朝向、可見窗格 | 一般底圖無法提供這些細節，需人工校模及逐條航線測試 |

## 臺灣優先查的資料

| 使用狀態 | 來源與條件 | 最適合的工作 |
| --- | --- | --- |
| 可依條款改作 | 內政部地政司 2026 年版 [20 公尺 DTM](https://data.gov.tw/dataset/178729) 與 [DSM](https://data.gov.tw/dataset/178728)，依各資料頁及[政府資料開放授權條款](https://data.gov.tw/license)標明提供機關、資料名、版本及授權 | DTM 做山稜與地表，DSM 包含植被和建物。兩者差值只供粗估。依[官方說明](https://data.gov.tw/news/33129)涵蓋本島及部分離島，離島先驗證分幅坐標與範圍 |
| 可依該品項條款使用 | 國土測繪中心[小比例尺臺灣通用電子地圖](https://data.gov.tw/dataset/25108) | 比對大尺度街區與岸線。不可將此授權延伸到分棟建物向量或其他比例尺 |
| 有實例，逐區核對 | 臺北市[行道樹](https://data.taipei/dataset/detail?id=7a49d00c-a5ff-4a6b-be9e-aaa6dc1ff7e8)、[路燈](https://data.taipei/dataset/detail?id=262e80cf-579c-4bfb-ba73-31621bc84616)、[建照套繪](https://data.gov.tw/dataset/151936)、[使用執照](https://data.gov.tw/dataset/128203)。高雄也有分區發布的[路燈資料實例](https://data.gov.tw/dataset/104467) | 核對坐標、更新年、行政區、是否含園區私有設備。只保留渲染需要的位置、樓高或樓層，按地號或輪廓核對，建照日期不等於完工日 |
| 先作查詢，重用未確認 | 國土測繪中心[多維度平臺](https://3dmaps.nlsc.gov.tw/FrontMap/)與[圖資供應、收費及授權表](https://www.nlsc.gov.tw/cp.aspx?n=1549) | 分棟建物框、三維建物與道路有獨立供應及收費項目。取得可加值、公開下載與再散布的明確授權前，先排除於公開資產包 |

## 各國都能先查的底圖

| 使用狀態 | 來源及條件 | 場景用途與限制 |
| --- | --- | --- |
| 可依授權重用 | [Geofabrik 區域擷取檔](https://download.geofabrik.de/)提供 [OpenStreetMap](https://www.openstreetmap.org/copyright) 資料。標示 © OpenStreetMap contributors，連結 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，依授權提供公開使用的衍生資料庫或可重建變更 | 先裁切水域、建物、道路、橋、碼頭、綠地。查 height、building:levels、lanes、oneway、bridge 與 layer 的填寫率。layer 只表示相對上下關係 |
| 可依授權重用 | [Overture Buildings](https://docs.overturemaps.org/guides/buildings/) 採 ODbL，保留來源與版本 | 用建物及分部補輪廓空洞，逐筆查高度。內含 OSM，應先做空間去重，避免同一屋頂疊兩次，也不能當成獨立佐證 |
| 可依產品條款重用 | [Copernicus DEM GLO-30／90](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) 可註冊存取，原始及改作各有指定署名 | 全球 30／90 公尺 DSM 做遠山與島嶼。市區先找當地裸地模型，避免把樓房再蓋到已含屋頂的表面上 |
| 可依產品條款重用 | [Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) 有四個 10 公尺波段，按 [Copernicus 條款](https://dataspace.copernicus.eu/terms-and-conditions)標示來源、年份與改作 | 挑無雲、潮位合適的影像辨識海岸、大片植被與水色。無法解析單棵行道樹、窗格或斑馬線 |
| 有條件使用，先作參照 | [Mapillary 影像](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data) 採 CC BY-SA。若發佈原圖或改圖，需記錄作者、原圖、授權版本、修改與相同方式分享要求，另核對平台取用條款 | 逐路段確認拍攝日期與可見角度，優先自行建模。避免夾帶人臉、車牌或無授權商標素材。影像條款與平台其他資料分開判斷 |
| 排除於資產流程 | [Google Street View API 政策](https://developers.google.com/maps/documentation/streetview/policies)限制預取、儲存、快取與再散布 | 不抓圖磚、不從街景描繪幾何、不烘成貼圖。若有另行展示需求只走合規介面 |

## 第一輪驗收建議

1. 先鎖定一屆活動與一張觀景照片，分別記錄觀眾位置、地標、施放區和鏡頭方向。照片未獲重用授權時只留來源連結。
2. 先裁地標周圍約一公里做小樣。統一水平坐標、高程基準與日期，清點建築有效高度、空洞、重複樓房、道路標籤與樹燈覆蓋。用同一地點的遠望、沿街、橋下或屋頂三鏡核對。
3. 每圖層保留提供者、版次、下載日、原始授權、修改方式與公開範圍。可獨立的資料分檔，混合形成衍生資料庫前先核對授權相容性。沿用[下載圖檔署名](../apps/my-midnight-spot/src/credits.js)的做法，同時在頁面顯示來源。
4. 手機端只載入當前城市，離線簡化岸線、合併遠景、重複物件共用網格，橋墩與屋頂另留碰撞幾何。優先量測同鏡位的三角面、繪製次數、峰值記憶體與實機幀時間。港灣可先用簡化反光，測過效能再增加水面細節。
