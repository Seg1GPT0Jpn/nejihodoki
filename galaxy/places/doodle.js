// ぐるぐる星わたり：g22 ひとふでがきの しまの 場所。window.GalaxyPlacesDoodle
// ---------------------------------------------------------------------------------
// テーマは「黒ばんと らくがき」。設計は docs/galaxy-stage-plan.md。
//   m1 線の むこう：a 線で かこむ / b 数字の お絵かき / c えのぐを ひろげる
//   m2 まよいがきの 大きな 絵：d おなじ 絵の具を つなぐ / e ぬりあいっこ / f チョークの しき
//   m4 すいせい：j とまらない ひとふで
//   hunt：k 四角に くぎる / l こすって さがす / m ペンの 上げ下げ
//   x1（m1 から）：カキコの かきかけ
// 体（bodies）の id は 'g22' + 場所の 文字 + 's0' + 名前。しかけは doodle.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { r3 } = WORLDS.help, PI = Math.PI;
    function build() {
      const b = Builder('g22', T('ひとふでがきの しま', 'One-Stroke Isle'), 'chalk', { n1: [0.12, 0.30, 0.26], n2: [0.72, 0.92, 0.80], band: [0.2, 0.9, 0.3], sun: [0.4, 0.7, -0.5], sunc: [1, 1, 0.94], stars: 0.2 });
      const K = WORLDS.kit({ b, g: 'g22', dir, rev: 3, surf: 'board' }), { add, body, ent, down, launch, isl } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.3, surf: 'board' }, o || {})), gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2); ent('crystal', id, [0, 2, 0], { id: L }); };
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3([l[0] - 1.1, l[1], l[2]]), look }, o || {}));
      /* ゆかは 場所ごとに ちがう */ const FLOOR = { a: 'stage', b: 'roof', c: 'tile', d: 'quilt', e: 'brick', f: 'board', k: 'grass', l: 'stone', m: 'velvet' }, stage = (c, z, hx, hz, L, cx) => { const X = at([0, 0, z]), P = c + 's0p'; down(X(0, 8, 0), [hx + 18, 26, hz + 20]); slab(P, X, cx || 0, 0, 0, hx, hz, { surf: FLOOR[c] }); gem(c + 's0x', X, 0, 0, -hz - 6, L); return { X, P, B: 'g22' + P, rt: [] }; };

      // ================== a：線で かこむ ==================
      function placeA() {
        const { X, P, B, rt } = stage('a', 0, 14.4, 8.6, 'acr', 1.6);
        ent('qix', null, X(0, 1, 0), { id: 'qx', o: r3(X(0, 0, 0)), rd: [{ n: 0.55, d: [[9, 6, 2.6, 1.9]] }, { n: 0.6, d: [[6, 4, 2.7, 2.1], [13, 8, -2.3, 2.5]] }, { n: 0.6, d: [[5, 6, 3.4, 2.4], [13, 5, -2.8, 3.1]] }], fl: 'aa' }); rt.push({ enclose: K.pre + 'qx', fl: 'aa', max: 12000 });
        ent('heart', P, [13, 1.8, -5], {}); return { entry: { b: B, l: [-10.4, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [13.2, 1.4, 5.6], 'aL', 'aa') };
      }

      // ================== b：数字の お絵かき ==================
      function placeB() {
        const { X, P, B, rt } = stage('b', 190, 12.6, 9.4, 'bcr');
        ent('pcr', null, X(0, 1, 0), { id: 'pc', o: r3(X(1.4, 0, 1)), rd: [{g: ['#..#', '####', '.##.', '.##.']}, {g: ['..#..', '.###.', '#####', '.#.#.', '.###.']}, {g: ['.#...#', '.##.##', '######', '##.#.#', '.####.']}], fl: 'bb' }); rt.push({ picture: K.pre + 'pc', fl: 'bb', max: 12000 });
        ent('heart', P, [-11, 1.8, 7.4], {}); return { entry: { b: B, l: [-10.6, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [11, 1.4, -7.4], 'bL', 'bb') };
      }

      // ================== c：えのぐを ひろげる ==================
      function placeC() {
        const { X, P, B, rt } = stage('c', 380, 12, 9.4, 'ccr');
        ent('ecf', null, X(0, 1, 0), { id: 'ec', o: r3(X(0, 0, -1.6)), rd: [{g: ['bbbca', 'bbcbb', 'cbbac', 'aacba'], n: 4}, {g: ['cababb', 'ccacba', 'aaccac', 'cbcbca', 'ccbabb'], n: 6}, {g: ['cacbadc', 'acdacda', 'bcadaac', 'bbaccba', 'abdacbd'], n: 10}], fl: 'cc' }); rt.push({ spread: K.pre + 'ec', fl: 'cc', max: 9000 });
        ent('heart', P, [-10.4, 1.8, 7.4], {}); foe(P, [10, 1.4, 6], 'scrib', { w: 0.6 }); ent('shard', P, [9.8, 2, 0], { id: 's', req: 'cc' }); return { entry: { b: B, l: [-10, 1.3, 3] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：おなじ 絵の具を つなぐ ==================
      function placeD() {
        const { X, P, B, rt } = stage('d', 0, 12.6, 9, 'dcr');
        ent('nlk', null, X(0, 1, 0), { id: 'nk', o: r3(X(0, 0, 0)), d: [-10.6, 0], rd: [{g: ['.....', '.C.#.', 'ABC..', '.....', 'BA...']}, {g: ['..C.D#', '.A....', '.B.AB.', '......', '..C.D.']}, {g: ['.D....', '.B..A.', 'EC.D.B', '....A.', '......', '.E...C']}], fl: 'dd' }); rt.push({ connect: K.pre + 'nk', fl: 'dd', max: 12000 });
        ent('heart', P, [-10.6, 1.8, 7], {}); foe(P, [10.6, 1.4, -6.6], 'scrib', { w: 0.6 }); return { entry: { b: B, l: [-10.6, 1.3, 1.4] }, fw: [1, 0, 0], rt, end: launch(P, [10.8, 1.4, 6.6], 'dL', 'dd') };
      }

      // ================== e：ぬりあいっこ ==================
      function placeE() {
        const { X, P, B, rt } = stage('e', 190, 14.4, 9, 'ecr', 1);
        ent('trf', null, X(0, 1, 0), { id: 'tf', o: r3(X(0, 0, 0)), rd: [{ n: 0.5, r: [[7, 0, 3]] }, { n: 0.5, r: [[7, -4, 3.2], [7, 4, 3.2]] }, { n: 0.5, r: [[7, -5, 3.3], [8, 0, 3.6], [7, 5, 3.3]] }], fl: 'ee' }); rt.push({ turfwar: K.pre + 'tf', fl: 'ee', max: 12000 });
        ent('heart', P, [13, 1.8, -7], {}); return { entry: { b: B, l: [-12.4, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [13.6, 1.4, 6.4], 'eL', 'ee') };
      }

      // ================== f：チョークの しき ==================
      function placeF() {
        const { X, P, B, rt } = stage('f', 380, 14, 8, 'fcr');
        ent('mch', null, X(0, 1, 0), { id: 'mc', o: r3(X(0, 0, 0)), rd: [{s: '0-7=2'}, {s: '1-9=2'}, {s: '0-6=8'}, {s: '5+7=5'}], fl: 'ff' }); rt.push({ onestick: K.pre + 'mc', fl: 'ff', max: 9000 });
        ent('heart', P, [-12.4, 1.8, 6], {}); ent('shard', P, [12.4, 2, 5.4], { id: 's', req: 'ff' }); return { entry: { b: B, l: [-12.2, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== j：とまらない ひとふで ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], st = []; let n = 0; const C = [[0, 0, 0], [30, 3, 0], [60, 6, 0], [90, 9, 0]];
        [[[-3, 0], [2, -3], [6, 0], [2, 3], [-2, 5]], [[-4, -4], [0, 0], [5, 4], [6, -3], [0, -5.4], [-4, 4]], [[-2, 0], [2, 5], [6, 5], [6, -5], [2, -5], [2, 0], [-5, -5]], [[-3, 4], [1, 4], [5, 4], [6.4, 0], [5, -4], [1, -4], [-3, -4], [1.4, 0]]].forEach((l, k) => { const c = C[k], ob = [], d = [c[0] - 10.6, c[2]]; slab('js0' + k, X, d[0], c[1], d[1], 2.4, 2.4, { surf: ['stage', 'brick', 'grass', 'quilt'][k] }); slab('js0b' + k, X, c[0], c[1] - 1.4, c[2], 8.4, 7.6, { rr: 0.4 }); cp('js0' + k, [-1.2, 1.3, 1.4], 'jc' + k); l.forEach(([x, z]) => { const id = 'o' + (++n); ent('orb', null, X(c[0] + x, c[1] + 1.2, c[2] + z), { id, rad: 1.2 }); ob.push(K.pre + id); }); st.push({ c, d, a: 0, R: [8.6, 7.6], ob }); });
        const z = [103, 9, 0]; slab('js0z', X, z[0], z[1], z[2], 2.6, 3); down(X(48, 10, 0), [74, 34, 30]); ent('krv', null, X(0, 1, 0), { id: 'kv', o: r3(X(0, 0, 0)), st, z, fl: 'jj' }); rt.push({ scrawl: K.pre + 'kv', fl: 'jj', max: 9000 }); ent('shard', 'js0z', [1.2, 2.2, 0], { id: 's', req: 'orbs' }); ent('crystal', 'js01', [-1.4, 2, -1.4], { id: 'jcr' });
        return { entry: { b: 'g22js00', l: [-1.4, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== k：四角に くぎる ==================
      function placeK() {
        const { X, P, B, rt } = stage('k', 0, 12.4, 8.8, 'kcr');
        ent('skk', null, X(0, 1, 0), { id: 'sk', o: r3(X(0, 0, 0)), rd: [{g: ['..4.', '6..3', '....', '.3..']}, {g: ['8...2', '.....', '...2.', '....4', '9....']}, {g: ['....6.', '......', '..924.', '..2...', '4....3']}, {g: ['6.4....', '....6.2', '.......', '4....4.', '2..22.3']}], fl: 'kk' }); rt.push({ boxcut: K.pre + 'sk', fl: 'kk', max: 12000 }); ent('lumi', P, [10.6, 1.8, -5], { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', tol: 1.0 });
        ent('heart', P, [-10.6, 1.8, -6.6], {}); return { entry: { b: B, l: [-10.4, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [10.6, 1.4, 5.6], 'kL', 'kk') };
      }

      // ================== l：こすって さがす ==================
      function placeL() {
        const { X, P, B, rt } = stage('l', 190, 12, 8.8, 'lcr');
        ent('btl', null, X(0, 1, 0), { id: 'bt', o: r3(X(0, 0, 0)), rd: [{g: ['.....', '.aa..', '.....', '...b.', '...b.'], n: 9}, {g: ['a.....', 'a..bb.', 'a.....', '......', '.cccc.'], n: 12}, {g: ['.bbb..a', '......a', 'c.....a', 'c.dd..a', 'c......'], n: 15}], fl: 'll' }); rt.push({ rubout: K.pre + 'bt', fl: 'll', max: 12000 }); ent('lumi', P, [10.2, 1.8, -5], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', tol: 1.0 });
        ent('heart', P, [-10.2, 1.8, 6.6], {}); foe(P, [10, 1.4, 1], 'scrib', { w: 0.6 }); return { entry: { b: B, l: [-10, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [10.2, 1.4, 6], 'lL', 'll') };
      }

      // ================== m：ペンの 上げ下げ ==================
      function placeM() {
        const { X, P, B, rt } = stage('m', 380, 13, 11.4, 'mcr');
        ent('pnl', null, X(0, 1, 0), { id: 'pn', o: r3(X(0, 0, 0)), d: [-10.8, 0], rd: [{ R: 7, k: 1, a: 0, v: 0.085, s: [[0.1, 0.3], [0.42, 0.55], [0.7, 0.92]], m: 0.8 }, { R: 6.8, k: 3, a: 0.22, v: 0.085, s: [[0.06, 0.16], [0.24, 0.42], [0.5, 0.57], [0.66, 0.72], [0.82, 0.94]], m: 0.8 }, { R: 6.6, k: 5, a: 0.24, v: 0.08, s: [[0.05, 0.12], [0.18, 0.23], [0.29, 0.44], [0.5, 0.54], [0.6, 0.65], [0.71, 0.75], [0.81, 0.95]], m: 0.7 }], fl: 'mm' }); rt.push({ penlift: K.pre + 'pn', fl: 'mm', max: 9000 });
        ent('lumi', P, [11, 1.8, 0], { id: 'l2', n2: 2, req: 'mm' }); ent('heart', P, [-10.8, 1.8, -9], {}); return { entry: { b: B, l: [-11.4, 1.3, 2.4] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const trip = K.trip;
      trip('g22m1', [placeA, placeB, placeC], { mech: ['enclose', 'picture', 'spread'], goal: 'cross', name: T('かきかけの 道', 'The Unfinished Road'), desc: T('歩いた あとの 線で かこんで ぬり、数字から かくれた 絵を だし、えのぐを ひろげて 1色に しよう', 'Fence off the board with the line you leave behind, find the picture in the numbers, and spread one paint over everything.') },
        { id: 'g22x1', after: 1, pl: 'g22bs0p', pos: [[-9.6, 1.5, -7], [-9.6, 1.5, 5], [10.6, 1.5, 7], [0, 1.5, 8.4]], o: [100, 20, 190], trig: 'gold', dz: -30, sec: { k: 'stroke', way: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [1, 2], [1, 1], [2, 1], [2, 2], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [3, -1], [2, -1], [1, -1], [0, -1], [0, -2], [1, -2], [2, -2], [3, -2], [4, -2], [4, -1], [4, 0], [5, 0], [5, 1], [5, 2], [5, 3], [6, 3], [6, 2], [6, 1], [6, 0], [6, -1], [6, -2], [7, -2]] }, name: T('カキコの かきかけ', "Doodle's Unfinished Page"), desc: T('むずかしくて カキコが あきらめた、大きな ひとふでがき', 'A drawing so tricky that Doodle gave up halfway.'), hint: T('数字の お絵かきの 星で、金いろの らくがきを 3つ つかまえる', 'Catch three golden doodles on the number picture star') });
      trip('g22m2', [placeD, placeE, placeF], { mech: ['connect', 'turfwar', 'onestick'], goal: 'cross', name: T('まよいがきの 大きな 絵', 'The Great Big Scribble'), desc: T('線が まじわらない ように おなじ 色を つなぎ、らくがきたちと 広さを きそい、チョークを 1本 うごかして しきを なおそう', 'Join the matching paints without crossing lines, out-paint the scribbles, and mend a sum by moving one stick of chalk.') });
      trip('g22m4', [placeJ], { kind: 'comet', mech: ['scrawl'], goal: 'comet', name: T('らくがきの すいせい', 'Doodle Comet'), desc: T('とまらない チョークに のって ひとふでがき。じぶんの 線に ふれずに、かけらを ぜんぶ あつめよう', 'Ride a stick of chalk that never stops. Gather every piece without touching your own line.'), par: 80 });
      trip('g22hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['boxcut', 'rubout', 'penlift'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('数字の 広さの 四角に くぎり、黒ばんを こすって かくれた 絵を さがし、ペンを 上げ下げして 点線を なぞろう', 'Divide the board into boxes, rub it to find the hidden drawings, and lift the pen at every gap in the dotted line.'), par: 190 });
      b.d.deco = [{ dir: [0.5, 0.35, -0.75], r: 30, col: [0.75, 0.95, 0.8], ring: 0 }, { dir: [-0.7, 0.2, -0.6], r: 16, col: [1, 0.85, 0.7] }]; void PI; return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesDoodle = api;
})(typeof window !== 'undefined' ? window : globalThis);
