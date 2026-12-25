"""python tools/lamps19.py [local.csv]  (Python 3.10+, Shapely 2)."""
import csv
import io
import json
import math
import sys
from collections import Counter
from pathlib import Path
from urllib.request import urlopen

from shapely import LineString, Point, Polygon, STRtree, prepare, union_all
from shapely.ops import nearest_points

URL = 'https://data.ntpc.gov.tw/api/datasets/39149fe0-85ab-4e6c-99e5-60657d44895f/csv?size=1000000'
src = Path(__file__).resolve().parents[1] / 'src'
area = json.loads((src / 'tamsui.json').read_text(encoding='utf8'))
land = union_all([Polygon(ring, holes) for ring, *holes in area['banks']])
prepare(land)
blocks = STRtree([Polygon(ring) for _, _, ring in area['buildings']])
roads = STRtree([LineString(line) for _, line in area['roads']])
counts = Counter()
out = []
occupied = set()


def number(s):
    try:
        n = float(s.strip().upper().removesuffix('M'))
        return n if math.isfinite(n) else 0
    except ValueError:
        return 0


def collect(row):
    x = (number(row['longitude']) - 121.401) * 100835
    z = (25.163 - number(row['latitude'])) * 110780
    if math.hypot(x - 1550, z + 1085) > 3150:
        return
    p = Point(x, z)
    if not land.contains(p):
        counts['water'] += 1
        return
    i = roads.nearest(p)
    line = roads.geometries[i]
    kind = area['roads'][i][0]
    q = nearest_points(line, p)[0]
    dist = q.distance(p)
    width = [1.7, 3.25, 4.4, 5.6, 7.1][kind]
    if dist > width + 15:
        counts['off-road'] += 1
        return
    # Keep mapped verges. Move centreline points to the closest free shoulder.
    angle = math.atan2(z - q.y, x - q.x)
    if dist < .1:
        s = line.project(q)
        a, b = line.interpolate(max(0, s - 1)), line.interpolate(s + 1)
        angle = math.atan2(b.x - a.x, a.y - b.y)
    for r in ([dist, width + .25] if dist >= width else [width + .25, -width - .25]):
        px = round(q.x + r * math.cos(angle), 1)
        pz = round(q.y + r * math.sin(angle), 1)
        site = Point(px, pz)
        if site.distance(p) > 8 or not land.contains(site):
            continue
        if len(blocks.query(site, predicate='dwithin', distance=.25)) == 0:
            break
    else:
        counts['obstructed'] += 1
        return
    key = round(px / 2), round(pz / 2)
    if key in occupied:
        counts['duplicate cell'] += 1
        return
    occupied.add(key)
    counts[row['town']] += 1
    counts['shifted'] += site.distance(p) > .1
    h = number(row['height'])
    if not 1 <= h <= 16:
        counts['estimated height'] += 1
        h = [4, 6, 7, 8, 10][kind]
    power = max(map(number, row['power'].split(',')))
    bearing = round(math.degrees(math.atan2(q.y - pz, q.x - px)))
    clearance = min(12, math.floor(land.boundary.distance(site)))
    out.append([px, pz, h, power, bearing, kind, clearance])


with (open(sys.argv[1], 'rb') if len(sys.argv) > 1 else urlopen(URL, timeout=120)) as f:
    for row in csv.DictReader(io.TextIOWrapper(f, encoding='utf-8-sig')):
        collect(row)
assert len(out) > 1000
(src / 'lamps19.json').write_text(json.dumps(out, separators=(',', ':')) + '\n', encoding='utf8')
print(len(out), counts)
