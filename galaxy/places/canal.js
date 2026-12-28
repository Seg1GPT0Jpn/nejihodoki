// ぐるぐる星わたり：g20 みちひきの 水の まちの 場所。window.GalaxyPlacesCanal
// ---------------------------------------------------------------------------------
// テーマは「運河の まちの くらし」。設計は docs/galaxy-stage-plan.md。
//   m1 水門を まわして：a たけうま / b 橋を かける / c はね橋の ばん
//   m2 しずんだ 3つの 街灯：d わたし舟 / e かさ / f あなの あいた 舟
//   m3 ボス：g ひき舟 / h おじぎの きまり / z ウナギこう
//   m4 すいせい：j おおしおの 波から にげる
//   hunt：k 町の あかり / l もどれない 流れ / m 水の グラス
//   x1（m1 から）：ふるい 水車ごや
// 体（bodies）の id は 'g20' + 場所の 文字 + 's0' + 名前。しかけは canal.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { r3 } = WORLDS.help;
    function build() {
      const b = Builder('g20', T('みちひきの 水の まち', 'Tidewater Town'), 'canal', { n1: [0.10, 0.42, 0.52], n2: [0.98, 0.88, 0.72], band: [0.3, 0.8, 0.4], sun: [0.6, 0.45, -0.6], sunc: [1, 0.95, 0.84], stars: 0.1 });
      const K = WORLDS.kit({ b, g: 'g20', dir, rev: 3, surf: 'brick' }), { add, body, ent, coinR, down, launch, isl } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.3, surf: 'brick' }, o || {})), gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2); ent('crystal', id, [0, 2, 0], { id: L }); };
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3([l[0] - 1.1, l[1], l[2]]), look }, o || {}));

      // ================== a：たけうま ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], id = K.pre + 'st', st = [{x: 4, d: ['311311', '112132', '121123'], a: ['....22', '1....2', '...1..']},
          {x: 30, d: ['31211222', '13112332', '31322222'], a: ['.2....2.', '2.1.2...', '....2...']},
          {x: 62, d: ['1123123211', '2112133213', '2132c23111'], a: ['.22......1', '.1........', '.2.....2..']}]; down(X(48, 6, 0), [68, 26, 24]);
        st.forEach((s, n) => { slab('as0' + 'abc'[n], X, s.x - 4, 0, 0, 4, 4.6, { surf: ['stage', 'canal', 'brick'][n] }); if (n) cp('as0' + 'abc'[n], [-1.6, 1.3, 2.4], 'ac' + n); }); const xe = st[2].x + st[2].d[0].length * 3; slab('as0d', X, xe + 4, 0, 0, 4, 4.6, { surf: 'tile' });
        ent('stl', null, X(0, 1, 0), { id: 'st', o: r3(X(0, 0, 0)), w: xe + 8, st, fl: 'aa' }); rt.push({ stilts: id, fl: 'aa', max: 9000 }); K.pts.ae = r3(X(xe + 4, 0.5, 0)); rt.push({ to: 'ae', tol: 1.4 });
        gem('as0x', X, st[1].x - 4, 0, -11, 'acr'); ent('heart', 'as0c', [0, 1.8, -3], {}); return { entry: { b: 'g20as0a', l: [-2.6, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('as0d', [2.4, 1.4, 0], 'aL', 'aa') };
      }

      // ================== b：橋を かける ==================
      function placeB() {
        const X = at([0, 0, 190]), rt = [], P = 'bs0p'; down(X(0, 8, 0), [32, 26, 32]); slab(P, X, 0, 0, 0, 13, 10.4, { surf: 'canal' });
        ent('hsi', null, X(0, 1, 0), { id: 'hs', o: r3(X(0, 0, 0)), rd: [{n: [[3, 2, 2], [3, 5, 4], [5, 2, 1], [5, 5, 3]]}, {n: [[3, 6, 5], [3, 0, 2], [0, 0, 1], [0, 6, 3], [0, 4, 3], [6, 6, 4], [6, 4, 2]]}, {n: [[2, 6, 2], [2, 4, 1], [4, 0, 6], [6, 0, 3], [6, 4, 1], [4, 6, 3], [0, 6, 1], [2, 0, 3]]}], fl: 'bb' }); rt.push({ hashi: K.pre + 'hs', fl: 'bb', max: 9000 });
        gem('bs0x', X, 0, 0, -16, 'bcr'); ent('heart', P, [-11.4, 1.8, -8], {}); foe(P, [-11, 1.4, 7.6], 'tanishi', { w: 0.3 }); return { entry: { b: 'g20' + P, l: [-11, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [11, 1.4, 8], 'bL', 'bb') };
      }

      // ================== c：はね橋の ばん ==================
      function placeC() {
        const X = at([0, 0, 380]), rt = [], P = 'cs0p'; down(X(0, 8, 0), [32, 26, 32]); slab(P, X, 0, 0, 7.6, 13, 3.6, { surf: 'stage' });
        ent('dbg', null, X(0, 1, 0), { id: 'db', o: r3(X(0, 0, 0)), rd: [{ bx: [0], a: 3, b: 2, fs: 3, bs: [[8, 2.5]] }, { bx: [-5, 5], a: 4, b: 3, fs: 2.8, bs: [[8, 2], [8, 6]] }, { bx: [-7.5, 0, 7.5], a: 5, b: 4, fs: 2.6, bs: [[10, 1], [9, 4], [9, 7]] }], fl: 'cc' }); rt.push({ drawbridge: K.pre + 'db', fl: 'cc', max: 9000 });
        gem('cs0x', X, 0, 0, 17, 'ccr'); ent('heart', P, [-11, 1.8, 2], {}); ent('shard', P, [0, 2, 1.6], { id: 's', req: 'cc' }); return { entry: { b: 'g20' + P, l: [-10, 1.3, 0] }, fw: [0, 0, -1], rt, last: K.pre + 's' };
      }

      // ================== d：わたし舟 ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = []; down(X(0, 8, 0), [32, 26, 26]); slab('ds0a', X, -11.2, 0, 0, 4, 7, { surf: 'stage' }); slab('ds0b', X, 11.2, 0, 0, 4, 7, { surf: 'canal' }); body('ds0r', 'b', X(-4.6, -0.4, 0), { h: [2.5, 0.4, 2.6], rr: 0.2, surf: 'wood', g: 0, gr: 4, mg: { k: 'fry', cn: K.pre + 'fr' } });
        ent('fry', null, X(0, 1, 0), { id: 'fr', o: r3(X(0, 0, 0)), rd: [{n: 3, cap: 1, x: [[0, 1], [1, 2]]}, {n: 5, cap: 2, x: [[1, 2], [1, 4], [2, 4]]}], fl: 'dd' }); rt.push({ ferry: K.pre + 'fr', fl: 'dd', max: 9000 }); K.pts.dz = r3(X(11, 0.5, 0)); rt.push({ to: 'dz', tol: 1.6 });
        gem('ds0x', X, -11, 0, -12, 'dcr'); ent('heart', 'ds0b', [2.4, 1.8, -5], {}); return { entry: { b: 'g20ds0a', l: [-2.6, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('ds0b', [2.4, 1.4, 5], 'dL', 'dd') };
      }

      // ================== e：かさ ==================
      function placeE() {
        const X = at([0, 0, 180]), rt = [], st = [{ l: 26, ev: [[5, 0], [10, 1], [15, 2], [20, 3]] }, { l: 28, ev: [[5, 0, 1], [13, 2, 0], [21, 1, 3, 0]] }, { l: 32, ev: [[4, 2, 3], [11, 0, 1, 0], [19, 3, 2, 1], [26, 1, 0, 2, 3]] }]; let x = 0; st.forEach((s, n) => { s.x = x; s.fl = 'e' + n; slab('es0' + 'abc'[n], X, x + s.l / 2 - 1.5, 0, 0, s.l / 2 + 1, 3.2, { surf: ['tile', 'brick', 'ruin'][n] }); if (n) cp('es0' + 'abc'[n], [-s.l / 2 + 1, 1.3, 2], 'ec' + n); x += s.l + 2; });
        slab('es0d', X, x + 1.2, 0, 0, 3.4, 3.2, { surf: 'canal' }); down(X(x / 2, 8, 0), [x / 2 + 20, 26, 22]); ent('umb', null, X(0, 1, 0), { id: 'um', o: r3(X(0, 0, 0)), st, fl: 'ee' }); rt.push({ brolly: K.pre + 'um', fl: 'ee', max: 9000 }); K.pts.ez = r3(X(x + 1.4, 0.5, 0)); rt.push({ to: 'ez', tol: 1.2 });
        gem('es0x', X, 30, 0, -9, 'ecr'); ent('heart', 'es0c', [0, 1.8, -2], {}); return { entry: { b: 'g20es0a', l: [-12, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('es0d', [1.6, 1.4, 0], 'eL', 'ee') };
      }

      // ================== f：あなの あいた 舟 ==================
      function placeF() {
        const X = at([0, 0, 360]), rt = []; const lg = [{ l: 32, fl: 'f0', lk: [[1.5, 2, 1.4, 1], [5, -0.6, -1.6, 1], [8, 3, -1.4, 2]] }, { l: 42, fl: 'f1', lk: [[1, 2.6, 1.6, 2], [4, -0.6, -1.8, 1], [6, 0.8, 1.8, 1], [8.5, 3, -1.6, 2], [11.5, -1, 1.6, 2]] }, { l: 52, fl: 'f2', lk: [[1, 0.6, 0, 2], [3, 3, 1.8, 1], [5, -0.8, -1.8, 2], [7.5, 2.8, -1.8, 2], [9, -0.8, 1.8, 1], [11.5, 0.6, 0, 2], [13.5, 3, 1.8, 2], [15.5, -0.8, -1.8, 2]] }], w = lg.reduce((s, l) => s + l.l, 0);
        slab('fs0a', X, -8.2, 0, 0, 3.4, 4, { surf: 'stage' }); body('fs0b', 'b', X(0, -0.5, 0), { h: [4.4, 0.5, 3], rr: 0.25, surf: 'wood', g: 0, gr: 4, mg: { k: 'lkb', cn: K.pre + 'lk' } }); slab('fs0c', X, w + 8.2, 0, 0, 3.4, 4, { surf: 'ruin' }); down(X(w / 2, 8, 0), [w / 2 + 24, 26, 26]); ent('lkb', null, X(0, 1, 0), { id: 'lk', o: r3(X(0, 0, 0)), lg, w: w + 16, fl: 'ff' }); rt.push({ leakboat: K.pre + 'lk', fl: 'ff', max: 9000 }); K.pts.fz = r3(X(w + 7.6, 0.5, 0)); rt.push({ to: 'fz', tol: 1.6, max: 1500 });
        gem('fs0x', X, -8.2, 0, 9, 'fcr'); ent('heart', 'fs0a', [-1.6, 1.8, -2.6], {}); ent('shard', 'fs0c', [1, 2, 0], { id: 's', req: 'ff' }); return { entry: { b: 'g20fs0a', l: [-1.4, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：ひき舟 ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = [], row = (x0, z0, x1, z1, n, r) => Array.from({ length: n }, (_, k) => [x0 + (x1 - x0) * k / (n - 1), z0 + (z1 - z0) * k / (n - 1), r || 0.7]), gate = (x, z) => [[x, z - 3.4, 0.7], [x, z + 3.4, 0.7]];
        const st = [{ s: [0, 0], a: 0, n: 2, d: [-5, -4.6], g: [42, 0], e: [46.4, 0], fl: 'g0', p: [].concat(gate(9, 0), gate(17, 5), gate(26, -3), gate(35, 2)), w: [[9, 0], [17, 5], [26, -3], [35, 1.4], [42, 0]] }, { s: [51.4, 0], a: 0, n: 3, d: [47.6, 0], g: [72, 25], e: [72, 29], fl: 'g1', p: [].concat(row(56, 3.7, 68, 3.7, 5), row(56, -4, 76, -4, 7), row(68, 7, 68, 21, 5), row(76, 0, 76, 21, 7)), w: [[63, -1.6], [70, -0.6], [73, 4], [72.6, 12], [72, 25]] }, { s: [72, 34], a: 90, n: 4, d: [72, 30], g: [84.4, 34], e: [84.4, 29.4], fl: 'g2', p: [].concat(row(67.6, 38, 67.6, 58, 6), row(78.2, 38, 78.2, 52, 5, 1), row(88.8, 38, 88.8, 58, 6), row(67.6, 62, 88.8, 62, 7)), w: [[71.6, 50], [73, 56], [78.2, 58.6], [83.6, 56.4], [85, 50], [84.4, 34]] }];
        isl('gs0a', X(-5, -1, -4.6), 3.2, { surf: 'stage' }); isl('gs0b', X(47, -1, 0), 3.2, { surf: 'canal' }); isl('gs0c', X(72, -1, 29.4), 3.2, { surf: 'ruin' }); isl('gs0d', X(84.4, -1, 28.6), 3.2, { surf: 'tile' }); cp('gs0b', [0, 1.3, -1.6], 'gc1'); cp('gs0c', [-1.6, 1.3, 0], 'gc2'); down(X(42, 8, 28), [66, 26, 52]);
        ent('btw', null, X(0, 1, 0), { id: 'bt', o: r3(X(0, 0, 0)), st, fl: 'gg' }); rt.push({ tugboat: K.pre + 'bt', fl: 'gg', max: 9000 }); gem('gs0x', X, 56, 0, 24, 'gcr'); ent('heart', 'gs0b', [0, 1.8, 1.8], {}); return { entry: { b: 'g20gs0a', l: [-1, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('gs0d', [0, 1.6, -1.4], 'gL', 'gg') };
      }

      // ================== h：おじぎの きまり ==================
      function placeH() {
        const X = at([0, 0, 190]), rt = [], P = 'hs0p'; down(X(0, 8, 0), [30, 26, 26]); slab(P, X, 0, 0, 0, 12, 6, { surf: 'tile' });
        ent('bwp', null, X(0, 1, 0), { id: 'bw', o: r3(X(0, 0, 0)), rd: [{ me: 2, iv: 2.5, q: [[3, 0], [1, 0], [4, 0], [1, 0]] }, { me: 2, iv: 2, q: [[1, 1], [2, 0], [4, 0], [2, 1], [5, -2], [3, 0]] }, { me: 3, iv: 1.6, q: [[4, -2], [2, 0], [0, 3], [3, 0], [5, 0], [3, -1], [2, 1], [5, -3], [2, 0]] }], fl: 'hh' }); rt.push({ bowing: K.pre + 'bw', fl: 'hh', max: 9000 });
        gem('hs0x', X, 0, 0, 12, 'hcr'); ent('heart', P, [-10, 1.8, 3.6], {}); foe(P, [9.8, 1.4, -3.4], 'kaniko', { w: 0.6, dash: { T: 2.8, d: 0.5 } }); return { entry: { b: 'g20' + P, l: [-9.6, 1.3, 2] }, fw: [1, 0, 0], rt, end: launch(P, [10, 1.4, 3], 'hL', 'hh') };
      }

      // ================== z：ウナギこう ==================
      function placeZ() {
        const X = at([0, 0, 360]), rt = [], P = 'zs0p'; down(X(0, 8, 0), [36, 30, 36]); isl(P, X(0, -1.2, 0), 10.4, { hh: 1.2, surf: 'canal' });
        ent('boss', P, [0, 1.2, 5], { id: 'boss', rad: 1.7, flat: 1, rim: 10, cam: 1, cool: 1, peg: 1, charge: 1, gap: 0.75, hp: 6, spd: 0.6, rs: 9, stun: 5.6, look: 'eelking' }); ent('brb', P, [0, 1, 0], { id: 'br', nd: [2, 2, 3, 3, 4, 4], wd: [1.7, 1.6, 1.5, 1.45, 1.4, 1.35], ps: ['1', '21', '121', '1121', '12121', '211211'], sq: [1, 2, 2, 3, 3, 3], ft: [1.1, 1, 1, 0.95, 0.9, 0.9], sw: [2.6, 2.6, 2.4, 2.4, 2.2, 2.2] }); ent('heart', P, [0, 2.4, 8.4], {}); ent('heart', P, [-8.4, 2.4, 0], {}); ent('heart', P, [8.4, 2.4, 0], {}); coinR(P, 5, 6, 2.4);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.6, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g20' + P, l: [0, 1.8, -7.4] }, fw: [0, 0, 1], rt, last: K.pre + 's' };
      }

      // ================== j：おおしお ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], st = []; let x = 0, y = 0, n = 0; const orb = (a, c, z) => ent('orb', null, X(a, c, z), { id: 'o' + (++n), rad: 1.5 });
        // 1本の 道：[はば, つぎの だんの 高さ, すきま] と、よこの 台（水門の ハンドル）
        [{ v: 5.3, p: [[5, 0, 2.4], [5, 1.4, 2.4], [6, 0, 3], [6, 1.4, 2.4], [6, 0, 3], [6, 0, 0]], g: [[2, 6], [4, -6]] }, { v: 5.6, p: [[5, 1.4, 3], [4, 0, 3.4], [6, 1.4, 2.4], [4, 0, 3.4], [6, 1.4, 3], [5, 0, 0]], g: [[2, -6.4], [4, 6.4]] }, { v: 5.9, p: [[5, 1.5, 3], [4, 1.5, 3], [6, 0, 3.6], [4, 1.5, 3], [6, 0, 3.6], [4, 1.5, 3], [5, 0, 0]], g: [[2, 6.4], [4, -6.4]] }].forEach((s, k) => { const T = { x, y, v: s.v, g: [], fl: 'j' + k }; if (k) rt.push({ hop: r3(X(x - 0.5, y + 0.5, 0)) }); slab('js0' + k + 's', X, x - 0.5, y, 0, 3.5, 3.6); cp('js0' + k + 's', [-1, 1.3, 2.2], 'jc' + k); let u = x + 3 + 2.4, h = y; s.p.forEach(([w, up, gap], i) => { const id = 'js0' + k + '_' + i, c = u + w / 2; slab(id, X, c, h, 0, w / 2, 2.6); const sg = s.g.find(q => q[0] === i); if (sg) { const z = sg[1]; slab(id + 'g', X, c, h, z, 2.2, 1.7); T.g.push([c - x, z]); orb(c, h + 1, z); orb(c, h + 2.4, z / 2); rt.push({ hop: r3(X(c, h + 0.5, z * 0.3)) }, { hop: r3(X(c, h + 0.5, z)), tol: 1.2 }, { sluice: K.pre + 'bo', p: r3(X(c, h + 0.5, z)), g: T.g.length - 1, k }); } orb(c, h + 1, 0); if (gap && i % 2) orb(u + w + gap / 2, h + 2.8, 0); rt.push({ hop: r3(X(c, h + 0.5, 0)) }); u += w + gap; h += up; }); T.l = u - x + 1.4; x = u + 4.4; y = h; st.push(T); });
        slab('js0z', X, x - 0.5, y, 0, 3.5, 3.6); rt.push({ hop: r3(X(x, y + 0.5, 0)) }); down(X(x / 2, y / 2 + 4, 0), [x / 2 + 26, y / 2 + 26, 26]); ent('bor', null, X(0, 1, 0), { id: 'bo', o: r3(X(0, 0, 0)), st, fl: 'jj' }); ent('shard', 'js0z', [1.4, 2.2, 0], { id: 's', req: 'orbs' }); ent('crystal', 'js01s', [0, 2, -2.6], { id: 'jcr' });
        return { entry: { b: 'g20js00s', l: [-2, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== k：町の あかり ==================
      function placeK() {
        const X = at([0, 0, 0]), rt = [], P = 'ks0p'; down(X(0, 8, 0), [30, 26, 30]); slab(P, X, 0, 0, 0, 12, 10, { surf: 'ruin' });
        ent('nlt', null, X(0, 1, 0), { id: 'nl', o: r3(X(0, 0, 0)), rd: [{g: ['..0.', '2...', '#1..', '..0.']}, {g: ['...#.', '.2..2', '3.1..', '..1.3', '1#...']}, {g: ['1.1..1', '0##0.#', '2..#01', '..0.1.', '2.1...', '..#10.']}], fl: 'kk' }); rt.push({ nightlamp: K.pre + 'nl', fl: 'kk', max: 9000 }); ent('lumi', P, [10.4, 1.8, -7], { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', tol: 1.0 });
        gem('ks0x', X, 0, 0, -15.6, 'kcr'); ent('heart', P, [-10.6, 1.8, -8], {}); foe(P, [-9.6, 1.4, 8.4], 'tanishi', { w: 0.3 }); return { entry: { b: 'g20' + P, l: [-10.4, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [10.4, 1.4, 8], 'kL', 'kk') };
      }

      // ================== l：もどれない 流れ ==================
      function placeL() {
        const X = at([170, 0, 0]), rt = []; down(X(0, 8, 0), [36, 26, 32]); isl('ls0a', X(-15.4, -1, 0), 3, { surf: 'stage' }); slab('ls0u', X, 0, -5, 0, 24, 17, { surf: 'sandp' });
        ent('cmz', null, X(0, 1, 0), { id: 'cm', o: r3(X(0, 0, 0)), d: [-15.4, 0], rd: [{n: [[-7.8, -5.2], [-2.6, -5.2], [2.6, -5.2], [7.8, -5.2], [-7.8, 0], [-2.6, 0], [2.6, 0], [7.8, 0], [-7.8, 5.2], [-2.6, 5.2], [2.6, 5.2], [7.8, 5.2]], w: [[1, 0], [0, 4], [2, 1], [1, 5], [2, 3], [6, 2], [7, 3], [4, 5], [4, 8], [5, 6], [5, 9], [6, 7], [10, 6], [11, 7], [9, 8], [11, 10]], b: [2, 0], s: 4, g: 3},
          {n: [[-10.4, -5.2], [-5.2, -5.2], [0, -5.2], [5.2, -5.2], [10.4, -5.2], [-10.4, 0], [-5.2, 0], [0, 0], [5.2, 0], [10.4, 0], [-10.4, 5.2], [-5.2, 5.2], [0, 5.2], [5.2, 5.2], [10.4, 5.2]], w: [[1, 0], [5, 0], [1, 2], [6, 1], [7, 2], [3, 4], [8, 3], [4, 9], [5, 6], [5, 10], [7, 6], [6, 11], [8, 7], [12, 7], [9, 8], [13, 8], [9, 14], [11, 10], [11, 12], [12, 13]], b: [7, 9, 12], s: 5, g: 14},
          {n: [[-10.4, -7.8], [-5.2, -7.8], [0, -7.8], [5.2, -7.8], [10.4, -7.8], [-10.4, -2.6], [-5.2, -2.6], [0, -2.6], [5.2, -2.6], [10.4, -2.6], [-10.4, 2.6], [-5.2, 2.6], [0, 2.6], [5.2, 2.6], [10.4, 2.6], [-10.4, 7.8], [-5.2, 7.8], [0, 7.8], [5.2, 7.8], [10.4, 7.8]], w: [[1, 0], [2, 1], [6, 1], [3, 2], [2, 7], [4, 3], [3, 8], [9, 4], [6, 5], [7, 6], [11, 6], [7, 12], [8, 9], [13, 8], [9, 14], [10, 11], [10, 15], [11, 12], [11, 16], [13, 12], [12, 17], [14, 13], [18, 13], [14, 19], [15, 16], [16, 17], [17, 18], [18, 19]], b: [14, 3, 4, 2], s: 10, g: 19}], fl: 'll' }); rt.push({ oneway: K.pre + 'cm', fl: 'll', max: 9000 }); ent('lumi', 'ls0a', [-1, 2, -1.6], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', tol: 1.0 });
        gem('ls0x', X, -15.4, 0, -9, 'lcr'); ent('heart', 'ls0a', [-1.6, 2, 1.4], {}); return { entry: { b: 'g20ls0a', l: [-1, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ls0a', [0.4, 1.6, 2], 'lL', 'll') };
      }

      // ================== m：水の グラス ==================
      function placeM() {
        const X = at([340, 0, 0]), rt = [], P = 'ms0p'; down(X(0, 8, 0), [30, 26, 26]); slab(P, X, 0, 0, 0, 12, 6, { surf: 'stage' });
        ent('wgl', null, X(0, 1, 0), { id: 'wg', o: r3(X(0, 0, -1)), rd: [{ b: [5, 6, 7, 8], v: [2, 0, 1, 1], t: [4, 5, 6, 7] }, { b: [6, 5, 8, 6, 7], v: [3, 0, 2, 1, 1], t: [5, 3, 5, 6, 6] }, { b: [8, 6, 7, 5, 9, 6], v: [0, 4, 1, 3, 0, 1], t: [5, 4, 7, 4, 7, 5] }], fl: 'mm' }); rt.push({ glasses: K.pre + 'wg', fl: 'mm', max: 9000 });
        ent('lumi', P, [0, 1.8, 4], { id: 'l2', n2: 2, req: 'mm' }); gem('ms0x', X, 0, 0, -12, 'mcr'); ent('heart', P, [-10.4, 1.8, -4], {}); foe(P, [10.4, 1.4, 4], 'kaniko', { w: 0.6, dash: { T: 2.8, d: 0.5 } }); return { entry: { b: 'g20' + P, l: [-10, 1.3, 2] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const trip = K.trip;
      trip('g20m1', [placeA, placeB, placeC], { mech: ['stilts', 'hashi', 'drawbridge'], goal: 'cross', name: T('水門を まわして', 'Turn the Sluices'), desc: T('ふかさに あう たけうまで 水路を わたり、島の 数だけ 橋を かけ、はね橋を 上げ下げして 人も 舟も とおそう', 'Wade the canals on stilts of the right height, build as many bridges as each island asks for, and work the drawbridges for walkers and boats.') },
        { id: 'g20x1', after: 1, pl: 'g20bs0p', pos: [[-11.4, 1.4, 9], [11.4, 1.4, -8.8]], o: [100, 20, 190], trig: 'button', dz: -30, sec: { k: 'wheel', Tw: 12 }, name: T('ふるい 水車ごや', 'The Old Mill'), desc: T('まちが できた ときから 回っている、いちばん 古い 水車', 'The oldest wheel in town, turning since the very first day.'), hint: T('橋を かける 広場の すみに、おせる いたが 2つ ある', 'There are two plates to press in the corners of the bridge-building square') });
      trip('g20m2', [placeD, placeE, placeF], { mech: ['ferry', 'brolly', 'leakboat'], goal: 'cross', name: T('しずんだ 3つの 街灯', 'Three Drowned Lamps'), desc: T('けんかする ものを のこさずに 舟で はこび、かさで 火を まもり、あなの あいた 舟で いちばん ふかい 水路へ。街灯を 3つ ともそう', 'Ferry everyone over without leaving a quarrel behind, shield a flame with your umbrella, and nurse a leaky boat to the deepest canal. Light three street lamps.') });
      trip('g20m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g20m3s', mech: ['tugboat', 'bowing', 'brimbow'], goal: 'boss', name: T('ボス みちしお ウナギこう', 'Boss: Lord Everbrim'), desc: T('とのさまが いばったら、しゃがんで おじぎ。おじぎを かえした とのさまの ぼうしから、水が こぼれる！', 'When his lordship puffs himself up, crouch and bow. He has to bow back, and the water spills right out of his hat!'), par: 260 });
      trip('g20m4', [placeJ], { kind: 'comet', mech: ['tidalbore'], goal: 'comet', name: T('みちしおの すいせい', 'High Tide Comet'), desc: T('うしろから くる おおしおより さきへ。水門を しめれば、波は すこし まってくれる', 'Keep ahead of the great tide behind you. Shut a sluice and the wave will wait a moment.'), par: 90 });
      trip('g20hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['nightlamp', 'oneway', 'waterglass'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('町の すみずみまで てらし、もどれない 流れの じゅんを 考え、水の グラスの 音を そろえよう', 'Light every corner of the town, plan a route along streams that only run one way, and tune a row of water glasses.'), par: 180 });
      b.d.deco = [{ dir: [0.5, 0.2, -0.8], r: 36, col: [0.55, 0.85, 0.85], ring: 1 }, { dir: [-0.8, 0.3, -0.4], r: 16, col: [1, 0.8, 0.6] }]; return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesCanal = api;
})(typeof window !== 'undefined' ? window : globalThis);
