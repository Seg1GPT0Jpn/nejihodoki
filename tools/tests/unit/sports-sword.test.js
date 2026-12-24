// ぽかぽか島スポーツ：チャンバラ（決闘・百人ぎり・早切り）の決まりと、つくり直した種目の 点の うつし方
// 実行：node tools/tests/unit/sports-sword.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, deep, run } = require('./_kobo-env');
const { Duel, Wave, Iai, blocks, guardFor } = require(path.join(ROOT, 'sports/sim-sword.js'));
const C = require(path.join(ROOT, 'sports/core.js'));
const DT = 1 / 60;
const fight = r => { let k = 0; while (r.phase !== 'fight' && k++ < 600) Duel.step(r, DT); r.ev.length = 0; return r; };
const still = r => { r.ai.t = 99; return r; }; // 相手の 頭を 止める

// 決闘の ボット：sk 0〜1（受ける 正しさ・早さ、すきを 待つ）
function duelBot(d, seed, sk) {
  const r = Duel.newRun(d, seed), g = C.rng(seed * 31 + 7); let n = 0, re = 0, act = 0, dec = 0, good = false;
  while (!r.done && n++ < 40000) { const [a, b] = r.f; if (r.phase === 'fight') { act -= DT;
    if (b.st === 'wind') { re += DT; if (re > 0.45 - sk * 0.25 && a.st !== 'cut') { if (!dec) { dec = 1; good = g() < 0.35 + sk * 0.6; } Duel.guard(r, true, good ? guardFor(b.k) : 0.3); } }
    else { re = 0; dec = 0; if (a.st === 'guard' && b.st !== 'cut') Duel.guard(r, false); const open = b.st === 'stun' || b.st === 'hurt' || b.st === 'guard'; if (act <= 0 && (open || g() > sk * 0.97) && a.st === 'idle' && a.tired < 0.75) { let k = [0, 4, 6][Math.floor(g() * 3)]; if (b.st === 'guard' && g() < sk) for (let j = 0; j < 8; j++) if (!blocks(b.g, j)) { k = j; break; } Duel.cut(r, k); act = b.st === 'stun' || b.st === 'hurt' ? 0.05 : 0.9 - sk * 0.4 + g() * 0.4; } } } Duel.step(r, DT); r.ev.length = 0; }
  ok(r.done, 'the match ends'); return r;
}
const avg = (n, f) => { let t = 0; for (let i = 1; i <= n; i++) t += f(i); return t / n; };

test('a blade across the cut blocks it, a blade along the cut lets it through (all 8 directions)', () => {
  for (let k = 0; k < 8; k++) { eq(blocks(guardFor(k), k), true); eq(blocks(guardFor(k) - Math.PI / 2, k), false); eq(blocks(guardFor(k), (k + 4) & 7), true, 'the opposite cut is the same line'); }
});
test('duel: an open rival is pushed back; a good block stuns the attacker', () => {
  let r = still(fight(Duel.newRun(0, 3))); r.F = Object.assign({}, r.F, { react: 0 }); const x0 = r.f[1].x; eq(Duel.cut(r, 0), true); for (let i = 0; i < 25; i++) Duel.step(r, DT); ok(r.f[1].x > x0 + 0.3, 'pushed ' + (r.f[1].x - x0)); eq(r.stats.hit, 1);
  r = still(fight(Duel.newRun(0, 3))); r.f[1].st = 'wind'; r.f[1].t = 0; r.f[1].k = 6; r.f[1].dur = 0.3; Duel.guard(r, true, guardFor(6)); let k = 0; while (r.f[1].st !== 'stun' && k++ < 60) Duel.step(r, DT); eq(r.f[1].st, 'stun'); eq(r.stats.block, 1); eq(r.f[0].st, 'guard');
  r = still(fight(Duel.newRun(0, 3))); r.f[1].st = 'wind'; r.f[1].t = 0; r.f[1].k = 6; r.f[1].dur = 0.3; Duel.guard(r, true, guardFor(6) + Math.PI / 2); k = 0; while (r.f[0].st !== 'hurt' && k++ < 60) Duel.step(r, DT); eq(r.f[0].st, 'hurt', 'a wrong guard does not help');
});
test('duel: ring-out wins a round, two rounds win a match, a draw makes the platform smaller', () => {
  const r = still(fight(Duel.newRun(1, 5))); const out = () => { fight(r); still(r); r.f[1].x = r.half + 0.1; Duel.step(r, DT); eq(r.phase, 'fall'); while (r.phase === 'fall' && !r.done) Duel.step(r, DT); };
  out(); deep(r.wins, [1, 0]); eq(r.match, 0); out(); eq(r.match, 1); eq(r.won, 1); deep(r.wins, [0, 0]); fight(r); still(r); r.left = 0.001; Duel.step(r, DT); while (r.phase === 'fall') Duel.step(r, DT); eq(r.narrow, 1); eq(r.half, Duel.HALF[1]); deep(r.wins, [0, 0]);
  out(); eq(r.narrow, 0, 'the next round is full size'); out(); out(); out(); eq(r.done, true); eq(r.won, 3); ok(C.starsFor('kendo', 1, r.score) === 3, 'beating all three is worth three stars: ' + r.score);
});
test('duel: skill decides. Skilled play wins at every level, doing nothing never wins, careless play falls short', () => {
  for (const d of [0, 1, 2]) { const s = avg(10, i => duelBot(d, i, 1).won); ok(s >= 2.5, d + ' skilled ' + s); let r = Duel.newRun(d, 2), n = 0; while (!r.done && n++ < 40000) Duel.step(r, DT); eq(r.done, true); eq(r.won, 0, d + ' idle'); }
  const c = avg(10, i => duelBot(1, i, 0).won), h = avg(10, i => duelBot(2, i, 0).won); ok(c < 2.2, 'normal, careless ' + c); ok(h < 1.2, 'hard, careless ' + h);
});
function waveBot(d, seed, sk) {
  const r = Wave.newRun(d, seed), g = C.rng(seed * 17 + 3); let n = 0, re = 0, act = 0, dec = 0;
  while (!r.done && n++ < 40000) { act -= DT; const w = r.on.find(f => f.st === 'wind'); if (w) { re += DT; if (re > 0.5 - sk * 0.25) { if (!dec) dec = g() < 0.4 + sk * 0.58 ? 1 : 2; Wave.guard(r, true, guardFor(w.k) + (dec === 1 ? 0 : 1.5)); } } else { re = 0; dec = 0; Wave.guard(r, false); const N = r.on.filter(f => f.z < 2.5 && f.st !== 'dead'); if (N.length && act <= 0) { const t = N.sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; let k = 0; if (t.guard != null && g() < 0.4 + sk * 0.6) for (const j of [6, 0, 5, 7]) if (!blocks(t.guard, j)) { k = j; break; } Wave.cut(r, k); act = 0.55 - sk * 0.25; } } Wave.step(r, DT); r.ev.length = 0; }
  return r;
}
test('crowd: 35 / 50 / 65 foes, every tenth is a boss, three hits end the run', () => {
  for (const d of [0, 1, 2]) { const r = Wave.newRun(d, 4); eq(r.q.length, [35, 50, 65][d]); ok(r.q.every((q, i) => q.boss === ((i + 1) % 10 === 0))); let n = 0; while (!r.done && n++ < 40000) Wave.step(r, DT); eq(r.hearts, 0); eq(r.beat, 0); eq(C.variantStars('kendoWave', d, r.score), 0); const b = waveBot(d, 3, 1); eq(b.clear, true); eq(C.variantStars('kendoWave', d, b.score), 3, 'skilled ' + b.score); }
  ok(avg(10, i => waveBot(2, i, 0).beat) < 60, 'careless play does not always clear hard');
});
function iaiBot(d, seed, rt) { const r = Iai.newRun(d, seed); let n = 0; while (!r.done && n++ < 40000) { if (r.phase === 'show' && r.t > rt * (0.85 + (r.n * 7 % 5) * 0.07)) Iai.cut(r, r.k); Iai.step(r, DT); r.ev.length = 0; } return r; }
test('quick draw: first to 10; early, late and wrong cuts give the point away; faster is better', () => {
  const r = Iai.newRun(1, 2); eq(Iai.cut(r, 0), true); deep(r.pts, [0, 1]); eq(r.why, 'early'); eq(Iai.cut(r, 0), false, 'no cut between rounds'); while (r.phase !== 'show') Iai.step(r, DT); Iai.cut(r, r.k + 1); eq(r.why, 'wrong'); while (r.phase !== 'wait') Iai.step(r, DT); while (r.phase !== 'show') Iai.step(r, DT); Iai.cut(r, r.k); eq(r.why, 'cut'); deep(r.pts, [1, 2]);
  for (const d of [0, 1, 2]) { const f = iaiBot(d, 3, 0.45), s = iaiBot(d, 3, 1.4); eq(f.pts[0], 10); eq(C.variantStars('kendoBamboo', d, f.score), 3, 'fast ' + f.score); eq(s.pts[1], 10); eq(C.variantStars('kendoBamboo', d, s.score), 0); }
});
test('the same seed and inputs always give the same result; no clock, no built-in random', () => {
  eq(duelBot(1, 9, 0.6).score, duelBot(1, 9, 0.6).score); eq(waveBot(1, 9, 0.6).score, waveBot(1, 9, 0.6).score); for (const f of ['sim-sword.js', 'sim-bow.js']) ok(!/Math\.random|Date\.now|performance\.now/.test(require('fs').readFileSync(path.join(ROOT, 'sports', f), 'utf8')), f);
});
test('old records keep exactly their stars, once, and can be beaten in the rebuilt sports', () => {
  const old = { archery: [[65, 82, 93], [50, 68, 80], [30, 44, 56]], kendo: [[800, 1800, 2800], [800, 1800, 2800], [800, 1800, 3000]] };
  for (const id of ['archery', 'kendo']) for (const d of [0, 1, 2]) for (const k of [0, 1, 2, 3]) { const sc = k ? old[id][d][k - 1] + 1 : 5, b = [0, 0, 0]; b[d] = sc; const s = C.sanitize({ v: 1, b: { [id]: b } }); eq(C.starsOf(s, id, d), k, id + d + k); const again = C.sanitize(JSON.parse(JSON.stringify(s))); deep(again.b, s.b); }
  const m = C.sanitize({ v: 1, b: { archery: [100, 100, 100], kendo: [9000, 9000, 9000] }, vb: { kendoWave: [12000, 0, 0] } }); eq(C.sportStars(m, 'archery'), 9); eq(C.sportStars(m, 'kendo'), 9); ok(m.b.kendo[0] < 3150 && m.b.archery[0] < 120); eq(C.variantStars('kendoWave', 0, m.vb.kendoWave[0]), 3); eq(m.vb.kendoWave[1], 0); const n = C.sanitize({ v: 1, rv: 1, b: { archery: [80, 0, 0] } }); eq(n.b.archery[0], 80, 'new scores are left alone'); eq(C.fromOld('bowling', 0, 120), 120);
});
run('sports-sword');
