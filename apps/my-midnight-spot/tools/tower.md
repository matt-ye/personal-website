# 台北 101 主塔外觀參考

2026-12-18 | 第三版為原創微縮造型，沒有匯入影片、演員、劇照、貼圖或外部建築模型。

## 觀察與取捨

- [Netflix Tudum 公開攀登預告](https://www.netflix.com/tudum/videos/watch-the-skyscraper-live-trailer) 的仰視封面可見塔基上方的大型圓飾、每一節中間的小型裝飾和兩端突起。播放片段中的俯視鏡頭可見圓形頂台，側拍則能看出深青玻璃、細密直框和節間外挑。模型以同心環、折角、分段玻璃與細框表達。
- [完成攀登報導首圖](https://www.netflix.com/tudum/articles/how-to-watch-alex-honnold-skyscraper-climb-live-netflix) 可見金屬邊緣的上下兩道突出與中間陰影。模型將原本的整條金色橫帶改成暗槽與兩道細邊。
- [Alex Honnold 談竹節段落](https://www.netflix.com/tudum/articles/bamboo-boxes-alex-honnold-taipei-101-live) 說明八個外傾單元各跨八層，交界處有平台。每段安排八排窗戶，煙火可依平台高度排列。

只看過公開預告片段、封面與報導，未逐幀檢視完整直播。實際窗格數、雲紋細部、燈光與塔冠尺寸未確認。沿用前版座標及煙火錨點，塔冠、圓飾、窗格比例與辦公室亮燈分布均為美術近似。

## 效能與檢查

模型依固定種子生成。外牆與窗燈各合併成一個 Mesh，煙火亮度只調整外牆色彩，窗光維持穩定。手機每面 16 格，桌面 24 格，另降低手機小圓飾分段。以現有 batch 函式檢查 geometry 的 position 與 color 皆為有限值，手機 9,642 個三角形，桌面 12,474 個。這是幾何數量，實機幀率未確認。
