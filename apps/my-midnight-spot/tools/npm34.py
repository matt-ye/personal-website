"""Build from https://api.openstreetmap.org/api/0.6/map.json?bbox=120.286,23.465,120.304,23.48
python tools/npm34.py dist/map34.json   (requires Shapely)
"""
from pathlib import Path
import sys
from shapely.geometry import box
import json,math
from shapely.geometry import Polygon,LineString
d=json.load(open(sys.argv[1],encoding='utf8'))
ns={a['id']:(a['lon'],a['lat']) for a in d['elements'] if a['type']=='node'}
def point(i):
 x,y=ns[i]
 return (round((x-120.2928)*51050+8,1),round((23.4736-y)*55380-18,1))
named={388629461:'zhishan',388629209:'zhide',388629463:'isleA',388629464:'isleB',
       607114213:'bridge',388629213:'east',1213839591:'north',388629208:'museum',
       1492546591:'ink',1492546593:'glass',1221362072:'tail',1492546585:'court'}
out=dict(source='© OpenStreetMap contributors · ODbL 1.0',paths=[],blocks=[],origin=[120.2928,23.4736])
area=box(-290,-295,320,285)
for a in d['elements']:
 if a['type']!='way':continue
 p=[point(i) for i in a['nodes']]
 t=a.get('tags',{});n=t.get('name','');l=LineString(p);i=a['id']

 if i in named:
  out[named[i]]=p[:-1] if l.is_ring else p
 elif area.intersects(l):
  kind=t.get('highway')
  if kind and not t.get('bridge') and not t.get('tunnel') and not t.get('indoor') and t.get('area')!='yes':
   w=1.25 if kind in ['footway','cycleway','steps','path','pedestrian'] else 2.2 if kind=='service' else 4
   if l.length>2:out['paths'].append([w,list(l.simplify(.55).coords)])
  elif l.is_ring and 'building' in t and Polygon(p).area>20:
   out['blocks'].append([int(t.get('building:levels') or 0),list(l.simplify(.5).coords)[:-1]])
assert all(k in out for k in named.values())
for lake in ('zhishan','zhide'):
 assert Polygon(out[lake]).is_valid
print(len(out['paths']),len(out['blocks']))
Path('src/npm34.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')
