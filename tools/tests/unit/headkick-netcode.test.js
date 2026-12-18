// headkick のオンライン対戦の土台のテスト（node だけ。ブラウザも Firebase も使わない）。
// headkick/netcode.js（ロックステップ＋ロールバック。brawl と同じしくみ）を、仮想の回線でつないだボットが最後まで対戦する：
// 遅れ・ゆれ・取りこぼし・順番ちがい・重複・時計のずれ・切断（不戦勝）・ずれ（desync）。どれも「両方の最後の状態の指紋が同じ ＝ ロールバックなしの通しの結果と同じ」。
'use strict';
const { test, eq, ok, run } = require('./_kobo-env');
const { simulate, straightThrough, E, NET } = require('./headkick-netsim');

const same = r => { const a = E.hash(r.bots[0].sess.st), b = E.hash(r.bots[1].sess.st); return a[0] === b[0] && a[1] === b[1]; };
const through = r => { const s = straightThrough(r.create, r.bots[0]), h = E.hash(s), g = E.hash(r.bots[0].sess.st); return h[0] === g[0] && h[1] === g[1]; };
const finished = r => r.bots.every(b => b.sess.done === 'over');

test('a clean line: both bots finish with the same state, equal to the run without rollback', () => {
  const r = simulate({ lat: 0, delay: 2 }); ok(finished(r), 'finished'); ok(same(r), 'same'); ok(through(r), 'equal to straight-through');
  ok(r.bots[0].sess.st.sc.join() === r.bots[1].sess.st.sc.join() && r.bots[0].sess.st.f > 600, 'a real match was played');
});
test('delay 80 ms, jitter 20 ms, 5% loss: still the same result (rollbacks happen)', () => {
  const r = simulate({ lat: 80, jit: 20, loss: 0.05, seed: 777 }); ok(finished(r)); ok(same(r)); ok(through(r));
  ok(r.bots.some(b => b.rbDepths.length > 0), 'rollbacks happened'); ok(r.bots.every(b => Math.max(0, ...b.rbDepths) <= NET.MAX_PRED + 1), 'never rolls back further than the prediction limit');
});
test('120 ms, heavy jitter, reordering and duplicates', () => {
  const r = simulate({ lat: 120, jit: 60, loss: 0.1, dup: 0.15, reorder: 0.2, seed: 4242 }); ok(finished(r)); ok(same(r)); ok(through(r));
});
test('one bot starts 700 ms late and runs 3% fast: the faster one waits (or skips) and both still agree', () => {
  const r = simulate({ lat: 60, skew: [0, 700], drift: [1, 1.03], seed: 99 }); ok(finished(r)); ok(same(r)); ok(through(r));
});
test('different delays per seat and a different seed still agree', () => {
  const r = simulate({ lat: 40, delay: [2, 5], seed: 31337, secs: 10 }); ok(finished(r)); ok(same(r)); ok(through(r));
});
test('state hashes are exchanged every 60 frames and match', () => {
  const r = simulate({ lat: 30 }); const a = r.bots[0].hashes.filter(h => !h.fin), b = r.bots[1].hashes.filter(h => !h.fin);
  ok(a.length >= 8, 'several checkpoints'); const mb = new Map(b.map(h => [h.f, h])); let n = 0; for (const h of a) { const o = mb.get(h.f); if (o) { eq(o.a, h.a); eq(o.b, h.b); n++; } } ok(n >= 8);
  ok(r.bots[0].hashes.some(h => h.fin) && r.bots[1].hashes.some(h => h.fin), 'final hashes sent');
});
test('a cut line: the silent side forfeits and the other bot wins (2 players)', () => {
  const r = simulate({ lat: 30, secs: 40, maxMs: 40000, links: { '1>0': { down: [3000, 1e9] } }, hook: (b, t, vt) => { if (b.p === 1 && vt > 3500) b.dead = true; } });
  ok(r.bots[0].sess.done === 'forfeit', 'bot 0 sees the forfeit: ' + r.bots[0].sess.done); eq(r.bots[0].sess.result.win, 0, 'bot 0 wins');
});
test('a desync is found: a state changed behind the netcode’s back makes both sides report desync', () => {
  let hit = false;
  const r = simulate({ lat: 30, secs: 20, hook: (b, t) => { if (b.p === 0 && t === 400 && !hit) { hit = true; b.sess.st.p[0].x += 0.5; for (const s of b.sess.snap) if (s) s.st.p[0].x += 0.5; } } });
  ok(r.bots.some(b => b.sess.done === 'desync'), 'desync reported: ' + r.bots.map(b => b.sess.done).join());
});
test('input bits fit the 16-bit wire format (6 bits of buttons + the super slot)', () => {
  const max = E.B.L | E.B.R | E.B.J | E.B.K1 | E.B.K2 | (6 << E.B.SUP); ok(max < 65536 && max > 0);
  for (const v of [0, 1, max, 65535, 1234]) { const s = NET.enc3(v); eq(s.length, 3); eq(NET.dec3(s, 0), v); }
});
run('headkick-netcode');
