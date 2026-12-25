// ぐるぐる星わたり：g13 ひまつぶしの ぎんがの 場所。window.GalaxyPlacesPastime
// ---------------------------------------------------------------------------------
// テーマは「星 1つが、あそび 1つ」。ルールを よむ たのしさ。設計は docs/galaxy-stage-plan.md。
//   m1 ひまつぶしの たび：a かずカードの コマ / b ブロックくずし / c ねじはずし
//   m2 ボードゲームの ウィング：d はさみ円ばん / e えあわせの 牌 / f きしの コマ
//   m3 アーケードの ウィング：g ぎゅうぎゅう ちゅうしゃじょう / h おりてくる 星へい / i もぐら
//   m4 パズルと まちの ウィング：j 色の あんごう / k よせて まぜる / l とりかえっこの まち
//   m5 ボス ひまつぶしの おうさま：n 色みずの うつしかえ / o まわる なわ / z じゃんけんの 星
//   hunt：p おもちゃの ならべかた / q 4つ ならべ / r おもちゃの とりで
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g13', T('ひまつぶしの ぎんが', 'Galaxy of Idle Hours'), 'hima', { n1: [0.35, 0.18, 0.55], n2: [1, 0.85, 0.45], band: [0.5, 0.7, 0.4], sun: [0.4, 0.6, -0.6], sunc: [1, 0.95, 0.85], stars: 1.1 });
      b.d.deco = [{ dir: [-0.5, 0.3, -0.8], r: 56, col: [1, 0.85, 0.45], ring: 1 }, { dir: [0.7, 0.3, -0.5], r: 22, col: [0.7, 0.55, 1] }, { dir: [0.1, -0.4, 0.9], r: 28, col: [0.5, 1, 0.8] }];
      const K = WORLDS.kit({ b, g: 'g13', dir, rev: 3, surf: 'felt' }), { add, body, ent, pt, coinP, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.6, z), Object.assign({ h: [hx, 0.6, hz], rr: 0.3, surf: 'tile' }, o || {}));
      // 四角い ゆかを 左から ならべる：あそびが とけると つぎへの 小島が うかんで くる。tb：ミュージアムの 名札が つく 番号
      const row = (X, rt, L, surf, tb) => { let x = 0, n = 0, last = null, t = tb; const id = d => (t == null ? d : 'm1s' + t++); return { add(hx, hz, fill) { const k = 'abcde'[n]; let e; if (last) { const v = L + 'uvwx'[n - 1]; [2.5, 7.1].forEach((d, i) => { const q = id(L + 's0' + 'uvwx'[n - 1] + i); isl(q, X(last.x + d, i ? -0.3 : -0.65, 0), 1.75, { surf: 'felt', gw: gw(last.fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(v + i, q, [0, 1.5, 0]); }); rt.push({ flag: last.fl, v: 1 }); hop(rt, v + 0, 6.6, 0.9); hop(rt, v + 1, 4.9, 0.9); coinP([X(last.x + 2.5, 1.9, 0), X(last.x + 7.1, 1.9, 0)]); x = last.x + 9.7; } e = id(L + 's0' + k); slab(e, X, x + hx, 0, 0, hx, hz, { surf }); if (last) { pt(L + 'i' + k, e, [-hx + 1.7, 1.1, 0]); hop(rt, L + 'i' + k, 5, 1.4); cp(e, [-hx + 1.5, 1.1, hz - 1.4], L + 'cp' + n); } const fl = L + k; fill({ e, k, fl, x0: x, cx: x + hx, hx, hz }); n++; last = { x: x + 2 * hx, fl }; return last.x; }, get e() { return 'abcde'[n - 1]; } }; };
      const board = (X, q, kind, name, step, c, map, o) => { const W = map[0].length, H = map.length, O = X(q.cx + ((o && o.dx) || 0) - (W - 1) * c / 2, 0, -(H - 1) * c / 2 + ((o && o.dz) || 0)); ent(kind, null, O, Object.assign({ id: name + q.k, o: r3(O), c, map, rs: r3(X(q.x0 + 1.4, 0.5, -q.hz + 1.4)), fl: q.fl }, o || {})); return { [step]: K.pre + name + q.k, fl: q.fl, max: 7200 }; };
      const extra = (id, X, x, z, L, s) => { isl(id, X(x, -1, z), 1.9, s); ent('crystal', id, [0, 2, 0], { id: L }); };

      // ================== a：かずカードの コマ（カードは 1まい 1かい。ちょうど ゴールへ） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = []; down(X(100, 8, 0), [128, 28, 26]); let x = 0; const n = { a: 0, b: 1, c: 2, d: 3 };
        const lane = (k, cl, cd, wz) => { const s = 'm1s' + n[k], x0 = x; isl(s, X(x, -1, 0), 2.9, { surf: 'felt' }); x += 6.4; const tr = cl.map((_, j) => r3(X(x + j * 2.7, -0.45, wz(j)))); x += (cl.length - 1) * 2.7; const id = 'rc' + k, e = 'as0' + k + 'c'; ent('rce', null, X((x0 + x) / 2, 1, 0), { id, tr, cl, cd, rs: r3(X(x0, 0.5, 0)), fl: 'a' + k }); body(e, 'y', tr[0], { r: 3.2, hh: 0.45, rr: 0.2, surf: 'chess', mg: { k: 'rce', e: K.pre + id } }); if (k !== 'a') { pt('a' + k, s, [-1.2, 1.5, 0]); hop(rt, 'a' + k, 4.2, 1.6); cp(s, [-0.8, 1.5, 1.7], 'acp' + k); } rt.push({ dealcard: K.pre + id, c: 'g13' + e, fl: 'a' + k, max: 7200 }); coinP([3, 6, 8].map(j => add(tr[j], [0, 2.1, 0]))); x += 6.4; };
        lane('a', [0, 3, 0, 0, 0, 0, 0, 'x', 0, 0], [1, 2, 3], j => 2.4 * sinD(j * 40 * K.D)); lane('b', [0, 3, 'x', 0, 0, 0, 0, 'x', 0, 0, 0, 3, 0], [1, 2, 3, 4], j => -3 * sinD(j * 30 * K.D)); lane('c', [0, -3, 0, 0, 0, -3, 0, -3, 'x', 'x', 0, 2, 0, 0, 0, 0], [1, 2, 3, 5, 5], j => 3.4 * sinD(j * 48 * K.D));
        lane('d', [0, 3, 0, 0, 0, 0, 'x', -3, -3, -2, 'x', 0, 'x', 0, 0, 0, 0, 0], [1, 2, 3, 4, 5, 5], j => -3 * sinD(j * 42 * K.D)); isl('m1s4', X(x, -1, 0), 2.9, { surf: 'felt' }); pt('ae', 'm1s4', [-1, 1.5, 0]); hop(rt, 'ae', 4.2, 1.6); extra('as0x', X, 30, 8.6, 'acr'); ent('heart', 'm1s2', [0, 1.6, -1.9], {});
        return { entry: { b: 'g13m1s0', l: [-1.2, 1.6, 0] }, fw: [1, 0, 0], rt, end: launch('m1s4', [1.2, 1.6, 0], 'aL', 'ad') };
      }

      // ================== b：ブロックくずし（どこで うけるかで 玉の 向きが かわる） ==================
      function placeB() {
        const X = at([0, 0, 200]), rt = []; down(X(56, 8, -4), [80, 26, 30]); const R = row(X, rt, 'b', 'metal', 5);
        const court = (W, sp, br, D) => R.add(W + 0.6, 3.6, q => { const o = X(q.cx, 1, -D + 0.6); ent('gfb', null, o, { id: 'bk' + q.k, o: r3(o), W, D, zn: D - 0.6, sp, br, fl: q.fl }); rt.push({ paddle: K.pre + 'bk' + q.k, fl: q.fl, max: 7200 }); });
        court(6.2, 8.4, [[-4, -5, 1, 0], [-1.35, -5, 1, 1], [1.35, -5, 1, 1], [4, -5, 1, 0], [-2.7, -6.8, 1, 0], [0, -6.8, 1, 1], [2.7, -6.8, 1, 0]], 9);
        court(6.6, 9, [[-4.4, -4, 1, 0], [-1.6, -4, 2, 0], [1.6, -4, 2, 0], [4.4, -4, 1, 0], [-3, -5.9, 1, 1], [0, -5.9, 1, 1], [3, -5.9, 1, 1], [-4.4, -7.8, 1, 0], [4.4, -7.8, 1, 0]], 10);
        court(7, 9.6, [[-3, -2.6, 1, 0, 1.8], [3, -2.6, 1, 0, 1.8], [-4.8, -5, 1, 1], [-1.6, -5, 2, 0], [1.6, -5, 2, 0], [4.8, -5, 1, 1], [-3, -7.2, 1, 0], [0, -7.2, 1, 1], [3, -7.2, 1, 0]], 10.6); court(7.2, 9.6, [[-5, -2.4, 1, 0, -0.9], [0, -2.4, 1, 0, 1.4], [5, -2.4, 1, 0, -0.9], [-3.2, -4.6, 2, 0], [0, -4.6, 2, 0], [3.2, -4.6, 2, 0], [-5, -6.8, 1, 1], [-1.7, -6.8, 1, 1], [1.7, -6.8, 1, 1], [5, -6.8, 1, 1]], 10.6);
        extra('bs0x', X, 34, 8.4, 'bcr'); ent('heart', 'm1s8', [-5, 1.6, 2], {});
        return { entry: { b: 'g13m1s5', l: [-5, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('m1s14', [5.6, 1.2, 1.6], 'bL', 'bc') };
      }

      // ================== c：ねじはずし（おなじ 色の 箱へ。置き場は すこし） ==================
      function placeC() {
        const X = at([0, 0, 400]), rt = []; down(X(56, 8, 0), [80, 26, 24]); const R = row(X, rt, 'c', 'metal', 15);
        const plate = (hx, hz, pl, sc, bx, hn, ac, tr) => R.add(hx, hz, q => { const cx = q.cx + 0.8, z0 = 1.2; ent('scw', null, X(cx, 1, z0), { id: 'sw' + q.k, o: r3(X(cx, 0, z0)), pl: pl.map(p => ({ x: p[0], z: p[1], w: p[2], d: p[3], y: p[4] })), sc: sc.map(s => ({ p: r3(X(cx + s[0], 0.5, z0 + s[1])), c: s[2], a: s[3] })), bx, hn, ac, tr, bp: r3(X(cx, 0.5, -q.hz + 1.1)), rs: r3(X(q.x0 + 1.4, 0.5, -q.hz + 1.4)), fl: q.fl }); rt.push({ unscrew: K.pre + 'sw' + q.k, fl: q.fl, max: 7200 }); });
        plate(7.4, 6, [[0, 0, 4, 1.6, 0], [-2, 0, 1.2, 2.6, 1], [2.4, 0, 1.2, 2.6, 1]], [[-0.1, 1, 0, 0], [0.4, -0.8, 1, 0], [-1.8, 0.5, 2, 0], [-2.6, -1.3, 0, 1], [-1.3, -2.1, 0, 1], [-2.6, 2, 1, 1], [2.6, -1.1, 0, 2], [2.3, 1.7, 2, 2]], [0, 2, 1, 0], 2, 1, 2);
        const xe = plate(7.6, 6.2, [[-2.6, 0, 1.4, 3, 0], [2.6, 0, 1.4, 3, 0], [0, -1.4, 3.8, 1, 1], [0, 1.6, 3.8, 1, 2]], [[-3.4, -1.9, 2, 0], [-2, -0.2, 1, 0], [-3, 2.1, 2, 0], [2.2, -1, 0, 1], [2.4, 1, 2, 1], [2.5, 2.5, 2, 1], [-1.9, -1.7, 0, 2], [0.2, -1.8, 0, 2], [-0.9, 1.9, 0, 3], [0.5, 1.2, 1, 3]], [1, 2, 2, 0, 0], 2, 1, 3);
        plate(7.8, 6.2, [[0, 0, 4.4, 3, 0], [-2.6, -1, 1.4, 2, 1], [2.6, 1, 1.4, 2, 1], [0, -1.6, 3.6, 0.9, 2], [0, 1.6, 3.6, 0.9, 3]], [[0.3, 2.1, 2, 0], [-3.6, -1.2, 0, 0], [2.5, -1.7, 2, 0], [3.5, 2.4, 3, 0], [-2.7, 0.3, 1, 1], [-2.1, -1.6, 0, 1], [2.2, 1.3, 2, 2], [3.3, 0, 1, 2], [1.7, -0.2, 0, 2], [-0.3, -1.6, 3, 3], [-2.8, 1.9, 1, 4], [-1.2, 1.4, 3, 4]], [0, 2, 3, 1], 3, 2, 3); plate(8.2, 6.4, [[-3, -1.4, 1.6, 1.6, 0], [3, -1.4, 1.6, 1.6, 0], [-3, 1.8, 1.6, 1.4, 0], [3, 1.8, 1.6, 1.4, 0], [0, 0, 1.6, 3, 1], [0, 0, 4.4, 1, 2]], [[-4.1, -1.3, 1, 0], [-2.4, -1.6, 2, 0], [3.3, -1.4, 0, 1], [1.9, -2.1, 0, 1], [2.1, -0.4, 2, 1], [-3.4, 1, 1, 2], [-3.5, 2.5, 2, 2], [-1.9, 1.7, 0, 2], [2.6, 1.7, 3, 3], [4, 2.6, 1, 3], [-0.6, -2.1, 0, 4], [-0.4, 0.5, 0, 4], [0.3, 2.2, 3, 4], [-2.2, -0.1, 0, 5], [3.8, 0.3, 3, 5]], [1, 2, 3, 0, 0], 3, 2, 3);
        ent('shard', 'm1s24', [7, 2.2, 0], { id: 's', req: 'cd' }); extra('cs0x', X, xe - 7, 11.4, 'ccr'); ent('heart', 'm1s18', [6, 1.6, 4.6], {}); foe('m1s18', [-6, 1.2, 4], 'cometkid', { w: 0.4, c: [-5.6, 1.2, 4.2] });
        return { entry: { b: 'g13m1s15', l: [-5.8, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：はさんで ひっくりかえす 円ばん ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], c = 2.5; down(X(46, 8, 0), [70, 26, 24]); const R = row(X, rt, 'd', 'felt'), bd = (map, n) => R.add(map[0].length * c / 2 + 2.3, map.length * c / 2 + 1, q => rt.push(board(X, q, 'rev', 'rv', 'sandwich', c, map, { dn: n, dx: 0.6 })));
        bd(['g...', 'nnn.', 'ngn.', '.n..'], 3); bd(['gn...', '.nn.n', 'nnn.g', 'gg...'], 4); const xe = bd(['gnnn.', '..gng', '..nnn', 'nnnn.', '.gnn.'], 5); bd(['g.gn.g', '.nnn.n', 'nnnnn.', 'g.nnnn', '......'], 5);
        extra('ds0x', X, xe - 8, 12.6, 'dcr'); ent('heart', 'ds0b', [-7, 1.6, 2], {}); foe('ds0c', [-7, 1.2, 4], 'nova', { w: 0.4, c: [-6.9, 1.2, 3.6] });
        return { entry: { b: 'g13ds0a', l: [-6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ds0d', [8.6, 1.2, 0], 'dL', 'dd') };
      }

      // ================== e：えあわせの 牌（2かいまで まがる 線で つなぐ） ==================
      function placeE() {
        const X = at([0, 0, 200]), rt = [], c = 2.4; down(X(54, 8, 0), [78, 26, 24]); const R = row(X, rt, 'e', 'felt'), bd = map => R.add(map[0].length * c / 2 + 2.6, map.length * c / 2 + 1.8, q => rt.push(board(X, q, 'mjp', 'mj', 'pairup', c, map, { dx: 0.5 })));
        bd(['bdca', 'baba', 'acdb']); const xe = bd(['cbdfae', 'bdaacb', 'cafebc']); bd(['bedfdc', 'cbfada', 'facebd', 'afebce']); bd(['caeabdg', 'cedcdbc', 'bgfefgb', 'fdafgae']);
        extra('es0x', X, xe - 9, 11.6, 'ecr'); ent('heart', 'es0b', [-8.8, 1.6, 3], {}); foe('es0c', [-8.6, 1.2, 5], 'cometkid', { w: 0.4, c: [-8.4, 1.2, 4.6] });
        return { entry: { b: 'g13es0a', l: [-6.2, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('es0d', [10.2, 1.2, 0], 'eL', 'ed') };
      }

      // ================== f：きしの コマ（L に とぶ。きき目に 入らず 王さまを とる） ==================
      function placeF() {
        const X = at([0, 0, 400]), rt = [], c = 3; down(X(58, 8, 0), [82, 28, 26]); const R = row(X, rt, 'f', 'chess');
        const bd = map => R.add(map[0].length * c / 2 + 2, map.length * c / 2 + 1, q => { const z = map.findIndex(r => r.indexOf('s') >= 0), st = [map[z].indexOf('s'), z], s = board(X, q, 'knt', 'kn', 'gallop', c, map, { dx: 0.6, st }), O = X(q.cx + 0.6 - (map[0].length - 1) * c / 2, 0, -(map.length - 1) * c / 2), e = 'fs0' + q.k + 'k'; body(e, 'y', r3(add(O, [st[0] * c, 0.5, st[1] * c])), { r: 1.3, hh: 0.5, rr: 0.15, surf: 'wood', mg: { k: 'knt', e: K.pre + 'kn' + q.k } }); rt.push(Object.assign(s, { c: 'g13' + e })); });
        bd(['.....', 's.p..', '... k']); bd(['......', '.r..p.', 's..  k', '......']); const xe = bd(['......k', '..r....', 's.b ...', ' ....p.']); bd(['...r...', '. r....', 's......', '. ...bk', ' .....p']);
        ent('shard', 'fs0d', [11, 2.2, -5], { id: 's', req: 'fd' }); extra('fs0x', X, xe - 12, 13.4, 'fcr'); ent('heart', 'fs0b', [9.6, 1.6, 5.6], {}); foe('fs0c', [10.8, 1.2, 5.4], 'cometkid', { w: 0.3, c: [10.6, 1.2, 5.2] });
        return { entry: { b: 'g13fs0a', l: [-8.4, 1.1, 3] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：ぎゅうぎゅう ちゅうしゃじょう（やねに のって 運転） ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = [], c = 3; down(X(54, 8, 0), [78, 28, 26]); const R = row(X, rt, 'g', 'tile');
        const lot = (W, D, cs) => R.add(W * c / 2 + 2.2, D * c / 2 + 1.2, q => { const O = X(q.cx + 0.4 - (W - 1) * c / 2, 0, -(D - 1) * c / 2), C = cs.map(v => ({ x: v[0], z: v[1], l: v[2], a: v[3] })); ent('prk', null, O, { id: 'pk' + q.k, o: r3(O), c, W, D, cs: C, rs: r3(X(q.x0 + 1.2, 0.5, -q.hz + 1.2)), fl: q.fl }); C.forEach((v, n) => { const h = (v.l - 1) / 2, L2 = v.l * c / 2 - 0.22; body('gs0' + q.k + 'c' + n, 'b', add(O, v.a ? [v.x * c, 0.62, (v.z + h) * c] : [(v.x + h) * c, 0.62, v.z * c]), { h: v.a ? [1.1, 0.62, L2] : [L2, 0.62, 1.1], rr: 0.3, surf: 'metal', nv: 1, mg: { k: 'prk', e: K.pre + 'pk' + q.k, n } }); }); rt.push({ valet: K.pre + 'pk' + q.k, cs: 'g13gs0' + q.k + 'c', fl: q.fl, max: 7200 }); });
        lot(5, 4, [[0, 1, 2, 0], [2, 3, 2, 0], [3, 1, 2, 1], [1, 0, 2, 0]]); lot(5, 5, [[0, 1, 2, 0], [3, 0, 2, 1], [1, 2, 3, 0], [0, 0, 3, 0], [1, 3, 3, 0], [4, 1, 3, 1]]); const xe = lot(6, 5, [[0, 1, 2, 0], [3, 3, 2, 1], [0, 3, 3, 0], [5, 0, 3, 1], [4, 4, 2, 0], [4, 0, 2, 1], [2, 2, 3, 0]]);
        extra('gs0x', X, xe - 9, 13, 'gcr'); ent('heart', 'gs0b', [-10, 1.6, 6], {});
        return { entry: { b: 'g13gs0a', l: [-8.6, 1.1, 5.6] }, fw: [1, 0, 0], rt, end: launch('gs0c', [10.2, 1.2, 6.4], 'gL', 'gc') };
      }

      // ================== h：おりてくる 星へい（スピンで うつ） ==================
      function placeH() {
        const X = at([0, 0, 200]), rt = []; down(X(26, 8, -6), [48, 26, 30]); const R = row(X, rt, 'h', 'metal');
        const field = (W, D, wv, sp, um) => R.add(W + 0.6, 4, q => { const o = X(q.cx, 0, 0); ent('inv', null, X(q.cx, 1, 0), { id: 'iv' + q.k, o: r3(o), W, D, wv, sp, um, fl: q.fl }); rt.push({ gunner: K.pre + 'iv' + q.k, fl: q.fl, max: 7200 }); });
        field(8, 15, [['1111'], ['1111', '1111']], 1, [[-4, -3.2], [4, -3.2]]); field(9, 16, [['1212', '1111'], ['2.2.2', '11111'], ['..3..', '1.1.1', '11111']], 1.15, [[-5, -3.2], [0, -3.2], [5, -3.2]]);
        extra('hs0x', X, 22, 8.6, 'hcr'); ent('heart', 'hs0b', [7.4, 1.6, 2.6], {}); ent('heart', 'hs0b', [-7.4, 1.6, 2.6], {});
        return { entry: { b: 'g13hs0a', l: [-7, 1.1, 0] }, fw: [0, 0, -1], rt, end: launch('hs0b', [8.2, 1.2, 0], 'hL', 'hb') };
      }

      // ================== i：もぐら（ふつう・かたい ぼうし・友だち） ==================
      function placeI() {
        const X = at([0, 0, 400]), rt = []; down(X(6, 8, 0), [30, 26, 24]); slab('is0a', X, 6, 0, 0, 7.6, 6.4, { surf: 'grass' }); const o = X(6.4, 0, 0);
        ent('gop', null, X(6.4, 1, 0), { id: 'gp', o: r3(o), c: 3.4, rd: [{ n: 6, up: 2.3, g: 1.25, k: [1] }, { n: 8, up: 2.1, g: 1.1, k: [1, 2, 1, 2] }, { n: 9, up: 1.9, g: 0.95, k: [1, 3, 2, 1, 3, 1, 2] }], fl: 'ia' }); rt.push({ molehunt: K.pre + 'gp', fl: 'ia', max: 7200 });
        ent('shard', 'is0a', [0.4, 2.2, 0], { id: 's', req: 'ia' }); extra('is0x', X, 6, 11.6, 'icr'); ent('heart', 'is0a', [-6.4, 1.6, -5], {});
        return { entry: { b: 'g13is0a', l: [-6, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== j：色の あんごう（あたりと ちかいから 見ぬく） ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = []; down(X(46, 8, 0), [68, 26, 24]); const R = row(X, rt, 'j', 'board');
        const lock = (n, cd) => R.add(7.4, 5.4, q => { const pd = Array.from({ length: n }, (_, k) => { const a = Math.PI * (k / (n - 1)); return r3(X(q.cx + 0.6 - cosD(a) * 4.6, 0.5, -0.6 + sinD(a) * 3.6)); }); ent('cod', null, X(q.cx, 1, 0), { id: 'cd' + q.k, o: r3(X(q.cx + 0.6, 0, -4)), pd, cd, fl: q.fl }); rt.push({ crack: K.pre + 'cd' + q.k, fl: q.fl, max: 7200 }); });
        lock(4, [2, 0, 3]); lock(5, [4, 1, 2]); lock(6, [3, 5, 0, 2]); lock(7, [6, 1, 4, 3]);
        extra('js0x', X, 24, 10.6, 'jcr'); ent('heart', 'js0b', [-6, 1.6, 4], {}); foe('js0c', [6.2, 1.2, 4], 'nova', { w: 0.4, c: [6, 1.2, 3.6] });
        return { entry: { b: 'g13js0a', l: [-6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('js0d', [6.6, 1.2, -4], 'jL', 'jd') };
      }

      // ================== k：よせて まぜる（板ごと すべらせて、おなじ 数を 1つに） ==================
      function placeK() {
        const X = at([0, 0, 200]), rt = [], c = 2.7; down(X(44, 8, 0), [66, 26, 24]); const R = row(X, rt, 'k', 'tile'), bd = (map, gl) => R.add(map[0].length * c / 2 + 2.6, map.length * c / 2 + 1.2, q => rt.push(board(X, q, 'mgs', 'mg', 'slideall', c, map, { gl, dx: 0.6 })));
        bd(['..1', '#11', '..1'], 3); const xe = bd(['#1#1', '1..2', '..21'], 4); bd(['..#1', '1.1.', '.1.#', '1111'], 4); bd(['.212', '1#1.', '22#1', '..3.'], 5);
        extra('ks0x', X, xe - 8, 11.4, 'kcr'); ent('heart', 'ks0b', [-7, 1.6, 3], {});
        return { entry: { b: 'g13ks0a', l: [-5.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ks0d', [7.2, 1.2, 0], 'kL', 'kd') };
      }

      // ================== l：とりかえっこの まち（なにを だれに わたすか） ==================
      function placeL() {
        const X = at([0, 0, 400]), rt = []; down(X(54, 8, 0), [78, 26, 24]); const R = row(X, rt, 'l', 'brick');
        const town = (hx, hz, s0, fk) => R.add(hx, hz, q => { ent('trd', null, X(q.cx, 1, 0), { id: 'tr' + q.k, o: r3(X(q.cx, 0, 0)), s0, fk: fk.map(f => ({ p: r3(X(q.cx + f[0], 0.5, f[1])), w: f[2], g: f[3], k: f[3] ? undefined : 1 })), rs: r3(X(q.x0 + 1.4, 0.5, -q.hz + 1.4)), fl: q.fl }); rt.push({ barter: K.pre + 'tr' + q.k, fl: q.fl, max: 7200 }); });
        town(7.4, 5.6, [0], [[-2.6, -3.6, [0], [1]], [2.4, -3.6, [1], [2]], [-1.6, 3.6, [1], [4]], [5.6, 0.4, [2]]]);
        town(8.6, 6, [0], [[-3.6, -4, [0], [1, 2]], [1, -4.2, [1], [3]], [-3.6, 3.8, [2], [3]], [1, 4.2, [3], [4]], [4.8, -3.4, [3, 4], [5]], [5, 3.6, [3], [6]], [7, 0.2, [5]]]);
        const xe = town(9.8, 6.4, [0, 1], [[-5, -4.4, [0], [2]], [-0.8, -4.8, [1], [2]], [-5, 4.2, [2], [3]], [3.4, -4.6, [2], [4]], [-0.8, 4.8, [3, 4], [5, 1]], [3.4, 4.6, [1], [6]], [7, -3.2, [0], [7]], [7.2, 3.4, [5, 6], [8]], [8.2, 0, [8]]]); town(10.4, 6.6, [0, 1], [[-6, -4.6, [0], [2]], [-6, 4.6, [1], [3]], [-2, -4.8, [2], [4]], [-2, 4.8, [3], [4]], [1.6, -4.8, [4, 4], [5]], [1.6, 4.8, [4], [6]], [5.2, -4.6, [5], [7, 1]], [5.2, 4.6, [5], [3]], [8, 3, [1], [8]], [9, -1, [7, 8]]]);
        ent('shard', 'ls0d', [5, 2.2, 1.6], { id: 's', req: 'ld' }); extra('ls0x', X, xe - 10, 11.6, 'lcr'); ent('heart', 'ls0b', [0, 1.6, 0], {});
        return { entry: { b: 'g13ls0a', l: [-6, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== n：色みずの うつしかえ ==================
      function placeN() {
        const X = at([0, 0, 0]), rt = []; down(X(46, 8, 0), [70, 26, 24]); const R = row(X, rt, 'n', 'tile');
        const lab = (hx, cp0, tb) => R.add(hx, 4.6, q => { const n = tb.length, up = Math.ceil(n / 2); ent('wts', null, X(q.cx, 1, 0), { id: 'wt' + q.k, o: r3(X(q.cx, 0, 0)), cp: cp0, tb, ps: tb.map((_, k) => { const a = k < up, m = a ? up : n - up, j = a ? k : k - up; return r3(X(q.cx + 0.8 + (j - (m - 1) / 2) * 3.4, 0.5, a ? -2.4 : 2)); }), rs: r3(X(q.x0 + 1.4, 0.5, -3.2)), fl: q.fl }); rt.push({ decant: K.pre + 'wt' + q.k, fl: q.fl, max: 7200 }); });
        lab(6.4, 3, [[1, 0, 1], [1, 0, 0], [], []]); const xe = lab(7.4, 4, [[0, 1, 0, 2], [2, 2, 1, 1], [0, 1, 0, 2], [], []]); lab(8, 4, [[2, 1, 3, 3], [0, 0, 2, 1], [3, 0, 1, 2], [2, 3, 1, 0], [], []]); lab(8.6, 4, [[0, 2, 3, 3], [0, 4, 4, 0], [0, 1, 3, 4], [2, 1, 3, 1], [1, 4, 2, 2], [], []]);
        extra('ns0x', X, xe - 8, 9.8, 'ncr'); ent('heart', 'ns0b', [-6, 1.6, 3.4], {}); foe('ns0c', [-6.8, 1.2, 3.2], 'nova', { w: 0.3, c: [-6.6, 1.2, 3] });
        return { entry: { b: 'g13ns0a', l: [-5, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ns0d', [7.6, 1.2, 0], 'nL', 'nd') };
      }

      // ================== o：まわる なわ（ひくい なわは とぶ、高い なわは しゃがむ） ==================
      function placeO() {
        const X = at([0, 0, 200]), rt = [], S = [2.0, -2.2]; down(X(26, 8, 0), [48, 26, 24]); const R = row(X, rt, 'o', 'tent');
        const ring = ph => R.add(5.6, 5.6, q => { ent('rop', null, X(q.cx, 1, 0), { id: 'rp' + q.k, o: r3(X(q.cx, 0, 0)), R: 5.2, ph, fl: q.fl }); rt.push({ skip: K.pre + 'rp' + q.k, fl: q.fl, max: 7200 }); });
        ring([{ n: 4, ar: [[S[0], 0]] }]); ring([{ n: 4, ar: [[S[1], 0, 1]] }, { n: 5, ar: [[1.9, 0], [1.9, Math.PI, 1]] }]); ring([{ n: 6, ar: [[2.5, 0]] }, { n: 8, ar: [[-2, 0], [-2, 2.1], [-2, 4.2, 1]] }]);
        extra('os0x', X, 26, 9.8, 'ocr'); ent('heart', 'os0b', [-4.8, 1.6, -4.8], {});
        return { entry: { b: 'g13os0a', l: [-4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('os0c', [4.6, 1.2, 4.6], 'oL', 'oc') };
      }

      // ================== z：じゃんけんの 星 ==================
      function placeZ() {
        const P = 'zs0p', c = [0, 0, 420], R = 12, rt = [], ll = K.ll, u3 = (la, lo) => { const v = ll(P, la, lo, 0), l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return r3(v.map(q => q / l)); }, h = (v, r, cy) => ({ h: v, r, cy: cy || 0 }); body(P, 's', c, { r: R, surf: 'chess' });
        ent('boss', P, ll(P, 20, 200, 1.6), { id: 'boss', rad: 1.75, cam: 1, gap: 0.6, hp: 5, spd: 0.34, tl: 0.25, rs: 9, stun: 6.4, layers: [1], peg: 1, jan: 1, look: 'idle' }); ent('jnk', P, [0, 0, 0], { id: 'jk', bl: [[10, 0], [-10, 60], [10, 120], [-10, 180], [10, 240], [-10, 300]].map(q => u3(q[0], q[1])), sq: [[h(0, 0)], [h(2, 0), h(1, 0)], [h(1, 2), h(0, 2)], [h(2, 1), h(0, 1)], [h(0, 0, 3.4), h(1, 2), h(2, 1)]] });
        [[60, 0], [60, 180], [-60, 90]].forEach(q => ent('heart', P, ll(P, q[0], q[1], 1.1), {})); K.coins(P, [[50, 60], [50, 180], [50, 300], [-50, 0], [-50, 120], [-50, 240]]); rt.push({ boss: 1, max: 26000 }); ent('shard', P, ll(P, 90, 0, 1.6), { id: 's', req: 'boss' });
        return { entry: { b: 'g13' + P, l: ll(P, 70, 20, 0.6) }, rt, last: K.pre + 's' };
      }

      // ================== p：おもちゃの ならべかた ==================
      function placeP() {
        const X = at([0, 0, 0]), rt = [], c = 2.6; down(X(30, 8, 0), [52, 26, 24]); const R = row(X, rt, 'p', 'quilt'), bd = (map, dg) => R.add(map.length * c / 2 + 2.4, map.length * c / 2 + 1, q => rt.push(board(X, q, 'lat', 'lt', 'arrange', c, map, { sz: map.length, dg, dx: 0.6 })));
        bd(['..2', '...', '3..']); const xe = bd(['.4..', '..12', '3...', '.2..']); bd(['2...', '3...', '4.3.', '....'], 1);
        ent('lumi', 'ps0c', [6.6, 2, 0], { id: 'l0', n2: 0, req: 'pc' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 }); extra('ps0x', X, xe - 8, 11, 'pcr'); ent('heart', 'ps0b', [-6.4, 1.6, 4.6], {});
        return { entry: { b: 'g13ps0a', l: [-5, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ps0c', [6.4, 1.2, -4.4], 'pL', 'pc') };
      }

      // ================== q：4つ ならべ ==================
      function placeQ() {
        const X = at([0, 0, 200]), rt = [], c = 2.4; down(X(48, 8, 0), [70, 26, 24]); const R = row(X, rt, 'q', 'felt'), bd = (map, mv) => R.add(map[0].length * c / 2 + 2.4, map.length * c / 2 + 1, q => rt.push(board(X, q, 'gmk', 'gm', 'lineup', c, map, { mv, dx: 0.6 })));
        bd(['.....', '....x', '.x.o.', 'x..o.', '..o..'], 2); const xe = bd(['..x...', 'oxo...', '......', '...x..', '......', '.ox..o'], 3); bd(['o...x..', '.o...o.', '......x', '.......', '..x.x.x', 'o...o..'], 3); bd(['ox.....', '....o..', '.xx..xo', '.......', '..o....', '..x....', '.....o.'], 3);
        ent('lumi', 'qs0d', [9.6, 2, 0], { id: 'l1', n2: 1, req: 'qd' }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); extra('qs0x', X, xe - 9, 12.8, 'qcr'); ent('heart', 'qs0b', [-8, 1.6, 6], {});
        return { entry: { b: 'g13qs0a', l: [-7, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('qs0d', [9.4, 1.2, -6], 'qL', 'qd') };
      }

      // ================== r：おもちゃの とりで（みはり台を どこに おくか） ==================
      function placeR() {
        const X = at([0, 0, 400]), rt = []; down(X(10, 8, 0), [34, 26, 26]); slab('rs0a', X, 9, 0, 0, 12, 8.4, { surf: 'quilt' }); const P = (x, z) => r3(X(9 + x, 0.5, z));
        ent('tdf', null, X(9, 1, 0), { id: 'td', o: r3(X(9, 0, 0)), pt: [P(-6, -7), P(-6, 2), P(-1.5, 2), P(-1.5, -4), P(4, -4), P(4, 4.4), P(9.6, 4.4)], sp: [P(-8.6, -2), P(-3.8, -1.4), P(-3.6, 4.6), P(1.2, -1.2), P(1.2, 1.8), P(6.6, -1), P(6.8, 2)], tn: 3, r: 4.4, wv: [[[4, 1.6, 0], [4, 1.6, 2]], [[8, 1.6, 0], [10, 1.6, 2.4], [11, 1.6, 4.4]], [[7, 1.6, 0], [10, 1.6, 2.8], [11, 1.6, 4.1], [5, 1.6, 7.8]], [[10, 1.6, 0], [6, 1.6, 3.2], [10, 1.6, 4.4], [5, 2.8, 8.2]]], bl: P(-9.6, 5), fl: 'ra' }); rt.push({ defend: K.pre + 'td', fl: 'ra', max: 7200 });
        ent('lumi', 'rs0a', [9.4, 2, 0], { id: 'l2', n2: 2, req: 'ra' }); rt.push({ to: K.pre + 'l2', j: 3, tol: 1.0 }); extra('rs0x', X, 9, 13.6, 'rcr'); ent('heart', 'rs0a', [9.6, 1.6, -6.6], {});
        return { entry: { b: 'g13rs0a', l: [-10.6, 1.1, 0] }, fw: [1, 0, 0], rt };
      }

      const trip = K.trip;
      trip('g13m1', [placeA, placeB, placeC], { mech: ['cardrace', 'brickball', 'unscrew'], goal: 'cross', tribute: ['cards', 'raft', 'train', 'planet', 'colorcards', 'blocks', 'puff', 'hop', 'drop', 'sports', 'physics', 'gates', 'manabi', 'escape', 'orchestra', 'neji', 'maze', 'hole', 'fit', 'trade', 'sudoku', 'reversi', 'shogi', 'mahjong', 'crates'], name: T('ひまつぶしの たび', 'The Idle Hours Trip'), desc: T('ひまつぶし工房の ゲームを めぐる ながい たび。数カードで コマを すすめ、ブロックを くずし、ねじを はずそう', 'A long tour of our own games: race a piece with number cards, break bricks, and undo a board full of screws.'), par: 260 });
      trip('g13m2', [placeD, placeE, placeF], { mech: ['reversiclear', 'tilepairs', 'chessride'], goal: 'cross', tribute: [], name: T('ボードゲームの ウィング', 'The Board Game Wing'), desc: T('円ばんを はさんで 金に そろえ、牌の ペアを つなぎ、きしの コマに のって 王さまを とろう', 'Sandwich discs until all are gold, link matching tiles, and ride a knight to capture the king.') });
      trip('g13m3', [placeG, placeH, placeI], { mech: ['parkingjam', 'invadeline', 'popgopher'], goal: 'cross', tribute: [], name: T('アーケードの ウィング', 'The Arcade Wing'), desc: T('車の やねに のって 出口を あけ、おりてくる 星へいを うち、もぐらを 見わけて たたこう', 'Drive cars from their roofs to clear the exit, shoot down a marching formation, and bop only the right moles.') });
      trip('g13m4', [placeJ, placeK, placeL], { mech: ['codebreak', 'mergeslide', 'bartertown'], goal: 'cross', tribute: [], name: T('パズルと まちの ウィング', 'The Puzzle & Town Wing'), desc: T('色の あんごうを 見ぬき、数を よせて まぜ、町の みんなと とりかえっこ。じっくり かんがえよう', 'Crack a colour code, slide numbers together, and barter your way around town. Take your time and think.') });
      trip('g13m5', [placeN, placeO, placeZ], { kind: 'boss', shard: 'g13m5s', rev: 3, mech: ['watersort', 'jumprope', 'jankenking'], goal: 'boss', tribute: [], phaseNames: [T('王さまに かつ 手を だそう', 'Play the hand that beats him'), T('2かい つづけて かとう', 'Beat him twice in a row'), T('おなじ 手で あいこに しよう', 'Match his hand for a draw'), T('わざと まけよう', 'Lose on purpose'), T('しるしが 毎回 かわるよ', 'His request changes every time')], name: T('ボス ひまつぶしの おうさま', 'Boss: The Idle King'), desc: T('王さまと じゃんけん！ かつ・あいこ・わざと まける。いわれた とおりの 手の 台で スピンしよう。5かい', 'Play rock-paper-scissors with the king! Win, draw, or lose on purpose, just as he asks. Spin at the right hand. 5 hits.'), par: 260 });
      trip('g13hunt', [placeP, placeQ, placeR], { kind: 'hunt', mech: ['latintoys', 'starlines', 'toyfort'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('おもちゃを ならべ、4つ ならべで かち、とりでを まもろう。3つの あそびの おくに ルミが いるよ', 'Arrange the toys, win at four in a row, and defend a toy fort. A Lumi waits behind each game.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesPastime = api;
})(typeof window !== 'undefined' ? window : globalThis);
