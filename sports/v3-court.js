// ぽかぽか島スポーツ：ボウリング・バスケシュート・卓球・テニスの 会場（立体）。
// きまり・入力・得点は venues1.js / venues3.js（まえの 会場）と sim1.js / sim2.js の まま。ここは それを 立体で 見せる
(function (root) {
  'use strict';
  const V = root.SportsVenues = root.SportsVenues || {}, T = root.SportsStage, A = root.SportsArt, S1 = root.SportsSim1; if (!T || !A || !V.bowling || !V.pingpong) return;
  const { clamp, lerp, hex, mat, yawM, add, sub, mulS, nrm, len } = T, { text, rr, circ } = A, TAU = Math.PI * 2, W1 = [1, 1, 1], AV = c => (c && typeof c === 'object' ? c : { k: (c | 0) % 4, c: (c | 0) % 8, h: 0, f: 0 });
  const unit = (w, h) => clamp(Math.min(w, h) / 24, 12, 24);
  // 体の 座標に なおす（足もと p、向き yaw、大きさ s）
  const loc = (p, yaw, s, P) => { const d = sub(P, p), c = Math.cos(yaw), n = Math.sin(yaw); return [(d[0] * c - d[2] * n) / s, d[1] / s, (d[0] * n + d[2] * c) / s]; };
  const popsOn = (g, pops, w, h, y) => { const u = unit(w, h); for (const p of pops) { if (p.t < 0) continue; const k = Math.min(1, p.t / 0.1), z = Math.min(u * 2.5, w / Math.max(4, p.txt.length * 1.05)); g.globalAlpha = p.t > 0.9 ? Math.max(0, 1 - (p.t - 0.9) / 0.4) : 1; text(g, p.txt, w / 2, h * y - p.t * 14, z * (1.6 - 0.6 * k), { color: p.col }); g.globalAlpha = 1; } };
  const plate = (g, x, y, W, H, a) => { rr(g, x, y, W, H, H / 2); g.fillStyle = 'rgba(12,32,52,' + (a || 0.55) + ')'; g.fill(); };
  // 見ている なかま：うれしい ときは とびはねる
  const fan = (st, kt, i, p, yaw, joy) => { const j = joy > 0, b = j ? Math.abs(Math.sin(kt * 7 + i * 1.7)) * 0.22 : 0; st.athlete({ av: { k: i % 4, c: (i * 3 + 1) % 8, h: (i * 2 + 1) % 6, f: 0 }, p: [p[0], p[1] + b, p[2]], sy: p[1], yaw, s: 1.05, hL: [0.34, j ? 1.3 + Math.sin(kt * 9 + i) * 0.1 : 0.52, 0.12], hR: [-0.34, j ? 1.3 + Math.cos(kt * 8 + i) * 0.1 : 0.52, 0.12], mouth: j ? 1 : 0, bob: Math.max(0, Math.sin(kt * 4 + i)) * 0.02 }); };
  const rnd = s => () => { s = (s * 73 + 41) % 997; return s / 997; };
  const trees = (pr, n, x0, x1, z0, z1, sd) => { const r = rnd(sd); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; pr.push([i % 3 === 2 ? 'bush' : 'palm', s * (x0 + r() * (x1 - x0)), 0, z0 + r() * (z1 - z0), r() * 6, 0.85 + r() * 0.5]); } for (let i = 0; i < 6; i++) pr.push(['cloud', -80 + i * 32 + r() * 12, 20 + r() * 16, -110 - r() * 30, r(), 3 + r() * 2]); return pr; };

  // ---------- 形 ----------
  const pin = (b, x, y, z, k) => { const q = v => v * k; T.w(b, T.MT.gloss, () => { b.lathe(x, y, z, [[q(0.028), 0], [q(0.05), q(0.05)], [q(0.061), q(0.12)], [q(0.045), q(0.2)], [q(0.025), q(0.265)], [q(0.032), q(0.32)], [q(0.028), q(0.36)], [0, q(0.382)]], hex('#fffaf0'), 14); for (const u of [0.238, 0.262]) b.lathe(x, y, z, [[q(0.0365 - (u - 0.238) * 0.3), q(u)], [q(0.034 - (u - 0.238) * 0.3), q(u + 0.012)]], hex('#e5484d'), 14); }); };
  const MESH = {
    kpin: b => pin(b, 0, 0, 0, 1),
    kball: b => T.w(b, T.MT.gloss, () => { b.ell(0, 0, 0, 1, 1, 1, W1, 14, 22); for (const [x, y] of [[-0.16, 0.2], [0.16, 0.2], [0, -0.1]]) b.ell(x, 0.96 + y * 0.02, y, 0.09, 0.06, 0.09, hex('#101526'), 5, 8); b.lathe(0, 0, 0, [[1.005, -0.09], [1.012, 0], [1.005, 0.09]], [1.5, 1.35, 0.7], 26); }),
    // レーン 5本ぶん（となりの レーンの ピンも）・ミゾ・あし場・おくの かざり
    klane: b => {
      const L = 19.6; for (let k = -2; k <= 2; k++) { const x = k * 2.05; T.w(b, [0.75, 0, 0.12, 2], () => { for (let i = 0; i < 7; i++) b.box(x + (i - 3) * 0.15, -0.05, -L / 2 + 0.2, 0.149, 0.1, L, hex(['#f0cf96', '#e9c388', '#f3d6a2'][(i + k + 9) % 3]), 0.004); });
        T.w(b, T.MT.paint, () => { for (const s of [-1, 1]) { b.box(x + s * 0.64, -0.13, -L / 2 + 0.2, 0.22, 0.05, L, hex('#28324f'), 0); b.box(x + s * 0.79, -0.02, -L / 2 + 0.2, 0.1, 0.16, L, hex(k ? '#4b5f9a' : '#ff8a5e'), 0.02); } });
        T.w(b, T.MT.paint, () => { for (let q = -2; q <= 2; q++) { const z = -4.6 - Math.abs(2 - Math.abs(q)) * 0.42; b.tri([x + q * 0.2 - 0.05, 0.004, z + 0.2], [x + q * 0.2 + 0.05, 0.004, z + 0.2], [x + q * 0.2, 0.004, z - 0.2], hex('#a8552e')); } b.box(x, 0.002, 0.16, 1.05, 0.004, 0.05, hex('#26345a'), 0); });
        if (k) for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) pin(b, x + (c - r / 2) * 0.3048, 0, -18.29 - r * 0.264, 1); }
      T.w(b, T.MT.paint, () => b.box(0, -0.22, -9.4, 11.4, 0.1, 21, hex('#1c2646'), 0)); T.w(b, [0.6, 0, 0.12, 2], () => b.box(0, -0.06, 3.2, 14, 0.1, 6, hex('#c98f55'), 0.02));
      // ピンの 上の かべ：朝日と 波の 絵
      T.w(b, T.MT.paint, () => { b.box(0, 2.05, -18.0, 13.4, 2.5, 0.3, hex('#2d4fa0'), 0.05); b.box(0, 0.86, -17.95, 13.4, 0.16, 0.36, hex('#ffd24d'), 0.03); for (let i = 0; i < 5; i++) b.ell(-5.2 + i * 2.6, 1.0, -17.84, 1.3, 0.42 + (i % 2) * 0.12, 0.05, hex('#49b8e8'), 5, 18); b.box(0, 0.9, -20.4, 11.4, 3.4, 0.2, hex('#1c3a78'), 0); for (const s of [-1, 1]) { b.box(s * 5.6, 0.25, -9, 0.3, 0.7, 25, hex('#ff8a5e'), 0.05); for (let i = 0; i < 5; i++) b.cone(s * 5.6, 0.5, -0.6 - i * 4.2, 0.13, 3.2, hex('#fff3dc'), 12, 0.11); } b.box(0, 3.72, -9.2, 11.8, 0.1, 18.6, hex('#fff3dc'), 0.03); });
      b.mt = [0.1, 0, 0.8, 0]; b.ell(0, 2.25, -17.83, 0.62, 0.62, 0.06, [2.1, 1.3, 0.5], 6, 26); for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; b.tube([[Math.cos(a) * 0.8, 2.25 + Math.sin(a) * 0.8, -17.82, 0.04], [Math.cos(a) * 1.12, 2.25 + Math.sin(a) * 1.12, -17.82, 0.02]], [2.1, 1.5, 0.6], 6); }
      for (let i = 0; i < 6; i++) b.box(0, 3.64, -1 - i * 3.1, 10, 0.05, 0.3, [1.9, 1.6, 1.15], 0.02);
      // ボールの 台と いす
      T.w(b, T.MT.paint, () => { b.box(1.55, 0.3, 2.1, 0.55, 0.6, 1.8, hex('#3a4f92'), 0.12); b.box(1.55, 0.64, 2.1, 0.42, 0.08, 1.7, hex('#ffd24d'), 0.03); });
      T.w(b, T.MT.gloss, () => ['#e5484d', '#2fb67c', '#ffb21d', '#7c5cff'].forEach((c, i) => b.ell(1.55, 0.79, 1.45 + i * 0.42, 0.15, 0.15, 0.15, hex(c), 9, 14)));
    },
    // バスケ
    hball: b => { T.w(b, T.MT.cloth, () => b.ell(0, 0, 0, 1, 1, 1, W1, 14, 22)); T.w(b, T.MT.paint, () => { b.ring(0, 0, 0, 1, 0.022, hex('#2a1c18'), 26, 4); b.lathe(0, 0, 0, [[1.0, -0.022], [1.016, 0], [1.0, 0.022]], hex('#2a1c18'), 26); for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 12; i++) { const a = (i / 12 - 0.5) * 2.5; p.push([s * (0.98 - Math.cos(a) * 0.42), Math.sin(a) * 0.82, 0, 0.022]); } for (const z of [-1, 1]) b.tube(p.map(q => { const r = Math.hypot(q[0], q[1]); return [q[0], q[1], z * Math.sqrt(Math.max(0, 1.01 - r * r)), 0.022]; }), hex('#2a1c18'), 4); } }); },
    hgoal: b => {
      T.w(b, T.MT.paint, () => { b.box(0, 0.16, -1.75, 1.3, 0.32, 1.1, hex('#3a4f92'), 0.08); b.cone(0, 0.2, -1.6, 0.11, 3.1, hex('#3a4f92'), 12, 0.09); b.tube([[0, 3.2, -1.6, 0.09], [0, 3.5, -1.1, 0.08], [0, 3.45, -0.5, 0.07]], hex('#3a4f92'), 10); b.box(0, 3.5, -0.53, 1.84, 1.1, 0.06, hex('#f7fbff'), 0.03); for (const [x, y, W, H] of [[0, 4.05, 1.9, 0.07], [0, 2.95, 1.9, 0.07], [-0.93, 3.5, 0.07, 1.16], [0.93, 3.5, 0.07, 1.16], [0, 3.68, 0.62, 0.05], [0, 3.24, 0.62, 0.05], [-0.3, 3.46, 0.05, 0.48], [0.3, 3.46, 0.05, 0.48]]) b.box(x, y, -0.49, W, H, 0.05, hex('#ff6a3d'), 0.01); b.box(0, 3.05, -0.4, 0.16, 0.08, 0.2, hex('#ff6a3d'), 0.02); });
    },
    hrim: b => { T.w(b, T.MT.gloss, () => b.lathe(0, 0, 0, [[0.985, 0], [1.03, 0.035], [1.09, 0], [1.03, -0.035], [0.985, 0]], hex('#ff5a2d'), 34)); },
    hnet: b => { T.w(b, T.MT.cloth, () => { const n = 12, P = (i, j) => { const a = (i + j * 0.5) / n * TAU, r = [1, 0.86, 0.72, 0.64][j]; return [Math.cos(a) * r, -j * 0.5, Math.sin(a) * r, 0.026]; }; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { b.tube([P(i, j), P(i, j + 1)], W1, 4); b.tube([P(i + 1, j), P(i, j + 1)], W1, 4); } }); },
    hcourt: b => { T.w(b, [0.35, 0, 0.2, 3], () => { b.box(0, -0.05, 4, 15.6, 0.1, 13.4, hex('#d8653f'), 0.02); b.box(0, -0.045, 1.35, 4.2, 0.1, 5.3, hex('#2f86c9'), 0.01); }); T.w(b, T.MT.paint, () => { const c = [1.1, 1.1, 1.1], ln = (x, z, W, D) => b.box(x, 0.006, z, W, 0.012, D, c, 0); ln(0, -1.25, 15, 0.07); ln(-7.45, 4, 0.07, 10.6); ln(7.45, 4, 0.07, 10.6); ln(-2.1, 1.35, 0.07, 5.2); ln(2.1, 1.35, 0.07, 5.2); ln(0, 3.97, 4.2, 0.07); const N = 40; for (const [R, a0, a1, z] of [[5.5, -1.42, 1.42, 0], [1.8, -1.57, 1.57, 3.97]]) for (let i = 0; i < N; i++) { const p = q => { const a = lerp(a0, a1, q / N); return [[Math.sin(a) * R, 0.013, z + Math.cos(a) * R], [Math.sin(a) * (R + 0.07), 0.013, z + Math.cos(a) * (R + 0.07)]]; }, A0 = p(i), B0 = p(i + 1); b.quad(A0[0], A0[1], B0[1], B0[0], c); } }); },
    hbench: b => { T.w(b, T.MT.wood, () => { b.box(0, 0.42, 0, 2.6, 0.09, 0.5, hex('#e0a45c'), 0.02); for (const s of [-1, 1]) b.box(s * 1.1, 0.2, 0, 0.1, 0.4, 0.44, hex('#3a4f92'), 0.02); }); },
    // 卓球・テニス
    ptable: b => { const hw = 1.525 / 2, hl = 1.37; T.w(b, [0.55, 0, 0.2, 0], () => b.box(0, -0.02, 0, hw * 2, 0.04, hl * 2, hex('#1f78c2'), 0.01)); T.w(b, T.MT.paint, () => { const c = [1.15, 1.15, 1.15]; for (const s of [-1, 1]) { b.box(s * (hw - 0.01), 0.002, 0, 0.02, 0.004, hl * 2, c, 0); b.box(0, 0.002, s * (hl - 0.01), hw * 2, 0.004, 0.02, c, 0); } b.box(0, 0.002, 0, 0.008, 0.004, hl * 2, c, 0); b.box(0, -0.07, 0, hw * 1.8, 0.06, hl * 1.84, hex('#26345a'), 0.01); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.tube([[sx * hw * 0.8, -0.08, sz * hl * 0.74, 0.03], [sx * hw * 0.72, -0.76, sz * hl * 0.8, 0.025]], hex('#dfe6f2'), 8); } b.tube([[-hw * 0.72, -0.5, hl * 0.77, 0.018], [hw * 0.72, -0.5, hl * 0.77, 0.018]], hex('#dfe6f2'), 6); }); },
    // 高さ 1・はば 2（-1〜1）の あみ。ひもは 上に 白い おび
    rnet: b => { b.mt = [0.1, 0, 0.5, 0]; const c = [0.95, 0.98, 1]; for (let i = 0; i <= 30; i++) b.box(-1 + i / 15, 0.48, 0, 0.004, 0.94, 0.02, c, 0); for (let j = 1; j < 8; j++) b.box(0, j / 8 - 0.02, 0, 2, 0.014, 0.02, c, 0); T.w(b, T.MT.cloth, () => b.box(0, 0.96, 0, 2, 0.09, 0.05, [1.2, 1.2, 1.2], 0)); T.w(b, T.MT.metal, () => { for (const s of [-1, 1]) b.box(s, 0.5, 0, 0.018, 1.06, 0.06, hex('#7a8698'), 0); }); },
    rpad: b => { T.w(b, T.MT.wood, () => b.tube([[0, 0, -0.03, 0.02], [0, 0, 0.12, 0.018]], hex('#d8a05c'), 8)); const d = (y, c, m) => T.w(b, m, () => { const N = 22, p = i => { const a = i / N * TAU; return [Math.sin(a) * 0.098, y, 0.2 + Math.cos(a) * 0.105]; }; for (let i = 0; i < N; i++) { const q = p(i), r = p(i + 1); b.tri([0, y, 0.2], y > 0 ? q : r, y > 0 ? r : q, c); } }); d(0.011, hex('#e5383d'), T.MT.cloth); d(-0.011, hex('#22262f'), T.MT.cloth); T.w(b, T.MT.wood, () => { const N = 22; for (let i = 0; i < N; i++) { const p = (j, y) => { const a = j / N * TAU; return [Math.sin(a) * 0.1, y, 0.2 + Math.cos(a) * 0.107]; }; b.quad(p(i, -0.011), p(i, 0.011), p(i + 1, 0.011), p(i + 1, -0.011), hex('#d8a05c')); } }); },
    rrkt: b => { T.w(b, T.MT.gloss, () => { const p = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU; p.push([Math.sin(a) * 0.155, 0, 0.56 + Math.cos(a) * 0.19, 0.014]); } b.tube(p, hex('#ff6a3d'), 6); b.tube([[-0.07, 0, 0.39, 0.011], [0, 0, 0.26, 0.013]], hex('#ff6a3d'), 6); b.tube([[0.07, 0, 0.39, 0.011], [0, 0, 0.26, 0.013]], hex('#ff6a3d'), 6); }); T.w(b, T.MT.cloth, () => b.tube([[0, 0, -0.05, 0.02], [0, 0, 0.27, 0.017]], hex('#26345a'), 8)); b.mt = [0.1, 0, 0.5, 0]; for (let i = -4; i <= 4; i++) { const q = i / 5, a = 0.19 * Math.sqrt(1 - q * q), c = 0.155 * Math.sqrt(1 - q * q); b.box(q * 0.155, 0, 0.56, 0.004, 0.004, a * 2, W1, 0); b.box(0, 0, 0.56 + q * 0.19, c * 2, 0.004, 0.004, W1, 0); } },
    tcourt: b => { T.w(b, [0.15, 0, 0.6, 3], () => { b.box(0, -0.06, 0, 15.5, 0.1, 35, hex('#2f8f86'), 0.02); b.box(0, -0.05, 0, 8.23, 0.1, 23.77, hex('#3f7fd0'), 0); }); T.w(b, T.MT.paint, () => { const c = [1.15, 1.15, 1.15], l = (x, z, W, D) => b.box(x, 0.006, z, W, 0.012, D, c, 0); for (const s of [-1, 1]) { l(s * 4.09, 0, 0.09, 23.8); l(0, s * 11.86, 8.23, 0.11); l(0, s * 6.4, 8.23, 0.09); l(0, s * 11.7, 0.09, 0.3); } l(0, 0, 0.09, 12.8); }); },
    tstand: b => { T.w(b, T.MT.wood, () => { for (let i = 0; i < 3; i++) { b.box(0, 0.35 + i * 0.5, -i * 0.95, 14, 0.12, 0.95, hex(i % 2 ? '#e0a45c' : '#d3924a'), 0.02); b.box(0, 0.15 + i * 0.4, -i * 0.95 - 0.4, 14, 0.5 + i * 0.6, 0.06, hex('#b7753a'), 0); } }); T.w(b, T.MT.paint, () => { b.box(0, 0.5, 0.62, 14.2, 1, 0.12, hex('#26407e'), 0.03); for (let i = 0; i < 5; i++) b.ell(-5.4 + i * 2.7, 0.52, 0.69, 0.3, 0.3, 0.03, hex(['#ffd24d', '#ff8a5e', '#7be0a0', '#9ee7ff', '#ff9ec2'][i]), 5, 16); }); },
    tchair: b => { T.w(b, T.MT.wood, () => { for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) b.tube([[x, 0, z, 0.045], [x * 0.7, 1.7, z * 0.7, 0.04]], hex('#e0a45c'), 6); b.box(0, 1.72, 0, 0.8, 0.08, 0.8, hex('#3a4f92'), 0.02); for (let i = 1; i < 5; i++) b.box(0, i * 0.35, 0.4 - i * 0.03, 0.72, 0.05, 0.05, hex('#e0a45c'), 0); }); },
  };
  const prep = st => { for (const k in MESH) st.mesh(k, MESH[k], null); };
  const hush = env => Object.assign(Object.create(Object.getPrototypeOf(env), Object.getOwnPropertyDescriptors(env)), { setButtons: () => env.setButtons([]) });

  // =====================================================================================
  // ボウリング：海べの ボウリング場
  // =====================================================================================
  V.bowling3d = function (env0, st) {
    const env = hush(env0), PY = S1.Bowling.PIN_Y; let w = 300, h = 400, joy = 0, down = {}, camY = 0, spin = 0, lt = 0; prep(st);
    env.lane3 = y => { const a = st.cam && st.project([0, 0, -y]), b = st.cam && st.project([1, 0, -y]); return a && b && b.x - a.x > 8 ? b.x - a.x : y > 5 ? w * 0.1 : w * 0.25; };
    env.on3d = (k, r) => { joy = r.strike ? 2.2 : r.spare ? 1.7 : r.down > 6 ? 0.9 : 0; if (r.strike) for (let i = 0; i < 3; i++) st.burst([(i - 1) * 0.8, 1.1, -PY], { n: 26, v: 3.6, size: 0.12, life: 1.2 }); };
    const v = V.bowling(env), st0 = v.start, r0 = v.resize;
    v.start = () => { const pr = trees([], 18, 7.6, 20, -26, 3, 41); for (const s of [-1, 1]) pr.push(['bunting', s * 3, 3.6, 0.3, 0, 0.9], ['hut', s * 11, 0, -14, -s * 0.5, 1.3]); const gd = T.meadow({ w: 26, d: 40 }); for (const q of gd) if (q.h) q.p[1] -= 0.16; st.load({ day: 'noon', ground: gd, props: pr }); down = {}; joy = 0; st0(); };
    v.resize = (a, b) => { w = a; h = b; r0(a, b); }; v.gl = true;
    v.draw = (g, dt) => {
      const q = v.view(), run = q.run; if (!run) return; dt = dt || 0.016; lt = q.kt; joy -= dt; st.begin(); st.update(dt); g.clearRect(0, 0, w, h); const roll = q.st === 'roll', fr = roll ? q.anim.frames[Math.min(q.anim.frames.length - 1, Math.floor(q.ft * 60))] : null;
      st.put('klane', yawM([0, 0, 0], 0, 1));
      // ピン：たおれる ときは ころがる むきへ
      run.spots.forEach((sp, i) => {
        let x = sp.x, y = sp.y, up = !!run.standing[i], gone = !up; if (roll) { gone = !(run.standing[i] || q.anim.fell[i]) || !!fr.p[i][3]; x = fr.p[i][0]; y = fr.p[i][1]; up = !!fr.p[i][2]; } if (roll && q.ft < 0.05) delete down[i]; if (gone && !(q.st === 'result' && down[i])) return;
        if (!up || down[i]) { const d = down[i] || (down[i] = { t: 0, a: Math.atan2(x - sp.x + Math.sin(i * 2.3) * 0.02, y - sp.y + 0.02), x, y }); d.t += dt; if (roll) { d.x = x; d.y = y; } if (q.st === 'ready') { delete down[i]; if (gone) return; } else { const k = Math.min(1, d.t / 0.28), a = k * k * 1.5, f = [Math.sin(d.a), 0, -Math.cos(d.a)], U = [f[0] * Math.sin(a), Math.cos(a), f[2] * Math.sin(a)], sk = q.st === 'result' ? Math.max(0, d.t - 1.3) * 3 : 0; if (sk < 1.4) st.put('kpin', mat([d.x + f[0] * k * 0.12, 0.05 * k + Math.sin(Math.min(1, d.t / 0.4) * Math.PI) * 0.16 * ((i * 7) % 3), -d.y + f[2] * k * 0.12 - sk], [Math.cos(d.a), 0, Math.sin(d.a)], U, 1.12)); return; } }
        st.put('kpin', yawM([x, 0, -y], 0, 1.12)); st.shadow(x, 0.002, -y, 0.1, 0.35);
      });
      // ボールと なげる 人
      const bx = roll ? fr.bx : q.bx, by = roll ? fr.by : -0.1, av = AV(env.kind), c = hex(['#3a55c8', '#e5484d', '#1aa37a'][env.diff | 0]); spin += roll ? dt * 14 : 0;
      const p = [q.bx - 0.6, 0, roll ? 0.75 : 0.62], u = roll ? Math.min(1, q.ft / 0.45) : 0, B = roll ? [bx, fr.p && Math.abs(bx) > 0.56 ? 0.0 : 0.115, -by] : [q.bx, 0.34 + Math.sin(q.kt * 2) * 0.015, 0.5 + (q.roll ? 0.35 : 0)];
      st.athlete({ av, p, yaw: Math.PI, s: 1.05, hip: 0.34, lean: [0.3 + u * 0.25, 0], turn: -0.2 + u * 0.4, hR: roll ? [-0.3, 0.45 + u * 0.75, 0.15 + u * 0.5] : loc(p, Math.PI, 1.05, [B[0], B[1] + 0.1, B[2]]), hL: [0.42, 0.75, 0.12], fL: [0.12, 0, 0.3], fR: [-0.16, 0.02, -0.28], mouth: joy > 0 ? 1 : 0 });
      if (q.st !== 'result' || by < 0) { if (!roll || by < PY + 1.3) { st.put('kball', mat(B, [0, Math.sin(spin), Math.cos(spin)], [Math.sin(run.last ? 0 : 0) + 0.2, Math.cos(spin), -Math.sin(spin)], 0.125), { tint: c }); st.shadow(B[0], 0.003, B[2], 0.17, 0.5); } }
      if (q.st === 'ready') { for (let i = 1; i < 15; i++) { const y = i * 1.2 + (q.kt * 1.6) % 1.2; if (y < PY - 0.6) st.put('ball', yawM([q.bx + q.aim * y, 0.02, -y], 0, 0.028), { tint: '#fff6c0', emis: 0.8 }); } st.put('ball', yawM([q.tx, 0.5, -PY + 0.35], 0, 0.06), { tint: '#ffd24d', emis: 0.9 }); }
      for (let i = 0; i < 5; i++) fan(st, q.kt, i, [-4.4 + i * 0.95 - (i > 2 ? -3.8 : 0), 0, i > 2 ? 1.6 : 2.2 - i * 0.3], i > 2 ? Math.PI + 0.5 : Math.PI - 0.6, joy);
      camY = roll || q.st === 'result' ? lerp(camY, clamp(by < 0 ? PY : by, 0, PY) * 0.68, 1 - Math.exp(-dt * 3)) : lerp(camY, 0, 1 - Math.exp(-dt * 4)); const tall = w < h;
      st.look({ p: [q.bx * 0.4 + 0.42 * (1 - camY / 13), (tall ? 2.35 : 2.0) - camY * 0.045, (tall ? 4.0 : 3.3) - camY], at: [0.04, 0.1 + camY * 0.01, -7.4 - camY * 0.7], fov: tall ? 0.6 : 0.52 }, dt, 9); if (q.shake > 0.02) { const m = st.cam; m.p = add(m.p, [Math.sin(q.kt * 90) * q.shake * 0.05, Math.cos(q.kt * 77) * q.shake * 0.04, 0]); }
      st.render(q.kt, { p: [0, 0.3, -camY - 2], r: 7 + camY * 0.3 }); st.adapt(dt * 1000);
      g.save(); g.translate(0, w < 620 ? 54 : 6); v.strip(g); g.restore(); popsOn(g, q.pops, w, h, 0.4);
    };
    return v;
  };

  // =====================================================================================
  // バスケ：夕ぐれの 海べの コート。下から 上へ ひっぱって、みどりの ところで はなす
  // =====================================================================================
  V.hoops3d = function (env0, st) {
    let now = null;
    const env = hush(env0), Sim = S1.Hoops, ANG = 0.98, ZN = [0.075, 0.055, 0.04][env0.diff | 0]; let w = 300, h = 400, ptr = null, s0 = null, cur = null, joy = 0, net = 0, kp = { v: 0, yaw: 0 }, keys = {}, spot = null, lift = 0; prep(st);
    env.on3d = (k, sh) => { joy = sh.made ? 1.4 : 0; if (sh.made) { net = 1; st.burst([0, 2.7, 0], { n: sh.swish ? 26 : 12, v: 2.6, size: 0.12 }); } };
    const v = V.hoops(env), st0 = v.start, r0 = v.resize, u0 = v.update, ang = i => { const q = v.view().run; return q.variant === 'contest' ? [-1.15, -0.6, 0, 0.6, 1.15][Math.floor(i / 5) % 5] : [0, -0.75, 0.55, 1.05, -0.35, -1.1, 0.3, 0.85, -0.55, 0][i % 10]; };
    const ideal = i => { const q = v.view().run; return Sim.solve(q.ds[i], ANG, q.cfg.rim).v; }, V0 = 4, V1 = 13;
    const pull = () => { const dy = Math.max(0, s0.y - cur.y), dx = cur.x - s0.x; return { u: clamp(dy / (Math.min(h, 520) * 0.62), 0, 1), yaw: dy > 20 ? clamp(dx / Math.max(70, dy) * 0.42, -0.4, 0.4) : 0 }; };
    // みどりの ところで はなすと、まん中へ よる（むずかしさで はばが かわる）
    const make = (V2, yaw) => { const i = v.view().run.i, k = ideal(i), e = V2 / k - 1; return { v: Math.abs(e) < ZN ? k * (1 + e * 0.22) : V2, ang: ANG, yaw: Math.abs(yaw) < 0.05 ? yaw * 0.2 : yaw * 0.8 }; };
    v.start = () => { const pr = trees([], 14, 9.5, 24, -26, 2, 23); for (const s of [-1, 1]) { pr.push(['hbench', s * 6.7, 0, 3, Math.PI / 2, 1], ['flag', s * 7.9, 0, -2.4, 0, 1, s > 0 ? '#ff8a5e' : '#ffd24d'], ['bunting', s * 4.6, 3.2, -2.5, 0, 1.1], ['hut', s * 12, 0, -9, s * -0.4, 1.3]); } pr.push(['boat', -14, -1.1, -42, 0.6, 2.2, '#ffffff']); st.load({ day: 'dusk', ground: T.meadow({ w: 26, d: 34 }), props: pr }); st0(); env.status(env.L('下から 上へ ひっぱって、みどりの ところで はなす！', 'Pull up from the bottom and let go in the green!')); };
    v.resize = (a, b) => { w = a; h = b; r0(a, b); }; v.gl = true;
    v.down = (x, y, id) => { if (v.view().st !== 'ready') return; ptr = id; s0 = { x, y }; cur = { x, y }; }; v.move = (x, y, id) => { if (ptr === id) cur = { x, y }; };
    v.up = (x, y, id) => { if (ptr !== id) return; cur = { x, y }; ptr = null; const p = pull(); if (p.u < 0.12) { env.status(env.L('下から 上へ 長く ひっぱってね', 'Pull further up')); return; } v.shoot(make(lerp(V0, V1, p.u), p.yaw)); };
    v.key = (code, d) => { const was = keys[code]; keys[code] = d; if (code === 'Space' || code === 'ArrowUp') { if (v.view().st !== 'ready') return; if (d && !was) kp.v = 0.0001; if (!d && kp.v > 0) { const u = kp.v; kp.v = 0; v.shoot(make(lerp(V0, V1, u), kp.yaw)); kp.yaw = 0; } } };
    v.update = dt => { if (kp.v > 0) kp.v = Math.min(1, kp.v + dt * 0.62); const d = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); if (d) kp.yaw = clamp(kp.yaw + d * dt * 0.35, -0.4, 0.4); u0(dt); };
    v.draw = (g, dt) => {
      const q = v.view(), run = q.run; if (!run) return; dt = dt || 0.016; joy -= dt; net = Math.max(0, net - dt * 1.8); st.begin(); st.update(dt); g.clearRect(0, 0, w, h);
      const fly = q.st === 'fly', i = Math.min(run.n - 1, fly || q.st === 'result' || q.st === 'over' ? Math.max(0, run.i - 1) : run.i), D = run.ds[i], a = ang(i), n = [Math.sin(a), 0, Math.cos(a)], rt = [Math.cos(a), 0, -Math.sin(a)], P = mulS(n, D + 0.12), yaw = a + Math.PI, rim = run.cfg.rim;
      st.put('hcourt', yawM([0, 0, 0], 0, 1)); st.put('hgoal', yawM([0, 0, -(rim - 0.28)], 0, 1)); st.put('hrim', yawM([0, 3.05, 0], 0, rim)); st.put('hnet', mat([0, 3.04, 0], [0, 0, 1], [Math.sin(q.kt * 30) * net * 0.2, 1, 0], [rim, rim * (0.95 + net * 0.35), rim]));
      const aim = ptr != null && s0 ? pull() : kp.v > 0 ? { u: kp.v, yaw: kp.yaw } : null; lift = fly ? Math.min(1, q.ft / 0.16) : lerp(lift, aim ? 0.45 : 0, 1 - Math.exp(-dt * 12)); const jump = fly ? Math.max(0, Math.sin(Math.min(1, q.ft / 0.55) * Math.PI)) * 0.28 : 0;
      const pts = (sh, k) => { const o = sh.pts[k], z = o.x * Math.tan(sh.p ? sh.p.yaw || 0 : sh.yaw || 0); return add(add(mulS(n, D - o.x), mulS(rt, z)), [0, o.y, 0]); };
      let ball = fly || q.st === 'result' ? pts(q.sh, Math.min(q.sh.pts.length - 1, Math.floor(q.ft * 60))) : add(P, [n[0] * -0.24, 1.08 + lift * 0.9, n[2] * -0.24]); if (q.st === 'result') { const tt = 1.6 - q.rest; ball = [ball[0], Math.max(0.12, ball[1] - tt * tt * 3), ball[2]]; }
      const H = fly ? add(P, [n[0] * -0.32, 1.95 + jump, n[2] * -0.32]) : ball; st.athlete({ av: AV(env.kind), p: [P[0], jump, P[2]], sy: 0, yaw, s: 1.28, hip: aim ? 0.32 : 0.38, lean: [aim ? 0.12 : 0.02, 0], hR: loc([P[0], jump, P[2]], yaw, 1.28, add(H, mulS(rt, 0.12))), hL: loc([P[0], jump, P[2]], yaw, 1.28, add(H, mulS(rt, -0.12))), elL: [0.6, -0.2, 0.4], elR: [-0.6, -0.2, 0.4], look: [0, 0.3], mouth: joy > 0 ? 1 : aim ? 2 : 0, air: jump > 0 });
      if (jump > 0) st.shadow(P[0], 0, P[2], 0.55, 0.35); const money = run.variant === 'contest' && i % 5 === 4; st.put('hball', mat(ball, [Math.sin(q.kt * (fly ? 9 : 0)), 0, Math.cos(q.kt * (fly ? 9 : 0))], [0, 1, 0], 0.15), { tint: money ? '#ffd24d' : '#ef7a2e', emis: money ? 0.25 : 0 }); st.shadow(ball[0], 0.01, ball[2], 0.2, 0.4);
      if (run.variant === 'contest') for (let k = i % 5 + 1; k < 5; k++) st.put('hball', yawM(add(add(P, mulS(rt, 0.75)), [0, 0.3 + (k - 1) * 0.3, 0]), k, 0.15), { tint: k === 4 ? '#ffd24d' : '#ef7a2e' });
      if (run.variant === 'pickup') st.athlete({ av: { k: 2, c: 4, h: 2, f: 2 }, p: add(P, [rt[0] * -1.5, 0, rt[2] * -1.5]), yaw: yaw + 0.3, s: 1.3, mouth: q.sh && q.sh.cpu && q.sh.cpu.made && q.st === 'result' ? 1 : 0 });
      for (let k = 0; k < 6; k++) fan(st, q.kt, k, [(k % 2 ? 1 : -1) * 6.6, 0, 2 + (k >> 1) * 0.95], k % 2 ? -Math.PI / 2 : Math.PI / 2, joy);
      if (aim) { const V2 = lerp(V0, V1, aim.u), pp = make(V2, aim.yaw), F = Sim.fly(D, rim, pp).pts, N = Math.floor(F.length * [0.85, 0.42, 0.18][env.diff | 0]), good = Math.abs(V2 / ideal(i) - 1) < ZN; for (let k = 4; k < N; k += 4) st.put('ball', yawM(pts({ pts: F, yaw: pp.yaw }, k), 0, 0.035), { tint: good ? '#7dff9a' : '#ffffff', emis: 0.7 }); }
      const tall = w < h; if (spot !== i) spot = i; st.look({ p: add(add(P, mulS(n, tall ? 4.4 : 3.1)), [rt[0] * 0.75, tall ? 2.6 : 2.25, rt[2] * 0.75]), at: add(mulS(n, D * 0.25), [0, tall ? 2.0 : 2.15, 0]), fov: 0.86 }, dt, 4.5); st.render(q.kt, { p: mulS(n, D * 0.5), r: 8 }); st.adapt(dt * 1000);
      // 文字：点・つよさの めもり
      if (q.st !== 'fly' || !now) now = { total: run.total, cpuTotal: run.cpuTotal, i: run.i }; // ボールが 飛んでいる あいだは 投げる前の 点の まま
      const u = unit(w, h), L = env.L, tp = w < 620 ? 58 : 10, s = (run.variant === 'contest' ? L('のこり ', 'Time ') + Math.max(0, Math.ceil(q.tleft)) + L('秒　', 's  ') : '') + L('てん ', 'Pts ') + now.total + (run.variant === 'pickup' ? '  CPU ' + now.cpuTotal : '') + '  ' + Math.min(now.i + 1, run.n) + '/' + run.n; plate(g, w / 2 - u * 7, tp, u * 14, u * 1.7); text(g, s, w / 2, tp + u * 0.86, u * 0.86); text(g, D.toFixed(1) + 'm' + (D >= 5.5 ? L('　3ポイント', '  3-pointer') : '') + (money ? L('　きんの ボール 2ばい', '  Gold ball x2') : ''), w / 2, tp + u * 2.5, u * 0.72, { color: money ? '#ffd24d' : '#fff' });
      if (aim || q.st === 'ready') { const mx = tall ? w - u * 2.2 : w * 0.83, mh = h * 0.42, my = h * 0.28, f = V2 => my + mh * (1 - (V2 - V0) / (V1 - V0)), k = ideal(i); g.globalAlpha = aim ? 1 : 0.55; rr(g, mx - u * 0.55, my, u * 1.1, mh, u * 0.5); g.fillStyle = 'rgba(12,32,52,.6)'; g.fill(); g.fillStyle = '#4fe07f'; g.fillRect(mx - u * 0.4, f(k * (1 + ZN)), u * 0.8, f(k * (1 - ZN)) - f(k * (1 + ZN))); g.fillStyle = '#fff'; g.fillRect(mx - u * 0.4, f(k) - 1.5, u * 0.8, 3); if (aim) { const y = f(lerp(V0, V1, aim.u)); circ(g, mx, y, u * 0.62, '#ffd24d', '#1d2233', 2.5); } g.globalAlpha = 1; }
      if (ptr != null && s0) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(cur.x, cur.y); g.stroke(); circ(g, cur.x, cur.y, u * 1.1, null, '#fff', 3); }
      popsOn(g, q.pops, w, h, 0.36);
    };
    return v;
  };

  // =====================================================================================
  // 卓球・テニス
  // =====================================================================================
  const rally3 = sport => function (env0, st) {
    const env = hush(env0), tn = sport === 'tennis', FL = tn ? 0 : -0.76; let w = 300, h = 400, joy = 0, sad = 0, face = [0, 0], puff = []; prep(st); const v = V[sport](env), st0 = v.start, r0 = v.resize;
    const W3 = (x, y, z) => [x, z || 0, y]; // sim（よこ x、おく行き y、高さ z）→ 立体
    env.on3d = (k, e) => { if (k === 'bounce' && e) { puff.push({ p: W3(e.x, e.y, 0.01), t: 0 }); if (tn) st.burst(W3(e.x, e.y, 0.05), { n: 5, v: 1.2, size: 0.1, life: 0.35, cols: ['#dfeaff'] }); } if (k === 'point') { if (e.winner === 0) { joy = 1.8; sad = 0; } else { sad = 1.4; joy = 0; } } };
    v.start = () => {
      const pr = []; if (tn) { trees(pr, 12, 14, 30, -34, 4, 31); for (const s of [-1, 1]) { pr.push(['tstand', s * 10.2, 0, -4, -s * Math.PI / 2, 1], ['flag', s * 7.4, 0, -17.6, 0, 1.3, s > 0 ? '#ffd24d' : '#ff8a5e'], ['bunting', s * 3.6, 3.4, -17.6, 0, 1.2]); } pr.push(['tchair', -5.6, 0, 0, Math.PI / 2, 1.1], ['hut', 0, 0, -24, 0, 1.8]); }
      else { trees(pr, 14, 5.5, 16, -20, -3, 17); for (const q of pr) if (q[0] !== 'cloud') q[2] = FL; pr.push(['hut', -5.6, FL, -6.5, 0.5, 1.2], ['hut', 5.6, FL, -6.5, -0.5, 1.2]); for (let i = 0; i < 3; i++) pr.push(['bunting', -4 + i * 4, FL + 3.0, -5.6, 0, 1]); pr.push(['boat', 7, -2.2, -40, 0.4, 2, '#ffffff']); }
      const g = T.meadow({ w: tn ? 30 : 20, d: tn ? 46 : 26 }); if (!tn) for (const q of g) q.p[1] += FL; if (tn) g.forEach(q => { if (q.h) q.p[1] -= 0.12; }); st.load({ day: tn ? 'noon' : 'dusk', ground: g, props: pr }); joy = sad = 0; puff = []; st0(); };
    v.resize = (a, b) => { w = a; h = b; r0(a, b); }; v.gl = true;
    // 選手 1人：ラケットを もつ 手は ボールを むかえる
    function player(q, side, o) {
      const m = q.m, P = m.P, hl = P.L / 2, sg = side ? -1 : 1, S = tn ? 1.25 : 0.98, yaw = side ? 0 : Math.PI, b = m.ball, back = o.back, p = [o.x, FL, sg * back], sw = o.mate ? 0 : q.swing[side], u = sw > 0 ? 1 - sw / 0.28 : 0;
      const near = b && !o.mate && Math.sign(b.y) === sg && Math.abs(b.y) > hl * 0.2, bk = near && (b.x - o.x) * sg < -0.12 ? -1 : 1; if (!o.mate) face[side] = lerp(face[side], bk, 0.18); const f = o.mate ? 1 : face[side], R = tn ? 0.62 : 0.4, up = tn ? 0.95 : 1.0;
      let H = [o.x + sg * f * R, FL + up, p[2] - sg * 0.18], D = [sg * f * 0.5, 0.75, -sg * 0.2]; const serve = !o.mate && m.state === 'serve' && m.server === side; if (near && b.z > 0 && !serve) H[1] = lerp(H[1], clamp(b.z, tn ? 0.4 : 0.12, tn ? 1.9 : 0.6) + (tn ? 0 : 0), 0.7);
      if (serve && tn) { H = [o.x + sg * 0.42, 1.75, p[2] + sg * 0.1]; D = [sg * 0.1, 0.6, sg * 0.7]; }
      if (sw > 0) { const a = lerp(-1.25, 1.5, Math.min(1, u * 1.5)); H = [o.x + sg * f * R * Math.cos(a * 0.75) - sg * f * Math.max(0, a) * 0.24, H[1] + a * 0.16, p[2] - sg * (0.2 + Math.sin(a) * 0.42)]; D = [sg * f * Math.cos(a) * 0.9, 0.35 + Math.max(0, a) * 0.3, -sg * Math.sin(a) * 0.9]; }
      else if (near && !serve) { H[2] += sg * 0.24; D = [sg * f * 0.8, 0.45, sg * 0.35]; }
      const bob = Math.abs(Math.sin(q.kt * 5 + side)) * 0.03, hand = loc(p, yaw, S, H), hold = m.ball && m.ball.held && serve; const out = st.athlete({ av: o.av, p, yaw, s: S, hip: 0.36 + bob * 0.4, lean: [0.14, 0], turn: sw > 0 ? f * (u - 0.5) * 0.7 : f * -0.18, hR: hand, hL: hold ? loc(p, yaw, S, W3(b.x, b.y, b.z - 0.06)) : [0.34, 0.66, 0.26], fL: [0.2, 0, 0.04], fR: [-0.2, 0, 0.02], mouth: (side ? sad : joy) > 0 && q.st !== 'over' ? 1 : (side ? joy : sad) > 0 ? 3 : 0, look: b ? [clamp(-(b.x - o.x) * sg * 0.25, -0.6, 0.6), 0] : null });
      const d = nrm(D); st.put(tn ? 'rrkt' : 'rpad', mat(out.hands[1], d, nrm([-sg * 0.1 * f, 0.15, -sg]), tn ? 1.35 : 1.5));
    }
    v.draw = (g, dt) => {
      const q = v.view(), m = q.m; if (!m) return; dt = dt || 0.016; joy -= dt; sad -= dt; st.begin(); st.update(dt); g.clearRect(0, 0, w, h); const P = m.P, hl = P.L / 2, b = m.ball, av = AV(env.kind);
      if (tn) { st.put('tcourt', yawM([0, 0, 0], 0, 1)); st.put('rnet', mat([0, 0, 0], [0, 0, 1], [0, 1, 0], [P.W / 2 + 0.5, P.netH, 1])); for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, r = (i >> 1) % 3; fan(st, q.kt, i, [s * (10.2 + r * 0.95), 0.41 + r * 0.5, -9 + (i >> 1) * 1.55], -s * Math.PI / 2, i % 2 ? joy : sad); } st.athlete({ av: { k: 3, c: 3, h: 5, f: 0 }, p: [-5.6, 1.92, 0], yaw: Math.PI / 2, s: 1, hip: 0.22, fL: [0.14, 0.02, 0.35], fR: [-0.14, 0.02, 0.35], air: 1, look: [b ? clamp(b.y * -0.08, -0.7, 0.7) : 0, 0] }); }
      else { st.put('ptable', yawM([0, 0, 0], 0, 1)); st.put('rnet', mat([0, 0, 0], [0, 0, 1], [0, 1, 0], [P.W / 2 + 0.09, P.netH, 0.4])); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; fan(st, q.kt, i, [s * (2.7 + (i >> 1) * 0.7), FL, -2.0 - (i >> 1) * 0.6], -s * 0.9, i % 2 ? joy : sad); } }
      const nb = tn && m.net[0] ? 5.4 : hl + (tn ? 1.5 : 0.62), fb = hl + (tn ? 1.5 : 0.62), ww = P.W / 2, foe = env.kind2 && q.two ? AV(env.kind2) : { k: 2, c: 4, h: 3, f: 0 }; player(q, 1, { x: m.pp[1], back: fb, av: foe }); player(q, 0, { x: m.pp[0], back: nb, av });
      if (m.doubles) { player(q, 0, { mate: 1, x: clamp(-m.pp[0] * 0.8 + (m.pp[0] >= 0 ? -1 : 1) * (tn ? 2.2 : 0.5), -ww - 0.3, ww + 0.3), back: tn ? 4 : hl + 0.95, av: { k: (av.k + 2) % 4, c: (av.c + 3) % 8, h: 0, f: 1 } }); player(q, 1, { mate: 1, x: clamp(-m.pp[1] * 0.8 + (tn ? 2.2 : 0.5), -ww - 0.3, ww + 0.3), back: tn ? 4 : hl + 0.95, av: { k: 1, c: 1, h: 0, f: 0 } }); }
      const R = tn ? 0.1 : 0.034; if (b) { const Q = W3(b.x, b.y, b.z), on = Math.abs(b.x) <= ww && Math.abs(b.y) <= hl; st.put('glossball', yawM(Q, 0, R), { tint: tn ? '#e4f24a' : '#ffffff', emis: 0.25 }); st.shadow(Q[0], on || tn ? 0.004 : FL, Q[2], R * 2.2, 0.55); q.trail.forEach((t, i) => { if (i < q.trail.length - 1) st.put('ball', yawM(W3(t.x, t.y, t.z), 0, R * (0.35 + i * 0.08)), { tint: '#fff6c0', emis: 0.6 }); }); }
      for (const o of puff) { o.t += dt; const k = o.t / 0.3; if (k < 1) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = (tn ? 0.4 : 0.12) * k; st.put('ball', yawM(add(o.p, [Math.cos(a) * r, 0.005, Math.sin(a) * r]), 0, (tn ? 0.035 : 0.011) * (1 - k)), { tint: '#ffffff', emis: 0.5 }); } } puff = puff.filter(o => o.t < 0.3);
      const tall = w < h, sx = m.pp[0] * (tn ? 0.3 : 0.25); st.look(tn ? { p: [sx, tall ? 9.4 : 7, hl + (tall ? 12 : 9)], at: [sx * 0.4, 0, tall ? 3.6 : 4.9], fov: tall ? 0.64 : 0.64 } : { p: [sx, tall ? 2.75 : 2.3, tall ? 4.5 : 3.7], at: [sx * 0.4, tall ? -0.2 : -0.06, tall ? 0.1 : 0], fov: tall ? 0.52 : 0.58 }, dt, 5); if (q.shk > 0.02) { const c = st.cam; c.p = add(c.p, [Math.sin(q.kt * 90) * q.shk * (tn ? 0.2 : 0.05), Math.cos(q.kt * 77) * q.shk * (tn ? 0.15 : 0.04), 0]); }
      st.render(q.kt, { p: [0, 0, tn ? 2 : 0.4], r: tn ? 13 : 3.2 }); st.adapt(dt * 1000); over(g, q);
    };
    function over(g, q) {
      const m = q.m, L = env.L, u = unit(w, h), l = root.SportsSim2.Rally.label(m), tp = w < 620 ? 58 : 8, bw = u * 15; plate(g, w / 2 - bw / 2, tp, bw, u * 1.9, 0.62); text(g, tn ? L('ゲーム ', 'Games ') + m.games[0] + '–' + m.games[1] + '   ' + l.a + ' – ' + l.b : (q.two ? 'P1  ' : L('あなた  ', 'You  ')) + m.pts[0] + ' – ' + m.pts[1] + (q.two ? '  P2' : '  CPU'), w / 2, tp + u * 0.97, u * 1.05);
      const b = m.ball; if (b && m.state === 'rally' && !m.done) for (const s of q.two ? [0, 1] : [0]) { const k = root.SportsSim2.Rally.quality(m, s); if (k < 0) continue; const o = st.project(W3(b.x, b.y, b.z)); if (o) { const good = k > 0.55; circ(g, o.x, o.y, u * (good ? 1.5 : 2.3), null, good ? '#5cf08a' : '#ffd24d', u * 0.24); } }
      if (m.state === 'serve' && !m.done && (m.server === 0 || q.two)) { text(g, (q.two ? 'P' + (m.server + 1) + ' ' : '') + L('スワイプで サーブ！', 'Swipe to serve!'), w / 2, h * 0.3, u * 1.5, { color: '#ffd24d' }); if (m.serveNo === 2 && tn) text(g, L('2本目', 'Second serve'), w / 2, h * 0.3 + u * 1.7, u); }
      for (const id in q.gests) { const o = q.gests[id]; if (o.g.pts.length > 1) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); o.g.pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); } } popsOn(g, q.pops, w, h, 0.42);
    }
    return v;
  };
  V.pingpong3d = rally3('pingpong'); V.tennis3d = rally3('tennis');
})(typeof window !== 'undefined' ? window : this);
