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

  function zoneXY(W, H) { const zs = Math.min(W, H * 0.72) * 0.19; return { zx: W / 2, zy: H * 0.6, zs }; }

  // ---------------------------------------------------------------- 顔つき（選手の id からきまる：はだ・かみ・体つき・ひげ）
  const SKINS = ['#f6d3b3', '#f1c9a0', '#e0ac7e', '#c98e5f', '#a8714a'], HAIRS = ['#1d1713', '#3b2a1c', '#6b4226', '#2a2a2e', '#8a5a2b'];
  function hashStr(t) { let h = 2166136261 >>> 0; t = String(t || ''); for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function look(id) { const h = hashStr(id); return { skin: SKINS[h % 5], hair: HAIRS[(h >> 4) % 5], w: 0.9 + ((h >> 8) % 5) * 0.05, tall: 0.94 + ((h >> 12) % 4) * 0.04, beard: ((h >> 16) % 7) === 0, num: 1 + ((h >> 20) % 99) }; }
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
    ctx.fillStyle = col2; ctx.fillRect(-7, -26, 5.6, 26); ctx.fillRect(1.4, -26, 5.6, 26); // あし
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

  // ---------------------------------------------------------------- ホームベースうしろからの景色
  function drawPlate(ctx, S, v, W, H) {
    const { zx, zy, zs } = zoneXY(W, H);
    // そら・スタンド
    const TH = themeOf(S), g = ctx.createLinearGradient(0, 0, 0, H * 0.4); g.addColorStop(0, TH.sky[0]); g.addColorStop(1, TH.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.4);
    if (TH.night) { for (const lx of [0.12, 0.88]) { const x0 = W * lx; ctx.fillStyle = '#2a2f45'; ctx.fillRect(x0 - 3, H * 0.02, 6, H * 0.3); ctx.fillStyle = '#fffbe0'; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(x0 - 9 + j * 18, H * 0.03 + i * 10, 4, 0, 7); ctx.fill(); } } }
    const tm = S.teams[1 - S.half];
    // 観客
    ctx.fillStyle = '#1a2038'; ctx.fillRect(0, H * 0.1, W, H * 0.22);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 60; i++) { const px = (i + (r % 2) * 0.5) * W / 58, py = H * 0.12 + r * H * 0.05; ctx.fillStyle = TH.crowd[(i * 7 + r * 3) % TH.crowd.length]; ctx.globalAlpha = 0.45; ctx.fillRect(px, py + ((i * 13 + (v.t | 0) * (i % 7 === 0 ? 1 : 0)) % 3 === 0 ? -1 : 0), W / 90, H * 0.02); }
    ctx.globalAlpha = 1;
    // 外野フェンスと芝
    ctx.fillStyle = tm.col2 || '#123'; ctx.fillRect(0, H * 0.32, W, H * 0.045);
    ctx.fillStyle = tm.col; ctx.fillRect(0, H * 0.32, W, H * 0.008);
    const gg = ctx.createLinearGradient(0, H * 0.365, 0, H); gg.addColorStop(0, TH.grass[0]); gg.addColorStop(1, TH.grass[1]); ctx.fillStyle = gg; ctx.fillRect(0, H * 0.365, W, H * 0.635);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.05)'; ctx.fillRect(0, H * 0.365 + i * H * 0.07, W, H * 0.07); }
    // ほりこ：土のエリア
    ctx.fillStyle = '#b98a58'; ctx.beginPath(); ctx.ellipse(zx, H * 0.84, W * 0.55, H * 0.26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c99d6a'; ctx.beginPath(); ctx.ellipse(zx, H * 0.38 + H * 0.09, W * 0.1, H * 0.035, 0, 0, 7); ctx.fill();
    // ピッチャー
    const p = E.curPitcher(S), fld = S.teams[1 - S.half], bt = S.teams[S.half];
    const wind = v.wind || 0;
    person(ctx, zx, H * 0.455, Math.min(W, H) / 540 * 0.9, { id: p.id, col: fld.col, col2: fld.col2, cap: fld.col2, arm: 'throw', t: wind * 3.2, flip: p.hand === 'L' });
    // バッター
    const b = E.curBatter(S), bl = (b.hand === 'L' || (b.hand === 'S' && p.hand === 'R'));
    const bx = zx + (bl ? 1 : -1) * zs * 1.9, sw = v.swingT != null ? v.swingT : -1;
    person(ctx, bx, H * 0.93, Math.min(W, H) / 540 * 1.9, { id: b.id, num: 1, col: bt.col, col2: bt.col2, cap: bt.col2, arm: 'bat', swing: sw < 0 ? -0.5 : -0.5 + sw * 3.2, flip: bl });
    // キャッチャー・審判
    person(ctx, zx, H * 0.985, Math.min(W, H) / 540 * 2.3, { id: 'ump' + (S.teams[1].idx || 0), col: '#5b6b83', col2: '#2d3548', cap: '#2d3548' });
    // ホームベース
    ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.moveTo(zx - zs * 0.55, H * 0.915); ctx.lineTo(zx + zs * 0.55, H * 0.915); ctx.lineTo(zx + zs * 0.55, H * 0.94); ctx.lineTo(zx, H * 0.965); ctx.lineTo(zx - zs * 0.55, H * 0.94); ctx.closePath(); ctx.fill();
    // ストライクゾーン
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.strokeRect(zx - zs, zy - zs, zs * 2, zs * 2);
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
      const cx = zx + v.cx * zs, cy = zy - v.cy * zs, R = zs * (0.86 + b.con * 0.004) * (v.curScale || 1);
      ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = v.ui === 'flight' && v.swung ? 'rgba(255,255,255,.35)' : '#7ee0ff'; ctx.beginPath(); ctx.arc(cx, cy, R * 0.7, 0, 7); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R * 0.28, 0, 7); ctx.stroke(); ctx.restore();
    }
    // ボール
    const pt = v.pitch || S.pitch;
    if (v.ui === 'flight' && pt) {
      const pos = E.pitchPos(pt, Math.min(pt.f, pt.N)), e = pos.d, P0x = zx + (bl ? -0.0 : 0), P0y = H * 0.4;
      const sx = lerp(P0x, zx + pos.x * zs, e), sy = lerp(P0y, zy - pos.y * zs, e), r = 3 + 12 * Math.pow(e, 1.7) * (zs / 100);
      // 影・尾
      ctx.fillStyle = 'rgba(255,255,255,.12)'; for (let k = 1; k <= 4; k++) { const e2 = Math.max(0, e - k * 0.02), q = E.pitchPos(pt, Math.max(0, (pt.f - k * 1.5))); const tx2 = lerp(P0x, zx + q.x * zs, e2), ty2 = lerp(P0y, zy - q.y * zs, e2); ctx.beginPath(); ctx.arc(tx2, ty2, r * (1 - k * 0.15), 0, 7); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#d33'; ctx.lineWidth = Math.max(1, r * 0.14); ctx.beginPath(); ctx.arc(sx - r * 0.55, sy, r * 0.8, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(sx + r * 0.55, sy, r * 0.8, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    }
    // 結果の球の位置（見のがし・空振りのとき、ゾーンにのこす）
    const lastR = v.last || S.last;
    if (v.ui === 'result' && lastR && lastR.pitch && lastR.pitch.x != null && !(lastR.hit && lastR.k !== 'foul')) {
      const q = lastR.pitch; ctx.fillStyle = lastR.k === 'ball' ? '#9ad1ff' : '#ffd34d'; ctx.beginPath(); ctx.arc(zx + q.x * zs, zy - q.y * zs, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    // タイミングガイド
    if (v.guide && v.humanBat && v.ui === 'flight' && pt) {
      const left = (pt.N - E.C.LAG) - pt.f; // 0 のときに ボタンを押すのがベスト
      if (left >= -3) { const r = Math.max(0, left) / 30; ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = left <= 2 && left >= -2 ? '#7dff9a' : 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(W - zs * 1.15, H * 0.5, zs * 0.18 + zs * 0.5 * r, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(W - zs * 1.15, H * 0.5, zs * 0.18, 0, 7); ctx.stroke(); ctx.restore(); }
    }
  }

  // ---------------------------------------------------------------- 打球をうえから見た景色
  function proj(W, H) { return { kx: W / 262, ky: H * 0.82 / 132, kz: H * 0.82 / 132 * 0.85, ox: W / 2, oy: H * 0.9 }; }
  function sp(P, x, y, z) { return [P.ox + x * P.kx, P.oy - y * P.ky - (z || 0) * P.kz]; }
  function drawField(ctx, S, v, W, H) {
    const P = proj(W, H), tm = S.teams[1 - S.half], bt = S.teams[S.half];
    ctx.fillStyle = '#10361e'; ctx.fillRect(0, 0, W, H);
    // しばふ：ふかい扇形
    ctx.beginPath(); ctx.moveTo(...sp(P, 0, 0));
    for (let a = -45; a <= 45; a += 3) { const r = E.fenceAt(a), q = sp(P, Math.sin(a * Math.PI / 180) * r, Math.cos(a * Math.PI / 180) * r); ctx.lineTo(q[0], q[1]); }
    ctx.closePath(); const g = ctx.createLinearGradient(0, P.oy, 0, 0); g.addColorStop(0, '#2c8d44'); g.addColorStop(1, '#37a152'); ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); for (let i = 0; i < 14; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; const a = sp(P, 0, i * 10 - 2), b = sp(P, 0, i * 10 + 8); ctx.fillRect(0, b[1], W, a[1] - b[1]); } ctx.restore();
    // フェンス
    ctx.strokeStyle = tm.col; ctx.lineWidth = 5; ctx.beginPath(); for (let a = -45; a <= 45; a += 3) { const r = E.fenceAt(a), q = sp(P, Math.sin(a * Math.PI / 180) * r, Math.cos(a * Math.PI / 180) * r); a === -45 ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); } ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...sp(P, 0, 0)); ctx.lineTo(...sp(P, -E.fenceAt(-45) * 0.7071, E.fenceAt(-45) * 0.7071)); ctx.moveTo(...sp(P, 0, 0)); ctx.lineTo(...sp(P, E.fenceAt(45) * 0.7071, E.fenceAt(45) * 0.7071)); ctx.stroke();
    // 内野の土
    ctx.fillStyle = '#b98a58'; ctx.beginPath(); const b0 = sp(P, 0, -4), b1 = sp(P, 28, 21), b2 = sp(P, 0, 47), b3 = sp(P, -28, 21); ctx.moveTo(...b0); ctx.lineTo(...b1); ctx.lineTo(...b2); ctx.lineTo(...b3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2f9a4b'; ctx.beginPath(); ctx.moveTo(...sp(P, 0, 8)); ctx.lineTo(...sp(P, 14, 21)); ctx.lineTo(...sp(P, 0, 34)); ctx.lineTo(...sp(P, -14, 21)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c99d6a'; ctx.beginPath(); ctx.ellipse(...sp(P, 0, 18.4), P.kx * 3.4, P.ky * 3.4, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) { const q = sp(P, BASEP[i][0], BASEP[i][1]); ctx.fillStyle = '#fff'; ctx.fillRect(q[0] - 5, q[1] - 5, 10, 10); }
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
      const q = sp(P, x, y); ctx.fillStyle = tm.col; ctx.beginPath(); ctx.arc(q[0], q[1], 7.5, 0, 7); ctx.fill(); ctx.strokeStyle = tm.col2; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = tm.col2; ctx.font = font(8.5); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(k === 'P' ? '1' : k === 'C' ? '2' : k === '1B' ? '3' : k === '2B' ? '4' : k === '3B' ? '5' : k === 'SS' ? '6' : k === 'LF' ? '7' : k === 'CF' ? '8' : '9', q[0], q[1] + 0.5);
    }
    // ランナー
    const runners = [];
    if (an && last && last.moves && an.t >= nPath * 0.75) {
      const u = cl((an.t - nPath * 0.75) / 62, 0, 1);
      for (const m of last.moves) runners.push(runPos(P, m, u));
    } else if (an && last && last.moves) { // はじまり：打つ前の状態
      for (const m of last.moves) runners.push(runPos(P, m, 0));
    } else for (let j = 0; j < 3; j++) if (S.bases[j]) runners.push(sp(P, BASEP[j + 1][0], BASEP[j + 1][1]).concat([1]));
    for (const r of runners) { if (!r || r[2] === 0) continue; ctx.fillStyle = bt.col; ctx.beginPath(); ctx.arc(r[0], r[1] - 4, 6.5, 0, 7); ctx.fill(); ctx.strokeStyle = bt.col2; ctx.lineWidth = 2; ctx.stroke(); }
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
    const dx = W - 62 * u, dy = 54 * u; ctx.save(); ctx.translate(dx, dy); ctx.rotate(Math.PI / 4);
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
