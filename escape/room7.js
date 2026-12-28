// からくり工房からの脱出：部屋7「水車小屋」（第2章のはじまり。点数は5部屋の合計には入らない）
// なぞ：水の管をまわしてつなぐ → 水車が動き、蛇口から水が出る ／ 5と3の水差しで ちょうど4 → 引き出し（革のベルト）
//       深いガラスの筒の底に木の歯車。横の穴を栓でふさいで、水を入れると浮いてくる ／ ベルト＋歯車で石うすが回り、粉が板の数字をうかび上がらせる（板は上下が逆）
(function (root) {
  'use strict';
  const ER = root.EscapeRooms, Q = root.EscapeEngine.ch2;
  ER.defs[6] = (K, A, H) => {
    const { spot, circ, tx, wheels } = H, TAU = Math.PI * 2, CODE = [1, 6, 8];
    const PAL = { wall: '#8f7a5c', wall2: '#5f4c34', pattern: 'plank', wains: '#6d4c2f', floor: '#6a4a30', fy: 232 };
    const room = c => A.room(c, PAL), end = c => A.vignette(c, 0.45);
    const water = (c, x, y, w, h, t, a) => { if (h <= 0) return; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = A.lg(c, 0, y, 0, y + h, ['rgba(150,226,246,' + (a || 0.85) + ')', 'rgba(38,120,186,' + (a || 0.85) + ')']); c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= w; i += 4) c.lineTo(x + i, y + 1.5 + Math.sin(i * 0.5 + t / 260) * 1); c.stroke(); c.restore(); };

    // --- items ---
    const icon = f => (c, s) => { c.save(); c.translate(s / 2, s / 2); c.scale(s / 60, s / 60); f(c); c.restore(); };
    const bucketArt = full => c => { c.strokeStyle = '#8b929a'; c.lineWidth = 2.4; c.beginPath(); c.arc(0, -10, 19, Math.PI, 0); c.stroke(); c.beginPath(); c.moveTo(-20, -10); c.lineTo(20, -10); c.lineTo(14, 22); c.lineTo(-14, 22); c.closePath(); c.fillStyle = A.lg(c, -20, 0, 20, 0, ['#8a5a30', '#c08a52', '#7a4c26']); c.fill(); c.lineWidth = 1.6; c.strokeStyle = A.INK; c.stroke(); c.fillStyle = '#a7adb3'; c.fillRect(-18.5, -4, 37, 4); c.fillRect(-16, 12, 32, 4); c.beginPath(); c.ellipse(0, -10, 20, 5.5, 0, 0, TAU); c.fillStyle = full ? '#6cc6ea' : '#3a2412'; c.fill(); c.stroke(); };
    const corkArt = c => { c.beginPath(); c.moveTo(-9, -14); c.lineTo(9, -14); c.lineTo(6.5, 14); c.lineTo(-6.5, 14); c.closePath(); c.fillStyle = A.lg(c, -9, 0, 9, 0, ['#c99a62', '#e6c08a', '#b3824c']); c.fill(); c.lineWidth = 1.6; c.strokeStyle = A.INK; c.stroke(); for (let i = 0; i < 6; i++) A.circle(c, -4 + (i * 5) % 9, -9 + i * 4, 1, '#8a5c30'); };
    const beltArt = c => { c.lineWidth = 8; c.strokeStyle = A.INK; c.beginPath(); c.ellipse(0, 0, 21, 13, -0.4, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#a5623a'; c.stroke(); c.lineWidth = 1; c.strokeStyle = '#e4a878'; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]); };
    const gearArt = c => A.gear(c, 0, 0, 22, 9, 0.2, '#b98a54');
    const items = {
      bucket: { name: tx('おけ', 'Bucket'), desc: tx('水をくめる木のおけ。いまは空っぽ', 'A wooden bucket for water. Empty now'), icon: icon(bucketArt(false)) },
      full: { name: tx('水の入ったおけ', 'Bucket of water'), desc: tx('ふちまで水が入っている', 'Filled to the brim'), icon: icon(bucketArt(true)) },
      cork: { name: tx('コルクの栓', 'Cork'), desc: tx('樽についていた、小さな栓', 'A small stopper from a barrel'), icon: icon(corkArt) },
      belt: { name: tx('革のベルト', 'Leather belt'), desc: tx('輪になった革のベルト。車と車をつなぐもの', 'A loop of leather that joins one wheel to another'), icon: icon(beltArt) },
      wgear: { name: tx('木の歯車', 'Wooden gear'), desc: tx('水に浮くほど軽い歯車', 'A gear light enough to float'), icon: icon(gearArt) },
    };

    // --- the pipes ---
    const PX = 60, PY = 26, PS = 56;
    const wetNow = S => Q.pipeFlow(S.pipe);
    function pipeCell(c, b, x, y, s, wet, t) {
      A.box(c, x + 1, y + 1, s - 2, s - 2, '#5b4634', { r: 5, lw: 1 }); const m = s / 2, w = s * 0.27;
      c.save(); c.translate(x + m, y + m); const arm = (col, ww) => { c.fillStyle = col; for (let k = 0; k < 4; k++) if (b & (1 << k)) { c.save(); c.rotate(k * Math.PI / 2); c.fillRect(-ww / 2, -m + 1, ww, m); c.restore(); } c.beginPath(); c.arc(0, 0, ww * 0.58, 0, TAU); c.fill(); };
      arm('#2c1a0c', w + 4); arm('#b9793f', w); arm(wet ? '#59c3ee' : '#4a3422', w * 0.62); if (wet) { c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) if (b & (1 << k)) { c.save(); c.rotate(k * Math.PI / 2); const q = ((t / 700 + k * 0.3) % 1); c.fillRect(-1, -m * q, 2, 5); c.restore(); } }
      for (let k = 0; k < 4; k++) if (b & (1 << k)) { c.save(); c.rotate(k * Math.PI / 2); c.fillStyle = '#e0a868'; c.strokeStyle = '#2c1a0c'; c.lineWidth = 1; c.fillRect(-w / 2 - 2.5, -m + 2, w + 5, 5); c.strokeRect(-w / 2 - 2.5, -m + 2, w + 5, 5); c.restore(); }
      c.restore();
    }
    function pipes(c, S, t, x, y, s) {
      const f = wetNow(S); A.wood(c, x - 8, y - 8, Q.PW * s + 16, Q.PH * s + 16, '#3f2c1c', { r: 5 });
      S.pipe.forEach((b, i) => pipeCell(c, b, x + (i % Q.PW) * s, y + Math.floor(i / Q.PW) * s, s, f.wet[i], t));
      const my = y + s / 2, oy = y + (Q.PH - 0.5) * s, w = s * 0.27; c.fillStyle = '#b9793f'; c.fillRect(x - s * 0.72, my - w / 2, s * 0.6, w); c.fillStyle = '#59c3ee'; c.fillRect(x - s * 0.72, my - w * 0.3, s * 0.6, w * 0.6);
      c.fillStyle = '#b9793f'; c.fillRect(x + Q.PW * s + s * 0.12, oy - w / 2, s * 0.6, w); c.fillStyle = f.ok ? '#59c3ee' : '#4a3422'; c.fillRect(x + Q.PW * s + s * 0.12, oy - w * 0.3, s * 0.6, w * 0.6);
    }
    function wheel(c, x, y, r, S, t) {
      const a = S.water ? t / 1400 : 0.3; c.save(); c.translate(x, y); c.rotate(a);
      for (let i = 0; i < 10; i++) { c.save(); c.rotate(i * TAU / 10); c.fillStyle = '#6b4526'; c.fillRect(-2, 0, 4, r); c.fillStyle = '#8f6236'; c.fillRect(-8, r - 8, 16, 10); c.strokeStyle = A.INK; c.lineWidth = 1; c.strokeRect(-8, r - 8, 16, 10); c.restore(); }
      for (const q of [r * 0.94, r * 0.62]) { c.beginPath(); c.arc(0, 0, q, 0, TAU); c.lineWidth = 4.5; c.strokeStyle = A.INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#9c6c3c'; c.stroke(); } A.circle(c, 0, 0, 6, '#c8962e', A.INK, 1.4); c.restore();
    }

    // --- jugs ---
    const JX = [92, 206], jugH = [130, 82];
    function jugs(c, S, t) {
      A.zoomBg(c, '#7d6a4e', { table: 226, tableCol: '#7a4f2c' });
      // the tap
      c.fillStyle = '#b9793f'; c.fillRect(0, 26, 150, 12); c.strokeStyle = A.INK; c.lineWidth = 1.4; c.strokeRect(-2, 26, 152, 12); A.brass(c, 142, 22, 16, 34, 4); A.circle(c, 150, 18, 8, '#c8402a', A.INK, 1.4);
      S.jug.forEach((v, k) => {
        const x = JX[k], h = jugH[k], y = 226 - h, w = 74, u = (h - 12) / Q.JUG[k];
        water(c, x + 3, 226 - 4 - v * u, w - 6, v * u, t);
        A.rr(c, x, y, w, h - 2, 9); c.fillStyle = 'rgba(220,240,246,.16)'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#e9f6fa'; c.stroke(); c.lineWidth = 1; c.strokeStyle = A.INK; c.stroke();
        c.beginPath(); c.arc(x + w + 3, y + h * 0.45, 15, -1.3, 1.3); c.lineWidth = 6; c.strokeStyle = '#d5e9ef'; c.stroke(); c.strokeStyle = 'rgba(58,38,24,.7)'; c.lineWidth = 1.2; for (let i = 1; i <= Q.JUG[k]; i++) { c.beginPath(); c.moveTo(x + 4, 222 - i * u); c.lineTo(x + (i === Q.JUG[k] ? 26 : 16), 222 - i * u); c.stroke(); }
        A.text(c, String(Q.JUG[k]), x + w / 2, y + 16, { size: 17, color: '#fff', stroke: A.INK, lw: 4 });
      });
      // the plate and its drawer
      A.wood(c, 306, 178, 84, 100, '#80532c', { r: 5 }); A.box(c, 312, 168, 72, 12, '#a7adb3', { r: 3 }); A.text(c, '4', 348, 200, { size: 24, color: '#ffe2a0', stroke: A.INK, lw: 4 });
      const op = S.drawer ? 10 : 0; A.wood(c, 316, 222 + op, 64, 40, '#a06a38', { r: 3 }); A.circle(c, 348, 242 + op, 5, '#e6b84e', A.INK, 1.2); if (S.drawer && !S.got.belt) { c.save(); c.translate(348, 226); beltArt(c); c.restore(); }
      const b = (x, y, lab) => { A.rr(c, x - 27, y - 14, 54, 28, 9); c.fillStyle = A.lg(c, 0, y - 14, 0, y + 14, ['#f6ead2', '#cdb894']); c.fill(); c.lineWidth = 1.4; c.strokeStyle = A.INK; c.stroke(); A.text(c, K.T(lab), x, y, { size: 12, color: A.INK }); };
      b(100, 250, FILL); b(160, 250, DUMP); b(220, 250, FILL); b(280, 250, DUMP); A.arrow(c, 187, 122, 'R', 30); A.arrow(c, 187, 160, 'L', 30); b(348, 146, PUT); A.zoomEnd(c);
    }
    const FILL = tx('くむ', 'Fill'), DUMP = tx('すてる', 'Empty'), PUT = tx('のせる', 'Weigh');
    const jug = (S, m) => { if (!S.water && (m === 'fA' || m === 'fB')) { K.say(tx('蛇口をひねっても、水が出ない', 'You turn the tap, but no water comes')); K.bad(); return; } S.jug = Q.jugMove(S.jug, m); K.sfx('drop'); K.anim(400); };
    function weigh(S) {
      if (S.drawer) { K.say(tx('引き出しはもう開いている', 'The drawer is already open')); return; }
      if (S.jug[0] === Q.JUG_WANT) { S.drawer = 1; K.ok(); K.say(tx('ちょうど4！ 引き出しがすべり出た', 'Exactly 4! The drawer slides out')); } else { K.bad(); K.say(tx('大きい水差しをのせた。皿はぴくりともしない（いま {n}）', 'You set the big jug on the plate. Nothing moves (it holds {n})'), { n: S.jug[0] }); }
    }

    // --- the tall tube ---
    function tube(c, S, t, x, y, w, h) {
      const k = Math.min(1, Math.max(0, S.filled ? (K.time() - (K.tr.fill || -1e9)) / 1600 : 0)), lv = S.filled ? (h - 24) * (K.reduced() ? 1 : k) : 0;
      A.wood(c, x - 14, y + h - 8, w + 28, 18, '#6a4526', { r: 3 }); water(c, x + 3, y + h - 10 - lv, w - 6, lv, t);
      if (!S.got.wgear) { c.save(); c.translate(x + w / 2, y + h - 10 - Math.max(w * 0.3, lv - w * 0.1)); c.scale(w / 60, w / 60); gearArt(c); c.restore(); }
      A.rr(c, x, y, w, h, 8); c.fillStyle = 'rgba(215,240,248,.14)'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#dff2f7'; c.stroke(); c.lineWidth = 1; c.strokeStyle = A.INK; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + w * 0.14, y + 10, w * 0.08, h - 30);
      const hy = y + h * 0.66; if (S.plug) { c.save(); c.translate(x + w, hy); c.rotate(Math.PI / 2); c.scale(w / 90, w / 90); corkArt(c); c.restore(); } else { A.circle(c, x + w - 1, hy, w * 0.09, '#1d120a', '#dff2f7', 1.6); }
    }

    // --- the mill ---
    function mill(c, S, t, x, y, k) {
      c.save(); c.translate(x, y); c.scale(k, k); const run = S.milled, a = run ? t / 700 : 0;
      A.shadow(c, 0, 76, 84, 10, 0.4); A.wood(c, -78, 40, 156, 36, '#6a4526', { r: 5 }); c.beginPath(); c.ellipse(0, 40, 72, 18, 0, 0, TAU); c.fillStyle = '#8d8a84'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = A.INK; c.stroke();
      c.fillStyle = A.lg(c, -60, 0, 60, 0, ['#8b8781', '#c6c2ba', '#77736d']); c.beginPath(); c.moveTo(-60, 6); c.lineTo(-60, 34); c.ellipse(0, 34, 60, 15, 0, Math.PI, 0, true); c.lineTo(60, 6); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 6, 60, 15, 0, 0, TAU); c.fillStyle = '#b9b5ad'; c.fill(); c.stroke();
      for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8; c.beginPath(); c.moveTo(Math.cos(q) * 16, 6 + Math.sin(q) * 4); c.lineTo(Math.cos(q) * 55, 6 + Math.sin(q) * 13.6); c.lineWidth = 1.6; c.strokeStyle = 'rgba(58,38,24,.55)'; c.stroke(); }
      A.wood(c, -5, -52, 10, 58, '#7a5230', { r: 2 }); c.restore();
    }
    function gearing(c, S, t) { // the close-up behind the mill: two wheels and two empty places
      A.zoomBg(c, '#5a4632'); A.wood(c, 30, 26, 340, 236, '#6b4a2e', { r: 6 }); const a = S.water ? t / 900 : 0.2;
      const belt = S.belt; if (belt) { c.lineWidth = 7; c.strokeStyle = A.INK; c.beginPath(); c.moveTo(104, 74); c.lineTo(250, 66); c.moveTo(104, 186); c.lineTo(250, 146); c.stroke(); c.lineWidth = 4.4; c.strokeStyle = '#a5623a'; c.stroke(); }
      A.gear(c, 104, 130, 54, 14, a, '#a5743c'); A.circle(c, 104, 130, 15, '#6b4526', A.INK, 1.4); A.circle(c, 250, 106, 39, A.rg(c, 240, 96, 4, 40, ['#d9b07a', '#8a5a30']), A.INK, 1.6); for (let i = 0; i < 5; i++) { const q = (belt ? a * 1.4 : 0) + i * TAU / 5; A.circle(c, 250 + Math.cos(q) * 24, 106 + Math.sin(q) * 24, 5, '#4a2c14'); }
      A.circle(c, 250, 106, 7, '#e6b84e', A.INK, 1.2);
      if (S.gear7) A.gear(c, 306, 152, 32, 9, belt ? -a * 1.6 : 0.2, '#b98a54'); else { A.circle(c, 306, 152, 9, '#e6b84e', A.INK, 1.4); c.setLineDash([5, 5]); c.beginPath(); c.arc(306, 152, 30, 0, TAU); c.strokeStyle = 'rgba(255,232,190,.55)'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]); }
      A.gear(c, 306, 218, 30, 9, S.gear7 && belt ? a * 1.6 : 0.5, '#8d8a84');
      if (!belt) { c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,232,190,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(104, 74); c.lineTo(250, 66); c.moveTo(104, 186); c.lineTo(250, 146); c.stroke(); c.setLineDash([]); }
      A.zoomEnd(c);
    }
    function board(c, S, x, y, w, h) { // the carved board under the spout. It hangs upside down: the little arrow at its foot says which way is up
      A.wood(c, x, y, w, h, '#5a3a20', { r: 4 }); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(Math.PI);
      if (S.milled) { c.fillStyle = 'rgba(250,244,228,.92)'; A.rr(c, -w * 0.43, -h * 0.36, w * 0.86, h * 0.72, 6); c.fill(); A.text(c, CODE.join(' '), 0, 2, { size: h * 0.6, color: '#4a2c14' }); } else { c.strokeStyle = 'rgba(20,8,2,.35)'; c.lineWidth = 1; A.rr(c, -w * 0.43, -h * 0.36, w * 0.86, h * 0.72, 6); c.stroke(); }
      A.sym(c, 'tri', w * 0.46, -h * 0.38, h * 0.14, '#e0604a', { lw: 1 }); c.restore();
    }
    const tryMill = S => { if (S.belt && S.gear7 && !S.milled) { if (S.water) { S.milled = 1; K.tr.mill = K.time(); K.ok(); K.anim(3500); K.noise(1.2, { vol: 0.04 }); K.say(tx('石うすが回りだした！ 粉がさらさらと板の上に積もっていく', 'The millstone turns! Flour sifts down over the board')); } else K.say(tx('部品はそろった。あとは水車が回れば……', 'Everything is in place. If only the water wheel would turn…')); } };

    const views = {
      w0: {
        draw(c, S, t) {
          room(c); A.nightWindow(c, 22, 40, 112, 96, { frame: '#6b4a2e', moon: false }); c.save(); A.rr(c, 22, 40, 112, 96, 2); c.clip(); wheel(c, 78, 118, 62, S, t); if (S.water) { water(c, 22, 122, 112, 16, t); c.fillStyle = 'rgba(190,236,250,.7)'; for (let i = 0; i < 9; i++) c.fillRect(120 - (i % 3) * 5, 42 + ((t / 8 + i * 13) % 82), 2.4, 9); } c.restore();
          A.door(c, 166, 52, 88, 180, '#7a5a3c', { open: S.open }); if (!S.open) { A.box(c, 176, 120, 68, 32, '#8d9298', { r: 5 }); for (let i = 0; i < 3; i++) { A.rr(c, 183 + i * 19, 126, 16, 20, 3); c.fillStyle = '#f4f0e6'; c.fill(); A.text(c, String(S.lock[i]), 191 + i * 19, 137, { size: 13 }); } }
          for (const [x, y] of [[296, 160], [344, 164]]) { A.wood(c, x - 24, y, 48, 72, '#8a5a30', { r: 9 }); c.fillStyle = '#4f555b'; c.fillRect(x - 25, y + 12, 50, 5); c.fillRect(x - 25, y + 54, 50, 5); } A.shadow(c, 320, 234, 60, 8, 0.4); if (!S.got.cork) { c.save(); c.translate(296, 206); c.scale(0.5, 0.5); c.rotate(Math.PI / 2); corkArt(c); c.restore(); }
          A.cat(c, 344, 158, 50, t, '#e8a95a'); A.sconce(c, 290, 70, t); end(c);
        },
        spots: S => [spot('win', 16, 34, 124, 108, { tap: () => K.say(S.water ? tx('水車がごとんごとんと回っている', 'The water wheel goes round and round') : tx('窓の外の水車は止まっている。水が来ていないようだ', 'The water wheel outside stands still. No water reaches it')) }),
          spot('door', 160, 46, 100, 188, { go: 'lock7' }), spot('barrel', 270, 160, 50, 76, { tap: () => { if (!S.got.cork) K.give('cork'); else K.say(tx('樽は空っぽ。栓を抜いてもこぼれない', 'The barrel is empty; nothing spills')); } }), spot('cat', 322, 122, 54, 40, { tap: () => { K.tone(760, 0.16, { type: 'triangle', vol: 0.06, slide: 520 }); K.say(tx('こむぎは樽の上がお気に入り', 'Komugi likes it on top of the barrel')); } })],
      },
      w1: { draw(c, S, t) { room(c); A.frame(c, 70, 30, 260, 190, '#5a3a22', '#2c1f14'); pipes(c, S, t, 104, 44, 38); end(c); }, spots: () => [spot('pipes', 66, 26, 268, 200, { go: 'pipes7' })] },
      w2: {
        draw(c, S, t) {
          room(c); A.wood(c, 24, 150, 200, 12, '#8a5a30'); A.wood(c, 34, 162, 12, 70, '#6a4526'); A.wood(c, 202, 162, 12, 70, '#6a4526'); c.fillStyle = '#b9793f'; c.fillRect(0, 78, 78, 9); A.brass(c, 72, 74, 11, 24, 3); A.circle(c, 78, 70, 6, '#c8402a', A.INK, 1.2); if (S.water) { c.fillStyle = 'rgba(160,226,246,.85)'; c.fillRect(76, 98, 4, 52); }
          for (const [i, x, h] of [[0, 92, 50], [1, 146, 34]]) { water(c, x + 1, 150 - S.jug[i] * h / Q.JUG[i], 28, S.jug[i] * h / Q.JUG[i], t); A.rr(c, x, 150 - h, 30, h, 5); c.fillStyle = 'rgba(220,240,246,.2)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#e9f6fa'; c.stroke(); }
          tube(c, S, t, 290, 34, 52, 194); end(c);
        },
        spots: S => [spot('sink', 20, 60, 208, 172, { go: 'jugs7', use: it => { if (it !== 'bucket') return false; if (!S.water) { K.say(tx('蛇口をひねっても、水が出ない', 'You turn the tap, but no water comes')); return true; } K.take('bucket'); K.give('full'); return true; } }), spot('tube', 278, 28, 78, 206, { go: 'tube7' })],
      },
      w3: {
        draw(c, S, t) { room(c); A.nightWindow(c, 300, 44, 64, 60, { frame: '#6b4a2e' }); mill(c, S, t, 150, 150, 1); c.beginPath(); c.moveTo(96, 36); c.lineTo(204, 36); c.lineTo(166, 92); c.lineTo(134, 92); c.closePath(); c.fillStyle = A.lg(c, 96, 0, 204, 0, ['#7a4f2c', '#b98250', '#6a4224']); c.fill(); c.lineWidth = 1.6; c.strokeStyle = A.INK; c.stroke(); board(c, S, 246, 190, 74, 36); if (!S.got.bucket) { c.save(); c.translate(360, 212); bucketArt(false)(c); c.restore(); } A.box(c, 60, 176, 40, 40, '#4a3422', { r: 4 }); A.gear(c, 80, 196, 15, 8, S.milled ? t / 500 : 0, '#a5743c'); end(c); },
        spots: S => [spot('mill', 100, 30, 130, 196, { say: tx('大きな石うす。横の箱の中に、動かすしかけがあるらしい', 'A great millstone. The works seem to be in the box beside it') }), spot('works', 52, 166, 56, 60, { go: 'works7' }), spot('board', 240, 184, 86, 48, { go: 'board7' }), ...(S.got.bucket ? [] : [spot('bucket', 334, 176, 54, 62, { tap: () => K.give('bucket') })])],
      },
      pipes7: { back: 'w1', draw(c, S, t) { A.zoomBg(c, '#4d3a28'); pipes(c, S, t, PX, PY, PS); A.zoomEnd(c); }, spots: S => S.pipe.map((b, i) => spot('p' + i, PX + (i % Q.PW) * PS, PY + Math.floor(i / Q.PW) * PS, PS, PS, { tap: () => { if (S.water) { K.say(tx('水が勢いよく流れている。もうさわらないでおこう', 'The water is running. Better leave it alone')); return; } S.pipe[i] = Q.turnP(S.pipe[i]); K.sfx('move'); if (wetNow(S).ok) { S.water = 1; K.ok(); K.anim(2500); K.noise(1, { vol: 0.05 }); K.say(tx('水が通った！ 外で水車が回りだす音がする', 'The water is through! Outside, the wheel begins to turn')); tryMill(S); } } })) },
      jugs7: { back: 'w2', draw: jugs, spots: S => [circ('jfA', 100, 250, 23, { tap: () => jug(S, 'fA') }), circ('jeA', 160, 250, 23, { tap: () => jug(S, 'eA') }), circ('jfB', 220, 250, 23, { tap: () => jug(S, 'fB') }), circ('jeB', 280, 250, 23, { tap: () => jug(S, 'eB') }), circ('jAB', 187, 118, 21, { tap: () => jug(S, 'AB') }), circ('jBA', 187, 164, 21, { tap: () => jug(S, 'BA') }), circ('weigh', 348, 146, 25, { tap: () => weigh(S) }), ...(S.drawer && !S.got.belt ? [spot('belt', 316, 208, 64, 66, { tap: () => K.give('belt') })] : [])] },
      tube7: {
        back: 'w2', draw(c, S, t) { A.zoomBg(c, '#7d6a4e', { table: 262, tableCol: '#7a4f2c' }); tube(c, S, t, 150, 16, 100, 246); A.zoomEnd(c); },
        spots: S => [spot('mouth', 140, 0, 120, 150, { tap: () => { if (S.filled && !S.got.wgear) K.give('wgear'); else K.say(S.got.wgear ? tx('筒の中は、もう水だけ', 'Only water in the tube now') : tx('底に木の歯車がある。手を入れても、とどかない', 'A wooden gear lies at the bottom, far beyond your reach')); }, use: it => { if (it !== 'full') return false; if (!S.plug) { K.take('full'); K.give('bucket'); K.sfx('drop'); K.say(tx('水は横の穴から、ぜんぶこぼれてしまった', 'All the water runs out through the hole in the side')); return true; } K.take('full'); S.filled = 1; K.tr.fill = K.time(); K.anim(1800); K.ok(); K.say(tx('水といっしょに、歯車がゆっくり浮いてきた！', 'The gear floats slowly up with the water!')); return true; } }),
          circ('hole', 250, 178, 26, { say: tx('筒の横に、小さな穴が開いている', 'There is a small hole in the side of the tube'), use: it => { if (it !== 'cork') return false; K.take('cork'); S.plug = 1; K.ok(); K.say(tx('穴に栓がぴったりはまった', 'The cork fits the hole perfectly')); return true; } })],
      },
      works7: { back: 'w3', draw: gearing, spots: S => [spot('beltAt', 60, 50, 200, 150, { say: tx('大きな車と、少し離れた車。あいだをつなぐものがない', 'A big wheel, and another a little way off. Nothing joins them'), use: it => { if (it !== 'belt') return false; K.take('belt'); S.belt = 1; K.ok(); K.say(tx('ベルトをかけた', 'The belt is on')); tryMill(S); return true; } }), circ('gearAt', 306, 152, 34, { say: tx('じくだけが残っている。歯車がひとつ足りない', 'Only the axle is left. One gear is missing'), use: it => { if (it !== 'wgear') return false; K.take('wgear'); S.gear7 = 1; K.ok(); K.say(tx('歯車がかみ合った', 'The gear meshes')); tryMill(S); return true; } })] },
      board7: { back: 'w3', draw(c, S) { A.zoomBg(c, '#6a5338'); board(c, S, 60, 66, 280, 150); A.zoomEnd(c); }, spots: S => [spot('boardAll', 60, 66, 280, 150, { tap: () => K.say(S.milled ? tx('粉をかぶって、ほられた数字がうかび上がった。すみに小さな三角の印がある', 'Dusted with flour, the carved numbers stand out. There is a little triangle in the corner') : tx('板に何かがほってある。浅くて読めない', 'Something is carved on the board, too shallow to read')) })] },
      lock7: {
        back: 'w0', draw(c, S) { A.zoomBg(c, '#5f4630'); A.box(c, 90, 54, 220, 176, '#8d9298', { r: 12 }); wheels(K, S, 'lock', 144, 142, CODE, () => 0).draw(c); A.sym(c, 'tri', 200, 68, 14, '#e0604a', { lw: 1 }); A.zoomEnd(c); },
        spots: S => (S.open ? [spot('out', 60, 30, 280, 230, { tap: () => K.exit() })] : wheels(K, S, 'lock', 144, 142, CODE, () => { S.open = 1; K.ok(); K.say(tx('錠が外れた！ 扉をくぐろう', 'The lock springs open! Step through the door')); }).spots()),
      },
    };
    const taps = Q.pipeTaps(Q.PIPE_START), path = Q.pipeFlow(Q.PIPE_SOLVED).wet;
    // the fewest taps that get the water through, in reading order (stops when it runs)
    const pipeRoute = (() => { const g = Q.PIPE_START.slice(), r = []; for (let i = 0; i < g.length; i++) if (path[i]) for (let k = 0; k < taps[i]; k++) { if (Q.pipeFlow(g).ok) return r; g[i] = Q.turnP(g[i]); r.push('s:p' + i); } return r; })();
    const JN = { fA: 'fA', fB: 'fB', eA: 'eA', eB: 'eB', AB: 'AB', BA: 'BA' };
    return {
      id: 'r7', name: tx('水車小屋', 'The Water Mill'), par: 10 * 60000, bonus: true, ch: 2,
      intro: tx('春になって、親方から新しい手紙が届いた。「川ぞいの古いからくりたちが、止まってしまった。おまえの手で起こしてやってくれ。まずは水車小屋からだ」。中に入ると、うしろで扉がかちりと閉まった。', 'In spring a new letter came from the Master. “The old machines along the river have stopped. Wake them with your own hands. Begin at the water mill.” You step inside, and the door clicks shut behind you.'),
      outro: tx('水車が歌うように回りだした。川下から、にぎやかな笛の音が聞こえる。粉まみれのこむぎが、先に走っていった。', 'The wheel turns as if it were singing. From down the river comes the sound of a pipe. Komugi, white with flour, runs on ahead.'),
      init: () => ({ got: {}, pipe: Q.PIPE_START.slice(), water: 0, jug: [0, 0], drawer: 0, plug: 0, filled: 0, belt: 0, gear7: 0, milled: 0, lock: [0, 0, 0], open: 0 }),
      items, views, combos: [],
      puzzles: [
        { id: 'pipe', name: tx('水の管', 'The pipes'), done: S => !!S.water, hints: [tx('窓の外の水車は、水が来ないので止まっている。水は管を通ってくる', 'The wheel outside stands still for want of water. Water comes through the pipes'), tx('管をタップすると回る。左上から入った水が、右下から出るようにつなぐ', 'Tap a pipe to turn it. Join them so water from the top left leaves at the bottom right'), tx('左上から：下へ曲がって2つ下り、右へ、上へもどって右へ、また下って右下へ。水色の所まで水が来ている', 'From the top left: turn down for two, right, back up, right again, then down to the bottom right. Blue shows how far the water has come')] },
        { id: 'jug', name: tx('2つの水差し', 'Two jugs'), avail: S => !!S.water, done: S => !!S.drawer, hints: [tx('皿には「4」とある。大きい水差しに、ちょうど4', 'The plate says 4: exactly 4 in the big jug'), tx('大きい方（5）から小さい方（3）へ移すと、2が残る。その2を使えないかな', 'Pour the 5 into the 3 and 2 are left. Can you use those 2?'), tx('大をくむ → 大から小へ → 小をすてる → 大から小へ → 大をくむ → 大から小へ。大に4が残る', 'Fill the big → big to small → empty the small → big to small → fill the big → big to small. 4 are left')] },
        { id: 'tube', name: tx('深いガラスの筒', 'The deep glass tube'), done: S => !!(S.got.wgear), hints: [tx('底の歯車は木でできている。木は水に……', 'The gear at the bottom is wooden. And wood, in water…'), tx('おけに水をくんで筒へ。でも横の穴をふさがないと、こぼれてしまう', 'Carry water in the bucket. But stop up the hole first, or it all runs out'), tx('樽の栓を穴に差す → おけを流しで使って水をくむ → 筒の口に使う', 'Put the barrel cork in the hole → use the bucket at the sink → use it on the mouth of the tube')] },
        { id: 'mill', name: tx('石うす', 'The millstone'), avail: S => !!(S.got.belt || S.got.wgear), done: S => !!S.milled, hints: [tx('石うすの横の箱に、動かすしかけがある', 'The works are in the box beside the millstone'), tx('ベルトは離れた車どうしを、歯車はとなりの歯車どうしをつなぐ', 'A belt joins wheels that stand apart; a gear joins its neighbours'), tx('ベルトを大きな車に、木の歯車を右のじくに使う', 'Use the belt on the big wheel and the wooden gear on the axle at the right')] },
        { id: 'door', name: tx('扉の3けた', 'The three digits'), avail: S => !!S.milled, done: S => !!S.open, hints: [tx('粉をかぶった板に、数字がうかんでいる', 'Numbers stand out on the floury board'), tx('錠の上の三角は上を向いている。板の三角は？', 'The triangle over the lock points up. And the one on the board?'), tx('板はさかさま。ひっくり返して読むと 168', 'The board is upside down. Turned round it reads 168')] },
        { id: 'exit7', name: tx('水車小屋の扉', 'The mill door'), avail: S => !!S.open, done: () => false, hints: [tx('錠はもう外れている', 'The lock is already open'), tx('扉の方へ行こう', 'Go to the door'), tx('開いた扉をタップ', 'Tap the open door')] },
      ],
      route: ['s:barrel', 'w:1', 's:pipes', ...pipeRoute, 'B', 'w:2', 's:sink', ...Q.jugSolve().map(m => 's:j' + JN[m]), 's:weigh', 's:belt', 'B', 'w:3', 's:bucket', 'w:2', 's:tube', 'i:cork', 's:hole', 'B', 'i:bucket', 's:sink', 's:tube', 'i:full', 's:mouth', 's:mouth', 'B',
        'w:3', 's:works', 'i:belt', 's:beltAt', 'i:wgear', 's:gearAt', 'B', 's:board', 'B', 'w:0', 's:door', ...H.dialRoute('lock', CODE), 's:out'],
    };
  };
})(window);
