// ぽかぽか島スポーツ：アーチェリーの 会場（立体）。中身は sim-bow.js、土台は stage.js
(function (root) {
  'use strict';
  const V = root.SportsVenues = root.SportsVenues || {}, B = root.SportsBow, T = root.SportsStage, A = root.SportsArt; if (!B || !T) return;
  const { clamp, lerp, hex, mat, yawM, add, sub, mulS, nrm, mixV } = T, TAU = Math.PI * 2, { text, rr, circ } = A;
  const P = q => [q[0], q[1], -q[2]];     // 中身の 座標（奥が +）→ 絵の 座標（奥が -）
  const RINGS = ['#ffffff', '#ffffff', '#2b3040', '#2b3040', '#3aa0ff', '#3aa0ff', '#ff4b45', '#ff4b45', '#ffd23a', '#ffd23a'];
  const MESH = {
    bowTarget: mb => { T.w(mb, T.MT.straw, () => mb.lathe(0, 0, 0, [[0, -0.09], [1.06, -0.09], [1.1, -0.05], [1.1, 0.03], [1.04, 0.05], [0, 0.05]], hex('#d9b066'), 40)); T.w(mb, T.MT.cloth, () => { for (let i = 0; i < 10; i++) { const r = 1 - i / 10, y = 0.054 + i * 0.0016; mb.lathe(0, 0, 0, [[r, y], [0, y]], hex(RINGS[i]), 44); mb.lathe(0, 0, 0, [[r, y + 0.001], [r - 0.012, y + 0.001]], hex(i === 2 || i === 3 ? '#c8d0dc' : '#39415a'), 44); } }); },
    bowStand: mb => T.w(mb, T.MT.wood, () => { for (const s of [-1, 1]) mb.tube([[s * 0.35, 0.3, -0.16, 0.07], [s * 1.0, -2.0, 0.2, 0.07]], hex('#a56f3d'), 8); mb.tube([[0, 0.5, -0.2, 0.06], [0, -2.0, -1.1, 0.06]], hex('#8a5a30'), 8); mb.tube([[-0.8, -1.2, 0.1, 0.05], [0.8, -1.2, 0.1, 0.05]], hex('#8a5a30'), 8); }),
    bowArrow: mb => { T.w(mb, T.MT.wood, () => mb.tube([[0, 0, -0.85, 0.014], [0, 0, 0, 0.014]], hex('#e8c48a'), 6)); T.w(mb, T.MT.metal, () => mb.tube([[0, 0, 0, 0.024], [0, 0, 0.09, 0.003]], hex('#8fa9c4'), 6)); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, c = Math.cos(a), s = Math.sin(a), q = hex(k ? '#ff7a5c' : '#ffffff'); mb.tri([0, 0, -0.62], [c * 0.07, s * 0.07, -0.8], [0, 0, -0.84], q); mb.tri([0, 0, -0.62], [0, 0, -0.84], [c * 0.07, s * 0.07, -0.8], q); } },
    coco: mb => T.w(mb, T.MT.wood, () => { mb.ell(0, 0, 0, 1, 1.08, 1, hex('#8a5530'), 10, 14); for (const [x, y] of [[-0.25, 0.3], [0.25, 0.3], [0, -0.1]]) mb.ell(x, y, 0.92, 0.12, 0.13, 0.12, hex('#3a2415'), 5, 8); }),
    buoy: mb => { T.w(mb, T.MT.gloss, () => { mb.lathe(0, 0, 0, [[0, -0.7], [0.9, -0.5], [1, 0], [0.7, 0.5], [0.3, 1.0], [0, 1.05]], hex('#ff5a4a'), 22); mb.lathe(0, 0.1, 0, [[0.98, 0], [0.9, 0.22]], [1, 1, 1], 22); }); mb.ell(0, 1.15, 0, 0.2, 0.2, 0.2, [1.6, 1.4, 0.7], 6, 9); },
    bird: mb => T.w(mb, T.MT.metal, () => { mb.tube([[0, -5, 0, 0.09], [0, 0, 0, 0.07]], hex('#6b7686'), 8); mb.ell(0, 0.15, 0, 0.85, 0.42, 0.14, hex('#ffcf4a'), 8, 14); mb.ell(0.72, 0.55, 0, 0.3, 0.3, 0.13, hex('#ffcf4a'), 7, 12); mb.cone(1.0, 0.45, 0, 0.09, 0.2, hex('#ff8a3a'), 6, 0.01); mb.tri([-0.6, 0.2, 0], [-1.5, 0.85, 0.05], [-1.3, 0.0, 0], hex('#ff8a3a')); mb.tri([-0.6, 0.2, 0], [-1.3, 0.0, 0], [-1.5, 0.85, 0.05], hex('#ff8a3a')); }),
    balloon: mb => { T.w(mb, T.MT.cloth, () => { mb.lathe(0, 0, 0, [[0.1, -1.1], [0.5, -0.8, hex('#ffd24d')], [0.98, -0.1, hex('#ff8a6b')], [1, 0.25, hex('#ffffff')], [0.75, 0.8, hex('#ff8a6b')], [0, 1.1, hex('#ffd24d')]], hex('#ff8a6b'), 26); }); T.w(mb, T.MT.wood, () => mb.box(0, -1.7, 0, 0.34, 0.28, 0.34, hex('#a56f3d'))); for (const [x, z] of [[-0.14, 0], [0.14, 0]]) mb.tube([[x * 2.2, -0.9, z, 0.012], [x, -1.56, z, 0.012]], hex('#6b4a2a'), 5); },
    pier: mb => T.w(mb, T.MT.wood, () => { for (let i = 0; i < 22; i++) mb.box(0, 0, -i * 0.92, 3.6, 0.14, 0.84, hex(i % 3 ? '#c99a62' : '#b98850'), 0.02); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { mb.cone(s * 1.7, -1.6, -i * 3.9, 0.14, 2.5, hex('#8a5f38'), 10, 0.13); } for (const s of [-1, 1]) mb.tube([0, 1, 2, 3, 4, 5].map(i => [s * 1.7, 0.72, -i * 3.9, 0.035]), hex('#e9dcc0'), 6); }),
    raft: mb => T.w(mb, T.MT.wood, () => { for (let i = 0; i < 7; i++) { const x = -1.8 + i * 0.6; mb.tube([[x, 0, -1.7, 0.29], [x, 0, 1.7, 0.29]], hex(i % 2 ? '#b98850' : '#c99a62'), 10); } for (const z of [-1.1, 1.1]) mb.box(0, 0.3, z, 4.1, 0.1, 0.22, hex('#8a5f38')); }),
    ribbon: mb => { T.w(mb, T.MT.paint, () => mb.cone(0, 0, 0, 0.035, 2.5, [1, 1, 1], 8, 0.03)); },
    wallb: mb => { T.w(mb, T.MT.wood, () => { for (let i = 0; i < 4; i++) mb.box(-0.75 + i * 0.5, 0.5, 0, 0.47, 1, 0.14, hex(i % 2 ? '#d8a268' : '#c68f55'), 0.02); }); T.w(mb, T.MT.paint, () => { for (const y of [0.12, 0.88]) mb.box(0, y, 0.09, 2.04, 0.05, 0.05, hex('#e5484d')); }); },
    bowBody: mb => { T.w(mb, T.MT.gloss, () => { const L = []; for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; L.push([0, u * 0.72, -0.24 * u * u + 0.04 * Math.pow(Math.abs(u), 6) * 3, 0.028 - 0.014 * Math.abs(u)]); } mb.tube(L, hex('#e8573a'), 8); }); T.w(mb, T.MT.wood, () => mb.tube([[0, -0.12, 0.005, 0.036], [0, 0.12, 0.005, 0.036]], hex('#6b4226'), 8)); },
  };
  // 場ごとの けしき
  function place(run, s) {
    const c = B.cfg(run, s), pr = [], g = T.meadow({ w: s === 1 || s === 3 ? 16 : 34, d: s === 1 || s === 3 ? 10 : c.d + 16 }), day = s === 3 ? 'dusk' : 'noon', sea = s === 1 || s === 3; let k = run.seed % 97; const r = () => { k = (k * 73 + 41) % 997; return k / 997; };
    if (!sea) for (let i = 0; i < 9; i++) { const sd = i % 2 ? 1 : -1, z = -6 - i * (c.d + 8) / 9; pr.push(['palm', sd * (9 + r() * 9), -0.05, z, r() * 6, 0.9 + r() * 0.5]); if (i % 3) pr.push(['bush', sd * (6 + r() * 12), 0, z - 3, r() * 6, 0.8 + r() * 0.8]); }
    else for (let i = 0; i < 4; i++) pr.push(['palm', (i % 2 ? 1 : -1) * (7 + r() * 5), -0.05, 2 - r() * 7, r() * 6, 1 + r() * 0.4]);
    if (s === 0 || s === 2) { pr.push(['hut', -11, 0, -7, 0.7, 1.05]); for (const x of [-9, -4.8, 4.8, 9]) pr.push(['flag', x, 0, -c.d - 4, 0, 1]); pr.push(['bunting', -6.9, 3.1, -c.d - 4, 0, 0.7], ['bunting', 6.9, 3.1, -c.d - 4, 0, 0.7]); }
    pr.push(['palm', 4.1, -0.05, -24, 0, 1]);
    for (let i = 0; i < 7; i++) pr.push(['cloud', -120 + i * 42 + r() * 20, 26 + r() * 22, -150 - r() * 60, r(), 3 + r() * 3]);
    pr.push(['boat', sea ? 26 : 40, -1.3, -78, 0.5, 2.4], ['boat', -44, -1.3, -100, -0.7, 2.2]);
    if (s === 1) for (let i = 0; i < Math.ceil((c.d + 2) / 20); i++) pr.push(['pier', 0, -0.12, -3 - i * 20.2, 0, 1]);
    if (s === 3) pr.push(['raft', 0, -1.15, -c.d, 0, 1.6]);
    if (s === 2) { g.push({ surf: 'grass', p: [c.x, c.y - c.R - 1.2 - 14, -c.d - 3], r: 14.6, bare: 1 }); }
    if (s === 1) g.push({ surf: 'sand', p: [0, -1.9, -c.d - 5], h: [9, 1.4, 6], rr: 1.2 });
    return { day, ground: g, props: pr };
  }
  V.archery3d = function (env, st) {
    const L = env.L; let w = 300, h = 400, run = null, S = 'ready', t = 0, hold = 0, aim = [0, 0], ptr = null, last = null, kt = 0, tc = 0, shot = null, ft = 0, rest = 0, pops = [], keys = {}, stuck = [], sIdx = -1, intro = 0, cheer = 0;
    for (const k in MESH) st.mesh(k, MESH[k], k === 'bowArrow' || k === 'bird' ? { two: 1 } : null);
    const cfg = () => B.cfg(run, sIdx), tgt = () => P(B.target(run, sIdx, tc)), idx = () => Math.min(run.i - (S === 'fly' ? 1 : 0), 11); // 飛んでいる あいだは その矢の 風
    function enter(s) { sIdx = s; st.load(place(run, s)); stuck = []; intro = 2.1; aim = [Math.atan2(cfg().x, cfg().d), Math.atan2(cfg().y - B.EYE, cfg().d)]; S = 'intro'; env.sfx('select'); env.status(L((s + 1) + 'つめの場：' + cfg().ja + '（' + cfg().d + 'm）', 'Range ' + (s + 1) + ': ' + cfg().en + ' (' + cfg().d + ' m)')); }
    function start() { pend = null; run = B.newRun(env.diff, env.seed, env.opts); tc = 0; pops = []; enter(0); hud(); }
    function hud() { env.hud(L('ほん ', 'Arrow ') + Math.min(run.i + 1, 12) + '/12  ' + L('てん ', 'Pts ') + run.total); }
    let pend = null; // しょうかいや けっかを とばした 指は、そのまま 弓を 引く 指になる
    const ready = () => { S = 'ready'; hold = 0; env.status(L('おさえて ひきしぼり、うごかして ねらい、はなして うつ', 'Hold to draw, move to aim, release to shoot')); if (pend) { ptr = pend.id; last = [pend.x, pend.y]; pend = null; S = 'draw'; } };
    const eyeCam = () => { const c = cfg(), T0 = [c.x, c.y, -c.d], fov = clamp(c.R * 9.5 / c.d, 0.2, 0.52); return { p: [0.02, B.EYE + 0.1, 0.2], at: [T0[0] * 0.75 + Math.tan(aim[0]) * c.d * 0.25, lerp(T0[1], B.EYE + Math.tan(aim[1]) * c.d, 0.25) - (st.low ? 0 : 0.1), -c.d], fov }; };
    function loose() { if (S !== 'draw') return; if (hold < 0.18) { S = 'ready'; hold = 0; return; } const sw = B.sway(run, hold); shot = B.shoot(run, aim[0] + sw[0], aim[1] + sw[1], hold, tc); S = 'fly'; ft = 0; env.noise(0.12, { vol: 0.08, freq: 2400 }); env.tone(170, 0.2, { type: 'triangle', vol: 0.09, slide: 60 }); env.buzz(12); }
    function land() {
      const q = P([shot.x, shot.y, shot.z]), rg = shot.ring || 0; S = 'result'; rest = shot.hit === 'target' ? 1.45 : 1.2; let m, col = '#fff';
      if (shot.hit === 'target') { stuck.push({ dx: shot.dx, dy: shot.dy, a: Math.atan2(shot.path[shot.path.length - 1][1] - shot.path[Math.max(0, shot.path.length - 6)][1], 2.5) }); m = shot.x10 ? L('ど真ん中 10点！', 'Dead centre! 10') : rg + L('点', ''); col = rg >= 9 ? '#ffd24d' : '#fff'; env.noise(0.08, { vol: 0.16, freq: 500 }); env.tone(rg >= 9 ? 880 : rg >= 6 ? 620 : 440, 0.16, { type: 'triangle', vol: 0.1 }); if (rg >= 9) { env.tone(1320, 0.22, { type: 'triangle', vol: 0.08, delay: 0.1 }); st.burst(q, { n: 26, v: 3.4, size: 0.2 }); cheer = 1; } if (shot.x10) { env.stat('bulls'); env.highlight(L('ど真ん中！', 'BULLSEYE!')); } env.buzz(rg >= 9 ? 24 : 10); }
      else if (shot.hit === 'fruit') { m = L('かくしもの 発見！ 10点', 'Hidden prize! 10'); col = '#ffd24d'; st.burst(q, { n: 40, v: 5, size: 0.3 }); env.sfx('win'); env.buzz(30); cheer = 1; }
      else { m = shot.hit === 'wall' ? L('板に ささった！', 'Into the board!') : shot.hit === 'sea' ? L('ぽちゃん…', 'Splash…') : L('はずれ', 'Miss'); if (shot.hit === 'sea') { st.burst(q, { n: 18, v: 2, up: 4, cols: ['#ffffff', '#bfeaff'], size: 0.25 }); env.noise(0.3, { vol: 0.08, freq: 900 }); } else env.noise(0.1, { vol: 0.12, freq: 300 }); cheer = -1; }
      pops = [{ txt: m, t: 0, col }]; hud(); env.status(m);
      if (run.i % 3 === 0 && run.shots.slice(-3).every(x => x.score === 10)) { pops.push({ txt: L('3本とも 10点！', 'Three tens!'), t: -0.4, col: '#7fe0ff' }); }
    }
    return {
      gl: true, start, resize(a, b) { w = a; h = b; }, get run() { return run; }, get state() { return S; }, get aim() { return aim; }, set aim(v) { aim = v; }, get tc() { return tc; },
      down(x, y, id) { if (S === 'intro') { intro = 0; pend = { id, x, y }; return; } if (S === 'result' && rest < 0.8) { rest = 0; pend = { id, x, y }; return; } if (S !== 'ready') return; ptr = id; last = [x, y]; S = 'draw'; hold = 0; env.noise(0.25, { vol: 0.03, freq: 700 }); },
      move(x, y, id) { if (pend && pend.id === id) { pend.x = x; pend.y = y; } if (S !== 'draw' || ptr !== id) return; const f = eyeCam().fov / h * env.set.sens * 0.95; aim[0] = clamp(aim[0] + (x - last[0]) * f, -0.5, 0.5); aim[1] = clamp(aim[1] - (y - last[1]) * f, -0.15, 0.6); last = [x, y]; },
      up(x, y, id) { if (pend && pend.id === id) pend = null; if (S === 'draw' && ptr === id) { ptr = null; loose(); } },
      key(code, down) { keys[code] = down; if (code === 'Space' || code === 'Enter') { if (down && S === 'intro') intro = 0; else if (down && S === 'ready') { S = 'draw'; hold = 0; } else if (!down && S === 'draw') loose(); } },
      update(dt) {
        if (!run) return; kt += dt; if (S !== 'result') tc += dt; st.update(dt); for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1.5); cheer *= Math.exp(-dt * 1.2);
        if (S === 'intro') { intro -= dt; if (intro <= 0) ready(); } else if (S === 'draw') { hold += dt; const v = eyeCam().fov * 0.5 * dt; if (keys.ArrowLeft) aim[0] -= v; if (keys.ArrowRight) aim[0] += v; if (keys.ArrowUp) aim[1] += v; if (keys.ArrowDown) aim[1] -= v; }
        else if (S === 'fly') { ft += dt * 0.92; if (ft >= shot.t) land(); }
        else if (S === 'result') { rest -= dt; if (rest <= 0) { if (run.done) { S = 'over'; env.done({ score: B.final(run), detail: { x10: run.shots.filter(q => q.x10).length } }); } else if (B.stageOf(run) !== sIdx) enter(B.stageOf(run)); else ready(); } }
      },
      draw(g, dt) {
        if (!run) return; dt = dt || 0.016; const c = cfg(), Tp = tgt(), i = idx(), wd = run.wind[i]; st.begin();
        st.put('bowTarget', mat(Tp, [0, 1, 0.0001], [0, 0, 1], [c.R, 1, c.R])); if (sIdx !== 2 && c.y < 2.4) st.put('bowStand', mat([Tp[0], c.y, Tp[2]], [0, 0, 1], [0, 1, 0], [c.R, (c.y + (sIdx === 3 ? 0.75 : 0)) / 2, c.R]));
        else { st.seg([Tp[0] - 0.35, Tp[1] - c.R, Tp[2] - 0.12], [Tp[0] - 0.6, Tp[1] - c.R - 3.4, Tp[2] - 0.4], 0.09, '#a56f3d', 'limb'); st.seg([Tp[0] + 0.35, Tp[1] - c.R, Tp[2] - 0.12], [Tp[0] + 0.6, Tp[1] - c.R - 3.4, Tp[2] - 0.4], 0.09, '#a56f3d', 'limb'); }
        if (c.mv && sIdx !== 2) { st.seg([c.x - c.mv[0] - 1.3, c.y - c.R - 0.12, -c.d - 0.25], [c.x + c.mv[0] + 1.3, c.y - c.R - 0.12, -c.d - 0.25], 0.06, '#e9eef5', 'limb'); }
        for (const q of stuck) st.put('bowArrow', mat([Tp[0] + q.dx, Tp[1] + q.dy, Tp[2] + 0.02], [0, Math.sin(q.a), -Math.cos(q.a)], [0, 1, 0], 1.15));
        if (c.fruit && !run.found[sIdx]) { const F = c.fruit, y = F[2] + (F[0] === 'balloon' || F[0] === 'buoy' ? Math.sin(kt * 0.9) * 0.14 : 0); st.put(F[0], yawM([F[1], y, -F[3]], F[0] === 'bird' ? Math.sin(kt * 0.7) * 0.5 : 0.3, F[4])); }
        if (c.wall) { const X = B.wallX(run, sIdx, tc); st.put('wallb', yawM([X, c.wall[2], -c.wall[0]], 0, [c.wall[4], c.wall[3] - c.wall[2], 1])); }
        // 風のリボン：手前・まんなか・奥で 風が ちがう
        for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const z = -c.d * (0.22 + k * 0.33), x = sd * (sIdx === 1 ? 1.75 : 2.6 + k * 0.5), y0 = sIdx === 3 && k ? -0.9 : 0, W = wd[k], f = clamp(W / 5, -1, 1); st.put('ribbon', yawM([x, y0, z], 0, 1)); let a = [x, y0 + 2.45, z]; for (let j = 0; j < 5; j++) { const ph = kt * (3 + Math.abs(W)) - j * 0.9 + k, b = add(a, mulS(nrm([f * 1.4 + 0.02, -(1 - Math.abs(f)) * 1.1 + Math.sin(ph) * 0.24, Math.cos(ph) * 0.18]), 0.3)); st.seg(a, b, 0.05 - j * 0.005, j % 2 ? '#ffffff' : '#ff6a55', 'limb'); a = b; } }
        const gl = kt * 0.25; for (let k = 0; k < 4; k++) st.put('gull', mat([Math.cos(gl + k * 1.7) * (18 + k * 5), 11 + k * 1.6 + Math.sin(kt + k), -46 + Math.sin(gl + k * 1.7) * 18], [-Math.sin(gl + k * 1.7), 0, Math.cos(gl + k * 1.7)], null, 1), { df: [Math.sin(kt * 7 + k * 2) * 0.55, 0, 0, 0] });
        // 射手
        const dr = S === 'draw' ? B.power(hold) : 0, dk = clamp((dr - 0.45) / 0.55, 0, 1), first = S === 'draw', yw = Math.PI - (S === 'intro' ? 0 : aim[0]), up = S === 'draw' || S === 'fly' || S === 'ready';
        if (!first) { const bw = [0.02 + 0.5, 1.12, 0.34], cz = cheer; const o = st.athlete({ av: env.kind, p: [-0.42, 0, 0.5], yaw: up ? yw - Math.PI / 2 * 0.9 : yw, hip: 0.4, hL: cz > 0.35 ? [0.38, 1.4 + Math.sin(kt * 14) * 0.08, 0.1] : up ? bw : [0.36, 0.55, 0.12], hR: cz > 0.35 ? [-0.38, 1.4 + Math.cos(kt * 14) * 0.08, 0.1] : up ? [0.02, 1.08, 0.3] : [-0.34, 0.5, 0.1], look: up ? [0.95, 0.03] : [0, 0], fL: [0.22, 0, 0], fR: [-0.2, 0, 0], mouth: cz > 0.35 ? 1 : cz < -0.35 ? 3 : 0, lean: [cz < -0.35 ? 0.16 : 0, 0] });
          const hd = o.hands[0]; st.put('bowBody', mat(hd, up ? [Math.sin(aim[0]), 0.02, -Math.cos(aim[0])] : [0.2, -0.3, -1], [0, 1, 0], 1)); }
        // カメラ
        if (S === 'intro') { const u = clamp(1 - intro / 2.1, 0, 1), e = u * u * (3 - 2 * u); st.look({ p: mixV([c.x + 5.5, c.y + 2.6, -c.d + 9], [1.6, 2.3, 4.6], e), at: mixV([c.x, c.y, -c.d], [0.1, 1.5, -6], e), fov: 0.85 }, dt, 0); }
        else if (S === 'ready' || S === 'over') st.look({ p: [w < h ? 0.55 : 1.25, 2.05, w < h ? 4.6 : 3.9], at: [c.x * 0.4 + (w < h ? -0.35 : 0.1), 1.35 + c.y * 0.12, -9], fov: 0.72 }, dt, 5);
        else if (S === 'draw') st.look(eyeCam(), dt, 11);
        else if (S === 'fly') { const pp = shot.path, k = clamp(Math.floor(ft * 120), 1, pp.length - 1), a = P(pp[k]), b = P(pp[Math.max(0, k - 4)]), f = nrm(sub(a, b)); st.put('bowArrow', mat(a, f, [0, 1, 0], 1.5)); st.look({ p: add(add(a, mulS(f, -3.4)), [0.35, 0.55, 0]), at: add(a, mulS(f, 6)), fov: 0.95 }, dt, 14); }
        else if (S === 'result') { const q = shot.hit === 'target' ? Tp : P([shot.x, shot.y, shot.z]); if (shot.hit !== 'target' && shot.hit !== 'sea' && shot.hit !== 'fruit') st.put('bowArrow', mat(q, nrm(sub(P(shot.path[shot.path.length - 1]), P(shot.path[Math.max(0, shot.path.length - 5)]))), [0, 1, 0], 1.3)); st.look({ p: add(q, [c.R * 0.9, 0.5 + c.R * 0.3, c.R * 2.6 + 1.2]), at: q, fov: 0.75 }, dt, 7); }
        if (S === 'draw') { // 目の前の 弓
          const f = nrm(sub(st.cam.at, st.cam.p)), r = nrm(T.cross(f, [0, 1, 0])), u = T.cross(r, f), k = Math.tan(st.cam.fov / 2) / 0.42, O = (x, y, z) => add(add(add(st.cam.p, mulS(r, x * k)), mulS(u, y * k)), mulS(f, z)), shk = Math.sin(kt * 40) * 0.0015 * Math.max(0, hold - 4), c0 = O(0.31 + shk, -0.15, 1.15), tp = O(0.31, 0.25, 1.05), bt = O(0.31, -0.55, 1.05), nk = O(0.24 + shk, -0.15 - dk * 0.02, 1.02 - dk * 0.42);
          st.put('bowBody', mat(c0, f, add(u, mulS(r, 0.16)), [0.62 * k, 0.56 * k, 0.62 * k]), { ns: 1 }); st.seg(tp, nk, 0.0024 * k, '#f4f0e0'); st.seg(bt, nk, 0.0024 * k, '#f4f0e0'); st.put('bowArrow', mat(O(0.292, -0.142, 1.34), nrm(sub(O(0.292, -0.142, 1.34), nk)), u, [0.75 * k, 0.75 * k, 0.9]), { ns: 1 }); st.put('furball', mat(O(0.325, -0.17, 1.12), f, u, 0.05 * k), { tint: T.AVCOL[(env.kind && env.kind.c | 0) % 8][1], ns: 1 });
        }
        st.render(kt, S === 'fly' || S === 'result' ? { p: st.cam.at, r: 6 } : { p: [0, 0.5, -2], r: 9 }); st.adapt(dt * 1000);
        overlay(g, c, wd, dk);
      },
    };
    function overlay(g, c, wd, dk) {
      g.clearRect(0, 0, w, h); const u = clamp(Math.min(w, h) / 24, 12, 24), at2 = (yaw, pitch) => st.project([Math.tan(yaw) * c.d, B.EYE + Math.tan(pitch) * c.d / Math.cos(yaw), -c.d]);
      if (S === 'draw') { const sw = B.sway(run, hold), q = at2(aim[0] + sw[0], aim[1] + sw[1]); if (q && run.variant !== 'rounds') { const R = lerp(u * 3.4, u * 1.05, dk), bad = hold > 4, col = bad ? '#ff5a4a' : dk > 0.98 ? '#ffd24d' : '#fff';
          for (const [cc, lw] of [['rgba(10,24,40,.55)', 5], [col, 2.4]]) { g.strokeStyle = cc; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(q.x, q.y, R, 0, TAU); for (let k = 0; k < 4; k++) { const a = k * TAU / 4; g.moveTo(q.x + Math.cos(a) * R * 0.72, q.y + Math.sin(a) * R * 0.72); g.lineTo(q.x + Math.cos(a) * R * 1.28, q.y + Math.sin(a) * R * 1.28); } g.stroke(); } circ(g, q.x, q.y, 2.4, col);
          if (run.diff === 0 && dk > 0.6) { const f = B.fly(run, aim[0], aim[1], 1, tc, sIdx), e = st.project(P([f.x, f.y, f.z])); if (e) { g.setLineDash([5, 5]); g.strokeStyle = '#7fe0ff'; g.lineWidth = 2.6; g.beginPath(); g.arc(e.x, e.y, u * 0.62, 0, TAU); g.stroke(); g.setLineDash([]); } } } }
      if (S !== 'intro') { // 得点の ならび（4場×3本）
        const bw = Math.min(u * 1.5, w * 0.055), gap = 3, tot = bw * 12 + gap * 11 + 30, x0 = w / 2 - tot / 2, y0 = w < 620 ? 62 : 8; for (let k = 0; k < 12; k++) { const x = x0 + k * (bw + gap) + Math.floor(k / 3) * 10, fl = S === 'fly' ? 1 : 0, s = k < run.i - fl ? run.shots[k] : null, on = k === run.i - fl; /* 飛んでいる 矢の 点は 刺さってから */ rr(g, x, y0, bw, bw * 1.1, 5); g.fillStyle = s ? (s.score >= 9 ? '#ffd24d' : s.score ? 'rgba(255,255,255,.95)' : 'rgba(255,120,100,.85)') : 'rgba(12,32,52,.5)'; g.fill(); if (on) { g.strokeStyle = '#ffd24d'; g.lineWidth = 2.5; g.stroke(); } if (s) { g.fillStyle = '#1b2b3f'; g.font = '800 ' + Math.round(bw * 0.62) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.score || '×', x + bw / 2, y0 + bw * 0.58); } }
        // 風：3つの矢（手前→奥）
        const bx = w - u * 6.4, by = 8; rr(g, bx, by, u * 6, u * 3.1, 9); g.fillStyle = 'rgba(12,32,52,.55)'; g.fill(); text(g, L('風  手前 → 奥', 'Wind: near → far'), bx + u * 3, by + u * 0.62, u * 0.62); for (let k = 0; k < 3; k++) { const W = wd[k], cx = bx + u * (1.1 + k * 1.9), cy = by + u * 1.6, l = u * (0.25 + Math.min(1, Math.abs(W) / 6) * 0.6) * Math.sign(W || 1); g.strokeStyle = Math.abs(W) < 0.15 ? 'rgba(255,255,255,.5)' : Math.abs(W) > 3.5 ? '#ff9a7a' : '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - l, cy); g.lineTo(cx + l, cy); if (Math.abs(W) >= 0.15) { g.moveTo(cx + l - Math.sign(W) * 5, cy - 5); g.lineTo(cx + l, cy); g.lineTo(cx + l - Math.sign(W) * 5, cy + 5); } g.stroke(); text(g, Math.abs(W).toFixed(1), cx, cy + u * 0.95, u * 0.66); }
        text(g, c.d + 'm', w / 2, y0 + bw * 1.1 + u * 0.9, u * 0.85);
      } else { text(g, L((sIdx + 1) + 'つめの場', 'Range ' + (sIdx + 1)), w / 2, h * 0.2, u * 1.1); text(g, L(c.ja, c.en), w / 2, h * 0.2 + u * 2, u * 2); text(g, c.d + 'm', w / 2, h * 0.2 + u * 3.8, u * 1.2); }
      for (const p of pops) if (p.t > 0) { const k = Math.min(1, p.t / 0.12), e = p.t > 1.1 ? 1 - (p.t - 1.1) / 0.4 : 1; g.globalAlpha = Math.max(0, e); text(g, p.txt, w / 2, h * (p === pops[0] ? 0.27 : 0.4), u * 2.1 * (1.5 - 0.5 * k), { color: p.col }); g.globalAlpha = 1; }
    }
  };
})(typeof window !== 'undefined' ? window : this);
