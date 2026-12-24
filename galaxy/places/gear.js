// ぐるぐる星わたり：g6 ぜんまいの いせきの 場所。window.GalaxyPlacesGear
// ---------------------------------------------------------------------------------
// テーマは「自分も 部品の 1つ」。設計は docs/galaxy-stage-plan.md。
//   m1 うごかす：a 大歯車の 庭 / b ぜんまいの 塔 / d かたむく 台
//   m3 学校への 道：c ねずみの 庭 / f 大とけいの 広場 / e 砂時計の 部屋
//   m2 すいせい：s 歯車の ふち
//   hunt：g めいれい人形 / h かぎの 山 / i おもりの つるべ
//   m4 まもりびとに あいに：p ピストンの がけ / q くみたて工場 / r 大きな からくり / z ガーディアン
// 体（bodies）の id は 'g6' + 場所の 文字 + 's0' + 名前。しかけは gear.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help, SZ = [0, 1.6, 2.4, 3.2];
    function build() {
      const b = Builder('g6', T('ぜんまいの いせき', 'Clockwork Ruins'), 'ruins', { n1: [0.3, 0.2, 0.08], n2: [0.95, 0.75, 0.35], band: [0.2, 0.6, 0.7], sun: [0.5, 0.5, -0.6], sunc: [1, 0.9, 0.7], stars: 0.8 });
      b.d.deco = [{ dir: [0.5, 0.2, -0.8], r: 46, col: [0.9, 0.7, 0.35], ring: 1 }, { dir: [-0.8, 0.4, 0.3], r: 20, col: [0.7, 0.55, 0.3] }, { dir: [0.1, -0.5, -0.85], r: 14, col: [0.95, 0.85, 0.6] }];
      const K = WORLDS.kit({ b, g: 'g6', dir, rev: 3, surf: 'ruin' }), { add, mul, nrm, body, ent, ll, pt, coins, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      // しるしが 立つと せり上がる ふみ石
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, n + i, 4.9, 0.9)); };

      // ================== a：大歯車の 庭（歯車を 軸に はめて、つなぐ） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = []; down(X(38, 8, 0), [62, 26, 24]);
        const board = (n, x, R, ax, pcs, out, dr, fl, way) => {
          const bid = 'as0' + n; isl(bid, X(x, -1, 0), R); ent('msh', bid, [0, 1.3, 0], { id: 'ms' + n, gx: ax.map(a => ({ p: [a[0], a[1]], fix: a[2] || 0, drv: a[3] || 0 })), out, dir: dr, fl });
          const sz = [...new Set(pcs.map(p => p[2]))]; ax.forEach((a, i) => (a[2] ? [a[2]] : sz).forEach(s => body(bid + 'g' + i + s, 'y', X(x + a[0], 0.3, a[1]), { r: SZ[s], hh: 0.25, rr: 0.1, surf: 'metal', g: 0, nv: 1, mg: { k: 'cog', e: K.pre + 'ms' + n, a: i, sz: s } })));
          pcs.forEach((p, i) => ent('gpc', bid, [p[0], 2.0, p[1]], { id: 'gp' + n + i, msh: K.pre + 'ms' + n, sz: p[2] })); way.forEach(w => rt.push({ cogget: K.pre + 'gp' + n + w[0] }, { cogput: K.pre + 'ms' + n, a: w[1] }));
        };
        board('a', 0, 10, [[-5, 0, 2, 1], [-0.2, 0], [4.6, 0, 2]], [[-1, 6.6, 2]], 2, 1, 'a0', [[0, 1]]); steps(X, rt, 'a', 'u', [13.2, 17.8], 0, 0, 'a0');
        // 2つめ：大きさを えらぶ
        const C1 = 31.4, C2 = 64.4; pt('ab', 'as0b', [-9.4, 1.5, 0]); hop(rt, 'ab', 5, 1.4); ent('cp', 'as0b', [-9.2, 1.5, 3], { id: 'acp' }); board('b', C1, 11, [[-7.0, 1, 2, 1], [-1.4, 1], [-1.4, -3.8], [2.6, -3.8, 2]], [[-4, 7.4, 1], [1.4, 8, 2], [6.4, 5.6, 3]], 3, -1, 'a1', [[2, 1], [0, 2]]); steps(X, rt, 'a', 'v', [45.6, 50.2], 0, 0, 'a1');
        // 3つめ：まわる むきも あわせる。まっすぐ つなぐと はんたいまわり
        pt('ac', 'as0c', [-9.6, 1.5, 0]); hop(rt, 'ac', 5, 1.4); ent('cp', 'as0c', [-9.4, 1.5, 3], { id: 'acq' }); board('c', C2, 11.2, [[-7.2, 0, 2, 1], [-1.6, 0], [-3.27, 2.75], [0.7, 2.27], [4.0, 0, 2]], [[-1.6, -6.4, 3], [2.6, -7.2, 2], [6.4, -5.4, 1]], 4, -1, 'a2', [[1, 2], [2, 3]]);
        foe('as0b', [8.4, 1.6, -4], 'mouse', { c: [6.6, 1.6, -4] }); foe('as0c', [0, 1.6, 8.2], 'warden', { c: [-1.8, 1.6, 8.2], w: -0.68, dash: { T: 3.2, d: 0.5 } }); coinR('as0a', 6, 8.6, 2); coinR('as0c', 8, 9.8, 2); coinP([X(-0.2, 3, 0), X(13.2, 1.8, 0), X(17.8, 1.8, 0), X(45.6, 1.8, 0), X(50.2, 1.8, 0)]); isl('as0x', X(C1, -1, -14.6), 2.2); ent('crystal', 'as0x', [0, 2, 0], { id: 'acr' }); ent('heart', 'as0b', [4, 2, 9], {});
        isl('as0y', X(C2, -1, 15.6), 2.8); pt('az', 'as0c', [0, 1.5, 10.2]); pt('ay', 'as0y', [0, 1.5, -1.7]); body('as0yt', 'y', X(C2, 1.6, 15.9), { r: 0.8, hh: 1.6, rr: 0.3, surf: 'stone', g: 0 });
        return { entry: { b: 'g6as0a', l: [-8.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('as0c', [9.4, 1.6, 0], 'aL', 'a2') };
      }

      // ================== b：ぜんまいの 塔（まわりを 走って まく。とまると ほどける） ==================
      function placeB() {
        const X = at([170, 0, 0]), rt = []; down(X(44, 10, -4), [64, 30, 36]); const cap = (bid, id, o) => ent('cap', bid, [0, 1.0, 0], Object.assign({ id }, o)), lift = (id, p, r, mg, hh) => body(id, 'y', p, { r, hh: hh || 0.4, rr: 0.2, surf: 'metal', mg: Object.assign({ k: 'lft' }, mg) });
        isl('bs0a', X(0, -1, 0), 4.6); lift('bs0l', X(9.0, -0.4, 0), 3.8, { e: K.pre + 'k0', d: [0, 1.9, 0] }); cap('bs0l', 'k0', { max: 5, back: 0.22 }); pt('bl', 'bs0l', [-2.2, 0.9, 0]); hop(rt, 'bl', 5, 1.2); rt.push({ wind: K.pre + 'k0', w: 4.9 }); isl('bs0b', X(18.2, 8, 0), 5); pt('bb', 'bs0b', [-3.4, 1.5, 0]); hop(rt, 'bb', 5, 1.4); ent('cp', 'bs0b', [-3.4, 1.5, 2.4], { id: 'bcp' });
        // 2つめ：まいた ぶんだけ 橋が せり上がる。はなれると、手まえから しずむ
        cap('bs0b', 'k1', { max: 8, back: 0.34, rad: 4.4 }); rt.push({ wind: K.pre + 'k1', w: 7.8 }); [25.6, 30, 34.4, 38.8, 43.2].forEach((x, i) => { lift('bs0t' + i, X(x, 1.6, i % 2 ? 1.4 : -0.6), 1.8, { e: K.pre + 'k1', d: [0, 7, 0], o: i * 0.9, n: 1 }); pt('bt' + i, 'bs0t' + i, [0, 0.9, 0]); hop(rt, 'bt' + i, 4.8, 1.0); }); isl('bs0c', X(50.2, 8, 0), 4.6); pt('bc', 'bs0c', [-3, 1.5, 0]); hop(rt, 'bc', 5, 1.4); ent('cp', 'bs0c', [-2.6, 1.5, 2.4], { id: 'bcq' });
        // 3つめ：台車。左まわりで おくの かぎへ、右まわりで 先へ
        lift('bs0w', X(58.8, 8.6, 0), 3.4, { e: K.pre + 'k2' }); cap('bs0w', 'k2', { min: -4, max: 6.6, w0: 0, per: 4, path: [[0, 0, -16], [0, 0, 0], [10, 0, 0], [10, 3, 8], [18, 3, 8]].map(p => [p[0], p[1], p[2]]) }); isl('bs0k', X(58.8, 8, -22), 2.4); ent('gkey', 'bs0k', [0, 2.0, 0], { id: 'gk', fl: 'bk' }); isl('bs0d', X(85.2, 11, 8), 4.8);
        pt('bw', 'bs0w', [-1.8, 0.9, 0]); pt('bw2', 'bs0w', [0, 0.9, -2.2]); hop(rt, 'bw', 5, 1.2); rt.push({ wind: K.pre + 'k2', w: -3.98 }, { to: K.pre + 'gk', j: 5 }); hop(rt, 'bw2', 5, 1.2); rt.push({ wind: K.pre + 'k2', w: 6.58 }); pt('bd', 'bs0d', [-3.2, 1.5, 0]); hop(rt, 'bd', 5, 1.4);
        coinP([X(9, 4, 2.4), X(9, 7, -2.4), X(25.6, 10.6, -0.6), X(34.4, 10.6, -0.6), X(43.2, 10.6, -0.6), X(58.8, 10.4, -8), X(58.8, 10.4, -12), X(66, 10.4, 0), X(68.8, 12.4, 4), X(74, 13.6, 8)]); isl('bs0x', X(34.4, 8, -8.4), 2); ent('crystal', 'bs0x', [0, 2, 0], { id: 'bcr' }); ent('heart', 'bs0c', [1.6, 2, 2.8], {}); foe('bs0d', [2.4, 1.6, -2], 'mouse', { c: [0.8, 1.6, -2] });
        return { entry: { b: 'g6bs0a', l: [-2.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0d', [2.4, 1.6, 2.2], 'bL', 'bk') };
      }

      // ================== d：かたむく 台（立った 方へ かたむく。玉を 穴へ） ==================
      function placeD() {
        const X = at([360, 0, 0]), rt = []; /* ゆれる 板の 重力（より道）：さきに かかないと まわりの 大きな 箱が 勝つ */ b.zone({ s: 'box', c: X(14.4, 3, -10.4), h: [3.1, 4.4, 4.9], m: 'dir', dir: [0, -1, 0], rot: { a: [0, 0, 1], amp: 0.36, T: 5 }, ms: [K.mid] }); down(X(34, 6, 0), [54, 24, 22]);
        const tbl = (n, x, h, balls, walls, goals, holes, way) => { const id = 'ds0t' + n; body(id, 'b', X(x, -0.35, 0), { h: [h[0], 0.35, h[1]], rr: 0.12, surf: 'ruin', mg: { k: 'tbl', e: K.pre + 'tb' + n } }); ent('tbl', null, X(x, 0, 0), { id: 'tb' + n, body: 'g6' + id, h, balls, walls, goals, holes, fl: 'd' + n }); pt('dt' + n, id, [-h[0] + 1.2, 0.9, 0]); hop(rt, 'dt' + n, 5, 1.4); rt.push({ roll2: K.pre + 'tb' + n, w: way, fl: 'd' + n, max: 5400 }); };
        isl('ds0a', X(-10.4, -1, 0), 3.6); tbl(0, 0, [6, 4.6], [[-4.4, -3.2]], [[0, -1.4, 0.25, 3.1]], [[4.4, 3.0]], [], [[-3.4, 3.2], [2.4, 3.2], [4.4, 3.0]]); steps(X, rt, 'd', 'e', [8.8], 0, 0, 'd0'); isl('ds0b', X(14.4, -1, 0), 3.2); pt('db', 'ds0b', [-1.4, 1.5, 0]); hop(rt, 'db', 5, 1.4); ent('cp', 'ds0b', [0, 1.5, 2], { id: 'dcp' });
        // 2つめ：まがり角に おとし穴
        tbl(1, 24.6, [6.6, 5], [[-5.3, -4]], [[-2.2, -1.2, 0.25, 3.8], [2.2, 1.2, 0.25, 3.8]], [[5.2, 3.8]], [[1.3, 4.2], [-1.2, -4.2], [5.4, -0.6]], [[-5.0, 3.0], [-3.0, 3.6], [-0.4, 3.4], [0, 0], [0.2, -3.4], [3.0, -3.7], [3.8, -1.6], [3.8, 2.0], [5.2, 3.8]]); steps(X, rt, 'd', 'f', [33.8], 0, 0, 'd1'); isl('ds0c', X(39.4, -1, 0), 3.2); pt('dc', 'ds0c', [-1.4, 1.5, 0]); hop(rt, 'dc', 5, 1.4); ent('cp', 'ds0c', [0, 1.5, 2], { id: 'dcq' });
        // 3つめ：玉が 2つ。1かいの かたむきで 両方 うごく
        tbl(2, 49.6, [6.6, 5], [[-5.6, -3.6], [-5.6, 1.5]], [[0, 0, 5.0, 0.22]], [[5.9, -2.6], [5.9, 2.5]], [[-1.6, -3.4], [-1.6, 1.2], [2.0, -1.2], [2.0, 3.9]], [[-4.6, -1.1], [-0.2, -1.0], [0.4, -3.6], [3.8, -3.8], [5.0, -2.7], [5.9, -2.6]]); steps(X, rt, 'd', 'g', [58.8], 0, 0, 'd2'); isl('ds0d', X(64.8, -1, 0), 3.8); pt('dd', 'ds0d', [-1.8, 1.5, 0]); hop(rt, 'dd', 5, 1.4);
        coinP([X(8.8, 1.8, 0), X(14.4, 1.8, -2), X(33.8, 1.8, 0), X(39.4, 1.8, -2), X(58.8, 1.8, 0)]); 
        // より道：ふりこと いっしょに 重力が ゆれる 板
        body('ds0x', 'b', X(14.4, -1, -10.4), { h: [2.6, 1, 4.8], rr: 0.3, surf: 'ruin' }); ent('pnd', null, X(14.4, 6.2, -15.8), { id: 'pd', amp: 0.36, T: 5 }); ent('crystal', 'ds0x', [0, 2, -3.6], { id: 'dcr' }); [[-1.4, 1.6], [1.4, -0.4], [-1.4, -2.2]].forEach(q => ent('coin', 'ds0x', [q[0], 1.8, q[1]])); ent('heart', 'ds0c', [1.6, 2, -1.6], {}); ent('shard', 'ds0d', [1.4, 2.2, 0], { id: 's' });
        return { entry: { b: 'g6ds0a', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ますの 台：map の # は 石
      const gridB = (X, id, x, map, c, o) => { const w = map[0].length * c / 2, d = map.length * c / 2; body(id, 'b', X(x, -1, 0), { h: [w + 1.6, 1, d + 1.6], rr: 0.3, surf: 'ruin' }); map.forEach((r, z) => [...r].forEach((ch, i) => { if (ch === '#') body(id + 'k' + i + z, 'b', X(x + (i + 0.5) * c - w, 0.45, (z + 0.5) * c - d), { h: [c * 0.42, 0.55, c * 0.42], rr: 0.15, surf: 'stone', g: 0 }); })); return Object.assign({ map, c }, o); };

      // ================== c：ねずみの 庭（ぜんまいねずみを 学校へ） ==================
      function placeC() {
        const X = at([0, 0, 0]), rt = []; down(X(44, 6, 0), [66, 22, 24]); const grd = (n, x, map, ms, bot) => { const id = 'cs0' + n; ent('grd', id, [0, 1.05, 0], Object.assign({ id: 'gr' + n, ms, fl: 'c' + n }, gridB(X, id, x, map, 2.4))); rt.push(Object.assign({ mice: K.pre + 'gr' + n, fl: 'c' + n, max: 6000 }, bot || {})); };
        isl('cs0s', X(-13.4, -1, 0), 3.4); pt('ca', 'cs0a', [-8, 1.5, 0]); hop(rt, 'ca', 5, 1.4); grd('a', 0, ['....#.G', '..#....', '..#....', '.......', '....#..'], [[0, 0, 0], [0, 4, 0]]); steps(X, rt, 'c', 'h', [13.4], 0, 0, 'ca');
        // 2つめ：やじるしの 板。ドスンすると むきが かわる
        pt('cb', 'cs0b', [-10, 1.5, 0]); hop(rt, 'cb', 5, 1.5); ent('cp', 'cs0b', [-10.6, 1.5, 3], { id: 'ccp' }); grd('b', 27.6, ['...>....', '.......o', '...^..^G', '.......o', '...<....'], [[0, 0, 0], [0, 2, 0], [0, 4, 0]], { plates: { '3,0': 1, '3,2': 0, '3,4': 3, '6,2': 0 } }); steps(X, rt, 'c', 'j', [42.2], 0, 0, 'cb');
        // 3つめ：板と スピンの 両方。穴の あいだを
        pt('cc', 'cs0c', [-10, 1.5, 0]); hop(rt, 'cc', 5, 1.5); ent('cp', 'cs0c', [-10.6, 1.5, 3], { id: 'ccq' }); grd('c', 56.4, ['..v..o..', '.#..#..G', '..<...^.', '.#..#o..', '..^....G'], [[0, 0, 0], [0, 2, 0], [0, 4, 0]], { plates: { '2,0': 1, '2,2': 0, '6,2': 3, '2,4': 0 } }); steps(X, rt, 'c', 'k', [71.0], 0, 0, 'cc'); isl('cs0d', X(77, -1, 0), 3.8); pt('cd', 'cs0d', [-1.6, 1.5, 0]); hop(rt, 'cd', 5, 1.4);
        coinP([X(13.4, 1.8, 0), X(42.2, 1.8, 0), X(71, 1.8, 0), X(-7, 1.6, -5), X(7, 1.6, 4.4), X(20, 1.6, 5), X(34, 1.6, -5), X(50, 1.6, 5), X(62, 1.6, -5)]); isl('cs0x', X(27.6, -1, -11.6), 2.2); ent('crystal', 'cs0x', [0, 2, 0], { id: 'ccr' }); ent('heart', 'cs0c', [-10.6, 2, -3.4], {});
        return { entry: { b: 'g6cs0s', l: [-1.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('cs0d', [1.4, 1.6, 0], 'cL') };
      }

      // ================== f：大とけいの 広場（長い 針を おして、時こくを あわせる） ==================
      function placeF() {
        const X = at([190, 0, 0]), rt = [], P = 'fs0p'; down(X(0, 8, 0), [26, 24, 26]); isl(P, X(0, -1, 0), 13.2, { surf: 'chalk', rr: 0.5 }); ent('clk', P, [0, 1.05, 0], { id: 'ck', R: 10.6, t0: 130, gl: [180, 270, 225, 315, 360], fl: ['f0', 'f1', 'f2', 'f4', 'f3'] }); ['f0', 'f1', 'f2', 'f4', 'f3'].forEach((f, i) => rt.push({ clock: K.pre + 'ck', n: i, fl: f, max: 4000 }));
        // 時こくが あうと、とけいの まわりに 塔の 段が 出る。さいごの 段の 上に はっしゃ星
        [[15.2, 8, 1.4, 'f1'], [17.4, 30, 3.0, 'f2'], [19.8, 52, 4.8, 'f3']].forEach((q, i) => { const a = q[1] * K.D; isl('fs0h' + i, X(q[0] * cosD(a), q[2] - 1, q[0] * sinD(a)), i === 2 ? 3.4 : 2.2, { gw: gw(q[3], [0, 9, 0], 1.2) }); pt('fh' + i, 'fs0h' + i, [0, 1.5, 0]); }); ['fh0', 'fh1', 'fh2'].forEach(k => hop(rt, k, 5.4, 1.3));
        foe(P, [0, 1.6, 11.6], 'mouse', { c: [0, 1.6, 0], w: 0.25 }); coinR(P, 12, 11.8, 2); const a = 190 * K.D; isl('fs0x', X(17 * cosD(a), -1, 17 * sinD(a)), 2.0); ent('crystal', 'fs0x', [0, 2, 0], { id: 'fcr' }); ent('heart', P, [-11, 2, -4], {});
        return { entry: { b: 'g6fs0p', l: [-6, 1.5, 6] }, rt, end: launch('fs0h2', [0, 1.6, 0], 'fL', 'f3') };
      }

      // ================== e：砂時計の 部屋（ひっくりかえすと、天井が 床） ==================
      function placeE() {
        const X = at([330, 0, 0]), c = X(0, 0, 0), rt = [], HG = K.pre + 'hg0', R = 7; b.zone({ s: 'box', c, h: [11, 24, 11], m: 'dir', dir: [0, -1, 0], gk: 'g6e', ms: [K.mid] }); body('es0f', 'y', X(0, -12, 0), { r: R + 0.6, hh: 1, rr: 0.3, surf: 'ruin', g: 0 }); body('es0c', 'y', X(0, 12, 0), { r: R + 0.6, hh: 1, rr: 0.3, surf: 'ruin', g: 0 });
        body('es0s', 'y', X(0, -15.6, 0), { r: R - 0.35, hh: 4.5, rr: 0.4, surf: 'sand', g: 1, gr: 30, mg: { k: 'hsand', e: HG, s: 1 } }); body('es0t', 'y', X(0, 15.6, 0), { r: R - 0.35, hh: 4.5, rr: 0.4, surf: 'sand', g: 1, gr: 30, mg: { k: 'hsand', e: HG, s: -1 } });
        const led = (n, x, y, z) => { body('es0' + n, 'y', X(x, y, z), { r: 1.7, hh: 0.3, rr: 0.2, surf: 'metal', g: 0 }); }, key = (n, x, y, z) => ent('gkey', null, X(x, y, z), { id: 'ek' + n, fl: 'e' + n });
        led('a', 5.0, -1.0, 0); ent('hgl', 'es0a', [0.9, 0.9, 0], { id: 'hg0', c, R, HH: 11, H: 9.1, T: 11, a0: 0, gk: 'g6e' }); led('b', -5.0, 1.0, 0); ent('hgl', 'es0b', [-0.9, -0.9, 0], { id: 'hg1', of: HG }); led('d', 0, -1.0, -5.0); led('q', 0, 1.0, 5.0);
        // かぎ：天井の 砂の 中・床の 砂の 中・まん中の 高い 所
        key(0, 3.4, 10.0, -3.6); key(1, -3.6, -10.0, 3.4); key(2, 0, 0.0, 5.0); ent('all', 'es0f', [0, 4, 0], { of: ['e0', 'e1', 'e2'], fl: 'ex' });
        pt('ea', 'es0a', [-0.2, 1.1, 0]); pt('eb', 'es0b', [0.2, -1.1, 0]); pt('eq', 'es0q', [0, -1.1, 0]); pt('ed', 'es0d', [0, 1.1, 0]); rt.push({ sandup: 'ea', hg: HG }, { flip: HG, hg: HG }, { to: K.pre + 'ek0' }, { sandup: 'eq', hg: HG }, { to: K.pre + 'ek2', tol: 1.4 }, { sandup: 'eb', hg: HG }, { flip: K.pre + 'hg1', hg: HG }, { to: K.pre + 'ek1' }, { sandup: 'ed', hg: HG }); ent('shard', 'es0d', [0, 1.9, 0], { id: 's', req: 'ex' });
        coinP([X(3, -9, 3), X(-3, -7, -3), X(3, -5, -3), X(-3, -3, 3), X(3, 9, 3), X(-3, 7, -3), X(3, 5, 3), X(-3, 3, -3)]); ent('crystal', null, X(0, 0.2, 0), { id: 'ecr' }); ent('heart', null, X(-3.8, -10, -3), {});
        return { entry: { b: 'g6es0f', l: [-3, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== s：歯車の ふち（たてに ならぶ 歯車を のりつぐ） ==================
      function placeS() {
        const rt = [], R = 6.6, W = [[0, 0], [14.7, 7.3], [30.8, 4.5], [45, 12.7], [61.4, 12.1], [76.2, 5.1]], w = [0.34, -0.34, 0.36, -0.36, 0.36, -0.34];
        W.forEach((c, i) => { const p = [c[0], c[1], 0]; body('ss0w' + i, 'y', p, { r: R, hh: 1.8, rr: 0.35, surf: 'metal', rot: [Math.PI / 2, 0, 0], gr: 9, side: [0, 0, 1], cv: 1, mg: { k: 'rim', w: w[i] } }); for (let k = 0; k < 4; k++) body('ss0t' + i + k, 'b', [p[0] + R, p[1], 0], { h: [0.62, 0.42, 1.8], rr: 0.12, surf: 'metal', g: 0, cv: 1, mg: { k: 'rtt', c: p, r: R + 0.3, a: k * Math.PI / 2 + i * 0.4 - 0.4, w: w[i] } }); });
        const orb = (n, i, a) => { a *= K.D; ent('orb', null, [W[i][0] + (R + 1.4) * cosD(a), W[i][1] + (R + 1.4) * sinD(a), 0], { id: 'or' + n, n2: n }); rt.push({ rim: K.pre + 'or' + n, i, a }); }, go = i => rt.push({ rimhop: i, c: [W[i][0], W[i][1]], from: [W[i - 1][0], W[i - 1][1]] });
        orb(0, 0, 200); orb(1, 0, 320); go(1); orb(2, 1, 140); go(2); orb(3, 2, 250); go(3); orb(4, 3, 150); go(4); orb(5, 4, 290); go(5); orb(6, 5, 320); rt.push({ rim: K.pre + 's', i: 5, a: 90 * K.D });
        [1, 3].forEach(i => { isl('ss0b' + i, [W[i][0], W[i][1] + R - 0.8, -4.3], 1.7, { hh: 0.6, g: 1 }); ent('cp', 'ss0b' + i, [0, 1.1, 0], { id: 'cp' + i, rad: 7 }); }); [60, 100, 250].forEach(a => ent('coin', null, [W[1][0] + (R + 1.2) * cosD(a * K.D), W[1][1] + (R + 1.2) * sinD(a * K.D), 0])); [40, 120, 300].forEach(a => ent('coin', null, [W[3][0] + (R + 1.2) * cosD(a * K.D), W[3][1] + (R + 1.2) * sinD(a * K.D), 0]));
        ent('shard', null, [W[5][0], W[5][1] + R + 1.4, 0], { id: 's', req: 'orbs' }); return { entry: { b: 'g6ss0w0', l: [0, 0, -(R + 1)] }, fw: [0, 0, -1], rt, last: K.pre + 's' };
      }

      // ================== g：めいれい人形（板で 道すじを くむ） ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = []; down(X(32, 6, 0), [58, 20, 24]); const prg = (n, x, map, s, c0, sol, rep) => { const id = 'gs0' + n, o = gridB(X, id, x, map, 2.4); b.B['g6' + id].h[2] = map.length * 1.2 + 5.4; ent('prg', id, [0, 1.6, map.length * 1.2 + 3.8], Object.assign({ id: 'pg' + n, s, c0, sl: [0, -1.9], rep: rep || 1, mo: [0, -(map.length * 1.2 + 3.8) - 2.6], fl: 'g' + n }, o)); rt.push({ prog: K.pre + 'pg' + n, sol, fl: 'g' + n, max: 6000 }); };
        prg('a', 0, ['..#..', '..G#.', '.....'], [0, 2, 0], [0, 0, 0, 0], [0, 0, 2, 0]); steps(X, rt, 'g', 'm', [10.8], 0, 0, 'ga'); pt('gb', 'gs0b', [-5.8, 1.5, 0]); hop(rt, 'gb', 5, 1.6); ent('cp', 'gs0b', [-6, 1.5, 3], { id: 'gcp' });
        prg('b', 22.2, ['....G', '..o..', '.o..o', '...o.', '..o..'], [0, 4, 0], [0, 0, 0, 0], [0, 2, 0, 1], 4); steps(X, rt, 'g', 'n', [32.6], 0, 0, 'gb'); pt('gc', 'gs0c', [-7, 1.5, 0]); hop(rt, 'gc', 5, 1.6); ent('cp', 'gs0c', [-7, 1.5, 3], { id: 'gcq' });
        prg('c', 45.2, ['.....#', '.o..oG', '...o..', '.o....', '...o#.'], [0, 4, 0], [0, 0, 0, 0, 0], [0, 0, 2, 0, 1], 3); steps(X, rt, 'g', 'o', [56.8], 0, 0, 'gc'); isl('gs0d', X(62.4, -1, 0), 3.6); pt('gd', 'gs0d', [-1.4, 1.5, 0]); hop(rt, 'gd', 5, 1.4); ent('lumi', 'gs0d', [0.6, 2.0, 0], { id: 'lu1', n2: 0 }); rt.push(K.pre + 'lu1');
        coinP([X(10.8, 1.8, 0), X(32.6, 1.8, 0), X(56.8, 1.8, 0), X(40, 1.6, 8), X(50, 1.6, 8), X(-6, 1.6, 6), X(6, 1.6, 6), X(17, 1.6, 7), X(27, 1.6, 7)]); ent('crystal', 'gs0b', [6.6, 2, 5.4], { id: 'gcr' });
        return { entry: { b: 'g6gs0a', l: [-5, 1.5, 3] }, rt, end: launch('gs0d', [0.6, 1.6, 2], 'gL') };
      }

      // ================== h：かぎの 山（おすと さがり、となりが あがる） ==================
      function placeH() {
        const X = at([160, 0, 0]), rt = [], U = 0.8; down(X(30, 6, 0), [54, 20, 20]); const lok = (n, x, st, goal, sol, wrap) => { const N = st.length, id = 'hs0' + n; body(id, 'b', X(x, -1, 0), { h: [N * 1.35 + 3, 1, 5.4], rr: 0.3, surf: 'ruin' }); ent('lok', id, [0, 1.6, -4.2], { id: 'lk' + n, st, goal, u: U, wrap: wrap || 0, fl: 'h' + n }); st.forEach((v, i) => { body(id + 'p' + i, 'y', X(x + (i - (N - 1) / 2) * 2.7, -0.9, 0.6), { r: 1.15, hh: 1.2, rr: 0.15, surf: 'metal', g: 0, mg: { k: 'pin', e: K.pre + 'lk' + n, n: i } }); pt('h' + n + i, id + 'p' + i, [0, 1.7, 0]); }); sol.forEach(i => rt.push({ pinp: 'h' + n + i })); rt.push({ flag: 'h' + n }); };
        lok('a', 0, [1, 2, 0], [0, 1, 0], [0, 1, 1, 2, 2]); steps(X, rt, 'h', 'q', [9.8], 0, 0, 'ha'); pt('hb', 'hs0b', [-7, 1.5, 3]); hop(rt, 'hb', 5, 1.6); ent('cp', 'hs0b', [-7, 1.5, -2], { id: 'hcp' }); lok('b', 21.6, [1, 1, 0, 1], [2, 1, 0, 1], [0, 0, 1, 1, 2, 2, 3, 3]); steps(X, rt, 'h', 'r', [32.8], 0, 0, 'hb'); pt('hc', 'hs0c', [-8.4, 1.5, 3]); hop(rt, 'hc', 5, 1.6); ent('cp', 'hs0c', [-8.4, 1.5, -2], { id: 'hcq' }); lok('c', 45.6, [2, 0, 0, 1, 0], [0, 1, 2, 1, 0], [0, 0, 1, 2, 2, 3, 3, 4, 4]); steps(X, rt, 'h', 's', [58.2], 0, 0, 'hc'); isl('hs0d', X(63.8, -1, 0), 3.6); pt('hd', 'hs0d', [-1.4, 1.5, 0]); hop(rt, 'hd', 5, 1.4); ent('lumi', 'hs0d', [0.6, 2.0, 0], { id: 'lu2', n2: 1 }); rt.push(K.pre + 'lu2');
        coinP([X(9.8, 1.8, 0), X(32.8, 1.8, 0), X(58.2, 1.8, 0), X(42, 1.6, 4), X(49, 1.6, 4), X(-3, 1.6, 4), X(3, 1.6, 4), X(18, 1.6, 4), X(25, 1.6, 4)]); return { entry: { b: 'g6hs0a', l: [-5.6, 1.5, 3] }, rt, end: launch('hs0d', [0.6, 1.6, 2], 'hL') };
      }

      // ================== i：おもりの つるべ（おもりを おとした 台が あがる） ==================
      function placeI() {
        const X = at([320, 0, 0]), rt = []; down(X(42, 14, -6), [66, 40, 28]); isl('is0a', X(0, -1, 0), 4.6); [[7.8, 0], [12.6, 0], [17.4, 0]].forEach((p, i) => { body('is0p' + i, 'y', X(p[0], 3.4, p[1]), { r: 1.9, hh: 0.35, rr: 0.2, surf: 'stage', g: 0, mg: { k: 'pan', e: K.pre + 'ba', n: i } }); pt('ip' + i, 'is0p' + i, [0, 0.85, 0]); }); void 0;
        ent('bal', null, X(12.6, 16, 0), { id: 'ba', n0: [4, 3, 3], u: 1.9, fl: 'iz' }); ent('brs', 'is0a', [-1.4, 1.6, -2.8], { id: 'br', bal: K.pre + 'ba' }); isl('is0b', X(23.6, 8.4, 0), 3.4); pt('ib', 'is0b', [-1.4, 1.5, 0]); isl('is0s', X(2.6, 1.6, 0), 1.8, { hh: 0.5 }); pt('is', 'is0s', [0, 1, 0]); hop(rt, 'is', 5, 1); hop(rt, 'ip0', 5.2, 1.1); hop(rt, 'ip1', 5.2, 1.1); hop(rt, 'ip2', 5.2, 1.1); rt.push({ pans: K.pre + 'ba', seq: [2, 2, 2], to: 'ib', max: 6000 }); ent('cp', 'is0b', [-0.2, 1.5, 0.6], { id: 'icp' });
        // ふたつめの つるべ：1まいずつ となりへ うつりながら
        [31.4, 36.2, 41.0, 45.8].forEach((x, i) => { body('is0r' + i, 'y', X(x, 10.4, 0), { r: 1.9, hh: 0.35, rr: 0.2, surf: 'stage', g: 0, mg: { k: 'pan', e: K.pre + 'bb', n: i } }); pt('ir' + i, 'is0r' + i, [0, 0.85, 0]); }); ent('bal', null, X(38.6, 23, 0), { id: 'bb', n0: [4, 2, 5, 3], u: 1.5, fl: 'iy' }); ent('brs', 'is0b', [-1.6, 1.6, -2.4], { id: 'bs', bal: K.pre + 'bb' }); isl('is0c', X(52.2, 14.6, 0), 3.4); pt('ic', 'is0c', [-1.4, 1.5, 0]); rt.push({ pans: K.pre + 'bb', seq: [0, 2, 3, 3, 3], to: 'ic', max: 6000 });
        // みっつめの つるべ：まがった ならび。はしの 台を うんと 上げる
        ent('cp', 'is0c', [-0.2, 1.5, 0.6], { id: 'icq' }); [[60, 0], [64.6, -1.4], [69, -3.6], [73, -6.4], [76.6, -9.8]].forEach((p, i) => { body('is0u' + i, 'y', X(p[0], 16.6, p[1]), { r: 1.9, hh: 0.35, rr: 0.2, surf: 'stage', g: 0, mg: { k: 'pan', e: K.pre + 'bc', n: i } }); pt('iu' + i, 'is0u' + i, [0, 0.85, 0]); }); ent('bal', null, X(68, 30, -5), { id: 'bc', n0: [5, 5, 0, 5, 3], u: 1.7, fl: 'iu' }); ent('brs', 'is0c', [-1.6, 1.6, -2.4], { id: 'bt', bal: K.pre + 'bc' }); isl('is0d', X(81.4, 20.8, -13.8), 3.4); pt('id', 'is0d', [-0.8, 1.5, 0.8]); rt.push({ pans: K.pre + 'bc', seq: [1, 1, 1, 1, 3, 4, 4, 4], to: 'id', max: 6000 }); ent('lumi', 'is0d', [0.8, 2.0, -0.6], { id: 'lu3', n2: 2 }); coinP([X(60, 19, 0), X(64.6, 21, -1.4), X(69, 23, -3.6), X(76.6, 23, -9.8), X(76.6, 25, -9.8)]); coinP([X(31.4, 14, 0), X(36.2, 14, 0), X(41, 14, 0), X(45.8, 16, 0), X(45.8, 18, 0)]); coinP([X(7.8, 8, 0), X(12.6, 8, 0), X(17.4, 8.6, 0), X(17.4, 10.4, 0)]); ent('heart', 'is0a', [1.4, 2, 3], {});
        return { entry: { b: 'g6is0a', l: [-2.4, 1.5, 1] }, fw: [1, 0, 0], rt, last: K.pre + 'lu3' };
      }

      // ================== p：ピストンの がけ（とびだす いきおいで のぼる） ==================
      function placeP() {
        const X = at([0, 0, 0]), rt = [], T0 = 3.6; down(X(34, 22, 0), [54, 44, 20]); const pst = (n, x, y, z, o, v) => { body('ps0k' + n, 'y', X(x, y - 1.2, z), { r: 1.75, hh: 1.2, rr: 0.2, surf: 'metal', g: 0, mg: { k: 'pst', T: T0, o, d: [0, 2.6, 0], v: v || 15 } }); pt('pk' + n, 'ps0k' + n, [0, 1.7, 0]); }, pj = (n, to, tol) => rt.push({ pistj: 'g6ps0k' + n, to, tol: tol || 1.3 });
        isl('ps0a', X(0, -1, 0), 4.4); pst(0, 7.4, 0, 0, 0); hop(rt, 'pk0', 5, 1.1); isl('ps0b', X(14.6, 4, 0), 3.8); pt('pb', 'ps0b', [-1.4, 1.5, 0]); pj(0, 'pb', 1.8); ent('cp', 'ps0b', [0, 1.5, 2.2], { id: 'pcp' });
        // 2つめ：ピストンから ピストンへ
        pst(1, 21.6, 5, 0, 0.0); hop(rt, 'pk1', 5, 1.1); pst(2, 27.6, 8.6, 0, 0.56); pj(1, 'pk2'); pst(3, 27.6, 12.2, 6.2, 0.12); pj(2, 'pk3'); pst(4, 33.6, 15.8, 6.2, 0.68); pj(3, 'pk4'); isl('ps0c', X(41, 20, 3), 4.6); pt('pc', 'ps0c', [-2.0, 1.5, 0.6]); pj(4, 'pc', 2.2); ent('cp', 'ps0c', [-1, 1.5, 3.0], { id: 'pcq' });
        // 3つめ：くだで つながった 2本。かた方を おすと、すこし あとに もう かた方が とびだす
        const lk = (n, a, c, s0) => { ent('plk', null, X(a[0], a[1] + 6, a[2]), { id: 'pl' + n, b: ['g6ps0l' + n + 0, 'g6ps0l' + n + 1], s0: 0, dl: s0 || 1.9 }); [a, c].forEach((q, i) => { body('ps0l' + n + i, 'y', X(q[0], q[1] - 1.2, q[2]), { r: 1.75, hh: 1.2, rr: 0.2, surf: 'metal', g: 0, mg: { k: 'psl', e: K.pre + 'pl' + n, s: i, up: i === 0 ? 1 : 0, d: [0, 1.5, 0], v: 16 } }); pt('pl' + n + i, 'ps0l' + n + i, [0, 1.7, 0]); }); };
        lk(0, [47.6, 20.6, 0], [47.6, 20.6, 5.4]); hop(rt, 'pl00', 5.2, 1.1); rt.push({ pushp: 'g6ps0l00' }); hop(rt, 'pl01', 5.2, 1.1); isl('ps0d', X(55, 24.6, 4), 4.0); pt('pd', 'ps0d', [-1.8, 1.5, 0]); rt.push({ pistl: 'g6ps0l01', to: 'pd', tol: 1.8 }); ent('cp', 'ps0d', [0, 1.5, 2.6], { id: 'pcr3' });
        lk(1, [55, 26.2, -2.6], [64, 26.2, -2.6], 3.0); hop(rt, 'pl10', 5.2, 1.1); rt.push({ pushp: 'g6ps0l10' }); isl('ps0m', X(59.6, 24.8, -2.6), 1.5); pt('pm', 'ps0m', [0, 1.5, 0]); hop(rt, 'pm', 5.2, 0.9); hop(rt, 'pl11', 5.2, 1.1); isl('ps0e', X(71.4, 30.4, -1), 4.2); pt('pe', 'ps0e', [-1.8, 1.5, 0]); rt.push({ pistl: 'g6ps0l11', to: 'pe', tol: 1.8 });
        coinP([X(7.4, 6, 0), X(10.6, 7, 0), X(21.6, 11, 0), X(27.6, 14.6, 0), X(27.6, 18.2, 6.2), X(33.6, 22, 6.2), X(47.6, 26, 5.4), X(64, 32, -2.6), X(67, 33, -2)]); isl('ps0x', X(14.6, 4, -9), 2); ent('crystal', 'ps0x', [0, 2, 0], { id: 'pcr' }); ent('heart', 'ps0c', [2, 2, -2], {}); foe('ps0c', [2.4, 1.6, 1], 'sentinel', { c: [0.6, 1.6, 1], w: 1.0, alt: 1.2 });
        return { entry: { b: 'g6ps0a', l: [-2.2, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ps0e', [1.8, 1.6, 0], 'pL') };
      }

      // ================== q：くみたて工場（ながれてくる 部品で ロボットを） ==================
      function placeQ() {
        const X = at([170, 0, 0]), rt = []; down(X(28, 7, 0), [50, 22, 22]); const shop = (n, x, need, prt, v, pnt) => { const id = 'qs0' + n; isl(id, X(x, -1, 0), 9.6); ent('frm', id, [0, 1.6, 0], { id: 'fr' + n, need, fl: 'q' + n }); prt.forEach((p, i) => ent('prt', null, X(x, 1.3, 0), { id: 'pt' + n + i, frm: K.pre + 'fr' + n, ty: p[0], col: p[1] || 0, hx: 5.4, hz: 4.4, v, o: i * 39.2 / prt.length })); if (pnt != null) ent('pnt', id, [5.4, 1.4, 0], { id: 'pn' + n, frm: K.pre + 'fr' + n, at: 10.8 + 4.4 }); rt.push({ build: K.pre + 'fr' + n, fl: 'q' + n, max: 8000 }); };
        shop('a', 0, [[0], [1], [2]], [[1], [0], [3], [2], [0], [1]], 2.2); steps(X, rt, 'q', 'm', [12.8], 0, 0, 'qa'); pt('qb', 'qs0b', [-8, 1.5, 0]); hop(rt, 'qb', 5, 1.5); ent('cp', 'qs0b', [-8.4, 1.5, 3], { id: 'qcp' });
        // 2つめ：いろも お手本どおりに
        shop('b', 25.6, [[0, 1], [1, 0], [2, 2]], [[0, 0], [1, 1], [2, 2], [0, 1], [1, 2], [2, 0], [1, 0], [0, 2]], 2.6); steps(X, rt, 'q', 'n', [38.4], 0, 0, 'qb'); pt('qc', 'qs0c', [-8, 1.5, 0]); hop(rt, 'qc', 5, 1.5); ent('cp', 'qs0c', [-8.4, 1.5, 3], { id: 'qcq' });
        // 3つめ：いろの きりを くぐるたびに 色が かわる
        shop('c', 51.2, [[0, 1], [1, 2], [2, 1], [3, 0]], [[0, 0], [1, 1], [2, 0], [3, 2]], 2.8, 1); coinP([X(12.8, 1.8, 0), X(38.4, 1.8, 0)]); coinR('qs0a', 6, 8.4, 2); coinR('qs0c', 6, 8.4, 2); isl('qs0x', X(25.6, -1, -12.8), 2); ent('crystal', 'qs0x', [0, 2, 0], { id: 'qcr' }); ent('heart', 'qs0c', [-6, 2, -6], {}); foe('qs0b', [0, 1.6, 7.4], 'warden', { c: [-1.8, 1.6, 7.4], w: -0.68, dash: { T: 3.2, d: 0.5 } });
        return { entry: { b: 'g6qs0a', l: [-7.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('qs0c', [8.2, 1.6, 0], 'qL', 'qc') };
      }

      // ================== r：大きな からくり（左右の 足ぶみ板で 歩かせる） ==================
      function placeR() {
        const X = at([500, 0, 0]), rt = [], G = q => q.map(v => [v[0] + 500, ...v.slice(1)]); down(X(34, 8, 0), [56, 26, 28]); isl('rs0a', X(0, 1, 0), 4.6); body('rs0w', 'y', X(9.2, 1.4, 0), { r: 3.6, hh: 0.5, rr: 0.3, surf: 'metal', mg: { k: 'wlk', e: K.pre + 'wk' } });
        const rk = [[24, 6.4, 2.2], [27, -7.6, 2.4], [38.6, 1.2, 2.2], [49.4, -9.6, 2.4], [50.6, 7.2, 2.2]]; rk.forEach((r, i) => body('rs0k' + i, 'y', X(r[0], 1.2, r[1]), { r: r[2], hh: 3.4, rr: 0.7, surf: 'stone', g: 0 })); ent('wlk', null, X(9.2, 1.9, 0), { id: 'wk', body: 'g6rs0w', at: X(9.2, 0, 0).filter((v, i) => i !== 1), a0: 0, top: 1.0, R: 3.4, rk: G(rk), box: [505, 566.6, -12, 12], goal: [X(63, 0, 0)[0], 0, 4.2], fl: 'rw' });
        pt('rw', 'rs0w', [-2, 1.0, 0]); hop(rt, 'rw', 5.4, 1.2); rt.push({ walk2: K.pre + 'wk', w: G([[17, -1], [27, 0.6], [33, -5.6], [42, -5.4], [47, -0.6], [56, 0], [63, 0]]), fl: 'rw', max: 7000 }); isl('rs0b', X(70.4, 1, 0), 4.6); pt('rb', 'rs0b', [-2.2, 1.5, 0]); hop(rt, 'rb', 6, 1.6);
        [[18, 0], [27.4, 0], [34, -5.6], [42, -5.4], [47.4, -0.6], [56, 0]].forEach(q => ent('coin', null, X(q[0], 3.6, q[1]))); isl('rs0x', X(38.6, 3.6, 7.6), 1.8, { hh: 0.6 }); ent('crystal', 'rs0x', [0, 1.8, 0], { id: 'rcr' }); ent('heart', 'rs0a', [0, 2, 3], {});
        return { entry: { b: 'g6rs0a', l: [-2.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('rs0b', [1.8, 1.6, 0], 'rL', 'rw') };
      }

      // ================== z：ガーディアン（床の 軸に 歯車を はめて、足を とめる） ==================
      function placeZ() {
        const c = [340, 0, 160], R = 12.5, P = 'zs0p', rt = []; body(P, 's', c, { r: R, surf: 'ruin' }); [[52, 0], [52, 180], [6, 45], [6, 135], [6, 225], [6, 315], [-46, 90], [-46, 270]].forEach((q, i) => ent('trp', P, ll(P, q[0], q[1], 0.1), { id: 'tp' + i })); [[28, 90], [28, 270], [-20, 0], [-20, 180]].forEach((q, i) => ent('gst', P, ll(P, q[0], q[1], 1.0), { id: 'gs' + i }));
        ent('boss', P, mul([0, 1, 0], R), { id: 'boss', rad: 1.7, hp: 3, spd: 0.5, peg: 1, geart: 1, cam: 1, gap: 0.42, layers: [1, 2, 2], rs: 9, stun: 6.5, look: 'guard' }); ent('heart', P, ll(P, -86, 0, 1), {}); ent('heart', P, ll(P, 36, 140, 1), {}); ent('heart', P, ll(P, -20, 260, 1), {}); coins(P, [[20, 20], [0, 160], [0, 250], [40, 230]]);
        rt.push({ boss: 1, max: 16000 }); b.ent('shard', 'g6' + P, r3(mul(nrm([0.2, 1, 0.1]), R + 1)), { m: [K.mid], id: 'g6m4s', req: 'boss' }); return { entry: { b: 'g6' + P, l: r3(mul(nrm([-0.6, -0.7, 0.4]), R + 0.5)) }, rt, last: 'g6m4s' };
      }

      const trip = K.trip;
      trip('g6m1', [placeA, placeB, placeD], { mech: ['geartrain', 'windup', 'tilt'], goal: 'machine', name: T('はぐるまの わたり', 'Gear Crossing'), desc: T('歯車を はめて つなぎ、ぜんまいを 走って まき、かたむく 台で 玉を ころがして、いせきを うごかそう', 'Fit gears into a train, run in circles to wind the springs, and tilt the tables to roll the balls home.'), par: 200 },
        { id: 'g6x1', after: 0, pl: 'g6as0y', pos: [[0, 1.6, 1.9], [-1.7, 1.9, -0.6]], o: [64, 0, 16], trig: 'button', dz: 80, sec: { k: 'room', mice: 0 }, pre: [{ to: 'az', tol: 1 }, { to: 'ay', j: 4, tol: 1.2, land: 1 }], name: T('とけいの なかの 小部屋', 'The Room inside the Clock'), desc: T('大歯車の 庭の 小島に、だれかの ボタンが おちている', 'Somebody dropped a button on an islet by the gear yard.'), hint: T('3つめの 歯車の 庭の そばの 小島、柱の うらの ボタン', 'Behind the pillar on the islet beside the third gear yard') });
      trip('g6m2', [placeS], { kind: 'comet', mech: ['gearrim'], goal: 'comet', name: T('ぜんまいの すいせい', 'Clockwork Comet'), desc: T('まわる 歯車の ふちを 走り、かみ合う 所で つぎの 歯車へ のりうつって、すいせいの かけらを あつめよう', 'Run round the rims of turning gears, step across where they mesh, and gather the comet orbs.'), par: 70 });
      trip('g6m3', [placeC, placeF, placeE], { mech: ['mouseherd', 'clockset', 'hourglass'], goal: 'school', name: T('遺跡の 石だたみ', 'Ruin Stepping Stones'), desc: T('ぜんまいねずみを 学校へ あんないし、大とけいの 時こくを あわせ、砂時計を ひっくりかえそう', 'Guide the wind-up mice to school, set the great clock, and turn the giant hourglass over.'), par: 200 });
      trip('g6hunt', [placeG, placeH, placeI], { kind: 'hunt', mech: ['program', 'keypins', 'counterweight'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('人形に めいれいを ならべ、かぎの 山を そろえ、おもりを おとして のぼり、3びきの ルミを みつけよう', 'Give a doll its orders, set the pins of a lock, and drop counterweights to climb to 3 hidden Lumi.'), par: 160 });
      trip('g6m4', [placeP, placeQ, placeR, placeZ], { kind: 'boss', shard: 'g6m4s', mech: ['piston', 'assembly', 'giantwalk', 'geartrap'], goal: 'boss', name: T('ボス ぜんまいガーディアン', 'Boss: Clockwork Guardian'), desc: T('ピストンの いきおいで のぼり、ロボットを くみたて、大きな からくりを 歩かせ、床の 軸に 歯車を はめて ガーディアンを ひっかけよう！ 3かい', 'Ride the pistons up, build robots, march a giant machine, then fit gears into the floor to catch the Guardian\'s feet! 3 hits.'), par: 240 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesGear = api;
})(typeof window !== 'undefined' ? window : globalThis);
