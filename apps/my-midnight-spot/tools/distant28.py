"""Low-detail towers beyond the navigable Kaohsiung waterfront (Overpass/ODbL)."""
import json
import re
import sys
from pathlib import Path

import requests

query = '[out:json][timeout:50][bbox:22.58,120.27,22.66,120.335];(way["building"]["height"];way["building"]["building:levels"];);out tags center;'
if len(sys.argv)>1:
    raw=json.loads(Path(sys.argv[1]).read_bytes())
else:
    res=requests.get('https://overpass-api.de/api/interpreter',params={'data':query},headers={'User-Agent':'MidnightSpot/28 (https://mattye.dev)'},timeout=75)
    res.raise_for_status()
    raw=res.json()
    if raw.get('remark'): raise ValueError(raw['remark'])
def num(s):
    match=re.match(r'[0-9.]+',s or '')
    return float(match[0]) if match else 0
towers=[]
for e in raw['elements']:
    t=e['tags']
    h=num(t.get('height')) or num(t.get('building:levels'))*3.2
    if h<38 or t.get('building') in ('construction','no'):continue
    a=e['center']
    dx=(a['lon']-120.2888694)*51400
    dz=(22.618018-a['lat'])*55390
    x,z=(dx-2*dz)/5**.5,(2*dx+dz)/5**.5
    if max(abs(x),abs(z))<920 or x*x+z*z>1550**2:continue
    towers.append([round(x,1),round(z,1),round(h*.5,1)])
print(len(towers),max(towers,key=lambda p:p[2]))
Path('src/distant28.json').write_text(json.dumps(dict(source='© OpenStreetMap contributors · Overpass API · ODbL 1.0',timestamp=raw['osm3s']['timestamp_osm_base'],towers=towers),ensure_ascii=False,separators=(',',':')),encoding='utf8')
