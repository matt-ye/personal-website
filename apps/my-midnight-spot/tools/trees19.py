"""python tools/trees19.py banks17.json (same local ways cache as tamsui.py --cache)."""
import csv, io, json, random, re, sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.request import urlopen

from shapely import STRtree, prepare
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

src = Path(__file__).resolve().parents[1] / "src"
ways = json.loads(Path(sys.argv[1]).read_text(encoding="utf8"))
data = json.loads((src / "tamsui.json").read_text(encoding="utf8"))
url = "https://data.ntpc.gov.tw/api/datasets/57f99afb-94e2-4e67-9de7-961f5e9a9e18/csv?size=1000000"
raw = urlopen(url, timeout=90).read().decode("utf-8-sig")
mix = {}
sections = "一二三四五六七八九"
for row in csv.DictReader(io.StringIO(raw)):
    town = row["town_na"]
    if town not in ("八里區", "淡水區") or row["site"] != "人行道":
        continue
    counts = {int(k[5:]): int(v) for k,v in row.items() if k.startswith("tree_") and v.isdigit() and int(v)}
    road = row["road_na"].replace(" ", "")
    names = [road]
    span = re.fullmatch(r"(.+路)(.)~(.)段", road)
    if span:
        root, start, end = span.groups()
        names = [root+s+"段" for s in sections[sections.index(start):sections.index(end)+1]]
    elif road.startswith("中正東路-"):
        names = ["中正東路","中正東路一段","中正東路二段"]
    elif town == "八里區" and road in ("中山路","中華路"):
        names += [road+"一段",road+"二段"]
    for name in names:
        mix[town,name] = counts

# OSM relation 7004405 outer. Only use dry parts rendered in the scene.
reserve = Polygon(next(p for i,t,p in ways if i == 476603241))
land = unary_union([Polygon(b[0],b[1:]) for b in data["banks"]]).buffer(-3)
bali = next(g for g in land.geoms if g.contains(Point(1200,1100)))
named, names, water = [], [], []
for i,t,p in ways:
    if "highway" in t and "name" in t and len(p)>1:
        named.append(LineString(p))
        names.append(t["name"])
    if t.get("natural") == "water" and len(p)>3 and p[0]==p[-1]:
        water.append(Polygon(p).buffer(2))
streets = STRtree(named)
roads = [(k,LineString(p)) for k,p in data["roads"]]
widths = [1.7,3.25,4.4,5.6,7.1]
blocked = STRtree(water + [Polygon(p).buffer(2) for h,b,p in data["buildings"]] +
                  [line.buffer(widths[k]+.65) for k,line in roads])
prepare(land)
prepare(bali)
rng = random.Random(1919)
trees = []
grid = defaultdict(list)
def plant(point, species, spacing):
    x,z = round(point.x),round(point.y)
    point = Point(x,z)
    if not land.contains(point) or len(blocked.query(point,predicate="intersects")):
        return False
    a,b = x//10,z//10
    for j in range(a-1,a+2):
        for l in range(b-1,b+2):
            if any((x-u)**2+(z-v)**2<spacing**2 for u,v in grid[j,l]):
                return False
    grid[a,b].append((x,z))
    trees.append([x,z,species])
    return True

used = Counter()
for k,line in roads:
    if not k: continue
    middle = line.interpolate(.5,normalized=True)
    i = streets.nearest(middle)
    if named[i].distance(middle)>1.5: continue
    key = ("八里區" if bali.contains(middle) else "淡水區",names[i])
    if key not in mix: continue
    counts = mix[key]
    for side in (-1,1):
        path = line.offset_curve(side*(widths[k]+2.4))
        for step in range(6, int(path.length)-3, 15):
            species = rng.choices(list(counts), weights=list(counts.values()))[0]
            if plant(path.interpolate(step), species, 8):
                used[key] += 1
print(used,Counter(t[2] for t in trees),flush=True)

# Use small clumps with clearings in parks and denser low scrub in the reserve.
for shape,kind,gap in [(reserve,-1,7)]+[(Polygon(p).buffer(0),0,19) for p in data["parks"]]:
    prepare(shape)
    a,b,c,d = shape.bounds
    for _ in range(round((c-a)*(d-b)/gap**2)):
        x,z = rng.uniform(a,c),rng.uniform(b,d)
        for _ in range(rng.randint(2,5)):
            point = Point(x+rng.gauss(0,gap*.45),z+rng.gauss(0,gap*.45))
            if shape.contains(point) and (kind or not reserve.contains(point)):
                plant(point,kind,4 if kind else 7)
print(len(trees),Counter(t[2] for t in trees))
(src/"trees19.json").write_text(json.dumps(trees,separators=(",",":"))+"\n",encoding="utf8")
