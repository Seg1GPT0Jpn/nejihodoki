// ほしぞら守備隊 - little block figures that glow in the dark, over a night town (no image files). Every sprite is a character map or a small drawing, built out of lit cubes once and cached.
// Palette: midnight navy sky, candy-neon crew (mint, sun, sky, rose, tangerine, lilac, coral), lime shields, white shots.
//   InvadeArt.init(K)                  build the sprite canvases at pixel scale K
//   InvadeArt.draw(cx, S, view, L)     draw one frame. view = { t, shake, flash, fx (0 plain, 1 scanlines, 2 scanlines + vignette), reduce, hud, hi, banner... }
//   InvadeArt.onEvent(e, view)         turn an engine event into particles, texts and shake
//   InvadeArt.update(view)             advance particles one tick
//   InvadeArt.icon(canvas, kind, i)    small icons for the menus
(function (root) {
  'use strict';
  const E = root.InvadeEngine || (typeof require === 'function' ? require('./engine.js') : null);
  const LV = root.InvadeLevels || (typeof require === 'function' ? require('./levels.js') : null);
  const W = 240, H = 320;

  const SPR = {
    blip: [[
      '..#......#..', '...#....#...', '..########..', '.##########.', '.#wk####wk#.', '.##########.', '..#dddddd#..', '..#.#..#.#..'], [
      '..#......#..', '...#....#...', '..########..', '.##########.', '.#wk####wk#.', '.##########.', '..#dddddd#..', '.#..#..#..#.']],
    zig: [[
      '.....##.....', '....####....', '.#.######.#.', '##.#wkwk#.##', '.#.######.#.', '..d.####.d..', '.....dd.....', '............'], [
      '.....##.....', '....####....', '#..######..#', '.#.#wkwk#.#.', '#..######..#', '..d.####.d..', '.....dd.....', '............']],
    shell: [[
      '...######...', '..########..', '.##########.', '.#kkkkkkkk#.', '.#kwkkkkwk#.', '.##########.', '.d#.#dd#.#d.', '..d......d..'], [
      '...######...', '..########..', '.##########.', '.#kkkkkkkk#.', '.#kwkkkkwk#.', '.##########.', '..#d.dd.d#..', '.d........d.']],
    twin: [[
      '.###....###.', '#####..#####', '#wk##..##kw#', '#####dd#####', '.###.##.###.', '..#......#..', '...#....#...', '............'], [
      '.###....###.', '#####..#####', '#wk##..##kw#', '#####dd#####', '.###.##.###.', '..#.#..#.#..', '.#........#.', '............']],
    diver: [[
      '#..........#', '##........##', '.##.####.##.', '.##########.', '..#wk##kw#..', '...######...', '....####....', '.....##.....'], [
      '#..........#', '##........##', '.##.####.##.', '.##########.', '..#wk##kw#..', '...######...', '....#dd#....', '....d..d....']],
    medi: [[
      '...######...', '..###ww###..', '.####ww####.', '.##wwwwww##.', '.####ww####.', '..###ww###..', '...#d..d#...', '...d....d...'], [
      '...######...', '..###ww###..', '.####ww####.', '.##wwwwww##.', '.####ww####.', '..###ww###..', '..#d....d#..', '..d......d..']],
    boomer: [[
      '..########..', '.##########.', '.#dddddddd#.', '.##########.', '.#dddddddd#.', '.##wk##kw##.', '..########..', '..##....##..'], [
      '..########..', '.##########.', '.#dddddddd#.', '.##########.', '.#dddddddd#.', '.##wk##kw##.', '..########..', '.##......##.']],
    mini: [[
      '..####..', '.######.', '.#w##w#.', '.######.', '..#..#..'], [
      '..####..', '.######.', '.#w##w#.', '.######.', '.#....#.']],
    saucer: [[
      '......######......', '....##########....', '..##############..', '.################.', '#w#w#w#w#w#w#w#w#w', '##################', '.##.##########.##.', '..#............#..']],
    base: [[
      '......www......', '......#d#......', '......#d#......', '....#######....', '..##wwwwwww##..', '.####yyyyy####.', '###############', 'ggggggggggggggg', '.kgk.kgk.kgk.k.']],
  };
  const KIND = ['blip', 'zig', 'shell', 'twin', 'diver', 'medi', 'boomer', 'mini'];
  const SHADE = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = c => Math.max(0, Math.min(255, Math.round(c * k))); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => f(c).toString(16).padStart(2, '0')).join(''); };

  let K = 3; const cache = {}, PAD = 5;
  const mix = (a, b, t) => { const f = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), p = f(a), q = f(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // cells[y][x] = colour or null -> cubes: lit from above, a dark underside showing thickness, a soft glow around
  function cubes(cells, glow, flash) {
    const h = cells.length, w = cells[0].length, c = newCanvas((w + PAD * 2) * K, (h + PAD * 2) * K), o = newCanvas(c.width, c.height), g = o.getContext('2d'), at = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? cells[y][x] : null), e = Math.max(1, K * 0.24), dep = Math.max(1, Math.round(K * 0.55));
    g.translate(PAD * K, PAD * K);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = at(x, y); if (!q) continue; if (!at(x, y + 1)) { g.fillStyle = flash ? '#c9d4ff' : mix(q, '#0a0830', 0.62); g.fillRect(x * K, (y + 1) * K - 1, K, dep + 1); } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = at(x, y); if (!q) continue; const X = x * K, Y = y * K;
      g.fillStyle = flash ? '#ffffff' : mix(mix(q, '#ffffff', 0.26 * (1 - y / h)), '#140a3c', 0.12 * y / h); g.fillRect(X, Y, K, K); if (flash) continue;
      if (!at(x, y - 1)) { g.fillStyle = mix(q, '#ffffff', 0.72); g.fillRect(X, Y, K, e * 1.3); } else { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(X, Y, K, e * 0.7); }
      if (!at(x - 1, y)) { g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(X, Y, e, K); }
      g.fillStyle = 'rgba(12,6,48,' + (at(x + 1, y) ? 0.07 : 0.3) + ')'; g.fillRect(X + K - e, Y, e, K); if (!at(x, y + 1)) g.fillRect(X, Y + K - e, K, e);
    }
    const x = c.getContext('2d'); x.shadowColor = glow; x.shadowBlur = K * 4; x.globalAlpha = 0.75; x.drawImage(o, 0, 0); x.globalAlpha = 1; x.shadowBlur = 0; x.shadowColor = 'transparent'; x.drawImage(o, 0, 0); return c;
  }
  const CH = { w: '#ffffff', k: '#1a1030', y: '#ffe07a', g: '#8c9ac4' };
  const render = (rows, col, flash) => cubes(rows.map(r => r.split('').map(ch => (ch === '.' ? null : ch === '#' ? col : ch === 'd' ? SHADE(col, 0.62) : CH[ch]))), col, flash);
  function spr(name, frame, col, flash) {
    const key = name + frame + col + (flash ? 'f' : '') + K;
    if (!cache[key]) { const set = SPR[name]; cache[key] = render(set[frame % set.length], col, flash); }
    return cache[key];
  }
  // a small drawing turned into cubes: each cell takes the drawing's colour at its middle
  function voxel(w, h, draw, glow, flash) {
    const n = 4, c = newCanvas(w * n, h * n), g = c.getContext('2d', { willReadFrequently: true }); g.scale(n, n); draw(g); const d = g.getImageData(0, 0, w * n, h * n).data, cells = [];
    for (let y = 0; y < h; y++) { const r = []; for (let x = 0; x < w; x++) { const i = ((y * n + 2) * w * n + x * n + 2) * 4; r.push(d[i + 3] < 140 ? null : '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('')); } cells.push(r); }
    return cubes(cells, glow, flash);
  }
  const once = (key, f) => cache[key + K] || (cache[key + K] = f());
  // nine captains, 60 x 36 cells; f = 0/1 step, mad = last phase
  const BW = 60, BH = 36;
  function bossArt(k, f, mad) {
    const col = LV.BOSS[k].col, dk = SHADE(col, 0.6), lt = mix(col, '#ffffff', 0.45), ink = '#1a1030', hot = mad ? '#ff5a5a' : '#ffffff';
    return g => {
      const E2 = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 6.283); g.fill(); }, B = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, P2 = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, two = fn => { fn(1); g.save(); g.translate(BW, 0); g.scale(-1, 1); fn(-1); g.restore(); };
      const eye = (x, y, r) => { E2(x, y, r, r, ink); E2(x + 0.3, y - 0.2, r * 0.5, r * 0.5, hot); }, m = f ? 1 : -1;
      if (k === 0) { two(() => { B(12 + m, 28, 4, 6, dk); B(21 - m, 29, 4, 6, dk); }); E2(30, 19, 23, 13, col); E2(30, 25, 19, 6, dk); E2(20, 12, 6, 3, lt); two(() => { B(18, 1 + (f ? 1 : 0), 2, 8, dk); E2(19, 2 + (f ? 1 : 0), 2.4, 2.4, lt); eye(22, 18, 4); }); B(27, 24, 6, 2, ink); }
      else if (k === 1) { P2(col, 6, 12, 18, 20, 16, 30, 30, 25, 44, 30, 42, 20, 54, 12, 48, 28, 30, 34, 12, 28); P2(col, 30, 4, 46, 18, 30, 32, 14, 18); P2(lt, 30, 7, 38, 14, 30, 19, 22, 14); two(() => { P2('#ffffff', 20, 8, 22, 0, 26, 6); eye(23, 20, 3.4); B(4, 11 + m, 4, 4, lt); }); P2('#ff8fc4', 27, 5, 30, 0, 33, 5); P2(dk, 24, 27, 27, 25, 30, 28, 33, 25, 36, 27, 30, 31); }
      else if (k === 2) { two(() => { P2(dk, 8, 24, 2, 30 + m, 6, 33 + m, 14, 28); B(16, 29, 5, 5 - m, dk); }); E2(30, 21, 24, 13, col); B(6, 21, 48, 4, dk); E2(30, 17, 20, 9, lt); E2(30, 18.5, 20, 9, col); P2('#ffe07a', 28, 9, 30, -2, 32, 9); two(() => { P2('#ffe07a', 18, 11, 10, 1, 23, 9); }); B(15, 22, 30, 7, ink); two(() => { B(20, 23, 6, 4, hot); }); }
      else if (k === 3) { two(() => { E2(17, 17, 14, 13, col); E2(13, 11, 4, 3, lt); eye(17, 17, 4.4); B(12 + m, 28, 3, 6, dk); B(20 - m, 28, 3, 6, dk); E2(6, 5 - m, 2.6, 2.6, '#ffd1e6'); }); B(26, 12, 8, 14, dk); P2('#ffffff', 30, 17, 26, 12, 30, 14, 34, 12); E2(30, 23, 4, 3, ink); }
      else if (k === 4) { E2(30, 20, 20, 15, col); B(10, 17, 40, 3, dk); B(10, 24, 40, 3, dk); two(() => { E2(7, 20 + m, 5, 5, dk); E2(7, 20 + m, 2.4, 2.4, '#ffe07a'); P2(ink, 16, 9, 27, 14, 17, 15); E2(22, 15.5, 2.4, 2, hot); }); P2('#ffe07a', 20, 7, 20, -1, 25, 4, 30, -2, 35, 4, 40, -1, 40, 7); B(22, 28, 16, 4, ink); for (let i = 0; i < 4; i++) B(23 + i * 4, 28, 2, 2, '#fff'); }
      else if (k === 5) { two(() => { P2(col, 26, 10, 1, 2 + m, 8, 18, 24, 26); P2(dk, 24, 16, 5, 9 + m, 10, 20, 24, 26); B(3, 3 + m, 4, 3, lt); }); P2(col, 22, 4, 38, 4, 40, 22, 30, 35, 20, 22); P2(lt, 26, 5, 34, 5, 34, 12, 26, 12); two(() => { P2(ink, 22, 15, 29, 19, 23, 21); E2(25, 18.4, 1.6, 1.4, hot); }); P2('#ffe07a', 27, 25, 33, 25, 30, 32); B(20, 1, 20, 3, '#ffffff'); B(28, 0, 4, 3, '#ffe07a'); }
      else if (k === 6) { two(() => { P2(dk, 14, 16, 3, 24 + m, 8, 27 + m, 17, 22); B(3, 24 + m, 5, 5, '#dff6ff'); B(19, 30, 5, 5 - m, dk); }); B(14, 8, 32, 23, '#eef4ff'); B(14, 27, 32, 4, col); E2(30, 9, 17, 8, col); E2(24, 5, 5, 2, lt); B(28, 2, 4, 10, '#ff6a7a'); B(25, 5, 10, 4, '#ff6a7a'); two(() => { E2(23, 19, 5.4, 5, dk); E2(23, 19, 3.8, 3.6, ink); E2(23.4, 18.8, 1.8, 1.8, hot); }); B(27, 25, 6, 2, dk); }
      else if (k === 7) { g.save(); g.translate(30, 18); g.rotate(f ? 0.12 : -0.05); g.strokeStyle = '#ffb35e'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 27, 8, 0, 0, 6.283); g.stroke(); g.strokeStyle = '#ffe9b0'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0, 0, 24, 6, 0, 0, 6.283); g.stroke(); g.restore(); E2(30, 18, 15, 15, col); E2(30, 18, 12.6, 12.6, '#2a1660'); E2(30, 18, 9, 9, '#0d0726'); E2(30, 18, 5, 5.6, hot); E2(30, 18, 2, 4, mad ? '#3a0010' : '#6a3aff'); g.save(); g.beginPath(); g.rect(0, 18, 60, 18); g.clip(); g.translate(30, 18); g.rotate(f ? 0.12 : -0.05); g.strokeStyle = '#ffb35e'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 27, 8, 0, 0, 6.283); g.stroke(); g.restore(); }
      else { for (let i = 0; i < 5; i++) { const a = [-1, -0.5, 0, 0.5, 1][i]; P2(i & 1 ? '#8ff0ff' : lt, 30 + a * 18 - 5, 15, 30 + a * 27, (f === (i & 1) ? 0 : 3) + Math.abs(a) * 4, 30 + a * 18 + 5, 15); } E2(30, 22, 19, 13, col); E2(30, 27, 15, 7, dk); E2(21, 15, 5, 3, '#ffffff'); two(() => { eye(22, 21, 4.2); E2(13, 27, 2.6, 2, '#ff8fc4'); E2(5, 27 + m, 3, 3, '#8ff0ff'); }); E2(30, 28, 4, 2.4, ink); P2('#ffe07a', 30, 6, 32, 11, 37, 11, 33, 14, 34, 18, 30, 15, 26, 18, 27, 14, 23, 11, 28, 11); }
    };
  }
  const bossSpr = (k, f, mad, flash) => once('boss' + k + f + (mad ? 'm' : '') + (flash ? 'f' : ''), () => voxel(BW, BH, bossArt(k, f, mad), LV.BOSS[k].col, flash));
  const gemSpr = flash => once('gem' + (flash ? 'f' : ''), () => voxel(11, 12, g => { const q = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }; q('#8ff0ff', 5.5, 0, 11, 4, 5.5, 12, 0, 4); q('#e8fdff', 5.5, 0, 8, 4, 5.5, 8, 3, 4); q('#4fb8e8', 0, 4, 3, 4, 5.5, 12); }, '#8ff0ff', flash));
  const glowDot = (col, w, h, core) => once('dot' + col + w + 'x' + h + (core || ''), () => { const c = newCanvas((w + 10) * K, (h + 10) * K), g = c.getContext('2d'), X = 5 * K, Y = 5 * K, r = Math.min(w, h) * K / 2; g.shadowColor = col; g.shadowBlur = 4 * K; g.fillStyle = col; const rr = (x, y, a, b, q) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, a, b, q); else g.rect(x, y, a, b); g.fill(); }; rr(X, Y, w * K, h * K, r); rr(X, Y, w * K, h * K, r); g.shadowColor = 'transparent'; g.fillStyle = core || '#ffffff'; const m = r * 0.55; rr(X + m, Y + m, w * K - m * 2, h * K - m * 2, r * 0.5); return c; });
  function init(k) { K = k || 3; for (const key of Object.keys(cache)) delete cache[key]; }

  // ---------------------------------------------------------------- particles
  const P = { parts: [], texts: [], rings: [], stars: null };
  function reset() { P.parts.length = 0; P.texts.length = 0; P.rings.length = 0; }
  function burst(x, y, col, n, sp, life, view) {
    if (view && view.reduce) n = Math.ceil(n / 3);
    for (let i = 0; i < n && P.parts.length < 500; i++) {
      const a = (i / n) * 6.283 + (i * 1.7), v = (0.4 + ((i * 37) % 10) / 10) * sp;
      P.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.3, l: life + (i % 5) * 3, m: life + 12, c: col, s: 1 + (i % 3 === 0 ? 1 : 0) });
    }
  }
  function text(x, y, t, col, big) { if (P.texts.length < 40) P.texts.push({ x, y, t, c: col, l: 50, big: !!big }); }
  function onEvent(e, view) {
    const sh = (v) => { if (!view.reduce) view.shake = Math.max(view.shake || 0, v); };
    switch (e.t) {
      case 'kill': { const en = LV.ENEMY[e.a] || LV.ENEMY[0]; burst(e.x, e.y, en.col, 12, 1.5, 16, view); burst(e.x, e.y, '#ffffff', 4, 1, 10, view); sh(1.5); break; }
      case 'pts': if (e.a >= 50 || e.b > 1) text(e.x, e.y - 6, (e.b > 1 ? 'x' + e.b + ' ' : '') + e.a, e.b > 2 ? '#ffd75e' : '#ffffff'); break;
      case 'sau': burst(e.x, e.y, '#8ff0ff', 24, 2, 24, view); burst(e.x, e.y, '#ffd75e', 12, 1.2, 24, view); sh(3); break;
      case 'pdie': burst(e.x, e.y, '#ffffff', 26, 2.4, 30, view); burst(e.x, e.y, '#5ec8ff', 20, 1.6, 36, view); sh(9); view.flash = 0.5; break;
      case 'boss': for (let i = 0; i < 8; i++) burst(e.x + (i % 4 - 1.5) * 12, e.y + (i >> 2) * 10 - 4, i % 2 ? '#ffd75e' : '#ff8fc4', 14, 2.4, 34, view); sh(14); view.flash = 0.7; break;
      case 'bhit': burst(e.x + ((view.t * 7) % 30) - 15, e.y + 6, '#ffffff', 3, 1, 8, view); break;
      case 'phase': view.flash = 0.35; sh(8); text(e.x, e.y + 30, '!', '#ff6a6a', true); break;
      case 'bomb': P.rings.push({ x: e.x, y: e.y, r: 4, c: '#ffd75e' }); view.flash = 0.6; sh(8); break;
      case 'shhit': burst(e.x, e.y, '#7be07b', 4, 0.9, 10, view); break;
      case 'ping': burst(e.x, e.y, '#ffffff', 4, 1, 8, view); break;
      case 'ecancel': burst(e.x, e.y, '#ffffff', 3, 0.8, 8, view); break;
      case 'shot': burst(e.x, e.y, '#fff6c0', 2, 0.8, 6, view); break;
      case 'cap': { const pw = LV.POWER[e.a]; if (pw) { text(e.x, e.y - 8, (view.en ? pw.en : pw.ja), pw.col, true); burst(e.x, e.y, pw.col, 14, 1.4, 20, view); } P.rings.push({ x: e.x, y: e.y, r: 3, c: '#ffffff' }); break; }
      case 'extend': text(e.x, e.y - 10, '1UP', '#9bff7a', true); break;
      case 'shield': P.rings.push({ x: e.x, y: e.y, r: 6, c: '#7fb4ff' }); burst(e.x, e.y, '#7fb4ff', 12, 1.6, 16, view); break;
      case 'heal': P.rings.push({ x: e.x, y: e.y, r: 4, c: '#9bff7a' }); break;
      case 'revive': burst(e.x, e.y, '#9bff7a', 8, 1, 14, view); break;
      case 'split': burst(e.x, e.y, '#ffb3d9', 8, 1.2, 14, view); break;
      case 'invade': view.flash = 0.6; sh(10); break;
      case 'beam': sh(3); break;
      default: break;
    }
  }
  function update(view) {
    const ps = P.parts;
    for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.vx *= 0.985; if (--p.l <= 0) ps.splice(i, 1); }
    for (let i = P.texts.length - 1; i >= 0; i--) { const t = P.texts[i]; t.y -= 0.35; if (--t.l <= 0) P.texts.splice(i, 1); }
    for (let i = P.rings.length - 1; i >= 0; i--) { const r = P.rings[i]; r.r += 5; if (r.r > 170) P.rings.splice(i, 1); }
    if (view.shake) { view.shake *= 0.86; if (view.shake < 0.15) view.shake = 0; }
    if (view.flash) { view.flash -= 0.045; if (view.flash < 0) view.flash = 0; }
  }

  // ---------------------------------------------------------------- the night: nine places, one for every five waves
  const NIGHT = [
    { sky: ['#070b2c', '#16225e', '#3d4f9e'], au: '#4fe0c0', sun: 'moon', town: 'houses' },
    { sky: ['#0c0a30', '#2b1f66', '#7a4a9a'], au: '#ffd75e', sun: 'ring', town: 'dunes' },
    { sky: ['#041430', '#0c3a62', '#2f7f9c'], au: '#7fd0ff', sun: 'moon', town: 'ice' },
    { sky: ['#1a0830', '#54205e', '#b2527e'], au: '#ff9ad0', sun: 'twin', town: 'houses' },
    { sky: ['#1a0810', '#4c1626', '#a63e38'], au: '#ff9a5e', sun: 'ember', town: 'peaks' },
    { sky: ['#04121c', '#0c3a3c', '#2c7a5e'], au: '#9bff7a', sun: 'ring', town: 'forest' },
    { sky: ['#100a34', '#33287e', '#7a6ad0'], au: '#c9b2ff', sun: 'moon', town: 'city' },
    { sky: ['#04030e', '#140a34', '#3c1f6e'], au: '#9a7bff', sun: 'hole', town: 'peaks' },
    { sky: ['#06102e', '#1c2a72', '#6a5ac0'], au: '#8ff0ff', sun: 'comet', town: 'city' },
  ];
  function rnd(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
  function stars() { if (P.stars) return P.stars; const a = [], r = rnd(12345); for (let i = 0; i < 34; i++) a.push({ x: r() * W, y: r() * 250, z: 0.2 + r() * 0.8, c: ['#ffffff', '#cfe8ff', '#ffe9a8', '#ffc4e8'][i % 4] }); return (P.stars = a); }
  function night(n) {
    const T = NIGHT[n], c = newCanvas(W * K, H * K), g = c.getContext('2d'), r = rnd(77 + n * 31); g.scale(K, K);
    let q = g.createLinearGradient(0, 0, 0, 304); T.sky.forEach((x, i) => q.addColorStop([0, 0.6, 1][i], x)); g.fillStyle = q; g.fillRect(0, 0, W, H);
    // milky way + aurora
    g.save(); g.translate(120, 120); g.rotate(-0.6); for (let i = 0; i < 420; i++) { const x = (r() - 0.5) * 420, y = (r() + r() + r() - 1.5) * 46; g.globalAlpha = 0.1 + r() * 0.45; g.fillStyle = r() < 0.3 ? T.au : '#ffffff'; const z = 0.3 + r() * 0.6; g.fillRect(x, y, z, z); } g.restore();
    g.globalCompositeOperation = 'lighter'; for (let b = 0; b < 2; b++) for (let x = 0; x < W; x += 1.5) { const y = 176 + b * 34 + Math.sin(x * 0.022 + n + b * 2) * 22 + Math.sin(x * 0.06 + b) * 6, h = 44 + 18 * Math.sin(x * 0.09 + n * 2 + b); q = g.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, T.au); g.globalAlpha = 0.075 + 0.03 * Math.sin(x * 0.31 + b); g.fillStyle = q; g.fillRect(x, y - h, 1.6, h); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // the big light in the sky
    const disc = (x, y, R, a, b) => { q = g.createRadialGradient(x, y, R * 0.6, x, y, R * 2.6); q.addColorStop(0, a + '55'); q.addColorStop(1, a + '00'); g.fillStyle = q; g.fillRect(x - R * 3, y - R * 3, R * 6, R * 6); q = g.createLinearGradient(x - R, y - R, x + R, y + R); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 6.283); g.fill(); }, spot = (x, y, a, b, o) => { g.fillStyle = 'rgba(20,10,60,' + (o || 0.14) + ')'; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 6.283); g.fill(); };
    g.globalAlpha = 0.8;
    if (T.sun === 'moon') { disc(188, 214, 25, '#fff6d8', '#a9b4e8'); spot(180, 206, 6, 5); spot(196, 220, 8, 6); spot(184, 226, 4, 3); spot(200, 203, 3, 2.4); }
    else if (T.sun === 'ring') { disc(52, 216, 21, '#ffe0a8', '#a05a9c'); spot(52, 211, 20, 2.4); spot(52, 221, 19, 3); g.strokeStyle = 'rgba(255,236,200,.75)'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(52, 217, 37, 8, -0.3, -0.25, 3.4); g.stroke(); g.lineWidth = 0.8; g.beginPath(); g.ellipse(52, 217, 42, 10, -0.3, -0.25, 3.4); g.stroke(); }
    else if (T.sun === 'twin') { disc(60, 214, 18, '#ffd9ea', '#c06a9c'); disc(92, 230, 10, '#fff0c8', '#c98a7a'); }
    else if (T.sun === 'ember') { disc(180, 224, 27, '#ffc08a', '#b03a3a'); spot(170, 218, 9, 3); spot(190, 231, 11, 3.4); }
    else if (T.sun === 'hole') { g.strokeStyle = '#ffb35e'; for (let i = 0; i < 7; i++) { g.globalAlpha = 0.16; g.lineWidth = 7 - i; g.beginPath(); g.ellipse(172, 212, 38, 10, -0.25, 0, 6.283); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#04020c'; g.beginPath(); g.arc(172, 212, 17, 0, 6.283); g.fill(); g.strokeStyle = '#ffe2b0'; g.lineWidth = 1.2; g.beginPath(); g.arc(172, 212, 18, 0, 6.283); g.stroke(); }
    else { q = g.createLinearGradient(60, 226, 168, 178); q.addColorStop(0, 'rgba(190,240,255,.42)'); q.addColorStop(1, 'rgba(190,240,255,0)'); g.fillStyle = q; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(58, 220 + i); g.quadraticCurveTo(110, 196 + i * 2, 178, 158 + i * 9); g.lineTo(178, 164 + i * 9); g.quadraticCurveTo(112, 206 + i * 2, 62, 233 - i); g.fill(); } disc(60, 226, 9, '#ffffff', '#8ff0ff'); }
    g.globalAlpha = 1;
    // haze, then rows of block silhouettes with lit windows
    q = g.createLinearGradient(0, 236, 0, 304); q.addColorStop(0, T.sky[2] + '00'); q.addColorStop(1, mix(T.sky[2], T.au, 0.35)); g.globalAlpha = 0.6; g.fillStyle = q; g.fillRect(0, 236, W, 68); g.globalAlpha = 1;
    const blk = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x, y, w, 0.8); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, y, 0.8, h); };
    for (let row = 0; row < 3; row++) {
      const col = mix(T.sky[2], '#05061c', [0.4, 0.62, 0.84][row]), base = 304, top = [44, 32, 20][row];
      if (T.town === 'peaks' || T.town === 'dunes' || T.town === 'ice') { const f = T.town === 'dunes' ? 0.5 : 1; for (let x = 0; x < W; x += 3) { const u = (x + row * 41 + n * 13), h = top * (0.35 + 0.65 * Math.abs(T.town === 'dunes' ? Math.sin(u * 0.018) : ((u * 0.021) % 1) * 2 - 1)) * (0.8 + 0.2 * f); const H2 = Math.round(h / 3) * 3; blk(x, base - H2, 3, H2, col); if (T.town === 'ice' && row < 2) { g.fillStyle = 'rgba(220,248,255,.35)'; g.fillRect(x, base - H2, 3, 3); } if (T.town === 'peaks' && n === 4 && r() < 0.08) { g.fillStyle = '#ff8a4a'; g.fillRect(x, base - H2 + 3, 1.5, H2 - 3); } } }
      else if (T.town === 'forest') { for (let x = -6; x < W; x += 8 + r() * 7) { const h = top * (0.6 + r() * 0.5); for (let k = 0; k < 4; k++) { const w = 12 - k * 3; blk(x + 6 - w / 2, base - h * (0.3 + k * 0.22), w, h * 0.24, col); } blk(x + 5, base - h * 0.32, 2, h * 0.32, col); } }
      else { for (let x = -4; x < W;) { const w = 9 + Math.floor(r() * 4) * 3, h = Math.round(top * (0.45 + r() * (T.town === 'city' ? 0.75 : 0.35)) / 3) * 3; blk(x, base - h, w, h, col); if (T.town === 'houses') { blk(x + 1.5, base - h - 3, w - 3, 3, col); blk(x + 4, base - h - 6, Math.max(2, w - 8), 3, col); } else if (r() < 0.3) blk(x + w / 2 - 0.5, base - h - 7, 1, 7, col); for (let yy = base - h + 3; yy < base - 3; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) if (r() < 0.42) { g.globalAlpha = 0.35 + row * 0.2; g.fillStyle = r() < 0.75 ? '#ffd98a' : '#9fe8ff'; g.fillRect(xx, yy, 1.8, 2.2); g.globalAlpha = 1; } x += w + (r() < 0.4 ? 3 : 0); } }
    }
    // the observatory on its hill, then the block pavement the guns roll on
    const ob = mix(T.sky[2], '#05061c', 0.72); blk(98, 292, 44, 12, ob); blk(106, 282, 28, 10, ob); g.fillStyle = ob; g.beginPath(); g.arc(120, 282, 13, Math.PI, 0); g.fill(); g.save(); g.translate(120, 276); g.rotate(-0.7); g.fillStyle = mix(ob, '#ffffff', 0.2); g.fillRect(0, -2, 19, 4); g.restore(); g.fillStyle = '#ffd98a'; for (let i = 0; i < 4; i++) g.fillRect(109 + i * 6, 286, 2.4, 3);
    const gr = mix(T.sky[2], '#0a0b2c', 0.62); g.fillStyle = gr; g.fillRect(0, 304, W, 16); for (let x = 0; x < W; x += 6) for (let y = 0; y < 3; y++) { g.fillStyle = (x / 6 + y) & 1 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,20,.1)'; g.fillRect(x + (y & 1) * 3, 304 + y * 6, 6, 6); } g.fillStyle = mix(T.au, '#ffffff', 0.35); g.fillRect(0, 303.4, W, 1); q = g.createLinearGradient(0, 304, 0, 312); q.addColorStop(0, T.au + '55'); q.addColorStop(1, T.au + '00'); g.fillStyle = q; g.fillRect(0, 304, W, 8);
    return c;
  }
  const place = S => Math.floor((S && S.mode === 'campaign' ? S.o.level | 0 : Math.max(1, S && S.wave || 1) - 1) / 5) % NIGHT.length;
  function bg(cx, view, S) {
    const n = view.place != null ? view.place : place(S), key = 'night' + n + 'K' + K;
    if (!cache[key]) { for (const k of Object.keys(cache)) if (k.startsWith('night')) delete cache[k]; cache[key] = night(n); }
    cx.drawImage(cache[key], 0, 0); const t = view.t;
    for (const s of stars()) { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.02 * (0.5 + s.z) + s.x)); cx.globalAlpha = a * (0.4 + 0.6 * s.z); cx.fillStyle = s.c; const x = s.x * K, y = s.y * K, z = (0.5 + s.z * 0.6) * K; cx.fillRect(x - z / 2, y - z / 2, z, z); if (s.z > 0.75) { cx.globalAlpha *= 0.5; cx.fillRect(x - z * 1.8, y - z * 0.12, z * 3.6, z * 0.24); cx.fillRect(x - z * 0.12, y - z * 1.8, z * 0.24, z * 3.6); } }
    const m = t % 700; if (m < 40 && !view.reduce) { const i = Math.floor(t / 700), x = 40 + (i * 83) % 170 - m * 2.6, y = 34 + (i * 37) % 90 + m * 1.3, q = cx.createLinearGradient(x * K, y * K, (x + 34) * K, (y - 17) * K); q.addColorStop(0, '#ffffff'); q.addColorStop(1, 'rgba(255,255,255,0)'); cx.globalAlpha = Math.min(1, m / 8, (40 - m) / 12); cx.strokeStyle = q; cx.lineWidth = K * 0.9; cx.beginPath(); cx.moveTo(x * K, y * K); cx.lineTo((x + 34) * K, (y - 17) * K); cx.stroke(); }
    cx.globalAlpha = 1;
  }
  const rect = (cx, x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x * K), Math.round(y * K), Math.round(w * K), Math.round(h * K)); };
  function sprite(cx, c, x, y, alpha) { if (alpha != null) cx.globalAlpha = alpha; cx.drawImage(c, Math.round(x * K - c.width / 2), Math.round(y * K - c.height / 2)); if (alpha != null) cx.globalAlpha = 1; }
  function circle(cx, x, y, r, c) { cx.fillStyle = c; cx.beginPath(); cx.arc(x * K, y * K, r * K, 0, 6.283); cx.fill(); }

  function drawAlien(cx, S, a, view) {
    const f = (S.stepN + (a.c & 1)) & 1;
    const en = LV.ENEMY[a.t];
    if (a.t === 8) { // gem
      const g = gemSpr(a.fl > 0), k = 1 + 0.12 * Math.sin(view.t * 0.15 + a.c), w = g.width * k, h = g.height * k; cx.drawImage(g, a.x * K - w / 2, a.y * K - h / 2, w, h); return;
    }
    const sp = spr(KIND[a.t], f, en.col, a.fl > 0);
    let al = null, dy = 0; if (S.phase === 'intro') { const q = Math.min(1, Math.max(0, (S.pt - (a.c || 0) * 2) / 34)); al = q; dy = -(1 - q) * (1 - q) * 46; } // they drop in, one column after another
    const hop = S.phase === 'play' && a.st !== 1 ? -Math.max(0, 1 - (view.t - (P.st === S.stepN ? P.sf : (P.st = S.stepN, P.sf = view.t))) / 7) * 1.4 : 0;
    sprite(cx, sp, a.x, a.y + dy + (hop || 0), al);
    if (a.hp > 1 && a.t !== 2 && a.t !== 5) rect(cx, a.x - 5, a.y + 5, 10, 1, '#ffffff');
    if (a.t === 2 && a.hp === 1) { rect(cx, a.x - 2, a.y - 2, 1, 1, '#1a1030'); rect(cx, a.x - 1, a.y - 1, 1, 1, '#1a1030'); rect(cx, a.x, a.y - 2, 1, 1, '#1a1030'); }
    if (a.st === 1) { cx.globalAlpha = 0.35; rect(cx, a.x - 1, a.y - 14, 2, 8, en.col); cx.globalAlpha = 0.2; rect(cx, a.x - 1, a.y - 24, 2, 8, en.col); cx.globalAlpha = 1; }
    if (a.t === 5 && a.tm < 40) { cx.globalAlpha = 0.5 * (1 - a.tm / 40); circle(cx, a.x, a.y, 14 - a.tm / 4, '#9bff7a'); cx.globalAlpha = 1; }
  }

  function drawBoss(cx, S, view) {
    const b = S.boss; if (!b || b.dead) return;
    const x = b.x, y = b.y + Math.sin(view.t * 0.07) * 1.5;
    if (b.ph >= 2 && !view.reduce) { cx.globalAlpha = 0.18 + 0.1 * Math.sin(view.t * 0.3); circle(cx, x, y, 34, '#ff4a4a'); cx.globalAlpha = 1; }
    sprite(cx, bossSpr(b.k, (view.t >> 4) & 1, b.ph >= 2, b.fl > 0), x, y);
  }

  const brick = i => once('brick' + i, () => { const c = newCanvas(E.CELL * K, E.CELL * K), g = c.getContext('2d'), z = c.width; g.fillStyle = ['#b8ffb0', '#5fdc8c', '#46c47c'][i]; g.fillRect(0, 0, z, z); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(0, 0, z, Math.max(1, z * 0.18)); g.fillRect(0, 0, Math.max(1, z * 0.14), z); g.fillStyle = 'rgba(0,50,50,.35)'; g.fillRect(0, z * 0.84, z, z); g.fillRect(z * 0.86, 0, z, z); return c; });
  function drawShield(cx, s, view) {
    cx.globalAlpha = 0.16 + 0.05 * Math.sin(view.t * 0.05 + s.x); cx.drawImage(glowDot('#6fffb0', E.SCW * E.CELL, E.SCH * E.CELL, '#6fffb0'), (s.x - 5) * K, (s.y - 5) * K); cx.globalAlpha = 1;
    for (let cy = 0; cy < E.SCH; cy++) for (let cxl = 0; cxl < E.SCW; cxl++) {
      if (!s.g[cy * E.SCW + cxl]) continue;
      cx.drawImage(brick(cy === 0 || !s.g[(cy - 1) * E.SCW + cxl] ? 0 : 1 + ((cxl + cy) & 1)), (s.x + cxl * E.CELL) * K, (s.y + cy * E.CELL) * K);
    }
  }

  const shotArt = (cx, col, w, h, x, y, core) => sprite(cx, glowDot(col, w, h, core), x, y);
  function drawEBullet(cx, e, view) {
    const x = e.x, y = e.y, bl = (view.t >> 2) & 1;
    if (e.k === 3) { sprite(cx, once('bomb' + bl, () => voxel(8, 10, g => { g.fillStyle = '#ff6a6a'; g.beginPath(); g.arc(4, 6, 3.9, 0, 6.283); g.fill(); g.fillStyle = '#ffd1c4'; g.fillRect(2, 4, 2, 2); g.fillStyle = bl ? '#ffe07a' : '#ffffff'; g.fillRect(3, 0, 2, 3); }, '#ff6a6a')), x, y - 1); }
    else if (e.k === 1) shotArt(cx, '#ffc93e', 3, 6.5, x + (bl ? 0.7 : -0.7), y);
    else if (e.k === 2) shotArt(cx, '#ff8a3e', 3.4, 5.4, x, y);
    else if (e.k === 4) shotArt(cx, '#5fe0ff', 2.2, 8.4, x, y);
    else if (e.k === 5) shotArt(cx, '#ff6ab4', 4.8, 4.8, x, y);
    else shotArt(cx, bl ? '#ff7ab8' : '#ff4a94', 2.6, 6.4, x, y);
  }

  function drawCap(cx, c, view) {
    const pw = LV.POWER[c.k], bob = Math.sin(c.ph * 0.15) * 1;
    sprite(cx, once('cap' + c.k, () => { const z = newCanvas(22 * K, 22 * K), g = z.getContext('2d'), m = 11 * K; g.shadowColor = pw.col; g.shadowBlur = 4 * K; g.fillStyle = pw.col; g.beginPath(); g.arc(m, m, 5.6 * K, 0, 6.283); g.fill(); g.shadowColor = 'transparent'; const q = g.createRadialGradient(m - 2 * K, m - 2.6 * K, 0, m, m, 6 * K); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.4, 'rgba(255,255,255,.15)'); q.addColorStop(1, 'rgba(10,10,60,.4)'); g.fillStyle = q; g.fill(); g.fillStyle = '#10163a'; g.font = '800 ' + Math.round(7 * K) + 'px "M PLUS Rounded 1c", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pw.g, m, m + 0.5 * K); return z; }), c.x + bob, c.y);
  }

  function drawPlayer(cx, S, p, view) {
    if (p.dead !== 0) return;
    const col = p.i === 0 ? '#5ec8ff' : '#ff8fc4';
    if (p.inv > 0 && p.sh <= 0 && ((p.inv >> 2) & 1)) return;
    const kick = p.cd > 0 ? Math.min(1.6, p.cd * 0.2) : 0; sprite(cx, spr('base', 0, col, false), p.x, p.y + kick * 0.5);
    if (p.cd > 0 && p.cd > 5) { cx.globalAlpha = 0.8; sprite(cx, glowDot('#fff0a0', 3.4, 3.4), p.x, p.y - 6); cx.globalAlpha = 1; }
    if (p.rap > 0) rect(cx, p.x - 6, p.y + 5, 2, 1, '#5ef2c0'), rect(cx, p.x + 4, p.y + 5, 2, 1, '#5ef2c0');
    if (p.sh > 0) { cx.strokeStyle = '#7fb4ff'; cx.globalAlpha = 0.5 + 0.3 * Math.sin(view.t * 0.2) + (p.sh < 180 && ((p.sh >> 3) & 1) ? -0.3 : 0); cx.lineWidth = Math.max(1, K * 0.8); cx.beginPath(); cx.arc(p.x * K, (p.y - 1) * K, 11 * K, 0, 6.283); cx.stroke(); cx.globalAlpha = 1; }
    if (S.np === 2) { cx.fillStyle = col; cx.font = 'bold ' + Math.round(6 * K) + 'px monospace'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.fillText('P' + (p.i + 1), p.x * K, (p.y + 14) * K); }
  }

  function hudText(cx, t, x, y, size, col, align) { cx.fillStyle = col; cx.font = '800 ' + Math.round(size * K) + 'px "M PLUS Rounded 1c", system-ui, sans-serif'; cx.textAlign = align || 'left'; cx.textBaseline = 'alphabetic'; cx.fillText(t, Math.round(x * K), Math.round(y * K)); }
  function jtext(cx, t, x, y, size, col, align) { cx.font = '800 ' + Math.round(size * K) + 'px "M PLUS Rounded 1c", system-ui, sans-serif'; cx.textAlign = align || 'center'; cx.textBaseline = 'alphabetic'; cx.lineJoin = 'round'; cx.lineWidth = Math.max(2, size * K * 0.26); cx.strokeStyle = 'rgba(8,8,40,.8)'; cx.strokeText(t, Math.round(x * K), Math.round(y * K)); cx.fillStyle = col; cx.fillText(t, Math.round(x * K), Math.round(y * K)); }
  const fmt = n => String(Math.floor(n));

  function drawHud(cx, S, view, L) {
    hudText(cx, L('スコア', 'SCORE'), 6, 10, 6, '#7fb4ff'); hudText(cx, fmt(S.score).padStart(7, '0'), 6, 19, 8, '#ffffff');
    hudText(cx, L('ハイ', 'HI'), W / 2, 10, 6, '#7fb4ff', 'center'); hudText(cx, fmt(Math.max(view.hi || 0, S.score)).padStart(7, '0'), W / 2, 19, 8, '#ffd75e', 'center');
    hudText(cx, S.mode === 'campaign' ? L('ステージ', 'STAGE') : L('ウェーブ', 'WAVE'), W - 6, 10, 6, '#7fb4ff', 'right');
    hudText(cx, String(S.mode === 'campaign' ? (S.o.level | 0) + 1 : S.wave), W - 6, 19, 8, '#ffffff', 'right');
    if (S.chain >= 2) { const m = Math.min(5, 1 + Math.floor((S.chain - 1) / 5)); const bo = S.boss && !S.boss.dead, w = (bo ? 40 : 60) * (S.ct / 110); hudText(cx, S.chain + L(' れんさ ', ' CHAIN ') + 'x' + m, bo ? W - 6 : W / 2, 30, bo ? 6 : 7, m >= 3 ? '#ffd75e' : '#ffffff', bo ? 'right' : 'center'); rect(cx, bo ? W - 46 : W / 2 - 30, 33, w, 1.5, '#5ef2c0'); }
    // lives (bases) bottom-left, powers bottom-right
    const lives = Math.max(0, S.inf ? 3 : S.lives - 1);
    const ic = spr('base', 0, '#5ec8ff', false);
    cx.save(); cx.globalAlpha = 0.9; for (let i = 0; i < Math.min(lives, 6); i++) { const m = PAD * K, w = ic.width - m * 2, h = ic.height - m * 2; cx.drawImage(ic, m, m, w, h, (6 + i * 15) * K, 309 * K, w * 0.8, h * 0.8); } cx.restore();
    if (S.inf) hudText(cx, '∞', 6, 316, 7, '#5ec8ff');
    let px = W - 6; const pl = S.pl[0];
    const tags = []; if (pl.spr > 0) tags.push([0, pl.spr / 900]); if (pl.rap > 0) tags.push([1, pl.rap / 900]); if (pl.prc > 0) tags.push([2, pl.prc / 700]); if (pl.sh > 0) tags.push([3, Math.min(1, pl.sh / 900)]); if (S.slow > 0) tags.push([4, S.slow / 480]);
    for (const t of tags) { px -= 14; const pw = LV.POWER[t[0]]; circle(cx, px + 5, 313, 4.5, '#10163a'); circle(cx, px + 5, 313, 3.8, pw.col); rect(cx, px, 319, 10 * t[1], 1, pw.col); }
    for (let i = 0; i < pl.bb; i++) { px -= 12; circle(cx, px + 5, 313, 4.5, '#ff9a5e'); hudText(cx, 'B', px + 5, 315.5, 5.5, '#10163a', 'center'); }
  }

  function banners(cx, S, view, L) {
    const sp = S.spec; if (!sp) return;
    if (S.phase === 'intro') {
      const a = Math.min(1, S.pt / 12, (E.INTRO - S.pt) / 14 + 0.4);
      cx.globalAlpha = Math.max(0, Math.min(1, a));
      jtext(cx, view.en ? sp.name.en : sp.name.ja, W / 2, 210, 12, sp.kind === 'boss' ? '#ff8fc4' : sp.kind === 'bonus' ? '#8ff0ff' : '#ffffff');
      if (sp.tip && S.pt > 10) { const lines = wrap(view.en ? sp.tip.en : sp.tip.ja, view.en ? 34 : 17); lines.forEach((ln, i) => jtext(cx, ln, W / 2, 226 + i * 11, 7.5, '#ffe9a8')); }
      if (sp.kind === 'bonus') jtext(cx, L('きらきらを とりまくれ！', 'Grab every gem!'), W / 2, 226, 8, '#8ff0ff');
      cx.globalAlpha = 1;
    } else if (S.phase === 'clear') {
      const cb = S.cb || { bonus: 0 };
      jtext(cx, L('ウェーブ クリア！', 'WAVE CLEAR!'), W / 2, 140, 14, '#ffd75e');
      if (S.pt > 20) jtext(cx, L('ボーナス ', 'BONUS ') + cb.bonus, W / 2, 158, 9, '#ffffff');
      if (S.pt > 36 && cb.perfect) jtext(cx, L('ノーダメージ！', 'PERFECT!'), W / 2, 174, 9, '#9bff7a');
    } else if (S.phase === 'over' && S.pt > 30) { jtext(cx, 'GAME OVER', W / 2, 150, 16, '#ff6a6a'); }
    else if (S.phase === 'done' && S.won) { jtext(cx, L('ステージ クリア！', 'STAGE CLEAR!'), W / 2, 150, 14, '#ffd75e'); }
    if (view.turn) { jtext(cx, view.turn, W / 2, 160, 14, '#ffffff'); }
  }
  function wrap(s, n) { const out = []; let cur = ''; for (const w of (s.indexOf(' ') > 0 ? s.split(' ') : s.split(''))) { const j = s.indexOf(' ') > 0 ? ' ' : ''; if ((cur + j + w).length > n) { out.push(cur); cur = w; } else cur = cur ? cur + j + w : w; } if (cur) out.push(cur); return out; }

  // ---------------------------------------------------------------- the frame
  function draw(cx, S, view, L) {
    L = L || ((a, b) => a);
    cx.save();
    cx.imageSmoothingEnabled = true;
    bg(cx, view, S);
    if (view.shake) cx.translate(Math.round((Math.sin(view.t * 3.1) * view.shake) * K * 0.5), Math.round((Math.cos(view.t * 2.7) * view.shake) * K * 0.5));
    for (const s of S.sh) drawShield(cx, s, view);
    // beam hazard
    if (S.bm) { const b = S.bm; if (b.t < 40) { cx.globalAlpha = ((b.t >> 2) & 1) ? 0.5 : 0.2; rect(cx, b.x - 0.5, 0, 1, 304, '#ff6a6a'); cx.globalAlpha = 1; } else if (b.t < 70) { { const w = (b.w + 14) * K, x = b.x * K, q = cx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); q.addColorStop(0, 'rgba(255,100,190,0)'); q.addColorStop(0.22, 'rgba(255,120,200,.75)'); q.addColorStop(0.36, '#ffffff'); q.addColorStop(0.64, '#ffffff'); q.addColorStop(0.78, 'rgba(255,120,200,.75)'); q.addColorStop(1, 'rgba(255,100,190,0)'); cx.fillStyle = q; cx.fillRect(x - w / 2, 0, w, 304 * K); } } }
    drawBoss(cx, S, view);
    for (const a of S.al) if (a.alive) drawAlien(cx, S, a, view);
    for (const m of S.mn) sprite(cx, spr('mini', (view.t >> 3) & 1, '#ffb3d9', m.fl > 0), m.x, m.y);
    if (S.sau) { sprite(cx, spr('saucer', 0, '#8ff0ff', false), S.sau.x, S.sau.y); cx.globalAlpha = 0.3 + 0.3 * Math.sin(view.t * 0.3); rect(cx, S.sau.x - 5, S.sau.y + 5, 10, 1, '#ffd75e'); cx.globalAlpha = 1; }
    for (const c of S.caps) drawCap(cx, c, view);
    for (const e of S.eb) drawEBullet(cx, e, view);
    for (const b of S.pb) { if (b.pr) shotArt(cx, '#ff6ab4', 3.4, 13, b.x, b.y); else shotArt(cx, '#ffe07a', 2.6, 8, b.x, b.y - 0.5); }
    for (const p of S.pl) drawPlayer(cx, S, p, view);
    // particles
    for (const p of P.parts) { cx.globalAlpha = Math.min(1, p.l / 8); const z = p.s * K * 1.15, X = p.x * K, Y = p.y * K; cx.fillStyle = p.c; cx.fillRect(X, Y, z, z); cx.fillStyle = 'rgba(255,255,255,.6)'; cx.fillRect(X, Y, z, z * 0.28); cx.fillStyle = 'rgba(10,6,50,.35)'; cx.fillRect(X, Y + z * 0.74, z, z * 0.26); }
    cx.globalAlpha = 1;
    for (const r of P.rings) { cx.strokeStyle = r.c; cx.globalAlpha = Math.max(0, 1 - r.r / 170); cx.lineWidth = K; cx.beginPath(); cx.arc(r.x * K, r.y * K, r.r * K, 0, 6.283); cx.stroke(); } cx.globalAlpha = 1;
    for (const t of P.texts) { cx.globalAlpha = Math.min(1, t.l / 14); jtext(cx, t.t, t.x, t.y, t.big ? 8.5 : 6.5, t.c); } cx.globalAlpha = 1;
    cx.restore();
    // un-shaken overlays
    cx.save();
    if (S.slow > 0) { cx.globalAlpha = 0.1; cx.fillStyle = '#7fb4ff'; cx.fillRect(0, 0, W * K, H * K); cx.globalAlpha = 1; }
    if (view.flash > 0) { cx.globalAlpha = Math.min(0.6, view.flash); cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W * K, H * K); cx.globalAlpha = 1; }
    if (S.boss && !S.boss.dead && S.boss.y > 10) { const b = S.boss; rect(cx, W / 2 - 62, 26, 124, 4, '#10163a'); rect(cx, W / 2 - 61, 27, 122 * Math.max(0, b.hp / b.mh), 2, b.ph >= 2 ? '#ff6a6a' : b.ph === 1 ? '#ffd75e' : '#9bff7a'); jtext(cx, view.en ? LV.BOSS[b.k].en : LV.BOSS[b.k].ja, W / 2, 40, 6.5, '#ffffff'); }
    if (S.spec && S.spec.kind === 'bonus' && S.phase === 'play') { rect(cx, 40, 28, 160, 3, '#10163a'); rect(cx, 41, 29, 158 * Math.max(0, S.bt / S.spec.lim), 1, '#8ff0ff'); }
    if (view.hud !== false) drawHud(cx, S, view, L);
    banners(cx, S, view, L);
    if (view.fx >= 1) {
      cx.globalAlpha = 0.16; cx.fillStyle = '#000'; for (let y = 0; y < H * K; y += 2 * K) cx.fillRect(0, y + K, W * K, Math.max(1, K * 0.7)); cx.globalAlpha = 1;
      const g = cx.createRadialGradient(W * K / 2, H * K / 2, H * K * 0.35, W * K / 2, H * K / 2, H * K * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); cx.fillStyle = g; cx.fillRect(0, 0, W * K, H * K);
    }
    cx.restore();
  }

  // small icons for menus: kind 'enemy' (i = type), 'base', 'saucer', 'cap' (i = power), 'boss' (i = k)
  function icon(canvas, kind, i, size) {
    const k0 = K; K = Math.max(2, Math.round((size || 40) / 14)); const g = canvas.getContext('2d'); g.imageSmoothingEnabled = true; g.clearRect(0, 0, canvas.width, canvas.height);
    let c = null;
    if (kind === 'enemy' && i === 8) c = gemSpr(false);
    else if (kind === 'enemy') c = spr(KIND[i], 0, LV.ENEMY[i].col, false); else if (kind === 'base') c = spr('base', 0, '#5ec8ff', false); else if (kind === 'saucer') c = spr('saucer', 0, '#8ff0ff', false);
    else if (kind === 'cap') { const pw = LV.POWER[i]; g.fillStyle = pw.col; g.beginPath(); g.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) / 2 - 2, 0, 6.283); g.fill(); g.fillStyle = '#10163a'; g.font = 'bold ' + Math.round(canvas.height * 0.55) + 'px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pw.g, canvas.width / 2, canvas.height / 2 + 1); K = k0; return; }
    else if (kind === 'boss') c = bossSpr(i, 0, false, false);
    if (c) { const m = (PAD - 1) * K, cw = c.width - m * 2, ch = c.height - m * 2, s = Math.min(canvas.width / cw, canvas.height / ch), w = cw * s, h = ch * s; g.drawImage(c, m, m, cw, ch, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h); }
    K = k0;
  }

  const API = { NIGHT, SPR, KIND, init, draw, onEvent, update, reset, icon, P, spr };
  root.InvadeArt = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
