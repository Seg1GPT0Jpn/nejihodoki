// ゆび相撲（sports/sim-thumb.js）の きまりと つりあい
const path = require('path'), { test, eq, ok, run, ROOT } = require('./_kobo-env.js');
const C = require(path.join(ROOT, 'sports/core.js')), T = require(path.join(ROOT, 'sports/sim-thumb.js')), DT = T.DT;
const fight = (o) => { const r = T.newRun(o && o.d || 0, 5, { two: true }); while (r.phase === 'ready') T.step(r, DT); r.ev.length = 0; r.spot.x = r.spot.tx = -0.9; r.spot.t = 999; return r; };
const go = (r, s, a, b, seen) => { for (let i = 0; i < Math.round(s / DT); i++) { if (a) T.input(r, 0, a[0], a[1]); if (b) T.input(r, 1, b[0], b[1]); T.step(r, DT); if (seen) seen.push(...r.ev.map(e => e.e)); r.ev.length = 0; } };
const play = (d, seed, o) => { const r = T.newRun(d, seed); let n = 0; while (!r.done && n++ < 40000) { T.bot(r, o); T.step(r, DT); r.ev.length = 0; } return r; };
test('a thumb that lies down can be pinned from above; a standing one cannot; aiming beside it misses', () => {
  let r = fight(); go(r, 0.5, [0, 0], [0, 1]); go(r, 0.3, [0, 1], [0, 1]); eq(r.f[0].st, 'pin'); eq(r.f[1].st, 'held');
  r = fight(); go(r, 0.6, [0, 1], [0, 0]); eq(r.f[0].st, 'free'); eq(r.f[1].st, 'free');
  r = fight(); go(r, 0.6, [0.8, 0], [-0.8, 1]); const seen = []; go(r, 0.3, [0.8, 1], [-0.8, 1], seen); eq(r.f[0].st, 'free'); ok(seen.includes('miss'));
});
test('three counts score, two points win, letting go or escaping resets both sizes', () => {
  let r = fight(); const seen = []; go(r, 0.5, [0, 0], [0, 1]); go(r, 3, [0, 1], [0, 1], seen); eq(r.wins[0], 1); ok(seen.filter(e => e === 'count').length === 2 && seen.includes('point'));
  go(r, 4, [0, 0], [0, 0]); eq(r.phase, 'fight'); go(r, 0.3, [0, 0], [0, 1]); go(r, 3, [0, 1], [0, 1]); go(r, 2.5, [0, 0], [0, 0]); ok(r.done); eq(r.wins[0], 2);
  r = fight(); go(r, 2, [0, 0], [0, 1]); ok(r.f[1].g > 1.2); go(r, 0.3, [0, 1], [0, 1]); eq(r.f[1].st, 'held'); go(r, 0.1, [0, 0], [0, 1]); eq(r.f[1].st, 'free'); eq(r.f[1].g, 1);
});
test('lying down grows the thumb, twice as fast on the glowing spot; standing for long tires it', () => {
  const a = fight(), b = fight(); b.spot.x = b.spot.tx = 0; go(a, 1.2, [0, 1], [0, 0]); go(b, 1.2, [0, 1], [0, 0]); ok(a.f[0].g > 1.1); const k = (b.f[0].g - 1) / (a.f[0].g - 1); ok(k > 1.9 && k < 2.3, 'spot x' + k);
  const c = fight(), seen = []; go(c, 7.4, [0, 0], [0, 0], seen); ok(seen.includes('nod')); ok(c.f[0].d > 0.6, 'tired thumbs droop by themselves');
});
test('a steady rock escapes, frantic shaking and lying still do not; a bigger thumb pins harder', () => {
  const held = (gap, g) => { const r = fight(); go(r, 0.4, [0, 1], [0, 0]); r.f[1].g = g || 1; go(r, 0.2, [0, 1], [0, 1]); eq(r.f[0].st, 'held'); let t = 0; for (let i = 0; i < 400; i++) { t += DT; const s = gap ? (Math.floor(t / gap) % 2 ? 1 : -1) : 0; T.input(r, 0, s, 1); T.input(r, 1, 0, 1); T.step(r, DT); if (r.phase === 'point') return 'pinned'; if (r.f[0].st === 'free') return 'out'; } return '?'; };
  eq(held(0.25), 'out'); eq(held(0.05), 'pinned'); eq(held(0), 'pinned'); eq(held(0.25, T.GMAX), 'pinned', 'a full-size rival must be avoided, not escaped');
});
test('every match ends, is deterministic, and stars follow skill', () => {
  for (const d of [0, 1, 2]) {
    let good = 0, mash = 0, idle = 0; for (let s = 0; s < 6; s++) { const g = play(d, s, { re: 0.2, wig: 0.25 }), m = play(d, s, { mash: 1 }), i = play(d, s, { idle: 1 }); ok(g.done && m.done && i.done, 'ends'); if (C.starsFor('thumb', d, g.score) === 3) good++; mash += m.score; idle += i.score; }
    ok(good >= 5, 'a quick player gets three stars: level ' + d + ' ' + good + '/6'); eq(mash, 0); eq(idle, 0);
  }
  eq(play(1, 9, { re: 0.35, wig: 0.3 }).score, play(1, 9, { re: 0.35, wig: 0.3 }).score); let slow = 0; for (let s = 0; s < 8; s++) slow += play(2, s, { re: 0.55, wig: 0.5 }).won; ok(slow < 12, 'hard is hard for slow hands ' + slow);
});
test('achievements: eleven different sports still count when the twelfth is added', () => {
  const s = C.newSave(); C.record(s, 'thumb', 0, 900); eq(s.stats.kinds, 1); for (const id of C.SPORT_IDS.filter(i => i !== 'thumb').slice(0, 10)) C.record(s, id, 0, 1); eq(s.stats.kinds, 11); eq(C.sanitize(JSON.parse(JSON.stringify(s))).stats.kinds, 11); eq(C.sanitize({ v: 1, tm: 2047 }).stats.kinds, 11);
});
run('sports-thumb');
