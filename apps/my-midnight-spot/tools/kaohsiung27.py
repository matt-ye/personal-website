"""Extract Love Bay © OpenStreetMap contributors (ODbL 1.0). Requires requests and Shapely 2.
python tools/kaohsiung27.py [cached-overpass.json]
Origin = bbox center of OSM way 913343429. +Z toward harbour, +X toward C11.
Coordinates, widths and heights in scene units (2 m). Height zero means unknown.
"""
import json
from pathlib import Path
import re
import sys

import requests
import shapely as s
from shapely.ops import polygonize

QUERY = '[out:json][timeout:60][bbox:22.605,120.275,22.631,120.303];(way["building"];way["natural"="coastline"];way["natural"="water"];way["highway"];way["railway"="light_rail"];way["bridge"];nwr["public_transport"];way["man_made"="pier"];way["leisure"="park"];);out tags geom;'
RIVER = '[out:json][timeout:30];rel(3125300);out geom(22.604,120.274,22.632,120.304);'


def fetch(query):
    response = requests.get('https://overpass-api.de/api/interpreter', params={'data':query},
                            headers={'User-Agent':'MidnightSpot/27 (https://mattye.dev)'}, timeout=90)
    response.raise_for_status()
    result = response.json()
    if result.get('remark'):
        raise ValueError(result['remark'])
    return result


def xy(p):
    x = (p['lon']-120.2888694)*51400
    z = (22.618018-p['lat'])*55390
    return (round((x-2*z)/5**.5, 1), round((2*x+z)/5**.5, 1))


def number(value):
    found = re.match(r'^\d+(?:\.\d+)?', value or '')
    return float(found[0]) if found else 0


def coords(g):
    return [(round(x, 1),round(z, 1)) for x,z in g.coords]


def ring(g):
    return coords(g.exterior)[:-1]


bounds = s.box(-470,-470,470,470)
if len(sys.argv)>1:
    raw = json.loads(Path(sys.argv[1]).read_bytes())
else:
    raw = fetch(QUERY)
    raw['river'] = fetch(RIVER)['elements'][0]

coast = []
tracks = []
out = dict(source='© OpenStreetMap contributors · Overpass API · ODbL 1.0',
           timestamp=raw['osm3s']['timestamp_osm_base'], land=[], parks=[], piers=[],
           roads=[], bridges=[], buildings=[], landmarks=[], tracks=[], stations=[])
# Full widths, metres, where OSM does not supply width or lane count.
widths = dict(primary=18,secondary=14,tertiary=10,unclassified=6,residential=5,
              service=3.5,living_street=4,pedestrian=4,cycleway=2.5,footway=2,path=2)
for e in raw['elements']:
    t = e.get('tags',{})
    name = t.get('name','')
    if e['type']=='node' and t.get('railway')=='station' and name in ('旅運中心','真愛碼頭','光榮碼頭','駁二大義'):
        out['stations'].append([name,*xy(e)])
    if e['type']!='way' or len(e.get('geometry',[]))<2:
        continue
    a = [xy(p) for p in e['geometry']]
    line = s.LineString(a)
    if not bounds.intersects(line):
        continue
    clipped = line.intersection(bounds)
    if t.get('natural')=='coastline':
        coast.append(clipped)
    if t.get('railway')=='light_rail' and t.get('service')!='crossover':
        tracks.append(clipped)
    kind = t.get('highway','').removesuffix('_link')
    if kind in widths and t.get('area')!='yes' and not t.get('tunnel'):
        bridge = t.get('bridge') not in (None,'no')
        width = number(t.get('width')) or number(t.get('lanes'))*3.3 or widths[kind]
        for segment in s.get_parts(clipped):
            if segment.length<.5:
                continue
            out['bridges' if bridge else 'roads'].append([round(width/2,2),coords(segment.simplify(.3))])
    if a[0]!=a[-1] or len(a)<4:
        continue
    for g in s.get_parts(s.make_valid(s.Polygon(a)).intersection(bounds)):
        if g.geom_type!='Polygon' or g.area<3:
            continue
        polygon = ring(g.simplify(.25))
        if name.startswith(('高雄流行音樂中心-','海豚0')) and 'building' in t:
            out['landmarks'].append([name,polygon])
        elif 'building' in t and t.get('building') not in ('roof','no','construction') and t.get('railway')!='platform' and t.get('location')!='underground':
            height = number(t.get('height')) or number(t.get('building:levels'))*3.2
            out['buildings'].append([round(height/2,1),polygon])
        elif t.get('leisure')=='park':
            out['parks'].append(polygon)
        elif t.get('man_made')=='pier':
            out['piers'].append(polygon)

def region(edges, point):
    return next(g for g in polygonize(s.union_all(edges+[bounds.boundary])) if g.contains(s.Point(*point)))

river = []
for member in raw['river']['members']:
    points = [xy(p) for p in member.get('geometry',[]) if p]
    if len(points)>1:
        river.append(s.LineString(points).intersection(bounds))
land = region(coast,(0,0)).difference(region(river,(160,0)))
for g in s.get_parts(land):
    if g.area>1:
        assert not g.interiors
        out['land'].append(ring(g.simplify(.1)))
for g in s.get_parts(s.line_merge(s.union_all(tracks))):
    if g.length>700:
        path = coords(g.simplify(.08))
        out['tracks'].append(path if path[0][1]<path[-1][1] else path[::-1])
assert len(out['tracks'])==2 and len(out['stations'])==4 and len(out['landmarks'])==7
print({k:len(v) for k,v in out.items() if isinstance(v,list)})
print('Heights from OSM height or storeys:',sum(h>0 for h,_ in out['buildings']))
Path('src/kaohsiung27.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf8')
