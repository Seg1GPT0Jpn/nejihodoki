// 指揮者ゲーム：ななめ から 見た 奏者。からだ・頭・腕・楽器を 立体の 座標で もち、向き yaw で まわして 絵に する（塗りは イラストの まま）。players.js の つづき、play2d.js の まえ
//   奏者の 座標：X＝奏者の 左、Y＝下、Z＝奏者の まえ（単位 u＝頭の 高さ、原点＝首の つけね）。yaw 0＝こちら向き、＋＝画面の 右を 向く
(function (root) {
  'use strict';
  const P = root.OrchPlayers, { limb, hand, line, curve, path, ell, lg, rg, COAT, lerp, clamp } = P, TILT = 0.2, D2 = Math.PI / 180;
  let yaw = 0, cs = 1, sn = 0; const setYaw = y => { yaw = y; cs = Math.cos(y); sn = Math.sin(y); };
  const dep = p => p[2] * cs - p[0] * sn;                                      // こちらへの 近さ
  const pr = p => [p[0] * cs + p[2] * sn, p[1] + dep(p) * TILT];               // 画面の 位置
  const add = (a, b, k) => { k = k == null ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]) || 1e-6, norm = a => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const hull = pts => { const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = q => { const r = []; q.forEach(k => { while (r.length > 1 && x(r[r.length - 2], r[r.length - 1], k) <= 0) r.pop(); r.push(k); }); r.pop(); return r; }; return h(p).concat(h(p.slice().reverse())); };
  const poly = (c, pts, col, round) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = col; c.fill(); if (round) { c.strokeStyle = col; c.lineWidth = round; c.lineJoin = 'round'; c.stroke(); } };
  // ---------- 腕：肩 → ひじ（pole の ほうへ まがる）→ 手 ----------
  function elbow(s, h, L1, L2, pole) { const d = sub(h, s), D = Math.min(len(d), (L1 + L2) * 0.998), u = norm(d), a = (L1 * L1 + D * D - L2 * L2) / (2 * D), r = Math.sqrt(Math.max(0, L1 * L1 - a * a)); let n = add(pole, u, -dot(pole, u)); n = norm(n); return add(add(s, u, a), n, r); }
  function arm3(c, V, side, h, pole, o) {
    o = o || {}; const s = [side * 0.78, 0.36, -0.02], L = o.L || 1.32, hd = add(s, norm(sub(h, s)), Math.min(len(sub(h, s)), L * 1.96)), e = elbow(s, hd, L, L * 0.97, pole), S2 = pr(s), E2 = pr(e), H2 = pr(hd), w0 = V.fem ? 0.4 : 0.5, wa = Math.atan2(H2[1] - E2[1], H2[0] - E2[0]), cx = H2[0] - Math.cos(wa) * 0.18, cy = H2[1] - Math.sin(wa) * 0.18;
    const up = () => { limb(c, S2[0], S2[1], E2[0], E2[1], w0 * 0.53, w0 * 0.42, dep(e) > dep(s) ? '#24202d' : COAT.m); c.lineCap = 'round'; c.globalAlpha = 0.5; line(c, [[S2[0], S2[1] - w0 * 0.42], [E2[0], E2[1] - w0 * 0.34]], 0.04, COAT.rim); c.globalAlpha = 1; };
    const fore = () => { limb(c, E2[0], E2[1], cx, cy, w0 * 0.42, w0 * 0.29, '#24202d'); c.globalAlpha = 0.8; line(c, [[E2[0], E2[1] - w0 * 0.16], [lerp(E2[0], cx, 0.85), lerp(E2[1], cy, 0.85) - w0 * 0.1]], 0.06, COAT.l); c.globalAlpha = 1; c.lineCap = 'butt'; line(c, [[cx - Math.cos(wa) * 0.02, cy - Math.sin(wa) * 0.02], [cx + Math.cos(wa) * 0.09, cy + Math.sin(wa) * 0.09]], w0 * 0.54, V.fem ? COAT.l : '#f4efe6'); c.lineCap = 'round'; hand(c, H2[0], H2[1], o.ha != null ? o.ha : wa, V, o.hs || 0.95, o.fist); };
    if (o.part !== 'fore') up(); if (o.part !== 'up') fore();
  }
  // ---------- からだ ----------
  function body3(c, V, stand, y0, wide, part) { // part：'l' いすと 足、'u' 胴（上だけ ゆれる）
    setYaw(y0); c.lineJoin = 'round'; c.lineCap = 'round'; const fem = V.fem, kw = wide || 0.5, near = sn > 0 ? -1 : 1; // 近い ほうの 足（右を 向くと 奏者の 右＝X−）
    if (part !== 'u') {
    if (!stand) { const st = '#2b2226', q = [[-0.62, -0.62], [0.62, -0.62], [0.62, 0.62], [-0.62, 0.62]]; q.forEach(p => line(c, [pr([p[0], 2.3, p[1]]), pr([p[0] * 1.06, 3.92, p[1] * 1.06])], 0.07, st)); poly(c, [[-0.55, 0.95], [0.55, 0.95], [0.6, 1.75], [-0.6, 1.75]].map(p => pr([p[0], p[1], -0.62])), '#33262a', 0.12); [-0.6, 0.6].forEach(x => line(c, [pr([x, 1.0, -0.66]), pr([x, 2.3, -0.6])], 0.07, st)); poly(c, hull(q.map(p => pr([p[0], 2.22, p[1]]))), '#45332f', 0.16); }
    const legs = [-near, near];
    if (fem) { const b = stand ? 4.5 : 3.82, z = stand ? 0.1 : 1.5, pts = stand ? [[-0.55, 1.7, 0], [0.55, 1.7, 0], [-0.78, b, 0.45], [0.78, b, 0.45], [-0.78, b, -0.4], [0.78, b, -0.4]] : [[-0.56, 1.75, -0.32], [0.56, 1.75, -0.32], [-0.6, 2.2, -0.3], [0.6, 2.2, -0.3], [-kw - 0.16, 1.98, z], [kw + 0.16, 1.98, z], [-kw - 0.3, b, z + 0.12], [kw + 0.3, b, z + 0.12], [-kw - 0.1, b, 0.55], [kw + 0.1, b, 0.55]]; const Q = pts.map(pr), xs = Q.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
      if (!stand) legs.forEach(s => ell(c, ...pr([s * kw, 3.9, z + 0.3]), 0.2, 0.1, '#0a090d')); c.lineWidth = 0.2; const g = lg(c, x0, 0, x1, 0, sn > 0.2 ? [COAT.d, COAT.m, '#332d3d', COAT.m] : sn < -0.2 ? [COAT.m, '#332d3d', COAT.m, COAT.d] : [COAT.d, COAT.m, '#2f2938', COAT.m, COAT.d]); poly(c, hull(Q), g, 0.2);
      c.globalAlpha = 0.5; (stand ? [-0.4, 0, 0.4] : [-0.75, -0.2, 0.35, 0.85]).forEach(k => curve(c, [pr([k * kw * 0.9, stand ? 2.3 : 2.05, stand ? 0.3 : z * 0.96]), pr([k * kw * 1.1, 2.9, z + 0.14]), pr([k * kw * 1.35, b - 0.02, z + 0.2])], 0.04, COAT.l)); if (!stand) curve(c, [pr([near * 0.45, 1.98, 0.2]), pr([near * kw, 1.92, z * 0.9])], 0.05, COAT.l); c.globalAlpha = 1;
    } else legs.forEach(s => { const dk = s === near ? '#211d29' : COAT.d; if (stand) { const h = pr([s * 0.32, 2.0, 0]), f = pr([s * 0.4, 4.3, 0]), t = pr([s * 0.46, 4.5, 0.3]); limb(c, h[0], h[1], f[0], f[1], 0.38, 0.23, dk); limb(c, f[0], f[1] + 0.12, t[0], t[1], 0.15, 0.13, '#0a090d'); return; }
      const h = pr([s * 0.34, 2.02, 0]), k = pr([s * kw, 2.1, 1.5]), f = pr([s * kw * 1.05, 3.68, 1.42]), t = pr([s * kw * 1.12, 3.86, 1.85]); limb(c, k[0], k[1] + 0.05, f[0], f[1], 0.31, 0.2, s === near ? '#1a1721' : '#0d0b12'); limb(c, h[0], h[1], k[0], k[1], 0.42, 0.34, dk); c.globalAlpha = 0.8; line(c, [[lerp(h[0], k[0], 0.35), lerp(h[1], k[1], 0.35) - 0.24], [k[0], k[1] - 0.2]], 0.09, COAT.l); c.globalAlpha = 1; limb(c, f[0], f[1] + 0.14, t[0], t[1], 0.15, 0.13, '#0a090d'); });
    } if (part === 'l') return;
    // 胴：高さごとの だ円
    const R = fem ? [[-0.1, 0.24, 0.17, 0], [0.03, 0.58, 0.24, 0], [0.28, 0.8, 0.33, 0], [0.85, 0.72, 0.46, 0.06], [1.5, 0.54, 0.34, 0], [2.15, 0.64, 0.46, -0.02]] : [[-0.1, 0.25, 0.19, 0], [0.03, 0.68, 0.27, 0], [0.28, 0.94, 0.37, 0], [0.85, 0.86, 0.47, 0.04], [1.5, 0.7, 0.42, 0.02], [2.15, 0.74, 0.5, -0.02]];
    const E = R.map(r => { const x = r[3] * sn, w = Math.hypot(r[1] * cs, r[2] * sn); return [r[0], x - w, x + w]; }), out = E.map(e => [e[1], e[0]]).concat([[0, 2.3]], E.slice().reverse().map(e => [e[2], e[0]]));
    path(c, out, true); c.fillStyle = lg(c, E[2][1], 0, E[2][2], 0.3, sn > 0.25 ? [COAT.d, '#17141d', COAT.m, '#322c3c', COAT.m] : sn < -0.25 ? [COAT.m, '#322c3c', COAT.m, '#17141d', COAT.d] : [COAT.d, COAT.m, '#282331', COAT.m, COAT.d]); c.fill();
    c.globalAlpha = 0.7; curve(c, [E[0], E[1], E[2]].map(e => [e[1] + 0.02, e[0] + 0.02]), 0.045, COAT.rim); curve(c, [E[0], E[1], E[2]].map(e => [e[2] - 0.02, e[0] + 0.02]), 0.045, COAT.rim); c.globalAlpha = 1;
    // まえの 面の うえの 点 → 画面（見えない ところは りんかくで とめる）
    const at = y => { let i = 0; while (i < R.length - 2 && y > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; };
    const F = (X, y) => { const [w, d, z] = at(y); let f = Math.asin(clamp(X / w, -1, 1)); const lim = Math.PI / 2 - 0.02, a0 = Math.atan2(-sn * w, cs * d); f = clamp(f, a0 - lim, a0 + lim); return [w * Math.sin(f) * cs + (z + d * Math.cos(f)) * sn, y]; }; // 円の 上の 角度 f
    c.save(); path(c, out, true); c.clip();
    if (fem) { c.fillStyle = V.skin[0]; poly(c, [F(-0.36, -0.1), F(-0.3, 0.04), F(-0.14, V.neck * 0.8), F(0, V.neck), F(0.14, V.neck * 0.8), F(0.3, 0.04), F(0.36, -0.1)], V.skin[0]); if (V.jewel) for (let i = -3; i <= 3; i++) { const p = F(i * 0.07, 0.03 + 0.09 * (1 - i * i / 9)); ell(c, p[0], p[1], 0.027, 0.027, '#fff4dc'); } curve(c, [F(-0.3, 0.9), F(0, 1.0), F(0.3, 0.9)], 0.03, COAT.l); }
    else { poly(c, [F(-0.24, -0.1), F(0.24, -0.1), F(0.19, 0.5), F(0, 1.35), F(-0.19, 0.5)], '#f6f1e8'); [0.34, 0.52, 0.7].forEach(y => { const p = F(0, y); ell(c, p[0], p[1], 0.02, 0.022, '#b9a98c'); }); [-1, 1].forEach(s => { poly(c, [F(s * 0.22, -0.1), F(s * 0.5, 0.32), F(s * 0.37, 0.46), F(s * 0.43, 0.55), F(s * 0.02, 1.4), F(s * 0.18, 0.5)], s * sn > 0 ? '#241f2c' : '#332d3d'); c.globalAlpha = 0.6; line(c, [F(s * 0.5, 0.32), F(s * 0.37, 0.46), F(s * 0.43, 0.55)], 0.025, '#5d5468'); c.globalAlpha = 1; }); }
    c.restore(); if (!fem) { const m = F(0, 0.02), a = F(-0.19, 0.02)[0], b = F(0.19, 0.02)[0]; [a, b].forEach(x => poly(c, [m, [x, -0.07], [x, 0.11]], '#fffaf0', 0.01)); ell(c, m[0], m[1], 0.045, 0.055, '#d8cdbb'); }
  }
  // ---------- 頭：高さごとの だ円 [y, 横の 半径, まんなかの Z, 奥ゆきの 半径] ----------
  const HEAD = [[-1.13, 0.05, -0.06, 0.06], [-1.06, 0.22, -0.07, 0.25], [-0.96, 0.32, -0.07, 0.37], [-0.82, 0.37, -0.06, 0.42], [-0.68, 0.38, -0.03, 0.4], [-0.55, 0.365, 0.01, 0.355], [-0.42, 0.33, 0.07, 0.29], [-0.3, 0.24, 0.13, 0.235], [-0.21, 0.13, 0.19, 0.16], [-0.17, 0.04, 0.22, 0.06]];
  const TOP = { side: a => -0.9 + 0.09 * a * a - 0.05 * a, up: a => -0.97 + 0.13 * a * a, fringe: a => -0.81 + 0.03 * Math.cos(a * 9), part: a => -1.03 + 0.26 * Math.pow(Math.abs(a - 0.12), 1.2) };
  function head3(c, V, look, mood, blow, eye, y0) {
    setYaw(y0); const S = V.skin, H = V.hair, d = (1 - look) * 0.055, fem = V.fem, st = V.style, W = fem ? 0.965 : 1; c.lineCap = 'round'; c.lineJoin = 'round';
    const row = y => { let i = 0; while (i < HEAD.length - 2 && y > HEAD[i + 1][0]) i++; const a = HEAD[i], b = HEAD[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [lerp(a[1], b[1], t) * W, lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; };
    const ext = (w, z, r) => { const m = Math.hypot(w * cs, r * sn); return [z * sn - m, z * sn + m]; };
    const F = (deg, y, o) => { const [w, z, r] = row(y), a0 = Math.atan2(-sn * w, cs * r), f = clamp(deg * D2, a0 - 1.56, a0 + 1.56); return [(w + (o || 0)) * Math.sin(f) * cs + (z + (r + (o || 0)) * Math.cos(f)) * sn, y]; };
    const X = (x, z) => x * cs + z * sn, vis = (x, z) => z * cs - x * sn;
    const cap = (rows, g, col) => { const e = rows.map(r => [r[0], ...ext(r[1] + g, r[2], r[3] + g)]); path(c, e.map(q => [q[1], q[0]]).concat(e.slice().reverse().map(q => [q[2], q[0]])), true); c.fillStyle = col; c.fill(); };
    const hg = lg(c, X(-0.4, 0), -1.2, X(0.4, 0), -0.6, [H[0], H[1], H[0], H[0]]);
    // うしろの 髪
    if (st === 'long') cap([[-1.0, 0.34, -0.1, 0.36], [-0.6, 0.45, -0.1, 0.42], [-0.1, 0.46, -0.16, 0.34], [0.3, 0.4, -0.2, 0.26], [0.42, 0.2, -0.22, 0.14]], 0.03, H[0]); if (st === 'bob') cap([[-1.0, 0.34, -0.1, 0.36], [-0.6, 0.45, -0.08, 0.42], [-0.28, 0.44, -0.08, 0.38], [-0.13, 0.34, -0.1, 0.3]], 0.03, H[0]);
    if (st === 'bun') ell(c, X(0, -0.34), -1.2, 0.2, 0.19, H[0]); if (st === 'tail') { const a = X(0, -0.44); curve(c, [[a, -0.95], [a - sn * 0.2, -0.65], [a - sn * 0.14, -0.1], [a - sn * 0.02, 0.25]], 0.2, H[0]); }
    // 首
    c.fillStyle = S[1]; const n0 = X(0, -0.06), n1 = X(0, 0.02); c.beginPath(); c.moveTo(n0 - 0.17, -0.45); c.lineTo(n1 - 0.19, 0.02); c.quadraticCurveTo(n1, 0.13, n1 + 0.19, 0.02); c.lineTo(n0 + 0.18, -0.45); c.fill();
    cap(HEAD.filter(r => r[0] < -0.35), 0.0, H[0]); // 耳より うしろの 髪
    cap([[-1.2, 0.1, -0.07, 0.12], [-1.1, 0.25, -0.08, 0.28], [-0.96, 0.33, -0.08, 0.38], [-0.8, 0.37, -0.08, 0.42], [-0.64, 0.37, -0.1, 0.36], [-0.5, 0.33, -0.13, 0.28], [-0.4, 0.22, -0.16, 0.2]], 0.045, hg);
    // 顔：まえの 面（おでこの はえぎわ → ほほ → あご）
    const TP = TOP[{ short: 'side', grey: 'side', up: 'up', crop: 'fringe', long: 'part', bob: 'fringe', bun: 'up', tail: 'side' }[st]], pts = []; for (let a = -76; a <= 76; a += 8) pts.push(F(a, TP(a / 76))); [-0.62, -0.52].forEach(y => pts.push(F(84, y))); [-0.42, -0.33, -0.25, -0.19].forEach(y => pts.push(F(88, y))); pts.push([X(0, 0.24), -0.165]); [-0.19, -0.25, -0.33, -0.42].forEach(y => pts.push(F(-88, y))); [-0.52, -0.62].forEach(y => pts.push(F(-84, y)));
    c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); const fx = X(0, 0.3); c.fillStyle = rg(c, fx - 0.08, -0.72, 0.05, 0.72, [S[2], S[0], S[0], S[1]]); c.fill(); c.strokeStyle = S[0]; c.lineWidth = 0.02; c.stroke();
    // 耳
    [-1, 1].forEach(s => { if (vis(s * 0.37, -0.02) > -0.12 && st !== 'long' && st !== 'bob') { const x = X(s * 0.375, -0.03), w = 0.05 + 0.03 * Math.abs(sn); ell(c, x, -0.6, w, 0.095, S[1]); ell(c, x + 0.008 * s, -0.605, w * 0.62, 0.065, S[0]); } });
    // 顔の 中：見える ぶんだけ 横に ちぢめる
    const sc = (x, z) => clamp(vis(x, z) / Math.hypot(x, z), 0, 1);
    [-1, 1].forEach(s => { const k = sc(s * 0.24, 0.26), x = X(s * 0.24, 0.27); if (k < 0.1) return; if (blow > 0) ell(c, x, -0.42 + d, (0.11 * blow + 0.02) * (0.5 + 0.5 * k), 0.1, S[0]); c.globalAlpha = 0.28; ell(c, x, -0.47 + d, 0.085 * k, 0.05, '#e8806a'); c.globalAlpha = 1; });
    const ey = -0.625 + d * 1.2, ink = '#33211c';
    [-1, 1].forEach(s => { const k = Math.pow(sc(s * 0.165, 0.335), 0.75), x = X(s * 0.165, 0.335); if (k < 0.12) return; c.save(); c.translate(x, 0); c.scale(k, 1);
      if (!eye || look < 0.5) { curve(c, [[-0.078, ey + (eye ? 0.012 : 0)], [0, ey + (eye ? 0.045 : 0.03)], [0.078, ey + (eye ? 0.012 : 0)]], fem ? 0.036 : 0.03, ink); if (fem) line(c, [[s * 0.07, ey + 0.02], [s * 0.105, ey + 0.045]], 0.022, ink); }
      else { const g = clamp(-sn * 0.02, -0.02, 0.02); ell(c, 0, ey, 0.072, 0.052, '#fffaf4'); ell(c, g, ey + 0.002, 0.042, 0.05, V.iris); ell(c, g, ey + 0.004, 0.022, 0.028, '#150d0b'); ell(c, g + 0.014, ey - 0.018, 0.012, 0.012, '#fff'); curve(c, [[-0.08, ey - 0.012], [0, ey - 0.06], [0.08, ey - 0.014]], fem ? 0.032 : 0.024, ink); if (fem) line(c, [[s * 0.07, ey - 0.02], [s * 0.112, ey - 0.052]], 0.022, ink); }
      curve(c, [[-s * 0.075, ey - 0.128 - mood * 0.008], [s * 0.02, ey - 0.158 - Math.max(0, mood) * 0.015], [s * 0.1, ey - 0.13]], fem ? 0.024 : 0.034, st === 'grey' ? '#7d7a7f' : H[0]); c.restore(); });
    // 鼻：横を 向く ほど 高く 見える
    const nb = X(0, 0.37), nt = X(0, 0.475), nu = X(0, 0.365), as = Math.abs(sn); if (as > 0.22) { c.fillStyle = S[0]; c.beginPath(); c.moveTo(nb - sn * 0.05, -0.64 + d); c.quadraticCurveTo(nb + sn * 0.02, -0.56 + d, nt, -0.48 + d); c.quadraticCurveTo(nt + sn * 0.01, -0.435 + d, nu, -0.425 + d); c.lineTo(nb - sn * 0.12, -0.44 + d); c.closePath(); c.fill(); }
    c.globalAlpha = 0.6; if (as > 0.22) curve(c, [[nt, -0.475 + d], [nt - sn * 0.02, -0.435 + d], [nu - sn * 0.03, -0.425 + d]], 0.02, S[1]); else curve(c, [[X(0.012, 0.4), -0.56 + d], [X(0.042, 0.44), -0.455 + d], [X(-0.004, 0.42), -0.435 + d]], 0.02, S[1]); c.globalAlpha = 1; ell(c, X(-0.01, 0.42), -0.49 + d, 0.018, 0.034, S[2]);
    if (V.beard) { c.fillStyle = H[0]; c.globalAlpha = 0.92; const q = []; for (let a = -78; a <= 78; a += 13) q.push(F(a, -0.36 - 0.1 * Math.pow(Math.abs(a) / 78, 2), 0.01)); [-0.33, -0.24, -0.17].forEach(y => q.push(F(100, y, 0.012))); [-0.17, -0.24, -0.33].forEach(y => q.push(F(-100, y, 0.012))); poly(c, q, H[0], 0.02); c.globalAlpha = 1; }
    const my = -0.325 + d, mk = Math.max(0.35, cs), mx = X(0, 0.355); if (blow > 0) ell(c, mx, my, 0.045 * mk, 0.034, '#b5594d'); else { const w = (0.08 + Math.max(0, mood) * 0.025) * mk; curve(c, [[mx - w, my - Math.max(0, mood) * 0.02], [mx, my + 0.012 + mood * 0.018], [mx + w, my - Math.max(0, mood) * 0.02]], fem ? 0.036 : 0.026, fem ? '#c4524e' : V.beard ? '#c07868' : '#a65a4a'); }
    if (V.glass) [-1, 1].forEach(s => { const k = Math.pow(sc(s * 0.165, 0.335), 0.75), x = X(s * 0.165, 0.36); if (k < 0.12) return; c.strokeStyle = '#3a2d2a'; c.lineWidth = 0.02; c.beginPath(); c.roundRect(x - 0.105 * k, ey - 0.075, 0.21 * k, 0.15, 0.06 * k); c.stroke(); if (vis(s * 0.37, 0) > 0) line(c, [[x + s * 0.105 * k, ey - 0.03], [X(s * 0.375, 0), ey - 0.03]], 0.018, '#3a2d2a'); });
    // 顔の よこに たれる 髪、つや
    if (st === 'long' || st === 'bob') { const b = st === 'long' ? 0.2 : -0.22; [-1, 1].forEach(s => { if (vis(s * 0.4, 0.08) < -0.16) return; const a = X(s * 0.36, 0.16), e = X(s * 0.43, -0.12); path(c, [[a, -0.95], [a + (a - e) * 0.12, -0.6], [a, b], [e, b + 0.06], [e + (e - a) * 0.1, -0.5]], true); c.fillStyle = H[0]; c.fill(); c.globalAlpha = 0.4; curve(c, [[lerp(a, e, 0.5), -0.85], [lerp(a, e, 0.45), -0.5], [lerp(a, e, 0.5), b - 0.05]], 0.03, H[1]); c.globalAlpha = 1; }); }
    c.globalAlpha = 0.5; curve(c, [[X(-0.24, 0.1), -1.07], [X(-0.03, 0.14), -1.15], [X(0.2, 0.1), -1.09]], 0.035, H[1]); c.globalAlpha = 1;
  }
  // ---------- 面に かいた 絵を 立体に おく：o＝原点、U＝絵の x、Vv＝絵の y（どちらも 長さ 1）、厚み T（U×Vv の うら へ） ----------
  function plane(c, o, U, Vv, fn) { const O = pr(o), a = pr(U), b = pr(Vv); c.save(); c.transform(a[0], a[1], b[0], b[1], O[0], O[1]); fn(c); c.restore(); }
  root.OrchRig = { setYaw, pr, dep, add, sub, norm, cross, dot, len, mix, arm3, body3, head3, plane, elbow, get yaw() { return yaw; } };
})(typeof window !== 'undefined' ? window : globalThis);
