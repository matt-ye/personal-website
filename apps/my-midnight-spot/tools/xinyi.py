"""Extract independent ODbL outlines from the Geofabrik Taiwan PBF."""
import collections
import hashlib
import json
import re
import sys
from pathlib import Path

import osmium
from pyproj import Transformer
from shapely.geometry import box, Polygon, LineString

source = Path(sys.argv[1])
with source.open('rb') as f:
    assert hashlib.file_digest(f, 'md5').hexdigest() == '361de6492cde29c4fdff0ab614379d74'
project = Transformer.from_crs(4326, 3826, always_xy=True)
cx, cy = project.transform(121.5645, 25.03396)
bounds = box(-2400, -2400, 2400, 2400)
roads, buildings, parks = [], [], []
classes = dict(motorway=4, trunk=4, primary=4, secondary=3, tertiary=2,
               residential=1, unclassified=1, living_street=1)
names = collections.Counter()

def height(s):
    match = re.fullmatch(r'([0-9]+(?:[.][0-9]+)?) *(?:m)?', s or '')
    return float(match[1]) if match else 0

def points(line):
    return [[round(x, 1),round(y, 1)] for x,y in line.coords]

outer = {}
for rel in osmium.FileProcessor(str(source), osmium.osm.RELATION).with_filter(osmium.filter.KeyFilter('building')):
    if rel.tags.get('type')=='multipolygon':
        for member in rel.members:
            if member.type=='w' and member.role=='outer':
                outer[member.ref] = dict(rel.tags)

fp = (osmium.FileProcessor(str(source)).with_locations()
      .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
      )
for way in fp:
    if len(way.nodes)<2 or not way.nodes[0].location.valid():
        continue
    a = way.nodes[0]
    if abs(a.lon-121.5645)>.07 or abs(a.lat-25.03396)>.07:
        continue
    t = outer.get(way.id,way.tags)
    podium = way.id in (64566862,615183624,1159328963,1159328964)
    road = classes.get(t.get('highway','').removesuffix('_link'))
    building = podium or t.get('building') not in [None,'no','roof']
    if not (road or building or t.get('leisure')=='park' or t.get('landuse')=='grass'):
        continue
    xy = []
    for node in way.nodes:
        if node.location.valid():
            x,y = project.transform(node.lon,node.lat)
            xy.append((x-cx,cy-y))
    if road and len(xy)>1 and t.get('tunnel')!='yes':
        path = LineString(xy).intersection(bounds)
        for line in getattr(path,'geoms',[path]):
            if line.length>2:
                roads.append([road,points(line.simplify(1))])
                names[t.get('name','')] += 1
    elif len(xy)>3 and way.is_closed():
        shape = Polygon(xy)
        if not shape.is_valid or not bounds.contains(shape) or shape.area<24:
            continue
        ring = points(shape.simplify(1.2).exterior)[:-1]
        if not building:
            parks.append(ring)
            continue
        # Keep the original tower model at the origin.
        if way.id==1159328965:
            print('Tower mask',way.id,t.get('name'),shape.bounds)
            continue
        h,levels = height(t.get('height')),height(t.get('building:levels'))
        if h>200: print(way.id,t.get('name'),h,shape.bounds)
        buildings.append([round(h or levels*3.2 or 12,1),2 if h else 1 if levels else 0,ring])

print(names.most_common(20), len(roads),len(buildings),len(parks),collections.Counter(b[1] for b in buildings))
assert len(buildings)>500 and len(roads)>300
out = Path(__file__).resolve().parents[1]/'src'/'xinyi.json'
out.write_text(json.dumps(dict(source='© OpenStreetMap contributors, Geofabrik Taiwan 2026-12-16',
                  license='https://opendatacommons.org/licenses/odbl/1-0/',
                  roads=roads,buildings=buildings,parks=parks),separators=(',',':'))+'\n')
