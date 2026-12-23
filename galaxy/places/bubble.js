// ぐるぐる星わたり：g5 ぷかぷか あわ星ぐんの 場所。window.GalaxyPlacesBubble
// ---------------------------------------------------------------------------------
// テーマは「うく・しずむ・ながれる」。設計は docs/galaxy-stage-plan.md。
//   m1 はこぶ：a あわの 牧場 / b つながった 水そう / c 手紙の いかだ
//   m2 月と 水：d ふりこの 月 / e 灯台と 貝 / f しおの 月
//   m3 すいせい：s もぐって とびだす 海
//   hunt：g つりざおの さんばし / h びんの 池 / i せっけんの 塔
//   m4 てがみを とどける：p 大波の 浜 / q はっぱの かさ / z うずしおおう
// 体（bodies）の id は 'g5' + 場所の 文字 + 's0' + 名前。しかけは bubble.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g5', T('ぷかぷか あわ星ぐん', 'Bubble Bay'), 'ocean', { n1: [0.04, 0.28, 0.55], n2: [0.25, 0.85, 0.85], band: [0.6, 0.7, 0.3], sun: [0.3, 0.65, -0.6], sunc: [0.9, 1, 1], stars: 0.9 });
      b.d.deco = [{ dir: [-0.5, 0.2, -0.8], r: 44, col: [0.4, 0.8, 0.95], ring: 0 }, { dir: [0.7, 0.5, -0.4], r: 18, col: [0.8, 1, 0.9], ring: 1 }, { dir: [0.0, -0.4, 0.9], r: 20, col: [0.5, 0.6, 1] }];
      const K = WORLDS.kit({ b, g: 'g5', dir, rev: 3, surf: 'moss' }), { add, sub, mul, nrm, body, ent, ll, pt, coins, coinP, coinR, down, launch, isl, gw, hop, D } = K;
      const LOOK = { urchin: { look: 'urchin', hop: { T: 3.4, h: 0.7 } }, angler: { look: 'angler', dash: { T: 4, d: 0.4 } }, puffer: { look: 'puffer', bnc: 1 } }, wtr = (n, c, h, y) => { ent('wsea', null, [c[0], y, c[2]], { id: 'sea' + n, h, dp: 1.2 }); b.zone({ s: 'box', c: [c[0], y - 4.4, c[2]], h: [h[0], 4.2, h[1]], m: 'swim', ms: [K.mid] }); /* 海に おちても、ジャンプで およいで もどれる（down の あとに よぶ） */ }, foe = (bid, l, kind, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l) }, LOOK[kind], o || {}));

      // ================== a：あわの 牧場（あわに のって、まいごを むかえに） ==================
      function placeA() {
        const X = (x, y, z) => [x, y, z], rt = []; down(X(44, 4, 0), [66, 22, 26]); wtr('a', X(45, 0, 0), [62, 24], -0.5); const thorn = (q, r) => q.forEach(p => ent('thn', null, X(p[0], 0.4, p[1]), { rad: r || 0.7 })), kid = (n, x, z, nst, sl) => { const id = 'as0k' + n; body(id, 'y', X(x, -1.1, z), { r: 0.9, hh: 0.5, rr: 0.3, surf: 'stone', g: 0 }); ent('kid', id, [0, 1.0, 0], { id: 'kd' + n, nst: K.pre + nst, sl }); }, nest = (n, x, z) => { isl('as0' + n, X(x, -1, z), 4.6, { surf: 'moss' }); ent('nst', 'as0' + n, [0, 1.1, 0], { id: 'ns' + n, fl: 'a' + n }); }, bub = (n, bid, l, req) => ent('bubb', bid, l, { id: 'bb' + n, req }), ride = (n, w, fl) => rt.push({ bub: K.pre + 'bb' + n, w, fl, max: 3000 });
        isl('as0a', X(0, -1, 0), 4.8); bub(0, 'as0a', [2.6, 1.6, 0]); kid(0, 11, 2.6, 'nsb', 0); thorn([[8, -2.6], [8, -5], [15, 2.8], [15, 5.4], [15, 7.8], [15, -5.6]]); nest('b', 26, 0); ride(0, [[8, 1.6], [11, 1.8], [15, -1.6], [20, 0], [26, 0]], 'ab');
        // 2つめ：よこ風の 中に ふたり
        bub(1, 'as0b', [3.0, 1.6, 0], 'ab'); ent('blow', null, X(42, 0, 0), { h: [5, 10], a: [0, 0, 3.0] }); kid(1, 36, -6.4, 'nsc', 0); kid(2, 47, 5.4, 'nsc', 1); thorn([[36, -1.4], [36, 1.0], [36, 3.4], [41.4, 8.2], [44, 8.2], [46.6, 9.2], [41.6, -0.6], [44, 1.0], [47, -1.0], [51.6, 4.0], [51.6, 6.6]]); nest('c', 60, 0); ride(1, [[33, -4.6], [36, -5.2], [41, -5.4], [46.6, -5.2], [50.4, -3.4], [50, 0.6], [47.8, 4.2], [49.4, 1.2], [54, 0.2], [60, 0]], 'ac');
        // 3つめ：さんにん。のせるほど あわが 大きくなって、せまい 所を 通れない。どの子から むかえに 行く？
        bub(2, 'as0c', [3.0, 1.6, 0], 'ac'); kid(3, 70, 0, 'nsd', 0); kid(4, 78, -8.4, 'nsd', 1); kid(5, 78, 8.4, 'nsd', 2); kid(6, 62.4, -7.2, 'nsd', 3); thorn([[74.4, -3.4], [77, -4.0], [79.6, -4.4], [82.0, -5.6], [74.4, 3.4], [77, 4.0], [79.6, 4.4], [82.0, 5.6], [74, -11.6], [77, -12.4], [80, -12.4], [74, 11.6], [77, 12.4], [80, 12.4], [84.4, -9.6], [84.4, 9.6]]); nest('d', 90, 0); ent('blow', null, X(78, 0, 0), { h: [3.4, 2.6], a: [-1.2, 0, 0] });
        ride(2, [[62.6, -5.6], [68, -6.4], [71, -7.8], [77.4, -8.2], [71, -7.8], [66.4, 0], [71, 7.8], [77.4, 8.2], [71, 7.8], [67, 3.4], [70, 0], [78, 0], [84, 0], [90, 0]], 'ad');
        coinP([X(8, 0.6, 1.6), X(18, 0.6, -0.8), X(21, 0.6, 0), X(33, 0.6, -4.6), X(41, 0.6, -5.4), X(54, 0.6, 0.2), X(66.4, 0.6, 0), X(74, 0.6, 0), X(82, 0.6, 0)]); isl('as0x', X(47, -1, -11.4), 2); ent('crystal', 'as0x', [0, 2.2, 0], { id: 'acr' }); ent('heart', 'as0b', [-2, 2, -3], {});
        return { entry: { b: 'g5as0a', l: [-3, 1.6, 0] }, fw: [1, 0, 0], rt, end: launch('as0d', [2.4, 1.6, 2.2], 'aL', 'ad') };
      }

      // ================== b：つながった 水そう（水を となりへ おくって、いかだの 階段を つくる） ==================
      function placeB() {
        const o = [150, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = [], U = 1.9; down(X(42, 10, 0), [58, 27, 22]);
        const well = (n, y, cs, adj, lv0) => { ent('well', null, X(cs[0][0], y, cs[0][1]), { id: 'wl' + n, cs: cs.map(c => [c[0] + o[0], c[1] + o[2]]), adj, lv0, u: U, mx: 5, y }); cs.forEach((c, i) => { body('bs0' + n + i, 'y', X(c[0], y - 0.5, c[1]), { r: 2.0, hh: 0.5, rr: 0.25, surf: 'stage', g: 0, mg: { k: 'well', e: K.pre + 'wl' + n, c: i } }); pt('b' + n + i, 'bs0' + n + i, [0, 1, 0]); }); }, plan = (n, q) => q.forEach(s => { if (s.length > 1) rt.push({ pump: K.pre + 'wl' + n, a: +s[0], z: +s[1] }); else rt.push({ to: 'b' + n + s, j: 5.2, tol: 0.9, land: 1, still: K.pre + 'wl' + n }); });
        const lv = (n, x, y, z, r) => isl('bs0' + n, X(x, y * U - 1, z), r || 4);
        lv('a', 0, 1, 0, 4.2); well('p', 0, [[7.6, 0], [13.2, 0], [18.8, 0]], [[0, 1], [1, 2]], [2, 1, 0]); lv('b', 26.4, 3, 0, 4.2); pt('bb', 'bs0b', [-2.2, 1.5, 0]); plan('p', ['0', '01', '1', '12', '12', '0', '01', '1', '2']); hop(rt, 'bb', 5.4, 1.4); ent('cp', 'bs0b', [-1.4, 1.5, 2.2], { id: 'bcp' });
        // 2つめ：わかれ道の 水そう。むこうの 水も つかう
        well('q', 2 * U, [[34, 0], [39.6, 0], [39.6, -5.6], [45.2, 0], [50.8, 0]], [[0, 1], [1, 2], [1, 3], [3, 4]], [1, 1, 1, 0, 0]); lv('c', 58.4, 5, 0, 4.2); pt('bc0', 'bs0b', [2.2, 1.5, 0]); rt.push({ to: 'bc0', tol: 1 }); plan('q', ['0', '1', '13', '0', '01', '1', '13', '2', '21', '1', '3', '34', '34', '1', '13', '3', '4']); pt('bc', 'bs0c', [-2.2, 1.5, 0]); hop(rt, 'bc', 5.4, 1.4); ent('cp', 'bs0c', [-1.4, 1.5, 2.2], { id: 'bcq' });
        // 3つめ：わに なった 水そう。ひとまわりしながら 水を あつめる
        well('r', 4 * U, [[66, 0], [71.6, 0], [75.5, -4], [79.4, 0], [75.5, 4]], [[0, 1], [1, 2], [2, 3], [3, 4], [1, 4]], [1, 2, 2, 0, 1]); lv('d', 87, 8, 0, 4.2); pt('bc2', 'bs0c', [2.2, 1.5, 0]); rt.push({ to: 'bc2', tol: 1 }); plan('r', ['0', '1', '2', '23', '1', '12', '2', '23', '23', '1', '14', '0', '01', '1', '4', '3']); pt('bd', 'bs0d', [-2.2, 1.5, 0]); hop(rt, 'bd', 5.4, 1.4); coinP([X(7.6, 5.2, 0), X(13.2, 5.6, 0), X(18.8, 6.6, 0), X(34, 9, 0), X(39.6, 9, 0), X(45.2, 9.6, 0), X(50.8, 10.4, 0), X(39.6, 8.4, -5.6)]); body('bs0x', 'y', X(39.6, 4 * U + 0.4, -12), { r: 1.7, hh: 0.6, rr: 0.3, surf: 'moss' }); ent('crystal', 'bs0x', [0, 1.8, 0], { id: 'bcr' }); ent('heart', 'bs0b', [0, 2, -2.8], {});
        return { entry: { b: 'g5bs0a', l: [-2.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0d', [1.6, 1.6, 1.4], 'bL') };
      }

      // ================== c：手紙の いかだ（スピンで こぐ） ==================
      function placeC() {
        const o = [300, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = [], Q = q => q.map(v => [v[0] + o[0], v[1] + o[2], ...v.slice(2)]); down(X(70, 6, 0), [96, 18, 24]); wtr('c', X(70, 0, 0), [84, 24], -0.45);
        const sea = (n, x0, at, dock, box, rk, flow, mails, way, whl) => { const rid = 'cs0r' + n; body(rid, 'y', X(at[0], -0.4, at[1]), { r: 2.1, hh: 0.4, rr: 0.2, surf: 'stage', mg: { k: 'raft', e: K.pre + 'rf' + n } }); rk.forEach((r, i) => body('cs0k' + n + i, 'y', X(r[0], -1 + (i % 3) * 0.35, r[1]), { r: r[2] - 0.2, hh: 1.6, rr: 0.7, surf: 'stone', g: 0 })); ent('raft', null, X(at[0], 0, at[1]), { id: 'rf' + n, body: 'g5' + rid, at: Q([at])[0], dock: Q([dock])[0], box: [box[0] + o[0], box[1] + o[0], box[2], box[3]], rk: Q(rk), flow: Q(flow), whl: Q(whl || []), fl: 'c' + n }); mails.forEach((m, i) => ent('mail', null, X(m[0], 1.1, m[1]), { id: 'ml' + n + i, grp: K.pre + 'rf' + n, sl: i })); pt('cr' + n, rid, [0, 0.9, 0]); rt.push({ to: 'cr' + n, j: 5, tol: 1.1, land: 1 }, { row: K.pre + 'rf' + n, w: Q(way), fl: 'c' + n, max: 6000 }); };
        isl('cs0a', X(0, -1, 0), 4.2); sea(0, 0, [6.6, 0], [34, 0], [6.6, 34, -9, 9], [[17, -1.5, 1.5], [25.6, 6.4, 1.5], [26, -6.6, 1.5]], [], [[12, 5], [22, -5]], [[12, 4.4], [17.6, 3.6], [21.6, -3.6], [28, -1], [34, 0]]); isl('cs0b', X(40.6, -1, 0), 4.2); pt('cb', 'cs0b', [-2, 1.5, 0]); rt.push({ to: 'cb', j: 5, tol: 1.4, land: 1 }); ent('cp', 'cs0b', [0, 1.5, 2.4], { id: 'ccp' });
        // 2つめ：よこへ おす しおの 中を、うず石を よけて
        sea(1, 0, [47.2, 0], [82, 0], [47.2, 82, -11, 11], [[55, 0, 1.8], [61.5, 6.6, 1.5], [63, -5.6, 1.6], [70, 1.2, 1.8], [76, -6.6, 1.5], [76.4, 6.4, 1.5]], [[60, 0, 4, 11, 0, -2.4], [71, 0, 4, 11, 0, 2.4]], [[55, 6.6], [63.4, -1.6], [70, -6.6], [71, 7.2]], [[55, 6], [59, 3.6], [63.6, -0.6], [66.6, -4.4], [70, -5.8], [73.4, -2.4], [77, 0], [82, 0]]);
        isl('cs0d', X(88.6, -1, 0), 4.2); pt('cd', 'cs0d', [-2, 1.5, 0]); rt.push({ to: 'cd', j: 5, tol: 1.4, land: 1 }); ent('cp', 'cs0d', [0, 1.5, 2.4], { id: 'ccq' });
        // 3つめ：うずの まわりを まわる。うずに のれば、こがなくても まわりこめる
        sea(2, 0, [95.2, 0], [135, 0], [95.2, 135, -11, 11], [[107, 0, 1.5], [122, 0, 1.5], [114.6, 9, 1.4], [114.6, -9, 1.4]], [], [[107, -6.6], [113.4, 0.4], [122, 6.6], [128, -5]], [[101, -4], [107, -6.2], [111.6, -3.4], [113.4, 0.2], [116.6, 4], [122, 6.2], [127, 2], [128, -4], [131, -2], [135, 0]], [[107, 0, 8.5, 3.4], [122, 0, 8.5, -3.4]]);
        isl('cs0e', X(141.6, -1, 0), 4.2); pt('ce', 'cs0e', [-2, 1.5, 0]); rt.push({ to: 'ce', j: 5, tol: 1.4, land: 1 }); coinP([X(101, 1.2, 4), X(107, 1.2, 5.6), X(122, 1.2, -5.6), X(131, 1.2, 0), X(12, 1.2, -4), X(17.4, 1.2, 4.6), X(30, 1.2, 0), X(51, 1.2, 4), X(59, 1.2, 3), X(66, 1.2, -4.8), X(74, 1.2, -1), X(79, 1.2, 0)]); isl('cs0x', X(30, -1, -12.4), 1.9); ent('crystal', 'cs0x', [0, 2, 0], { id: 'ccr' }); ent('heart', 'cs0b', [1.4, 2, -2.6], {}); ent('shard', 'cs0e', [1.4, 2.2, 0], { id: 's' });
        return { entry: { b: 'g5cs0a', l: [-2.2, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：ふりこの 月（まん中で ドスン。しゃがめば しずまる） ==================
      function placeD() {
        const X = (x, y, z) => [x, y, z], rt = [], Lh = 8; down(X(50, 6, 2), [70, 24, 26]);
        const moon = (n, x, y, z, ax, th0, mx) => { const id = 'ds0m' + n; body(id, 'y', X(x, y - 0.4, z), { r: 2.1, hh: 0.4, rr: 0.3, surf: 'star', g: 0, mg: { k: 'swg', e: K.pre + 'sw' + n } }); ent('swg', null, X(x, y - 0.4 + Lh, z), { id: 'sw' + n, piv: X(x, y - 0.4 + Lh, z), L: Lh, ax, th0: th0 || 0, mx: mx || 1.02 }); pt('dm' + n, id, [0, 0.9, 0]); }, up = (n, th) => rt.push({ swup: K.pre + 'sw' + n, th }), off = (n, k, sg) => rt.push({ swoff: K.pre + 'sw' + n, to: k, sg });
        isl('ds0a', X(0, -1, 0), 4.4); moon(0, 10, -0.6, 0, [1, 0, 0]); rt.push({ to: 'dm0', j: 5.4, tol: 1.2, land: 1 }); up(0, 0.96); isl('ds0b', X(23.4, 2.4, 0), 3.8, {}); pt('db', 'ds0b', [-1.6, 1.5, 0]); off(0, 'db', 1);
        // 2つめ：はじめから 大きく ゆれている。のって、しゃがんで しずめる
        moon(1, 31.4, 2.8, 0, [0, 0, 1], 0.62); rt.push({ swon: K.pre + 'sw1', to: 'dm1' }, { swcalm: K.pre + 'sw1' }); isl('ds0c', X(39.2, 2.4, 0), 3.4); pt('dc', 'ds0c', [-1.4, 1.5, 0]); rt.push({ to: 'dc', j: 5.4, tol: 1.3, land: 1 }); ent('cp', 'ds0c', [0, 1.5, 1.8], { id: 'dcp' });
        // 3つめ：月から 月へ
        moon(2, 48.8, 2.8, 0, [1, 0, 0]); pt('dc2', 'ds0c', [2, 1.5, 0]); rt.push({ to: 'dc2', tol: 0.8 }, { to: 'dm2', j: 6.8, tol: 1.2, land: 1 }); up(2, 0.96); moon(3, 65, 3.0, 0, [1, 0, 0]); off(2, 'dm3', 1); up(3, 0.98); isl('ds0e', X(78.6, 6.4, 0), 4); pt('de', 'ds0e', [-1.8, 1.5, 0]); off(3, 'de', 1); ent('cp', 'ds0e', [0, 1.5, 2.2], { id: 'dcq' });
        // 4つめ：よこむきの 月。こぎかたは おなじでも、とぶ 先は よこ
        moon(4, 88.6, 7.0, 0, [0, 0, 1]); pt('de2', 'ds0e', [2.4, 1.5, 0]); rt.push({ to: 'de2', tol: 0.8 }, { to: 'dm4', j: 6.8, tol: 1.2, land: 1 }); up(4, 0.96); isl('ds0g', X(88.6, 10.2, 13.4), 4); pt('dg', 'ds0g', [0, 1.5, -1.8]); off(4, 'dg', 1);
        coinP([X(16.6, 4.8, 0), X(18.4, 5.4, 0), X(31.4, 5, 4), X(31.4, 5, -4), X(56, 8.2, 0), X(58, 8, 0), X(72.6, 9, 0), X(74, 9.4, 0), X(10, 1.4, 0), X(48.8, 4.4, 0), X(88.6, 12.4, 7), X(88.6, 13, 8.6)]); isl('ds0x', X(31.4, 6.0, 11.4), 1.8, { hh: 0.6 }); ent('crystal', 'ds0x', [0, 1.8, 0], { id: 'dcr' }); ent('heart', 'ds0b', [0, 2, 2.6], {});
        return { entry: { b: 'g5ds0a', l: [-2.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ds0g', [0, 1.6, 1.8], 'dL') };
      }

      // ================== e：灯台と 貝（ひかりで ひらき、かげで とじる） ==================
      function placeE() {
        const o = [170, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = [], P = 'es0p'; isl(P, X(0, -1, 0), 15.5, { surf: 'sand', rr: 0.6 }); down(X(0, 8, 0), [22, 20, 22]); wtr('e', X(0, 0, 0), [34, 34], -0.7); const at = q => q.map(p => [p[0] + o[0], p[1] + o[2]]), rk = [[4.6, -4.6, 1.5], [-7.2, 2.4, 1.6], [1.2, 9.4, 1.5], [9.4, 4.4, 1.3]];
        ent('lamp', null, X(0, 6, 0), { id: 'lp', y: 6, ps: at([[0, 0], [-9.4, -8.0], [9.6, -8.6]]), rk: rk.map(r => [r[0] + o[0], r[1] + o[2], r[2]]), fish: [{ r: 2.3, R: 10.9, T: 13, ph: 0 }, { r: 2.0, R: 7.6, T: -9, ph: 2 }], c: [o[0], o[2]] }); rk.forEach((r, i) => body('es0k' + i, 'y', X(r[0], 0.8, r[1]), { r: r[2], hh: 1.2, rr: 0.5, surf: 'stone', g: 0 }));
        const cl = [[5.2, 1.6], [-3.4, 6.0], [8.0, -7.2], [-11.6, 4.2], [2.6, 12.6], [-5.2, -11.2], [-9.2, 9.4], [12.6, 0.4], [8.6, 9.8]]; cl.forEach((c, i) => ent('clam', P, [c[0], 1.4, c[1]], { id: 'cm' + i, lamp: K.pre + 'lp', fl: 'e' + i, sl: i })); [[-5.2, -3.2], [4.4, 6.4]].forEach((w, i) => ent('lwh', P, [w[0], 1.6, w[1]], { id: 'lw' + i, lamp: K.pre + 'lp' })); const sp = [0, 0, 2, 1, 2, 0, 0, 2, 1], lp = [[0, 0], [-9.4, -8.0], [9.6, -8.6]]; let now = 0;
        [0, 1, 6, 5, 3, 8, 7, 2, 4].forEach(i => { if (sp[i] !== now) { now = sp[i]; rt.push({ lampk: K.pre + 'lw1', lamp: K.pre + 'lp', k: now }); } const c = cl[i], l = lp[sp[i]], d = [c[0] - l[0], c[1] - l[1]], n = Math.sqrt(d[0] * d[0] + d[1] * d[1]); pt('ec' + i, P, [c[0] + d[0] / n * 1.7, 1.5, c[1] + d[1] / n * 1.7]); rt.push({ clam: K.pre + 'cm' + i, at: 'ec' + i, fl: 'e' + i }); }); ent('all', P, [0, 12, 0], { of: ['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8'], fl: 'ex' }); rt.push({ flag: 'ex' });
        coinR(P, 10, 13.6, 2); ent('crystal', P, [9.4, 4.4, 4.4], { id: 'ecr' }); ent('heart', P, [-12, 2, -5], {}); foe(P, [0, 1.6, -11.5], 'urchin'); foe(P, [-3, 1.6, -5.5], 'angler');
        return { entry: { b: 'g5es0p', l: [-1.5, 1.5, -5] }, rt, end: launch(P, [0, 1.6, -8.4], 'eL', 'ex') };
      }

      // ================== f：しおの 月（ついてくる 月の 下で、水が もちあがる） ==================
      function placeF() {
        const o = [320, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = []; down(X(66, 8, 0), [90, 24, 14]); wtr('f', X(62, 0, 0), [82, 20], -0.6); const tm = K.pre + 'tm', raft = (n, x, t) => { body('fs0r' + n, 'y', X(x, -0.5, 0), { r: 1.95, hh: 0.5, rr: 0.25, surf: 'stage', g: 0, mg: { k: 'tide', e: K.pre + (t || 'tm') } }); pt('f' + n, 'fs0r' + n, [0, 1, 0]); }, wall = (n, x) => { body('fs0w' + n, 'b', X(x, 9.8, 0), { h: [0.4, 5.8, 3.6], rr: 0.3, surf: 'metal', g: 0, nv: 1 }); }, go = (k, o) => rt.push(Object.assign({ to: k, j: 4.8, tol: 1.0, land: 1 }, o || {})), hi = (n, y) => rt.push({ tide: 'g5fs0r' + n, min: y });
        ent('tmn', null, X(0, 0, 0), { id: 'tm', x0: X(16, 0, 0)[0], x1: X(62, 0, 0)[0], y: 0, z: 0, H: 4, w: 10, v: 2.4 }); isl('fs0a', X(0, -1, 0), 4.2); [6.4, 11.8, 17.2, 22.6].forEach((x, i) => raft('a' + i, x)); isl('fs0b', X(29.2, 3.2, 0), 4); pt('fb', 'fs0b', [-2, 1.5, 0]); ['fa0', 'fa1', 'fa2', 'fa3'].forEach(k => go(k)); hi('a3', 2.8); go('fb', { j: 5.2, tol: 1.3 }); ent('cp', 'fs0b', [0, 1.5, 2.4], { id: 'fcp' });
        // 2つめ：高い 水では くぐれない 門。月を おいて、はやく くぐる
        [35.8, 41.2, 46.6, 52.4].forEach((x, i) => raft('b' + i, x)); wall(0, 43.9); pt('fb2', 'fs0b', [2.4, 1.5, 0]); isl('fs0c', X(59, 3.2, 0), 4); pt('fc', 'fs0c', [-2, 1.5, 0]); rt.push({ to: 'fb2', tol: 1 }); ['fb0', 'fb1', 'fbr', 'fb3'].forEach(k => go(k)); pts2('fbr', 'fs0rb2'); hi('b3', 2.8); go('fc', { j: 5.2, tol: 1.4 });
        // 3つめ：月は ここより 先へ こない。かぎに かけて、さきに おくる
        ent('cp', 'fs0c', [0, 1.5, 2.4], { id: 'fcq' }); ent('thk', 'fs0c', [1.4, 1.7, -2.2], { id: 'hk', tmn: tm, hx: X(83.4, 0, 0)[0] }); [65.6, 71, 76.4, 81.8].forEach((x, i) => raft('c' + i, x)); wall(1, 68.3); isl('fs0d', X(88.6, 3.2, 0), 4.2); rt.push({ thook: K.pre + 'hk' }); hi('c3', 3.4); pt('fc2', 'fs0c', [2.4, 1.5, 0]); rt.push({ to: 'fc2', tol: 1 }); ['fc0', 'fc1', 'fcr', 'fc3'].forEach(k => go(k)); pts2('fcr', 'fs0rc2'); pt('fd', 'fs0d', [-2, 1.5, 0]); go('fd', { j: 5.2, tol: 1.4 });
        // 4つめ：いったり きたりする 月。となりが ちょうどよい 高さに なるのを 見て わたる
        ent('cp', 'fs0d', [0, 1.5, 2.4], { id: 'fcp3' }); ent('tmn', null, X(110, 0, 0), { id: 'tn', x0: X(94, 0, 0)[0], x1: X(126, 0, 0)[0], y: 0, z: 0, H: 6.4, w: 9, v: 3, auto: 15 }); [95.2, 100.6, 106, 111.4, 116.8, 122.2].forEach((x, i) => raft('d' + i, x, 'tn')); wall(2, 108.7); pt('fd2', 'fs0d', [2.6, 1.5, 0]); rt.push({ to: 'fd2', tol: 1 }); ['fd0r', 'fd1r', 'fd2r', 'fd3r', 'fd4r', 'fd5r'].forEach((k, i) => { pts2(k, 'fs0rd' + i); rt.push({ stepf: k, wall: i === 3 ? 108.7 + o[0] : undefined }); }); isl('fs0e', X(129, 5.0, 0), 4.2); pt('fe', 'fs0e', [-2, 1.5, 0]); rt.push({ stepf: 'fe' });
        coinP([X(6.4, 4, 0), X(11.8, 4.6, 0), X(17.2, 5.2, 0), X(22.6, 6.6, 0), X(35.8, 3.4, 0), X(41.2, 1.8, 0), X(46.6, 1.6, 0), X(52.4, 4, 0), X(65.6, 1.6, 0), X(76.4, 4.6, 0)]); body('fs0x', 'y', X(11.8, 7.0, -4.6), { r: 1.5, hh: 0.5, rr: 0.3, surf: 'moss' }); ent('crystal', 'fs0x', [0, 1.7, 0], { id: 'fcr' }); ent('heart', 'fs0c', [0, 2, 0], {}); ent('shard', 'fs0e', [1.4, 2.2, 0], { id: 's' });
        return { entry: { b: 'g5fs0a', l: [-2.2, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }
      const pts2 = (k, bid) => pt(k, bid, [0, 1, 0]);

      // ================== s：もぐって とびだす 海（すいせい） ==================
      function placeS() {
        const rt = [], LEN = 318, Y = -10; down([LEN / 2, 4, 0], [LEN / 2 + 14, 24, 13]); let or = 0; const orb = p => { ent('orb', null, p, { id: 'or' + or }); or++; };
        isl('ss0a', [-3, -1, 0], 4.6, { surf: 'moss' }); body('ss0f', 'b', [LEN / 2 + 2, Y - 1, 0], { h: [LEN / 2 - 1, 1, 6], rr: 0.4, surf: 'sand', g: 1, gr: 24 }); [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) body('ss0s' + (s > 0 ? 'r' : 'l') + i, 'b', [(i + 0.5) * LEN / 6 + 2, -4.6, s * 6.8], { h: [LEN / 12 - 0.2, 5.6 + (i % 2) * 0.5, 0.9], rr: 0.6, surf: i % 2 ? 'stone' : 'moss', g: 0 }); });
        ent('sea', null, [LEN / 2 + 1.4, 0, 0], { id: 'se', h: [LEN / 2, 6], top: 0, dp: 10 }); const W = [['o', 24, 1.2], ['u', 46, -3.4], ['o', 68, 2.6], ['o', 90, 2.6], ['u', 110, -4.6], ['u', 126, -4.6], ['o', 150, 4.0], ['u', 172, -5.2], ['o', 194, 4.0], ['o', 216, 4.6], ['u', 238, -5.6], ['o', 262, 5.2], ['o', 288, 5.2]]; let n = 0;
        W.forEach((q, i) => { if (q[0] === 'o') { const h = (q[2] - Y) / 2; body('ss0w' + i, 'b', [q[1], Y + h, 0], { h: [0.9, h, 5.8], rr: 0.35, surf: 'stone', g: 0 }); rt.push({ over: q[1], h: q[2] }); if (n++ % 2 === 0) orb([q[1], q[2] + 2.6, 0]); else ent('coin', null, [q[1], q[2] + 2.4, 0]); ent('coin', null, [q[1] - 11, -6, 0]); } else { const h = (6 - q[2]) / 2; body('ss0w' + i, 'b', [q[1], q[2] + h, 0], { h: [0.9, h, 5.8], rr: 0.35, surf: 'moss', g: 0 }); rt.push({ under: q[1], y: q[2] - 2.0 }); if (i % 2) orb([q[1] + 1.4, q[2] - 2.2, 0]); else ent('coin', null, [q[1] + 1.4, q[2] - 2, 0]); } });
        [['a', 60], ['b', 141], ['c', 228]].forEach(q => { isl('ss0b' + q[0], [q[1], -0.7, 3.8], 1.7, { hh: 0.6, g: 1 }); ent('cp', 'ss0b' + q[0], [0, 1.1, 0], { id: 'cp' + q[0], rad: 7 }); }); isl('ss0e', [LEN + 6, -0.8, 0], 5.4); ent('shard', 'ss0e', [1, 2.2, 0], { id: 's', req: 'orbs' }); rt.push({ shore: LEN + 3.4 }); return { entry: { b: 'g5ss0a', l: [-2, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：つりざおの さんばし（かくれルミ 1） ==================
      function placeG() {
        const X = (x, y, z) => [x, y, z], rt = []; down(X(6, 6, 0), [30, 16, 26]); wtr('g', X(10, 0, 0), [32, 26], -0.9); isl('gs0a', X(0, -1, 0), 4.6); body('gs0b', 'b', X(8.4, -0.3, 0), { h: [4.6, 0.3, 1.3], rr: 0.15, surf: 'stage' }); isl('gs0c', X(14.6, -0.8, 0), 2.2, { hh: 0.8, surf: 'stage' });
        const sp = [{ c: [14.6, 7.4], rx: 5.4, rz: 2.6, T: 9 }, { c: [22, -2], rx: 3.2, rz: 5.4, T: 8, ph: 1 }, { c: [14.6, 0], rx: 7.4, rz: 7.4, T: 11, ph: 2 }, { c: [14.6, -1], rx: 6.6, rz: 8.8, T: -9, ph: 0 }]; ent('pier', 'gs0c', [0, 1.2, 0], { id: 'pr', R: 7, wy: -0.9, sp, fl: 'g0' }); pt('gc', 'gs0c', [0, 1.3, 0]); rt.push({ to: 'gc', tol: 0.6 }, { angl: K.pre + 'pr', at: 'gc', fl: 'g0', max: 6000 }); ent('lumi', 'gs0c', [0, 2.3, 0], { id: 'lu1', n2: 0, req: 'g0' }); rt.push(K.pre + 'lu1');
        coinP([X(5, 0.9, 0), X(7, 0.9, 0), X(9, 0.9, 0), X(11, 0.9, 0)]); ent('heart', 'gs0a', [-2, 2, 2.6], {}); return { entry: { b: 'g5gs0a', l: [-2, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('gs0a', [0, 1.6, -2.8], 'gL', 'lumi0') };
      }

      // ================== h：びんの 池（ドスンの なみで はこぶ） ==================
      function placeH() {
        const o = [110, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = [], P = 'hs0p', R = 14.5; isl(P, X(0, -1, 0), R, { surf: 'water', rr: 0.8 }); down(X(0, 8, 0), [21, 20, 21]); const rk = [[0, 0, 1.7], [-6.4, -5, 1.4], [6.6, 5.4, 1.4], [6, -6.6, 1.4], [-6.6, 6, 1.4]]; rk.forEach((r, i) => body('hs0k' + i, 'y', X(r[0], 0.7, r[1]), { r: r[2], hh: 1.3, rr: 0.6, surf: 'stone', g: 0 }));
        const bt = (n, l, gl, w, flow) => { ent('bott', P, [l[0], 1.35, l[1]], { id: 'bt' + n, sl: n, gl, R: 11.2, rk, flow: flow || [], fl: 'h' + n }); rt.push({ herd: K.pre + 'bt' + n, w: w.concat([gl]), fl: 'h' + n, max: 5000 }); }; bt(0, [-3, 6.4], [4.2, 9.6], [], []); bt(1, [7.6, -1.6], [-1.4, -9.8], [[1.6, -5.2]], []); bt(2, [-9.6, 1.6], [10.8, 0], [[-2.6, -3.4], [3.4, -2.6]], []); bt(3, [9.4, 7.4], [-10.6, 3.6], [[2.2, 8.4], [-2.8, 4]], []);
        ent('all', P, [0, 12, 0], { of: ['h0', 'h1', 'h2', 'h3'], fl: 'hx' }); rt.push({ flag: 'hx' }); ent('lumi', P, [4.4, 2.4, 0], { id: 'lu2', n2: 1, req: 'hx' }); rt.push(K.pre + 'lu2'); coinR(P, 8, 12.4, 2); ent('crystal', P, [0, 4.2, 0], { id: 'hcr' }); ent('heart', P, [-11, 2, -5], {});
        return { entry: { b: 'g5hs0p', l: [-7, 1.5, 9] }, rt, end: launch(P, [-3.4, 1.8, 0], 'hL', 'lumi1') };
      }

      // ================== i：せっけんの 塔（空中で スピンすると、足もとに あわの 台） ==================
      function placeI() {
        const o = [220, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = []; down(X(16, 16, 0), [36, 32, 18]); const dish = (n, bid, l) => { ent('soapd', bid, l, { id: 'sd' + n, cnt: 3 }); rt.push({ soap: K.pre + 'sd' + n }); }, up = (k, bid, l, f) => { pt(k, bid, l); rt.push({ foam: k, max: 1500, f }); };
        for (let i = 0; i < 3; i++) body('is0f' + i, 'y', X(-6 + i * 0.1, -20, 0), { r: 1.6, hh: 0.3, rr: 0.28, surf: 'chalk', g: 0, mg: { k: 'foam', i } }); isl('is0a', X(0, -1, 0), 5); dish(0, 'is0a', [0.6, 1.2, 1.6]); isl('is0b', X(9, 3.6, 0), 3.6); up('ib', 'is0b', [-1.4, 1.5, 0]); dish(1, 'is0b', [0.8, 1.2, 1.6]); isl('is0c', X(27.6, 3.6, 0), 3.8); up('ic', 'is0c', [-1.6, 1.5, 0]); dish(2, 'is0c', [0.6, 1.2, 1.8]); isl('is0d', X(27.6, 10.6, -8.4), 3.6); up('id', 'is0d', [0, 1.5, 1.6]); dish(3, 'is0d', [1.4, 1.2, 1.0]);
        isl('is0e', X(10.6, 14.4, -8.4), 4); up('ie', 'is0e', [1.8, 1.5, 0]); dish(4, 'is0e', [-1.0, 1.2, 1.8]); isl('is0g', X(-4.6, 19.4, 1.6), 3.8); up('ig', 'is0g', [1.6, 1.5, -1]); ent('lumi', 'is0g', [0, 2.2, 0], { id: 'lu3', n2: 2 }); coinP([X(5, 4.6, 0), X(14, 6.6, 0), X(18, 6.8, 0), X(22, 6.6, 0), X(27.6, 8, -4), X(27.6, 9.4, -3.4), X(21, 15, -8.4), X(17, 15.8, -8.4)]); body('is0x', 'y', X(18.4, 9.4, 6.4), { r: 1.5, hh: 0.5, rr: 0.3, surf: 'moss' }); ent('crystal', 'is0x', [0, 1.7, 0], { id: 'icr' }); ent('heart', 'is0c', [2, 2, 0], {});
        return { entry: { b: 'g5is0a', l: [-2.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 'lu3' };
      }

      // ================== p：大波の 浜（岩の かげで やりすごし、かえりは 波に のる） ==================
      function placeP() {
        const X = (x, y, z) => [x, y, z], rt = [], W = 5.6; body('ps0f', 'b', X(39, -1, 0), { h: [41, 1, W], rr: 0.4, surf: 'sand' }); down(X(38, 8, 0), [58, 20, 16]); wtr('p', X(38, 0, 0), [62, 30], -1.1); isl('ps0t', X(-7.2, 5.2, 0), 4.4); const st = [[11, 2.4], [20.6, -2.4], [30.4, 2.0]], sd = [[40.4, -2.2], [49.6, 2.4], [58.6, -1.4]];
        st.forEach((r, i) => body('ps0r' + i, 'b', X(r[0], 1.1, r[1]), { h: [0.7, 1.7, 1.7], rr: 0.45, surf: 'stone', g: 0 })); sd.forEach((r, i) => body('ps0s' + i, 'y', X(r[0], 0.9, r[1]), { r: 1.5, hh: 1.2, rr: 0.4, surf: 'sand', g: 0, mg: { k: 'sand', n: 2 } })); isl('ps0e', X(73, 1.4, 0), 4.2);
        ent('wavs', null, X(40, 0, 0), { id: 'wv', x0: 86, x1: 1.5, z: 0, hz: W, y: 0, T: 6.4, v: 14, hgt: 2.6, ride: 'p0', rk: st.map(r => [r[0], r[1], 2.1]).concat(sd.map((r, i) => [r[0], r[1], 1.7, 'g5ps0s' + i])) }); ent('mail', 'ps0e', [1, 2.1, 0], { id: 'pk', fl: 'p0', sl: 3 });
        st.concat(sd).forEach((r, i) => { pt('p' + i, null, X(r[0] - 1.7, 0.5, r[1])); rt.push({ shelter: 'p' + i, wv: K.pre + 'wv' }); }); pt('pe', 'ps0e', [-2, 1.5, 0]); rt.push({ shelter: 'pe', wv: K.pre + 'wv', j: 5.6 }, { grab: K.pre + 'pk', fl: 'p0' }); pt('pb', null, X(64, 0.5, 0)); rt.push({ to: 'pb', tol: 1.4 }, { surf: K.pre + 'wv' }); pt('pt', 'ps0t', [1, 1.5, 0]); rt.push({ to: 'pt', tol: 1.6, land: 1 });
        coinP([X(15, 1, 0), X(25, 1, 0), X(35, 1, 0), X(45, 1, 0), X(54, 1, 0), X(64, 1, 0), X(50, 4.4, 0), X(40, 4.4, 0), X(30, 4.4, 0), X(20, 4.4, 0)]); ent('crystal', null, X(30.4, 4.6, 2), { id: 'pcr' }); ent('heart', 'ps0e', [0, 2, 2.6], {});
        return { entry: { p: null, b: 'g5ps0f', l: [-37, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ps0t', [-1.6, 1.6, 0], 'pL', 'p0') };
      }

      // ================== r：くじらの ゆうびん（せなかの 右・左に よると、くじらが まがる） ==================
      function placeR() {
        const o = [250, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = []; down(X(0, 6, 0), [48, 16, 48]); wtr('r', X(0, 0, 0), [44, 44], -0.5); const at = (a, r, y) => X(r * cosD(a * D), y, r * sinD(a * D)); isl('rs0c', X(0, -1, 0), 8, { surf: 'moss' }); isl('rs0a', X(22, -1, -9.4), 4.6); pt('ra', 'rs0a', [0, 1.5, 2.6]);
        body('rs0w', 'y', X(22, -0.2, 0), { r: 3.0, hh: 0.7, rr: 0.5, surf: 'chalk', g: 0, nv: 1, mg: { k: 'whale', e: K.pre + 'wh' } }); const rk = [[52, 27, 1.9], [80, 16.4, 1.9], [112, 23, 2.0], [140, 29, 1.9], [166, 17.4, 1.9], [196, 25, 2.0], [226, 16.6, 1.9], [250, 28, 1.9], [282, 21, 2.0]]; rk.forEach((r, i) => body('rs0k' + i, 'y', at(r[0], r[1], -0.6 + (i % 3) * 0.3), { r: r[2] - 0.3, hh: 1.6, rr: 0.7, surf: 'stone', g: 0 }));
        const ml = [[40, 18], [80, 25.6], [112, 15.4], [140, 20.6], [168, 27.4], [198, 16], [226, 25], [252, 18.6], [284, 28], [38, 27], [66, 16.4], [126, 15.6], [182, 28.6], [212, 15.6], [238, 28], [306, 17]]; ent('whale', null, X(0, 0, 0), { id: 'wh', c: r3(X(0, 0, 0)), R0: 22, r0: 13.6, r1: 30.4, y: -0.2, v: 6.4, a0: 0, rk, fl: 'r0' }); ml.forEach((m, i) => ent('mail', null, at(m[0], m[1], 2.0), { id: 'wm' + i, grp: K.pre + 'wh', sl: i })); pt('rw', 'rs0w', [0, 1.2, 0]); rt.push({ to: 'ra', tol: 1 }, { to: 'rw', j: 5, tol: 1.4, land: 1 }, { whale: K.pre + 'wh', w: ml, fl: 'r0', max: 9000 }); isl('rs0e', X(29.4, -0.6, -6.4), 2.6); pt('re', 'rs0a', [0, 1.5, 0]); rt.push({ to: 're', j: 7.2, tol: 1.6, land: 1 });
        coinR('rs0a', 5, 3.4, 2); [20, 60, 96, 126, 154, 182, 212, 240, 268].forEach((a, i) => coinP([at(a, i % 2 ? 25 : 19, 2)])); ent('crystal', 'rs0c', [0, 3, 0], { id: 'rcr' }); ent('heart', 'rs0a', [-2.6, 2, -1.6], {});
        return { entry: { b: 'g5rs0a', l: [0, 1.5, -2] }, fw: [0, 0, 1], rt, end: launch('rs0a', [2.8, 1.6, -0.6], 'rL', 'r0') };
      }

      // ================== q：はっぱの かさ（たきの 下に 立って、むいた 方へ ながす） ==================
      function placeQ() {
        const o = [130, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = []; down(X(28, 7, 0), [46, 20, 22]); wtr('q', X(27, 0, 0), [46, 24], -0.7); const fall = (n, x, z, mv) => ent('fall', null, X(x, 0.5, z), Object.assign({ id: 'fa' + n, hi: 9 }, mv || {})), bkt = (n, x, z, fa, orb, need) => { ent('bkt', null, X(x, 0.6, z), { id: 'bk' + n, fl: 'q' + n, need: need || 2.4, orb, sl: n }); rt.push({ pour2: K.pre + 'bk' + n, fa: K.pre + 'fa' + fa, fl: 'q' + n, pr: K.pre + 'pr' + (n < 1 ? 0 : n < 3 ? 1 : 2) }); }, leaf = (n, bid, l) => ent('prsl', bid, l, { id: 'pr' + n });
        const step = (k, x, fl) => { isl('qs0' + k, X(x, -1, 0), 1.7, { gw: gw(fl, [0, 7, 0], 0.9) }); pt('q' + k, 'qs0' + k, [0, 1.5, 0]); };
        isl('qs0a', X(0, -1, 0), 7); leaf(0, 'qs0a', [-3.6, 1.6, 2.6]); fall(0, 1.6, 0); bkt(0, 4.6, 2.0, 0); isl('qs0b', X(25.4, -1, 0), 7.4); pt('qb', 'qs0b', [-5, 1.5, 0]); step('m', 10.4, 'q0'); step('o', 14.8, 'q0'); rt.push({ flag: 'q0', v: 1 }); hop(rt, 'qm', 4.8, 0.9); hop(rt, 'qo', 4.8, 0.9); hop(rt, 'qb', 5, 1.4); ent('cp', 'qs0b', [-5.4, 1.5, 2.6], { id: 'qcp' });
        // 2つめ：おけが たきの まわりを まわる。むきを かえながら
        leaf(1, 'qs0b', [-4.0, 1.6, -3.4]); fall(1, 25.4, 0); ent('bkt', null, X(28.8, 0.6, 0), { id: 'bk1', fl: 'q1', need: 3.2, sl: 1, orb: { c: X(25.4, 0.6, 0), R: 3.6, T: 12 } }); rt.push({ pour2: K.pre + 'bk1', fa: K.pre + 'fa1', fl: 'q1', pr: K.pre + 'pr1' }); step('n', 36.3, 'q1'); step('p', 40.9, 'q1'); isl('qs0c', X(52.4, -1, 0), 8); pt('qc', 'qs0c', [-5.6, 1.5, 0]); rt.push({ flag: 'q1', v: 1 }); hop(rt, 'qn', 4.8, 0.9); hop(rt, 'qp', 4.8, 0.9); hop(rt, 'qc', 5, 1.4); ent('cp', 'qs0c', [-6, 1.5, 2.6], { id: 'qcq' });
        // 3つめ：たきの ほうが うごく。おけは 2つ
        leaf(2, 'qs0c', [-4.6, 1.6, -4.0]); ent('fall', null, X(52.4, 0.5, 0), { id: 'fa2', hi: 9, sway: { d: [0, 0, 3.6], T: 11 } }); ent('bkt', null, X(56, 0.6, 3.0), { id: 'bk2', fl: 'q2', need: 1.8, sl: 2 }); ent('bkt', null, X(48.8, 0.6, -3.0), { id: 'bk3', fl: 'q3', need: 1.8, sl: 3 }); ent('bkt', null, X(56, 0.6, -3.4), { id: 'bk4', fl: 'q4', need: 1.8, sl: 4 }); ent('bkt', null, X(48.8, 0.6, 3.4), { id: 'bk5', fl: 'q5', need: 1.8, sl: 5 }); [2, 3, 4, 5].forEach(n => rt.push({ pour2: K.pre + 'bk' + n, fa: K.pre + 'fa2', fl: 'q' + n, pr: K.pre + 'pr2' })); ent('all', 'qs0c', [0, 12, 0], { of: ['q2', 'q3', 'q4', 'q5'], fl: 'qx' }); rt.push({ flag: 'qx' });
        foe('qs0c', [0, 1.6, 6.4], 'urchin'); foe('qs0b', [2, 1.6, 5.4], 'puffer'); coinP([X(12.6, 1.8, 0), X(38.6, 1.8, 0)]); coinR('qs0a', 6, 5.8, 2); coinR('qs0c', 6, 7, 2); ent('crystal', 'qs0b', [5.8, 2, -3], { id: 'qcr' }); ent('heart', 'qs0c', [-3, 2, 6], {});
        return { entry: { b: 'g5qs0a', l: [-5, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('qs0c', [6.4, 1.6, 0], 'qL', 'qx') };
      }

      // ================== z：うずしおおう（せんを あけて、うずを ひっくりかえす） ==================
      function placeZ() {
        const c = [330, 0, 0], R = 12.5, P = 'zs0p', rt = []; body(P, 's', c, { r: R, surf: 'water' }); const N = [[62, 20], [8, 80], [8, 200], [8, 320], [-54, 140], [-54, 320]];
        N.forEach((q, i) => { const n = dir(q[0], q[1]), u = nrm(sub([0, 1, 0], mul(n, n[1]))), v = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]]; ent('drn', P, mul(n, R + 0.05), { id: 'dn' + i }); const w = 4.3 / R; [0, 1].forEach(k => { const a = (i % 2 ? 0 : 0.5) * Math.PI / 1 + k * Math.PI, t = add(mul(u, cosD(a)), mul(v, sinD(a))); ent('hdl', P, mul(add(mul(n, cosD(w)), mul(t, sinD(w))), R + 0.7), { id: 'hd' + i + k, drn: K.pre + 'dn' + i }); }); });
        ent('boss', P, mul([0, 1, 0], R), { id: 'boss', rad: 1.7, hp: 3, spd: 0.4, peg: 1, drain: 1, cam: 1, gap: 0.42, layers: [1, 2, 2], rs: 9, stun: 6.5, look: 'tide' }); ent('heart', P, ll(P, -86, 0, 1), {}); ent('heart', P, ll(P, 36, 140, 1), {}); ent('heart', P, ll(P, -20, 260, 1), {}); coins(P, [[0, 20], [0, 140], [0, 260], [40, 260]]);
        rt.push({ boss: 1, max: 16000 }); b.ent('shard', 'g5' + P, r3(mul(nrm([0.2, 1, 0.1]), R + 1)), { m: [K.mid], id: 'g5m4s', req: 'boss' }); return { entry: { b: 'g5' + P, l: r3(mul(nrm([-0.6, -0.7, 0.4]), R + 0.5)) }, rt, last: 'g5m4s' };
      }

      const trip = K.trip;
      trip('g5m1', [placeA, placeB, placeC], { mech: ['bubbleride', 'waterlock', 'raftrow'], goal: 'deliver', name: T('あわの パイプめぐり', 'Bubble Pipes'), desc: T('あわに のって まいごを むかえに。水を となりへ おくって いかだを もちあげ、手紙を ひろいながら 海を こごう', 'Float in a bubble to fetch lost little ones, pump water to raise the rafts, then row out to collect the mail.') });
      trip('g5m2', [placeD, placeE, placeF], { mech: ['moonswing', 'clamlight', 'tidemoon'], goal: 'tide', name: T('ゆれる 月の はし', 'The Swinging Moon'), desc: T('ふりこの 月を ドスンで 大きく ゆらし、灯台の 光で 貝を ひらき、しおの 月と いっしょに 海を わたろう', 'Pound a hanging moon into a bigger swing, open clams with lighthouse light, and cross the sea with the tide moon.') });
      trip('g5m3', [placeS], { kind: 'comet', mech: ['lagoon'], goal: 'comet', name: T('あわの すいせい', 'Bubble Comet'), desc: T('ドスンで ふかく もぐり、はなして 海から とびだそう。ふかいほど 高く とべる。かべの 上と 下を ぬけて ゴールへ', 'Hold pound to dive, let go to burst out of the sea. The deeper you go, the higher you leap. Race over and under the reefs.'), par: 60 });
      trip('g5hunt', [placeG, placeH, placeI], { kind: 'hunt', mech: ['fishing', 'ripples', 'soapstep'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('つりざおで つり、ドスンの なみで びんを はこび、せっけんの あわを ふんで、3びきの ルミを みつけよう', 'Cast a line, push bottles with pound waves, and climb on soap bubbles to find 3 hidden Lumi.'), par: 150 });
      trip('g5m4', [placeP, placeR, placeQ, placeZ], { kind: 'boss', rev: 4, shard: 'g5m4s', mech: ['bigwave', 'whaleride', 'leafparasol', 'drainking'], goal: 'boss', name: T('ボス うずしおおう', 'Boss: Whirlpool King'), desc: T('大波を やりすごし、はっぱの かさで 水を ながし、うずの せんを あけて 王さまを 引きこもう！ 3かい', 'Shelter from the big waves, steer waterfalls with a leaf, then open the drains to pull the king in! 3 hits.'), par: 240 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesBubble = api;
})(typeof window !== 'undefined' ? window : globalThis);
