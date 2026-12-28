// ぐるぐる星わたり：g19 みかづき ロープウェイの 場所。window.GalaxyPlacesRopeway
// ---------------------------------------------------------------------------------
// テーマは「ロープと 糸」。設計は docs/galaxy-stage-plan.md。
//   m1 月から 月へ：a すべって はなす / b せんたくひもの かご / c ならんだ 月
//   m2 いちばん 高い 駅：d ビーズとおし / e つなわたり / f あやつり人形
//   m3 ボス：g つなひき / h ゴンドラの お客さん / z 月よいの ガ
//   m4 すいせい：j 三日月の つり手（スカーフで つかまる。この 銀河の もとからの わざ）
//   hunt：k うさぎを かこむ / l ロープを つかいきる / m くもの 糸
//   x1（m1 から）：ツムギの 見はりだい
// 体（bodies）の id は 'g19' + 場所の 文字 + 's0' + 名前。しかけは ropeway.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g19', T('みかづき ロープウェイ', 'Crescent Ropeway'), 'ropeway', { n1: [0.06, 0.12, 0.34], n2: [0.55, 0.66, 0.98], band: [0.2, 0.9, 0.4], sun: [-0.4, 0.7, -0.6], sunc: [0.78, 0.88, 1], stars: 1 });
      b.d.deco = [{ dir: [-0.55, 0.45, -0.7], r: 60, col: [0.85, 0.9, 1], ring: 0 }, { dir: [0.75, 0.1, -0.5], r: 14, col: [0.5, 0.6, 0.95] }];
      const K = WORLDS.kit({ b, g: 'g19', dir, rev: 3, surf: 'moonr' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.3, surf: 'roof' }, o || {})), gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2); ent('crystal', id, [0, 2, 0], { id: L }); };

      // ================== a：すべって はなす ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], O = [0, 0, 0], st = [], sl = 0.36, nest = (n, p, r) => body('as0n' + n, 'y', X(p[0], p[1] - 0.5, p[2]), { r: r || 2.5, hh: 0.5, rr: 0.25, surf: 'moonr', gr: 7, mg: { k: 'zpl', rw: K.pre + 'zp', n } }), line = (x, y, z, l) => [[x, y, z], [x + l, y - l * sl, z]];
        isl('as0p', X(0, -1, 0), 3); let d = [0, 0, 0]; const S = [[25, 0, 0, null], [27, 0, 1, [0, 0, 4.6]], [31, 1, 0, null], [33, 2, 1.3, [4.5, 0, 0]]];
        S.forEach(([dx, sw, w, a], n) => { const y = d[1] + 2.4, z = d[2], l = [line(d[0] + 1.4, y, z, sw ? 21 : dx + 9)], zz = [0, 2.8, 0]; for (let k = 1; k <= sw; k++) l.push(line(d[0] + 1.4 + (k === 1 ? 8 : 17), y - (k === 1 ? 8 : 17) * sl - 1.2 * k, z + zz[k], k === sw ? dx + 8 - (k === 1 ? 8 : 17) : 17)); const p = [d[0] + dx, y - dx * sl - 7 - sw, z + (sw ? zz[sw] : 0)]; st.push({ d: d.slice(), l, t: { p, a, w } }); nest(n, p); d = p; });
        ent('zpl', null, X(0, 1, 0), { id: 'zp', o: r3(X(0, 0, 0)), st, w: d[0] + 14, fl: 'aa' }); down(X(d[0] / 2, d[1] / 2, 0), [d[0] / 2 + 30, -d[1] / 2 + 30, 40]); void O; rt.push({ zipline: K.pre + 'zp', fl: 'aa', max: 9000 }); [0, 1, 2].forEach(n => cp('as0n' + n, [0, 1.2, 1.4], 'ac' + n)); coinP([X(9, -2.8, 0), X(13, -4.2, 0), X(17, -5.6, 0)]);
        gem('as0x', X, st[1].t.p[0], st[1].t.p[1], st[1].t.p[2] - 7, 'acr'); ent('heart', 'as0n2', [-1.4, 1.4, 0], {}); return { entry: { b: 'g19as0p', l: [-1.2, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('as0n3', [0, 1.4, 1.2], 'aL', 'aa') };
      }

      // ================== b：せんたくひもの かご ==================
      function placeB() {
        const X = at([0, 30, 190]), rt = [], LC = 3.4, zz = u => (u - 2.5) * LC; let x = 0; down(X(48, 8, 0), [80, 34, 30]);
        const S = [{ lp: [[5, 9], [9, 1], [1, 8]], wh: [[1, -1, 0], [-1, 1, 0], [0, 1, 1], [0, -1, -1]], z0: 3, z1: 3 }, { lp: [[6, 1], [5, 0], [0, 6], [7, 11]], wh: [[1, 1, 0, -1], [-1, -1, 0, 1], [0, 1, -1, 0], [0, -1, 1, 0]], z0: 3, z1: 4 }, { lp: [[1], [4], [4], [9]], wh: [[1, 0, -1, 1], [-1, 0, 1, -1], [1, 1, 0, 0], [-1, -1, 0, 0], [0, 0, 1, 1], [0, 0, -1, -1]], z0: 4, z1: 1 }];
        slab('bs0a', X, x - 8.5, 0, 0, 4, 8); S.forEach((s, n) => { const k = 'abc'[n], id = K.pre + 'ln' + k, o = r3(X(x, 0, 0)), L = s.lp.length, xl = 1 + (L - 1) * 4.4, wh = s.wh.map((d, j) => ({ x: s.wh.length > 4 ? -10.4 + 2.9 * (j % 2) : -8.5, z: s.wh.length > 4 ? (Math.floor(j / 2) - 1) * 4 : (j - 1.5) * 3, d }));
          slab('bs0' + k + 't', X, x - 3.2, -0.02, zz(s.z0), 1.5, 1.3, { surf: 'moonr' }); slab('bs0' + k + 'u', X, x + xl + 4.25, -0.02, zz(s.z1), 1.5, 1.3, { surf: 'moonr' }); s.lp.forEach((q, l) => q.forEach((_, j) => body('bs0' + k + l + '_' + j, 'b', X(x + 1 + l * 4.4, 0, zz(0)), { h: [1.25, 0.3, 1.25], rr: 0.12, surf: 'cloth', g: 0, gr: 3, mg: { k: 'lnd', rw: id, l, n: j } })));
          ent('lnd', null, X(x, 1, 0), { id: 'ln' + k, o, lp: s.lp, wh, z0: s.z0, z1: s.z1, x0: 1, s: 4.4, fl: 'b' + k }); rt.push({ laundry: id, fl: 'b' + k, max: 9000 }); const nx = x + xl + 5.75 + 4; slab('bs0' + 'bcd'[n], X, nx, 0, 0, 4, 8); if (n < 2) cp('bs0' + 'bcd'[n], [-2.6, 1.3, zz(s.z1)], 'bc' + n); K.pts['bp' + n] = r3(X(nx, 0.5, 0)); rt.push({ to: 'bp' + n, tol: 1.2 }); x = nx + 8.5; });
        gem('bs0x', X, S[0].lp.length * 4.4 + 7, 0, -12.4, 'bcr'); ent('heart', 'bs0c', [2, 1.8, 6], {}); return { entry: { b: 'g19bs0a', l: [-2.6, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('bs0d', [2, 1.4, 0], 'bL', 'bc') };
      }

      // ================== c：ならんだ 月 ==================
      function placeC() {
        const X = at([0, 30, 380]), rt = [], P = 'cs0p', n = 5, c = 2.7; down(X(0, 8, 0), [36, 32, 30]); slab(P, X, 0, 0, 4.4, 10.5, 1.7); slab('cs0q', X, -11.6, 0, 4.4, 2.6, 3.4); slab('cs0r', X, 11.8, 0, 4.4, 2.6, 3.4);
        for (let k = 0; k < n; k++) body('cs0m' + k, 'y', X((k - 2) * c, -0.4, 0), { r: 1.25, hh: 0.4, rr: 0.2, surf: 'moonr', g: 0, gr: 3, mg: { k: 'crm', rw: K.pre + 'cm', n: k } }); ent('crm', null, X(0, 1, 0), { id: 'cm', o: r3(X(0, 0, 0)), nm: n, c, len: 8, am: 0.72, w: 3.8, pl: [-9.4, 4.4], rd: [{ t: [4] }, { t: [3], g: 2 }, { t: [1], g: 0 }, { t: [2, 4], g: 1 }], fl: 'cc' });
        rt.push({ cradle: K.pre + 'cm', fl: 'cc', max: 9000 }); K.pts.cq = r3(X(11.6, 0.5, 4.4)); rt.push({ to: 'cq', tol: 1.2 }); gem('cs0x', X, -11.6, 0, -4, 'ccr'); ent('heart', 'cs0q', [-1.4, 1.8, 2], {}); ent('shard', 'cs0r', [1, 2, 0], { id: 's', req: 'cc' }); return { entry: { b: 'g19cs0q', l: [-1, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：ビーズとおし ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], P = 'ds0p'; down(X(0, 8, 0), [34, 26, 32]); slab(P, X, 0, 0, 0, 14.4, 11);
        ent('nkl', null, X(0, 1, 0), { id: 'nk', o: r3(X(0, 0, 0)), rd: [{ q: [0, 1, 2, 1, 0], to: [0, 0, 1, 2, 1] }, { q: [1, 0, 0, 2, 0, 1, 2], to: [2, 2, 0, 0, 1, 0, 1] }, { q: [1, 3, 1, 0, 1, 2], to: [1, 1, 0, 3, 2, 1], h: 1 }, { q: [2, 1, 1, 3, 2, 2, 2, 0], to: [2, 0, 2, 1, 3, 2, 2, 1], h: 1 }], fl: 'dd' });
        rt.push({ necklace: K.pre + 'nk', fl: 'dd', max: 9000 }); gem('ds0x', X, 0, 0, -16, 'dcr'); ent('heart', P, [-13, 1.8, 9], {}); return { entry: { b: 'g19' + P, l: [-12.6, 1.3, 9] }, fw: [1, 0, 0], rt, end: launch(P, [13, 1.4, 9], 'dL', 'dd') };
      }

      // ================== e：つなわたり ==================
      function placeE() {
        const X = at([0, 0, 180]), rt = [], id = K.pre + 'tr', st = []; let x = 0, y = 0; isl('es0a', X(0, -1, 0), 3);
        [{ l: 22, r: 5, z: [[5, 11, 1.1], [13, 19, -1.3]] }, { l: 24, r: 5.5, bd: [[4, 1], [10, -1], [15, 1], [18, 1]] }, { l: 26, r: 6, g: { T: 4.6, on: 1.5, F: 5.5 } }, { l: 28, r: 6.5, g: { T: 5.6, on: 1.4, F: 5.5 }, z: [[8, 16, 1]], bd: [[6, -1], [14, 1], [21, -1]] }].forEach((s, n) => { const a = [x + 2.6, y, 0], b = [x + 2.6 + s.l, y + s.r, 0]; st.push(Object.assign({}, s, { a, b, fl: 'e' + n })); x = b[0] + 2.6; y = b[1]; isl('es0' + 'bcde'[n], X(x, y - 1, 0), 3); if (n < 3) cp('es0' + 'bcde'[n], [0, 1.3, 1.4], 'ec' + (n + 1)); });
        down(X(x / 2, y / 2, 0), [x / 2 + 26, y / 2 + 26, 30]); ent('tro', null, X(0, 1, 0), { id: 'tr', o: r3(X(0, 0, 0)), w: x + 10, st, fl: 'ee' }); rt.push({ tightrope: id, fl: 'ee', max: 9000 });
        gem('es0x', X, st[1].a[0] - 2.6, st[1].a[1], -7, 'ecr'); ent('heart', 'es0c', [0, 1.8, -1.6], {}); return { entry: { b: 'g19es0a', l: [-1.2, 1.4, 0] }, fw: [1, 0, 0], rt, end: launch('es0e', [1, 1.4, 0], 'eL', 'ee') };
      }

      // ================== f：あやつり人形 ==================
      function placeF() {
        const X = at([0, 0, 360]), rt = [], P = 'fs0p'; down(X(0, 8, 0), [30, 26, 30]); isl(P, X(0, -1, 0), 10.5, { surf: 'roof' });
        ent('mrt', null, X(0, 1, 0), { id: 'mr', o: r3(X(0, 0, 0)), pd: [[-1.9, 4], [1.9, 4]], rd: [[[0, 1], [1, 1], [0, 2], [1, 1]], [[1, 2], [0, 1], [1, 3], [0, 2], [1, 1], [0, 3]], [[0, 2], [0, 1], [1, 3], [1, 2], [0, 3], [1, 1], [1, 3], [0, 2]]], fl: 'ff' }); rt.push({ puppet: K.pre + 'mr', fl: 'ff', max: 9000 });
        gem('fs0x', X, 0, 0, -15.6, 'fcr'); ent('heart', P, [-8.4, 2, 2], {}); ent('shard', P, [0, 2.2, 7.6], { id: 's', req: 'ff' }); return { entry: { b: 'g19' + P, l: [-6, 1.5, 6] }, fw: [0, 0, -1], rt, last: K.pre + 's' };
      }

      // ================== g：つなひき ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = [], P = 'gs0p'; down(X(0, 8, 0), [36, 26, 28]); slab(P, X, 0, 0, 0, 15, 5.4);
        ent('tgw', null, X(0, 1, 0), { id: 'tg', o: r3(X(-3, 0, 0)), g: 7.4, rv: [[['b', 1.7], ['w', 0.6], ['p', 1.2]], [['b', 1.2], ['w', 0.55], ['p', 1], ['b', 0.8], ['w', 0.5], ['p', 1.6]], [['b', 1.4], ['w', 0.5], ['p', 0.8], ['w', 0.45], ['p', 1.3], ['b', 1], ['w', 0.5], ['p', 1.8]]], fl: 'gg' }); rt.push({ tugrope: K.pre + 'tg', fl: 'gg', max: 9000 });
        gem('gs0x', X, 0, 0, -10.4, 'gcr'); ent('heart', P, [-13, 1.8, 3.6], {}); return { entry: { b: 'g19' + P, l: [-9, 1.3, 3] }, fw: [1, 0, 0], rt, end: launch(P, [-13, 1.4, -3.4], 'gL', 'gg') };
      }

      // ================== h：ゴンドラの お客さん ==================
      function placeH() {
        const X = at([0, 0, 160]), rt = [], n = 6, c = 7, id = K.pre + 'gd', xx = s => (s - 2.5) * c, R = [{ s: 4, p: [[3, 1], [3, 5]], m: 9 }, { s: 4, p: [[0, 4], [0, 4], [4, 5]], m: 11 }, { s: 3, p: [[4, 0], [0, 2], [1, 5], [1, 5], [5, 2]], m: 15 }]; down(X(0, 8, 0), [42, 28, 30]);
        for (let s = 0; s < n; s++) isl('hs0s' + s, X(xx(s), -1, -5), 2.2, { surf: 'roof' }); body('hs0g', 'b', X(xx(R[0].s), -0.4, 0), { h: [2.9, 0.4, 2], rr: 0.25, surf: 'cloth', g: 0, gr: 4, mg: { k: 'gdl', rw: id } }); isl('hs0p', X(xx(R[0].s), -1, 5.4), 2.6);
        ent('gdl', null, X(0, 1, 0), { id: 'gd', o: r3(X(0, 0, 0)), ns: n, c, h: [2.9, 2], rd: R, fl: 'hh' }); rt.push({ gondola: id, fl: 'hh', max: 9000 }); gem('hs0x', X, xx(R[0].s) + 7, 0, 7.4, 'hcr'); ent('heart', 'hs0p', [1.6, 1.8, 0], {}); return { entry: { b: 'g19hs0p', l: [0, 1.4, 1] }, fw: [0, 0, -1], rt, end: launch('hs0g', [0, 1.4, 0.6], 'hL', 'hh') };
      }

      // ================== z：月よいの ガ（ボス） ==================
      function placeZ() {
        const X = at([0, 0, 330]), rt = [], P = 'zs0p'; down(X(0, 8, 0), [36, 30, 36]); isl(P, X(0, -1.2, 0), 15, { hh: 1.2 });
        ent('boss', P, [0, 1.2, -5], { id: 'boss', rad: 1.7, flat: 1, rim: 11.4, cam: 1, ctr: 1, cool: 1, peg: 1, charge: 1, gap: 0.75, hp: 6, spd: 0.6, rs: 10.5, stun: 5.6, look: 'moonmoth' }); ent('snr', P, [0, 1, 0], { id: 'sn', lm: [PI / 2, PI / 2 + PI * 2 / 3, PI / 2 + PI * 4 / 3], ha: PI, R: 9.6, H: 9.6, y: 1.7, du: [5.4, 5, 4.6, 4.4, 4.2], sp: [5, 5.4, 5.8, 6.2, 6.6], nd: [1, 1, 2, 2, 2, 3] }); ent('heart', P, [0, 2.4, 13.6], {}); ent('heart', P, [0, 2.4, -13.6], {}); ent('heart', P, [-13.6, 2.4, 0], {}); coinR(P, 8, 6, 2.4);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.6, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g19' + P, l: [0, 1.8, 12] }, fw: [0, 0, -1], rt, last: K.pre + 's' };
      }

      // ================== j：三日月の つり手 ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], P = 'js0p', n = 12, R = 17, orbs = []; let q = 0; down(X(0, 12, 0), [44, 34, 44]); isl(P, X(0, -1, 0), 25); body('js0t', 'y', X(0, 1.4, 0), { r: 9, hh: 1.4, rr: 0.4, surf: 'roof', g: 0, gr: 3 });
        const orb = (a, r, y) => { q++; ent('orb', P, [cosD(a) * r, y + 1, sinD(a) * r], { id: 'o' + q, rad: 1.3 }); orbs.push(K.pre + 'o' + q); }, hk = []; for (let k = 0; k < n; k++) { const a = k / n * PI * 2, y = [7, 8.6, 10][k % 3]; ent('hook', P, [cosD(a) * R, y + 1, sinD(a) * R], { id: 'h' + k }); hk.push(K.pre + 'h' + k); orb(a, R, y - 1.6); orb(a + PI / n, R, y + 0.4); } for (let k = 0; k < 16; k++) orb((k + 0.5) / 16 * PI * 2, [R, R + 4, R - 4, R + 1][k % 4], 1.2);
        cp(P, [-R, 1.5, 0], 'jcp'); rt.push({ moonhooks: hk, orbs, max: 9000 }); ent('shard', P, [R, 2.4, 0], { id: 's', req: 'orbs' }); ent('heart', 'js0t', [0, 2.6, 0], {}); return { entry: { b: 'g19' + P, l: [R + 1, 1.5, -3] }, fw: [0, 0, 1], rt, last: K.pre + 's' };
      }

      // ================== k：うさぎを かこむ ==================
      function placeK() {
        const X = at([0, 0, 0]), rt = [], P = 'ks0p', w = (x, z, r, s, a) => ({ p: [x, z], w: 1, r, s, a }), d = (x, z, r, s, a) => Object.assign(w(x, z, r, s, a), { w: 0 }); down(X(0, 8, 0), [30, 26, 30]); isl(P, X(0, -1, 0), 13.6);
        ent('lso', null, X(0, 1, 0), { id: 'ls', o: r3(X(0, 0, 0)), R: 13, rd: [{ len: 34, it: [w(-4, -2), w(-1, 2), w(-5, 2.4), d(5, 0)] }, { len: 31, it: [w(3, -5), w(5.4, 0), w(1.6, -0.6), d(-1.8, -4), d(4.6, 4.2), d(-3, 2.4), d(8.6, -4)] }, { len: 34, it: [w(-4, 3, 1, 1.1, 0), w(0, 5, 1, -1.1, 1), w(-2.6, 7, 0.8, 1.1, 2), d(-7.6, 0.4, 1, 0.9, 0), d(4.6, 3, 1, -0.9, 1), d(-1, -1.6, 1.2, 0.8, 2)] }, { len: 36, it: [w(2, -4, 1, 1.2, 0), w(-3, -5, 1, 1.2, 2), w(-1, -8, 0.9, -1.2, 1), w(-0.6, -2.8, 0.8, -1.2, 3), d(6.6, -5, 1, 1, 0), d(-7.4, -5, 1, -1, 1), d(-1.6, 2, 1.4, 1, 2), d(4.6, 1.4, 1, -1, 0)] }], fl: 'kk' });
        rt.push({ lasso: K.pre + 'ls', fl: 'kk', max: 9000 }); ent('lumi', P, [0, 2, 0], { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', tol: 1.0 }); gem('ks0x', X, 0, 0, -18.6, 'kcr'); ent('heart', P, [-11.6, 2, 0], {}); return { entry: { b: 'g19' + P, l: [-11, 1.5, 3] }, fw: [1, 0, 0], rt, end: launch(P, [11.6, 1.6, 3], 'kL', 'kk') };
      }

      // ================== l：ロープを つかいきる ==================
      function placeL() {
        const X = at([0, 0, 130]), rt = [], P = 'ls0p'; down(X(0, 8, 0), [30, 24, 30]); slab(P, X, 0, 0, 0, 11, 9.4); const R = [{ pg: [[-7.5, 0], [2.1, -0.6], [-3.6, 3.9], [-2.3, -3.3], [5.4, -2.7], [7.5, 0]], eg: [[4, 5, 2], [1, 4, 3], [1, 3, 3], [1, 5, 4], [0, 2, 4], [0, 3, 4], [1, 2, 5], [2, 3, 5], [3, 4, 5]], k: 18 }, { pg: [[-7.5, 0], [-1.6, -2.7], [0.6, 5.2], [4.4, -0.3], [2.8, -4.1], [-4.8, 3.2], [-4.8, -6], [7.5, 0]], eg: [[3, 7, 2], [3, 4, 3], [0, 5, 3], [1, 6, 3], [1, 4, 3], [2, 5, 4], [4, 7, 4], [1, 3, 4], [0, 1, 4], [0, 6, 4], [2, 3, 4], [1, 5, 4], [4, 6, 5], [1, 2, 5]], k: 17 }, { pg: [[-7.5, 0], [-2.1, 0.4], [5.3, 0.4], [0.9, 4.9], [4.8, 5.2], [-4.5, -4.2], [1.7, -5.8], [7.5, 0]], eg: [[2, 7, 1], [3, 4, 3], [2, 4, 3], [0, 5, 3], [1, 5, 3], [1, 3, 4], [0, 1, 4], [4, 7, 4], [2, 3, 4], [5, 6, 4], [2, 6, 5], [1, 6, 5], [1, 2, 5], [6, 7, 5]], k: 20 }];
        ent('rpl', null, X(0, 1, 0), { id: 'rp', o: r3(X(0, 0, 0)), rd: R, fl: 'll' }); rt.push({ knots: K.pre + 'rp', fl: 'll', max: 9000 }); ent('lumi', P, [0, 2, 7.4], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', tol: 1.0 }); gem('ls0x', X, 0, 0, -14.4, 'lcr'); ent('heart', P, [-9.4, 1.8, -7.6], {}); return { entry: { b: 'g19' + P, l: [-9.6, 1.3, 5] }, fw: [1, 0, 0], rt, end: launch(P, [9.6, 1.4, 7], 'lL', 'll') };
      }

      // ================== m：くもの 糸 ==================
      function placeM() {
        const X = at([0, 0, 260]), rt = [], P = 'ms0p'; down(X(0, 8, 0), [30, 24, 30]); slab(P, X, 0, 0, 0, 10.4, 10.4); ent('wbp', null, X(0, 1, 0), { id: 'wb', o: r3(X(0.8, 0, -0.8)), c: 2.5, rd: [{ n: 4, h: [0, 4, 5, 6, 8] }, { n: 5, h: [0, 4, 10, 15, 20, 21, 23, 24] }, { n: 5, h: [3, 5, 8, 10, 11, 13, 20, 21, 23, 24] }], fl: 'mm' }); rt.push({ webpluck: K.pre + 'wb', fl: 'mm', max: 9000 });
        ent('lumi', P, [0, 2, 0], { id: 'l2', n2: 2, req: 'mm' }); gem('ms0x', X, 0, 0, -15.6, 'mcr'); ent('heart', P, [9, 1.8, -9], {}); return { entry: { b: 'g19' + P, l: [-9, 1.3, 9] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const trip = K.trip;
      trip('g19m1', [placeA, placeB, placeC], { mech: ['zipdrop', 'laundry', 'mooncradle'], goal: 'cross', name: T('月から 月へ', 'From Moon to Moon'), desc: T('ロープを すべって ちょうどの 所で 手を はなし、かごの 道を そろえ、月を ぶつけて むこうの 月を とばそう', 'Let go of the zip line at just the right spot, line up a path of baskets, and knock moons together to send the far one flying.') },
        { id: 'g19x1', after: 1, pl: 'g19bs0d', pos: [[-2, 1.4, -5.6], [-2, 1.4, 5.6]], o: [100, 56, 150], trig: 'button', dz: -30, sec: { k: 'hooktower', n: 7 }, name: T('ツムギの 見はりだい', 'Weft\'s Lookout'), desc: T('まごたちの 帰りを 待って、ツムギが まい晩 のぼった 塔', 'The tower Weft climbed each night to watch for her grandchildren.'), hint: T('かごの 道を わたりきった 屋根の りょうはしに、おせる いたが 2つ ある', 'There are two plates to press at either end of the last rooftop past the baskets') });
      trip('g19m2', [placeD, placeE, placeF], { mech: ['necklace', 'tightrope', 'marionette'], goal: 'cross', name: T('いちばん 高い 駅へ', 'The Highest Station'), desc: T('ビーズを 左右から 通して お手本を つくり、風の 中を つなわたりで のぼり、人形の 糸を あやつって かいだんを のぼらせよう', 'Thread beads from either end to match the pattern, climb the sky on swaying tightropes, and work a puppet\'s strings to walk it up the stairs.') });
      trip('g19m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g19m3s', mech: ['tugofwar', 'gondolas', 'mothsnare'], goal: 'boss', name: T('ボス 月よいの ガ', 'Boss: The Moonstruck Moth'), desc: T('あかりを ともして ガを さそい、とまって いる あいだに むかいの とっ手を まわして 糸で しばろう', 'Light a lamp to draw the moth in. While she rests on it, run to the handle across from it and pull the silk tight.'), par: 260 });
      trip('g19m4', [placeJ], { kind: 'comet', mech: ['moonhooks'], goal: 'comet', name: T('みかづきの すいせい', 'Crescent Comet'), desc: T('三日月の つり手に スカーフで つかまり、はなして とんで、かけらを あつめよう', 'Catch the hanging crescents with your scarf, let go to fly on, and gather the orbs.'), par: 100 });
      trip('g19hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['lasso', 'knotrope', 'webpluck'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('糸の 輪で 白い うさぎを かこみ、ロープを ちょうど つかいきり、くもの 糸を はじいて すずを さがそう', 'Loop a thread around the white rabbits, use a rope to its very last knot, and pluck a web to find the hidden bells.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesRopeway = api;
})(typeof window !== 'undefined' ? window : globalThis);
