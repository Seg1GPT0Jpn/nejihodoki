#!/usr/bin/env node
// ごちそうステージの 時間を ボットで きめて hole/feast-core.js に 書く。node tools/hole-feast.js [--check]
'use strict';
const fs = require('fs'), path = require('path'), FILE = path.join(__dirname, '../hole/feast-core.js'), F = require(FILE);
// 人は ボットより まよう：ときどき 考えなおすだけ（0.35秒ごと）にして、時間は その 2倍＋ばくだんで へったぶん（いちばん 短くて 70秒）
function play(i, limit) { const S = F.create(i); S.left = S.D.time = limit; let a = [0, 0], n = 0; while (!S.over) { if (n++ % 21 === 0) a = F.bot(S); F.step(S, 1 / 60, a[0], a[1]); S.ev.length = 0; } return S; }
if (require.main === module) {
  const T = [], bad = []; for (let i = 0; i < F.N; i++) { const S = play(i, 400), D = S.D; const t = Math.max(70, Math.ceil((S.t * 2 + (400 - S.left - S.t) * 1.2) / 5) * 5); T.push(t); if (!S.won) bad.push(i); if (process.argv.includes('--show') || !S.won) console.log((D.w + 1) + '-' + (D.k + 1), D.kind, 'items', D.its.length, 'goals', D.goals.map(g => g.join('×')).join(' '), S.won ? 'win' : 'LOSE ' + S.goals.map(g => g.c + '/' + g.n), S.t.toFixed(0) + 's', 'lv', S.lv, '→', t); }
  if (!process.argv.includes('--check')) { const s = fs.readFileSync(FILE, 'utf8'); fs.writeFileSync(FILE, s.replace(/\/\*TIMES\*\/.*\n/, '/*TIMES*/ TIMES = [' + T.join(', ') + '];\n')); }
  console.log(bad.length ? 'not solved: ' + bad : 'all ' + F.N + ' solved', 'time', Math.min(...T) + '-' + Math.max(...T)); process.exitCode = bad.length ? 1 : 0;
}
module.exports = { play };
