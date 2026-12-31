#!/usr/bin/env node
// sw-files.js（サイトの ファイルの 中身の しるし）を つくる。sw.js が「保存した 写しは いまの 版と 同じか」を 通信なしで 確かめるのに 使う。
//   node tools/build-files.js [--check]   … ファイルを 変えたら さいごに 実行（--check は くらべるだけ。試験 unit/sw-files.test.js も 同じ）
// 入れない もの：道具・文書・番号つきの 音や 曲（?b=）・まなびの 問題（使うたびに 確かめ直す）・sw.js 自身
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'sw-files.js');
const SKIP = [/^(tools|docs|android-guard)\//, /^\./, /\/\./, /\.md$/, /\.mp3$/, /^manabi\/(data|content)\//, /^orchestra\/(samples|scores)\//, /^fujisawa\/data\//, /^sw(-files)?\.js$/, /^(firebase|package|package-lock|firestore\.indexes|database\.rules)\.json$/, /\.rules$/, /\.(kt|kts|xml|gradle|properties|jar|bat|pro|toml)$/];
const hash = b => crypto.createHash('sha256').update(b).digest('base64').slice(0, 8);
function build() {
  const list = cp.execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: ROOT, maxBuffer: 1e8 }).toString().split('\n').filter(f => f && !SKIP.some(r => r.test(f)) && fs.existsSync(path.join(ROOT, f)));
  const o = {}; for (const f of [...new Set(list)].sort()) o[f.replace(/(^|\/)index\.html$/, '$1')] = hash(fs.readFileSync(path.join(ROOT, f)));
  return '// tools/build-files.js が つくる（手で 直さない）\nself.KOBO_FILES = ' + JSON.stringify(o).replace(/,"/g, ',\n"') + ';\n';
}
if (require.main === module) {
  const s = build(), same = fs.existsSync(OUT) && fs.readFileSync(OUT, 'utf8') === s;
  if (process.argv.includes('--check')) { console.log(same ? 'sw-files.js ok' : 'sw-files.js is old: node tools/build-files.js'); process.exit(same ? 0 : 1); }
  fs.writeFileSync(OUT, s); console.log('sw-files.js', s.split('\n').length - 3, 'files', s.length >> 10, 'KB', same ? '(same)' : '');
}
module.exports = { build, hash, OUT };
