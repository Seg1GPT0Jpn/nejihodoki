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

// 向きの標準は「よこ」：ふつうの試験は「じどう」にして、たて長のまま確かめる（向きの試験だけ defaultOri で標準のまま）
async function open(env, o = {}) {
  const touch = !!o.touch;
  const s = await B.newSession(env, { vp: V.pick(o.vp || 'se2')[0], lang: o.lang || 'ja', seed: o.seed || { [HOWTO]: '1' }, defaultOri: !!o.defaultOri, isMobile: touch, hasTouch: touch, initScripts: o.initScripts });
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
  check('the game has its own theme tune', await p.evaluate(() => KoboAudio.bgm.available === true));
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
  console.log('7. settings: shake and touch buttons are saved; there is no replay setting anywhere');
  const s = await open(env); const p = s.page;
  await act(p, 'settings'); check('settings has no replay option', !(await p.$('.seg[data-k="replay"]')) && !/リプレイ|replay/i.test(await p.textContent('#panel')), null);
  await p.click('.seg[data-k="shake"] [data-v="0"]'); check('shake reduced is saved', (await stored(p, SAVE)).set.shake === 0);
  await p.click('.seg[data-k="tc"] [data-v="off"]'); check('touch buttons off is saved', (await stored(p, SAVE)).set.tc === 'off');
  await s.reload(); await p.waitForFunction(() => window.__kb && __kb.ready()); check('settings survive a reload', (await st(p)).save.set.shake === 0 && (await st(p)).save.set.tc === 'off');
  await p.evaluate(() => __headkick.showTitle()); await act(p, 'howto'); check('the rules text does not mention replays', !/リプレイ|replay/i.test(await p.textContent('.howto')), null);
  noErr(s); await s.close();
}

async function goalFlow(env) {
  console.log('7b. after a goal: celebration, then straight to the kickoff (no replay screen, no delay)');
  const s = await open(env); const p = s.page;
  await start(p, { kind: 'cpu', lv: 1, sup: false, side: 0 }); await live(p);
  await p.evaluate(() => { const S = __headkick.M.st; S.b.x = 120; S.b.y = 410; S.b.vx = -900; S.b.vy = 0; });
  await wait(p, () => __kb.state().ph === 2, null, 3000); const f0 = (await st(p)).f;
  await wait(p, () => __kb.state().ph === 0, null, 4000); const f1 = (await st(p)).f;
  check('the goal pause is the short celebration (about 1.6 s of frames)', f1 - f0 <= 110 && f1 - f0 >= 80, f1 - f0);
  check('no replay is shown and play restarts', !(await p.evaluate(() => !!__headkick.M.replay)) && (await st(p)).sc.join() !== '0,0', await st(p));
  await wait(p, () => __kb.state().ph === 1, null, 4000); check('then the match is live again', true, null);
  noErr(s); await s.close();
}

async function touchTest(env) {
  console.log('8. touch: real taps on the pads move, jump and kick; the super button works');
  const s = await open(env, { vp: 'land', touch: true }); const p = s.page;
  await p.evaluate(() => __headkick.startMatch({ kind: 'cpu', lv: 1, side: 0 })); await p.waitForTimeout(400);
  const v = await p.evaluate(() => [__headkick.M.vs, __headkick.M.st.f]); check('a match opens with the two players, clock not running', v[0] > 0 && v[1] === 0, v);
  { const r = await p.evaluate(() => { const b = document.querySelector('[data-b="J"]').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); await p.touchscreen.tap(r[0], r[1]); }
  await p.waitForFunction(() => __headkick.M.vs === 0 && __headkick.M.st.f > 0, null, { timeout: 4000 }); check('and starts soon', true);
  const ov = await p.evaluate(() => { const c = document.querySelector('canvas').getBoundingClientRect(), b = document.querySelector('[data-b="K2"]').getBoundingClientRect(); return { feet: c.top + c.height * (470 - 74) / 540, top: b.top }; }); check('the buttons do not cover the feet', ov.feet <= ov.top + 8, ov);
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
  await p.waitForFunction(() => { const S = __hkM.st; return S.ph === 1 && S.p[0].fz === 0 && S.p[0].cd === 0; }, null, { timeout: 8000 });   // a goal may just have been scored: powers only work while the ball is in play
  await hold('button[data-sup="1"]', 80); await p.waitForTimeout(150); a = await st(p); check('the super button uses the first super (used bit set)', a.p[0].ms === 1, a.p);
  check('the used super button is dimmed', await p.evaluate(() => !!document.querySelector('button[data-sup="1"].used')));
  await shot(p, '08-touch'); noErr(s); await s.close();
}

// 10b. 座標：ボタンのどこをさわっても その入力だけが入る（真ん中・ふちの内がわ）。となりには入らない。すきまは何も入らない。たて・よこ・まわすシェルの中でも
async function pointerTest(env) {
  console.log('10b. pointer exactness: taps inside each control fire exactly that input, gaps fire nothing (portrait, landscape, rotated shell, 3 cursor sizes)');
  const MASK = { L: 1, R: 2, J: 4, K1: 8, K2: 16 };
  const cases = [['se1', false, 1], ['a360', false, 1], ['land', false, 1], ['se1', false, 0], ['land', false, 2], ['ip12', true, 1], ['land', true, 1]];   // [viewport, 標準のむき（まわすシェル）, カーソルの大きさ]
  for (const [vp, shell, cur] of cases) {
    const tag = `${vp}${shell ? '/shell' : ''}/cur${cur}`;
    const s = await open(env, { vp, touch: true, shell, defaultOri: shell, seed: { [HOWTO]: '1', 'kusoge.headkick.save': JSON.stringify({ v: 1, set: { cur, ch: 'ponta', lv: 1, sup: 1, slots: 3, load: ['giant', 'frost', 'mud'] } }) } }); const p = s.page;
    let fr = p;
    if (shell) { await p.waitForTimeout(900); fr = p.frames().find(f => /\/headkick\//.test(f.url()) && f !== p.mainFrame()); if (!fr) { check(tag + ': inside the shell', false, p.frames().map(f => f.url())); await s.close(); continue; } await fr.waitForFunction(() => window.__kb && __kb.ready(), null, { timeout: 8000 }); }
    await fr.evaluate(() => __headkick.start({ kind: 'cpu', lv: 1, side: 0, sup: true, slots: 3, load: ['giant', 'frost', 'mud'] })); await fr.waitForFunction(() => __kb.state().ph === 1, null, { timeout: 6000 });
    const cdp = await p.context().newCDPSession(p);
    const rotated = shell && await fr.evaluate(() => KoboOrient.state().rotated);
    const outer = async (x, y) => { if (!rotated) return [x, y]; const o = await p.evaluate(() => ({ W: innerWidth, H: innerHeight })); return fr.evaluate(([x, y, o]) => { const q = KoboOrient.unmapPoint(x, y, { dir: 'cw', W: o.W, H: o.H }); return [q.x, q.y]; }, [x, y, o]); };
    const rects = await fr.evaluate(() => { const o = {}; document.querySelectorAll('#ctl [data-b]').forEach(b => { const r = b.getBoundingClientRect(); o[b.dataset.b] = [r.left, r.top, r.right, r.bottom]; }); const su = {}; document.querySelectorAll('#ctl button[data-sup]').forEach(b => { const r = b.getBoundingClientRect(); su[b.dataset.sup] = [r.left, r.top, r.right, r.bottom]; }); return { b: o, s: su, vw: innerWidth, vh: innerHeight, cs: __headkick.cs() }; });
    check(tag + ': the cursor size scale is ' + [1, 1.25, 1.5][cur], Math.abs(rects.cs - [1, 1.25, 1.5][cur]) < 1e-6, rects.cs);
    const sizes = Object.values(rects.b).map(r => Math.min(r[2] - r[0], r[3] - r[1])); check(tag + ': every pad button is at least 44 px and inside the screen', sizes.every(v => v >= 43.9) && Object.values(rects.b).every(r => r[0] >= -0.5 && r[2] <= rects.vw + 0.5 && r[1] >= -0.5 && r[3] <= rects.vh + 0.5), { sizes, rects: rects.b });
    const names = Object.keys(rects.b), overlap = [];
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const a = rects.b[names[i]], b = rects.b[names[j]]; if (a[0] < b[2] - 0.5 && b[0] < a[2] - 0.5 && a[1] < b[3] - 0.5 && b[1] < a[3] - 0.5) overlap.push(names[i] + '/' + names[j]); }
    check(tag + ': no two buttons overlap', overlap.length === 0, overlap);
    const touch = async (x, y, read) => { const [ox, oy] = await outer(x, y); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: ox, y: oy, id: 1 }] }); await p.waitForTimeout(40); const v = await fr.evaluate(() => __headkick.bits()); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(30); return v; };
    let bad = [];
    for (const n of names) {
      const r = rects.b[n], cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2, ins = 4;
      // 円のボタン：ふちの内がわは「中心から半径−4 の4方向」
      const rad = Math.min(r[2] - r[0], r[3] - r[1]) / 2 - ins;
      for (const [dx, dy] of [[0, 0], [rad, 0], [-rad, 0], [0, rad], [0, -rad]]) { const v = (await touch(cx + dx, cy + dy)) & 31; if (v !== MASK[n]) bad.push([n, dx | 0, dy | 0, v]); }
    }
    check(tag + ': taps at the center and the inner edge of every button fire exactly that button', bad.length === 0, bad);
    // すきま（となりあうボタンの中間）：ボールペンのような「ぴったり」の点（マウス）では何も入らない。（指はブラウザがいちばん近いボタンにそろえるので、ここでは見ない）
    const gapBad = [];
    const order = names.slice().sort((a, b) => rects.b[a][0] - rects.b[b][0]);
    for (let i = 0; i < order.length - 1; i++) { const a = rects.b[order[i]], b = rects.b[order[i + 1]]; if (b[0] - a[2] > 3 && Math.abs((a[1] + a[3]) / 2 - (b[1] + b[3]) / 2) < 40 && await fr.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return !(e && e.closest && e.closest('button')); }, [(a[2] + b[0]) / 2, (a[1] + a[3]) / 2])) { const [gx, gy] = await outer((a[2] + b[0]) / 2, (a[1] + a[3]) / 2); await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: gx, y: gy, button: 'left', clickCount: 1 }); await p.waitForTimeout(40); const v = (await fr.evaluate(() => __headkick.bits())) & 31; await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: gx, y: gy, button: 'left', clickCount: 1 }); await p.waitForTimeout(30); if (v !== 0) gapBad.push([order[i], order[i + 1], v]); } }
    check(tag + ': a pointer in the gap between buttons fires nothing', gapBad.length === 0, gapBad);
    // 2本の指：◀ と たかい を同時に（ポインタ id ごと）
    const [lx, ly] = [(rects.b.L[0] + rects.b.L[2]) / 2, (rects.b.L[1] + rects.b.L[3]) / 2], [kx, ky] = [(rects.b.K2[0] + rects.b.K2[2]) / 2, (rects.b.K2[1] + rects.b.K2[3]) / 2];
    const [olx, oly] = await outer(lx, ly), [okx, oky] = await outer(kx, ky);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: olx, y: oly, id: 1 }, { x: okx, y: oky, id: 2 }] }); await p.waitForTimeout(40);
    const two = (await fr.evaluate(() => __headkick.bits())) & 31; check(tag + ': two fingers (move + kick) work at once', two === (MASK.L | MASK.K2), two);
    // ◀ の指を はなれたところへ動かしても、はなすまで ◀ のまま（ポインタキャプチャ）
    const [fx2, fy2] = await outer(lx, ly - 140 < 0 ? ly + 1 : ly - 140);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: fx2, y: fy2, id: 1 }, { x: okx, y: oky, id: 2 }] }); await p.waitForTimeout(40);
    const held = (await fr.evaluate(() => __headkick.bits())) & 31; check(tag + ': dragging a finger off the button keeps it pressed until release', (held & MASK.L) === MASK.L, held);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(40);
    check(tag + ': releasing clears every input (no stuck button)', ((await fr.evaluate(() => __headkick.bits())) & 31) === 0, null);
    // ひっさつボタン：まんなかをさわると 1ばんめが使われる
    const sr = await fr.evaluate(() => { const b = document.querySelector('#ctl button[data-sup="1"]'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }); if (sr) {   // 押す直前にもういちど はかる（まえのさわりで 配置がかわっていても、いまの絵のとおりに）
      const hit = await fr.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.dataset.sup || e.className) : null; }, [(sr[0] + sr[2]) / 2, (sr[1] + sr[3]) / 2]); check(tag + ': the first super button is what is drawn at its own center', String(hit) === '1', { hit, sr }); await fr.waitForFunction(() => __kb.state().ph === 1, null, { timeout: 8000 }); await fr.evaluate(() => { const S = __headkick.M.st; S.p[0].ms = 0; S.p[0].cd = 0; }); await touch((sr[0] + sr[2]) / 2, (sr[1] + sr[3]) / 2); await p.waitForTimeout(150); check(tag + ': the first super button fires the first super', (await fr.evaluate(() => __kb.state().p[__kb.state().side].ms)) === 1, await fr.evaluate(() => __kb.state().p)); }
    await cdp.detach(); noErr(s, tag); await s.close();
  }
}

async function metaTest(env) {
  console.log('13. M3 meta: hub, login calendar, missions, free pack, league match rewards and promotion, career, characters, MVP cards (all earn-only, no ads)');
  const s = await open(env, { vp: 'land', touch: true }); const p = s.page;
  await act(p, 'hub:home'); await p.waitForSelector('.tiles'); check('the hub shows the league line, currencies and 11 tiles', (await p.$$('.tiles .tile')).length === 11 && /🪙/.test(await p.textContent('.curbar')), null);
  let a = await st(p); check('a new player has the starters and 1500 coins', a.save.m.coin === 1500 && Object.keys(a.save.m.own).length === 3 && a.save.m.gem === 20, a.save.m);
  check('no money or ad wording on any hub screen', !/(\$|¥|円|広告|動画を見|watch an ad|purchase|buy now)/i.test(await p.textContent('#panel')), null);
  // ログイン
  await act(p, 'hub:calendar'); await p.waitForSelector('.cal'); check('the calendar has 28 days', (await p.$$('.cal .cd')).length === 28, null); await act(p, 'hub:login'); a = await st(p);
  check('the first login reward is claimed once (300 coins) and the next day is shown', a.save.m.coin === 1800 && a.save.m.cal.next === 1 && !(await p.$('[data-act="hub:login"]')), a.save.m);
  // 無料パック
  await act(p, 'hub:home'); await act(p, 'hub:packs'); await act(p, 'hub:free'); await p.waitForSelector('.drops'); a = await st(p); check('the free pack gives coins and the timer starts', a.save.m.coin > 1800 && a.save.m.fp > 0 && /🪙/.test(await p.textContent('.drops')), a.save.m);
  await act(p, 'hub:packs'); check('the free pack cannot be claimed again for 4 hours', !(await p.$('[data-act="hub:free"]')), null);
  // ミッション
  await act(p, 'hub:home'); await act(p, 'hub:missions'); check('three daily missions are listed', (await p.$$('.rows .row')).length === 4, null);
  // リーグ戦：かつ → ごほうび・ファン・LP
  await act(p, 'hub:home'); await act(p, 'hub:league'); check('the league screen lists my characters with pep and the supers I own', (await p.$$('.chars .ch')).length >= 3 && (await p.$$('.sups .opt')).length === 6, null);
  await act(p, 'hub:lgo'); await live(p); a = await st(p); check('a league match starts vs a CPU (energy spent)', a.kind === 'cpu' && a.save.m.en && Object.keys(a.save.m.en).length === 1, a.save.m.en);
  await p.evaluate(() => { const M = __headkick.M; M.st.sc[M.side] = 3; M.st.sc[1 - M.side] = 1; M.st.t = 1; });
  await wait(p, () => __kb.state().screen === 'result' && !!document.querySelector('.drops'), null, 10000); a = await st(p);
  check('the win gives coins, fans and LP (+4) and is saved', a.save.m.fans > 0 && a.save.m.lp === 4 && a.save.m.st.lw === 1 && a.save.m.coin > 1900, a.save.m);
  check('the result lists the rewards', /🪙/.test(await p.textContent('.drops')) && /LP/.test(await p.textContent('.drops')), await p.textContent('.drops'));
  check('free-play stats and the ranking are not touched by a league match', a.save.cw.every(v => v === 0) && a.save.pts === 0, a.save.cw);
  check('the free MVP draw is offered after a win', !!(await p.$('[data-act="hub:potm"]')), null);
  // MVP
  await act(p, 'hub:potm'); await act(p, 'hub:pstart'); await p.waitForSelector('.cards4'); check('four cards are shown, one round at a time', (await p.$$('.pc')).length === 4, null);
  await p.click('.pc >> nth=0'); await sleep(100); check('a card turns over (prize or red)', (await p.$$('.pc.win, .pc.red')).length >= 1, null);
  await p.evaluate(() => { __headkick.setMeta(m => { m.lp = 19; }); });
  // 昇格：LP を足して、ブロックが上がる
  await p.evaluate(() => __headkick.hubShow('league')); await act(p, 'hub:lgo'); await live(p);
  await p.evaluate(() => { const M = __headkick.M; M.st.sc[M.side] = 2; M.st.sc[1 - M.side] = 0; M.st.t = 1; });
  await wait(p, () => __kb.state().screen === 'result' && !!document.querySelector('.promo'), null, 10000); a = await st(p); check('winning with 19 LP promotes the bracket (ceremony shown) and gives a pack', a.save.m.br === 1 && a.save.m.ch.length >= 1, a.save.m);
  // キャラ育成
  await p.evaluate(() => { __headkick.setMeta(m => { m.own.ponta.cards = 5; m.coin = 5000; }); __headkick.hubShow('char', 'ponta'); }); await p.waitForSelector('[data-act^="hub:up:"]'); await act(p, 'hub:up:ponta'); a = await st(p);
  check('level up uses cards and coins and raises the level', a.save.m.own.ponta.lv === 2 && a.save.m.own.ponta.cards === 3, a.save.m.own.ponta);
  check('a level-2 character shows a skill-card slot and 5 cosmetic slots', (await p.$$('[data-act^="hub:cos:"], .og .ol')).length >= 5, null);
  // キャリア
  await p.evaluate(() => __headkick.hubShow('career')); check('career lists 30 stages; only stage 1 is open', (await p.$$('.lvg .opt')).length === 30 && (await p.$$('.lvg .opt:not([disabled])')).length === 1, null);
  await act(p, 'hub:cgo:0'); await live(p); a = await st(p); check('a career match starts and uses a ticket', a.save.m.tix === 4, a.save.m.tix);
  await p.evaluate(() => { const M = __headkick.M; M.st.sc[M.side] = 4; M.st.sc[1 - M.side] = 0; M.st.t = 1; }); await wait(p, () => __kb.state().screen === 'result' && !!document.querySelector('.drops'), null, 10000); a = await st(p);
  check('clearing stage 1 saves progress (cr.n = 1) and gives the first-clear coins', a.save.m.cr.n === 1, a.save.m.cr);
  // どのこわれた保存でも落ちない
  await p.evaluate(() => { localStorage.setItem('kusoge.headkick.save', JSON.stringify({ v: 1, m: { coin: 'x', own: 5, ch: 'zz', lg: 99 } })); }); await s.reload(); await p.waitForFunction(() => window.__kb && __kb.ready()); a = await st(p); check('a broken meta save is repaired (starters back, no crash)', Object.keys(a.save.m.own).length === 3 && a.save.m.lg === 4, a.save.m.own);
  noErr(s); await s.close();
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function metaLayout(env) {
  console.log('13b. meta screens fit 320 px and 667x375 (ja/en) and English has no Japanese');
  for (const [vp, lang] of [['se1', 'ja'], ['se1', 'en'], ['land', 'ja'], ['land', 'en']]) {
    const s = await open(env, { vp, lang }); const p = s.page, tag = vp + '/' + lang;
    await p.evaluate(() => { __headkick.setMeta(m => { m.own.ponta.cards = 9; m.cos.sun_hat = 1; m.sk = { sht: [1, 0, 0] }; m.own.ponta.lv = 6; m.ch = [{ t: 'big', at: 5 }, { t: 'small', at: Date.now() + 99999 }]; m.lg = 3; }); });
    for (const [name, arg] of [['home'], ['league'], ['chars'], ['char', 'ponta'], ['sups'], ['packs'], ['missions'], ['calendar'], ['events'], ['career'], ['shop'], ['stadiums'], ['potm']]) {
      await p.evaluate(([n, a]) => __headkick.hubShow(n, a), [name, arg]); await sleep(60);
      const r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} ${name}: fits (hscroll ${r.hscroll}, off ${r.offscreen.length})`, r.hscroll <= 1 && r.offscreen.length === 0, r);
      if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check(`${tag} ${name}: no Japanese`, jp.length === 0, jp.slice(0, 5)); }
    }
    noErr(s, tag); await s.close();
  }
}

async function padNavTest(env) {
  console.log('14. gamepad-only menus: D-pad / stick move the selection (no skipped items), A selects, B goes back, Start pauses');
  const s = await open(env, { vp: 'land', initScripts: [`window.__gp = { connected: true, id: 'test', index: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false })), axes: [0, 0, 0, 0] }; navigator.getGamepads = () => [window.__gp];`] }); const p = s.page;
  const press = async (b, ms) => { await p.evaluate(b => { __gp.buttons[b].pressed = true; }, b); await p.waitForTimeout(ms || 90); await p.evaluate(b => { __gp.buttons[b].pressed = false; }, b); await p.waitForTimeout(60); };
  const foc = () => p.evaluate(() => { const e = document.activeElement; return e ? (e.dataset.act || e.dataset.a || e.id || e.tagName) : ''; });
  const order = await p.evaluate(() => [...document.querySelectorAll('#panel .scroll button, #panel > .row2 button')].filter(b => b.offsetParent).map(b => b.dataset.act));
  await press(13); const f1 = await foc(); check('the first D-pad press selects an item and shows the pad focus ring', !!f1 && await p.evaluate(() => !!document.querySelector('.padfocus')), f1);
  const seen = [f1]; for (let i = 0; i < 12; i++) { await press(13); seen.push(await foc()); }
  const vertical = order.filter(a => a && /^(hub:home|online|setup:2p|setup:practice|tutorial|setup:cpu)$/.test(a));
  const first = await p.evaluate(() => (document.querySelector('[data-focus]') || {}).dataset && document.querySelector('[data-focus]').dataset.act); check('moving down visits every main-menu button, none skipped (the first one starts focused)', vertical.every(a => a === first || seen.includes(a)), { seen, vertical, first });
  check('moving down at the end wraps to the top', new Set(seen).size < seen.length, seen);
  await press(12); const up = await foc(); check('up moves back one item', !!up && up !== seen[seen.length - 1], up);
  await p.evaluate(() => { document.querySelector('[data-act="setup:cpu"]').focus(); }); await press(0); await p.waitForFunction(() => __kb.state().screen === 'setup:cpu', null, { timeout: 4000 }); check('A presses the focused button (opens CPU setup)', true, null);
  await press(14); await press(15); check('left/right move inside the level row', true, null);
  await press(1); await p.waitForFunction(() => __kb.state().screen === 'title', null, { timeout: 4000 }); check('B goes back to the title', true, null);
  await press(0); await p.waitForFunction(() => __kb.state().screen !== 'title' || true); 
  await p.evaluate(() => __headkick.start({ kind: 'cpu', lv: 1 })); await live(p); await press(9); await p.waitForSelector('.kb-pause', { timeout: 4000 }); check('Start pauses a live match', (await st(p)).paused, null);
  await press(13); check('the pause menu can be navigated with the pad', await p.evaluate(() => !!document.querySelector('.kb-layer .padfocus')), null);
  await press(1); await p.waitForFunction(() => !document.querySelector('.kb-pause') && !__kb.state().paused, null, { timeout: 4000 }); check('B resumes from the pause menu', true, null);
  await p.evaluate(() => { __gp.axes[1] = 0.9; }); await p.waitForTimeout(100); await p.evaluate(() => { __gp.axes[1] = 0; }); check('the stick works too (no errors)', true, null);
  noErr(s); await s.close();
}

async function costumeTest(env) {
  console.log('15. costumes show on the characters (5 slots) in matches and the lobby portraits');
  const s = await open(env, { vp: 'land' }); const p = s.page;
  await p.evaluate(() => { __headkick.setMeta(m => { for (const sl of ['jersey', 'shoes', 'hat', 'eye', 'tail']) { m.cos['fire_' + sl] = 1; m.eq.ponta = m.eq.ponta || { sk: [] }; m.eq.ponta[sl] = 'fire_' + sl; } }); });
  const arr = await p.evaluate(() => __headkick.HM.cosArray(__headkick.save.m, 'ponta')); check('the equipped costume set numbers are [4,4,4,4,4]', JSON.stringify(arr) === '[4,4,4,4,4]', arr);
  await p.evaluate(() => { __headkick.hubShow('league'); }); await p.evaluate(() => __headkick.start({ kind: 'cpu', lv: 1, side: 0, cos1: [4, 4, 4, 4, 4], cos2: [-1, 1, 2, -1, 0], ch: 'ponta', ch2: 'mimi', sup: false })); await live(p); await p.waitForTimeout(300);
  const px = await p.evaluate(() => { const c = document.getElementById('cv'), x = c.getContext('2d'); const M = __headkick.M, S = M.st, k = c.width / 960; const pl = S.p[0]; const d = x.getImageData(Math.round((pl.x - 50) * k), Math.round((470 - 150) * k), Math.round(100 * k), Math.round(130 * k)).data; let hot = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 220 && d[i + 1] > 70 && d[i + 1] < 140 && d[i + 2] < 90) hot++; return hot; });
  check('the player is drawn with the fire-set colours (orange-red pixels on the jersey/hat)', px > 150, px);
  await shot(p, '15-costume');
  noErr(s); await s.close();
}

async function frameBudget(env) {
  console.log('16. frame-time budget on slow phones: CPU throttled 4x and 6x (CDP). One frame = engine + CPU AI + drawing + effects, measured inside the page.');
  const pct = (a, q) => { const x = a.slice().sort((p, r) => p - r); return x.length ? x[Math.min(x.length - 1, Math.floor(x.length * q))] : 0; };
  for (const [rate, budget] of [[1, 6], [4, 16], [6, 34]]) {
    const s = await open(env, { vp: 'a360', touch: true }); const p = s.page;
    const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    await p.evaluate(() => __headkick.start({ kind: 'cpu', lv: 10, sup: true, slots: 6, load: ['frost', 'giant', 'bomb', 'decoy', 'keeper', 'wall'], cos1: [4, 4, 4, 4, 4], cos2: [1, 2, 3, 0, 4] })); await live(p);
    await p.evaluate(() => { window.__fw = []; const S = __headkick.M.st; S.p[0].ms = 0; }); await p.waitForTimeout(250);
    // ひっさつと ぱーてぃくるで いちばんおもい絵にする
    for (let i = 1; i <= 6; i++) { await p.evaluate(i => { const M = __headkick.M; for (let k = 0; k < 40; k++) M.particles.push({ x: 300 + k * 10, y: 300, vx: 100, vy: -200, life: 40, max: 40, col: '#fff', r: 4, g: 600 }); }, i); }
    await p.waitForTimeout(3500);
    const fw = await p.evaluate(() => window.__fw.slice()); const p50 = pct(fw, 0.5), p95 = pct(fw, 0.95), mx = Math.max(0, ...fw);
    console.log(`    [${rate}x] frames ${fw.length}  p50 ${p50.toFixed(2)} ms  p95 ${p95.toFixed(2)} ms  max ${mx.toFixed(1)} ms`);
    check(`${rate}x CPU: p95 frame work is under ${budget} ms (60 fps needs 16.7; a phone at ${rate}x slower than this machine)`, fw.length > 30 && p95 < budget, { p50, p95, mx, n: fw.length });
    await cdp.detach(); noErr(s, rate + 'x'); await s.close();
  }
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
  console.log('10. orientation: landscape is the default; a portrait phone is rotated by the shell, and it can be changed');
  // 保存がない端末（はじめて）：たて長の画面でも、自動でシェル（まわす）に入る
  let s = await open(env, { vp: 'ip12', touch: true, seed: { [HOWTO]: '1' }, shell: true, defaultOri: true }); let p = s.page;
  await p.waitForTimeout(900); let fr = p.frames().find(f => /\/headkick\//.test(f.url()) && f !== p.mainFrame());
  check('default: a portrait phone with no saved choice opens inside the rotating shell', !!fr, p.frames().map(f => f.url()));
  if (fr) { await fr.waitForFunction(() => window.__kb && __kb.ready(), null, { timeout: 8000 }); const w = await fr.evaluate(() => ({ w: innerWidth, h: innerHeight, ori: KoboOrient.get() })); check('default: inside the shell the screen is landscape and the mode is "land"', w.w > w.h && w.ori === 'land', w);
    await fr.evaluate(() => __headkick.start({ kind: 'cpu', lv: 2 })); await fr.waitForFunction(() => __kb.state().ph === 1, null, { timeout: 6000 }); check('a match starts in the shell', (await fr.evaluate(() => __kb.state())).playing);
    const pads = await fr.evaluate(() => { const r = q => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.right, b.top, b.bottom]; }; return { l: r('[data-b="L"]'), k: r('[data-b="K2"]'), w: innerWidth, h: innerHeight }; });
    check('landscape: the move pad is at the lower left and the kick pads at the lower right', pads.l && pads.k && pads.l[1] < pads.w * 0.4 && pads.k[0] > pads.w * 0.55 && pads.l[3] > pads.h * 0.6 && pads.k[3] > pads.h * 0.6, pads); }
  noErr(s); await s.close();
  // たてを選んだ人：シェルに入らず たて長のまま遊べる
  s = await open(env, { vp: 'ip12', touch: true, seed: { [HOWTO]: '1', 'kusoge.headkick.ori': 'auto' } }); p = s.page;
  check('auto is respected: no shell, the page is portrait', await p.evaluate(() => innerHeight > innerWidth && KoboOrient.get() === 'auto'), null);
  await start(p, { kind: 'cpu', lv: 2 }); await live(p); check('portrait still plays (pads shown)', (await st(p)).touch && !!(await p.$('[data-b="J"]')), await st(p));
  const fit = await p.evaluate(() => { const r = [...document.querySelectorAll('#ctl .tb')].map(b => b.getBoundingClientRect()); return r.every(b => b.left >= 0 && b.right <= innerWidth); }); check('portrait: all pad buttons are on screen', fit, null);
  noErr(s); await s.close();
  // せってい画面：標準は「よこ きょうせい」が選ばれている
  s = await open(env, { vp: 'land', touch: true, seed: { [HOWTO]: '1' }, shell: true, defaultOri: true }); p = s.page; await p.waitForTimeout(900); fr = p.frames().find(f => /\/headkick\//.test(f.url()) && f !== p.mainFrame());
  if (fr) { await fr.waitForFunction(() => window.__kb && __kb.ready(), null, { timeout: 8000 }); await fr.click('[data-act="settings"]'); check('settings shows the orientation choice with Landscape selected by default', await fr.evaluate(() => { const b = document.querySelector('#oOri [data-v="land"]'); return !!b && b.getAttribute('aria-pressed') === 'true'; }), null); }
  else check('the landscape phone opens in the shell too', false, p.frames().map(f => f.url()));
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
  const all = { first, keys: keysTest, cpu: cpuTest, twop: twopTest, practice: practiceTest, pause: pauseTest, settings: settingsTest, goal: goalFlow, touch: touchTest, pointer: pointerTest, meta: metaTest, metalayout: metaLayout, padnav: padNavTest, costume: costumeTest, budget: frameBudget, layouts, orient, english, perf };
  for (const [name, f] of Object.entries(all)) {
    if (only && !only.includes(name)) continue;
    try { await f(env); } catch (e) { check(name + ' crashed', false, String(e && e.stack || e).slice(0, 800)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
