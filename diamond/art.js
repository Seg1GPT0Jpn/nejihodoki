// ダイヤモンドデイズ：キャンバスの絵（スタジアム・選手・ボール・スコア。ぜんぶ自作。画像ファイルはなし）
//   DiamondArt.draw(ctx, S, view, W, H, lang)   1フレームを描く
//   DiamondArt.zoneXY(view, W, H)               ストライクゾーンの中心と大きさ（入力の座標変換につかう）
(function (root) {
  'use strict';
  const E = root.DiamondEngine || (typeof require === 'function' ? require('./engine.js') : null);
  const cl = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const BASEP = E.C.BASES;
  const HUD_FONT = '800 {s}px "M PLUS Rounded 1c", system-ui, sans-serif';
  const font = s => HUD_FONT.replace('{s}', Math.round(s));

  function zoneXY(W, H) { const zs = Math.min(W, H * 0.72) * (W > H ? 0.222 : 0.19); return { zx: W / 2, zy: H * 0.6, zs }; }

  // ---------------------------------------------------------------- 顔つき（選手の id からきまる：はだ・かみ・体つき・ひげ）
  const SKINS = ['#f6d3b3', '#f1c9a0', '#e0ac7e', '#c98e5f', '#a8714a'], HAIRS = ['#1d1713', '#3b2a1c', '#6b4226', '#2a2a2e', '#8a5a2b'];
  function hashStr(t) { let h = 2166136261 >>> 0; t = String(t || ''); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function look(id) { const h = hashStr(id); return { skin: SKINS[h % 5], hair: HAIRS[(h >>> 4) % 5], w: 0.9 + ((h >>> 8) % 5) * 0.05, tall: 0.94 + ((h >>> 12) % 4) * 0.04, beard: ((h >>> 16) % 7) === 0, num: 1 + ((h >>> 20) % 99) }; }
  // ---------------------------------------------------------------- 球場のテーマ（ホームチームごと：昼・夕方・ナイター、かべ・しばふ・観客の色）
  const THEMES = [
    { sky: ['#4d8fd6', '#a9d4f5'], night: 0, crowd: ['#e6516b', '#f7c948', '#e9eef7', '#6ec1ff'], grass: ['#2f8f46', '#1f6b33'] },
    { sky: ['#1b2a55', '#3a5a8c'], night: 1, crowd: ['#e6516b', '#f7c948', '#6ec1ff', '#e9eef7', '#7be07b'], grass: ['#2c7f41', '#1c6030'] },
    { sky: ['#e8825a', '#f7c98e'], night: 0, crowd: ['#ffd34d', '#ff8fa3', '#e9eef7', '#8fd3ff'], grass: ['#3a9a4a', '#24743a'] },
    { sky: ['#0f1b3d', '#2b3f78'], night: 1, crowd: ['#c77dff', '#6ec1ff', '#e9eef7', '#f7c948'], grass: ['#2a7a45', '#1a5a32'] },
    { sky: ['#6fb3e8', '#cfe8fa'], night: 0, crowd: ['#7be07b', '#f7c948', '#e9eef7', '#ff8f6b'], grass: ['#3d9f4c', '#287a3c'] },
    { sky: ['#233a6e', '#5b86c9'], night: 1, crowd: ['#ff6b6b', '#e9eef7', '#ffd34d', '#6ec1ff'], grass: ['#2d8044', '#1d5f31'] },
  ];
  const themeOf = S => THEMES[(S.teams[1].idx == null ? 0 : S.teams[1].idx) % THEMES.length];
  // ---------------------------------------------------------------- ひとがた
  function person(ctx, x, y, s, o) {
    o = o || {};
    const col = o.col || '#e9eef7', col2 = o.col2 || '#223', lk = o.look || look(o.id || 'x'), skin = lk.skin;
    ctx.save(); ctx.translate(x, y); ctx.scale((o.flip ? -s : s) * lk.w, s * lk.tall);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = o.pants ? '#e4e8ef' : col2; ctx.fillRect(-7, -26, 5.6, 26); ctx.fillRect(1.4, -26, 5.6, 26); if (o.pants) { ctx.fillStyle = col2; ctx.fillRect(-7, -10, 5.6, 10); ctx.fillRect(1.4, -10, 5.6, 10); } // あし
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-9.5, -52, 19, 30, 5); ctx.fill(); // どう
    ctx.fillStyle = col2; ctx.fillRect(-9.5, -27, 19, 3.2);
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, -60, 8, 0, 7); ctx.fill();
    ctx.fillStyle = lk.hair; ctx.beginPath(); ctx.arc(0, -59, 8.6, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
    if (lk.beard) { ctx.fillStyle = lk.hair; ctx.beginPath(); ctx.arc(0, -56, 6.5, 0.2, Math.PI - 0.2); ctx.fill(); }
    ctx.fillStyle = o.cap || col2; ctx.beginPath(); ctx.arc(0, -61.5, 8.4, Math.PI, 0); ctx.fill(); ctx.fillRect(-2, -63, 14, 2.6);
    if (o.num) { ctx.fillStyle = col2; ctx.font = '800 7px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(lk.num), 0, -40); }
    if (o.arm === 'bat') { ctx.strokeStyle = '#d9a566'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; const a = o.swing || 0; ctx.beginPath(); ctx.moveTo(-6, -46); ctx.lineTo(-6 - Math.cos(a) * 30, -46 - Math.sin(a) * 30 - 18 + a * 6); ctx.stroke(); }
    else if (o.arm === 'throw') { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; const a = o.t || 0; ctx.beginPath(); ctx.moveTo(6, -48); ctx.lineTo(6 + Math.cos(a) * 14, -48 - Math.sin(a) * 18); ctx.stroke(); }
    else { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-9, -48); ctx.lineTo(-13, -34); ctx.moveTo(9, -48); ctx.lineTo(13, -34); ctx.stroke(); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- 球場：うごかない けしきは 1まいの 絵に ためて おく（毎コマ かきなおさない）
  // 地面の 遠近：よこ x・おく y（メートル、ホームベースが 0,0）→ 画面。マウンド（18.4m）は ピッチャーの 足もと、外野フェンスは H*0.367。
  const HZ = 0.345, DK = 2.483, DC = 4.173, LK = 1.38;
  const gy = (H, y) => H * HZ + (H * DK) / (y + DC);
  const gx = (zx, H, x, y) => zx + x * H * LK / (y + DC);
  const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`; };
  const rnd = s => { let x = s >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
  const CACHE = {};
  function cached(name, key, ctx, W, H, paint) {
    if (typeof document === 'undefined') { paint(ctx); return; }
    const k = ctx.getTransform ? ctx.getTransform().a || 1 : 1, id = key + '|' + W + '|' + H + '|' + k.toFixed(3); let c = CACHE[name];
    if (!c || c.id !== id) { const cv = (c && c.cv) || document.createElement('canvas'); cv.width = Math.ceil(W * k); cv.height = Math.ceil(H * k); const x = cv.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); paint(x); x.getImageData(0, 0, 1, 1); c = CACHE[name] = { id, cv }; }
    ctx.drawImage(c.cv, 0, 0, W, H);
  }
  function crowdRow(x, R, y0, W, s, TH, dim) { // 1れつ：あたまと からだ
    for (let px = -s; px < W + s; px += s * 1.12) { const r = R(); if (r < 0.07) continue; const j = (R() - 0.5) * s * 0.3, yy = y0(px) + (R() - 0.5) * s * 0.25, c = TH.crowd[(R() * TH.crowd.length) | 0];
      x.fillStyle = mix(c, '#141a30', dim); x.beginPath(); x.roundRect(px + j - s * 0.42, yy - s * 0.1, s * 0.84, s * 0.95, s * 0.3); x.fill();
      x.fillStyle = mix(SKINS[(R() * 5) | 0], '#141a30', dim); x.beginPath(); x.arc(px + j, yy - s * 0.36, s * 0.31, 0, 7); x.fill();
      x.fillStyle = mix(R() < 0.45 ? TH.crowd[(R() * TH.crowd.length) | 0] : HAIRS[(R() * 5) | 0], '#141a30', dim); x.beginPath(); x.arc(px + j, yy - s * 0.42, s * 0.33, Math.PI, 0); x.fill();
      if (r > 0.955) { x.fillStyle = mix(c, '#ffffff', 0.35); x.fillRect(px + j + s * 0.35, yy - s * 1.0, s * 0.62, s * 0.4); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(px + j + s * 0.32, yy - s * 1.0, s * 0.08, s * 1.0); } } // はた
  }
  function paintPark(x, S, W, H) {
    const { zx, zs } = zoneXY(W, H), TH = themeOf(S), tm = S.teams[1], n = TH.night, R = rnd(77 + (tm.idx || 0) * 131), hy = H * 0.367;
    // そら
    let g = x.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, TH.sky[0]); g.addColorStop(1, TH.sky[1]); x.fillStyle = g; x.fillRect(0, 0, W, hy + 2);
    if (n) { for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + R() * 0.6})`; const s = 0.5 + R() * 1.1; x.beginPath(); x.arc(R() * W, R() * H * 0.17, s, 0, 7); x.fill(); } }
    else { const sx = W * 0.78, sy = H * 0.07; g = x.createRadialGradient(sx, sy, 0, sx, sy, H * 0.34); g.addColorStop(0, 'rgba(255,250,220,.95)'); g.addColorStop(0.1, 'rgba(255,244,200,.55)'); g.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = g; x.fillRect(0, 0, W, hy); }
    for (let i = 0; i < 5; i++) { const cx = R() * W, cy = H * (0.03 + R() * 0.09), s = H * (0.018 + R() * 0.022); x.fillStyle = n ? 'rgba(170,190,235,.10)' : 'rgba(255,255,255,.5)'; for (let k = -2; k <= 2; k++) { x.beginPath(); x.ellipse(cx + k * s * 1.15, cy - (2 - Math.abs(k)) * s * 0.28, s * 1.15, s * (0.75 - Math.abs(k) * 0.17), 0, 0, 7); x.fill(); } }
    // とおくの まち
    x.fillStyle = mix(TH.sky[1], n ? '#0c1330' : '#5b7392', n ? 0.6 : 0.45); for (let px = 0; px < W;) { const w = H * (0.02 + R() * 0.045), h = H * (0.02 + R() * 0.055); x.fillRect(px, H * 0.16 - h, w + 1, h + H * 0.05); px += w; }
    // スタンド：まん中が 遠くて 低い、ゆるい カーブ
    const dip = px => Math.pow((px - W / 2) / (W / 2), 2), top = px => H * 0.142 - dip(px) * H * 0.07, mid = px => H * 0.238 - dip(px) * H * 0.028, low = px => H * 0.327;
    const band = (a, b, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(0, a(0)); for (let i = 1; i <= 24; i++) x.lineTo(W * i / 24, a(W * i / 24)); for (let i = 24; i >= 0; i--) x.lineTo(W * i / 24, b(W * i / 24)); x.closePath(); x.fill(); };
    band(top, mid, n ? '#1c2443' : '#3a4568'); band(mid, low, n ? '#232d52' : '#46527a');
    const dim = n ? 0.34 : 0.16, sU = H * 0.0125, sL = H * 0.0165;
    for (let r = 0; r < 6; r++) crowdRow(x, R, px => lerp(top(px), mid(px), 0.2 + r * 0.13), W, sU, TH, dim + 0.12);
    for (let r = 0; r < 5; r++) crowdRow(x, R, px => lerp(mid(px), low(px), 0.29 + r * 0.155), W, sL, TH, dim);
    for (let i = 1; i < 12; i++) { const px = W * i / 12, tw = (px - W / 2) * 0.05; x.strokeStyle = n ? 'rgba(12,17,38,.75)' : 'rgba(225,232,245,.45)'; x.lineWidth = H * 0.005; x.beginPath(); x.moveTo(px + tw, mid(px) + H * 0.014); x.lineTo(px, low(px)); x.stroke(); } // かいだん
    band(px => mid(px) - H * 0.006, px => mid(px) + H * 0.012, mix(tm.col, '#ffffff', 0.12)); band(px => mid(px) + H * 0.009, px => mid(px) + H * 0.015, 'rgba(0,0,0,.35)');
    band(px => top(px) - H * 0.02, top, n ? '#2b355c' : '#dfe6f2'); band(px => top(px) - H * 0.003, px => top(px) + H * 0.016, 'rgba(0,0,0,.32)');
    for (let i = 0; i <= 16; i++) { const px = W * i / 16; x.fillStyle = i % 2 ? tm.col : '#f3f5fa'; x.strokeStyle = 'rgba(20,26,48,.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, top(px) - H * 0.02); x.lineTo(px, top(px) - H * 0.05); x.stroke(); x.beginPath(); x.moveTo(px, top(px) - H * 0.05); x.lineTo(px + H * 0.026, top(px) - H * 0.043); x.lineTo(px, top(px) - H * 0.036); x.fill(); }
    // バックスクリーンと 電光けいじばん
    const bw = Math.min(H * 0.33, W * 0.48), bx = zx - bw / 2, by = H * 0.082; x.fillStyle = '#10182c'; x.fillRect(zx - bw * 0.44, H * 0.2, bw * 0.88, H * 0.13); x.fillStyle = '#0b1120'; x.beginPath(); x.roundRect(bx, by, bw, H * 0.125, H * 0.008); x.fill(); x.strokeStyle = mix(tm.col, '#ffffff', 0.2); x.lineWidth = H * 0.005; x.stroke();
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { x.fillStyle = r === 0 ? 'rgba(150,175,220,.35)' : i === 0 ? S.teams[r - 1].col : i > 10 ? 'rgba(255,211,77,.75)' : `rgba(120,230,150,${0.16 + R() * 0.35})`; x.fillRect(bx + bw * (0.045 + i * 0.071), by + H * (0.016 + r * 0.035), bw * (i === 0 ? 0.06 : 0.045), H * 0.021); }
    // 照明とう
    for (const lx of [0.1, 0.9]) { const px = W * lx, py = H * 0.03; x.strokeStyle = n ? '#59658c' : '#8d99b8'; x.lineWidth = H * 0.007; x.beginPath(); x.moveTo(px - H * 0.012, H * 0.11); x.lineTo(px, py); x.lineTo(px + H * 0.012, H * 0.11); x.stroke(); x.fillStyle = n ? '#dfe6fb' : '#aeb9d4'; x.beginPath(); x.roundRect(px - H * 0.05, py - H * 0.022, H * 0.1, H * 0.042, 3); x.fill();
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { x.fillStyle = n ? '#fffdf0' : '#e9eef8'; x.beginPath(); x.arc(px - H * 0.038 + i * H * 0.019, py - H * 0.011 + j * H * 0.02, H * 0.0072, 0, 7); x.fill(); }
      if (n) { g = x.createRadialGradient(px, py, 0, px, py, H * 0.24); g.addColorStop(0, 'rgba(255,250,215,.85)'); g.addColorStop(0.16, 'rgba(255,248,210,.3)'); g.addColorStop(1, 'rgba(255,248,210,0)'); x.fillStyle = g; x.fillRect(px - H * 0.25, 0, H * 0.5, H * 0.27); } }
    // 芝：おくへ すぼまる しま と よこじま
    g = x.createLinearGradient(0, hy, 0, H); g.addColorStop(0, mix(TH.grass[0], '#ffffff', 0.08)); g.addColorStop(0.35, TH.grass[0]); g.addColorStop(1, TH.grass[1]); x.fillStyle = g; x.fillRect(0, hy - 1, W, H - hy + 1);
    for (let i = -14; i < 14; i++) if (i & 1) { x.fillStyle = 'rgba(255,255,255,.055)'; x.beginPath(); x.moveTo(gx(zx, H, i * 9, 112), hy); x.lineTo(gx(zx, H, i * 9 + 9, 112), hy); x.lineTo(gx(zx, H, i * 9 + 9, -0.4), H); x.lineTo(gx(zx, H, i * 9, -0.4), H); x.closePath(); x.fill(); }
    for (let y = 0; y < 110; y += 16) { x.fillStyle = 'rgba(0,30,0,.075)'; const a = gy(H, y + 8), b = gy(H, y); x.fillRect(0, a, W, b - a); }
    // 土：けいこくたい・内野・ホームの まわり
    const path = pts => { x.beginPath(); pts.forEach((p, i) => { const X = gx(zx, H, p[0], p[1]), Y = gy(H, p[1]); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); };
    const ring = (cx, cy, r, a0, a1, st) => { const o = []; for (let i = 0; i <= st; i++) { const a = a0 + (a1 - a0) * i / st; o.push([cx + Math.cos(a) * r, Math.max(-3.4, cy + Math.sin(a) * r)]); } return o; };
    x.fillStyle = '#b3814f'; x.fillRect(0, hy - 1, W, gy(H, 101) - hy + 2);
    const dg = x.createLinearGradient(0, gy(H, 50), 0, H); dg.addColorStop(0, '#b98755'); dg.addColorStop(0.5, '#bf8d5a'); dg.addColorStop(1, '#a87343');
    x.fillStyle = dg; path([[-3, -3]].concat([[-31, 26]], ring(0, 18.4, 29, Math.PI - 0.27, 0.27, 40), [[31, 26], [3, -3]])); x.fill();
    x.fillStyle = mix(TH.grass[0], TH.grass[1], 0.35); path([[0, 3.6], [16.6, 19.4], [0, 35.6], [-16.6, 19.4]]); x.fill();
    x.save(); path([[0, 3.6], [16.6, 19.4], [0, 35.6], [-16.6, 19.4]]); x.clip(); for (let i = -6; i < 6; i++) if (i & 1) { x.fillStyle = 'rgba(255,255,255,.06)'; path([[i * 4, 36], [i * 4 + 4, 36], [i * 4 + 4, 2], [i * 4, 2]]); x.fill(); } x.restore();
    x.fillStyle = dg; path(ring(0, 0, 4, 0, Math.PI * 2, 48)); x.fill(); x.fillRect(0, gy(H, -0.2), W, H);
    g = x.createLinearGradient(0, gy(H, 0), 0, H); g.addColorStop(0, 'rgba(90,50,20,0)'); g.addColorStop(1, 'rgba(70,38,14,.45)'); x.fillStyle = g; x.fillRect(0, gy(H, 0), W, H);
    for (let i = 0; i < 420; i++) { const y = -0.35 + Math.pow(R(), 2.2) * 5, px = (R() - 0.5) * W * 1.1 + zx, Y = gy(H, y); if (Y > H) continue; x.fillStyle = R() < 0.5 ? 'rgba(80,45,18,.22)' : 'rgba(255,226,180,.2)'; x.beginPath(); x.ellipse(px, Y, 1 + R() * 2.2, 0.6 + R(), 0, 0, 7); x.fill(); }
    // マウンド
    const mx = zx, my = gy(H, 18.4); g = x.createRadialGradient(mx, my - H * 0.012, 0, mx, my, H * 0.17); g.addColorStop(0, '#dcb27d'); g.addColorStop(1, '#ad7a48'); x.fillStyle = 'rgba(40,20,5,.25)'; x.beginPath(); x.ellipse(mx, my + H * 0.006, H * 0.172, H * 0.03, 0, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.ellipse(mx, my - H * 0.002, H * 0.165, H * 0.028, 0, 0, 7); x.fill(); x.fillStyle = '#f6f6f2'; x.fillRect(mx - H * 0.022, my - H * 0.002, H * 0.044, H * 0.005);
    // ベース・白い 線
    const line = (a, b, w) => { x.fillStyle = 'rgba(250,250,245,.9)'; const X0 = gx(zx, H, a[0], a[1]), Y0 = gy(H, a[1]), X1 = gx(zx, H, b[0], b[1]), Y1 = gy(H, b[1]), w0 = w * H * LK / (a[1] + DC), w1 = Math.max(1.2, w * H * LK / (b[1] + DC)); x.beginPath(); x.moveTo(X0 - w0 / 2, Y0); x.lineTo(X0 + w0 / 2, Y0); x.lineTo(X1 + w1 / 2, Y1); x.lineTo(X1 - w1 / 2, Y1); x.closePath(); x.fill(); };
    for (const s of [-1, 1]) { line([s * 1.75, 1.75], [s * 78, 78], 0.1); const X = gx(zx, H, s * 78, 78); x.fillStyle = '#ffd34d'; x.fillRect(X - 1.5, H * 0.16, 3, gy(H, 78) - H * 0.16);
      const b = (px, py, w) => { const X2 = gx(zx, H, px, py), Y2 = gy(H, py), q = w * H * LK / (py + DC); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(X2 - q / 2, Y2, q, q * 0.3); x.fillStyle = '#fff'; x.fillRect(X2 - q / 2, Y2 - q * 0.22, q, q * 0.38); }; b(s * 19.4, 19.4, 0.7); if (s > 0) b(0, 38.8, 0.75);
      x.strokeStyle = 'rgba(250,250,245,.85)'; x.lineWidth = Math.max(2, H * 0.006); x.lineJoin = 'round'; path([[s * 0.42, 0.95], [s * 1.55, 0.95], [s * 1.55, -0.62], [s * 0.42, -0.62]]); x.stroke(); }
    // フェンス：クッションと かざり（文字は なし）
    const fh = H * 0.05, fy = hy - fh; g = x.createLinearGradient(0, fy, 0, hy); g.addColorStop(0, mix(tm.col2, '#ffffff', 0.2)); g.addColorStop(1, tm.col2); x.fillStyle = g; x.fillRect(0, fy, W, fh); x.fillStyle = tm.col; x.fillRect(0, fy, W, H * 0.007); x.fillStyle = '#ffd34d'; x.fillRect(0, fy - H * 0.003, W, H * 0.003);
    for (let i = 0; i <= 14; i++) { const px = W * i / 14; x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(px, fy + H * 0.007, 1.4, fh); if (i % 2 === 0 && Math.abs(px + W / 28 - zx) > H * 0.13) { x.save(); x.translate(px + W / 28, fy + fh * 0.56); x.fillStyle = [tm.col, '#f3f5fa', '#ffd34d'][(i / 2) % 3]; x.globalAlpha = 0.85; x.beginPath(); if (i % 4 === 0) { x.arc(0, 0, fh * 0.25, 0, 7); } else { x.moveTo(0, -fh * 0.3); x.lineTo(fh * 0.3, 0); x.lineTo(0, fh * 0.3); x.lineTo(-fh * 0.3, 0); } x.fill(); x.restore(); } }
    // ホームベース
    const hp = [[-0.27, 0.36], [0.27, 0.36], [0.27, 0.12], [0, -0.12], [-0.27, 0.12]]; x.fillStyle = 'rgba(60,30,10,.4)'; path(hp.map(p => [p[0] * 1.06, p[1] - 0.05])); x.fill(); g = x.createLinearGradient(0, gy(H, 0.36), 0, gy(H, -0.12)); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dcdfe6'); x.fillStyle = g; path(hp); x.fill(); void zs;
    // 光：よるは 地面が あかるく、まわりが くらい
    g = x.createRadialGradient(zx, H * 0.58, H * 0.2, zx, H * 0.58, Math.max(W, H) * 0.72); g.addColorStop(0, n ? 'rgba(255,250,220,.10)' : 'rgba(255,246,214,.06)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, n ? 'rgba(4,8,28,.5)' : 'rgba(10,20,40,.26)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  // ---------------------------------------------------------------- 大きく うつる 人（関節の ある からだ）
  const limb = (x, pts, w0, w1, col) => { x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round'; for (let i = 0; i + 1 < pts.length; i++) { x.lineWidth = lerp(w0, w1, i / Math.max(1, pts.length - 2)); x.beginPath(); x.moveTo(...pts[i]); x.lineTo(...pts[i + 1]); x.stroke(); } };
  const shade = (x, y0, y1, c, k) => { const g = x.createLinearGradient(-14, y0, 14, y1); g.addColorStop(0, mix(c, '#ffffff', 0.18)); g.addColorStop(0.55, c); g.addColorStop(1, mix(c, '#101830', k || 0.3)); return g; };
  const PANTS = '#eef1f6';
  // バッター（うしろ ななめから）。足もとが (0,0)、せの高さ 100。右打ち＝ホームは 右がわ。sw：-1 かまえ、0→1 スイング
  function batter(ctx, x, y, h, o) {
    const s = h / 100, lk = o.look || look(o.id), sw = o.sw, t = sw < 0 ? 0 : cl(sw * 1.35, 0, 1), k = t * t * (3 - 2 * t), br = sw < 0 ? Math.sin((o.t || 0) * 0.06) * 0.7 : 0;
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(30,12,0,.33)'; ctx.beginPath(); ctx.ellipse(4 * s, 0, 27 * s, 5 * s, 0, 0, 7); ctx.fill();
    ctx.scale((o.flip ? -s : s) * (0.94 + (lk.w - 0.9) * 0.6), s); const c = o.col, c2 = o.col2, hx = lerp(-1, 3, k), sy = -70 + br;
    // うしろの 足（左）・前の 足：ふみこみ
    const foot = lerp(13, 17, k); limb(ctx, [[hx + 5, -42], [foot + 3, -22], [foot, -3]], 11, 8, mix(PANTS, '#5a6684', 0.28)); limb(ctx, [[foot + 1, -13], [foot, -4]], 8, 8, c2); limb(ctx, [[foot - 1, -2], [foot + 6, -1.6]], 5, 5, '#15171f');
    limb(ctx, [[hx - 5, -42], [lerp(-15, -9, k), -23], [-13, -3]], 12.5, 9, PANTS); limb(ctx, [[-13.3, -14], [-13, -4]], 9, 9, c2); limb(ctx, [[-14, -2], [-7, -1.6]], 5.4, 5.4, '#15171f');
    // からだ
    ctx.fillStyle = PANTS; ctx.beginPath(); ctx.roundRect(hx - 11, -48, 22, 11, 5); ctx.fill();
    ctx.fillStyle = shade(ctx, sy - 6, -40, c); ctx.beginPath(); ctx.moveTo(hx - 13.5, sy - 5); ctx.quadraticCurveTo(hx, sy - 13, hx + 13.5, sy - 5); ctx.quadraticCurveTo(hx + 14, -56, hx + 10.6, -44); ctx.lineTo(hx - 10.6, -44); ctx.quadraticCurveTo(hx - 14, -56, hx - 13.5, sy - 5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.13)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx - 7, -46); ctx.quadraticCurveTo(hx - 3, -53, hx - 8, -60); ctx.moveTo(hx + 7, -46); ctx.quadraticCurveTo(hx + 4, -51, hx + 8, -57); ctx.stroke();
    ctx.fillStyle = c2; ctx.fillRect(hx - 10.8, -46, 21.6, 3.2);
    ctx.save(); if (o.flip) ctx.scale(-1, 1); ctx.fillStyle = c2; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.8; ctx.font = '900 14px "M PLUS Rounded 1c", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeText(String(lk.num), (o.flip ? -1 : 1) * hx, -59.5); ctx.fillText(String(lk.num), (o.flip ? -1 : 1) * hx, -59.5); ctx.restore();
    // バットと うで：手もとは 肩の うしろ → 前へ
    const a = lerp(-2.12, 0.62, k), gxp = lerp(-13, 17, Math.sin(k * Math.PI / 2)), gyp = lerp(-79 + br, -58, k) + Math.sin(k * Math.PI) * 6, ca = Math.cos(a), sa = Math.sin(a), L = lerp(42, 46, k) * (1 - 0.25 * Math.sin(k * Math.PI));
    if (k > 0.06 && k < 0.98) { ctx.save(); const g = ctx.createRadialGradient(gxp, gyp, 8, gxp, gyp, L); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.42)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(gxp, gyp); ctx.arc(gxp, gyp, L, a - 0.95, a); ctx.closePath(); ctx.fill(); ctx.restore(); }
    const bat = () => { ctx.strokeStyle = '#8a5524'; ctx.lineCap = 'round'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(gxp - ca * 3, gyp - sa * 3); ctx.lineTo(gxp + ca * L * 0.45, gyp + sa * L * 0.45); ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#d29a55'; ctx.beginPath(); ctx.moveTo(gxp + ca * L * 0.45, gyp + sa * L * 0.45); ctx.lineTo(gxp + ca * L, gyp + sa * L); ctx.stroke(); ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,240,205,.8)'; ctx.beginPath(); ctx.moveTo(gxp + ca * L * 0.5 + sa, gyp + sa * L * 0.5 - Math.abs(ca)); ctx.lineTo(gxp + ca * L * 0.96 + sa, gyp + sa * L * 0.96 - Math.abs(ca)); ctx.stroke(); };
    if (k < 0.5) bat();
    limb(ctx, [[hx + 11, sy - 1], [lerp(7, 21, k), lerp(-66, -63, k)], [gxp + 1, gyp + 1.5]], 7, 5.6, k < 0.4 ? mix(c, '#101830', 0.22) : c); limb(ctx, [[lerp(3, 20, k), lerp(-69, -62, k)], [gxp + 1, gyp + 1.5]], 5.4, 5, lk.skin);
    // あたまと ヘルメット（ピッチャーを 見る）
    const nx = hx + lerp(3, 2, k), ny = sy - 17; ctx.fillStyle = lk.skin; ctx.fillRect(nx - 3.6, ny + 6, 7.2, 8); ctx.beginPath(); ctx.arc(nx + 1.4, ny + 1.4, 8, 0, 7); ctx.fill(); ctx.fillStyle = lk.hair; ctx.beginPath(); ctx.arc(nx - 0.4, ny + 3.4, 7.6, 0.25, 2.7); ctx.fill();
    const hg = ctx.createRadialGradient(nx - 4, ny - 6, 1, nx, ny, 13); hg.addColorStop(0, mix(c2, '#ffffff', 0.55)); hg.addColorStop(0.35, mix(c2, '#ffffff', 0.12)); hg.addColorStop(1, mix(c2, '#000000', 0.25)); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(nx, ny, 9.8, Math.PI * 0.9, Math.PI * 2.08); ctx.quadraticCurveTo(nx + 9.5, ny + 7, nx + 4.5, ny + 7.5); ctx.quadraticCurveTo(nx - 2, ny + 3.4, nx - 9.2, ny + 3); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.ellipse(nx + 9.5, ny - 0.6, 6, 2.2, 0.08, 0, 7); ctx.fill();
    limb(ctx, [[hx - 11, sy - 1], [lerp(-20, 2, k), lerp(-65, -58, k)], [gxp, gyp + 3]], 8, 6, c); limb(ctx, [[lerp(-18, 4, k), lerp(-69, -58, k)], [gxp, gyp + 3]], 5.8, 5.2, lk.skin); ctx.fillStyle = '#f7f7fb'; ctx.beginPath(); ctx.arc(gxp, gyp + 1, 4, 0, 7); ctx.fill();
    if (k >= 0.5) bat();
    ctx.restore();
  }
  // キャッチャー（しゃがんだ うしろすがた）。足もとが (0,0)、せの高さ 58
  function catcher(ctx, x, y, h, o) {
    const s = h / 58, c = o.col, c2 = o.col2; ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(30,12,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 25 * s, 5 * s, 0, 0, 7); ctx.fill(); ctx.scale(o.flip ? -s : s, s);
    limb(ctx, [[17, -24], [28, -31], [30, -36]], 7, 5.5, c); ctx.fillStyle = '#7a4522'; ctx.beginPath(); ctx.arc(31, -39, 7.4, 0, 7); ctx.fill(); ctx.fillStyle = '#a3622f'; ctx.beginPath(); ctx.arc(30.4, -39.6, 5, 0, 7); ctx.fill();
    for (const q of [-1, 1]) { limb(ctx, [[q * 7, -13], [q * 19, -17], [q * 14, -3]], 12, 9, mix(PANTS, '#5a6684', q > 0 ? 0.2 : 0.05)); limb(ctx, [[q * 18, -13], [q * 14.5, -4]], 9, 8, c2); limb(ctx, [[q * 13, -1.6], [q * 18, -1.4]], 4.6, 4.6, '#15171f'); }
    ctx.fillStyle = PANTS; ctx.beginPath(); ctx.ellipse(0, -11.5, 12.5, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = shade(ctx, -40, -12, c); ctx.beginPath(); ctx.moveTo(-14, -33); ctx.quadraticCurveTo(0, -42, 14, -33); ctx.quadraticCurveTo(15, -21, 10.5, -14); ctx.lineTo(-10.5, -14); ctx.quadraticCurveTo(-15, -21, -14, -33); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-9, -36); ctx.lineTo(8, -16); ctx.moveTo(9, -36); ctx.lineTo(-8, -16); ctx.stroke(); ctx.fillStyle = c2; ctx.fillRect(-10.8, -16, 21.6, 3);
    limb(ctx, [[-13, -31], [-19, -23], [-12, -18]], 7, 5.5, c);
    ctx.fillStyle = o.skin || SKINS[1]; ctx.fillRect(-3.4, -42, 6.8, 6); const hg = ctx.createRadialGradient(-3, -52, 1, 0, -47, 11); hg.addColorStop(0, mix(c2, '#ffffff', 0.55)); hg.addColorStop(0.4, mix(c2, '#ffffff', 0.1)); hg.addColorStop(1, mix(c2, '#000000', 0.3)); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, -47, 9, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(10,12,20,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -47, 8.2, 0.35, Math.PI - 0.35); ctx.stroke();
    ctx.restore();
  }
  // ピッチャー（正面）。w：0→1 で ふりかぶり → 足を 上げる → ふみだす。th：なげた あと 0→1
  function pitcher(ctx, x, y, h, o) {
    const s = h / 100, lk = look(o.id), w = o.w || 0, th = o.th == null ? -1 : o.th, c = o.col, c2 = o.col2, up = th >= 0 ? 0 : Math.sin(cl((w - 0.25) / 0.6, 0, 1) * Math.PI), st = th >= 0 ? 1 : cl((w - 0.72) / 0.28, 0, 1);
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(30,12,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0, 20 * s, 3.6 * s, 0, 0, 7); ctx.fill(); ctx.scale(o.flip ? -s : s, s); const bx = st * 3, by = st * 5;
    limb(ctx, [[-5, -44 + by], [-8 - st * 5, -23 + by * 0.5], [-7 - st * 6, -3]], 11, 8, mix(PANTS, '#5a6684', 0.2)); limb(ctx, [[-8 - st * 6, -13], [-7 - st * 6, -4]], 8, 8, c2); limb(ctx, [[-8 - st * 6, -1.6], [-5 - st * 6, -1.4]], 5, 5, '#15171f');
    const kx = lerp(8, 13, up) + st * 4, ky = lerp(-23, -47, up) + by * 0.4, fx = lerp(7, 5, up) + st * 10, fy = lerp(-3, -25, up) + st * 1.5; limb(ctx, [[5, -44 + by], [kx, ky], [fx, fy]], 12, 8.6, PANTS); limb(ctx, [[lerp(kx, fx, 0.5), lerp(ky, fy, 0.5)], [fx, fy - 1]], 8.6, 8.6, c2); limb(ctx, [[fx - 1, fy + 1.4], [fx + 3, fy + 1.6]], 5, 5, '#15171f');
    ctx.translate(bx, by); ctx.fillStyle = PANTS; ctx.beginPath(); ctx.roundRect(-10, -50, 20, 11, 5); ctx.fill(); ctx.fillStyle = shade(ctx, -80, -44, c); ctx.beginPath(); ctx.moveTo(-13, -75); ctx.quadraticCurveTo(0, -82, 13, -75); ctx.quadraticCurveTo(13, -58, 10, -46); ctx.lineTo(-10, -46); ctx.quadraticCurveTo(-13, -58, -13, -75); ctx.closePath(); ctx.fill(); ctx.fillStyle = c2; ctx.fillRect(-10.2, -48, 20.4, 3); ctx.fillRect(-0.7, -78, 1.4, 30);
    // うで：グラブの 手と なげる 手
    let gl, ha; if (th >= 0) { const q = cl(th * 2.2, 0, 1); ha = [lerp(-20, 8, q), lerp(-97, -52, q)]; gl = [14, -58]; } else if (w < 0.3) { ha = [-2, -66]; gl = [3, -66]; } else { const q = cl((w - 0.3) / 0.5, 0, 1); ha = [lerp(-2, -27, q), lerp(-66, -88, q * q)]; gl = [lerp(3, 25, q), lerp(-66, -72, q)]; }
    limb(ctx, [[11, -72], [(11 + gl[0]) / 2 + 5, (gl[1] - 72) / 2 + 5], gl], 7.4, 5.6, c); ctx.fillStyle = '#8a4f27'; ctx.beginPath(); ctx.ellipse(gl[0], gl[1], 6.6, 7.4, 0.3, 0, 7); ctx.fill(); ctx.strokeStyle = '#5e3315'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = lk.skin; ctx.fillRect(-3.4, -82, 6.8, 8); ctx.beginPath(); ctx.arc(0, -88, 8.4, 0, 7); ctx.fill(); if (lk.beard) { ctx.fillStyle = lk.hair; ctx.beginPath(); ctx.arc(0, -86, 7.4, 0.35, Math.PI - 0.35); ctx.fill(); } ctx.fillStyle = '#1c1f2b'; ctx.beginPath(); ctx.arc(-3, -88, 1.2, 0, 7); ctx.arc(3, -88, 1.2, 0, 7); ctx.fill();
    ctx.fillStyle = shade(ctx, -99, -88, c2); ctx.beginPath(); ctx.arc(0, -90, 9, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = mix(c2, '#000000', 0.25); ctx.beginPath(); ctx.ellipse(0, -90, 9.6, 2.4, 0, 0, 7); ctx.fill();
    limb(ctx, [[-11, -72], [(ha[0] - 11) / 2 - 5, (ha[1] - 72) / 2 + 2], ha], 7.4, 5.4, c); ctx.fillStyle = lk.skin; ctx.beginPath(); ctx.arc(ha[0], ha[1], 3.4, 0, 7); ctx.fill(); if (th < 0 && w >= 0.3) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ha[0] - 1, ha[1] - 3, 2.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- ホームベースうしろからの景色
  function drawPlate(ctx, S, v, W, H) {
    const { zx, zy, zs } = zoneXY(W, H), p = E.curPitcher(S), fld = S.teams[1 - S.half], bt = S.teams[S.half], b = E.curBatter(S), home = S.teams[1];
    cached('park', (home.id || home.abbr || home.idx) + '|' + home.col + (home.idx || 0), ctx, W, H, x => paintPark(x, S, W, H)); warmField(ctx, S, W, H);
    const TH = themeOf(S), n = TH.night, t = v.t || 0;
    // スタンドの フラッシュ（ときどき ぴかっ）
    for (let i = 0; i < 5; i++) { const q = (t + i * 37) % 180; if (q < 5) { const r = rnd(i * 91 + 7 + ((t + i * 37) / 180 | 0) * 53); r(); ctx.fillStyle = `rgba(255,255,255,${(n ? 0.9 : 0.5) * (1 - q / 5)})`; ctx.beginPath(); ctx.arc(r() * W, H * (0.16 + r() * 0.14), 2 + q, 0, 7); ctx.fill(); } }
    // 守備の せんしゅ（とおくから じゅんに）
    const F = E.defense(S), far = Object.keys(F).filter(k => k !== 'P' && k !== 'C').sort((a, c) => F[c].y - F[a].y);
    for (const k of far) { const f = F[k], q = 1.38 * H / (f.y + DC); person(ctx, gx(zx, H, f.x, f.y), gy(H, f.y), q * 1.95 / 68, { id: k + (fld.idx || 0), col: fld.col, col2: fld.col2, cap: fld.col2, pants: 1 }); }
    // ピッチャー
    const pt0 = v.pitch || S.pitch, fly = v.ui === 'flight' && pt0;
    pitcher(ctx, zx, H * 0.457, H * 0.135, { id: p.id, col: fld.col, col2: fld.col2, w: fly ? 1 : v.wind || 0, th: fly ? Math.min(1, pt0.f / Math.max(1, pt0.N)) : null, flip: p.hand === 'L' });
    // バッターと キャッチャー
    const bl = (b.hand === 'L' || (b.hand === 'S' && p.hand === 'R')), sw = v.swingT != null ? v.swingT : -1, side = bl ? 1 : -1;
    batter(ctx, zx + side * zs * 2.05, H * 0.955, zs * 4.1, { id: b.id, col: bt.col, col2: bt.col2, flip: bl, sw, t });
    catcher(ctx, zx - side * zs * 0.8, H * 1.035, zs * 1.75, { col: fld.col, col2: fld.col2, flip: side > 0 });
    // ストライクゾーン
    ctx.save(); ctx.fillStyle = 'rgba(10,20,40,.12)'; ctx.fillRect(zx - zs, zy - zs, zs * 2, zs * 2); ctx.strokeStyle = 'rgba(10,18,40,.45)'; ctx.lineWidth = 5; ctx.strokeRect(zx - zs, zy - zs, zs * 2, zs * 2); ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2.5; ctx.strokeRect(zx - zs, zy - zs, zs * 2, zs * 2);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.35)';
    for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(zx - zs + zs * 2 * i / 3, zy - zs); ctx.lineTo(zx - zs + zs * 2 * i / 3, zy + zs); ctx.moveTo(zx - zs, zy - zs + zs * 2 * i / 3); ctx.lineTo(zx + zs, zy - zs + zs * 2 * i / 3); ctx.stroke(); }
    ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.strokeRect(zx - zs * 1.6, zy - zs * 1.6, zs * 3.2, zs * 3.2); ctx.restore();
    // 球種のひょうじ（ピッチャー操作中）
    if (v.humanPitch && (v.ui === 'aim' || v.ui === 'ring')) {
      const tx = zx + v.tx * zs, ty = zy - v.ty * zs;
      ctx.save(); ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tx, ty, zs * 0.17, 0, 7); ctx.moveTo(tx - zs * 0.28, ty); ctx.lineTo(tx + zs * 0.28, ty); ctx.moveTo(tx, ty - zs * 0.28); ctx.lineTo(tx, ty + zs * 0.28); ctx.stroke(); ctx.restore();
      if (v.ui === 'ring') { const r = v.ring; // 1→0 にちぢむ輪。0.2 のときが ベスト
        ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(tx, ty, zs * 0.5 * 0.2 * 4.2, 0, 7); ctx.stroke();
        ctx.strokeStyle = Math.abs(r - 0.2) < 0.06 ? '#7dff9a' : '#ffd34d'; ctx.beginPath(); ctx.arc(tx, ty, Math.max(2, zs * 0.5 * r * 4.2), 0, 7); ctx.stroke(); ctx.restore(); }
    }
    // キャッチャーのサイン（おすすめのコース）
    if (v.humanPitch && v.sign && v.ui === 'aim') { ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,211,77,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(zx + v.sign.tx * zs, zy - v.sign.ty * zs, zs * 0.2, 0, 7); ctx.stroke(); ctx.restore(); }
    // バッターのカーソル
    if (v.humanBat && (v.ui === 'aim' || v.ui === 'flight' || v.ui === 'wait')) {
      const cx = zx + v.cx * zs, cy = zy - v.cy * zs, BC = root.DiamondConfig.BAT, asz = root.DiamondConfig.ASSIST[v.as | 0].r, R = zs * ((v.pow ? BC.R_POWER : BC.R_CONTACT) + b.con * BC.R_CON) * (v.curScale || 1) * Math.sqrt(asz), rx = R * (v.pow ? 0.34 : 0.72), ry = R * (v.pow ? 0.34 : 0.42);
      ctx.save(); ctx.globalAlpha = v.ui === 'flight' && v.swung ? 0.45 : 1; const col = v.pow ? '#ff7a4d' : '#7ee0ff'; ctx.fillStyle = v.pow ? 'rgba(255,110,60,.2)' : 'rgba(110,215,255,.18)'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(8,16,40,.5)'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - rx, cy); ctx.lineTo(cx - 6, cy); ctx.moveTo(cx + 6, cy); ctx.lineTo(cx + rx, cy); ctx.moveTo(cx, cy - ry); ctx.lineTo(cx, cy - 6); ctx.moveTo(cx, cy + 6); ctx.lineTo(cx, cy + ry); ctx.stroke(); ctx.restore();
    }
    // 着弾点の しるし と、ちぢむ 輪（かさなった ときが 打ちごろ）
    const pt = v.pitch || S.pitch;
    if (v.humanBat && v.ui === 'flight' && pt && !v.swung) {
      const A = root.DiamondConfig.ASSIST[v.as | 0], d = pt.f / pt.N, al = cl((d - A.mark) / 0.12, 0, 1), left = (pt.N - A.lag) - pt.f;
      if (al > 0) { const mx = zx + pt.x * zs, my = zy - pt.y * zs, str = Math.abs(pt.x) <= 1.04 && Math.abs(pt.y) <= 1.04, c = str ? '#ffe14d' : '#6fb4ff', r0 = zs * 0.17, now = Math.abs(left) <= 3 * A.slow;
        ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = 'rgba(8,16,40,.6)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(mx, my, r0, 0, 7); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 3.5; ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(mx, my, 4, 0, 7); ctx.fill();
        if (v.guide && left > -4) { const r = r0 + zs * 1.25 * Math.max(0, left) / (pt.N * 0.75); ctx.globalAlpha = al * (now ? 1 : 0.8); ctx.strokeStyle = 'rgba(8,16,40,.45)'; ctx.lineWidth = now ? 10 : 6; ctx.beginPath(); ctx.arc(mx, my, r, 0, 7); ctx.stroke(); ctx.strokeStyle = now ? '#6dff8f' : '#fff'; ctx.lineWidth = now ? 6 : 3; ctx.stroke(); }
        ctx.restore(); }
    }
    // ボール
    if (v.ui === 'flight' && pt) {
      const pos = E.pitchPos(pt, Math.min(pt.f, pt.N)), e = pos.d, P0x = zx + (bl ? -0.0 : 0), P0y = H * 0.4;
      const sx = lerp(P0x, zx + pos.x * zs, e), sy = lerp(P0y, zy - pos.y * zs, e), r = 3 + 12 * Math.pow(e, 1.7) * (zs / 100);
      // 影・尾
      ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 1; k <= 4; k++) { const e2 = Math.max(0, e - k * 0.02), q = E.pitchPos(pt, Math.max(0, (pt.f - k * 1.5))); const tx2 = lerp(P0x, zx + q.x * zs, e2), ty2 = lerp(P0y, zy - q.y * zs, e2); ctx.beginPath(); ctx.arc(tx2, ty2, r * (1 - k * 0.15), 0, 7); ctx.fill(); }
      ctx.strokeStyle = 'rgba(10,18,40,.55)'; ctx.lineWidth = 1.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#d33'; ctx.lineWidth = Math.max(1, r * 0.14); ctx.beginPath(); ctx.arc(sx - r * 0.55, sy, r * 0.8, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(sx + r * 0.55, sy, r * 0.8, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    }
    // 結果の球の位置（見のがし・空振りのとき、ゾーンにのこす）
    const lastR = v.last || S.last;
    if (v.ui === 'result' && lastR && lastR.pitch && lastR.pitch.x != null && !(lastR.hit && lastR.k !== 'foul')) {
      const q = lastR.pitch; ctx.fillStyle = lastR.k === 'ball' ? '#9ad1ff' : '#ffd34d'; ctx.beginPath(); ctx.arc(zx + q.x * zs, zy - q.y * zs, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    // ふった あと：タイミングの ふりかえり（はやい ← まんなか → おそい）
    if (v.ui === 'result' && v.humanBat && v.swung && S.tm && lastR && lastR.swing) {
      const w = zs * 2.2, x0 = zx - w / 2, y0 = zy + zs * 1.22, q = cl(S.tm.d, -1.25, 1.25) / 1.25, e = v.lang === 'en'; ctx.save(); ctx.fillStyle = 'rgba(8,14,34,.86)'; ctx.beginPath(); ctx.roundRect(x0 - 12, y0 - 24, w + 24, 46, 12); ctx.fill();
      const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#5a86ff'); g.addColorStop(0.36, '#8fd0ff'); g.addColorStop(0.5, '#6dff8f'); g.addColorStop(0.64, '#ffd08a'); g.addColorStop(1, '#ff6a4d'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y0 + 2, w, 9, 5); ctx.fill();
      ctx.font = '800 13px sans-serif'; ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillText(e ? 'Early' : 'はやい', x0, y0 - 6); ctx.textAlign = 'right'; ctx.fillText(e ? 'Late' : 'おそい', x0 + w, y0 - 6); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0a1230'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x0 + w / 2 + q * w / 2, y0 + 6.5, 8, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  // ---------------------------------------------------------------- 打球をうえから見た景色
  function proj(W, H) { const ky0 = H * 0.82 / 132, kx = Math.min(W / 262, ky0 * 1.16), ky = Math.min(ky0, kx * 1.2); return { kx, ky, kz: ky * 0.85, ox: W / 2, oy: H * 0.9 - (H * 0.82 - ky * 132) * 0.45 }; }
  function sp(P, x, y, z) { return [P.ox + x * P.kx, P.oy - y * P.ky - (z || 0) * P.kz]; }
  function paintField(x, S, W, H) {
    const P = proj(W, H), tm = S.teams[1], TH = themeOf(S), n = TH.night, R = rnd(501 + (tm.idx || 0) * 17), D = Math.PI / 180;
    const arc = (k, a0, a1) => { const o = []; for (let a = a0; a <= a1; a += 3) { const r = E.fenceAt(cl(a, -45, 45)) * k; o.push(sp(P, Math.sin(a * D) * r, Math.cos(a * D) * r)); } return o; };
    const poly = pts => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); };
    x.fillStyle = n ? '#161d38' : '#3d4a6e'; x.fillRect(0, 0, W, H);
    // スタンド：フェンスの 外を とりまく 客席
    const out0 = [sp(P, 0, -13), sp(P, -34, -12), sp(P, -88, 62)].concat(arc(1.02, -48, 48), [sp(P, 88, 62), sp(P, 34, -12), sp(P, 0, -13)]), cc = sp(P, 0, 52), far = Math.hypot(W, H);
    const out = []; for (let i = 0; i + 1 < out0.length; i++) { const a = out0[i], b = out0[i + 1], m = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 26)); for (let k = 0; k < m; k++) out.push([lerp(a[0], b[0], k / m), lerp(a[1], b[1], k / m)]); }
    const lens = out.map(q => Math.hypot(q[0] - cc[0], q[1] - cc[1])), at = (i, d) => { const q = out[i % out.length], l = lens[i % out.length], f = (l + d) / l; return [cc[0] + (q[0] - cc[0]) * f, cc[1] + (q[1] - cc[1]) * f]; };
    for (let d = 14, row = 0; d < far * 0.62; d += 9.5, row++) { if (row % 13 === 12) { x.strokeStyle = n ? '#2d3a6b' : '#7f8db6'; x.lineWidth = 8; x.beginPath(); for (let i = 0; i <= out.length; i++) { const q = at(i, d); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } x.stroke(); continue; } // つうろ
      for (let i = 0; i < out.length; i++) { if (i % 9 === 0) continue; const a = at(i, d), b = at(i + 1, d), m = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 7.6)); for (let k = 0; k < m; k++) { const px = lerp(a[0], b[0], k / m), py = lerp(a[1], b[1], k / m); if (px < -5 || py < -5 || px > W + 5 || py > H + 5 || R() < 0.12) continue;
        x.fillStyle = mix(TH.crowd[(R() * TH.crowd.length) | 0], '#141a30', n ? 0.42 : 0.24); x.beginPath(); x.arc(px, py + 1.8, 3.1, 0, 7); x.fill(); x.fillStyle = mix(SKINS[(R() * 5) | 0], '#141a30', n ? 0.36 : 0.18); x.beginPath(); x.arc(px, py - 1.4, 2, 0, 7); x.fill(); } } }
    // 芝
    const o = sp(P, 0, -9), wall = arc(1, -45, 45), foul = [sp(P, 34, -12), sp(P, -34, -12)];
    poly([sp(P, -88, 62)].concat(arc(1.012, -48, 48), [sp(P, 88, 62)], foul)); x.fillStyle = '#a9794a'; x.fill();
    const infl = arc(0.95, -46, 46), g = x.createLinearGradient(0, P.oy, 0, sp(P, 0, 120)[1]); g.addColorStop(0, TH.grass[0]); g.addColorStop(1, mix(TH.grass[0], '#ffffff', 0.1)); poly([sp(P, -80, 58)].concat(infl, [sp(P, 80, 58), sp(P, 27, -9), sp(P, -27, -9)])); x.fillStyle = g; x.fill();
    x.save(); x.clip(); for (let i = 0; i < 20; i++) { const a = sp(P, 0, i * 8 - 12), b = sp(P, 0, i * 8 - 4); if (i & 1) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, b[1], W, a[1] - b[1]); } } for (let i = -9; i < 9; i++) if (i & 1) { const a = sp(P, i * 11, 0), b = sp(P, i * 11 + 11, 0); x.fillStyle = 'rgba(0,40,0,.06)'; x.fillRect(a[0], 0, b[0] - a[0], H); } x.restore(); void o;
    // 内野の 土（まるい）・芝の ダイヤ・マウンド
    const c = sp(P, 0, 18.4), pr = 29, dirt = []; for (let a = -17; a <= 197; a += 4) dirt.push(sp(P, Math.cos(a * D) * pr, 18.4 + Math.sin(a * D) * pr)); dirt.push(sp(P, -3, -3), sp(P, 3, -3)); poly(dirt); x.fillStyle = '#bd8b58'; x.fill(); x.strokeStyle = 'rgba(90,50,20,.35)'; x.lineWidth = 1.5; x.stroke();
    poly([sp(P, 0, 4), sp(P, 16, 19.4), sp(P, 0, 35), sp(P, -16, 19.4)]); x.fillStyle = mix(TH.grass[0], TH.grass[1], 0.2); x.fill(); x.fillStyle = '#c8986a'; x.beginPath(); x.ellipse(...sp(P, 0, 0), P.kx * 4.2, P.ky * 4.2, 0, 0, 7); x.fill(); x.fillStyle = '#d3a672'; x.beginPath(); x.ellipse(c[0], c[1], P.kx * 3, P.ky * 3, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(c[0] - 4, c[1] - 1, 8, 2.4);
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2; for (const q of [-1, 1]) { const f = E.fenceAt(45 * q) * 0.7071; x.beginPath(); x.moveTo(...sp(P, 0, 0)); x.lineTo(...sp(P, q * f, f)); x.stroke(); }
    // フェンス
    const st = (w, col, dy) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'butt'; x.beginPath(); wall.forEach((p, i) => (i ? x.lineTo(p[0], p[1] + dy) : x.moveTo(p[0], p[1] + dy))); x.stroke(); }; st(9, 'rgba(0,0,0,.3)', 5); st(9, tm.col2, 0); st(3, tm.col, -4);
    for (const q of [-1, 1]) { const f = E.fenceAt(45 * q) * 0.7071, a = sp(P, q * f, f); x.fillStyle = '#ffd34d'; x.fillRect(a[0] - 1.5, a[1] - 30, 3, 30); }
    for (let i = 0; i < 4; i++) { const q = sp(P, BASEP[i][0], BASEP[i][1]); x.save(); x.translate(q[0], q[1]); x.rotate(Math.PI / 4); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(-4, -4, 10, 10); x.fillStyle = '#fff'; x.fillRect(-5, -5, 9, 9); x.restore(); }
    const v = x.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, n ? 'rgba(3,6,22,.55)' : 'rgba(10,20,40,.3)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  }
  // 打った しゅんかんに 引っかからない ように、上からの 画面を 先に 描いて おく（ホームの 画面が 出た すこし あと）
  let warm = '';
  function warmField(ctx, S, W, H) {
    if (typeof document === 'undefined' || !ctx.getTransform) return; const home = S.teams[1], k = ctx.getTransform().a || 1, key = [home.id, home.abbr, W, H, k].join('|'); if (warm === key) return; warm = key;
    setTimeout(() => { if (warm === key) cached('field', fieldKey(home), { getTransform: () => ({ a: k }), drawImage() {} }, W, H, x => paintField(x, S, W, H)); }, 250);
  }
  const fieldKey = home => (home.id || home.abbr || home.idx) + '|' + home.col + (home.idx || 0);
  function drawField(ctx, S, v, W, H) {
    const P = proj(W, H), tm = S.teams[1 - S.half], bt = S.teams[S.half], home = S.teams[1], ps = Math.min(W, H) / 540;
    cached('field', fieldKey(home), ctx, W, H, x => paintField(x, S, W, H));
    const gait = (v.anim ? v.anim.t : v.t || 0) * 0.55;
    const an = v.anim, last = v.last || S.last, hit = last && last.hit;
    const path = hit && hit.path, nPath = path ? path.length / 3 : 0;
    const fi = an ? Math.min(an.t, nPath - 1) : nPath - 1;
    // 守備
    const F = E.defense(S);
    const catcher = last && last.pos;
    for (const k in F) {
      const f = F[k]; let x = f.x, y = f.y;
      if (an && catcher === k && last.fx != null) { const u = cl((an.t - 6) / Math.max(10, nPath - 6), 0, 1); x = lerp(f.x, last.fx, u); y = lerp(f.y, last.fy, u); }
      else if (an && hit && path && !catcher) { /* 動かない */ }
      const q = sp(P, x, y), mv = an && catcher === k && (x !== last.fx || y !== last.fy); mini(ctx, q[0], q[1], ps, { id: k + (tm.idx || 0), col: tm.col, col2: tm.col2, run: mv ? gait : 0, flip: mv && last.fx < f.x, glove: 1 });
    }
    // ランナー
    const runners = [];
    if (an && last && last.moves && an.t >= nPath * 0.75) {
      const u = cl((an.t - nPath * 0.75) / 62, 0, 1);
      for (const m of last.moves) runners.push(runPos(P, m, u));
    } else if (an && last && last.moves) { // はじまり：打つ前の状態
      for (const m of last.moves) runners.push(runPos(P, m, 0));
    } else for (let j = 0; j < 3; j++) if (S.bases[j]) runners.push(sp(P, BASEP[j + 1][0], BASEP[j + 1][1]).concat([1]));
    for (const r of runners) { if (!r || r[2] === 0) continue; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(r[0], r[1], 11 * ps, 4.5 * ps, 0, 0, 7); ctx.stroke(); mini(ctx, r[0], r[1], ps, { id: 'r' + (bt.idx || 0), col: bt.col, col2: bt.col2, run: an && an.t >= nPath * 0.75 ? gait : 0 }); }
    // 打球
    if (path && an) {
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= fi; i += 2) { const q = sp(P, path[i * 3], path[i * 3 + 1], path[i * 3 + 2]); i === 0 ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); } ctx.stroke();
      const i = Math.floor(fi), q = sp(P, path[i * 3], path[i * 3 + 1], path[i * 3 + 2]), s0 = sp(P, path[i * 3], path[i * 3 + 1], 0);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(s0[0], s0[1], 6, 3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q[0], q[1], 5, 0, 7); ctx.fill(); ctx.strokeStyle = '#d33'; ctx.lineWidth = 1.2; ctx.stroke();
    }
    if (v.replay) { ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H * 0.09); ctx.fillStyle = '#ffd34d'; ctx.font = font(H * 0.04); ctx.textAlign = 'center'; ctx.fillText(v.replay.label, W / 2, H * 0.048); }
  }
  // 上から見た ときの 小さな せんしゅ（run>0 で 足が うごく）
  function mini(ctx, x, y, k, o) {
    const lk = look(o.id), sw = o.run ? Math.sin(o.run) : 0; ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(0, 0, 8 * k, 3 * k, 0, 0, 7); ctx.fill(); ctx.scale(o.flip ? -k : k, k);
    limb(ctx, [[-2.4, -11], [-3 + sw * 5, -1.5]], 4.6, 4.6, '#dfe4ec'); limb(ctx, [[2.4, -11], [3 - sw * 5, -1.5]], 4.6, 4.6, '#f4f6fa'); ctx.fillStyle = o.col; ctx.beginPath(); ctx.roundRect(-6, -23, 12, 13, 4); ctx.fill(); ctx.fillStyle = o.col2; ctx.fillRect(-6, -12, 12, 2);
    limb(ctx, [[-6, -20], [-8.5 - sw * 2, -13]], 3.6, 3.6, o.col); limb(ctx, [[6, -20], [9 + sw * 2, -14]], 3.6, 3.6, o.col); if (o.glove) { ctx.fillStyle = '#8a4f27'; ctx.beginPath(); ctx.arc(9.5 + sw * 2, -13, 3.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = lk.skin; ctx.beginPath(); ctx.arc(0, -27, 5, 0, 7); ctx.fill(); ctx.fillStyle = o.col2; ctx.beginPath(); ctx.arc(0, -28, 5.4, Math.PI, 0); ctx.fill(); ctx.fillRect(-1, -28.6, 8, 1.8); ctx.restore();
  }
  function runPos(P, m, u) {
    if (m.from < 0) return null;
    const from = m.from, to = m.to === -1 ? Math.min(from + 1, 4) : m.to, out = m.to === -1;
    const seq = []; for (let b = from; b <= to; b++) seq.push(b % 5 === 4 ? 4 : b); // 0..4
    if (seq.length < 2) { const q = sp(P, BASEP[from === 4 ? 4 : from][0], BASEP[from === 4 ? 4 : from][1]); return q.concat([from === 4 ? 0 : 1]); }
    const uu = out ? Math.min(u, 0.6) / 0.6 * 0.7 : u, f = uu * (seq.length - 1), k = Math.min(seq.length - 2, Math.floor(f)), t = f - k;
    const a = BASEP[seq[k]], b = BASEP[seq[k + 1]], q = sp(P, lerp(a[0], b[0], t), lerp(a[1], b[1], t));
    return q.concat([out && u >= 0.62 ? 0 : (m.to === 4 && u >= 1 ? 0 : 1)]);
  }

  // ---------------------------------------------------------------- HUD
  function nm(o, lang) { return o ? (lang === 'en' ? o.en : o.ja) : ''; }
  function box(ctx, x, y, w, h, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
  function drawHud(ctx, S, v, W, H, lang) {
    const u = Math.min(W, H * 0.8) / 540, L = (ja, en) => (lang === 'en' ? en : ja);
    const A = S.teams[0], B = S.teams[1];
    // スコアボード
    const bw = 172 * u + 14, bh = 64 * u + 10, bx = 8 * u, by = 8 * u;
    box(ctx, bx, by, bw, bh, 10 * u, 'rgba(8,12,28,.78)');
    for (let i = 0; i < 2; i++) { const T = S.teams[i], y = by + 8 * u + i * 26 * u; ctx.fillStyle = T.col; ctx.fillRect(bx + 8 * u, y + 2 * u, 5 * u, 20 * u); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = font(15 * u); ctx.fillText(lang === 'en' ? T.abbr : T.short.ja.slice(0, 5), bx + 18 * u, y + 12 * u); ctx.textAlign = 'right'; ctx.font = font(22 * u); ctx.fillText(String(S.runs[i]), bx + bw - 44 * u, y + 12 * u); }
    ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.font = font(14 * u); ctx.fillText((S.half === 0 ? '▲' : '▼') + S.inn, bx + bw - 22 * u, by + bh / 2);
    // カウント
    const cy0 = by + bh + 8 * u; box(ctx, bx, cy0, 108 * u, 60 * u, 10 * u, 'rgba(8,12,28,.78)');
    const dots = (label, n, max, col, y) => { ctx.fillStyle = '#c9d4ea'; ctx.textAlign = 'left'; ctx.font = font(12 * u); ctx.fillText(label, bx + 8 * u, y); for (let i = 0; i < max; i++) { ctx.fillStyle = i < n ? col : 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(bx + 30 * u + i * 17 * u, y, 6 * u, 0, 7); ctx.fill(); } };
    dots('B', S.balls, 3, '#7be07b', cy0 + 13 * u); dots('S', S.strikes, 2, '#ffd34d', cy0 + 31 * u); dots('O', S.outs, 2, '#ff6b6b', cy0 + 49 * u);
    // ベース
    const dx = W - 62 * u, dy = 54 * u; box(ctx, dx - 44 * u, dy - 44 * u, 88 * u, 62 * u, 10 * u, 'rgba(8,12,28,.62)'); ctx.save(); ctx.translate(dx, dy); ctx.rotate(Math.PI / 4);
    const bs = [[16 * u, 0], [0, -16 * u], [-16 * u, 0]]; void bs;
    for (let j = 0; j < 3; j++) { const pos = [[1, 1], [0, 1], [0, 0]][j]; void pos; }
    ctx.restore();
    const bp = [[dx + 24 * u, dy], [dx, dy - 24 * u], [dx - 24 * u, dy]];
    for (let j = 0; j < 3; j++) { ctx.save(); ctx.translate(bp[j][0], bp[j][1]); ctx.rotate(Math.PI / 4); ctx.fillStyle = S.bases[j] ? '#ffd34d' : 'rgba(255,255,255,.25)'; ctx.fillRect(-8 * u, -8 * u, 16 * u, 16 * u); ctx.restore(); }
    // ピッチャーとバッター
    const p = E.curPitcher(S), b = E.curBatter(S), fat = E.fatigue(p);
    const wide = W > H, iy = H - 8 * u;
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    const bw2 = 196 * u;
    const px0 = wide ? W - bw2 - 8 * u : 8 * u, py0 = wide ? 92 * u + 50 * u : iy; const bx0 = wide ? W - bw2 - 8 * u : W - bw2 - 8 * u, by0 = wide ? 92 * u + 104 * u : iy;
    box(ctx, px0, py0 - 50 * u, bw2, 50 * u, 10 * u, 'rgba(8,12,28,.78)'); ctx.fillStyle = '#fff'; ctx.font = font(13 * u); ctx.fillText(nm(p.name, lang), px0 + 8 * u, py0 - 32 * u);
    ctx.fillStyle = '#9fb0d0'; ctx.font = font(11 * u); ctx.fillText(L('ピッチャー ', 'P ') + (p.hand === 'L' ? L('左', 'L') : L('右', 'R')) + '  ' + p.cnt + L('球', ' pit'), px0 + 8 * u, py0 - 17 * u);
    const sw = bw2 - 20 * u; ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(px0 + 8 * u, py0 - 11 * u, sw, 5 * u); ctx.fillStyle = fat < 0.5 ? '#7be07b' : fat < 0.85 ? '#ffd34d' : '#ff6b6b'; ctx.fillRect(px0 + 8 * u, py0 - 11 * u, sw * (1 - fat * 0.9), 5 * u);
    box(ctx, bx0, by0 - 50 * u, bw2, 50 * u, 10 * u, 'rgba(8,12,28,.78)'); ctx.fillStyle = '#fff'; ctx.font = font(13 * u); ctx.fillText((S.teams[S.half].bi % 9 + 1) + '. ' + nm(b.name, lang), bx0 + 8 * u, by0 - 32 * u);
    ctx.fillStyle = '#9fb0d0'; ctx.font = font(11 * u); const st = b.st; ctx.fillText((b.hand === 'L' ? L('左', 'L') : b.hand === 'S' ? L('両', 'S') : L('右', 'R')) + ' ' + (st.ab ? st.h + '/' + st.ab : '-') + (st.hr ? ' HR' + st.hr : ''), bx0 + 8 * u, by0 - 17 * u);
    ctx.fillStyle = '#c9d4ea'; ctx.fillText(L('ミート ', 'CON ') + b.con + L('  パワー ', '  POW ') + b.pow, bx0 + 8 * u, by0 - 4 * u);
    const pp = v.pitch || S.pitch; if (pp && v.ui === 'flight' && pp.f > 8) { ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.font = font(15 * u); ctx.fillText(E.PITCH[pp.type][lang === 'en' ? 'en' : 'ja'] + ' ' + pp.spd + 'km/h', W / 2, H * 0.2); }
  }
  function drawBanner(ctx, S, v, W, H, lang) {
    const b = v.banner; if (!b || b.t <= 0) return;
    const u = Math.min(W, H * 0.8) / 540, a = cl(b.t / 12, 0, 1) * cl((b.dur - b.t + 10) / 12, 0, 1);
    ctx.save(); ctx.globalAlpha = Math.min(1, a);
    const w = Math.min(W * 0.92, 460 * u + (b.sub ? 40 : 0)), h = b.sub ? 88 * u : 62 * u, x = (W - w) / 2, y = H * 0.4 - h / 2;
    box(ctx, x, y, w, h, 16 * u, b.col || 'rgba(8,12,28,.86)'); ctx.fillStyle = b.ink || '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(Math.min(34 * u, w / Math.max(6, b.text.length * 1.15))); ctx.fillText(b.text, W / 2, y + (b.sub ? h * 0.36 : h / 2));
    if (b.sub) { ctx.font = font(Math.min(18 * u, w / Math.max(8, b.sub.length * 1.1))); ctx.fillStyle = '#ffd34d'; ctx.fillText(b.sub, W / 2, y + h * 0.74); }
    ctx.restore();
  }
  function draw(ctx, S, v, W, H, lang) {
    ctx.clearRect(0, 0, W, H);
    if (v.mode === 'field') drawField(ctx, S, v, W, H); else drawPlate(ctx, S, v, W, H);
    if (v.hud !== false) drawHud(ctx, S, v, W, H, lang || 'ja');
    drawBanner(ctx, S, v, W, H, lang || 'ja');
  }
  // タイトル・サムネ用：球場のけしき
  function drawScene(ctx, S, W, H, lang) {
    const v = { ui: 'aim', cx: 0.1, cy: 0.05, humanBat: true, guide: false, t: 0 };
    drawPlate(ctx, S, v, W, H); drawHud(ctx, S, v, W, H, lang || 'ja');
  }
  root.DiamondArt = { draw, drawScene, drawField, drawPlate, zoneXY, person, look, THEMES, themeOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.DiamondArt;
})(typeof window !== 'undefined' ? window : globalThis);
