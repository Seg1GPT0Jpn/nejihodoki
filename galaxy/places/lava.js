// ぐるぐる星わたり：g3 ようがん ぐつぐつ星ぐんの 場所。window.GalaxyPlacesLava
// ---------------------------------------------------------------------------------
// テーマは「熱い ものは、かたちが かわる」：冷やす・ふきあげる・もやす・きたえる・けす・うかぶ。設計は docs/galaxy-stage-plan.md。
//   m1 わたる：a 冷やして 道 / b じょうきの 石 / c 火を さそう / d かじやの 橋
//   m2 風と やみ：e わの 橋 / f どうかせん / g 火を けす星 / h ねつ気きゅう
//   m3 王の かまへ：i たおれる 柱 / j シーソー / k かまの 底へ / z グツグツおうさま
//   hunt：p つぼの かくれんぼ / w あつい さむい / s ひのこの しっぽ
// 体（bodies）の id は 'g3' + 場所の 文字 + 's0' + 名前。しかけは magma.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help, D = Math.PI / 180, add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / Math.sqrt(dot(a, a))), rotN = (la, lo) => [(90 - la) * D, lo * D, 0], dir8 = k => [cosD(k * Math.PI / 4), 0, sinD(k * Math.PI / 4)];

    function build() {
      const b = Builder('g3', T('ようがん ぐつぐつ星ぐん', 'Magma Simmer'), 'lava', { n1: [0.4, 0.08, 0.08], n2: [0.95, 0.4, 0.1], band: [0.5, 0.7, 0.5], sun: [0.3, 0.6, -0.7], sunc: [1, 0.7, 0.5], stars: 0.8 }), B = b.B;
      b.d.deco = [{ dir: [0.5, 0.15, -0.8], r: 50, col: [0.95, 0.45, 0.2], ring: 0 }, { dir: [-0.8, 0.4, 0.3], r: 20, col: [0.7, 0.3, 0.3], ring: 1 }, { dir: [0.0, -0.4, -0.9], r: 14, col: [0.95, 0.8, 0.4] }];
      let mid = '', pre = '', pts = {};
      const body = (id, k, p, o) => { id = 'g3' + id; if (B[id]) throw new Error('two bodies ' + id); b.body(id, k, r3(p), {}, Object.assign({ m: [mid] }, o)); return id; };
      const ent = (k, bid, l, o) => { const e = Object.assign({ m: [mid] }, o || {}); if (e.id) e.id = pre + e.id; return b.ent(k, bid && 'g3' + bid, r3(l), e); };
      const ll = (bid, la, lo, h) => mul(dir(la, lo), B['g3' + bid].r + (h == null ? 1 : h)), pt = (k, bid, l) => { pts[k] = { b: 'g3' + bid, l: r3(l) }; };
      const coins = (bid, q) => q.forEach(c => ent('coin', bid, ll(bid, c[0], c[1], c[2] == null ? 1 : c[2]))), coinP = q => q.forEach(p => ent('coin', null, p));
      const down = (c, h) => b.zone({ s: 'box', c: r3(c), h, m: 'dir', dir: [0, -1, 0], ms: [mid] });
      const LOOK = { leaper: { look: 'leaper', hop: { T: 2.4, h: 2.2 } }, flier: { look: 'flier', alt: 2.4, hop: { T: 3, h: 0.6 } } }, foe = (bid, l0, o, kind) => ent('walker', bid, l0, Object.assign({ l0: r3(l0), ax: [0, 1, 0], ph: 0, w: 0.35 }, LOOK[kind || 'leaper'], o || {}));
      const vent = (bid, l, o) => ent('spike', bid, l, { look: 'vent', pulse: { T: 3.2, d: 0.45, o: o || 0 } }), hot = (c, h) => b.zone({ s: 'box', c: r3(c), h, m: 'heat', ms: [mid] });
      const launch = (bid, l, id, req) => { ent('launch', bid, l, { id, req }); return pre + id; };
      const isl = (id, p, r, o) => body(id, 'y', p, Object.assign({ r, hh: 1, rr: 0.35, surf: 'stone' }, o || {}));

      // ================== a：半分 とけた 星（水玉で 冷やして、岩を 3つまで） ==================
      function placeA() {
        const R = 12, rt = [], I = [[75, 0], [-6, 0], [-8, 107], [20, 240]], P = 'as0p'; body(P, 's', [0, 0, 0], { r: R, surf: 'lava' }); I.forEach((q, i) => body('as0i' + i, 's', mul(dir(q[0], q[1]), R - 2.6), { r: 4, surf: 'stone', g: 0 })); body('as0c', 's', mul(dir(-72, 200), R - 1.4), { r: 2.2, surf: 'stone', g: 0 });
        for (let i = 0; i < 3; i++) body('as0r' + i, 's', mul(dir(75, 0), R - 9), { r: 3.3, surf: 'stone', g: 0, mg: { k: 'spot', b: 'g3as0p', i, h: R - 2.4 } });
        const gc = (i, j, s) => { const a = dir(...I[i]), z = dir(...I[j]), t = nrm(sub(z, mul(a, dot(a, z)))), w = s / R; return add(mul(a, cosD(w)), mul(t, sinD(w))); };
        [0, 1, 2, 3].forEach(i => { ent('nut', P, mul(nrm(add(dir(...I[i]), mul(dir(I[i][0] - 80, I[i][1] + 30), 0.13))), R + 1.75), { id: 'wa' + i, wat: 1, fr: 'w' }); }); I.slice(1).forEach((q, i) => ent('isl', P, mul(dir(...q), R + 1.5), { id: 'is' + (i + 1), tb: 'g3as0i' + (i + 1), fl: 'a' + (i + 1), all: ['a1', 'a2'], last: 'ax' }));
        const len = (i, j) => Math.acos(dot(dir(...I[i]), dir(...I[j]))) * R, D0 = 7.9, DS = 6.8, hop = (k, d) => rt.push({ to: k, j: Math.round(d * 100) / 100, tol: 1.0, land: 1 });
        const leg = (i, j, n) => { const S = q => D0 + DS * q; pt('ab' + i, P, mul(gc(i, j, 1.2), R + 1.9)); for (let q = 0; q < n; q++) { pt('ap' + i + q, P, mul(gc(i, j, S(q)), R + 1.4)); pt('aq' + i + q, P, mul(gc(i, j, S(q)), R + 0.4)); } pt('at' + j, P, mul(dir(...I[j]), R + 1.9));
          for (let k = 0; k < n; k++) { rt.push({ fetch: pre + 'wa' + i }); for (let q = 0; q < k; q++) hop('ap' + i + q, q ? DS - 0.9 : D0 - 2.8); rt.push({ pour: 'aq' + i + k }); for (let q = k - 2; q >= 0 && k < n - 1; q--) hop('ap' + i + q, DS - 0.9); if (k && k < n - 1) hop('ab' + i, D0 - 1.2 - 0.9); } for (let q = 0; q < n; q++) if (q === n - 1) hop('ap' + i + q, q ? DS - 0.9 : D0 - 2.8); hop('at' + j, len(i, j) - S(n - 1) - 0.4); };
        leg(0, 1, 1); leg(1, 2, 2); leg(2, 3, 3);
        ent('crystal', P, mul(dir(-72, 200), R + 1.9), { id: 'acr' }); ent('heart', P, mul(nrm(add(dir(-8, 107), mul(dir(70, 107), 0.14))), R + 2.2), {}); [[0, 1, [6.4, 8.2, 10]], [1, 2, [6.4, 8.6, 11, 13.4]], [2, 3, [6.4, 9, 13, 17, 21]]].forEach(q => q[2].forEach(s => ent('coin', P, mul(gc(q[0], q[1], s), R + 2.2)))); const Fl = [130, 50].map(a => { const n = dir(...I[3]), u = nrm(sub([0, 1, 0], mul(n, n[1]))), v = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]], t = add(mul(u, cosD(a * D)), mul(v, sinD(a * D))), w = 7.6 / R; return add(mul(n, cosD(w)), mul(t, sinD(w))); });
        Fl.forEach((n, i) => { ent('flame', P, mul(n, R + 0.6), { id: 'fl' + i, fl: 'aF' + i, of: ['a1', 'a2', 'aF0', 'aF1'], last: 'ay' }); pt('af' + i, P, mul(n, R + 0.4)); rt.push({ fetch: pre + 'wa3' }, { pour: 'af' + i }); });
        return { entry: { b: 'g3as0p', l: r3(mul(dir(88, 0), R + 1.9)) }, rt, end: launch(P, mul(dir(22, 238), R + 2.2), 'aL', 'ay') };
      }

      // ================== b：じょうきの 石（のった 石に つながる 石だけが うかぶ） ==================
      function placeB() {
        const o = [90, 6, 0], X = (x, y, z) => add(o, [x, y, z]), rt = []; body('bs0p', 'b', X(14, -1, 0), { h: [19, 1, 10], rr: 0.4, surf: 'lava', g: 0 }); down(X(14, 6, 0), [24, 16, 16]); isl('bs0s', X(0, 0, 0), 3.2, { hh: 1.1 }); isl('bs0g', X(28.4, 0, 0), 3.4, { hh: 1.1 });
        const grid = (q, G, ox, v, st) => { G.forEach((g, i) => { isl('bs0' + q + i, X(ox + g[0] * 5.6, 0, g[1] * 5.6), 1.75, { hh: 1.1, g: 0, gw: { v: v + i, d: [0, 2.8, 0], T: 0.55 } }); pt('b' + q + i, 'bs0' + q + i, [0, 1.6, 0]); }); ent('steam', st.b, [0, 1.1, 0], Object.assign({ id: 'st' + q, st: G.map((g, i) => 'g3bs0' + q + i), v }, st, { b: undefined })); };
        const go = (q, v, l) => l.forEach(i => rt.push({ to: 'b' + q + i, j: 4.3, tol: 0.9, land: 1, up: v + i })), valve = (q, i, fl) => ent('sgate', 'bs0' + q + i, [0, 1.3, 0], { id: 'sg' + fl, fl }), G1 = []; for (let c = 0; c < 4; c++) for (let r = -1; r < 2; r++) G1.push([c, r]);
        // 1まいめ：1 は 0 と 2 へ。0・3・6 は クリスタルへの 寄り道。8 の せんを ドスンすると 7 の 先が 10 へ、9 を とおって 出口へ
        grid('t', G1, 6.2, 'bs', { b: 'bs0s', goal: 'g3bs0g', s0: [1], s1: [9], lk: { 0: [1, 3], 1: [0, 2], 2: [1, 5], 3: [0, 6], 4: [5, 7], 5: [2, 4], 6: [3], 7: [4, 8], 8: [7], 9: [10], 10: [7, 11], 11: [10] }, gs: [{ fl: 'bg', lk: { 7: [8, 10], 10: [7, 11, 9], 9: [10] } }] }); valve('t', 8, 'bg');
        go('t', 'bs', [1, 2, 5, 4, 7, 8]); rt.push({ thump: pre + 'sgbg', fl: 'bg' }); go('t', 'bs', [7, 10, 9]); pt('bg', 'bs0g', [0, 1.6, 0]); rt.push({ to: 'bg', j: 5.6, tol: 1.6, land: 1 });
        // 2まいめ：せんは 2つ。左の せんで まんなかへ、右おくの せんで 出口へ つながる
        body('bs0q', 'b', X(42.5, -1, 0), { h: [15, 1, 10], rr: 0.4, surf: 'lava', g: 0 }); down(X(42, 6, 0), [18, 16, 16]); isl('bs0h', X(52.6, 0, 0), 3.4, { hh: 1.1 }); const G2 = []; for (let c = 0; c < 3; c++) for (let r = -1; r < 2; r++) G2.push([c, r]);
        grid('u', G2, 35, 'bu', { b: 'bs0g', goal: 'g3bs0h', s0: [1], s1: [7], lk: { 0: [1], 1: [0, 2], 2: [1, 5], 3: [4], 4: [1, 3], 5: [2, 8], 6: [], 7: [4], 8: [5] }, gs: [{ fl: 'bh', lk: { 1: [0, 4], 4: [1, 3] } }, { fl: 'bi', lk: { 4: [3, 7], 7: [4] } }] }); valve('u', 0, 'bh'); valve('u', 3, 'bi');
        go('u', 'bu', [1, 0]); rt.push({ thump: pre + 'sgbh', fl: 'bh' }); go('u', 'bu', [1, 4, 3]); rt.push({ thump: pre + 'sgbi', fl: 'bi' }); go('u', 'bu', [4, 7]); pt('bh', 'bs0h', [0, 1.6, 0]); rt.push({ to: 'bh', j: 5.6, tol: 1.6, land: 1 }); ent('coin', null, X(46.2, 2.4, 5.6)); ent('coin', null, X(40.6, 2.4, 5.6));
        coinP([X(6.2, 2.4, 0), X(6.2, 2.4, 5.6), X(11.8, 2.4, 5.6), X(11.8, 2.4, 0), X(17.4, 2.4, 0), X(23, 2.4, -5.6)]); isl('bs0x', X(17.4, 0, -11.6), 1.7, { hh: 1.1 }); ent('crystal', 'bs0x', [0, 2.6, 0], { id: 'bcr' }); ent('heart', null, X(23, 2.4, 5.6), {});
        // 出口：ジャンプだけでは とどかない すきま。箱の コメットダッシュで ひとっとび
        isl('bs0j', X(70, 0, 0), 3.8, { hh: 1.1 }); ent('crate', 'bs0h', [0.4, 1.9, -2.0], { id: 'bdc', drop: 'dash' }); pt('bj', 'bs0j', [-1.4, 1.6, 0]); rt.push(pre + 'bdc', { to: 'bj', j: 15.4, land: 1, dash: 1, tol: 1.6 }); ent('coin', null, X(61.2, 3.6, 0));
        return { entry: { b: 'g3bs0s', l: [-1.2, 1.6, 0] }, rt, end: launch('bs0j', [1.4, 2.0, 0], 'bL', 'bi') };
      }

      // ================== c：火を さそう 広場（火の玉は わたしの いた 所に おちる） ==================
      function placeC() {
        const o = [180, -4, 20], rt = [], H = 1.2, pol = (r, a, y) => [r * cosD(a * D), y == null ? H + 0.5 : y, r * sinD(a * D)]; body('cs0p', 'y', o, { r: 13, hh: H, rr: 0.5, surf: 'stone' }); body('cs0v', 'y', add(o, [0, H + 1.2, 0]), { r: 2.4, hh: 1.6, rr: 1.1, surf: 'stone', g: 0 }); down(add(o, [0, 6, 0]), [24, 18, 24]);
        ent('volc', 'cs0p', [0, H, 0], { id: 'vo', top: 3.4, of: ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'], fl: 'cx' }); const I = add(o, pol(15.2, 100, 0)); isl('cs0i', I, 1.3, { hh: H }); const z = (n, bid, l, x) => ent('braz', bid, l, Object.assign({ id: 'bz' + n, fl: 'c' + n }, x || {}));
        z(0, 'cs0p', pol(9, 30)); z(1, 'cs0i', [0, H + 0.5, 0]); z(2, 'cs0p', pol(9, 190), { lid: 1 }); z(3, 'cs0p', pol(9, 288), { pair: pre + 'bz4' }); z(4, 'cs0p', pol(9, 316), { pair: pre + 'bz3' });
        body('cs0m', 'y', add(o, pol(14.7, 226, 0)), { r: 1.3, hh: H, rr: 0.35, surf: 'stone', g: 0, mv: [{ t: 'lin', d: r3(mul([-sinD(226 * D), 0, cosD(226 * D)], 5)), T: 8, ph: 0 }] }); z(5, 'cs0m', [0, H + 0.5, 0]); pt('c5', 'cs0p', pol(12.4, 226)); // うごく 小島の ひばち：くる ころに おとす
        isl('cs0j', add(o, pol(15.2, 150, 0)), 1.3, { hh: H }); z(6, 'cs0j', [0, H + 0.5, 0], { lid: 1 }); pt('c6', 'cs0p', pol(12.4, 150));
        pt('c0', 'cs0p', pol(7, 22)); pt('c1', 'cs0p', pol(12.4, 100)); pt('c2', 'cs0p', pol(7, 184)); pt('c3', 'cs0p', pol(8.8, 302)); rt.push({ lure: 'c0', fls: ['c0'] }, { lure: 'c1', fls: ['c1'] }, { lure: 'c2', fls: ['c2'], lid: pre + 'bz2' }, { lure: 'c3', fls: ['c3', 'c4'] }, { lure: 'c5', fls: ['c5'], ship: pre + 'bz5' }, { lure: 'c6', fls: ['c6'], lid: pre + 'bz6' });
        for (let i = 0; i < 8; i++) ent('coin', 'cs0p', pol(5.2, i * 45, H + 1)); ent('crystal', 'cs0p', pol(12, 240, H + 1), { id: 'ccr' }); ent('heart', 'cs0p', pol(11.6, 340, H + 1), {});
        return { entry: { b: 'g3cs0p', l: r3(pol(10.5, 0)) }, rt, end: launch('cs0p', pol(8, 60, H + 0.9), 'cL', 'cx') };
      }

      // ================== d：かじやの 橋（やけた 鉄を ドスンで のばす） ==================
      function placeD() {
        const o = [270, 2, 0], X = (x, y, z) => add(o, [x, y, z]), rt = [], P = 2.4; down(X(20, 6, 0), [34, 18, 26]);
        const bar = (n, x, z, dx, nr, nl, h0, bx) => { body('ds0b' + n, 'b', X(x, -0.45, z), { h: [1.4, 0.45, 1.4], rr: 0.12, surf: 'metal' }); const seg = []; [['r', nr, 1], ['l', nl, -1]].forEach(q => { for (let k = 0; k < q[1]; k++) { const d = mul(dx, P * q[2]); seg.push(body('ds0b' + n + q[0] + k, 'b', add(X(x, -0.42, z), mul(d, k + 1)), { h: r3([dx[0] ? 1.25 : 1.1, 0.38, dx[2] ? 1.25 : 1.1]), rr: 0.1, surf: 'metal', g: 0, gw: { v: 'd' + n + q[0] + k, d: r3(d), T: 0.3, hide: 1 } })); } }); ent('forge', 'ds0b' + n, [0, 0.45, 0], { id: 'fg' + n, seg, v: 'd' + n, nr, nl, dx, h0, both: nl ? 1 : undefined }); if (bx) ent('bello', bx[0], bx[1], { id: 'be' + n, at: pre + 'fg' + n }); };
        isl('ds0a', X(0, -1, 0), 3.6); bar(0, 4.4, 0, [1, 0, 0], 4, 0, 4); isl('ds0c', X(18.8, -1, 0), 3.6); bar(1, 23.2, 0, [1, 0, 0], 5, 0, 2, ['ds0c', [0.6, 1.5, 2.2]]); isl('ds0e', X(40, -1, 0), 3.6); bar(2, 44.4, 0, [0, 0, 1], 5, 3, 0, ['ds0e', [1.2, 1.5, -2.4]]);
        isl('ds0l', X(44.4, -1, -11.6), 2.6); ent('sgate', 'ds0l', [0, 1.4, -0.3], { id: 'dg', fl: 'dg' }); isl('ds0g', X(44.4, -1, 17), 3.8, { gw: { v: 'dg', d: [0, 9, 0], T: 1.4, hide: 1 } });
        const F = (n, side, k, l) => { pt('df' + n + side, 'ds0b' + n, l); rt.push({ forge: pre + 'fg' + n, at: 'df' + n + side, v: 'd' + n + side, n: k, be: n ? pre + 'be' + n : null }); };
        F(0, 'r', 4, [0.2, 0.95, 0]); pt('dc', 'ds0c', [0, 1.5, 0]); rt.push({ to: 'dc', tol: 1.4 }); F(1, 'r', 5, [0.2, 0.95, 0]); pt('de', 'ds0e', [0, 1.5, 0]); rt.push({ to: 'de', tol: 1.4 }); F(2, 'l', 3, [0, 0.95, -0.8]); rt.push({ thump: pre + 'dg', fl: 'dg' }); pt('d2', 'ds0b2', [0, 0.95, 0]); rt.push({ to: 'd2', tol: 0.8 }); F(2, 'r', 5, [0, 0.95, 0.8]);
        coinP([X(8, 1, 0), X(11, 1, 0), X(14, 1, 0), X(27, 1, 0), X(30, 1, 0), X(33, 1, 0), X(44.4, 1, -5), X(44.4, 1, 5), X(44.4, 1, 8), X(44.4, 1, 11)]); body('ds0w', 's', X(29, 3, 10), { r: 2.2, surf: 'stone', gr: 3 }); ent('crystal', null, X(29, 6.2, 10), { id: 'dcr' }); ent('heart', 'ds0e', [-2, 2, 2], {}); isl('ds0z', X(44.4, -0.9, 22.8), 1.9); ent('shard', 'ds0z', [0, 2.2, 0], { id: 's', req: 'dg' }); /* 星の 台は はじめから みえる。道だけが ない */
        return { entry: { b: 'g3ds0a', l: [-1.4, 1.5, 0] }, rt, last: pre + 's' };
      }

      // ================== e：わの 橋（レバーは 2つの わを いっしょに まわす） ==================
      function placeE() {
        const o = [0, 0, 0], rt = [], pol = (r, k, y) => add(o, [r * cosD(k * 60 * D), y, r * sinD(k * 60 * D)]); body('es0p', 'y', add(o, [0, -1, 0]), { r: 17, hh: 1, rr: 0.4, surf: 'lava', g: 0 }); down(add(o, [0, 6, 0]), [28, 16, 28]); isl('es0c', add(o, [0, -0.1, 0]), 2.9); isl('es0a', pol(19, 0, -0.1), 3.5); isl('es0g', pol(19, 2, -0.1), 3.5); isl('es0h', pol(18.4, 4, -0.1), 2.4);
        const v0 = { e1: 3, e2: 2, e3: 2 }; [5.0, 9.2, 13.4].forEach((r, i) => body('es0k' + i, 'b', add(o, [r, 0.45, 0]), { h: [2.05, 0.4, 1.5], rr: 0.25, surf: 'metal', g: 0, mg: { k: 'ring', r: 'e' + (i + 1), c: o, v0: v0['e' + (i + 1)] } }));
        const lev = (n, bid, l, go) => ent('turn', bid, l, { id: 'lv' + n, go, v0 }); lev(0, 'es0a', [1.2, 1.4, -2.3], { e1: 1, e2: 1 }); lev(1, 'es0a', [2.4, 1.4, 0.1], { e2: 1, e3: 1 }); lev(2, 'es0a', [1.2, 1.4, 2.4], { e3: 1 }); lev(3, 'es0c', [1.2, 1.4, -1.5], { e1: 1, e2: 1 }); lev(4, 'es0c', [1.2, 1.4, 1.5], { e3: 1 });
        const W = (n, k) => rt.push({ crank: pre + 'lv' + n, n: k }), across = (list) => list.forEach((q, i) => { pts['ek' + rt.length] = r3(q); rt.push({ to: 'ek' + rt.length, tol: 0.9 }); void i; }); W(0, 3); W(1, 1); W(2, 3); across([pol(15.8, 0, 1.4), pol(13.4, 0, 1.4), pol(9.2, 0, 1.4), pol(5, 0, 1.4), pol(0.4, 0, 1.4)]); W(3, 2); W(4, 2); across([pol(5, 2, 1.4), pol(9.2, 2, 1.4), pol(13.4, 2, 1.4), pol(18.4, 2, 1.4)]);
        coinP([pol(5, 0, 2), pol(9.2, 0, 2), pol(13.4, 0, 2), pol(5, 2, 2), pol(9.2, 2, 2), pol(13.4, 2, 2)]); ent('crystal', 'es0h', [0, 2, 0], { id: 'ecr' }); ent('heart', 'es0c', [-1.6, 2, 0], {});
        // 2つめの わ：レバーは 板の 上。のったまま まわる（外の わは 60度で 止まり、中の わは 180度まで いく）
        const c2 = pol(19, 2, 0), O = add(c2, [-19, 0, 0]), p2 = (r, k, y) => add(O, [r * cosD(k * 60 * D), y - o[1], r * sinD(k * 60 * D)]); body('es0q', 'y', add(O, [0, -1, 0]), { r: 17, hh: 1, rr: 0.4, surf: 'lava', g: 0 }); down(add(O, [0, 6, 0]), [24, 16, 24]); const vv = { f1: 3, f2: 0 }, lim = { f1: [1, 3], f2: [0, 1] };
        [[9.2, 'f1', 1.5], [13.4, 'f2', 1.5]].forEach((q, i) => body('es0m' + i, 'b', add(O, [q[0], 0.45, 0]), { h: [2.05, 0.4, 1.9], rr: 0.25, surf: 'metal', g: 0, mg: { k: 'ring', r: q[1], c: O, v0: vv[q[1]] } })); ent('turn', 'es0m1', [0.7, 0.9, -1.2], { id: 'lv5', go: { f1: -1, f2: 1 }, lim, v0: vv }); ent('turn', 'es0m0', [-0.9, 0.9, -1.2], { id: 'lv6', go: { f1: 1 }, lim, v0: vv });
        body('es0n', 'b', p2(13.4, 3, 0.45), { h: [2.05, 0.4, 1.5], rr: 0.25, surf: 'metal', g: 0 }); isl('es0i', p2(18.6, 3, -0.1), 3.5);
        across([p2(13.6, 0, 1.4)]); W(5, 2); across([p2(9.4, 1, 1.4)]); W(6, 2); across([p2(13.4, 3, 1.4), p2(18, 3, 1.4)]); coinP([p2(13.4, 1, 2), p2(9.2, 2, 2), p2(13.4, 3, 2)]);
        return { entry: { b: 'g3es0a', l: [0, 1.5, 0] }, rt, end: launch('es0i', [-1, 1.9, 0.6], 'eL') };
      }

      // ================== f：どうかせん（板を まわして、火の 道を つなぐ） ==================
      function placeF() {
        const rt = [], o = [95, 4, -10], X = (x, y, z) => add(o, [x, y, z]), W = 3.7; down(X(18, 6, 0), [40, 18, 24]);
        const board = (n, x, rows, R0, F, kegs, fl, req, mate) => { const bid = 'fs0b' + n; body(bid, 'b', X(x, -1, 0), { h: [9.4, 1, rows === 1 ? 3.6 : 7.4], rr: 0.35, surf: 'stone' }); for (const q of F) ent('fuse', bid, [(q[0] - 1) * W, 1.06, (q[1] - (rows - 1) / 2) * W], { id: 'fz' + n + q[0] + q[1], grp: 'F' + n, c: q[0], r: q[1], sh: q[2], r0: q[3], fix: q[4] ? 1 : undefined, req, mate: mate && mate['' + q[0] + q[1]] ? pre + 'fz' + n + mate['' + q[0] + q[1]] : undefined }); ent('ignit', bid, [-2 * W - 0.2, 1.5, (R0 - (rows - 1) / 2) * W], { id: 'ig' + n, grp: 'F' + n, c: 0, r: R0, kegs, kp: kegs.map(k => r3(X(x + 2 * W + 0.2, 0.7, (k[1] - (rows - 1) / 2) * W))), fl, req }); };
        board(0, 0, 1, 0, [[0, 0, 'I', 1], [1, 0, 'I', 1], [2, 0, 'I', 0, 1]], [[3, 0]], 'f1'); for (let i = 0; i < 2; i++) isl('fs0s' + i, X(12.2 + i * 4.6, -1, 0), 1.7, { gw: { v: 'f1', d: [0, 7, 0], T: 0.8 + i * 0.4, hide: 1 } });
        board(1, 29.2, 3, 1, [[0, 0, 'L', 0, 1], [0, 1, 'I', 1], [0, 2, 'L', 2, 1], [1, 0, 'L', 1], [1, 1, 'T', 3], [1, 2, 'L', 0], [2, 0, 'I', 1], [2, 1, 'L', 0, 1], [2, 2, 'I', 0, 1]], [[3, 0], [3, 2]], 'f2');
        const Rt = (n, c, r, k) => rt.push({ fuse: pre + 'fz' + n + c + r, k }); Rt(0, 0, 0, 0); Rt(0, 1, 0, 0); rt.push({ ignite: pre + 'ig0', fl: 'f1' }, { flag: 'f1', v: 1 }); ['fs0s0', 'fs0s1'].forEach((q, i) => { pt('fj' + i, q, [0, 1.5, 0]); rt.push({ to: 'fj' + i, j: 4.4, tol: 0.9, land: 1 }); }); pt('fj2', 'fs0b1', [-8.2, 1.5, 0]); rt.push({ to: 'fj2', j: 3.6, tol: 1.2, land: 1 }); Rt(1, 0, 1, 0); Rt(1, 1, 1, 2); Rt(1, 1, 0, 0); Rt(1, 2, 0, 0); Rt(1, 1, 2, 3); rt.push({ ignite: pre + 'ig1', fl: 'f2' });
        // 3まいめ：おなじ 色の 板は 2まい いっしょに まわる
        for (let i = 0; i < 2; i++) isl('fs0u' + i, X(41.4 + i * 4.6, -1, 0), 1.7, { gw: { v: 'f2', d: [0, 7, 0], T: 0.8 + i * 0.4, hide: 1 } });
        board(2, 58.4, 3, 0, [[0, 0, 'L', 2], [0, 1, 'I', 0], [0, 2, 'L', 1], [1, 0, 'I', 0, 1], [1, 1, 'L', 1], [1, 2, 'I', 0], [2, 0, 'L', 0, 1], [2, 1, 'L', 2], [2, 2, 'L', 2, 1]], [[3, 1]], 'f3', undefined, { '00': '01', '01': '00', '02': '12', '12': '02', 11: '21', 21: '11' });
        ['fs0u0', 'fs0u1'].forEach((q, i) => { pt('fk' + i, q, [0, 1.5, 0]); }); pt('fk2', 'fs0b2', [-8.2, 1.5, 0]); rt.push({ flag: 'f2', v: 1 }); pt('fk9', 'fs0b1', [8.4, 1.5, 0]); rt.push({ to: 'fk9', tol: 1 }); ['fk0', 'fk1', 'fk2'].forEach(k => rt.push({ to: k, j: k === 'fk2' ? 3.6 : 4.4, tol: 1, land: 1 })); Rt(2, 0, 0, 1); Rt(2, 0, 2, 3); Rt(2, 2, 1, 0); rt.push({ ignite: pre + 'ig2', fl: 'f3' });
        coinP([X(-3.6, 1, 2.4), X(0, 1, 2.4), X(3.6, 1, 2.4), X(12.2, 1.2, 0), X(16.8, 1.2, 0), X(29.2, 1, 6), X(25, 1, -6), X(33, 1, -6)]); ent('crystal', 'fs0b1', [0, 2, -6.4], { id: 'fcr' }); foe('fs0b1', [5.4, 1.6, 0], { flat: 1, c: [5.4, 1.6, 1.4], w: 0.9 });
        return { entry: { b: 'g3fs0b0', l: [-6, 1.5, 1.6] }, rt, end: launch('fs0b2', [8.2, 1.9, 3.6], 'fL', 'f3') };
      }

      // ================== g：火を けす 星（となりの 火も いっしょに かわる） ==================
      function placeG() {
        const P = 'gs0p', rt = []; body(P, 's', [190, 0, 10], { r: 10.5, surf: 'stone' }); const A = [[42, 335], [48, 20], [42, 65]], C = [0, 1, 2, 3, 4].map(i => [-26 + (i % 2) * 8, 20 + i * 72]);
        A.forEach((q, i) => ent('glare', P, ll(P, q[0], q[1], 0.5), { id: 'ga' + i, grp: 'A', fl: 'g1', ln: (i === 1 ? [0, 2] : [1]).map(k => pre + 'ga' + k) })); C.forEach((q, i) => ent('glare', P, ll(P, q[0], q[1], 0.5), { id: 'gb' + i, grp: 'B', fl: 'g2', ln: [(i + 1) % 5, (i + 4) % 5].map(k => pre + 'gb' + k), req: 'g1' }));
        const Cc = [0, 1, 2, 3, 4, 5].map(i => [-62, 40 + i * 60]); Cc.forEach((q, i) => ent('glare', P, ll(P, q[0], q[1], 0.5), { id: 'gc' + i, grp: 'C', fl: 'g3', ln: [pre + 'gc' + (i + 1) % 6], req: 'g2', off0: i % 3 ? 1 : undefined })); // さいご：じぶんと 右どなりだけ。もえて いるのは むかいあう 2つだけ。3かい かかる
        rt.push({ snuff: pre + 'ga1', fl: 'g1' }); [0, 1, 2, 3, 4].forEach(i => rt.push({ snuff: pre + 'gb' + i, fl: 'g2', once: 1 })); rt.push({ snuff: pre + 'gc0', fl: 'g3', once: 1 }, { snuff: pre + 'gc1', fl: 'g3', once: 1 }, { snuff: pre + 'gc2', fl: 'g3', once: 1 }); coins(P, [[10, 40], [10, 130], [10, 220], [10, 310], [-60, 60], [-60, 240]]); ent('crystal', P, ll(P, -88, 0, 1), { id: 'gcr' }); ent('heart', P, ll(P, 5, 180, 1), {}); foe(P, ll(P, 8, 90, 0.6), { w: 0.3 }); foe(P, ll(P, 12, 260, 0.6), { w: -0.3 });
        return { entry: { b: 'g3gs0p', l: r3(ll(P, 74, 200, 0.5)) }, rt, end: launch(P, ll(P, 12, 0, 0.9), 'gL', 'g3') };
      }

      // ================== h：ねつ気きゅう（高さで 風の むきが かわる） ==================
      function placeH() {
        const o = [280, 6, -20], X = (x, y, z) => add(o, [x, y, z]), rt = []; down(X(12, 2, 9), [34, 34, 30]); isl('hs0a', X(0, -1, 0), 3.4); isl('hs0g', X(28, 4, 23), 4.6); body('hs0b', 'y', X(5.6, -0.3, 0), { r: 1.9, hh: 0.3, rr: 0.15, surf: 'board', mg: { k: 'bal' }, gr: 4 }); body('hs0z', 's', X(12, -26, 8), { r: 2.5, surf: 'lava', gr: 50 });
        ent('burn', 'hs0a', [0, 1.2, 0], { id: 'bn', bal: 'g3hs0b', y0: o[1], band: [{ top: -2.4, w: [0, 0, -4.4] }, { top: 4, w: [4.6, 0, 0] }, { top: 10, w: [0, 0, 4.4] }, { top: 99, w: [-4.6, 0, 0] }], box: [X(-8, -9.4, -8), X(30, 16, 26)], solid: ['g3hs0a', 'g3hs0g'] });
        const Hp = [[24, 2, 0], [27, 8, 15], [4, 13.6, 18], [8, 2.4, 23], [28.6, -3, 9]]; Hp.forEach((q, i) => ent('hoop', null, X(...q), { id: 'hp' + i, fl: 'h' + i, req: i ? 'h' + (i - 1) : undefined, last: i === 4 ? 'hx' : undefined, ax: i === 1 || i === 4 ? [0, 0, 1] : [1, 0, 0] })); pt('ha', 'hs0b', [0, 0.8, 0]); rt.push({ to: 'ha', tol: 0.9, j: 2.2 }, { fly3: [[1, 0, 24, 1], [6.6, 2, 15, 1], [12.2, 0, 4, -1], [0.2, 0, 20, 1], [-4.6, 2, 4, -1], [7.4, 2, 20, 1]], o, on: 'g3hs0b', dock: 'g3hs0g', max: 6000 });
        coinP([X(12, 2, 0), X(16, 2, 0), X(20, 2, 0), X(24, 8, 6), X(24, 8, 10), X(18, 14.6, 17), X(14, 14.6, 17), X(10, 14.6, 17)]); ent('crystal', null, X(12, 9.4, 21), { id: 'hcr' }); ent('shard', 'hs0g', [2.4, 2.4, 1.8], { id: 's', req: 'hx' }); for (let i = 0; i < 5; i++) ent('coin', 'hs0g', [2.6 * cosD(i * 1.25), 2, 2.6 * sinD(i * 1.25)]);
        return { entry: { b: 'g3hs0a', l: [-1.4, 1.5, 0] }, rt, last: pre + 's' };
      }

      // ================== i：たおれる 柱（けった むこうへ たおれて 橋に なる） ==================
      function placeI() {
        const o = [0, 0, 0], X = (x, y, z) => add(o, [x, y, z]), rt = [], H = 4.8, len = 9.6; down(X(28, 6, 28), [48, 18, 48]); const pil = (n, x, z, ok, w, fl) => { const h = X(x, -0.5, z); body('is0p' + n, 'b', add(h, [0, H, 0]), { h: [0.85, H, 0.85], rr: 0.3, surf: 'ruin', g: 0, mg: { k: 'pil', e: pre + 'pi' + n, o: r3(h) } }); ent('pil', null, X(x, 1, z), { id: 'pi' + n, ok, len, fl }); if (!w) return; pts['ip' + n] = r3(X(x - w[0] * 1.9, 0.6, z - w[1] * 1.9)); rt.push({ tip: pre + 'pi' + n, at: 'ip' + n, d: w }); };
        const go = (k, x, z) => { pts['ig' + k] = r3(X(x, 0.8, z)); rt.push({ to: 'ig' + k, tol: 1.0 }); };
        isl('is0a', X(0, -1, 0), 3.6); isl('is0b', X(15.6, -1, 0), 3.4); isl('is0c', X(15.6, -1, 15.4), 3.4); isl('is0k', X(28.4, -1, 15.4), 1.7); isl('is0d', X(41, -1, 15.4), 3.4); isl('is0j', X(56, -1, 15.4), 3.2); isl('is0g', X(56, -1, 28.4), 3.8); isl('is0m', X(56, -1, 2.6), 2.4); isl('is0n', X(56, -1, 44), 3.4); isl('is0o', X(43.2, -1, 44), 3.4); isl('is0r', X(30.6, -1, 44), 1.7); isl('is0s', X(20.4, -1, 44), 1.7); isl('is0t', X(7.6, -1, 44), 3.6); isl('is0u', X(43.2, -1, 57), 2.4); hot(X(43.2, 1.4, 57), [2.6, 2.4, 2.6]);
        pil(0, 3.0, 0, [[1, 0]], [1, 0]); go(0, 8, 0); go(1, 14.6, 0); pil(1, 15.6, 2.8, [[0, 1]], [0, 1]); go(2, 15.6, 8); go(3, 15.6, 14.4); pil(2, 18.4, 15.4, [[1, 0]], [1, 0]); pil(3, 28.2, 15.4, [[1, 0]], null, 'i3'); // 2ほん つづけて：むこうの 柱は 手が とどかない
        rt.push({ flag: 'i3' }, { wait: 40 }); go(4, 23, 15.4); go(5, 33, 15.4); go(6, 40, 15.4); pil(4, 43.8, 15.4, [[1, 0]], [1, 0]); go(7, 49, 15.4); go(8, 54.2, 14.0); pil(5, 56, 15.4, [[0, 1], [0, -1]], [0, 1]); go(9, 56, 20); go(10, 56, 27.4); pil(6, 56, 31.2, [[0, 1]], [0, 1]); go(11, 56, 37); go(12, 56, 43); pil(7, 53.2, 44, [[-1, 0]], [-1, 0]); go(13, 48, 44); go(14, 44.6, 44); pil(9, 30.4, 44, [[-1, 0]], null); pil(10, 20.2, 44, [[-1, 0]], null, 'i10'); pil(11, 43.2, 46.8, [[0, 1]], null); pil(8, 40.4, 44, [[-1, 0]], [-1, 0]); rt.push({ flag: 'i10' }, { wait: 40 }); [35, 26, 15, 8].forEach((x, k) => go(15 + k, x, 44)); // さいごは 3ほん つづけて
        coinP([X(6, 1.4, 0), X(9, 1.4, 0), X(15.6, 1.4, 7), X(15.6, 1.4, 10), X(23, 1.4, 15.4), X(33, 1.4, 15.4), X(48, 1.4, 15.4), X(56, 1.4, 21)]); ent('heart', 'is0m', [0, 2, 0], {}); ent('crystal', 'is0u', [0, 2, 0], { id: 'icr' }); ent('heart', 'is0d', [0, 2, -2.2], {});
        return { entry: { b: 'g3is0a', l: [-1.6, 1.5, 0] }, rt, end: launch('is0t', [-1.6, 1.9, 0], 'iL') };
      }

      // ================== j：シーソー（むきを きめて、ドスンで 岩を とばす） ==================
      function placeJ() {
        const o = [110, 4, 10], rt = [], G = 9; body('js0p', 'y', add(o, [0, -1, 0]), { r: 9.6, hh: 1, rr: 0.4, surf: 'stone' }); down(add(o, [0, 6, 0]), [26, 18, 26]); const A = [-4, 1.3, 0], C = [5, 1.3, 0], at = (c, k) => add(c, mul(dir8(k), G)); ent('cata', 'js0p', A, { id: 'ca', r0: 5, rng: G }); ent('cata', 'js0p', C, { id: 'cb', r0: 6, rng: G, empty: 1 }); const E3 = [-1.36, 1.3, 6.36]; ent('cata', 'js0p', E3, { id: 'cc', r0: 5, rng: G, empty: 1 });
        const tg = (n, p, x) => { body('js0t' + n, 'y', add(o, [p[0], -2.2, p[2]]), { r: 1.7, hh: 0.8, rr: 0.3, surf: 'stone', g: 0, mv: x ? [{ t: 'lin', d: r3(mul(x.d, 2)), T: x.T, ph: 0 }] : [] }); ent('mark2', 'js0t' + n, [0, 1.6, 0], { id: 'mk' + n, fl: 'j' + n, rad: 2.3 }); };
        tg(0, at(A, 6)); tg(1, at(C, 7)); { const p = at(C, 1), d = [-2.6, 0, 2.6]; tg(2, add(p, mul(d, -1)), { d, T: 5.2 }); } tg(3, at(E3, 2)); tg(5, at(C, 0)); tg(6, at(E3, 1)); { const p = at(E3, 3), d = [2.4, 0, 2.4]; tg(4, add(p, mul(d, -1)), { d, T: 5.2 }); } ent('all', 'js0p', [0, 6, 0], { of: ['j0', 'j1', 'j2', 'j3', 'j4', 'j5', 'j6'], fl: 'jx' });
        rt.push({ aimc: pre + 'ca', k: 6 }, { sling: pre + 'ca', fl: 'j0' }, { aimc: pre + 'ca', k: 0 }, { aimc: pre + 'cb', k: 7 }, { sling: pre + 'ca', fl: 'j1' }, { aimc: pre + 'cb', k: 1 }, { sling: pre + 'ca', fl: 'j2', lead: pre + 'mk2', by: pre + 'cb' }, { aimc: pre + 'cc', k: 2 }, { aimc: pre + 'cb', k: 3 }, { sling: pre + 'ca', fl: 'j3' }, { aimc: pre + 'cc', k: 1 }, { sling: pre + 'ca', fl: 'j6' }, { aimc: pre + 'cc', k: 3 }, { sling: pre + 'ca', fl: 'j4', lead: pre + 'mk4', by: pre + 'cc', hops: 3 }, { aimc: pre + 'cb', k: 0 }, { sling: pre + 'ca', fl: 'j5' });
        for (let i = 0; i < 6; i++) ent('coin', 'js0p', [7.6 * cosD(i * 1.047), 2, 7.6 * sinD(i * 1.047)]); ent('heart', 'js0p', [0, 2, -6], {}); ent('crystal', 'js0p', [0.5, 2, -8], { id: 'jcr' }); foe('js0p', [0, 1.6, -4.4], { flat: 1, c: [0, 1.6, -5.6], w: 0.8 }); vent('js0p', [0.5, 1.4, -6.6]);
        return { entry: { b: 'g3js0p', l: [-7.6, 1.5, 2] }, rt, end: launch('js0p', [0.5, 1.9, 0], 'jL', 'jx') };
      }

      // ================== k：かまの 底へ（冷たい ふたを えらんで ドスン） ==================
      function placeK() {
        const o = [200, 40, -10], rt = [], X = (x, y, z) => add(o, [x, y, z]), Y = 6.2, Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], F = [[1, 0, 1, 1], [1, 1, 1, 0], [0, 1, 1, 1], 1.7, 1.25, [1, 1, 1, 1, 1, 1, 1, 1, 0], 1.5, 1.2, [1, 1, 0, 1, 1, 1, 1, 1, 1], 1.3, [1, 1, 1, 1, 1, 1, 0, 1, 1], 1.1, 1.4]; down(X(0, -37, 0), [14, 53, 14]);
        const N9 = []; for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) N9.push([x, z]);
        F.forEach((f, n) => { const ids = [], big = n >= 5, Qs = big ? N9 : Q, w = big ? 2.9 : 2.3, sp = big ? 2.95 : 2.3, R = big ? 4.75 : 4.95; Qs.forEach((q, i) => { const id = 'ks0f' + n + i, v = 'k' + n + i; body(id, 'b', X(q[0] * sp, -Y * n - 0.4, q[1] * sp), { h: big ? [1.44, 0.4, 1.44] : [2.22, 0.4, 2.22], rr: 0.15, surf: 'metal', lite: 1, gw: { v, a: 1, b: 0, d: [0, 2.4, 0], T: 0.3, hide: 1 } }); const e = { id: 'li' + n + i, tb: 'g3' + id, fl: v }; if (Array.isArray(f)) e.hot = f[i]; else Object.assign(e, { hot: (i * (n % 2 ? 1 : big ? 2 : 3)) % (big ? 5 : 4), cyc: f, mod: big ? 5 : 4 }); ent('lid', id, [0, 0.42, 0], e); ids.push(pre + 'li' + n + i); }); void w; [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach((w, i) => body('ks0r' + n + i, 'b', X(w[0] * R, -Y * n - 0.1, w[1] * R), { h: w[0] ? [0.35, 0.65, 5.1] : [5.1, 0.65, 0.35], rr: 0.2, surf: 'ruin', lite: 1, g: 0 })); rt.push({ lid: ids }); });
        isl('ks0g', X(0, -Y * F.length - 1, 0), 6.4); ent('crystal', 'ks0g', [0, 2, -4.6], { id: 'kcr' }); ent('heart', 'ks0g', [-4, 2, 0], {}); coinP([1, 2, 3, 4, 6, 7].map(n => X(n % 2 ? 3.4 : -3.4, -Y * n + 1, 3.4))); /* 底：星は 鉄の 箱の なか。箱を くだけるのは ドリルだけ */ const kl = [3.6, 1.9, 2]; ent('crate', 'ks0g', [-1.6, 1.9, 3.6], { id: 'kdr', drop: 'drill' }); for (let q = 0; q < 3; q++) for (let i = 0; i < 6; i++) ent('crate', 'ks0g', [kl[0] + 1.7 * cosD(i * 60 * D), 1.7 + q * 1.4, kl[2] + 1.7 * sinD(i * 60 * D)], { id: 'kir' + q + i, iron: 1 }); rt.push(pre + 'kdr'); return { entry: { b: 'g3ks0f00', l: [0.9, 0.9, 0.9] }, rt, end: launch('ks0g', [3.6, 1.9, 2], 'kL') };
      }

      // ================== l：ろうそくの えんとつ（とけて 低くなる ろうそく。ちょうどの 高さで ふき消す） ==================
      function placeL() {
        const o = [150, 24, -90], X = (x, y, z) => add(o, [x, y, z]), rt = []; down(X(32, -10, 0), [40, 38, 16]); body('ls0p', 'b', X(27, -35, 0), { h: [36, 1, 12], rr: 0.4, surf: 'lava', g: 0 }); isl('ls0a', X(0, -1, 0), 3.2);
        // まど：ゆかの 上 3.6 から うえは えんとつ。上からは 入れない
        const win = (n, x, y, z, top, gw) => { isl('ls0w' + n, X(x, y - 1, z), 3, gw); const hh = (top - y - 3.8) / 2; body('ls0t' + n, 'y', X(x, y + 3.8 + hh, z), { r: 2.6, hh, rr: 0.4, surf: 'ruin', g: 0 }); }, wax = (n, x, y, max, home, x2) => { const H = (y + 34.4) / 2; body('ls0c' + n, 'y', X(x, y - H, 0), { r: 1.75, hh: H, rr: 0.3, surf: 'chalk', g: 0, mg: { k: 'wax', e: pre + 'wk' + n } }); ent('wick', 'ls0c' + n, [0, H + 0.1, 0], Object.assign({ id: 'wk' + n, max, home: 'g3' + home }, x2 || {})); };
        wax(0, 6.4, 0, 9, 'ls0a'); win(0, 12.8, -6, 0, 4); wax(1, 19.2, -6, 12, 'ls0w0'); win(1, 19.2, -9.4, 6.4, 0); win(2, 25.6, -14.4, 0, -2, { gw: { v: 'lg', d: [0, 6, 0], T: 0.9, hide: 1 } }); ent('sgate', 'ls0w1', [0, 1.4, 0.6], { id: 'lg', fl: 'lg' }); wax(2, 32, -14.4, 11, 'ls0w2', { auto: 1.5 }); win(3, 38.4, -22, 0, -10); wax(3, 44.8, -22, 10, 'ls0w3', { auto: 0.9 }); win(4, 51.2, -25.2, 0, -15); win(5, 44.8, -28.6, 6.4, -18, { gw: { v: 'lh', d: [0, 5, 0], T: 0.9, hide: 1 } }); ent('sgate', 'ls0w4', [0, 1.4, 0.6], { id: 'lh', fl: 'lh' }); /* さいごは 横の まど。その おくに 星 */ isl('ls0y', X(44.8, -29.4, 12.0), 2); isl('ls0x', X(32, -19.6, -6.2), 1.8); ent('crystal', 'ls0x', [0, 2, 0], { id: 'lcr' });
        const st = (n, y, w) => { pt('lc' + n, 'ls0c' + n, [0, B['g3ls0c' + n].hh + 0.5, 0]); pt('lw' + w, 'ls0w' + w, [0, 1.5, 0]); rt.push({ to: 'lc' + n, j: 4.6, tol: 0.8, land: 1 }, { wax: pre + 'wk' + n, y: o[1] + y }, { to: 'lw' + w, j: 4.6, tol: 1.2, land: 1, max: 900 }); }; st(0, -6, 0); st(1, -9.4, 1); rt.push({ thump: pre + 'lg', fl: 'lg' }); st(1, -14.4, 2); st(2, -22, 3); st(3, -25.2, 4); rt.push({ thump: pre + 'lh', fl: 'lh' }); st(3, -28.6, 5); coinP([X(12.8, -4.6, 0), X(25.6, -13, 0), X(6.4, 1.6, 0), X(19.2, -4.4, 0)]); foe('ls0w2', [1.8, 1.8, 0], { flat: 1, c: [0, 1.8, 0], w: 0.7 }, 'flier');
        return { entry: { b: 'g3ls0a', l: [-1.2, 1.5, 0] }, rt, end: launch('ls0y', [0, 1.9, 0], 'lL') };
      }

      // ================== z：グツグツおうさま（柱を たおして あてる） ==================
      function placeZ() {
        const c = [290, 0, 0], R = 12.5, P = 'zs0p', rt = []; body(P, 's', c, { r: R, surf: 'stone' }); const Q = [0, 1, 2, 3, 4, 5].map(i => [i % 2 ? 27 : -27, i * 60 + 10]);
        Q.forEach((q, i) => { const n = dir(q[0], q[1]), h = add(c, mul(n, R - 0.1)); body('zs0q' + i, 'y', add(h, mul(n, 2.6)), { r: 0.85, hh: 2.6, rr: 0.3, surf: 'ruin', g: 0, rot: rotN(q[0], q[1]), mg: { k: 'pil', e: pre + 'zp' + i, o: r3(h), n: r3(n) } }); ent('pil', P, mul(n, R + 0.7), { id: 'zp' + i, boss: 1, len: 5.2, back: 6 }); });
        ent('boss', P, mul([0, 1, 0], R), { id: 'boss', rad: 1.7, hp: 3, spd: 0.34, peg: 1, tip: 1, cam: 1, gap: 0.4, layers: [2, 3, 3], rs: 11, stun: 7, dblAt: 1 }); ent('heart', P, ll(P, -86, 0, 1), {}); ent('heart', P, ll(P, 62, 160, 1), {}); ent('heart', P, ll(P, 0, 280, 1), {}); coins(P, [[0, 40], [0, 130], [0, 220], [0, 310]]);
        rt.push({ boss: 1, max: 16000 }); b.ent('shard', 'g3' + P, r3(mul(nrm([0.2, 1, 0.1]), R + 1)), { m: [mid], id: 's3', req: 'boss' }); foe(P, ll(P, 0, 60, 0.6), { w: 0.3 }); return { entry: { b: 'g3' + P, l: r3(mul(nrm([-0.6, -0.7, 0.4]), R + 0.5)) }, rt, last: 's3' };
      }

      // ================== p・w・s：かくれルミ ==================
      function placeP() {
        const o = [0, 0, 0], H = 1, rt = [], n = 5; isl('ps0p', o, 8.8); down(add(o, [0, 6, 0]), [20, 16, 20]); const pots = []; for (let i = 0; i < n; i++) { ent('pot', 'ps0p', [4.4, H + 0.7, 0], { id: 'po' + i }); pots.push(pre + 'po' + i); }
        ent('potm', 'ps0p', [0, H, 0], { id: 'pm', pots, rad: 4.6, a0: 0.5, fl: 'p1', rounds: [{ n: 3, k: 4, T: 0.75 }, { n: 4, k: 6, T: 0.66 }, { n: 4, k: 10, T: 0.58 }, { n: 5, k: 13, T: 0.54 }, { n: 5, k: 18, T: 0.48 }] }); [1, 2, 3, 4, 5].forEach(k => rt.push({ potpick: pre + 'pm', n: k })); ent('lumi', 'ps0p', [0, H + 1.2, 0], { id: 'lu1', n2: 0, req: 'p1' }); rt.push(pre + 'lu1'); for (let i = 0; i < 6; i++) ent('coin', 'ps0p', [7.8 * cosD(i * 1.047), H + 1, 7.8 * sinD(i * 1.047)]);
        return { entry: { b: 'g3ps0p', l: [-7, H + 0.5, 0] }, rt, end: launch('ps0p', [6.4, H + 0.9, 0], 'pL', 'lumi0') };
      }
      function placeW() {
        const P = 'ws0p', rt = []; body(P, 's', [90, 0, 0], { r: 12, surf: 'stone' }); [[-4, 60], [-38, 205], [34, 285], [-10, 110], [46, 60], [-20, 350], [20, 180], [-30, 60]].forEach((q, i) => { ent('warm', P, ll(P, q[0], q[1], 0.4), { id: 'wm' + i, k0: i, fl: 'w' + i, pv: i ? 'w' + (i - 1) : undefined, last: i === 7 ? 'wx' : undefined, run: i === 5 || i === 6 ? [0, i === 5 ? 1 : -1, 0] : undefined }); rt.push({ seek: pre + 'wm' + i, fl: 'w' + i }); }); [[20, 20], [-20, 120], [10, 170], [50, 210], [-60, 300], [15, 330], [-30, 20]].forEach((q, i) => body('ws0r' + i, 's', add([90, 0, 0], mul(dir(q[0], q[1]), 12.2)), { r: 0.9 + (i % 3) * 0.25, surf: 'stone', g: 0 }));
        ent('lumi', P, ll(P, -30, 60, 1.4), { id: 'lu2', n2: 1, req: 'wx' }); rt.push(pre + 'lu2'); foe(P, ll(P, 0, 140, 0.6), { w: 0.3 }); foe(P, ll(P, -20, 330, 0.6), { w: -0.25 }); coins(P, [[60, 90], [60, 200], [-70, 0], [-70, 180]]); ent('crystal', P, ll(P, -86, 90, 1), { id: 'wcr' }); ent('heart', P, ll(P, 0, 240, 1), {});
        return { entry: { b: 'g3ws0p', l: r3(ll(P, 80, 0, 0.5)) }, rt, end: launch(P, ll(P, 70, 285, 0.9), 'wL', 'lumi1') };
      }
      function placeS() {
        const P = 'ss0p', rt = [], N = 24; body(P, 's', [180, 0, 0], { r: 10.5, surf: 'stone' }); for (let i = 0; i < N; i++) { ent('spk', P, ll(P, [34, 4, -30, 10][i % 4], i * 68 + 20, 0.9), { id: 'sk' + i, req: i < 7 ? undefined : 'sy' }); rt.push({ gather: pre + 'sk' + i }); }
        ent('snake', P, ll(P, 0, 0, 12), { id: 'sn', gn: N, g2: 7, fl2: 'sy', fl: 'sx' }); ent('lumi', P, ll(P, 60, 300, 1.3), { id: 'lu3', n2: 2, req: 'sx' }); foe(P, ll(P, -58, 60, 0.6), { w: 0.4 }); ent('crystal', P, ll(P, -86, 0, 1), { id: 'scr' }); ent('heart', P, ll(P, 60, 120, 1), {});
        return { entry: { b: 'g3ss0p', l: r3(ll(P, 78, 0, 0.5)) }, rt, last: pre + 'lu3' };
      }

      // ---------- 場所を 道に つなぐ ----------
      function trip(id, stops, meta, secret) {
        mid = id; pre = id; pts = {}; const made = stops.map(f => f()), route = [], legs = []; let xr = null;
        made.forEach((q, i) => {
          if (i) { b.ent('cp', q.entry.b, q.entry.l.map(v => v * 0.999), { m: [id], id: id + 'cp' + i }); route.push({ wait: 30 }); } legs.push({ i: route.length, st: q.entry }); route.push(...q.rt); if (secret && secret.after === i) xr = route.slice();
          if (i < made.length - 1) { const e = b.d.ents.find(x => x.id === q.end), nx = made[i + 1].entry; Object.assign(e, { mode: 'star', T: 2.6, arc: 14, lane: 1, to: { b: nx.b, l: nx.l.slice(), lift: 1.5 } }); route.push({ to: q.end, launch: 1 }); }
          else if (q.last) route.push(q.last);
        });
        const hunt = meta.kind === 'hunt', st = made[0].entry; b.mission(Object.assign({ id, rev: 3, redo: 1, soft: 1, start: { b: st.b, l: st.l, fw: [0, 0, 1] }, shard: hunt ? undefined : id + 's', lumi: hunt ? 3 : undefined, pts, route, legs, long: hunt ? 0 : 1, par: 200 }, meta));
        if (secret) { const srt = [], T0 = secret.id, o = secret.o; WORLDS.secret({ b, T: T0, k: 2, num: 903, mid: id, M: [id], ent: (k, bi, l, e) => b.ent(k, bi, l, Object.assign({ m: [id] }, e || {})), pts, rt: srt, pl: secret.pl, PP: (x, y, z) => [o[0] + x, o[1] + y, o[2] + z] }, secret); (b.d.extra = b.d.extra || []).push({ id: secret.id, as: id, redo: 1, rev: 3, kind: 'secret', name: secret.name, desc: secret.desc, hint: secret.hint, start: { b: st.b, l: st.l, fw: [0, 0, 1] }, shard: secret.id + 's', pts, route: xr.concat([{ wait: 30 }], srt), par: 140, long: 0, mech: ['secret'], goal: 'secret' }); }
      }
      trip('g3m1', [placeA, placeB, placeC, placeD], { mech: ['coolrock', 'steamlink', 'firelure', 'forge'], goal: 'cross', name: T('ようがんの ぐるぐる', 'Stepping Stones'), desc: T('水玉で ようがんを 冷やして 岩に。火の玉を さそい、やけた 鉄を のばして 橋を かけよう', 'Cool the lava into rocks, lure falling fire, and hammer hot iron into a bridge.') });
      trip('g3m2', [placeE, placeF, placeG, placeH], { mech: ['ringbridge', 'fuse', 'snuff', 'balloon'], goal: 'dark', name: T('ふわふわ 気球の たび', 'Balloon Flight'), desc: T('わの 橋を そろえ、どうかせんを つなぎ、火を けす。さいごは 高さで 風を えらぶ 気球へ', 'Line up ring bridges, join a fuse, put out the torches, then fly a balloon by picking the wind at each height.') },
        { id: 'g3x1', after: 2, pl: 'g3gs0p', o: [190, 0, 10], trig: 'bell', dz: -80, sec: { k: 'firefly' }, name: T('ひの とどかない 道', 'The Path Past the Fire'), desc: T('たいまつの 星の 空に、小さな ベルが ういている', 'A small bell floats above the torch planet.'), hint: T('木の実を ひろって、空の ベルへ', 'Pick up the nut and throw it at the bell in the sky') });
      trip('g3m3', [placeI, placeJ, placeL, placeK, placeZ], { kind: 'boss', shard: 's3', mech: ['topple', 'catapult', 'candle', 'lids', 'pillarking'], goal: 'boss', name: T('ボス グツグツおうさま', 'Boss: King Simmer'), desc: T('柱を たおして 橋に、シーソーで 岩を とばし、かまの 底へ。王さまには 柱を たおして あてよう。3かい！', 'Topple pillars into bridges, fling boulders, dig down into the kiln, then drop pillars on the king. 3 hits!'), par: 240 });
      trip('g3hunt', [placeP, placeW, placeS], { kind: 'hunt', mech: ['pots', 'warmcold', 'embertail'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('つぼの かくれんぼ、あつい さむい、ひのこの しっぽ。3つの あそびで 3びきの ルミを みつけよう', 'Follow the shuffling pots, dig where it is warm, and gather a tail of sparks to find 3 hidden Lumi.'), par: 150 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesLava = api;
})(typeof window !== 'undefined' ? window : globalThis);
