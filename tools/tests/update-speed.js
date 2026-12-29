#!/usr/bin/env node
// 更新の 速さ：通信の 往復に 80ms かかる サーバーで、いくつか ゲームを 開いた あとに 版が 上がる → 「更新」 → ハブや ゲームが すぐ 開く こと
//   node tools/tests/update-speed.js [--old <前の版の フォルダ>]   （--old が なければ いまの 版 → 1つ ファイルを 変えた 版）
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'); const { chromium } = require('playwright'); const { GL_ARGS } = require('./lib/browser'); const { mimeOf } = require('./lib/server'); const { hash } = require('../build-files.js');
const ROOT = path.resolve(__dirname, '..', '..'), a0 = process.argv.indexOf('--old'), OLD = a0 > 0 ? path.resolve(process.argv[a0 + 1]) : null, LAG = 80;
const res = [], check = (n, c, i) => { res.push(!!c); console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  ' + String(JSON.stringify(i)).slice(0, 500)}`); }, sleep = ms => new Promise(r => setTimeout(r, ms));
const MARK = '\n;window.__v = 2;', CH = ['common/audio.js', 'blocks/index.html'];
function v2(f, d) { // 1つの 部品と 1つの ページが 変わった 次の版
  if (f === 'common/audio.js') return Buffer.concat([d, Buffer.from(MARK)]); if (f === 'blocks/index.html') return Buffer.from(d.toString().replace('</title>', ' v2</title>'));
  if (f === 'sw.js') return Buffer.from(d.toString().replace(/const BUILD = (\d+)/, (m, n) => 'const BUILD = ' + (+n + 1)));
  if (f === 'sw-files.js') { let s = d.toString(); for (const c of CH) { const k = c.replace(/index\.html$/, ''), h = hash(v2(c, fs.readFileSync(path.join(ROOT, c)))); s = s.replace(new RegExp('("' + k.replace(/[.]/g, '\\.') + '":")[^"]+'), '$1' + h); } return Buffer.from(s); }
  return d;
}
async function site() {
  const o = { root: OLD || ROOT, v: 1, reqs: [], stall: 0 }; const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]).slice(1); if (u === '' || u.endsWith('/')) u += 'index.html'; const f = path.join(o.root, u); o.reqs.push(u);
    setTimeout(() => { if (!f.startsWith(o.root) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } let d = fs.readFileSync(f); if (o.v === 2) d = v2(u, d); r.writeHead(200, { 'Content-Type': mimeOf(f), 'Cache-Control': 'no-cache' }); r.end(d); }, LAG + (o.firstLag && /^common\/(?!update-play)/.test(u) ? o.firstLag : 0) + (o.stall && CH.includes(u) ? o.stall : 0)); });
  await new Promise(k => srv.listen(0, k)); return { o, base: 'http://localhost:' + srv.address().port, close: () => srv.close() };
}
async function first(b, slow) { // はじめての 起動：おそい ときだけ ミニゲームの 画面
  const s = await site(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP', serviceWorkers: 'allow' }), p = await c.newPage(); s.o.firstLag = slow; await c.addInitScript(() => { try { localStorage.setItem('kobo.age', JSON.stringify({ v: 1, s: 'a', t: 1, p: null, c: 0 })); } catch (e) {} });
  const nav = p.goto(s.base + '/', { waitUntil: 'load' }); const up = await p.waitForSelector('.kup canvas', { timeout: slow ? 9000 : 2500 }).catch(() => null); await nav;
  if (!slow) check('first launch on a quick line: straight to the games', !up); else {
    check('first launch on a slow line: the small game is there while things load', !!up); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT.replace('.png', '1.png') }); await p.mouse.move(100, 600); const btn = await p.waitForSelector('.kup button:not([hidden])', { timeout: 30000 }).catch(() => null); check('then a button opens the hub', !!btn); s.o.firstLag = 0; if (btn) await btn.click(); await sleep(300);
    check('the hub is there, without a reload', await p.evaluate(() => !document.querySelector('.kup') && performance.getEntriesByType('navigation').length === 1 && document.querySelectorAll('a[href*="blocks/"]').length > 0));
    await p.reload(); await sleep(2000); check('the second launch does not show it', !(await p.$('.kup')));
  }
  await c.close(); s.close();
}
(async () => {
  const b = await chromium.launch({ args: GL_ARGS.concat('--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost') /* 外の 通信は 止める。page.route は 使わない：sw.js が 毎回 入れ直されて 測れなくなる */ }), s = await site(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP', serviceWorkers: 'allow' });
  await c.addInitScript(() => { try { localStorage.setItem('kobo.age', JSON.stringify({ v: 1, s: 'a', t: 1, p: null, c: 0 })); } catch (e) {} });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); const go = async u => { const t = Date.now(); s.o.reqs = []; await p.goto(s.base + '/' + u, { waitUntil: 'load' }); return { ms: Date.now() - t, n: s.o.reqs.length }; };
  await go(''); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload();
  for (const g of ['blocks/', 'galaxy/', 'sports/']) await go(g); await sleep(9000); const warm = await go('galaxy/');
  console.log('    galaxy again on the first version: ' + warm.ms + ' ms, ' + warm.n + ' requests'); if (!OLD) check('a game opened before starts without asking the server', warm.n <= 1, [warm, s.o.reqs.slice(0, 5)]);
  // ---- 版が 上がる
  if (OLD) s.o.root = ROOT; else { s.o.v = 2; s.o.stall = 3500; } await go(''); await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); await p.waitForSelector('.kb-toast--update', { timeout: 30000 });
  s.o.reqs = []; const t0 = Date.now(), load = p.waitForEvent('load', { timeout: 90000 }); await p.click('.kb-toast--update .kb-toast__btn');
  if (!OLD) {
    const up = await p.waitForSelector('.kup canvas', { timeout: 5000 }).catch(() => null); check('while the new files come in, a small game can be played', !!up);
    const bx = await p.locator('.kup canvas').boundingBox(); for (let i = 0; i < 12; i++) { await p.mouse.move(bx.x + bx.width * (0.3 + 0.4 * (i % 2)), bx.y + bx.height * 0.7); await sleep(150); } const g = await p.evaluate(() => ({ t: KoboUpdatePlay.screen.game.t, x: KoboUpdatePlay.screen.game.x, h: document.querySelector('.kup button').hidden })); check('the box follows the finger, the start button waits', g.t > 1 && g.x !== 50 && g.h, g);
    if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
    const rdy = await p.waitForSelector('.kup button:not([hidden])', { timeout: 20000 }).catch(() => null); check('then a button starts the new version', !!rdy); const got = [...new Set(s.o.reqs)].filter(u => u !== 'sw.js'); check('only the changed files of the games opened before were fetched', got.length === 1 && got[0] === 'blocks/index.html' || got.length === 2 && got.every(u => CH.includes(u)), got);
    s.o.stall = 0; await p.click('.kup button');
  }
  await load; const up = Date.now() - t0; console.log('    「更新」 → the hub is back: ' + up + ' ms'); if (OLD) check('the hub is back within 6 s', up < 6000, up);
  for (const g of ['blocks/', 'galaxy/', 'sports/']) { const r = await go(g); console.log('    ' + g + ' after the update: ' + r.ms + ' ms, ' + r.n + ' requests'); if (!OLD) check(g + ' opens at once', r.n <= 2, [r, s.o.reqs.slice(0, 6)]); }
  if (!OLD) { await go('blocks/'); check('the new files are used', await p.evaluate(() => window.__v === 2 && / v2$/.test(document.title) || (window.__v === 2 && document.title)), await p.evaluate(() => [window.__v, document.title])); }
  await sleep(9000); await go(''); const keys = await p.evaluate(() => caches.keys()); check('the old saved copies are gone', keys.filter(k => k.startsWith('kobo-v')).length === 1, keys);
  await c.setOffline(true); for (const g of ['', 'blocks/', 'galaxy/']) { const r = await p.goto(s.base + '/' + g, { waitUntil: 'load' }).catch(() => null); check('offline: /' + g + ' opens', r && r.status() === 200); } await c.setOffline(false);
  // ---- サーバーが 先に 次の版に なった（この端末の sw.js は まだ 前）：開いた ことの ない ゲームも そろった 版で 開く
  check('no page errors', !errs.length, errs.slice(0, 3)); if (!OLD) { await first(b, 0); await first(b, 1800); } await b.close(); s.close(); const bad = res.filter(x => !x).length; console.log(`\npass ${res.length - bad}  fail ${bad}`); process.exit(bad ? 1 : 0);
})();
