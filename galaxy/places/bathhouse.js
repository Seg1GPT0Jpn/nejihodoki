// ぐるぐる星わたり：g16 ゆけむり だんだんの 場所。window.GalaxyPlacesBathhouse
// ---------------------------------------------------------------------------------
// テーマは「湯と ひえ ＝ あたたかさを かげんする」。設計は docs/galaxy-stage-plan.md。
//   m1 こおりの あしあと：a あつい すじの ある 湯 / b 温泉たまご / c 石がめの こうら
//   m2 石どうろうに ひを：d 湯めぐり / e ゆげの ききゅう / f まきわり
//   m4 すいせい：j こいの たきのぼり
//   hunt：k のれんの きまり / l 竹の 高さくらべ / m こいの 池
//   m3 ボス：g 竹の といの あみだ / h おさるの たっきゅう / z 大湯（ひやしてから こおらせる）
//   x1（m1 から）：ユズの かくし湯
// 体（bodies）の id は 'g16' + 場所の 文字 + 's0' + 名前。しかけは bathhouse.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g16', T('ゆけむり だんだん', 'Steamy Terraces'), 'onsen', { n1: [0.30, 0.22, 0.46], n2: [1.0, 0.62, 0.62], band: [0.25, 0.9, 0.3], sun: [-0.6, 0.3, -0.7], sunc: [1, 0.74, 0.6], stars: 0.7 });
      b.d.deco = [{ dir: [-0.65, 0.18, -0.75], r: 50, col: [1, 0.72, 0.66], ring: 0 }, { dir: [0.6, 0.5, -0.6], r: 14, col: [1, 0.95, 0.85] }, { dir: [0.2, -0.4, 0.9], r: 26, col: [0.7, 0.6, 0.9] }];
      const K = WORLDS.kit({ b, g: 'g16', dir, rev: 3, surf: 'stone' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { surf: i % 2 ? 'snow' : 'stone', gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); };
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.4, surf: 'stone' }, o || {}));
      const gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2, { surf: 'snow' }); ent('crystal', id, [0, 2, 0], { id: L }); };
      const rock = (id, X, x, y, z, r, n, o) => body(id, 's', X(x, y, z), Object.assign({ r, surf: n % 2 ? 'snow' : 'stone', g: 0, gr: 4 }, o || {}));
      // 部屋を x へ ならべる：1つ とけると、つぎの 部屋への 石が うかんで くる
      const chain = (X, rt, L, sites) => { let x = 0; sites.forEach((s, i) => { const k = 'abcd'[i], cx = x + s.hx; if (i) { pt(L + 'i' + k, L + 's0' + k, s.en || [-s.hx + 1.5, 1.3, 0]); hop(rt, L + 'i' + k, 5, 1.3); cp(L + 's0' + k, s.cp || [-s.hx + 1.3, 1.3, Math.min(2.6, s.hz - 1.2)], L + 'c' + k); } s.f(k, cx); x = cx + s.hx; if (i < sites.length - 1) { steps(X, rt, L, 'uvw'[i], [x + 2.5, x + 7.1], 0, 0, L + k); coinP([X(x + 2.5, 1.9, 0), X(x + 7.1, 1.9, 0)]); x += 9.6; } }); return x; };

      // ================== a：あつい すじの ある 湯 ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = []; down(X(62, 8, 0), [84, 24, 24]); let x = 0;
        const bath = (k, L, hz, bl, hs, sh) => { const x0 = x, wx = x0 + 6.4 + L / 2; if (x0) { pt('ai' + k, 'as0' + k, [-2, 1.3, 0]); hop(rt, 'ai' + k, 5, 1.3); cp('as0' + k, [-1.6, 1.3, 2.4], 'ac' + k); } slab('as0' + k, X, x0 + 3.2, 0, 0, 3.2, 5); body('as0' + k + 'w', 'b', X(wx, -1.04, 0), { h: [L / 2 + 0.6, 0.9, hz], rr: 0.3, surf: 'onsen' }); for (const d of [-1, 1]) body('as0' + k + (d < 0 ? 'm' : 'n'), 'b', X(wx, -0.5, d * (hz + 0.35)), { h: [L / 2 + 0.6, 1.1, 0.5], rr: 0.25, surf: 'bark', g: 0, gr: 3 }); slab('as0' + k + 'e', X, x0 + 9.6 + L, 0, 0, 3.2, 5, { surf: 'snow' });
          const lamp = (bid, l, id) => ent('power', bid, l, { id: 'as' + k + id, type: 'frost', re: 2 }); lamp('as0' + k, [1.6, 1.9, 0], 'f0'); lamp('as0' + k + 'e', [-1.6, 1.9, -2.6], 'f1'); (sh || []).forEach((s, n) => { rock('as0' + k + 'i' + n, X, wx + s[0], -0.9, s[1], 1.7, 0); lamp('as0' + k + 'i' + n, [0, 2.6, 0], 'g' + n); });
          for (let n = 0; n < 6; n++) rock('as0' + k + 'r' + n, X, wx - L / 2 + L * (n + 0.5) / 6, -0.3, (n % 2 ? 1 : -1) * (hz + 0.7), 1.4 + (n % 3) * 0.35, n); ent('hsm', null, X(wx, 0, 0), { id: 'hs' + k, o: r3(X(wx, -0.14, 0)), hx: L / 2, hz, bl, hs, fl: 'a' + k }); rt.push({ buoys: K.pre + 'hs' + k, fl: 'a' + k, max: 7200 }); pt('ae' + k, 'as0' + k + 'e', [0, 1.3, 0]); rt.push({ shore: 'ae' + k, max: 3600 }); x = x0 + 12.8 + L; if (k !== 'c') { steps(X, rt, 'a', 'uv'['ab'.indexOf(k)], [x + 2.5, x + 7.1], 0, 0, 'a' + k); x += 9.6; } };
        bath('a', 18, 6, [[-5, -3.4], [0, 3.6], [6, -3]], [{ x: 0, z: -1.6, r: 1.9 }]);
        bath('b', 24, 7, [[-9, 4], [-3, -4.6], [4, 4.4], [9, -4]], [{ x: -6, z: 0, r: 2, az: 4.4, T: 7 }, { x: 0.6, z: 0, r: 2, az: 4.4, T: 6, ph: 2 }, { x: 6.6, z: 0, r: 2, az: 4.4, T: 8, ph: 4 }], [[0.4, 0]]);
        bath('c', 30, 7.6, [[-12, -5], [-7, 5.2], [0, -5.4], [5, 5.2], [12, 0]], [{ x: -9.6, z: 0, r: 2.2, az: 4.6, T: 7 }, { x: -3.6, z: 3, r: 2, ax: 3, T: 6 }, { x: 3.4, z: -2.6, r: 2.2, ax: 3.4, T: 6.4, ph: 1 }, { x: 8.6, z: 0, r: 2.2, az: 4.8, T: 6, ph: 3 }], [[-1.6, 0]]);
        gem('as0x', X, 40, 0, -13, 'acr'); ent('heart', 'as0b', [-1.6, 1.8, -3.4], {});
        return { entry: { b: 'g16as0a', l: [-1.8, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('as0ce', [1.4, 1.3, 0], 'aL', 'ac') };
      }

      // ================== b：温泉たまご ==================
      function placeB() {
        const X = at([190, 0, 0]), rt = [], P = 'bs0a'; down(X(0, 6, 0), [30, 24, 30]); isl(P, X(0, -1, 0), 10.4);
        const pt5 = [[0, -7], [6.4, -1.6], [4, 6], [-4, 6], [-6.4, -1.6]]; ent('egp', null, X(0, 1, 0), { id: 'eg', o: r3(X(0, 0, 0)), pt: pt5, tl: 1.7, rd: [[[0, 5], [2, 2.5]], [[1, 7], [4, 4], [2, 2]], [[0, 9], [3, 7], [1, 4], [4, 2]], [[2, 12], [0, 9.5], [4, 7], [1, 4.5], [3, 2.5]]], fl: 'ba' }); rt.push({ eggs: K.pre + 'eg', fl: 'ba', max: 9000 });
        gem('bs0x', X, 0, 0, -15.6, 'bcr'); ent('heart', P, [0, 2, 9.2], {}); coinR(P, 8, 3, 1.6); return { entry: { b: 'g16' + P, l: [-1.6, 1.6, 2.4] }, fw: [1, 0, 0], rt, end: launch(P, [9, 1.5, 3.6], 'bL', 'ba') };
      }

      // ================== c：石がめの こうら ==================
      function placeC() {
        const X = at([300, 0, 0]), rt = []; const kame = (k, x, r, N, dish, cap, need, foes) => { body('cs0' + k, 's', X(x, 0, 0), { r, surf: 'stone', gr: 10 }); ent('scb', 'cs0' + k, [0, 0, 0], { id: 'sc' + k, b: 'g16cs0' + k, N, dish, cap, need, fl: 'c' + k }); (foes || []).forEach((v, n) => { const l = v.map(q => q * (r + 0.7)); ent('walker', 'cs0' + k, l, { l0: r3(l), ax: [v[2], 0, -v[0]], ph: n, w: 0.4, c: r3(l), look: 'yugekko' }); }); rt.push({ scour: K.pre + 'sc' + k, fl: 'c' + k, max: 9000 }); };
        kame('a', 0, 4.6, 60, [[0, 1, 0], [0, -1, 0]], 26, 3); ent('launch', 'cs0a', [3.7, 3.7, 0], { id: 'cM', req: 'ca', mode: 'star', T: 1.8, arc: 7, to: { b: 'g16cs0b', l: [-3.5, 5.2, 0], lift: 1.5 } }); rt.push({ to: K.pre + 'cM', launch: 1 }); cp('cs0b', [-3.6, 5.6, 0], 'ccb');
        kame('b', 24, 6.4, 116, [[0, 1, 0], [0, -0.5, 0.866], [0, -0.5, -0.866]], 32, 4, [[1, 0, 0], [0, 0, 1]]); ent('heart', 'cs0b', [0, 0, 7.6], {}); ent('crystal', 'cs0a', [0, -7.6, 0], { id: 'ccr' });
        return { entry: { b: 'g16cs0a', l: [-3.3, 3.9, 0] }, fw: [1, 0, 0], rt, last: (ent('shard', 'cs0b', [0, 7.9, 0], { id: 's', req: 'cb' }), K.pre + 's') };
      }

      // ================== d：湯めぐり ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], c = 5.6; down(X(60, 8, 0), [84, 24, 26]);
        const site = (W, nd, s0, mx, gt) => ({ hx: W * c / 2 + 2.4, hz: 2.4, en: [0, 1.5, 0], cp: [-0.4, 1.5, -1.5], f: (k, x) => { const x0 = x - W * c / 2, N = nd.split(' ').map(s => s.split('/').map(Number)), z0 = N[0][1]; N.forEach(n => { n[1] -= z0; }); N.forEach((n, j) => { const g = j === 0 || j === N.length - 1; isl('ds0' + k + (j || ''), X(x0 + n[0] * c, -1, n[1] * c), g ? 2.4 : 1.9, { surf: g || n[2] > 0 ? 'stone' : 'snow' }); }); ent('yum', null, X(x, 1, 0), { id: 'yu' + k, o: r3(X(x0, 0, 0)), c, nd: N, s0, mx, gt, fl: 'd' + k }); rt.push({ soak: K.pre + 'yu' + k, fl: 'd' + k, max: 7200 }); } });
        const S1 = site(5, '0/0/0 1/0/3 2/0/-1 3/0/1 4/0/-3 5/0/0', 1, 5, 1), S2 = site(5, '0/1/0 1/1/-1 2/1/3 3/0/2 3/1/-3 4/0/3 5/1/0', 1, 5, 4), S3 = site(5, '0/1/0 1/0/1 1/1/-1 1/2/-3 2/2/-1 3/0/1 3/2/1 4/0/1 4/2/-1 5/1/0', 1, 5, 3); chain(X, rt, 'd', [S1, S2, S3]);
        gem('ds0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, 8, 'dcr'); ent('heart', 'ds0c', [0, 2, 1.4], {});
        return { entry: { b: 'g16ds0a', l: [-0.9, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ds0c9', [0.6, 1.6, 0], 'dL', 'dc') };
      }

      // ================== e：ゆげの ききゅう ==================
      function placeE() {
        const X = at([200, 0, 0]), rt = []; let x = 0, y = 0; down(X(78, 14, 0), [108, 40, 24]); isl('es0a', X(-3.4, -1, 0), 3.2);
        const fly = (k, len, H, v, gt, dr, dy, nx) => { const o = r3(X(x, y, 0)); isl('es0p' + k, X(x, y - 1, 0), 1.5, { surf: 'snow' }); ent('bln', null, X(x, y + 1, 0), { id: 'bl' + k, o, len, H, v, gt, dr, ey: dy, fl: 'e' + k }); rt.push({ gondola: K.pre + 'bl' + k, fl: 'e' + k, max: 9000 }); gt.forEach((g, n) => { if (n % 2 === 0) coinP([add(o, [g.x + 2, g.y + 0.2, 0])]); }); x += len + 3.6; y += dy; isl('es0' + nx, X(x, y - 1, 0), 3.2); pt('ei' + nx, 'es0' + nx, [0, 1.5, 0]); rt.push({ to: 'ei' + nx, tol: 2 }); if (nx !== 'd') cp('es0' + nx, [0.4, 1.5, -1.6], 'ec' + nx); x += 5.2; };
        fly('a', 38, 9, 5, [{ x: 9, y: 4, h: 2.3 }, { x: 17, y: 2.4, h: 2.2 }, { x: 25, y: 6, h: 2.2 }, { x: 33, y: 3.4, h: 2.1 }], [], 2, 'b');
        fly('b', 46, 10, 5.4, [{ x: 9, y: 4, h: 2.2, a: 1.6, T: 5 }, { x: 18, y: 6.6, h: 2.1 }, { x: 27, y: 3.4, h: 2.1, a: 1.8, T: 4.6 }, { x: 35, y: 6.4, h: 2 }, { x: 42, y: 3, h: 2.1, a: 1.4, T: 4 }], [], 2, 'c');
        fly('c', 54, 11, 5.8, [{ x: 10, y: 6.4, h: 2.1 }, { x: 18, y: 3.4, h: 2.1 }, { x: 28, y: 6, h: 2.1, a: 1.6, T: 4.4 }, { x: 37, y: 8, h: 2.1 }, { x: 45, y: 3.6, h: 2.1, a: 1.4, T: 4 }, { x: 51, y: 5, h: 2.1 }], [{ a: 4, b: 9, g: 9 }, { a: 21, b: 26, g: -4.5 }, { a: 38.5, b: 43, g: -5 }], 1, 'd');
        gem('es0x', X, 50, 2, -9, 'ecr'); ent('heart', 'es0c', [0, 2, 2], {});
        return { entry: { b: 'g16es0a', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('es0d', [1.4, 1.6, 0], 'eL', 'ec') };
      }

      // ================== f：まきわり ==================
      function placeF() {
        const X = at([440, 0, 0]), rt = [], P = 'fs0a', F = s => ({ c: s.split(' ').map(q => { const [a, d] = q.split('/').map(Number); return a / d; }) }); down(X(0, 8, 0), [30, 24, 26]); slab(P, X, 0, 0, 0, 9.4, 6.6);
        ent('wdc', null, X(0, 1, 0), { id: 'wd', o: r3(X(0, 0, 0)), lg: 12, rd: [F('1/2'), F('1/3 2/3'), F('1/4'), F('1/4 1/2 3/4'), F('2/5'), F('1/5 3/5'), F('1/6 1/2')], fl: 'fa' }); rt.push({ firewood: K.pre + 'wd', fl: 'fa', max: 7200 });
        gem('fs0x', X, 0, 0, 12.6, 'fcr'); ent('heart', P, [8.4, 1.8, 5.4], {}); return { entry: { b: 'g16' + P, l: [-7.4, 1.3, 3.4] }, fw: [1, 0, 0], rt, last: (ent('shard', P, [0, 2.2, -4.6], { id: 's', req: 'fa' }), K.pre + 's') };
      }

      // ================== g：竹の といの あみだ ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = []; down(X(46, 8, 0), [68, 24, 26]); const site = (n, L, k, b0, g) => { const hx = (L + 1) * 1.25 + 3.4, hz = n * 1.35 + 1.4; return { hx, hz, f: (c, x) => { slab('gs0' + c, X, x, 0, 0, hx, hz); ent('amd', null, X(x, 1, 0), { id: 'am' + c, o: r3(X(x, 0, 0)), nl: n, L, nk: k, b0, g, fl: 'g' + c }); rt.push({ chutes: K.pre + 'am' + c, fl: 'g' + c, max: 7200 }); } }; };
        const S1 = site(3, 4, 2, [[0, 1]], [1, 0, 2]), S2 = site(4, 5, 2, [[4, 0], [1, 2], [0, 1]], [1, 0, 2, 3]), S3 = site(4, 6, 3, [[3, 0], [5, 0], [1, 0]], [3, 2, 1, 0]), S4 = site(5, 6, 3, [[5, 3], [1, 2], [0, 0], [4, 3], [3, 0]], [3, 1, 0, 2, 4]); chain(X, rt, 'g', [S1, S2, S3, S4]);
        gem('gs0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, S2.hz + 6, 'gcr'); ent('heart', 'gs0c', [S3.hx - 1.2, 1.8, S3.hz - 1.2], {}); return { entry: { b: 'g16gs0a', l: [-S1.hx + 1.1, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('gs0d', [S4.hx - 1.2, 1.4, 0], 'gL', 'gd') };
      }

      // ================== h：おさるの たっきゅう ==================
      function placeH() {
        const X = at([230, 0, 0]), rt = [], P = 'hs0a'; down(X(0, 8, 0), [30, 24, 26]); slab(P, X, 0, 0, 0, 10, 7.4);
        ent('png', null, X(0, 1, 0), { id: 'pn', o: r3(X(0, 0, 0)), sq: [0, 2.2, -2.4, 1, -3, 3.2, -1, 2.6, -2.8, 0.6, -3.4, 1.8], rd: [{ T: 1.7, vo: 1.9, w: 3 }, { T: 1.5, vo: 3.1, w: 4 }, { T: 1.35, vo: 4.1, w: 4 }], fl: 'ha' }); rt.push({ rally: K.pre + 'pn', fl: 'ha', max: 9000 });
        gem('hs0x', X, 0, 0, 13.6, 'hcr'); ent('heart', P, [-9, 1.8, 6.4], {}); return { entry: { b: 'g16' + P, l: [-6, 1.3, 2] }, fw: [1, 0, 0], rt, end: launch(P, [-9, 1.4, -5.8], 'hL', 'ha') };
      }

      // ================== z：大湯（ひやしてから こおらせる） ==================
      function placeZ() {
        const X = at([460, 0, 0]), rt = [], P = 'zs0p', I = 'zs0i'; down(X(0, 12, 0), [27, 22, 27]); body(P, 'y', X(0, 0, 0), { r: 20, hh: 1.6, rr: 0.5, surf: 'onsen', gr: 16 }); body(I, 'y', X(0, 0.6, 0), { r: 6.4, hh: 1.6, rr: 0.5, surf: 'stone', g: 0, gr: 4 });
        for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; rock('zs0r' + i, X, r3([cosD(a) * 19.4, 0, 0])[0], 1.6, r3([sinD(a) * 19.4, 0, 0])[0], 2.1 + (i % 3) * 0.35, i); } for (let i = 0; i < 4; i++) { const a = (i / 4 + 0.125) * 2 * PI; ent('power', I, r3([cosD(a) * 2.8, 2.8, sinD(a) * 2.8]), { id: 'f' + i, type: 'frost', re: 2 }); }
        ent('csp', null, X(0, 2.6, 0), { id: 'sp', o: r3(X(0, 2.2, 0)), pbd: 'g16' + P, ir: 6.2, cd: 22, sp: [[5.4, 0], [0, 5.4], [-5.4, 0], [0, -5.4]] }); ent('boss', P, [0, 1.6, 12], { id: 'boss', bk: 'cat', flat: 0, rr: 12.4, rim: 16, tl: 1, tn: 1.7, hp: 5, spd: 0.7, stun: 6.5, look: 'catlord', cool: 1, cam: 1, ctr: 1 }); ent('heart', I, [0, 2.6, 3.4], {}); ent('heart', I, [0, 2.6, -3.4], {});
        rt.push({ boss: 1, max: 24000 }); ent('shard', I, [0, 2.8, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g16' + I, l: [0, 2.1, 2] }, rt, last: K.pre + 's' };
      }

      // ================== j：こいの たきのぼり ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], dx = 0.8, dy = 0.6; let x = 0, y = 0, n = 0; down(X(120, 90, 0), [150, 116, 26]); isl('js0i0', X(-2.4, -1, 0), 3.6);
        const fall = (k, len, v, ev, orbs, nx) => { const o = r3(X(x + 2.6, y, 0)); isl('js0p' + k, X(x + 2.6, y - 1, 0), 1.8, { surf: 'snow' }); ent('koi', null, add(o, [0, 1, 0]), { id: 'ko' + k, o, len, W: 4.4, v, dx, dy, ev, ob: orbs.map((_, i) => K.pre + 'o' + (n + i + 1)), fl: 'j' + k }); orbs.forEach(q => { const h = q[2] == null ? 0.75 : q[2]; ent('orb', null, add(o, [q[0] * dx - h * dy, q[0] * dy + h * dx, q[1]]), { id: 'o' + (++n), rad: 1.7 }); }); rt.push({ carp: K.pre + 'ko' + k, fl: 'j' + k, orbs, max: 9000 }); for (let i = 0; i * 15 + 5 < len; i++) for (const d of [-1, 1]) { const s = i * 15 + 5 + (d > 0 ? 6 : 0), r = 2.2 + ((i * 2 + (d > 0 ? 1 : 0)) % 3) * 0.5; rock('js0r' + k + i + (d < 0 ? 'm' : 'n'), (a, c, z) => add(o, [a, c, z]), s * dx + 1.6, s * dy - 2.4, d * (5 + r), r, i + (d > 0 ? 1 : 0), { g: 1, gr: 12 }); } x += 2.6 + len * dx + 3.4; y += len * dy; isl('js0' + nx, X(x, y - 1, 0), 3.6); pt('j' + nx, 'js0' + nx, [0, 1.5, 0]); rt.push({ to: 'j' + nx, tol: 2.4 }); cp('js0' + nx, [0.4, 1.5, -1.9], 'jc' + nx); x += 3.4; };
        fall('a', 74, 7.4, [{ s: 12, k: 'rock', z: 0, w: 1.4 }, { s: 20, k: 'log', z: 0, w: 9 }, { s: 28, k: 'rock', z: -2.6, w: 1.6 }, { s: 28, k: 'rock', z: 2.6, w: 1.2 }, { s: 38, k: 'log', z: 0, w: 9 }, { s: 45, k: 'jet', z: 2.4, w: 1.2 }, { s: 45.6, k: 'rock', z: -1.8, w: 2 }, { s: 58, k: 'rock', z: 0, w: 1.5, a: 2.6, T: 4 }, { s: 66, k: 'log', z: 0, w: 9 }], [[12, -3], [20, 0, 2.2], [38, 2, 2.2], [49, 2.4, 3.6], [70, 0]], 'i1');
        fall('b', 86, 8, [{ s: 12, k: 'log', z: 0, w: 9 }, { s: 20, k: 'rock', z: -2.2, w: 2, a: 1.6, T: 3.6 }, { s: 29, k: 'log', z: 0, w: 9 }, { s: 33, k: 'rock', z: 2.4, w: 2 }, { s: 42, k: 'jet', z: -2.6, w: 1.3 }, { s: 43, k: 'rock', z: 1.6, w: 2.4 }, { s: 54, k: 'log', z: 0, w: 9 }, { s: 60, k: 'log', z: 0, w: 9 }, { s: 70, k: 'rock', z: 0, w: 1.8, a: 2.8, T: 3.4 }, { s: 78, k: 'jet', z: 0, w: 1.2 }], [[12, -2, 2.2], [24, 3], [33, -3], [46, -2.6, 3.6], [57, 0], [82, 0, 3.6]], 'i2');
        fall('c', 100, 8.4, [{ s: 12, k: 'rock', z: -2.4, w: 2 }, { s: 12, k: 'rock', z: 2.8, w: 1.4 }, { s: 21, k: 'log', z: 0, w: 9 }, { s: 28, k: 'log', z: 0, w: 9 }, { s: 37, k: 'rock', z: 0, w: 2, a: 2.6, T: 3.6 }, { s: 46, k: 'jet', z: 3, w: 1.2 }, { s: 46.6, k: 'rock', z: -1.4, w: 2.6 }, { s: 58, k: 'jet', z: -3, w: 1.2 }, { s: 58.6, k: 'rock', z: 1.4, w: 2.6 }, { s: 69, k: 'log', z: 0, w: 9 }, { s: 77, k: 'rock', z: 0, w: 1.8, a: 2.8, T: 3 }, { s: 86, k: 'log', z: 0, w: 9 }, { s: 93, k: 'jet', z: 0, w: 1.4 }], [[12, 0.6], [24.5, 0], [50, 3, 3.6], [62, -3, 3.6], [70.4, 0, 1.7], [97, 0, 3.6]], 'i3');
        ent('shard', 'js0i3', [0, 2, 0], { id: 's', req: 'orbs' }); ent('crystal', 'js0i1', [1.6, 2, 2.2], { id: 'jcr' }); return { entry: { b: 'g16js0i0', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== k：のれんの きまり ==================
      function placeK() {
        const X = at([0, 0, 0]), rt = [], P = 'ks0p', c = 8, S = s => s.split(' ').map(q => q.split('.').map(Number)), rd = [['0.1 1.1 0.1 1.1 0.1', '1.1 0.1 2.1', 0], ['0.1 0.1 2.1 0.1 0.1 2.1 0.1', '2.1 1.1 0.1', 2], ['1.1 1.2 1.3 1.1 1.2 1.3 1.1', '1.3 1.2 1.1', 1], ['0.1 1.2 2.1 0.2 1.1 2.2 0.1', '1.1 2.2 1.2', 2], ['2.1 2.3 2.5', '2.6 2.7 2.4', 1], ['0.1 1.1 0.2 1.1 0.3 1.1', '0.3 1.4 0.4', 2]].map(q => ({ s: S(q[0]), o: S(q[1]), a: q[2] })), L = (rd.length + 1) * c; down(X(L / 2, 8, 0), [L / 2 + 14, 26, 26]); slab(P, X, L / 2 - 1, 0, 0, L / 2 + 1.6, 5.4);
        rd.forEach((_, n) => { const x = (n + 1) * c + 0.5; [-5, -1.65, 1.65, 5].forEach((z, j) => body('ks0w' + n + j, 'b', X(x, 1.8, z), { h: [0.35, 1.9, 0.3], rr: 0.1, surf: 'bark', g: 0, gr: 3, cv: 1 })); body('ks0t' + n, 'b', X(x, 4.6, 0), { h: [0.4, 1.1, 5.3], rr: 0.15, surf: 'bark', g: 0, gr: 3, cv: 1 }); }); ent('nrn', null, X(L / 2, 1, 0), { id: 'nr', o: r3(X(0, 0, 0)), c, rd, fl: 'kk' }); rt.push({ curtain: K.pre + 'nr', fl: 'kk', max: 7200 });
        const e = L / 2 - 1; ent('lumi', P, [e - 1.6, 2, 0], { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 }); gem('ks0x', X, 24, 0, 11.6, 'kcr'); ent('heart', P, [-4, 1.8, 4], {}); return { entry: { b: 'g16' + P, l: [-e - 1, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [e + 0.6, 1.4, -3.6], 'kL', 'kk') };
      }

      // ================== l：竹の 高さくらべ ==================
      function placeL() {
        const X = at([200, 0, 0]), rt = [], P = 'ls0p'; down(X(0, 8, 0), [30, 26, 30]); slab(P, X, 0, 0, 0, 8.4, 8);
        ent('bmb', null, X(0, 1, 0), { id: 'bm', o: r3(X(1, 0, 0)), c: 2.6, fl: 'll', rd: [{ n: 3, g: [0, 0, 0, 0, 0, 0, 0, 1, 2], l: [3, 0, 0], r: [0, 0, 0], t: [0, 0, 1], b: [0, 2, 2] }, { n: 3, g: [0, 0, 0, 0, 0, 0, 0, 0, 2], l: [0, 3, 1], r: [0, 0, 0], t: [0, 0, 0], b: [1, 3, 0] }, { n: 4, g: [3, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0], l: [2, 0, 0, 0], r: [0, 0, 0, 2], t: [2, 3, 0, 0], b: [2, 2, 0, 0] }] }); rt.push({ bamboo: K.pre + 'bm', fl: 'll', max: 7200 });
        ent('lumi', P, [-6.4, 2, 0], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); gem('ls0x', X, 0, 0, 14, 'lcr'); ent('heart', P, [7.4, 1.8, 7], {}); return { entry: { b: 'g16' + P, l: [-7, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [-7.2, 1.4, 6.6], 'lL', 'll') };
      }

      // ================== m：こいの 池 ==================
      function placeM() {
        const X = at([340, 0, 0]), rt = [], P = 'ms0p', U = (p, w, mn) => ({ p: p.split(' ').map(q => q.split('.').map(Number)), w: w || 0, mn: mn || 0 }); down(X(0, 8, 0), [32, 26, 30]); isl(P, X(0, -1, 0), 11);
        ent('kct', null, X(0, 1, 0), { id: 'kc', o: r3(X(0, 0, 0)), pp: [[4.2, -5.4], [6.6, 0.6], [2.4, 6]], rd: [U('4.0 6.0 5.0'), U('7.0 6.0 8.0'), U('3.6 5.2 4.5', 1), U('8.4 6.6 5.5', 2), U('6.4 4.5 5.6', 0, 1)], fl: 'mm' }); rt.push({ ponds: K.pre + 'kc', fl: 'mm', max: 7200 });
        ent('lumi', P, [-6, 2, 0], { id: 'l2', n2: 2, req: 'mm' }); gem('ms0x', X, 0, 0, 16, 'mcr'); ent('heart', P, [-3, 2, -9], {}); return { entry: { b: 'g16' + P, l: [-8.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      // 道の わきの てき（この 銀河だけの すがた。通りみちには いない）
      [['as0bw', [-8.8, 1.6, -4.8], 'okebo', { w: 0.4, hop: { T: 2.4, h: 1 } }], ['as0cw', [-12.8, 1.6, 5.6], 'okebo', { w: -0.4, hop: { T: 2.4, h: 1 } }], ['gs0c', [10, 1.5, -5.1], 'yugekko', { w: 0.5, arm: 'cold' }], ['gs0d', [-8.4, 1.5, -6.5], 'okebo', { w: 0.4, hop: { T: 2.4, h: 1 } }], ['hs0a', [7, 1.5, 5.3], 'yugekko', { w: 0.5, arm: 'cold' }], ['ks0p', [19.1, 1.5, -3.7], 'okebo', { w: 0.4, hop: { T: 2.4, h: 1 } }]].forEach(([p, q, look, o]) => foe(p, q, look, Object.assign({ c: [q[0] - 1.1, q[1], q[2]] }, o)));
      [['gs0c', [5, 1.9, -5.1]], ['hs0a', [2.4, 1.9, 5.3]]].forEach(([p, l], i) => ent('power', p, l, { id: 'yf' + i, type: 'frost', re: 3 })); // ゆげっこは、こおりの ランプで ひやして たおす
      [['fs0a', [7.3, 1.5, -4.9]], ['gs0b', [8.8, 1.5, -5.1]], ['ls0p', [-6.7, 1.5, -6.3]]].forEach(([p, q], i) => ent('spike', p, q, { look: 'geyser', pulse: { T: 3.2, d: 0.45, o: i * 0.27 } }));
      const trip = K.trip;
      trip('g16m1', [placeA, placeB, placeC], { mech: ['frostwalk', 'eggtime', 'scrub'], goal: 'cross', name: T('こおりの あしあと', 'Frozen Footsteps'), desc: T('こおりの ランプで 湯の 上を 歩き、たまごを いっせいに ゆであげ、石がめの こうらを ぴかぴかに しよう', 'Walk on hot water with the frost lamp, boil the eggs so they are all ready at once, and scrub the stone turtles until they shine.') },
        { id: 'g16x1', after: 1, pl: 'g16bs0a', pos: [[8.6, 1.5, -5], [-8.4, 1.5, 4.6]], o: [190, 20, -60], trig: 'button', dz: -30, sec: { k: 'pool', len: 44, n: 7, carp: 4 }, name: T('ユズの かくし湯', 'Yuzu\'s Hidden Spring'), desc: T('おきゃくさんには ないしょの、いちばん ながい 湯', 'The longest bath of all, which guests are never told about.'), hint: T('たまごを ゆでる 島の すみに、おせる いたが ある', 'There is a plate to press in a corner of the egg-boiling island') });
      trip('g16m2', [placeD, placeE, placeF], { mech: ['bathtour', 'steamballoon', 'woodcut'], goal: 'cross', name: T('石どうろうに ひを', 'Light the Stone Lanterns'), desc: T('からだの あたたかさを かげんして 湯を めぐり、ゆげの ききゅうで のぼり、まきを わって 石どうろうに ひを ともそう', 'Mind your warmth as you tour the baths, ride the steam balloon up the hill, and split firewood to light the great stone lantern.') });
      trip('g16m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g16m3s', mech: ['bamboochute', 'pingpong', 'coolfreeze'], goal: 'boss', name: T('ボス ねぼけナマズ ザブン', 'Boss: Old Splasher'), desc: T('竹の といを つなぎ、おさるに たっきゅうで 勝とう。ザブンが おちて くる 所は、さきに 水ぐちで ひやしてから こおらせる！', 'Join up the bamboo chutes and beat the monkey at table tennis. Then cool the water with a spout before you freeze the spot where Old Splasher will land!'), par: 270 });
      trip('g16m4', [placeJ], { kind: 'comet', mech: ['koiclimb'], goal: 'comet', name: T('ゆけむりの すいせい', 'Steam Comet'), desc: T('こいの せなかに のって、しゅわしゅわの たきを のぼり、空の かけらを あつめよう', 'Ride a carp up the fizzy waterfall and gather the orbs along the way.'), par: 100 });
      trip('g16hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['norenrule', 'bamboocount', 'koicount'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('のれんの きまりを 見つけ、竹の 高さを そろえ、こいの いちばん 多い 池を あてよう', 'Work out the pattern of the curtains, plant bamboo of the right heights, and spot the pond with the most carp.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesBathhouse = api;
})(typeof window !== 'undefined' ? window : globalThis);
