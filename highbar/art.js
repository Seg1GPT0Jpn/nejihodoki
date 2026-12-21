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
    const flex = { x: 0, v: 0 };                                       // 鉄棒のしなり（m）
    const MAXP = 360;
    const P = { x: new Float32Array(MAXP), y: new Float32Array(MAXP), vx: new Float32Array(MAXP), vy: new Float32Array(MAXP), life: new Float32Array(MAXP), max: new Float32Array(MAXP), size: new Float32Array(MAXP), col: new Uint8Array(MAXP), kind: new Uint8Array(MAXP), n: 0, next: 0 };
    const PCOL = ['255,255,255', '255,230,150', '150,230,255', '255,150,190', '210,190,140', '190,255,170'];
    const rings = [];                                                  // { x, y, r, max, life, col }
    const TR = { n: 0, hx: new Float32Array(120), hy: new Float32Array(120), fx: new Float32Array(120), fy: new Float32Array(120), i: 0 };
    const pop = [];                                                    // わざの ポップアップ { text, sub, t, max, col }
    let bg = null, bgKey = '', stars = [], clouds = [], islands = [];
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
      pxm = Math.min(h / 8.6, w / 6.2);
      bgKey = '';
      buildStatic();
    }
    function setQuality(v) { q = clamp(v | 0, 0, 2); resize(w, h, opts.dpr || (root.devicePixelRatio || 1)); }
    function buildStatic() {
      stars = []; for (let i = 0; i < (q ? 70 : 30); i++) stars.push({ x: r2() * 1.2, y: r2() * 0.55, r: 0.6 + r2() * 1.2, p: r2() * 6.28 });
      clouds = []; const nc = q === 0 ? 5 : q === 1 ? 9 : 14;
      for (let i = 0; i < nc; i++) clouds.push({ x: r2() * 2.4 - 0.2, y: 0.12 + r2() * 0.62, s: 0.5 + r2() * 1.1, sp: 0.4 + r2() * 0.7, layer: i % 3, k: i % 3 });
      islands = [{ x: 0.12, y: 0.52, s: 1.0, k: 0 }, { x: 0.62, y: 0.46, s: 0.7, k: 1 }, { x: 0.92, y: 0.58, s: 1.2, k: 2 }];
      // くもの絵（ふわふわ）
      cloudSprites = [0, 1, 2].map(i => makeCloud(i));
      sunSprite = makeSun();
    }
    let cloudSprites = [], sunSprite = null;
    function off(wd, ht) { const c = (typeof document !== 'undefined') ? document.createElement('canvas') : { getContext() { return null; } }; c.width = Math.max(2, wd | 0); c.height = Math.max(2, ht | 0); return c; }
    function makeCloud(i) {
      const wd = 260, ht = 170, c = off(wd, ht), g = c.getContext && c.getContext('2d'); if (!g) return null;
      const blobs = [[0.2, 0.55, 0.17], [0.38, 0.42, 0.22], [0.58, 0.45, 0.2], [0.76, 0.55, 0.16], [0.5, 0.58, 0.2]];
      for (const bl of blobs) { const gr = g.createRadialGradient(bl[0] * wd, bl[1] * ht, 2, bl[0] * wd, bl[1] * ht, bl[2] * wd * 0.9); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.6, 'rgba(255,250,246,.55)'); gr.addColorStop(1, 'rgba(255,245,240,0)'); g.fillStyle = gr; g.beginPath(); g.arc(bl[0] * wd, bl[1] * ht, bl[2] * wd * 0.9, 0, 6.3); g.fill(); }
      return c;
    }
    function makeSun() {
      const s = 360, c = off(s, s), g = c.getContext && c.getContext('2d'); if (!g) return null;
      const gr = g.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,235,1)'); gr.addColorStop(0.12, 'rgba(255,240,190,.95)'); gr.addColorStop(0.3, 'rgba(255,196,120,.38)'); gr.addColorStop(1, 'rgba(255,150,100,0)');
      g.fillStyle = gr; g.fillRect(0, 0, s, s); return c;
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
    function reset() { P.n = 0; P.next = 0; rings.length = 0; TR.n = 0; pop.length = 0; flex.x = 0; flex.v = 0; shake.t = 0; cam.tx = 0; cam.ty = 2.6; cam.tz = 1; cam.x = 0; cam.y = 2.6; cam.z = 1; }
    function update(dt) {                                         // 実時間（秒）で進める
      dt = Math.min(dt, 0.05); T += dt;
      for (let i = 0, n = 0; i < MAXP && n < P.n; i++) { if (P.life[i] <= 0) continue; n++; P.life[i] -= dt; P.x[i] += P.vx[i] * dt; P.y[i] += P.vy[i] * dt; if (P.kind[i] === 0) { P.vy[i] -= 6 * dt; P.vx[i] *= (1 - 1.5 * dt); } }
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; if (r.t >= r.life) rings.splice(i, 1); }
      for (let i = pop.length - 1; i >= 0; i--) { pop[i].t += dt; if (pop[i].t > pop[i].max) pop.splice(i, 1); }
      // 鉄棒のしなり（ばね）
      const k = 160, c = 9; flex.v += (-k * flex.x - c * flex.v) * dt; flex.x += flex.v * dt; flex.x = clamp(flex.x, -0.5, 0.2);
      if (shake.t > 0) { shake.t -= dt; const m = shake.m * clamp(shake.t / 0.3, 0, 1); sh.x = (Math.sin(T * 91) + Math.sin(T * 53)) * m * pxm * 0.5; sh.y = (Math.cos(T * 77) + Math.sin(T * 61)) * m * pxm * 0.5; } else { sh.x = 0; sh.y = 0; }
    }

    // ---------------------------------------------------------------- 描画のぶひん
    function interp(a, b, al, o) {
      if (!a || a.jump !== b.jump || a.phase !== b.phase || al >= 1) { o.th = b.th; o.phi = b.phi; o.ell = b.ell; o.x = b.x; o.y = b.y; o.tw = b.tw; }
      else { o.th = lerp(a.th, b.th, al); o.phi = lerp(a.phi, b.phi, al); o.ell = lerp(a.ell, b.ell, al); o.x = lerp(a.x, b.x, al); o.y = lerp(a.y, b.y, al); o.tw = lerp(a.tw, b.tw, al); }
      o.phase = b.phase; o.G = b.G; o.thd = b.thd; o.catchOff = b.catchOff;
    }
    function drawSky(d, view) {
      const s = skyAt(d), g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, rgb(s.top)); g.addColorStop(0.45, rgb(s.mid)); g.addColorStop(0.78, rgb(s.low)); g.addColorStop(1, rgb(s.hor));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // 星
      const sa = clamp(1 - d * 1.8, 0, 1);
      if (sa > 0.02) { ctx.fillStyle = '#fff'; for (const st of stars) { ctx.globalAlpha = sa * (0.5 + 0.5 * Math.sin(T * 1.7 + st.p)); ctx.fillRect(st.x * w * 0.9 - cam.x * 2, st.y * h, st.r, st.r); } ctx.globalAlpha = 1; }
      // 太陽（のぼってくる）
      const sunY = lerp(h * 0.88, h * 0.34, clamp(d * 1.25, 0, 1)), sunX = w * 0.72 - cam.x * 4;
      if (sunSprite) { const ss = h * (q ? 1.35 : 1.0); ctx.globalAlpha = 0.9; ctx.drawImage(sunSprite, sunX - ss / 2, sunY - ss / 2, ss, ss); ctx.globalAlpha = 1; }
      ctx.fillStyle = 'rgba(255,250,225,.95)'; ctx.beginPath(); ctx.arc(sunX, sunY, h * 0.045, 0, 6.3); ctx.fill();
      // 遠くの島
      if (q >= 1) for (const is of islands) drawIsland(is, s, d);
      // 雲
      const bounds = clouds.length;
      for (let i = 0; i < bounds; i++) {
        const c = clouds[i]; if (c.k === 2 && q < 2) continue; const par = [0.06, 0.14, 0.28][c.k];
        const cxp = (((c.x + T * 0.004 * c.sp) % 2.4) + 2.4) % 2.4 - 0.3, x = cxp * w - cam.x * pxm * par * cam.z, y = c.y * h + (c.k - 1) * 0.0 - (cam.y - 2.6) * pxm * par * 0.5;
        const spr = cloudSprites[c.k]; if (!spr) continue; const cw = (120 + c.k * 70) * c.s * (h / 540);
        ctx.globalAlpha = [0.55, 0.7, 0.9][c.k] * (0.55 + 0.45 * clamp(d + 0.35, 0, 1)); ctx.drawImage(spr, x - cw / 2, y - cw * 0.33, cw, cw * 0.654);
      }
      ctx.globalAlpha = 1;
      // 朝もや（ちかく）
      const hz = ctx.createLinearGradient(0, h * 0.62, 0, h); hz.addColorStop(0, 'rgba(255,214,170,0)'); hz.addColorStop(1, 'rgba(255,214,170,' + (0.34 - d * 0.14).toFixed(3) + ')'); ctx.fillStyle = hz; ctx.fillRect(0, h * 0.62, w, h * 0.38);
    }
    function drawIsland(is, s, d) {
      const x = is.x * w - cam.x * pxm * 0.05, y = is.y * h - (cam.y - 2.6) * pxm * 0.03, k = h * 0.075 * is.s;
      const col = mix(s.mid, [70, 70, 120], 0.55);
      ctx.fillStyle = col; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.moveTo(x - k * 1.6, y); ctx.quadraticCurveTo(x, y - k * (0.5 + is.k * 0.2), x + k * 1.6, y); ctx.lineTo(x + k * 0.9, y + k * 0.5); ctx.lineTo(x + k * 0.2, y + k * 1.5); ctx.lineTo(x - k * 0.5, y + k * 0.7); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
    function drawGround(s, d) {
      const y0 = sy(0), x0 = sx(-9.5), x1 = sx(9.5), th = sc(1.5);
      if (y0 > h + 4 && sy(-2) > h + 4) return;
      // 島の岩
      const rock = ctx.createLinearGradient(0, y0, 0, y0 + th * 1.7); rock.addColorStop(0, '#7b6c78'); rock.addColorStop(1, '#3d3552');
      ctx.fillStyle = rock; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(sx(6.8), y0 + th * 0.9); ctx.lineTo(sx(2.2), y0 + th * 1.8); ctx.lineTo(sx(-1.4), y0 + th * 2.1); ctx.lineTo(sx(-6.3), y0 + th * 0.9); ctx.closePath(); ctx.fill();
      // 草
      const grass = ctx.createLinearGradient(0, y0 - sc(0.1), 0, y0 + sc(0.28)); grass.addColorStop(0, mix([140, 210, 120], [96, 190, 120], d)); grass.addColorStop(1, mix([70, 150, 90], [50, 130, 90], d));
      ctx.fillStyle = grass; ctx.beginPath(); ctx.moveTo(x0, y0 - sc(0.02)); ctx.lineTo(x1, y0 - sc(0.02)); ctx.lineTo(x1 - sc(0.4), y0 + sc(0.34)); ctx.lineTo(x0 + sc(0.4), y0 + sc(0.34)); ctx.closePath(); ctx.fill();
      // マット（まん中が着地のめやす）
      const mx0 = sx(-4.6), mx1 = sx(4.6), mh = sc(0.2);
      const mg = ctx.createLinearGradient(0, y0 - mh, 0, y0); mg.addColorStop(0, '#ff9f6b'); mg.addColorStop(1, '#e0603f');
      ctx.fillStyle = mg; rr_(mx0, y0 - mh, mx1 - mx0, mh + sc(0.05), mh * 0.45); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(sx(-0.04), y0 - mh, sc(0.08), mh * 0.75);
      ctx.fillStyle = 'rgba(255,255,255,.28)'; for (let i = -4; i <= 4; i += 2) if (i) ctx.fillRect(sx(i) - 1, y0 - mh * 0.95, 2, mh * 0.6);
    }
    function rr_(x, y, wd, ht, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + wd, y, x + wd, y + ht, r); ctx.arcTo(x + wd, y + ht, x, y + ht, r); ctx.arcTo(x, y + ht, x, y, r); ctx.arcTo(x, y, x + wd, y, r); ctx.closePath(); }
    function drawBar(cos) {
      const by = W.barY, px = 2.2, bc = (cos && cos.bar) || ['#e9eef5', '#8a96a8'];
      const lx = sx(-px), rx = sx(px), yb = sy(by), yg = sy(0);
      // 支柱（細いパイプ＋ひも）
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(30,24,60,.55)'; ctx.lineWidth = sc(0.15);
      ctx.beginPath(); ctx.moveTo(lx, yg); ctx.lineTo(lx, yb); ctx.moveTo(rx, yg); ctx.lineTo(rx, yb); ctx.stroke();
      ctx.strokeStyle = '#c9d2e0'; ctx.lineWidth = sc(0.09); ctx.beginPath(); ctx.moveTo(lx, yg); ctx.lineTo(lx, yb); ctx.moveTo(rx, yg); ctx.lineTo(rx, yb); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx, yb + sc(0.2)); ctx.lineTo(sx(-4.2), yg); ctx.moveTo(rx, yb + sc(0.2)); ctx.lineTo(sx(4.2), yg); ctx.stroke();
      // 鉄棒（しなる）
      const sag = sc(-flex.x * 1.2);
      const g = ctx.createLinearGradient(0, yb - sc(0.07), 0, yb + sc(0.07)); g.addColorStop(0, bc[0]); g.addColorStop(1, bc[1]);
      ctx.strokeStyle = 'rgba(20,16,50,.7)'; ctx.lineWidth = sc(0.16);
      ctx.beginPath(); ctx.moveTo(lx, yb); ctx.quadraticCurveTo(sx(0), yb + sag * 2, rx, yb); ctx.stroke();
      ctx.strokeStyle = g; ctx.lineWidth = sc(0.095); ctx.beginPath(); ctx.moveTo(lx, yb); ctx.quadraticCurveTo(sx(0), yb + sag * 2, rx, yb); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = Math.max(1, sc(0.022)); ctx.beginPath(); ctx.moveTo(lx, yb - sc(0.025)); ctx.quadraticCurveTo(sx(0), yb - sc(0.025) + sag * 2, rx, yb - sc(0.025)); ctx.stroke();
      // 端のかざり
      ctx.fillStyle = bc[1]; ctx.beginPath(); ctx.arc(lx, yb, sc(0.1), 0, 6.3); ctx.arc(rx, yb, sc(0.1), 0, 6.3); ctx.fill();
      return sag;
    }
    // 体：関節 J（世界）、前向きベクトル f（th 方向の垂直）、ひねり tw
    function drawFigure(J, th, phi, ell, tw, cos, G, rainbow) {
      const oc = (cos && cos.outfit) || ['#ff8a4c', '#ffd27a'];
      let c0 = oc[0], c1 = oc[1];
      if (cos && cos.rainbow) { const hu = (T * 90) % 360; c0 = 'hsl(' + hu + ',85%,58%)'; c1 = 'hsl(' + ((hu + 60) % 360) + ',90%,78%)'; }
      const fx_ = Math.cos(th), fy_ = Math.sin(th), ct = Math.cos(tw), face = ct >= 0 ? 1 : -1;
      const hx = sx(J.hand.x), hy = sy(J.hand.y), shx = sx(J.shoulder.x), shy = sy(J.shoulder.y), hdx = sx(J.head.x), hdy = sy(J.head.y), hpx = sx(J.hip.x), hpy = sy(J.hip.y), ftx = sx(J.feet.x), fty = sy(J.feet.y);
      // ひじ・ひざの曲がり（見た目だけ）。前＝ f
      const armLen = 0.7, dxA = J.shoulder.x - J.hand.x, dyA = J.shoulder.y - J.hand.y, dA = Math.hypot(dxA, dyA) || 1e-6;
      const bendA = Math.sqrt(Math.max(0, armLen * armLen / 4 - dA * dA / 4)) * 0.9;
      const elx = sx((J.hand.x + J.shoulder.x) / 2 + fx_ * face * bendA), ely = sy((J.hand.y + J.shoulder.y) / 2 + fy_ * face * bendA);
      const kb = clamp((phi - 0.3) / 1.9, 0, 1) * 0.24 + 0.02, knx = sx(J.knee.x + fx_ * face * kb * 0.0 + Math.cos(th + phi) * face * kb), kny = sy(J.knee.y + Math.sin(th + phi) * face * kb);
      const wd = clamp(Math.abs(ct), 0.35, 1);
      const sw = sc(0.2 * wd), o = sc(0.05);                         // 肩はば
      // うしろ側の手足（すこしくらく）
      const back = (a, b, cc, ww) => { ctx.strokeStyle = cc; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const parts = (pass) => {                                     // pass 0: 外がわの輪郭（くらい）／ 1: 色
        const ow = pass === 0 ? o * 2 : 0, col = pass === 0 ? 'rgba(18,14,44,.92)' : null;
        const L = (pts, wv, c) => { ctx.strokeStyle = pass === 0 ? col : c; ctx.lineWidth = wv + ow; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
        const skin = '#ffd9b8', dark = 'rgba(0,0,0,0)';
        // うしろの腕・脚
        const ox = sw * 0.35 * Math.sign(face), oy = 0;
        L([hx - ox, hy, elx - ox * 1.3, ely, shx - ox, shy], sc(0.12), pass ? c1 : col);
        L([hpx - ox * 0.5, hpy, knx - ox, kny, ftx - ox * 0.9, fty], sc(0.17), pass ? c0 : col);
        // どうたい
        L([shx, shy, hpx, hpy], sc(0.32 * wd + 0.06), pass ? c0 : col);
        // まえの脚・腕
        L([hpx, hpy, knx, kny, ftx, fty], sc(0.18), pass ? c0 : col);
        L([hx, hy, elx, ely, shx, shy], sc(0.13), pass ? c1 : col);
        // 手・足先
        if (pass) { ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(hx, hy, sc(0.085), 0, 6.3); ctx.fill(); ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(ftx, fty, sc(0.1), 0, 6.3); ctx.fill(); }
        else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, hy, sc(0.085) + o, 0, 6.3); ctx.arc(ftx, fty, sc(0.1) + o, 0, 6.3); ctx.fill(); }
        // 頭
        const hr = sc(0.17);
        if (pass === 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hdx, hdy, hr + o, 0, 6.3); ctx.fill(); }
        else {
          const hg = ctx.createRadialGradient(hdx - hr * 0.3, hdy - hr * 0.3, hr * 0.1, hdx, hdy, hr); hg.addColorStop(0, '#ffe9d2'); hg.addColorStop(1, '#f0b88e');
          ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hdx, hdy, hr, 0, 6.3); ctx.fill();
          // かみ（うしろがわ）・ひとみ
          ctx.fillStyle = '#3a2a4a'; ctx.beginPath(); ctx.arc(hdx - fx_ * face * hr * 0.35, hdy + fy_ * face * hr * 0.35, hr * 0.92, 0, 6.3); ctx.globalCompositeOperation = 'source-over'; ctx.fill();
          const hg2 = ctx.createRadialGradient(hdx + fx_ * face * hr * 0.35 - hr * 0.2, hdy - fy_ * face * hr * 0.35 - hr * 0.2, hr * 0.1, hdx + fx_ * face * hr * 0.2, hdy - fy_ * face * hr * 0.2, hr * 0.85); hg2.addColorStop(0, '#ffe9d2'); hg2.addColorStop(1, '#f0b88e');
          ctx.fillStyle = hg2; ctx.beginPath(); ctx.arc(hdx + fx_ * face * hr * 0.25, hdy - fy_ * face * hr * 0.25, hr * 0.78, 0, 6.3); ctx.fill();
          if (ct > 0.15 || ct < -0.15) { ctx.fillStyle = '#2a1d3c'; ctx.beginPath(); ctx.arc(hdx + fx_ * face * hr * 0.55 + Math.sin(th) * hr * 0.12 * 0, hdy - fy_ * face * hr * 0.55, hr * 0.12, 0, 6.3); ctx.fill(); }
          // はちまき（おしゃれ）
          ctx.strokeStyle = c1; ctx.lineWidth = sc(0.04); ctx.beginPath(); ctx.arc(hdx, hdy, hr * 0.9, th + 3.6 + (face < 0 ? 3.14 : 0), th + 5.3 + (face < 0 ? 3.14 : 0)); ctx.stroke();
        }
      };
      // 光のふち（高品質だけ。大きさ・太さの2本線）
      if (q >= 1) {
        const glow = (cos && cos.rainbow) ? c1 : c1;
        ctx.globalAlpha = q >= 2 ? 0.28 : 0.18; ctx.strokeStyle = glow; ctx.lineWidth = sc(0.52 * wd + 0.16);
        ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(hpx, hpy); ctx.stroke();
        ctx.lineWidth = sc(0.32); ctx.beginPath(); ctx.moveTo(hpx, hpy); ctx.lineTo(knx, kny); ctx.lineTo(ftx, fty); ctx.moveTo(hx, hy); ctx.lineTo(elx, ely); ctx.lineTo(shx, shy); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      parts(0); parts(1);
      // 胴の ハイライト
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = sc(0.05); ctx.beginPath(); ctx.moveTo(shx + fx_ * face * sc(0.07), shy - fy_ * face * sc(0.07)); ctx.lineTo(hpx + fx_ * face * sc(0.07), hpy - fy_ * face * sc(0.07)); ctx.stroke();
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
      const hgt = clamp(comY, 0, 8), k = 1 - hgt / 9, y0 = sy(0.02);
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
        if (hud.top.score) { text(hud.top.score, pad, pad + 14 * u, 26 * u, '#fff', 'left'); text(hud.top.label, pad, pad + 38 * u, 11 * u, 'rgba(255,255,255,.85)', 'left'); }
        else text(hud.top.label, pad, pad + 12 * u, 16 * u, '#fff', 'left');
        if (hud.top.time != null) { const bw = 120 * u, bx = pad, by = pad + 54 * u; ctx.fillStyle = 'rgba(20,12,50,.5)'; rr_(bx, by, bw, 7 * u, 3.5 * u); ctx.fill(); ctx.fillStyle = hud.top.time < 0.2 ? '#ff7a6b' : '#ffd34d'; rr_(bx, by, Math.max(2, bw * clamp(hud.top.time, 0, 1)), 7 * u, 3.5 * u); ctx.fill(); }
      }
      if (hud.power) { // いきおいメーター（縦）
        const p = hud.power, bw = 12 * u, bh = Math.min(h * 0.4, 180 * u), bx = w - pad - bw - 4, by = pad + 44 * u, vmax = 10;
        ctx.fillStyle = 'rgba(20,12,50,.5)'; rr_(bx, by, bw, bh, 6 * u); ctx.fill();
        const f = clamp(Math.abs(p.v) / vmax, 0, 1);
        const g = ctx.createLinearGradient(0, by + bh, 0, by); g.addColorStop(0, '#6fe8ff'); g.addColorStop(0.6, '#ffd34d'); g.addColorStop(1, '#ff6a5a');
        ctx.fillStyle = g; rr_(bx, by + bh * (1 - f), bw, bh * f, 6 * u); ctx.fill();
        if (p.need) { const y0 = by + bh * (1 - p.need[1] / vmax), y1 = by + bh * (1 - p.need[0] / vmax); ctx.fillStyle = 'rgba(141,255,184,.45)'; ctx.fillRect(bx - 4, y0, bw + 8, y1 - y0); ctx.strokeStyle = '#8dffb8'; ctx.lineWidth = 1.5; ctx.strokeRect(bx - 4, y0, bw + 8, y1 - y0); }
        text('いきおい', bx + bw / 2, by - 10 * u, 10 * u, 'rgba(255,255,255,.9)', 'center');
        if (p.G > p.soft) text('にぎりが あぶない！', bx + bw / 2 - 6 * u, by + bh + 14 * u, 11 * u, '#ff9a8a', 'right');
      }
      if (hud.decl) { // ルーティンのチェック
        let y = pad + 18 * u; for (const d of hud.decl) { text((d.done ? '✓ ' : '・ ') + d.name, w - pad - 34 * u, y, 11 * u, d.done ? '#8dffb8' : 'rgba(255,255,255,.85)', 'right'); y += 15 * u; }
      }
      if (hud.cue) { const a = 0.75 + 0.25 * Math.sin(T * 10); ctx.globalAlpha = a; text(hud.cue.text, w / 2, h * 0.2, 26 * u, hud.cue.col || '#8dffb8', 'center'); ctx.globalAlpha = 1; if (hud.cue.sub) text(hud.cue.sub, w / 2, h * 0.2 + 24 * u, 12 * u, 'rgba(255,255,255,.9)', 'center'); }
      if (hud.bend != null) { // 曲げメーター（まるい）
        const r = 20 * u, bx = pad + r + 4, by = h - pad - r - 4 - (hud.bendLift || 0);
        ctx.strokeStyle = 'rgba(20,12,50,.55)'; ctx.lineWidth = 7 * u; ctx.beginPath(); ctx.arc(bx, by, r, 0, 6.3); ctx.stroke();
        const f = clamp(hud.bend, 0, 1); ctx.strokeStyle = f > 0.8 ? '#ffd34d' : '#6fe8ff'; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.arc(bx, by, r, -PI / 2, -PI / 2 + f * 6.283); ctx.stroke();
        text('まげ', bx, by, 9 * u, '#fff', 'center');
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
      cam.tx = clamp(cxw * 0.35, -2.4, 2.4); cam.ty = clamp(lerp(2.5, cyw, 0.55), 2.0, 6.4);
      cam.tz = view.title ? 1.0 : clamp(1.08 - Math.max(0, cyw - 4.6) * 0.05 - (out.phase === 'air' && cyw > 4.6 ? 0.04 : 0), 0.68, 1.12);
      cam.x += (cam.tx - cam.x) * k; cam.y += (cam.ty - cam.y) * k; cam.z += (cam.tz - cam.z) * k;
      const s = skyAt(d);
      drawSky(d, view);
      drawGround(s, d);
      const fl = flex.x;
      // しなりを体にも
      drawShadow(cxw, cyw);
      const sag = drawBar(view.cos);
      if (view.zone && view.showZone !== false) zoneArc(view);
      drawTrail(view.cos);
      drawSwoosh(out, b);
      // 体
      let J;
      if (hang) { const j = E.joints(out.th, out.phi, out.ell), oy = W.barY + fl * 1.1, o = { }; for (const kk of Object.keys(j)) o[kk] = { x: j[kk].x, y: oy + j[kk].y }; J = o; }
      else {
        const c = E.comRel(out.th, out.phi, B.Lu), hx = out.x - c.x, hy = out.y - c.y, j = E.joints(out.th, out.phi, B.Lu), o = {};
        for (const kk of Object.keys(j)) o[kk] = { x: hx + j[kk].x, y: hy + j[kk].y };
        if (view.relOff) { const t = view.relOff; for (const kk of Object.keys(o)) { o[kk].x += t.x; o[kk].y += t.y; } }
        J = o;
      }
      if (out.catchOff && hang) { const t = 1 - clamp(out.catchOff.t / 6, 0, 1); for (const kk of Object.keys(J)) { J[kk].x += out.catchOff.x * t * t; J[kk].y += out.catchOff.y * t * t; } }
      drawFigure(J, out.th, out.phi, out.ell, out.tw, view.cos, out.G);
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
    return { resize, setQuality, draw, drawTitle, update, fx, tick, reset, spawn, burst, ring, shake: shakeIt, popup: addPop, worldToScreen, get quality() { return q; }, get cam() { return cam; }, get w() { return w; }, get h() { return h; }, get particles() { return P.n; }, flex, skyAt };
  }
  const API = { create, skyAt };
  root.HighbarArt = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
