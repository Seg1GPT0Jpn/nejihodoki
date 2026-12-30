#!/usr/bin/env python3
# 仕上げ：駅の 市区町村・区間の 開業年・町の 中心 を 足して、ゲームが 読む 1つの ファイル data.json にする。使い方：python3 build_pack.py <data フォルダー>
import sys, json, math, heapq
from collections import defaultdict
import numpy as np
from PIL import Image
D = sys.argv[1]; H = json.load(open(D + '/history.json')); P = json.load(open(D + '/population.json')); T = np.array(Image.open(D + '/terrain.png').convert('RGB'))[..., 2]
W, Hh = H['km']; ST = H['stations']
def town(x, y):
    i, j = int(x / W * 800), int(y / Hh * 668)
    for r in range(0, 14):
        for dj in range(-r, r + 1):
            for di in range(-r, r + 1):
                if max(abs(di), abs(dj)) == r and 0 <= i + di < 800 and 0 <= j + dj < 668 and T[j + dj, i + di]: return int(T[j + dj, i + di]) - 1
    return -1
tw = [town(s[1], s[2]) for s in ST]
def bypass(l):                                                     # とちゅうの 駅を 通って ほとんど 同じ 長さで 行ける＝並んで 走る 線（貨物・急行の 線）。長い 順に 外す
    E = sorted(l['e'], key=lambda e: -e[2])
    for x in list(E):
        g = defaultdict(list)
        for e in E:
            if e is not x: g[e[0]].append((e[1], e[2])); g[e[1]].append((e[0], e[2]))
        lim = x[2] * 1.18 + .25; q, seen = [(0, x[0])], set()
        while q:
            dd, u = heapq.heappop(q)
            if u in seen or dd > lim: continue
            if u == x[1]: E.remove(x); break
            seen.add(u)
            for v, w in g[u]: heapq.heappush(q, (dd + w, v))
    l['e'] = [e for e in l['e'] if any(e is f for f in E)]
for l in H['lines']: bypass(l)
for l in H['lines']:
    adj = defaultdict(list); d = {s: max(ST[s][3], l['from']) for s in l['st']}; first = [None] * len(l['e'])
    for i, e in enumerate(l['e']): adj[e[0]].append((e[1], i)); adj[e[1]].append((e[0], i))
    for y in sorted(set([*d.values(), *[e[4] for e in l['e'] if len(e) > 4]])):
        ok = {s for s in d if d[s] <= y}
        for s in ok:
            q, seen = [(0, s, [])], set()
            while q:                                              # 近い順。先に ついた 道だけ（遠まわりの 貨物線を ひろわない）
                dd, u, path = heapq.heappop(q)
                if u in seen: continue
                seen.add(u)
                if u != s and u in ok:
                    for k in path:
                        if first[k] is None: first[k] = y
                    continue
                for v, i in adj[u]:
                    e = l['e'][i]
                    if v not in seen and not (len(e) > 4 and e[4] > y): heapq.heappush(q, (dd + e[2], v, path + [i]))
    l['e'] = [[*e[:4], first[i] if first[i] is not None else max(d[e[0]], d[e[1]], *e[4:])] for i, e in enumerate(l['e'])]
cen = []
for i, t in enumerate(P['towns']):
    c = defaultdict(float)
    for l in H['lines']:
        for s in l['st']:
            if tw[s] == i: c[s] += 1 + max(0, (1950 - ST[s][3]) / 40)
    b = max(c, key=c.get) if c else None; cen.append([ST[b][1], ST[b][2]] if b is not None else [t[2], t[3]])
def enc(Q):
    o = [Q[0][0], Q[0][1]]
    for a, b in zip(Q, Q[1:]): o += [b[0] - a[0], b[1] - a[1]]
    return o
json.dump({'v': 1, 'km': H['km'], 'st': [[s[0], round(s[1], 2), round(s[2], 2), s[3], tw[i]] for i, s in enumerate(ST)], 'ln': [[l['n'], l['co'], l['cls'], l['from'], l['st'], [[e[0], e[1], e[2], e[4], enc(e[3])] for e in l['e']]] for l in H['lines']],
  'yr': P['years'], 'tw': [[t[0], t[1], *cen[i], t[4], t[5]] for i, t in enumerate(P['towns'])]}, open(D + '/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('data.json', len(open(D + '/data.json').read()), 'towns without a station', sum(1 for i in range(len(cen)) if i not in tw))
