# My Midnight Spot｜開發交接與示意圖
2026-12-21 · 台北、淡水與澎湖試片已可執行。下方 Mermaid 和完整模組樹描述正式版規劃。

## 選單重組與浮動搖桿（2026-12-29）

畫面就是整頁，按鈕浮在上面。常駐的是離開、地點、看／飛／闖關、播放、拍照、設定，其餘都在同一張面板裡，由 `src/menu35.js` 依 `data-sheet` 切換。鏡位分組寫在該檔的 `groups`，新增地點時要補一列。按鈕 id 沿用舊版，煙火、飛行與 MV 的接線不變。

直接開網址會靜音自動運鏡。加 `still` 停在定格；系統設定減少動態時維持靜態照片。

手機左下、右下整塊都是搖桿區，右桿一次只認升降或轉向，規則在 `src/stick34.js`。

驗收：先 `npm run build`、`node preview.mjs`，再執行 `node smoke-run.cjs menu-smoke.cjs`。這支只用看得到的按鈕操作。其他 `*-smoke.cjs` 也改由 `smoke-run.cjs` 執行，需要 `playwright-core`。

## 九站共用夜色（2026-12-29）

`src/palette36.js` 是共用色票。`tour26.js` 蓋好場景後呼叫 `unify(model)`，把大面積的牆、地面和草地收進台北站的夜色；燈、窗、細線和高彩度的地標玻璃保留原色。新景點走 `tour26.js` 就會自動套用。

大稻埕的煙火照地強度另外降為 0.4。設定裡的舊版連結和版本編號只在網址帶 `?stats` 或舊版參數時出現。

檢查用 `node check-palette36.mjs`。比較九站時要停在同一秒，煙火顏色才不會干擾判斷。

## 鏡位與運鏡（2026-12-29）

`src/spots36.js` 是九站 92 個鏡位的唯一名單，管中英文名稱、順序、分組和是否出現按鈕。名稱要是真實地點，或畫面裡看得到的主角。座標仍在各場景檔；沒列進名單的舊鏡位只供卡點剪接和舊連結使用。淡水 boulevard 對準中正路二段（OSM 道路 87103518）。

九站自動運鏡共用 `src/director.js` 的九段鏡頭。每站用 `stage` 調整半徑、高度、注視點；六個共用場景另有 `homes` 和 `arc`，鏡頭在觀眾側來回擺動，不繞到地標背後。從很遠的鏡位啟動時會直接切到煙火前。

檢查用 `node check-spots36.mjs`。

## 街景燈光與車流（2026-12-30）

`src/night37.js` 供夢時代、義大、南院、真愛碼頭共用：路燈光暈、道路車流、夢時代輕軌。位置只由時鐘決定，暫停、拖曳與重播結果相同。車道取自各場景已有的 OSM 道路；有對向道路並行的視為單行道，其餘雙向，靠右行駛。車輛沒有號誌，路口可能交會。

`src/region28.js` 的窗光改在牆面著色後才加上，先前被深色牆面乘暗。夢時代遠景由 `tools/skyline37.py` 產生：高雄高樓與 85 大樓依真實方位縮在街區外緣，從摩天輪看去的方位與視角大小正確，離開摩天輪越遠越有偏差。夢時代站月台依 OSM 兩塊雨棚的位置建模，外觀為示意；樓高未標註的建物與亮燈的窗仍是示意。

減少動態效果時的靜態照片，六個共用場景已於這一版重拍。

檢查用 `node check-night37.mjs`。

## 第二十一版現場操作

沿用下方建置步驟。開[海上花火循環](http://127.0.0.1:4178/?scene=penghu&play=1&loop=1)或[燈光秀特寫](http://127.0.0.1:4178/?scene=penghu&view=formation&play=1&loop=1)。取消「無人機燈光秀」可只看煙火，網址加 &solo 效果相同。開 [V20](http://127.0.0.1:4178/?scene=penghu&v20) 回看舊模型。兩版都可加 &view=street 或 &view=bridge，開場定格在 29.05 秒。

除 V20 驗收外，另執行 node check-skyshow21.mjs。遊戲支線見[一鏡穿城](midnight-missions.md)，尚未實作。

## 第二十版現場操作

在 apps/my-midnight-spot 執行 npm run build 和 node preview.mjs。開 [澎湖](http://127.0.0.1:4178/?scene=penghu) 看終章，按重播從頭看。也可以直接看[自動循環](http://127.0.0.1:4178/?scene=penghu&cinema)或[追尾穿橋](http://127.0.0.1:4178/?scene=penghu&flyby&pov=chase)。用頁首三站切換，換站後需重選本機音樂。

執行 node check-penghu.mjs 和 node check-penghu-score.mjs。以 Playwright CLI 在預覽站執行 run-code --filename=places-smoke.cjs，另回歸 tamsui-smoke.cjs 和 smoke.cjs。圖資重建見[馬公說明](../apps/my-midnight-spot/tools/magong20.md)。

## 第十九版現場操作

開 /?scene=tamsui&view=mangrove 看挖子尾，改成 boulevard 看路燈和行道樹，marina 看停泊船。按「繼續」看倒影移動。V18 的橋頭與渡輪鏡位仍在。完整比較見[開發誌](my-midnight-spot-devlog.md)。

在 apps/my-midnight-spot 執行 npm run build、node check-riverlights.mjs、node check-estuary.mjs、node check-tamsui.mjs，再以 Playwright CLI 執行 tamsui-smoke.cjs。更新圖資需依 [lamps19](../apps/my-midnight-spot/tools/lamps19.md) 和 [trees19](../apps/my-midnight-spot/tools/trees19.md) 重建。下一站使用[馬公覆蓋率抽查及候選來源](midnight-lighting-vegetation.md)。

## 第十八版現場操作

開 /?scene=tamsui&view=north 看淡水橋頭，改成 south 看八里端，ferry 看第 29.05 秒的渡輪。按「循環播放」再「繼續」即可目視檢查渡輪與車流跨過第 32 秒。其餘操作沿用 V17。

建置後跑 node check-estuary.mjs、node check-tamsui.mjs 和 tamsui-smoke.cjs。若更換 tamsui.json，必須同步重建 terrain18.json 並重核 span18.js 的四條道路索引與端點。詳見[開發誌](my-midnight-spot-devlog.md)。

## 第十七版現場操作

開 /?scene=tamsui 看第 29.05 秒，按「重播」從頭看。選「八里左岸」看引橋，「漁人碼頭」看情人橋。/?scene=tamsui&cinema 直接隨機循環。/?scene=tamsui&walk 進入手動橋下試飛，按 W 或推左搖桿向前。/?scene=tamsui&flyby&pov=chase 用示範曲自動跟拍。頁首切換城市時會重置播放和本機選曲。減少動態效果時改顯示各站靜態圖。

在 apps/my-midnight-spot 執行 npm run build、node check-tamsui.mjs，另開 node preview.mjs。用 Playwright CLI 開啟 http://127.0.0.1:4178/ 後執行 run-code --filename=tamsui-smoke.cjs。詳見[開發誌](my-midnight-spot-devlog.md)與[參考紀錄](../apps/my-midnight-spot/tools/tamsui-film.md)。

## 第十六版現場操作

開 `/?glass&dark` 直接看關燈後的塔身第 7.35 秒，按「繼續」或拖曳時間軸到第 14.85、17.85 秒。開 `/?glass&skyline` 看鄰棟剪影。獨立展示可用 `/tower.html?view=2&show`。台北篇至此收尾。後續選址參見[台灣](midnight-taiwan.md)、[海外](midnight-world.md)、[共用圖資](midnight-geodata.md)。

跑 node check-mirror16.mjs 驗證交點、移動視角、清場與兩種紋理尺寸，另跑 exhibit-smoke.cjs 驗證無街區展示頁。

## 第十五版現場操作

- 開 `/?walk` 手動穿越，W 前進、S 後退、Q 降、E 升，手機用雙桿。開 `/?flyby&pov=chase` 看 MV 跟拍，`/?cinema&pov=front` 看自動運鏡正面機位。
- 開 `/?drone` 點地圖選屋頂，再按「飛往屋頂」。也能在空中找平坦處，按「原地降落」。地圖和測距只供模型互動，不提供真實飛行判斷。

執行 node check-contact15.mjs、node check-rig15.mjs、node check-drone.mjs。Playwright CLI 跑 roof-smoke.cjs 驗收橋內頂棚、選點、返降與視角切換。新增建築碰撞面請沿用無索引、只平移的幾何批次。

## 第十四版現場操作

開 `/?drone&sky=stars` 看後方跟拍，按「降落」前往世貿一館。按「懸停」等煙火、按「續飛」接回，或按「暫停」連演出一起停。可切正面或機上視角。開 `/?junction` 與 `/?junction&v13` 對照第 6.4 秒，夜色有深夜、澄澈星空和暮色。

在 app 目錄跑 node check-traffic13.mjs、node check-drone.mjs、node check-sky14.mjs，再用 Playwright CLI 跑 pilot-smoke.cjs。測試相機懸停、時間是否前進、全場暫停、降落起飛與四種視窗。發佈請從乾淨目錄建置，避免帶入本機 dist 暫存資料。

## 第十三版 · 展示模式、車隊與空橋追塔

- 開 `/tower.html?view=2` 看三脊，`?view=4` 看塔冠，加入 `&night`、`&show` 或 `&spin`。按版本鍵比對。城市用 `/?junction` 選路口，加 `&v12` 比較舊模型與車流。7.5 秒看排隊，8 至 11 秒看起步，18 至 20 秒看右轉。開 `/?flyby` 看前三段空橋鏡頭。
- 跑 `node check-tower.mjs`、`node check-traffic13.mjs`、`node check-mv.mjs` 與 `exhibit-smoke.cjs`（Playwright CLI）。修改路線時注意保留完整車次和端點漸入，避免循環或手機車數限制引起跳車。

## 第十二版 · 車道、立體車流與空橋內低飛

- 開 `/?junction` 按繼續看信義路五段與松智路車流，`/?junction&v11` 同鏡位切回舊道路，`/?flyby` 先走橋內。
- 重建時核對 [lanes.json 索引](../apps/my-midnight-spot/tools/lanes.md)。執行 `node check-roads.mjs` 驗證兩種車隊規模、示範路口紅燈與循環，`node check-mv.mjs` 驗證橋面、欄杆及橫樑淨空。

## 第十一版 · 空橋和裙樓

- 本機開 `/?flyby` 看快速穿越，瀏覽器阻擋自動播放時按「繼續」。選「空橋」切到固定構圖。用 `/?bridge&v10` 和 `/?bridge` 比較相同鏡位，附加 `&stats` 看繪製成本。
- 更新地圖時依[步道](../apps/my-midnight-spot/tools/skywalk.md)與[裙樓](../apps/my-midnight-spot/tools/podiums.md)重新產生兩份 JSON，確認靠牆走道與門位。跑 `node check-bounds.mjs` 及 `node check-mv.mjs` 後再試飛兩段低空鏡頭，查看欄杆、雨遮及植栽有無穿模。一般飛行的保守高度限制仍保留。

## 第十版 · 清冊街景、熄燈與倒影

- 讀取 heights10、trees10、lamps10 三份 JSON。更動 xinyi.json 時必須重新配對索引與遮罩。資料來源與重建步驟見 [樓高](../apps/my-midnight-spot/tools/heights10.md)、[樹](../apps/my-midnight-spot/tools/trees10.md)、[路燈](../apps/my-midnight-spot/tools/lamps10.md)。正式打包請在乾淨的建置目錄進行，只發布應用與 vendor，不發布本機暫存及原始資料。
- 新增 node check-streets.mjs 及 Playwright CLI run-code --filename=streets-smoke.cjs，並在 check-bounds.mjs 套用更新高度。切換建築燈光時檢查定格時間、來回畫面與播放延續。實機耗電未確認。
- 25 秒示範依次為信義路、街廓、倒影、空拍、望象山，第六秒關燈。各鏡位擷取原演出第 0–4、4–9、9–16、20–24、27–32 秒，配上相同鏡位計算的煙火音效。

## 第九版 · 音樂驅動 MV

- src/mv.js 處理 Blob URL 釋放、音檔中繼資料、拍格與三種鏡位。採歌曲時間為準，64 拍對應原演出 32 秒，整首歌播完才檢查循環。退出時用原順序還原煙火 cue。單鏡頭沿用飛行限制。視覺固定拍格，音效沿用距離傳播。
- src/beat-worker.js 呼叫 src/beat.js。用起音強度與低頻變化估算固定 4/4 拍。開頭 4 MiB 的解碼若失敗，能播放的曲目提供 120 BPM 手動起點。資料夾應以 HTTP 服務並允許同源 Worker、Blob 音訊與 MP3。配樂與影像署名見[素材清冊](../apps/my-midnight-spot/tools/demo.md)。
- 建置後跑 node check-beat.mjs 及 node check-mv.mjs，驗證合成鼓點、鏡位、粒子上限。另以 Playwright CLI run-code --filename=mv-smoke.cjs 驗證示範曲、選檔、三種鏡頭、拍照、跨輪、無效檔、英文手機尺寸。手機實機未確認。街景圖資只做[研究](../apps/my-midnight-spot/tools/maps9.md)。

## 第八版 · 煙火音效

- src/patterns.js 標記聲音種類，src/sound.js 將同時同類齊射合併，跟隨 cue.time 的洗牌結果。按目前鏡位檢查聲波抵達時間。換鏡、洗牌與循環保留傳播中的聲音，手動跳段與重播則清除。單輪結尾允許傳完最後一波。
- src/listener.js 在手勢後建立音訊環境，定格和切到背景時暫停。重複使用七組 24 kHz 單聲道樣本，手機限制十聲部，桌機十八聲部，密集扇面保留兩個位置給其他音效。預設靜音。使用者自行選曲與配樂快切見 [#375](https://github.com/matt-ye/personal-website/issues/375)，未納入 V8。
- 執行 node check-sound.mjs 測試音色、距離、移動、跨輪與清除。Playwright CLI run-code --filename=sound-smoke.cjs 比對塔身與空拍首聲，檢查定格、繼續及靜音。手機實機、裝置輸出延遲與耗電未確認。詳見[八版開發誌](./my-midnight-spot-devlog.md)。

## 第七版 · 天空、薄霧與餘煙

- src/atmosphere.js 啟動時產生 256 × 256 單通道循環雜訊。兩層天空取樣與煙共用一張貼圖。暖霞集中在地平線，距離霧密度由 0.00155 降到 0.00135，保留山形。播放時雲層持續移動，暫停拖曳時按時間重建。
- src/smoke.js 取用煙火重新排列後的發射時間、位置、速度與色彩。每團煙最多存留 5.6 秒，跳段保留最多 0.65 秒交疊。使用單批透明平面，手機上限 32 片、桌機 80 片，滿載時優先保留較新的煙。屬視覺近似，沒有流體模擬。增添煙火類型時需檢查依發射粒子數分組的抽樣規則。
- 執行 node check-atmosphere.mjs 驗證上限、風向、再照明和消散。另用下方三組 Playwright 測試驗證操作與截圖。實機長時間耗電及幀率未確認。

## 第六版 · 自動運鏡與連續播放

- （2026-12-29 起九站共用，見「鏡位與運鏡」）src/director.js 以原始段落 ID 選取九種路徑，控制繞塔半徑、海拔相對高度、注視高度與角速度。鏡頭靠阻尼平滑接近下一段目標，沿用飛行邊界。換序不會把鏡頭送回起點。新增段落時需補運鏡設定。
- src/main.js 分開演出時間、運鏡和車流的進度。播放中拖曳時間軸不再定格。洗牌將原段落移到新位置，保留段內進度，當輪可能略過新位置之前的段落；後續完整輪次仍各播九段。一般入口預設手動；?cinema 進入自動連播，搭配 ?cinema&en 切英文。
- src/show.js 跳段時在原有緩衝區保留上一段餘光，最多 0.36 秒。大量粒子交疊時分配新舊兩段的繪製額度，快速跳段僅保留一層。一般運行與連續跳段峰值須分開看。
- 執行 node check-director.mjs 驗證九輪亂序的 81 段構圖與 900 幀跳段緩衝區。沿用下方建置與預覽流程，額外以 Playwright CLI run-code --filename=auto-smoke.cjs 驗證連播入口、跳段、變速、切換隨機、跨輪、定格拍照、手動接手和減少動態備案。Chrome 390×844 模擬已測，手機實機幀率與電量仍未確認。

## 第五版 · 空拍與洗牌

- src/flight.js 接管飛行輸入，與演出共用一個動畫迴圈。保持定格時可移動，沒有輸入時停止畫面更新。透過四向平移、升降與獨立俯仰取景，鏡頭不翻滾。切回環繞會還原先前的相機與窗格 LOD。桌機與手機操作見[產品規格](./my-midnight-spot-spec.md)。
- src/flight-bounds.js 在第一次切入飛行時建立保守高度表。水平半徑 1,800 公尺，最高 1,150 公尺，均為模型比例。高度相對 101 基地基準面，距塔為水平距離，方位從北順時針起算。靠近障礙時自動抬升，離開後需自行下降。窄巷可能因相鄰樓房而限制下降。飛出裁切區或背向 101 時可能看到遠端資料邊界。
- src/playlist.js 每九輪重新隨機映射九個段落，將同一條交錯路徑按與九互質的步長平移，形成拉丁方。每輪各段一次，每組九輪各段在各位置一次，跨輪含組界不連播同一段。組內 72 次段間轉場涵蓋 63 種有向配對，無法保證所有配對唯一。限制適用連續完整播放，手動跳段或重開頁面不計入。
- src/show.js 按段落平移發射時刻，保留上一段火星尾跡；亂序最後 0.42 秒淡出。車流仍使用本輪 32 秒連續時間，沒有依選段重新抽速。隨機預設關閉。

在 app 目錄執行 node check-bounds.mjs、node check-playlist.mjs、node check-show.mjs。驗 41,652 個建物頂點、18,360 輪、全部 72 種不同段落的銜接。每秒 60 次取樣峰值為桌機 994 顆、精簡版 372 顆。建置與啟動預覽後，按下方 Playwright CLI 步驟先跑 smoke.cjs，再跑 flight-smoke.cjs，最後關閉瀏覽器。後者限 Chromium，涵蓋鍵盤飛行、還原構圖、雙觸點、定格快門與隨機跨輪。iPhone 和 Android 真機、長時間操作與發熱仍未確認。

## 第四版 · 32 秒循環與跨城市效果

[兩年長片觀察](../apps/my-midnight-spot/tools/years.md) · [效果與編排](../apps/my-midnight-spot/tools/fireworks.md)。點選段落直接播放，手動拖曳定格。循環預設關閉，播放中切換可決定本輪結束後繼續或停下。塔冠與天線收細，八段塔身和底座沿用第三版。

在 app 目錄跑 `node check-show.mjs`，再照下方本機流程建置與執行 smoke.cjs。第四版另驗首尾幀像素、選段播放、循環跨界及關閉後停播。單次 Chrome 390×844 模擬通過，尚未驗真機長時間耗電。下方第三版秒數與效能為歷史記錄。

## 第三版 · 20 秒煙火與街景

[塔身參考與模型取捨](../apps/my-midnight-spot/tools/tower.md) · [影片採樣、演出時間軸與下一輪待辦](../apps/my-midnight-spot/tools/fireworks.md) · [圖資與顯名](../apps/my-midnight-spot/tools/xinyi.md)

- 主塔依八段平台配置煙火。南山廣場以[開發方的合掌概念及遮陽板](https://nsp.taipeinanshanplaza.com.tw/about/20)和[設計方的量體說明](https://www.mjd.co.jp/projects/27998/)拆分辦公塔、階梯商場，塔頂以 272 公尺呈現，原始 OSM 高度標記為 273 公尺。世貿一館參考[正面照片](https://cloudcdn.taiwantradeshows.com.tw/2023/timtos/download/sponsor-physical.pdf#page=59)加上暖色外牆、屋頂採光帶與雨遮。[君悅](https://top.energypark.org.tw/topfirm/award/102/Download/%E8%A1%A8%E6%8F%9A%E5%A4%A7%E6%9C%83%E5%B0%88%E8%BC%AF%281-4%29-1101.pdf#page=11)和鄰近國貿大樓加密窗列。細節、色彩、世貿樓高皆為美術近似。建物依現有 xinyi.json 起點辨識，換圖資時重新核對。
- 植栽按坡地與道路生成，車流紅白光帶沿道路播放，非真實車速或樹籍。播放、拖曳與拍照共用時間值，暫停時車流亦停。建物接受同一亮度訊號，近處反光較強，沒有逐面光線追蹤、投影或新增雲霧。
- 進入頁面時寬度不超過 720 CSS px 或主要指標為粗略觸控，就用精簡版。預覽寬上限 540 px、演出更新間隔至少 30 ms，輸出仍為 1080×1920。樹冠上限從 2,400 降至 1,050，細窗 LOD 距離從 260 降至 212。裝置轉向保留初始品質。
- Chrome 1280×720 與 390×844 模擬分別重新載入 /?stats，逐一點鏡位並拉到下列時刻。數字為單幀三角形與繪圖呼叫，未測真機幀率或發熱。

| 取景秒數 | 桌面 | 精簡 |
|---|---:|---:|
| 望象山 1.08 | 269,425 / 42 | 207,145 / 40 |
| 塔身 4.70 | 306,036 / 46 | 237,386 / 43 |
| 街廓 10.97 | 323,636 / 50 | 253,846 / 47 |
| 空拍 17.88 | 269,851 / 39 | 203,149 / 35 |

smoke.cjs 另測 4.70 → 10.97 → 4.70 秒的像素重現、演出結束與重播立刻定格。下一輪優先驗 iOS、Android 連拍與長時間播放，再決定是否增加天空散射及雲霧。

## 信義區第二版

[資料、授權與重建說明](../apps/my-midnight-spot/tools/xinyi.md) · [地形校驗](../apps/my-midnight-spot/tools/terrain.md)。新增 src/district.js 處理地理圖層、src/credits.js 寫入 PNG 來源。以下第一版的虛構街廓已被取代。第二版用相同測試順序記錄，1280×720 Chrome，尚未測手機真機。

| 鏡頭 | 全細節三角形 → LOD | 繪圖呼叫 → LOD |
|---|---:|---:|
| 望象山 | 224,853 → 187,833 | 50 → 38 |
| 街廓 | 297,602 → 244,750 | 56 → 46 |
| 空拍 | 246,339 → 192,023 | 49 → 35 |

## 本機試片與重現步驟

在 repo 根目錄執行。使用 Node 24.16.0 驗過。安裝時需要網路，建置後可離線展示。

```powershell
Set-Location apps/my-midnight-spot
npm ci
npm run build
npm run preview
```

開 [本機版](http://127.0.0.1:4178/) 或 [英文試片](http://127.0.0.1:4178/?en)。改完 src 再建置並重整。試片用原生 ES 模組，build.mjs 複製同源 Three.js、OrbitControls 與 MIT 全文到 dist/vendor。未改主站套件。正式雙語路由、SEO、Astro 整合與部署另驗。場景在 src/taipei.js，鏡頭、演出與快門在 src/main.js，介面與靜態分流在 src/index.html。

**測試順序**（預覽運行時另開終端，在 app 目錄使用 Playwright CLI）

```powershell
npx @playwright/cli -s=astra open http://127.0.0.1:4178/ --browser=chrome
npx @playwright/cli -s=astra run-code --filename=smoke.cjs
npx @playwright/cli -s=astra close
```

- Chrome 390×844 模擬通過街廓、播放、定格、相片解碼、下載 midnight.png、換空拍、重播與英文減少動態備案。另測強制 WebGL2 建立失敗，顯示預設照片。減少動態目前只提供靜態下載。第三版樣張取自望象山約 1.08 秒，快門暫停演出，以原鏡頭重畫 1080×1920，關閉預覽後可轉動再拍或繼續。
- 尚缺 iPhone Safari 與 Android Chrome 實機。各記錄機型、系統、瀏覽器、橫直轉向、雙指縮放、連拍五次、背景返回、長按或下載後相簿能否讀取。檢查黑圖、UI 殘留及定格時的塔尖位置。失敗時保留樣張，先試 720×1280，再重測。

### 第一版遠近細節對照（歷史數據）

在 1280×720 桌面 Chrome 各重新載入 [開啟 LOD](http://127.0.0.1:4178/?stats) 與 [保留全部已建立的細節](http://127.0.0.1:4178/?stats&full)，依序按望象山、街廓、空拍，不放煙火。記錄 renderer.info.render 的單幀計數。兩者都保留視錐裁切，最外圈都只有簡模。

| 鏡頭 | 全細節三角形 → LOD | 繪圖呼叫 → LOD |
| --- | ---: | ---: |
| 山邊 | 124,360 → 100,758 | 42 → 31 |
| 街廓 | 119,386 → 98,118 | 39 → 29 |
| 空拍 | 121,256 → 95,844 | 43 → 30 |

每塊 90×90 場景單位。以區塊中心距離 260 切掉窗格與屋頂設備，回程用 8% 遲滯減少來回閃動。保留樓體、少量燈帶和 101，遠山用霧色分層。這只降低提交繪製的工作量，細節仍在記憶體中。整區燈光可能突然切換，同一距離若從不同方向靠近也可能看到不同細節。

**下一輪按瓶頸排序**

1. 同機同鏡位暖機後各跑三輪，分別量旋轉、煙火高潮、快門。記錄每幀間隔中位數與第 95 百分位、按下快門到預覽解碼的時間。建議先以互動第 95 百分位低於 33.3 ms 為試驗目標。靜止時無連續繪製，不混入統計。
2. 若轉動慢，先查街燈與道路常駐面數，改成分區批次並比較切換前後照片。若燈光跳動明顯，改用投影尺寸與分批淡出。樹木近景保留樹冠，遠景合成剪影。真實山形才測鎖邊減面。詳見[開源調查](./my-midnight-spot-resources.md)。
3. 若只在煙火掉幀，分別關掉光暈、縮短尾跡測透明疊畫成本。若只在快門失敗，檢查輸出解析度與記憶體。每次只調一項，保留相同視角、時間、版本與裝置紀錄。

- [產品規格](./my-midnight-spot-spec.md) · [開源與圖資清單](./my-midnight-spot-resources.md)
- **定案：** 台北 101 單場景、全年可玩、純拍照 PNG、不加祝福。不做帳號、定位、付費地圖或即時生城市。
- **部署定案：** 正式體驗用 `midnight.mattye.dev`，既有個人站的 `mattye.dev/projects/my-midnight-spot/` 是轉址入口。程式先留在 `personal-website`、不另開 repo，也不改 Dreamcatcher。

## 1. 使用者流程：取景先於特效

```mermaid
flowchart TD
    A["打開 My Midnight Spot"] --> B{"3D 可用且未要求減少動態？"}
    B -->|否| C["顯示靜態夜景，可下載預設照片"]
    B -->|是| D["載入台北 101 微縮夜景"]
    D --> E["山邊或空拍起點，再自由環繞取景"]
    E --> F["點亮夜空：短煙火，可繼續轉鏡頭"]
    F --> G{"拍攝這一刻？"}
    G -->|拍照| H["用目前鏡頭和時間重畫單幀"]
    H --> I["預覽與儲存乾淨 PNG"]
    G -->|重播| F
    I -->|繼續取景| E
```

先把「不放煙火也能拍出一張正常照片」做成第一個驗收點，避免花時間調煙火卻還不能用手機取景。若即時 3D 載入或 PNG 產出失敗，提供清楚的重試／靜態備案，不顯示成功假訊息。

## 2. 程式骨架：場景、鏡頭、演出、相片分開

```mermaid
flowchart TD
    App["靜態頁：雙語、按鈕、錯誤提示"] --> Runtime["體驗控制器：載入、取景、播放、拍照"]
    Runtime --> Scenes["場景登錄表"]
    Runtime --> Camera["相機：預設、限界、重設"]
    Runtime --> Show["演出：時間軸與粒子效果"]
    Runtime --> Capture["相片：相機快照、時間點、PNG"]
    Runtime --> Fallback["靜態降級：海報與替代文字"]
    Scenes --> Taipei["台北 101：第一站"]
    Scenes -.-> Later["未來：淡水、東京鐵塔"]
    Taipei --> Config["場景資料：資產、座標、鏡頭、煙火配方、署名"]
    Later --> Config
    Config --> Camera
    Config --> Show
    Show --> Capture
    Camera --> Capture
```

建議在同一 repo 裡放獨立靜態 app，預覽與部署只建它，不把 Three.js 灌進個人站全站。以下為候選路徑，落地前以現有 repo 規則和實際 build 為準：

```text
personal-website/
  apps/my-midnight-spot/  # 獨立靜態 app；自己的依賴與 dist
    src/
      ui/                 # 中英文介面、按鈕、靜態 fallback
      scenes/             # registry 與 taipei-101 場景描述
      engine/             # render、camera、show、capture
      effects/            # 畫面效果與可重用粒子行為
    public/assets/        # 同源模型、海報、來源與署名清冊
    tests/                # 場景資料、相機、快門與 fallback
  public/_redirects        # 原個人站轉址；發布階段才新增精準規則
  docs/my-midnight-spot-* # 規格、素材與本交接
```
 
### 新需求要插在哪

| 假如要加… | 開工位置 | 不應碰的地方 |
| --- | --- | --- |
| **新場景：淡水／東京鐵塔** | 在 `scenes/` 加場景描述與 registry 項目、模型／海報與署名；包含 ID、錨點、場景範圍、雙語名稱、鏡頭預設、演出配方和 fallback。 | 不複製 app 或引擎；至少兩個可用場景才顯示選擇／隨機入口。 |
| **新一款煙火** | 先嘗試寫新的時間軸、色盤、位置或粒子參數；只有新增效果行為才進 `effects/`，由 show 引擎呼叫。 | 不在臨時按鈕 handler 加渲染迴圈；特效能重播，且能被停在某一幀拍照。 |
| **更自由的鏡頭** | 由 `camera` 增加模式、限界與手機操作預設，場景只描述起始點和可活動區。 | 不改畫面輸出；切換後仍用相機快照生成照片。 |
| **相片比例／拍照模式** | `capture` 接相機快照、時間點與指定比例後重畫；`ui` 只管理快門與下載結果。 | 不把按鈕、連結、網址或隨手圖磚烙進輸出。若將來用必須標示來源的素材，再確認相片端的署名形式。 |
| **真實地形或額外建物** | 在離線資產製作步驟裁切、簡化，保留原始來源、比例與版次；輸出小型 mesh，再登記到場景。 | 不在手機抓整個台灣的圖磚、即時跑 GIS 或把外部 Tile API key 放進前端。 |

## 3. 資源與授權流向

```mermaid
flowchart LR
    A["自製：101、背景樓群與基礎山稜"] --> E["離線整理：尺度、材質、面數"]
    B["官方 DTM 或建物輪廓：有必要才加入"] --> D{"授權、版本與署名清楚？"}
    C["第三方模型、程式與煙火範例"] --> D
    D -->|否| F["只研究做法，不匯入"]
    D -->|是| E
    E --> G["同源資產與素材清冊"]
    G --> H["場景載入與拍照輸出"]
    H --> I["實機確認比例、黑畫面、授權顯名"]
```

第一刀先用原創剪影和簡化山稜，不讓圖資卡住快門。若確實需要象山的真實輪廓，再用[官方 DTM](https://data.gov.tw/dataset/178729) 離線裁小塊。參考 Migu 的 MIT 鏡頭與渲染做法，不取用《某處》未確認授權的程式或資料。若之後把 app 以開源形式釋出，另請 owner 決定程式與素材各用什麼授權；repo 可公開閱讀不等於自動授權。不為此替整個個人站加授權。

## 4. 從本機到正式網址

```mermaid
flowchart TD
    A["本地 Codex 讀規格與開發規則"] --> B["灰模：101、兩個鏡頭、一張 PNG"]
    B --> C["短煙火、重播、靜態降級"]
    C --> D["獨立功能 PR：建置、瀏覽器與手機驗收"]
    D --> E{"預覽達標，且 owner 同意發布？"}
    E -->|否| B
    E -->|是| F["建立獨立靜態部署並驗證午夜子網域"]
    F --> G["確認 HTTPS、canonical 與中英連結"]
    G --> H["個人站來源路徑轉址至子網域"]
    H --> I["驗證正式版和轉址；異常時回復前版"]
```

1. **本機**：用個人站既有工作樹規則和現在的 Node 版本，依獨立 app 的 lockfile 建置。先跑開發預覽與桌機互動驗證，再用 iPhone Safari／Android Chrome 實拍；瀏覽器模擬不能代替手機的 PNG 儲存測試。
2. **預覽**：同一 GitHub repo 的獨立靜態部署。以 Cloudflare Pages 為建議，獨立根目錄 `apps/my-midnight-spot`、輸出 `dist`，build watch paths 只關注 app 及真有相依的共用文件／套件。個人站若仍為所有檔案變動都觸發建置，等獨立 app 成形再評估排除路徑，避免影響現有頁面。先核對分支、build 命令與預覽，無需為這個前端建立 API key 或複用其他 Worker 的 token。
3. **正式與轉址**：取得核准後，先驗 `https://midnight.mattye.dev/` 能打開且資產正常；中文根頁與英語 `/en/` 路徑先約定一致的 canonical／OG。個人站再比照[既有轉址檔](https://github.com/matt-ye/personal-website/blob/main/public/_redirects)加精準規則：中文 `/projects/my-midnight-spot/` 到子網域根頁；若有英文入口則對應 `/en/`。切換期間可以先用 302，確認目標與回滾都可用再改 301；驗證不迴圈、不誤轉其他路徑。不是把副網域直接綁到個人網站所有內容。
4. **公開分享**：分享新正式網址。保留可重用 Mermaid、首版實機錄影（有授權才公開）、在本機跑的步驟與 credits。檢查手機開場、圖資署名、原始作品與第三方資產授權沒有混在一起。此文件階段沒有要執行 DNS、部署或合併。

參考：[Cloudflare Pages monorepo](https://developers.cloudflare.com/pages/configuration/monorepos/) · [建置路徑篩選](https://developers.cloudflare.com/pages/configuration/build-watch-paths/) · [自訂網域](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [GitHub Mermaid](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)。

## 5. 本地 Codex：沿用上次工作坊的工具

[《冬夜來信》工作坊回顧](https://mattye.dev/writing/winter-visit/) 記載當時接上 **Creative Production、Build Web Apps、Game Studio**，並用 Mermaid 拆流程、Three.js 做場景、GitHub/Cloudflare 分支做手機預覽。這不是對現在電腦安裝狀態的確認；在本地 Codex 先看這三個是否仍已啟用，不用重裝。

| 工具 | 首次 kickoff 的安排 |
| --- | --- |
| **Game Studio** | 優先使用。做 Three.js 場景、相機與渲染生命週期的拆分；不導入完整遊戲引擎或物理套件。 |
| **Build Web Apps** | 優先使用。做手機控制介面、試跑瀏覽器、檢查不同 viewport 與 fallback。 |
| **Creative Production** | 選用。做夜景構圖或封面方向，別在相機和輸出還不穩時先做大量素材。 |
| **Browser／Playwright** | 先用本地已有的瀏覽器控制或專案 Playwright；補一條「載入→切視角→放煙火→下載」測試，驗檔名、大小與畫面不是空白。再用實機驗 iOS/Android。沒有就等原型需要再裝，不需多加地圖／部署 plugin。 |
| **Blender／QGIS** | 非必裝 plugin。只有要手修或簡化 GLB、要剪裁 DTM 才使用，先不用它們卡住 kickoff。 |

### 原始第一輪交辦紀錄（已由前述試片接替）

```text
在 personal-website 的既有 checkout 開始，先讀 repo 開發規則和 PR #367。
PR 若未合併：git fetch origin，然後用 git show
origin/docs/my-midnight-spot-spec:docs/my-midnight-spot-handoff.md
讀交接，並同樣讀 spec / resources。不要直接在 main 做功能；
從最新 origin/main 用 repo 慣例開獨立功能 worktree / 分支。

只做第一個可驗收的灰模：原創 101 和簡化山稜、山邊與空拍兩個
起始視角、限界環繞、由目前畫面存乾淨 PNG。這一輪先不必做完整煙火。
先回報打算改哪些檔案、如何把場景和引擎分開，再做最小實作。

驗收：桌機能切視角與下載、PNG 正常且不含 UI，無 WebGL2 時有備援。
如可用，提供手機預覽並註明哪台真機有測、哪台沒測；不要猜。
不加第二站、不加祝福、不買圖資、不改 Dreamcatcher、不設定 DNS、
不部署、不合併。若需要額外 plugin、服務或有署名義務的素材，先列取捨。
```

**第一輪交付物：** 功能分支與本地啟動指令、PNG 樣張或測試結果、已驗證裝置與殘留風險。等取景和快門穩定，再開始加一場短煙火。
