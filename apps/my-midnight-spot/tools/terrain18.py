"""python tools/terrain18.py ntpc17.zip with pyproj, numpy and Shapely 2.
New Taipei City 20m DTM source and terms: see ridges17.py.
OSM derived estimates are keyed to tamsui.json in its original order.
"""
import hashlib, json, math, sys, zipfile
from pathlib import Path
import numpy as np
import shapely
from pyproj import Transformer

src = Path(__file__).resolve().parents[1] / 'src'
data = json.loads((src / 'tamsui.json').read_text(encoding='utf-8'))
archive = Path(sys.argv[1])
assert hashlib.sha256(archive.read_bytes()).hexdigest() == '0b6817c43f8828da73cb8040f3d32f2e58453a772c97be85e053f393c344213f'
proj = Transformer.from_crs(3826,4326,always_xy=True)
cx,cy = Transformer.from_crs(4326,3826,always_xy=True).transform(121.401,25.163)
size, step = 121,60
x0,z0 = -1920,-4980
weights=np.zeros((size,size))
values=weights.copy()
with zipfile.ZipFile(archive) as z:
    for name in z.namelist():
        if not name.endswith('.grd'): continue
        header=z.read(name[:-3]+'hdr').splitlines()
        e,n=map(int,header[10:12])
        if math.hypot(e+1300-cx-1698,n+1400-cy-1388)>8000:continue
        grid=np.fromstring(z.read(name).decode('ascii'),sep=' ').reshape(-1,3)
        lon,lat=proj.transform(grid[:,0],grid[:,1])
        x=np.rint(((lon-121.401)*100835-x0)/step).astype(int)
        y=np.rint(((25.163-lat)*110780-z0)/step).astype(int)
        mask=(x>=0)&(x<size)&(y>=0)&(y<size)&(grid[:,2]>0)
        idx=(y[mask],x[mask])
        np.add.at(weights,idx,1)
        np.add.at(values,idx,grid[mask,2])
land=shapely.union_all([shapely.Polygon(outer,holes).buffer(0) for outer,*holes in data['banks']])
zz,xx=np.mgrid[0:size,0:size]*step
xx+=x0
zz+=z0
pts=shapely.points(xx,zz)
coast=shapely.distance(land.boundary,pts)
d=np.hypot(xx-1698,zz+1388.5)
# Flatten immediately around both bridge abutments and beside the wharf model.
ramp=np.minimum(1,np.maximum(0,(coast-90)/95))*shapely.contains(land,pts)
for a,b,r in [(1815,-1785,200),(1330,-525,200),(1000,-2190,320)]:
    ramp*=np.clip((np.hypot(xx-a,zz-b)-r)/125,0,1)
h=np.maximum(0,values/np.maximum(1,weights)-3.2)*ramp
h=np.rint(h*2).astype(int)
# Estimate missing heights using nearby OSM buildings of similar footprint.
properties=[]
for height,known,ring in data['buildings']:
    shape=shapely.Polygon(ring)
    properties.append([shape.centroid.x,shape.centroid.y,math.log(max(1,shape.area))*95,height,known])
q=np.array(properties)
ref=q[q[:,4]>0]
est=[]
for x,y,a,height,k in q:
    if k:
        est.append(0)
        continue
    dist=np.linalg.norm(ref[:,:3]-[x,y,a],axis=1)
    near=np.argsort(dist)[:5]
    floors=round(np.median(ref[near,3])/3.2)
    cap=4 if a<430 else 7 if a<555 else 15
    if dist[near[0]]>400: floors=2 if a<500 else 3
    est.append(int(np.clip(floors,1,cap)))
print(h.max()/2,np.count_nonzero(h),len(ref),np.bincount(est))
assert h.max()>200 and len(ref)>200
(src/'terrain18.json').write_text(json.dumps(dict(x=x0/5,z=z0/5,step=step/5,h=h.tolist(),floors=est),separators=(',',':'))+'\n',encoding='utf8')
