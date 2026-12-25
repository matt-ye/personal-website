# V21 西瀛虹橋與馬公觀音亭

## 影像與建築參考

本次直接檢視以下三張照片。只依外形重繪，沒有把原圖打包進場景。

- [西瀛虹橋側面](https://www.foreignersintaiwan.com/uploads/5/4/3/2/54326073/img-4080-copy_orig.jpg)可辨認紅色墩柱、藍色鋼拱、橋底交叉支撐和橋側扶手。另見 [Foreigners in Taiwan 園區紀錄](https://www.foreignersintaiwan.com/blog/guanyin-temple-recreation-area)。
- [從引道看橋面](https://img.imccp.com/Photo/2018/6/ph/guanyinting/14.jpg)顯示藍階梯和兩側密欄。夜景仍保留 V20 彩虹光帶，另加扶手亮邊和踏階。
- [馬公觀音亭正面](https://penghu-info.jp-tyo-1.linodeobjects.com/01_Img/Show/23/08/5b6d3be8af61660d6d1564e86f74980f.jpg)可見中央方門、兩側弧形門、白灰牆、紅柱、分段翹起的瓦頂與後方兩處樓閣。依[國家文化記憶庫的側照說明](https://tcmb.culture.tw/zh-tw/detail?id=151260&indexCode=Culture_Object)和[臺灣宗教文化地圖](https://taiwangods.moi.gov.tw/religious_culture/html/landscape/1_0011.aspx?i=99)安排兩側鐘鼓樓及天井。

找到 [FPV 空中影視的花火節開幕影片](https://www.youtube.com/watch?v=6fUhh_5phbU)與[從階梯俯瞰園區的夕陽影片](https://www.youtube.com/watch?v=vIN3k1VXjRo)。完成初版後，透過瀏覽器抽看開幕空拍約 00:26 與夕陽影片約 00:21。前者可見夜間海岸、橋線與海上火光，後者可見由園區通往海邊的鋪面、草地、拱橋與紅墩。後段跳播停在緩衝，未完整看完。寺廟立面與橋下構件以照片為準。定位與尺度沿用 [V20](xiying20.md)。階數、構材尺寸、鐘鼓樓高度和顏色為近似值，側門採凹面示意，沒有可飛入的廟內空間。

## 效能和比較

使用原本的橋體、燈帶、殿堂三個網格及一批光點。瓦紋改用貼近屋面的四邊形，手機減少曲面切段、階數與底部斜撐，省略踏階亮邊。地標本身的三角形數量不含周邊街廓及海面。

| 畫質 | V20 | V21 |
| --- | ---: | ---: |
| 桌機 | 26,668 | 29,648 |
| 手機 | 11,084 | 17,912 |

傳入 xiying20 的第四個參數 true 即復原 V20 細節，方便比較橋上、彩虹橋拱與觀音亭三個預設鏡位。執行 node check-penghu.mjs 驗證兩組細節下的鏡頭位置與穿橋路徑。實機幀率未確認。
