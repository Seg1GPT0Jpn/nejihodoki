// ダイヤモンドデイズの処理時間の予算（node だけ）：1球・1試合・オンラインのログ再生・弾道。しきい値はゆるめ（遅い CI でも落ちない）で、桁ちがいに遅くなったときだけ気づく。
// 実行：node tools/tests/unit/diamond-perf.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, run } = require('./_kobo-env');
global.DiamondConfig = require(path.join(ROOT, 'diamond/config.js'));
const E = require(path.join(ROOT, 'diamond/engine.js')); global.DiamondEngine = E;
global.DiamondLeague = require(path.join(ROOT, 'diamond/league.js'));
const AI = require(path.join(ROOT, 'diamond/ai.js')); global.DiamondAI = AI;
const O = require(path.join(ROOT, 'diamond/online.js'));
const SE = require(path.join(ROOT, 'diamond/season.js'));
const LG = global.DiamondLeague;
const time = f => { const t0 = process.hrtime.bigint(); const r = f(); return { ms: Number(process.hrtime.bigint() - t0) / 1e6, r }; };

test('ball flight: sub-stepped (4x) path under 3 ms; a hit with fielding under 6 ms on average', () => {
  const t = time(() => { for (let i = 0; i < 200; i++) E.simBall(110 + (i % 50), (i % 80) - 40, 5 + (i % 40)); }); ok(t.ms / 200 < 3, 'simBall ' + (t.ms / 200).toFixed(2) + ' ms');
  const lg = LG.makeLeague(2026); let pitches = 0; const g = time(() => { for (let k = 0; k < 6; k++) { const S = E.newGame({ seed: 90 + k, teams: [lg[k], lg[(k + 1) % 6]], innings: 9 }); AI.playGame(S, [6, 6]); pitches += S.pc; } });
  ok(g.ms / pitches < 6, 'per pitch (with the CPU deciding) ' + (g.ms / pitches).toFixed(2) + ' ms over ' + pitches); ok(g.ms / 6 < 1500, 'a 9-inning game ' + (g.ms / 6).toFixed(0) + ' ms');
});

test('season: a round of CPU games in well under a second; a whole 6-club season sim in a few seconds', () => {
  const lg = LG.makeLeague(2026), S = SE.newSeason({ seed: 3, team: 0, per: 2, inn: 9 }); const r = time(() => SE.simRound(S, lg, false)); ok(r.ms < 1500, 'one round ' + r.ms.toFixed(0) + ' ms');
  const a = SE.newSeason({ seed: 4, team: 0, per: 2, inn: 5 }), t = time(() => SE.simAll(a, lg)); ok(t.ms < 12000, 'season ' + t.ms.toFixed(0) + ' ms');
});

test('online: replaying a long game log (the biggest case, 500+ actions) takes well under a second; one new action is fast', () => {
  O.setCfg({ ta: 0, tb: 3, inn: 9, dh: 1, mercy: 0, lv: 0 }); const st = O.host.create({ n: 2, cp: 2, humans: [0, 1], g: 1 }); let n = 0;
  const ap = time(() => { while (!O.host.isOver(st) && n++ < 3000) { const seat = O.host.turn(st); O.host.apply(st, seat, O.host.cpu(st, seat, 6)); } });
  ok(st.S.over, 'game over'); ok(ap.ms / (st.log.length / 3) < 8, 'host apply ' + (ap.ms / (st.log.length / 3)).toFixed(2) + ' ms per action');
  const pd = O.host.pub(st), full = time(() => O.view({ pd, fresh: true, gn: 1 }, O.newCtx())); ok(full.ms < 1500, 'full replay ' + full.ms.toFixed(0) + ' ms for ' + st.log.length / 3 + ' actions');
  const ctx = O.newCtx(); O.view({ pd, gn: 1 }, ctx); const one = time(() => O.view({ pd, gn: 1 }, ctx)); ok(one.ms < 20, 'a refresh with nothing new ' + one.ms.toFixed(2) + ' ms');
});

if (require.main === module) run();
