// ぐるぐる星わたり：g11 きらきら すいしょうの どうくつの 場所。window.GalaxyPlacesPrism
// ---------------------------------------------------------------------------------
// テーマは「水晶 ＝ 光・音・じしゃく・うつしみ」。設計は docs/galaxy-stage-plan.md。
//   m1 どうくつの さかさま：a ころがす 水晶 / b 音の 洞 / d のびる けっしょう
//   m2 きらめく ちょうちん：c 光を わける / h トロッコの 坑道 / s はんぶんの もよう
//   m3 ボス クリスタルゴーレム：i じしゃくの たて穴 / p なみを けす / z じしゃくの よろい
//   m4 すいせい：j メビウスの 帯
//   hunt：k かがみの 部屋 / f ふたつの かげ / u ステンドグラスの ゆか
//   x1（m1 から）：さいころの 星
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    // ひみつの コースの 場所：さいころの 星（めの じゅんに ドスン）
    WORLDS.sections.dice = c => {
      const { b, T: I, P, M, ent, rt, pts } = c, H = 5.2, fc = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, 0, -1], [-1, 0, 0], [0, -1, 0]]; b.box(I + 'q', P(0, 0, 0), [H, H, H], { rr: 0.9, surf: 'crystal', gr: 12, m: M }); ent('dce', I + 'q', [0, 0, 0], { id: I + 'dc', fc, wl: [[0, 1], [2, 5], [4, 3]], fl: 'dice' });
      // ふちの さく：まっすぐは いけない 所。とおまわりの 道を さがす
      [[[0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, -1, 0]], [[-1, 0, 0], [0, 0, -1]]].forEach(([u, v], i) => { const p = u.map((q, k) => (q + v[k]) * (H + 0.35)), w = [0, 1, 2].map(k => (u[k] || v[k] ? 0.42 : H - 0.6)); b.box(I + 'f' + i, P(...p), w, { rr: 0.2, surf: 'crystal', g: 0, m: M }); });
      ent('heart', I + 'q', [2.6, H + 1, -2.6], { id: I + 'h' }); [[0, 3.4], [2.4, -2.4], [-3.4, 0]].forEach((q, i) => ent('coin', I + 'q', [q[0], q[1], H + 1], { id: I + 'c' + i })); pts[I + 'pe'] = { b: I + 'q', l: [0, -H - 0.5, 2.4] }; rt.push({ dice: I + 'dc', fl: 'dice' });
      return { entry: { b: I + 'q', l: [0, H + 0.6, 2.8] }, endB: I + 'q', endL: [2.2, -H - 1.4, 0], endReq: 'dice' };
    };
    function build() {
      const b = Builder('g11', T('きらきら すいしょうの どうくつ', 'Crystal Cavern'), 'ice', { n1: [0.25, 0.1, 0.45], n2: [0.4, 0.9, 0.9], band: [0.5, 0.4, 0.7], sun: [-0.3, 0.5, -0.7], sunc: [0.7, 0.8, 1], stars: 1, dark: 1, aur: [0.6, 0.4, 1] });
      b.d.deco = [{ dir: [-0.5, 0.3, -0.8], r: 55, col: [0.55, 0.85, 1], ring: 1 }, { dir: [0.7, 0.2, -0.5], r: 20, col: [0.8, 0.6, 1] }, { dir: [0.0, 0.7, 0.6], r: 26, col: [0.5, 1, 0.85] }];
      const K = WORLDS.kit({ b, g: 'g11', dir, rev: 3, surf: 'crystal' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); };
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.6, z), Object.assign({ h: [hx, 0.6, hz], rr: 0.3, surf: 'stone' }, o || {}));
      // ときどき のびる 水晶の とげ。正しい 道と しかけの まわりには おかない
      const thorns = (l, look, y) => l.forEach((q, i) => ent('spike', q[0], [q[1], y || 1.05, q[2]], { look, pulse: { T: 3.2, d: 0.4, o: (i * 0.37) % 1 } }));

      let xo = null;
      // ================== a：ころがす 水晶（スピンで となりへ ぱたん。上の 色を あわせる） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], c = 3; down(X(42, 8, 0), [62, 26, 24]);
        const board = (n, x0, map, bl, sl) => { const W = map[0].length, H = map.length, z0 = -(H - 1) * c / 2, e = 'as0' + n; slab(e, X, x0 + (W - 1) * c / 2 - 1, 0, 0, W * c / 2 + 1.6, H * c / 2 + 0.6); map.forEach((r, z) => [...r].forEach((q, x) => { if (q === '#') body(e + 'r' + x + z, 'p', X(x0 + x * c, 0.8, z0 + z * c), { r: 1.15, hl: 0.8, surf: 'crystal', g: 0, cv: 1 }); })); ent('tmb', null, X(x0, 1, z0), { id: 'tm' + n, o: r3(X(x0, 0, z0)), c, map, bl, sl, rs: r3(X(x0 - 2.6, 0.5, z0 + 0.4)), fl: 'a' + n }); bl.forEach((_, k) => body(e + 'k' + k, 'b', X(x0, 1.5, z0), { h: [1.42, 1.42, 1.42], rr: 0.1, surf: 'crystal', g: 0, cv: 1, mg: { k: 'tmb', e: K.pre + 'tm' + n, n: k } })); rt.push({ tip: K.pre + 'tm' + n, fl: 'a' + n }); return x0 + W * c - c / 2 - 0.4; };
        const e1 = board('a', 0, ['.....', '.....', '.....', '.....'], [{ x: 1, z: 1, s: [1, 0, 2] }], [{ x: 3, z: 0, k: 0 }]); steps(X, rt, 'a', 'u', [e1 + 2.9, e1 + 7.5], 0, 0, 'aa');
        const x2 = e1 + 13.6; pt('ab', 'as0b', [-9.2, 1.1, 0]); const e2 = board('b', x2, ['..#...', '..#..#', '......', '......', '.....#'], [{ x: 1, z: 1, s: [1, 0, 2] }], [{ x: 5, z: 3, k: 0 }]); { const q = rt.pop(); hop(rt, 'ab', 5, 1.4); rt.push(q); } cp('as0b', [-9.2, 1.1, 2.4], 'acp'); steps(X, rt, 'a', 'v', [e2 + 2.9, e2 + 7.5], 0, 0, 'ab');
        const x3 = e2 + 13.6; pt('ac', 'as0c', [-9.2, 1.1, 0]); const e3 = board('c', x3, ['......', '#..#..', '......', '......', '......'], [{ x: 2, z: 1, s: [1, 2, 0] }, { x: 4, z: 1, s: [2, 0, 1] }], [{ x: 1, z: 4, k: 0 }, { x: 1, z: 3, k: 1 }]); { const q = rt.pop(); hop(rt, 'ac', 5, 1.4); rt.push(q); } cp('as0c', [-9.2, 1.1, 2.4], 'acq');
        steps(X, rt, 'a', 'w', [e3 + 2.9, e3 + 7.5], 0, 0, 'ac'); xo = X(e3 + 13.2, 0, 0); isl('as0e', X(e3 + 13.2, -1, 0), 4); pt('ae', 'as0e', [-1.6, 1.5, 0]); hop(rt, 'ae', 5, 1.2);
        coinP([X(e1 + 2.9, 1.8, 0), X(e1 + 7.5, 1.8, 0), X(e2 + 2.9, 1.8, 0), X(e2 + 7.5, 1.8, 0)]); isl('as0x', X(x2 + 7.5, -1, -12.6), 1.9); ent('crystal', 'as0x', [0, 2, 0], { id: 'acr' }); ent('heart', 'as0c', [8.4, 1.6, 6.4], {}); foe('as0b', [-8.8, 1.2, -5.6], 'shardling', { w: 0.4, c: [-8.4, 1.2, -5.2] });
        return { entry: { b: 'g11as0a', l: [-7.6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('as0e', [2.4, 1.6, 0], 'aL', 'ac') };
      }

      // ================== b：音の 洞（ドスンの こだまで、かくれた 足場を 見る） ==================
      function placeB() {
        const X = at([170, 0, 0]), rt = []; down(X(54, 8, 0), [74, 26, 26]);
        // ps [x, z, 半径]（ほんもの）, dk [x, z]（にせもの）, way ふむ じゅん
        const cave = (n, x, ps, dk, way, re) => { const e = 'bs0' + n; ps.forEach((q, i) => { isl(e + i, X(x + q[0], -1, q[1]), q[2] || 1.8, q[3] ? { nv: 1 } : { nv: 1, g: 0 }); pt('b' + n + i, e + i, [0, 1.5, 0]); }); const xs = ps.map(q => q[0]); ent('ech', null, X(x + (Math.min(...xs) + Math.max(...xs)) / 2, 1, 0), { id: 'eh' + n, o: r3(X(x + (Math.min(...xs) + Math.max(...xs)) / 2, 1, 0)), r: 30, bs: ps.map((_, i) => 'g11' + e + i), dk: (dk || []).map(q => r3(X(x + q[0], 0, q[1]))) }); rt.push({ call: 1 }); way.forEach((i, k) => { hop(rt, 'b' + n + i, 5, 0.9); if (k === re) rt.push({ call: 1 }); }); };
        isl('bs0s', X(0, -1, 0), 4.2); cave('a', 0, [[7.2, 0], [11.4, 3.4], [16, 1.6], [19.6, -2.4]], null, [0, 1, 2, 3], -1);
        isl('bs0t', X(26.6, -1, 0), 4.2); pt('bt', 'bs0t', [-0.6, 1.5, 0]); hop(rt, 'bt', 5, 1.4); cp('bs0t', [-1, 1.5, 2.4], 'bcp');
        // 2つめ：いきどまりの ある わかれ道
        cave('b', 26.6, [[7.2, -2.4], [7.4, 3.2], [12, 4.6], [16.6, 6, 1.8, 1], [12.2, -5], [17, -5.6], [18.4, -1], [22.8, 1.4], [21.4, 7.2], [22.6, -8.4], [27.4, 0]], null, [0, 4, 5, 6, 7, 10], 2);
        isl('bs0m', X(60.6, -1, 0), 4.2); pt('bm', 'bs0m', [-0.6, 1.5, 0]); hop(rt, 'bm', 5, 1.4); cp('bs0m', [-1, 1.5, 2.4], 'bcq');
        // 3つめ：目に 見える 足場は、ぜんぶ まぼろし
        cave('c', 60.6, [[7.2, 3], [11.4, 6], [16, 5], [18.6, 1], [16.6, -3.4], [20.6, -6.4], [25.2, -5], [28.6, -1.6], [11, -6.4], [23.2, 4.6]], [[7.2, -1.2], [11.6, 0.6], [14.6, -7], [21.4, 0.6], [25.4, 0.2], [28.4, 4.4]], [0, 1, 2, 3, 4, 5, 6, 7], 3);
        isl('bs0e', X(96, -1, 0), 4.2); pt('be', 'bs0e', [-0.6, 1.5, 0]); hop(rt, 'be', 5.4, 1.4);
        ent('crystal', 'bs0b3', [0, 2, 0], { id: 'bcr' }); ent('heart', 'bs0t', [0, 2, -3], {}); coinP([X(11.4, 1.8, 3.4), X(19.6, 1.8, -2.4), X(38.8, 1.8, -5), X(49.4, 1.8, 1.4), X(72, 1.8, 6), X(81.2, 1.8, -6.4)]); foe('bs0e', [0, 1.6, -2.8], 'prism', { w: 0, hop: { T: 2.6, h: 1.3 } });
        thorns([['bs0t', 2.6, 2.2], ['bs0m', 2.6, -2.4]], 'lensspike', 1.45);
        return { entry: { b: 'g11bs0s', l: [-2.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0e', [2.4, 1.6, 0], 'bL') };
      }

      // ================== d：のびる けっしょう（ドスンで のびて、ぶつかるまで 道に なる） ==================
      function placeD() {
        const X = at([360, 0, 0]), rt = [], c = 3.4, DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
        const field = (n, x0, map, sd) => { const W = map[0].length, H = map.length, z0 = -(H - 1) * c / 2, e = 'ds0' + n, C = (x, z) => (z < 0 || z >= H || x < 0 || x >= W ? ' ' : map[z][x]), P = (x, z, y) => X(x0 + x * c, y, z0 + z * c), cells = {}; slab(e + 'l', X, x0 - 1.3, 0, 0, c / 2 + 1.3, H * c / 2);
          let g = null; map.forEach((r, z) => [...r].forEach((q, x) => { if (q === '#' && x < W - 1) body(e + 'r' + x + z, 'p', P(x, z, -0.2), { r: 1.35, hl: 1.7, surf: 'stone', g: 0, cv: 1 }); if (q === 'i') body(e + 'i' + x + z, 'b', P(x, z, -0.6), { h: [1.6, 0.6, 1.6], rr: 0.3, surf: 'stone', g: 0 }); if (q === 'G') g = [x, z]; }));
          sd.forEach(s => { let x = s.x + DX[s.d], z = s.z + DZ[s.d]; while (C(x, z) === '.') { cells[x + '_' + z] = [x, z]; x += DX[s.d]; z += DZ[s.d]; } }); const id = 'gw' + n, gp = P(g[0], g[1], 0); ent('grw', null, P(0, 0, 1), { id, o: r3(P(0, 0, 0)), c, map, sd, goal: r3([gp[0] + 1.4, 0.5, gp[2]]), gr: 3, fl: 'd' + n }); Object.values(cells).forEach(q => body(e + 'c' + q[0] + '_' + q[1], 'b', P(q[0], q[1], -0.3), { h: [1.7, 0.3, 1.45], rr: 0.1, surf: 'crystal', g: 0, nv: 1, mg: { k: 'grw', e: K.pre + id, x: q[0], z: q[1] } }));
          isl(e + 'g', [gp[0] + 1.7, -1, gp[2]], 3.3); pt('d' + n + 'g', e + 'g', [0.4, 1.5, 0]); rt.push({ grow: K.pre + id, fl: 'd' + n, pt: 'd' + n + 'g' }); return [gp[0] + 1.7 - 360, gp[2]]; };
        const S0 = (o, l) => ({ x: o[0], z: o[1], d: o[2] == null ? l : o[2] }), sd = l => l.map(q => S0(q));
        const g1 = field('a', 3, ['L.....###', 'L..i..i.#', 'L..#....G'], sd([[6, 1, 1], [3, 1, 0], [0, 0, 0], [0, 2, 0]])); isl('ds0p', X(g1[0] + 6.6, -1, g1[1] / 2), 2.2); pt('dp', 'ds0p', [0, 1.5, 0]); hop(rt, 'dp', 5, 1.0);
        const x2 = g1[0] + 14.6; pt('db', 'ds0bl', [-1, 1.1, 0]); const k2 = rt.length, g2 = field('b', x2, ['L#.i#.#..#', 'L.#......#', 'L..i...i.#', 'L........#', 'L....i...G'], sd([[5, 4, 2], [7, 2, 1], [3, 0, 2], [3, 2, 0], [0, 1, 0], [0, 3, 0]])); { const q = rt.splice(k2); hop(rt, 'db', 5, 1.4); rt.push(...q); } cp('ds0bl', [-1.4, 1.1, 1.4], 'dcp'); isl('ds0q', X(g2[0] + 6.6, -1, g2[1] / 2), 2.2); pt('dq', 'ds0q', [0, 1.5, 0]); hop(rt, 'dq', 5, 1.0);
        const x3 = g2[0] + 14.6; pt('dc', 'ds0cl', [-1, 1.1, 0]); const k3 = rt.length, g3 = field('c', x3, ['L.......i.#', 'L#....#i..G', 'L.........#', 'L#...##i..#', 'L.#......i#'], sd([[7, 1, 3], [9, 4, 3], [8, 0, 2], [7, 3, 1], [0, 1, 0], [0, 2, 0], [0, 3, 0], [0, 4, 0]])); { const q = rt.splice(k3); hop(rt, 'dc', 5, 1.4); rt.push(...q); } cp('ds0cl', [-1.4, 1.1, 1.4], 'dcq');
        ent('shard', 'ds0cg', [1.6, 2.2, 0], { id: 's', req: 'dc' }); down(X((g3[0]) / 2, 8, 0), [g3[0] / 2 + 14, 26, 24]); isl('ds0x', X(x2 + 4 * c, -1, -13.4), 1.9); ent('crystal', 'ds0x', [0, 2, 0], { id: 'dcr' }); ent('heart', 'ds0ag', [0, 2, 2.2], {}); coinP([X(3 + 5 * c, 1.8, c), X(x2 + 7 * c, 1.8, 0), X(x3 + 8 * c, 1.8, c)]);
        thorns([['ds0al', -2, -4.4], ['ds0bl', -2, -7], ['ds0cl', -2, -7]], 'lensspike');
        return { entry: { b: 'g11ds0al', l: [-1.4, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== c：光を わける（わける 水晶を 台に はめて、ちょうちんを ぜんぶ） ==================
      function placeC() {
        const X = at([0, 0, 0]), rt = [], c = 3; down(X(46, 8, 0), [66, 26, 24]);
        const hall = (n, x0, map, sz, so, p0, ln) => { const W = map[0].length, H = map.length, z0 = -(H - 1) * c / 2, e = 'cs0' + n; slab(e, X, x0 + (W - 1) * c / 2, 0, 0, W * c / 2 + 1.4, H * c / 2 + 1); const P = (x, z, y) => X(x0 + x * c, y, z0 + z * c); map.forEach((r, z) => [...r].forEach((q, x) => { if (q === '#') body(e + 'r' + x + z, 'p', P(x, z, 0.9), { r: 1.05, hl: 0.9, surf: 'stone', g: 0, cv: 1 }); })); so.forEach((q, i) => body(e + 'p' + i, 'y', P(q[0], q[1], 0.25), { r: 0.75, hh: 0.3, rr: 0.1, surf: 'stone', g: 0 })); ent('spz', null, X(x0, 1, z0), { id: 'sp' + n, o: r3(X(x0, 0, z0)), c, map, src: [{ x: 0, z: sz, d: 0 }], so, p0, ln, fl: 'c' + n }); rt.push({ prisms: K.pre + 'sp' + n, fl: 'c' + n }); return x0 + W * c - c + 2.4; };
        // 1つめ：左右に わける 水晶が 2つ
        const e1 = hall('a', 0, ['.......', '.......', '.......', '.#...#.', '.......'], 2, [[1, 1], [3, 4], [6, 0], [3, 2], [4, 3]], [0, 0, 'T', 0, 'T'], [[2, 4], [3, 1], [5, 4]]); steps(X, rt, 'c', 'u', [e1 + 4.2, e1 + 8.8], 0, 0, 'ca');
        // 2つめ：まっすぐも とおす 水晶が まざる
        const x2 = e1 + 15.6; pt('cb', 'cs0b', [-10.8, 1.1, 0]); const e2 = hall('b', x2, ['.....#..', '..#.....', '.......#', '........', '........', '........'], 4, [[3, 1], [4, 5], [4, 4], [4, 2], [6, 3], [5, 5]], ['T', 0, 0, 0, 'X', 'T'], [[2, 5], [6, 2], [4, 0], [3, 2]]); { const q = rt.pop(); hop(rt, 'cb', 5, 1.4); rt.push(q); } cp('cs0b', [-10.8, 1.1, 2.4], 'ccp'); steps(X, rt, 'c', 'v', [e2 + 4.2, e2 + 8.8], 0, 0, 'cb');
        const x3 = e2 + 15.6; pt('cc', 'cs0c', [-12.2, 1.1, 0]); hall('c', x3, ['......#..', '.........', '.........', '.....#...', '.....#...', '.........', '.......#.'], 0, [[1, 4], [3, 0], [3, 1], [5, 0], [7, 4], [4, 2], [3, 5]], ['T', 0, 0, 'X', 'X', 'T', 0], [[1, 1], [4, 1], [5, 5], [5, 2], [1, 5]]); { const q = rt.pop(); hop(rt, 'cc', 5, 1.4); rt.push(q); } cp('cs0c', [-12.2, 1.1, 2.4], 'ccq');
        pt('ce', 'cs0c', [12.4, 1.1, 4]); rt.push({ to: 'ce', tol: 1.2 }); isl('cs0x', X(x2 + 10, -1, -14.4), 1.9); ent('crystal', 'cs0x', [0, 2, 0], { id: 'ccr' }); ent('heart', 'cs0b', [11, 1.6, 7], {}); coinP([X(e1 + 4.2, 1.8, 0), X(e1 + 8.8, 1.8, 0), X(e2 + 4.2, 1.8, 0), X(e2 + 8.8, 1.8, 0)]); foe('cs0b', [9, 1.2, -7.4], 'prism', { w: 0, hop: { T: 2.6, h: 1.3 } });
        thorns([['cs0b', -11, -7.6], ['cs0c', -12.4, -8.6], ['cs0a', 8.9, 6.7], ['cs0b', 6, -2.5], ['cs0c', 8.7, -6.8]], 'lensspike');
        return { entry: { b: 'g11cs0a', l: [-9, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('cs0c', [13, 1.2, 7], 'cL', 'cc') };
      }

      // ================== h：トロッコの 坑道（くぐる・はねる・こわす・よる） ==================
      function placeH() {
        const O = [260, 0, 0], X = at(O), rt = []; let px = 0, pz = 0, py = 0, an = 0; const path = []; const put = () => path.push(r3(X(px, py + 0.5, pz)));
        // 線路：[ながさ, まがる かくど, のぼり]
        const lay = q => { path.length = 0; put(); q.forEach(([l, a, u]) => { const n = Math.max(1, Math.round(l / 2)); for (let i = 0; i < n; i++) { const f = 1; an += (a || 0) * PI / 180 / n * f; px += cosD(an) * l / n; pz += sinD(an) * l / n; py += (u || 0) / n; put(); } }); return path.slice(); };
        const line = (n, q, v, ev) => { const p = lay(q), id = 'ct' + n; body('hs0' + n + 'c', 'b', add(p[0], [0, -0.25, 0]), { h: [1.55, 0.25, 1.35], rr: 0.1, surf: 'metal', cv: 1, mg: { k: 'crt', e: K.pre + id } }); ent('crt', null, add(p[0], [0, 0.5, 0]), { id, body: 'g11hs0' + n + 'c', path: p, v, ev: ev.map(e => (e[1] === 'side' ? { s: e[0], k: 'side', a: e[2] } : { s: e[0], k: e[1] })), fl: 'h' + n }); rt.push({ cart: K.pre + id, fl: 'h' + n }); }, stop = (n, r) => { const u = [cosD(an), sinD(an)]; px += u[0] * (r + 1.9); pz += u[1] * (r + 1.9); isl('hs0' + n, X(px, py - 1, pz), r); pt('h' + n, 'hs0' + n, [0, 1.5, 0]); }, go = r => { px += cosD(an) * (r + 1.9); pz += sinD(an) * (r + 1.9); };
        isl('hs0s', X(0, -1, 0), 3.6); go(3.6); line('a', [[30, 0, 0], [12, 40, 0], [16, 0, 0], [12, -40, 0], [14, 0, 0]], 6.6, [[16, 'beam'], [28, 'stone'], [41, 'wall'], [54, 'side', 1], [66, 'side', -1], [77, 'stone']]); stop('m', 3.6); hop(rt, 'hm', 4.4, 1.3); cp('hs0m', [-0.4, 1.5, 1.8], 'hcp');
        go(3.6); line('b', [[20, 0, 2], [16, -60, 0], [16, 0, 3], [18, 90, 0], [18, 0, -2], [16, -60, 0], [16, 0, -3]], 7.4, [[14, 'stone'], [24, 'beam'], [34, 'side', -1], [43, 'wall'], [52, 'side', 1], [62, 'stone'], [69, 'stone'], [79, 'beam'], [89, 'wall'], [99, 'side', -1], [109, 'stone']]); stop('n', 3.6); hop(rt, 'hn', 4.4, 1.3); cp('hs0n', [-0.4, 1.5, 1.8], 'hcq');
        go(3.6); line('c', [[18, 0, 0], [20, 120, -2], [14, 0, -2], [20, -120, 0], [22, 0, 4], [18, -60, 0], [18, 60, 0], [14, 0, 0]], 8.2, [[13, 'side', 1], [23, 'beam'], [32, 'stone'], [40, 'wall'], [48, 'side', -1], [56, 'beam'], [65, 'stone'], [71, 'stone'], [81, 'wall'], [90, 'side', 1], [98, 'side', -1], [107, 'beam'], [116, 'wall'], [125, 'stone'], [135, 'side', 1]]); stop('e', 4.2); hop(rt, 'he', 4.4, 1.4);
        down(X(px / 2, 6, pz / 2), [px / 2 + 30, 26, Math.abs(pz) / 2 + 46]); ent('heart', 'hs0n', [0, 2, -2.4], {}); { const e = b.d.ents.find(q => q.id === K.pre + 'ctb'), w = e.path[8]; isl('hs0x', [w[0] + 2, w[1] - 1.5, w[2] + 6.2], 1.9); ent('crystal', 'hs0x', [0, 2, 0], { id: 'hcr' }); }
        for (const n of ['a', 'b', 'c']) { const e = b.d.ents.find(q => q.id === K.pre + 'ct' + n); [5, 11, 18, 25, 33, 44].forEach(k => { const p = e.path[k]; if (p) ent('coin', null, add(p, [0, 1.3, 0]), {}); }); }
        return { entry: { b: 'g11hs0s', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('hs0e', [0, 1.6, 2.6], 'hL', 'hc') };
      }

      // ================== s：はんぶんの もよう（むこうがわと おなじに ともす） ==================
      function placeS() {
        const X = at([0, 0, 260]), rt = [], c = 2.8; down(X(40, 8, 0), [60, 26, 24]);
        const quilt = (n, x0, md, map) => { const W = map[0].length, H = map.length, z0 = -(H - 1) * c / 2, e = 'ss0' + n; slab(e, X, x0 + (W - 1) * c / 2, 0, 0, W * c / 2 + 1.6, H * c / 2 + 1); ent('sym', null, X(x0, 1, z0), { id: 'sy' + n, o: r3(X(x0, 0, z0)), c, map, md, fl: 's' + n }); rt.push({ mirror: K.pre + 'sy' + n, fl: 's' + n }); return x0 + (W - 1) * c + c / 2 + 1.6; };
        // 1つめ：かがみのように
        const e1 = quilt('a', 0, 0, ['aA..', 'AA..', 'aa..', 'Aa..']); steps(X, rt, 's', 'u', [e1 + 2.6, e1 + 7.2], 0, 0, 'sa');
        // 2つめ：まん中を 中心に、くるりと はんたいがわへ
        const x2 = e1 + 13.6; pt('sb', 'ss0b', [-8, 1.1, 0]); const e2 = quilt('b', x2, 1, ['AAa...', 'aAa...', 'Aaa...', 'aaA...', 'aAa...']); { const q = rt.pop(); hop(rt, 'sb', 5, 1.4); rt.push(q); } cp('ss0b', [-8, 1.1, 2.4], 'scp'); steps(X, rt, 's', 'v', [e2 + 2.6, e2 + 7.2], 0, 0, 'sb');
        // 3つめ：たてにも よこにも おりかえす、雪の 花
        const x3 = e2 + 13.6; pt('sc', 'ss0c', [-10.6, 1.1, 0]); quilt('c', x3, 2, ['Aaa.....', 'aAA.....', 'aaA.....', '........', '........', '........'].map((r, i) => (i < 3 ? r[0] + r[1] + r[2] + 'a' + '....' : r))); { const q = rt.pop(); hop(rt, 'sc', 5, 1.4); rt.push(q); } cp('ss0c', [-10.6, 1.1, 2.4], 'scq');
        ent('shard', 'ss0c', [0, 2.2, 0], { id: 's', req: 'sc' }); isl('ss0x', X(x2 + 7, -1, -12), 1.9); ent('crystal', 'ss0x', [0, 2, 0], { id: 'scr' }); ent('heart', 'ss0b', [8, 1.6, 6.6], {}); coinP([X(e1 + 2.6, 1.8, 0), X(e1 + 7.2, 1.8, 0), X(e2 + 2.6, 1.8, 0), X(e2 + 7.2, 1.8, 0)]); foe('ss0c', [11.6, 1.2, 0], 'prism', { w: 0, hop: { T: 2.6, h: 1.3 } });
        thorns([['ss0a', -6.6, -5.4], ['ss0b', -8, -6.6], ['ss0c', -10.8, -8]], 'lensspike');
        return { entry: { b: 'g11ss0a', l: [-5.4, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== i：じしゃくの たて穴（スピンで 色が かわる。おなじ 色は はじき、ちがう 色は くっつく） ==================
      function placeI() {
        const X = at([0, 0, 0]), rt = []; const R = 0, B = 1; let zn = 0;
        const zone = (x, y, hx, hy, hz, ch) => ent('mgz', null, X(x, y, 0), { id: 'mz' + zn++, o: r3(X(x, y, 0)), b: [hx, hy, hz], ch }), pad = (n, x, y, z, col, H) => { body('is0f' + n, 'y', X(x, y - 0.4, z), { r: 1.7, hh: 0.4, rr: 0.2, surf: 'metal' }); ent('mgp', null, X(x, y + 0.2, z), { id: 'mf' + n, o: r3(X(x, y + 0.02, z)), col, H }); return K.pre + 'mf' + n; }, mag = (n, x, y, z, col, r, mv) => { body('is0m' + n, 'b', X(x, y + 0.9, z), Object.assign({ h: [1.1, 0.7, 1.1], rr: 0.15, surf: 'metal', g: 0 }, mv ? { mv } : {})); ent('mgc', 'is0m' + n, [0, -0.9, 0], { id: 'mc' + n, col, r: r || 5.4 }); return K.pre + 'mc' + n; };
        down(X(130, 26, 0), [160, 62, 26]); zone(130, 26, 156, 60, 24, R);
        // 1つめ：おなじ 色の ゆかで うきあがって、高い 島へ
        isl('is0a', X(0, -1, 0), 4.4); const p1 = pad('a', 8, 0, 0, R, 6.4); isl('is0b', X(16, 3.2, 0), 3.8); pt('ib', 'is0b', [-0.6, 1.5, 0]); rt.push({ lift: p1, col: R, to: 'ib' });
        const p2 = pad('b', 23.4, 4.2, 0, B, 6.4); isl('is0c', X(31.4, 7.4, 0), 4); pt('ic', 'is0c', [-0.6, 1.5, 0]); rt.push({ lift: p2, col: B, to: 'ic' }); cp('is0c', [-0.4, 1.5, 0.8], 'icp');
        // 2つめ：天じょうの 石から 石へ。スピンで はなれて、つぎの 色に くっつく
        const m1 = mag('a', 38.6, 13.2, 0, R), m2 = mag('b', 45.8, 13.2, 2.4, B), m3 = mag('c', 53, 13.2, -1.4, R), m4 = mag('d', 60.2, 13.2, 1, B); isl('is0d', X(68.4, 7.4, 0), 4); pt('id', 'is0d', [-0.6, 1.5, 0]); rt.push({ hang: m1 }, { hang: m2 }, { hang: m3 }, { hang: m4 }, { let: 1, to: 'id' }); cp('is0d', [-0.8, 1.5, 0.8], 'icq');
        // 3つめ：ゆかと 天じょうを くみあわせる
        const p3 = pad('c', 76, 8.4, 0, R, 5.6), m5 = mag('e', 83, 16.6, 0, B, 6.2), p4 = pad('d', 89.8, 9, 0, R, 6.4), m6 = mag('f', 97, 18, 1.6, B, 6.2), m7 = mag('g', 104, 18, -1.4, R); isl('is0e', X(112.4, 12.6, 0), 4); pt('ie', 'is0e', [-0.6, 1.5, 0]); rt.push({ lift: p3, col: R, on: m5 }, { let: 1, lift: p4, col: R, on: m6 }, { hang: m7 }, { let: 1, to: 'ie' }); cp('is0e', [-0.8, 1.5, 0.8], 'ics');
        // 4つめ：とびながら 色を かえる、ながい つりさがり
        const q = [[119.6, 18, 2.6, R], [126.4, 19.2, 5.4, B], [133.4, 20.4, 3, R], [139.4, 21.6, -1.6, B], [145.4, 21.6, -6, R], [152.4, 20.6, -4, B]].map((a, i) => mag('h' + i, a[0], a[1], a[2], a[3])); isl('is0g', X(160.6, 14.6, 0), 4.4); pt('ig', 'is0g', [-0.6, 1.5, 0]); q.forEach(m => rt.push({ hang: m })); rt.push({ let: 1, to: 'ig' });
        cp('is0g', [-1.4, 1.5, 0.8], 'ict');
        // 5つめ：うごく 石に ぶらさがって、はこんで もらう
        const r1 = mag('ra', 167.6, 18.6, 0, B, 5.6, [{ t: 'lin', d: [22, 0, 0], T: 9 }]), r2 = mag('rb', 197, 19.6, 0, R, 5.6, [{ t: 'lin', d: [14, 0, 0], T: 9, ph: 0.5 }]); isl('is0h', X(219.4, 13, 0), 4); pt('ih', 'is0h', [-0.6, 1.5, 0]); rt.push({ hang: r1, far: 8.4 }, { hang: r2, far: 8.4 }, { let: 1, to: 'ih', far: 8.6 }); cp('is0h', [-1, 1.5, 0.8], 'icu');
        // 6つめ：たて穴。赤と 青を こうごに、ジグザグに のぼる
        const v = [[225.6, 18.2, 2, B], [230.4, 20.4, -2.6, R], [229, 23, 3.4, B], [224, 25.4, -0.6, R], [228.4, 28, -4.4, B], [232.6, 30.4, 0.6, R], [237.4, 32.6, 4, B]].map((a, i) => mag('v' + i, a[0], a[1], a[2], a[3])); isl('is0w', X(246, 28.4, 2), 4.4); pt('iw', 'is0w', [-0.6, 1.5, 0]); v.forEach(m => rt.push({ hang: m })); rt.push({ let: 1, to: 'iw' }); cp('is0w', [-0.4, 1.5, 0.8], 'icv');
        // 7つめ：らせんの うき石。1つごとに 色を かえて、だんだん 上へ
        const c7 = [262, 0, 2], sp7 = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a7 = PI - i * 0.82; return pad('s' + i, c7[0] + cosD(a7) * 8.4, 29.4 + i * 1.5, c7[2] + sinD(a7) * 8.4, i % 2 ? R : B, 4); }); sp7.forEach((q, i) => { pt('is' + i, 'is0fs' + i, [0, 0.9, 0]); if (i) rt.push({ lift: sp7[i - 1], col: (i - 1) % 2 ? R : B, to: 'is' + i }); }); isl('is0y', X(262, 40.6, 2), 4); pt('iy', 'is0y', [0, 1.5, 0]); rt.push({ lift: sp7[7], col: R, to: 'iy' });
        coinP([X(8, 5, 0), X(23.4, 8, 0), X(42.2, 12.6, 1.2), X(49.4, 12.6, 0.6), X(56.6, 12.6, 0), X(76, 13.2, 0), X(90.6, 15.6, 0), X(101.6, 20, 0.2), X(123.6, 21.2, 4), X(137, 23.6, 0.8), X(143, 24.6, -3.8)]); isl('is0x', X(31.4, 7.4, -12.4), 1.9); ent('crystal', 'is0x', [0, 2, 0], { id: 'icr' }); ent('heart', 'is0d', [0, 2, -2.6], {}); ent('heart', 'is0e', [0, 2, -2.6], {});
        return { entry: { b: 'g11is0a', l: [-2.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('is0y', [2.6, 1.6, 0], 'iL') };
      }

      // ================== p：なみを けす（なみを ずらして、山と 谷を あわせる） ==================
      function placeP() {
        const X = at([0, 0, 200]), rt = [], c = 2.5; down(X(108, 12, 0), [132, 36, 24]);
        const sea = (n, x0, len, w, tap, tg, yy) => { const y0 = yy || 0, e = 'ps0' + n; slab(e, X, x0 - 7, y0, 0, 5, 5); const o = X(x0, y0, 0), id = 'wv' + n; ent('wav', null, X(x0, y0 + 1, 0), { id, o: r3(o), nn: len, c, w, tap, tg, at: tap.map((_, i) => r3(X(x0 - 5.4, y0 + 0.5, (i - (tap.length - 1) / 2) * 3.6))), st: r3(X(x0 - 8, y0 + 0.6, 0)), fl: 'p' + n }); for (let i = 0; i < len; i++) body(e + 'c' + i, 'b', X(x0 - 2 + c / 2 + i * c, y0 - 3, 0), { h: [c / 2 - 0.03, 3, 2.2], rr: 0.08, surf: 'crystal', cv: 1, mg: { k: 'wav', e: K.pre + id, n: i } }); const xe = x0 - 2 + len * c + 3.9; isl(e + 'g', X(xe, y0 + (tg ? tg[len - 1] * 1.5 : 0) - 1, 0), 3.8, tg ? {} : { gw: gw('p' + n, [0, 9, 0], 1.2) }); pt('p' + n + 'g', e + 'g', [0.4, 1.5, 0]); rt.push({ tune: K.pre + id, fl: 'p' + n }, tg ? { stairs: 'p' + n + 'g', e: K.pre + id } : { to: 'p' + n + 'g', tol: 1.3, max: 1800 }); return xe; };
        const neg = (...q) => { const L = q.reduce((a, r) => { const g = (x, y) => (y ? g(y, x % y) : x); return a * r.length / g(a, r.length); }, 1); return Array.from({ length: L }, (_, i) => -q.reduce((s, r) => s + r[i % r.length], 0)); };
        const A = [1, 0, -1, 0], C = [1, 1, -2], D = [1, -1];
        const x1 = sea('a', 0, 8, [{ q: neg(A), a: 0 }, { q: A, a: 2 }], [[1]]), x2 = x1 + 17.4; pt('pb', 'ps0b', [-2, 1.1, 0]); const k = rt.length, x3 = sea('b', x2, 10, [{ q: neg(A, C), a: 0 }, { q: A, a: 1 }, { q: C, a: 1 }], [[1], [2]]) + 17.4; { const q = rt.splice(k); hop(rt, 'pb', 5, 1.4); rt.push(...q); } cp('ps0b', [-3, 1.1, 2.4], 'pcp');
        // 3つめ：1つの おんさが 2つの なみを うごかす
        pt('pc', 'ps0c', [-2, 1.1, 0]); const k3 = rt.length, x4 = sea('c', x3, 12, [{ q: neg(A, C, D), a: 0 }, { q: A, a: 0 }, { q: C, a: 1 }, { q: D, a: 1 }], [[1, 3], [2, 1], [2]]) + 17.4; { const q = rt.splice(k3); hop(rt, 'pc', 5, 1.4); rt.push(...q); } cp('ps0c', [-3, 1.1, 2.4], 'pcq');
        // 4つめ：たいらでは なく、のぼって いける かいだんに
        const tg = [0, 1, 1, 2, 2, 3, 3, 4, 4], up = neg(A, C, D); pt('pd', 'ps0d', [-2, 1.1, 0]); const k4 = rt.length; sea('d', x4, 9, [{ q: tg.map((v, i) => v + up[i % up.length]), a: 0 }, { q: A, a: 0 }, { q: C, a: 1 }, { q: D, a: 1 }], [[1, 2], [2, 3], [1]], tg); { const q = rt.splice(k4); hop(rt, 'pd', 5, 1.4); rt.push(...q); } cp('ps0d', [-3, 1.1, 2.4], 'pcs');
        // 5つめ：まん中の 高い 石がきを こえる 山の かたちに
        const x5 = x4 - 2 + 9 * c + 3.9 + 17.4, t5 = [1, 2, 2, 3, 3, 4, 3, 2, 1, 0]; pt('pe', 'ps0e', [-2, 1.1, 0]); const k5 = rt.length; sea('e', x5, 10, [{ q: t5.map((v, i) => v + up[i % up.length]), a: 0 }, { q: A, a: 1 }, { q: C, a: 2 }, { q: D, a: 1 }], [[1, 2, 3], [2], [3, 1]], t5, 6); { const q = rt.splice(k5); hop(rt, 'pe', 5, 1.4); rt.push(...q); } cp('ps0e', [-3, 1.1, 2.4], 'pct'); body('ps0ew', 'b', X(x5 - 2 + c * 5.5, 6, 0), { h: [0.5, 5.2, 3.4], rr: 0.2, surf: 'stone', g: 0, cv: 1 });
        isl('ps0x', X(x2 - 7, -1, -9.6), 1.9); ent('crystal', 'ps0x', [0, 2, 0], { id: 'pcr' }); ent('heart', 'ps0c', [-3.6, 1.6, -3.4], {}); coinP([X(4, 3.35, 0), X(9, 3.35, 0), X(14, 3.35, 0)]); thorns([['ps0a', -4, -3.8], ['ps0b', -4, -3.8]], 'lensspike');
        return { entry: { b: 'g11ps0a', l: [-3, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ps0eg', [2.4, 1.6, 0], 'pL', 'pe') };
      }

      // ================== z：クリスタルゴーレム（ちがう 色で 近づいて、よろいを はがす） ==================
      function placeZ() {
        const P = 'zs0p', c = [420, 0, 0], R = 12, rt = []; body(P, 's', c, { r: R, surf: 'crystal' }); ent('mgz', null, c, { id: 'zz', o: c.slice(), b: [26, 26, 26], ch: 0 }); const ll = K.ll;
        ent('boss', P, ll(P, 20, 200, 1.6), { id: 'boss', rad: 1.75, cam: 1, gap: 0.6, hp: 4, spd: 0.36, tl: 0.25, rs: 9.5, stun: 6.2, layers: [3, 3, 4, 4], peg: 1, plates: 1, look: 'golem' }); ent('plt', P, [0, 0, 0], { id: 'pl', sets: [[0, 1, 0], [1, 0, 1], [0, 1, 0, 1], [1, 0, 0, 1]] });
        [[0, 0], [0, 120], [0, 240]].forEach(q => ent('heart', P, ll(P, q[0], q[1], 1.1), {})); K.coins(P, [[50, 60], [50, 180], [50, 300], [-50, 0], [-50, 120], [-50, 240]]); rt.push({ boss: 1, max: 24000 }); ent('shard', P, ll(P, 90, 0, 1.6), { id: 's', req: 'boss' });
        return { entry: { b: 'g11' + P, l: ll(P, 70, 20, 0.6) }, rt, last: K.pre + 's' };
      }

      // ================== j：メビウスの 帯（すいせい：おもても うらも、ひとつづき） ==================
      function placeJ() {
        // おもてと うらの ない 帯：1しゅう すると うらがわに いる。2しゅうで もとの 所
        const rt = [], n = 40, R = 26, P = (k, up, sd) => { const a = k / n * 2 * PI, t = k / n * PI, u = [cosD(a), 0, sinD(a)], w = sd || 0, r = R - sinD(t) * up + cosD(t) * w; return [u[0] * r, cosD(t) * up + sinD(t) * w, u[2] * r]; };
        for (let k = 0; k < n; k++) { body('js0' + k, 'b', P(k, 0), { h: [2.32, 0.4, 2.4], rr: 0.2, surf: 'crystal', gr: 7, rot: r3([k / n * PI, -k / n * 2 * PI - PI / 2, 0]) }); }
        for (let i = 0; i < 30; i++) { const k = i * 2.6 + 2.4, id = 'o' + (i + 1); ent('orb', null, P(k, i % 5 === 4 ? 2.6 : 1.4), { id, rad: 1.6 }); rt.push({ loop: K.pre + id, k: Math.round(k) }); }
        [7, 20, 33, 53, 66].forEach((k, i) => ent('spike', null, P(k, 0.95, i % 2 ? 1.9 : -1.9), { look: 'lensspike', id: 'jt' + i, pulse: { T: 3.6, d: 0.35, o: i * 0.23 % 1 } })); ent('heart', null, P(41, 1.4), {}); ent('crystal', null, P(39.4, 1.4), { id: 'jcr' }); ent('cp', 'js00', [0, 1, -0.9], { id: 'jcp' }); ent('shard', null, P(79.4, 1.6), { id: 's', req: 'orbs' });
        return { entry: { b: 'g11js00', l: [0, 0.95, 0] }, fw: [0, 0, 1], rt, last: K.pre + 's' };
      }

      // ================== k：かがみの 部屋（かがみの 中と くらべて、ちがう ものを さがす） ==================
      function placeK() {
        const X = at([0, 0, 0]), rt = []; down(X(46, 8, 0), [66, 26, 24]); const W = 26;
        const room = (n, x0, ob, df) => { const e = 'ks0' + n; slab(e, X, x0 + W / 2, 0, 0, W / 2, 7.4); ent('dfr', null, X(x0, 1, 0), { id: 'df' + n, o: r3(X(x0, 0, 0)), ob: ob.map(q => ({ x: q[0], z: q[1], k: q[2], c: q[3] })), df, mx: W / 2, hz: 7.4, fl: 'k' + n }); ob.forEach((q, i) => [q[0], W - q[0]].forEach((x, j) => body(e + (j ? 'p' : 'o') + i, 'y', X(x0 + x, 0.4, q[1]), { r: 0.7, hh: 0.5, rr: 0.1, surf: 'stone', g: 0, nv: 1 }))); body(e + 'm', 'b', X(x0 + W / 2, 2, 0), { h: [0.12, 2.1, 7.2], rr: 0.05, surf: 'crystal', g: 0, nv: 1, gw: { v: 'k' + n, d: [0, -4.6, 0], T: 1.2, a: 1, b: 0, hide: 1 } }); rt.push({ spot: K.pre + 'df' + n, fl: 'k' + n }); return x0 + W; };
        const O = [[4, -4.6], [4, 1.6], [6.4, 5], [7, -1.6], [9.4, -5], [9.6, 2.2], [11, -1.8], [11.2, 5.4]], M = (...l) => l.map((q, i) => O[i].concat(q));
        const e1 = room('a', 0, M([0, 0], [1, 1], [2, 2], [3, 0], [4, 1], [5, 2], [2, 0], [0, 1]), [{ i: 4, c: 2 }]); isl('ks0u', X(e1 + 4.2, -1, 0), 2.4); pt('ku', 'ks0u', [0, 1.5, 0]); hop(rt, 'ku', 5, 1.2);
        const x2 = e1 + 8.4; pt('kb', 'ks0b', [-11.8, 1.1, 0]); const e2 = room('b', x2, M([5, 1], [3, 2], [0, 0], [1, 0], [2, 1], [4, 0], [3, 1], [5, 2]), [{ i: 2, k: 1 }, { i: 5, s: 1.5 }]); { const q = rt.pop(); hop(rt, 'kb', 5, 1.4); rt.push(q); } cp('ks0b', [-11.8, 1.1, 2.4], 'kcp'); isl('ks0v', X(e2 + 4.2, -1, 0), 2.4); pt('kv', 'ks0v', [0, 1.5, 0]); hop(rt, 'kv', 5, 1.2);
        const x3 = e2 + 8.4; pt('kc', 'ks0c', [-11.8, 1.1, 0]); room('c', x3, M([1, 2], [1, 0], [4, 2], [0, 2], [3, 1], [2, 2], [5, 0], [4, 0]), [{ i: 1, c: 1 }, { i: 6, k: 3 }, { i: 7, s: 0.6 }]); { const q = rt.pop(); hop(rt, 'kc', 5, 1.4); rt.push(q); } cp('ks0c', [-11.8, 1.1, 2.4], 'kcq');
        ent('lumi', 'ks0c', [6, 2, 0], { id: 'l0', n2: 0, req: 'kc' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 }); isl('ks0x', X(x2 + 13, -1, -12.6), 1.9); ent('crystal', 'ks0x', [0, 2, 0], { id: 'kcr' }); ent('heart', 'ks0u', [0, 2, 1.2], {}); foe('ks0c', [0.8, 1.2, 6], 'shardling', { w: 0.5, c: [2.4, 1.2, 6] });
        thorns([['ks0a', -10, 6.4], ['ks0b', -11.6, -6.2], ['ks0c', -11.6, -6.2]], 'lensspike');
        return { entry: { b: 'g11ks0a', l: [-11.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ks0c', [11.6, 1.2, 0], 'kL', 'kc') };
      }

      // ================== f：ふたつの かげ（はしらを ひくくして、まえと よこの かげを お手本に） ==================
      function placeF() {
        const X = at([200, 0, 0]), rt = [], c = 2.5; down(X(28, 10, 0), [48, 28, 26]);
        const work = (n, x0, N, H, f, g) => { const e = 'fs0' + n, L = N * c, z0 = -(N - 1) * c / 2; slab(e, X, x0 + L / 2 - c / 2, 0, 0, L / 2 + 5, L / 2 + 4.4); ent('slh', null, X(x0, 1, z0), { id: 'sl' + n, o: r3(X(x0, 0, z0)), c, nn: N, H, f, g, fl: 'f' + n }); for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) body(e + 'c' + (z * N + x), 'b', X(x0 + x * c, -2.02, z0 + z * c), { h: [c / 2 - 0.06, 2, c / 2 - 0.06], rr: 0.08, surf: 'crystal', g: 0, cv: 1, mg: { k: 'slh', e: K.pre + 'sl' + n, n: z * N + x } }); isl(e + 'k', X(x0 - c / 2 - 1.5, 0.6, 0), 1.15, { surf: 'stone', hh: 0.9 }); pt('f' + n + 'k', e + 'k', [0, 1.4, 0]); rt.push({ carve: K.pre + 'sl' + n, fl: 'f' + n }); return x0 + L - c / 2 + 5; };
        const e1 = work('a', 0, 2, 2, [2, 1], [1, 2]); steps(X, rt, 'f', 'u', [e1 + 2.6, e1 + 7.2], 0, 0, 'fa'); const x2 = e1 + 16.4; pt('fb', 'fs0b', [-7.6, 1.1, 0]); const e2 = work('b', x2, 3, 2, [1, 2, 1], [2, 1, 0]); { const q = rt.pop(); hop(rt, 'fb', 5, 1.2); rt.push(q); } cp('fs0b', [-7.4, 1.1, 2.4], 'fcp'); steps(X, rt, 'f', 'v', [e2 + 2.6, e2 + 7.2], 0, 0, 'fb');
        const x3 = e2 + 16.4; pt('fc', 'fs0c', [-7.6, 1.1, 0]); work('c', x3, 3, 3, [3, 1, 2], [2, 3, 1]); { const q = rt.pop(); hop(rt, 'fc', 5, 1.2); rt.push(q); } cp('fs0c', [-7.4, 1.1, 2.4], 'fcq'); ent('lumi', 'fs0c', [6.4, 2, 4], { id: 'l1', n2: 1, req: 'fc' }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); isl('fs0x', X(x2 + 2, -1, 14), 1.9); ent('crystal', 'fs0x', [0, 2, 0], { id: 'fcr' }); ent('heart', 'fs0b', [7, 1.6, 6], {}); coinP([X(e1 + 2.6, 1.8, 0), X(e1 + 7.2, 1.8, 0), X(e2 + 2.6, 1.8, 0), X(e2 + 7.2, 1.8, 0)]);
        thorns([['fs0a', -5.6, -5.4], ['fs0b', -7.4, -6.4], ['fs0c', -7.4, -6.4]], 'lensspike');
        return { entry: { b: 'g11fs0a', l: [-6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('fs0c', [7.2, 1.2, -2], 'fL', 'fc') };
      }

      // ================== u：ステンドグラスの ゆか（となりと ちがう 色に ぬりわける） ==================
      function placeU() {
        const X = at([400, 0, 0]), rt = [], c = 2.5; down(X(36, 8, 0), [56, 26, 24]);
        const pane = (n, x0, map, fx) => { const W = map[0].length, H = map.length, z0 = -(H - 1) * c / 2, e = 'us0' + n; slab(e, X, x0 + (W - 1) * c / 2, 0, 0, W * c / 2 + 1.8, H * c / 2 + 1); ent('cly', null, X(x0, 1, z0), { id: 'cl' + n, o: r3(X(x0, 0, z0)), c, map, fx, fl: 'u' + n }); rt.push({ glaze: K.pre + 'cl' + n, fl: 'u' + n }); return x0 + (W - 1) * c + c / 2 + 1.8; };
        const e1 = pane('a', 0, ['AAAE', 'BBAE', 'CBDD', 'CCDD'], { E: 2, A: 0 }); steps(X, rt, 'u', 'u', [e1 + 2.6, e1 + 7.2], 0, 0, 'ua'); const x2 = e1 + 13.6; pt('ub', 'us0b', [-7.8, 1.1, 0]); const e2 = pane('b', x2, ['DDDHGG', 'FFEHGG', 'FFECCG', 'BBECCA', 'EEEEAA'], { A: 2, G: 1 }); { const q = rt.pop(); hop(rt, 'ub', 5, 1.4); rt.push(q); } cp('us0b', [-7.9, 1.1, 2.4], 'ucp'); steps(X, rt, 'u', 'v', [e2 + 2.6, e2 + 7.2], 0, 0, 'ub');
        const x3 = e2 + 13.6; pt('uc', 'us0c', [-10.2, 1.1, 0]); pane('c', x3, ['BBAAAGEE', 'BBKKGGEE', 'BBIIGCCC', 'JJIIHHFC', 'DDIHHHFC'], { I: 1, H: 2, F: 0 }); { const q = rt.pop(); hop(rt, 'uc', 5, 1.4); rt.push(q); } cp('us0c', [-10.3, 1.1, 2.4], 'ucq'); ent('lumi', 'us0c', [10.6, 2, 0], { id: 'l2', n2: 2, req: 'uc' }); rt.push({ to: K.pre + 'l2', j: 3, tol: 1.0 }); isl('us0x', X(x2 + 6, -1, -12.4), 1.9); ent('crystal', 'us0x', [0, 2, 0], { id: 'ucr' }); ent('heart', 'us0b', [7.9, 1.6, 6.2], {}); coinP([X(e1 + 2.6, 1.8, 0), X(e1 + 7.2, 1.8, 0), X(e2 + 2.6, 1.8, 0), X(e2 + 7.2, 1.8, 0)]);
        thorns([['us0a', -5.8, -5.2], ['us0b', -8.4, -6.4], ['us0c', -10.8, -6.4]], 'lensspike');
        return { entry: { b: 'g11us0a', l: [-5.2, 1.1, 0] }, fw: [1, 0, 0], rt };
      }

      const trip = K.trip, u1 = [[-3.4, 1.7, -0.6], [-2.2, 1.7, 2.6], [-1.6, 1.7, -3], [0.6, 1.7, 3.2], [0.8, 1.7, -3]];
      trip('g11m1', [placeA, placeB, placeD], { mech: ['crystalroll', 'echosight', 'crystalgrow'], goal: 'cross', name: T('どうくつの さかさま', 'Upside-Down Cavern'), desc: T('水晶を ころがして 色を あわせ、ドスンの こだまで 見えない 足場を 見つけ、けっしょうを のばして 道を つくろう', 'Tumble the crystals until their colours match, pound to hear hidden footholds light up, and grow crystal bridges across the dark.') },
        { id: 'g11x1', after: 0, pl: 'g11as0e', pos: u1, get o() { return xo; }, trig: 'torch', dz: -84, sec: { k: 'dice' }, name: T('さいころの 星', 'The Dice Star'), desc: T('水晶の 島に、消えた ランタンが 4つ', 'Four cold lanterns stand on a crystal isle.'), hint: T('ころがす 水晶の さきの 島で、消えた ランタンに ひを', 'Light the cold lanterns on the isle past the tumbling crystals') });
      trip('g11m2', [placeC, placeH, placeS], { mech: ['raysplit', 'minecart', 'symmetry'], goal: 'cross', name: T('きらめく ちょうちん', 'Glittering Lanterns'), desc: T('光を わけて ちょうちんを ぜんぶ てらし、トロッコで 坑道を かけぬけ、はんぶんの もようを うつして しあげよう', 'Split one beam to light every lantern, ride the mine cart through the tunnels, and finish half-made patterns by reflection.') });
      trip('g11m3', [placeI, placeP, placeZ], { kind: 'boss', shard: 'g11m3s', rev: 4, mech: ['magnetflip', 'wavecancel', 'platepull'], goal: 'boss', name: T('ボス クリスタルゴーレム', 'Boss: Crystal Golem'), desc: T('スピンの たびに 赤と 青が 入れかわる。ちがう 色で ゴーレムに 近づくと、よろいが はがれる。ぜんぶ はがして スピン！ 4かい', 'Every spin swaps you between red and blue. Get near the golem in the opposite colour to pull its plates off, then spin. 4 hits.'), par: 260 });
      trip('g11m4', [placeJ], { kind: 'comet', need: 60, mech: ['moebius'], goal: 'comet', name: T('どうくつの すいせい', 'Cavern Comet'), desc: T('ねじれた 水晶の 帯を ぐるり。1しゅうで うらがわ、2しゅうで もとの 場所。かけらを ぜんぶ あつめよう', 'Run the twisted crystal band. One lap puts you on the other side, two bring you home. Gather every orb.'), par: 90 });
      trip('g11hunt', [placeK, placeF, placeU], { kind: 'hunt', mech: ['mirrordiff', 'twoshadows', 'fourcolour'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('かがみの 中の まちがいを 見つけ、はしらを けずって ふたつの かげを つくり、ガラスの ゆかを ぬりわけよう', 'Spot what differs in the mirror, carve pillars to cast two shadows at once, and colour the glass floor so no neighbours match.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesPrism = api;
})(typeof window !== 'undefined' ? window : globalThis);
