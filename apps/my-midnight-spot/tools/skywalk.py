"""Export the Xinyi pedestrian bridge network in xinyi.json metres."""
import hashlib
import json
import sys
from pathlib import Path

import osmium
from pyproj import Transformer
from shapely.geometry import LineString, Polygon

src = Path(__file__).resolve().parents[1] / "src"
ids = {
    136814879, 136847471, 257896676, 310909470, 310909564, 321947680,
    331340437, 513491895, 513491896, 663679151, 1339394551, 1339394552,
    1339401648, 1339401653, 1339401656, 1339835152, 1339835153,
}


def read(source):
    with source.open("rb") as f:
        assert hashlib.file_digest(f, "md5").hexdigest() == "361de6492cde29c4fdff0ab614379d74"
    project = Transformer.from_crs(4326, 3826, always_xy=True)
    cx, cy = project.transform(121.5645, 25.03396)
    fp = osmium.FileProcessor(str(source)).with_locations()
    for way in fp.with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)):
        if way.id not in ids:
            continue
        xy = []
        for node in way.nodes:
            x, y = project.transform(node.lon, node.lat)
            xy.append([round(x-cx, 1), round(cy-y, 1)])
        yield way.id, dict(way.tags), xy


def export(rows):
    walks = []
    widths = {136814879:5.13, 136847471:5.13, 1339401653:5.13,
              310909470:3.8, 310909564:5.5, 1339394551:3.52,
              513491895:4, 513491896:4.37, 1339835152:4.4,
              1339401648:4.8, 663679151:5.9, 257896676:3.8}
    def add(i, path, level=None, upper=False, width=4):
        walks.append(dict(id=i, path=path, height=11.5 if upper else 6.5,
                          width=width, covered=upper or i not in (310909470,663679151,1339401656),
                          level=level))
    for i, tags, path in rows:
        if i not in ids:
            continue
        assert tags.get("bridge") == "yes" and tags.get("highway") == "footway"
        add(i, path, tags.get("level"), width=widths.get(i,4))
    assert {w["id"] for w in walks} == ids
    paths = {w["id"]: w["path"] for w in walks}
    add("A9-A11-upper", paths[310909470], upper=True, width=3.8)
    add("A13-hotel-upper", paths[663679151], upper=True, width=6.12)
    add("A8-A9-upper", [[234.6,-411.8],[234.6,-360.0]], upper=True)
    buildings = json.loads((src / "xinyi.json").read_text(encoding="utf8"))["buildings"]
    for i in (4,145,238,239,255,256,257,459,461,1087,1648,6503,13047):
        poly = Polygon(buildings[i][2])
        distances = [(poly.distance(LineString(w["path"]))-w["width"]/2, str(w["id"])) for w in walks]
        assert min(distances)[0] <= 0
        print(i,min(distances))
    (src / "skywalk.json").write_text(json.dumps(walks, separators=(",", ":"))+"\n", encoding="utf8")


if __name__ == "__main__":
    export(read(Path(sys.argv[1])))
