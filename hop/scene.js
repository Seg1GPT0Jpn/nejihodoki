// ぴょんぴょん冒険: the scenery. Everything is sewn: quilted sky, patterned felt hills with a running stitch, yarn trees, cotton clouds on threads,
// and (when the world is turned over) the back of the same cloth: plain weave, knots and loose threads in other colours.
// Each layer is drawn once into its own canvas and then only slid sideways, so a frame costs a handful of drawImage calls.
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, W = 480, H = 208, sin = Math.sin;
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // per theme: sky top/bottom, sun, cloud, the colours of the three layers (cloth, pattern), accents. back = the same for the reverse side
  const P = {
    meadow: { sky: ['#8fd2f7', '#fdf6e0'], sun: '#ffd86b', cloud: '#ffffff', far: ['#bfe3c0', '#aad6b1'], mid: ['#8ccf8c', '#a6dca0'], near: ['#5fb16a', '#79c37c'], acc: ['#f58ba4', '#ffd05e', '#8fb8f0', '#f7f1e0'], line: '#fffbe8', ink: '#4b6a4a',
      back: { sky: ['#5b5f97', '#c9a9c6'], sun: '#f3c3d2', cloud: '#e5dcf2', far: ['#8d86b8', '#a097c6'], mid: ['#6f6da6', '#8480b6'], near: ['#50538c', '#666a9f'], acc: ['#f2a3b8', '#ffd98a', '#a9d3e8', '#efe3f5'], line: '#ffe6c9', ink: '#34365f' } },
    factory: { sky: ['#a9c3d6', '#f6e7cd'], sun: '#f7c873', cloud: '#fbf6ea', far: ['#cdbfae', '#c0b09d'], mid: ['#a8a4a6', '#b9b4b2'], near: ['#7e8797', '#929aa8'], acc: ['#e58a5b', '#f0b94a', '#6fa7b5', '#eadfca'], line: '#fff1cf', ink: '#4a4f5c',
      back: { sky: ['#4a3a4f', '#d08a63'], sun: '#ffb56b', cloud: '#e7c3a6', far: ['#8a5a58', '#9b6a63'], mid: ['#6d4650', '#80565c'], near: ['#4c3341', '#614453'], acc: ['#ffb35c', '#ffd98a', '#8fc7c2', '#f3d6bd'], line: '#ffd9a0', ink: '#2e1f2b' } },
    bath: { sky: ['#8fdcee', '#fdf3f5'], sun: '#ffe08a', cloud: '#ffffff', far: ['#c4ecf0', '#aee1e8'], mid: ['#93d5e2', '#abe0ea'], near: ['#6bbfd2', '#86cfde'], acc: ['#ffb3c7', '#ffd564', '#f58f7c', '#ffffff'], line: '#ffffff', ink: '#3f7488',
      back: { sky: ['#20507a', '#7fc4c4'], sun: '#d8f2c9', cloud: '#cfeff0', far: ['#4a93a8', '#5ba4b5'], mid: ['#35799a', '#458aa8'], near: ['#235a80', '#306b90'], acc: ['#ffb9a8', '#ffe28a', '#b9f0d8', '#e6fbf6'], line: '#dffaf0', ink: '#153a5a' } },
    snow: { sky: ['#a9c6ef', '#fbf4fb'], sun: '#fff0c4', cloud: '#ffffff', far: ['#dbe6f8', '#cbdaf2'], mid: ['#bccfec', '#cbdaf2'], near: ['#9cb5de', '#b0c5e8'], acc: ['#e86f7c', '#7fb39a', '#f3d27a', '#ffffff'], line: '#ffffff', ink: '#5570a3',
      back: { sky: ['#3a2f5e', '#e59aa0'], sun: '#ffd6a8', cloud: '#f3cfd8', far: ['#a478a0', '#b589ad'], mid: ['#7f5c8e', '#906c9d'], near: ['#5b4676', '#6d5788'], acc: ['#ffd28a', '#9ad6c4', '#ffb0b0', '#fbe6ee'], line: '#ffe3e0', ink: '#352750' } },
    night: { sky: ['#1c1f4d', '#5b4d92'], sun: '#ffe9a8', cloud: '#5f5da8', far: ['#393877', '#444388'], mid: ['#2f2e68', '#3b3a7a'], near: ['#232352', '#2e2e64'], acc: ['#f28a9b', '#ffd46b', '#7fb6e6', '#cfc8ff'], line: '#b9b2f0', ink: '#12123a',
      back: { sky: ['#0f3b46', '#4fa08e'], sun: '#e6ffcf', cloud: '#5fae9f', far: ['#256a6c', '#307879'], mid: ['#1d565c', '#286669'], near: ['#143f49', '#1d4f58'], acc: ['#ffc06b', '#f7f08a', '#9fe6ff', '#d8ffe9'], line: '#bff5d8', ink: '#08262d' } },
    atelier: { sky: ['#ffd29a', '#fff6e2'], sun: '#ff9f6b', cloud: '#fffaf0', far: ['#f2c79c', '#e9b98a'], mid: ['#dfa078', '#e8b08a'], near: ['#b9705a', '#c98370'], acc: ['#d9604c', '#5fa39a', '#f0b93f', '#fff3dc'], line: '#fff3d6', ink: '#6b3a2a',
      back: { sky: ['#2f4858', '#a9c39a'], sun: '#ffe6a0', cloud: '#dbe6cf', far: ['#6f9486', '#7fa394'], mid: ['#527a74', '#628a83'], near: ['#38585c', '#47696b'], acc: ['#ff9d7a', '#ffd98a', '#c0e3d8', '#f2f5e2'], line: '#f7f3cf', ink: '#203a42' } },
  };
  const pal = (theme, back) => { const p = P[theme] || P.meadow; return back ? p.back : p; };

  // ---- sewing kit
  function dash(c, path, col, w, d) { c.save(); c.strokeStyle = col; c.lineWidth = w || 0.9; c.lineCap = 'round'; c.setLineDash(d || [3, 2.6]); c.beginPath(); path(); c.stroke(); c.restore(); }
  function ell(c, x, y, a, b, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b === undefined ? a : b, 0, 0, TAU); c.fill(); }
  function weave(c, x, y, w, h, kind, col, al) { // the pattern printed on a cloth (or, on the back, the bare threads)
    c.save(); c.globalAlpha = al; c.fillStyle = col; c.strokeStyle = col;
    if (kind === 'dots') for (let j = 0; j * 9 < h; j++) for (let i = 0; i * 12 < w + 6; i++) { c.beginPath(); c.arc(x + i * 12 + (j % 2) * 6, y + j * 9, 1.5, 0, TAU); c.fill(); }
    else if (kind === 'gingham') { for (let i = 0; i * 12 < w; i++) c.fillRect(x + i * 12, y, 6, h); for (let j = 0; j * 12 < h; j++) c.fillRect(x, y + j * 12, w, 6); }
    else if (kind === 'stripe') { c.lineWidth = 3; c.beginPath(); for (let i = -h; i < w; i += 12) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); } c.stroke(); }
    else if (kind === 'knit') { c.lineWidth = 1.3; c.beginPath(); for (let j = 0; j * 5 < h; j++) for (let i = 0; i * 6 < w; i++) { const a = x + i * 6, b = y + j * 5; c.moveTo(a, b); c.lineTo(a + 3, b + 3.4); c.lineTo(a + 6, b); } c.stroke(); }
    else { c.lineWidth = 0.7; c.beginPath(); for (let j = 0; j * 4 < h; j++) for (let i = 0; i * 8 < w; i++) { const a = x + i * 8 + (j % 2) * 4, b = y + j * 4; c.moveTo(a, b); c.lineTo(a + 4, b); } c.stroke(); }
    c.restore();
  }
  // a hill of cloth from a seamless wave; returns its height function
  function hill(c, base, waves, cols, kind, line, back) {
    const f = x => { let y = base; for (const [n, a, p] of waves) y -= sin(x / W * TAU * n + p) * a; return y; };
    c.save(); c.beginPath(); c.rect(0, 0, W, H + 4); c.clip(); c.beginPath(); c.moveTo(-10, H + 4); for (let x = -10; x <= W + 10; x += 4) c.lineTo(x, f(x)); c.lineTo(W + 10, H + 4); c.closePath(); c.fillStyle = cols[0]; c.fill(); c.clip();
    weave(c, 0, 0, W, H, back ? 'bare' : kind, cols[1], back ? 0.8 : 0.75);
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 5; c.beginPath(); for (let x = -10; x <= W + 10; x += 4) c.lineTo(x, f(x) + 1); c.stroke();
    const g = c.createLinearGradient(0, base - 30, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,20,50,.13)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.restore();
    dash(c, () => { for (let x = 0; x <= W; x += 4) c.lineTo(x, f(x) + 6); }, line, 1.1, back ? [1.5, 5] : [4, 3]);
    if (back) for (let i = 0; i < 9; i++) thread(c, (i + 0.3 + hash(i, 3) * 0.5) * W / 9, f((i + 0.3 + hash(i, 3) * 0.5) * W / 9) + 7, line, i);
    return f;
  }
  function thread(c, x, y, col, k) { // a knot with a loose end
    c.save(); c.strokeStyle = col; c.lineWidth = 0.9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 6, y + 3, x - 5, y + 9, x + 4 + hash(k, 5) * 6, y + 13 + hash(k, 6) * 8); c.stroke(); ell(c, x, y, 1.7, 1.5, col); c.restore();
  }
  function button(c, x, y, r, col, ink, n) {
    ell(c, x, y + r * 0.1, r * 1.03, r * 1.03, 'rgba(30,30,60,.16)'); ell(c, x, y, r, r, col); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = r * 0.1; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(60,40,40,.18)'; c.lineWidth = r * 0.06; c.beginPath(); c.arc(x, y, r * 0.7, 0, TAU); c.stroke();
    for (let i = 0; i < (n || 4); i++) { const a = (i + 0.5) / (n || 4) * TAU; ell(c, x + Math.cos(a) * r * 0.26, y + Math.sin(a) * r * 0.26, r * 0.1, r * 0.1, ink); }
  }
  function yarn(c, x, y, r, col, line) { // a pompom: soft rays over a ball
    ell(c, x, y, r, r, col); c.save(); c.strokeStyle = line; c.globalAlpha = 0.38; c.lineWidth = Math.max(0.7, r * 0.09); c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; c.moveTo(x + Math.cos(a) * r * 0.25, y + Math.sin(a) * r * 0.25); c.lineTo(x + Math.cos(a + 0.35) * r * 0.86, y + Math.sin(a + 0.35) * r * 0.86); } c.stroke(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.38, r * 0.42, r * 0.28, -0.6, 0, TAU); c.fill();
  }
  function box(c, x, y, w, h, col, line, r) { c.fillStyle = col; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r === undefined ? 2.5 : r); else c.rect(x, y, w, h); c.fill(); if (line) dash(c, () => c.rect(x + 2, y + 2, w - 4, h - 4), line, 0.8); }
  function spool(c, x, y, w, h, col, wood) { box(c, x - w / 2 - 2, y - h, w + 4, 4, wood, null, 1.5); box(c, x - w / 2 - 2, y - 4, w + 4, 4, wood, null, 1.5); c.fillStyle = col; c.fillRect(x - w / 2, y - h + 4, w, h - 8); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); for (let j = y - h + 6; j < y - 5; j += 3) { c.moveTo(x - w / 2, j); c.lineTo(x + w / 2, j + 1.2); } c.stroke(); }
  function tree(c, x, y, s, col, p) { c.fillStyle = p.ink; c.globalAlpha = 0.75; c.fillRect(x - 1.3 * s, y - 15 * s, 2.6 * s, 17 * s); c.globalAlpha = 1; yarn(c, x, y - 22 * s, 11 * s, col, p.line); }
  function pine(c, x, y, s, col, p, lace) { for (let k = 0; k < 3; k++) { const w = (15 - k * 3.6) * s, yy = y - k * 10 * s; c.fillStyle = col; c.beginPath(); c.moveTo(x - w, yy); c.quadraticCurveTo(x, yy + 4 * s, x + w, yy); c.lineTo(x, yy - 17 * s); c.closePath(); c.fill(); dash(c, () => { c.moveTo(x - w * 0.8, yy - 2 * s); c.quadraticCurveTo(x, yy + 2 * s, x + w * 0.8, yy - 2 * s); }, lace, 1.2, [1.5, 2.2]); } yarn(c, x, y - 38 * s, 2.6 * s, p.acc[2], p.line); }
  function gear(c, x, y, r, col, hub) { c.save(); c.translate(x, y); c.fillStyle = col; for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(-r * 0.17, -r * 0.82); c.lineTo(-r * 0.11, -r * 1.14); c.lineTo(r * 0.11, -r * 1.14); c.lineTo(r * 0.17, -r * 0.82); c.fill(); } c.restore(); ell(c, x, y, r * 0.92, r * 0.92, col); dash(c, () => c.arc(x, y, r * 0.74, 0, TAU), hub, 1); ell(c, x, y, r * 0.3, r * 0.3, hub); }
  function flower(c, x, y, r, col, mid, stem) { c.strokeStyle = stem; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y + 8, x, y + 18); c.stroke(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ell(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, r * 0.72, col); } button(c, x, y, r * 0.62, mid, stem, 2); }
  function windowLit(c, x, y, w, h, col, ink) { box(c, x, y, w, h, col, null, 1.5); c.strokeStyle = ink; c.lineWidth = 1; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke(); }

  // ---- layers: [far, mid, near] for every theme
  const DRAW = {
    meadow: [
      (c, p, b) => { const f = hill(c, 128, [[2, 13, 0], [3, 7, 1]], p.far, 'gingham', p.line, b); for (const [x, s] of [[70, 1], [215, 1.25], [372, 0.9]]) { const y = f(x) + 4; spool(c, x, y, 20 * s, 34 * s, p.acc[x === 215 ? 0 : 2], p.acc[3]); c.fillStyle = p.acc[1]; c.beginPath(); c.moveTo(x - 17 * s, y - 33 * s); c.lineTo(x, y - 52 * s); c.lineTo(x + 17 * s, y - 33 * s); c.fill(); dash(c, () => { c.moveTo(x - 12 * s, y - 35.5 * s); c.lineTo(x + 12 * s, y - 35.5 * s); }, p.line, 1); } },
      (c, p, b) => { const f = hill(c, 150, [[3, 9, 2], [2, 6, 0.5]], p.mid, 'dots', p.line, b); for (const [x, s, k] of [[26, 1.1, 0], [58, 0.8, 1], [168, 1.25, 0], [262, 0.85, 2], [292, 1.15, 0], [430, 1, 1]]) tree(c, x, f(x) + 3, s, k ? p.acc[k - 1] : p.near[1], p); },
      (c, p, b) => { const f = hill(c, 180, [[4, 5, 0], [7, 2.5, 1]], p.near, 'stripe', p.line, b); for (let i = 0; i < 8; i++) { const x = 22 + i * 59 + hash(i, 1) * 20; if (i % 3 === 1) yarn(c, x, f(x) + 1, 9 + hash(i, 2) * 4, p.near[1], p.line); else flower(c, x, f(x) - 11, 3.6, p.acc[i % 2 ? 0 : 3], p.acc[1], p.ink); } }],
    factory: [
      (c, p, b) => { for (const [x, y, r] of [[50, 92, 30], [118, 118, 20], [250, 82, 36], [330, 122, 22], [420, 96, 27]]) gear(c, x, y, r, p.far[0], p.far[1]); hill(c, 150, [[2, 4, 0]], p.far, 'stripe', p.line, b); for (const x of [180, 384]) { spool(c, x, 152, 20, 72, p.acc[0], p.acc[3]); for (let i = 0; i < 4; i++) yarn(c, x + 4 + i * 8, 74 - i * 9, 6 + i * 2.2, p.cloud, p.far[1]); } },
      (c, p, b) => { const y0 = 150; hill(c, 158, [[3, 3, 1]], p.mid, 'gingham', p.line, b); for (const [x, w, h] of [[16, 64, 40], [96, 42, 58], [232, 78, 44], [326, 46, 64], [392, 58, 38]]) { box(c, x, y0 - h, w, h + 12, p.mid[1], p.line); for (let i = 0; i < Math.floor(w / 18); i++) windowLit(c, x + 7 + i * 18, y0 - h + 12, 10, 10, p.acc[1], p.ink); c.fillStyle = p.acc[0]; c.beginPath(); for (let i = 0; i < w / 14; i++) { c.moveTo(x + i * 14, y0 - h + 1); c.lineTo(x + i * 14, y0 - h - 10); c.lineTo(x + Math.min(w, i * 14 + 14), y0 - h + 1); } c.fill(); } },
      (c, p, b) => { hill(c, 184, [[2, 2, 0]], p.near, 'bare', p.line, b); c.strokeStyle = p.near[1]; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 176); c.lineTo(110, 176); c.quadraticCurveTo(122, 176, 122, 188); c.moveTo(250, 200); c.lineTo(250, 180); c.quadraticCurveTo(250, 170, 262, 170); c.lineTo(390, 170); c.quadraticCurveTo(400, 170, 400, 200); c.stroke(); for (const [x, y] of [[40, 176], [90, 176], [290, 170], [340, 170]]) box(c, x - 3, y - 7, 6, 14, p.acc[1], null, 2); for (const x of [180, 440]) gear(c, x, 184, 17, p.near[1], p.acc[1]); }],
    bath: [
      (c, p, b) => { c.save(); c.globalAlpha = 0.55; for (let j = 0; j < 7; j++) for (let i = 0; i < 20; i++) box(c, i * 24 + 1.5, 26 + j * 24, 21, 21, (i + j) % 5 === 0 ? p.acc[(i * 3 + j) % 3] : p.far[(i + j) % 2], null, 3); c.restore(); hill(c, 146, [[3, 5, 0]], p.far, 'dots', p.line, b); },
      (c, p, b) => { c.strokeStyle = p.ink; c.lineWidth = 1; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(0, 74); c.quadraticCurveTo(120, 94, 240, 74); c.quadraticCurveTo(360, 94, 480, 74); c.stroke(); c.globalAlpha = 1; for (const [x, w, h, k] of [[60, 34, 44, 0], [104, 26, 30, 1], [292, 38, 48, 2], [350, 24, 34, 3], [398, 30, 40, 0]]) { const y = 74 + 40 * ((x % 240) / 240) * (1 - (x % 240) / 240) * 1; box(c, x, y, w, h, p.acc[k], k === 3 ? p.far[1] : p.line); weave(c, x + 3, y + h - 12, w - 8, 9, 'stripe', p.line, 0.4); } const f = hill(c, 158, [[4, 7, 1]], p.mid, 'stripe', p.line, b); for (const [x, s] of [[30, 1], [200, 1.3], [330, 1], [450, 1.15]]) { yarn(c, x, f(x) - 3, 11 * s, p.acc[1], p.line); yarn(c, x + 9 * s, f(x) - 15 * s, 7 * s, p.acc[1], p.line); c.fillStyle = p.acc[2]; c.beginPath(); c.moveTo(x + 15 * s, f(x) - 17 * s); c.lineTo(x + 22 * s, f(x) - 14 * s); c.lineTo(x + 15 * s, f(x) - 12 * s); c.fill(); ell(c, x + 11 * s, f(x) - 17 * s, 1.3 * s, 1.5 * s, p.ink); } },
      (c, p, b) => { const f = hill(c, 182, [[5, 5, 0]], p.near, 'dots', p.line, b); for (let i = 0; i < 16; i++) { const x = i * 30 + hash(i, 1) * 16; ell(c, x, f(x) + 1, 8 + hash(i, 2) * 5, 6 + hash(i, 3) * 3, p.cloud); } for (let i = 0; i < 9; i++) { const x = hash(i, 5) * W, y = 120 + hash(i, 6) * 55, r = 3 + hash(i, 7) * 6; c.strokeStyle = p.cloud; c.lineWidth = 1; c.globalAlpha = 0.8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.65, 3.4, 4.4); c.stroke(); c.globalAlpha = 1; } }],
    snow: [
      (c, p, b) => { for (const [x, w, h] of [[-20, 90, 74], [110, 110, 96], [250, 90, 70], [360, 120, 104], [460, 90, 74]]) { c.fillStyle = p.far[1]; c.beginPath(); c.moveTo(x - w * 0.7, 170); c.lineTo(x + 8, 170 - h); c.quadraticCurveTo(x + 14, 166 - h, x + 20, 170 - h); c.lineTo(x + w * 0.9, 170); c.fill(); c.fillStyle = p.cloud; c.beginPath(); c.moveTo(x + 14 - w * 0.24, 170 - h * 0.66); c.lineTo(x + 8, 170 - h); c.quadraticCurveTo(x + 14, 166 - h, x + 20, 170 - h); c.lineTo(x + 14 + w * 0.26, 170 - h * 0.66); for (let i = 3; i >= -3; i--) c.quadraticCurveTo(x + 14 + (i - 0.5) * w * 0.075, 170 - h * 0.52, x + 14 + (i - 1) * w * 0.07, 170 - h * 0.66); c.fill(); } hill(c, 146, [[2, 6, 0]], p.far, 'knit', p.line, b); },
      (c, p, b) => { const f = hill(c, 158, [[3, 8, 1]], p.mid, 'knit', p.line, b); for (const [x, s] of [[34, 1.1], [74, 0.8], [180, 1.3], [236, 0.8], [318, 1.05], [356, 0.75], [442, 1.15]]) pine(c, x, f(x) + 4, s, x % 4 ? p.near[0] : p.acc[1], p, p.cloud); },
      (c, p, b) => { const f = hill(c, 184, [[4, 5, 0]], ['#ffffff', p.far[0]].map((q, i) => (b ? p.near[i] : q)), 'dots', p.mid[0], b); for (const x of [96, 330]) { yarn(c, x, f(x) - 7, 12, p.cloud, p.mid[0]); yarn(c, x, f(x) - 25, 8, p.cloud, p.mid[0]); box(c, x - 8, f(x) - 20, 16, 4, p.acc[0], null, 2); box(c, x + 3, f(x) - 19, 4, 11, p.acc[0], p.line, 1); ell(c, x - 2.5, f(x) - 27, 1, 1.2, p.ink); ell(c, x + 2.5, f(x) - 27, 1, 1.2, p.ink); } }],
    night: [
      (c, p, b) => { hill(c, 134, [[2, 9, 0], [3, 5, 2]], p.far, 'gingham', p.line, b); for (const [x, w, h] of [[60, 58, 66], [300, 70, 80]]) { box(c, x, 150 - h, w, h, p.far[1], p.line); c.fillStyle = p.acc[0]; c.globalAlpha = 0.65; c.beginPath(); c.moveTo(x - 6, 151 - h); c.lineTo(x + w / 2, 126 - h); c.lineTo(x + w + 6, 151 - h); c.fill(); c.globalAlpha = 1; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) windowLit(c, x + 10 + i * (w / 2 - 3), 160 - h + j * 24, 13, 14, (i + j + (x & 1)) % 2 ? p.acc[1] : p.near[1], p.ink); } },
      (c, p, b) => { hill(c, 164, [[3, 4, 0]], p.mid, 'dots', p.line, b); for (const [x, y, s, k] of [[30, 164, 26, 0], [58, 164, 22, 2], [42, 139, 22, 1], [200, 166, 30, 2], [372, 166, 24, 1], [398, 166, 26, 0], [384, 142, 22, 3]]) { box(c, x - s / 2, y - s, s, s, p.mid[1], p.acc[k]); c.fillStyle = p.acc[k]; c.globalAlpha = 0.85; c.font = '900 ' + s * 0.6 + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(['あ', '★', '3', 'ぴ'][k], x, y - s / 2 + 1); c.globalAlpha = 1; } yarn(c, 280, 156, 13, p.mid[1], p.line); },
      (c, p, b) => { const f = hill(c, 186, [[2, 4, 0], [5, 2, 1]], p.near, 'stripe', p.line, b); for (const x of [120, 350]) { yarn(c, x, f(x) - 8, 14, p.near[1], p.line); yarn(c, x, f(x) - 27, 10, p.near[1], p.line); yarn(c, x - 8, f(x) - 36, 4.5, p.near[1], p.line); yarn(c, x + 8, f(x) - 36, 4.5, p.near[1], p.line); } }],
    atelier: [
      (c, p, b) => { for (const y of [86, 136]) { c.fillStyle = p.far[1]; c.fillRect(0, y, W, 6); for (let i = 0; i < 15; i++) { const x = 16 + i * 32, k = hash(i, y); if (k < 0.55) spool(c, x, y, 13 + k * 9, 24 + hash(i, 7) * 12, p.acc[i % 4], p.far[1]); else if (k < 0.8) yarn(c, x, y - 10, 10, p.acc[(i + 1) % 4], p.line); else box(c, x - 10, y - 22, 20, 22, p.acc[(i + 2) % 4], p.line); } } hill(c, 158, [[2, 4, 0]], p.far, 'stripe', p.line, b); },
      (c, p, b) => { hill(c, 164, [[2, 5, 1]], p.mid, 'gingham', p.line, b); c.save(); c.translate(70, 160); c.rotate(-0.16); box(c, 0, -14, 130, 15, p.acc[2], null, 2); c.strokeStyle = p.ink; c.lineWidth = 0.9; c.beginPath(); for (let i = 1; i < 22; i++) { c.moveTo(i * 6, -14); c.lineTo(i * 6, i % 5 ? -10 : -6); } c.stroke(); c.restore(); yarn(c, 270, 154, 21, p.acc[0], p.line); for (let i = 0; i < 6; i++) { const a = -2.5 + i * 0.38; c.strokeStyle = p.acc[3]; c.lineWidth = 1.2; c.beginPath(); c.moveTo(270 + Math.cos(a) * 17, 154 + Math.sin(a) * 17); c.lineTo(270 + Math.cos(a) * 33, 154 + Math.sin(a) * 33); c.stroke(); ell(c, 270 + Math.cos(a) * 33, 154 + Math.sin(a) * 33, 2.6, 2.6, p.acc[i % 3]); } c.save(); c.translate(396, 122); for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.32); c.fillStyle = p.acc[3]; c.beginPath(); c.moveTo(-3, 0); c.lineTo(0, -46); c.lineTo(3, 0); c.fill(); c.strokeStyle = p.acc[1]; c.lineWidth = 4.5; c.beginPath(); c.ellipse(-s * 4, 21, 7, 11, 0, 0, TAU); c.stroke(); c.restore(); } ell(c, 0, 0, 2.4, 2.4, p.ink); c.restore(); },
      (c, p, b) => { const f = hill(c, 184, [[3, 4, 0]], p.near, 'dots', p.line, b); for (let i = 0; i < 7; i++) { const x = 30 + i * 68, k = i % 3; if (k === 0) button(c, x, f(x) - 4, 11, p.acc[i % 4], p.ink, 4); else if (k === 1) spool(c, x, f(x) + 5, 17, 25, p.acc[(i + 1) % 4], p.near[1]); else yarn(c, x, f(x) - 2, 9, p.acc[2], p.line); } }],
  };

  // ---- cached pictures. Everything that does not move by itself is drawn once, at the exact size of the screen's pixels, so a frame only copies.
  const cache = new Map(); let cacheRes = 0;
  function mk(w, h) { const k = document.createElement('canvas'); k.width = Math.max(1, w); k.height = Math.max(1, h); return k; }
  function kept(key, make) { let k = cache.get(key); if (k) return k; if (cache.size > 15) cache.delete(cache.keys().next().value); k = make(); cache.set(key, k); return k; }
  const TOP = { meadow: [56, 86, 136], factory: [10, 60, 150], bath: [20, 60, 106], snow: [50, 88, 140], night: [30, 100, 128], atelier: [40, 64, 150] };      // the highest row each layer paints
  function layer(theme, back, i, res) {
    return kept(theme + (back ? '-' : '+') + i, () => {
      const y0 = Math.floor((TOP[theme] || TOP.meadow)[i] * res), k = mk(Math.round(W * res), Math.ceil(H * res) - y0), c = k.getContext('2d'), p = pal(theme, back); c.translate(0, -y0); c.scale(k.width / W, res); c.lineJoin = 'round';
      for (const off of [0, -W, W]) { c.save(); c.translate(off, 0); c.beginPath(); c.rect(-off, 0, W, H); c.clip(); (DRAW[theme] || DRAW.meadow)[i](c, p, back); c.restore(); }      // drawn three times so nothing is cut at the seam
      k.y0 = y0; return k;
    });
  }
  // the sky: colour, a wide diamond quilting and the button sun
  function skyPic(theme, back, w, h, res) {
    return kept(theme + (back ? '-' : '+') + 'sky' + Math.round(w) + 'x' + Math.round(h), () => {
      const k = mk(Math.ceil(w * res), Math.ceil(h * res)), c = k.getContext('2d', { alpha: false }), p = pal(theme, back); c.scale(res, res);
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, p.sky[0]); g.addColorStop(1, p.sky[1]); c.fillStyle = g; c.fillRect(0, 0, w + 2, h + 2);
      c.save(); c.globalAlpha = theme === 'night' ? 0.16 : 0.32; c.strokeStyle = p.line; c.lineWidth = 0.8; c.setLineDash(back ? [1.5, 4] : [3, 3]); c.beginPath(); const hh = Math.min(h, 170); for (let x = -hh; x < w + 56; x += 56) { c.moveTo(x, 0); c.lineTo(x + hh, hh); c.moveTo(x + hh, 0); c.lineTo(x, hh); } c.stroke(); c.restore();
      const sx = w * 0.78, sy = 40 + Math.max(0, h - H) * 0.25; if (back) { c.strokeStyle = p.sun; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(sx, sy, 16, 7 + i * 2.2, i * 0.63, 0, TAU); c.stroke(); } } else button(c, sx, sy, 18, p.sun, 'rgba(120,80,40,.45)', 4);
      return k;
    });
  }
  function cloudPic(theme, back, i, res) { // a cotton cloud hanging on a thread
    return kept(theme + (back ? '-' : '+') + 'c' + i, () => {
      const r = 9 + hash(i, 14) * 6, k = mk(Math.ceil(r * 5 * res), Math.ceil((100 + r * 2) * res)), c = k.getContext('2d'), p = pal(theme, back); c.scale(res, res); const x = r * 2.5, y = 100;
      c.globalAlpha = 0.5; c.strokeStyle = p.line; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - r); c.stroke(); c.globalAlpha = 1;
      for (const [a, b, q] of [[0, 0, 1], [1, 0.25, 0.8], [-1, 0.3, 0.75], [1.8, 0.45, 0.5], [-1.75, 0.5, 0.48]]) ell(c, x + a * r, y + b * r, q * r, q * r * 0.9, p.cloud); c.globalAlpha = 0.18; for (const [a, b, q] of [[0.3, 0.3, 0.7], [-0.8, 0.5, 0.5], [1.1, 0.5, 0.5]]) ell(c, x + a * r, y + b * r, q * r, q * r * 0.6, p.far[1]); c.globalAlpha = 1;
      dash(c, () => c.arc(x, y + r * 0.1, r * 0.66, 3.5, 5.6), p.far[1], 0.9); return k;
    });
  }
  const SPEED = [0.12, 0.3, 0.55];
  // the whole backdrop. w, h in world units; res = canvas pixels per world unit, k = how much the kept pictures are enlarged (1 = copied as they are)
  function side(c, theme, back, w, h, camx, t, res, k) {
    const p = pal(theme, back), m = c.getTransform(), put = (pic, x, y) => { if (k === 1) c.drawImage(pic, Math.round(x * res), Math.round(y * res)); else c.drawImage(pic, x * res * k, y * res * k, pic.width * k, pic.height * k); };
    c.save(); c.setTransform(1, 0, 0, m.d / m.a, m.e, m.f); put(skyPic(theme, back, w, h, res), 0, 0);
    if (theme === 'night') { c.setTransform(m); c.strokeStyle = p.acc[1]; c.lineWidth = 0.9; for (let i = 0; i < 26; i++) { const x = (hash(i, 1) * (w + 60) - camx * 0.04 * (1 + hash(i, 2)) + 9999 * (w + 60)) % (w + 60) - 20, y = hash(i, 4) * Math.min(h * 0.6, 120), s = 1.4 + hash(i, 9) * 1.8; c.globalAlpha = 0.45 + 0.45 * Math.abs(sin(t * 0.03 + i)); c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke(); } c.setTransform(1, 0, 0, m.d / m.a, m.e, m.f); }
    c.globalAlpha = theme === 'night' ? 0.7 : 0.95;
    for (let i = 0; i < 5; i++) { const span = w + 160, x = ((hash(i, 11) * span * 1.7 - camx * 0.07 - t * (0.03 + hash(i, 12) * 0.03)) % span + span) % span - 80, y = 24 + hash(i, 13) * 46 + sin(t * 0.012 + i * 2) * 2, pic = cloudPic(theme, back, i, res); put(pic, x - pic.width / res / 2, y - 100); }
    c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const pic = layer(theme, back, i, res), pw = pic.width / res, off = (camx * SPEED[i]) % pw; for (let x = -off; x < w; x += pw) put(pic, x, h - H + pic.y0 / res); }
    c.setTransform(m);
    if (theme === 'snow') { c.fillStyle = p.cloud; c.globalAlpha = 0.8; for (let i = 0; i < 34; i++) { const x = ((hash(i, 21) * (w + 40) - camx * (0.2 + hash(i, 22) * 0.4) + sin(t * 0.02 + i) * 8) % (w + 40) + w + 40) % (w + 40) - 20, y = (hash(i, 23) * h + t * (0.25 + hash(i, 24) * 0.35)) % h, q = 0.9 + hash(i, 25) * 1.3; c.fillRect(x - q, y - q * 0.6, q * 2, q * 1.2); c.fillRect(x - q * 0.6, y - q, q * 1.2, q * 2); } c.globalAlpha = 1; }
    c.restore();
  }
  // o: { theme, back, turn (0..1, how far the page has been turned, 1 = done), x, y (where the button is) }
  function draw(c, w, h, camx, t, res, o) {
    const full = res; res = Math.max(1, Math.min(2.5, res)); const k = full / res; if (res !== cacheRes) { cache.clear(); cacheRes = res; } const turn = o.turn === undefined ? 1 : o.turn;
    if (turn >= 1) { side(c, o.theme, o.back, w, h, camx, t, res, k); return; }
    side(c, o.theme, !o.back, w, h, camx, t, res, k); const r = turn * turn * Math.hypot(w, h);
    c.save(); c.beginPath(); c.arc(o.x, o.y, r, 0, TAU); c.clip(); side(c, o.theme, o.back, w, h, camx, t, res, k); c.restore();
    dash(c, () => c.arc(o.x, o.y, r, 0, TAU), '#fff', 3, [8, 6]);
  }
  const API = { P, pal, draw, side, button, yarn, spool, dash, W, H };
  if (typeof module === 'object' && module && module.exports) module.exports = API;
  root.HopScene = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
