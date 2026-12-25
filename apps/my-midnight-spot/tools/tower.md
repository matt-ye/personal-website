# 台北 101 主塔外觀參考

2026-12-18 | 第三版為原創微縮造型，沒有匯入影片、演員、劇照、貼圖或外部建築模型。

## 觀察與取捨

- [Netflix Tudum 公開攀登預告](https://www.netflix.com/tudum/videos/watch-the-skyscraper-live-trailer) 的仰視封面可見塔基上方的大型圓飾、每一節中間的小型裝飾和兩端突起。播放片段中的俯視鏡頭可見圓形頂台，側拍則能看出深青玻璃、細密直框和節間外挑。模型以同心環、折角、分段玻璃與細框表達。
- [完成攀登報導首圖](https://www.netflix.com/tudum/articles/how-to-watch-alex-honnold-skyscraper-climb-live-netflix) 可見金屬邊緣的上下兩道突出與中間陰影。模型將原本的整條金色橫帶改成暗槽與兩道細邊。
- [Alex Honnold 談竹節段落](https://www.netflix.com/tudum/articles/bamboo-boxes-alex-honnold-taipei-101-live) 說明八個外傾單元各跨八層，交界處有平台。每段安排八排窗戶，煙火可依平台高度排列。

只看過公開預告片段、封面與報導，未逐幀檢視完整直播。實際窗格數、雲紋細部、燈光與塔冠尺寸未確認。沿用前版座標及煙火錨點，塔冠、圓飾、窗格比例與辦公室亮燈分布均為美術近似。

## 效能與檢查

模型依固定種子生成。外牆與窗燈各合併成一個 Mesh，煙火亮度只調整外牆色彩，窗光維持穩定。手機每面 16 格，桌面 24 格，另降低手機小圓飾分段。以現有 batch 函式檢查 geometry 的 position 與 color 皆為有限值，手機 9,642 個三角形，桌面 12,474 個。這是幾何數量，實機幀率未確認。

## V13｜從四角折面到塔尖

以 [國震中心收錄永峻工程簡報，第 8 頁](https://conf.ncree.org.tw/download/i0981026-structural%20design%20of%20taipei%20101%20tower.pdf#page=8) 的白色平面外框核對兩凹三凸。第 42 頁另有塔尖示意。先前的 CTBUH 下載網址實測回應 404，兩份資料分開處理。每道折角的寬度取模型值 0.49 單位，約 2.45 公尺，並非量測值。

- Zairon 的 [斜側照](https://commons.wikimedia.org/wiki/File:Taipeh_Taipei_101_10.jpg)、[雙面日照](https://commons.wikimedia.org/wiki/File:Taipeh_Taipei_101_04.jpg)、[正面](https://commons.wikimedia.org/wiki/File:Taipeh_Taipei_101_14.jpg) 用於校準八個外擴竹節、雙層收邊、下收弧度和基座圓章。以 [Alton Thompson 的如意特寫](https://commons.wikimedia.org/wiki/File:Taipei.101.ruyi.altonthompson.jpg) 畫出雙捲、細柄與圓墜。
- [Michael Apel 的觀景台仰拍](https://commons.wikimedia.org/wiki/File:Taipei_101_outdoor_observatory_MichaD_2.jpg) 和 [CEphoto, Uwe Aranas 的全塔冠照片](https://commons.wikimedia.org/wiki/File:Taipei_Taiwan_Taipei-101-Tower-02.jpg) 顯示較小的第九節、外挑簷板、百葉、圓盤與方柱。上端環台、設備架和球帽比例依照片推估。
- [2023 Taipei 101 Aerials 4K 斜側](https://www.youtube.com/watch?v=SUI0cEEv3Tg&t=67s)與[塔冠夜景](https://www.youtube.com/watch?v=SUI0cEEv3Tg&t=90s)用來核對角燈和夜間上照方向。參考圖只供觀察，程式沒有嵌入原照或影片。

城市與展示頁共用 tower.js。每節的主面與折面分開取樣，按牆面當地寬度修正窗格座標，減少斜牆兩個三角形交界的折線。反射用視線與面法向近似，沒有即時鏡面貼圖。V12 的 tower12.js 供切換比對，沒有日光材質，展示時關掉發光層。V13 三個網格分別畫外殼、玻璃及燈光，手機 16,534 個三角形、桌機 22,098 個。展示頁靜止時只在互動後重繪。
