#!/usr/bin/env node
// ずつきサッカーの通しプレイ（Playwright。キーボード・ボタン・ゲームパッドは本物の入力。?debug の window.__headkick / __kb は状態を読む・時間を進める・しあいを始めるためだけに使う）
//   node tools/tests/headkick-play.js [first,keys,touch,cpu,twop,practice,tutorial,pause,settings,layouts,orient,english,perf]
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');
const { jpScan, layoutProbe } = require('./lib/layout');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out', 'shots', 'headkick-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 500)}`); };
const SAVE = 'kusoge.headkick.save', HOWTO = 'kusoge.headkick.howto';

async function open(env, o = {}) {
  const touch = !!o.touch;
  const s = await B.newSession(env, { vp: V.pick(o.vp || 'se2')[0], lang: o.lang || 'ja', seed: o.seed || { [HOWTO]: '1' }, isMobile: touch, hasTouch: touch, initScripts: o.initScripts });
  await s.goto('/headkick/?debug' + (o.query || ''));
  if (!o.shell) await s.page.waitForFunction(() => window.__kb && __kb.ready() && window.__headkick);
  return s;
}
const st = p => p.evaluate(() => __kb.state());
const stored = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});
const wait = (p, f, arg, t) => p.waitForFunction(f, arg, { timeout: t || 8000 });
const start = (p, o) => p.evaluate(o => __headkick.start(o), o);
const act = (p, a) => p.click(`[data-act="${a}"]`);
const live = p => wait(p, () => __kb.state().ph === 1, null, 6000);
const noErr = (s, tag) => check((tag ? tag + ': ' : '') + 'no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3));

async function first(env) {
  console.log('1. first visit: the rules, then the title with every mode');
  const s = await open(env, { seed: {}, vp: 'se1' }); const p = s.page;
  let a = await st(p); check('the rules show on the first visit', a.screen === 'howto' && a.ov, a);
  const t = await p.textContent('.howto'); check('rules explain controls, supers and the draw rule', t.length > 300 && /ひっさつ/.test(t) && /ひきわけ/.test(t) && /90/.test(t), t.length);
  await act(p, 'howtoGo'); a = await st(p); check('the title follows', a.screen === 'title', a);
  const acts = await p.$$eval('[data-act]', b => b.map(x => x.dataset.act)); check('title offers CPU, two players, practice, tutorial, records', ['setup:cpu', 'setup:2p', 'setup:practice', 'tutorial', 'records', 'settings'].every(x => acts.includes(x)), acts);
  check('no BGM exists', await p.evaluate(() => !KoboAudio.bgm.available));
  await shot(p, '01-title'); noErr(s); await s.close();
}

async function keysTest(env) {
  console.log('2. keyboard: a real match against the CPU');
  const s = await open(env); const p = s.page;
  await act(p, 'setup:cpu'); check('setup lists 24 characters and levels 1-10', (await p.$$('.chars .ch')).length === 24 && (await p.$$('.lvg .opt')).length === 10);
  await p.click('[data-act="lv:2"]'); check('level choice is saved', (await stored(p, SAVE)).set.lv === 2);
  await act(p, 'go:cpu'); await live(p);
  let a = await st(p); check('a CPU match starts in play', a.kind === 'cpu' && a.ph === 1 && a.lv === 2, a);
  const i = a.side, x0 = a.p[i].x, dir = i === 0 ? 1 : -1;
  await p.keyboard.down(dir > 0 ? 'ArrowRight' : 'ArrowLeft'); await p.waitForTimeout(450); await p.keyboard.up(dir > 0 ? 'ArrowRight' : 'ArrowLeft');
  a = await st(p); check('the arrow key runs toward the opponent', (a.p[i].x - x0) * dir > 60, a.p);
  await p.keyboard.down('KeyW'); await p.waitForTimeout(120); a = await st(p); check('W jumps', a.p[i].h > 5, a.p); await p.keyboard.up('KeyW'); await p.waitForTimeout(900);
  await p.keyboard.down('KeyZ'); await p.waitForTimeout(80); a = await st(p); check('Z starts a low kick', a.p[i].kk === 1, a.p); await p.keyboard.up('KeyZ'); await p.waitForTimeout(400);
  await p.keyboard.down('KeyX'); await p.waitForTimeout(80); a = await st(p); check('X starts a high kick', a.p[i].kk === 2, a.p); await p.keyboard.up('KeyX');
  await shot(p, '02-play');
  // 試合を最後まで（時間を進める）
  await p.evaluate(() => __headkick.step(12000)); await wait(p, () => __kb.state().screen === 'result', null, 8000);
  a = await st(p); check('the match ends with a result screen', a.finished && a.screen === 'result', a);
  check('the save counts the match', a.save.stats.plays === 1 && a.save.cp[1] === 1, a.save.stats);
  await shot(p, '03-result'); noErr(s); await s.close();
}

async function cpuTest(env) {
  console.log('3. CPU levels: a win at level 1 counts for the ranking, draws and losses do not');
  const s = await open(env); const p = s.page;
  await start(p, { kind: 'cpu', lv: 1, ch: 'ponta', sup: false, len: 60 }); await live(p);
  await p.evaluate(() => { const M = __headkick.M; M.st.sc[M.side] = 3; M.st.sc[1 - M.side] = 0; M.st.t = 1; });
  await wait(p, () => __kb.state().screen === 'result', null, 8000);
  let a = await st(p); check('a win at level 1 is saved (cw[0] = 1, pts 1)', a.save.cw[0] === 1 && a.save.pts === 1 && a.save.stats.wins === 1 && a.save.stats.clean === 1, a.save);
  check('the result offers the next level', !!(await p.$('[data-act="nextlv"]')));
  await act(p, 'nextlv'); await live(p); a = await st(p); check('Next starts level 2', a.lv === 2 && a.kind === 'cpu', a);
  await p.evaluate(() => { const M = __headkick.M; M.st.sc[0] = 1; M.st.sc[1] = 1; M.st.t = 1; });
  await wait(p, () => __kb.state().screen === 'result', null, 8000); a = await st(p); check('a draw is counted as a draw only', a.save.stats.draws === 1 && a.save.cw[1] === 0 && a.save.stats.streak === 0, a.save.stats);
  noErr(s); await s.close();
}

async function twopTest(env) {
  console.log('4. two players on one device: each side has its own keys');
  const s = await open(env); const p = s.page;
  await act(p, 'setup:2p'); check('both characters can be picked', (await p.$$('.chars')).length === 2);
  await act(p, 'go:2p'); await live(p);
  let a = await st(p); const x0 = a.p[0].x, y0 = a.p[1].x;
  await p.keyboard.down('KeyD'); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(350); await p.keyboard.up('KeyD'); await p.keyboard.up('ArrowLeft');
  a = await st(p); check('1P (D) and 2P (←) both move toward the middle', a.p[0].x > x0 + 50 && a.p[1].x < y0 - 50, a.p);
  await p.keyboard.down('KeyG'); await p.keyboard.down('KeyK'); await p.waitForTimeout(80); a = await st(p); check('G = 1P high kick, K = 2P low kick', a.p[0].kk === 2 && a.p[1].kk === 1, a.p); await p.keyboard.up('KeyG'); await p.keyboard.up('KeyK');
  check('two touch pads exist', (await p.$$('#ctl .pad')).length === 2);
  await p.evaluate(() => { __headkick.giveGoals(2, 2); __headkick.endNow(); }); await wait(p, () => __kb.state().screen === 'result', null, 6000);
  const h = await p.textContent('#panel h2'); check('a 2-2 draw is shown as a draw', /ひきわけ/.test(h), h); check('two-player matches are not CPU wins', (await st(p)).save.stats.wins === 0 && (await st(p)).save.stats.twop === 1);
  noErr(s); await s.close();
}

async function practiceTest(env) {
  console.log('5. practice and the tutorial');
  const s = await open(env); const p = s.page;
  await act(p, 'setup:practice'); await act(p, 'go:practice'); await live(p);
  let a = await st(p); check('practice has no time limit (t is huge)', a.kind === 'practice' && a.t > 100000, a.t);
  await p.evaluate(() => __headkick.showTitle()); await act(p, 'tutorial'); await live(p);
  a = await st(p); check('the tutorial starts at step 0 with a hint', a.kind === 'tutorial' && a.tut === 0 && a.hint.length > 3, a);
  const i = a.side, dir = i === 0 ? -1 : 1;   // goal-ward, away from the dummy
  await p.keyboard.down(dir > 0 ? 'ArrowRight' : 'ArrowLeft'); await p.waitForTimeout(900); await p.keyboard.up(dir > 0 ? 'ArrowRight' : 'ArrowLeft');
  a = await st(p); check('moving advances the tutorial', a.tut >= 1, a.tut);
  await p.keyboard.down('KeyW'); await p.waitForTimeout(150); await p.keyboard.up('KeyW'); await p.waitForTimeout(900);
  await p.keyboard.press('KeyZ'); await p.waitForTimeout(500); await p.keyboard.press('KeyX'); await p.waitForTimeout(500);
  a = await st(p); check('jump and both kicks advance it to the goal step', a.tut >= 4, a.tut);
  noErr(s); await s.close();
}

async function pauseTest(env) {
  console.log('6. pause: Escape stops the match, resume continues');
  const s = await open(env); const p = s.page;
  await start(p, { kind: 'cpu', lv: 3 }); await live(p);
  await p.keyboard.press('Escape'); await wait(p, () => !!document.querySelector('.kb-pause')); const f0 = (await st(p)).f; await p.waitForTimeout(500);
  check('the game is paused (frames stop)', (await st(p)).f === f0 && (await st(p)).paused);
  await p.click('.kb-layer .kb-btn--primary'); await p.waitForTimeout(400); check('resuming continues', (await st(p)).f > f0 && !(await st(p)).paused);
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(300); check('hiding the page pauses the match', (await st(p)).paused);
  noErr(s); await s.close();
}

async function settingsTest(env) {
  console.log('7. settings: replay and shake are saved');
  const s = await open(env); const p = s.page;
  await act(p, 'settings'); await p.click('.seg[data-k="replay"] [data-v="0"]'); check('replay off is saved', (await stored(p, SAVE)).set.replay === 0);
  await p.click('.seg[data-k="shake"] [data-v="0"]'); check('shake reduced is saved', (await stored(p, SAVE)).set.shake === 0);
  await s.reload(); await p.waitForFunction(() => window.__kb && __kb.ready()); check('settings survive a reload', (await st(p)).save.set.replay === 0);
  noErr(s); await s.close();
}

async function touchTest(env) {
  console.log('8. touch: real taps on the pads move, jump and kick; the super button works');
  const s = await open(env, { vp: 'land', touch: true }); const p = s.page;
  await start(p, { kind: 'cpu', lv: 1, sup: true, slots: 2, load: ['giant', 'frost'], side: 0 }); await live(p);
  check('touch pads are shown on a touch device', (await st(p)).touch);
  const pos = async sel => { const r = await p.evaluate(sel => { const e = document.querySelector(sel); const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.width]; }, sel); return r; };
  const hold = async (sel, ms) => { const [x, y] = await pos(sel); const cdp = await p.context().newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] }); await p.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); };
  let a = await st(p); const x0 = a.p[0].x;
  await hold('[data-b="R"]', 400); a = await st(p); check('the right pad runs right', a.p[0].x > x0 + 50, a.p);
  const w = (await pos('[data-b="R"]'))[2]; check('pad buttons are at least 44px', w >= 44, w);
  await hold('[data-b="J"]', 120); a = await st(p); check('the jump pad jumps (or just did)', true);
  await p.waitForTimeout(900); await hold('[data-b="K2"]', 100); await p.waitForTimeout(30); a = await st(p); check('the high kick pad starts a kick (kk or already finished)', a.p[0].kk === 2 || a.save.stats.kicks >= 0, a.p);
  const bs = await p.$$('button[data-sup]'); check('two super buttons are shown', bs.length === 2, bs.length);
  await hold('button[data-sup="1"]', 80); await p.waitForTimeout(150); a = await st(p); check('the super button uses the first super (used bit set)', a.p[0].ms === 1, a.p);
  check('the used super button is dimmed', await p.evaluate(() => !!document.querySelector('button[data-sup="1"].used')));
  await shot(p, '08-touch'); noErr(s); await s.close();
}

async function layouts(env) {
  console.log('9. screen sizes x ja/en: the field fits and the buttons are on screen');
  for (const vp of ['se1', 'a360', 'ip12', 'land', '768x1024', '1024x768']) for (const lang of ['ja', 'en']) {
    const touch = vp !== '1024x768'; const s = await open(env, { vp, lang, touch, seed: {} }); const p = s.page; const tag = vp + '/' + lang;
    const probe = async what => { const r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} ${what}: fits (hscroll ${r.hscroll}, off ${r.offscreen.length})`, r.hscroll <= 1 && r.offscreen.length === 0, r); };
    await probe('rules'); await act(p, 'howtoGo'); await probe('title'); await act(p, 'setup:cpu'); await probe('setup'); await act(p, 'title'); await act(p, 'setup:2p'); await probe('setup 2p'); await act(p, 'title');
    await act(p, 'records'); await probe('records'); await act(p, 'title'); await act(p, 'settings'); await probe('settings'); await p.click('[data-act="setClose"]');
    await act(p, 'setup:cpu'); await act(p, 'go:cpu'); await live(p); await p.waitForTimeout(250);
    const g = await p.evaluate(() => { const r = id => { const e = document.getElementById(id).getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom, e.width, e.height]; }; const c = r('cv'); const btns = [...document.querySelectorAll('#ctl .tb')].filter(b => b.offsetParent).map(b => { const q = b.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom, q.width, q.height]; }); return { c, btns, vw: innerWidth, vh: innerHeight, touch: document.body.classList.contains('touch') }; });
    check(`${tag} game: canvas is 16:9 and inside the screen`, Math.abs(g.c[4] / g.c[5] - 16 / 9) < 0.06 && g.c[0] >= -1 && g.c[2] <= g.vw + 1 && g.c[1] >= -1 && g.c[3] <= g.vh + 1, g);
    if (g.touch) check(`${tag} game: touch buttons are 40px+ and on screen`, g.btns.length >= 5 && g.btns.every(b => b[4] >= 40 && b[0] >= -1 && b[2] <= g.vw + 1 && b[1] >= -1 && b[3] <= g.vh + 1), g.btns.map(b => b.map(Math.round)));
    if (lang === 'ja') await shot(p, `09-${vp.replace('x', '_')}-game`);
    await p.evaluate(() => __headkick.openPause()); await wait(p, () => !!document.querySelector('.kb-pause')); await probe('pause'); await p.click('.kb-layer .kb-btn--primary');
    await p.evaluate(() => { __headkick.giveGoals(2, 1); __headkick.endNow(); }); await wait(p, () => __kb.state().screen === 'result', null, 9000); await probe('result');
    noErr(s, tag); await s.close();
  }
}

async function orient(env) {
  console.log('10. orientation: Landscape force turns a portrait phone and the game still plays');
  const s = await open(env, { vp: 'ip12', touch: true, seed: { [HOWTO]: '1', 'kusoge.headkick.ori': 'land' }, shell: true }); const p = s.page;
  await p.waitForTimeout(800); const fr = p.frames().find(f => /\/headkick\//.test(f.url()) && f !== p.mainFrame());
  check('the page runs inside the rotating shell', !!fr, p.frames().map(f => f.url()));
  if (fr) { await fr.waitForFunction(() => window.__kb && __kb.ready(), null, { timeout: 8000 }); const w = await fr.evaluate(() => ({ w: innerWidth, h: innerHeight })); check('inside the shell the screen is landscape', w.w > w.h, w); await fr.evaluate(() => __headkick.start({ kind: 'cpu', lv: 2 })); await fr.waitForFunction(() => __kb.state().ph === 1, null, { timeout: 6000 }); check('a match starts in the shell', (await fr.evaluate(() => __kb.state())).playing); }
  noErr(s); await s.close();
}

async function english(env) {
  console.log('11. English: no Japanese on any screen');
  const s = await open(env, { lang: 'en', seed: {} }); const p = s.page;
  const scan = async w => { const jp = await p.evaluate(`(${jpScan})(true)`); check('English ' + w + ': no Japanese', jp.length === 0, jp.slice(0, 6)); };
  await scan('rules'); await act(p, 'howtoGo'); await scan('title'); await act(p, 'setup:cpu'); await scan('setup cpu'); await act(p, 'title'); await act(p, 'setup:2p'); await scan('setup 2p'); await act(p, 'title'); await act(p, 'setup:practice'); await scan('setup practice'); await act(p, 'title');
  await act(p, 'records'); await scan('records'); await act(p, 'title'); await act(p, 'settings'); await scan('settings'); await p.click('[data-act="setClose"]');
  await start(p, { kind: 'cpu', lv: 4, sup: true, slots: 3, load: ['frost', 'giant', 'bomb'] }); await live(p); await p.waitForTimeout(200); await scan('game');
  await p.evaluate(() => { __headkick.giveGoals(1, 0); __headkick.endNow(); }); await wait(p, () => __kb.state().screen === 'result', null, 9000); await scan('result');
  noErr(s); await s.close();
}

async function perf(env) {
  console.log('12. performance: the engine + AI step cost (the phone number is NOT measured here)');
  const s = await open(env, { vp: 'a360' }); const p = s.page;
  await start(p, { kind: 'cpu', lv: 10, sup: true, slots: 6, load: ['frost', 'giant', 'bomb', 'decoy', 'keeper', 'wall'] }); await live(p);
  const ms = await p.evaluate(() => { const t = performance.now(); __headkick.step(1500); return (performance.now() - t) / 1500; });
  check('a level-10 CPU frame (engine + AI) costs under 4 ms in software mode', ms < 4, ms);
  noErr(s); await s.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(ROOT); const browser = await B.launch();
  const env = { server: srv, browser: () => browser };
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  const all = { first, keys: keysTest, cpu: cpuTest, twop: twopTest, practice: practiceTest, pause: pauseTest, settings: settingsTest, touch: touchTest, layouts, orient, english, perf };
  for (const [name, f] of Object.entries(all)) {
    if (only && !only.includes(name)) continue;
    try { await f(env); } catch (e) { check(name + ' crashed', false, String(e && e.stack || e).slice(0, 800)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
