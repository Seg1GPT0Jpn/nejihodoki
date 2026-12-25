// 指揮者ゲーム：奏者の 絵（きれいな イラスト）。単位 u＝頭の 高さ（あご〜頭の てっぺん）。原点＝首の つけね、x 右、y 下。奏者は こちらを 向く（奏者の 右手は 画面の 左）
//   からだ・頭・楽器は 1回だけ 描いて 絵として とっておき（スプライト）、毎コマは 腕と 弓だけ 描く。window.OrchPlayers
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // 肌 [ふつう, かげ, ひかり]、髪 [ふつう, ひかり]
  const SKIN = [['#f3cfae', '#d9a27c', '#ffe6cf'], ['#e9bd97', '#c98f69', '#fcdcbd'], ['#f7d9c0', '#e0ab8a', '#fff0e0'], ['#cf9a70', '#a87049', '#e9bd95'], ['#9c6a48', '#744a2f', '#c08d67']];
  const HAIR = [['#231713', '#5a3d30'], ['#3a2419', '#7d5439'], ['#17131a', '#474055'], ['#6b4327', '#b07c4e'], ['#8f8d92', '#cfcdd2'], ['#a57a48', '#e0bb82']];
  const COAT = { m: '#1d1a24', d: '#0f0d14', l: '#3b3547', rim: '#a98a63' };
  const WOOD = { a: '#d98a3d', b: '#a9531c', c: '#5e2508', hi: '#ffd08a', dark: '#1c1210' }, GOLD = { a: '#f0c25a', b: '#b87a1e', c: '#6c420c', hi: '#fff3c4' }, SILV = { a: '#d6dde6', b: '#8f9aa8', c: '#4c5561', hi: '#ffffff' };
  // ---------- 小さな 道具 ----------
  const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
  const curve = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; path(c, pts); c.stroke(); };
  // なめらかな 線（点を とおる）
  function path(c, p, close) { c.beginPath(); const n = p.length, at = i => (close ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]); c.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } if (close) c.closePath(); }
  const ell = (c, x, y, rx, ry, col, a) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, a || 0, 0, TAU); c.fill(); };
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(Array.isArray(s) ? s[0] : i / (st.length - 1), Array.isArray(s) ? s[1] : s)); return g; };
  const rg = (c, x, y, r0, r, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
  // 金属の 管：太い 暗い 線 → 中間 → 光
  const pipe = (c, pts, w, M) => { M = M || GOLD; curve(c, pts, w, M.c); curve(c, pts, w * 0.78, M.b); curve(c, pts, w * 0.5, M.a); c.save(); c.translate(-w * 0.12, -w * 0.14); curve(c, pts, w * 0.14, M.hi); c.restore(); };
  // ラッパの 口（正面から）
  const bell = (c, x, y, rx, ry, a, M) => { M = M || GOLD; c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(1, ry / rx); ell(c, 0, 0, rx, rx, M.c); c.fillStyle = c.createConicGradient ? (() => { const g = c.createConicGradient(0.6, 0, 0); [M.a, M.hi, M.a, M.b, M.a, M.hi, M.b, M.a].forEach((k, i, q) => g.addColorStop(i / (q.length - 1), k)); return g; })() : M.a; c.beginPath(); c.arc(0, 0, rx * 0.95, 0, TAU); c.fill(); c.fillStyle = rg(c, 0, 0, rx * 0.08, rx * 0.72, ['#2a1604', M.c, 'rgba(120,74,16,0)']); c.beginPath(); c.arc(0, 0, rx * 0.72, 0, TAU); c.fill(); c.strokeStyle = M.hi; c.globalAlpha = 0.8; c.lineWidth = rx * 0.05; c.beginPath(); c.arc(0, 0, rx * 0.93, Math.PI * 1.05, Math.PI * 1.7); c.stroke(); c.restore(); };
  // うで：肩 → ひじ → 手。そで は 黒、手くびに 白い カフス、手
  function arm(c, sx, sy, hx, hy, bend, V, o) {
    o = o || {}; let L1 = o.l1 || 1.28, L2 = o.l2 || 1.2; const dx = hx - sx, dy = hy - sy, D0 = Math.hypot(dx, dy) || 0.01, f = clamp((D0 * 1.18 + 0.42) / (L1 + L2), 0.4, 1); L1 *= f; L2 *= f; // 手が 近い ときは こちらへ 向いた うで（短く 見える）
    const D = Math.min(D0, (L1 + L2) * 0.995), a = Math.atan2(dy, dx), q = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), side = sx < 0 ? -1 : 1; let ex = 0, ey = -9, best = -9; // ひじは 下がって 外へ 向く ほう
    [-1, 1].forEach(k => { const x = sx + Math.cos(a + k * q) * L1, y = sy + Math.sin(a + k * q) * L1, v = y + 0.35 * side * x + (k === bend ? (o.force ? 9 : 0) : 0); if (v > best) { best = v; ex = x; ey = y; } }); const w0 = o.w || 0.5, wa = Math.atan2(hy - ey, hx - ex), cx = hx - Math.cos(wa) * 0.2, cy = hy - Math.sin(wa) * 0.2;
    limb(c, sx, sy, ex, ey, w0 * 0.52, w0 * 0.42, COAT.m); limb(c, ex, ey, cx, cy, w0 * 0.42, w0 * 0.29, COAT.m); c.lineCap = 'round'; c.globalAlpha = 0.5; line(c, [[sx + 0.02, sy - w0 * 0.4], [ex, ey - w0 * 0.33]], 0.045, COAT.rim); c.globalAlpha = 1; line(c, [[ex, ey - w0 * 0.1], [lerp(ex, cx, 0.8), lerp(ey, cy, 0.8) - w0 * 0.05]], 0.06, COAT.l);
    c.lineCap = 'butt'; line(c, [[cx, cy], [cx + Math.cos(wa) * 0.1, cy + Math.sin(wa) * 0.1]], w0 * 0.52, V.fem ? COAT.l : '#f4efe6'); c.lineCap = 'round'; hand(c, hx + Math.cos(wa) * 0.03, hy + Math.sin(wa) * 0.03, o.ha != null ? o.ha : wa, V, o.hs || 1, o.fist);
  }
  function limb(c, x0, y0, x1, y1, r0, r1, col) { const a = Math.atan2(y1 - y0, x1 - x0); c.fillStyle = col; c.beginPath(); c.arc(x0, y0, r0, a + Math.PI / 2, a - Math.PI / 2); c.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fill(); }
  function hand(c, x, y, a, V, s, fist) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); ell(c, 0, 0, 0.16, 0.135, V.skin[0]); if (!fist) { c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const b = -0.09 + i * 0.06; line(c, [[0.08, b], [0.23 - Math.abs(i - 1.4) * 0.02, b * 1.1 + 0.015]], 0.062, i === 3 ? V.skin[1] : V.skin[0]); } } else { ell(c, 0.07, 0, 0.1, 0.12, V.skin[0]); c.strokeStyle = V.skin[1]; c.lineWidth = 0.022; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(0.06, i * 0.055); c.lineTo(0.16, i * 0.055); c.stroke(); } } ell(c, -0.03, -0.045, 0.09, 0.05, V.skin[2]); c.restore(); }
  // ---------- バイオリンの なかま：胴の まん中が 原点、ネックが +x。長さ 1＝胴 ----------
  const BODY = [[-0.5, 0], [-0.485, 0.17], [-0.4, 0.285], [-0.27, 0.29], [-0.16, 0.225], [-0.11, 0.2], [0.02, 0.15], [0.1, 0.185], [0.17, 0.225], [0.3, 0.235], [0.42, 0.18], [0.49, 0.06], [0.5, 0]];
  // よこ板：同じ 形を 厚みの ぶん ずらして かさねる
  function fiddleSide(c, L, big, edge) { const q = BODY.concat(BODY.slice(1, -1).reverse().map(p => [p[0], -p[1]])).map(p => (big === 'cb' && p[0] > 0.1 ? [p[0], p[1] * (1 - (p[0] - 0.1) * 0.75)] : p)); path(c, q.map(p => [p[0] * L, p[1] * L]), true); c.fillStyle = edge ? WOOD.c : '#7d3413'; c.fill(); }
  function fiddle(c, L, neck, big, O) {
    O = O || {}; c.save(); c.scale(L, L); c.lineCap = 'round'; c.lineJoin = 'round'; const P = BODY.concat(BODY.slice(1, -1).reverse().map(p => [p[0], -p[1]])).map(p => (big === 'cb' && p[0] > 0.1 ? [p[0], p[1] * (1 - (p[0] - 0.1) * 0.75)] : p));
    c.save(); c.translate(0, 0.045); path(c, P, true); c.fillStyle = WOOD.c; c.fill(); c.restore(); path(c, P, true); c.fillStyle = rg(c, -0.1, -0.06, 0.03, 0.55, [WOOD.hi, WOOD.a, WOOD.b, WOOD.c]); c.fill(); c.save(); c.scale(0.93, 0.9); path(c, P, true); c.restore(); c.strokeStyle = 'rgba(60,20,4,.55)'; c.lineWidth = 0.011; c.stroke();
    c.save(); c.globalAlpha = 0.35; path(c, [[-0.42, -0.17], [-0.3, -0.235], [-0.18, -0.19]]); c.strokeStyle = '#fff2d2'; c.lineWidth = 0.035; c.stroke(); path(c, [[0.17, -0.18], [0.3, -0.185], [0.41, -0.13]]); c.stroke(); c.restore();
    [-1, 1].forEach(s => { curve(c, [[-0.21, s * 0.155], [-0.19, s * 0.12], [-0.1, s * 0.125], [-0.03, s * 0.09], [-0.015, s * 0.115]], 0.02, '#2a0e04'); });
    const e = 0.5 + neck; c.fillStyle = WOOD.b; c.fillRect(0.45, -0.035, neck, 0.07); c.fillStyle = WOOD.dark; c.beginPath(); c.moveTo(0.1, -0.052); c.lineTo(e, -0.034); c.lineTo(e, 0.034); c.lineTo(0.1, 0.052); c.fill(); c.beginPath(); c.moveTo(-0.2, -0.045); c.lineTo(-0.47, -0.022); c.lineTo(-0.47, 0.022); c.lineTo(-0.2, 0.045); c.fill(); c.fillStyle = '#e9c48c'; c.fillRect(-0.105, -0.075, 0.022, 0.15);
    c.strokeStyle = 'rgba(255,250,235,.85)'; c.lineWidth = 0.007; for (let i = -1.5; i < 2; i++) { c.beginPath(); c.moveTo(-0.2, i * 0.022); c.lineTo(-0.095, i * 0.034); c.lineTo(e, i * 0.015); c.stroke(); }
    c.fillStyle = WOOD.b; path(c, [[e, -0.036], [e + 0.17, -0.032], [e + 0.24, -0.06], [e + 0.28, 0], [e + 0.24, 0.05], [e + 0.17, 0.032], [e, 0.036]], true); c.fill(); ell(c, e + 0.24, 0, 0.032, 0.032, WOOD.c); [[0.05, 1], [0.09, -1], [0.13, 1], [0.17, -1]].forEach(q => line(c, [[e + q[0], 0], [e + q[0], q[1] * 0.095]], 0.024, WOOD.dark)); if (!big) { ell(c, -0.42, 0.13, 0.1, 0.075, '#17100e'); }
    c.restore();
  }
  // 弓：もと（手）が 原点、先が +x
  function bowArt(c, L) { c.lineCap = 'round'; line(c, [[0.05, 0.085], [L - 0.03, 0.06]], 0.045, '#f7efdc'); curve(c, [[-0.1, 0], [L * 0.5, 0.025], [L, -0.01]], 0.055, '#4b1c0a'); curve(c, [[-0.05, -0.012], [L * 0.5, 0.012], [L, -0.022]], 0.018, '#c9824a'); c.fillStyle = '#17100e'; c.fillRect(0.02, 0, 0.17, 0.095); line(c, [[L, -0.01], [L + 0.01, 0.07]], 0.05, '#4b1c0a'); ell(c, -0.12, 0, 0.035, 0.03, SILV.a); }
  // ---------- 人の ちがい ----------
  function variant(seed, inst) {
    const r = k => hash(seed * 3.7 + k * 11.3), fem = r(1) < (/^(vln|vla|fl|harp|ob|gl|vib|mar)$/.test(inst) ? 0.6 : /^(tb|tu|timp|bd|cb)$/.test(inst) ? 0.2 : 0.42), sk = SKIN[[0, 0, 1, 2, 2, 1, 3, 0, 4, 1][Math.floor(r(2) * 10)]], style = fem ? ['long', 'bob', 'bun', 'tail', 'bun', 'long'][Math.floor(r(3) * 6)] : ['short', 'up', 'crop', 'short', 'grey', 'up'][Math.floor(r(3) * 6)];
    return { key: Math.floor(seed * 1000) + inst, fem, skin: sk, style, hair: style === 'grey' ? HAIR[4] : HAIR[sk === SKIN[4] ? 0 : [0, 1, 2, 0, 3, 5][Math.floor(r(4) * 6)]], iris: ['#4a2f1c', '#3a2a20', '#52634a', '#4a6078'][Math.floor(r(5) * 4)], glass: r(6) < 0.17, beard: !fem && r(7) < 0.16, neck: 0.2 + r(8) * 0.25, jewel: r(9) < 0.4 };
  }
  // ---------- スプライト ----------
  function Sprites(scale) { this.s = scale; this.m = new Map(); }
  Sprites.prototype.get = function (key, x0, y0, x1, y1, fn) { let q = this.m.get(key); if (!q) { const s = this.s, cv = document.createElement('canvas'); cv.width = Math.ceil((x1 - x0) * s) + 2; cv.height = Math.ceil((y1 - y0) * s) + 2; const c = cv.getContext('2d'); c.setTransform(s, 0, 0, s, 1 - x0 * s, 1 - y0 * s); fn(c); q = { cv, x: x0 - 1 / s, y: y0 - 1 / s, w: cv.width / s, h: cv.height / s }; this.m.set(key, q); } return q; };
  Sprites.prototype.put = function (c, key, x0, y0, x1, y1, fn) { const q = this.get(key, x0, y0, x1, y1, fn); c.drawImage(q.cv, q.x, q.y, q.w, q.h); };
  root.OrchPlayers = { variant, Sprites, fiddleSide, arm, limb, hand, fiddle, bowArt, pipe, bell, line, curve, path, ell, lg, rg, COAT, WOOD, GOLD, SILV, SKIN, HAIR, lerp, clamp, hash, TAU };
})(typeof window !== 'undefined' ? window : globalThis);
