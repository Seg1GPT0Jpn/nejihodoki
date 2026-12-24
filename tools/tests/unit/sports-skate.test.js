// スケートボード（sports/sim-skate.js）の きまり・コース・つりあい
const path = require('path'), { test, eq, ok, run, ROOT } = require('./_kobo-env.js');
const C = require(path.join(ROOT, 'sports/core.js')), K = require(path.join(ROOT, 'sports/sim-skate.js')), DT = K.DT;
const solo = (c, q) => { const r = K.newRun(1, 3, { course: c || 0, solo: true }); r.phase = 'go'; Object.assign(r.f[0], q || {}); r.f[0].y = K.ground(r.c, r.f[0].s, r.f[0].x) + ((q && q.up) || 0); return r; };
const go = (r, s, f) => { const seen = []; for (let i = 0; i < Math.round(s / DT); i++) { if (f) f(r, i); K.step(r, DT); seen.push(...r.ev); r.ev.length = 0; } return seen; };
const race = (d, seed, sk) => { const r = K.newRun(d, seed); if (sk >= 0) K.bot(r, sk); let n = 0; while (!r.done && n++ < 30000) { if (sk < 0) K.push(r, 0); K.step(r, DT); r.ev.length = 0; } return r; };
test('courses: three, 80 to 100 seconds long, downhill, never crossing themselves; every item is on the road', () => {
  for (const c of [0, 1, 2]) { const B = K.build(c); ok(B.len > 800 && B.len < 1100); ok(B.pts[0].y - B.pts[B.pts.length - 1].y > 45); for (const k of ['ramp', 'rail', 'hit', 'leaf']) for (const q of B[k]) ok(Math.abs(q.x) + (q.w || 0) / 2 < K.lineAt(B, q.s).w / 2 + 0.3 && q.s > 5 && q.s < B.len, k + q.s);
    for (let i = 0; i < B.pts.length; i += 6) for (let j = i + 60; j < B.pts.length; j += 6) ok(Math.hypot(B.pts[i].x - B.pts[j].x, B.pts[i].z - B.pts[j].z) > 30, 'course ' + c + ' folds at ' + i + ' ' + j); }
});
test('pushing speeds up to a limit, grass and stairs slow down, a jump clears the stairs', () => {
  let r = solo(0, { v: 2 }); go(r, 3, q => K.push(q, 0)); ok(r.f[0].v > 9 && r.f[0].v < 11.5, String(r.f[0].v)); const g = K.build(0).grass[0]; r = solo(0, { s: g.s + 2, x: (g.a + g.b) / 2, v: 10 }); go(r, 1); ok(r.f[0].v < 7.2, 'grass ' + r.f[0].v);
  const t = K.build(0).stair[0]; r = solo(0, { s: t.s - 1, v: 10, x: 2 }); go(r, 0.9); const a = r.f[0].v; r = solo(0, { s: t.s - 1, v: 10, x: 2 }); K.jump(r, 0); go(r, 0.9); ok(r.f[0].v > a + 1, 'jumping stairs ' + a + ' ' + r.f[0].v);
});
test('tricks: landing gives speed and points, mixing kinds gives more, landing halfway is a fall', () => {
  const fly = (ks) => { const r = solo(0, { s: 100, v: 8, air: true, up: 14 }); let n = 0; const ev = go(r, 3, q => { if (n < ks.length && K.trick(q, 0, ks[n])) n++; }); return [r.f[0], ev]; };
  const [a, e1] = fly(['L', 'L', 'L']), [b] = fly(['L', 'R', 'U']); eq(a.n, 3); ok(e1.some(e => e.e === 'land' && e.p === 300)); ok(b.pts > a.pts); const r = solo(0, { s: 100, v: 8, air: true, up: 0.25 }); r.f[0].vy = 0; K.trick(r, 0, 'L'); ok(go(r, 0.5).some(e => e.e === 'bail' && e.why === 'trick'));
});
test('a ramp launches, a jump on it launches higher; the kite falls slower and carries farther', () => {
  const q = K.build(0).ramp[0], top = j => { const r = solo(0, { s: q.s - 1, x: q.x, v: 10 }); let m = 0, d = false; go(r, 2.2, z => { if (j && !d && z.f[0].s > q.s + q.l * 0.4) { K.jump(z, 0); d = true; } m = Math.max(m, z.f[0].y - K.lineAt(z.c, z.f[0].s).y); }); return m; }; const a = top(false), b = top(true); ok(a > 1.5 && b > a + 0.5, a + ' ' + b);
  const air = g => { const r = solo(0, { s: 100, v: 9, air: true, up: 4 }); let t = 0; go(r, 6, z => { K.glide(z, 0, g); if (z.f[0].air) t += DT; }); return t; }; ok(air(true) > air(false) * 1.7);
});
test('gaps: rolling in drops you and puts you back on the far side; every gap can be crossed; rails carry and speed up', () => {
  for (const c of [1, 2]) for (const g of K.build(c).gap) { const r = solo(c, { s: g.s - 1, x: 4, v: 5 }); const ev = go(r, 4); ok(ev.some(e => e.why === 'gap') && ev.some(e => e.e === 'back')); ok(r.f[0].s > g.s + g.l);
    const rp = K.build(c).ramp.filter(q => q.s < g.s + 1 && q.s + q.l > g.s - 14).pop(); ok(rp, 'a ramp before the gap'); const z = solo(c, { s: rp.s - 6, x: rp.x, v: 10 }); let d = 0; const e2 = go(z, 6, y => { const f = y.f[0]; f.ix = Math.max(-1, Math.min(1, rp.x - f.x)); if (!d && f.s > rp.s + rp.l * 0.4) { K.jump(y, 0); d = 1; } K.glide(y, 0, f.air && f.s < g.s + g.l + 1); }); ok(!e2.some(e => e.why === 'gap'), 'gap at ' + g.s + ' on course ' + c); }
  const q = K.build(0).rail[0], r = solo(0, { s: q.s + 1, x: q.x, v: 8, air: true, up: q.h + 0.3 }); r.f[0].vy = -1; const ev = go(r, 1); ok(ev.some(e => e.e === 'rail') && r.f[0].v > 8.5);
});
test('races end, repeat exactly, and stars follow skill; just pushing never wins', () => {
  for (const d of [0, 1, 2]) { let hi = 0, lo = 0, pu = 0, w = 0; for (let s = 0; s < 6; s++) { const a = race(d, s, 0.95), b = race(d, s, 0.15), c = race(d, s, -1); ok(a.done && b.done && c.done); hi += C.starsFor('skate', d, a.score) / 6; lo += C.starsFor('skate', d, b.score) / 6; pu += C.starsFor('skate', d, c.score) / 6; if (c.f[0].place === 1) w++; } ok(hi >= 2 && lo <= 1.4 && pu <= 1.2 && hi > lo + 0.8, d + ': ' + [hi, lo, pu].map(x => x.toFixed(1))); eq(w, 0); }
  eq(race(1, 4, 0.6).f[0].time, race(1, 4, 0.6).f[0].time);
});
run('sports-skate');
