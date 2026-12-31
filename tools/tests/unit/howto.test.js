// はじめの せつめいの カード（common/howto.js）：どのゲームも 3枚・日本語と英語・ページからの 読みこみ
'use strict';
const { test, eq, ok, run, ROOT } = require('./_kobo-env.js');
const fs = require('fs'), path = require('path'), vm = require('vm');
const w = {}; w.window = w; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'common/howto.js'), 'utf8'), w);
const CARDS = w.KoboHow.CARDS, read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
test('three cards for each game, each with a picture and both languages', () => { ok(Object.keys(CARDS).length >= 16); for (const [g, set] of Object.entries(CARDS)) { eq(set.length, 3, g); for (const c of set) { eq(c.length, 5, g); ok(/^<svg [^>]*viewBox/.test(c[0]) && c[0].endsWith('</svg>') && !/NaN|undefined/.test(c[0]), g + ' picture'); for (const k of [1, 2]) ok(/[ぁ-んァ-ヶ一-龠]/.test(c[k]) && c[k].length <= 34, g + ': ' + c[k]); for (const k of [3, 4]) ok(c[k] && !/[ぁ-んァ-ヶ一-龠]/.test(c[k]), g + ': ' + c[k]); } } });
test('every game with cards loads the file before it is used, and the file works offline', () => { ok(read('sw.js').includes("'./common/howto.js'")); for (const g of Object.keys(CARDS)) { const h = read(g + '/index.html'), src = h + (['mahjong', 'rail', 'fujisawa'].includes(g) ? read(g + '/app.js') : ''), at = h.indexOf('common/howto.js"'); ok(at > 0, g); ok(src.includes(`if (window.KoboHow) KoboHow('${g}'`), g + ' calls it, and still opens without it'); if (['mahjong', 'rail', 'fujisawa'].includes(g)) ok(at < h.indexOf('src="app.js"')); else ok(at < h.indexOf('KoboHow('), g); } });
run('howto');
