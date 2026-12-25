// ぐるぐる星わたり：あとから できた 銀河（g14〜）の セクションと コース。window.GalaxyWorlds（levels.js より さきに 読む。node でも使える）
//   g14 みのりの くだものえん … もって なげる（ナッツ・ベル・かご）　g15 かげえの げきじょう … あかりの あたった 所だけ 床が ある
//   g16 ゆけむり だんだん … 足もとを こおらせて あつい湯を わたる　g17 さかさま ドールハウス … やじるしの いたで じゅうりょくを えらぶ
// sections[名前]({ b, sp, T（なまえの あたま）, P（場所）, M, ent, pts, rt（ボットの 道すじ）, S（地面） }) → { entry, endB, endL, jEnd?, laneReq?, endReq? }
(function (root) {
  'use strict';
  // engine.js と 同じ「答えの きまった」sin/cos
  const sinD = x => { const PI = 3.141592653589793; x -= 6.283185307179586 * Math.round(x / 6.283185307179586); if (x > PI / 2) x = PI - x; else if (x < -PI / 2) x = -PI - x; const x2 = x * x; let t = x, s = x; for (let n = 1; n <= 11; n++) { t = -t * x2 / ((2 * n) * (2 * n + 1)); s += t; } return s; };
  const cosD = x => sinD(x + 1.5707963267948966), TAU = Math.PI * 2, r3 = a => a.map(v => Math.round(v * 1000) / 1000), hyp = (a, b, c) => Math.sqrt(a * a + b * b + (c || 0) * (c || 0));
  const down = (c, p, h) => c.b.zone({ s: 'box', c: c.P(p[0], p[1], p[2]), h, m: 'dir', dir: [0, -1, 0], ms: c.M });
  // 平らな 床の 上を まわる／行き来する てき
  const foe = (c, body, id, look, at, o) => c.ent('walker', body, at, Object.assign({ id: c.T + id, look, l0: at, ax: [0, 1, 0], flat: 1, w: 1, ph: 0 }, o || {}));
  const round = (c, body, id, look, ctr, r, o) => foe(c, body, id, look, [ctr[0] + r, ctr[1], ctr[2]], Object.assign({ c: ctr, w: 0.8 }, o || {}));
  const ringPosts = (c, n, r, y, o) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; c.b.cap(c.T + 'po' + i, c.P(r3([cosD(a) * r, 0, 0])[0], y, r3([sinD(a) * r, 0, 0])[0]), o.r || 0.8, o.hl || 0.8, { surf: o.surf, g: 0, gr: 4, m: c.M }); } };
  const X = {};

  // ================== もつ・なげる（くだものえん） ==================
  // ベル：すきまの むこうの ベルに 実を なげて 鳴らすと、枝の 橋が のびる。mv：ベルが ゆれる。burr：足もとに いがぐり
  X.bells = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 3, sa = T + 'sa', g = T;
    b.box(sa, P(0, 0, 0), [9, 1.5, 8], { rr: 0.8, surf: 'bark', m: M }); b.box(T + 'br', P(15.5, 0.4, 0), [7, 0.7, 2.2], { rr: 0.5, surf: 'bark', sw: g, m: M }); b.box(T + 'sb', P(28, 0, 0), [6, 1.5, 6], { rr: 0.8, surf: 'moss', m: M });
    [-4.6, 0, 4.6].forEach((z, i) => ent('nut', sa, [-3.5, 2.1, z], { id: T + 'n' + i }));
    for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * 5.4, y = 5.2 + (i % 2) * 2.2, id = T + 'hb' + i; b.box(id, P(18.5 + (i % 2) * 2, y, z), [1.3, 0.35, 0.5], { rr: 0.2, surf: 'bark', g: 0, gr: 4, m: M, mv: sp.mv ? [{ t: 'lin', d: [0, 0, i % 2 ? -5 : 5], T: 5 + i }] : [] }); ent('tgt', id, [0, -1.3, 0], { id: T + 'be' + i, grp: g, gn: n, r: 1.7 }); rt.push({ hit: T + 'be' + i, r: 17, nuts: [0, 1, 2].map(q => T + 'n' + q), max: 3600 }); }
    if (sp.burr) for (let i = 0; i < sp.burr; i++) round(c, sa, 'bu' + i, 'burr', [3, 2.1, i % 2 ? 4 : -4], 2.4, { arm: 'throw', w: i % 2 ? -0.8 : 0.8, ph: i });
    for (let i = 0; i < 4; i++) ent('coin', T + 'br', [-5 + i * 3.4, 1.7, 0], { id: T + 'c' + i }); pts[T + 'x0'] = P(8, 2, 0); pts[T + 'x1'] = P(24, 2, 0); rt.push({ to: T + 'x0', tol: 1.4 }, { to: T + 'c0', tol: 1.4 }, { to: T + 'x1', tol: 1.5 });
    return { entry: { b: sa, l: [-7, 2, 0] }, endB: T + 'sb', endL: [2.5, 2.4, 0] };
  };
  // 大きな 木の みき：まわりを ぐるぐる のぼって てっぺんへ。いがぐりは さわれない（とびこえるか、実を なげる）
  X.trunk = c => {
    const { b, sp, T, P, M, ent, rt } = c, R = sp.r || 4.4, H = sp.hh || 13, id = T + 't', laps = sp.laps || 4, n = laps * 9; b.cyl(id, P(0, 6, 0), R, H, { rr: 1.6, surf: 'bark', gr: 12, m: M });
    const at = (a, y, h) => r3([cosD(a) * (R + h), y, sinD(a) * (R + h)]);
    for (let i = 0; i < n; i++) { const a = i / 9 * TAU, y = -H + 2 + (2 * H - 4) * i / (n - 1); ent(sp.orb && i % 9 === 4 ? 'orb' : 'coin', id, at(a, y, 1.0), { id: T + 'c' + i }); rt.push(T + 'c' + i); if (sp.lumi != null && i === Math.floor(n / 2)) { ent('lumi', id, at(a + 1.6, y + 1.2, 1.2), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } }
    for (let j = 0; j < (sp.w == null ? 3 : sp.w); j++) { const y = -H + 5 + (2 * H - 8) * (j + 0.5) / (sp.w || 3), l0 = at(j * 2.1, y, 0.6); ent('walker', id, l0, { id: T + 'w' + j, l0, ax: [0, 1, 0], side: 1, look: j % 3 === 2 ? 'burr' : 'grub', arm: j % 3 === 2 ? 'throw' : undefined, w: (j % 2 ? -1 : 1) * 0.55, ph: j, dash: j % 3 === 2 ? undefined : { T: 3.6, d: 0.6 } }); }
    ent('nut', id, at(1.2, -H + 4, 0.6), { id: T + 'n0' }); ent('nut', id, at(4.2, 2, 0.6), { id: T + 'n1' });
    // 枝（かざり・ひとやすみ）と 葉の かたまり
    for (let j = 0; j < 4; j++) { const a = j * 1.7 + 0.6, y = 6 - H + 5 + j * 5; b.sph(T + 'lf' + j, P(r3([cosD(a) * (R + 6.5), 0, 0])[0], y + 1.5, r3([sinD(a) * (R + 6.5), 0, 0])[0]), 2.3, { surf: 'moss', g: 0, gr: 4, m: M }); }
    return { entry: { b: id, l: at(0, -H + 1.6, 0.5) }, endB: id, endL: [0, H + 0.9, 0] };
  };
  // 葉っぱの かいだん：みきの まわりの 葉を とんで のぼる。きのこは ぽよんと はねる
  X.leaves = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 9, R = 8.2, up = 1.95, da = 0.64; b.box(T + 'sa', P(0, 0, 0), [4, 1.5, 4], { rr: 0.8, surf: 'moss', m: M }); const cx = 0, cz = 11, gnd = T + 'gd'; let y = 0.9; b.cyl(gnd, P(cx, -0.7, cz), 16, 0.8, { rr: 0.5, surf: 'grass', m: M }); pts[T + 'pa'] = P(0, 2, 0.6); rt.push({ to: T + 'pa', tol: 1.2, j: 4.4 });
    b.cyl(T + 'tk', P(cx, 12, cz), 2.6, 15, { rr: 0.8, surf: 'bark', g: 0, gr: 4, m: M }); down(c, [cx, 20, cz], [20, 34, 24]);
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + da * (i + 1) + 0.15, x = cx + r3([cosD(a) * R, 0, 0])[0], z = cz + r3([sinD(a) * R, 0, 0])[0], mush = sp.mush && i % 4 === 2; y += (sp.mush && i % 4 === 3) ? 4.6 : up; b.cyl(T + 'lf' + i, P(x, y, z), mush ? 2.1 : 2.6, 0.45, Object.assign({ rr: 0.35, surf: mush ? 'candy' : 'moss', gr: 6, m: M }, mush ? { bnc: 15 } : {}, sp.mv && i % 3 === 1 ? { mv: [{ t: 'lin', d: [0, 1.1, 0], T: 4 }] } : {})); pts[T + 'p' + i] = { b: T + 'lf' + i, l: [0, 1.2, 0] }; ent('coin', T + 'lf' + i, [0, 1.7, 0], { id: T + 'c' + i }); rt.push({ to: T + 'p' + i, tol: 1.1, j: 7, land: mush ? 0 : 1, hold: 1, gnd, max: 1500 }); if (sp.foe && !mush && i > 1 && i % 3 === 0) round(c, T + 'lf' + i, 'lg' + i, 'grub', [0, 0.95, 0], 1.7, { w: i % 2 ? 0.9 : -0.9, dash: { T: 3.0, d: 0.6 } }); }
    const a = -Math.PI / 2 + da * (n + 1) + 0.35, x = cx + r3([cosD(a) * 9.5, 0, 0])[0], z = cz + r3([sinD(a) * 9.5, 0, 0])[0]; y += 1.2; b.box(T + 'sb', P(x, y, z), [4, 1.3, 4], { rr: 0.8, surf: 'bark', m: M }); pts[T + 'pe'] = { b: T + 'sb', l: [0, 1.9, 0] }; for (let i = 0; i < 2; i++) round(c, gnd, 'gr' + i, 'grub', [i ? 7 : -7, 1.3, 2], 3, { w: i ? 0.5 : -0.5, dash: { T: 3.6, d: 0.6 } }); rt.push({ to: T + 'pe', tol: 2.0, j: 7.5, land: 1, hold: 1, gnd, max: 1500 }); if (sp.orb) { ent('orb', T + 'sb', [0, 2.5, 0], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: T + 'sa', l: [0, 2, -1] }, endB: T + 'sb', endL: [1.5, 2.2, 1.5] };
  };
  // まるたの わたり：ころがる 丸太の 上を つぎつぎ とぶ
  X.logs = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 5; b.box(T + 'sa', P(0, 0, 0), [5, 1.5, 5], { rr: 0.8, surf: 'moss', m: M });
    for (let i = 0; i < n; i++) { const id = T + 'l' + i; b.cap(id, P(11 + i * 7.6, (i % 2) * 1.2 - 0.6, 0), 2.1, 4, { rot: [Math.PI / 2, 0, 0], surf: 'bark', m: M, mv: [{ t: 'spin', a: [0, 0, 1], T: (i % 2 ? -1 : 1) * (sp.T || 11) }] }); pts[T + 'p' + i] = P(11 + i * 7.6, (i % 2) * 1.2 + 2.1, 0); ent('coin', null, P(11 + i * 7.6, (i % 2) * 1.2 + 2.9, 0), { id: T + 'c' + i }); rt.push({ to: T + 'p' + i, tol: 1.0, j: i ? 6.4 : 7.0, once: 1, land: 1, max: 900 }); if (sp.foe && i % 2) ent('drift', null, P(14.8 + i * 7.6, 3.4, 0), { id: T + 'sw' + i, look: 'burr', ax: [0, 0, 1], amp: 3.4, T: 3.2, ph: i }); }
    const ex = 11 + n * 7.6 + 2; b.box(T + 'sb', P(ex, 0, 0), [5, 1.5, 5], { rr: 0.8, surf: 'moss', m: M }); pts[T + 'pe'] = P(ex - 3, 2, 0); rt.push({ to: T + 'pe', tol: 1.6, j: 7, once: 1, land: 1, max: 900 });
    return { entry: { b: T + 'sa', l: [-3, 2, 0] }, endB: T + 'sb', endL: [2, 2.4, 0] };
  };
  // とりいれ：星の あちこちの くだものを 1つずつ かごへ はこぶ（もっている あいだは スピンできない）
  X.harvest = c => {
    const { b, sp, T, P, M, ent, rt } = c, R = sp.r || 9, n = sp.n || 3, id = T + 'p'; b.sph(id, P(0, 0, 0), R, { surf: sp.surf || 'grass', m: M });
    ent('bask', id, b.ll(id, 82, 0, 0.6), { id: T + 'bk', grp: T, gn: n }); const spots = sp.spots || [[8, 40], [-30, 160], [-62, 280], [2, 250], [-40, 60], [20, 130], [-75, 100]];
    for (let i = 0; i < n; i++) { const s = spots[i % spots.length]; ent('nut', id, b.ll(id, s[0], s[1], 0.6), { id: T + 'n' + i, one: 1, fr: 1 + i % 3 }); rt.push({ carry: T + 'bk', nuts: Array.from({ length: n }, (_, q) => T + 'n' + q), max: 4800 }); }
    const nw = sp.w || 3; for (let j = 0; j < nw; j++) { const l0 = b.ll(id, 50 - 105 * (j + 0.5) / nw, j * 97 + 30, 0.6), burr = j % 2 === 1; ent('walker', id, l0, { id: T + 'w' + j, l0, ax: [0, 1, 0], look: burr ? 'burr' : j % 4 === 2 ? 'donguri' : 'grub', arm: burr ? 'throw' : undefined, w: (j % 2 ? -1 : 1) * (0.32 + 0.05 * (j % 3)) * 9 / R, ph: j, hop: j % 4 === 2 ? { T: 2.6, h: 1.4 } : undefined }); }
    for (let j = 0; j < (sp.trees || 0); j++) { const l = b.at(id, [cosD(j * 2.4) * 0.9, 0.7 - 1.5 * (j + 0.5) / sp.trees, sinD(j * 2.4) * 0.9], 1.6), u = l.map(v => v / (R + 1.6)); b.sph(T + 'tr' + j, P(l[0] + u[0] * 1.2, l[1] + u[1] * 1.2, l[2] + u[2] * 1.2), 1.7, { surf: 'moss', g: 0, gr: 4, m: M }); b.sph(T + 'ts' + j, P(l[0] - u[0] * 0.6, l[1] - u[1] * 0.6, l[2] - u[2] * 0.6), 0.9, { surf: 'bark', g: 0, gr: 4, m: M }); }
    for (let i = 0; i < n * 5; i++) ent('coin', id, b.ll(id, 60 - 130 * i / (n * 5), i * 47, 1.0), { id: T + 'c' + i });
    if (sp.orb != null) { ent('orb', id, b.ll(id, -86, 0, 1), { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: id, l: b.ll(id, 60, 0, 0.5) }, endB: id, endL: b.ll(id, 58, 200, 0.9), laneReq: 'sw' + T, endReq: 'sw' + T };
  };
  // いがぐり たいじ：実を なげて ぜんぶ たおすと 道が ひらく
  X.burrs = c => {
    const { b, sp, T, P, M, ent, rt } = c, n = sp.n || 4, sa = T + 'sa'; b.cyl(sa, P(0, 0, 0), 11, 1.6, { rr: 0.8, surf: 'bark', m: M }); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; ent('nut', sa, r3([cosD(a) * 5, 2.2, sinD(a) * 5]), { id: T + 'n' + i }); }
    for (let i = 0; i < n; i++) { round(c, sa, 'bu' + i, 'burr', [0, 2.2, 0], 7.6 + (i % 2) * 1.6, { arm: 'throw', w: (i % 2 ? -1 : 1) * 0.35, ph: i * TAU / n, kg: T, gn: n }); rt.push({ hit: T + 'bu' + i, r: 11, max: 3600 }); }
    for (let i = 0; i < 6; i++) ent('coin', sa, r3([cosD(i) * 3, 2.6, sinD(i) * 3]), { id: T + 'c' + i });
    return { entry: { b: sa, l: [0, 2.1, 0] }, endB: sa, endL: [0, 2.5, -9], laneReq: 'sw' + T };
  };
  // ================== あかり（かげえの げきじょう） ==================
  // スポットの 道：あかりの わの 中だけ 床が ある。わに ついて 歩く。path は [x, z] の おれせん
  X.spotwalk = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, path = sp.path || [[8, 0], [20, 0], [20, 9], [34, 9]], B0 = path[0], BL = path[path.length - 1]; b.box(T + 'sa', P(B0[0] - 7, 0, B0[1]), [6, 1.5, 5], { rr: 0.4, surf: 'stage', m: M }); b.box(T + 'sb', P(BL[0] + 7, 0, BL[1]), [6, 1.5, 5], { rr: 0.4, surf: 'stage', m: M });
    let tot = 0, q = 0, mz = 0; for (let k = 1; k < path.length; k++) { const a = path[k - 1], z = path[k], l = hyp(z[0] - a[0], z[1] - a[1]), n = Math.max(1, Math.round(l / 2.35)); tot += l; mz = Math.max(mz, Math.abs(z[1])); for (let i = k > 1 ? 1 : 0; i <= n; i++) { const x = a[0] + (z[0] - a[0]) * i / n, w = a[1] + (z[1] - a[1]) * i / n; b.box(T + 't' + q, P(x, 0.95, w), [1.16, 0.3, 1.16], { rr: 0.12, surf: 'spot', lit: 0.5, gr: 6, m: M }); if (q % 3 === 1) ent('coin', null, P(x, 2.35, w), { id: T + 'c' + q }); q++; } }
    const pw = path.map(a => P(a[0], 1.75, a[1])); ent('beam', null, pw[0], { id: T + 'bm', pts: pw, r: sp.r || 3.7, T: Math.round(2.48 * tot / (sp.v || 4.4) * 10) / 10 });
    down(c, [(B0[0] + BL[0]) / 2, 0, 0], [(BL[0] - B0[0]) / 2 + 14, 46, mz + 16]); pts[T + 'pe'] = P(BL[0] + 3.4, 2, BL[1]); pts[T + 'p0'] = P(B0[0] - 2.4, 2, B0[1]); rt.push({ to: T + 'p0', tol: 0.8 }, { beam: T + 'bm', end: T + 'pe', max: 5400 });
    for (let i = 0; i < (sp.kage || 0); i++) { const id = i % 2 ? T + 'sa' : T + 'sb'; round(c, id, 'kg' + i, 'kagebo', [i % 2 ? -2.4 : 1.6, 2.1, 0], 2.6, { arm: 'lit', w: i % 2 ? 0.7 : -0.7, ph: i * 2 }); }
    if (sp.orb) { ent('orb', T + 'sb', [-1, 2.6, 0], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: T + 'sa', l: [-4, 2, 0] }, endB: T + 'sb', endL: [3.5, 2.4, 0] };
  };
  // こうたいの あかり：わたる 台を、あかりが かわるがわる てらす
  X.spothop = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 5; b.box(T + 'sa', P(0, 0, 0), [5, 1.5, 5], { rr: 0.4, surf: 'stage', m: M }); pts[T + 'pa'] = P(3.6, 2, 0); rt.push({ to: T + 'pa', tol: 0.7 });
    for (let i = 0; i < n; i++) { const x = 10 + i * 7.2, y = (sp.up || 0) * (i + 1), id = T + 't' + i, s = i % 2 ? 1 : -1; b.box(id, P(x, 1.0 + y, 0), [2.7, 0.4, 2.9], { rr: 0.15, surf: 'spot', lit: 1.2, gr: 7, m: M }); ent('coin', null, P(x, 2.8 + y, 0), { id: T + 'c' + i }); ent('beam', null, P(x, 1.6 + y, 0), { id: T + 'bm' + i, pts: [P(x, 1.6 + y, 0), P(x, 1.6 + y, 15 * s)], r: 4.2, T: sp.T || 10, ph: ((10 - i * 2) % 10) / 10 }); pts[T + 'p' + i] = { b: id, l: [0, 1.0, 0] }; rt.push({ to: T + 'p' + i, tol: 1.2, j: 6.0, land: 1, win: 1.5, max: 3000 }); }
    const ex = 10 + n * 7.2 + 1.5, ey = (sp.up || 0) * n; b.box(T + 'sb', P(ex, ey, 0), [5, 1.5, 5], { rr: 0.4, surf: 'stage', m: M }); pts[T + 'pe'] = P(ex - 3, 2 + ey, 0); rt.push({ to: T + 'pe', tol: 1.6, j: 6.2, land: 1, max: 1500 }); down(c, [ex / 2, 0, 0], [ex / 2 + 9, 46, 22]);
    if (sp.orb) { ent('orb', T + 'sb', [0, 2.6, 0], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: T + 'sa', l: [-3, 2, 0] }, endB: T + 'sb', endL: [3, 2.4, 0] };
  };
  // ほたる かご：あかりを もって、見えない ゆかの めいろを すすむ。かげぼうは あかりに あたると きえる
  X.firefly = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, way = sp.way || [[0, 0], [12, 0], [12, 10], [24, 10], [24, -2], [36, -2]], dead = sp.dead || [[[12, 0], [12, -9]], [[24, 10], [33, 10]]], seen = {}; let q = 0;
    const tile = (x, z) => { const key = Math.round(x) + ',' + Math.round(z); if (seen[key]) return; seen[key] = 1; b.box(T + 't' + q, P(x, 0.95, z), [1.55, 0.3, 1.55], { rr: 0.12, surf: 'spot', lit: 0.4, gr: 6, m: M }); q++; };
    const line = (a, z) => { const l = hyp(z[0] - a[0], z[1] - a[1]), n = Math.round(l / 3); for (let i = 0; i <= n; i++) tile(a[0] + (z[0] - a[0]) * i / n, a[1] + (z[1] - a[1]) * i / n); };
    const pad = (x, z, i) => { b.cyl(T + 'pd' + i, P(x, 0.45, z), 2.5, 0.9, { rr: 0.2, surf: 'stage', gr: 7, m: M }); ent('power', T + 'pd' + i, [0, 1.8, 0], { id: T + 'gl' + i, type: 'glow', re: 4 }); };
    way.forEach((a, i) => { seen[Math.round(a[0]) + ',' + Math.round(a[1])] = 1; if (i % 2 === 0 && i < way.length - 1) pad(a[0], a[1], i); else if (i < way.length - 1) { delete seen[Math.round(a[0]) + ',' + Math.round(a[1])]; tile(a[0], a[1]); } }); for (let i = 1; i < way.length; i++) line(way[i - 1], way[i]); dead.forEach(d => { line(d[0], d[1]); ent('crystal', null, P(d[1][0], 2.6, d[1][1]), { id: T + 'cy' + q }); });
    ent('beam', null, P(0, 1, 0), { id: T + 'bm', fol: 1, r: 4.6 }); const e = way[way.length - 1]; b.box(T + 'sb', P(e[0] + 4.6, 0, e[1]), [6.2, 1.5, 5], { rr: 0.4, surf: 'stage', m: M }); down(c, [e[0] / 2, 0, 0], [e[0] / 2 + 16, 46, 28]);
    way.forEach((a, i) => { if (!i) return; const l = i === way.length - 1; pts[T + 'p' + i] = P(a[0] + (l ? 1.5 : 0), 1.8, a[1]); rt.push({ to: T + 'p' + i, tol: l ? 1.6 : 0.8, max: 1200 }); });
    for (let i = 0; i < (sp.kage || 0); i++) { const a = way[1 + i % (way.length - 2)], id = i % 2 ? T + 'sb' : T + 'pd2'; void a; round(c, id, 'kg' + i, 'kagebo', [0, i % 2 ? 2.1 : 1.5, 0], i % 2 ? 3 : 1.6, { arm: 'lit', w: 0.8, ph: i }); }
    if (sp.orb) { ent('orb', T + 'sb', [0, 2.6, 0], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { const d = dead[0][1]; ent('lumi', null, P(d[0], 2.7, d[1]), { id: T + 'lu', n2: sp.lumi }); }
    return { entry: { b: T + 'pd0', l: [0, 1.6, 0] }, endB: T + 'sb', endL: [3, 2.4, 0] };
  };
  // きっかけ：いたを ふむと あかりが 切りかわり、いまの 道が 消えて つぎの 道が 出る
  X.cues = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, way = sp.way || [[0, 0], [16, 0], [16, 14], [32, 14], [32, 0], [46, 0]], n = way.length - 1; let q = 0;
    way.forEach((w, i) => { const e = i === n; b.cyl(T + 'pd' + i, P(w[0] + (e ? 3 : 0), 0, w[1]), e ? 5.8 : 3, 1.5, { rr: 0.3, surf: 'stage', gr: 8, m: M }); if (!e) { ent('cue', T + 'pd' + i, [0, 2.0, 0], { id: T + 'sw' + i, grp: T, cue: i }); pts[T + 'q' + i] = P(w[0], 2, w[1]); rt.push({ to: T + 'q' + i, tol: 0.9, j: sp.hop && i ? 4.4 : undefined, max: 1200 }); const z = way[i + 1], l = hyp(z[0] - w[0], z[1] - w[1]), m = sp.hop ? 3 : Math.ceil((l - 7.4) / 2.3) + 1; for (let k = 0; k < m; k++) { const t = (3.7 + k * ((l - 7.4) / Math.max(1, m - 1))) / l, x = w[0] + (z[0] - w[0]) * t, y = w[1] + (z[1] - w[1]) * t; b.box(T + 't' + q, P(x, 0.95 + (sp.hop && k % 2 ? 0.9 : 0), y), [1.2, 0.3, 1.2], { rr: 0.12, surf: 'spot', lit: 0.5, gr: 6, m: M }); if (sp.hop) { pts[T + 'h' + q] = { b: T + 't' + q, l: [0, 0.8, 0] }; rt.push({ to: T + 'h' + q, tol: 0.9, j: 4.6, land: 1, max: 900 }); } if (k % 2) ent('coin', null, P(x, 2.4 + (sp.hop ? 0.9 : 0), y), { id: T + 'c' + q }); q++; } const mid = P((w[0] + z[0]) / 2, 1.3, (w[1] + z[1]) / 2); ent('beam', null, mid, { id: T + 'bm' + i, pts: [mid], r: l / 2 - 1.6, cue: i, grp: T }); } });
    down(c, [22, 0, 6], [40, 46, 24]); for (let i = 0; i < (sp.kage || 0); i++) round(c, T + 'pd' + (i * 2 + 1), 'kg' + i, 'kagebo', [0, 2.1, 0], 2.2, { arm: 'lit', w: 0.6, ph: i }); const e = way[n]; pts[T + 'pe'] = P(e[0] + 3, 2, e[1]); rt.push({ to: T + 'pe', tol: 1.6, j: sp.hop ? 5.4 : undefined }); if (sp.orb) { ent('orb', T + 'pd' + n, [0, 2.6, 2.4], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: T + 'pd0', l: [-1.9, 2, 0] }, endB: T + 'pd' + n, endL: [2.4, 2.4, -1] };
  };
  // 紙の へいたい：たては 前だけ。うしろに まわって スピン。ぜんぶ たおすと まくが あく
  X.guards = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 3, sa = T + 'sa'; b.box(sa, P(0, 0, 0), [12, 1.5, 9], { rr: 0.4, surf: 'stage', m: M });
    for (let i = 0; i < n; i++) { const x = -5 + 10 * i / Math.max(1, n - 1); round(c, sa, 'gd' + i, 'paperguard', [x, 2.1, i % 2 ? 3 : -3], 2.6, { arm: 'back', w: (i % 2 ? -1 : 1) * 0.55, ph: i, kg: T, gn: n }); rt.push({ rear: T + 'gd' + i, max: 2400 }); } round(c, sa, 'mk', 'mask', [0, 2.1, 0], 6.6, { w: -0.42, ph: 2, hop: { T: 2.4, h: 1.9 } });
    for (let i = 0; i < 5; i++) ent('coin', sa, [-8 + i * 4, 2.6, i % 2 ? 6 : -6], { id: T + 'c' + i }); [-1, 1].forEach((s, i) => b.box(T + 'cu' + i, P(0, 6, s * 11), [11, 4.5, 0.5], { rr: 0.2, surf: 'velvet', g: 0, gr: 4, m: M })); if (sp.orb) { ent('orb', sa, [9, 2.6, 5], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', sa, [-9, 2.7, 6.5], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } void pts;
    return { entry: { b: sa, l: [-9, 2, 0] }, endB: sa, endL: [9, 2.4, 0], laneReq: 'sw' + T };
  };
  // ================== こおらせる（ゆけむり だんだん） ==================
  // 湯の池：こおりの ランプを とると 足もとが こおる。とまると とける。石の 島で とりなおす
  X.pool = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, L = sp.len || 34, W = sp.wid || 9, y = sp.y || 0; b.box(T + 'sa', P(0, 0, 0), [5, 1.6, 6], { rr: 0.6, surf: 'stone', m: M }); b.box(T + 'w', P(5 + L / 2, -0.7, 0), [L / 2 + 1, 1.6, W], { rr: 0.4, surf: 'onsen', m: M }); b.box(T + 'sb', P(10 + L, 0, 0), [5, 1.6, 6], { rr: 0.6, surf: 'snow', m: M }); down(c, [5 + L / 2, 10, 0], [L / 2 + 12, 18, W + 8]); void y;
    ent('power', T + 'sa', [1.5, 2.6, 0], { id: T + 'f0', type: 'frost', re: 3 }); rt.push({ pw: T + 'f0', k: 'frost' }); const n = sp.n || 5, way = sp.way || 1;
    for (let i = 0; i < n; i++) { const x = 8 + (L - 5) * i / (n - 1), z = (i % 2 ? 1 : -1) * (way * W * 0.5) * (i && i < n - 1 ? 1 : 0.2); ent(sp.orbs ? 'orb' : 'coin', null, P(x, 1.9, z), { id: T + 'c' + i }); pts[T + 'q' + i] = P(x, 1.4, z); rt.push({ to: T + (sp.orbs ? 'c' : 'q') + i, tol: 0.7, fr: 1, max: 900 }); }
    b.sph(T + 'is', P(5 + L / 2, -0.2, 0), 2.0, { surf: 'stone', gr: 4, m: M }); ent('power', T + 'is', [0, 2.8, 0], { id: T + 'f1', type: 'frost', re: 3 });
    for (let i = 0; i < (sp.carp || 0); i++) { const x = 11 + (L - 10) * (i + 0.5) / sp.carp; ent('drift', null, P(x, 1.2, (i % 2 ? -1 : 1) * W * 0.22), { id: T + 'ca' + i, look: 'carp', ax: [0, 1, 0], amp: 3.4, T: 3.4 + i * 0.3, ph: i * 1.7 }); }
    for (let i = 0; i < 6; i++) b.sph(T + 'rk' + i, P(5 + L * (i + 0.5) / 6, 0.4, (i % 2 ? 1 : -1) * (W + 0.6)), 1.5 + (i % 3) * 0.3, { surf: i % 2 ? 'snow' : 'stone', g: 0, gr: 4, m: M });
    pts[T + 'pe'] = P(10 + L - 3, 2.1, 0); rt.push({ to: T + 'pe', tol: 1.6, j: 4.6, max: 900 }); if (sp.orb) { ent('orb', T + 'sb', [0, 2.7, 3], { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', null, P(5 + L * 0.62, 2.0, -W * 0.7), { id: T + 'lu', n2: sp.lumi }); rt.splice(n, 0, { to: T + 'lu', fr: 1, max: 900 }); }
    return { entry: { b: T + 'sa', l: [-3, 2.1, 0] }, endB: T + 'sb', endL: [2.5, 2.5, 0] };
  };
  // ゆの たま：あつい湯の まるい星を、こおらせながら ぐるぐる くだる
  X.yudama = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, R = sp.r || 9, id = T + 'p', laps = sp.laps || 2.5, n = Math.round(laps * 9); b.sph(id, P(0, 0, 0), R, { surf: 'onsen', m: M }); b.sph(T + 'top', P(0, R - 0.6, 0), 2.6, { surf: 'stone', gr: 5, m: M }); b.sph(T + 'bot', P(0, -R + 0.6, 0), 2.6, { surf: 'snow', gr: 5, m: M }); b.zone({ s: 'sphere', c: P(0, 0, 0), r: R + 9, m: 'body', b: id, ms: M });
    ent('power', T + 'top', [0, 3.6, 0], { id: T + 'f0', type: 'frost', re: 3 }); [[20, 100], [-20, 280], [-45, 100]].forEach((q, i) => { const d = b.ll(id, q[0], q[1], -0.3); b.sph(T + 'm' + i, P(d[0], d[1], d[2]), 1.7, { surf: 'stone', gr: 4, m: M }); const u = b.ll(id, q[0], q[1], 2.4); ent('power', null, P(u[0], u[1], u[2]), { id: T + 'f' + (i + 1), type: 'frost', re: 3 }); });
    rt.push({ pw: T + 'f0', k: 'frost' }); for (let i = 0; i < n; i++) { const lat = 52 - 108 * i / (n - 1), lon = i * 40; ent(sp.orb && i % 6 === 3 ? 'orb' : 'coin', id, b.ll(id, lat, lon, 1.0), { id: T + 'c' + i }); pts[T + 'q' + i] = { b: id, l: b.ll(id, lat, lon, 0.5) }; rt.push({ to: T + (sp.orb && i % 6 === 3 ? 'c' : 'q') + i, tol: 2.2, fr: 1, max: 900 }); if (sp.lumi != null && i === 11) { ent('lumi', id, b.ll(id, lat + 6, lon + 14, 1.2), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } }
    for (let j = 0; j < (sp.w || 0); j++) { const l0 = b.ll(id, 30 - 25 * j, j * 130, 0.7); ent('walker', id, l0, { id: T + 'w' + j, l0, ax: [0, 1, 0], look: j % 2 ? 'okebo' : 'yugekko', arm: j % 2 ? 'hop' : 'cold', hop: j % 2 ? { T: 2.3, h: 1.8 } : undefined, alt: 0.4, w: (j % 2 ? -1 : 1) * 0.5, ph: j, hop: j % 2 ? { T: 2.2, h: 1.5 } : undefined }); /* 湯おけを かぶった カエル（おけボ）は ふつうに たおせる。はねるので 下を くぐってもいい */ }
    pts[T + 'pe'] = P(0, -R - 2.6, 0); rt.push({ to: T + 'pe', tol: 1.6, max: 900 }); return { entry: { b: T + 'top', l: [0, 3.2, 0] }, endB: T + 'bot', endL: [0, -3.5, 0] };
  };
  // だんだん湯：段を あがりながら、湯ぶねを わたる
  X.terrace = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 3, ST = 13.6, up = sp.up || 1.7; down(c, [n * ST / 2, 12, 0], [n * ST / 2 + 7, 20, 11]); for (let i = 0; i <= n; i++) { const y = i * up, last = i === n; b.box(T + 's' + i, P(i * ST, y, 0), [last ? 4.5 : 2.6, 1.6, 6], { rr: 0.5, surf: last ? 'snow' : 'stone', m: M }); if (!last) { b.box(T + 'w' + i, P(i * ST + 7, y - 0.7, 0), [5, 1.4, 6], { rr: 0.3, surf: 'onsen', m: M }); ent('power', T + 's' + i, [0, 2.6, i % 2 ? 3.5 : -3.5], { id: T + 'f' + i, type: 'frost', re: 3 }); rt.push({ pw: T + 'f' + i, k: 'frost', min: 9 }); pts[T + 'a' + i] = P(i * ST + 5, y + 1.4, i % 2 ? -3.4 : 3.4); pts[T + 'b' + i] = P((i + 1) * ST - (i + 1 === n ? 3 : 1.6), y + up + 2.1, 0); ent('coin', null, P(i * ST + 5, y + 1.9, i % 2 ? -3.4 : 3.4), { id: T + 'c' + i }); rt.push({ to: T + 'a' + i, tol: 1.0, fr: 1, max: 900 }, { to: T + 'b' + i, tol: 1.5, fr: 1, j: 5.2, land: 1, max: 900 }); if (sp.gey) ent('spike', T + 's' + (i + 1), [-1.2, 2.1, i % 2 ? 2.6 : -2.6], { id: T + 'g' + i, look: 'geyser', pulse: { T: 3, d: 0.45, o: i * 0.3 } }); } }
    if (sp.lan) { ent('lantern', T + 's' + n, [1, 2.5, 3.6], { id: T + 'la', grp: 'toro' }); rt.push(T + 'la'); } if (sp.orb) { ent('orb', T + 's' + n, [0, 2.7, 3.4], { id: T + 'o' }); rt.push(T + 'o'); }
    return { entry: { b: T + 's0', l: [-1, 2.1, 0] }, endB: T + 's' + n, endL: [2.4, 2.5, -2] };
  };
  // 湯の ふきあげ：湯ばしらに のった 石が 上がったり 下がったり。上で のりつぎ、とちゅうの 湯ぶねは こおらせる
  X.lift = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 4, up = sp.up || 3.4; b.box(T + 'sa', P(0, 0, 0), [5, 1.6, 5], { rr: 0.6, surf: 'stone', m: M }); let x = 10.4, y = 0;
    for (let i = 0; i < n; i++) { b.cyl(T + 'l' + i, P(x, y - 0.5, 0), 3.0, 0.7, { rr: 0.3, surf: 'snow', gr: 6, m: M, mv: [{ t: 'lin', d: [0, up + 1, 0], T: sp.T || 7, ph: (i % 2) * 0.5 }] }); b.cyl(T + 'gy' + i, P(x, y - 7, 0), 1.3, 5.4, { rr: 0.4, surf: 'onsen', g: 0, gr: 4, m: M }); pts[T + 'p' + i] = { b: T + 'l' + i, l: [0, 1.4, 0] }; ent('coin', T + 'l' + i, [0, 2.0, 0], { id: T + 'c' + i }); rt.push({ rise: T + 'l' + i, to: T + 'p' + i, y: P(0, y, 0)[1] + 0.9, tol: 1.3, j: 6.4, land: 1, max: 1800 }); y += up; x += 8.2; }
    b.box(T + 'sb', P(x + 1, y - 0.4, 0), [5, 1.6, 5], { rr: 0.6, surf: 'snow', m: M }); pts[T + 'pe'] = P(x - 1.4, y + 1.7, 0); rt.push({ off: T + 'l' + (n - 1), to: T + 'pe', y: P(0, y, 0)[1] - 1.4, tol: 1.6, j: 6.4, land: 1, max: 1800 }); down(c, [x / 2, y / 2 + 4, 0], [x / 2 + 9, 22 + y / 2, 14]);
    if (sp.lan) { ent('lantern', T + 'sb', [1, 2.5, 3.2], { id: T + 'la', grp: 'toro' }); rt.push(T + 'la'); } if (sp.orb) { ent('orb', T + 'sb', [0, 2.7, 3], { id: T + 'o' }); rt.push(T + 'o'); } return { entry: { b: T + 'sa', l: [-3, 2.1, 0] }, endB: T + 'sb', endL: [2.5, 2.5, -1] };
  };
  // ゆげっこ：こおりの ちからで スピンすると コチンと 固まる。ぜんぶ 固めると 道が ひらく
  X.steam = c => {
    const { b, sp, T, P, M, ent, rt } = c, n = sp.n || 4, sa = T + 'sa'; b.box(sa, P(0, 0, 0), [12, 1.6, 8], { rr: 0.6, surf: 'snow', m: M }); ent('power', sa, [-6, 2.6, 0], { id: T + 'f0', type: 'frost', re: 3 }); ent('power', sa, [6, 2.6, 0], { id: T + 'f1', type: 'frost', re: 3 }); rt.push({ pw: T + 'f0', k: 'frost' });
    for (let i = 0; i < n; i++) { round(c, sa, 'yu' + i, 'yugekko', [-6 + 12 * i / Math.max(1, n - 1), 2.4, i % 2 ? 3 : -3], 2.6, { arm: 'cold', w: (i % 2 ? -1 : 1) * 0.7, ph: i, kg: T, gn: n, hop: { T: 2.4, h: 0.8 } }); rt.push({ freeze: T + 'yu' + i, f: [T + 'f0', T + 'f1'], max: 2400 }); }
    [[-9, -5], [0, 5.5], [9, -5], [3, -5.5]].forEach((q, i) => ent('spike', sa, [q[0], 2.1, q[1]], { id: T + 'g' + i, look: 'geyser', pulse: { T: 3.2, d: 0.45, o: i * 0.27 } })); for (let i = 0; i < 4; i++) ent('coin', sa, [-7 + i * 4.6, 2.7, i % 2 ? -1.5 : 1.5], { id: T + 'c' + i });
    if (sp.lan) { ent('lantern', sa, [9, 2.5, 5], { id: T + 'la', grp: 'toro' }); rt.push(T + 'la'); } if (sp.lumi != null) { ent('lumi', sa, [-10, 2.8, 6], { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); } return { entry: { b: sa, l: [-9.5, 2.1, 0] }, endB: sa, endL: [9.5, 2.5, 0], laneReq: 'sw' + T };
  };
  // ひろい 露天ぶろ：湯の まんなかから、まわりの 石どうろうへ こおりの 道を つけて まわる
  X.rotenburo = c => {
    const { b, sp, T, P, M, ent, pts, rt } = c, n = sp.n || 5, R = 15; b.cyl(T + 'w', P(0, 0, 0), R + 3.6, 1.5, { rr: 0.4, surf: 'onsen', gr: 14, m: M }); b.cyl(T + 'c', P(0, 0.5, 0), 3.6, 1.6, { rr: 0.4, surf: 'stone', m: M }); down(c, [0, 10, 0], [R + 8, 18, R + 8]); ent('power', T + 'c', [0, 2.8, 0], { id: T + 'f', type: 'frost', re: 2 }); pts[T + 'pc'] = P(0, 2.6, 0);
    for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.3, x = r3([cosD(a) * R, 0, 0])[0], z = r3([sinD(a) * R, 0, 0])[0]; b.cyl(T + 'i' + i, P(x, 0.4, z), 2.4, 1.6, { rr: 0.4, surf: i % 2 ? 'snow' : 'stone', gr: 5, m: M }); ent('lantern', T + 'i' + i, [0, 2.5, 0], { id: T + 'la' + i, grp: 'toro' }); ent('coin', T + 'w', r3([cosD(a) * 8, 2.5, sinD(a) * 8]), { id: T + 'k' + i }); rt.push({ pw: T + 'f', k: 'frost', min: 18, j: 4.6 }, { to: T + 'k' + i, fr: 1, max: 900 }, { to: T + 'la' + i, j: 5, fr: 1, max: 900 }); }
    for (let i = 0; i < (sp.carp || 3); i++) { const a = i / 3 * TAU + 1.1; ent('drift', null, P(r3([cosD(a) * 10, 0, 0])[0], 1.4, r3([sinD(a) * 10, 0, 0])[0]), { id: T + 'ca' + i, look: 'carp', ax: [0, 1, 0], amp: 3.4, T: 3.6, ph: i * 2 }); }
    rt.push({ pw: T + 'f', k: 'frost', min: 18, j: 4.6 }); return { entry: { b: T + 'c', l: [1.5, 2.1, 1.5] }, endB: T + 'c', endL: [-2.2, 2.5, 0], laneReq: 'lanternstoro', endReq: 'lanternstoro' };
  };
  // ================== じゅうりょくを えらぶ（ドールハウス） ==================
  // 部屋の 6つの かべ。d = 'x+' など。壁の 上の 点は (壁, u, v) で
  const DV = { 'x+': [1, 0, 0], 'x-': [-1, 0, 0], 'y+': [0, 1, 0], 'y-': [0, -1, 0], 'z+': [0, 0, 1], 'z-': [0, 0, -1] };
  function house(c, ctr, H, o) {
    const { b, T, P, M } = c, th = 0.8, id = d => T + 'W' + d; o = o || {};
    const S2 = { 'y-': 'quilt', 'y+': 'stage' }; for (const d in DV) { const v = DV[d], a = v[0] ? 0 : v[1] ? 1 : 2, p = ctr.slice(), h = [H[0] + th * 2, H[1] + th * 2, H[2] + th * 2]; p[a] += v[a] * (H[a] + th); h[a] = th; b.box(id(d), P(p[0], p[1], p[2]), h, { rr: 0.05, surf: S2[d] || 'wall', g: 1, gr: 3, m: M }); }
    b.zone({ s: 'box', c: P(ctr[0], ctr[1], ctr[2]), h: [H[0] + 1, H[1] + 1, H[2] + 1], m: 'dir', dir: DV[o.dir || 'y-'], gk: T, ms: M });
    // 壁 d の 上の 点（u, v は のこりの 2つの 軸の ずれ、h は 壁からの 高さ）→ その壁の ローカル座標
    const on = (d, u, v, h) => { const n = DV[d], a = n[0] ? 0 : n[1] ? 1 : 2, l = [0, 0, 0], r = [0, 1, 2].filter(q => q !== a); l[a] = -n[a] * (th + h); l[r[0]] = u; l[r[1]] = v; return l; };
    const world = (d, u, v, h) => { const n = DV[d], a = n[0] ? 0 : n[1] ? 1 : 2, l = ctr.slice(), r = [0, 1, 2].filter(q => q !== a); l[a] += n[a] * (H[a] - h); l[r[0]] += u; l[r[1]] += v; return P(l[0], l[1], l[2]); };
    const plate = (nm, d, u, v, to, fl) => c.ent('garrow', id(d), on(d, u, v, 0.5), { id: T + nm, grp: T, to3: DV[to], fl });
    return { id, on, world, plate, room: { box: P(ctr[0], ctr[1], ctr[2]).concat([H[0] - 0.9, H[1] - 0.9, H[2] - 0.9]) } };
  }
  // かべから かべへ：seq の じゅんに やじるしを ふんで、さいごの かべの 出口へ。[壁 u, v, つぎの むき]
  X.room = c => {
    const { b, sp, T, P, M, ent, rt } = c, H = sp.H || [9, 8, 9], h = house(c, [0, H[1], 0], H), seq = sp.seq || [['y-', 5, 5, 'x+'], ['x+', 4, -5, 'y+'], ['y+', -5, -5, 'z-']]; let q = 0;
    seq.forEach((s, i) => { (s[4] || []).forEach((w, k) => { c.pts[T + 'v' + i + k] = { b: h.id(s[0]), l: h.on(s[0], w[0], w[1], 0.5) }; rt.push({ to: T + 'v' + i + k, tol: 1.2, max: 900 }); }); h.plate('a' + i, s[0], s[1], s[2], s[3], i === seq.length - 1 ? 'sw' + T + 'z' : undefined); const pv = i ? [seq[i - 1][1], seq[i - 1][2]] : [-5, -5]; void pv; [0.35, 0.7].forEach(k => { ent('coin', h.id(s[0]), h.on(s[0], s[1] * k, s[2] * k, 1.1), { id: T + 'c' + q }); q++; }); rt.push({ grav: T + 'a' + i, max: 1500 }); });
    const last = seq[seq.length - 1][3], ex = sp.exit || [4, -3]; if (sp.tack) sp.tack.forEach((k, i) => ent('spike', h.id(k[0]), h.on(k[0], k[1], k[2], 0.5), { id: T + 'tk' + i, look: 'tack' }));
    (sp.box || []).forEach((k, i) => { const w = h.world(k[0], k[1], k[2], k[3]); b.box(T + 'fu' + i, w, k[4], { rr: 0.25, surf: k[5] || 'stage', g: 0, gr: 3, m: M }); }); for (let i = 0; i < (sp.mice == null ? 1 : sp.mice); i++) { const d = ['y-', 'x+', 'y+', 'z+'][i % 4], l0 = h.on(d, 2.6, -2.6, 0.7); ent('walker', h.id(d), l0, { id: T + 'mo' + i, look: 'windmouse', l0, ax: DV[d].map(v => -v), c: d[0] === 'x' ? [l0[0], 0, 0] : d[0] === 'z' ? [0, 0, l0[2]] : [0, l0[1], 0], flat: 1, w: 0.9, ph: i * 2, dash: { T: 3.4, d: 0.45, o: 0.5 } }); }
    if (sp.orb) { ent('orb', h.id(last), h.on(last, -4, 4, 1.2), { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', h.id(last), h.on(last, -5, -5, 1.3), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); }
    void P; return { entry: { b: h.id('y-'), l: h.on('y-', -5, -5, 1.0) }, endB: h.id(last), endL: h.on(last, ex[0], ex[1], 0.9), laneReq: last === 'y-' ? 'sw' + T + 'z' : undefined };
  };
  // ながい ろうか：びょうの 床を さけて、天井と 床を 行ったり来たり
  X.corridor = c => {
    const { sp, T, ent, rt } = c, n = sp.n || 4, ST = 9.5, L = (n + 1) * ST / 2 + 2, H = [L, sp.side ? 6 : 5.5, sp.side ? 6 : 5], h = house(c, [L - 6, H[1], 0], H), W = sp.side ? ['y-', 'z+', 'y+', 'z-'] : ['y-', 'y+']; let q = 0;
    for (let i = 0; i < n; i++) { const d = W[i % W.length], to = W[(i + 1) % W.length], x = -L + 9 + i * ST; h.plate('a' + i, d, x, 0, to); ent('coin', h.id(d), h.on(d, x - 3.5, 0, 1.1), { id: T + 'c' + q++ }); rt.push({ grav: T + 'a' + i, max: 1500 }); c.b.box(T + 'bk' + i, h.world(d, x + (sp.side ? 6 : 3.5), 0, 2.2), Math.abs(DV[d][1]) ? [sp.side ? 0.8 : 0.5, 2.2, H[2]] : [0.8, H[1], 2.2], { rr: 0.15, surf: i % 2 ? 'quilt' : 'stage', g: 0, gr: 3, m: c.M }); if (!sp.side) for (const z of [-3.4, -1.2, 1.2, 3.4]) for (const k of [2.4, 4.6]) ent('spike', h.id(d), h.on(d, x + k, z, 0.5), { id: T + 'tk' + (q++), look: 'tack' }); }
    if (sp.foe) for (let i = 1; i < n; i++) { const d = W[i % W.length], v = Math.abs(DV[d][1]) ? [0, 0, 1] : [0, 1, 0], l0 = h.on(d, -L + 9 + i * ST - 2.0, 0, 0.7); ent('walker', h.id(d), l0, { id: T + 'mc' + i, look: 'windmouse', l0, ax: DV[d].map(v => -v), flat: 1, w: 0, ph: i, pat: { d: v.map(q => q * 3.2), T: 2.6 + (i % 3) * 0.3 } }); }
    const e = W[n % W.length]; if (sp.orb) { ent('orb', h.id(e), h.on(e, L - 6, 2.5, 1.2), { id: T + 'o' }); rt.push(T + 'o'); } if (sp.lumi != null) { ent('lumi', h.id(e), h.on(e, L - 3, -3, 1.3), { id: T + 'lu', n2: sp.lumi }); rt.push(T + 'lu'); }
    return { entry: { b: h.id('y-'), l: h.on('y-', -L + 3, 0, 1.0) }, endB: h.id(e), endL: h.on(e, L - 3, 1, 0.9) };
  };
  // だるま おとし：スピンでは びくとも しない だるまを、部屋を ひっくりかえして おとす
  X.daruma = c => {
    const { sp, T, ent, rt } = c, n = sp.n || 3, H = [10, 8, 9], h = house(c, [4, H[1], 0], H); const at = [['y-', 0, -4], ['y-', 5, 3], ['y-', -3, 5], ['y-', 6, -5]];
    for (let i = 0; i < n; i++) { const a = at[i]; ent('walker', h.id(a[0]), h.on(a[0], a[1], a[2], 0.9), Object.assign({ id: T + 'da' + i, look: 'daruma', arm: 'drop', l0: h.on(a[0], a[1], a[2], 0.9), ax: [0, 1, 0], flat: 1, w: 0, room: T, kg: T, gn: n }, h.room)); }
    h.plate('a0', 'y-', -7, 0, 'y+'); h.plate('a1', 'y-', 8, 6, 'x+'); h.plate('b0', 'y+', 6, 5, 'y-'); h.plate('b1', 'x+', 0, 6, 'y-'); rt.push({ grav: T + 'a0', max: 1500 }, { wait: 40 }); if (sp.back) rt.push({ grav: T + 'b0', max: 1500 }); for (let i = 0; i < 5; i++) ent('coin', h.id('y+'), h.on('y+', -6 + i * 3, i % 2 ? 2 : -2, 1.1), { id: T + 'c' + i });
    const e = sp.back ? 'y-' : 'y+'; if (sp.orb) { ent('orb', h.id(e), h.on(e, 0, -6, 1.2), { id: T + 'o' }); rt.push(T + 'o'); } return { entry: { b: h.id('y-'), l: h.on('y-', -8, -4, 1.0) }, endB: h.id(e), endL: h.on(e, 8, -6, 0.9), laneReq: 'sw' + T };
  };
  // 大きな おやしき：ひとつの ひろい 家の 6つの かべに ボタンが 5つ。じゅんばんは じゆう
  X.mansion = c => {
    const { b, sp, T, M, ent, rt } = c, H = [15, 11, 12], h = house(c, [8, H[1], 0], H); void sp;
    const pl = [['p0', 'y-', 9, 7, 'x+'], ['p1', 'y-', -10, 6, 'z+'], ['p2', 'x+', 6, 6, 'y+'], ['p3', 'x+', -6, -7, 'y-'], ['p4', 'y+', -9, -7, 'z-'], ['p5', 'y+', 10, -8, 'y-'], ['p6', 'z-', -9, 4, 'x-'], ['p7', 'z-', 9, -5, 'y-'], ['p8', 'x-', 4, 7, 'z+'], ['p9', 'x-', -6, -6, 'y-'], ['p10', 'z+', 8, 5, 'y+'], ['p11', 'z+', 0, -7, 'y-']]; pl.forEach(p => h.plate(p[0], p[1], p[2], p[3], p[4]));
    const orb = [['x+', 3, -8], ['y+', 0, 0], ['z-', 0, 6], ['x-', 0, 0], ['z+', -9, 6]]; orb.forEach((o, i) => { ent('orb', h.id(o[0]), h.on(o[0], o[1], o[2], 1.2), { id: T + 'o' + i }); });
    [['y-', 0, 0, 1.4, [3, 1.4, 2], 'stage'], ['y-', -7, -7, 2.2, [1.6, 2.2, 1.6], 'wall'], ['y+', 5, -5, 1.5, [2, 1.5, 2], 'quilt'], ['x+', 0, 2, 1.3, [1.3, 2, 2], 'stage'], ['x-', 6, -4, 1.6, [1.6, 1.8, 1.8], 'quilt'], ['z-', 5, 0, 1.4, [2.4, 1.8, 1.4], 'wall'], ['z+', -2, 1, 1.5, [2, 2, 1.5], 'stage']].forEach((k, i) => b.box(T + 'fu' + i, h.world(k[0], k[1], k[2], k[3]), k[4], { rr: 0.25, surf: k[5], g: 0, gr: 3, m: M }));
    [['y-', 5, -5], ['y+', -4, 5], ['x+', -3, 5], ['z-', -5, -4], ['z+', 5, -4]].forEach((k, i) => ent('spike', h.id(k[0]), h.on(k[0], k[1], k[2], 0.5), { id: T + 'tk' + i, look: 'tack' })); for (let i = 0; i < 2; i++) { const l0 = h.on('y-', 6 - i * 12, -2, 0.7); ent('walker', h.id('y-'), l0, { id: T + 'mo' + i, look: 'windmouse', l0, ax: [0, 1, 0], c: [i ? -7 : 7, l0[1], 0], flat: 1, w: 0.9, ph: i, dash: { T: 3.4, d: 0.45 } }); } for (let i = 0; i < 10; i++) { const d = ['y-', 'x+', 'y+', 'z-', 'z+'][i % 5]; ent('coin', h.id(d), h.on(d, -4 + (i * 5) % 9, 4 - (i * 3) % 7, 1.1), { id: T + 'c' + i }); }
    rt.push({ grav: T + 'p0' }, T + 'o0', { grav: T + 'p2' }, T + 'o1', { grav: T + 'p4' }, T + 'o2', { grav: T + 'p6' }, T + 'o3', { grav: T + 'p8' }, T + 'o4', { grav: T + 'p11' }); return { entry: { b: h.id('y-'), l: h.on('y-', -12, 0, 1.0) }, endB: h.id('y-'), endL: h.on('y-', 11, -6, 0.9), endReq: 'orbs', laneReq: 'orbs' };
  };

  // ================== ボスの 台（銀河ごとに 地面も きまりも ちがう） ==================
  const bossEnt = (c, body, l, o) => c.ent('boss', body, l, Object.assign({ id: c.T + 'boss', rad: 1.7, flat: 1 }, o, c.sp.boss || {}));
  const hearts = (c, body, L) => L.forEach((l, i) => c.ent('heart', body, l, { id: c.T + 'hh' + i }));
  const fin = (c, body, l, e) => { const q = c.sp.boss && c.sp.boss.bq, fl = q != null ? 'bq' + q : 'boss'; c.rt.push(q != null ? { boss: 1, bq: q, max: 12000 } : { boss: 1, max: 12000 }); return Object.assign({ entry: { b: body, l: e }, endB: body, endL: l, endReq: fl }, q != null ? { laneReq: fl } : {}); }; // bq：ボスが つづく コースの じゅんばん
  // 切り株：からの かたい ボス。おちている 実を なげて からを わる
  X.stump = c => { const id = c.T + 'ar'; c.b.cyl(id, c.P(0, 0, 0), 14, 1.8, { rr: 0.6, surf: 'bark', m: c.M }); down(c, [0, 0, 0], [34, 46, 34]); ringPosts(c, 16, 13.4, 2.2, { surf: 'moss', r: 1.1, hl: 0.5 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.ent('nut', id, r3([cosD(a) * 9, 2.4, sinD(a) * 9]), { id: c.T + 'n' + i }); } bossEnt(c, id, [0, 1.8, -4], { armor: 2, toss: 3, charge: 1, rim: 11 }); hearts(c, id, [[4, 2.8, 10], [-4, 2.8, -10]]); return fin(c, id, [0, 2.8, 0], [0, 2.3, 9.5]); };
  // 舞台：くらい所では きかない ボス。すみの いたを ふむと、その まえに あかりが つく
  X.theatre = c => { const id = c.T + 'ar'; c.b.box(id, c.P(0, 0, 0), [14, 1.5, 14], { rr: 0.4, surf: 'stage', m: c.M }); down(c, [0, 0, 0], [34, 46, 34]); [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach((s, i) => { c.ent('spotsw', id, [s[0] * 9.4, 1.9, s[1] * 9.4], { id: c.T + 'ls' + i, sp: c.P(s[0] * 5.4, 1.6, s[1] * 5.4), r: 3.8 }); c.b.cap(c.T + 'co' + i, c.P(s[0] * 13, 4.5, s[1] * 13), 0.8, 3, { surf: 'velvet', g: 0, gr: 4, m: c.M }); }); [[0, 13.6, 1], [13.6, 0, 0], [-13.6, 0, 0], [0, -13.6, 1]].forEach((s, i) => c.b.box(c.T + 'rl' + i, c.P(s[0], 2.1, s[1]), s[2] ? [12, 0.8, 0.5] : [0.5, 0.8, 12], { rr: 0.2, surf: 'velvet', g: 0, gr: 4, m: c.M })); bossEnt(c, id, [0, 1.5, 0], { dark: 1, charge: 2, rim: 11.4 }); hearts(c, id, [[11, 2.6, 0], [-11, 2.6, 0]]); return fin(c, id, [0, 2.6, 0], [0, 2, 10]); };
  // 大露天：ぬしは 湯を およぎ、島を とびこえる。おちる 所を さきに こおらせる
  X.bath = c => { const id = c.T + 'ar', is = c.T + 'is'; c.b.cyl(id, c.P(0, 0, 0), 20, 1.6, { rr: 0.5, surf: 'onsen', gr: 16, m: c.M }); c.b.cyl(is, c.P(0, 0.6, 0), 6.4, 1.6, { rr: 0.5, surf: 'stone', m: c.M }); down(c, [0, 12, 0], [26, 20, 26]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.b.sph(c.T + 'rk' + i, c.P(r3([cosD(a) * 19, 0, 0])[0], 1.6, r3([sinD(a) * 19, 0, 0])[0]), 2.1 + (i % 3) * 0.35, { surf: i % 2 ? 'snow' : 'stone', g: 0, gr: 4, m: c.M }); } for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; c.ent('power', is, r3([cosD(a) * 4, 2.8, sinD(a) * 4]), { id: c.T + 'f' + i, type: 'frost', re: 2 }); } bossEnt(c, id, [0, 1.6, 12], { bk: 'cat', flat: 0, rr: 12.4, rim: 16 }); hearts(c, is, [[0, 2.6, 5], [0, 2.6, -5]]); return fin(c, is, [0, 2.6, 0], [0, 2.1, 2]); };
  // びっくりばこの 部屋：じゅうりょくを さかさにして おとす
  X.toybox = c => { const H = [11, 9, 11], h = house(c, [0, H[1], 0], H), T = c.T; [['y-', 7.5, 7.5, 'y+'], ['y-', -7.5, -7.5, 'y+'], ['y+', 7.5, -7.5, 'y-'], ['y+', -7.5, 7.5, 'y-']].forEach((p, i) => h.plate('g' + i, p[0], p[1], p[2], p[3])); c.ent('boss', h.id('y-'), h.on('y-', 0, 0, 1.7), Object.assign({ id: T + 'boss', rad: 1.7, bk: 'box', room: T, cen: c.P(0, H[1], 0), hh: H, p0: c.P(0, 1.7, 0) }, c.sp.boss || {})); hearts(c, h.id('y-'), [h.on('y-', 9, -9, 1), h.on('y-', -9, 9, 1)]); c.rt.push({ boss: 1, max: 12000 }, { gravdir: T, to: [0, -1, 0], ids: [T + 'g2', T + 'g3'] }); return { entry: { b: h.id('y-'), l: h.on('y-', 0, 9, 1) }, endB: h.id('y-'), endL: h.on('y-', 0, 0, 1.0), endReq: 'boss' }; };

  // --- まえからの 銀河の ボスの 台（どれも おなじ 緑の 玉だったのを、その銀河の 地面と しかけに） ---
  // g1 花の 星：花びらの もりあがった 所は ドスンの わが とどかない
  X.flowerball = c => { const { b, T, P, M } = c, id = T + 'ar', R = 11.5; b.sph(id, P(0, 0, 0), R, { surf: 'moss', m: M }); [[8, 0], [8, 72], [8, 144], [8, 216], [8, 288], [-48, 36], [-48, 156], [-48, 276]].forEach((q, i) => { const l = b.ll(id, q[0], q[1], -1.5); b.sph(T + 'pt' + i, P(l[0], l[1], l[2]), 2.9, { surf: 'grass', gr: 5, m: M }); }); for (let i = 0; i < 6; i++) { const l = b.ll(id, 38, i * 60 + 30, 0.5); c.ent('spike', id, l, { id: T + 'th' + i, look: 'snap', pulse: { T: 5, d: 0.35, o: i / 6 } }); } c.ent('boss', id, b.at(id, [0, 1, 0], 0), Object.assign({ id: T + 'boss', rad: 1.7 }, c.sp.boss)); hearts(c, id, [b.ll(id, -70, 0, 1), b.ll(id, 8, 36, 1)]); return fin(c, id, b.at(id, [0.2, 1, 0.1], 1), b.at(id, [0, -0.5, 0.9], 0.5)); };
  // g4 まるい ケーキ：とんがった グミは ぽよーんと たかく とべて、わを よけられる
  X.cake = c => { const { b, T, P, M } = c, id = T + 'ar'; b.cyl(id, P(0, 0, 0), 14.5, 1.6, { rr: 0.7, surf: 'candy', m: M }); b.cyl(T + 'u1', P(0, -3.4, 0), 17.5, 1.6, { rr: 0.7, surf: 'snow', g: 0, gr: 4, m: M }); b.cyl(T + 'u2', P(0, -6.6, 0), 20, 1.6, { rr: 0.7, surf: 'candy', g: 0, gr: 4, m: M }); down(c, [0, 0, 0], [34, 46, 34]); ringPosts(c, 14, 13.4, 1.9, { surf: 'snow', r: 1.0, hl: 0.3 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; b.sph(T + 'gd' + i, P(r3([cosD(a) * 8, 0, 0])[0], 1.2, r3([sinD(a) * 8, 0, 0])[0]), 1.9, { surf: 'jelly', gr: 5, bnc: 13, m: M }); } bossEnt(c, id, [0, 1.6, -5], { rim: 11.4 }); hearts(c, id, [[0, 2.7, 11], [0, 2.7, -11]]); return fin(c, id, [0, 2.7, 0], [0, 2.1, 10]); };
  // g5 うずの まんなか：ながれが ぐるぐる。とび石の 上は ながされず、わも とどかない
  X.whirl = c => { const { b, T, P, M } = c, id = T + 'ar'; b.cyl(id, P(0, 0, 0), 15.5, 1.6, { rr: 0.7, surf: 'water', m: M }); down(c, [0, 0, 0], [36, 46, 36]); b.zone({ s: 'box', c: P(0, 1.6, 0), h: [16, 1.25, 16], m: 'wind', sw: [0, 1, 0], str: 13, drag: 0.1, ms: M }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; b.cyl(T + 'st' + i, P(r3([cosD(a) * 8.5, 0, 0])[0], 1.7, r3([sinD(a) * 8.5, 0, 0])[0]), 1.9, 1.0, { rr: 0.4, surf: 'stone', gr: 5, m: M }); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.sph(T + 'rk' + i, P(r3([cosD(a) * 15, 0, 0])[0], 1.4, r3([sinD(a) * 15, 0, 0])[0]), 1.5 + (i % 3) * 0.3, { surf: i % 3 ? 'stone' : 'sand', g: 0, gr: 4, m: M }); } bossEnt(c, id, [0, 1.6, -5], { rim: 11.6 }); hearts(c, id, [[0, 2.7, 12], [0, 2.7, -12]]); return fin(c, id, [0, 2.7, 0], [6.4, 2.1, 8.5]); };
  // g7 ぶとうかいの 広間：ランタンが ともっている あいだだけ、じょおうに きく。あてると ひは きえる
  X.ballroom = c => { const { b, T, P, M } = c, id = T + 'ar'; b.box(id, P(0, 0, 0), [15, 1.5, 15], { rr: 0.4, surf: 'tile', m: M }); down(c, [0, 0, 0], [36, 46, 36]); [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach((q, i) => { b.cyl(T + 'pl' + i, P(q[0] * 7, 4.5, q[1] * 7), 1.2, 3.6, { rr: 0.3, surf: 'dusk', g: 0, gr: 4, m: M }); b.box(T + 'wl' + i, P(i % 2 ? 0 : q[0] * 14.6, 2.6, i % 2 ? q[1] * 14.6 * (i === 1 ? 1 : 1) : 0), i % 2 ? [14, 1.3, 0.5] : [0.5, 1.3, 14], { rr: 0.2, surf: 'dusk', g: 0, gr: 4, m: M }); }); [[0, 11], [10.5, -4], [-10.5, -4]].forEach((q, i) => { c.ent('lantern', id, [q[0], 2.4, q[1]], { id: T + 'lq' + i, grp: 'bq' }); }); round(c, id, 'bw0', 'shade', [0, 2.1, 0], 9.5, { w: 0.3, shy: 1 }); bossEnt(c, id, [0, 1.5, -5], { rim: 10.8, needLit: 'bq', snuff: 1 }); hearts(c, id, [[12, 2.6, 12], [-12, 2.6, 12]]); return fin(c, id, [0, 2.6, 0], [0, 2, 8]); };
  // g9 空の 円ばん：はばたきの 大風は、岩の かげに かくれて やりすごす
  X.skydisc = c => { const { b, T, P, M } = c, id = T + 'ar', rocks = [[8, 2.6, 0], [-4, 2.6, 7], [-4, 2.6, -7]]; b.cyl(id, P(0, 0, 0), 15, 1.5, { rr: 0.6, surf: 'star', m: M }); b.sph(T + 'u1', P(0, -10.5, 0), 9, { surf: 'stone', g: 0, gr: 4, m: M }); down(c, [0, 0, 0], [36, 46, 36]); rocks.forEach((q, i) => b.cap(T + 'rk' + i, P(q[0], 2.4, q[2]), 1.35, 1.1, { surf: 'stone', g: 0, gr: 4, m: M })); bossEnt(c, id, [0, 1.5, -5], { rim: 11, charge: 1, gale: 1, rocks }); hearts(c, id, [[0, 2.6, 12], [0, 2.6, -12]]); return fin(c, id, [0, 2.6, 0], [0, 2, 9]); };
  // g10 すなの 円ばん：とっしんを ありじごくの あなへ さそいこむ
  X.sandpit = c => { const { b, T, P, M } = c, id = T + 'ar', pits = [[7.5, 0, 2.7], [-4, 6.5, 2.7], [-4, -6.5, 2.7]]; b.cyl(id, P(0, 0, 0), 15.5, 1.7, { rr: 0.8, surf: 'sand', m: M }); down(c, [0, 0, 0], [36, 46, 36]); pits.forEach((q, i) => { b.zone({ s: 'sphere', c: P(q[0], 1.9, q[1]), r: q[2], m: 'sticky', ms: M }); void i; }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(T + 'rb' + i, P(r3([cosD(a) * 14.6, 0, 0])[0], 2.2, r3([sinD(a) * 14.6, 0, 0])[0]), [1.3, 0.8 + (i % 3) * 0.5, 1.3], { rr: 0.3, surf: 'ruin', g: 0, gr: 4, m: M }); } bossEnt(c, id, [0, 1.7, 0], { rim: 11.6, charge: 2, pits }); hearts(c, id, [[0, 2.8, 11.5], [0, 2.8, -11.5]]); return fin(c, id, [0, 2.8, 0], [0, 2.2, 10]); };

  // ================== かくしシャード（まえからの 銀河の、道から はずれた 所） ==================
  // 星の どこかに ある きっかけ（trig）を みつけると、はしらない はずの はっしゃスターが 光る → むこうの うみに ほんの すこし つながった ばしょ（sec）→ シャード
  //   trig：button 花の ボタン / gold 金いろの てき 3びき / torch 消えた ランタン / bell 木の実の ベル
  const TRIG = {
    button: c => { c.ent('switch', c.pl, c.loc(0, -38, 215, 0.6), { id: c.T + 'sw', n2: c.num, look: 'bud' }); c.rt.push({ to: c.T + 'sw', max: 1500 }); return 'sw' + c.num; },
    gold: c => { [[30, 60], [-10, 190], [-45, 310]].forEach((q, i) => { const l0 = c.loc(i, q[0], q[1], 0.6); c.ent('walker', c.pl, l0, { id: c.T + 'gd' + i, look: 'goldie', flat: c.pos ? 1 : undefined, c: c.pos ? [l0[0] + 1.8, l0[1], l0[2]] : undefined, l0, ax: [0, 1, 0], w: (i % 2 ? -1 : 1) * 0.55, ph: i, dash: { T: 3.4, d: 0.5 }, kg: c.T, gn: 3 }); c.rt.push({ smack: c.T + 'gd' + i, max: 2400 }); }); return 'sw' + c.T; },
    torch: c => { [[48, 140], [0, 20], [-20, 200], [-60, 320]].forEach((q, i) => { c.ent('lantern', c.pl, c.loc(i, q[0], q[1], 0.9), { id: c.T + 'la' + i, grp: c.T }); c.rt.push({ to: c.T + 'la' + i, max: 1500 }); }); return 'lanterns' + c.T; },
    bell: c => { c.ent('nut', c.pl, c.b.ll(c.pl, -30, 160, 0.6), { id: c.T + 'n0' }); const R = c.b.B[c.pl].r, u = c.b.ll(c.pl, 5, 200, 5.4), k = c.b.ll(c.pl, 5, 200, 7.2); c.b.sph(c.T + 'bh', c.PP(k[0], k[1], k[2]), 0.9, { surf: 'star', g: 0, gr: 4, m: c.M }); c.ent('tgt', c.pl, u, { id: c.T + 'be', grp: c.T, gn: 1, r: 2.0 }); void R; c.rt.push({ hit: c.T + 'be', r: 9.5, nuts: [c.T + 'n0'], max: 3600 }); return 'sw' + c.T; },
  };
  function secret(c, q) { c.pos = q.pos; c.loc = (i, la, lo, h) => (q.pos ? q.pos[i] : c.b.ll(c.pl, la, lo, h)); const flag = TRIG[q.trig](c), T = c.T + 'z', at = q.at || [20, 235], o = [0, q.dy || 6, q.dz || 78], P = (x, y, z) => c.PP(o[0] + x, o[1] + y, o[2] + z), rt = [];
    const r = X[q.sec.k]({ b: c.b, sp: q.sec, T, P, M: c.M, ent: c.ent, pts: c.pts, rt, S: 'grass', k: c.k, hz: 0, mid: c.mid });
    c.ent('launch', c.pl, q.pos ? q.pos[q.pos.length - 1] : c.b.ll(c.pl, at[0], at[1], 0.9), { id: c.T + 'L', mode: 'star', T: 2.4, arc: 12, req: flag, to: { b: r.entry.b, l: r.entry.l, lift: 1.5 } }); c.rt.push({ to: c.T + 'L', launch: 1, max: 1800 }, { wait: 30 }, ...rt); c.ent('shard', r.endB, r.endL, Object.assign({ id: c.T + 's', alt: q.id }, r.endReq ? { req: r.endReq } : r.laneReq ? { req: r.laneReq } : {})); c.rt.push(c.T + 's'); }

  // ================== 銀河 ==================
  function make({ Builder, course: course0, T }) {
    // g14・g17 は 3a では やさしすぎた：てきと いがぐりを ふやす（foe）。道は おなじでも 時間が かわるので rev で べつの 記録に する
    const course = (b, mid, specs, meta) => { const up = /^g1[47]/.test(mid); return course0(b, mid, up ? specs.map(q => Object.assign({ foe: 1 }, q, q.k === 'trunk' ? { w: (q.w == null ? 3 : q.w) + 2 } : q.k === 'harvest' ? { w: (q.w || 0) + 2 } : q.k === 'room' ? { mice: (q.mice == null ? 1 : q.mice) + 1 } : {})) : specs, Object.assign({ redo: 1 }, up ? { rev: 2 } : {}, meta)); };
    const lay = { climb: k => [k * 74, k * 34, (k % 2) * 30], fall: k => [k * 78, -k * 26, 0], ring: k => r3([cosD(k * 0.62) * 130 - 130, k * 9, sinD(k * 0.62) * 130]), zig: k => [k * 72, (k % 2) * 30, (k % 3) * 24] };
    function g17() {
      const b = Builder('g17', T('さかさま ドールハウス', 'Topsy Dollhouse'), 'doll', { n1: [0.42, 0.66, 0.62], n2: [1.0, 0.86, 0.78], band: [0.7, 0.6, 0.3], sun: [0.3, 0.7, 0.6], sunc: [1, 0.95, 0.88], stars: 0 });
      const rA = { k: 'room' }, rD = { k: 'room', H: [12, 7, 12], seq: [['y-', 8, 8, 'z+'], ['z+', -8, 3, 'x-'], ['x-', -3, -8, 'y+'], ['y+', 8, -8, 'x+'], ['x+', 3, -8, 'y-']], exit: [0, 0], box: [['y-', -4, 5, 1.2, [2, 1.2, 2], 'wall'], ['z+', 2, 0, 1.6, [2.6, 1.8, 1.6], 'stage'], ['y+', -2, 2, 1.6, [2, 1.6, 2], 'quilt']], tack: [['x-', 4, -3], ['x-', 4, 0], ['x+', -3, 2]] }, rS = { k: 'room', H: [7, 21, 7], seq: [['y-', 3, 4, 'x+'], ['x+', 8, -4, 'z-', [[-6, 4.6], [3, -4.6]]], ['z-', -3, 17, 'x-', [[4.6, 12]]], ['x-', -6, 3, 'z+', [[4, 4.6]]], ['z+', 3, 12, 'y+', [[-4.6, 2]]]], exit: [3, -3], box: [['x+', -6, -2.4, 1.4, [1.4, 0.8, 4.6], 'stage'], ['x+', 3, 2.4, 1.4, [1.4, 0.8, 4.6], 'quilt'], ['z-', -2.4, 12, 1.4, [4.6, 0.8, 1.4], 'stage'], ['x-', 4, -2.4, 1.4, [1.4, 0.8, 4.6], 'quilt'], ['z+', 2.4, 2, 1.4, [4.6, 0.8, 1.4], 'stage']], tack: [['x+', -14, 0], ['x+', -14, 2.4], ['x-', -12, 0], ['z-', 0, 5], ['z-', 2.4, 5], ['z+', 4.4, 6]] }, rB = { k: 'room', H: [10, 8, 8], seq: [['y-', 6, -4, 'z+'], ['z+', -6, 4, 'x-'], ['x-', 4, -4, 'y+'], ['y+', 5, 4, 'x+']], exit: [-4, 3], tack: [['z+', 0, 2], ['z+', 3, 3], ['x-', 0, 0], ['x-', 0, 2.4], ['y+', 2, -2.5], ['y+', -4, 3.4]], box: [['y-', 0, 0, 1.2, [2, 1.2, 1.4], 'stage'], ['y+', -4, -4, 1.6, [1.6, 1.6, 1.6], 'quilt']] }, rC = { k: 'room', mice: 4, H: [9, 9, 9], seq: [['y-', -5, 6, 'z-'], ['z-', 5, -5, 'x+'], ['x+', 5, 4, 'y+'], ['y+', -6, -6, 'z+'], ['z+', 5, 5, 'y-']], exit: [4, 4] }; void rA;
      course(b, 'g17m1', [rA, { k: 'corridor', n: 4 }, { k: 'daruma', n: 3 }, rS, rB, { k: 'corridor', n: 5, side: 1 }, rC, { k: 'daruma', n: 4, back: 1 }, { k: 'corridor', n: 5 }], { surf: 'wall', name: T('かべは ゆかで てんじょうは ゆか', 'Every Wall Is a Floor'), desc: T('やじるしの いたを ふむと、部屋の「した」が かわる。かべから かべへ 歩いて 出口へ', 'Step on an arrow plate to change which way is down. Walk from wall to wall to the exit.'), par: 190 });
      course(b, 'g17m2', [{ k: 'daruma', n: 4 }, rS, { k: 'mansion' }, { k: 'corridor', n: 6, side: 1 }, rD, Object.assign({}, rC, { box: [['y-', 0, 0, 1.4, [2, 1.4, 2], 'stage'], ['z-', 0, 0, 1.4, [2, 2, 1.4], 'quilt'], ['x+', 0, 0, 1.4, [1.4, 2, 2], 'stage']] })], { secret: { id: 'g17x1', k: 2, on: 'Wy-', trig: 'gold', pos: [[-6, 1.6, 7], [2, 1.6, -8.5], [10, 1.6, 7], [11, 1.8, 0]], sec: { k: 'corridor', n: 6, side: 1 }, name: T('やねうらの まわりろうか', 'The Attic That Turns'), desc: T('おやしきの 屋根うらには、ケイトも しらない 部屋が ある', 'Above the big house is an attic even Yarna never knew about.'), hint: T('ボタンを さがす おやしきで、金いろの ねずみを 3びき', 'Catch three golden mice in the house of lost buttons') }, surf: 'wall', name: T('ケイトの なくした ボタン', 'Yarna\'s Lost Buttons'), desc: T('ひろい おやしきの 6つの かべから、ボタンを 5つ さがそう。どの じゅんばんでも いいよ', 'Search all six walls of one big house for five lost buttons, in any order you like.'), par: 180 });
      course(b, 'g17m3', [{ k: 'corridor', n: 6, side: 1 }, rB, { k: 'daruma', n: 4, back: 1 }, rC, rS, rD, { k: 'corridor', n: 6 }, { k: 'daruma', n: 3 }, { k: 'toybox', boss: { hp: 4, spd: 2.6, rs: 11, stun: 6, look: 'jackbox' } }], { surf: 'wall', kind: 'boss', name: T('ボス びっくりバッコン', 'Boss: Jack-in-the-Bonk'), desc: T('部屋を さかさまに して、ふたから おとそう。2かいめからは、とんだ ときを ねらって！', 'Turn the room upside down so it lands on its lid. After the first time, flip it while it is in the air!'), par: 230 });
      course(b, 'g17m4', [Object.assign({}, rA, { orb: 1 }), { k: 'corridor', n: 5, orb: 1 }, Object.assign({}, rC, { orb: 1 }), { k: 'daruma', n: 3, orb: 1 }], { kind: 'comet', timer: 100, surf: 'wall', name: T('おもちゃの すいせい', 'Toybox Comet'), desc: T('つぎの「した」を さきに かんがえて、かけらを あつめよう。はやいほど ランクが アップ（じかんぎれは ありません）', 'Think one "down" ahead and gather the orbs. Faster means a better rank (no time limit).'), par: 100 });
      course(b, 'g17hunt', [Object.assign({}, rB, { lumi: 0 }), { k: 'corridor', n: 5 }, { k: 'daruma', n: 3 }, { k: 'corridor', n: 6, side: 1, lumi: 1 }, rS, rA, { k: 'daruma', n: 4, back: 1 }, { k: 'corridor', n: 6 }, Object.assign({}, rC, { lumi: 2 })], { kind: 'hunt', surf: 'wall', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('家具の かげの ルミを みつけよう', 'Find the 3 hidden Lumi in this galaxy.'), par: 180 });
      b.d.deco = [{ dir: [-0.6, 0.3, -0.75], r: 34, col: [1, 0.8, 0.7], ring: 1 }, { dir: [0.7, 0.1, 0.7], r: 24, col: [0.6, 0.85, 0.8] }]; return b.d;
    }
    return [g17];
  }
  // ---------- 作りなおした 銀河の 場所（places/*.js）で つかう 道具（g5 から） ----------
  // const K = kit({ b, g:'g5', T, dir, rev:3 }) → 体・もの・道すじを たてる みじかい 名前と、場所を つなぐ trip()
  function kit({ b, g, dir, rev, surf }) {
    const D = Math.PI / 180, B = b.B, K = { mid: '', pre: '', pts: {}, D };
    const add = K.add = (a, c) => [a[0] + c[0], a[1] + c[1], a[2] + c[2]], sub = K.sub = (a, c) => [a[0] - c[0], a[1] - c[1], a[2] - c[2]], mul = K.mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = K.dot = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2]; K.nrm = a => mul(a, 1 / Math.sqrt(dot(a, a))); K.rotN = (la, lo) => [(90 - la) * D, lo * D, 0];
    const body = K.body = (id, k, p, o) => { id = g + id; if (B[id]) throw new Error('two bodies ' + id); b.body(id, k, r3(p), {}, Object.assign({ m: [K.mid] }, o)); return id; };
    const ent = K.ent = (k, bid, l, o) => { const e = Object.assign({ m: [K.mid] }, o || {}); if (e.id) e.id = K.pre + e.id; return b.ent(k, bid && g + bid, r3(l), e); };
    const ll = K.ll = (bid, la, lo, h) => mul(dir(la, lo), B[g + bid].r + (h == null ? 1 : h)); K.pt = (k, bid, l) => { K.pts[k] = bid ? { b: g + bid, l: r3(l) } : r3(l); return k; };
    K.coins = (bid, q) => q.forEach(c => ent('coin', bid, ll(bid, c[0], c[1], c[2] == null ? 1 : c[2]))); K.coinP = q => q.forEach(p => ent('coin', null, p)); K.coinR = (bid, n, r, y) => { for (let i = 0; i < n; i++) ent('coin', bid, [r * cosD(i * 360 / n * D), y, r * sinD(i * 360 / n * D)]); };
    K.down = (c, h) => b.zone({ s: 'box', c: r3(c), h, m: 'dir', dir: [0, -1, 0], ms: [K.mid] }); K.launch = (bid, l, id, req) => { ent('launch', bid, l, { id, req }); return K.pre + id; }; K.isl = (id, p, r, o) => body(id, 'y', p, Object.assign({ r, hh: 1, rr: 0.35, surf }, o || {}));
    K.gw = (v, d, T) => ({ v, d, T: T || 0.9, hide: 1 }); K.hop = (rt, k, j, tol) => rt.push({ to: k, j: j || 4.6, tol: tol || 1.0, land: 1 }); K.set = id => { K.mid = K.pre = id; K.pts = {}; };
    // 場所を 道に つなぐ：1つめは はじまり、2つめからは 通過点。はっしゃ星の 行き先は つぎの 場所の 入り口
    K.trip = (id, stops, meta, sec) => {
      K.set(id); let xr = null; const made = stops.map(f => f()), route = [], legs = [];
      made.forEach((q, i) => { if (i) { b.ent('cp', q.entry.b, q.entry.l.map(v => v * 0.999), { m: [id], id: id + 'cp' + i }); route.push({ wait: 30 }); } legs.push({ i: route.length, st: q.entry }); route.push(...q.rt); if (sec && sec.after === i) xr = route.slice();
        if (i < made.length - 1) { const e = b.d.ents.find(x => x.id === q.end), nx = made[i + 1].entry; Object.assign(e, { mode: 'star', T: 2.6, arc: 14, lane: 1, to: { b: nx.b, l: nx.l.slice(), lift: 1.5 } }); route.push({ to: q.end, launch: 1 }); } else if (q.last) route.push(q.last); });
      const hunt = meta.kind === 'hunt', st = made[0].entry; b.mission(Object.assign({ id, rev, redo: 1, soft: 1, start: { b: st.b, l: st.l, fw: made[0].fw || [0, 0, 1] }, shard: hunt ? undefined : id + 's', lumi: hunt ? 3 : undefined, pts: K.pts, route, legs, long: hunt || meta.kind === 'comet' ? 0 : 1, par: 200 }, meta));
      for (const e of b.d.ents) if (e.m && e.m[0] === '' && B[e.b]) e.m = B[e.b].m.slice(); // 場所の そとで おいた もの（道の わきの てきなど）は、のっている 足場と おなじ ミッションに 出る
      if (sec) { const srt = [], o = sec.o; secret({ b, T: sec.id, k: 2, num: 900 + +g.slice(1), mid: id, M: [id], ent: (k, bi, l, e) => b.ent(k, bi, l, Object.assign({ m: [id] }, e || {})), pts: K.pts, rt: srt, pl: sec.pl, PP: (x, y, z) => [o[0] + x, o[1] + y, o[2] + z] }, sec); (b.d.extra = b.d.extra || []).push({ id: sec.id, as: id, redo: 1, rev, kind: 'secret', name: sec.name, desc: sec.desc, hint: sec.hint, start: { b: st.b, l: st.l, fw: made[0].fw || [0, 0, 1] }, shard: sec.id + 's', pts: K.pts, route: xr.concat([{ wait: 30 }], sec.pre || [], srt), par: 140, long: 0, mech: ['secret'], goal: 'secret' }); } };
    return K;
  }
  const GalaxyWorlds = { sections: X, secret, make, kit, help: { sinD, cosD, TAU, r3, hyp, down, foe, round, ringPosts, bossEnt, hearts, fin } };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyWorlds; else root.GalaxyWorlds = GalaxyWorlds;
})(typeof window !== 'undefined' ? window : globalThis);
