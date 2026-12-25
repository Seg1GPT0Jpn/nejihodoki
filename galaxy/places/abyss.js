// ぐるぐる星わたり：g12 ふかい うみの みぞの 場所。window.GalaxyPlacesAbyss
// ---------------------------------------------------------------------------------
// テーマは「深い 海 ＝ 重さ・暗さ・うた」。設計は docs/galaxy-stage-plan.md。
//   m1 うずまく みぞ：a おもり真珠の 縦穴 / b かいがらの きがえ / c いそぎんちゃくの ゆか
//   m2 ふかい あわの みち：d ランタン魚の 見はり / e ひきあげクレーン / g 食べっこの いけ
//   m3 ボス リヴァイアサン：f 潮ふき穴 / h こんぶの もつれ / z うたの 海
//   m4 すいせい：w うずから うずへ
//   hunt：k たこの 真珠とり / l うそつきの 貝 / q かにとび
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g12', T('ふかい うみの みぞ', 'Deep Trench'), 'ocean', { n1: [0.02, 0.12, 0.35], n2: [0.15, 0.6, 0.8], band: [0.6, 0.6, 0.3], sun: [0.2, 0.8, -0.5], sunc: [0.7, 0.95, 1], stars: 0.8, dark: 1, lens: [-0.7, 0.3, 0.65, 0.2] });
      b.d.deco = [{ dir: [-0.4, 0.3, -0.85], r: 62, col: [0.3, 0.75, 0.95], ring: 0 }, { dir: [0.8, 0.4, -0.4], r: 22, col: [0.6, 1, 0.9], ring: 1 }, { dir: [0.0, -0.5, 0.85], r: 30, col: [0.4, 0.5, 1] }];
      const K = WORLDS.kit({ b, g: 'g12', dir, rev: 3, surf: 'moss' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.6, z), Object.assign({ h: [hx, 0.6, hz], rr: 0.3, surf: 'stone' }, o || {}));
      // 海の そこの ふきだし。正しい 道と しかけの まわりには おかない
      const thorns = (l, y) => l.forEach((q, i) => ent('spike', q[0], [q[1], y || 1.05, q[2]], { look: 'trenchvent', pulse: { T: 3.2, d: 0.4, o: (i * 0.37) % 1 } }));
      // 四角い ゆかを 左から ならべる：しかけが とけると つぎへの 小島が うかんで くる
      const row = (X, rt, L, base) => { let x = 0, n = 0, last = null; const o = { left: 0, add(hx, hz, fill, w) { const k = 'abcde'[n], e = L + 's0' + k, y = w && w.y || 0; if (last) { [2.5, 7.1].forEach((d, i) => { const id = L + 's0' + 'uvwx'[n - 1] + i; isl(id, X(last.x + d, (last.y || 0) - 1 + (y - (last.y || 0)) * (i ? 0.7 : 0.35), 0), 1.75, { gw: gw(last.fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(L + 'uvwx'[n - 1] + i, id, [0, 1.5, 0]); }); rt.push({ flag: last.fl, v: 1 }); hop(rt, L + 'uvwx'[n - 1] + 0, 6.6, 0.9); hop(rt, L + 'uvwx'[n - 1] + 1, 4.9, 0.9); x = last.x + 9.7; coinP([X(last.x + 2.5, (last.y || 0) + 1.9, 0), X(last.x + 7.1, y + 1.9, 0)]); } slab(e, X, x + hx, y, 0, hx, hz); if (last) { pt(L + 'i' + k, e, [-hx + 1.7, 1.1, 0]); hop(rt, L + 'i' + k, 5, 1.4); cp(e, [-hx + 1.7, 1.1, 2.4], L + 'cp' + n); } const fl = L + k; fill({ e, k, fl, x0: x, cx: x + hx, y }); n++; last = { x: x + 2 * hx, fl, y }; return last.x; } }; void base; return o; };

      // ================== a：おもり真珠の 縦穴（もった 重さで 浮かぶ 深さが かわる） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], R = 4.6, H = 3.4; down(X(46, -34, 0), [74, 66, 26]);
        const shaft = (n, cx, top, lv, cap, ds, pr) => { const o = X(cx, top, 0), e = 'as0' + n, al = [], N = ds.length; ds.concat(lv).forEach((d, i) => { const a = i === 0 ? PI : i === N ? 0 : [0.62, -0.62, 0.36, -0.36][i - 1] * PI, id = i === 0 && n !== 'a' ? 'as0' + 'abcd'['abcd'.indexOf(n) - 1] + 'x' : e + (i === N ? 'x' : i), p = [cx + cosD(a) * (R + 2.1), top - d * H, sinD(a) * (R + 2.1)]; if (i > 0 || n === 'a') isl(id, X(p[0], p[1] - 1.5, p[2]), i === N ? 3 : 2.5, { surf: 'stone' }); al.push({ d, p: r3(X(p[0], p[1], p[2])) }); });
          ent('bls', null, X(cx, top - lv * H / 2, 0), { id: 'bl' + n, o: r3(o), R, H, lv, cap, al, pr: pr.map(q => ({ w: q[0], a: q[1] })), ex: N, fl: 'a' + n }); rt.push({ sink: K.pre + 'bl' + n, fl: 'a' + n, max: 7200 }); if (n !== 'd') cp(e + 'x', [-0.4, 1.5, 1.7], 'acp' + n); return [cx + 2 * (R + 2.1), top - lv * H]; };
        const [x2, y2] = shaft('a', 6.7, 0, 3, 2, [0, 1], [[1, 0], [2, 1]]), [x3, y3] = shaft('b', x2, y2, 5, 2, [0, 1, 2, 3], [[2, 1], [3, 2], [1, 0]]), [x4, y4] = shaft('c', x3, y3, 6, 2, [0, 1, 2, 3, 4], [[2, 0], [4, 1], [1, 2], [2, 4]]); shaft('d', x4, y4, 8, 3, [0, 1, 3, 4, 6], [[2, 1], [4, 2], [1, 3], [3, 0], [3, 4]]);
        coinP([X(6.7, -1.5, 0), X(6.7, -4.5, 0), X(6.7, -7.5, 0), X(x2, y2 - 4, 0), X(x2, y2 - 8, 0), X(x2, y2 - 12, 0), X(x3, y3 - 5, 0), X(x3, y3 - 10, 0), X(x3, y3 - 15, 0), X(x4, y4 - 7, 0), X(x4, y4 - 14, 0), X(x4, y4 - 21, 0)]); ent('crystal', null, X(x2, y2 - 14.6, 2.6), { id: 'acr' }); ent('heart', 'as0bx', [-1, 1.6, -1.8], {}); foe('as0ax', [0.2, 1.6, -1.7], 'lanternfish', { w: 0, alt: 1.3, hop: { T: 3.4, h: 0.7 } });
        return { entry: { b: 'g12as0a0', l: [-0.6, 1.6, 0] }, fw: [1, 0, 0], rt, end: launch('as0dx', [1.8, 1.6, 0], 'aL', 'ad') };
      }

      // ================== b：かいがらの きがえ（1つだけ 着られる。ぬいだ 所に のこる） ==================
      function placeB() {
        const X = at([240, 0, 0]), rt = [], G = 11.5; down(X(72, 6, 11), [100, 24, 40]);
        const maze = (n, x0, z0, cells, ed, s0, gl, last) => { const e = 'bs0' + n, P = k => cells[k] && [x0 + cells[k][0] * G, 0, z0 + cells[k][1] * G]; cells.forEach((c, k) => { if (!c) return; const p = P(k); isl(e + k, X(p[0], -1, p[2]), 3.1, { surf: 'stone' }); }); ed.forEach(([a, b, t], i) => { const p = P(a), q = P(b), dx = q[0] - p[0], m = [(p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2], al = Math.abs(dx) > 1; slab(e + 'r' + i, X, m[0], -0.05, m[2], al ? G / 2 - 1.6 : 1.7, al ? 1.7 : G / 2 - 1.6, { surf: 'moss' }); if (t === 2) body(e + 'w' + i, 'b', X(m[0], 2.5, m[2]), { h: al ? [0.5, 2.5, 2.4] : [2.4, 2.5, 0.5], rr: 0.25, surf: 'stone', g: 0, cv: 1 }); });
          ent('shf', null, X(P(gl)[0], 1, P(gl)[2]), { id: 'sh' + n, nd: cells.map((c, k) => (c ? r3(X(P(k)[0], 0.5, P(k)[2])) : null)), ed, s0, gl, fl: 'b' + n }); rt.push({ outfit: K.pre + 'sh' + n, fl: 'b' + n, max: 7200 }); void last; return P(gl); };
        const g1 = maze('a', 0, 0, [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 1, 1], [1, 2, 2], [2, 3, 3]], [1, 2, 3, 0], 3);
        // つぎへの 橋
        const link = (n, g, x) => { slab('bs0' + n, X, (g[0] + x) / 2, -0.05, g[2], (x - g[0]) / 2 - 1.6, 1.7, { surf: 'moss' }); return x; };
        const x2 = link('v', g1, g1[0] + 8.6); pt('bv', 'bs0b0', [-1.2, 1.5, 1.6]); rt.push({ to: 'bv', tol: 1.3 }); cp('bs0b0', [-1.2, 1.5, 1.8], 'bcp');
        const g2 = maze('b', x2, 0, [[0, 0], [1, 0], null, [0, 1], [1, 1], [2, 1]], [[0, 1, 2], [0, 3, 3], [1, 4, 1], [3, 4, 0], [4, 5, 3]], [2, 1, 0, 3, 0, 0], 5);
        const x3 = link('w', g2, g2[0] + 8.6); pt('bw', 'bs0c0', [-1.2, 1.5, 1.6]); rt.push({ to: 'bw', tol: 1.3 }); cp('bs0c0', [-1.2, 1.5, 1.8], 'bcq');
        const g3 = maze('c', x3, g2[2], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]], [[0, 1, 3], [0, 3, 2], [1, 2, 1], [1, 4, 1], [2, 5, 0], [3, 4, 0], [3, 6, 0], [4, 5, 3], [4, 7, 1], [5, 8, 2], [6, 7, 1], [7, 8, 0]], [2, 0, 1, 3, 0, 0, 0, 0, 0], 8);
        const x4 = link('x', g3, g3[0] + 8.6); pt('bx', 'bs0d0', [-1.2, 1.5, 1.6]); rt.push({ to: 'bx', tol: 1.3 }); cp('bs0d0', [-1.2, 1.5, 1.8], 'bcs');
        maze('d', x4, g3[2], [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]].map(q => [q[0], -q[1]]), [[0, 1, 2], [0, 3, 0], [1, 2, 3], [1, 4, 0], [2, 5, 0], [3, 6, 1], [4, 5, 1], [4, 7, 0], [5, 8, 2], [6, 7, 3], [7, 8, 1]], [2, 0, 0, 0, 0, 1, 0, 3, 0], 8);
        ent('crystal', 'bs0c6', [0, 2, 0], { id: 'bcr' }); ent('heart', 'bs0c5', [0.6, 1.5, -1.8], {}); coinP([X(G * 0.5, 1.5, 0), X(G * 1.5, 6.4, 0), X(G * 2.5, 1.5, 0)]); foe('bs0b3', [0, 1.6, 1.9], 'eel', { w: 0.3, c: [0.4, 1.6, 1.8] });
        return { entry: { b: 'g12bs0a0', l: [-1.8, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0d8', [1.6, 1.6, -1.2], 'bL', 'bd') };
      }

      // ================== c：いそぎんちゃくの ゆか（じぶんと となりが いっしょに かわる） ==================
      function placeC() {
        const X = at([500, 0, 0]), rt = [], c = 3; down(X(44, 8, 0), [66, 26, 24]); const R = row(X, rt, 'c');
        const bed = map => R.add(map[0].length * c / 2 + 2.2, map.length * c / 2 + 1, q => { const W = map[0].length, H = map.length, o = X(q.cx - (W - 1) * c / 2, 0, -(H - 1) * c / 2); ent('ane', null, o, { id: 'an' + q.k, o: r3(o), c, map, fl: q.fl }); rt.push({ bloom: K.pre + 'an' + q.k, fl: q.fl, max: 7200 }); });
        bed([' o ', 'ooo', ' o ']); bed(['ooo', 'ooo', 'oO ']); const xe = bed([' oOo', 'ooOo', 'Ooo ']); bed(['ooOo', 'OO O', ' OOO', 'o OO']);
        ent('shard', 'cs0d', [6.6, 2.2, 0], { id: 's', req: 'cd' }); isl('cs0x', X(xe - 18, -1, 13.4), 1.9); ent('crystal', 'cs0x', [0, 2, 0], { id: 'ccr' }); ent('heart', 'cs0b', [5.6, 1.6, 4.2], {}); thorns([['cs0a', 5.6, -4.4], ['cs0b', -5.7, -4.3], ['cs0c', 7, -4.2], ['cs0d', -7, 5.6]]); foe('cs0c', [-6.6, 1.2, -4], 'eel', { w: 0.4, c: [-6.4, 1.2, -3.6] });
        return { entry: { b: 'g12cs0a', l: [-5.4, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：ランタン魚の 見はり（あかりに 入らない） ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], hz = 6.4; down(X(56, 8, 0), [78, 26, 24]); const R = row(X, rt, 'd');
        const hall = (hx, w, rk, kp, sf, way, o) => R.add(hx, (o && o.hz) || hz, q => { const P = (x, z, y) => r3(X(q.x0 + x, y || 0, z)); rk.forEach((r, i) => body(q.e + 'r' + i, 'y', X(q.x0 + r[0], 0.7, r[1]), { r: r[2], hh: 0.95, rr: 0.25, surf: 'stone', g: 0, cv: 1 })); ent('gaz', null, X(q.cx, 1, 0), { id: 'gz' + q.k, o: P(hx, 0), L: (o && o.L) || 8, A: (o && o.A) || 0.42, w: w.map(v => ({ p: P(v.p[0], v.p[1], 1.7), q: v.q ? P(v.q[0], v.q[1], 1.7) : null, a: v.a, am: v.am, T: v.T, o: v.o || 0 })), rk: rk.map(r => [r3([X(q.x0 + r[0], 0, 0)[0]])[0], r[1], r[2]]), kp: kp.map(r => [r3([X(q.x0 + r[0], 0, 0)[0]])[0], r[1], r[2]]), sf: [[1.7, 0]].concat(sf).map(v => P(v[0], v[1], 0.5)), gl: P(2 * hx - 1.8, 0, 0.5), fl: q.fl }); rt.push({ sneak: K.pre + 'gz' + q.k, way: way.map(v => [r3([X(q.x0 + v[0], 0, 0)[0]])[0], v[1], v[2] || 0]), fl: q.fl, max: 7200 }); });
        // 1つめ：首を ふる 1ぴき。岩から 岩へ
        hall(13, [{ p: [13, -5.4], a: PI / 2, am: 1.15, T: 7 }], [[7, 0.6, 1.3], [13, 2.6, 1.3], [19, 0.6, 1.3]], [], [[13, 5]], [[6.2, 3], [13, 5], [19.8, 3], [24.2, 0]], { L: 12.5 });
        // 2つめ：いったり きたりの 2ひき。せなかを 見て わたる
        hall(15, [{ p: [9, -5.4], q: [9, 5.4], T: 7.6 }, { p: [21, 5.4], q: [21, -5.4], T: 6.6, o: 0.2 }], [[4.6, 0, 1.2], [15, -2.4, 1.3], [15, 2.4, 1.3], [26, 0, 1.2]], [], [[15, 0]], [[3, 0], [15, 0], [28.2, 0]]);
        // 3つめ：道の まんなかを とおる 1ぴきと、首を ふる 1ぴき。こんぶの 中で しゃがむ
        const xe = hall(17, [{ p: [7, 0], q: [27, 0], T: 13, o: 0.62 }, { p: [23.5, -4.2], a: PI / 2, am: 1.2, T: 9, o: 0.1 }], [[4.2, 0, 1.2], [13, -2.9, 1.2], [17, -2.9, 1.2], [29.8, 0, 1.2]], [[8, 2.6, 1.7], [21, 2.6, 1.7], [26, -2.6, 1.7]], [[15, -4]], [[8, 2.6, 1], [15, -4, 0], [21, 2.6, 1], [26, -2.6, 1], [32.2, 0]], { hz: 4.8, L: 10, A: 0.5 });
        isl('ds0x', X(xe - 17, -1, 13), 1.9); ent('crystal', 'ds0x', [0, 2, 0], { id: 'dcr' }); ent('heart', 'ds0b', [0, 1.6, -5], {}); thorns([['ds0a', -11.4, -5], ['ds0b', 13.4, 5], ['ds0c', -15.4, -4]]); coinP([X(13, 1.6, 0.4), X(35.7 + 9.7, 1.6, 0), X(35.7 + 2, 1.6, 0)]);
        return { entry: { b: 'g12ds0a', l: [-11.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ds0c', [15, 1.2, 3], 'dL', 'dc') };
      }

      // ================== e：ひきあげクレーン（つみ荷を つんで、かいだんに する） ==================
      function placeE() {
        const X = at([300, 0, 0]), rt = [], c = 3.2, bh = 1.5; down(X(34, 10, 0), [60, 30, 26]);
        const yard = (n, x0, W, D, ty, s0, tg, top) => { const e = 'es0' + n, hx = W * c / 2 + 1.6, z0 = -2.6 - (D - 1) * c, cx = x0 + (W - 1) * c / 2, dk = 3.4; slab(e, X, cx, 0, (z0 - c / 2 + 9.2) / 2, hx, (9.2 - z0 + c / 2) / 2); const o = X(x0, 0, z0), id = 'cr' + n, P = (x, z) => r3(X(cx + x, 0.5, dk + z)); ent('crn', null, X(cx, 1, 0), { id, o: r3(o), c, bh, W, D, ty, s0, tg, mx: Math.max(3, top), pd: [P(2.7, 0.4), P(0, 3.1), P(-2.7, 0.4), P(0, -2.3)], lv: P(0, 0.4), fl: 'e' + n }); ty.forEach((_, i) => body(e + 'c' + i, 'b', X(x0, 1, z0), { h: [1.42, bh / 2 - 0.02, 1.42], rr: 0.12, surf: 'wood', g: 0, cv: 1, mg: { k: 'crn', e: K.pre + id, n: i } })); const ex = x0 + W * c - c / 2 + 3.2; isl(e + 'g', X(ex, top * bh - 0.9, z0), 2.7, { gw: gw('e' + n, [0, 12, 0], 1.3) }); pt('e' + n + 'g', e + 'g', [0, 1.5, 0]); rt.push({ haul: K.pre + id, fl: 'e' + n }, { flag: 'e' + n, v: 1 }, { stack: K.pre + id, to: 'e' + n + 'g' }); return { x: ex, z: z0 }; };
        const g1 = yard('a', 0, 3, 1, [0, 0, 0], [[0, 1, 2], [], []], [[], [0], [0, 0]], 3), x2 = g1.x + 9.4; pt('eb', 'es0b', [-5.4, 1.1, -3.6]); { const k = rt.length, g2 = yard('b', x2, 3, 2, [0, 1, 0, 2, 1], [[], [3], [2], [4], [], [1, 0]], [[], [0], [1, 0], [], [], [2, 1]], 3), q = rt.splice(k); rt.push({ to: 'eb', tol: 1.6, j: 6.4, land: 1 }); rt.push(...q); cp('es0b', [-5, 1.1, 3], 'ecp');
          const x3 = g2.x + 9.4, k3 = rt.length; yard('c', x3, 4, 1, [0, 1, 2, 2, 0, 1], [[2, 3], [], [4, 1], [0, 5]], [[], [0], [1, 2], [2, 0, 1]], 4); pt('ec', 'es0c', [-7, 1.1, -5.7]); const q3 = rt.splice(k3); rt.push({ to: 'ec', tol: 1.6, j: 6.4, land: 1 }); rt.push(...q3); cp('es0c', [-6.4, 1.1, 3], 'ecq'); isl('es0x', X(x2 + 3, -1, 14.6), 1.9); ent('crystal', 'es0x', [0, 2, 0], { id: 'ecr' }); coinP([X(g1.x, 5.4, g1.z), X(g2.x, 5.4, g2.z)]); }
        ent('heart', 'es0b', [4.8, 1.6, 5], {}); foe('es0c', [6.4, 1.2, 6], 'lanternfish', { w: 0, alt: 1.3, hop: { T: 3.4, h: 0.7 } });
        return { entry: { b: 'g12es0a', l: [-5, 1.1, 2] }, fw: [1, 0, 0], rt, end: launch('es0cg', [1.2, 1.6, 0], 'eL', 'ec') };
      }

      // ================== g：食べっこの いけ（じぶんより 小さい 数から） ==================
      function placeG() {
        const X = at([600, 0, 0]), rt = []; down(X(40, 8, 0), [66, 26, 28]); const R = row(X, rt, 'g');
        const pond = (rr, n0, f) => R.add(rr, rr, q => { const o = X(q.cx, 0, 0); ent('fsh', null, X(q.cx, 1, 0), { id: 'fs' + q.k, o: r3(o), R: rr + 0.5, n0, rs: r3(X(q.x0 + 1.8, 0.5, -3.4)), f: f.map(v => Object.assign({ c: r3(X(q.cx + v[1], 1, v[2])), r: v[3], T: v[4], o: v[5] || 0 }, v[0] === 'x2' ? { x2: 1, n: 0 } : { n: v[0] }, v[6] ? { k: 1 } : {})), fl: q.fl }); rt.push({ feed: K.pre + 'fs' + q.k, fl: q.fl, max: 7200 }); });
        pond(9, 2, [[1, -2, 3.6, [2.4, 1.6], 7], [2, 2, -4, [2.6, 1.8], 8, 0.4], [4, 3, 4, [2.6, 1.8], 9, 0.2], [8, 5, 0, [1.4, 2.6], 11, 0, 1]]);
        pond(10.4, 2, [[1, -4, -4, [2.2, 1.8], 7], [2, -3, 4.6, [2.4, 1.8], 8, 0.4], [5, 1.4, -6, [2.6, 1.6], 9, 0.1], [6, 2.6, 5.6, [2.6, 1.8], 9, 0.6], ['x2', 0, 0, [1.2, 1.2], 6], [20, 6.6, 0, [1.4, 3], 12, 0, 1]]);
        const xe = pond(11.6, 3, [[1, -5, -4.6, [2.2, 1.8], 7], [8, -2, 6.6, [2.6, 1.6], 9, 0.4], [9, 0.6, -7, [2.6, 1.6], 9, 0.1], [9, 4.6, 6.6, [2.6, 1.8], 10, 0.6], [9, 6, -5.4, [2.4, 1.8], 10, 0.3], ['x2', -3.4, 1, [1.2, 1.2], 6], ['x2', 2, 0, [1.2, 1.2], 6, 0.5], [50, 8, 0.6, [1.4, 2.6], 13, 0, 1]]);
        ent('shard', 'gs0c', [9.4, 2.2, 0], { id: 's', req: 'gc' }); isl('gs0x', X(xe - 32, -1, 14), 1.9); ent('crystal', 'gs0x', [0, 2, 0], { id: 'gcr' }); ent('heart', 'gs0b', [0, 1.6, 9.4], {}); thorns([['gs0a', 7, 7], ['gs0b', -8.4, 5], ['gs0b', 2, -9.5], ['gs0c', -2, -10.7], ['gs0c', -9.2, -5.6], ['gs0c', 3.4, 10.4]]);
        return { entry: { b: 'g12gs0a', l: [-7.4, 1.1, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== f：潮ふき穴（ふたを すると、のこりが 高く ふきあがる） ==================
      function placeF() {
        const X = at([0, 0, 0]), rt = [], DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; down(X(66, 14, -4), [92, 40, 34]);
        const tower = (n, x0, z0, Tw, fs, h, o0) => { const e = 'fs0' + n, F = fs.map(f => [x0 + f[0], f[1], z0 + f[2]]); F.forEach((f, i) => { isl(e + i, X(f[0], f[1] - 1, f[2]), 3, { surf: 'stone' }); pt('f' + n + i, e + i, [0, 1.5, 0]); }); ent('jet', null, X(x0 + 6, 2, z0), { id: 'jt' + n, T: Tw, u: 1, fs: F.map(f => ({ p: r3(X(f[0], f[1] + 0.5, f[2])), r: 3 })), hl: h.map(([a, d]) => ({ a, p: r3(X(F[a][0] + DX[d] * 1.7, F[a][1] + 0.5, F[a][2] + DZ[d] * 1.7)) })), o0, gl: fs.length - 1, fl: 'f' + n }); rt.push({ spout: K.pre + 'jt' + n, fl: 'f' + n, max: 7200 }); return F[F.length - 1]; };
        const g1 = tower('a', 0, 0, 13, [[0, 0, 0], [7.6, 9.1, 0], [15.2, 13, 0]], [[1, 2], [1, 0], [0, 2], [0, 0]], [0, 0, 1, 0]);
        isl('fs0p', X(g1[0] + 8, 5, 0), 2.6); pt('fp', 'fs0p', [0, 1.5, 0]); hop(rt, 'fp', 5, 1.2); cp('fs0p', [0, 1.5, 1.4], 'fcp'); const x2 = g1[0] + 16; pt('fb', 'fs0b0', [-1.6, 1.5, 0]); hop(rt, 'fb', 5, 1.2);
        const g2 = tower('b', x2, 0, 13, [[0, 0, 0], [0, 2.6, 7.6], [7.6, 10.4, 7.6], [7.6, 6.5, 0]], [[0, 1], [0, 0], [1, 2], [2, 3], [0, 3]], [0, 1, 1, 0, 1]);
        isl('fs0q', X(g2[0] + 8, 1.6, 0), 2.6); pt('fq', 'fs0q', [0, 1.5, 0]); hop(rt, 'fq', 5, 1.2); cp('fs0q', [0, 1.5, 1.4], 'fcq'); const x3 = g2[0] + 16; pt('fc', 'fs0c0', [-1.6, 1.5, 0]); hop(rt, 'fc', 5, 1.2);
        const g3 = tower('c', x3, 0, 16, [[0, 0, 0], [7.6, 7.8, 0], [0, 2.6, -7.6], [7.6, 10.4, -7.6], [15.2, 13, -7.6]], [[2, 3], [2, 0], [0, 3], [2, 2], [1, 3], [2, 1], [3, 0]], [1, 1, 1, 0, 0, 0, 0]);
        isl('fs0r', X(g3[0] + 8, 5, -7.6), 2.6); pt('fr', 'fs0r', [0, 1.5, 0]); hop(rt, 'fr', 5, 1.2); cp('fs0r', [0, 1.5, 1.4], 'fcs'); const x4 = g3[0] + 16; pt('fd', 'fs0d0', [-1.6, 1.5, 0]); hop(rt, 'fd', 5, 1.2);
        tower('d', x4, -7.6, 18, [[0, 0, 0], [15.2, 2.6, -7.6], [7.6, 5.2, -7.6], [7.6, 14.3, 0], [0, 2.6, -7.6], [15.2, 9.1, 0]], [[2, 1], [0, 3], [1, 0], [1, 3], [3, 2], [1, 1], [4, 0], [4, 2]], [1, 1, 0, 0, 0, 0, 0, 1]);
        isl('fs0x', X(g2[0] + 1, 1, 14.6), 1.9); ent('crystal', 'fs0x', [0, 2, 0], { id: 'fcr' }); ent('heart', 'fs0q', [1, 1.5, -1.2], {}); coinP([X(4, 10, 0), X(12, 14.6, 0), X(g1[0] + 8, 7.8, 0), X(g2[0] + 8, 4.4, 0)]); foe('fs0a2', [1.4, 1.6, 1.6], 'lanternfish', { w: 0, alt: 1.3, hop: { T: 3.4, h: 0.7 } });
        return { entry: { b: 'g12fs0a0', l: [0, 1.5, 2] }, fw: [1, 0, 0], rt, end: launch('fs0d5', [1.6, 1.6, 0], 'fL', 'fd') };
      }

      // ================== h：こんぶの もつれ（つるが 交わらない ように ねっこを うつす） ==================
      function placeH() {
        const X = at([0, 0, 200]), rt = []; down(X(48, 8, 0), [70, 26, 24]); const R = row(X, rt, 'h');
        const knot = (hx, hz, sp, ed, s0) => R.add(hx, hz, q => { ent('unt', null, X(q.cx, 1, 0), { id: 'un' + q.k, o: r3(X(q.cx, 0, 0)), sp: sp.map(p => r3(X(q.cx + p[0], 0.5, p[1]))), ed, s0, fl: q.fl }); rt.push({ untangle: K.pre + 'un' + q.k, fl: q.fl, max: 7200 }); });
        knot(8.6, 6.4, [[-3.5, 0.8], [-6.1, 3], [-6.1, -2.2], [2.1, -1.8], [6.5, 3], [-3.9, -5.2]], [[0, 2], [2, 1], [1, 3], [3, 0], [3, 2]], [5, 4, 0, 2]);
        knot(9.2, 7.4, [[1.7, 0], [2.1, 3.4], [6.9, 2.6], [6.5, -1.8], [-1.3, -2.6], [-3.1, 0], [3.9, -5.2], [-5.7, -2.6]], [[2, 1], [0, 4], [4, 3], [0, 2], [4, 2], [1, 3]], [1, 5, 3, 2, 6]);
        const xe = knot(9.6, 8, [[-0.5, 6], [-0.9, 2.6], [-5.7, 6], [-0.9, -2.6], [4.7, 6], [3.9, 3], [-6.5, 0.8], [1.3, 0.4], [4.7, -4.8]], [[0, 2], [5, 1], [5, 0], [1, 4], [2, 4], [2, 1], [3, 4], [3, 0]], [3, 5, 0, 7, 8, 2]); knot(9.8, 8, [[4.7, -2.2], [6.5, 0.4], [3.9, 5.2], [-3.1, 2.6], [-6.5, 0.8], [2.1, 2.6], [7.3, -4.4], [7.3, 5.6], [-0.5, -4.4], [-3.9, -2.2]], [[3, 1], [2, 0], [0, 4], [4, 5], [4, 6], [6, 3], [5, 3], [1, 4], [1, 2]], [0, 1, 9, 5, 2, 6, 3]);
        isl('hs0x', X(xe - 30, -1, 13.6), 1.9); ent('crystal', 'hs0x', [0, 2, 0], { id: 'hcr' }); ent('heart', 'hs0c', [-7, 1.6, -5], {}); thorns([['hs0a', 7.2, -5], ['hs0a', -6.6, 4.6], ['hs0c', -7.8, -6.4], ['hs0b', -7.8, 6], ['hs0c', 8, 6.6], ['hs0d', -8.4, 6.6]]); foe('hs0b', [7.6, 1.2, -5.6], 'eel', { w: 0.4, c: [7, 1.2, -5.2] });
        return { entry: { b: 'g12hs0a', l: [-7, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('hs0d', [8.4, 1.2, 0], 'hL', 'hd') };
      }

      // ================== z：うたの 海（おなじ うたを かえすと、耳を すまして 頭を さげる） ==================
      function placeZ() {
        const P = 'zs0p', c = [420, 0, 0], R = 12, rt = [], ll = K.ll, u3 = (la, lo) => { const v = ll(P, la, lo, 0), l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return r3(v.map(q => q / l)); }; body(P, 's', c, { r: R, surf: 'stone' });
        ent('boss', P, ll(P, 20, 200, 1.6), { id: 'boss', rad: 1.75, cam: 1, gap: 0.6, hp: 5, spd: 0.34, tl: 0.25, rs: 9, stun: 6.4, layers: [1], peg: 1, song: 1, look: 'levi' }); ent('sng', P, [0, 0, 0], { id: 'sg', bl: [[8, 0], [-8, 72], [8, 144], [-8, 216], [8, 288]].map(q => u3(q[0], q[1])), sq: [[0, 1, 2], [3, 2, 4, 3], [1, 0, 4, 0], [2, 3, 1, 4, 2], [4, 1, 3, 0, 2]] });
        [[60, 0], [60, 180], [-60, 90]].forEach(q => ent('heart', P, ll(P, q[0], q[1], 1.1), {})); K.coins(P, [[50, 60], [50, 180], [50, 300], [-50, 0], [-50, 120], [-50, 240]]); rt.push({ boss: 1, max: 26000 }); ent('shard', P, ll(P, 90, 0, 1.6), { id: 's', req: 'boss' });
        return { entry: { b: 'g12' + P, l: ll(P, 70, 20, 0.6) }, rt, last: K.pre + 's' };
      }

      // ================== w：うずから うずへ（すいせい） ==================
      function placeW() {
        const X = at([0, 0, 0]), rt = [], r0 = 1.9; down(X(100, 4, 0), [130, 24, 34]); isl('ws0a', X(0, -1, 0), 3.4, { surf: 'stone' }); let x = 7.4, z = 0, no = 0; const orb = (p, y) => ent('orb', null, X(p[0], y, p[1]), { id: 'o' + (++no), rad: 1.6 });
        // 進む むき（z へ）と まわる むき。まんなかから 半径ぶん ずれた 接線の 上に つぎの うずを おく
        const sec = [[0, 1, 0, 0], [0.5, -1, 0, 0], [-0.4, 1, 0, 0], [-0.5, -1, 0, 0], [0.3, 1, 0, 0]], sec2 = [[0.6, -1, 0, 0], [-0.2, 1, 1, 0], [-0.7, 1, 0, 0], [0.1, -1, 1, 0], [0.6, 1, 0, 0], [-0.3, -1, 1, 0]], sec3 = [[0.7, 1, 1, 0], [-0.6, -1, 1, 0], [0.2, -1, 2, 0], [0.8, 1, 1, 0], [-0.8, 1, 2, 0], [0, -1, 1, 0]]; let n = 0, pv = [2.4, 0], first = 1;
        const run = (S, tag) => { S.forEach(([a, w, mv]) => { if (!first) { x += 8.5 * cosD(a); z += 8.5 * sinD(a); } const o = X(x, 0, z), id = 'wh' + n; body('ws0p' + n, 'y', X(x, -3.3, z), { r: 1.1, hh: 1.3, rr: 0.35, surf: 'stone', gr: 6 }); ent('whr', null, o, { id, o: r3(o), R: 2.7, r: r0, w: w * (mv ? 2.7 : 3.1), mv: mv ? [mv === 2 ? [0, 0, 1.4] : [0, 1.2, 0], 5.2, (n * 0.37) % 1] : null }); coinP([X((pv[0] + x) / 2, 2.1, (pv[1] + z) / 2)]); orb([x + r0 * cosD(n * 2.4), z + r0 * sinD(n * 2.4)], 0.9); rt.push({ swirl: K.pre + id }); pv = [x, z]; first = 0; n++; }); x += 9.4; const e = 'ws0' + tag; isl(e, X(x, -1, z), 3.4, { surf: 'stone' }); coinP([X((pv[0] + x) / 2, 2.1, (pv[1] + z) / 2)]); pt('w' + tag, e, [0, 1.5, 0]); rt.push({ fling: 'w' + tag }); if (tag !== 'd') cp(e, [0, 1.5, 1.6], 'wcp' + tag); pv = [x + 2.4, z]; x += 7.4; first = 1; };
        run(sec, 'b'); run(sec2, 'c'); run(sec3, 'd'); ent('heart', 'ws0b', [0, 1.6, -1.8], {}); ent('crystal', null, X(3.6, 1.6, 7.4), { id: 'wcr' }); isl('ws0x', X(3.6, -1, 7.4), 1.9); ent('shard', 'ws0d', [0, 2.3, 0], { id: 's', req: 'orbs' });
        return { entry: { b: 'g12ws0a', l: [-1.6, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== k：たこの 真珠とり（さいごの 1つを とったら かち） ==================
      function placeK() {
        const X = at([0, 0, 0]), rt = []; down(X(6, 8, 0), [30, 24, 24]); slab('ks0a', X, 5, 0, 1, 10, 8.8);
        ent('nim', null, X(5, 1, 0), { id: 'nm', o: r3(X(5, 0.5, -4)), rd: [{ h: [7], mx: 2, ai: 0 }, { h: [10], mx: 3, ai: 1 }, { h: [4, 6], mx: 3, ai: 1 }, { h: [3, 4, 6], mx: 3, ai: 1 }, { h: [5, 7, 4], mx: 3, ai: 1 }], pd: [0, 1, 2].flatMap(j => [1, 2, 3].map(a => ({ j, a, p: r3(X(5 + (a - 2) * 3.4, 0.5, 1.4 + j * 3.2)) }))), fl: 'ka' }); rt.push({ pearls: K.pre + 'nm', fl: 'ka', max: 7200 });
        ent('lumi', 'ks0a', [0, 2, 0], { id: 'l0', n2: 0, req: 'ka' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 }); isl('ks0x', X(5, -1, 15), 1.9); ent('crystal', 'ks0x', [0, 2, 0], { id: 'kcr' }); ent('heart', 'ks0a', [-7.4, 1.6, 5.4], {}); K.coins && coinR('ks0a', 6, 8.6, 1.5);
        return { entry: { b: 'g12ks0a', l: [-8, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ks0a', [8, 1.2, 0], 'kL', 'ka') };
      }

      // ================== l：うそつきの 貝（ほんとうの 数から 真珠の ありかを よむ） ==================
      function placeL() {
        const X = at([200, 0, 0]), rt = []; down(X(4, 8, 0), [28, 24, 24]); isl('ls0a', X(4, -1, 0), 8.4, { surf: 'stone' }); const q = (t, s, ...c) => ({ t, s, c });
        ent('lie', null, X(4, 1, 0), { id: 'li', o: r3(X(4, 0, 0)), R: 5, rd: [[q(1, 0, [1, 0], [0, 0], [1, 1]), q(1, 2, [2, 0], [0, 1], [0, 0]), q(1, 1, [2, 1], [2, 0], [1, 0])], [q(3, 1, [1, 1], [2, 0], [0, 0], [0, 1]), q(1, 2, [2, 0], [0, 0], [1, 1], [0, 1]), q(3, 3, [1, 0], [3, 1], [0, 0], [1, 1])], [q(2, 4, [2, 0], [2, 1], [0, 0], [4, 0], [0, 1]), q(3, 2, [3, 1], [4, 1], [3, 0], [4, 0], [2, 1]), q(1, 3, [1, 1], [4, 0], [0, 1], [4, 1], [3, 0])], [q(2, 4, [3, 0], [2, 0], [3, 1], [4, 0], [2, 1]), q(2, 0, [4, 0], [2, 1], [4, 1], [0, 0], [2, 0]), q(3, 1, [3, 0], [0, 0], [3, 1], [0, 1], [1, 1])], [q(2, 4, [3, 1], [2, 0], [4, 0], [0, 0], [0, 1], [2, 1]), q(2, 5, [1, 0], [0, 1], [5, 0], [4, 1], [1, 1], [0, 0]), q(2, 2, [4, 0], [3, 1], [4, 1], [5, 1], [3, 0], [2, 0])]], fl: 'la' }); rt.push({ truth: K.pre + 'li', fl: 'la', max: 7200 });
        ent('lumi', 'ls0a', [0, 2, 0], { id: 'l1', n2: 1, req: 'la' }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); isl('ls0x', X(4, -1, 13.6), 1.9); ent('crystal', 'ls0x', [0, 2, 0], { id: 'lcr' }); ent('heart', 'ls0a', [-5.4, 1.6, 5], {});
        return { entry: { b: 'g12ls0a', l: [-7, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('ls0a', [7, 1.6, 0], 'lL', 'la') };
      }

      // ================== q：かにとび（とびこされた かには 砂へ。1ぴきだけ のこす） ==================
      function placeQ() {
        const X = at([400, 0, 0]), rt = [], c = 2.9; down(X(58, 8, 0), [80, 26, 24]); const R = row(X, rt, 'q');
        const beach = map => R.add(map[0].length * c / 2 + 2.4, map.length * c / 2 + 1.2, q => { const W = map[0].length, H = map.length, o = X(q.cx - (W - 1) * c / 2, 0, -(H - 1) * c / 2); ent('crb', null, o, { id: 'cb' + q.k, o: r3(o), c, map, rs: r3(X(q.x0 + 1.4, 0.5, -H * c / 2 + 0.6)), fl: q.fl }); rt.push({ leapcrab: K.pre + 'cb' + q.k, fl: q.fl, max: 7200 }); });
        beach(['.cc.', '..c.', '..c.']); beach(['.c...', '.c.c ', '..c.c', '..c ']); const xe = beach(['c.cc.', 'ccc. ', '.c...', '...c.']); beach(['. ..cc', '.ccc .', '......', 'c.cc .']); beach([' ....', 'c...c', 'c..cc', '..cc.', '...cc']);
        ent('lumi', 'qs0e', [9, 2, 0], { id: 'l2', n2: 2, req: 'qe' }); rt.push({ to: K.pre + 'l2', j: 3, tol: 1.0 }); isl('qs0x', X(xe - 22, -1, 13.6), 1.9); ent('crystal', 'qs0x', [0, 2, 0], { id: 'qcr' }); ent('heart', 'qs0b', [8, 1.6, 5.4], {});
        return { entry: { b: 'g12qs0a', l: [-7, 1.1, 0] }, fw: [1, 0, 0], rt };
      }

      const trip = K.trip;
      trip('g12m1', [placeA, placeB, placeC], { mech: ['ballast', 'shellswap', 'anemone'], goal: 'cross', name: T('うずまく みぞ', 'Whirling Trench'), desc: T('真珠の 重さで 縦穴を しずみ、かいがらを きがえて 難所を こえ、いそぎんちゃくを ぜんぶ ひらかせよう', 'Sink down the shafts by the weight of pearls, change shells to pass each hazard, and coax every anemone open.') });
      trip('g12m2', [placeD, placeE, placeG], { mech: ['sneaklight', 'cranestack', 'numberfish'], goal: 'cross', name: T('ふかい あわの みち', 'Deep Bubble Road'), desc: T('見はりの あかりを よけ、クレーンで つみ荷の かいだんを つくり、こざかなを そだてて ぬしに いどもう', 'Slip past the lantern fish, stack cargo into stairs with a crane, and feed a little fish until it can face the big one.') });
      trip('g12m3', [placeF, placeH, placeZ], { kind: 'boss', shard: 'g12m3s', rev: 3, mech: ['sharedjets', 'untangle', 'songreply'], goal: 'boss', name: T('ボス リヴァイアサン', 'Boss: Leviathan'), desc: T('うたを よく きいて、おなじ じゅんに 貝を ならそう。うたが とどくと 頭を さげるので、そこを スピン！ 5かい', 'Listen to its song and ring the shells in the same order. When the song gets through it bows its head, so spin! 5 hits.'), par: 260 });
      trip('g12m4', [placeW], { kind: 'comet', mech: ['whirlhop'], goal: 'comet', name: T('うみの すいせい', 'Trench Comet'), desc: T('うずに のって ぐるぐる まわり、いい むきに なったら ジャンプ。うずから うずへ とんで かけらを あつめよう', 'Ride the whirlpools round and jump when you face the right way. Fly from one to the next and gather the orbs.'), par: 90 });
      trip('g12hunt', [placeK, placeL, placeQ], { kind: 'hunt', mech: ['pearlnim', 'liarshell', 'crabhop'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('たこと 真珠とりの 勝負、うそつき貝の なぞとき、かにの とびこえっこ。3つの ちえくらべ', 'Outplay an octopus at taking pearls, work out which shells are lying, and hop crabs until one is left. Three tests of wits.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesAbyss = api;
})(typeof window !== 'undefined' ? window : globalThis);
