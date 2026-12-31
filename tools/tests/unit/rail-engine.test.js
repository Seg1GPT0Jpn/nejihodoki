// もうひとつの首都圏：歴史エンジンの テスト（node だけ）。何も しなければ 史実どおり／プレイヤーの 路線で 町と ほかの 会社が 変わる／同じ 操作なら 同じ 歴史
'use strict';
const { test, eq, ok, run } = require('./_kobo-env');
const E = require('../../../rail/engine.js'), K = E.load(require('../../../rail/data/data.json'));
const S = n => { const i = K.st.findIndex(s => s.n === n); if (i < 0) throw new Error('no station ' + n); return i; }, T = n => K.tw.findIndex(t => t.n === n), P = (...n) => n.map(q => ({ s: S(q) }));
const L = n => K.lines.find(l => l.n === n), ratio = (w, n) => w.pop[T(n)] / E.popAt(K, T(n), w.y);
const go = (w, y) => { while (w.y < y - 1e-6) E.step(K, w, Math.min(1, y - w.y)); return w; };
test('the history alone: the network has the real length in the key years', () => {
  for (const [y, a, b] of [[1873, 28, 30], [1890, 200, 250], [1909, 430, 530], [1928, 980, 1170], [1965, 1480, 1710], [2026, 2050, 2320]]) { const k = E.kmOpen(K, null, y); ok(k >= a && k <= b, y + ': ' + Math.round(k) + ' km'); }
});
test('doing nothing ends in the real 2026: every town, every line', () => {
  const w = go(E.create(K), 2026); w.pop.forEach((p, i) => ok(Math.abs(p / E.popAt(K, i, w.y) - 1) < 1e-9, K.tw[i].n)); eq(Math.round(E.kmOpen(K, w, w.y)), Math.round(E.kmOpen(K, null, w.y))); eq(w.ev.length, 0);
  const kana = w.pop.reduce((s, p, i) => s + (Math.floor(K.tw[i].code / 1000) === 14 ? p : 0), 0); ok(Math.abs(kana / 9200 - 1) < .02, 'Kanagawa ' + kana);
  go(w, E.END); ok(w.y > 2050); w.pop.forEach((p, i) => ok(Math.abs(p / E.popAt(K, i, w.y) - 1) < 1e-9, K.tw[i].n));
});
test('the simulated branch also stays on the real history when nothing is built (the same formulas on both sides)', () => { const w = E.create(K); w.touched = 1; go(w, 1876); w.pop.forEach((p, i) => ok(Math.abs(p / E.popAt(K, i, w.y) - 1) < .002, K.tw[i].n)); });
let silk = null;
test('a silk line Yokohama-Hachioji in 1880: the towns on it grow, the real Yokohama line (1908) is never born, people ride', () => {
  const w = go(E.create(K), 1880); const m = E.build(K, w, { n: 'silk', pts: P('横浜', '小机', '中山', '長津田', '町田', '橋本', '八王子') }); go(w, 1890); ok(ratio(w, '町田市') > 1.3, 'Machida ' + ratio(w, '町田市')); ok(ratio(w, '三浦市') < 1.05, 'far away stays'); ok(m.pax > .3 && m.pax < 30, 'riders ' + m.pax);
  silk = E.save(w); w.y = 1907.5; w.last = null; w.pop = K.tw.map((t, i) => E.popAt(K, i, 1907.5)); go(w, 1909.5); const l = L('横浜線'), e = w.ev.find(v => v.l === l.i); ok(e && e.k === 'none', JSON.stringify(e)); const open = E.liveOpen(w); eq(l.e.filter((q, k) => open(l, k, 1909.5)).length, 0);
});
test('save and restore give the same history, and it is deterministic', () => { const a = go(E.restore(silk), 1893), b = go(E.restore(silk), 1893); eq(E.save(a), E.save(b)); });
test('stations: a stop near a real station joins it, elsewhere a new one is made and linked to towns', () => { const w = go(E.create(K), 1890), q = K.st[S('藤沢')]; const m = E.build(K, w, { pts: [{ x: q.x + .1, y: q.y }, { x: q.x, y: q.y - 9, n: '新駅' }] }); eq(m.st[0], S('藤沢')); eq(m.st[1], K.ns); ok(w.ps[0].near.length > 0); });
test('a town where many lines meet grows, and Fujisawa can become a big city', () => {
  const to = [['藤沢', '町田'], ['藤沢', '厚木'], ['藤沢', '横浜', '川崎'], ['藤沢', '湘南台', '八王子'], ['藤沢', '小田原'], ['藤沢', '新橋'], ['藤沢', '鎌倉', '横須賀'], ['藤沢', '湘南台', '長津田', '渋谷']], w = E.create(K); let i = 0;
  while (w.y < 2026 - 1e-6) { if (i < to.length && w.y >= 1900 + i * 10 - 1e-6) E.build(K, w, { y: w.y, pts: P(...to[i++]), freq: 8, v: w.y > 1930 ? 70 : 40 }); E.step(K, w, 1); }
  ok(ratio(w, '藤沢市') > 1.8, ratio(w, '藤沢市')); ok(w.why.h[T('藤沢市')] >= 3); ok(w.why.h.every(v => v >= 0 && v <= 8));
});
run('rail-engine');
