# V14 台北跨年夜空

取台北 101 附近（北緯 25.03396°、東經 121.5645°）2027 年 1 月 1 日 00:00，亦即 UTC 2026 年 12 月 31 日 16:00。依 [美國海軍天文台簡式](https://aa.usno.navy.mil/faq/GAST) 估計格林威治平恆星時，加上東經後以時角和赤緯換成本地方向。天狼星約在正南方仰角 48°，北極星在北方。循環期間星位固定，平移飛行不產生星空視差。

| 預設 | 表現 | 整個半球送繪點數 |
| --- | --- | ---: |
| midnight | 都會深夜，壓低地平線紅光，僅留視星等 3.25 等以內的亮星 | 97 |
| stars | 較清澈的假想環境，霧更薄，放寬至 5.25 等 | 1,035 |
| dusk | V13 暮光與原有隨機星點，供同鏡位比較 | 4,600 |

星等門檻是美術取捨，當地能見度未確認。亮度與色溫取自星等和 B−V 色指數再壓縮對比，低空逐漸消光。採 J2000 座標，未校正歲差、自行、折射與 UT1 差值，未加入月球、行星與即時天氣。星數是遮擋、視角裁切前的值。

初始化時計算一次方向，星等由亮到暗排序。兩種新模式共用一批頂點，切換只改 drawRange 和 uniform。星點著色器取樣天空已有的移動雲紋，雲層經過會降低星光，無額外全螢幕後製。執行 `node check-sky14.mjs` 與 `node check-atmosphere.mjs` 檢查方向、切換及煙霧上限。手機實機幀率未確認。

## 星表授權與重建

[src/stars14.js](../src/stars14.js) 改編自 [Astronexus HYG v4.1](https://github.com/astronexus/HYG-Database)，星表子集沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。移除太陽及暗星，取赤經（時轉度）、赤緯、視星等及色指數（缺值取 0.4），四捨五入並排序。正式網頁只需要這份子集。

從應用程式根目錄使用 Python 3.10+，將[原始 CSV](https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv) 另存為 hyg14.csv，執行下列程式。若上游異動，先確認檔案版本、授權和校驗碼。

```python
import csv, hashlib, json
from pathlib import Path
src = Path("hyg14.csv")
assert hashlib.sha256(src.read_bytes()).hexdigest() == "d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd"
stars = []
with src.open(encoding="utf8") as f:
    for row in csv.DictReader(f):
        if row["id"] == "0" or float(row["mag"]) > 5.25:
            continue
        stars.append([round(float(row["ra"])*15, 4), round(float(row["dec"]), 4),
                      float(row["mag"]), round(float(row["ci"] or .4), 2)])
stars.sort(key=lambda row: row[2])
notice = """// Astronexus HYG v4.1, https://github.com/astronexus/HYG-Database
// Adapted subset under CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
// J2000 RA and Dec in degrees, visual magnitude, B-V. See tools/sky14.md.
export default [
"""
Path("src/stars14.js").write_text(notice+"".join("  "+json.dumps(s)+",\n" for s in stars)+"]\n",encoding="utf8",newline="\n")
print(len(stars),stars[:2])
```
