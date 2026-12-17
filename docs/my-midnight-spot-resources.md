# My Midnight Spot｜可重用資源與授權

此清單是初選，**沒有匯入套件、程式或 3D 資產**。每一次實際採用前，應在 PR 記下 upstream URL、版本／commit、授權、原作者、是否有修改、匯出／再分發限制以及通知檔位置；不能用 repo 的 MIT 代替檢查其中的圖片、字型、音效或模型。

| 用途 | 來源與授權 | 本案用途 |
| --- | --- | --- |
| 基礎 3D 引擎、相機、截圖 | [Three.js / MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE)；[OrbitControls](https://threejs.org/docs/pages/OrbitControls.html)；[canvas 截圖](https://threejs.org/manual/pages/tips.html) | **採用候選**。當作依賴、鎖定版本；只從作品頁載入。 |
| 3D 煙火 | [toddegray/fireworks](https://github.com/toddegray/fireworks)，MIT，Three.js GPU 粒子 | **程式參考**。借粒子批次與尾跡想法；不先搬整套 renderer、全屏後製或素材。若實際採用程式碼片段，連同 MIT 聲明保留。 |
| 台灣地形、鏡頭飛行 | [Migu 的 mini-taiwan-terrain](https://github.com/ianlkl11234s/mini-taiwan-terrain)，MIT | **可挑程式碼參考，非 SOMEWHERE 本身**。可看地形、鏡頭過渡與閒置時的渲染設計。地形圖磚、資料集與 CDN 另有來源和條件，不把程式碼授權套用到資料或外部託管。 |
| 城市裝飾 | [Kenney City Kit (Commercial)](https://kenney.nl/assets/city-kit-commercial)，CC0 | **備選素材**。適合低模背景建物；只挑符合畫風、尺寸和輸出要求的物件，自行配色。 |
| 天空／補充材質 | [Poly Haven](https://polyhaven.com/license)，資產 CC0 | **備選素材**。原創配色已足夠時不載入；材質若採用，須壓縮並記錄個別資產來源，不打包整庫。 |
| 已收藏：植被／山坡 | [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) 與 [maxliebscher/threejs-procedural-rocks-cliffs](https://github.com/maxliebscher/threejs-procedural-rocks-cliffs)，MIT | 已在公開 Stars 找到。可試產少量樹木或象山岩稜，再離線匯出；不要把生成器整套塞進跑煙火的手機頁面。 |
| 台北 101 網格 | [Amyyu](https://sketchfab.com/3d-models/taipei-101-68c35d4322ab4360a20feee6d8367526)、[NanoRay](https://sketchfab.com/3d-models/taipei-101-3ad8ae3d456f425a9602166f35bf0d6e)；頁面標示 CC Attribution | **備案，不是已納入**。使用前逐項核對作者、授權版本、檔案、紋理／商標、面數與縮圖；保留應需署名並標示修改。先做原創分段剪影較簡單。 |
| 體驗參考 | [First Snow](https://pocket-astrolabe-taipei.z-praeger.chatgpt.site/globe/)；[某處 · SOMEWHERE](https://somewhere.itsmigu.com/web/) | **僅參考，勿複製**。已看到 SOMEWHERE 的地圖、隨機選點與微縮生成介面，但未驗證同一作品的來源 repo／授權，不能把作者其他 MIT repo 當成其授權。 |

建議先只挑 **Three.js＋原創幾何**，把第三方依賴降到最低。已確認 Three.js、EZ-Tree 與岩稜產生器在現有公開 Stars。若要補收藏，第一個是 `toddegray/fireworks`（補煙火的缺口）；`mini-taiwan-terrain` 等需要第二地景再考慮。未新增收藏。

## Migu 專案：能借哪一層

| 專案 | 已核對的授權與來歷 | 對這個作品的用法 |
| --- | --- | --- |
| [某處 · SOMEWHERE](https://somewhere.itsmigu.com/web/) | 看到了地圖框選、隨機選點與生成介面；未能核實同一作品可用的原始碼與授權 | 借「裁一塊地景」的想法；**不複製**程式、模型、資料、介面美術或圖磚。下列 repo 的 MIT 不會延伸到這個作品。 |
| [mini-taiwan-terrain](https://github.com/ianlkl11234s/mini-taiwan-terrain#授權與致謝) | 程式 MIT，README 明列 fork [kaolti/monolith-terrain](https://github.com/kaolti/monolith-terrain)（MIT）；把上游 AWS Terrain Tiles 換成 NLSC 2024 年 20 m DTM，並自行烘焙。圖磚不在 git，其他地圖圖層各有來源 | **最值得借**：預設視角與過場、只有互動時持續渲染、停下來畫清晰靜格。只參考必要片段；實際搬程式須保留上游聲明，資料不用作者 CDN。 |
| [globe-custom-layers](https://github.com/ianlkl11234s/globe-custom-layers#prerequisites-and-licensing) | 範例程式 MIT；MapLibre 是 BSD-3-Clause、Mapbox 是專有商用條款，範例資料另有授權 | 參考點光批次、發光與效能量測，不需要把全球地圖、Mapbox 或 API token 帶進來。 |
| [Mini Taiwan Pulse](https://github.com/ianlkl11234s/mini-taiwan-pulse) | 程式 MIT；各即時資料來源條款分開看 | 只參考圖層拆分與效能取捨。不是地標網格來源，不導入即時資料。 |
| [水光之間 · quiet-places](https://github.com/ianlkl11234s/quiet-places) | 公開 repo，但目前未找到可重用授權 | 只看水面波紋與反光的風格；淡水站再評估，自寫或另找可授權素材。 |

## 台灣地形、建築與程序生成的替代來源

| 來源 | 授權／狀態 | 建議用途和限制 |
| --- | --- | --- |
| [內政部 2026 全台 20 m DTM](https://data.gov.tw/dataset/178729) | [政府資料開放授權條款第 1 版](https://data.gov.tw/license)，須顯名，非商標授權 | **實際地形首選**。只裁象山與信義周邊，離線簡化成小網格或 GLB，再同源載入。20 m 是取樣間距，不是測量精度，適合山稜，不足以做建物、步道台階或逐棟真高。 |
| [國土測繪中心 114 年三維建物成果](https://www.nlsc.gov.tw/NLSC_Content.aspx?n=11987&s=339861&sms=9680) | 官方付費申購／服務，部分更新範圍含臺北市；再發布條件未核實 | **參考原型，不放進開源 repo 或下載照片。** 可瀏覽、可購買或有網路服務，都不代表可把 mesh 拷貝到自己的服務；如需正式使用另查特定圖幅、使用同意書與照片匯出條款。 |
| [臺北市建築執照套繪圖](https://data.gov.tw/dataset/151936) | 政府資料開放授權第 1 版；TWD97 SHP，目錄列樓層欄位 | **街廓第二選項**。裁小區、抽樣檢查品質、以樓層推估背景量體。不是完整現況實測，也不是現成 3D；缺值標成估算，不用它生成 101 主模型。 |
| [信義區街道漫遊](https://github.com/POUND0423/GAT-Taiwan-Pound/blob/main/ATTRIBUTION.md) | 專案作者明列衍生 city/roads JSON 為 ODbL 1.0；Three.js MIT；自有程式、美術沒有通用授權 | 很直接的本地先例：OSM 輪廓＋估算高度＋Three.js 鳥瞰。可研究資料拆法，但不複製整站或材質；原始 OSM 日期不明。如果要用 ODbL 資料，先確認可交付衍生資料庫與照片署名的方式。 |
| [OSM](https://www.openstreetmap.org/copyright) ／ [Overture Buildings](https://docs.overturemaps.org/guides/buildings/) | 建物資料 ODbL；保留來源署名，並檢查衍生資料庫相同授權要求 | 後續多城市時用少量輪廓與可取得的高度／樓層；未核實信義區高度覆蓋。採資料下載，不抓公開地圖圖磚，不把估算當測量。 |
| [OSM2World](https://github.com/tordanik/OSM2World/blob/master/LICENSE.txt) | 目前主分支程式 MIT；OSM 資料與外部預設材質／模型分別適用自己的授權 | 可做離線「輪廓→3D」快速試片。正式成品若採用，須鎖定所用版本與素材授權；首版用原創幾何，無需整套地圖轉換器。 |
| [sheethub/tpe3d](https://github.com/sheethub/tpe3d) ／ [ronnywang/taipei-3d-building](https://github.com/ronnywang/taipei-3d-building) | 台灣社群把歷史的臺北近似 3D 模型轉成 GeoJSON 的先例；目前未核實原始批次資料有效授權與再分發條件 | **參考而不匯入**歷史模型、程式、轉檔產物或非官方備份。不能因 GitHub 可看就當作可用網格。 |

**採用順序：** 原創 101＋原創簡化山稜先做快門試片；如果實機上看不出象山與信義的相對關係，再用官方 DTM 裁一小塊校正山形。只有街廓過於空泛才加北市輪廓。再往後才評估 ODbL 城市資料或自動生成。第一版的乾淨 PNG 優先用自有／可自由匯出的素材；若使用需署名的資料，先確定署名方式也涵蓋輸出的照片，不能預設作品頁寫一行就夠。
