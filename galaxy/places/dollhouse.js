// ぐるぐる星わたり：g17 さかさま ドールハウスの 場所。window.GalaxyPlacesDollhouse
// ---------------------------------------------------------------------------------
// テーマは「どこが 床？ どの 大きさ？」。設計は docs/galaxy-stage-plan.md。
//   m1 かべは ゆか：a 部屋を まわして ボタンを ころがす / b つみ木の とう / c 小さい 模型
//   m2 ケイトの ボタン：d パッチワーク / e 糸の みち / f ドミノ
//   m3 ボス：g びっくりばこの 階段 / h こまずもう / z おもちゃばこ（グローブに 板を おさせる）
//   m4 すいせい：j まわりつづける 部屋
//   hunt：k さいころの 星と 展開図 / l まわして おなじ 形 / m ばらばらの 絵
//   x1（m2 から）：やねうらの まわりろうか
// 体（bodies）の id は 'g17' + 場所の 文字 + 's0' + 名前。しかけは dollhouse.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help, DV = { 'x+': [1, 0, 0], 'x-': [-1, 0, 0], 'y+': [0, 1, 0], 'y-': [0, -1, 0], 'z+': [0, 0, 1], 'z-': [0, 0, -1] }, WD = ['x+', 'x-', 'y+', 'y-', 'z+', 'z-'], cells = s => s.split(' ').map(q => q.split('.').map(Number));
    function build() {
      const b = Builder('g17', T('さかさま ドールハウス', 'Topsy Dollhouse'), 'doll', { n1: [0.42, 0.66, 0.62], n2: [1.0, 0.86, 0.78], band: [0.7, 0.6, 0.3], sun: [0.3, 0.7, 0.6], sunc: [1, 0.95, 0.88], stars: 0 });
      b.d.deco = [{ dir: [-0.6, 0.3, -0.75], r: 34, col: [1, 0.8, 0.7], ring: 1 }, { dir: [0.7, 0.1, 0.7], r: 24, col: [0.6, 0.85, 0.8] }];
      const K = WORLDS.kit({ b, g: 'g17', dir, rev: 3, surf: 'stage' }), { add, body, ent, pt, coinP, coinR, down, launch, isl, gw, hop } = K, at = o => (x, y, z) => add(o, [x, y, z]), PI = Math.PI;
      const cp = (bid, l, id) => ent('cp', bid, l, { id }), slab = (id, X, x, y, z, hx, hz, o) => body(id, 'b', X(x, y - 0.8, z), Object.assign({ h: [hx, 0.8, hz], rr: 0.3, surf: 'quilt' }, o || {})), gem = (id, X, x, y, z, L) => { isl(id, X(x, y - 1, z), 2, { surf: 'quilt' }); ent('crystal', id, [0, 2, 0], { id: L }); };
      const steps = (X, rt, pre, n, xs, y, z, fl) => { xs.forEach((x, i) => { const id = pre + 's0' + n + i; isl(id, X(x, y - 1, z), 1.75, { surf: i % 2 ? 'quilt' : 'stage', gw: gw(fl, [0, 7, 0], 0.9 + i * 0.35) }); pt(pre + n + i, id, [0, 1.5, 0]); }); rt.push({ flag: fl, v: 1 }); xs.forEach((x, i) => hop(rt, pre + n + i, i ? 4.9 : 6.6, 0.9)); };
      const chain = (X, rt, L, sites) => { let x = 0; sites.forEach((s, i) => { const k = 'abcd'[i], cx = x + s.hx; slab(L + 's0' + k, X, cx, 0, 0, s.hx, s.hz); if (i) { pt(L + 'i' + k, L + 's0' + k, [-s.hx + 1.5, 1.3, 0]); hop(rt, L + 'i' + k, 5, 1.3); cp(L + 's0' + k, [-s.hx + 1.3, 1.3, 2.4], L + 'c' + k); } s.f(k, cx); x = cx + s.hx; if (i < sites.length - 1) { steps(X, rt, L, 'uvw'[i], [x + 2.5, x + 7.1], 0, 0, L + k); coinP([X(x + 2.5, 1.9, 0), X(x + 7.1, 1.9, 0)]); x += 9.6; } }); return x; };
      // 部屋：6つの かべと、向きの かわる じゅうりょく
      const house = (id, c, H, S2, ow) => { const th = 0.8, nm = d => id + 'W' + d; for (const d in DV) { const v = DV[d], a = v[0] ? 0 : v[1] ? 1 : 2, p = c.slice(), h = [H[0] + th * 2, H[1] + th * 2, H[2] + th * 2]; p[a] += v[a] * (H[a] + th); h[a] = th; body(nm(d), 'b', p, { h, rr: 0.05, surf: (S2 || { 'y-': 'quilt', 'y+': 'stage' })[d] || 'wall', g: 1, gr: 3, ow: ow ? v.map(q => -q) : undefined }); }
        const gk = K.pre + id; b.zone({ s: 'box', c: r3(c), h: [H[0] + 1, H[1] + 1, H[2] + 1], m: 'dir', dir: [0, -1, 0], gk, ms: [K.mid] }); const on = (d, u, v, h) => { const n = DV[d], a = n[0] ? 0 : n[1] ? 1 : 2, l = [0, 0, 0], r = [0, 1, 2].filter(q => q !== a); l[a] = -n[a] * (th + h); l[r[0]] = u; l[r[1]] = v; return l; };
        return { nm, on, gk, id: d => 'g17' + nm(d), plate: (n, d, u, v, to, until) => ent('garrow', nm(d), on(d, u, v, 0.5), Object.assign({ id: id + n, grp: gk, to3: DV[to], calm: 1 }, until ? { until } : {})) }; };

      // ================== a：部屋を まわして ボタンを ころがす ==================
      function placeA() {
        const rt = [], c = 2.8, H = 7; const room = (k, o, q, nx) => { const id = 'as0' + k, C = add(o, [0, H, 0]), h = house(id, C, [H, H, H]); q.bx.forEach((p, i) => body(id + 'f' + i, 'b', add(C, p.map(v => (v - 2) * c)), { h: [1.25, 1.25, 1.25], rr: 0.25, surf: ['stage', 'quilt', 'wall'][i % 3], g: 0, gr: 3 }));
          for (const d in q.pl) for (const t of q.pl[d]) { const n = DV[d], a = n[0] ? 0 : n[1] ? 1 : 2, r = [0, 1, 2].filter(j => j !== a); const w = WD.indexOf(d) < WD.indexOf(t) ? 2.8 : -2.8, f = j => (DV[t][r[j]] ? DV[t][r[j]] * 5.5 : w); /* いく いたと かえる いたは、角の ちがう がわ（のった とたんに もどらない） */ h.plate('p' + d + t, d, f(0), f(1), t, 'a' + k); }
          ent('rtr', null, C, { id: 'rt' + k, o: r3(C), nn: 5, c, bx: q.bx, m0: q.m0, g: q.g, pl: q.pl, room: h.gk, fl: 'a' + k }); rt.push({ rollroom: K.pre + 'rt' + k, fl: 'a' + k, max: 7200 });
          if (nx) { ent('launch', h.nm('y-'), h.on('y-', 0, 0, 1), { id: 'aM' + k, req: 'a' + k, mode: 'star', T: 1.8, arc: 9, to: { b: 'g17as0' + nx + 'Wy-', l: h.on('y-', -3, -3, 1), lift: 1.5 } }); rt.push({ to: K.pre + 'aM' + k, launch: 1 }); } if (k !== 'a') cp(h.nm('y-'), h.on('y-', -3, -3, 1), 'ac' + k); /* だるま：たたいても びくとも しない。部屋を まわすと ころげおちて こわれる */ const u = k === 'c' ? -5.6 : 5.6, l = h.on('y-', u, u, 0.9); ent('walker', h.nm('y-'), l, { id: 'da' + k, look: 'daruma', arm: 'drop', l0: l, ax: [0, 1, 0], flat: 1, w: 0, room: h.gk, box: r3(C).concat([H - 0.9, H - 0.9, H - 0.9]) }); return h; };
        const R = { a: { bx: [[1, 1, 2], [2, 1, 1], [0, 4, 1]], pl: { 'x+': ['y+', 'z+', 'z-'], 'x-': ['y+', 'z+', 'z-'], 'y+': ['x+', 'z+', 'z-'], 'y-': ['x+', 'x-', 'z+'], 'z+': ['x+', 'x-', 'y+'], 'z-': ['x+', 'x-', 'y+'] }, m0: [[3, 0, 2]], g: [[4, 4, 0]] }, b: { bx: [[2, 1, 4], [2, 2, 3], [1, 4, 4], [1, 4, 2], [3, 1, 0], [1, 3, 4]], pl: { 'x+': ['y+', 'y-', 'z-'], 'x-': ['y+', 'y-', 'z-'], 'y+': ['x+', 'x-', 'z-'], 'y-': ['x+', 'x-', 'z-'], 'z+': ['x+', 'x-', 'y-'], 'z-': ['x+', 'x-', 'y-'] }, m0: [[3, 0, 2]], g: [[2, 0, 0]] }, c: { bx: [[4, 1, 3], [4, 4, 0], [2, 4, 3], [2, 1, 0], [1, 2, 2], [1, 1, 4], [4, 2, 2]], pl: { 'x+': ['y+', 'y-'], 'x-': ['y-', 'z+'], 'y+': ['x+', 'x-'], 'y-': ['x+', 'x-'], 'z+': ['x+', 'x-'], 'z-': ['x-', 'y+'] }, m0: [[4, 0, 4], [3, 0, 3]], g: [[0, 4, 4], [0, 3, 4]] } };
        const h = room('a', [0, 0, 0], R.a, 'b'); room('b', [46, 0, 0], R.b, 'c'); room('c', [92, 0, 0], R.c); ent('crystal', 'as0bWy+', h.on('y+', -3, -3, 1.2), { id: 'acr' }); ent('heart', 'as0cWy-', h.on('y-', 4, 4, 1), {}); return { entry: { b: 'g17as0aWy-', l: h.on('y-', -3, -3, 1) }, fw: [1, 0, 0], rt, end: launch('as0cWy-', h.on('y-', 0, 0, 1), 'aL', 'ac') };
      }

      // ================== b：つみ木の とう ==================
      function placeB() {
        const X = at([170, 0, 0]), rt = []; let x = 0, y = 0; down(X(28, 16, 0), [46, 32, 26]); isl('bs0p', X(0, -1, 0), 2.6);
        const tw = (k, N, w, th, v, a, ax, lm, nx) => { x += 5.4; isl('bs0' + k, X(x, y - 1, 0), 3.4, { surf: 'quilt' }); for (let n = 0; n < N; n++) body('bs0' + k + 'n' + n, 'b', X(x, y + (n + 0.5) * th, 0), { h: [w, th / 2, w], rr: 0.12, surf: ['stage', 'quilt', 'wall'][n % 3], g: 0, gr: 3, mg: { k: 'twr', ty: K.pre + 'tw' + k, n } }); ent('twr', null, X(x, y + 1, 0), { id: 'tw' + k, o: r3(X(x, y, 0)), N, w, th, v, a, ay: ax, lm, fl: 'b' + k }); rt.push({ tower: K.pre + 'tw' + k, fl: 'b' + k, max: 7200 }); x += w + 4.4; y += N * th; isl('bs0' + nx, X(x, y - 1, 0), 2.6); pt('b' + nx, 'bs0' + nx, [0, 1.5, 0]); hop(rt, 'b' + nx, 5, 1.6); if (nx !== 'z') cp('bs0' + nx, [0, 1.5, -1.6], 'bc' + nx); };
        tw('a', 3, 2, 1.5, 4.6, 4.2, 'x', 1.6, 'q'); tw('b', 5, 1.8, 1.4, 5.6, 4.2, 'x', 1.2, 'r'); tw('c', 6, 1.8, 1.4, 6, 4.2, 'xz', 1.1, 'z'); gem('bs0x', X, 24, 6, -9, 'bcr'); ent('heart', 'bs0r', [0, 2, 1.6], {}); return { entry: { b: 'g17bs0p', l: [-1, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('bs0z', [1.2, 1.6, 0], 'bL', 'bc') };
      }

      // ================== c：小さい 模型 ==================
      function placeC() {
        const X = at([300, 0, 0]), rt = [], c = 3.1, s = 1.25; let x = 0, y = 0; down(X(44, 14, 0), [60, 34, 26]);
        const site = (k, nx, nz, w, bl, g, nxt) => { const hx = (nx * c + 9.4) / 2, hz = nz * c / 2 + 1.6, cx = x + hx, ox = x + 8.4 + nx * c / 2, row = (g[0][1] - (nz - 1) / 2) * c, hh = g[g.length - 1][2]; slab('cs0' + k, X, cx, y, 0, hx, hz, { surf: 'wall' }); if (k !== 'a') { pt('ci' + k, 'cs0' + k, [-hx + 1.4, 1.3, 0]); hop(rt, 'ci' + k, 5, 1.5); cp('cs0' + k, [-hx + 1.2, 1.3, 2.4], 'cc' + k); }
          const O = X(ox, y, 0); w.forEach((q, n) => body('cs0' + k + 'w' + n, 'b', add(O, [(q[0] - (nx - 1) / 2) * c, 0.35, (q[1] - (nz - 1) / 2) * c]), { h: [1.4, 0.35, 1.4], rr: 0.15, surf: 'stage', g: 0, gr: 3 })); bl.forEach((q, n) => body('cs0' + k + 'b' + n, 'b', add(O, [(q[0] - (nx - 1) / 2) * c, q[2] / 2, (q[1] - (nz - 1) / 2) * c]), { h: [1.42, q[2] / 2, 1.42], rr: 0.15, surf: n % 2 ? 'quilt' : 'stage', g: 0, gr: 3, mg: { k: 'mnm', ty: K.pre + 'mn' + k, n } }));
          ent('mnm', null, add(O, [0, 1, 0]), { id: 'mn' + k, o: r3(O), nx, nz, c, s, mo: r3(X(x + 5, y, 0)), w, fb: bl, g, fl: 'c' + k }); rt.push({ mini: K.pre + 'mn' + k, fl: 'c' + k, max: 7200 }); g.forEach((q, n) => { K.pts['c' + k + 'g' + n] = r3(add(O, [(q[0] - (nx - 1) / 2) * c, q[2] + 0.5, row])); rt.push({ to: 'c' + k + 'g' + n, j: 4.4, tol: 1.0, land: 1 }); });
          x += hx * 2; y += hh + 1.8; const e = 'cs0' + k + 'e'; isl(e, X(x + 1.6, y - 1, row), 2.4); pt('ce' + k, e, [0, 1.5, 0]); hop(rt, 'ce' + k, 4.6, 1.4); x += 6.4; if (!nxt) return e; };
        site('a', 4, 3, [[2, 0], [2, 2]], [[1, 1, 1.9], [1, 2, 3.8]], [[2, 1, 1.9], [3, 1, 3.8]], 1); site('b', 4, 4, [[1, 0], [0, 0], [3, 2], [2, 2]], [[1, 3, 1.9], [1, 1, 3.8], [3, 3, 5.7]], [[1, 1, 1.9], [2, 1, 3.8], [3, 1, 5.7]], 1); const e = site('c', 4, 4, [[2, 1], [1, 1], [0, 0], [0, 3], [1, 3], [3, 3]], [[3, 1, 1.9], [1, 0, 3.8], [3, 2, 5.7]], [[1, 2, 1.9], [2, 2, 3.8], [3, 2, 5.7]]);
        gem('cs0x', X, 34, 5, -14, 'ccr'); ent('heart', 'cs0b', [-6, 1.8, -5], {}); ent('shard', e, [0, 2, 0], { id: 's', req: 'cc' }); return { entry: { b: 'g17cs0a', l: [-9.4, 1.3, 0] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== d：パッチワーク ==================
      function placeD() {
        const X = at([0, 0, 0]), rt = [], c = 2.2; down(X(36, 8, 0), [60, 24, 26]);
        const site = (nx, nz, pcs) => ({ hx: nx * c / 2 + 4.4, hz: nz * c / 2 + 4.4, f: (k, x) => { const n = pcs.length, u = Math.ceil(n / 2), z = nz * c / 2 + 2.4; ent('qft', null, X(x, 1, 0), { id: 'qf' + k, o: r3(X(x, 0, 0)), nx, nz, c, pc: pcs.map((p, j) => { const up = j < u, m = up ? u : n - u, i = up ? j : j - u; return { c: cells(p), t: [(i - (m - 1) / 2) * 5, up ? -z : z] }; }), fl: 'd' + k }); rt.push({ quilt: K.pre + 'qf' + k, fl: 'd' + k, max: 7200 }); } });
        const x = chain(X, rt, 'd', [site(4, 3, ['0.0 1.0 0.1', '0.0 0.1 1.1 1.2 1.0', '0.0 0.1 -1.1 1.1']), site(5, 3, ['0.0 1.0 1.1 2.0', '0.0 1.0 1.1', '0.0 0.1 1.1 2.1', '0.0 1.0 1.1 2.1']), site(5, 4, ['0.0 0.1 1.1 1.2', '0.0 1.0 1.1 2.0', '0.0 0.1 0.2 -1.1', '0.0 0.1 1.1 2.1', '0.0 1.0 1.1 2.1'])]);
        void x; gem('ds0x', X, 22, 0, 13, 'dcr'); ent('heart', 'ds0c', [-7, 1.8, -5], {}); return { entry: { b: 'g17ds0a', l: [-7.4, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch('ds0c', [8.6, 1.4, 0], 'dL', 'dc') };
      }

      // ================== e：糸の みち ==================
      function placeE() {
        const X = at([180, 0, 0]), rt = []; down(X(40, 8, 0), [64, 24, 24]); const site = (pts, mx) => ({ hx: 10.4, hz: 7.2, f: (k, x) => { ent('thr', null, X(x, 1, 0), { id: 'th' + k, o: r3(X(x, 0, 0)), pt: pts, s0: [-8, 0], mx, fl: 'e' + k }); rt.push({ sew: K.pre + 'th' + k, fl: 'e' + k, max: 7200 }); } });
        chain(X, rt, 'e', [site([[-3.2, -0.4], [-3.8, 3.6], [0.8, 4], [-6.2, -4.9], [3.2, 1.6]], 24.5), site([[-5.1, -5.1], [-3.5, 1.7], [6.4, 1.2], [-1.2, -1.3], [-1.5, 5], [2.2, 1.4]], 30.6), site([[-1.6, 2.8], [-4, -0.4], [1.9, -0.7], [1.9, -4.5], [-6.2, 3.9], [-3.9, -4.5], [3.9, 2.7], [-6.2, -2.6]], 35.3)]);
        gem('es0x', X, 26, 0, -13, 'ecr'); ent('heart', 'es0c', [-9, 1.8, -5], {}); return { entry: { b: 'g17es0a', l: [-9.6, 1.3, 3] }, fw: [1, 0, 0], rt, end: launch('es0c', [9, 1.4, 0], 'eL', 'ec') };
      }

      // ================== f：ドミノ ==================
      function placeF() {
        const X = at([360, 0, 0]), rt = [], c = 1.8; down(X(40, 8, 0), [64, 24, 24]); const site = (gp, sz, g) => { const W = gp.reduce((a, v) => a + v, 0) * c, hx = Math.max(W, sz.length * 2.4) / 2 + 4.4; return { hx, hz: 6.6, f: (k, x) => { ent('dmr', null, X(x, 1, 0), { id: 'dm' + k, o: r3(X(x - W / 2, 0, -1.4)), gp, sz, g, c, tz: 5.2, fl: 'f' + k }); rt.push({ domino: K.pre + 'dm' + k, fl: 'f' + k, max: 7200 }); } }; };
        const S = [site([2, 1, 1], [4, 2, 1], 3), site([1, 1, 1, 1], [1, 4, 2, 4], 3), site([4, 4, 1, 1, 1], [1, 4, 4, 3, 3], 2)]; chain(X, rt, 'f', S); gem('fs0x', X, 24, 0, -13, 'fcr'); ent('heart', 'fs0c', [-8, 1.8, 4], {}); ent('shard', 'fs0c', [S[2].hx - 1.6, 2, 0], { id: 's', req: 'fc' }); return { entry: { b: 'g17fs0a', l: [-S[0].hx + 1.4, 1.3, 1.5] }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== g：びっくりばこの 階段 ==================
      function placeG() {
        const X = at([0, 0, 0]), rt = []; let x = 0, y = 0; down(X(30, 34, 0), [56, 56, 26]); isl('gs0p', X(0, -1, 0), 2.8);
        const run = (k, L, nx) => { const o = X(x, y, 0), bx = []; let px = 4.8, py = 0; L.forEach(([z, T0, ph], n) => { const p = r3([px, py, z]); bx.push({ p, T: T0, ph, v: 18.6 }); body('gs0' + k + n, 'b', add(o, [p[0], p[1] - 0.7, p[2]]), { h: [1.5, 0.7, 1.5], rr: 0.2, surf: ['stage', 'quilt', 'wall'][n % 3] }); coinP([add(o, [p[0], p[1] + 4.4, p[2]])]); px += 3.6; py += 5; }); const E0 = 'gs0' + nx; isl(E0, X(x + px + 0.8, y + py - 1, 0), 2.8); pt('g' + nx, E0, [0, 1.5, 0]); ent('jkb', null, add(o, [px / 2, py / 2, 0]), { id: 'jk' + k, o: r3(o), bx, to: [px + 0.8, py, 0], fl: 'g' + k }); rt.push({ jacks: K.pre + 'jk' + k, to: 'g' + nx, max: 7200 }); x += px + 0.8; y += py; if (nx !== 'z') cp(E0, [0, 1.5, -1.8], 'gc' + nx); };
        run('a', [[0, 4, 0], [2.4, 4, 0.3], [-1.6, 4, 0.65]], 'q'); run('b', [[2, 3.6, 0.2], [-2, 3, 0.5], [2, 3.6, 0.1], [-1.4, 3, 0.7]], 'r'); run('c', [[-2, 3, 0], [2.4, 2.6, 0.4], [-2.4, 3.4, 0.2], [2, 2.6, 0.75], [-1, 3, 0.5]], 'z'); gem('gs0x', X, 12, 12, -9, 'gcr'); ent('heart', 'gs0r', [0, 2, 1.8], {}); return { entry: { b: 'g17gs0p', l: [-1.2, 1.5, 0] }, fw: [1, 0, 0], rt, end: launch('gs0z', [0.8, 1.6, 0], 'gL') };
      }

      // ================== h：こまずもう ==================
      function placeH() {
        const X = at([180, 0, 0]), rt = [], P = 'hs0p'; down(X(0, 8, 0), [30, 24, 30]); isl(P, X(0, -1, 0), 11.4, { surf: 'quilt' }); ent('tpb', null, X(0, 1, 0), { id: 'tp', o: r3(X(0, 0, 0)), R: 7.4, rd: [[1], [1, 1.3], [1.8, 1, 1], [2.6, 1.2, 1.2]], fl: 'ha' }); rt.push({ sumo: K.pre + 'tp', fl: 'ha', max: 9000 }); gem('hs0x', X, 0, 0, -16, 'hcr'); ent('heart', P, [0, 2, 10], {}); return { entry: { b: 'g17' + P, l: [-9.8, 1.6, 0] }, fw: [1, 0, 0], rt, end: launch(P, [9.8, 1.6, 0], 'hL', 'ha') };
      }

      // ================== z：おもちゃばこ（ボス バッコン） ==================
      function placeZ() {
        const H = [12, 9.5, 12], C = [360, H[1], 0], rt = [], h = house('zs0', C, H, null, 1), pl = []; [['y-', 7, 7, 'y+'], ['y-', -7, -7, 'y+'], ['y+', 7, -7, 'y-'], ['y+', -7, 7, 'y-']].forEach(p => { const s = p[0] === 'y-' ? -1 : 1; pl.push({ p: r3([C[0] + p[1], C[1] + s * (H[1] - 0.5), p[2]]), d: p[0], to: p[3] }); });
        ent('boss', h.nm('y-'), h.on('y-', 0, 0, 1.7), { id: 'boss', rad: 1.7, bk: 'box', room: h.gk, cen: r3(C), hh: H, p0: r3([C[0], 1.7, 0]), hp: 5, spd: 2.6, rs: 11, stun: 6, look: 'jackbox', cam: 1, cool: 1, bgl: 1 }); ent('bgl', null, C, { id: 'gv', room: h.gk, pl, rg: 17 }); ent('heart', h.nm('y-'), h.on('y-', 9, -9, 1), {}); ent('heart', h.nm('y+'), h.on('y+', -9, -9, 1), {}); rt.push({ boss: 1, max: 24000 }); ent('shard', h.nm('y-'), h.on('y-', 0, 0, 1.6), { id: 's', req: 'boss' }); return { entry: { b: h.id('y-'), l: h.on('y-', 0, 9, 1) }, rt, last: K.pre + 's' };
      }

      // ================== j：まわりつづける 部屋 ==================
      function placeJ() {
        const L = 74, HH = 6.4, C = [0, HH, 0], rt = [], h = house('js0', C, [L, HH, HH], { 'y-': 'quilt', 'y+': 'quilt', 'z+': 'stage', 'z-': 'stage' }), T0 = 22, W = ['y-', 'z+', 'y+', 'z-']; ent('tmr', null, [-L, HH, 0], { id: 'tm', o: r3([-L + 3, HH, 0]), room: h.gk, T: T0 }); const orbs = [];
        for (let n = 0; n < 18; n++) { const x = -L + 13 + n * 7.4, d = W[Math.floor((n + 1) / 3 + 0.2) % 4], v = [-3.4, 0, 3.4][(n * 2) % 3]; const l = d[0] === 'y' ? h.on(d, x, v, 1.1) : h.on(d, x, v, 1.1); ent('orb', h.nm(d), l, { id: 'o' + (n + 1), rad: 1.2 }); orbs.push(K.pre + 'o' + (n + 1)); }
        for (let n = 0; n < 9; n++) { const x = -L + 20 + n * 14.8, d = W[(n + 1) % 4], q = DV[d], c = [x, HH + q[1] * (HH - 0.7), q[2] * (HH - 0.7)]; body('js0f' + n, 'b', c, { h: [0.7, q[1] ? 0.7 : 2.4, q[1] ? 2.4 : 0.7], rr: 0.2, surf: n % 2 ? 'wall' : 'stage', g: 0, gr: 3 }); }
        cp(h.nm('y+'), h.on('y+', 0, -4, 1), 'jcp'); rt.push({ tumble: K.pre + 'tm', orbs, max: 9000 }); ent('shard', h.nm('y-'), h.on('y-', L - 5, 0, 1.4), { id: 's', req: 'orbs' }); ent('heart', h.nm('y-'), h.on('y-', 0, 0, 1), {}); rt.push({ tumbleend: K.pre + 'tm', max: 3600 }); return { entry: { b: h.id('y-'), l: h.on('y-', -L + 2, 0, 1) }, fw: [1, 0, 0], rt, last: K.pre + 's' };
      }

      // ================== k：さいころの 星と 展開図 ==================
      function placeK() {
        const rt = [], P = 'ks0p', hs = 4.6; body(P, 'b', [0, 0, 0], { h: [hs, hs, hs], rr: 0.5, surf: 'wall', gr: 12 }); ent('nfd', P, [0, 0, 0], { id: 'nf', hs, nn: 3, rd: [[0, 2, 0], [1, 0, 2], [2, 2, 1], [5, 0, 0], [3, 0, 2], [4, 2, 2], [5, 2, 1], [1, 0, 0], [3, 2, 0]], fl: 'kk' }); rt.push({ net: K.pre + 'nf', fl: 'kk', max: 9000 }); const top = [0, hs + 1, 0]; ent('lumi', P, top, { id: 'l0', n2: 0, req: 'kk' }); rt.push({ to: K.pre + 'l0', tol: 1.0, max: 3600 }); ent('crystal', P, [0, -hs - 1, 0], { id: 'kcr' }); return { entry: { b: 'g17' + P, l: [-3, hs + 0.5, 3] }, fw: [1, 0, 0], rt, end: launch(P, [3, hs + 0.7, -3], 'kL', 'kk') };
      }

      // ================== l：まわして おなじ 形 ==================
      function placeL() {
        const X = at([140, 0, 0]), rt = [], P = 'ls0p'; down(X(0, 8, 0), [32, 24, 30]); slab(P, X, 0, 0, 0, 11, 9.6); const F = '1.0 2.0 0.1 1.1 1.2', N = '0.0 0.1 1.1 1.2 1.3', Q = '0.0 1.0 0.1 1.1 0.2', L4 = '0.0 0.1 0.2 0.3 1.0', Y = '0.0 0.1 0.2 0.3 1.1', q = (p, g, o) => ({ p: cells(p), g, o: o.split(' ').map(s => { const m = s.split('.'); return m[2] ? [+m[0], +m[1], cells({ F, N, Q, L4, Y }[m[2]])] : [+m[0], +m[1]]; }) });
        ent('smt', null, X(0, 1, 0), { id: 'sm', o: r3(X(2.4, 0, 0)), rd: [q(L4, 1, '1.1 2.0 0.1'), q(Q, 0, '1.0 1.1 3.1 2.1'), q(F, 2, '0.1 1.1 3.0 2.1'), q(N, 3, '1.1 0.1 2.0.L4 1.0 3.1'), q(Y, 4, '2.1 0.1 1.0.L4 3.1 3.0 1.1')], fl: 'll' }); rt.push({ turnsame: K.pre + 'sm', fl: 'll', max: 7200 }); ent('lumi', P, [-6.5, 2, 5], { id: 'l1', n2: 1, req: 'll' }); rt.push({ to: K.pre + 'l1', tol: 1.0 }); gem('ls0x', X, 0, 0, 15.6, 'lcr'); ent('heart', P, [-9.6, 1.8, -8], {}); return { entry: { b: 'g17' + P, l: [-9.4, 1.3, 0] }, fw: [1, 0, 0], rt, end: launch(P, [-9.4, 1.4, 7.6], 'lL', 'll') };
      }

      // ================== m：ばらばらの 絵 ==================
      function placeM() {
        const X = at([280, 0, 0]), rt = [], P = 'ms0p'; down(X(0, 8, 0), [32, 26, 30]); isl(P, X(0, -1, 0), 10.6, { surf: 'quilt' }); const I = [0.34, 0, 0, 0.3], d = (a, b0, c, e) => [a, b0, c, e]; ent('pvw', null, X(0, 1, 0), { id: 'pv', o: r3(X(0, 0, 0)), rd: [{ s: [-4, 3], k: 0, d: [I, d(-0.3, 0, 0, -0.34)] }, { s: [2.4, -5.4], k: 1, d: [d(0.3, 0.1, 0, 0.3), d(-0.3, 0, 0.12, -0.3), d(0, -0.32, 0.3, 0)] }, { s: [-6, -3.6], k: 2, d: [d(0, 0.34, -0.3, 0), d(-0.32, 0, 0, 0.3), d(0.3, -0.2, 0.1, -0.3)] }, { s: [4.6, 5], k: 3, d: [d(0.3, 0.2, -0.2, 0.3), d(-0.3, 0.2, 0.2, 0.3), d(0.2, -0.3, 0.3, 0.2), d(-0.2, -0.3, -0.3, 0.2)] }], fl: 'mm' }); rt.push({ picture: K.pre + 'pv', fl: 'mm', max: 7200 });
        ent('lumi', P, [0, 2, 0], { id: 'l2', n2: 2, req: 'mm' }); gem('ms0x', X, 0, 0, 15.6, 'mcr'); ent('heart', P, [-9, 2, 0], {}); return { entry: { b: 'g17' + P, l: [-8.6, 1.5, 3] }, fw: [1, 0, 0], rt, last: K.pre + 'l2' };
      }

      const foe = (bid, l, look, o) => ent('walker', bid, l, Object.assign({ l0: r3(l), ax: [0, 1, 0], ph: 0, w: 0.4, flat: 1, c: r3(l), look }, o || {}));
      // 道の わきの てき（この 銀河だけの すがた。通りみちには いない）
      [['cs0c', [8.8, 1.5, -6.1], 'windmouse', { w: 0.8, dash: { T: 2.8, d: 0.5 } }], ['cs0b', [8.8, 1.5, -6.1], 'windmouse', { w: 0.5, dash: { T: 3.4, d: 0.5 } }], ['es0a', [4.4, 1.5, -5.5], 'windmouse', { w: 0.8, dash: { T: 2.8, d: 0.5 } }], ['es0b', [4.8, 1.5, -5.5], 'windmouse', { w: 0.5, dash: { T: 3.4, d: 0.5 } }], ['ls0p', [9.2, 1.5, 7.6], 'windmouse', { w: -0.8, dash: { T: 2.8, d: 0.5 } }]].forEach(([p, q, look, o]) => foe(p, q, look, Object.assign({ c: [q[0] - 1.1, q[1], q[2]] }, o)));
      [['ds0a', [-6.1, 1.5, 6]], ['ds0b', [7.8, 1.5, 6]], ['hs0p', [5.7, 1.5, -6.3]]].forEach(([p, q]) => ent('spike', p, q, { look: 'tack' }));
      const trip = K.trip; void sinD; void cosD; void coinR; void PI;
      trip('g17m1', [placeA, placeB, placeC], { mech: ['rollroom', 'blocktower', 'minimodel'], goal: 'cross', name: T('かべは ゆかで てんじょうは ゆか', 'Every Wall Is a Floor'), desc: T('部屋を ころころ まわして 大きな ボタンを ころがし、つみ木を つんで のぼり、小さい 模型で 大きい 家具を うごかそう', 'Tip the room to roll a giant button, stack blocks to climb, and nudge a tiny model to move the real furniture.') });
      trip('g17m2', [placeD, placeE, placeF], { mech: ['patchwork', 'threadpath', 'dominosize'], goal: 'cross', name: T('ケイトの なくした ボタン', 'Yarna\'s Lost Buttons'), desc: T('布を すきまなく しきつめ、みじかい 道じゅんで ボタンに 糸を とおし、ドミノを さいごまで たおそう', 'Fit the patches together without a gap, thread the buttons by the shortest way round, and set dominoes that fall right to the end.') },
        { id: 'g17x1', after: 0, pl: 'g17ds0c', pos: [[-8.6, 1.4, -7.4], [8.6, 1.4, 7.4]], o: [90, 26, -70], trig: 'button', dz: -30, sec: { k: 'corridor', n: 6, side: 1 }, name: T('やねうらの まわりろうか', 'The Attic That Turns'), desc: T('屋根うらには、ケイトも しらない 部屋が ある', 'Up in the attic is a room even Yarna never knew about.'), hint: T('布を しきつめる さいごの 島の すみに、おせる いたが ある', 'There are plates to press in the corners of the last patchwork island') });
      trip('g17m3', [placeG, placeH, placeZ], { kind: 'boss', shard: 'g17m3s', mech: ['jackstairs', 'topsumo', 'glovebait'], goal: 'boss', name: T('ボス びっくりバッコン', 'Boss: Jack-in-the-Bonk'), desc: T('かごの 中の いたは、バッコンの グローブで しか おせない。いたの 前に さそって パンチを よけると、部屋が さかさま！', 'Only Bonk\'s glove can reach the caged plates. Lure a punch at one, dodge, and the whole room flips over!'), par: 260 });
      trip('g17m4', [placeJ], { kind: 'comet', mech: ['tumbleroom'], goal: 'comet', name: T('おもちゃの すいせい', 'Toybox Comet'), desc: T('ずっと まわりつづける 部屋。つぎに 床に なる かべを 考えて、かけらを あつめよう', 'The room never stops turning. Think about which wall will be the floor next and gather the orbs.'), par: 100 });
      trip('g17hunt', [placeK, placeL, placeM], { kind: 'hunt', mech: ['netcube', 'turnsame', 'splitpicture'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('ひらいた さいころの 図を 読み、まわすと おなじ 形を 見つけ、ばらばらの 絵が かさなる 場所に 立とう', 'Read a cube laid out flat, find the shape that matches when turned, and stand where a broken picture comes together.'), par: 180 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesDollhouse = api;
})(typeof window !== 'undefined' ? window : globalThis);
