// いかだボクシング（sports/sim-box.js）の きまり・つりあい
const path = require('path'), { test, eq, ok, run, ROOT } = require('./_kobo-env.js');
const K = require(path.join(ROOT, 'sports/sim-box.js')), DT = K.DT;
const ring = (o, two) => { const r = K.newRun(1, 5, { two: two !== false }); r.phase = 'fight'; r.t = K.WAVE / 2; Object.assign(r.f[0], (o && o[0]) || {}); Object.assign(r.f[1], (o && o[1]) || {}); return r; };
const go = (r, s, f) => { const seen = []; for (let i = 0; i < Math.round(s / DT); i++) { if (f) f(r, i); K.step(r, DT); seen.push(...r.ev); r.ev.length = 0; } return seen; }, has = (ev, e, q) => ev.some(x => x.e === e && Object.keys(q || {}).every(k => x[k] === q[k]));
const play = (d, seed, o) => { const r = K.newRun(d, seed); let n = 0; while (!r.done && n++ < 60000) { K.bot(r, o); K.step(r, DT); r.ev.length = 0; } return r; };
test('guards: the high one stops straights and hooks, the low one uppercuts and body blows, never the other way round', () => {
  for (const g of [1, 2]) for (const k of 'SHUB') { const r = ring(); K.guard(r, 1, g); go(r, 0.05); K.punch(r, 0, k, 1); const ev = go(r, 0.5), stop = (g === 1) === 'SH'.includes(k); eq(has(ev, 'block', { who: 1 }), stop, k + g); eq(has(ev, 'hit', { who: 1 }), !stop, k + g); }
});
test('leaning slips everything but the hook; a late lean opens the other one up and slows only them', () => {
  for (const k of 'SHUB') { const r = ring(); K.lean(r, 1, 1); go(r, 0.4); K.punch(r, 0, k, 1); const ev = go(r, 0.5); eq(has(ev, 'dodge', { who: 1 }), k !== 'H', k); ok(!ev.some(e => e.just), 'leaning all the time is no perfect dodge'); }
  const r = ring(null, false); r.ai.t = 0; let on = 0; const ev = go(r, 1.5, z => { const p = z.f[1].p; if (p && p.k === 'H' && !on) p.k = 'S'; if (p && p.w - p.t < 0.15) { K.lean(z, 0, 1); on = 1; } }); ok(has(ev, 'dodge', { who: 0, just: true })); ok(r.stats.dodge === 1 && r.f[1].open >= 0);
});
test('stamina and the wave: tired punches are weak, a punch down the slope is strong', () => {
  const hit = (en, t) => { const r = ring([{ en }]); r.t = t; K.punch(r, 0, 'S', 1); return go(r, 0.4).find(e => e.e === 'hit'); }; const q = K.WAVE / 4 - 0.12; ok(hit(0.02, K.WAVE / 2).d < hit(1, K.WAVE / 2 - 0.12).d * 0.6); ok(hit(1, q).wave && hit(1, q).d > hit(1, q + K.WAVE / 2).d * 1.3 && !hit(1, q + K.WAVE / 2).wave); const r = ring([{ en: 0 }]); go(r, 2); ok(r.f[0].en > 0.5);
});
test('falling in: climbing back in time goes on, waiting ends it, three falls end it', () => {
  const r = ring([{}, { hp: 1 }]); K.punch(r, 0, 'S', 1); let ev = go(r, 0.4); ok(has(ev, 'down', { who: 1 }) && r.phase === 'count'); ev = go(r, 5, (z, i) => { if (i % 10 === 0) K.climb(z, 1); }); ok(has(ev, 'up') && r.f[1].hp > 20);
  r.f[1].hp = 1; K.punch(r, 0, 'S', 1); go(r, 0.4); ok(has(go(r, 9), 'ko', { who: 0 })); const z = ring([{}, { hp: 1, downs: 2 }]); K.punch(z, 0, 'S', 1); ok(has(go(z, 0.5), 'ko'), 'the third fall ends it at once'); eq(z.phase, 'end');
});
test('punching the same height again and again is read and answered', () => { const r = K.newRun(2, 3); r.phase = 'fight'; r.ai.t = 9; const ev = go(r, 2.6, z => K.punch(z, 0, 'S')); ok(has(ev, 'block', { who: 1 }) && has(ev, 'tell', { who: 1 })); });
test('matches end and repeat exactly; skill decides, mashing and hiding do not win', () => {
  const avg = (d, o, f) => { let n = 0; for (let s = 0; s < 10; s++) { const r = play(d, s, o); ok(r.done, 'ends'); n += f(r) / 10; } return n; }, W = r => r.won; for (const d of [0, 1, 2]) { ok(avg(d, { re: 0.2, ac: 0.95, open: 0.95, wave: 1 }, W) >= 2.7, 'good ' + d); eq(avg(d, { turtle: 1 }, W), 0); eq(avg(d, { idle: 1 }, W), 0); }
  ok(avg(0, { re: 0.42, ac: 0.4, open: 0.2, gap: 0.5 }, W) >= 2.5, 'a beginner enjoys easy'); ok(avg(2, { re: 0.42, ac: 0.4, open: 0.2, gap: 0.5 }, W) <= 0.6); ok(avg(2, { mash: 1 }, W) <= 0.4); eq(play(1, 7, { re: 0.3, ac: 0.7, open: 0.6 }).score, play(1, 7, { re: 0.3, ac: 0.7, open: 0.6 }).score);
});
run('sports-box');
