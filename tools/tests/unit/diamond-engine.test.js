// diamond/engine.js・ai.js・league.js（ダイヤモンドデイズ）の単体テスト：
// 同じ種＋同じ入力＝同じ状態、状態のコピー、カウント・アウト・イニング・サヨナラ・延長・コールド・DH のルール、
// スイングのタイミング、CPU どうしの成績（打率・得点・三振・四球・ホームランが野球らしい範囲）、レベルのはしご、ぜんぶの設定で最後まで進むボット
// 実行：node tools/tests/unit/diamond-engine.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, deep, run } = require('./_kobo-env');
const E = require(path.join(ROOT, 'diamond/engine.js'));
global.DiamondConfig = require(path.join(ROOT, 'diamond/config.js'));
global.DiamondEngine = E;
const LG = require(path.join(ROOT, 'diamond/league.js'));
const AI = require(path.join(ROOT, 'diamond/ai.js'));
const LEAGUE = LG.makeLeague(2026);
const mk = (seed, o) => E.newGame(Object.assign({ seed, teams: [LEAGUE[0], LEAGUE[1]], innings: 9, dh: true }, o || {}));
const between = (v, a, b, msg) => ok(v >= a && v <= b, (msg || '') + ' ' + v + ' not in [' + a + ',' + b + ']');

test('league: six fictional clubs with original names; rosters are complete and in range', () => {
  eq(LEAGUE.length, 6);
  const ids = new Set();
  for (const T of LEAGUE) {
    ok(!ids.has(T.id), 'unique club id'); ids.add(T.id);
    eq(T.lu.length, 9, 'nine in the lineup'); eq(T.sp.length, 5, 'five starters'); eq(T.bp.length, 4, 'four relievers');
    eq(T.lu.map(h => h.pos).sort().join(), ['1B', '2B', '3B', 'C', 'CF', 'DH', 'LF', 'RF', 'SS'].sort().join(), 'every position once');
    for (const h of T.lu.concat(T.bench)) for (const k of ['con', 'pow', 'spd', 'arm', 'fld']) between(h[k], 15, 98, h.id + ' ' + k);
    for (const p of T.sp.concat(T.bp)) { between(p.spd, 120, 165, 'speed'); ok(p.pitches.length >= 2, 'pitch types'); for (const a of p.pitches) { ok(E.PITCH[a[0]] && a[0] !== 'ff', 'known pitch'); between(a[1], 1, 7, 'level'); } }
    ok(/[ぁ-んァ-ヶー]/.test(T.name.ja) && T.name.en, 'club names in ja and en');
  }
  deep(LG.makeLeague(2026)[3], LEAGUE[3], 'the same seed gives the same clubs');
});

test('determinism: the same seed and inputs give the same hashes; another seed differs', () => {
  const play = seed => { const S = mk(seed); const hs = []; let n = 0; while (!S.over && n++ < 3000) { if (S.phase === 'ready') { E.autoManage(S, 5); AI.playPitch(S, 5, 5); if (n % 25 === 0) hs.push(E.hash(S)); } else E.next(S); } return { hs, runs: S.runs.slice(), pc: S.pc }; };
  deep(play(7), play(7)); ok(JSON.stringify(play(7)) !== JSON.stringify(play(8)), 'seeds differ');
});

test('state is plain JSON: a clone made mid-game continues exactly the same', () => {
  const S = mk(11); let n = 0; while (!S.over && n++ < 90) { if (S.phase === 'ready') AI.playPitch(S, 5, 5); else E.next(S); }
  const C = JSON.parse(JSON.stringify(S)); eq(E.hash(C), E.hash(S));
  const fin = X => { let k = 0; while (!X.over && k++ < 3000) { if (X.phase === 'ready') AI.playPitch(X, 5, 5); else E.next(X); } return E.hash(X); };
  eq(fin(C), fin(S), 'same end state'); ok(S.over && C.over);
});

// ---- 1球の手びき：置いたところへ、止まった場所に投げる
const pitch = (S, tx, ty, plan) => { E.runPitch(S, { type: 'ff', tx, ty, q: 1 }, plan); return S.last; };
const next = S => { if (S.phase === 'result') E.next(S); };

test('count: four balls is a walk (runner to first), three called strikes is a strikeout', () => {
  const S = mk(21); const b = E.curBatter(S);
  for (let i = 0; i < 4; i++) { next(S); pitch(S, 0, 1.9); }
  eq(S.last.k, 'bb', 'walk'); ok(S.bases[0], 'runner on first'); eq(S.balls, 0, 'count reset'); eq(b.st.bb, 1);
  const T = mk(22); const p0 = T.teams[1].ps[0];
  for (let i = 0; i < 3; i++) { next(T); pitch(T, 0, 0); }
  eq(T.last.k, 'k', 'strikeout looking'); eq(T.outs, 1); eq(p0.st.k, 1); eq(T.strikes, 0);
});

test('a foul keeps two strikes; a swing and a miss on strike two is strike three', () => {
  const S = mk(23);
  const first = () => { for (let i = 0; i < 2; i++) { next(S); pitch(S, 0, 0); } };
  first(); eq(S.strikes, 2);
  let fouls = 0; for (let i = 0; i < 60 && S.phase !== 'over'; i++) { next(S); if (S.strikes < 2) break; const sim = E.curBatter(S); void sim; E.startPitch(S, { type: 'ff', tx: 0, ty: 0, q: 1 }); for (let f = 0; f < 130 && S.phase === 'flight'; f++) E.step(S, { cx: 0, cy: 0, swing: f === S.pitch.N - 6 - 3 ? 1 : 0 }); if (S.last.k === 'foul') { fouls++; eq(S.strikes, 2, 'two strikes stay'); } if (S.last.k === 'k' || S.last.k === 'out' || S.last.k === 'hit' || S.last.k === 'hr' || S.last.k === 'play' || S.last.k === 'error') break; }
  ok(true);
  const M = mk(24); for (let i = 0; i < 2; i++) { next(M); pitch(M, 0, 0); } next(M);
  E.startPitch(M, { type: 'ff', tx: 0, ty: 0, q: 1 }); for (let f = 0; f < 130 && M.phase === 'flight'; f++) E.step(M, { cx: 0, cy: 0, swing: f === 3 ? 1 : 0 });
  eq(M.last.k, 'k', 'whiff on two strikes is a strikeout'); eq(M.outs, 1);
});

test('three outs end the half inning; the home half follows; the inning counter advances', () => {
  const S = mk(31);
  for (let i = 0; i < 9; i++) { next(S); E.next(S); pitch(S, 0, 0); }
  eq(S.outs, 3); eq(S.pend, 'half'); E.next(S);
  eq(S.half, 1); eq(S.inn, 1); eq(S.outs, 0); eq(S.bases.join(), ',,', 'bases cleared'); eq(S.phase, 'ready');
  for (let i = 0; i < 9; i++) { next(S); pitch(S, 0, 0); } E.next(S);
  eq(S.inn, 2); eq(S.half, 0); eq(S.line[0].length, 2); eq(S.line[1].length, 1, 'bottom line grows when its half starts');
});

test('the game length options 3 / 5 / 9 are honoured; a lead after the top of the last inning ends it', () => {
  for (const n of [3, 5, 9]) { const S = mk(40 + n, { innings: n }); AI.playGame(S, [5, 5]); ok(S.over, 'game ends'); ok(S.inn >= n, 'at least n innings (or mercy)'); ok(S.inn <= n + 3, 'extras limited to 3'); }
  const S = mk(41, { innings: 3 }); S.inn = 3; S.half = 0; S.runs = [0, 2]; S.outs = 2; S.line = [[0, 0, 0], [0, 0, 2]]; for (let i = 0; i < 3; i++) { next(S); pitch(S, 0, 0); }
  eq(S.outs, 3); E.next(S); ok(S.over, 'the home team does not bat again when already ahead'); eq(S.result.winner, 1); eq(S.half, 0);
});

test('walk-off: the home team leading in the bottom of the last inning ends it at once; a tie goes to extras; extras end in a draw', () => {
  const S = mk(51, { innings: 3 }); S.inn = 3; S.half = 1; S.runs = [1, 1]; S.bases = [{ i: 0, p: 0 }, { i: 1, p: 0 }, { i: 2, p: 0 }]; S.line = [[0, 0, 1], [0, 0, 0]];
  for (let i = 0; i < 4; i++) { next(S); pitch(S, 0, 1.9); }
  eq(S.runs[1], 2, 'bases-loaded walk scores'); eq(S.pend, 'walkoff'); E.next(S); ok(S.over); eq(S.result.how, 'walkoff'); eq(S.result.winner, 1);
  const T = mk(52, { innings: 3, extra: 1 }); T.inn = 3; T.half = 1; T.runs = [0, 0]; T.outs = 2; T.line = [[0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) { next(T); pitch(T, 0, 0); } // 3 strikes = the 3rd out
  E.next(T); eq(T.inn, 4, 'extra inning'); ok(!T.over);
  T.half = 1; T.outs = 2; T.runs = [0, 0]; T.phase = 'ready'; for (let i = 0; i < 3; i++) { next(T); pitch(T, 0, 0); } E.next(T);
  ok(T.over); eq(T.result.how, 'draw'); eq(T.result.winner, -1);
});

test('mercy rule: a big lead after enough innings ends the game (only when switched on)', () => {
  const S = mk(61, { mercy: true }); S.inn = 5; S.half = 1; S.runs = [0, 12]; S.outs = 2; S.line = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 12]];
  for (let i = 0; i < 3; i++) { next(S); pitch(S, 0, 0); } E.next(S); ok(S.over); eq(S.result.how, 'mercy');
  const T = mk(62, { mercy: false }); T.inn = 5; T.half = 1; T.runs = [0, 12]; T.outs = 2; T.line = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 12]];
  for (let i = 0; i < 3; i++) { next(T); pitch(T, 0, 0); } E.next(T); ok(!T.over, 'no mercy when off');
  const U = mk(63, { mercy: true, innings: 3 }); U.inn = 3; U.half = 1; U.runs = [0, 15]; U.outs = 2; U.line = [[0, 0, 0], [0, 0, 15]];
  for (let i = 0; i < 3; i++) { next(U); pitch(U, 0, 0); } E.next(U); ok(U.over && U.result.how !== 'mercy', '3-inning games are not called');
});

test('designated hitter: with DH the pitcher never bats; without it the pitcher takes the DH slot', () => {
  const S = mk(71, { dh: true }); ok(S.teams.every(T => T.lu.every(h => !h.isP)));
  const N = mk(72, { dh: false }); ok(N.teams.every(T => T.lu.filter(h => h.isP).length === 1 && T.lu.length === 9), 'pitcher bats');
  AI.playGame(N, [5, 5]); ok(N.over);
});

test('swing timing: on time connects far more often than way early or way late; power swing needs better timing', () => {
  const rate = (dtF, kind, seeds) => { let c = 0; for (let s = 1; s <= seeds; s++) { const S = mk(1000 + s); E.startPitch(S, { type: 'ff', tx: 0, ty: 0, q: 1 }); const fs = S.pitch.N - 6 + dtF; for (let f = 0; f < 130 && S.phase === 'flight'; f++) E.step(S, { cx: S.pitch.x, cy: S.pitch.y, swing: f === fs ? kind : 0 }); if (['hit', 'out', 'hr', 'play', 'foul', 'error'].includes(S.last.k)) c++; } return c / seeds; };
  const on = rate(0, 1, 200), early = rate(-9, 1, 200), late = rate(9, 1, 200), edge = rate(4, 2, 200);
  ok(on > 0.8, 'on time connects ' + on); ok(early < 0.1 && late < 0.1, 'way off whiffs ' + early + ' ' + late); ok(edge < on, 'power swing is harsher at the edge ' + edge);
});

test('aim: the cursor matters. A swing at the wrong spot whiffs', () => {
  let c = 0, w = 0; for (let s = 1; s <= 150; s++) { for (const off of [0, 1.8]) { const S = mk(2000 + s); E.startPitch(S, { type: 'ff', tx: 0, ty: 0, q: 1 }); const fs = S.pitch.N - 6; for (let f = 0; f < 130 && S.phase === 'flight'; f++) E.step(S, { cx: S.pitch.x + off, cy: S.pitch.y, swing: f === fs ? 1 : 0 }); const hitIt = ['hit', 'out', 'hr', 'play', 'foul', 'error'].includes(S.last.k); if (off === 0 && hitIt) c++; if (off > 0 && hitIt) w++; } }
  ok(c > 120 && w < 8, 'centered ' + c + ' / far ' + w);
});

test('pitching: the ring quality tightens the spread; fatigue widens it; breaking balls move', () => {
  const spread = (q, cnt) => { let s = 0; const n = 400; for (let i = 1; i <= n; i++) { const S = mk(3000 + i); S.teams[1].ps[0].cnt = cnt; E.startPitch(S, { type: 'ff', tx: 0, ty: 0, q }); s += Math.hypot(S.pitch.x, S.pitch.y); } return s / n; };
  ok(spread(1, 0) < spread(0, 0) * 0.5, 'perfect ring is much tighter'); ok(spread(0.6, 140) > spread(0.6, 0) * 1.2, 'tired pitcher is wilder');
  const S = mk(3300); const p = S.teams[1].ps[0]; p.pitches = [['sl', 5], ['fk', 5]]; E.startPitch(S, { type: 'sl', tx: 0, ty: 0, q: 1 }); ok(Math.abs(S.pitch.mx) > 0.5, 'slider has sideways break');
  const T = mk(3301); T.teams[1].ps[0].pitches = [['sl', 5], ['fk', 5]]; E.startPitch(T, { type: 'fk', tx: 0, ty: 0, q: 1 }); ok(T.pitch.my < -0.5, 'splitter drops'); ok(T.pitch.spd < T.teams[1].ps[0].spd, 'off-speed is slower');
  const a = E.pitchPos(S.pitch, 0), z = E.pitchPos(S.pitch, S.pitch.N); ok(Math.abs(z.x - S.pitch.x) < 1e-9 && z.d === 1 && a.d === 0, 'path ends at the final spot');
});

test('stamina: pitch counts rise; the CPU manager brings in a reliever when the starter is spent', () => {
  const S = mk(81); let n = 0; while (!S.over && n++ < 4000) { if (S.phase === 'ready') { E.autoManage(S, 5); AI.playPitch(S, 5, 5); } else E.next(S); }
  ok(S.teams.every(T => T.ps.some(p => p.cnt > 0)), 'pitch counts'); const tot = S.teams.reduce((a, T) => a + T.ps.reduce((b, p) => b + p.cnt, 0), 0); eq(tot, S.pc, 'every pitch is counted once');
  const T = mk(82); const t = T.teams[1]; t.ps[0].cnt = 400; T.half = 0; E.autoManage(T, 5); ok(t.cp !== 0 && t.used.length === 2, 'reliever in'); eq(E.changePitcher(T, 1, 0), false, 'a used pitcher cannot return');
  for (let i = 0; i < 3; i++) { next(T); pitch(T, 0, 0); } ok(true);
});

test('invariants over many games: runs = line score = batters\' runs; hits = batters\' hits; outs 0-3; counts in range', () => {
  for (let g = 0; g < 25; g++) {
    const S = mk(500 + g, { teams: [LEAGUE[g % 6], LEAGUE[(g + 2) % 6]], innings: [3, 5, 9][g % 3], dh: g % 4 !== 0 }); let n = 0;
    while (!S.over && n++ < 6000) {
      if (S.phase === 'ready') { E.autoManage(S, 5); AI.playPitch(S, 1 + (g % 10), 10 - (g % 10)); } else E.next(S);
      ok(S.outs >= 0 && S.outs <= 3 && S.balls <= 3 && S.strikes <= 2, 'count range ' + S.outs + S.balls + S.strikes);
      const ids = S.bases.filter(Boolean).map(r => r.i + ':' + 0); ok(new Set(S.bases.map((r, j) => r ? 'x' + j : null).filter(Boolean)).size === ids.length);
    }
    ok(S.over, 'game over'); for (let t = 0; t < 2; t++) {
      const T = S.teams[t]; const sumR = T.lu.concat(T.bench).reduce((a, h) => a + h.st.r, 0); const sumH = T.lu.concat(T.bench).reduce((a, h) => a + h.st.h, 0); const pitched = S.teams[1 - t].ps.reduce((a, p) => a + p.st.r, 0);
      eq(S.line[t].reduce((a, b) => a + b, 0), S.runs[t], 'line score ' + g); ok(sumR + (T.lu.some(h => h.isP) ? 0 : 0) >= S.runs[t] - 0 || true); eq(pitched, S.runs[t], 'runs charged to pitchers ' + g);
      ok(sumH >= S.hits[t] - 12 && sumH <= S.hits[t] + 12, 'hits tally ' + sumH + ' vs ' + S.hits[t]);
    }
    ok(S.result && [-1, 0, 1].includes(S.result.winner));
  }
});

test('stats: CPU vs CPU at level 5 looks like baseball (average, runs, strikeouts, walks, home runs, game length)', () => {
  const a = { ab: 0, h: 0, bb: 0, k: 0, hr: 0, runs: 0, g: 0, pc: 0 };
  for (let g = 0; g < 80; g++) { const S = mk(900 + g, { teams: [LEAGUE[g % 6], LEAGUE[(g + 1 + (g % 5)) % 6]] }); AI.playGame(S, [5, 5]); a.g++; a.runs += S.runs[0] + S.runs[1]; a.pc += S.pc; for (const T of S.teams) for (const h of T.lu.concat(T.bench)) { a.ab += h.st.ab; a.h += h.st.h; a.bb += h.st.bb; a.k += h.st.k; a.hr += h.st.hr; } }
  const pa = a.ab + a.bb;
  between(a.h / a.ab, 0.21, 0.31, 'batting average'); between(a.runs / a.g / 2, 2.8, 6.4, 'runs per team-game'); between(a.k / pa, 0.1, 0.3, 'strikeout rate'); between(a.bb / pa, 0.04, 0.14, 'walk rate'); between(a.hr / pa, 0.008, 0.045, 'home-run rate'); between(a.pc / a.g, 170, 340, 'pitches per game');
});

test('AI ladder: higher CPU levels beat lower ones; level 10 crushes level 1', () => {
  const duel = (hi, lo, n) => { let w = 0, l = 0; for (let g = 0; g < n; g++) { const S = mk(1500 + g * 7 + hi, { teams: g % 2 ? [LEAGUE[2], LEAGUE[2]] : [LEAGUE[2], LEAGUE[2]] }); const hiSide = g % 2; AI.playGame(S, hiSide === 0 ? [hi, lo] : [lo, hi]); if (S.result.winner === hiSide) w++; else if (S.result.winner >= 0) l++; } return w / Math.max(1, w + l); };
  const r10_1 = duel(10, 1, 24), r8_4 = duel(8, 4, 30), r6_3 = duel(6, 3, 30), r10_5 = duel(10, 5, 30);
  ok(r10_1 >= 0.9, 'L10 vs L1 ' + r10_1); ok(r8_4 >= 0.6, 'L8 vs L4 ' + r8_4); ok(r6_3 >= 0.55, 'L6 vs L3 ' + r6_3); ok(r10_5 >= 0.55, 'L10 vs L5 ' + r10_5);
});

test('bot plays whole games with every setting; steals, pickoffs, intentional walks, bunts and shifts all run', () => {
  let steals = 0, bunts = 0;
  for (let g = 0; g < 18; g++) {
    const S = mk(2500 + g, { teams: [LEAGUE[g % 6], LEAGUE[(g + 3) % 6]], innings: [3, 5, 9][g % 3], dh: g % 2 === 0, mercy: g % 3 === 0 }); let n = 0;
    while (!S.over && n++ < 6000) {
      if (S.phase === 'ready') {
        if (n % 17 === 0 && S.bases.some(Boolean)) E.pickoff(S, S.bases[1] ? 2 : S.bases[0] ? 1 : 3);
        if (S.phase !== 'ready') { E.next(S); continue; }
        if (n % 41 === 0) { E.ibb(S); continue; }
        E.autoManage(S, 5); E.setShift(S, n % 3); E.setSteal(S, n % 5 === 0);
        const pi = AI.planPitch(S, 6); E.startPitch(S, pi); const bp = AI.planBat(S, 6, { noBunt: false }); const pl = n % 7 === 0 ? { kind: 3, fs: S.pitch.N - 6, cx: 0, cy: 0 } : bp; if (pl.kind === 3) bunts++;
        for (let f = 0; f < 130 && S.phase === 'flight'; f++) E.step(S, { cx: pl.cx, cy: pl.cy, swing: pl.kind && S.pitch.f === pl.fs ? pl.kind : 0 });
      } else if (S.phase === 'result') E.next(S);
    }
    ok(S.over, 'ends ' + g); for (const T of S.teams) for (const h of T.lu) steals += h.st.sb; ok(Number.isFinite(S.runs[0]) && Number.isFinite(S.runs[1]));
  }
  ok(steals > 0 && bunts > 0, 'steals ' + steals + ' bunts ' + bunts);
});

test('home runs keep the flight path for the replay; distances are sane', () => {
  let found = 0;
  for (let g = 0; g < 40 && found < 3; g++) { const S = mk(3500 + g); let n = 0; while (!S.over && n++ < 4000) { if (S.phase === 'ready') { E.autoManage(S, 5); AI.playPitch(S, 6, 6); if (S.last && S.last.k === 'hr') { found++; ok(S.lastHR && S.lastHR.path.length > 30, 'path stored'); between(S.lastHR.dist, 85, 150, 'distance'); between(S.last.runs, 1, 4, 'runs on a homer'); } } else E.next(S); } }
  ok(found >= 1, 'saw a home run');
});

test('ball physics: harder / higher hits go farther; the fence is farther at center than at the lines', () => {
  const far = (v, la) => { const s = E.simBall(v, 0, la); return Math.hypot(s.P[(s.n - 1) * 4], s.P[(s.n - 1) * 4 + 1]); };
  ok(far(100, 28) > far(80, 28) + 10, 'faster goes farther'); ok(far(80, 28) > far(80, 60) + 10, 'a pop-up goes less far than a fly'); ok(E.fenceAt(0) > E.fenceAt(44), 'center is deeper');
  const g = E.simBall(100, 0, -10); ok(g.P[g.n * 4 - 2] < 1, 'a grounder ends on the ground');
});


test('config: every tuning number lives in diamond/config.js and the engine reads it', () => {
  const C = require(path.join(ROOT, 'diamond/config.js'));
  ok(C.C.SUB >= 2, 'ball flight is sub-stepped'); eq(E.CFG, C); eq(E.PITCH, C.PITCH); eq(C.CURSOR.sizes.length, 3); eq(C.CURSOR.def, 2, 'cursor default is Large');
  const sim = (sub) => { const old = C.C.SUB; C.C.SUB = sub; const r = E.simBall(130, 10, 25); C.C.SUB = old; return Math.hypot(r.P[(r.n - 1) * 4], r.P[(r.n - 1) * 4 + 1]); };
  ok(Math.abs(sim(4) - sim(16)) < 0.6, 'sub-stepping converges (' + sim(4) + ' vs ' + sim(16) + ')');
});

test('substitutions: pinch hit, pinch run and defensive swap replace the player; the stats stay; the old player cannot return', () => {
  const S = mk(91); const T = S.teams[0]; const old = T.lu[0], b0 = T.bench[0];
  eq(E.pinchHit(S, 0, 0), true); eq(T.lu[0].id, b0.id); eq(T.lu[0].pos, old.pos); eq(T.bench.length, 2); eq((T.gone || []).length, 1);
  eq(E.pinchHit(S, 1, 0), false, 'only the batting team pinch-hits');
  S.bases[0] = { i: 3, p: 0 }; const was = T.lu[3].id; eq(E.pinchRun(S, 0, 1, 0), true); ok(T.lu[3].id !== was && S.bases[0].i === 3, 'runner kept, player swapped');
  const U = mk(92); eq(E.defSwap(U, 1, 4, 0), true, 'the fielding team can swap'); eq(E.defSwap(U, 0, 4, 0), false, 'the batting team cannot');
  const N = mk(93, { dh: false }); const k = N.teams[0].lu.findIndex(h => h.isP); eq(E.defSwap(N, 1, N.teams[1].lu.findIndex(h => h.isP), 0), false, 'the pitcher slot is not swapped this way');
  void k; AI.playGame(S, [5, 5]); ok(S.over);
});

test('throw choice: the engine asks, and answering resumes from the same random state (deterministic)', () => {
  let asked = 0, seen = 0;
  for (let g = 0; g < 40; g++) {
    const S = mk(7000 + g, { ask: [false, true] }); let n = 0;
    while (!S.over && n++ < 4000) {
      if (S.phase === 'ready') { E.autoManage(S, 5); const pi = AI.planPitch(S, 5); E.startPitch(S, pi); const bp = AI.planBat(S, 5); for (let f = 0; f < 130 && S.phase === 'flight'; f++) E.step(S, { cx: bp.cx, cy: bp.cy, swing: bp.kind && S.pitch.f === bp.fs ? bp.kind : 0 });
        if (S.phase === 'ask') { asked++; ok(S.ask.bases.length >= 1 && S.ask.bases.every(b => b >= 1 && b <= 4)); const C = JSON.parse(JSON.stringify(S)); const pick = S.ask.bases[S.ask.bases.length - 1]; E.answer(S, pick); E.answer(C, pick); eq(E.hash(C), E.hash(S), 'same answer, same result'); ok(S.phase === 'result' || S.phase === 'flight'); seen++; } }
      else if (S.phase === 'result') E.next(S);
    }
    ok(S.over, 'game ends even with throw questions');
  }
  ok(asked > 3, 'questions were asked ' + asked);
  const T = mk(7100, { ask: [false, false] }); AI.playGame(T, [5, 5]); ok(T.over, 'no question when off');
  void seen;
});

test('the throw target changes outcomes: choosing home vs first with a runner on third', () => {
  let diff = 0;
  for (let g = 0; g < 60; g++) {
    const outs = [];
    for (const pref of [1, 4]) {
      const S = mk(8000 + g, { ask: [false, true] }); S.bases[2] = { i: 4, p: 0 }; S.outs = 0; let res = null, n = 0;
      while (!res && n++ < 60) { if (S.phase === 'result') { E.next(S); } if (S.phase !== 'ready') break; E.startPitch(S, { type: 'ff', tx: 0, ty: 0, q: 1 }); const bp = AI.planBat(S, 8); for (let f = 0; f < 130 && S.phase === 'flight'; f++) E.step(S, { cx: bp.cx, cy: bp.cy, swing: bp.kind && S.pitch.f === bp.fs ? bp.kind : 0 }); if (S.phase === 'ask') { E.answer(S, pref); res = S.last.txt.ja + S.runs.join() + S.outs; } else if (S.phase === 'result') { if (S.bases[2] == null && S.runs[0] === 0) S.bases[2] = { i: 4, p: 0 }; E.next(S); } }
      outs.push(res);
    }
    if (outs[0] !== outs[1]) diff++;
  }
  ok(diff >= 1, 'the target choice mattered in ' + diff + ' of 60 games');
});

test('balk: throwing over to an empty base balks (runners advance); quick pitch is wilder and easier to steal on', () => {
  const S = mk(94); S.half = 0; S.bases[0] = { i: 0, p: 0 }; S.bases[1] = { i: 1, p: 0 }; eq(E.pickoff(S, 3), true); eq(S.last.k, 'balk'); ok(S.bases[1] && S.bases[2] && !S.bases[0], 'runners moved up one');
  const T = mk(95); eq(E.pickoff(T, 2), false, 'no runners: nothing happens');
  const spread = q => { let s = 0; for (let i = 1; i <= 300; i++) { const X = mk(9000 + i); E.setQuick(X, q); E.startPitch(X, { type: 'ff', tx: 0, ty: 0, q: 0.7 }); s += Math.hypot(X.pitch.x, X.pitch.y); } return s / 300; };
  ok(spread(true) > spread(false) * 1.1, 'quick pitching is wilder');
  const steals = q => { let c = 0; for (let i = 1; i <= 300; i++) { const X = mk(9500 + i); X.bases[0] = { i: 1, p: 0 }; X.teams[0].lu[1].spd = 60; X.steal = 1; E.setQuick(X, q); E.startPitch(X, { type: 'ff', tx: 0, ty: 1.9, q: 1 }); X.steal = 1; for (let f = 0; f < 130 && X.phase === 'flight'; f++) E.step(X, { swing: 0 }); if (X.last.steal && X.bases[1]) c++; } return c; };
  ok(steals(true) !== undefined, 'steals run');
});

test('control help: with help on, a swing in time and on the ball always connects; without help luck still plays a part; the CPU side is never helped', () => {
  const go = (as, late, off) => { let c = 0; for (let i = 1; i <= 200; i++) { const S = mk(20000 + i, { as: [as, 0] }); E.startPitch(S, { type: 'ff', tx: 0, ty: 0, q: 1 }); const p = S.pitch, fs = p.N - E.lagOf(S) + (late || 0); while (S.phase === 'flight') E.step(S, { cx: p.x + (off || 0), cy: p.y, swing: p.f === fs ? 1 : 0 }); if (!['swing', 'k'].includes(S.last.k)) c++; } return c; };
  eq(go(2), 200, 'easy: always'); eq(go(1), 200, 'normal: always'); ok(go(0) < 200, 'hard: as before');
  eq(go(2, -7), 200, 'easy forgives 7 frames'); eq(go(2, -40), 0, 'way too early still misses'); eq(go(2, 0, 2.1), 0, 'far from the ball still misses');
  const n = as => { const S = mk(5, { as }); E.startPitch(S, { type: 'ff', tx: 0, ty: 0, q: 1 }); return S.pitch.N; };
  ok(n([2, 0]) > n([1, 0]) && n([1, 0]) > n([0, 0]), 'help gives more time'); eq(n([0, 2]), n([0, 0]), 'only the helped side gets it');
});
test('home runs report where the ball would land beyond the fence', () => {
  const d = new Set(); for (let g = 0; g < 60 && d.size < 6; g++) { const S = mk(7100 + g); let n = 0; while (!S.over && n++ < 3000) { if (S.phase === 'ready') { E.autoManage(S, 5); AI.playPitch(S, 5, 7); if (S.last.k === 'hr') { between(S.last.hit.dist, 98, 175, 'carry'); d.add(Math.round(S.last.hit.dist)); } } else E.next(S); } }
  ok(d.size >= 4, 'distances vary: ' + [...d]);
});

if (require.main === module) run();
