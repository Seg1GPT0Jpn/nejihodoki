// ずつきサッカー（headkick）の絵：キャラ（頭・髪・顔・ふく・かざりの部品を組みあわせる）・スタジアム・ゴール・ボール。ぜんぶ Canvas 2D のベクタ。
// engine.js は絵のことを知らない。ここは状態を読むだけ。window.HeadkickArt（Math.sin / cos は見た目だけなので使ってよい）
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, INK = '#2a1d17';
  const E = root.HeadkickEngine, C = E.C;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const SKIN = ['#ffe0c4', '#f6c9a4', '#d79b6c', '#8f5a3a'];
  const HAIR = ['#2a1d17', '#6b4226', '#c98a3c', '#f2d36b', '#d94a4a', '#3f7fd9', '#ff8ac0', '#e8e8f0', '#4fbf6a', '#8a4fd9'];
  const OUT = ['#e04a4a', '#3f7fd9', '#4fbf6a', '#f2c230', '#8a4fd9', '#ff8a3a', '#2ab5b5', '#ff6aa8', '#444a5a', '#f4f4f4'];
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fs(c, fill, lw) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw !== 0) { c.lineWidth = lw || 2.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
  const circ = (c, x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); fs(c, fill, lw); };
  const ell = (c, x, y, rx, ry, fill, lw, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); fs(c, fill, lw); };
  const poly = (c, pts, fill, lw) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); fs(c, fill, lw); };
  function shade(hex, k) {
    const n = parseInt(hex.slice(1, 7), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    const f = v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255));
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  const charOf = id => E.charById(id);

  // ---------------------------------------------------------------- コスチューム（5部位：ユニフォーム・くつ・ぼうし・めがね・しっぽ。セットごとに色とかたちがちがう）
  const CSET = ['#ffd23f', '#5b6bff', '#ff7ab8', '#9fe0ff', '#ff6a3a'];   // ひだまり・ほしぞら・おかし・ゆきぐに・ほのお
  function cosHat(c, si, R) {   // あたまの中心が (0,0)
    const col = CSET[si], dk = shade(col, -0.25), top = -R * 0.78;
    c.save();
    if (si === 0) { ell(c, 0, top - R * 0.05, R * 1.25, R * 0.2, col, 2.2); c.beginPath(); c.moveTo(-R * 0.6, top - R * 0.05); c.quadraticCurveTo(0, top - R * 0.95, R * 0.6, top - R * 0.05); c.closePath(); fs(c, col, 2.2); rr(c, -R * 0.62, top - R * 0.22, R * 1.24, R * 0.14, 3); fs(c, '#e04a4a', 1.6); }
    else if (si === 1) { poly(c, [-R * 0.62, top, 0, top - R * 1.25, R * 0.62, top], col, 2.2); ell(c, 0, top, R * 0.8, R * 0.14, dk, 2.2); c.beginPath(); for (let i = 0; i < 10; i++) { const r2 = i % 2 ? R * 0.07 : R * 0.18, a2 = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a2) * r2, top - R * 0.5 + Math.sin(a2) * r2); } c.closePath(); fs(c, '#ffd23f', 1.4); }
    else if (si === 2) { c.beginPath(); c.arc(0, top, R * 0.62, Math.PI, 0); c.closePath(); fs(c, col, 2.2); for (let i = -2; i <= 2; i += 2) { c.beginPath(); c.moveTo(i * R * 0.18, top); c.lineTo(i * R * 0.18 + R * 0.12, top - R * 0.6); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); } circ(c, 0, top - R * 0.66, R * 0.12, '#ff3a8a', 1.6); }
    else if (si === 3) { c.beginPath(); c.arc(0, top, R * 0.68, Math.PI, 0); c.closePath(); fs(c, col, 2.2); rr(c, -R * 0.72, top - R * 0.02, R * 1.44, R * 0.2, R * 0.1); fs(c, '#fff', 2); circ(c, 0, top - R * 0.7, R * 0.16, '#fff', 1.6); }
    else { c.beginPath(); c.moveTo(-R * 0.55, top + R * 0.05); c.quadraticCurveTo(-R * 0.6, top - R * 0.6, -R * 0.2, top - R * 0.7); c.quadraticCurveTo(-R * 0.1, top - R * 0.3, 0, top - R * 1.05); c.quadraticCurveTo(R * 0.15, top - R * 0.4, R * 0.25, top - R * 0.75); c.quadraticCurveTo(R * 0.65, top - R * 0.5, R * 0.55, top + R * 0.05); c.closePath(); fs(c, col, 2.2); c.beginPath(); c.moveTo(-R * 0.25, top); c.quadraticCurveTo(0, top - R * 0.6, R * 0.25, top); c.closePath(); fs(c, '#ffd23f', 1.2); }
    c.restore();
  }
  function cosEye(c, si, R, d) {
    const col = CSET[si], y = -R * 0.02, cx = d * R * 0.24;
    c.save(); c.lineWidth = 2.4; c.strokeStyle = '#2a1d17';
    for (const k of [-1, 1]) {
      const x = cx + k * R * 0.34;
      if (si === 1) { c.beginPath(); for (let i = 0; i < 10; i++) { const r2 = i % 2 ? R * 0.12 : R * 0.3, a2 = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a2) * r2, y + Math.sin(a2) * r2); } c.closePath(); c.fillStyle = col + 'aa'; c.fill(); c.stroke(); }
      else if (si === 2) { c.beginPath(); c.moveTo(x, y + R * 0.26); c.bezierCurveTo(x - R * 0.42, y - R * 0.05, x - R * 0.2, y - R * 0.32, x, y - R * 0.1); c.bezierCurveTo(x + R * 0.2, y - R * 0.32, x + R * 0.42, y - R * 0.05, x, y + R * 0.26); c.fillStyle = col + 'cc'; c.fill(); c.stroke(); }
      else if (si === 4) { rr(c, x - R * 0.3, y - R * 0.16, R * 0.6, R * 0.32, R * 0.08); c.fillStyle = col + 'bb'; c.fill(); c.stroke(); }
      else { circ(c, x, y, R * 0.3, col + '99', 2.4); }
    }
    c.beginPath(); c.moveTo(cx - R * 0.06, y); c.lineTo(cx + R * 0.06, y); c.stroke(); c.restore();
  }
  function cosTail(c, si, x, y, d, s) {   // しっぽ：こしのうしろ
    const col = CSET[si], dx = -d;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x + dx * 16 * s, y); c.quadraticCurveTo(x + dx * 46 * s, y + 6 * s, x + dx * 44 * s, y - 26 * s); c.strokeStyle = INK; c.lineWidth = 11 * s; c.stroke(); c.strokeStyle = col; c.lineWidth = 6.4 * s; c.stroke();
    circ(c, x + dx * 44 * s, y - 28 * s, 7 * s, shade(col, 0.2), 2); c.restore();
  }
  // ---------------------------------------------------------------- キャラ
  function hairBack(c, st, R, col) {
    const dk = shade(col, -0.18);
    switch (st) {
      case 1: ell(c, 0, R * 0.15, R * 1.06, R * 1.02, col); break;
      case 3: circ(c, -R * 1.05, R * 0.15, R * 0.34, col); circ(c, R * 1.05, R * 0.15, R * 0.34, col); break;
      case 5: for (let i = -2; i <= 2; i++) circ(c, i * R * 0.45, -R * 0.82 + Math.abs(i) * R * 0.1, R * 0.34, col); break;
      case 6: ell(c, -R * 0.55, R * 0.35, R * 0.62, R * 0.95, dk); break;
      case 7: circ(c, 0, -R * 1.18, R * 0.34, col); break;
      case 8: for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; circ(c, Math.cos(a) * R * 1.0, Math.sin(a) * R * 0.95, R * 0.34, col); } break;
    }
  }
  function hairFront(c, st, R, col) {
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
    switch (st) {
      case 0: case 3: case 5: case 7: ell(c, 0, -R * 0.95, R * 1.05, R * 0.6, col, 0); break;
      case 1: ell(c, 0, -R * 0.85, R * 1.1, R * 0.55, col, 0); poly(c, [-R, -R * 0.4, -R * 0.55, -R * 0.2, -R * 0.2, -R * 0.55, R * 0.4, -R * 0.2, R, -R * 0.4, R, -R, -R, -R], col, 0); break;
      case 2: poly(c, [-R, -R * 0.2, -R * 0.8, -R * 1.25, -R * 0.45, -R * 0.55, -R * 0.2, -R * 1.35, R * 0.1, -R * 0.55, R * 0.45, -R * 1.3, R * 0.65, -R * 0.45, R * 1.05, -R * 0.9, R, -R * 0.2, R, -R, -R, -R], col, 0); break;
      case 4: poly(c, [-R * 0.18, -R * 0.4, -R * 0.12, -R * 1.5, R * 0.12, -R * 1.5, R * 0.18, -R * 0.4], col, 0); ell(c, 0, -R * 0.98, R * 0.3, R * 0.2, col, 0); break;
      case 6: ell(c, 0, -R * 0.9, R * 1.05, R * 0.58, col, 0); poly(c, [-R, -R, R, -R, R, -R * 0.35, R * 0.2, -R * 0.35, -R * 0.9, 0, -R, 0], col, 0); break;
      case 8: ell(c, 0, -R * 0.92, R * 1.1, R * 0.5, col, 0); break;
    }
    c.restore();
    if (st !== 9) { c.save(); c.beginPath(); c.arc(0, 0, R, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.restore(); }
  }
  function accessory(c, a, R, col) {
    switch (a) {
      case 1: poly(c, [-R, -R * 0.42, R, -R * 0.42, R, -R * 0.2, -R, -R * 0.2], '#f2f2f2', 1.6); circ(c, 0, -R * 0.31, R * 0.1, col, 0); break;
      case 2: circ(c, -R * 0.38, -R * 0.02, R * 0.3, 'rgba(180,220,255,.35)', 2.2); circ(c, R * 0.38, -R * 0.02, R * 0.3, 'rgba(180,220,255,.35)', 2.2); c.beginPath(); c.moveTo(-R * 0.08, -R * 0.02); c.lineTo(R * 0.08, -R * 0.02); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke(); break;
      case 3: ell(c, 0, -R * 0.82, R * 0.98, R * 0.48, col); rr(c, R * 0.1, -R * 0.78, R * 1.0, R * 0.2, R * 0.1); fs(c, shade(col, -0.2), 2); break;
      case 4: { c.save(); c.translate(R * 0.55, -R * 0.62); c.beginPath(); for (let i = 0; i < 10; i++) { const r2 = i % 2 ? R * 0.1 : R * 0.24, a2 = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2); } c.closePath(); fs(c, '#ffd23f', 1.6); c.restore(); break; }
      case 5: c.save(); c.translate(-R * 0.6, -R * 0.78); poly(c, [0, 0, -R * 0.36, -R * 0.24, -R * 0.36, R * 0.24], '#ff5a8a', 1.8); poly(c, [0, 0, R * 0.36, -R * 0.24, R * 0.36, R * 0.24], '#ff5a8a', 1.8); circ(c, 0, 0, R * 0.1, '#ff2a6a', 1.4); c.restore(); break;
      case 6: rr(c, -R * 0.95, -R * 0.4, R * 1.9, R * 0.22, R * 0.1); fs(c, '#444a5a', 2); circ(c, -R * 0.3, -R * 0.1, R * 0.26, '#8fe0ff', 2.2); circ(c, R * 0.3, -R * 0.1, R * 0.26, '#8fe0ff', 2.2); break;
      case 7: poly(c, [-R * 0.55, -R * 0.82, -R * 0.55, -R * 1.25, -R * 0.28, -R * 1.0, 0, -R * 1.3, R * 0.28, -R * 1.0, R * 0.55, -R * 1.25, R * 0.55, -R * 0.82], '#ffd23f', 2); break;
      case 8: ell(c, -R * 0.5, -R * 1.35, R * 0.2, R * 0.55, '#fff', 2, -0.2); ell(c, R * 0.5, -R * 1.35, R * 0.2, R * 0.55, '#fff', 2, 0.2); break;
      case 9: rr(c, -R * 0.9, R * 0.08, R * 1.8, R * 0.5, R * 0.18); fs(c, 'rgba(255,255,255,.88)', 2); break;
      case 10: ell(c, 0, -R * 1.28, R * 0.5, R * 0.14, 'rgba(255,240,150,.4)', 2.6); break;
    }
  }
  function face(c, look, R, d, ex) {
    const ey = look[3], mo = look[4], dx = d * R * 0.12;
    const cx = d * R * 0.24, ex1 = cx - R * 0.34, ex2 = cx + R * 0.34, y = -R * 0.02;
    const eyeAt = x => {
      if (ex === 2) { c.beginPath(); c.moveTo(x - R * 0.14, y - R * 0.1); c.lineTo(x + R * 0.14, y + R * 0.1); c.moveTo(x + R * 0.14, y - R * 0.1); c.lineTo(x - R * 0.14, y + R * 0.1); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); return; }
      if (ey === 1) { c.beginPath(); c.arc(x, y + R * 0.06, R * 0.14, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); return; }
      if (ey === 2) { ell(c, x, y, R * 0.12, R * 0.2, INK, 0); circ(c, x + R * 0.04, y - R * 0.06, R * 0.04, '#fff', 0); return; }
      if (ey === 3) { circ(c, x, y, R * 0.2, '#fff', 1.8); circ(c, x + dx, y + R * 0.02, R * 0.11, INK, 0); return; }
      circ(c, x, y, R * 0.18, '#fff', 1.8); circ(c, x + dx, y + R * 0.02, R * 0.1, INK, 0); circ(c, x + dx + R * 0.03, y - R * 0.03, R * 0.035, '#fff', 0);
    };
    eyeAt(ex1); eyeAt(ex2);
    const my = R * 0.42, mx = cx;
    c.strokeStyle = INK; c.lineWidth = 2.4; c.lineCap = 'round';
    if (ex === 3) { ell(c, mx, my, R * 0.1, R * 0.14, '#8a2a2a', 1.8); return; }
    if (ex === 1 || mo === 3) { c.beginPath(); c.arc(mx, my - R * 0.1, R * 0.2, 0.15, Math.PI - 0.15); c.closePath(); fs(c, '#8a2a2a', 1.8); return; }
    c.beginPath();
    if (mo === 0) c.arc(mx, my - R * 0.12, R * 0.18, 0.3, Math.PI - 0.3);
    else if (mo === 1) { c.moveTo(mx - R * 0.14, my); c.lineTo(mx + R * 0.14, my); }
    else c.arc(mx, my - R * 0.06, R * 0.14, 0.2, Math.PI - 0.2);
    c.stroke();
  }
  function boot(c, x, y, r, d, col) { ell(c, x + d * r * 0.2, y, r * 1.1, r * 0.78, col, 2.2); ell(c, x + d * r * 0.75, y + r * 0.2, r * 0.45, r * 0.4, '#fff', 0); }
  // 1人を描く。x, groundY＝足もとの y（画面）。o: { h, sc, d, vx, ex, t, alpha, p（engine のプレイヤー。あれば足の位置をそこから）, kk }
  function drawChar(c, id, x, groundY, o) {
    const ch = charOf(id), L = ch.look, d = o.d || 1, s = o.sc || 1, h = o.h || 0, t = o.t || 0;
    const cs = o.cos || [], skin = SKIN[L[0] & 3], hc = HAIR[L[2] % HAIR.length], ja = cs[0] >= 0 ? CSET[cs[0]] : OUT[L[5] % OUT.length], jb = OUT[L[6] % OUT.length], bootC = cs[1] >= 0 ? CSET[cs[1]] : jb;
    const R = C.PL.HEAD_R * s, yG = groundY - h;
    c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
    if (!o.noShadow) { c.save(); c.globalAlpha = (o.alpha == null ? 1 : o.alpha) * clamp(0.32 - h / 520, 0.08, 0.32); ell(c, x, groundY + 2, 34 * s * (1 - h / 700), 8 * s, '#000', 0); c.restore(); }
    const run = Math.abs(o.vx || 0) > 40 && h <= 0 ? Math.sin(t * 0.55) : 0, air = h > 2;
    const legTop = yG - 20 * s;
    if (cs[4] >= 0) cosTail(c, cs[4], x, yG - 26 * s, d, s);
    c.lineCap = 'round';
    for (const k of [-1, 1]) {
      const lx = x + k * 8 * s * d, fx = lx + k * (air ? 4 * s : run * 7 * s), fy = yG - Math.max(0, k * run) * 5 * s;
      c.beginPath(); c.moveTo(lx, legTop); c.lineTo(fx, fy - 5 * s); c.strokeStyle = INK; c.lineWidth = 11 * s; c.stroke(); c.strokeStyle = skin; c.lineWidth = 6.4 * s; c.stroke();
      if (!(o.p && k === 1)) boot(c, fx, fy - 4 * s, 9 * s, d, bootC);
    }
    const bw = 40 * s, bh = 42 * s;
    rr(c, x - bw / 2, yG - 62 * s, bw, bh, 14 * s); fs(c, ja, 2.6);
    rr(c, x - bw / 2 + 1, yG - 30 * s, bw - 2, 12 * s, 6 * s); fs(c, jb, 2);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 ' + Math.round(14 * s) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(1 + (C.CHARS.indexOf(ch) % 23)), x - d * 2 * s, yG - 44 * s);
    const arm = k => { const sw = o.kk ? 0.8 : run * 0.9, ax = x + k * bw * 0.46, ay = yG - 54 * s; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + k * 8 * s + (k * d > 0 ? sw : -sw) * 8 * s, ay + 16 * s - (air ? 12 * s : 0)); c.strokeStyle = INK; c.lineWidth = 11 * s; c.stroke(); c.strokeStyle = skin; c.lineWidth = 6.4 * s; c.stroke(); };
    arm(-1); arm(1);
    if (o.p) {
      const f = E.foot(o.p);
      c.beginPath(); c.moveTo(x + d * 6 * s, legTop); c.lineTo(f.x, f.y); c.strokeStyle = INK; c.lineWidth = 11 * s; c.stroke(); c.strokeStyle = skin; c.lineWidth = 6.4 * s; c.stroke();
      boot(c, f.x, f.y, f.r * 0.62, d, bootC);
      if (f.hot) { c.save(); circ(c, f.x, f.y, f.r * 1.15, 'rgba(255,255,255,.4)', 0); c.restore(); }
    }
    const hy = yG - C.PL.HEAD_Y * s, bob = air ? 0 : Math.sin(t * 0.3) * 0.8;
    c.save(); c.translate(x, hy + bob);
    hairBack(c, L[1], R, hc);
    circ(c, 0, 0, R, skin, 2.8);
    circ(c, d * R * 0.24 - R * 0.46, R * 0.25, R * 0.12, 'rgba(255,120,120,.28)', 0); circ(c, d * R * 0.24 + R * 0.46, R * 0.25, R * 0.12, 'rgba(255,120,120,.28)', 0);
    face(c, L, R, d, o.ex || 0);
    hairFront(c, L[1], R, hc);
    if (cs[2] >= 0) cosHat(c, cs[2], R); else accessory(c, L[7], R, ja);
    if (cs[3] >= 0) cosEye(c, cs[3], R, d);
    if (o.ex === 2) circ(c, 0, 0, R * 1.04, 'rgba(160,220,255,.5)', 2);
    c.restore();
    c.restore();
  }
  function portrait(cv, id, o) {
    o = o || {}; const c = cv.getContext('2d'), w = cv.width, h = cv.height; c.clearRect(0, 0, w, h);
    const R = C.PL.HEAD_R, k = Math.min(w, h) / (R * 2.7);
    c.save(); c.translate(w / 2, h * 0.5); c.scale(k, k);
    const ch = charOf(id), L = ch.look, skin = SKIN[L[0] & 3], hc = HAIR[L[2] % HAIR.length], ja = OUT[L[5] % OUT.length];
    rr(c, -R * 0.9, R * 0.72, R * 1.8, R * 0.7, R * 0.3); fs(c, ja, 2.4);
    const cs = o.cos || []; hairBack(c, L[1], R, hc); circ(c, 0, 0, R, skin, 3); face(c, L, R, o.d || 1, o.ex || 0); hairFront(c, L[1], R, hc); if (cs[2] >= 0) cosHat(c, cs[2], R); else accessory(c, L[7], R, ja); if (cs[3] >= 0) cosEye(c, cs[3], R, o.d || 1);
    c.restore();
  }

  // ---------------------------------------------------------------- ボール
  function drawBall(c, x, y, rot, o) {
    o = o || {}; const r = C.BALL.R; c.save(); c.translate(x, y); if (o.alpha != null) c.globalAlpha = o.alpha;
    if (o.glow) circ(c, 0, 0, r * 1.5, 'rgba(255,200,80,.35)', 0);
    c.rotate(rot || 0);
    if (o.bomb) {
      circ(c, 0, 0, r, '#2a2a34', 2.6); circ(c, -r * 0.3, -r * 0.3, r * 0.22, 'rgba(255,255,255,.4)', 0);
      c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.5, -r * 1.5, r * 0.9, -r * 1.35); c.strokeStyle = '#c9a15a'; c.lineWidth = 3; c.stroke();
      const f = Math.floor((o.t || 0) / 4) % 2 === 0; circ(c, r * 0.9, -r * 1.35, r * (f ? 0.28 : 0.2), f ? '#ffd23f' : '#ff7a3a', 0);
    } else {
      circ(c, 0, 0, r, o.tint || '#fff', 2.6);
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
      const pent = (px, py, pr, a) => { c.beginPath(); for (let i = 0; i < 5; i++) { const an = a + i * TAU / 5; c.lineTo(px + Math.cos(an) * pr, py + Math.sin(an) * pr); } c.closePath(); c.fillStyle = '#2a2a34'; c.fill(); };
      pent(0, 0, r * 0.38, -Math.PI / 2);
      for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * TAU / 5; pent(Math.cos(an) * r * 0.98, Math.sin(an) * r * 0.98, r * 0.34, an + Math.PI); c.beginPath(); c.moveTo(Math.cos(an) * r * 0.38, Math.sin(an) * r * 0.38); c.lineTo(Math.cos(an) * r * 0.7, Math.sin(an) * r * 0.7); c.strokeStyle = '#2a2a34'; c.lineWidth = 1.6; c.stroke(); }
      c.restore();
      circ(c, 0, 0, r, null, 2.6);
    }
    c.restore();
  }

  // ---------------------------------------------------------------- スタジアム（背景は1回だけ描いて使いまわす）
  const bgCache = {};
  function stageBg(idx, w, h) {
    const key = idx + ':' + w + ':' + h; if (bgCache[key]) return bgCache[key];
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), S = C.STAGES[idx] || C.STAGES[0], k = w / C.W; c.scale(k, k);
    const W = C.W, H = C.H, G = C.GROUND;
    const sky = c.createLinearGradient(0, 0, 0, G); sky.addColorStop(0, S.sky[0]); sky.addColorStop(1, S.sky[1]); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const rnd = (() => { let s = idx * 7919 + 17; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();
    if (S.deco === 'space') { for (let i = 0; i < 110; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.7) + ')'; c.fillRect(rnd() * W, rnd() * G * 0.8, 1 + rnd() * 1.5, 1 + rnd() * 1.5); } circ(c, 760, 110, 54, '#c9a8ff', 0); ell(c, 200, 120, 90, 14, null, 2.2, -0.3); circ(c, 200, 120, 30, '#ff9ae0', 0); }
    else if (S.deco === 'lights') { for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.6) + ')'; c.fillRect(rnd() * W, rnd() * G * 0.6, 1.5, 1.5); } circ(c, 820, 90, 30, '#fff7d0', 0); }
    else { circ(c, 150 + (idx % 3) * 260, 90, 36, 'rgba(255,255,230,.85)', 0); for (let i = 0; i < 4; i++) { const x = rnd() * W, y = 40 + rnd() * 120; ell(c, x, y, 60, 16, 'rgba(255,255,255,.55)', 0); ell(c, x + 30, y - 8, 40, 14, 'rgba(255,255,255,.55)', 0); } }
    const horizon = G - 150;
    c.fillStyle = S.far;
    switch (S.deco) {
      case 'city': for (let x = 0; x < W; x += 54) { const bh = 70 + rnd() * 120; c.fillStyle = S.far; c.fillRect(x, horizon - bh + 40, 46, bh + 120); c.fillStyle = 'rgba(255,230,140,.7)'; for (let yy = horizon - bh + 52; yy < horizon + 30; yy += 18) for (let xx = x + 6; xx < x + 40; xx += 14) if (rnd() < 0.5) c.fillRect(xx, yy, 6, 8); } break;
      case 'mountain': poly(c, [0, horizon + 60, 120, horizon - 60, 220, horizon + 10, 380, horizon - 110, 520, horizon + 20, 660, horizon - 80, 800, horizon + 10, 900, horizon - 50, W, horizon + 60], S.far, 0); poly(c, [380, horizon - 110, 340, horizon - 60, 380, horizon - 70, 420, horizon - 55], '#fff', 0); break;
      case 'pyramid': poly(c, [120, horizon + 70, 300, horizon - 70, 480, horizon + 70], S.far, 0); poly(c, [520, horizon + 70, 700, horizon - 100, 880, horizon + 70], S.far, 0); break;
      case 'castle': c.fillRect(300, horizon - 70, 360, 150); for (let i = 0; i < 6; i++) c.fillRect(300 + i * 64, horizon - 90, 40, 30); poly(c, [330, horizon - 70, 380, horizon - 160, 430, horizon - 70], '#c8584a', 0); poly(c, [530, horizon - 70, 580, horizon - 170, 630, horizon - 70], '#c8584a', 0); break;
      case 'sea': c.fillRect(0, horizon, W, 100); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(i * 120, horizon + 20 + (i % 3) * 14); c.quadraticCurveTo(i * 120 + 30, horizon + 10, i * 120 + 60, horizon + 20 + (i % 3) * 14); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.stroke(); } break;
      case 'volcano': poly(c, [260, horizon + 80, 420, horizon - 130, 480, horizon - 130, 640, horizon + 80], S.far, 0); poly(c, [420, horizon - 130, 450, horizon - 170, 480, horizon - 130], '#ff9a3a', 0); circ(c, 450, horizon - 190, 22, 'rgba(255,200,120,.5)', 0); break;
      case 'candy': for (let i = 0; i < 7; i++) circ(c, 90 + i * 135, horizon + 40, 70 + (i % 3) * 14, i % 2 ? '#ff9ad0' : '#ffd0ea', 0); for (let i = 0; i < 5; i++) { rr(c, 60 + i * 190, horizon - 40, 14, 80, 7); fs(c, '#fff', 2); } break;
      case 'lights': for (let x = 0; x < W; x += 60) c.fillRect(x, horizon + 20, 50, 100); for (let i = 0; i < 5; i++) { const x = 90 + i * 200; c.fillStyle = '#9aa0c8'; c.fillRect(x, horizon - 80, 6, 120); circ(c, x + 3, horizon - 90, 14, '#fff6c8', 0); } break;
      case 'space': for (let i = 0; i < 4; i++) circ(c, 140 + i * 230, horizon + 80, 90 + (i % 2) * 20, S.far, 0); break;
      default: ell(c, 200, horizon + 60, 360, 90, S.far, 0); ell(c, 700, horizon + 70, 420, 100, S.far, 0);
    }
    const standY = G - 120;
    const sg = c.createLinearGradient(0, standY - 40, 0, G); sg.addColorStop(0, shade(S.near, -0.3)); sg.addColorStop(1, shade(S.near, -0.5)); c.fillStyle = sg; c.fillRect(0, standY - 30, W, G - standY + 30);
    for (let row = 0; row < 5; row++) for (let x = (row % 2) * 12; x < W; x += 24) {
      const cc = S.crowd[((x / 24 + row) | 0) % S.crowd.length], yy = standY - 20 + row * 20 + rnd() * 3;
      circ(c, x + 12, yy, 8.5, shade(cc, -0.05), 0); circ(c, x + 12, yy - 6, 5.5, SKIN[(x + row) & 3], 0);
    }
    for (let x = 0; x < W; x += 120) { rr(c, x + 3, G - 38, 114, 30, 4); fs(c, shade(S.near, -0.15), 1.5); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x + 12, G - 28, 40, 4); c.fillRect(x + 60, G - 28, 40, 4); c.fillRect(x + 12, G - 20, 88, 3); }
    const tg = c.createLinearGradient(0, G - 8, 0, H); tg.addColorStop(0, S.turf[0]); tg.addColorStop(1, shade(S.turf[0], -0.25)); c.fillStyle = tg; c.fillRect(0, G - 8, W, H - G + 8);
    for (let x = 0; x < W; x += 80) { c.fillStyle = (x / 80) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)'; c.fillRect(x, G - 8, 80, H - G + 8); }
    c.strokeStyle = S.line; c.lineWidth = 3; c.beginPath(); c.moveTo(0, G + 4); c.lineTo(W, G + 4); c.moveTo(W / 2, G + 4); c.lineTo(W / 2, H); c.stroke();
    c.beginPath(); c.arc(W / 2, G + 38, 36, 0, TAU); c.stroke();
    bgCache[key] = cv; return cv;
  }
  function drawGoal(c, side, by, t, glow) {
    const W = C.W, G = C.GROUND, D = C.GOAL.DEPTH, x0 = side === 0 ? 0 : W - D, x1 = side === 0 ? D : W, bt = C.GOAL.BAR_T;
    c.save();
    c.fillStyle = 'rgba(20,24,40,.22)'; c.fillRect(x0, by, D, G - by);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2;
    c.beginPath(); for (let x = x0; x <= x1 + 0.1; x += 14) { c.moveTo(x, by); c.lineTo(x, G); } for (let y = by; y <= G; y += 14) { c.moveTo(x0, y); c.lineTo(x1, y); } c.stroke();
    if (glow) { c.fillStyle = 'rgba(255,230,120,' + (0.25 + 0.15 * Math.sin(t * 0.5)) + ')'; c.fillRect(x0, by, D, G - by); }
    rr(c, side === 0 ? x1 - 6 : x0, by - bt, 6, G - by + bt, 3); fs(c, '#fff', 2);
    rr(c, x0, by - bt, D, bt * 2, bt); fs(c, '#fff', 2.4);
    c.restore();
  }
  function drawKeeper(c, x, g, t) { const r = 46; c.save(); c.globalAlpha = 0.85; ell(c, x, g + 2, 38, 8, 'rgba(0,0,0,.25)', 0); circ(c, x, g - r, r, '#7ad0ff', 2.6); circ(c, x - 14, g - r - 6, 7, '#fff', 1.6); circ(c, x + 14, g - r - 6, 7, '#fff', 1.6); circ(c, x - 14 + Math.sin(t * 0.1) * 2, g - r - 6, 3, INK, 0); circ(c, x + 14 + Math.sin(t * 0.1) * 2, g - r - 6, 3, INK, 0); c.beginPath(); c.arc(x, g - r + 10, 10, 0.2, Math.PI - 0.2); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); c.restore(); }
  function drawWall(c, x, g) { c.save(); rr(c, x - 9, g - 150, 18, 150, 4); fs(c, '#d98a5a', 2.4); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; for (let y = g - 140; y < g; y += 22) { c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.stroke(); } c.restore(); }

  root.HeadkickArt = { CSET, cosHat, cosEye, cosTail, drawChar, portrait, drawBall, stageBg, drawGoal, drawKeeper, drawWall, SKIN, HAIR, OUT, shade, rr, circ, ell, poly, fs };
})(typeof window !== 'undefined' ? window : globalThis);
