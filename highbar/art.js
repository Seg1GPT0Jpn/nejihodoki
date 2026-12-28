// あけぞらバー：絵（Canvas 2D）。夜明けの空の訓練場・しなる鉄棒・体の輪郭の光・軌跡・火花・ほこり・カメラ。
// 物理は 60Hz、絵は 画面の更新ごと（120Hz でも）。前後2つの状態 a, b を alpha で補間して描く。engine.js の joints / comRel だけを使う（DOM・乱数のシードは使わない）。
// 品質 q: 0 低（軽い）/ 1 ふつう / 2 高（光・雲・軌跡・のこり香）。背景の雲・星・島・太陽は ひとつの画像にためて使いまわす。
(function (root) {
  'use strict';
  const CFG = (typeof require === 'function' && typeof module !== 'undefined' && !root.HighbarConfig) ? require('./config.js') : root.HighbarConfig;
  const E = (typeof require === 'function' && typeof module !== 'undefined' && !root.HighbarEngine) ? require('./engine.js') : root.HighbarEngine;
  const W = CFG.WORLD, B = CFG.BODY, PI = Math.PI;
  const FONT = "'M PLUS Rounded 1c','Hiragino Maru Gothic ProN','Yu Gothic',system-ui,sans-serif";
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => 'rgb(' + Math.round(lerp(c1[0], c2[0], t)) + ',' + Math.round(lerp(c1[1], c2[1], t)) + ',' + Math.round(lerp(c1[2], c2[2], t)) + ')';
  const mixA = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
  const rgb = a => 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')';
  // 空のパレット：0＝まだ暗い夜明けまえ → 1＝すっかり朝の青
  const SKY = [
    { top: [26, 24, 74], mid: [92, 52, 120], low: [255, 120, 96], hor: [255, 186, 110] },
    { top: [56, 74, 150], mid: [172, 110, 170], low: [255, 160, 112], hor: [255, 218, 150] },
    { top: [64, 140, 226], mid: [140, 196, 240], low: [255, 214, 190], hor: [255, 240, 210] },
    { top: [50, 130, 232], mid: [112, 188, 248], low: [196, 232, 255], hor: [236, 248, 255] },
  ];
  function skyAt(d) { const f = clamp(d, 0, 1) * (SKY.length - 1), i = Math.min(SKY.length - 2, f | 0), t = f - i, a = SKY[i], b = SKY[i + 1]; return { top: mixA(a.top, b.top, t), mid: mixA(a.mid, b.mid, t), low: mixA(a.low, b.low, t), hor: mixA(a.hor, b.hor, t) }; }

  function create(opts) {
    opts = opts || {};
    const cv = opts.canvas, ctx = cv.getContext('2d', { alpha: false });
    let q = opts.quality == null ? 1 : opts.quality, w = 960, h = 540, dpr = 1, pxm = 60, T = 0;
    const cam = { x: 0, y: 2.6, z: 1, tx: 0, ty: 2.6, tz: 1 }, shake = { t: 0, m: 0 }, sh = { x: 0, y: 0 };
    const flex = { x: 0, v: 0, bx: 0, by: 0, vx: 0, vy: 0, tx: 0, ty: 0 };                                       // 鉄棒のしなり（m）
    const MAXP = 360;
    const P = { x: new Float32Array(MAXP), y: new Float32Array(MAXP), vx: new Float32Array(MAXP), vy: new Float32Array(MAXP), life: new Float32Array(MAXP), max: new Float32Array(MAXP), size: new Float32Array(MAXP), col: new Uint8Array(MAXP), kind: new Uint8Array(MAXP), n: 0, next: 0 };
    const PCOL = ['255,255,255', '255,230,150', '150,230,255', '255,150,190', '210,190,140', '190,255,170'];
    const rings = [];                                                  // { x, y, r, max, life, col }
    const TR = { n: 0, hx: new Float32Array(120), hy: new Float32Array(120), fx: new Float32Array(120), fy: new Float32Array(120), i: 0 };
    const pop = [];                                                    // わざの ポップアップ { text, sub, t, max, col }
    let bg = null, bgKey = '', stars = [], clouds = [];
    const out = { th: 0, phi: 0, ell: B.Lu, x: 0, y: 0, tw: 0, phase: 'hang', G: 1, thd: 0, catchOff: null };
    const rnd = (() => { let s = 12345; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();   // 見た目だけの乱数（物理には使わない）
    let rr = 0; const r2 = () => { rr = (rr * 1664525 + 1013904223) >>> 0; return rr / 4294967296; };

    // ---------------------------------------------------------------- 大きさ・背景
    function resize(cw, ch, devicePixelRatio) {
      w = Math.max(80, cw | 0); h = Math.max(80, ch | 0);
      const cap = q >= 2 ? 2 : q === 1 ? 1.5 : 1;
      dpr = Math.min(devicePixelRatio || 1, cap);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pxm = Math.min(h / 6.5, w / 5.2);
      bgKey = '';
      buildStatic();
    }
    function setQuality(v) { q = clamp(v | 0, 0, 2); resize(w, h, opts.dpr || (root.devicePixelRatio || 1)); }
    let layers = [], skyImg = null, place = 'dawn', beamImg = null;
    const VN = (typeof require === 'function' && typeof module !== 'undefined' && !root.HighbarVenues) ? require('./venues.js') : root.HighbarVenues;
    let V = VN.V.dawn;
    function setPlace(id) { if (!VN.V[id]) id = 'dawn'; if (id === place && layers.length) return; place = id; V = VN.V[id]; buildStatic(); }
    function bake(wd, ht, fn) { const s = Math.min(dpr, 1.5), c = off(wd * s, ht * s), g = c.getContext && c.getContext('2d'); if (!g) return null; g.scale(s, s); fn(g); c.lw = wd; c.lh = ht; return c; }
    const LB = 0.72;                                                   // 遠景の絵の中の 地平線の高さ
    function buildStatic() {
      rr = 1; stars = []; for (let i = 0; i < (q ? 90 : 40); i++) stars.push({ x: r2() * 1.05, y: r2() * 0.6, r: 0.7 + r2() * 1.4, p: r2() * 6.28 });
      clouds = []; const nc = q === 0 ? 3 : q === 1 ? 5 : 8;
      for (let i = 0; i < nc; i++) clouds.push({ x: r2() * 2.4 - 0.2, y: 0.06 + r2() * 0.34, s: 0.6 + r2() * 1.0, sp: 0.4 + r2() * 0.7, k: i % 3 });
      cloudSprites = [0, 1, 2].map(i => makeCloud(i)); sunSprite = makeSun();
      const W0 = Math.round(w * 1.3);
      layers = V.layer.map(f => bake(W0, h, g => f(g, W0, h, h * LB)));
      skyImg = V.sky ? bake(w, h, g => { g.fillStyle = VN.lg(g, 0, 0, 0, h * 0.8, [0, V.sky[0], 0.55, V.sky[1], 1, V.sky[2]]); g.fillRect(0, 0, w, h); if (V.sun && sunSprite) { const s = h * 1.5; g.drawImage(sunSprite, w * V.sun[0] - s / 2, h * V.sun[1] - s / 2, s, s); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(w * V.sun[0], h * V.sun[1], h * 0.055, 0, 6.3); g.fill(); } }) : null;
      beamImg = V.beams ? bake(w, h, g => { g.globalCompositeOperation = 'lighter'; for (const [x, tx, a] of [[0.12, 0.42, 0.2], [0.88, 0.58, 0.2], [0.5, 0.5, 0.13]]) { g.fillStyle = VN.lg(g, w * x, 0, w * tx, h, [0, 'rgba(210,228,255,' + a + ')', 1, 'rgba(210,228,255,0)']); g.beginPath(); g.moveTo(w * x - h * 0.03, 0); g.lineTo(w * x + h * 0.03, 0); g.lineTo(w * tx + h * 0.42, h); g.lineTo(w * tx - h * 0.42, h); g.fill(); g.fillStyle = VN.rg(g, w * x, 0, 0, h * 0.12, [0, 'rgba(255,255,255,.9)', 1, 'rgba(180,210,255,0)']); g.fillRect(w * x - h * 0.12, 0, h * 0.24, h * 0.12); } }) : null;
    }
    let cloudSprites = [], sunSprite = null;
    function off(wd, ht) { const c = (typeof document !== 'undefined') ? document.createElement('canvas') : { getContext() { return null; } }; c.width = Math.max(2, wd | 0); c.height = Math.max(2, ht | 0); return c; }
    function makeCloud(i) { // やわらかい入道雲：下は ひらたく、上に 光
      const c = off(360, 200), g = c.getContext && c.getContext('2d'); if (!g) return null; const r = VN.mk(i * 31 + 5), b = [];
      for (let k = 0; k < 26; k++) { const t = k / 25 * 2 - 1, e = Math.sqrt(1 - t * t * 0.92); b.push([180 + t * 135, 138 - r() * 62 * e, (16 + 26 * e) * (0.75 + r() * 0.5)]); }
      const lay = (dx, dy, k, col) => { for (const o of b) { const x = o[0] + dx, y = o[1] + dy, q2 = o[2] * k; g.fillStyle = VN.rg(g, x, y, q2 * 0.25, q2, [0, 'rgba(' + col + ',.95)', 0.7, 'rgba(' + col + ',.5)', 1, 'rgba(' + col + ',0)']); g.fillRect(x - q2, y - q2, q2 * 2, q2 * 2); } };
      lay(0, 9, 1.05, '196,176,214'); lay(2, 0, 1, '250,236,238'); lay(5, -7, 0.72, '255,255,255');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = VN.lg(g, 0, 138, 0, 176, [0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,1)']); g.fillRect(0, 138, 360, 62); return c;
    }
    function makeSun() {
      const s = 360, c = off(s, s), g = c.getContext && c.getContext('2d'); if (!g) return null;
      g.fillStyle = VN.rg(g, s / 2, s / 2, 4, s / 2, [0, 'rgba(255,255,235,1)', 0.12, 'rgba(255,240,190,.95)', 0.3, 'rgba(255,196,120,.38)', 1, 'rgba(255,150,100,0)']); g.fillRect(0, 0, s, s); return c;
    }

    // ---------------------------------------------------------------- 座標
    const sx = x => w / 2 + (x - cam.x) * pxm * cam.z + sh.x, sy = y => h * 0.64 - (y - cam.y) * pxm * cam.z + sh.y, sc = m => m * pxm * cam.z;

    // ---------------------------------------------------------------- 効果
    function spawn(x, y, vx, vy, life, size, col, kind) {
      const i = P.next; P.next = (P.next + 1) % MAXP; if (P.n < MAXP) P.n++;
      P.x[i] = x; P.y[i] = y; P.vx[i] = vx; P.vy[i] = vy; P.life[i] = life; P.max[i] = life; P.size[i] = size; P.col[i] = col; P.kind[i] = kind || 0;
    }
    const cap = n => (q === 0 ? Math.ceil(n * 0.4) : n);
    function burst(x, y, n, spd, life, col, size, up) { n = cap(n); for (let i = 0; i < n; i++) { const a = r2() * 6.283, s = spd * (0.3 + r2() * 0.8); spawn(x, y, Math.cos(a) * s, Math.sin(a) * s + (up || 0), life * (0.6 + r2() * 0.6), size * (0.6 + r2() * 0.8), col); } }
    function ring(x, y, max, life, col) { if (rings.length > 14) rings.shift(); rings.push({ x, y, r: 0.05, max, life, t: 0, col: col || '255,255,255' }); }
    function shakeIt(m, t) { if (m >= shake.m || shake.t <= 0) { shake.m = m; shake.t = t; } }
    function popup(text, sub, col) { if (pop.length > 4) pop.shift(); pop.push({ text, sub: sub || '', t: 0, max: 1.6, col: col || '#fff' }); }
    // engine のできごとを 絵のできごとに
    function fx(e, S) {
      const c = E.comWorld(S);
      switch (e.k) {
        case 'release': { const p = E.pose(S); burst(p.hand.x, p.hand.y, 14, 2.2, 0.5, 0, 0.05, 0.6); ring(p.hand.x, p.hand.y, 0.9, 0.35, '255,255,255'); shakeIt(0.04, 0.12); break; }
        case 'catch': { burst(0, W.barY, 24, 3.6, 0.6, 1, 0.06, 0); burst(0, W.barY, 10, 2, 0.7, 2, 0.05, 0); ring(0, W.barY, 1.6, 0.5, '255,230,150'); ring(0, W.barY, 0.9, 0.35, '255,255,255'); flex.v -= 1.6 + (e.G || 1) * 0.15; shakeIt(0.1, 0.22); break; }
        case 'giant': ring(0, W.barY, 1.4, 0.5, '150,230,255'); break;
        case 'kip': burst(0, W.barY, 12, 2.4, 0.5, 1, 0.05, 0); ring(0, W.barY, 1.2, 0.4, '255,230,150'); break;
        case 'hit': burst(c.x, c.y, 12, 3, 0.5, 3, 0.06, 0); shakeIt(0.18, 0.3); break;
        case 'slip': burst(0, W.barY, 16, 3, 0.6, 3, 0.06, 0); shakeIt(0.2, 0.3); break;
        case 'land': { const gx = e.x != null ? e.x : c.x, big = e.q === 'sit' || e.q === 'fall'; burst(gx, 0.05, big ? 26 : e.q === 'stick' ? 10 : 16, big ? 3.4 : 2.4, 0.7, 4, 0.08, 1.2); ring(gx, 0.05, big ? 2.4 : e.q === 'stick' ? 1.6 : 1.8, 0.5, e.q === 'stick' ? '255,230,150' : '255,255,255'); shakeIt(big ? 0.28 : 0.14, 0.3); if (e.q === 'stick') burst(gx, 1.2, 22, 3.2, 0.9, 1, 0.07, 1.5); break; }
        default: break;
      }
    }
    function tick(S) {                                            // 物理1刻みごとに：軌跡の点
      const p = E.pose(S);
      TR.i = (TR.i + 1) % 120; TR.hx[TR.i] = p.hand.x; TR.hy[TR.i] = p.hand.y; TR.fx[TR.i] = p.feet.x; TR.fy[TR.i] = p.feet.y; if (TR.n < 120) TR.n++;
    }
    function reset() { P.n = 0; P.next = 0; rings.length = 0; TR.n = 0; pop.length = 0; flex.x = 0; flex.v = 0; flex.bx = flex.by = flex.vx = flex.vy = 0; tail.on = false; shake.t = 0; cam.tx = 0; cam.ty = 2.6; cam.tz = 1; cam.x = 0; cam.y = 2.6; cam.z = 1; }
    function update(dt) {                                         // 実時間（秒）で進める
      dt = Math.min(dt, 0.05); T += dt;
      for (let i = 0, n = 0; i < MAXP && n < P.n; i++) { if (P.life[i] <= 0) continue; n++; P.life[i] -= dt; P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; if (P.kind[i] === 0) { P.vy[i] -= 6 * dt; P.vx[i] *= (1 - 1.5 * dt); } }
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; if (r.t >= r.life) rings.splice(i, 1); }
      for (let i = pop.length - 1; i >= 0; i--) { pop[i].t += dt; if (pop[i].t > pop[i].max) pop.splice(i, 1); }
      // 鉄棒のしなり（ばね）
      const k = 160, c = 9; flex.v += (-k * flex.x - c * flex.v) * dt; flex.x += flex.v * dt; flex.x = clamp(flex.x, -0.5, 0.2);
      { const n = Math.ceil(dt / 0.004), s = dt / n; for (let i = 0; i < n; i++) { flex.vx += (900 * (flex.tx - flex.bx) - 7 * flex.vx) * s; flex.vy += (900 * (flex.ty - flex.by) - 7 * flex.vy) * s; flex.bx += flex.vx * s; flex.by += flex.vy * s; } }
      if (shake.t > 0) { shake.t -= dt; const m = shake.m * clamp(shake.t / 0.3, 0, 1); sh.x = (Math.sin(T * 91) + Math.sin(T * 53)) * m * pxm * 0.5; sh.y = (Math.cos(T * 77) + Math.sin(T * 61)) * m * pxm * 0.5; } else { sh.x = 0; sh.y = 0; }
    }

    // ---------------------------------------------------------------- 描画のぶひん
    function interp(a, b, al, o) {
      if (!a || a.jump !== b.jump || a.phase !== b.phase || al >= 1) { o.th = b.th; o.phi = b.phi; o.ell = b.ell; o.x = b.x; o.y = b.y; o.tw = b.tw; }
      else { o.th = lerp(a.th, b.th, al); o.phi = lerp(a.phi, b.phi, al); o.ell = lerp(a.ell, b.ell, al); o.x = lerp(a.x, b.x, al); o.y = lerp(a.y, b.y, al); o.tw = lerp(a.tw, b.tw, al); }
      o.phase = b.phase; o.G = b.G; o.thd = b.thd; o.catchOff = b.catchOff;
    }
    // 奥行き：z＋ が おく。ななめ投影なので、z=0（体の動く面）は ゆがまない
    const ob = { x: 0.45, y: 0.27 }, FY = -0.2, ZB = 6, ZF = -2.4;
    const X3 = (x, z) => sx(x + z * ob.x), Y3 = (y, z) => sy(y + z * ob.y);
    function drawSky(d) {
      const s = skyAt(d);
      if (skyImg) ctx.drawImage(skyImg, 0, 0, w, h);
      else { const g = ctx.createLinearGradient(0, 0, 0, h * 0.85); g.addColorStop(0, rgb(s.top)); g.addColorStop(0.5, rgb(s.mid)); g.addColorStop(0.82, rgb(s.low)); g.addColorStop(1, rgb(s.hor)); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
      const sa = V.stars ? 1 : V.dyn ? clamp(1 - d * 1.8, 0, 1) : 0;
      if (sa > 0.02) { ctx.fillStyle = '#fff'; for (const st of stars) { ctx.globalAlpha = sa * (0.5 + 0.5 * Math.sin(T * 1.7 + st.p)); ctx.beginPath(); ctx.arc(st.x * w - cam.x * 2, st.y * h, st.r, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; }
      if (V.dyn) {
        const sunY = lerp(h * 0.7, h * 0.2, clamp(d * 1.25, 0, 1)) + (cam.y - 2.6) * pxm * 0.05, sunX = w * 0.72 - cam.x * 4;
        if (sunSprite) { const ss = h * 1.35; ctx.globalAlpha = 0.9; ctx.drawImage(sunSprite, sunX - ss / 2, sunY - ss / 2, ss, ss); ctx.globalAlpha = 1; }
        ctx.fillStyle = 'rgba(255,250,225,.95)'; ctx.beginPath(); ctx.arc(sunX, sunY, h * 0.045, 0, 6.3); ctx.fill();
      }
      if (V.dyn || V.clouds) { for (const c of clouds) { const par = [0.06, 0.1, 0.16][c.k], x = ((((c.x + T * 0.004 * c.sp) % 2.4) + 2.4) % 2.4 - 0.3) * w - cam.x * pxm * par, y = c.y * h + (cam.y - 2.6) * pxm * par, spr = cloudSprites[c.k], cw = (150 + c.k * 60) * c.s * (h / 540); if (!spr) continue; ctx.globalAlpha = V.dyn ? 0.35 + 0.5 * clamp(d + 0.2, 0, 1) : 0.85; ctx.drawImage(spr, x - cw / 2, y - cw * 0.3, cw, cw * 0.6); } ctx.globalAlpha = 1; }
      if (V.fireworks) fireworks();
      // 遠景：床の おくの はしに そろえる
      const yb = Y3(FY, ZB) + 2, base = h * 0.64 + (2.6 + FY - ZB * ob.y) * pxm;
      layers.forEach((L, i) => { if (!L) return; const par = i ? 0.45 : 0.16, y = i ? yb : lerp(base, yb, 0.6), x = clamp(-(L.lw - w) / 2 - cam.x * pxm * par, w - L.lw, 0); ctx.drawImage(L, x, y - h * LB, L.lw, L.lh); });
      if (V.dyn) { const hz = ctx.createLinearGradient(0, yb - h * 0.3, 0, yb); hz.addColorStop(0, 'rgba(255,190,150,0)'); hz.addColorStop(1, 'rgba(255,196,160,' + (0.42 - d * 0.3).toFixed(3) + ')'); ctx.fillStyle = hz; ctx.fillRect(0, yb - h * 0.3, w, h * 0.3); }
      return s;
    }
    const FWC = ['255,120,110', '255,214,110', '130,220,255', '190,150,255', '150,255,170'];
    function fireworks() {
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) { const per = 2.7, tt = T / per + k / 3, id = Math.floor(tt) * 3 + k, t = tt - Math.floor(tt), hx = (Math.sin(id * 12.9898) * 43758.5) % 1, hy = (Math.sin(id * 78.233) * 12543.1) % 1, x = w * (0.5 + hx * 0.42), y = h * (0.24 + hy * 0.1), n = q ? 30 : 16, col = FWC[id % 5];
        if (t < 0.25) { ctx.fillStyle = 'rgba(255,230,180,.8)'; ctx.fillRect(x - 1, lerp(h * 0.7, y, 1 - Math.pow(1 - t / 0.25, 2)), 2, h * 0.03); continue; }
        const u = (t - 0.25) / 0.75, R = h * 0.2 * (1 - Math.pow(1 - u, 3)), a = (1 - u) * (1 - u); ctx.strokeStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')'; ctx.lineWidth = h * 0.005; ctx.lineCap = 'round';
        for (const rk of [1, 0.6]) { ctx.beginPath(); for (let i = 0; i < n; i++) { const g = i / n * 6.283 + rk, c = Math.cos(g), s = Math.sin(g), dr = u * u * h * 0.05; ctx.moveTo(x + c * R * rk * 0.8, y + s * R * rk * 0.8 + dr * 0.7); ctx.lineTo(x + c * R * rk, y + s * R * rk + dr); } ctx.stroke(); } }
      ctx.globalCompositeOperation = 'source-over';
    }
    function quad(x0, x1, z0, z1, y) { ctx.beginPath(); ctx.moveTo(X3(x0, z0), Y3(y, z0)); ctx.lineTo(X3(x1, z0), Y3(y, z0)); ctx.lineTo(X3(x1, z1), Y3(y, z1)); ctx.lineTo(X3(x0, z1), Y3(y, z1)); ctx.closePath(); }
    function drawGround() {
      const F = V.floor, yb = Y3(FY, ZB), yf = Y3(FY, ZF), g = ctx.createLinearGradient(0, yb, 0, yf); g.addColorStop(0, F.a[1]); g.addColorStop(0.45, F.a[0]); g.addColorStop(1, F.a[0]);
      if (F.island) { // 浮き島：だ円の 草地と 岩
        const cx_ = X3(0, 1.8), cy_ = Y3(FY, 1.8), rx = sc(9.6), ry = sc(1.25);
        const rock = ctx.createLinearGradient(cx_ - rx, 0, cx_ + rx, 0); rock.addColorStop(0, F.edge[1]); rock.addColorStop(0.7, F.edge[0]); rock.addColorStop(1, '#c08a80');
        ctx.fillStyle = rock; ctx.beginPath(); ctx.moveTo(cx_ - rx, cy_); for (let i = 1; i < 14; i++) { const t = i / 14 * 2 - 1; ctx.lineTo(cx_ + t * rx, cy_ + ry + sc((1 - t * t) * 3.2 + (i & 1 ? 0.5 : 0))); } ctx.lineTo(cx_ + rx, cy_); ctx.fill();
        ctx.fillStyle = F.a[1]; ctx.beginPath(); ctx.ellipse(cx_, cy_ + sc(0.16), rx, ry, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx_, cy_, rx, ry, 0, 0, 6.3); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,220,.35)'; ctx.lineWidth = sc(0.05); ctx.beginPath(); ctx.ellipse(cx_, cy_, rx * 0.995, ry * 0.98, 0, 3.4, 6.1); ctx.stroke();
      } else { ctx.fillStyle = g; ctx.fillRect(0, yb, w, h - yb + 2); }
      ctx.strokeStyle = F.line; ctx.lineWidth = Math.max(1, sc(0.03)); ctx.beginPath();
      if (F.plank) for (let z = ZF; z <= ZB; z += 0.7) { const y = Y3(FY, z); ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();
      if (F.crater) { for (const [x, z, r] of [[-7, 2.6, 0.9], [6.6, 3.4, 0.7], [8, 0.2, 1.1], [-8.6, -0.6, 0.8], [2.4, 4.4, 0.5]]) { ctx.fillStyle = 'rgba(70,74,110,.4)'; ctx.beginPath(); ctx.ellipse(X3(x, z), Y3(FY, z), sc(r), sc(r * 0.27), 0, 0, 6.3); ctx.fill(); ctx.fillStyle = 'rgba(235,238,255,.5)'; ctx.beginPath(); ctx.ellipse(X3(x, z) + sc(r * 0.08), Y3(FY, z) + sc(r * 0.06), sc(r * 0.86), sc(r * 0.2), 0, 0.2, 2.9); ctx.fill(); } }
      if (V.beams) { const lx = X3(0, 0), ly = Y3(FY, 0), gl = ctx.createRadialGradient(lx, ly, 0, lx, ly, sc(7)); gl.addColorStop(0, 'rgba(255,250,235,.4)'); gl.addColorStop(1, 'rgba(255,250,235,0)'); ctx.save(); ctx.translate(0, ly * 0.8); ctx.scale(1, 0.2); ctx.fillStyle = gl; ctx.fillRect(0, (yb - ly * 0.8) * 5, w, (h - yb) * 5); ctx.restore(); }
      // 着地マット：上の面が y=0
      const mx = 4.7, z0 = -1.35, z1 = 1.35, M = V.mat;
      ctx.fillStyle = 'rgba(20,10,40,.28)'; ctx.beginPath(); ctx.moveTo(X3(-mx, z0) - sc(0.1), Y3(FY, z0) + sc(0.1)); ctx.lineTo(X3(mx, z0) + sc(0.12), Y3(FY, z0) + sc(0.1)); ctx.lineTo(X3(mx, z1) + sc(0.3), Y3(FY, z1)); ctx.lineTo(X3(-mx, z1), Y3(FY, z1)); ctx.fill();
      const top = ctx.createLinearGradient(sx(-mx), 0, sx(mx), 0); top.addColorStop(0, M[0]); top.addColorStop(0.5, M[2]); top.addColorStop(0.5, M[0]); top.addColorStop(1, M[0]);
      ctx.fillStyle = M[0]; quad(-mx, mx, z0, z1, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.14)'; quad(-mx, mx, 0.25, z1, 0); ctx.fill();
      ctx.fillStyle = M[2]; quad(-0.05, 0.05, z0, z1, 0); ctx.fill();
      ctx.strokeStyle = M[2]; ctx.globalAlpha = 0.75; ctx.lineWidth = Math.max(1, sc(0.045)); quad(-mx + 0.25, mx - 0.25, z0 + 0.2, z1 - 0.2, 0); ctx.stroke(); ctx.globalAlpha = 0.3; ctx.beginPath(); for (const x of [-2.35, 2.35]) { ctx.moveTo(X3(x, z0), Y3(0, z0)); ctx.lineTo(X3(x, z1), Y3(0, z1)); } ctx.stroke(); ctx.globalAlpha = 1;
      ctx.fillStyle = M[1]; ctx.fillRect(X3(-mx, z0), Y3(0, z0), sc(mx * 2), sc(-FY)); ctx.beginPath(); ctx.moveTo(X3(mx, z0), Y3(0, z0)); ctx.lineTo(X3(mx, z1), Y3(0, z1)); ctx.lineTo(X3(mx, z1), Y3(FY, z1)); ctx.lineTo(X3(mx, z0), Y3(FY, z0)); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(X3(-mx, z0), Y3(0, z0), sc(mx * 2), Math.max(1, sc(0.03)));
    }
    function rr_(x, y, wd, ht, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + wd, y, x + wd, y + ht, r); ctx.arcTo(x + wd, y + ht, x, y + ht, r); ctx.arcTo(x, y + ht, x, y, r); ctx.arcTo(x, y, x + wd, y, r); ctx.closePath(); }
    // 色 → 明・中・暗（ためておく）
    const shc = new Map();
    function toRgb(c) { if (Array.isArray(c)) return c; if (c[0] === '#') return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const m = c.match(/[\d.]+/g).map(Number); return m; }
    const hue = (H, s, l) => { const f = n => { const k = (n + H / 30) % 12, a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return 'rgb(' + (f(0) | 0) + ',' + (f(8) | 0) + ',' + (f(4) | 0) + ')'; };
    function shade(c) { let s = shc.get(c); if (s) return s; const a = toRgb(c), rim = V.rim; s = { hi: rgb(mixA(mixA(a, [255, 255, 255], 0.42), rim, 0.25)), mid: rgb(a), lo: rgb(mixA(a, [46, 26, 92], 0.5)), dk: rgb(mixA(a, [46, 26, 92], 0.3)) }; if (shc.size > 200) shc.clear(); shc.set(c, s); return s; }
    // まるい棒（りょうはしの太さが ちがう）。light 側から 明→暗
    function limb(ax, ay, ra, bx, by, rb, S, flat) {
      let dx = bx - ax, dy = by - ay; const d = Math.hypot(dx, dy) || 1e-6; dx /= d; dy /= d; let nx = -dy, ny = dx; if (nx * V.light[0] + ny * V.light[1] < 0) { nx = -nx; ny = -ny; }
      if (flat) ctx.fillStyle = flat;
      else { const r = Math.max(ra, rb), g = ctx.createLinearGradient(ax + nx * r, ay + ny * r, ax - nx * r, ay - ny * r); g.addColorStop(0, S.hi); g.addColorStop(0.36, S.mid); g.addColorStop(1, S.lo); ctx.fillStyle = g; }
      const a = Math.atan2(ny, nx), sg = (nx * -dy + ny * dx) > 0;
      ctx.beginPath(); ctx.arc(ax, ay, ra, a, a + PI, !sg); ctx.arc(bx, by, rb, a + PI, a + 2 * PI, !sg); ctx.closePath(); ctx.fill();
    }
    // ---- 鉄棒：奥行きの むき。力の かかる ほうへ しなる
    const BZ = 1.2, HZ = 0.21;
    function barLine(z0, z1) { ctx.beginPath(); const n = 10; for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), t = Math.abs(z) / BZ, k = t < 0.18 ? 1 : 1 - Math.pow((t - 0.18) / 0.82, 1.35), x = X3(flex.bx * k, z), y = Y3(W.barY + flex.by * k, z); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } }
    function post(z) {
      const x = X3(0, z), yt = Y3(W.barY, z), yg = Y3(FY, z), near = z < 0;
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(235,240,255,.5)'; ctx.lineWidth = Math.max(1, sc(0.018)); ctx.beginPath(); for (const gx of [-2.5, 2.5]) { ctx.moveTo(x, Y3(W.barY - 0.12, z)); ctx.lineTo(X3(gx, z + (near ? -0.5 : 0.5)), Y3(FY, z + (near ? -0.5 : 0.5))); } ctx.stroke();
      ctx.fillStyle = 'rgba(20,10,40,.3)'; ctx.beginPath(); ctx.ellipse(x, yg, sc(0.3), sc(0.09), 0, 0, 6.3); ctx.fill();
      limb(x, yg, sc(0.06), x, yt + sc(0.02), sc(0.045), shade('#c3cbdc')); limb(x, yg, sc(0.09), x, yg - sc(0.35), sc(0.075), shade(V.mat[1])); limb(x, yt + sc(0.12), sc(0.065), x, yt - sc(0.03), sc(0.065), shade('#5b6582'));
    }
    function drawBar(cos, part) {                                 // part 0 = おく半分、1 = てまえ半分
      const bc = (cos && cos.bar) || ['#e9eef5', '#8a96a8'], z0 = part ? -BZ : 0, z1 = part ? 0 : BZ;
      if (!part) post(BZ);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(24,16,50,.75)'; ctx.lineWidth = sc(0.095); barLine(z0, z1); ctx.stroke(); ctx.strokeStyle = bc[1]; ctx.lineWidth = sc(0.066); barLine(z0, z1); ctx.stroke();
      ctx.save(); ctx.translate(0, -sc(0.013)); ctx.strokeStyle = bc[0]; ctx.lineWidth = sc(0.028); barLine(z0, z1); ctx.stroke(); ctx.restore();
      if (part) post(-BZ);
    }
    // ---- 体（立体）：u＝体の軸、f＝前、l＝左右。ひねり tw は 軸のまわりに 回す
    const tail = { x: 0, y: 0, vx: 0, vy: 0, on: false }, NP = 6;
    function drawFigure(J, th, phi, ell, tw, cos, air, dt) {
      const oc = (cos && cos.outfit) || ['#ff8a4c', '#ffd27a']; let c0 = oc[0], c1 = oc[1];
      if (cos && cos.rainbow) { const hu = Math.round((T * 90) % 360 / 6) * 6; c0 = hue(hu, 0.85, 0.58); c1 = hue((hu + 60) % 360, 0.9, 0.78); }
      const ct = Math.cos(tw), st = Math.sin(tw), fx = Math.cos(th), fy = Math.sin(th), gx = Math.cos(th + phi), gy = Math.sin(th + phi);
      const F = [ct * fx, ct * fy, -st], Lt = [st * fx, st * fy, ct], K = [ct * gx, ct * gy, -st];   // 前・左・ひざの前
      const pr = (p, a, b, c, z) => [sx(p[0] + (a || 0) + ((p[2] || 0) + (z || 0)) * ob.x), sy(p[1] + (b || 0) + ((p[2] || 0) + (z || 0)) * ob.y)];
      const at = (p, v, k, v2, k2) => [p[0] + v[0] * k + (v2 ? v2[0] * k2 : 0), p[1] + v[1] * k + (v2 ? v2[1] * k2 : 0), (p[2] || 0) + v[2] * k + (v2 ? v2[2] * k2 : 0)];
      const P2 = p => [X3(p[0], p[2]), Y3(p[1], p[2])];
      const hand = [J.hand.x, J.hand.y, 0], sho = [J.shoulder.x, J.shoulder.y, 0], hip = [J.hip.x, J.hip.y, 0], kn = [J.knee.x, J.knee.y, 0], ft = [J.feet.x, J.feet.y, 0];
      const tuck = air ? clamp((phi - 0.95) / 0.8, 0, 1) : 0, wrap = air ? Math.abs(st) : 0, kb = clamp((phi - 0.35) / 1.6, 0, 1) * (air ? 0.2 : 0.09) + 0.012;
      const thigh = v => [hip[0] + (kn[0] - hip[0]) * v, hip[1] + (kn[1] - hip[1]) * v, 0];
      const knee = at(thigh(1), K, kb), foot = [lerp(ft[0], hip[0], tuck * 0.36), lerp(ft[1], hip[1], tuck * 0.36), 0];
      const u = [(sho[0] - hip[0]), (sho[1] - hip[1])], ul = Math.hypot(u[0], u[1]) || 1; u[0] /= ul; u[1] /= ul;
      const headC = [sho[0] + u[0] * 0.2 + F[0] * 0.02, sho[1] + u[1] * 0.2 + F[1] * 0.02, F[2] * 0.02];
      const skin = shade('#f3c39b'), top = shade(c0), trim = shade(c1), pants = shade('#f7f4ff'), grip = shade('#8a5a3a'), hair = shade('#3b2a48'), ink = 'rgba(28,16,54,.55)';
      const near = ct >= 0 ? -1 : 1, ow = sc(0.022);
      const arm = s => { // 肩→ひじ→手
        const S0 = at(sho, Lt, s * 0.165), H0 = air ? at(hand, Lt, s * 0.12) : [hand[0], hand[1], (Lt[2] >= 0 ? 1 : -1) * s * HZ];
        let H1 = H0; if (tuck > 0) { const c = at(at(knee, K, 0.1), Lt, s * 0.12); H1 = H0.map((v, i) => lerp(v, c[i], tuck)); } if (wrap > 0.02) { const c = at(at(sho, F, 0.17), Lt, -s * 0.05); c[0] -= u[0] * 0.16; c[1] -= u[1] * 0.16; H1 = H1.map((v, i) => lerp(v, c[i], wrap)); }
        const dx = H1[0] - S0[0], dy = H1[1] - S0[1], dz = H1[2] - S0[2], d = Math.hypot(dx, dy, dz), L = 0.72, bn = Math.sqrt(Math.max(0, L * L - d * d)) * 0.5 + 0.012, e = at([(S0[0] + H1[0]) / 2, (S0[1] + H1[1]) / 2, (S0[2] + H1[2]) / 2], air && tuck + wrap > 0.3 ? Lt : F, (air && tuck + wrap > 0.3 ? s : 1) * bn);
        return [P2(S0), P2(e), P2(H1)];
      };
      const strad = air ? clamp(1.25 - Math.abs(J.hip.x) / 1.1, 0, 1) * clamp((J.hip.y - W.barY) / 0.5, 0, 1) * (1 - tuck) * (1 - wrap) : 0;   // 鉄棒の上では 足を開く
      const leg = s => { const spread = 0.075 - tuck * 0.01 + strad * 0.3, sp2 = spread + strad * 0.28; return [P2(at(hip, Lt, s * 0.085)), P2(at(knee, Lt, s * spread)), P2(at(foot, Lt, s * (sp2 - 0.02))), P2(at([foot[0] + (foot[0] - knee[0]) * 0.32, foot[1] + (foot[1] - knee[1]) * 0.32, 0], Lt, s * (sp2 - 0.02 + strad * 0.05), K, 0.03))]; };
      const dArm = (a, o, fl) => { limb(a[0][0], a[0][1], sc(0.068) + o, a[1][0], a[1][1], sc(0.05) + o, skin, fl); limb(a[1][0], a[1][1], sc(0.052) + o, a[2][0], a[2][1], sc(0.038) + o, skin, fl); if (!fl) { limb(lerp(a[1][0], a[2][0], 0.68), lerp(a[1][1], a[2][1], 0.68), sc(0.046), a[2][0], a[2][1], sc(0.045), grip); limb(a[0][0], a[0][1], sc(0.076), lerp(a[0][0], a[1][0], 0.3), lerp(a[0][1], a[1][1], 0.3), sc(0.069), top); } limb(a[2][0], a[2][1], sc(0.052) + o, a[2][0] + 0.1, a[2][1], sc(0.052) + o, skin, fl); };
      const dLeg = (a, o, fl) => { limb(a[0][0], a[0][1], sc(0.1) + o, a[1][0], a[1][1], sc(0.068) + o, pants, fl); limb(a[1][0], a[1][1], sc(0.068) + o, a[2][0], a[2][1], sc(0.042) + o, pants, fl); limb(a[2][0], a[2][1], sc(0.046) + o, a[3][0], a[3][1], sc(0.03) + o, trim, fl); };
      const sA = P2(at(sho, Lt, 0.1)), sB = P2(at(sho, Lt, -0.1)), hA = P2(at(hip, Lt, 0.055)), hB = P2(at(hip, Lt, -0.055)), W1 = [sho[0] * 0.42 + hip[0] * 0.58, sho[1] * 0.42 + hip[1] * 0.58, 0], wA = P2(at(W1, Lt, 0.05)), wB = P2(at(W1, Lt, -0.05));
      const torso = (o, fl) => { const r1 = sc(0.125) + o, r2_ = sc(0.098) + o, r3 = sc(0.112) + o, n = 3; for (let i = 0; i <= n; i++) { const t = i / n, S1 = [lerp(sA[0], sB[0], t), lerp(sA[1], sB[1], t)], M = [lerp(wA[0], wB[0], t), lerp(wA[1], wB[1], t)], H1 = [lerp(hA[0], hB[0], t), lerp(hA[1], hB[1], t)]; limb(S1[0], S1[1], r1, M[0], M[1], r2_, top, fl); limb(M[0], M[1], r2_, H1[0], H1[1], r3, top, fl); if (!fl) limb(H1[0], H1[1], r3, lerp(H1[0], M[0], 0.12), lerp(H1[1], M[1], 0.12), r3 * 0.97, pants); } };
      const hc = P2(headC), hr = sc(0.132), up = [u[0], -u[1]], fs = [F[0] + F[2] * ob.x, -(F[1] + F[2] * ob.y)], toCam = -F[2] + 0.28 * F[0];   // 顔が こちらを 向く ぐあい
      const aF = arm(-near), aN = arm(near), lF = leg(-near), lN = leg(near), neck = P2(sho);
      // 影のふち（どの背景でも 見えるように）
      dArm(aF, ow, ink); dLeg(lF, ow, ink); torso(ow, ink); dLeg(lN, ow, ink); dArm(aN, ow, ink); ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(hc[0], hc[1], hr * 1.1 + ow, 0, 6.3); ctx.fill();
      if (q >= 1 && cos && cos.trail) { ctx.globalAlpha = 0.16; const gl = c1; torso(sc(0.07), gl); ctx.globalAlpha = 1; }
      dArm(aF, 0); dLeg(lF, 0);
      // うしろがみ（ゆれる）
      const back = [hc[0] - fs[0] * hr * 0.85 + up[0] * hr * 0.35, hc[1] - fs[1] * hr * 0.85 + up[1] * hr * 0.35], ln = hr * 1.5;
      if (!tail.on || Math.hypot(tail.x - back[0], tail.y - back[1]) > ln * 4) { tail.x = back[0]; tail.y = back[1] + ln; tail.vx = tail.vy = 0; tail.on = true; }
      { const s = Math.min(dt || 0.016, 0.033); tail.vy += hr * 70 * s; tail.vx *= 1 - 3 * s; tail.vy *= 1 - 3 * s; let x = tail.x + tail.vx * s, y = tail.y + tail.vy * s; const dx = x - back[0], dy = y - back[1], d = Math.hypot(dx, dy) || 1; x = back[0] + dx / d * ln; y = back[1] + dy / d * ln; if (s > 0.001) { tail.vx = clamp((x - tail.x) / s, -hr * 90, hr * 90); tail.vy = clamp((y - tail.y) / s, -hr * 90, hr * 90); } tail.x = x; tail.y = y; }
      limb(back[0], back[1], hr * 0.36, lerp(back[0], tail.x, 0.55), lerp(back[1], tail.y, 0.55), hr * 0.34, hair); limb(lerp(back[0], tail.x, 0.55), lerp(back[1], tail.y, 0.55), hr * 0.34, tail.x, tail.y, hr * 0.1, hair);
      if (ct * near < 0 || tuck < 0.5) dLeg(lN, 0);
      torso(0); // もよう：ななめの帯
      { const a = P2(at(sho, F, 0.1, Lt, near * 0.07)), b = P2(at(W1, F, 0.075, Lt, near * 0.09)), c = P2(at(hip, F, -0.02, Lt, near * 0.13)); ctx.strokeStyle = trim.mid; ctx.lineWidth = sc(0.05); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke(); }
      if (!(ct * near < 0 || tuck < 0.5)) dLeg(lN, 0); 
      // 首・頭
      limb(neck[0], neck[1], sc(0.05), hc[0], hc[1], sc(0.05), skin);
      limb(hc[0] - fs[0] * hr * 0.16 + up[0] * hr * 0.12, hc[1] - fs[1] * hr * 0.16 + up[1] * hr * 0.12, hr * 1.03, hc[0] - fs[0] * hr * 0.1, hc[1] - fs[1] * hr * 0.1, hr, hair);
      if (toCam > -0.75) {
        const o = 0.3, fxs = hc[0] + fs[0] * hr * o - up[0] * hr * 0.14, fys = hc[1] + fs[1] * hr * o - up[1] * hr * 0.14, fr = hr * (0.6 + 0.2 * clamp(toCam + 0.6, 0, 1)), g = ctx.createRadialGradient(fxs + V.light[0] * fr * 0.4, fys + V.light[1] * fr * 0.4, fr * 0.1, fxs, fys, fr * 1.1); g.addColorStop(0, '#ffe6cf'); g.addColorStop(0.6, '#f6c9a2'); g.addColorStop(1, '#d99a78'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fxs, fys, fr, 0, 6.3); ctx.fill();
        const lx_ = [Lt[0] + Lt[2] * ob.x, -(Lt[1] + Lt[2] * ob.y)]; const vis = s => -(F[2] * 0.75 + Lt[2] * s * 0.6) + 0.12 > 0;   // こちら側の 目だけ
        for (const s of [-1, 1]) { if (!vis(s)) continue; const ex = hc[0] + fs[0] * hr * 0.72 + lx_[0] * s * hr * 0.36 - up[0] * hr * 0.05, ey = hc[1] + fs[1] * hr * 0.72 + lx_[1] * s * hr * 0.36 - up[1] * hr * 0.05; ctx.fillStyle = '#2a1838'; ctx.beginPath(); ctx.ellipse(ex, ey, hr * 0.1, hr * 0.17, Math.atan2(up[1], up[0]) + PI / 2, 0, 6.3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + up[0] * hr * 0.06, ey + up[1] * hr * 0.06, hr * 0.045, 0, 6.3); ctx.fill(); }
        ctx.fillStyle = hair.mid; ctx.beginPath(); const bx = hc[0] + up[0] * hr * 0.62 + fs[0] * hr * 0.32, by = hc[1] + up[1] * hr * 0.62 + fs[1] * hr * 0.32; ctx.ellipse(bx, by, hr * 0.62, hr * 0.34, Math.atan2(fs[1], fs[0]), 0, 6.3); ctx.fill();
      }
      { const a = [hc[0] + up[0] * hr * 0.42 - fs[0] * hr * 0.98, hc[1] + up[1] * hr * 0.42 - fs[1] * hr * 0.98], b = [hc[0] + up[0] * hr * 0.42 + fs[0] * hr * 0.98, hc[1] + up[1] * hr * 0.42 + fs[1] * hr * 0.98]; ctx.strokeStyle = top.mid; ctx.lineWidth = hr * 0.22; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(hc[0] + up[0] * hr * 0.24, hc[1] + up[1] * hr * 0.24, b[0], b[1]); ctx.stroke(); }
      dArm(aN, 0);
    }
    function drawTrail(cos) {
      if (q === 0 || TR.n < 3) return;
      const tc = (cos && cos.trail) || { c: '#ffffff' };
      const n = Math.min(TR.n, q >= 2 ? 80 : 40);
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        const X = pass ? TR.fx : TR.hx, Y = pass ? TR.fy : TR.hy;
        for (let i = 1; i < n; i++) {
          const i0 = (TR.i - i + 120) % 120, i1 = (TR.i - i + 1 + 120) % 120;
          const a = (1 - i / n); ctx.globalAlpha = a * a * (pass ? 0.55 : 0.4);
          ctx.strokeStyle = tc.rainbow ? 'hsl(' + (((T * 120) + i * 8) % 360) + ',90%,70%)' : tc.c;
          ctx.lineWidth = sc(0.07 + 0.1 * a);
          ctx.beginPath(); ctx.moveTo(sx(X[i0]), sy(Y[i0])); ctx.lineTo(sx(X[i1]), sy(Y[i1])); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }
    function drawSwoosh(o, S) {                                    // 大車輪のときの 残像の弧
      if (q === 0 || o.phase !== 'hang') return; const sp = Math.abs(o.thd); if (sp < 3.2) return;
      const a = clamp((sp - 3.2) / 4, 0, 1) * 0.55, cxp = sx(0), cyp = sy(W.barY - flex.x * 0), r = sc(1.5), dir = o.thd > 0 ? 1 : -1;
      // th は 下 = 0、反時計。canvas の角度に直す：x=sin th, y_world=-cos th → 画面の角 = atan2(-(-cos th)... ) = th - PI/2 の反対まわり
      const ang = -(o.th - PI / 2) ;     // 画面（y が下）の角度
      for (let i = 0; i < 5; i++) {
        const t0 = ang + dir * (0.06 + i * 0.16), t1 = ang + dir * (0.5 + i * 0.1);
        ctx.globalAlpha = a * (1 - i / 5) * 0.7; ctx.strokeStyle = i % 2 ? '#ffe9a8' : '#ffffff'; ctx.lineWidth = sc(0.05 + 0.05 * (1 - i / 5)); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(cxp, cyp, r * (1 - i * 0.07), t0, t1, dir > 0); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function drawParticles() {
      for (let c = 0; c < PCOL.length; c++) {
        let any = false;
        for (let i = 0, n = 0; i < MAXP && n < P.n; i++) {
          if (P.life[i] <= 0) continue; n++; if (P.col[i] !== c) continue;
          if (!any) { any = true; ctx.fillStyle = 'rgb(' + PCOL[c] + ')'; }
          const a = clamp(P.life[i] / P.max[i], 0, 1); ctx.globalAlpha = a * 0.9;
          const r = sc(P.size[i]) * (0.4 + a * 0.8); ctx.beginPath(); ctx.arc(sx(P.x[i]), sy(P.y[i]), Math.max(0.6, r), 0, 6.3); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      for (const r of rings) { const t = r.t / r.life, rad = sc(r.max * (1 - Math.pow(1 - t, 2))); ctx.globalAlpha = (1 - t) * 0.8; ctx.strokeStyle = 'rgb(' + r.col + ')'; ctx.lineWidth = Math.max(1, sc(0.06) * (1 - t)); ctx.beginPath(); ctx.arc(sx(r.x), sy(r.y), rad, 0, 6.3); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    function drawShadow(cx_, comY) {
      const hgt = clamp(comY, 0, 8), k = 1 - hgt / 9, y0 = sy(0);
      ctx.fillStyle = 'rgba(20,10,50,' + (0.34 * k).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(sx(cx_), y0, sc(0.9 * k + 0.2), sc(0.12 * k + 0.03), 0, 0, 6.3); ctx.fill();
    }
    function zoneArc(view) {                                       // はなすとよい角度（鉄棒のまわりの弧）
      const z = view.zone; if (!z || !z.length) return;
      const cxp = sx(0), cyp = sy(W.barY), r = sc(1.95);
      const pt = th => [cxp + Math.sin(th) * r, cyp + Math.cos(th) * r];
      ctx.lineCap = 'round';
      // 予想の通り道（うすい点）
      if (view.path) { ctx.fillStyle = 'rgba(255,255,255,.28)'; for (let i = 0; i < view.path.length; i++) { const p = pt(view.path[i]); ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, 6.3); ctx.fill(); } }
      const pulse = 0.6 + 0.4 * Math.sin(T * 8);
      for (const t of z) { const p = pt(t); ctx.globalAlpha = 0.35 + 0.45 * pulse; ctx.fillStyle = '#8dffb8'; ctx.beginPath(); ctx.arc(p[0], p[1], sc(0.08), 0, 6.3); ctx.fill(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(p[0], p[1], sc(0.2), 0, 6.3); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    // ---------------------------------------------------------------- HUD
    function text(t, x, y, size, col, al, stroke) {
      ctx.font = '800 ' + size + 'px ' + FONT; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle';
      if (stroke !== false) { ctx.lineWidth = Math.max(2, size * 0.18); ctx.strokeStyle = 'rgba(20,12,50,.75)'; ctx.lineJoin = 'round'; ctx.strokeText(t, x, y); }
      ctx.fillStyle = col || '#fff'; ctx.fillText(t, x, y);
    }
    function drawHud(view) {
      const hud = view.hud; if (!hud) return;
      const u = Math.min(w, h * 1.4) / 520;                           // 文字の大きさの基準
      const pad = 10 * u + 6;
      if (hud.top) { // 得点・時間
        ctx.fillStyle = 'rgba(20,12,50,.42)'; rr_(pad - 8 * u, pad - 6 * u, (hud.top.score ? 158 : 24 + Math.min(230, hud.top.label.length * 16)) * u, (hud.top.score ? hud.top.time != null ? 72 : 54 : 36) * u, 12 * u); ctx.fill();
        if (hud.top.score) { text(hud.top.score, pad, pad + 14 * u, 26 * u, '#fff', 'left'); text(hud.top.label, pad, pad + 38 * u, 11 * u, 'rgba(255,255,255,.85)', 'left'); }
        else text(hud.top.label, pad, pad + 12 * u, 16 * u, '#fff', 'left');
        if (hud.top.time != null) { const bw = 120 * u, bx = pad, by = pad + 54 * u; ctx.fillStyle = 'rgba(20,12,50,.5)'; rr_(bx, by, bw, 7 * u, 3.5 * u); ctx.fill(); ctx.fillStyle = hud.top.time < 0.2 ? '#ff7a6b' : '#ffd34d'; rr_(bx, by, Math.max(2, bw * clamp(hud.top.time, 0, 1)), 7 * u, 3.5 * u); ctx.fill(); }
      }
      if (hud.power) { // いきおいメーター（縦）
        const p = hud.power, bw = 12 * u, bh = Math.min(h * 0.4, 180 * u), bx = w - pad - bw - 14 * u, by = pad + 74 * u, vmax = 10;
        ctx.fillStyle = 'rgba(20,12,50,.5)'; rr_(bx, by, bw, bh, 6 * u); ctx.fill();
        const f = clamp(Math.abs(p.v) / vmax, 0, 1);
        const g = ctx.createLinearGradient(0, by + bh, 0, by); g.addColorStop(0, '#6fe8ff'); g.addColorStop(0.6, '#ffd34d'); g.addColorStop(1, '#ff6a5a');
        ctx.fillStyle = g; rr_(bx, by + bh * (1 - f), bw, bh * f, 6 * u); ctx.fill();
        if (p.need) { const y0 = by + bh * (1 - p.need[1] / vmax), y1 = by + bh * (1 - p.need[0] / vmax); ctx.fillStyle = 'rgba(141,255,184,.45)'; ctx.fillRect(bx - 4, y0, bw + 8, y1 - y0); ctx.strokeStyle = '#8dffb8'; ctx.lineWidth = 1.5; ctx.strokeRect(bx - 4, y0, bw + 8, y1 - y0); }
        text((hud.lab || ['いきおい'])[0], bx + bw / 2, by - 10 * u, 10 * u, 'rgba(255,255,255,.9)', 'center');
        if (p.G > p.soft) text(hud.lab ? hud.lab[2] : 'にぎりが あぶない！', bx + bw / 2 - 6 * u, by + bh + 14 * u, 11 * u, '#ff9a8a', 'right');
      }
      if (hud.decl) { // ルーティンのチェック
        let y = pad + 18 * u + 0; for (const d of hud.decl) { text((d.done ? '✓ ' : '・ ') + d.name, w - pad - 34 * u, y, 11 * u, d.done ? '#8dffb8' : 'rgba(255,255,255,.85)', 'right'); y += 15 * u; }
      }
      if (hud.cue) { const a = 0.75 + 0.25 * Math.sin(T * 10); ctx.globalAlpha = a; text(hud.cue.text, w / 2, h * 0.2, 26 * u, hud.cue.col || '#8dffb8', 'center'); ctx.globalAlpha = 1; if (hud.cue.sub) text(hud.cue.sub, w / 2, h * 0.2 + 24 * u, 12 * u, 'rgba(255,255,255,.9)', 'center'); }
      if (hud.bend != null) { // 曲げメーター（まるい）
        const r = 20 * u, bx = pad + r + 4, by = h - pad - r - 4 - (hud.bendLift || 0);
        ctx.strokeStyle = 'rgba(20,12,50,.55)'; ctx.lineWidth = 7 * u; ctx.beginPath(); ctx.arc(bx, by, r, 0, 6.3); ctx.stroke();
        const f = clamp(hud.bend, 0, 1); ctx.strokeStyle = f > 0.8 ? '#ffd34d' : '#6fe8ff'; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.arc(bx, by, r, -PI / 2, -PI / 2 + f * 6.283); ctx.stroke();
        text(hud.lab ? hud.lab[1] : 'まげ', bx, by, 9 * u, '#fff', 'center');
      }
      // ポップアップ（わざ名）
      let py = h * 0.3;
      for (const p of pop) { const t = p.t / p.max, a = t < 0.1 ? t / 0.1 : t > 0.75 ? (1 - t) / 0.25 : 1, sc_ = 1 + (t < 0.12 ? (0.12 - t) * 4 : 0); ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.translate(w / 2, py - t * 18 * u); ctx.scale(sc_, sc_); text(p.text, 0, 0, 20 * u, p.col, 'center'); if (p.sub) text(p.sub, 0, 22 * u, 12 * u, '#fff', 'center'); ctx.restore(); py += 46 * u; }
      if (hud.banner) { const b = hud.banner, t = clamp(b.t / b.max, 0, 1), a = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 1; ctx.globalAlpha = a; text(b.text, w / 2, h * 0.42, 38 * u, b.col || '#fff', 'center'); if (b.sub) text(b.sub, w / 2, h * 0.42 + 34 * u, 14 * u, '#fff', 'center'); ctx.globalAlpha = 1; }
      if (hud.dbg) text(hud.dbg, pad, h - pad - 6 * u, 10 * u, 'rgba(255,255,255,.85)', 'left', false);
    }

    // ---------------------------------------------------------------- 1コマ
    function draw(view) {
      const b = view.b; if (!b) return;
      interp(view.a, b, view.alpha == null ? 1 : view.alpha, out);
      const d = view.dawn == null ? 0.2 : view.dawn;
      // カメラ（実時間でなめらかに追う）
      const hang = out.phase === 'hang';
      let cxw, cyw;
      if (hang) { const c = E.comRel(out.th, out.phi, out.ell); cxw = c.x; cyw = W.barY + c.y; } else { cxw = out.x; cyw = out.y; }
      const dtv = view.dt || 0.016, k = 1 - Math.exp(-dtv * (view.camSpeed || 4.5));
      cam.tx = clamp(cxw * 0.35, -2.4, 2.4); cam.ty = clamp(lerp(2.35, cyw, 0.5), 2.0, 6.4);
      cam.tz = view.title ? 1.0 : clamp(1.04 - Math.max(0, cyw - 3.9) * 0.09 - (hang ? 0 : 0.05) - clamp(Math.abs(cxw) - 2, 0, 3) * 0.04, 0.55, 1.1);
      if (view.title) { if (w > h) cam.tx += 1.5; else cam.ty -= 1.5; cam.tz = 1; }
      cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; cam.z += (cam.tz - cam.z) * k;
      drawSky(d); drawGround();
      if (hang) { const c = E.comRel(out.th, out.phi, out.ell), l = Math.hypot(c.x, c.y) || 1, k = clamp(0.034 * Math.abs(out.G || 1) * (view.soft || 1), 0, 0.34) - flex.x * 0.5; flex.tx = c.x / l * k; flex.ty = c.y / l * k; } else flex.tx = flex.ty = 0;
      drawShadow(cxw, cyw);
      drawBar(view.cos, 0);
      if (view.zone && view.showZone !== false) zoneArc(view);
      drawTrail(view.cos);
      drawSwoosh(out, b);
      // 体
      let J;
      if (hang) { const j = E.joints(out.th, out.phi, out.ell), oy = W.barY + flex.by, o = { }; for (const kk of Object.keys(j)) o[kk] = { x: flex.bx + j[kk].x, y: oy + j[kk].y }; J = o; }
      else {
        const c = E.comRel(out.th, out.phi, B.Lu), hx = out.x - c.x, hy = out.y - c.y, j = E.joints(out.th, out.phi, B.Lu), o = {};
        for (const kk of Object.keys(j)) o[kk] = { x: hx + j[kk].x, y: hy + j[kk].y };
        if (view.relOff) { const t = view.relOff; for (const kk of Object.keys(o)) { o[kk].x += t.x; o[kk].y += t.y; } }
        J = o;
      }
      if (out.catchOff && hang) { const t = 1 - clamp(out.catchOff.t / 6, 0, 1); for (const kk of Object.keys(J)) { J[kk].x += out.catchOff.x * t * t; J[kk].y += out.catchOff.y * t * t; } }
      drawFigure(J, out.th, out.phi, out.ell, out.tw, view.cos, !hang, dtv); drawBar(view.cos, 1);
      if (beamImg) ctx.drawImage(beamImg, 0, 0, w, h);
      drawParticles();
      if (view.com) { // 調整用：重心（COM）・速度・いまの「はなす候補」の見える化（?debug のみ）
        const c = view.com, px = sx(c.x), py = sy(c.y); ctx.lineWidth = 2; ctx.strokeStyle = '#00ffd0'; ctx.beginPath(); ctx.arc(px, py, 7, 0, 6.3); ctx.moveTo(px - 11, py); ctx.lineTo(px + 11, py); ctx.moveTo(px, py - 11); ctx.lineTo(px, py + 11); ctx.stroke();
        ctx.strokeStyle = '#ff5ad2'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + c.vx * sc(0.12), py - c.vy * sc(0.12)); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(sx(0), sy(W.barY), sc(1.95), 0, 6.3); ctx.stroke();
      }
      if (q >= 2) { // ふちを少しくらく（ビネット）
        const vg = ctx.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.45, w / 2, h * 0.5, Math.max(w, h) * 0.8); vg.addColorStop(0, 'rgba(10,6,40,0)'); vg.addColorStop(1, 'rgba(10,6,40,.32)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
      }
      drawHud(view);
      return J;
    }
    function drawTitle(t, cos) {      // タイトル画面の うしろに 流す：ゆっくりふれる体（物理は使わない）
      const th = Math.sin(t * 1.6) * 1.1 + 0.0, phi = clamp(Math.sin(t * 1.6 + 1.1) * 0.5 + 0.2, -0.3, 1.2);
      const S = { b: { th, phi, ell: B.Lu - 0.15 * Math.max(0, Math.sin(t * 1.6 + 1.1)), x: 0, y: 0, tw: 0, phase: 'hang', G: 1, thd: Math.cos(t * 1.6) * 1.7, jump: 0, catchOff: null }, a: null, alpha: 1, dawn: 0.3 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.15)), cos, title: true, dt: 0.016 };
      return draw(S);
    }
    function worldToScreen(x, y) { return { x: sx(x), y: sy(y) }; }
    function addPop(text, sub, col) { popup(text, sub, col); }
    return { resize, setQuality, setPlace, setOb(x, y) { ob.x = x; ob.y = y; }, get place() { return place; }, draw, drawTitle, update, fx, tick, reset, spawn, burst, ring, shake: shakeIt, popup: addPop, worldToScreen, get quality() { return q; }, get cam() { return cam; }, get w() { return w; }, get h() { return h; }, get particles() { return P.n; }, flex, skyAt };
  }
  const API = { create, skyAt };
  root.HighbarArt = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
