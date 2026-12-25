# 夜間步行地圖可用的路燈、行道樹與植被資料

**雙北可先做「沿途路燈較多」的路線比較。** 臺北市有逐燈與逐樹座標，新北市有逐燈座標。全臺一致、含澎湖、可自由下載的逐燈或逐樹完整清冊，以及直接提供全臺夜間安全導航的開源專案，本次均未確認。V19 已下載並處理新北的路燈與行道樹 CSV，另抽查馬公 OSM。其他來源依資料目錄、專案說明與授權整理，未現地驗證。點位代表記錄粒度，水平誤差及實際涵蓋率均未確認。

## 可能記得的地圖

- [Cool Map 臺灣吸血鬼地圖](https://coolmap.tw/landing/) 最符合「白天看樹蔭、晚上沿路燈走」的描述。官網示範晴夜、雨夜替代路線及沿途有路燈的比例。示例數字不能外推至其他城市。
- [台灣夜歸地圖 Taiwan Midnight Map](https://map.richitech.com.tw/midnight/) 用便利商店、加油站、警察局等深夜地標密度推估街道明亮程度。網站列有發明專利 I503801，沒有提供實測照度的證據。
- [臺灣行道樹地圖・樹洞](https://github.com/Standing07/Taiwan-tree-atlas) 的 README 列出臺北、臺中行道樹及桃園、嘉義縣受保護樹木。保護名錄僅涵蓋特定樹木，不能當作普查。可沿來源清單找各縣市原始檔。

上述服務或程式的開源授權未確認。可參考功能與來源，先避免直接複製程式、圖磚或抓取服務內部資料。

## 政府資料

下表四份資料集均標示[政府資料開放授權條款第 1 版](https://data.gov.tw/license)。保留提供機關、資料集名稱、原始連結、版本或擷取日期與授權聲明。此授權範圍不自動涵蓋其他查詢網站。

| 資料集 | 粒度與欄位 | 取得方式及限制 |
| --- | --- | --- |
| [臺北市路燈位置分布圖](https://data.gov.tw/dataset/128270) | 設施編號、TWD97 X/Y、燈數、燈種、瓦數、燈高 | CSV、JSON，不定期更新。一筆可有多燈，統計燈桿與燈具要分開。 |
| [臺北市行道樹及公園樹木分布圖](https://data.gov.tw/dataset/128274) | 逐樹 ID、TWD97 X/Y、樹種、直徑、樹高、調查日 | 行道樹有 CSV、JSON、XML。公園樹木與樹穴另有 CSV。不定期更新，勿把樹穴算成樹。 |
| [新北市路燈資料 v2](https://data.gov.tw/dataset/123962) | 行政區、編號、地址、瓦數、高度、TWD97 與 EPSG:4326 | CSV，目錄列每 7 日更新。優先取 longitude、latitude，檢查空值及行政區外點。 |
| [新北市行道樹資料](https://data.ntpc.gov.tw/datasets/57F99AFB-94E2-4E67-9DE7-961F5E9A9E18) | 行政區、路名、人行道或中隔島、各樹種統計 | 每年更新。全檔 ZIP，API 預覽只有部分資料，完整介接看平台 OpenAPI。無法據此還原單株座標。 |

[新北之森](https://i.tree.ntpc.gov.tw/TreeManagement/) 可供人工查詢對照，見[市府介紹](https://www.ntpc.gov.tw/ch/home.jsp?dataserno=f4fc7387a84c931a19766c482b6fd6d5&id=e8ca970cde5c00e1)。逐樹批次下載、公開 API 與再散布授權未確認。若需要逐樹建模，向景觀處申請含座標、樹冠幅、調查日期與使用條款的資料。

澎湖可確認[馬公市公所路燈報修](https://www.gov.tw/News_Content_2_316377)，該頁為申辦服務。澎湖全縣逐燈、逐樹開放檔未確認。建議先向各鄉市公所核對管轄路段及可釋出資料，馬公本島與其他島嶼分開評估。

## 全臺與全球可重用來源

| 來源 | 取得、授權與適用範圍 |
| --- | --- |
| [Geofabrik 臺灣](https://download.geofabrik.de/asia/taiwan/) 或[全球分區](https://download.geofabrik.de/) | 下載 OSM PBF，抽取路段 `lit=*`、燈點 `highway=street_lamp`、單株 `natural=tree` 與樹列 `natural=tree_row`。志工標記密度不一，缺值保留未知。依 [ODbL](https://www.openstreetmap.org/copyright) 標示來源，公開衍生資料庫時留意相同授權分享義務。 |
| [ESA WorldCover](https://esa-worldcover.org/en/data-access) | 2021 v200 全球土地覆蓋，10 公尺網格，CC BY 4.0。下載分區 GeoTIFF，統計路廊周邊樹木、灌叢、草地比例。年份較舊，窄人行道與零星路樹可能落在同一像元，無法推算單株、夜間遮光或現況。 |
| [WRI 與 Meta 全球樹冠高度](https://registry.opendata.aws/dataforgood-fb-forests/) | AWS 開放資料。CC BY 4.0，高解析樹冠高度估計可用來調整樹群輪廓。先核對島嶼圖幅、影像年份、建築物誤判和海岸遮罩。無法直接辨認樹種或樹籍。 |
| [Dynamic World V1](https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_DYNAMICWORLD_V1) | Earth Engine 提供 10 公尺土地覆蓋與分類機率，CC BY 4.0，需附資料頁指定署名。以多期少雲影像檢查樹木、灌木和淹水植被，須另核實平台存取條件與潮汐影響。 |
| [OSMStreetLight](https://github.com/sb12/OSMStreetLight) | MIT 程式。可參考燈桿、燈塔與不同 light_source 標籤的地圖呈現。底層 OSM 資料仍採 ODbL，路燈標記不代表實測照度。 |

## 先驗證下一站的圖資

以[馬公觀音亭一帶](https://www.openstreetmap.org/#map=15/23.568/119.560)為中心，使用 V17 同一份 Geofabrik Taiwan 2026-12-16 PBF，半徑 2 公里內有 4 個 street_lamp 點、1 個 tree 點、0 條 tree_row、16 個 park way、11 個 grass way。650 條帶 highway 的 way 當中，6 條標記 lit=yes，644 條未標。此處用 way 中間節點判斷範圍，包含各類道路，未按路長加權，未統計 relation。這是圖資密度抽查，絕不能推論馬公只有四盞路燈。

在 apps/my-midnight-spot 安裝 Python 套件 osmium 後執行 `python tools/coverage19.py taiwan.osm.pbf 119.56 23.568 2000`。替換檔案、經度、緯度與半徑即可重做其他城市。參見[腳本](../apps/my-midnight-spot/tools/coverage19.py)。

澎湖版建議先實測海堤與西瀛虹橋周邊的底圖對位，再用可確認的現場影像和公所資料校正燈列間距。把確認的燈點、推估的步道照明與活動燈飾分層。優先驗證樹冠高度圖與公園範圍，避免將淡水的樹種配比搬到離島。

## 路由程式與整合順序

1. **先做照明資料盤點。** 將臺北 TWD97 點位核對投影分帶後轉為經緯度，以地標抽查。以步行路段為單位，分開記錄同側附近燈點、OSM 明示有燈、明示無燈與未知。排除隔河、高架、平行車道的錯配。各行政區、各島分別報告有明確標記的可步行路長比例。
2. **先算一般步行路線，再比替代路線。** [Valhalla](https://github.com/valhalla/valhalla/blob/master/COPYING) 採 MIT。[行人路由參數](https://github.com/valhalla/valhalla/blob/master/docs/docs/api/route/api-reference.md) 的 `use_lit` 從 0 到 1，預設 0，調高可偏好照明路段。[成本實作](https://github.com/valhalla/valhalla/blob/master/src/sif/pedestriancost.cc) 使用路段照明旗標，無法直接讀取市府燈點 CSV。若需保留未知狀態，可另以市府圖層比較候選路線，並列繞行距離與資料未知比例。靜態網站需另接路由服務或預先算好路線。
3. **資料不足時只呈現已知資訊。** 澎湖及其他缺少逐燈清冊的地區，先顯示有來源的燈點與一般步行路線。樹木與植被另作環境圖層。燈具可能停用，樹高也不能代表遮光程度。未經夜間實測，不提供照度、治安評分或安全保證。

其他 GitHub 參考包括 [LitPath](https://github.com/ashlibel/LitPath) 的舊金山步行路網、照明標記覆蓋率與雙路線比較，以及 [OSMStreetLight](https://github.com/sb12/OSMStreetLight) 的燈具標記視覺化。兩者程式授權未確認。臺北樹籍整理可參考 [taipei-trees-data](https://github.com/u8901006/taipei-trees-data)，其 README 明列尚無程式授權檔。
