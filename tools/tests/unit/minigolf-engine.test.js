// minigolf/engine.js の単体テスト：sin/cos の精度、決まった結果（同じ打ち方→同じハッシュ）、保存から戻しても同じ続き、
// かべではね返ると遅くなる、インクの罰打、パイプ、歯車に押される、打つ値の丸め、打数の名前
// 実行：node tools/tests/unit/minigolf-engine.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, run } = require('./_kobo-env');
const MG = require(path.join(ROOT, 'minigolf/engine.js'));
const { HOLES } = require(path.join(ROOT, 'minigolf/holes.js'));
const SOL = require(path.join(ROOT, 'tools/tests/minigolf-solutions.js'));
const hole = id => HOLES.find(h => h.id === id);
const box = (o) => Object.assign({ id: 't', par: 3, poly: [[0, 0], [10, 0], [10, 10], [0, 10]], tee: [5, 8], cup: [5, 1] }, o);

test('dsin / dcos are polynomials close to Math.sin / cos', () => {
  let m = 0; for (let x = -40; x < 40; x += 0.0137) m = Math.max(m, Math.abs(MG.dsin(x) - Math.sin(x)), Math.abs(MG.dcos(x) - Math.cos(x)));
  ok(m < 1e-9, 'max error ' + m);
});
test('determinism: every stored solution twice, step by step the same', () => {
  for (const h of HOLES) {
    const a = MG.play(h, SOL[h.id]), b = MG.play(h, SOL[h.id]);
    eq(a.hash, b.hash, h.id); eq(a.ticks, b.ticks, h.id);
  }
  // and a long random sequence on a moving hole, compared tick by tick
  const h = hole('2-9'), A = MG.create(h), B = MG.create(h);
  let seed = 5; const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296;
  for (let i = 0; i < 6000; i++) {
    if (A.canShoot() && i % 97 === 0) { const a = rnd() * 360 - 180, p = 0.2 + rnd() * 0.8; A.shoot(a, p); B.shoot(a, p); }
    A.step(); B.step();
    if (i % 500 === 0) eq(A.hash(), B.hash(), 'tick ' + i);
  }
  eq(A.hash(), B.hash());
});
test('a saved snapshot at rest continues exactly like the original game', () => {
  const h = hole('2-3'), sol = SOL[h.id];
  const G = MG.create(h);
  MG.settle(G); for (let k = 0; k < 37; k++) G.step();
  G.shoot(-100, 0.35); MG.settle(G);
  ok(G.st === 'rest', 'resting');
  const R = MG.restore(h, JSON.parse(JSON.stringify(G.snap())));
  for (let k = 0; k < sol[0][0]; k++) { G.step(); R.step(); }
  G.shoot(-80, 0.6); R.shoot(-80, 0.6);
  MG.settle(G); MG.settle(R);
  eq(R.hash(), G.hash());
});
test('play() replays waits: the same answer at another time misses or differs on a moving hole', () => {
  const h = hole('2-3'), sol = SOL[h.id];
  ok(MG.play(h, sol).sunk, 'stored answer sinks');
  const late = sol.map(s => [s[0] + 45, s[1], s[2]]);
  ok(MG.play(h, late).hash !== MG.play(h, sol).hash, 'timing matters');
});
test('walls: a ball never gains speed bouncing in a closed box and always comes to rest', () => {
  const G = MG.create(box({ cup: [-5, -5] }));
  G.shoot(-33, 1);
  let max = 0, n = 0;
  while (G.st === 'roll' && n < 60 * 30) { G.step(); n++; const v = Math.sqrt(G.vx * G.vx + G.vy * G.vy); if (n > 2) max = Math.max(max, v); }
  ok(max <= MG.VMAX + 1e-9, 'max speed ' + max);
  eq(G.st, 'rest'); ok(n < 60 * 20, 'stopped after ' + n + ' ticks');
  ok(G.x > 0 && G.x < 10 && G.y > 0 && G.y < 10, 'still inside');
});
test('sand stops the ball much sooner than felt', () => {
  const felt = MG.create(box({ cup: [-5, -5] })), sand = MG.create(box({ cup: [-5, -5], sand: [[[0, 0], [10, 0], [10, 10], [0, 10]]] }));
  felt.shoot(-90, 0.4); sand.shoot(-90, 0.4); MG.settle(felt); MG.settle(sand);
  ok(8 - sand.y < (8 - felt.y) / 2, 'sand ' + (8 - sand.y) + ' felt ' + (8 - felt.y));
});
test('slopes roll the ball downhill from rest', () => {
  const G = MG.create(box({ cup: [-5, -5], slopes: [{ p: [[0, 0], [10, 0], [10, 10], [0, 10]], g: [3, 0] }] }));
  G.shoot(-90, 0.05); MG.settle(G);
  ok(G.x > 9, 'rolled to the right wall: ' + G.x);
});
test('ink: one penalty stroke, back to where the shot started', () => {
  const G = MG.create(box({ ink: [[[3, 2], [7, 2], [7, 5], [3, 5]]] }));
  G.shoot(-90, 0.5); MG.settle(G);
  eq(G.strokes, 2); eq(G.pen, 1); eq(G.st, 'rest'); eq(G.x, 5); eq(G.y, 8);
  ok(G.events.some(e => e.k === 'ink'));
});
test('pipes carry the ball to the exit and send it out the exit way', () => {
  const G = MG.create(box({ cup: [-5, -5], pipes: [{ a: [5, 5], b: [2, 2], d: 0 }] }));
  G.shoot(-90, 0.45);
  let saw = false; for (let i = 0; i < 600 && !G.done(); i++) { G.step(); if (G.st === 'pipe') saw = true; if (saw && G.st === 'roll') break; }
  ok(saw, 'went into the pipe'); ok(G.x >= 2 && G.vx > 0 && Math.abs(G.vy) < 1e-9, 'out to the right: ' + G.x + ',' + G.vx);
});
test('the cup: slow enough sinks it, too fast skips over it', () => {
  const h = box({ tee: [5, 4], cup: [5, 2] });
  const a = MG.create(h); a.shoot(-90, 0.3); MG.settle(a); eq(a.st, 'sunk');
  const b = MG.create(h); b.shoot(-90, 1); for (let i = 0; i < 40; i++) b.step(); ok(b.events.some(e => e.k === 'lip') && b.st === 'roll', 'skipped over the cup: ' + b.st);
});
test('a turning gear pushes a ball that is resting in its way', () => {
  const G = MG.create(box({ cup: [-5, -5], tee: [6.5, 5], gears: [{ x: 5, y: 5, r: 2, arms: 2, w: 2, ph: 0 }] }));
  let moved = false; for (let i = 0; i < 240; i++) { G.step(); if (G.st === 'roll') moved = true; }
  ok(moved, 'pushed');
});
test('stroke limit is par + 4; a shot is quantized to 1/20° and 1/1000', () => {
  const G = MG.create(box({ cup: [-5, -5], par: 2 }));
  eq(G.limit, 6);
  G.shoot(-45.0123, 0.33333); eq(G.shots[0][1], -45); eq(G.shots[0][2], 0.333);
  for (let i = 0; i < 5; i++) { MG.settle(G); G.shoot(90, 0.05); }
  MG.settle(G); eq(G.st, 'over'); ok(!G.shoot(0, 0.5), 'no more shots');
});
test('flap gates: through one way, a wall the other way', () => {
  const gate = { a: [0, 5], b: [10, 5], d: -90 }; // passes upward only
  const up = MG.create(box({ cup: [-5, -5], tee: [5, 8], gates: [gate] })); up.shoot(-90, 0.5); MG.settle(up);
  ok(up.y < 5, 'went up through: ' + up.y);
  const dn = MG.create(box({ cup: [-5, -5], tee: [5, 2], gates: [gate] })); dn.shoot(90, 0.5); MG.settle(dn);
  ok(dn.y < 5, 'bounced back from below the gate: ' + dn.y);
});
test('switch doors: shut until the ball rolls over the switch; the snapshot keeps them open', () => {
  const door = [[0, 4.8], [10, 4.8], [10, 5.2], [0, 5.2]];
  const shut = MG.create(box({ cup: [-5, -5], doors: [door] })); shut.shoot(-90, 0.5); MG.settle(shut);
  ok(shut.y > 5, 'the door stops it: ' + shut.y);
  const h = box({ cup: [-5, -5], doors: [door], switches: [[5, 6.5, 0.3, 1]] });
  const G = MG.create(h); G.shoot(-90, 0.5); MG.settle(G);
  ok(G.open === 1 && G.y < 5, 'switch opened it and the ball went through: ' + G.y);
  ok(G.events.some(e => e.k === 'switch'), 'switch event');
  const R = MG.restore(h, JSON.parse(JSON.stringify(G.snap())));
  eq(R.open, 1); eq(MG.restore(h, { tick: 1, x: 5, y: 8, strokes: 1 }).open, 0, 'an old snapshot has the doors shut');
});
test('scoreName', () => {
  eq(MG.scoreName(1, 3), 'ace'); eq(MG.scoreName(2, 4), 'eagle'); eq(MG.scoreName(2, 3), 'birdie'); eq(MG.scoreName(3, 3), 'par'); eq(MG.scoreName(4, 3), 'bogey'); eq(MG.scoreName(5, 3), 'double'); eq(MG.scoreName(7, 3), 'over');
});
test('vsPoints: par 300, +100 per stroke under, −60 per stroke over (min 50), ace +200, not sunk 0', () => {
  eq(MG.vsPoints(3, 3, true), 300); eq(MG.vsPoints(2, 3, true), 400); eq(MG.vsPoints(1, 3, true), 700, 'ace on a par 3');
  eq(MG.vsPoints(4, 3, true), 240); eq(MG.vsPoints(5, 3, true), 180); eq(MG.vsPoints(7, 3, true), 60); eq(MG.vsPoints(9, 3, true), 50, 'floor');
  eq(MG.vsPoints(7, 3, false), 0, 'stroke limit'); eq(MG.vsPoints(0, 3, true), 0);
  for (const h of HOLES) { const best = MG.vsPoints(1, h.par, true), lim = MG.vsPoints(h.par + 4, h.par, true); ok(best > lim && lim >= 50, h.id); }
});
test('vsPlan: same seed → same holes, no repeats, rising tiers, all from the 198 existing holes', () => {
  const { vsPlan, COURSES } = require(path.join(ROOT, 'minigolf/holes.js'));
  const a = vsPlan(12345, 60), b = vsPlan(12345, 60), c = vsPlan(54321, 60);
  eq(a.map(h => h.id).join(), b.map(h => h.id).join(), 'deterministic');
  ok(a.map(h => h.id).join() !== c.map(h => h.id).join(), 'a different seed gives a different run');
  eq(new Set(a.map(h => h.id)).size, 60, 'no repeats');
  ok(a.every(h => HOLES.includes(h)), 'only existing holes');
  eq(a.slice(0, 25).map(h => h.id).join(), vsPlan(12345, 25).map(h => h.id).join(), 'a prefix does not depend on the length');
  for (let sd = 1; sd < 200; sd++) { const p = vsPlan(sd * 7919, 12); ok(p[0].course <= 2 && p[1].course <= 2 && p[2].course <= 2, 'starts in tier 1: ' + sd); ok(p.every((h, k) => COURSES[h.course].tier - 1 <= Math.floor(k / 3)), 'tier never above k/3: ' + sd); }
});
// ---- 世界めぐりの しかけ
const flat = o => Object.assign({ id: 'z', par: 3, poly: [[0, 0], [9, 0], [9, 15], [0, 15]], tee: [4.5, 13], cup: [1, 1] }, o);
const roll = (h, a, p, n) => { const g = MG.create(h); g.shoot(a, p); let k = 0; while (g.st === 'roll' && k++ < (n || 4000)) g.step(); return g; };
test('ice lets the ball run much farther; no new field = exactly the same path as before', () => {
  const a = roll(flat({}), -90, 0.35), b = roll(flat({ ice: [[[0, 0], [9, 0], [9, 15], [0, 15]]] }), -90, 0.35), c = roll(flat({ ice: [], belts: [], discs: [], winds: [], wells: [] }), -90, 0.35);
  ok(13 - b.y > (13 - a.y) * 1.8, `${13 - a.y} ${13 - b.y}`); eq([c.x, c.y, c.tick].join(), [a.x, a.y, a.tick].join());
});
test('a belt carries the ball its way and the ball does not come to rest on it', () => {
  const g = roll(flat({ belts: [{ p: [[0, 6], [9, 6], [9, 10], [0, 10]], v: [2, 0] }] }), -90, 0.42);
  ok(g.x > 5, String(g.x)); ok(g.st === 'rest' || g.st === 'sunk', g.st); ok(!(g.y > 6.2 && g.y < 9.8 && g.x < 8.5), g.x + ',' + g.y);
});
test('a turning floor turns the path, the other way round for the other spin', () => {
  const f = w => roll(flat({ discs: [{ x: 4.5, y: 8, r: 2, w }] }), -90, 0.5).x - 4.5;
  ok(Math.abs(f(2)) > 0.2, String(f(2))); ok(f(2) * f(-2) < 0, f(2) + ' ' + f(-2));
});
test('a planet pulls the path toward it, a negative one pushes away', () => {
  const f = k => roll(flat({ wells: [[6.4, 8, 3, k]] }), -90, 0.5, 90).x - 4.5; ok(f(5) > 0.1, String(f(5))); ok(f(-5) < -0.1, String(f(-5)));
});
test('the wind blows for half of its time and is still for the other half', () => {
  const w = { per: 4, ph: 0 }; ok(MG.gust(w, 1) > 0.99); eq(MG.gust(w, 3), 0); eq(MG.gust(w, 2.5), 0);
});
run('minigolf-engine');
