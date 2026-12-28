// ぐるぐる星わたり：g18 うらおもて かるたの しまの 場所。window.GalaxyPlacesKaruta
// ---------------------------------------------------------------------------------
// テーマは「うらと おもて」。設計は docs/galaxy-stage-plan.md。
//   m1 とぶと かわる 道：a おなじ 絵を 2まい / b とぶと 入れかわる ます目 / c 紙を おる
//   m2 かるたの 塔：d 季節の 庭 / e ふくわらい / f 絵本の ページ
//   m3 ボス：g うらから おす 板 / h よみふだ / z しょうぐんの めんこ
//   m4 すいせい：j うらがえりの 波
//   hunt：k かさなった 札 / l すかし紙 / m うらの しるしで つながる 札
//   x1（m2 から）：ふくわらいの たたみ
// 体（bodies）の id は 'g18' + 場所の 文字 + 's0' + 名前。しかけは karuta.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help;
    function build() {
      const b = Builder('g18', T('うらおもて かるたの しま', 'Flipside Isles'), 'karuta', { n1: [0.55, 0.16, 0.24], n2: [0.98, 0.80, 0.52], band: [0.4, 0.8, 0.3], sun: [0.55, 0.5, -0.6], sunc: [1, 0.92, 0.78], stars: 0.15 });
      b.d.deco = [{ dir: [0.6, 0.2, -0.75], r: 40, col: [0.95, 0.45, 0.4], ring: 0 }, { dir: [-0.7, 0.3, -0.5], r: 18, col: [0.4, 0.55, 0.95] }];
      const K = WORLDS.kit({ b, g: 'g18', dir, rev: 3, surf: 'paper' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]);
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.3, surf: 'paper' }, o || {})), gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2, { surf: 'cardr' }); ent('crystal', id, [0, 2, 0], { id: L }); };
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { surf: i % 2 ? 'cardb' : 'cardr', gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); };
      const chain = (X, rt, L, sites) => { let x = 0; sites.forEach((s, i) => { const k = 'abcd'[i], cx = x + s.hx; slab(L + 's0' + k, X, cx, 0, 0, s.hx, s.hz); if (i) { pt(L + 'i' + k, L + 's0' + k, [-s.hx + 1.5, 1.3, 0]); hop(rt, L + 'i' + k, 5, 1.3); cp(L + 's0' + k, [-s.hx + 1.3, 1.3, 2.4], L + 'c' + k); } s.f(k, cx); x = cx + s.hx; if (i < sites.length - 1) { steps(X, rt, L, 'uvw'[i], [x + 2.5, x + 7.1], 0, 0, L + k); coinP([X(x + 2.5, 1.9, 0), X(x + 7.1, 1.9, 0)]); x += 9.6; } }); return x; };

      // ================== a：おなじ 絵を 2まい ==================
      function placeA() {
        const X = at([0, 0, 0]), rt = [], g = (nx, nz) => { const o = []; for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) o.push([(x - (nx - 1) / 2) * 3.2, (z - (nz - 1) / 2) * 3.4]); return o; }; down(X(34, 8, 0), [58, 24, 24]);
        const site = (nx, nz, k, sw) => ({ hx: nx * 1.6 + 3, hz: nz * 1.7 + 1.4, f: (n, x) => { ent('cpr', null, X(x, 1, 0), { id: 'cp' + n, o: r3(X(x + 0.6, 0, 0)), c: g(nx, nz), im: k, sw, fl: 'a' + n }); rt.push({ pairs: K.pre + 'cp' + n, fl: 'a' + n, max: 7200 }); } });
        chain(X, rt, 'a', [site(3, 2, [0, 1, 2, 1, 2, 0], 0), site(3, 3, [3, 0, 1, 2, -1, 3, 1, 2, 0], 0), site(4, 2, [0, 2, 4, 1, 1, 0, 2, 4], 1)]);
        gem('as0x', X, 20, 0, -13, 'acr'); ent('heart', 'as0c', [-7.6, 1.8, -3.6], {}); return { entry: { b: 'g18as0a', l: [-6.6, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('as0c', [8, 1.4, 0], 'aL', 'ac') };
      }

      // ================== b：とぶと 入れかわる ます目 ==================
      function placeB() {
        const X = at([180, 0, 0]), rt = [], c = 3; let x = 0; down(X(38, 8, 0), [62, 26, 28]); isl('bs0p', X(0, -1, 0), 2.6);
        const grid = (k, g, s, t, nx) => { const w = g[0].length, h = g.length, ox = x + 2.6 + 0.2 + c / 2 + (w - 1) * c / 2, z0 = -(s[1] - (h - 1) / 2) * c, O = X(ox, 0, z0), e = { o: r3(O), g, c, s, t }; slab('bs0' + k + 'm', X, ox, -3.6, z0, w * c / 2 + 1.6, h * c / 2 + 1.6, { surf: 'cloth' }); slab('bs0' + k + 'r', X, x + 3.2, -1.9, z0 + (s[1] - (h - 1) / 2) * c + 3.1 * (s[1] < h / 2 ? 1 : -1), 1.5, 1.5, { surf: 'cloth' });
          for (let z = 0; z < h; z++) for (let q = 0; q < w; q++) { const ch = g[z][q]; if (ch !== '.') body('bs0' + k + q + '_' + z, 'b', add(O, [(q - (w - 1) / 2) * c, -0.25, (z - (h - 1) / 2) * c]), Object.assign({ h: [1.36, 0.25, 1.36], rr: 0.08, surf: ch === 'W' ? 'paper' : ch === 'R' ? 'cardr' : 'cardb', g: 0, gr: 3 }, ch === 'W' ? {} : { fs: ch === 'R' ? 0 : 1 })); }
          ent('fgr', null, X(ox, 1, z0), Object.assign({ id: 'fg' + k, fl: 'b' + k }, e)); K.pts['bh' + k] = r3(add(O, [(s[0] - (w - 1) / 2) * c, 0.5, (s[1] - (h - 1) / 2) * c])); rt.push({ to: 'bh' + k, tol: 0.7 }); rt.push({ flipway: K.pre + 'fg' + k, fl: 'b' + k, max: 7200 });
          const zt = z0 + (t[1] - (h - 1) / 2) * c; x = ox + w * c / 2 + 2.8; isl('bs0' + nx, X(x, -1, 0), 2.6); if (Math.abs(zt) > 1) { const m = Math.sign(zt); void m; slab('bs0' + k + 'b', X, x, -0.02, zt / 2, 1.5, Math.abs(zt) / 2 + 1.5, {}); K.pts['bk' + k] = r3(X(x, 0.5, zt)); rt.push({ to: 'bk' + k, tol: 0.8 }); } pt('b' + nx, 'bs0' + nx, [0, 1.5, 0]); rt.push({ to: 'b' + nx, tol: 0.9 }); if (nx !== 'z') cp('bs0' + nx, [0, 1.5, 0], 'bc' + nx); };
        grid('a', ['W..W', '.WRR', 'RBRB', 'BRRR'], [0, 0], [3, 0], 'q'); grid('b', ['WR.RW', 'B..WR', 'RRR..', 'BB.BB', 'RRWRB'], [0, 0], [4, 0], 'r'); grid('c', ['.W.RBR', 'W...BW', '.BRR.R', 'R.RBB.', 'RBRRRR'], [0, 1], [5, 1], 'z');
        gem('bs0x', X, 20, 0, -10, 'bcr'); ent('heart', 'bs0r', [1.4, 2, 1.4], {}); return { entry: { b: 'g18bs0p', l: [-1, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0z', [1, 1.6, 0], 'bL', 'bc') };
      }

      // ================== c：紙を おる ==================
      function placeC() {
        const X = at([360, 0, 0]), rt = [], c = 2.3; down(X(40, 8, 0), [64, 24, 26]); const S = []; const site = q => ({ hx: q.nx * c / 2 + 3.4, hz: q.nz * c / 2 + 3.2, f: (k, x) => { ent('fld', null, X(x, 1, 0), Object.assign({ id: 'fd' + k, o: r3(X(x, 0, 0)), c, rs: [0, q.nz * c / 2 + 1.6], fl: 'c' + k }, q)); rt.push({ fold: K.pre + 'fd' + k, fl: 'c' + k, max: 7200 }); } });
        S.push(site({ nx: 6, nz: 4, a0: [0, 4, 1, 3], mk0: [[2, 3], [3, 3]], g: [3, 0] }), site({ nx: 7, nz: 5, a0: [1, 6, 0, 3], mk0: [[2, 0], [1, 2], [2, 2]], g: [4, 2] }), site({ nx: 8, nz: 5, a0: [1, 6, 0, 4], mk0: [[6, 0], [3, 1], [2, 0], [4, 0]], g: [0, 3] })); chain(X, rt, 'c', S);
        gem('cs0x', X, 30, 0, -14, 'ccr'); ent('heart', 'cs0c', [-11, 1.8, -7], {}); ent('shard', 'cs0c', [S[2].hx - 1.6, 2, 0], { id: 's', req: 'cc' }); return { entry: { b: 'g18cs0a', l: [-S[0].hx + 1.4, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：季節の 庭 ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], P = 'ds0p', R = 8.4; down(X(0, 8, 0), [30, 24, 30]); isl(P, X(0, -1, 0), 12.6); body('ds0t', 'y', X(0, 2.6, 0), { r: 3.6, hh: 2.6, rr: 0.4, surf: 'cloth', g: 0, gr: 3, cv: 1 /* まん中の 台で カメラが つまらない（手前に きたら すける） */ });
        ent('ssn', null, X(0, 1, 0), { id: 'sn', o: r3(X(0, 0, 0)), R, rd: [{ s: [3, 0], g: [2, 1], lo: [], hi: [] }, { s: [3, 1], g: [1, 2], lo: [], hi: [] }, { s: [2, 2], g: [0, 1], lo: [], hi: [0] }, { s: [0, 2], g: [2, 1], lo: [0], hi: [1] }], fl: 'dd' }); rt.push({ season: K.pre + 'sn', fl: 'dd', max: 9000 }); gem('ds0x', X, 0, 0, -17.4, 'dcr'); ent('heart', P, [0, 2, -11], {});
        return { entry: { b: 'g18' + P, l: [6, 1.5, -9] }, fw: [-1, 0, 0], rt, end: launch(P, [11, 1.6, 0], 'dL', 'dd') };
      }

      // ================== e：ふくわらい ==================
      function placeE() {
        const X = at([140, 0, 0]), rt = [], P = 'es0p'; down(X(0, 8, 0), [28, 24, 28]); isl(P, X(0, -1, 0), 11); // なに：0 目 1 まゆ 2 はな 3 口 4 ほっぺ
        ent('fwr', null, X(0, 1, 0), { id: 'fw', o: r3(X(0, 0, 0)), R: 5.8, tr: 8.2, rd: [[[0, -2, -1.2], [0, 2, -1.2], [3, 0, 2.6]], [[1, -2.2, -3], [0, 2.2, -1], [2, 0.2, 0.8], [3, -0.6, 3.2]], [[0, -2.6, 0.2], [0, 1.4, -1.8], [1, 1.8, -3.9], [2, -0.8, 1.6], [4, 3.4, 1], [3, 0.8, 3.6]]], fl: 'ee' }); rt.push({ face: K.pre + 'fw', fl: 'ee', max: 9000 }); gem('es0x', X, 0, 0, -15.6, 'ecr'); ent('heart', P, [0, 2, 9.8], {});
        return { entry: { b: 'g18' + P, l: [-9.4, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch(P, [9.8, 1.6, 0], 'eL', 'ee') };
      }

      // ================== f：絵本の ページ ==================
      function placeF() {
        const X = at([280, 0, 0]), rt = []; let x = 0, y = 0; down(X(30, 16, 0), [52, 34, 22]);
        const book = (k, ld, lv, g, np, nx) => { const xs = ld.map(l => l[0]), hw = Math.max(...xs.map(Math.abs)) + 3, cx = x + hw; slab('fs0' + k, X, cx, y, 0.6, hw, 4.4, { side: [0, 0, 1] /* 本を 正面から 見る */ }); const O = X(cx, y, -0.6); if (k !== 'a') { K.pts['fi' + k] = r3(X(cx - hw + 1.4, y + 0.5, 1.6)); hop(rt, 'fi' + k, 5, 1.4); cp('fs0' + k, [-hw + 1.4, 1.3, 3], 'fc' + k); } ld.forEach((l, n) => body('fs0' + k + 'l' + n, 'b', add(O, [l[0], l[1] - 0.2, 0]), { h: [1.25, 0.2, 1.3], rr: 0.1, surf: n === g ? 'cardr' : 'paper', g: 0, gr: 2.4, side: [0, 0, 1], cv: 1 /* 頭の 上の だんで カメラが つまらない */, mg: { k: 'pgt', kt: K.pre + 'pg' + k, n } }));
          ent('pgt', null, add(O, [0, 1, 0]), { id: 'pg' + k, o: r3(O), ld: ld.map(l => ({ p: [l[0], l[1]], m: l[2] })), lv, g, np, hw, fl: 'f' + k }); rt.push({ book: K.pre + 'pg' + k, fl: 'f' + k, max: 7200 }); const top = ld[g][1], id = 'fs0' + nx, gx = cx + ld[g][0]; const tx = Math.max(cx + hw + 1.6, gx + 4); y += top; /* 上の たなから 右の 島へ */ const bx = gx + 1.6; if (tx - gx > 5.4) slab('fs0' + k + 'w', X, (bx + tx - 2.2) / 2 + 0.2, y, -0.6, (tx - 2.2 - bx) / 2 + 0.2, 1.2, { gw: gw('f' + k, [0, 6, 0], 0.8) }); isl(id, X(tx, y - 1, -0.6), 2.2); pt('fe' + k, id, [0, 1.5, 0]); if (tx - gx > 5.4) { K.pts['fw' + k] = r3(X(bx + 1, y + 0.5, -0.6)); rt.push({ wait: 50 }); hop(rt, 'fw' + k, 3, 0.9); } hop(rt, 'fe' + k, 4.4, 1.2); x = tx + 2.2 + 1.9; };
        book('a', [[-4.95, 1.6, 2], [1.65, 1.6, 1], [4.95, 1.6, 1], [-4.95, 3.35, 2], [1.65, 3.35, 3], [-1.65, 5.1, 1], [1.65, 5.1, 1], [4.95, 5.1, 3], [-1.65, 6.85, 3], [1.65, 6.85, 2], [4.95, 6.85, 2], [-4.95, 8.6, 2]], [[4, 1], [7, 0], [8, 1]], 11, 2, 'q'); y += 0;
        book('b', [[-1.65, 1.6, 4], [1.65, 1.6, 1], [-4.95, 3.35, 6], [-1.65, 3.35, 2], [1.65, 3.35, 2], [4.95, 3.35, 5], [-1.65, 5.1, 5], [1.65, 5.1, 2], [-4.95, 6.85, 1], [-1.65, 6.85, 3], [1.65, 6.85, 4], [-4.95, 8.6, 4], [1.65, 8.6, 5], [4.95, 10.35, 4]], [[9, 0], [12, 2], [6, 0], [5, 2], [2, 1]], 13, 3, 'r');
        book('c', [[-3.3, 1.6, 1], [0, 1.6, 4], [3.3, 1.6, 4], [6.6, 1.6, 5], [-6.6, 3.35, 5], [-3.3, 3.35, 4], [0, 3.35, 1], [6.6, 3.35, 4], [-6.6, 5.1, 1], [0, 5.1, 4], [3.3, 5.1, 5], [6.6, 5.1, 1], [0, 6.85, 5], [3.3, 6.85, 1], [-6.6, 8.6, 2], [-3.3, 8.6, 1], [6.6, 8.6, 4], [-3.3, 10.35, 4], [0, 10.35, 5], [6.6, 10.35, 5], [-6.6, 12.1, 4]], [[12, 0], [4, 2], [3, 0], [18, 0], [19, 2], [10, 0]], 20, 3, 'z');
        gem('fs0x', X, 6, 3, 9, 'fcr'); ent('heart', 'fs0b', [4, 1.8, 3], {}); ent('shard', 'fs0z', [0.6, 2, 0], { id: 's', req: 'fc' }); return { entry: { b: 'g18fs0a', l: [-6.4, 1.3, 1.8] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：うらから おす 板 ==================
      function placeG() {
        const rt = [], P = 'gs0p', s = 2.5, nn = 4, hx = s * nn / 2 + 1, hy = 0.7; body(P, 'b', [0, 0, 0], { h: [hx, hy, hx], rr: 0.6, surf: 'paper', gr: 14 }); ent('pin', P, [0, 0, 0], { id: 'pi', hy, nn, s, rd: ['..../.+../..-./....', '.+../...-/+.../..+.', '+..+/.--./..+./-...', '.-.+/+.-./.+.-/-..+'], fl: 'gg' }); rt.push({ press: K.pre + 'pi', fl: 'gg', max: 9000 }); ent('crystal', P, [0, -hy - 1.2, 0], { id: 'gcr' }); ent('heart', P, [hx - 0.8, hy + 1, 0], {});
        return { entry: { b: 'g18' + P, l: [-hx + 0.9, hy + 0.5, -hx + 1] }, fw: [1, 0, 0], rt, end: launch(P, [hx - 0.9, hy + 0.7, hx - 1], 'gL', 'gg') };
      }

      // ================== h：よみふだ ==================
      function placeH() {
        const X = at([150, 0, 0]), rt = [], P = 'hs0p'; down(X(0, 8, 0), [32, 24, 32]); isl(P, X(0, -1, 0), 12.4); const B = [[0, 0, 1], [1, 2, 2], [2, 1, 1], [0, 1, 3], [3, 0, 2], [1, 0, 0], [0, 0, 2], [2, 3, 3], [1, 0, 3], [3, 2, 0], [2, 1, 0], [0, 2, 1]];
        ent('ynd', null, X(0, 1, 0), { id: 'yn', o: r3(X(0, 0, 0)), R: 10.6, cd: B.map((q, n) => ({ p: [(n % 4 - 1.5) * 3.9, (Math.floor(n / 4) - 1) * 4.2], b: q })), rd: [7, 5, 0, 2, 11, 8, 6, 9, 3, 10, 1, 4], need: 7, T: 1.7, rv: 4.2, rs: [0, -9.6], fl: 'hh' }); rt.push({ karuta: K.pre + 'yn', fl: 'hh', max: 9000 }); gem('hs0x', X, 0, 0, -17, 'hcr'); ent('heart', P, [0, 2, 11], {});
        return { entry: { b: 'g18' + P, l: [-10.6, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch(P, [11, 1.6, 0], 'hL', 'hh') };
      }

      // ================== z：しょうぐんの めんこ（ボス） ==================
      function placeZ() {
        const X = at([320, 0, 0]), rt = [], P = 'zs0p'; down(X(0, 8, 0), [36, 30, 36]); isl(P, X(0, -1.2, 0), 15, { hh: 1.2, surf: 'paper' }); const q = Math.PI / 4;
        ent('boss', P, [0, 1.2, -5], { id: 'boss', rad: 1.7, flat: 1, rim: 11.4, cam: 1, cool: 1, peg: 1, charge: 1, gap: 0.75, hp: 5, spd: 0.6, rs: 10.5, stun: 5.6, look: 'cardgen' }); ent('mnk', P, [0, 1, 0], { id: 'mk', rg: 5.2, du: [8, 7.5, 7, 7.5, 7], aw: [0, 2, 4, 6].map(n => n * q + 0.3), rl: [0, 0, 0.5, -0.5, 0.7], nd: [1, 1, 1, 2, 2] }); ent('heart', P, [0, 2.4, 13.6], {}); ent('heart', P, [0, 2.4, -13.6], {}); ent('heart', P, [-13.6, 2.4, 0], {}); coinR(P, 8, 6, 2.4);
        rt.push({ boss: 1, max: 24000 }); ent('shard', P, [0, 2.6, 0], { id: 's', req: 'boss' }); return { entry: { b: 'g18' + P, l: [0, 1.8, 12] }, fw: [0, 0, -1], rt, last: K.pre + 's' };
      }

      // ================== j：うらがえりの 波 ==================
      function placeJ() {
        const X = at([0, 0, 0]), rt = [], P = 'js0p', n = 34, R = 20, orbs = []; down(X(0, 10, 0), [40, 28, 40]); isl(P, X(0, -1, 0), 24); body('js0t', 'y', X(0, 1.4, 0), { r: 13, hh: 1.4, rr: 0.4, surf: 'cloth', g: 0, gr: 3 }); ent('wvc', null, X(0, 1, 0), { id: 'wv', o: r3(X(0, 0, 0)), R, nc: n, wd: 4, w: -0.42, nw: 4, v: 15.4 });
        for (let k = 0; k < 40; k++) { const a = (k + 1.5) / 40 * Math.PI * 2, hi = k % 3 !== 1, r = [R, R + 2.4, R - 2.4][k % 3]; ent('orb', P, [cosD(a) * r, hi ? 6 : 2.2, sinD(a) * r], { id: 'o' + (k + 1), rad: 1.2 }); orbs.push(K.pre + 'o' + (k + 1)); }
        cp(P, [-R, 1.5, 0], 'jcp'); rt.push({ wave: K.pre + 'wv', orbs, max: 9000 }); ent('shard', P, [R, 2.4, 0], { id: 's', req: 'orbs' }); ent('heart', 'js0t', [0, 2.6, 0], {}); return { entry: { b: 'g18' + P, l: [R, 1.5, 0] }, fw: [0, 0, 1], rt, last: K.pre + 's' };
      }

      // ================== k：かさなった 札 ==================
      function placeK() {
        const X = at([0, 0, 0]), rt = [], P = 'ks0p', h = [1.5, 2.1], c = l => l.map(q => ({ p: [q[0], q[1]], r: q[2], h, k: q[3] })); down(X(0, 8, 0), [28, 24, 28]); isl(P, X(0, -1, 0), 10);
        ent('plp', null, X(0, 1, 0), { id: 'pl', o: r3(X(0, 0, 0)), un: [-7.6, 0], rd: [{ c: c([[1.5, -1.3, 1.29, 1], [2.3, -2.4, 1.31, 0], [3.4, -2.4, 1.23, 1], [2.4, -2.3, 2.98, 1], [-0.4, -2.3, 2.69, 1]]), al: 0 }, { c: c([[-1.1, -0.5, 1.47, 0], [-0.9, -2.4, 1.96, 1], [-1.8, -0.2, 1.91, 0], [2.9, -1.6, 1.96, 1], [-1.7, 1.5, 0.8, 0], [-2, 2.9, 0.25, 1], [-1.3, -1.7, 0.95, 0]]), al: 1 }, { c: c([[1.5, -2.5, 0.82, 1], [-0.1, 2.3, 2.55, 0], [-0.6, 2, 1.83, 1], [-0.2, -1.3, 0.28, 0], [-1.8, -1.3, 2.51, 1], [-1.9, 1.4, 1.2, 0], [-3.4, 2.2, 0.12, 1], [0.6, 2.9, 0.92, 0], [2.1, -0.5, 1.02, 1]]), al: 1 }], fl: 'kk' }); rt.push({ pile: K.pre + 'pl', fl: 'kk', max: 9000 });
        ent('lumi', P, [0, 2, 0], { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', tol: 1.0 }); gem('ks0x', X, 0, 0, -14.4, 'kcr'); return { entry: { b: 'g18' + P, l: [-6, 1.5, 5.4] }, fw: [1, 0, 0], rt, end: launch(P, [8.4, 1.6, 0], 'kL', 'kk') };
      }

      // ================== l：すかし紙 ==================
      function placeL() {
        const X = at([130, 0, 0]), rt = [], P = 'ls0p'; down(X(0, 8, 0), [30, 24, 28]); slab(P, X, 0, 0, 0, 10.4, 8.4); ent('ovl', null, X(0, 1, 0), { id: 'ov', o: r3(X(0, 0, 0)), sh: [14386, 14992, 39681, 41552, 11368, 23576], ps: [0, 1, 2, 3, 4, 5].map(k => [(k % 3 - 1) * 5.4, k < 3 ? 0.4 : 5]), rd: [{ a: [1, 4], x: 0 }, { a: [0, 1, 5], x: 0 }, { a: [0, 3], x: 1 }, { a: [0, 2, 3], x: 1 }], fl: 'll' }); rt.push({ overlay: K.pre + 'ov', fl: 'll', max: 9000 });
        ent('lumi', P, [0, 2, 2.6], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', tol: 1.0 }); gem('ls0x', X, 0, 0, 14, 'lcr'); ent('heart', P, [-9, 1.8, -7], {}); return { entry: { b: 'g18' + P, l: [-9, 1.3, 2.6] }, fw: [1, 0, 0], rt, end: launch(P, [9.2, 1.4, 2.6], 'lL', 'll') };
      }

      // ================== m：うらの しるしで つながる 札 ==================
      function placeM() {
        const X = at([260, 0, 0]), rt = [], P = 'ms0p'; down(X(0, 8, 0), [30, 24, 30]); isl(P, X(0, -1, 0), 11.6); const pos = { 5: [[-5, -4, 0], [0, -5, 2], [5, -3, 1], [-3, 3.6, 3], [4, 4, 0]], 7: [[-6, -3.6, 1], [-1.6, -6, 0], [4, -5, 2], [7, 0.4, 3], [3.4, 5, 1], [-2.6, 6.4, 0], [-6.4, 2.6, 2]], 8: [[-6.6, 0, 1], [-3, -5.6, 2], [2.4, -6.4, 0], [6.6, -2.6, 3], [6, 3.6, 0], [1, 6.6, 1], [-4.4, 5, 2], [0.4, -0.6, 3]], 9: [[-7, -2.4, 3], [-4, -6.6, 0], [1, -4.4, 1], [6, -5.4, 2], [7.4, 0.8, 0], [4, 5.6, 3], [-0.6, 7, 2], [-5.8, 4.6, 1], [0, 1.4, 0]] };
        const rd = [{ s: 4, n: 4, c: [[11, 5], [5, 3], [4, 10], [3, 10], [10, 11]] }, { s: 4, n: 5, c: [[3, 11], [0, 6], [1, 0], [6, 1], [7, 0], [11, 1], [4, 3]] }, { s: 9, n: 6, c: [[2, 7], [8, 2], [9, 5], [7, 0], [6, 9], [5, 8], [0, 3], [10, 7]] }, { s: 11, n: 7, c: [[3, 10], [11, 7], [2, 4], [4, 8], [9, 2], [6, 7], [8, 9], [10, 9], [7, 3]] }].map(r => ({ s: r.s, n: r.n, c: r.c.map((q, j) => { const p = pos[r.c.length][j]; return { p: [p[0], p[1]], a: p[2], f: q[0], b: q[1] }; }) }));
        rd.forEach((r, n) => r.c.forEach((q, j) => body('ms0' + n + '_' + j, 'b', X(q.p[0], 1.5, q.p[1]), { h: q.a % 2 ? [0.14, 1.5, 1.05] : [1.05, 1.5, 0.14], rr: 0.06, surf: 'paper', g: 0, gr: 2, cv: 1, nv: 1, mg: { k: 'bch', kt: K.pre + 'bc', r: n } })));
        ent('bch', null, X(0, 1, 0), { id: 'bc', o: r3(X(0, 0, 0)), rd, fl: 'mm' }); rt.push({ backlink: K.pre + 'bc', fl: 'mm', max: 9000 }); ent('lumi', P, [0, 2, 9.4], { id: 'l2', n2: 2, req: 'mm' }); gem('ms0x', X, 0, 0, 16.4, 'mcr'); ent('heart', P, [0, 2, -10], {}); return { entry: { b: 'g18' + P, l: [-10, 1.5, 0] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const trip = K.trip;
      trip('g18m1', [placeA, placeB, placeC], { mech: ['cardpairs', 'jumpswap', 'paperfold'], goal: 'cross', name: T('とぶと かわる 道', 'The Road That Flips'), desc: T('札を めくって おなじ 絵を さがし、とぶたびに 赤と 青が 入れかわる 道を わたり、紙を おって しるしを かさねよう', 'Turn cards to find the pairs, cross a road that swaps red and blue each time you jump, and fold paper until the marks meet.') });
      trip('g18m2', [placeD, placeE, placeF], { mech: ['potseason', 'facegame', 'pagetower'], goal: 'cross', name: T('かるたの 塔を のぼれ', 'Climb the Card Tower'), desc: T('季節の さかいを こえて 鉢を 育て、見えない 顔に 目と 口を おき、ページを めくって 絵本の 塔を のぼろう', 'Carry a pot across the seasons, place a face you can no longer see, and turn the pages of a picture-book tower to climb it.') },
        { id: 'g18x1', after: 0, pl: 'g18ds0p', pos: [[7.6, 1.6, 8.2], [-7.6, 1.6, 8.2]], o: [40, 26, -60], trig: 'button', dz: -30, sec: { k: 'cardfloor', n: 6 }, name: T('ふくわらいの たたみ', 'The Shuffled Tatami'), desc: T('とぶたびに ゆかが うらがえる、ひみつの たたみ部屋', 'A secret mat room where the floor turns over with every jump.'), hint: T('季節の 庭の はしに、おせる いたが 2つ ある', 'There are two plates to press at the edge of the season garden') });
      trip('g18m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g18m3s', mech: ['pushthrough', 'karutagrab', 'menko'], goal: 'boss', name: T('ボス うらおもて しょうぐん', 'Boss: General Flipside'), desc: T('しょうぐんは うらを 見せない。うつぶせに たおれたら、ういた ふちの よこで ドスン！ 風で ひっくりかえそう', 'The general never shows his back. When he drops face down, slam the ground beside the lifted edge and flip him over!'), par: 260 });
      trip('g18m4', [placeJ], { kind: 'comet', mech: ['cardwave'], goal: 'comet', name: T('かるたの すいせい', 'Card Comet'), desc: T('うらがえる 札の 波が まわって くる。波に のって 高く とび、かけらを あつめよう', 'A wave of flipping cards comes round and round. Ride it up into the air and gather the orbs.'), par: 100 });
      trip('g18hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['cardpile', 'overlay', 'backlink'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('かさなった 札を 上から とり、すかし紙を かさねて 絵を つくり、うらの しるしを たどろう', 'Lift cards from the top of the pile, layer see-through sheets into a picture, and follow the marks on the backs.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesKaruta = api;
})(typeof window !== 'undefined' ? window : globalThis);
