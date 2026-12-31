// もうひとつの首都圏：歴史エンジン（画面に さわらない。node でも Worker でも 動く）。window.RailEngine
//   2つの 世界を いっしょに 進める：H＝史実（だれも 手を 出さない）と P＝いまの 世界（プレイヤーの 路線＋それで 変わった ほかの 会社）。
//   町の 人口＝史実の 人口 ×（P の 行きやすさ ÷ H の 行きやすさ）の 力。プレイヤーが 何も しなければ P＝H なので、かならず 史実どおり 2026年に 着く。
//   ほかの 会社の 路線は、史実の 開業の 年が きたとき「その 役目が もう プレイヤーに はたされて いるか」で 決まる：そのまま／一部だけ（直通を 申しこむ）／生まれない／おくれる。
//   乱数は 使わない（同じ 操作なら 同じ 歴史）。
(function (root) {
  'use strict';
  const START = 1872.8, END = 2050.99, FUT = { 13: 1.0115, 14: .927 };   // FUT：2050年の 人口 ÷ 2025年（東京・神奈川は 国の 研究所の 2023年の 推計から。ほかの 県は ゲームの 見こみ .91）
  const lin = (T, y) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
  const geo = (T, y) => Math.exp(lin(T.map(p => [p[0], Math.log(p[1])]), y));
  // 時代の 表：物の ねだん（1934〜36年＝1）・道の 速さ・鉄道の 平均の 速さ・待ち時間（分）・1人が 1日に 町の 外へ 出る 回数
  const PRICE = [[1872, .33], [1880, .4], [1890, .38], [1900, .47], [1910, .56], [1917, .98], [1920, 2.6], [1922, 1.35], [1930, .89], [1935, 1], [1940, 1.64], [1945, 3.5], [1946, 16], [1947, 48], [1948, 128], [1950, 247], [1952, 349], [1960, 352], [1970, 400], [1975, 625], [1980, 780], [1990, 735], [2000, 660], [2010, 650], [2026, 860]];
  const ROAD = [[1872, 4.2], [1900, 5], [1920, 8], [1940, 11], [1955, 15], [1970, 21], [1990, 22], [2026, 24]];
  const RAIL = [[1872, 32], [1890, 33], [1910, 36], [1930, 42], [1955, 45], [1970, 50], [1990, 52], [2026, 54]];
  const WAIT = [[1872, 24], [1890, 26], [1905, 15], [1925, 8], [1950, 7], [1970, 5], [2026, 4.5]];
  const TRIP = [[1872, .075], [1885, .045], [1892, .032], [1910, .05], [1925, .11], [1940, .2], [1947, .24], [1960, .34], [1975, .42], [1990, .47], [2019, .47], [2020, .36], [2026, .43]];
  const TAU = [[1872, 34], [1920, 30], [1960, 31], [2026, 33]];
  const price = y => geo(PRICE, y);

  function load(D) {
    const nt = D.tw.length, ns = D.st.length;
    const st = D.st.map((s, i) => ({ i, n: s[0], x: s[1], y: s[2], d: s[3], t: s[4] }));
    const lines = D.ln.map((l, i) => ({ i, n: l[0], co: l[1], cls: l[2], from: l[3], st: l[4], e: l[5].map(e => ({ a: e[0], b: e[1], km: e[2], y: e[3], p: e[4] })) }));
    for (const l of lines) l.kind = /新幹線/.test(l.n) ? 'shin' : /鋼索|ケーブル/.test(l.n) ? 'cable' : /荒川線|世田谷線|江ノ島電鉄/.test(l.n) ? 'tram' : 'rail';
    const tw = D.tw.map((t, i) => ({ i, code: t[0], n: t[1], x: t[2], y: t[3], km2: t[4], p: t[5] }));
    // 町と 町の となりあい（道）：近い 7つ。海を またがない ように、とちゅうが 海なら 遠まわりの 係数（data の 町は 陸だけなので、18km で 切る）
    const road = [];
    for (const a of tw) tw.map(b => [Math.hypot(a.x - b.x, a.y - b.y), b.i]).filter(q => q[1] !== a.i && q[0] < 22).sort((p, q) => p[0] - q[0]).slice(0, 7).forEach(q => road.push([a.i, q[1], q[0] * 1.3]));
    // 駅へ 行く 道：自分の 町の 駅（遠くても）と、7km までの 駅
    const near = tw.map(a => st.map(s => [Math.hypot(a.x - s.x, a.y - s.y), s.i]).filter(q => q[0] < 7 || st[q[1]].t === a.i).sort((p, q) => p[0] - q[0]).slice(0, 34));
    let eo = 0; const edgeLine = []; for (const l of lines) { l.o = eo; eo += l.e.length; l.e.forEach(() => edgeLine.push(l.i)); }
    return { edgeLine, D, st, lines, tw, road, near, nt, ns, km: D.km };
  }
  const popAt = (K, i, y) => { const Y = K.D.yr, p = K.tw[i].p; if (y <= Y[0]) return p[0]; for (let k = 1; k < Y.length; k++) if (y <= Y[k]) { const a = Math.max(p[k - 1], .01), b = Math.max(p[k], .01); return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * (y - Y[k - 1]) / (Y[k] - Y[k - 1])); } return p[p.length - 1] * (y <= 2026 ? 1 : Math.pow(FUT[Math.floor(K.tw[i].code / 1000)] || .91, Math.min(1, (y - 2026) / 24))); };

  // ---------------------------------------------------------------- 道のりの 計算
  // 節：0..nt-1 町／nt..nt+S-1 駅の 改札／そのあと 路線ごとの ホーム。S＝史実の 駅＋プレイヤーの 駅
  const freqWait = f => Math.min(45, 30 / f + 1.5);
  function network(K, y, open, mine, ps) {
    const nt = K.nt, S = K.ns + ps.length, from = [], to = [], w = [], tag = []; let N = nt + S;
    const add = (a, b, c, g) => { from.push(a, b); to.push(b, a); w.push(c, c); tag.push(g, g); }, one = (a, b, c, g) => { from.push(a); to.push(b); w.push(c); tag.push(g); };
    const rs = lin(ROAD, y), rl = lin(RAIL, y), wt = lin(WAIT, y), alive = new Uint8Array(S);
    for (const r of K.road) one(r[0], r[1], r[2] / rs * 60, -1);
    const PF = {}, MF = {};
    for (const l of K.lines) {
      const pf = PF[l.i] = {}, v = l.kind === 'shin' ? 170 : l.kind === 'cable' ? 9 : l.kind === 'tram' ? 17 : rl * (l.cls >= 3 && /地下鉄|東京都|横浜市/.test(l.co) ? .68 : 1), wl = l.kind === 'shin' ? 16 : wt;
      l.e.forEach((e, k) => {
        if (!open(l, k, y)) return;
        for (const s of [e.a, e.b]) if (pf[s] === undefined) { pf[s] = N++; if (Math.max(K.st[s].d, l.from) <= y) { alive[s] = 1; one(nt + s, pf[s], wl, -1); one(pf[s], nt + s, 1.5, -1); } }
        add(pf[e.a], pf[e.b], e.km / v * 60, -2 - l.o - k);
      });
    }
    mine.forEach((m, mi) => {
      if (m.y > y) return; const v = m.v ? m.v * (m.v > 30 && y > 1922 ? rl / lin(RAIL, 1922) : 1) * (m.dbl ? 1.15 : 1) : rl * (m.dbl ? 1.15 : 1), wl = (m.freq ? Math.min(freqWait(m.freq), 60) : wt) + (m.crowd || 0); let prev = -1; const mf = MF[m.id] = {};
      m.st.forEach((s, k) => { const p = N++; mf[s] = p; alive[s] = 1; one(nt + s, p, wl, -1); one(p, nt + s, 1.5, -1); if (prev >= 0) { from.push(prev, p); to.push(p, prev); w.push(m.km[k - 1] / v * 60 + .5, m.km[k - 1] / v * 60 + .5); tag.push(mi * 4096 + k - 1, mi * 4096 + k - 1); } prev = p; });
    });
    // 直通運転：m.thr＝[自分の 線の id]、m.tl＝[史実の 線の 番号]。同じ 駅の ホームどうしを 待たずに つなぐ
    for (const m of mine) if (m.y <= y && (m.thr || m.tl)) { const a = MF[m.id]; for (const b of (m.thr || []).map(i => MF[i]).concat((m.tl || []).map(i => PF[i]))) if (b) for (const s in a) if (b[s] !== undefined) add(a[s], b[s], .6, -1); }
    const walk = 4.4, acc = Math.max(walk, rs * .8);
    for (let t = 0; t < nt; t++) { for (const [d, s] of K.near[t]) if (alive[s]) add(t, nt + s, 4 + d * 1.25 / acc * 60, -1); }
    ps.forEach((q, i) => { if (alive[K.ns + i]) { for (const t of q.near) add(t[1], nt + K.ns + i, 4 + t[0] * 1.25 / acc * 60, -1); for (const s of q.link) add(nt + K.ns + i, nt + s[1], 3 + s[0] / walk * 60, -1); } });
    const head = new Int32Array(N + 1), E = from.length; for (const f of from) head[f + 1]++; for (let i = 0; i < N; i++) head[i + 1] += head[i];
    const at = head.slice(), T = new Int32Array(E), C = new Float32Array(E), G = new Int32Array(E); for (let i = 0; i < E; i++) { const k = at[from[i]]++; T[k] = to[i]; C[k] = w[i]; G[k] = tag[i]; }
    const mp = new Int32Array(N).fill(-1); for (const id in MF) for (const s in MF[id]) mp[MF[id][s]] = +s;
    return { N, S, mp, head, T, C, G, alive };
  }
  // ぜんぶの 町から ぜんぶの 町への 時間。prev も のこす（人の 流れを 線路に のせる ため）
  // 同じ ような 道が いくつか ある ときは、出発の 町ごとに 少しずつ 好みを かえて 分ける（乱数では ない）。2つの 世界の 差に 出ない よう、行きやすさは ぶれなしで 計算
  const jit = (s, l) => { let h = Math.imul(s * 73 + 11, 374761393) ^ Math.imul(l + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return .84 + .32 * (((h ^ (h >>> 16)) >>> 0) / 4294967296); };
  function solve(K, g, wantTree) {
    const hl = K.edgeLine;
    const nt = K.nt, N = g.N, M = new Float32Array(nt * nt), trees = wantTree ? [] : null, dist = new Float32Array(N), pe = new Int32Array(N), pn = new Int32Array(N), fin = new Uint8Array(N), hk = new Float32Array(g.T.length + 9), hv = new Int32Array(g.T.length + 9);
    for (let s = 0; s < nt; s++) {
      dist.fill(1e9); fin.fill(0); dist[s] = 0; pn[s] = -1; let n = 1; hk[0] = 0; hv[0] = s; const ord = wantTree ? [] : null;
      while (n) {   // fin：同じ 長さの 道が 2本 あっても、1つの 節は 1回だけ 数える
        const d = hk[0], u = hv[0]; n--; if (n) { const k = hk[n], v = hv[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; }
        if (d > dist[u] || fin[u]) continue; if (d > 260) break; fin[u] = 1; if (ord) ord.push(u);
        for (let e = g.head[u]; e < g.head[u + 1]; e++) { const v = g.T[e], tg = g.G[e], q = Math.fround(d + (tg === -1 || !wantTree ? g.C[e] : g.C[e] * jit(s, tg < 0 ? hl[-2 - tg] : 900 + (tg >> 12)))); if (q < dist[v]) { dist[v] = q; pe[v] = e; pn[v] = u; let i = n++; while (i) { const p = (i - 1) >> 1; if (hk[p] <= q) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = q; hv[i] = v; } }
      }
      for (let t = 0; t < nt; t++) M[s * nt + t] = dist[t];
      if (wantTree) trees.push({ ord, pe: pe.slice(), pn: pn.slice() });
    }
    return { M, trees };
  }
  // 線の あつまる 町は、のりかえの 人や 店で 育つ：史実より 何本 多く とまるか（8本ぶんまで）。じぶんの 線の「はし」も かぞえる
  const HUB = .13;
  function hubs(K, w, y) { const n = K.nt, S = Array.from({ length: n }, () => [new Set(), new Set()]), live = liveOpen(w); for (const l of K.lines) for (let k = 0; k < l.e.length; k++) { const h = histOpen(l, k, y), v = live(l, k, y); if (h || v) for (const s of [l.e[k].a, l.e[k].b]) { const t = K.st[s].t; if (t < 0) continue; if (h) S[t][0].add(l.i); if (v) S[t][1].add(l.i); } } for (const m of w.mine) if (m.y <= y) for (const s of m.st) { const q = s < K.ns ? K.st[s] : w.ps[s - K.ns], t = q ? (q.t !== undefined ? q.t : q.near && q.near.length ? q.near.slice().sort((a, b) => a[0] - b[0])[0][1] : -1) : -1; if (t >= 0) S[t][1].add('m' + m.id); } return S.map(q => Math.max(0, Math.min(8, q[1].size - q[0].size))); }
  function access(K, M, pop, y) { const nt = K.nt, tau = lin(TAU, y), A = new Float64Array(nt); for (let i = 0; i < nt; i++) { let a = 0; for (let j = 0; j < nt; j++) a += pop[j] * Math.exp(-(j === i ? Math.min(12, Math.sqrt(K.tw[i].km2) * .5 / lin(ROAD, y) * 60) : M[i * nt + j]) / tau); A[i] = a; } return A; }

  // ---------------------------------------------------------------- 世界
  function create(K) {
    const w = { v: 1, y: START, pop: K.tw.map((t, i) => popAt(K, i, START)), fate: {}, mine: [], ps: [], ev: [], dirty: 1, touched: 0 };
    return w;
  }
  const cache = new WeakMap(); const C = w => { let c = cache.get(w); if (!c) cache.set(w, c = {}); return c; };
  const histOpen = (l, k, y) => l.e[k].y <= y;
  function liveOpen(w) { return (l, k, y) => { const f = w.fate[l.i + ':' + k]; return f === undefined ? l.e[k].y <= y : f > 0 && f <= y; }; }

  // プレイヤーの 路線：o={ n:名前, pts:[{x,y,n?,s?}]（駅。s＝いまある 駅の 番号）, freq:1日の 本数÷18, v:平均の 速さ, km:[区間の 長さ] }
  // 駅の 番号：今ある 駅の そばなら その 駅。なければ 新しい 駅
  const stops = (K, w, L) => L.map(p => {
      if (p.s !== undefined) return p.s;
      let b = -1, bd = .35; K.st.forEach(s => { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < bd && s.d <= w.y) { bd = d; b = s.i; } }); w.ps.forEach((s, i) => { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d < bd) { bd = d; b = K.ns + i; } });
      if (b >= 0) return b;
      const q = { n: p.n || '', x: p.x, y: p.y, near: K.tw.map(t => [Math.hypot(t.x - p.x, t.y - p.y), t.i]).sort((a, b) => a[0] - b[0]).filter((t, i) => i < 1 || t[0] < 8).slice(0, 5), link: K.st.map(s => [Math.hypot(s.x - p.x, s.y - p.y), s.i]).filter(s => s[0] < .8) };
      w.ps.push(q); return K.ns + w.ps.length - 1;
    });
  // 今ある 線を 直す：駅を ふやす・へらす、線路を のばす
  function edit(K, w, id, o) { const m = w.mine.find(q => q.id === id); if (!m) return null; m.st = stops(K, w, o.pts); m.km = o.km; m.n = o.n || m.n; m.seg = m.km.map(() => 0); w.dirty = 1; w.touched = 1; return m; }
  function build(K, w, o) {
    const st = stops(K, w, o.pts);
    const at = s => (s < K.ns ? K.st[s] : w.ps[s - K.ns]), km = o.km || st.slice(1).map((s, i) => Math.hypot(at(s).x - at(st[i]).x, at(s).y - at(st[i]).y) * 1.12);
    const m = { id: (w.mine.length ? w.mine[w.mine.length - 1].id : 0) + 1, n: o.n || '', y: o.y || w.y, st, km, freq: o.freq || 4, v: o.v || 0, light: o.light ? 1 : 0, pax: 0, seg: km.map(() => 0) }; w.mine.push(m); w.dirty = 1; w.touched = 1; return m;
  }
  function remove(w, id) { w.mine = w.mine.filter(m => m.id !== id); w.dirty = 1; }

  const segD = (q, [a, b]) => { const dx = b.x - a.x, dy = b.y - a.y, u = Math.min(1, Math.max(0, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + dx * u - q.x, a.y + dy * u - q.y); };
  const covered = (K, w, y) => { const at = i => (i < K.ns ? K.st[i] : w.ps[i - K.ns]), tracks = w.mine.filter(m => m.y <= y && !m.light).map(m => m.km.map((_, k) => [at(m.st[k]), at(m.st[k + 1])])); return q => tracks.some(T => T.some(z => segD(q, z) < 2.4)); };
  // これから 開業する はずの 路線の うち、もう 役目が はたされて いる もの（この先 生まれない 見こみ）
  function doomed(K, w, y) { const has = covered(K, w, y), o = []; for (const l of K.lines) { let all = 0, cov = 0, f = 9999; l.e.forEach((e, k) => { if (e.y <= y || w.fate[l.i + ':' + k] !== undefined) return; all += e.km; f = Math.min(f, e.y); if (has(K.st[e.a]) && has(K.st[e.b])) cov += e.km; }); if (all >= 3 && cov / all > .68) o.push({ l: l.i, y: Math.floor(f), km: Math.round(all) }); } return o; }
  // ほかの 会社の 決心：開業の 年が きた 区間を、路線ごとに まとめて 見る
  function decide(K, w, y0, y1) {
    if (!w.touched) return; const c = C(w);
    const has = covered(K, w, y1);
    for (const l of K.lines) {
      const ks = []; l.e.forEach((e, k) => { const key = l.i + ':' + k; if (w.fate[key] === undefined && e.y > y0 && e.y <= y1) ks.push(k); else if (w.fate[key] < 0 && -w.fate[key] > y0 && -w.fate[key] <= y1) { w.fate[key] = y1; w.dirty = 1; } });
      if (!ks.length) continue;
      let all = 0, cov = 0, pn = 0, pb = 0; const done = [];
      const T = c.P && c.P.M ? c.P.M : null, seen = new Set();
      for (const k of ks) {
        const e = l.e[k], a = K.st[e.a], b = K.st[e.b]; all += e.km;
        if (has(a) && has(b)) { cov += e.km; done.push(k); }
        for (const t of [a.t, b.t]) if (t >= 0 && !seen.has(t)) { seen.add(t); pn += w.pop[t]; pb += popAt(K, t, y1); }
      }
      const r = cov / all, grow = pb ? pn / pb : 1; let kind = 'open';
      if (all < 3) kind = 'open'; else if (r > .68) { kind = 'none'; for (const k of ks) w.fate[l.i + ':' + k] = 0; }
      else if (r > .22) { kind = 'part'; for (const k of ks) w.fate[l.i + ':' + k] = done.indexOf(k) >= 0 ? 0 : y1; }
      else if (grow < .62 && l.kind === 'rail') { kind = 'late'; const d = Math.min(14, Math.round((.62 - grow) * 40) + 2); for (const k of ks) w.fate[l.i + ':' + k] = -(y1 + d); }
      if (kind !== 'open') { w.dirty = 1; w.ev.push({ y: y1, t: 'line', k: kind, l: l.i, km: Math.round(all), r: Math.round(r * 100) }); }
      else if (all >= 3) w.ev.push({ y: y1, t: 'line', k: 'open', l: l.i, km: Math.round(all) });
    }
  }
  // 1年ずつ（または その 一部）進める。年に 1回、道のりと 人口と 乗客を 計算しなおす
  function step(K, w, dy) {
    const y0 = w.y, y1 = Math.min(END, y0 + (dy || 1)); decide(K, w, y0, y1); w.y = y1; const c = C(w), n = K.nt;
    const base = K.tw.map((t, i) => popAt(K, i, y1));
    if (!w.touched) { w.pop = base; return w; }
    const era = Math.floor(y1);
    if (c.hy !== era) { c.H = solve(K, network(K, y1, histOpen, [], [])); c.hy = era; }
    const gp = network(K, y1, liveOpen(w), w.mine, w.ps); c.P = solve(K, gp, false); c.F = solve(K, gp, true); w.dirty = 0;
    const AH = access(K, c.H.M, base, y1), AP = access(K, c.P.M, w.pop, y1); let sb = 0, sw = 0;
    const hb = hubs(K, w, y1), want = base.map((b, i) => { const q = Math.pow(Math.min(6, Math.max(.2, AP[i] / AH[i])), .9); return b * q * (1 + (w.dev && w.dev[i] || 0)) * (1 + HUB * hb[i]); });
    for (let i = 0; i < n; i++) { sb += base[i]; sw += want[i]; }
    const lift = Math.pow(sw / sb, .3), k = sb * lift / sw, up = 1 - Math.pow(.94, y1 - y0), dn = 1 - Math.pow(.985, y1 - y0);   // 首都圏 ぜんたいの 人口は 少しだけ ふえる：のこりは 町どうしの とりあい
    // 史実の ふえ方に のりながら、目標へ よっていく
    if (!w.last) w.last = K.tw.map((t, i) => popAt(K, i, y0));
    for (let i = 0; i < n; i++) { const g = Math.exp(Math.log(w.pop[i] / w.last[i]) * Math.min(1, Math.pow(w.last[i] / base[i], .45))); let q = want[i] * k / base[i]; const cap = K.tw[i].km2 * 26; q = Math.min(q, Math.max(1, cap / base[i])); w.pop[i] = Math.max(.05, base[i] * (g + (q - g) * (q > g ? up : dn))); }
    // 町が 育った わけ：行きやすさ（史実＝100）と、東京・横浜までの 分
    if (!K.hub) K.hub = ['千代田区', '横浜市西区'].map(q => K.tw.findIndex(t => t.n === q)); const sm = v => (v < 1e8 ? Math.round(v) : 999); w.why = { h: hb, a: Array.from(AP, (v, i) => Math.round(Math.pow(v / AH[i], .9) * 100)), k: +k.toFixed(3), t: K.hub.map(h => [Array.from(base, (_, i) => sm(c.P.M[i * n + h])), Array.from(base, (_, i) => sm(c.H.M[i * n + h]))]) };
    w.last = base; flows(K, w, gp, c.F, y1); rival(K, w, base, c.P.M, y1); return w;
  }
  // ほかの 会社が 敷く、史実に ない 線：史実より 育った 町と となりの 大きな 町の あいだが まだ 不便な とき、3年に 1本くらい。とちゅうに 駅の 候補が ない 所（海・山）は とおらない
  function rival(K, w, base, M, y) {
    const n = K.nt; if (y < 1893 || y > 1940 && y < 1948 || y > 1970 || y - (w.ry || 1890) < 3 || w.mine.filter(m => m.who && !m.nat).length >= 9) return;
    const land = (a, b) => { for (let i = 1; i < 6; i++) { const x = a.x + (b.x - a.x) * i / 6, z = a.y + (b.y - a.y) * i / 6; if (!K.st.some(s => Math.hypot(s.x - x, s.y - z) < 2.6)) return false; } return true; };
    let top = 0, bi = -1, bj = -1; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = K.tw[i], b = K.tw[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 5 || d > 20 || w.pop[i] < 5 || w.pop[j] < 5) continue;
      const g = Math.max(w.pop[i] / base[i], w.pop[j] / base[j]), sl = M[i * n + j] / (d * 1.2 / 30 * 60 + 26); if (g < 1.06 || sl < 1.35) continue;
      const s = Math.pow(w.pop[i] * w.pop[j], .5) * (sl - 1) * (g - .9); if (s > top && land(a, b)) { top = s; bi = i; bj = j; }
    }
    if (bi < 0) return; w.ry = y; const cen = t => K.st.filter(s => s.t === t).sort((p, q) => Math.hypot(p.x - K.tw[t].x, p.y - K.tw[t].y) - Math.hypot(q.x - K.tw[t].x, q.y - K.tw[t].y))[0], a = cen(bi), b = cen(bj); if (!a || !b) return;
    const d = Math.hypot(a.x - b.x, a.y - b.y); let mid = null, mp = 0; for (let t = 0; t < n; t++) if (t !== bi && t !== bj) { const s = cen(t); if (s && Math.hypot(s.x - a.x, s.y - a.y) + Math.hypot(s.x - b.x, s.y - b.y) < d * 1.12 && Math.min(Math.hypot(s.x - a.x, s.y - a.y), Math.hypot(s.x - b.x, s.y - b.y)) > 2 && w.pop[t] > mp) { mp = w.pop[t]; mid = s; } }
    w.rn = (w.rn || 0) + 1; const m = build(K, w, { y: Math.round((y + 1.5) * 4) / 4, pts: [a, mid, b].filter(Boolean).map(s => ({ s: s.i })), freq: y < 1899 ? .6 : 3 }); m.who = w.rn;
    w.ev.push({ y, t: 'rival', id: m.id, who: m.who });
  }
  // 町から 町への 人の 流れ → プレイヤーの 線路の 1日の 人数（千人）
  function flows(K, w, g, P, y) {
    const n = K.nt, tau = lin(TAU, y) * .8, rate = lin(TRIP, y), load = {}, hist = C(w).hist = new Float32Array(K.edgeLine.length); let tot = 0; const su = {}, isG = u => u >= n && u < n + g.S;   // su＝自分や ほかの 会社の 新しい 線の 駅を 使う 人（千人/日）
    const f = new Float64Array(g.N);
    for (let s = 0; s < n; s++) {
      let z = 0; const q = new Float64Array(n); for (let t = 0; t < n; t++) if (t !== s) { const m = P.M[s * n + t]; q[t] = Math.pow(w.pop[t], 1.05) * Math.exp(-m / tau); z += q[t]; } if (!z) continue;
      const near = z / (z + Math.pow(w.pop[s], 1.05) * .9 + 25), out = w.pop[s] * rate * near / z * 2; f.fill(0); for (let t = 0; t < n; t++) f[t] = q[t] * out;
      const tr = P.trees[s]; for (let i = tr.ord.length - 1; i > 0; i--) { const u = tr.ord[i]; if (!f[u]) continue; const e = tr.pe[u], gt = g.G[e]; if (gt >= 0) load[gt] = (load[gt] || 0) + f[u]; else if (gt < -1) hist[-2 - gt] += f[u]; const v = tr.pn[u]; if (g.mp[u] >= 0 && isG(v)) su[g.mp[u]] = (su[g.mp[u]] || 0) + f[u]; else if (isG(u) && g.mp[v] >= 0) su[g.mp[v]] = (su[g.mp[v]] || 0) + f[u]; f[v] += f[u]; }
    }
    for (const m of w.mine) { m.pax = 0; m.pkm = 0; m.seg = m.km.map(() => 0); }
    for (const k in load) { const m = w.mine[Math.floor(k / 4096)], j = k % 4096; m.seg[j] += load[k]; m.pkm += load[k] * m.km[j]; }
    for (const m of w.mine) { m.pax = Math.max(0, ...m.seg); tot += m.pkm; } w.pkm = tot; w.su = {}; for (const s in su) if (su[s] > .004) w.su[s] = +su[s].toFixed(2);
    // 史実の 路線ごとの 客（買い取る ときの ねだんと もうけ）：[千人km/日, いちばん こむ 区間の 千人/日]
    w.hl = {}; let gi = 0; for (const l of K.lines) { let a = 0, b = 0; for (const e of l.e) { const v = hist[gi++]; a += v * e.km; if (v > b) b = v; } if (a) w.hl[l.i] = [+a.toFixed(1), +b.toFixed(2)]; }
  }
  const kmOpen = (K, w, y) => { const o = w ? liveOpen(w) : histOpen; let s = 0; for (const l of K.lines) l.e.forEach((e, k) => { if (o(l, k, y)) s += e.km; }); return s; };
  const save = w => JSON.stringify(w), restore = s => JSON.parse(s);
  const api = { START, END, load, create, build, edit, remove, step, popAt, kmOpen, histOpen, liveOpen, network, solve, access, save, restore, doomed, _hist: w => C(w).hist, price, lin, geo, PRICE, ROAD, RAIL, WAIT, TRIP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RailEngine = api;
})(typeof self !== 'undefined' ? self : globalThis);
