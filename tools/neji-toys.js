#!/usr/bin/env node
// ネジほどき：レベル一覧と クリア画面の写真（neji/toys.webp、144px × 6列5行）を作る。おもちゃ（neji/models.js）を直したら もう一度 実行する
//   node tools/neji-toys.js
'use strict';
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), port = 19000 + Math.floor(Math.random() * 5000);
(async () => {
  const sv = spawn('python3', ['-m', 'http.server', String(port), '-d', ROOT], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 900));
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 500, height: 800 } });
    await p.addInitScript(() => { localStorage.setItem('kobo.age', '{"v":1,"s":"a","t":1,"p":null,"c":0}'); localStorage.setItem('nejihodoki3d.seenHelp', 'true'); });
    await p.goto(`http://localhost:${port}/neji/?debug`); await p.waitForFunction(() => window.__kb && __kb.ready && __kb.ready(), null, { timeout: 60000 });
    const u = await p.evaluate(async () => {
      const n = __kb.models().length, Q = 144, c = document.createElement('canvas'); c.width = Q * 6; c.height = Q * 5; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      for (let m = 0; m < n; m++) { const i = new Image(); i.src = __kb.toy(m, Q * 2); await i.decode(); x.drawImage(i, (m % 6) * Q, Math.floor(m / 6) * Q, Q, Q); }
      return c.toDataURL('image/webp', 0.86);
    });
    fs.writeFileSync(path.join(ROOT, 'neji/toys.webp'), Buffer.from(u.split(',')[1], 'base64')); console.log('neji/toys.webp', fs.statSync(path.join(ROOT, 'neji/toys.webp')).size);
  } finally { await b.close(); sv.kill(); }
})();
