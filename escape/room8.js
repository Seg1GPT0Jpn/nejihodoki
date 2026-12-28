// からくり工房からの脱出：部屋8「からくり劇場」（第2章）
// なぞ：3枚の穴あき円盤をまわすと、光の点が数字になる（42 → 小箱：きつね） ／ 背景の町の屋根の高さが、そのままオルゴールの曲（→ 王さま）
//       衣装の中の鳥 ／ 台本を読んで3つの人形を正しい場所に置く → 幕が上がり、舞台の鍵
(function (root) {
  'use strict';
  const ER = root.EscapeRooms, Q = root.EscapeEngine.ch2;
  ER.defs[7] = (K, A, H) => {
    const { spot, circ, tx, wheels } = H, TAU = Math.PI * 2, CODE = [4, 2], NOTE = [523, 587, 659, 784, 880];
    const PAL = { wall: '#7c3140', wall2: '#5a1d2c', pattern: 'diamond', wains: '#5b2f22', floor: '#5a3524', fy: 232 };
    const room = c => A.room(c, PAL), end = c => A.vignette(c, 0.5);
    const icon = f => (c, s) => { c.save(); c.translate(s / 2, s / 2 + s * 0.04); c.scale(s / 64, s / 64); f(c); c.restore(); };
    const eyes = (c, y, d) => { for (const k of [-1, 1]) { A.circle(c, k * (d || 5), y, 2.3, A.INK); A.circle(c, k * (d || 5) + 0.8, y - 0.8, 0.8, '#fff'); } };
    const rod = c => { c.fillStyle = '#caa06a'; c.fillRect(-1.5, 20, 3, 10); };
    const king = c => { rod(c); c.beginPath(); c.moveTo(-9, -2); c.lineTo(9, -2); c.lineTo(17, 24); c.lineTo(-17, 24); c.closePath(); c.fillStyle = A.lg(c, 0, -2, 0, 24, ['#d8483e', '#8e2430']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = A.INK; c.stroke(); c.fillStyle = '#fbf3e2'; c.fillRect(-16.5, 19, 33, 5); A.circle(c, 0, -10, 11, '#f6d2ac', A.INK, 1.5); c.beginPath(); c.arc(0, -7, 9, 0.1, Math.PI - 0.1); c.quadraticCurveTo(0, 14, 9, -6); c.fillStyle = '#f4f0e8'; c.fill(); c.stroke(); eyes(c, -12, 4); c.beginPath(); c.moveTo(-10, -18); c.lineTo(-11, -30); c.lineTo(-5, -23); c.lineTo(0, -32); c.lineTo(5, -23); c.lineTo(11, -30); c.lineTo(10, -18); c.closePath(); c.fillStyle = '#ffd54a'; c.fill(); c.stroke(); };
    const fox = c => { rod(c); c.beginPath(); c.ellipse(15, 14, 7, 14, 0.7, 0, TAU); c.fillStyle = '#ec8a3c'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = A.INK; c.stroke(); c.beginPath(); c.ellipse(0, 12, 11, 13, 0, 0, TAU); c.fillStyle = '#ec8a3c'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 15, 6, 9, 0, 0, TAU); c.fillStyle = '#fff3e0'; c.fill(); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 4, -18); c.lineTo(k * 14, -30); c.lineTo(k * 14, -12); c.closePath(); c.fillStyle = '#ec8a3c'; c.fill(); c.stroke(); } c.beginPath(); c.moveTo(-15, -14); c.quadraticCurveTo(0, -24, 15, -14); c.quadraticCurveTo(12, 0, 0, 3); c.quadraticCurveTo(-12, 0, -15, -14); c.fillStyle = '#f09a4c'; c.fill(); c.stroke(); eyes(c, -11, 6); A.circle(c, 0, 0, 2.3, A.INK); };
    const bird = c => { rod(c); c.beginPath(); c.ellipse(0, 4, 15, 18, 0, 0, TAU); c.fillStyle = A.lg(c, 0, -14, 0, 22, ['#6fb6ec', '#3a78bc']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = A.INK; c.stroke(); c.beginPath(); c.ellipse(0, 9, 9, 11, 0, 0, TAU); c.fillStyle = '#fff6e4'; c.fill(); for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 15, 6, 5, 12, k * 0.35, 0, TAU); c.fillStyle = '#3f86cc'; c.fill(); c.stroke(); } eyes(c, -5, 5); c.beginPath(); c.moveTo(-4, 0); c.lineTo(4, 0); c.lineTo(0, 6); c.closePath(); c.fillStyle = '#ffb83a'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-2, -13); c.quadraticCurveTo(-6, -24, 2, -22); c.quadraticCurveTo(0, -17, 2, -13); c.fillStyle = '#6fb6ec'; c.fill(); c.stroke(); };
    const DOLL = { king, fox, bird }, RIGHT = ['bird', 'king', 'fox'];
    const keyArt = c => { A.circle(c, -14, 0, 9, '#e6b84e', A.INK, 1.5); A.circle(c, -14, 0, 3.6, '#5a1d2c'); c.fillStyle = '#e6b84e'; c.fillRect(-5, -2.6, 28, 5.2); c.fillRect(14, 2, 4, 7); c.fillRect(20, 2, 4, 5); c.lineWidth = 1.2; c.strokeStyle = A.INK; c.strokeRect(-5, -2.6, 28, 5.2); };
    const items = {
      king: { name: tx('王さまの人形', 'King puppet'), desc: tx('赤いマントの王さま', 'A king in a red cloak'), icon: icon(king) },
      fox: { name: tx('きつねの人形', 'Fox puppet'), desc: tx('しっぽの大きなきつね', 'A fox with a splendid tail'), icon: icon(fox) },
      bird: { name: tx('鳥の人形', 'Bird puppet'), desc: tx('青い鳥', 'A blue bird'), icon: icon(bird) },
      skey: { name: tx('劇場の鍵', 'Theatre key'), desc: tx('仮面の形のかざりがついた金の鍵', 'A golden key with a mask on its bow'), icon: icon(keyArt) },
    };

    // the painted town: the roofs of eight houses (their heights are the tune)
    function town(c, x, y, w, h, night) {
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = A.lg(c, 0, y, 0, y + h, night ? ['#1c2250', '#4a3f82', '#c9789a'] : ['#2c3468', '#5c4c90', '#d98a9a']); c.fillRect(x, y, w, h);
      const R = A.rnd(8); for (let i = 0; i < 40; i++) A.circle(c, x + R() * w, y + R() * h * 0.5, 0.4 + R() * 0.9, 'rgba(255,248,220,.8)'); A.circle(c, x + w * 0.16, y + h * 0.2, h * 0.09, '#fff3c4'); A.glow(c, x + w * 0.16, y + h * 0.2, h * 0.3, '#fff3c4', 0.3);
      const bw = w / 8, u = h * 0.105, base = y + h * 0.86;
      Q.ROOFS.forEach((v, i) => { const hx = x + i * bw, top = base - u * (v + 1.2); c.fillStyle = ['#e9c79a', '#c98f8a', '#a8b6cf', '#d9b0a0'][i % 4]; c.fillRect(hx + 1.5, top, bw - 3, base - top); c.beginPath(); c.moveTo(hx - 1, top); c.lineTo(hx + bw / 2, top - u * 0.9); c.lineTo(hx + bw + 1, top); c.closePath(); c.fillStyle = ['#a8443e', '#4f6a9a', '#8a4a6a', '#5a8268'][i % 4]; c.fill(); c.strokeStyle = 'rgba(40,20,30,.6)'; c.lineWidth = 1; c.stroke();
        for (let q = 0; q <= v; q++) { c.fillStyle = (q + i) % 3 ? '#ffe08a' : '#5a4a6a'; c.fillRect(hx + bw * 0.34, top + u * (0.25 + q), bw * 0.32, u * 0.45); } });
      c.fillStyle = '#3a2a3e'; c.fillRect(x, base, w, h); c.restore();
    }
    const SPX = [0.24, 0.5, 0.76];
    function stage(c, S, t, x, y, w, h) {
      A.wood(c, x - 12, y - 12, w + 24, h + 24, '#8a5a30', { r: 5 }); town(c, x + w * 0.13, y, w * 0.74, h, S.show); const fy = y + h * 0.86; A.wood(c, x, fy, w, h * 0.14, '#7a4a2a', { r: 0 });
      SPX.forEach((p, i) => { const cx = x + w * p; A.brass(c, cx - w * 0.05, fy + 2, w * 0.1, h * 0.05, 3); if (S.on[i]) { const hop = S.show ? Math.abs(Math.sin(t / 260 + i)) * h * 0.04 : 0; A.shadow(c, cx, fy + 3, w * 0.06, 3, 0.5); c.save(); c.translate(cx, fy - h * 0.15 - hop); c.scale(h / 175, h / 175); DOLL[S.on[i]](c); c.restore(); } });
      const k = 0.13; for (const sd of [0, 1]) { const cw = w * k; for (let i = 0; i < 4; i++) { const q = sd ? x + w - cw + i * cw / 4 : x + i * cw / 4; c.fillStyle = A.lg(c, q, 0, q + cw / 4, 0, ['#7e1424', '#d13a48', '#7e1424']); c.fillRect(q, y, cw / 4 + 0.6, h * 0.87); } }
      for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + w * (i + 0.5) / 9, y, w / 18, 0, Math.PI); c.fillStyle = A.lg(c, 0, y, 0, y + w / 18, ['#8e1a2c', '#d84a54']); c.fill(); c.strokeStyle = '#e6b84e'; c.lineWidth = 1.4; c.stroke(); }
      if (S.show) for (const p of SPX) { c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.moveTo(x + w * p, y); c.lineTo(x + w * p - w * 0.12, fy); c.lineTo(x + w * p + w * 0.12, fy); c.closePath(); c.fillStyle = 'rgba(255,226,150,.13)'; c.fill(); c.restore(); }
    }
    const puppet = (S, i) => ({ use: it => { if (!DOLL[it] || S.show) return false; if (S.on[i]) { const was = S.on[i]; K.take(it); S.on[i] = it; K.give(was); } else { K.take(it); S.on[i] = it; } K.sfx('drop'); check(S); return true; }, tap: () => { if (S.show) { K.say(tx('人形たちが楽しそうにおどっている', 'The puppets dance merrily')); return; } if (S.on[i]) { const was = S.on[i]; S.on[i] = null; K.give(was); } else K.say(tx('人形を立てる穴がある', 'A socket for a puppet')); } });
    function check(S) { if (S.on.every((v, i) => v === RIGHT[i])) { S.show = 1; K.ok(); K.anim(6000); Q.ROOFS.forEach((v, i) => K.tone(NOTE[v], 0.22, { type: 'triangle', vol: 0.07, delay: i * 0.2 })); K.say(tx('音楽が鳴り、人形たちがおどりだした！ 舞台の下で引き出しが開いた', 'Music plays and the puppets dance! A drawer opens under the stage')); } else if (S.on.every(Boolean)) K.say(tx('……何も起こらない。台本の場面とちがうようだ', '…Nothing happens. It is not the scene in the script')); }

    // the lamp, the discs and the screen
    function screen(c, S, x, y, s) {
      A.box(c, x - 6, y - 6, s + 12, s + 12, '#d9d2c4', { r: 4 }); c.fillStyle = '#1b1626'; c.fillRect(x, y, s, s); const u = s / Q.DN;
      for (let j = 0; j < Q.DN; j++) for (let i = 0; i < Q.DN; i++) if (Q.lightAt(S.disc, i, j)) { A.circle(c, x + (i + 0.5) * u, y + (j + 0.5) * u, u * 0.4, A.rg(c, x + (i + 0.5) * u, y + (j + 0.5) * u, 0, u * 0.42, ['#fffbe4', '#ffd76a', 'rgba(255,190,80,.5)'])); if (u > 9) A.glow(c, x + (i + 0.5) * u, y + (j + 0.5) * u, u * 0.9, '#ffcf6a', 0.25); }
    }
    const DCOL = ['#c8743c', '#5c8cba', '#7fa35a'];
    function disc(c, S, k, x, y, r) {
      const a = K.tr['d' + k] ? Math.max(0, 1 - (K.time() - K.tr['d' + k]) / 260) : 0; c.save(); c.translate(x, y); c.rotate(S.disc[k] * Math.PI / 2 - a * Math.PI / 2); A.gear(c, 0, 0, r * 1.12, 20, 0, DCOL[k]); A.circle(c, 0, 0, r * 0.98, A.shade(DCOL[k], 0.1), A.INK, 1.3);
      const u = r * 1.3 / Q.DN; for (let j = 0; j < Q.DN; j++) for (let i = 0; i < Q.DN; i++) if (Q.DISCS[k][j * Q.DN + i]) A.circle(c, (i - 3) * u, (j - 3) * u, u * 0.33, '#241a14'); A.sym(c, 'tri', 0, -r * 0.84, r * 0.17, '#fff3c4', { lw: 0.8 }); c.restore();
    }

    // the music box
    const BX = 44, BY = 40, BW = 39, BH = 28;
    function musicBox(c, S, t) {
      A.zoomBg(c, '#5c2a34', { table: 236, tableCol: '#6a3a24' }); A.wood(c, 22, 20, 356, 210, '#7a4526', { r: 9 }); A.rr(c, BX - 6, BY - 6, BW * 8 + 12, BH * 5 + 12, 5); c.fillStyle = A.lg(c, 0, BY - 6, 0, BY + BH * 5 + 6, ['#7a4c10', '#f0cd72', '#c8962e', '#6a420c']); c.fill(); c.lineWidth = 1.5; c.strokeStyle = A.INK; c.stroke();
      const at = K.tr.play ? Math.floor((K.time() - K.tr.play) / 280) : -1;
      for (let i = 0; i < 8; i++) { if (i === at) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(BX + i * BW, BY, BW, BH * 5); } for (let j = 0; j < 5; j++) { const x = BX + (i + 0.5) * BW, y = BY + (4.5 - j) * BH; if (S.pins[i] === j) { A.circle(c, x + 1, y + 2, 9.5, 'rgba(40,20,0,.45)'); A.circle(c, x, y, 9, A.rg(c, x - 3, y - 3, 1, 10, ['#ffffff', '#c6d2de', '#5e6c7a']), A.INK, 1.4); } else A.circle(c, x, y, 3, 'rgba(70,40,5,.6)'); } }
      A.rr(c, 156, 190, 88, 32, 10); c.fillStyle = A.lg(c, 0, 190, 0, 222, ['#f6ead2', '#cdb894']); c.fill(); c.stroke(); A.sym(c, 'tri', 200, 206, 1, A.INK); c.save(); c.translate(200, 206); c.rotate(Math.PI / 2); A.sym(c, 'tri', 0, 0, 18, '#c8402a', { lw: 1 }); c.restore();
      if (S.tune) { A.wood(c, 292, 238, 80, 50, '#8a5a30', { r: 4 }); if (!S.got.king) { c.save(); c.translate(332, 252); king(c); c.restore(); } } A.zoomEnd(c);
    }
    function playTune(S) { K.tr.play = K.time(); K.anim(2500); S.pins.forEach((v, i) => K.tone(NOTE[v], 0.24, { type: 'triangle', vol: 0.08, delay: i * 0.28 })); if (!S.tune && S.pins.every((v, i) => v === Q.ROOFS[i])) { S.tune = 1; K.ok(); K.say(tx('きれいな曲になった！ 箱の下の引き出しが開いた', 'A lovely tune! A drawer opens below the box')); } else if (!S.tune) K.say(tx('ちぐはぐな曲だ。山や谷のある、町らしい曲がいいのに……', 'A muddled tune. It should rise and fall like… a town, perhaps')); }

    const views = {
      w0: {
        draw(c, S, t) {
          room(c); A.door(c, 158, 52, 88, 180, '#6a2a34', { open: S.open }); if (!S.open) { A.circle(c, 202, 92, 15, '#e6b84e', A.INK, 1.4); c.save(); c.translate(202, 0); eyes(c, 89, 5); c.beginPath(); c.arc(0, 93, 6, 0.2, Math.PI - 0.2); c.lineWidth = 1.6; c.stroke(); c.restore(); }
          A.frame(c, 34, 48, 92, 120, '#8a5a30', '#f3e2bc'); A.text(c, '✦', 80, 66, { size: 14, color: '#a8443e' }); A.lines(c, 48, 84, 64, 7, 11); A.sconce(c, 282, 76, t);
          A.wood(c, 292, 86, 6, 146, '#6a4526'); A.wood(c, 266, 92, 110, 6, '#8a5a30', { r: 3 }); for (const [x, col] of [[276, '#4a6fae'], [310, '#c89a3c'], [342, '#7a4a8a']]) { c.beginPath(); c.moveTo(x, 100); c.lineTo(x + 26, 100); c.lineTo(x + 32, 206); c.lineTo(x - 6, 206); c.closePath(); c.fillStyle = A.lg(c, x - 6, 0, x + 32, 0, [A.shade(col, -0.3), A.shade(col, 0.15), A.shade(col, -0.25)]); c.fill(); c.lineWidth = 1.5; c.strokeStyle = A.INK; c.stroke(); A.rr(c, x + 3, 146, 20, 20, 3); c.fillStyle = A.shade(col, -0.15); c.fill(); c.stroke(); } if (!S.got.bird) { c.save(); c.translate(323, 142); c.scale(0.45, 0.45); c.beginPath(); c.rect(-30, -40, 60, 54); c.clip(); bird(c); c.restore(); } end(c);
        },
        spots: S => [spot('door', 152, 46, 100, 188, S.open ? { tap: () => K.exit() } : { say: tx('扉の仮面がこちらを見ている。鍵がかかっている', 'The mask on the door looks at you. It is locked'), use: it => { if (it !== 'skey') return false; K.take('skey'); S.open = 1; K.ok(); K.say(tx('鍵が回った！', 'The key turns!')); return true; } }), spot('script', 28, 42, 104, 132, { go: 'script8' }), spot('coat', 262, 88, 118, 122, { tap: () => { if (!S.got.bird) K.give('bird'); else K.say(tx('舞台の衣装がかかっている', 'Costumes hang here')); } })],
      },
      w1: { draw(c, S, t) { room(c); stage(c, S, t, 62, 34, 276, 176); if (S.show) { A.wood(c, 170, 214, 60, 20, '#8a5a30', { r: 3 }); if (!S.got.skey) { c.save(); c.translate(200, 222); c.scale(0.7, 0.7); keyArt(c); c.restore(); } } end(c); }, spots: S => [spot('stage', 50, 24, 300, 188, { go: 'stage8' }), ...(S.show && !S.got.skey ? [spot('skey', 160, 206, 80, 40, { tap: () => K.give('skey') })] : [])] },
      w2: {
        draw(c, S, t) { room(c); A.wood(c, 40, 148, 320, 14, '#8a5a30'); for (const x of [56, 330]) A.wood(c, x, 162, 14, 70, '#6a4526'); A.wood(c, 70, 92, 128, 56, '#8a4e28', { r: 6 }); A.brass(c, 80, 102, 108, 30, 4); S.pins.forEach((v, i) => A.circle(c, 88 + i * 13, 126 - v * 5, 2.2, '#eef3f7', A.INK, 0.8)); c.strokeStyle = '#8b929a'; c.lineWidth = 4; c.beginPath(); c.moveTo(198, 118); c.lineTo(212, 118); c.lineTo(212, 100); c.stroke(); A.circle(c, 212, 97, 5, '#c8402a', A.INK, 1.2); if (S.tune) { A.wood(c, 108, 138, 56, 18, '#a06a38', { r: 2 }); }
          A.box(c, 252, 96, 88, 52, S.box ? '#5a3a22' : '#4f7a86', { r: 6 }); A.brass(c, 276, 108, 40, 26, 4); A.text(c, S.dl.join(' '), 296, 122, { size: 14 }); for (let i = 0; i < 5; i++) A.circle(c, 90 + i * 55, 40, 7, A.rg(c, 88 + i * 55, 38, 1, 8, ['#fffbe0', '#ffc95a']), A.INK, 1); A.wood(c, 70, 28, 260, 6, '#c8962e', { r: 2 }); end(c); },
        spots: () => [spot('music', 60, 84, 160, 72, { go: 'music8' }), spot('box', 246, 90, 100, 62, { go: 'box8' })],
      },
      w3: {
        draw(c, S, t) { room(c); screen(c, S, 250, 46, 116); c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.moveTo(66, 160); c.lineTo(250, 44); c.lineTo(250, 164); c.closePath(); c.fillStyle = A.lg(c, 66, 0, 250, 0, ['rgba(255,220,140,.34)', 'rgba(255,220,140,.06)']); c.fill(); c.restore(); A.wood(c, 24, 190, 210, 42, '#6a4526', { r: 4 }); A.box(c, 34, 142, 36, 48, '#565c66', { r: 6 }); A.circle(c, 70, 160, 9, '#fff3c4', A.INK, 1.2); for (let k = 0; k < 3; k++) { c.save(); c.translate(108 + k * 42, 156); c.scale(0.5, 1); disc(c, S, k, 0, 0, 30); c.restore(); A.wood(c, 105 + k * 42, 188, 6, 6, '#8a5a30'); } end(c); },
        spots: () => [spot('discs', 24, 116, 214, 118, { go: 'disc8' }), spot('screen', 242, 38, 132, 132, { go: 'disc8' })],
      },
      script8: { back: 'w0', draw(c) { A.zoomBg(c, '#6a2a36'); A.paper(c, 60, 12, 280, 270, 0, '#f6e8c6'); A.text(c, K.T(SCRIPT_T), 200, 40, { size: 17 }); A.fitWrap(c, K.T(SCRIPT), 86, 66, 228, 196, { size: 14 }); A.zoomEnd(c); }, spots: () => [spot('paper', 60, 12, 280, 270, { say: tx('芝居の台本だ。最後の場面が書いてある', 'The script of the play, open at the last scene') })] },
      stage8: { back: 'w1', draw(c, S, t) { A.zoomBg(c, '#4a1a26'); stage(c, S, t, 24, 24, 352, 244); }, spots: S => [spot('town', 24, 24, 352, 120, { say: tx('町の夕ぐれをかいた背景。屋根の高さが、一軒ずつちがう', 'A painted town at dusk. Every roof is a different height') }), ...SPX.map((p, i) => spot('st' + i, 24 + 352 * p - 42, 150, 84, 118, puppet(S, i)))] },
      music8: { back: 'w2', draw: musicBox, spots: S => [...S.pins.map((v, i) => spot('n' + i, BX + i * BW, BY, BW, BH * 5, { tap: () => { if (S.tune) { K.say(tx('この曲のままにしておこう', 'Best leave the tune as it is')); return; } S.pins[i] = (S.pins[i] + 1) % 5; K.tone(NOTE[S.pins[i]], 0.2, { type: 'triangle', vol: 0.08 }); } })), spot('play', 150, 184, 100, 44, { tap: () => playTune(S) }), ...(S.tune && !S.got.king ? [spot('king', 292, 232, 80, 60, { tap: () => K.give('king') })] : [])] },
      disc8: { back: 'w3', draw(c, S) { A.zoomBg(c, '#4a2430'); screen(c, S, 118, 14, 164); for (let k = 0; k < 3; k++) disc(c, S, k, 84 + k * 116, 238, 44); A.zoomEnd(c); }, spots: S => [spot('light', 112, 8, 176, 176, { say: tx('光の点がならんでいる。何かの形になりそうだ', 'Dots of light. They could almost be a shape') }), ...[0, 1, 2].map(k => circ('disc' + k, 84 + k * 116, 238, 50, { tap: () => { S.disc[k] = (S.disc[k] + 1) % 4; K.tr['d' + k] = K.time(); K.anim(300); K.sfx('move'); if (S.disc.every(v => v === 0)) { K.sfx('ok'); K.say(tx('光の点が、数字になった！', 'The dots of light have become a number!')); } } }))] },
      box8: { back: 'w2', draw(c, S) { A.zoomBg(c, '#5c2a34', { table: 236, tableCol: '#6a3a24' }); if (S.box) { A.box(c, 90, 90, 220, 150, '#4f7a86', { r: 10 }); A.rr(c, 104, 104, 192, 122, 6); c.fillStyle = '#2a1016'; c.fill(); if (!S.got.fox) { c.save(); c.translate(200, 162); c.scale(1.6, 1.6); fox(c); c.restore(); } } else { A.box(c, 90, 44, 220, 196, '#4f7a86', { r: 12 }); for (const q of [100, 292]) for (const j of [56, 226]) A.circle(c, q + 4, j, 5, '#e6b84e', A.INK, 1); wheels(K, S, 'dl', 168, 140, CODE, () => 0, { gap: 64 }).draw(c); } A.zoomEnd(c); }, spots: S => (S.box ? (S.got.fox ? [spot('empty', 90, 90, 220, 150, { say: tx('小箱は空っぽ', 'The box is empty') })] : [spot('fox', 104, 104, 192, 122, { tap: () => K.give('fox') })]) : wheels(K, S, 'dl', 168, 140, CODE, () => { S.box = 1; K.ok(); K.say(tx('小箱が開いた！', 'The little box opens!')); }, { gap: 64 }).spots()) },
    };
    const SCRIPT_T = tx('終わりの場面', 'The Last Scene');
    const SCRIPT = tx('夜の町。月の下で、だれかが歌っている。\n\n王さまのとなりには、両がわにお客がいる。\n\nきつねは月がまぶしいので、いちばん遠くにすわった。\n\n三人がそろうと、曲が始まり、幕が上がる。', 'A town at night. Somebody is singing under the moon.\n\nThe King has a guest on either side.\n\nThe Fox, who finds the moon too bright, sits as far from it as can be.\n\nWhen all three are in their places, the music starts and the curtain rises.');
    const rep = (a, n) => Array(n).fill(a);
    return {
      id: 'r8', name: tx('からくり劇場', 'The Clockwork Theatre'), par: 10 * 60000, bonus: true, ch: 2,
      intro: tx('川下の小さな劇場。客席は空っぽで、人形たちの姿もない。「開演のベルを、もう一度聞きたいものだ」。親方の手紙には、そう書いてあった。', 'A little theatre down the river. The seats are empty and the puppets are nowhere to be seen. “I should like to hear the opening bell once more,” the Master had written.'),
      outro: tx('幕が下りると、どこからか拍手が聞こえた。外はもうすっかり夜。線路のむこうで、汽笛がひとつ鳴った。', 'As the curtain falls you hear clapping from somewhere. It is quite dark outside. Beyond the track a whistle blows, once.'),
      init: () => ({ got: {}, disc: Q.DISC_START.slice(), dl: [0, 0], box: 0, pins: rep(0, 8), tune: 0, on: [null, null, null], show: 0, open: 0 }), items, views, combos: [],
      puzzles: [
        { id: 'light', name: tx('光と円盤', 'Light and discs'), done: S => !!S.box, hints: [tx('光は、3枚とも穴が開いている所だけを通る', 'Light passes only where all three discs have a hole'), tx('円盤のふちの三角の印が、向きの手がかり', 'The small triangle on each rim shows which way it is turned'), tx('三角を3つとも上にすると「42」。その数で小箱を開ける', 'Turn all three triangles up and you see 42. It opens the little box')] },
        { id: 'tune', name: tx('オルゴール', 'The music box'), done: S => !!S.tune, hints: [tx('ピンは8本、高さは5段。8つならんだ物が、ほかにもある', 'Eight pins, five heights. Something else comes in eights'), tx('舞台の背景の家は8軒。屋根の高さを見くらべよう', 'There are eight houses on the painted town. Compare their roofs'), tx('低い方から数えて 2・3・5・4・2・1・3・5段目。終わったら再生ボタン', 'Counting from the bottom: 2, 3, 5, 4, 2, 1, 3, 5. Then press play')] },
        { id: 'bird', name: tx('かくれた人形', 'A hidden puppet'), done: S => !!S.got.bird, hints: [tx('人形は3体いるはず', 'There ought to be three puppets'), tx('衣装かけをよく見ると……', 'Look closely at the costume rack…'), tx('まん中の衣装のポケットから、鳥が顔を出している', 'The bird peeps out of the pocket of the middle costume')] },
        { id: 'show', name: tx('終わりの場面', 'The Last Scene'), avail: S => ['king', 'fox', 'bird'].every(k => S.got[k]), done: S => !!S.show, hints: [tx('扉の横の台本に、3体の場所のヒントがある', 'The script beside the door tells you who sits where'), tx('王さまは両どなりにお客がいるので、まん中。背景の月は左', 'The King has a guest on either side, so he is in the middle. The moon is on the left'), tx('左から、鳥・王さま・きつね', 'From the left: Bird, King, Fox')] },
        { id: 'exit8', name: tx('劇場の扉', 'The theatre door'), avail: S => !!S.show, done: () => false, hints: [tx('舞台の下を見てみよう', 'Look under the stage'), tx('引き出しの鍵は、仮面の扉のもの', 'The key in the drawer belongs to the masked door'), tx('鍵を扉に使い、開いた扉をもう一度タップ', 'Use the key on the door, then tap the open door')] },
      ],
      route: ['s:script', 'B', 's:coat', 'w:3', 's:discs', ...Q.DISC_START.flatMap((r, k) => rep('s:disc' + k, (4 - r) % 4)), 'B', 'w:2', 's:box', ...H.dialRoute('dl', CODE), 's:fox', 'B', 's:music', ...Q.ROOFS.flatMap((v, i) => rep('s:n' + i, v)), 's:play', 's:king', 'B', 'w:1', 's:stage', 'i:bird', 's:st0', 'i:king', 's:st1', 'i:fox', 's:st2', 'B', 's:skey', 'w:0', 'i:skey', 's:door', 's:door'],
    };
  };
})(window);
