// はこはこ運送：絵（canvas で描く倉庫・箱・はこびやさん・ハブのアイコン）。ぜんぶ自作。DOM は使わない（node でも読み込める）。
// 床は倉庫のタイル、壁はレンガ、箱は木箱にバンド、ゴールは黄色の線の枠、すべる床は水色の氷、一方通行はベルトコンベア、ワープ台は渦の輪。
(function (root) {
  'use strict';
  const T = { VOID: 0, FLOOR: 1, GOAL: 2, ICE: 3, ONE: 4, PAD: 8 };
  const PADCOL = ['#a66bff', '#1fbfa5', '#ff7aa8', '#ffb23c'];
  const PAL = {
    light: { bg: '#e9dfcf', floorA: '#f2e8d6', floorB: '#ebdfc9', grout: '#d8c9ae', wallTop: '#93a0b8', wall: '#a8604a', wallDark: '#5e3429', brick: '#c57c5f', goal: '#e0a100', goalFill: 'rgba(255, 200, 40, .28)',
      crate: '#c98b45', crateDark: '#9c6430', crateLight: '#e3ae6c', strap: '#6a4524', done: '#7bbf6a', doneDark: '#4f8a43', ice: '#cfeaf8', iceDark: '#9dcbe6', iceShine: '#ffffff', belt: '#6f7b86', beltDark: '#4d575f', beltArrow: '#ffd24a',
      body: '#ff8a3d', bodyDark: '#d4631d', cap: '#2f6fd0', capDark: '#1f4a95', skin: '#ffd9b3', shadow: 'rgba(40,30,10,.22)', warn: '#e53935', hint: '#1e88e5', path: 'rgba(30,136,229,.9)', ink: '#2b2418' },
    dark: { bg: '#1a1d26', floorA: '#2c313f', floorB: '#292e3b', grout: '#20242f', wallTop: '#566080', wall: '#6e4038', wallDark: '#3a221f', brick: '#87524a', goal: '#ffc933', goalFill: 'rgba(255, 201, 51, .22)',
      crate: '#b8793a', crateDark: '#85522a', crateLight: '#d79b57', strap: '#4f3319', done: '#6bc060', doneDark: '#3e8438', ice: '#5d8fb0', iceDark: '#3f6c8c', iceShine: '#d7f1ff', belt: '#58626e', beltDark: '#3a424c', beltArrow: '#ffd24a',
      body: '#ff9a52', bodyDark: '#d4631d', cap: '#4b86e6', capDark: '#2a5ab0', skin: '#ffd9b3', shadow: 'rgba(0,0,0,.35)', warn: '#ff5a52', hint: '#5ab0ff', path: 'rgba(90,176,255,.95)', ink: '#f3ead8' },
  };
  const pal = dark => (dark ? PAL.dark : PAL.light);
  const DXY = [[0, -1], [1, 0], [0, 1], [-1, 0]];

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function floor(ctx, P, x, y, s, odd) { ctx.fillStyle = odd ? P.floorA : P.floorB; ctx.fillRect(x, y, s, s); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x + s * .05, y + s * .05, s * .9, Math.max(1, s * .03)); ctx.fillRect(x + s * .05, y + s * .05, Math.max(1, s * .03), s * .9); ctx.strokeStyle = P.grout; ctx.lineWidth = Math.max(1, s / 40); ctx.strokeRect(x + .5, y + .5, s - 1, s - 1); }
  // 立体の 高さ（1マスに たいする わりあい）。床は まうえ、壁と 箱は 手前の 面が 見える
  const WH = 0.42, BH = 0.44, TOPM = 0.44;
  const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), x = p(a), y = p(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',') + ')'; };
  // 壁：front=手前が 床なら レンガの 面が 見える。nb=となりが 壁か（左・右・上）
  function wall(ctx, P, x, y, s, front, nb, seed) {
    const h = s * WH, ty = nb[3] ? y - h : y, td = y + s - h - ty, lw = Math.max(1, s / 30); // 上が 床の ときは その 床を かくさない
    ctx.fillStyle = P.wallTop; ctx.fillRect(x, ty, s, td + .5);
    ctx.fillStyle = mix(P.wallTop, '#ffffff', .12); const m = s * .13; ctx.fillRect(x + (nb[0] ? 0 : m), ty + (nb[2] ? 0 : m), s - (nb[0] ? 0 : m) - (nb[1] ? 0 : m), td - (nb[2] ? 0 : m) - (front ? m : 0));
    ctx.fillStyle = 'rgba(255,255,255,.28)'; if (!nb[2]) ctx.fillRect(x, ty, s, lw); if (!nb[0]) ctx.fillRect(x, ty, lw, td);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; if (!nb[1]) ctx.fillRect(x + s - lw, ty, lw, td);
    if (!front) return;
    const fy = y + s - h; ctx.fillStyle = P.wallDark; ctx.fillRect(x, fy, s, h);
    for (let r = 0; r < 3; r++) { const off = r % 2 ? s / 4 : 0, bh = h / 3; for (let c = -1; c < 3; c++) { const bx = x + off + c * s / 2, x0 = Math.max(x, bx + lw / 2), x1 = Math.min(x + s, bx + s / 2 - lw / 2); if (x1 <= x0) continue; ctx.fillStyle = mix(P.wall, P.brick, ((seed * 7 + r * 5 + c * 3) % 5 + 5) % 5 / 4); ctx.fillRect(x0, fy + r * bh + lw / 2, x1 - x0, bh - lw); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(x0, fy + r * bh + lw / 2, x1 - x0, Math.max(1, lw * .7)); } }
    const g = ctx.createLinearGradient(0, fy, 0, fy + h); g.addColorStop(0, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); ctx.fillStyle = g; ctx.fillRect(x, fy, s, h);
  }
  function goal(ctx, P, x, y, s, t) {
    const m = s * 0.2; ctx.fillStyle = P.goalFill; ctx.fillRect(x + m, y + m, s - 2 * m, s - 2 * m);
    ctx.strokeStyle = P.goal; ctx.lineWidth = Math.max(2, s * 0.07); ctx.setLineDash([s * 0.14, s * 0.1]); ctx.lineDashOffset = -(t || 0) * 0.01; ctx.strokeRect(x + m, y + m, s - 2 * m, s - 2 * m); ctx.setLineDash([]);
    ctx.fillStyle = P.goal; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.06, 0, 7); ctx.fill();
  }
  function ice(ctx, P, x, y, s) {
    ctx.fillStyle = P.ice; ctx.fillRect(x, y, s, s); ctx.strokeStyle = P.iceDark; ctx.lineWidth = Math.max(1, s / 30); ctx.strokeRect(x + .5, y + .5, s - 1, s - 1);
    ctx.strokeStyle = P.iceShine; ctx.lineWidth = Math.max(1.5, s / 16); ctx.lineCap = 'round'; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(x + s * 0.2, y + s * 0.42); ctx.lineTo(x + s * 0.42, y + s * 0.2); ctx.moveTo(x + s * 0.5, y + s * 0.78); ctx.lineTo(x + s * 0.78, y + s * 0.5); ctx.stroke(); ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  }
  function belt(ctx, P, x, y, s, dir, t) {
    ctx.fillStyle = P.belt; ctx.fillRect(x, y, s, s); ctx.strokeStyle = P.beltDark; ctx.lineWidth = Math.max(1, s / 30); ctx.strokeRect(x + .5, y + .5, s - 1, s - 1);
    ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate(dir * Math.PI / 2); // 上向きを基準
    const off = ((t || 0) * 0.02) % 1;
    ctx.fillStyle = P.beltDark; ctx.fillRect(-s * 0.46, -s * 0.46, s * 0.1, s * 0.92); ctx.fillRect(s * 0.36, -s * 0.46, s * 0.1, s * 0.92);
    ctx.strokeStyle = P.beltArrow; ctx.lineWidth = Math.max(2, s * 0.09); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let k = -1; k < 2; k++) { const yy = (k + off) * s * 0.34; ctx.globalAlpha = Math.max(0, 1 - Math.abs(yy) / (s * 0.5)); ctx.beginPath(); ctx.moveTo(-s * 0.2, yy + s * 0.08); ctx.lineTo(0, yy - s * 0.1); ctx.lineTo(s * 0.2, yy + s * 0.08); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.restore();
  }
  function pad(ctx, P, x, y, s, k, t) {
    const c = PADCOL[k % PADCOL.length], cx = x + s / 2, cy = y + s / 2;
    ctx.fillStyle = P.floorB; ctx.fillRect(x, y, s, s); ctx.strokeStyle = P.grout; ctx.lineWidth = Math.max(1, s / 40); ctx.strokeRect(x + .5, y + .5, s - 1, s - 1);
    ctx.lineWidth = Math.max(2, s * 0.07); ctx.strokeStyle = c;
    for (let r = 0; r < 3; r++) { ctx.globalAlpha = 1 - r * 0.28; ctx.beginPath(); ctx.arc(cx, cy, s * (0.38 - r * 0.11), (t || 0) * 0.004 * (r % 2 ? -1 : 1) + r, (t || 0) * 0.004 * (r % 2 ? -1 : 1) + r + 4.4); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = c; ctx.font = '800 ' + Math.round(s * 0.3) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(k + 1), cx, cy + s * 0.02);
  }
  // 箱：on=ゴールの上、bad=行き止まり、pop=とんで出たときのふくらみ
  function crate(ctx, P, x, y, s, on, bad, pop, t) {
    const sc = pop ? 1 + 0.18 * Math.sin(Math.min(1, pop) * Math.PI) : 1, m = s * 0.08, w = s - 2 * m, h = s * BH, d = s * .58, lw = Math.max(1, s * .035), r = s * .05;
    ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.scale(sc, sc); ctx.translate(-s / 2, -s / 2);
    const body = on ? P.done : P.crate, dark = on ? P.doneDark : P.crateDark, light = on ? '#a6dd96' : P.crateLight, strap = on ? '#2f6a2a' : P.strap;
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.moveTo(m, s - m * .4); ctx.lineTo(s - m, s - m * .4); ctx.lineTo(s + s * .1, s - s * .16); ctx.lineTo(s + s * .1, s * .3); ctx.lineTo(s - m, s * .16); ctx.lineTo(m, s * .3); ctx.closePath(); ctx.fill(); // 右へ のびる かげ
    // 上の 面：板 4まい・かどの 金具
    const fy = s - m * .6 - h, ty = fy - d; let g = ctx.createLinearGradient(m, ty, m + w, ty + d); g.addColorStop(0, light); g.addColorStop(1, body);
    ctx.fillStyle = g; rr(ctx, m, ty, w, d + r, r); ctx.fill();
    ctx.strokeStyle = dark; ctx.globalAlpha = .55; ctx.lineWidth = lw; ctx.beginPath(); for (let k = 1; k < 4; k++) { ctx.moveTo(m + lw, ty + d * k / 4); ctx.lineTo(m + w - lw, ty + d * k / 4); } ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = body; for (const bx of [m, m + w - s * .13]) { ctx.fillRect(bx, ty + lw, s * .13, d - lw); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(bx === m ? bx + s * .13 : bx - lw * .6, ty + lw, lw * .6, d - lw); ctx.fillStyle = body; }
    // 手前の 面：明るい ふち・すじかい
    g = ctx.createLinearGradient(0, fy, 0, fy + h); g.addColorStop(0, mix(on ? P.done : P.crate, on ? P.doneDark : P.crateDark, .35)); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.fillRect(m, fy, w, h);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(m + s * .1, fy + s * .07, w - s * .2, h - s * .13); ctx.strokeStyle = body; ctx.lineWidth = s * .07; ctx.beginPath(); ctx.moveTo(m + s * .12, fy + h - s * .08); ctx.lineTo(m + w - s * .12, fy + s * .09); ctx.stroke();
    ctx.fillStyle = light; ctx.fillRect(m, fy, w, lw);
    // 帯
    ctx.fillStyle = strap; ctx.fillRect(s / 2 - s * .055, ty, s * .11, d + h); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(s / 2 - s * .055, ty, lw, d); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(s / 2 - s * .055, fy, s * .11, h);
    ctx.strokeStyle = dark; ctx.lineWidth = lw; rr(ctx, m, ty, w, d + h, r); ctx.stroke();
    if (on) { const cy = ty + d / 2; ctx.fillStyle = P.doneDark; ctx.beginPath(); ctx.arc(s / 2, cy, s * .21, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, s * 0.08); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(s * 0.38, cy + s * .01); ctx.lineTo(s * 0.47, cy + s * .1); ctx.lineTo(s * 0.63, cy - s * .1); ctx.stroke(); ctx.lineCap = 'butt'; }
    if (bad) { const k = 0.5 + 0.5 * Math.sin((t || 0) * 0.008); ctx.strokeStyle = P.warn; ctx.globalAlpha = 0.55 + 0.45 * k; ctx.lineWidth = Math.max(3, s * 0.08); rr(ctx, m - 2, ty - 2, w + 4, d + h + 4, s * 0.1); ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // はこびやさん：くつ・つなぎ・まるい あたま・ぼうし。立って いるので あたまは 上の マスに かかる
  function courier(ctx, P, x, y, s, dir, step) {
    const cx = x + s / 2, w = Math.sin((step || 0) * 6.283), by = y + s * .84, bob = -Math.abs(w) * s * .04, dx = DXY[dir][0], face = dir === 2 ? 1 : dir === 0 ? -1 : 0;
    const ball = (bx, yy, r, hi, lo, ry) => { const g = ctx.createRadialGradient(bx - r * .35, yy - r * .45, r * .1, bx, yy, r * 1.1); g.addColorStop(0, hi); g.addColorStop(1, lo); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(bx, yy, r, ry || r, 0, 0, 7); ctx.fill(); };
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(cx + s * .07, by + s * .04, s * .3, s * .11, 0, 0, 7); ctx.fill();
    for (const k of [-1, 1]) ball(cx + (dx ? k * w * s * .12 : k * s * .11), by - (dx ? 0 : Math.max(0, k * w) * s * .06), s * .1, '#6b5a4a', '#2f251c', s * .075); // くつ
    const yb = by - s * .2 + bob; ball(cx, yb, s * .235, mix(P.body, '#ffffff', .35), P.bodyDark, s * .22); // からだ
    ctx.fillStyle = P.capDark; ctx.beginPath(); ctx.ellipse(cx, yb + s * .06, s * .23, s * .045, 0, 0, 7); ctx.fill(); // ベルト
    const hands = dx ? [[dx * s * .22 + w * s * .03, 0]] : [[-s * .24, face * w * s * .05], [s * .24, -face * w * s * .05]]; if (dir !== 0) for (const q of hands) ball(cx + q[0], yb + q[1], s * .075, '#fff1dc', '#e0ab7c');
    const hx = cx + dx * s * .03, hy = by - s * .54 + bob, r = s * .215; ball(hx, hy, r, '#fff0dc', dir === 0 ? '#b98a62' : '#e9b588');
    if (dir !== 0) { ctx.fillStyle = '#2b2418'; const e = s * .028, ex = dir === 2 ? [-.08, .08] : [dx * .07, dx * .15]; for (const q of ex) { ctx.beginPath(); ctx.ellipse(hx + q * s, hy + s * .035, e, e * 1.5, 0, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(240,110,90,.35)'; for (const q of dir === 2 ? [-.135, .135] : [dx * .06]) { ctx.beginPath(); ctx.arc(hx + q * s, hy + s * .095, s * .032, 0, 7); ctx.fill(); } }
    ctx.save(); ctx.beginPath(); ctx.rect(hx - s, hy - s, s * 2, s - s * (dir === 0 ? -.05 : .02)); ctx.clip(); ball(hx, hy - s * .03, r * 1.07, mix(P.cap, '#ffffff', .45), P.capDark); ctx.restore(); // ぼうし
    ctx.fillStyle = P.capDark; if (dir !== 0) { ctx.beginPath(); ctx.ellipse(hx + dx * s * .17, hy - s * .02, s * (dx ? .15 : .19), s * .045, 0, 0, 7); ctx.fill(); }
    if (dir === 2) { ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(hx, hy - s * .12, s * .035, 0, 7); ctx.fill(); }
  }
  function arrow(ctx, x0, y0, x1, y1, s, col) {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = Math.max(3, s * 0.09); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0), h = s * 0.2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - h * Math.cos(a - 0.5), y1 - h * Math.sin(a - 0.5)); ctx.lineTo(x1 - h * Math.cos(a + 0.5), y1 - h * Math.sin(a + 0.5)); ctx.closePath(); ctx.fill(); ctx.lineCap = 'butt';
  }

  // 盤をまるごと描く。o = { s（1マスの大きさ）, ox, oy, dark, t（ms）, pl:{x,y,dir,step}（マス単位の小数でもよい）, boxes:[{x,y,pop}]（なければ st.b）, dead:Set, hint:{box,to,path}, prev:{path:[マス],target}, cursor, pads:{マス→番号} }
  function draw(ctx, L, st, o) {
    const P = pal(o.dark), s = o.s, ox = o.ox || 0, oy = o.oy || 0, t = o.t || 0;
    const X = i => ox + ((i % L.w) - 1) * s, Y = i => oy + (Math.floor(i / L.w) - 1) * s;
    const padIdx = o.pads || {};
    ctx.fillStyle = P.wallDark; ctx.fillRect(ox, oy - (oy ? s * TOPM : 0), L.W * s, L.H * s + (oy ? s * TOPM : 0));
    const isWall = i => i >= 0 && i < L.n && L.t[i] === T.VOID, nearRoom = i => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = i + dx + dy * L.w; if (j >= 0 && j < L.n && L.t[j] !== T.VOID) return true; } return false; };
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
      const i = (y + 1) * L.w + x + 1, ty = L.t[i], px = ox + x * s, py = oy + y * s;
      if (ty === T.VOID) continue;
      floor(ctx, P, px, py, s, (x + y) % 2 === 0);
      if (ty === T.GOAL) goal(ctx, P, px, py, s, t);
      else if (ty === T.ICE) ice(ctx, P, px, py, s);
      else if (ty >= 4 && ty <= 7) belt(ctx, P, px, py, s, ty - 4, t);
      else if (ty === T.PAD) pad(ctx, P, px, py, s, padIdx[i] || 0, t);
      // 壁の かげ（左上から の 光）
      if (isWall(i - 1)) { const g = ctx.createLinearGradient(px, 0, px + s * .4, 0); g.addColorStop(0, 'rgba(20,14,40,.34)'); g.addColorStop(1, 'rgba(20,14,40,0)'); ctx.fillStyle = g; ctx.fillRect(px, py, s * .4, s); }
      if (isWall(i - L.w)) { const g = ctx.createLinearGradient(0, py, 0, py + s * .3); g.addColorStop(0, 'rgba(20,14,40,.4)'); g.addColorStop(1, 'rgba(20,14,40,0)'); ctx.fillStyle = g; ctx.fillRect(px, py, s, s * .3); }
    }
    if (o.prev && o.prev.path && o.prev.path.length) {
      ctx.strokeStyle = P.path; ctx.lineWidth = Math.max(3, s * 0.12); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([s * 0.02, s * 0.2]);
      ctx.beginPath(); o.prev.path.forEach((c, k) => { const cx = X(c) + s / 2, cy = Y(c) + s / 2; if (k) ctx.lineTo(cx, cy); else ctx.moveTo(cx, cy); }); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'butt';
      const e = o.prev.target; if (e != null) { ctx.fillStyle = P.path; ctx.globalAlpha = 0.35; ctx.fillRect(X(e), Y(e), s, s); ctx.globalAlpha = 1; }
    }
    if (o.hint && o.hint.path && o.hint.path.length) { ctx.strokeStyle = P.hint; ctx.lineWidth = Math.max(2, s * 0.08); ctx.setLineDash([s * 0.12, s * 0.12]); ctx.beginPath(); o.hint.path.forEach((c, k) => { const cx = X(c) + s / 2, cy = Y(c) + s / 2; if (k) ctx.lineTo(cx, cy); else ctx.moveTo(cx, cy); }); ctx.stroke(); ctx.setLineDash([]); }
    const dead = o.dead || null;
    const boxes = o.boxes || st.b.map(i => ({ x: (i % L.w) - 1, y: Math.floor(i / L.w) - 1, i })), pl = o.pl || { x: (st.p % L.w) - 1, y: Math.floor(st.p / L.w) - 1, dir: 2 };
    const box1 = b => { const gx = Math.round(b.x), gy = Math.round(b.y), ci = (gy + 1) * L.w + gx + 1, on = L.t[ci] === T.GOAL && Math.abs(b.x - gx) < 0.01 && Math.abs(b.y - gy) < 0.01; crate(ctx, P, ox + b.x * s, oy + b.y * s, s, on, !!(dead && dead.has(ci)), b.pop, t); };
    for (let y = 0; y < L.H; y++) {
      for (let x = 0; x < L.W; x++) { const i = (y + 1) * L.w + x + 1; if (isWall(i) && nearRoom(i)) wall(ctx, P, ox + x * s, oy + y * s, s, y === L.H - 1 || !isWall(i + L.w), [x > 0 && isWall(i - 1) && nearRoom(i - 1), x < L.W - 1 && isWall(i + 1) && nearRoom(i + 1), y > 0 && isWall(i - L.w) && nearRoom(i - L.w), isWall(i - L.w)], i); }
      for (const b of boxes) if (Math.ceil(b.y - 1e-6) === y) box1(b);
      if (Math.ceil(pl.y - 1e-6) === y) courier(ctx, P, ox + pl.x * s, oy + pl.y * s, s, pl.dir == null ? 2 : pl.dir, pl.step || 0);
    }
    if (o.hint) { const h = o.hint;
      if (h.box != null) {
        const k = 0.5 + 0.5 * Math.sin(t * 0.008); ctx.strokeStyle = P.hint; ctx.globalAlpha = 0.6 + 0.4 * k; ctx.lineWidth = Math.max(3, s * 0.09); ctx.strokeRect(X(h.box) + 2, Y(h.box) - s * .1, s - 4, s * 1.08); ctx.globalAlpha = 1;
        if (h.dir != null) { const d = DXY[h.dir], cx = X(h.box) + s / 2, cy = Y(h.box) + s / 2 - s * .16; arrow(ctx, cx - d[0] * s * 0.05, cy - d[1] * s * 0.05, cx + d[0] * s * 0.62, cy + d[1] * s * 0.62, s, P.hint); }
      }
    }
    if (o.cursor != null) { ctx.strokeStyle = P.hint; ctx.lineWidth = Math.max(2, s * 0.05); ctx.strokeRect(X(o.cursor) + 1, Y(o.cursor) + 1, s - 2, s - 2); }
  }

  // ハブのアイコン（registry の iconSvg と同じもの）
  const ICON = '<svg viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" fill="#e7d8bd"/><path d="M0 52h72v20H0z" fill="#8a93a8"/><path d="M0 52h72" stroke="#5a6278" stroke-width="3"/>' +
    '<g stroke="#8a93a8" stroke-width="1" opacity=".5"><path d="M0 62h72M18 52v20M36 52v20M54 52v20"/></g>' +
    '<rect x="8" y="30" width="24" height="24" rx="3" fill="#c98b45" stroke="#85522a" stroke-width="2.5"/><path d="M20 30v24M8 42h24" stroke="#6a4524" stroke-width="3"/>' +
    '<rect x="36" y="38" width="20" height="16" rx="3" fill="#7bbf6a" stroke="#3e8438" stroke-width="2.5"/><path d="M41 46l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="36" y="14" width="22" height="22" rx="3" fill="#d79b57" stroke="#85522a" stroke-width="2.5"/><path d="M47 14v22" stroke="#6a4524" stroke-width="3"/>' +
    '<circle cx="62" cy="26" r="7" fill="#ff8a3d" stroke="#d4631d" stroke-width="2"/><path d="M56 22a7 6 0 0 1 12 0z" fill="#2f6fd0"/>' +
    '<path d="M4 20h14" stroke="#e0a100" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 4"/></svg>';
  const API = { TOPM, pal, draw, crate, courier, ICON, PADCOL, DXY };
  root.CratesArt = API;
  if (typeof module === 'object' && module && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
