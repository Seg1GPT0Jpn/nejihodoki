#!/usr/bin/env python3
# 川・湖・昔の海岸：国土地理院ベクトルタイル（z11）→ data/water.png（1600×1336。R＝水の こさ、G＝その 水が できた 年（0＝昔から、ほかは 1800＋値））。使い方：python3 build_water.py <タイル> <出力>
import sys, os, math, struct, gzip, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]; W, H, Z, SS = 1600, 1336, 11, 2; LON0, LON1, LAT0, LAT1 = 138.9, 140.0, 35.1, 35.85; N = 2 ** Z
tx = lambda lon: (lon + 180) / 360 * N
ty = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * N
T = [(x, y) for x in range(int(tx(LON0)), int(tx(LON1)) + 1) for y in range(int(ty(LAT1)), int(ty(LAT0)) + 1)]
def get(t):
    f = f'{SRC}/{t[0]}_{t[1]}.pbf'
    if not os.path.exists(f): subprocess.run(['curl', '-sf', '-m', '30', '--compressed', '-o', f, f'https://cyberjapandata.gsi.go.jp/xyz/experimental_bvmap/{Z}/{t[0]}/{t[1]}.pbf'])
with ThreadPoolExecutor(4) as ex: list(ex.map(get, T))
def vi(b, i):
    r = s = 0
    while True:
        c = b[i]; i += 1; r |= (c & 127) << s; s += 7
        if c < 128: return r, i
def msg(b):
    i = 0
    while i < len(b):
        k, i = vi(b, i); f, w = k >> 3, k & 7
        if w == 0: v, i = vi(b, i)
        elif w == 2: n, i = vi(b, i); v = b[i:i + n]; i += n
        elif w == 5: v = b[i:i + 4]; i += 4
        else: v = b[i:i + 8]; i += 8
        yield f, v
def pk(b):
    i, o = 0, []
    while i < len(b): v, i = vi(b, i); o.append(v)
    return o
def geom(c):
    i = x = y = 0; out = []
    while i < len(c):
        op, n = c[i] & 7, c[i] >> 3; i += 1
        if op == 7: out[-1].append(out[-1][0]); continue
        for _ in range(n):
            x += (c[i] >> 1) ^ -(c[i] & 1); y += (c[i + 1] >> 1) ^ -(c[i + 1] & 1); i += 2
            if op == 1: out.append([(x, y)])
            else: out[-1].append((x, y))
    return out
im = Image.new('L', (W * SS, H * SS), 0); d = ImageDraw.Draw(im); seen = {}
for t in T:
    f = f'{SRC}/{t[0]}_{t[1]}.pbf'
    if not os.path.exists(f): continue
    b = open(f, 'rb').read(); b = gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b
    for k, lay in msg(b):
        if k != 3: continue
        L = list(msg(lay)); name = [v for k, v in L if k == 1][0].decode(); ext = ([v for k, v in L if k == 5] or [4096])[0]; keys = [v.decode() for k, v in L if k == 3]; vals = [next(iter(msg(v)), (0, 0))[1] for k, v in L if k == 4]
        if name not in ('river', 'waterarea', 'lake'): seen[name] = seen.get(name, 0) + 1; continue
        for kk, ft in L:
            if kk != 2: continue
            F = dict(msg(ft)); tg = pk(F.get(2, b'')); at = {keys[tg[i]]: vals[tg[i + 1]] for i in range(0, len(tg), 2)}; key = (name, F.get(3), at.get('ftCode')); seen[key] = seen.get(key, 0) + 1
            for r in geom(pk(F[4])):
                P = []; hole = F.get(3) == 3 and sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:])) < 0
                for x, y in r:
                    lon = (t[0] + x / ext) / N * 360 - 180; lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (t[1] + y / ext) / N)))); P.append(((lon - LON0) / (LON1 - LON0) * W * SS, (LAT1 - lat) / (LAT1 - LAT0) * H * SS))
                if F.get(3) == 3 and len(P) > 2: d.polygon(P, fill=0 if hole else 255)
                elif F.get(3) == 2 and len(P) > 1: d.line(P, fill=235, width=2)
print(seen)
a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.3)).resize((W, H), Image.BOX)); g = np.zeros((H, W), np.uint8); Y, X = np.mgrid[0:H, 0:W]; KX, KY = 99.73 / W, 83.21 / H
def km(lat, lon): return (lon - LON0) / (LON1 - LON0) * 99.73, (LAT1 - lat) / (LAT1 - LAT0) * 83.21
def seg(p, q, r, y):
    (ax, ay), (bx, by) = km(*p), km(*q); px, py = X * KX, Y * KY; u = np.clip(((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); g[np.hypot(ax + (bx - ax) * u - px, ay + (by - ay) * u - py) < r] = y - 1800
F = [(LAT1 - y / H * .75, LON0 + x / W * 1.1) for x, y in ((1218, 108), (1245, 145), (1300, 160), (1335, 183), (1346, 215), (1385, 255), (1392, 300), (1376, 372))]          # 荒川放水路（1924）
for p, q in zip(F, F[1:]): seg(p, q, .5, 1924)
for la, lo, r, y in [(35.610, 139.185, 4, 1947), (35.585, 139.275, 3.2, 1965), (35.415, 139.075, 3.5, 1978), (35.535, 139.235, 2.6, 2000), (35.785, 139.02, 5, 1957), (35.768, 139.415, 3.4, 1927)]: seg((la, lo), (la + .001, lo), r, y)
Image.fromarray(np.dstack([a, g, np.zeros_like(a)])).save(f'{OUT}/water.png', optimize=True); print(os.path.getsize(f'{OUT}/water.png'), (a > 128).mean())
