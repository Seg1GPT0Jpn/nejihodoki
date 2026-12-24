// ぐるぐる星わたり：g7 おばけ星雲の 場所。window.GalaxyPlacesDusk
// ---------------------------------------------------------------------------------
// テーマは「あかりと かげ と おばけは ともだち」。設計は docs/galaxy-stage-plan.md。
//   m1 おばけと なかよく：a おばけの さんぽ道 / c 月の かがみ / s はずかしがりの 石
//   m2 かげの やしき：b 日どけいの 塔 / p 絵の とびら / d すずの お墓
//   m3 すいせい：f きえる ともしび（g7v1 は おなじ 道を スピンなしで）
//   hunt：g ほたるの とうろう / h おばけの シーツ / k こだまの かね
//   m4 じょおうの しろ：q おばけの 行列 / r かげふみの 庭 / t いたずらおばけ / z やみの じょおう
// 体（bodies）の id は 'g7' + 場所の 文字 + 's0' + 名前。しかけは dusk.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help, P4 = Math.PI / 4;
    function build() {
      const b = Builder('g7', T('おばけ星雲', 'Haunted Nebula'), 'dusk', { n1: [0.1, 0.04, 0.22], n2: [0.5, 0.28, 0.85], band: [0.5, 0.5, 0.7], sun: [-0.4, 0.5, -0.6], sunc: [0.7, 0.6, 1], stars: 1.1, dark: 1 });
      b.d.deco = [{ dir: [-0.4, 0.4, -0.8], r: 44, col: [0.6, 0.45, 0.9], ring: 1 }, { dir: [0.8, 0.2, 0.5], r: 14, col: [0.9, 0.8, 1] }, { dir: [0.0, 0.8, -0.5], r: 22, col: [0.4, 0.35, 0.7] }];
      const K = WORLDS.kit({ b, g: 'g7', dir, rev: 3, surf: 'dusk' }), { add, mul, nrm, body, ent, ll, pt, coins, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(n + i, id, [0, 1.5, 0]); }); if (rt) { rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, n + i, 4.9, 0.9)); } };
      const sink = (id, p, h, fl) => body(id, 'b', add(p, [0, -5, 0]), { h, rr: 0.1, surf: 'metal', nv: 1, fen: 1, gw: { v: fl, d: [0, -5, 0], T: 0.9 } }); // さく：しるしが 立つと さがる

      // ================== a：おばけの さんぽ道（ちょうちんを けすと、おばけは まっすぐ さくを ぬける） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = []; down(X(52, 8, 0), [76, 26, 24]);
        const yard = (n, x, R, fx, gs, lv, lm, way) => { const id = 'as0' + n; isl(id, X(x, -1, 0), R); const hz = Math.sqrt(R * R - fx * fx) + 0.3; sink(id + 'f', X(x + fx, 1.9, 0), [0.2, 2, hz], 'a' + n); gs.forEach((q, i) => ent('gho', null, X(x + q[0], 1.5, q[1]), { id: 'gh' + n + i, box: [x - R + 1, x + R - 1, -R + 1, R - 1] })); lv.forEach((q, i) => ent('glv', id, [q[0], 1.2, q[1]], { id: 'lv' + n + i, fl: lv.length > 1 ? 'a' + n + i : 'a' + n })); if (lv.length > 1) ent('all', id, [0, 1.5, 0], { of: lv.map((q, i) => 'a' + n + i), fl: 'a' + n }); lm.forEach((q, i) => { ent('lmp', id, [q[0], 1.4, q[1]], { id: 'lm' + n + i, lit0: 1 }); rt.push({ snufl: K.pre + 'lm' + n + i }); }); way.forEach(w => rt.push({ lead: K.pre + 'gh' + n + w[0], lv: K.pre + 'lv' + n + w[1], fx: x + fx, fl: lv.length > 1 ? 'a' + n + w[1] : 'a' + n, max: 5400 })); };
        yard('a', 0, 10, 4, [[-2, 6]], [[6.6, 0]], [], [[0, 0]]); steps(X, rt, 'a', 'u', [13.2, 17.8], 0, 0, 'aa');
        pt('ab', 'as0b', [-9.2, 1.5, 0]); hop(rt, 'ab', 5, 1.4); ent('cp', 'as0b', [-9, 1.5, 3], { id: 'acp' }); yard('b', 32, 11, 4.6, [[-5, 6.4]], [[7.4, -4.4]], [[-6, 7.6], [0, 0]], [[0, 0]]); steps(X, rt, 'a', 'v', [46.2, 50.8], 0, 0, 'ab');
        pt('ac', 'as0c', [-9.6, 1.5, 0]); hop(rt, 'ac', 5, 1.4); ent('cp', 'as0c', [-9.4, 1.5, 3], { id: 'acq' }); yard('c', 65.4, 11.5, 4.8, [[-5, -7.4], [-5, 7.4]], [[7.6, -5], [7.6, 5]], [[1, 0]], [[0, 0], [1, 1]]);
        // 4つめ：さくの むこうに いる おばけを、ちかづいて よびだして から 送りかえす
        steps(X, rt, 'a', 'w', [80.2, 84.6, 89], 0, 0, 'ac'); const D = 106.4; isl('as0d', X(D, -1, 0), 13); pt('ad', 'as0d', [-11.2, 1.5, 0]); hop(rt, 'ad', 5, 1.4); ent('cp', 'as0d', [-11, 1.5, 3], { id: 'acs' });
        [[-3, 'ad0'], [5, 'ad1']].forEach(([fx, fl]) => sink('as0d' + fl, X(D + fx, 1.9, 0), [0.2, 2, Math.sqrt(169 - fx * fx) + 0.3], fl)); [[-9, 7, -13, 13], [9, 6, -2, 13]].forEach((q, i) => ent('gho', null, X(D + q[0], 1.5, q[1]), { id: 'ghd' + i, box: [D + q[2] + 1, D + q[3] - 1, -11, 11] })); ent('glv', 'as0d', [0.4, 1.2, -3], { id: 'lvd0', fl: 'ad0' }); ent('glv', 'as0d', [8.6, 1.2, -5.4], { id: 'lvd1', fl: 'ad1' });
        rt.push({ lead: K.pre + 'ghd0', lv: K.pre + 'lvd0', fx: D - 3, fl: 'ad0', max: 5400 }, { flag: 'ad0', v: 1 }, { lead: K.pre + 'ghd1', lv: K.pre + 'lvd1', fx: D + 5, fl: 'ad1', max: 5400 });
        foe('as0b', [-1, 1.6, 8.6], 'ghost', { c: [-2.8, 1.6, 8.6], w: 0.75 }); coinP([[8.6, 0], [2.4, 8.2], [-4.3, 7.4], [-8.6, 0], [-4.3, -7.4], [2.4, -8.2]].map(q => X(q[0], 2, q[1]))); coinR('as0c', 8, 10, 2); coinP([X(13.2, 1.8, 0), X(17.8, 1.8, 0), X(46.2, 1.8, 0), X(50.8, 1.8, 0)]); isl('as0x', X(32, -1, -15), 2.2); ent('crystal', 'as0x', [0, 2, 0], { id: 'acr' }); ent('heart', 'as0b', [-3, 2, -8.6], {});
        isl('as0y', X(107.4, -0.6, 19), 3.6); pt('ay', 'as0y', [0, 1.5, -2]); pt('az', 'as0d', [1, 1.5, 11.6]);
        return { entry: { b: 'g7as0a', l: [-7.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('as0d', [11.4, 1.6, 0], 'aL', 'ad1') };
      }

      // ================== c：月の かがみ（ひかりの とおる 雲だけ のれる） ==================
      function placeC() {
        const X = at([190, 0, 0]), rt = []; down(X(66, 6, -8), [92, 22, 40]); const cld = (n, x, z, m) => { body('cs0' + n, 'y', X(x, -0.75, z), { r: 1.75, hh: 0.7, rr: 0.4, surf: 'snow', nv: 1, mg: { k: 'cld', e: K.pre + m } }); };
        isl('cs0a', X(0, -1, 0), 7); ent('mbm', null, X(0, 1.2, 0), { id: 'mba', src: [3, 5.6], d: 3, mir: [[3, -0.9, 1]], len: 40 }); [10.6, 15, 19.4].forEach((x, i) => { cld('p' + i, x, 0, 'mba'); pt('cp' + i, 'cs0p' + i, [0, 1.2, 0.55]); }); rt.push({ mir: K.pre + 'mba', o: [0] }); [0, 1, 2].forEach(i => hop(rt, 'cp' + i, 5.2, 0.7));
        isl('cs0b', X(27.6, -1, 0), 7); pt('cb', 'cs0b', [-5.4, 1.5, 0.8]); hop(rt, 'cb', 5.2, 1.2); ent('cp', 'cs0b', [-4.6, 1.5, 3], { id: 'ccp' });
        ent('mbm', null, X(27.6, 1.2, 0), { id: 'mbb', src: [-3, 5.8], d: 3, mir: [[-3, -3.4, 1], [3.6, -3.4, 0], [3.6, 2.6, 0]], len: 26 }); [9.8, 14.2, 18.6].forEach((x, i) => { cld('q' + i, 27.6 + x, 3.4, 'mbb'); pt('cq' + i, 'cs0q' + i, [0, 1.2, 0.5]); }); [-9.8, -14].forEach((z, i) => cld('w' + i, 31.2, z, 'mbb')); isl('cs0x', X(31.2, -1, -18.6), 2.2); ent('crystal', 'cs0x', [0, 2, 0], { id: 'ccr' });
        pt('cbx', 'cs0b', [5.4, 1.5, 0.4]); rt.push({ mir: K.pre + 'mbb', o: [0, 1, 1] }, { to: 'cbx', tol: 0.9 }); [0, 1, 2].forEach(i => hop(rt, 'cq' + i, 5.2, 0.7)); isl('cs0c', X(54, -1, 2), 7); pt('cc', 'cs0c', [-5.2, 1.5, 1.6]); hop(rt, 'cc', 5.2, 1.2); ent('cp', 'cs0c', [-4.4, 1.5, 3.6], { id: 'ccq' });
        // 3つめ：うしろから てらすと、じぶんの かげで 前の 雲が 消える。まわり道させて 前から
        ent('mbm', null, X(54, 1.2, 2), { id: 'mbc', src: [1, 5.8], d: 3, mir: [[1, 0, 0], [-4.6, 0, 0], [-4.6, -12, 0, 1], [28, -12, 1, 1], [28, 0, 0, 1]], len: 40 }); [-4.6, 28].forEach((x, i) => isl('cs0k' + i, X(54 + x, -1, -10), 1.3)); [10.6, 15, 19.4].forEach((x, i) => { cld('r' + i, 54 + x, 2, 'mbc'); pt('cr' + i, 'cs0r' + i, [0, 1.2, 0]); });
        pt('ccx', 'cs0c', [4.6, 1.5, -2]); rt.push({ mir: K.pre + 'mbc', o: [1, 1, 0, 1, 0] }, { to: 'ccx', tol: 0.9 }); [0, 1, 2].forEach(i => hop(rt, 'cr' + i, 5.2, 0.7)); isl('cs0d', X(81, -1, 2), 6); pt('cd', 'cs0d', [-3, 1.5, 0]); hop(rt, 'cd', 5.2, 1.4);
        // 4つめ：とちゅうの 小島で かがみを たおすと、ひかりが いっしょに まがる
        ent('cp', 'cs0d', [-2.6, 1.5, 3.4], { id: 'ccs' }); ent('mbm', null, X(81, 1.2, 2), { id: 'mbd', src: [0, 5], d: 3, mir: [[0, 0, 1], [23, 0, 1], [23, -19, 1]], len: 23.9 }); [9.6, 14, 18.4].forEach((x, i) => { cld('s' + i, 81 + x, 2, 'mbd'); pt('cs' + i, 'cs0s' + i, [0, 1.2, 1.1]); }); isl('cs0m', X(104, -1, 2), 2.8); [-7, -11.4].forEach((z, i) => { cld('t' + i, 104, 2 + z, 'mbd'); pt('ct' + i, 'cs0t' + i, [1.1, 1.2, 0]); }); isl('cs0n', X(104, -1, -17), 2.8); [8.4, 12.8, 17.2].forEach((x, i) => { cld('v' + i, 104 + x, -17, 'mbd'); pt('cv' + i, 'cs0v' + i, [0, 1.2, 1.1]); }); isl('cs0e', X(127.6, -1, -16), 5);
        pt('cdx', 'cs0d', [4.4, 1.5, 1.4]); rt.push({ mir: K.pre + 'mbd', o: [0, 1, 0], only: 0 }, { to: 'cdx', tol: 0.8 }); [0, 1, 2].forEach(i => hop(rt, 'cs' + i, 5.2, 0.7)); pt('cm', 'cs0m', [-1.2, 1.5, 1.5]); hop(rt, 'cm', 5, 0.8); rt.push({ mir: K.pre + 'mbd', o: [0, 0, 0], only: 1 }); pt('cm2', 'cs0m', [1.7, 1.5, -1.2]); rt.push({ to: 'cm2', tol: 0.7 }); [0, 1].forEach(i => hop(rt, 'ct' + i, 5.2, 0.7)); pt('cn', 'cs0n', [1.5, 1.5, 1.4]); hop(rt, 'cn', 5, 0.8); rt.push({ mir: K.pre + 'mbd', o: [0, 0, 0], only: 2 }); [0, 1, 2].forEach(i => hop(rt, 'cv' + i, 6, 0.7)); pt('ce', 'cs0e', [-3, 1.5, 0]); hop(rt, 'ce', 5.2, 1.2);
        foe('cs0b', [2, 1.6, 0], 'wisp', { c: [0.4, 1.6, 0], w: -1.1, hop: { T: 3.6, h: 0.8 }, alt: 1.6 }); coinP([X(10.6, 1.8, 0), X(19.4, 1.8, 0), X(41.8, 1.8, 3.6), X(64.6, 1.8, 2), X(73.4, 1.8, 2)]); ent('heart', 'cs0c', [0, 2, -5], {});
        return { entry: { b: 'g7cs0a', l: [-4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('cs0e', [1.4, 1.6, -3], 'cL') };
      }

      // ================== s：はずかしがりの 石（見ると 石に なる おばけを 足ばに する） ==================
      function placeS() {
        const X = at([400, 0, 0]), rt = []; down(X(66, 12, 0), [92, 30, 22]); const gst = (n, x, y, z, h, box, bh) => { const id = 'ss0g' + n; body(id, 'b', X(x, y + bh, z), { h: [h, bh, h], rr: 0.25, surf: 'stone', nv: 1, mg: { k: 'sgb', e: K.pre + 'sg' + n } }); ent('sgh', null, X(x, y + 1.4, z), { id: 'sg' + n, body: 'g7' + id, see: 27, box: [400 + box[0], 400 + box[1], box[2], box[3]] }); pt('sk' + n, id, [0, bh + 0.5, 0]); };
        isl('ss0a', X(0, -1, 0), 9); isl('ss0b', X(17.4, 1.35, 0), 8.6, { hh: 2.35 }); gst('a', -4.5, 0, -4, 1.15, [-7, 6.4, -6, 6], 0.95); rt.push({ lure: K.pre + 'sga', to: [408.2, 0], at: [405.4, 0], fw: [1, 0] }, { mount: K.pre + 'sga', p: 'ska' }); pt('sb', 'ss0b', [-7, 2.85, 0]); rt.push({ to: 'sb', j: 5.6, tol: 1.6, land: 1, miss: 'g7ss0a', back: 2 });
        // 2つめ：とんで くる とちゅうで 見て、すきまの まん中で とめる
        ent('cp', 'ss0b', [-5, 2.85, 3], { id: 'scp' }); isl('ss0c', X(42.6, 2.7, 0), 7.6); gst('b', 38, 3.1, 0, 1.4, [27.6, 40, -5, 5], 0.4); rt.push({ lure: K.pre + 'sgb', to: [423.6, 0], at: [430.6, 0], fw: [-1, 0], from: [421, 0] }); pt('sb2', 'ss0b', [7.6, 2.85, 0]); rt.push({ to: 'sb2', tol: 0.8 }, { mount: K.pre + 'sgb', p: 'skb' }); pt('sc', 'ss0c', [-5.6, 1.5, 0]); hop(rt, 'sc', 6.1, 1.4);
        // 3つめ：2ひき いっしょに
        ent('cp', 'ss0c', [-4, 1.5, 3], { id: 'scq' }); isl('ss0d', X(71, 2.7, 0), 7.6); gst('c', 65.4, 3.1, 2.4, 1.4, [52, 66, -4, 4], 0.4); gst('d', 71.4, 3.1, -2.4, 1.4, [52, 72, -4, 4], 0.4); rt.push({ lure: K.pre + 'sgc', to: [447.6, 0], at: [454.6, 0], fw: [-1, 0], from: [445, 0] }); pt('sc2', 'ss0c', [6.8, 1.5, 0]); rt.push({ to: 'sc2', tol: 0.8 }, { mount: K.pre + 'sgc', p: 'skc' }, { mount: K.pre + 'sgd', p: 'skd' }); pt('sd', 'ss0d', [-5.6, 1.5, 0]); hop(rt, 'sd', 6.1, 1.4);
        foe('ss0c', [2, 1.6, -4.6], 'shade', { c: [0.6, 1.6, -4.6], w: 0.3, shy: 1 }); coinR('ss0a', 6, 7.6, 2); coinP([X(30.6, 5.6, 0), X(54.6, 5.6, 0), X(59.6, 5.6, 0)]); isl('ss0x', X(42.6, 2.7, -12.6), 2); ent('crystal', 'ss0x', [0, 2, 0], { id: 'scr' }); ent('heart', 'ss0c', [0, 2, 5.4], {}); // 4つめ：小さい おばけと 大きい おばけで 階だんに する
        ent('cp', 'ss0d', [-4, 1.5, 3], { id: 'scs' }); hop(rt, 'sdx', 5, 1.2); isl('ss0f', X(90, 2.7, 0), 8.6); pt('sdx', 'ss0d', [6, 1.5, 0]); [79.6].forEach((x, i) => { isl('ss0n' + i, X(x, 2.7, 0), 1.6); pt('sn' + i, 'ss0n' + i, [0, 1.5, 0]); hop(rt, 'sn' + i, 5, 0.9); }); pt('sf', 'ss0f', [-7, 1.5, 0]); hop(rt, 'sf', 5, 1.3); ent('cp', 'ss0f', [-6, 1.5, 3], { id: 'sct' });
        isl('ss0e', X(106.6, 6.95, 0), 8, { hh: 2.55 }); gst('e', 84.6, 3.7, 4.6, 1.2, [82, 93.6, -6, 6], 0.95); gst('f', 90, 3.7, -5, 1.25, [83, 97, -6, 6], 1.8); rt.push({ lure: K.pre + 'sge', to: [497.8, 0], at: [492.9, 0], fw: [1, 0] }, { mount: K.pre + 'sge', p: 'ske' }, { mount: K.pre + 'sgf', p: 'skf' }); pt('se', 'ss0e', [-6.4, 3.05, 0]); rt.push({ to: 'se', j: 6, tol: 1.6, land: 1, miss: 'g7ss0f', back: 3 }); // しあげ：3びき ならべて ひろい すきまを わたる
        ent('cp', 'ss0e', [-3, 3.05, 4], { id: 'scu' }); isl('ss0h', X(139.5, 8.5, 0), 7); gst('g', 124, 9.2, 0, 1.4, [115.4, 129.5, -5, 5], 0.4); gst('h', 128.2, 9.2, 1.4, 1.4, [115.4, 131, -5, 5], 0.4); gst('i', 132.4, 9.2, -1.4, 1.4, [115.4, 133, -5, 5], 0.4); rt.push({ lure: K.pre + 'sgg', to: [511.6, 0], at: [517.8, 0], fw: [-1, 0] }); pt('se2', 'ss0e', [7.2, 3.05, 0]); rt.push({ to: 'se2', tol: 0.8 }, { mount: K.pre + 'sgg', p: 'skg' }, { mount: K.pre + 'sgh', p: 'skh' }, { mount: K.pre + 'sgi', p: 'ski' }); pt('sh', 'ss0h', [-5, 1.5, 0]); hop(rt, 'sh', 6.1, 1.6); ent('shard', 'ss0h', [1, 2.2, 0], { id: 's' });
        return { entry: { b: 'g7ss0a', l: [-6.4, 1.5, 2] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== b：日どけいの 塔（かげが 橋に なる） ==================
      function placeB() {
        const X = at([0, 0, 0]), rt = []; down(X(52, 6, 14), [80, 22, 40]);
        const tower = (n, x, z, R, o) => { const id = 'bs0' + n; isl(id, X(x, -1, z), R); body(id + 'o', 'y', X(x, 1.6, z), { r: 0.75, hh: 1.6, rr: 0.2, surf: 'stone', g: 0 }); ent('dial', id, [0, 1.5, 0], Object.assign({ id: 'di' + n, N: 8, r0: R - 0.25 }, o)); [[0, 4.3], [1, 7]].forEach(([lo, L]) => { if (lo && !o.two) return; body(id + 'h' + lo, 'b', X(x, -0.22, z), { h: [L, 0.2, 1.15], rr: 0.08, surf: 'shadow', gr: 4, mg: { k: 'shd', e: K.pre + 'di' + n, lo } }); }); };
        tower('a', 0, 0, 5, { n0: 4 }); isl('bs0u', X(0, -1, 15.6), 2.4); isl('bs0w', X(0, -1, -15.6), 2.4); ent('crystal', 'bs0w', [0, 2, 0], { id: 'bcr' }); rt.push({ dialto: K.pre + 'dia', n: 0, lo: 0 }); pt('bA0', 'bs0a', [0, 1.5, 3]); pt('bA', 'bs0a', [4, 1.5, 0]); rt.push({ to: 'bA0', tol: 0.7 }, { to: 'bA', tol: 0.6 });
        const bx = 18.6; tower('b', bx, 0, 5.2, { n0: 3, two: 1 }); pt('bb', 'bs0b', [-3.4, 1.5, 0]); rt.push({ to: 'bb', tol: 1.1 }); ent('cp', 'bs0b', [-3, 1.5, 2.6], { id: 'bcp' }); isl('bs0v', X(bx + 11.4, -1, -11.4), 2.4); ent('heart', 'bs0v', [0, 2, 0], {});
        // 2つめ：ひくい あかりは ながい かげ
        const r2 = 4.95 + 14 + 4.8, cx = bx + r2 * 0.70710678, cz = r2 * 0.70710678; rt.push({ dialto: K.pre + 'dib', n: 1, lo: 1 }); pt('bB0', 'bs0b', [-1, 1.5, 3]); pt('bB', 'bs0b', [2.9, 1.5, 2.9]); rt.push({ to: 'bB0', tol: 0.7 }, { to: 'bB', tol: 0.6 }); isl('bs0c', X(cx, -1, cz), 5); pt('bc', 'bs0c', [-2.9, 1.5, -2.9]); rt.push({ to: 'bc', tol: 1.1 }); ent('cp', 'bs0c', [-1.6, 1.5, 2.6], { id: 'bcq' });
        // 3つめ：はなれた 塔。こちらの 岸の わで まわす → 塔の 上で もういちど
        const hx = cx + 2.55 + 8.6 + 4.9, r3b = 2.55 + 14 + 5.2; tower('h', hx, cz, 2.8, { n0: 2, two: 1 }); ent('dlk', 'bs0c', [3.2, 1.3, -2.4], { id: 'bk', of: K.pre + 'dih' }); rt.push({ dialto: K.pre + 'dih', n: 4, lo: 0, via: K.pre + 'bk' }); pt('bC', 'bs0c', [4, 1.5, 0]); rt.push({ to: 'bC', tol: 0.6 }); pt('bh', 'bs0h', [-1.8, 1.5, 0]); rt.push({ to: 'bh', tol: 0.7 }, { dialto: K.pre + 'dih', n: 1, lo: 1 }); pt('bH0', 'bs0h', [-0.4, 1.5, 1.9]); pt('bH', 'bs0h', [1.4, 1.5, 1.4]); rt.push({ to: 'bH0', tol: 0.5 }, { to: 'bH', tol: 0.6 });
        isl('bs0d', X(hx + r3b * 0.70710678, -1, cz + r3b * 0.70710678), 5.4); pt('bd', 'bs0d', [-3, 1.5, -3]); rt.push({ to: 'bd', tol: 1.1 }); foe('bs0c', [1.4, 1.6, 2.6], 'ghost', { c: [0.2, 1.6, 2.6], w: 0.75 });
        // 4つめ：こちらの 塔と むこうの 塔、2本の かげを まん中で つなぐ
        const dx = hx + r3b * 0.70710678, dz = cz + r3b * 0.70710678, fx = dx + 5.15 + 27 + 4.75; ent('cp', 'bs0d', [-2.4, 1.5, 2.8], { id: 'bcs' }); body('bs0do', 'y', X(dx, 1.6, dz), { r: 0.75, hh: 1.6, rr: 0.2, surf: 'stone', g: 0 }); ent('dial', 'bs0d', [0, 1.5, 0], { id: 'did', N: 8, r0: 5.15, n0: 2, two: 1 }); [[0, 4.3], [1, 7]].forEach(([lo, L]) => body('bs0dh' + lo, 'b', X(dx, -0.22, dz), { h: [L, 0.2, 1.15], rr: 0.08, surf: 'shadow', gr: 4, mg: { k: 'shd', e: K.pre + 'did', lo } })); tower('f', fx, dz, 5, { n0: 6, two: 1 });
        ent('dlk', 'bs0d', [1.6, 1.3, -4.2], { id: 'bk2', of: K.pre + 'dif' }); pt('bdx', 'bs0d', [0.2, 1.5, -3.2]); rt.push({ to: 'bdx', tol: 0.8 }, { dialto: K.pre + 'dif', n: 4, lo: 1, via: K.pre + 'bk2' }, { dialto: K.pre + 'did', n: 0, lo: 1 }); pt('bD', 'bs0d', [4.2, 1.5, 0]); rt.push({ to: 'bD', tol: 0.6 }); pt('bf', 'bs0f', [-3.2, 1.5, 0]); rt.push({ to: 'bf', tol: 1.1 }); pt('bf2', 'bs0f', [0, 1.5, 3]); rt.push({ to: 'bf2', tol: 0.8 });
        coinP([X(dx + 12, 1.6, dz), X(dx + 25, 1.6, dz), X(9, 1.6, 0), X(0, 1.8, 15.6), X(bx + 8, 1.6, 8), X(cx + 9, 1.6, cz), X(hx + 8, 1.6, cz + 8)]);
        return { entry: { b: 'g7bs0a', l: [-3, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0f', [2.6, 1.6, 0], 'bL') };
      }

      // ================== p：絵の とびら（いきおいの まま とびだす） ==================
      function placeP() {
        const X = at([190, 0, 0]), rt = []; down(X(62, 6, 0), [88, 34, 26]);
        const wall = (n, x, y, z) => { body('ps0' + n, 'b', X(x - 0.35, y, z), { h: [0.25, 2.1, 2.1], rr: 0.1, surf: 'stage', g: 0, cv: 1 }); }, ledge = (n, x, y0, y1, z) => body('ps0' + n, 'b', X(x, (y0 + y1) / 2 - 0.5, z), { h: [1.5, (y1 - y0) / 2 + 0.5, 1.9], rr: 0.15, surf: 'stage', g: 0 });
        const pic = (id, x, y, z, nm, go, rad) => ent('pic', null, X(x, y, z), { id, nm, go: go && [].concat(go).map(q => K.pre + q), rad: rad || 1.8 });
        // 1つめ：台から とびおりる
        isl('ps0a', X(0, -1, 0), 7); ledge('l1', -4, 0, 2, 0); pic('f1', 0.6, 0.06, 0, [0, 1, 0], 'w1'); wall('w1', 5.6, 3.6, 0); pic('w1', 5.7, 3.6, 0, [1, 0, 0]); pt('pl1', 'ps0l1', [0, 2, 0]); hop(rt, 'pl1', 2.6, 0.8); rt.push({ dive: K.pre + 'f1', to: 'pb' });
        isl('ps0b', X(20.4, -1, 0), 7); pt('pb', 'ps0b', [-3, 1.5, 0]); ent('cp', 'ps0b', [-4.4, 1.5, 3.4], { id: 'pcp' });
        // 2つめ：高い 台と、つながる 絵えらび
        const B = 20.4; ledge('l2', B - 3.6, 0, 2, -3.4); ledge('l3', B - 0.4, 0, 4.1, -3.9); pic('f2', B + 1.2, 0.06, 1.4, [0, 1, 0], ['w2', 'w3']); wall('w3', B + 6, 3.8, 0); pic('w3', B + 6.1, 3.8, 0, [1, 0, 0]); body('ps0w2', 'b', X(B - 2.6, 2.6, 5.75), { h: [2.1, 2.1, 0.25], rr: 0.1, surf: 'stage', g: 0, cv: 1 }); ent('pic', null, X(B - 2.6, 2.6, 6.1), { id: 'w2', nm: [0, 0, 1], rad: 1.8 }); isl('ps0x', X(B - 2.6, -3.6, 17), 2.8); ent('crystal', 'ps0x', [0, 2, 0], { id: 'pcr' });
        rt.push({ swap: K.pre + 'f2', n: 1 }); pt('pl2', 'ps0l2', [0, 2, 0]); pt('pl3', 'ps0l3', [0, 3.1, 0]); hop(rt, 'pl2', 2.8, 0.8); hop(rt, 'pl3', 3.4, 0.8); rt.push({ dive: K.pre + 'f2', to: 'pc' });
        const C = B + 6 + 11.4 + 6.6; isl('ps0c', X(C, -4, 0), 6.6); pt('pc', 'ps0c', [-3, 1.5, 0]); ent('cp', 'ps0c', [-3, 1.5, 3.6], { id: 'pcq' });
        // 3つめ：とびだした 先に、もう 1まい
        ledge('l4', C - 4, -3, -1, -3.4); pic('f3', C - 0.6, -2.94, 0, [0, 1, 0], 'w4'); wall('w4', C + 5.4, 3.6, 0); pic('w4', C + 5.5, 3.6, 0, [1, 0, 0]); pt('pl4', 'ps0l4', [0, 2, 0]); hop(rt, 'pl4', 2.8, 0.8); const D = C + 5.5 + 12.4; isl('ps0d', X(D, -5, 0), 3.2); pic('f4', D, -3.94, 0, [0, 1, 0], 'w5', 2.6); body('ps0m', 'y', X(D + 3.2, 2.2, 0), { r: 0.9, hh: 0.5, rr: 0.2, surf: 'stage', g: 0, cv: 1 }); pic('w5', D + 4.4, 2.6, 0, [1, 0, 0]); rt.push({ dive: K.pre + 'f3', to: 'pe', over: [190 + D, 0] });
        const F = D + 4.4 + 17; isl('ps0e', X(F, -5, 0), 8.6); pt('pe', 'ps0e', [-3, 1.5, 0]); ent('cp', 'ps0e', [-3, 1.5, 4.6], { id: 'pcs' });
        // 4つめ：おちた ぶんだけ ふき上がる。高く のぼって おちると、もっと 高く
        const step4 = (n, x, z, y) => ledge(n, F + x, -4, y - 4, z); step4('l5', 0, -5.6, 2); pic('f5', F + 0.4, -3.94, -1.4, [0, 1, 0], 'f6'); body('ps0q', 'y', X(F + 1, -3, 3.4), { r: 2, hh: 1, rr: 0.2, surf: 'stage', g: 0 }); pic('f6', F + 1, -1.94, 3.4, [0, 1, 0], 'f5'); step4('l6', 4.6, 1.4, 5.7); body('ps0t', 'y', X(F + 6, 0.6, 6.6), { r: 2.4, hh: 4.6, rr: 0.3, surf: 'stage', g: 0 });
        pt('pl5', 'ps0l5', [0, 2, 0]); pt('pl6', 'ps0l6', [0, 3.85, 0]); pt('pt', 'ps0t', [0, 5.1, 0]); rt.push({ to: 'pe', tol: 1.3 }, { to: 'pl5', j: 2.8, tol: 0.9, land: 1 }, { dive: K.pre + 'f5', to: 'pl6', up: 2 }, { dive: K.pre + 'f5', to: 'pt', up: 3 });
        // 5つめ：塔の てっぺんから、いちばん 高い とびおり。つながる 絵を えらんで、とおくの 島へ
        ent('cp', 'ps0t', [-1.2, 6.1, 0.6], { id: 'pct' }); body('ps0r', 'y', X(F + 12.4, -5, 6.6), { r: 3, hh: 1, rr: 0.3, surf: 'stage' }); pic('f7', F + 12.4, -3.94, 6.6, [0, 1, 0], 'w7', 2.4); body('ps0u', 'y', X(F + 17.4, 0.2, 6.6), { r: 0.9, hh: 0.5, rr: 0.2, surf: 'stage', g: 0, cv: 1 }); pic('w7', F + 18.6, 0.8, 6.6, [1, 0, 0]); isl('ps0g', X(F + 38, -5, 6.6), 7); pt('pg', 'ps0g', [-2, 1.5, 0]); rt.push({ dive: K.pre + 'f7', to: 'pg' }); coinP([X(12, 2.6, 0), X(B + 13, 1.2, 0), X(C + 13, 1, 0), X(D + 13, 0.4, 0)]); foe('ps0c', [2.6, 1.6, 4], 'ghost', { c: [1, 1.6, 4], w: 0.75 }); ent('heart', 'ps0b', [2, 2, -5], {});
        return { entry: { b: 'g7ps0a', l: [-2, 1.5, 4] }, fw: [0, 0, -1], rt, end: launch('ps0g', [3, 1.6, 0], 'pL') };
      }

      // ================== d：すずの お墓（おなじ まばたきの 石へ かえす） ==================
      function placeD() {
        const X = at([440, 0, 0]), rt = []; body('ds0a', 's', X(0, 0, 0), { r: 6.5, surf: 'dusk' }); body('ds0b', 's', X(30, 0, 0), { r: 10, surf: 'dusk' });
        const row = (P, g, gs, bs, n) => { gs.forEach((q, i) => ent('grv', P, ll(P, q[0], q[1], 0.8), { id: g + 'g' + i, pat: q[2], fl: g + i })); bs.forEach((q, i) => ent('bel', P, ll(P, q[0], q[1], 1.1), { id: g + 'b' + i, pat: q[2] })); ent('all', P, ll(P, 90, 0, 1), { of: gs.map((q, i) => g + i), fl: g + 'ok' }); gs.forEach((q, i) => rt.push({ bell: K.pre + g + 'b' + bs.findIndex(z => z[2].join() === q[2].join()), gr: K.pre + g + 'g' + i, fl: g + i })); };
        row('ds0a', 'd', [[38, 60, [0, 0]], [38, -60, [1]]], [[-10, 90, [1]], [-10, -90, [0, 0]]]); const lp = nrm([1, 0.5, 0]); ent('launch', 'ds0a', mul(lp, 7.4), { id: 'dL1', req: 'dok', mode: 'star', T: 1.8, arc: 7, to: { b: 'g7ds0b', l: r3(mul(nrm([-0.6, 1, 0]), 11)), lift: 1.5 } }); rt.push({ to: K.pre + 'dL1', launch: 1 }, { wait: 30 }); ent('cp', 'ds0b', mul(nrm([-0.6, 1, 0.1]), 11), { id: 'dcp' });
        row('ds0b', 'e', [[40, 20, [0, 1]], [0, 0, [1, 0]], [-35, 90, [1, 1]], [10, 180, [0, 0, 0]], [55, 230, [1, 0, 0]], [-62, 250, [0, 0, 1]]], [[-20, 200, [1, 0]], [20, 90, [0, 0, 0]], [15, 270, [0, 1]], [-60, 330, [1, 0, 0]], [62, 120, [1, 1]], [-30, 30, [0, 1, 0]], [78, 0, [0, 0, 1]]]);
        foe('ds0a', ll('ds0a', -30, 0, 0.6), 'ghost', { flat: undefined, c: undefined, w: 0.55 }); ent('walker', 'ds0b', ll('ds0b', 5, 60, 0.6), { l0: r3(ll('ds0b', 5, 60, 0.6)), ax: [0, 1, 0], w: 0.3, ph: 0, look: 'shade', shy: 1 }); coins('ds0b', [[25, 150], [-10, 300], [-50, 150]]); ent('crystal', 'ds0b', ll('ds0b', -88, 0, 1), { id: 'dcr' }); ent('heart', 'ds0b', ll('ds0b', 30, 320, 1), {}); const lp2 = nrm([1, 0.4, 0]); ent('launch', 'ds0b', mul(lp2, 10.9), { id: 'dL2', req: 'eok', mode: 'star', T: 1.8, arc: 7, to: { b: 'g7ds0c', l: r3(mul(nrm([-0.6, 1, 0]), 8.5)), lift: 1.5 } }); rt.push({ to: K.pre + 'dL2', launch: 1 }, { wait: 30 }); body('ds0c', 's', X(62, 0, 0), { r: 7.5, surf: 'dusk' }); ent('cp', 'ds0c', mul(nrm([-0.6, 1, 0.1]), 8.5), { id: 'dcq' });
        row('ds0c', 'q', [[30, 90, [0, 1, 0]], [0, 210, [1, 0, 1]], [-40, 330, [0, 0, 1]], [55, 330, [1, 1, 0]]], [[-30, 160, [0, 0, 1]], [-20, 100, [1, 1, 0]], [35, 280, [0, 1, 0]], [0, 30, [1, 0, 1]], [-65, 90, [0, 1, 1]]]); ent('shard', 'ds0c', ll('ds0c', 88, 0, 1.2), { id: 's', req: 'qok' });
        return { entry: { b: 'g7ds0a', l: r3(ll('ds0a', 80, 180, 0.6)) }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== f：きえる ともしび（光って いる あいだだけ 足ばが ある） ==================
      function placeF() {
        const X = at([0, 0, 0]), rt = []; down(X(98, 6, 0), [120, 26, 24]); let x = 0, y = 0, z = 0, n = 0, o = 0; isl('fs0a', X(0, -1, 0), 4.6);
        const lamp = (bid, l, T) => { ent('flp', bid, l, { id: 'la' + n, T }); }, orb = (px, py, pz) => { ent('orb', null, X(px, py, pz), { id: 'or' + o, n2: o }); rt.push(K.pre + 'or' + o); o++; };
        const leg = (T, bid, l, st, end) => { lamp(bid, l, T); rt.push({ to: K.pre + 'la' + n, tol: 1.4, at: 1 }); st.forEach((q, i) => { const id = 'fs0' + n + 'p' + i; body(id, 'y', X(q[0], q[1] - 0.5, q[2]), { r: 1.6, hh: 0.45, rr: 0.2, surf: 'spot', mg: { k: 'lpl', e: K.pre + 'la' + n } }); pt('f' + n + i, id, [0, 0.95, 0]); hop(rt, 'f' + n + i, 5.2, 0.9); if (q[3]) { orb(q[0], q[1] + 1.3, q[2]); body(id + 'k', 'y', X(q[0], q[1] - 1.5, q[2]), { r: 0.55, hh: 0.3, rr: 0.2, gr: 6, surf: 'dusk' }); } }); /* かけらの 下には いつも 見える 小石：きえて いる あいだも 道の 目じるし */ if (end) { const id = 'fs0e' + n; isl(id, X(end[0], end[1] - 1, end[2]), end[3] || 2.8); pt('fe' + n, id, [0, 1.5, 0]); hop(rt, 'fe' + n, 5.2, 1.4); if (end[4]) ent('cp', id, [-0.6, 1.5, 1.4], { id: 'fcp' + n }); } n++; };
        leg(5, 'fs0a', [2.8, 1.4, 0], [[8.6, 0, 0], [13.2, 0, 0, 1], [17.8, 0, 0]], [23, 0, 0, 3]);
        leg(6, 'fs0e0', [1.4, 1.4, 0], [[28, 0.4, -2], [31, 0.8, -5.6, 1], [35.4, 1.2, -4], [38, 1.6, 0], [42.4, 1.6, 1.4, 1]], [47.4, 1.6, 0, 3, 1]);
        leg(6.5, 'fs0e1', [1.4, 1.4, 0], [[52.6, 2.4, 0], [55, 3.6, 3.8], [58.6, 4.8, 1.6, 1], [61.4, 6, -2]], [66, 6, -2, 2.6]);
        leg(7, 'fs0e2', [1.2, 1.4, 0], [[70.6, 5.4, 0.6], [74.4, 4.6, 3.4, 1], [78.8, 3.6, 2.2], [82, 2.6, -1.4], [86.4, 1.6, -2.4, 1]], [91.6, 0.8, -0.6, 3, 1]);
        leg(7.5, 'fs0e3', [1.4, 1.4, 0], [[96.6, 0.8, 1.4], [99.6, 1.4, 5], [104, 1.8, 5.6, 1], [107.6, 2, 2.4], [111.6, 1.6, 0]], [117, 1, 0, 3, 1]);
        leg(8, 'fs0e4', [1.4, 1.4, 0], [[122.4, 1.6, -1.6], [124.6, 2.6, -5.4, 1], [129, 3.4, -5.8], [131.4, 4.4, -2.2], [129.6, 5.4, 1.8, 1], [133.4, 6, 4]], [138.8, 6, 3, 3]);
        leg(8, 'fs0e5', [1.4, 1.4, 0], [[144, 5, 1.4], [148.4, 3.8, 0.4, 1], [152, 2.6, -2.2], [156.4, 1.6, -1.4], [160, 1, 1.4, 1]], [165.4, 0.4, 0, 3, 1]);
        leg(8.5, 'fs0e6', [1.4, 1.4, 0], [[171, 1.2, 1.6], [173.6, 2.6, 5.2, 1], [177.6, 4, 3], [179.4, 5.4, -1], [183.6, 6.4, -3, 1], [188, 6.6, -1]], [193.4, 6, 0, 4.6]);
        ent('shard', 'fs0e7', [1.2, 2.2, 0], { id: 's', req: 'orbs' }); foe('fs0e1', [0.4, 1.6, -1.8], 'wisp', { c: [-0.6, 1.6, -1.8], w: -0.9, hop: { T: 3.6, h: 0.8 } }); foe('fs0e3', [0.4, 1.6, -1.8], 'ghost', { c: [-0.6, 1.6, -1.8], w: 0.75 }); ent('heart', 'fs0e2', [0, 2, 1.4], {});
        return { entry: { b: 'g7fs0a', l: [-2.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：ほたるの とうろう（つれて いると まわりが 見え、あずけると 橋が つく） ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = []; down(X(72, 6, 0), [92, 22, 28]); let k = 0; const tile = (x, z) => { const id = 'gs0t' + k; body(id, 'y', X(x, -0.6, z), { r: 1.7, hh: 0.6, rr: 0.2, surf: 'spot', mg: { k: 'drk' } }); pt('gt' + k, id, [0, 1.1, 0]); return 'gt' + k++; }, way = q => q.forEach(p => rt.push({ drkhop: tile(p[0], p[1]) }));
        const fly = (n, x, z) => ent('ffy', null, X(x, 1.6, z), { id: 'ff' + n }), post = (bid, l, o) => ent('fpo', bid, l, o);
        isl('gs0a', X(0, -1, 0), 5); way([[8.6, 0], [12, 3.6]]); fly(0, 12, 3.6); fly(1, 20, 5); tile(12.6, -4.4); tile(16.6, -7); fly(2, 16.6, -7); way([[16.4, 5], [20.6, 4]]);
        isl('gs0b', X(27.6, -1, 0), 5.2); pt('gb', 'gs0b', [-3.4, 1.5, 1.6]); hop(rt, 'gb', 5.2, 1.2);
        // さきに わき道の 1ぴきを むかえに いく
        rt.push({ fly: K.pre + 'ff1' }); 
        ent('cp', 'gs0b', [-3, 1.5, -2.6], { id: 'gcp' }); fly(3, 27.6, -4); rt.push({ fly: K.pre + 'ff3' }); post('gs0b', [2.6, 1.4, 1.6], { id: 'poa', need: 3 }); rt.push({ give: K.pre + 'poa' });
        for (let i = 0; i < 4; i++) { const id = 'gs0r' + i; body(id, 'b', X(34.8 + i * 3.8, -0.35, 0), { h: [1.95, 0.35, 1.3], rr: 0.1, surf: 'spot', mg: { k: 'drk', e: K.pre + 'poa' } }); } isl('gs0c', X(54, -1, 0), 5.4); pt('gc', 'gs0c', [-3.8, 1.5, 0]); rt.push({ to: 'gc', tol: 1.1 }); ent('cp', 'gs0c', [-2, 1.5, -3], { id: 'gcq' });
        // むこう岸の とうろう（おなじ 火）から かえしてもらう
        post('gs0c', [-2, 1.4, 2.4], { id: 'poc', of: K.pre + 'poa', need: 3 }); rt.push({ takeb: K.pre + 'poc' }); way([[62.6, 0], [66, -3.6], [70.4, -5]]); fly(4, 70.4, -5); rt.push({ fly: K.pre + 'ff4' }); tile(66.4, 4); tile(70.6, 6); ent('crystal', null, X(74.4, 2, 8.2), { id: 'gcr' }); tile(74.4, 8.2); way([[74.6, -3.6]]);
        isl('gs0d', X(82, -1, 0), 5.2); pt('gd', 'gs0d', [-3.6, 1.5, -1]); hop(rt, 'gd', 5.2, 1.2); post('gs0d', [1.6, 1.4, -2.4], { id: 'pod', need: 4, fl: 'gd', keep: 1 }); rt.push({ give: K.pre + 'pod' }); steps(X, rt, 'g', 'o', [90.6], 0, 0, 'gd'); isl('gs0f', X(98.4, -1, 0), 4.4); pt('gf', 'gs0f', [-2.4, 1.5, 0]); hop(rt, 'gf', 5, 1.4);
        // 4つめ：あずけて きた ほたるを、はなれた とうろうから かえして もらい、まっくらな 道へ。さいごは 3びき あずけて、のこりの 1ぴきで わたる
        ent('cp', 'gs0f', [-2, 1.5, -2.8], { id: 'gcs' }); post('gs0f', [0.4, 1.4, 2.6], { id: 'pof', of: K.pre + 'pod' }); rt.push({ takeb: K.pre + 'pof' }); way([[105.8, 3], [109.6, 6.4], [114.4, 6.6]]); tile(106.4, -3); tile(110.6, -5.4); tile(115, -6.6); fly(5, 115, -6.6); way([[118.6, 3.6]]); isl('gs0h', X(125.4, -1, 0), 4.6); pt('gh', 'gs0h', [-3, 1.5, 0.8]); hop(rt, 'gh', 5.4, 1.2); post('gs0h', [0.6, 1.4, -2.6], { id: 'poh', need: 3 }); rt.push({ give: K.pre + 'poh' }); [[132, -1.4], [136, -3.6], [140.4, -2.6]].forEach(q => tile(q[0], q[1])); for (let i = 0; i < 2; i++) body('gs0q' + i, 'b', X(144.8 + i * 3.8, -0.35, -1), { h: [1.95, 0.35, 1.3], rr: 0.1, surf: 'spot', mg: { k: 'drk', e: K.pre + 'poh' } }); [k - 3, k - 2, k - 1].forEach(i => rt.push({ drkhop: 'gt' + i })); pt('gq', 'gs0q0', [0, 0.85, 0]); hop(rt, 'gq', 5.2, 1.2); isl('gs0e', X(154.6, -1, -1), 3.8); pt('ge', 'gs0e', [-1.6, 1.5, 0]); hop(rt, 'ge', 5.4, 1.4); ent('lumi', 'gs0e', [0.6, 2, 0], { id: 'lu1', n2: 0 }); rt.push(K.pre + 'lu1');
        coinP([X(8.6, 1.8, 0), X(38.6, 1.6, 0), X(46.2, 1.6, 0), X(62.6, 1.8, 0), X(90.6, 1.8, 0)]); ent('heart', 'gs0c', [2, 2, 3], {});
        return { entry: { b: 'g7gs0a', l: [-3, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('gs0e', [0.6, 1.6, 2], 'gL') };
      }

      // ================== h：おばけの シーツ（こうしを すりぬける。あかりで ぬげる） ==================
      function placeH() {
        const X = at([190, 0, 0]), rt = []; down(X(66, 6, 0), [88, 22, 24]); const lat = (n, x, y, z, h) => body('hs0' + n, 'b', X(x, y, z), { h, rr: 0.08, surf: 'metal', nv: 1, lat: 1, gr: 4, mg: { k: 'lat' } }), cross = (n, x, R) => lat(n, x[0] + x[1], 2, 0, [0.18, 2.1, Math.sqrt(R * R - x[1] * x[1]) + 0.3]);
        isl('hs0a', X(0, -1, 0), 7); cross('v', [0, 1.4], 7); ent('sht', 'hs0a', [-1.6, 1.5, -3], { id: 'sha' }); rt.push({ sheet: K.pre + 'sha' }); pt('ha', 'hs0a', [5.8, 1.5, 0]); rt.push({ to: 'ha', tol: 0.8 });
        // シーツを きて いると ふわふわ とべる
        isl('hs0b', X(22, -1, 0), 7); pt('hb', 'hs0b', [-5.6, 1.5, 0]); rt.push({ glide: 'hb' }); ent('cp', 'hs0b', [-5, 1.5, 3], { id: 'hcp' });
        ent('spl', 'hs0b', [-2.6, 0.8, -3.6], { id: 'spb', r: 1.6 }); ent('sht', 'hs0b', [-2.8, 1.5, 4], { id: 'shb' }); cross('w', [22, 1], 7); ent('spl', 'hs0b', [3.6, 0.8, 3.6], { id: 'spc', r: 1.6 }); lat('br', 36.6, -0.25, 0, [7.9, 0.25, 1.3]); rt.push({ sheet: K.pre + 'shb' }); pt('hb1', 'hs0b', [3.2, 1.5, 0]); rt.push({ to: 'hb1', tol: 0.8 }, { unsheet: K.pre + 'spc' }); pt('hb2', 'hs0b', [6.2, 1.5, 0]); rt.push({ to: 'hb2', tol: 0.6 });
        // 3つめ：うごく あかりを よけて こうしを ぬけ、さいごは あかりを つかう
        isl('hs0c', X(52, -1, 0), 8.2); pt('hc', 'hs0c', [-6.4, 1.5, 0]); rt.push({ to: 'hc', tol: 0.9 }); ent('cp', 'hs0c', [-6, 1.5, 3], { id: 'hcq' }); ent('sht', 'hs0c', [-4.6, 1.5, -4.6], { id: 'shc' }); ent('spl', 'hs0c', [-1.6, 0.8, 0], { id: 'spd', r: 1.7, mv: [0, 5.2], T: 5 }); cross('y', [52, 1.6], 8.2); ent('spl', 'hs0c', [5, 0.8, 4], { id: 'spe', r: 1.6 }); lat('b2', 66.2, -0.25, 0, [6.3, 0.25, 1.3]);
        rt.push({ sheet: K.pre + 'shc' }, { slip: K.pre + 'spd', to: 'hc1' }); pt('hc1', 'hs0c', [3.6, 1.5, 0]); rt.push({ to: 'hc1', tol: 0.9 }, { unsheet: K.pre + 'spe' }); pt('hc2', 'hs0c', [7.4, 1.5, 0]); rt.push({ to: 'hc2', tol: 0.6 }); isl('hs0d', X(78, -1, 0), 6); pt('hd', 'hs0d', [-4, 1.5, 0]); rt.push({ to: 'hd', tol: 1 });
        // 4つめ：とびながら こうしを ぬける。着く 所の あかりは、うごくので 見てから
        ent('cp', 'hs0d', [-4, 1.5, 3], { id: 'hcs' }); ent('sht', 'hs0d', [-1, 1.5, -4], { id: 'shd' }); rt.push({ sheet: K.pre + 'shd' }); lat('g1', 87.4, 1.6, 0, [0.18, 3.4, 5]); isl('hs0e', X(94, -1.6, 0), 3.4); pt('he', 'hs0e', [-1.6, 1.5, 0]); rt.push({ glide: 'he' }); lat('g2', 100.6, 1, 0, [0.18, 3.4, 5]); isl('hs0f', X(108.6, -2.2, 0), 5); pt('hf', 'hs0f', [-3, 1.5, 0]); rt.push({ glide: 'hf' });
        ent('spl', 'hs0f', [0.6, 0.8, 0], { id: 'spf', r: 1.5, mv: [0, 3.6], T: 4.4 }); cross('z', [108.6, 3], 5); pt('hf1', 'hs0f', [4.2, 1.5, 0]); rt.push({ slip: K.pre + 'spf', to: 'hf1' }, { to: 'hf1', tol: 0.8 }); isl('hs0h', X(123.4, -2.6, 0), 6.4); pt('hh', 'hs0h', [-5, 1.5, 0]); rt.push({ glide: 'hh' }); ent('spl', 'hs0h', [-1.6, 0.8, 0], { id: 'spg', r: 1.5, mv: [0, 4.4], T: 4.8 }); ent('spl', 'hs0h', [2, 0.8, 0], { id: 'sph', r: 1.4, mv: [0, 4.4], T: 3.8, o: 2 }); cross('q', [123.4, 4.4], 6.4); pt('hh1', 'hs0h', [0.2, 1.5, 0]); pt('hh2', 'hs0h', [5.6, 1.5, 0]); rt.push({ slip: K.pre + 'spg', to: 'hh1', also: K.pre + 'sph' }, { slip: K.pre + 'sph', to: 'hh2' }, { to: 'hh2', tol: 0.7 }); isl('hs0g', X(138, -3, 0), 4.6); pt('hg', 'hs0g', [-2.8, 1.5, 0]); rt.push({ glide: 'hg' }); ent('lumi', 'hs0g', [0.8, 2, 0], { id: 'lu2', n2: 1 }); rt.push(K.pre + 'lu2');
        coinP([X(14, 2.6, 0), X(32, 1.6, 0), X(40, 1.6, 0), X(63, 1.6, 0), X(69, 1.6, 0)]); isl('hs0x', X(22, -1, -15.6), 2.2); ent('crystal', 'hs0x', [0, 2, 0], { id: 'hcr' }); ent('heart', 'hs0c', [5, 2, -4], {});
        return { entry: { b: 'g7hs0a', l: [-4.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('hs0g', [0.8, 1.6, 2.6], 'hL') };
      }

      // ================== k：こだまの かね（じぶんの まぼろしと いっしょに） ==================
      function placeK() {
        const X = at([380, 0, 0]), rt = []; down(X(68, 6, 0), [90, 24, 26]); const plate = (n, bid, l, fl) => ent('epl', bid, l, { id: 'ep' + n, fl }), slab = (n, x, y, z, fl, o) => isl('ks0' + n, X(x, y - 1, z), 1.8, Object.assign({ gw: gw(fl, [0, 6, 0], 0.8) }, o || {}));
        // 1つめ：まぼろしに 板を まかせる
        isl('ks0a', X(0, -1, 0), 7.4); ent('ecb', 'ks0a', [-2, 1.5, -3], { id: 'eca', T: 12, ne: 1 }); plate('a', 'ks0a', [-1, 1.5, 4.6], 'ka'); slab('u0', 10.4, 0, 0, 'ka'); slab('u1', 15, 0, 0, 'ka'); pt('ku0', 'ks0u0', [0, 1.5, 0]); pt('ku1', 'ks0u1', [0, 1.5, 0]); rt.push({ echo: K.pre + 'eca', w: [[379, 4.6, 1.2]] }); hop(rt, 'ku0', 5, 0.9); hop(rt, 'ku1', 5, 0.9);
        // 2つめ：まぼろしは 2まいを じゅんに ふむ
        isl('ks0b', X(23.2, -1, 0), 6.4); pt('kb', 'ks0b', [-4.8, 1.5, 0]); hop(rt, 'kb', 5, 1.2); ent('cp', 'ks0b', [-4.4, 1.5, 2.6], { id: 'kcp' }); ent('ecb', 'ks0b', [-1.6, 1.5, 0], { id: 'ecb', T: 16, ne: 1 }); plate('b', 'ks0b', [-1, 1.5, -4.4], 'kb'); plate('c', 'ks0b', [-1, 1.5, 4.4], 'kc'); slab('v0', 32.6, 0, 0, 'kb'); slab('v1', 37.2, 0.6, 0, 'kb'); isl('ks0m', X(42, -0.2, 0), 1.9); slab('v2', 46.6, 1.4, 0, 'kc'); slab('v3', 51.2, 2, 0, 'kc'); ['v0', 'v1', 'v2', 'v3'].forEach(q => pt('k' + q, 'ks0' + q, [0, 1.5, 0])); pt('km', 'ks0m', [0, 1.5, 0]); rt.push({ echo: K.pre + 'ecb', w: [[402.2, -4.4, 5.4], [402.2, 4.4, 0.8]] }); hop(rt, 'kv0', 5, 0.9); hop(rt, 'kv1', 5, 0.9); hop(rt, 'km', 5, 1); rt.push({ flag: 'kc', v: 1 }); hop(rt, 'kv2', 5, 0.9); hop(rt, 'kv3', 5, 0.9);
        // 3つめ：まぼろし 2人と じぶんで 3まい いっしょに
        isl('ks0c', X(59.6, 1.4, 0), 6.8); pt('kc', 'ks0c', [-5, 1.5, 0]); hop(rt, 'kc', 5, 1.2); ent('cp', 'ks0c', [-4.4, 1.5, 2.6], { id: 'kcq' }); ent('ecb', 'ks0c', [-1.4, 1.5, 0], { id: 'ecc', T: 12, ne: 2, all: ['kx', 'ky', 'kz'], fl: 'kok' }); [['x', [0, 1.5, -5]], ['y', [0, 1.5, 5]], ['z', [5, 1.5, 0]]].forEach(q => plate(q[0], 'ks0c', q[1], 'k' + q[0])); rt.push({ echo: K.pre + 'ecc', w: [[439.6, -5, 0.8]] }, { echo: K.pre + 'ecc', w: [[439.6, 5, 0.8]] }); pt('kz', 'ks0c', [5, 1.5, 0]); rt.push({ to: 'kz', tol: 0.5 }, { flag: 'kok', v: 1 });
        [['w0', 70, 2.4], ['w1', 74.4, 2.4]].forEach(q => { slab(q[0], q[1], q[2], 0, 'kok'); pt('k' + q[0], 'ks0' + q[0], [0, 1.5, 0]); hop(rt, 'k' + q[0], 5, 0.9); }); isl('ks0d', X(83, 1.4, 0), 6.2); pt('kd', 'ks0d', [-4.6, 1.5, 0]); hop(rt, 'kd', 5, 1.3);
        // 4つめ：1人めが 台を 出し、2人めが その 上で 道を 出す
        ent('cp', 'ks0d', [-4.2, 1.5, 2.6], { id: 'kcs' }); ent('ecb', 'ks0d', [-1.4, 1.5, 0], { id: 'ecd', T: 16, ne: 2 }); plate('p', 'ks0d', [-0.6, 1.5, 4.4], 'kp'); isl('ks0r0', X(83, 2.6, -9.4), 1.7, { gw: gw('kp', [0, 6, 0], 0.8) }); isl('ks0r1', X(83, 4, -14.6), 2.2); plate('q', 'ks0r1', [0, 1.5, 0], 'kq'); [[92.4, 2], [96.8, 2.6], [101.2, 2]].forEach((q, i) => { slab('s' + i, q[0], q[1], 0, 'kq'); pt('ks' + i, 'ks0s' + i, [0, 1.5, 0]); });
        rt.push({ echo: K.pre + 'ecd', w: [[462.4, 4.4, 0.6]] }); pt('kr0', 'ks0r0', [0, 1.5, 0]); pt('kr1', 'ks0r1', [0, 1.5, 0]); rt.push({ echo: K.pre + 'ecd', w: [[463, -4.6, 0], ['kr0'], ['kr1'], [463, -14.6, 0.6]] }, { flag: 'kq', v: 1 }); [0, 1, 2].forEach(i => hop(rt, 'ks' + i, 5, 0.9)); isl('ks0e', X(108, 1.2, 0), 4); pt('ke', 'ks0e', [-2.2, 1.5, 0]); hop(rt, 'ke', 5.2, 1.3); // しあげ：まぼろし 3人と じぶんで 4まい
        ent('cp', 'ks0e', [-1.6, 1.5, 2.4], { id: 'kct' }); isl('ks0f', X(119.4, 1.2, 0), 6.6); pt('kf', 'ks0f', [-5, 1.5, 0]); ent('ecb', 'ks0f', [-2.4, 1.5, 0], { id: 'ece', T: 12, ne: 3, all: ['k1', 'k2', 'k3', 'k4'], fl: 'kall' }); [[-1, -4.8], [-1, 4.8], [3.4, -3.6], [3.4, 3.6]].forEach((q, i) => plate(i + 1, 'ks0f', [q[0], 1.5, q[1]], 'k' + (i + 1))); hop(rt, 'kf', 5.4, 1.2); [[-1, -4.8], [-1, 4.8], [3.4, -3.6]].forEach(q => rt.push({ echo: K.pre + 'ece', w: [[499.4 + q[0], q[1], 0.6]] })); pt('kf4', 'ks0f', [3.4, 1.5, 3.6]); rt.push({ to: 'kf4', tol: 0.5 }, { flag: 'kall', v: 1 }); slab('x0', 130, 2, 0, 'kall'); pt('kx0', 'ks0x0', [0, 1.5, 0]); hop(rt, 'kx0', 5, 0.9); isl('ks0g', X(136.4, 1.2, 0), 3.8); pt('kg', 'ks0g', [-1.6, 1.5, 0]); hop(rt, 'kg', 5, 1.3); ent('lumi', 'ks0g', [0.8, 2, 0], { id: 'lu3', n2: 2 }); rt.push(K.pre + 'lu3');
        coinP([X(10.4, 1.8, 0), X(15, 1.8, 0), X(37.2, 2.4, 0), X(46.6, 3.2, 0), X(74.4, 4.2, 0)]); ent('heart', 'ks0c', [3, 2, 3.6], {});
        return { entry: { b: 'g7ks0a', l: [-5, 1.5, 0] }, fw: [1, 0, 0], rt };
      }

      // ================== q：おばけの 行列（あいた 所に まぎれる） ==================
      function placeQ() {
        const X = at([0, 0, 0]), rt = []; down(X(54, 6, -6), [76, 20, 34]); const box = (n, x0, z0, x1, z1) => { const dx = Math.abs(x1 - x0) / 2, dz = Math.abs(z1 - z0) / 2; body('qs0' + n, 'b', X((x0 + x1) / 2, -0.5, (z0 + z1) / 2), { h: [dx + 1.5, 0.5, dz + 1.5], rr: 0.12, surf: 'tile' }); };
        const march = (n, x, path, o) => { ent('prd', null, X(x, 0.5, 0), Object.assign({ id: 'pr' + n, path: path.map(p => [x + p[0], p[1]]), v: 3, gap: 2.7, per: 4, fl: 'q' + n, back: X(x + path[0][0] - 1.4, 1, path[0][1]) }, o)); rt.push({ parade: K.pre + 'pr' + n, fl: 'q' + n, hops: o.hops, max: 6000 }); };
        isl('qs0a', X(0, -1, 0), 5); box('b0', 5, 0, 26, 0); march('a', 0, [[2, 0], [29, 0]], { wt: [[5, 22]] }); isl('qs0c', X(32, -1, 0), 5); pt('qc', 'qs0c', [-1, 1.5, 0]); rt.push({ to: 'qc', tol: 1 }); ent('cp', 'qs0c', [-1, 1.5, 3], { id: 'qcp' });
        // 2つめ：行列は われめを いっしょに とぶ
        box('b1', 37, 0, 42.7, 0); box('b2', 47.3, 0, 52, 0); box('b3', 56.6, 0, 60, 0); march('b', 32, [[2, 0], [31, 0]], { wt: [[5, 25]], hops: [10.2, 19.5] }); isl('qs0d', X(66, -1, 0), 5); pt('qd', 'qs0d', [-1, 1.5, 0]); rt.push({ to: 'qd', tol: 1 }); ent('cp', 'qs0d', [-1, 1.5, 3], { id: 'qcq' });
        // 3つめ：まがり角と、いっせいに とまる 合図
        box('b4', 71, 0, 76, 0); box('b5', 76, 0, 76, 9); box('b6', 76, 9, 88, 9); box('b7', 88, 9, 88, 3); march('c', 66, [[2, 0], [10, 0], [10, 9], [22, 9], [22, 0]], { wt: [[5, 33]], stop: [4.2, 1.5] }); isl('qs0e', X(88, -1, -3), 5); pt('qe', 'qs0e', [2, 1.5, 0]); rt.push({ to: 'qe', tol: 1.2 }); ent('cp', 'qs0e', [1, 1.5, 2.6], { id: 'qcr2' });
        // 4つめ：とまる 合図と われめを いっしょに
        box('b8', 93, -3, 98, -3); box('b9', 102.6, -3, 108, -3); box('b10', 108, -3, 108, -12); box('b11', 108, -16.6, 108, -20); march('d', 88, [[2, -3], [20, -3], [20, -26]], { wt: [[5, 36]], stop: [5, 1.4], hops: [9.5, 28.5] }); isl('qs0g', X(108, -1, -26), 5); foe('qs0c', [2, 1.6, -3.4], 'ghost', { c: [0.6, 1.6, -3.4], w: 0.75 }); foe('qs0e', [-2, 1.6, -5.6], 'shade', { c: [-3.2, 1.6, -5.6], w: 0.3, shy: 1 });
        coinP([X(12, 1.8, 0), X(20, 1.8, 0), X(49.6, 1.8, 0), X(76, 1.8, 5), X(82, 1.8, 9)]); isl('qs0x', X(32, -1, 11.4), 2); ent('crystal', 'qs0x', [0, 2, 0], { id: 'qcr' }); ent('heart', 'qs0d', [0, 2, -3.4], {});
        return { entry: { b: 'g7qs0a', l: [-3.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('qs0g', [0, 1.6, -3], 'qL', 'qd') };
      }

      // ================== r：かげふみの 庭（空の おばけの かげを ドスンで ふむ） ==================
      function placeR() {
        const X = at([190, 0, 0]), rt = []; down(X(36, 8, 0), [56, 26, 22]); const fl = (g, i, x, z, r, w, a, lamps, o) => ent('fgh', null, X(x, 5.6, z), Object.assign({ id: 'fg' + g + i, r, w, a, fy: 0.5, fl: g, lamps: lamps && lamps.map(q => K.pre + q) }, o || {}));
        isl('rs0a', X(0, -1, 0), 8.4); fl('ra', 0, 1.6, -3, 2.6, 0.7, 0); fl('ra', 1, 1.6, 3, 2.6, -0.7, 2); rt.push({ tag: 'ra' }); steps(X, rt, 'r', 'u', [11.8, 16.4], 0, 0, 'ra');
        // 2つめ：あかりが あると、かげは はんたいがわへ のびる
        isl('rs0b', X(27.6, -1, 0), 9); pt('rb', 'rs0b', [-7.4, 1.5, 0]); hop(rt, 'rb', 5, 1.3); ent('cp', 'rs0b', [-7, 1.5, 3], { id: 'rcp' }); ent('slp', 'rs0b', [0, 1.4, 0], { id: 'sl0', n2: 0 }); fl('rb', 0, 27.6, 0, 4.4, 0.55, 0, ['sl0']); fl('rb', 1, 27.6, 0, 3, -0.6, 2, ['sl0']); fl('rb', 2, 27.6, 0, 2, 0.8, 4, ['sl0'], { rz: 4.6 }); rt.push({ tag: 'rb' }); steps(X, rt, 'r', 'v', [39.8, 44.4], 0, 0, 'rb');
        // 3つめ：あかりを えらばないと、かげが 庭の 外に おちる
        isl('rs0c', X(56, -1, 0), 9.4); pt('rc', 'rs0c', [-7.8, 1.5, 0]); hop(rt, 'rc', 5, 1.3); ent('cp', 'rs0c', [-7.4, 1.5, 3], { id: 'rcq' }); ent('slp', 'rs0c', [0, 1.4, -5], { id: 'sl1', n2: 1 }); ent('slp', 'rs0c', [0, 1.4, 5], { id: 'sl2', n2: 2 }); fl('rc', 0, 56, -7, 1.6, 0.8, 0, ['sl2', 'sl1', 'sl2'], { k2: 0.75 }); fl('rc', 1, 56, 7, 1.6, -0.8, 1, ['sl1', 'sl1', 'sl2'], { k2: 0.75 }); fl('rc', 2, 61.4, 0, 1.6, 0.9, 2, ['sl1', 'sl1', 'sl2'], { k2: 0.75 }); fl('rc', 3, 50.4, 0, 1.6, -0.9, 0.5, ['sl2', 'sl1', 'sl2'], { k2: 0.75 });
        rt.push({ tag: 'rc' }); foe('rs0b', [4, 1.6, 6.4], 'ghost', { c: [2.4, 1.6, 6.4], w: 0.75 }); coinR('rs0a', 6, 7, 2); coinP([X(11.8, 1.8, 0), X(16.4, 1.8, 0), X(39.8, 1.8, 0), X(44.4, 1.8, 0)]); isl('rs0x', X(27.6, -1, 14), 2); ent('crystal', 'rs0x', [0, 2, 0], { id: 'rcr' }); ent('heart', 'rs0b', [0, 2, -7], {});
        return { entry: { b: 'g7rs0a', l: [-6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('rs0c', [7.6, 1.6, 0], 'rL', 'rc') };
      }

      // ================== t：いたずらおばけ（橋の とびらを しめて おいつめる） ==================
      function placeT() {
        const X = at([360, 0, 0]), rt = []; down(X(64, 6, 0), [88, 20, 28]);
        const net = (n, N, E, at0, gates, fl) => { const tn = fl ? fl.slice(1) : n; N.forEach((q, i) => isl('ts0' + n + i, X(q[0], -1, q[1]), q[2] || 4)); E.forEach((e, i) => { const p = N[e[0]], q = N[e[1]], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), a = Math.atan2(dz, dx), Rl = l / 2 - 3.2; body('ts0' + n + 'e' + i, 'b', X((p[0] + q[0]) / 2, -0.4, (p[1] + q[1]) / 2), { h: [r3([Rl, 0, 0])[0], 0.4, 1.3], rr: 0.1, surf: 'bark', rot: [0, r3([-a, 0, 0])[0], 0] }); const g = gates.find(z => z[0] === i); if (g) { ent('gat', null, X((p[0] + q[0]) / 2, 0.9, (p[1] + q[1]) / 2), { id: 'gt' + n + i, shut: g[1], th: K.pre + 'th' + tn, ang: r3([a, 0, 0])[0] }); body('ts0' + n + 'g' + i, 'b', X((p[0] + q[0]) / 2, 0.95, (p[1] + q[1]) / 2), { h: [0.18, 0.95, 1.5], rr: 0.08, surf: 'metal', g: 0, nv: 1, rot: [0, r3([-a, 0, 0])[0], 0], mg: { k: 'gtb', e: K.pre + 'gt' + n + i } }); } }); ent('thg', null, X(N[at0][0], 1.4, N[at0][1]), { id: 'th' + tn, nn: n, nodes: N.map(q => [360 + q[0], q[1]]), edges: E.map((e, i) => (gates.some(z => z[0] === i) ? [e[0], e[1], K.pre + 'gt' + n + i] : [e[0], e[1]])), at: at0, fl: 't' + tn }); };
        // 1つめ：行きどまり
        net('a', [[0, 0, 4.4], [13, 0], [24, 8]], [[0, 1], [1, 2]], 1, []); rt.push({ grab: K.pre + 'tha', fl: 'ta' }); steps(X, null, 't', 'u', [], 0, 0, 'ta'); [[29.4, 4.6], [33.2, 1.6]].forEach((q, i) => { isl('ts0u' + i, X(q[0], -1, q[1]), 1.7, { gw: gw('ta', [0, 7, 0], 0.9 + i * 0.35) }); pt('tu' + i, 'ts0u' + i, [0, 1.5, 0]); }); rt.push({ flag: 'ta', v: 1 }); hop(rt, 'tu0', 5, 0.9); hop(rt, 'tu1', 5, 0.9);
        // 2つめ：三かくの わ。とびらを 1つ しめる
        const O = 40.4; net('b', [[O, 0, 4.2], [O + 12, -8], [O + 12, 8]], [[0, 1], [1, 2], [2, 0]], 1, [[1, 0]]); pt('tb', 'ts0b0', [-2.6, 1.5, 0]); hop(rt, 'tb', 5, 1.3); ent('cp', 'ts0b0', [-2, 1.5, 2], { id: 'tcp' }); rt.push({ gate: K.pre + 'gtb1', v: 1, by: [[360 + O + 12, 8]] }, { grab: K.pre + 'thb', fl: 'tb', max: 4000 }); [[O + 17.6, -3.2], [O + 21, 0]].forEach((q, i) => { isl('ts0v' + i, X(q[0], -1, q[1]), 1.7, { gw: gw('tb', [0, 7, 0], 0.9 + i * 0.35) }); pt('tv' + i, 'ts0v' + i, [0, 1.5, 0]); }); pt('tb1', 'ts0b1', [1.6, 1.5, 1.4]); rt.push({ flag: 'tb', v: 1 }, { to: 'tb1', tol: 1 }); hop(rt, 'tv0', 5, 0.9); hop(rt, 'tv1', 5, 0.9);
        // 3つめ：わが 2つ。しまって いる とびらも ある
        const Q = O + 27.6; net('c', [[Q, 0, 4], [Q + 12, -8], [Q + 24, 0], [Q + 12, 8], [Q + 12, 0, 2.6]], [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [4, 3]], 2, [[1, 0], [2, 0], [4, 1]]); pt('tc', 'ts0c0', [-2.4, 1.5, 0]); hop(rt, 'tc', 5, 1.3); ent('cp', 'ts0c0', [-2, 1.5, 2], { id: 'tcq' }); ent('thg', null, X(Q + 12, 1.4, -8), { id: 'thd', nodes: [[Q, 0], [Q + 12, -8], [Q + 24, 0], [Q + 12, 8], [Q + 12, 0]].map(q => [360 + q[0], q[1]]), edges: [[0, 1], [1, 2, K.pre + 'gtc1'], [2, 3, K.pre + 'gtc2'], [3, 0], [1, 4, K.pre + 'gtc4'], [4, 3]], at: 1, nn: 'c', fl: 'td' }); ent('all', 'ts0c0', [0, 1.5, 0], { of: ['tc', 'td'], fl: 'tok' }); rt.push({ gate: K.pre + 'gtc2', v: 1, by: [[360 + Q + 12, 8]] }, { grab: K.pre + 'thd', fl: 'td', max: 6000 }, { grab: K.pre + 'thc', fl: 'tc', max: 6000 });
        // 4つめ：六つの 島の わ。とびらを 2つ しめて、行きどまりを つくる
        [[Q + 30, -2], [Q + 34.4, 0]].forEach((q, i) => { isl('ts0w' + i, X(q[0], -1, q[1]), 1.7, { gw: gw('tok', [0, 7, 0], 0.9 + i * 0.35) }); pt('tw' + i, 'ts0w' + i, [0, 1.5, 0]); }); pt('tc2', 'ts0c2', [2, 1.5, -0.6]); rt.push({ flag: 'tok', v: 1 }, { walk2: 'tc2', th: K.pre + 'thc' }); hop(rt, 'tw0', 5, 0.9); hop(rt, 'tw1', 5, 0.9);
        const W = Q + 41.6; net('d', [[W, 0, 4], [W + 11, -9], [W + 24, -9], [W + 35, 0], [W + 24, 9], [W + 11, 9]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 4]], 3, [[1, 0], [4, 0], [6, 0]], 'te'); pt('td', 'ts0d0', [-2.4, 1.5, 0]); hop(rt, 'td', 5, 1.3); ent('cp', 'ts0d0', [-2, 1.5, 0.6], { id: 'tcs' }); rt.push({ gate: K.pre + 'gtd4', v: 1, by: [[360 + W + 11, 9]] }, { gate: K.pre + 'gtd6', v: 1, by: [[360 + W + 24, -9]] }, { grab: K.pre + 'the', fl: 'te', max: 6000 });
        coinP([X(6.6, 1.6, 0), X(18.4, 1.6, 4), X(O + 14.6, 1.6, 0), X(O + 6, 1.6, -4), X(Q + 6, 1.6, 4), X(Q + 19.6, 1.6, -4)]); isl('ts0x', X(O + 12, -1, -15), 2); ent('crystal', 'ts0x', [0, 2, 0], { id: 'tcr' }); ent('heart', 'ts0c4', [0, 2, 0], {});
        return { entry: { b: 'g7ts0a0', l: [-2.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ts0d3', [0, 1.6, 0], 'tL', 'te') };
      }

      // ================== z：やみの じょおう（あかりを えらんで、おちた かげを ふむ） ==================
      function placeZ() {
        const c = [340, 0, 220], R = 12.5, P = 'zs0p', rt = []; body(P, 's', c, { r: R, surf: 'dusk' }); [[50, 0], [50, 180], [0, 60], [0, 150], [0, 240], [0, 330], [-50, 100], [-50, 280]].forEach((q, i) => ent('qlp', P, ll(P, q[0], q[1], 1.2), { id: 'ql' + i }));
        ent('boss', P, mul([0, 1, 0], R), { id: 'boss', rad: 1.7, hp: 3, spd: 0.5, peg: 1, queen2: 1, fly: 3.4, needLit: 'ql', snuff: 1, cam: 1, gap: 0.42, tl: 0.17, layers: [1, 2, 2], rs: 9, stun: 6.5, look: 'queen' }); ent('heart', P, ll(P, -86, 0, 1), {}); ent('heart', P, ll(P, 30, 100, 1), {}); ent('heart', P, ll(P, -20, 200, 1), {}); coins(P, [[20, 20], [-25, 160], [25, 280], [-30, 330]]);
        rt.push({ boss: 1, max: 16000 }); b.ent('shard', 'g7' + P, r3(mul(nrm([0.2, 1, 0.1]), R + 1)), { m: [K.mid], id: 'g7m4s', req: 'boss' }); return { entry: { b: 'g7' + P, l: r3(mul(nrm([-0.6, -0.7, 0.4]), R + 0.5)) }, rt, last: 'g7m4s' };
      }

      const trip = K.trip;
      trip('g7m1', [placeA, placeC, placeS], { mech: ['ghostlead', 'moonmirror', 'stareblock'], goal: 'friend', name: T('ちょうちんを ともせ', 'Light the Lanterns'), desc: T('おばけを ちょうちんで あんないし、かがみで 月の ひかりを とどけ、はずかしがりの おばけを 見つめて 足ばに しよう', 'Lead ghosts with your lantern, send moonlight along with mirrors, and turn bashful ghosts to stone with a look.'), par: 200 },
        { id: 'g7x1', after: 0, pl: 'g7as0y', pos: [[-1.6, 1.6, 0.6], [0.6, 1.6, 1.6], [1.4, 1.6, -0.6], [0, 1.9, 2.6]], o: [107.4, 0, 19], trig: 'gold', dz: 80, sec: { k: 'spothop', n: 5 }, pre: [{ to: 'az', tol: 1 }, { to: 'ay', j: 4.4, tol: 1.2, land: 1 }], name: T('よるの ぶたい', 'The Night Stage'), desc: T('くらやみの中で、金いろの かげが 3つ おどっている', 'Three golden shadows dance in the dark.'), hint: T('4つめの おばけの 庭の となりの 小島で、金いろの てきを 3びき おいかけて', 'Chase down three golden foes on the islet beside the fourth ghost yard') });
      trip('g7m2', [placeB, placeP, placeD], { mech: ['shadowdial', 'paintfling', 'namebells'], goal: 'manor', name: T('だいざの ちょうちん', 'Pedestal Lights'), desc: T('塔の あかりを まわして かげの 橋を かけ、絵から 絵へ とびだし、すずを もちぬしの お墓へ かえそう', 'Turn the tower lamps to cast bridges of shadow, leap from painting to painting, and return the bells to their owners.'), par: 200 });
      trip('g7m3', [placeF], { kind: 'comet', mech: ['fadelamp'], goal: 'comet', name: T('ともしびの すいせい', 'Lantern Comet'), desc: T('ふれた ともしびが 光って いる あいだだけ 足ばが 見える。きえる まえに わたって、すいせいの かけらを あつめよう', 'Footholds show only while the lamp you touched still glows. Cross before it fades and gather the comet orbs.'), par: 70 });
      trip('g7hunt', [placeG, placeH, placeK], { kind: 'hunt', mech: ['fireflies', 'ghostsheet', 'echoself'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('ほたるを とうろうに あずけ、シーツを かぶって こうしを ぬけ、じぶんの まぼろしと 力を あわせて、3びきの ルミを みつけよう', 'Lend fireflies to lanterns, slip through bars in a ghost sheet, and team up with your own echo to find 3 hidden Lumi.'), par: 160 });
      trip('g7m4', [placeQ, placeR, placeT, placeZ], { kind: 'boss', shard: 'g7m4s', mech: ['parade', 'shadowtag', 'chase', 'queenshade'], goal: 'boss', name: T('ボス やみの じょおう', 'Boss: Queen of Dusk'), desc: T('おばけの 行列に まぎれ、空の おばけの かげを ふみ、いたずらおばけを おいつめて おしろへ。じょおうは 空の 上。あかりを ともして、おちた かげを ドスンで ふもう！ 3かい', 'Blend into the ghost parade, stamp on shadows, and corner a prankster to reach the castle. The Queen floats out of reach: light a lamp and pound the shadow she casts! 3 hits.'), par: 240 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesDusk = api;
})(typeof window !== 'undefined' ? window : globalThis);
