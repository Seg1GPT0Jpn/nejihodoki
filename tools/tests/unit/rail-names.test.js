// もうひとつの首都圏：駅の 名前の テスト（時代に 合わない 名前を つけない・同じ 名前を 2つ つけない）
'use strict';
const { test, eq, ok, run } = require('./_kobo-env');
const { K } = require('./_rail-data'), N = require('../../../rail/names.js');
test('modern names are not used before the real station opens, old place names are', () => { for (const n of ['センター北', 'たまプラーザ', 'みなとみらい', '新横浜', 'あざみ野', '港南台', '自由が丘', '田園調布', '京王多摩センター']) eq(N.old(n), '', n); for (const n of ['戸塚', '小机', '登戸', '新宿', '鶴見', '八王子']) eq(N.old(n), n); eq(N.old('武蔵小杉'), '小杉'); eq(N.old('本厚木'), '厚木'); const s = K.st.find(s => s.n === 'センター北'); eq(N.at(s, 1900), ''); eq(N.at(s, s.d + 1), 'センター北'); });
test('thirty stations close together all get different names', () => { const s = K.st.find(s => s.n === 'センター北'), u = new Set(); for (let i = 0; i < 30; i++) { const n = N.pick(K.st, { x: s.x + (i % 6) * .4, y: s.y + Math.floor(i / 6) * .4 }, 1880, n => u.has(n), '茅ヶ崎'); ok(n && !u.has(n), n); ok(!/センター|[ァ-ヴ]{3}/.test(n), n); u.add(n); } });
run('rail-names');
