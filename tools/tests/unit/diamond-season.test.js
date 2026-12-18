// diamond/season.js（ダイヤモンドデイズのシーズン）の単体テスト：総あたりの組みあわせ、順位、決勝、成績リーダー、じぶんのオーダー、同じ種＝同じシーズン
// 実行：node tools/tests/unit/diamond-season.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, deep, run } = require('./_kobo-env');
global.DiamondConfig = require(path.join(ROOT, 'diamond/config.js'));
const E = require(path.join(ROOT, 'diamond/engine.js')); global.DiamondEngine = E;
const LG = require(path.join(ROOT, 'diamond/league.js'));
global.DiamondAI = require(path.join(ROOT, 'diamond/ai.js'));
const SE = require(path.join(ROOT, 'diamond/season.js'));
const LEAGUE = LG.makeLeague(2026);

test('schedule: a round robin; every team plays once per round; each pair meets per times', () => {
  const S = SE.newSeason({ seed: 1, team: 0, per: 4 }); eq(S.sched.length, 20);
  const pairs = {}; for (const rd of S.sched) { const seen = new Set(); for (const [a, b] of rd) { ok(a !== b); ok(!seen.has(a) && !seen.has(b), 'once per round'); seen.add(a); seen.add(b); const k = Math.min(a, b) + '-' + Math.max(a, b); pairs[k] = (pairs[k] || 0) + 1; } eq(seen.size, 6); }
  eq(Object.keys(pairs).length, 15); ok(Object.values(pairs).every(n => n === 4), 'each pair 4 times');
  const home = [0, 0, 0, 0, 0, 0]; for (const rd of S.sched) for (const g of rd) home[g[1]]++; ok(home.every(h => h === 10), 'home and away are even ' + home);
});

test('a whole season: records add up; the final decides the champion; the same seed gives the same season', () => {
  const run1 = () => { const S = SE.newSeason({ seed: 5, team: 2, per: 2, inn: 3 }); SE.simAll(S, LEAGUE); return S; };
  const S = run1(); eq(S.phase, 'done'); ok(S.champ >= 0 && S.champ < 6);
  const tot = S.rec.reduce((a, r) => a + r.w + r.l + r.d, 0); eq(tot, 10 * 3 * 2, 'every game counted for both sides');
  eq(S.rec.reduce((a, r) => a + r.w, 0), S.rec.reduce((a, r) => a + r.l, 0), 'wins = losses (draws aside)'); eq(S.rec.reduce((a, r) => a + r.rs, 0), S.rec.reduce((a, r) => a + r.ra, 0), 'runs for = runs against');
  const st = SE.standings(S); eq(st.length, 6); for (let i = 1; i < 6; i++) ok(st[i - 1].pct >= st[i].pct - 1e-9, 'sorted');
  ok(S.po && S.po.teams.includes(S.champ), 'the champion played the final'); deep(run1().rec, S.rec, 'deterministic');
});

test('leaders: home runs, average, strikeouts and ERA come from the recorded stats', () => {
  const S = SE.newSeason({ seed: 8, team: 0, per: 2, inn: 5 }); SE.simAll(S, LEAGUE);
  for (const c of ['hr', 'avg', 'rbi', 'h', 'sb', 'k', 'era']) { const L = SE.leaders(S, LEAGUE, c, 5); ok(L.length > 0, c + ' has rows'); for (let i = 1; i < L.length; i++) ok(c === 'era' ? L[i].v >= L[i - 1].v : L[i].v <= L[i - 1].v, c + ' order'); }
  const hr = SE.leaders(S, LEAGUE, 'hr', 3)[0]; ok(hr.v >= 1);
  const sum = Object.values(S.st).reduce((a, s) => a + (s.hr || 0), 0); ok(sum > 0);
});

test('your lineup: reordering, bench swaps and the rotation change who plays; the stats follow the players', () => {
  const S = SE.newSeason({ seed: 9, team: 1, per: 2, inn: 3 }); const T0 = LEAGUE[1];
  S.my.lu = T0.lu.map(h => h.id); S.my.bench = T0.bench.map(h => h.id); S.my.pos = {};
  const t = S.my.lu[0]; S.my.lu[0] = S.my.lu[5]; S.my.lu[5] = t;
  const A = SE.teamFor(LEAGUE, S, 1); eq(A.lu[0].id, T0.lu[5].id); eq(A.lu[5].id, T0.lu[0].id);
  const nw = T0.bench[0]; const old = A.lu[3]; S.my.pos[nw.id] = old.pos; S.my.lu[3] = nw.id; S.my.bench[0] = old.id;
  const B = SE.teamFor(LEAGUE, S, 1); eq(B.lu[3].id, nw.id); eq(B.lu[3].pos, old.pos); ok(B.bench.some(h => h.id === old.id));
  const c0 = SE.teamFor(LEAGUE, S, 1).ps[0].id; S.rot = 2; ok(SE.teamFor(LEAGUE, S, 1).ps[0].id !== c0, 'rotation moves the starter');
  const G = E.newGame({ seed: 3, teams: [B, SE.teamFor(LEAGUE, S, 0)], innings: 3 }); ok(G.teams[0].lu[3].id === nw.id);
  SE.simAll(S, LEAGUE); eq(S.phase, 'done');
});

test('the final: best of three ends when one side wins two; only the finalists play', () => {
  const S = SE.newSeason({ seed: 12, team: 0, per: 2, inn: 3 }); while (S.phase === 'regular') { SE.simRound(S, LEAGUE, false); SE.advance(S); }
  eq(S.phase, 'playoff'); eq(SE.roundGames(S).length, 1); const fin = S.po.teams.slice();
  let n = 0; while (S.phase === 'playoff' && n++ < 8) { for (const g of SE.roundGames(S)) ok(fin.includes(g[0]) && fin.includes(g[1])); SE.simRound(S, LEAGUE, false); SE.advance(S); }
  eq(S.phase, 'done'); ok(S.po.games >= 2 && S.po.games <= 5, 'final length ' + S.po.games);
});

if (require.main === module) run();
