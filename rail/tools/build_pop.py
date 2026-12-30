#!/usr/bin/env python3
# 市区町村の 人口の 史実（1872〜2025）と、地図の ます目が どの 市区町村か。使い方：python3 build_pop.py <元データ> <出力>
#   1980〜2025＝国勢調査（総務省 統計ダッシュボード）／境＝国土数値情報 N03（令和5年）／1920〜1975 の 都県の合計＝国勢調査
#   それより前の 市区町村ごとの 数字は この ゲームのための 推定（千人。都県の 合計に 合うように なおしてから 使う）
import sys, json, glob, math, subprocess, os, time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
import numpy as np
SRC, OUT = sys.argv[1], sys.argv[2]; GX, GY = 800, 668; LON0, LON1, LAT0, LAT1 = 138.9, 140.0, 35.1, 35.85
A = '''14101 9 30 190 250|14102 14 90 140 200|14103 10 90 90 110|14104 55 150 110 130|14105 10 110 170 260|14106 8 28 80 150|14107 6 25 65 100|14108 10 14 50 85|14109 11 14 35 95|14110 10 13 30 85|14111 4 6 15 60|14112 6 8 20 85|14113 6 7 10 22|14114 3 4 12 45|14115 4 5 12 35|14116 4 6 10 25|14117 6 7 9 15|14118 6 7 8 12|14131 14 45 170 245|14132 6 20 90 150|14133 8 11 90 180|14134 8 10 30 80|14135 7 8 25 75|14136 5 6 10 35|14137 6 7 8 14|14151 22 27 35 55|14152 6 9 35 75|14153 5 7 35 75|14201 22 120 251 317|14203 18 38 75 135|14204 14 28 86 119|14205 18 33 90 175|14206 33 58 95 143|14207 10 19 48 100|14208 5 11 30 47|14210 15 24 36 43|14211 19 28 40 54|14212 22 28 40 62|14213 5 7 22 82|14214 14 19 25 32|14215 8 10 14 25|14216 3 5 11 29|14217 11 14 21 28|14218 4 5 9 16|14301 5 7 14 16|14321 4 6 9 16|14341 6 10 19 22|14342 3 6 11 16|14361 5 6 7 7|14362 4 5 6 7|14363 4 8 11 12|14364 8 16 16 16|14366 3 3 4 5|14382 4 9 15 21|14383 3 6 9 10|14384 3 7 13 21|14401 7 10 11 13|14402 2 3 3 3|13101 110 217 110 93|13102 130 274 161 128|13103 110 320 216 240|13104 60 295 246 410|13105 50 237 190 250|13106 170 427 262 285|13107 90 353 236 315|13108 60 250 182 360|13109 14 145 290 416|13110 6 20 205 298|13111 16 70 400 755|13112 14 40 408 742|13113 10 140 181 283|13114 5 30 214 376|13115 7 20 326 536|13116 7 110 217 373|13117 14 110 270 452|13118 9 130 205 278|13119 15 36 216 475|13120 12 20 123 434|13121 22 60 270 515|13122 14 35 245 446|13123 20 45 208 405|13201 45 85 130 205|13202 4 8 52 100|13203 3 5 73 133|13204 4 6 54 135|13205 25 33 49 60|13206 8 11 45 126|13207 4 5 28 60|13208 7 9 35 118|13209 16 22 50 116|13210 3 4 22 76|13211 5 6 22 105|13212 7 9 25 67|13213 5 7 18 67|13214 3 4 20 50|13215 1.5 2 15 44|13218 2.5 4 20 38|13219 2 3 12 40|13220 4 5 13 26|13221 3 4 15 32|13222 3 4 9 52|13223 5 6 11 15|13224 5 6 8 17|13225 4 5 10 13|13227 3 4 9 14|13228 17 21 33 36|13229 5 7 30 110|13303 5 6 11 14|13305 5 6 9 9|13307 4 4 6 5|13308 8 8 15 13'''
ANC = {int(a.split()[0]): list(map(float, a.split()[1:])) for a in A.split('|')}
TOT = {14: {1872: 495, 1920: 1323, 1925: 1417, 1930: 1620, 1935: 1840, 1940: 2189, 1945: 1866, 1947: 2218, 1950: 2488, 1955: 2919, 1960: 3443, 1965: 4431, 1970: 5472, 1975: 6398},
       13: {1872: 1240, 1890: 1880, 1920: 3699, 1925: 4485, 1930: 5409, 1935: 6370, 1940: 7355, 1945: 3488, 1947: 5001, 1950: 6278, 1955: 8037, 1960: 9684, 1965: 10869, 1970: 11408, 1975: 11674}}
# ---- 境
fs = glob.glob(f'{SRC}/n03/**/*.geojson', recursive=True); idx = Image.new('I', (GX, GY), 0); d = ImageDraw.Draw(idx); name, area = {}, {}
for f in fs:
    for q in json.load(open(f))['features']:
        p, g = q['properties'], q['geometry']; c = p.get('N03_007')
        if not c or not g: continue
        c = int(c); name[c] = (p.get('N03_004') or '') + (p.get('N03_005') or '') if c // 100 in (141,) or 'N03_005' in p and p['N03_005'] else (p.get('N03_004') or p.get('N03_003') or '')
        for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
            r = [((x - LON0) / (LON1 - LON0) * GX, (LAT1 - y) / (LAT1 - LAT0) * GY) for x, y, *_ in poly[0]]
            if len(r) > 2 and max(a for a, _ in r) > 0 and min(a for a, _ in r) < GX and max(b for _, b in r) > 0 and min(b for _, b in r) < GY: d.polygon(r, fill=c)
G = np.asarray(idx); cells = {int(c): int(n) for c, n in zip(*np.unique(G, return_counts=True)) if c and n > 60}
codes = sorted(cells); print('municipalities', len(codes))
def get(c):
    for t in range(3):
        try:
            v = json.loads(subprocess.run(['curl', '-s', '-m', '30', f'https://dashboard.e-stat.go.jp/api/1.0/Json/getData?Lang=JP&IndicatorCode=0201010000000010000&RegionCode={c}&Cycle=3&MetaGetFlg=N'], capture_output=True, text=True).stdout)['GET_STATS']['STATISTICAL_DATA']['DATA_INF']['DATA_OBJ']
            return c, {int(x['VALUE']['@time'][:4]): int(x['VALUE']['$']) for x in (v if isinstance(v, list) else [v])}
        except Exception: time.sleep(1)
    return c, {}
cf = f'{SRC}/census.json'
if os.path.exists(cf): cen = {int(k): {int(a): b for a, b in v.items()} for k, v in json.load(open(cf)).items()}
else:
    with ThreadPoolExecutor(4) as ex: cen = dict(ex.map(get, codes))
    json.dump(cen, open(cf, 'w'))
print('no census', [(c, name[c]) for c in codes if len(cen.get(c, {})) < 5])
YR = [1872, 1890, 1900, 1910, 1920, 1925, 1930, 1935, 1940, 1945, 1947, 1950, 1955, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025]
def interp(T, y):
    k = sorted(T); 
    if y <= k[0]: return T[k[0]]
    for a, b in zip(k, k[1:]):
        if a <= y <= b: return math.exp(math.log(max(T[a], .01)) + (math.log(max(T[b], .01)) - math.log(max(T[a], .01))) * (y - a) / (b - a))
    return T[k[-1]]
pop = {}
for c in codes:
    v = {y: n / 1000 for y, n in cen.get(c, {}).items()}
    if not v: continue
    f = min(v); a = ANC.get(c) or [min(60, .11 * v[f]), min(90, .16 * v[f]), min(220, .3 * v[f]), v[f] * .55]
    s = dict(zip((1872, 1920, 1950, 1965), a)); s = {y: n for y, n in s.items() if y < f}; s.update(v); pop[c] = [interp(s, y) for y in YR]
for pr, T in TOT.items():
    cs = [c for c in pop if c // 1000 == pr]
    for i, y in enumerate(YR):
        if y >= 1980: continue
        t, now = interp(T, y), sum(pop[c][i] for c in cs)
        # 戦災の 年は 区部を 強く へらす
        w = {c: (pop[c][i] if y not in (1945, 1947) or (pr == 13 and c > 13200) or (pr == 14 and c not in range(14101, 14108) and c not in (14131, 14132)) else pop[c][i] * (.5 if y == 1945 else .75)) for c in cs}; k = t / sum(w.values())
        for c in cs: pop[c][i] = w[c] * k
old = np.array(Image.open(f'{OUT}/terrain.png').convert('RGB')); cs = [c for c in codes if c in pop]; lut = np.zeros(100000, np.uint8)
for i, c in enumerate(cs): lut[c] = i + 1
old[..., 2] = lut[G]; Image.fromarray(old).save(f'{OUT}/terrain.png', optimize=True)
yy, xx = np.mgrid[0:GY, 0:GX]
json.dump({'v': 1, 'years': YR, 'towns': [[c, name[c], round(float(xx[G == c].mean()) * .125, 1), round(float(yy[G == c].mean()) * .1246, 1), round(cells[c] * .01553, 1), [round(p, 1) for p in pop[c]]] for c in cs]}, open(f'{OUT}/population.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('towns', len(cs), 'indexmax', len(cs)); print({pr: [round(sum(pop[c][i] for c in cs if c // 1000 == pr)) for i in (0, 4, 9, 15, 25, 26)] for pr in (14, 13)}); print([(name[c], [round(pop[c][i]) for i in (0, 4, 11, 15, 21, 26)]) for c in (14104, 14117, 14133, 14205, 14215, 13209, 13224)])
