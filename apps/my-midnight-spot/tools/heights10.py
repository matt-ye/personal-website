"""Join Taipei permit footprints to municipal use-permit heights, then local OSM IDs."""
import collections
import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import shapefile
from shapely import Polygon, STRtree
from shapely.geometry import shape
from shapely.affinity import affine_transform

root = Path(__file__).resolve().parents[1]
footprints, records = map(Path, sys.argv[1:])
base = root / "src/xinyi.json"
for path, digest in [
    (footprints, "f063f6a7ef5d8e4062aa4e822db9278d16e502877d8ef0d0f40a8e07bdf48734"),
    (records, "a20261e87ca0080842b9cb75868144f0d3e7b73c8338b0ee5b9f56e98f0e41c8"),
    (base, "1a099edf3a6241f5a2b9eb83fb232af1256b289c9ba1cf682c022cadc51b276e"),
]:
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f"Unexpected {path} version. Check schema and match quality before updating.")

# Join on the original construction number, NOT the newly issued occupancy number.
permits = collections.defaultdict(set)
for _, row in ET.iterparse(records):
    if row.tag != "Data":
        continue
    number = re.fullmatch(r"(\d+)建字第(\d+)號", row.findtext("原核發執照", ""))
    metres = re.fullmatch(r"(\d+(?:\.\d+)?)M", row.findtext("建物高度", ""))
    floors = int(row.findtext("建物資訊/地上層數") or 0)
    if number and metres and floors:
        key = (*map(int, number.groups()), floors)
        permits[key].add(float(metres[1]))
    row.clear()

# EPSG:3826 origin from tools/xinyi.py, local Z increases southwards.
cx, cy = 306965.55108190444, 2769657.793057107
regions, values = [], []
with shapefile.Reader(str(footprints)) as reader:
    for item in reader.iterShapeRecords(bbox=(cx-2400,cy-2400,cx+2400,cy+2400)):
        floor = item.record.bud_floor
        if not item.shape.shapeType or not floor or not 1 <= floor <= 60:
            continue
        poly = shape(item.shape.__geo_interface__)
        if not poly.is_valid or poly.area < 24:
            continue
        regions.append(affine_transform(poly, [1,0,0,-1,-cx,cy]))
        number = re.fullmatch(r"(\d+)\.(\d+)\.(\d+)F", item.record.budatt_no)
        height = 0
        if number and int(number[3]) == floor:
            matches = permits[int(number[1]),int(number[2]),floor]
            if len(matches) == 1:
                height = next(iter(matches))
        if not floor*2.5 <= height <= floor*6:
            height = 0
        values.append((floor, height))

tree = STRtree(regions)
updates = []
counts = collections.Counter()
for index, (old, source, ring) in enumerate(json.loads(base.read_bytes())["buildings"]):
    if source == 2 or ring[0] in ([-134.7,9.5],[-168.2,-189.1],[-325.3,-18.5]):
        continue
    building = Polygon(ring)
    if not building.is_valid or building.area < 24:
        continue
    candidates = []
    for i in tree.query(building):
        permit = regions[i]
        overlap = permit.intersection(building).area
        if overlap/building.area >= 0.65 and overlap/permit.area >= 0.45:
            candidates.append(values[i])
    if len(set(candidates)) != 1:
        continue
    floors, height = candidates[0]
    # Keep conflicting OSM floor counts, e.g. separately mapped podiums.
    if source and (not height or round(old/3.2) != floors):
        continue
    # A parcel may include a lower podium or an unbuilt tower. Avoid extreme extrapolation.
    if not height and floors > 30:
        continue
    updates.append([index, height or round(3.2*floors,1), 4 if height else 3])
    counts[source,updates[-1][-1]] += 1

print(len(regions), len(updates), counts)
print(sorted(updates,key=lambda x:-x[1])[:10])
(root / "src/heights10.json").write_text(json.dumps(updates,separators=(",",":"))+"\n",encoding="utf8")
