// ペーパーウイング - art: everything is drawn with canvas vector calls, then cached on offscreen canvases (sprites, parallax tiles).
// A frame is mostly drawImage calls, so 400+ bullets stay cheap. Particles live here (view only, Math.random is fine); the sim never reads them.
(function (root) {
  'use strict';
  const E = root.ShmupEngine, Dt = root.ShmupData;
  const W = 480, H = 270, TAU = Math.PI * 2;
  let K = 2;                         // backing pixels per logical unit
  let V = false;                     // tall view: the world is turned a quarter so that the planes fly up the screen
  let spr = null, bgc = new Map();   // caches
  const BCOL = ['#ff5a6e', '#59a8ff', '#ffd23f', '#5fe08a'];     // red blue yellow green

  // ---------------------------------------------------------------- tiny draw kit
  const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * K); c.height = Math.ceil(h * K); const x = c.getContext('2d'); x.scale(K, K); return [c, x]; };
  function P(c, pts, fill, st, lw) { c.beginPath(); for (let i = 0; i < pts.length; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw || 1.2; c.lineJoin = 'round'; c.stroke(); } }
  function C(c, x, y, r, fill, st, lw) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw || 1.2; c.stroke(); } }
  function R(c, x, y, w, h, fill, st, rad) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, rad || 2); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = 1.2; c.stroke(); } }
  function L(c, x1, y1, x2, y2, col, lw) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw || 1.2; c.lineCap = 'round'; c.stroke(); }
  const TIN = '#c4ccd4', TIN2 = '#8e99a6', RUST = '#b5653a', RUST2 = '#7a3f22', INK = '#3b2f2a', YEL = '#ffd23f', RED = '#e0453a', BLUE = '#4f8fe0';
  // a die-cut paper sticker: soft light over the drawing, a white cut edge, a shadow on the page behind
  function sticker(w, h, fn, tint) {
    const [a, c] = mkCanvas(w, h); c.translate(w / 2, h / 2); fn(c); c.setTransform(K, 0, 0, K, 0, 0); c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(w * 0.25, h * 0.2, w * 0.75, h * 0.8); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,16,60,.34)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (tint) { c.fillStyle = tint; c.fillRect(0, 0, w, h); }
    const [m, x] = mkCanvas(w, h); x.drawImage(a, 0, 0, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h);
    const [o, z] = mkCanvas(w, h); z.shadowColor = 'rgba(16,10,40,.4)'; z.shadowBlur = 2.6 * K; z.shadowOffsetX = 1.2 * K; z.shadowOffsetY = 2.6 * K; z.drawImage(m, 0, 0, w, h); z.shadowColor = 'transparent';
    for (let i = 0; i < 12; i++) z.drawImage(m, Math.cos(i / 12 * TAU) * 1.5, Math.sin(i / 12 * TAU) * 1.5, w, h);
    z.drawImage(a, 0, 0, w, h); return { cv: o, w, h };
  }
  function sprite(w, h, fn) { const [cv, c] = mkCanvas(w, h); c.translate(w / 2, h / 2); fn(c); return { cv, w, h }; }

  // ---------------------------------------------------------------- player ships (paper planes facing right)
  const fold = (c, a, b, x0, x1) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const SHIPART = [
    c => { P(c, [[18, 0], [-15, -13], [-9, -1.5]], fold(c, '#cfe0f7', '#ffffff', -15, 16)); P(c, [[18, 0], [-15, 13], [-9, 1.5]], fold(c, '#a9c4ea', '#eaf2fd', -15, 16)); P(c, [[18, 0], [-9, -3], [-13, 0], [-9, 3]], '#7fa6dc'); P(c, [[18, 0], [-9, -3], [-13, 0]], '#dbe8fa'); c.strokeStyle = 'rgba(90,140,215,.45)'; c.lineWidth = 0.6; for (const k of [0.35, 0.6, 0.85]) for (const m of [-1, 1]) { c.beginPath(); c.moveTo(18 - 33 * k, m * 13 * k); c.lineTo(18 - 27 * k, m * 1.5 * k); c.stroke(); } L(c, -11, -9.5, -13.6, -12.2, '#ff6b6b', 1.6); L(c, -11, 9.5, -13.6, 12.2, '#ff6b6b', 1.6); },
    c => { P(c, [[19, 0], [-4, -4.5], [-17, -15], [-11, -2]], fold(c, '#ead2a0', '#fff9e8', -17, 17)); P(c, [[19, 0], [-4, 4.5], [-17, 15], [-11, 2]], fold(c, '#c9a466', '#f4e2ba', -17, 17)); P(c, [[-4, -4.5], [-17, -15], [-13.5, -7.5]], '#e0533f'); P(c, [[-4, 4.5], [-17, 15], [-13.5, 7.5]], '#b83a2c'); P(c, [[19, 0], [-11, -2], [-17, 0], [-11, 2]], '#fff4d8'); P(c, [[19, 0], [-11, 2], [-17, 0]], '#d9bb82'); P(c, [[19, 0], [10, -1.6], [10, 1.6]], '#e0533f'); C(c, 6, -0.6, 1.1, '#4a3420'); },
    c => { P(c, [[16, 0], [-3, -11], [-15, -7], [-9, 0]], fold(c, '#b9dc8a', '#fafff0', -15, 14)); P(c, [[16, 0], [-3, 11], [-15, 7], [-9, 0]], fold(c, '#8fbf60', '#dff0c0', -15, 14)); P(c, [[-3, -11], [-15, -7], [-8, -5]], '#ffd23f'); P(c, [[-3, 11], [-15, 7], [-8, 5]], '#e0a92a'); C(c, -1, 0, 4, '#ffe680', '#c9a020', 1); C(c, -1, 0, 1.7, '#fffbe0'); },
  ];
  function buildPlayerSprites() {
    spr.ship = SHIPART.map(f => sticker(44, 38, f));
    spr.opt = [0, 1, 2].map(i => sprite(14, 14, c => { if (i === 2) { C(c, 0, 0, 4.5, '#fff2a8', '#d9a82a'); C(c, 0, 0, 2, '#fff'); } else { P(c, [[5, 0], [-4, -4], [-2, 0], [-4, 4]], '#fff', '#6b7f99'); } }));
    spr.core = sprite(12, 12, c => { C(c, 0, 0, 3.4, '#fff', '#ff4060', 1.4); });
    const glow = (c, w, h, col) => { c.save(); c.scale(1, h / w); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-w, -w, w * 2, w * 2); c.restore(); };
    spr.shots = [
      sprite(26, 14, c => { glow(c, 12, 6, 'rgba(70,150,255,.75)'); R(c, -6, -1.9, 13, 3.8, '#fff', '#3f86ea', 1.9); }),
      sprite(28, 12, c => { glow(c, 13, 5, 'rgba(255,150,40,.7)'); P(c, [[10, 0], [-9, -2.1], [-6, 0], [-9, 2.1]], '#fff9e0', '#e0862a', 1); }),
      sprite(20, 14, c => { glow(c, 9, 6, 'rgba(255,80,60,.55)'); P(c, [[7, 0], [-6, -3.6], [-3, 0], [-6, 3.6]], '#fff', '#e0453a', 1.1); C(c, -6, 0, 1.6, '#ffb347'); }),
      sprite(18, 18, c => { glow(c, 9, 9, 'rgba(255,210,60,.8)'); C(c, 0, 0, 3.4, '#fffbe0', '#f0b020', 1); }),
    ];
    spr.charge = [0, 1].map(i => sprite(60, 60, c => { const r = i ? 22 : 14; const g = c.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, '#fff'); g.addColorStop(0.6, '#ffd36b'); g.addColorStop(1, 'rgba(255,120,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r + 4, 0, TAU); c.fill(); }));
  }

  // ---------------------------------------------------------------- bullets, items
  function buildBulletSprites() {
    spr.b = [];
    for (let k = 0; k < 4; k++) {
      spr.b[k] = [];
      for (let c = 0; c < 4; c++) {
        const col = BCOL[c];
        if (k === 0 || k === 1) { const r = k ? 5.5 : 3.6; spr.b[k][c] = sprite(r * 2 + 6, r * 2 + 6, x => { C(x, 0, 0, r + 2, 'rgba(40,10,50,.32)'); C(x, 0, 0, r + 1, '#fff'); C(x, 0, 0, r - 0.3, col); C(x, -r * 0.25, -r * 0.25, r * 0.35, 'rgba(255,255,255,.8)'); }); }
        else {
          spr.b[k][c] = [];
          for (let a = 0; a < 16; a++) spr.b[k][c][a] = sprite(16, 16, x => { x.rotate(a * TAU / 16); if (k === 2) { P(x, [[6, 0], [-5, -2.2], [-5, 2.2]], col, '#fff', 0.8); } else { P(x, [[6, 0], [-3, -3.2], [-6, 0], [-3, 3.2]], col, '#fff', 0.9); C(x, -5.5, 0, 1.6, '#ffd5a0'); } });
        }
      }
    }
    const IT = [['P', '#ff5a6e'], ['S', '#59a8ff'], ['O', '#ffd23f'], ['H', '#5fe08a'], ['B', '#c07cff']];
    spr.item = IT.map(it => sticker(30, 30, c => { C(c, 0, 0, 10, it[1]); C(c, 0, 0, 7.6, mixc(it[1], '#30204a', 0.18)); c.fillStyle = '#fff'; c.font = '800 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it[0], 0, 0.5); }));
  }

  // ---------------------------------------------------------------- the junk fleet. Facing left. (c is centered on the enemy)
  const ENART = {
    rivet: c => { C(c, 0, 0, 6.5, TIN, INK); C(c, -2, -1, 1.3, INK); C(c, 2, 2, 1.1, INK); P(c, [[6, -2], [11, -5], [11, 5], [6, 2]], RUST, INK); },
    gull: c => { P(c, [[-8, 0], [2, -4], [8, 0], [2, 4]], TIN, INK); P(c, [[0, -3], [-4, -13], [6, -4]], TIN2, INK); P(c, [[0, 3], [-4, 13], [6, 4]], TIN2, INK); P(c, [[-8, 0], [-13, 1], [-8, 2]], YEL, INK); C(c, -4, -1, 1, INK); },
    bolt: c => { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; } P(c, [[-6, 0], [-3, -5.5], [3, -5.5], [6, 0], [3, 5.5], [-3, 5.5]], TIN2, INK); C(c, 0, 0, 2.5, INK); L(c, 6, 0, 12, 0, RUST, 3); },
    pod: c => { R(c, -8, -2, 16, 12, RUST, RUST2, 2); R(c, -8, 1, 16, 2, '#d79b57'); R(c, -8, 6, 16, 2, '#d79b57'); C(c, 0, -8, 9, 'rgba(255,230,120,.95)', '#b08a20'); L(c, -7, -4, -5, -2, INK, 1); L(c, 7, -4, 5, -2, INK, 1); C(c, -3, -10, 2, 'rgba(255,255,255,.7)'); },
    spring: c => { for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(i * 3.2, 0, 2.2, 7, 0, 0, TAU); c.strokeStyle = TIN2; c.lineWidth = 1.8; c.stroke(); } R(c, -11, -3, 4, 6, RUST, INK, 1); R(c, 7, -3, 4, 6, RUST, INK, 1); },
    gear: c => { for (let i = 0; i < 10; i++) { c.save(); c.rotate(i * TAU / 10); R(c, 9, -2.6, 5, 5.2, TIN2, INK, 1); c.restore(); } C(c, 0, 0, 11, TIN, INK, 1.6); C(c, 0, 0, 4, RUST2, INK); L(c, -6, 0, 6, 0, TIN2, 1.2); L(c, 0, -6, 0, 6, TIN2, 1.2); },
    turret: c => { R(c, -7, 0, 14, 8, RUST2, INK, 2); C(c, 0, 0, 6.5, TIN, INK); R(c, -13, -2.5, 11, 5, TIN2, INK, 1.5); },
    kettle: c => { P(c, [[-10, 6], [-12, -2], [-6, -9], [6, -9], [11, -2], [9, 6]], RUST, RUST2, 1.6); R(c, -3, -13, 6, 4, TIN, INK, 1); P(c, [[-10, -1], [-17, -6], [-15, 0]], RUST, RUST2); C(c, 3, -1, 3.2, TIN, INK); L(c, 8, -6, 14, 0, INK, 1.8); },
    magnet: c => { c.beginPath(); c.arc(0, 0, 9, Math.PI * 0.6, Math.PI * 2.4); c.strokeStyle = RED; c.lineWidth = 6; c.stroke(); R(c, -12, 3, 6, 6, '#eee', INK, 1); R(c, 6, 3, 6, 6, '#eee', INK, 1); C(c, 0, -2, 1.4, YEL); },
    lamp: c => { P(c, [[-12, 0], [-5, -8], [6, -8], [6, 8], [-5, 8]], TIN2, INK); C(c, -9, 0, 4.2, '#fff4a8', INK); C(c, -9, 0, 7, 'rgba(255,240,150,.35)'); R(c, 6, -4, 8, 8, RUST, INK, 1); },
    spool: c => { R(c, -7, -7, 14, 3, RUST, INK, 1); R(c, -7, 4, 14, 3, RUST, INK, 1); R(c, -4, -4, 8, 8, '#e8d5a0', INK, 0); L(c, -4, -2, 4, -2, RED, 1.2); L(c, -4, 1, 4, 1, RED, 1.2); L(c, -4, 3, 4, 3, RED, 1.2); },
    umbrella: c => { c.beginPath(); c.arc(0, 0, 10, Math.PI * 0.5, Math.PI * 1.5); c.lineTo(0, 0); c.closePath(); c.fillStyle = BLUE; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); L(c, 0, 0, 12, 0, INK, 1.6); L(c, 0, -5, 9, 0, '#fff', 1); L(c, 0, 5, 9, 0, '#fff', 1); },
    crab: c => { R(c, -13, -8, 26, 16, RUST, RUST2, 5); R(c, -17, 4, 34, 5, TIN2, INK, 2); for (let i = -2; i <= 2; i++) C(c, i * 6.5, 11, 3, TIN, INK); P(c, [[-13, -2], [-23, -10], [-18, -12], [-12, -8]], RED, INK); P(c, [[13, -2], [21, -12], [14, -9]], RED, INK); C(c, -5, -3, 2.6, '#fff', INK); C(c, 5, -3, 2.6, '#fff', INK); C(c, -5, -3, 1, INK); C(c, 5, -3, 1, INK); },
    prop: c => { P(c, [[-7, 0], [0, -4], [7, 0], [0, 4]], RED, INK); C(c, 7, 0, 1.6, INK); P(c, [[-9, 0], [-14, -9], [-12, 0]], TIN, INK); P(c, [[-9, 0], [-14, 9], [-12, 0]], TIN, INK); L(c, -9, -10, -9, 10, 'rgba(60,60,60,.5)', 1.6); },
    mine: c => { for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); P(c, [[7, -2], [13, 0], [7, 2]], TIN2, INK, 1); c.restore(); } C(c, 0, 0, 8, RUST2, INK, 1.6); C(c, -2, -2, 2.6, RED); },
    cannon: c => { P(c, [[-26, -4], [-22, 8], [20, 10], [28, 0], [22, -6]], RUST, RUST2, 2); R(c, -12, -17, 22, 14, TIN2, INK, 3); R(c, -34, -2, 22, 6, TIN, INK, 2); R(c, -30, 6, 24, 4, TIN, INK, 2); C(c, 0, -10, 4, YEL, INK); for (let i = -2; i <= 2; i++) C(c, i * 9, 4, 2.2, TIN, INK); L(c, 18, -6, 18, -16, INK, 2); P(c, [[18, -16], [28, -13], [18, -10]], RED, INK, 1); },
    jelly: c => { c.beginPath(); c.arc(0, -1, 10, Math.PI, 0); c.lineTo(10, 3); c.lineTo(-10, 3); c.closePath(); c.fillStyle = 'rgba(255,170,220,.95)'; c.fill(); c.strokeStyle = '#a04a85'; c.lineWidth = 1.2; c.stroke(); for (let i = -2; i <= 2; i++) L(c, i * 4, 3, i * 4 + (i % 2 ? 2 : -2), 12, '#e07ac0', 1.6); C(c, -3, -3, 1.4, INK); C(c, 3, -3, 1.4, INK); },
    icicle: c => { P(c, [[-5, -11], [5, -11], [0, 12]], '#dff4ff', '#6aa7d6', 1.4); L(c, -1, -9, 0, 6, '#fff', 1.2); },
    rocket: c => { P(c, [[11, 0], [5, -5], [-9, -5], [-9, 5], [5, 5]], '#f2f2f2', INK); P(c, [[11, 0], [5, -5], [5, 5]], RED, INK); P(c, [[-9, -5], [-14, -9], [-6, -5]], BLUE, INK); P(c, [[-9, 5], [-14, 9], [-6, 5]], BLUE, INK); C(c, -2, 0, 2.2, YEL, INK); P(c, [[-9, -2], [-18, 0], [-9, 2]], '#ff9f3a'); },
    wisp: c => { c.beginPath(); c.moveTo(-9, 2); c.quadraticCurveTo(-8, -13, 2, -12); c.quadraticCurveTo(10, -7, 9, 3); c.quadraticCurveTo(5, 12, 0, 7); c.quadraticCurveTo(-4, 12, -9, 2); c.fillStyle = 'rgba(170,230,255,.92)'; c.fill(); c.strokeStyle = '#4d86b8'; c.lineWidth = 1.2; c.stroke(); C(c, -3, -2, 1.5, INK); C(c, 3, -2, 1.5, INK); },
    wasp: c => { c.beginPath(); c.ellipse(0, 0, 8, 5, 0, 0, TAU); c.fillStyle = YEL; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); L(c, -2, -4, -2, 4, INK, 2); L(c, 3, -4, 3, 4, INK, 2); P(c, [[8, 0], [14, 0], [8, 2]], INK); P(c, [[-2, -4], [2, -11], [5, -4]], 'rgba(255,255,255,.7)', INK, 0.8); C(c, -6, -1, 1.3, INK); },
  };
  const BOSSART = [
    c => { R(c, -20, -22, 40, 40, RUST, RUST2, 6); R(c, -14, -34, 28, 14, TIN2, INK, 5); P(c, [[-14, -34], [0, -46], [14, -34]], RED, INK); C(c, -6, -26, 3, '#fff', INK); C(c, 6, -26, 3, '#fff', INK); R(c, -30, -12, 10, 26, TIN, INK, 3); R(c, 20, -12, 10, 26, TIN, INK, 3); R(c, -16, 18, 12, 14, TIN2, INK, 3); R(c, 4, 18, 12, 14, TIN2, INK, 3); for (let i = 0; i < 3; i++) C(c, -8 + i * 8, -2, 2.4, YEL, INK); L(c, 0, -2, 0, 14, INK, 2); P(c, [[24, -22], [46, -26], [46, -16]], TIN, INK); },
    c => { R(c, -34, -4, 60, 18, RUST, RUST2, 4); L(c, -4, -4, -4, -40, TIN2, 5); L(c, -4, -40, 30, -34, TIN2, 4); L(c, 30, -34, 30, -10, '#222', 1.6); P(c, [[24, -10], [36, -10], [30, 0]], YEL, INK); R(c, -30, -16, 16, 12, TIN, INK, 3); C(c, -22, -10, 3, '#9ae', INK); for (let i = 0; i < 4; i++) C(c, -26 + i * 14, 18, 5, INK, TIN2, 2); },
    c => { R(c, -22, -16, 44, 34, RUST2, INK, 6); R(c, -14, -34, 28, 20, TIN2, INK, 6); C(c, -6, -26, 4, YEL, INK); C(c, 7, -26, 4, YEL, INK); P(c, [[-22, -8], [-44, 4], [-40, 18], [-22, 10]], RUST, INK); P(c, [[22, -8], [44, -2], [42, 14], [22, 10]], TIN, INK); for (let i = 0; i < 5; i++) { C(c, -14 + i * 7, 4, 2.4, TIN, INK); } P(c, [[-8, 18], [-14, 32], [-2, 32]], TIN2, INK); P(c, [[8, 18], [2, 32], [14, 32]], TIN2, INK); },
    c => { for (let i = 0; i < 14; i++) { c.save(); c.rotate(i * TAU / 14); R(c, 22, -3.4, 8, 6.8, '#d8b24a', INK, 1); c.restore(); } C(c, 0, 0, 24, '#e6c45a', INK, 2); C(c, 0, 0, 14, RUST2, INK); C(c, 0, 0, 7, '#ffe9a0', INK); P(c, [[-8, -34], [0, -44], [8, -34], [4, -26], [-4, -26]], '#ffd23f', INK); L(c, -14, 0, 14, 0, INK, 1.6); L(c, 0, -14, 0, 14, INK, 1.6); },
    c => { C(c, 0, 12, 20, '#f4fbff', '#6aa7d6', 2); C(c, 0, -14, 14, '#f4fbff', '#6aa7d6', 2); C(c, -5, -17, 2.2, INK); C(c, 5, -17, 2.2, INK); P(c, [[0, -14], [-12, -11], [0, -9]], '#ff9f3a', INK); R(c, -16, -32, 32, 7, BLUE, INK, 2); R(c, -10, -42, 20, 11, BLUE, INK, 2); L(c, -20, 8, -34, -2, INK, 2.4); L(c, 20, 8, 34, -2, INK, 2.4); for (let i = 0; i < 3; i++) C(c, 0, 4 + i * 8, 1.8, INK); },
    c => { c.beginPath(); c.ellipse(0, 18, 30, 8, 0, 0, TAU); c.fillStyle = '#6a4aa0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); P(c, [[-30, 14], [0, -40], [30, 14]], '#c04a7a', INK, 2); for (let i = -2; i <= 2; i++) L(c, i * 9, 14, i * 4, -30 + Math.abs(i) * 6, '#ffd5e5', 1.5); L(c, 0, -40, 0, -50, INK, 2); P(c, [[0, -50], [10, -47], [0, -44]], YEL, INK, 1); for (let i = -2; i <= 2; i++) { C(c, i * 10, 14, 2.4, YEL, INK); } L(c, -14, 18, -14, 32, TIN, 2); L(c, 14, 18, 14, 32, TIN, 2); P(c, [[-12, 28], [-20, 26], [-18, 36], [-10, 34]], '#f2e6d0', INK, 1); },
    c => { P(c, [[-30, 24], [-30, -10], [-16, -10], [-16, -22], [-6, -22], [-6, -34], [6, -34], [6, -22], [16, -22], [16, -10], [30, -10], [30, 24]], '#6a5a64', INK, 2); P(c, [[-14, -34], [-8, -48], [-2, -34], [2, -48], [8, -34], [14, -48], [18, -34]], '#ffd23f', INK, 1.5); R(c, -10, -20, 20, 14, '#2b2230', INK, 4); C(c, -4, -14, 2, '#ff5a6e'); C(c, 4, -14, 2, '#ff5a6e'); for (let i = -2; i <= 2; i++) R(c, i * 11 - 3, 8, 6, 12, RUST, INK, 1); C(c, 0, -2, 4, '#ffd23f', INK); },
  ];
  function buildEnemySprites() {
    spr.en = {};
    for (const id of Dt.EN_IDS) { const r = Dt.EN[id].r, s = Math.max(40, r * 2 + 40); spr.en[id] = [0, 1].map(f => sticker(s, s, ENART[id], f ? 'rgba(255,255,255,.6)' : null)); }
    spr.boss = BOSSART.map(fn => [0, 1].map(f => sticker(140, 140, fn, f ? 'rgba(255,255,255,.55)' : null)));
  }

  // ---------------------------------------------------------------- the world: a pop-up book. Cut paper flats with a shadow under each, built per theme when first shown.
  // Side view (landscape): sky + rows of flats at the bottom. Tall view (portrait): flats stacked all the way up, the plane climbs over them.
  const THEMES = {
    toysky: { sky: ['#5fbaf0', '#d6f1ff'], sun: '#fff3b8', hill: ['#a9dcc0', '#7cc79a', '#4ea878'], cloud: '#ffffff', ob: ['blocks', 'balloon', 'pinwheel', 'house'], bits: ['#ff8fa3', '#ffd66b', '#8fd3ff'] },
    harbor: { sky: ['#ff9a6b', '#ffe3b5'], sun: '#fff0c4', hill: ['#8fb9cf', '#5f95b8', '#3b6f98'], wave: 1, cloud: '#fff2e2', ob: ['ship', 'lighthouse', 'crane', 'ship'], bits: ['#ffffff', '#ffe9c4'] },
    scrap: { sky: ['#c98d58', '#f6dcae'], sun: '#ffe7b0', hill: ['#cba279', '#a77a55', '#7d5539'], cloud: '#f3dfc2', ob: ['tires', 'cog', 'pipe', 'robot'], bits: ['#ffd08a', '#ffb060'] },
    factory: { sky: ['#5a7fb0', '#d3e4f4'], sun: '#f3f8ff', hill: ['#a3b7cf', '#7690b2', '#4f6a90'], cloud: '#eaf1f8', ob: ['plant', 'cog', 'plant', 'pipe'], bits: ['#dfe9f5', '#b9cbe0'] },
    frozen: { sky: ['#8fcdf2', '#f2fbff'], sun: '#ffffff', hill: ['#e6f5ff', '#c4e3f6', '#98c8e8'], cloud: '#ffffff', ob: ['pine', 'snowman', 'pine', 'igloo'], bits: ['#ffffff', '#ffffff'] },
    carnival: { sky: ['#1a1145', '#6b3488'], sun: '#ffe9a8', night: 1, hill: ['#5b3a8c', '#46286f', '#321a54'], cloud: '#7d58ad', ob: ['tent', 'wheel', 'tent', 'balloon'], bits: ['#ffe07a', '#ff9ad0', '#9fe0ff'] },
    castle: { sky: ['#2a1128', '#8a3a48'], sun: '#ffb38a', night: 1, hill: ['#6e3b52', '#50293e', '#341a2b'], cloud: '#7c4558', ob: ['tower', 'pine', 'tower', 'cog'], bits: ['#ff9a5c', '#ffc46b'] },
  };
  const rng = seed => { let s = (seed * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
  const hx3 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, t) => { const p = hx3(a), q = hx3(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const shade = (c, d, x, y) => { c.shadowColor = 'rgba(20,16,50,' + (0.16 + d * 0.05) + ')'; c.shadowBlur = d * 2.2 * K; c.shadowOffsetX = (x == null ? 0.6 : x) * d * K; c.shadowOffsetY = (y == null ? 1 : y) * d * K; }, flat = c => { c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0; };
  function cloud(c, x, y, s, col) { c.save(); c.translate(x, y); shade(c, 3); c.fillStyle = col; c.beginPath(); c.moveTo(-s, 0); c.arc(-s * 0.62, -s * 0.16, s * 0.3, Math.PI * 0.8, Math.PI * 1.6); c.arc(-s * 0.16, -s * 0.42, s * 0.42, Math.PI * 1.05, Math.PI * 1.85); c.arc(s * 0.4, -s * 0.28, s * 0.34, Math.PI * 1.3, Math.PI * 2.05); c.arc(s * 0.78, -s * 0.1, s * 0.22, Math.PI * 1.4, Math.PI * 0.45); c.lineTo(-s * 0.8, s * 0.1); c.closePath(); c.fill(); flat(c); c.clip(); c.fillStyle = 'rgba(90,120,180,.13)'; c.beginPath(); c.ellipse(0, s * 0.12, s * 1.1, s * 0.2, 0, 0, TAU); c.fill(); c.restore(); }
  // things that stand on a flat: base at (0,0), height about s
  const OB = {
    blocks: (c, s, r) => { const col = ['#ff8f7a', '#ffd166', '#7ab8ff', '#8fd694']; let y = 0; for (let i = 0; i < 3; i++) { const w = s * (0.42 - i * 0.05), x = (r() - 0.5) * s * 0.14, f = col[(i + (r() * 4 | 0)) % 4]; shade(c, 1.5); R(c, x - w / 2, y - w, w, w, f, null, w * 0.12); flat(c); R(c, x - w * 0.34, y - w * 0.84, w * 0.68, w * 0.68, 'rgba(255,255,255,.32)', null, w * 0.1); C(c, x, y - w / 2, w * 0.17, mixc(f, '#5a2a2a', 0.35)); y -= w; } },
    house: (c, s) => { shade(c, 1.5); R(c, -s * 0.3, -s * 0.5, s * 0.6, s * 0.5, '#fff3dc', null, 1); P(c, [[-s * 0.4, -s * 0.48], [0, -s * 0.86], [s * 0.4, -s * 0.48]], '#e8705f'); flat(c); R(c, -s * 0.08, -s * 0.26, s * 0.16, s * 0.26, '#8a5a44'); R(c, -s * 0.24, -s * 0.4, s * 0.12, s * 0.12, '#8fd3ff'); R(c, s * 0.12, -s * 0.4, s * 0.12, s * 0.12, '#8fd3ff'); },
    balloon: (c, s, r) => { const y = -s * 1.05, col = ['#ff8fa3', '#ffb84d', '#7ab8ff'][r() * 3 | 0]; shade(c, 2); c.beginPath(); c.moveTo(0, y + s * 0.5); c.bezierCurveTo(-s * 0.2, y + s * 0.36, -s * 0.42, y + s * 0.18, -s * 0.38, y - s * 0.06); c.arc(0, y - s * 0.06, s * 0.38, Math.PI, 0); c.bezierCurveTo(s * 0.42, y + s * 0.18, s * 0.2, y + s * 0.36, 0, y + s * 0.5); c.fillStyle = col; c.fill(); flat(c); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(0, y - s * 0.02, s * 0.14, s * 0.42, 0, 0, TAU); c.fill(); L(c, -s * 0.08, y + s * 0.42, -s * 0.07, y + s * 0.62, '#8a5a44', 0.8); L(c, s * 0.08, y + s * 0.42, s * 0.07, y + s * 0.62, '#8a5a44', 0.8); R(c, -s * 0.1, y + s * 0.6, s * 0.2, s * 0.14, '#b98050', null, 1.5); },
    pinwheel: (c, s) => { L(c, 0, 0, 0, -s * 0.6, '#b98050', 2); shade(c, 1.4); for (let i = 0; i < 4; i++) { c.save(); c.translate(0, -s * 0.6); c.rotate(i * Math.PI / 2 + 0.3); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.34, 0); c.quadraticCurveTo(s * 0.34, s * 0.24, 0, 0); c.fillStyle = ['#ff8f7a', '#ffd166', '#7ab8ff', '#8fd694'][i]; c.fill(); c.restore(); } flat(c); C(c, 0, -s * 0.6, s * 0.05, '#fff'); },
    ship: (c, s, r) => { const col = ['#e8604f', '#fff6e6', '#3f6f9f'][r() * 3 | 0]; shade(c, 1.6); P(c, [[-s * 0.55, -s * 0.24], [s * 0.6, -s * 0.24], [s * 0.42, s * 0.06], [-s * 0.42, s * 0.06]], col); P(c, [[-s * 0.02, -s * 0.28], [-s * 0.02, -s * 0.95], [-s * 0.42, -s * 0.28]], '#fffaf0'); P(c, [[s * 0.05, -s * 0.28], [s * 0.05, -s * 0.8], [s * 0.4, -s * 0.28]], '#ffe2b8'); flat(c); L(c, 0.02 * s, -s * 0.24, 0.02 * s, -s, '#7a5236', 1.6); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-s * 0.46, -s * 0.06, s * 0.95, s * 0.06); },
    lighthouse: (c, s) => { shade(c, 1.6); P(c, [[-s * 0.2, 0], [-s * 0.12, -s * 0.8], [s * 0.12, -s * 0.8], [s * 0.2, 0]], '#fffaf0'); flat(c); for (const k of [0.15, 0.45]) P(c, [[-s * (0.2 - k * 0.1), -s * k], [-s * (0.2 - (k + 0.15) * 0.1), -s * (k + 0.15)], [s * (0.2 - (k + 0.15) * 0.1), -s * (k + 0.15)], [s * (0.2 - k * 0.1), -s * k]], '#e8604f'); R(c, -s * 0.1, -s * 0.94, s * 0.2, s * 0.14, '#ffe07a'); P(c, [[-s * 0.15, -s * 0.94], [0, -s * 1.08], [s * 0.15, -s * 0.94]], '#c94a3c'); c.fillStyle = 'rgba(255,240,170,.4)'; c.beginPath(); c.moveTo(0, -s * 0.87); c.lineTo(-s * 0.9, -s * 1.05); c.lineTo(-s * 0.9, -s * 0.68); c.closePath(); c.fill(); },
    crane: (c, s) => { shade(c, 1.4); c.strokeStyle = '#e39a3c'; c.lineWidth = s * 0.08; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.95); c.lineTo(s * 0.62, -s * 0.8); c.moveTo(0, -s * 0.95); c.lineTo(-s * 0.26, -s * 0.8); c.stroke(); flat(c); L(c, s * 0.55, -s * 0.8, s * 0.55, -s * 0.42, '#5a4a40', 1); R(c, s * 0.42, -s * 0.44, s * 0.26, s * 0.18, '#d9624f', null, 1); R(c, -s * 0.16, -s * 0.1, s * 0.32, s * 0.12, '#8a5a34'); },
    tires: (c, s) => { for (const [x, y] of [[-0.2, -0.13], [0.2, -0.13], [0, -0.38], [0, -0.63]]) { shade(c, 1.3); c.beginPath(); c.ellipse(x * s, y * s, s * 0.22, s * 0.14, 0, 0, TAU); c.fillStyle = '#5a4a48'; c.fill(); flat(c); c.beginPath(); c.ellipse(x * s, y * s - s * 0.02, s * 0.1, s * 0.05, 0, 0, TAU); c.fillStyle = '#2f2628'; c.fill(); } },
    cog: (c, s, r) => { const y = -s * 0.36, q = s * 0.34; shade(c, 1.6); c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + r() * 0, k = (i % 4 < 2) ? q : q * 0.8; c.lineTo(Math.cos(a) * k, y + Math.sin(a) * k); } c.closePath(); c.fillStyle = '#c99a5c'; c.fill(); flat(c); C(c, 0, y, q * 0.56, '#a87840'); C(c, 0, y, q * 0.24, '#6e4a2a'); },
    pipe: (c, s) => { shade(c, 1.5); c.strokeStyle = '#8796a8'; c.lineWidth = s * 0.2; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-s * 0.3, 0); c.lineTo(-s * 0.3, -s * 0.4); c.quadraticCurveTo(-s * 0.3, -s * 0.66, 0, -s * 0.66); c.lineTo(s * 0.4, -s * 0.66); c.stroke(); flat(c); R(c, -s * 0.44, -s * 0.2, s * 0.28, s * 0.08, '#66768a'); R(c, s * 0.34, -s * 0.8, s * 0.09, s * 0.28, '#66768a'); },
    robot: (c, s) => { shade(c, 1.6); R(c, -s * 0.3, -s * 0.56, s * 0.6, s * 0.56, '#93a4b5', null, s * 0.08); flat(c); C(c, -s * 0.13, -s * 0.34, s * 0.08, '#ffe07a'); C(c, s * 0.13, -s * 0.34, s * 0.08, '#4a4048'); R(c, -s * 0.16, -s * 0.18, s * 0.32, s * 0.06, '#5f6f80'); L(c, 0, -s * 0.56, 0, -s * 0.76, '#5f6f80', 1.6); C(c, 0, -s * 0.78, s * 0.05, '#e8604f'); },
    plant: (c, s, r) => { shade(c, 1.6); P(c, [[-s * 0.5, 0], [-s * 0.5, -s * 0.42], [-s * 0.22, -s * 0.6], [-s * 0.22, -s * 0.42], [s * 0.06, -s * 0.6], [s * 0.06, -s * 0.42], [s * 0.5, -s * 0.42], [s * 0.5, 0]], '#c9705c'); R(c, s * 0.2, -s * 1.02, s * 0.15, s * 0.62, '#e6d8cc'); flat(c); R(c, s * 0.2, -s * 0.98, s * 0.15, s * 0.1, '#d95f50'); for (let i = 0; i < 4; i++) R(c, -s * 0.42 + i * s * 0.22, -s * 0.28, s * 0.12, s * 0.12, r() < 0.6 ? '#ffe39a' : '#7d95b5'); cloud(c, s * 0.42, -s * 1.12, s * 0.22, '#f4f7fb'); },
    pine: (c, s) => { R(c, -s * 0.05, -s * 0.16, s * 0.1, s * 0.16, '#8a6248'); for (let i = 0; i < 3; i++) { const y = -s * (0.12 + i * 0.25), w = s * (0.36 - i * 0.08); shade(c, 1.2); P(c, [[-w, y], [0, y - s * 0.42], [w, y]], ['#4f9a8a', '#5fae9a', '#72bfa8'][i]); flat(c); P(c, [[-w * 0.42, y - s * 0.24], [0, y - s * 0.42], [w * 0.42, y - s * 0.24], [w * 0.14, y - s * 0.2], [-w * 0.1, y - s * 0.26]], 'rgba(255,255,255,.88)'); } },
    snowman: (c, s) => { shade(c, 1.5); C(c, 0, -s * 0.22, s * 0.24, '#fff'); C(c, 0, -s * 0.56, s * 0.17, '#fff'); flat(c); R(c, -s * 0.14, -s * 0.86, s * 0.28, s * 0.16, '#5b7fc0', null, 2); C(c, -s * 0.06, -s * 0.58, s * 0.02, INK); C(c, s * 0.06, -s * 0.58, s * 0.02, INK); P(c, [[0, -s * 0.56], [s * 0.16, -s * 0.53], [0, -s * 0.51]], '#ff9f3a'); L(c, -s * 0.15, -s * 0.42, s * 0.15, -s * 0.42, '#e8604f', s * 0.06); },
    igloo: (c, s) => { shade(c, 1.5); c.beginPath(); c.arc(0, 0, s * 0.42, Math.PI, 0); c.fillStyle = '#fff'; c.fill(); flat(c); c.beginPath(); c.arc(s * 0.12, 0, s * 0.17, Math.PI, 0); c.fillStyle = '#7fb4d8'; c.fill(); c.strokeStyle = 'rgba(120,170,205,.6)'; c.lineWidth = 1; for (const k of [0.14, 0.27]) { c.beginPath(); c.moveTo(-Math.sqrt(0.1764 - k * k) * s, -k * s); c.lineTo(Math.sqrt(0.1764 - k * k) * s, -k * s); c.stroke(); } },
    tent: (c, s, r) => { const col = ['#ff6f9c', '#59b8d8', '#f0a43c'][r() * 3 | 0]; shade(c, 1.8); P(c, [[-s * 0.5, 0], [-s * 0.42, -s * 0.4], [0, -s * 0.85], [s * 0.42, -s * 0.4], [s * 0.5, 0]], '#fff1dc'); flat(c); for (const i of [-2, 0, 2]) P(c, [[i * s * 0.17 - s * 0.085, 0], [i * s * 0.15 - s * 0.07, -s * 0.4], [0, -s * 0.85], [i * s * 0.15 + s * 0.07, -s * 0.4], [i * s * 0.17 + s * 0.085, 0]], col); for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(i * s * 0.122, -s * 0.4, s * 0.061, 0, Math.PI); c.fillStyle = i % 2 ? '#fff1dc' : mixc(col, '#40204a', 0.25); c.fill(); } L(c, 0, -s * 0.85, 0, -s, '#ffe9b8', 1.4); P(c, [[0, -s], [s * 0.18, -s * 0.95], [0, -s * 0.9]], '#ffe07a'); },
    wheel: (c, s) => { const y = -s * 0.72, q = s * 0.55; L(c, 0, y, -s * 0.3, 0, '#8d6bc4', 3); L(c, 0, y, s * 0.3, 0, '#8d6bc4', 3); shade(c, 1.4); c.strokeStyle = '#d59be8'; c.lineWidth = 3; c.beginPath(); c.arc(0, y, q, 0, TAU); c.stroke(); flat(c); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, px = Math.cos(a) * q, py = y + Math.sin(a) * q; L(c, 0, y, px, py, 'rgba(213,155,232,.7)', 1); R(c, px - s * 0.06, py, s * 0.12, s * 0.12, ['#ffd166', '#ff8fa3', '#8fd3ff'][i % 3], null, 2); } C(c, 0, y, s * 0.07, '#ffe07a'); },
    tower: (c, s, r) => { shade(c, 1.8); R(c, -s * 0.2, -s * 0.8, s * 0.4, s * 0.8, '#8a5a70'); P(c, [[-s * 0.28, -s * 0.78], [0, -s * 1.2], [s * 0.28, -s * 0.78]], '#c9546a'); flat(c); for (let i = 0; i < 3; i++) { const lit = r() < 0.7; c.beginPath(); c.arc((i % 2 - 0.5) * s * 0.16, -s * (0.2 + i * 0.2), s * 0.05, Math.PI, 0); c.rect((i % 2 - 0.5) * s * 0.16 - s * 0.05, -s * (0.2 + i * 0.2), s * 0.1, s * 0.08); c.fillStyle = lit ? '#ffd27a' : '#4a2a40'; c.fill(); } L(c, 0, -s * 1.2, 0, -s * 1.34, '#ffe0c0', 1.2); P(c, [[0, -s * 1.34], [s * 0.18, -s * 1.28], [0, -s * 1.22]], '#ffb347'); },
  };
  // one flat across the page: a wavy or scalloped paper edge with things standing behind it. period = the width it repeats at
  function flatRow(c, w, y, amp, col, th, r, n, size, bottom) {
    const ph = r() * TAU, edge = x => y + Math.sin(x / w * TAU + ph) * amp + Math.sin(x / w * TAU * 3 + ph * 2) * amp * 0.35;
    for (let i = 0; i < n; i++) { const x = (i + 0.2 + r() * 0.6) * w / n, s = size * (0.75 + r() * 0.5), ob = OB[th.ob[(i + (r() * 4 | 0)) % 4]], q = 1 + (r() * 9000 | 0); for (const o of [-w, 0, w]) { if (x + o < -s * 1.3 || x + o > w + s * 1.3) continue; c.save(); c.translate(x + o, edge(x) + size * 0.1); ob(c, s, rng(q)); c.restore(); } }
    shade(c, 4, 0, -0.9); const g = c.createLinearGradient(0, y - amp, 0, bottom); g.addColorStop(0, mixc(col, '#ffffff', 0.16)); g.addColorStop(1, mixc(col, th.night ? '#120820' : '#3a5a70', 0.18)); c.fillStyle = g; c.beginPath(); c.moveTo(-20, bottom + 20); c.lineTo(-20, edge(-20));
    if (th.wave) { const m = Math.round(w / 24), u = w / m; for (let i = -1; i <= m; i++) c.arc(i * u + u / 2, edge(((i * u + u / 2) % w + w) % w), u / 2, Math.PI, 0); } else for (let x = -20; x <= w + 20; x += 6) c.lineTo(x, edge(x));
    c.lineTo(w + 20, bottom + 20); c.closePath(); c.fill(); flat(c);
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; if (!th.wave) { c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, edge(x) + 1); c.stroke(); }
    c.save(); c.clip(); c.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { c.fillStyle = i & 1 ? 'rgba(255,255,255,.16)' : 'rgba(20,30,60,.08)'; const x = r() * w, yy = y + amp * 1.3 + r() * (bottom - y); c.beginPath(); c.ellipse(x, yy, 7 + r() * 16, 2 + r() * 3, 0, 0, TAU); c.fill(); } c.restore();
  }
  function bits(c, w, h, th, r, n) { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = 1 + r() * 1.8; c.save(); c.translate(x, y); c.rotate(r() * 3); c.globalAlpha = 0.5 + r() * 0.35; c.fillStyle = th.bits[i % th.bits.length]; if (th === THEMES.frozen || th.night) C(c, 0, 0, s, c.fillStyle); else c.fillRect(-s, -s * 0.6, s * 2, s * 1.2); c.restore(); } }
  function buildTheme(id) {
    const th = THEMES[id], ti = Object.keys(THEMES).indexOf(id), w = V ? H : W, h = V ? W : H, sky = mkCanvas(w, h), s = sky[1], r = rng(ti * 17 + 5), layers = [], add = (sp, f) => { const [cv, c] = mkCanvas(w, h); f(c); layers.push({ cv, sp }); };
    const g = s.createLinearGradient(0, 0, 0, h); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]); s.fillStyle = g; s.fillRect(0, 0, w, h);
    const sx = w * (V ? 0.72 : 0.7), sy = h * (V ? 0.16 : 0.3); s.save(); s.translate(sx, sy); s.fillStyle = 'rgba(255,255,255,' + (th.night ? 0.05 : 0.13) + ')'; for (let i = 0; i < 16; i++) { s.rotate(TAU / 16); s.beginPath(); s.moveTo(0, 0); s.lineTo(700, -52); s.lineTo(700, 52); s.fill(); } for (const [q, a] of [[52, 0.2], [38, 0.4]]) { C(s, 0, 0, q, 'rgba(255,250,220,' + a + ')'); } shade(s, 2); C(s, 0, 0, 26, th.sun); flat(s); if (th.night) for (const [x, y, q] of [[-8, -6, 5], [7, 5, 4], [6, -10, 2.4]]) C(s, x, y, q, 'rgba(120,80,60,.14)'); s.restore();
    if (th.night) for (let i = 0; i < 60; i++) C(s, r() * w, r() * h * 0.8, 0.5 + r() * 0.9, 'rgba(255,245,210,' + (0.4 + r() * 0.5) + ')');
    const veil = (c, a) => { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = th.sky[1]; c.fillRect(0, 0, w, h); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
    if (V) { // flats stacked up the page, repeating every h
      const rows = 4, gap = h / rows, seeds = [0, 1, 2, 3].map(() => rng(1 + (r() * 9000 | 0)));
      add(0.32, c => { const q = seeds.map((_, i) => 100 + ti * 31 + i * 7); for (const o of [-h, 0, h]) for (let i = 0; i < rows; i++) flatRow(c, w, o + i * gap + 74, 9, th.hill[(i % 2) ? 0 : 1], th, rng(q[i]), 3, 46, o + i * gap + 74 + gap + 30); veil(c, th.night ? 0.12 : 0.34); });
      add(0.75, c => { for (let i = 0; i < 6; i++) { const y = (i + r() * 0.6) * h / 6, x = i & 1 ? r() * 40 : w - r() * 40, z = 30 + r() * 26; for (const o of [-h, 0, h]) cloud(c, x, y + o, z, th.cloud); } c.globalCompositeOperation = 'destination-in'; c.fillStyle = 'rgba(0,0,0,.8)'; c.fillRect(0, 0, w, h); });
    } else {
      add(0.14, c => { for (let i = 0; i < 6; i++) { const x = r() * w, y = 26 + r() * 96, z = 22 + r() * 26; for (const o of [-w, 0, w]) cloud(c, x + o, y, z, th.cloud); } flatRow(c, w, 196, 13, th.hill[0], th, r, 5, 40, h); veil(c, th.night ? 0.1 : 0.4); });
      add(0.42, c => { flatRow(c, w, 226, 9, th.hill[1], th, r, 4, 54, h); veil(c, th.night ? 0.05 : 0.2); });
      add(0.95, c => flatRow(c, w, 254, 5, th.hill[2], th, r, 0, 0, h));
    }
    add(1.35, c => bits(c, w, h, th, r, 22));
    // paper grain over the sky
    for (let i = 0; i < w * h / 60; i++) { s.fillStyle = i & 1 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,30,.03)'; s.fillRect(r() * w, r() * h, 1 + r() * 2, 0.7); }
    return { sky: sky[0], layers };
  }
  const bgFetch = id => { if (!bgc.has(id)) { if (bgc.size > 1) bgc.delete(bgc.keys().next().value); bgc.set(id, buildTheme(id)); } return bgc.get(id); };

  // ---------------------------------------------------------------- particles (view only)
  const PN = 280; const parts = []; for (let i = 0; i < PN; i++) parts.push({ a: 0, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, s: 2, c: '#fff', k: 0 });
  let pc = 0, lowQ = false;
  function emit(x, y, vx, vy, l, s, c, k) { for (let n = 0; n < PN; n++) { const p = parts[(pc + n) % PN]; if (p.a) continue; pc = (pc + n + 1) % PN; p.a = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = l; p.m = l; p.s = s; p.c = c; p.k = k || 0; return; } }
  const BOOM = ['#fff4b0', '#ffb347', '#ff7a5a', '#fffdf6', '#8fd3ff', '#c4ccd4'];
  function onEvent(e, view) {
    const f = lowQ ? 0.5 : 1;
    switch (e.t) {
      case 'boom': { const n = Math.min(26, Math.round((6 + e.s * 0.9) * f)); emit(e.x, e.y, -0.3, 0, 22, e.s * 1.1, 'rgba(255,255,255,.75)', 3); emit(e.x, e.y, 0, 0, 9, e.s * 1.5, '#ffdf80', 3); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, sp = 0.6 + Math.random() * (1.4 + e.s * 0.06); emit(e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp, 18 + Math.random() * 18, 2.6 + Math.random() * 3.4, BOOM[i % BOOM.length], 2); } emit(e.x, e.y, 0, 0, 14, e.s * 1.8, '#fff', 1); if (e.s >= 14) view.shake = Math.max(view.shake, 3); break; }
      case 'spark': emit(e.x, e.y, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, 14, 1.8, '#ffe680'); break;
      case 'die': for (let i = 0; i < 40 * f; i++) { const a = Math.random() * TAU, sp = 0.8 + Math.random() * 3; emit(e.x, e.y, Math.cos(a) * sp, Math.sin(a) * sp, 30 + Math.random() * 20, 3 + Math.random() * 4, i & 1 ? '#fff' : '#9fc0ee', 2); } view.shake = 8; view.flash = 1; break;
      case 'hit': view.shake = 5; break;
      case 'shield': emit(e.x, e.y, 0, 0, 22, 34, '#8fffb0', 1); break;
      case 'phase': emit(e.x, e.y, 0, 0, 40, 90, '#fff', 1); view.shake = 6; break;
      case 'bossdie': for (let i = 0; i < 6; i++) emit(e.x + (Math.random() - 0.5) * 50, e.y + (Math.random() - 0.5) * 50, 0, 0, 20 + i * 8, 20 + Math.random() * 30, '#ffd36b', 1); view.shake = 14; break;
      case 'pick': emit(e.x, e.y, 0, 0, 16, 22, '#fff', 1); break;
      case 'bomb': view.flash = 0.6; break;
    }
  }

  // ---------------------------------------------------------------- the frame
  function init(k, tall) { K = k || 2; V = !!tall; spr = {}; bgc.clear(); buildPlayerSprites(); buildBulletSprites(); buildEnemySprites(); }
  const FLAT = { gull: 1, prop: 1, rivet: 1, bolt: 1, lamp: 1, rocket: 1, turret: 1, spring: 1, umbrella: 1 }; // seen from above: these turn with the world, everything else stands upright in the tall view
  function up(c, s, x, y, a) { if (!V && !a) return img(c, s, x, y); c.save(); c.translate(x, y); c.rotate((V ? Math.PI / 2 : 0) + (a || 0)); c.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); c.restore(); }
  function img(c, s, x, y) { c.drawImage(s.cv, x - s.w / 2, y - s.h / 2, s.w, s.h); }
  function bgFor(S) { return STAGEBG[S.stage] || 'toysky'; }
  const STAGEBG = Dt.STAGES.map(s => s.bg);

  function draw(c, S, view, T) {
    const t = view.t;
    c.setTransform(K, 0, 0, K, 0, 0);
    const sx = view.shake > 0 ? (Math.random() - 0.5) * view.shake : 0, sy = view.shake > 0 ? (Math.random() - 0.5) * view.shake : 0, pw = V ? H : W, ph = V ? W : H;
    c.save(); c.translate(sx, sy);
    // background: the page and its flats, sliding at their own speeds
    const bg = bgFetch(view.bg || bgFor(S));
    if (!V || sx || sy || lowQ) c.drawImage(bg.sky, -8, -8, pw + 16, ph + 16); // in the tall view the first layer covers the page
    for (let i = 0; i < bg.layers.length; i++) {
      if (lowQ && i === 1) continue;
      const l = bg.layers[i];
      if (V) { const off = (t * l.sp) % ph; c.drawImage(l.cv, 0, off, pw, ph); c.drawImage(l.cv, 0, off - ph, pw, ph); }
      else { const off = (t * l.sp) % pw; c.drawImage(l.cv, -off, 0, pw, ph); c.drawImage(l.cv, pw - off, 0, pw, ph); }
    }
    if (V) c.transform(0, -1, 1, 0, 0, W); // world (x forward, y down) -> x up the screen, y to the right
    // items
    for (const it of S.itm) if (it.a) up(c, spr.item[it.k], it.x, it.y, Math.sin(t * 0.07 + it.x * 0.05) * 0.16);
    // lasers
    for (const l of S.las) if (l.a) {
      const tele = l.t < l.tele; c.save(); c.translate(l.x, l.y);
      c.rotate(Math.atan2(l.dy, l.dx));
      if (tele) { c.globalAlpha = 0.35 + 0.35 * Math.sin(l.t * 0.6); c.fillStyle = '#ff4060'; c.fillRect(0, -1, 600, 2); }
      else { const w = l.w; c.fillStyle = 'rgba(255,60,90,.35)'; c.fillRect(0, -w, 600, w * 2); c.fillStyle = '#fff'; c.fillRect(0, -w * 0.35, 600, w * 0.7); c.fillStyle = '#ff4060'; c.fillRect(0, -w * 0.5, 600, w * 0.15); c.fillRect(0, w * 0.35, 600, w * 0.15); }
      c.restore();
    }
    // enemies
    for (const e of S.ene) if (e.a) {
      if (e.boss) { up(c, spr.boss[e.bi][e.fl > 0 ? 1 : 0], e.x, e.y, Math.sin(t * 0.035) * 0.05); if (e.inv) { c.globalAlpha = 0.4 + 0.3 * Math.sin(t * 0.5); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, e.r + 8, 0, TAU); c.stroke(); c.globalAlpha = 1; } }
      else if (e.d.mv.k === 'fall' && e.inv) { c.globalAlpha = 0.5 + 0.4 * Math.sin(t * 0.5); c.fillStyle = '#ff4060'; c.fillRect(e.x - 2, 0, 4, 22); c.globalAlpha = 1; }
      else { const s = spr.en[e.type][e.fl > 0 ? 1 : 0], a = Math.sin(t * 0.08 + e.y0 * 0.3) * 0.09; if (FLAT[e.type]) { c.save(); c.translate(e.x, e.y); c.rotate(a); c.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); c.restore(); } else up(c, s, e.x, e.y, a); }
    }
    // player shots
    for (const s of S.sht) if (s.a) {
      if (s.k === 4) img(c, spr.charge[s.r > 15 ? 1 : 0], s.x, s.y);
      else if (s.k === 2) { c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.vy, s.vx)); c.drawImage(spr.shots[2].cv, -10, -7, 20, 14); c.restore(); }
      else img(c, spr.shots[s.k], s.x, s.y);
    }
    // player
    const p = S.p;
    if (S.phase !== 'over') {
      const blink = p.inv > 0 && p.dying === 0 && ((t >> 2) & 1) && S.phase !== 'clear';
      if (!blink) {
        for (let i = 0; i < S.opt; i++) { E.optPos(S, i, OPP); img(c, spr.opt[S.ship === 2 ? 2 : S.ship === 1 ? 1 : 0], OPP[0], OPP[1]); }
        // the dashed line a paper plane leaves in picture books
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); for (let i = 3; i < 26; i += 4) { const a = (p.hi - i + 64) & 63, b2 = (p.hi - i - 2 + 64) & 63; c.moveTo(p.hx[a] - 14 - i * 1.3, p.hy[a]); c.lineTo(p.hx[b2] - 14 - (i + 2) * 1.3, p.hy[b2]); } c.stroke();
        bank += (((S.in & 4) ? -1 : (S.in & 8) ? 1 : 0) - bank) * 0.2;
        c.save(); c.translate(p.x, p.y); c.rotate(bank * 0.14); c.scale(1, 1 - Math.abs(bank) * 0.26); c.drawImage(spr.ship[S.ship].cv, -22, -19, 44, 38); c.restore();
        if (S.shield > 0) { c.strokeStyle = 'rgba(120,255,170,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 18, 0, TAU); c.stroke(); if (S.shield > 1) { c.beginPath(); c.arc(p.x, p.y, 22, 0, TAU); c.stroke(); } }
        if (S.ship === 1 && p.charge > 6) { c.fillStyle = p.charge >= 60 ? '#ffe680' : 'rgba(255,255,255,.7)'; c.globalAlpha = 0.8; c.beginPath(); c.arc(p.x + 14, p.y, 2 + p.charge / 10, 0, TAU); c.fill(); c.globalAlpha = 1; }
      }
      if ((S.in & 64) || view.showCore) img(c, spr.core, p.x, p.y);
    }
    // bomb fx
    const b = S.bomb;
    if (b.t) {
      c.save(); c.globalAlpha = Math.max(0, 0.55 - b.t * 0.005);
      if (S.ship === 0) { c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(b.x, b.y, b.t * 7, 0, TAU); c.stroke(); c.strokeStyle = '#bcd9ff'; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.t * 7 - 10, 0, TAU); c.stroke(); }
      else if (S.ship === 1) { const hh = Math.min(80, 20 + b.t * 2); c.fillStyle = 'rgba(40,30,70,.7)'; c.fillRect(p.x, p.y - hh, W, hh * 2); }
      else { const g = c.createRadialGradient(p.x, p.y, 10, p.x, p.y, 72); g.addColorStop(0, 'rgba(255,250,200,.1)'); g.addColorStop(1, 'rgba(255,230,120,.6)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 72, 0, TAU); c.fill(); }
      c.restore();
    }
    // enemy bullets (on top so they stay readable)
    for (const bu of S.bul) if (bu.a) {
      if (bu.k < 2) img(c, spr.b[bu.k][bu.c], bu.x, bu.y);
      else { const ai = (Math.round(Math.atan2(bu.vy, bu.vx) / TAU * 16) + 16) & 15; img(c, spr.b[bu.k][bu.c][ai], bu.x, bu.y); }
    }
    // particles
    for (let i = 0; i < PN; i++) {
      const q = parts[i]; if (!q.a) continue;
      q.l--; if (q.l <= 0) { q.a = 0; continue; }
      q.x += q.vx; q.y += q.vy; q.vx *= 0.97; q.vy *= 0.97;
      const f = q.l / q.m; c.globalAlpha = f;
      if (q.k === 1) { c.strokeStyle = q.c; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, q.s * (1.3 - f), 0, TAU); c.stroke(); }
      else if (q.k === 3) { c.fillStyle = q.c; c.beginPath(); c.arc(q.x, q.y, q.s * (1.25 - f * 0.6), 0, TAU); c.fill(); }
      else if (q.k === 2) { c.globalAlpha = Math.min(1, f * 2.2); c.save(); c.translate(q.x, q.y); c.rotate(q.l * 0.16 + q.s * 9); c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(q.l * 0.21 + q.s))); c.fillStyle = q.c; c.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 0.8); c.restore(); }
      else { c.fillStyle = q.c; c.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s * f + 0.6, q.s * f + 0.6); }
    }
    c.globalAlpha = 1;
    c.restore();
    if (view.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(0.7, view.flash * 0.7) + ')'; c.fillRect(0, 0, pw, ph); view.flash -= 0.05; }
    if (view.shake > 0) view.shake = Math.max(0, view.shake - 0.8);
    if (view.hud !== false) hud(c, S, view, T || (s => s));
  }
  const OPP = [0, 0]; let bank = 0;

  function hud(c, S, view, T) { // paper labels in the corners; the tall view has its own places
    const w = V ? H : W, F = (n, q) => (q || 800) + ' ' + n + 'px "M PLUS Rounded 1c", sans-serif', card = (x, y, a, b) => { c.fillStyle = 'rgba(24,30,58,.5)'; c.beginPath(); if (c.roundRect) c.roundRect(x, y, a, b, 7); else c.rect(x, y, a, b); c.fill(); };
    c.textBaseline = 'alphabetic'; c.strokeStyle = 'rgba(20,16,44,.75)'; c.lineWidth = 3; c.lineJoin = 'round';
    const txt = (s, x, y, al, n, col) => { c.font = F(n || 11); c.textAlign = al || 'left'; c.strokeText(s, x, y); c.fillStyle = col || '#fff'; c.fillText(s, x, y); };
    const sc = String(S.score).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    card(5, 5, 92, 47); txt(sc, 11, 19, 'left', 13);
    const nl = Math.min(S.lives, 5), nb = Math.min(S.bombs, 6);
    for (let i = 0; i < nl; i++) c.drawImage(spr.ship[S.ship].cv, 8 + i * 12, 22, 18, 15.5); if (S.lives > 5) txt('+' + (S.lives - 5), 78, 34, 'left', 8);
    for (let i = 0; i < nb; i++) { C(c, 14 + i * 8, 43.5, 3, '#c07cff', '#fff', 0.9); }
    const bars = [[S.power, 4, '#ff5a6e'], [S.spd, 3, '#59a8ff'], [S.opt, 3, '#ffd23f']];
    for (let r = 0; r < 3; r++) for (let i = 0; i < bars[r][1]; i++) { c.fillStyle = i < bars[r][0] ? bars[r][2] : 'rgba(255,255,255,.22)'; c.fillRect(65 + i * 7, 39 + r * 4, 5.6, 2.8); }
    if (S.chain >= 2) { const mp = (100 + Math.min(S.chain, 100) * 4) / 100; card(w - 85, 5, 80, 31); txt('x' + mp.toFixed(1), w - 79, 21, 'left', 14, '#ffe07a'); txt(S.chain + ' ' + T('連鎖'), w - 10, 20, 'right', 9.5); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(w - 79, 27, 68, 3.4); c.fillStyle = '#ffd23f'; c.fillRect(w - 79, 27, 68 * S.chainT / 150, 3.4); }
    if (S.mode === 'daily' || S.mode === 'rush') txt((S.li + 1) + '/' + S.list.length, w - 9, 49, 'right');
    const e = S.boss, mid = V ? 170 : 116;
    if (e) { const d = Dt.BOSS[e.bi], bw = V ? w - 24 : 240, x = (w - bw) / 2, y = V ? 60 : 9, n = d.ph.length; card(x - 4, y - 4, bw + 8, 21); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, y, bw, 7); const g = c.createLinearGradient(0, y, 0, y + 7); g.addColorStop(0, e.inv ? '#eee' : '#ff9aa6'); g.addColorStop(1, e.inv ? '#999' : '#e02f4a'); c.fillStyle = g; c.fillRect(x, y, bw * Math.max(0, e.hp) / e.maxhp, 7); for (let i = 0; i < n; i++) { c.fillStyle = i <= e.bp ? '#ffd23f' : 'rgba(255,255,255,.3)'; c.fillRect(x + i * 10, y + 10, 8, 3); } }
    const title = (a, b, al) => { c.globalAlpha = al; const bw = 214, x = (w - bw) / 2; c.save(); c.translate(w / 2, mid); c.rotate(-0.025); c.shadowColor = 'rgba(10,8,30,.4)'; c.shadowBlur = 8 * K; c.shadowOffsetY = 3 * K; c.fillStyle = '#fffaf0'; P(c, [[-bw / 2, -25], [bw / 2, -25], [bw / 2 - 8, 0], [bw / 2, 25], [-bw / 2, 25], [-bw / 2 + 8, 0]], '#fffaf0'); c.shadowColor = 'transparent'; c.fillStyle = '#d9554a'; c.font = F(11); c.textAlign = 'center'; c.fillText(a, 0, -8); c.fillStyle = '#33415f'; let n = 16; c.font = F(n); while (n > 8 && c.measureText(b).width > bw - 34) c.font = F(--n); c.fillText(b, 0, 13); c.restore(); c.globalAlpha = 1; };
    if (S.phase === 'play' && S.sf < 140 && S.mode !== 'rush') { const st = Dt.STAGES[S.stage]; title('STAGE ' + (S.stage + 1), view.en ? st.en : st.ja, Math.min(1, (140 - S.sf) / 40)); }
    if (e && e.ti > 50) { const ph = Dt.BOSS[e.bi].ph[e.bp]; txt(view.en ? ph.en : ph.ja, w / 2, V ? 98 : 46, 'center', 13); }
  }

  function setLow(v) { lowQ = !!v; }
  function reset() { for (const q of parts) q.a = 0; }
  const api = { init, get tall() { return V; }, draw, onEvent, setLow, reset, THEMES, get K() { return K; }, sprites: () => spr, W, H, drawHud: hud };
  root.ShmupArt = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this);
