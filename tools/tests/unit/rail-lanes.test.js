// もうひとつの首都圏：同じ ところを 通る 線の ならべかたと、駅の ホームの おきかた（node だけ）
'use strict';
const { test, eq, ok, run } = require('./_kobo-env');
const R = require('../../../rail/lanes.js');
const road = (n, y, k, stop, rev) => { const pts = []; for (let i = 0; i < n; i++) pts.push({ x: 5 + i * .15, y: 5 + y(i) }); if (rev) pts.reverse(); return { pts, stop: rev ? stop.map(i => n - 1 - i).reverse() : stop, dbl: k }; };
test('a line on its own stays where it is', () => { const [a] = R.lanes([road(40, () => 0, 0, [0, 39])]); ok(a.lx.every(v => v === 0) && a.ly.every(v => v === 0)); });
test('lines on one track lie side by side, also when one was laid the other way', () => {
  const L = R.lanes([road(40, () => 0, 0, [0, 20, 39]), road(40, () => 0, 1, [0, 20, 39], true), road(40, () => 0, 0, [0, 20, 39])]);
  for (const x of [8, 20, 31]) { const y = [L[0].ly[x], L[1].ly[39 - x], L[2].ly[x]]; ok(y[1] - y[0] > 2.9 && y[2] - y[1] > 2.9, y.join()); }
  const p = L.map(m => m.pf.find(f => Math.abs(m.pts[f.i].x - 8) < .01).off); ok(p[1] - p[0] > 4.5 && p[2] - p[1] > 4.5, 'room for a platform at a station: ' + p.join());
});
test('they come together and part without a jump', () => { const L = R.lanes([road(60, () => 0, 0, [0, 59]), road(60, i => (i > 30 ? (i - 30) * .1 : 0), 0, [0, 59])]); for (const m of L) for (let i = 1; i < 60; i++) ok(Math.hypot(m.lx[i] - m.lx[i - 1], m.ly[i] - m.ly[i - 1]) < 1.6, i); ok(Math.abs(L[0].ly[55]) < .01); });
test('a crossing line does not push', () => { const b = road(40, () => 0, 0, [0, 39]); b.pts = b.pts.map((p, i) => ({ x: 8, y: 2 + i * .15 })); const L = R.lanes([road(40, () => 0, 0, [0, 39]), b]); ok(L[0].ly.every(v => v === 0) && L[1].lx.every(v => v === 0)); });
test('platforms never lie on each other', () => { const w = .005, at = (a, l) => ({ go: d => ({ x: Math.cos(a) * d - Math.sin(a) * l * w, y: Math.sin(a) * d + Math.cos(a) * l * w, a }) }), Q = [at(0, 0), at(0, 4.1), at(0, 8.2), at(0, .2), at(1.2, 0), at(-.8, 0)], P = R.yard(Q, w, 9); eq(P.length, 6); P.forEach((p, i) => P.forEach((q, j) => { if (j > i) ok(Math.hypot(p.x - q.x, p.y - q.y) > 1.7 * w, i + '-' + j); })); eq(R.yard(Q, w, 2).length, 2); });
test('sixty long lines are quick', () => { const L = []; for (let i = 0; i < 60; i++) L.push(road(700, k => Math.sin(k / 40 + (i >> 2)) * 3, i % 2, [0, 90, 200, 300, 410, 520, 699])); const t = Date.now(); R.lanes(L); const d = Date.now() - t; console.log('  lanes ' + d + ' ms'); ok(d < 1500, d + ' ms'); });
run('rail-lanes');
