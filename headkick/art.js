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
    let r, g, b; if (hex[0] === '#') { const n = parseInt(hex.slice(1, 7), 16); r = n >> 16 & 255; g = n >> 8 & 255; b = n & 255; } else [r, g, b] = hex.match(/\d+/g).map(Number);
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

  // 顔。ex：0 ふつう 1 よろこび 2 こおり 3 がっかり 4 いっしょうけんめい 5 まばたき。gx, gy＝見ている方（-1〜1）
  function face(c, look, R, d, ex, gx, gy) {
    const ey = look[3], mo = look[4], cx = d * R * 0.24, y = -R * 0.02, skin = SKIN[look[0] & 3], hc = HAIR[look[2] % HAIR.length];
    gx = gx == null ? d * 0.8 : gx; gy = gy || 0;
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const k of [-1, 1]) {
      const x = cx + k * R * 0.35, w = (k === d ? 0.2 : 0.23) * R, h = R * 0.27;
      if (ex === 2) { c.beginPath(); c.moveTo(x - R * 0.15, y - R * 0.12); c.lineTo(x + R * 0.15, y + R * 0.12); c.moveTo(x + R * 0.15, y - R * 0.12); c.lineTo(x - R * 0.15, y + R * 0.12); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); continue; }
      if (ex === 1) { c.beginPath(); c.arc(x, y + R * 0.1, R * 0.17, Math.PI * 1.08, Math.PI * 1.92); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); continue; }
      if (ex === 5 || ey === 1 && ex === 0) { c.beginPath(); c.arc(x, y - R * 0.04, R * 0.17, Math.PI * 0.12, Math.PI * 0.88); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); continue; }
      const big = ey === 3 ? 1.12 : ey === 2 ? 0.92 : 1, iris = ey === 2 ? '#2a1d17' : ['#5a3a22', '#2f6fb0', '#3f8a4a', '#7a4aa8'][(look[2] + look[5]) & 3];
      c.save(); c.beginPath(); c.ellipse(x, y, w * big, h * big, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.clip();
      const ix = x + gx * w * 0.42, iy = y + gy * h * 0.35 + R * 0.02;
      const ig = c.createRadialGradient(ix, iy + R * 0.05, 0, ix, iy, R * 0.17); ig.addColorStop(0, shade(iris, 0.45)); ig.addColorStop(1, iris); circ(c, ix, iy, R * 0.165, ig, 0); circ(c, ix, iy, R * 0.09, '#120c0a', 0);
      circ(c, ix - R * 0.05, iy - R * 0.07, R * 0.05, '#fff', 0); circ(c, ix + R * 0.05, iy + R * 0.06, R * 0.025, 'rgba(255,255,255,.8)', 0);
      c.fillStyle = 'rgba(40,20,40,.16)'; c.fillRect(x - w * 1.3, y - h * 1.3, w * 2.6, h * 0.62);
      c.restore();
      c.beginPath(); c.ellipse(x, y, w * big, h * big, 0, Math.PI * 1.04, Math.PI * 1.96); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.ellipse(x, y, w * big, h * big, 0, Math.PI * 0.2, Math.PI * 0.8); c.lineWidth = 1.2; c.stroke();
      if (mo === 2 && ey !== 0) { c.beginPath(); c.moveTo(x + k * w * 0.9, y - h * 0.5); c.lineTo(x + k * w * 1.4, y - h * 0.85); c.lineWidth = 2.2; c.stroke(); }
    }
    // まゆ
    const lift = ex === 3 ? -0.06 : ex === 1 ? -0.08 : 0, tilt = ex === 4 ? 0.13 : ex === 3 ? -0.12 : mo === 1 ? 0.06 : -0.02;
    c.strokeStyle = shade(hc, hc === '#e8e8f0' || hc === '#f2d36b' ? -0.3 : -0.1); c.lineWidth = R * 0.085;
    for (const k of [-1, 1]) { const x = cx + k * R * 0.36, yy = y - R * (0.4 - lift); c.beginPath(); c.moveTo(x - k * R * 0.15, yy + R * tilt); c.quadraticCurveTo(x, yy - R * 0.06, x + k * R * 0.16, yy - R * tilt * 0.4); c.stroke(); }
    // はな
    const nx = cx + d * R * 0.06; c.beginPath(); c.arc(nx, R * 0.2, R * 0.075, Math.PI * 0.1, Math.PI * 0.95); c.strokeStyle = shade(skin, -0.42); c.lineWidth = 2; c.stroke();
    // くち
    const my = R * 0.5, mx = cx; c.strokeStyle = INK; c.lineWidth = 2.4;
    const open = (rx, ry) => { c.save(); c.beginPath(); c.moveTo(mx - rx, my - ry * 0.35); c.quadraticCurveTo(mx, my - ry * 0.05, mx + rx, my - ry * 0.35); c.quadraticCurveTo(mx + rx * 0.8, my + ry, mx, my + ry); c.quadraticCurveTo(mx - rx * 0.8, my + ry, mx - rx, my - ry * 0.35); c.closePath(); c.fillStyle = '#7a1f28'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(mx - rx, my - ry * 0.5, rx * 2, ry * 0.42); ell(c, mx, my + ry * 0.95, rx * 0.6, ry * 0.5, '#ff7f86', 0); c.restore(); c.stroke(); c.restore(); };
    if (ex === 1) return open(R * 0.27, R * 0.3);
    if (ex === 3) { ell(c, mx, my, R * 0.1, R * 0.13, '#7a1f28', 2); return; }
    if (ex === 4) { rr(c, mx - R * 0.17, my - R * 0.08, R * 0.34, R * 0.16, R * 0.06); fs(c, '#fff', 2.2); c.beginPath(); c.moveTo(mx - R * 0.17, my); c.lineTo(mx + R * 0.17, my); for (let i = -1; i <= 1; i++) { c.moveTo(mx + i * R * 0.085, my - R * 0.08); c.lineTo(mx + i * R * 0.085, my + R * 0.08); } c.lineWidth = 1.2; c.stroke(); return; }
    if (mo === 3) return open(R * 0.2, R * 0.2);
    c.beginPath();
    if (mo === 0) c.arc(mx, my - R * 0.16, R * 0.2, 0.35, Math.PI - 0.35);
    else if (mo === 1) { c.moveTo(mx - R * 0.14, my); c.quadraticCurveTo(mx, my + R * 0.02, mx + R * 0.16, my - R * 0.05); }
    else c.arc(mx + d * R * 0.05, my - R * 0.1, R * 0.16, 0.2, Math.PI - 0.7);
    c.stroke();
  }
  // あたま（光とかげをつけた1枚の絵にして、使いまわす）
  const HK = 2.3, HS = 2.35, heads = new Map();
  function headSprite(ch, cs, ex, d, gx, gy) {
    const key = ch.id + '|' + (cs[2] == null ? -1 : cs[2]) + '|' + (cs[3] == null ? -1 : cs[3]) + '|' + ex + '|' + d + '|' + gx + '|' + gy + '|' + (cs[0] == null ? -1 : cs[0]);
    let cv = heads.get(key); if (cv) return cv;
    if (heads.size > 72) { let n = 24; for (const k of heads.keys()) { heads.delete(k); if (!--n) break; } }
    const R = C.PL.HEAD_R, L = ch.look, skin = SKIN[L[0] & 3], hc = HAIR[L[2] % HAIR.length], ja = cs[0] >= 0 ? CSET[cs[0]] : OUT[L[5] % OUT.length], sz = Math.ceil(R * HS * 2 * HK);
    cv = document.createElement('canvas'); cv.width = cv.height = sz; const c = cv.getContext('2d'); c.setTransform(HK, 0, 0, HK, sz / 2, sz / 2 + R * 0.45 * HK);
    hairBack(c, L[1], R, hc);
    for (const k of [-1, 1]) { const ex0 = k * R * 0.97 - d * R * 0.1; ell(c, ex0, R * 0.08, R * 0.16, R * 0.23, skin, 2.4); ell(c, ex0, R * 0.1, R * 0.07, R * 0.12, shade(skin, -0.22), 0); }
    c.beginPath(); c.moveTo(-R, -R * 0.1); c.bezierCurveTo(-R, -R * 1.3, R, -R * 1.3, R, -R * 0.1); c.bezierCurveTo(R * 1.02, R * 0.72, R * 0.5, R, 0, R); c.bezierCurveTo(-R * 0.5, R, -R * 1.02, R * 0.72, -R, -R * 0.1); c.closePath(); fs(c, skin, 2.6);
    for (const k of [-1, 1]) { const bx = d * R * 0.22 + k * R * 0.56, g = c.createRadialGradient(bx, R * 0.33, 0, bx, R * 0.33, R * 0.2); g.addColorStop(0, 'rgba(255,90,90,.42)'); g.addColorStop(1, 'rgba(255,90,90,0)'); circ(c, bx, R * 0.33, R * 0.2, g, 0); }
    face(c, L, R, d, ex, gx, gy);
    hairFront(c, L[1], R, hc);
    // かみのつや
    if (L[1] !== 9) { c.save(); c.beginPath(); c.arc(0, 0, R * 0.98, Math.PI, 0); c.lineTo(R, -R * 0.35); c.lineTo(-R, -R * 0.35); c.closePath(); c.clip(); c.strokeStyle = shade(hc, 0.45); c.globalAlpha = 0.55; c.lineWidth = R * 0.09; c.lineCap = 'round'; c.beginPath(); c.arc(0, R * 0.12, R * 0.92, Math.PI * 1.24, Math.PI * 1.43); c.stroke(); c.beginPath(); c.arc(0, R * 0.12, R * 0.92, Math.PI * 1.47, Math.PI * 1.51); c.stroke(); c.restore(); }
    if (cs[2] >= 0) cosHat(c, cs[2], R); else accessory(c, L[7], R, ja);
    if (cs[3] >= 0) cosEye(c, cs[3], R, d);
    // 光：左上から白、右下にかげ、ふちに照りかえし
    c.globalCompositeOperation = 'source-atop';
    let g = c.createRadialGradient(-R * 0.4, -R * 0.65, R * 0.05, -R * 0.1, -R * 0.1, R * 1.75); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(0.35, 'rgba(255,255,255,.06)'); g.addColorStop(0.62, 'rgba(60,20,50,.02)'); g.addColorStop(1, 'rgba(50,15,60,.42)'); c.fillStyle = g; c.fillRect(-R * 3, -R * 3, R * 6, R * 6);
    g = c.createLinearGradient(0, R * 0.55, 0, R * 1.05); g.addColorStop(0, 'rgba(70,20,40,0)'); g.addColorStop(1, 'rgba(70,20,40,.3)'); c.fillStyle = g; c.fillRect(-R * 3, R * 0.55, R * 6, R);
    if (ex === 2) { c.fillStyle = 'rgba(120,205,255,.42)'; c.fillRect(-R * 3, -R * 3, R * 6, R * 6); }
    c.globalCompositeOperation = 'source-over';
    heads.set(key, cv); return cv;
  }
  // しあいの前に よく使う顔を作っておく（とちゅうで重くならない）
  function warm(id, cos, d) { const ch = charOf(id), cs = cos || []; for (const gx of [-1, 0, 1]) for (const gy of [-1, 0]) headSprite(ch, cs, 0, d, gx, gy); for (const ex of [1, 2, 3, 4, 5]) headSprite(ch, cs, ex, d, d, 0); }
  function drawHead(c, ch, cs, ex, d, gx, gy, k) { const R = C.PL.HEAD_R * k, sp = headSprite(ch, cs, ex, d, gx, gy), w = R * HS * 2; c.drawImage(sp, -w / 2, -w / 2 - R * 0.45, w, w); }

  function boot(c, x, y, r, d, col, rot) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot * d); c.scale(d, 1);
    c.beginPath(); c.moveTo(-r * 0.85, -r * 0.9); c.lineTo(r * 0.25, -r * 0.95); c.quadraticCurveTo(r * 0.6, -r * 0.35, r * 1.35, -r * 0.2); c.quadraticCurveTo(r * 1.85, r * 0.05, r * 1.6, r * 0.55); c.lineTo(-r * 0.9, r * 0.55); c.closePath();
    const g = c.createLinearGradient(0, -r, 0, r * 0.6); g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.3)); fs(c, g, 2.2);
    rr(c, -r * 0.95, r * 0.42, r * 2.55, r * 0.3, r * 0.12); fs(c, '#f4f6fa', 1.6);
    c.strokeStyle = '#fff'; c.lineWidth = r * 0.16; c.beginPath(); c.moveTo(r * 0.25, -r * 0.55); c.lineTo(r * 0.62, -r * 0.2); c.moveTo(-r * 0.05, -r * 0.45); c.lineTo(r * 0.3, 0); c.stroke();
    c.restore();
  }
  let shCv = null;
  function shadow(c, x, y, rx, ry, a) { if (!shCv) { shCv = document.createElement('canvas'); shCv.width = 96; shCv.height = 32; const q = shCv.getContext('2d'); q.scale(48, 16); q.translate(1, 1); const g = q.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#0a0a1e'); g.addColorStop(0.55, 'rgba(10,10,30,.75)'); g.addColorStop(1, 'rgba(10,10,30,0)'); circ(q, 0, 0, 1, g, 0); } const o = c.globalAlpha; c.globalAlpha = o * a; c.drawImage(shCv, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = o; }
  function limb(c, x0, y0, qx, qy, x1, y1, w, col) {
    c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(qx, qy, x1, y1);
    c.strokeStyle = INK; c.lineWidth = w + 4.4; c.stroke(); c.strokeStyle = shade(col, -0.16); c.lineWidth = w; c.stroke(); c.strokeStyle = col; c.lineWidth = w * 0.62; c.stroke();
  }
  // どう（ユニフォーム・パンツ・番号）も 1枚の絵にしておく。s=1・足もと y=72 で描く
  const torsos = new Map();
  function torso(ch, ja, jb, d) {
    const key = ch.id + ja + jb + d; let cv = torsos.get(key); if (cv) return cv; if (torsos.size > 24) torsos.clear();
    cv = document.createElement('canvas'); cv.width = Math.ceil(62 * HK); cv.height = Math.ceil(60 * HK); const c = cv.getContext('2d'); c.scale(HK, HK);
    const x = 31, yG = 72, s = 1, bw = 42, top = yG - 64, idx = C.CHARS.indexOf(ch);
    // パンツとユニフォーム
    c.beginPath(); c.moveTo(x - bw * 0.46, yG - 34 * s); c.lineTo(x + bw * 0.46, yG - 34 * s); c.lineTo(x + bw * 0.5, yG - 17 * s); c.lineTo(x + 2 * s, yG - 17 * s); c.lineTo(x, yG - 22 * s); c.lineTo(x - 2 * s, yG - 17 * s); c.lineTo(x - bw * 0.5, yG - 17 * s); c.closePath(); fs(c, jb, 2.4);
    const jersey = () => { c.beginPath(); c.moveTo(x - bw * 0.42, top + 4 * s); c.quadraticCurveTo(x, top - 3 * s, x + bw * 0.42, top + 4 * s); c.quadraticCurveTo(x + bw * 0.56, top + 20 * s, x + bw * 0.47, yG - 29 * s); c.lineTo(x - bw * 0.47, yG - 29 * s); c.quadraticCurveTo(x - bw * 0.56, top + 20 * s, x - bw * 0.42, top + 4 * s); c.closePath(); };
    jersey(); c.fillStyle = ja; c.fill(); c.save(); jersey(); c.clip(); c.fillStyle = jb;
    const pat = idx % 5; if (pat === 1) for (let i = -2; i <= 2; i++) c.fillRect(x + i * 12 * s - 2.6 * s, top - 4 * s, 5.2 * s, 50 * s); else if (pat === 2) { c.beginPath(); c.moveTo(x - bw * 0.6, top + 4 * s); c.lineTo(x - bw * 0.3, top - 2 * s); c.lineTo(x + bw * 0.6, yG - 38 * s); c.lineTo(x + bw * 0.6, yG - 26 * s); c.closePath(); c.fill(); } else if (pat === 3) for (let i = 0; i < 3; i++) c.fillRect(x - bw, top + (6 + i * 12) * s, bw * 2, 5 * s); else if (pat === 4) c.fillRect(x - bw, top - 4 * s, bw * 2, 12 * s);
    const g = c.createLinearGradient(x - bw * 0.5, 0, x + bw * 0.5, 0); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,10,50,.34)'); c.fillStyle = g; c.fillRect(x - bw, top - 6 * s, bw * 2, 60 * s); c.restore();
    jersey(); fs(c, null, 2.4);
    c.font = '900 ' + Math.round(16 * s) + 'px "M PLUS Rounded 1c", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3.4 * s; c.strokeStyle = 'rgba(30,18,26,.75)'; const no = String(1 + (idx % 23)); c.strokeText(no, x + d * 2 * s, top + 21 * s); c.fillStyle = '#fff'; c.fillText(no, x + d * 2 * s, top + 21 * s);
    torsos.set(key, cv); return cv;
  }
  // 1人を描く。x, groundY＝足もとの y（画面）。o: { h, sc, d, vx, ex, t, alpha, p（engine のプレイヤー。あれば足の位置をそこから）, kk, sq（つぶれ -1〜1）, gx, gy }
  function drawChar(c, id, x, groundY, o) {
    const ch = charOf(id), L = ch.look, d = o.d || 1, s = o.sc || 1, h = o.h || 0, t = o.t || 0, idx = C.CHARS.indexOf(ch);
    const cs = o.cos || [], skin = SKIN[L[0] & 3], ja = cs[0] >= 0 ? CSET[cs[0]] : OUT[L[5] % OUT.length], jb = OUT[L[6] % OUT.length], bootC = cs[1] >= 0 ? CSET[cs[1]] : jb;
    const yG = groundY - h, vx = o.vx || 0;
    c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
    if (!o.noShadow) { const k = 1 - h / 700; shadow(c, x, groundY + 3, 44 * s * k, 11 * s * k, clamp(0.42 - h / 420, 0.1, 0.42)); }
    const moving = Math.abs(vx) > 40 && h <= 0, ph = t * 0.42 * (vx * d < 0 ? -1 : 1), run = moving ? Math.sin(ph) : 0, air = h > 2, lean = clamp(vx / 330, -1.4, 1.4) * 0.09 + (o.kk ? -d * 0.1 : 0);
    const hipY = yG - 24 * s, breathe = moving || air ? 0 : Math.sin(t * 0.08) * 0.8 * s, sock = jb;
    if (cs[4] >= 0) cosTail(c, cs[4], x, yG - 26 * s, d, s);
    // あし
    const leg = (k, fx, fy, r, rot) => {
      const hx = x + k * 8 * s, mx = (hx + fx) / 2 + d * 5 * s, my = (hipY + fy) / 2 - (rot ? 4 * s : 0), ax = fx - d * r * 0.3, ay = fy - r * 0.8;
      limb(c, hx, hipY, mx, my, ax, ay, 8.5 * s, skin);
      c.save(); c.beginPath(); c.moveTo((mx + ax) / 2, (my + ay) / 2); c.lineTo(ax, ay); c.strokeStyle = sock; c.lineWidth = 8.8 * s; c.lineCap = 'butt'; c.stroke(); c.restore();
      boot(c, fx, fy, r, d, bootC, rot);
    };
    const restR = 9.5 * s;
    { const k = -d, fx = x + k * 9 * s + (air ? -d * 6 * s : run * 11 * s * d), fy = yG - 5 * s - (air ? 3 * s : Math.max(0, Math.cos(ph) * (moving ? 1 : 0)) * 8 * s); leg(k, fx, fy, restR, air ? 0.35 : 0); }
    c.save(); c.translate(x, yG - 24 * s); c.rotate(lean); c.translate(-x, -(yG - 24 * s));
    const bw = 42 * s, top = yG - 64 * s + breathe;
    const arm = k => {
      const cheer = o.ex === 1, ax = x + k * bw * 0.44, ay = top + 12 * s, sw = moving ? Math.sin(ph + (k > 0 ? 0 : Math.PI)) : 0;
      let hx = ax + k * 9 * s + sw * 9 * s, hy = ay + 19 * s;
      if (cheer) { hx = ax + k * 12 * s; hy = ay - 22 * s - Math.sin(t * 0.4) * 4 * s; } else if (air) { hx = ax + k * 17 * s; hy = ay + 1 * s; } else if (o.kk) { hx = ax - d * 13 * s * (k === d ? 1 : -1); hy = ay + 6 * s; }
      const qx = ax + k * 9 * s, qy = cheer ? ay : ay + 9 * s;
      limb(c, ax, ay, qx, qy, hx, hy, 7.5 * s, skin); circ(c, hx, hy, 5.6 * s, skin, 2);
      c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + k * 5 * s, ay + (cheer ? 0 : 5) * s, (ax + hx) / 2 + k * 2 * s, (ay + hy) / 2); c.strokeStyle = INK; c.lineWidth = 13.4 * s; c.stroke(); c.strokeStyle = shade(ja, -0.08); c.lineWidth = 9.4 * s; c.stroke();
    };
    arm(-d);
    { const q = torso(ch, ja, jb, d), k = s / HK; c.drawImage(q, x - q.width / 2 * k, yG - 72 * s + breathe, q.width * k, q.height * k); }
    c.restore();
    // まえの足（キックはここ）
    if (o.p) {
      const f = E.foot(o.p), hot = !!o.p.kk, pow = o.p.pow > 0;
      if (f.hot) { c.save(); c.globalAlpha *= 0.75; const lo = o.p.kk === 1, hx = x + d * 6 * s; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); if (lo) { c.moveTo(f.x - d * 4 * s, f.y - (i - 1) * 7 * s); c.lineTo(f.x - d * (44 - i * 6) * s, f.y - (i - 1) * 10 * s); } else c.arc(hx, hipY, Math.max(4, Math.hypot(f.x - hx, f.y - hipY) - i * 8 * s), d > 0 ? Math.atan2(f.y - hipY, f.x - hx) : Math.atan2(f.y - hipY, f.x - hx) - 0.7, d > 0 ? Math.atan2(f.y - hipY, f.x - hx) + 0.7 : Math.atan2(f.y - hipY, f.x - hx)); c.strokeStyle = pow ? ['#fff2b0', '#ffae3a', '#ff5a2a'][i] : ['#fff', 'rgba(255,255,255,.7)', 'rgba(255,255,255,.4)'][i]; c.lineWidth = (7 - i * 1.6) * s; c.stroke(); } c.restore(); }
      if (hot) leg(d, f.x, f.y, Math.max(restR, f.r * 0.5), o.p.kk === 2 ? -0.7 : -0.15);
      else leg(d, x + d * 10 * s - (air ? -d * 5 * s : run * 11 * s * d), yG - 5 * s - (air ? 6 * s : Math.max(0, -Math.cos(ph) * (moving ? 1 : 0)) * 8 * s), restR, air ? -0.2 : 0);
    } else leg(d, x + d * 10 * s, yG - 5 * s, restR, 0);
    c.save(); c.translate(x, yG - 24 * s); c.rotate(lean); c.translate(-x, -(yG - 24 * s)); arm(d); c.restore();
    // あたま
    const sq = clamp(o.sq || 0, -1, 1), hy = yG - C.PL.HEAD_Y * s + breathe * 1.4 + (moving ? Math.abs(Math.sin(ph)) * -2 * s : 0) + sq * 5 * s;
    c.save(); c.translate(x + lean * 40 * s, hy); c.rotate(lean * 0.9); c.scale(1 + sq * 0.09, 1 - sq * 0.1);
    let ex = o.ex || 0; if (!ex && o.kk) ex = 4; if (!ex && (t + idx * 37) % 190 < 7) ex = 5;
    drawHead(c, ch, cs, ex, d, ex || o.gx == null ? d : o.gx, ex ? 0 : Math.min(0, o.gy || 0), s);
    c.restore();
    c.restore();
  }
  function portrait(cv, id, o) {
    o = o || {}; const c = cv.getContext('2d'), w = cv.width, h = cv.height, ch = charOf(id), L = ch.look, cs = o.cos || []; c.clearRect(0, 0, w, h);
    const R = C.PL.HEAD_R, k = Math.min(w, h) / (R * 2.95), ja = cs[0] >= 0 ? CSET[cs[0]] : OUT[L[5] % OUT.length];
    c.save(); c.translate(w / 2, h * 0.54); c.scale(k, k);
    rr(c, -R * 0.8, R * 0.72, R * 1.6, R * 0.9, R * 0.34); const g = c.createLinearGradient(-R, 0, R, 0); g.addColorStop(0, shade(ja, 0.25)); g.addColorStop(1, shade(ja, -0.25)); fs(c, g, 2.4);
    drawHead(c, ch, cs, o.ex || 0, o.d || 1, (o.d || 1), 0, 1);
    c.restore();
  }

  // ---------------------------------------------------------------- ボール（正二十面体の頂点に黒い五角形。回ると、もようも本当に回る）
  const PENT = (() => {
    const f = (1 + Math.sqrt(5)) / 2, n = Math.hypot(1, f), V = []; for (const a of [-1, 1]) for (const b of [-f, f]) { V.push([0, a, b], [a, b, 0], [b, 0, a]); }
    const tilt = v => { const a = 0.36, b = 0.22; let [x, y, z] = v.map(q => q / n); [y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; [x, z] = [x * Math.cos(b) - z * Math.sin(b), x * Math.sin(b) + z * Math.cos(b)]; return [x, y, z]; };
    const P = V.map(tilt), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a, b, t) => { const v = [0, 1, 2].map(i => a[i] * (1 - t) + b[i] * t), l = Math.hypot(...v); return v.map(q => q / l); };
    const cor = [], seam = [];
    P.forEach((v, i) => { const nb = P.map((q, j) => j).filter(j => j !== i && dot(v, P[j]) > 0.3); const u0 = mix(v, P[nb[0]], 0.33), e1 = [0, 1, 2].map(k => u0[k] - v[k] * dot(u0, v)), e2 = [v[1] * e1[2] - v[2] * e1[1], v[2] * e1[0] - v[0] * e1[2], v[0] * e1[1] - v[1] * e1[0]]; nb.sort((a, b) => Math.atan2(dot(P[a], e2), dot(P[a], e1)) - Math.atan2(dot(P[b], e2), dot(P[b], e1))); cor.push({ v, p: nb.map(j => mix(v, P[j], 0.33)) }); nb.forEach(j => { if (j > i) seam.push([mix(v, P[j], 0.33), mix(v, P[j], 0.67)]); }); });
    return { cor, seam };
  })();
  function drawBall(c, x, y, rot, o) {
    o = o || {}; const r = C.BALL.R; c.save(); c.translate(x, y); if (o.alpha != null) c.globalAlpha = o.alpha;
    if (o.glow) { const g = c.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 2.1); g.addColorStop(0, 'rgba(255,190,60,.8)'); g.addColorStop(1, 'rgba(255,90,30,0)'); circ(c, 0, 0, r * 2.1, g, 0); }
    if (o.sx) { c.rotate(o.sa || 0); c.scale(1 + o.sx, 1 - o.sx * 0.7); c.rotate(-(o.sa || 0)); }
    if (o.bomb) {
      c.save(); c.rotate(Math.sin(rot || 0) * 0.5); c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.5, -r * 1.5, r * 0.9, -r * 1.35); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#d9b26a'; c.lineWidth = 3; c.stroke();
      const f = ((o.t || 0) >> 2) & 1, g = c.createRadialGradient(r * 0.9, -r * 1.35, 0, r * 0.9, -r * 1.35, r * 0.7); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#ffd23f'); g.addColorStop(1, 'rgba(255,90,30,0)'); circ(c, r * 0.9, -r * 1.35, r * (f ? 0.7 : 0.5), g, 0);
      rr(c, -r * 0.32, -r * 1.16, r * 0.64, r * 0.34, 2); fs(c, '#6a6d80', 2); c.restore();
      const b = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r); b.addColorStop(0, '#8b8fa8'); b.addColorStop(0.4, '#3a3c4e'); b.addColorStop(1, '#14141e'); circ(c, 0, 0, r, b, 2.4);
      circ(c, -r * 0.32, 0, r * 0.13, '#fff', 0); circ(c, r * 0.32, 0, r * 0.13, '#fff', 0); c.beginPath(); c.moveTo(-r * 0.5, -r * 0.3); c.lineTo(-r * 0.18, -r * 0.16); c.moveTo(r * 0.5, -r * 0.3); c.lineTo(r * 0.18, -r * 0.16); c.strokeStyle = '#ff5a3a'; c.lineWidth = 3; c.stroke();
    } else {
      circ(c, 0, 0, r, o.tint || '#ffffff', 0); c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip();
      const cs = Math.cos(rot || 0), sn = Math.sin(rot || 0), q = v => [(v[0] * cs - v[1] * sn) * r, (v[0] * sn + v[1] * cs) * r];
      c.strokeStyle = '#7d859c'; c.lineWidth = 1.5; c.beginPath(); for (const s of PENT.seam) if (s[0][2] + s[1][2] > 0) { const a = q(s[0]), b = q(s[1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
      c.fillStyle = o.tint ? '#5a7fb0' : '#262a3c'; for (const k of PENT.cor) if (k.v[2] > -0.25) { c.beginPath(); for (const v of k.p) { const a = q(v); if (v[2] < 0) { const l = Math.hypot(a[0], a[1]) || 1; c.lineTo(a[0] / l * r, a[1] / l * r); } else c.lineTo(a[0], a[1]); } c.closePath(); c.fill(); }
      c.restore();
      const g = c.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.05, -r * 0.1, -r * 0.1, r * 1.12); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.3, 'rgba(255,255,255,0)'); g.addColorStop(0.65, 'rgba(40,45,90,.1)'); g.addColorStop(1, 'rgba(25,20,60,.55)'); circ(c, 0, 0, r, g, 2.2);
    }
    c.restore();
  }
  function ballShadow(c, x, by) { const k = clamp(1 - (C.GROUND - by) / 620, 0.25, 1); shadow(c, x, C.GROUND + 4, 24 * (1.35 - k * 0.35), 6.5, 0.45 * k); }

  // ---------------------------------------------------------------- スタジアム（動かないところは1枚の絵。お客さんは2組に分けて、交互にはねる）
  const bgCache = {};
  const yFar = C.GROUND - 32, yBoard = yFar - 34, yStand = 296;
  const px = (x, y) => C.W / 2 + (x - C.W / 2) * (1 + (y - C.GROUND) * 0.0022);   // しばふの奥ゆき
  function cloud(c, x, y, s, a) { const g = c.createLinearGradient(0, y - 34 * s, 0, y + 14 * s); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,' + a * 0.45 + ')'); c.fillStyle = g; c.beginPath(); for (const [dx, dy, r] of [[-44, 0, 18], [-20, -12, 24], [8, -18, 28], [36, -6, 21], [58, 2, 14]]) { c.moveTo(x + (dx + r) * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } c.rect(x - 54 * s, y, 118 * s, 14 * s); c.fill('nonzero'); }
  function layer(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
  function hills(c, base, amp, seed, col, col2) { const g = c.createLinearGradient(0, base - amp * 2, 0, base + 60); g.addColorStop(0, col); g.addColorStop(1, col2); c.fillStyle = g; c.beginPath(); c.moveTo(0, base + 90); for (let x = 0; x <= C.W; x += 12) c.lineTo(x, base - amp * (0.55 * Math.sin(x * 0.006 + seed) + 0.3 * Math.sin(x * 0.017 + seed * 2.3) + 0.5)); c.lineTo(C.W, base + 90); c.closePath(); c.fill(); }
  function scenery(c, S, rnd) {
    const W = C.W, hz = yStand + 10, f = S.far, lit = shade(f, 0.28), dk = shade(f, -0.28);
    const box = (x, y, w, h, col) => { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(col, 0.16)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.22)); c.fillStyle = g; c.fillRect(x, y, w, h); };
    const tri = (a, b, d2, col) => { poly(c, [a[0], a[1], b[0], b[1], d2[0], d2[1]], col, 0); };
    switch (S.deco) {
      case 'city':
        for (let r = 0; r < 2; r++) for (let x = -10; x < W; x += r ? 66 : 48) { const h = (r ? 60 : 110) + rnd() * (r ? 70 : 110), w = r ? 58 : 42, col = r ? f : shade(f, 0.22); box(x, hz - h, w, h + 20, col); if (rnd() < 0.4) c.fillRect(x + w / 2 - 1.5, hz - h - 20, 3, 20); for (let y = hz - h + 9; y < hz - 6; y += 12) for (let q = x + 6; q < x + w - 7; q += 10) if (rnd() < 0.55) { c.fillStyle = rnd() < 0.8 ? 'rgba(255,224,140,.85)' : 'rgba(150,220,255,.8)'; c.fillRect(q, y, 5, 6.5); } } break;
      case 'mountain':
        for (const [x, h, w] of [[110, 120, 190], [820, 130, 210], [300, 165, 230], [620, 145, 220], [470, 190, 250]]) { tri([x - w, hz + 20], [x, hz - h], [x + w, hz + 20], shade(f, -0.1)); tri([x, hz - h], [x + w, hz + 20], [x + w * 0.12, hz + 20], shade(f, -0.3)); poly(c, [x, hz - h, x - w * 0.34, hz - h * 0.6, x - w * 0.16, hz - h * 0.68, x - w * 0.02, hz - h * 0.52, x + w * 0.13, hz - h * 0.68, x + w * 0.33, hz - h * 0.6], '#fff', 0); }
        for (let i = 0; i < 26; i++) { const x = rnd() * W, s = 0.6 + rnd() * 0.6; for (let k = 0; k < 3; k++) tri([x - (20 - k * 4) * s, hz + (10 - k * 14) * s], [x, hz - (18 + k * 14) * s], [x + (20 - k * 4) * s, hz + (10 - k * 14) * s], k === 2 ? '#fff' : '#5c8f94'); } break;
      case 'pyramid':
        hills(c, hz + 6, 18, 1, shade(f, 0.18), f);
        for (const [x, h, w] of [[190, 96, 150], [740, 150, 215], [480, 70, 110]]) { tri([x - w, hz + 16], [x, hz - h], [x + w * 0.3, hz + 16], lit); tri([x, hz - h], [x + w, hz + 16], [x + w * 0.3, hz + 16], dk); c.strokeStyle = 'rgba(90,50,20,.22)'; c.lineWidth = 1.4; for (let i = 1; i < 9; i++) { const q = i / 9, y = hz - h + (h + 16) * q; c.beginPath(); c.moveTo(x - w * q, y); c.lineTo(x + w * 0.3 * q, y); c.lineTo(x + w * q, y); c.stroke(); } }
        for (const x of [60, 350, 905]) { c.strokeStyle = '#8a5a34'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, hz + 20); c.quadraticCurveTo(x + 8, hz - 20, x + 2, hz - 52); c.stroke(); for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; c.strokeStyle = i & 1 ? '#4f8f4a' : '#64a956'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 2, hz - 52); c.quadraticCurveTo(x + 2 + Math.cos(a) * 24, hz - 70 + Math.sin(a) * 12, x + 2 + Math.cos(a) * 40, hz - 46 + Math.sin(a) * 10); c.stroke(); } } break;
      case 'castle': {
        hills(c, hz + 4, 26, 2, shade(f, 0.2), f);
        const tower = (x, w, h, roof) => { box(x - w / 2, hz - h, w, h + 20, '#d9cdf0'); for (let i = 0; i < 4; i++) box(x - w / 2 - 3 + i * (w + 6) / 4, hz - h - 9, (w + 6) / 7, 10, '#c4b4e4'); tri([x - w * 0.68, hz - h - 6], [x, hz - h - w * 1.35], [x + w * 0.68, hz - h - 6], roof); tri([x, hz - h - w * 1.35], [x + w * 0.68, hz - h - 6], [x + w * 0.1, hz - h - 6], shade(roof, -0.25)); c.strokeStyle = '#7a5aa0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, hz - h - w * 1.35); c.lineTo(x, hz - h - w * 1.35 - 16); c.stroke(); poly(c, [x, hz - h - w * 1.35 - 16, x + 16, hz - h - w * 1.35 - 11, x, hz - h - w * 1.35 - 6], '#ffcf4a', 0); c.fillStyle = '#5a4a86'; rr(c, x - 5, hz - h + 16, 10, 17, 5); c.fill(); };
        tower(330, 46, 70, '#e0607a'); tower(630, 46, 70, '#e0607a'); box(340, hz - 52, 280, 72, '#cbbce6'); for (let i = 0; i < 11; i++) box(340 + i * 26, hz - 62, 15, 11, '#cbbce6'); tower(410, 40, 96, '#6a86e0'); tower(550, 40, 96, '#6a86e0'); tower(480, 66, 112, '#e0607a'); break; }
      case 'sea': {
        const g = c.createLinearGradient(0, hz - 56, 0, hz + 20); g.addColorStop(0, '#2f9fd4'); g.addColorStop(1, '#7fe0e6'); c.fillStyle = g; c.fillRect(0, hz - 56, W, 80); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.8; for (let i = 0; i < 46; i++) { const x = rnd() * W, y = hz - 50 + rnd() * 60; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 3, x + 18 + rnd() * 14, y); c.stroke(); }
        ell(c, 200, hz - 52, 96, 26, '#5fb56e', 0); ell(c, 232, hz - 62, 50, 22, '#7ccb84', 0); c.fillStyle = '#2f9fd4'; c.fillRect(100, hz - 50, 210, 6);
        for (const [x, y, s] of [[560, hz - 26, 1], [800, hz - 42, 0.6]]) { poly(c, [x - 34 * s, y, x + 34 * s, y, x + 22 * s, y + 13 * s, x - 24 * s, y + 13 * s], '#fff', 0); poly(c, [x, y - 4 * s, x, y - 62 * s, x + 32 * s, y - 6 * s], '#ff7a6a', 0); poly(c, [x - 4 * s, y - 4 * s, x - 4 * s, y - 50 * s, x - 24 * s, y - 6 * s], '#fff4dc', 0); }
        for (const x of [30, 900]) { c.strokeStyle = '#a06a3c'; c.lineWidth = 11; c.beginPath(); c.moveTo(x, hz + 20); c.quadraticCurveTo(x + (x < 400 ? 24 : -24), hz - 60, x + (x < 400 ? 34 : -34), hz - 122); c.stroke(); const tx = x + (x < 400 ? 34 : -34), ty = hz - 124; for (let i = 0; i < 9; i++) { const a = -Math.PI * 1.1 + i * Math.PI * 1.2 / 8; c.strokeStyle = i & 1 ? '#3f9a52' : '#59b95e'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * 34, ty + Math.sin(a) * 26 - 12, tx + Math.cos(a) * 62, ty + Math.sin(a) * 22 + 14); c.stroke(); } } break; }
      case 'volcano': {
        hills(c, hz + 2, 34, 3, shade(f, 0.14), dk); const g = c.createLinearGradient(260, 0, 700, 0); g.addColorStop(0, '#7a3428'); g.addColorStop(0.5, '#5a2420'); g.addColorStop(1, '#2e1014'); c.beginPath(); c.moveTo(250, hz + 20); c.quadraticCurveTo(400, hz - 60, 436, hz - 168); c.lineTo(524, hz - 168); c.quadraticCurveTo(560, hz - 60, 710, hz + 20); c.closePath(); c.fillStyle = g; c.fill();
        const gl = c.createRadialGradient(480, hz - 172, 4, 480, hz - 172, 170); gl.addColorStop(0, 'rgba(255,190,80,.85)'); gl.addColorStop(0.35, 'rgba(255,100,40,.4)'); gl.addColorStop(1, 'rgba(255,80,40,0)'); circ(c, 480, hz - 172, 170, gl, 0); ell(c, 480, hz - 168, 44, 9, '#ffcf5a', 0);
        for (const [x0, x1, w] of [[466, 420, 10], [490, 508, 13], [504, 590, 8]]) { c.strokeStyle = '#ff7a2a'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, hz - 164); c.bezierCurveTo(x0, hz - 100, x1, hz - 90, x1 + (x1 - x0) * 0.4, hz - 10); c.stroke(); c.strokeStyle = '#ffd75a'; c.lineWidth = w * 0.4; c.stroke(); }
        for (let i = 0; i < 8; i++) circ(c, 470 + rnd() * 90 - 20, hz - 200 - i * 14, 16 + i * 4, 'rgba(70,30,40,.32)', 0); break; }
      case 'candy':
        hills(c, hz + 6, 34, 1.4, '#ffd9ee', '#ff9ad0'); for (let i = 0; i < 6; i++) { const x = 70 + i * 165, y = hz - 66 - (i % 2) * 26; c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, hz + 20); c.lineTo(x, y); c.stroke(); circ(c, x, y, 31, ['#ff7ab8', '#7ad0ff', '#ffd23f'][i % 3], 0); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.beginPath(); for (let a = 0; a < 13; a += 0.3) c.lineTo(x + Math.cos(a) * a * 2.2, y + Math.sin(a) * a * 2.2); c.stroke(); }
        for (let i = 0; i < 5; i++) { const x = 150 + i * 165; rr(c, x - 40, hz - 26, 80, 50, 12); c.fillStyle = '#b06a48'; c.fill(); c.beginPath(); c.moveTo(x - 46, hz - 22); c.quadraticCurveTo(x - 44, hz - 56, x, hz - 58); c.quadraticCurveTo(x + 44, hz - 56, x + 46, hz - 22); for (let k = 0; k < 4; k++) c.quadraticCurveTo(x + 46 - k * 23 - 11, hz - 6, x + 46 - (k + 1) * 23, hz - 22); c.closePath(); c.fillStyle = i & 1 ? '#fff4fa' : '#ff9ad0'; c.fill(); circ(c, x, hz - 62, 9, '#ff3b5c', 0); } break;
      case 'lights':
        for (let r = 0; r < 2; r++) for (let x = -8; x < W; x += 58) { const h = 40 + rnd() * (r ? 40 : 90); box(x, hz - h, 50, h + 20, r ? f : shade(f, 0.12)); for (let y = hz - h + 8; y < hz; y += 11) for (let q = x + 5; q < x + 44; q += 9) if (rnd() < 0.35) { c.fillStyle = 'rgba(255,230,150,.75)'; c.fillRect(q, y, 4, 5); } }
        c.strokeStyle = '#7a86e0'; c.lineWidth = 4; c.beginPath(); c.arc(170, hz - 66, 58, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.lineWidth = 1.6; c.beginPath(); c.moveTo(170, hz - 66); c.lineTo(170 + Math.cos(a) * 58, hz - 66 + Math.sin(a) * 58); c.stroke(); circ(c, 170 + Math.cos(a) * 58, hz - 66 + Math.sin(a) * 58, 6, ['#ff7ab8', '#ffd23f', '#6be0ff'][i % 3], 0); } break;
      case 'space':
        for (let i = 0; i < 4; i++) { const x = 100 + i * 250, r = 90 + (i & 1) * 26, g = c.createRadialGradient(x - 30, hz + 10, 10, x, hz + 70, r); g.addColorStop(0, shade(f, 0.4)); g.addColorStop(1, shade(f, -0.2)); circ(c, x, hz + 70, r, g, 0); for (let k = 0; k < 4; k++) ell(c, x - 40 + k * 26, hz + 6 + (k % 2) * 14, 11, 4, 'rgba(10,5,40,.3)', 0); }
        c.save(); c.translate(600, hz - 70); c.rotate(0.24); poly(c, [-13, 26, -28, 44, -13, 40], '#ff6a6a', 0); poly(c, [13, 26, 28, 44, 13, 40], '#ff6a6a', 0); c.beginPath(); c.moveTo(0, -56); c.quadraticCurveTo(26, -10, 15, 42); c.lineTo(-15, 42); c.quadraticCurveTo(-26, -10, 0, -56); c.closePath(); const g = c.createLinearGradient(-18, 0, 18, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, '#a8b0dc'); c.fillStyle = g; c.fill(); circ(c, 0, -8, 8, '#6be0ff', 0); c.restore(); break;
      default:
        hills(c, hz - 4, 40, 0.4, shade(f, 0.3), shade(f, 0.05)); hills(c, hz + 14, 26, 2.2, f, shade(f, -0.18));
        for (let i = 0; i < 34; i++) { const x = rnd() * W, y = hz + 2 + rnd() * 10, r = 8 + rnd() * 9; circ(c, x, y - r, r, shade('#4fa35a', rnd() * 0.24 - 0.1), 0); circ(c, x - r * 0.3, y - r * 1.4, r * 0.5, 'rgba(255,255,255,.14)', 0); }
        c.save(); c.translate(720, hz - 40); poly(c, [-14, 44, -9, -10, 9, -10, 14, 44], '#fff6e4', 0); poly(c, [-13, -8, 0, -26, 13, -8], '#e0604a', 0); for (let i = 0; i < 4; i++) { c.save(); c.rotate(0.4 + i * Math.PI / 2); c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(2, -5, 42, 10); c.restore(); } c.restore();
    }
  }
  function person(c, x, y, k, cc, rnd, up) {
    const sk = SKIN[(rnd() * 4) | 0], hr = HAIR[(rnd() * 9) | 0], body = shade(cc, rnd() * 0.3 - 0.18);
    c.lineCap = 'round'; if (up) { c.strokeStyle = sk; c.lineWidth = 3.2 * k; c.beginPath(); c.moveTo(x - 6 * k, y + 2 * k); c.lineTo(x - 10 * k, y - 13 * k); c.moveTo(x + 6 * k, y + 2 * k); c.lineTo(x + 10 * k, y - 13 * k); c.stroke(); }
    c.fillStyle = body; rr(c, x - 7.5 * k, y - 3 * k, 15 * k, 20 * k, 6 * k); c.fill(); circ(c, x, y - 8 * k, 6.4 * k, sk, 0); c.fillStyle = hr; c.beginPath(); c.arc(x, y - 9.4 * k, 6.6 * k, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); c.fill();
    c.fillStyle = '#3a2420'; c.fillRect(x - 3 * k, y - 8 * k, 1.5 * k, 2 * k); c.fillRect(x + 1.6 * k, y - 8 * k, 1.5 * k, 2 * k);
    const q = rnd(); if (q < 0.07) { c.fillStyle = cc; c.fillRect(x + 9 * k, y - 27 * k, 15 * k, 10 * k); c.strokeStyle = '#fff'; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(x + 9 * k, y - 28 * k); c.lineTo(x + 9 * k, y); c.stroke(); } else if (q < 0.13) { c.fillStyle = '#fff'; rr(c, x - 13 * k, y - 27 * k, 26 * k, 11 * k, 2); c.fill(); c.fillStyle = cc; for (let i = 0; i < 3; i++) circ(c, x + (i - 1) * 7 * k, y - 21.5 * k, 2.4 * k, cc, 0); }
  }
  function stageLayers(idx, w, h) {
    const key = idx + ':' + w + ':' + h; if (bgCache[key]) return bgCache[key];
    const old = Object.keys(bgCache); if (old.length >= 2) delete bgCache[old[0]];
    const S = C.STAGES[idx] || C.STAGES[0], k = w / C.W, W = C.W, H = C.H, G = C.GROUND, cv = layer(w, h), c = cv.getContext('2d'); c.scale(k, k);
    const rnd = (() => { let s = idx * 7919 + 17; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; })();
    const dark = S.deco === 'space' || S.deco === 'lights' || S.deco === 'volcano' || S.deco === 'city';
    const sky = c.createLinearGradient(0, 0, 0, yStand + 20); sky.addColorStop(0, S.sky[0]); sky.addColorStop(1, S.sky[1]); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    if (dark) for (let i = 0; i < 120; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.25 + rnd() * 0.7) + ')'; const r = 0.6 + rnd() * 1.1; c.beginPath(); c.arc(rnd() * W, rnd() * (S.deco === 'city' ? 120 : 270), r, 0, TAU); c.fill(); }
    if (S.deco === 'space') { let g = c.createRadialGradient(320, 140, 10, 320, 140, 300); g.addColorStop(0, 'rgba(180,90,255,.36)'); g.addColorStop(1, 'rgba(60,40,200,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 330); g = c.createRadialGradient(738, 88, 6, 760, 110, 62); g.addColorStop(0, '#f0e2ff'); g.addColorStop(0.6, '#a884ec'); g.addColorStop(1, '#5a3aa8'); circ(c, 760, 110, 56, g, 0); g = c.createRadialGradient(188, 108, 3, 200, 120, 34); g.addColorStop(0, '#ffe0f4'); g.addColorStop(1, '#e0609c'); circ(c, 200, 120, 31, g, 0); c.strokeStyle = 'rgba(255,214,240,.8)'; c.lineWidth = 5; c.beginPath(); c.ellipse(200, 120, 66, 13, -0.3, -0.35, Math.PI + 0.35); c.stroke(); }
    else {
      const sx = 150 + (idx % 3) * 270, sy = dark ? 84 : 78, g = c.createRadialGradient(sx, sy, 8, sx, sy, dark ? 110 : 210); g.addColorStop(0, dark ? 'rgba(255,246,210,.6)' : 'rgba(255,255,235,.95)'); g.addColorStop(0.2, 'rgba(255,250,210,.4)'); g.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 330); if (S.deco !== 'volcano') circ(c, sx, sy, dark ? 27 : 31, '#fffbe2', 0);
      if (S.deco !== 'lights' && S.deco !== 'volcano') for (let i = 0; i < 6; i++) cloud(c, rnd() * W, 50 + rnd() * 130, 0.6 + rnd() * 0.8, dark ? 0.24 : 0.85);
    }
    scenery(c, S, rnd);
    const hz = c.createLinearGradient(0, 170, 0, yStand + 10); hz.addColorStop(0, 'rgba(255,255,255,0)'); hz.addColorStop(1, dark ? 'rgba(120,110,200,.2)' : 'rgba(255,255,255,.38)'); c.fillStyle = hz; c.fillRect(0, 170, W, yStand - 160);
    // かんきゃく席
    const near = S.near, sg = c.createLinearGradient(0, yStand, 0, yFar); sg.addColorStop(0, shade(near, -0.52)); sg.addColorStop(1, shade(near, -0.28)); c.fillStyle = sg; c.fillRect(0, yStand, W, yFar - yStand);
    const rows = 6, ry = r => yStand + 20 + r * 14.5 + r * r * 0.75;
    for (let r = 0; r < rows; r++) { const y = ry(r) + 11; c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(0, y, W, 2.4); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(0, y + 2.4, W, 4); }
    c.fillStyle = shade(near, 0.24); c.fillRect(0, yStand - 7, W, 9); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, yStand + 2, W, 5);
    for (let x = 20; x < W; x += 46) { const cc = S.crowd[(x / 46 | 0) % S.crowd.length]; c.strokeStyle = '#e8e8f0'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, yStand - 5); c.lineTo(x, yStand - 27); c.stroke(); poly(c, [x, yStand - 27, x + 20, yStand - 21, x, yStand - 15], cc, 0); }
    // しょうめい
    for (const x of [118, W - 118]) { c.strokeStyle = shade(near, dark ? 0.35 : -0.2); c.lineWidth = 7; c.beginPath(); c.moveTo(x, yStand); c.lineTo(x, 176); c.stroke(); c.lineWidth = 2; for (let y = 190; y < yStand; y += 22) { c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y + 11); c.stroke(); } rr(c, x - 46, 138, 92, 42, 7); c.fillStyle = '#39405c'; c.fill(); for (let i = 0; i < 8; i++) { const lx = x - 34 + (i % 4) * 22.6, ly = 149 + (i >> 2) * 19, g = c.createRadialGradient(lx, ly, 1, lx, ly, dark ? 26 : 13); g.addColorStop(0, '#fff'); g.addColorStop(0.3, dark ? 'rgba(255,250,215,.95)' : 'rgba(255,255,240,.85)'); g.addColorStop(1, 'rgba(255,245,200,0)'); circ(c, lx, ly, dark ? 26 : 13, g, 0); } if (dark) { const d = x < W / 2 ? 1 : -1, g = c.createLinearGradient(x, 160, x + d * 300, G); g.addColorStop(0, 'rgba(255,250,220,.24)'); g.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 40, 160); c.lineTo(x + 40, 160); c.lineTo(x + d * 460, G); c.lineTo(x + d * 90, G); c.closePath(); c.fill(); } }
    // しばふ：奥ゆきのあるしま・ライン・草のつぶ
    const tg = c.createLinearGradient(0, yFar, 0, H); tg.addColorStop(0, shade(S.turf[0], -0.12)); tg.addColorStop(0.35, S.turf[1]); tg.addColorStop(1, shade(S.turf[0], -0.3)); c.fillStyle = tg; c.fillRect(0, yFar, W, H - yFar);
    for (let i = -2; i < 14; i++) { const a = i * 80, b = a + 80; poly(c, [px(a, yFar), yFar, px(b, yFar), yFar, px(b, H), H, px(a, H), H], i & 1 ? 'rgba(255,255,255,.1)' : 'rgba(0,20,10,.06)', 0); }
    for (let i = 0; i < 900; i++) { const x = rnd() * W, y = yFar + 3 + Math.pow(rnd(), 0.8) * (H - yFar), s = 1 + (y - yFar) * 0.03; c.strokeStyle = rnd() < 0.5 ? 'rgba(255,255,255,.1)' : 'rgba(0,30,10,.13)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd() * 2 - 1, y - 2.2 * s); c.stroke(); }
    c.strokeStyle = S.line; c.lineCap = 'butt'; const ln = (x0, y0, x1, y1, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(px(x0, y0), y0); c.lineTo(px(x1, y1), y1); c.stroke(); };
    ln(-90, yFar + 7, W + 90, yFar + 7, 2.4); ln(-90, H - 9, W + 90, H - 9, 5); ln(W / 2, yFar + 7, W / 2, H - 9, 3.4);
    c.lineWidth = 3; c.beginPath(); c.ellipse(W / 2, G + 14, 74, 25, 0, 0, TAU); c.stroke(); ell(c, W / 2, G + 14, 5, 2, S.line, 0);
    for (const s of [0, 1]) { const q = x => (s ? W - x : x); ln(q(C.GOAL.DEPTH), yFar + 7, q(C.GOAL.DEPTH), H - 9, 3.2); ln(q(C.GOAL.DEPTH), yFar + 16, q(230), yFar + 16, 2.4); ln(q(230), yFar + 16, q(230), H - 22, 3); ln(q(C.GOAL.DEPTH), H - 22, q(230), H - 22, 3.6); }
    const sh = c.createLinearGradient(0, yFar, 0, yFar + 16); sh.addColorStop(0, 'rgba(0,0,20,.36)'); sh.addColorStop(1, 'rgba(0,0,20,0)'); c.fillStyle = sh; c.fillRect(0, yFar, W, 16);
    // お客さん（2組）
    const y0 = yStand - 26, ch = yFar - y0, crowd = [0, 1].map(() => layer(w, Math.ceil(ch * k)));
    const cc = crowd.map(v => { const q = v.getContext('2d'); q.scale(k, k); q.translate(0, -y0); return q; });
    for (let r = 0; r < rows; r++) { const s = 0.8 + r * 0.075, st = 21 * s; let i = 0; for (let x = -4 + (r & 1) * st * 0.5; x < W + 10; x += st, i++) { if (Math.abs((x % 240) - 120) < 9 || rnd() < 0.05) continue; person(cc[(i + r) & 1], x + rnd() * 3, ry(r), s, S.crowd[(rnd() * S.crowd.length) | 0], rnd, rnd() < 0.3); } }
    // かんばん
    const bd = layer(w, Math.ceil(38 * k)), b = bd.getContext('2d'); b.scale(k, k);
    const names = ['HIMATSUBUSHI', '★ KOBO ★', 'PONTA CUP', 'HEADER!!', 'GO! GO!', 'PON COLA']; for (let i = 0; i < 8; i++) { const x = i * 120, col = [S.crowd[i % S.crowd.length], '#fff', shade(near, -0.42)][i % 3]; const g = b.createLinearGradient(0, 2, 0, 36); g.addColorStop(0, shade(col, 0.2)); g.addColorStop(1, col === '#fff' ? '#dfe4f2' : col); rr(b, x + 1.5, 3, 117, 32, 3); b.fillStyle = g; b.fill(); b.strokeStyle = 'rgba(20,15,40,.55)'; b.lineWidth = 2; b.stroke(); b.fillStyle = i % 3 === 2 ? '#fff' : '#2b2140'; b.font = '900 17px "M PLUS Rounded 1c", sans-serif'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(names[(i + idx) % names.length], x + 60, 20, 106); b.fillStyle = 'rgba(255,255,255,.2)'; b.fillRect(x + 4, 5, 112, 8); }
    // まわりを少し暗く
    const over = layer(Math.ceil(w / 4), Math.ceil(h / 4)), o = over.getContext('2d'); o.scale(k / 4, k / 4); const vg = o.createRadialGradient(W / 2, H * 0.5, 260, W / 2, H * 0.5, 640); vg.addColorStop(0, 'rgba(10,5,40,0)'); vg.addColorStop(1, 'rgba(10,5,40,.42)'); o.fillStyle = vg; o.fillRect(0, 0, W, H);
    c.drawImage(over, 0, 0, W, H); for (const q of cc) { q.globalCompositeOperation = 'source-atop'; q.drawImage(over, 0, 0, W, H); } b.globalCompositeOperation = 'source-atop'; b.drawImage(over, 0, -(yBoard - 3), W, H);
    return (bgCache[key] = { bg: cv, crowd, boards: bd, y0, ch });
  }
  function stageBg(idx, w, h) { return stageLayers(idx, w, h).bg; }
  // fever 0〜1：ゴールのあとの もりあがり
  function drawStage(c, idx, w, h, t, fever, ext) {
    const L = stageLayers(idx, w, h), W = C.W, f = fever || 0; c.drawImage(L.bg, 0, 0, W, C.H); if (ext) c.drawImage(L.bg, 0, h - 3, w, 3, 0, C.H - 1, W, ext + 2);
    for (let i = 0; i < 2; i++) { const u = Math.abs(Math.sin(t * (0.05 + f * 0.13) + i * 1.57)) * (1.6 + f * 11); c.drawImage(L.crowd[i], 0, L.y0 - u, W, L.ch); }
    c.drawImage(L.boards, 0, yBoard - 3, W, 38);
    if (f > 0 || (t % 90) < 12) for (let i = 0; i < (f ? 5 : 1); i++) { const s = Math.sin((t >> 3) * 12.9898 + i * 78.2) * 43758.5, q = s - Math.floor(s), r = 12 + 10 * f, x = q * W, y = yStand + 14 + ((q * 977) % 1) * 84, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); circ(c, x, y, r, g, 0); }
  }

  // ---------------------------------------------------------------- ゴール（奥の柱・屋根・あみ／手前のあみは ボールのあとに描く）。pull＝{ y, k } ボールが入ったところが ふくらむ
  function net(c, P, nu, nv, pull) { c.beginPath(); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = P(i / nu, j / nv); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = P(i / nu, j / nv); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); }
  const post = (c, x0, y0, x1, y1, w) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = INK; c.lineWidth = w + 3.6; c.stroke(); c.strokeStyle = '#c9cfe0'; c.lineWidth = w; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = w * 0.55; c.stroke(); };
  function goalGeo(side) { const W = C.W, D = C.GOAL.DEPTH, m = x => (side === 0 ? x : W - x); return { m, D, G: C.GROUND }; }
  const bulge = (pull, u, y) => (pull && pull.k > 0 ? pull.k * 26 * Math.exp(-Math.pow((y - pull.y) / 46, 2)) * u : 0);
  const gcv = {};   // うごいていない あみは 1枚の絵にして使いまわす
  function baked(c, fn, tag, side, by, t, glow, pull) {
    if (glow || (pull && pull.k > 0.02)) return fn(c, side, by, t, glow, pull);
    const k = c.getTransform().a, key = tag + side + '|' + Math.round(by) + '|' + k.toFixed(3), x0 = side ? C.W - C.GOAL.DEPTH - 10 : -4, y0 = by - 30, w = C.GOAL.DEPTH + 14, h = C.GROUND + 30 - y0; let q = gcv[key];
    if (!q) { for (const o of Object.keys(gcv)) if (Object.keys(gcv).length > 12) delete gcv[o]; q = gcv[key] = layer(Math.ceil(w * k), Math.ceil(h * k)); const g = q.getContext('2d'); g.scale(k, k); g.translate(-x0, -y0); fn(g, side, by, 0, false, null); }
    c.drawImage(q, x0, y0, q.width / k, q.height / k);
  }
  const drawGoal = (c, ...a) => baked(c, goalBack, 'b', ...a), drawGoalFront = (c, ...a) => baked(c, goalFrontRaw, 'f', ...a);
  function goalBack(c, side, by, t, glow, pull) {
    const { m, D, G } = goalGeo(side), yb = G - 20, dy = 15;
    c.save(); c.fillStyle = 'rgba(14,16,40,.24)'; c.beginPath(); c.moveTo(m(0), by - dy); c.lineTo(m(D - 9), by - dy); c.lineTo(m(D - 9), yb); c.lineTo(m(0), yb + 6); c.closePath(); c.fill();
    if (glow) { const g = c.createLinearGradient(m(0), 0, m(D), 0); g.addColorStop(0, 'rgba(255,225,110,.1)'); g.addColorStop(1, 'rgba(255,225,110,' + (0.42 + 0.18 * Math.sin(t * 0.3)) + ')'); c.fillStyle = g; c.fillRect(Math.min(m(0), m(D)), by - dy, D, G - by + dy); }
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.1;
    net(c, (u, v) => { const y = by - dy + (yb - by + dy) * v; return [m((D - 9) * u - bulge(pull, 1 - u * u, y)), y]; }, 6, 13);
    net(c, (u, v) => [m((D - 4) * u), by - dy + dy * v], 6, 2);
    post(c, m(D - 9), yb, m(D - 9), by - dy, 5);
    c.restore();
  }
  function goalFrontRaw(c, side, by, t, glow, pull) {
    const { m, D, G } = goalGeo(side), yn = G + 13;
    c.save(); c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 1.25;
    net(c, (u, v) => { const y = by + (yn - by) * v; return [m(D * u - bulge(pull, 1 - u * u, y)), y + Math.sin(u * Math.PI) * 2]; }, 6, 13);
    post(c, m(D - 9), by - 15, m(D), by, 6); post(c, m(0), by, m(D), by, 8); post(c, m(D), by, m(D), yn, 8);
    if (glow) { c.strokeStyle = 'rgba(255,220,90,' + (0.6 + 0.3 * Math.sin(t * 0.3)) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(m(0), by); c.lineTo(m(D), by); c.lineTo(m(D), yn); c.stroke(); }
    c.restore();
  }
  function drawKeeper(c, x, g, t) {
    const r = 46, y = g - r - 4 + Math.sin(t * 0.12) * 4; c.save(); ell(c, x, g + 3, 40, 9, 'rgba(10,10,40,.35)', 0); c.globalAlpha = 0.9;
    c.beginPath(); c.moveTo(x - r, y + r * 0.8); c.bezierCurveTo(x - r * 1.15, y - r * 1.4, x + r * 1.15, y - r * 1.4, x + r, y + r * 0.8); for (let i = 0; i < 4; i++) { const a = x + r - i * r / 2; c.quadraticCurveTo(a - r * 0.12, y + r * (1.12 + 0.1 * Math.sin(t * 0.2 + i)), a - r * 0.25, y + r * 0.86); c.quadraticCurveTo(a - r * 0.38, y + r * 0.7, a - r / 2, y + r * 0.8); } c.closePath();
    const gr = c.createRadialGradient(x - 14, y - 24, 4, x, y, r * 1.3); gr.addColorStop(0, '#d8f2ff'); gr.addColorStop(0.5, '#6fb8f0'); gr.addColorStop(1, '#4a4fc0'); fs(c, gr, 2.4);
    for (const k of [-1, 1]) { const hx = x + k * (r + 9), hy = y - 8 + Math.sin(t * 0.18 + k) * 6; rr(c, hx - 12, hy - 13, 24, 26, 9); fs(c, '#ffd23f', 2.4); circ(c, hx, hy, 4.5, '#ff8a3a', 0); ell(c, x + k * 14, y - 12, 9, 12, '#fff', 1.8); ell(c, x + k * 14 + Math.sin(t * 0.07) * 3, y - 10, 4.5, 6.5, INK, 0); }
    c.beginPath(); c.arc(x, y + 8, 9, 0.15, Math.PI - 0.15); c.closePath(); fs(c, '#33307a', 2); c.restore();
  }
  function drawWall(c, x, g) {
    c.save(); ell(c, x, g + 4, 30, 7, 'rgba(10,10,30,.35)', 0); poly(c, [x + 9, g - 150, x + 17, g - 158, x + 17, g - 8, x + 9, g], '#8a4630', 2.2); poly(c, [x - 9, g - 150, x - 1, g - 158, x + 17, g - 158, x + 9, g - 150], '#f0b48a', 2.2);
    rr(c, x - 9, g - 150, 18, 150, 2); const gr = c.createLinearGradient(x - 9, 0, x + 9, 0); gr.addColorStop(0, '#f0a070'); gr.addColorStop(1, '#c06a44'); fs(c, gr, 2.4); c.strokeStyle = 'rgba(90,40,30,.55)'; c.lineWidth = 2; for (let y = g - 135, i = 0; y < g - 4; y += 15, i++) { c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x + 9, y); c.moveTo(x + (i & 1 ? 3 : -3), y); c.lineTo(x + (i & 1 ? 3 : -3), y + 15); c.stroke(); } c.restore();
  }

  // ---------------------------------------------------------------- ひっさつが きいているときの見た目（うしろ・まえ）
  function auraBack(c, p, x, G, s, t) {
    const y = G - p.h, mid = y - 66 * s;
    if (p.slow > 0) { ell(c, x, G + 5, 58 * s, 12 * s, '#6a4426', 2.2); ell(c, x - 12 * s, G + 2, 22 * s, 4 * s, 'rgba(255,220,170,.3)', 0); for (let i = 0; i < 3; i++) { const q = ((t * 0.02 + i / 3) % 1); circ(c, x + (i - 1) * 26 * s, G + 3 - q * 10, 5 * s * (1 - q), '#8a5e38', 1.4); } }
    if (p.big > 0 || p.pow > 0 || p.jmp > 0) { const col = p.pow > 0 ? '255,120,40' : p.big > 0 ? '255,210,80' : '170,160,255', g = c.createRadialGradient(x, mid, 10, x, mid, 100 * s); g.addColorStop(0, 'rgba(' + col + ',.5)'); g.addColorStop(1, 'rgba(' + col + ',0)'); circ(c, x, mid, 100 * s, g, 0); }
    if (p.fast > 0) for (let i = 0; i < 4; i++) { const q = ((t * 0.09 + i * 0.25) % 1), d = p.vx >= 0 ? -1 : 1; c.globalAlpha = 1 - q; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); const yy = y - (14 + i * 28) * s; c.moveTo(x + d * (30 + q * 40) * s, yy); c.lineTo(x + d * (56 + q * 60) * s, yy); c.stroke(); c.globalAlpha = 1; }
  }
  function auraFront(c, p, x, G, s, t) {
    const y = G - p.h, hy = y - C.PL.HEAD_Y * s, R = C.PL.HEAD_R * s;
    if (p.fast > 0) for (const k of [-1, 1]) { const fx = x + k * 10 * s, l = (16 + 6 * Math.sin(t * 0.9 + k)) * s, d = p.vx >= 0 ? -1 : 1; poly(c, [fx + d * 8 * s, y - 9 * s, fx + d * (8 * s + l), y - 4 * s, fx + d * 8 * s, y], '#ff7a2a', 0); poly(c, [fx + d * 8 * s, y - 7 * s, fx + d * (8 * s + l * 0.6), y - 4 * s, fx + d * 8 * s, y - 2 * s], '#ffe27a', 0); }
    if (p.jmp > 0) for (let i = 0; i < 5; i++) { const a = t * 0.05 + i * TAU / 5, sx = x + Math.cos(a) * 50 * s, sy = y - 26 * s + Math.sin(a) * 13 * s; star(c, sx, sy, 5.5 * s, '#fff3a0'); }
    if (p.pow > 0) for (let i = 0; i < 6; i++) { const q = ((t * 0.035 + i / 6) % 1); c.globalAlpha = 1 - q; circ(c, x + Math.sin(i * 2.4 + t * 0.05) * 34 * s, y - q * 110 * s, (7 - q * 5) * s, i & 1 ? '#ffd23f' : '#ff6a2a', 0); c.globalAlpha = 1; }
    if (p.rev > 0) for (let i = 0; i < 3; i++) { const a = t * 0.1 + i * TAU / 3; star(c, x + Math.cos(a) * R * 1.15, hy - R * 1.1 + Math.sin(a) * R * 0.3, 7 * s, ['#ff7ab8', '#7ad0ff', '#ffd23f'][i]); }
    if (p.fz > 0) {
      const w = 56 * s, top = hy - R * 1.35, g = c.createLinearGradient(x - w, top, x + w, G); g.addColorStop(0, 'rgba(235,252,255,.72)'); g.addColorStop(0.5, 'rgba(130,215,255,.38)'); g.addColorStop(1, 'rgba(80,150,240,.6)');
      poly(c, [x - w * 0.9, y + 5, x - w * 1.08, hy + R * 0.3, x - w * 0.72, top + R * 0.3, x - w * 0.1, top - R * 0.12, x + w * 0.66, top + R * 0.2, x + w * 1.08, hy + R * 0.1, x + w * 0.94, y + 5], g, 0); c.strokeStyle = '#f2fdff'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * 0.72, hy - R * 0.1); c.lineTo(x - w * 0.42, hy - R * 0.8); c.moveTo(x - w * 0.7, hy + R * 0.4); c.lineTo(x - w * 0.6, hy + R * 0.16); c.stroke();
      for (let i = -2; i <= 2; i++) poly(c, [x + i * 24 * s - 11 * s, y + 7, x + i * 24 * s + (i * 3) * s, y - (24 + (i & 1) * 12) * s, x + i * 24 * s + 11 * s, y + 7], 'rgba(205,243,255,.92)', 1.4);
    }
  }
  function star(c, x, y, r, col) { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i & 1 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); }
  function ballAura(c, st, b, t) {
    const x = b.x, y = b.y, r = C.BALL.R;
    if (st.mag && st.mag[0] > 0) { const p = st.p[st.mag[1]], fx = p.x, fy = C.GROUND - p.h - 26; c.save(); c.strokeStyle = '#ff6ac0'; c.lineWidth = 3; c.setLineDash([9, 9]); c.lineDashOffset = -t * 1.6; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + fx) / 2, (y + fy) / 2 + k * 34, fx, fy); c.globalAlpha = 0.7; c.stroke(); } c.restore(); }
    if (st.gale && st.gale[0] > 0) { const d = st.gale[1] === 0 ? 1 : -1; c.save(); c.strokeStyle = 'rgba(235,250,255,.75)'; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const q = ((t * 0.016 + i * 0.137) % 1), wx = d > 0 ? q * (C.W + 200) - 100 : C.W + 100 - q * (C.W + 200), wy = 130 + (i * 71) % 310; c.globalAlpha = Math.sin(q * Math.PI) * 0.8; c.lineWidth = 3; c.beginPath(); c.moveTo(wx - d * 90, wy); c.bezierCurveTo(wx - d * 40, wy - 10, wx, wy + 10, wx + d * 26, wy); c.arc(wx + d * 26, wy - 9, 9, Math.PI / 2, d > 0 ? -Math.PI : Math.PI * 2, d > 0); c.stroke(); } c.restore(); }
    if (st.fea > 0) for (const k of [-1, 1]) { c.save(); c.translate(x + k * r * 0.8, y - r * 0.3); c.scale(k, 1); c.rotate(Math.sin(t * 0.35) * 0.4 - 0.3); for (let i = 0; i < 3; i++) ell(c, 13 - i * 2, i * 6 - 3, 14 - i * 3, 5, '#fff', 1.8, -0.25 + i * 0.3); c.restore(); }
  }

  // ---------------------------------------------------------------- ひっさつの しるし（絵文字ではなく、そろいの絵）。24×24 の中に描く
  const ICOL = { foe: ['#7fc4ff', '#3a56d8'], goal: ['#7fe6a4', '#1f9a68'], ball: ['#ff9ad2', '#c8388e'], self: ['#ffd15a', '#ef7a24'] };
  const li = (c, pts, w, col) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? c.lineTo(pts[i], pts[i + 1]) : c.moveTo(pts[0], pts[1]); c.strokeStyle = col || '#fff'; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const wh = (c, pts) => { poly(c, pts, '#fff', 0); };
  const GLY = {
    frost: c => { for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * Math.PI / 3); li(c, [0, -8, 0, 8], 2); li(c, [-2.6, -6.4, 0, -4, 2.6, -6.4], 1.7); li(c, [-2.6, 6.4, 0, 4, 2.6, 6.4], 1.7); c.restore(); } },
    keeper: c => { rr(c, -5.5, -3, 11, 11, 3); c.fillStyle = '#fff'; c.fill(); for (let i = 0; i < 4; i++) { rr(c, -5.5 + i * 2.8, -8 + (i % 3 ? 0 : 1.6), 2.5, 9, 1.2); c.fill(); } rr(c, 4, -1, 4.6, 3, 1.5); c.fill(); },
    decoy: c => { for (const [x, y, a] of [[-4.6, 2.6, 0.55], [4.6, 2.6, 0.55], [0, -3.4, 1]]) { c.globalAlpha = a; circ(c, x, y, 4.7, '#fff', 0); c.globalAlpha = 1; circ(c, x, y, 1.7, '#5a1a48', 0); } },
    giant: c => { circ(c, 0, -2.6, 5.4, '#fff', 0); rr(c, -4, 3, 8, 5, 2); c.fill(); li(c, [-8.4, 1, -8.4, -7], 1.8); wh(c, [-10.6, -5, -8.4, -8.8, -6.2, -5]); li(c, [8.4, 1, 8.4, -7], 1.8); wh(c, [10.6, -5, 8.4, -8.8, 6.2, -5]); },
    bomb: c => { circ(c, -1, 2, 6.2, '#fff', 0); li(c, [2.8, -3, 5, -5.4], 2.6); star(c, 6.8, -7, 3.6, '#ffe27a'); circ(c, -3, 0, 1.6, '#c8388e', 0); },
    wide: c => { li(c, [-8, 7, -8, -5, 8, -5, 8, 7], 2.4); c.globalAlpha = 0.6; for (const x of [-4, 0, 4]) li(c, [x, -4, x, 6], 1); for (const y of [-1, 3]) li(c, [-7, y, 7, y], 1); c.globalAlpha = 1; wh(c, [-3, -6.8, 0, -10, 3, -6.8]); },
    mini: c => { circ(c, 0, 3.6, 3.1, '#fff', 0); rr(c, -2, 6.4, 4, 2.6, 1); c.fill(); wh(c, [-7, -8.6, 7, -8.6, 2, -1.6, -2, -1.6]); },
    rocket: c => { c.rotate(0.7); c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(5, -3, 3.4, 4); c.lineTo(-3.4, 4); c.quadraticCurveTo(-5, -3, 0, -9); c.fillStyle = '#fff'; c.fill(); wh(c, [-3.4, 1, -7, 6, -3, 4.4]); wh(c, [3.4, 1, 7, 6, 3, 4.4]); circ(c, 0, -2.6, 1.8, '#ef7a24', 0); wh(c, [-2, 5.4, 0, 9.4, 2, 5.4]); },
    moon: c => { c.beginPath(); c.arc(-1, -0.6, 7, Math.PI * 0.35, Math.PI * 1.75); c.quadraticCurveTo(-4.6, 0.6, 2.2, 5.6); c.fillStyle = '#fff'; c.fill(); star(c, 5, -1, 2.6, '#fff'); star(c, 6.4, 5.4, 1.8, '#fff'); },
    power: c => { c.beginPath(); c.moveTo(0.6, -9); c.quadraticCurveTo(7.6, -3, 6, 3.6); c.quadraticCurveTo(4.6, 8.4, 0, 8.4); c.quadraticCurveTo(-6, 8.2, -6, 2.6); c.quadraticCurveTo(-5.6, -1, -2.6, -3); c.quadraticCurveTo(-2, 0, 0, -0.6); c.quadraticCurveTo(2, -4, 0.6, -9); c.fillStyle = '#fff'; c.fill(); circ(c, 0.2, 4.6, 2.5, '#ef7a24', 0); },
    wall: c => { for (let r = 0; r < 4; r++) for (let i = -1; i < 3; i++) { const x = -8 + i * 6 + (r & 1) * 3, a = Math.max(-8, x), b = Math.min(8, x + 5.2); if (b > a) { c.fillStyle = '#fff'; c.fillRect(a, -7.6 + r * 4, b - a, 3.2); } } },
    mud: c => { ell(c, 0, 4.4, 8.6, 3.4, '#fff', 0); rr(c, -3.4, -8, 4, 11, 1.6); c.fill(); rr(c, -3.4, -1, 8.4, 4, 1.8); c.fill(); circ(c, 7, -1.6, 1.5, '#fff', 0); circ(c, -7, 0, 1.3, '#fff', 0); },
    magnet: c => { c.rotate(0.6); c.beginPath(); c.arc(0, 0, 5.4, Math.PI, 0, true); c.moveTo(-5.4, 0); c.lineTo(-5.4, -7); c.moveTo(5.4, 0); c.lineTo(5.4, -7); c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'butt'; c.stroke(); c.fillStyle = '#6a1a52'; c.fillRect(-7.4, -7, 4, 2.8); c.fillRect(3.4, -7, 4, 2.8); },
    gale: c => { for (const [y, w, r] of [[-3.4, 6, 3], [1, 7.6, 2.6], [5.4, 3, 2.2]]) { c.beginPath(); c.moveTo(-8.6, y); c.lineTo(w - 3, y); c.arc(w - 3, y - r, r, Math.PI / 2, -Math.PI * 0.85, true); c.strokeStyle = '#fff'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(); } },
    feather: c => { c.rotate(0.75); c.beginPath(); c.moveTo(0, -9.4); c.quadraticCurveTo(6, -3, 3.2, 5); c.lineTo(-3.2, 5); c.quadraticCurveTo(-6, -3, 0, -9.4); c.fillStyle = '#fff'; c.fill(); li(c, [0, -5, 0, 9], 1.3, '#c8388e'); li(c, [0, 5, 0, 9], 1.6); },
    reverse: c => { li(c, [-7, -3.6, 5, -3.6], 2.3); wh(c, [4, -7.4, 9, -3.6, 4, 0.2]); li(c, [7, 4, -5, 4], 2.3); wh(c, [-4, 0.2, -9, 4, -4, 7.8]); },
    warp: c => { c.beginPath(); for (let a = 0; a < 11; a += 0.25) c.lineTo(Math.cos(a) * a * 0.62, Math.sin(a) * a * 0.62); c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(); star(c, 7, -7, 2.8, '#fff'); star(c, -7.4, 6.6, 2.2, '#fff'); },
    legs: c => { li(c, [-6.6, -8, -6.6, 1, -5, 4, 3, 6], 3.8); rr(c, 1.6, 3.2, 8, 5, 2); c.fillStyle = '#fff'; c.fill(); li(c, [-1.6, -5, 6, -2.4], 1.6); wh(c, [5, -5, 9.4, -1.4, 4, 0]); },
  };
  function supIcon(c, id, x, y, r, off) {
    const sp = E.SUPERS[E.SUP_IDX[id]], k = ICOL[sp.tg] || ICOL.self; c.save(); c.translate(x, y); if (off) c.globalAlpha *= 0.32;
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); rr(c, -r, -r, r * 2, r * 2, r * 0.55); c.fillStyle = g; c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = 'rgba(30,18,50,.85)'; c.stroke();
    c.save(); rr(c, -r * 0.84, -r * 0.84, r * 1.68, r * 0.74, r * 0.4); c.fillStyle = 'rgba(255,255,255,.24)'; c.fill(); c.restore();
    c.scale(r / 13, r / 13); c.shadowColor = 'rgba(40,10,60,.5)'; c.shadowOffsetY = 1; GLY[id](c); c.restore();
  }
  const urls = {};
  function supURL(id) { if (urls[id]) return urls[id]; const cv = layer(112, 112); supIcon(cv.getContext('2d'), id, 56, 56, 52); return (urls[id] = cv.toDataURL()); }

  root.HeadkickArt = { CSET, cosHat, cosEye, cosTail, drawChar, portrait, drawBall, ballShadow, stageBg, drawStage, warm, drawGoal, drawGoalFront, drawKeeper, drawWall, auraBack, auraFront, ballAura, supIcon, supURL, star, SKIN, HAIR, OUT, shade, rr, circ, ell, poly, fs };
})(typeof window !== 'undefined' ? window : globalThis);
