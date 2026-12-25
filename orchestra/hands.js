// 指揮者ゲーム：指揮者（あなた）の 手。手の甲が 見える。window.OrchHands
//   手の 単位＝手の はば、原点＝手くび、指さきは −y。pose：指ごとの [ひろがり（ラジアン）, のび 0..1] と 親指。pose どうしは なめらかに まざる
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const SKIN = { m: '#eec2a0', d: '#c98d6b', l: '#ffe2cb', o: '#99583b', nail: '#f8d6c6' };
  // 指：つけねの 位置、長さ、太さ（人さし・中・薬・小。親指は x− の がわ）
  const FING = [[-0.355, -0.98, 0.84, 0.275], [-0.112, -1.05, 0.93, 0.28], [0.135, -1.02, 0.86, 0.268], [0.355, -0.9, 0.67, 0.236]];
  // [人さし, 中, 薬, 小] の 角度と のび、親指の 角度と のび、手くびの かたむき
  const POSE = {
    grip: { f: [[-0.32, 0.46], [-0.08, 0.2], [0.02, 0.14], [0.1, 0.14]], t: [-0.02, 0.9], w: 0 },
    relax: { f: [[-0.07, 0.76], [-0.01, 0.74], [0.05, 0.7], [0.13, 0.66]], t: [-0.32, 0.9], w: 0.05 },
    open: { f: [[-0.17, 0.98], [-0.04, 1.0], [0.08, 0.97], [0.25, 0.94]], t: [-0.62, 1.0], w: -0.12 },
    calm: { f: [[-0.05, 0.6], [0.0, 0.6], [0.05, 0.58], [0.12, 0.54]], t: [-0.2, 0.8], w: 0.2 },
    point: { f: [[-0.04, 1.0], [0.04, 0.42], [0.08, 0.34], [0.14, 0.32]], t: [0.0, 0.8], w: 0 },
    fist: { f: [[-0.04, 0.3], [0.0, 0.27], [0.04, 0.27], [0.1, 0.28]], t: [0.08, 0.75], w: 0 },
  };
  const clone = p => ({ f: p.f.map(q => q.slice()), t: p.t.slice(), w: p.w });
  const blend = (a, b, k) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) a.f[i][j] += (b.f[i][j] - a.f[i][j]) * k; for (let j = 0; j < 2; j++) a.t[j] += (b.t[j] - a.t[j]) * k; a.w += (b.w - a.w) * k; return a; };
  // 1本の 指：3つの ふしを 先へ ほそく。まげると ふしが 向こうへ 折れて みじかく 見える
  function finger(c, x, y, a, L, w, ext, shade) {
    const seg = [0.46, 0.3, 0.24], bend = 1 - ext,  p = [[x, y]]; let ang = a; seg.forEach((s, i) => { const f = s * L * Math.max(0.02, 1 - bend * [0.62, 1.05, 1.15][i]); ang += bend * -a * 0.35; const q = p[i]; p.push([q[0] + Math.sin(ang) * f, q[1] - Math.cos(ang) * f]); });
    const W = [w, w * 0.94, w * 0.86, w * 0.74], side = i => { const u = p[Math.min(3, i + 1)], v = p[Math.max(0, i - 1)], d = Math.atan2(u[1] - v[1], u[0] - v[0]); return [Math.cos(d + Math.PI / 2) * W[i] / 2, Math.sin(d + Math.PI / 2) * W[i] / 2]; };
    const shape = () => { c.beginPath(); const l = [], r = []; p.forEach((q, i) => { const s = side(i); l.push([q[0] - s[0], q[1] - s[1]]); r.push([q[0] + s[0], q[1] + s[1]]); }); c.moveTo(l[0][0], l[0][1]); for (let i = 1; i < 4; i++) c.quadraticCurveTo(lerp(l[i - 1][0], l[i][0], 0.5), lerp(l[i - 1][1], l[i][1], 0.5), l[i][0], l[i][1]); const e = Math.atan2(p[3][1] - p[2][1], p[3][0] - p[2][0]) || -1.57; const te = Math.hypot(p[3][0] - p[2][0], p[3][1] - p[2][1]) < 1e-4 ? -1.57 : e; c.arc(p[3][0], p[3][1], W[3] / 2, te - Math.PI / 2, te + Math.PI / 2); for (let i = 3; i >= 0; i--) c.lineTo(r[i][0], r[i][1]); c.closePath(); };
    const n = side(1), g = c.createLinearGradient(p[1][0] - n[0], p[1][1] - n[1], p[1][0] + n[0], p[1][1] + n[1]); g.addColorStop(0, SKIN.d); g.addColorStop(0.3, SKIN.m); g.addColorStop(0.62, SKIN.l); g.addColorStop(1, SKIN.d); shape(); c.fillStyle = g; c.fill(); if (shade) { c.fillStyle = 'rgba(140,70,40,' + shade + ')'; c.fill(); } c.strokeStyle = SKIN.o; c.globalAlpha = 0.5; c.lineWidth = 0.022; c.stroke(); c.globalAlpha = 1;
    // 関節の しわ と つめ
    if (ext > 0.45) { c.lineWidth = 0.018; c.strokeStyle = 'rgba(150,85,60,.34)'; [1, 2].forEach(i => { const s = side(i), q = p[i]; c.beginPath(); c.moveTo(q[0] - s[0] * 0.42, q[1] - s[1] * 0.42); c.quadraticCurveTo(q[0], q[1] - 0.025, q[0] + s[0] * 0.42, q[1] + s[1] * 0.42); c.stroke(); }); }
    if (ext > 0.62) { const q = p[3], e = Math.atan2(p[3][1] - p[2][1], p[3][0] - p[2][0]); c.save(); c.translate(q[0], q[1]); c.rotate(e + Math.PI / 2); c.scale(1, clamp((ext - 0.4) * 1.8, 0.4, 1)); c.fillStyle = SKIN.nail; c.beginPath(); c.roundRect(-w * 0.21, -w * 0.3, w * 0.42, w * 0.5, w * 0.2); c.fill(); c.strokeStyle = 'rgba(170,105,80,.4)'; c.lineWidth = 0.014; c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-w * 0.07, -w * 0.08, w * 0.06, w * 0.14, 0, 0, TAU); c.fill(); c.restore(); }
    return p;
  }
  // 手 ぜんたい。baton があれば にぎっている 棒も：{ ang 棒の 角度（手の 中で）, len }
  function hand(c, pose, baton) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const stick = () => { c.save(); c.translate(-0.5, -1.16); c.rotate(baton.ang); const L = baton.len; let g = c.createLinearGradient(-0.05, 0, 0.05, 0); g.addColorStop(0, '#d9cdb6'); g.addColorStop(0.5, '#fffdf6'); g.addColorStop(1, '#b9ab92'); c.fillStyle = g; c.beginPath(); c.moveTo(-0.048, 0.1); c.lineTo(-0.014, -L); c.lineTo(0.014, -L); c.lineTo(0.048, 0.1); c.closePath(); c.fill(); g = c.createLinearGradient(-0.14, 0, 0.14, 0); g.addColorStop(0, '#8a5327'); g.addColorStop(0.4, '#e9b678'); g.addColorStop(1, '#7a441c'); c.fillStyle = g; c.beginPath(); c.moveTo(-0.04, -0.34); c.bezierCurveTo(-0.06, -0.1, -0.11, 0.1, -0.13, 0.32); c.bezierCurveTo(-0.13, 0.55, 0.13, 0.55, 0.13, 0.32); c.bezierCurveTo(0.11, 0.1, 0.06, -0.1, 0.04, -0.34); c.closePath(); c.fill(); c.restore(); };
    if (baton) stick();
    // まげた 指ほど 奥：小→人さし の 順に かく
    [3, 2, 1, 0].forEach(i => { const F = FING[i], q = pose.f[i]; finger(c, F[0], F[1] + 0.06, q[0], F[2], F[3], clamp(q[1], 0.1, 1), i ? 0.06 + 0.12 * (1 - q[1]) : 0); });
    // 親指：つけねは 甲の 下に もぐる
    { const [ta, te] = pose.t, bx = -0.12, by = -0.32, a1 = ta - 0.62, mx = bx + Math.sin(a1) * 0.5, my = by - Math.cos(a1) * 0.5, a2 = ta - 0.02, l2 = 0.5 * te, ex = mx + Math.sin(a2) * l2, ey = my - Math.cos(a2) * l2, n = (a, w) => [Math.cos(a) * w, Math.sin(a) * w], A = n(a1, 0.19), M = n((a1 + a2) / 2, 0.158), E = n(a2, 0.115); c.beginPath(); c.moveTo(bx - A[0], by - A[1]); c.quadraticCurveTo(lerp(bx, mx, 0.6) - A[0] * 0.75, lerp(by, my, 0.6) - A[1] * 0.75, mx - M[0], my - M[1]); c.quadraticCurveTo(lerp(mx, ex, 0.55) - M[0] * 1.02, lerp(my, ey, 0.55) - M[1] * 1.02, ex - E[0], ey - E[1]); c.arc(ex, ey, 0.115, a2 + Math.PI, a2); c.quadraticCurveTo(lerp(mx, ex, 0.45) + M[0] * 0.95, lerp(my, ey, 0.45) + M[1] * 0.95, mx + M[0], my + M[1]); c.lineTo(bx + A[0], by + A[1]); c.closePath(); const g = c.createLinearGradient(mx - M[0] * 1.15, my - M[1] * 1.15, mx + M[0] * 1.15, my + M[1] * 1.15); g.addColorStop(0, SKIN.d); g.addColorStop(0.35, SKIN.m); g.addColorStop(0.6, SKIN.l); g.addColorStop(1, SKIN.d); c.fillStyle = g; c.fill(); c.strokeStyle = SKIN.o; c.globalAlpha = 0.5; c.lineWidth = 0.022; c.stroke(); c.globalAlpha = 1; c.save(); c.translate(ex, ey); c.rotate(a2); c.fillStyle = SKIN.nail; c.beginPath(); c.roundRect(-0.075, -0.09, 0.12, 0.17, 0.055); c.fill(); c.strokeStyle = 'rgba(170,105,80,.4)'; c.lineWidth = 0.014; c.stroke(); c.restore(); }
    // 手の 甲
    const palm = () => { c.beginPath(); c.moveTo(-0.3, 0.12); c.bezierCurveTo(-0.33, -0.18, -0.5, -0.45, -0.49, -0.85); c.quadraticCurveTo(-0.47, -1.1, -0.33, -1.1); c.quadraticCurveTo(-0.24, -1.09, -0.2, -1.14); c.quadraticCurveTo(-0.1, -1.2, 0.0, -1.14); c.quadraticCurveTo(0.06, -1.12, 0.12, -1.13); c.quadraticCurveTo(0.24, -1.13, 0.28, -1.04); c.quadraticCurveTo(0.46, -1.02, 0.48, -0.84); c.bezierCurveTo(0.5, -0.5, 0.34, -0.2, 0.32, 0.12); c.closePath(); };
    const g = c.createRadialGradient(0.08, -0.72, 0.05, 0, -0.55, 0.85); g.addColorStop(0, SKIN.l); g.addColorStop(0.45, SKIN.m); g.addColorStop(1, SKIN.d); palm(); c.fillStyle = g; c.fill(); c.strokeStyle = SKIN.o; c.globalAlpha = 0.6; c.lineWidth = 0.028; c.beginPath(); c.moveTo(-0.3, 0.12); c.bezierCurveTo(-0.33, -0.18, -0.5, -0.45, -0.49, -0.85); c.moveTo(0.48, -0.84); c.bezierCurveTo(0.5, -0.5, 0.34, -0.2, 0.32, 0.12); c.stroke(); c.globalAlpha = 1;
    // うすい すじ と 指の つけねの ふくらみ
    c.strokeStyle = 'rgba(185,120,90,.2)'; c.lineWidth = 0.04; FING.forEach(F => { c.beginPath(); c.moveTo(F[0] * 0.93, F[1] + 0.2); c.quadraticCurveTo(F[0] * 0.62, -0.6, F[0] * 0.42, -0.36); c.stroke(); }); FING.forEach(F => { const k = c.createRadialGradient(F[0], F[1] + 0.07, 0, F[0], F[1] + 0.07, 0.13); k.addColorStop(0, 'rgba(255,238,224,.6)'); k.addColorStop(1, 'rgba(255,238,224,0)'); c.fillStyle = k; c.beginPath(); c.arc(F[0], F[1] + 0.07, 0.13, 0, TAU); c.fill(); });
    c.restore();
  }
  // そで：ひじ → 手くび。えんび服の 黒、白い カフス、金の カフスボタン（s＝手の はば）
  function sleeve(c, ex, ey, wx, wy, s, dark) {
    const a = Math.atan2(wy - ey, wx - ex), L = Math.hypot(wx - ex, wy - ey); c.save(); c.translate(wx, wy); c.rotate(a + Math.PI / 2); let g = c.createLinearGradient(-0.45 * s, 0, 0.45 * s, 0); g.addColorStop(0, '#cfc6b8'); g.addColorStop(0.4, '#fffdf8'); g.addColorStop(1, '#bfb5a6'); c.fillStyle = g; c.beginPath(); c.moveTo(-0.41 * s, 0.0); c.quadraticCurveTo(0, 0.1 * s, 0.41 * s, 0.0); c.lineTo(0.47 * s, 0.42 * s); c.lineTo(-0.47 * s, 0.42 * s); c.closePath(); c.fill(); c.strokeStyle = 'rgba(90,75,60,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-0.41 * s, 0.0); c.quadraticCurveTo(0, 0.1 * s, 0.41 * s, 0.0); c.stroke(); c.fillStyle = '#e8b64c'; c.beginPath(); c.arc(0.33 * s, 0.17 * s, 0.055 * s, 0, TAU); c.fill(); c.fillStyle = '#fff3c8'; c.beginPath(); c.arc(0.315 * s, 0.155 * s, 0.022 * s, 0, TAU); c.fill();
    g = c.createLinearGradient(-0.7 * s, 0, 0.7 * s, 0); (dark ? ['#0b090e', '#2b2632', '#3a3342', '#1a1720', '#08070a'] : ['#17141b', '#38323f', '#4a4252', '#25212b', '#121015']).forEach((k, i) => g.addColorStop(i / 4, k)); c.fillStyle = g; c.beginPath(); c.moveTo(-0.5 * s, 0.24 * s); c.quadraticCurveTo(0, 0.34 * s, 0.5 * s, 0.24 * s); c.bezierCurveTo(0.6 * s, L * 0.4, 0.72 * s, L * 0.7, 0.82 * s, L + s); c.lineTo(-0.82 * s, L + s); c.bezierCurveTo(-0.72 * s, L * 0.7, -0.6 * s, L * 0.4, -0.5 * s, 0.24 * s); c.fill();
    c.strokeStyle = 'rgba(255,220,170,.28)'; c.lineWidth = Math.max(1, 0.03 * s); c.beginPath(); c.moveTo(-0.47 * s, 0.3 * s); c.bezierCurveTo(-0.57 * s, L * 0.4, -0.69 * s, L * 0.7, -0.78 * s, L); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.05 * s; [[0.8, -0.35, 0.2], [1.25, 0.45, -0.1], [1.8, -0.5, 0.15]].forEach(q => { if (q[0] * s > L) return; c.beginPath(); c.moveTo(q[1] * s, q[0] * s); c.quadraticCurveTo(0, (q[0] + 0.16) * s, q[2] * s, (q[0] + 0.05) * s); c.stroke(); }); c.fillStyle = '#0a080c'; [0.5, 0.72].forEach(y => { c.beginPath(); c.arc(0.36 * s, y * s, 0.05 * s, 0, TAU); c.fill(); }); c.restore();
  }
  // うごきの 状態：ばね で 追いかける（手が 急に とばない）
  // コマが とんでも はねないよう、1/90秒ずつ（長い 間は 0.5秒ぶんまで）
  function step(dt, f) { const T = Math.min(0.5, Math.max(0, dt)), n = Math.ceil(T * 90); for (let i = 0; i < n; i++) f(T / n); }
  function create() {
    const R = { x: 0, y: 0, a: 0, va: 0, tx: 0, ty: 0, on: 0 }, L = { x: 0, y: 0, a: 0, pose: clone(POSE.relax), k: 0, vx: 0, vy: 0 }, G = clone(POSE.grip); let init = false, lvl = 0.4;
    // st と 画面 → 描く。o = { W, H, px, py, scale, dark, tip: {x,y,vx,vy} or null, level, cue: {x,y} or null, left: { x, y, pose } or null, now, dt, reduced }
    function draw(c, o) {
      const { W, H, px, py } = o, s = clamp(o.scale * 0.076, 22, 56), dt = o.dt, kf = r => (init ? 1 - Math.exp(-dt * r) : 1), idle = o.reduced ? 0 : Math.sin(o.now * 1.3) * s * 0.05, blen = 2.9; lvl += (o.level - lvl) * kf(3);
      // 右手：棒の 先が さわった ところ。手は その 下、手くびは うごきに おくれて しなる
      const tipOn = !!o.tip, tx = tipOn ? o.tip.x : px + s * 0.55, ty = tipOn ? o.tip.y : py - s * 3.35 + idle; R.tx += (tx - R.tx) * (tipOn ? 1 : kf(6)); R.ty += (ty - R.ty) * (tipOn ? 1 : kf(6)); if (!init) { R.tx = tx; R.ty = ty; }
      const ex = px + Math.max(s * 2.6, W * 0.13) + (R.tx - px) * 0.35, ey = H + s * 1.9, flick = tipOn ? clamp(o.tip.vx / (o.scale * 6), -0.5, 0.5) : 0, want = clamp(Math.atan2(R.tx - ex, ey - R.ty) * 0.75 - 0.12 + flick * 0.55, -1.25, 1.0); if (init) step(dt, h => { R.va += ((want - R.a) * 190 - R.va * 21) * h; R.a = clamp(R.a + R.va * h, -1.5, 1.3); }); else R.a = want; const ang = R.a, wlen = (blen + 1.0) * s; // 棒と 手くびの むき
      const hx = R.tx - Math.sin(ang) * wlen, hy = R.ty + Math.cos(ang) * wlen; // 手くび
      const ha = ang * 0.55 + Math.atan2(hx - ex, ey - hy) * 0.45 + 0.1;
      // 左手：キュー＝その 席を 指さす／大きく＝ひらいて 上げる／小さく＝手の ひらを ふせて 下げる／ふつう＝右手の かがみ
      let pose = POSE.relax, lx, ly, la; const sw = tipOn ? clamp((o.tip.x - px) / W, -0.5, 0.5) : 0, bob = tipOn ? clamp((o.tip.y / H - 0.5), -0.5, 0.5) : 0.25;
      if (o.left) { pose = POSE[o.left.pose] || POSE.open; lx = o.left.x; ly = o.left.y; la = -0.1; }
      else if (o.cue) { pose = POSE.point; lx = px + clamp((o.cue.x - px) * 0.55, -W * 0.36, W * 0.2) - s * 0.6; ly = lerp(H * 0.88, o.cue.y, 0.3); la = clamp(Math.atan2(o.cue.x - lx, Math.max(20, ly - o.cue.y)), -0.9, 0.9); }
      else if (tipOn) { pose = lvl > 0.62 ? POSE.open : lvl < 0.3 ? POSE.calm : POSE.relax; lx = px - Math.max(s * 2.7, W * 0.15) - sw * W * 0.45; ly = H * (0.93 - 0.2 * lvl) + bob * H * 0.12; la = 0.15 + sw * 0.4; }
      else { lx = px - s * 1.7; ly = py + s * 0.35 - idle; la = 0.28; }
      ly = Math.min(ly, H - s * 0.1); if (!init) { L.x = lx; L.y = ly; L.a = la; } step(dt, h => { L.vx += ((lx - L.x) * 90 - L.vx * 17) * h; L.vy += ((ly - L.y) * 90 - L.vy * 17) * h; L.x += L.vx * h; L.y += L.vy * h; }); L.a += (la - L.a) * kf(9); blend(L.pose, pose, kf(9)); init = true;
      const g = clone(G); if (tipOn) { const p = clamp(Math.hypot(o.tip.vx, o.tip.vy) / (o.scale * 7), 0, 1); g.f[2][1] += 0.1 * (1 - p); g.f[3][1] += 0.22 * (1 - p); g.f[3][0] += 0.12 * (1 - p); } // 力を ぬくと 小指が ほどける
      const lex = px - Math.max(s * 2.6, W * 0.14) + (L.x - px) * 0.25, ley = H + s * 1.9; sleeve(c, lex, ley, L.x, L.y, s, o.dark); c.save(); c.translate(L.x, L.y); c.rotate(L.a + L.pose.w); c.scale(-s, s); hand(c, L.pose, null); c.restore();
      sleeve(c, ex, ey, hx, hy, s, o.dark); c.save(); c.translate(hx, hy); c.rotate(ha); c.scale(s, s); const bx = -0.5 * Math.cos(ha) + 1.16 * Math.sin(ha), by = -0.5 * Math.sin(ha) - 1.16 * Math.cos(ha), gx = hx + bx * s, gy = hy + by * s, dx = R.tx - gx, dy = R.ty - gy; hand(c, g, { ang: Math.atan2(dx, -dy) - ha, len: Math.hypot(dx, dy) / s }); c.restore();
      return { x: R.tx, y: R.ty };
    }
    return { draw, R, L };
  }
  root.OrchHands = { create, step, hand, sleeve, POSE, blend, clone };
})(typeof window !== 'undefined' ? window : globalThis);
