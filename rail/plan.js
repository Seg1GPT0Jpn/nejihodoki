// もうひとつの首都圏：地形と 測量（画面に さわらない）。window.RailPlan
//   terrain＝標高・海岸（年で 変わる）・川。route＝2点の あいだの 通りやすい 道すじ。survey＝線路の たて断面（橋・トンネル・切通し）と 費用。
//   たて断面：地面 h の 上の 包絡線 U と 下の 包絡線 L は どちらも「かならず こう配 g 以下」。その 混ぜあわせも g 以下なので、いちばん 安い 混ぜ方を えらぶ。
(function (root) {
  'use strict';
  const GND = 0, FILL = 1, CUT = 2, BRIDGE = 3, VIA = 4, TUN = 5, SEA = 6;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // t＝terrain.png の RGBA（800×668）、w＝water.png の RGBA（1600×1336）
  function terrain(t, w, km) {
    const W = 800, H = 668, N = W * H, h = new Float32Array(N), town = new Uint8Array(N), rec = new Uint8Array(N), KX = km[0] / W, KY = km[1] / H;
    for (let i = 0; i < N; i++) { const r = t[i * 4] / 255; h[i] = r * r * 1750; rec[i] = t[i * 4 + 1] > 127 ? 1 : 0; town[i] = t[i * 4 + 2]; }
    const q = h.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (q[i] < 25) continue; let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += q[i + b * W + a] * (a && b ? 1 : a || b ? 2 : 4); h[i] = s / 16; }
    // 埋め立ての 年：昔の 岸に 近い ほど 早い（1905〜1975）
    const d = new Float32Array(N).fill(1e9); for (let i = 0; i < N; i++) if (q[i] > 0 && !rec[i]) d[i] = 0;
    const rel = (i, j, c) => { if (d[j] + c < d[i]) d[i] = d[j] + c; };
    for (let y = 1; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; rel(i, i - 1, 1); rel(i, i - W, 1); rel(i, i - W - 1, 1.41); rel(i, i - W + 1, 1.41); }
    for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; rel(i, i + 1, 1); rel(i, i + W, 1); rel(i, i + W + 1, 1.41); rel(i, i + W - 1, 1.41); }
    const land = new Float32Array(N); for (let i = 0; i < N; i++) land[i] = q[i] <= 0 && !rec[i] ? 0 : rec[i] ? 1905 + 70 * Math.min(1, d[i] / 30) : 1;   // 0＝海、1＝昔から 陸、ほか＝陸に なる 年
    const at = (x, y) => clamp(Math.floor(y / KY), 0, H - 1) * W + clamp(Math.floor(x / KX), 0, W - 1);
    const T = { W, H, KX, KY, km, h, land, town, shore: d, W2: 1600, H2: 1336, wat: w };
    T.elev = (x, y) => { const u = clamp(x / KX - .5, 0, W - 1.001), v = clamp(y / KY - .5, 0, H - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * W + i; const p = h[k + 1], q = h[k + W]; return a + b < 1 ? h[k] + a * (p - h[k]) + b * (q - h[k]) : h[k + W + 1] + (1 - a) * (q - h[k + W + 1]) + (1 - b) * (p - h[k + W + 1]); };   // 3Dの 地面と おなじ 三角形
    T.sea = (x, y, yr) => { const l = land[at(x, y)]; return l === 0 || l > yr; };
    T.shoreKm = (x, y) => d[at(x, y)] * KX;
    T.river = (x, y, yr) => { const k = (clamp(Math.floor(y / km[1] * 1336), 0, 1335) * 1600 + clamp(Math.floor(x / km[0] * 1600), 0, 1599)) * 4; return w[k] > 105 && (!w[k + 1] || w[k + 1] + 1800 <= yr); };
    T.townAt = (x, y) => town[at(x, y)] - 1;
    return T;
  }

  // ---- 道すじ：升目の A*。山は まわりこみ、海と 川は なるべく 短く
  function route(T, a, b, yr, g) {
    const len = Math.hypot(a.x - b.x, a.y - b.y), st = len < 9 ? 1 : len < 30 ? 2 : 3, W = Math.floor(T.W / st), H = Math.floor(T.H / st), cx = T.KX * st, cy = T.KY * st, m = Math.max(3, len * .35);
    const x0 = clamp(Math.floor((Math.min(a.x, b.x) - m) / cx), 0, W - 1), x1 = clamp(Math.floor((Math.max(a.x, b.x) + m) / cx), 0, W - 1), y0 = clamp(Math.floor((Math.min(a.y, b.y) - m) / cy), 0, H - 1), y1 = clamp(Math.floor((Math.max(a.y, b.y) + m) / cy), 0, H - 1), w = x1 - x0 + 1, h = y1 - y0 + 1, n = w * h;
    const el = new Float32Array(n), wt = new Uint8Array(n), D = new Float32Array(n).fill(1e9), P = new Int32Array(n).fill(-1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (x0 + i + .5) * cx, y = (y0 + j + .5) * cy; el[j * w + i] = T.elev(x, y); wt[j * w + i] = T.sea(x, y, yr) ? 2 : T.river(x, y, yr) ? 1 : 0; }
    const id = p => clamp(Math.floor(p.y / cy) - y0, 0, h - 1) * w + clamp(Math.floor(p.x / cx) - x0, 0, w - 1), s = id(a), t = id(b), hk = [], hv = [];
    const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
    const pop = () => { const r = hv[0], k = hk.pop(), v = hv.pop(), z = hk.length; if (z) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= z) break; if (c + 1 < z && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return r; };
    const tx = t % w, ty = Math.floor(t / w), hh = v => Math.hypot((v % w - tx) * cx, (Math.floor(v / w) - ty) * cy), done = new Uint8Array(n), M = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
    D[s] = 0; push(hh(s), s);
    while (hk.length) {
      const u = pop(); if (done[u]) continue; done[u] = 1; if (u === t) break; const ux = u % w, uy = Math.floor(u / w);
      for (const [dx, dy] of M) {
        const x = ux + dx, y = uy + dy; if (x < 0 || y < 0 || x >= w || y >= h) continue; const v = y * w + x; if (done[v]) continue;
        const l = Math.hypot(dx * cx, dy * cy), sl = Math.abs(el[v] - el[u]) / (l * 1000), over = Math.max(0, sl - g / 1000) * 1000;
        const c = D[u] + l * (1 + Math.min(9, over * .16) + sl * 6 + (wt[v] === 2 ? 11 : wt[v] === 1 ? 5 : 0)); if (c < D[v]) { D[v] = c; P[v] = u; push(c + hh(v), v); }
      }
    }
    const R = []; for (let v = t; v >= 0; v = P[v]) R.push({ x: (x0 + v % w + .5) * cx, y: (y0 + Math.floor(v / w) + .5) * cy }); R.reverse(); R[0] = { x: a.x, y: a.y }; if (R.length < 2) R.push(0); R[R.length - 1] = { x: b.x, y: b.y }; return R;
  }
  // 折れ線を 等間隔に して なめらかに（両はしは 動かさない）
  function smooth(R, step, rounds) {
    let L = 0; for (let i = 1; i < R.length; i++) L += Math.hypot(R[i].x - R[i - 1].x, R[i].y - R[i - 1].y);
    const n = Math.max(2, Math.round(L / step)), o = []; let k = 1, acc = 0, sl = Math.hypot(R[1].x - R[0].x, R[1].y - R[0].y);
    for (let i = 0; i <= n; i++) { const s = L * i / n; while (k < R.length - 1 && acc + sl < s) { acc += sl; k++; sl = Math.hypot(R[k].x - R[k - 1].x, R[k].y - R[k - 1].y); } const u = sl ? clamp((s - acc) / sl, 0, 1) : 0; o.push({ x: R[k - 1].x + (R[k].x - R[k - 1].x) * u, y: R[k - 1].y + (R[k].y - R[k - 1].y) * u }); }
    for (let r = 0; r < rounds; r++) { const q = o.map(p => ({ x: p.x, y: p.y })); for (let i = 1; i < n; i++) { const m = Math.min(i, n - i, 5); let x = 0, y = 0; for (let j = -m; j <= m; j++) { x += q[i + j].x; y += q[i + j].y; } o[i].x = x / (2 * m + 1); o[i].y = y / (2 * m + 1); } }
    return o;
  }
  // たて断面と 費用（千円。その 年の ねだん）。o:{ year, g:こう配‰, dbl, price, dens(x,y)＝人/km² }
  function survey(T, P, o) {
    const n = P.length, h = new Float32Array(n), s = new Float32Array(n), wat = new Uint8Array(n), g = o.g || 25, yr = o.year;
    for (let i = 0; i < n; i++) { const p = P[i]; if (i) s[i] = s[i - 1] + Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y); const sea = T.sea(p.x, p.y, yr); wat[i] = sea ? 2 : T.river(p.x, p.y, yr) ? 1 : 0; h[i] = sea ? 0 : T.elev(p.x, p.y); }
    const env = (a, sg) => { const r = Float32Array.from(a); for (let i = 1; i < n; i++) { const v = r[i - 1] - sg * g * (s[i] - s[i - 1]); if (sg > 0 ? v > r[i] : v < r[i]) r[i] = v; } for (let i = n - 2; i >= 0; i--) { const v = r[i + 1] - sg * g * (s[i + 1] - s[i]); if (sg > 0 ? v > r[i] : v < r[i]) r[i] = v; } return r; };
    const U = env(h, 1), L = env(h, -1), C = env(h.map((v, i) => (wat[i] === 1 ? v + 5 : wat[i] === 2 ? 2.5 : -1e4)), 1), S = s[n - 1]; let best = null;
    for (let k = 0; k <= 8; k++) {
      const z = new Float32Array(n), kd = new Uint8Array(n), f = k / 8; let c = 0; const m = [0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i < n; i++) z[i] = clamp(Math.max(L[i] + (U[i] - L[i]) * f, C[i]), Math.max(h[0] - g * s[i], h[n - 1] - g * (S - s[i])), Math.min(h[0] + g * s[i], h[n - 1] + g * (S - s[i])));
      for (let i = 0; i < n; i++) { const d = z[i] - h[i]; kd[i] = wat[i] === 1 ? BRIDGE : wat[i] === 2 ? SEA : d > 9 ? VIA : d > 1 ? FILL : d < -16 ? TUN : d < -1 ? CUT : GND; }
      for (let i = 0; i < n;) { let j = i; while (j < n && kd[j] === kd[i]) j++; if (kd[i] === TUN && s[Math.min(j, n - 1)] - s[i] < .14) for (let q = i; q < j; q++) kd[q] = CUT; i = j; }
      for (let i = 1; i < n; i++) { const l = s[i] - s[i - 1], d = Math.abs(z[i] - h[i]), e = kd[i]; m[e] += l; c += l * (75 + (e === FILL || e === CUT ? d * 9 : e === BRIDGE ? 620 : e === VIA ? 380 + d * 9 : e === TUN ? 780 : e === SEA ? 260 : 0) + (e === TUN || e === BRIDGE || e === SEA || !o.dens ? 0 : o.dens(P[i].x, P[i].y) * .02)); }
      if (!best || c < best.c) best = { c, z, kd, m };
    }
    let mg = 0, minR = 99, sea = 0, seaMax = 0;
    for (let i = 1; i < n; i++) { mg = Math.max(mg, Math.abs(best.z[i] - best.z[i - 1]) / Math.max(.001, s[i] - s[i - 1])); sea = wat[i] === 2 ? sea + s[i] - s[i - 1] : 0; seaMax = Math.max(seaMax, sea); }
    for (let i = 4; i < n - 4; i++) { const a = P[i - 4], b = P[i], c = P[i + 4], A = Math.hypot(b.x - a.x, b.y - a.y), B = Math.hypot(c.x - b.x, c.y - b.y), E = Math.hypot(c.x - a.x, c.y - a.y), ar = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)); if (ar > 1e-7) minR = Math.min(minR, A * B * E / (2 * ar)); }
    const early = o.basha ? .2 : o.own ? clamp(1 + (1888 - yr) / 16, 1, 1.7) * .92 : clamp(1 + (1888 - yr) / 10, 1, 2.6), cost = best.c * (o.price || 1) * early * (o.dbl ? 1.65 : 1), hard = best.m[TUN] * 5 + best.m[BRIDGE] * 6 + best.m[VIA] * 2 + best.m[SEA] * 3;
    return { pts: P, s, h, z: best.z, kind: best.kd, m: best.m, km: S, cost, grade: mg, minR, months: Math.round((3 + S * .55 + hard * 1.4) * (o.basha ? .55 : 1)), bad: seaMax > 4 ? 'sea' : best.m[TUN] > 0 && o.basha ? 'basha' : best.m[TUN] > 0 && yr < 1884 && longest(best.kd, s, TUN) > 1.4 ? 'tunnel' : minR < .12 ? 'curve' : S < .4 ? 'short' : '' };
  }
  const longest = (kd, s, k) => { let b = 0, a = -1; for (let i = 0; i < kd.length; i++) if (kd[i] === k) { if (a < 0) a = i; b = Math.max(b, s[i] - s[a]); } else a = -1; return b; };
  // 通る 点の ならび → 1本の 線路（区間ごとに 道すじを さがして、つないで、なめらかに する）
  function line(T, Q, o) {
    // 直した 線：on＝今ある 線路の 上に 足した 駅（道すじを 変えない）、w＝なくした 駅の あと（通る 所だけ のこす）、ry＝その 区間を 敷いた 年
    const A = []; Q.forEach((q, i) => { for (const p of (i && q.w) || []) A.push({ x: p[0], y: p[1], ry: p[2] || q.ry }); if (!q.on || !i || i === Q.length - 1) A.push(q); });
    const R = []; for (let i = 1; i < A.length; i++) { const r = route(T, A[i - 1], A[i], A[i].ry || o.ry || o.year, o.g || 25); if (i > 1) r.shift(); R.push(...r); }
    const P = smooth(R, .05, 3), v = survey(T, P, o); v.stop = Q.map(q => { let b = 0, bd = 1e9; P.forEach((p, i) => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; b = i; } }); return b; }); return v;
  }
  const api = { terrain, route, smooth, survey, line, GND, FILL, CUT, BRIDGE, VIA, TUN, SEA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RailPlan = api;
})(typeof self !== 'undefined' ? self : globalThis);
