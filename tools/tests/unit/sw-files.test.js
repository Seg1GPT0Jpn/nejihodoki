// sw-files.js（保存した 写しが 新しいか どうかの しるし）が いまの ファイルと 合っている こと
'use strict';
const fs = require('fs'), path = require('path'); const { test, ok, eq, run } = require('./_kobo-env');
const F = require('../../build-files.js'), ROOT = path.resolve(__dirname, '..', '..', '..');
test('sw-files.js is up to date (node tools/build-files.js)', () => { ok(fs.readFileSync(F.OUT, 'utf8') === F.build(), 'run node tools/build-files.js'); });
test('every file the worker saves by name is in the list', () => {
  const self = {}; new Function('self', fs.readFileSync(F.OUT, 'utf8'))(self); const K = self.KOBO_FILES, sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (const n of ['CORE', 'ENGINES']) { const m = new RegExp('const ' + n + ' = \\[([\\s\\S]*?)\\];').exec(sw); const miss = [...m[1].matchAll(/'\.\/([^']*)'/g)].map(x => x[1].replace(/(^|\/)index\.html$/, '$1')).filter(f => !K[f] && !/^manabi\/(data|content)\/|^orchestra\/(samples|scores)\//.test(f)); eq(miss.join(' '), '', n); }
});
run('sw-files');
