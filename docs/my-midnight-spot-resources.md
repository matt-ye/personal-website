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

建議先只挑 **Three.js＋原創幾何**，把第三方依賴降到最低。若有必要補收藏，優先核對 `mrdoob/three.js`、`toddegray/fireworks`、`ianlkl11234s/mini-taiwan-terrain` 是否已收藏；素材網站直接用此清單，不需要勉強加進 Stars。