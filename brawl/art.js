// おもちゃ大乱闘（brawl）の絵：おもちゃたち・ステージ・エフェクト・カメラ・画面の数字。ぜんぶ Canvas 2D のベクター描き（自作）。
// 中身（engine.js）は絵のことを知らない。ここは状態を読むだけ。window.BrawlArt
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, INK = '#2a1d17';
  let E = null, CFG = { reduced: false, dark: false, T: s => s, en: false };
  const PCOL = ['#ff5a5a', '#4aa3ff', '#4fcf6a', '#ffd23f'];
  const PSHAPE = ['tri', 'circle', 'square', 'diamond']; // 色だけに頼らない：スロットごとの形のしるし
  // 色ちがい（見た目だけ）：R.pal[スロット] が brawl/kits.js の palettes(おもちゃ) の何番か
  function palOf(ch, idx) {
    const C = E.CH[ch], K = root.BrawlKits;
    if (!K || !C) return { col: C ? C.color : '#888', col2: C ? C.color2 : '#fff' };
    const P = K.palettes(C); return P[((idx | 0) % P.length + P.length) % P.length] || P[0];
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;

  // ------------------------------------------------------------------ 道具
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function fs(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw !== 0) { c.lineWidth = lw || 2.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
  function box(c, x, y, w, h, r, fill, lw) { rr(c, x, y, w, h, r); fs(c, fill, lw); }
  function circ(c, x, y, r, fill, lw) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); fs(c, fill, lw); }
  function ell(c, x, y, rx, ry, fill, lw, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); fs(c, fill, lw); }
  function limb(c, x0, y0, x1, y1, w, fill) {
    c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
    c.strokeStyle = INK; c.lineWidth = w + 4.4; c.stroke(); c.strokeStyle = fill; c.lineWidth = w; c.stroke();
  }
  function poly(c, pts, fill, lw) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); fs(c, fill, lw); }
  function shade(hex, k) { // k>0 明るく、k<0 暗く
    const n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    const f = v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255));
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  function eye(c, x, y, r, look, col) { circ(c, x, y, r, '#fff', 1.6); circ(c, x + (look || 0) * r * 0.35, y + r * 0.08, r * 0.55, col || INK, 0); circ(c, x + (look || 0) * r * 0.35 - r * 0.15, y - r * 0.15, r * 0.18, '#fff', 0); }
  function spring(c, x0, y0, x1, y1, w, n, col) { // ばね
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    c.beginPath(); c.moveTo(x0, y0);
    for (let i = 1; i <= n * 2; i++) { const t = i / (n * 2), s = (i % 2 ? 1 : -1) * w; c.lineTo(x0 + dx * t + nx * s * (i === n * 2 ? 0 : 1), y0 + dy * t + ny * s * (i === n * 2 ? 0 : 1)); }
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 5.6; c.stroke(); c.strokeStyle = col; c.lineWidth = 2.6; c.stroke();
  }
  function star(c, x, y, r, n, fill, lw, rot) {
    c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (rot || 0) + i * Math.PI / n, rad = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); fs(c, fill, lw);
  }

  // ------------------------------------------------------------------ おもちゃ
  // ローカル座標：足元が (0,0)、右向き、上が -y。P = { t, ph, a（攻撃の進み 0〜1・なければ -1）, tx, ty（攻撃の先）, fx, run, air, crouch, spin }
  const DRAW = {};
  function armPair(c, P, sx, sy, restX, restY, w, col, hand) {
    // 前の腕：攻撃中は先へ。うしろの腕：ふる
    const sw = Math.sin(P.ph) * (P.run ? 9 : 2);
    let fx = restX + sw * 0.5, fy = restY - Math.abs(sw) * 0.3;
    if (P.a >= 0 && P.tx != null) { fx = P.tx; fy = P.ty; }
    else if (P.air) { fy = restY - 8; }
    limb(c, -sx, sy, -restX * 0.6 - sw * 0.5, restY, w, shade(col, -0.15));
    limb(c, sx, sy, fx, fy, w, col);
    if (hand) hand(c, fx, fy);
  }
  DRAW.robo = (c, P, f) => {
    const col = f.col, key = (P.t * 0.12);
    // うしろ：ぜんまい
    c.save(); c.translate(-14, -32); c.rotate(P.buff ? P.t * 0.4 : key);
    limb(c, 0, 0, -8, 0, 2.6, '#c9c9c9'); ell(c, -10, -5, 6, 4.4, '#f3b441', 2); ell(c, -10, 5, 6, 4.4, '#f3b441', 2); c.restore();
    const lk = Math.sin(P.ph) * (P.run ? 6 : 0) + (P.air ? -3 : 0);
    box(c, -9 + lk * 0.5, -13, 8, 13, 3, '#8a8f98'); box(c, 1 - lk * 0.5, -13, 8, 13, 3, '#a0a5ae');
    box(c, -12 + lk * 0.5, -3, 12, 5, 2, '#444'); box(c, -1 - lk * 0.5, -3, 12, 5, 2, '#555');
    box(c, -13, -39, 26, 28, 5, col);
    box(c, -8, -35, 16, 12, 3, shade(col, 0.28), 1.6);
    circ(c, 0, -29, 4.4, '#f3b441', 1.8); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + P.t * 0.05; c.beginPath(); c.moveTo(0, -29); c.lineTo(Math.cos(a) * 6.5, -29 + Math.sin(a) * 6.5); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); }
    circ(c, -10, -37, 1.2, '#fff', 0); circ(c, 10, -37, 1.2, '#fff', 0); circ(c, -10, -14, 1.2, '#fff', 0); circ(c, 10, -14, 1.2, '#fff', 0);
    box(c, -10, -58, 20, 18, 5, shade(col, 0.18));
    c.beginPath(); c.moveTo(4, -58); c.lineTo(7, -66); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); circ(c, 7, -67, 2.6, '#f3b441', 1.6);
    eye(c, -3, -50, 4.4, 1, '#3a2a10'); eye(c, 6, -50, 3.8, 1, '#3a2a10'); box(c, -4, -43, 9, 2.4, 1, '#333', 0);
    armPair(c, P, 11, -33, 16, -22, 6.6, '#b9bdc6', (c2, x, y) => circ(c2, x, y, 6.5, '#d2d5dc', 2.2));
  };
  DRAW.duck = (c, P, f) => {
    const col = f.col, wob = Math.sin(P.ph) * (P.run ? 2 : 0);
    // 盾（うしろの手）と剣（前の手）
    const lk = Math.sin(P.ph) * (P.run ? 5 : 0) + (P.air ? -3 : 0);
    limb(c, -4 + lk * 0.5, -10, -4 + lk * 0.5, -1, 5, '#f09a2d'); limb(c, 6 - lk * 0.5, -10, 6 - lk * 0.5, -1, 5, '#f09a2d');
    ell(c, -3 + lk * 0.5, -1, 6.5, 3, '#f09a2d', 2); ell(c, 8 - lk * 0.5, -1, 6.5, 3, '#f09a2d', 2);
    ell(c, 0, -26 + wob * 0.2, 16, 18, col); ell(c, -2, -22, 9, 11, shade(col, 0.4), 0);
    // しっぽ
    poly(c, [-14, -26, -22, -34, -17, -20], col, 2);
    // 頭と帽子
    circ(c, 4, -45, 12, col);
    poly(c, [10, -47, 24, -44, 12, -38], '#f09a2d', 2.2); ell(c, 17, -43, 6, 2.4, '#e07a1d', 0);
    eye(c, 6, -48, 3.6, 1); 
    // かぶと
    c.beginPath(); c.arc(3, -50, 12.5, Math.PI, TAU); c.closePath(); fs(c, '#8da0c9', 2.4); box(c, -9, -52, 24, 4, 1.5, '#6c7fae', 1.8);
    poly(c, [-2, -62, 4, -76, 8, -62], '#e0453f', 2); 
    // 盾
    const shx = -10, shy = -28;
    c.save(); c.translate(shx, shy); poly(c, [-8, -9, 8, -9, 8, 5, 0, 13, -8, 5], '#5b7fc9', 2.4); box(c, -1.4, -7, 2.8, 15, 1, '#f2d13c', 0); box(c, -6, -2, 12, 2.8, 1, '#f2d13c', 0); c.restore();
    // 剣
    let hx = 14, hy = -28, ang = -0.8 + wob * 0.05;
    if (P.a >= 0 && P.tx != null) { hx = Math.max(6, P.tx * 0.55); hy = P.ty * 0.8; ang = Math.atan2(P.ty - hy, P.tx - hx); }
    else if (P.air) ang = -1.2;
    limb(c, 8, -30, hx, hy, 5.4, shade(col, -0.1));
    c.save(); c.translate(hx, hy); c.rotate(ang);
    box(c, -3, -2.6, 6, 5.2, 1.5, '#8a5a2b', 1.8); box(c, 2, -6, 3.6, 12, 1.2, '#d8b45a', 1.6);
    const len = P.a >= 0 && P.tx != null ? Math.max(24, Math.hypot(P.tx - hx, P.ty - hy) + 14) : 34;
    poly(c, [5, -2.6, 5 + len, -1.6, 5 + len + 6, 0, 5 + len, 1.6, 5, 2.6], '#dfe6ee', 2); c.restore();
  };
  DRAW.tin = (c, P, f) => {
    const col = f.col, lk = Math.sin(P.ph) * (P.run ? 6 : 0) + (P.air ? -3 : 0);
    box(c, -8 + lk * 0.4, -19, 7, 19, 2.5, '#f2f2f2'); box(c, 1 - lk * 0.4, -19, 7, 19, 2.5, '#fafafa');
    box(c, -10 + lk * 0.4, -4, 10, 5, 2, '#222'); box(c, 0 - lk * 0.4, -4, 10, 5, 2, '#2a2a2a');
    box(c, -11, -42, 22, 26, 5, col);
    box(c, -11, -29, 22, 3.6, 0, '#d0453f', 1.4);
    for (let i = 0; i < 3; i++) circ(c, 0, -39 + i * 5.6, 1.5, '#e8b73a', 1.1);
    box(c, -3, -43, 6, 26, 0, '#f2f2f2', 1.4); 
    circ(c, 0, -49, 9.4, '#f4c9a0');
    eye(c, 3, -50, 2.6, 1); c.beginPath(); c.moveTo(1, -45); c.lineTo(8, -45); c.strokeStyle = '#4a2a14'; c.lineWidth = 2.2; c.stroke();
    // 帽子（くまの毛の兵隊帽）
    box(c, -8, -70, 16, 18, 3, '#262626'); box(c, -9.4, -57, 19, 4, 1.5, '#e8b73a', 1.8); circ(c, 0, -63, 2.4, '#e8b73a', 1.2);
    // 銃（前の手）
    const sw = Math.sin(P.ph) * (P.run ? 3 : 0);
    limb(c, -7, -38, -11 - sw, -26, 5.4, shade(col, -0.2));
    let hx = 12, hy = -33;
    if (P.a >= 0 && P.tx != null) { hx = P.tx; hy = P.ty; } else if (P.air) hy = -38;
    limb(c, 8, -38, hx * 0.8, hy * 0.9 + -4, 5.4, col);
    c.save(); c.translate(hx * 0.8 - 4, hy * 0.9 - 4); c.rotate(Math.atan2(hy - -36, Math.max(4, hx)) * 0.6);
    box(c, -8, -2.6, 32, 5.2, 1.5, '#7a4a22', 1.8); box(c, 20, -3.6, 12, 7.2, 1, '#aab0b8', 1.6); poly(c, [32, -1.2, 40, 0, 32, 1.2], '#cfd4da', 1.4); c.restore();
    circ(c, hx * 0.8, hy * 0.9 - 4, 3.6, '#f4c9a0', 1.8);
  };
  DRAW.bear = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 5 : 0) + (P.air ? -3 : 0), bob = Math.sin(P.t * 0.08) * 0.8;
    ell(c, -9 + lk * 0.4, -7, 8.5, 8.5, shade(col, -0.08)); ell(c, 10 - lk * 0.4, -7, 8.5, 8.5, col);
    ell(c, -9 + lk * 0.4, -3, 5.2, 3.2, c2, 1.4); ell(c, 10 - lk * 0.4, -3, 5.2, 3.2, c2, 1.4);
    ell(c, 0, -29 + bob, 20, 21, col); ell(c, 1, -24 + bob, 12.5, 13, c2, 1.8);
    // ステッチ
    c.save(); c.setLineDash([2, 2.4]); c.beginPath(); c.moveTo(1, -36 + bob); c.lineTo(1, -12 + bob); c.strokeStyle = '#7a4a22'; c.lineWidth = 1.4; c.stroke(); c.restore();
    // 頭
    circ(c, -9, -64 + bob, 8, shade(col, -0.05)); circ(c, 11, -64 + bob, 8, col); circ(c, -9, -64 + bob, 4.4, c2, 0); circ(c, 11, -64 + bob, 4.4, c2, 0);
    ell(c, 1, -52 + bob, 17, 15.5, col);
    ell(c, 5, -48 + bob, 9, 7, c2, 1.8); circ(c, 8, -50 + bob, 2.8, '#4a2a14', 1.2);
    circ(c, -3, -56 + bob, 2.8, '#2a1a10', 0); circ(c, 11, -56 + bob, 2.8, '#2a1a10', 0); circ(c, -2.2, -57 + bob, 0.9, '#fff', 0); circ(c, 11.8, -57 + bob, 0.9, '#fff', 0);
    c.beginPath(); c.arc(5, -46 + bob, 3, 0.1, Math.PI - 0.1); c.strokeStyle = '#4a2a14'; c.lineWidth = 1.4; c.stroke();
    // リボン
    poly(c, [2, -37 + bob, -6, -41 + bob, -6, -33 + bob], '#d6455d', 1.8); poly(c, [2, -37 + bob, 10, -41 + bob, 10, -33 + bob], '#d6455d', 1.8); circ(c, 2, -37 + bob, 2.4, '#b8334a', 1.4);
    armPair(c, P, 17, -34, 22, -22, 11, col, (c2_, x, y) => { circ(c2_, x, y, 9, col, 2.4); circ(c2_, x + 1, y + 1.5, 4, c2, 1.2); });
  };
  DRAW.top = (c, P, f) => {
    const col = f.col, c2 = f.col2, sp = P.spin ? P.t * 0.9 : P.t * 0.12;
    // 心棒の先
    poly(c, [-5, -12, 5, -12, 0, 1], '#cfcfcf', 2); 
    c.save(); c.translate(0, -26); c.rotate(P.run ? 0.1 : 0);
    // 円盤（しましま：回って見える）
    ell(c, 0, 4, 17, 8, shade(col, -0.2));
    c.save(); c.beginPath(); c.ellipse(0, 2, 17, 9, 0, 0, TAU); c.clip();
    for (let i = -4; i < 6; i++) { const x0 = ((i * 8 + sp * 3) % 40) - 17; c.fillStyle = i % 2 ? c2 : col; c.fillRect(x0, -8, 4.6, 22); }
    c.restore(); c.beginPath(); c.ellipse(0, 2, 17, 9, 0, 0, TAU); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
    // 上のドーム＝顔
    c.beginPath(); c.moveTo(-13, -1); c.quadraticCurveTo(-13, -20, 0, -20); c.quadraticCurveTo(13, -20, 13, -1); c.closePath(); fs(c, shade(col, 0.2), 2.4);
    eye(c, -3.4, -9, 3.6, 1); eye(c, 5.4, -9, 3.6, 1); c.beginPath(); c.arc(1, -4, 3, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    box(c, -1.8, -26, 3.6, 8, 1.4, '#e8b73a', 1.6); circ(c, 0, -27, 3.2, '#e8b73a', 1.6);
    c.restore();
    // ひも
    if (P.a < 0) { c.beginPath(); c.moveTo(15, -29); c.quadraticCurveTo(24, -26 + Math.sin(P.t * 0.2) * 3, 26, -16); c.strokeStyle = '#e8d9a8'; c.lineWidth = 2.2; c.stroke(); }
    // スピンのかげ
    if (P.spin) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, -22 + i * 3, 22 + i * 4, 6 + i, 0, 0.3 + sp * 0.2 + i, 2.2 + sp * 0.2 + i); c.stroke(); } }
  };
  DRAW.jack = (c, P, f) => {
    const col = f.col, c2 = f.col2, ext = P.a >= 0 && P.tx != null ? clamp(Math.hypot(P.tx, P.ty + 40) / 60, 0, 1) : 0;
    // はこ
    box(c, -14, -22, 28, 22, 3, c2); box(c, -14, -22, 28, 6, 2, shade(c2, 0.2), 1.8);
    for (let i = 0; i < 3; i++) circ(c, -8 + i * 8, -9, 2, '#f2d13c', 1.4);
    // ばね（のびる）
    const lift = (P.air ? 6 : 0) + (P.crouch ? -8 : 0) + Math.sin(P.t * 0.14) * 1.2 + ext * 6;
    const hy = -46 - lift;
    spring(c, 0, -22, 2, hy + 8, 7, 5, '#d8d8d8');
    // 頭
    circ(c, 2, hy - 2, 13, '#f7dfc4');
    // ぼうし（二色・先に鈴）
    poly(c, [-10, hy - 8, 14, hy - 8, 24, hy - 24, 14, hy - 38, 0, hy - 22], col, 2.2);
    poly(c, [0, hy - 22, 14, hy - 38, 24, hy - 24, 14, hy - 8], shade(col, -0.22), 2.2);
    circ(c, 14, hy - 38, 3.2, '#f2d13c', 1.6); circ(c, -11, hy - 8, 2.6, '#f2d13c', 1.4);
    eye(c, -1, hy - 3, 3.2, 1); eye(c, 8, hy - 3, 3.2, 1); circ(c, 3.6, hy + 2, 2.3, '#e0453f', 1.4);
    c.beginPath(); c.arc(3, hy + 4, 5.4, 0.2, Math.PI - 0.2); c.strokeStyle = '#8a1e1e'; c.lineWidth = 2; c.stroke();
    // 手（ばねでのびる）
    const sw = Math.sin(P.ph) * (P.run ? 3 : 0);
    spring(c, -8, hy + 18, -16 - sw, hy + 34, 3.4, 3, '#cfcfcf'); circ(c, -17 - sw, hy + 36, 5.2, '#fff', 2);
    let tx = 18, ty = hy + 30; if (P.a >= 0 && P.tx != null) { tx = P.tx; ty = P.ty; } else if (P.air) ty = hy + 20;
    spring(c, 8, hy + 18, tx, ty, 4 + ext * 2, Math.max(3, Math.round(Math.hypot(tx - 8, ty - hy - 18) / 11)), '#cfcfcf'); circ(c, tx, ty, 6.4, '#fff', 2.2);
  };
  DRAW.bag = (c, P, f) => { // おてだま
    ell(c, 0, -26, 25, 27, f.col, 3); c.save(); c.beginPath(); c.ellipse(0, -26, 23.5, 25.5, 0, 0, TAU); c.clip(); c.fillStyle = f.col2; c.fillRect(-26, -54, 26, 28); c.fillRect(0, -26, 26, 30); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-9, -40, 9, 6, -0.5, 0, TAU); c.fill(); c.restore();
    c.lineWidth = 2; c.strokeStyle = INK; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(-24, -26); c.lineTo(24, -26); c.moveTo(0, -52); c.lineTo(0, 0); c.stroke(); c.setLineDash([]); eye(c, -8, -30, 4.4, 0.4); eye(c, 9, -30, 4.4, 0.4); circ(c, 0, -54, 4.6, '#fff', 2.2);
  };
  DRAW.junk = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 6 : 0);
    box(c, -30 + lk * 0.4, -24, 26, 24, 4, '#6d5a48'); box(c, 4 - lk * 0.4, -24, 26, 24, 4, '#7d6853'); // 箱の足
    box(c, -26, -62, 52, 42, 5, col);    // 胴＝木箱
    c.beginPath(); c.moveTo(-26, -62); c.lineTo(26, -20); c.moveTo(26, -62); c.lineTo(-26, -20); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    circ(c, 0, -41, 8, c2, 2.2); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + P.t * 0.04; c.beginPath(); c.moveTo(0, -41); c.lineTo(Math.cos(a) * 11, -41 + Math.sin(a) * 11); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
    box(c, -22, -78, 44, 18, 4, '#8a6f55'); box(c, -14, -92, 14, 14, 3, '#a89279'); box(c, 2, -88, 12, 10, 3, '#6d5a48');
    circ(c, -12, -70, 5.6, '#fff', 2); circ(c, -11, -70, 2.4, '#b00', 0); circ(c, 11, -70, 4, '#fff', 2); circ(c, 11.6, -70, 1.8, '#222', 0);
    box(c, -11, -62, 24, 3, 1, '#222', 0);
    poly(c, [-18, -92, -14, -108, -7, -97, 0, -112, 7, -97, 14, -108, 18, -92], c2, 2.4);
    armPair(c, P, 26, -52, 36, -34, 12, '#8f8f8f', (c2_, x, y) => { circ(c2_, x, y, 12, '#9a8a78', 2.6); });
  };
  // ---- ここから、あとから増えたおもちゃ（12人）。ぜんぶ自作のベクター絵
  DRAW.ninja = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 6 : 0) + (P.air ? -3 : 0), fl = Math.sin(P.t * 0.3) * 4 + (P.run ? 5 : 0);
    box(c, -8 + lk * 0.5, -18, 7, 18, 2, shade(col, -0.3)); box(c, 1 - lk * 0.5, -18, 7, 18, 2, shade(col, -0.15));
    box(c, -10 + lk * 0.5, -3, 10, 4, 2, '#2a2a2a'); box(c, 0 - lk * 0.5, -3, 10, 4, 2, '#2a2a2a');
    poly(c, [-8, -44, -22, -42 + fl, -34, -36 + fl * 1.5, -24, -34, -8, -38], c2, 2); // 紙のおりひも（はちまきの尾）
    poly(c, [-11, -42, 11, -42, 13, -16, -13, -16], col, 2.4); poly(c, [0, -42, 13, -16, 0, -16], shade(col, -0.22), 0); // おり目
    c.beginPath(); c.moveTo(-11, -42); c.lineTo(13, -16); c.moveTo(11, -42); c.lineTo(-13, -16); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.stroke();
    box(c, -12, -30, 24, 4, 1, '#2a2a2a', 1.4); circ(c, 0, -28, 2.2, '#f2d13c', 1.2);
    box(c, -11, -58, 22, 18, 4, c2); box(c, -11, -52, 22, 7, 1, col, 1.8); eye(c, -3, -48.5, 2.6, 1); eye(c, 6, -48.5, 2.6, 1);
    poly(c, [-11, -58, 0, -66, 11, -58], shade(c2, -0.12), 2);
    armPair(c, P, 10, -36, 14, -24, 5.4, shade(col, -0.1), (c2_, x, y) => { c2_.save(); c2_.translate(x, y); c2_.rotate(R.t * 0.4); star(c2_, 0, 0, 7, 4, '#d8dde3', 1.6, 0); c2_.restore(); });
  };
  DRAW.wiz = (c, P, f) => {
    const col = f.col, c2 = f.col2, bob = Math.sin(P.t * 0.07) * 1.2, lk = Math.sin(P.ph) * (P.run ? 4 : 0);
    // あやつり糸
    c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; for (const [a, b] of [[-8, -64], [2, -70], [10, -60]]) { c.beginPath(); c.moveTo(a, b + bob); c.lineTo(a * 1.6, -150); c.stroke(); } c.restore();
    box(c, -7 + lk * 0.4, -10, 6, 10, 2, '#3b2a14'); box(c, 2 - lk * 0.4, -10, 6, 10, 2, '#3b2a14');
    poly(c, [-14, -8, 14, -8, 9, -42 + bob, -9, -42 + bob], col, 2.4); poly(c, [-14, -8, 14, -8, 12, -14, -12, -14], c2, 1.8); star(c, 0, -26 + bob, 4.6, 5, c2, 1.4, 0);
    circ(c, 1, -50 + bob, 9.6, '#f4d9bb'); poly(c, [-8, -46 + bob, 10, -46 + bob, 3, -34 + bob], '#eee', 1.8); // ひげ
    eye(c, -1.5, -52 + bob, 2.8, 1); eye(c, 6.5, -52 + bob, 2.8, 1);
    poly(c, [-13, -56 + bob, 15, -56 + bob, 6, -86 + bob, 0, -78 + bob], shade(col, -0.1), 2.4); box(c, -14, -58 + bob, 30, 4.4, 2, c2, 1.8); star(c, 4, -70 + bob, 3.4, 5, c2, 1.2, 0);
    // つえ
    let hx = 16, hy = -34; if (P.a >= 0 && P.tx != null) { hx = Math.max(10, P.tx * 0.8); hy = P.ty * 0.85; }
    limb(c, 8, -38 + bob, hx, hy, 5, shade(col, 0.1)); limb(c, hx - 4, hy + 18, hx + 4, hy - 26, 3.2, '#8a5a2b'); circ(c, hx + 5, hy - 29, 5.4, c2, 2); circ(c, hx + 5, hy - 29, 2.4, '#fff', 0);
    limb(c, -8, -38 + bob, -14 - lk, -26, 5, shade(col, -0.2));
  };
  DRAW.cat = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 7 : 0) + (P.air ? -3 : 0), tw = Math.sin(P.t * 0.15) * 4;
    // しっぽ
    c.beginPath(); c.moveTo(-12, -14); c.quadraticCurveTo(-30, -16 + tw, -26, -36 + tw); c.strokeStyle = INK; c.lineWidth = 8.4; c.lineCap = 'round'; c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.stroke();
    box(c, -11 + lk * 0.5, -10, 7, 10, 3, shade(col, -0.2)); box(c, 4 - lk * 0.5, -10, 7, 10, 3, shade(col, -0.1));
    ell(c, 0, -20, 16, 11, col); ell(c, 2, -17, 9, 6, c2, 0);
    // ぜんまい
    c.save(); c.translate(-6, -30); c.rotate(P.t * 0.12 * (P.run ? 3 : 1)); limb(c, 0, 0, 0, -6, 2.2, '#c9c9c9'); ell(c, -3.4, -8, 3.6, 2.4, '#f3b441', 1.6); ell(c, 3.4, -8, 3.6, 2.4, '#f3b441', 1.6); c.restore();
    circ(c, 8, -34, 12, col); poly(c, [-1, -42, 1, -56, 9, -45], col, 2.2); poly(c, [9, -45, 17, -56, 19, -41], col, 2.2); poly(c, [1.4, -45, 2, -52, 6, -46], '#f4a6a6', 0);
    eye(c, 6, -36, 3.4, 1, '#3a6a20'); eye(c, 14, -35, 3, 1, '#3a6a20'); poly(c, [11, -31, 14, -31, 12.5, -28.6], '#e07a8a', 1); c.beginPath(); c.moveTo(18, -30); c.lineTo(28, -32); c.moveTo(18, -28.5); c.lineTo(28, -27); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
    armPair(c, P, 8, -22, 13, -14, 5.6, col, (c2_, x, y) => { circ(c2_, x, y, 5, c2, 2); for (let i = -1; i <= 1; i++) limb(c2_, x + 2, y + i * 3, x + 7, y + i * 3.4, 1.6, '#fff'); });
  };
  DRAW.tank = (c, P, f) => {
    const col = f.col, c2 = f.col2, rec = P.a >= 0 && P.tx != null ? clamp(P.a, 0, 1) : 0, bob = Math.sin(P.t * 0.5) * (P.run ? 0.8 : 0);
    // キャタピラ
    box(c, -26, -14 + bob, 52, 14, 7, '#3a3a3a'); for (let i = 0; i < 5; i++) circ(c, -18 + i * 9, -7 + bob, 4, '#8a8a8a', 1.4); for (let i = 0; i < 9; i++) { const x = -24 + i * 6 + (P.run ? (P.t * 1.2 % 6) : 0); if (x > -25 && x < 24) box(c, x, -15 + bob, 2.4, 3, 0.6, '#222', 0); }
    box(c, -22, -30 + bob, 44, 18, 4, col); box(c, -22, -22 + bob, 44, 4, 0, shade(col, -0.2), 0); star(c, -10, -22 + bob, 4.4, 5, c2, 1.4, 0);
    // ほうとう
    box(c, -10, -44 + bob, 26, 16, 6, shade(col, 0.1)); circ(c, 3, -37 + bob, 3, c2, 1.4);
    let L = 26 - rec * 8; limb(c, 14, -37 + bob, 14 + L, -39 + bob - (P.air ? 3 : 0), 7, '#6b6f60'); box(c, 14 + L - 2, -43 + bob, 6, 8, 2, '#4a4e44', 1.8);
    box(c, -3, -53 + bob, 8, 10, 3, '#4a4e44', 1.8); eye(c, 4, -37 + bob, 0.1, 0); // ハッチ
    circ(c, 1, -55 + bob, 6, '#f4c9a0'); eye(c, 3, -56 + bob, 2.6, 1); box(c, -5, -64 + bob, 12, 6, 3, shade(col, -0.2), 1.8);
  };
  DRAW.giraffe = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 4 : 0) + (P.air ? -3 : 0);
    // 足（積み木）
    box(c, -10 + lk * 0.4, -22, 8, 22, 1.6, '#e4584a'); box(c, 4 - lk * 0.4, -22, 8, 22, 1.6, '#4a8fd6');
    box(c, -16, -44, 32, 24, 3, col); box(c, -16, -44, 32, 5, 1, shade(col, 0.2), 1.6); for (const [x, y] of [[-8, -34], [4, -30], [-2, -38]]) box(c, x, y, 7, 7, 1.4, c2, 0);
    // 首（積み木をつなぐ）：攻撃のときはのびる
    let hx = 14, hy = -88; if (P.a >= 0 && P.tx != null) { hx = Math.max(8, P.tx); hy = P.ty - 8; }
    const nx0 = 8, ny0 = -44, n = 5;
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = nx0 + (hx - nx0) * t, y = ny0 + (hy - ny0) * t; box(c, x - 6, y - 6, 12, 12, 2, i % 2 ? '#f0c24a' : '#e4a23a', 2); }
    box(c, hx - 10, hy - 11, 24, 16, 5, col); poly(c, [hx + 14, hy - 4, hx + 22, hy - 2, hx + 22, hy + 3, hx + 14, hy + 3], shade(col, -0.1), 2); eye(c, hx + 4, hy - 4, 3.2, 1);
    box(c, hx - 4, hy - 19, 3.6, 9, 1.4, c2, 1.6); circ(c, hx - 2.4, hy - 20, 2.4, '#e4584a', 1.2); box(c, hx + 5, hy - 19, 3.6, 8, 1.4, c2, 1.6); circ(c, hx + 6.8, hy - 20, 2.4, '#e4584a', 1.2);
    limb(c, -14, -40, -20 - lk, -26, 4, shade(col, -0.2));
  };
  DRAW.ball = (c, P, f) => {
    const col = f.col, c2 = f.col2, sq = P.crouch ? 0.82 : 1, rot = P.spin ? P.t * 0.5 : Math.sin(P.ph) * 0.06;
    box(c, -9 + Math.sin(P.ph) * (P.run ? 4 : 0), -6, 9, 6, 3, '#e0453f'); box(c, 1 - Math.sin(P.ph) * (P.run ? 4 : 0), -6, 9, 6, 3, '#e0453f');
    c.save(); c.translate(0, -22 * sq); c.scale(1, sq); c.rotate(rot);
    circ(c, 0, 0, 19, col); c.save(); c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.clip(); c.fillStyle = c2; c.fillRect(-30, -4, 60, 8); c.fillStyle = shade(col, -0.2); c.fillRect(-30, 8, 60, 3); c.restore(); c.beginPath(); c.arc(0, 0, 19, 0, TAU); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
    circ(c, -7, -9, 4, 'rgba(255,255,255,.45)', 0); c.restore();
    if (!P.spin) { eye(c, 3, -26 * sq, 3.8, 1); eye(c, 12, -25 * sq, 3.4, 1); c.beginPath(); c.arc(8, -19 * sq, 4, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); }
    if (P.a >= 0 && P.tx != null) { limb(c, 12, -22, P.tx, P.ty, 5, col); circ(c, P.tx, P.ty, 5.4, '#fff', 2); }
  };
  DRAW.crab = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 5 : 0);
    for (let i = 0; i < 3; i++) { limb(c, -14 + i * 4, -12, -22 + i * 3 + (i % 2 ? lk : -lk) * 0.5, -1, 3, shade(col, -0.2)); limb(c, 14 - i * 4, -12, 22 - i * 3 - (i % 2 ? lk : -lk) * 0.5, -1, 3, col); }
    ell(c, 0, -20, 20, 13, col); ell(c, 0, -16, 13, 7, c2, 0); for (let i = -2; i <= 2; i++) circ(c, i * 5, -14, 1.4, '#e8b73a', 1);
    limb(c, -5, -30, -7, -40, 2.4, '#c9c9c9'); limb(c, 7, -30, 9, -40, 2.4, '#c9c9c9'); eye(c, -7, -42, 4.6, 1); eye(c, 9, -42, 4.6, 1);
    // ハサミ
    let hx = 24, hy = -26; if (P.a >= 0 && P.tx != null) { hx = P.tx; hy = P.ty; } else if (P.air) hy = -34;
    limb(c, -14, -26, -24, -34 + Math.sin(P.t * 0.1) * 2, 6, shade(col, -0.15)); claw(c, -26, -36, -1, shade(col, -0.15));
    limb(c, 12, -26, hx, hy, 6.4, col); claw(c, hx, hy, 1, col);
  };
  function claw(c, x, y, d, col) { c.save(); c.translate(x, y); c.scale(d, 1); ell(c, 2, 0, 9, 7.4, col, 2.4); poly(c, [4, -2, 15, -4, 11, 0, 15, 4, 4, 3], shade(col, 0.15), 2); c.restore(); }
  DRAW.snail = (c, P, f) => {
    const col = f.col, c2 = f.col2, bob = Math.sin(P.t * 0.05) * 0.8, crl = P.crouch ? 1 : 0;
    // からだ
    c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-26, -12, -12, -12); c.lineTo(14, -14); c.quadraticCurveTo(26, -18, 25, -32 + bob); c.quadraticCurveTo(24, -36, 20, -34); c.quadraticCurveTo(14, -24, 8, -4); c.lineTo(8, 0); c.closePath(); fs(c, col, 2.4);
    limb(c, 16, -33 + bob, 14, -46 + bob, 2.6, shade(col, 0.1)); limb(c, 23, -34 + bob, 28, -45 + bob, 2.6, shade(col, 0.1)); eye(c, 14, -48 + bob, 3.6, 1); eye(c, 28, -47 + bob, 3.6, 1);
    c.beginPath(); c.arc(21, -28 + bob, 3.6, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
    // オルゴールのから
    c.save(); c.translate(-6, -26); ell(c, 0, 0, 22, 22, c2); c.beginPath(); for (let a = 0; a < 14; a += 0.3) { const r = 1.4 + a * 1.35; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    c.restore(); box(c, -16, -50, 4, 10, 1.4, '#c9c9c9', 1.4); circ(c, -14, -52, 3, '#f3b441', 1.4);
    if (Math.floor(P.t / 14) % 2 && !P.crouch) { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(-30, -50 - (P.t % 14), 2.4, 0, TAU); c.fill(); c.stroke(); }
    if (P.a >= 0 && P.tx != null) { limb(c, 20, -22, P.tx, P.ty, 5, col); circ(c, P.tx, P.ty, 5.6, c2, 2); }
  };
  DRAW.kaiju = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 6 : 0) + (P.air ? -3 : 0), tl = Math.sin(P.t * 0.1) * 3;
    // しっぽ
    poly(c, [-14, -22, -40 - tl, -14, -48 - tl, -26, -36, -34, -14, -40], shade(col, -0.1), 2.4); for (let i = 0; i < 3; i++) poly(c, [-20 - i * 8, -34 + i * 4, -24 - i * 8, -42 + i * 4, -16 - i * 8, -38 + i * 4], c2, 1.6);
    box(c, -14 + lk * 0.5, -20, 12, 20, 4, shade(col, -0.2)); box(c, 3 - lk * 0.5, -20, 12, 20, 4, col); box(c, -17 + lk * 0.5, -5, 17, 6, 3, '#f3e9d0'); box(c, 1 - lk * 0.5, -5, 17, 6, 3, '#f3e9d0');
    ell(c, 0, -42, 20, 26, col); ell(c, 4, -36, 12, 18, shade(c2, 0.3), 0);
    for (let i = 0; i < 4; i++) poly(c, [-17 + i * 3, -58 + i * 9, -28 + i * 2, -62 + i * 9, -17 + i * 3, -50 + i * 9], c2, 1.8); // せなかのとげ
    // あたま
    ell(c, 8, -68, 16, 12, col); box(c, 10, -66, 18, 10, 4, shade(col, 0.1)); for (let i = 0; i < 4; i++) poly(c, [13 + i * 4.4, -64, 15 + i * 4.4, -59, 11 + i * 4.4, -59], '#fff', 1);
    eye(c, 8, -74, 3.8, 1, '#a02020'); poly(c, [2, -80, 8, -86, 12, -79], c2, 1.8);
    armPair(c, P, 16, -46, 20, -34, 8, col, (c2_, x, y) => { circ(c2_, x, y, 6.4, shade(col, 0.1), 2.2); for (let i = 0; i < 3; i++) poly(c2_, [x + 3, y - 4 + i * 3, x + 9, y - 3 + i * 3, x + 3, y - 2 + i * 3], '#fff', 1); });
  };
  DRAW.samurai = (c, P, f) => {
    const col = f.col, c2 = f.col2, wob = Math.sin(P.ph) * (P.run ? 2 : 0), lk = Math.sin(P.ph) * (P.run ? 5 : 0) + (P.air ? -3 : 0);
    box(c, -9 + lk * 0.5, -6, 8, 6, 2, '#6b4a2a'); box(c, 1 - lk * 0.5, -6, 8, 6, 2, '#6b4a2a');
    // こけしのからだ：はかま
    poly(c, [-12, -4, 12, -4, 9, -38 + wob * 0.3, -9, -38 + wob * 0.3], col, 2.4); box(c, -10, -34, 20, 5, 1, '#e8c07a', 1.6);
    poly(c, [-4, -38, 4, -38, 0, -22], c2, 1.4);
    // あたま
    circ(c, 0, -52 + wob * 0.3, 13, '#f6e2c4'); circ(c, 0, -62 + wob * 0.3, 9, '#1c1c1c'); circ(c, 0, -73 + wob * 0.3, 4.4, '#1c1c1c', 2); // まげ
    poly(c, [-13, -54, 13, -54, 13, -62, -13, -62], '#1c1c1c', 0);
    eye(c, 2, -50, 2.4, 1); eye(c, 9, -50, 2.2, 1); circ(c, 7, -44, 2, '#e07a8a', 0); box(c, -13, -57, 26, 3, 1, '#d8423b', 1.4);
    // かたな
    let hx = 14, hy = -30, ang = -0.9 + wob * 0.05;
    if (P.a >= 0 && P.tx != null) { hx = Math.max(6, P.tx * 0.55); hy = P.ty * 0.8; ang = Math.atan2(P.ty - hy, P.tx - hx); } else if (P.air) ang = -1.3;
    limb(c, 8, -32, hx, hy, 5, col); c.save(); c.translate(hx, hy); c.rotate(ang); box(c, -3, -2.4, 6, 4.8, 1.5, '#2a1d17', 1.6); box(c, 2, -5, 3, 10, 1, '#e8b73a', 1.4);
    const len = P.a >= 0 && P.tx != null ? Math.max(30, Math.hypot(P.tx - hx, P.ty - hy) + 16) : 38; poly(c, [5, -2, 5 + len, -1.4, 5 + len + 5, 0, 5 + len, 1.2, 5, 2], '#e6edf3', 1.8); c.restore();
    limb(c, -8, -32, -12 - lk, -22, 4.6, shade(col, -0.2));
  };
  DRAW.balloon = (c, P, f) => {
    const col = f.col, c2 = f.col2, fl = Math.sin(P.t * 0.06) * 2 + (P.air ? -3 : 0), lk = Math.sin(P.ph) * (P.run ? 4 : 0);
    // ひも
    c.beginPath(); c.moveTo(-2, -12); c.quadraticCurveTo(-14 + Math.sin(P.t * 0.1) * 4, -6, -10, 0); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.6; c.stroke();
    box(c, -8 + lk * 0.4, -8, 7, 8, 3.4, col); box(c, 3 - lk * 0.4, -8, 7, 8, 3.4, col);
    ell(c, 0, -24 + fl * 0.3, 15, 16, col); ell(c, -4, -29 + fl * 0.3, 5, 7, 'rgba(255,255,255,.4)', 0); ell(c, 2, -18, 8, 8, c2, 0);
    // みみ（ふうせん）
    ell(c, -8, -62 + fl, 5.6, 15, shade(col, 0.1), 2.2, -0.2); ell(c, 8, -62 + fl, 5.6, 15, col, 2.2, 0.2); ell(c, -8, -62 + fl, 2.6, 9, '#ffd6e4', 0, -0.2); ell(c, 8, -62 + fl, 2.6, 9, '#ffd6e4', 0, 0.2);
    circ(c, 1, -46 + fl, 12.4, col); eye(c, -2, -48 + fl, 3, 1); eye(c, 8, -48 + fl, 3, 1); circ(c, 5, -43 + fl, 1.8, '#e0455f', 1); c.beginPath(); c.moveTo(5, -41 + fl); c.lineTo(5, -39 + fl); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
    armPair(c, P, 11, -26, 15, -17, 5, col, (c2_, x, y) => circ(c2_, x, y, 5, c2, 2));
  };
  DRAW.penguin = (c, P, f) => {
    const col = f.col, c2 = f.col2, lk = Math.sin(P.ph) * (P.run ? 5 : 0), bob = Math.sin(P.t * 0.09) * 0.8;
    box(c, -9 + lk * 0.5, -6, 10, 6, 3, '#f3a63a'); box(c, 2 - lk * 0.5, -6, 10, 6, 3, '#f3a63a');
    ell(c, 0, -28 + bob, 18, 24, col); ell(c, 3, -24 + bob, 11.4, 18, c2, 0);
    ell(c, 0, -54 + bob, 13, 12, col); poly(c, [8, -53 + bob, 21, -50 + bob, 8, -47 + bob], '#f3a63a', 2); eye(c, 2, -56 + bob, 3.2, 1); eye(c, 10, -56 + bob, 2.8, 1);
    // たいこ
    c.save(); c.translate(10, -22 + bob); ell(c, 0, 0, 12, 7, '#e4584a', 2.4); box(c, -12, 0, 24, 11, 3, '#e8c07a', 2.2); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-12 + i * 8, 0); c.lineTo(-8 + i * 8, 11); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); } c.restore();
    let hx = 14, hy = -34 + Math.sin(P.t * 0.3) * (P.run ? 1 : 3); if (P.a >= 0 && P.tx != null) { hx = P.tx; hy = P.ty; }
    limb(c, 12, -40 + bob, hx, hy, 6, shade(col, 0.08)); limb(c, hx, hy, hx + 8, hy - 9, 2.8, '#d8b45a'); circ(c, hx + 9, hy - 10, 3, '#f2e4cf', 1.4);
    limb(c, -14, -38 + bob, -20 - lk, -26, 6, shade(col, -0.1));
  };

  function drawerOf(ch) {
    if (!DRAW[ch]) {
      const C = E.CH[ch];
      if (C && C.base) { const base = drawerOf(C.base), s = C.scale; DRAW[ch] = (c, P, f) => { c.save(); c.scale(s, s); base(c, Object.assign({}, P, { tx: P.tx != null ? P.tx / s : null, ty: P.ty != null ? P.ty / s : null }), f); c.restore(); }; } // 大きさちがい（ストーリー）：元の絵を s ばいに
      else DRAW[ch] = C && C.spr ? compose(C.spr) : DRAW.robo;
    }
    return DRAW[ch];
  }
  // ---- 組み立て絵：kits.js のおもちゃの spr（図形の並び）から、手で描かずに絵を作る。足もと (0,0)・右向き・上が -y。色は a＝メイン b＝サブ A＝うすい B＝こい w＝白 k＝ふち
  function sc(s, f) { switch (s) { case 'a': return f.col; case 'b': return f.col2; case 'A': return shade(f.col, 0.35); case 'B': return shade(f.col, -0.3); case 'w': return '#fff'; case 'k': return INK; case 'ff': return '#ffb02a'; default: return s || f.col; } }
  function prim(c, p, f, P) {
    const col = sc(p.c, f), lw = p.lw;
    c.save(); c.translate(p.x || 0, p.y || 0);
    if (p.anim === 'wag') c.rotate(Math.sin(P.t * 0.3) * 0.18); else if (p.anim === 'spin') c.rotate(P.t * 0.2);
    switch (p.t) {
      case 'box': box(c, -p.w / 2, -p.h / 2, p.w, p.h, p.r || 0, col, lw); break;
      case 'ell': ell(c, 0, 0, p.w / 2, p.h / 2, col, lw); break;
      case 'circ': circ(c, 0, 0, p.r, col, lw); break;
      case 'poly': c.translate(-(p.x || 0), -(p.y || 0)); poly(c, p.pts, col, lw); break;
      case 'line': c.translate(-(p.x || 0), -(p.y || 0)); limb(c, p.x0, p.y0, p.x1, p.y1, p.w, col); break;
      case 'star': star(c, 0, 0, p.r, p.n || 5, col, lw, -Math.PI / 2 + (p.anim ? 0 : 0)); break;
      case 'flame': { const k = 0.7 + 0.3 * Math.sin(P.t * 0.9), L = p.len * (P.air || P.run ? 1.25 : 0.8) * k; poly(c, [-5, 0, 0, L, 5, 0], '#ff7a2a', 1.6); poly(c, [-2.6, 0, 0, L * 0.6, 2.6, 0], '#ffd23f', 0); break; }
      case 'prop': { c.rotate(P.t * 0.6); ell(c, 0, 0, p.r, p.r * 0.2, col, 1.4); ell(c, 0, 0, p.r * 0.2, p.r, col, 1.4); break; }
      case 'siren': { const on = Math.floor(P.t / 8) % 2; box(c, -5, -4, 10, 8, 3, on ? '#e0453f' : '#4a7be0', 1.8); break; }
      case 'holes': for (let i = 0; i < p.n; i++) box(c, i * p.dx - 1.6, -3, 3.2, 6, 1, INK, 0); break;
      case 'zig': { c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(-p.w / 2 + i * p.w / 6, (i % 2 ? -1 : 1) * p.h / 2 * 0.9); c.lineWidth = 2; c.strokeStyle = sc('b', f); c.stroke(); break; }
      case 'keysrow': { const n = 6, w = p.w / n; for (let i = 0; i < n; i++) box(c, -p.w / 2 + i * w, -2, w - 0.5, 10, 1, '#f4f4ee', 1.1); for (let i = 0; i < n - 1; i++) if (i !== 2) box(c, -p.w / 2 + (i + 1) * w - 2, -4, 4, 6, 1, INK, 0); break; }
      case 'jaw': { const open = P.a >= 0 && P.a < 0.5 ? 10 : 3 + Math.sin(P.t * 0.12) * 1.2; c.save(); c.translate(-p.w / 2, p.h / 2); c.rotate(-open * 0.03); box(c, 0, -p.h, p.w, p.h, 4, col, lw); circ(c, p.w * 0.85, -p.h * 0.5, 2.2, INK, 0); c.restore(); break; }
      case 'ringo': { c.save(); c.rotate(-0.3); ell(c, 0, 0, p.w / 2, p.h / 2, 'rgba(0,0,0,0)', 0); c.lineWidth = 3; c.strokeStyle = col; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, TAU); c.stroke(); c.restore(); break; }
      case 'swirl': { c.beginPath(); for (let i = 0; i < 18; i++) { const r = p.r * i / 18, an = i * 0.7 + P.t * 0.08; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); } c.lineWidth = 2; c.strokeStyle = sc('b', f); c.stroke(); break; }
      default: break;
    }
    c.restore();
  }
  function handProp(c, kind, fx, fy, sx, sy, f) {
    const an = Math.atan2(fy - sy, fx - sx);
    c.save(); c.translate(fx, fy);
    if (kind === 'ball') circ(c, 0, 0, 5.2, sc('A', f), 2);
    else if (kind === 'nozzle') { c.rotate(an); box(c, -2, -3.6, 14, 7.2, 3, sc('b', f), 2); circ(c, 14, 0, 3, '#7fd8ff', 1.4); }
    else if (kind === 'bucket') { c.rotate(an); poly(c, [0, -9, 16, -9, 20, 6, 0, 8], sc('b', f), 2.2); }
    else if (kind === 'baton') { c.rotate(an); limb(c, 0, 0, 24, 0, 4, '#2a1d17'); }
    else if (kind === 'stick') { c.rotate(an); limb(c, -2, 0, 20, 0, 2.6, '#e8d8b0'); circ(c, 21, 0, 3.2, '#e8d8b0', 1.4); }
    else if (kind === 'sword') { c.rotate(an); box(c, -2, -2.4, 8, 4.8, 1, INK, 0); limb(c, 6, 0, 36, 0, 3.6, '#e8eaf2'); }
    c.restore();
  }
  function compose(spr) {
    return (c, P, f) => {
      const bob = P.run ? 0 : Math.sin(P.t * 0.08) * 0.8, lk = Math.sin(P.ph) * (P.run ? 6 : 0) + (P.air ? -3 : 0);
      const L = spr.legs || { k: 'none' };
      if (L.k === 'legs') { limb(c, -6 + lk * 0.5, -12, -6 + lk * 0.5, -1, L.w || 6, sc(L.c || 'k', f)); limb(c, 6 - lk * 0.5, -12, 6 - lk * 0.5, -1, L.w || 6, sc(L.c || 'k', f)); box(c, -11 + lk * 0.5, -3, 11, 4, 2, INK, 0); box(c, 1 - lk * 0.5, -3, 11, 4, 2, INK, 0); }
      else if (L.k === 'tread') { box(c, -L.w / 2, -10, L.w, 12, 6, sc(L.c || 'k', f), 2); for (let i = 0; i < 5; i++) circ(c, -L.w / 2 + 6 + i * (L.w - 12) / 4, -4, 3.4, '#8a8f98', 1.2); }
      else if (L.k === 'wheels') { for (const wx of [-9, 9]) { c.save(); c.translate(wx, -6); c.rotate(P.ph * 0.8 + P.t * 0.02); circ(c, 0, 0, 6.4, sc('k', f), 2); line2(c, 5); c.restore(); } }
      c.save(); c.translate(0, bob);
      for (const p of spr.back || []) prim(c, p, f, P);
      const A = spr.arms || {};
      if (!A.none) armPair(c, P, A.sx, A.sy, A.rx, A.ry, A.w, sc(A.c || 'a', f), (c2, x, y) => handProp(c2, A.hand, x, y, A.sx, A.sy, f));
      for (const p of spr.body || []) prim(c, p, f, P);
      for (const e of spr.eyes || []) eye(c, e.x, e.y, e.r, 1);
      c.restore();
    };
  }
  function line2(c, r) { c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.lineWidth = 1.6; c.strokeStyle = '#8a8f98'; c.stroke(); }

  const FX_LINES = { slash: 1, kick: 1, punch: 1, spin: 1, spring: 1, hug: 1, drill: 1, ring: 1, shield: 1, lid: 1, prop: 1, horn: 1 };

  // ------------------------------------------------------------------ 状態
  const R = { pal: [], safeT: 0, safeB: 0, parts: [], cam: { x: 0, y: -80, z: 1, tx: 0, ty: -80, tz: 1 }, shake: 0, flash: 0, fl: [], t: 0, pops: [], W: 800, H: 450, dpr: 1, banner: null, slow: 0 };
  function reset(st) {
    R.parts.length = 0; R.pops.length = 0; R.shake = 0; R.flash = 0; R.t = 0; R.banner = null; R.slow = 0;
    R.fl = st.fighters.map(f => ({ ph: 0, land: 0, hit: 0, sq: 0, tumble: 0, face: f.face, trail: [], blink: 0, show: 0, flashT: 0, jx: 0 }));
    const S = E.STAGES[st.stage]; R.cam.x = R.cam.tx = 0; R.cam.y = R.cam.ty = (S.blast.t + S.blast.b) / 2 - 140; R.cam.z = R.cam.tz = 0.8;
    SC.reset(); camTarget(st, true);
  }
  function addPart(p) { if (R.parts.length > 240) R.parts.shift(); R.parts.push(p); return p; }
  function burst(x, y, n, col, sp, life, size, o) {
    if (CFG.reduced) n = Math.ceil(n * 0.4);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = sp * (0.4 + Math.random() * 0.8);
      addPart(Object.assign({ k: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.15, life: life * (0.6 + Math.random() * 0.6), max: life, size: size * (0.6 + Math.random() * 0.8), col }, o || {}));
    }
  }
  function event(e, st) {
    const fl = R.fl; SC.event(e, st);
    switch (e.t) {
      case 'hit': {
        const big = Math.min(1, e.p / 14);
        addPart({ k: 'spark', x: e.x, y: e.y, life: 9 + big * 8, max: 9 + big * 8, size: 16 + big * 26, rot: Math.random() * TAU, col: e.p > 9 ? '#fff3b0' : '#ffffff' });
        burst(e.x, e.y, 6 + Math.floor(big * 10), e.p > 9 ? '#ffd23f' : '#ffffff', 3 + big * 5, 16, 3);
        R.shake = Math.max(R.shake, 2 + big * 9); if (fl[e.d]) { fl[e.d].hit = 10; fl[e.d].flashT = 6; }
        if (e.p > 10) R.slow = 0;
        break;
      }
      case 'block': addPart({ k: 'ring', x: e.x, y: e.y, life: 10, max: 10, size: 14, col: '#7fd8ff' }); burst(e.x, e.y, 5, '#7fd8ff', 3, 14, 2.4); R.shake = Math.max(R.shake, 2); break;
      case 'shbreak': burst(e.x, e.y, 18, '#7fd8ff', 6, 28, 4); R.shake = Math.max(R.shake, 8); break;
      case 'counter': addPart({ k: 'ring', x: e.x, y: e.y, life: 14, max: 14, size: 34, col: '#ffd23f' }); R.shake = Math.max(R.shake, 5); break;
      case 'land': if (fl[e.i]) { fl[e.i].land = 8; } burst(e.x, e.y, 4, 'rgba(255,255,255,.8)', 2.2, 14, 3, { g: 0 }); break;
      case 'slam': burst(e.x, e.y, 14, '#d8c9b0', 5, 22, 4, { g: 0.05 }); addPart({ k: 'ring', x: e.x, y: e.y, life: 14, max: 14, size: 60, col: '#fff' }); R.shake = Math.max(R.shake, 8); break;
      case 'jump': if (fl[e.i]) fl[e.i].sq = e.big ? -6 : -3; addPart({ k: 'ring', x: e.x, y: e.y, life: 10, max: 10, size: e.big ? 16 : 10, col: 'rgba(255,255,255,.9)' }); break;
      case 'bounce': burst(e.x, e.y, 6, '#fff', 3, 12, 3); R.shake = Math.max(R.shake, 3); break;
      case 'ko': {
        const c = E.CH[st.fighters[e.i].ch];
        const a = Math.atan2(e.vy, e.vx);
        for (let i = 0; i < 5; i++) addPart({ k: 'star', x: e.x, y: e.y, vx: Math.cos(a + (i - 2) * 0.35) * 5, vy: Math.sin(a + (i - 2) * 0.35) * 5, g: 0, life: 40, max: 40, size: 14 + i % 2 * 8, col: i % 2 ? c.color : '#fff', rot: i });
        addPart({ k: 'ring', x: e.x, y: e.y, life: 28, max: 28, size: 120, col: palOf(c.id, R.pal[e.i]).col });
        addPart({ k: 'ray', x: e.x, y: e.y, life: 22, max: 22, size: 260, rot: Math.atan2(e.vy, e.vx), col: '#fff' });
        R.shake = Math.max(R.shake, 12); R.flash = 0.55; R.slow = 28;
        if (e.star) { for (let i = 0; i < 9; i++) addPart({ k: 'star', x: e.x, y: e.y, vx: Math.cos(i * TAU / 9) * 6, vy: Math.sin(i * TAU / 9) * 6, g: 0, life: 50, max: 50, size: 12 + i % 3 * 6, col: i % 2 ? '#ffd23f' : '#fff', rot: i }); R.slow = 40; R.flash = 0.8; }
        break;
      }
      case 'respawn': burst(e.x, e.y, 10, '#ffd23f', 4, 24, 3.4, { g: -0.02 }); break;
      case 'ledge': burst(e.x, e.y - 20, 4, '#fff', 2, 10, 2.6); break;
      case 'move': {
        const m = E.MOVES[st.fighters[e.i].ch][e.k]; if (m && m.sm) addPart({ k: 'ring', x: e.x, y: e.y, life: 6, max: 6, size: 10, col: 'rgba(255,255,255,.7)' }); break;
      }
      case 'charge': break;
      case 'shoot': burst(e.x, e.y, 3, '#fff', 2, 8, 2.4); break;
      case 'pop': burst(e.x, e.y, 6, '#fff', 3, 12, 3); break;
      case 'grab': addPart({ k: 'ring', x: e.x, y: e.y, life: 8, max: 8, size: 20, col: '#fff' }); break;
      case 'throw': R.shake = Math.max(R.shake, 4); break;
      case 'dodge': burst(e.x, e.y, 6, 'rgba(255,255,255,.8)', 2, 14, 3, { g: 0 }); break;
      case 'buff': burst(e.x, e.y, 10, '#ffd23f', 3, 24, 3, { g: -0.04 }); break;
      case 'warp': burst(e.x, e.y, 9, '#fff', 3, 18, 3, { g: 0 }); addPart({ k: 'ring', x: e.x, y: e.y, life: 12, max: 12, size: 24, col: '#fff' }); addPart({ k: 'ring', x: e.x2, y: e.y2, life: 14, max: 14, size: 30, col: '#c8a8ff' }); break;
      case 'pshield': addPart({ k: 'ring', x: e.x, y: e.y, life: 14, max: 14, size: 40, col: '#fff' }); addPart({ k: 'star', x: e.x, y: e.y, vx: 0, vy: 0, g: 0, life: 14, max: 14, size: 26, col: '#7fd8ff', rot: 0 }); R.shake = Math.max(R.shake, 3); break;
      case 'tech': addPart({ k: 'ring', x: e.x, y: e.y, life: 12, max: 12, size: 34, col: '#fff' }); burst(e.x, e.y, 5, '#fff', 3, 14, 2.6, { g: 0 }); break;
      case 'dash': case 'dd': burst(e.x - (e.d || 1) * 10, e.y - 2, 4, 'rgba(255,255,255,.8)', 2, 12, 3, { g: -0.01 }); break;
      case 'pivot': burst(e.x, e.y - 2, 5, 'rgba(255,255,255,.8)', 2.4, 12, 3, { g: -0.01 }); break;
      case 'reflect': addPart({ k: 'ring', x: e.x, y: e.y, life: 12, max: 12, size: 30, col: '#ffd23f' }); break;
      case 'taunt': for (let i = 0; i < 3; i++) addPart({ k: 'star', x: e.x + (i - 1) * 14, y: e.y, vx: (i - 1) * 0.6, vy: -1.4, g: 0, life: 36, max: 36, size: 9, col: '#ffd23f', rot: i }); break;
      case 'mcancel': burst(e.x, e.y, 6, '#fff', 3, 14, 3, { g: 0 }); break;
      case 'sudden': R.banner = { text: CFG.T('サドンデス！'), t: 120 }; break;
    }
  }
  // 1フレームぶんの更新（試合の1ステップごとに呼ぶ）
  function tick(st) {
    R.t++; SC.tick(); if (st.cut) return;
    for (let i = R.parts.length - 1; i >= 0; i--) {
      const p = R.parts[i]; p.life--; if (p.life <= 0) { R.parts.splice(i, 1); continue; }
      if (p.vx != null) { p.x += p.vx; p.y += p.vy; p.vy += p.g || 0; p.vx *= 0.97; }
    }
    if (R.shake > 0) R.shake = Math.max(0, R.shake - 0.9);
    if (R.flash > 0) R.flash = Math.max(0, R.flash - 0.04);
    if (R.slow > 0) R.slow--;
    if (R.banner && --R.banner.t <= 0) R.banner = null;
    for (const f of st.fighters) {
      const a = R.fl[f.i]; if (!a) continue;
      const C = E.CH[f.ch];
      if (f.gr >= 0 && Math.abs(f.vx) > 0.3 && (f.s === 'free')) a.ph += Math.abs(f.vx) * 0.2; else if (f.s === 'free') a.ph *= 0.9;
      if (a.land > 0) a.land--; if (a.hit > 0) a.hit--; if (a.flashT > 0) a.flashT--;
      a.sq *= 0.82;
      a.face += (f.face - a.face) * 0.5;
      if (f.s === 'hurt' && f.hs > 3) a.tumble += (f.vx >= 0 ? 1 : -1) * Math.min(0.5, Math.hypot(f.vx, f.vy) * 0.03); else if (f.s === 'down') a.tumble = (f.vx >= 0 ? 1 : -1) * 1.45; else a.tumble *= 0.5;
      // 走るときのほこり
      if (f.s === 'free' && f.gr >= 0 && Math.abs(f.vx) > C.run * 0.8 && R.t % 6 === 0) addPart({ k: 'dot', x: f.x - f.face * 8, y: f.y - 1, vx: -f.face * 0.6, vy: -0.5, g: -0.01, life: 12, max: 12, size: 3, col: 'rgba(255,255,255,.7)' });
      // 吹っ飛びの尾
      if (f.s === 'hurt' && Math.hypot(f.vx, f.vy) > 7 && R.t % 2 === 0) addPart({ k: 'dot', x: f.x, y: f.y - C.h / 2, vx: 0, vy: 0, g: 0, life: 14, max: 14, size: 6 + Math.hypot(f.vx, f.vy) * 0.3, col: 'rgba(255,255,255,.55)' });
      if (f.s === 'atk' && f.buff > 0 && R.t % 8 === 0) addPart({ k: 'dot', x: f.x, y: f.y - C.h / 2, vx: 0, vy: -1, g: 0, life: 14, max: 14, size: 4, col: '#ffd23f' });
    }
    camTarget(st, false);
  }
  // カメラ：生きているみんなが画面に入るように、はなれたら引いて、近づいたら寄る。速く飛んでいる子は、行く先を少し先取りする。
  // HUD（上か下の帯）とヘッダーにかくれないように、使える帯の中に全員を入れる（R.safeT / R.safeB）。小さい画面ほど、寄りぎみ（読めるように）。
  function camTarget(st, snap) {
    const S = E.STAGES[st.stage], cam = R.cam, bl = S.blast;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 0; const fly = st.hr && st.hr.ph > 0;
    for (const f of st.fighters) {
      if (fly && f.i === 0) continue;
      if (f.s === 'out' || f.s === 'dead') continue;
      const C = E.CH[f.ch], cy = f.y - C.h / 2; n++;
      const look = f.s === 'hurt' ? 4 : 9; // 飛ばされているときは先を見すぎない
      const px = clamp(f.x + clamp(f.vx * look, -110, 110), bl.l + 60, bl.r - 60), py = clamp(cy + clamp(f.vy * look * 0.5, -60, 60), bl.t + 40, bl.b - 40);
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    if (!n) { x0 = x1 = 0; y0 = y1 = -80; }
    const sT = R.safeT || 0, sB = R.safeB || 0, bandH = Math.max(80, R.H - sT - sB);
    const asp = R.W / bandH, padX = 230, padY = 170;
    const minW = R.W >= 700 ? 780 : 780 - (700 - Math.max(360, R.W)) * 0.55; // せまい画面では、すこし寄って、おもちゃを読みやすく
    let w = Math.max(x1 - x0 + padX * 2, minW), h = Math.max(y1 - y0 + padY * 2, minW / asp);
    if (w / h > asp) h = w / asp; else w = h * asp;
    w = Math.min(w, (bl.r - bl.l) + 300); h = w / asp;
    const z = R.W / w, vh = R.H / z; // 画面ぜんぶの高さ（ワールド）
    let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 20 + h * 0.07;
    cx = clamp(cx, bl.l + 80 + w / 2 - 300, bl.r - 80 - w / 2 + 300); cy = clamp(cy, bl.t + h / 2 - 260, bl.b + 120 - h / 2);
    if (w >= (bl.r - bl.l) + 300 - 1) cx = (bl.l + bl.r) / 2;
    cy -= (sT - sB) / (2 * z); // 使える帯の真ん中に、みんなの真ん中がくる
    cam.tx = cx; cam.ty = cy; cam.tz = z;
    if (snap) { cam.x = cx; cam.y = cy; cam.z = cam.tz; return; }
    const k = 0.1;
    cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; cam.z += (cam.tz - cam.z) * (cam.tz < cam.z ? 0.14 : 0.07);
  }

  // ------------------------------------------------------------------ ステージ
  const SC = root.BrawlScene; // 景色・足場・アイテム・とっておきの絵（scene.js）

  function drawTrain(c, t, S, i) { // おもちゃ電車
    const w = t.x2 - t.x1, y = t.y, dir = S.thins[i].wrap.sp > 0 ? 1 : -1, col = i === 1 ? '#e0453f' : '#3f7fd0'; c.save();
    box(c, t.x1, y - 6, w, 8, 2, '#3a3a3a'); box(c, t.x1 + 4, y - 40, w - 8, 36, 9, col, 3); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(t.x1 + 12, y - 37, w - 24, 5); c.fillStyle = '#ffe9a0'; c.fillRect(t.x1 + 6, y - 13, w - 12, 4);
    for (let k = 0; k < 3; k++) box(c, t.x1 + 16 + k * ((w - 48) / 3 + 4), y - 31, (w - 48) / 3 - 4, 14, 4, '#cfeeff', 2);
    box(c, dir > 0 ? t.x2 - 30 : t.x1 + 4, y - 56, 26, 18, 5, shade(col, -0.2)); circ(c, dir > 0 ? t.x2 - 6 : t.x1 + 6, y - 20, 5, '#fff3b0', 2);
    for (let k = 0; k < 4; k++) { const x = t.x1 + 22 + k * ((w - 44) / 3); circ(c, x, y + 2, 9, '#4a4a55', 2.4); circ(c, x, y + 2, 3, '#ddd', 0); } c.restore();
  }

  // 上とくぎ（もどる技）の見た目の目印：種類ごとに、ひと目でちがいがわかるように（炎・ローター・つな・ふうせん・あわ・雲・パラシュート…）
  function drawRecFx(c, f, C, m) {
    const k = f.ks || {}, x = f.x, y = f.y, cy = y - C.h * 0.5, t = R.t, fr = f.mf, T = fr - m.s;
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    switch (m.kind) {
      case 'rocket': { if (T >= 0 && T < m.d) { c.translate(Math.sin(t * 2) * 1.5, 0); c.fillStyle = 'rgba(255,200,80,' + (0.3 + 0.5 * T / m.d) + ')'; c.beginPath(); c.arc(x, y + 4, 8 + T * 0.6, 0, TAU); c.fill(); } else if (T >= m.d && T < m.d + m.a) { poly(c, [x - 8, y, x, y + 34 + Math.sin(t) * 6, x + 8, y], '#ff7a2a', 1.8); poly(c, [x - 4, y, x, y + 18, x + 4, y], '#ffd23f', 0); } break; }
      case 'copter': { const w = Math.cos(t * 1.4) * 30; c.fillStyle = '#2a1d17'; c.fillRect(x - 3, y - C.h - 8, 6, 8); ell(c, x, y - C.h - 9, Math.abs(w) + 4, 3, '#d8dde3', 1.8); break; }
      case 'jet': { for (let i = 0; i < 3; i++) circ(c, x - f.vx * (i + 1) * 1.4, cy - f.vy * (i + 1) * 1.4, 7 - i * 2, i ? 'rgba(127,216,255,.6)' : '#7fd8ff', 0); break; }
      case 'tether': case 'magnet': { if (k.tt) { c.strokeStyle = m.kind === 'tether' ? '#e0a030' : '#d0453f'; c.lineWidth = m.kind === 'tether' ? 3 : 4; c.beginPath(); c.moveTo(x, cy); c.lineTo(k.tx, k.ty - C.h * 0.4); c.stroke(); circ(c, k.tx, k.ty - C.h * 0.4, 5, '#fff', 2); } break; }
      case 'stairs': { for (let i = 0; i < 3; i++) { const q = i * m.per; if (T >= q && T < q + m.per + 8) box(c, x - 18 - f.face * (T - q) * 1.2, y + 3 + Math.max(0, T - q - 2) * 2.4, 36, 6, 3, 'rgba(255,220,120,' + Math.max(0.1, 0.9 - (T - q) * 0.045) + ')', 1.4); } break; }
      case 'burner': { const h = 8 + (((k.fu | 0) % m.per) / m.per) * 14; poly(c, [x - 5, y - 18, x, y - 18 - h, x + 5, y - 18], '#ff8a2a', 1.4); poly(c, [x - 2.5, y - 18, x, y - 18 - h * 0.6, x + 2.5, y - 18], '#ffe58a', 0); break; }
      case 'gravwell': { c.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const q = 1 - ((t * 0.02 + i / 3) % 1); c.strokeStyle = 'rgba(170,130,255,' + (0.7 * (1 - q)) + ')'; c.beginPath(); c.ellipse(x, cy, m.rad * q, m.rad * q * 0.4, 0, 0, TAU); c.stroke(); } break; }
      case 'loop': { for (let i = 1; i < 5; i++) circ(c, x - f.vx * i * 1.3, cy - f.vy * i * 1.3, 9 - i * 1.6, i % 2 ? 'rgba(255,150,60,.75)' : 'rgba(255,226,130,.75)', 0); break; }
      case 'balloon': { c.strokeStyle = '#2a1d17'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y - C.h); c.lineTo(x, y - C.h - 22); c.stroke(); ell(c, x, y - C.h - 36, 18, 22, '#ff6a7a', 2.2); circ(c, x - 6, y - C.h - 42, 4, 'rgba(255,255,255,.6)', 0); break; }
      case 'bubble': { c.fillStyle = 'rgba(190,230,255,.28)'; c.beginPath(); c.arc(x, cy, C.h * 0.75, 0, TAU); c.fill(); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); circ(c, x - 10, cy - 14, 4, 'rgba(255,255,255,.8)', 0); break; }
      case 'lift': { box(c, x - 26, y + 2, 52, 9, 4, '#4a4f58', 2); for (let i = 0; i < 3; i++) limb(c, x - 20 + i * 20, y + 11, x - 20 + i * 20, y + 20 + Math.sin(t + i) * 3, 3, '#e0a030'); break; }
      case 'cloudstep': { for (const [dx, r] of [[-14, 12], [0, 16], [14, 12]]) circ(c, x + dx, y + 8, r, 'rgba(255,255,255,.92)', 1.6); break; }
      case 'parachute': { c.strokeStyle = '#2a1d17'; c.lineWidth = 1.4; for (const dx of [-24, 0, 24]) { c.beginPath(); c.moveTo(x, y - C.h * 0.8); c.lineTo(x + dx, y - C.h - 30); c.stroke(); } c.fillStyle = '#ffb02a'; c.beginPath(); c.ellipse(x, y - C.h - 34, 34, 20, 0, Math.PI, 0); c.fill(); c.lineWidth = 2.2; c.strokeStyle = '#2a1d17'; c.stroke(); break; }
      case 'fold': { poly(c, [x, cy, x - 36 * f.face, cy - 14, x - 28 * f.face, cy + 10], 'rgba(255,255,255,.75)', 1.6); break; }
      case 'gravflip': { for (let i = 0; i < 4; i++) { const yy = y + 6 - ((t * 3 + i * 14) % 56); c.strokeStyle = 'rgba(190,140,255,' + (0.8 - i * 0.15) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 10 + i * 7, yy + 6); c.lineTo(x - 10 + i * 7, yy - 6); c.stroke(); } break; }
      case 'spring': { if (T >= 0) { c.strokeStyle = '#8a8f98'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(x + (i % 2 ? 7 : -7), y + 2 + i * 4); c.stroke(); } break; }
      case 'pogo': case 'drill': case 'spinup': { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x, cy, 26, 10, t * 0.5, 0, TAU); c.stroke(); break; }
      case 'ghostrise': { c.globalAlpha = 0.45; for (let i = 1; i < 4; i++) circ(c, x, cy + i * 14, 12 - i * 2, 'rgba(235,240,255,.7)', 0); break; }
      case 'dropin': case 'blink': { if (f.inv > 0) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(x, cy, 14 + (t % 10), 0, TAU); c.stroke(); } break; }
      case 'slingshot': { if (T >= 0 && T < m.d) { c.strokeStyle = '#2a1d17'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - f.face * 30, cy - 10); c.lineTo(x - f.face * 8, cy); c.lineTo(x - f.face * 30, cy + 10); c.stroke(); } break; }
      case 'chargeleap': { if ((k.cc | 0) > 0) { c.strokeStyle = 'rgba(255,255,255,' + (0.4 + 0.5 * k.cc / m.cmax) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 2, 12 + k.cc * 0.6, Math.PI, TAU); c.stroke(); } break; }
      default: { for (let i = 0; i < 2; i++) circ(c, x - f.vx * i * 2, cy - f.vy * i * 2, 5 - i * 2, 'rgba(255,255,255,.6)', 0); }
    }
    c.restore();
  }
  // ------------------------------------------------------------------ キャラクター
  function poseOf(f, st) {
    const C = E.CH[f.ch], a = R.fl[f.i] || {};
    const P = { t: R.t + f.i * 7, ph: a.ph || 0, a: -1, tx: null, ty: null, run: f.s === 'free' && f.gr >= 0 && Math.abs(f.vx) > 0.6, air: f.gr < 0 && f.s !== 'ledge' && f.s !== 'getup', crouch: false, spin: false, buff: f.buff > 0 };
    let rot = 0, sx = 1, sy = 1, ox = 0, oy = 0, alpha = 1;
    switch (f.s) {
      case 'jsq': P.crouch = true; sy = 0.78; sx = 1.14; break;
      case 'lag': P.crouch = true; sy = 0.9; sx = 1.08; break;
      case 'free': if (f.gr < 0) { const k = clamp(f.vy / 12, -1, 1); sy = 1 + (k < 0 ? -k * 0.12 : k * 0.08); sx = 1 / sy; } break;
      case 'atk': {
        const m = E.MOVES[f.ch][f.mv];
        if (m) {
          const act = m.kind === 'counter' ? m.cf + m.cs : m.s;
          const fr = f.mf, bx = m.hb && m.hb[0] ? m.hb[0] : null;
          P.fx = m.fx; P.spin = m.fx === 'spin' && fr >= m.s && fr < m.s + m.a + 4;
          if (m.kind === 'tele' && fr >= 2 && fr < m.s) alpha = 0.12; // ワープ中は、ほとんど見えない
          if (m.kind === 'reflect' && fr >= m.s && fr < m.s + m.a) { sx = 1.06; }
          if (m.kind === 'spin') P.spin = true;
          if (bx) {
            const tt = m.a > 1 ? clamp((fr - m.s) / (m.a - 1), 0, 1) : 0;
            let hx = bx[0] + (bx[2] - bx[0]) * tt, hy = bx[1] + (bx[3] - bx[1]) * tt;
            if (m.kind === 'pound') { hx = 0; hy = 8; }
            if (fr < m.s) { P.a = fr / Math.max(1, m.s); const k = P.a; P.tx = lerp(-8, hx * 0.3, k * k); P.ty = lerp(bx[1] * 0.7, bx[1], k); sx = 1 + 0.05 * Math.sin(k * Math.PI); P.crouch = true; }
            else if (fr < m.s + m.a) { P.a = 0.5; P.tx = hx; P.ty = hy; sx = 1.1; sy = 0.96; }
            else { const k = clamp((fr - m.s - m.a) / Math.max(1, m.t - m.s - m.a), 0, 1); P.a = 0.8 + k * 0.2; P.tx = lerp(hx, 12, k); P.ty = lerp(hy, -C.h * 0.55, k); }
            if (m.bkb === undefined || !bx) P.a = P.a;
          } else if (m.kind === 'proj' || m.kind === 'buff' || m.kind === 'mine') {
            const k = clamp(fr / Math.max(1, m.t), 0, 1); P.a = k; P.tx = lerp(4, 30, Math.sin(k * Math.PI)); P.ty = -C.h * 0.55;
          }
          if (f.chg > 0 && fr === 3) { sx = 1.06; sy = 0.9; ox = Math.sin(R.t * 1.6) * 1.2; }
          if (m.kind === 'rise') { sy = 1.14; sx = 0.9; }
          if (m.kind === 'pound' && f.pf) { sy = 1.2; sx = 0.85; rot = 0; }
        }
        break;
      }
      case 'taunt': sy = 1 + 0.07 * Math.sin(f.sf * 0.5); sx = 1 / sy; rot = Math.sin(f.sf * 0.35) * 0.1; ox = Math.sin(f.sf * 0.5) * 1.5; break;
      case 'tech': alpha = 0.75; sy = 1.06; sx = 0.94; break;
      case 'hurt': rot = a.tumble || 0; sx = 1 + 0.04 * Math.sin(R.t); break;
      case 'down': rot = a.tumble || 1.45; oy = -2; break;
      case 'final': P.a = 0.5; P.tx = 30; P.ty = -C.h * 0.6; if (f.ft === 'vortex') { P.spin = true; } else if (f.ft === 'quake') { sy = 1.14; sx = 0.9; } else if (f.ft === 'rush') rot = f.face * 0.18; break;
      case 'bound': rot = Math.sin(R.t * 1.3 + f.i) * 0.3; ox = Math.sin(R.t * 2) * 3; break;
      case 'fly': rot = R.t * 0.35; oy = 0; break;
      case 'roll': rot = (f.thr > 0 ? 1 : -1) * f.sf * 0.45; oy = -C.h * 0.3; break;
      case 'spot': alpha = 0.45; break;
      case 'adodge': rot = (f.dvx >= 0 ? 1 : -1) * f.sf * 0.3; alpha = 0.8; oy = 0; break;
      case 'shield': P.crouch = true; sy = 0.9; sx = 1.06; break;
      case 'grab': P.a = 0.5; P.tx = 22; P.ty = -C.h * 0.55; break;
      case 'stun': rot = Math.sin(R.t * 0.4) * 0.25; sy = 0.9; break;
      case 'held': ox = Math.sin(R.t * 1.4) * 2; rot = 0.1; break;
      case 'ledge': P.air = false; rot = 0; break;
      case 'getup': P.air = false; break;
      case 'rez': break;
      default: break;
    }
    if (f.s === 'free' && f.gr >= 0 && !P.run) sy *= 1 + Math.sin(R.t * 0.08 + f.i) * 0.018;
    if (a.land > 0 && f.s !== 'hurt') { const k = a.land / 8; sy *= 1 - 0.2 * k; sx *= 1 + 0.18 * k; }
    sy *= 1 + (a.sq || 0) * -0.02; sx *= 1 - (a.sq || 0) * -0.016;
    P.rot = rot; P.sx = sx; P.sy = sy; P.ox = ox; P.oy = oy; P.alpha = alpha;
    return P;
  }
  function drawFighter(c, st, f, opt) {
    if (f.s === 'dead' || f.s === 'out') return;
    const C = E.CH[f.ch], P = poseOf(f, st), a = R.fl[f.i] || {};
    const face = Math.abs(a.face) < 0.15 ? (f.face || 1) : (a.face >= 0 ? 1 : -1);
    // 影
    const fb = E.floorBelow(st, f.x, f.y);
    if (fb != null && f.y - fb > -400 && f.s !== 'ledge') {
      const d = Math.max(0, fb - f.y), sc = clamp(1 - d / 360, 0.3, 1);
      c.fillStyle = 'rgba(0,0,0,' + (0.22 * sc) + ')'; c.beginPath(); c.ellipse(f.x, fb + 1, C.w * 0.6 * sc, 4 * sc, 0, 0, TAU); c.fill();
    }
    // 復活の台
    if (f.s === 'rez') {
      c.save(); c.translate(f.x, f.y); box(c, -44, 2, 88, 10, 4, '#ffd23f', 2.4); box(c, -40, 12, 80, 5, 2, '#d8a82a', 1.6); c.restore();
    }
    c.save();
    if (f.inv > 0 && f.inv % 4 < 2 && f.s !== 'dodge' && f.s !== 'roll' && f.s !== 'spot' && f.s !== 'adodge' && f.s !== 'ledge' && f.s !== 'getup') c.globalAlpha = 0.55;
    c.globalAlpha *= P.alpha;
    if (f.ks && f.ks.cl > 0) c.globalAlpha *= 0.2 + 0.1 * Math.sin(R.t * 0.2);
    c.translate(f.x + P.ox, f.y + P.oy);
    if (f.ks && f.ks.big > 0) c.scale(1 + 0.1 * f.ks.big, 1 + 0.1 * f.ks.big);
    if (f.s === 'hurt' || f.s === 'down' || f.s === 'roll' || f.s === 'adodge' || f.s === 'fly') { c.translate(0, -C.h * 0.45); c.rotate(P.rot); c.translate(0, C.h * 0.45); }
    else if (P.rot) c.rotate(P.rot);
    if (f.s === 'free' && f.gr >= 0 && Math.abs(f.vx) > 0.6) c.rotate(face * Math.min(0.12, Math.abs(f.vx) * 0.025));
    if (f.s === 'ledge') { c.translate(0, 0); }
    c.scale(face * P.sx, P.sy);
    const pl = palOf(f.ch, R.pal[f.i]);
    drawerOf(f.ch)(c, P, { col: pl.col, col2: pl.col2 });
    if (a.flashT > 0) { c.globalAlpha = 0.55 * a.flashT / 6; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -C.h * 0.5, C.w * 0.75, C.h * 0.55, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    c.restore();
    // 攻撃エフェクト（軌跡）
    if (f.s === 'atk') drawSwoosh(c, st, f, C);
    if (f.s === 'atk') { const rm = E.MOVES[f.ch][f.mv]; if (rm && E.KINDS[rm.kind] && E.KINDS[rm.kind].recovery) drawRecFx(c, f, C, rm); }
    // まもり
    if (f.s === 'atk' && E.MOVES[f.ch][f.mv] && E.MOVES[f.ch][f.mv].kind === 'reflect' && f.rfl) { c.save(); c.globalAlpha = 0.45; c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(f.x + f.face * 30, f.y - C.h * 0.5, 22, C.h * 0.55, 0, 0, TAU); c.fill(); c.globalAlpha = 0.9; c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.restore(); }
    if (f.s === 'shield') {
      const r = (C.h * 0.55) * (0.55 + 0.45 * Math.max(0, f.shd) / 100);
      c.save(); c.globalAlpha = f.pst > 0 ? 0.8 : 0.5; c.fillStyle = f.pst > 0 ? '#ffffff' : '#7fd8ff'; c.beginPath(); c.arc(f.x, f.y - C.h * 0.5, r, 0, TAU); c.fill(); c.globalAlpha = 0.9; c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); c.restore();
    }
    if (f.s === 'stun') { for (let i = 0; i < 3; i++) { const an = R.t * 0.2 + i * TAU / 3; star(c, f.x + Math.cos(an) * 16, f.y - C.h - 8 + Math.sin(an) * 4, 6, 5, '#ffd23f', 1.4, an); } }
    if (f.s === 'ledge') { /* 縁につかまっている手 */ const S = E.STAGES[st.stage], L = S.ledges[f.lg]; if (L) circ(c, L.x - L.dir * 4, L.y + 3, 5, '#fff', 2); }
    if (f.buff > 0) { c.save(); c.globalAlpha = 0.35 + 0.15 * Math.sin(R.t * 0.3); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.ellipse(f.x, f.y - C.h * 0.5, C.w * 0.8, C.h * 0.62, 0, 0, TAU); c.stroke(); c.restore(); }
    if (f.ks) { // 新しいとくぎの状態：ため・吸収・構え・遅い・動けない
      const k = f.ks, cy = f.y - C.h * 0.5; c.save(); c.lineWidth = 3;
      if (k.cc > 0) { c.strokeStyle = 'rgba(255,255,255,' + (0.4 + 0.5 * Math.min(1, k.cc / 40)) + ')'; c.beginPath(); c.arc(f.x + f.face * 18, cy, 8 + k.cc * 0.5 + Math.sin(R.t) * 1.5, 0, TAU); c.stroke(); }
      if (k.abs > 0) { c.globalAlpha = 0.5; c.fillStyle = '#c8d4ff'; c.beginPath(); c.ellipse(f.x, cy, C.w * 0.85, C.h * 0.62, 0, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.stroke(); }
      if (k.st) { star(c, f.x, f.y - C.h - 14 - (C.tagY || 0) * 0 + Math.sin(R.t * 0.2) * 2, 6, 4, '#ffd23f', 1.4, R.t * 0.05); }
      if (k.slow > 0) { c.strokeStyle = 'rgba(127,216,255,.85)'; c.setLineDash([4, 5]); c.beginPath(); c.ellipse(f.x, cy, C.w * 0.7, C.h * 0.6, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
      if (k.dot > 0) { for (let i = 0; i < 3; i++) circ(c, f.x + (i - 1) * 10, cy - 6 - ((R.t * 0.6 + i * 9) % 26), 3, 'rgba(140,220,90,.85)', 0); }
      if (k.mk > 0) { c.save(); c.translate(f.x, f.y - C.h - 20 - Math.sin(R.t * 0.2) * 2); circ(c, 0, 0, 9, '#c8282f', 2); c.fillStyle = '#fff'; c.fillRect(-1.8, -5, 3.6, 10); c.fillRect(-5, -1.8, 10, 3.6); c.restore(); }
      if (k.root > 0) { c.strokeStyle = '#d8dde3'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(f.x + (i - 1) * 8, f.y - 6, 5, 0, TAU); c.stroke(); } }
      c.restore();
    }
    if (f.chg > 0 && f.s === 'atk' && f.mf === 3) { const k = f.chg / 45; c.save(); c.strokeStyle = 'rgba(255,255,255,' + (0.4 + 0.5 * k) + ')'; c.lineWidth = 2 + 3 * k; c.beginPath(); c.arc(f.x, f.y - C.h * 0.5, C.h * 0.5 + k * 16 + Math.sin(R.t * 0.8) * 2, 0, TAU); c.stroke(); c.restore(); }
  }
  function drawSwoosh(c, st, f, C) {
    const m = E.MOVES[f.ch][f.mv]; if (!m || !m.hb || !m.hb.length || m.kind === 'proj') return;
    const fr = f.mf; if (fr < m.s - 1 || fr > m.s + m.a + 3) return;
    let arr = m.kind === 'pound' ? (f.pf ? m.hb : m.land ? m.land.hb : m.hb) : m.hb;
    if (m.seq) { const g = m.seq.find(q => fr >= m.s + q.at - 1 && fr < m.s + q.at + q.a + 3); if (!g) return; arr = g.hb; }
    const k = clamp((fr - m.s + 1) / (m.a + 3), 0, 1);
    c.save(); c.globalAlpha = (1 - k) * 0.85; c.lineCap = 'round';
    for (const h of arr) {
      const x0 = f.x + f.face * h[0], y0 = f.y + h[1], x1 = f.x + f.face * h[2], y1 = f.y + h[3], r = h[4];
      if (m.fx === 'ring' || m.fx === 'spin' || m.fx === 'lid' || m.fx === 'body') { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x1, y1, r * (0.8 + k * 0.4), 0, TAU); c.stroke(); }
      else {
        // 三日月の軌跡
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
        c.strokeStyle = '#fff'; c.lineWidth = Math.max(4, r * 0.7);
        c.beginPath(); c.moveTo(x0 - dx * 0.4 - f.face * 6, y0 - dy * 0.4 + 8 * (1 - k)); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - r * 0.9, x1 + dx * 0.2 + f.face * r * 0.7, y1 + dy * 0.2); c.stroke();
        if (L < 1) { c.beginPath(); c.arc(x1, y1, r * 0.7, 0, TAU); c.stroke(); }
      }
    }
    c.restore();
  }
  function drawProj(c, p) {
    c.save(); c.translate(p.x, p.y);
    if (SC.proj(c, p)) { c.restore(); return; }
    switch (p.k) {
      case 'gear': { c.rotate(R.t * 0.3); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); box(c, -2.4, -p.r - 3, 4.8, 6, 1, '#f3b441', 1.4); } circ(c, 0, 0, p.r, '#f3b441', 2.2); circ(c, 0, 0, p.r * 0.38, '#c9812a', 1.6); break; }
      case 'fist': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); limb(c, -p.r - 12, 0, -p.r, 0, 5, '#b9bdc6'); circ(c, 0, 0, p.r, '#d2d5dc', 2.6); for (let i = 0; i < 3; i++) limb(c, p.r * 0.3, -5 + i * 5, p.r * 0.8, -5 + i * 5, 2.6, '#bfc3cb'); break; }
      case 'cork': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); box(c, -9, -5, 18, 10, 4, '#d9a066', 2); box(c, -9, -5, 6, 10, 2, '#b88048', 1.4); limb(c, -24, 0, -10, 0, 1.6, 'rgba(255,255,255,.7)'); break; }
      case 'ball': { c.rotate(R.t * 0.2); circ(c, 0, 0, p.r, '#e0453f', 2.4); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, p.r, 0, Math.PI * 0.5); c.lineTo(0, 0); c.fill(); circ(c, -3, -3, 3, 'rgba(255,255,255,.6)', 0); break; }
      case 'mine': { const armed = p.t >= p.arm; ell(c, 0, 4, p.r, p.r * 0.55, '#4a4a4a', 2.4); ell(c, 0, 0, p.r * 0.8, p.r * 0.5, armed ? '#d0453f' : '#8a8a8a', 2); if (armed && Math.floor(R.t / 8) % 2) circ(c, 0, -2, 3, '#fff', 0); break; }
      case 'shuriken': { c.rotate(R.t * 0.6); star(c, 0, 0, p.r + 3, 4, '#d8dde3', 1.8, 0); circ(c, 0, 0, 2, '#444', 0); break; }
      case 'orb': { const g = c.createRadialGradient(0, 0, 1, 0, 0, p.r + 4); g.addColorStop(0, '#fff'); g.addColorStop(0.5, '#c8a8ff'); g.addColorStop(1, 'rgba(140,90,230,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.r + 4, 0, TAU); c.fill(); circ(c, 0, 0, p.r * 0.55, '#fff', 0); break; }
      case 'fire': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); poly(c, [-p.r * 1.7, 0, -p.r * 0.4, -p.r * 0.9, -p.r * 0.2, -p.r * 0.3], '#ff9a2a', 0); circ(c, 0, 0, p.r, '#ff7a2a', 2.4); circ(c, 2, -1, p.r * 0.6, '#ffd23f', 0); circ(c, 3, -1, p.r * 0.28, '#fff', 0); break; }
      case 'shell': { c.rotate(Math.atan2(p.vy, p.vx)); ell(c, 0, 0, p.r + 3, p.r * 0.7, '#6b6f60', 2.4); poly(c, [p.r + 2, -4, p.r + 10, 0, p.r + 2, 4], '#c9b27a', 1.8); box(c, -p.r, -3, 5, 6, 1, '#c9b27a', 1.2); break; }
      case 'note': { c.rotate(Math.sin(R.t * 0.2) * 0.3); ell(c, 0, 4, p.r * 0.7, p.r * 0.52, '#7fb069', 2.2, -0.4); limb(c, p.r * 0.55, 2, p.r * 0.55, -p.r * 1.3, 2.4, '#2a1d17'); poly(c, [p.r * 0.55, -p.r * 1.3, p.r * 1.3, -p.r * 0.8, p.r * 0.55, -p.r * 0.5], '#e8c07a', 1.6); break; }
      case 'flame': { const d = p.vx >= 0 ? 1 : -1, k = 1 - p.life / 22; c.scale(d, 1); for (let i = 0; i < 3; i++) { const r = p.r * (1.1 - i * 0.28) * (0.8 + 0.4 * Math.sin(R.t * 0.8 + i)); circ(c, -i * 4, 0, r, ['#e8452a', '#ff9a2a', '#ffe08a'][i], i === 0 ? 2 : 0); } break; }
      case 'dart': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); poly(c, [-10, -3, 4, -1.5, 9, 0, 4, 1.5, -10, 3], '#f4efe2', 1.8); poly(c, [-10, 0, -15, -5, -13, 0, -15, 5], '#f48fb1', 1.4); break; }
      case 'wave': { const d = p.vx >= 0 ? 1 : -1, k = p.t % 12 / 12; c.scale(d, 1); c.lineWidth = 3.4; for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,' + (0.9 - i * 0.25) + ')'; c.beginPath(); c.arc(-i * 9, 0, p.r * (0.7 + i * 0.22), -1.1, 1.1); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, p.r * 0.7, -1.1, 1.1); c.stroke(); break; }
      case 'missile': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); poly(c, [-p.r * 2.4, 0, -p.r, -p.r * 0.7, -p.r, p.r * 0.7], '#ffb02a', 0); ell(c, 0, 0, p.r * 1.4, p.r * 0.8, '#e8eaf2', 2); poly(c, [p.r * 1.2, -p.r * 0.7, p.r * 2.2, 0, p.r * 1.2, p.r * 0.7], '#e0453f', 1.8); break; }
      case 'jet': { for (let i = 0; i < 3; i++) circ(c, -i * 7, Math.sin(R.t * 0.5 + i) * 1.5, p.r * (1 - i * 0.22), 'rgba(127,216,255,' + (0.9 - i * 0.2) + ')', i ? 0 : 1.6); break; }
      case 'pool': case 'well': case 'gale': {
        const k = p.k === 'pool' ? ['rgba(90,170,255,.28)', '#7fd8ff'] : p.k === 'well' ? ['rgba(60,30,110,.36)', '#b48cff'] : ['rgba(255,255,255,.22)', '#fff'], rad = p.rad || 100, pulse = 1 + Math.sin(R.t * 0.15) * 0.05;
        c.fillStyle = k[0]; c.beginPath(); c.arc(0, 0, rad * pulse, 0, TAU); c.fill(); c.lineWidth = 2.4; c.strokeStyle = k[1]; c.setLineDash([8, 8]); c.lineDashOffset = -R.t * (p.k === 'gale' ? -1 : 1.2); c.stroke(); c.setLineDash([]);
        if (p.k === 'well') { circ(c, 0, 0, p.r * 0.6, '#12081f', 2); star(c, 0, 0, p.r, 4, 'rgba(180,140,255,.5)', 0, R.t * 0.12); } else circ(c, 0, 0, 8, k[1], 0); break; }
      case 'hook': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); limb(c, -34, 0, 0, 0, 3, '#4a4f58'); c.lineWidth = 4; c.strokeStyle = '#e0a030'; c.beginPath(); c.arc(4, 0, p.r * 0.8, -2.4, 2.4); c.stroke(); circ(c, 0, 0, 3, INK, 0); break; }
      case 'snare': { const armed = p.t >= p.arm; ell(c, 0, 4, p.r, p.r * 0.4, '#3a8fc4', 2.2); c.lineWidth = 2; c.strokeStyle = armed ? '#fff' : '#9ab'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 2, p.r * (0.3 + i * 0.25) * (armed ? 1 + Math.sin(R.t * 0.2 + i) * 0.1 : 1), Math.PI, 0); c.stroke(); } break; }
      case 'cuff': { c.rotate(R.t * 0.3); c.lineWidth = 3.4; c.strokeStyle = '#d8dde3'; c.beginPath(); c.arc(-4, 0, 6, 0, TAU); c.stroke(); c.beginPath(); c.arc(5, 0, 6, 0, TAU); c.stroke(); break; }
      case 'plane': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); c.rotate(Math.sin(R.t * 0.25) * 0.15); poly(c, [-12, -2, 14, 0, -12, 7], '#f4f2ea', 1.8); poly(c, [-12, -2, 14, 0, -4, -9], '#dfe3ea', 1.6); break; }
      case 'dancer': { const w = Math.sin(R.t * 0.3) * 3; poly(c, [-3, -12, -15 - w, 8, 15 + w, 8, 3, -12], '#f2a0c0', 2); circ(c, 0, -18, 6, '#f6d9c4', 1.8); circ(c, -2, -24, 3.4, '#a0486c', 0); break; }
      case 'wail': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); c.lineWidth = 3.4; for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,' + (0.95 - i * 0.28) + ')'; c.beginPath(); c.arc(-i * 11, 0, p.r * (0.6 + i * 0.25), -1.1, 1.1); c.stroke(); } break; }
      case 'ping': { for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(160,230,255,' + (0.9 - i * 0.28) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, p.r * (1 - i * 0.28) * (1 + Math.sin(R.t * 0.2) * 0.04), 0, TAU); c.stroke(); } break; }
      case 'key': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); box(c, -9, -4, 18, 8, 2, '#f4f4ee', 2); box(c, -3, -6, 6, 5, 1, INK, 0); break; }
      case 'staple': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); c.lineWidth = 2.6; c.strokeStyle = '#c8ccd2'; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-6, 4); c.lineTo(6, 4); c.lineTo(6, -4); c.stroke(); break; }
      case 'chord': { c.rotate(Math.sin(R.t * 0.2) * 0.3); ell(c, 0, 3, p.r * 0.75, p.r * 0.56, '#2a1d17', 1.8, -0.4); limb(c, p.r * 0.6, 2, p.r * 0.6, -p.r * 1.5, 2.4, '#2a1d17'); poly(c, [p.r * 0.6, -p.r * 1.5, p.r * 1.5, -p.r * 0.9, p.r * 0.6, -p.r * 0.8], '#f0d080', 1.6); break; }
      case 'plate': { c.rotate(R.t * 0.3); ell(c, 0, 0, p.r, p.r * 0.45, '#f4efe0', 2.2); ell(c, 0, -3, p.r * 0.6, p.r * 0.3, '#f06a5a', 1.6); break; }
      case 'void': { const g = c.createRadialGradient(0, 0, 2, 0, 0, p.r + 8); g.addColorStop(0, '#0b0613'); g.addColorStop(0.7, '#2f2640'); g.addColorStop(1, 'rgba(154,107,240,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.r + 8, 0, TAU); c.fill(); c.strokeStyle = '#9a6bf0'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, p.r, 0, TAU); c.stroke(); break; }
      case 'star': { star(c, 0, 0, 13 + Math.sin(R.t * 0.2) * 1.5, 5, '#ffd23f', 2, R.t * 0.04); break; }
      case 'tailstar': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); poly(c, [-p.r * 4, 0, -p.r, -p.r * 0.8, -p.r, p.r * 0.8], 'rgba(120,190,255,.85)', 0); star(c, 0, 0, p.r * 1.4, 5, '#ffd23f', 1.8, R.t * 0.3); break; }
      case 'ray': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); limb(c, -26, 0, 4, 0, 4, 'rgba(255,255,255,.55)'); limb(c, -14, 0, 4, 0, 2, '#fff'); circ(c, 4, 0, 3, '#fff', 0); break; }
      case 'mirror': { c.fillStyle = 'rgba(190,230,255,.45)'; box(c, -p.r, -p.rad, p.r * 2, p.rad * 2, 6, 'rgba(190,230,255,.5)', 2.4); limb(c, -p.r * 0.4, -p.rad * 0.7, p.r * 0.2, -p.rad * 0.2, 2, 'rgba(255,255,255,.9)'); break; }
      case 'grain': { circ(c, 0, 0, p.r * 0.7, '#e8c878', 1.8); circ(c, -3, -2, 2, '#fff', 0); break; }
      case 'sand': { c.fillStyle = 'rgba(232,200,120,.3)'; c.beginPath(); c.arc(0, 0, p.rad, 0, TAU); c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#e8c878'; c.setLineDash([3, 9]); c.lineDashOffset = -R.t; c.stroke(); c.setLineDash([]); for (let i = 0; i < 6; i++) circ(c, Math.sin(R.t * 0.05 + i * 1.1) * p.rad * 0.6, ((R.t * 0.8 + i * 21) % 60) - 30, 2, '#e8c878', 0); break; }
      case 'spore': { for (let i = 0; i < 3; i++) circ(c, Math.sin(R.t * 0.3 + i * 2) * 4, Math.cos(R.t * 0.25 + i * 2) * 4, p.r * (0.7 - i * 0.12), 'rgba(140,220,90,' + (0.8 - i * 0.2) + ')', i ? 0 : 1.6); break; }
      case 'pod': { const armed = p.t >= p.arm; ell(c, 0, 3, p.r, p.r * 0.7, armed ? '#9acd4a' : '#8a9a6a', 2.2); circ(c, -4, 0, 2.6, '#f4efe0', 0); circ(c, 4, 2, 2, '#f4efe0', 0); break; }
      case 'camp': { const rad = p.rad; c.fillStyle = 'rgba(255,170,60,.18)'; c.beginPath(); c.arc(0, 0, rad * (1 + Math.sin(R.t * 0.1) * 0.04), 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,200,90,.8)'; c.setLineDash([6, 8]); c.stroke(); c.setLineDash([]); poly(c, [-9, 14, 0, -20 - Math.sin(R.t * 0.4) * 5, 9, 14], '#ff7a2a', 1.8); poly(c, [-4, 14, 0, -6, 4, 14], '#ffd23f', 0); break; }
      case 'snowball': { circ(c, 0, 0, p.r, '#f4f8ff', 2.2); circ(c, -3, -3, 3, '#dbe8ff', 0); break; }
      case 'knock': { c.rotate(R.t * 0.2); box(c, -7, -7, 14, 14, 2, '#c88a4a', 2); circ(c, 3, 0, 1.6, '#f2c94c', 0); break; }
      case 'portal': { const q = (R.t * 0.2) % TAU; ell(c, 0, 0, p.r * 0.7, p.r * 1.25, '#2a1d4a', 2.4); ell(c, 0, 0, p.r * 0.4, p.r * 0.85, '#7a5aff', 0); c.strokeStyle = '#ffd23f'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, 0, p.r * 0.9, p.r * 1.45, 0, q, q + 2); c.stroke(); break; }
      case 'bumper': { circ(c, 0, 0, p.r, '#ff4a8a', 2.6); circ(c, 0, 0, p.r * 0.62, '#ffd2e4', 1.8); const k = 1 + Math.sin(R.t * 0.3) * 0.08; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, p.r * 1.2 * k, 0, TAU); c.stroke(); break; }
      case 'pinball': { circ(c, 0, 0, p.r, '#d8dde3', 2.2); circ(c, -3, -3, 3, '#fff', 0); break; }
      case 'bomb': { const hot = p.fz && p.t > p.fz - 16 && Math.floor(R.t / 3) % 2, boom = p.t >= p.fz; if (boom) { const k = 1 - p.life / 6; circ(c, 0, 0, p.r * (0.6 + k * 0.5), '#ffb02a', 2.4); circ(c, 0, 0, p.r * 0.55, '#fff3b0', 0); break; } circ(c, 0, 0, p.r, hot ? '#e0453f' : '#303038', 2.2); limb(c, 3, -p.r + 2, 8, -p.r - 6, 2, '#a98'); star(c, 9, -p.r - 7, 3.6, 5, '#ffd23f', 0, R.t * 0.3); break; }
      case 'wisp': { const w = Math.sin(R.t * 0.3) * 2; circ(c, 0, w, p.r, 'rgba(210,225,255,.9)', 1.8); circ(c, -p.r, w + 3, p.r * 0.5, 'rgba(210,225,255,.5)', 0); circ(c, 3, w - 2, 2, '#2a1d17', 0); break; }
      case 'tomoshibi': { const on = p.t % 54 < 12; if (on) { circ(c, 0, 0, 34, 'rgba(255,214,110,.35)', 0); circ(c, 0, 0, 22, 'rgba(255,236,170,.5)', 0); } else circ(c, 0, 0, 14, 'rgba(255,214,110,.18)', 0); limb(c, 0, 10, 0, 26, 3, '#8a6426'); box(c, -8, -9, 16, 18, 3, on ? '#fff6cf' : '#ffd98a', 2); poly(c, [-10, -9, 10, -9, 4, -15, -4, -15], '#c79a45', 1.8); box(c, -10, 8, 20, 3, 1, '#c79a45', 1.4); break; }
      case 'breeze': { c.globalAlpha *= Math.min(1, p.life / 14); c.lineWidth = 3; c.lineCap = 'round'; for (let i = -1; i < 2; i++) { c.strokeStyle = i ? 'rgba(255,255,255,.85)' : 'rgba(170,225,255,.95)'; c.beginPath(); c.arc(i * 3, i * p.r * 0.5, p.r * 0.45, Math.PI * 0.7, Math.PI * 2.1); c.lineTo(-p.r - 4, i * p.r * 0.5 + p.r * 0.35); c.stroke(); } break; }
      case 'sandbag': { poly(c, [-9, -8, 9, -8, 13, 10, -13, 10], '#d8b98a', 2.2); limb(c, -8, -8, 8, -8, 3, '#8f5a2c'); poly(c, [-4, -9, 4, -9, 7, -16, -7, -16], '#d8b98a', 1.8); break; }
      case 'letter': { c.rotate(Math.sin(R.t * 0.25) * 0.15); box(c, -13, -9, 26, 18, 2, '#fbf3dc', 2.2); c.lineWidth = 1.8; c.strokeStyle = INK; c.beginPath(); c.moveTo(-13, -9); c.lineTo(0, 2); c.lineTo(13, -9); c.stroke(); circ(c, 0, 2, 3.4, '#e5383b', 1.2); break; }
      case 'gear': { c.rotate(p.x * 0.07); star(c, 0, 0, p.r + 3, 9, '#8a6426', 2, 0); circ(c, 0, 0, p.r - 3, '#c79a45', 1.8); circ(c, 0, 0, 3.6, INK, 0); break; }
      case 'seedling': { if (!p.gw) { c.rotate(p.t * 0.15); ell(c, 0, 0, 7, 9, '#ffd24a', 2); break; } const k = Math.min(1, p.gw / 20); c.translate(0, p.r + 6); c.scale(k, k); limb(c, 0, 8, 0, -16, 3.4, '#58b85c'); ell(c, -10, -6, 9, 4.6, '#8fdc78', 1.8); ell(c, 10, -8, 9, 4.6, '#58b85c', 1.8); star(c, 0, -24, 14, 5, '#ffd24a', 2.2, -Math.PI / 2 + Math.sin(R.t * 0.1) * 0.15); circ(c, 0, -24, 4, '#fff6c8', 0); break; }
      case 'dusk': { circ(c, 0, 0, p.r + 9 + Math.sin(R.t * 0.2) * 3, 'rgba(120,80,220,.25)', 0); circ(c, 0, 0, p.r, '#2a1a58', 2.4); c.lineWidth = 2; c.strokeStyle = '#a98af0'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * 0.6 - R.t * 0.12, r = p.r * i / 17; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke(); for (let i = 0; i < 3; i++) { const a = R.t * 0.08 + i * 2.1; circ(c, Math.cos(a) * p.r * 0.75, Math.sin(a) * p.r * 0.75, 2, '#fff0a0', 0); } break; }
      case 'ember': { if (p.bg) { const k = 1 - p.life / 9; circ(c, 0, 0, p.r * (0.6 + k * 0.5), 'rgba(255,130,50,.8)', 2.2); star(c, 0, 0, p.r * (0.5 + k * 0.4), 8, '#ffe58a', 0, R.t * 0.1); break; } const h = p.on ? 17 + Math.sin(R.t * 0.5 + p.x) * 4 : 11; poly(c, [-8, 8, -5, -h * 0.5, 0, -h, 5, -h * 0.5, 8, 8], '#ff7a2a', 1.8); poly(c, [-4, 8, 0, -h * 0.45, 4, 8], '#ffe07a', 0); break; }
      case 'orbit': { c.rotate(R.t * 0.12); star(c, 0, 0, p.r + 4, 5, '#ffd23f', 2.2, 0); circ(c, -2, -2, 2.4, 'rgba(255,255,255,.85)', 0); break; }
      case 'button': { c.rotate(R.t * 0.2); circ(c, 0, 0, p.r + 2, '#ffd23f', 2.2); circ(c, 0, 0, p.r - 2, '#ffe58a', 1); for (const a of [-3, 3]) for (const b of [-3, 3]) circ(c, a, b, 1.5, INK, 0); break; }
      case 'beat': { const s = p.t % 24 < 12 ? 1 : 1.25; c.scale(s, s); ell(c, -5, 7, 6, 4.6, INK, 0); ell(c, 9, 4, 6, 4.6, INK, 0); limb(c, 0, 6, 0, -12, 1.6, INK); limb(c, 14, 3, 14, -15, 1.6, INK); poly(c, [-1, -12, 15, -16, 15, -10, -1, -6], '#e8b73a', 1.6); break; }
      case 'laser': { box(c, -16, -3.4, 32, 6.8, 3, '#6ff0c8', 1.6); box(c, -12, -1.3, 24, 2.6, 1, '#fff', 0); break; }
      case 'drone': { const w = (p.t / 11 | 0) % 2; box(c, -12, -7, 24, 13, 1, '#6ff0c8', 2); box(c, -7, -11, 4, 5, 0, '#6ff0c8', 1.4); box(c, 3, -11, 4, 5, 0, '#6ff0c8', 1.4); box(c, -6, -3, 4, 5, 0, INK, 0); box(c, 3, -3, 4, 5, 0, INK, 0); box(c, w ? -12 : -8, 6, 4, 5, 0, '#6ff0c8', 1.4); box(c, w ? 8 : 4, 6, 4, 5, 0, '#6ff0c8', 1.4); break; }
      case 'uki': { limb(c, 0, -14, 0, -44, 1, 'rgba(255,255,255,.7)'); circ(c, 0, 0, p.r, '#fff', 2.2); c.save(); c.beginPath(); c.rect(-p.r, -p.r, p.r * 2, p.r); c.clip(); circ(c, 0, 0, p.r, '#e5383b', 2.2); c.restore(); box(c, -2.4, -p.r - 5, 4.8, 6, 1, '#ffd23f', 1.4); break; }
      case 'cargo': { box(c, -22, -20, 44, 26, 5, '#f2efe6', 2.2); box(c, -22, -4, 44, 6, 1, '#d8342c', 1.2); for (const a of [-12, 0, 12]) box(c, a - 4, -16, 8, 9, 2, '#24344e', 1.2); circ(c, -12, 8, 5, INK, 0); circ(c, 12, 8, 5, INK, 0); break; }
      case 'tare': { c.globalAlpha *= 0.85; ell(c, 0, 0, p.rad || 78, 9, '#5a2f14', 2); ell(c, -14, -2, (p.rad || 78) * 0.55, 4, '#a5602a', 0); break; }
      case 'spark': { c.beginPath(); c.moveTo(-10, 0); for (let i = 1; i < 5; i++) c.lineTo(-10 + i * 5, (i % 2 ? -1 : 1) * (4 + Math.sin(R.t + i) * 2)); c.lineWidth = 3.4; c.strokeStyle = '#ffd23f'; c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#fff'; c.stroke(); break; }
      case 'tag': { c.rotate(Math.sin(R.t * 0.2) * 0.3); circ(c, 0, 0, p.r, '#c8282f', 2); circ(c, 0, 0, p.r * 0.55, '#f4efe0', 0); c.fillStyle = '#c8282f'; c.fillRect(-1.6, -p.r * 0.4, 3.2, p.r * 0.8); c.fillRect(-p.r * 0.4, -1.6, p.r * 0.8, 3.2); break; }
      case 'mag': { const sgn = Math.floor(p.t / (p.osc || 40)) % 2 ? -1 : 1, rad = p.rad; c.fillStyle = sgn > 0 ? 'rgba(220,70,70,.2)' : 'rgba(70,110,230,.2)'; c.beginPath(); c.arc(0, 0, rad, 0, TAU); c.fill(); c.lineWidth = 2.4; c.strokeStyle = sgn > 0 ? '#e0453f' : '#4a6ad0'; c.setLineDash([8, 8]); c.lineDashOffset = -R.t * sgn * 1.4; c.stroke(); c.setLineDash([]); c.font = '800 24px system-ui'; c.textAlign = 'center'; c.fillStyle = c.strokeStyle; c.fillText(sgn > 0 ? 'N' : 'S', 0, 8); break; }
      case 'bolt': { c.rotate(Math.atan2(p.vy, p.vx)); box(c, -8, -5, 16, 10, 2, '#d0453f', 2); box(c, -8, -5, 6, 10, 1, '#f4f4f6', 1.4); break; }
      case 'patch': { c.rotate(R.t * 0.2); box(c, -9, -5, 18, 10, 4, '#f4c8a0', 2); box(c, -3, -5, 6, 10, 0, '#6ac8e8', 0); break; }
      case 'prism': { c.rotate(R.t * 0.25); poly(c, [0, -p.r - 2, p.r + 2, p.r, -p.r - 2, p.r], '#dff0ff', 2); break; }
      case 'beam': { const d = p.vx >= 0 ? 1 : -1; c.scale(d, 1); const g = c.createLinearGradient(-90, 0, 4, 0); g.addColorStop(0, 'rgba(255,90,160,0)'); g.addColorStop(0.5, '#ffd23f'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(-90, -4, 94, 8); break; }
      default: circ(c, 0, 0, p.r, '#fff', 2);
    }
    c.restore();
  }
  function drawParts(c) {
    for (const p of R.parts) {
      const k = p.life / p.max;
      c.save(); c.globalAlpha = clamp(k * 1.4, 0, 1);
      switch (p.k) {
        case 'dot': c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + 0.5 * k), 0, TAU); c.fill(); break;
        case 'ring': c.strokeStyle = p.col; c.lineWidth = 4 * k + 1; c.beginPath(); c.arc(p.x, p.y, p.size * (1.6 - k * 0.8), 0, TAU); c.stroke(); break;
        case 'spark': { c.translate(p.x, p.y); c.rotate(p.rot); const s = p.size * (0.4 + 0.6 * Math.sin(Math.min(1, (1 - k) * 2) * 1.57)); star(c, 0, 0, s, 4, p.col, 2, 0); break; }
        case 'star': star(c, p.x, p.y, p.size * (0.5 + k * 0.5), 5, p.col, 2, R.t * 0.2 + p.rot); break;
        case 'ray': c.translate(p.x, p.y); c.rotate(p.rot); { const L = p.size * (1 - k * 0.3); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -10 * k); c.lineTo(L, 0); c.lineTo(0, 10 * k); c.closePath(); c.fill(); } break;
      }
      c.restore();
    }
  }

  // ------------------------------------------------------------------ 画面
  function labelOf(f, st, opt) {
    if (opt.labels && opt.labels[f.i]) return opt.labels[f.i];
    return f.lvl ? 'CPU' : 'P' + (f.i + 1);
  }
  function frame(c, st, view, opt) {
    opt = opt || {};
    const W = view.W, H = view.H, dpr = view.dpr; R.W = W; R.H = H; R.dpr = dpr;
    { // HUD とヘッダーがおおう帯（カメラは、この帯の外に出ないように、みんなを入れる）
      const M = hudMetrics(view, st.fighters.length, opt), hd = opt.headerH || 0;
      if (opt.nohud) { R.safeT = hd; R.safeB = 0; } else if (M.top) { R.safeT = Math.max(hd, M.y + M.ph + 4); R.safeB = 0; } else { R.safeT = hd; R.safeB = Math.max(0, H - M.y + 4); }
    }
    const S = E.STAGES[st.stage], cam = R.cam;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const z = cam.z;
    let shx = 0, shy = 0; if (R.shake > 0.3 && !CFG.reduced) { shx = (Math.random() - 0.5) * R.shake * 2; shy = (Math.random() - 0.5) * R.shake * 2; }
    c.save();
    c.setTransform(dpr * z, 0, 0, dpr * z, (W / 2 - cam.x * z + shx) * dpr, (H / 2 - cam.y * z + shy) * dpr);
    // 背景
    const vx0 = cam.x - W / 2 / z - 40, vx1 = cam.x + W / 2 / z + 40, vy0 = cam.y - H / 2 / z - 40, vy1 = cam.y + H / 2 / z + 40;
    SC.back(c, st, cam, W / z + 40, H / z + 40);
    // ブラストゾーンのふち
    const bl = S.blast;
    c.save(); if (!st.hr) { c.strokeStyle = 'rgba(255,80,80,.3)'; c.lineWidth = 3; c.setLineDash([14, 12]); c.strokeRect(bl.l, bl.t, bl.r - bl.l, bl.b - bl.t); } c.restore();
    for (const s of S.solids) SC.solid(c, s, S);
    for (let i = 0; i < st.th.length; i++) { if ((S.thins[i] || {}).wrap) drawTrain(c, st.th[i], S, i); else SC.thin(c, st.th[i], S, i); }
    SC.hazards(c, st); if (st.hr) SC.fieldMarks(c, st, W / z); SC.targets(c, st); SC.items(c, st, false);
    for (const f of st.fighters) if (f.s !== 'atk' || true) drawFighter(c, st, f, opt);
    SC.items(c, st, true); SC.finals(c, st, W / z);
    for (const p of st.pr) drawProj(c, p);
    drawParts(c);
    if (opt.boxes) {
      c.save(); c.lineWidth = 1.6;
      for (const f of st.fighters) { const C = E.CH[f.ch]; c.strokeStyle = 'rgba(80,160,255,.9)'; c.strokeRect(f.x - C.w / 2, f.y - C.h, C.w, C.h); const b = E.activeBoxes(st, f.i); if (b) { c.strokeStyle = 'rgba(255,60,60,.95)'; c.fillStyle = 'rgba(255,60,60,.25)'; for (const bx of b.boxes) { c.beginPath(); c.arc(bx.x, bx.y, bx.r, 0, TAU); c.fill(); c.stroke(); } } }
      c.restore();
    }
    c.restore();
    drawTags(c, st, view, opt, shx, shy);
    if (R.flash > 0) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = 'rgba(255,255,255,' + R.flash * 0.5 + ')'; c.fillRect(0, 0, W, H); }
    if (CFG.dark) { c.setTransform(dpr, 0, 0, dpr, 0, 0); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!opt.nohud) drawHud(c, st, view, opt);
    if (view.W) SC.overlay(c, st, view);
    if (R.banner) { c.save(); c.font = '800 ' + Math.round(clamp(W / 14, 20, 48)) + 'px "Dela Gothic One",system-ui,sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = INK; c.strokeText(R.banner.text, W / 2, H * 0.3); c.fillStyle = '#ffd23f'; c.fillText(R.banner.text, W / 2, H * 0.3); c.restore(); }
  }
  function pctColor(p) { // 白 → きいろ → 赤 → こい赤
    const k = clamp(p / 220, 0, 1);
    if (k < 0.5) { const t = k / 0.5; return 'rgb(255,' + Math.round(255 - 40 * t) + ',' + Math.round(255 - 180 * t) + ')'; }
    const t = (k - 0.5) / 0.5; return 'rgb(255,' + Math.round(215 - 170 * t) + ',' + Math.round(75 - 40 * t) + ')';
  }
  // ---- 同じ画面で2〜4人：スロットごとの色＋形のしるし・名前・ダメージ%・残機。HUD は下の帯（タッチの横向きでは上の帯）。
  function glyph(c, kind, x, y, r, fill) {
    c.beginPath();
    if (kind === 'circle') c.arc(x, y, r, 0, TAU);
    else if (kind === 'square') { c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7); }
    else if (kind === 'diamond') { c.moveTo(x, y - r * 1.15); c.lineTo(x + r * 1.05, y); c.lineTo(x, y + r * 1.15); c.lineTo(x - r * 1.05, y); c.closePath(); }
    else { c.moveTo(x, y - r * 1.05); c.lineTo(x + r * 1.1, y + r * 0.85); c.lineTo(x - r * 1.1, y + r * 0.85); c.closePath(); }
    c.fillStyle = fill; c.fill(); c.lineWidth = 1.6; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke();
  }
  function fitText(c, s, maxW) { if (c.measureText(s).width <= maxW) return s; while (s.length > 1 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1); return s + '…'; }
  function pctText(c, f, x, y, px, align, scale) { // 数字だけ大きく、% は小さく。ふちどりで、どんな背景でも読める
    const hid = f.ks && f.ks.cl > 0, n = hid ? '??' : String(Math.floor(f.pct)), big = px, sm = Math.round(px * 0.55);
    c.save(); c.translate(x, y); c.scale(scale, scale); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    c.font = '800 ' + big + 'px "Dela Gothic One",system-ui,sans-serif'; const wn = c.measureText(n).width;
    c.font = '800 ' + sm + 'px "Dela Gothic One",system-ui,sans-serif'; const wp = c.measureText('%').width;
    const x0 = align === 'right' ? -(wn + wp) : 0;
    c.lineWidth = Math.max(3, px * 0.16); c.strokeStyle = INK; c.fillStyle = pctColor(f.pct);
    c.font = '800 ' + big + 'px "Dela Gothic One",system-ui,sans-serif'; c.textAlign = 'left'; c.strokeText(n, x0, 0); c.fillText(n, x0, 0);
    c.font = '800 ' + sm + 'px "Dela Gothic One",system-ui,sans-serif'; c.strokeText('%', x0 + wn + 1, 0); c.fillText('%', x0 + wn + 1, 0);
    c.restore();
  }
  function hudMetrics(view, n, opt) {
    const W = view.W, H = view.H, gap = 6;
    const iL = opt.hudInsetL != null ? opt.hudInsetL : (opt.hudInset || 0), iR = opt.hudInsetR != null ? opt.hudInsetR : (opt.hudInset || 0);
    const avail = W - iL - iR - 12;
    const pw = clamp((avail - gap * (n - 1)) / n, 56, 156);
    const small = pw < 104 || H < 430, ph = small ? 44 : 58, total = pw * n + gap * (n - 1);
    const top = opt.hudTop != null && opt.hudTop >= 0;
    return { pw, ph, small, gap, x0: iL + 6 + Math.max(0, (avail - total) / 2), y: top ? opt.hudTop : H - ph - (opt.hudBottom != null ? opt.hudBottom : 8), top, n };
  }
  const faces = {};
  function hudFace(ch, pal, pl) { // カードの顔（小さな絵。1回だけ描く）
    const k = ch + ':' + pl.col; if (faces[k]) return faces[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 88; const c = cv.getContext('2d'), C = E.CH[ch], s = 88 / Math.max(34, C.h * 0.72); c.translate(44, 0); c.scale(s, s); c.translate(0, C.h + 3); drawerOf(ch)(c, { t: 0, ph: 0, a: -1, tx: null, ty: null }, { col: pl.col, col2: pl.col2 }); return (faces[k] = cv);
  }
  function drawHud(c, st, view, opt) {
    const n = st.mob || st.hr ? 1 : st.fighters.length, M = hudMetrics(view, n, opt), { pw, ph, small } = M;
    const fs0 = small ? 10 : 11.5;
    for (let i = 0; i < n; i++) {
      const f = st.fighters[i], C = E.CH[f.ch], x = M.x0 + i * (pw + M.gap), y = M.y, a = R.fl[i] || { hit: 0 };
      const pc = PCOL[(st.tm ? st.tm[i] : i) % 4], out = f.s === 'out', pl = palOf(f.ch, R.pal[i]), name = labelOf(f, st, opt);
      c.save(); c.globalAlpha = out ? 0.42 : 1;
      c.fillStyle = 'rgba(20,14,10,.72)'; rr(c, x, y, pw, ph, 11); c.fill(); c.lineWidth = 2.4; c.strokeStyle = pc; c.stroke();
      c.fillStyle = pc; c.globalAlpha = (out ? 0.42 : 1) * 0.9; rr(c, x + 3, y + 3, pw - 6, 4, 2); c.fill(); c.globalAlpha = out ? 0.42 : 1; // 上の細い帯＝スロットの色
      // 顔（おもちゃの色ちがい）
      const r = small ? 14 : 19, fx = x + 7 + r, fy = y + ph / 2 + 2;
      { const im = hudFace(f.ch, R.pal[i], pl); c.save(); c.beginPath(); c.arc(fx, fy, r, 0, TAU); c.fillStyle = shade(pl.col, 0.55); c.fill(); c.clip(); c.drawImage(im, fx - r, fy - r, r * 2, r * 2); c.restore(); c.beginPath(); c.arc(fx, fy, r, 0, TAU); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); if (f.fr) { star(c, fx + r * 0.8, fy - r * 0.8, 6, 5, '#ffe45a', 1.4, R.t * 0.1); } }
      const tx = x + 7 + r * 2 + 6, tw = x + pw - 6 - tx;
      // 名前の行：形のしるし＋ラベル（＋おもちゃの名前）
      glyph(c, PSHAPE[i % 4], tx + 5, y + 16, 4.6, pc);
      c.font = '800 ' + fs0 + 'px system-ui,sans-serif'; c.textAlign = 'left'; c.fillStyle = '#fff';
      const nm = small ? name : name + ' · ' + C.short[CFG.en ? 'en' : 'ja'];
      c.fillText(fitText(c, nm, tw - 14 - (st.mode === 'time' && !st.sudden ? 26 : st.training ? 0 : small ? 24 : 0)), tx + 14, y + 19.5);
      // 残機（または時間制のスコア）
      if (st.mode === 'time' && !st.sudden) { c.fillStyle = '#fff'; c.font = '800 ' + fs0 + 'px system-ui,sans-serif'; c.textAlign = 'right'; c.fillText((st.sc[i] >= 0 ? '+' : '') + st.sc[i], x + pw - 7, y + 19.5); }
      else if (!st.training) {
        if (small) { // せまいカード：● の右に数字（残機）
          c.fillStyle = pl.col; c.beginPath(); c.arc(x + pw - 21, y + 15.5, 4, 0, TAU); c.fill(); c.lineWidth = 1.3; c.strokeStyle = INK; c.stroke();
          c.fillStyle = '#fff'; c.font = '800 ' + fs0 + 'px system-ui,sans-serif'; c.textAlign = 'left'; c.fillText('×' + f.stk, x + pw - 15, y + 19.5);
        } else {
          const mx = Math.min(f.stk, 5), pr = 3.4, py = y + ph - 9;
          for (let k = 0; k < mx; k++) { c.fillStyle = pl.col; c.beginPath(); c.arc(tx + 4 + k * (pr * 2 + 3), py, pr, 0, TAU); c.fill(); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); }
          if (f.stk > mx) { c.fillStyle = '#fff'; c.font = '700 10px system-ui'; c.textAlign = 'left'; c.fillText('+' + (f.stk - mx), tx + 4 + mx * (pr * 2 + 3) - 2, py + 3.5); }
        }
      }
      if (st.fsg && !out) { c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 6, y + ph - 5, pw - 12, 2.6); c.fillStyle = f.fr ? 'hsl(' + (R.t * 8 % 360) + ',95%,65%)' : '#ffd23f'; c.fillRect(x + 6, y + ph - 5, (pw - 12) * (f.fr ? 1 : (f.fm || 0) / 100), 2.6); }
      // ダメージ%（右下、大きく）
      if (out) { c.fillStyle = '#fff'; c.font = '800 ' + (small ? 14 : 18) + 'px system-ui,sans-serif'; c.textAlign = 'right'; c.fillText('OUT', x + pw - 8, y + ph - 9); }
      else if (st.hp) { const v = Math.max(0, st.hp - f.pct) / st.hp, bw = pw - r * 2 - 22; c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, tx, y + ph - 18, bw, 9, 4); c.fill(); c.fillStyle = v > 0.5 ? '#6ad07a' : v > 0.22 ? '#ffd23f' : '#ff5a4a'; if (v > 0.02) { rr(c, tx, y + ph - 18, bw * v, 9, 4); c.fill(); } }
      else pctText(c, f, x + pw - 7, y + ph - (small ? 8 : 9), small ? 20 : 27, 'right', 1 + a.hit * 0.03);
      c.restore();
    }
  }
  // 名前のしるし（頭の上。画面の大きさで描く＝ひいても小さくならない）と、画面の外にいる子の矢印
  function drawTags(c, st, view, opt, shx, shy) {
    const W = view.W, H = view.H, cam = R.cam, z = cam.z, n = st.fighters.length;
    const toX = x => W / 2 + (x - cam.x) * z + shx, toY = y => H / 2 + (y - cam.y) * z + shy;
    const sT = R.safeT || 0, sB = R.safeB || 0, m = 20, showPct = n >= 3 || W < 520;
    c.save(); c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); c.lineJoin = 'round'; c.textAlign = 'center';
    for (const f of st.fighters) {
      if (f.s === 'dead' || f.s === 'out' || f.mob || f.ch === 'bag') continue;
      const C = E.CH[f.ch], pc = PCOL[(st.tm ? st.tm[f.i] : f.i) % 4], lb = labelOf(f, st, opt);
      const hx = toX(f.x), hy = toY(f.y - C.h - (C.tagY || 0)) - 6 - Math.max(0, (z - 0.7)) * 6;
      const inside = hx > -4 && hx < W + 4 && toY(f.y) > -4 && toY(f.y - C.h) < H + 4;
      if (inside) {
        c.font = '800 11px system-ui,sans-serif'; const tw = c.measureText(lb).width + 22, ty = Math.max(sT + 4, hy - (showPct ? 30 : 18));
        c.globalAlpha = 0.92; c.fillStyle = 'rgba(20,14,10,.7)'; rr(c, hx - tw / 2, ty, tw, 16, 8); c.fill(); c.lineWidth = 1.6; c.strokeStyle = pc; c.stroke(); c.globalAlpha = 1;
        glyph(c, PSHAPE[f.i % 4], hx - tw / 2 + 9, ty + 8, 4, pc);
        c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(lb, hx - tw / 2 + 17, ty + 12); c.textAlign = 'center';
        if (showPct) { c.save(); c.translate(hx, ty + 30); c.font = '800 14px "Dela Gothic One",system-ui,sans-serif'; const t = (f.ks && f.ks.cl > 0 ? '??' : Math.floor(f.pct)) + '%'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(t, 0, 0); c.fillStyle = pctColor(f.pct); c.fillText(t, 0, 0); c.restore(); }
        else { c.fillStyle = pc; c.beginPath(); c.moveTo(hx - 5, ty + 17); c.lineTo(hx + 5, ty + 17); c.lineTo(hx, ty + 23); c.closePath(); c.fill(); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke(); }
      } else {
        // 画面の外：ふちに丸い矢印（色・形・ダメージ）
        const sx = toX(f.x), sy = toY(f.y - C.h / 2), cx0 = W / 2, cy0 = (sT + (H - sB)) / 2;
        const dx = sx - cx0, dy = sy - cy0, ex = W / 2 - m, ey = (H - sT - sB) / 2 - m;
        const k = Math.min(Math.abs(dx) > 1e-3 ? ex / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-3 ? ey / Math.abs(dy) : 1e9, 1);
        const bx = cx0 + dx * k, by = cy0 + dy * k, ang = Math.atan2(dy, dx);
        c.save(); c.translate(bx, by);
        c.fillStyle = pc; c.beginPath(); c.moveTo(Math.cos(ang) * 22, Math.sin(ang) * 22); c.lineTo(Math.cos(ang + 2.5) * 14, Math.sin(ang + 2.5) * 14); c.lineTo(Math.cos(ang - 2.5) * 14, Math.sin(ang - 2.5) * 14); c.closePath(); c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
        c.fillStyle = 'rgba(20,14,10,.82)'; c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); c.lineWidth = 2; c.strokeStyle = pc; c.stroke();
        glyph(c, PSHAPE[f.i % 4], 0, -2, 4.5, pc);
        c.font = '800 10px system-ui,sans-serif'; c.lineWidth = 3; c.strokeStyle = INK; c.fillStyle = pctColor(f.pct); const t = (f.ks && f.ks.cl > 0 ? '??' : Math.floor(f.pct)) + '%'; c.strokeText(t, 0, 10); c.fillText(t, 0, 10);
        c.restore();
      }
    }
    c.restore();
  }
  // 選ぶ画面の小さな絵（canvas にキャラを描く）
  function portrait(cv, ch, opt) {
    opt = opt || {}; const size = opt.size || 64, dpr = Math.min(2, root.devicePixelRatio || 1);
    cv.width = Math.round(size * dpr); cv.height = Math.round(size * dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, size, size);
    const C = E.CH[ch]; if (!C) return;
    if (opt.locked) { c.fillStyle = 'rgba(120,120,120,.5)'; c.beginPath(); c.arc(size / 2, size / 2, size * 0.46, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.font = '800 ' + size * 0.5 + 'px system-ui'; c.textAlign = 'center'; c.fillText('?', size / 2, size * 0.67); return; }
    const sc = size / (Math.max(C.h, C.w * 1.15) + 24) * (opt.zoom || 1);
    c.save(); c.translate(size / 2, size * 0.94 - (opt.lift || 0)); c.scale(sc, sc);
    const pl = palOf(ch, opt.pal | 0);
    drawerOf(ch)(c, { t: opt.t || 0, ph: 0, a: -1, tx: null, ty: null, run: false, air: false, crouch: false, spin: false, buff: false }, { col: pl.col, col2: pl.col2 });
    c.restore();
  }
  // ステージの小さな絵
  function stagePreview(cv, id, opt) {
    opt = opt || {}; const w = opt.w || 140, h = opt.h || 80, dpr = Math.min(2, root.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (id === 'random') { c.fillStyle = '#665'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 ' + h * 0.6 + 'px system-ui'; c.textAlign = 'center'; c.fillText('?', w / 2, h * 0.72); return; }
    const S = E.STAGES[id]; if (!S) return;
    const bl = S.blast, sc = Math.min(w / (bl.r - bl.l + 200), h / (bl.b - bl.t + 100)) ;
    const zz = Math.max(w / (bl.r - bl.l) * 1.5, h / 640), keep = Object.assign({}, R.cam), stt = { stage: id, th: S.thins.map(t => E.thinAt(t, 0)), f: 0, fighters: [] };
    c.save(); c.translate(w / 2, h * 0.66); c.scale(zz, zz); R.cam.x = 0; R.cam.y = 0; SC.back(c, stt, { x: 0, y: -60 }, w / zz + 20, h / zz + 200);
    for (const q of S.solids) SC.solid(c, q, S); stt.th.forEach((q, i) => { if (S.thins[i].wrap) drawTrain(c, q, S, i); else SC.thin(c, q, S, i); }); SC.hazards(c, stt); Object.assign(R.cam, keep);
    c.restore();
  }
  function setCfg(o) { Object.assign(CFG, o); }
  const API = {
    init(o) { E = o.E; SC.init(E, { box, circ, ell, limb, poly, star, shade, spring, addPart, burst, R, get CFG() { return CFG; }, toy(c, f, P) { const pl = palOf(f.ch, R.pal[f.i]); drawerOf(f.ch)(c, P, { col: pl.col, col2: pl.col2 }); } }); CFG = Object.assign(CFG, o.cfg || {}); }, setCfg, reset, event, tick, frame, portrait, stagePreview, PCOL, R, DRAW,
    resize(W, H) { R.W = W; R.H = H; },
    setPal(arr) { R.pal = (arr || []).slice(); }, palOf, hudMetrics, PSHAPE, glyph,
    get cam() { return R.cam; },
    get shake() { return R.shake; }, get slow() { return R.slow; },
    busy() { return R.parts.length > 0 || R.shake > 0.3 || R.flash > 0; },
    drawPortraitMini: portrait,
  };
  root.BrawlArt = API;
})(typeof window !== 'undefined' ? window : globalThis);
