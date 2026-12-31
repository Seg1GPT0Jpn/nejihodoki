// 同じ ところを 通る 線を、よこに ならべる。長さの 単位は「線路の はば の 半分」（見える 大きさに あわせて のびる）
// 入れるもの＝[{pts, stop, dbl}]。それぞれの 線に lx・ly（点ごとの ずらし）と pf（駅ごとの ホームの 位置）を つける
(function (root) {
  'use strict';
  const CELL = .25, NEAR = .09, PLAT = 1.9, MAX = 30;
  const wide = m => (m.dbl ? 3.8 : 2.2);
  // 向きの きまり：いつも 東むきに 直してから、左右を 決める（反対むきに ひいた 線も 同じ ならびに なる）
  const face = (m, i) => { const Q = m.pts, a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)]; let x = b.x - a.x, y = b.y - a.y; const l = Math.hypot(x, y) || 1; x /= l; y /= l; if (x < -1e-6 || Math.abs(x) <= 1e-6 && y < 0) { x = -x; y = -y; } return [x, y]; };
  function lanes(L) {
    const grid = new Map(), key = (x, y) => Math.floor(x / CELL) * 4096 + Math.floor(y / CELL);
    L.forEach((m, n) => { m._d = m.pts.map((_, i) => face(m, i)); for (let i = 0; i < m.pts.length - 1; i++) { const a = m.pts[i], b = m.pts[i + 1], c = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / CELL)); let was = -1; for (let j = 0; j <= c; j++) { const k = key(a.x + (b.x - a.x) * j / c, a.y + (b.y - a.y) * j / c); if (k === was) continue; was = k; let q = grid.get(k); if (!q) grid.set(k, q = []); q.push([n, i]); } } });
    // その 点を いっしょに 通る 線の 番号
    const mates = (n, i) => { const p = L[n].pts[i], d = L[n]._d[i], S = new Set([n]); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [o, j] of grid.get(key(p.x + a * CELL, p.y + b * CELL)) || []) { if (S.has(o)) continue; const u = L[o].pts[j], v = L[o].pts[j + 1], x = v.x - u.x, y = v.y - u.y, l2 = x * x + y * y; if (!l2 || Math.abs(x * d[0] + y * d[1]) < .9 * Math.sqrt(l2)) continue; const f = Math.max(0, Math.min(1, ((p.x - u.x) * x + (p.y - u.y) * y) / l2)); if (Math.hypot(u.x + x * f - p.x, u.y + y * f - p.y) < NEAR) S.add(o); } return [...S].sort((a, b) => a - b); };
    const stops = (o, p) => L[o].stop.some(i => { const q = L[o].pts[i]; return Math.hypot(q.x - p.x, q.y - p.y) < .12; });
    const place = (S, n, W) => { let t = 0, me = 0; S.forEach((o, i) => { if (o === n) me = t + wide(L[o]) / 2; t += W[i]; }); const k = Math.min(1, MAX / t); return (me - t / 2) * k; };
    L.forEach((m, n) => {
      const N = m.pts.length, s = new Float64Array(N), raw = new Float64Array(N); for (let i = 1; i < N; i++) s[i] = s[i - 1] + Math.hypot(m.pts[i].x - m.pts[i - 1].x, m.pts[i].y - m.pts[i - 1].y);
      for (let i = 0; i < N; i++) { const S = mates(n, i); raw[i] = S.length > 1 ? place(S, n, S.map(o => wide(L[o]))) : 0; }
      const soft = (v, r) => { const o = new Float64Array(N); let a = 0; for (let i = 0; i < N; i++) { while (s[i] - s[a] > r) a++; let t = 0, w = 0; for (let j = a; j < N && s[j] - s[i] <= r; j++) { const q = r * 1.01 - Math.abs(s[j] - s[i]); t += v[j] * q; w += q; } o[i] = w ? t / w : v[i]; } return o; };
      const mid = soft(raw, .45), pf = m.stop.map(i => { const S = mates(n, i), W = S.map(o => wide(L[o]) + (stops(o, m.pts[i]) ? PLAT : 0)), off = S.length > 1 ? place(S, n, W) : 0; return { i, off, n: S.length, d: m._d[i] }; });
      const out = new Float64Array(N); let k = 0; for (let i = 0; i < N; i++) { while (k < pf.length - 1 && Math.abs(s[pf[k + 1].i] - s[i]) < Math.abs(s[pf[k].i] - s[i])) k++; const d = pf.length ? Math.abs(s[pf[k].i] - s[i]) : 9, u = Math.max(0, Math.min(1, (.6 - d) / .44)), w = u * u * (3 - 2 * u); out[i] = mid[i] + (pf.length ? (pf[k].off - mid[i]) * w : 0); }
      m.lx = new Float32Array(N); m.ly = new Float32Array(N); for (let i = 0; i < N; i++) { const d = m._d[i]; m.lx[i] = -d[1] * out[i]; m.ly[i] = d[0] * out[i]; }
      m.pf = pf; m.wd = wide(m);
    });
    for (const m of L) delete m._d; return L;
  }
  // 駅に ホームを ならべる。R＝[{x, y, a（向き）, go(ずらす 長さ)→{x,y,a}}]。w＝線路の はばの 半分。かさなる ものは 線に そって ずらし、それでも だめなら おかない
  // T＝[{r, x, y}]（通る 線路の 点）が あれば、ほかの 線路に なるべく のらない 所を えらぶ
  const over = (T, q, w, lx, ly) => { let n = 0; const c = Math.cos(q.a), s = Math.sin(q.a); for (const t of T) { if (t.r === q.r) continue; const x = t.x - q.x, y = t.y - q.y; if (Math.abs(x * c + y * s) < lx * w && Math.abs(y * c - x * s) < ly * w) n++; } return n; };
  function yard(R, w, cap, T) {
    const P = [], hit = q => P.some(p => { const x = q.x - p.x, y = q.y - p.y, c = Math.cos(p.a), s = Math.sin(p.a), t = Math.abs(Math.cos(q.a - p.a)), u = Math.abs(x * c + y * s), v = Math.abs(y * c - x * s); return t > .9 ? u < 13 * w && v < 1.75 * w : Math.hypot(x, y) < 9.5 * w; });
    for (const r of R) { if (P.length >= cap) break; let best = null, bn = 1e9; for (const d of [0, 13.5, -13.5, 27, -27]) { const q = r.go(d * w); if (!q || hit(q)) continue; q.r = r; q.d = d; const n = T ? over(T, q, w, 7, 1.7) : 0; if (n < bn) { bn = n; best = q; } if (!n) break; } if (best) P.push(best); }
    return P;
  }
  const api = { lanes, yard, over, wide, PLAT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RailLanes = api;
})(typeof self !== 'undefined' ? self : this);
