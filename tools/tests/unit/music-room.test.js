'use strict';
// ひまつぶし ミュージック（music/）：曲の 一覧が もとの 表・ファイル・ゲームの ページと 合っているか。アイコンの 絵が ぜんぶの ゲームに あるか
// 実行：node tools/tests/unit/music-room.test.js
const { test, ok, eq, ROOT, run } = require('./_kobo-env.js'), fs = require('fs'), path = require('path');
const M = require('../../../music/list.js'), S = require('../../../galaxy/show.js'), C = require('../../../common/tunes.js'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), L = M.list();
const reg = require('../../../common/games.js'), GAMES = (reg.games ? reg : globalThis.KOBO_REGISTRY).games;
test('every tune of both tables is listed once, with names in two languages and a file', () => {
  eq(L.filter(q => q.src === 'galaxy').length, Object.keys(S.TUNES).length, 'galaxy'); eq(L.filter(q => q.src === 'common').length, Object.keys(C.TUNES).filter(k => !C.TUNES[k].dir).length, 'common');
  eq(new Set(L.map(q => q.id)).size, L.length, 'ids'); for (const f of ['ja', 'en']) eq(new Set(L.map(q => q[f])).size, L.length, 'names ' + f);
  for (const q of L) { ok(q.ja && q.en, q.id); const f = path.join(ROOT, q.url.split('?')[0]); ok(fs.existsSync(f) && fs.statSync(f).size > 3e5, q.url); ok(/\?b=\d+$/.test(q.url), 'cached by number: ' + q.url); }
});
test('"which game" matches the pages', () => {
  const real = {}; for (const g of GAMES) { const f = g.path + 'index.html'; if (!fs.existsSync(path.join(ROOT, f))) continue; const h = rd(f), m = /tunes\.js" data-tune="([a-z]+)"/.exec(h), w = /function sceneTune\(\)[\s\S]*?\n\}/.exec(h) || /KoboTunes\.follow\(.*/.exec(h); for (const k of m ? [m[1]] : w ? [...w[0].matchAll(/k: (?:boss \? '([a-z]+)' : )?'([a-z]+)'/g)].flatMap(z => z.slice(1).filter(Boolean)) : []) (real[k] = real[k] || []).push(g.id);
    const pg = [h].concat([...h.matchAll(/<script src="([\w-]+\.js)"/g)].map(z => rd(g.path + z[1]))); for (const t of pg) for (const z of t.matchAll(/KoboTunes\.scene\('([a-z_ ]+)', (?:null|\(\) => (.*))\);/g)) for (const k of z[1].split(' ')) { ok(z[2] === undefined || t.includes("'" + k + "'") , g.id + ' ' + k); (real[k] = real[k] || []).push(g.id); } }
  const want = Object.assign({}, M.GAMES, M.BORROW), s = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k].slice().sort()])); eq(s(real), s(want), 'tables');
});
test('only the galaxies that are out are named by number', () => { const n = (rd('galaxy/levels.js').match(/^ {4}\{ id: 'g\d+', build:/gm) || []).length, live = L.filter(q => q.n && q.where === '{n}番目の銀河').length; eq(live, M.LIVE, 'live'); ok(n >= M.LIVE, 'levels ' + n); });
test('playlists hold known tunes, once each, and every hour has one', () => {
  const I = new Set(L.map(q => q.id)); for (const t of M.THEMES.concat(M.HOURS)) { ok(t.ja && t.en && t.t.length >= 4, t.id); eq(new Set(t.t).size, t.t.length, t.id + ' twice'); for (const i of t.t) ok(I.has(i), t.id + ' ' + i); } const used = new Set(M.THEMES.flatMap(t => t.t)); ok(L.every(q => used.has(q.id) || /main|over|deck/.test(q.id)), 'left out: ' + L.filter(q => !used.has(q.id)).map(q => q.id));
  for (let h = 0; h < 24; h++) ok(M.hourOf(h), 'hour ' + h); eq(M.hourOf(3).id, 'late'); eq(M.hourOf(5).id, 'morning'); eq(M.hourOf(12).id, 'day');
});
test('a longer version has exactly the asked length, and its fade never runs past the last piece', () => {
  const sr = 44100; for (const q of L.filter(q => q.loop)) { const f = fs.statSync(path.join(ROOT, q.url.split('?')[0])).size; ok(f > 0); const a = Math.round(q.loop[0] * sr), b = Math.round(q.loop[1] * sr); for (const m of [5, 10, 15, 30, 60]) { const p = M.plan(a, b, m * 60 * sr, 8 * sr); eq(p.intro + p.body * p.n + p.tail, m * 60 * sr, q.id + ' ' + m); ok(p.tail >= 8 * sr && p.tail < p.body + 8 * sr && p.n >= 1, q.id + ' tail'); } } eq(M.plan(0, 0, 100, 8), null); eq(M.plan(50, 90, 40, 8), null);
});
test('pictures and scores the list points to exist', () => { for (const q of L) { if (q.pic) ok(fs.existsSync(path.join(ROOT, q.pic)), q.pic); if (q.piece) ok(fs.existsSync(path.join(ROOT, 'orchestra/scores', q.piece + '.json')), q.piece); } });
test('every line on the page has English, and the page is offline-ready', () => {
  const h = rd('music/index.html'), a = rd('music/app.js').replace('/[ァ-ヶ]/g', '0'), ja = new Set([...h.matchAll(/data-i18n>([^<]+)</g)].map(m => m[1]).concat([...a.matchAll(/'([^'\n]*[ぁ-んァ-ヶ一-龠][^'\n]*)'/g)].map(m => m[1]).filter(k => !/^[・、：]/.test(k)), Object.values(M.PLACE), ['{n}番目の銀河', 'これから登場する銀河']));
  ok(ja.size > 60, 'lines ' + ja.size); for (const k of ja) ok(h.includes("'" + k + "': '"), 'no English: ' + k); const sw = rd('sw.js'); for (const f of ["'./music/list.js'", "'./music/app.js'", "'./music/'"]) ok(sw.includes(f), 'sw.js ' + f); ok(rd('index.html').includes('href="music/"'), 'linked from the top page');
});
test('every game has its icon picture, small enough', () => { let t = 0; for (const g of GAMES) { const f = path.join(ROOT, 'img/icons', g.id + '.webp'); ok(fs.existsSync(f), g.id); const n = fs.statSync(f).size; t += n; ok(n < 25e3, g.id + ' ' + n); } ok(t < 6e5, 'all ' + t); });
run('music-room');
