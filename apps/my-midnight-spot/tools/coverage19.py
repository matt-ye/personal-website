"""Survey mapped trees and lamps within a radius. Requires pyosmium.
Usage: python tools/coverage19.py taiwan.osm.pbf 119.56 23.568 2000
For derivative data credit © OpenStreetMap contributors (ODbL).
"""
import math
import sys
from collections import Counter
import osmium

source, longitude, latitude, metres = sys.argv[1:]
lon, lat, radius = map(float, (longitude, latitude, metres))
dx = 111320 * math.cos(math.radians(lat))
counts = Counter()
objects = osmium.FileProcessor(source).with_locations()
objects = objects.with_filter(osmium.filter.EntityFilter(osmium.osm.NODE | osmium.osm.WAY))
objects = objects.with_filter(osmium.filter.KeyFilter('natural', 'lit', 'light_source', 'highway', 'leisure', 'landuse'))
for feature in objects:
    tags = feature.tags
    if feature.is_node():
        if not feature.location.valid():
            continue
        if math.hypot((feature.lon-lon)*dx, (feature.lat-lat)*110780) > radius:
            continue
        if tags.get('highway') == 'street_lamp':
            counts['lamp nodes'] += 1
        if tags.get('natural') == 'tree':
            counts['tree nodes'] += 1
    else:
        if not feature.nodes:
            continue
        # Count each way once by its middle vertex, not by length or area.
        p = feature.nodes[len(feature.nodes)//2]
        if not p.location.valid() or math.hypot((p.lon-lon)*dx, (p.lat-lat)*110780) > radius:
            continue
        if 'highway' in tags:
            counts['highway ways'] += 1
            counts['lit=' + tags.get('lit', 'unknown')] += 1
        if tags.get('natural') in ('tree_row', 'wood', 'scrub', 'wetland'):
            counts[tags['natural']] += 1
        if tags.get('landuse') in ('forest', 'grass'):
            counts[tags['landuse']] += 1
        if tags.get('leisure') == 'park':
            counts['park'] += 1
for key in ('lamp nodes','tree nodes','tree_row','wood','scrub','wetland','forest','grass','park','highway ways','lit=yes','lit=no','lit=unknown'):
    print(key, counts[key])
