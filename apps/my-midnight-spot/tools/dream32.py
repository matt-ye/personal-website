"""Run in the app directory with a local OSM map extract.
GET https://api.openstreetmap.org/api/0.6/map.json?bbox=120.3035,22.592,120.3105,22.5978
"""
from pathlib import Path
import sys
import json
d=json.load(open(sys.argv[1],encoding="utf8"))
x,z=json.load(open("src/dream28.json",encoding="utf8"))['origin']
def loc(a):
 u,v=(a['lon']-x)*51400,(z-a['lat'])*55390
 return (round((u*8-v*3)/73**.5,1),round((u*3+v*8)/73**.5,1))
nodes={a['id']:loc(a) for a in d['elements'] if a['type']=='node'}
out=dict(source='© OpenStreetMap contributors · ODbL 1.0',origin=[x,z],road=[],rail=[])
for e in d['elements']:
 if e['type']!='way':continue
 t=e.get('tags',{})
 q=[nodes[i] for i in e['nodes']]

 if e['id']==205030322:out['mall']=q[:-1]
 if len(q)<2 or min(u*u+v*v for u,v in q)>155**2:continue
 if t.get('railway')=='light_rail':out['rail'].append(q)
 if t.get('name') in ('時代大道','成功二路','中華五路','新光路','凱旋四路') and t.get('highway') in ('primary','secondary','tertiary'):
  out['road'].append(q)
assert len(out['mall'])>20 and out['rail'] and out['road']
Path('src/dream32.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')
