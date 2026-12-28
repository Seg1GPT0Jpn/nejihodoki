// ぐるぐる星わたり：g23 あさやけの みちの 場所。window.GalaxyPlacesDaybreak
// ---------------------------------------------------------------------------------
// テーマは「夜の おわりへ あかりを はこぶ」。設計は docs/galaxy-stage-plan.md。
//   m1 夜の いちばん むこう：a とうろうを おす / b ほしだま ころがし / c はばたいて 輪を くぐる
//   m2 おじいさんの かいだん：d 3まいの きまり / e 入れかえて けす / f 火の ききゅう
//   m3 ボス：g ゆめの めいろ / h 光の たね / z わるい ゆめ
//   hunt：k まわる 輪の すきま / l かぎの つかいみち / m 1まいの しゃしん
//   x1（m1 から）：さいごの とうだいの うら
// 体（bodies）の id は 'g23' + 場所の 文字 + 's0' + 名前。しかけは daybreak.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { r3 } = WORLDS.help;
    function build() {
      const b = Builder('g23', T('あさやけの みち', 'The Road to Dawn'), 'dawn', { n1: [0.34, 0.20, 0.46], n2: [1.0, 0.66, 0.44], band: [0.3, 0.6, 0.6], sun: [0.8, 0.12, -0.55], sunc: [1, 0.76, 0.52], stars: 0.5 });
      const K = WORLDS.kit({ b, g: 'g23', dir, rev: 3, surf: 'star' }), { add, body, ent, coinR, down, launch, isl } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.3, surf: 'star' }, o || {})), gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2); ent('crystal', id, [0, 2, 0], { id: L }); };
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3([l[0] - 1.1, l[1], l[2]]), look }, o || {}));
      /* ゆかは 場所ごとに ちがう */ const FLOOR = { a: 'stone', b: 'stage', d: 'velvet', e: 'tile', g: 'quilt', h: 'moss', k: 'brick', l: 'roof', m: 'grass' };
      const stage = (c, z, hx, hz, L, cx) => { const X = at([0, 0, z]), P = c + 's0p'; down(X(0, 8, 0), [hx + 18, 26, hz + 20]); slab(P, X, cx || 0, 0, 0, hx, hz, { surf: FLOOR[c] }); gem(c + 's0x', X, 0, 0, -hz - 6, L); return { X, P, B: 'g23' + P, rt: [] }; };
      // ふつうの 1場所：しかけ 1つと はっしゃ星（さいごなら かけら）
      const one = (c, z, hx, hz, k, id, d, fl, rk, o, last, f) => { const { X, P, B, rt } = stage(c, z, hx, hz, c + 'cr'); ent(k, null, X(0, 1, 0), Object.assign({ id, o: r3(X(0, 0, 0)), fl }, d)); rt.push({ [rk]: K.pre + id, fl, max: 12000 }); ent('heart', P, [-hx + 1.8, 1.8, hz - 1.8], {}); if (f) foe(P, [hx - 2, 1.4, -hz + 2.4], f, { w: 0.6 }); const r = { entry: { b: B, l: [-hx + 1.8, 1.3, 1.4] }, fw: [1, 0, 0], rt }; if (o) Object.assign(r, o(P, rt)); else if (last) { ent('shard', P, [hx - 1.8, 2, 0], { id: 's', req: fl }); r.last = K.pre + 's'; } else r.end = launch(P, [hx - 1.8, 1.4, hz - 2.4], c + 'L', fl); return r; };

      const placeA = () => one('a', 0, 12.6, 8.4, 'lpu', 'lu', { d: [-10.8, 0], rd: [{g: ['#....', '.....', 'S..$#', '#+...']}, {g: ['..#+..', '.$....', '.$#...', 'S...#+']}, {g: ['...$+.', '..$.#.', '##.#..', 'S.....', '....+#']}] }, 'aa', 'pushlamp');
      const placeB = () => one('b', 190, 14, 7.6, 'pnb', 'pn', { rd: [{p: [[3, 0], [4.5, -0.75], [4.5, 0.75], [6, -1.5], [6, 0], [6, 1.5]]}, {p: [[3, 0], [4.4, -0.7], [4.4, 0.7], [5.8, -1.4], [5.8, 0], [5.8, 1.4], [7.2, -2.1], [7.2, -0.7], [7.2, 0.7], [7.2, 2.1]], k: [[-1.5, 0, 0.7]]}, {p: [[2, -2.6], [3.4, -3.3], [3.4, -1.9000000000000001], [2, 2.6], [3.4, 1.9000000000000001], [3.4, 3.3]], b: 3}, {p: [[3, -2.2], [4.4, -2.9], [4.4, -1.5], [5.8, -3.6], [5.8, -2.2], [5.8, -0.8], [3, 2.2], [4.4, 1.5], [4.4, 2.9], [5.8, 0.8], [5.8, 2.2], [5.8, 3.6]], k: [[-1, 0, 0.8]], b: 3}] }, 'bb', 'starbowl');

      // ================== c：はばたいて 輪を くぐる ==================
      function placeC() {
        const X = at([0, 0, 380]), rt = [], G = [[2, 3.4, 5, 4, 2.4, 3.6], [2, 4, 6, 3.6, 1.2, 3, 5.4, 6.6], [3, 6, 7, 4, 1, 3.4, 6.4, 3.4, 1.6, 4.6]], st = []; let x = 0, y = 0; G.forEach((g, k) => { slab('cs0' + k, X, x - 0.6, y, 0, 2.8, 3, { surf: ['grass', 'stage', 'stone'][k] }); cp('cs0' + k, [-1.6, 1.3, 1.8], 'cc' + k); st.push({ p: [x, y, 0], g, dx: 6.4, r: [1.7, 1.55, 1.45][k] }); x += 5 + (g.length - 1) * 6.4 + 9; y += 2; }); slab('cs0z', X, x, y, 0, 4, 4); down(X(x / 2, y / 2 + 4, 0), [x / 2 + 28, 32, 26]);
        ent('gld', null, X(0, 1, 0), { id: 'gd', o: r3(X(0, 0, 0)), st, z: [x - 1, y, 0], fl: 'cc' }); rt.push({ wings: K.pre + 'gd', fl: 'cc', max: 12000 }); ent('crystal', 'cs01', [0, 2, -2], { id: 'ccr' }); ent('heart', 'cs01', [-1.4, 1.8, 2], {}); foe('cs0z', [1.6, 1.4, 2], 'moth', { w: 0.6, alt: 1 }); ent('shard', 'cs0z', [2, 2, 0], { id: 's', req: 'cc' });
        return { entry: { b: 'g23cs00', l: [-1.4, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      const placeD = () => one('d', 0, 12, 8.4, 'sct', 'sc', { rd: [{c: ['110', '222', '121', '122', '022'], w: 5}, {c: ['001', '120', '200', '102', '011', '002'], w: 3}, {c: ['000', '120', '011', '001', '101', '211', '220', '100', '221'], w: 3}, {c: ['010', '011', '101', '121', '212', '222', '002', '001', '102'], w: 3}] }, 'dd', 'trios', null, 0, 'fuda');
      const placeE = () => one('e', 190, 11, 8.6, 'mtc', 'mt', { rd: [{g: ['....', 'bba.', 'aab.'], n: 1}, {g: ['.....', 'aabb.', 'bbaab'], n: 2}, {g: ['.....', '..a..', 'bbcba', 'ccacc'], n: 2}, {g: ['.....', '.ba..', 'abc..', 'bacc.'], n: 3}] }, 'ee', 'swapthree');

      // ================== f：火の ききゅう ==================
      function placeF() {
        const X = at([0, 0, 380]), rt = [], pd = [[0, 0, 0], [13, 5, 0], [24, 11, 7], [34, 16, -5], [46, 22, 2], [56, 29, -6]]; pd.forEach((p, k) => { slab('fs0' + k, X, p[0], p[1], p[2], k === pd.length - 1 ? 3.6 : 2.5, k === pd.length - 1 ? 3.6 : 2.5, { surf: ['stone', 'brick', 'grass', 'stage', 'tile', 'grass'][k] }); cp('fs0' + k, [-1.5, 1.3, 1.5], 'fc' + k); }); down(X(28, 14, 0), [54, 44, 36]);
        ent('ldr', null, X(0, 1, 0), { id: 'ld', o: r3(X(0, 0, 0)), pd, fl: 'ff' }); rt.push({ firelift: K.pre + 'ld', fl: 'ff', max: 12000 }); ent('crystal', 'fs02', [1.5, 2, 1.5], { id: 'fcr' }); ent('heart', 'fs03', [1.5, 1.8, 1.5], {}); ent('shard', 'fs05', [2, 2, 0], { id: 's', req: 'ff' });
        return { entry: { b: 'g23fs00', l: [-1.2, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      const placeG = () => one('g', 0, 16, 9.4, 'pcm', 'pm', { d: [-14.4, 0], rd: [{g: ['.......', '.#.#.#.', 'S...o..', '.#.#.#.', '...N...'], s: [0], v: 3.4}, {g: ['o.......o', '.#.#.#.#.', '.#.....#.', 'S..#N#...', '.#.....#.', '.#.#.#.#.', '.........'], s: [0, 2], v: 3.8}, {g: ['...#...#..o', '.#...#...#.', '.##.###.##.', 'S....N.....', '.##.###.##.', '.#...#...#.', 'o..#...#...'], s: [0, 1, 2], v: 4.1}] }, 'gg', 'dreammaze');
      const placeH = () => one('h', 190, 13, 8, 'sdb', 'sd', { d: [-11.4, 0], rd: [{g: ['...x.c', '.#x#.#', 'S..x..', '.#.#x#', '...xc.'], f: 2, n: 1}, {g: ['..x.x.c', '.#.#x#.', 'S.x.c.x', '.#x#.#x', '..x.x.c'], f: 2, n: 2}, {g: ['.xx.c.xc', '.#.#x#x#', 'S.x.x.xx', '.#x#.#.#', '..xcx.xc'], f: 3, n: 2}] }, 'hh', 'lightseed');

      // ================== z：わるい ゆめ ==================
      function placeZ() {
        const X = at([0, 0, 380]), rt = [], P = 'zs0p'; down(X(0, 8, 0), [40, 30, 40]); isl(P, X(0, -1.2, 0), 15, { hh: 1.2 });
        ent('boss', P, [0, 1.2, 9], { id: 'boss', rad: 1.7, flat: 1, rim: 13, cam: 1, ctr: 1, cool: 1, peg: 1, charge: 1, gap: 0.75, hp: 6, spd: 0.6, rs: 9, stun: 5.4, look: 'cardgen' }); ent('dre', P, [0, 1, 0], { id: 'dm', lk: ['cardgen', 'cardgen', 'moonmoth', 'moonmoth', 'horse', 'horse'], sh: [[0], [0, 1], [0, 1], [1, 2], [0, 2], [0, 1, 2]], bv: [2, 2.2, 2.4, 2.4, 2.6, 2.6], sv: [0.9, 0.9, 0.95, 1, 1, 1], gp: [6, 5.6, 5.2, 5, 4.6, 4.4], wn: [1.3, 1.25, 1.2, 1.1, 1, 1] }); ent('heart', P, [0, 2.4, -10.6], {}); ent('heart', P, [-10.6, 2.4, 0], {}); ent('heart', P, [10.6, 2.4, 0], {}); coinR(P, 5, 7.4, 2.4);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.6, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g23' + P, l: [0, 1.8, -7.4] }, fw: [0, 0, 1], rt, last: K.pre + 's' };
      }

      const lumi = (c, n, hx) => (P, rt) => { ent('lumi', P, [hx - 1.8, 1.8, -4.6], { id: 'l' + n, n2: n, req: c + c }); rt.push({ to: K.pre + 'l' + n, tol: 1.0 }); return { end: launch(P, [hx - 1.8, 1.4, 5], c + 'L', c + c) }; };
      const placeK = () => one('k', 0, 11, 9, 'rgs', 'rn', { d: [-7.6, 0], rd: [{ w: [1.1, -1.4], g: 0.34 }, { w: [1.5, -1.2, 1.9], g: 0.3 }, { w: [1.7, -2, -1.4], g: 0.28 }, { w: [-1.7, 1.3, -2.1, 2.4], g: 0.28 }] }, 'kk', 'ringgap', lumi('k', 0, 11), 0, 'moth');
      const placeL = () => one('l', 190, 12.4, 8.6, 'kdr', 'kd', { d: [-10.8, 0], rd: [{g: ['.AA...', 'a##.a.', 'S.##.G', '#aAA#a']}, {g: ['SA.#..a', 'a#.#..#', '#.aA...', 'A..#..G', '#.#Aa..']}, {g: ['#a.##...', 'S#B##...', '..b.A...', '..b.#..#', '#A#B#.aG']}] }, 'll', 'keyroute', lumi('l', 1, 12.4));
      function placeM() {
        const { X, P, B, rt } = stage('m', 380, 12.6, 12.6, 'mcr'); ent('pht', null, X(0, 1, 0), { id: 'ph', o: r3(X(0, 0, 0)), rd: [{ b: [[4, 0.5, 0], [4, 0.5, 2.6]], f: 0.9 }, { b: [[5, 0.7, 0], [4, -0.5, 1.6]], f: 0.93, c: [6, 0.6] }, { b: [[5, 0.6, 0], [3, -0.8, 1], [4, 0.45, 3]], f: 0.88, c: [6.4, 0.5] }, { b: [[5, 0.55, 0], [4, -0.7, 1], [3, 0.9, 2], [5.4, -0.4, 4]], f: 0.86, c: [7, -0.7] }, { b: [[6, 0.5, 0], [5, -0.65, 1], [3, 0.95, 2], [5.4, -0.4, 4], [2, 1.2, 0]], f: 0.85, c: [7.4, 0.8] }], fl: 'mm' }); rt.push({ photo: K.pre + 'ph', fl: 'mm', max: 12000 });
        ent('lumi', P, [0, 1.8, 0], { id: 'l2', n2: 2, req: 'mm' }); ent('heart', P, [-10.6, 1.8, -10], {}); return { entry: { b: B, l: [-10.6, 1.3, 2] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const trip = K.trip;
      trip('g23m1', [placeA, placeB, placeC], { mech: ['pushlamp', 'starbowl', 'wings'], goal: 'cross', name: T('夜の いちばん むこう', 'The Far Side of Night'), desc: T('おすと もどせない とうろうを 台へ はこび、ほしだまで ピンを ぜんぶ たおし、光の はねで 輪を くぐろう', 'Push lanterns onto their stands, knock down every pin with a rolling star, and beat your wings of light through the rings.'), par: 230 },
        { id: 'g23x1', after: 1, pl: 'g23bs0p', pos: [[-12, 0.9, -5.8], [-12, 0.9, 5.8], [12.6, 0.9, -5.8], [8, 1.4, 6.2]], o: [100, 20, 190], trig: 'torch', dz: -30, sec: { k: 'cardtower', n: 16 }, name: T('さいごの とうだいの うら', 'Behind the Last Lighthouse'), desc: T('だれも 見ていなくても、あかりは ついている', 'A light stays lit even when no one is there to see it.'), hint: T('ほしだまの 星に、火の ない とうろうが 4つ', 'Four cold lanterns stand on the star where the pins are') });
      trip('g23m2', [placeD, placeE, placeF], { mech: ['trios', 'swapthree', 'firelift'], goal: 'cross', name: T('おじいさんの かいだん', "Grandpa's Stairway"), desc: T('きまりに 合う 3まいを 見つけ、星を 入れかえて ぜんぶ けし、火の ききゅうで そっと 段に おりよう', 'Find the three cards that belong together, swap stars until none are left, and set the fire balloon down gently on each step.'), par: 230 });
      trip('g23m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g23m3s', mech: ['dreammaze', 'lightseed', 'gathershades'], goal: 'boss', name: T('ヒカの わるい ゆめ', "Glim's Bad Dream"), desc: T('ゆめの めいろで 光を あつめ、光の たねで やみを はじこう。追って くる かげを 1つに かさねると、わるい ゆめが さめる！', 'Gather light in the dream maze and burst the dark with seeds of light. Draw the shades that chase you into one, and the bad dream wakes!'), par: 260 });
      trip('g23hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['ringgap', 'keyroute', 'photo'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('まわる 輪の すきまを そろえ、かぎの つかいみちを 考え、みんなを 1まいの しゃしんに おさめよう', 'Line up the gaps in the turning rings, spend your keys wisely, and fit everybody into one photograph.'), par: 190 });
      b.d.deco = [{ dir: [0.75, 0.05, -0.65], r: 64, col: [1, 0.7, 0.45], ring: 0 }, { dir: [-0.6, 0.4, -0.6], r: 16, col: [0.7, 0.65, 1] }]; return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesDaybreak = api;
})(typeof window !== 'undefined' ? window : globalThis);
