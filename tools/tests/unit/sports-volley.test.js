// ぽかぽか島スポーツ：ビーチバレーの 決まり
const { test, ok, eq, deep, run } = require('./_kobo-env.js');
const K = require('../../../sports/sim-volley.js');
const play = (d, s, o) => { const r = K.newRun(d, s); for (let i = 0; !r.done && i < 60 * 600; i++) { K.bot(r, o); K.step(r, 1 / 60); r.ev.length = 0; } return r; };
const scene = (d, b, o) => { const r = K.newRun(d, 3); r.phase = 'rally'; r.wind = 0; r.b = Object.assign({ side: 0, who: 0, a: [0, 3, -1], c: [0, 0.4, 5], h: 0.5, T: 1, t: 0, pw: 0.3 }, b); r.f[0].x = r.f[0].tx = 0; Object.assign(r, o); return r; };
const go = (r, sec, f) => { const ev = []; for (let i = 0; i < sec * 60; i++) { if (f) f(r); K.step(r, 1 / 60); ev.push(...r.ev); r.ev.length = 0; } return ev; };
test('digging needs both the place and the moment; a miss gives the point away', () => {
  const at = (x, dt) => { const r = scene(1, { kind: 'spike' }); r.f[0].x = r.f[0].tx = x; K.move(r, x / 3.9); let hit = 0; return go(r, 1.05, z => { if (!hit && z.b.T - z.b.t <= dt) { hit = 1; K.tap(z); } }); };
  const good = at(0.1, 0.05).find(e => e.e === 'dig'); ok(good && good.q > 0.85, 'on time, in place'); ok(!at(0.1, 0.6).some(e => e.e === 'dig'), 'far too early'); ok(!at(3.6, 0.05).some(e => e.e === 'dig'), 'far away'); const no = go(scene(1, { kind: 'spike' }), 1.05); ok(no.some(e => e.e === 'point' && e.who === 1 && e.why === 'late'));
});
test('a spike flies where the swipe pointed, timing gives power, a tap is a drop, no touch is only a push', () => {
  const sp = (x, dt) => { const r = scene(0, { kind: 'set', a: [1, 1.9, 2.4], c: [0, 3, 1.05], h: 1.7, q: 0.6 }, { blk: 2 }); r.f[2].x = r.f[2].tx = 3.5; let h = 0; const ev = go(r, 1.02, z => { if (!h && z.b.kind === 'set' && z.b.T - z.b.t <= dt) { h = 1; x == null ? K.tap(z) : K.swipe(z, x, 0.7); } }); return { ev, b: r.b }; };
  ok(sp(-0.9, 0.05).b.c[0] < -3, 'left'); ok(sp(0.6, 0.05).b.c[0] > 2, 'right'); ok(sp(-0.9, 0.05).b.pw > sp(-0.9, 0.38).b.pw + 0.15, 'timing is power'); eq(sp(null, 0.05).b.kind, 'drop'); const r = scene(0, { kind: 'set', a: [1, 1.9, 2.4], c: [0, 3, 1.05], h: 1.7, q: 0.6 }, { blk: 2 }); ok(go(r, 1.02).some(e => e.e === 'weak')); eq(r.b.kind, 'free');
});
test('seven points with a lead of two, ten at most; the winner of a rally serves; a waiting server still serves', () => {
  const pt = (a, b) => { const r = scene(1, { kind: 'spike', who: -1, out: 1, T: 0.1 }, { pts: [a, b] }); go(r, 0.2); return r; }; ok(pt(6, 2).over && pt(6, 2).won); ok(!pt(6, 6).over); ok(pt(9, 9).over); eq(pt(3, 3).srv, 0); const r = K.newRun(1, 5); r.srv = 0; ok(go(r, 10).some(e => e.e === 'serve' && e.who === 0));
});
test('matches end, repeat exactly, and skill decides: masters win on hard, mashing and standing still lose', () => {
  const rate = (d, o) => { let n = 0; for (let s = 0; s < 16; s++) { const r = play(d, s, o); ok(r.done, 'ends'); n += r.won ? 1 : 0; } return n / 16; }, good = { tm: 0.05, mv: 1, smart: 0.95, drop: 0.2 }, beg = { tm: 0.34, mv: 0.5, smart: 0.25 };
  ok(rate(0, beg) >= 0.8, 'beginners enjoy easy'); ok(rate(0, { idle: 1 }) <= 0.4, 'standing still does not win easy'); ok(rate(1, good) >= 0.9); ok(rate(1, { mash: 1 }) <= 0.15); ok(rate(2, good) >= 0.75); ok(rate(2, beg) <= 0.2); ok(rate(2, { mash: 1 }) <= 0.1); eq(play(1, 7, beg).score, play(1, 7, beg).score);
});
run('sports-volley');
