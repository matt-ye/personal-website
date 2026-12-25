# 西瀛虹橋與馬公觀音亭 V20

## 位置與比例

採 © OpenStreetMap contributors 的 [橋線](https://www.openstreetmap.org/way/378468033) 與 [廟宇輪廓](https://www.openstreetmap.org/way/686992287)（[ODbL](https://www.openstreetmap.org/copyright)）。原點東經 119.56、北緯 23.568，每單位五公尺，x 向東、z 向南。橋端含引道，center 是橋線上的穿越定位點，與拱頂略有偏移。寺廟正面朝西偏南。

## 照片與構造

- 澎管處[觀音亭親水遊憩區](https://www.penghu-nsa.gov.tw/japan/TravelInformationSceneryDetailC001200.aspx?Cond=74749e11-6e95-4a26-864d-100860ddeb05&Language=1041)列出鋼拱長 200 公尺、寬 4.6 公尺。模型用 40 × 0.92 單位，兩端另接 OSM 引道。[澎管處夕照照片](https://www.penghu-nsa.gov.tw/FileDownload/Activities/NotSet/20260107120741669981428.jpg)可見上承式三跨、兩處主要支撐與橋面下方的豎桿及斜撐。[夜景參照](https://pimg.1px.tw/fuyan0131/1545405169-527070589.jpg)用於安排連續燈帶。
- 內政部[臺灣宗教文化地圖](https://taiwangods.moi.gov.tw/religious_culture/html/landscape/1_0011.aspx?i=99)記載五開間兩進、雙護龍與天井。依[正面照片](https://penghu-info.jp-tyo-1.linodeobjects.com/01_Img/Show/23/08/5b6d3be8af61660d6d1564e86f74980f.jpg)以紅柱、灰牆、橘瓦與上翹屋脊表現立面。
- 拱高、跨距分配、踏階數、寺廟各部尺寸及夜間燈色順序未確認，依照片取近似值。照片只作參照，並未打包。

## 驗證

直接載入 Three.js 與專案 batch、createContact，僅測兩座地標。桌機 26,668 個三角形，手機 11,084 個，皆為三個批次。以中心為原點沿 (1, 0, -0.14) 從 -6 到 6，每 0.1 單位在 y = 1.45 取樣，兩版最近碰撞距離皆約 2.245 單位。此測試不含周圍地形、水面或其他模型。
