"""Match OSM carriageway tags and junction nodes to xinyi.py geometry."""
import hashlib
import json
import re
import sys
from pathlib import Path

import osmium
from pyproj import Transformer
from shapely.geometry import LineString, box

src = Path(__file__).resolve().parents[1] / "src"
base = json.loads((src / "xinyi.json").read_text(encoding="utf8"))
source = Path(sys.argv[1])
with source.open("rb") as f:
    assert hashlib.file_digest(f, "md5").hexdigest() == "361de6492cde29c4fdff0ab614379d74"

project = Transformer.from_crs(4326, 3826, always_xy=True)
cx, cy = project.transform(121.5645, 25.03396)
bounds = box(-2400, -2400, 2400, 2400)
classes = dict(motorway=4, trunk=4, primary=4, secondary=3, tertiary=2,
               residential=1, unclassified=1, living_street=1)
roads, crossings, signals = [], [], []


def xy(node):
    x, y = project.transform(node.lon, node.lat)
    return x - cx, cy - y


def tags(way):
    t = way.tags
    props = dict(id=way.id, highway=t["highway"])
    for key in ("name", "sidewalk", "sidewalk:left", "sidewalk:right",
                "turn:lanes", "turn:lanes:forward", "turn:lanes:backward"):
        if t.get(key):
            props[key] = t[key]
    for key in ("lanes", "lanes:forward", "lanes:backward"):
        if t.get(key, "").isdigit():
            props[key.split(":")[-1]] = int(t[key])
    width = re.fullmatch(r"([0-9]+(?:[.][0-9]+)?) *(?:m)?", t.get("width", ""))
    if width:
        props["width"] = float(width[1])
    direction = {"yes": 1, "1": 1, "true": 1, "-1": -1, "no": 0, "0": 0,
                 "false": 0}.get(t.get("oneway"))
    if direction is not None:
        props["oneway"] = direction
    return props


fp = osmium.FileProcessor(str(source)).with_locations().with_filter(osmium.filter.KeyFilter("highway"))
for item in fp:
    kind = item.tags["highway"]
    if item.is_node():
        if kind not in ("crossing", "traffic_signals") or not item.location.valid():
            continue
        if abs(item.lon - 121.5645) > .07 or abs(item.lat - 25.03396) > .07:
            continue
        x, z = xy(item)
        if max(abs(x), abs(z)) > 2400:
            continue
        p = [round(x, 1), round(z, 1), item.id]
        if kind == "traffic_signals":
            signals.append(p)
        if kind == "crossing" or item.tags.get("crossing"):
            if (item.tags.get("crossing") not in ("no", "unmarked", "informal")
                    and item.tags.get("crossing:markings") != "no"):
                crossings.append(p)
        continue
    rank = classes.get(kind.removesuffix("_link"))
    if not rank or not item.is_way() or len(item.nodes) < 2 or item.tags.get("tunnel") == "yes":
        continue
    a = item.nodes[0]
    if not a.location.valid() or abs(a.lon - 121.5645) > .07 or abs(a.lat - 25.03396) > .07:
        continue
    coords = [xy(n) for n in item.nodes if n.location.valid()]
    if len(coords) < 2:
        continue
    path = LineString(coords).intersection(bounds)
    for line in getattr(path, "geoms", [path]):
        if line.length > 2:
            points = [[round(x, 1), round(z, 1)] for x, z in line.simplify(1).coords]
            assert base["roads"][len(roads)] == [rank, points], (len(roads), item.id)
            roads.append(tags(item))

assert len(roads) == len(base["roads"]) and crossings and signals
data = dict(source=base["source"], license=base["license"], roads=roads, crossings=crossings, signals=signals)
(src / "lanes.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n",
                               encoding="utf8")
print(len(roads), len(crossings), len(signals))
