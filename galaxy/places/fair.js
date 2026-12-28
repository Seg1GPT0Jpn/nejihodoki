// ぐるぐる星わたり：g21 はやまわり ゆうえんちの 場所。window.GalaxyPlacesFair
// ---------------------------------------------------------------------------------
// テーマは「とまらない 遊園地と えんにち」。設計は docs/galaxy-stage-plan.md。
//   m1 とまらない ゆうえんち：a コースターづくり / b かんらん車の つりあい / c 目が まわる カップ
//   m2 はじける ポップコーン：d ポップコーンの 床 / e 金魚すくい / f おてだま
//   m3 ボス：g ぶつける 車 / h いすとり / z メリーゴー
//   m4 すいせい：j 空中ブランコ
//   hunt：k ふうせん / l とおると まわる 門 / m 赤と 白の ちょうちん
//   x1（m1 から）：とじた ジェットコースター
// 体（bodies）の id は 'g21' + 場所の 文字 + 's0' + 名前。しかけは fair.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { r3 } = WORLDS.help, PI = Math.PI;
    function build() {
      const b = Builder('g21', T('はやまわり ゆうえんち', 'Overdrive Fairground'), 'fair', { n1: [0.30, 0.12, 0.42], n2: [1.0, 0.55, 0.62], band: [0.4, 0.7, 0.4], sun: [0.3, 0.5, -0.75], sunc: [1, 0.86, 0.8], stars: 0.6 });
      const K = WORLDS.kit({ b, g: 'g21', dir, rev: 3, surf: 'tent' }), { add, body, ent, coinR, down, launch, isl } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.3, surf: 'tent' }, o || {})), gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2); ent('crystal', id, [0, 2, 0], { id: L }); };
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3([l[0] - 1.1, l[1], l[2]]), look }, o || {}));

      // ================== a：コースターづくり ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], P = 'as0p'; down(X(0, 8, 0), [34, 26, 26]); slab(P, X, 0, 0, 3.4, 18, 4.6, { surf: 'stage' });
        ent('rcs', null, X(0, 1, 0), { id: 'cs', o: r3(X(0, 0, 0)), x1: 16.4, rd: [{e: 4, p: ['2', '4', '1', '3']}, {e: 3, p: ['5', '4', '1', '+', '3'], fx: []}, {e: 4, p: ['2', '1', 'o', '+', '5', '4'], fx: [0]}], fl: 'aa' }); rt.push({ coaster: K.pre + 'cs', fl: 'aa', max: 9000 });
        gem('as0x', X, 0, 0, 13, 'acr'); ent('heart', P, [-16, 1.8, 3], {}); foe(P, [15.4, 1.4, 2.4], 'popper', { w: 0.6, arm: 'hop', hop: { T: 1.6, h: 2 } }); return { entry: { b: 'g21' + P, l: [-15.6, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [16.6, 1.4, -1.6], 'aL', 'aa') };
      }

      // ================== b：かんらん車の つりあい ==================
      function placeB() {
        const X = at([0, 0, 190]), rt = [], P = 'bs0p'; down(X(0, 8, 0), [32, 26, 32]); slab(P, X, -1.6, 0, 0, 12, 9, { surf: 'brick' });
        ent('fwl', null, X(0, 1, 0), { id: 'fb', o: r3(X(0, 0, 0)), rd: [{n: 4, w: [3, 2, 2, 3], cap: 1}, {n: 4, w: [5, 1, 3, 4, 3], cap: 2}, {n: 6, w: [5, 3, 2, 4, 4, 1, 1], cap: 2}], fl: 'bb' }); rt.push({ balance: K.pre + 'fb', fl: 'bb', max: 9000 });
        gem('bs0x', X, 0, 0, -14.6, 'bcr'); ent('heart', P, [-6, 1.8, 7.4], {}); return { entry: { b: 'g21' + P, l: [-6.4, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [10.4, 1.4, 6.6], 'bL', 'bb') };
      }

      // ================== c：目が まわる カップ ==================
      function placeC() {
        const X = at([0, 0, 380]), rt = [], P = 'cs0p'; down(X(0, 8, 0), [34, 26, 32]); slab(P, X, 0, 0, 0, 15.6, 8.4, { surf: 'quilt' });
        ent('dzw', null, X(0, 1, 0), { id: 'dz', o: r3(X(0, 0, 0)), d: [-12.8, 0], z: [13, 0], rd: [{a: 2, g: ['S..o', '.*..', 'o..G']}, {a: 1, g: ['S.o...', '..2.o.', 'o.*.1.', '..o..G']}, {a: 0, g: ['.*o..o.', 'So.oooG', '.021..3', '.o..oo.', '......*']}], fl: 'cc' }); rt.push({ dizzy: K.pre + 'dz', fl: 'cc', max: 9000 });
        gem('cs0x', X, -13, 0, -14, 'ccr'); ent('heart', P, [-13, 1.8, 6], {}); foe(P, [13, 1.4, -6], 'popper', { w: 0.6, arm: 'hop', hop: { T: 1.6, h: 2 } }); ent('shard', P, [13.4, 2, 2.4], { id: 's', req: 'cc' }); return { entry: { b: 'g21' + P, l: [-13.8, 1.3, 2.6] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：ポップコーンの 床 ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], P = 'ds0p'; down(X(0, 8, 0), [34, 26, 30]); slab(P, X, 0, 0, 0, 14.6, 8.4, { surf: 'velvet' });
        ent('ppc', null, X(0, 1, 0), { id: 'pp', o: r3(X(0, 0, 0)), d: [-12.4, 0], rd: [{g: ['5..2', '.72.', 'Sh.G']}, {g: ['.*3.G', '6.48.', '57h..', 'S..f8']}, {g: ['.e.*hG', '..4.7c', 'S.7*37', '..2..7', '634..2']}], fl: 'dd' }); rt.push({ popfloor2: K.pre + 'pp', fl: 'dd', max: 9000 });
        gem('ds0x', X, -12, 0, -14, 'dcr'); ent('heart', P, [-12.6, 1.8, 6.6], {}); foe(P, [12.6, 1.4, -6.4], 'popper', { w: 0.6, arm: 'hop', hop: { T: 1.6, h: 2 } }); return { entry: { b: 'g21' + P, l: [-13, 1.3, 1.4] }, fw: [1, 0, 0], rt, end: launch(P, [12.8, 1.4, 6.4], 'dL', 'dd') };
      }

      // ================== e：金魚すくい ==================
      function placeE() {
        const X = at([0, 0, 180]), rt = [], P = 'es0p'; down(X(0, 8, 0), [32, 26, 32]); body(P, 'y', X(0, -0.8, 0), { r: 11.6, hh: 0.8, rr: 0.4, surf: 'stone' });
        ent('gfs', null, X(0, 1, 0), { id: 'gf', o: r3(X(0, 0, 0)), R: 8.6, d: [-9.8, 0], rd: [{ n: 3, f: [[1, 0, 0, 5, 3, 0.5, 0], [1, 0, 0, 5, 3, 0.5, 2.1], [1, 0, 0, 5, 3, 0.5, 4.2], [2, 2, -4, 3, 1.5, 0.7, 1], [3, 0, 0, 7, 6.6, 0.3, 3]] }, { n: 4, f: [[1, -3, 3, 3, 2, 0.8, 0], [1, 3, -3, 3, 2, 0.8, 1], [1, 0, 0, 6, 5, 0.45, 2], [1, 0, 0, 6, 5, 0.45, 5], [2, 0, 4, 5, 1.6, 0.6, 2], [2, 0, -4, 5, 1.6, 0.6, 4], [3, 0, 0, 3, 3, 0.4, 1], [3, 0, 0, 7, 7, 0.28, 4]] }, { n: 6, f: [[1, -4, 0, 2.6, 4, 0.9, 0], [1, 4, 0, 2.6, 4, 0.9, 3], [1, 0, 0, 6.6, 3, 0.7, 1, 2], [2, 0, 0, 3.4, 3.4, 0.6, 0], [2, 0, 0, 3.4, 3.4, 0.6, 3.1], [2, 0, 5, 4, 1.4, 0.6, 2], [3, 0, 0, 7, 5, 0.35, 2], [3, 0, 0, 5, 7, 0.35, 5], [3, 0, -4, 4, 1.4, 0.5, 0]] }], fl: 'ee' }); rt.push({ goldfish: K.pre + 'gf', fl: 'ee', max: 9000 });
        gem('es0x', X, 0, 0, -16.6, 'ecr'); ent('heart', P, [0, 1.8, 10.2], {}); return { entry: { b: 'g21' + P, l: [-9.8, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [10, 1.4, 0], 'eL', 'ee') };
      }

      // ================== f：おてだま ==================
      function placeF() {
        const X = at([0, 0, 360]), rt = [], P = 'fs0p'; down(X(0, 8, 0), [30, 26, 30]); body(P, 'y', X(0, -0.8, 0), { r: 9, hh: 0.8, rr: 0.4, surf: 'tent' });
        ent('jgl', null, X(0, 1, 0), { id: 'jg', o: r3(X(0, 0, 0)), rd: [{ b: 2, n: 6, T: [2.8, 2.8], l: [[-3, 0], [3, 0]] }, { b: 3, n: 11, T: [3, 3.4, 3.8], l: [[-3.4, 1.6], [3.4, 1.6], [0, -3.4], [3, 0], [-3, -1]] }, { b: 4, n: 20, T: [3.4, 3.8, 4.2, 4.6], l: [[4, 0], [0, 3.6], [-4, 0], [0, -3.6], [2.6, 2.6], [-2.6, -2.6], [2.6, -2.6]] }], fl: 'ff' }); rt.push({ juggle: K.pre + 'jg', fl: 'ff', max: 9000 });
        gem('fs0x', X, 0, 0, -14, 'fcr'); ent('heart', P, [0, 1.8, 7.4], {}); ent('shard', P, [0, 2, 0], { id: 's', req: 'ff' }); return { entry: { b: 'g21' + P, l: [-6, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：ぶつける 車 ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = [], P = 'gs0p'; down(X(0, 8, 0), [34, 26, 28]); slab(P, X, -1.6, 0, 0, 14.4, 8.8, { surf: 'metal' });
        ent('bmp', null, X(0, 1, 0), { id: 'bm', o: r3(X(0, 0, 0)), d: [-13.6, 0], rd: [{ c: [[-3, 0, 0]], g: [[8.6, 0]] }, { c: [[0, 3, 0], [0, -3, 1]], g: [[8.6, -4.6], [8.6, 4.6]] }, { c: [[-4, 3.6, 0], [4, 3.4, 1], [4.5, -2.6, 2]], g: [[8.6, 0], [-8.4, 4.8], [-8.4, -4.8]], p: [[0, 0, 0.9]] }, { c: [[-3, -3, 0], [2, 3.6, 1], [1, -4.6, 2], [4.4, 0, 3]], g: [[8.6, 4.8], [-8.4, 0], [8.6, -4.8], [-8.4, -5]], p: [[-1, 0.6, 0.8], [5.4, -2.8, 0.7]] }], fl: 'gg' }); rt.push({ bumper: K.pre + 'bm', fl: 'gg', max: 9000 });
        gem('gs0x', X, 0, 0, -15, 'gcr'); ent('heart', P, [-12.4, 1.8, 6.6], {}); return { entry: { b: 'g21' + P, l: [-12.6, 1.3, 2.6] }, fw: [1, 0, 0], rt, end: launch(P, [-12, 1.4, -6.6], 'gL', 'gg') };
      }

      // ================== h：いすとり ==================
      function placeH() {
        const X = at([0, 0, 190]), rt = [], P = 'hs0p'; down(X(0, 8, 0), [30, 26, 30]); body(P, 'y', X(0, -0.8, 0), { r: 11, hh: 0.8, rr: 0.4, surf: 'spot' });
        ent('msc', null, X(0, 1, 0), { id: 'ms', o: r3(X(0, 0, 0)), rd: [{ c: [[2.6, 0], [2.6, 1.571], [2.6, 3.142], [2.6, 4.712]], T: 7, v: 4 }, { c: [[3, 0], [3, 2.094], [3, 4.189]], T: 9, v: 4.6, w: 0.5 }, { c: [[3.4, 0.6], [3.4, 3.742]], T: 11, v: 5.2, w: -0.7 }, { c: [[0, 0]], T: 8, v: 5.4 }], fl: 'hh' }); rt.push({ chairs: K.pre + 'ms', fl: 'hh', max: 9000 });
        gem('hs0x', X, 0, 0, -16, 'hcr'); ent('heart', P, [-9.8, 1.8, 0], {}); foe(P, [0, 1.4, -9.8], 'pony', { arm: 'ride', w: 0.9 }); return { entry: { b: 'g21' + P, l: [-2, 1.3, 9] }, fw: [1, 0, 0], rt, end: launch(P, [9.6, 1.4, 0], 'hL', 'hh') };
      }

      // ================== z：はやがけ メリーゴー ==================
      function placeZ() {
        const X = at([0, 0, 360]), rt = [], P = 'zs0p'; down(X(0, 8, 0), [40, 30, 40]); isl(P, X(0, -1.2, 0), 14.4, { hh: 1.2 });
        ent('boss', P, [0, 1.2, 12], { id: 'boss', rad: 1.7, flat: 1, rim: 13, cam: 1, ctr: 1, cool: 1, peg: 1, charge: 1, gap: 0.75, hp: 6, spd: 0.6, rs: 9, stun: 5.6, look: 'horse' }); ent('mgr', P, [0, 1, 0], { id: 'bk', vs: [[1, -1, 2], [2, -1, 1], [2, -2, 1], [3, -1, 2], [3, -2, 1, -3], [-3, 2, -1, 3]], nd: [2, 2, 3, 3, 3, 4], ch: [16, 14, 12, 11, 10, 9.5], gp: [5.4, 5, 4.6, 4.2, 3.9, 3.6], wn: [1.3, 1.2, 1.1, 1, 0.95, 0.9] }); ent('heart', P, [0, 2.4, -9.6], {}); ent('heart', P, [-9.6, 2.4, 0], {}); ent('heart', P, [9.6, 2.4, 0], {}); coinR(P, 5, 7.4, 2.4);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.6, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g21' + P, l: [0, 1.8, -7.4] }, fw: [0, 0, 1], rt, last: K.pre + 's' };
      }

      // ================== j：空中ブランコ ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], st = []; let n = 0; const C = [[0, 0, 0], [30, 4, 0], [30, 8, 30], [0, 12, 30]];
        [[[0.8, 0], [1.6, 0.1], [2.5, 0.3], [3.4, 0.5], [4.3, 0.5], [5.2, 0.3], [6, 0.1]], [[0.8, 0.3], [1.5, 0.6], [2.3, 0.9], [3.1, 1], [3.9, 0.8], [4.6, 0.5], [5.3, 0.2], [6, 0]], [[0.8, 0.4], [1.5, 0.8], [2.2, 0.8], [2.9, 0.4], [3.6, 0], [4.3, 0], [5, 0.5], [5.7, 1], [6.3, 0.8], [2.2, 0.1], [3.6, 0.9]], [[0.6, 1], [1.7, 0.2], [2.5, 0], [3.3, 0.5], [4, 1], [4.7, 0.6], [5.3, 0.1], [6.1, 0.6], [1.1, 0.6], [2.9, 0.9]]].forEach((l, k) => { const c = C[k], ob = [], d = [c[0] - 8, c[2]]; slab('js0' + k, X, d[0], c[1], d[1], 2.6, 2.6, { surf: ['stage', 'velvet', 'quilt', 'metal'][k] }); isl('js0b' + k, X(c[0], c[1] - 1, c[2]), 1.3, { gr: 13 }); cp('js0' + k, [-1.4, 1.3, 1.4], 'jc' + k); l.forEach(([a, s]) => { const R = 4 + 5.4 * s, id = 'o' + (++n); ent('orb', null, X(c[0] + Math.cos(a) * R, c[1] + 1.4 + 4.6 * s * s, c[2] + Math.sin(a) * R), { id, rad: 1.3 }); ob.push(K.pre + id); }); st.push({ c, d, a: PI, ob }); });
        slab('js0z', X, 0, 12, 48, 3.4, 3.4); down(X(16, 12, 20), [44, 36, 50]); ent('csw', null, X(0, 1, 0), { id: 'cw', o: r3(X(0, 0, 0)), st, z: [0, 12, 48], fl: 'jj' }); rt.push({ swingset: K.pre + 'cw', fl: 'jj', max: 9000 }); ent('shard', 'js0z', [1.6, 2.2, 0], { id: 's', req: 'orbs' }); ent('crystal', 'js01', [1.4, 2, 1.4], { id: 'jcr' });
        return { entry: { b: 'g21js00', l: [-1.4, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== k：ふうせん ==================
      function placeK() {
        const X = at([0, 0, 0]), rt = [], P = 'ks0p'; down(X(0, 8, 0), [30, 26, 30]); slab(P, X, -1, 0, 0, 11.4, 8, { surf: 'grass' });
        ent('blm', null, X(0, 1, 0), { id: 'bl', o: r3(X(0, 0, 0)), d: [-9.6, 4.6], rd: [{g: ['rbbr', 'brrr', 'brbr']}, {g: ['yrryb', 'yrryy', 'yryrb', 'yybby']}, {g: ['rrrrrr', 'brybyr', 'yrbrrb', 'rybrbb', 'rrybby']}], fl: 'kk' }); rt.push({ balloon: K.pre + 'bl', fl: 'kk', max: 9000 }); ent('lumi', P, [9.6, 1.8, -5], { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', tol: 1.0 });
        gem('ks0x', X, 0, 0, -14, 'kcr'); ent('heart', P, [-9.6, 1.8, -6], {}); return { entry: { b: 'g21' + P, l: [-9, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [9.6, 1.4, 5.6], 'kL', 'kk') };
      }

      // ================== l：とおると まわる 門 ==================
      function placeL() {
        const X = at([0, 0, 180]), rt = [], P = 'ls0p'; down(X(0, 8, 0), [34, 26, 32]); slab(P, X, 0, 0, 0, 14.6, 8.4, { surf: 'tile' });
        ent('tsl', null, X(0, 1, 0), { id: 'ts', o: r3(X(0, 0, 0)), d: [-12.4, 0], rd: [{g: ['S.aG', '.#A.', 'a..a']}, {g: ['b.B..', '.#bBG', 'S.aB.', 'b..#a']}, {g: ['.AB.B#', '##a#.G', '..Ac..', '...#cB', 'S.bC.c']}], fl: 'll' }); rt.push({ turngate: K.pre + 'ts', fl: 'll', max: 9000 }); ent('lumi', P, [12.6, 1.8, -5], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', tol: 1.0 });
        gem('ls0x', X, -12, 0, -14, 'lcr'); ent('heart', P, [-12.6, 1.8, 6.6], {}); foe(P, [12.6, 1.4, 0], 'popper', { w: 0.6, arm: 'hop', hop: { T: 1.6, h: 2 } }); return { entry: { b: 'g21' + P, l: [-13, 1.3, 1.4] }, fw: [1, 0, 0], rt, end: launch(P, [12.8, 1.4, 6.4], 'lL', 'll') };
      }

      // ================== m：赤と 白の ちょうちん ==================
      function placeM() {
        const X = at([0, 0, 360]), rt = [], P = 'ms0p'; down(X(0, 8, 0), [30, 26, 30]); slab(P, X, 0, 0, 0, 11, 9, { surf: 'ruin' });
        ent('ltn', null, X(0, 1, 0), { id: 'lt', o: r3(X(0, 0, 0)), rd: [{g: ['.rr.', 'w.w.', 'r..r', '...w']}, {g: ['....', 'r...', '..rr', '..rr']}, {g: ['rrw...', '.w....', 'rww...', '..w...', 'w.r.r.', 'w.rwwr']}], fl: 'mm' }); rt.push({ paperlamp: K.pre + 'lt', fl: 'mm', max: 9000 });
        ent('lumi', P, [9.6, 1.8, 0], { id: 'l2', n2: 2, req: 'mm' }); gem('ms0x', X, 0, 0, -14.6, 'mcr'); ent('heart', P, [-9.6, 1.8, -7], {}); foe(P, [9.4, 1.4, 6.8], 'popper', { w: 0.6, arm: 'hop', hop: { T: 1.6, h: 2 } }); return { entry: { b: 'g21' + P, l: [-9.6, 1.3, 2] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const trip = K.trip;
      trip('g21m1', [placeA, placeB, placeC], { mech: ['coaster', 'ferrisbalance', 'dizzy'], goal: 'cross', name: T('とまらない ゆうえんち', 'The Fair That Won\'t Stop'), desc: T('いきおいが つづく じゅんに コースターを くみ、かんらん車の おもさを つりあわせ、目が まわる カップで さとうを あつめよう', 'Build a coaster that never runs out of speed, balance the big wheel, and steer a teacup while your head is still spinning.') },
        { id: 'g21x1', after: 1, pl: 'g21bs0p', pos: [[9.4, 0.9, -7.6], [-12.4, 0.9, -7.8], [-12.4, 0.9, 7.8], [4, 1.4, 7.8]], o: [100, 20, 190], trig: 'torch', dz: -30, sec: { k: 'fastlift', n: 5, dur: 13 }, name: T('とじた ジェットコースター', 'The Closed Coaster'), desc: T('はやすぎて おきゃくさんが いなくなった、さいしょの のりもの', 'The very first ride, so fast that nobody dared to board it twice.'), hint: T('かんらん車の 星の まわりに、火の ない とうろうが 4つ', 'Four cold lanterns stand around the big wheel star') });
      trip('g21m2', [placeD, placeE, placeF], { mech: ['popcorn', 'goldfish', 'juggle'], goal: 'cross', name: T('はじける ポップコーン', 'Popcorn Panic'), desc: T('あと 何歩で はじけるかを 読んで わたり、かみの あみで 金魚を すくい、玉を おとさずに うちあげつづけよう', 'Count your steps before the floor pops, scoop goldfish with a paper net, and keep every last ball in the air.') });
      trip('g21m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g21m3s', mech: ['bumper', 'chairs', 'treadmill'], goal: 'boss', name: T('ボス はやがけ メリーゴー', 'Boss: Merrigold the Unstoppable'), desc: T('床を 逆に 回して、はしる はやさと ぴったり つりあわせよう。その場で かけつづけた メリーゴーは、目を まわす！', 'Turn the floor against her until it matches her speed exactly. Galloping on the spot makes even Merrigold dizzy!'), par: 260 });
      trip('g21m4', [placeJ], { kind: 'comet', mech: ['swingset'], goal: 'comet', name: T('えんにちの すいせい', 'Fairground Comet'), desc: T('はやく 回るほど、ブランコは 外へ 上へ ひろがる。はやさを かげんして、かけらを ぜんぶ あつめよう', 'The faster it spins, the wider and higher the swing flies. Work the speed and gather every piece.'), par: 90 });
      trip('g21hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['balloonpop', 'turngate', 'paperlamp'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('ふうせんを のこさず わり、とおると まわる 門を ぬけ、赤と 白の ちょうちんを きまり どおりに ともそう', 'Pop every balloon with none left over, find a way through gates that turn behind you, and light red and white lanterns by the rules.'), par: 180 });
      b.d.deco = [{ dir: [0.55, 0.3, -0.75], r: 34, col: [1, 0.6, 0.7], ring: 1 }, { dir: [-0.7, 0.2, -0.6], r: 20, col: [1, 0.85, 0.5] }]; return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesFair = api;
})(typeof window !== 'undefined' ? window : globalThis);
