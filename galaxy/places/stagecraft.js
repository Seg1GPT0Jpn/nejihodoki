// ぐるぐる星わたり：g15 かげえの げきじょうの 場所。window.GalaxyPlacesStagecraft
// ---------------------------------------------------------------------------------
// テーマは「ぶたい ＝ 出番・きっかけ・見られる こと」。設計は docs/galaxy-stage-plan.md。
//   m1 スポットライトの みち：a 2つしか ともらない あかり / b 穴の あいた かきわり / c 光る 板の ダンス
//   m2 かいえん まえ：d おきゃくさんの 席 / e ふりむく ひょうろんか / f きえる 箱
//   m4 すいせい：j ミラーボールの 光の つぶ
//   hunt：k しょうげんから さがす / l 1人だけ ちがう うごき / m もけいの ぶたい
//   m3 ボス：g ものがたりの 絵ならべ / h 皿まわし / z かげの ざちょう（まくに うつる かげだけが 見える）
//   x1（m2 から）：てんじょうさじき
// 体（bodies）の id は 'g15' + 場所の 文字 + 's0' + 名前。しかけは stagecraft.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g15', T('かげえの げきじょう', 'Shadow Theatre'), 'theatre', { n1: [0.10, 0.03, 0.07], n2: [0.62, 0.16, 0.14], band: [0.1, 0.95, 0.2], sun: [0.2, 0.85, -0.4], sunc: [1, 0.86, 0.62], stars: 0.35, dark: 1 });
      b.d.deco = [{ dir: [-0.5, 0.4, -0.75], r: 30, col: [1, 0.85, 0.55], ring: 0 }, { dir: [0.8, 0.2, -0.5], r: 16, col: [0.75, 0.22, 0.2] }];
      const K = WORLDS.kit({ b, g: 'g15', dir, rev: 3, surf: 'stage' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { surf: 'velvet', gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); };
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.6, z), Object.assign({ h: [hx, 0.6, hz], rr: 0.3, surf: 'stage' }, o || {}));
      const gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2); ent('crystal', id, [0, 2, 0], { id: L }); };
      // 部屋を x へ ならべる：1つ とけると、つぎの 部屋への 台が うかんで くる
      const chain = (X, rt, L, sites) => { let x = 0; sites.forEach((s, i) => { const k = 'abcd'[i], cx = x + s.hx; if (i) { pt(L + 'i' + k, L + 's0' + k, s.en || [-s.hx + 1.5, 1.1, 0]); hop(rt, L + 'i' + k, 5, 1.3); cp(L + 's0' + k, s.cp || [-s.hx + 1.3, 1.1, Math.min(2.6, s.hz - 1.2)], L + 'c' + k); } s.f(k, cx); x = cx + s.hx; if (i < sites.length - 1) { steps(X, rt, L, 'uvw'[i], [x + 2.5, x + 7.1], 0, 0, L + k); coinP([X(x + 2.5, 1.9, 0), X(x + 7.1, 1.9, 0)]); x += 9.6; } }); return x; };

      // ================== a：2つしか ともらない あかり（てらした 所だけ ゆかが ある） ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], c = 4.6; down(X(42, 8, 0), [64, 24, 26]);
        const site = (W, cap, pl, sw) => ({ hx: W * c / 2 + 2.6, hz: 2.6, en: [0, 1.5, 0], cp: [-0.4, 1.5, -1.5], f: (k, x) => { const x0 = x - W * c / 2, seen = {}; const S = sw.split(' ').map(q => { const [a, l] = q.split(':').map(Number), n = seen[a] = (seen[a] || 0) + 1; return { a, l, n }; }); S.forEach(s => { s.s = s.a === 0 ? [0.5, s.n === 1 ? -1.35 : 1.35] : seen[s.a] > 1 ? [0, s.n === 1 ? -0.95 : 0.95] : [0, 0.5]; delete s.n; }); pl.forEach((q, n) => { const g = n === 0 || n === pl.length - 1, id = n === 0 ? 'as0' + k : 'as0' + k + n; isl(id, X(x0 + q[0] * c, -1, q[1] * c), g ? 2.6 : 1.8, g ? {} : { mg: { k: 'tlp', e: 'g15m1tl' + k, n } }); }); ent('tlp', null, X(x, 1, 0), { id: 'tl' + k, o: r3(X(x0, 0, 0)), c, pl, sw: S, cap, fl: 'a' + k }); rt.push({ lights: K.pre + 'tl' + k, fl: 'a' + k, max: 7200 }); } });
        const S1 = site(4, 2, [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [3, 0], [4, 0]], '0:1 1:2 2:3 3:4 4:5'), S2 = site(4, 2, [[0, 0], [2, 0], [3, 1], [1, 0], [3, 0], [2, 1], [4, 0]], '3:1 0:1 1:2 5:2 0:3 2:4 1:5'), S3 = site(5, 3, [[0, 0], [3, 0], [1, 0], [2, 0], [2, 1], [1, -1], [1, 1], [4, 0], [5, 0]], '6:1 0:2 4:3 2:3 6:4 0:5 3:5 5:6 1:7'); chain(X, rt, 'a', [S1, S2, S3]);
        const bx = 2 * S1.hx + 9.6 + S2.hx; gem('as0x', X, bx, 0, -12, 'acr'); ent('heart', 'as0c', [0.6, 2, 0], {}); coinP([X(bx - 2, 1.4, -5.6), X(bx, 1.4, -7), X(bx + 2, 1.4, -5.6)]);
        return { entry: { b: 'g15as0a', l: [-0.8, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('as0c8', [0.6, 1.6, 0], 'aL', 'ac') };
      }

      // ================== b：穴の あいた かきわり（あう 所・あう かっこうで くぐる） ==================
      function placeB() {
        const X = at([190, 0, 0]), rt = [], P = 'bs0a'; down(X(6, 6, 0), [34, 24, 24]); slab(P, X, 0, 0, 0, 5.6, 7); const F = s => s.split(' ').map(q => Object.assign({ c: +q[0], k: +q[1] }, q[2] ? { w: +q[2] } : {}));
        ent('hol', null, X(0, 1, 0), { id: 'hw', o: r3(X(0, 0, 0)), hx: 5.6, hz: 7, L: 22, v: 5.4, gp: 9.6, rd: [F('20 00 30 41 11'), F('12 30 02 41 22 10'), F('201 11 311 42 121 30 02')], fl: 'ba' }); rt.push({ holes: K.pre + 'hw', fl: 'ba', max: 9000 });
        gem('bs0x', X, -1, 0, 13.4, 'bcr'); ent('heart', P, [-4.2, 1.6, -5.8], {}); coinR(P, 6, 3.4, 1.4); return { entry: { b: 'g15' + P, l: [-3.4, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch(P, [-4, 1.2, 5.6], 'bL', 'ba') };
      }

      // ================== c：光る 板の ダンス ==================
      function placeC() {
        const X = at([300, 0, 0]), rt = [], P = 'cs0a'; down(X(0, 6, 0), [28, 24, 28]); isl(P, X(0, -1, 0), 7.4);
        ent('dnc', null, X(0, 1, 0), { id: 'dn', o: r3(X(0, 0, 0)), R: 2.8, bt: 0.92, ph: ['0.2.1.3.0123', '0.2.a.1.3.b.0213', '01230.c.d.32102a.b.1'], fl: 'ca' }); rt.push({ beat: K.pre + 'dn', fl: 'ca', max: 9000 });
        gem('cs0x', X, 0, 0, -14, 'ccr'); ent('heart', P, [0, 2, 6.2], {}); return { entry: { b: 'g15' + P, l: [-6, 1.6, 0] }, fw: [1, 0, 0], rt, last: (ent('shard', P, [0, 2.4, 0], { id: 's', req: 'ca' }), K.pre + 's') };
      }

      // ================== d：おきゃくさんの 席 ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], c = 2.7; down(X(42, 8, 0), [64, 24, 24]); const G = s => s.split(' ').map(q => { const t = q[0] === 'T', w = (t ? q.slice(1) : q).split('.').map(v => (v.length > 1 ? [v[0], +v.slice(1)] : [v[0]])); return t ? { w, tl: 1 } : { w }; });
        const site = (nx, nz, gs) => { const n = gs.split(' ').length, hx = nx * c / 2 + 3.1, hz = Math.max(nz * c / 2, n * 1.15) + 1.3; return { hx, hz, f: (k, x) => { slab('ds0' + k, X, x, 0, 0, hx, hz); ent('sit', null, X(x, 1, 0), { id: 'se' + k, o: r3(X(x + 1.5, 0, 0)), c, nx, nz, gs: G(gs), fl: 'd' + k }); rt.push({ usher: K.pre + 'se' + k, fl: 'd' + k, max: 7200 }); } }; };
        const S1 = site(2, 3, 'f n0 b.a'), S2 = site(2, 3, 'Tx1.n3 b v.a f'), S3 = site(2, 4, 'Ta v.n4 b.n3 x1 n0.f'), S4 = site(3, 3, 'Tv.n3 Tn3.a b v n2.x0 x1.f'); chain(X, rt, 'd', [S1, S2, S3, S4]);
        gem('ds0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, S2.hz + 6, 'dcr'); ent('heart', 'ds0c', [S3.hx - 1.2, 1.6, S3.hz - 1.2], {});
        return { entry: { b: 'g15ds0a', l: [-S1.hx + 1.2, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('ds0d', [S4.hx - 1.1, 1.2, S4.hz - 1.2], 'dL', 'dd') };
      }

      // ================== e：ふりむく ひょうろんか（見ている あいだは とまる） ==================
      function placeE() {
        const X = at([230, 0, 0]), rt = [], hz = 4.4; down(X(62, 8, 0), [86, 24, 24]);
        const site = (len, o) => ({ hx: len / 2 + 2.2, hz, f: (k, x) => { const ox = x - len / 2; slab('es0' + k, X, x, 0, 0, len / 2 + 2.2, hz); ent('frz', null, X(x, 1, 0), Object.assign({ id: 'fz' + k, o: r3(X(ox, 0, 0)), len, hz, fl: 'e' + k }, o)); (o.fs || []).forEach((f, n) => body('es0' + k + 'f' + n, 'b', X(ox + f.x, 1.05, f.z), { h: [0.22, 1.05, f.w], rr: 0.15, surf: 'velvet', g: 0, cv: 1 })); rt.push({ sneak: K.pre + 'fz' + k, fl: 'e' + k, max: 7200 }); } });
        const S1 = site(28, { pt: [1.3, 1.3, 0.9, 1.2, 1.5, 1.6], ln: [1.2, 10, 19] }), S2 = site(34, { pt: [1.1, 1.3, 0.8, 1.5, 1.3, 1.2], ln: [1.2, 12, 24], bl: [{ a: 4, b: 7.4, v: 2.4 }, { a: 13, b: 17, v: -3 }, { a: 25, b: 28.6, v: 3 }] }), S3 = site(46, { pt: [0.7, 2.0, 1.0, 1.7, 0.6, 2.2], ln: [1.2, 15, 30], bl: [{ a: 6.4, b: 8.6, v: 3 }, { a: 20, b: 22.6, v: -3 }, { a: 33.6, b: 36.6, v: 3.2 }], fs: [{ x: 5, z: -2, w: 1.5 }, { x: 12, z: 1.8, w: 1.5 }, { x: 17.6, z: -1.6, w: 1.5 }, { x: 25, z: 1.2, w: 1.6 }, { x: 31.6, z: -1.8, w: 1.5 }, { x: 39, z: 1.4, w: 1.6 }] }); chain(X, rt, 'e', [S1, S2, S3]);
        gem('es0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, 11, 'ecr'); ent('heart', 'es0c', [0, 1.6, -3.4], {}); foe('es0b', [0.3, 1.2, 3.2], 'paperguard', { w: 0.4, c: [-0.6, 1.2, 3.2] });
        return { entry: { b: 'g15es0a', l: [-S1.hx + 1, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('es0c', [S3.hx - 1.1, 1.2, -3], 'eL', 'ec') };
      }

      // ================== f：きえる 箱（レバーで つながりが かわる） ==================
      function placeF() {
        const X = at([500, 0, 0]), rt = [], R = 3.2; down(X(48, 8, 0), [74, 24, 30]);
        const site = (is, cb, lv) => { const W = is[is.length - 1][0], cnt = {}; return { hx: W / 2 + R, hz: R, en: [-1.9, 1.5, 0], cp: [-1.6, 1.5, 1.3], f: (k, x) => { const x0 = x - W / 2, G = is.length - 1, C = cb.split(' ').map(q => { const [i, a, bb] = q.split(':').map(Number), n = cnt[i] = (cnt[i] || 0) + 1; return { i, d: i === 0 ? [6, 2, 0][n - 1] : i === G ? [6, 2, 4][n - 1] : [4, 0, 6, 2][n - 1], a, b: bb }; }); is.forEach((q, n) => isl(n ? 'fs0' + k + n : 'fs0' + k, X(x0 + q[0], -1, q[1]), R)); ent('vcb', null, X(x, 1, 0), { id: 'mg' + k, o: r3(X(x0, 0, 0)), is: is.map(q => [q[0], q[1], R]), cb: C, lv, gl: G, fl: 'f' + k }); rt.push({ vanish: K.pre + 'mg' + k, fl: 'f' + k, max: 7200 }); } }; };
        const S1 = site([[0, 0], [10, -8], [10, 8], [20, 0]], '0:7:4 1:3:2 2:6:1 3:1:5 2:5:0 0:4:3 0:2:7 2:0:6', [2]), S2 = site([[0, 0], [9, -9], [9, 9], [18, -9], [18, 9], [27, 0]], '0:10:8 1:5:3 2:9:10 3:8:1 4:11:5 5:1:4 4:7:7 1:6:6 2:3:0 3:2:11 3:0:2 1:4:9', [2, 4]), S3 = site([[0, 0], [9, -9.5], [9, 9.5], [15, 0], [21, -9.5], [21, 9.5], [30, 0]], '0:8:2 1:2:3 2:1:0 3:12:1 4:9:14 5:10:12 6:7:11 2:6:10 5:0:15 3:4:13 4:5:7 3:14:6 4:3:5 2:15:9 5:11:4 1:13:8', [4, 1]); chain(X, rt, 'f', [S1, S2, S3]);
        ent('crystal', 'fs0b1', [0, 2.6, 0], { id: 'fcr' }); ent('heart', 'fs0c2', [0, 2, 0], {}); coinR('fs0a1', 5, 1.6, 1.8); coinR('fs0b3', 5, 1.6, 1.8);
        return { entry: { b: 'g15fs0a', l: [-1.9, 1.5, 0] }, fw: [1, 0, 0], rt, last: (ent('shard', 'fs0c6', [1.6, 2.4, 0], { id: 's', req: 'fc' }), K.pre + 's') };
      }

      // ================== g：ものがたりの 絵ならべ ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = []; down(X(42, 8, 0), [64, 24, 26]);
        const site = (st, ln, a0, cap) => { const hx = st.length * 2.6 + 1.9, hz = ln * 1.35 + 1.3; return { hx, hz, f: (k, x) => { slab('gs0' + k, X, x, 0, 0, hx, hz); ent('sty', null, X(x, 1, 0), { id: 'sy' + k, o: r3(X(x, 0, 0)), st, ln, a0, cap, fl: 'g' + k }); rt.push({ story: K.pre + 'sy' + k, fl: 'g' + k, max: 7200 }); } }; };
        const S1 = site([0], 4, [0, 3, 1, 2], 3), S2 = site([1], 5, [0, 4, 3, 1, 2], 4), S3 = site([2, 3], 4, [0, 5, 7, 2, 4, 3, 1, 6], 5), S4 = site([1, 0], 5, [0, 7, 9, 2, 6, 5, 3, 1, 8, 4], 6); chain(X, rt, 'g', [S1, S2, S3, S4]);
        gem('gs0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, S2.hz + 6, 'gcr'); ent('heart', 'gs0c', [-S3.hx + 1.2, 1.6, -S3.hz + 1.2], {});
        return { entry: { b: 'g15gs0a', l: [-S1.hx + 1.1, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch('gs0d', [S4.hx - 1.2, 1.2, 0], 'gL', 'gd') };
      }

      // ================== h：皿まわし（ぜんぶ まわしつづける） ==================
      function placeH() {
        const X = at([230, 0, 0]), rt = []; down(X(30, 8, 0), [50, 24, 26]);
        const site = (r, pp, nd) => ({ hx: r, hz: r, en: [-r + 1.4, 1.5, 0], cp: [-r + 1.5, 1.5, 2.2], f: (k, x) => { isl('hs0' + k, X(x, -1, 0), r); ent('dsh', null, X(x, 1, 0), { id: 'pt' + k, o: r3(X(x, 0, 0)), pp, nd, fl: 'h' + k }); rt.push({ twirl: K.pre + 'pt' + k, fl: 'h' + k, max: 7200 }); } }), P = (n, r, T) => Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * PI; return [r3([cosD(a) * r, 0, sinD(a) * r])[0], r3([cosD(a) * r, 0, sinD(a) * r])[2], T[i % T.length]]; });
        const S1 = site(6.4, P(4, 4.2, [9]), 10), S2 = site(7.4, P(6, 5.2, [13, 9.5]), 15), S3 = site(8.2, P(6, 6, [14, 11, 14]).concat([[0, 0, 8]]), 20); chain(X, rt, 'h', [S1, S2, S3]);
        gem('hs0x', X, 2 * S1.hx + 9.6 + S2.hx, 0, S2.hz + 6, 'hcr'); ent('heart', 'hs0c', [0, 2, 7.4], {});
        return { entry: { b: 'g15hs0a', l: [-5, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('hs0c', [7, 1.6, 0], 'hL', 'hc') };
      }

      // ================== z：かげの ざちょう（まくに うつる かげで いる 所を 読む） ==================
      function placeZ() {
        const X = at([560, 0, 0]), rt = [], P = 'zs0p', N = 5; down(X(0, 6, 0), [40, 46, 40]); body(P, 'y', X(0, 0, 0), { r: 15.5, hh: 1.5, rr: 0.5, surf: 'stage' }); body('zs0u', 's', X(0, -10.5, 0), { r: 9.4, surf: 'velvet', g: 0, gr: 4 });
        for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * PI * 2, u = [cosD(a), sinD(a)]; ent('spotsw', P, [u[0] * 11.4, 1.9, u[1] * 11.4], { id: 'ls' + i, sp: r3(X(u[0] * 7, 1.6, u[1] * 7)), r: 3.6 }); }
        body('zs0k0', 'b', X(0, 6.5, -17.2), { h: [15, 5, 0.3], rr: 0.1, surf: 'velvet', g: 0, gr: 4, cv: 1, nv: 1 }); body('zs0k1', 'b', X(17.2, 6.5, 0), { h: [0.3, 5, 15], rr: 0.1, surf: 'velvet', g: 0, gr: 4, cv: 1, nv: 1 });
        ent('boss', P, [0, 1.5, -4], { id: 'boss', rad: 1.7, flat: 1, dark: 1, unseen: 1, cloak: [1, 2, 2, 3, 3], cam: 1, gap: 0.7, charge: 2, rim: 12.4, hp: 5, spd: 0.55, rs: 10.5, stun: 5.6, look: 'puppeteer' }); ent('heart', P, [0, 2.6, 13], {}); ent('heart', P, [-13, 2.6, 0], {}); ent('heart', P, [0, 2.6, -13], {}); coinR(P, 8, 4, 2.6);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.6, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g15' + P, l: [0, 2, 12.6] }, rt, last: K.pre + 's' };
      }

      // ================== j：ミラーボールの 光の つぶ ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = []; down(X(44, 6, 0), [70, 30, 30]); let n = 0; const orb = (bid, l) => ent('orb', bid, l, { id: 'o' + (++n), rad: 1.6 });
        const ball = (k, x, rg) => { const R = rg[rg.length - 1].r + 5.2, id = 'js0' + k; isl(id, X(x, -1, 0), 2.6); ent('dlt', null, X(x, 1, 0), { id: 'dl' + k, o: r3(X(x, -0.4, 0)), rg }); rg.forEach((g, r) => { for (let i = 0; i < g.n; i++) body(id + 'd' + r + i, 'y', X(x + g.r * cosD(i / g.n * 2 * PI), -0.4, g.r * sinD(i / g.n * 2 * PI)), { r: 1.7, hh: 0.3, rr: 0.15, surf: 'velvet', gr: 5, cv: 1, nv: 1, mg: { k: 'dlt', e: 'g15m4dl' + k, r, n: i } }); }); return R; };
        isl('js0i0', X(0, -1, 0), 3); let x = 0; const go = (k, rg, nx) => { const R = rg[rg.length - 1].r + 5.4, cx = x + R, n0 = n + 1; ball(k, cx, rg); rg.forEach((g, r) => { const q = r ? 3 : 2; for (let i = 0; i < q; i++) { const a = (i + 0.5) / q * 2 * PI + 0.4; ent('orb', null, X(cx + g.r * cosD(a), 1.4, g.r * sinD(a)), { id: 'o' + (++n), rad: 1.7 }); } }); orb('js0' + k, [0, 2, 0]); rt.push({ dots: K.pre + 'dl' + k, dir: 1, to: 'j' + k, orb: [n0, n], max: 4200 }); pt('j' + k, 'js0' + k, [0, 1.5, 0]); x = cx + R; isl('js0' + nx, X(x, -1, 0), 3); pt('j' + nx, 'js0' + nx, [0, 1.5, 0]); rt.push({ dots: K.pre + 'dl' + k, dir: -1, to: 'j' + nx }); cp('js0' + nx, [0.6, 1.5, -1.6], 'jc' + nx); };
        go('a', [{ r: 5.4, w: 0.5, n: 4 }, { r: 10, w: -0.34, n: 7 }], 'i1'); go('b', [{ r: 5.4, w: -0.62, n: 4 }, { r: 10, w: 0.42, n: 7 }, { r: 14.6, w: -0.3, n: 10 }], 'i2');
        ent('shard', 'js0i2', [0, 2.6, 0], { id: 's', req: 'orbs' }); ent('crystal', 'js0i1', [1.6, 2, 1.6], { id: 'jcr' });
        return { entry: { b: 'g15js0i0', l: [-1.4, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== k：しょうげんから さがす ==================
      const N3 = s => s.split(' ').map(q => [...q].map(Number));
      function placeK() {
        const X = at([0, 0, 0]), rt = [], P = 'ks0p'; down(X(0, 8, 0), [30, 26, 30]); slab(P, X, 0, 0, 0, 10, 8);
        ent('who', null, X(0, 1, 0), { id: 'wh', o: r3(X(1.4, 0, 0)), fl: 'kk', rd: [{ a: N3('221 222 020 122 112 210'), c: [[0, 2, 0], [2, 2, 0]], g: 1 }, { a: N3('011 000 010 221 212 101 211 002'), c: [[0, 0, 1], [1, 1, 0], [2, 1, 0]], g: 6 }, { a: N3('000 122 102 222 112 201 110 212 220 210 021 111'), c: [[0, 2, 1], [2, 2, 1], [1, 0, 0]], g: 0 }, { a: N3('200 112 021 010 122 220 101 002 211 012 201 120'), c: [[1, 0, 1], [0, 2, 1], [2, 1, 0]], g: 2 }] }); rt.push({ witness: K.pre + 'wh', fl: 'kk', max: 7200 });
        ent('lumi', P, [-6.6, 1.8, 0], { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', j: 3, tol: 1.0 }); gem('ks0x', X, 0, 0, 14, 'kcr'); ent('heart', P, [8.8, 1.6, -6.8], {});
        return { entry: { b: 'g15' + P, l: [-8.6, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch(P, [-8.8, 1.2, 6.8], 'kL', 'kk') };
      }

      // ================== l：1人だけ ちがう うごき ==================
      function placeL() {
        const X = at([160, 0, 0]), rt = [], P = 'ls0p'; down(X(0, 8, 0), [30, 26, 30]); slab(P, X, 0, 0, 0, 9.4, 9.4);
        ent('odd', null, X(0, 1, 0), { id: 'od', o: r3(X(1, 0, 0)), fl: 'll', rd: [{ nx: 2, nz: 3, g: 4, k: 0 }, { nx: 3, nz: 3, g: 2, k: 1 }, { nx: 3, nz: 4, g: 7, k: 2 }, { nx: 4, nz: 4, g: 13, k: 3 }, { nx: 4, nz: 5, g: 6, k: 0 }] }); rt.push({ oddone: K.pre + 'od', fl: 'll', max: 7200 });
        ent('lumi', P, [-6.6, 1.8, 0], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', j: 3, tol: 1.0 }); gem('ls0x', X, 0, 0, 15.4, 'lcr'); ent('heart', P, [8.2, 1.6, 8.2], {});
        return { entry: { b: 'g15' + P, l: [-8, 1.1, 0] }, fw: [1, 0, 0], rt, end: launch(P, [-8.2, 1.2, 8.2], 'lL', 'll') };
      }

      // ================== m：もけいの ぶたい（むきが ちがう） ==================
      function placeM() {
        const X = at([320, 0, 0]), rt = [], P = 'ms0p', N = 6, c = 2.7; down(X(0, 8, 0), [34, 26, 30]); slab(P, X, -2, 0, 0, N * c / 2 + 4.2, N * c / 2 + 1.2);
        ent('mdl', null, X(0, 1, 0), { id: 'md', o: r3(X(1.2, 0, 0)), c, nx: N, nz: N, mp: r3(X(-10.4, 0, 0)), lm: [[0, 0, 0], [5, 1, 1], [2, 3, 2], [4, 5, 3], [0, 4, 4]], rd: [{ g: [3, 1], t: 0 }, { g: [1, 5], t: 2 }, { g: [4, 3], t: 1 }, { g: [1, 2], t: 3 }, { g: [5, 4], t: 1 }, { g: [2, 0], t: 2 }], fl: 'mm' }); rt.push({ model: K.pre + 'md', fl: 'mm', max: 7200 });
        ent('lumi', P, [-6.4, 1.8, 5], { id: 'l2', n2: 2, req: 'mm' }); gem('ms0x', X, 0, 0, 15.6, 'mcr'); ent('heart', P, [-9, 1.6, -7.4], {});
        return { entry: { b: 'g15' + P, l: [-8.4, 1.1, 4] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      // 道の わきの てき（この 銀河だけの すがた。通りみちには いない）
      [['bs0a', [3.6, 1.3, -5.3], 'paperguard', { w: 0.5, arm: 'back' }], ['ds0d', [2, 1.3, 6.5], 'mask', { w: -0.6, dash: { T: 3, d: 0.5 } }], ['gs0a', [3, 1.3, -5], 'mask', { w: 0.6, dash: { T: 3, d: 0.5 } }], ['gs0d', [5.1, 1.3, -6.4], 'kagebo', { w: 0.4, arm: 'lit', hop: { T: 2.6, h: 1.2 } }], ['ks0p', [8.2, 1.3, 6.2], 'kagebo', { w: 0.4, arm: 'lit', hop: { T: 2.6, h: 1.2 } }], ['ls0p', [-6.8, 1.3, -7.7], 'mask', { w: -0.6, dash: { T: 3, d: 0.5 } }], ['ms0p', [10.4, 1.3, -7.6], 'paperguard', { w: 0.5, arm: 'back' }]].forEach(([p, q, look, o]) => foe(p, q, look, Object.assign({ c: [q[0] - 1.1, q[1], q[2]] }, o)));
      // かげぼうは、そばの ライトを つけると 光に とける
      const lit = [['gs0d', [0.6, 1.5, -6.4], [4, 1.5, -6.4]], ['ks0p', [3.4, 1.5, 6.4], [7.1, 1.5, 6.2]]]; lit.forEach(([p, l], i) => ent('spotsw', p, l, { id: 'fl' + i, sp: [0, 0, 0], r: 3 }));
      const trip = K.trip;
      trip('g15m1', [placeA, placeB, placeC], { mech: ['twolamps', 'holewall', 'dancefloor'], goal: 'cross', name: T('スポットライトの みち', 'Follow the Spotlight'), desc: T('2つしか ともらない あかりで 道を つくり、せまって くる かきわりの 穴を くぐって、光る 板で おどろう', 'Only two lamps can burn at once, so light your path wisely. Then slip through the holes in the oncoming scenery and dance on the glowing tiles.') });
      trip('g15m2', [placeD, placeE, placeF], { mech: ['seatplan', 'freezeact', 'magiccab'], goal: 'cross', name: T('かいえん まえ', 'Before the Curtain Rises'), desc: T('おきゃくさんを のぞみの 席へ。ふりむく ひょうろんかの まえでは ぴたりと とまり、きえる 箱で ぶたいうらを ぬけよう', 'Seat every guest just where they like, freeze whenever the critic turns around, and take the vanishing cabinets through backstage.') },
        { id: 'g15x1', after: 0, pl: 'g15ds0d', pos: [[6.2, 1.6, 4.4], [-6.4, 1.6, 7.3], [-6.4, 1.6, -7.3], [6.2, 1.6, -4.4]], o: [60, 50, -120], trig: 'torch', dz: -84, sec: { k: 'spothop', n: 9, up: 1 }, name: T('てんじょうさじき', 'The Upper Gallery'), desc: T('だれも のぼらなくなった、いちばん 高い 席への みち', 'The way up to the highest seats, where nobody climbs any more.'), hint: T('4つめの 客席の まわりに、火の ない とうろうが 4つ', 'Four cold lanterns stand around the fourth set of seats') });
      trip('g15m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g15m3s', mech: ['storyorder', 'platespin', 'unseenking'], goal: 'boss', name: T('ボス かげの ざちょう', 'Boss: The Shadow Impresario'), desc: T('絵を ものがたりの じゅんに ならべ、皿を ぜんぶ まわしつづけよう。ざちょうの すがたは 見えない。まくに うつる かげで いる 所を 読み、あかりの いたを ふめ！', 'Put the pictures in story order and keep every plate spinning. The Impresario cannot be seen, so read the shadows on the two curtains and step on the right lamp switch!'), par: 260 });
      trip('g15m4', [placeJ], { kind: 'comet', mech: ['lightdots'], goal: 'comet', name: T('ぶたいの すいせい', 'Stage Comet'), desc: T('ミラーボールの 光の つぶに のりうつって、空の かけらを あつめよう', 'Hop between the dots of light thrown by the mirror ball and gather every orb.'), par: 100 });
      trip('g15hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['guesswho', 'oddactor', 'modelmap'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('しょうげんを あわせ、1人だけ ちがう うごきを 見つけ、もけいの むきを 読もう', 'Put the clues together, spot the one dancer out of step, and read a model stage that is turned the wrong way.'), par: 180 });
      lit.forEach(([p, l, to], i) => { b.d.ents.find(e => e.id === 'fl' + i).sp = r3(add(b.d.bodies.find(q => q.id === 'g15' + p).p, to)); });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesStagecraft = api;
})(typeof window !== 'undefined' ? window : globalThis);
