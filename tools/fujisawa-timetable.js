#!/usr/bin/env node
// ふじさわ散歩：電車どうしが ぶつからない ように なおした 時刻の 答えを fujisawa/timetable.js に 書く（時刻表・線路・車両を 変えたら 動かす）
'use strict';
const fs = require('fs'), path = require('path'), B = require('./tests/lib/browser'), server = require('./tests/lib/server');
(async () => {
  const srv = await server.start(), br = await B.launch(), s = await B.newSession({ server: srv, browser: () => br }, { vp: { width: 320, height: 240 }, lang: 'ja', seed: {}, dpr: 1 });
  await s.page.addInitScript(() => { window.__TTCALC = 1; }); await s.goto('/fujisawa/?debug'); await s.page.waitForFunction(() => window.__TT, null, { timeout: 100000 });
  const t = await s.page.evaluate(() => JSON.stringify(window.__TT)); fs.writeFileSync(path.join(__dirname, '..', 'fujisawa', 'timetable.js'), '// 計算ずみの 時刻の 調整。手で 直さない：node tools/fujisawa-timetable.js\nexport default ' + t + ';\n');
  console.log('timetable.js', t.length, 'bytes'); await br.close(); await srv.close(); process.exit(0);
})();
