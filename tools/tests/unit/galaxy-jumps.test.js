// galaxy/engine.js の ジャンプの ワザ：3だんジャンプ・幅とび・後ろ宙返り・横宙返り・しゃがむ。うけつけの はし、つながりが 切れる条件、高さと 長さの じゅん、球・うらがわ・うごく床・箱・重力ゾーン、決まった刻み。
// 実行：node tools/tests/unit/galaxy-jumps.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, run } = require('./_kobo-env');
const E = require(path.join(ROOT, 'galaxy/engine.js'));
const { J, S: SP, P } = E.B, V = E.vec, K = E.K;
const flat = o => Object.assign({ id: 'f', k: 'b', p: [0, -1, 0], h: [90, 1, 90], rr: 0.2 }, o || {}), ball = (r, o) => Object.assign({ id: 'a', k: 's', p: [0, 0, 0], r }, o || {});
const mk = (bodies, start, o) => E.create(E.compile(Object.assign({ id: 't', bodies, ents: [], zones: [], missions: [{ id: 'm', start: start || { p: [0, 0.6, 0] }, rule: (o && o.rule) || null }] }, o || {})), 'm');
// f(i, S) の 入力で うごかし、ジャンプごとに 種類・高さ・よこの きょりを しらべる（高さは 着いていた 面から）
function play(S, n, f) {
  const out = []; let q = null, up = null; for (let i = 0; i < n; i++) {
    const g = S.h.on >= 0, x0 = S.h.x.slice(), u0 = S.h.up.slice(); E.step(S, f(i, S)); for (const e of S.ev) if (e[0] === 'jump') { if (q && !q.end) q.k = e[5]; else { q = { k: e[5], f: i, x: x0, up: u0, top: 0, vmax: 0 }; out.push(q); } }
    if (q && !q.end) { const r = E.gravAt(S, S.h.x, S.h.gb, K.EXT); q.top = Math.max(q.top, r.d - E.HR); q.vmax = Math.max(q.vmax, V.len(S.h.v)); if (S.h.on >= 0 && !g) { q.end = i; q.len = V.len(V.sub(S.h.x, q.x)); q.to = S.h.x.slice(); } }
  } void up; return out;
}
// いつも 前へ 走り、着地して gap コマ あとに また とぶ（gap 0 = 先おし）
const hop = (gap, o) => { o = o || {}; let land = 0; return (i, S) => { if (S.h.on >= 0) land++; else land = 0; const b = i > 40 && ((land > gap && !(S.pb & J)) || (S.h.on < 0 && S.h.air < 0.35)) ? J : 0; return Object.assign({ sx: 0, sy: 1, b }, o.inp ? o.inp(i, S) : {}); }; };
const kinds = a => a.map(q => q.k).join('');
const long = i => ({ sy: 1, b: (i >= 60 && i < 72 ? P : 0) | (i >= 64 && i < 95 ? J : 0) }), back = i => ({ b: (i >= 60 && i < 72 ? P : 0) | (i >= 64 && i < 100 ? J : 0) }), side = (wait, hold) => i => ({ sx: i < 60 ? 1 : -1, b: i >= 60 + (wait || 0) && i < 60 + (wait || 0) + (hold || 34) ? J : 0 });

test('triple jump: 1 < 2 < 3 in height, then it starts again at the first; the first is exactly the old jump', () => {
  const a = play(mk([flat()]), 420, hop(2)); eq(kinds(a).slice(0, 5), '12312'); ok(a[0].top < a[1].top - 0.5 && a[1].top < a[2].top - 1, a.map(q => q.top.toFixed(2)).join(' ')); ok(Math.abs(a[0].top - 121 / 52) < 0.2, 'first ' + a[0].top); ok(Math.abs(a[3].top - a[0].top) < 0.01, 'the fourth is a first again');
});
test('triple jump: the last frame that still links, and the first that does not', () => {
  const at = gap => kinds(play(mk([flat()]), 330, hop(gap))).slice(0, 2); eq(at(0), '12'); eq(at(K.TJ_F - 1), '12', 'the last allowed frame'); eq(at(K.TJ_F), '11', 'the first refused frame'); let last = -1; for (let g = 0; g < 30; g++) if (at(g) === '12') last = g; eq(last, K.TJ_F - 1, 'window'); 
  // 着地の すこし前に おしても（先おし）つながる。早すぎると 出ない
  const early = n => { const S = mk([flat()]); let fired = false; return kinds(play(S, 200, (i, S) => { const vu = V.dot(S.h.v, S.h.up), left = S.h.on < 0 && vu < 0 ? (S.h.x[1] - 0.5) / -vu * 60 : 99; if (i > 50 && left <= n && S.cnt.jump === 1) fired = true; return { sy: 1, b: (i >= 40 && i < 62) || (fired && S.h.on < 0) || (fired && S.cnt.jump === 1) ? J : 0 }; })); }; eq(early(6), '12', 'pressed 6 frames before landing');
});
test('what breaks the chain: standing, slow running (for the third), a sharp turn, a spin, a pound, being hurt, sticky ground', () => {
  eq(kinds(play(mk([flat()]), 330, hop(1, { inp: (i, S) => ({ sy: S.cnt.jump ? 0 : 1 }) }))).slice(0, 2), '11', 'letting go of the stick'); eq(kinds(play(mk([flat()]), 330, i => ({ b: i % 60 < 25 && i > 30 ? J : 0 }))).replace(/1/g, ''), '', 'jumping on the spot');
  const slow = kinds(play(mk([flat()]), 420, hop(1, { inp: () => ({ sy: 0.62 }) }))); eq(slow.slice(0, 3), '121', 'the third needs real speed');
  eq(kinds(play(mk([flat()]), 330, hop(5, { inp: (i, S) => (S.cnt.jump === 1 && S.h.on >= 0 ? { sx: 1, sy: -0.3 } : { sy: 1 }) }))).slice(0, 2), '11', 'a sharp turn');
  let sp = 0; eq(kinds(play(mk([flat()]), 330, hop(1, { inp: (i, S) => { const o = {}; if (S.h.on < 0 && S.h.air > 0.35 && !sp) { sp = 1; o.b = SP; } return o; } }))).slice(0, 2), '11', 'a spin in the air');
  let hu = 0; const S = mk([flat()]); eq(kinds(play(S, 330, hop(1, { inp: (i, S) => { if (S.cnt.jump === 1 && !hu && S.h.air > 0.3) { hu = 1; E.hurt(S, null); } return {}; } }))).slice(0, 2), '11', 'being hurt');
  eq(kinds(play(mk([flat()], null, { zones: [{ s: 'box', c: [0, 0, 0], h: [90, 9, 90], m: 'sticky' }] }), 330, hop(1))).replace(/1/g, ''), '', 'sticky ground');
});
test('spin and wall kick work after the second, the third and the flips; a wall kick from a long jump works', () => {
  let n = 0; const S = mk([flat()]); play(S, 330, hop(2, { inp: (i, S) => { if (S.h.jk === 3 && S.h.air > 0.3 && !n) { n = 1; return { b: SP }; } return {}; } })); ok(n && S.cnt.spin === 1, 'spin in the third');
  for (const [name, f] of [['long', long], ['third', null]]) { const S2 = mk([flat(), { id: 'w', k: 'b', p: [0, 6, -14], h: [9, 8, 1], g: 0, rr: 0.2 }], { p: [0, 0.6, name === 'long' ? 0 : 9] }); let wk = 0, t = 0; play(S2, 330, (i, S) => { const o = f ? f(i) : hop2(i, S); if (S.h.wt > 0 && S.h.on < 0 && S.h.jk >= 3) t++; if (t) o.b = t % 2 ? 0 : J; if (S.cnt.wk) wk = 1; return o; }); ok(wk, name + ' into a wall kick'); }
});
const hop2 = hop(2);
test('long jump: low, clearly farther than a running jump and than the third jump; the same speed every time, however often it is chained', () => {
  const run1 = play(mk([flat()]), 120, hop(2))[0], tri = play(mk([flat()]), 330, hop(2))[2], l = play(mk([flat()]), 160, long)[0]; eq(l.k, 4); ok(l.len > run1.len * 1.45, l.len.toFixed(2) + ' vs ' + run1.len.toFixed(2)); ok(l.len > tri.len, 'farther than the third ' + tri.len.toFixed(2)); ok(l.top < run1.top, 'lower');
  const S = mk([flat({ h: [400, 1, 400] })]), many = play(S, 700, (i, S) => ({ sy: 1, b: i > 60 ? P | (S.h.on >= 0 && !(S.pb & J) ? J : S.h.on < 0 && S.h.air < 0.2 ? J : 0) : 0 })); ok(many.length > 8 && many.every(q => q.k === 4), kinds(many)); const vm = many.map(q => q.vmax); ok(Math.max(...vm) < Math.hypot(K.LJ_H, 17) && Math.abs(vm[2] - vm[many.length - 2]) < 0.3, 'no gain ' + vm.map(v => v.toFixed(1)).join(' '));
  const st = play(mk([flat()]), 160, i => Object.assign(long(i), i > 66 ? { sx: 1, sy: 0 } : {}))[0]; ok(Math.abs(st.to[0]) < 3 && Math.abs(st.to[0]) > 0.3, 'steers only a little ' + st.to[0]);
});
test('crouch: slides briefly, never turns into a pound, buffer edges, and both press orders work', () => {
  const S = mk([flat()]); for (let i = 0; i < 60; i++) E.step(S, { sy: 1 }); const v0 = S.h.sp; for (let i = 0; i < 12; i++) E.step(S, { sy: 1, b: P }); ok(S.h.cr && S.h.sp > 4 && S.h.sp < v0, 'sliding ' + S.h.sp); for (let i = 0; i < 90; i++) E.step(S, { b: P }); ok(S.h.cr && S.h.sp < 0.1, 'and comes to rest'); eq(S.cnt.pound, 0);
  const rel = n => { const a = play(mk([flat()]), 160, i => ({ sy: 1, b: (i >= 60 && i < 64 ? P : 0) | (i >= 64 + n && i < 95 ? J : 0) })); return a[0].k; }; eq(rel(0), 4); eq(rel(K.CR_F - 1), 4, 'last frame after letting go'); eq(rel(K.CR_F), 1, 'too late');
  const S2 = mk([flat()]), late = play(S2, 160, i => ({ sy: 1, b: (i >= 60 + 3 && i < 72 ? P : 0) | (i >= 60 && i < 90 ? J : 0) })); eq(late[0].k, 4, 'jump first, crouch 3 frames later'); eq(S2.cnt.pound, 0);
  const S3 = mk([flat()]); play(S3, 160, i => ({ b: (i >= 60 + K.LATE_F + 3 && i < 90 ? P : 0) | (i >= 60 && i < 66 ? J : 0) })); ok(S3.cnt.pound > 0, 'a little later it is a pound, as before');
});
test('pound: still a pound in the air; pressed just above the ground it becomes a crouch; held after landing it does not crouch', () => {
  const S = mk([flat()]); let g = 0; play(S, 140, i => ({ b: (i >= 40 && i < 60 ? J : 0) | (i >= 66 ? P : 0) })); ok(S.cnt.pound >= 1); eq(S.h.cr, 0, 'P is still held, no crouch'); E.step(S, {}); for (let i = 0; i < 3; i++) E.step(S, { b: P }); eq(S.h.cr, 1, 'after letting go once');
  const S2 = mk([flat()]); play(S2, 140, (i, S) => { const low = S.h.on < 0 && V.dot(S.h.v, S.h.up) < -2 && S.h.x[1] < 1.05; if (low) g = 1; return { sy: 1, b: (i >= 40 && i < 62 ? J : 0) | (g ? P : 0) }; }); ok(g); eq(S2.cnt.pound, 0, 'no accidental pound'); 
});
test('backflip and side flip: about as high as the third jump; the backflip drifts back, the side flip goes the new way', () => {
  const tri = play(mk([flat()]), 330, hop(2))[2], b = play(mk([flat()]), 160, back)[0], s = play(mk([flat()]), 160, side(2))[0], one = play(mk([flat()]), 120, hop(2))[0]; eq(b.k, 5); eq(s.k, 6);
  for (const q of [b, s]) ok(q.top > one.top * 1.7 && Math.abs(q.top - tri.top) < 0.6, q.top.toFixed(2) + ' ~ ' + tri.top.toFixed(2)); ok(b.to[2] > 1.5 && b.to[2] < 5, 'back ' + b.to[2]); ok(s.to[0] < s.x[0] - 2, 'new way ' + s.x[0].toFixed(1) + ' -> ' + s.to[0].toFixed(1));
});
test('side flip window: up to the last frame after the turn, and not after it', () => { const k = w => play(mk([flat()]), 190, side(w))[0].k; eq(k(0), 6); eq(k(K.SF_F), 6, 'last'); eq(k(K.SF_F + 2), 1, 'too late'); });
test('no false side flip: steering up to 90 degrees, on a tiny ball, under a turning camera, across a gravity flip, or from standing', () => {
  for (const a of [30, 60, 90, 110]) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); eq(play(mk([flat()]), 160, i => ({ sx: i < 60 ? 0 : s, sy: i < 60 ? 1 : c, b: i >= 62 && i < 80 ? J : 0 }))[0].k, 1, a + ' degrees'); }
  eq(play(mk([flat()]), 160, i => ({ sx: i < 60 ? 0 : 0.5, sy: i < 60 ? 1 : -0.86, b: i >= 62 && i < 80 ? J : 0 }))[0].k, 6, '150 degrees');
  for (const r of [0.9, 1.5, 3]) { const S = mk([ball(r)], { p: [0, r + 0.6, 0] }), a = play(S, 900, (i, S) => ({ sy: 1, b: i > 40 && i % 47 < 14 ? J : 0 })); ok(a.length > 5 && a.every(q => q.k !== 6), 'ball ' + r + ' ' + kinds(a)); }
  { const S = mk([flat()]), a = play(S, 400, (i, S) => { S.cam.fw = V.rodr(S.cam.fw, S.cam.up, 0.12); return { sy: 1, b: i > 40 && i % 50 < 14 ? J : 0 }; }); ok(a.length > 4 && a.every(q => q.k !== 6), 'turning camera ' + kinds(a)); }
  { const S = mk([flat({ h: [8, 1, 8], rr: 0.6 })], { p: [0, 0.6, 0] }), a = play(S, 900, (i, S) => ({ sy: 1, b: i > 20 && i % 53 < 12 ? J : 0 })); ok(a.every(q => q.k !== 6), 'round the edges of a box ' + kinds(a)); }
  eq(play(mk([flat()]), 160, i => ({ sx: i < 40 ? 0 : -1, b: i >= 44 && i < 60 ? J : 0 }))[0].k, 1, 'from standing');
});
test('every move works on a ball, its underside, a wall, a moving floor and in a gravity zone, and lands again', () => {
  const places = { ball: () => mk([ball(9)], { p: [0, 9.6, 0] }), underside: () => mk([ball(9)], { p: [0, -9.6, 0] }), wall: () => mk([flat({ p: [0, 0, 0], h: [1, 40, 40] })], { p: [1.6, 0, 0] }),
    moving: () => mk([flat({ h: [40, 1, 40], mv: [{ ph: 0, t: 'lin', d: [0, 0, 6], T: 9 }] })]), zone: () => mk([flat({ h: [40, 1, 40], p: [0, 9, 0] }), flat({ id: 'lo', p: [0, -9, 0] })], { p: [0, 7, 0] }, { zones: [{ s: 'box', c: [0, 0, 0], h: [90, 12, 90], m: 'dir', dir: [0, 1, 0] }] }) };
  for (const n in places) { const t = play(places[n](), 400, hop(2)); ok(/^123/.test(kinds(t)), n + ' triple ' + kinds(t)); ok(t[0].top < t[1].top && t[1].top < t[2].top, n + ' heights ' + t.slice(0, 3).map(q => q.top.toFixed(2))); for (const [m, f, k] of [['long', long, 4], ['back', back, 5], ['side', side(2), 6]]) { const a = play(places[n](), 260, f)[0]; eq(a.k, k, n + ' ' + m); ok(a.end, n + ' ' + m + ' lands'); } }
});
test('small balls and weak gravity: the hero comes back down or is brought back, never floats for ever; half gravity and no-spin rules still work', () => {
  for (const r of [0.8, 1.5, 3, 6, 9]) for (const g of [1, 0.6, 0.5]) for (const moon of [0, 1]) for (const [m, f] of [['long', long], ['back', back], ['side', side(2)], ['triple', null]]) {
    const S = mk([ball(r, { g })], { p: [0, r + 0.6, 0] }, moon ? { rule: { moon: 0.5 } } : null); S.rule = moon ? { moon: 0.5 } : null; let air = 0, worst = 0, h = hop(2); for (let i = 0; i < 1300; i++) { E.step(S, i < 700 ? (f ? (i < 110 ? f(i) : {}) : i < 420 ? h(i, S) : {}) : {}); air = S.h.on >= 0 ? 0 : air + 1; worst = Math.max(worst, air); if (S.ev.some(e => e[0] === 'void')) air = 0; } ok(S.h.on >= 0 || air < 700, [m, r, g, moon, air].join(' ')); ok(worst < 720, 'in the air for ' + worst + ' ' + [m, r, g, moon].join(' '));
    if (!moon && g === 1 && r > 1) ok(S.cnt.hurt === 0, 'a normal ball keeps the hero ' + [m, r].join(' '));
  }
  const S = mk([flat()]); S.rule = { nospin: 1 }; const a = play(S, 330, hop(2, { inp: (i, S) => (S.h.air > 0.35 && S.h.air < 0.38 ? { b: SP } : {}) })); eq(kinds(a).slice(0, 3), '123', 'a spin that the rule forbids does not break the chain'); eq(S.cnt.spin, 0);
});
test('other rules: carrying, swimming, jelly and kite keep their own jump; the release still shortens a flip', () => {
  const S = mk([flat()]); S.h.pw = { k: 'jelly', t: 99 }; eq(play(S, 90, long)[0].k, 1); const S2 = mk([flat()]); S2.h.pw = { k: 'kite', t: 99 }; eq(play(S2, 90, long)[0].k, 1, 'no kite glide from a long jump'); const tap = play(mk([flat()]), 160, side(2, 3))[0], full = play(mk([flat()]), 160, side(2))[0]; ok(tap.top < full.top - 1 && tap.top > 1.6, tap.top + ' < ' + full.top);
});
test('determinism: the same inputs give the same state, a clone in the middle of a chain goes on the same way, recordings keep all of it', () => {
  const L = E.compile({ id: 't', bodies: [ball(12)], ents: [], zones: [], missions: [{ id: 'm', start: { p: [0, 12.6, 0] } }] }); let x = 7; const rnd = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; let c = { sx: 0, sy: 1, b: 0 }; const rec = []; for (let i = 0; i < 2400; i++) { if (rnd() < 0.09) c = { sx: rnd() < 0.3 ? (rnd() < 0.5 ? -1 : 1) : 0, sy: rnd() < 0.75 ? 1 : -1, b: (rnd() < 0.5 ? J : 0) | (rnd() < 0.3 ? P : 0) | (rnd() < 0.05 ? SP : 0) }; rec.push(E.pack(E.quant(c))); }
  const A = E.create(L, 'm'), B = E.create(L, 'm'); let C = null; const back2 = E.unrle(E.rle(rec)); for (let i = 0; i < rec.length; i++) { E.step(A, E.unpack(rec[i])); E.step(B, E.unpack(back2[i])); if (i === 1100) C = E.clone(A); else if (C) E.step(C, E.unpack(rec[i])); } eq(E.hash(A), E.hash(B)); eq(E.hash(A), E.hash(C)); ok(A.cnt.lj > 0 && A.cnt.bf > 0 && A.cnt.sf > 0 && A.cnt.j3 >= 0, JSON.stringify(A.cnt));
});
run('galaxy-jumps');
