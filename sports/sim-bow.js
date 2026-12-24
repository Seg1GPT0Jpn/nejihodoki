// ぽかぽか島スポーツ：アーチェリーの 中身（pure）。4つの場で 3本ずつ、12本。矢は 重さで 落ち、風で 流される。window.SportsBow / node は require
// 座標：x 右、y 上、z 奥（m）。矢は (0, 1.5, 0) から。同じ種・同じ入力なら 毎回 同じ。
(function (root) {
  'use strict';
  const C = (typeof require === 'function' && typeof module === 'object') ? require('./core.js') : root.SportsCore; const { rng, hash32, clamp } = C;
  const G = 9.8, V0 = 62, EYE = 1.5, DT = 1 / 120, FULL = 0.85;
  // 場：d 的までの 距離、y 的の 中心の 高さ、x 横、R 的の 半径、mv [横のゆれ幅, 1往復の秒, 縦のゆれ幅]、w 風の強さ、wall じゃまな板 [z, x, 下, 上, 半幅, ゆれ幅, 秒]、fruit かくしもの [種類, x, y, z, 半径]
  const STAGES = [
    [ { ja: 'はまべの草原', en: 'Beach Meadow', d: 18, x: 0, y: 1.5, R: 0.95, w: 0, fruit: ['coco', 5.1, 4.55, 24, 0.42] }, { ja: 'さんばしの先', en: 'Pier End', d: 28, x: 0, y: 1.7, R: 1.0, w: 1.2, fruit: ['buoy', -6.4, -0.35, 34, 0.5] },
      { ja: '花の丘', en: 'Flower Hill', d: 38, x: 2, y: 5.2, R: 1.15, w: 2, fruit: ['bird', -4.5, 7.2, 40, 0.5] }, { ja: '沖のいかだ', en: 'Far Raft', d: 48, x: 0, y: 1.7, R: 1.3, w: 3, fruit: ['balloon', 6.5, 9.5, 52, 0.75] } ],
    [ { ja: 'はまべの草原', en: 'Beach Meadow', d: 24, x: 0, y: 1.5, R: 0.85, w: 2, mv: [1.6, 5, 0], fruit: ['coco', 5.1, 4.55, 24, 0.36] }, { ja: 'さんばしの先', en: 'Pier End', d: 36, x: 0, y: 1.7, R: 0.95, w: 3, mv: [2.4, 6, 0], fruit: ['buoy', -6.4, -0.35, 40, 0.44] },
      { ja: '花の丘', en: 'Flower Hill', d: 46, x: 2, y: 5.6, R: 1.05, w: 3.5, mv: [0, 5, 1.2], fruit: ['bird', -5.5, 7.6, 48, 0.45] }, { ja: '沖のいかだ', en: 'Far Raft', d: 60, x: 0, y: 1.9, R: 1.25, w: 4.5, mv: [3, 7, 0.35], fruit: ['balloon', 8, 11, 62, 0.7] } ],
    [ { ja: 'はまべの草原', en: 'Beach Meadow', d: 32, x: 0, y: 1.6, R: 0.85, w: 3, mv: [2, 4.5, 0], wall: [18, 0, 0, 2.6, 0.55, 2.4, 6], fruit: ['coco', 5.1, 4.55, 24, 0.3] }, { ja: 'さんばしの先', en: 'Pier End', d: 46, x: 0, y: 3.4, R: 0.95, w: 4.5, mv: [3, 5.5, 0], wall: [30, -1.2, 0, 4.2, 0.7, 0, 1], fruit: ['buoy', -7, -0.35, 46, 0.38] },
      { ja: '花の丘', en: 'Flower Hill', d: 58, x: 2, y: 7.4, R: 1.1, w: 5, mv: [0, 4, 2], wall: [34, 1, 2, 5.4, 0.8, 2.2, 5], fruit: ['bird', -7, 9, 58, 0.42] }, { ja: '沖のいかだ', en: 'Far Raft', d: 74, x: 0, y: 5.5, R: 1.35, w: 6, mv: [4, 7, 1], wall: [44, 0, 0, 5, 0.9, 3.5, 7], fruit: ['balloon', 10, 13, 74, 0.66] } ],
  ];
  const gust = (a, z, D) => { const u = clamp(z / D, 0, 1) * 2; return u < 1 ? a[0] + (a[1] - a[0]) * u : a[1] + (a[2] - a[1]) * (u - 1); };
  const B = {
    N: 12, V0, EYE, FULL, STAGES,
    newRun(diff, seed, opts) { const variant = opts && (opts.variant === 'moving' || opts.variant === 'rounds') ? opts.variant : null; diff = clamp(diff | 0, 0, 2); const r = rng(hash32('bow:' + seed)), wind = []; for (let i = 0; i < 12; i++) { const W = STAGES[diff][Math.floor(i / 3)].w, s = r() < 0.5 ? -1 : 1, a = W * (0.35 + 0.65 * r()) * s; wind.push([0, 1, 2].map(k => Math.round((diff === 0 ? a : a * (0.6 + 0.6 * r()) * (diff === 2 && k === 1 && r() < 0.4 ? -0.7 : 1)) * 10) / 10)); }
      return { kind: 'archery', diff, seed, variant, n: 12, i: 0, wind, ph: [r() * 6.28, r() * 6.28, r() * 6.28], shots: [], total: 0, found: [0, 0, 0, 0], done: false }; },
    stageOf: run => Math.min(3, Math.floor(run.i / 3)), cfg: (run, s) => STAGES[run.diff][s == null ? B.stageOf(run) : s],
    // あそび方：'moving' = どの場の 的も うごく、'rounds' = 照準なし（点は 1.25倍）
    final: run => run.variant === 'rounds' ? Math.round(run.total * 1.25) : run.total,
    // 的の中心（時計 tc 秒）
    target(run, s, tc) { if (s == null) s = B.stageOf(run); const c = B.cfg(run, s), m = c.mv || (run.variant === 'moving' ? [1.3 + s * 0.4, 5, 0] : null), a = m ? Math.sin(tc / m[1] * 6.2832 + run.ph[0]) : 0; return [c.x + (m ? m[0] * a : 0), c.y + (m ? m[2] * Math.sin(tc / m[1] * 6.2832 + run.ph[1]) : 0), c.d]; },
    wallX(run, s, tc) { const q = B.cfg(run, s).wall; return q ? q[1] + q[5] * Math.sin(tc / q[6] * 6.2832 + run.ph[2]) : 0; },
    // 手の ゆれ（ラジアン）：引きはじめは 小さく、4秒をこえると 大きくなる
    sway(run, t) { const k = [0.0024, 0.0034, 0.0042][run.diff] * (1 + Math.max(0, t - 4) * 0.9); return [k * (Math.sin(t * 1.9 + run.ph[0]) + 0.5 * Math.sin(t * 3.7 + run.ph[1])), k * (Math.sin(t * 1.5 + run.ph[2]) + 0.5 * Math.sin(t * 3.1))]; },
    power: hold => { const u = clamp(hold / FULL, 0, 1); return 0.45 + 0.55 * u * (2 - u); },
    // 矢が どこを とぶか。yaw 右が正、pitch 上が正（ラジアン）
    fly(run, yaw, pitch, pw, tc, s) {
      s = s == null ? B.stageOf(run) : s; const c = B.cfg(run, s), wd = run.wind[Math.min(run.i, 11)], v = V0 * pw; let x = 0, y = EYE, z = 0, vx = Math.sin(yaw) * Math.cos(pitch) * v, vy = Math.sin(pitch) * v, vz = Math.cos(yaw) * Math.cos(pitch) * v, t = 0; const path = [[x, y, z]], F = c.fruit, W = c.wall, end = (hit, o) => Object.assign({ hit, path, t, x, y, z }, o || {});
      for (let k = 0; k < 720; k++) {
        const z0 = z, x0 = x, y0 = y; vx += gust(wd, z, c.d) * 1.15 * DT; vy -= G * DT; x += vx * DT; y += vy * DT; z += vz * DT; t += DT; path.push([x, y, z]);
        if (F && !run.found[s]) { const dx = x - F[1], dy = y - F[2], dz = z - F[3]; if (Math.abs(dz) < 0.6 && dx * dx + dy * dy < F[4] * F[4]) return end('fruit'); }
        if (W && z0 < W[0] && z >= W[0]) { const X = B.wallX(run, s, tc + t); if (Math.abs(x - X) < W[4] && y > W[2] && y < W[3]) return end('wall', { rx: x - X }); }
        if (z0 < c.d && z >= c.d) { const f = (c.d - z0) / (z - z0), T = B.target(run, s, tc + t), dx = x0 + (x - x0) * f - T[0], dy = y0 + (y - y0) * f - T[1], q = Math.hypot(dx, dy); if (q < c.R) { x = x0 + (x - x0) * f; y = y0 + (y - y0) * f; z = c.d; path[path.length - 1] = [x, y, z]; return end('target', { dx, dy, ring: 10 - Math.floor(q / (c.R / 10)), x10: q < c.R / 20 }); } }
        if (y < (z > 14 && s % 2 ? -0.95 : 0)) return end(s % 2 && z > 14 ? 'sea' : 'ground'); if (z > c.d + 40) break;
      }
      return end('away');
    },
    shoot(run, yaw, pitch, hold, tc) { if (run.done) return null; const s = B.stageOf(run), r = B.fly(run, yaw, pitch, B.power(hold), tc, s); r.stage = s; r.tc = tc; r.score = r.hit === 'target' ? r.ring : r.hit === 'fruit' ? 10 : 0; if (r.hit === 'fruit') run.found[s] = 1; run.shots.push({ stage: s, hit: r.hit, dx: r.dx, dy: r.dy, ring: r.ring || 0, x10: !!r.x10, score: r.score }); run.total += r.score; run.i++; if (run.i >= 12) run.done = true; return r; },
    // 手本の ねらい（テストと CPU）：的の まんなかに あたる 向きを さがす。wait 秒あとに はなす
    solve(run, tc, goal) { let yaw = 0, pitch = 0; const c = B.cfg(run); for (let k = 0; k < 14; k++) { const f = B.fly(Object.assign({}, run, { found: [1, 1, 1, 1] }), yaw, pitch, 1, tc), P = f.path; let j = P.findIndex(p => p[2] >= (goal ? goal[2] : c.d)); if (j < 0) j = P.length - 1; const p = P[j], T = goal || B.target(run, null, tc + j * DT); yaw += Math.atan2(T[0] - p[0], Math.max(1, p[2])) * 0.95; pitch += Math.atan2(T[1] - p[1] + (p[2] < (goal ? goal[2] : c.d) - 1 ? 2 : 0), Math.max(1, p[2])) * 0.95; } return { yaw, pitch }; },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = B; else root.SportsBow = B;
})(typeof window !== 'undefined' ? window : this);
