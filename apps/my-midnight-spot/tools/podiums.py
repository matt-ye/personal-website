"""Rebuild the V11 shopping district envelope from OSM building parts."""
import hashlib
import json
import sys
from pathlib import Path

import osmium
from pyproj import Transformer
from shapely.geometry import Polygon

src = Path(__file__).resolve().parents[1] / "src"
for file, digest in [
    ("xinyi.json", "07eb19cc749f9fceac1ca55d69fe7a5864306f4172c767136eceac2874a399c2"),
    ("heights10.json", "ae1088ddab541f028ce428145008b46b129dba01daf15380819f3710cabe276e"),
]:
    if hashlib.sha256((src / file).read_bytes().replace(b"\r\n", b"\n")).hexdigest() != digest:
        raise ValueError(f"{file} changed; verify all manual footprint indices")
buildings = json.loads((src / "xinyi.json").read_bytes())["buildings"]
heights = {i: h for i, h, source in json.loads((src / "heights10.json").read_bytes()) if source == 4}
pbf = Path(sys.argv[1])
with pbf.open("rb") as stream:
    if hashlib.file_digest(stream, "md5").hexdigest() != "361de6492cde29c4fdff0ab614379d74":
        raise ValueError("Use the same Geofabrik snapshot as tools/xinyi.py")

# xinyi index: display label, base-storey count, upper building:part ways
malls = {
    257: ("新光三越 A4", 3, [391309614]),
    256: ("新光三越 A8", 3, [391489719]),
    239: ("新光三越 A9", 3, [392384916]),
    1087: ("新光三越 A11", 3, [391489714, 1338642128, 1338642129]),
    6503: ("遠百信義 A13", 3, [1338648151, 1338648157, 1338648163]),
    459: ("微風松高", 3, [1338639181, 1338639187]),
    1015: ("微風信義", 5, [384942060]),
    1648: ("微風南山", 5, [1339257450, 1339257454, 1339257455]),
    145: ("ATT 4 FUN", 2, [1339263130, 1339263133, 1339263138, 1339263144]),
    13047: ("信義威秀西側", 3, []),
    238: ("信義威秀東側", 5, []),
    25: ("Neo19", 5, []),
    255: ("BELLAVITA", 3, [391309612, 423137975]),
    113: ("統一國際大樓", 6, [661685796]),
    522: ("市府轉運站", 3, [661702610, 661702611, 661702616]),
}
parts = {}
wanted = {n for _, _, ids in malls.values() for n in ids}
project = Transformer.from_crs(4326, 3826, always_xy=True)
cx, cy = project.transform(121.5645, 25.03396)
ways = (osmium.FileProcessor(str(pbf)).with_locations()
        .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
        .with_filter(osmium.filter.IdFilter(list(wanted))))
for w in ways:
    coords = [project.transform(n.lon, n.lat) for n in w.nodes]
    parts[w.id] = (int(w.tags["building:levels"]), float(w.tags.get("height", "0")),
                   Polygon([(x-cx, cy-y) for x, y in coords]))
assert set(parts) == wanted

out = []
for index, (name, floors, ids) in malls.items():
    h, kind, ring = buildings[index]
    footprint = Polygon(ring)
    total = heights.get(index, h if kind == 2 else None)
    target = max((parts[i][0] for i in ids), default=floors)
    storey = total / target if total else 4.5
    base = 36.8 if index == 113 else round(floors * min(storey, 5.5), 2)
    upper = []
    for i in ids:
        levels, height, poly = parts[i]
        top = height or round(levels * storey, 2)
        # Inset slightly so upper walls never fight the lower cladding.
        shape = poly.intersection(footprint.buffer(-0.45)).simplify(0.7)
        assert shape.geom_type == "Polygon" and shape.area > 50 and top > base
        points = [[round(x, 1), round(z, 1)] for x, z in list(shape.exterior.coords)[:-1]]
        assert Polygon(points).is_valid
        upper.append(dict(height=top, ring=points))
    top = max([base] + [part["height"] for part in upper])
    out.append(dict(index=index, name=name, height=base, totalHeight=top, ring=ring, parts=upper))
    print(index, name, base, [p['height'] for p in upper])
(src / "podiums.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":"))+"\n", encoding="utf-8")
