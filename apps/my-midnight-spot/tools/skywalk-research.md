# V11｜信義商圈空橋查核

## 先看市府橋冊，再套合路線

臺北市政府工務局新建工程處 [2025 年 7 月 1 日人行天橋一覽表，第 2–3 頁](https://www-ws.gov.taipei/Download.ashx?icon=.pdf&n=5Lq66KGM5aSp5qmL5LiA6Ka96KGoKOmkiuitt%2BmaiikxMTQtMDctMTcucGRm&u=LzAwMS9VcGxvYWQvMzQ2L3JlbGZpbGUvNjYwMDIvOTQ2NjA5OS85MjI0NjI5OC1jMGNmLTRjYmYtOGNhMi04Mjc2Y2NkODc4ODQucGRm#page=2) 列出結構、長寬及部分樓層。下表以建物代號整理橋面寬度，供走線配對及美術校準。橋冊長度可能包含轉折或多座橋，不能直接當兩棟外牆的直線距離。未指明樓層的位置、精確橋面離地公尺及入口門位皆未確認。

| 橋冊序號 | 連接對象 | 寬度（公尺） | 樓層註記 |
|---|---|---:|---|
| 11 | 威秀 A16 ↔ A17 | 3.96 | — |
| 14 | 新光 A8 ↔ A9 | 4 | 二、三樓 |
| 15–17 | 101 周邊三橋（金融紐約、金融君悅、金融世貿） | 5.13 | — |
| 18、30 | 新光 A9 ↔ A11 | 3.8、4 | 前者二、三樓，後者三樓 |
| 19 | ATT 4 FUN ↔ 威秀 | 2.4 | — |
| 20 | 威秀 A17 ↔ 新光 A9 | 3.8 | — |
| 21 | 新光 A8 ↔ A4，跨松高路 | 3.52 | — |
| 22 | A4 ↔ A5 | 5.5 | — |
| 23 | A12 ↔ 國泰金融大樓，跨松仁路 | 4.8 | — |
| 24 | A10 與 A8、A11、A12 橋群 | 4 | 合列八座 |
| 25 | 國泰置地 A3 ↔ A4 | 5.6 | — |
| 26–28 | 南山西側往 ATT、北側往 A16、東側跨松壽路 20 巷 | 4.37、4、4.4 | — |
| 29 | 遠百 A13 ↔ 寒舍艾美 | 5.9、6.12 | 分別為二、三樓 |

主要跨街橋多屬鋼構。微縮模型可用細樑、玻璃欄板和連續雨遮暗示結構。橋冊沒有逐座記錄玻璃、頂棚或燈光，這些外觀屬造型判斷。[臺北市信義空橋活動位置圖，第 10 頁](https://www-ws.gov.taipei/001/Upload/409/relfile/20313/9523335/b1017f3d-a70f-4887-859c-ec6b828cbdf1.pdf#page=10) 可交叉核對百貨相對位置，活動燈飾不視為常設照明。[ATT 4 FUN 二樓店家交通指引](https://www.qbhouse.com.tw/store/detail/%E5%8F%B0%E5%8C%97%E5%B8%82/ATT-4-FUN%E5%BA%97) 指出往 101 的空橋方向，不能據此判定直達、橋墩或門口的精確位置。

## Migu 的處理方式

[某處的來源清冊](https://github.com/ianlkl11234s/taiwan-diorama/blob/main/data/SOURCE.md) 與 [buildElevated](https://github.com/ianlkl11234s/taiwan-diorama/blob/main/web/gen/build.js) 優先解析 OSM 高度，缺值時將人行橋的 layer 至少取 1，再乘 6.5 公尺。它以約 4 公尺的間隔取樣、剔除中點位於建物內的橋段，判斷是否連接地面後才做坡道。商場外牆處應維持樓板高度，避免接近入口就降到地面。OSM layer 為上下相對順序，和百貨樓層或測量高度不能直接畫等號。

本筆記只用於設計與查核，沒有引入上游成品資料包、照片或原始碼。實作採用的路段和推估規則另見[走線紀錄](skywalk.md)。
