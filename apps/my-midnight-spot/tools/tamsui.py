"""python tools/tamsui.py taiwan.osm.pbf (same Geofabrik extract as xinyi.py).
Use --cache file.json to process pre-extracted local ways instead.
© OpenStreetMap contributors https://www.openstreetmap.org/copyright
"""
import sys, json, hashlib, re
from pathlib import Path
from shapely.geometry import box, Point, Polygon, LineString
from shapely.ops import unary_union, polygonize

def extract(source):
    import osmium
    with open(source, 'rb') as f:
        assert hashlib.file_digest(f,'md5').hexdigest()=='361de6492cde29c4fdff0ab614379d74'
    for w in osmium.FileProcessor(source).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)):
        if len(w.nodes)<2 or not w.nodes[0].location.valid(): continue
        a=w.nodes[0]
        if abs(a.lon-121.401)>.09 or abs(a.lat-25.163)>.09: continue
        yield w.id,dict(w.tags),[(round((n.lon-121.401)*100835,1),round((25.163-n.lat)*110780,1)) for n in w.nodes if n.location.valid()]

rows=json.loads(Path(sys.argv[2]).read_text()) if sys.argv[1]=='--cache' else list(extract(sys.argv[1]))
ways={i:p for i,t,p in rows}
extent=box(-3500,-4800,5500,3300)
# Relation 4010571 outer ways, clipped at sea and upstream of the scene.
north=[284189497,284189498,9411316,1319607999,425756655,425756659,425756665,334865418]
south=[345454322,702991139,702991143,107208260,286125204,286125218,824273209]
edges=[extent.boundary]
for i in north+south:
    p=ways[i]
    if i==1319607999: p=p[2:]
    if i==702991143: p=p[:-2]
    edges.append(LineString(p).intersection(extent))
land=unary_union([g for g in polygonize(unary_union(edges)) if g.contains(Point(3300,-2200)) or g.contains(Point(1200,1100))])
assert land.area>17000000 and not land.contains(Point(1690,-1390))
land=land.difference(Polygon(ways[126868437]).buffer(0))
def parts(g):
    return getattr(g,'geoms',[g])
def points(g):
    return [[round(x,1),round(z,1)] for x,z in g.coords]
def number(s):
    match=re.fullmatch(r'([0-9]+(?:[.][0-9]+)?) *(?:m)?',s or '')
    return float(match[1]) if match else 0
banks=[[points(r)[:-1] for r in [g.exterior,*g.interiors]] for g in parts(land.simplify(1.5)) if g.area>10]
roads,buildings,parks,piers=[],[],[],[]
classes=dict(trunk=4,motorway=4,primary=4,secondary=3,tertiary=2,residential=1,unclassified=1,living_street=1,service=0,cycleway=0,footway=0)
focus=Point(1550,-1085)
area=land.intersection(focus.buffer(3150))
for i,t,p in rows:
    if len(p)<2 or i in [290473808,102942174,102942175,102942180] or any(k in t.get('name','') for k in ('淡江大橋','情人橋','情人塔')): continue
    if t.get('man_made') in ['pier','breakwater','groyne'] and LineString(p).distance(focus)<3100:
        piers.append(points(LineString(p).simplify(.8)))
        continue
    kind=classes.get(t.get('highway','').removesuffix('_link'))
    if kind!=None and t.get('tunnel')!='yes':
        line=LineString(p)
        if not kind and line.distance(focus)>1750: continue
        for g in parts(line.intersection(area)):
            if g.length>4: roads.append([kind,points(g.simplify(1))])
    elif len(p)>3 and p[0]==p[-1]:
        b=t.get('building') not in [None,'no','roof']
        if not b and t.get('landuse') not in ['grass','forest','meadow'] and t.get('natural')!='wood' and t.get('leisure')!='park':continue
        g=Polygon(p)
        if g.area<25 or not g.is_valid or not area.contains(g):continue
        ring=points(g.simplify(.85).exterior)[:-1]
        if b:
            h,n=number(t.get('height')),number(t.get('building:levels'))
            buildings.append([round(h or n*3.2 or 12,1),2 if h else 1 if n else 0,ring])
        else:parks.append(ring)
data=dict(source='© OpenStreetMap contributors, Geofabrik Taiwan 2026-12-16',
          license='https://opendatacommons.org/licenses/odbl/1-0/',banks=banks,roads=roads,buildings=buildings,parks=parks,piers=piers)
print(land.area,[len(x) for x in [banks,roads,buildings,parks,piers]])
(Path(__file__).resolve().parents[1]/'src/tamsui.json').write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf-8')
