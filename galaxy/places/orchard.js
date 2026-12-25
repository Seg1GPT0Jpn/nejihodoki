// ぐるぐる星わたり：g14 みのりの くだものえんの 場所。window.GalaxyPlacesOrchard
// ---------------------------------------------------------------------------------
// テーマは「みのり ＝ 落ちる・ころがる・そだつ」。設計は docs/galaxy-stage-plan.md。
//   m1 ナッツを なげて：a ころころの 坂 / b ナッツ なげ / c はちの ダンス
//   m2 とりいれの 日：d ゆらして うける / e かごの なぞ / f まるたの 川
//   m4 すいせい：j つるから つるへ
//   hunt：g からまった つる / h かかしの ゆびさす 先 / k どんぐりの てんびん
//   m3 ボス：p ひらひら おちる 葉 / q はじける さや / z いがぐり だいこうしゃく（実の なる 木）
//   x1（m2 から）：かかしの ひみつの 木
// 体（bodies）の id は 'g14' + 場所の 文字 + 's0' + 名前。しかけは orchard.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g14', T('みのりの くだものえん', 'Harvest Orchard'), 'orchard', { n1: [0.95, 0.55, 0.28], n2: [1.0, 0.86, 0.5], band: [0.35, 0.85, 0.35], sun: [0.75, 0.28, -0.55], sunc: [1, 0.8, 0.5], stars: 0.1 });
      b.d.deco = [{ dir: [0.6, 0.12, -0.8], r: 46, col: [1, 0.72, 0.35], ring: 0 }, { dir: [-0.7, 0.35, -0.5], r: 20, col: [0.95, 0.5, 0.35] }, { dir: [0.1, -0.4, 0.9], r: 30, col: [0.85, 0.8, 0.4] }];
      const K = WORLDS.kit({ b, g: 'g14', dir, rev: 3, surf: 'grass' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { surf: 'bark', gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); };
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.6, z), Object.assign({ h: [hx, 0.6, hz], rr: 0.3, surf: 'grass' }, o || {}));
      const gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2); ent('crystal', id, [0, 2, 0], { id: L }); };
      // 部屋を x へ ならべる：1つ とけると、つぎの 部屋への 切り株が うかんで くる
      const chain = (X, rt, L, sites) => { let x = 0; sites.forEach((s, i) => { const k = 'abcd'[i], cx = x + s.hx; if (i) { pt(L + 'i' + k, L + 's0' + k, [-s.hx + 1.5, 1.1, 0]); hop(rt, L + 'i' + k, 5, 1.3); cp(L + 's0' + k, [-s.hx + 1.3, 1.1, Math.min(2.6, s.hz - 1.2)], L + 'c' + k); } s.f(k, cx); x = cx + s.hx; if (i < sites.length - 1) { steps(X, rt, L, 'uvw'[i], [x + 2.5, x + 7.1], 0, 0, L + k); coinP([X(x + 2.5, 1.9, 0), X(x + 7.1, 1.9, 0)]); x += 9.6; } }); return x; };

      // ================== a：ころころの 坂（ナッツが とおるたびに 葉の むきが かわる） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], cx = 2.5, cy = 2.6; down(X(44, 8, 0), [66, 24, 24]);
        const site = (E, f0, goal) => { const R = f0.length, hx = (R * cy + 8.6) / 2, hz = Math.max(5, (goal.length * cx) / 2 + 1.4); return { hx, hz, f: (k, c) => { slab('as0' + k, X, c, 0, 0, hx, hz); const x0 = c - hx + 5.4; ent('ntr', null, X(x0, 0.4, 0), { id: 'nt' + k, o: r3(X(x0, 0, 0)), E, f0, goal, cx, cy, pads: Array.from({ length: E }, (_, j) => r3(X(x0 - 2.5, 0.5, (j - (E - 1) / 2) * cx))), rs: r3(X(c - hx + 1.6, 0.5, -hz + 1.5)), fl: 'a' + k }); rt.push({ sorter: K.pre + 'nt' + k, fl: 'a' + k, max: 7200 }); } }; };
        const A = site(2, [[1, 1], [0, 0, 0]], [0, 1, 2, 0]), B = site(2, [[0, 0], [0, 0, 0], [1, 0, 1, 1]], [0, 2, 1, 1, 1]), C = site(3, [[0, 1, 1], [1, 0, 0, 1], [0, 1, 1, 1, 0]], [0, 1, 1, 2, 2, 0]); const L = chain(X, rt, 'a', [A, B, C]);
        const bx = 2 * A.hx + 9.6 + B.hx; gem('as0x', X, bx, 0, B.hz + 6.2, 'acr'); ent('heart', 'as0b', [-B.hx + 1.6, 1.6, -B.hz + 3.4], {}); foe('as0b', [B.hx - 3, 1.2, B.hz - 1.6], 'grub', { w: 0.5, c: [B.hx - 4, 1.2, B.hz - 1.6] }); foe('as0c', [C.hx - 3, 1.2, -C.hz + 1.6], 'grub', { w: 0.5, c: [C.hx - 4, 1.2, -C.hz + 1.6] }); for (let i = 0; i < 6; i++) coinP([X(bx - 5 + i * 2, 1.4, -B.hz + 0.8)]); void L;
        return { entry: { b: 'g14as0a', l: [-A.hx + 1.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('as0c', [C.hx - 1.8, 1.2, 0], 'aL', 'ac') };
      }

      // ================== b：ナッツ なげ（とぶ みちは いつも おなじ。立つ 場所を えらぶ） ==================
      function placeB() {
        const X = at([190, 0, 0]), rt = []; down(X(40, 6, 0), [66, 26, 30]);
        const site = (tg, wall) => ({ hx: 6, hz: 7, f: (k, c) => { slab('bs0' + k, X, c, 0, 0, 6, 7); [-3.6, 0, 3.6].forEach((z, i) => ent('nut', 'bs0' + k, [-4.4, 1.3, z], { id: 'bn' + k + i })); ent('nth', null, X(c, 1, 0), { id: 'th' + k, o: r3(X(c, 0, 0)), hx: 6, hz: 7, tg: tg.map(g => Object.assign({}, g, { p: r3(X(c + g.p[0], g.p[1], g.p[2])) })), fl: 'b' + k }); (wall || []).forEach((w, i) => body('bs0' + k + 'w' + i, 'b', X(c + w[0], 0.95, w[2]), { h: [0.5, 0.95, w[3]], rr: 0.2, surf: 'bark', g: 0, cv: 1 })); rt.push({ sling: K.pre + 'th' + k, fl: 'b' + k, max: 7200 }); } });
        const L = chain(X, rt, 'b', [site([{ p: [12, 0.4, -5.4] }, { p: [16.5, -4.4, 0] }, { p: [8.6, 2.0, 5.6] }]), site([{ p: [13, 0.2, -5], a: [0, 0, 3], T: 4.6 }, { p: [15, -3, 4.6], a: [0, 0, 3], T: 5.4 }, { p: [9.4, 1.2, 0.6] }], [[4.6, 0, 0.6, 2.2]]), site([0, 1, 2].map(i => ({ p: [14.5, -1.8, -3], w: 3, T: 9, ph: i * PI * 2 / 3 })).concat([{ p: [11.4, 1.4, 5.6], a: [0, 1.4, 0], T: 4 }]), [[4.6, 0, -3, 2.4]])]); void L;
        gem('bs0x', X, 6, 0, 13.2, 'bcr'); ent('heart', 'bs0b', [-4.6, 1.6, -5.6], {}); foe('bs0b', [1, 1.2, -5], 'donguri', { w: 0.4, c: [0.4, 1.2, -4.6], hop: { T: 2.6, h: 1.2 } }); coinR('bs0c', 8, 5.2, 1.2);
        return { entry: { b: 'g14bs0a', l: [-3.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('bs0c', [4.4, 1.2, 5.4], 'bL', 'bc') };
      }

      // ================== c：はちの ダンス（かたむき＝お日さまからの むき、ふるえた 数＝とおさ） ==================
      function placeC() {
        const X = at([350, 0, 0]), rt = []; down(X(18, 8, 0), [40, 26, 26]);
        const disc = (n, x, rd) => { isl('cs0' + n, X(x, -1, 0), 13.2); ent('bee', null, X(x, 1, 0), { id: 'be' + n, o: r3(X(x, 0, 0)), rd, fl: 'c' + n }); body('cs0' + n + 'h', 'p', X(x, 0.9, 0), { r: 0.42, hl: 0.9, surf: 'bark', g: 0, cv: 1 }); rt.push({ nectar: K.pre + 'be' + n, fl: 'c' + n, max: 7200 }); };
        disc('a', 0, [{ d: 0, n: 2, s: 0 }, { d: 2, n: 1, s: 0 }, { d: 7, n: 3, s: 0 }, { d: 5, n: 2, s: 0 }]); steps(X, rt, 'c', 'u', [15.6, 20.2], 0, 0, 'ca'); pt('cb', 'cs0b', [-11.8, 1.5, 0]); hop(rt, 'cb', 5, 1.3); cp('cs0b', [-11.6, 1.5, 2.6], 'ccb');
        disc('b', 36, [{ d: 4, n: 2, s: 2 }, { d: 1, n: 3, s: 6 }, { d: 6, n: 1, s: 3 }, { d: 3, n: 3, s: 0, mv: 46 }]);
        gem('cs0x', X, 18, 0, 12, 'ccr'); ent('heart', 'cs0b', [0, 2, -12], {}); foe('cs0b', [6, 1.6, 9.4], 'grub', { w: 0.4, c: [5, 1.6, 9.4] }); foe('cs0a', [-6, 1.6, 9.4], 'grub', { w: -0.4, c: [-5, 1.6, 9.4] }); ent('shard', 'cs0b', [2.6, 2.4, 0], { id: 's', req: 'cb' });
        return { entry: { b: 'g14cs0a', l: [-11.4, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：ゆらして うける（ひくい 実から じゅんに おちる） ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], R = 9.4; down(X(52, 10, 0), [74, 30, 24]);
        const site = (tr, fr, v) => ({ hx: R, hz: R, f: (k, c) => { isl('ds0' + k, X(c, -1, 0), R, {}); body('ds0' + k + 't', 'p', X(c + tr[0], 4, tr[1]), { r: 0.75, hl: 4, surf: 'bark', g: 0, cv: 1 }); ent('hvs', null, X(c, 1, 0), { id: 'hv' + k, o: r3(X(c, 0, 0)), tr, fr, v, fl: 'd' + k }); rt.push({ harvest: K.pre + 'hv' + k, fl: 'd' + k, max: 7200 }); } });
        const L = chain(X, rt, 'd', [site([0, 0], [{ p: [-3.4, 3.2], h: 6 }, { p: [4.6, 3], h: 10.5 }, { p: [2.4, -5.4], h: 15.5 }], 3.6), site([0, 0], [{ p: [-4.6, 0], h: 5.4 }, { p: [-3.4, 5], h: 8.6 }, { p: [3.6, 5.6], h: 12.4 }, { p: [6.4, -1], h: 15.8 }, { p: [1.6, -6], h: 19.4 }, { p: [0.4, 6.4], h: 10.4, k: 1 }, { p: [5.8, 2.6], h: 13.4, k: 1 }], 3.6), site([0, 0], [{ p: [3, 0], h: 5 }, { p: [-3.4, -3], h: 9.4 }, { p: [-6.4, 1.4], h: 12 }, { p: [-1, 5.6], h: 15.6 }, { p: [5.6, 4], h: 19.2 }, { p: [4.6, -5], h: 23.4 }, { p: [-1, -4.4], h: 10.6, k: 1 }, { p: [-3.6, 4], h: 14, k: 1 }, { p: [6.6, -0.6], h: 21.2, k: 1 }], 3.7), site([-3, 0], [{ p: [-6, -2.6], h: 5.4 }, { p: [-3.6, 5.4], h: 9.6 }, { p: [1.4, 6.6], h: 12.4 }, { p: [6, 3], h: 15.4 }, { p: [1.6, -1], h: 18.6 }, { p: [3, -6.4], h: 21.6 }, { p: [-3.4, -5.6], h: 25 }, { p: [-6, 2.4], h: 8, k: 1 }, { p: [4, 5], h: 13.6, k: 1 }, { p: [4.4, 0.8], h: 17.6, k: 1 }, { p: [0, -6.4], h: 23.4, k: 1 }], 3.8)]); void L;
        gem('ds0x', X, 14, 0, 12, 'dcr'); ent('heart', 'ds0b', [-2, 2, -8], {});
        return { entry: { b: 'g14ds0a', l: [-7.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ds0d', [7.6, 1.6, 0], 'dL', 'dd') };
      }

      // ================== e：かごの なぞ（木 1本に かごが 1つ、かごどうしは となりあわない） ==================
      function placeE() {
        const X = at([230, 0, 0]), rt = [], c = 2.7; down(X(52, 8, 0), [76, 24, 24]);
        const site = (map, Rw, C) => { const N = map.length, h = N * c / 2 + 1.9; return { hx: h, hz: h, f: (k, x) => { slab('es0' + k, X, x, 0, 0, h, h); ent('tnt', null, X(x, 1, 0), { id: 'te' + k, o: r3(X(x, 0, 0)), c, nx: N, nz: N, map, R: Rw, C, fl: 'e' + k }); map.forEach((r, z) => [...r].forEach((q, a) => { if (q === 'T') body('es0' + k + 't' + a + z, 'p', X(x + (a - (N - 1) / 2) * c, 0.9, (z - (N - 1) / 2) * c), { r: 0.42, hl: 0.9, surf: 'bark', g: 0, cv: 1 }); })); rt.push({ tents: K.pre + 'te' + k, fl: 'e' + k, max: 7200 }); } }; };
        const S1 = site(['....', 'T..T', '..T.', '....'], [1, 1, 1, 0], [0, 1, 0, 2]), S2 = site(['....T', '.T...', '..T..', 'T....', '..T..'], [1, 1, 1, 1, 1], [1, 1, 0, 3, 0]), S3 = site(['...T..', 'T.....', '..T.T.', 'T.....', '..T..T', '......'], [2, 1, 1, 1, 2, 0], [2, 0, 2, 0, 2, 1]), S4 = site(['.......', '.T.....', 'T...T.T', '.T...T.', '....T..', '.T.TT..', '.......'], [0, 4, 0, 3, 0, 2, 1], [2, 0, 2, 1, 2, 1, 2]); chain(X, rt, 'e', [S1, S2, S3, S4]);
        gem('es0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, S2.hz + 6, 'ecr'); ent('heart', 'es0b', [-S2.hx + 1.4, 1.6, -4], {});
        return { entry: { b: 'g14es0a', l: [-S1.hx + 1.2, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('es0d', [S4.hx - 1.4, 1.2, 0], 'eL', 'ed') };
      }

      // ================== f：まるたの 川（ながれる まるたを のりついで わたる） ==================
      let xo = null;
      function placeF() {
        const X = at([450, 0, 0]), rt = [], W = 13, g = 3.3; down(X(68, 6, 0), [90, 22, 30]); let x = 0, i = 0; isl('fs0a', X(0, -1, 0), 3.6);
        const river = (n, ln, r) => { const x0 = x + (i ? 3.4 : 3.6) + 1.5; ent('lgr', null, X(x0, 0, 0), { id: 'lg' + n, o: r3(X(x0, -0.5, 0)), g, ln: ln.map((l, k) => Object.assign({ x: k * g, W }, l)) }); ln.forEach((l, k) => l.zs.forEach((z, a) => body('fs0' + n + k + 'l' + a, 'b', X(x0 + k * g, -0.5, z), { h: [0.95, 0.5, l.hl], rr: 0.4, surf: 'bark', nv: 1, cv: 1, mg: { k: 'lgr', e: K.pre + 'lg' + n, n: k, a } }))); const nx = x0 + (ln.length - 1) * g + 1.5 + r; isl('fs0' + 'abcde'[++i], X(nx, -1, 0), r); pt('f' + n, 'fs0' + 'abcde'[i], [0, 1.5, 0]); rt.push({ ford: K.pre + 'lg' + n, to: 'f' + n }); if (i < 4) cp('fs0' + 'abcde'[i], [0.8, 1.5, -1.4], 'fc' + n); x = nx; };
        river('u', [{ v: 2.2, zs: [-10, -1, 8], hl: 3 }, { v: -2.4, zs: [-9, 0, 9], hl: 2.8 }, { v: 2.8, zs: [-6, 4], hl: 3 }], 3.4);
        river('v', [{ v: -2.8, zs: [-9, 0, 9], hl: 2.6 }, { v: 3.2, zs: [-11, -2, 7], hl: 2.4 }, { v: -2.2, zs: [-6, 6], hl: 2.4 }, { v: 3.6, zs: [-9, 0, 9], hl: 2.4 }, { v: -3, zs: [-4, 9], hl: 2.6 }], 3.4);
        river('w', [{ v: 2.6, zs: [-9, 0, 9], hl: 2.4, dp: 5 }, { v: -3.4, zs: [-9, 0, 9], hl: 2.3 }, { v: 3, zs: [-7, 6], hl: 2.4 }, { v: -2.4, zs: [-9, 0, 9], hl: 2.3, dp: 4.6, ph: 0.4 }, { v: 3.8, zs: [-9, 0, 9], hl: 2.2 }, { v: -3.2, zs: [-6, 7], hl: 2.4 }, { v: 2.8, zs: [-9, 0, 9], hl: 2.3, dp: 5.4, ph: 0.2 }], 3.4);
        river('x', [{ v: -3.4, zs: [-9, 0, 9], hl: 2.2 }, { v: 2.4, zs: [-7, 5], hl: 2.6, dp: 4.4 }, { v: 3.6, zs: [-9, 0, 9], hl: 2.2 }, { v: -2.6, zs: [-7, 6], hl: 2.4, dp: 5, ph: 0.5 }, { v: -3.8, zs: [-9, 0, 9], hl: 2.2 }, { v: 3.2, zs: [-9, 0, 9], hl: 2.2 }, { v: -2.4, zs: [-6, 7], hl: 2.6 }, { v: 3.4, zs: [-9, 0, 9], hl: 2.2 }, { v: -2.8, zs: [-9, 0, 9], hl: 2.4 }], 4);
        gem('fs0x', X, 20.5, 0.6, -7.6, 'fcr'); ent('heart', 'fs0b', [-1.4, 2, 1.6], {}); coinR('fs0e', 6, 2.8, 1.5); ent('shard', 'fs0e', [0, 2.4, 0], { id: 's' });
        return { entry: { b: 'g14fs0a', l: [-1.8, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== p：ひらひら おちる 葉（ゆれる みちを 読んで、岸へ のりうつる） ==================
      function placeP() {
        const X = at([0, 0, 0]), rt = [], AX = 4.4; down(X(84, -46, 0), [110, 74, 24]); let x = 0, y = 0, i = 0; isl('ps0a', X(0, -1, 0), 3.4);
        // 葉の みち：yi で 左はし、yo で 右はし。k は あいだに いくつ ゆれるか
        const flow = (id, cx, yi, yo, n, o) => { const H = 26, y1 = yi + 5, y0 = y1 - H, ui = (y1 - yi) / H, uo = (y1 - yo) / H, wv = (n + 0.5) / (uo - ui), p0 = 0.75 - wv * ui, m = (o && o.m) || 5; ent('lfd', null, X(cx, yi, 0), Object.assign({ id: 'lf' + id, o: r3(X(cx, 0, 0)), wx: AX, wz: 0, y1, y0, wv, p0, T: 15, nn: m }, o)); for (let j = 0; j < m; j++) body('ps0' + id + 'f' + j, 'y', X(cx, y1, 0), { r: 1.75, hh: 0.2, rr: 0.15, surf: 'grass', nv: 1, cv: 1, mg: { k: 'lfd', e: K.pre + 'lf' + id, n: j } }); };
        const stage = (n, drop, sw) => { const L = 'uvwx'[n], cs = []; let cx = x + 3.4 + 2.2 + AX; sw.forEach((q, j) => { const yi = y - 0.6 - drop * j, yo = yi - drop; flow(L + j, cx, yi, yo, q, {}); cs.push([cx, yo]); rt.push({ drift: K.pre + 'lf' + L + j, y: yo, to: j < sw.length - 1 ? K.pre + 'lf' + L + (j + 1) : 'p' + L }); cx += AX * 2 + 4.0; }); x = cx - 4.0 - AX * 2 + AX + 2.2 + 3.4; y -= drop * sw.length; isl('ps0' + 'abcde'[++i], X(x, y - 1, 0), 3.4); pt('p' + L, 'ps0' + 'abcde'[i], [0, 1.5, 0]); if (i < 4) cp('ps0' + 'abcde'[i], [0.8, 1.5, -1.5], 'pc' + L); coinP([X(cs[0][0], cs[0][1] + 6.6, 2.15), X(cs[0][0] + 1.6, cs[0][1] + 5.2, 2.15), X(cs[0][0] + 3.2, cs[0][1] + 3.6, 2.15)]); };
        stage(0, 11, [0]); stage(1, 10.4, [1, 0]); stage(2, 10.4, [0, 1]); stage(3, 10.4, [1, 1, 0]);
        gem('ps0x', X, 8, -16.4, 7.4, 'pcr'); ent('heart', 'ps0c', [-1.6, 2, 1.6], {});
        return { entry: { b: 'g14ps0a', l: [-1.8, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ps0e', [1.6, 1.6, 0], 'pL') };
      }

      // ================== q：はじける さや（1かい はじくだけで、ぜんぶ はじけさせる） ==================
      function placeQ() {
        const X = at([290, 0, 0]), rt = [], c = 3.1; down(X(50, 8, 0), [76, 24, 24]); const P = s => s.split(' ').map(q => { const [a, d, t] = q.split(':'); return Object.assign({ x: +a[0], z: +a[1], d: [...d].map(Number) }, t ? { tn: 1 } : {}); });
        const site = (nx, nz, pd) => ({ hx: nx * c / 2 + 1.7, hz: nz * c / 2 + 1.5, f: (k, x) => { slab('qs0' + k, X, x, 0, 0, nx * c / 2 + 1.7, nz * c / 2 + 1.5); ent('pod', null, X(x, 1, 0), { id: 'pd' + k, o: r3(X(x, 0, 0)), c, nx, nz, pd, fl: 'q' + k }); rt.push({ popall: K.pre + 'pd' + k, fl: 'q' + k, max: 7200 }); } });
        const S1 = site(4, 3, P('10:1 02:3 31:3 11:01 12:2 01:0')), S0 = site(5, 4, P('01:3 23:0 43:3 00:0 40:2 42:3 20:01 33:0')), S2 = site(5, 4, P('21:3:t 02:3 43:2 11:3 42:1 03:3 10:0 22:02 01:0')), S3 = site(6, 5, P('40:1 04:0 43:2 21:0 54:1 14:1 03:1:t 32:1 31:2 34:31:t 24:3 41:1 02:01')); chain(X, rt, 'q', [S1, S0, S2, S3]);
        gem('qs0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, S2.hz + 6, 'qcr'); ent('heart', 'qs0d', [-S3.hx + 1.4, 1.6, -5], {});
        return { entry: { b: 'g14qs0a', l: [-S1.hx + 1.2, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('qs0d', [S3.hx - 1.3, 1.2, 0], 'qL', 'qd') };
      }

      // ================== z：いがぐり だいこうしゃく（とっしんを 木に ぶつけて、実を おとさせる） ==================
      function placeZ() {
        const X = at([560, 0, 0]), rt = [], P = 'zs0p', N = 5; down(X(0, 6, 0), [40, 46, 40]); body(P, 'y', X(0, 0, 0), { r: 15.5, hh: 1.7, rr: 0.8, surf: 'bark' }); body('zs0u', 's', X(0, -10.5, 0), { r: 9.4, surf: 'grass', g: 0, gr: 4 });
        for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * PI * 2, u = [cosD(a), sinD(a)]; body('zs0t' + i, 'p', X(u[0] * 9.6, 2.2, u[1] * 9.6), { r: 0.45, hl: 0.5, surf: 'bark', g: 0, cv: 1 }); ent('btr', P, [u[0] * 9.6, 2.4, u[1] * 9.6], { id: 'bt' + i, fg: 'bn' + i, nt: K.pre + 'bk' + i }); ent('nut', P, [u[0] * 7.6, 2.4, u[1] * 7.6], { id: 'bk' + i, req: 'bn' + i }); }
        for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; body('zs0r' + i, 'b', X(cosD(a) * 14.4, 1.8, sinD(a) * 14.4), { h: [0.9, 0.45 + (i % 3) * 0.15, 0.9], rr: 0.3, surf: 'moss', g: 0, gr: 4, cv: 1 }); }
        ent('boss', P, [0, 1.7, -5], { id: 'boss', rad: 1.7, flat: 1, rim: 12, charge: 2, toss: 2, armor: 3, trees: 1, cam: 1, gap: 0.7, hp: 4, spd: 0.42, rs: 10, stun: 5.8, look: 'nutking' }); ent('heart', P, [0, 2.8, 12.6], {}); ent('heart', P, [0, 2.8, -12.6], {}); ent('heart', P, [-12.6, 2.8, 0], {}); coinR(P, 8, 5.4, 2.8);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.8, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g14' + P, l: [0, 2.2, 11.4] }, rt, last: K.pre + 's' };
      }

      // ================== j：つるから つるへ（つかまって、ジャンプで はなす） ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], Lg = 7.4, A = 0.75, s = 12.8; let x = 0, y = 0, n = 0, v = 0; down(X(110, 6, 0), [140, 34, 30]); isl('js0i0', X(0, -1, 0), 3.4); let i = 0;
        const run = (m, dy, dz) => { let ax = x + 3.4 + 1.2 + 5.0, z = 0; for (let k = 0; k < m; k++) { const o = r3(X(ax, y + 7.2 + dy * k, z)), id = 'vs' + v++; ent('vsw', null, o, { id, o, Lg, A, T: 3.4, ph: k * 2.4, d: [1, 0] }); [-0.62, -0.2, 0.2, 0.62].forEach(a => ent('orb', null, [o[0] + sinD(a) * (Lg - 0.3), o[1] - cosD(a) * (Lg - 0.3), o[2]], { id: 'o' + (++n), rad: 1.7 })); body('js0' + id + 'k', 'y', add(o, [0, 0.6, 0]), { r: 0.9, hh: 0.4, rr: 0.35, gr: 7.4, cv: 1, surf: 'bark' }); rt.push({ swing: K.pre + id, nx: k < m - 1 ? K.pre + 'vs' + v : null, to: 'j' + (i + 1), orb: [n - 3, n] }); ax += s; } x = ax - s + 5 + 6.4 + 1.2; y += dy * (m - 1); i++; isl('js0i' + i, X(x, y - 1, 0), 4); pt('j' + i, 'js0i' + i, [0, 1.5, 0]); void dz; };
        run(2, 0); cp('js0i1', [0.8, 1.5, -1.6], 'jc1'); run(3, 0.6); cp('js0i2', [0.8, 1.5, -1.6], 'jc2'); run(4, -0.8); cp('js0i3', [0.8, 1.5, -1.6], 'jc3'); run(4, 0.5);
        ent('shard', 'js0i4', [0, 2.6, 0], { id: 's', req: 'orbs' }); ent('crystal', 'js0i1', [2, 2, 2], { id: 'jcr' }); ent('heart', 'js0i2', [-2, 2, 0], {});
        return { entry: { b: 'g14js0i0', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：からまった つる（どの つるが ルミに つながって いる？） ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = [], P = 'gs0p', W = 15; down(X(4, 8, 0), [30, 26, 26]); slab(P, X, 4, 0, 0, 12.5, 7.6);
        ent('tng', null, X(-3.4, 1, 0), { id: 'tg', o: r3(X(-3.4, 0, 0)), W, c: 2.5, fl: 'gg', rd: [{ n: 3, sw: [0, 1, 0, 1, 1], g: 2 }, { n: 4, sw: [1, 0, 2, 1, 0, 2, 1, 2], g: 0 }, { n: 5, sw: [1, 3, 0, 2, 1, 3, 2, 0, 1], g: 1 }, { n: 5, sw: [0, 2, 1, 3, 2, 0, 3, 1, 2, 1, 3, 0], g: 3 }, { n: 6, sw: [2, 0, 4, 1, 3, 2, 0, 4, 3, 1, 2, 4, 0, 3], g: 1 }] }); rt.push({ untie: K.pre + 'tg', fl: 'gg', max: 7200 }); ent('lumi', P, [-3, 1.6, 0], { id: 'l0', n2: 0, req: 'gg' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 });
        gem('gs0x', X, 4, 0, -13, 'gcr'); ent('heart', P, [-11, 1.6, 5.6], {}); foe(P, [8, 1.2, 6.4], 'grub', { w: 0.4, c: [7, 1.2, 6.4] });
        return { entry: { b: 'g14' + P, l: [-10.6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch(P, [-11, 1.2, -5.8], 'gL', 'gg') };
      }

      // ================== h：かかしの ゆびさす 先（線の まじわる ところ） ==================
      function placeH() {
        const X = at([160, 0, 0]), rt = [], P = 'hs0p', N = 7, c = 2.5; down(X(0, 8, 0), [30, 26, 30]); slab(P, X, 0, 0, 0, N * c / 2 + 3.4, N * c / 2 + 3.4);
        ent('crw', null, X(0, 1, 0), { id: 'cw', o: r3(X(0, 0, 0)), c, nx: N, nz: N, fl: 'hh', rd: [{ g: [4, 2], cr: [{ p: [-1, 2], w: [4, 2] }, { p: [4, 7], w: [4, 2] }] }, { g: [2, 5], cr: [{ p: [-1, 3.5], w: [2, 5] }, { p: [6, -1], w: [2, 5] }] }, { g: [6, 6], cr: [{ p: [-1, 6], w: [6, 6] }, { p: [6, -1], w: [6, 6] }, { p: [-1, 0], w: [4, 4], lie: 1 }] }, { g: [1, 4], cr: [{ p: [-1, 4], w: [1, 4] }, { p: [1, -1], w: [1, 4] }, { p: [7, 2], w: [5, 1], lie: 1 }] }, { g: [5, 1], cr: [{ p: [-1, 5.5], w: [5, 1] }, { p: [2, -1], w: [2, 5], lie: 1 }, { p: [7, 4], w: [5, 1] }, { p: [0, 7], w: [3, 3], lie: 1 }] }] }); rt.push({ search: K.pre + 'cw', fl: 'hh', max: 7200 });
        ent('lumi', P, [(5 - 3) * c, 2, (1 - 3) * c], { id: 'l1', n2: 1, req: 'hh' }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); gem('hs0x', X, 0, 0, 17, 'hcr'); ent('heart', P, [-10.6, 1.6, -10.6], {});
        return { entry: { b: 'g14' + P, l: [-10.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch(P, [10.4, 1.2, 10.4], 'hL', 'hh') };
      }

      // ================== k：どんぐりの てんびん（1つだけ おもい どんぐり） ==================
      function placeK() {
        const X = at([320, 0, 0]), rt = [], P = 'ks0p'; down(X(0, 8, 0), [30, 26, 26]); slab(P, X, 0, 0, 0, 8.6, 9);
        ent('wgh', null, X(0, 1, 0), { id: 'wg', o: r3(X(-3.4, 0.5, 0)), rd: [{ n: 3, hv: 2 }, { n: 5, hv: 1 }, { n: 9, hv: 4 }], pan: [r3(X(4.9, 0.5, -3.4)), r3(X(4.9, 0.5, 3.4))], fl: 'kk' }); rt.push({ weigh: K.pre + 'wg', fl: 'kk', max: 7200 });
        ent('lumi', P, [-3.4, 1.8, 1], { id: 'l2', n2: 2, req: 'kk' }); gem('ks0x', X, 0, 0, 14.6, 'kcr'); ent('heart', P, [6.8, 1.6, 0], {}); foe(P, [-6.8, 1.2, -7], 'donguri', { w: 0.4, c: [-6, 1.2, -7], hop: { T: 2.6, h: 1.2 } });
        return { entry: { b: 'g14' + P, l: [-7.4, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      // 道の わきの てき（この 銀河だけの すがた。通りみちには いない）
      [['ds0a', [-3.4, 1.7, -4.9], 'burr', { w: 0.7, dash: { T: 2.6, d: 0.5 } }], ['es0c', [0.4, 1.3, 8.2], 'burr', { w: -0.7, dash: { T: 2.6, d: 0.5 } }], ['qs0c', [-1.2, 1.3, 6], 'burr', { w: 0.7, dash: { T: 2.6, d: 0.5 } }], ['hs0p', [-9.4, 1.3, 9.5], 'burr', { w: 0.7, dash: { T: 2.6, d: 0.5 } }]].forEach(([p, q, look, o]) => foe(p, q, look, Object.assign({ c: [q[0] - 1.1, q[1], q[2]] }, o)));
      const trip = K.trip;
      trip('g14m1', [placeA, placeB, placeC], { mech: ['nutsort', 'nuttoss', 'beedance'], goal: 'cross', name: T('ナッツを なげて', 'Nut Toss'), desc: T('葉の むきを 読んで ナッツを ころがし、立つ 場所を えらんで かねに なげ、はちの ダンスから 花を さがそう', 'Read the flipping leaves to roll nuts home, pick the right spot to toss them at the bells, and let a dancing bee tell you which flower to find.') });
      trip('g14m2', [placeD, placeE, placeF], { mech: ['fruitfall', 'basketlogic', 'logford'], goal: 'cross', name: T('とりいれの 日', 'Harvest Day'), desc: T('木を ゆらして おちる 実を じゅんに うけ、かごの おき場所を 考えて、ながれる まるたを のりつごう', 'Shake the trees and catch the fruit in order, work out where every basket goes, then cross the river on drifting logs.') },
        { id: 'g14x1', after: 0, pl: 'g14ds0d', pos: [[7, 1.6, 4.4], [-7, 1.6, 4.4], [-7, 1.6, -4.4], [7, 1.6, -4.4]], o: [90, 60, -120], trig: 'torch', dz: -84, sec: { k: 'trunk', laps: 6, hh: 15, w: 3 }, name: T('かかしの ひみつの 木', 'The Scarecrow\'s Secret Tree'), desc: T('カカが だれにも 言わずに そだてた、いちばん 高い 木', 'The tallest tree of all, which Patch has been growing in secret.'), hint: T('実を うける 4つめの 島に、火の ない とうろうが 4つ', 'Four cold lanterns stand on the fourth fruit-catching isle') });
      trip('g14m3', [placeP, placeQ, placeZ], { kind: 'boss', shard: 'g14m3s', mech: ['leafdrift', 'podchain', 'nutking'], goal: 'boss', name: T('ボス いがぐり だいこうしゃく', 'Boss: Grand Duke Chestnut'), desc: T('おちる 葉を のりつぎ、さやを いっきに はじけさせよう。からは スピンでは われない。とっしんを 木に ぶつけて、おちた 実を なげろ！', 'Ride the drifting leaves and set off every pod at once. Spins bounce off his shell, so trick him into ramming a tree and throw the nut that falls.'), par: 260 });
      trip('g14m4', [placeJ], { kind: 'comet', mech: ['vineswing'], goal: 'comet', name: T('みのりの すいせい', 'Harvest Comet'), desc: T('つるに つかまり、いきおいよく はなして、空の かけらを ぜんぶ あつめよう', 'Grab a vine, let go at the top of the swing, and gather every orb in the sky.'), par: 100 });
      trip('g14hunt', [placeG, placeH, placeK], { kind: 'hunt', mech: ['tanglevine', 'scarecrow', 'acornscale'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('つるを 目で たどり、かかしの ゆびさす 先を 読み、てんびんで おもい どんぐりを 見つけよう', 'Trace the tangled vines, follow where the scarecrows point, and weigh out the one heavy acorn.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesOrchard = api;
})(typeof window !== 'undefined' ? window : globalThis);
