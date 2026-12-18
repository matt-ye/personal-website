"""Rebuild the street-lamp snapshot (government open data + OSM mask)."""
import csv
import hashlib
import io
import json
from collections import Counter, defaultdict
from statistics import median
from math import hypot
from pathlib import Path
from urllib.request import urlopen

from pyproj import Transformer
from shapely import Point, Polygon, STRtree

src = Path(__file__).resolve().parents[1] / 'src'
url = 'https://tppkl.blob.core.windows.net/blobfs/TaipeiLight.csv'
with urlopen(url, timeout=60) as response:
    data = response.read()
if hashlib.sha256(data).hexdigest() != '80c359ca8f05cecfabb35eae06539fef2fdc4036da999ba4dd71b6dbb083c291':
    raise ValueError('Verify the new TaipeiLight.csv snapshot and update the documentation first.')
buildings = json.loads((src / 'xinyi.json').read_text(encoding='utf8'))['buildings']
index = STRtree([Polygon(ring) for _, _, ring in buildings])
cx, cy = Transformer.from_crs(4326, 3826, always_xy=True).transform(121.5645, 25.03396)
stats = Counter()
points = {}
heights = defaultdict(list)
for row in csv.DictReader(io.StringIO(data.decode('utf-8-sig')), skipinitialspace=True):
    stats['total'] += 1
    try:
        x = round(float(row['TWD97X']) - cx, 1)
        z = round(cy - float(row['TWD97Y']), 1)
    except ValueError:
        stats['no coordinates'] += 1
        continue
    distance = hypot(x - 31.5, z - 32)
    if not distance <= 1800:
        continue
    stats['in radius'] += 1
    try:
        h = float(row['LightHeight'] or 0)
        w = float(row['LightWatt1'])
    except ValueError:
        stats['missing field'] += 1
        continue
    if not ((h == 0 or 2 <= h <= 20) and 1 <= w <= 1000):
        stats['outlier'] += 1
        continue
    if distance < 45 or len(index.query(Point(x, z), predicate='within')):
        stats['building'] += 1
        continue
    if (x, z) in points:
        stats['duplicate'] += 1
        continue
    if h:
        heights[w].append(h)
    points[x, z] = [x, z, h if not h.is_integer() else int(h), w if not w.is_integer() else int(w)]

fallback = median([h for group in heights.values() for h in group])
by_power = {w: median(group) for w, group in heights.items() if len(group) >= 10}
for item in points.values():
    if not item[2]:
        stats['inferred height'] += 1
        item[2] = round(by_power.get(item[3], fallback), 2)

result = sorted(points.values(), key=lambda p: hypot(p[0] - 31.5, p[1] - 32))
print(stats, len(result), result[:4])
for i in (2, 3):
    print(Counter(p[i] for p in result).most_common(25))
for r in (300, 600, 900, 1200, 1500, 1800):
    print(r, sum(hypot(x - 31.5, z - 32) <= r for x, z, _, _ in result))
(src / 'lamps10.json').write_text(json.dumps(result, separators=(',', ':')), encoding='utf8')
