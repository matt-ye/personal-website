"""Export Sun Moon Lake, © OpenStreetMap contributors · ODbL 1.0.
Run python tools/lake29.py [cached-overpass.json] in the app with requests + Shapely 2.
Coordinates are [east, south] in 2 m scene units relative to 120.9116 E, 23.8638 N.
Widths use OSM width/lanes where present and class estimates otherwise.
Unreported heights are 0. Routes are mapped OSM paths, not live AIS tracks.
"""
import json
from pathlib import Path
import re
import sys

import requests
import shapely as s

QUERY = '[out:json][timeout:65];(nwr["natural"="water"](23.82,120.87,23.9,120.96);nwr["man_made"="pier"](23.82,120.87,23.9,120.96);nwr["route"="ferry"](23.82,120.87,23.9,120.96);nwr["amenity"="ferry_terminal"](23.82,120.87,23.9,120.96);nwr["place"~"islet|island"](23.82,120.87,23.9,120.96);way["building"](23.855,120.902,23.873,120.922);way["highway"](23.855,120.902,23.873,120.922);way["leisure"="park"](23.855,120.902,23.873,120.922););out tags geom;'
WATER = '[out:json][timeout:60];rel(3858334);out geom;'
ROUTE_IDS = [82260464, 528958443, 688233950, 688233951]


def get(query):
    response = requests.get('https://overpass-api.de/api/interpreter', params={'data': query},
                            headers={'User-Agent': 'MidnightSpot/29 (https://mattye.dev)'}, timeout=90)
    response.raise_for_status()
    data = response.json()
    if data.get('remark'):
        raise ValueError(data['remark'])
    return data


def xy(point):
    return [round((point['lon'] - 120.9116) * 50920, 1),
            round((23.8638 - point['lat']) * 55380, 1)]


def num(tag):
    m = re.match(r'^\d+(?:\.\d+)?', tag or '')
    return float(m[0]) if m else 0


def coords(points):
    result = []
    for x, z in points:
        p = [round(x, 1), round(z, 1)]
        if not result or result[-1] != p:
            result.append(p)
    return result


def area(g):
    for piece in s.get_parts(s.make_valid(g)):
        if piece.geom_type != 'Polygon' or piece.area < .1:
            continue
        ring = coords(piece.exterior.coords[:-1])
        if len(ring) >= 3 and s.Polygon(ring).is_valid:
            yield ring


def boundary(raw):
    water = next(e for e in raw['relations'] if e['id'] == 3858334)
    rings = {}
    for role in ('outer', 'inner'):
        lines = [s.LineString([xy(p) for p in m['geometry']])
                 for m in water['members'] if m['type'] == 'way' and m['role'] == role]
        rings[role] = [coords(poly.exterior.coords[:-1])
                       for poly in s.get_parts(s.polygonize(lines))]
    if len(rings['outer']) != 1 or not rings['inner']:
        raise ValueError('Inspect changed reservoir / island topology before updating.')
    return rings['outer'][0], rings['inner']


def main(raw):
    lake, islands = boundary(raw)
    water = s.Polygon(lake, islands)
    assert water.is_valid and 7e6 < water.area * 4 < 9e6
    out = dict(source='© OpenStreetMap contributors · Overpass API · ODbL 1.0',
               timestamp=raw['osm3s']['timestamp_osm_base'], origin=[120.9116, 23.8638],
               lake=lake, islands=islands, buildings=[], roads=[], parks=[], piers=[],
               walkways=[], terminals=[], routes=[], routeIds=ROUTE_IDS)
    routes = {}
    widths = dict(primary=12, secondary=9, tertiary=8, residential=5, service=3.5,
                  unclassified=5, living_street=4, footway=2, pedestrian=3, path=1.5,
                  cycleway=2.5, steps=1.5, track=2)
    bounds = s.box(-410, -410, 410, 410)
    for e in raw['elements']:
        t = e['tags']
        name = t.get('name', '')
        if e['type'] == 'node' and t.get('amenity') == 'ferry_terminal':
            out['terminals'].append([name, *xy(e)])
        if e['type'] != 'way':
            continue
        path = coords(xy(p) for p in e['geometry'])
        if len(path) < 2:
            continue
        line = s.LineString(path)
        if t.get('route') == 'ferry':
            routes[e['id']] = path
            continue
        closed = path[0] == path[-1] and len(path) > 3
        if t.get('man_made') == 'pier':
            if line.distance(water) < 4:
                if closed:
                    out['piers'].extend(area(s.Polygon(path)))
                else:
                    width = num(t.get('width')) or (3.2 if t.get('floating') == 'yes' else 2.6)
                    out['walkways'].append([round(width / 2, 2), path, t.get('ref', '')])
            continue
        kind = t.get('highway', '').removesuffix('_link')
        if kind in widths and t.get('area') != 'yes' and not t.get('tunnel'):
            width = num(t.get('width')) or num(t.get('lanes')) * 3.1 or widths[kind]
            for seg in s.get_parts(line.intersection(bounds)):
                if seg.length < .5:
                    continue
                out['roads'].append([round(width / 2, 2), coords(seg.simplify(.25).coords)])
        if not closed or not bounds.intersects(line):
            continue
        if 'building' in t and t['building'] not in ('roof', 'construction', 'no'):
            height = num(t.get('height')) or num(t.get('building:levels')) * 3.2
            for ring in area(s.Polygon(path)):
                out['buildings'].append([round(height / 2, 2), ring, name])
        if t.get('leisure') == 'park':
            out['parks'].extend(area(s.Polygon(path)))
    out['routes'] = [routes[i] for i in ROUTE_IDS]
    assert all(water.covers(s.LineString(p)) for p in out['routes'])
    loop = [out['routes'][i] for i in (3, 0, 2)]
    assert all(a[-1] == b[0] for a, b in zip(loop, loop[1:] + loop[:1]))
    print(out['timestamp'], {k: len(v) for k, v in out.items() if isinstance(v, list)})
    print('Recorded height or levels', sum(h > 0 for h, _, _ in out['buildings']))
    Path('src/lake29.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')),
                                       encoding='utf8')


if __name__ == '__main__':
    if len(sys.argv) > 1:
        raw = json.loads(Path(sys.argv[1]).read_bytes())
    else:
        raw = get(QUERY)
        raw['relations'] = get(WATER)['elements']
    main(raw)
