#!/usr/bin/env python3
# 地形・海岸線・史実の路線の年表を作る（作業用。公開ページは 出力だけを 読む）。使い方：python3 -I build_geo.py <元データのフォルダー> <出力フォルダー>
#   元データ：標高＝国土地理院 標高タイル（dem_png z10）／線路の形＝国土数値情報 鉄道 N02-24（オープンデータ）／開業日＝Wikidata（CC0）
import sys, json, csv, math, re, heapq
from collections import defaultdict
import numpy as np
from PIL import Image, ImageDraw
SRC, OUT = sys.argv[1], sys.argv[2]
LON0, LON1, LAT0, LAT1 = 138.9, 140.0, 35.1, 35.85
KX, KY = 111.320 * math.cos(math.radians(35.475)), 110.95      # km／度（この範囲では じゅうぶん正しい）
W, H = (LON1 - LON0) * KX, (LAT1 - LAT0) * KY                   # 約 99.7 × 83.2 km
GX, GY = 800, 668                                              # 約125m
def xy(lon, lat): return (lon - LON0) * KX, (LAT1 - lat) * KY   # 左上が 0,0。東へ x、南へ y（km）
# ---- 標高
Z, X0, Y0 = 10, 907, 401
big = np.full((5 * 256, 4 * 256), np.nan)
for i in range(4):
    for j in range(5):
        try: a = np.asarray(Image.open(f'{SRC}/d_{X0+i}_{Y0+j}.png').convert('RGB')).astype(np.int64)
        except Exception: continue
        v = a[..., 0] * 65536 + a[..., 1] * 256 + a[..., 2]
        big[j*256:(j+1)*256, i*256:(i+1)*256] = np.where(v == 8388608, np.nan, np.where(v < 8388608, v, v - 16777216) * 0.01)
lon = LON0 + (np.arange(GX) + .5) / GX * (LON1 - LON0); lat = LAT1 - (np.arange(GY) + .5) / GY * (LAT1 - LAT0)
px = ((lon + 180) / 360 * 2**Z - X0) * 256; py = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * 2**Z - Y0) * 256
E = big[np.ix_(np.clip(py.astype(int), 0, 1279), np.clip(px.astype(int), 0, 1023))]
sea = np.isnan(E)
code = np.where(sea, 0, np.clip(np.round(255 * np.sqrt(np.clip(E, 0, 1750) / 1750)), 1, 255)).astype(np.uint8)
# ---- 明治のはじめの海岸（東京湾の 西岸から 北岸）。これより 海がわの 低い土地は 埋め立て
COAST = [(139.990,35.690),(139.955,35.685),(139.925,35.668),(139.900,35.652),(139.868,35.648),(139.835,35.662),(139.812,35.668),(139.795,35.665),(139.778,35.660),(139.762,35.650),(139.750,35.636),(139.743,35.620),(139.740,35.605),(139.733,35.588),(139.742,35.570),(139.757,35.555),(139.768,35.545),(139.757,35.533),(139.742,35.520),(139.722,35.510),(139.705,35.502),(139.690,35.495),(139.682,35.489),(139.668,35.485),(139.652,35.478),(139.638,35.470),(139.625,35.466),(139.619,35.462),(139.626,35.456),(139.632,35.451),(139.640,35.451),(139.650,35.446),(139.660,35.436),(139.667,35.424),(139.664,35.415),(139.650,35.414),(139.636,35.411),(139.624,35.402),(139.619,35.388),(139.624,35.376),(139.636,35.366),(139.641,35.352),(139.646,35.340),(139.655,35.329)]
SEAWARD = [(139.70,35.329),(139.76,35.40),(139.86,35.50),(140.0,35.60),(140.0,35.690)]
def g(p): x, y = xy(*p); return x / W * GX, y / H * GY
m = Image.new('L', (GX, GY), 0); ImageDraw.Draw(m).polygon([g(p) for p in COAST + SEAWARD], fill=1); m = np.asarray(m) > 0
recl = m & ~sea & (E < 28)
Image.fromarray(np.dstack([code, np.where(recl, 255, 0).astype(np.uint8), np.zeros_like(code)]), 'RGB').save(f'{OUT}/terrain.png', optimize=True)
# ---- 線路
norm = lambda s: re.sub(r'[（(].*?[)）]', '', s).replace('ヶ','ケ').replace('ケ','ケ').replace('が','ケ').replace('ｹ','ケ').replace('ﾉ','ノ').replace('之','ノ').replace('の','ノ').replace('JR東日本','').replace('駅','').replace('澤','沢').replace('ッ','ツ')
wd = defaultdict(list)
for r in csv.DictReader(open(f'{SRC}/../src/st.csv')):
    if not re.match(r'\d{4}-', r['open'] or ''): continue
    y, mo = int(r['open'][:4]), int(r['open'][5:7]); lo, la = map(float, r['c'][6:-1].split())
    wd[norm(r['sLabel'])].append((round(y + (mo - 1) / 12, 2), *xy(lo, la), r['lines']))
FIX = json.load(open(f'{OUT}/../tools/fixes.json'))              # 年表の 手直し（県の年表・社史と つき合わせた もの）
inside = lambda c: LON0 <= c[0] <= LON1 and LAT0 <= c[1] <= LAT1
key = lambda c: (round(c[0], 5), round(c[1], 5))
lines = defaultdict(lambda: {'g': defaultdict(dict), 'st': {}})
for f in json.load(open(f'{SRC}/n02/UTF-8/N02-24_RailroadSection.geojson'))['features']:
    p, c = f['properties'], f['geometry']['coordinates']
    if not any(map(inside, c)): continue
    L = lines[(p['N02_003'], p['N02_004'])]; L['cls'] = p['N02_002']
    for a, b in zip(c, c[1:]):
        a, b = key(a), key(b); d = math.hypot((a[0]-b[0])*KX, (a[1]-b[1])*KY); L['g'][a][b] = d; L['g'][b][a] = d
miss = []
for f in json.load(open(f'{SRC}/n02/UTF-8/N02-24_Station.geojson'))['features']:
    p, c = f['properties'], f['geometry']['coordinates']
    if not inside(c[0]): continue
    L = lines[(p['N02_003'], p['N02_004'])]; k = key(c[len(c)//2])
    if k not in L['g']: k = min(L['g'], key=lambda q: (q[0]-k[0])**2 + (q[1]-k[1])**2)
    if any(v == p['N02_005'] for v in L['st'].values()): continue
    L['st'][k] = p['N02_005']
def simp(P, e):                                                  # 折れ線を まばらに
    if len(P) < 3: return P
    (ax, ay), (bx, by) = P[0], P[-1]; l = math.hypot(bx-ax, by-ay) or 1e-9; dm, im = 0, 0
    for i in range(1, len(P)-1):
        d = abs((bx-ax)*(ay-P[i][1]) - (ax-P[i][0])*(by-ay)) / l if l > 1e-6 else math.hypot(P[i][0]-ax, P[i][1]-ay)
        if d > dm: dm, im = d, i
    return simp(P[:im+1], e)[:-1] + simp(P[im:], e) if dm > e else [P[0], P[-1]]
stations, sid, out = [], {}, []
def station(name, k):
    x, y = xy(*k)
    for i, s in enumerate(stations):
        if s['n'] == name and math.hypot(s['x']-x, s['y']-y) < 0.6: return i
    c = [w for w in wd.get(norm(name), []) if math.hypot(w[1]-x, w[2]-y) < 1.6]
    d = FIX['station'].get(name, min((w[0] for w in c), default=None))
    if d is None: miss.append(name)
    stations.append({'n': name, 'x': round(x, 3), 'y': round(y, 3), 'd': d}); return len(stations)-1
for (ln, co), L in sorted(lines.items()):
    if len(L['st']) < 2: continue
    ids = {k: station(n, k) for k, n in L['st'].items()}; E2 = {}
    for k0 in ids:
        dist, prev, q = {k0: 0}, {}, [(0, k0)]
        while q:
            d, u = heapq.heappop(q)
            if d > dist[u]: continue
            if u != k0 and u in ids:
                a, b = ids[k0], ids[u]
                if a < b and (a, b) not in E2:
                    P = [u]
                    while P[-1] != k0: P.append(prev[P[-1]])
                    E2[(a, b)] = (d, P[::-1])
                continue
            for v, w in L['g'][u].items():
                if d + w < dist.get(v, 1e9): dist[v] = d + w; prev[v] = u; heapq.heappush(q, (d + w, v))
    use = defaultdict(int); 
    out.append({'n': ln, 'co': co, 'cls': int(L['cls']), 'st': sorted(set(ids.values())), 'e': [[a, b, round(d, 2), [[round(v*100) for v in xy(*p)] for p in simp([tuple(q) for q in P], 0.00012)]] for (a, b), (d, P) in E2.items()]})
for l in out:                                                    # 区間ごとの 開業（駅の 日付だけでは 分からない ところ）
    for A, B, y in FIX.get('sec', {}).get(l['co'] + ' ' + l['n'], []):
        hit = 0
        for e in l['e']:
            if {stations[e[0]]['n'], stations[e[1]]['n']} == {A, B}: e.append(y); hit = 1
        if not hit: print('NO SECTION', l['n'], A, B, [stations[b if stations[a]['n'] == A else a]['n'] for a, b, *_ in l['e'] if A in (stations[a]['n'], stations[b]['n'])])
cnt = defaultdict(int)
for l in out:
    for s in l['st']: cnt[s] += 1
for l in out:                                                    # その路線だけの 駅の いちばん古い 年＝路線の はじまり
    own = [stations[s]['d'] for s in l['st'] if cnt[s] == 1 and stations[s]['d']]
    l['from'] = FIX['line'].get(l['co'] + ' ' + l['n'], min(own) if own else max((stations[s]['d'] or 1872) for s in l['st']))
for l in out:                                                    # 年の わからない 駅は その路線の はじまり
    for s in l['st']:
        if stations[s]['d'] is None: stations[s]['d'] = l['from']
json.dump({'v': 1, 'km': [round(W, 2), round(H, 2)], 'stations': [[s['n'], s['x'], s['y'], s['d']] for s in stations], 'lines': out}, open(f'{OUT}/history.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# ---- 確認の 絵
SK = {}
def active(l, y):                                                 # その年に あった 駅だけを、間を とばして つなぐ
    ok = {s for s in l['st'] if stations[s]['d'] and max(stations[s]['d'], l['from']) <= y}; adj = defaultdict(list)
    for a, b, d, P, *o in l['e']:
        if o and o[0] > y: continue
        adj[a].append((b, P)); adj[b].append((a, P[::-1]))
    for s in ok:
        stk = [(s, [], [])]
        seen = {s}
        while stk:
            u, _, path = stk.pop()
            for v, P in adj[u]:
                if v in seen: continue
                seen.add(v)
                if v in ok:
                    if s < v: yield path + P; SK[(l['co'][:6]+l['n'], stations[s]['n'], stations[v]['n'])] = (y, _, )
                else: stk.append((v, _ + [v], path + P))
base = np.dstack([np.where(sea, 150, 232 - code * .35), np.where(sea, 190, 236 - code * .25), np.where(sea, 215, 214 - code * .5)]).astype(np.uint8); ims = []
for y in (1873, 1890, 1909, 1928, 1965, 2025):
    b = base.copy(); 
    if y < 1910: b[recl] = (150, 190, 215)
    im = Image.fromarray(b); d = ImageDraw.Draw(im); km = 0
    for l in out:
        for P in active(l, y):
            q = [(p[0]/100/W*GX, p[1]/100/H*GY) for p in P]; d.line(q, fill=(200, 30, 40), width=1); km += sum(math.dist(P[i], P[i+1]) for i in range(len(P)-1)) / 100
    d.text((8, 8), f'{y}  {km:.0f}km', fill=(0, 0, 0)); ims.append(im)
sh = Image.new('RGB', (GX*3, GY*2)); [sh.paste(im, ((i % 3)*GX, (i//3)*GY)) for i, im in enumerate(ims)]; sh.resize((1500, 835)).save(f'{SRC}/check.png')
print('stations', len(stations), 'lines', len(out), 'no date', len(set(miss)), sorted(set(miss))[:60])
0 and print('from:', '; '.join(f"{l['co'][:8]} {l['n']} {l['from']:.0f}" for l in sorted(out, key=lambda l: l['from']))[:3800])

for k, (y, skip) in sorted(SK.items()):                          # 間の 駅が 3つ以上 まとめて あとから できた＝その 区間 じたいが まだ なかった かもしれない
    ds = sorted(stations[q]['d'] for q in skip)
    if len(ds) >= 3 and ds[-1] - ds[0] < 6: print('?', *k, y, [stations[q]['n'] for q in skip][:3], ds[0])
