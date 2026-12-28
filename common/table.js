// 工房の 机：盤の ゲーム（リバーシ・チェス・将棋）が いっしょに 使う 木・フェルトの 絵。ぜんぶ その場で 計算して 描く（画像ファイルなし）
//   KoboTable.desk(document.body)          うしろを 机に する（明るさは 画面の テーマに 合わせる）
//   KoboTable.wood(w, h, o) / felt(w, h, o) → canvas     o: { a: 明るい色, b: こい色, n: 木目の 細かさ, across: 横木目, seed, k: 強さ }
//   KoboTable.frame(px, ratio, o) → 木の ふち（四すみは ななめに つぐ）   KoboTable.url(canvas)
(function (root) {
  'use strict';
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  function noise(seed) { // なめらかな でこぼこ（0..1）
    const P = new Float32Array(4096); let s = seed * 7919 + 13 | 0; for (let i = 0; i < 4096; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; P[i] = (s >>> 8 & 65535) / 65535; }
    const at = (x, y) => P[(x * 57 + y * 131) & 4095];
    return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  }
  function wood(w, h, o) {
    o = o || {}; const c = cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, a = hex(o.a || '#e8c890'), b = hex(o.b || '#a87840'), N = noise(o.seed || 1), n = o.n || 9, k = o.k == null ? 1 : o.k;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (o.across ? y : x) / 100, v = (o.across ? x : y) / 100; // u：木目を 横ぎる むき
      const bend = N(u * 0.7, v * 0.35) * 1.5 + N(u * 2 + 40, v * 0.5) * 0.35, r = (u + bend) * n, ring = r - Math.floor(r), line = Math.pow(ring, 3) * (ring > 0.94 ? (1 - ring) / 0.06 : 1);
      const fib = N(u * 60, v * 2.2 + 9), pore = N(u * 130 + 5, v * 7), t = Math.min(1, Math.max(0, 0.2 + k * (line * 0.5 + (fib - 0.5) * 0.28 + (N(u * 0.9 + 70, v * 0.3) - 0.5) * 0.5) + (pore > 0.86 ? 0.16 * k : 0))), i = (y * w + x) * 4;
      D[i] = a[0] + (b[0] - a[0]) * t; D[i + 1] = a[1] + (b[1] - a[1]) * t; D[i + 2] = a[2] + (b[2] - a[2]) * t; D[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
  function felt(w, h, o) {
    o = o || {}; const c = cv(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, a = hex(o.a || '#2f8a72'), b = hex(o.b || '#1c5f4d'), N = noise(o.seed || 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = Math.min(1, Math.max(0, 0.35 + (N(x / 90, y / 90) - 0.5) * 0.35 + (N(x / 1.7, y / 1.7) - 0.5) * 0.42 + (N(x / 9 + y / 14, y / 5) - 0.5) * 0.18)), i = (y * w + x) * 4; D[i] = a[0] + (b[0] - a[0]) * t; D[i + 1] = a[1] + (b[1] - a[1]) * t; D[i + 2] = a[2] + (b[2] - a[2]) * t; D[i + 3] = 255; }
    g.putImageData(im, 0, 0); return c;
  }
  function frame(px, r, o) {
    const c = cv(px, px), g = c.getContext('2d'), h = wood(px, Math.ceil(px * r) + 2, Object.assign({}, o, { across: 1 })), e = px * r;
    for (let i = 0; i < 4; i++) {
      g.save(); g.translate(px / 2, px / 2); g.rotate(i * Math.PI / 2); g.translate(-px / 2, -px / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(px, 0); g.lineTo(px - e, e); g.lineTo(e, e); g.closePath(); g.clip(); g.drawImage(h, 0, 0);
      const l = g.createLinearGradient(0, 0, 0, e); l.addColorStop(0, i === 0 ? 'rgba(255,240,205,.5)' : 'rgba(255,235,200,.16)'); l.addColorStop(0.18, 'rgba(255,235,200,0)'); l.addColorStop(0.8, 'rgba(20,8,0,.06)'); l.addColorStop(1, 'rgba(20,8,0,.55)'); g.fillStyle = l; g.fillRect(0, 0, px, e); if (i === 2 || i === 1) { g.fillStyle = 'rgba(20,8,0,.16)'; g.fillRect(0, 0, px, e); }
      g.restore(); g.strokeStyle = 'rgba(30,12,0,.35)'; g.lineWidth = 1; g.beginPath(); const q = [[0, 0, 1, 1], [px, 0, -1, 1], [px, px, -1, -1], [0, px, 1, -1]][i]; g.moveTo(q[0], q[1]); g.lineTo(q[0] + q[2] * e, q[1] + q[3] * e); g.stroke();
    }
    return c;
  }
  const url = (c, q) => 'url(' + c.toDataURL('image/jpeg', q || 0.88) + ')';
  const isDark = () => { const m = /\d+/g, k = (getComputedStyle(document.documentElement).getPropertyValue('color-scheme') || '').trim(); if (k === 'dark' || k === 'light') return k === 'dark'; const v = getComputedStyle(document.documentElement).getPropertyValue('--kb-bg').trim(); if (/^#[0-9a-f]{6}$/i.test(v)) return hex(v).reduce((x, y) => x + y) < 380; const r = v.match(m); return r ? +r[0] + +r[1] + +r[2] < 380 : matchMedia('(prefers-color-scheme: dark)').matches; };
  function onTheme(fn) { let d = isDark(); fn(d); const f = () => { const n = isDark(); if (n !== d) { d = n; fn(d); } }; matchMedia('(prefers-color-scheme: dark)').addEventListener('change', f); new MutationObserver(f).observe(document.documentElement, { attributes: true }); }
  function deskImg(dark) { // よこに ならんだ 板。上から ランプの 光
    const w = 420, h = 760, c = cv(w, h), g = c.getContext('2d'), o = dark ? { a: '#5a4232', b: '#2e2018' } : { a: '#ecd9b8', b: '#c9a778' }, y = [0, 118, 262, 392, 540, 662, h];
    for (let i = 0; i < 6; i++) { g.drawImage(wood(w, y[i + 1] - y[i], Object.assign({ across: 1, n: 5, k: 0.8, seed: 20 + i }, o)), 0, y[i]); g.fillStyle = dark ? 'rgba(8,4,2,.75)' : 'rgba(92,58,24,.5)'; g.fillRect(0, y[i], w, 1.6); g.fillStyle = 'rgba(255,240,210,' + (dark ? 0.07 : 0.4) + ')'; g.fillRect(0, y[i] + 1.6, w, 1.2); }
    let r = g.createRadialGradient(w / 2, h * 0.3, 40, w / 2, h * 0.42, h * 0.72); r.addColorStop(0, dark ? 'rgba(255,196,110,.2)' : 'rgba(255,250,232,.55)'); r.addColorStop(0.55, 'rgba(255,220,160,0)'); r.addColorStop(1, dark ? 'rgba(0,0,0,.62)' : 'rgba(92,56,20,.3)'); g.fillStyle = r; g.fillRect(0, 0, w, h); return c;
  }
  const desk = el => onTheme(d => { el.style.background = url(deskImg(d), 0.82) + ' center / 100% 100% no-repeat ' + (d ? '#2e2018' : '#dcc297'); });
  // ---- 立体の 盤：盤を おくへ かたむける（CSS の 3D）。画面の 点 ⇔ 盤の 点 は 自分で 計算する
  //   tilt(盤, on, 使える はば, 高さ, 角度)   toLocal(盤, x, y) / toScreen(盤, x, y)：盤の 左上から の 点（かたむけて いない ときも 使える）
  const T3 = new WeakMap();
  function tilt(el, on, aw, ah, deg) {
    const DEG = deg || 34, SA = Math.sin(DEG * Math.PI / 180), CA = Math.cos(DEG * Math.PI / 180);
    const w = el.offsetWidth, h = el.offsetHeight; document.body.classList.toggle('b3d', !!on); if (!on || !w) { T3.delete(el); el.style.transform = ''; return; }
    const P = Math.max(w, h) * 2.6, sn = P / (P - h / 2 * SA), sf = P / (P + h / 2 * SA), top = h / 2 * CA * sf, bot = h / 2 * CA * sn, k = Math.min((aw || w) / (w * sn), (ah || h) / ((top + bot) * 1.07), 1.3), ty = (top - bot) / 2 * k; // まえの ふちが はばに おさまる 大きさ
    T3.set(el, { P, k, ty, SA, CA }); el.style.transformOrigin = '50% 50%'; el.style.setProperty('--ta', DEG + 'deg'); el.style.transform = 'translateY(' + ty.toFixed(2) + 'px) scale(' + k.toFixed(4) + ') perspective(' + P.toFixed(1) + 'px) rotateX(' + DEG + 'deg)';
  }
  const mid = el => { const p = el.offsetParent || document.body, r = p.getBoundingClientRect(); return [r.left + p.clientLeft + el.offsetLeft + el.offsetWidth / 2, r.top + p.clientTop + el.offsetTop + el.offsetHeight / 2]; };
  function toLocal(el, x, y) { const [mx, my] = mid(el), t = T3.get(el); let u = x - mx, v = y - my; if (t) { u /= t.k; v = (v - t.ty) / t.k; v = v * t.P / (t.P * t.CA + v * t.SA); u /= t.P / (t.P - v * t.SA); } return [u + el.offsetWidth / 2, v + el.offsetHeight / 2]; }
  function toScreen(el, x, y) { const [mx, my] = mid(el), t = T3.get(el); let u = x - el.offsetWidth / 2, v = y - el.offsetHeight / 2; if (t) { const s = t.P / (t.P - v * t.SA); u = u * s * t.k; v = v * t.CA * s * t.k + t.ty; } return [mx + u, my + v]; }
  const css = document.createElement('style'); css.textContent = '.b3d .slab { transform-style: preserve-3d; box-shadow: none !important; } .b3d .slab::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 7%; transform-origin: 50% 100%; transform: translateY(0) rotateX(-90deg) scaleY(-1); background: linear-gradient(rgba(0,0,0,.15), rgba(0,0,0,.5)), var(--slab, #6b4322); border-radius: 2px; pointer-events: none; } .b3d .slab::before { content: ""; position: absolute; inset: 1% -1% -9%; transform: translateZ(-26px); background: rgba(30,12,0,.5); filter: blur(14px); border-radius: 12px; pointer-events: none; }'; document.head.appendChild(css);
  root.KoboTable = { tilt, toLocal, toScreen, wood, felt, frame, desk, url, onTheme, isDark };
})(window);
