#!/usr/bin/env python3
"""Close-up satellite pictures for the map (public/earth).

  python3 scripts/earth.py place 29.9792,31.1342 [29.87,31.21 ...]   a sharp close-up around each point
  python3 scripts/earth.py index                                     rewrite src/data/earth.json from the files

Needs: pip install rasterio numpy pillow.
Imagery: Copernicus Sentinel-2, 120 m mosaic (Sentinel Hub, CC BY 4.0) and 10 m scenes (free and open). Sea floor: NOAA ETOPO1. Coast: Natural Earth.
Tiles are 512 px, Web Mercator: base zoom 0 to 5, region 6 to 9 (120 m), spot 11 to 13 (10 m).
"""
import json, math, os, re, sys, time, io, tarfile, urllib.request, warnings
from concurrent.futures import ThreadPoolExecutor
import numpy as np, rasterio
from PIL import Image, ImageFilter
from rasterio.enums import Resampling as R
from rasterio.features import rasterize
from rasterio.transform import from_bounds
from rasterio.vrt import WarpedVRT
warnings.simplefilter('ignore')
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MAX_RETRY='5', GDAL_HTTP_RETRY_DELAY='1', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_CACHEMAX='512')
MOSAIC, SCENES, DEM = 'https://sentinel-s2-l2a-mosaic-120.s3.eu-central-1.amazonaws.com', 'https://sentinel-cogs.s3.us-west-2.amazonaws.com', 'https://elevation-tiles-prod.s3.amazonaws.com/terrarium'
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.environ.get('EARTH_OUT', HERE + '/public/earth')
H, S, BANDS = math.pi * 6378137, 512, 'CDEFGHJKLMNPQRSTUVWX'
ST = np.array([-11000, -6500, -5000, -3800, -2500, -1200, -200, -60, 0], 'f4')
CO = np.array([[4, 9, 26], [8, 20, 48], [11, 29, 62], [15, 38, 76], [20, 50, 90], [28, 68, 108], [42, 96, 130], [58, 124, 150], [74, 142, 160]], 'f4') / 255

def get(u, n=5):
    for i in range(n):
        try: return urllib.request.urlopen(u, timeout=40).read()
        except Exception as e:
            err = e; time.sleep(1 + i)
    raise err
def listing(root, prefix): return re.findall(r'<CommonPrefixes><Prefix>([^<]+)</Prefix>', get(f'{root}/?list-type=2&delimiter=/&prefix={prefix}').decode())
def tile_of(lon, lat, z): n = 2 ** z; return int((lon + 180) / 360 * n), int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
def lonlat(x, y, z): n = 2 ** z; return x / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))
def merc(x, y, z): n = 2 ** z; return x / n * 2 * H - H, H - y / n * 2 * H

def tone(rgb):
    x = np.clip(rgb.astype('f4') / 10000, 0, 1.2); lum = (0.3 * x[0] + 0.55 * x[1] + 0.15 * x[2])[None]
    x = np.clip(lum + (x - lum) * 1.28 - 0.006, 0, None) * np.array([1.0, 0.985, 0.93], 'f4')[:, None, None]
    return np.clip((1 - np.exp(-x * 3.1)) / (1 - np.exp(-0.95 * 3.1)), 0, 1) ** 0.70
def shade(e, px, z):
    gy, gx = np.gradient(e); gx, gy = gx / px * z, gy / px * z; return (gx * 0.5 + gy * 0.5 + 0.7) / np.sqrt(gx * gx + gy * gy + 1) / 0.995
def sea(d, sh): return np.clip(np.stack([np.interp(d, ST, CO[:, i]) for i in range(3)]).astype('f4') * (0.35 + 0.65 * np.clip(sh, 0, 1.7))[None] * 1.12, 0, 1)

def frame(box):  # box = z, x0, y0, x1, y1 in whole tiles
    z, x0, y0, x1, y1 = box; a, b = merc(x0, y0, z), merc(x1, y1, z); w, h = (x1 - x0) * S, (y1 - y0) * S
    return from_bounds(a[0], b[1], b[0], a[1], w, h), w, h
def warp(url, T, w, h, res):
    for i in range(4):
        try:
            with rasterio.open('/vsicurl/' + url) as d, WarpedVRT(d, crs='EPSG:3857', transform=T, width=w, height=h, resampling=res, src_nodata=0, nodata=0) as v: a = v.read(1).astype('f4'); return np.where(a > 0, a, np.nan)
        except rasterio.errors.RasterioIOError as e:
            if '404' in str(e) or 'does not exist' in str(e) or 'not recognized' in str(e): return None
            time.sleep(1 + i)
        except Exception: time.sleep(1 + i)
    return None
def depth(box):  # sea floor and land height, smooth, from zoom 6
    z, x0, y0, x1, y1 = box
    # terrain tiles are 256 px, so 512 px tiles of zoom z match terrain zoom z + 1
    ax, ay, bx, by = [v * 256 / 2 ** (z - 6) for v in (x0, y0, x1, y1)]; X0, Y0, X1, Y1 = int(ax) // 256 - 1, int(ay) // 256 - 1, int(bx) // 256 + 1, int(by) // 256 + 1
    M = np.zeros(((Y1 - Y0 + 1) * 256, (X1 - X0 + 1) * 256), 'f4')
    for X in range(X0, X1 + 1):
        for Y in range(Y0, Y1 + 1):
            if 0 <= Y < 64: d = np.asarray(Image.open(io.BytesIO(get(f'{DEM}/6/{X % 64}/{Y}.png'))).convert('RGB')).astype('f4'); M[(Y - Y0) * 256:(Y - Y0 + 1) * 256, (X - X0) * 256:(X - X0 + 1) * 256] = d[..., 0] * 256 + d[..., 1] + d[..., 2] / 256 - 32768
    w, h = (x1 - x0) * S, (y1 - y0) * S
    return np.asarray(Image.fromarray(M).transform((w, h), Image.AFFINE, ((bx - ax) / w, 0, ax - X0 * 256, 0, (by - ay) / h, ay - Y0 * 256), Image.BICUBIC))
_land = None
def land_shapes():
    global _land
    if _land is None:
        p = '/tmp/countries-10m.json'
        if not os.path.exists(p):
            t = json.loads(get('https://registry.npmjs.org/world-atlas/2.0.2'))['dist']['tarball']; f = tarfile.open(fileobj=io.BytesIO(get(t))); open(p, 'wb').write(f.extractfile('package/countries-10m.json').read())
        T = json.load(open(p)); s, t = T['transform']['scale'], T['transform']['translate']; arcs = []
        for a in T['arcs']:
            x = y = 0; o = []
            for dx, dy in a: x += dx; y += dy; o.append((x * s[0] + t[0], y * s[1] + t[1]))
            arcs.append(o)
        _land = []
        for g in T['objects']['countries']['geometries']:
            for poly in ([g['arcs']] if g['type'] == 'Polygon' else g.get('arcs', [])):
                rs = []
                for r in poly:
                    o = []
                    for i in r: q = arcs[i] if i >= 0 else arcs[~i][::-1]; o += q[1 if o else 0:]
                    k = [o[0]]; off = 0
                    for a, b in zip(o, o[1:]): off += -360 if b[0] - a[0] > 180 else 360 if b[0] - a[0] < -180 else 0; k.append((b[0] + off, b[1]))
                    rs.append(k)
                _land.append(rs)
    return _land
def ocean(box):
    z, x0, y0, x1, y1 = box; T, w, h = frame(box); n = 2 ** z; lo0, la1 = lonlat(x0, y0, z); lo1, la0 = lonlat(x1, y1, z); out = []
    for rs in land_shapes():
        for sh in (-360, 0, 360):
            xs = [p[0] + sh for p in rs[0]]; ys = [p[1] for p in rs[0]]
            if max(xs) < lo0 or min(xs) > lo1 or max(ys) < la0 or min(ys) > la1: continue
            c = [[(((a + sh + 180) / 360 * n - x0) * S, ((1 - math.asinh(math.tan(math.radians(max(-85, min(85, b))))) / math.pi) / 2 * n - y0) * S) for a, b in r] for r in rs]; out.append(({'type': 'Polygon', 'coordinates': c}, 1))
    return ~rasterize(out, out_shape=(h, w), dtype='u1').astype(bool) if out else np.ones((h, w), bool)
def blur(m, r): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(r))).astype('f4') / 255
def grow(m, px):  # dilate at low resolution, enough for a rough reach
    k = 8; s = Image.fromarray((m * 255).astype('u1')).reduce(k); s = s.filter(ImageFilter.MaxFilter(2 * max(1, px // k) + 1)); return np.asarray(s.resize((m.shape[1], m.shape[0]))) > 60

def finish(a, box, px_m):  # a = red, green, blue, near infrared
    have = np.isfinite(a[:3]).all(0); r = np.nan_to_num(a); d = depth(box); water = ((r[1] - r[3]) > -0.02 * (r[1] + r[3])) & (r[3] < 1100) | ~have
    oc = ocean(box); near = grow(oc, int(3000 / px_m)) if oc.any() else oc; sm = blur((water & near) | (oc & (r[3] < 1300) & (r[0] < 1300)), 1.2)
    o = sea(np.minimum(d, -8), shade(d, px_m, 9)); im = tone(r[:3])
    # close to the shore the real water shows through
    if oc.any(): near_shore = blur(~oc, max(2, int(900 / px_m)) if px_m < 60 else 6)[None]; o = o * (1 - 0.35 * near_shore) + np.clip(im * 1.15, 0, 1) * 0.35 * near_shore if px_m < 60 else o
    return im * (1 - sm)[None] + o * sm[None], have | (sm > 0.5)

def season(lat): return ('6', '7', '8') if lat >= 24 else ('1', '2', '12') if lat <= -24 else ('1', '4', '7', '10')
_days = {}
def region(box):
    T, w, h = frame(box); z, x0, y0, x1, y1 = box; lo0, la1 = lonlat(x0, y0, z); lo1, la0 = lonlat(x1, y1, z); out, tot = np.zeros((4, h, w), 'f4'), np.zeros((h, w), 'f4')
    for zn in range(int((lo0 + 180) // 6) + 1, int((lo1 - 1e-6 + 180) // 6) + 2):
        for bi in range(max(0, int((la0 + 80) // 8)), min(19, int((la1 + 80) // 8)) + 1):
            c = f'{zn:02d}{BANDS[bi]}'; lat = -80 + 8 * bi; ds = []
            for m in season(lat if lat >= 0 else lat + 8):
                if m not in _days: _days[m] = listing(MOSAIC, f'2020/{m}/')[0]
                ds.append(_days[m])
            with ThreadPoolExecutor(16) as ex: got = list(ex.map(lambda q: warp(f'{MOSAIC}/{q[0]}{c}/{q[1]}.tif', T, w, h, R.cubic), [(d, b) for b in ('B04', 'B03', 'B02', 'B08') for d in ds]))
            k = len(ds); bands = [[g for g in got[i * k:i * k + k] if g is not None] for i in range(4)]
            if not all(bands): continue
            a = np.stack([np.nanmedian(np.stack(b), 0) for b in bands]); e0, e1 = [int((v + 180) / 360 * 2 ** z * S - x0 * S) for v in (zn * 6 - 186, zn * 6 - 180)]; X = np.arange(w); W = np.clip(1 - np.maximum(np.maximum(e0 - X, X - e1), 0) / 90, 1e-4, 1)[None] * np.ones((h, 1), 'f4')  # neighbouring source pictures fade into each other
            m = np.isfinite(a).all(0); out[:, m] += a[:, m] * W[m]; tot[m] += W[m]; print('  mosaic', c, flush=True)
    out = np.where(tot > 0, out / np.maximum(tot, 1e-9), np.nan)
    return finish(out, box, 2 * H / 2 ** z / S * math.cos(math.radians((la0 + la1) / 2)))

def square(lat, lon):
    zn = int((lon + 180) // 6) + 1; from rasterio.warp import transform
    e, n = [v[0] for v in transform('EPSG:4326', f'EPSG:{32600 + zn if lat >= 0 else 32700 + zn}', [lon], [lat])]
    return zn, BANDS[min(19, int((lat + 80) // 8))], ('STUVWXYZ', 'ABCDEFGH', 'JKLMNPQR')[zn % 3][int(e // 1e5) - 1] + 'ABCDEFGHJKLMNPQRSTUV'[(int(n // 1e5) + (0 if zn % 2 else 5)) % 20]
def scenes(sq, months, k=3):
    z, b, s = sq; ps = [p for y in (2025, 2024, 2023) for m in months for p in listing(SCENES, f'sentinel-s2-l2a-cogs/{z}/{b}/{s}/{y}/{m}/')]
    def info(p):
        try: n = p.rstrip('/').split('/')[-1]; q = json.loads(get(f'{SCENES}/{p}{n}.json', 2))['properties']; return q['eo:cloud_cover'] + 2 * q.get('s2:nodata_pixel_percentage', q.get('sentinel:data_coverage') and 100 - q['sentinel:data_coverage'] or 0), p, q.get('earthsearch:boa_offset_applied', True)
        except Exception: return None
    with ThreadPoolExecutor(24) as ex: L = sorted(x for x in ex.map(info, ps) if x)
    return L[:k]
def spot(box, lat):
    T, w, h = frame(box); z, x0, y0, x1, y1 = box; out = np.full((4, h, w), np.nan, 'f4'); sq = []
    for fx, fy in ((.5, .5), (.02, .02), (.98, .02), (.02, .98), (.98, .98)):
        lo, la = lonlat(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy, z); q = square(la, lo); q in sq or sq.append(q)
    for q in sq:
        if np.isfinite(out).all(): break
        L = scenes(q, (5, 6, 7, 8, 9) if lat >= 24 else (1, 2, 11, 12) if lat <= -24 else (1, 2, 3, 6, 7, 11, 12)); print('  10 m', q, [(round(a, 2), p.split('/')[-2]) for a, p, _ in L], flush=True)
        if not L: continue
        with ThreadPoolExecutor(12) as ex: got = list(ex.map(lambda v: warp(f'{SCENES}/{v[0][1]}{v[1]}.tif', T, w, h, R.cubic), [(s, b) for b in ('B04', 'B03', 'B02', 'B08') for s in L]))
        k = len(L); bands = [[g for g in got[i * k:i * k + k] if g is not None] for i in range(4)]
        if not all(bands): continue
        a = np.stack([np.nanmedian(np.stack(b), 0) for b in bands]); m = np.isfinite(a).all(0) & ~np.isfinite(out).all(0); out[:, m] = a[:, m]
    return finish(out, box, 2 * H / 2 ** z / S * math.cos(math.radians(lat)))

def save(im, box, zmin, name, q=72, alpha=None):
    z, x0, y0, x1, y1 = box; A = (np.clip(im, 0, 1).transpose(1, 2, 0) * 255 + .5).astype('u1'); I = Image.fromarray(A); K = Image.fromarray((alpha * 255).astype('u1')) if alpha is not None else None; n = 0
    while z >= zmin:
        for x in range(x0, x1):
            for y in range(y0, y1):
                c = ((x - x0) * S, (y - y0) * S, (x - x0 + 1) * S, (y - y0 + 1) * S); t = I.crop(c)
                if K: k = K.crop(c); k.getextrema() != (255, 255) and t.putalpha(k)
                p = f'{OUT}/{name}/{z}/{x}'; os.makedirs(p, exist_ok=True); t.save(f'{p}/{y}.webp', quality=q, method=6); n += 1
        if z == zmin: break
        assert not (x0 % 2 or y0 % 2 or x1 % 2 or y1 % 2), 'tiles must pair up'
        I = I.reduce(2); K = K.reduce(2) if K else None; z -= 1; x0, y0, x1, y1 = x0 // 2, y0 // 2, x1 // 2, y1 // 2
    return n
def feather(h, w, px):
    e = np.minimum(np.minimum(np.arange(w), np.arange(w)[::-1])[None], np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]) / px; e = np.clip(e, 0, 1); return e * e * (3 - 2 * e)
def cover(lon, lat, z, mx):  # the one or two tiles each way that keep the point away from an edge
    n = 2 ** z; fx, fy = (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    a, b = int(fx), int(fy); r = lambda f, i: (i - 1, i + 1) if f - i < mx else (i, i + 2) if f - i > 1 - mx else (i, i + 1); return (*r(fx, a), *r(fy, b))
def place(lat, lon):
    x0, x1, y0, y1 = cover(lon, lat, 7, .22)
    for x in range(x0, x1):
        for y in range(y0, y1):
            nm = f'r/{x}-{y}'
            if not os.path.isdir(f'{OUT}/{nm}'): im, _ = region((9, x * 4, y * 4, x * 4 + 4, y * 4 + 4)); print(nm, save(im, (9, x * 4, y * 4, x * 4 + 4, y * 4 + 4), 7, nm, 78), flush=True)
    x0, x1, y0, y1 = cover(lon, lat, 11, .25); nm = f's/{x0}-{y0}-{x1}-{y1}'
    if not os.path.isdir(f'{OUT}/{nm}'):
        b = (13, x0 * 4, y0 * 4, x1 * 4, y1 * 4); im, ok = spot(b, lat)
        if ok.mean() < .6: print('no close-up for', lat, lon); return
        print(nm, save(im, b, 11, nm, 76, feather(im.shape[1], im.shape[2], 150) * blur(ok, 3)), flush=True)
def index():
    r = lambda d: sorted(os.listdir(f'{OUT}/{d}')) if os.path.isdir(f'{OUT}/{d}') else []
    json.dump({'r': r('r'), 's': r('s')}, open(HERE + '/src/data/earth.json', 'w')); print('index', len(r('r')), len(r('s')))
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'place':
        for a in sys.argv[2:]: place(*map(float, a.split(',')))
    if 'EARTH_OUT' not in os.environ: index()
