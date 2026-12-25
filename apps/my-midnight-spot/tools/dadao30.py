"""© OpenStreetMap contributors, ODbL 1.0. Run from app with shapely 2 + requests.
Pass the two cached Overpass responses as arguments for offline rebuilding."""
import json
import math
import re
import sys
from pathlib import Path
import requests
import shapely as s

AREA = '[out:json][timeout:80];(way["natural"="water"](25.037,121.483,25.08,121.516);relation["water"="river"](25.037,121.483,25.08,121.516);way["highway"](25.046,121.493,25.069,121.516);way["building"](25.046,121.493,25.069,121.516);way["man_made"="pier"](25.046,121.493,25.069,121.516);nwr["name"~"大稻埕碼頭|台北橋|臺北橋|貨櫃市集|大稻埕碼頭貨櫃市集|大稻埕水門"](25.046,121.493,25.069,121.516););out tags geom;'
WATER = '[out:json][timeout:60];rel(id:4010571,4615380,5145472);out geom;'

def read(i, query):
    if len(sys.argv)>i:
        data=json.loads(Path(sys.argv[i]).read_bytes())
    else:
        r=requests.get('https://overpass-api.de/api/interpreter',params={'data':query},
                       headers={'User-Agent':'MidnightSpot/30 (https://mattye.dev)'},timeout=115)
        r.raise_for_status()
        data=r.json()
    if data.get('remark'): raise ValueError(data['remark'])
    return data

def project(p):
    # Two metres per unit. Rotate to look across the river towards Pier 5.
    x=(25.0565-p['lat'])*55380
    z=(121.50765-p['lon'])*50450
    return round(.91*x+.414*z-15,2),round(-.414*x+.91*z-10,2)

def points(a):
    return [[round(x,2),round(z,2)] for x,z in a.coords]

def polygon(p):
    return [points(p.exterior)[:-1]]+[points(r)[:-1] for r in p.interiors]

def number(val):
    m=re.match(r'[0-9.]+',str(val))
    return float(m[0]) if m else 0

raw=read(1,AREA)
rivers=read(2,WATER)
rel=next(r for r in rivers['elements'] if r['id']==4010571)
def pieces(role):
    lines=[s.LineString(list(map(project,m['geometry']))) for m in rel['members'] if m['role']==role]
    return s.union_all(s.get_parts(s.polygonize(lines)))

bounds=s.box(-920,-810,920,910)
water=s.make_valid(pieces('outer').difference(pieces('inner'))).intersection(bounds).simplify(.55)
river=max(s.get_parts(water),key=lambda a:a.area)
land=bounds.difference(river)
assert river.is_valid and river.contains(s.Point(0,75))
roads=[]
town=[]
docks=[]
for e in raw['elements']:
    if e['type']!='way': continue
    tag=e['tags']
    path=list(map(project,e['geometry']))
    x,z=path[0]
    distance=min(math.hypot(x,z),math.hypot(x+360,z-194),math.hypot(x-80,z-420))
    if tag.get('man_made')=='pier': docks.append(path[:-1])
    if e['id']==655884914: market=path[:-1]
    if 'building' in tag and len(path)>=4 and distance<610:
        poly=s.Polygon(path)
        if not poly.is_valid or poly.area<8 or not bounds.contains(poly): continue
        h=number(tag.get('height'))/2 or number(tag.get('building:levels'))*1.65
        rank=distance/(1+min(5,poly.area/90)+min(4,h/10))
        if distance<170: rank*=.18
        if z<0:rank*=.62
        shape=poly.simplify(.52 if distance<200 else 1.35)
        if distance>200 and len(shape.exterior.coords)>7: shape=poly.minimum_rotated_rectangle
        town.append([rank,round(h,1),points(shape.exterior)[:-1]])
    road=tag.get('highway')
    if not road or road in ('steps','construction','proposed','platform'):continue
    if len(path)<2:continue
    line=s.LineString(path).intersection(bounds)
    if line.geom_type!='LineString' or line.length<2:continue
    if tag.get('name','').startswith(('台北大橋','忠孝橋')) and tag.get('bridge'): continue
    if tag.get('bridge')=='yes' and line.intersects(river) and (line.length>35 or path[0][0]<-280):continue
    if road in ('cycleway','footway','path','pedestrian'): width=1.45
    elif road in ('service','residential','living_street','unclassified'): width=2.55
    else: width=4.8
    width=number(tag.get('width'))/2 or number(tag.get('lanes'))*1.65 or width
    if distance>290 and width<3: continue
    roads.append([round(min(10,width),2),points(line.simplify(.6)),int(tag.get('bridge')=='yes')])
# Optional third argument: Taipei City Construction Management Office, building
# permit outlines (dataset 151936, taipei_1151005), OGDL Taiwan 1.0.
# Only read geometry and floor count. Retain OSM wherever coverage overlaps.
extra=0
if len(sys.argv)>3:
    import shapefile
    import hashlib
    from pyproj import Transformer
    if hashlib.sha256(Path(sys.argv[3]).read_bytes()).hexdigest()!='f063f6a7ef5d8e4062aa4e822db9278d16e502877d8ef0d0f40a8e07bdf48734':
        raise ValueError('Check updated permit geometry before importing')
    toLL=Transformer.from_crs(3826,4326,always_xy=True)
    cx,cy=Transformer.from_crs(4326,3826,always_xy=True).transform(121.51,25.0565)
    index=s.STRtree([s.Polygon(p) for _,_,p in town]+[s.LineString(path).buffer(w*.36) for w,path,_ in roads])
    taken=[]
    with shapefile.Reader(sys.argv[3]) as reader:
        for item in reader.iterShapeRecords(bbox=(cx-600,cy-740,cx+660,cy+740),fields=['bud_floor']):
            floors=item.record.bud_floor
            if not item.shape.shapeType or not floors or not 1<=floors<=60:continue
            for shape in s.get_parts(s.geometry.shape(item.shape.__geo_interface__)):
                if not shape.is_valid or shape.area<30 or shape.geom_type!='Polygon':continue
                path=[project(dict(zip(['lon','lat'],toLL.transform(x,y)))) for x,y in shape.exterior.coords]
                poly=s.Polygon(path).simplify(.65)
                if not poly.is_valid or poly.area<8 or poly.intersects(river):continue
                if len(index.query(poly,predicate='intersects')):continue
                if any(poly.intersects(p) for p in taken):continue
                taken.append(poly)
                x,z=poly.centroid.coords[0]
                town.append([math.hypot(x,z)/14,round(floors*1.65,1),points(poly.exterior)[:-1]])
                extra+=1
    print('Permit infill',extra)
town.sort()
out=dict(permitInfill=extra,source='© OpenStreetMap contributors / ODbL 1.0',timestamp=raw['osm3s']['timestamp_osm_base'],
         water=polygon(river),land=[polygon(p) for p in s.get_parts(land) if p.area>10],
         market=market,docks=docks,roads=roads,buildings=[row[1:] for row in town])
print(len(roads),len(town),len(out['buildings']),sum(h>0 for h,p in out['buildings']),len(out['land']))
for z in (45,66,85):print(z,river.intersection(s.LineString([(-250,z),(250,z)])))
Path('src/dadao30.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
