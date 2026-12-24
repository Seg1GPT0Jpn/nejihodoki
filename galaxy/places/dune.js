// ぐるぐる星わたり：g10 すなの さばくの 場所。window.GalaxyPlacesDune
// ---------------------------------------------------------------------------------
// テーマは「砂 ＝ かくす・ながれる・うまる」。設計は docs/galaxy-stage-plan.md。
//   m1 さばくの ころがり：a 砂の かいだん / b うずもれた 都 / c ころがる 岩
//   m2 ながれる すな：d とぶ じゅうたん / e しんきろう / f みずぶくろ
//   m4 すいせい：j つむじ風の わ
//   hunt：g つぼの いれかえ / h らくだの ならべかえ / k すなネズミの 星
//   m3 ボス：p ワームの のりつぎ / q 石の あし / z サンドワーム（水がめと どろ）
// 体（bodies）の id は 'g10' + 場所の 文字 + 's0' + 名前。しかけは dune.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g10', T('すなの さばく', 'Dune Sea'), 'sand', { n1: [0.45, 0.25, 0.1], n2: [1, 0.75, 0.35], band: [0.6, 0.5, 0.4], sun: [0.3, 0.5, -0.8], sunc: [1, 0.85, 0.6], stars: 0.6 });
      b.d.deco = [{ dir: [0.5, 0.2, -0.8], r: 70, col: [1, 0.7, 0.35], ring: 0 }, { dir: [-0.8, 0.3, -0.4], r: 22, col: [0.9, 0.6, 0.4], ring: 1 }, { dir: [0.0, -0.4, 0.9], r: 28, col: [0.95, 0.85, 0.5] }];
      const K = WORLDS.kit({ b, g: 'g10', dir, rev: 3, surf: 'sand' }), { add, body, ent, ll, pt, coins, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { surf: 'stone', gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); };
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.6, z), Object.assign({ h: [hx, 0.6, hz], rr: 0.3, surf: 'sand' }, o || {}));

      // ときどき ふくらむ サボテンと、かおを だす 小さな ワーム。正しい 道と しかけの まわりには おかない
      const thorns = (l, look, y) => l.forEach((q, i) => ent('spike', q[0], [q[1], y || 1.45, q[2]], { look, pulse: { T: 3.2, d: 0.4, o: (i * 0.37) % 1 } }));

      // ================== a：砂の かいだん（せんを ひねって、となりの はしらへ 砂を ながす） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], c = 3.4, SU = 1.85; down(X(40, 12, 2), [66, 40, 24]);
        const set = (n, x0, y0, h0, tap, H, sol, cap) => { const N = h0.length, L = (N - 1) * c, g = 'as0' + n; slab(g + 'g', X, x0 + L / 2 - 2, y0, 5.6, L / 2 + 6, 3.7); ent('sdc', null, X(x0, y0 + 1, 0), { id: 'sd' + n, h0, tap, at: h0.map((_, i) => r3(X(x0 + i * c, y0 + 0.5, 3.3))), cap: cap || 5, H, o: r3(X(x0, y0, 0)), c, top: r3(X(x0 + L + 5.4, y0 + H * SU + 0.5, 0)), fl: 'a' + n }); h0.forEach((_, i) => body(g + 'c' + i, 'b', X(x0 + i * c, y0 - 6, 0), { h: [1.62, 6, 1.62], rr: 0.1, surf: 'sand', cv: 1, mg: { k: 'sdc', e: K.pre + 'sd' + n, n: i } })); isl(g + 't', X(x0 + L + 5.4, y0 + H * SU - 1, 0), 3.6, { surf: 'stone' }); pt('a' + n + 't', g + 't', [-0.6, 1.5, 0]); rt.push({ taps: K.pre + 'sd' + n, sol }, { climb: K.pre + 'sd' + n, fl: 'a' + n, pt: 'a' + n + 't' }); return [x0 + L + 5.4, y0 + H * SU]; };
        const A1 = set('a', 0, 0, [2, 3, 1], [[0, 1], [1, 2], [2, 0]], 4, [0, 1, 1]); cp('as0at', [0.6, 1.5, 1.4], 'acp');
        const A2 = set('b', A1[0] + 9.4, A1[1], [3, 1, 4, 2], [[0, 2], [1, 0], [2, 3], [3, 1]], 5, [0, 2, 0, 2, 2, 3]); pt('ab', 'as0bg', [-9.6, 1.1, 0]); rt.splice(rt.length - 2, 0, { to: 'ab', j: 5, tol: 1.4, land: 1 }); cp('as0bt', [0.6, 1.5, 1.4], 'acq');
        const A3 = set('c', A2[0] + 9.4, A2[1], [1, 2, 4, 4, 4], [[0, 1], [1, 0, 2], [2, 1, 3], [3, 2, 4], [4, 3]], 6, [0, 1, 0, 2, 1, 3, 2]); pt('ac', 'as0cg', [-11.4, 1.1, 0]); rt.splice(rt.length - 2, 0, { to: 'ac', j: 5, tol: 1.4, land: 1 });
        void A3; coinP([X(0, 1.4, 6.6), X(3.4, 1.4, 6.6), X(6.8, 1.4, 6.6), X(A1[0] + 12, A1[1] + 1.4, 7), X(A1[0] + 17, A1[1] + 1.4, 7), X(A2[0] + 13, A2[1] + 1.4, 7), X(A2[0] + 19, A2[1] + 1.4, 7)]); isl('as0x', X(A1[0] + 14, A1[1] - 1, 13.4), 2); ent('crystal', 'as0x', [0, 2, 0], { id: 'acr' }); ent('heart', 'as0bt', [-1.6, 2, -1.6], {}); foe('as0cg', [6, 1.2, 1], 'scarab', { w: 0.5, c: [5, 1.2, 1] });
        thorns([['as0ag', -6.1, -2.5], ['as0ag', -4, 1], ['as0bg', -9.2, 1.7], ['as0bg', 8.3, -0.4]], 'cactus', 1.05);
        return { entry: { b: 'g10as0ag', l: [-7.6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('as0ct', [2, 1.6, 0], 'aL', 'ac') };
      }

      // ================== b：うずもれた 都（ドスンで ほって、石の 数字から しるしを さがす） ==================
      function placeB() {
        const X = at([170, 0, 0]), rt = []; down(X(44, 8, 0), [64, 26, 26]);
        const site = (n, x, N, k2, sl, md, kp, by) => { const c = 2.9; slab('bs0' + n, X, x, 0, 0, N * c / 2 + 1.6, k2 * c / 2 + 1.4); ent('dgf', null, X(x, 1, 0), { id: 'dg' + n, o: r3(X(x, 0, 0)), c, nx: N, k2, sl, md, kp, fl: 'b' + n }); rt.push({ dig: K.pre + 'dg' + n, by, fl: 'b' + n }); };
        // 1つめ：しるし 1つ。数字は しるしまでの 歩数
        site('a', 0, 4, 4, [[3, 2]], 0, 6, [[1, 1], [2, 2], [3, 2]]); steps(X, rt, 'b', 'u', [10.6, 15.2], 0, 0, 'ba');
        // 2つめ：しるし 3つ。いちばん 近い ものまでの 歩数
        site('b', 25.6, 5, 5, [[4, 0], [1, 4], [0, 1]], 0, 6, [[0, 2], [0, 1], [2, 2], [3, 1], [4, 0], [2, 3], [1, 4]]); { const q = rt.pop(); pt('bb', 'bs0b', [-7.6, 1.1, 0]); hop(rt, 'bb', 5, 1.3); rt.push(q); } cp('bs0b', [-7.8, 1.1, 2.4], 'bcp'); steps(X, rt, 'b', 'v', [37.6, 42.2], 0, 0, 'bb');
        // 3つめ：数字は まわり 8ますの しるしの 数
        site('c', 54, 6, 5, [[1, 1], [2, 3], [5, 0], [5, 3]], 1, 7, [[0, 2], [1, 2], [1, 1], [2, 2], [2, 3], [4, 1], [5, 0], [4, 3], [4, 2], [5, 3]]); { const q = rt.pop(); pt('bc', 'bs0c', [-9, 1.1, 0]); hop(rt, 'bc', 5, 1.3); rt.push(q); } cp('bs0c', [-9.2, 1.1, 2.4], 'bcq');
        [['a', 0, 5.8, 5.8], ['b', 25.6, 7.4, 7.4], ['c', 54, 8.8, 7.4]].forEach(([n, x, hx, hz]) => { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((s, i) => body('bs0' + n + 'p' + i, 'p', X(x + s[0] * hx, 1.3 + (i % 3) * 0.3, s[1] * hz), { r: 0.45, hl: 1 + (i % 3) * 0.3, surf: 'ruin', g: 0, cv: 1 })); for (let i = 0; i < 16; i++) { const a = i * 0.3927; ent('coin', null, X(x + cosD(a) * (hx - 0.9), 1.5, sinD(a) * (hz - 0.9))); if (n !== 'a') ent('coin', null, X(x + cosD(a) * (hx - 3.4), 1.5, sinD(a) * (hz - 3.4))); } });
        isl('bs0x', X(25.6, -1, -12.6), 2.2); ent('crystal', 'bs0x', [0, 2, 0], { id: 'bcr' }); ent('heart', 'bs0b', [0, 1.6, -8], {}); foe('bs0c', [0, 1.2, -5], 'scarab', { w: 0.4, c: [0, 1.2, -4.4] });
        return { entry: { b: 'g10bs0a', l: [-6.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('bs0c', [9.4, 1.2, 0], 'bL', 'bc') };
      }

      // ================== c：ころがる 岩（一れつに なると ころがって くる。よけて、穴へ さそう） ==================
      function placeC() {
        const X = at([350, 0, 0]), rt = [], c = 3.6; down(X(46, 8, 0), [70, 26, 28]);
        const yard = (n, x, map, r0) => { const W = map[0].length, H = map.length, o = [x - (W - 1) * c / 2, -(H - 1) * c / 2], P = (a, z, y) => X(o[0] + a * c, y, o[1] + z * c); slab('cs0' + n, X, x, 0, 0, W * c / 2 + 1.6, H * c / 2 + 1.6); map.forEach((r, z) => [...r].forEach((q, a) => { if (q === '#') body('cs0' + n + 'w' + a + z, 'b', P(a, z, 0.95), { h: [1.7, 0.95, 1.7], rr: 0.25, surf: 'ruin', g: 0, cv: 1 }); if (q === '%') body('cs0' + n + 'k' + a + z, 'b', P(a, z, 0.95), { h: [1.6, 0.95, 1.6], rr: 0.25, surf: 'stone', g: 0, cv: 1, gw: { v: 'c' + n + 'k' + a + '_' + z, d: [0, -5, 0], T: 0.35, a: 1, b: 0, hide: 1 } }); })); ent('rkr', null, X(x, 1, 0), { id: 'rk' + n, o: r3(P(0, 0, 0)), c, map, r0, rs: r3(X(x - W * c / 2 - 0.2, 0.5, H * c / 2 - 0.4)), fl: 'c' + n }); rt.push({ rock: K.pre + 'rk' + n, fl: 'c' + n }); };
        yard('a', 0, ['.#.....', '.......', '...#...', '.#....#', '.O...#.'], [1, 2]); steps(X, rt, 'c', 'u', [17.6, 22.2], 0, 0, 'ca');
        yard('b', 41, ['...%....', '........', '..#.....', '..#..#..', '.....O.#', '..%#.#..'], [7, 1]); { const q = rt.pop(); pt('cb', 'cs0b', [-14.8, 1.1, 0]); hop(rt, 'cb', 5, 1.3); rt.push(q); } cp('cs0b', [-15, 1.1, 2.6], 'ccp'); steps(X, rt, 'c', 'v', [60.6, 65.2], 0, 0, 'cb');
        yard('c', 85, ['...%.%...', '..#......', '.#...#...', '.O.....#.', '...#..#..', '%.#....#.'], [4, 2]); { const q = rt.pop(); pt('cc', 'cs0c', [-16.6, 1.1, 0]); hop(rt, 'cc', 5, 1.3); rt.push(q); } cp('cs0c', [-16.8, 1.1, 2.6], 'ccq');
        coinP([X(-6, 1.4, 0), X(5, 1.4, -3.6), X(34, 1.4, 5), X(48, 1.4, -5), X(80, 1.4, 3.4), X(92, 1.4, -4)]); isl('cs0x', X(41, -1, -16.4), 2.2); ent('crystal', 'cs0x', [0, 2, 0], { id: 'ccr' }); ent('heart', 'cs0b', [-15, 1.6, -9], {}); ent('shard', 'cs0c', [17, 2, 0], { id: 's', req: 'cc' });
        return { entry: { b: 'g10cs0a', l: [-13, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：とぶ じゅうたん（ずれて 立った 方へ すすむ） ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], W = (x, z) => [x, z]; down(X(84, 8, 0), [110, 26, 40]);
        const fly = (n, x, bx, rk, st, v, y) => { ent('cpt', null, X(x, 1, 0), { id: 'cp' + n, body: 'g10ds0' + n + 'c', dock: W(x, 0), y: 0, v, bx, rk, st, fl: 'd' + n }); body('ds0' + n + 'c', 'b', X(x, -0.25, 0), { h: [1.75, 0.25, 1.75], rr: 0.15, surf: 'felt', cv: 1, mg: { k: 'cpt', e: K.pre + 'cp' + n } }); rk.forEach((r, i) => body('ds0' + n + 'r' + i, 'p', X(r[0], 0.4, r[1]), { r: r[2] - 0.35, hl: 2.4, surf: 'ruin', g: 0, cv: 1 })); rt.push({ fly: K.pre + 'cp' + n, fl: 'd' + n }); void y; };
        const goal = (n, x, z, to) => { body('ds0' + n + 'k', 'y', X(x, -11.4, z), { r: 0.6, hh: 0.3, rr: 0.25, gr: 6, cv: 1, surf: 'sand' }); isl('ds0' + n + 'g', X(x, -1, z), 3.8, { gw: gw('d' + n, [0, 9, 0], 1.2) }); pt('d' + n, 'ds0' + n + 'g', [0, 1.5, 0]); rt.push({ ashore: K.pre + 'cp' + n, to: 'd' + n }); void to; };
        // 1つめ：まっすぐ、柱を よけて
        isl('ds0a', X(-1, -1, 0), 4.2); fly('a', 5.8, [4.6, 34, -8, 8], [[14, 2.6, 1.4], [22, -3.4, 1.4], [28, 3.4, 1.4]], [[14, -4], [22, 3.6], [32, -3]], 5.6); goal('a', 40.6, 0);
        // 2つめ：柱の 森。灯を 5つ
        cp('ds0ag', [0.8, 1.5, -1.6], 'dcp'); fly('b', 47.4, [46.2, 82, -14, 14], [[54, 0, 1.6], [60, 7, 1.4], [60, -7, 1.4], [66, 0, 1.6], [66, 11, 1.4], [66, -11, 1.4], [73, 5.6, 1.5], [73, -5.6, 1.5], [78, 0, 1.4]], [[56, 10], [60, 0], [58, -11], [72, -12], [72, 11]], 6); goal('b', 88.6, 0);
        // 3つめ：せまい 門を つぎつぎ くぐる
        cp('ds0bg', [0.8, 1.5, -1.6], 'dcq'); fly('c', 95.4, [94.2, 140, -12, 12], [[103, -8.6, 1.5], [103, -4.4, 1.5], [103, 1.6, 1.5], [103, 5.8, 1.5], [103, 10, 1.5], [112, -10, 1.5], [112, -5.8, 1.5], [112, -1.6, 1.5], [112, 2.6, 1.5], [112, 9.2, 1.5], [121, -11, 1.5], [121, -4.6, 1.5], [121, -0.4, 1.5], [121, 3.8, 1.5], [121, 8, 1.5], [131, -4, 1.6], [131, 4, 1.6]], [[107, -8], [116, 8], [126, -10], [131, 0], [137, 9]], 6.2); goal('c', 146.6, 0);
        coinP([X(10, 1.4, 0), X(18, 1.4, 0), X(26, 1.4, 0), X(63, 1.4, 4), X(63, 1.4, -4), X(107, 1.4, 0), X(116, 1.4, 0), X(126, 1.4, 0)]); isl('ds0x', X(66, -1, 17.6), 1.8); ent('crystal', 'ds0x', [0, 2, 0], { id: 'dcr' }); ent('heart', 'ds0bg', [-1.6, 2, 1.8], {});
        return { entry: { b: 'g10ds0a', l: [-2.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ds0cg', [2.4, 1.6, 0], 'dL', 'dc') };
      }

      // ================== e：しんきろう（ほんものの 門は 1つ） ==================
      function placeE() {
        const X = at([230, 0, 0]), rt = []; down(X(62, 8, 0), [86, 26, 26]);
        const see = (n, x, r, g, sets) => { isl('es0' + n, X(x, -1, 0), r); ent('mrz', null, X(x, 1, 0), { id: 'mr' + n, o: r3(X(x, 0, 0)), g: g.map(q => r3(X(x + q[0], 0.5, q[1]))), sets, fl: 'e' + n }); rt.push({ gatein: K.pre + 'mr' + n, fl: 'e' + n }); };
        // 1つめ：かげの ある 門
        see('a', 0, 11, [[3, -6], [6.4, 0], [3, 6]], [[1, 1, 0], [0, 1, 1], [1, 0, 1]]); steps(X, rt, 'e', 'u', [14.4, 19], 0, 0, 'ea');
        // 2つめ：どれにも かげが ある。じぶんに ついて うごく 門は にせもの
        see('b', 34, 13, [[-1, -8], [6, -4], [8, 3.6], [1, 8]], [[2, 2, 0, 2], [2, 0, 2, 2], [0, 2, 2, 2], [2, 2, 2, 0]]); { const q = rt.pop(); pt('eb', 'es0b', [-11.4, 1.5, 0]); hop(rt, 'eb', 5, 1.3); rt.push(q); } cp('es0b', [-11, 1.5, 3], 'ecp'); steps(X, rt, 'e', 'v', [50.4, 55], 0, 0, 'eb');
        // 3つめ：かげも うごきも、りょうほう 見る
        see('c', 71, 14, [[-2, -10], [5, -7], [9.4, 0], [5, 7], [-2, 10], [1, 0]], [[1, 2, 3, 0, 1, 2], [2, 0, 1, 1, 2, 3], [0, 1, 2, 3, 1, 2], [3, 1, 2, 2, 0, 1]]); { const q = rt.pop(); pt('ec', 'es0c', [-12.4, 1.5, 0]); hop(rt, 'ec', 5, 1.3); rt.push(q); } cp('es0c', [-12, 1.5, 3], 'ecq');
        // 4つめ：はたの むきも 見る。まん中の ふき流しと はんたいに なびく 門は にせもの
        steps(X, rt, 'e', 'w', [88.4, 93], 0, 0, 'ec'); see('d', 109.4, 14.4, [[0, -10.4], [6.6, -6.6], [10, 0], [6.6, 6.6], [0, 10.4]], [[4, 2, 4, 1, 0], [1, 4, 0, 4, 2], [4, 0, 2, 1, 4], [0, 4, 1, 4, 2]]); { const q = rt.pop(); pt('ed', 'es0d', [-12.8, 1.5, 0]); hop(rt, 'ed', 5, 1.3); rt.push(q); } cp('es0d', [-12.4, 1.5, 3], 'ecs');
        coinR('es0a', 7, 8.6, 1.5); coinR('es0b', 8, 10.4, 1.5); ent('crystal', 'es0b', [11.6, 2, 2], { id: 'ecr' }); ent('heart', 'es0c', [-6, 2, 11], {}); foe('es0b', [-2, 1.6, 0], 'scarab', { w: 0.6, c: [-1, 1.6, 1] });
        thorns([['es0a', -2.8, -0.7], ['es0b', 2.9, 0.8], ['es0b', 5.7, -0.6], ['es0c', 6.1, -0.2], ['es0c', 2.4, -0.2], ['es0c', 11, -0.9], ['es0d', 5, 7.8], ['es0d', 2.2, 9.9]], 'cactus');
        return { entry: { b: 'g10es0a', l: [-9, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('es0d', [13, 1.6, 0], 'eL', 'ed') };
      }

      // ================== f：みずぶくろ（1ます すすむと 水が 1つ へる） ==================
      function placeF() {
        const X = at([470, 0, 0]), rt = [], c = 4; down(X(60, 8, 0), [84, 26, 28]);
        const trek = (n, x, map, cap, by) => { const W = map[0].length, H = map.length, sz = map.findIndex(r => r[0] === 'S'), P = (a, z, y) => X(x + a * c, y, (z - sz) * c); slab('fs0' + n, X, x + (W - 1) * c / 2, 0, ((H - 1) / 2 - sz) * c, W * c / 2 + 0.4, H * c / 2 + 0.4); map.forEach((r, z) => [...r].forEach((q, a) => { if (q === '#') body('fs0' + n + 'w' + a + z, 'b', P(a, z, 1.3), { h: [1.95, 1.3, 1.95], rr: 0.5, surf: 'stone', g: 0, cv: 1 }); })); ent('wsk', null, P(0, 0, 1), { id: 'wk' + n, o: r3(P(0, 0, 0)), c, map, cap, fl: 'f' + n }); by = by.split(' ').map(q => q.split(',').map(Number)); rt.push({ trek: K.pre + 'wk' + n, by, fl: 'f' + n }); return x + (W - 1) * c; };
        isl('fs0i', X(-7, -1, 0), 4); pt('fi', 'fs0i', [2.6, 1.5, 0]);
        const e1 = trek('a', 0, ['.#......', '.....O..', 'S.O...#G', '.....#..', '.#...#..'], 4, '0,2 1,2 2,2 3,2 4,2 5,2 5,1 6,1 7,1 7,2'); steps(X, rt, 'f', 'u', [e1 + 5, e1 + 9.6], 0, 0, 'fa'); const x2 = e1 + 14.8;
        isl('fs0j', X(x2, -1, 0), 3.4); pt('fj', 'fs0j', [0, 1.5, 0]); hop(rt, 'fj', 5, 1.2); cp('fs0j', [0.4, 1.5, 1.6], 'fcp');
        // 2つめ：小さな 水たまりは 1かいだけ
        const e2 = trek('b', x2 + 6.2, ['.#o.......', '....O##...', '.#......#.', 'S#.#.....G', '....o...O#', '..#.......'], 5, '0,3 0,2 0,1 1,1 2,1 2,0 3,0 4,0 4,1 4,2 4,3 4,4 5,4 6,4 7,4 8,4 8,3 9,3'); steps(X, rt, 'f', 'v', [e2 + 5, e2 + 9.6], 0, 0, 'fb'); const x3 = e2 + 14.8;
        isl('fs0k', X(x3, -1, 0), 3.4); pt('fk', 'fs0k', [0, 1.5, 0]); hop(rt, 'fk', 5, 1.2); cp('fs0k', [0.4, 1.5, 1.6], 'fcq');
        const e3 = trek('c', x3 + 6.2, ['...o..O....', '......#.o..', '......#....', 'S.o##.....G', '.O....#o...', '..#..#...#.'], 4, '0,3 1,3 2,3 2,2 3,2 3,1 3,0 4,0 5,0 6,0 7,0 8,0 8,1 9,1 10,1 10,2 10,3');
        isl('fs0e', X(e3 + 6.4, -1, 0), 4); pt('fe', 'fs0e', [0, 1.5, 0]); hop(rt, 'fe', 5, 1.2); ent('shard', 'fs0e', [1.4, 2.2, 0], { id: 's', req: 'fc' }); ent('crystal', 'fs0b', [-19, 1.8, -13.2], { id: 'fcr' }); ent('heart', 'fs0j', [0, 2, -2.4], {}); coinP([X(8, 1.4, 0), X(20, 1.4, -4), X(x2 + 14.2, 1.4, -8), X(x2 + 22.2, 1.4, 4), X(x3 + 14.2, 1.4, 0), X(x3 + 30.2, 1.4, -12)]);
        return { entry: { b: 'g10fs0i', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== j：つむじ風の わ（すいせい） ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], N = 7, R = 27; let n = 0; down(X(0, 10, 0), [60, 40, 60]); const Q = []; for (let i = 0; i < N; i++) { const a = PI + i / N * PI * 2; Q.push([cosD(a) * R, (i % 3) * 1.2, sinD(a) * R, 0]); } Q.push([0, 2, 0, 0]);
        Q.forEach((q, i) => { isl('js0i' + i, X(q[0], q[1] - 1, q[2]), i === 0 ? 5 : i === N ? 6 : 4); pt('j' + i, 'js0i' + i, [0, 1.5, 0]); });
        Q.forEach((q, i) => { if (i === Q.length - 1) return; const t = Q[i + 1], dx = t[0] - q[0], dz = t[2] - q[2], l = Math.sqrt(dx * dx + dz * dz), u = [dx / l, dz / l], k = i === 0 ? 2.6 : 1.4, c = [q[0] + u[0] * k, q[2] + u[1] * k]; ent('ddv', null, X(c[0], q[1], c[1]), { id: 'dv' + i, o: r3(X(c[0], q[1], c[1])), H: 11, T: 5, ph: i, w: [i % 2 ? 1.1 : 0, i % 2 ? 0 : 1.1] }); const m = 4; for (let j = 0; j < m; j++) { const f = 4 + (l - k - 6) * j / (m - 1), w = Math.sin(j / (m - 1) * PI) * (i % 2 ? 2 : -2), id = 'o' + (++n); void w; ent('orb', null, X(c[0] + u[0] * f - u[1] * 1.4 * (j % 2 ? 1 : -1) * (i % 2), q[1] + 12.2 - f * 0.31, c[1] + u[1] * f + u[0] * 1.4 * (j % 2 ? 1 : -1) * (i % 2)), { id, rad: 2.6 }); body('js0' + id + 'k', 'y', X(c[0] + u[0] * f - u[1] * 1.4 * (j % 2 ? 1 : -1) * (i % 2), q[1] + 8 - f * 0.31, c[1] + u[1] * f + u[0] * 1.4 * (j % 2 ? 1 : -1) * (i % 2)), { r: 0.6, hh: 0.3, rr: 0.25, gr: 6, cv: 1, surf: 'sand' }); } rt.push({ whirl: K.pre + 'dv' + i, to: 'j' + (i + 1), orb: [n - m + 1, n].map(v => v) }); });
        ent('shard', 'js0i' + N, [0, 2.6, 0], { id: 's', req: 'orbs' }); ent('crystal', 'js0i3', [2, 2, 2], { id: 'jcr' }); ent('heart', 'js0i2', [-2, 2, 0], {}); cp('js0i3', [0, 1.5, 0], 'jcp');
        return { entry: { b: 'g10js0i0', l: [-3, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：つぼの いれかえ（ルミの 入った つぼを 目で おう） ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = [], P = 'gs0p'; down(X(0, 8, 0), [30, 26, 30]); isl(P, X(0, -1, 0), 12);
        ent('jsh', null, X(3.4, 1, 0), { id: 'js', o: r3(X(3.4, 0.5, 0)), rd: [{ n: 3, l: 1, T: 0.72, sw: [[0, 1], [1, 2], [0, 2], [0, 1]] }, { n: 4, l: 2, T: 0.62, sw: [[2, 3], [0, 1], [1, 3], [0, 2], [1, 2], [0, 3]] }, { n: 5, l: 0, T: 0.56, sw: [[0, 4], [1, 4], [2, 3], [1, 2], [0, 3], [2, 4], [1, 3], [0, 1]] }], fl: 'gg' }); rt.push({ shell: K.pre + 'js', fl: 'gg' }); ent('lumi', P, [3.4, 2, 0], { id: 'l0', n2: 0, req: 'gg' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 });
        coinR(P, 10, 10, 1.5); isl('gs0x', X(0, -1, -17), 2.2); ent('crystal', 'gs0x', [0, 2, 0], { id: 'gcr' }); ent('heart', P, [-6, 2, 7], {}); foe(P, [-3, 1.6, -7], 'scarab', { w: 0.4, c: [-2, 1.6, -7] });
        return { entry: { b: 'g10' + P, l: [-6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch(P, [9, 1.6, 4], 'gL', 'gg') };
      }

      // ================== h：らくだの ならべかえ（つれだせるのは、いちばん うしろの 子だけ） ==================
      function placeH() {
        const X = at([130, 0, 0]), rt = []; down(X(48, 8, 0), [76, 26, 26]);
        const inn = (n, x, hx, s0, po) => { slab('hs0' + n, X, x, 0, 0, hx, 10.4); ent('crv', null, X(x, 1, 0), { id: 'cr' + n, o: r3(X(x, 0, 0)), po: po.map(q => ({ p: r3(X(x + q[0], 0, q[1])), d: q[2], k: q[3] })), s0, nc: s0[0].length, fl: 'h' + n }); rt.push({ sort: K.pre + 'cr' + n, fl: 'h' + n }); };
        inn('a', 0, 12, [[1, 3, 2], [], []], [[-9, -5.6, [1, 0], 'q'], [-9, 5.6, [1, 0], 's'], [2, 0, [1, 0], 'o']]); steps(X, rt, 'h', 'u', [15.2, 19.8], 0, 0, 'ha');
        inn('b', 38, 14.6, [[3, 1, 4, 2], [], [], []], [[-12, -7, [1, 0], 'q'], [-12, 0, [1, 0], 's'], [-12, 7, [1, 0], 's'], [2.4, 0, [1, 0], 'o']]); { const q = rt.pop(); pt('hb', 'hs0b', [-13.4, 1.1, 3.4]); hop(rt, 'hb', 5, 1.3); rt.push(q); } cp('hs0b', [-13.6, 1.1, 3.4], 'hcp');
        steps(X, rt, 'h', 'v', [55.4, 60], 0, 0, 'hb'); inn('c', 81, 17, [[4, 1, 5, 3, 2], [], [], []], [[-14, -7, [1, 0], 'q'], [-14, 0, [1, 0], 's'], [-14, 7, [1, 0], 's'], [2.4, 0, [1, 0], 'o']]); { const q = rt.pop(); pt('hc', 'hs0c', [-15.8, 1.1, 3.4]); hop(rt, 'hc', 5, 1.3); rt.push(q); } cp('hs0c', [-16, 1.1, 3.4], 'hcq');
        ent('lumi', 'hs0c', [10, 1.8, -5], { id: 'l1', n2: 1, req: 'hc' }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); coinR('hs0a', 8, 8, 1.4); ent('crystal', 'hs0b', [13, 1.8, 9], { id: 'hcr' }); ent('heart', 'hs0a', [9, 1.6, -8], {});
        return { entry: { b: 'g10hs0a', l: [-6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('hs0c', [15.4, 1.2, 4], 'hL', 'hc') };
      }

      // ================== k：すなネズミの 星（穴を ふさいで、行き先を なくす） ==================
      function placeK() {
        const P = 'ks0p', R = 9, c = [300, 0, 0], rt = [], v = (la, lo) => dir(la, lo).map(z => Math.round(z * 1e4) / 1e4); body(P, 's', c, { r: R, surf: 'sand' });
        const hl = [v(48, 0), v(40, 95), v(44, 190), v(36, 280), v(-20, 40), v(-26, 130), v(-18, 225), v(-24, 315)];
        const rd = [{ ed: [[0, 1], [1, 2], [2, 3], [1, 5]], n: 1, st: 1 }, { ed: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [1, 5], [3, 7], [2, 6], [0, 7], [7, 4]], n: 2, st: 3 }, { ed: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], n: 3, st: 2 }];
        ent('gph', P, [0, R + 1, 0], { id: 'gp', hl, rd, fl: 'kg' }); rt.push({ mole: K.pre + 'gp', fl: 'kg' }); ent('lumi', P, ll(P, 78, 40, 1.4), { id: 'l2', n2: 2, req: 'kg' }); rt.push({ to: K.pre + 'l2', j: 3, tol: 1.0, max: 1800 });
        coins(P, [[0, 0], [0, 90], [0, 180], [0, 270]]); ent('crystal', P, ll(P, -86, 0, 1.2), { id: 'kcr' }); ent('heart', P, ll(P, -60, 120, 1), {});
        return { entry: { b: 'g10' + P, l: [0, R + 0.5, 0] }, fw: [1, 0, 0], rt };
      }

      // ================== p：ワームの のりつぎ（穴から 穴へ とぶ せなかに のる） ==================
      function placeP() {
        const X = at([0, 0, 0]), rt = []; down(X(56, 8, 0), [80, 30, 40]);
        const worm = (n, hl, ph, o) => { ent('wmb', null, X(hl[0][0], 1, hl[0][1]), Object.assign({ id: 'wm' + n, body: 'g10ps0w' + n, hl, y: 0, A: 4.2, R: 2.4, T: 2.2, ph: ph * 4.6, col: 'abcde'.indexOf(n) }, o || {})); body('ps0w' + n, 'y', X(hl[0][0], -0.5, hl[0][1]), { r: 2.1, hh: 0.5, rr: 0.35, surf: 'sand', cv: 1, mg: { k: 'wmb', e: K.pre + 'wm' + n, y: -0.5 } }); }, is = (n, x, z, r) => { isl('ps0' + n, X(x, -1, z), r || 3.4, { surf: 'stone' }); pt('p' + n, 'ps0' + n, [0, 1.5, 0]); }, g = (x, z) => r3(X(x, 0.5, z));
        // 1つめ：行って もどる ワーム
        is('a', 0, 0, 4); worm('a', [[7.4, 0], [20, 0]], 0, { goal: g(27.4, 0), fl: 'pa' }); is('b', 27.4, 0, 3.8); rt.push({ worm: K.pre + 'wma', on: 0 }, { alight: K.pre + 'wma', at: 1, to: 'pb' }); cp('ps0b', [0.6, 1.5, 1.6], 'pcp');
        // 2つめ：ぐるっと まわる ワーム。3つめの 穴で おりる
        worm('b', [[34.8, 0], [44, -10.6], [53.2, 0], [44, 10.6]], 0, { goal: g(60.6, 0), fl: 'pb' }); is('c', 60.6, 0, 3.8); is('x', 44, -18, 2.2); rt.push({ worm: K.pre + 'wmb', on: 0 }, { alight: K.pre + 'wmb', at: 2, to: 'pc' }); cp('ps0c', [0.6, 1.5, 1.6], 'pcq');
        // 3つめ：空の まん中で のりかえる
        worm('c', [[68, 0], [80, -9]], 0); worm('d', [[86.2, -9], [86.2, 9]], 1); worm('e', [[92.4, 9], [104, 0]], 0, { goal: g(111.4, 0), fl: 'pc' }); is('d', 111.4, 0, 3.8); rt.push({ worm: K.pre + 'wmc', on: 0 }, { change: K.pre + 'wmc', at: 1, to: K.pre + 'wmd', k: 0 }, { change: K.pre + 'wmd', at: 1, to: K.pre + 'wme', k: 0 }, { alight: K.pre + 'wme', at: 1, to: 'pd' });
        ent('crystal', 'ps0x', [0, 2, 0], { id: 'pcr' }); coinP([X(13.7, 6, 0), X(39.4, 6, -5.3), X(48.6, 6, -5.3), X(74, 6, -4.5), X(86.2, 6, 0), X(98.2, 6, 4.5)]); ent('heart', 'ps0c', [0, 2, -2.6], {});
        return { entry: { b: 'g10ps0a', l: [-2.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ps0d', [2.4, 1.6, 0], 'pL') };
      }

      // ================== q：石の あし（ついて くる 大きな あしに、ふませる・のる） ==================
      function placeQ() {
        const X = at([190, 0, 0]), rt = []; down(X(52, 12, 0), [82, 34, 26]);
        const foot = (n, x, y, r, H, sm, o) => { ent('stp', null, X(x, y + 1, 0), Object.assign({ id: 'st' + n, body: 'g10qs0' + n + 'f', r: [190 + r[0], 190 + r[1], r[2], r[3]], H, y0: y, sm: sm.map((q, i) => ({ p: r3(X(q[0], y + 0.5, q[1])), fl: 'q' + n + i, n: q[2] })), need: sm.map((_, i) => 'q' + n + i), fl: 'q' + n }, o || {})); body('qs0' + n + 'f', 'b', X((r[0] + r[1]) / 2, y + H + 1, 0), { h: [1.6, 1, 1.6], rr: 0.25, surf: 'ruin', g: 1, cv: 1, mg: { k: 'stp', e: K.pre + 'st' + n } }); sm.forEach((_, i) => rt.push({ stamp: K.pre + 'st' + n, i })); };
        // 1つめ：大きな ボタンを ふませる
        slab('qs0a', X, 7, 0, 0, 12, 5.6); foot('a', 7, 0, [0, 16, -3.4, 3.4], 6, [[14.6, 0, 'btn']]); steps(X, rt, 'q', 'u', [22, 26.6], 0, 0, 'qa');
        // 2つめ：かたい つぼを 3つ わらせる
        slab('qs0b', X, 41, 0, 0, 11.4, 8.4); pt('qb', 'qs0b', [-9.8, 1.1, 0]); hop(rt, 'qb', 5, 1.3); cp('qs0b', [-10, 1.1, 2.6], 'qcp'); foot('b', 41, 0, [33, 49, -6, 6], 6, [[37, -5, 'jar'], [46, 5, 'jar'], [47.6, -4.4, 'jar']]); steps(X, rt, 'q', 'v', [55.6, 60.2], 0, 0, 'qb');
        // 3つめ：ふませた あと、せなかに のって 上へ
        slab('qs0c', X, 71, 0, 0, 7.6, 6); pt('qc', 'qs0c', [-6, 1.1, 0]); hop(rt, 'qc', 5, 1.3); cp('qs0c', [-6.2, 1.1, 2.6], 'qcq'); foot('c', 71, 0, [66, 76.4, -4, 4], 6.4, [[68, 3.6, 'btn']]); isl('qs0d', X(83.4, 6.6, 0), 3.8, { surf: 'stone', gw: gw('qc', [0, 10, 0], 1.4) }); pt('qd', 'qs0d', [0, 1.5, 0]); rt.push({ ridefoot: K.pre + 'stc', at: r3(X(76.4, 0.5, 0)), to: 'qd' });
        // 4つめ：上の 台でも、もう 1つの あしに のりつぐ
        slab('qs0e', X, 95, 7.6, 0, 7.8, 5.6); cp('qs0e', [-6.4, 1.1, 2.6], 'qcs'); foot('d', 95, 7.6, [89, 100.6, -3.6, 3.6], 6.4, [[90, -3.4, 'jar'], [99, 3.4, 'btn']]); isl('qs0g', X(107.6, 14.2, 0), 3.8, { surf: 'stone', gw: gw('qd', [0, 10, 0], 1.4) }); pt('qg', 'qs0g', [0, 1.5, 0]); { const q = rt.splice(rt.length - 2, 2); pt('qe', 'qs0e', [-6.2, 1.1, 0]); hop(rt, 'qe', 5, 1.3); rt.push(...q); } rt.push({ ridefoot: K.pre + 'std', at: r3(X(100.6, 8.1, 0)), to: 'qg' });
        coinP([X(4, 1.4, 3), X(10, 1.4, -3), X(41, 1.4, 6), X(41, 1.4, -6), X(76.4, 9.4, 0)]); isl('qs0x', X(41, -1, -13.6), 2.2); ent('crystal', 'qs0x', [0, 2, 0], { id: 'qcr' }); ent('heart', 'qs0b', [9.6, 1.6, 7], {});
        thorns([['qs0a', 9.5, -0.9], ['qs0b', -3.2, -6.5], ['qs0c', -0.8, 3.6]], 'sandworm', 1.05);
        return { entry: { b: 'g10qs0a', l: [-10.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('qs0g', [2.4, 1.6, 0], 'qL') };
      }

      // ================== z：サンドワーム（水がめで 砂を どろに かえ、とっしんを さそいこむ） ==================
      function placeZ() {
        const X = at([460, 0, 0]), rt = [], P = 'zs0p', pits = [[7.5, 0, 2.7], [-4, 6.5, 2.7], [-4, -6.5, 2.7]]; down(X(0, 6, 0), [40, 46, 40]); body(P, 'y', X(0, 0, 0), { r: 15.5, hh: 1.7, rr: 0.8, surf: 'sand' }); body('zs0u', 's', X(0, -10.5, 0), { r: 9.4, surf: 'stone', g: 0, gr: 4 }); pits.forEach((q, i) => b.zone({ s: 'sphere', c: r3(X(q[0], 1.9, q[1])), r: q[2], m: 'sticky', ms: [K.mid], req: 'mud' + i }));
        pits.forEach((q, i) => { const l = Math.sqrt(q[0] * q[0] + q[1] * q[1]), f = 12.6 / l; ent('wjr', P, [q[0] * f, 2.5, q[1] * f], { id: 'jr' + i, n2: i, pt: q }); }); for (let i = 0; i < 9; i++) { const a = (i + 0.5) / 9 * PI * 2; body('zs0r' + i, 'b', X(cosD(a) * 14.4, 2.2, sinD(a) * 14.4), { h: [0.9, 0.7 + (i % 3) * 0.4, 0.9], rr: 0.3, surf: 'ruin', g: 0, gr: 4, cv: 1 }); }
        ent('boss', P, [0, 1.7, -5], { id: 'boss', rad: 1.7, flat: 1, rim: 11.6, charge: 2, pits, jars: 1, cam: 1, gap: 0.7, hp: 3, spd: 0.42, rs: 12, stun: 6, layers: [2, 2, 3], look: 'sandking' }); ent('heart', P, [0, 2.8, 11.5], {}); ent('heart', P, [0, 2.8, -11.5], {}); ent('heart', P, [-12, 2.8, 0], {}); coinR(P, 8, 10.4, 2.8);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.8, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g10' + P, l: [0, 2.2, 10] }, rt, last: K.pre + 's' };
      }

      const trip = K.trip;
      trip('g10m1', [placeA, placeB, placeC], { mech: ['sandstair', 'dig', 'lurerock'], goal: 'cross', name: T('さばくの ころがり', 'Dune Roller'), desc: T('砂を ながして かいだんを つくり、数字の 石から うまった しるしを さがし、おいかけて くる 岩を 穴へ ころがそう', 'Pour sand from pillar to pillar to build a stair, read the numbered stones to find buried seals, and bait a chasing boulder into its hole.') });
      trip('g10m2', [placeD, placeE, placeF], { mech: ['carpet', 'mirage', 'waterskin'], goal: 'cross', name: T('ながれる すな', 'Shifting Sands'), desc: T('じゅうたんを からだの かたむきで とばし、しんきろうの 中から ほんものの 門を 見ぬき、水を くみながら あつい 砂を わたろう', 'Lean to fly the carpet, tell the one real gate from the mirages, and cross the hot sand from spring to spring.') });
      trip('g10m3', [placeP, placeQ, placeZ], { kind: 'boss', shard: 'g10m3s', rev: 4, mech: ['wormbus', 'stomper', 'mudworm'], goal: 'boss', name: T('ボス サンドワーム', 'Boss: Sand Worm'), desc: T('ワームの せなかを のりつぎ、石の あしに ふませて すすもう。水がめを スピンで たおすと、砂が どろに。とっしんを どろへ さそいこめ！ 3かい', 'Hop from worm to worm and put the stone foot to work. Spin a water jar to turn the sand to mud, then lure the charge into it. 3 hits.'), par: 260 });
      trip('g10m4', [placeJ], { kind: 'comet', need: 60, mech: ['dustdevil'], goal: 'comet', name: T('さばくの すいせい', 'Desert Comet'), desc: T('つむじ風に まきあげられて、ふわりと とびながら、空の かけらを ぜんぶ あつめよう', 'Let the dust devils whirl you up, then float from isle to isle gathering every orb.'), par: 90 });
      trip('g10hunt', [placeG, placeH, placeK], { kind: 'hunt', mech: ['potshuffle', 'caravan', 'burrow'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('いれかわる つぼを 目で おい、らくだを じゅんに ならべ、すなネズミの にげ道を ふさごう', 'Keep your eye on the shuffled pots, line up the camels in order, and block the sand mouse\'s way out.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesDune = api;
})(typeof window !== 'undefined' ? window : globalThis);
