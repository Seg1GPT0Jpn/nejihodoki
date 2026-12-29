// あてっこの 大きな 図かん（akin/big）：形・ことば・当てられること
'use strict';
const path = require('path'), fs = require('fs'); const { test, ok, eq, run } = require('./_kobo-env.js');
const ROOT = path.join(__dirname, '..', '..', '..'), E = require(path.join(ROOT, 'akin/engine.js')); require(path.join(ROOT, 'akin/big/list.js'));
const L = E.THEMES.filter(d => d.bigN), load = id => JSON.parse(fs.readFileSync(path.join(ROOT, 'akin/big', id + '.json'), 'utf8'));
test('every book in the list has its file, the count is right, names are unique and questions exist in both languages', () => {
  ok(L.length >= 15); let tot = 0;
  for (const d of L) { const B = load(d.id), R = B.items.split('\n').map(x => x.split('|')); eq(R.length, d.bigN, d.id); tot += R.length; ok(R.every(r => r.length === 5 && r[0] && +r[2] > 0 && r[4].length % 2 === 0), d.id + ' rows'); eq(new Set(R.map(r => r[0])).size, R.length, d.id + ' unique');
    for (let k = 0; k < R.length; k++) for (let j = 0; j < R[k][4].length; j += 2) if (!(parseInt(R[k][4].substr(j, 2), 36) < B.attrs.length)) throw new Error(d.id + ' tag ' + R[k]);
    ok(B.attrs.concat(B.years).every(a => /？/.test(a[0]) && /\?( \([^)]*\))?$/.test(a[1]) && !/[ぁ-んァ-ヶ一-龠]/.test(a[1])), d.id + ' questions'); }
  ok(tot >= 80000, 'total ' + tot);
});
test('nothing for adults, and no notorious people', () => {
  const BAD = /ポルノ|(?<!ファ)エロ(?!イ|ル|ー|ス|ニムス)|セックス|売春|ヒトラー|強姦|ヌード|おっぱい|人妻|hentai|porn|erotic/i, bad = [];
  for (const d of L) { const B = load(d.id); for (const r of B.items.split('\n')) if (BAD.test(r.split('|').slice(0, 2).join('|'))) bad.push(d.id + ':' + r.slice(0, 40)); B.attrs.forEach(a => { if (BAD.test(a[0] + a[1])) bad.push(a[0]); }); } eq(bad.slice(0, 12).join(' '), '');
});
test('well-known things are found from careful answers, also with a few wrong ones; undo and restore agree', () => {
  for (const id of ['anime', 'characters', 'instruments', 'music', 'japan', 'art']) for (const lang of ['ja', 'en']) { const th = E.compileTheme({ id, big: load(id) }, [], lang); let f = 0, g = 0, n = 0, c = 0; const r = E.rng(5); for (let k = 0; k < 12; k++) { const i = Math.floor(r() * Math.min(400, th.items.length)); const a = E.simulateTheme(th, i, k, 0); f += a.found; c += a.count; g += E.simulateTheme(th, i, k + 50, 0.05).found; n++; } ok(f >= n - 1, id + lang + ' ' + f + '/' + n); ok(g >= n - 3, id + lang + ' noisy ' + g + '/' + n); ok(c / n < 24, id + ' average ' + c / n); }
  const th = E.compileTheme({ id: 'instruments', big: load('instruments') }, [], 'ja'), r = new E.ThemeRound(th, { rand: E.rng(3) }); for (let i = 0; i < 6 && r.state().phase === 'ask'; i++) r.answer(i % 2 ? 'y' : 'n'); const w = Array.from(r.posterior()), log = r.log.slice(); r.back(); r.answer('q'); r.back(); const q = new E.ThemeRound(th, { rand: E.rng(1) }).restore(log); ok(q.posterior().every((x, i) => Math.abs(x - w[i]) < 1e-12), 'restore');
});
test('a taught thing joins a big book: its letters are known, the rest from the answers', () => {
  const th = E.compileTheme({ id: 'instruments', big: load('instruments') }, [{ n: 'ぴこぴこカスタネット', a: '1' }], 'ja'), it = th.items[th.items.length - 1]; ok(it.custom); eq(it.v[0], 1); const k = th.attrs.findIndex(a => a.q.ja === '名前に漢字が入っている？'); eq(it.v[k], 0); ok(th.items.length === L.find(d => d.id === 'instruments').bigN + 1);
});
run('akin-big');
