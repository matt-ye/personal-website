"""python tools/magong20.py taiwan.osm.pbf — © OpenStreetMap contributors"""
import json, sys, random, math
from pathlib import Path
import shapely as s
from shapely.ops import polygonize
from shapely.geometry import Point, Polygon, LineString

def extract(source):
    import osmium as o
    for w in o.FileProcessor(source).with_locations().with_filter(o.filter.EntityFilter(o.osm.WAY)):
        if not w.nodes: continue
        n = w.nodes[0]
        if 119.48 < n.lon < 119.63 and 23.51 < n.lat < 23.63:
            yield w.id, dict(w.tags), [(round((n.lon-119.56)*102000,1),round((23.568-n.lat)*110780,1)) for n in w.nodes]

rows = json.loads(Path(sys.argv[2]).read_text()) if sys.argv[1]=='--cache' else list(extract(sys.argv[1]))
bounds = s.box(-3100,-3600,4400,3300)
edges = [LineString(p).intersection(bounds) for i,t,p in rows if t.get('natural')=='coastline']
parts = list(polygonize(s.union_all(edges+[bounds.boundary])))
sea = Point(-800,-140)
assert any(g.contains(sea) for g in parts)
land = s.union_all([g for g in parts if g.area>500 and not g.contains(sea)])
assert land.contains(Point(200,40)) and not land.contains(Point(1,-140))
def coords(g):
    return [[round(x,1),round(y,1)] for x,y in g.coords]
def ring(g):
    return coords(g.exterior)[:-1]
def number(x):
    try: return float(x.rstrip(' m'))
    except ValueError: return 0

banks = [[ring(g),*[coords(h)[:-1] for h in g.interiors]] for g in s.get_parts(land.simplify(.6))]
roads,buildings,parks,piers,trees,infill = [],[],[],[],[],[]
classes = dict(primary=4,secondary=3,tertiary=2,residential=1,unclassified=1,living_street=1,service=0,cycleway=0,footway=0,path=0,pedestrian=0,steps=0)
focus = Point(0,-140)
area = land.intersection(focus.buffer(2650))
avoid = []
for i,t,p in rows:
    if len(p)<2 or i==378468033: continue
    line = LineString(p)
    if line.distance(focus)>2650: continue
    if t.get('man_made') in ['pier','breakwater','groyne']:
        piers.append(coords(line.simplify(.5)))
    kind = classes.get(t.get('highway','').removesuffix('_link'))
    if kind is not None and t.get('tunnel')!='yes':
        for g in s.get_parts(line.intersection(area)):
            if g.length<2: continue
            roads.append([kind,coords(g.simplify(.45))])
            avoid.append(g.buffer([2,4,5,6,7][kind],quad_segs=2))
    elif len(p)>3 and p[0]==p[-1]:
        g = Polygon(p)
        if not g.is_valid or g.area<16 or not area.contains(g): continue
        if t.get('building') not in [None,'no','roof']:
            avoid.append(g)
            if i==686992287: continue
            h,n = number(t.get('height','')),number(t.get('building:levels',''))
            buildings.append([round(h or n*3.2 or 9.6,1),2 if h else 1 if n else 0,ring(g.simplify(.5))])
        elif t.get('leisure')=='park' or t.get('landuse') in ['forest','grass','meadow'] or t.get('natural')=='wood':
            parks.append(ring(g.simplify(.4)))
        elif t.get('leisure') in ['pitch','swimming_pool'] or t.get('amenity') in ['parking','school']:
            avoid.append(g)

# Artistic roadside massing only. Keep a clear foreground around the temple and bay.
rng = random.Random(20)
free = area.buffer(-6).difference(s.union_all(avoid))
s.prepare(free)
used = []
for k,p in roads:
    if not k: continue
    line = LineString(p)
    for d in range(12,int(line.length),21):
        a,b = line.interpolate(d-1),line.interpolate(d+1)
        angle = math.atan2(b.y-a.y,b.x-a.x)
        u,v = math.cos(angle),math.sin(angle)
        for sign in [-1,1]:
            r = (11+k)*sign
            x,y = a.x-r*v,a.y+r*u
            if x<435 or math.hypot(x,y)>1900 or rng.random()<.17: continue
            g = Polygon([(x+u*l-v*w,y+v*l+u*w) for l,w in [(-9,-6),(9,-6),(9,6),(-9,6)]])
            if free.contains(g) and all(math.hypot(x-i,y-j)>20 for i,j in used):
                used.append((x,y))
                infill.append([rng.choice([6.4,9.6,12.8,16]),0,ring(g)])
green = free.intersection(s.union_all([s.box(20,-410,392,205),*[Polygon(p) for p in parks]]))
for g in s.get_parts(green):
    if g.area<60: continue
    x,y,X,Y = g.bounds
    for _ in range(min(500,int((X-x)*(Y-y)/140))):
        a,b = rng.uniform(x,X),rng.uniform(y,Y)
        if g.contains(Point(a,b)) and math.hypot(a-191,b-43)>39 and all(math.hypot(a-i,b-j)>5 for i,j in trees):
            trees.append([round(a,1),round(b,1)])
data=dict(source='© OpenStreetMap contributors',license='https://opendatacommons.org/licenses/odbl/1-0/',banks=banks,roads=roads,buildings=buildings,parks=parks,piers=piers,trees=trees,infill=infill)
print({k:len(v) for k,v in data.items()})
(Path(__file__).resolve().parents[1]/'src/magong20.json').write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf-8')
