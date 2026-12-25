"""Build two terrain grids for Sun Moon Lake, Taiwan.

Run python tools/dem29.py [path-to-Nantou-zip] with numpy, rasterio and requests.
Dataset and licence in the JSON. Downloads are read in memory only. The source
headers give the SW grid origin (m) in TWD97 TM2 and height in TWVD2001.
The shore is supplied separately by OSM. No lake flattening in this file.
"""
import hashlib
import io
import json
from pathlib import Path
import sys
import zipfile

import numpy as np
from rasterio.warp import transform
import requests

ARCHIVE = ('https://www.tgos.tw:443/MDE/VirtualDir_TC/Product/'
           'ece449b3-93b9-4f3a-9c33-2cffe2cee92a/分幅_南投縣20MDEM(2026).zip')
SHA256 = '09b7de634a3fa4543191d745eedf4fd2dd48535970446d4a05f92ed83a82ce84'
LON, LAT = 120.9116, 23.8638
# Same local equirectangular axes as lake29.py. One scene unit equals two metres.
EAST, SOUTH = 101840, 110760
LAKE = 748.48  # full pool, https://www.sunmoonlake.gov.tw/guides/ArticlesText?a=35
SOURCE = '內政部地政司 2026年版全臺灣20公尺網格數值地形模型DTM資料（南投縣分幅，裁切重採樣）'


def load_tiles(archive):
    if hashlib.sha256(archive).hexdigest() != SHA256:
        raise ValueError('Verify source and edition of the Nantou DTM before updating.')
    xs, ys = transform(4326, 3826, [LON], [LAT])
    west, south = int(xs[0] // 20) * 20 - 6600, int(ys[0] // 20) * 20 - 6600
    samples = np.full((661, 661), np.nan)
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        for name in sorted(z.namelist()):
            if not name.endswith('.grd'):
                continue
            header = z.read(name[:-3] + 'hdr').decode('cp950').splitlines()
            x, y = map(int, header[10:12])
            if not (west-3000 < x <= west+13200 and south-3000 < y <= south+13200):
                continue
            assert header[2].startswith('TWD97') and header[3] == 'TWVD2001'
            pts = np.fromstring(z.read(name).decode('ascii'), sep=' ').reshape(-1, 3)
            col = ((pts[:, 0]-west) / 20).round().astype(int)
            row = ((pts[:, 1]-south) / 20).round().astype(int)
            use = (col >= 0) & (col <= 660) & (row >= 0) & (row <= 660) & (pts[:, 2] > 0)
            samples[row[use], col[use]] = pts[use, 2]
    return west, south, samples


def sample_grid(tiles, step, size):
    west, south, samples = tiles
    radius = step * (size // 2)
    axis = np.arange(size) * step - radius
    x, z = np.meshgrid(axis, axis)
    e, n = transform(4326, 3826, LON + 2*x.ravel()/EAST, LAT - 2*z.ravel()/SOUTH)
    u, v = (np.asarray(e)-west)/20, (np.asarray(n)-south)/20
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    a, b = u-i, v-j
    h = (1-b)*((1-a)*samples[j, i] + a*samples[j, i+1]) + b*(
        (1-a)*samples[j+1, i] + a*samples[j+1, i+1])
    if not np.isfinite(h).all():
        raise ValueError('Missing DTM coverage. Do not infer missing samples.')
    heights = np.rint(h).astype(int).tolist()
    print(size, min(heights), max(heights), 'center', heights[len(heights)//2])
    return dict(x0=-radius, z0=-radius, step=step, size=size, heights=heights)


def main():
    if len(sys.argv) > 1:
        raw = Path(sys.argv[1]).read_bytes()
    else:
        response = requests.get(ARCHIVE, timeout=150)
        response.raise_for_status()
        raw = response.content
    tiles = load_tiles(raw)
    grids = [sample_grid(tiles, 40, 161), sample_grid(tiles, 10, 121)]
    data = dict(source=SOURCE, url='https://data.gov.tw/dataset/178729',
                license='https://data.gov.tw/license', origin=[LON, LAT], lake=LAKE,
                grids=grids)
    out = Path(__file__).resolve().parents[1] / 'src' / 'dem29.json'
    out.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')


if __name__ == '__main__':
    main()
