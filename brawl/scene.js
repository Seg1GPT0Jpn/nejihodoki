// おもちゃ大乱闘の「景色と演出」：ステージの背景（1回だけ描いて使い回す2枚の層）・足場の飾り・アイテム・とっておき・決着の演出。
// 見た目だけ。試合の状態は読むだけで、変えない。window.BrawlScene
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, INK = '#2a1d17';
  let E = null, H = null; // H＝art.js の道具（box, circ, ell, limb, poly, star, shade, R, CFG）
  const cache = {};
  // [空の上, 空の下, 床の上, 床の横, 板, 板の横]
  const PAL = {
    bench: ['#f6d9a0', '#c98d4e', '#f0c07a', '#a8693a', '#f7d774', '#c79a2c'], box: ['#8ec5f5', '#e3f1ff', '#f08f63', '#b9553a', '#86dcb0', '#4a9c73'],
    shelf: ['#3a2a3c', '#8c5a44', '#c98a4e', '#6e3f28', '#e3b567', '#9a7230'], track: ['#6fc0f2', '#fdf0d2', '#7cc36a', '#7a5a3e', '#ef5a52', '#a02d29'],
    house: ['#f9c9d6', '#fdf0df', '#86d3ae', '#4a9a78', '#fff0b8', '#c9a85a'], kitchen: ['#ffe9c9', '#ffc9a6', '#f6f2ea', '#b9c4cf', '#ff9d7a', '#c9583a'],
    bath: ['#bdeaf4', '#5fb8d8', '#ffffff', '#c3dce8', '#ffd95e', '#d99b28'], desk: ['#7fd0ff', '#f6fbe2', '#d9a566', '#93602f', '#ff8f6a', '#b8503a'],
    arcade: ['#1b1145', '#5a1f7a', '#4a3aa8', '#2a1f6b', '#37e0d0', '#168a92'], clock: ['#0d1438', '#4b3d7e', '#8c93b8', '#4b5078', '#d9a94a', '#8a6420'],
    field: ['#5bbcf5', '#e9f8ff', '#86d35e', '#8a6238', '#fff', '#ccc'],
  };
  const pal = th => PAL[th] || PAL.bench;
  const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const W = 1700, HH = 1100, X0 = -850, Y0 = -640; // 背景1枚の世界での大きさ
  function layer(theme, dark, far) {
    const key = theme + (dark ? 'd' : '') + (far ? 'f' : 'n'); if (cache[key]) return cache[key];
    const cv = document.createElement('canvas'), q = 1; cv.width = W * q; cv.height = HH * q; const c = cv.getContext('2d'); c.scale(q, q); c.translate(-X0, -Y0);
    const p = pal(theme), r = rng(theme.length * 977 + 13);
    if (far) { const g = c.createLinearGradient(0, Y0, 0, 420); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); c.fillStyle = g; c.fillRect(X0, Y0, W, HH); }
    (far ? FAR : NEAR)[theme] && (far ? FAR : NEAR)[theme](c, r);
    if (dark) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16,14,48,.5)'; c.fillRect(X0, Y0, W, HH); }
    const ks = Object.keys(cache); if (ks.length > 5) delete cache[ks[0]]; return (cache[key] = cv);
  }
  const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
  const blob = (c, x, y, s, f) => { c.fillStyle = f; for (const q of [[-46, 6, 30], [-14, -12, 40], [28, -4, 34], [58, 10, 22]]) { c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, TAU); c.fill(); } c.fillRect(x - 64 * s, y + 4 * s, 138 * s, 26 * s); };
  const hills = (c, y, amp, len, f, ph) => { c.fillStyle = f; c.beginPath(); c.moveTo(X0, 500); for (let x = X0; x <= X0 + W; x += 10) c.lineTo(x, y + Math.sin((x - X0) / W * TAU * len + ph) * amp + Math.sin((x - X0) / W * TAU * (len * 2) + ph * 2) * amp * 0.35); c.lineTo(X0 + W, 500); c.fill(); };
  const vg = (c, y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const tree = (c, x, y, s, a, b) => { c.fillStyle = '#7a5436'; c.fillRect(x - 5 * s, y - 30 * s, 10 * s, 34 * s); for (const q of [[0, -62, 34], [-22, -44, 24], [22, -46, 26]]) { c.fillStyle = a; c.beginPath(); c.arc(x + q[0] * s, y + q[1] * s, q[2] * s, 0, TAU); c.fill(); } c.fillStyle = b; c.beginPath(); c.arc(x - 8 * s, y - 72 * s, 17 * s, 0, TAU); c.fill(); };
  const FAR = {
    bench(c) { glow(c, -380, -520, 620, '#fff6d8', 0.9); c.fillStyle = 'rgba(120,72,30,.16)'; for (let y = Y0 + 20; y < 380; y += 34) for (let x = X0 + 17; x < X0 + W; x += 34) { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } rr(c, -560, -560, 300, 210, 14, '#b5793f'); rr(c, -546, -546, 272, 182, 8, vg(c, -546, -360, '#8fd4ff', '#e8f8ff')); blob(c, -430, -430, 0.6, '#fff'); c.fillStyle = '#b5793f'; c.fillRect(-416, -560, 12, 210); c.fillRect(-560, -460, 300, 10); },
    box(c, r) { for (let i = 0; i < 34; i++) { c.save(); c.translate(X0 + r() * W, Y0 + r() * 900); c.rotate(r() * 2); H.star(c, 0, 0, 9 + r() * 12, 5, 'rgba(255,255,255,.5)', 0); c.restore(); } blob(c, -520, -330, 1.4, 'rgba(255,255,255,.75)'); blob(c, 260, -430, 1.7, 'rgba(255,255,255,.75)'); blob(c, 560, -160, 1.1, 'rgba(255,255,255,.7)'); },
    shelf(c, r) { glow(c, 420, -420, 560, '#ffcf8a', 0.75); for (const y of [-430, -190, 60]) { let x = X0; while (x < X0 + W) { const w = 22 + r() * 30, h = 120 + r() * 70; const col = ['#8b3f45', '#3f5f86', '#55805a', '#a3762f', '#6f4582', '#c27b52'][Math.floor(r() * 6)]; c.fillStyle = col; c.fillRect(x, y + 190 - h, w - 2, h); c.fillStyle = 'rgba(255,235,190,.4)'; c.fillRect(x + 4, y + 204 - h, w - 10, 4); c.fillRect(x + 4, y + 176, w - 10, 3); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + w - 7, y + 190 - h, 5, h); x += w + (r() < 0.12 ? 40 : 0); } rr(c, X0, y + 190, W, 20, 0, '#573322'); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(X0, y + 210, W, 10); } c.fillStyle = 'rgba(40,22,40,.4)'; c.fillRect(X0, Y0, W, HH); },
    track(c) { glow(c, 380, -430, 420, '#fffbe0', 1); blob(c, -500, -420, 1.5, 'rgba(255,255,255,.9)'); blob(c, 80, -480, 1.1, 'rgba(255,255,255,.85)'); blob(c, 640, -330, 1.3, 'rgba(255,255,255,.8)'); hills(c, -90, 70, 2, '#a5cfe0', 1); hills(c, -10, 55, 3, '#8ec79c', 2.4); },
    house(c) { c.fillStyle = 'rgba(255,255,255,.4)'; for (let x = X0; x < X0 + W; x += 68) c.fillRect(x, Y0, 30, HH); for (let y = -560; y < 300; y += 110) for (let x = X0 + 48; x < X0 + W; x += 136) { c.fillStyle = 'rgba(236,120,150,.35)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * TAU / 5) * 9, y + Math.sin(k * TAU / 5) * 9, 7, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,220,120,.8)'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); } },
    kitchen(c) { for (let y = Y0; y < 360; y += 70) for (let x = X0; x < X0 + W; x += 70) rr(c, x + 2, y + 2, 66, 66, 5, ((x + y) / 70 | 0) % 5 ? 'rgba(255,255,255,.42)' : 'rgba(255,170,130,.45)'); rr(c, 240, -540, 330, 230, 16, '#fff'); rr(c, 256, -524, 298, 198, 8, vg(c, -524, -326, '#8fd8ff', '#eafaff')); tree(c, 330, -326, 1.1, '#6cc06a', '#9adf86'); tree(c, 480, -326, 1.4, '#58ad62', '#8ed67c'); c.fillStyle = '#fff'; c.fillRect(400, -540, 12, 230); },
    bath(c, r) { for (let y = Y0; y < 100; y += 54) for (let x = X0 - ((y / 54) & 1) * 40; x < X0 + W; x += 80) rr(c, x + 2, y + 2, 76, 50, 6, 'rgba(255,255,255,' + (0.18 + r() * 0.2) + ')'); glow(c, 0, -500, 560, '#fff', 0.7); for (let i = 0; i < 16; i++) blob(c, X0 + r() * W, -520 + r() * 420, 0.7 + r(), 'rgba(255,255,255,.22)'); },
    desk(c) { glow(c, -420, -470, 420, '#fffce0', 1); blob(c, 60, -400, 2.4, '#fff'); blob(c, 200, -470, 1.8, '#fff'); blob(c, 640, -300, 1.4, '#fff'); hills(c, -40, 40, 2, '#9ad0b4', 0.4); c.fillStyle = '#5bb8e0'; c.fillRect(X0, 6, W, 500); c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 40; i++) c.fillRect(X0 + (i * 173) % W, 16 + (i * 37) % 180, 36, 3); },
    arcade(c, r) { for (let i = 0; i < 90; i++) { c.fillStyle = ['#ff5ab0', '#37e0d0', '#ffd23f', '#fff'][i % 4]; c.globalAlpha = 0.25 + r() * 0.5; c.beginPath(); c.arc(X0 + r() * W, Y0 + r() * 1000, 1.5 + r() * 3, 0, TAU); c.fill(); } c.globalAlpha = 1; glow(c, 0, -330, 520, '#ff5ab0', 0.4); c.lineWidth = 5; for (let k = 0; k < 6; k++) { c.strokeStyle = ['#ff5ab0', '#37e0d0', '#ffd23f'][k % 3]; c.globalAlpha = 0.35; c.beginPath(); c.arc(0, 60, 260 + k * 74, Math.PI, 0); c.stroke(); } c.globalAlpha = 1; },
    clock(c, r) { for (let i = 0; i < 130; i++) { c.fillStyle = '#fff'; c.globalAlpha = 0.3 + r() * 0.7; c.beginPath(); c.arc(X0 + r() * W, Y0 + r() * 760, 0.8 + r() * 1.8, 0, TAU); c.fill(); } c.globalAlpha = 1; glow(c, 430, -430, 260, '#fff3c0', 0.8); c.fillStyle = '#fff3c8'; c.beginPath(); c.arc(430, -430, 62, 0, TAU); c.fill(); c.fillStyle = 'rgba(220,190,130,.4)'; for (const q of [[410, -450, 12], [450, -410, 9], [440, -455, 6]]) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); } hills(c, 130, 30, 3, '#2b2a5a', 0); for (let x = X0; x < X0 + W; x += 62) { const h = 70 + r() * 150; rr(c, x, 210 - h, 54, h + 200, 3, '#201f49'); c.fillStyle = '#ffd98a'; for (let k = 0; k < 6; k++) if (r() < 0.5) c.fillRect(x + 9 + (k % 3) * 14, 224 - h + (k / 3 | 0) * 24, 7, 10); } },
    field(c) { glow(c, 200, -420, 420, '#fffbe0', 0.9); blob(c, -480, -380, 1.6, '#fff'); blob(c, 40, -470, 1.2, '#fff'); blob(c, 520, -350, 1.8, '#fff'); hills(c, -60, 50, 2, '#a9dcc0', 1); hills(c, -10, 34, 4, '#7cc88a', 2); },
  };
  const NEAR = {
    bench(c) { // かべの道具
      const b = H.box, L = H.limb; c.globalAlpha = 0.92; c.save(); c.translate(-120, -330); c.rotate(0.16); L(c, 0, 0, 0, 150, 13, '#a9713c'); b(c, -44, -26, 88, 34, 7, '#8f9aa6', 3); c.restore();
      c.save(); c.translate(120, -350); b(c, -11, 0, 22, 60, 8, '#e0653a', 3); L(c, 0, 60, 0, 140, 8, '#c8d0d8'); c.restore(); c.save(); c.translate(300, -330); c.lineWidth = 11; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ffd23f'; c.stroke(); c.restore();
      for (let i = 0; i < 5; i++) { b(c, 430 + i * 62, -230 - (i % 2) * 14, 50, 74 + (i % 2) * 14, 7, ['#6fb4e8', '#f0907a', '#8ccf87', '#f7cf5d', '#b295e0'][i], 3); b(c, 436 + i * 62, -240 - (i % 2) * 14, 38, 14, 4, '#eee', 2.4); } b(c, 410, -156, 330, 16, 4, '#8a5930', 3);
      for (let i = 0; i < 3; i++) { b(c, -790 + i * 104, 40, 92, 96, 8, '#b98048', 3); H.circ(c, -744 + i * 104, 88, 8, '#ffd98a', 2.4); } },
    box(c) { const b = H.box; const B = (x, y, s, col, t) => { c.save(); c.translate(x, y); b(c, -s / 2, -s, s, s, s * 0.12, col, 3.4); b(c, -s * 0.36, -s * 0.86, s * 0.72, s * 0.72, s * 0.08, '#fff6e0', 2.4); c.fillStyle = col; c.font = '900 ' + s * 0.56 + 'px system-ui'; c.textAlign = 'center'; c.fillText(t, 0, -s * 0.3); c.restore(); }; B(-600, 190, 150, '#f2a33a', 'あ'); B(-470, 190, 110, '#5aa9e6', 'い'); B(-560, 42, 116, '#ef6f6c', 'う'); B(560, 190, 160, '#7bc86c', 'え'); B(700, 190, 120, '#b18be8', 'お'); B(590, 32, 112, '#f2c53d', 'か'); H.circ(c, 430, 140, 58, '#ef6f6c', 3.4); c.fillStyle = '#fff'; c.beginPath(); c.arc(430, 140, 56, -0.5, 0.5); c.arc(430, 140, 56, Math.PI - 0.5, Math.PI + 0.5); c.fill(); },
    shelf(c) { glow(c, 520, -190, 260, '#ffe0a0', 0.8); H.limb(c, 520, 160, 520, -110, 12, '#c99a3c'); H.poly(c, [450, -90, 590, -90, 556, -190, 484, -190], '#4f9a7c', 3.4); H.ell(c, 520, 166, 60, 14, '#c99a3c', 3); H.ell(c, -520, 140, 74, 82, '#5a8fbd', 3.4); c.fillStyle = '#7cc07a'; c.beginPath(); c.ellipse(-540, 118, 30, 24, 0.5, 0, TAU); c.ellipse(-492, 170, 22, 26, 0, 0, TAU); c.fill(); H.limb(c, -520, 224, -520, 250, 10, '#c99a3c'); },
    track(c) { hills(c, 70, 24, 4, '#6fb766', 0.8); for (let i = 0; i < 12; i++) tree(c, X0 + 40 + i * 146, 92 + (i * 37) % 30, 0.8 + (i % 3) * 0.25, ['#4fa35c', '#5fb465', '#46965a'][i % 3], '#8fd67c'); const b = H.box; b(c, -470, -20, 120, 90, 4, '#fff1d6', 3); H.poly(c, [-490, -20, -330, -20, -360, -76, -460, -76], '#e0653a', 3); b(c, -430, 14, 34, 56, 4, '#a9713c', 2.6); b(c, 380, 10, 90, 62, 4, '#d8ecff', 3); H.poly(c, [366, 10, 484, 10, 425, -40], '#4a7fd0', 3); },
    house(c) { const b = H.box; b(c, -60, -430, 190, 200, 12, '#fff', 4); rr(c, -46, -416, 162, 172, 6, vg(c, -416, -244, '#9adcff', '#effbff')); c.fillStyle = '#fff'; c.fillRect(30, -430, 10, 200); c.fillRect(-60, -336, 190, 10); for (const s of [-1, 1]) { c.fillStyle = '#f48fa8'; c.beginPath(); c.moveTo(35 + s * 118, -450); c.quadraticCurveTo(35 + s * 70, -330, 35 + s * 112, -210); c.lineTo(35 + s * 140, -210); c.lineTo(35 + s * 140, -450); c.fill(); } b(c, 420, -160, 230, 330, 10, '#b77b4c', 4); for (let i = 0; i < 3; i++) { b(c, 436, -144 + i * 102, 198, 88, 6, '#d49a66', 3); H.circ(c, 535, -100 + i * 102, 7, '#ffd98a', 2.4); } b(c, -700, -250, 150, 190, 8, '#ffe6a8', 4); H.circ(c, -625, -160, 42, '#c98a52', 3); H.circ(c, -655, -196, 15, '#c98a52', 3); H.circ(c, -595, -196, 15, '#c98a52', 3); },
    kitchen(c) { const b = H.box; b(c, -700, -470, 380, 18, 4, '#d98a5a', 3); for (let i = 0; i < 5; i++) { b(c, -680 + i * 74, -540, 54, 70, 10, ['#ff9d7a', '#8fd0b4', '#ffd76a', '#9ac0f0', '#f4a3c4'][i], 3); b(c, -684 + i * 74, -550, 62, 14, 5, '#fff', 2.6); } for (let i = 0; i < 4; i++) { const x = -640 + i * 86; H.limb(c, x, -390, x, -300, 6, '#c8d0d8'); H.ell(c, x, -276, 24 - i * 3, 28, ['#c8d0d8', '#e0e5ea', '#c8d0d8', '#d9a566'][i], 3); } b(c, -850, 40, 1700, 330, 0, '#ffb48c', 0); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) { rr(c, -836 + i * 190, 64, 172, 230, 12, 'rgba(255,255,255,.3)'); H.limb(c, -770 + i * 190, 92, -726 + i * 190, 92, 8, '#fff'); } },
    bath(c) { c.fillStyle = vg(c, 60, 420, 'rgba(70,175,215,.9)', '#2b7fb4'); c.beginPath(); c.moveTo(X0, 500); for (let x = X0; x <= X0 + W; x += 8) c.lineTo(x, 78 + Math.sin((x - X0) / W * TAU * 12) * 7); c.lineTo(X0 + W, 500); c.fill(); H.ell(c, 610, 60, 74, 46, '#ffd23f', 3.6); H.circ(c, 660, 6, 34, '#ffd23f', 3.6); H.poly(c, [688, 4, 722, 12, 688, 20], '#ff8a3a', 3); H.circ(c, 668, -2, 5, INK, 0); H.box(c, -690, -330, 70, 130, 16, '#ff9db8', 3.4); H.box(c, -676, -354, 42, 28, 6, '#fff', 3); H.box(c, -600, -290, 60, 90, 14, '#8fd0f0', 3.4); H.box(c, -730, -200, 240, 16, 5, '#fff', 3); },
    desk(c) { const b = H.box; b(c, -850, -640, 60, 900, 0, '#fff', 0); b(c, 790, -640, 60, 900, 0, '#fff', 0); H.limb(c, -330, -640, -330, -380, 2.4, '#888'); H.ell(c, -330, -356, 34, 30, 'rgba(200,240,255,.85)', 3); c.fillStyle = '#ff7a7a'; c.beginPath(); c.arc(-330, -350, 12, 0, TAU); c.fill(); b(c, -344, -300, 28, 74, 3, '#fff', 2); H.circ(c, 540, 40, 88, '#eaf4f8', 4); for (let k = 0; k < 3; k++) { c.save(); c.translate(540, 40); c.rotate(k * TAU / 3); H.ell(c, 0, -40, 24, 40, '#6cc4e8', 3); c.restore(); } H.circ(c, 540, 40, 15, '#ff8f6a', 3); H.limb(c, 540, 130, 540, 230, 16, '#dfe9ee'); b(c, -640, 60, 130, 130, 10, '#fff', 3.4); c.fillStyle = '#7cc86a'; c.fillRect(-624, 80, 98, 50); H.circ(c, -575, 104, 14, '#3a6b3a', 0); },
    arcade(c) { const b = H.box; for (const s of [-1, 1]) { b(c, s * 640 - 95, -420, 190, 640, 18, '#37236e', 5); b(c, s * 640 - 74, -390, 148, 120, 12, '#12e0c8', 4); c.fillStyle = '#0b2a4a'; c.font = '900 54px system-ui'; c.textAlign = 'center'; c.fillText(s < 0 ? '777' : '99', s * 640, -312); for (let i = 0; i < 4; i++) H.circ(c, s * 640 - 50 + i * 34, -230, 11, ['#ff5ab0', '#ffd23f', '#37e0d0', '#fff'][i], 3); } c.lineWidth = 9; c.strokeStyle = '#ff5ab0'; c.beginPath(); c.arc(0, -120, 420, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#ffe3f3'; c.stroke(); },
    clock(c) { H.circ(c, 0, -150, 236, '#2f3164', 6); H.circ(c, 0, -150, 210, '#f6e7bd', 5); c.fillStyle = INK; c.font = '800 34px serif'; c.textAlign = 'center'; const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; N.forEach((t, i) => { const a = i * TAU / 12; c.fillText(t, Math.sin(a) * 172, -139 - Math.cos(a) * 172); }); H.box(c, -214, 40, 428, 500, 0, '#3b3e72', 5); for (let i = 0; i < 2; i++) { c.save(); c.translate(-480 + i * 960, -20); for (let k = 0; k < 12; k++) { c.rotate(TAU / 12); H.box(c, -13, -104, 26, 26, 4, '#8a6420', 3); } H.circ(c, 0, 0, 86, '#a87a2c', 4); H.circ(c, 0, 0, 34, '#2b2a5a', 4); c.restore(); } },
    field(c) { for (let i = 0; i < 14; i++) tree(c, X0 + 30 + i * 122, 40 + (i * 29) % 20, 0.7 + (i % 3) * 0.2, ['#4fa35c', '#5fb465', '#46965a'][i % 3], '#8fd67c'); },
  };
  function back(c, st, cam, vw, vh) {
    const S = E.STAGES[st.stage], th = S.theme, dark = H.CFG.dark, t = H.R.t;
    for (const far of [true, false]) {
      const k = far ? 0.72 : 0.42, ox = cam.x * k, oy = Math.min(cam.y * (far ? 0.6 : 0.3), 0) + (far ? 0 : 0), im = layer(th, dark, far);
      const x0 = cam.x - vw / 2, s = far ? 1.25 : 1.06, w = W * s, h = HH * s, y = Y0 * s + oy + (far ? -30 : 0);
      if (far) { const p = pal(th); c.fillStyle = p[0]; c.fillRect(x0 - 40, cam.y - vh / 2 - 40, vw + 80, vh + 80); c.fillStyle = dark ? '#1c1a3a' : p[1]; c.fillRect(x0 - 40, y + h - 4, vw + 80, 2000); if (dark) { c.fillStyle = 'rgba(16,14,48,.5)'; c.fillRect(x0 - 40, cam.y - vh / 2 - 40, vw + 80, Math.max(0, y - cam.y + vh / 2 + 42)); } }
      let x = X0 * s + ox; x -= Math.ceil((x - x0) / w) * w; for (; x < x0 + vw; x += w - 1) c.drawImage(im, x, y, w, h);
    }
    // 生きている飾り
    c.save();
    if (th === 'clock') { c.translate(cam.x * 0.42, Math.min(cam.y * 0.3, 0)); c.lineCap = 'round'; for (const q of [[t * 0.0008, 96, 12], [t * 0.0096, 150, 7]]) { c.lineWidth = q[2]; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, -159); c.lineTo(Math.sin(q[0]) * q[1] * 1.06, -159 - Math.cos(q[0]) * q[1] * 1.06); c.stroke(); } }
    else if (th === 'kitchen') { for (let i = 0; i < 5; i++) { const a = (t * 0.4 + i * 60) % 300; c.globalAlpha = 0.3 * (1 - a / 300); c.fillStyle = '#fff'; c.beginPath(); c.arc(-500 + i * 240 + Math.sin(a * 0.03 + i) * 16, 30 - a, 14 + a * 0.1, 0, TAU); c.fill(); } }
    c.restore();
  }
  // うごくしかけ
  function hazards(c, st) {
    const S = E.STAGES[st.stage]; if (!S.hz || st.nohz) return; const now = st.f - (st.fz | 0), t = H.R.t;
    for (const h of S.hz) { c.save();
      if (h.k === 'hot') { const p = now % h.per, w = h.x2 - h.x1, warm = p < h.warn ? Math.max(0, (p - h.warn + 150) / 150) : p < h.warn + h.on ? 1 : 0; H.box(c, h.x1, h.y - 5, w, 9, 4, '#4a4a55', 2.6); c.globalAlpha = 0.25 + warm * 0.75; c.lineWidth = 3.4; c.strokeStyle = warm ? '#ff5a2a' : '#8a8a96'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(h.x1 + 10 + i * (w - 30) / 5, h.y - 1); c.lineTo(h.x1 + 20 + i * (w - 30) / 5, h.y - 1); c.stroke(); } c.globalAlpha = 1; if (p > h.warn && p < h.warn + h.on) for (let i = 0; i < 9; i++) { const x = h.x1 + 10 + i * (w - 20) / 8, hh = 34 + Math.sin(t * 0.5 + i * 1.7) * 14; H.poly(c, [x - 10, h.y - 4, x, h.y - hh, x + 10, h.y - 4], '#ff7a2a', 0); H.poly(c, [x - 5, h.y - 4, x, h.y - hh * 0.6, x + 5, h.y - 4], '#ffe08a', 0); } }
      else if (h.k === 'lift') { const on = now % h.per < h.on; for (let i = 0; i < (on ? 11 : 2); i++) { const a = (t * (on ? 3 : 0.8) + i * 53) % 520, x = h.x + Math.sin(a * 0.05 + i * 2) * h.r * 0.7, r = 6 + (i * 5) % 12; c.globalAlpha = 0.75 * Math.min(1, (520 - a) / 120); c.lineWidth = 2; c.strokeStyle = '#fff'; c.fillStyle = 'rgba(200,240,255,.35)'; c.beginPath(); c.arc(x, h.y2 - a, r, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.35, h.y2 - a - r * 0.35, r * 0.2, 0, TAU); c.fill(); } }
      else if (h.k === 'wind') { if (now % h.per < h.on) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = h.x1 + (t * 13 + i * 197) % (h.x2 - h.x1), y = h.y1 + 40 + (i * 91) % 420; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 30, y - 8, x + 50, y + 8, x + 86, y); c.stroke(); } } }
      else if (h.k === 'bump') { const a = Math.max(0, 1 - (H.R.bp && H.R.bp[h.x + ',' + h.y] ? (t - H.R.bp[h.x + ',' + h.y]) / 14 : 1)); const g = c.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.r * 1.9); g.addColorStop(0, '#ff9ad0'); g.addColorStop(1, 'rgba(255,90,176,0)'); c.fillStyle = g; c.globalAlpha = 0.6 + a * 0.4; c.beginPath(); c.arc(h.x, h.y, h.r * 1.9, 0, TAU); c.fill(); c.globalAlpha = 1; H.circ(c, h.x, h.y, h.r * (1 + a * 0.18), '#ff5ab0', 3.4); H.circ(c, h.x, h.y, h.r * 0.68, '#ffe3f3', 2.6); H.star(c, h.x, h.y, h.r * 0.46, 5, '#ffd23f', 2.4, t * 0.02); }
      c.restore(); }
  }
  // 足場：立体の上面・縁どり・テーマの飾り。下へ行くほど細くなる、おもちゃの島
  function solid(c, s, S) {
    const p = pal(S.theme), w = s.x2 - s.x1, h = Math.min(s.y2 - s.y1, 700), y = s.y1, th = S.theme, isl = S.solids.length === 1 && th !== 'field' && th !== 'clock';
    c.save(); c.lineJoin = 'round';
    const inset = isl ? Math.min(60, w * 0.12) : 0, X1 = s.x1, X2 = th === 'field' ? Math.min(s.x2, H.R.cam.x + 1600) : s.x2, WW = X2 - X1;
    const path = () => { c.beginPath(); c.moveTo(X1, y + 6); c.quadraticCurveTo(X1, y, X1 + 6, y); c.lineTo(X2 - 6, y); c.quadraticCurveTo(X2, y, X2, y + 6); c.lineTo(X2, y + 26); if (isl) { c.lineTo(X2 - inset * 0.4, y + 34); c.lineTo(X2 - inset, y + h - 12); c.quadraticCurveTo(X2 - inset - 4, y + h, X2 - inset - 18, y + h); c.lineTo(X1 + inset + 18, y + h); c.quadraticCurveTo(X1 + inset + 4, y + h, X1 + inset, y + h - 12); c.lineTo(X1 + inset * 0.4, y + 34); } else { c.lineTo(X2, y + h); c.lineTo(X1, y + h); } c.lineTo(X1, y + 26); c.closePath(); };
    path(); c.fillStyle = vg(c, y, y + h, H.shade(p[3], 0.12), H.shade(p[3], -0.28)); c.fill();
    c.save(); path(); c.clip(); deco(c, th, X1, y, WW, h, p); c.restore();
    c.lineWidth = 3.4; c.strokeStyle = INK; path(); c.stroke();
    // 上の面
    const top = () => { c.beginPath(); c.moveTo(X1, y + 6); c.quadraticCurveTo(X1, y, X1 + 6, y); c.lineTo(X2 - 6, y); c.quadraticCurveTo(X2, y, X2, y + 6); if (th === 'track' || th === 'field') { c.lineTo(X2, y + 14); for (let x = X2; x > X1; x -= 22) c.quadraticCurveTo(x - 11, y + 30, Math.max(X1, x - 22), y + 14); } else { c.lineTo(X2, y + 22); c.lineTo(X1, y + 22); } c.closePath(); };
    top(); c.fillStyle = vg(c, y, y + 24, H.shade(p[2], 0.22), H.shade(p[2], -0.08)); c.fill(); c.lineWidth = 2.6; c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(X1 + 8, y + 3, WW - 16, 3.4);
    if (th === 'track') { c.fillStyle = '#6b4a30'; for (let x = X1 + 12; x < X2 - 10; x += 34) c.fillRect(x, y - 4, 18, 5); c.fillStyle = '#c3ccd6'; c.fillRect(X1, y - 6, WW, 4); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(X1, y - 6, WW, 4); }
    c.restore();
  }
  function deco(c, th, x, y, w, h, p) {
    c.lineWidth = 2; c.strokeStyle = 'rgba(40,16,0,.22)';
    if (th === 'bench' || th === 'desk') { for (let k = 0; k < 6; k++) { c.beginPath(); for (let i = 0; i <= w; i += 20) c.lineTo(x + i, y + 38 + k * 18 + Math.sin(i * 0.02 + k * 2) * 4); c.stroke(); } for (let i = 0; i < 3; i++) H.box(c, x + w * (0.2 + i * 0.22), y + 46, w * 0.17, 44, 6, H.shade(p[3], 0.2), 2.4), H.circ(c, x + w * (0.285 + i * 0.22), y + 68, 5, '#ffd98a', 2); }
    else if (th === 'box') { const ab = w < 120 ? 'A' : 'TOYS'; c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '900 ' + (w < 120 ? 48 : 40) + 'px system-ui'; c.textAlign = 'center'; c.fillText(ab, x + w / 2, y + 78); }
    else if (th === 'shelf') { const cs = ['#c14b4b', '#4a7fb0', '#d9a03c', '#5a9a6a']; for (let k = 0; k < 4; k++) { c.fillStyle = cs[k]; c.fillRect(x, y + 24 + k * 23, w, 21); c.fillStyle = 'rgba(255,245,215,.9)'; c.fillRect(x + w - 40 - k * 6, y + 27 + k * 23, 60, 15); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + 60, y + 32 + k * 23, 60, 3); } }
    else if (th === 'track' || th === 'field') { for (let i = 0; i < w; i += 70) { H.ell(c, x + 30 + i, y + 50 + (i * 7) % 60, 12, 7, 'rgba(255,240,210,.28)', 0); H.ell(c, x + 58 + i, y + 74 + (i * 3) % 50, 7, 5, 'rgba(0,0,0,.14)', 0); } if (th === 'field') { for (let m = 0; m < 5; m++) { /* 目もりは fieldMarks で */ } } }
    else if (th === 'house') { for (let yy = y + 24, r = 0; yy < y + h; yy += 22, r++) for (let i = -(r % 2) * 22; i < w; i += 44) { c.strokeStyle = 'rgba(255,255,255,.22)'; c.strokeRect(x + i, yy, 44, 22); } }
    else if (th === 'kitchen') { c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) H.box(c, x + w * (0.12 + i * 0.2), y + 36, w * 0.17, h - 56, 8, '#dfe6ec', 2.4), H.limb(c, x + w * (0.17 + i * 0.2), y + 52, x + w * (0.24 + i * 0.2), y + 52, 5, '#8a96a2'); }
    else if (th === 'bath') { c.fillStyle = 'rgba(120,180,205,.4)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(x + (i * 83) % w, y + 30 + (i * 37) % (h - 30), 3 + i % 4, 0, TAU); c.fill(); } }
    else if (th === 'arcade') { for (let i = 0; i < 12; i++) { const on = (H.R.t / 12 + i | 0) % 3 === 0; H.circ(c, x + 40 + i * (w - 80) / 11, y + 44, 7, on ? '#ffe45a' : '#7a5ad0', 2); } c.strokeStyle = 'rgba(55,224,208,.7)'; c.lineWidth = 4; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y + 72 + k * 20); c.lineTo(x + w, y + 72 + k * 20); c.stroke(); } }
    else if (th === 'clock') { for (let yy = y + 22, r = 0; yy < y + h; yy += 26, r++) for (let i = -(r % 2) * 30; i < w; i += 60) { c.fillStyle = (i + r) % 3 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.12)'; c.fillRect(x + i, yy, 58, 24); c.strokeStyle = 'rgba(10,10,40,.35)'; c.strokeRect(x + i, yy, 60, 26); } }
  }
  function thin(c, t, S, i) {
    const p = pal(S.theme), w = t.x2 - t.x1, y = t.y, th = S.theme, d = S.thins[i] || {};
    c.save();
    if (d.mv && !d.mv.c && th !== 'bath') { c.strokeStyle = 'rgba(40,20,10,.5)'; c.lineWidth = 2.6; for (const x of [t.x1 + 14, t.x2 - 14]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 900); c.stroke(); } }
    if (th === 'bath' && i > 0) { H.ell(c, (t.x1 + t.x2) / 2, y + 16, w / 2 + 6, 17, '#ffb3c8', 3); H.ell(c, (t.x1 + t.x2) / 2, y + 7, w / 2, 9, '#fff', 2.6); c.restore(); return; }
    if (th === 'clock') { const cx = (t.x1 + t.x2) / 2; c.save(); c.translate(cx, y + 22); c.rotate(H.R.t * 0.01); for (let k = 0; k < 8; k++) { c.rotate(TAU / 8); H.box(c, -6, -27, 12, 12, 2, p[5], 2.2); } H.circ(c, 0, 0, 19, p[4], 2.6); H.circ(c, 0, 0, 7, p[5], 2); c.restore(); }
    H.box(c, t.x1, y, w, 13, 6, p[4], 3); c.fillStyle = p[5]; c.fillRect(t.x1 + 5, y + 8, w - 10, 3.4); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(t.x1 + 7, y + 2.4, w - 14, 2.6);
    if (th === 'bench' || th === 'desk') { c.strokeStyle = 'rgba(60,30,0,.55)'; c.lineWidth = 1.6; for (let x = t.x1 + 10, k = 0; x < t.x2 - 4; x += 11, k++) { c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x, y + (k % 5 ? 6 : 9)); c.stroke(); } }
    c.restore();
  }
  // ---------------------------------------------------------------- アイテム
  function itemPic(c, k, s, t) { // 中心 (0,0)、大きさ s（およそ半径）
    c.save(); c.scale(s / 16, s / 16); const b = H.box, C = H.circ;
    switch (k) {
      case 'cake': b(c, -14, -2, 28, 14, 3, '#ffe3b0', 2.4); b(c, -14, -8, 28, 9, 4, '#fff', 2.4); for (let i = -1; i < 2; i++) C(c, i * 8, -10, 3.6, '#ef4a5a', 2); H.limb(c, 0, -13, 0, -19, 2.4, '#7cc0f0'); break;
      case 'candy': H.poly(c, [-10, 0, -19, -7, -19, 7], '#ffd23f', 2.2); H.poly(c, [10, 0, 19, -7, 19, 7], '#ffd23f', 2.2); C(c, 0, 0, 10, '#f06aa0', 2.4); C(c, -3, -4, 2.6, '#fff', 0); break;
      case 'boots': b(c, -9, -14, 13, 18, 4, '#3f8fe0', 2.4); b(c, -10, 0, 22, 9, 4, '#3f8fe0', 2.4); H.spring(c, 0, 9, 0, 16, 14, 3, '#c8d0d8'); C(c, 4, 4, 2.4, '#ffd23f', 1.4); break;
      case 'koma': for (let i = 0; i < 6; i++) { c.fillStyle = ['#ff5a5a', '#ffb03a', '#ffe45a', '#5ad080', '#5ab0ff', '#b07aff'][(i + (t / 4 | 0)) % 6]; c.beginPath(); c.moveTo(0, 14); c.lineTo(-15 + i * 5, -4); c.lineTo(-10 + i * 5, -4); c.fill(); } H.poly(c, [-15, -4, 15, -4, 0, 14], null, 2.4); H.ell(c, 0, -5, 15, 4.6, '#fff', 2.4); H.limb(c, 0, -7, 0, -15, 3.4, '#c99a3c'); break;
      case 'cracker': H.poly(c, [-14, 11, 14, 11, 4, -13, -4, -13], '#e0a04a', 2.6); b(c, -7, 1, 14, 11, 1, '#24402e', 2); C(c, -2, -5, 1.6, '#8a5a20', 0); C(c, 4, -2, 1.6, '#8a5a20', 0); break;
      case 'bat': c.rotate(-0.7); b(c, -20, -3, 18, 6, 3, '#5a3a28', 2.2); b(c, -4, -6, 28, 12, 6, '#f0b04a', 2.6); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(2, -4, 16, 2.4); break;
      case 'ruler': c.rotate(-0.7); b(c, -20, -4, 10, 8, 3, '#4a5bd0', 2.2); c.shadowColor = '#5af0ff'; c.shadowBlur = 10; b(c, -10, -4, 36, 8, 2, '#b8fbff', 2); c.shadowBlur = 0; for (let i = 0; i < 6; i++) H.limb(c, -6 + i * 5, -3, -6 + i * 5, 0, 0.8, '#1f8aa8'); break;
      case 'pistol': b(c, -12, -7, 24, 10, 4, '#ffd23f', 2.4); b(c, -10, 1, 9, 12, 3, '#ef6a4a', 2.4); H.star(c, 13, -2, 6, 5, '#fff', 2, 0); break;
      case 'bomb': C(c, 0, 2, 13, '#34343e', 2.8); C(c, -5, -3, 3.4, 'rgba(255,255,255,.7)', 0); H.limb(c, 5, -9, 9, -16, 3, '#c9a27a'); H.star(c, 10, -18, 5 + Math.sin(t * 0.8) * 1.6, 5, '#ffb02a', 1.2, t * 0.3); C(c, -5, 12, 4, '#ff9a3a', 2); C(c, 6, 12, 4, '#ff9a3a', 2); break;
      case 'spike': b(c, -16, 4, 32, 7, 3, '#8a96a2', 2.4); H.ell(c, 0, 3, 9, 4, (t / 10 | 0) % 2 ? '#ff5a4a' : '#ffd23f', 2.2); break;
      case 'capsule': C(c, 0, 0, 14, '#f4c43a', 2.8); c.fillStyle = '#ef5a6a'; c.beginPath(); c.arc(0, 0, 12.6, 0, Math.PI); c.fill(); H.limb(c, -13, 0, 13, 0, 2.6, '#fff'); H.limb(c, 0, 14, 0, 20, 2, '#fff'); break;
      case 'helper': C(c, 0, 0, 14, '#fff', 2.8); c.fillStyle = '#4aa8f0'; c.beginPath(); c.arc(0, 0, 12.6, Math.PI, 0); c.fill(); H.star(c, 0, 0, 7, 5, '#ffd23f', 2, 0); break;
      case 'orb': { const g = c.createRadialGradient(-4, -5, 1, 0, 0, 20); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'hsl(' + (t * 3 % 360) + ',95%,72%)'); g.addColorStop(0.75, 'hsl(' + ((t * 3 + 120) % 360) + ',90%,62%)'); g.addColorStop(1, 'hsl(' + ((t * 3 + 220) % 360) + ',90%,60%)'); C(c, 0, 0, 18, g, 2.8); H.star(c, 0, 0, 10, 5, 'rgba(255,255,255,.92)', 0, t * 0.04); break; }
    }
    c.restore();
  }
  function items(c, st, heldOnly) {
    if (!st.it) return; const t = H.R.t;
    for (const q of st.it) {
      const f = q.h >= 0 ? st.fighters[q.h] : null; if (!!f !== !!heldOnly) continue;
      c.save();
      if (f) { const C = E.CH[f.ch], a = f.s === 'atk' && /^it(bat|ruler)/.test(f.mv), m = a && E.MOVES[f.ch][f.mv]; let rot = 0.3; if (a) { const k = f.mf < m.s ? -1.6 * Math.min(1, f.mf / 6) : Math.min(1, (f.mf - m.s) / m.a) * 3 - 1.4; rot = k; } c.translate(f.x + f.face * 18, f.y - C.h * 0.55); c.scale(f.face, 1); c.rotate(rot); c.translate(12, -4); itemPic(c, q.k, 17, t); }
      else if (q.k === 'orb') { c.translate(q.x, q.y - 10); const g = c.createRadialGradient(0, 0, 6, 0, 0, 58); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 58 + Math.sin(t * 0.2) * 5, 0, TAU); c.fill(); itemPic(c, 'orb', 23, t); }
      else {
        c.translate(q.x, q.y - 15); if (q.fl) { H.poly(c, [-20, -34, 20, -34, 13, -48, 0, -54, -13, -48], '#ffd23f', 2.4); H.limb(c, -16, -34, -6, -14, 1.4, '#fff'); H.limb(c, 16, -34, 6, -14, 1.4, '#fff'); }
        if (q.gr && !q.set) { c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 0.12); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.stroke(); c.globalAlpha = q.t > 760 && t % 10 < 5 ? 0.3 : 1; }
        if (q.th) c.rotate(t * 0.4); if (q.walk) c.rotate(Math.sin(t * 0.5) * 0.25); if (q.fz) c.scale(1.2, 1.2); if (q.set) c.globalAlpha = 0.55; itemPic(c, q.k, 16, t);
      }
      c.restore();
    }
    if (heldOnly) for (const f of st.fighters) if (f.fr && f.s !== 'dead' && f.s !== 'out') { const C = E.CH[f.ch]; c.save(); c.globalAlpha = 0.75; c.lineWidth = 4; c.strokeStyle = 'hsl(' + (t * 6 % 360) + ',95%,65%)'; c.beginPath(); c.ellipse(f.x, f.y - C.h / 2, C.w * 0.85 + Math.sin(t * 0.3) * 3, C.h * 0.68, 0, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) { const a = t * 0.09 + i * TAU / 4; H.star(c, f.x + Math.cos(a) * C.w, f.y - C.h / 2 + Math.sin(a) * C.h * 0.5, 6, 5, '#ffe45a', 1.4, a); } c.restore(); }
  }
  function targets(c, st) { if (!st.tg) return; for (const q of st.tg) if (q.on) { const [x, y] = E.IT.tgAt(st, q); const s = 1 + Math.sin(H.R.t * 0.1 + x) * 0.04; H.circ(c, x, y, 22 * s, '#ef4a4a', 3); H.circ(c, x, y, 15 * s, '#fff', 0); H.circ(c, x, y, 8.5 * s, '#ef4a4a', 0); } }
  function fieldMarks(c, st, vw) { // ホームラン：10mごとの旗
    const cam = H.R.cam; for (let m = Math.max(0, Math.floor((cam.x - vw / 2 - 260) / 200) - 1); m < (cam.x + vw / 2 - 260) / 200 + 1; m++) { const x = 260 + m * 200, big = m % 5 === 0; H.limb(c, x, 0, x, big ? -92 : -48, 4, '#fff'); if (big) { H.poly(c, [x, -92, x + 76, -76, x, -58], ['#ef5a52', '#4a9fe8', '#f2b53a', '#6cc06a'][(m / 5) % 4], 2.4); c.fillStyle = '#fff'; c.font = '900 20px system-ui'; c.textAlign = 'left'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(m * 10 + 'm', x + 6, -69); c.fillText(m * 10 + 'm', x + 6, -69); } }
    if (st.hr && st.hr.ph === 0) for (const x of [262]) { c.fillStyle = 'rgba(120,220,255,' + (0.3 + 0.1 * Math.sin(H.R.t * 0.1)) + ')'; c.fillRect(x - 5, -330, 10, 330); }
  }
  // ---------------------------------------------------------------- とっておき
  function finals(c, st, vw) {
    const t = H.R.t;
    for (const f of st.fighters) {
      if (f.gi > 0 && f.s !== 'dead') { const C = E.CH[f.ch]; c.save(); c.globalAlpha = 0.4; c.lineWidth = 5; c.strokeStyle = '#ff9a3a'; c.beginPath(); c.ellipse(f.x, f.y - C.h * 0.62, C.w, C.h * 0.8, 0, 0, TAU); c.stroke(); c.restore(); }
      if (f.star > 0) { const C = E.CH[f.ch]; c.save(); c.globalAlpha = 0.45; c.fillStyle = 'hsl(' + (t * 14 % 360) + ',95%,65%)'; c.beginPath(); c.ellipse(f.x, f.y - C.h / 2, C.w * 0.75, C.h * 0.62, 0, 0, TAU); c.fill(); c.restore(); }
      if (f.s !== 'final') continue; const C = E.CH[f.ch], cy = f.y - C.h / 2, col = C.color; c.save();
      if (f.ft === 'beam' && f.sf >= 14 && f.sf < 106) { const k = Math.min(1, (f.sf - 14) / 8, (106 - f.sf) / 8), hh = 66 * k * (1 + Math.sin(t * 0.9) * 0.05), x1 = f.face * 2600; for (const [m, a, cc] of [[1.35, 0.35, col], [1, 0.75, H.shade(col, 0.4)], [0.62, 1, '#fff']]) { c.globalAlpha = a; c.fillStyle = cc; c.beginPath(); c.ellipse(f.x + f.face * 30, cy, hh * m, hh * m, 0, 0, TAU); c.fill(); c.fillRect(Math.min(f.x + f.face * 30, f.x + x1), cy - hh * m, 2570, hh * m * 2); } c.globalAlpha = 0.8; c.strokeStyle = '#fff'; c.lineWidth = 3; for (let i = 0; i < 7; i++) { const x = f.x + f.face * (60 + (t * 40 + i * 260) % 1700), y = cy - hh + (i * 47) % (hh * 2 + 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + f.face * 90, y); c.stroke(); } }
      else if (f.ft === 'rush') { for (let i = 1; i < 6; i++) { c.globalAlpha = 0.3 - i * 0.045; c.fillStyle = col; c.beginPath(); c.ellipse(f.x - f.face * i * 26, cy, C.w * 0.6, C.h * 0.5, 0, 0, TAU); c.fill(); } if (f.fv && f.fv.length && f.sf >= 26) { const x = f.x + f.face * 46; c.globalAlpha = 0.95; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = (f.sf * 2.4 + i * 1.9) % TAU, r = 74; c.lineWidth = 9 - i; c.strokeStyle = i % 2 ? '#fff' : H.shade(col, 0.3); c.beginPath(); c.moveTo(x - Math.cos(a) * r, cy - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke(); } } }
      else if (f.ft === 'vortex') { const r = 460 * Math.min(1, f.sf / 24); c.translate(f.x, cy); for (let k = 0; k < 5; k++) { c.globalAlpha = 0.5 - k * 0.06; c.lineWidth = 9 - k; c.strokeStyle = k % 2 ? '#fff' : H.shade(col, 0.25); c.beginPath(); for (let a = 0; a < 7; a += 0.25) { const q = r * (1 - a / 7.4), an = a + t * 0.13 + k * TAU / 5; c.lineTo(Math.cos(an) * q, Math.sin(an) * q * 0.55); } c.stroke(); } }
      else if (f.ft === 'quake') { const fb = E.floorBelow(st, f.x, f.y); if (fb != null && !f.fq) { c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 0.6); c.lineWidth = 5; c.strokeStyle = '#ff4a3a'; c.beginPath(); c.ellipse(f.x, fb, 340, 26, 0, 0, TAU); c.stroke(); } if (f.sf >= 26 && !f.fq) { c.globalAlpha = 0.7; H.poly(c, [f.x - 36, f.y, f.x + 36, f.y, f.x, f.y - 260], H.shade(col, 0.3), 0); } }
      c.restore();
    }
    if (st.hp2 && st.hp2.k === 'snow') { const cam = H.R.cam; c.save(); c.fillStyle = 'rgba(210,235,255,.22)'; c.fillRect(cam.x - vw, cam.y - 1500, vw * 2, 3000); for (let i = 0; i < 40; i++) H.circ(c, cam.x - vw / 2 + (i * 97 + t * (1 + i % 3)) % vw, cam.y - 420 + (i * 61 + t * 4) % 840, 3 + i % 3, '#fff', 0); c.restore(); }
  }
  function proj(c, p) { // 新しい飛び道具の絵。描いたら true
    const d = p.vx >= 0 ? 1 : -1, t = H.R.t;
    switch (p.k) {
      case 'hoshi': c.rotate(t * 0.3); H.star(c, 0, 0, p.r + 3, 5, '#ffe45a', 2.2, 0); return true;
      case 'fsrain': { c.rotate(Math.atan2(p.vy, p.vx) - Math.PI / 2); H.poly(c, [-p.r * 0.7, 0, p.r * 0.7, 0, 0, -p.r * 3.4], 'rgba(255,190,70,.65)', 0); const o = E.CH[E._fch] || {}; H.circ(c, 0, 0, p.r * 0.8, p.col || '#ffb23a', 3); H.star(c, 0, 0, p.r * 0.5, 5, '#fff', 0, t * 0.1); return true; }
      case 'hpencil': H.box(c, -7, -34, 14, 40, 2, '#ffd23f', 2.4); H.poly(c, [-7, 6, 7, 6, 0, 22], '#ffe3b0', 2.2); H.box(c, -7, -42, 14, 9, 3, '#f06a8a', 2.2); return true;
      case 'htrain': c.scale(d, 1); H.box(c, -58, -34, 96, 52, 10, '#ef5a52', 3.4); H.box(c, -52, -58, 44, 30, 6, '#ffd23f', 3); H.box(c, -44, -50, 26, 18, 4, '#cfeeff', 2.4); H.box(c, 14, -58, 14, 26, 3, '#444', 2.6); H.circ(c, 40, -8, 10, '#ffe9a0', 3); for (const x of [-38, -8, 24]) { H.circ(c, x, 22, 13, '#4a4a55', 3); H.circ(c, x, 22, 4, '#ddd', 0); } H.circ(c, 20 - (t * 2 % 40), -76 - (t % 24), 9, 'rgba(255,255,255,.8)', 0); return true;
      case 'hroll': c.rotate(p.x / p.r); H.circ(c, 0, 0, p.r, '#5aa9e6', 3.4); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, p.r - 2, 0, 1.05); c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, p.r - 2, 2.1, 3.14); c.fill(); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, p.r - 2, 4.2, 5.24); c.fill(); H.circ(c, 0, 0, 7, '#fff', 2.4); return true;
    }
    return false;
  }
  // 画面いっぱいの演出：カットイン・決着のひと振り・画面にはりつくKO
  function overlay(c, st, V) {
    const R = H.R, t = R.t, w = V.W, h = V.H;
    if (R.fin > 0) { const k = R.fin / 34; c.save(); c.globalAlpha = Math.min(1, k * 1.6) * 0.5; c.fillStyle = '#d8142a'; c.fillRect(0, 0, w, h); c.globalAlpha = Math.min(1, k * 2); c.strokeStyle = '#fff'; c.lineWidth = 3; const x0 = w / 2 + (R.finX - R.cam.x) * R.cam.z, y0 = h / 2 + (R.finY - R.cam.y) * R.cam.z; for (let i = 0; i < 26; i++) { const a = i * TAU / 26 + (i % 3) * 0.07, q = 70 + (i * 37) % 60; c.beginPath(); c.moveTo(x0 + Math.cos(a) * q, y0 + Math.sin(a) * q); c.lineTo(x0 + Math.cos(a) * 1600, y0 + Math.sin(a) * 1600); c.stroke(); } c.restore(); }
    if (st.cut) { const f = st.fighters[st.cut.i], C = E.CH[f.ch], q = 52 - st.cut.t, inn = Math.min(1, q / 9), out = Math.min(1, st.cut.t / 8), bh = Math.min(h * 0.5, 230) * Math.min(inn, out), y = h * 0.46; c.save(); c.fillStyle = 'rgba(8,6,30,' + 0.62 * Math.min(inn, out) + ')'; c.fillRect(0, 0, w, h);
      c.save(); c.beginPath(); c.moveTo(0, y - bh / 2 + 18); c.lineTo(w, y - bh / 2 - 18); c.lineTo(w, y + bh / 2 - 18); c.lineTo(0, y + bh / 2 + 18); c.closePath(); { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, H.shade(C.color, 0.62)); g.addColorStop(0.45, H.shade(C.color, 0.2)); g.addColorStop(1, H.shade(C.color, -0.35)); c.fillStyle = g; } c.fill(); c.clip(); c.globalAlpha = 0.4; c.fillStyle = '#fff'; for (let i = 0; i < 18; i++) c.fillRect(((i * 173 - q * 46) % (w + 300) + w + 300) % (w + 300) - 200, y - bh / 2 + (i * 53) % Math.max(1, bh), 200, 4 + i % 3 * 3); c.globalAlpha = 1;
      if (bh > 30) { const s = Math.min(3.2, bh / C.h * 1.25) ; c.translate(w * 0.27 + (1 - inn) * -260 + q * 0.8, y + C.h * s * 0.56); c.scale(s, s); H.toy(c, f, { t, ph: 0, a: 0.5, tx: 30, ty: -C.h * 0.6 }); } c.restore();
      c.globalAlpha = Math.min(inn, out); const nm = E.ITM.FINAL[f.ch] || ['', '', '']; c.textAlign = 'center'; c.lineJoin = 'round'; const tx = w * 0.64; let px = Math.min(44, w / 13); c.font = '900 ' + px + 'px "Dela Gothic One",system-ui,sans-serif'; const s = H.CFG.en ? nm[2] : nm[1]; const mw = w * 0.62, tw = c.measureText(s).width; if (tw > mw) { px *= mw / tw; c.font = '900 ' + px + 'px "Dela Gothic One",system-ui,sans-serif'; } c.lineWidth = px * 0.24; c.strokeStyle = INK; c.strokeText(s, tx, y + px * 0.5); c.fillStyle = '#fff'; c.fillText(s, tx, y + px * 0.5); c.font = '800 ' + Math.max(12, px * 0.42) + 'px system-ui'; c.lineWidth = 5; const sb = H.CFG.T('とっておき！'); c.strokeText(sb, tx, y - px * 0.72); c.fillStyle = '#ffe45a'; c.fillText(sb, tx, y - px * 0.72); c.restore(); }
    if (R.splat && R.splat.t > 0) { const s = R.splat, k = 1 - s.t / 80, C = E.CH[s.ch]; c.save(); const z = k < 0.12 ? k / 0.12 : 1, y = k > 0.5 ? (k - 0.5) * h * 1.6 : 0; c.translate(w * s.x, h * 0.5 + y); c.rotate(s.r); const q = Math.min(w, h) / C.h * 0.62 * z; c.scale(q * 1.12, q); c.translate(0, C.h / 2); H.toy(c, { ch: s.ch, i: s.i }, { t: 0, ph: 0, a: -1, air: true }); c.restore(); }
  }
  function event(e, st) {
    const R = H.R;
    if (e.t === 'boom') { H.addPart({ k: 'ring', x: e.x, y: e.y, life: 22, max: 22, size: e.r * 0.9, col: '#ffb02a' }); H.addPart({ k: 'ring', x: e.x, y: e.y, life: 16, max: 16, size: e.r * 0.6, col: '#fff' }); H.burst(e.x, e.y, 22, '#ff8a2a', 8, 30, 8); H.burst(e.x, e.y, 14, '#ffe45a', 6, 24, 6); H.burst(e.x, e.y - 8, 10, 'rgba(90,80,90,.6)', 3, 44, 12, { g: -0.04 }); R.shake = Math.max(R.shake, e.q ? 18 : 11); R.flash = Math.max(R.flash, 0.35); }
    else if (e.t === 'bump') { (R.bp = R.bp || {})[e.x + ',' + e.y] = R.t; H.burst(e.x, e.y, 9, '#ffe45a', 5, 18, 4); }
    else if (e.t === 'itget' || e.t === 'itspawn' || e.t === 'orbhit' || e.t === 'crack' || e.t === 'walljump' || e.t === 'stepon' || e.t === 'trump') H.burst(e.x, e.y, 6, e.t === 'orbhit' ? '#ffb0f0' : '#fff', 3, 16, 3.4, { g: 0 });
    else if (e.t === 'ituse' || e.t === 'fready' || e.t === 'orbget') { for (let i = 0; i < 10; i++) H.addPart({ k: 'star', x: e.x, y: e.y, vx: Math.cos(i * TAU / 10) * 4, vy: Math.sin(i * TAU / 10) * 4, g: 0, life: 34, max: 34, size: 9, col: ['#ffe45a', '#ff9ad0', '#8fe0ff'][i % 3], rot: i }); if (e.t !== 'ituse') { R.flash = 0.3; } }
    else if (e.t === 'tg') { H.addPart({ k: 'ring', x: e.x, y: e.y, life: 16, max: 16, size: 40, col: '#fff' }); H.burst(e.x, e.y, 14, '#ef4a4a', 6, 26, 6); }
    else if (e.t === 'ko' && e.star && (e.i + st.f) % 3 === 0 && !st.mob) R.splat = { ch: st.fighters[e.i].ch, i: e.i, t: 80, x: 0.3 + ((st.f * 7) % 40) / 100, r: ((st.f % 7) - 3) * 0.12 };
    else if (e.t === 'hit' && e.p > 9 && !st.training && !st.sp) { // 決まった！：この一撃で最後の1機が落ちるか、ずらしなしで先まで見る
      const D = st.fighters[e.d]; if (!D || !D.lv || D.stk > 1 || st.mode === 'time' && !st.sudden) return;
      const left = st.fighters.filter(f => f.s !== 'out' && !(st.tm && st.tm[f.i] === st.tm[D.i])); if (st.fighters.filter(f => f.s !== 'out').length - 1 > left.length && st.tm) return; if (!st.tm && st.fighters.filter(f => f.s !== 'out').length > 2) return;
      let x = D.x, y = D.y, vx = D.lv[0], vy = D.lv[1]; const bl = E.STAGES[st.stage].blast, g = E.CH[D.ch].grav * 0.62; for (let i = 0; i < 60; i++) { x += vx; y += vy; vx *= 0.99; vy += g; if (x < bl.l || x > bl.r || y < bl.t) { R.fin = 34; R.finX = e.x; R.finY = e.y; R.slow = Math.max(R.slow, 34); break; } }
    }
  }
  function tick() { const R = H.R; if (R.fin > 0) R.fin--; if (R.splat && R.splat.t > 0) R.splat.t--; }
  root.BrawlScene = { init(e, h) { E = e; H = h; }, back, solid, thin, hazards, items, itemPic, targets, fieldMarks, finals, proj, overlay, event, tick, pal, reset() { const R = H.R; R.fin = 0; R.splat = null; R.bp = {}; } };
})(typeof window !== 'undefined' ? window : globalThis);
