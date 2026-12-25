"""Filter Taipei street-tree inventory against the existing scene in metre space."""
from collections import Counter
import csv
from hashlib import sha256
import io
import json
from pathlib import Path
import subprocess
import sys

from pyproj import Transformer
from shapely import LineString, Point, Polygon, STRtree

source = "https://tppkl.blob.core.windows.net/blobfs/TaipeiTree.csv"
raw = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else subprocess.check_output(
    ["curl", "-fsSL", "--max-time", "120", source]
)
print("Source SHA-256", sha256(raw).hexdigest())
src = Path(__file__).resolve().parents[1] / "src"
data = json.loads((src / "xinyi.json").read_text(encoding="utf-8"))
buildings = STRtree([Polygon(ring) for _, _, ring in data["buildings"]])
# Exclude the middle of the synthetic carriageway, not the entire road:
# OSM centre lines have illustrative widths and some medians contain trees.
roads = STRtree([
    LineString(path).buffer([0, 1.6, 2.4, 3.2, 4][rank])
    for rank, path in data["roads"]
])
cx, cy = Transformer.from_crs(4326, 3826, always_xy=True).transform(121.5645, 25.03396)
trees = {}
stats = Counter()
dates = Counter()
for row in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
    stats["total"] += 1
    x = round(float(row["TWD97X"] or 0) - cx, 1)
    z = round(cy - float(row["TWD97Y"] or 0), 1)
    if x*x + z*z > 1550**2:
        continue
    stats["in_radius"] += 1
    kind = row["TreeType"].strip()
    h = round(float(row["TreeHeight"] or 0), 1)
    if not kind or "樹穴" in kind or not 0.5 <= h <= 40:
        stats["invalid"] += 1
        continue
    point = Point(x, z)
    if buildings.query(point, predicate="intersects").size:
        stats["building"] += 1
        continue
    if roads.query(point, predicate="intersects").size:
        stats["road"] += 1
        continue
    if (x, z) in trees:
        stats["duplicate"] += 1
        continue
    # Stylised canopy, not a surveyed dimension.
    factor = 0.18 if "椰子" in kind else 0.4 if kind == "榕樹" else 0.33
    radius = round(max(0.5, min(5.5, h * factor)), 1)
    trees[x, z] = [x, z, h, radius]
    dates[row["SurveyDate"][:4]] += 1
output = sorted(trees.values(), key=lambda t: (t[0]**2 + t[1]**2, t[0], t[1]))
print(stats, dates, len(output))
assert len(output) > 1000
(src / "trees10.json").write_text(json.dumps(output, separators=(",", ":")) + "\n", encoding="utf-8")
