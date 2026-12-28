// ぐるぐる星わたり：3つめの うみの 銀河（g18〜g23）の セクションと コース。window.GalaxyWorlds2（worlds.js の あと、levels.js より さきに 読む。node でも使える）
//   g18 うらおもて かるたの しま … ジャンプの たびに 床が うらがえる　g19 みかづき ロープウェイ … スカーフで つり手に つかまって とぶ
//   g20 みちひきの 水の まち … 水門を まわして 水の たかさを かえる
//   g22 ひとふでがきの しま（ほしくずで ひらく） … ゆかを 1かいずつ ふんで ぬりつぶす　g23 あさやけの みち（おわりの あと） … ならった ことの ぜんぶと、ボスの ゆめ
(function (root) {
  'use strict';
  const W1 = root.GalaxyWorlds || require('./worlds.js'), X = W1.sections, H = W1.help, { sinD, cosD, TAU, r3, down, foe, round, ringPosts, bossEnt, hearts, fin } = H;
  const cx = (a, r) => r3([cosD(a) * r, 0, 0])[0], sz = (a, r) => r3([sinD(a) * r, 0, 0])[0];

  // ================== うらがえる ふだ（かるたの しま） ==================
  // ふだの みち：あか（0）と あお（1）が かわるがわる。とぶたびに いれかわる。n＝まい数、zig＝ジグザグ、up＝のぼり
  X.cards = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 7, st = sp.st || 6.6, up = sp.up || 0; b.box(T + 'sa', P(0, 0, 0), [5, 1.5, 5], { rr: 0.4, surf: 'paper', m: M }); pts[T + 'pa'] = P(3.4, 2, 0); rt.push({ to: T + 'pa', tol: 0.8 }, { fsv: 0 }, { wait: 6 });
    let x = 4.6, z = 0, y = 0; for (let i = 0; i < n; i++) { const w = 1 - i % 2, t = sp.zig ? (i % 4 === 1 ? 1 : i % 4 === 3 ? -1 : 0) : 0; x += sp.zig && t ? st * 0.55 : st; z += t * st * 0.8; y += up; b.box(T + 't' + i, P(x, 1.0 + y, z), [sp.w || 2.5, 0.3, sp.w || 2.5], { rr: 0.12, surf: w ? 'cardr' : 'cardb', fs: w, gr: 7, m: M }); pts[T + 'p' + i] = { b: T + 't' + i, l: [0, 0.9, 0] }; ent(sp.orb && i === (n >> 1) ? 'orb' : 'coin', null, P(x, 2.7 + y, z), { id: T + 'c' + i }); rt.push({ to: T + 'p' + i, tol: 1.2, j: st + 0.4, once: 1, land: 1, max: 900 }); }
    const ex = x + 8.4; b.box(T + 'sb', P(ex, y, z), [5, 1.5, 5], { rr: 0.4, surf: 'paper', m: M }); pts[T + 'pe'] = P(ex - 3.4, 2 + y, z); rt.push({ to: T + 'pe', tol: 1.7, j: st + 1, once: 1, land: 1, max: 900 }); if (sp.lumi != null) { ent('lumi', T + 'sb', [3, 2.7, 3.4], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); }
    down(c, [ex / 2, y / 2, z / 2], [ex / 2 + 9, 46 + y, 24 + Math.abs(z)]); return { entry: { b: T + 'sa', l: [-3, 2, 0] }, endB: T + 'sb', endL: [2.6, 2.4, 0] };
  };
  // ふだの ろうか：歩いて わたる 長い ふだと、とばないと たおせない／とぶと 足もとが なくなる てき。いろの そろう ところまでは とばずに 歩く
  X.cardwalk = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, seg = sp.seg || 4; b.box(T + 'sa', P(0, 0, 0), [5, 1.5, 6], { rr: 0.4, surf: 'paper', m: M }); pts[T + 'pa'] = P(3.6, 2, 0); rt.push({ to: T + 'pa', tol: 0.8 }, { fsv: 0 }, { wait: 6 }); let x = 5.2, side = 1;
    for (let i = 0; i < seg; i++) { const w = 1 - i % 2, L = 5.4, z = side * 1.6; x += 2.4; for (let k = 0; k < 3; k++) { b.box(T + 't' + i + 'a' + k, P(x + 1.8 + k * 3.6, 1.0, z), [1.8, 0.3, 2.6], { rr: 0.08, surf: w ? 'cardr' : 'cardb', fs: w, gr: 7, m: M }); } pts[T + 'q' + i] = P(x + 1.6, 2, z); pts[T + 'r' + i] = P(x + 9.0, 2, z); const f = T + 't' + i + 'a1'; if (sp.foe !== 0) ent('walker', f, [0, 0.9, 1.2], { id: T + 'fw' + i, look: i % 2 ? 'fuda' : 'ori', l0: [0, 0.9, 0], ax: [0, 1, 0], flat: 1, w: 0, ph: 0, pat: { d: [0, 0, 1.7], T: 2.6 + i * 0.2 } }); ent('coin', null, P(x + 5.4, 2.3, z), { id: T + 'c' + i }); rt.push({ to: T + 'q' + i, tol: 1.3, j: 5.2, once: 1, land: 1, max: 900 }, { to: T + 'r' + i, tol: 1.0, max: 900 }); x += 2 * L; side = -side; }
    const ex = x + 7; b.box(T + 'sb', P(ex, 0, 0), [5, 1.5, 6], { rr: 0.4, surf: 'paper', m: M }); pts[T + 'pe'] = P(ex - 3.2, 2, 0); rt.push({ to: T + 'pe', tol: 1.8, j: 6, once: 1, land: 1, max: 900 }); down(c, [ex / 2, 0, 0], [ex / 2 + 9, 46, 22]); if (sp.orb) { ent('orb', T + 'sb', [0, 2.6, 3], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', T + 'sb', [3, 2.7, -4], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); }
    return { entry: { b: T + 'sa', l: [-3, 2, 0] }, endB: T + 'sb', endL: [2.6, 2.4, 0] };
  };
  // ふだの やま：まんなかの 柱の まわりを、1だんずつ とんで のぼる
  X.cardtower = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 10, R = 8.2, da = 0.64, gnd = T + 'gd'; b.cyl(gnd, P(0, 0, 0), 13, 1.2, { rr: 0.4, surf: 'paper', m: M }); b.box(T + 'tk', P(0, 10, 0), [2, 9, 2], { rr: 0.3, surf: 'paper', g: 0, gr: 4, m: M }); down(c, [0, 14, 0], [24, 40, 24]); let y = 0.4;
    for (let i = 0; i < n; i++) { const a = da * i - 0.4, w = 1 - i % 2; y += 1.9; if (!i) b.box(T + 't0', P(cx(a, R), 1.4, sz(a, R)), [2.2, 1.2, 2.2], { rr: 0.2, surf: 'paper', gr: 6, m: M }); else b.box(T + 't' + i, P(cx(a, R), y, sz(a, R)), [2.4, 0.3, 2.4], { rr: 0.12, surf: w ? 'cardr' : 'cardb', fs: w, gr: 6, m: M }); pts[T + 'p' + i] = { b: T + 't' + i, l: [0, i ? 0.9 : 1.8, 0] }; ent('coin', T + 't' + i, [0, i ? 1.6 : 2.4, 0], { id: T + 'c' + i }); if (!i) { pts[T + 'pa'] = P(cx(a, R) + 1.2, 1.8, sz(a, R) - 5); rt.push({ to: T + 'pa', tol: 0.9 }, { fsv: 0 }); } rt.push(Object.assign({ to: T + 'p' + i, tol: 1.2, j: 6.6, land: 1, hold: 1, max: 1500 }, i ? { gnd } : {})); }
    const a = da * n - 0.3; y += 1.4; b.box(T + 'sb', P(cx(a, 9), y, sz(a, 9)), [3.6, 1.2, 3.6], { rr: 0.3, surf: 'paper', m: M }); pts[T + 'pe'] = { b: T + 'sb', l: [0, 1.8, 0] }; rt.push({ to: T + 'pe', tol: 2.0, j: 7.4, land: 1, hold: 1, gnd, max: 1500 }); for (let i = 0; i < 2; i++) round(c, gnd, 'gr' + i, i ? 'fuda' : 'ori', [i ? 7 : -7, 1.8, 4], 3, { w: i ? 0.6 : -0.6 });
    if (sp.orb) { ent('orb', T + 'sb', [0, 2.4, 0], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', gnd, [-10, 2.4, -6], { id: T + 'lu', n2: sp.lumi }); rt.unshift(T + 'lu'); }
    return { entry: { b: gnd, l: [cx(-0.4, 10), 1.8, sz(-0.4, 10) - 2] }, endB: T + 'sb', endL: [1.4, 2.0, 1.4] };
  };
  // おふだ ぐん：紙の てきを ぜんぶ。床の はんぶんは 市松の ふだで、とぶと 穴の 場所が かわる
  X.cardfloor = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 4, q = 3; b.box(T + 'sa', P(-13, 0, 0), [4, 1.5, 6], { rr: 0.4, surf: 'paper', m: M }); b.box(T + 'sb', P(13.4, 0, 0), [4, 1.5, 6], { rr: 0.4, surf: 'paper', m: M }); b.box(T + 'un', P(0, -3.4, 0), [9.2, 1, 13], { rr: 0.4, surf: 'jelly', bnc: 17, m: M }); down(c, [0, 0, 0], [26, 46, 22]);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) b.box(T + 't' + i + k, P(-6.75 + i * 4.5, 1.0, -4.5 + k * 4.5), [2.25, 0.3, 2.25], { rr: 0.08, surf: (i + k) % 2 ? 'cardr' : 'cardb', fs: (i + k) % 2, gr: 6, m: M }); void q;
    for (let i = 0; i < n; i++) { const s = i % 2 ? T + 'sb' : T + 'sa'; round(c, s, 'fw' + i, i % 3 === 2 ? 'fuda' : 'ori', [0, 2.1, (i >> 1) * 5 - 2.5], 1.8, { w: i % 2 ? 0.7 : -0.7, ph: i, kg: T, gn: n }); }
    for (let i = 0; i < n; i += 2) rt.push({ smack: T + 'fw' + i, max: 2400 }); pts[T + 'px'] = P(-10, 2, 0); rt.push({ to: T + 'px', tol: 1 }, { bridge: T, max: 2400 }); for (let i = 1; i < n; i += 2) rt.push({ smack: T + 'fw' + i, max: 2400 });
    for (let i = 0; i < 4; i++) ent('coin', null, P(-6.75 + i * 4.5, 2.6, (i % 2 ? 1 : -1) * 2.2), { id: T + 'c' + i }); if (sp.orb) { ent('orb', T + 'sb', [2, 2.6, 0], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: T + 'sa', l: [-1.5, 2, 0] }, endB: T + 'sb', endL: [1.6, 2.4, 0], laneReq: 'sw' + T };
  };

  // ================== スカーフと みかづき（ロープウェイ） ==================
  // つり手の みち：足場は さいしょと さいご だけ。way は [x, y, z] の れつ
  X.hooks = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, way = sp.way || Array.from({ length: sp.n || 5 }, (_, i) => [13 + i * 11.5, 5.5 + (i % 2) * 2.5 + i * (sp.up || 0), sp.zig ? (i % 2 ? 6 : -6) : 0]), n = way.length, l = way[n - 1]; b.cyl(T + 'sa', P(0, 0, 0), 5.4, 1.5, { rr: 0.5, surf: 'moonr', m: M }); const ex = l[0] + 11, ey = l[1] - 6.4; b.cyl(T + 'sb', P(ex, ey, l[2]), 6.2, 1.5, { rr: 0.5, surf: 'moonr', m: M });
    down(c, [ex / 2, ey / 2 + 4, 0], [ex / 2 + 13, 48 + Math.abs(ey), 26 + (sp.zig ? 6 : 0)]); pts[T + 'pe'] = P(ex, ey + 2, l[2]);
    way.forEach((w, i) => { const mv = sp.mv && i % 3 === 1; if (mv) { b.sph(T + 'hb' + i, P(w[0], w[1] + 2.4, w[2]), 0.5, { surf: 'star', g: 0, gr: 3, m: M, mv: [{ t: 'lin', d: [0, 0, i % 2 ? -7 : 7], T: 5 }] }); ent('hook', T + 'hb' + i, [0, -2.4, 0], { id: T + 'h' + i }); } else { ent('hook', null, P(w[0], w[1], w[2]), { id: T + 'h' + i }); if (i % 2) b.sph(T + 'hb' + i, P(w[0], w[1] + 2.4, w[2]), 0.5, { surf: 'star', g: 0, gr: 3, m: M }); } ent('coin', null, i && !mv ? P(w[0] - 4, w[1] * 0.64 + way[i - 1][1] * 0.36 - 0.2, w[2] * 0.7 + way[i - 1][2] * 0.3) : P(w[0] - 4, w[1] - 0.8, w[2]), { id: T + 'c' + i }); rt.push({ hook: T + 'h' + i, nx: i < n - 1 ? T + 'h' + (i + 1) : T + 'pe', max: 1500 }); });
    for (let i = 0; i < (sp.owl || 0); i++) { const w = way[1 + i * 2 % (n - 1)]; ent('drift', null, P(w[0] + 5.5, w[1] - 0.5, w[2]), { id: T + 'ow' + i, look: 'moth', ax: [0, 1, 0], amp: 3.6, T: 3.2, ph: i }); }
    rt.push({ to: T + 'pe', tol: 5.0, land: 1, max: 900 }); if (sp.orb) { ent('orb', T + 'sb', [0, 2.6, 3], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', T + 'sb', [0, 2.8, 4.4], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } if (sp.foe) round(c, T + 'sb', 'fw', 'kagari', [0, 2.1, 0], 3.6, { w: 0.6 });
    return { entry: { b: T + 'sa', l: [-2.4, 2, 0] }, endB: T + 'sb', endL: [3.6, 2.4, -1] };
  };
  // たかい とう：つり手から つり手へ、上へ 上へ
  X.hooktower = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 5, gnd = T + 'gd'; b.cyl(gnd, P(0, 0, 0), 12, 1.4, { rr: 0.5, surf: 'moonr', m: M }); const top = 5 + n * 7.4; b.cyl(T + 'tk', P(0, top / 2, 0), 2.2, top / 2 - 1, { rr: 0.4, surf: 'roof', g: 0, gr: 3, m: M }); down(c, [0, top / 2, 0], [24, top / 2 + 34, 24]);
    for (let i = 0; i < n; i++) { const a = i * 1.25, R = 7; ent('hook', null, P(cx(a, R), 7 + i * 7.4, sz(a, R)), { id: T + 'h' + i }); ent('coin', null, P(cx(a, R), 4.4 + i * 7.4, sz(a, R)), { id: T + 'c' + i }); const lb = a + 0.55; b.cyl(T + 'l' + i, P(cx(lb, R + 1.6), 5.3 + i * 7.4, sz(lb, R + 1.6)), 2.5, 0.5, { rr: 0.3, surf: 'moonr', gr: 5, m: M }); pts[T + 'p' + i] = { b: T + 'l' + i, l: [0, 1.1, 0] }; rt.push({ hook: T + 'h' + i, nx: T + 'p' + i, max: 1500, r: 15 }); if (i < n - 1 || sp.orb) rt.push({ to: T + 'p' + i, tol: 1.5, land: 1, max: 700 }); }
    if (sp.lumi != null) { ent('lumi', gnd, [9, 2.6, -5], { id: T + 'lu', n2: sp.lumi }); rt.unshift(T + 'lu'); } const e = T + 'l' + (n - 1); for (let i = 0; i < 2; i++) round(c, gnd, 'fw' + i, 'kagari', [i ? 7 : -7, 2.0, 5], 2.6, { w: i ? 0.6 : -0.6 }); if (sp.orb) { ent('orb', e, [0, 1.9, 1], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: gnd, l: [9, 2.0, -3] }, endB: e, endL: [0.6, 1.5, 0] };
  };
  // やねの うえ：かわらの やねを、みかづきで とびこえる。ふくろうの たいまつに 注意
  X.roofs = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 4, ST = 19; for (let i = 0; i <= n; i++) { const x = i * ST, z = (i % 2) * 5, y = (i % 3) * 1.6; b.box(T + 's' + i, P(x, y, z), [4.6, 1.5, 6], { rr: 0.5, surf: 'roof', m: M }); if (i < n) { ent('hook', null, P(x + ST / 2, y + 7.2, z + 2.5 * (i % 2 ? -1 : 1)), { id: T + 'h' + i }); pts[T + 'p' + (i + 1)] = P(x + ST, ((i + 1) % 3) * 1.6 + 2, ((i + 1) % 2) * 5); rt.push({ hook: T + 'h' + i, nx: T + 'p' + (i + 1), max: 1500 }, { to: T + 'p' + (i + 1), tol: 3.6, land: 1, max: 700 }); ent('coin', null, P(x + ST / 2, y + 4.8, z), { id: T + 'c' + i }); } if (i && i < n) round(c, T + 's' + i, 'fw' + i, i % 2 ? 'kagari' : 'okebo', [0, 2.1, 0], 2.7, Object.assign({ w: i % 2 ? 0.55 : -0.55, ph: i }, i % 2 ? {} : { arm: 'hop', hop: { T: 2.4, h: 1.7 } })); }
    down(c, [n * ST / 2, 0, 0], [n * ST / 2 + 14, 50, 26]); if (sp.orb) { ent('orb', T + 's' + n, [0, 2.6, 3], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', T + 's' + n, [2, 2.8, -4], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); }
    return { entry: { b: T + 's0', l: [-2.6, 2, 0] }, endB: T + 's' + n, endL: [2.4, 2.4, 0] };
  };

  // ================== しおの みちひき（水の まち） ==================
  const water = (c, ctr, h, dep, o) => { const { b, T, P, M } = c, k = (o && o.k) || ''; b.zone({ s: 'box', c: P(ctr[0], ctr[1] + dep / 2 - 30, ctr[2]), h: [h[0], 30 + dep / 2, h[1]], m: 'swim', ms: M, fl: { g: T, d: [0, -dep, 0] }, wt: 1 }); void k; };
  // 水門：水を いれると いかだが うかんで 高い 岸へ。ぬくと 底の 道が 出る。lock＝だんすう
  X.lock = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, dep = 7; b.box(T + 'fl', P(9, -8, 0), [19, 1, 8], { rr: 0.2, surf: 'canal', m: M }); b.box(T + 'sa', P(-6, -2.4, 0), [4, 4.6, 8], { rr: 0.3, surf: 'brick', m: M }); b.box(T + 'sb', P(25, -2.4 + (sp.up || 0), 0), [4, 4.6 + (sp.up || 0), 8], { rr: 0.3, surf: 'brick', m: M }); [-1, 1].forEach(s => b.box(T + 'w' + (s + 1), P(9.5, -3.4, s * 8.6), [19, 5.4, 0.7], { rr: 0.2, surf: 'brick', g: 0, gr: 4, m: M })); down(c, [9.5, 0, 0], [26, 40, 16]);
    water(c, [9.5, 1.4 - dep, 0], [12, 8.4], dep); ent('valve', T + 'sa', [2.0, 5.4, 4.5], { id: T + 'v0', grp: T }); ent('valve', T + 'fl', [-2, 1.9, -5.5], { id: T + 'v1', grp: T });
    const f = { g: T, d: [0, -dep, 0] }; for (let i = 0; i < 3; i++) { const x = 2.2 + i * 7.2; b.box(T + 'r' + i, P(x, (sp.key ? 1.0 : 1.4) + (sp.up ? 0.5 : 0), (i % 2 ? 1 : -1) * 2), [2.2, 0.4, 2.2], { rr: 0.2, surf: 'stage', gr: 6, m: M, fl: f }); pts[T + 'p' + i] = { b: T + 'r' + i, l: [0, 1.0, 0] }; ent('coin', T + 'r' + i, [0, 1.8, 0], { id: T + 'c' + i }); }
    if (sp.key) { ent('lantern', T + 'fl', [0.4, 2.0, -3.6], { id: T + 'la', grp: T }); pts[T + 'pd'] = P(5.8, -4, 1.6); pts[T + 'pd2'] = P(5.8, -5.6, -4.4); rt.push({ valve: T + 'v0', v: 1 }, { to: T + 'pd', tol: 2.6, max: 1200 }, { to: T + 'pd2', tol: 1.4, max: 900 }, { to: T + 'la', max: 1500 }); if (sp.lumi != null) { ent('lumi', T + 'fl', [9, 2.2, 5], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } rt.push({ valve: T + 'v1', v: 0 }, { to: T + 'q0', swim: 1, tol: 1.8, max: 1200 }, { to: T + 'p0', swim: 1, tol: 1.4, max: 1800 }); pts[T + 'q0'] = P(5.8, 0.8, -3); } else rt.push({ to: T + 'p0', tol: 1.3, j: 6, land: 1, max: 900 });
    for (let i = 1; i < 3; i++) rt.push({ to: T + 'p' + i, tol: 1.3, j: 6.6, land: 1, max: 900 }); pts[T + 'pe'] = { b: T + 'sb', l: [-2, 5.4 + (sp.up || 0), 0] }; rt.push({ to: T + 'pe', tol: 1.8, j: 6.4, land: 1, max: 1500 }); for (let i = 0; i < (sp.fish || 0); i++) round(c, T + 'fl', 'fw' + i, i % 2 ? 'kaniko' : 'tanishi', [-6 + i * 7, 1.6, 0], 3, { w: 0.6, ph: i });
    if (sp.orb) { ent('orb', T + (sp.key ? 'fl' : 'sb'), sp.key ? [10.5, 2.2, 2.8] : [0, 5.8 + (sp.up || 0), 4], { id: T + 'o' }); if (sp.key) rt.splice(4, 0, T + 'o'); else rt.push(T + 'o'); }
    return Object.assign({ entry: { b: T + 'sa', l: [-1.6, 5.2, 0] }, endB: T + 'sb', endL: [1.8, 5.6 + (sp.up || 0), 0] }, sp.key ? { laneReq: 'lanterns' + T } : {});
  };
  // 水ぎわの かいだん：水が ひくいと 上の 段に とどかず、高いと 下の 門が くぐれない。1かい 入れて、1かい ぬく
  X.floodgate = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, dep = 9, f = { g: T, d: [0, dep, 0] }; b.box(T + 'fl', P(14, -1, 0), [24, 1, 8], { rr: 0.2, surf: 'canal', m: M }); b.box(T + 'wl', P(14, 9.4, 0), [1, 7.0, 8], { rr: 0.2, surf: 'brick', g: 0, gr: 4, m: M }); [-1, 1].forEach(s => b.box(T + 'w' + (s + 1), P(14, 5, s * 8.6), [24, 6, 0.7], { rr: 0.2, surf: 'brick', g: 0, gr: 4, m: M })); down(c, [14, 6, 0], [32, 44, 16]); b.box(T + 'lb', P(-9, 9, 0), [3.6, 1, 7], { rr: 0.3, surf: 'brick', m: M }); b.box(T + 'hi', P(38, 8.4, 0), [4, 1.2, 7], { rr: 0.3, surf: 'brick', m: M });
    b.zone({ s: 'box', c: P(14, 0.4 - 30, 0), h: [24, 30, 8.4], m: 'swim', ms: M, fl: { g: T, d: [0, dep, 0] }, wt: 1 }); ent('valve', T + 'fl', [-16, 1.9, 5], { id: T + 'v0', grp: T }); ent('valve', T + 'lb', [0.6, 1.9, 3], { id: T + 'v1', grp: T }); ent('valve', T + 'fl', [9, 1.9, 5], { id: T + 'v2', grp: T });
    for (let i = 0; i < 2; i++) { b.box(T + 'r' + i, P(i ? 28 : -4, 0.6, 0), [2.4, 0.4, 2.4], { rr: 0.2, surf: 'stage', gr: 6, m: M, fl: f }); pts[T + 'p' + i] = { b: T + 'r' + i, l: [0, 1.0, 0] }; } ent('crystal', T + 'lb', [-1.4, 2.4, 0], { id: T + 'cy' }); pts[T + 'g'] = P(21, 1, 0); pts[T + 'q0'] = P(0, 8.9, 0); pts[T + 'q1'] = P(23.4, 8.9, 0); pts[T + 'pe'] = P(36.6, 10.4, 0); for (let i = 0; i < 5; i++) ent('coin', T + 'fl', [-10 + i * 6, 2.5, 0], { id: T + 'c' + i });
    if (sp.lumi != null) { ent('lumi', T + 'lb', [-1.4, 2.4, -4], { id: T + 'lu', n2: sp.lumi }); rt.push({ valve: T + 'v0', v: 1 }, { to: T + 'q0', swim: 1, tol: 1.8, max: 1200 }, { to: T + 'p0', swim: 1, tol: 1.4, max: 1800 }, { to: T + 'lu', j: 5, max: 1500 }, { valve: T + 'v1', v: 0 }); }
    rt.push({ to: T + 'g', tol: 2, max: 1500 }, { valve: T + 'v2', v: 1 }, { to: T + 'q1', swim: 1, tol: 1.8, max: 1200 }, { to: T + 'p1', swim: 1, tol: 1.4, max: 2400 }, { to: T + 'pe', tol: 1.8, j: 6.4, land: 1, max: 1500 }); for (let i = 0; i < (sp.fish == null ? 2 : sp.fish); i++) round(c, T + 'fl', 'fw' + i, i % 2 ? 'kaniko' : 'tanishi', [-2 + i * 13, 1.6, -2], 3, { w: 0.6, ph: i }); if (sp.orb) { ent('orb', T + 'hi', [0, 2.5, 3], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: T + 'fl', l: [-20, 1.6, 0] }, endB: T + 'hi', endL: [1.6, 2.2, 0] };
  };
  // 水車：まわる 水車の 板に のって 上へ
  X.wheel = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, R = 8, n = 6; b.box(T + 'sa', P(0, 0, 0), [5, 1.5, 6], { rr: 0.4, surf: 'brick', m: M }); b.cyl(T + 'hb', P(14, 8, 0), 2.2, 2.0, { rr: 0.3, surf: 'stage', rot: [Math.PI / 2, 0, 0], g: 0, gr: 4, m: M }); for (let i = 0; i < n; i++) { const a = i / n * TAU; b.box(T + 'k' + i, P(14 + cx(a, R), 8 + sz(a, R), 0), [1.9, 0.35, 2.6], { rr: 0.15, surf: 'stage', gr: 5, m: M, mv: [{ t: 'orbit', c: P(14, 8, 0), a: [0, 0, sp.back ? 1 : -1], T: sp.Tw || 16 }] }); pts[T + 'k' + i] = { b: T + 'k' + i, l: [0, 1.0, 0] }; ent('coin', T + 'k' + i, [0, 1.6, 0], { id: T + 'c' + i }); }
    b.box(T + 'sb', P(27, 9.5, 0), [4.6, 1.5, 6], { rr: 0.4, surf: 'brick', m: M }); pts[T + 'p0'] = P(3.6, 2, 0); pts[T + 'pe'] = P(24.4, 11.5, 0); rt.push({ to: T + 'p0', tol: 0.8 }, { ride: T + 'k', n, y0: P(0, 0.4, 0)[1], y1: P(0, 2.2, 0)[1], side: -1, cx: P(14, 0, 0)[0], max: 3600 }, { leave: T + 'pe', y: P(0, 10.0, 0)[1], cx: P(14, 0, 0)[0], max: 3600 }); down(c, [14, 6, 0], [26, 46, 18]);
    if (sp.orb) { ent('orb', T + 'sb', [0, 2.6, 3], { id: T + 'o' }); rt.push(T + 'o'); } return { entry: { b: T + 'sa', l: [-3, 2, 0] }, endB: T + 'sb', endL: [2.4, 2.4, 0] };
  };

  // ================== はやまわり（ゆうえんち） ==================
  // くるくる カップ：目の まわる はやさで 出たり 入ったり する 床。ベルを 鳴らすと ゆっくり
  const bell = (c, body, l, id, dur) => c.ent('slowb', body, l, { id: c.T + id, dur: dur || 8 });
  X.fastlift = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 4; b.box(T + 'sa', P(0, 0, 0), [5, 1.5, 5], { rr: 0.4, surf: 'tent', m: M }); bell(c, T + 'sa', [1.5, 2.3, 0], 'b', sp.dur || 9); pts[T + 'pa'] = P(3.8, 2, 0); rt.push({ slow: T + 'b', min: 5 }, { to: T + 'pa', tol: 0.8 });
    for (let i = 0; i < n; i++) { const x = 9.6 + i * 6.8, id = T + 'l' + i; b.cyl(id, P(x, 0.4, 0), 2.6, 0.6, { rr: 0.25, surf: i % 2 ? 'candy' : 'tent', gr: 6, m: M, mv: [{ t: 'lin', d: i % 2 ? [0, 0, 6] : [0, 3, 0], T: sp.T || 2.4 }] }); pts[T + 'p' + i] = { b: id, l: [0, 1.2, 0] }; ent('coin', id, [0, 1.8, 0], { id: T + 'c' + i }); rt.push({ meet: T + 'l' + i, bell: T + 'b', to: T + 'p' + i, z: P(0, 0, 0)[2], y: P(0, 0.4, 0)[1], tol: 1.4, j: 6.6, land: 1, max: 2400 }); }
    const ex = 9.6 + n * 6.8 + 1.6; b.box(T + 'sb', P(ex, 0, 0), [5, 1.5, 5], { rr: 0.4, surf: 'tent', m: M }); pts[T + 'pe'] = P(ex - 3, 2, 0); rt.push({ meet: T + 'l' + (n - 1), bell: T + 'b', own: 1, to: T + 'pe', z: P(0, 0, 0)[2], y: P(0, 0.4, 0)[1], tol: 1.8, j: 6.8, land: 1, max: 2400 }); down(c, [ex / 2, 0, 0], [ex / 2 + 9, 46, 22]); if (sp.orb) { ent('orb', T + 'sb', [0, 2.6, 3], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', T + 'sb', [2, 2.7, -3.4], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); }
    return { entry: { b: T + 'sa', l: [-3, 2, 0] }, endB: T + 'sb', endL: [2.6, 2.4, 0] };
  };
  // メリーゴーラウンド：はやく まわる 大きな 円ばんの 上を、まわる 柱（さわると いたい）を さけて よこぎる
  X.carousel = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, R = 11, n = sp.n || 5; b.box(T + 'sa', P(-17, 0, 0), [4.4, 1.5, 5], { rr: 0.4, surf: 'tent', m: M }); b.cyl(T + 'd', P(0, 0, 0), R, 1.5, { rr: 0.4, surf: 'candy', m: M }); b.box(T + 'sb', P(17, 0, 0), [4.4, 1.5, 5], { rr: 0.4, surf: 'tent', m: M }); b.cyl(T + 'pl', P(0, 6, 0), 1.6, 4.6, { rr: 0.3, surf: 'tent', g: 0, gr: 4, m: M }); down(c, [0, 0, 0], [28, 46, 22]); bell(c, T + 'sa', [1.6, 2.3, 0], 'b', sp.dur || 9); bell(c, T + 'd', [0, 2.3, 3.2], 'b2', sp.dur || 12);
    for (let i = 0; i < n; i++) round(c, T + 'd', 'ho' + i, 'pony', [0, 2.1, 0], i % 2 ? 8.6 : 5.2, { arm: 'ride', w: sp.v || 3.6, ph: (i >> 1) * TAU / ((n + 1) >> 1) }); pts[T + 'p0'] = P(-10.4, 2, 0.6); pts[T + 'p1'] = P(-3.0, 2, 0.8); pts[T + 'p2'] = P(3.0, 2, 0.4); pts[T + 'pe'] = P(14.6, 2, 0); rt.push({ slow: T + 'b', min: 6 }, { to: T + 'p0', tol: 1.2, j: 5.6, once: 1, max: 900 }, { gap: T + 'd', at: T + 'p1' }, { to: T + 'p1', tol: 1.2, max: 900 }, { slow: T + 'b2', min: 6 }, { to: T + 'p2', tol: 0.8, max: 900 }, { gap: T + 'd', at: T + 'pe' }, { to: T + 'pe', tol: 1.6, j: 5.6, once: 1, max: 1200 });
    for (let i = 0; i < 5; i++) ent('coin', T + 'd', [-8 + i * 4, 2.6, i % 2 ? 3 : -3], { id: T + 'c' + i }); if (sp.orb) { ent('orb', T + 'd', [0, 2.7, -4.6], { id: T + 'o' }); rt.splice(7, 0, T + 'o'); } if (sp.lumi != null) { ent('lumi', T + 'sb', [2, 2.7, 3.6], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); }
    return { entry: { b: T + 'sa', l: [-2.6, 2, 0] }, endB: T + 'sb', endL: [2.2, 2.4, 0] };
  };
  // かんらんしゃ：ものすごい はやさの ゴンドラに、時間を とめて のりかえる
  X.ferris = c => { c.sp = Object.assign({}, c.sp, { Tw: c.sp.Tw || 3.4 }); const r = X.wheel(c); bell(c, c.T + 'sa', [1.4, 2.3, 0], 'b', 12); c.rt.unshift({ slow: c.T + 'b', min: 9 }); return r; };
  // ポップコーン：とびだす てきと 床。ベルは まんなかに 1つ
  X.popfloor = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 4, sa = T + 'sa'; b.box(sa, P(0, 0, 0), [13, 1.5, 9], { rr: 0.4, surf: 'tent', m: M }); bell(c, sa, [-7, 2.3, 0], 'b', 9); bell(c, sa, [6, 2.3, 0], 'b2', 9); for (let i = 0; i < n; i++) { round(c, sa, 'pp' + i, 'popper', [-4 + 9 * i / Math.max(1, n - 1), 2.1, i % 2 ? 3.4 : -3.4], 2.4, { arm: 'hop', w: (i % 2 ? -1 : 1) * 2.9, ph: i, kg: T, gn: n, hop: { T: 0.65, h: 2.2 } }); rt.push({ smack: T + 'pp' + i, sl: [T + 'b', T + 'b2'], air: 1, max: 3600 }); }
    [[-10, 6], [0, 6.5], [10, -6], [2, -6.5]].forEach((q, i) => ent('spike', sa, [q[0], 2.1, q[1]], { id: T + 'g' + i, look: 'geyser', pulse: { T: 1.1, d: 0.5, o: i * 0.27 } })); for (let i = 0; i < 4; i++) ent('coin', sa, [-7 + i * 4.6, 2.7, i % 2 ? -1.5 : 1.5], { id: T + 'c' + i }); if (sp.lumi != null) { ent('lumi', sa, [-11, 2.8, -7], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } if (sp.orb) { ent('orb', sa, [10, 2.7, 6], { id: T + 'o' }); rt.push(T + 'o'); } void pts;
    return { entry: { b: sa, l: [-10.5, 2, 0] }, endB: sa, endL: [10.4, 2.4, 0], laneReq: 'sw' + T };
  };


  // ================== まるい 星（それぞれの 銀河の きまりで あるく） ==================
  const dirLL = (lat, lon) => { const D = Math.PI / 180; return [cosD(lat * D) * sinD(lon * D), sinD(lat * D), cosD(lat * D) * cosD(lon * D)]; };
  // うずの コインみち と、おなじ 緯度を まわる てき（a..b の 緯度を n つぶ、lap まわり）
  const spiral = (c, id, a, b, n, lap, from, step) => { const o = []; for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1), q = c.T + 'c' + (from + i); c.ent('coin', id, c.b.ll(id, a + (b - a) * k, (step || 0) + 360 * lap * k, 1.0), { id: q }); o.push(q); } return o; };
  const orbiter = (c, id, k, look, lat, lon, w, o) => { const l0 = c.b.ll(id, lat, lon, 0.6); return c.ent('walker', id, l0, Object.assign({ id: c.T + k, look, l0, ax: [0, 1, 0], w, ph: 0 }, o || {})); };
  // 紙の 月：よこに ささった 大きな 紙の 輪が 道を ふさぐ。とぶと 赤い 輪と 青い 輪が いれかわる
  X.papermoon = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, r = sp.r || 9, id = T + 'p', Y = sp.rings || [5.4, 0, -5.4]; b.sph(id, P(0, 0, 0), r, { surf: 'paper', m: M }); let n = 0, lon = 0;
    Y.forEach((y, i) => { b.cyl(T + 'rg' + i, P(0, y, 0), r + 4.6, 0.22, { rr: 0.1, surf: i % 2 ? 'cardr' : 'cardb', fs: i % 2, g: 0, gr: 3, m: M }); const at = d => Math.asin(Math.max(-0.96, Math.min(0.96, (y + d) / r))) * 180 / Math.PI, up = at(1.9), dn = at(-2.0), pv = i ? Math.asin((Y[i - 1] - 2) / r) * 180 / Math.PI : 74; spiral(c, id, pv, up, 7, 0.75, n, lon).forEach(q => rt.push(q)); lon += 270; n += 7; pts[T + 'g' + i] = P(...r3(dirLL(dn, lon).map(v => v * (r + 0.6)))); rt.push({ fsv: 1 - i % 2 }, { to: T + 'g' + i, tol: 1.1, max: 900 }); orbiter(c, id, 'or' + i, i % 2 ? 'fuda' : 'ori', (pv + up) / 2, lon + 150, i % 2 ? -0.5 : 0.5); if (sp.w) orbiter(c, id, 'os' + i, i % 2 ? 'ori' : 'fuda', (pv + up) / 2, lon - 60, i % 2 ? -0.5 : 0.5); });
    if (sp.lumi != null) { ent('lumi', id, b.ll(id, -78, lon + 160, 1.2), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } return { entry: { b: id, l: b.ll(id, 80, 0, 0.5) }, endB: id, endL: b.ll(id, -72, lon + 30, 0.9) };
  };
  // こつきの れつ：ちいさな 月から 月へ、あいだの つり手で とびうつる（月ごとに 下の むきが かわる）
  X.moonlets = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 4, R = 4.4, C = i => [i * 17.5, (i % 2) * 3, (i % 2 ? 5 : -4) * (i ? 1 : 0)]; for (let i = 0; i <= n; i++) b.sph(T + 'm' + i, P(...C(i)), R, { surf: 'moonr', m: M });
    for (let i = 0; i < n; i++) { const a = C(i), q = C(i + 1), d = [q[0] - a[0], q[1] - a[1], q[2] - a[2]], l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), u = d.map(v => v / l), h = [a[0] + d[0] * 0.56, a[1] + d[1] * 0.56 + 3.0, a[2] + d[2] * 0.56]; b.sph(T + 'hb' + i, P(h[0], h[1] + 2.4, h[2]), 0.5, { surf: 'star', g: 0, gr: 3, m: M }); ent('hook', null, P(...r3(h)), { id: T + 'h' + i }); const f = [u[0] * 0.8, u[1] * 0.8 + 0.6, u[2] * 0.8], g = [-u[0] * 0.7, 0.75, -u[2] * 0.7]; pts[T + 'a' + i] = { b: T + 'm' + i, l: b.at(T + 'm' + i, f, 0.6) }; pts[T + 'p' + (i + 1)] = { b: T + 'm' + (i + 1), l: b.at(T + 'm' + (i + 1), g, 0.6) }; for (let k = 0; k < 3; k++) { const j = T + 'c' + (i * 3 + k); ent('coin', T + 'm' + i, b.at(T + 'm' + i, dirLL(-10 + k * 25, k * 120 + i * 40), 1.0), { id: j }); if (k === i % 3) rt.push(j); } rt.push({ to: T + 'a' + i, tol: 0.9, max: 900 }, { hook: T + 'h' + i, nx: T + 'p' + (i + 1), max: 1500 }, { to: T + 'p' + (i + 1), tol: 2.6, land: 1, max: 900 }); if (i) { const l0 = b.at(T + 'm' + i, [0.2, 0.1, 1], 0.6); ent('walker', T + 'm' + i, l0, { id: T + 'or' + i, look: 'kagari', l0, ax: [0, 1, 0], w: i % 2 ? 0.7 : -0.7, ph: i }); } }
    const e = T + 'm' + n; if (sp.orb) { ent('orb', e, b.at(e, [0.2, -1, 0.2], 1.1), { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', e, b.at(e, [-0.2, -1, -0.5], 1.2), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } return { entry: { b: T + 'm0', l: b.at(T + 'm0', [-0.4, 1, 0], 0.5) }, endB: e, endL: b.at(e, [1, 0.3, 0], 0.9) };
  };
  // 井戸の 星：水を いれると 星が まるごと 水に つつまれる。およいで、高い 柱の 上の 街灯に 火を ともす
  X.wellstar = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, r = sp.r || 8, id = T + 'p', n = sp.n || 3, H2 = 5.4; b.sph(id, P(0, 0, 0), r, { surf: 'canal', m: M }); b.zone({ s: 'sphere', c: P(0, 0, 0), r: r - 0.6, m: 'swim', ms: M, rg: { g: T, d: H2 + 1.6 }, wt: 1 }); ent('valve', id, b.ll(id, 58, 40, 1.0), { id: T + 'v0', grp: T }); rt.push({ valve: T + 'v0', v: 1 });
    for (let i = 0; i < n; i++) { const lat = [10, -20, -50, 20][i], lon = 40 + i * 125, d = dirLL(lat, lon), q = r3(d.map(v => v * (r + H2 / 2 - 0.4))); b.sph(T + 'pl' + i, P(...r3(d.map(v => v * (r + H2 - 1.4)))), 1.5, { surf: 'brick', g: 0, gr: 3, m: M }); b.sph(T + 'pm' + i, P(...r3(d.map(v => v * (r + 1.0)))), 1.9, { surf: 'brick', g: 0, gr: 3, m: M }); void q; ent('lantern', null, P(...r3(d.map(v => v * (r + H2 + 0.9)))), { id: T + 'la' + i, grp: T }); pts[T + 'q' + i] = P(...r3(d.map(v => v * (r + H2 + 1.0)))); rt.push({ to: T + 'la' + i, swim: 1, tol: 1.2, max: 2400 }); }
    spiral(c, id, 40, -50, 10, 1.4, 0, 0); for (let i = 0; i < (sp.fish || 2); i++) orbiter(c, id, 'or' + i, i % 2 ? 'kaniko' : 'tanishi', 30 - i * 35, i * 100, i % 2 ? -0.4 : 0.4); if (sp.orb) { ent('orb', id, b.ll(id, -30, 280, 4.6), { id: T + 'o' }); rt.push({ to: T + 'o', swim: 1, tol: 1.0, max: 1800 }); } if (sp.lumi != null) { ent('lumi', id, b.ll(id, -85, 0, 1.2), { id: T + 'lu', n2: sp.lumi }); rt.push({ to: T + 'lu', max: 1800 }); }
    ent('valve', id, b.ll(id, -40, 200, 1.0), { id: T + 'v1', grp: T }); return { entry: { b: id, l: b.ll(id, 82, 0, 0.5) }, endB: id, endL: b.ll(id, -74, 110, 0.9), laneReq: 'lanterns' + T };
  };
  // あめだま：赤道の あたりを ものすごい はやさで まわる 木馬の おび。ベルで ゆっくりに して、北から 南へ よこぎる
  X.candyball = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, r = sp.r || 9, id = T + 'p', Bn = sp.belts || [30, -4, -38]; b.sph(id, P(0, 0, 0), r, { surf: 'candy', m: M }); let n = 0; const LT = [62].concat(Bn.slice(0, -1).map((v, i) => (v + Bn[i + 1]) / 2)); LT.forEach((la, i) => bell(c, id, b.ll(id, la, i * 70, 1.2), 'b' + i, 8));
    Bn.forEach((la, i) => { const k = sp.m || 3; for (let j = 0; j < k; j++) orbiter(c, id, 'or' + i + j, 'pony', la, j * 360 / k + i * 40, (i % 2 ? -1 : 1) * (sp.v || 3.4), { arm: 'ride' }); spiral(c, id, la - 14, la - 17, 4, 0.4, n, i * 70 - 40); n += 4; pts[T + 'g' + i] = { b: id, l: b.ll(id, la - 16, i * 70 + 6, 0.6) }; rt.push({ slow: T + 'b' + i, min: 6 }, { gap: id, at: T + 'g' + i }, { to: T + 'g' + i, tol: 1.3, max: 900 }); });
    if (sp.orb) { ent('orb', id, b.ll(id, -70, 200, 1.1), { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', id, b.ll(id, -70, 330, 1.2), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } return { entry: { b: id, l: b.ll(id, 80, 0, 0.5) }, endB: id, endL: b.ll(id, -78, 90, 0.9) };
  };
  // ================== ひとふでがき ==================
  // ます目：way は [x, z] の じゅん（ボットの 道）。すべての ますを 1かいずつ
  X.stroke = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, way = sp.way, n = way.length, st = sp.st || 3.4, w0 = sp.st ? 1.75 : 1.62, a = way[0], e = way[n - 1], Yy = i => (sp.hill ? (sp.hill === 2 ? Math.abs(Math.round((n - 1) / 2) - i) * -0.9 + Math.round((n - 1) / 2) * 0.9 : i * 1.0) : 0), ye = Yy(n - 1); b.box(T + 'sa', P(a[0] * st - (st * 0.5 + 4.7), 0, a[1] * st), [4.6, 1.5, 4], { rr: 0.4, surf: 'board', m: M }); down(c, [10, ye / 2, 0], [40, 46 + ye, 36]);
    way.forEach((w, i) => { b.box(T + 't' + i, P(w[0] * st, 1.0 + Yy(i), w[1] * st), [w0, 0.3, w0], { rr: 0.1, surf: 'chalk', pn: T, gn: n, gr: 6, m: M }); pts[T + 'p' + i] = P(w[0] * st, 1.8 + Yy(i), w[1] * st); rt.push(Object.assign({ to: T + 'p' + i, tol: 0.75, max: 600 }, sp.st ? { j: st * 0.86, land: 1, once: 1 } : sp.hill ? { j: 2.9, land: 1, once: 1 } : {})); }); const g = w0 + 0.1; b.box(T + 'sb', P(e[0] * st + g + 6.5, ye, e[1] * st), [4.8, 1.5, 4], { rr: 0.4, surf: 'board', m: M }); b.box(T + 'br', P(e[0] * st + g + 0.9, ye + 0.9, e[1] * st), [0.95, 0.3, 1.4], { rr: 0.1, surf: 'spot', sw: T, m: M }); pts[T + 'pe'] = P(e[0] * st + g + 4.3, ye + 2, e[1] * st); rt.push({ to: T + 'pe', tol: 1.4, max: 900 });
    for (let i = 0; i < 2; i++) ent('coin', T + 'sb', [-1 + i * 2, 2.5, 0], { id: T + 'c' + i }); if (sp.orb) { ent('orb', T + 'sb', [2, 2.6, 2], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', T + 'sa', [-3, 2.6, 2.6], { id: T + 'lu', n2: sp.lumi }); rt.unshift(T + 'lu'); }
    return { entry: { b: T + 'sa', l: [-1.6, 2, 0] }, endB: T + 'sb', endL: [2.4, 2.4, 0], laneReq: 'sw' + T };
  };
  // 段の ある 絵（のぼり・山）、はなれた ますを とぶ 絵
  X.strokehill = c => X.stroke(Object.assign({}, c, { sp: Object.assign({ hill: 1 }, c.sp) }));
  X.strokehop = c => X.stroke(Object.assign({}, c, { sp: Object.assign({ st: 5.6 }, c.sp) }));
  // まるい 黒ばん：12の まるい ますを、星の うらがわまで ひとめぐり
  X.strokeball = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, r = 8, id = T + 'p'; b.sph(id, P(0, 0, 0), r, { surf: 'board', m: M }); const Q = [[90, 0]], O = [0, 1, 2, 3, 4]; O.forEach(i => Q.push([26.6, i * 72])); O.forEach(i => Q.push([-26.6, 4 * 72 + 36 + i * 72])); Q.push([-90, 0]); const n = Q.length;
    Q.forEach((q, i) => { b.sph(T + 't' + i, P(...r3(dirLL(q[0], q[1]).map(v => v * (r - 3.3)))), 3.55, { surf: 'chalk', pn: T, gn: n, m: M }); pts[T + 'p' + i] = P(...r3(dirLL(q[0], q[1]).map(v => v * (r + 0.8)))); rt.push({ to: T + 'p' + i, tol: 0.8, max: 900 }); }); for (let i = 0; i < 6; i++) ent('coin', id, b.ll(id, i % 2 ? 50 : -50, i * 60 + 30, 1.0), { id: T + 'c' + i }); if (sp.scrib !== 0) for (let i = 0; i < 2; i++) orbiter(c, id, 'or' + i, 'scrib', i ? 0 : 55, i * 180, 0.4);
    if (sp.orb) { ent('orb', id, b.ll(id, -55, 0, 1.1), { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', id, b.ll(id, -58, 72, 1.2), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } return { entry: { b: id, l: b.ll(id, 62, 200, 0.5) }, endB: id, endL: b.ll(id, -58, 250, 0.9), laneReq: 'sw' + T };
  };

  // ================== ボスの 台 ==================
  X.carddeck = c => { const { b, T, P, M } = c, id = T + 'ar', q = 5.2; b.cyl(id, P(0, -3.4, 0), 17, 1.2, { rr: 0.6, surf: 'paper', m: M }); down(c, [0, 0, 0], [36, 46, 36]); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) b.box(T + 't' + i + k, P((i - 1.5) * q, 1.0, (k - 1.5) * q), [q / 2, 0.4, q / 2], { rr: 0.08, surf: (i + k) % 2 ? 'cardr' : 'cardb', fs: (i + k) % 2, gr: 6, m: M }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; b.cyl(T + 'jp' + i, P(cx(a, 15), -1.6, sz(a, 15)), 1.7, 0.7, { rr: 0.3, surf: 'jelly', bnc: 17, gr: 4, m: M }); } bossEnt(c, id, [0, 1.2, 0], { deck: 1, lift: 3.6, rim: 9.2, charge: 1 }); hearts(c, id, [[13, 2.2, 0], [-13, 2.2, 0]]); return fin(c, id, [0, 2.6, 13.6], [6, 6.2, 6]); };
  X.moonnest = c => { const { b, T, P, M } = c, id = T + 'ar'; b.cyl(id, P(0, 0, 0), 14.5, 1.5, { rr: 0.6, surf: 'moonr', m: M }); down(c, [0, 0, 0], [36, 46, 36]); ringPosts(c, 16, 13.8, 2.0, { surf: 'roof', r: 0.9, hl: 0.5 }); bossEnt(c, id, [0, 1.5, 0], { flat: 0, bk: 'moth', rr: 8, rim: 11.4 }); hearts(c, id, [[11, 2.6, 0], [-11, 2.6, 0]]); return fin(c, id, [0, 2.6, 0], [0, 2, 9]); };
  X.sluice = c => { const { b, T, P, M } = c, id = T + 'ar', dep = 5; b.cyl(id, P(0, 0, 0), 15, 1.5, { rr: 0.4, surf: 'canal', m: M }); down(c, [0, 6, 0], [38, 48, 38]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box(T + 'rm' + i, P(cx(a, 16.6), 3.4, sz(a, 16.6)), [2.4, 4, 2.4], { rr: 0.4, surf: 'brick', g: 0, gr: 4, m: M }); } b.zone({ s: 'box', c: P(0, 1.5 + dep - 30, 0), h: [15, 30, 15], m: 'swim', ms: M, fl: { g: T, d: [0, -dep, 0] }, wt: 1 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.cyl(T + 'is' + i, P(cx(a, 9), 3.6, sz(a, 9)), 2.7, 3.6, { rr: 0.4, surf: 'brick', gr: 5, m: M }); c.ent('valve', T + 'is' + i, [0, 4.4, 0], { id: T + 'v' + i, grp: T }); } b.cyl(T + 'st', P(0, 1.9, 0), 3.4, 2.0, { rr: 0.4, surf: 'brick', gr: 5, m: M }); bossEnt(c, id, [0, 1.5, 0], { flat: 0, bk: 'eel', rr: 5.4, dep, grp: T, rim: 13 }); hearts(c, id, [[0, 2.6, 12], [0, 2.6, -12]]); return fin(c, id, [4.4, 2.7, 7.4], [cx(0, 9), 8, 0]); };
  X.bigtop = c => { const { b, T, P, M } = c, id = T + 'ar'; b.cyl(id, P(0, 0, 0), 15, 1.5, { rr: 0.5, surf: 'candy', m: M }); down(c, [0, 0, 0], [36, 46, 36]); ringPosts(c, 18, 14.4, 2.0, { surf: 'tent', r: 0.9, hl: 0.7 }); [[0, 0], [9.6, 5], [-9.6, 5]].forEach((q, i) => bell(c, id, [q[0], 2.3, q[1]], 'b' + i, 5.5)); bossEnt(c, id, [0, 1.5, 0], { flat: 0, bk: 'horse', rr: 9.4, rim: 11.8 }); hearts(c, id, [[0, 2.6, 12], [0, 2.6, -12]]); return fin(c, id, [0, 2.6, 0], [0, 2, 4]); };
  // さいごの 玉座：ドスン → やみ（あかりの 台）→ よろい（なげる）。まなんだ ことを ぜんぶ
  X.throne = c => { const { b, T, P, M } = c, id = T + 'ar'; b.cyl(id, P(0, 0, 0), 15.5, 1.6, { rr: 0.6, surf: 'star', m: M }); b.cyl(T + 'u1', P(0, -3.6, 0), 19.5, 1.6, { rr: 0.6, surf: 'gear', bnc: 17, gr: 4, m: M }); down(c, [0, 0, 0], [38, 48, 38]); ringPosts(c, 12, 14.9, 2.4, { surf: 'metal', r: 0.8, hl: 1.1 });
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach((s, i) => { c.ent('spotsw', id, [s[0] * 9, 2.0, s[1] * 9], { id: T + 'ls' + i, req: 'bp1', sp: P(s[0] * 5.0, 1.7, s[1] * 5.0), r: 4.0 }); c.ent('nut', id, [s[0] * 7.5, 2.2, s[1] * 7.5], { id: T + 'n' + i, req: 'bp2' }); }); bossEnt(c, id, [0, 1.6, -5], { rim: 11.4, phs: [{ hits: 2, charge: 1 }, { hits: 2, dark: 1, charge: 2 }, { hits: 2, armor: 1, toss: 3, charge: 1 }] }); hearts(c, id, [[12, 2.7, 0], [-12, 2.7, 0], [0, 2.7, 12]]); return fin(c, id, [0, 2.7, 0], [0, 2.1, 10]); };

  // ================== 銀河 ==================
  // かべの ない 紙の 星（てきは 銀河の しゅるい）
  // ならべかた：セクションの 左右の はばを たして 場所を きめる（長い 道が となりに ぶつからない）
  const EXT = { cards: q => [6, 18 + (q.n || 7) * (q.st || 6.6)], cardwalk: q => [6, 18 + 13.2 * (q.seg || 4)], cardtower: () => [17, 17], cardfloor: () => [19, 19], hooks: q => [7, (q.way ? q.way[q.way.length - 1][0] : 1.5 + (q.n || 5) * 11.5) + 18], hooktower: () => [16, 16], roofs: q => [6, (q.n || 4) * 19 + 6], lock: () => [11, 30], floodgate: () => [14, 43], wheel: () => [6, 33], ferris: () => [6, 33], fastlift: q => [6, 17 + 6.8 * (q.n || 4)], carousel: () => [22, 22], popfloor: () => [14, 14], stroke: q => [15, 15 + 3.4 * Math.max(...q.way.map(w => w[0]))], strokehill: q => [15, 15 + 3.4 * Math.max(...q.way.map(w => w[0]))], strokehop: q => [16, 16 + 5.6 * Math.max(...q.way.map(w => w[0]))], strokeball: () => [17, 17], papermoon: () => [18, 18], wellstar: () => [18, 18], candyball: () => [18, 18], moonlets: q => [9, (q.n || 4) * 17.5 + 12], walk: q => [(q.r || 8) + 9, (q.r || 8) + 9], carddeck: () => [19, 19], moonnest: () => [18, 18], sluice: () => [19, 19], bigtop: () => [18, 18], guards: () => [14, 14], corridor: q => [8, (q.n || 4) * 9.5 + 14], firefly: q => [12, 60], spothop: q => [8, 20 + 9 * (q.n || 4)] };
  const ZX = q => (q.k === 'hooktower' ? (q.n || 5) * 7.4 : q.k === 'cardtower' ? (q.n || 10) * 1.9 : 0);
  const lay = { line: (k, x) => [x, 0, 0], climb: (k, x) => [x, k * 26, (k % 2) * 34], fall: (k, x) => [x, -k * 22, 0], ring: (k, x) => [x, k * 7, r3([sinD(k * 0.7) * 90, 0, 0])[0]], zig: (k, x) => [x, (k % 2) * 26, (k % 3) * 28], up: (k, x, y) => [x, k * 14 + y, (k % 2) * 30] };
  const place = (specs, f) => { let x = 0, y = 0, q = null; const at = specs.map((sp, k) => { const e = (EXT[sp.k] || (() => [15, 62]))(sp); if (k) x += q[1] + e[0] + 20; q = e; const o = r3((f || lay.line)(k, x, y)); y += ZX(sp); return o; }); return k => at[k]; };
  // 道すじの 文字（R 右・L 左・U おく・D てまえ）→ ます目
  const path = q => { const o = [[0, 0]]; for (const ch of q) { const a = o[o.length - 1]; o.push([a[0] + (ch === 'R' ? 1 : ch === 'L' ? -1 : 0), a[1] + (ch === 'U' ? 1 : ch === 'D' ? -1 : 0)]); } return o; };
  const ST = { a: 'RURDR', b: 'UURDDRUURDDR', c: 'RUULURRRDRDDLLDRRR', d: 'UURDRUURDDDLLDRRRRUULURRDDR', e: 'RUURDRDDLLDRRRUURUULLURRRDDDRDLDRRR', f: 'UUURDDRUURDDDDLLLDRRRRUURUUURDDDDDR', g: 'RURDRURDR', h: 'UURRDLDRRRUULUR' };
  const HUNT = (T, ja, en) => ({ kind: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T(ja, en), par: 190 });
  const NOLIM = ['（じかんぎれは ありません）', ' (no time limit).'];
  function make({ Builder, course: course0, T }) {
    const course = (b, mid, specs, meta) => course0(b, mid, specs, Object.assign({ redo: 1 }, meta, { lay: place(specs, meta.lay) }));
    const S = (k, o) => Object.assign({ k }, o || {});
    return [];
  }
  // 遠くの ならび（銀河の シルエット）と、そこの てき
  const far = (b, T, o, z, M) => ({ box: (n, x, y, dz, h, surf, rot) => b.box(T + 'sc' + n, [o[0] + x, o[1] + y, dz], h, Object.assign({ rr: 0.3, surf, g: 0, gr: 4, m: M }, rot ? { rot } : {})), sph: (n, x, y, dz, r, surf) => b.sph(T + 'sc' + n, [o[0] + x, o[1] + y, dz], r, { surf, g: 0, gr: 4, m: M }), cap: (n, x, y, dz, r, hl, surf, rot) => b.cap(T + 'sc' + n, [o[0] + x, o[1] + y, dz], r, hl, Object.assign({ surf, g: 0, gr: 4, m: M }, rot ? { rot } : {})) });
  const SCENE = {
    karuta: (f, z) => { f.box(1, 5, 2, z * 1.1, [3.2, 4.6, 0.25], 'cardr', [0.1, 0.3, 0.12]); f.box(2, 9.5, 1.4, z * 1.15, [3.2, 4.6, 0.25], 'cardb', [0.08, -0.2, -0.16]); f.box(3, 30, 0, -z * 1.1, [3.4, 0.25, 4.8], 'paper', [0.4, 0.2, 0.5]); },
    ropeway: (f, z) => { f.cap(1, 6, 2, z, 0.7, 11, 'metal'); f.box(2, 6, 13.6, z, [4.4, 0.5, 0.5], 'metal'); f.sph(3, 30, 6, -z, 3.4, 'moonr'); },
    canal: (f, z) => { f.box(1, 4, 1, z * 1.1, [3, 6, 3], 'brick'); f.box(2, 4, 7.7, z * 1.1, [3.5, 0.9, 3.5], 'roof'); f.box(3, 12, -1, z * 1.2, [3.4, 4, 3], 'brick'); f.box(4, 12, 3.6, z * 1.2, [3.9, 0.8, 3.5], 'roof'); f.sph(5, 32, -4, -z, 4.2, 'canal'); },
    fair: (f, z) => { f.cap(1, 6, 0, z * 1.1, 0.8, 8, 'tent'); f.sph(2, 6, 9.6, z * 1.1, 3.6, 'tent'); f.box(3, 30, 0, -z, [4, 3.4, 4], 'tent'); f.box(4, 30, 4.4, -z, [2.4, 1.2, 2.4], 'candy'); },
    chalk: (f, z) => { f.box(1, 8, 4, z * 1.15, [8, 5, 0.5], 'board'); f.box(2, 8, -1.6, z * 1.15, [8.6, 0.4, 0.9], 'stage'); f.cap(3, 30, 1, -z, 0.9, 3.2, 'chalk', [0, 0, 1.0]); },
    dawn: (f, z) => { f.cap(1, 5, 1, z, 1.1, 7, 'star'); f.sph(2, 5, 9.4, z, 1.8, 'spot'); f.box(3, 28, -1, -z, [2.6, 0.4, 2.6], 'star', [0.2, 0.4, 0.1]); f.box(4, 34, 2.4, -z * 1.05, [2.2, 0.4, 2.2], 'star', [-0.1, 0.8, 0.2]); } };
  const A = (o, q) => Object.assign(o, q), sp = (look, T, d) => e => A(e, { k: 'spike', look, l: e.l0, pulse: { T, d, o: 0 } });
  const FOES = {
    karuta: [e => A(e, { look: 'ori', hop: { T: 2.4, h: 1.5 } }), e => A(e, { look: 'fuda', dash: { T: 3.2, d: 0.4 } }), sp('inkpot', 3.2, 0.5)],
    ropeway: [e => A(e, { look: 'kagari', alt: 1.2, dash: { T: 3.6, d: 0.35 } }), e => A(e, { look: 'moth', alt: 1.0, hop: { T: 2.8, h: 1.2 } }), sp('candle', 3.0, 0.5)],
    canal: [e => A(e, { look: 'kaniko', dash: { T: 2.8, d: 0.45 } }), e => A(e, { look: 'tanishi', w: e.w * 0.7, hop: { T: 3, h: 0.8 } }), sp('jet', 2.8, 0.5)],
    fair: [e => A(e, { look: 'popper', arm: 'hop', hop: { T: 1.6, h: 2.0 } }), e => A(e, { look: 'pony', dash: { T: 2.6, d: 0.5 } }), sp('geyser', 2.6, 0.5)],
    chalk: [e => A(e, { look: 'scrib', dash: { T: 3.4, d: 0.4 } }), e => A(e, { look: 'ori', hop: { T: 2.6, h: 1.3 } }), sp('inkpot', 3.4, 0.45)],
    dawn: [e => A(e, { look: 'fuda', dash: { T: 2.8, d: 0.45 } }), e => A(e, { look: 'moth', alt: 1.0, hop: { T: 2.6, h: 1.2 } }), e => A(e, { look: 'pony', dash: { T: 2.4, d: 0.5 } }), sp('starburst', 2.8, 0.5)] };
  const GalaxyWorlds2 = { X, make, SCENE, FOES, far, path, ST };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyWorlds2; else root.GalaxyWorlds2 = GalaxyWorlds2;
})(typeof window !== 'undefined' ? window : globalThis);
