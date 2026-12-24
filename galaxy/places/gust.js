// ぐるぐる星わたり：g9 そらとぶ しまじまの 場所。window.GalaxyPlacesGust
// ---------------------------------------------------------------------------------
// テーマは「風 ＝ 見えない した」。設計は docs/galaxy-stage-plan.md。
//   m1 うきしまの ふきあげ：a かざみち / b くもひつじ / c たこあげ
//   m2 ひっぱる ほしの みち：d ひきよせ星 / e はねの 道 / f ほかけ風車（かくしシャード g9x1 は e の となりの ベル）
//   m4 すいせい：j つばさの わ
//   hunt：g ひらいしん / h くもの トンネル / k 風の うまれる 所
//   m3 ボス：p かわる 風 / q かぜきり ぶね / z ストームロック（かぜぶくろ）
// 体（bodies）の id は 'g9' + 場所の 文字 + 's0' + 名前。しかけは gust.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g9', T('そらとぶ しまじま', 'Sky Isles'), 'grass', { n1: [0.1, 0.35, 0.7], n2: [0.7, 0.9, 1], band: [0.3, 0.8, 0.5], sun: [0.4, 0.7, -0.5], sunc: [1, 0.97, 0.85], stars: 0.7 });
      b.d.deco = [{ dir: [-0.6, 0.15, -0.8], r: 60, col: [0.5, 0.8, 1], ring: 1 }, { dir: [0.7, 0.3, -0.6], r: 26, col: [1, 0.9, 0.6] }, { dir: [0.1, -0.5, 0.8], r: 30, col: [0.6, 0.95, 0.7] }];
      const K = WORLDS.kit({ b, g: 'g9', dir, rev: 3, surf: 'grass' }), { add, mul, nrm, body, ent, ll, pt, coins, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), TAU = Math.PI * 2, PI = Math.PI;
      const foe = (bid, l, look, o) => ent(look === 'thistle' ? 'spike' : 'walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      let eo = null; const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); if (rt) { rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); } };
      const cp = (bid, l, id) => ent('cp', bid, l, { id });

      // 風で のびちぢみ する とげとげの 草。正しい 道と しかけの まわりには おかない
      const thorns = (l, look, y) => l.forEach((q, i) => ent('spike', q[0], [q[1], y || 1.45, q[2]], { look, pulse: { T: 3.2, d: 0.4, o: (i * 0.37) % 1 } }));

      // ================== a：かざみち（風車を まわして、風の 川を つなぐ） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], c = 7; down(X(112, 10, -20), [146, 30, 60]);
        const net = (n, x0, z0, map, d0, sd, o) => { ent('wwy', null, X(x0, 0, z0), Object.assign({ id: 'wy' + n, o: r3(X(x0, 0, z0)), c, map, d0, sd }, o || {})); let f = 0; map.forEach((r, z) => [...r].forEach((q, x) => { const P = X(x0 + x * c, -1, z0 + z * c), id = 'as0' + n; if (q === 'S') isl(id + 's', P, 4.1); if (q === 'F') { isl(id + f, P, 2.9); pt('a' + n + f, id + f, [0, 1.5, 0]); f++; } if (q === 'G') { isl(id + 'g', P, 3.6); pt('a' + n + 'g', id + 'g', [0, 1.5, 0]); } if ('#%&'.includes(q)) body(id + 'r' + x + z, 'p', add(P, [0, 2.4, 0]), Object.assign({ r: 1.3, hl: 2.4, surf: q === '#' ? 'stone' : 'snow', g: 0 }, q !== '#' ? { gw: { v: q === '%' ? o.gate : o.gate2, d: [0, 9, 0], T: 1.4, a: 1, b: 0, hide: 1 }, nv: 1 } : {})); })); };
        const fan = (n, k, d) => rt.push({ fan: K.pre + 'wy' + n, k, d }), river = (n, to) => rt.push({ river: K.pre + 'wy' + n, to: 'g9as0' + n + to });
        // 1つめ：むきを なおすだけ
        net('a', 0, 0, ['SF..G'], [3], 0, { fl: 'aa' }); rt.push({ to: 'aa0', tol: 1.6 }); fan('a', 0, 0); river('a', 'g');
        // 2つめ：まっすぐは 岩に ふさがれて いる。まわり道を つなぐ
        net('b', 35, -21, ['.F.#.F..G', '.........', '.........', 'SF...F..#'], [0, 3, 3, 0], 0, { fl: 'ab' }); pt('abs', 'as0bs', [0, 1.5, 0]); rt.push({ to: 'abs', tol: 1.6 }); cp('as0bs', [-0.6, 1.5, 1.6], 'acp'); rt.push({ to: 'ab2', tol: 1.6 }); fan('b', 2, 0); river('b', '3'); fan('b', 3, 3); river('b', '1'); fan('b', 1, 0); river('b', 'g');
        // 3つめ：さきに 風車小屋を まわして、雲の せきを どける
        net('c', 98, -42, ['.F..F..W..', '..........', '..........', 'SF..F.%..G'], [0, 3, 1, 3], 0, { fl: 'ac', gate: 'ag' }); pt('acs', 'as0cs', [0, 1.5, 0]); rt.push({ to: 'acs', tol: 1.6 }); cp('as0cs', [-0.6, 1.5, 1.6], 'acq'); rt.push({ to: 'ac2', tol: 1.6 }); fan('c', 2, 0); river('c', '1'); fan('c', 1, 0); rt.push({ flag: 'ag', v: 1 }); fan('c', 1, 1); river('c', '3'); fan('c', 3, 0); river('c', 'g');
        // 4つめ：風車小屋が 2つ。川を ぐるりと ひとまわり させて、2つの せきを じゅんに どける
        net('d', 168, -21, ['SF..V..F....', '............', '.F..#..F.%.G', '.......&....', '.F..W..F....'], [1, 3, 3, 0, 2, 0], 0, { fl: 'ad', gate: 'ah', gate2: 'ai' }); pt('ads', 'as0ds', [0, 1.5, 0]); rt.push({ to: 'ads', tol: 1.6 }); cp('as0ds', [-0.6, 1.5, 1.6], 'acr2'); rt.push({ to: 'ad0', tol: 1.6 }); fan('d', 0, 0); rt.push({ flag: 'ai', v: 1 }); river('d', '1'); fan('d', 1, 1); river('d', '3'); fan('d', 3, 1); river('d', '5'); fan('d', 5, 2); rt.push({ flag: 'ah', v: 1 }); river('d', '4'); fan('d', 4, 3); river('d', '0'); river('d', '3'); fan('d', 3, 0); river('d', 'g');
        isl('as0e', X(253.6, -1, -7), 4.4); pt('ae', 'as0e', [-2, 1.5, 0]); hop(rt, 'ae', 4.6, 1.2);
        coinP([X(14, 2.6, 0), X(21, 2.6, 0), X(56, 2.6, 0), X(63, 2.6, 0), X(70, 2.6, -7), X(70, 2.6, -14), X(82, 2.6, -21), X(112, 2.6, -21), X(119, 2.6, -21), X(126, 2.6, -28), X(126, 2.6, -35), X(147, 2.6, -21), X(154, 2.6, -21)]); ent('crystal', 'as0b0', [0, 2, -1.2], { id: 'acr' }); ent('heart', 'as0c0', [0, 2, -1], {}); foe('as0e', [0, 1.6, 2.4], 'puff', { w: 0, hop: { T: 2.8, h: 1.2 } });
        thorns([['as0cs', 1.3, 2]], 'thistle');
        return { entry: { b: 'g9as0as', l: [-1, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('as0e', [2.4, 1.6, 0], 'aL', 'ad') };
      }

      // ================== b：くもひつじ（近づくと にげる 子を、おりへ） ==================
      function placeB() {
        const X = at([350, 0, 0]), rt = []; down(X(44, 8, 0), [70, 26, 28]);
        const field = (n, x, hw, wl, pen, st, gt, fl, gl) => { body('bs0' + n, 'b', X(x, -0.6, 0), { h: [hw[0] + 1, 0.6, hw[1] + 1], rr: 0.4, surf: 'grass' }); wl.forEach((w, i) => body('bs0' + n + 'w' + i, 'b', X(x + w[0], 0.55, w[1]), { h: [w[2], 0.55, w[3]], rr: 0.1, surf: 'grass', g: 0, cv: 1 })); ent('shp', null, X(x, 0.5, 0), { id: 'sp' + n, o: r3(X(x, 0, 0)), hw, wl, pen, st, gt, fl, gl }); rt.push({ herd: K.pre + 'sp' + n, fl, g: gt }); };
        // 1つめ：うしろから 近づくだけ
        field('a', 0, [12, 8.5], [[8, -3.2, 3.2, 0.25], [8, 3.2, 3.2, 0.25], [11.2, 0, 0.25, 3.2]], [8, 0, 3.2, 3], [[-3, -4], [0, 4], [3, -1]], [[4.8, 0]], 'ba'); steps(X, rt, 'b', 'u', [16.4, 21], 0, 0, 'ba');
        // 2つめ：生けがきの すきまを 2つ とおす。くろい子は さいごに 目を さまして、あべこべに ついてくる
        field('b', 40, [15, 10], [[-1, -8.25, 0.4, 1.75], [-1, 4.25, 0.4, 5.75], [7.5, 8.25, 0.4, 1.75], [7.5, -4.25, 0.4, 5.75]], [11.5, 0, 3.4, 9.6], [[-7, 5], [-5, 1], [4, -7, 1]], [[-1, -4], [7.5, 4]], 'bb'); pt('bb', 'bs0b', [-14, 1.1, 0]); { const q = rt.pop(); hop(rt, 'bb', 5, 1.4); rt.push(q); } cp('bs0b', [-13.6, 1.1, 3], 'bcp');
        steps(X, rt, 'b', 'v', [59, 63.6], 0, 0, 'bb');
        // 3つめ：よこ風の まきば。ひつじは 手まえへ ながされるので、風上へ おしあげて 入り口へ
        field('c', 83, [15, 10], [[4, 2.25, 0.4, 7.75]], [10.4, 0, 4.4, 9.8], [[-6, 4], [-8, 6], [-4, 7]], [[4, -7.8]], 'bc', [0, 2.4]); pt('bc', 'bs0c', [-14, 1.1, 0]); { const q = rt.pop(); hop(rt, 'bc', 5, 1.4); rt.push(q); } cp('bs0c', [-13.6, 1.1, 3], 'bcq');
        pt('be', 'bs0c', [15, 1.1, 5]); rt.push({ to: 'be', tol: 1.2 }); coinP([X(16.4, 1.8, 0), X(21, 1.8, 0)]); coinR('bs0a', 6, 7, 1.5); ent('crystal', 'bs0b', [5.4, 1.8, 8.6], { id: 'bcr' }); ent('heart', 'bs0b', [-10, 1.6, -8], {});
        return { entry: { b: 'g9bs0a', l: [-11, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('bs0c', [15, 1.2, 8], 'bL', 'bc') };
      }

      // ================== c：たこあげ（たこは 風下の 空。じぶんが 歩いて あてる） ==================
      const KL = [3.6, 6.2, 8.8], kst = (X, x, z, n, a, y) => r3(X(x + cosD(a) * KL[n] * 0.64, (y || 0) + 0.5 + KL[n] * 0.77, z + sinD(a) * KL[n] * 0.64));
      function placeC() {
        const X = at([520, 0, 0]), rt = []; down(X(36, 10, 0), [62, 28, 28]); const fld = (n, x, h, o) => { ent('kyt', null, X(x, 1, 0), Object.assign({ id: 'kt' + n, c: r3(X(x, 6, 0)), h }, o)); };
        // 1つめ：風は みぎへ。3つの 高さ
        isl('cs0a', X(0, -1, 0), 8.5); fld('a', 0, [11, 14, 11], { rl: r3(X(-4.6, 0.5, 0)), wd: 0, st: [kst(X, -2, 5, 0, 0), kst(X, 1, -5.4, 1, 0), kst(X, 3.4, 2.4, 2, 0)], fl: 'ca' }); rt.push({ kite: K.pre + 'kta', fl: 'ca' }); steps(X, rt, 'c', 'u', [11.8, 16.4], 0, 0, 'ca');
        // 2つめ：とび石の 上から。いがぐも に ふれると たこが やぶれる
        const Q = [[0, 0, 3.6], [6.4, -4.6, 2], [6.4, 4.6, 2], [12.6, -4.4, 2], [12.6, 4.4, 2], [18.6, 0, 3.6]], x0 = 23.4; Q.forEach((q, i) => { isl('cs0b' + i, X(x0 + q[0], -1, q[1]), q[2]); pt('cb' + i, 'cs0b' + i, [i === 5 ? -1.6 : 0, 1.5, 0]); }); hop(rt, 'cb0', 5, 1.3); cp('cs0b0', [-1, 1.5, 2], 'ccp');
        fld('b', x0 + 9, [16, 16, 14], { rl: r3(X(x0 + 1, 0.5, 0)), wd: PI / 2, st: [kst(X, x0 + 6.4, -4.6, 1, PI / 2), kst(X, x0 + 6.4, 4.6, 0, PI / 2), kst(X, x0 + 12.6, 4.4, 2, PI / 2), kst(X, x0 + 12.6, -4.4, 0, PI / 2)], th: [{ p: r3(X(x0 + 9.5, 5.2, -0.6)), d: [3.4, 0, 0], T: 5.2 }, { p: r3(X(x0 + 12.4, 4.6, 8.4)), d: [0, 2.2, 0], T: 4.6 }], fl: 'cb' });
        rt.push({ reel: K.pre + 'ktb' }, { kite: K.pre + 'ktb', fl: 'cb', by: [['cb1', 0], ['cb2', 1], ['cb4', 2], ['cb3', 3]] }); hop(rt, 'cb3', 5.6, 1.0); hop(rt, 'cb5', 5.8, 1.6); steps(X, rt, 'c', 'v', [x0 + 25.2, x0 + 29.8], 0, 0, 'cb');
        // 3つめ：風むきが ゆっくり かわる
        const x1 = x0 + 41.4; isl('cs0c', X(x1, -1, 0), 8.8); pt('cc', 'cs0c', [-7.4, 1.5, 0]); hop(rt, 'cc', 5, 1.3); cp('cs0c', [-7, 1.5, 3], 'ccq'); fld('c', x1, [11, 14, 11], { rl: r3(X(x1 - 4.6, 0.5, 0)), wd: 0, tw: { a: 1.3, T: 18 }, n0: 1, st: [r3(X(x1 + 5, 5.3, 6)), r3(X(x1 + 5.4, 7.3, -5.4)), r3(X(x1 + 7.6, 3.3, 0)), r3(X(x1 + 1.6, 7.3, 3))], th: [{ p: r3(X(x1 + 5.6, 5.4, 0.6)), d: [0, 0, 3.6], T: 7 }], fl: 'cc' }); rt.push({ kite: K.pre + 'ktc', fl: 'cc' });
        foe('cs0c', [0, 1.6, -6], 'puff', { w: 0, hop: { T: 3, h: 1.1 } }); coinR('cs0a', 6, 7, 2); ent('crystal', 'cs0b2', [0, 2, 1.2], { id: 'ccr' }); ent('heart', 'cs0a', [0, 2, -7], {}); ent('shard', 'cs0c', [6, 2.2, 0], { id: 's', req: 'cc' });
        thorns([['cs0a', 4.6, 1.1], ['cs0c', 1.5, 6.4], ['cs0c', 1.5, -6.9]], 'thistle');
        return { entry: { b: 'g9cs0a', l: [-7, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：ひきよせ星（引く 力で、とぶ 道を まげる） ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = []; down(X(95, 6, 0), [125, 26, 46]);
        const gun = (n, o, sun, tgt, s0, sol, ns, T0) => { const P = (x, y, z) => X(o[0] + x, y, o[1] + z), N = sun.length; ent('mab', null, P(0, 0.5, 0), { id: 'gn' + n, can: r3(P(0, 0.5, 0)), v: [11, 0], sun: sun.map(q => [o[0] + q[0], 1.9, o[1] + q[2], q[3], 1.6]), tgt: r3(P(tgt[0], 0.5, tgt[1])), post: sun.map((q, k) => r3(P(-1.6, 0.5, (k - (N - 1) / 2) * 3.7))), s0, ns, T: T0, fl: 'd' + n }); sun.forEach((q, k) => body('ds0' + n + 'q' + k, 's', P(q[0], 1.9, q[2]), { r: 1.6, g: 0, surf: 'star', nv: 1 })); rt.push({ shoot: K.pre + 'gn' + n, sol, fl: 'd' + n }); };
        isl('ds0a', X(-1, -1, 0), 5); gun('a', [0, 0], [[15.5, 0, 4.2, 411]], [24, 11], [0], [1], 2, 330);
        isl('ds0b', X(26, -1, 11), 6); pt('db', 'ds0b', [0, 1.5, 0]); cp('ds0b', [-2, 1.5, 3.4], 'dcp'); rt.push({ to: 'db', tol: 2.4 }); gun('b', [27, 11], [[16.2, 0, 3.3, 240], [8.3, 0, -4.2, 287], [21, 0, -3.6, 402]], [32, -8], [0, 0, 0], [0, 1, 1], 2, 330);
        isl('ds0c', X(61, -1, 3), 6.4); pt('dc', 'ds0c', [0, 1.5, 0]); cp('ds0c', [-2, 1.5, 3.6], 'dcq'); rt.push({ to: 'dc', tol: 2.4 }); gun('c', [62, 3], [[27.7, 0, 0.4, 218], [27.3, 0, -11.9, 156], [10.7, 0, -4.6, 241]], [34, 6], [0, 0, 0], [1, 2, 1], 3, 330);
        isl('ds0e', X(97, -1, 9), 6.4); pt('de', 'ds0e', [0, 1.5, 0]); cp('ds0e', [-2, 1.5, 3.6], 'dcs'); rt.push({ to: 'de', tol: 2.4 }); gun('d', [98, 9], [[18.3, 0, -0.3, 403], [10.2, 0, -5.7, 418], [25.7, 0, 7.5, 290]], [33, -14], [2, 0, 0], [1, 2, 2], 3, 330);
        isl('ds0f', X(132, -1, -5), 7.6); pt('df', 'ds0f', [0, 1.5, 0]); cp('ds0f', [-3.4, 1.5, 3.6], 'dct'); rt.push({ to: 'df', tol: 2.4 }); gun('e', [133, -5], [[10.4, 0, -12.1, 405], [16, 0, 4, 320], [23, 0, 6.2, 294], [18.1, 0, -3.4, 418]], [30, 10], [0, 0, 0, 1], [1, 1, 1, 0], 2, 330);
        isl('ds0g', X(164, -1, 5), 6.4); pt('dg', 'ds0g', [0, 1.5, 0]); cp('ds0g', [-2, 1.5, 3.6], 'dcu'); rt.push({ to: 'dg', tol: 2.4 }); gun('f', [165, 5], [[8.5, 0, 3.1, 209], [14.5, 0, -1, 281], [27.3, 0, 5.6, 186]], [32, -8], [2, 0, 1], [1, 1, 2], 3, 330);
        isl('ds0h', X(198, -1, -3), 4.8); pt('dh', 'ds0h', [0, 1.5, 0]); rt.push({ to: 'dh', tol: 2.2 }); foe('ds0b', [3, 1.6, -3.6], 'galebird', { w: 0.5, c: [2, 1.6, -3.6], alt: 1 }); coinR('ds0a', 5, 3.9, 2); coinR('ds0c', 6, 5.4, 2); isl('ds0x', X(26, -1, 21), 2.2); ent('crystal', 'ds0x', [0, 2, 0], { id: 'dcr' }); ent('heart', 'ds0c', [0, 2, -5], {});
        return { entry: { b: 'g9ds0a', l: [-4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ds0h', [2.6, 1.6, 0], 'dL', 'df') };
      }

      // ================== e：はねの 道（小鳥が とまった 所が 足場。見えない） ==================
      function placeE() {
        const X = at([260, 0, 0]), rt = [], c = 2.9; down(X(72, 8, 0), [90, 26, 26]);
        const path = (n, x, z, cells, goal, o) => { cells.forEach((q, i) => body('es0' + n + 'f' + i, 'b', X(x + q[0] * c, -0.3, z + q[1] * c), { h: [1.42, 0.3, 1.42], rr: 0.08, surf: 'paper', nv: 1, g: 0 })); ent('fth', null, X(x, 1, z), Object.assign({ id: 'ft' + n, pr: r3(X(x - 1.2, 0.5, z + (n > 'b' ? 0 : 2.4))), steps: cells.map((q, i) => 'g9es0' + n + 'f' + i), goal: 'g9' + goal, fl: 'e' + n }, o || {})); rt.push({ bird: K.pre + 'ft' + n, fl: 'e' + n }); };
        // 1つめ：あとを ついて いける
        isl('es0a', X(0, -1, 0), 4.2); path('a', 2.4, 0, [[1, 0], [2, 0], [2, 1], [3, 1], [4, 1], [4, 0], [5, 0]], 'es0b'); isl('es0b', X(23.2, -1, 0), 4.6); cp('es0b', [-0.2, 1.5, 2.2], 'ecp');
        // 2つめ：ながい 道
        path('b', 26, 0, [[1, 0], [1, -1], [2, -1], [3, -1], [3, 0], [3, 1], [4, 1], [5, 1], [5, 0], [6, 0], [6, -1], [6, -2], [7, -2], [7, -1], [8, -1]], 'es0c'); isl('es0c', X(26 + 8 * c + 5.6, -1, -c), 4.6); cp('es0c', [0.8, 1.5, -1], 'ecq');
        // 3つめ：小鳥は むこうから かえって くる（じゅんばんが さかさま）
        const x2 = 26 + 8 * c + 8.4; path('c', x2, -c, [[1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2], [4, 1], [5, 1], [5, 0], [5, -1], [5, -2], [6, -2], [7, -2], [7, -1], [7, 0], [8, 0]], 'es0d', { rev: 1 }); const xd = x2 + 8 * c + 5.6; isl('es0d', X(xd, -1, -c), 4.6); cp('es0d', [0.8, 1.5, -1], 'ecs');
        // 4つめ：羽が はなれて いる。ジャンプで わたる
        const x3 = xd + 2.8, xe = x3 + 9 * c + 5.6; path('d', x3, -c, [[1, 0], [3, 0], [3, 2], [5, 2], [5, 0], [7, 0], [7, -2], [9, -2]], 'es0e'); isl('es0e', X(xe, -1, -3 * c), 4.6);
        // かくし：となりの 小さな 星へ
        { const ex = r3([xe, 6, -3 * c - 50]); ent('launch', 'es0e', [0, 1.6, -3.4], { id: 'eX', mode: 'star', T: 2.0, arc: 9, to: { b: 'g9es0y', l: [0, 4.5, 0], lift: 1.5 } }); body('es0y', 's', X(...ex), { r: 4, surf: 'grass' }); ent('launch', 'es0y', [0, -4.9, 0], { id: 'eY', mode: 'star', T: 2.0, arc: 9, to: { b: 'g9es0e', l: [0, 1.5, 0], lift: 1.5 } }); eo = X(...ex); }
        foe('es0d', [-2.4, 1.6, 2.6], 'galebird', { w: 0.6, c: [-1.6, 1.6, 2.6], alt: 1 }); coinP([X(2.4 + 2 * c, 1.2, c), X(26 + 3 * c, 1.2, 0), X(26 + 5 * c, 1.2, c)]); ent('crystal', null, X(26 + 7.5 * c, 1.2, 1.4 * c), { id: 'ecr' }); isl('es0x', X(26 + 7.5 * c, -1, 1.6 * c + 0.6), 1.9); ent('heart', 'es0c', [0, 2, -3.4], {});
        return { entry: { b: 'g9es0a', l: [-3, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('es0e', [2.6, 1.6, 0], 'eL') };
      }

      // ================== f：ほかけ風車（ほを ひらいた うでが 風下へ） ==================
      function placeF() {
        const X = at([480, 0, 0]), rt = [], R = 11; down(X(40, 8, 0), [70, 26, 40]);
        const mill = (n, x, z, arm, on0, th0, wa, o) => { const C = X(x, 0, z); ent('whl', null, add(C, [0, 1, 0]), Object.assign({ id: 'wl' + n, o: r3(add(C, [0, 0.5, 0])), arm, on0, th0, wa }, o || {})); body('fs0' + n + 'h', 'y', add(C, [0, -0.5, 0]), { r: 2.6, hh: 0.5, rr: 0.2, surf: 'bark', cv: 1, mg: { k: 'whl', e: K.pre + 'wl' + n, r: 0 } }); arm.forEach((a, k) => body('fs0' + n + 'a' + k, 'b', add(C, [0, -0.5, 0]), { h: [a[1] / 2, 0.45, 1.15], rr: 0.15, surf: 'paper', cv: 1, mg: { k: 'whl', e: K.pre + 'wl' + n, r: a[1] / 2, a: a[0] } })); return a => add(C, [cosD(a) * (R + 3.6), -1, sinD(a) * (R + 3.6)]); };
        const set = (n, want, th) => rt.push({ sails: K.pre + 'wl' + n, want, th }), out = (n, k, to) => { rt.push({ arm: K.pre + 'wl' + n, k, to }); };
        // 1つめ：長い うでを ななめまえの 島へ
        const P = mill('a', 14.6, 0, [[0, 11], [PI / 2, 7], [PI, 7]], [0, 0, 1], PI, [0]); isl('fs0a', X(0, -1, 0), 3); isl('fs0b', P(-PI / 4), 3.4); isl('fs0x', P(-PI * 3 / 4), 2.6); pt('fb', 'fs0b', [0, 1.5, 0]); pt('fx', 'fs0x', [0, 1.5, 0]); rt.push({ onw: K.pre + 'wla' }); set('a', [1, 1, 0], -PI / 4); out('a', 0, 'fb'); cp('fs0b', [0.6, 1.5, -1.6], 'fcp');
        // 2つめ：まん中の 風見で、風むきも かえる
        const q = P(-PI / 4), cx = q[0] - 480 + 14.6, cz = q[2]; const P2 = mill('b', cx, cz, [[0, 11], [PI / 2, 7], [-PI / 2, 7]], [0, 0, 0], PI, [0, PI / 2], { cock: r3(X(cx, 0.5, cz)) }); const f2 = P2(PI / 4); isl('fs0c', f2, 3.4); cp('fs0c', [0.6, 1.5, 1.6], 'fcq'); isl('fs0y', P2(-PI / 4), 2.6); pt('fc', 'fs0c', [0, 1.5, 0]);
        rt.push({ onw: K.pre + 'wlb' }); set('b', [1, 1, 0], PI / 4, 1); rt[rt.length - 1].c = 1; out('b', 0, 'fc'); 
        // 3つめ：1まいは ほが ひらいたまま うごかない。あわせて 考える
        const c3 = [f2[0] - 480 + 14.6 * cosD(PI / 4), f2[2] + 14.6 * sinD(PI / 4)], P3 = mill('c', c3[0], c3[1], [[0, 11], [PI / 2, 7, 0], [PI, 7], [-PI / 2, 7]], [0, 1, 0, 1], -PI * 3 / 4, [0, PI], { cock: r3(X(c3[0], 0.5, c3[1])) }); isl('fs0d', P3(PI / 4), 3.6, { gw: gw('sw0', [0, 9, 0], 1.4) }); isl('fs0z', P3(-PI / 4), 3); pt('fd', 'fs0d', [0, 1.5, 0]); pt('fz', 'fs0z', [0, 1.5, 0]); ent('switch', 'fs0z', [0.8, 1.5, 0], { id: 'fsw', n2: 0 });
        rt.push({ onw: K.pre + 'wlc' }); set('c', [1, 1, 0, 0], -PI / 4, 0); rt[rt.length - 1].c = 0; out('c', 0, 'fz'); rt.push({ to: K.pre + 'fsw', tol: 0.8 }, { flag: 'sw0', v: 1 }, { onw: K.pre + 'wlc' }); set('c', [0, 1, 1, 0], PI / 4, 1); rt[rt.length - 1].c = 1; out('c', 0, 'fd'); ent('shard', 'fs0d', [0, 2.2, 1.4], { id: 's' }); body('fs0dk', 'y', r3(add(P3(PI / 4), [0, -11, 1.4])), { r: 0.6, hh: 0.3, rr: 0.25, gr: 6, cv: 1 }); ent('crystal', 'fs0x', [0, 2, 0], { id: 'fcr' }); ent('heart', 'fs0y', [0, 2, 0], {}); coinR('fs0b', 5, 2.4, 2);
        return { entry: { b: 'g9fs0a', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== j：つばさの わ（すいせい：とんで かけらを あつめる） ==================
      function placeJ() {
        const rt = [], C = [0, 0, 0], X = at(C); isl('js0c', X(0, -1, 0), 9); let n = 0;
        const loop = (k, a, pts, c, h) => { b.zone({ s: 'box', c: r3(X(...c)), h, m: 'fly', ms: [K.mid] }); const ca = cosD(a), sa = sinD(a); pt('j' + k, 'js0c', [ca * 7, 1.5, sa * 7]); rt.push({ to: 'j' + k, tol: 1.2 }); pts.forEach((p, i) => { const id = 'o' + (++n); ent('orb', null, X(p[0] * ca - p[2] * sa, p[1], p[0] * sa + p[2] * ca), { id, rad: 2.8 }); body('js0' + id + 'k', 'y', X(p[0] * ca - p[2] * sa, p[1] - 4, p[0] * sa + p[2] * ca), { r: 0.6, hh: 0.3, rr: 0.25, gr: 6, cv: 1 }); /* かけらの 下の 小さな うき草：空の 道の 目じるし */ rt.push({ glide: K.pre + id, a }); }); rt.push({ glide: 'jc', a, home: 1 }); };
        pt('jc', 'js0c', [0, 1.5, 0]); const L1 = [[14, 3.4, -2], [22, 5, -8], [31, 7, -11], [40, 8.4, -9], [48, 8.8, -6], [55, 8.8, 0], [49, 8, 6], [41, 7.2, 10], [29, 6, 11], [20, 4.6, 7], [13, 3, 3]], L2 = [[14, 4, 2], [21, 7, 8], [30, 10, 9], [39, 8, 6], [47, 6.6, 3], [47, 5.6, -6], [39, 4.4, -12], [29, 6, -10], [21, 5, -6], [13, 3.4, -2]], L3 = [[14, 4, 0], [23, 7, 5], [32, 9, 0], [40, 11, -6], [48, 9.6, -5], [55, 8.8, 1], [53, 7.6, 9], [45, 6.4, 13], [37, 5, 14], [29, 5, 6], [24, 6, -4], [14, 3.4, -2]];
        loop('a', 0, L1, [35, 9, 0], [26, 15, 22]); loop('b', PI / 2, L2, [0, 9, 35], [22, 15, 26]); loop('c', PI, L3, [-37, 9, 0], [28, 17, 22]); down(X(0, 8, 0), [70, 34, 70]);
        [[26, 0, 0], [0, 0, 26], [-26, 0, 0], [40, 0, 14], [-14, 0, 40], [-44, 0, -14]].forEach((p, i) => isl('js0i' + i, X(p[0], p[1] - 2, p[2]), 2.4 + (i % 2) * 0.8)); ent('crystal', 'js0i1', [0, 2.2, 0], { id: 'jcr' }); ent('heart', 'js0c', [0, 2, -7.4], {}); cp('js0c', [0, 1.5, 4.6], 'jcp'); ent('shard', 'js0c', [0, 3, 0], { id: 's', req: 'orbs' });
        return { entry: { b: 'g9js0c', l: [-3, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：ひらいしん（かみなりは いちばん 高い ぼうへ） ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = []; down(X(46, 8, 0), [66, 26, 24]);
        const zap = (n, x, rods, o) => { ent('zap', null, X(x, 1, 0), Object.assign({ id: 'zp' + n, o: r3(X(x, 0, 0)), rod: rods.map((q, i) => r3(X(x + q[0], 0.5 + ((o.base || [])[i] || 0) * 1.5, q[1]))), top: 3, fl: 'g' + n }, o)); };
        isl('gs0a', X(0, -1, 0), 7.4); zap('a', 0, [[-2.6, -3.8], [3.6, 2.6]], { h0: [2, 1], want: [1] }); rt.push({ rods: K.pre + 'zpa', set: [2, 3], fl: 'ga' }); steps(X, rt, 'g', 'u', [10.6, 15.2], 0, 0, 'ga');
        isl('gs0b', X(27, -1, 0), 8.6); pt('gb', 'gs0b', [-7.2, 1.5, 0]); hop(rt, 'gb', 5, 1.3); cp('gs0b', [-7, 1.5, 2.6], 'gcp'); zap('b', 27, [[-2, -5], [-2, 5], [5.4, 0]], { h0: [3, 2, 2], want: [0, 1, 2] }); rt.push({ rods: K.pre + 'zpb', set: [3, 2, 2], lamp: 0 }, { rods: K.pre + 'zpb', set: [1, 3, 2], lamp: 1 }, { rods: K.pre + 'zpb', set: [1, 1, 2], fl: 'gb' }); steps(X, rt, 'g', 'v', [38.8, 43.4], 0, 0, 'gb');
        isl('gs0c', X(56, -1, 0), 9.4); pt('gc', 'gs0c', [-8, 1.5, 0]); hop(rt, 'gc', 5, 1.3); cp('gs0c', [-7.8, 1.5, 2.6], 'gcq'); zap('c', 56, [[-3.4, -5.4], [-3.4, 5.4], [3, 0], [7.2, -4.2]], { h0: [3, 1, 1, 2], fix: [0, 0, 0, 1], ln: [[1], [2], [0], []], want: [3], fl: 'gc' }); rt.push({ rods: K.pre + 'zpc', press: [0, 0, 1, 2, 2], set: [1, 1, 1, 2], fl: 'gc' });
        // 4つめ：だいの 上の ぼうは、はじめから 1だん 高い
        steps(X, rt, 'g', 'w', [68.6, 73.2], 0, 0, 'gc'); isl('gs0d', X(85.6, -1, 0), 9); pt('gd', 'gs0d', [-7.6, 1.5, 0]); hop(rt, 'gd', 5, 1.3); cp('gs0d', [-7.4, 1.5, 2.6], 'gcr2'); { const Z = [[-3, -4.6], [-1.4, 5], [4.4, -2.4]], bs = [0, 1, 1]; Z.forEach((q, i) => bs[i] && body('gs0db' + i, 'b', X(85.6 + q[0], 0.75, q[1]), { h: [1.2, 0.75, 1.2], rr: 0.1, surf: 'stone', g: 0, cv: 1 })); zap('d', 85.6, Z, { base: bs, h0: [1, 3, 3], want: [0, 1, 2], fl: 'gd' }); } rt.push({ rods: K.pre + 'zpd', set: [1, 3, 1], lamp: 1 }, { rods: K.pre + 'zpd', set: [1, 1, 3], lamp: 2 }, { rods: K.pre + 'zpd', set: [3, 1, 1], fl: 'gd' });
        ent('lumi', 'gs0d', [5.4, 2, 4], { id: 'l0', n2: 0, req: 'gd' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 }); foe('gs0c', [0, 1.6, 7.4], 'puff', { w: 0, hop: { T: 3, h: 1.1 } }); coinR('gs0b', 6, 7.4, 2); isl('gs0x', X(27, -1, -13), 2.2); ent('crystal', 'gs0x', [0, 2, 0], { id: 'gcr' }); ent('heart', 'gs0b', [0, 2, 7.6], {});
        return { entry: { b: 'g9gs0a', l: [-5.8, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('gs0d', [7.6, 1.6, 3], 'gL', 'gd') };
      }

      // ================== h：くもの トンネル（ふく むきを かえして、島から 島へ） ==================
      function placeH() {
        const X = at([150, 0, 0]), rt = []; down(X(74, 8, 0), [94, 26, 34]);
        const pipe = (A, B, c, y) => { const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.sqrt(dx * dx + dz * dz), u = [dx / l, dz / l], P = (s, h) => r3(X(A[0] + u[0] * s, h, A[1] + u[1] * s)); return { c, P: [P(2.9, 1.0), P(4.4, 1.7), P(l * 0.36, y), P(l * 0.64, y), P(l - 4.4, 1.7), P(l - 2.9, 1.0)] }; };
        isl('hs0a', X(0, -1, 0), 4.2); isl('hs0b', X(20, -1, 0), 4.2); ent('ppe', null, X(0, 1, 0), { id: 'pa', pp: [pipe([20, 0], [0, 0], 0, 3.4)], whl: [{ p: r3(X(0, 0.5, 0)), c: 0 }], c0: [0] }); pt('hb', 'hs0b', [0, 1.5, 0]); rt.push({ flow: K.pre + 'pa', w: 0, v: [1] }, { tube: K.pre + 'pa', p: 0, on: 'g9hs0b' });
        const N = [[0, 0], [19, -11.5], [19, 11.5], [40, -11.5], [40, 11.5], [60, -11.5]], x0 = 20, PP = [[1, 0, 1], [2, 0, 2], [2, 1, 1], [1, 3, 0], [4, 2, 0], [3, 5, 1], [4, 1, 2]], WH = [[1, 0], [0, 1], [3, 2], [4, 1]], id = i => (i ? 'hs0n' + i : 'hs0b'); N.forEach((q, i) => { if (i) isl(id(i), X(x0 + q[0], -1, q[1]), 4.2); }); cp('hs0b', [-1.4, 1.5, 2.8], 'hcp');
        ent('ppe', null, X(x0, 1, 0), { id: 'pb', pp: PP.map(q => pipe([x0 + N[q[0]][0], N[q[0]][1]], [x0 + N[q[1]][0], N[q[1]][1]], q[2], 3.6 + (q[0] === 4 && q[1] === 1 ? 1.6 : 0))), whl: WH.map(q => ({ p: r3(X(x0 + N[q[0]][0], 0.5, N[q[0]][1])), c: q[1] })), c0: [0, 0, 0] });
        const st = [0, 0, 0], F = w => { st[WH[w][1]] ^= 1; rt.push({ flow: K.pre + 'pb', w, v: st.slice() }); }, G = (p, to) => rt.push({ tube: K.pre + 'pb', p, on: 'g9' + id(to) }); F(1); G(0, 1); F(0); G(2, 2); G(4, 4); F(3); G(6, 1); F(0); G(3, 3); G(5, 5); cp(id(5), [-1.4, 1.5, 2.8], 'hcq');
        // 3つめ：さいしょの 島へ なんども もどる、もつれた トンネル
        const N2 = [[0, 0], [19, 11.5], [19, -11.5], [40, 11.5], [40, -11.5], [60, 11.5]], x1 = 80, z1 = -11.5, P2 = [[0, 1, 0], [2, 0, 0], [2, 1, 2], [3, 1, 0], [2, 4, 1], [5, 3, 1], [1, 4, 2]], W2 = [[4, 0], [2, 1], [1, 2]], i2 = i => (i ? 'hs0m' + i : id(5)), hy = q => 3.6 + (q === 6 ? 1.6 : 0); N2.forEach((q, i) => { if (i) isl(i2(i), X(x1 + q[0], -1, z1 + q[1]), 4.2); });
        ent('ppe', null, X(x1, 1, z1), { id: 'pc', pp: P2.map((q, i) => pipe([x1 + N2[q[0]][0], z1 + N2[q[0]][1]], [x1 + N2[q[1]][0], z1 + N2[q[1]][1]], q[2], hy(i))), whl: W2.map(q => ({ p: r3(X(x1 + N2[q[0]][0], 0.5, z1 + N2[q[0]][1])), c: q[1] })), c0: [0, 0, 0] });
        const s2 = [0, 0, 0], F2 = w => { s2[W2[w][1]] ^= 1; rt.push({ flow: K.pre + 'pc', w, v: s2.slice() }); }, G2 = (p, to) => rt.push({ tube: K.pre + 'pc', p, on: 'g9' + i2(to) }); G2(0, 1); F2(2); G2(2, 2); G2(4, 4); F2(0); G2(6, 1); F2(2); G2(0, 0); G2(1, 2); F2(1); G2(2, 1); G2(3, 3); G2(5, 5);
        ent('lumi', i2(5), [2.2, 2, 0], { id: 'l1', n2: 1 }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); ent('crystal', id(4), [2.4, 2, 1.6], { id: 'hcr' }); ent('heart', id(2), [0, 2, 3], {}); coinP(PP.map(q => X(x0 + (N[q[0]][0] + N[q[1]][0]) / 2, 3.6 + (q[0] === 4 && q[1] === 1 ? 1.6 : 0), (N[q[0]][1] + N[q[1]][1]) / 2)));
        return { entry: { b: 'g9hs0a', l: [-2.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch(i2(5), [0, 1.6, 2.6], 'hL') };
      }

      // ================== k：風の うまれる 所（リボンの むきを たどって、ドスン） ==================
      function placeK() {
        const c = [400, 0, 0], P = 'ks0p', R = 9, rt = [], rb = [], n = 22; body(P, 's', c, { r: R, surf: 'grass' }); const v = (la, lo) => r3(dir(la, lo).map(z => z)); for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) * 2 / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; rb.push([Math.round(cosD(a) * r * 1e4) / 1e4, Math.round(y * 1e4) / 1e4, Math.round(sinD(a) * r * 1e4) / 1e4]); }
        const rd = [{ s: [v(-22, 70)] }, { s: [v(35, 200)], sw: 1 }, { s: [v(10, 330), v(-48, 160)] }, { s: [v(55, 60), v(-30, 260)], sw: 1 }, { s: [v(-5, 20), v(30, 140), v(-62, 270)] }, { s: [v(20, 250), v(-35, 60)], sw: 1 }]; ent('wsr', P, [0, R + 1, 0], { id: 'ws', rb, rd, fl: 'kw' }); rt.push({ source: K.pre + 'ws', fl: 'kw' }); ent('lumi', P, ll(P, 60, 40, 1.4), { id: 'l2', n2: 2, req: 'kw' }); rt.push({ to: K.pre + 'l2', j: 3, tol: 1.0, max: 1800 });
        [[-40, 20], [50, 280]].forEach((q, i) => ent('walker', P, ll(P, q[0], q[1], 0.6), { l0: ll(P, q[0], q[1], 0.6), ax: [0, 1, 0], ph: 0, w: i ? -0.35 : 0.35, look: i ? 'puff' : 'galebird', alt: 0.8 })); coins(P, [[0, 0], [0, 90], [0, 180], [0, 270]]); ent('crystal', P, ll(P, -86, 0, 1.2), { id: 'kcr' }); ent('heart', P, ll(P, -60, 120, 1), {});
        return { entry: { b: 'g9' + P, l: [0, R + 0.5, 0] }, fw: [1, 0, 0], rt };
      }

      // ================== p：かわる 風（おい風の ときだけ、とおくまで とべる） ==================
      function placeP() {
        const X = at([0, 0, 0]), rt = [], S = 5.4; down(X(60, 8, 10), [84, 26, 40]); const wind = (n, x, z, hx, hz, sq) => ent('gsl', null, X(x, 1, z), { id: 'gu' + n, c: r3(X(x, 6, z)), h: [hx, 22, hz], sq, vn: r3(X(x - hx + 5.4, 0.5, z + 2.6)) }), leap = (to, n, a, j) => rt.push({ leap: to, g: K.pre + 'gu' + n, a, j });
        const is = (n, x, z, r) => { isl('ps0' + n, X(x, -1, z), r || 3.4); pt('p' + n, 'ps0' + n, [0, 1.5, 0]); };
        // 1つめ：おい風と なぎ
        is('a', 0, 0, 4.4); is('b', 16.4, 0); is('c', 32, 0, 4); wind('a', 12, 0, 18.4, 12, [[S, 0, 4], [0, 0, 2.4]]); leap('pb', 'a', [1, 0], 1); leap('pc', 'a', [1, 0], 1); cp('ps0c', [-2.2, 1.5, 0.6], 'pcp');
        // 2つめ：風が ぐるりと まわる。ぎざぎざの 島づたい
        is('d', 47.6, 0); is('e', 47.6, 15.6); is('f', 63.2, 15.6); is('g', 63.2, 31.2, 4); wind('b', 49, 16, 18.6, 24, [[S, 0, 3.6], [0, 0, 0.8], [0, S, 3.6], [0, 0, 0.8]]); leap('pd', 'b', [1, 0], 1); leap('pe', 'b', [0, 1], 1); leap('pf', 'b', [1, 0], 1); leap('pg', 'b', [0, 1], 1); cp('ps0g', [0.6, 1.5, 0.8], 'pcq');
        // 3つめ：よこ風。ながされる ぶんだけ、風上へ とぶ
        ['h', 'i', 'j'].forEach((k, i) => is(k, 71.6 + i * 6.4, 31.2 + (i % 2 ? 2 : -2), 1.9)); is('k', 91.8, 31.2, 4.4); wind('c', 81.6, 31.2, 13.2, 14, [[0, S * 0.7, 3.4], [0, 0, 1.2], [0, -S * 0.7, 3.4], [0, 0, 1.2]]); ['ph', 'pi', 'pj', 'pk'].forEach(k => rt.push({ calmhop: k, g: K.pre + 'guc' }));
        // 4つめ：なぎの ない、くるくる まわる 風。つぎの むきを 読んで のる
        cp('ps0k', [-2.4, 1.5, 0.6], 'pcs'); is('l', 107.6, 31.2); is('m', 107.6, 15.6); is('n', 123.2, 15.6); is('o', 123.2, 0, 4.2); wind('d', 107.6, 16, 21.4, 24, [[S, 0, 2.7], [0, -S, 2.7], [-S, 0, 2.7], [0, S, 2.7]]); leap('pl', 'd', [1, 0], 1); leap('pm', 'd', [0, -1], 1); leap('pn', 'd', [1, 0], 1); leap('po', 'd', [0, -1], 1);
        foe('ps0c', [-1.6, 1.6, -2], 'galebird', { w: 0.5, c: [-0.6, 1.6, -2], alt: 1 }); coinP([X(8, 3, 0), X(24, 3, 0), X(47.6, 3, 8), X(63.2, 3, 23)]); is('x', 32, -15.4, 2.2); ent('crystal', 'ps0x', [0, 2, 0], { id: 'pcr' }); ent('heart', 'ps0g', [-2.4, 2, 0], {});
        thorns([['ps0c', -0.7, 2.1], ['ps0e', -0.8, 2], ['ps0f', 2, -0.1]], 'thistle');
        return { entry: { b: 'g9ps0a', l: [-2.8, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ps0o', [2.4, 1.6, 0], 'pL') };
      }

      // ================== q：かぜきり ぶね（むかい風は ななめに。スピンで ほを かえす） ==================
      function placeQ() {
        const X = at([200, 0, 0]), rt = [], W = (x, z) => [200 + x, z]; down(X(82, 8, 0), [102, 26, 40]);
        const boat = (n, x, gx, gz, leg, rk, wl, v, z0) => { ent('sbt', null, X(x, 1, 0), { id: 'bt' + n, boat: 'g9qs0' + n + 'b', dock: W(x, z0 || 0), goal: W(gx, gz), y: 0.5, v, leg: leg.map(q => [200 + q[0], q[1], q[2]]), rk: rk.map(q => [200 + q[0], q[1], q[2]]), wl: wl.map(q => [200 + q[0], q[1], q[2], q[3]]), fl: 'q' + n }); body('qs0' + n + 'b', 'y', X(x, -0.5, z0 || 0), { r: 2.2, hh: 0.5, rr: 0.2, surf: 'bark', cv: 1, mg: { k: 'sbt', e: K.pre + 'bt' + n } }); rk.forEach((q, i) => body('qs0' + n + 'r' + i, 'y', X(q[0], -0.7, q[1]), { r: q[2], hh: 1.4, rr: 0.6, surf: 'stone', g: 0 })); wl.forEach((q, i) => body('qs0' + n + 'w' + i, 'b', X(q[0], -0.6, q[1]), { h: [q[2], 0.9, q[3]], rr: 0.6, surf: 'snow', g: 0 })); rt.push({ sail: K.pre + 'bt' + n, fl: 'q' + n }); };
        isl('qs0a', X(-6.6, -1, 0), 4); boat('a', 0, 40, 0, [[-999, 1, 0]], [[13, 5, 2.4], [22, -5, 2.4], [31, 4.4, 2.2]], [[20, 13, 22, 1.2], [20, -13, 22, 1.2]], 6.4);
        isl('qs0c', X(47, -1, 0), 4.4); pt('qc', 'qs0c', [-2, 1.5, 0]); hop(rt, 'qc', 4.6, 1.3); cp('qs0c', [-0.4, 1.5, 1], 'qcp');
        // 2つめ：とちゅうで 風むきが かわる
        boat('b', 54.2, 104, 17, [[-999, 1, 0], [81, 0.72, 0.694]], [[65, -3, 2.4], [73, 6.4, 2.4], [84, -4.4, 2.6], [88, 9.4, 2.6], [97.4, 5.6, 2.2]], [[68, -13, 14, 1.2], [68, 14, 9, 1.2]], 6.6);
        isl('qs0e', X(110.6, -1, 17), 4.4); pt('qe', 'qs0e', [-2, 1.5, 0]); hop(rt, 'qe', 4.6, 1.3); cp('qs0e', [-0.4, 1.5, 1], 'qcq');
        // 3つめ：風むきが 2かい かわる、氷の みちすじ
        boat('c', 117.8, 168, 10, [[-999, 1, 0], [135, 0.6, -0.8], [152, 0.8, 0.6]], [[127, 13, 2.2], [135, 21, 2.4], [140, 2, 2.4], [148, 12, 2.4], [150, -9, 2.4], [160, -2, 2.4], [160, 11, 1.8]], [[128, 27, 10, 1.2], [140, -17, 16, 1.2]], 6.8, 17);
        isl('qs0f', X(174.6, -1, 10), 4.4); pt('qf', 'qs0f', [-2, 1.5, 0]); hop(rt, 'qf', 4.6, 1.3); coinP([X(13, 1.6, -3), X(22, 1.6, 3), X(31, 1.6, -3.4), X(66, 1.6, 4), X(76, 1.6, 0), X(90, 1.6, 2)]); isl('qs0x', X(22, -1, 6.6), 1.7); ent('crystal', 'qs0x', [0, 2, 0], { id: 'qcr' }); ent('heart', 'qs0c', [0, 2, -3.2], {});
        return { entry: { b: 'g9qs0a', l: [-2.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('qs0f', [2.6, 1.6, 0], 'qL', 'qc') };
      }

      // ================== z：ストームロック（大風を 岩の かげで しのぎ、ふくらんだ ふくろの 風を かえす） ==================
      function placeZ() {
        const X = at([470, 0, 0]), rt = [], P = 'zs0p', rocks = [[8, 2.6, 0], [-4, 2.6, 7], [-4, 2.6, -7]]; down(X(0, 6, 0), [40, 46, 40]); body(P, 'y', X(0, 0, 0), { r: 15, hh: 1.5, rr: 0.6, surf: 'star' }); body('zs0u', 's', X(0, -10.5, 0), { r: 9, surf: 'stone', g: 0, gr: 4 }); rocks.forEach((q, i) => body('zs0k' + i, 'p', X(q[0], 1.9, q[2]), { r: 1.35, hl: 0.5, surf: 'stone', g: 0, gr: 4, cv: 1 }));
        [[4.9, 8.5], [-9.8, 0], [4.9, -8.5]].forEach((q, i) => ent('wbg', P, [q[0], 2.3, q[1]], { id: 'bg' + i }));
        ent('boss', P, [0, 1.5, -5], { id: 'boss', rad: 1.7, flat: 1, rim: 11, charge: 1, gale: 1, bags: 1, cam: 1, gap: 0.45, rocks: rocks.map(r3), hp: 3, spd: 0.42, rs: 11, stun: 6.5, layers: [2, 2, 2], look: 'gale' }); ent('heart', P, [0, 2.6, 12.4], {}); ent('heart', P, [0, 2.6, -12.4], {}); ent('heart', P, [12.4, 2.6, 0], {}); coinR(P, 8, 13, 2.6);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.8, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g9' + P, l: [0, 2, 10.4] }, rt, last: K.pre + 's' };
      }

      const trip = K.trip;
      trip('g9m1', [placeA, placeB, placeC], { mech: ['windway', 'cloudherd', 'kitetouch'], goal: 'cross', name: T('うきしまの ふきあげ', 'Updraft Isles'), desc: T('風車を まわして 風の 川を つなぎ、にげる くもひつじを おりへ あつめ、風下に うかぶ たこを 星に あてよう', 'Turn the fans to join up rivers of wind, herd the shy cloud sheep into their pen, and walk your kite into the stars.') });
      trip('g9m2', [placeD, placeE, placeF], { mech: ['massbend', 'featherpath', 'sailwheel'], goal: 'cross', name: T('ひっぱる ほしの みち', 'Pull-Star Road'), desc: T('ひきよせ星を おこして とぶ 道を まげ、小鳥が とまった 見えない 足場を おぼえて わたり、ほを ひらいて 風車を まわそう', 'Wake the pull stars to bend your flight, remember the unseen perches a bird shows you, and open sails to swing the great wheel.') },
        { id: 'g9x1', after: 1, pl: 'g9es0y', get o() { return eo; }, dz: -86, sec: { k: 'lift', n: 5 }, trig: 'bell', at: [-20, 60], pre: [{ to: 'g9m2eX', launch: 1 }], name: T('くもの うえの いど', 'The Well above the Clouds'), desc: T('風の 星の 空に、つりがねが ひとつ', 'One bell hangs in the windy sky.'), hint: T('はねの 道を わたりきった 島から、となりの 小さな 星へ。ひろった 実を ベルへ なげて', 'From the isle at the end of the feather path, ride to the little planet next door and throw a nut at the bell') });
      trip('g9m3', [placeP, placeQ, placeZ], { kind: 'boss', shard: 'g9m3s', rev: 4, mech: ['gustleap', 'tacking', 'windbag'], goal: 'boss', name: T('ボス ストームロック', 'Boss: Storm Roc'), desc: T('おい風で とび、むかい風は ななめに きりあがる。大風は 岩の かげで しのいで、ふくらんだ かぜぶくろを スピン！ 3かい', 'Leap with the tailwind and tack against the headwind. Wait out the gale behind a rock, then spin a full wind bag to blow the storm back. 3 hits.'), par: 260 });
      trip('g9m4', [placeJ], { kind: 'comet', need: 60, mech: ['flight'], goal: 'comet', name: T('そらの すいせい', 'Sky Comet'), desc: T('島の はしから ジャンプで とびたとう。3つの 空の わを とんで、かけらを ぜんぶ あつめよう', 'Jump from the edge of the isle to take wing. Fly all three loops of the sky and gather every orb.'), par: 90 });
      trip('g9hunt', [placeG, placeH, placeK], { kind: 'hunt', mech: ['lightning', 'cloudpipe', 'windsource'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('かみなりを ぼうで さそい、くもの トンネルの 風を かえし、リボンの なびく むきから 風の うまれる 所を さがそう', 'Lure the lightning with rods, reverse the winds in the cloud tunnels, and follow the ribbons back to where the wind is born.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesGust = api;
})(typeof window !== 'undefined' ? window : globalThis);
