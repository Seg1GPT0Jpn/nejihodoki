// ふじさわ散歩：手帳の きまり
'use strict';
const { test, eq, ok, run } = require('./_kobo-env.js');
const W = require('../../../fujisawa/walk.js');
test('stamps: gold by your own way, silver after a warp, and silver can turn gold', () => {
  const d = W.fresh(); eq(W.stamp(d, '藤沢'), 1); eq(d.s['藤沢'], 2); eq(W.stamp(d, '藤沢'), 0); W.warp(d); eq(W.stamp(d, '大船'), 1); eq(d.s['大船'], 1); eq(W.points(d), 4);
  for (let i = 0; i < 40; i++) W.walk(d, 10, false); eq(d.dist, 400); eq(W.stamp(d, '大船'), 2); eq(W.points(d), 6); W.walk(d, 5000, false); eq(d.dist, 400, 'a jump is not a walk');
});
test('requests: the right place, the right time, step by step, paid once', () => {
  const d = W.fresh(); ok(W.take(d, 'r5')); eq(W.tell(d, { k: 'shot', at: ['鵠沼海岸'], h: 12 }), null); eq(W.tell(d, { k: 'go', at: ['鵠沼海岸'], h: 17 }), null); eq(W.tell(d, { k: 'shot', at: ['鵠沼海岸'], h: 17 }), 'done'); eq(W.points(d), 7); W.take(d, 'r5'); eq(W.tell(d, { k: 'shot', at: ['鵠沼海岸'], h: 17 }), 'again'); eq(W.points(d), 7);
  W.take(d, 'r6'); eq(W.tell(d, { k: 'go', at: ['鎌倉高校前'], h: 9 }), null, 'the train comes first'); eq(W.tell(d, { k: 'ride', ln: 'odn', ty: '各停' }), null); eq(W.tell(d, { k: 'ride', ln: 'eno', ty: '普通' }), 'step'); eq(W.tell(d, { k: 'go', at: ['鎌倉高校前'], h: 9 }), 'done');
  W.take(d, 'r2'); eq(W.tell(d, { k: 'bike', m: 399 }), null); eq(W.tell(d, { k: 'bike', m: 2 }), 'done'); W.take(d, 'r15'); eq(W.tell(d, { k: 'shot', at: ['江の島シーキャンドル'], h: 1 }), 'done', 'after midnight is still night');
});
test('every request can be finished, ids are unique, no schools', () => {
  eq(new Set(W.REQ.map(q => q.id)).size, W.REQ.length); const d = W.fresh();
  for (const q of W.REQ) { W.take(d, q.id); let r = null, n = 0; while (d.cur && n++ < 9) { const s = W.step(d), h = s.tm ? (s.tm[0] + s.tm[1]) / 2 % 24 : 12; r = W.tell(d, s.k === 'bike' ? { k: 'bike', m: s.m } : s.k === 'ride' ? { k: 'ride', ln: s.ln, ty: s.ty } : { k: s.k, at: [s.p], h }); ok(r, q.id + ' step'); } eq(r, 'done', q.id); }
  eq(W.open(d).length, 0); ok(!/学校/.test(JSON.stringify(W.REQ)));
});
test('broken saves open as a new book', () => { for (const x of [null, 5, 'x', {}, { s: [], r: 3, cur: { id: 'zz' } }, { cur: { id: 'r1', i: 9 } }]) { const d = W.load(x); eq(d.cur, null); eq(W.points(d), 0); } const d = W.fresh(); W.stamp(d, 'a'); W.take(d, 'r7'); const e = W.load(JSON.parse(JSON.stringify(d))); eq(e.s.a, 2); eq(e.cur.id, 'r7'); });
test('titles rise with the points', () => { eq(W.rank(0)[0], 0); eq(W.rank(49)[0], 20); eq(W.next(270), null); ok(W.WEAR.every((a, i) => !i || a[0] > W.WEAR[i - 1][0])); });
run('fujisawa-walk');
