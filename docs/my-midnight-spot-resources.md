# My Midnight Spot｜可重用資源與授權

台北試片採用 [three@0.187.0](https://www.npmjs.com/package/three/v/0.187.0) 原版，MIT，© 2010–2026 three.js authors。授權全文在 `apps/my-midnight-spot/node_modules/three/LICENSE`，已核對本機建置輸出 `dist/vendor/three-license.txt` 也附上全文。101 主塔、燈光與煙火自製，第二版已採用 OSM 道路與建築、內政部地形。未匯入他人範例程式或材質。詳見[信義區實作、顯名與限制](../apps/my-midnight-spot/tools/xinyi.md)。後續新增素材時，逐項記下來源、版本、作者、修改、再分發與照片匯出條件及通知檔位置。

## 台北試片的開源調查與下一步

以下是可重現的研究線索與實驗建議，尚未量測手機效能。先拍同一鏡頭、同一演出時間的基準圖，每輪只改一項，記錄幀時間、繪圖呼叫數和三角形數，並放大比較塔尖、樹冠與稜線。

| 看到的問題 | 參考實作與建議實驗 |
| --- | --- |
| 靜止取景仍耗電 | [Migu 的靜幀策略](https://github.com/ianlkl11234s/mini-taiwan-terrain/blob/6c6fe3971d68ab2c281e3a47b4778bd308a7a966/README.md#L25)在互動或動畫期間連續渲染。試做鏡頭停穩且演出結束後只補一張清晰影像，旋轉、縮放、改尺寸、重播與快門都能喚醒。 |
| 街燈、樓房、路樹太多 | 用 [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) 按街廓、幾何、材質與細節層級分批。共用模型可減少繪圖呼叫，但每棵樹仍有三角形成本。先看批次數，再決定是否減面。 |
| 轉鏡時樹冠跳動 | [EZ-Tree 的 generateLODs](https://github.com/dgreenheck/ez-tree/blob/dcf309bd86bd521083d9c70f01f2de45fdc7c457/README.md#L45-L69) 讓各級共用樹形骨架，遠處減少枝幹切面，葉片減量並放大。試用 [Three.js LOD](https://threejs.org/docs/pages/LOD.html) 的 hysteresis 拉開切入和切出距離。以本景的畫面占比校準距離，來回縮放檢查是否閃爍。 |
| 分塊山坡出現裂縫 | 真實地形加入後，先讓相鄰網格共用相同邊界採樣，再用 [meshoptimizer 的 SimplifyLockBorder](https://github.com/zeux/meshoptimizer/blob/67a14bf4845963b35b67f857234ab3baf62260d9/README.md#L657) 離線鎖邊減面。遠山先用低面稜線與霧色，避免為模糊效果多做全螢幕運算。 |
| 煙火轉到側面像紙片 | [toddegray 的球形散射](https://github.com/toddegray/fireworks/blob/665712e65d932fcd1e3f98878cada7e7ec0f9a14/README.md#L24-L26) 結合阻力與重力。以固定種子和時間抽樣三維軌跡，從正、側兩面檢查深度。若只有煙火高潮掉幀，先縮短尾跡並減少透明粒子重疊，保留 101 剪影。 |

## 引擎與美術清單

| 用途 | 來源與授權 | 本案用途 |
| --- | --- | --- |
| 基礎 3D 引擎、相機、截圖 | [Three.js / MIT](https://github.com/mrdoob/three.js/blob/dev/LICENSE)；[OrbitControls](https://threejs.org/docs/pages/OrbitControls.html)；[canvas 截圖](https://threejs.org/manual/pages/tips.html) | **已採用引擎**。相機與截圖文件供實作參照。 |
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
| [OSM](https://www.openstreetmap.org/copyright) ／ [Overture Buildings](https://docs.overturemaps.org/guides/buildings/) | 建物資料 ODbL；保留來源署名，並檢查衍生資料庫相同授權要求 | 後續多城市時用少量輪廓與可取得的高度／樓層；第二版已統計 OSM 高度欄位，未使用 Overture。採資料下載，不抓公開地圖圖磚，不把估算當測量。 |
| [OSM2World](https://github.com/tordanik/OSM2World/blob/master/LICENSE.txt) | 目前主分支程式 MIT；OSM 資料與外部預設材質／模型分別適用自己的授權 | 可做離線「輪廓→3D」快速試片。正式成品若採用，須鎖定所用版本與素材授權；首版用原創幾何，無需整套地圖轉換器。 |
| [sheethub/tpe3d](https://github.com/sheethub/tpe3d) ／ [ronnywang/taipei-3d-building](https://github.com/ronnywang/taipei-3d-building) | 台灣社群把歷史的臺北近似 3D 模型轉成 GeoJSON 的先例；目前未核實原始批次資料有效授權與再分發條件 | **參考而不匯入**歷史模型、程式、轉檔產物或非官方備份。不能因 GitHub 可看就當作可用網格。 |

**第一版原始評估（第二版現況見頁首）：** 原創 101＋原創簡化山稜先做快門試片；如果實機上看不出象山與信義的相對關係，再用官方 DTM 裁一小塊校正山形。只有街廓過於空泛才加北市輪廓。再往後才評估 ODbL 城市資料或自動生成。第一版的乾淨 PNG 優先用自有／可自由匯出的素材；若使用需署名的資料，先確定署名方式也涵蓋輸出的照片，不能預設作品頁寫一行就夠。
