#!/usr/bin/env node
// 更新の直後の起動：前の版のページ（保存した HTML）と 新しい版の .js が まざっても、ゲームが動きだすこと
//   node tools/tests/update-boot-play.js [plain,stuck,oldsw,newsw,quiet,parts]
// 版1 と 版2 は、いまのファイルに しるしを足して作る。版2 の levels.js は、版1 のページで読むと落ちる（星わたりの BUILD 160 で 本当に起きた形）
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const B = require('./lib/browser');
const ROOT = path.resolve(__dirname, '..', '..');
const T = { js: 'text/javascript', html: 'text/html; charset=utf-8', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' };
const results = []; const check = (n, c, i) => { results.push(!!c); console.log(`  ${c ? 'ok  ' : 'FAIL'} ${n}${c ? '' : '  ' + String(JSON.stringify(i)).slice(0, 500)}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// o.html / o.js：いま配る版。o.slow：ページの返事をおくらせる ms。o.oldSw：混ざるのを ふせぐ前の sw.js
async function site() {
  const o = { html: 1, js: 1, slow: 0, oldSw: false, pages: 0 };
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    let d = fs.readFileSync(f); const head = { 'Content-Type': T[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-cache' };
    if (u === '/galaxy/levels.js') d = d.toString() + `\n;window.__js = ${o.js}; if (${o.js} === 2 && window.__html !== 2) throw new Error('old page, new script');`;
    if (u === '/sw.js' && o.oldSw) { const s = d.toString().replace('OLD_PAGES.has(e.clientId)', 'false'); if (s === d.toString()) throw new Error('sw.js changed: fix this test'); d = s; }
    if (u === '/galaxy/index.html') {
      o.pages++; d = d.toString().replace('<head>', `<head><script>window.__html = ${o.html};</script>`);
      if (o.strip) { const t = d.replace(/<script src="(rooms|roomart)\.js"><\/script>/g, ''); if (t === d) throw new Error('index.html changed: fix this test'); d = t; o.strip = false; } // へやの ファイルを 知らない 前の ページ
      if (o.next) { o.html = o.next; o.next = 0; } // 1回だけ 前の版を配り、つぎから 新しい版
      if (o.slow) return setTimeout(() => { r.writeHead(200, head); r.end(d); }, o.slow);
    }
    r.writeHead(200, head); r.end(d);
  });
  await new Promise(k => srv.listen(0, k)); return { o, base: 'http://localhost:' + srv.address().port, close: () => srv.close() };
}
async function open(b, sw) {
  const c = await b.newContext({ viewport: { width: 1024, height: 640 }, locale: 'ja-JP', serviceWorkers: sw ? 'allow' : 'block' });
  await c.route('**/*', r => (r.request().url().startsWith('http://localhost:') ? r.continue() : r.abort('blockedbyclient')));
  await c.addInitScript(() => { try { if (!localStorage.getItem('kobo.age')) localStorage.setItem('kobo.age', JSON.stringify({ v: 1, s: 'a', t: 1, p: null, c: 0 })); } catch (e) {} });
  const p = await c.newPage(); p.loads = 0; p.on('load', () => p.loads++); p.navs = 0; p.on('framenavigated', f => { if (f === p.mainFrame()) p.navs++; }); return { c, p };
}
const state = p => p.evaluate(() => ({ html: window.__html, js: window.__js, up: !!(window.__kb && __kb.state && __kb.state().title), ask: !!document.getElementById('koboReboot') })).catch(e => String(e).slice(0, 100));
const until = async (p, f, ms) => { const t = Date.now(); let s; do { s = await state(p); if (f(s)) return s; await sleep(250); } while (Date.now() - t < ms); return s; };

async function plain(b) {
  console.log('1. an old page with new scripts opens again by itself, once');
  const s = await site(), { c, p } = await open(b); s.o.js = 2; s.o.next = 2; await p.goto(s.base + '/galaxy/?debug');
  const a = await until(p, x => x.up && x.html === 2, 20000); check('the game starts on the new version', a.up && a.html === 2 && a.js === 2 && !a.ask, a);
  await sleep(1500); check('opened again exactly once', p.navs === 2, p.navs); await c.close(); s.close();
}
async function stuck(b) {
  console.log('2. when a new page does not help: no endless reloads, a button instead');
  const s = await site(), { c, p } = await open(b); s.o.js = 2; await p.goto(s.base + '/galaxy/?debug');
  const a = await until(p, x => x.ask, 20000); check('a message with a button is shown', a.ask, a); await p.waitForLoadState('load'); await sleep(1000); /* 2回目の 読みこみが 終わってから 数える */ const n = p.loads; await sleep(4000); check('no reload loop', p.loads === n && n <= 2, [n, p.loads]);
  s.o.html = 2; await p.click('#koboReboot button'); const z = await until(p, x => x.up && x.html === 2, 20000); check('the button opens the repaired game', z.up && !z.ask, z); await c.close(); s.close();
}
async function withSw(b, old) {
  const s = await site(), { c, p } = await open(b, true); s.o.oldSw = old; await p.goto(s.base + '/'); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.goto(s.base + '/galaxy/?debug'); const a = await until(p, x => x.up, 20000); await sleep(4000); // 版1 を 保存
  const saved = await p.evaluate(async () => { for (const k of await caches.keys()) if (await (await caches.open(k)).match(location.origin + '/galaxy/')) return !!navigator.serviceWorker.controller; return false; }); check('version 1 plays and is saved', a.up && saved, [a, saved]);
  await p.goto('about:blank'); Object.assign(s.o, { html: 2, js: 2, slow: 7000 }); p.loads = 0; await p.goto(s.base + '/galaxy/?debug', { timeout: 40000 }); return { s, c, p };
}
async function oldsw(b) {
  console.log('3. slow network, a saved old page, and the worker from before the fix (what players have now)');
  const { s, c, p } = await withSw(b, true); const a = await until(p, x => x.up && x.html === 2, 40000); check('the game starts on the new version', a.up && a.html === 2 && a.js === 2 && !a.ask, a); await c.close(); s.close();
}
async function newsw(b) {
  console.log('4. slow network with the fixed worker: the old page gets its own old scripts, the next open is the new version');
  const { s, c, p } = await withSw(b, false); const a = await until(p, x => x.up, 20000); check('starts from the saved copy without a reload', a.up && a.html === 1 && a.js === 1 && p.loads === 1, [a, p.loads]);
  await sleep(5000); s.o.slow = 0; await p.goto('about:blank'); await p.goto(s.base + '/galaxy/?debug'); const z = await until(p, x => x.up, 20000); check('the next open is the new version', z.up && z.html === 2 && z.js === 2, z); await c.close(); s.close();
}
async function quiet(b) {
  console.log('5. an error after the page has loaded never reloads the game');
  const s = await site(), { c, p } = await open(b); await p.goto(s.base + '/galaxy/?debug'); await until(p, x => x.up, 20000); await sleep(300); const n = p.loads;
  await p.evaluate(() => { setTimeout(() => { throw new Error('later'); }, 0); window.dispatchEvent(new ErrorEvent('error', { error: new Error('x'), filename: location.origin + '/galaxy/engine.js' })); }); await sleep(2500);
  const a = await state(p); check('still the same page, no message', p.loads === n && a.up && !a.ask, [n, p.loads, a]); await c.close(); s.close();
}
async function parts(b) {
  console.log('6. the real case of a new engine file: an old page without the rooms.js / roomart.js tags');
  const s = await site(), { c, p } = await open(b); s.o.strip = true; await p.goto(s.base + '/galaxy/?debug');
  const a = await until(p, x => x.up, 20000); check('levels.js stops the old page and the game opens again, whole', a.up && !a.ask && await p.evaluate(() => !!(window.GalaxyRooms && window.GalaxyRoomArt)), a); await sleep(1500); check('opened again exactly once', p.navs === 2, p.navs); await c.close(); s.close();
}
(async () => {
  const b = await B.launch(), all = { plain, stuck, oldsw, newsw, quiet, parts }, only = process.argv[2] ? process.argv[2].split(',') : null;
  for (const [n, f] of Object.entries(all)) if (!only || only.includes(n)) try { await f(b); } catch (e) { check(n + ' crashed', false, String(e && e.stack || e)); }
  await b.close(); const bad = results.filter(x => !x).length; console.log(`\npass ${results.length - bad}  fail ${bad}`); process.exit(bad ? 1 : 0);
})();
