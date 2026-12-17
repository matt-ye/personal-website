# 信義區地形資料

## 顯名聲明

內政部地政司 2026 [2026年版全臺灣20公尺網格數值地形模型DTM資料](https://data.gov.tw/dataset/178729)。

此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。

政府資料開放授權條款第 1 版 [https://data.gov.tw/license](https://data.gov.tw/license)

本作品裁切並重採樣臺北市分幅。開放授權適用原圖資。衍生圖片也應保留顯名聲明。政府機關未參與作品製作。

## 重建

1. 從[官方 CSV](https://opdadm.moi.gov.tw/api/v1/no-auth/resource/api/dataset/B6219841-E247-4743-958D-77FB61067092/resource/D788C60B-33CB-4A84-A438-EC6E8B7060F1/download) 對應的 [TGOS 臺北市分幅 ZIP](https://www.tgos.tw/MDE/VirtualDir_TC/Product/6dc9f9a5-484d-45b4-9373-80b2d080c051/分幅_臺北市20MDEM%282026%29.zip) 下載原檔，在本機另存為 tpe.zip。原始 ZIP 的 SHA-256 鎖定於腳本，更新前先核對來源及授權。
2. 在獨立 Python 環境執行 `python -m pip install pyproj==3.8.0`。於 app 根目錄執行 `python tools/terrain.py <tpe.zip 的路徑>`，覆寫 `src/terrain.json`。已用 Python 3.14.5 測試。建置與瀏覽不需要 Python。
3. 來源標頭記錄 TWD97[2020]、TWVD2001，各圖幅日期不同。以 EPSG:4326 轉 EPSG:3826 得到 101 中心 (121.5645, 25.03396) 對應的平面座標 (306965.551, 2769657.793)。以投影座標軸為準，未另做地殼運動或年代校正。
4. 從原始 20 m 節點以雙線性內插取樣。中心向四方各延伸 3000 m，間距 40 m，共 151×151 個高程值，單位公尺。從北到南逐列排列，每列由西向東。陣列索引為 `row * 151 + column`，從 0 起算。沒有以零填補缺值。

## 空間檢查

中心高程 7.8 m，全域範圍 −0.4 至 371.8 m。[象山基石參考點](https://ranger.suann.net/benchmark/象山-0d0363b6-ad0a-4276-a555-2bcaed6366d6) 約在中心東方 1122 m、南方 814 m。最近格點 (row 95, column 103) 高程 176.4 m，其周圍 5×5 格最高 180.4 m。粗網格會削弱尖峰，僅用於地形展示，無法判定步道位置與精確標高。
