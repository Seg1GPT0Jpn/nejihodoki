// もうひとつの首都圏：地形と 測量の テスト（node だけ。PNG は 自分で ほどく）
'use strict';
const { test, eq, ok, run } = require('./_kobo-env');
const { P, K, T } = require('./_rail-data'), S = n => { const s = K.st.find(s => s.n === n); return { x: s.x, y: s.y }; };
const o = (y, m) => Object.assign({ year: y, g: 25, price: 1 }, m);
test('the terrain is real: Mt Oyama is high, the coast is low, reclaimed land is sea in Meiji', () => { ok(T.elev(29.9, 45.4) > 900, 'Oyama ' + T.elev(29.9, 45.4)); const y = S('横浜'); ok(T.elev(y.x, y.y) < 25, 'Yokohama ' + T.elev(y.x, y.y)); let a = 0, b = 0; for (let i = 0; i < T.land.length; i++) { if (T.land[i] > 1900) a++; if (T.land[i] > 1973) b++; } ok(a > 4000 && b < a, 'reclaimed ' + a + ' ' + b); });
test('Shimbashi-Yokohama: about 28 km, flat, crosses the Tama river on a bridge', () => { const v = P.line(T, ['新橋', '品川', '川崎', '鶴見', '横浜'].map(S), o(1872, { price: .33 })); ok(v.km > 25 && v.km < 33, 'km ' + v.km); eq(v.bad, ''); ok(v.grade < 25.5, 'grade ' + v.grade); ok(v.m[P.BRIDGE] > .1, 'bridge'); ok(v.cost > 1500 && v.cost < 4500, 'cost ' + v.cost); eq(v.stop.length, 5); });
test('the gradient limit always holds, tunnels appear in the mountains, a stronger limit costs less', () => { const Q = [S('八王子'), S('大月') || S('高尾')].map((p, i) => i ? { x: S('高尾').x - 7, y: S('高尾').y + .5 } : p); const a = P.line(T, Q, o(1900)), b = P.line(T, Q, o(1900, { g: 40 })); for (const v of [a, b]) ok(v.grade < (v === a ? 25.6 : 40.6), 'grade ' + v.grade); ok(a.m[P.TUN] > .3, 'tunnel ' + a.m[P.TUN]); ok(b.cost < a.cost * 1.1, a.cost + ' ' + b.cost); });
test('the same points give the same line; double track costs more; across the bay is refused', () => { const Q = [S('横浜'), S('横須賀')], a = P.line(T, Q, o(1885)), b = P.line(T, Q, o(1885)); eq(a.cost, b.cost); ok(P.line(T, Q, o(1885, { dbl: true })).cost > a.cost * 1.5); eq(P.line(T, [{ x: 72, y: 44 }, { x: 86, y: 47 }], o(1885)).bad, 'sea'); });
run('rail-plan');
