# 私房煙火｜自選配樂、節拍運鏡與 MV 匯出提案

2026-12-18 研究紀錄，功能尚未實作。建議第一階段用參與者有權使用的本機音檔搭配三種鏡頭。無須登入、上傳、申請串流 API 或另設後端。聚會示範先準備一首自製曲，或一首已確認可公開演出、配影與發布的授權曲。

## 〈打上花火〉可以用嗎？

以 DAOKO × 米津玄師的〈打上花火〉為例，可提供[官方曲目所在的 Apple Music 歌單](https://music.apple.com/tw/playlist/%E5%89%B5%E4%BD%9C%E4%BA%BA-%E7%B1%B3%E6%B4%A5%E7%8E%84%E5%B8%AB/pl.b456ec38cd1e43f1bf70b57b5be9e046)供使用者另開收聽。該錄音在本專案的使用授權、費用與地區範圍均未確認。這次不內附錄音，也不預設能擷取串流。

| 方案 | 需要的資源與限制 | 建議 |
| --- | --- | --- |
| 本機檔案 | 瀏覽器檔案選取器、Web Audio、參與者有權使用的音檔 | 優先實作。只在裝置播放，不將檔案、檔名或波形送回網站 |
| Spotify | [開發者政策](https://developer.spotify.com/policy)禁止將錄音與視覺媒體同步 | 僅另開連結，排除節拍同步與錄製 |
| Apple Music | [MusicKit](https://developer.apple.com/musickit/)支援網頁播放。[開發者協議 §3.3.6(D)](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/)原則上禁止和其他內容同步，除非 Apple 文件另有明許 | 本案例外許可未確認，先用外部連結 |
| YouTube | [API 政策 III.I.7–9](https://developers.google.com/youtube/terms/developer-policies)限制分離音軌、隱藏播放器與背景播送 | 不抽音、不藏播放器，保留外部官方 MV 連結即可 |

**公開使用前**，分開確認詞曲與錄音授權。聚會播放需考量公開演出，錄成 MV 涉及重製，網站發布或直播需考量公開傳輸。留存授權證明、用途、地區、期間和署名要求。可向[智慧財產局列出的音樂與錄音授權管道](https://www.tipo.gov.tw/tw/copyright/717-19278.html)查詢，另見[表演、錄影與直播說明](https://www.tipo.gov.tw/tw/copyright/692-16299.html)和[網頁背景音樂說明](https://www.tipo.gov.tw/tw/copyright/692-13826.html)。

## 開發順序與驗收

1. **配樂試聽**。點擊「選擇配樂」後用 [Blob URL](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static) 交給單一 audio 元素，換曲釋放舊 URL。透過 [createMediaElementSource](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/createMediaElementSource) 接入音效共用的 AudioContext。音樂、煙火音量各自調整，距離延遲只套用煙火。手機不預先解碼整首曲目，格式無法播放時保留原煙火秀。用瀏覽器網路面板確認沒有上傳。
2. **節拍與鏡頭**。先支援手動 BPM、第一拍偏移和指定切點。提議以音樂播放秒數為基準，每拍長度為 60 除以 BPM。由 src/director.js 加入遠景環繞、快速穿越、節拍快切。主歌每八拍換景，副歌每四拍換景，重拍切到塔頂，擊發聲照常延遲。路徑先檢查 src/flight-bounds.js，沿用單鏡頭渲染。提供慢速與停用快切選項，減少動態偏好預設不快切。
3. **連播**。32 秒煙火輪替時讓歌曲繼續。手動洗牌或跳段保留音樂進度，重新計算下一個切點。定格同步暫停，返回分頁時用歌曲時間校正。測試兩輪洗牌、跨輪、換曲、手動接管，確認不重複播放或累積節拍漂移。
4. **另階段匯出**。預設僅匯出煙火畫面與音效。只有確認配影與發布授權的配樂才能混入。用 [canvas.captureStream](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream) 取影像，[createMediaStreamDestination](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/createMediaStreamDestination) 取混音，合成 MediaStream 後交給 MediaRecorder。先用 [isTypeSupported](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/isTypeSupported_static) 偵測格式，再錄短片確認可播放。片尾保留地圖、地形及音樂署名。實測 iOS Safari 與 Android Chrome 的記憶體、音畫同步及編碼支援，失敗時保留 PNG 和試聽。
