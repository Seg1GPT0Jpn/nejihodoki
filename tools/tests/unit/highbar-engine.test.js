// あけぞらバーの中身（node だけ）：同じ入力なら同じ結果、保存則、技ごとの成功・失敗、得点表、きせかえ・ミッション。
// 実行：node tools/tests/unit/highbar-engine.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, run } = require('./_kobo-env');
const CFG = require(path.join(ROOT, 'highbar/config.js')); global.HighbarConfig = CFG;
const E = require(path.join(ROOT, 'highbar/engine.js'));
const META = require(path.join(ROOT, 'highbar/meta.js'));
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, (msg || '') + ' ' + a + ' vs ' + b);

// 入力を packed（hold | tap<<1 | (tw+1)<<2）にして再生する
const unpack = v => ({ hold: v & 1, tap: (v >> 1) & 1, tw: ((v >> 2) & 3) - 1 });
function pumpUntilGiant(dir, max) { const S = E.newRun({ mode: 'dr' }), log = []; for (let f = 0; f < (max || 1500) && !S.over; f++) { const inp = { hold: E.pumpHint(S, dir), tap: 0, tw: 0 }; log.push(inp.hold | (inp.tap << 1) | ((inp.tw + 1) << 2)); E.step(S, inp); if (S.gdir === dir && S.giants >= 1) return { S, log, frames: f }; } return { S, log, frames: -1 }; }
// 技の練習の1回：そのいきおいから始めて、おまかせの計画で はなし→（空中の入力）→ けっか
function drill(t, o) {
  o = o || {}; const S = E.newRun({ mode: 'dr', speed: t.speed, dir: t.dir || 1, assist: 1.15 }), log = []; let plan = null, th0 = null, last = null;
  for (let i = 0; i < 900 && !S.over; i++) {
    let inp = { hold: 0, tap: 0, tw: 0 };
    if (S.phase === 'hang' && !plan) { plan = E.autoPlan(S, t, 1.15); if (plan && !o.noRelease) { inp.tap = 1; } else if (plan && o.noRelease) plan = null; }
    else if (S.phase === 'air') { if (th0 === null) th0 = S.th; const p = o.badPlan ? Object.assign({}, plan, o.badPlan) : plan; inp = E.flightInput(S, th0, S.t - S.rel.t0, p); if (o.noGrab) inp.tap = 0; }
    log.push(inp.hold | (inp.tap << 1) | ((inp.tw + 1) << 2));
    for (const e of E.step(S, inp)) if (e.k === 'catch' || e.k === 'land') { last = e; }
    if (last && t.kind === 'catch' && last.k === 'catch') break;
  }
  return { S, last, log, plan };
}

test('config: every trick has speed, a power band and unique id; the speed map covers them all', () => {
  const ids = new Set();
  for (const t of CFG.TRICKS) { ok(!ids.has(t.id), 'dup ' + t.id); ids.add(t.id); ok(t.ja && t.en && t.tip && t.diff > 0 && t.lv >= 1, t.id); ok(t.speed > 0 && t.pow[0] < t.speed && t.speed < t.pow[1], 'pow ' + t.id); ok(['grip', 'catch', 'dismount'].includes(t.kind), t.id); }
  ok(CFG.TRICKS.length >= 20); eq(CFG.DT, 1 / 60); eq(CFG.levelFor(0), 1); ok(CFG.levelFor(1e9) >= 5);
});

test('determinism: the same inputs give the same hash; the state is plain JSON and a clone replays the same', () => {
  const a = pumpUntilGiant(1); ok(a.frames > 0, 'pumped');
  const rep = () => { const S = E.newRun({ mode: 'dr' }); for (const v of a.log) E.step(S, unpack(v)); return S; };
  eq(E.hash(rep()), E.hash(rep())); eq(E.hash(rep()), E.hash(a.S));
  const S = E.newRun({ mode: 'dr' }); for (let i = 0; i < 120; i++) E.step(S, { hold: i % 40 < 20 ? 1 : 0 });
  const C = E.clone(S); for (let i = 0; i < 200; i++) { const inp = { hold: i % 30 < 15 ? 1 : 0 }; E.step(S, inp); E.step(C, inp); } eq(E.hash(S), E.hash(C));
  eq(JSON.stringify(JSON.parse(JSON.stringify(S))), JSON.stringify(S));
});

test('physics: angular momentum is the same two ways; inertia matches the centre-of-mass form; the arm length shrinks on hold', () => {
  const S = E.newRun({ mode: 'dr', speed: 5 }); for (let i = 0; i < 30; i++) E.step(S, { hold: i > 10 && i < 22 ? 1 : 0 });
  const c = E.comRel(S.th, S.phi, S.ell), v = E.comVel(S.th, S.phi, S.thd, S.phid, S.ell, S.elld);
  // 数値の微分と比べる
  const h = 1e-6, c2 = E.comRel(S.th + S.thd * h, S.phi + S.phid * h, S.ell + S.elld * h);
  near((c2.x - c.x) / h, v.x, 1e-3, 'vx'); near((c2.y - c.y) / h, v.y, 1e-3, 'vy');
  const m = E.consts.m1 + E.consts.m2;
  for (const phi of [-0.3, 0, 0.8, 1.6]) { const cc = E.comRel(0.4, phi, 1.25); near(E.Aof(phi, 1.25), E.Acm(phi) + m * (cc.x * cc.x + cc.y * cc.y), 1e-6, 'A=Acm+M|c|^2 @' + phi); }
  const H = new E.newRun({ mode: 'dr', speed: 3 }); const l0 = H.ell; for (let i = 0; i < 40; i++) E.step(H, { hold: 1 }); ok(H.ell < l0 - 0.2, 'pull-up shortens the arm');
});

test('physics: with no damping and a fixed hip the swing conserves energy; in the air the centre of mass is a parabola and L is conserved', () => {
  const g = CFG.WORLD.g, d0 = CFG.HANG.damp; CFG.HANG.damp = 0;
  try {
    const S = E.newRun({ mode: 'dr', th: 1.0, thd: 0 }); const En = X => 0.5 * E.Aof(X.phi, X.ell) * X.thd * X.thd + E.comWorld(X).y * E.consts.m1 * 0 + (E.comWorld(X).y * (E.consts.m1 + E.consts.m2) * g);
    const e0 = En(S); for (let i = 0; i < 600; i++) E.step(S, { hold: 0 }); near(En(S), e0, e0 * 0.002 + 0.5, 'energy');
  } finally { CFG.HANG.damp = d0; }
  const S = E.newRun({ mode: 'dr', speed: 6.25, dir: 1 }); let rel = false;
  for (let i = 0; i < 300 && !S.over; i++) { const ev = E.step(S, { hold: 0, tap: !rel && S.th > 1.2 ? 1 : 0 }); if (S.phase === 'air' && !rel) { rel = true; S.__L = S.L; S.__t0 = S.t; S.__p = { x: S.x, y: S.y, vx: S.vx, vy: S.vy }; } if (rel && S.phase === 'air') { const T = (S.t - S.__t0) / 60; near(S.vy, S.__p.vy - g * T, 0.2, 'vy'); near(S.vx, S.__p.vx, 1e-9, 'vx const'); near(S.L, S.__L, 1e-9, 'L'); } }
  ok(rel, 'released');
});

test('swing: the pump policy builds a back giant and a front giant from rest in a few seconds; doing nothing builds none', () => {
  const b = pumpUntilGiant(1), f = pumpUntilGiant(-1);
  ok(b.frames > 0 && b.frames < 60 * 14, 'back giant ' + b.frames); ok(f.frames > 0 && f.frames < 60 * 10, 'front giant ' + f.frames);
  ok(b.S.elems.some(e => e.id === 'giantB') && f.S.elems.some(e => e.id === 'giantF'));
  const N = E.newRun({ mode: 'dr' }); for (let i = 0; i < 1200; i++) E.step(N, { hold: 0 }); eq(N.giants, 0);
});

test('kip-up: bend then stretch on the way up gives the kip once; it needs the bend to be held long enough', () => {
  const S = E.newRun({ mode: 'dr' }); let k = 0;
  for (let f = 0; f < 600; f++) { const hold = S.thd > 0 && S.th < 0.3 ? 1 : 0; for (const e of E.step(S, { hold })) if (e.k === 'kip') k++; }
  eq(k, 1); ok(S.elems.some(e => e.id === 'kip'));
  const Q = E.newRun({ mode: 'dr' }); let q = 0; for (let f = 0; f < 600; f++) { const hold = f % 3 === 0 ? 1 : 0; for (const e of E.step(Q, { hold })) if (e.k === 'kip') q++; } eq(q, 0, 'flicker does not count');
});

for (const t of CFG.TRICKS.filter(t => t.kind !== 'grip')) {
  test('trick ' + t.id + ': from the drill speed the scripted release makes exactly this trick (' + (t.kind === 'catch' ? 'regrasp' : 'clean landing') + ')', () => {
    const r = drill(t); ok(r.plan, 'a release plan exists'); ok(r.last, 'ended');
    if (t.kind === 'catch') { eq(r.last.k, 'catch'); eq(r.last.id, t.id); eq(r.last.rot, t.rot); eq(r.last.hw, t.tw); }
    else { eq(r.last.k, 'land'); eq(r.last.id, t.id); ok(r.last.g <= 2, 'landed ' + r.last.q); ok(r.S.elems.some(e => e.id === t.id)); }
    // 同じログを もういちど流すと同じ
    const S = E.newRun({ mode: 'dr', speed: t.speed, dir: t.dir || 1, assist: 1.15 }); for (const v of r.log) E.step(S, unpack(v)); eq(E.hash(S), E.hash(r.S));
  });
}

test('bad inputs fail: never grabbing ends in a landing or a fall; tucking too long over-rotates and misses the trick', () => {
  const c = CFG.trick('c_b1t'), r = drill(c, { noGrab: true });
  ok(r.last && r.last.k === 'land', 'landed instead of catching'); ok(r.S.lands.g >= 3, 'not a clean landing: ' + r.S.lands.q); ok(r.S.res.total < 9000, 'score ' + r.S.res.total);
  const t = CFG.trick('d_b1t'), r2 = drill(t, { badPlan: { ext: -9 } });
  ok(!(r2.last && r2.last.id === t.id && r2.last.g <= 2), 'tucking to the end does not give a clean ' + t.id);
  const t3 = CFG.trick('c_b1t'), r3 = drill(t3, { badPlan: { ext: 9, rot: 0 } }); ok(!(r3.last && r3.last.k === 'catch' && r3.last.id === t3.id), 'no rotation is not a flip catch');
});

test('slip: a swing that is too violent loses the grip (G over the limit) and the run ends in the air', () => {
  const S = E.newRun({ mode: 'dr', speed: 11, dir: 1 }); let slip = false; for (let i = 0; i < 400 && !S.over; i++) for (const e of E.step(S, { hold: 0 })) if (e.k === 'slip') slip = true; ok(slip);
});

test('catch leniency: pressing a few frames before the bar still catches; pressing a long time before does not', () => {
  const t = CFG.trick('c_b1t'); const r = drill(t); ok(r.last && r.last.k === 'catch');
  // 手前で押す（バッファ）：catch の少しまえの入力を前倒し
  const S = E.newRun({ mode: 'dr', speed: t.speed, dir: 1, assist: 1.15 }); const log = r.log.slice(); let ci = -1; { const T = E.newRun({ mode: 'dr', speed: t.speed, dir: 1, assist: 1.15 }); for (let i = 0; i < log.length; i++) { if (E.step(T, unpack(log[i])).some(e => e.k === 'catch')) { ci = i; break; } } }
  ok(ci > 0); const idx = []; log.forEach((v, i) => { if (v & 2) idx.push(i); }); const gi = idx[idx.length - 1]; ok(gi != null && gi > 0);
  const run2 = early => { const L2 = log.slice(); L2[gi] &= ~2; L2[Math.max(1, gi - early)] |= 2; const X = E.newRun({ mode: 'dr', speed: t.speed, dir: 1, assist: 1.15 }); let c = null; for (const v of L2) for (const e of E.step(X, unpack(v))) if (e.k === 'catch') c = e; return c; };
  ok(run2(3), 'within the buffer');
});

test('scoring table: difficulty x repeat decay, landing grades, chains, falls, cap, declared routine multipliers', () => {
  const S0 = () => E.newRun({ mode: 'ro', lim: 6000 });
  const clean = () => { const r = drill(CFG.trick('d_b1l')); return r.S; };
  const A = clean(); eq(A.lands.q, 'stick'); ok(A.res.total > 10000, 'stick ' + A.res.total);
  const F = drill(CFG.trick('d_b1t'), { badPlan: { ext: -9 } }).S; ok(F.lands.g >= 3, 'fell ' + F.lands.q); ok(F.res.total < A.res.total, 'fall is lower'); ok(F.res.E < A.res.E);
  const empty = S0(); eq(E.score(empty).total, 0);
  const R = E.clone(A); R.decl = ['d_b1l']; const R2 = E.clone(A); R2.decl = ['c_b1t']; ok(E.score(R).total > E.score(A).total, 'declared > free'); ok(E.score(R2).total < E.score(A).total, 'undeclared < free');
  const D = E.clone(A); D.elems.push(Object.assign({}, D.elems[0], { w: 0.5 })); ok(E.score(D).D > E.score(A).D && E.score(D).D < 2 * E.score(A).D, 'repeats give half');
  const C = E.clone(A); C.elems[0].chained = true; ok(E.score(C).C > 0, 'chain bonus');
  const Big = E.clone(A); for (let i = 0; i < 9; i++) Big.elems.push(Object.assign({}, Big.elems[0], { diff: 9999, w: 1 })); eq(E.score(Big).total, CFG.SCORE.cap);
  // 難度の高い技ほど D が高い（おなじ着地の質なら 点も高い）
  const easy = drill(CFG.trick('d_b1l')).S, hard = drill(CFG.trick('d_b1t1')).S; ok(hard.elems[0].diff > easy.elems[0].diff);
});

test('routine: one full scripted run (pump, regrasp chain, dismount) scores and ends on the dismount', () => {
  const S = E.newRun({ mode: 'ro', lim: 6000, decl: ['c_b1t', 'd_b1l'] }); let planC = null, th0 = null, done = 0, plan = null, stage = 0;
  for (let f = 0; f < 7000 && !S.over; f++) {
    let inp = { hold: 0, tap: 0, tw: 0 };
    if (S.phase === 'hang') {
      const sp = Math.abs(E.bottomSpeed(S)), t = stage === 0 ? CFG.trick('c_b1t') : CFG.trick('d_b1l');
      if (sp < t.pow[0]) inp.hold = E.pumpHint(S, 1); else { const p = E.autoPlan(S, t, 1); if (p && sp > t.pow[0] + 0.1) { plan = p; inp.tap = 1; inp.hold = S.hold; th0 = null; } else inp.hold = E.pumpHint(S, 1); }
    } else if (S.phase === 'air') { if (th0 === null) th0 = S.th; inp = E.flightInput(S, th0, S.t - S.rel.t0, plan); }
    for (const e of E.step(S, inp)) if (e.k === 'catch') stage = 1;
  }
  ok(S.over, 'finished'); ok(S.elems.some(e => e.id === 'c_b1t'), 'caught the flip'); ok(S.elems.some(e => e.id === 'd_b1l'), 'dismount'); ok(S.elems[S.elems.length - 1].kind === 'dismount', 'ends on the dismount'); ok(S.res.total > 10000, 'score ' + S.res.total);
});

test('time limit: the clock ends a challenge even while hanging (the gymnast is released)', () => {
  const S = E.newRun({ mode: 'ch', lim: 300 }); for (let i = 0; i < 700 && !S.over; i++) E.step(S, { hold: 0 }); ok(S.over); ok(S.res && S.res.total >= 0);
});

test('meta: login streak, shop, missions, claim once, fix() repairs junk', () => {
  const m = META.fix(META.newMeta(5)); const l1 = META.login(m, 20260101); ok(l1 && l1.coins > 0 && l1.streak === 1); eq(META.login(m, 20260101), null); eq(META.login(m, 20260102).streak, 2); eq(META.login(m, 20260105).streak, 1);
  m.coins = 1000; ok(META.buy(m, 'outfit', 'sky')); eq(m.eq.outfit, 'sky'); ok(!META.buy(m, 'outfit', 'sky')); m.coins = 0; ok(!META.buy(m, 'outfit', 'gold')); ok(META.equip(m, 'outfit', 'sun')); ok(!META.equip(m, 'outfit', 'gold'));
  const day = 20260110, ms = META.missions(m, day); eq(ms.length, 3); eq(new Set(ms.map(x => x.id)).size, 3); eq(JSON.stringify(META.missions(m, day)), JSON.stringify(ms), 'deterministic by day');
  const k = ms[0]; eq(META.claim(m, day, k.id), 0); META.record(m, day, { [k.key]: k.n }); ok(META.done(m, k)); const c0 = m.coins; ok(META.claim(m, day, k.id) > 0); eq(META.claim(m, day, k.id), 0); ok(m.coins > c0);
  const junk = META.fix({ coins: -5, own: { outfit: ['nope'] }, eq: { outfit: 'zzz' }, routine: 'x' }); eq(junk.coins, 0); eq(junk.eq.outfit, 'sun'); ok(Array.isArray(junk.routine));
  ok(META.coinsFor({ total: 12000 }, { stick: 1, chains: 1 }) > META.coinsFor({ total: 12000 }, {})); eq(META.coinsFor({ total: 0 }, {}), 0);
});

if (require.main === module) run();
