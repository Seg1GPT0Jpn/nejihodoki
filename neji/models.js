// ネジほどき：分解するもの（11〜26番目）。1〜10番目は index.html の中。
// どの部品にも ネジの候補が1つ以上いる。候補の先に ほかの部品があると、その部品が外れるまで抜けない（index.html の computeBlockers）
window.NejiModels = function (THREE, V, PI) {
  'use strict';
  const H = PI / 2, X = [0, 0, H], Z = [H, 0, 0];           // 円柱の向き：X = 横（a=0 が上）、Z = 前後（a=-H が上、cap +1 が手前）
  const ball = (r, a, b) => new THREE.SphereGeometry(r, a || 16, b || 12), bx = (x, y, z) => new THREE.BoxGeometry(x, y, z), cy = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n || 20), cone = (r, h, n) => new THREE.ConeGeometry(r, h, n || 20), tor = (r, t, n) => new THREE.TorusGeometry(r, t, 8, n || 28);
  const M = { metal: .65, rough: .3 }, GL = { opacity: .45, rough: .08, metal: .1 };
  const four = (x, z) => [[-x, -z], [x, -z], [-x, z], [x, z]], ring = (n, o) => Array.from({ length: n }, (_, i) => (o || 0) + i * 2 * PI / n);
  // おうぎ形の板（ケーキやピザの1切れ）：半径 r、厚さ h、角度 a0 から len
  const wedge = (b, r, h, y, a0, len, color, opts) => { const p = b.cyl(r, h, [0, y, 0], color, null, opts); p.mesh.geometry.dispose(); const s = new THREE.Shape(); s.moveTo(0, 0); for (let i = 0; i <= 14; i++) { const a = a0 + len * i / 14; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h - .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .02, bevelSegments: 2 }); g.rotateX(H); g.translate(0, h / 2 - .03, 0); g.computeBoundingSphere(); p.mesh.geometry = g; return p; };
  return [
  { name: 'おいわいケーキ', build(b) {
    const plate = b.cyl(2.3, .16, [0, .1, 0], 0xf4f2ec, null, { rough: .2 }); b.cap(plate, -1, [[.3, 0], [.6, 2], [.6, 4], [.8, 5.4]]); b.cap(plate, 1, [[.94, .8], [.94, 3], [.94, 5]]);
    const T1 = [0xf6d9a8, 0xf3cf98], C1 = 0xfff4ea, P1 = 0xff9db8;
    for (let k = 0; k < 6; k++) { const a = k * PI / 3, m = a + PI / 6; const w = wedge(b, 1.95, .95, .68, a, PI / 3, T1[k % 2]); w.r = 1.95; w.h = .95; b.side(w, [[m, .1], [m + .3, -.5], [m - .3, -.5]]); b.cap(w, 1, [[.55, m], [.85, m + .2]]); }
    const cr = b.cyl(1.98, .12, [0, 1.24, 0], C1); b.cap(cr, 1, [[.88, .3], [.88, 1.6], [.88, 2.9], [.88, 4.2], [.88, 5.4], [.2, 0]]);
    for (const a of ring(12)) b.deco(cr, ball(.16), P1, [Math.cos(a) * 1.86, .1, Math.sin(a) * 1.86]);
    for (let k = 0; k < 4; k++) { const a = k * H + .4, m = a + H / 2; const w = wedge(b, 1.3, .85, 1.74, a, H, k % 2 ? 0x8a5236 : 0x9a6040); w.r = 1.3; w.h = .85; b.side(w, [[m, .2], [m + .4, -.4], [m - .4, -.4]]); b.cap(w, 1, [[.6, m]]); }
    const c2 = b.cyl(1.33, .12, [0, 2.23, 0], P1); b.cap(c2, 1, [[.55, .5], [.55, 2.1], [.55, 3.7], [.55, 5.2]]);
    for (const a of ring(10)) b.deco(c2, ball(.12), C1, [Math.cos(a) * 1.24, .08, Math.sin(a) * 1.24]);
    for (const a of ring(5, .3)) { const s = b.cyl(.19, .3, [Math.cos(a) * 1.02, 2.46, Math.sin(a) * 1.02], 0xe83f55); b.cap(s, 1, [[0, 0]]); b.deco(s, cone(.1, .1, 6), 0x4f9a4a, [0, .02, .17], [H, 0, 0]); }
    const top = b.cyl(.55, .5, [0, 2.55, 0], C1); b.side(top, [[.2, 0], [2.3, 0], [4.4, 0]]); b.cap(top, 1, [[.8, 1], [.8, 3.1], [.8, 5.2]]);
    [0x3e8ef7, 0xf5c518, 0x30a46c].forEach((c, i) => { const a = i * 2 * PI / 3, q = b.cyl(.09, .8, [Math.cos(a) * .27, 3.2, Math.sin(a) * .27], c); b.side(q, [[a, .1]]); b.deco(q, cone(.07, .2, 10), 0xffc24a, [0, .52, 0], null, { rough: .2 }); });
  } },
  { name: '潜水艦', build(b) {
    const Y = 0xf2b32a, D = 0x35566b, C = 0xf0e3c2, y = 1.75;
    for (const x of [-1, 1]) { const st = b.box([.4, .8, 1.6], [x * 1.1, .4, 0], D); b.sc(st, x > 0 ? '+x' : '-x', [[-.6, -.4], [.6, -.4]]); b.sc(st, '-y', [[0, 0]]); }
    const eng = b.cyl(.45, 1, [-1.1, y, 0], 0x9aa5ad, X, M); b.side(eng, [[0, 0], [2.1, .4], [4.2, -.4]]); b.cap(eng, 1, [[0, 0]]);
    const seat = b.box([.6, .5, .7], [.5, y - .3, 0], 0xd9534f); b.sc(seat, '+y', [[0, 0]]); b.sc(seat, '+z', [[0, 0]]); b.sc(seat, '-z', [[0, 0]]);
    const desk = b.box([.3, .6, .9], [1.2, y - .1, 0], 0x5b8fb9); b.sc(desk, '-x', [[-.5, .4], [.5, .4]]); b.sc(desk, '+x', [[0, 0]]); b.deco(desk, ball(.08), 0x7fe08a, [-.17, .1, 0]);
    // 船体：前後3つの輪切りを、上下2枚ずつ
    for (const [x, w] of [[-1.25, 1.25], [0, 1.2], [1.25, 1.25]]) for (const s of [0, 1]) {
      const p = b.cyl(1.05, w, [x, y, 0], Y, X, { side: THREE.DoubleSide }); p.mesh.geometry.dispose(); const g = new THREE.CylinderGeometry(1.05, 1.05, w - .03, 24, 1, true, s ? 0 : PI, PI); g.computeBoundingSphere(); p.mesh.geometry = g;
      // 円柱の角度 th：(sin th, cos th)。上半分は 局所 +x
      const c = s ? 0 : PI; b.side(p, [[c, .6], [c, -.6], [c + 1.1, 0], [c - 1.1, 0], ...(x === 0 ? [] : [[c + .5, .1]])]);
    }
    const bow = b.shell(1.05, [1.88, y, 0], C, H, PI, 0, PI, { rough: .4 }); bow.mesh.scale.x = .7; b.raw(bow, V(1.05, 0, 0), V(1, 0, 0)); b.sph(bow, [[1.0, PI - .8], [1.0, PI + .8], [2.2, PI]]);
    const tail = b.cyl(1.05, .9, [-2.3, y, 0], D, X); tail.mesh.geometry.dispose(); tail.mesh.geometry = new THREE.CylinderGeometry(1.03, .35, .9, 28); tail.mesh.geometry.computeBoundingSphere(); b.raw(tail, V(.72, 0, 0), V(1, -.7, 0)); b.raw(tail, V(-.72, 0, 0), V(-1, -.7, 0)); b.raw(tail, V(0, 0, .72), V(0, -.7, 1)); b.raw(tail, V(0, 0, -.72), V(0, -.7, -1));
    const prop = b.cyl(.2, .3, [-2.9, y, 0], 0xc9a46a, X, M); b.cap(prop, 1, [[0, 0]]); for (const a of [0, H]) b.deco(prop, bx(.16, .05, 1.5), 0xd9b45a, [0, .05, 0], [0, a, 0], M);
    for (const s of [-1, 1]) { const f = b.box([.8, .1, .9], [-1.6, y, s * 1.35], D); b.sc(f, '+y', [[0, .3 * s], [0, -.5 * s]]); b.sc(f, '-y', [[0, .5 * s]]); }
    for (const s of [-1, 1]) for (const x of [-.9, 0, .9]) { const w = b.cyl(.3, .14, [x, y + .1, s * 1.05], C, Z, { rough: .3 }); b.cap(w, s, [[.75, s > 0 ? 0 : PI], [.75, s > 0 ? PI : 0]]); b.deco(w, cy(.2, .2, .16), 0x8fd3ee, [0, 0, 0], null, { rough: .05 }); }
    const tow = b.box([1.2, .75, .7], [.1, y + 1.3, 0], D); b.sc(tow, '+z', [[-.6, 0], [.6, 0]]); b.sc(tow, '-z', [[0, 0]]); b.sc(tow, '+x', [[0, 0]]); b.sc(tow, '+y', [[-.7, 0], [.8, 0]]);
    const hat = b.cyl(.3, .14, [-.15, y + 1.74, 0], 0xe5484d); b.cap(hat, 1, [[0, 0], [.7, 1]]);
    const per = b.cyl(.09, .9, [.5, y + 2.05, 0], 0x9aa5ad, null, M); b.side(per, [[0, -.2], [PI, .3]]); b.deco(per, bx(.36, .18, .18), 0x9aa5ad, [.12, .42, 0], null, M);
  } },
  { name: 'グランドピアノ', build(b) {
    const K = 0x2a2530, R = 0x8d2f3a, W = 0xf7f3ea, G = 0xd9b45a;
    for (const [x, z] of [[-1.5, 1], [1.5, 1], [-.9, -1.5]]) { const l = b.cyl(.16, 1.5, [x, .8, z], K); b.side(l, [[H, .1], [0, -.5]]); b.cap(l, -1, [[0, 0]]); b.deco(l, ball(.17), G, [0, -.68, 0], null, M); }
    const ped = b.box([.6, .1, .3], [0, .5, .9], G, null, M); b.sc(ped, '+z', [[-.5, 0], [.5, 0]]); b.sc(ped, '-y', [[0, 0]]);
    const bot = b.box([3.6, .16, 3], [0, 1.62, -.1], K); b.sc(bot, '-y', [[-.8, .8], [.8, .8], [0, 0], [-.5, -.8], [.6, -.5]]);
    const fr = b.box([3.1, .1, 2], [0, 1.82, -.45], G, null, M); b.sc(fr, '+y', [[-.85, -.8], [.85, -.8], [-.85, .75], [.85, .75], [0, .3]]);
    for (let i = 0; i < 9; i++) b.deco(fr, cy(.012, .012, 1.8, 6), 0xf4f2ec, [-1.2 + i * .3, .08, 0], Z, M);
    for (const s of [-1, 1]) { const w = b.box([.18, .7, 3], [s * 1.75, 2.0, -.1], K); b.sc(w, s > 0 ? '+x' : '-x', [[-.8, 0], [.8, 0], [0, -.4]]); b.sc(w, '+y', [[0, .75]]); }
    const bk = b.box([3.3, .7, .18], [0, 2, -1.55], K); b.sc(bk, '-z', [[-.8, 0], [.8, 0], [0, .3]]);
    const key = b.box([3.2, .16, .62], [0, 1.95, 1.05], W); b.sc(key, '+z', [[-.8, 0], [0, 0], [.8, 0]]); b.sc(key, '+y', [[-.93, .5], [.93, .5]]);
    for (let i = 0; i < 14; i++) if (![2, 6, 9, 13].includes(i)) b.deco(key, bx(.1, .1, .36), 0x222026, [-1.42 + i * .22, .11, -.1]);
    const fall = b.box([3.2, .5, .1], [0, 2.25, .7], R); b.sc(fall, '+z', [[-.7, .3], [.7, .3]]); b.sc(fall, '-z', [[0, 0]]);
    const lid2 = b.box([3.5, .1, 1.0], [0, 2.42, .15], K); b.sc(lid2, '+y', [[-.8, .2], [.8, .2], [0, -.4]]);
    const lid = b.box([3.6, .12, 2.2], [-.55, 3.25, -.75], K, [0, 0, .62]); b.sc(lid, '+y', [[-.8, -.7], [.8, -.7], [-.8, .7], [.8, .7], [0, 0]]); b.sc(lid, '-y', [[.6, .5], [-.4, 0], [.5, -.6]]);
    const prop = b.cyl(.05, 1.4, [1.2, 3.0, -.4], G, [0, 0, .2], M); b.side(prop, [[H, .1]]);
    const st = b.box([1.3, .75, .07], [0, 2.85, .35], R, [-.25, 0, 0]); b.sc(st, '+z', [[-.75, -.6], [.75, -.6]]); b.sc(st, '-z', [[0, 0]]); b.deco(st, bx(.9, .6, .03), 0xfffdf4, [0, .05, .06]);
    const cu = b.box([1.3, .26, .75], [0, 1.15, 2.2], R); b.sc(cu, '+y', [[-.6, 0], [.6, 0], [0, 0]]); for (const [x, z] of four(.5, .25)) b.deco(cu, cy(.06, .06, 1), K, [x, -.6, z]);
  } },
  { name: 'メリーゴーランド', build(b) {
    const A = 0xe8536f, W = 0xfff4e2, G = 0xe8b84a, B = 0x4a7fd6;
    const base = b.cyl(2.35, .3, [0, .16, 0], A); b.cap(base, -1, [[.4, 0], [.7, 2], [.7, 4.2]]); b.side(base, ring(6).map(a => [a, 0]));
    const fl = b.cyl(2.1, .14, [0, .39, 0], W); b.cap(fl, 1, [[.5, .4], [.5, 2.5], [.5, 4.6], [.92, 1.2], [.92, 3.3], [.92, 5.4]]);
    const core = b.cyl(.55, 2.6, [0, 1.78, 0], 0xf6d9a8); b.side(core, [[0, .5], [1.6, -.3], [3.1, .5], [4.7, -.3]]);
    for (let k = 0; k < 4; k++) { const a = k * H + .78, m = b.box([.62, 1.5, .08], [Math.cos(a) * .6, 1.75, Math.sin(a) * .6], k % 2 ? B : 0x59b88a, [0, H - a, 0], { rough: .15 }); b.sc(m, '+z', [[0, .75], [0, -.75]]); }
    ring(6).forEach((a, k) => {
      const x = Math.cos(a) * 1.55, z = Math.sin(a) * 1.55, y = 1.25 + (k % 2) * .35;
      const po = b.cyl(.06, 2.5, [x, 1.72, z], G, null, M); b.side(po, [[a, .85], [a, -.8]]);
      const h = b.box([.4, .42, .95], [x * 1.0, y, z], [W, 0x9a6040, 0xc9d2d9][k % 3], [0, -a, 0]); b.sc(h, '+x', [[-.5, 0], [.5, 0]]); b.sc(h, '+y', [[0, -.75]]);
      b.deco(h, bx(.22, .5, .24), [W, 0x9a6040, 0xc9d2d9][k % 3], [0, .35, .45], [-.35, 0, 0]); b.deco(h, bx(.2, .2, .4), [W, 0x9a6040, 0xc9d2d9][k % 3], [0, .55, .62]); b.deco(h, bx(.44, .1, .36), [A, B, 0x8e4ec6][k % 3], [0, .22, -.05]);
      for (const [i, j] of four(.13, .34)) b.deco(h, cy(.05, .05, .36, 8), G, [i, -.34, j]);
    });
    const rim = b.cyl(2.3, .34, [0, 3.13, 0], W); b.side(rim, ring(8, .2).map(a => [a, 0])); b.cap(rim, -1, [[.5, 1], [.5, 3.1], [.5, 5.2]]); for (const a of ring(16)) b.deco(rim, ball(.08, 8, 6), 0xffe07a, [Math.cos(a) * 2.32, -.05, Math.sin(a) * 2.32], null, { rough: .1 });
    for (let k = 0; k < 8; k++) { const p = b.cyl(2.35, 1.1, [0, 3.85, 0], k % 2 ? W : A); p.mesh.geometry.dispose(); const g = new THREE.CylinderGeometry(.25, 2.4, 1.1, 5, 1, true, k * PI / 4, PI / 4); g.computeBoundingSphere(); p.mesh.geometry = g; p.mat.side = THREE.DoubleSide; const m = (k + .5) * PI / 4, n = V(Math.sin(m), 1.95, Math.cos(m)); for (const [yf, r] of [[-.3, 1.62], [.2, 1.1]]) b.raw(p, V(Math.sin(m) * r, yf * 1.1 * .5, Math.cos(m) * r).add(V(0, .02, 0)), n.clone()); }
    const kn = b.cyl(.3, .3, [0, 4.5, 0], G, null, M); b.cap(kn, 1, [[.6, 0], [.6, PI]]); b.deco(kn, ball(.2), A, [0, .3, 0]);
  } },
  { name: 'おとぎの城', build(b) {
    const S = 0xe9dfd0, S2 = 0xd6c8b4, R = 0x4a6fc0, G = 0xe8b84a;
    const isle = b.cyl(2.5, .35, [0, .18, 0], 0x6fae5c); b.cap(isle, -1, [[.3, 0], [.7, 2], [.7, 4.2]]); b.cap(isle, 1, [[.93, H], [.93, 0], [.93, PI], [.93, -H]]);
    for (const s of [-1, 1]) { const w = b.box([.22, 1.2, 2.6], [s * 1.45, .95, 0], S); b.sc(w, s > 0 ? '+x' : '-x', [[-.5, .3], [.5, .3], [0, -.4]]); for (const z of [-.9, -.3, .3, .9]) b.deco(w, bx(.24, .22, .3), S, [0, .7, z]); }
    const wb = b.box([2.6, 1.2, .22], [0, .95, -1.45], S); b.sc(wb, '-z', [[-.6, .3], [.6, .3], [0, -.4]]); const wf = b.box([2.6, 1.2, .22], [0, .95, 1.45], S); b.sc(wf, '+z', [[-.8, .5], [.8, .5], [-.8, -.5], [.8, -.5]]); for (const w of [wb, wf]) for (const x of [-1, -.35, .35, 1]) b.deco(w, bx(.3, .22, .24), S, [x, .7, 0]);
    const gate = b.box([.95, 1, .16], [0, .85, 1.62], 0x7a4a2e); b.sc(gate, '+z', [[-.6, .6], [.6, .6], [0, -.7]]); for (const x of [-.25, 0, .25]) b.deco(gate, bx(.05, .95, .04), 0x4a2c1a, [x, 0, .09]);
    const br = b.box([.95, .1, .9], [0, .42, 2.15], 0x9a6a3f); b.sc(br, '+y', [[-.7, .6], [.7, .6]]); b.sc(br, '+z', [[0, 0]]);
    for (const [x, z] of four(1.45, 1.45)) { const t = b.cyl(.5, 2, [x, 1.35, z], S2); const o = Math.atan2(z, x); b.side(t, [[o, .4], [o + .9, -.3], [o - .9, -.3]]); b.cap(t, 1, [[.5, 1]]); const c = b.cyl(.6, .9, [x, 2.8, z], R); c.mesh.geometry.dispose(); c.mesh.geometry = cone(.66, .95, 28); c.mesh.geometry.computeBoundingSphere(); for (const a of [o + .5, o - .5]) b.raw(c, V(Math.cos(a) * .36, -.03, Math.sin(a) * .36), V(Math.cos(a), .7, Math.sin(a))); b.deco(c, cy(.02, .02, .4), G, [0, .6, 0]); b.deco(c, bx(.26, .16, .02), 0xe5484d, [.14, .7, 0]); b.deco(t, bx(.16, .34, .1), 0x3a4a6a, [Math.cos(o) * .47, .1, Math.sin(o) * .47], [0, H - o, 0]); }
    const keep = b.box([1.5, 2.3, 1.5], [0, 1.5, -.2], S); b.sc(keep, '+z', [[-.6, .6], [.6, .6], [0, -.3]]); b.sc(keep, '-z', [[-.5, .6], [.5, .6], [0, 0]]); b.sc(keep, '+x', [[0, .5], [.4, -.4]]); b.sc(keep, '-x', [[0, .5], [-.4, -.4]]); b.sc(keep, '+y', [[.8, .8], [-.8, .8]]);
    const tre = b.box([.6, .4, .5], [.95, .56, .6], G, null, M); b.sc(tre, '+y', [[0, 0]]); b.sc(tre, '-z', [[0, 0]]); b.sc(tre, '+z', [[0, 0]]);
    const up = b.cyl(.55, 1.1, [0, 3.2, -.2], S2); b.side(up, [[H, .2], [0, -.3], [PI, -.3], [-H, .2]]); const cap = b.cyl(.7, 1.2, [0, 4.4, -.2], R); cap.mesh.geometry.dispose(); cap.mesh.geometry = cone(.75, 1.3, 32); cap.mesh.geometry.computeBoundingSphere(); for (const a of ring(3, .5)) b.raw(cap, V(Math.cos(a) * .42, -.08, Math.sin(a) * .42), V(Math.cos(a), .58, Math.sin(a))); b.deco(cap, ball(.1), G, [0, .7, 0], null, M);
    const bal = b.box([.9, .12, .5], [0, 2.3, .75], G, null, M); b.sc(bal, '+z', [[-.6, 0], [.6, 0]]); b.sc(bal, '-y', [[0, 0]]);
  } },
  { name: '空とぶ気球', build(b) {
    const cols = [0xe8536f, 0xffc24a, 0x3fb6d6, 0xfff4e2], y = 3.45, r = 1.6;
    const bas = b.box([1, .12, 1], [0, .12, 0], 0x7a4a2e); b.sc(bas, '-y', [[-.6, -.6], [.6, .6], [0, 0], [.6, -.6]]);
    for (const s of [-1, 1]) { const w = b.box([1.06, .75, .1], [0, .5, s * .5], 0xb9854a); b.sc(w, s > 0 ? '+z' : '-z', [[-.7, .4], [.7, .4], [0, -.4]]); const v = b.box([.1, .75, .9], [s * .5, .5, 0], 0xa87440); b.sc(v, s > 0 ? '+x' : '-x', [[-.6, 0], [.6, 0]]); b.deco(w, cy(.07, .07, 1.2), 0x6a4226, [0, .4, 0], X); b.deco(v, cy(.07, .07, 1.2), 0x6a4226, [0, .4, 0], Z); }
    for (const [x, z] of four(.62, .5)) { const s = b.box([.2, .36, .2], [x, .45, z * .5], 0xd9b77f); b.sc(s, x > 0 ? '+x' : '-x', [[0, 0]]); }
    const bur = b.cyl(.2, .4, [0, 1.35, 0], 0xc9a46a, null, M); b.side(bur, [[0, 0], [PI, 0], [H, 0]]); b.deco(bur, cone(.12, .35, 12), 0xffa83a, [0, .36, 0]);
    for (const [x, z] of four(.48, .48)) { const p = b.cyl(.04, 1.1, [x, 1.4, z], 0xd9c7a0); b.side(p, [[Math.atan2(z, x), 0]]); }
    const mouth = b.cyl(.72, .2, [0, 1.95, 0], 0x8a3a4a); b.side(mouth, [[0, 0], [H, 0], [PI, 0], [-H, 0]]); b.cap(mouth, -1, [[.75, .8], [.75, 3.9]]);
    const core = b.cyl(.5, .5, [0, y, 0], 0xfff4e2); b.cap(core, 1, [[.4, 0]]); b.cap(core, -1, [[.4, 2]]); b.side(core, [[0, 0], [PI, 0], [H, 0]]); b.deco(core, ball(.35), 0xffd98a, [0, .35, 0]);
    for (let k = 0; k < 8; k++) { const m = (k + .5) * PI / 4; const u = b.shell(r, [0, y, 0], cols[k % 4], k * PI / 4, PI / 4 - .012, .28, 1.28); b.sph(u, [[.7, m], [1.25, m + .15]]); const l = b.shell(r, [0, y, 0], cols[(k + 1) % 4], k * PI / 4, PI / 4 - .012, 1.57, 1.1); b.sph(l, [[1.9, m], ...(k % 2 ? [[2.4, m]] : [])]); }
    const top = b.shell(r + .03, [0, y, 0], 0x8a3a4a, 0, 2 * PI, 0, .32); b.sph(top, [[.2, 0], [.2, 2.1], [.2, 4.2]]);
  } },
  { name: '蒸気機関車', build(b) {
    const K = 0x2f3a40, R = 0xc8413c, G = 0xd9b45a, B = 0x2f6f5c;
    for (const s of [-1, 1]) { const rail = b.box([5, .12, .14], [0, .06, s * .75], 0x8d989f, null, M); b.sc(rail, s > 0 ? '+z' : '-z', [[-.8, 0], [0, 0], [.8, 0]]); }
    const fr = b.box([4.4, .25, 1.1], [0, .95, 0], R); b.sc(fr, '-y', [[-.8, 0], [.8, 0], [0, .5], [0, -.5]]); b.sc(fr, '+z', [[-.95, 0], [.95, 0]]);
    for (const s of [-1, 1]) { for (const [x, r] of [[-1.5, .58], [-.2, .58], [1.05, .42], [1.85, .42]]) { const w = b.cyl(r, .16, [x, .12 + r, s * .78], K, Z); b.cap(w, s, [[.65, 0], [.65, PI], [0, 0]]); b.deco(w, tor(r * .82, .04), R, [0, s * .08, 0], Z); for (const a of [0, 1.05, 2.1]) b.deco(w, bx(r * 1.5, .04, .06), R, [0, s * .08, 0], [0, a, 0]); }
      const rod = b.box([1.7, .13, .08], [-.85, .7, s * .95], 0xc9d2d9, null, M); b.sc(rod, s > 0 ? '+z' : '-z', [[-.8, 0], [.8, 0]]); }
    const coal = b.box([.7, .7, .8], [-1.05, 1.7, 0], 0x1f2326); b.sc(coal, '+x', [[0, 0]]); b.sc(coal, '+z', [[0, 0]]); b.sc(coal, '-z', [[0, 0]]); b.deco(coal, ball(.15), 0xff8a3a, [.3, 0, 0]);
    const tube = b.cyl(.42, 2.4, [.85, 1.75, 0], 0xb5653a, X, M); b.side(tube, [[0, .5], [H, -.4], [-H, .3], [PI, 0]]);
    for (const [x, w] of [[.15, .85], [1, .8], [1.8, .75]]) for (const s of [0, 1]) { const p = b.cyl(.72, w, [x, 1.75, 0], B, X, { side: THREE.DoubleSide }); p.mesh.geometry.dispose(); const g = new THREE.CylinderGeometry(.72, .72, w - .02, 22, 1, true, s ? 0 : PI, PI); g.computeBoundingSphere(); p.mesh.geometry = g; const c = s ? 0 : PI; b.side(p, s ? [[c + .9, 0], [c - .9, 0], [c + .5, .5]] : [[c + 1.1, 0], [c - 1.1, 0]]); }
    const face = b.cyl(.74, .14, [2.25, 1.75, 0], K, X); b.cap(face, -1, [[.75, .5], [.75, 2.6], [.75, 4.7], [0, 0]]); b.deco(face, tor(.5, .04), G, [0, -.08, 0], Z, M);
    const lamp = b.cyl(.2, .3, [2.2, 2.6, 0], G, X, M); b.cap(lamp, -1, [[0, 0]]); b.side(lamp, [[0, 0]]);
    const chi = b.cyl(.24, .8, [1.8, 2.75, 0], K); b.side(chi, [[H, 0], [-H, 0]]); b.cap(chi, 1, [[.6, 0]]); b.deco(chi, cy(.36, .24, .25), R, [0, .45, 0]);
    const dome = b.cyl(.3, .4, [.8, 2.6, 0], G, null, M); b.cap(dome, 1, [[.5, 0], [.5, PI]]); b.side(dome, [[H, 0]]);
    const bell = b.cyl(.16, .3, [.2, 2.6, 0], G, null, M); b.cap(bell, 1, [[0, 0]]);
    for (const s of [-1, 1]) { const w = b.box([1.5, 1.7, .12], [-1.35, 1.95, s * .78], B); b.sc(w, s > 0 ? '+z' : '-z', [[-.8, .8], [.8, .8], [-.8, -.7], [.8, -.7]]); b.deco(w, bx(.6, .55, .14), 0x9fd3e6, [0, .25, 0], null, { rough: .1 }); }
    const cb = b.box([.12, 1.7, 1.5], [-2.1, 1.95, 0], B); b.sc(cb, '-x', [[-.6, .7], [.6, .7], [-.6, -.7], [.6, -.7]]); const cf = b.box([.12, 1.0, 1.45], [-.62, 2.3, 0], B); b.sc(cf, '+x', [[-.75, .7], [.75, .7]]);
    const roof = b.box([2, .16, 2], [-1.35, 2.9, 0], K); b.sc(roof, '+y', [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8], [0, 0]]);
    const cow = b.box([.5, .5, 1.4], [2.45, .55, 0], R, [0, 0, .5]); b.sc(cow, '+x', [[-.6, 0], [.6, 0]]); b.sc(cow, '+y', [[0, 0]]);
  } },
  { name: 'クラシックカメラ', build(b) {
    const L = 0x7a4a34, S = 0xc9d2d9, K = 0x2c2f36, G = 0xd9b45a;
    const bot = b.box([3.8, .2, 1.4], [0, .75, 0], S, null, M); b.sc(bot, '-y', [[-.8, 0], [.8, 0], [0, .5], [0, -.5]]);
    const foot = b.cyl(.45, .55, [0, .35, 0], K); b.cap(foot, -1, [[0, 0], [.7, 0], [.7, PI]]); b.side(foot, [[H, 0], [-H, 0]]);
    for (const x of [-1, 1]) { const f = b.cyl(.32, 1.3, [x * 1.25, 1.55, 0], x < 0 ? 0xf2b33d : 0x3a3f47); b.side(f, [[H, .2], [-H, .2], [0, -.3]]); b.cap(f, 1, [[0, 0]]); }
    const box = b.box([1.3, 1.3, .9], [0, 1.55, -.05], K); b.sc(box, '+y', [[-.6, 0], [.6, 0]]); b.sc(box, '-z', [[-.6, .5], [.6, -.5]]); b.sc(box, '+x', [[0, 0]]); b.sc(box, '-x', [[0, 0]]);
    const sh = b.cyl(.5, .1, [0, 1.6, .47], G, Z, M); b.cap(sh, 1, [[.7, 0], [.7, 2.1], [.7, 4.2]]);
    const front = b.box([3.8, 1.5, .14], [0, 1.6, .68], L); b.sc(front, '+z', [[-.9, .8], [.9, .8], [-.9, -.8], [.9, -.8], [-.6, 0]]); const back = b.box([3.8, 1.5, .14], [0, 1.6, -.68], L); b.sc(back, '-z', [[-.9, .8], [.9, .8], [-.9, -.8], [.9, -.8], [0, 0], [.4, .3]]); b.deco(back, bx(1.1, .7, .06), 0x1f2937, [0, 0, -.07], null, { rough: .1 });
    for (const s of [-1, 1]) { const w = b.box([.14, 1.5, 1.24], [s * 1.88, 1.6, 0], S, null, M); b.sc(w, s > 0 ? '+x' : '-x', [[0, .6], [0, -.6]]); b.deco(w, tor(.14, .03), S, [s * .08, .45, 0], [0, H, 0], M); }
    const top = b.box([3.9, .4, 1.45], [0, 2.55, 0], S, null, M); b.sc(top, '+y', [[-.9, .6], [.9, .6], [-.9, -.6], [.9, -.6], [-.55, 0]]); b.sc(top, '+z', [[-.85, 0], [.85, 0]]);
    [[.95, .92, S], [.82, .55, K], [.66, .5, G]].forEach(([r, h, c], i) => { const z = [1.2, 1.7, 2.1][i]; const t = b.cyl(r, h, [0, 1.6, z], c, Z, i === 1 ? {} : M); b.side(t, ring(3, i * .7 + .5).map(a => [a, 0])); b.cap(t, 1, [[.9, 1 + i], [.9, 4 + i]]); });
    const gl = b.cyl(.52, .1, [0, 1.6, 2.4], 0x5a7fd6, Z, { rough: .03, metal: .3 }); b.cap(gl, 1, [[.8, .4], [.8, 3.5]]); b.deco(gl, ball(.16), 0xdff0ff, [-.15, .02, -.18], null, { rough: .05 });
    const vf = b.box([1, .55, 1.1], [0, 3.0, 0], K); b.sc(vf, '+z', [[-.75, 0], [.75, 0]]); b.sc(vf, '-z', [[-.6, 0], [.6, 0]]); b.sc(vf, '+y', [[0, .5], [0, -.5]]); b.deco(vf, bx(.6, .3, .06), 0x9fd3e6, [0, 0, .55], null, { rough: .05 });
    const btn = b.cyl(.2, .25, [1.45, 2.85, .2], 0xe5484d); b.cap(btn, 1, [[0, 0]]); const dial = b.cyl(.38, .24, [1.0, 2.86, -.2], K); b.cap(dial, 1, [[.6, 0], [.6, PI]]); const wind = b.cyl(.38, .24, [-1.4, 2.86, 0], S, null, M); b.cap(wind, 1, [[.6, 1], [.6, 1 + PI]]);
  } },
  { name: 'きょうりゅう', build(b) {
    const G = 0x5fae6a, D = 0x3f8a56, C = 0xf3e4b8, O = 0xf08a3c;
    for (const s of [-1, 1]) { const f = b.box([.8, .28, 1.2], [s * .75, .14, .3], D); b.sc(f, '-y', [[0, .4], [0, -.4]]); b.sc(f, '+y', [[0, .75]]); for (const x of [-.25, 0, .25]) b.deco(f, cone(.08, .2, 8), C, [x, -.02, .66], [H, 0, 0]); const l = b.box([.6, 1.2, .8], [s * .75, .85, 0], G); b.sc(l, s > 0 ? '+x' : '-x', [[-.4, .5], [.4, -.4]]); b.sc(l, '+z', [[0, -.2]]); const th = b.cyl(.6, .5, [s * 1.0, 1.7, 0], G, X); b.cap(th, -s, [[.5, 0], [.5, 2.1], [.5, 4.2]]); }
    const sp = b.box([.3, 1.8, .3], [0, 2.3, -.2], 0xeee6d2); b.sc(sp, '-z', [[0, .5], [0, -.5]]); b.sc(sp, '+x', [[0, 0]]); b.sc(sp, '-x', [[0, .3]]); const hrt = b.cyl(.32, .4, [0, 2.4, .25], 0xe5484d, Z); b.cap(hrt, 1, [[0, 0]]); b.side(hrt, [[0, 0], [PI, 0]]);
    const bel = b.box([1.3, 1.9, .2], [0, 2.2, .75], C); b.sc(bel, '+z', [[-.7, .75], [.7, .75], [-.7, -.75], [.7, -.75], [0, 0]]); for (const y of [-.6, -.2, .2, .6]) b.deco(bel, bx(1.1, .05, .02), 0xd9c48a, [0, y, .11]);
    for (const s of [-1, 1]) { const w = b.box([.2, 1.9, 1.4], [s * .75, 2.25, 0], G); b.sc(w, s > 0 ? '+x' : '-x', [[-.6, .75], [.6, .75], [-.4, 0]]); } const bk = b.box([1.3, 1.9, .2], [0, 2.25, -.72], D); b.sc(bk, '-z', [[-.7, .6], [.7, .6], [.6, -.6]]);
    for (const s of [-1, 1]) { const a = b.box([.22, .22, .75], [s * .98, 2.5, .75], G); b.sc(a, s > 0 ? '+x' : '-x', [[-.4, 0]]); b.sc(a, '+z', [[0, 0]]); }
    const nk = b.box([1.0, .5, 1.0], [0, 3.4, .1], G); b.sc(nk, '-z', [[0, 0]]); b.sc(nk, '+x', [[0, 0]]); b.sc(nk, '-x', [[0, 0]]); b.sc(nk, '+y', [[0, 0]]);
    const jaw = b.box([1.15, .26, 1.5], [0, 3.72, .75], G); b.sc(jaw, '-y', [[-.6, .6], [.6, .6]]); b.sc(jaw, '+z', [[0, 0]]); for (const x of [-.45, -.15, .15, .45]) b.deco(jaw, cone(.07, .18, 6), 0xffffff, [x, .2, .66]); const tg = b.box([.6, .1, 1], [0, 3.92, .75], 0xe86a7a); b.sc(tg, '+y', [[0, .3], [0, -.6]]);
    const hd = b.box([1.3, .75, 1.9], [0, 4.45, .55], G); b.sc(hd, '+y', [[-.7, .8], [.7, .8], [-.7, -.6], [.7, -.6]]); b.sc(hd, '+z', [[0, -.4]]); b.sc(hd, '+x', [[.6, .3]]); b.sc(hd, '-x', [[.6, .3]]); for (const x of [-.3, .3]) b.deco(hd, ball(.06), 0x24503a, [x, .2, .95]);
    for (const s of [-1, 1]) { const e = b.cyl(.2, .14, [s * .7, 4.6, .35], 0xffffff, X, { rough: .15 }); b.cap(e, -s, [[0, 0]]); b.deco(e, cy(.1, .1, .16), 0x222222, [.05, 0, s * .05]); }
    for (const [x, z, w] of [[0, -1.2, .95], [0, -1.95, .7], [0, -2.6, .45]]) { const t = b.box([w, w * .8, .75], [x, 1.55 - (z + 1.2) * -.35, z], G); b.sc(t, '+x', [[0, 0]]); b.sc(t, '-x', [[0, 0]]); b.sc(t, '+y', [[0, 0]]); if (w < .5) b.sc(t, '-z', [[0, 0]]); }
    [[4.95, .1], [3.85, -.6], [3.15, -1.0], [2.3, -1.35]].forEach(([y, z], i) => { const q = b.box([.14, .55, .55], [0, y, z], O, [-.6 - i * .2, 0, 0]); b.sc(q, '+x', [[0, 0]]); b.sc(q, '-x', [[0, 0]]); });
  } },
  { name: 'ゲームマシン', build(b) {
    const P = 0x5a4ab8, K = 0x262338, Y = 0xffc24a, C = 0x3fc8d6;
    const base = b.box([2.2, .25, 2], [0, .13, 0], K); b.sc(base, '-y', [[-.7, -.7], [.7, .7], [.7, -.7], [-.7, .7]]); b.sc(base, '+z', [[-.8, 0], [.8, 0]]);
    for (const s of [-1, 1]) { const lo = b.box([.14, 2.1, 1.9], [s * 1.08, 1.3, 0], P); b.sc(lo, s > 0 ? '+x' : '-x', [[-.8, .8], [.8, .8], [-.8, -.8], [.8, -.8], [0, 0]]); const up = b.box([.14, 2.0, 1.3], [s * 1.08, 3.35, -.3], P); b.sc(up, s > 0 ? '+x' : '-x', [[-.75, .8], [.75, .8], [0, -.6]]); b.deco(up, tor(.35, .06), Y, [s * .08, 0, 0], [0, H, 0]); b.deco(lo, bx(.02, .2, 1.8), C, [s * .08, .3, 0], [.4, 0, 0]); }
    const psu = b.box([.8, .5, .8], [-.4, .55, -.3], 0x9aa5ad, null, M); b.sc(psu, '+y', [[0, 0]]); b.sc(psu, '+x', [[0, 0]]); b.sc(psu, '+z', [[0, 0]]); const cb = b.box([.6, .6, .5], [.55, .6, .4], 0xc9a46a, null, M); b.sc(cb, '+y', [[0, 0]]); b.sc(cb, '-x', [[0, 0]]); b.sc(cb, '-z', [[0, 0]]); for (let i = 0; i < 5; i++) b.deco(cb, cy(.09, .09, .03), 0xf2d060, [-.15 + i * .08, .32, i % 2 * .1], null, M);
    const door = b.box([2, 1.5, .12], [0, 1.02, .92], K); b.sc(door, '+z', [[-.8, .8], [.8, .8], [-.8, -.8], [.8, -.8]]); const coin = b.box([.7, .7, .1], [0, 1.0, 1.02], 0x9aa5ad, null, M); b.sc(coin, '+z', [[-.7, .7], [.7, -.7]]); for (const x of [-.15, .15]) b.deco(coin, bx(.1, .22, .04), 0xe5484d, [x, .05, .05]);
    const pan = b.box([2, .16, .95], [0, 2.02, .85], Y, [.18, 0, 0]); b.sc(pan, '+y', [[-.9, .7], [.9, .7], [-.9, -.7], [.9, -.7]]); b.sc(pan, '-y', [[0, .7]]);
    const st = b.cyl(.14, .12, [-.55, 2.2, .85], K); b.side(st, [[H, 0]]); b.deco(st, cy(.04, .04, .35), 0xc9d2d9, [0, .2, 0], null, M); b.deco(st, ball(.13), 0xe5484d, [0, .42, 0]); [[.15, 0xe5484d], [.45, 0x30a46c], [.75, 0x3e8ef7]].forEach(([x, c]) => { const q = b.cyl(.13, .12, [x, 2.2, .85], c); b.cap(q, 1, [[0, 0]]); });
    const brd = b.box([1.5, 1.2, .08], [0, 3.15, -.55], 0x2f8a5a); b.sc(brd, '+z', [[-.8, .7], [.8, -.7]]); b.sc(brd, '-z', [[0, 0]]); for (const [x, y] of four(.4, .3)) b.deco(brd, bx(.3, .22, .06), 0x222222, [x, y, .06]); const tube = b.box([1.5, 1.1, .5], [0, 3.15, -.1], 0x6a727c); b.sc(tube, '+z', [[-.8, .8], [.8, -.8]]); b.sc(tube, '+y', [[0, 0]]); b.sc(tube, '-z', [[.6, 0]]);
    const scr = b.box([2, 1.5, .1], [0, 3.1, .3], K, [-.15, 0, 0]); b.sc(scr, '+z', [[-.9, .85], [.9, .85], [-.9, -.85], [.9, -.85]]); b.deco(scr, bx(1.55, 1.1, .03), 0x14204a, [0, 0, .05], null, { rough: .1 }); [[-.4, .3, 0xff6f9c], [0, .3, 0xffe07a], [.4, .3, 0x8fe3ff], [0, -.35, 0x8fe08a]].forEach(([x, y, c]) => { b.deco(scr, bx(.2, .1, .03), c, [x, y, .07]); b.deco(scr, bx(.1, .22, .03), c, [x, y, .07]); });
    const mar = b.box([2.05, .62, .5], [0, 4.2, .2], Y); b.sc(mar, '+z', [[-.9, 0], [.9, 0]]); b.sc(mar, '+y', [[-.6, 0], [.6, 0]]); b.deco(mar, bx(1.5, .34, .04), 0xe8536f, [0, 0, .25]); for (const x of [-.45, -.15, .15, .45]) b.deco(mar, ball(.08), 0xffffff, [x, 0, .28]);
    const top = b.box([2.3, .14, 1.4], [0, 4.62, -.25], K); b.sc(top, '+y', [[-.8, -.6], [.8, -.6], [-.8, .6], [.8, .6]]); const back = b.box([2, 4, .12], [0, 2.4, -.95], K); b.sc(back, '-z', [[-.8, .9], [.8, .9], [-.8, 0], [.8, 0], [-.8, -.9], [.8, -.9]]);
  } },
  { name: '海賊の宝箱', build(b) {
    const W = 0x9a5f34, W2 = 0x87502a, G = 0xe0b04a;
    const bot = b.box([3.6, .2, 2.2], [0, .2, 0], W2); b.sc(bot, '-y', [[-.7, -.6], [.7, .6], [-.7, .6], [.7, -.6], [0, 0]]);
    const map = b.box([1.6, .05, 1.1], [-.6, .36, 0], 0xf3dfae); b.sc(map, '+y', [[-.7, -.6], [.7, .6]]); b.deco(map, bx(.4, .02, .08), 0xe5484d, [.3, .03, .1], [0, .8, 0]); b.deco(map, bx(.4, .02, .08), 0xe5484d, [.3, .03, .1], [0, -.8, 0]);
    [[-1, -.4, .9], [-.2, .5, .75], [1.1, -.5, .8]].forEach(([x, z, h], i) => { for (let k = 0; k < 2; k++) { const c = b.cyl(.36, .18, [x, .5 + k * .2, z], G, null, M); b.cap(c, 1, [[0, 0], ...(k ? [[.7, 1]] : [])]); if (k) c.r = .36; } });
    [[.5, .3, 0xe5484d], [1.1, .4, 0x3e8ef7], [-1.1, .5, 0x30a46c], [.35, -.55, 0x8e4ec6]].forEach(([x, z, c]) => { const g = b.cyl(.3, .4, [x, .55, z], c, null, { rough: .05, metal: .15 }); g.mesh.geometry.dispose(); g.mesh.geometry = cy(.32, .16, .4, 8); g.mesh.geometry.computeBoundingSphere(); b.cap(g, 1, [[0, 0]]); });
    const cr = b.cyl(.5, .3, [.1, 1.05, 0], G, null, M); b.side(cr, [[0, 0], [2.1, 0], [4.2, 0]]); for (const a of ring(6)) b.deco(cr, cone(.12, .3, 6), G, [Math.cos(a) * .42, .28, Math.sin(a) * .42], null, M); b.deco(cr, ball(.11), 0xe5484d, [0, .1, .48]);
    for (const s of [-1, 1]) { for (const y of [.62, 1.2]) { const w = b.box([3.6, .55, .18], [0, y, s * 1.02], y < 1 ? W : W2); b.sc(w, s > 0 ? '+z' : '-z', [[-.55, 0], [.55, 0], ...(y < 1 ? [[0, -.4]] : [])]); } const e = b.box([.18, 1.15, 1.9], [s * 1.72, .9, 0], W); b.sc(e, s > 0 ? '+x' : '-x', [[-.6, .5], [.6, .5], [0, -.5]]); const h = b.box([.16, .2, .8], [s * 1.9, 1.05, 0], G, null, M); b.sc(h, s > 0 ? '+x' : '-x', [[-.7, 0], [.7, 0]]); }
    for (const x of [-1.2, 1.2]) for (const s of [-1, 1]) { const st = b.box([.3, 1.3, .1], [x, .9, s * 1.17], G, null, M); b.sc(st, s > 0 ? '+z' : '-z', [[0, .75], [0, -.75]]); }
    for (let k = 0; k < 5; k++) { const p = b.cyl(1.1, 3.6, [0, 1.52, 0], k % 2 ? W : W2, X, { side: THREE.DoubleSide }); p.mesh.geometry.dispose(); const a0 = k * PI / 5, g = new THREE.CylinderGeometry(1.1, 1.1, 3.6, 4, 1, true, a0, PI / 5 - .01); g.computeBoundingSphere(); p.mesh.geometry = g; const m = H - (a0 + PI / 10); b.side(p, [[m, .85], [m, -.85], ...(k === 2 ? [[m, 0]] : [])]); }
    for (const s of [-1, 1]) { const e = b.cyl(1.12, .16, [s * 1.76, 1.52, 0], W2, X); e.mesh.geometry.dispose(); const g = new THREE.CylinderGeometry(1.12, 1.12, .16, 24, 1, false, 0, PI); g.computeBoundingSphere(); e.mesh.geometry = g; b.cap(e, -s, [[.7, 0], [.6, 1.1], [.6, -1.1]]); }
    const lock = b.box([.7, .75, .16], [0, 1.42, 1.22], G, null, M); b.sc(lock, '+z', [[-.7, .75], [.7, .75], [0, -.75]]); b.deco(lock, cy(.1, .1, .04), 0x3a2a14, [0, .06, .08], Z); b.deco(lock, bx(.07, .22, .04), 0x3a2a14, [0, -.08, .08]);
  } },
  { name: 'ショベルカー', build(b) {
    const Y = 0xf2b32a, K = 0x33393f, S = 0x9aa5ad;
    for (const s of [-1, 1]) { const t = b.box([3.2, .8, .6], [-.4, .42, s * .95], K); b.sc(t, s > 0 ? '+z' : '-z', [[-.75, 0], [0, 0], [.75, 0]]); b.sc(t, '-y', [[-.6, 0], [.6, 0]]); for (const x of [-1.1, -.37, .37, 1.1]) b.deco(t, cy(.27, .27, .05), Y, [x, 0, s * .31], Z); for (let i = 0; i < 9; i++) b.deco(t, bx(.12, .06, .62), 0x4a5158, [-1.4 + i * .35, .41, 0]); }
    const ax = b.cyl(.5, .4, [-.4, .95, 0], S, null, M); b.side(ax, [[0, 0], [PI, 0]]); b.cap(ax, -1, [[0, 0], [.6, 1]]); const deck = b.box([2.7, .22, 2.2], [-.6, 1.24, 0], Y); b.sc(deck, '-y', [[.8, 0], [-.8, .4], [-.8, -.4]]); b.sc(deck, '+y', [[.9, .85], [-.9, 0]]);
    const eng = b.box([1.0, .75, 1.0], [-1.35, 1.75, 0], S, null, M); b.sc(eng, '+y', [[-.5, -.5], [.5, .5]]); b.sc(eng, '+z', [[0, 0]]); b.sc(eng, '-x', [[0, 0]]); for (const z of [-.3, 0, .3]) b.deco(eng, cy(.09, .09, .3), 0xe5484d, [0, .5, z]);
    const hood = b.box([1.35, 1.1, 2.0], [-1.35, 2.0, 0], Y, null, { side: THREE.DoubleSide }); b.sc(hood, '+y', [[-.7, -.7], [.7, -.7], [-.7, .7]]); b.sc(hood, '-x', [[-.7, 0], [.7, 0]]); b.sc(hood, '+z', [[-.5, .5], [.5, -.5]]); b.sc(hood, '-z', [[0, 0]]); for (let i = 0; i < 4; i++) b.deco(hood, bx(.04, .06, 1.3), K, [-.68, -.3 + i * .16, 0]); const ex = b.cyl(.1, .6, [-1.5, 2.85, -.6], K); b.side(ex, [[PI, 0], [-H, 0]]);
    const seat = b.box([.6, .7, .7], [.05, 1.75, .45], 0x4a5b8a); b.sc(seat, '+x', [[0, 0]]); b.sc(seat, '+y', [[0, 0]]); const lev = b.box([.2, .8, .6], [.6, 1.75, .45], K); b.sc(lev, '-x', [[0, .3]]); b.sc(lev, '+y', [[0, 0]]); b.deco(lev, ball(.08), 0xe5484d, [0, .5, .15]);
    for (const [z, f] of [[1.02, '+z'], [-.1, '-z']]) { const w = b.box([1.35, 1.75, .1], [.12, 2.25, z], f === '+z' ? 0xbfe6f4 : Y, null, f === '+z' ? { opacity: .55, rough: .05 } : {}); b.sc(w, f, [[-.85, .85], [.85, .85], [-.85, -.85], [.85, -.85]]); } const wf = b.box([.1, 1.75, 1.0], [.82, 2.25, .46], 0xbfe6f4, null, { opacity: .55, rough: .05 }); b.sc(wf, '+x', [[-.8, .85], [.8, .85], [0, -.85]]);
    const rf = b.box([1.6, .14, 1.35], [.12, 3.2, .46], Y); b.sc(rf, '+y', [[-.75, -.7], [.75, -.7], [-.75, .7], [.75, .7]]); const lmp = b.cyl(.14, .22, [-.3, 3.38, .46], 0xf08a3c); b.cap(lmp, 1, [[0, 0]]);
    const bm = b.box([2.3, .42, .36], [1.65, 2.35, -.6], Y, [0, 0, .75]); b.sc(bm, '+y', [[-.6, 0], [.3, 0]]); b.sc(bm, '-z', [[-.7, 0], [.7, 0]]); b.sc(bm, '+z', [[.6, 0]]); const cyl1 = b.cyl(.1, 1.3, [1.0, 2.6, -.6], S, [0, 0, -.7], M); b.side(cyl1, [[PI, 0]]);
    const arm = b.box([1.9, .32, .3], [2.85, 2.35, -.6], Y, [0, 0, -1.15]); b.sc(arm, '+y', [[-.4, 0], [.5, 0]]); b.sc(arm, '-z', [[0, 0]]); b.sc(arm, '+z', [[-.5, 0]]); const jnt = b.cyl(.2, .5, [2.45, 3.18, -.6], K, Z); b.cap(jnt, 1, [[0, 0]]); b.cap(jnt, -1, [[0, 0]]);
    const bk = b.box([.8, .7, 1.0], [2.95, 1.05, -.6], S, [0, 0, .35], M); b.sc(bk, '+x', [[-.6, 0], [.6, 0]]); b.sc(bk, '+z', [[0, 0]]); b.sc(bk, '-z', [[0, 0]]); b.sc(bk, '-y', [[0, 0]]); for (const z of [-.38, -.13, .13, .38]) b.deco(bk, cone(.09, .28, 5), K, [-.32, -.45, z], [PI, 0, 0]);
  } },
  { name: 'まねき猫', build(b) {
    const W = 0xfbf6ec, R = 0xd9413c, G = 0xe8b84a, O = 0xf0a050;
    const cu = b.cyl(1.7, .4, [0, .2, 0], 0xc23a5a); b.cap(cu, -1, [[.4, 0], [.6, 2.1], [.6, 4.2]]); b.side(cu, ring(4, .4).map(a => [a, 0])); for (const a of ring(4, .8)) b.deco(cu, ball(.13), G, [Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7]);
    const gear = b.cyl(.45, .2, [0, 1.3, 0], 0xc9a46a, Z, M); b.cap(gear, 1, [[.6, 0], [.6, PI]]); b.cap(gear, -1, [[0, 0]]); for (const a of ring(10)) b.deco(gear, bx(.12, .2, .12), 0xc9a46a, [Math.cos(a) * .48, 0, Math.sin(a) * .48], [0, -a, 0], M); const ax = b.cyl(.12, 1.7, [0, 1.6, -.35], 0x9aa5ad, null, M); b.side(ax, [[-H, .3], [0, -.3], [PI, 0]]);
    for (let k = 0; k < 4; k++) { const s = b.shell(1.35, [0, 1.55, 0], W, k * H + H / 2, H - .015, .25, PI - .5); b.sph(s, [[.9, (k + 1) * H], [1.5, (k + 1) * H + .35], [2.1, (k + 1) * H]]); }
    const bib = b.cyl(1.05, .22, [0, 2.75, 0], R); b.side(bib, [[H, 0], [0, 0], [PI, 0], [-H, 0]]); const bell = b.cyl(.24, .3, [0, 2.6, 1.16], G, Z, M); b.cap(bell, 1, [[0, 0]]); b.deco(bell, bx(.05, .04, .3), 0x4a3414, [0, .16, .08]);
    const koban = b.box([.75, 1.15, .14], [.1, 1.55, 1.42], G, [-.08, 0, 0], M); b.sc(koban, '+z', [[0, .8], [0, -.8]]); for (const y of [-.2, 0, .2]) b.deco(koban, bx(.4, .05, .03), 0x9a6a1c, [0, y, .08]);
    const br = b.box([.7, .5, .7], [0, 3.6, 0], 0x7ac8f0, null, { rough: .1, metal: .2 }); b.sc(br, '+z', [[0, 0]]); b.sc(br, '-z', [[0, 0]]); b.sc(br, '+y', [[0, 0]]); b.sc(br, '+x', [[0, 0]]);
    for (const [k, c] of [[0, W], [1, W], [2, O], [3, W]]) { const s = b.shell(1.12, [0, 3.65, 0], c, k * H + H / 2, H - .015, 0, 2.6); b.sph(s, [[.8, (k + 1) * H], [1.75, (k + 1) * H + .55]]); if (k === 0) { for (const x of [-.4, .4]) b.deco(s, ball(.13), 0x2a2420, [x, .15, 1.02]); b.deco(s, cone(.09, .12, 4), 0xe86a7a, [0, -.1, 1.12], [PI, 0, 0]); for (const x of [-1, 1]) for (const y of [-.12, -.28]) b.deco(s, bx(.42, .02, .02), 0x6a5a4a, [x * .55, y, 1.02], [0, x * .4, x * y]); } }
    for (const s of [-1, 1]) { const e = b.box([.55, .6, .22], [s * .7, 4.6, 0], s > 0 ? O : W, [0, 0, -s * .5]); b.sc(e, '+z', [[0, 0]]); b.sc(e, '-z', [[0, 0]]); b.deco(e, bx(.3, .32, .03), 0xffb3b8, [0, -.02, .11]); }
    const arm = b.box([.5, 1.5, .55], [1.45, 3.2, .4], W, [0, 0, -.12]); b.sc(arm, '+x', [[0, .5], [0, -.5]]); b.sc(arm, '+z', [[0, -.2]]); const paw = b.cyl(.34, .5, [1.55, 4.1, .45], W, Z); b.cap(paw, 1, [[0, 0]]); b.side(paw, [[0, 0]]); for (const a of [-.6, 0, .6]) b.deco(paw, ball(.08), 0xffb3b8, [Math.sin(a) * .2, .25, -Math.cos(a) * .2]);
    const tail = b.cyl(.2, 1.1, [0, 1.6, -1.6], O, [.5, 0, 0]); b.side(tail, [[-H, .3], [0, -.2]]);
  } },
  { name: 'カプセルマシン', build(b) {
    const R = 0xe5484d, W = 0xfff4e2, S = 0xc9d2d9, cap = [0xf5c518, 0x3e8ef7, 0xff8fc0, 0x30a46c, 0x8e4ec6, 0xf76b15, 0x12b5a5];
    const leg = b.cyl(.35, 1.2, [0, .75, 0], S, null, M); b.side(leg, [[H, 0], [PI, .4], [-H, 0]]); const foot = b.cyl(1.2, .24, [0, .13, 0], R); b.cap(foot, 1, [[.8, .5], [.8, 2.6], [.8, 4.7]]); b.cap(foot, -1, [[.4, 0], [.4, PI]]);
    const pan = b.box([2.2, .18, 2.0], [0, 1.4, 0], R); b.sc(pan, '-y', [[-.7, -.7], [.7, .7], [.7, -.7]]); const gear = b.cyl(.55, .3, [0, 1.95, -.1], 0xc9a46a, null, M); b.cap(gear, 1, [[.5, 0], [.5, PI]]); b.side(gear, [[0, 0]]); for (const a of ring(10)) b.deco(gear, bx(.14, .28, .14), 0xc9a46a, [Math.cos(a) * .58, 0, Math.sin(a) * .58], [0, -a, 0], M); const shaft = b.cyl(.1, .8, [0, 1.95, .55], S, Z, M); b.side(shaft, [[0, 0]]);
    for (const s of [-1, 1]) { const w = b.box([.14, 1.2, 1.9], [s * 1.05, 2.05, 0], R); b.sc(w, s > 0 ? '+x' : '-x', [[-.7, .6], [.7, .6], [-.7, -.6], [.7, -.6]]); } const bk = b.box([2, 1.2, .14], [0, 2.05, -.95], R); b.sc(bk, '-z', [[-.7, .6], [.7, .6], [0, -.5]]); const fr = b.box([2, 1.2, .14], [0, 2.05, .95], W); b.sc(fr, '+z', [[-.85, .8], [.85, .8], [-.85, -.8], [.85, -.8]]);
    const kn = b.cyl(.42, .2, [.35, 2.15, 1.12], S, Z, M); b.cap(kn, 1, [[.7, 0], [.7, PI]]); b.deco(kn, bx(.7, .14, .16), 0x9aa5ad, [0, .12, 0], null, M); const ch = b.box([.62, .5, .3], [-.5, 1.8, 1.12], 0x3a2f3a); b.sc(ch, '+z', [[0, .6]]); b.sc(ch, '+x', [[0, 0]]); const got = b.cyl(.2, .2, [-.5, 1.72, 1.4], cap[0], Z); b.cap(got, 1, [[0, 0]]);
    const col = b.cyl(1.2, .22, [0, 2.76, 0], S, null, M); b.side(col, ring(4, .4).map(a => [a, 0])); b.cap(col, 1, [[.5, 0], [.5, 2.1], [.5, 4.2]]);
    const y = 3.9; [[0, -.55, 0], [.6, -.5, .2], [-.55, -.5, .3], [.1, -.5, -.62], [.05, -.45, .68], [.35, .05, -.3], [-.4, .02, -.3], [.02, .1, .35], [.5, .1, .45], [-.55, .12, .42], [0, .55, 0]].forEach(([x, dy, z], i) => { const c = b.cyl(.27, .4, [x, y + dy, z], cap[i % 7], [i * .7, i, 0], { rough: .15 }); c.mesh.geometry.dispose(); c.mesh.geometry = ball(.27, 20, 14); c.mesh.geometry.computeBoundingSphere(); b.raw(c, V(0, .27, 0), V(0, 1, 0)); if (i % 2) b.raw(c, V(.27, 0, 0), V(1, 0, 0)); b.deco(c, tor(.265, .02), 0xffffff, [0, 0, 0], Z); });
    for (let k = 0; k < 4; k++) { const s = b.shell(1.22, [0, y, 0], 0xcfeefa, k * H, H - .012, .32, 2.2, { opacity: .38, rough: .04, metal: .1 }); b.sph(s, [[.7, k * H + H / 2], [1.5, k * H + .4], [2.2, k * H + 1.0]]); }
    const lid = b.cyl(.62, .3, [0, y + 1.22, 0], R); b.cap(lid, 1, [[.7, 0], [.7, 2.1], [.7, 4.2]]); b.deco(lid, ball(.16), S, [0, .22, 0], null, M);
  } },
  { name: 'ゆうやけ五重塔', build(b) {
    const V1 = 0xc8483a, W = 0xf3e6cc, T = 0x44565e, D = 0x6a4226, G = 0xe0b04a;
    const st = b.box([3.6, .4, 3.6], [0, .2, 0], 0xb3b0a4); b.sc(st, '-y', [[-.6, -.6], [.6, .6], [0, 0], [-.6, .6], [.6, -.6]]); b.sc(st, '+x', [[-.7, 0], [.7, 0]]); b.sc(st, '-x', [[0, 0]]); const stp = b.box([1, .2, .6], [0, .1, 2.05], 0xc9c6ba); b.sc(stp, '+y', [[-.6, .2], [.6, .2]]); b.sc(stp, '+z', [[0, 0]]);
    const pole = b.box([.24, 4.4, .24], [0, 2.7, 0], D); b.sc(pole, '+z', [[0, .8], [0, 0], [0, -.75]]); b.sc(pole, '-x', [[0, .4], [0, -.4]]);
    for (let k = 0; k < 5; k++) {
      const w = 2.1 - k * .3, y = .4 + k * .86, h = .58, rw = w + 1.25 - k * .08;
      for (const s of [-1, 1]) { const a = b.box([w, h, .1], [0, y + h / 2, s * (w / 2 - .05)], W); b.sc(a, s > 0 ? '+z' : '-z', k < 3 ? [[-.65, 0], [.65, 0]] : [[0, 0]]); for (const x of [-1, 1]) b.deco(a, bx(.1, h, .14), V1, [x * (w / 2 - .05), 0, 0]); b.deco(a, bx(w * .26, h * .8, .12), k % 2 ? D : V1, [0, -.04, s * .01]); const c = b.box([.1, h, w - .22], [s * (w / 2 - .05), y + h / 2, 0], W); b.sc(c, s > 0 ? '+x' : '-x', [[0, 0]]); }
      const p = b.cyl(rw * .7, .34, [0, y + h + .15, 0], T, [0, PI / 4, 0]); p.mesh.geometry.dispose(); const g = new THREE.CylinderGeometry(rw * .27, rw * .7, .34, 4); g.computeVertexNormals(); g.computeBoundingSphere(); p.mesh.geometry = g;
      for (const a of ring(4, PI / 4)) { const d = rw * .4; b.raw(p, V(Math.cos(a) * d, -.03, Math.sin(a) * d), V(Math.cos(a), .95, Math.sin(a))); }
      b.deco(p, cy(rw * .71, rw * .71, .06, 4), V1, [0, -.18, 0]);
    }
    const sp = b.cyl(.09, 1.1, [0, 5.35, 0], G, null, M); b.side(sp, [[0, -.5], [PI, .1]]); for (let i = 0; i < 4; i++) b.deco(sp, tor(.2 - i * .03, .03, 18), G, [0, -.25 + i * .16, 0], Z, M); b.deco(sp, ball(.12), G, [0, .55, 0], null, M);
  } },
  { name: 'まいごの宇宙船', build(b) {
    const S = 0xbcc8dc, P = 0x6a4ad0, C = 0x5fe0d6, K = 0x2c3350;
    for (const a of ring(3, H)) { const l = b.cyl(.1, 1.2, [Math.cos(a) * 1.35, .62, Math.sin(a) * 1.35], S, [Math.sin(a) * -.35, 0, Math.cos(a) * .35], M); b.side(l, [[a, 0]]); const f = b.cyl(.32, .14, [Math.cos(a) * 1.55, .07, Math.sin(a) * 1.55], K); b.cap(f, -1, [[0, 0]]); b.cap(f, 1, [[.7, a]]); }
    const jet = b.cyl(.6, .4, [0, 1.0, 0], K); b.cap(jet, -1, [[.6, 0], [.6, 2.1], [.6, 4.2]]); b.side(jet, [[1, 0]]); b.deco(jet, cy(.45, .3, .1), 0xffa83a, [0, -.22, 0]);
    const eng = b.cyl(.75, .4, [0, 1.5, 0], C, null, { rough: .1, metal: .3 }); b.cap(eng, 1, [[.8, 0], [.8, 2.1], [.8, 4.2]]); b.side(eng, [[0, 0], [PI, 0]]); for (const a of ring(6)) b.deco(eng, ball(.1), 0xffffff, [Math.cos(a) * .76, 0, Math.sin(a) * .76], null, { rough: .1 });
    for (let k = 0; k < 6; k++) { const m = (k + .5) * PI / 3; for (const u of [1, 0]) { const p = b.cyl(2.3, .55, [0, u ? 1.98 : 1.42, 0], u ? (k % 2 ? S : 0xa3b1ca) : (k % 2 ? P : 0x5a3cb8), null, { side: THREE.DoubleSide, metal: .4, rough: .3 }); p.mesh.geometry.dispose(); const g = new THREE.CylinderGeometry(u ? .95 : 2.35, u ? 2.35 : .8, .55, 8, 1, true, k * PI / 3, PI / 3 - .015); g.computeBoundingSphere(); p.mesh.geometry = g; for (const [r, d] of u ? [[1.5, 0], [1.95, .3]] : [[1.6, 0]]) { const t = m + d, y = u ? .275 - (r - .95) / 1.4 * .55 : -.275 + (r - .8) / 1.55 * .55; b.raw(p, V(Math.sin(t) * r, y, Math.cos(t) * r), V(Math.sin(t) * .39, u ? 1 : -1, Math.cos(t) * .39)); } } }
    const rim = b.cyl(2.42, .14, [0, 1.7, 0], 0xffc24a, null, M); rim.mesh.geometry.dispose(); rim.mesh.geometry = new THREE.TorusGeometry(2.38, .1, 10, 60); rim.mesh.geometry.rotateX(H); rim.mesh.geometry.computeBoundingSphere(); for (const a of ring(8)) b.raw(rim, V(Math.cos(a) * 2.48, 0, Math.sin(a) * 2.48), V(Math.cos(a), 0, Math.sin(a)));
    const chair = b.box([.7, .3, .7], [0, 2.4, -.1], 0xe5484d); b.sc(chair, '+y', [[.7, .7]]); b.sc(chair, '+x', [[0, 0]]); b.deco(chair, bx(.7, .6, .14), 0xe5484d, [0, .35, -.3]); const pil = b.cyl(.28, .5, [0, 2.8, .02], 0x8fe08a); b.side(pil, [[H, -.4], [0, 0]]); b.deco(pil, ball(.36), 0x8fe08a, [0, .42, 0]); for (const x of [-.14, .14]) b.deco(pil, ball(.1), 0x1f2a20, [x, .46, .3], null, { rough: .05 }); for (const x of [-.2, .2]) { b.deco(pil, cy(.02, .02, .3), 0x5fae6a, [x, .82, 0]); b.deco(pil, ball(.06), 0xffc24a, [x, .98, 0]); }
    const con = b.box([.7, .4, .2], [0, 2.45, .6], K); b.sc(con, '-z', [[0, 0]]); b.sc(con, '+z', [[0, .3]]); for (const [x, c] of [[-.2, 0xe5484d], [0, 0xf5c518], [.2, 0x30a46c]]) b.deco(con, ball(.05), c, [x, .2, 0]);
    for (let k = 0; k < 4; k++) { const s = b.shell(1.0, [0, 2.3, 0], 0xbfe9ff, k * H, H - .015, 0, 1.45, { opacity: .4, rough: .03 }); b.sph(s, [[1.2, k * H + H / 2], [.75, k * H + .4]]); }
    const ant = b.cyl(.14, .16, [0, 3.36, 0], S, null, M); b.cap(ant, 1, [[.0, 0]]); b.deco(ant, tor(.1, .03, 14), 0xffc24a, [0, .12, 0], Z, M);
  } },
  ];
};
