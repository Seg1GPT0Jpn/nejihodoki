// ぐるぐる星わたり：g8 ほしの おうかんの 場所。window.GalaxyPlacesCrown
// ---------------------------------------------------------------------------------
// テーマは「星空の きまりを、じぶんの 手で 動かす」。設計は docs/galaxy-stage-plan.md。
//   m1 ほしの みち：a 星を むすぶ 庭 / b あるくと すすむ 時 / c 星の がっちゃんこ
//   m2 すいせい：f 小さな 星の つぶ（g8v1 は 重さ はんぶん）
//   hunt：g わの 塔 / h 星座の 床 / k 星の すなの はかり
//   m3 ラスボス：p 友だちの 手 / q いれかわり星 / r ふたごの 星 / z おうさまの 玉座
// 体（bodies）の id は 'g8' + 場所の 文字 + 's0' + 名前。しかけは crown.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g8', T('ほしの おうかん', 'Crown of Stars'), 'star', { n1: [0.2, 0.1, 0.5], n2: [1, 0.85, 0.4], band: [0.3, 0.8, 0.5], sun: [0.5, 0.6, -0.6], sunc: [1, 0.95, 0.8], stars: 1.2, lens: [0.1, 0.35, 0.93, 0.22] });
      b.d.deco = [{ dir: [0.5, 0.3, -0.8], r: 54, col: [1, 0.85, 0.4], ring: 1 }, { dir: [-0.8, 0.3, 0.4], r: 22, col: [0.6, 0.7, 1] }, { dir: [0.1, -0.5, -0.85], r: 16, col: [1, 0.6, 0.8] }];
      const K = WORLDS.kit({ b, g: 'g8', dir, rev: 3, surf: 'star' }), { add, mul, nrm, body, ent, ll, pt, coins, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), TAU = Math.PI * 2;
      const foe = (bid, l, look, o) => ent(look === 'starburst' ? 'spike' : 'walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); if (rt) { rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); } };
      const sink = (id, p, h, fl, o) => body(id, 'b', add(p, [0, -7, 0]), Object.assign({ h, rr: 0.1, surf: 'metal', cv: 1, gw: { v: fl, d: [0, -7, 0], T: 0.8 } }, o || {})); // かべ：しるしが 立つと さがる

      // 足もとから 出たり ひっこんだりする 星の とげ。正しい 道と しかけの まわりには おかない
      const thorns = (l, d) => l.forEach((q, i) => ent('spike', q[0], [q[1], 1.45, q[2]], { look: 'starburst', pulse: { T: 3.0, d: d || 0.4, o: (i * 0.37) % 1 } }));

      // ================== a：星を むすぶ 庭（お手本の 星座と おなじ 形に 糸を はる） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = []; down(X(60, 8, 0), [79, 26, 26]);
        const yard = (n, x, sp, pic, fl, way) => { const P = sp.map(q => r3(X(x + q[0], 0.9, q[1]))); ent('cst', null, X(x, 0.9, 0), { id: 'cs' + n, sp: P, pic: pic.map(q => [Math.min(q[0], q[1]), Math.max(q[0], q[1])]), fl, sky: r3(X(x + 11.5, 7.4, 0)) }); rt.push({ tie: K.pre + 'cs' + n, way, fl }); };
        isl('as0a', X(0, -1, 0), 9); yard('a', 0, [[-2, -5], [5, 0], [-2, 5]], [[0, 1], [1, 2], [0, 2]], 'aa', [0, 1, 2, 0]); steps(X, rt, 'a', 'u', [12.2, 16.8], 0, 0, 'aa');
        // 2つめ：つかわない 星も ある
        isl('as0b', X(29.6, -1, 0), 10); pt('ab', 'as0b', [-8.6, 1.5, 0]); hop(rt, 'ab', 5, 1.4); ent('cp', 'as0b', [-8.4, 1.5, 3], { id: 'acp' }); yard('b', 29.6, [[-6.4, -4.6], [-1.6, -6.6], [2.4, -3], [7, -4], [7.4, 2], [2.8, 2.4], [-4, 5.6]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 5]], 'ab', [0, 1, 2, 3, 4, 5, 2]); steps(X, rt, 'a', 'v', [42.8, 47.4], 0, 0, 'ab');
        // 3つめ：はなれ小島の 五つ星。まん中の 島を とおって、ひとふでで
        const C1 = 62, R1 = 8, Q1 = [0, 1, 2, 3, 4].map(i => { const a = Math.PI + i * TAU / 5; return [cosD(a) * R1, sinD(a) * R1]; }); Q1.forEach((q, i) => { isl('as0t' + i, X(C1 + q[0], -1, q[1]), 2.3); pt('at' + i, 'as0t' + i, [0, 1.5, 0]); }); isl('as0h', X(C1, -1, 0), 2.6); pt('ah', 'as0h', [0, 1.5, 0]);
        ent('cst', null, X(C1, 0.9, 0), { id: 'csd', sp: Q1.map(q => r3(X(C1 + q[0], 0.9, q[1]))), pic: [[0, 2], [2, 4], [1, 4], [1, 3], [0, 3]], fl: 'ad', sky: r3(X(C1 + 11.5, 7.4, 0)) }); hop(rt, 'at0', 6.0, 1.2); ent('cp', 'as0t0', [0, 1.5, 1.2], { id: 'acd' }); rt.push({ star: K.pre + 'csd', n: 0 }); [2, 4, 1, 3, 0].forEach((n, i, a) => { hop(rt, 'ah', 6.4, 1.2); hop(rt, 'at' + n, 6.2, 1.2); const w = i ? a[i - 1] : 0; rt.push({ star: K.pre + 'csd', n, set: [Math.min(n, w), Math.max(n, w)] }); }); hop(rt, 'ah', 6.4, 1.2); steps(X, rt, 'a', 'x', [70.2, 75], 0, 0, 'ad');
        // 4つめ：糸の 橋。まん中へ わたすには、どの 2つを むすぶ？
        const C = 91.2, R = 12, SP = [], can = []; for (let i = 0; i < 8; i++) { const a = Math.PI + i * TAU / 8, p = [C + cosD(a) * R, sinD(a) * R]; isl('as0r' + i, X(p[0], -1, p[1]), 2.4); SP.push(r3(X(p[0], 0.9, p[1]))); pt('ar' + i, 'as0r' + i, [0, 1.5, 0]); }
        isl('as0m', X(C, -1, 0), 2.4); for (let i = 0; i < 4; i++) can.push([i, i + 4]); for (let i = 0; i < 8; i++) { const j = (i + 3) % 8; can.push([Math.min(i, j), Math.max(i, j)]); }
        ent('cst', null, X(C, 0.9, 0), { id: 'csc', sp: SP, can, max: 1, fl: 'ac', mid: r3(X(C, 0.6, 0)) }); can.forEach(([i, j]) => { const p = SP[i], q = SP[j], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.sqrt(dx * dx + dz * dz), n = Math.round(Math.atan2(dz, dx) * 1e6) / 1e6; body('as0l' + i + j, 'b', [(p[0] + q[0]) / 2, -0.3, (p[2] + q[2]) / 2], { h: r3([l / 2 - 1.9, 0.2, 1.15]), rr: 0.1, surf: 'paper', nv: 1, g: 0, rot: [0, -n, 0], mg: { k: 'lnk', e: K.pre + 'csc', a: i, b: j } }); });
        hop(rt, 'ar0', 5, 1.2); ent('cp', 'as0r0', [0, 1.5, 1], { id: 'acq' }); rt.push({ star: K.pre + 'csc', n: 0 }); [1, 2, 3, 4].forEach(i => hop(rt, 'ar' + i, 7.2, 1.2)); rt.push({ star: K.pre + 'csc', n: 4, set: [0, 4] }); pt('am', 'as0m', [0, 1.5, 0]); rt.push({ cross: 'am' }, { cross: 'ar4' }); steps(X, rt, 'a', 'w', [107.8, 112.4], 0, 0, 'ac');
        isl('as0e', X(119.4, -1, 0), 4.6); pt('ae', 'as0e', [-3, 1.5, 0]); hop(rt, 'ae', 5, 1.3);
        foe('as0b', [-2, 1.6, 0], 'cometkid', { c: [-2, 1.6, 1.6], w: 0.7 }); coinR('as0a', 6, 7.6, 2); coinP([X(12.2, 1.8, 0), X(16.8, 1.8, 0), X(42.8, 1.8, 0), X(47.4, 1.8, 0), X(C - 6, 1.6, 0), X(C + 6, 1.6, 0)]); isl('as0x', X(29.6, -1, -14.4), 2.2); ent('crystal', 'as0x', [0, 2, 0], { id: 'acr' }); ent('heart', 'as0b', [0, 2, 8], {});
        thorns([['as0a', -5, 0.6]]);
        return { entry: { b: 'g8as0a', l: [-7, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('as0e', [2.4, 1.6, 0], 'aL', 'ac') };
      }

      // ================== b：あるくと すすむ 時（とまると、星も とまる） ==================
      function placeB() {
        const O = [190, 0, 0], X = at(O), rt = []; down(X(68, 14, 0), [90, 44, 26]); const orp = (n, e, x, y, r, o) => body('bs0' + n, 'y', X(x, y - 1, 0), { r, hh: 0.5, rr: 0.25, surf: 'moonr', cv: 1, mg: Object.assign({ k: 'orp', e: K.pre + e, c: r3(X(x, y - 0.5, 0)), a0: 0, w: 0.085 }, o) });
        const ctl = (id, x, hx, o) => ent('orr', null, X(x, 1, 0), Object.assign({ id, c: r3(X(x, 6, 0)), h: [hx, 40, 24] }, o || {}));
        // 1つめ：歩くと 台が まわって くる。のったら、台の 上で 歩く
        isl('bs0a', X(0, -1, 0), 5); ctl('ora', 10, 14.6); orp('d0', 'ora', 15, 0, 2.6, { r: 7 }); isl('bs0b', X(29.7, -1, 0), 5); rt.push({ walkt: K.pre + 'ora', on: 'g8bs0a', till: 'g8bs0d0', x: 190 + 8, r: 2.4 }, { rideo: 'g8bs0d0' }, { walkt: K.pre + 'ora', on: 'g8bs0d0', till: 'g8bs0d0', x: 190 + 22, r: 1.1 }, { offo: 'bb' }); pt('bb', 'bs0b', [-2.6, 1.5, 0]);
        // 2つめ：はんたいに まわる 台へ のりかえる
        ent('cp', 'bs0b', [-1, 1.5, 3], { id: 'bcp' }); ctl('orb', 49.2, 24.5); orp('d1', 'orb', 44.7, 0, 2.6, { r: 7, a0: 0.9 }); orp('d2', 'orb', 64.1, 0, 2.6, { r: 7, w: -0.17, a0: 1.8 }); isl('bs0c', X(78.8, -1, 0), 5);
        rt.push({ walkt: K.pre + 'orb', on: 'g8bs0b', till: 'g8bs0d1', x: 190 + 37.7, r: 2.4 }, { rideo: 'g8bs0d1' }, { walkt: K.pre + 'orb', on: 'g8bs0d1', till: 'g8bs0d1', x: 190 + 51.7, r: 1.1, also: ['g8bs0d2', 190 + 57.1] }, { rideo: 'g8bs0d2' }, { walkt: K.pre + 'orb', on: 'g8bs0d2', till: 'g8bs0d2', x: 190 + 71.1, r: 1.1 }, { offo: 'bc' }); pt('bc', 'bs0c', [-2.6, 1.5, 0]);
        // 3つめ：かんらん車。歩くと のぼる
        ent('cp', 'bs0c', [-1, 1.5, 3], { id: 'bcq' }); ctl('orw', 86.6, 12.8); orp('d4', 'orw', 89.4, 6.2, 2.5, { r: 6.2, a0: -Math.PI / 2 - 1.1, w: 0.075, ax: 'z' }); isl('bs0f', X(99.8, 12.4, 0), 5); rt.push({ walkt: K.pre + 'orw', on: 'g8bs0c', till: 'g8bs0d4', x: 190 + 86.2, r: 0.8, y: 1.0 }, { rideo: 'g8bs0d4' }, { walkt: K.pre + 'orw', on: 'g8bs0d4', till: 'g8bs0d4', x: 190 + 89.4, r: 1.6, y: 12.4 }, { offo: 'bf' }); pt('bf', 'bs0f', [-2.6, 1.5, 0]);
        // 4つめ：行ってしまった 台を、時を もどして よびもどす
        ent('cp', 'bs0f', [-1, 1.5, 3], { id: 'bcs' }); ctl('orc', 127, 27.4, { lo: 0, hi: 34, th0: 34 }); body('bs0d3', 'y', X(107.8, 12.9, 0), { r: 2.8, hh: 0.5, rr: 0.25, surf: 'moonr', cv: 1, mg: { k: 'orp', e: K.pre + 'orc', c: r3(X(107.8, 12.9, 0)), d: [28, 7, 0], w: 1 / 34 } }); ent('orl', 'bs0f', [1.6, 1.3, -2.8], { id: 'ol0', of: K.pre + 'orc' }); ent('orl', 'bs0d3', [0, 0.8, 0], { id: 'ol1', of: K.pre + 'orc' }); isl('bs0e', X(143.8, 19.4, 0), 5);
        rt.push({ lev: K.pre + 'ol0', d: -1 }, { walkt: K.pre + 'orc', on: 'g8bs0f', till: 'g8bs0d3', x: 190 + 107.8, r: 2 }, { rideo: 'g8bs0d3' }, { lev: K.pre + 'ol1', d: 1 }, { walkt: K.pre + 'orc', on: 'g8bs0d3', till: 'g8bs0d3', x: 190 + 135.8, r: 1.7 }, { offo: 'be' }); pt('be', 'bs0e', [-2.4, 1.5, 0]);
        foe('bs0b', [2, 1.6, -2], 'nova', { c: [1.6, 1.6, -1.6], w: 0.4, alt: 1.6, hop: { T: 3, h: 1.0 } }); coinP([X(8, 1.6, 0), X(22, 1.6, 0), X(37.7, 1.6, 0), X(54.4, 2.2, 0), X(71.1, 1.6, 0), X(116, 18, 0), X(126, 20.4, 0)]); ent('crystal', null, X(19.95, 1.8, -4.95), { id: 'bcr' }); ent('heart', 'bs0c', [2, 2, 2.6], {});
        thorns([['bs0a', 0.4, -3.1], ['bs0c', -1, 1.1]]);
        return { entry: { b: 'g8bs0a', l: [-3, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0e', [2.6, 1.6, 0], 'bL') };
      }

      // ================== c：星の がっちゃんこ（おなじ 大きさを ぶつけて 大きな 星に） ==================
      function placeC() {
        const X = at([460, 0, 0]), rt = []; down(X(40, 8, 0), [60, 26, 24]);
        const board = (n, x, R, map, need, fl, sol, z) => { isl('cs0' + n, X(x, -1, 0), R); ent('mrg', 'cs0' + n, [0, 1.75, 0], { id: 'mb' + n, map, c: 2.7, need, fl }); map.forEach((r, i) => [...r].forEach((c, j) => { if (c === '#') body('cs0' + n + 'r' + i + j, 'b', X(x + (j - (r.length - 1) / 2) * 2.7, 0.7, (i - (map.length - 1) / 2) * 2.7), { h: [0.95, 0.75, 0.95], rr: 0.3, surf: 'stone', g: 0, nv: 0 }); })); if (z) ent('mrl', 'cs0' + n, [z[0], 1.3, z[1]], { id: 'ml' + n, of: K.pre + 'mb' + n }); rt.push({ merge: K.pre + 'mb' + n, sol, fl }); };
        board('a', 0, 9, ['.....', '1...1', '.....'], 2, 'ca', [[0, 1, 0]]); steps(X, rt, 'c', 'u', [12.2, 16.8], 0, 0, 'ca');
        pt('cb', 'cs0b', [-9.4, 1.5, 0]); hop(rt, 'cb', 5, 1.3); ent('cp', 'cs0b', [-9.2, 1.5, 3], { id: 'ccp' }); board('b', 30.6, 11, ['..1..', '.#.11', '.#..1', '.....'], 3, 'cb', [[2, 0, 0], [3, 1, 3], [3, 0, 0], [4, 2, 3], [4, 0, 1]], [-6.6, 7.4]); steps(X, rt, 'c', 'v', [44.8, 49.4], 0, 0, 'cb');
        pt('cc', 'cs0c', [-10.6, 1.5, 0]); hop(rt, 'cc', 5, 1.3); ent('cp', 'cs0c', [-10.4, 1.5, 3], { id: 'ccq' }); board('c', 64.4, 12.2, ['.#1.1', '.....', '.1##.', '.....', '..#1.'], 3, 'cc', [[2, 0, 1], [4, 0, 1], [2, 1, 0], [4, 4, 2], [1, 2, 3], [1, 1, 0], [4, 1, 1], [4, 4, 2]], [-8.4, 8]);
        pt('cs', 'cs0c', [9.4, 1.5, 0]); rt.push({ to: 'cs', tol: 1.2 }); foe('cs0b', [8.4, 1.6, 4], 'starburst', { pulse: { T: 3.0, d: 0.5, o: 0 } }); foe('cs0c', [0, 1.6, 9.6], 'cometkid', { c: [1.6, 1.6, 9.6], w: 0.7 }); coinR('cs0b', 6, 9.6, 2); coinP([X(12.2, 1.8, 0), X(16.8, 1.8, 0), X(44.8, 1.8, 0), X(49.4, 1.8, 0)]); isl('cs0x', X(30.6, -1, -15.4), 2.2); ent('crystal', 'cs0x', [0, 2, 0], { id: 'ccr' }); ent('heart', 'cs0b', [3, 2, -9], {});
        ent('shard', 'cs0c', [10, 1.6, 0], { id: 's', req: 'cc' }); return { entry: { b: 'g8cs0a', l: [-7.4, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== f：小さな 星の つぶ（すいせい） ==================
      function placeF() {
        const rt = [], P = [[0, 0, 0, 5, 3], [10.4, 1.4, 2, 2.6, 2], [17.4, 3.6, -1.6, 2.1, 1], [24, 1, -4.6, 1.8, 1], [31.6, 2.2, -1, 3, 3], [39, 5.6, 2.4, 1.8, 1], [45, 8.6, -0.4, 2, 1], [52.6, 7.2, -4.6, 3, 3], [62.2, 9.6, -1, 2.2, 2], [70.6, 11, 2, 2.2, 2], [79.4, 11.6, 0.4, 1.8, 1], [86.6, 13.4, -2.4, 3, 3], [94.4, 16, 0.4, 1.8, 1], [102.4, 14.6, -2.6, 2.6, 3], [110.4, 12.6, 1.4, 1.9, 1], [118.2, 10.6, -1.4, 2.3, 2], [127, 8.6, 0, 4, 0]], N = P.length - 1;
        const MV = { 3: { d: [0, 0, 3], T: 5.4 }, 6: { d: [0, 2.4, 0], T: 5.4 }, 12: { d: [0, 0, 3.6], T: 5.4 } }, W = 8; let nO = 0; // 8と 9は、おたがいの まわりを まわる ふたご星
        P.forEach((p, i) => { const tw = i === W || i === W + 1, C = mul(add(P[W].slice(0, 3), P[W + 1].slice(0, 3)), 0.5); body('fs0p' + i, 's', p.slice(0, 3), { r: p[3], gr: 6.4, surf: i % 3 === 1 ? 'moonr' : 'star', mv: MV[i] ? [Object.assign({ t: 'lin', ph: 0.13 * i }, MV[i])] : tw ? [{ t: 'orbit', c: C, a: [0, 1, 0], T: 9, ph: 0 }] : undefined });
          const os = []; for (let k = 0; k < p[4]; k++) { const id = 'o' + (++nO); os.push(K.pre + id); ent('orb', 'fs0p' + i, mul(p[4] === 1 ? nrm([-0.5, -0.8, 0.35]) : p[4] === 2 ? nrm([0, k ? -1 : 0.3, k ? 0.5 : -1]) : nrm([k === 2 ? 0.1 : -0.3, [0.35, -0.95, -0.1][k], [-1, 0.1, 1][k]]), p[3] + 1.1), { id }); } rt.push({ planet: 'g8fs0p' + i, orbs: os }); });
        [4, 7, 11].forEach((n, i) => ent('cp', 'fs0p' + n, [0, P[n][3] + 1, 0], { id: 'fc' + 'pqs'[i] })); ent('heart', 'fs0p7', [1.2, -3.8, 0], {}); ent('crystal', 'fs0p11', [1.6, -3.7, 0], { id: 'fcr' }); foe('fs0p0', [3.4, -4.6, 0], 'cometkid', { flat: 0, ax: [1, 0, 0], w: 0.5 }); ent('shard', 'fs0p' + N, [0.6, 5, 0], { id: 's', req: 'orbs' });
        return { entry: { b: 'g8fs0p0', l: [-2, 5.2, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：わの 塔（つみかえて、のぼる） ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = [], RR = s => 0.95 + 0.6 * s; down(X(45, 8, 0), [65, 26, 24]);
        const tower = (n, x, R, ps, n0, goal, fl, sol) => { if (n === 'a') isl('gs0a', X(x, -1, 0), R); ent('han', null, X(x, 1, 0), { id: 'hn' + n, pg: ps.map(p => r3(X(x + p[0], 0, p[1]))), n0, goal, fl }); n0.forEach((a, k) => a.forEach((s, j) => body('gs0' + n + 'k' + s, 'y', X(x + ps[k][0], 0.4 + j * 0.8, ps[k][1]), { r: RR(s), hh: 0.4, rr: 0.2, surf: 'cardb', g: 0, nv: 1, mg: { k: 'hrg', e: K.pre + 'hn' + n, s } }))); rt.push({ hanoi: K.pre + 'hn' + n, sol, fl }); };
        tower('a', 0, 10, [[-3, -5.4], [-3, 5.4], [5, 0]], [[2, 1], [], []], 2, 'ga', [[0, 1], [0, 2], [1, 2]]); steps(X, rt, 'g', 'u', [13.2, 17.8], 0, 0, 'ga');
        pt('gm', 'gs0m', [-8, 1.5, 0]); hop(rt, 'gm', 5, 1.4); isl('gs0m', X(31.2, -1, 0), 10); ent('cp', 'gs0m', [-8, 1.5, 3], { id: 'gcm' }); tower('m', 31.2, 10, [[-3, -5.4], [-3, 5.4], [5, 0]], [[3, 1], [2], []], 2, 'gm', [[0, 1], [0, 2], [1, 0], [1, 2], [0, 2]]); steps(X, rt, 'g', 'v', [44.4, 49], 0, 0, 'gm');
        isl('gs0b', X(63.2, -1, 0), 12); pt('gb', 'gs0b', [-10.6, 1.5, 0]); hop(rt, 'gb', 5, 1.4); ent('cp', 'gs0b', [-10.4, 1.5, 3], { id: 'gcp' }); tower('b', 63.2, 12, [[-3.4, -6.4], [-3.4, 6.4], [6, 0]], [[3, 2, 1], [], []], 2, 'gb', [[0, 2], [0, 1], [2, 1], [0, 2], [1, 0], [1, 2], [0, 2]]);
        pt('gt', 'gs0b', [6, 3.9, 0]); rt.push({ climb: 'gt', c: [69.2, 0] }); ent('lumi', null, X(69.2, 4.7, 0), { id: 'l0', n2: 0, req: 'gb' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 }); steps(X, rt, 'g', 'w', [78.4, 83, 87.6], 0, 0, 'gb'); isl('gs0e', X(94.6, -1, 0), 4.6); pt('ge', 'gs0e', [-2.6, 1.5, 0]); hop(rt, 'ge', 5, 1.2);
        foe('gs0b', [0, 1.6, 10], 'cometkid', { c: [1.6, 1.6, 9.8], w: 0.7 }); coinR('gs0a', 6, 8.9, 2); ent('crystal', null, X(-3, 4.6, -5.4), { id: 'gcr' }); ent('heart', 'gs0b', [-2, 2, -10], {});
        return { entry: { b: 'g8gs0a', l: [-8.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('gs0e', [2.4, 1.6, 0], 'gL') };
      }

      // ================== h：星座の 床（板を すべらせて 絵を なおす） ==================
      function placeH() {
        const X = at([200, 0, 0]), rt = []; down(X(46, 8, 0), [66, 26, 22]);
        const floor = (n, x, w, t0, t1, fl, z) => { const c = 3.4, hh = t0.length / w; isl('hs0' + n, X(x, -1.7, 0), 1.2 + c * 0.75 * Math.max(w, hh) + 1.6); ent('sld', null, X(x, 0.5, 0), { id: 'sl' + n, w, c, o: r3(X(x, 0, 0)), t0, t1, fl }); t0.forEach((k, i) => { if (k) body('hs0' + n + 'n' + k, 'b', X(x + (i % w - (w - 1) / 2) * c, -0.2, (Math.floor(i / w) - (hh - 1) / 2) * c), { h: [c / 2 - 0.06, 0.4, c / 2 - 0.06], rr: 0.12, surf: 'tile', nv: 1, g: 0, mg: { k: 'pnl', e: K.pre + 'sl' + n, n: k } }); }); if (z) ent('mrl', 'hs0' + n, [z[0], 1.3, z[1]], { id: 'ml' + n, of: K.pre + 'sl' + n }); rt.push({ slidep: K.pre + 'sl' + n, fl }); };
        floor('a', 0, 2, [3, 1, 0, 2], [1, 2, 3, 0], 'ha'); steps(X, rt, 'h', 'u', [11.4, 16], 0, 0, 'ha');
        pt('hm', 'hs0m', [-7.6, 2.2, 0]); hop(rt, 'hm', 5, 1.3); floor('m', 28.6, 3, [1, 3, 5, 0, 4, 2], [1, 2, 3, 4, 5, 0], 'hm', [-7.4, -5.4]); ent('cp', 'hs0m', [-7.4, 1.5, 3.4], { id: 'hcm' }); steps(X, rt, 'h', 'w', [42, 46.6], 0, 0, 'hm');
        pt('hb', 'hs0b', [-7.6, 2.2, 0]); hop(rt, 'hb', 5, 1.3); ent('cp', 'hs0b', [-7.4, 1.5, 3.4], { id: 'hcp' }); floor('b', 59.6, 3, [4, 5, 1, 2, 0, 3, 7, 8, 6], [1, 2, 3, 4, 5, 6, 7, 8, 0], 'hb', [-7.4, -5.4]); steps(X, rt, 'h', 'v', [73, 77.6, 82.2, 86.8], 0, 0, 'hb'); isl('hs0e', X(93.8, -1, 0), 4.6); ent('lumi', 'hs0e', [0, 2.1, 0], { id: 'l1', n2: 1 }); pt('he', 'hs0e', [-2.6, 1.5, 0]); hop(rt, 'he', 5, 1.2); rt.push(K.pre + 'l1');
        foe('hs0b', [0, 1.6, 8.2], 'nova', { c: [0, 1.6, 8.2], w: 0, alt: 1.6, hop: { T: 3, h: 1.0 } }); coinP([X(11.4, 1.8, 0), X(16, 1.8, 0), X(73, 1.8, 0), X(77.6, 1.8, 0)]); isl('hs0x', X(59.6, -1, -14), 2.2); ent('crystal', 'hs0x', [0, 2, 0], { id: 'hcr' });
        return { entry: { b: 'g8hs0a', l: [-5.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('hs0e', [2.4, 1.6, 0], 'hL') };
      }

      // ================== k：星の すなの はかり（5と 3で 4を つくる） ==================
      function placeK() {
        const X = at([410, 0, 0]), rt = []; down(X(40, 8, 0), [62, 26, 22]);
        const lab = (n, x, R, caps, want, fl, sol) => { const p = (a, c) => r3(X(x + a, 0.9, c)); isl('ks0' + n, X(x, -1, 0), R); ent('jug', null, X(x, 0.9, 0), { id: 'jg' + n, caps, want, fl, jar: [p(-3, -2.4), p(-3, 2.4)], fnt: p(1.4, -5.6), drn: p(1.4, 5.6), scl: p(5.6, 0) }); rt.push({ jugs: K.pre + 'jg' + n, sol, fl }); };
        lab('a', 0, 9, [3, 2], 1, 'ka', ['j0', 'fnt', 'j1', 'scl']); steps(X, rt, 'k', 'u', [12.2, 16.8], 0, 0, 'ka');
        pt('km', 'ks0m', [-8.2, 1.5, 0]); hop(rt, 'km', 5, 1.3); lab('m', 29.2, 9.6, [4, 3], 2, 'km', ['j1', 'fnt', 'j0', 'fnt', 'j0', 'scl']); ent('cp', 'ks0m', [-8, 1.5, 3.4], { id: 'kcm' }); steps(X, rt, 'k', 'v', [42, 46.6], 0, 0, 'km');
        pt('kb', 'ks0b', [-8.2, 1.5, 0]); hop(rt, 'kb', 5, 1.3); ent('cp', 'ks0b', [-8, 1.5, 3.4], { id: 'kcp' }); lab('b', 59, 9.6, [5, 3], [4, 1], 'kb', ['j0', 'fnt', 'j1', 'j0', 'j1', 'drn', 'j1', 'j0', 'j1', 'fnt', 'j1', 'scl', 'j0', 'j1', 'drn', 'j1', 'j0', 'j1', 'scl']); steps(X, rt, 'k', 'w', [71.8, 76.4, 81], 0, 0, 'kb'); isl('ks0e', X(87.6, -1, 0), 4); pt('ke', 'ks0e', [-2.2, 1.5, 0]); hop(rt, 'ke', 5, 1.2); ent('lumi', 'ks0e', [0.6, 2.1, 0], { id: 'l2', n2: 2 }); rt.push(K.pre + 'l2');
        foe('ks0b', [0, 1.6, -8.4], 'cometkid', { c: [1.6, 1.6, -8.2], w: 0.7 }); coinR('ks0a', 6, 7.6, 2); isl('ks0x', X(59, -1, 14), 2.2); ent('crystal', 'ks0x', [0, 2, 0], { id: 'kcr' });
        return { entry: { b: 'g8ks0a', l: [-7.4, 1.5, 0] }, fw: [1, 0, 0], rt };
      }

      // ================== p：友だちの 手（だれを、どの じゅんで よぶ？） ==================
      function placeP() {
        const X = at([0, 0, 0]), rt = []; down(X(48, 8, 0), [68, 26, 24]);
        const spot = (n, x, R, look, seq, who, fl, ox, sf) => { isl('ps0' + n, X(x, -1, 0), R); ent('obs', null, X(x + ox, 1, 0), { id: 'ob' + n, look, seq, fl, sf }); who.forEach((w, i) => ent('fbl', 'ps0' + n, [-R * 0.18, 1.3, (i - (who.length - 1) / 2) * 4.2], { id: 'fb' + n + i, who: w, ob: K.pre + 'ob' + n })); seq.forEach((w, i) => rt.push({ callf: K.pre + 'fb' + n + who.indexOf(w), ob: K.pre + 'ob' + n, n: i + 1 })); rt.push({ flag: fl, v: 1 }); };
        spot('a', 0, 8.4, 'ice', ['yakan'], ['mofu', 'yakan', 'potta'], 'pa', 6.6); sink('ps0aw', X(6.6, 1.9, 0), [0.6, 2.2, 5.4], 'pa', { surf: 'ice' }); steps(X, rt, 'p', 'u', [11.8, 16.4], 0, 0, 'pa');
        // 2つめ：水を やって、そだてる
        pt('pb', 'ps0b', [-7.2, 1.5, 0]); hop(rt, 'pb', 5, 1.3); ent('cp', 'ps0b', [-7, 1.5, 3], { id: 'pcp' }); spot('b', 27.8, 8.6, 'seed', ['pukuri', 'potta'], ['potta', 'pukuri', 'chiku'], 'pb', 6.2, ['pb1']); [[39.6, 0.6, 0], [43.8, 1.8, 1.6], [48, 3, 0]].forEach((q, i) => { isl('ps0v' + i, X(q[0], q[1] - 1, q[2]), 1.7, { surf: 'grass', gw: gw('pb', [0, 7, 0], 0.9 + i * 0.35) }); pt('pv' + i, 'ps0v' + i, [0, 1.5, 0]); hop(rt, 'pv' + i, 4.8, 0.9); });
        // 3つめ：水を はって、こおらせて、きりを はらう
        pt('pc', 'ps0c', [-7.4, 1.5, 0]); hop(rt, 'pc', 5, 1.4); ent('cp', 'ps0c', [-7.2, 1.5, 3.4], { id: 'pcq' }); spot('c', 60, 9, 'lake', ['pukuri', 'kamakku', 'fuuri'], ['fuuri', 'mofu', 'kamakku', 'pukuri'], 'pc', 13.6, ['pc1', 'pc2']); body('ps0ci', 'b', X(76.4, -0.3, 0), { h: [7.6, 0.25, 2.2], rr: 0.1, surf: 'snow', g: 0, gw: gw('pc', [0, 0.4, 0], 0.7) }); pt('pe', 'ps0e', [-7.4, 1.5, 0]); pt('pd', 'ps0c', [7, 1.5, 0]); rt.push({ to: 'pd', tol: 1.2 }, { to: 'pe', tol: 1.2 }); /* 4つめ：こおって、さびて、くらい 門 */ spot('e', 93, 9.2, 'gate', ['yakan', 'chiku', 'mofu'], ['mofu', 'potta', 'chiku', 'yakan'], 'pe', 6.4, ['pe1', 'pe2']); sink('ps0ew', X(99.4, 2.2, 0), [0.6, 2.6, 6.2], 'pe', { surf: 'stone' }); ent('cp', 'ps0e', [-7.2, 1.5, 3.4], { id: 'pcs' }); pt('pg', 'ps0e', [5, 1.5, 0]); rt.push({ to: 'pg', tol: 1.4 });
        foe('ps0b', [2, 1.6, -5.6], 'cometkid', { c: [2, 1.6, -4], w: 0.7 }); foe('ps0c', [4.6, 1.6, 6], 'starburst', { pulse: { T: 3.0, d: 0.5, o: 0.3 } }); coinP([X(11.8, 1.8, 0), X(16.4, 1.8, 0), X(43.8, 3.6, 1.6), X(72, 1.6, 0), X(78, 1.6, 0)]); coinR('ps0a', 5, 5.5, 2); isl('ps0x', X(60, -1, -14), 2.2); ent('crystal', 'ps0x', [0, 2, 0], { id: 'pcr' }); ent('heart', 'ps0c', [-2, 2, -7.4], {});
        thorns([['ps0b', 0.3, -4.6], ['ps0c', 0.6, -5.7]]);
        return { entry: { b: 'g8ps0a', l: [-6.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ps0e', [8, 1.6, 0], 'pL', 'pe') };
      }

      // ================== q：いれかわり星（なげて、いれかわる） ==================
      function placeQ() {
        const O = 200, X = at([O, 0, 0]), rt = []; down(X(62, 9, 0), [78, 28, 22]); const box = { c: r3(X(60, 6, 0)), h: [73, 18, 20] }; const net = (id, x, y, hz) => body(id, 'b', X(x, y, 0), { h: [0.2, 3.4, hz], rr: 0.1, surf: 'metal', g: 0, nv: 1, net: 1 });
        // 1つめ：あみは 星だけ とおす
        isl('qs0a', X(0, -1, 0), 7); ent('byg', 'qs0a', [-1, 1.3, 0], box); net('qs0n0', 5.6, 3.4, 5.2); isl('qs0b', X(16, -1, 0), 6.4); rt.push({ getb: 1, to: [O - 1, 0] }, { swapx: 1, from: [O + 4.4, 0], fw: [1, 0], land: 'g8qs0b' });
        // 2つめ：板を ふんで いる あいだだけ ひらく 戸
        isl('qs0c', X(32.4, -1, 0), 9); pt('qc', 'qs0c', [-7.2, 1.5, 0]); hop(rt, 'qc', 5, 1.2); ent('cp', 'qs0c', [-7, 1.5, 3], { id: 'qcp' }); ent('byh', 'qs0c', [-4, 1.1, 0], { id: 'hd0', fl: 'qa' }); sink('qs0w0', X(33.6, 2.2, 0), [0.35, 2.6, 8.9], 'qa'); rt.push({ swapx: 1, from: [O + 28.4, 0], fw: [1, 0], door: 'qa', past: O + 35 });
        // 3つめ：うごく 台に のせて、とどいたら いれかわる
        isl('qs0d', X(48, -1, 0), 5.4); pt('qd', 'qs0d', [-3.6, 1.5, 0]); hop(rt, 'qd', 5, 1.2); ent('cp', 'qs0d', [-3.4, 1.5, 3], { id: 'qcq' }); body('qs0t', 'y', X(64, -0.5, 0), { r: 2.8, hh: 0.5, rr: 0.2, surf: 'moonr', cv: 1, mv: [{ t: 'lin', d: [18, 5, 0], T: 11 }] }); rt.push({ swapx: 1, from: [O + 52.4, 0], fw: [1, 0], tram: 'g8qs0t', far: O + 79 }); isl('qs0e', X(91, 4, 0), 6); pt('qe', 'qs0e', [-3.4, 1.5, 0]); rt.push({ offo: 'qe' });
        // 4つめ：うごく かべの すきまを ねらう
        ent('cp', 'qs0e', [-3.4, 1.5, 3], { id: 'qct' }); net('qs0n2', 95.8, 8.4, 3.6); body('qs0s', 'b', X(98.4, 6.2, -4), { h: [0.3, 1.4, 2.6], rr: 0.15, surf: 'metal', cv: 1, g: 0, mv: [{ t: 'lin', d: [0, 0, 8], T: 4.4 }] }); isl('qs0g', X(106, 4, 0), 6); rt.push({ swapx: 1, from: [O + 94.6, 0], fw: [1, 0], land: 'g8qs0g', slab: 'g8qs0s' });
        // 5つめ：板が 2まい。じぶんと 星とで ふたつ いっしょに
        ent('cp', 'qs0g', [-2, 1.5, 3.4], { id: 'qcs' }); isl('qs0f', X(122.4, 4, 0), 7); net('qs0n1', 116.8, 8.4, 5); ent('byh', 'qs0g', [2, 1.1, 0], { id: 'hd1', fl: 'qb1' }); ent('byh', 'qs0f', [2.4, 1.1, 4], { id: 'hd2', fl: 'qb2' }); ent('all', 'qs0f', [0, 1.5, 0], { of: ['qb1', 'qb2'], fl: 'qb' }); rt.push({ swapx: 1, from: [O + 108, 0], fw: [1, 0], land: 'g8qs0f', keep: 1 }, { stand: K.pre + 'hd2', fl: 'qb' });
        foe('qs0f', [-3, 1.6, -3], 'nova', { c: [-3, 1.6, -3], w: 0, alt: 1.6, hop: { T: 3, h: 1.0 } }); coinP([X(16, 1.8, 3), X(16, 1.8, -3), X(66, 2.4, 0), X(76, 5, 0)]); isl('qs0x', X(32.4, -1, 14.4), 2.2); ent('crystal', 'qs0x', [0, 2, 0], { id: 'qcr' }); ent('heart', 'qs0d', [0, 2, -3.4], {});
        thorns([['qs0b', 4.6, 1.1], ['qs0b', -2.4, -4.5], ['qs0c', 5.5, 5.5], ['qs0c', 4.1, -6.4]]);
        return { entry: { b: 'g8qs0a', l: [-5, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('qs0f', [4.6, 1.6, 0], 'qL', 'qb') };
      }

      // ================== r：ふたごの 星（むこうの 子は、かがみの ように うごく。ふたり いっしょに 星の 上へ） ==================
      function placeR() {
        const X = at([400, 0, 0]), rt = [], c = 2.3; down(X(26, 8, 0), [46, 26, 26]);
        const pair = (n, x, hm, tm, fl, rot) => {
          const W = hm[0].length * c / 2, H = hm.length * c / 2, W2 = tm[0].length * c / 2, H2 = tm.length * c / 2, zt = -(H + 1.4 + H2), wall = (q, id, X0, z0, w, h) => q.forEach((r, a) => [...r].forEach((g, d) => { if (g === '#') body(id + a + d, 'b', X(X0 + (d + 0.5) * c - w, 1.15, z0 + (a + 0.5) * c - h), { h: [c / 2 - 0.05, 1.15, c / 2 - 0.05], rr: 0.12, surf: 'crystal', g: 0, nv: 1, glass: 1 }); }));
          body('rs0' + n, 'b', X(x, -0.6, 0), { h: r3([W + 2, 0.6, H + 0.5]), rr: 0.3, surf: 'star' }); body('rs0' + n + 't', 'b', X(x, -0.6, zt), { h: r3([W2 + 0.5, 0.6, H2 + 0.5]), rr: 0.3, surf: 'moonr' }); wall(hm, 'rs0' + n + 'h', x, 0, W, H); wall(tm, 'rs0' + n + 'w', x, zt, W2, H2);
          ent('twn', null, X(x, 1, 0), { id: 'tw' + n, hm, tm, c, rot, fl, ho: r3(X(x, 0.5, 0)), to: r3(X(x, 0.5, zt)) }); rt.push({ twin: K.pre + 'tw' + n, fl }); return x + W + 2; };
        const e1 = pair('a', 0, ['....', 'S.#G', '....'], ['....', 'S#..', '...G'], 'ra'); steps(X, rt, 'r', 'u', [e1 + 3.2, e1 + 7.8], 0, 0, 'ra');
        const x2 = e1 + 7.8 + 3.4 + 7.75; pt('rb', 'rs0b', [-6.8, 1.1, 0]); const e2 = pair('b', x2, ['.....', '.##..', 'S...G', '.#...'], ['#...G', '.....', 'S.#..', '..#..'], 'rb'); { const q = rt.pop(); hop(rt, 'rb', 5, 1.3); rt.push(q); } ent('cp', 'rs0b', [-6.8, 1.1, 2.4], { id: 'rcp' }); steps(X, rt, 'r', 'v', [e2 + 3.2, e2 + 7.8], 0, 0, 'rb');
        const x3 = e2 + 7.8 + 3.4 + 7.75; pt('rc', 'rs0c', [-6.8, 1.1, 0]); const e3 = pair('c', x3, ['....#', '.....', 'S.#.G', '..#..', '....#'], ['.#...', '.....', 'S....', '#...G', '..###'], 'rc', 'r'); { const q = rt.pop(); hop(rt, 'rc', 5, 1.3); rt.push(q); } ent('cp', 'rs0c', [-6.8, 1.1, 2.4], { id: 'rcq' });
        foe('rs0a', [-5.4, 1.1, -2], 'cometkid', { c: [-5.4, 1.1, -2], w: 0 }); coinP([X(e1 + 3.2, 1.8, 0), X(e1 + 7.8, 1.8, 0), X(e2 + 3.2, 1.8, 0), X(e2 + 7.8, 1.8, 0)]); ent('crystal', 'rs0bt', [-4.6, 1.8, 3.4], { id: 'rcr' }); ent('heart', 'rs0b', [6.8, 1.6, 2.6], {});
        return { entry: { b: 'g8rs0a', l: [-5.6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('rs0c', [6.8, 1.2, -1], 'rL', 'rc') };
      }

      // ================== z：おうさまの 玉座（星と 星の あいだに 糸を はって、足を ひっかける） ==================
      function placeZ() {
        const c = [330, 0, 220], R = 13, P = 'zs0p', rt = []; body(P, 's', c, { r: R, surf: 'star' }); [[52, 10], [52, 190], [8, 55], [8, 125], [8, 235], [8, 305], [-46, 10], [-46, 190]].forEach((q, i) => ent('kst', P, ll(P, q[0], q[1], 0.9), { id: 'ks' + i }));
        ent('boss', P, mul([0, 1, 0], R), { id: 'boss', rad: 1.9, hp: 6, spd: 0.46, peg: 1, trip: 1, cam: 1, gap: 0.42, rs: 8, dblAt: 4, triAt: 2, stun: 6.2, tl: 0.25, layers: [2, 2, 2, 2, 3, 3], look: 'king' }); ent('heart', P, ll(P, -86, 0, 1), {}); ent('heart', P, ll(P, 30, 100, 1), {}); ent('heart', P, ll(P, -20, 250, 1), {}); coins(P, [[25, 30], [-25, 160], [25, 280], [-30, 330]]);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, r3(mul(nrm([0.2, 1, 0.1]), R + 1)), { id: 's', req: 'boss' }); return { entry: { b: 'g8' + P, l: r3(mul(nrm([-0.6, -0.7, 0.4]), R + 0.5)) }, rt, last: K.pre + 's' };
      }

      const trip = K.trip;
      trip('g8m1', [placeA, placeB, placeC], { mech: ['constellation', 'steptime', 'starmerge'], goal: 'kite', name: T('ほしの みち', 'Star Road'), desc: T('お手本と おなじ 形に 星を むすび、あるいた ぶんだけ すすむ 時を のりこなし、おなじ 大きさの 星を ぶつけて 大きく しよう', 'Tie the stars into the shape in the sky, ride a sky where time moves only as you walk, and bump equal stars together to make bigger ones.'), par: 210 });
      trip('g8m3', [placeP, placeQ, placeR, placeZ], { kind: 'final', shard: 'g8m3s', mech: ['friendhands', 'swapstar', 'mirrortwin', 'kingtrip'], goal: 'boss', name: T('ラスボス ほしのおうさま', 'Final Boss: Star King'), desc: T('こまったら 友だちを よぼう。なげた 星と いれかわり、玉座へ。おうさまの 足もとに 星の 糸を はって、ころんだら ドスン！ 6かい', 'Call on your friends, trade places with a star you throw, and climb to the throne. Stretch a thread of light in front of the King, and pound when he trips! 6 hits.'), par: 300 });
      trip('g8m2', [placeF], { kind: 'comet', need: 44, mech: ['moonhop'], goal: 'comet', name: T('ぜんぶの しれん', 'The Grand Gauntlet'), desc: T('小さな 星の つぶを とびうつる、すいせいたちの 道。ひとつひとつに ある かけらを ぜんぶ あつめよう', 'The road the comets take: leap from one tiny star to the next and gather the orb on every one.'), par: 80 });
      trip('g8hunt', [placeG, placeH, placeK], { kind: 'hunt', mech: ['ringtower', 'slidesky', 'measure'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('わの 塔を つみかえ、床の 星座を なおし、星の すなを きっちり はかって、3びきの ルミを みつけよう', 'Restack the ring tower, slide the floor back into a constellation, and measure star sand exactly to find 3 hidden Lumi.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesCrown = api;
})(typeof window !== 'undefined' ? window : globalThis);
