"""Run after lake29.py and dem29.py. Triangulate terrain, cutting out the OSM lake."""
import json
from pathlib import Path
import numpy as np
from scipy.spatial import Delaunay
import shapely as s

def read(name):
    return json.loads(Path('src/'+name+'29.json').read_text(encoding='utf8'))

geo, dem = read('lake'), read('dem')
water = s.Polygon(geo['lake'],geo['islands'])
s.prepare(water)
coast = water.boundary
samples = []
# Nested grids retain the native samples around Shuishe, thinning far slopes.
for radius, stride, inner in [(3200,80,1120),(1120,40,480),(480,20,240),(240,10,-1)]:
    for x in range(-radius,radius+1,stride):
        for z in range(-radius,radius+1,stride):
            if max(abs(x),abs(z))>inner: samples.append((x,z))
for ring in [geo['lake'],*geo['islands']]:
    samples.extend(s.segmentize(s.LinearRing(ring),20).coords)
samples.extend([(-16,449),(-16,452)])
points=np.unique(np.round(samples,2),axis=0)
triangles=points[Delaunay(points).simplices]
out=[]
def split(poly):
    if poly.geom_type=='Polygon' and poly.area>.001:
        for t in s.get_parts(s.constrained_delaunay_triangles(poly)):
            out.append(np.asarray(t.exterior.coords)[:3])
    elif poly.geom_type in ('MultiPolygon','GeometryCollection'):
        for p in poly.geoms: split(p)
for tri in triangles:
    p=s.Polygon(tri)
    if s.disjoint(water,p): out.append(tri)
    elif not s.covers(water,p): split(p.difference(water))
vertices,indices=np.unique(np.round(np.asarray(out).reshape(-1,2),2),axis=0,return_inverse=True)
x,z=vertices.T
def elevation(grid):
    i=np.clip((x-grid['x0'])/grid['step'],0,grid['size']-1)
    j=np.clip((z-grid['z0'])/grid['step'],0,grid['size']-1)
    a=np.array(grid['heights']).reshape(grid['size'],grid['size'])
    return a[np.rint(j).astype(int),np.rint(i).astype(int)]
far,near=dem['grids']
e=np.where(np.maximum(abs(x),abs(z))<=600,elevation(near),elevation(far))
distance=s.distance(s.points(vertices),coast)
y=(e-dem['lake'])*.5
# Level the immediate shoreline without flattening valleys outside the catchment.
y=np.where(distance<.04,.46,np.where(distance<120,np.maximum(.55,np.minimum(y,.5+distance*.86)),y))
y=np.where((x+16)**2+(z-449)**2<16,3.5,y)
data=dict(points=np.round(np.column_stack([x,y,z])*100).astype(int).ravel().tolist(),faces=indices.ravel().tolist())
print(len(vertices),len(out),len(json.dumps(data)))
Path('src/relief29.json').write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
