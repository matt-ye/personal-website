# 信義區微縮街景圖資評估與候選清單

V12 已加入 [OSM 道路屬性、行穿線及號誌點](lanes.md)。[市府計畫道路寬度](roads-research.md)仍保留作後續校準。

V11 已加入[人行空橋](skywalk.md)與[百貨裙樓](podiums.md)，其他高架道路仍待評估。

V10 已整合行道樹、路燈、建照套繪及使用執照摘要。下方保留 V9 研究時的排序。當時未用的項目包括公園樹、Overture 建物分部、空橋與高架、道路實寬、森林林型、電塔線纜、照片與街景、衛星配色。保留原有 DTM，沒有引入新的地形圖層。Migu 混合資料包及 GlobalBuildingAtlas 高度暫不納入。另可評估[臺北市都發局三維建物服務](https://udd.gov.taipei/QA/primary-services/urban-measurement)，離線重製及再散布權利未確認。

2026-12-18。優先改善貼近塔身的街道節奏、穿越時的空橋和天際線。先比對北市行道樹和路燈，再校準樓高。保留既有手工地標，遠景維持低面數。以下只核對來源、欄位及文件，尚未下載整區計算覆蓋率或量測真機。成本是相對估計。

## Migu 有可重用的資源嗎？

- 找到 [某處 taiwan-diorama](https://github.com/ianlkl11234s/taiwan-diorama/tree/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b)，內附象山・信義包。其 [來源清冊](https://github.com/ianlkl11234s/taiwan-diorama/blob/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b/data/SOURCE.md) 說明如何排除道路、建物內的樹，如何處理人行空橋、高架、樹冠高和樓高補值。可參考 scripts/p1 的離線預處理、web/gen 的分工與 docs/PERF.md。程式 MIT，若摘用需帶授權。作者明示混合資料包、服務限非商業使用，避免搬用成品包或直接連其 CDN。
- [mini-taipei-tree](https://github.com/ianlkl11234s/mini-taipei-tree) README 標示程式 MIT，可參考歷年清冊比對和胸徑篩選。離冊可能是資料更新，不宜直接解讀為砍除。用市府單期快照重建目前街景。
- [mini-taiwan-terrain](https://github.com/ianlkl11234s/mini-taiwan-terrain) 參考靜止時停止渲染、地形分色。[mini-taiwan-pulse](https://github.com/ianlkl11234s/mini-taiwan-pulse) 參考森林及時間圖層。[gis-map-kit-public](https://github.com/ianlkl11234s/gis-map-kit-public) 查資料源與 PMTiles 分塊。三者在這裡僅作設計索引，外部底圖、金鑰和託管權利另核。

## 資源清單

成本欄依序為開發／手機。低為單一資料清洗或替換現有屬性，中為跨圖層匹配或新增批次，高為逐棟處理、大量紋理或權利審核。「政開」指[政府資料開放授權條款第 1 版](https://data.gov.tw/license)，須顯名。各來源可用性須連同資料版本、圖像與匯出權利重驗。

|排序與來源|欄位、用途及限制|成本|
|---|---|---|
|P0 [北市行道樹與公園樹](https://data.taipei/dataset/detail?id=7a49d00c-a5ff-4a6b-be9e-aaa6dc1ff7e8) 政開|TWD97、樹種、樹高、胸徑、調查日。用 3 至 5 款共享樹型替換等間隔撒點。胸徑不可直接當冠幅，空樹穴不種樹，與山坡植被去重。|低／低|
|P0 [北市路燈位置](https://data.taipei/dataset/detail?id=262e80cf-579c-4bfb-ba73-31621bc84616) 政開|TWD97、燈桿高、燈種、瓦數、數量。近景共用燈桿，遠景合併發光點。光暈限制像素面積，不逐燈投影。瓦數只分亮度級別。|低／低|
|P0 [建築執照套繪圖](https://data.gov.tw/dataset/151936) 政開|TWD97。參考某處樓層校準法，先查可用地上層數及使用執照年份，再依重疊面積匹配。執照範圍可能跨棟，現況與樓高精度未確認。先補原先一律估 12 m 的街廓。|中／低|
|P1 [Overture 建築及分部](https://docs.overturemaps.org/schema/v1.18.0/reference/buildings/building_part/) [授權表](https://docs.overturemaps.org/attribution/)|查 height、min_height、num_floors 等非必填欄。先量與 OSM 重疊率，近景補裙樓和退縮屋頂。按版本及來源核 ODbL、CC BY 等，避免同棟重畫。|中／低至中|
|P1 [OSM 台灣](https://download.geofabrik.de/asia/taiwan.html) [ODbL](https://www.openstreetmap.org/copyright)|優先抽 bridge、layer、footway、covered、軌道、廣場、水體及商業 POI。信義百貨空橋最值得先做。缺標高用估值並檢查穿樓。保留顯名與衍生庫提供管道。|中／低|
|P1 [北市道路寬度](https://data.gov.tw/dataset/137761) 政開|比對路廊及退縮，計畫寬度與實際車道可能不同，先抽查松壽路、信義路。|中／低|
|P1 [內政部 20 m DTM](https://data.gov.tw/dataset/178729) 政開|現有顯示間距 40 m。象山稜線局部回到原始格距，遠處不變，銜接處鎖共邊。無法推算屋頂高度。|低／中|
|P1 [森林林型](https://data.gov.tw/dataset/57873)、[天然植群](https://data.gov.tw/dataset/9930) 政開、[WorldCover](https://esa-worldcover.org/en/data-access) CC BY 4.0|以林型和 10 m 地覆分區調整山坡冠色與密度。優先離線轉遮罩。某處列 Meta × WRI 樹冠高 v2 為 CC BY 4.0，原始版本及台灣覆蓋待核。|中／低|
|P2 [OSM 輸電塔與電線](https://wiki.openstreetmap.org/wiki/Power_networks/Guidelines/Power_lines) ODbL、[台電電桿](https://data.gov.tw/dataset/33305)|區分 power=tower 與 pole。先核信義可見範圍與電桿資料供應現況、授權。若稀少直接跳過，遠景細線容易閃爍。|中／低|
|P2 [信義建築照片例](https://commons.wikimedia.org/wiki/Category:Farglory_Financial_Center)、[Mapillary 街景](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data)|照片逐檔核權，街景 CC BY-SA，另查 API 與快取。優先觀察窗距、材質、屋頂輪廓，自製窗格圖集。排除人臉車牌，直接貼圖和 MV 匯出另審。|高／中|
|P2 [Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2)、[北市 WMTS](https://data.gov.tw/dataset/127496)|衛星可見光 10 m 適合遠山配色，無法看清窗戶。核 Copernicus 修改顯名。WMTS 是否提供可離線重製的正射影像未確認，暫不打包。|中／低，原圖高|
|暫緩 [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas)|ODbL 輪廓可另評估。高度及 LoD1 為 CC BY-NC 4.0，若要保留商用彈性先隔離。|高／中|

## 建議驗收順序

- [ ] 先在 101 周圍 800 m 見方測點位。核 TWD97 分帶與原點，轉為既有東 X、南 Z、5 m 一單位。列每層原始筆數、有效值、重複、空值、落在車道及樓內比例，保留日期和校正方式。
- [ ] 政開、ODbL、其他授權分開記錄與輸出，另核合併庫責任。截圖與影片留來源。建物一對多、年份矛盾先人工抽查，樓高更新同步重建飛行安全高度。
- [ ] 固定同一首歌、同一運鏡與亂數種子，在街角、俯拍、象山、低空穿越各測開關前後。比較下載量、首屏、記憶體、繪製呼叫、GPU 幀時間與音畫同步。新增資料按街廓合批，載入前離線裁切，手機遠處先關燈暈、線纜與屋頂設備。
- [ ] 建議門檻為目標手機 30 fps，95 百分位幀時間約 33 ms 以內。若基線已超標，先要求新增層不惡化，再降低遠景細節。未通過先保留純屬性改進。這是目標，實測未確認。
