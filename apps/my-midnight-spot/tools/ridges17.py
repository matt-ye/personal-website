"""python tools/ridges17.py ntpc17.zip
內政部地政司 2026年版全臺灣20公尺網格數值地形模型DTM資料，新北市分幅
https://data.gov.tw/dataset/178729 政府資料開放授權條款第 1 版 https://data.gov.tw/license
https://www.tgos.tw/MDE/VirtualDir_TC/Product/4f3b8228-c9ce-4d75-8f63-75c55427681e/分幅_新北市20MDEM(2026).zip
"""
import hashlib, json, math, sys, zipfile
from pathlib import Path
from pyproj import Transformer

source=Path(sys.argv[1])
assert hashlib.sha256(source.read_bytes()).hexdigest()=='0b6817c43f8828da73cb8040f3d32f2e58453a772c97be85e053f393c344213f'
cx,cy=Transformer.from_crs(4326,3826,always_xy=True).transform(121.401+1698/100835,25.163+1388.5/110780)
# Polar bins centred on the pylon, clockwise from east. Keep the highest sample.
count=300
step=240
rings=[[0]*count for _ in range(57)]
with zipfile.ZipFile(source) as z:
    for name in z.namelist():
        if not name.endswith('.grd'): continue
        header=z.read(name[:-3]+'hdr').splitlines()
        x0,y0=map(int,header[10:12])
        if math.hypot(x0+1300-cx,y0+1400-cy)>15500:continue
        for row in z.read(name).splitlines():
            x,y,h=map(float,row.split())
            if h<25:continue
            x,y=x-cx,cy-y
            i=round(math.hypot(x,y)/step)
            if i<13 or i>=len(rings):continue
            j=round(math.atan2(y,x)*count/math.tau)%count
            rings[i][j]=max(rings[i][j],round(h))
print([max(r) for r in rings])
assert max(map(max,rings))>550
out=Path(__file__).resolve().parents[1]/'src/ridges17.json'
out.write_text(json.dumps(dict(step=step,rings=rings),separators=(',',':'))+'\n',encoding='utf8')
