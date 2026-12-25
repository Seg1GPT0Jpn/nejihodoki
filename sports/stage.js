// ぽかぽか島スポーツ：立体の会場の 土台。描画器は ../galaxy/gl.js（影・水の質感・にじむ光）を そのまま使い、ここでは 会場・選手・カメラ・粒を まとめる。window.SportsStage
// 座標：x 右、y 上、奥は -z。長さは メートルくらい。選手は 身長 1.5 ほど。選手の 前は +z（yaw = 0）で、奥を向くと yaw = π。
// 使い方：const st = SportsStage.get(canvas, { low }); st.load(会場); 毎フレーム st.begin(); st.put(…); st.athlete(…); st.render(cam, t)
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mulS = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(a[0], a[1], a[2]);
  const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mixV = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  // 位置 p・前 f・上 u・大きさ s（数か [x,y,z]）→ 行列
  function mat(p, f, u, s) {
    u = u || [0, 1, 0]; if (Math.abs(dot(nrm(f), nrm(u))) > 0.999) u = Math.abs(nrm(f)[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]; const r = nrm(cross(u, f)), F = nrm(f), U = cross(F, r); s = s == null ? 1 : s; const x = s.length ? s : [s, s, s];
    return new Float32Array([r[0] * x[0], r[1] * x[0], r[2] * x[0], 0, U[0] * x[1], U[1] * x[1], U[2] * x[1], 0, F[0] * x[2], F[1] * x[2], F[2] * x[2], 0, p[0], p[1], p[2], 1]);
  }
  const yawM = (p, yaw, s) => mat(p, [Math.sin(yaw), 0, Math.cos(yaw)], [0, 1, 0], s);
  const at = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]];
  const dirOf = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]];
  const mulM = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; };

  // ---------- 時間帯ごとの 光（gl.js の LOOK へ 足す） ----------
  const DAYS = {
    noon: { look: { key: 2.75, amb: 1.3, rim: 0.6, lo: [0.10, 0.17, 0.14], gr: [1.02, 1.01, 0.98], day: 2.3, vg: 0.14, exp: 1.28, neb: 1.5 }, sky: { n1: [0.3, 0.62, 0.98], n2: [0.72, 0.9, 1.0], sun: [0.42, 0.74, 0.5], sunc: [1, 0.96, 0.86], stars: 0, band: [0.2, 0.9, 0.2] } },
    dusk: { look: { key: 2.6, amb: 1.05, rim: 1.2, rc: [1.0, 0.62, 0.36], lo: [0.26, 0.14, 0.12], gr: [1.07, 1.0, 0.93], day: 1.7, vg: 0.2, exp: 1.3, neb: 1.4 }, sky: { n1: [0.5, 0.46, 0.8], n2: [1.0, 0.68, 0.48], sun: [-0.62, 0.46, 0.42], sunc: [1, 0.78, 0.52], stars: 0.1, band: [0.2, 0.9, 0.2] } },
    night: { look: { key: 1.5, amb: 1.05, rim: 1.5, rc: [0.6, 0.75, 1.0], lo: [0.06, 0.09, 0.2], gr: [0.96, 0.99, 1.08], vg: 0.32 }, sky: { n1: [0.08, 0.13, 0.36], n2: [0.2, 0.3, 0.6], sun: [0.4, 0.7, -0.4], sunc: [0.75, 0.85, 1], stars: 1, band: [0.3, 0.8, 0.3] } },
    hall: { look: { key: 2.1, amb: 1.25, rim: 0.7, lo: [0.16, 0.12, 0.1], gr: [1.03, 1.0, 0.97], vg: 0.3 }, sky: { n1: [0.2, 0.14, 0.16], n2: [0.36, 0.26, 0.24], sun: [0.15, 0.95, 0.25], sunc: [1, 0.93, 0.82], stars: 0, band: [0.2, 0.9, 0.2] } },
  };

  // ---------- 形 ----------
  const MT = { fur: [0.12, 0, 0.95, 1], skin: [0.3, 0, 0.75, 0], wood: [0.3, 0, 0.1, 2], leaf: [0.2, 0, 0.8, 4], metal: [0.65, 0.5, 0.1, 5], cloth: [0.08, 0, 0.7, 1], gloss: [0.85, 0, 0.35, 0], stone: [0.16, 0, 0.05, 3], paint: [0.45, 0, 0.3, 0], straw: [0.08, 0, 0.5, 1] };
  const INK = hex('#1d2233'), WHITE = [1, 1, 1];
  const AVCOL = [['#ff9a4d', '#ffe2bd', '#ff6f5e'], ['#ff9ec2', '#fff0f6', '#ff6f9a'], ['#46c9b3', '#d8fff6', '#ff8a7a'], ['#ffd24d', '#fff6cf', '#ff8a5e'], ['#8f9cff', '#e6e9ff', '#ff8fb3'], ['#7fdc79', '#e9ffe4', '#ff8a7a'], ['#c9a27a', '#f6e8d6', '#ff7a6b'], ['#f4f4f6', '#ffffff', '#ff9ec2']];
  const WEAR = ['#2f7fd8', '#e5484d', '#ffb21d', '#7c5cff', '#1aa37a', '#ff6f9a', '#26344a', '#ffffff'];
  const w = (mb, mt, fn) => { const o = mb.mt; mb.mt = mt; fn(); mb.mt = o; };
  const LIB = {
    // うで・足の 1ふし：+z へ 長さ1、太さ1
    limb: mb => w(mb, MT.fur, () => mb.tube([[0, 0, 0, 1], [0, 0, 0.5, 0.94], [0, 0, 1, 0.86]], WHITE, 10)),
    ball: mb => w(mb, MT.skin, () => mb.ell(0, 0, 0, 1, 1, 1, WHITE, 8, 12)),
    furball: mb => w(mb, MT.fur, () => mb.ell(0, 0, 0, 1, 1, 1, WHITE, 8, 12)),
    glossball: mb => w(mb, MT.gloss, () => mb.ell(0, 0, 0, 1, 1, 1, WHITE, 12, 18)),
    box: mb => w(mb, MT.paint, () => mb.box(0, 0, 0, 1, 1, 1, WHITE, 0.03)),
    plank: mb => w(mb, MT.wood, () => mb.box(0, 0, 0, 1, 1, 1, WHITE, 0.02)),
    pole: mb => w(mb, MT.paint, () => mb.cone(0, 0, 0, 1, 1, WHITE, 12, 1)),
    disk: mb => { mb.lathe(0, 0, 0, [[0, 0], [1, 0], [1, 0.02], [0, 0.02]], WHITE, 36); },
    palm: mb => {
      w(mb, MT.wood, () => mb.tube([[0, 0, 0, 0.26], [0.12, 1.4, 0, 0.2], [0.42, 3, 0, 0.17], [0.95, 4.6, 0, 0.14]], hex('#a9794a'), 8)); w(mb, MT.gloss, () => { for (let i = 0; i < 4; i++) mb.ell(0.95 + Math.cos(i * 1.7) * 0.22, 4.42, Math.sin(i * 1.7) * 0.22, 0.17, 0.19, 0.17, hex('#7a4a28'), 6, 8); });
      w(mb, MT.leaf, () => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, c = Math.cos(a), s = Math.sin(a), col = hex(['#3f9e4c', '#58b85c', '#2f8a45'][i % 3]), up = 0.35 + (i % 3) * 0.16; let L = [0.95, 4.62, 0]; const seg = 6, W = 0.42; let pl = null, pr = null, pm = null;
        for (let k = 0; k <= seg; k++) { const t = k / seg, r = 2.5 * t, y = 4.62 + up * Math.sin(t * 2.2) * 1.1 - t * t * 1.55, wd = W * Math.sin(Math.min(1, t * 1.15 + 0.12) * Math.PI) + 0.03, m = [0.95 + c * r, y, s * r], l = [m[0] - s * wd, y - wd * 0.45, m[2] + c * wd], q = [m[0] + s * wd, y - wd * 0.45, m[2] - c * wd]; if (pm) { mb.quad(pm, m, l, pl, col); mb.quad(pm, pr, q, m, col); mb.quad(pl, l, m, pm, col); mb.quad(m, q, pr, pm, col); } pm = m; pl = l; pr = q; } } });
    },
    bush: mb => w(mb, MT.leaf, () => { for (const [x, y, z, r, c] of [[0, 0.35, 0, 0.6, '#4fae52'], [0.55, 0.25, 0.1, 0.42, '#3f9e4c'], [-0.5, 0.28, 0.15, 0.45, '#63c064'], [0.1, 0.25, 0.45, 0.4, '#58b85c']]) mb.ell(x, y, z, r, r * 0.82, r, hex(c), 7, 10); for (let i = 0; i < 7; i++) { const a = i * 2.4; mb.ell(Math.cos(a) * 0.5, 0.52 + Math.sin(i * 3) * 0.15, Math.sin(a) * 0.45 + 0.1, 0.09, 0.09, 0.09, hex(['#ff7aa2', '#fff', '#ffd24d'][i % 3]), 4, 6); } }),
    rock: mb => w(mb, MT.stone, () => { mb.ell(0, 0.25, 0, 0.8, 0.55, 0.65, hex('#a9adb4'), 6, 9); mb.ell(0.6, 0.12, 0.25, 0.42, 0.32, 0.4, hex('#8f949e'), 5, 8); }),
    cloud: mb => { mb.mt = [0, 0, 1, 0]; for (const [x, y, z, r] of [[0, 0, 0, 2.2], [2.1, -0.3, 0.2, 1.6], [-2.2, -0.3, 0, 1.7], [0.9, 0.8, -0.2, 1.6], [-1, 0.7, 0.3, 1.4], [3.4, -0.7, 0, 1]]) mb.ell(x, y, z, r, r * 0.72, r * 0.8, [1.15, 1.16, 1.2], 8, 12); },
    hut: mb => { w(mb, MT.wood, () => { for (const [x, z] of [[-1.5, -1.1], [1.5, -1.1], [-1.5, 1.1], [1.5, 1.1]]) mb.cone(x, 0, z, 0.1, 2.3, hex('#9a6a3e'), 8, 0.09); mb.box(0, 0.5, 1.1, 3, 0.9, 0.12, hex('#c98a4b')); mb.box(0, 0.98, 1.1, 3.3, 0.1, 0.5, hex('#e0a868')); }); w(mb, MT.straw, () => { for (let i = 0; i < 4; i++) mb.cone(0, 2.05 + i * 0.36, 0, 2.7 - i * 0.62, 0.62, hex(i % 2 ? '#e6c06a' : '#d8ad55'), 14, 1.9 - i * 0.6); }); },
    flag: mb => { w(mb, MT.paint, () => mb.cone(0, 0, 0, 0.045, 3.2, WHITE, 8, 0.035)); w(mb, MT.gloss, () => mb.ell(0, 3.24, 0, 0.08, 0.08, 0.08, hex('#ffd24d'), 6, 8)); },
    bunting: mb => w(mb, MT.cloth, () => { const N = 12; for (let i = 0; i < N; i++) { const x = -3 + i * 0.5 + 0.25, y = -0.5 * (1 - Math.pow((x) / 3, 2)), c = hex(['#ff7a5c', '#ffd24d', '#46c9b3', '#8f9cff'][i % 4]), a = [x - 0.2, y, 0], b = [x + 0.2, y, 0], d = [x, y - 0.42, 0.04]; mb.tri(a, d, b, c); mb.tri(a, b, d, c); } }),
    boat: mb => { w(mb, MT.gloss, () => mb.lathe(0, 0, 0, [[0, -0.2], [0.9, 0], [1.2, 0.5], [1.12, 0.52], [0.8, 0.12], [0, 0.05]], WHITE, 20)); w(mb, MT.wood, () => mb.cone(0, 0, 0, 0.06, 4, hex('#a9794a'), 8, 0.04)); w(mb, MT.cloth, () => { mb.tri([0, 0.8, 0.05], [0, 3.8, 0.05], [1.7, 0.9, 0.2], hex('#ff8a6b')); mb.tri([0, 3.8, 0.05], [0, 0.8, 0.05], [1.7, 0.9, 0.2], hex('#ff8a6b')); mb.tri([-0.1, 0.8, 0.05], [-1.2, 0.9, 0.2], [-0.1, 3.3, 0.05], [1, 1, 1]); mb.tri([-0.1, 0.8, 0.05], [-0.1, 3.3, 0.05], [-1.2, 0.9, 0.2], [1, 1, 1]); }); },
    gull: mb => { mb.ell(0, 0, 0, 0.12, 0.1, 0.3, [1.1, 1.1, 1.1], 6, 8); mb.ell(0, 0.05, 0.28, 0.08, 0.08, 0.1, [1.1, 1.1, 1.1], 5, 7); for (const s of [-1, 1]) { mb.tri([s * 0.06, 0.05, 0.12], [s * 0.06, 0.05, -0.12], [s * 0.9, 0.05, -0.1], hex('#dfe6ee')); mb.tri([s * 0.06, 0.05, -0.12], [s * 0.06, 0.05, 0.12], [s * 0.9, 0.05, -0.1], hex('#dfe6ee')); } },
  };
  // 選手の 頭：k 耳 c 色 h ぼうし f 顔 m 口（0 ふつう 1 わらう 2 がんばる 3 しょんぼり）
  function headMesh(k, c, h, f, m) {
    return mb => {
      const C = AVCOL[c].map(hex), B = C[0], Y = C[1], P = C[2];
      w(mb, MT.fur, () => { mb.ell(0, 0, 0, 0.35, 0.325, 0.32, B, 14, 20); mb.ell(0, -0.075, 0.115, 0.235, 0.19, 0.225, Y, 10, 16);
        if (k === 0) for (const s of [-1, 1]) { mb.ell(s * 0.265, 0.25, -0.02, 0.13, 0.13, 0.075, B, 8, 12); mb.ell(s * 0.265, 0.25, 0.035, 0.078, 0.078, 0.04, P, 6, 10); }
        else if (k === 1) for (const s of [-1, 1]) { mb.tube([[s * 0.13, 0.24, -0.02, 0.085], [s * 0.18, 0.45, -0.05, 0.105], [s * 0.24, 0.68, -0.1, 0.06]], B, 10); mb.tube([[s * 0.135, 0.29, 0.05, 0.035], [s * 0.18, 0.46, 0.035, 0.05], [s * 0.22, 0.6, -0.02, 0.025]], P, 8); }
        else if (k === 2) for (const s of [-1, 1]) { mb.cone(s * 0.225, 0.17, -0.01, 0.135, 0.3, B, 10, 0.012); mb.cone(s * 0.222, 0.19, 0.045, 0.075, 0.2, P, 8, 0.008); }
        else { for (const [x, y, z] of [[0, 0.42, -0.02], [0.08, 0.39, -0.05], [-0.07, 0.38, -0.04]]) mb.tube([[0, 0.28, 0, 0.07], [x * 0.6, 0.36, z * 0.6, 0.05], [x * 1.6, y + 0.05, z * 2, 0.012]], B, 8); } });
      w(mb, MT.gloss, () => { if (k === 3) { mb.cone(0, 0, 0, 0.001, 0.001, P, 6, 0.001); mb.tube([[0, -0.05, 0.3, 0.075], [0, -0.065, 0.4, 0.045], [0, -0.09, 0.47, 0.008]], hex('#ffa53a'), 8); } else mb.ell(0, -0.025, 0.338, 0.042, 0.03, 0.026, INK, 6, 9); });
      if (f === 3) for (const s of [-1, 1]) mb.tube([0, 1, 2, 3, 4].map(i => { const a = Math.PI * (0.15 + 0.7 * i / 4); return [s * 0.13 + Math.cos(a) * 0.05, 0.03 + Math.sin(a) * 0.035, 0.3, 0.012]; }), INK, 6);
      else { mb.eye(0.125, 0.045, 0.262, 0.62); if (f === 2) mb.tube([[-0.18, 0.05, 0.29, 0.013], [-0.13, 0.065, 0.305, 0.014], [-0.075, 0.045, 0.305, 0.013]], INK, 6); else mb.eye(-0.125, 0.045, 0.262, 0.62); }
      w(mb, MT.skin, () => { for (const s of [-1, 1]) mb.ell(s * 0.225, -0.065, 0.225, 0.052, 0.034, 0.03, P, 6, 9);
        if (k === 3 && m !== 1) return; if (m === 1) { mb.ell(0, -0.13, 0.305, 0.075, 0.056, 0.035, hex('#7a1f2b'), 7, 11); mb.ell(0, -0.155, 0.325, 0.048, 0.026, 0.02, hex('#ff7a86'), 5, 9); }
        else { const sg = m === 3 ? -1 : 1, W = m === 2 ? 0.05 : 0.062, D = m === 2 ? 0.004 : 0.026; mb.tube([[-W, -0.105 + (sg < 0 ? -D : 0), 0.318, 0.009], [0, -0.105 - (sg > 0 ? D : -0.004), 0.334, 0.011], [W, -0.105 + (sg < 0 ? -D : 0), 0.318, 0.009]], INK, 6); } });
      const red = hex('#ff5a4a'), gold = hex('#ffd24a');
      if (h === 1) w(mb, MT.cloth, () => { mb.ell(0, 0.13, -0.02, 0.345, 0.25, 0.33, red, 10, 16); mb.box(0, 0.15, 0.33, 0.42, 0.035, 0.26, hex('#d8402f'), 0.015); mb.ell(0, 0.385, -0.02, 0.035, 0.025, 0.035, [1, 1, 1], 5, 8); });
      else if (h === 2) w(mb, MT.fur, () => { mb.ell(0, 0.13, -0.02, 0.35, 0.27, 0.335, hex('#5a7fe0'), 10, 16); mb.ring(0, 0, 0, 0.001, 0.001, red); mb.lathe(0, 0.1, -0.02, [[0.33, 0], [0.38, 0.02], [0.38, 0.09], [0.34, 0.11]], [1, 1, 1], 24); mb.ell(0, 0.42, -0.02, 0.09, 0.09, 0.09, [1, 1, 1], 7, 10); });
      else if (h === 3) w(mb, [0.74, 0.42, 0.3, 0], () => { mb.lathe(0, 0.25, 0, [[0.2, 0], [0.21, 0], [0.22, 0.1], [0.2, 0.1]], gold, 24); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mb.cone(Math.cos(a) * 0.205, 0.33, Math.sin(a) * 0.205, 0.045, 0.12, gold, 6, 0.004); } });
      else if (h === 4) w(mb, MT.leaf, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; mb.ell(0.24 + Math.cos(a) * 0.065, 0.24 + Math.sin(a) * 0.065, 0.16, 0.05, 0.05, 0.03, hex('#ff7aa2'), 5, 8); } mb.ell(0.24, 0.24, 0.18, 0.035, 0.035, 0.03, gold, 5, 8); });
      else if (h === 5) w(mb, MT.cloth, () => { mb.lathe(0, 0.12, 0, [[0.325, 0], [0.352, 0.01], [0.342, 0.075], [0.31, 0.085]], [1, 1, 1], 26); mb.ell(0, 0.165, 0.335, 0.042, 0.042, 0.012, red, 6, 10); for (const s of [-1, 1]) mb.tube([[0, 0.16, -0.32, 0.03], [s * 0.08, 0.06, -0.42, 0.03], [s * 0.1, -0.08, -0.5, 0.018]], [1, 1, 1], 6); });
    };
  }
  const bodyMesh = (c, v) => mb => { const C = AVCOL[c].map(hex), V = hex(WEAR[v]); w(mb, MT.fur, () => { mb.ell(0, 0, 0, 0.235, 0.29, 0.215, C[0], 12, 18); mb.ell(0, -0.2, -0.2, 0.07, 0.07, 0.07, C[1], 6, 9); }); w(mb, MT.cloth, () => { mb.lathe(0, 0, 0, [[0.225, -0.13], [0.262, -0.1], [0.266, 0], [0.25, 0.1], [0.2, 0.19], [0.13, 0.25], [0.1, 0.25]], V, 26); mb.lathe(0, -0.13, 0, [[0.22, 0], [0.268, 0.005], [0.27, 0.04], [0.24, 0.045]], [1, 1, 1], 26); mb.lathe(0, -0.29, 0, [[0.1, 0.01], [0.2, 0.04], [0.25, 0.12], [0.255, 0.17], [0.23, 0.18]], hex('#2b3a55'), 24); mb.ell(0, 0.04, 0.262, 0.06, 0.06, 0.02, [1, 1, 1], 6, 10); }); };

  let one = null;
  function get(canvas, opt) { if (one && one.canvas === canvas) return one.ok ? one : null; one = create(canvas, opt || {}); return one && one.ok ? one : null; }
  function create(canvas, opt) {
    const GL = root.GalaxyGL; if (!GL) return { canvas, ok: false }; for (const k in DAYS) GL.LOOK['sp_' + k] = DAYS[k].look;
    let R = null; try { R = GL.create(canvas, null, { quality: opt.low ? 0 : 2, fixed: !!opt.low, preserve: !!opt.preserve }); } catch (e) { R = null; } if (!R) return { canvas, ok: false };
    const Z = R.state; Z.wide = true; Z.atmo = false; for (const k in LIB) R.mesh(k, LIB[k], k === 'bunting' || k === 'palm' || k === 'gull' || k === 'boat' ? { two: 1 } : k === 'cloud' ? { ns: 1 } : null);
    let L = null, xf = [], on = [], objs = [], parts = { n: 0, a: new Float32Array(640 * 8) }, live = [], cam = null, stat = [];
    const st = { canvas, ok: true, R, objs, get cam() { return cam; } };
    // 会場：{ day, ground:[{ surf, p, h:[半分の大きさ], rr, r（球） }], props:[[名前, x, y, z, yaw, 大きさ, 色?]], focus }
    st.load = function (v) {
      const d = DAYS[v.day || 'noon'], I = [1, 0, 0, 0, 1, 0, 0, 0, 1]; L = { id: 'sp_' + (v.day || 'noon'), sky: Object.assign({}, d.sky, v.sky || {}), deco: [], ents: [], bodies: (v.ground || []).map((g, i) => g.r ? { i, k: 's', p: g.p, r: g.r, br: g.r, sz: g.r * 2, surf: g.surf, g: g.bare ? 0 : 1 } : { i, k: 'b', p: g.p, h: g.h, rr: g.rr == null ? 0.12 : g.rr, br: len(g.h), sz: Math.max(...g.h), surf: g.surf, g: 0, m: 1 }) };
      xf = L.bodies.map(b => ({ p: b.p, R: I })); on = L.bodies.map(() => true); stat = (v.props || []).map(q => ({ m: q[0], M: yawM([q[1], q[2], q[3]], q[4] || 0, q[5] || 1), tint: q[6] ? hex(q[6]) : null, ns: q[7] ? 1 : 0 })); live = []; R.load(L, null); cam = null; st.venue = v;
    };
    st.mesh = (n, fn, o) => R.mesh(n, fn, o); st.resize = (W, H) => R.resize(W, H); st.project = (p) => R.project(p[0], p[1], p[2]);
    st.begin = function () { objs.length = 0; for (const o of stat) objs.push({ m: o.m, M: o.M, tint: o.tint, ns: o.ns }); return st; };
    st.put = function (m, M, o) { const q = Object.assign({ m, M }, o || {}); if (typeof q.tint === 'string') q.tint = hex(q.tint); objs.push(q); return q; };
    st.shadow = (x, y, z, r, a) => objs.push({ m: 'shadow', M: yawM([x, y + 0.02, z], 0, r), a: a == null ? 0.5 : a, cv: 0 });
    // 2点の あいだに ふし（関節の 玉つき）
    const seg = (a, b, r, tint, m) => { const d = sub(b, a), l = len(d) || 0.001; objs.push({ m: m || 'limb', M: mat(a, d, null, [r, r, l]), tint }); }; st.seg = (a, b, r, c, m) => seg(a, b, r, typeof c === 'string' ? hex(c) : c, m);
    const ballAt = (p, r, tint, m) => objs.push({ m: m || 'furball', M: mat(p, [0, 0, 1], [0, 1, 0], r), tint });
    // 2ふしの IK：つけね a、先 b、長さ l1 l2、ひじの向き h
    const bend = (a, b, l1, l2, h) => { let d = sub(b, a), D = len(d); const mx = (l1 + l2) * 0.998; if (D > mx) { d = mulS(d, mx / D); b = add(a, d); D = mx; } const x = (l1 * l1 - l2 * l2 + D * D) / (2 * Math.max(D, 0.001)), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = nrm(d); let k = sub(h, mulS(n, dot(h, n))); k = nrm(len(k) < 0.01 ? cross(n, [0, 0, 1]) : k); return [add(add(a, mulS(n, x)), mulS(k, y)), b]; };
    // 選手：o = { av:{k,c,h,f}, wear, p 足もと, yaw, s, hip 腰の高さ, lean:[前, 横], turn 上体のひねり, look:[横, 縦], hL, hR 手（体の座標。左が +x、前が +z）, fL, fR 足, elL, elR ひじの向き, mouth, eye }
    st.athlete = function (o) {
      const av = o.av || { k: 0, c: 0, h: 0, f: 0 }, k = (av.k | 0) % 4, c = (av.c | 0) % 8, h = (av.h | 0) % 6, f = (av.f | 0) % 4, m = o.mouth | 0, v = o.wear == null ? (c + 3) % 8 : o.wear % 8, s = o.s || 1, hip = o.hip == null ? 0.4 : o.hip, ln = o.lean || [0, 0], fur = hex(AVCOL[c][0]), C2 = hex(AVCOL[c][1]);
      const hn = 'ath_h' + [k, c, h, f, m].join('_'), bn = 'ath_b' + c + '_' + v; R.mesh(hn, headMesh(k, c, h, f, m)); R.mesh(bn, bodyMesh(c, v));
      const B = yawM(o.p, o.yaw || 0, s), up = nrm([Math.sin(ln[1]), Math.cos(ln[0]) * Math.cos(ln[1]), Math.sin(ln[0])]), tw = o.turn || 0, BF = mat([o.hx || 0, hip, o.hz || 0], [Math.sin(tw), 0, Math.cos(tw)], up, 1), BM = mulM(B, BF), sh = x => at(BM, [x * 0.215, 0.38, 0.01]), hipP = x => at(B, [(o.hx || 0) + x * 0.115, hip + 0.02, o.hz || 0]);
      objs.push({ m: bn, M: mulM(BM, mat([0, 0.22, 0], [0, 0, 1], [0, 1, 0], 1)) });
      const lk = o.look || [0, 0], HM = mulM(BM, mat([0, 0.79 + (o.bob || 0), 0.03], [Math.sin(lk[0]) * Math.cos(lk[1]), Math.sin(lk[1]), Math.cos(lk[0]) * Math.cos(lk[1])], [0, 1, 0], 1)); objs.push({ m: hn, M: HM, ey: [o.eye == null ? 1 : o.eye, 0, 0] });
      const dn = dirOf(BM, [0, -0.7, -0.6]), out = { head: HM, body: BM, hands: [] };
      for (const [sg, H, el] of [[1, o.hL || [0.34, hip + 0.08, 0.06], o.elL], [-1, o.hR || [-0.34, hip + 0.08, 0.06], o.elR]]) { const a = sh(sg), t = at(B, H), e = el ? dirOf(B, el) : [dn[0] + BM[0] * sg * 0.4, dn[1], dn[2] + BM[2] * sg * 0.4], q = bend(a, t, 0.27 * s, 0.27 * s, e), sl = hex(WEAR[v]), E1 = mixV(a, q[0], 0.62); ballAt(a, 0.088 * s, sl); seg(a, E1, 0.085 * s, sl); seg(E1, q[0], 0.066 * s, fur); ballAt(q[0], 0.066 * s, fur); seg(q[0], q[1], 0.066 * s, fur); ballAt(q[1], 0.092 * s, C2); out.hands.push(q[1]); }
      for (const [sg, F] of [[1, o.fL || [0.14, 0, 0.02]], [-1, o.fR || [-0.14, 0, 0.02]]]) { const a = hipP(sg), t = at(B, [F[0], F[1] + 0.1, F[2]]), q = bend(a, t, 0.21 * s, 0.21 * s, dirOf(B, [sg * 0.2, 0.1, 1])); seg(a, q[0], 0.095 * s, hex('#2b3a55')); ballAt(q[0], 0.08 * s, fur); seg(q[0], q[1], 0.076 * s, fur); objs.push({ m: 'glossball', M: mat(add(q[1], dirOf(B, [0, -0.035, 0.05])), dirOf(B, [0, F[3] || 0, 1]), [0, 1, 0], [0.09 * s, 0.065 * s, 0.14 * s]), tint: hex(av.shoe || '#ffffff') }); }
      if (!o.air) st.shadow(o.p[0], o.sy == null ? o.p[1] : o.sy, o.p[2], 0.5 * s, 0.42); return out;
    };
    // 光る粒・紙ふぶき
    st.burst = function (p, o) { o = o || {}; for (let i = 0; i < (o.n || 16) && live.length < 600; i++) { const a = Math.random() * TAU, u = Math.random() * 2 - 1, q = Math.sqrt(1 - u * u), v = (o.v || 3) * (0.4 + Math.random() * 0.8), c = hex((o.cols || ['#ffd24d', '#ff8a6b', '#7fe0ff', '#fff6d0'])[i % (o.cols || [1, 1, 1, 1]).length]); live.push({ p: p.slice(), v: [Math.cos(a) * q * v + (o.dir ? o.dir[0] : 0), u * v + (o.up == null ? 1.6 : o.up) + (o.dir ? o.dir[1] : 0), Math.sin(a) * q * v + (o.dir ? o.dir[2] : 0)], g: o.g == null ? 6 : o.g, t: 0, T: (o.life || 0.8) * (0.6 + Math.random() * 0.7), s: (o.size || 0.14) * (0.6 + Math.random() * 0.8), c, k: o.glow == null ? 0.7 : o.glow }); } };
    st.update = function (dt) { for (const q of live) { q.t += dt; q.v[1] -= q.g * dt; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; } live = live.filter(q => q.t < q.T && q.p[1] > -3); };
    // カメラ：to = { p, at, fov, roll }。ease で なめらかに おいかける（0 = すぐ）
    st.look = function (to, dt, ease) { if (!cam || !ease) cam = { p: to.p.slice(), at: to.at.slice(), fov: to.fov || 0.9, roll: to.roll || 0 }; else { const k = 1 - Math.exp(-ease * dt); cam.p = mixV(cam.p, to.p, k); cam.at = mixV(cam.at, to.at, k); cam.fov = lerp(cam.fov, to.fov || 0.9, k); cam.roll = lerp(cam.roll, to.roll || 0, k); } };
    let adaptMs = 0; // 画質の かえどきは 描く まえに（描いた あとに かえると、画面が 消えて 1コマ 黒くなる）
    st.render = function (t, focus) {
      if (adaptMs) { R.adapt(adaptMs); adaptMs = 0; }
      parts.n = 0; for (const q of live) { const k = 1 - q.t / q.T, o = parts.n * 8, a = parts.a; a[o] = q.p[0]; a[o + 1] = q.p[1]; a[o + 2] = q.p[2]; a[o + 3] = q.s; a[o + 4] = q.c[0] * k * q.k; a[o + 5] = q.c[1] * k * q.k; a[o + 6] = q.c[2] * k * q.k; a[o + 7] = 1; parts.n++; }
      const f = nrm(sub(cam.at, cam.p)); let r = nrm(cross(f, [0, 1, 0])), u = cross(r, f); if (cam.roll) u = add(mulS(u, Math.cos(cam.roll)), mulS(r, Math.sin(cam.roll)));
      const fov = Z.aspect < 1.1 ? 2 * Math.atan(Math.tan(cam.fov / 2) * Math.min(1.75, 1.1 / Z.aspect)) : cam.fov; R.render({ cam: { p: cam.p, f, u, fov }, t, xf, on, objs, parts, focus: focus ? { p: focus.p, r: focus.r || 9 } : { p: cam.at, r: 11 } });
    };
    st.adapt = ms => { adaptMs = ms; }; st.free = () => { live = []; objs.length = 0; }; st.setLow = lo => R.setQuality(lo ? 0 : 2, !!lo);
    return st;
  }
  // 会場で よく使う ならべもの：海ぞいの 草地。w 幅・d 奥ゆき
  function meadow(o) {
    o = o || {}; const g = [{ surf: 'water', p: [0, -3.2, -120], h: [320, 2, 320], rr: 0.1 }, { surf: 'sand', p: [0, -1.55, -(o.d || 40) / 2], h: [(o.w || 30) + 5, 1.2, (o.d || 40) / 2 + 13], rr: 1.1 }, { surf: 'grass', p: [0, -1.2, -(o.d || 40) / 2 + 1], h: [o.w || 30, 1.2, (o.d || 40) / 2 + 9], rr: 0.8 }];
    for (const [x, y, z, r] of o.hills || [[-70, -26, -150, 40], [-25, -34, -175, 46], [60, -30, -165, 42], [105, -30, -120, 38]]) g.push({ surf: 'grass', p: [x, y, z], r }); return g;
  }
  const SportsStage = { get, meadow, headMesh, DAYS, AVCOL, WEAR, hex, mat, yawM, mulM, at, dirOf, add, sub, mulS, nrm, len, cross, dot, mixV, lerp, clamp, MT, w };
  if (typeof module !== 'undefined' && module.exports) module.exports = SportsStage; else root.SportsStage = SportsStage;
})(typeof window !== 'undefined' ? window : this);
