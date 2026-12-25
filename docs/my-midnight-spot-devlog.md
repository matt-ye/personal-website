# 私房煙火開發誌｜從一張 101 跨年照，到會自己取景的微縮台北

2026-12-20 · My Midnight Spot · 台北信義試片

如果跨年當晚不用卡位，能把鏡頭停在任何一扇窗外，會想從哪裡拍 101？一開始我們想做一個能帶到開發者聚會的小作品。選台北、找角度、在煙火最好看時按下快門，帶走一張直式照片。做著做著，連「如果我不碰螢幕，這座城市還能演多久」也變成了設計問題。

這篇按討論順序整理需求、試作結果與限制，對話為意譯。程式與圖檔以 Git 快照核對。測試數值出自各版[交接紀錄](./my-midnight-spot-handoff.md)，不同版本的場景與取景條件各異。

## 最初的兩個取捨

先讓一張照片成立，再擴充觀賞模式。早期[提案](https://github.com/matt-ye/personal-website/commit/4553942)和[照片優先的決定](https://github.com/matt-ye/personal-website/commit/652f9d1)把第一個交付物收斂到可定格、可構圖、可下載的照片。試片在個人網站 repo 的獨立目錄開發，建置時把 Three.js 和授權文件一起帶上。

第二個問題是手機得畫多少東西。討論一開始就提到，眼前的樹可以多幾個面，遠山上的樹只需要輪廓。我們先把這個想法放到建築窗格與屋頂，讓鏡頭移動時能量出差異。後來加樹、粒子、雲和煙，每次都回來問哪一層細節最值得留。

## V1｜用一個虛構的街區，先試快門

第一版有山邊、街廓、空拍三個取景起點，能繞塔、縮放、定格、拍照。從空中看，101 周圍還是為試構圖生成的城市。這一版最有用的對照是同一個鏡位把遠處窗格和屋頂設備關掉，看有多少三角形可以省。

桌面 Chrome 1280 × 720、空拍、未施放煙火時，三角形從 121,256 降至 95,844，繪製呼叫由 43 降至 30。兩邊都保留視野外裁切。遠處細節仍占記憶體，拉近時切回的距離也刻意錯開，避免在臨界點晃動時一直閃。

## V2｜從象山的方向認出信義區

第二輪決定保留微縮風格、延後自由飛行，先把街道與山放對位置。以 101 為中心，街廓裁 4.8 × 4.8 公里，地形留 6 × 6 公里。兩套資料對齊到同一個投影基準，每個場景單位代表 5 公尺。「望象山」的鏡頭在西北方，朝東南拍塔和山。

資料有 2,234 條道路折線、13,930 個建物輪廓。只有 935 個輪廓帶可解析高度，4,398 個按樓層推估，另 8,597 個先給 12 公尺。微縮風格容得下這些簡化，寫文章時仍應把估算的樓高和有來源的街廓分清楚。地形原始網格間距 20 公尺，試片以 40 公尺取樣。詳見[街廓處理](../apps/my-midnight-spot/tools/xinyi.md)與[地形校驗](../apps/my-midnight-spot/tools/terrain.md)。

## V3｜把 101 拉近看，才發現窗框和節間比金邊重要

大家喜歡遠景，近看的塔卻太像玩具。討論提到 Alex Honnold 攀登 101 的近景。我們從公開預告和報導辨認深青玻璃、外挑平台、兩道細邊中間的暗槽，依八個外傾單元做窗列。平台還有第二個用途，剛好可以當煙火逐層發射的起點。[塔身觀察筆記](../apps/my-midnight-spot/tools/tower.md)列了看過的片段和仍靠美術判斷的尺寸。

南山廣場、世貿一館、君悅與國貿大樓補上各自的輪廓或窗列，山坡和路邊開始長樹，道路出現紅白光軌。20 秒演出讓附近樓面跟著煙火變亮。此時先延後雲霧，因為想保住遠景，也想把手機的預算花在更明顯的變化上。精簡版樹冠上限從桌機的 2,400 降到 1,050，預覽寬度最高 540 像素，拍照仍重畫成 1080 × 1920。

## V4｜一場煙火秀，能不能搬到別棟樓？

回看跨年長片時，最值得記下的是兩波煙火交接的瞬間。2024 年影片約一分鐘處，上層的金色碎光還在往下落，下方的金白斜束已經冒出來。這個觀察促成一個很實用的分工，煙火知道怎麼飛，建築提供發射位置，演出表決定什麼時候點火。[2024、2025 長片觀察](../apps/my-midnight-spot/tools/years.md)保留了時間碼和辨識限制，演出為原創編排。

[效果模組](../apps/my-midnight-spot/src/patterns.js)提供定點噴射、旋轉、整層齊放、扇面、環形及二次綻放等動作。[台北演出表](../apps/my-midnight-spot/src/taipei-score.js)把它們編成九段，串起 32 秒。二次綻放先算母彈飛到哪裡，子彈再從那個位置開花。塔冠與天線也在這輪收細，車流配合演出循環。

| 秒數 | 段落 | 建議觀察 |
|---:|---|---|
| 0 | 層層點亮 | 八層平台的間隔 |
| 2.8 | 冰藍螺旋 | 發射位置如何繞塔上升 |
| 6 | 扇面掃射 | 相鄰層的掃射方向 |
| 9 | 二次綻放 | 第一波末端接出第二波 |
| 12.5 | 雙向星環 | 不同傾角的環 |
| 16 | 銀河閃爍 | 塔身兩側的明暗節奏 |
| 20 | 黃金流蘇 | 下墜的長尾 |
| 24 | 交錯花束 | 煙火在塔的前後交替 |
| 27 | 金色終章 | 多種效果重疊後收尾 |

## V5｜自己飛，也讓演出每輪都不同

環繞模式留著，另加自由飛行。桌機和手機都能平移、升降、轉向、調俯仰，還能先停住煙火再移動鏡頭。飛行範圍以模型比例計算，水平距塔最多 1,800 公尺，高度上限 1,150 公尺。地形和樓高形成保守的最低飛行高度，窄巷裡可能提早抬升。

另一個提議是把九段用拉丁方洗牌。每輪九段各一次，每組九輪各段都在每一個位置出現一次，連續播放跨輪也不會立即重複。這裡有個容易寫錯的細節，位置均衡不等於所有前後配對都唯一。組內 72 次段間轉場涵蓋 63 種有向配對。手動跳段自然也可能讓同一段再出現。[排列邏輯](../apps/my-midnight-spot/src/playlist.js)與[驗證程式](../apps/my-midnight-spot/check-playlist.mjs)都留在 repo。

## V6｜交給鏡頭飛，還要隨時能接手

如果想把試片放在聚會現場循環播放，觀眾不必一直當飛手。這次讓[自動運鏡](../apps/my-midnight-spot/src/director.js)依煙火類型改變半徑、高度、注視點和角速度。螺旋向上、星環俯拍、終章退遠。洗牌後用原段落身分找運鏡，換序也能跟上。

另一個要求是播放中切段、拖曳或洗牌，畫面要繼續走。車流與鏡頭保留自己的進度，上一段的火星最多多留 0.36 秒，新舊共用原有粒子額度。這也改變了快門的操作習慣。想找精確畫格，先按定格再拖曳。想看連播，開本機的 `/?cinema` 入口。

## V7｜讓上一波煙火留在空氣裡

把第三版暫緩的天空補回來時，有個條件一直沒變，山稜和遠方街道要看得清楚。地平線加暖霞，遠景霧密度由 0.00155 降到 0.00135。兩層流雲與殘煙共用一張 256 × 256 的單通道雜訊貼圖。煙從發射位置冒出來，往上飄、擴散，下一波閃光會把附近舊煙染成新的顏色。

最直觀的測試是「望象山」定格在 14.85 秒，切換雲霧。Chrome 390 × 844 模擬中，同一畫格從 40 次繪製呼叫增加到 41 次，增加 64 個三角形。手機最多同時畫 32 片煙，桌機 80 片，滿載時優先保留新煙。透明層重疊仍會消耗像素處理能力，手機實機長時間的溫度、耗電和幀率未確認。[雲霧參考與取捨](../apps/my-midnight-spot/tools/atmosphere.md)

## V8｜煙火已經亮了，聲音還在路上

做完殘煙後，下一個問題是站在象山和貼近塔身的人，應該聽見同一個瞬間嗎？我們給鏡頭一雙耳朵。每次發射都留下時間與位置。空拍機繼續飛，聲波也繼續往外傳。每一幀都用當下鏡頭的位置檢查它是否已經抵達。鏡頭往塔靠，可能提早撞上前一發的聲波。

我們找到 [hendmik 的街區實錄](https://freesound.org/people/hendmik/sounds/197316/)及 [Rudmer_Rotteveel 的遠近煙火](https://freesound.org/people/Rudmer_Rotteveel/sounds/334041/)。兩頁都標示 CC0。後者作者提到部分段落混有音樂和談話。長錄音自帶場地、回音和施放節奏，要跟九段重新洗牌的煙火對齊，還要切成單發並排除背景干擾。這版沒把錄音包進網站，改用 [Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode) 在裝置上合成短音，重複使用同一批取樣。

| 視覺動作 | 聲音設計 |
|---|---|
| 沿平台點亮、螺旋 | 逐層短噴，帶下降的哨音 |
| 扇面掃射 | 密集、短促的氣流 |
| 二次綻放 | 母彈升調，子彈接細碎爆響 |
| 空中大花、雙向環 | 低沉的主爆與較亮的環狀脆響 |
| 閃爍、流蘇 | 前者爆開後劈啪作響，後者用較長的沙沙聲收尾 |

聲速採每秒 343 公尺作為模擬常數。每 5 公尺為一個場景單位，距離用三維直線計算。越遠音量越小，高頻也越少。介面用塔身中段估計等待時間，實際每一發依發射點計算。同時同類的齊射合併到中心，437 個視覺事件縮成 176 個聲音事件。七份單聲道樣本共 841,924 位元組。手機以十個聲部為上限。沒有模擬逐棟建築反射或遮蔽。

試聽時選「塔身」，打開「煙火音效」再播放，然後換「空拍」重播。Chrome 手機尺寸測試中，第一次啟動音源約為按下播放後 1.19 秒與 4.00 秒。量測點是瀏覽器開始播放音源，喇叭、耳機和藍牙的額外延遲未確認。

討論又從現場感走向剪輯。假如配上〈打上花火〉，能不能在副歌換成穿越鏡頭？[Issue #375](https://github.com/matt-ye/personal-website/issues/375) 把這個想法拆成本機選曲、節拍標記、環景與快速穿越、最後才做影片匯出。曲目使用授權未確認，本版沒有內附歌曲。[配樂與 API 研究](../apps/my-midnight-spot/tools/music-mv.md)

## V9｜把指揮棒交給音樂

之前是先安排好 32 秒煙火，讓空拍機去追。這次改從一段音樂開始。選取本機音檔後，瀏覽器估計鼓點、速度和第一個重拍。播放器的秒數決定現在是第幾拍，畫面掉幾幀也能在下一幀回到歌曲進度。用戶的音樂留在裝置上，不需登入或串流 API。

我們挑了 [Kevin MacLeod 的〈EDM Detection Mode〉](../apps/my-midnight-spot/tools/demo.md) 做對照。作者標示 128 BPM，Chrome 讀取節錄檔得到 127.98 BPM。前八拍沿著城市環景巡航，再用八拍從塔側掠過。第十六拍之後每兩拍切一個角度。可以把模式鎖在環景，聽同一段音樂帶來的不同節奏。煙火的主要起點對齊拍格，扇面連射和母彈到子彈的時間差仍留在動作裡。每 64 拍回到第一段，歌曲繼續往下走。

[![V9 配樂示範畫格](midnight-gallery/v9.png)](midnight-gallery/v9.png)

拍點對齊之後，兩段扇面會擠在同一拍，終章大花也和子彈重疊。我們將第四組扇面和終章大花各延一拍。以每次施放時尚在存活區間的粒子預算加總，手機峰值從 424 降至 363，低於上限 404。桌機峰值降到 974，上限 1,076。

手機只渲染一個鏡頭。先取檔案開頭最多 4 MiB 解碼，把第一聲道最多 90 秒的 11,025 Hz 樣本交給 Worker 分析。速度以固定四拍估計，變速、切分、弱鼓點可能誤判，部分需要完整索引的檔案也可能只能播放。可手動校正 BPM 和首拍秒數。示範曲第一下鼓點約在 0.03 秒，分析器採用約 0.50 秒起算，兩者相差一拍，可以切換比較。這版沒有自動辨認主歌副歌，也沒有加入使用者端影片匯出。Chrome 手機尺寸模擬驗證選曲、切鏡、播放、定格、拍照、循環與退出。實機耗電及 Safari 支援未確認。

配樂由 Kevin MacLeod (incompetech.com) 創作，採 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，使用 45 秒節錄，調整音量、淡入淡出並配影。畫面圖資顯名見文末。

### 下一步的街景調查

後續查到 Migu 的 [某處原始碼](https://github.com/ianlkl11234s/taiwan-diorama) 與象山、信義示範包。程式和資料各自授權，作者說明混合資料包限非商業用途。這次只整理[圖資評估 #377](https://github.com/matt-ye/personal-website/issues/377)，建議先核對行道樹、路燈、建照樓層，再評估空橋和材質。V9 未更動街景。

## V10｜沿信義路看樹，轉身看煙火落在玻璃上

第九版讓鏡頭飛過街道，也讓人看見樹排得太整齊、樓頂一樣高。這次參考 Migu「某處」先在離線階段套合圖資的做法，自己從市府清冊整理資料。接著討論又多了兩個問題。假如跨年時辦公室全熄燈，街道還剩多少光？轉身背對 101，還看得到煙火嗎？

### 同一個位置，兩種台北

以下左圖為第九版，右圖為第十版。信義路是新增鏡位，拍攝時只替第九版指定同樣的相機位置與注視點。相機在 (67,14,19)，看向 (0,6,13)。採相同桌機尺寸、視角、0 秒與 1080 × 1920 輸出，再並排縮圖。另有[望象山 14.85 秒](midnight-gallery/v10-hill.png)和[空拍 7.35 秒](midnight-gallery/v10-air.png)對照。隨機樹形與車流相位會因資料改變而不同。

![信義路，左 V9 右 V10](midnight-gallery/v10-avenue.png)

| 圖層 | 整理結果 | 保留的限制 |
|---|---|---|
| [建築執照套繪圖與歷年使用執照摘要](../apps/my-midnight-spot/tools/heights10.md) | 以建字號、層數及輪廓重疊篩選。309 棟改用使照登載高度，43 棟用地上層數乘 3.2 公尺 | 登載高度與現況可能不同。13,930 個原始輪廓中其餘沿用 V9，含 OSM 高度、樓層推估與預設值。地標仍保留手工模型 |
| [行道樹](../apps/my-midnight-spot/tools/trees10.md) | 6,912 筆位置與樹高。去掉落在建物、道路中央的點，保留間斷與疏密 | 樹冠依樹種與樹高估算，未納入公園樹，象山仍是示意植被 |
| [路燈](../apps/my-midnight-spot/tools/lamps10.md) | 13,736 處座標，當中 8,870 處有桿高，4,866 處用中位數補值 | 瓦數調節光點尺寸，光池是視覺效果。取樣範圍跨行政區，數字不是信義區總數 |

### 留住地面上的光

街廓 29.29 秒，左為開燈，右為關燈。101 關閉輪廓燈與窗光，樓面保留環境光與瞬間染光。車燈、路燈及煙火繼續運作。

![同一波金色終章，開燈與熄燈](midnight-gallery/v10-lights.png)

![南山廣場玻璃上的煙火](midnight-gallery/v10.png)

「倒影」讓鏡頭仰望南山廣場。近處街區依立面方向、視線和爆點位置估算反射，將煙火顏色與放射紋投到窗格。手機取當下最亮的一組，桌機取兩組。這是近似效果，沒有逐顆粒子鏡射、建築互相遮蔽或多重反彈。101 本體沿用染光。

### 手機預算

手機取 1,150 株行道樹、2,000 處燈點，近處最多 450 組樹幹及 480 組燈桿和光池，避免逐燈建立動態光源。Chrome 390 × 844 模擬測得以下數字。少畫部分道路裝飾抵銷了新增模型的三角形。透明發光和玻璃著色另有像素成本，實機幀率及耗電未確認。

| 鏡位 | V9 三角形 / 繪製呼叫 | V10 三角形 / 繪製呼叫 |
|---|---:|---:|
| 信義路 | 220,289 / 35 | 213,409 / 38 |
| 望象山 | 211,569 / 42 | 204,379 / 45 |
| 空拍 | 203,213 / 36 | 196,087 / 39 |

V10 圖片及影片另使用臺北市政府工務局公園處[行道樹及公園樹木分布圖](https://data.taipei/dataset/detail?id=7a49d00c-a5ff-4a6b-be9e-aaa6dc1ff7e8)、[路燈位置分布圖](https://data.taipei/dataset/detail?id=262e80cf-579c-4bfb-ba73-31621bc84616)及臺北市建築管理工程處[建築執照套繪圖](https://data.gov.tw/dataset/151936)、[歷年使用執照摘要](https://data.gov.tw/dataset/128203)，適用文末政府資料開放授權條款及街廓顯名。

未使用的資料已列在[街景資源清單](../apps/my-midnight-spot/tools/maps9.md)。下一輪可先比較空橋與裙樓輪廓對穿越鏡頭的影響。

## V11｜從百貨之間飛過，再抬頭看 101

第十版從信義路辨認樹和路燈，這次把相機移到商場二、三樓上方。第一輪試飛時，兩座商場之間有橋，沿牆的路卻消失在外牆和樹冠裡。於是先讓部分裙樓退縮，整理步道旁的樹冠，再用欄杆、雨遮、入口框和暖色店面交代人怎麼走進商場。快速穿越加了兩條低飛路徑，分別掠過 A11 與 A9、A8 與微風松高一帶，隨後回到塔身和煙火。

![同鏡位左 V10、右 V11，A11 與 A9](midnight-gallery/v11-bridge.png)

左側以 `?bridge&v10` 關閉新商圈圖層，右側為 `?bridge`。兩側使用相同的第十一版相機與第 0 秒畫面。另可比較[空拍 7.35 秒](midnight-gallery/v11-air.png)及[街廓 29.29 秒](midnight-gallery/v11-street.png)。三組都在 1440 × 1080 視窗輸出直式照片後並排縮圖。

### 哪些地方有資料可查

- 參考 [Migu 的高架步道做法與市府人行天橋一覽表](../apps/my-midnight-spot/tools/skywalk-research.md)，從同一批 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 資料獨立抽取 [17 條步道折線](../apps/my-midnight-spot/tools/skywalk.md)。約 1,918 公尺含沿牆路徑。市府資料用於比對橋寬與部分樓層。跨街處保留樓板高度，避免走到入口前突然落地。
- [15 座裙樓與 25 塊上部量體](../apps/my-midnight-spot/tools/podiums.md)沿用原輪廓，搭配 OSM 分部、使用執照及樓層推算。衍生圖資隨程式提供，授權及重建步驟見各資料說明。
- 主層與上層離地約 6.5、11.5 公尺是示意值。A8–A9、A9–A11、A13–寒舍艾美的上層走線為推估。13 個建物輪廓通過平面接觸檢查，精確門位、雨遮及三處末端的銜接未確認。另有一座 A9–A11 三樓橋待定位。後續可用現場照片核對入口與樓層。

### 手機畫面成本

近距離才顯示細部裝飾。Chrome 390 × 844 視窗以相同時間取樣，以下為三角形數與繪製次數。實機幀率、耗電及長時間發熱未確認。

| 鏡位 | V10 | V11 |
| --- | ---: | ---: |
| 空橋 | 209,411 / 38 | 229,676 / 43 |
| 空拍 | 196,087 / 39 | 208,660 / 41 |
| 街廓 | 247,116 / 51 | 259,077 / 53 |

## V12｜從信義路的停止線飛進空橋

上一版能沿著百貨商圈飛，但從橋上往下看，路面只有一條中線和兩道光。這次選信義路五段與松智路口做近景，先把分向道路、車道線、停止線、行穿線和人行道畫出來。第一輪把車畫成平面色塊，Matt 想看立體車，於是再做一輛有車窗、車輪、頭尾燈的微縮小車，整個車隊共用模型。近景可以看見黃色、藍色和白色車身，遠景保留光軌。

![信義路五段與松智路口，左 V11，右 V12](midnight-gallery/v12-junction.png)

左圖用 `?junction&v11` 關閉 V12 道路層，右圖用 `?junction`，使用相同相機 (23, 14, 24)、目標 (12.3, 0, 17)、3.10 秒與 1440 × 1080 視窗。另有[信義路 2.25 秒](midnight-gallery/v12-avenue.png)與[空拍 7.35 秒](midnight-gallery/v12-air.png)對照。第十一版原始碼另存於下方索引。

### 哪些是圖資，哪些是推估

- [道路研究](../apps/my-midnight-spot/tools/roads-research.md)記錄 Migu 的路寬估算、跨折點虛線、近遠車流分工及參考原始碼。市府計畫道路寬度可能包含行人空間，這版未直接套用。
- [圖資重建與欄位](../apps/my-midnight-spot/tools/lanes.md)沿用 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 臺灣資料。2,234 段逐點對回舊版中心線，985 段有車道總數，12 段有明示寬度。先取總數或分向數，再用同名、相同單雙向路段的中位數或道路等級補值。無寬度時，每車道暫估 3.25 公尺，巷道 2.65 公尺，另留 0.6 公尺。人行道依左右標記和道路等級簡化。
- 3,218 個行穿線候選點及 1,063 個號誌點包含整個底圖，實際只畫出距離範圍內、可對上主要道路的點位。斑馬紋、停止線、燈桿及時制為示意。道路範圍內與模型衝突的樹和燈不顯示，原始清冊保留。
- 車流沿推算車道中心行駛，遵循單行方向。第一輪松智路有車搶在紅燈結束前越線，調整車隊相位後以每秒 60 次檢查一輪 16 秒燈相，並確認 32 秒循環首尾一致。只校準信義路五段與松智路口，其他路段仍可能有號誌與車流不同步、增減車道時跳位的情形。轉彎、排隊停等與跨年交管未模擬。

### 穿越機和手機

開 `?flyby` 後，前八拍在 OSM 1339401653 的有頂步道內向西飛 58 公尺。為了讓低飛有速度感，在欄杆內側加扶手燈、地磚和橫樑。接著沿 A9、A11 和 A8、微風松高飛過，回到 101。這是一段預設航線，自由飛行仍有防撞限制。

手機設定下，立體車限定在地圖原點 225 公尺內，以一次 instancing 繪製，960 個取樣點有 42 至 54 輛。Chrome 390 × 844 視窗測得下表，實機幀率、耗電及發熱未確認。

| 鏡位 | V11 三角形 / 繪製次數 | V12 三角形 / 繪製次數 |
| --- | ---: | ---: |
| 路口 | 180,297 / 27 | 185,691 / 32 |
| 信義路 | 221,779 / 42 | 227,173 / 47 |
| 空拍 | 208,660 / 41 | 212,604 / 46 |

## V13｜把相機放到三道脊旁邊

Matt 在上一版看到四角只剩一條脊，想看更清楚的側牆和塔頂。第一次找到的 CTBUH 網址已經失效，改以國震中心收錄的永峻工程簡報第 8 頁和多角度照片交叉檢查。沿著上層平面圖的外緣走，每個角有兩次內凹，形成三道凸脊。[結構圖、照片、夜景空拍與取捨](../apps/my-midnight-spot/tools/tower.md)另記。

![左 V12，右 V13，斜看兩面玻璃之間的三道脊](midnight-gallery/v13-corner.png)

### 白天先看形，晚上再看光

獨立的 `tower.html` 和城市共用同一座塔。五個鏡位可檢查全塔、圓章、三脊、如意與塔冠。按右上角的版本鍵保留相機位置，切換兩代模型，還能自動環繞、調整觀看高度與下載無介面照片。白天比較時，V12 沿用舊色並關閉發光層，V13 有日光材質。展示圖為同一 1200 × 920 畫面等量裁切。

- [如意與竹節收邊](midnight-gallery/v13-detail.png)用雙捲、細柄和圓墜重畫。玻璃窗框起初在梯形牆的對角線折彎，改以當地牆寬計算窗格，八層窗能連續貼合外擴面。
- [塔冠](midnight-gallery/v13-crown.png)分成外張的小竹節、挑簷、百葉、圓盤、方柱、環台及球帽。肩部補支架與設備架。尺寸、窗格數與設備配置仍為近似。
- [夜間塔身 14.85 秒](midnight-gallery/v13-closeup.png)、[空拍 7.35 秒](midnight-gallery/v13-air.png)、[街廓 29.29 秒](midnight-gallery/v13-street.png)都以相同城市相機與時間比對。煙火照亮折角時依各面法向、視線和亮度估算反光。

### 停在紅燈前的車隊

![信義路五段與松智路，7.50 秒，左 V12，右 V13](midnight-gallery/v13-junction.png)

參考 [Migu 的煞停與循環做法](../apps/my-midnight-spot/tools/roads-research.md)，沿用 [V12 的 OSM 圖資](../apps/my-midnight-spot/tools/lanes.md)，為信義松智、松壽松智、松壽市府、信義莊敬四個路口及松智路上行穿線設定不同燈相。車輛依預排時刻減速，跟著前車保持間隔，亮煞車燈，綠燈後依序出發。右轉車閃方向燈，沿曲線駛入下一條車道。各點的進出路線分別安排，沒有模擬全區連續導航、臨時阻塞或左轉。轉向許可和真實燈時未確認。

以 32 秒為一輪，桌機 120 車次，手機 86 車次，保留 14 次右轉。原先按距離挑 64 輛，車輛在畫面上突然消失，最後改為預先減少整趟車次。每秒取樣 60 次，手機同時有 46 至 61 輛立體車，桌機 66 至 86 輛。測試覆蓋綠燈越線、起步、間距、跳時、循環。

### 從空橋看塔

橋內雨遮擋住高樓，保留前八拍的橋內低飛，接著切到威秀跨松壽路和 A8 往 A9 的空橋上方。兩段南飛時都先交代前景的橋，再仰拍塔冠，最後掠過塔頂。原百貨穿越段落留在後續循環。驗收檢查雨遮淨空及直式畫面中的塔身、塔冠位置。

### 手機視窗測試

Chrome 390 × 844，固定鏡位和時間，比較三角形與繪製次數。實機 FPS、發熱與耗電未確認。

| 取景 | V12 | V13 |
| --- | ---: | ---: |
| 路口 | 185,587 / 32 | 177,995 / 32 |
| 塔身 | 243,495 / 53 | 251,311 / 55 |
| 空拍 | 212,604 / 46 | 221,342 / 48 |
| 街廓 | 263,671 / 58 | 271,099 / 60 |

## V14 · 鏡頭停下來，城市還在動

從前按「定格」，音樂和畫面會一起停下來。這次想做的，是飛到世貿一館上空，停在剛好能看清 101 的地方，等下一束煙火從塔角噴出。於是把時間和相機分開控制。「暫停」停住演出、音樂與自動飛行，「懸停」只固定位置與朝向。MV 的拍點在背景繼續走，按「續飛」就接回當下分鏡。

![後方跟拍，世貿一館屋頂](midnight-gallery/v14-drone.png)

自由飛行可選機上、後方或正面。正面跟拍時，按前進會朝鏡頭飛。模型改自 [NateGazzard 的 Drone](https://poly.pizza/m/DNbUoMtG3H)（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)），重新處理顏色、光照、旋翼中心與壓縮格式，第一次用外部視角才載入。先選世貿一館作為唯一降落點，最後一段沿固定路徑降到屋頂。近障提示估算機身相對安全高度的餘裕，尚未逐面求牆距。[飛行與降落筆記](../apps/my-midnight-spot/tools/drone14.md)

### 等對向車過了再轉

下列三組都用同一台相機和同一秒，左 V13，右 V14。比較開關沿用 V13 車流與暮色，兩側共用新版介面。信義路五段與松智路的第 6.4 秒，看路口中央的藍車。

![左 V13，右 V14，信義路五段與松智路左轉](midnight-gallery/v14-junction.png)

參考 [Migu 的車輛程式](https://github.com/ianlkl11234s/taiwan-diorama/blob/4eafa1b2d6f1c13bd4df821330ebd35aca9de83b/web/vehicles.js)和 [SUMO 的路口模型](https://sumo.dlr.de/docs/Simulation/Intersections.html)，把五個號誌點間的四段路雙向串起。指定直行車能連過幾個路口，信義路會打方向燈換道，左轉依對向車通過時間預排。轉彎仍是局部路線，號誌和路權是模擬值。[車流筆記與測試方法](../apps/my-midnight-spot/tools/traffic14.md)

32 秒循環每秒抽樣 60 次，兩種配置都沒測到車身矩形重疊。桌面同屏最多 89 輛，手機 47 輛。路口第 6.4 秒，手機尺寸 V13 與 V14 都是 32 次繪製。手機實機幀率未確認。

### 遠方的紅光退下來了

![望象山第 1.35 秒](midnight-gallery/v14-hill.png)

![信義路第 14.02 秒](midnight-gallery/v14-avenue.png)

預設「深夜」只留下最亮的一群星。右圖用「澄澈星空」，薄霧中保留山稜，拉低地平線紅光。兩者都用 [Astronexus HYG v4.1](https://github.com/astronexus/HYG-Database) 推算 2027 年元旦零時台北的星位。星表改作依 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 分享。亮度和能見度為美術設定。[星表推算與限制](../apps/my-midnight-spot/tools/sky14.md)

介面參考收藏中的 [avoid-ai-design](https://github.com/funboy322/avoid-ai-design) 和個人網站的字級、暗色底與系統字體。播放、暫停、懸停、拍照固定在控制區第一列。切到自由飛行，原本九格取景的位置才換成機位與降落控制。

## V15 · 在空橋裡飛，自己選一座屋頂

V14 的無人機有個破綻。手從搖桿移開，城市仍在動，螺旋槳卻停了。原因有兩個，沒有輸入時程式不再要求下一幀，懸停也會關掉旋翼更新。這次把機身動畫從飛行指令中分出來。外部視角只要還在空中，四片槳就持續對轉，直到腳架落地。機頭隨前進下壓、後退抬高，橫移會側傾。角度依位移平滑估算，尚未模擬真實的馬達與氣動力。

### 同一個位置，現在知道自己朝哪裡

![望象山後方跟拍，左 V14，右 V15，14.02 秒](midnight-gallery/v15-map.png)

兩張皆用望象山的後方跟拍，固定時間在 14.02 秒。地圖上方朝北，藍綠箭頭代表機頭，金色圓點是目的地。展開後可選世貿一館或另外七處模型屋頂。按「飛往屋頂」會先垂直爬升再轉場。空橋頂棚若擋住上升路徑，無人機就停下來提示移到空曠處。

也能自己飛到喜歡的位置，等「原地降落」亮起。程式會比對機身下方與半徑 2.4 公尺圓周上八點的屋面高度，並排除邊緣和鄰近的直立障礙。這次用手機尺寸選取第 4 號屋頂，降落後再起飛，改用原地降落，回到了相同座標。這些檢查只適用微縮模型，現場天線、設備與屋頂使用權均未確認。

![手機空橋試飛與地圖展開](midnight-gallery/v15-mobile.png)

### 從橋內看飛行

![MV 快速穿越第 1.70 秒，左 V14，右 V15](midnight-gallery/v15-flyby.png)

上圖用同一首示範曲的第 1.70 秒。下圖用街廓取景第 14.02 秒。兩組皆核對原始相機位置與朝向，V14 為機上畫面，V15 額外架一台相機到機身後方，所以畫面邊界有位移。切到正面跟拍也不會改變飛行路線。

![街廓同機位，左 V14，右 V15](midnight-gallery/v15-cinema.png)

原本只有保守的地面高度，無法分辨橋面和頂棚。現在直接利用場景三角面，用 15 公尺方格縮小搜尋範圍。畫面數字為機心到最近表面的模型距離，15 公尺內顯示，低於 1.5 公尺轉為橘色。飛行用 0.8 公尺半徑做分段碰撞檢查。跟拍位置太窄會暫時切回機上視角。樹木、路燈與動態車流未納入。

手機與桌機模型均測試八段快速穿越，每段 240 個位置。橋內第一段最小距離約 1.42 公尺。手機沿用每秒約 30 幀的更新上限，地圖底圖快取、移動時每秒最多約 12.5 次重繪。手機實機幀率未確認。

### 模型與資料出處

- 沿用 NateGazzard 的 [Drone](https://poly.pizza/m/DNbUoMtG3H)，依 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 改作，包含壓縮、配色、旋翼軸心及姿態動畫。[模型轉檔](../apps/my-midnight-spot/tools/drone14.md)與[跟拍實作](../apps/my-midnight-spot/tools/rig15.md)。
- 地圖沿用 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的道路、建築與公園。城市、101 和空橋沿用本專案的程序模型，沒有另載整座城市的網格。[地圖與授權](../apps/my-midnight-spot/tools/map15.md)及 [Three.js 碰撞計算](../apps/my-midnight-spot/tools/contact15.md)。

## V16 · 把煙火映回 101，台北篇告一段落

從「倒影」鏡位望向鄰棟，能看到隨煙火變化的光斑。把相機移到 101 旁邊，原來的玻璃只會隨整場演出泛暖光。兩種效果都沒有把大樓複製到另一面牆上。

![左 V15，右 V16，塔身關燈，7.35 秒](midnight-gallery/v16-7.35.png)

V16 共用演出中的粒子位置、顏色與尾跡。每節玻璃的傾斜角不同，先把粒子鏡射至窗後，再從觀看位置連向虛像，求出落在該節窗面的交點。最後依窗框、樓板和室內燈光調整反射強度。轉換到無人機跟拍時，採用實際拍攝機位。鄰棟則挑出投影較大的建物，從輪廓外框和高度估算剪影，窗光為程序生成。塔角細部沿用主牆面的近似，沒有重建每一扇窗的反射或遮擋。

[14.85 秒紅金煙火](midnight-gallery/v16-14.85.png) · [17.85 秒銀河閃爍](midnight-gallery/v16-17.85.png)

手機兩個可見方向共用 128 × 384 的 RGBA 紋理，約 192 KiB，鄰棟取六棟。桌面為 256 × 768，約 768 KiB，最多十二棟。塔身關燈第 7.35 秒的桌面比較，兩版同為 379,937 個三角形和 51 次繪製。紋理投影及取樣仍有成本，手機實機幀率未確認。建築展示沿用 V13 造型，沒有街區的展示頁只反射煙火。

### 下一個城市怎麼挑

- [台灣十站及施放紀錄](midnight-taiwan.md)先看淡水河口。若要最快做出水面倒影，先拿大稻埕試算，現有的台北市資料處理流程可沿用。
- [海外十站及地方圖資](midnight-world.md)先看隅田川與橫濱港。日本兩站可共用 PLATEAU 匯入流程。原規劃的東京鐵塔本體跨年煙火未確認。
- [共用圖資與驗收](midnight-geodata.md)把固定主景、沿街飛行、橋下穿越及屋頂降落分別評估。二十站皆停在盤點階段，尚未逐區測量圖資覆蓋率。

## V17 · 從塔身走到河面

之前的煙火都圍著 101 往上跑。到了淡水，從八里看過去，主塔和煙火會疊在一起。把無人機轉到河上，六個施放點才沿著橋面排開。我把這兩個方向都留在預設鏡位裡，另加一條從橋下穿過的跟拍路線。

![淡江大橋水面倒影、漁人碼頭與河口空拍](midnight-gallery/v17-river.png)

### 哪些地方有紀錄

[新北市府的活動規劃](https://www.ntpc.gov.tw/ch/home.jsp?dataserno=1a97157a0b82392b7d7a274e0415f8b8&id=e8ca970cde5c00e1)提到大橋兩側共六個燃放點和電腦燈光束。[事後紀錄](https://www.ntpc.gov.tw/ch/home.jsp?dataserno=165f8a0bd23b365970f1a284a6c64839&id=e8ca970cde5c00e1)記載 2025 年 12 月 31 日演出長 13 分 14 秒。小型模型協助抽查[前一年漁人碼頭影片](https://www.youtube.com/watch?v=NvzBaQvb_9o)，一個畫面可見暖色倒影、散開的光點和藍綠光束。播放器跳轉失敗，[迎 2026 影片](https://www.youtube.com/watch?v=uk3JixPp3Lc)也未能確認完整施放段落。逐秒節奏和實際座標未確認。[查證筆記](../apps/my-midnight-spot/tools/tamsui-film.md)

因此這場 32 秒、九段的秀採原創編排。六個模擬點在橋軸兩側交錯，測試會檢查是否落在岸上。共用的 chase 負責交替、內收和追逐，lift 銜接升空與綻放，curtain 讓金、白火花沿橋相向落下。第 20 秒看瀑布，第 29 秒看河面與空中的花束疊在一起。光束跟著演出時間擺動。切換台北與淡水會重載場景，保留語言，音樂與鏡位重新開始。

### 地圖能告訴我們多少

依[工程資料與定位筆記](../apps/my-midnight-spot/tools/bridge17.md)近似 211 公尺主塔、94 條斜索、八里引橋、情人橋、飯店和情人塔。以 2025 年底為演出背景，主橋不放車流。兩岸沿道路移動的是車燈，沒有套用信義區的路口號誌模擬。

[兩岸圖資腳本](../apps/my-midnight-spot/tools/tamsui.py)採用 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，Geofabrik Taiwan 2026-12-16，衍生資料 tamsui.json 採 ODbL 1.0。共 1,801 筆建物、1,333 條道路、223 處綠地、47 段碼頭。僅 228 筆建物有高度或樓層，其餘估算。植栽、窗光、船隻與街燈以程序配置。[遠山腳本](../apps/my-midnight-spot/tools/ridges17.py)取自[內政部地政司 2026 年版 20 公尺 DTM](https://data.gov.tw/dataset/178729)，依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)改作。保留從橋塔看的山脊方位與仰角，壓縮距離，近岸 2.88 公里內仍為平地。

### 手機上的取捨

水面用鏡射相機重畫場景，再用波紋偏移取樣。桌機倒影 320 × 569，手機 192 × 341，手機連續動態更新上限約 16 次／秒，拍照時強制更新。倒影多一次繪製，畫面統計只顯示主畫面。遠山與植物在手機降密度，九段任意兩段接續的 72 種組合都沒有超出粒子容量。手機版和桌機版各有八個候選屋頂。已測瀏覽器窄螢幕，實體手機幀率與長時間耗電未確認。

## V18 · 讓車子開下淡江大橋

從河中央看，V17 的斜索和倒影已經很醒目。Matt 把鏡頭拉到岸邊，卻看到車道在水上就結束了。舊模型依固定里程切斷橋面，橋下的地圖又只畫了一條直線。這次先把相機放在兩端，盯著車子從橋面開進街道。

![淡水與八里兩端，同鏡位各為左 V17、右 V18](midnight-gallery/v18-ramps.png)

### 接地與車道

V18 取兩岸四條 OSM 道路的末端和切線，各自銜接雙向引橋。每幅橋面漸縮到場景路寬 14.2 公尺，與路面重疊 3.5 公尺，高差留 1 公分避免閃爍。這些是模型接縫參數。沿途坡度與斷面為插值，實際竣工線形未確認。橋面、車道、小地圖和行車路徑共用同一組曲線。[幾何與工程來源](../apps/my-midnight-spot/tools/bridge18.md)

這次改成通車後的想像夜景，加入橋上雙向車流。立體車沿主跨進出兩岸道路，地形高差大的長直線補上中間採樣。32 秒播放跨界時，車陣循環會交換繪製實例。最初測試抓到同一位置的車突然換色，改用與位移週期相符的配色後，桌機和手機取樣中的換色數都降到零。一般支路各自循環，未套用台北的號誌與轉彎避讓。

### 橋塔、港灣與渡輪

![同一時刻的渡輪、情人橋與橋塔](midnight-gallery/v18-water.png)

[空拍與工程查證](../apps/my-midnight-spot/tools/air18.md)中，通車前的橋面畫面可辨認分隔車道與兩側空間。影片跳轉時停在同一畫面，漁人碼頭空拍播放出錯，未能逐段核對。依地工資料把塔頂改以水面以上約 200 公尺起算，補上雙掌凹縫、錨區、護欄與步道。情人橋依市府記錄採 14 索。官方橋長另有 164 與 196 公尺兩種數字，保留圖資跨水段，測量範圍待查。

兩艘渡輪沿 352 秒的封閉路線航行，每次煙火重播時繼續前進。船尾每一段泡沫都沿先前的航跡展開，轉彎時能看見弧形尾流。船身和航行燈共用水面鏡射。參考[順風航業航線](https://www.shuf168.com.tw/ship.php)，船型、航跡及速度為示意，沒有排入實際靠泊班表。測試以 0.1 秒間隔走完整圈，檢查兩船距離、岸線和靜態障礙物。

### 兩岸地形、樓高與效能

![八里左岸及淡水右岸同鏡位比較](midnight-gallery/v18-town.png)

[近岸圖資與重建方法](../apps/my-midnight-spot/tools/terrain18.md)記錄本次使用的內政部 20 公尺 DTM、© OpenStreetMap contributors、授權與估算方式。近岸使用 60 公尺網格，岸邊、橋頭、碼頭刻意壓平。1,801 筆建物中有 228 筆帶樓高或層數，另 1,573 筆按鄰近樣本和占地推估。近景增加店面、雨遮、腰帶與簷口。手機版簡化車體、船欄、尾流與立面，保留 543 輛車，桌機 894 輛。實體手機幀率、溫度和續航未確認。

比較以 f124e95 的 V17 為基準，只加同一組相機入口。兩版在第 29.05 秒暫停，比對相機位置和四元數，固定九個取景點，挑出六組並排。通過 19 組 Node 檢查與瀏覽器桌機、390 像素窄螢幕操作測試。

## V19 · 從挖子尾回望大橋，淡水篇收尾

橋、車和船都到位了，Matt 想再看一眼岸邊。把鏡頭移到八里，V18 的前景是一整片空地。回到淡水，路面則有一格一格的矩形色塊。這一版把兩岸的夜景從近處重新看過。

![左兩張為挖子尾，右兩張為淡水街道，各組依序為 V18、V19](midnight-gallery/v19-banks.png)

### 先分清楚哪裡有燈、哪裡有樹

[新北市路燈資料](https://data.gov.tw/dataset/123962)可以定位燈具。早先試查用主塔半徑 2 公里，僅計淡水、八里兩區。成品改用涵蓋港區與兩岸街廓的 3.15 公里取樣圈，也計入高灘地。從 7,129 筆候選點排除水面、過遠或無法對位的點以及重複網格，保留 5,535 盞。其中 1,997 盞為配合路肩或避開建物移位超過 10 公分，最多 8 公尺。3,961 盞使用來源高度，另 1,574 盞依道路等級估算。[重建路燈的方法](../apps/my-midnight-spot/tools/lamps19.md)

[新北市行道樹資料](https://data.gov.tw/dataset/125339)提供路段和樹種統計。以 33 個具名路段的 18 種樹種配置 3,718 個行道樹位置，再加上 7,822 個綠地植栽與 2,313 個挖子尾低矮樹叢。這些是模型取樣數。紅樹林參考 OSM 自然保留區外環，只在場景陸域配置，未核實潮間帶的實際林線。[樹種和位置估算](../apps/my-midnight-spot/tools/trees19.md)

![左兩張為遊艇泊區，右兩張為漁人碼頭](midnight-gallery/v19-marina.png)

### 讓燈光落在地面和水上

每個燈具保留一個光點，5,528 處加上沿地形投影的漸層光暈。距岸線太近的 7 處略過光暈，避免照到河面。水面另用鏡射相機捕捉港邊光點、船影和煙火，港內減弱波紋扭曲。停泊船改用有尖艏、船舷飾帶、艙窗、桅杆與繫纜的微縮模型。船型、泊位密度與照明強度是美術設定。

![左兩張為八里左岸，右兩張為八里橋頭](midnight-gallery/v19-bali.png)

### 手機在哪裡省面數

第一輪手機測試把紅樹林也抽稀，結果一片林地變成幾個孤立小點。最後手機保留全部挖子尾樹叢並放寬簡化樹冠，遠處一般樹木按距離抽樣。實體燈桿以鏡頭為中心，手機上限 400、桌機 1,000，每水平移動 20 公尺更新。遠方仍然看得到光點。植栽、泊船與路燈以批次或實例繪製，未逐盞建立動態光源。

比較基準是 42406a3 的 V18，只補入同一組相機入口。在第 29.05 秒擷取六組畫面，程式比對相機位置與四元數一致。通過 20 組 Node 檢查，以及桌機和 390 像素窄螢幕的場景切換、拍照、無人機及 MV 測試。實體手機的幀率與耗電未確認。

### 下一站，澎湖馬公

[路燈、植被和夜間步行地圖清單](midnight-lighting-vegetation.md)收錄新北之森、雙北資料、臺灣樹木專案、全球樹冠與地表圖層，並區分可參考的服務及有授權的程式。用同一份臺灣 OSM 檔抽查馬公，逐燈與逐樹標記很少，下一站先校正觀音亭、西瀛虹橋和海堤。V19 尚未建立澎湖場景。

## V20 · 到馬公看海上花火

淡水篇收尾後，第三站沿用海面反射與無人機，把觀眾的位置移到澎湖觀音亭。先從海堤看西瀛虹橋，再貼近水面看橋燈，最後從海上回頭望馬公。三張圖都停在 29.05 秒。

![澎湖海上花火、海面倒影與海上回望](midnight-gallery/v20-penghu.png)

- [馬公街廓](../apps/my-midnight-spot/tools/magong20.md)取自 OpenStreetMap。362 棟有建物輪廓，另外沿道路生成 1,292 棟補景。路燈、植栽和部分樓高是推估。手機縮短植栽細節距離，海上遊艇由 15 艘減到 9 艘。
- [西瀛虹橋與觀音亭](../apps/my-midnight-spot/tools/xiying20.md)依橋線、廟宇輪廓與照片建模。第一輪穿越從岸側進中央拱洞，出橋後抬頭看煙火。觀音亭原先被前方屋頂擋住，調高鏡頭並移到西側後，能同時看到前殿和後殿。
- [海上花火分鏡](../apps/my-midnight-spot/tools/penghu-score.md)參考澎湖縣政府旅遊處記錄的高、中、低空層次。32 秒九段原創編排，七個海上施放點均為示意。實際平台位置與歷年逐秒時序未確認。
- 景點列提供台北 101、淡水河口、澎湖馬公三個獨立網址。換站時重新載入圖資，一般播放從新場次開頭接續，保留語言、自動運鏡、隨機、循環、夜空與建築燈設定。手動機位與本機歌曲只留在原場景。
- 桌機和 390 像素寬度的 Chrome 測試各走完六種切換方向，另驗證 11 個澎湖鏡位、六處屋頂、追尾、MV、照片署名與靜態模式。兩種細節設定各抽查 1,440 個運鏡位置，實機幀率未確認。

## V21 · 抬頭看鯨魚，低頭看虹橋

這回想解決兩個取景問題。走上橋面時，階梯和護欄要有足夠的細節，讓人感覺自己真的在橋上。從岸上看向天空時，即使煙火剛落下，也可以等下一個隊形慢慢成形。

### 同一秒、同一台相機

上下排分別是 V20、V21。兩次都停在 29.05 秒，逐鏡核對相機位置和四元數。左起為觀音亭、橋面、海上花火。另有[橋拱、街廓和海面](midnight-gallery/v21-bay.png)三組對照。

![觀音亭、橋面與海上花火的上下對照](midnight-gallery/v21-penghu.png)

[開幕空拍](https://www.youtube.com/watch?v=6fUhh_5phbU)約 26 秒能看到海上火光和橋線，[園區夕陽影片](https://www.youtube.com/watch?v=vIN3k1VXjRo)約 21 秒能看到步道與橋墩。兩支影片後段跳播遇到緩衝，沒有完整看完。我們依[三張照片與建築紀錄](../apps/my-midnight-spot/tools/xiying21.md)重畫藍階、紅墩、橋下斜撐、廟前雙拱門和鐘鼓樓。[海堤石塊、廟埕鋪面、燈與街屋雨棚](../apps/my-midnight-spot/tools/magong21.md)按原有地圖位置補景，尺寸與樣式為推估。

### 讓圖案有時間被讀懂

[2023 年縣府施政報告](https://www.penghu.gov.tw/uploaddowndoc?file=bulletin33%2F202305231128580.pdf&filedisplay=%E7%AC%AC20%E5%B1%86%E7%AC%AC1%E6%AC%A1%E5%AE%9A%E6%9C%9F%E6%9C%83%E6%96%BD%E6%94%BF%E5%A0%B1%E5%91%8A.pdf&flag=doc#page=3)和[2024 年旅遊處紀錄](https://www.penghu.gov.tw/tourism/home.jsp?act=view&dataserno=11306250009&id=81)都提過 700 架無人機。實際演出會[依風況及觀眾視角調整](https://www.penghu.gov.tw/ch/home.jsp?act=view&dataserno=11305030010&id=10819)。本版另編 32 秒的海上共演，隊形、位置和施放時序是藝術設計。燈光秀沿時間軸循環，每八秒一幕，前五秒停留、後三秒變換。隨機排列只改煙火段落。

![帆船、鯨魚、雙心和海鳥](midnight-gallery/v21-sky.png)

燈點放在海面上方的三維空間，從側面看會縮窄。想看清輪廓可切「燈光秀」，要同時收進大橋就用「海上花火」。沿輪廓等距取樣，預先依水平位置分組、再按高度配對。每幀只更新同一批位置與顏色，手機 144 點、桌機 216 點。這是視覺模擬，沒有計算實體機群的飛行間距。

建置與 23 支 Node 檢查通過，另以 Chrome 驗證手機寬度中英文、燈光秀切換不中斷、三站六向切換、相片、MV、靜態替代圖和 V20 回看。手機實機幀率未確認。

### 支線提案

[一鏡穿城](midnight-missions.md)先讓玩家用八秒拍一段澎湖穿橋 MV，再去淡水追渡輪、台北穿空橋。評分結合取景、節拍和避險。這版只寫企劃，觀景模式仍可自由飛行。

## V22 · 一鏡穿城，八秒拍下西瀛虹橋

第一關先試一件事。把前進速度交給遊戲，讓玩家決定怎麼從橋影抬頭看見主花。觀景模式照舊，在景點列下方點「一鏡穿城」才進入獨立任務。直接開啟可用 `?scene=penghu&mission=1`。按「觀景」回澎湖，離開後不保留這次錄影。

![手機寬度下的光門、穿橋回看與成績](midnight-gallery/v22-mission.png)

倒數兩秒後自動前進八秒，取用澎湖煙火第 21.6 至 29.6 秒，搭配原示範曲。倒數時就能把左搖桿往右推，對準第一道青色光門後鬆手。穿過第二門才往左移，避開出口的紅色煙火。右手上下拖曳微調雲台，鍵盤用方向鍵或 WASD 控制機身，Q、E 控制俯仰。自動抬頭在第三門附近開始，玩家仍可改變構圖。

三道門各占 20 分，越接近中心越好。最後 1.3 秒以鏡頭與主花中心的夾角計算 40 分。紅色煙火是額外設計的兩個虛構危險區。橋體沿用三角網格碰撞，水面、錯過光門及碰撞都結束當次拍攝，允許整段重試。這不是現實航線。

回看把記憶體裡的機位與俯仰角插值後重新渲染，隱藏光門、準星與操控桿。沒有上傳、影片匯出或跨次存檔。音訊解鎖受瀏覽器限制，音樂無法播放時仍能飛行。完整設計與後續關卡見[支線企劃](midnight-missions.md)。

驗收時，桌面鍵盤在公開預覽完成 90 分並回看。390 × 844 的 Chrome 用指標操作左搖桿，先撞煙火，再重試完成 92 分並退出觀景。兩種地景細節各以 15、30、60 FPS 模擬相同路徑，分數都是 91，刻意壓低鏡頭則是 61。手機實機效能未確認。重跑可用 `node check-mission22.mjs`。

## V23 · 三座城市，三種八秒鏡頭

這次把「一鏡穿城」接回三座城市。從觀景頁進入當地任務，起飛前和結算時都能換關。按「觀景」回到當地。各關最高分只留在這個瀏覽器，切換後不保留上一次的拍攝軌跡。

![澎湖穿橋、淡水跟拍渡輪、台北從空橋轉向 101](midnight-gallery/v23-stages.png)

| 關卡 | 怎麼拍 | 評分 |
| --- | --- | --- |
| 澎湖穿橋 | 起步向右，通過第二道門再往左。閃過兩處紅色煙火，出橋後抬頭。 | 穿門 60、主花構圖 40 |
| 淡水追船 | 以金色框追蹤渡輪，短推向右跟上，船偏左就放手。八秒分三段，每段至少穩定跟拍 1.55 秒。 | 跟拍 70、船與煙火同框 30 |
| 台北穿空橋 | 橋內先穩住。提示出現時向左推約一秒，飛控輔助轉出欄杆，再微調仰角拍塔冠。 | 穩定 30、轉出 30、塔冠 40 |

[淡水](../apps/my-midnight-spot/src/chase23.js)使用渡輪本身的動畫時鐘，從船艙在取景框中的偏移算跟拍分數。[台北](../apps/my-midnight-spot/src/skywalk23.js)沿空橋內部飛行，用既有碰撞網格驗證路徑。回看多記一個水平旋轉角，沿較短方向插值。台北和澎湖的仰角限制在垂直之前，避免鏡頭翻轉。

共用等速前進與輔助運鏡。手機左搖桿控制機身，右側滑桿調俯仰。電腦用方向鍵或 WASD，Q、E 調雲台。只載入本關的城市圖資，單一畫布重新渲染八秒軌跡，沿用示範曲。尚無影片匯出。這是虛構關卡，沒有提供實際航線。

26 支 Node 檢查通過。Chrome 的 390 × 844 指標搖桿及 1280 × 860 鍵盤都通過三關、回看並返回觀景。手機實機幀率未確認。可在本機 4178 預覽站用 Playwright CLI 執行 missions-smoke.cjs。

## V24 · 什麼時候該鬆手？

在澎湖穿橋，過第二道門才轉向，往往還來得及。加上慣性以後，更難的是決定何時收手。操控桿已經回中，機身還會繼續滑一小段。淡水跟拍要提早收住側移，台北則要預留轉出空橋的時間。

![三個任務的運動模式、即時速度及傾斜指示](midnight-gallery/v24-flight.png)

| 難度 | 操控 | 澎湖光門半徑 | 淡水每段穩定跟拍 | 台北累計左轉輸入 |
| --- | --- | --- | --- | --- |
| 輔助 | 沿用 V23 操控與最佳成績 | 100% | 1.55 秒 | 0.50 秒 |
| 運動 | 慣性時間常數 0.14 秒，加速上限 1.18 倍 | 94% | 1.70 秒 | 0.62 秒 |
| 挑戰 | 慣性時間常數 0.25 秒，加速上限 1.28 倍 | 80% | 1.95 秒 | 0.82 秒 |

八秒的前進時程維持不變。Shift 搭配方向鍵或手機搖桿推到底，加快側移和升降反應。第一人稱鏡頭會隨轉向傾斜，收手時有反向回正的動作。速度由相鄰機位和場景比例推算，並非真實飛行儀表。關卡和難度各自保存個人最佳紀錄。

[飛行控制](../apps/my-midnight-spot/src/inertia24.js)沿用碰撞網格，額外的近距離查詢每秒至多 20 次。接近橋體、水面或有效的煙火危險區時亮起邊緣提示，沒有擦身分數。回看記錄傾角與視野變化。系統選擇減少動態時保留操作判定，關閉滾轉、視野變化和擦身光效。

27 支 Node 檢查通過。[操控測試](../apps/my-midnight-spot/check-inertia24.mjs)以模擬碰撞測三關、三難度和五種幀率。Chrome 以 390 × 844 指標搖桿完成運動三關，1280 × 860 鍵盤完成挑戰三關，均可回看和返回觀景。手機實機幀率未確認。

## V25｜把八秒航線剪成直式 MV

[澎湖穿橋](https://e103b646.personal-website-1m7.pages.dev/?scene=penghu&mission=1) · [淡水追船](https://e103b646.personal-website-1m7.pages.dev/?scene=tamsui&mission=1) · [台北空橋](https://e103b646.personal-website-1m7.pages.dev/?scene=taipei&mission=1)

這一版從兩個問題開始。推滿搖桿時，怎麼讓鏡頭平順起步？飛完之後，怎麼留下剛才那一趟的煙火？

任務與觀景的自由飛行共用[漸進控制](../apps/my-midnight-spot/src/inertia24.js)。搖桿和鍵盤都會逐步加速，鬆手後減速，反向時先煞車。輔助模式收得最快。任務的前進節奏仍固定八秒，讓三種難度的玩家都能趕上同一波煙火。

通關後「我的 MV」預設保留原航線。開啟精華剪輯後，每關有三段預設鏡頭，可以各自開關，至少保留一段。全選共五秒，半速可把精華拉到十秒或把完整航線拉到十六秒。台北版試剪時，切到塔冠的第一眼還是牆面，最後把這一刀改在原航線第 6.4 秒。不同飛法仍會影響構圖。

![通關剪輯、錄製中與下載分享](midnight-gallery/v25-studio.png)

[剪輯器](../apps/my-midnight-spot/src/studio25.js)在回看時重播飛行紀錄，只有匯出時才錄製直式畫布。[混音](../apps/my-midnight-spot/src/mix25.js)沿用專案內 Kevin MacLeod 的〈EDM Detection Mode〉節錄（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)），配樂維持原速，煙火音效跟著剪接後的施放時機與距離播放。署名保留在影片底部。這版使用固定配樂。

手機目標 540 × 960、24 fps，桌機 720 × 1280、30 fps。請讓分頁保持在前景直到錄完。依瀏覽器支援輸出 MP4 或 WebM。支援檔案分享時可叫出系統選單，其他裝置可下載後自行上傳。影片在瀏覽器內產生。

28 支 Node 檢查通過，含[剪輯組合測試](../apps/my-midnight-spot/check-studio25.mjs)。Chrome 桌機測了澎湖全程、淡水自選兩段、取消重錄和下載備援。公開預覽以 390 × 844 視窗跑台北半速精華，輸出 H.264 約 9.96 秒、AAC 約 9.92 秒，實際約 22 fps。分享以模擬接收端驗證檔案，實體手機效能與各社群 App 相容性未確認。

## V26｜從三個城市到九個取景點

[觀景預覽](https://e06e8f9c.personal-website-1m7.pages.dev/?scene=love&cinema) · [六景實拍](midnight-gallery/v26-tour.jpg) · [各地煙火紀錄](midnight-taiwan.md)

遊戲停在 V25。沿用台灣候選清單第 3 至 8 站，先試六種地標與煙火的構圖。九宮格可隨時切換地點，切換時保留循環、隨機與自動運鏡設定。原本三關入口仍在台北、淡水及澎湖。

| 地點 | 構圖與終章 | 造型參考 |
|---|---|---|
| [大稻埕](https://e06e8f9c.personal-website-1m7.pages.dev/?scene=dadaocheng) | 貨櫃市集、渡輪和河面金色垂柳 | [台北旅遊網](https://www.travel.taipei/en/event-calendar/details/66808) |
| [日月潭](https://e06e8f9c.personal-website-1m7.pages.dev/?scene=sunmoon) | 水社遊艇與層疊山影，一大一小兩束花火 | [日月潭風管處](https://www.sunmoonlake.gov.tw/zh-TW/Attractions/Attractions?a=20&id=148) |
| [夢時代](https://e06e8f9c.personal-website-1m7.pages.dev/?scene=dream) | 弧形商場上方的摩天輪，五束煙火沿弧線展開 | [高雄旅遊網](https://khh.travel/zh-tw/attractions/detail/192/) |
| [真愛碼頭](https://e06e8f9c.personal-website-1m7.pages.dev/?scene=love) | 高流蜂巢立面、輕軌與港面，煙火順著天際線往下走 | [高雄旅遊網](https://khh.travel/en/attractions/detail/1180/) |
| [義大世界](https://e06e8f9c.personal-website-1m7.pages.dev/?scene=eda) | 山坡上的歐式商場，環形煙火呼應大輪 | [義大遊樂世界](https://www.edathemepark.com.tw/Intro/Info/31) |
| [故宮南院](https://e06e8f9c.personal-website-1m7.pages.dev/?scene=npm) | 兩道曲面、至美橋與湖面，雙環在館頂會合 | [故宮南院](https://south.npm.gov.tw/AboutUs/Info.htm) |

[場景程式](../apps/my-midnight-spot/src/tour26.js)按需載入港口、湖畔或商場模組。每處有八個鏡位，四個水岸場景才開啟低解析倒影。前八段沿用淡水編排骨架，依景點調整發射位置和配色，最後一段各自編排。以原創幾何建模，未匯入實測街廓、高程或照片貼圖，建築、車站、山形、方位與距離皆為示意，煙火也沒有逐秒復刻歷史演出。

飛行小地圖取自靜態模型，動態船隻、輪體和車廂未逐幀納入碰撞。故宮南院曲面未找到可預選的平坦屋頂。其餘五景可選擇平面。沒有加入新任務。

[六景測試](../apps/my-midnight-spot/check-tour26.mjs)涵蓋手機和桌機兩種細節層級。29 支 Node 檢查通過。Chrome 以 390 × 844 視窗測試六景掠景試飛和 1080 × 1920 拍照，桌機檢查六張預設構圖。實機手機效能未確認。

## V27｜沿著愛河灣，從真愛碼頭看高流

[觀景預覽](https://2dc256a9.personal-website-1m7.pages.dev/?scene=love) · [V26 同鏡位](https://2dc256a9.personal-website-1m7.pages.dev/?scene=love&v26) · [輕軌過灣](https://2dc256a9.personal-website-1m7.pages.dev/?scene=love&view=north&play=1&loop=1)

V26 把一排六角形和輕軌都放在海邊。對照 [Xbike 高雄港空拍 00:35](https://www.youtube.com/watch?v=2q8GlZji6HM&t=35s)、[夜景](https://khh.travel/en/attractions/detail/1180/)與[日間空拍](https://newtalk.tw/news/view/2020-11-08/491229)，從海面看，高低塔和海音館有截然不同的輪廓。軌道沿館後轉彎，從同一機位不一定看得到車。這次保留八組舊鏡位，另設四組看輕軌、鯨魚堤岸、珊瑚礁群和海風廣場。頁首可切換版本，比較時請用兩版都有的預設鏡位。手動拖曳的姿態不會跨頁保留。

![左 V26，右 V27。全景，兩版均為第 29.05 秒](midnight-gallery/v27-love.png)

### 港灣與建築

[轉檔程式](../apps/my-midnight-spot/tools/kaohsiung27.py)將 [OpenStreetMap](https://www.openstreetmap.org/copyright) 經 Overpass 取得的海岸與愛河水域拼成兩岸。資料時間 2026-12-24 16:30:21 UTC。[衍生資料](../apps/my-midnight-spot/src/kaohsiung27.json)依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。421 個一般建築輪廓中，49 個有高度或樓層標記，樓層按每層 3.2 公尺折算，另 372 個依區位推估。還有 7 處地標、1,017 段含步道的道路、2 條軌道與 4 站。路寬、路燈、植栽、橋高、列車班距和船行軌跡為示意。

[高流主體](../apps/my-midnight-spot/src/kmc27.js)把六角結構、折面條紋、海音館拱頂與入口分開建模。參考[建築施工紀錄](https://www.twarchitect.org.tw/special/高雄流行音樂中心的施工難題/)、[高雄旅遊網](https://khh.travel/zh-tw/attractions/detail/1175/)及[文化局導覽圖](https://khcc.kcg.gov.tw/PhotoData/7YdbsU89tTNEo2U.pdf#page=7)處理中庭、珊瑚礁群與六座鯨魚館。外觀與樓高依照片推估。空拍影片有部分跳轉失敗，沒有做全片量測。

![輕軌過灣、珊瑚礁群和鯨魚堤岸](midnight-gallery/v27-shore.jpg)

### 把三公里的施放面放進直式畫面

[2021 國慶官方紀錄](https://takao.kcg.gov.tw/article/667)的七艘平台船分布在五個布彈點，演出三十分鐘、面寬約三公里。V27 保留七船五組的關係，把位置縮到愛河灣內，確認七個點都落在圖資的水面上。這是 32 秒九段的原創濃縮編排，無法代表歷史船位或實際秒表。

- [2021 試放 01:09](https://www.youtube.com/watch?v=F3TdWVP8fEU&t=69s) 的金柳與白星、01:17 的中央高花和對稱側花，成為第四和第五段。
- [2021 台視直播 58:43](https://www.youtube.com/watch?v=GwldtPXYdLk&t=3523s) 可看見高流旁的殘星與煙。
- [2024 亞灣跨年 01:47](https://www.youtube.com/watch?v=wDHplPNMxSM&t=107s) 的低扇、彩芯及高低呼應用於第八段。夢時代煙火只參考節奏，沒有搬用施放地點。

### 效能與驗收

兩列輕軌各五節，以實例繪製沿路徑取樣。手機減少遠處窗格、欄杆、路燈與粒子，港面沿用低解析反射。全景第 29.05 秒主畫面統計為桌機 93,187 個三角形、手機尺寸 59,103 個，均為 20 次繪製，另有水面反射成本。30 支 Node 檢查通過，包含[鏡位、軌道、平台船與飛行測試](../apps/my-midnight-spot/check-harbor27.mjs)。公開預覽以 Chrome 390 × 844 視窗測過跨版空拍鏡位、播放、自由飛行與 1080 × 1920 拍照。實體手機幀率未確認。遊戲維持 V25。

## V28｜從高流飛往 85 大樓與港埠旅運中心

[港灣天際線](https://8f531e9d.personal-website-1m7.pages.dev/?scene=love&view=harborView) · [亞灣煙火](https://8f531e9d.personal-website-1m7.pages.dev/?scene=love&view=skyline) · [雙塔近景](https://8f531e9d.personal-website-1m7.pages.dev/?scene=love&view=gate85) · [旅運中心](https://8f531e9d.personal-website-1m7.pages.dev/?scene=love&view=terminal) · [夢時代](https://8f531e9d.personal-website-1m7.pages.dev/?scene=dream)

原本的高流全景背向兩座新地標。保留既有鏡位，兩版另共用「港灣天際線」和「亞灣煙火」兩個預設角度。頁首對照鈕可切換版本。選用 V28 才有的特寫時，對照鈕回到港灣天際線。自由飛行姿態不會跨頁保留。

![第 29.05 秒。左起 V27、V28 港灣天際線，V27、V28 亞灣煙火](midnight-gallery/v28-compare.png)

### 從空拍核對輪廓

[85 大樓空拍 00:17](https://www.youtube.com/watch?v=KiHyfWU1Kao&t=17s)看得到中空基座和上方塔身的比例。[高雄港空拍 02:05](https://www.youtube.com/watch?v=2q8GlZji6HM&t=125s)可同時辨認愛河灣、旅運中心和 85 大樓。取樣畫面用於比對輪廓，未拿去當模型貼圖。

- [85 大樓](../apps/my-midnight-spot/src/tower85.js)取 [OSM 建築輪廓](https://www.openstreetmap.org/way/34170948)中心與方向，依[林同棪的工程介紹](https://www.tylin.com.tw/ProjectPage?ID=09BD4BEAE05D72883B7DBCF111949901)採屋頂 348 公尺、含天線約 378 公尺。保留 35 樓以上連接的雙塔、中空處底板、塔冠和航空燈。窗格、亮燈比例及各段退縮依照片推估。
- [旅運中心](../apps/my-midnight-spot/src/terminal28.js)取 [OSM 輪廓](https://www.openstreetmap.org/way/668444820)的旋轉外框，取代 V27 簡單量體。參照[建築師作品照片](https://www.reiser-umemoto.com/reiser-umemoto-selected-projects/kaohsiung-port-terminal)和[高雄市府介紹](https://takao.kcg.gov.tw/article/971)調整三座登船廊、弧形塔樓與銀色肋條。採[台灣大樓資料中心](https://skyscrapers.tw/building/?id=1107)的屋頂高度 79.15 公尺，未將其當成最高樓層高度。燈光與局部尺寸為示意。

![左起 85 大樓、雙塔開口、旅運中心、登船廊](midnight-gallery/v28-detail.jpg)

### 補圖資與飛行範圍

圖資來自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，經 Overpass API 取得，衍生資料採 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。資料及可重建的轉檔工具如下。

| 範圍 | 資料與工具 | 使用方式 |
|---|---|---|
| 高雄港外圈 | [圖資](../apps/my-midnight-spot/src/skyline28.json) · [工具](../apps/my-midnight-spot/tools/skyline28.py) | 延伸至原點兩側各約 1.8 公里，新增 297 個一般建築輪廓，62 個有高度或樓層資料。另有 203 段道路與 18 座公園。 |
| 更遠的天際線 | [圖資](../apps/my-midnight-spot/src/distant28.json) · [工具](../apps/my-midnight-spot/tools/distant28.py) | 41 棟有高度或樓層標記的遠樓，採建物外框中心和簡化平面。圖資範圍外的遠岸為示意。 |
| 夢時代 | [圖資](../apps/my-midnight-spot/src/dream28.json) · [工具](../apps/my-midnight-spot/tools/dream28.py) | 以高雄之眼為原點，增補 167 個建築輪廓、353 段道路、7 處公園，5 棟有高度或樓層。保留手工商場及前庭。 |

樓層換算每層 3.2 公尺，其餘缺值為固定種子的估算。這輪沿用其他七處觀景內容與 V25 遊戲。愛河灣自由飛行半徑從約 720 公尺擴大到 1.7 公里，同步擴充碰撞範圍和小地圖。「雙塔近景」起點在約 124 公尺高度，選自由飛行後，按 W 或往上推左搖桿就能穿越開口。模擬場景不提供現實飛行指引。

### 效能與測試

[區域模型](../apps/my-midnight-spot/src/region28.js)共用窗光材質和多層解析度貼圖，手機超過約 660 公尺隱藏兩地標的細部鋼構，保留主樓與窗光。港灣天際線預設鏡位第 29.05 秒，Chrome 主畫面統計為桌機 124,198 個三角形、390 × 844 視窗 80,910 個，另有倒影成本。較 V27 同鏡位增加，實體手機幀率未確認。

31 支 Node 檢查通過。[V28 測試](../apps/my-midnight-spot/check-skyline28.mjs)涵蓋共用鏡位、兩種細節、巡航、雙塔開口和側牆碰撞。瀏覽器測試涵蓋版本切換、搖桿穿越、登船廊試飛及直式拍照。

## V29｜從水社碼頭看日月潭花火

[播放雙台花火](https://fd4b280d.personal-website-1m7.pages.dev/?scene=sunmoon&play&auto&loop) · [全潭鳥瞰](https://fd4b280d.personal-website-1m7.pages.dev/?scene=sunmoon&view=mangrove) · [V28 同鏡位](https://fd4b280d.personal-website-1m7.pages.dev/?scene=sunmoon&v28)

這次先保留 V28 的八個鏡位，把水社放回真實湖岸。從潭面回望，旅館沿坡往上疊，四排浮台斜伸入水。切到高空，就看得到水岸轉折和從浮台間駛出的遊艇。對照按鈕保留共用鏡位，四個新特寫則回到全景。兩版的煙火編排不同，以下取相同播放時間比較。

![第 28.88 秒，左起為 V28、V29 全景，再來是 V28、V29 高空](midnight-gallery/v29-compare.png)

### 讓湖水沿著山腳收邊

[空拍的水社段落](https://www.youtube.com/watch?v=SgeOXmTPIgU&t=198s)可以看到浮台的平行間距、淺色遮棚與兩側船席。[玄光碼頭](https://www.youtube.com/watch?v=SgeOXmTPIgU&t=135s)和[拉魯島](https://www.youtube.com/watch?v=SgeOXmTPIgU&t=308s)則用來核對航向與環島浮植帶。影片只作觀察參考。

- [內政部地政司 2026 年版全臺灣 20 公尺網格數值地形模型 DTM 資料](https://data.gov.tw/dataset/178729)依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)使用。裁切南投縣分幅，在水社附近保留約 20 公尺間距，遠山逐步放寬到 160 公尺，離線產生 19,886 個地形三角形。[滿水位 748.48 公尺](https://www.sunmoonlake.gov.tw/guides/ArticlesText?a=35)用作基準，未接即時水位。
- [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 經 Overpass 擷取於 2026-12-24，改作資料採 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。以[湖岸關係](https://www.openstreetmap.org/relation/3858334)的 811 個外環點裁切地形，水面挖出拉魯島。水社周邊採用 151 段道路、147 棟建築輪廓，只有 6 棟有可用高度或樓層資訊。其餘樓高、窗燈、樹叢和碼頭棚架採微縮推估。
- 重建順序為 [lake29.py](../apps/my-midnight-spot/tools/lake29.py)、[dem29.py](../apps/my-midnight-spot/tools/dem29.py)，最後以 [relief29.py](../apps/my-midnight-spot/tools/relief29.py) 裁切三角網。網頁只為日月潭載入 [湖區資料](../apps/my-midnight-spot/src/lake29.json)及[地形網格](../apps/my-midnight-spot/src/relief29.json)。

![左起為水社浮台、遊艇航線、拉魯島、全潭鳥瞰](midnight-gallery/v29-detail.png)

### 遊艇從哪裡轉彎

依[船班資訊](https://www.boat.com.tw/time_price_list.php)和[航線表](https://www.boat.com.tw/schedule.pdf)，把公開航線接成水社 → 玄光 → 伊達邵 → 水社。直接連接圖資會穿過水社三號浮台，也會在伊達邵撞上棧橋。靠港前加入轉向點，將折角磨圓，再沿全程約每公尺檢查水面和浮台間距。每圈 576 秒，船尾水紋沿已走過的路徑展開。夜航、船速和班距為展示設定，沒有使用即時船位。

### 兩座浮台如何接力

[2018 年音樂會紀錄](https://corp.taiwanmobile.com/press-release/news/press_20181020_043007.html)提到分段展演，[2025 年主辦方資料](https://corp.taiwanmobile.com/press-release/news/press_20251001_302771.html)則描述雙點施放。看片時挑了三組轉折。

- [2025 年 01:05](https://www.youtube.com/watch?v=x_LscG4SucU&t=65s) 的金橘花束，用大小不同的開花交替。
- [2026 年 01:40 起](https://www.youtube.com/watch?v=gCEhnyOjy0A&t=100s) 從低銀到右側金柳，刻意留一段暗場，讓殘星落進倒影。
- [2025 年 04:03 起](https://www.youtube.com/watch?v=i6MkFl9h8wU&t=243s) 的紅閃轉銀白，收在中央高、兩側低的三冠。

重編為 [32 秒、九段、128 個事件](../apps/my-midnight-spot/src/lake-score29.js)。兩座煙火平台按水社取景和航線留白配置，歷年實際施放座標未確認。未使用現場影音。

### 手機與驗證

手機保留四艘行駛中的遊艇，桌機七艘，另有八艘停泊。手機倒影緩衝為 192 × 341，動態更新上限每秒 16 次。用同一張反射貼圖拉出燈影，壓低窗光並保留煙火亮點。第 28.88 秒全景在 Chrome 手機尺寸 390 × 844 的主畫面為 61,085 個三角形，桌面為 73,659 個，兩者皆 14 次繪製，另計倒影通道。這些數字不代表實機幀率。

32 支 Node 檢查全數通過。[日月潭回歸檢查](../apps/my-midnight-spot/check-lake29.mjs)涵蓋兩種細節、共用鏡位、巡航、航線、屋頂與煙火。瀏覽器另驗證對照、搖桿、巡航和 1080 像素寬截圖。實機耗電與 iOS Safari 未確認。

## 版本與影像索引

### 前八版對照圖（第九版見上節）

V1、V2 為當版空拍原圖的縮圖，V3 至 V8 由各版示範影片擷取。V8 以 V7 的固定運鏡畫面配上第八版的離線音效混音，片尾多留三秒。這組圖特別挑出不同階段的視角，和下表的靜態備用照分開保存。點圖可以開啟個別檔案。

| V1 微縮試景 | V2 真實街廓 | V3 塔身與夜景 | V4 煙火編排 |
|---|---|---|---|
| [![V1](midnight-gallery/v1.png)](midnight-gallery/v1.png) | [![V2](midnight-gallery/v2.png)](midnight-gallery/v2.png) | [![V3](midnight-gallery/v3.png)](midnight-gallery/v3.png) | [![V4](midnight-gallery/v4.png)](midnight-gallery/v4.png) |
| **V5 自由飛行** | **V6 自動運鏡** | **V7 雲霧** | **V8 煙火音效** |
| [![V5](midnight-gallery/v5.png)](midnight-gallery/v5.png) | [![V6](midnight-gallery/v6.png)](midnight-gallery/v6.png) | [![V7](midnight-gallery/v7.png)](midnight-gallery/v7.png) | [![V8](midnight-gallery/v8.png)](midnight-gallery/v8.png) |

V2 起街廓 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，地形改作自內政部地政司 2026 年版 20 公尺 DTM。完整來源與授權見文末。

### 原始提交與預設照片

V1 到 V7 都找得到當版完整 app 原始碼和靜態備用照。下表以 Git 物件核對，七份 `src/taipei.png` 共五張不同圖片。V4 到 V6 的預設照完全相同，單看那三張圖無法展示自由飛行和自動運鏡。每版連結都指向當時的提交，往後替換同名檔也能回看。

| 版本 | 程式快照 | 當版預設照 | 圖片物件前七碼 | 補充 |
|---|---|---|---|---|
| V1 | [6c493c8](https://github.com/matt-ye/personal-website/tree/6c493c8f8a7c57efd22b03b7b52657317bb2089c/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/6c493c8f8a7c57efd22b03b7b52657317bb2089c/apps/my-midnight-spot/src/taipei.png) | 14789a5 | [第一版空拍](./my-midnight-spot-aerial.png) |
| V2 | [0b5b12f](https://github.com/matt-ye/personal-website/tree/0b5b12fcf5e580493f8041fefad78c871bd2c9d7/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/0b5b12fcf5e580493f8041fefad78c871bd2c9d7/apps/my-midnight-spot/src/taipei.png) | ae2433c | [信義區空拍](./my-midnight-spot-xinyi-air.png) |
| V3 | [7be3b47](https://github.com/matt-ye/personal-website/tree/7be3b47c1ca1cae77b770edf2b6c0893d46bc632/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/7be3b47c1ca1cae77b770edf2b6c0893d46bc632/apps/my-midnight-spot/src/taipei.png) | 2e35685 | 望象山，約 1.08 秒 |
| V4 | [a9d37ed](https://github.com/matt-ye/personal-website/tree/a9d37ed0bcda7af0f0550e11c99888827abd373c/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/a9d37ed0bcda7af0f0550e11c99888827abd373c/apps/my-midnight-spot/src/taipei.png) | 55e6f40 | 街廓金色終章 |
| V5 | [5976898](https://github.com/matt-ye/personal-website/tree/59768983b3a08d82f45838e78baa82fde0ff03ba/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/59768983b3a08d82f45838e78baa82fde0ff03ba/apps/my-midnight-spot/src/taipei.png) | 55e6f40 | 沿用 V4 |
| V6 | [d911659](https://github.com/matt-ye/personal-website/tree/d91165933a53c730400ee1d17b1cf02dc8179b3f/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/d91165933a53c730400ee1d17b1cf02dc8179b3f/apps/my-midnight-spot/src/taipei.png) | 55e6f40 | 沿用 V4 |
| V7 | [7edabf2](https://github.com/matt-ye/personal-website/tree/7edabf211dd8725537b712452959fe612e8dcb75/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/7edabf211dd8725537b712452959fe612e8dcb75/apps/my-midnight-spot/src/taipei.png) | 62cd201 | 更新雲霧與殘煙 |
| V8 | [01722a7](https://github.com/matt-ye/personal-website/tree/01722a703a9d3a2457fd11f4c0b7402a33102d81/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/01722a703a9d3a2457fd11f4c0b7402a33102d81/apps/my-midnight-spot/src/taipei.png) | 62cd201 | 沿用 V7，新增聲音 |
| V9 | [742e82d](https://github.com/matt-ye/personal-website/tree/742e82d67e03880c23d5eb7a0c57dc47280acba7/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/742e82d67e03880c23d5eb7a0c57dc47280acba7/apps/my-midnight-spot/src/taipei.png) | 62cd201 | 沿用 V7，另附 MV 示範畫格 |
| V10 | [b40e876](https://github.com/matt-ye/personal-website/tree/b40e87674a173da2a44ba9ec416ea5551ce9d5fd/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/b40e87674a173da2a44ba9ec416ea5551ce9d5fd/apps/my-midnight-spot/src/taipei.png) | 4cf2979 | 街廓 29.29 秒，建築開燈 |
| V11 | [a2175bf](https://github.com/matt-ye/personal-website/tree/a2175bffd330e89d03d5526b98bc211c1631fd6e/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/a2175bffd330e89d03d5526b98bc211c1631fd6e/apps/my-midnight-spot/src/taipei.png) | 4cf2979 | 沿用 V10 封面，另見上方三組對照 |
| V12 | [f8a4523](https://github.com/matt-ye/personal-website/tree/f8a4523592440d95e91e081503941ba519e4a714/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/f8a4523592440d95e91e081503941ba519e4a714/apps/my-midnight-spot/src/taipei.png) | 4cf2979 | 沿用 V10 封面，另見上方三組對照 |
| V13 | [73780f5](https://github.com/matt-ye/personal-website/tree/73780f54d2b4d972abe88872f95430afb72f7686/apps/my-midnight-spot) | [PNG](https://github.com/matt-ye/personal-website/blob/73780f54d2b4d972abe88872f95430afb72f7686/apps/my-midnight-spot/src/taipei.png) | 4cf2979 | 沿用 V10 封面，另見上方七組對照 |
| V14 | [4220f47](https://github.com/matt-ye/personal-website/tree/4220f4706f4bd1a4ebb65c31d052febc38e0b6ae/apps/my-midnight-spot) | [屋頂降落](midnight-gallery/v14-drone.png) | 4cf2979 | 沿用 V10 封面，另見三組對照 |
| V15 | [2802391](https://github.com/matt-ye/personal-website/tree/28023918715557546f5b46b79fca4615a8138b18/apps/my-midnight-spot) | [小地圖](midnight-gallery/v15-map.png) | 4cf2979 | 沿用 V10 封面，另見三組對照和手機操作圖 |
| V16 | [701f123](https://github.com/matt-ye/personal-website/tree/701f1230eadfd415c44c6a11c9936f296e433e39/apps/my-midnight-spot) | [塔身反射](midnight-gallery/v16-7.35.png) | 4cf2979 | 沿用 V10 封面，台北篇收尾 |
| V17 | [8036fa0](https://github.com/matt-ye/personal-website/tree/8036fa0cfa1accc81e3d0b99dc48872d7bbd4aa5/apps/my-midnight-spot) | [河口三景](midnight-gallery/v17-river.png) | 8036fa0 | 台北與淡水切換、橋下試飛 |
| V18 | [8001778](https://github.com/matt-ye/personal-website/tree/80017781013313c69ba28cfd305e7c5747659d00/apps/my-midnight-spot) | [橋頭](midnight-gallery/v18-ramps.png) · [渡輪](midnight-gallery/v18-water.png) · [兩岸](midnight-gallery/v18-town.png) | 8001778 | 兩岸銜接、立體車流及尾流 |
| V19 | [6e3c56c](https://github.com/matt-ye/personal-website/tree/6e3c56c4ce01b4d3be9000a475dd7bc89e9554cc/apps/my-midnight-spot) | [林地與街燈](midnight-gallery/v19-banks.png) · [港灣](midnight-gallery/v19-marina.png) · [八里](midnight-gallery/v19-bali.png) | 6e3c56c | 淡水篇收尾 |
| V20 | [6e07e6a](https://github.com/matt-ye/personal-website/tree/6e07e6a84a2ad09a00338923d5d978c8e7957b7a/apps/my-midnight-spot) | [馬公三景](midnight-gallery/v20-penghu.png) | 6e07e6a | 三站切換與海上花火 |
| V21 | [bf777a0](https://github.com/matt-ye/personal-website/tree/bf777a02ed502bbaebe49e36df51ca0833e57408/apps/my-midnight-spot) | [同鏡位](midnight-gallery/v21-penghu.png) · [街景](midnight-gallery/v21-bay.png) · [燈光秀](midnight-gallery/v21-sky.png) | bf777a0 | 澎湖海空共演 |
| V22 | [e14150b](https://github.com/matt-ye/personal-website/tree/e14150bf7110c206bd57370a0f85e60370c3e241/apps/my-midnight-spot) | [澎湖拍攝任務](midnight-gallery/v22-mission.png) | e14150b | 一鏡穿城 |
| V23 | [3e06e83](https://github.com/matt-ye/personal-website/tree/3e06e83abff91f457a42844981e9560cf0e6cf4e/apps/my-midnight-spot) | [三站拍攝](midnight-gallery/v23-stages.png) | 3e06e83 | 三關與個人最佳 |
| V24 | [4955b65](https://github.com/matt-ye/personal-website/tree/4955b65c5e32673c295ae8deef228272c70623c7/apps/my-midnight-spot) | [飛行儀表](midnight-gallery/v24-flight.png) | 4955b65 | 慣性與難度 |
| V25 | [7082a85](https://github.com/matt-ye/personal-website/tree/7082a857ac269e5db9bc17fbce192f67420718b5/apps/my-midnight-spot) | [MV 剪輯](midnight-gallery/v25-studio.png) | 7082a85 | 影音匯出與分享 |
| V26 | 323576a | [六景](midnight-gallery/v26-tour.jpg) | 323576a | 新增六處觀景 |
| V27 | 63f7933 | [真愛碼頭對照](midnight-gallery/v27-love.png) | 63f7933 | 高流與愛河灣 |
| V28 | 71b5690 | [同鏡位比較](midnight-gallery/v28-compare.png) | 71b5690 | 高雄港天際線與夢時代圖資 |
| V29 | a28460a | [同鏡位比較](midnight-gallery/v29-compare.png) · [湖區細節](midnight-gallery/v29-detail.png) | a28460a | 日月潭水社、遊艇航線與雙台花火 |

另在本機展示資料中找到 `xinyi-v3.mp4` 至 `xinyi-v8.mp4`，以及 `flight-controls.png`、`flight-sample.png`、`xinyi-compare.png` 等。這批檔案未隨上述提交保存。V6 當時有無另存獨立截圖未確認，上方 V6 採用錄影畫格。未能核對每一張臨時測試截圖是否仍存在。

若想重取某版，從 repo 根目錄執行下列唯讀指令。第一行列出當版圖片物件，第二行印出當版建置設定。其餘版本可替換提交代碼。

```powershell
git ls-tree -r d911659 -- apps/my-midnight-spot/src/taipei.png
git show d911659:apps/my-midnight-spot/package.json
```

## 開源與圖資怎麼記

| 用途 | 實際採用或參考 | 文章裡應交代的事 |
|---|---|---|
| 3D 引擎與環繞 | 採用 [Three.js](https://github.com/mrdoob/three.js) 0.187.0 與 OrbitControls | MIT 授權全文隨建置輸出 |
| 道路與建築 | 採用 [Geofabrik Taiwan](https://download.geofabrik.de/asia/taiwan.html) 的 OSM 擷取檔 | [衍生街廓資料](../apps/my-midnight-spot/src/xinyi.json)依 ODbL 1.0 提供，樓高有估算 |
| 山形 | 採用內政部地政司 2026 年版 DTM | 原始取樣間距與顯示網格不同，詳見下方圖說 |
| 微縮、鏡頭與靜幀 | 參考 Migu 的 [mini-taiwan-terrain](https://github.com/ianlkl11234s/mini-taiwan-terrain) 與上游 [monolith-terrain](https://github.com/kaolti/monolith-terrain) | 借鏡操作方式。資料另行取得。[某處](https://somewhere.itsmigu.com/web/)早期僅作介面觀察。V9 已補查程式與圖資授權，見 #377 |
| 煙火、植栽與減面 | 調查 [toddegray/fireworks](https://github.com/toddegray/fireworks)、[EZ-Tree](https://github.com/dgreenheck/ez-tree)、[meshoptimizer](https://github.com/zeux/meshoptimizer) | 參考粒子、層級與簡化思路。試片的主塔、煙火與樹木另行製作 |
| 雲與煙 | 參考 [Drei Cloud](https://github.com/pmndrs/drei/blob/master/src/core/Cloud.tsx) 和 Three.js 範例 | 自行產生雜訊，未引入 React 或外部雲圖 |
| 建築與節奏 | [攀登預告及建築資料](../apps/my-midnight-spot/tools/tower.md)、[煙火影像觀察](../apps/my-midnight-spot/tools/fireworks.md) | 僅做觀察，影片、音樂、劇照未匯入試片 |

更多評估過但未採用的專案見[資源與授權清單](./my-midnight-spot-resources.md)。正式寫網誌時可先並排兩張空拍圖，再放二次綻放、自由飛行與雲霧切換的短片。V2 起的截圖或影片建議在圖說保留以下來源，因為轉貼平台可能移除 PNG 中繼資料。

> 街廓 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，經 Geofabrik 取得，衍生資料依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。地形改作自內政部地政司 [2026 年版全臺灣20公尺網格數值地形模型DTM資料](https://data.gov.tw/dataset/178729)。此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。[政府資料開放授權條款第 1 版](https://data.gov.tw/license)
