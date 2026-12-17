// PNG iTXt keeps source notices with the download without painting UI over the frame.
const attribution = `© OpenStreetMap contributors · https://www.openstreetmap.org/copyright
Geofabrik Taiwan 2026-12-16 · modified database xinyi.json · ODbL 1.0
https://opendatacommons.org/licenses/odbl/1-0/
地形改作自內政部地政司 2026 年版全臺灣20公尺網格數值地形模型DTM資料 https://data.gov.tw/dataset/178729
此開放資料依政府資料開放授權條款 (Open Government Data License) 進行公眾釋出，使用者於遵守本條款各項規定之前提下，得利用之。
政府資料開放授權條款第 1 版 https://data.gov.tw/license`

export function creditPNG(blob) {
  const data = new TextEncoder().encode('iTXtCopyright\0\0\0\0\0' + attribution)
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
