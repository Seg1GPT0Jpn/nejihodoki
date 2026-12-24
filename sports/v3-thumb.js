// ぽかぽか島スポーツ：ゆび相撲の 会場（立体と、立体を かけない 端末の かんたんな 絵）。中身は sim-thumb.js
// 操作：たおしたい ところを おさえる = そこへ ゆびが たおれる（おさえている 間 ねたまま）。はなす = おきる。おさえこまれたら 左右に ふる
(function (root) {
  'use strict';
  const V = root.SportsVenues = root.SportsVenues || {}, W = root.SportsThumb, T = root.SportsStage, A = root.SportsArt; if (!W || !T || !A) return;
  const { clamp, lerp, hex, mat, yawM, add, sub, mulS, nrm, mixV, len } = T, { text, rr, ell, circ } = A, TAU = Math.PI * 2;
  const FOES = [[['ゆびすけ', 'Yubisuke', { k: 0, c: 6, h: 0, f: 0 }, 0], ['もみじ', 'Momiji', { k: 1, c: 1, h: 4, f: 0 }, 5], ['ポムじい', 'Old Pom', { k: 0, c: 7, h: 2, f: 3 }, 4]], [['つるまき', 'Tsurumaki', { k: 3, c: 2, h: 5, f: 0 }, 1], ['あかね', 'Akane', { k: 2, c: 0, h: 4, f: 2 }, 6], ['いしころ', 'Ishikoro', { k: 0, c: 4, h: 1, f: 0 }, 2]], [['はやて', 'Hayate', { k: 2, c: 5, h: 5, f: 0 }, 3], ['まきがい', 'Makigai', { k: 1, c: 3, h: 2, f: 2 }, 6], ['大関ゴンベエ', 'Champion Gonbe', { k: 0, c: 6, h: 3, f: 3 }, 1]]];
  const BY = 1.15; // 土ひょうの 高さ
  // カメラの 正面に ならべる：a = 正面からの 角、r = 土ひょうからの きょり → [x, 0, z, 土ひょうを 向く yaw]
  const arc = (a, r) => { const b = Math.atan2(-2.7, -3.4) - a, x = Math.sin(b) * r, z = Math.cos(b) * r; return [x, 0, z, Math.atan2(-x, -z)]; };
  const MESH = {
    yring: mb => { T.w(mb, T.MT.cloth, () => { mb.lathe(0, 0, 0, [[0, -0.34], [1.7, -0.34], [1.88, -0.22], [1.88, -0.04], [1.78, 0.02], [1.5, 0.02]], hex('#e5484d'), 56); mb.lathe(0, 0, 0, [[1.52, 0.021], [0, 0.021]], hex('#f1e2b8'), 56); }); T.w(mb, T.MT.straw, () => { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, b = (i + 0.9) / 28 * TAU; mb.tube([[Math.cos(a) * 1.55, 0.05, Math.sin(a) * 1.55, 0.075], [Math.cos((a + b) / 2) * 1.58, 0.07, Math.sin((a + b) / 2) * 1.58, 0.09], [Math.cos(b) * 1.55, 0.05, Math.sin(b) * 1.55, 0.075]], hex('#d8ad55'), 8); } }); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; T.w(mb, T.MT.gloss, () => mb.ell(Math.cos(a) * 1.89, -0.13, Math.sin(a) * 1.89, 0.06, 0.06, 0.06, hex('#ffd24d'), 6, 8)); } },
    ylimb: mb => T.w(mb, T.MT.skin, () => mb.tube([[0, 0, -0.2, 1], [0, 0, 0, 1], [0, 0, 0.5, 0.97], [0, 0, 1, 0.95], [0, 0, 1.2, 0.9]], [1, 1, 1], 18)),
    yball: mb => T.w(mb, T.MT.skin, () => mb.ell(0, 0, 0, 1, 1, 1, [1, 1, 1], 16, 24)),
    yspot: mb => { mb.mt = [0.1, 0, 0.8, 0]; mb.lathe(0, 0, 0, [[0.36, 0.03], [0.27, 0.034]], [1.7, 1.25, 0.3], 32); mb.lathe(0, 0, 0, [[0.2, 0.032], [0, 0.034]], [1.5, 1.05, 0.25], 28); },
    yscarf: mb => T.w(mb, T.MT.cloth, () => { mb.lathe(0, 0, 0, [[0.2, -0.09], [0.3, -0.07], [0.33, 0], [0.3, 0.07], [0.2, 0.09]], [1, 1, 1], 24); mb.ell(0, -0.02, 0.32, 0.09, 0.08, 0.06, [1, 1, 1], 7, 9); mb.tube([[0.02, -0.05, 0.33, 0.05], [0.1, -0.24, 0.35, 0.06], [0.13, -0.36, 0.34, 0.03]], [1, 1, 1], 7); }),
    ylamp: mb => { T.w(mb, T.MT.wood, () => mb.cone(0, 0, 0, 0.07, 3.1, hex('#6b4a2a'), 8, 0.05)); mb.mt = [0.1, 0, 0.8, 0]; mb.ell(0, 3.3, 0, 0.34, 0.4, 0.34, [1.8, 0.85, 0.5], 10, 14); T.w(mb, T.MT.paint, () => { mb.cone(0, 2.88, 0, 0.18, 0.08, hex('#2b3a55'), 12, 0.18); mb.cone(0, 3.64, 0, 0.18, 0.08, hex('#2b3a55'), 12, 0.18); }); },
  };
  function venue(env, st) {
    const L = env.L; let w = 300, h = 400, run = null, two = false, kt = 0, over = false, hold = 0, pops = [], shake = 0, slow = 0, cheer = 0, ptr = {}, keys = {}, guide = 0, hinted = 0; const me = [0, 1].map(() => ({ x: 0, on: false, t: 0, min: 0, wx: 0 }));
    if (st) for (const k in MESH) st.mesh(k, MESH[k], null);
    const foe = () => two ? ['P2', 'P2', env.kind2 || { k: 1, c: 2, h: 0, f: 0 }, 1] : FOES[run.diff][Math.min(2, run.match)], pop = (s, col, y, big) => { pops.push({ s, col: col || '#fff', y: y || 0.3, big: big || 1, t: 0 }); if (pops.length > 3) pops.shift(); };
    const topY = () => w < 620 ? 60 : 10;
    function hud() { env.hud(two ? 'P1 ' + run.wins[0] + ' - ' + run.wins[1] + ' P2' : L(foe()[0], foe()[1]) + '  ' + Math.min(3, run.match + 1) + '/3  ' + run.wins[0] + '-' + run.wins[1] + '  ' + L('てん ', 'Pts ') + run.score); }
    function tell() { env.status(two ? L('画面の 左が P1、右が P2。おさえた ところへ ゆびが たおれる', 'Left half is P1, right half is P2. Press where your thumb should go') : L('相手が ねたら、その上を おさえる！ 3カウントで 1本', 'When your rival lies down, press on top of it! Hold for a count of three')); }
    const say = s => env.status(s);
    function start() { two = env.players === 2 && env.versusMode === 'versus'; run = W.newRun(env.diff, env.seed, { two }); over = false; hold = 0; pops = []; ptr = {}; cheer = 0; guide = 7; hinted = 0; for (const m of me) { m.x = 0; m.on = false; m.min = 0; m.wx = 0; } if (st) { st.free(); st.load(place(env.diff)); } tell(); hud(); }
    function events() {
      for (const e of run.ev) { const good = e.who === 0;
        if (e.e === 'go') { pop(L('はっけよい！', 'Ready, go!'), '#ffd24d', 0.3, 1.3); tell(); env.tone(660, 0.14, { type: 'square', vol: 0.05 }); cheer = 0; }
        else if (e.e === 'pin') { shake = 0.3; env.noise(0.12, { vol: 0.22, freq: 380 }); env.buzz(good ? 25 : 45); pop(two ? L('つかまえた！', 'Pinned!') : good ? L('おさえこみ！ はなさないで！', 'Pinned! Keep holding!') : L('つかまった！ 左右に ふって！', 'Caught! Rock left and right!'), good ? '#ffd24d' : '#ff9a8a', 0.24, 1.05); if (!two) say(good ? L('そのまま おさえつづける！', 'Hold it down!') : L('左右に ゆっくり 大きく ふって ぬけだす', 'Rock left and right, slow and wide, to escape')); fx([(run.f[0].x + run.f[1].x) / 2 * 0.8, 0.5, 0], 16); }
        else if (e.e === 'miss') { env.noise(0.07, { vol: 0.08, freq: 700 }); }
        else if (e.e === 'count') { pop(String(e.n), good || two ? '#ffd24d' : '#ff9a8a', 0.4, 3); env.tone(420 + e.n * 120, 0.13, { type: 'square', vol: 0.07 }); env.buzz(14); shake = 0.12; }
        else if (e.e === 'wig') { env.tone(e.good ? 720 : 260, 0.05, { type: 'triangle', vol: 0.06 }); shake = Math.max(shake, 0.06); if (!e.good && e.fast && kt - hinted > 1.4 && (e.who === 0 || two)) { hinted = kt; pop(L('はやすぎ！ ゆっくり 大きく', 'Too fast! Slower, wider'), '#fff', 0.34, 0.8); } }
        else if (e.e === 'break') { pop(e.by ? L('ぬけた！', 'Escaped!') : L('はなれた', 'Let go'), e.by && good ? '#7fe0ff' : '#fff', 0.26, 1.2); env.tone(520, 0.12, { type: 'triangle', vol: 0.09, slide: 300 }); tell(); fx([0, 0.6, 0], 14); }
        else if (e.e === 'big') { pop(good || two ? L('さいだい！', 'Full size!') : L('相手が 大きくなった！', 'Your rival is huge!'), good ? '#ffd24d' : '#ffb09a', 0.26, 1); env.tone(300, 0.2, { type: 'triangle', vol: 0.09, slide: 260 }); }
        else if (e.e === 'nod') { if (good || two) pop(L('つかれて ねちゃった', 'Tired thumb!'), '#ffb09a', 0.34, 0.85); }
        else if (e.e === 'point') { pop(L('3！ 1本！', '3! Point!'), good || two ? '#ffd24d' : '#ff9a8a', 0.28, 1.9); env.sfx(good || two ? 'win' : 'lose'); cheer = good ? 1 : -1; slow = 0.5; shake = 0.45; if (good && run.wins[0] === 2 && env.highlight) env.highlight(L('おさえこみ 1本！', 'PINNED!')); hud(); fx([0, 0.9, 0], 40); }
        else if (e.e === 'match') { hud(); tell(); for (const m of me) { m.x = 0; m.on = false; } }
      } run.ev.length = 0;
    }
    const fx = (p, n) => { if (st) st.burst(p, { n, v: 3.2, size: 0.16, life: 0.55 }); };
    // さわった 場所 → かたむき。相手の 頭の そばなら 相手を ねらう
    const aim = (x, y, i) => { if (!st || two) return relX(x, i); const h2 = heads && st.project(heads[1]), a = st.project([-0.8, BY + 0.2, 0]), b = st.project([0.8, BY + 0.2, 0]); if (h2 && Math.hypot(h2.x - x, h2.y - y) < Math.max(52, Math.min(w, h) * 0.17)) return run.f[1].x; if (!a || !b || Math.abs(b.x - a.x) < 20) return relX(x, i); return clamp((x - a.x) / (b.x - a.x) * 2 - 1, -1, 1); };
    let heads = null; const slot = x => two ? (x < w / 2 ? 0 : 1) : 0, relX = (x, i) => { const c = two ? w * (i ? 0.75 : 0.25) : w / 2, r = two ? w * 0.17 : Math.min(w * 0.36, h * 0.62); return clamp((x - c) / r, -1, 1); };
    function press(i, x) { const m = me[i]; m.x = x; m.on = true; m.t = 0; m.min = 0.34; guide = Math.min(guide, 1.5); }
    // 左右に ふる：なぞった むき、または 左右を こうごに たたく
    function sway(i, d) { me[i].wx = d; }
    function feed(dt) { for (const i of two ? [0, 1] : [0]) { const m = me[i], f = run.f[i]; m.t += dt; m.min -= dt; const act = m.on || m.min > 0; if (f.st === 'held') W.input(run, i, m.wx, 1); else { const p = act && (Math.abs(f.x - m.x) < 0.14 || m.t > 0.17 || f.d > 0.3) ? 1 : 0; W.input(run, i, m.x, p); m.wx = 0; } } }
    return {
      gl: !!st, start, resize(a, b) { w = a; h = b; }, get run() { return run; }, press, get me() { return me; }, head: i => heads && st ? st.project(heads[i]) : null,
      release(i) { me[i].on = false; },
      down(x, y, id) { const i = slot(x); ptr[id] = { i, x, y, bx: x }; const r = aim(x, y, i); if (run.f[i].st === 'held') sway(i, relX(x, i) < 0 ? -1 : 1); press(i, r); },
      move(x, y, id) { const p = ptr[id]; if (!p) return; p.x = x; p.y = y; const d = x - p.bx; if (Math.abs(d) > Math.max(10, Math.min(w, h) * 0.025)) { sway(p.i, d < 0 ? -1 : 1); p.bx = x; } else if (me[p.i].wx * d > 0) p.bx = x; if (run.f[p.i].st !== 'held') me[p.i].x = aim(x, y, p.i); },
      up(x, y, id) { const p = ptr[id]; delete ptr[id]; if (p && !Object.values(ptr).some(q => q.i === p.i)) me[p.i].on = false; },
      key(code, down) {
        const M = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowDown: [0, 0], Space: [0, 0], KeyA: [two ? 1 : 0, -1], KeyD: [two ? 1 : 0, 1], KeyS: [two ? 1 : 0, 0] }, k = M[code]; if (!k) return; keys[code] = down; const m = me[k[0]];
        if (!k[1]) { if (down) { if (!m.on) press(k[0], m.x); } else m.on = false; } else if (down) sway(k[0], k[1]); },
      update(dt) {
        if (!run) return; kt += dt; guide -= dt; if (st) st.update(dt); shake *= Math.exp(-dt * 6); for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1.2);
        if (over) { hold -= dt; if (hold <= 0 && hold > -9) { hold = -10; if (two) env.done({ versus: true, winner: run.wins[0] > run.wins[1] ? 0 : 1, scores: run.wins.slice(), score: run.wins[0], detail: { pins: run.stats.pins } }); else { if (run.won >= 3) env.stat('thumbW'); env.done({ score: run.score, detail: { won: run.won >= 3, wins: run.won, pins: run.stats.pins, breaks: run.stats.breaks } }); } } return; }
        for (const [l, r, i] of [['ArrowLeft', 'ArrowRight', 0], ['KeyA', 'KeyD', two ? 1 : 0]]) { const d = (keys[r] ? 1 : 0) - (keys[l] ? 1 : 0); if (d) me[i].x = clamp(me[i].x + d * dt * 3.2, -1, 1); }
        feed(dt); const sd = slow > 0 ? dt * 0.4 : dt; slow -= dt; W.step(run, sd); events(); if (run.done) { over = true; hold = 1.3; }
      },
      draw(g, dt) { if (!run) return; dt = dt || 0.016; if (st) { g.clearRect(0, 0, w, h); scene(dt); st.render(kt, { p: [0, 0.4, 0], r: 6 }); st.adapt(dt * 1000); } else flat(g); overlay(g); },
    };
    // ---------- 立体 ----------
    function place(d) {
      const pr = [], g = T.meadow({ w: 26, d: 30 }); let k = 17; const r = () => { k = (k * 73 + 41) % 997; return k / 997; };
      for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1; pr.push(['palm', s * (8 + r() * 11), 0, -9 - r() * 15, r() * 6, 0.9 + r() * 0.5]); pr.push(['bush', s * (5.5 + r() * 9), 0, -6 - r() * 8, r() * 6, 0.8 + r() * 0.5]); }
      for (let i = 0; i < 4; i++) { const p = arc((i - 1.5) * 0.44, 8.2); pr.push(['ylamp', p[0], 0, p[2], 0, 1]); } for (let i = 0; i < 3; i++) { const p = arc((i - 1) * 0.44, 7.95); pr.push(['bunting', p[0], 3.55, p[2], p[3], 0.6]); } for (let i = 0; i < 6; i++) pr.push(['cloud', -80 + i * 32 + r() * 12, 20 + r() * 16, -110 - r() * 30, r(), 3 + r() * 2]); pr.push(['hut', -9.5, 0, -9, 0.5, 1.2], ['hut', 9.5, 0, -9.5, -0.5, 1.2]);
      return { day: d === 0 ? 'noon' : 'dusk', ground: g, props: pr };
    }
    // ゆび人形 1ぴき：根もと → ふし → 頭。sg = 手前 +1、奥 -1
    function puppet(i, av, wear, sg) {
      const f = run.f[i], o = run.f[1 - i], G = 1 + (f.g - 1) * 0.62, held = f.st === 'held', pin = f.st === 'pin', d = f.d, C = T.AVCOL[av.c % 8].map(hex), a = d * 1.42, wob = held ? f.ix * 0.12 + Math.sin(kt * 22) * 0.03 : 0, X = f.x * 0.8 * (0.35 + 0.65 * d) + wob, l = 1.16 * G, ln = held ? -0.02 : 0;
      const b = [f.x * 0.14, BY - 0.1, sg * (1.02 + (G - 1) * 0.3)], up = Math.cos(a), fw = Math.sin(a), lift = pin ? 0.34 * (1 + (o.g - 1) * 0.6) * d : 0, idle = Math.sin(kt * 2.6 + i * 2) * 0.03 * (1 - d);
      const m = [lerp(b[0], X, 0.4), b[1] + (0.42 + 0.14 * up) * l * (0.62 + 0.38 * up) + lift * 0.7, b[2] - sg * fw * l * 0.42], t = [X + f.x * 0.25 * (1 - d) + idle, b[1] + l * up * 0.98 + 0.2 * G * fw + lift + ln, b[2] - sg * (fw * l * 0.92 + 0.04)], R = 0.27 * G * (held ? 1.1 : 1);
      st.seg(b, m, R * 1.06, C[0], 'ylimb'); st.put('yball', mat(m, [0, 0, 1], null, R * 1.03), { tint: C[0] }); st.seg(m, t, R, C[0], 'ylimb'); st.put('yball', mat(mixV(b, m, 0.62), nrm(sub(m, b)), null, [R * 1.1, R * 1.1, R * 0.2]), { tint: C[1] });
      const ax = nrm(sub(t, m)), face = nrm(held || (run.phase === 'point' && sg > 0) ? [0.35, 0.25, 0.9] : add([(o.x - f.x) * 0.3, 0.05 + d * 0.35, -sg], mulS(ax, -0.1))), hp = add(t, [0, 0.13 * G * (0.5 + up * 0.5) + (d > 0.5 ? 0.1 * G : 0), 0]), win = run.phase === 'point' && run.last === i, mo = held ? 3 : win ? 1 : pin ? 2 : d > 0.6 ? 1 : 0, hn = 'ath_h' + [av.k, av.c, av.h, av.f, mo].join('_'); st.mesh(hn, T.headMesh(av.k, av.c, av.h, av.f, mo));
      st.put('yscarf', mat(mixV(m, t, 0.72), face, ax, G * 0.98), { tint: T.WEAR[wear % 8] }); st.put(hn, mat(add(hp, [0, win ? Math.abs(Math.sin(kt * 8)) * 0.12 : 0, 0]), face, held ? nrm([0.3 * f.ix, 1, 0.2]) : [f.x * 0.2, 1, 0], G * (held ? 1.04 : 1.1)), { ey: [held ? 0.4 : 1, 0, 0] });
      st.shadow(X * 0.8, BY + 0.02, t[2], 0.42 * G, 0.3 + d * 0.25); if (f.on && Math.random() < 0.35) st.burst([X, BY + 0.2, t[2]], { n: 1, v: 0.8, up: 1.5, size: 0.12, cols: ['#ffd24d', '#fff6d0'], life: 0.7 });
      if (f.stun > 0) for (let q = 0; q < 3; q++) { const u = kt * 6 + q * TAU / 3; st.put('glossball', mat(add(hp, [Math.cos(u) * 0.42 * G, 0.48 * G, Math.sin(u) * 0.42 * G]), [0, 0, 1], null, 0.06), { tint: hex('#ffd24d'), emis: 0.6 }); }
      return hp;
    }
    function hand(av, sg) { const C = T.AVCOL[av.c % 8].map(hex); st.put('furball', mat([0, BY - 0.62, sg * 2.0], [0, 0, 1], null, [1.05, 0.5, 0.75]), { tint: C[0] }); st.seg([0, BY - 0.75, sg * 2.3], [sg * 0.3, BY - 1.6, sg * 5], 0.62, C[0]); for (let q = 0; q < 4; q++) { const x = (q - 1.5) * 0.44 + sg * 0.11; st.seg([x, BY - 0.6, sg * 1.75], [x, BY - 0.62, sg * 0.4], 0.19, C[0]); st.put('furball', mat([x, BY - 0.62, sg * 0.4], [0, 0, 1], null, 0.185), { tint: C[1] }); } }
    function scene(dt) {
      st.begin(); const F = foe(), av = env.kind || { k: 0, c: 0, h: 0, f: 0 }, q = run.phase === 'ready' && run.pt < 0.9 && !run.wins[0] && !run.wins[1];
      st.put('yring', yawM([0, BY, 0], 0, 1)); hand(av, 1); hand(F[2], -1); if (run.phase !== 'point') st.put('yspot', yawM([run.spot.x * 0.8, BY, 0], kt, 1 + Math.sin(kt * 4) * 0.05), { emis: 0.35 });
      for (let i = 0; i < 7; i++) { const q2 = arc((i - 3) * 0.3, 5.3 + (i % 2) * 0.7), up = cheer > 0 || run.f.some(f => f.st === 'pin'); st.athlete({ av: { k: i % 4, c: (i * 3 + 2) % 8, h: (i * 2) % 6, f: 0 }, p: q2.slice(0, 3), yaw: q2[3], s: 1.12, hL: [0.34, up ? 1.3 + Math.sin(kt * 9 + i) * 0.12 : 0.5, 0.1], hR: [-0.34, up ? 1.3 + Math.cos(kt * 9 + i) * 0.12 : 0.5, 0.1], mouth: up ? 1 : 0, bob: Math.max(0, Math.sin(kt * 5 + i)) * 0.03 }); }
      { const b = puppet(1, F[2], F[3], -1); heads = [puppet(0, av, 0, 1), b]; } const pin = run.f.some(f => f.st === 'pin'), tall = w < h;
      if (q) st.look({ p: [1.5, 2.6, 1.5], at: [0, 2.15, -1.1], fov: 0.75 }, dt, 6); else st.look({ p: [tall ? 2.5 : 2.9, tall ? 5.2 : 4.15, (tall ? 4.1 : 3.15) - (pin ? 0.5 : 0)], at: [tall ? 0 : 0.1, BY + (pin ? 0.3 : 0.45), tall ? -0.1 : -0.05], fov: tall ? 0.8 : 0.84 }, dt, pin ? 4 : 6);
      if (shake > 0.01) { const c = st.cam; c.p = add(c.p, [Math.sin(kt * 90) * shake * 0.12, Math.cos(kt * 77) * shake * 0.1, 0]); }
    }
    // ---------- 立体を かけない 端末 ----------
    function flat(g) {
      const cx = w / 2, cy = h * 0.56, R = Math.min(w * 0.4, h * 0.3), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fdcff'); q.addColorStop(0.45, '#dff6ff'); q.addColorStop(0.46, '#8fd47a'); q.addColorStop(1, '#5fae5a'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      ell(g, cx, cy + R * 0.16, R * 1.16, R * 0.86, '#b8383d'); ell(g, cx, cy, R * 1.16, R * 0.86, '#e5484d'); ell(g, cx, cy, R, R * 0.72, '#f1e2b8', '#d8ad55', 6); ell(g, cx + run.spot.x * R * 0.6, cy, R * 0.18, R * 0.12, 'rgba(255,200,60,.7)', '#ffb21d', 3);
      const F = foe(), one = (i, av, sg) => { const f = run.f[i], G = f.g, C = T.AVCOL[av.c % 8], bx = cx + f.x * R * 0.12, by = cy + sg * R * 0.52, tx = cx + f.x * R * 0.6, ty = lerp(by - R * 0.62 * G, cy + (f.st === 'pin' ? -R * 0.12 : 0), f.d); g.lineCap = 'round'; g.strokeStyle = 'rgba(29,34,51,.8)'; g.lineWidth = R * 0.27 * G + 4; g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke(); g.strokeStyle = C[0]; g.lineWidth = R * 0.27 * G; g.stroke(); circ(g, tx, ty, R * 0.19 * G, C[0], '#1d2233', 2); circ(g, tx, ty + R * 0.05, R * 0.12 * G, C[1]); for (const s of [-1, 1]) circ(g, tx + s * R * 0.07 * G, ty - R * 0.03, R * 0.025 * G, '#1d2233'); };
      const top = run.f[0].st === 'held' ? 1 : 0; if (top) { one(0, env.kind || { c: 0 }, 1); one(1, F[2], -1); } else { one(1, F[2], -1); one(0, env.kind || { c: 0 }, 1); }
    }
    // ---------- 文字と ゲージ ----------
    function overlay(g) {
      const u = clamp(Math.min(w, h) / 24, 12, 24), top = topY(), F = foe(), bw = Math.min(w * 0.34, u * 12), bar = (x, y, W2, H2, f, col) => { rr(g, x, y, W2, H2, H2 / 2); g.fillStyle = 'rgba(12,32,52,.55)'; g.fill(); if (f > 0.01) { rr(g, x + 2, y + 2, Math.max(H2 - 4, (W2 - 4) * clamp(f, 0, 1)), H2 - 4, H2 / 2 - 2); g.fillStyle = col; g.fill(); } };
      for (const i of [0, 1]) { const f = run.f[i], x = i ? w / 2 + u * 2.6 : w / 2 - u * 2.6 - bw, big = f.g >= W.GMAX; bar(x, top + u * 1.05, bw, u * 0.7, (f.g - 1) / (W.GMAX - 1), big ? '#ffd24d' : i ? '#ff9a6a' : '#7fe0ff'); text(g, i ? L(F[0], F[1]) : two ? 'P1' : L('あなた', 'You'), x + bw / 2, top + u * 0.5, u * 0.76); text(g, big ? L('さいだい！', 'Full size!') : L('大きさ', 'Size'), x + bw / 2, top + u * 2.25, u * 0.6, { color: big ? '#ffd24d' : '#fff' }); for (let q = 0; q < W.WIN; q++) circ(g, w / 2 + (i ? 1 : -1) * (u * 0.75 + q * u * 0.95), top + u * 1.4, u * 0.36, q < run.wins[i] ? '#ffd24d' : 'rgba(12,32,52,.55)', '#fff', 1.6); }
      const hi = run.f.findIndex(f => f.st === 'held'); if (hi >= 0 && run.phase === 'fight') { const c = run.cnt / 3, y = w < h ? h * 0.76 : h * 0.56, X = w < h ? w / 2 : hi === 0 && !two ? w * 0.17 : w * 0.83; g.lineWidth = u * 0.55; g.lineCap = 'butt'; g.strokeStyle = 'rgba(12,32,52,.5)'; g.beginPath(); g.arc(X, y, u * 2, 0, TAU); g.stroke(); g.strokeStyle = hi === 0 && !two ? '#ff6a55' : '#ffd24d'; g.beginPath(); g.arc(X, y, u * 2, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(c, 0, 1)); g.stroke(); text(g, String(Math.min(3, Math.floor(run.cnt) + 1)), X, y, u * 1.9);
        bar(X - u * 5.5, y + u * 2.65, u * 11, u * 0.75, run.f[hi].esc, '#7be0a0'); text(g, hi === 0 && !two ? L('左右に ふって ぬけだす', 'Rock to escape') : L('ぬけだし', 'Escape'), X, y - u * 2.9, u * 0.85); if (hi === 0 || two) { const s = Math.sin(kt * 11) * u * 1.1; for (const q of [-1, 1]) text(g, q < 0 ? '◀' : '▶', X + q * u * 3.6 + (q * s > 0 ? s : 0), y, u * 1.7, { color: q * s > 0 ? '#ffd24d' : '#fff' }); } }
      if (guide > 0 && run.phase === 'fight' && hi < 0) { g.globalAlpha = Math.min(1, guide); text(g, L('ねかせておくと 大きくなる（光る ツボなら 2ばい）', 'Lying down makes you grow (twice as fast on the glowing spot)'), w / 2, h - Math.max(66, u * 4), Math.min(u * 0.85, w / 27)); g.globalAlpha = 1; }
      if (run.phase === 'ready' && !run.wins[0] && !run.wins[1] && !two) { text(g, L((run.match + 1) + '人め', 'Opponent ' + (run.match + 1)), w / 2, h * 0.3, u * 1.05); text(g, L(F[0], F[1]), w / 2, h * 0.3 + u * 1.9, u * 2); }
      // P1 は 自分の おさえた 場所が わかるように 小さな 輪
      for (const p of Object.values(ptr)) if (run.f[p.i].st !== 'held') { g.globalAlpha = 0.55; circ(g, p.x, p.y, u * 1.5, null, '#fff', 2.4); g.globalAlpha = 1; }
      for (const p of pops) { const k = Math.min(1, p.t / 0.1), e = p.t > 0.85 ? 1 - (p.t - 0.85) / 0.35 : 1, z = Math.min(u * 1.55 * p.big, w / Math.max(4, p.s.length * 1.02)); g.globalAlpha = Math.max(0, e); text(g, p.s, w / 2, h * p.y - p.t * 12, z * (1.6 - 0.6 * k), { color: p.col }); g.globalAlpha = 1; }
    }
  }
  V.thumb = env => venue(env, null); V.thumb3d = venue;
})(typeof window !== 'undefined' ? window : this);
