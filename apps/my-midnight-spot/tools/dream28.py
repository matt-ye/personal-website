"""Rebuild the Dream Mall vicinity. python tools/dream28.py [cached-overpass.json]"""
import json
from pathlib import Path
import re
import sys

import requests
from shapely.geometry import Polygon, LineString, box
from shapely import get_parts, make_valid

query = '[out:json][timeout:45][bbox:22.584,120.291,22.606,120.319];(way["building"];way["highway"];way["railway"="light_rail"];way["leisure"="park"];nwr["name"~"高雄之眼|夢時代購物中心"];);out tags geom;'
if len(sys.argv)>1:
    raw=json.loads(Path(sys.argv[1]).read_bytes())
else:
    r=requests.get('https://overpass-api.de/api/interpreter',params={'data':query},headers={'User-Agent':'MidnightSpot/28 (https://mattye.dev)'},timeout=65)
    r.raise_for_status()
    raw=r.json()
wheel=next(e for e in raw['elements'] if e['tags'].get('attraction')=='big_wheel')
out=dict(source='© OpenStreetMap contributors · Overpass API · ODbL 1.0',timestamp=raw['osm3s']['timestamp_osm_base'],origin=[wheel['lon'],wheel['lat']],buildings=[],roads=[],parks=[])
def local(point):
    x=(point['lon']-wheel['lon'])*51400
    z=(wheel['lat']-point['lat'])*55390
    return ((x*8-z*3)/73**.5,(x*3+z*8)/73**.5)
def num(s):
    match=re.match(r'[0-9.]+',s or '')
    return float(match[0]) if match else 0
def points(seq):
    return [[round(a,1),round(b,1)] for a,b in seq]
boundary=box(-420,-420,420,420)
for e in raw['elements']:
    t=e['tags']
    if e['type']!='way' or 'geometry' not in e: continue
    pts=[local(p) for p in e['geometry']]
    if len(pts)<2:continue
    kind=t.get('highway','')
    widths={'primary':11,'secondary':8,'tertiary':5,'residential':3,'unclassified':3,'service':2}
    if kind in widths and not t.get('tunnel'):
        for path in get_parts(LineString(pts).intersection(boundary)):
            if path.length>1:out['roads'].append([num(t.get('width'))/2 or widths[kind],points(path.simplify(.4).coords)])
    if len(pts)<4 or pts[0]!=pts[-1] or not ('building' in t or t.get('leisure')=='park'):continue
    for p in get_parts(make_valid(Polygon(pts)).intersection(boundary)):
        if p.geom_type!='Polygon' or p.area<12 or p.intersects(box(-58,-23,58,27)): continue
        ring=points(p.simplify(.4).exterior.coords[:-1])
        if 'building' in t:
            out['buildings'].append([round(num(t.get('height'))/2 or num(t.get('building:levels'))*1.6,2),ring])
        else:out['parks'].append(ring)
print(out['timestamp'],len(out['buildings']),len(out['roads']),len(out['parks']),sum(h>0 for h,p in out['buildings']))
Path('src/dream28.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')
