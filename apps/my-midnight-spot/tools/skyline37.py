"""Kaohsiung towers seen from the Dream Mall wheel (Overpass/ODbL).

Run python tools/skyline37.py [cached-overpass.json] from my-midnight-spot.
The city is drawn in a thin band just past the mapped district. Every tower
shrinks with its distance, so bearings and apparent sizes seen from the wheel
stay true. Rows are [x, z, height, half width] in scene units.
"""
import json
import re
import sys
from pathlib import Path
import urllib.parse
import urllib.request

query = '[out:json][timeout:50][bbox:22.58,120.27,22.66,120.335];(way["building"]["height"];way["building"]["building:levels"];);out tags center;'
if len(sys.argv) > 1:
    raw = json.loads(Path(sys.argv[1]).read_bytes())
else:
    url = 'https://overpass-api.de/api/interpreter?' + urllib.parse.urlencode({'data': query})
    request = urllib.request.Request(url, headers={'User-Agent': 'MidnightSpot/37 (https://mattye.dev)'})
    raw = json.loads(urllib.request.urlopen(request, timeout=75).read())
    if raw.get('remark'):
        raise ValueError(raw['remark'])
lon, lat = json.loads(Path('src/dream28.json').read_text(encoding='utf8'))['origin']


def num(s):
    match = re.match(r'[0-9.]+', s or '')
    return float(match[0]) if match else 0


towers = []
for e in raw['elements']:
    t = e['tags']
    h = num(t.get('height')) or num(t.get('building:levels')) * 3.2
    # Way 34170948 is 85 Sky Tower, which has its own model.
    if h < 45 or t.get('building') in ('construction', 'no') or e['id'] == 34170948:
        continue
    a = e['center']
    dx, dz = (a['lon'] - lon) * 51400, (lat - a['lat']) * 55390
    x, z = (dx * 8 - dz * 3) / 73**.5, (dx * 3 + dz * 8) / 73**.5
    d = (x * x + z * z)**.5
    # Nearer buildings belong to the mapped district.
    if d < 860 or d > 2900:
        continue
    k = (430 + 16 * (d - 860) / 2040) / d
    towers.append([round(x * k, 1), round(z * k, 1), round(h / 2 * k, 1), round(8 * k, 1)])
towers.sort()
print(len(towers), max(towers, key=lambda p: p[2]))
Path('src/skyline37.json').write_text(json.dumps(dict(source='© OpenStreetMap contributors · Overpass API · ODbL 1.0', timestamp=raw['osm3s']['timestamp_osm_base'], towers=towers), ensure_ascii=False, separators=(',', ':')), encoding='utf8')
