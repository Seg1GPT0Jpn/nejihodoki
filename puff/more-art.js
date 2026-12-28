// ふわふわぱふ: pictures for more.js (hats, moves, creatures, food, giant abilities) and the three little games on one screen:
// the big jump at a goal, "みきり" (press at the flash) and "かわらわり" (three timings). Drawn in the 208-high stage space.
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, OUT = '#5a3a4e';
  const COL = { hammer: '#c98a4a', whip: '#ff9ad8', wheel: '#ff5a5a', gale: '#9fe0c8', brolly: '#ff8fb8', fist: '#ff6a4a', sing: '#b08cff', nap: '#8fa8ff' };
  const HUE = { fire: '#ff7a2a', spark: '#ffe03a', blade: '#8fc4ff', hammer: '#ffb060' };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, fs = c => { c.fill(); c.stroke(); };
  const pl = (c, ps, close) => { c.beginPath(); ps.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (close !== false) c.closePath(); };
  function brolly(c, r, col, col2) { c.lineWidth = 1; c.strokeStyle = OUT; c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); for (let i = 0; i < 4; i++) c.quadraticCurveTo(r - (i * 2 + 1) * r / 4, -r * 0.28, r - (i + 1) * r / 2, 0); c.closePath(); fs(c); c.fillStyle = col2; c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(-r * 0.6, -r * 0.5, -r * 0.5, 0); c.quadraticCurveTo(-r * 0.25, -r * 0.28, 0, 0); c.quadraticCurveTo(r * 0.25, -r * 0.28, r * 0.5, 0); c.quadraticCurveTo(r * 0.6, -r * 0.5, 0, -r); fs(c); circ(c, 0, -r - 0.8, 1.2); fs(c); }
  function hammer(c, s) { c.strokeStyle = OUT; c.lineWidth = 1.1; c.fillStyle = '#a8703c'; c.beginPath(); c.roundRect(-1.2 * s, -14 * s, 2.4 * s, 15 * s, 1); fs(c); c.fillStyle = '#d9a25c'; c.beginPath(); c.roundRect(-7 * s, -20 * s, 14 * s, 8.4 * s, 2); fs(c); c.fillStyle = '#ffe27a'; c.fillRect(-6.4 * s, -18 * s, 1.8 * s, 4.6 * s); c.fillRect(4.6 * s, -18 * s, 1.8 * s, 4.6 * s); }
  const note = (c, x, y, s, col) => { c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y, 2.6 * s, 2 * s, -0.4, 0, TAU); fs(c); c.lineWidth = 1.2 * s; c.strokeStyle = col; c.beginPath(); c.moveTo(x + 2.2 * s, y); c.lineTo(x + 2.2 * s, y - 7 * s); c.quadraticCurveTo(x + 5 * s, y - 6 * s, x + 5 * s, y - 3 * s); c.stroke(); };

  // hats: (0,0) = the hero's middle, r = its radius
  function crest(c, ab, t, r) {
    c.lineWidth = 1; c.strokeStyle = OUT;
    switch (ab) {
      case 'hammer': c.fillStyle = '#fff'; pl(c, [[-r + 0.6, -5], [r - 0.6, -5.4], [r - 0.8, -2.6], [-r + 0.8, -2.2]]); fs(c); c.fillStyle = '#e8483c'; circ(c, 0, -3.9, 1.5); c.fill(); c.fillStyle = '#fff'; pl(c, [[-r, -3], [-r - 5, -6 + Math.sin(t * 0.2)], [-r - 4, -2]]); fs(c); c.save(); c.translate(-r - 0.5, 4); c.rotate(-0.7); hammer(c, 0.62); c.restore(); return true;
      case 'whip': c.fillStyle = '#ff9ad8'; c.beginPath(); c.arc(0, -r + 3, r * 0.82, Math.PI, 0); c.closePath(); fs(c); c.fillStyle = '#ffe27a'; circ(c, 0, -r - 3, 2.6); fs(c); c.strokeStyle = '#ffe27a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(1, -r - 5); c.quadraticCurveTo(6, -r - 10, 9, -r - 4 + Math.sin(t * 0.2) * 1.5); c.stroke(); return true;
      case 'wheel': c.fillStyle = '#e8483c'; c.beginPath(); c.arc(-0.5, -r + 3, r * 0.86, Math.PI, 0); c.closePath(); fs(c); c.fillStyle = '#fff'; pl(c, [[r * 0.3, -r + 3], [r + 4, -r + 3.6], [r * 0.8, -r + 0.6]]); fs(c); circ(c, -1.5, -r + 0.4, 2.2); fs(c); return true;
      case 'gale': c.fillStyle = '#b9f0dc'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(Math.sin(t * 0.25 + i) * 1.4, -r - i * 3, 6.4 - i * 1.6, 2, 0, 0, TAU); fs(c); } return true;
      case 'brolly': c.save(); c.translate(-3.5, -r - 1); c.rotate(-0.25); brolly(c, 7.5, '#fff', '#ff8fb8'); c.restore(); return true;
      case 'fist': c.fillStyle = '#e8483c'; pl(c, [[-r + 0.4, -5.4], [r - 0.4, -5.8], [r - 0.8, -2.8], [-r + 0.8, -2.4]]); fs(c); for (const s of [0, 1]) { pl(c, [[-r, -4], [-r - 7, -7 + s * 4 + Math.sin(t * 0.25 + s) * 1.6], [-r - 5.5, -4 + s * 4]]); fs(c); } return true;
      case 'sing': c.strokeStyle = '#6a4a9a'; c.lineWidth = 2; c.beginPath(); c.arc(0, -2, r + 1.2, Math.PI * 1.08, -0.08 * Math.PI); c.stroke(); c.lineWidth = 1; c.strokeStyle = OUT; c.fillStyle = '#b08cff'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * (r + 0.6), -1.6, 2.2, 3.4, 0, 0, TAU); fs(c); } note(c, 0, -r - 5 + Math.sin(t * 0.15), 0.8, '#ffe27a'); return true;
      case 'nap': c.fillStyle = '#8fa8ff'; c.beginPath(); c.moveTo(-r * 0.86, -r + 3.4); c.quadraticCurveTo(-1, -r - 9, 9, -r - 1); c.quadraticCurveTo(5, -r - 2, r * 0.86, -r + 3.4); c.closePath(); fs(c); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-r * 0.95, -r + 1.6, r * 1.9, 3, 1.5); fs(c); circ(c, 9.5, -r - 0.4, 2); fs(c); return true;
    }
    return false;
  }
  // around the hero (origin = its middle). Returns true when drawn
  function moveArt(c, n, k, p, t, f, H) {
    const T = p.mv.t, q = k / T;
    c.save(); c.scale(f, 1); c.lineCap = 'round';
    const sweep = (r, a0, a1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke(); };
    let ok = true;
    if (n === 'nHammer' || n === 'uHammer' || n === 'cHammer') { const big = n === 'cHammer' ? 1.9 : 1.2, st = n === 'cHammer' ? 14 : 8, e = Math.max(0, Math.min(1, (k - st) / 4)), a = n === 'uHammer' ? 1.9 - Math.min(1, k / 12) * 3.4 : -1.15 + e * 2.9; if (e > 0 && e < 1) sweep(18 * big, -1.9, 0.6, 7 * big, 'rgba(255,230,180,.6)'); c.save(); c.translate(3, 1); c.rotate(a); if (n === 'cHammer') { c.fillStyle = 'rgba(255,120,30,.55)'; for (let i = 0; i < 6; i++) { circ(c, Math.sin(t * 0.5 + i) * 8, -30 - i * 3, 9 - i); c.fill(); } } hammer(c, big); c.restore(); if (n !== 'uHammer' && k > st + 3 && k < st + 12) { c.fillStyle = 'rgba(255,226,122,.9)'; H.starPath(c, 24 * big, 6, 10 - (k - st - 3), 4, 6); c.fill(); } }
    else if (n === 'dHammer' || n === 'aHammer') { const a = n === 'dHammer' ? k * 0.55 : k < 10 ? -0.8 : k * 0.5; c.save(); c.rotate(a); hammer(c, 1.2); c.restore(); sweep(20, a - 2.6, a - 1.7, 5, 'rgba(255,230,180,.5)'); }
    else if (n === 'nWhip' || n === 'uWhip' || n === 'aWhip') { const a = n === 'uWhip' ? -1.57 + Math.sin(k * 0.6) * 0.3 : n === 'aWhip' ? 1.57 + Math.sin(k * 0.5) * 0.7 : -1.5 + q * 2.3, R = n === 'nWhip' ? 16 + 14 * Math.sin(Math.min(1, k / 12) * 1.57) : 42; for (const [w, col] of [[6, 'rgba(255,154,216,.55)'], [2.4, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(4, 0); for (let i = 1; i <= 7; i++) { const d = R * i / 7, b = a - (1 - i / 7) * 0.5 + Math.sin(k * 0.8 + i) * 0.09; c.lineTo(Math.cos(b) * d, Math.sin(b) * d); } c.stroke(); } c.fillStyle = '#ffe27a'; H.starPath(c, Math.cos(a) * R, Math.sin(a) * R, 5, 2.2, 5); c.fill(); }
    else if (/Brolly/.test(n)) { const up = n === 'uBrolly', dn = n === 'aBrolly'; c.save(); c.translate(up || dn ? 0 : 12, up ? -9 : dn ? 10 : -1); c.rotate(up ? Math.sin(k * 0.8) * 0.3 : dn ? Math.PI : 1.57 + (n === 'nBrolly' ? Math.sin(q * 9) * 0.5 : 0)); c.strokeStyle = OUT; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 9); c.stroke(); brolly(c, 12, k % 6 < 3 ? '#fff' : '#ffd0e2', '#ff8fb8'); c.restore(); }
    else if (/Fist/.test(n)) { const g = (x, y, s) => { c.fillStyle = '#ff6a4a'; c.strokeStyle = OUT; c.lineWidth = 1; circ(c, x, y, s); fs(c); c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, x - s * 0.3, y - s * 0.4, s * 0.3); c.fill(); }; if (n === 'nFist') { const x = 8 + Math.sin(Math.min(1, k / 3) * 1.57) * 13; c.fillStyle = 'rgba(255,240,200,.6)'; c.beginPath(); c.ellipse(x - 6, 0, 9, 3, 0, 0, TAU); c.fill(); g(x, (p.cmb % 2 ? -2 : 2), 4.6); } else if (n === 'uFist') { sweep(15, 0.8, -1.3 - q, 5, 'rgba(255,150,90,.6)'); g(5, -13, 5.4); } else if (n === 'cFist') g(14, 0, 6); else { c.fillStyle = 'rgba(255,170,90,.55)'; pl(c, [[20, n === 'aFist' ? 9 : 2], [-14, -8], [-16, 6]]); c.fill(); c.fillStyle = '#ff9a7a'; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.ellipse(13, n === 'aFist' ? 7 : 2, 5, 3.6, 0.3, 0, TAU); fs(c); } }
    else if (n === 'dBlade') { c.fillStyle = 'rgba(170,205,255,.6)'; pl(c, [[32, 1], [-12, -6], [-12, 8]]); c.fill(); c.fillStyle = '#e8f0ff'; c.strokeStyle = OUT; c.lineWidth = 1; pl(c, [[7, -1.6], [24, -1.6], [29, 0.6], [24, 2.6], [7, 2.6]]); fs(c); }
    else if (n === 'dFire') { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? 'rgba(255,140,40,.7)' : 'rgba(255,224,90,.85)'; circ(c, 8 - i * 4, Math.sin(k * 0.9 + i) * 4, 9 - i * 0.9); c.fill(); } }
    else if (n === 'nSing') { c.strokeStyle = OUT; c.lineWidth = 1; c.fillStyle = '#3f3a55'; circ(c, 10, 1.6, 2.6); fs(c); if (k > 18) for (let i = 0; i < 4; i++) { const r = ((k - 18) * 5 + i * 34) % 190; c.globalAlpha = Math.max(0, 1 - r / 190); c.strokeStyle = ['#ffe27a', '#ff9ad8', '#8fd8ff', '#b08cff'][i]; c.lineWidth = 4; circ(c, 0, 0, r); c.stroke(); } c.globalAlpha = 1; for (let i = 0; i < 7; i++) { const a = i * 0.9 + k * 0.05, r = 14 + ((k * 2 + i * 23) % 120); c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r * 0.8); c.scale(f, 1); note(c, 0, 0, 1.5, ['#ffe27a', '#ff9ad8', '#8fd8ff'][i % 3]); c.restore(); } }
    else if (n[0] === 'S') giant(c, n.slice(1), k, t, H); else ok = false;
    c.restore(); return ok;
  }
  function giant(c, k, f, t, H) {
    const glow = (r, col) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; circ(c, 0, 0, r); c.fill(); };
    if (k === 'blade') { const e = Math.max(0, Math.min(1, (f - 10) / 7)), a = -2 + e * 2.5; glow(60, 'rgba(160,210,255,.6)'); if (f > 10 && f < 30) { c.globalAlpha = 1 - Math.max(0, (f - 18) / 12); for (const [w, col] of [[46, 'rgba(120,180,255,.45)'], [24, 'rgba(210,235,255,.8)'], [6, '#fff']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.arc(0, 0, 130, -2, a); c.stroke(); } c.globalAlpha = 1; } c.save(); c.rotate(a + 1.57); const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, '#dcecff'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#8fb8ea'); c.fillStyle = g; c.strokeStyle = '#4a6aa8'; c.lineWidth = 2; pl(c, [[-10, -22], [-10, -146], [0, -168], [10, -146], [10, -22]]); fs(c); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-20, -24, 40, 8, 4); fs(c); c.fillStyle = '#d34a5a'; c.beginPath(); c.roundRect(-4, -17, 8, 17, 3); fs(c); c.fillStyle = '#ff7ab8'; H.starPath(c, 0, -20, 8, 4, 5); fs(c); c.restore(); }
    else if (k === 'fire') { glow(50 + Math.sin(t * 0.5) * 6, 'rgba(255,140,40,.8)'); }
    else if (k === 'hammer') { const e = Math.max(0, Math.min(1, (f - 18) / 8)); glow(56, 'rgba(255,200,110,.6)'); c.save(); c.rotate(-1.3 + e * 2.7); hammer(c, 5.4); c.restore(); if (f > 25) { const q = (f - 25) / 20; c.globalAlpha = Math.max(0, 1 - q); c.strokeStyle = '#ffe9b0'; c.lineWidth = 12 * (1 - q); c.beginPath(); c.ellipse(20, 8, 170 * q + 20, 26 * q + 6, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
    else { glow(60, 'rgba(255,235,90,.65)'); for (let j = 0; j < 7; j++) { const at = f - (j + 2) * 6; if (at < 0 || at > 13) continue; const x = 18 + j * 22; for (const [w, col] of [[12, 'rgba(255,210,30,.7)'], [4, '#fff']]) { c.strokeStyle = col; c.lineWidth = w * (1 - at / 15); c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 6, -150); for (let i = 1; i <= 7; i++) c.lineTo(x + (i % 2 ? 9 : -9) * (i < 7 ? 1 : 0), -150 + i * 23); c.stroke(); } } }
  }
  // drawn instead of / over the body: wheel, whirlwind, nap, shining candy, giant glow
  function heroUnder(c, p, t, f, H) {
    if (p.sup > 0 && (p.sup > 180 || t % 16 < 8)) { const col = HUE[p.ab] || HUE.blade; c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 0.3); c.fillStyle = col; H.starPath(c, 0, 0, 21 + Math.sin(t * 0.4) * 2, 13, 9); c.fill(); c.globalAlpha = 1; }
    if (p.lol > 0) { c.globalAlpha = p.lol < 120 && t % 12 < 6 ? 0.15 : 0.55; c.fillStyle = 'hsl(' + (t * 14 % 360) + ',95%,70%)'; circ(c, 0, 0, 14); c.fill(); for (let i = 0; i < 5; i++) { const a = i * 1.257 + t * 0.2; H.starPath(c, Math.cos(a) * 17, Math.sin(a) * 17, 3.6, 1.6, 5); c.fill(); } c.globalAlpha = 1; }
  }
  function heroSwap(c, p, t, f, H) {
    if (p.roll > 0) { c.rotate(t * 0.55 * f); c.fillStyle = '#4a4458'; c.strokeStyle = OUT; c.lineWidth = 1.3; circ(c, 0, 0, 9.4); fs(c); c.fillStyle = '#ffd6e4'; circ(c, 0, 0, 6); fs(c); c.fillStyle = '#e8483c'; H.starPath(c, 0, 0, 5, 2.4, 5); c.fill(); c.rotate(-t * 0.55 * f); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-f * (12 + i * 2), -4 + i * 4); c.lineTo(-f * (20 + i * 3), -4 + i * 4); c.stroke(); } return true; }
    if (p.gal > 0) { for (let i = 0; i < 6; i++) { const w = 5 + i * 2.9, y = 9 - i * 5, x = Math.sin(t * 0.5 + i * 0.8) * 3; c.fillStyle = i % 2 ? 'rgba(190,245,225,.85)' : 'rgba(130,215,190,.85)'; c.strokeStyle = 'rgba(60,130,110,.8)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, w, 3.4, 0, 0, TAU); fs(c); } c.fillStyle = '#2a1c2a'; const a = Math.sin(t * 0.5) * 5; circ(c, a - 2, -4, 1.2); c.fill(); circ(c, a + 2.4, -4, 1.2); c.fill(); return true; }
    return false;
  }
  function heroOver(c, p, t) {
    if (p.zzz > 0) { c.fillStyle = 'rgba(200,225,255,.75)'; c.strokeStyle = '#6f90d8'; c.lineWidth = 1; circ(c, 7, 0, 2.6 + Math.sin(t * 0.1) * 1.6); fs(c); c.font = '800 8px sans-serif'; c.textAlign = 'center'; for (let i = 0; i < 3; i++) { const q = (t * 0.012 + i / 3) % 1; c.globalAlpha = 1 - q; c.fillStyle = '#fff'; c.strokeStyle = '#50609a'; c.lineWidth = 2; c.strokeText('Z', 9 + q * 9, -9 - q * 18); c.fillText('Z', 9 + q * 9, -9 - q * 18); } c.globalAlpha = 1; }
    if (p.ab === 'brolly' && !p.on && !p.mt && p.vy > 0.3) { c.save(); c.translate(0, -15); c.strokeStyle = OUT; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 9); c.stroke(); brolly(c, 12, '#fff', '#ff8fb8'); c.restore(); }
  }

  function enemy(c, e, t, H) {
    const b = Math.sin(t * 0.2 + (e.ph || 0)), ball = (w, h, col) => { c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); fs(c); }, face = (x, y, a) => H.faceE(c, x, y, a), feet = col => { c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 1; for (const s of [-3, 3]) { c.beginPath(); c.ellipse(s + (e.vx ? Math.sin(t * 0.4 + s) : 0), 5.8, 2.6, 1.6, 0, 0, TAU); fs(c); } };
    switch (e.k) {
      case 'tonto': feet('#6a4a3a'); ball(13, 12, '#b98a68'); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, -2.4, 6, Math.PI, 0); c.closePath(); fs(c); c.fillRect(-7, -3, 14, 1.6); c.fillStyle = '#ffb0b0'; circ(c, 5, 1.6, 1.5); c.fill(); face(1, 0.4, 1); c.save(); c.translate(6, 3); c.rotate(e.s > 0 ? (e.s > 12 ? -1.2 : 1.4) : -0.3 + b * 0.08); hammer(c, 0.72); c.restore(); return true;
      case 'shuru': c.translate(0, b * 0.6); ball(13, 12, '#ff9ad8'); c.fillStyle = '#fff'; circ(c, 1.4, -0.6, 3.6); fs(c); c.fillStyle = '#2a1c2a'; circ(c, 2.4, -0.4, 1.7); c.fill(); c.strokeStyle = '#ffe27a'; c.lineWidth = 1.8; c.beginPath(); if (e.s > 0) { c.moveTo(6, 0); for (let i = 1; i < 6; i++) c.lineTo(6 + i * 4.6, Math.sin(t * 0.8 + i * 1.6) * 4); } else { c.moveTo(0, -6); c.quadraticCurveTo(5, -12, 7, -7 + b); } c.stroke(); return true;
      case 'kuruma': { c.fillStyle = '#e8483c'; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.arc(0, -1, 6.6, Math.PI, 0); c.lineTo(6.6, 2.6); c.lineTo(-6.6, 2.6); c.closePath(); fs(c); face(1.6, -1.6, 1); for (const s of [-3.8, 3.8]) { c.save(); c.translate(s, 3.6); c.rotate(t * 0.3); c.fillStyle = '#4a4458'; circ(c, 0, 0, 2.9); fs(c); c.fillStyle = '#fff'; c.fillRect(-0.6, -2, 1.2, 4); c.restore(); } return true; }
      case 'kaze': for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#b9f0dc' : '#8fdcc2'; c.strokeStyle = '#3f8f78'; c.lineWidth = 1; c.beginPath(); c.ellipse(Math.sin(t * 0.35 + i) * 1.6, 6 - i * 3.8, 2.6 + i * 1.7, 2.6, 0, 0, TAU); fs(c); } face(Math.sin(t * 0.35 + 3) * 1.6 + 0.5, -5, 0); return true;
      case 'kasako': c.translate(0, 1); ball(11, 11, '#fff0b8'); face(0.8, 0.4, 0); feet('#ff8fb8'); c.save(); c.translate(0, -8); c.rotate(b * 0.12); c.strokeStyle = OUT; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 5); c.stroke(); brolly(c, 9.5, '#7fd0ff', '#fff'); c.restore(); return true;
      case 'ponchi': feet('#5a3a4e'); c.translate(0, e.on ? b * 0.5 : -1); ball(12, 12, '#ffd0a0'); c.fillStyle = '#3f6fd8'; c.fillRect(-6, -4.8, 12, 2); face(0.8, -0.4, 1); c.fillStyle = '#e8483c'; c.strokeStyle = OUT; circ(c, 7 + b * 1.6, 1, 3.4); fs(c); circ(c, -4 - b * 1.2, 2, 3.2); fs(c); return true;
      case 'utako': c.translate(0, b * 0.6); ball(12, 12, '#c9a8ff'); c.fillStyle = '#b08cff'; c.beginPath(); c.ellipse(-3, 0, 3.4, 5 + b, 0.7, 0, TAU); fs(c); face(1.4, -1.8, 0); c.fillStyle = '#ffb347'; pl(c, [[4.6, -1], [9, 0.4], [4.6, 2.6]]); fs(c); note(c, 8, -9 + b, 0.7, '#ffe27a'); return true;
      case 'nemu': c.fillStyle = '#fff'; c.strokeStyle = OUT; c.lineWidth = 1.1; for (const [x, y] of [[-5, 0], [-2.6, -3.6], [2, -4], [4.6, -0.6], [2.4, 3], [-2.6, 3.2]]) { circ(c, x, y, 3.2); fs(c); } circ(c, 0, 0, 4.8); c.fill(); c.fillStyle = '#6f6a88'; c.beginPath(); c.ellipse(4.4, 0.6, 3.6, 3.2, 0, 0, TAU); fs(c); c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(3, 0.6); c.lineTo(4.4, 1); c.moveTo(5.4, 1); c.lineTo(6.8, 0.6); c.stroke(); c.font = '800 6px sans-serif'; c.fillStyle = '#8fa8ff'; c.fillText('z', 7, -5 - (t * 0.1 % 5)); return true;
    }
    return false;
  }
  function aura(c, e, t, H) { const col = { bobo: '#ff7a2a', piri: '#ffe03a', tonto: '#ffb060', kiriri: '#8fc4ff' }[e.k] || '#fff'; c.save(); c.translate(e.x + e.w / 2, e.y + e.h / 2); c.fillStyle = col; c.globalAlpha = 0.5; c.rotate(t * 0.04); H.starPath(c, 0, 0, 20 + Math.sin(t * 0.2) * 3, 12, 10); c.fill(); c.globalAlpha = 0.85; c.rotate(-t * 0.08); c.fillStyle = '#fff'; H.starPath(c, 0, 0, 14 + Math.sin(t * 0.2) * 2, 9, 10); c.fill(); c.restore(); }
  function item(c, it, t, H) {
    const x = it.x + 5, y = it.y + 5 + Math.sin(t * 0.08 + it.x) * 1.2; c.save(); c.translate(x, y); c.strokeStyle = OUT; c.lineWidth = 1; let ok = true;
    if (it.k === 'cake') { c.fillStyle = '#ffe9c0'; c.beginPath(); c.roundRect(-6, -2, 12, 7, 1.5); fs(c); c.fillStyle = '#ff9ac0'; c.beginPath(); c.roundRect(-6.6, -4, 13.2, 4, 2); fs(c); c.fillStyle = '#e8383c'; circ(c, 0, -6, 2.6); fs(c); c.fillStyle = '#fff'; c.fillRect(-4, 1.6, 8, 1); }
    else if (it.k === 'melon') { c.fillStyle = 'rgba(255,240,150,.5)'; H.starPath(c, 0, 0, 13, 8, 10); c.fill(); c.fillStyle = '#7fd06a'; circ(c, 0, 0, 7); fs(c); c.strokeStyle = '#d8f5b8'; c.lineWidth = 1; for (const s of [-3, 0, 3]) { c.beginPath(); c.ellipse(0, 0, Math.abs(s) + 0.5, 6.4, 0, s < 0 ? 1.57 : -1.57, s < 0 ? 4.71 : 1.57); c.stroke(); } c.strokeStyle = '#4a7a3a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -7); c.lineTo(0, -10); c.moveTo(-3, -10); c.lineTo(3, -10); c.stroke(); }
    else if (it.k === 'lolly') { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 3); c.lineTo(0, 11); c.stroke(); for (let i = 0; i < 6; i++) { c.fillStyle = 'hsl(' + (i * 60 + t * 6) + ',95%,66%)'; c.beginPath(); c.moveTo(0, -2); c.arc(0, -2, 6.6, i * 1.047 + t * 0.05, (i + 1) * 1.047 + t * 0.05); c.closePath(); c.fill(); } c.strokeStyle = OUT; c.lineWidth = 1; circ(c, 0, -2, 6.6); c.stroke(); }
    else if (it.k === 'ess') { c.fillStyle = '#e8e0f8'; c.beginPath(); c.roundRect(-9, 4, 18, 5, 2); fs(c); c.globalAlpha = it.t < (it.wait | 0) ? 0.4 : 1; c.fillStyle = 'rgba(255,255,255,.35)'; circ(c, 0, -7, 11); fs(c); c.translate(0, -3); H.crest(c, it.ab, t, 6); c.fillStyle = '#ffe27a'; H.starPath(c, 0, -2, 5, 2.4, 5); fs(c); }
    else ok = false;
    c.restore(); return ok;
  }
  function proj(c, q, t, H) { // origin = the middle
    if (q.k === 'wave') { const f = Math.sign(q.vx); for (let i = 3; i >= 0; i--) { c.fillStyle = ['#fff', 'rgba(140,220,255,.8)', 'rgba(80,160,255,.6)', 'rgba(80,130,255,.35)'][i]; circ(c, -f * i * 6, 0, 5 + (3 - i) * 1.5 + Math.sin(t * 0.7 + i)); c.fill(); } return true; }
    if (q.k === 'dragon') { const f = Math.sign(q.vx); c.scale(f, 1); for (let i = 9; i > 0; i--) { const y = Math.sin(t * 0.3 - i * 0.7) * 9; c.fillStyle = i % 2 ? '#ff6a2a' : '#ffb03a'; c.strokeStyle = '#a83018'; c.lineWidth = 1.4; circ(c, 8 - i * 11, y, 15 - i * 1.2); fs(c); c.fillStyle = '#ffe27a'; pl(c, [[4 - i * 11, y - 12 + i], [9 - i * 11, y - 21 + i], [13 - i * 11, y - 12 + i]]); c.fill(); } c.fillStyle = '#ff7a2a'; c.strokeStyle = '#a83018'; c.lineWidth = 2; c.beginPath(); c.ellipse(12, 0, 20, 16, 0, 0, TAU); fs(c); c.beginPath(); c.moveTo(18, -6); c.lineTo(40, -6 - Math.sin(t * 0.4) * 2); c.lineTo(28, 3); c.lineTo(38, 9 + Math.sin(t * 0.4) * 2); c.lineTo(16, 12); c.closePath(); fs(c); c.fillStyle = '#ffe27a'; pl(c, [[2, -14], [-8, -28], [10, -16]]); fs(c); c.fillStyle = '#fff'; circ(c, 14, -5, 4.4); fs(c); c.fillStyle = '#2a1c2a'; circ(c, 15.6, -4.6, 2); c.fill(); return true; }
    return false;
  }

  // ---------------- one-screen games ----------------
  const fit = (w, h) => { const s = Math.min(h / 208, w / 280); return { s, vw: w / s, vh: h / s }; };
  const say = (c, tx, x, y, z, col) => { c.font = '800 ' + z + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, z * 0.22); c.strokeStyle = 'rgba(50,25,60,.85)'; c.strokeText(tx, x, y); c.fillStyle = col || '#fff'; c.fillText(tx, x, y); };
  const hero = (H, c, x, y, s, o) => { c.save(); c.translate(x, y); c.scale(s, s); H.drawHeroBody(c, Object.assign({ face: 1, on: true, vx: 0, inh: 0, stun: 0, zap: 0, slash: 0, flash: 0, stone: 0 }, o), o.t || 0, { id: o.id | 0 }); c.restore(); };
  const back = (H, c, dpr, w, h, F, th) => { c.setTransform(dpr, 0, 0, dpr, 0, 0); H.SC.skyLayer(c, H.THEMES[th], th, w, h, 0, 0); c.scale(F.s, F.s); c.translate(0, F.vh - 208); H.SC.backdrop(c, H.THEMES[th], th, 60, 0, F.vw, 208, F.s * dpr); for (let x = 0; x < F.vw; x += 16) for (let y = 0; y < 3; y++) H.SC.ground(c, H.THEMES[th], th, x, 168 + y * 16, y ? 0 : 1, y * 2, (x / 16 * 7 + y * 3) % 4, F.s * dpr); };

  // the big jump at a goal: stop the marker in the middle; seven floors
  function goal() { const m = { k: 'goal', t: 0, pw: 0, st: 0, fl: 0, at: 0, press() { if (this.st === 0 && this.t > 12) { this.st = 1; this.at = this.t; this.fl = floorOf(this.v()); } }, v() { return 1 - Math.abs(((this.t * 0.028) % 2) - 1); }, step() { this.t++; if (this.st === 0 && this.t > 170) this.press(); return this.st === 1 && this.t - this.at > 66; } }; return m; }
  const floorOf = v => v > 0.94 ? 7 : v > 0.84 ? 6 : v > 0.7 ? 5 : v > 0.54 ? 4 : v > 0.36 ? 3 : v > 0.18 ? 2 : 1;
  const PRIZE = [0, 2, 4, 7, 10, 15, 22, 40];
  function drawGoal(H, c, w, h, dpr, m, T) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = 'rgba(28,16,52,' + Math.min(0.62, m.t * 0.05) + ')'; c.fillRect(0, 0, w, h); const F = fit(w, h); c.scale(F.s, F.s); const X = F.vw / 2, B = F.vh - 24, top = 34, st = (B - top - 14) / 7;
    for (let i = 7; i >= 1; i--) { const y = B - i * st, s = i & 1 ? -1 : 1; c.fillStyle = 'hsl(' + (200 + i * 22) + ',75%,' + (i === 7 ? 70 : 58) + '%)'; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.roundRect(X + s * 26 - 20, y, 40, 6, 3); fs(c); say(c, String(i), X + s * 58, y + 2, 10, i === 7 ? '#ffe27a' : '#fff'); H.starPath(c, X + s * 26, y - 7, i === 7 ? 6.5 : 4, i === 7 ? 3 : 2, 5); c.fillStyle = '#ffe27a'; c.fill(); }
    const q = m.st ? Math.min(1, (m.t - m.at) / 34) : 0, s = m.fl & 1 ? -1 : 1, e = 1 - (1 - q) * (1 - q), y = m.st ? B - 8 - e * (m.fl * st + (q < 1 ? 10 * Math.sin(q * 3.14) : 0)) : B - 8 + m.v() * 2.5, x = m.st ? X + s * 26 * e : X;
    c.fillStyle = '#ff7ab8'; c.strokeStyle = OUT; c.beginPath(); c.roundRect(X - 14, B - 1 + (m.st ? 0 : m.v() * 3), 28, 5, 2.5); fs(c); hero(H, c, x, y - 1, 1, { t: m.t, on: q === 0 || q === 1, puff: 0 });
    if (!m.st) { const gx = X - 60, v = ((m.t * 0.028) % 2) / 2; c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.roundRect(gx, B + 8, 120, 9, 4.5); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(X - 9.6, B + 8, 19.2, 9, 3); c.fill(); c.fillStyle = '#ff5f82'; c.beginPath(); c.roundRect(X - 3.6, B + 8, 7.2, 9, 2); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = OUT; circ(c, gx + v * 120, B + 12.5, 5.4); fs(c); say(c, T('まんなかで ボタン！', 'Press in the middle!'), X, 18, 11); }
    else if (q === 1) say(c, m.fl === 7 ? T('ばっちり！ ★＋', 'Perfect! ★+') + PRIZE[7] : m.fl + T('かい ★＋', 'F  ★+') + PRIZE[m.fl], X, 18, 13, '#ffe27a');
  }

  // みきり: five rivals, press at the flash. One slip is forgiven.
  const RIVAL = [{ k: 'mogu', f: 44, n: ['もぐ', 'Mogu'] }, { k: 'ponchi', f: 31, n: ['ぽんち', 'Ponchi'] }, { k: 'kiriri', f: 23, n: ['きりり', 'Kiriri'] }, { k: 'obake', f: 17, n: ['おばけ', 'Obake'] }, { k: 'oni', f: 12, n: ['どんどこ', 'Dondoko'] }];
  function flash(rnd) {
    const m = { k: 'flash', i: 0, t: 0, st: 'wait', go: 0, miss: 0, sum: 0, best: 999, fr: 0, over: false, won: 0 };
    const arm = () => { m.t = 0; m.st = 'wait'; m.go = 96 + Math.floor(rnd() * 170); m.fr = 0; }; arm();
    m.press = () => { if (m.st === 'wait' && m.t > 40) { m.st = 'foul'; m.t = 0; } else if (m.st === 'go') { m.fr = m.t; m.st = m.t < RIVAL[m.i].f ? 'win' : 'lose'; if (m.st === 'win') { m.sum += m.fr; m.best = Math.min(m.best, m.fr); m.won++; } m.t = 0; } };
    m.step = () => { m.t++; if (m.st === 'wait' && m.t >= m.go) { m.st = 'go'; m.t = 0; return 'go'; } if (m.st === 'go' && m.t >= RIVAL[m.i].f) { m.st = 'lose'; m.fr = 0; m.t = 0; return 'lose'; } if (m.st === 'win' && m.t > 90) { m.i++; if (m.i >= 5) { m.over = true; return 'over'; } arm(); } if ((m.st === 'foul' || m.st === 'lose') && m.t > 90) { if (++m.miss > 1) { m.over = true; return 'over'; } arm(); } return null; };
    return m;
  }
  function drawFlash(H, c, w, h, dpr, m, T) {
    const F = fit(w, h), th = ['meadow', 'ice', 'castle', 'mansion', 'garden'][Math.min(4, m.i)], R = RIVAL[Math.min(4, m.i)]; back(H, c, dpr, w, h, F, th); const X = F.vw / 2, near = Math.min(X - 34, 74), done = m.st === 'win' || m.st === 'lose', d = done ? Math.min(1, m.t / 5) : 0, y = 156;
    if (m.st !== 'go' && !done) { c.fillStyle = 'rgba(20,12,40,.28)'; c.fillRect(0, -400, F.vw, 700); }
    hero(H, c, X - near + d * near * (m.st === 'win' ? 1.7 : 0.3), y - 2, 2.1, { t: m.st === 'wait' ? 0 : 30, ab: 'blade', slash: m.st === 'win' && m.t < 14 ? 14 - m.t : 0, stun: m.st === 'lose' || m.st === 'foul' ? 1 : 0 });
    c.save(); c.translate(X + near - d * near * (m.st === 'lose' ? 1.7 : 0.3), y - 1); const big = R.k === 'oni' ? 1.35 : 2.1; c.scale(big, big); if (m.st === 'win' && m.t > 12) c.rotate(Math.min(1.5, (m.t - 12) * 0.15)); H.drawEnemy(c, { k: R.k, x: -6, y: -6, w: 12, h: 12, dir: -1, on: true, s: 0, n: 0, hp: 9, max: 9, fr: 0, hit: 0, ph: 0, vx: 0 }, H.THEMES[th], 0, null); c.restore();
    if (done && m.t < 10) { c.fillStyle = 'rgba(255,255,255,' + (1 - m.t / 10) + ')'; c.fillRect(0, -400, F.vw, 700); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(X - 120, y - 40); c.lineTo(X + 120, y + 10); c.stroke(); }
    if (m.st === 'go') { c.fillStyle = '#ff3f5a'; c.strokeStyle = '#fff'; c.lineWidth = 4; H.starPath(c, X, 74, 46, 27, 12); fs(c); say(c, '!', X, 76, 52); }
    say(c, (m.i + 1 > 5 ? 5 : m.i + 1) + ' / 5　' + T(R.n[0], R.n[1]), X, 20, 11); if (m.miss) say(c, '×', X + 62, 20, 13, '#ff8fa0');
    const ms = f => Math.round(f * 1000 / 60) + ' ms';
    if (m.st === 'wait') say(c, m.t < 60 ? T('かまえて…', 'Ready…') : T('まだだよ…', 'Wait for it…'), X, 48, 12); else if (m.st === 'win' && m.t > 12) say(c, T('おみごと！ ', 'Splendid! ') + ms(m.fr), X, 70, 17, '#ffe27a'); else if (m.st === 'lose' && m.t > 12) say(c, T('おそい！', 'Too slow!'), X, 70, 17, '#ff9fb0'); else if (m.st === 'foul') say(c, T('おてつき！', 'Too soon!'), X, 70, 17, '#ff9fb0');
  }

  // かわらわり: power, aim, and the moment of the blow
  function chop() {
    const m = { k: 'chop', i: 0, t: 0, v: [0, 0, 0], st: 'gauge', over: false, pct: 0 };
    m.val = () => m.i === 0 ? 1 - Math.abs(((m.t * 0.036) % 2) - 1) : m.i === 1 ? 1 - Math.abs(Math.sin(m.t * 0.062)) : Math.max(0, 1 - Math.abs(m.t % 74 - 58) / 30);
    m.press = () => { if (m.st !== 'gauge' || m.t < 8) return; m.v[m.i] = Math.round(m.val() * 1000) / 1000; m.i++; m.t = 0; if (m.i === 3) { m.st = 'hit'; const a = m.v[0] * 0.4 + m.v[1] * 0.3 + m.v[2] * 0.3; m.pct = Math.round(200 * Math.pow(a, 1.6)); } };
    m.step = () => { m.t++; if (m.st === 'gauge' && m.t > 600) m.press(); if (m.st === 'hit' && m.t === 30) return 'boom'; if (m.st === 'hit' && m.t > 200) { m.over = true; return 'over'; } return null; };
    return m;
  }
  function drawChop(H, c, w, h, dpr, m, T) {
    const F = fit(w, h); back(H, c, dpr, w, h, F, 'sky'); const X = F.vw / 2, G = 168, hit = m.st === 'hit', q = hit ? Math.max(0, Math.min(1, (m.t - 30) / 40)) : 0, n = 12, broken = Math.round(q * Math.min(1, m.pct / 200) * n), sh = hit && m.t > 30 && m.t < 60 ? Math.sin(m.t * 2) * 3 : 0; c.translate(sh, 0);
    c.fillStyle = '#8a6a5a'; c.strokeStyle = OUT; c.lineWidth = 1.4; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(X + s * 44 - 9, G - 16, 18, 16, 3); fs(c); }
    for (let i = 0; i < n; i++) { const y = G - 22 - (n - 1 - i) * 5.4, b = i < broken; c.fillStyle = i % 2 ? '#7f8fb8' : '#93a5cf'; if (b) { const d = Math.min(10, (broken - i) * 2); c.save(); c.translate(X - 26, y + d); c.rotate(0.2); c.beginPath(); c.roundRect(-25, 0, 48, 5, 1.5); fs(c); c.restore(); c.save(); c.translate(X + 26, y + d); c.rotate(-0.2); c.beginPath(); c.roundRect(-23, 0, 48, 5, 1.5); fs(c); c.restore(); } else { c.beginPath(); c.roundRect(X - 50, y, 100, 5, 1.5); fs(c); } }
    const jump = hit ? (m.t < 24 ? Math.sin(m.t / 24 * 1.57) * 46 : m.t < 30 ? 46 - (m.t - 24) * 7.6 : 0) : 0; hero(H, c, X, G - 22 - n * 5.4 - 12 - jump + (hit && m.t > 30 ? broken * 2 : 0), 1.7, { t: m.t, ab: 'fist', on: !hit || m.t > 30, vx: 0 });
    if (hit && m.t > 29 && m.t < 50) { c.fillStyle = 'rgba(255,240,170,' + (1 - (m.t - 30) / 20) + ')'; H.starPath(c, X, G - 84, 30 + (m.t - 30) * 4, 16 + (m.t - 30) * 2, 11); c.fill(); }
    if (!hit) {
      const v = m.val(), y = 40; say(c, [T('ちからを ためて！', 'Build power!'), T('ねらいを しぼって！', 'Focus your aim!'), T('かさなる しゅんかん！', 'The moment they meet!')][m.i] + '　' + (m.i + 1) + '/3', X, 18, 12);
      if (m.i === 0) { c.fillStyle = 'rgba(40,24,60,.6)'; c.beginPath(); c.roundRect(X - 72, y - 7, 144, 14, 7); c.fill(); const g = c.createLinearGradient(X - 70, 0, X + 70, 0); g.addColorStop(0, '#6fd08a'); g.addColorStop(0.6, '#ffd23f'); g.addColorStop(1, '#ff4f5a'); c.fillStyle = g; c.beginPath(); c.roundRect(X - 70, y - 5, Math.max(6, 140 * v), 10, 5); c.fill(); }
      else if (m.i === 1) { const x = X + Math.sin(m.t * 0.062) * 62; c.strokeStyle = '#fff'; c.lineWidth = 2.4; circ(c, X, y, 11); c.stroke(); c.fillStyle = '#ff4f5a'; circ(c, X, y, 3); c.fill(); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 13, y); c.lineTo(x + 13, y); c.moveTo(x, y - 13); c.lineTo(x, y + 13); c.stroke(); }
      else { const k = m.t % 74, r = 11 + Math.max(0, 58 - k) * 0.62; c.fillStyle = 'rgba(255,79,90,.85)'; circ(c, X, y, 11); c.fill(); c.strokeStyle = '#ffe27a'; c.lineWidth = 3; circ(c, X, y, k > 58 ? Math.max(2, 11 - (k - 58) * 0.6) : r); c.stroke(); }
    } else if (m.t > 74) { say(c, T('いりょく ', 'Power ') + m.pct, X, 34, 20, m.pct >= 180 ? '#ffe27a' : '#fff'); say(c, m.pct >= 190 ? T('でんせつの いちげき！', 'A legendary blow!') : m.pct >= 140 ? T('すごい！', 'Amazing!') : m.pct >= 80 ? T('いいかんじ！', 'Nice!') : T('まだまだ のびる！', 'You can do more!'), X, 54, 11); }
  }
  const M = { COL, HUE, crest, moveArt, heroUnder, heroSwap, heroOver, enemy, aura, item, proj, goal, flash, chop, PRIZE, RIVAL, floorOf, draw(H, c, w, h, dpr, m, T) { (m.k === 'goal' ? drawGoal : m.k === 'flash' ? drawFlash : drawChop)(H, c, w, h, dpr, m, T); } };
  if (typeof module === 'object' && module && module.exports) module.exports = M;
  root.PuffMoreArt = M;
})(typeof window !== 'undefined' ? window : globalThis);
