'use strict';
// あなぼこシティ「ごちそうステージ」：80ステージの ならべ方・ルール・ボットでの クリア・保存
const path = require('path'), { ROOT, test, eq, ok, run } = require('./_kobo-env');
const F = require(path.join(ROOT, 'hole/feast-core.js')), { play } = require(path.join(ROOT, 'tools/hole-feast.js'));
test('80 stages: same layout every time, inside the board, goals present, texts in two languages, every item has parts', () => {
  eq(F.N, 80); for (const t in F.ITEMS) { const I = F.ITEMS[t]; ok(I.ja && I.en && I.parts.length >= 2 && F.hOf(t) > 0.05 && F.scaleOf(t) > 0, t); }
  const used = new Set();
  for (let i = 0; i < F.N; i++) { const D = F.stage(i), E = F.stage(i); eq(JSON.stringify(D), JSON.stringify(E)); ok(D.its.length >= 200 && D.its.length < 760, i + ' items ' + D.its.length); ok(D.goals.length >= 2 && D.goals.length <= 5, i + ' goals'); ok(D.time >= 70 && D.time <= 200, i + ' time ' + D.time);
    eq(new Set(D.goals.map(g => g[0])).size, D.goals.length, i + ' goal kinds are different');
    D.goals.forEach(([t, n]) => { used.add(t); ok(n > 0 && D.its.filter(o => o.t === t).length >= n, i + ' ' + t); }); ok(D.its.every(o => Math.abs(o.x) <= D.X + 1.2 && Math.abs(o.z) <= D.Z + 1.2), i + ' inside'); ok(!D.its.some(o => o.on == null && o.lid == null && Math.hypot(o.x - D.start[0], o.z - D.start[1]) < o.r * .6), i + ' start is clear'); }
  ok(used.size >= 60, 'different goal items: ' + used.size);
});
test('every stage can be finished in time with room to spare', () => { for (let i = 0; i < F.N; i++) { const D = F.stage(i), S = play(i, D.time); ok(S.won, i + ' won'); ok(S.left > D.time * .3, i + ' left ' + S.left.toFixed(0) + ' of ' + D.time); } });
test('rules: small first, big later; towers come down; covers protect; bombs cost time; boosters', () => {
  const S = F.create(0), big = S.its.find(o => o.t === 'cake'); S.x = big.x; S.z = big.z; F.step(S, 1 / 60, 0, 0); eq(big.st, 0, 'too big'); ok(big.wob > 0); S.lv = 6; F.step(S, 1 / 60, 0, 0); eq(big.st, 1, 'fits now');
  const Tw = F.create(3), base = Tw.its.findIndex((o, j) => Tw.kids[j].length && o.on == null), up = Tw.kids[base][0], y0 = Tw.its[up].y; ok(y0 > .2); Tw.lv = 5; Tw.x = Tw.its[base].x; Tw.z = Tw.its[base].z; for (let k = 0; k < 90; k++) F.step(Tw, 1 / 60, 0, 0); ok(Tw.its[base].st !== 0 && Tw.its[up].st !== 0, 'the tower pours in');
  const Ld = F.create(4), kid = Ld.its.find(o => o.lid != null); Ld.x = kid.x; Ld.z = kid.z; F.step(Ld, 1 / 60, 0, 0); eq(kid.st, 0, 'covered'); Ld.lv = 5; const L = Ld.its[kid.lid]; Ld.x = L.x; Ld.z = L.z; F.step(Ld, 1 / 60, 0, 0); eq(L.st, 1); eq(kid.lid, null);
  const B = F.create(7), b = B.its.find(o => o.t === 'bomb'), t0 = B.left; B.x = b.x; B.z = b.z; F.step(B, 1 / 60, 0, 0); ok(t0 - B.left > 5.9 && B.stun > 0); const R = B.R; F.boost(B, 'clock'); ok(B.left > t0); B.stun = 0; F.boost(B, 'big'); F.step(B, 1 / 60, 0, 0); ok(B.R > R);
  const Z = F.create(0); Z.left = .01; F.step(Z, 1 / 60, 0, 0); ok(Z.over && !Z.won); eq(F.stars(Z), 0);
});
test('save: broken data reads, stages open one after another, a world opens after 7 clears', () => {
  for (const x of [null, '', '{', '[]', '5', '{"s":"x","b":[]}', '{"s":[9,-2,"a"],"b":{"mag":-5,"big":1e9}}']) { const v = F.readSave(x); eq(v.s.length, 80); ok(v.s.every(n => n >= 0 && n <= 3)); ok(v.b.mag >= 0 && v.b.big <= 99 && v.b.clock >= 0); }
  const v = F.readSave(null); ok(F.open(v, 0) && !F.open(v, 1)); v.s[0] = 1; ok(F.open(v, 1) && !F.open(v, 10)); for (let i = 0; i < 7; i++) v.s[i] = 1; ok(F.open(v, 10) && !F.open(v, 11) && !F.open(v, 80));
});
run('hole-feast');
