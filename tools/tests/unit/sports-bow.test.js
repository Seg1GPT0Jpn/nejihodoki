// ぽかぽか島スポーツ：アーチェリー（12本・4つの場）の決まり
const path = require('path'); const { test, eq, ok, run } = require('./_kobo-env'); const B = require(path.join(__dirname, '../../../sports/sim-bow.js')), C = require(path.join(__dirname, '../../../sports/core.js'));
const aimed = (r, tc) => { let a = B.solve(r, tc), k = 0; while (B.fly(r, a.yaw, a.pitch, 1, tc).hit !== 'target' && k++ < 60) { tc += 0.15; a = B.solve(r, tc); } return [a, tc]; };
test('12 arrows, three at each of four ranges, farther each time and harder by level', () => {
  for (const d of [0, 1, 2]) { const D = B.STAGES[d].map(c => c.d); eq(D.length, 4); for (let i = 1; i < 4; i++) ok(D[i] > D[i - 1]); if (d) ok(B.STAGES[d].every((c, i) => c.d > B.STAGES[d - 1][i].d && c.w >= B.STAGES[d - 1][i].w)); }
  const r = B.newRun(1, 7); const st = []; let tc = 0; while (!r.done) { st.push(B.stageOf(r)); tc += 1; B.shoot(r, 0, 0, 1, tc); } eq(st.join(''), '000111222333'); eq(B.shoot(r, 0, 0, 1, 0), null, 'no 13th arrow');
});
test('a perfect aim can score 120 at every level and with every variant; the same seed gives the same wind', () => {
  for (const d of [0, 1, 2]) for (const v of [null, 'moving', 'rounds']) for (const seed of [1, 9, 33]) { const r = B.newRun(d, seed, { variant: v }); eq(JSON.stringify(r.wind), JSON.stringify(B.newRun(d, seed).wind)); let tc = 0; while (!r.done) { const [a, t] = aimed(r, tc + 1.7); tc = t; B.shoot(r, a.yaw, a.pitch, 1, tc); } eq(r.total, 120, d + ' ' + v + ' ' + seed); eq(B.final(r), v === 'rounds' ? 150 : 120); }
});
test('arrows drop with distance, drift with the wind and fall short when the bow is half drawn', () => {
  const r = B.newRun(1, 4); r.i = 9; r.wind[9] = [0, 0, 0]; const z = p => p[p.length - 1], a = B.solve(r, 1), f = B.fly(r, a.yaw, a.pitch, 1, 1); ok(a.pitch > 0.05, 'aim above a far target'); eq(f.hit, 'target');
  r.wind[9] = [4, 4, 4]; const g = B.fly(r, a.yaw, a.pitch, 1, 1); ok(g.x > f.x + 1 || g.hit !== 'target', 'blown to the right'); r.wind[9] = [0, 0, 0]; const half = B.fly(r, a.yaw, a.pitch, B.power(0.2), 1); ok(half.hit !== 'target' && z(half.path)[2] < z(f.path)[2] - 5, 'half a draw falls short'); ok(B.power(2) === 1 && B.power(0) < 0.5);
});
test('every range hides one prize worth 10 that can be hit once, and boards stop arrows', () => {
  for (const d of [0, 1, 2]) for (let s = 0; s < 4; s++) { const r = B.newRun(d, 5); r.i = s * 3; const F = B.cfg(r).fruit, a = B.solve(r, 0, [F[1], F[2], F[3]]); const q = B.shoot(r, a.yaw, a.pitch, 1, 0); eq(q.hit, 'fruit', d + '/' + s); eq(q.score, 10); ok(B.fly(r, a.yaw, a.pitch, 1, 0).hit !== 'fruit', 'gone'); }
  let blocked = 0; const r = B.newRun(2, 5); for (let tc = 0; tc < 12; tc += 0.1) { const a = B.solve(r, tc); if (B.fly(r, a.yaw, a.pitch, 1, tc).hit === 'wall') blocked++; } ok(blocked > 5 && blocked < 80, 'the board covers the target part of the time: ' + blocked);
});
test('stars can be reached and need skill: careful play earns 3, wild shots none', () => {
  const T = C.sportOf('archery').thr; for (const d of [0, 1, 2]) { let good = 0, wild = 0; for (let n = 0; n < 8; n++) for (const [e, k] of [[0.35, 0], [6, 1]]) { const r = B.newRun(d, n + 1), g = C.rng(n * 7 + 1); let tc = 0; while (!r.done) { const [a, t] = aimed(r, tc + 2); tc = t; const m = e * B.cfg(r).R / B.cfg(r).d; B.shoot(r, a.yaw + C.gauss(g) * m, a.pitch + C.gauss(g) * m, 1, tc); } if (k) wild += r.total / 8; else good += r.total / 8; } ok(good > T[d][2], d + ' careful ' + good); ok(wild < T[d][0], d + ' wild ' + wild); }
});
run('sports-bow');
