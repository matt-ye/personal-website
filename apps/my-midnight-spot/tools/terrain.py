"""Resample the official Taipei DTM into a 6 km local square. See terrain.md."""
import hashlib
import json
import math
import sys
import zipfile
from pathlib import Path

from pyproj import Transformer

source = Path(sys.argv[1])
if hashlib.sha256(source.read_bytes()).hexdigest() != '445ec1c0828854f64640c917207d2a844468dff562c39cc3c807f8eb17706952':
    raise ValueError("Unexpected Taipei archive. Verify the version before updating.")

project = Transformer.from_crs(4326, 3826, always_xy=True)
cx, cy = project.transform(121.5645, 25.03396)
grid = {}
with zipfile.ZipFile(source) as archive:
    for name in sorted(archive.namelist()):
        if not name.endswith('.grd'):
            continue
        header = archive.read(name[:-3]+'hdr').decode('cp950').splitlines()
        x0, y0 = map(int, header[10:12])
        if abs(x0+1300-cx) > 4700 or abs(y0+1400-cy) > 4700:
            continue
        print(name, header[:4], header[19])
        for row in archive.read(name).splitlines():
            x, y, h = map(float, row.split())
            if abs(x-cx) <= 3020 and abs(y-cy) <= 3020 and h > -100:
                grid[x, y] = h


def sample(x, y):
    i, j = math.floor(x/20)*20, math.floor(y/20)*20
    a, b = (x-i)/20, (y-j)/20
    return round(sum(grid[i+dx, j+dy]*wx*wy
                     for dx, wx in [(0, 1-a), (20, a)]
                     for dy, wy in [(0, 1-b), (20, b)]), 1)


heights = [sample(cx+x, cy-y) for y in range(-3000, 3001, 40)
           for x in range(-3000, 3001, 40)]
assert len(heights) == 151**2 and min(heights) > -20 and max(heights) < 600
print("min, max, center", min(heights), max(heights), heights[len(heights)//2])
output = Path(__file__).resolve().parents[1] / "src" / "terrain.json"
output.write_text(json.dumps(dict(step=40, n=151, heights=heights),
                             separators=(',', ':')) + '\n', encoding='utf8')
