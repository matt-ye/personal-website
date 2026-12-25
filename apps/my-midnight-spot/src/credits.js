// PNG iTXt keeps source notices with the download without painting UI over the frame.
const attribution = `Drone by NateGazzard https://poly.pizza/m/DNbUoMtG3H · CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ · adapted mesh, baked colors and compressed geometry
星表改編自 Astronexus HYG v4.1 https://github.com/astronexus/HYG-Database · CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
© OpenStreetMap contributors · https://www.openstreetmap.org/copyright
Geofabrik Taiwan 2026-12-16 · modified databases xinyi.json, trees10.json, lamps10.json, heights10.json, skywalk.json, podiums.json, lanes.json · ODbL 1.0
https://opendatacommons.org/licenses/odbl/1-0/
臺北市政府工務局公園處 臺北市行道樹及公園樹木分布圖、臺北市路燈位置分布圖
https://data.taipei/dataset/detail?id=7a49d00c-a5ff-4a6b-be9e-aaa6dc1ff7e8
https://data.taipei/dataset/detail?id=262e80cf-579c-4bfb-ba73-31621bc84616
臺北市建築管理工程處 臺北市建築執照套繪圖 https://data.gov.tw/dataset/151936 臺北市歷年使用執照摘要 https://data.gov.tw/dataset/128203
空橋校準參考臺北市政府工務局新建工程處 2025-07-01 人行天橋一覽表
地形改作自內政部地政司 2026 年版全臺灣20公尺網格數值地形模型DTM資料 https://data.gov.tw/dataset/178729
此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。
政府資料開放授權條款第 1 版 https://data.gov.tw/license`

export function creditPNG(blob, place = 'taipei') {
  const source =
    place==='npm34'?attribution.split('Geofabrik')[0]+'npm34.json · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/':
    place==='eda33'?attribution.split('Geofabrik')[0]+'eda33.json · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/ · 內政部地政司 高雄市 2026 20m DTM https://data.gov.tw/dataset/178729 · 政府資料開放授權條款第 1 版 https://data.gov.tw/license':
    place==='dadao30'?attribution.split('Geofabrik')[0]+'Overpass API · dadao30.json · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/\n臺北市建築管理工程處 臺北市建築執照套繪圖 https://data.gov.tw/dataset/151936 · 政府資料開放授權條款第 1 版 https://data.gov.tw/license':place==='lake29'?attribution.split('Geofabrik')[0]+'Overpass API · lake29.json, relief29.json · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/'+attribution.slice(attribution.indexOf('地形改作')): place === 'love28' || place === 'dream'
      ? attribution.split('Geofabrik')[0] + 'Overpass API · '+(place==='dream'?'dream28.json, OSM API · dream32.json':'kaohsiung27.json, skyline28.json, distant28.json')+' · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/'
      : place === 'love27' ? attribution.split('Geofabrik')[0]+'Overpass API, modified database kaohsiung27.json · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/' : place === 'penghu'
      ? attribution.split('Geofabrik')[0] +
        'Geofabrik Taiwan 2026-12-16 · modified database magong20.json · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/'
      : place === 'tamsui'
        ? attribution.split('Geofabrik')[0] +
          'Geofabrik Taiwan 2026-12-16 · modified databases tamsui.json, terrain18.json, trees19.json, lamps19.json · ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/' +
          '\n新北市政府 路燈資料 https://data.gov.tw/dataset/123962 · 行道樹資料 https://data.gov.tw/dataset/125339' +
          attribution.slice(attribution.indexOf('\n地形改作'))
        : place === 'taipei' ? attribution : attribution.split('© OpenStreetMap')[0] + 'Midnight Spot · ' + place + ' · illustrative model'
  const data = new TextEncoder().encode('iTXtCopyright\0\0\0\0\0' + source)
  let crc = 0xffffffff
  for (const byte of data) {
    crc ^= byte
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  function uint(n) {
    const bytes = new DataView(new ArrayBuffer(4))
    bytes.setUint32(0, n)
    return bytes
  }
  // IHDR occupies the first 33 bytes including the signature.
  return new Blob([blob.slice(0, 33), uint(data.length - 4), data, uint(~crc), blob.slice(33)], {
    type: 'image/png',
  })
}
