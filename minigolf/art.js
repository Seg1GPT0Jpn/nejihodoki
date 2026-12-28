// ころがし工房ゴルフ：絵（Canvas 2D）。作業台の上のミニゴルフ：緑のフェルト、木の定規のかべ、おがくず、インク、
// 真ちゅうの歯車、黄色い定規、ばね、銅のパイプ、鉛筆の旗。動かないものはホールごとに1枚の絵にして使い回す。
//   MinigolfArt.init({ MG })                 最初に1回
//   MinigolfArt.setTheme(dark)               作業台の色だけ変わる（フェルトは同じ）
//   MinigolfArt.view(hole, W, H, dpr, rotate) → v   画面の大きさに合わせた変換（rotate：縦長のホールを横にして描く）
//   MinigolfArt.frame(ctx, v, { G, t, aim, fx, ghost })   1枚描く
//   v.toScreen(x, y) / v.toWorld(px, py)     マス ↔ キャンバスの CSS px
(function (root) {
  'use strict';
  var MG = null, dark = true;
  var M = 0.55; // ホールのまわりの作業台の幅（マス）
  var PI2 = Math.PI * 2;
  var C = {
    benchL: ['#d9b98c', '#caa475', '#b88f5e'], benchD: ['#5a4029', '#4b3421', '#3b2918'],
    felt: '#3f9a52', felt2: '#358847', feltEdge: '#2a6e39', wall: '#e8c58c', wallSide: '#a8783e', wallInk: '#6a4a22',
    block: '#d7ad6c', blockTop: '#efcc8e', sand: '#e9d3a2', sandDot: '#c9a96a', ink: '#1c2350', inkHi: '#4a5aa8',
    slopeA: 'rgba(255,255,255,.10)', slopeB: 'rgba(0,0,0,.10)', arrow: 'rgba(255,255,255,.34)',
    brass: '#d8a23a', brassD: '#8a5e14', ruler: '#f2cf3a', rulerD: '#9a7a10', copper: '#c8743a', copperD: '#6e3612', spring: '#b9c4cc', springD: '#56606a',
  };
  function init(o) { MG = o.MG; }
  function setTheme(d) { dark = !!d; cache = null; }
  var cache = null; // { key, canvas }

  // ---------- 変換 ----------
  function view(hole, W, H, dpr, rotate) {
    var bb = MG.prep(hole).bb;
    var x0 = bb.x0 - M, y0 = bb.y0 - M, x1 = bb.x1 + M, y1 = bb.y1 + M;
    var hw = x1 - x0, hh = y1 - y0;
    var rot = !!rotate;
    var sw = rot ? hh : hw, sh = rot ? hw : hh;
    var s = Math.min(W / sw, H / sh);
    var ox = (W - sw * s) / 2, oy = (H - sh * s) / 2;
    // CSS px：rot のとき、ティー（下）が左へ、カップ（上）が右へ来る
    var m = rot ? [0, s, -s, 0, ox + y1 * s, oy - x0 * s] : [s, 0, 0, s, ox - x0 * s, oy - y0 * s];
    return {
      hole: hole, W: W, H: H, dpr: dpr, s: s, rot: rot, m: m, x0: x0, y0: y0, x1: x1, y1: y1, ox: ox, oy: oy, pw: sw * s, ph: sh * s,
      toScreen: function (x, y) { return { x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] }; },
      toWorld: function (px, py) { return rot ? { x: (py - m[5]) / s, y: -(px - m[4]) / s } : { x: (px - m[4]) / s, y: (py - m[5]) / s }; },
      // 画面の向き（CSS px の差）→ マスの向き
      dirWorld: function (dx, dy) { return rot ? { x: dy / s, y: -dx / s } : { x: dx / s, y: dy / s }; },
    };
  }
  function apply(ctx, v) { var d = v.dpr, m = v.m; ctx.setTransform(m[0] * d, m[1] * d, m[2] * d, m[3] * d, m[4] * d, m[5] * d); }

  // ---------- 小さな道具 ----------
  function path(ctx, P) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); }
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); }

  // ---------- 世界ごとの色と飾り ----------
  var BASE = C;
  // 工房の5つの段：フェルトの色がかわる
  var FELTS = [['#43a35a', '#378c4c', '#286b38'], ['#2f9a94', '#25827d', '#1a5f5c'], ['#3f72c4', '#335fa8', '#254782'], ['#b0485c', '#983a4d', '#6f2636'], ['#6a50b4', '#583f9c', '#3f2b75']];
  var WORLDS = {
    garden: { ground: ['#dfe3d2', '#c9cfba', '#aeb79c'], felt: '#6dbb63', felt2: '#58a552', feltEdge: '#3d7f3b', wall: '#a9c66a', wallSide: '#5f7d32', wallInk: '#48622a', block: '#c98a5a', blockTop: '#e6b184', blockSide: '#7d4a2a', ink: '#3a8fb8', inkHi: '#a9e4f5', inkEdge: '#7d8576', belt: '#5cb8dc', beltHi: '#d9f5ff', deco: ['cherry', 'cherry', 'lantern', 'rock', 'bush'], bits: ['#ffc4d8', '#ff9dbf', '#ffe3ec'], post: 'rock' },
    beach: { ground: ['#f6e2b0', '#ecd196', '#d9b672'], felt: '#f3dc9d', felt2: '#e9cc84', feltEdge: '#c9a254', wall: '#e9e0cf', wallSide: '#9c8a70', wallInk: '#8a7960', block: '#d8b68a', blockTop: '#f0d7b0', blockSide: '#94714a', ink: '#2aa7c8', inkHi: '#c4f7ff', inkEdge: '#f7fdff', sand: '#d9b877', sandDot: '#b8935a', belt: '#4fc3e0', beltHi: '#f2feff', deco: ['parasol', 'shell', 'star', 'palm', 'shell'], bits: ['#fff6dd', '#e8b98a', '#c7e8ee'], post: 'buoy' },
    snow: { ground: ['#eef6fd', '#dbe9f6', '#bfd6ec'], felt: '#f3f9ff', felt2: '#dfeefb', feltEdge: '#a6c4e2', wall: '#a7734a', wallSide: '#6a4226', wallInk: '#543219', block: '#b98558', blockTop: '#fdfeff', blockSide: '#754a2a', ink: '#2c5f96', inkHi: '#a8d4f7', inkEdge: '#e9f6ff', ice: '#aee0f7', deco: ['fir', 'fir', 'snowman', 'cabin', 'fir'], bits: ['#ffffff', '#ffffff', '#cfe4f7'], post: 'fir', arrow: 'rgba(40,90,150,.4)', slopeA: 'rgba(60,120,180,.2)' },
    desert: { ground: ['#f0b878', '#e2a05c', '#c58142'], felt: '#f7d49a', felt2: '#eec07c', feltEdge: '#c08a48', wall: '#d9a066', wallSide: '#8f5a2c', wallInk: '#744520', block: '#d9a066', blockTop: '#f3c890', blockSide: '#8f5a2c', ink: '#2f9c8f', inkHi: '#b4f0dc', inkEdge: '#5c8a4a', sand: '#d99f5c', sandDot: '#b87a3a', deco: ['cactus', 'pyramid', 'rock', 'cactus', 'palm'], bits: ['#ffe6b8', '#c98a4a', '#ffd9a0'], post: 'cactus', arrow: 'rgba(120,60,10,.35)' },
    fair: { ground: ['#251a52', '#1c1342', '#130c30'], felt: '#3b3a86', felt2: '#302f72', feltEdge: '#201f52', wall: '#ff7eb0', wallSide: '#a13a70', wallInk: '#ffe9a8', block: '#ffd166', blockTop: '#fff0b8', blockSide: '#b27a1c', ink: '#120a2c', inkHi: '#7a5ad0', inkEdge: '#ff9ad0', deco: ['tent', 'tent', 'wheel', 'balloons', 'stall'], bits: ['#ffe07a', '#ff9ad0', '#8fe3ff'], post: 'lamp', glow: '#ffd98a', bulbs: true, dark: true },
    sweets: { ground: ['#ffe1ec', '#ffcfe0', '#f7b3cc'], felt: '#fff0d6', felt2: '#ffe2b8', feltEdge: '#e0b27c', wall: '#8a5236', wallSide: '#512a18', wallInk: '#fff', block: '#ff9fb8', blockTop: '#ffd3de', blockSide: '#c25a7a', ink: '#b45a2c', inkHi: '#ffd9a0', inkEdge: '#7a3414', sand: '#fff7ee', sandDot: '#ffb3c8', belt: '#c7a0e8', beltHi: '#f8ecff', deco: ['lolly', 'donut', 'berry', 'lolly', 'candy'], bits: ['#ff8fb0', '#8fdcff', '#ffe07a', '#a8e68a'], post: 'macaron', arrow: 'rgba(160,80,40,.35)', slopeA: 'rgba(200,120,80,.2)', sprinkles: true },
    volcano: { ground: ['#3a2a30', '#2c1e24', '#1d1318'], felt: '#6b5a5e', felt2: '#5b4b50', feltEdge: '#3a2d32', wall: '#4a3c44', wallSide: '#1c1318', wallInk: '#ff8a4a', block: '#4a3c44', blockTop: '#7a6870', blockSide: '#1c1318', ink: '#ff6a1a', inkHi: '#ffe27a', inkEdge: '#8a1a08', sand: '#8a7a78', sandDot: '#5a4a4a', belt: '#4d5663', beltHi: '#ffc45a', deco: ['crag', 'crag', 'vent', 'crag', 'crystal'], bits: ['#ff9a4a', '#ffd27a', '#8a6a68'], post: 'crag', dark: true, lava: true },
    space: { ground: ['#0c1030', '#0a0c26', '#06071a'], felt: '#27346e', felt2: '#1e2959', feltEdge: '#141b40', wall: '#c6d2ea', wallSide: '#5b6890', wallInk: '#3fe0ff', block: '#a7b5d6', blockTop: '#e4ecfb', blockSide: '#515e86', ink: '#05050f', inkHi: '#6a4ad0', inkEdge: '#8a6aff', deco: ['planet', 'planet', 'sat', 'comet', 'crystal'], bits: ['#ffffff', '#bfe0ff', '#ffe9a8'], post: 'planet', glow: '#6fd8ff', dark: true, grid: true },
  };
  var WLIST = ['garden', 'beach', 'snow', 'desert', 'fair', 'sweets', 'volcano', 'space'], pals = {};
  function worldOf(h) { var c = +String(h.id).split('-')[0]; return c >= 23 ? WLIST[(c - 23) % 8] : ''; }
  function palette(h) {
    var c = +String(h.id).split('-')[0] || 1, w = worldOf(h), k = w || 't' + (c <= 3 ? 0 : c <= 7 ? 1 : c <= 12 ? 2 : c <= 17 ? 3 : 4);
    if (pals[k]) return pals[k];
    var o = {}, q; for (q in BASE) o[q] = BASE[q]; o.blockSide = '#8a5e2c'; o.deco = ['pencil', 'screw', 'eraser', 'pencil', 'shaving']; o.bits = null; o.inkEdge = '#0d1230'; o.post = 'bottle'; o.belt = '#8a97a6'; o.beltHi = '#eef4fa'; o.ice = '#bfeaff';
    if (w) for (q in WORLDS[w]) o[q] = WORLDS[w][q]; else { var f = FELTS[+k.charAt(1)]; o.felt = f[0]; o.felt2 = f[1]; o.feltEdge = f[2]; }
    o.world = w; return (pals[k] = o);
  }
  function blob(ctx, x, y, r, c, sx) { ctx.beginPath(); ctx.ellipse(x, y, r * (sx || 1), r, 0, 0, PI2); ctx.fillStyle = c; ctx.fill(); }
  function tri(ctx, a, b, c, d, e, f, col) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function box2(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  // 飾り：足もとが (0,0)、高さ およそ 1。画面の上が -y
  var DECO = {
    pencil: function (c, r) { c.rotate(r(0) * 6); box2(c, -0.95, -0.1, 1.5, 0.2, '#f2b632'); box2(c, -0.95, -0.1, 1.5, 0.07, '#ffd86a'); tri(c, 0.55, -0.1, 0.55, 0.1, 0.85, 0, '#f0d2a4'); tri(c, 0.74, -0.037, 0.74, 0.037, 0.85, 0, '#333'); box2(c, -1.08, -0.1, 0.14, 0.2, '#ef8a94'); },
    screw: function (c, r) { blob(c, 0, 0, 0.24, '#7d8891'); blob(c, -0.02, -0.03, 0.2, '#c9d2d9'); c.rotate(r(0) * 3); box2(c, -0.15, -0.03, 0.3, 0.06, '#5a646c'); },
    eraser: function (c, r) { c.rotate(r(0) * 6); box2(c, -0.45, -0.16, 0.9, 0.42, '#c9c9d4'); box2(c, -0.45, -0.24, 0.9, 0.42, '#fff'); box2(c, -0.1, -0.24, 0.55, 0.42, '#4a7fd6'); },
    shaving: function (c, r) { c.rotate(r(0) * 6); c.lineWidth = 0.09; c.strokeStyle = '#e8c08a'; c.beginPath(); for (var a = 0; a < 9; a += 0.4) c.lineTo(Math.cos(a) * a * 0.045, Math.sin(a) * a * 0.045); c.stroke(); },
    cherry: function (c, r) { box2(c, -0.09, -0.45, 0.18, 0.5, '#7d5440'); var k, P = [[-0.42, -0.7], [0.4, -0.72], [0, -0.5], [-0.2, -1.05], [0.25, -1.08]]; for (k = 0; k < 5; k++) blob(c, P[k][0], P[k][1] + 0.06, 0.42, '#e88aae'); for (k = 0; k < 5; k++) blob(c, P[k][0], P[k][1], 0.39, '#ffb9d2'); for (k = 0; k < 9; k++) blob(c, -0.5 + r(k) * 1, -1.2 + r(k + 9) * 0.6, 0.07, '#fff0f6'); },
    bush: function (c) { blob(c, -0.25, -0.15, 0.3, '#5c9a4a'); blob(c, 0.25, -0.13, 0.28, '#5c9a4a'); blob(c, 0, -0.3, 0.33, '#74b45c'); blob(c, -0.1, -0.4, 0.13, '#97cf78'); },
    lantern: function (c) { box2(c, -0.25, -0.12, 0.5, 0.14, '#8d9288'); box2(c, -0.08, -0.55, 0.16, 0.45, '#a9aea3'); box2(c, -0.2, -0.82, 0.4, 0.28, '#b9beb2'); box2(c, -0.11, -0.77, 0.22, 0.18, '#ffd98a'); tri(c, -0.4, -0.8, 0.4, -0.8, 0, -1.12, '#8d9288'); },
    rock: function (c) { blob(c, 0, -0.1, 0.27, '#8b9088', 1.5); blob(c, -0.05, -0.17, 0.22, '#aeb3a8', 1.5); blob(c, 0.35, 0, 0.14, '#9ba096', 1.4); },
    parasol: function (c, r) { box2(c, -0.03, -0.75, 0.06, 0.8, '#f5efe4'); var col = ['#ff7a6a', '#3fb6d6', '#ffc24a'][Math.floor(r(0) * 3)]; for (var k = 0; k < 8; k++) { c.beginPath(); c.moveTo(0, -0.8); c.ellipse(0, -0.75, 0.75, 0.45, 0, k * PI2 / 8, (k + 1) * PI2 / 8); c.closePath(); c.fillStyle = k % 2 ? '#fffaf0' : col; c.fill(); } blob(c, 0, -0.8, 0.05, '#fff'); },
    shell: function (c, r) { c.rotate(r(0) * 2 - 1); c.beginPath(); c.moveTo(0, 0.05); c.arc(0, -0.08, 0.27, Math.PI * 0.9, Math.PI * 2.1); c.closePath(); c.fillStyle = '#ffd3c0'; c.fill(); c.strokeStyle = '#e69a84'; c.lineWidth = 0.03; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(0, 0.04); c.lineTo(k * 0.11, -0.3); c.stroke(); } },
    star: function (c, r) { c.rotate(r(0) * 6); c.beginPath(); for (var k = 0; k < 10; k++) { var q = k % 2 ? 0.13 : 0.3; c.lineTo(Math.cos(k * PI2 / 10) * q, Math.sin(k * PI2 / 10) * q); } c.closePath(); c.fillStyle = '#ff9a5a'; c.fill(); blob(c, 0, 0, 0.06, '#ffc79a'); },
    palm: function (c) { c.strokeStyle = '#9c6b42'; c.lineWidth = 0.13; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.12, -0.5, 0, -0.95); c.stroke(); for (var k = 0; k < 7; k++) { c.save(); c.translate(0, -0.98); c.rotate(k * PI2 / 7 + 0.3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0.35, -0.24, 0.72, 0.03); c.quadraticCurveTo(0.35, -0.02, 0, 0); c.fillStyle = k % 2 ? '#3f9a58' : '#57b46a'; c.fill(); c.restore(); } blob(c, 0.05, -0.92, 0.07, '#7a4a28'); },
    fir: function (c, r) { box2(c, -0.07, -0.2, 0.14, 0.22, '#7a5236'); for (var k = 0; k < 3; k++) { var y = -0.14 - k * 0.32, w = 0.5 - k * 0.12; tri(c, -w, y, w, y, 0, y - 0.55, ['#2f7a5c', '#38896a', '#45997a'][k]); tri(c, -w * 0.55, y - 0.24, w * 0.55, y - 0.24, 0, y - 0.55, '#fff'); } },
    snowman: function (c) { blob(c, 0, -0.18, 0.3, '#d3e3f2'); blob(c, -0.02, -0.22, 0.28, '#fff'); blob(c, 0, -0.6, 0.2, '#fff'); box2(c, -0.16, -0.96, 0.32, 0.22, '#3f6fc0'); box2(c, -0.22, -0.77, 0.44, 0.06, '#3f6fc0'); blob(c, -0.07, -0.62, 0.025, '#333'); blob(c, 0.07, -0.62, 0.025, '#333'); tri(c, 0, -0.6, 0.2, -0.55, 0, -0.53, '#ff9a3a'); box2(c, -0.18, -0.46, 0.36, 0.07, '#e8604f'); },
    cabin: function (c) { box2(c, -0.45, -0.5, 0.9, 0.52, '#a8683e'); box2(c, -0.45, -0.34, 0.9, 0.04, '#8a5230'); box2(c, -0.45, -0.16, 0.9, 0.04, '#8a5230'); box2(c, -0.12, -0.36, 0.24, 0.38, '#5a3420'); box2(c, 0.2, -0.38, 0.16, 0.16, '#ffd98a'); tri(c, -0.62, -0.46, 0.62, -0.46, 0, -1, '#fff'); },
    cactus: function (c) { c.lineCap = 'round'; c.strokeStyle = '#3f8a56'; c.lineWidth = 0.27; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -0.85); c.stroke(); c.lineWidth = 0.17; c.beginPath(); c.moveTo(0, -0.35); c.lineTo(0.33, -0.35); c.lineTo(0.33, -0.65); c.moveTo(0, -0.5); c.lineTo(-0.32, -0.5); c.lineTo(-0.32, -0.75); c.stroke(); c.strokeStyle = '#6fb87e'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(-0.05, -0.05); c.lineTo(-0.05, -0.88); c.stroke(); blob(c, 0, -1, 0.09, '#ff7aa8'); },
    pyramid: function (c) { tri(c, -0.85, 0, 0.1, 0, 0, -1, '#f2c078'); tri(c, 0.1, 0, 0.85, 0, 0, -1, '#b97a3c'); c.strokeStyle = 'rgba(120,70,20,.25)'; c.lineWidth = 0.03; for (var k = 1; k < 5; k++) { c.beginPath(); c.moveTo(-0.85 * (1 - k / 5), -k / 5); c.lineTo(0.85 * (1 - k / 5), -k / 5); c.stroke(); } },
    tent: function (c, r) { var col = ['#ff5f93', '#3fb6d6', '#f0a43c'][Math.floor(r(0) * 3)], k; for (k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, -1.05); c.lineTo(-0.7 + k * 0.233, -0.5); c.lineTo(-0.6 + k * 0.2, 0); c.lineTo(-0.4 + k * 0.2, 0); c.lineTo(-0.467 + k * 0.233, -0.5); c.closePath(); c.fillStyle = k % 2 ? '#fff4e2' : col; c.fill(); } box2(c, -0.02, -1.3, 0.04, 0.26, '#fff0b8'); tri(c, 0.02, -1.3, 0.28, -1.22, 0.02, -1.13, '#ffe07a'); },
    wheel: function (c) { c.strokeStyle = '#9a7ad8'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(-0.3, 0); c.lineTo(0, -0.8); c.lineTo(0.3, 0); c.stroke(); c.strokeStyle = '#e4a4f0'; circle(c, 0, -0.8, 0.62); c.stroke(); for (var k = 0; k < 8; k++) { var a = k * PI2 / 8; c.lineWidth = 0.025; c.beginPath(); c.moveTo(0, -0.8); c.lineTo(Math.cos(a) * 0.62, -0.8 + Math.sin(a) * 0.62); c.stroke(); blob(c, Math.cos(a) * 0.62, -0.8 + Math.sin(a) * 0.62, 0.1, ['#ffd166', '#ff8fa3', '#8fd3ff', '#a8e68a'][k % 4]); } blob(c, 0, -0.8, 0.09, '#ffe07a'); },
    balloons: function (c) { [[-0.25, -0.9, '#ff7a9c'], [0.22, -0.98, '#5fc8f0'], [0, -1.25, '#ffd166']].forEach(function (b) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(0, 0); c.lineTo(b[0], b[1]); c.stroke(); c.beginPath(); c.ellipse(b[0], b[1], 0.21, 0.26, 0, 0, PI2); c.fillStyle = b[2]; c.fill(); blob(c, b[0] - 0.07, b[1] - 0.1, 0.05, 'rgba(255,255,255,.7)'); }); },
    stall: function (c) { box2(c, -0.45, -0.4, 0.9, 0.42, '#6a4a9c'); box2(c, -0.45, -0.7, 0.9, 0.3, '#ffe2a8'); for (var k = 0; k < 6; k++) { box2(c, -0.54 + k * 0.18, -0.95, 0.18, 0.28, k % 2 ? '#fff4e2' : '#ff5f93'); blob(c, -0.45 + k * 0.18, -0.67, 0.09, k % 2 ? '#fff4e2' : '#ff5f93'); } },
    lolly: function (c, r) { box2(c, -0.035, -0.6, 0.07, 0.62, '#fff'); var col = ['#ff6f9c', '#7ac8f0', '#a88af0', '#8fd66a'][Math.floor(r(0) * 4)]; blob(c, 0, -0.85, 0.36, col); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.08; c.beginPath(); for (var a = 0; a < 14; a += 0.4) c.lineTo(Math.cos(a) * a * 0.022, -0.85 + Math.sin(a) * a * 0.022); c.stroke(); },
    donut: function (c, r) { blob(c, 0, 0, 0.38, '#c98a4a'); blob(c, 0, -0.05, 0.36, r(0) < 0.5 ? '#ff9fc0' : '#7a4630'); blob(c, 0, -0.03, 0.13, '#f7b3cc'); for (var k = 0; k < 10; k++) { var a = k * PI2 / 10; box2(c, Math.cos(a) * 0.25 - 0.03, -0.05 + Math.sin(a) * 0.25, 0.07, 0.03, ['#fff', '#ffe07a', '#8fdcff'][k % 3]); } },
    berry: function (c) { c.beginPath(); c.moveTo(0, 0.05); c.bezierCurveTo(-0.45, -0.25, -0.35, -0.6, 0, -0.52); c.bezierCurveTo(0.35, -0.6, 0.45, -0.25, 0, 0.05); c.fillStyle = '#ee3f58'; c.fill(); for (var k = 0; k < 7; k++) blob(c, -0.2 + (k * 0.37 % 0.42), -0.42 + (k * 0.23 % 0.32), 0.022, '#ffe9a8'); tri(c, -0.22, -0.5, 0.22, -0.5, 0, -0.36, '#5aa84a'); tri(c, -0.12, -0.52, 0.12, -0.52, 0, -0.7, '#6cc05a'); },
    candy: function (c, r) { c.rotate(r(0) * 2 - 1); var col = ['#ff6f9c', '#7ac8f0', '#ffc24a'][Math.floor(r(1) * 3)]; tri(c, -0.2, 0, -0.5, -0.17, -0.5, 0.17, col); tri(c, 0.2, 0, 0.5, -0.17, 0.5, 0.17, col); blob(c, 0, 0, 0.23, col); blob(c, -0.06, -0.08, 0.07, 'rgba(255,255,255,.7)'); },
    crag: function (c, r) { tri(c, -0.55, 0.02, 0.5, 0.02, -0.05, -0.75 - r(0) * 0.4, '#2a1d24'); tri(c, -0.55, 0.02, -0.02, 0.02, -0.05, -0.75 - r(0) * 0.4, '#5a4850'); c.strokeStyle = '#ff7a2a'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(-0.15, 0); c.lineTo(-0.04, -0.22); c.lineTo(-0.12, -0.42); c.stroke(); },
    vent: function (c) { tri(c, -0.7, 0.02, 0.7, 0.02, 0, -1.1, '#4a3a42'); c.beginPath(); c.moveTo(-0.2, -0.75); c.lineTo(0.2, -0.75); c.lineTo(0.08, -0.4); c.lineTo(0.02, -0.15); c.lineTo(-0.08, -0.45); c.closePath(); c.fillStyle = '#ff7a2a'; c.fill(); blob(c, 0, -0.77, 0.08, '#ffe27a', 2.6); },
    crystal: function (c, r) { var col = r(0) < 0.5 ? ['#7ae8ff', '#2f9ac8'] : ['#c89aff', '#7a4ad0']; [[-0.2, 0.55], [0.18, 0.7], [0, 1]].forEach(function (q) { tri(c, q[0] - 0.14, 0, q[0], 0, q[0], -q[1], col[0]); tri(c, q[0], 0, q[0] + 0.14, 0, q[0], -q[1], col[1]); }); },
    planet: function (c, r) { var q = 0.3 + r(0) * 0.4, col = [['#ffb870', '#c2583a'], ['#8fe0d0', '#2f7a9c'], ['#e0a8ff', '#6a3ab8'], ['#ffe7a0', '#b88a3a']][Math.floor(r(1) * 4)], g = c.createRadialGradient(-q * 0.4, -q * 0.5, q * 0.1, 0, 0, q); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); blob(c, 0, 0, q, g); if (r(2) < 0.5) { c.strokeStyle = 'rgba(255,240,210,.7)'; c.lineWidth = 0.07; c.beginPath(); c.ellipse(0, 0, q * 1.7, q * 0.4, -0.4, 0.3, 2.85); c.stroke(); } },
    sat: function (c, r) { c.rotate(r(0) * 2 - 1); box2(c, -0.75, -0.16, 0.5, 0.32, '#3a6ad0'); box2(c, 0.25, -0.16, 0.5, 0.32, '#3a6ad0'); box2(c, -0.51, -0.16, 0.03, 0.32, '#9ac0ff'); box2(c, 0.49, -0.16, 0.03, 0.32, '#9ac0ff'); box2(c, -0.2, -0.2, 0.4, 0.4, '#e4ecfb'); blob(c, 0, 0, 0.1, '#ffcf5a'); },
    comet: function (c, r) { c.rotate(-0.6 + r(0) * 0.5); var g = c.createLinearGradient(0, 0, 1.6, 0); g.addColorStop(0, 'rgba(160,230,255,.8)'); g.addColorStop(1, 'rgba(160,230,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -0.12); c.lineTo(1.6, -0.25); c.lineTo(1.6, 0.25); c.lineTo(0, 0.12); c.fill(); blob(c, 0, 0, 0.14, '#fff'); },
  };
  // くい（球が当たる 丸いもの）の 見た目
  function drawPost(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(-Math.PI / 2);
    blob(ctx, 0.06, 0.14, r, 'rgba(0,0,0,.28)');
    var k = C.post, f = r / 0.27;
    if (k === 'buoy') { blob(ctx, 0, 0, r, '#fff'); ctx.save(); circle(ctx, 0, 0, r); ctx.clip(); box2(ctx, -r, -r, r * 2, r * 0.7, '#ff5a4a'); box2(ctx, -r, r * 0.35, r * 2, r, '#ff5a4a'); ctx.restore(); blob(ctx, 0, 0, r * 0.35, '#ffd23f'); }
    else if (k === 'lamp') { blob(ctx, 0, 0, r * 2.2, 'rgba(255,220,130,.16)'); blob(ctx, 0, 0, r, '#7a5aa8'); blob(ctx, 0, -0.06, r * 0.82, '#ffe9a8'); blob(ctx, -0.05, -0.1, r * 0.35, '#fff'); }
    else if (k === 'macaron') { blob(ctx, 0, 0.06, r, '#d95a86'); blob(ctx, 0, 0.01, r, '#fff4e2'); blob(ctx, 0, -0.05, r, '#ff9fc0'); blob(ctx, -r * 0.3, -0.05 - r * 0.35, r * 0.25, 'rgba(255,255,255,.6)'); }
    else if (k === 'planet') { var g = ctx.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.1, 0, 0, r); g.addColorStop(0, '#ffe3b0'); g.addColorStop(0.6, '#f08a5a'); g.addColorStop(1, '#8a2f5a'); blob(ctx, 0, 0, r * 1.5, 'rgba(255,170,120,.18)'); blob(ctx, 0, 0, r, g); ctx.strokeStyle = 'rgba(255,240,210,.8)'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.45, r * 0.38, -0.35, 0.2, 2.95); ctx.stroke(); }
    else if (k === 'bottle') { ctx.restore(); return false; }
    else { blob(ctx, 0, 0, r, k === 'fir' ? '#c5d9ec' : k === 'cactus' ? '#c58142' : k === 'crag' ? '#1c1318' : '#7d8576'); ctx.scale(f * 0.62, f * 0.62); ctx.translate(0, 0.16); (DECO[k] || DECO.rock)(ctx, hash); }
    ctx.restore(); return true;
  }
  function distPoly(P, x, y) { var b = 1e9; for (var i = 0; i < P.length; i++) { var a = P[i], c = P[(i + 1) % P.length], dx = c[0] - a[0], dy = c[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))), ex = a[0] + dx * u - x, ey = a[1] + dy * u - y; b = Math.min(b, Math.sqrt(ex * ex + ey * ey)); } return b; }
  // ホールの外：地面と飾り
  function drawGround(ctx, v) {
    var h = v.hole, s = v.s, B = C.ground || (dark ? C.benchD : C.benchL), i, a = v.toWorld(0, 0), b = v.toWorld(v.W, v.H), x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y), w = x1 - x0, hh = y1 - y0, W = C.world;
    var g = ctx.createRadialGradient((x0 + x1) / 2, (y0 + y1) / 2, 1, (x0 + x1) / 2, (y0 + y1) / 2, Math.max(w, hh) * 0.75); g.addColorStop(0, B[0]); g.addColorStop(1, W ? B[1] : B[2]); ctx.fillStyle = g; ctx.fillRect(x0 - 1, y0 - 1, w + 2, hh + 2);
    ctx.lineCap = 'round';
    if (!W) { ctx.lineWidth = 1.2 / s; for (i = 0; i < hh / 0.3; i++) { var gy = y0 + i * 0.3 + hash(i) * 0.2; ctx.strokeStyle = i % 3 ? B[1] : B[2]; ctx.globalAlpha = 0.55; ctx.beginPath(); for (var gx = x0; gx < x1 + 0.8; gx += 0.8) ctx.lineTo(gx, gy + Math.sin(gx * 0.7 + i) * 0.06); ctx.stroke(); } ctx.globalAlpha = 1; for (i = 0; i <= w / 3.2; i++) box2(ctx, x0 + i * 3.2 + 1, y0, 0.035, hh, 'rgba(0,0,0,.2)'); }
    else if (W === 'garden' || W === 'desert' || W === 'beach') { ctx.lineWidth = 0.045; ctx.strokeStyle = B[2]; ctx.globalAlpha = 0.5; for (i = 1; i < 40; i++) { ctx.beginPath(); if (W === 'garden') ctx.arc(x0 + w * 0.12, y0 + hh * 0.1, i * 0.42, 0, PI2); else for (gx = x0; gx < x1 + 0.4; gx += 0.4) ctx.lineTo(gx, y0 + i * 0.62 + Math.sin(gx * 0.9 + i * 0.8) * 0.16); ctx.stroke(); } ctx.globalAlpha = 1; }
    else if (W === 'sweets') { ctx.fillStyle = 'rgba(255,255,255,.3)'; for (i = 0; i < 40; i++) if (i % 2) ctx.fillRect(x0 + i * 0.7, y0, 0.7, hh); }
    else if (W === 'volcano') { ctx.lineCap = 'round'; for (var pass = 0; pass < 2; pass++) for (i = 0; i < 16; i++) { ctx.strokeStyle = pass ? '#ffb04a' : 'rgba(230,70,20,.55)'; ctx.lineWidth = pass ? 0.05 : 0.16; ctx.beginPath(); var cx = x0 + hash(i) * w, cy = y0 + hash(i + 40) * hh; ctx.moveTo(cx, cy); for (var q = 0; q < 5; q++) { cx += (hash(i * 9 + q) - 0.5) * 1.8; cy += (hash(i * 7 + q + 3) - 0.4) * 1.5; ctx.lineTo(cx, cy); } ctx.stroke(); } }
    else if (W === 'space') { for (i = 0; i < 5; i++) { var nx = x0 + hash(i + 5) * w, ny = y0 + hash(i + 15) * hh, nr = 3 + hash(i) * 4, ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr); ng.addColorStop(0, ['rgba(120,70,220,.4)', 'rgba(40,140,220,.32)', 'rgba(220,70,160,.25)'][i % 3]); ng.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = ng; ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2); } }
    if (C.bits) for (i = 0; i < w * hh * (W === 'space' ? 3 : W === 'garden' ? 1.6 : 1); i++) { ctx.globalAlpha = 0.4 + hash(i + 3) * 0.6; blob(ctx, x0 + hash(i * 1.3) * w, y0 + hash(i * 2.9) * hh, 0.02 + hash(i) * 0.05, C.bits[i % C.bits.length], W === 'garden' ? 1.6 : 1); } ctx.globalAlpha = 1;
    // 飾り（コースに かからない ところだけ。奥から 手前へ）
    var L = [], seed = 0; for (i = 0; i < h.id.length; i++) seed = seed * 31 + h.id.charCodeAt(i); seed %= 997;
    for (i = 0; i < 400 && L.length < w * hh / 9; i++) { var px = x0 + hash(seed + i * 1.7) * w, py = y0 + hash(seed + i * 3.3) * hh, sc = 0.75 + hash(seed + i) * 0.45, ux = v.rot ? 1 : 0, uy = v.rot ? 0 : 1; if (MG.inPoly(h.poly, px, py) || distPoly(h.poly, px, py) < 0.85 * sc || MG.inPoly(h.poly, px - ux * sc, py - uy * sc) || distPoly(h.poly, px - ux * sc, py - uy * sc) < 0.65 * sc || L.some(function (q) { return Math.abs(q[0] - px) < 1.25 && Math.abs(q[1] - py) < 1.25; })) continue; L.push([px, py, sc, i]); }
    L.sort(function (p, q) { return v.rot ? p[0] - q[0] : p[1] - q[1]; });
    L.forEach(function (q) { ctx.save(); ctx.translate(q[0], q[1]); if (v.rot) ctx.rotate(-Math.PI / 2); ctx.scale(q[2], q[2]); if (W !== 'space') blob(ctx, 0.08, 0.03, 0.17, 'rgba(0,0,0,.2)', 2.6); DECO[C.deco[Math.floor(hash(seed + q[3] * 5.1) * C.deco.length)]](ctx, function (k) { return hash(seed + q[3] * 2.3 + k * 11); }); ctx.restore(); });
  }
  // 動く 地面：流れる床・回る台・突風・引力
  function drawFlows(ctx, v, t) {
    var h = v.hole, P = MG.prep(h), i, k; if (!P.more) return;
    ctx.save(); path(ctx, h.poly); ctx.clip(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    P.belts.forEach(function (b, n) {
      var bb = b.bb, sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), ux = b.vx / sp, uy = b.vy / sp, water = C.world === 'garden' || C.world === 'beach';
      ctx.save(); path(ctx, b.p); ctx.clip(); ctx.fillStyle = C.belt; ctx.globalAlpha = water ? 0.92 : 1; ctx.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0); ctx.globalAlpha = 1;
      ctx.strokeStyle = C.beltHi; var ext = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0), cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, off = (t * sp) % 0.8;
      for (var d = -ext; d < ext; d += 0.8) for (var e = -ext; e <= ext; e += 0.8) { var x = cx + ux * (d + off) - uy * e, y = cy + uy * (d + off) + ux * e; if (x < bb.x0 - 0.4 || x > bb.x1 + 0.4 || y < bb.y0 - 0.4 || y > bb.y1 + 0.4) continue; ctx.globalAlpha = 0.65; ctx.lineWidth = 0.07; ctx.beginPath(); if (water) { ctx.moveTo(x - uy * 0.34, y + ux * 0.34); ctx.quadraticCurveTo(x + ux * 0.24, y + uy * 0.24, x + uy * 0.34, y - ux * 0.34); } else { ctx.moveTo(x - ux * 0.14 - uy * 0.2, y - uy * 0.14 + ux * 0.2); ctx.lineTo(x + ux * 0.08, y + uy * 0.08); ctx.lineTo(x - ux * 0.14 + uy * 0.2, y - uy * 0.14 - ux * 0.2); } ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.restore(); path(ctx, b.p); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.06; ctx.stroke();
    });
    P.discs.forEach(function (d) {
      ctx.save(); ctx.translate(d.x, d.y); blob(ctx, 0, 0, d.r + 0.05, 'rgba(0,0,0,.3)'); ctx.rotate(d.w * t);
      for (k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, d.r, k * PI2 / 12, (k + 1) * PI2 / 12); ctx.closePath(); ctx.fillStyle = k % 2 ? '#fff1dc' : ['#ff6f9c', '#ff6f9c', '#59b8e8'][k % 3]; ctx.fill(); }
      circle(ctx, 0, 0, d.r - 0.05); ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 0.1; ctx.stroke(); ctx.restore();
      var sg = d.w > 0 ? 1 : -1; ctx.strokeStyle = 'rgba(60,30,90,.6)'; ctx.lineWidth = 0.07; for (k = 0; k < 3; k++) { var a = d.w * t + k * PI2 / 3, a2 = a + sg * 0.7, q = d.r * 0.72; ctx.beginPath(); ctx.arc(d.x, d.y, q, Math.min(a, a2), Math.max(a, a2)); ctx.stroke(); var ex = d.x + Math.cos(a2) * q, ey = d.y + Math.sin(a2) * q, tx = -Math.sin(a2) * sg, ty = Math.cos(a2) * sg; ctx.beginPath(); ctx.moveTo(ex - tx * 0.15 - ty * 0.13, ey - ty * 0.15 + tx * 0.13); ctx.lineTo(ex + tx * 0.05, ey + ty * 0.05); ctx.lineTo(ex - tx * 0.15 + ty * 0.13, ey - ty * 0.15 - tx * 0.13); ctx.stroke(); }
    });
    P.winds.forEach(function (w, n) {
      var bb = w.bb, g = MG.gust(w, t), sp = Math.sqrt(w.gx * w.gx + w.gy * w.gy), ux = w.gx / sp, uy = w.gy / sp, wx = bb.x1 - bb.x0, wy = bb.y1 - bb.y0;
      ctx.save(); path(ctx, w.p); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,' + (0.1 + 0.16 * g) + ')'; ctx.fillRect(bb.x0, bb.y0, wx, wy);
      ctx.strokeStyle = '#fff'; for (i = 0; i < 9; i++) { var f = (t * 1.6 + hash(i + n) * 3) % 1.4 - 0.2, len = 0.35 + 0.9 * g, x = Math.abs(ux) > 0.5 ? bb.x0 + (ux > 0 ? f : 1 - f) * wx : bb.x0 + hash(i * 3) * wx, y = Math.abs(ux) > 0.5 ? bb.y0 + (i + 0.5) / 9 * wy : bb.y0 + (uy > 0 ? f : 1 - f) * wy; ctx.globalAlpha = g * 0.85; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - ux * len * 0.5 - uy * 0.12, y - uy * len * 0.5 + ux * 0.12, x - ux * len, y - uy * len); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.restore(); path(ctx, w.p); ctx.setLineDash([0.2, 0.2]); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 0.05; ctx.stroke(); ctx.setLineDash([]);
    });
    P.wells.forEach(function (w) {
      var pull = w[3] > 0; for (k = 0; k < 4; k++) { var f = ((t * 0.35 + k / 4) % 1), r = w[2] * (pull ? 1 - f : f); circle(ctx, w[0], w[1], Math.max(0.05, r)); ctx.strokeStyle = pull ? 'rgba(130,220,255,' + (0.55 * Math.min(1, f * 3) * (pull ? 1 : 1 - f)) + ')' : 'rgba(255,140,120,' + 0.6 * (1 - f) + ')'; ctx.lineWidth = 0.05; ctx.stroke(); }
      var g = ctx.createRadialGradient(w[0], w[1], 0, w[0], w[1], w[2]); g.addColorStop(0, pull ? 'rgba(110,190,255,.34)' : 'rgba(255,110,90,.36)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(w[0] - w[2], w[1] - w[2], w[2] * 2, w[2] * 2);
      if (!pull) { blob(ctx, w[0], w[1], 0.16, '#ff8a6a'); blob(ctx, w[0], w[1], 0.08, '#ffe0c8'); }
    });
    ctx.restore();
  }

  // ---------- 動かないもの（1枚の絵） ----------
  function layer(v, old, part) {
    var cv = old || document.createElement('canvas');
    cv.width = Math.max(1, Math.round(v.W * v.dpr)); cv.height = Math.max(1, Math.round(v.H * v.dpr));
    var ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    apply(ctx, v); drawStatic(ctx, v, part);
    return cv;
  }
  function staticLayer(v) {
    var key = v.hole.id + '|' + v.W + 'x' + v.H + '|' + v.dpr + '|' + v.rot + '|' + dark, more = MG.prep(v.hole).more;
    if (!cache || cache.key !== key) cache = { key: key, canvas: layer(v, cache && cache.canvas, more ? 1 : 0), top: more ? layer(v, cache && cache.top, 2) : null };
    return cache;
  }
  // part：1 = 地面まで、2 = かべから上（動く床を あいだに はさむため）、なし = 全部
  function drawStatic(ctx, v, part) {
    var h = v.hole, s = v.s, i, k, dn = v.rot ? [1, 0] : [0, 1], bb0 = MG.prep(h).bb; // dn：画面の 下の向き（かべの 厚みが 見える 側）
    if (part !== 2) {
    drawGround(ctx, v);
    // 影（コースの下）
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,' + (C.dark ? 0.7 : 0.45) + ')'; ctx.shadowBlur = 0.5 * s * v.dpr; ctx.shadowOffsetX = 0.08 * s * v.dpr; ctx.shadowOffsetY = 0.28 * s * v.dpr; path(ctx, h.poly); ctx.lineWidth = 0.4; ctx.lineJoin = 'round'; ctx.strokeStyle = ctx.fillStyle = C.wallSide; ctx.fill(); ctx.stroke(); ctx.restore();
    // フェルト：刈りあとの しま、やわらかい光、かべぎわの かげ
    var fg = ctx.createLinearGradient(bb0.x0, bb0.y0, bb0.x1, bb0.y1); fg.addColorStop(0, C.felt); fg.addColorStop(1, C.felt2);
    path(ctx, h.poly); ctx.fillStyle = fg; ctx.fill();
    ctx.save(); path(ctx, h.poly); ctx.clip();
    if (C.grid) { ctx.strokeStyle = 'rgba(110,190,255,.16)'; ctx.lineWidth = 0.03; for (i = 0; i < 18; i++) { ctx.beginPath(); ctx.moveTo(i * 0.75, 0); ctx.lineTo(i * 0.75, 18); ctx.moveTo(0, i * 0.95); ctx.lineTo(10, i * 0.95); ctx.stroke(); } }
    else for (i = 0; i < 18; i += 2) { ctx.fillStyle = C.world === 'fair' ? 'rgba(255,255,255,.045)' : 'rgba(255,255,255,.06)'; ctx.fillRect(bb0.x0, i * 0.95 + 0.3, bb0.x1 - bb0.x0, 0.95); }
    for (i = 0; i < 900; i++) { // けば（お菓子の世界は つぶチョコ）
      var fx = bb0.x0 + hash(i * 3.1) * (bb0.x1 - bb0.x0), fy = bb0.y0 + hash(i * 7.7) * (bb0.y1 - bb0.y0);
      if (C.sprinkles && i % 12 === 0) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(hash(i) * 6); ctx.globalAlpha = 0.55; box2(ctx, -0.07, -0.02, 0.14, 0.04, C.bits[i % C.bits.length]); ctx.restore(); }
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'; ctx.fillRect(fx, fy, 0.06, 0.06);
    }
    var lg = ctx.createRadialGradient(bb0.x0 + 2, bb0.y0 + 3, 0.5, 4.5, 7.5, 9); lg.addColorStop(0, 'rgba(255,255,255,.2)'); lg.addColorStop(1, 'rgba(0,0,40,.16)'); ctx.fillStyle = lg; ctx.fillRect(bb0.x0, bb0.y0, bb0.x1 - bb0.x0, bb0.y1 - bb0.y0);
    // 氷
    (h.ice || []).forEach(function (P, pi) { path(ctx, P); ctx.fillStyle = C.ice; ctx.fill(); ctx.save(); path(ctx, P); ctx.clip(); var b = MG.bbox(P); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineCap = 'round'; for (k = 0; k < 12; k++) { var x = b.x0 + hash(k + pi * 9) * (b.x1 - b.x0), y = b.y0 + hash(k * 3 + pi) * (b.y1 - b.y0), l = 0.3 + hash(k * 5) * 0.8; ctx.lineWidth = 0.03 + hash(k) * 0.06; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y - l * 0.7); ctx.stroke(); } ctx.restore(); path(ctx, P); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.08; ctx.stroke(); });
    // 坂：明るい縞と矢印（下る向き）
    (h.slopes || []).forEach(function (sl, si) {
      var gx = sl.g[0], gy = sl.g[1], gl = Math.sqrt(gx * gx + gy * gy) || 1, ux = gx / gl, uy = gy / gl;
      path(ctx, sl.p); ctx.fillStyle = C.felt2; ctx.fill();
      ctx.save(); path(ctx, sl.p); ctx.clip();
      var bb = MG.bbox(sl.p), cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2, ext = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0);
      for (var d = -ext; d < ext; d += 0.5) { // 等高線（坂の向きに直角）
        ctx.strokeStyle = C.slopeA; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.moveTo(cx + ux * d - uy * ext, cy + uy * d + ux * ext); ctx.lineTo(cx + ux * d + uy * ext, cy + uy * d - ux * ext); ctx.stroke();
      }
      ctx.strokeStyle = C.arrow; ctx.lineWidth = 0.09; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var ax = bb.x0 + 0.7; ax < bb.x1; ax += 1.4) for (var ay = bb.y0 + 0.65; ay < bb.y1; ay += 1.3) {
        var px = -uy, py = ux;
        ctx.beginPath();
        ctx.moveTo(ax - ux * 0.22 + px * 0.24, ay - uy * 0.22 + py * 0.24); ctx.lineTo(ax + ux * 0.1, ay + uy * 0.1); ctx.lineTo(ax - ux * 0.22 - px * 0.24, ay - uy * 0.22 - py * 0.24);
        ctx.stroke();
      }
      ctx.restore();
    });
    // おがくず
    (h.sand || []).forEach(function (P, si) {
      path(ctx, P); ctx.fillStyle = C.sand; ctx.fill();
      ctx.save(); path(ctx, P); ctx.clip();
      var bb = MG.bbox(P);
      for (k = 0; k < (bb.x1 - bb.x0) * (bb.y1 - bb.y0) * 40; k++) {
        ctx.fillStyle = k % 3 ? C.sandDot : '#f6e6c0';
        var sx = bb.x0 + hash(k * 1.7 + si * 99) * (bb.x1 - bb.x0), sy = bb.y0 + hash(k * 2.3 + si * 51) * (bb.y1 - bb.y0);
        ctx.fillRect(sx, sy, 0.09, 0.035);
      }
      ctx.restore();
      path(ctx, P); ctx.strokeStyle = 'rgba(120,90,40,.35)'; ctx.lineWidth = 0.05; ctx.stroke();
    });
    // インクだまり
    (h.ink || []).forEach(function (P) {
      path(ctx, P); ctx.fillStyle = C.ink; ctx.fill();
      ctx.save(); path(ctx, P); ctx.clip();
      var bb = MG.bbox(P), cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
      var g = ctx.createRadialGradient(cx - 0.3, cy - 0.4, 0.1, cx, cy, Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0));
      g.addColorStop(0, C.inkHi); g.addColorStop(1, 'rgba(10,12,40,0)'); ctx.globalAlpha = 0.6;
      ctx.fillStyle = g; ctx.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0); ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,30,.3)'; ctx.lineWidth = 0.34; path(ctx, P.map(function (q) { return [q[0] - dn[0] * 0.12, q[1] - dn[1] * 0.12]; })); ctx.stroke(); // ふちの 段
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 0.07; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx - 0.2, cy - 0.15, Math.min(0.6, (bb.x1 - bb.x0) / 4), Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
      ctx.restore();
      path(ctx, P); ctx.strokeStyle = C.inkEdge; ctx.lineWidth = C.world ? 0.12 : 0.06; ctx.lineJoin = 'round'; ctx.stroke();
    });
    // パイプの道すじ（うすく）
    (h.pipes || []).forEach(function (p) {
      ctx.setLineDash([0.18, 0.22]); ctx.strokeStyle = 'rgba(200,116,58,.35)'; ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.moveTo(p.a[0], p.a[1]); ctx.lineTo(p.b[0], p.b[1]); ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.restore();
    }
    if (part === 1) return;
    // 外わく：木の定規（目盛り）
    var wallW = 0.32;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.save(); path(ctx, h.poly); ctx.clip(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 0.35 * s * v.dpr; ctx.shadowOffsetX = 0.1 * s * v.dpr; ctx.shadowOffsetY = 0.22 * s * v.dpr; path(ctx, h.poly); ctx.strokeStyle = C.wallSide; ctx.lineWidth = wallW; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(dn[0] * 0.15, dn[1] * 0.15); path(ctx, h.poly); ctx.strokeStyle = C.wallSide; ctx.lineWidth = wallW + 0.06; ctx.stroke(); ctx.restore();
    path(ctx, h.poly); ctx.strokeStyle = C.wallSide; ctx.lineWidth = wallW + 0.06; ctx.stroke();
    path(ctx, h.poly); ctx.strokeStyle = C.wall; ctx.lineWidth = wallW; ctx.stroke();
    ctx.save(); ctx.translate(-dn[0] * 0.05, -dn[1] * 0.05); path(ctx, h.poly); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 0.07; ctx.stroke(); ctx.restore();
    if (C.world) wallTrim(ctx, h); else {
    ctx.strokeStyle = C.wallInk; ctx.lineWidth = 0.035;
    for (i = 0; i < h.poly.length; i++) {
      var a = h.poly[i], b = h.poly[(i + 1) % h.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
      var nx = -dy / L, ny = dx / L; // 外向き（多角形の向きによらず、線の真ん中から両側へ少し）
      for (var tt = 0.25; tt < L - 0.1; tt += 0.25) {
        var len = Math.round(tt * 4) % 4 === 0 ? 0.13 : 0.07;
        var mx = a[0] + dx * tt / L, my = a[1] + dy * tt / L;
        ctx.beginPath(); ctx.moveTo(mx + nx * 0.06, my + ny * 0.06); ctx.lineTo(mx + nx * (0.06 - len), my + ny * (0.06 - len)); ctx.stroke();
      }
    }
    }
    // 中のブロック（木の積み木）と板
    (h.blocks || []).forEach(function (P) {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 0.3 * s * v.dpr; ctx.shadowOffsetX = 0.12 * s * v.dpr; ctx.shadowOffsetY = 0.26 * s * v.dpr; path(ctx, P); ctx.fillStyle = C.blockSide; ctx.fill(); ctx.restore();
      for (var z = 6; z >= 0; z--) { ctx.save(); ctx.translate(dn[0] * 0.03 * z, dn[1] * 0.03 * z); path(ctx, P); ctx.fillStyle = C.blockSide; ctx.fill(); ctx.restore(); }
      var bb = MG.bbox(P), bg = ctx.createLinearGradient(bb.x0, bb.y0, bb.x1, bb.y1); bg.addColorStop(0, C.blockTop); bg.addColorStop(1, C.block);
      path(ctx, P); ctx.fillStyle = bg; ctx.fill(); ctx.save(); path(ctx, P); ctx.clip();
      if (!C.world || C.world === 'garden' || C.world === 'beach') { ctx.strokeStyle = 'rgba(120,70,30,.28)'; ctx.lineWidth = 0.03; for (var wy = bb.y0 + 0.12; wy < bb.y1; wy += 0.16) { ctx.beginPath(); ctx.moveTo(bb.x0, wy); ctx.lineTo(bb.x1, wy + 0.03); ctx.stroke(); } }
      else if (C.world === 'desert' || C.world === 'volcano' || C.world === 'space') { ctx.strokeStyle = C.world === 'space' ? 'rgba(40,60,120,.35)' : 'rgba(60,30,10,.3)'; ctx.lineWidth = 0.035; for (wy = Math.floor(bb.y0 / 0.4) * 0.4, k = 0; wy < bb.y1; wy += 0.4, k++) { ctx.beginPath(); ctx.moveTo(bb.x0, wy); ctx.lineTo(bb.x1, wy); for (var bx = Math.floor(bb.x0) + (k % 2) * 0.35; bx < bb.x1; bx += 0.7) { ctx.moveTo(bx, wy); ctx.lineTo(bx, wy + 0.4); } ctx.stroke(); } }
      else if (C.world === 'sweets') for (k = 0; k < (bb.x1 - bb.x0) * (bb.y1 - bb.y0) * 5; k++) blob(ctx, bb.x0 + hash(k * 3) * (bb.x1 - bb.x0), bb.y0 + hash(k * 5 + 2) * (bb.y1 - bb.y0), 0.04, '#fff');
      ctx.restore(); path(ctx, P); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.06; ctx.stroke();
    });
    (h.walls || []).forEach(function (W) {
      ctx.beginPath(); ctx.moveTo(W[0][0], W[0][1]); for (var j = 1; j < W.length; j++) ctx.lineTo(W[j][0], W[j][1]);
      ctx.strokeStyle = C.wallSide; ctx.lineWidth = 0.22; ctx.stroke(); ctx.strokeStyle = C.wall; ctx.lineWidth = 0.16; ctx.stroke();
    });
    // はね戸：うすい板と、通れる向きの矢印
    (h.gates || []).forEach(function (q) {
      var d = q.d * Math.PI / 180, ux = Math.cos(d), uy = Math.sin(d), mx = (q.a[0] + q.b[0]) / 2, my = (q.a[1] + q.b[1]) / 2;
      ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 0.14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(q.a[0] + 0.04, q.a[1] + 0.07); ctx.lineTo(q.b[0] + 0.04, q.b[1] + 0.07); ctx.stroke();
      ctx.strokeStyle = '#6fc3e8'; ctx.lineWidth = 0.1; ctx.setLineDash([0.16, 0.08]);
      ctx.beginPath(); ctx.moveTo(q.a[0], q.a[1]); ctx.lineTo(q.b[0], q.b[1]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(160,225,255,.9)'; ctx.lineWidth = 0.08;
      for (var gk = -1; gk <= 1; gk += 2) {
        var cx = mx + (q.b[0] - q.a[0]) * 0.25 * gk, cy = my + (q.b[1] - q.a[1]) * 0.25 * gk;
        ctx.beginPath(); ctx.moveTo(cx - ux * 0.2 - uy * 0.18, cy - uy * 0.2 + ux * 0.18); ctx.lineTo(cx + ux * 0.05, cy + uy * 0.05); ctx.lineTo(cx - ux * 0.2 + uy * 0.18, cy - uy * 0.2 - ux * 0.18); ctx.stroke();
      }
    });
    // インクびん（くい）
    (h.posts || []).forEach(function (q) {
      if (drawPost(ctx, q[0], q[1], q[2], v.rot)) return;
      var x = q[0], y = q[1], r = q[2];
      circle(ctx, x + 0.05, y + 0.08, r); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
      circle(ctx, x, y, r); ctx.fillStyle = '#2a3270'; ctx.fill();
      circle(ctx, x, y, r * 0.62); ctx.fillStyle = '#141a44'; ctx.fill();
      circle(ctx, x, y, r * 0.42); ctx.fillStyle = '#3a2a1a'; ctx.fill(); // ふた
      ctx.strokeStyle = 'rgba(190,205,255,.55)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(x, y, r * 0.82, Math.PI * 1.05, Math.PI * 1.5); ctx.stroke();
    });
    // ばね（上から見たコイル）
    (h.bumpers || []).forEach(function (q) {
      var x = q[0], y = q[1], r = q[2];
      if (C.world) { var jc = C.world === 'fair' ? ['#8fe3ff', '#2f8ad8'] : ['#a8f090', '#3fae5a'], jg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); jg.addColorStop(0, '#fff'); jg.addColorStop(0.35, jc[0]); jg.addColorStop(1, jc[1]); blob(ctx, x + 0.05, y + 0.13, r, 'rgba(0,0,0,.28)'); blob(ctx, x, y, r, jg); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.05; circle(ctx, x, y, r * 0.72); ctx.stroke(); return; }
      circle(ctx, x + 0.05, y + 0.08, r); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
      circle(ctx, x, y, r); ctx.fillStyle = C.springD; ctx.fill();
      for (var k2 = 0; k2 < 4; k2++) { circle(ctx, x - k2 * 0.02, y - k2 * 0.03, r * (0.92 - k2 * 0.2)); ctx.strokeStyle = k2 % 2 ? '#e8eef2' : C.spring; ctx.lineWidth = 0.07; ctx.stroke(); }
      circle(ctx, x, y, r * 0.2); ctx.fillStyle = '#e25a3a'; ctx.fill();
    });
    // パイプの口：入り口（暗い穴）と出口（矢印）
    (h.pipes || []).forEach(function (p, pi) {
      var hue = ['#c8743a', '#3a8ac8', '#8a5ac8'][pi % 3];
      circle(ctx, p.a[0], p.a[1], 0.42); ctx.fillStyle = C.copperD; ctx.fill();
      circle(ctx, p.a[0], p.a[1], 0.36); ctx.fillStyle = hue; ctx.fill();
      circle(ctx, p.a[0], p.a[1], 0.25); ctx.fillStyle = '#120a04'; ctx.fill();
      var d = p.d * Math.PI / 180, ux = Math.cos(d), uy = Math.sin(d);
      ctx.save(); ctx.translate(p.b[0], p.b[1]); ctx.rotate(d);
      ctx.fillStyle = C.copperD; ctx.fillRect(-0.55, -0.3, 0.5, 0.6);
      ctx.fillStyle = hue; ctx.fillRect(-0.5, -0.25, 0.45, 0.5);
      ctx.fillStyle = '#120a04'; ctx.fillRect(-0.1, -0.18, 0.1, 0.36);
      ctx.restore();
      ctx.strokeStyle = hue; ctx.lineWidth = 0.07; ctx.lineCap = 'round';
      var tx = p.b[0] + ux * 0.45, ty = p.b[1] + uy * 0.45;
      ctx.beginPath(); ctx.moveTo(tx - ux * 0.15 - uy * 0.15, ty - uy * 0.15 + ux * 0.15); ctx.lineTo(tx, ty); ctx.lineTo(tx - ux * 0.15 + uy * 0.15, ty - uy * 0.15 - ux * 0.15); ctx.stroke();
    });
    // ティー（足あとの印）
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.05;
    circle(ctx, h.tee[0], h.tee[1], 0.3); ctx.stroke();
    // カップ
    circle(ctx, h.cup[0], h.cup[1], MG.CUP_R + 0.04); ctx.fillStyle = '#d9e8d2'; ctx.fill();
    circle(ctx, h.cup[0], h.cup[1], MG.CUP_R); ctx.fillStyle = '#0c140c'; ctx.fill();
    circle(ctx, h.cup[0] + 0.05, h.cup[1] + 0.06, MG.CUP_R * 0.7); ctx.fillStyle = '#1e2a1c'; ctx.fill();
  }

  // 世界めぐりの かべの もよう：竹の節・ロープ・丸太・電球・板チョコ・割れ目・ランプ
  function wallTrim(ctx, h) {
    var w = C.world, n = 0; for (var i = 0; i < h.poly.length; i++) {
      var a = h.poly[i], b = h.poly[(i + 1) % h.poly.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, st = w === 'fair' || w === 'space' ? 0.62 : 0.5;
      for (var t = st / 2; t < L; t += st, n++) { var x = a[0] + ux * t, y = a[1] + uy * t;
        if (w === 'fair') { blob(ctx, x, y, 0.17, 'rgba(255,230,150,.25)'); blob(ctx, x, y, 0.075, ['#fff3b8', '#8fe3ff', '#ffd0e4'][n % 3]); }
        else if (w === 'space') { blob(ctx, x, y, 0.13, 'rgba(80,220,255,.3)'); blob(ctx, x, y, 0.05, C.wallInk); }
        else if (w === 'sweets') { box2(ctx, x - 0.05, y - 0.05, 0.1, 0.1, n % 2 ? '#ffd3de' : '#fff4e2'); }
        else { ctx.strokeStyle = C.wallInk; ctx.globalAlpha = w === 'volcano' ? 0.9 : 0.55; ctx.lineWidth = 0.04; ctx.beginPath(); var k = w === 'beach' ? 0.12 : w === 'volcano' ? (n % 3 - 1) * 0.12 : 0; ctx.moveTo(x - uy * 0.14 + ux * k, y + ux * 0.14 + uy * k); ctx.lineTo(x + uy * 0.14 - ux * k, y - ux * 0.14 - uy * k); if (w !== 'volcano' || n % 3 === 0) ctx.stroke(); ctx.globalAlpha = 1; }
      }
    }
  }

  // ---------- 動くもの ----------
  function drawGear(ctx, g, t) {
    var th = MG.gearAngle(g, t), n = g.n || g.arms || 4;
    ctx.save(); ctx.translate(g.x + 0.06, g.y + 0.1);
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    for (var k = 0; k < n; k++) { ctx.save(); ctx.rotate(th + k * PI2 / n); ctx.fillRect(0, -0.11, g.r, 0.22); ctx.restore(); }
    ctx.restore();
    ctx.save(); ctx.translate(g.x, g.y);
    for (var j = 0; j < n; j++) {
      ctx.save(); ctx.rotate(th + j * PI2 / n);
      ctx.fillStyle = C.brassD; ctx.fillRect(0, -0.11, g.r, 0.22);
      ctx.fillStyle = C.brass; ctx.fillRect(0, -0.08, g.r - 0.03, 0.16);
      ctx.fillStyle = 'rgba(255,240,190,.45)'; ctx.fillRect(0.3, -0.07, g.r - 0.4, 0.04);
      ctx.fillStyle = C.brassD; ctx.fillRect(g.r - 0.16, -0.15, 0.16, 0.3); // 先の歯
      ctx.restore();
    }
    // まん中の歯車
    ctx.rotate(th);
    ctx.fillStyle = C.brassD; ctx.beginPath();
    for (var q = 0; q < 20; q++) { var a = q * PI2 / 20, rr = q % 2 ? 0.42 : 0.52; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
    circle(ctx, 0, 0, 0.38); ctx.fillStyle = C.brass; ctx.fill();
    circle(ctx, 0, 0, 0.13); ctx.fillStyle = C.brassD; ctx.fill();
    ctx.restore();
  }
  function drawRuler(ctx, r, t) {
    var R = MG.rulerAt(r, t), dx = R.x2 - R.x1, dy = R.y2 - R.y1, L = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), w = MG.RULER_TH * 2 + 0.06;
    ctx.save(); ctx.translate(R.cx, R.cy); ctx.rotate(a);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(-L / 2 - 0.1 + 0.05, -w / 2 + 0.1, L + 0.2, w);
    ctx.fillStyle = C.rulerD; ctx.fillRect(-L / 2 - 0.12, -w / 2 - 0.02, L + 0.24, w + 0.04);
    ctx.fillStyle = C.ruler; ctx.fillRect(-L / 2 - 0.1, -w / 2, L + 0.2, w);
    ctx.strokeStyle = '#3a2c04'; ctx.lineWidth = 0.025;
    for (var x = -L / 2; x <= L / 2 + 0.001; x += 0.2) { var big = Math.round((x + L / 2) / 0.2) % 5 === 0; ctx.beginPath(); ctx.moveTo(x, -w / 2); ctx.lineTo(x, -w / 2 + (big ? w * 0.55 : w * 0.3)); ctx.stroke(); }
    ctx.restore();
  }
  function drawFlag(ctx, h, t, v) {
    // 鉛筆の旗（カップに立つ。球が近いと少しかたむく）
    var x = h.cup[0], y = h.cup[1];
    var up = v.rot ? { x: -1, y: 0 } : { x: 0, y: -1 }; // 画面の上の向き（マス）
    var side = v.rot ? { x: 0, y: -1 } : { x: 1, y: 0 };
    var L = 1.25, tx = x + up.x * L, ty = y + up.y * L;
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 0.06, y + 0.08); ctx.lineTo(tx + 0.3 * side.x + 0.06, ty + 0.3 * side.y + 0.08); ctx.stroke();
    ctx.strokeStyle = '#e8b420'; ctx.lineWidth = 0.1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + up.x * 0.15, y + up.y * 0.15); ctx.stroke();
    var wv = Math.sin(t * 3) * 0.06;
    ctx.fillStyle = '#e04848'; ctx.beginPath();
    ctx.moveTo(tx, ty); ctx.lineTo(tx + side.x * 0.62 + up.x * (-0.12 + wv), ty + side.y * 0.62 + up.y * (-0.12 + wv)); ctx.lineTo(tx - up.x * 0.34, ty - up.y * 0.34); ctx.closePath(); ctx.fill();
    circle(ctx, tx, ty, 0.07); ctx.fillStyle = '#f0a0a8'; ctx.fill();
  }
  function drawBall(ctx, x, y, sc) {
    var r = MG.BALL_R * (sc || 1);
    circle(ctx, x + 0.05, y + 0.08, r); ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.fill();
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#eef0ee'); g.addColorStop(1, '#b8bdb8');
    circle(ctx, x, y, r); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(60,70,60,.5)'; ctx.lineWidth = 0.02; ctx.stroke();
  }
  // 打つ前の目安：球から打つ向きへの点線（かべで1回はね返す）と、引っぱった帯
  function drawAim(ctx, v, G, aim) {
    var x = G.x, y = G.y, a = aim.a * Math.PI / 180, p = aim.p, ux = Math.cos(a), uy = Math.sin(a);
    var L = 0.7 + p * 3.3;
    // 引っぱった帯（反対側）
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * (0.3 + p * 1.4), y - uy * (0.3 + p * 1.4)); ctx.stroke();
    circle(ctx, x - ux * (0.3 + p * 1.4), y - uy * (0.3 + p * 1.4), 0.1); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
    // 点線（はね返り1回）
    var pts = ray(G.hole, x, y, ux, uy, L);
    var col = p < 0.5 ? 'rgba(255,255,255,.95)' : p < 0.8 ? '#ffe27a' : '#ff9a6a';
    ctx.fillStyle = col;
    var walked = 0, step = 0.24;
    for (var i = 0; i + 1 < pts.length; i++) {
      var A = pts[i], Bp = pts[i + 1], dx = Bp[0] - A[0], dy = Bp[1] - A[1], l = Math.sqrt(dx * dx + dy * dy);
      for (var d = (walked === 0 ? 0.32 : step - (walked % step)); d < l; d += step) {
        var f = 1 - (walked + d) / (L + 0.01);
        circle(ctx, A[0] + dx * d / l, A[1] + dy * d / l, 0.045 + 0.03 * f); ctx.fill();
      }
      walked += l;
    }
    var E = pts[pts.length - 1], P2 = pts[pts.length - 2], ex = E[0] - P2[0], ey = E[1] - P2[1], el = Math.sqrt(ex * ex + ey * ey) || 1;
    ex /= el; ey /= el;
    ctx.strokeStyle = col; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(E[0] - ex * 0.22 - ey * 0.15, E[1] - ey * 0.22 + ex * 0.15); ctx.lineTo(E[0], E[1]); ctx.lineTo(E[0] - ex * 0.22 + ey * 0.15, E[1] - ey * 0.22 - ex * 0.15); ctx.stroke();
  }
  // 動かないかべとの、まっすぐな線の当たり（はね返り1回まで）。目安なので歯車・定規は見ない
  function ray(h, x, y, ux, uy, L) {
    var P = MG.prep(h), pts = [[x, y]], R = MG.BALL_R;
    for (var bounce = 0; bounce < 2 && L > 0.01; bounce++) {
      var best = L, nx = 0, ny = 0;
      for (var i = 0; i < P.walls.length; i++) {
        var w = P.walls[i];
        // 線分の法線
        var wl = Math.sqrt(w.l2) || 1, wnx = -w.dy / wl, wny = w.dx / wl;
        var dn = ux * wnx + uy * wny; if (Math.abs(dn) < 1e-6) continue;
        if (dn > 0) { wnx = -wnx; wny = -wny; dn = -dn; }
        // 球の半径ぶん手前の線
        var dist = ((x - w.ax) * wnx + (y - w.ay) * wny - R) / -dn;
        if (dist < 0 || dist >= best) continue;
        var hx = x + ux * dist - wnx * R, hy = y + uy * dist - wny * R;
        var u = ((hx - w.ax) * w.dx + (hy - w.ay) * w.dy) / w.l2;
        if (u < 0 || u > 1) continue;
        best = dist; nx = wnx; ny = wny;
      }
      x += ux * best; y += uy * best; pts.push([x, y]); L -= best;
      if (L <= 0.01 || (!nx && !ny)) break;
      var vn = ux * nx + uy * ny; ux -= 2 * vn * nx; uy -= 2 * vn * ny;
    }
    if (pts.length < 2) pts.push([x + ux * 0.01, y + uy * 0.01]);
    return pts;
  }
  function drawFx(ctx, fx, t) {
    fx.forEach(function (f) {
      var k = (t - f.t0) / f.d; if (k < 0 || k > 1) return;
      if (f.k === 'ink') {
        for (var i = 0; i < 9; i++) { var a = i * PI2 / 9 + f.x, r = 0.15 + k * 0.7; circle(ctx, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 0.1 * (1 - k)); ctx.fillStyle = C.world ? C.ink : '#2a3480'; ctx.fill(); }
        circle(ctx, f.x, f.y, 0.2 + k * 0.4); ctx.strokeStyle = 'rgba(160,180,255,' + (0.7 * (1 - k)) + ')'; ctx.lineWidth = 0.05; ctx.stroke();
      } else if (f.k === 'ring') {
        circle(ctx, f.x, f.y, 0.2 + k * (f.r || 0.8)); ctx.strokeStyle = 'rgba(' + (f.c || '255,255,255') + ',' + (0.8 * (1 - k)) + ')'; ctx.lineWidth = 0.07; ctx.stroke();
      } else if (f.k === 'cup') {
        for (var j = 0; j < 14; j++) {
          var b = j * PI2 / 14 + j, rr = 0.2 + k * 1.6 * (0.6 + hash(j) * 0.6);
          ctx.fillStyle = ['#ffd24a', '#ff7a6a', '#7ad0ff', '#9ae07a', '#ffffff'][j % 5];
          ctx.globalAlpha = 1 - k; ctx.fillRect(f.x + Math.cos(b) * rr - 0.05, f.y + Math.sin(b) * rr - 0.05 + k * k * 0.6, 0.1, 0.14); ctx.globalAlpha = 1;
        }
      } else if (f.k === 'puff') {
        circle(ctx, f.x, f.y, 0.15 + k * 0.4); ctx.fillStyle = 'rgba(240,220,170,' + (0.6 * (1 - k)) + ')'; ctx.fill();
      }
    });
  }
  // スイッチ（赤いボタン。押すと緑）と扉（赤白のしましま。開くと点線だけ）
  function drawDoors(ctx, h, open) {
    (h.doors || []).forEach(function (P, i) {
      var on = open & (1 << i);
      if (on) { path(ctx, P); ctx.strokeStyle = 'rgba(255,140,120,.55)'; ctx.lineWidth = 0.05; ctx.setLineDash([0.12, 0.1]); ctx.stroke(); ctx.setLineDash([]); return; }
      path(ctx, P); ctx.fillStyle = '#d8402e'; ctx.fill();
      ctx.save(); path(ctx, P); ctx.clip();
      var bb = MG.bbox(P); ctx.strokeStyle = '#fff3e8'; ctx.lineWidth = 0.12;
      for (var x = bb.x0 - 1; x < bb.x1 + 1; x += 0.36) { ctx.beginPath(); ctx.moveTo(x, bb.y1); ctx.lineTo(x + (bb.y1 - bb.y0), bb.y0); ctx.stroke(); }
      ctx.restore(); path(ctx, P); ctx.strokeStyle = '#7a1a10'; ctx.lineWidth = 0.05; ctx.stroke();
    });
    (h.switches || []).forEach(function (q) {
      var on = q[3] == null ? open : (open & q[3]) === q[3];
      circle(ctx, q[0] + 0.04, q[1] + 0.07, q[2] || 0.32); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
      circle(ctx, q[0], q[1], q[2] || 0.32); ctx.fillStyle = '#5a5f66'; ctx.fill();
      circle(ctx, q[0], q[1], (q[2] || 0.32) * 0.7); ctx.fillStyle = on ? '#4ac060' : '#e8402e'; ctx.fill();
      circle(ctx, q[0] - 0.05, q[1] - 0.06, (q[2] || 0.32) * 0.25); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fill();
    });
  }
  // 1枚
  function frame(ctx, v, o) {
    var G = o.G, h = v.hole, t = o.t || 0, gt = G ? G.time() : 0;
    C = palette(h);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var L = staticLayer(v); ctx.drawImage(L.canvas, 0, 0);
    if (L.top) { apply(ctx, v); drawFlows(ctx, v, gt); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.top, 0, 0); }
    apply(ctx, v);
    var P = MG.prep(h);
    P.rulers.forEach(function (r) { drawRuler(ctx, r, gt); });
    drawDoors(ctx, h, G ? G.open : 0);
    if (G && (G.st === 'rest' || G.st === 'roll') && o.trail) {
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      o.trail.forEach(function (q, i) { circle(ctx, q[0], q[1], MG.BALL_R * (0.35 + 0.5 * i / o.trail.length)); ctx.fill(); });
    }
    if (o.ghost) { // チュートリアル：引っぱる手本
      var gk = (t % 2) / 2, gp = Math.min(1, gk * 1.6), gg = o.ghost;
      ctx.globalAlpha = 0.75 * (1 - Math.max(0, gk - 0.7) / 0.3);
      drawAim(ctx, v, G, { a: gg.a, p: 0.2 + gp * (gg.p - 0.2) });
      ctx.globalAlpha = 1;
    }
    if (G && G.st !== 'pipe' && G.st !== 'sunk') {
      if (o.aim && G.st === 'rest') drawAim(ctx, v, G, o.aim);
      drawBall(ctx, G.x, G.y, o.ballScale);
    }
    P.gears.forEach(function (g) { drawGear(ctx, g, gt); });
    if (G && G.st === 'sunk' && o.sinkK != null && o.sinkK < 1) drawBall(ctx, h.cup[0], h.cup[1], 1 - o.sinkK);
    drawFlag(ctx, h, t, v);
    if (o.fx && o.fx.length) drawFx(ctx, o.fx, t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  // ホールの小さな絵（ホールをえらぶ画面）。縦長のまま
  function thumb(canvas, hole) {
    var w = canvas.width, hgt = canvas.height, v = view(hole, w, hgt, 1, false);
    var ctx = canvas.getContext('2d');
    var keep = cache; cache = null;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, hgt);
    C = palette(hole); apply(ctx, v); drawStatic(ctx, v, 1); drawFlows(ctx, v, 0.6); drawStatic(ctx, v, 2);
    var P = MG.prep(hole);
    drawDoors(ctx, hole, 0);
    P.rulers.forEach(function (r) { drawRuler(ctx, r, 0); }); P.gears.forEach(function (g) { drawGear(ctx, g, 0); });
    drawBall(ctx, hole.tee[0], hole.tee[1]); drawFlag(ctx, hole, 0, v);
    cache = keep;
  }
  root.MinigolfArt = { init: init, setTheme: setTheme, view: view, frame: frame, thumb: thumb, ray: ray, invalidate: function () { cache = null; } };
})(typeof window !== 'undefined' ? window : globalThis);
