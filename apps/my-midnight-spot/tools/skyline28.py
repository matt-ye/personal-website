"""Love Bay outer district, © OpenStreetMap contributors / ODbL 1.0.

Run python tools/skyline28.py [cached-overpass.json] from my-midnight-spot.
Requires requests and Shapely 2. Reuses V27 origin, rotation, 2 m units, and
[height, ring] building encoding. A zero height means unreported. V27 still
supplies the inner 470-unit square, including the cruise terminal location.
"""
import json
from pathlib import Path
import re
import sys

import requests
import shapely as s
from shapely.ops import polygonize

QUERY='[out:json][timeout:60][bbox:22.596,120.264,22.643,120.316];(way["building"];way["natural"="coastline"];way["highway"~"^(primary|secondary|tertiary|unclassified|residential|pedestrian|living_street|cycleway)$"];way["railway"="light_rail"];way["bridge"];way["man_made"="pier"];way["leisure"="park"];);out tags geom;'
RIVER = '[out:json][timeout:30];rel(3125300);out geom(22.595,120.263,22.644,120.317);'
BOUNDS = s.box(-900, -900, 900, 900)
EXTENSION = BOUNDS.difference(s.box(-470, -470, 470, 470))
WIDTHS = dict(primary=18, secondary=14, tertiary=10, unclassified=6,
              residential=5, living_street=4, pedestrian=4, cycleway=2.5)


def fetch(query):
    response = requests.get('https://overpass-api.de/api/interpreter',
                            params={'data': query}, timeout=100,
                            headers={'User-Agent': 'MidnightSpot/28 (https://mattye.dev)'})
    response.raise_for_status()
    result = response.json()
    if result.get('remark'):
        raise ValueError(result['remark'])
    return result


def xy(p):
    x = (p['lon'] - 120.2888694) * 51400
    z = (22.618018 - p['lat']) * 55390
    return round((x - 2*z) / 5**.5, 1), round((2*x + z) / 5**.5, 1)


def number(value):
    match = re.match(r'^\d+(?:\.\d+)?', value or '')
    return float(match[0]) if match else 0


def coords(line):
    points = []
    for x, y in line.coords:
        point = (round(x, 1), round(y, 1))
        if not points or point != points[-1]:
            points.append(point)
    return points


def ring(g):
    return coords(g.exterior)[:-1]


def region(edges, point):
    return next(g for g in polygonize(s.union_all(edges + [BOUNDS.boundary]))
                if g.contains(s.Point(*point)))


def main(raw):
    out = dict(source='© OpenStreetMap contributors · Overpass API · ODbL 1.0',
               timestamp=raw['osm3s']['timestamp_osm_base'], land=[], parks=[],
               roads=[], bridges=[], buildings=[], piers=[], landmarks=[])
    coast = []
    for e in raw['elements']:
        t = e['tags']
        vertices = [xy(p) for p in e['geometry']]
        if len(vertices) < 2:
            continue
        line = s.LineString(vertices)
        if t.get('natural') == 'coastline':
            coast.append(line.intersection(BOUNDS))
        if e['id'] in (34170948, 668444820):
            # Three rotation.y for the long axis of the oriented OSM footprint.
            tower = e['id'] == 34170948
            footprint = s.Polygon(vertices)
            center = footprint.centroid if tower else footprint.oriented_envelope.centroid
            out['tower' if tower else 'terminal'] = [
                round(center.x, 2), round(center.y, 2), .7913 if tower else -1.5655]
            continue
        if not EXTENSION.intersects(line):
            continue
        kind = t.get('highway', '').removesuffix('_link')
        if kind in WIDTHS and t.get('area') != 'yes' and not t.get('tunnel'):
            width = number(t.get('width')) or number(t.get('lanes')) * 3.3 or WIDTHS[kind]
            bridge = t.get('bridge') not in (None, 'no')
            for seg in s.get_parts(line.intersection(EXTENSION)):
                if seg.geom_type != 'LineString' or seg.length < 1:
                    continue
                near = seg.distance(s.Point(-58, 678)) < 208
                if not near and width < 8 and not bridge:
                    continue
                out['bridges' if bridge else 'roads'].append(
                    [round(width / 2, 2), coords(seg.simplify(.35 if near else 1))])
        if len(vertices) < 4 or vertices[0] != vertices[-1]:
            continue
        for part in s.get_parts(s.make_valid(s.Polygon(vertices)).intersection(EXTENSION)):
            if part.geom_type != 'Polygon' or part.area < 6:
                continue
            near = part.distance(s.Point(-58, 678)) < 208
            outline = ring(part.simplify(.25 if near else .8))
            if len(outline) < 3 or not s.Polygon(outline).is_valid:
                continue
            if ('building' in t and t['building'] not in ('roof', 'no', 'construction')
                    and t.get('railway') != 'platform' and t.get('location') != 'underground'):
                h = number(t.get('height')) or number(t.get('building:levels')) * 3.2
                if h or part.area > (15 if near else 180):
                    out['buildings'].append([round(h / 2, 1), outline])
            elif t.get('leisure') == 'park':
                out['parks'].append(outline)
            elif t.get('man_made') == 'pier':
                out['piers'].append(outline)
    rivers = []
    for member in raw['river']['members']:
        points = [xy(p) for p in member.get('geometry', []) if p]
        if len(points) > 1:
            rivers.append(s.LineString(points).intersection(BOUNDS))
    water = region(coast, (-300, 20)).union(region(rivers, (160, 0)))
    for part in s.get_parts(EXTENSION.difference(water)):
        if part.area > 2:
            assert not part.interiors
            out['land'].append(ring(part.simplify(.15)))
    assert len(out['land']) >= 2
    assert any(s.Polygon(p).contains(s.Point(*out['tower'][:2])) for p in out['land'])
    assert 'terminal' in out
    print({k: len(v) for k, v in out.items() if isinstance(v, list)})
    print('Heights from OSM height or storeys:', sum(h > 0 for h, _ in out['buildings']))
    Path('src/skyline28.json').write_text(
        json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf8')


if __name__ == '__main__':
    if len(sys.argv) > 1:
        source = json.loads(Path(sys.argv[1]).read_bytes())
    else:
        source = fetch(QUERY)
        source['river'] = fetch(RIVER)['elements'][0]
    main(source)
