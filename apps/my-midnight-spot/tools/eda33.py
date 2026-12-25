"""In app dir: python -B tools/eda33.py dist/map33.json dist/hill33.zip
https://api.openstreetmap.org/api/0.6/map.json?bbox=120.393,22.719,120.411,22.736
https://www.tgos.tw:443/MDE/VirtualDir_TC/Product/ddbacb6f-29c3-443c-8390-0a3643126298/分幅_高雄市20MDEM(2026).zip
"""
import sys
from pathlib import Path
import dem29
import json,math
from shapely.geometry import Polygon,LineString
d=json.load(open(sys.argv[1],encoding='utf8'))
ns={a['id']:(a['lon'],a['lat']) for a in d['elements'] if a['type']=='node'}
x,z=ns[7887007720]
def local(p):return (round((p[0]-x)*51400,1),round((z-p[1])*55370,1))
dem29.LON,dem29.LAT=x,z
dem29.EAST,dem29.SOUTH=102800,110740
dem29.SHA256='b29202c1eb9d4344577704fc050f219be7b40039b08e660bf0307e7baded9e29'
grid=dem29.sample_grid(dem29.load_tiles(Path(sys.argv[2]).read_bytes()),10,161)
out=dict(source='© OpenStreetMap contributors · ODbL 1.0 / 內政部地政司 2026 高雄市20公尺 DTM · https://data.gov.tw/dataset/178729 · https://data.gov.tw/license',origin=[x,z],grid=grid,blocks=[],roads=[],rides=[])
for a in d['elements']:
 if a['type']!='way':continue
 t=a.get('tags',{});n=t.get('name','')
 p=[local(ns[i]) for i in a['nodes']]
 l=LineString(p)
 c=list(map(round,l.centroid.coords[0]))

 if math.hypot(*c)>560:continue
 def path(step):return list(l.simplify(step).coords)
 if a['id']==221985397:out['grass']=path(2)
 elif a['id']==221985412:out['park']=path(2)
 elif t.get('attraction')=='log_flume':out['rides'].append(path(.8))
 elif l.is_ring and (t.get('building') or a['id'] in [733307158,733307159]) and Polygon(p).area>35:
  out['blocks'].append([a['id'],int(t.get('building:levels') or 0),path(1.1)[:-1]])
 elif t.get('highway') in ['primary','tertiary','secondary','unclassified','residential','service','living_street'] and not t.get('tunnel'):
  out['roads'].append([1.6 if t['highway']=='service' else 3.8,path(.8)])
print(len(out['blocks']),len(out['roads']),len(out['rides']))
print([i for i,h,p in out['blocks'] if i in (221985402,221985410,221985408,733307158,733307159)])
Path('src/eda33.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')

