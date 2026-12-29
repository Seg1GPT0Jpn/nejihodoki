// あてっこ：自由な 質問の 理解・ことばのAI・いっぺんに あてっこ・おまかせ
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../..'), E = require(R + '/akin/engine.js'), F = require(R + '/akin/flip.js'), M = require(R + '/akin/multi.js');
const K = require(R + '/common/kotoba.js'), T = {}, load = id => (require(R + '/akin/data/' + id + '.js'), T[id] = T[id] || E.compileTheme(E.THEMES.find(t => t.id === id)));
const G = (() => { require(R + '/akin/data/greats.js'); return globalThis.AkinGreats || require(R + '/akin/data/greats.js'); })();
const kw = K;
test('words load from the shipped files', () => { const j = JSON.parse(fs.readFileSync(R + '/common/kotoba.json', 'utf8')), b = fs.readFileSync(R + '/common/kotoba.bin'); (kw.use || kw.set || kw.init).call(kw, j, new Uint8Array(b.buffer, b.byteOffset, b.length)); assert.ok(kw.ready()); assert.ok(kw.sim(kw.vec('犬'), kw.vec('猫')) > kw.sim(kw.vec('犬'), kw.vec('駅'))); });
test('great people: many, unique, complete', () => { assert.ok(G.length >= 110); assert.equal(new Set(G.map(g => g.ja)).size, G.length); for (const g of G) assert.ok(g.ja && g.en && g.d.ja && g.d.en && Number.isFinite(g.y), g.ja); });
test('a match: different people, everyone answers, limit kept, only right guesses count', () => {
  let s = 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 50; k++) { const m = M.newMatch(G, 2 + k % 4, 1 + k % 5, rnd); assert.equal(new Set(m.secret).size, m.n); const lim = M.left(m); let i = 0; while (M.left(m)) { const r = M.askOpen(G, m, M.OPEN[i % M.OPEN.length].id, k % 2 === 1); i++; if (r) assert.equal(r.a.length, m.n); if (i > 20) break; } assert.ok(m.log.length <= lim); assert.ok(!M.askOpen(G, m, 'era')); m.guess = m.secret.slice(); m.guess[0] = (m.secret[0] + 1) % G.length; if (m.secret.includes(m.guess[0])) continue; assert.equal(M.finish(m), m.n - 1); }
});
test('free questions reach the right card and are never bluffed', () => {
  const th = load('animals'), R0 = F.newRound(th, () => 0.3), q = t => F.understand(th, R0, t, 'ja', kw), txt = u => (u.a != null ? th.attrs[u.a].q.ja : '');
  assert.match(txt(q('家で飼えますか')), /ペット/); assert.match(txt(q('空を飛びますか？')), /飛/); const n = [...th.items[R0.ix].ja].length; assert.equal(q(`名前は${n}文字？`).c, 'y'); const bad = q('ｘｑｚｖｗ'); assert.ok(bad.a == null && bad.c == null);
});
test('おまかせ: every kind can be reached', () => { const A = E.anyTheme(() => true); assert.ok(A.items.length >= 23); assert.equal(new Set(A.items.map(i => [...i.v].join(''))).size >= 15, true); });
