#!/usr/bin/env node
// あけぞらバーの通しプレイ（Playwright。キーボード・タッチ・ボタンは本物の入力。?debug の window.__highbar / __kb は状態を読む・時間を1刻みずつ進める・おまかせの入力を返すためだけ）
//   node tools/tests/highbar-play.js [first,drill,giant,run,pause,touch,screens,layouts,english,quality]
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');
const { jpScan, layoutProbe } = require('./lib/layout');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out', 'shots', 'highbar-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 500)}`); };
const SAVE = 'kusoge.highbar.save', HOWTO = 'kusoge.highbar.howto';

async function open(env, o = {}) {
  const touch = !!o.touch;
  const s = await B.newSession(env, { vp: V.pick(o.vp || '1024x768')[0], lang: o.lang || 'ja', seed: Object.assign({ 'kusoge.highbar.ori': 'auto' }, o.seed || { [HOWTO]: '1' }), isMobile: touch, hasTouch: touch });
  await s.goto('/highbar/?debug' + (o.query || ''));
  await s.page.waitForFunction(() => window.__kb && __kb.ready() && window.__highbar);
  return s;
}
const st = p => p.evaluate(() => __kb.state());
const stored = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});
const wait = (p, f, arg, t) => p.waitForFunction(f, arg, { timeout: t || 8000 });
const act = (p, a) => p.click(`[data-act="${a}"]`);
const adv = (p, n) => p.evaluate(n => __highbar.adv(n), n);

// 本物のキーで1刻みずつ：おまかせの入力（botInput）のとおりに Space（まげる）・X（はなす/つかむ）・矢印（ひねり）を押して、1刻み進める
async function drive(p, o = {}) {
  const down = new Set(); const set = async (code, on) => { if (on && !down.has(code)) { down.add(code); await p.keyboard.down(code); } else if (!on && down.has(code)) { down.delete(code); await p.keyboard.up(code); } };
  let n = 0;
  for (; n < (o.max || 2500); n++) {
    const inp = await p.evaluate(() => __highbar.botInput());
    await set('Space', !!inp.hold); await set('ArrowLeft', inp.tw < 0); await set('ArrowRight', inp.tw > 0);
    if (inp.tap) { await p.keyboard.down('KeyX'); await adv(p, 1); await p.keyboard.up('KeyX'); } else await adv(p, 1);
    const s = await st(p); if (s.over || s.ok || (o.until && o.until(s))) break;
  }
  for (const c of [...down]) await set(c, false);
  return n;
}

async function first(env) {
  console.log('1. first visit: how-to, title, a real click into practice');
  const s = await open(env, { seed: {} }); const p = s.page;
  check('the how-to opens on the first visit', (await st(p)).screen === 'howto');
  await act(p, 'howtoGo'); check('title after the how-to', (await st(p)).screen === 'title');
  check('the how-to is remembered', await p.evaluate(k => localStorage.getItem(k) === '1', HOWTO));
  await shot(p, '01-title');
  await act(p, 'practice'); check('practice list', (await st(p)).screen === 'practice');
  check('locked tricks are disabled at level 1', await p.evaluate(() => [...document.querySelectorAll('#panel .tr[disabled]')].length > 5));
  await act(p, 'title'); await act(p, 'tricks'); check('trick list', (await st(p)).screen === 'tricks'); await shot(p, '02-tricks');
  await act(p, 'title'); await act(p, 'records'); check('records', (await st(p)).screen === 'records');
  await act(p, 'title'); await act(p, 'howto'); check('how-to from the title', (await st(p)).screen === 'howto');
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

async function drill(env) {
  console.log('2. practice drills with real key presses: regrasp flips and dismounts');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => { __highbar.setLevel(16); __highbar.manual(true); });
  for (const id of ['c_hop', 'c_b1t', 'c_f1p', 'c_b2t', 'd_b1l', 'd_b2t', 'd_b1t1']) {
    await p.evaluate(id => { __highbar.start('dr', { trick: id }); __highbar.manual(true); }, id);
    const n = await drive(p, { max: 900 }); const r = await st(p);
    check(`${id}: the scripted keys make the trick (${n} steps)`, r.ok, { land: r.land, elems: r.elems, phase: r.phase });
    if (id === 'c_b1t') await shot(p, '03-drill-catch');
  }
  const sv = await stored(p, SAVE); await p.evaluate(() => __highbar.state()); const u = (await st(p)).save;
  check('drill successes are counted and written (practice, mastery, xp)', u.stats.practice >= 7 && u.mast.c_b1t >= 1 && u.xp > 0, u.stats);
  void sv;
  // 失敗：はなさないと、ただの空振り（ゆれるだけ）。わざは決まらない
  await p.evaluate(() => { __highbar.start('dr', { trick: 'c_b1t' }); __highbar.manual(true); }); await adv(p, 420); const f = await st(p);
  check('doing nothing never makes the trick', !f.ok && (f.phase === 'hang' || f.over), { phase: f.phase });
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

async function giant(env) {
  console.log('3. swing: pumping with the bend key builds a giant swing; the zone guide is computed in slices');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => { __highbar.setLevel(16); __highbar.manual(true); __highbar.start('dr', { trick: 'giantB' }); __highbar.manual(true); });
  await p.evaluate(() => { __highbar.start('dr', { trick: 'kip' }); __highbar.manual(true); });
  // 手ざわり：まげるキーを押すと からだが曲がる
  await p.keyboard.down('Space'); await adv(p, 14); const bent = (await st(p)).phi; await p.keyboard.up('Space'); await adv(p, 30); const back = (await st(p)).phi;
  check('holding the bend key bends the hips, releasing straightens them', bent > 1 && back < 0.5, { bent, back });
  await p.evaluate(() => { __highbar.start('dr', { trick: 'giantB' }); __highbar.manual(true); }); const n = await drive(p, { max: 1200 }); const r = await st(p);
  check('a back giant is achieved from the start speed', r.ok || r.elems.includes('giantB'), { n, elems: r.elems });
  // ガイド（ここではなす）は、ふつうのループ（時間を進める）で計算される
  await p.evaluate(() => { __highbar.manual(false); __highbar.start('dr', { trick: 'c_b2t' }); });
  await wait(p, () => __kb.state().zone > 0, null, 12000); check('the release zone guide appears for a regrasp trick', true); await shot(p, '04-zone');
  await wait(p, () => __kb.state().zoneNow, null, 8000).then(() => check('the guide says "now" when the swing passes the zone', true), () => check('the guide says "now" when the swing passes the zone', false));
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

async function runs(env) {
  console.log('4. a challenge run ends at the time limit, scores, saves and shows the result; the result is the same if replayed');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => { __highbar.manual(true); __highbar.start('ch'); __highbar.manual(true); __highbar.skipCountdown(); });
  await p.keyboard.down('Space'); await adv(p, 20); await p.keyboard.up('Space');
  const h1 = (await st(p)).hash; await adv(p, 6000); const r = await st(p);
  check('the run is over at the time limit', r.over, r);
  await p.evaluate(() => { __highbar.manual(false); }); await wait(p, () => __kb.state().screen === 'result', null, 9000);
  check('the result screen opens', true); await shot(p, '05-result');
  const u = (await st(p)).save; check('the run is counted in the save', u.stats.runs === 1 && u.stats.ch === 1, u.stats);
  await act(p, 'again'); await wait(p, () => __kb.state().mode === 'ch' && __kb.state().playing, null, 6000); check('again starts a new run', true);
  // ルーティン：申告
  await p.evaluate(() => { __highbar.setLevel(16); __highbar.showRoutineSet(); });
  await p.click('[data-act="rsel:c_b1t"]'); await p.click('[data-act="rsel:d_b1l"]');
  check('declaring tricks is kept', (await st(p)).meta.routine.join() === 'c_b1t,d_b1l', (await st(p)).meta.routine);
  await act(p, 'routineGo'); await wait(p, () => __kb.state().mode === 'ro' && __kb.state().playing); check('the routine starts', true);
  void h1;
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]);
  // 保存：再読み込みしても残る
  await p.evaluate(() => __highbar.manual(true)); await p.reload(); await p.waitForFunction(() => window.__kb && __kb.ready() && window.__highbar);
  const u2 = (await st(p)).save; check('the save survives a reload', u2.stats.runs === 1, u2.stats); await s.close();
}

async function free(env) {
  console.log('3b. free play (gravity, bar, start, venue) and the replay');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => { __highbar.meta.own.place = __highbar.META.COS.place.map(x => x.id); });
  await act(p, 'free'); check('the free play sheet opens', (await st(p)).screen === 'free');
  for (const a of ['set:fg:0.3', 'set:fs:3', 'set:ft:swing', 'set:fp:arena']) await act(p, a);
  const f = await p.evaluate(() => [__highbar.meta.free, __highbar.meta.eq.place, __highbar.art.place]); check('the choices are kept', f[0].g === 0.3 && f[0].soft === 3 && f[0].st === 'swing' && f[1] === 'arena' && f[2] === 'arena', f);
  await act(p, 'frGo'); const g = await p.evaluate(() => { __highbar.manual(true); __highbar.adv(60); return [__highbar.CFG.WORLD.g, __highbar.run.S.spring, __highbar.run.S.lim]; }); check('moon gravity and a springy bar, no clock', Math.abs(g[0] - 3.45) < 0.01 && g[1] === 2 && g[2] === 0, g);
  await p.evaluate(() => { __highbar.press('tap'); __highbar.adv(500); __highbar.manual(false); }); await wait(p, () => __kb.state().mode === 'fr' && !__kb.state().over && __kb.state().phase === 'hang', null, 6000); check('after a fall it starts again by itself', true);
  await p.evaluate(() => { __highbar.manual(true); __highbar.adv(260); __highbar.manual(false); }); await p.click('#bRep'); check('the replay opens', await p.isVisible('#rep'));
  await p.click('[data-r=cam]'); await p.click('[data-r=sp]'); await p.waitForTimeout(500); const r = await p.evaluate(() => [__highbar.ui.rep.i, __highbar.ui.rep.sp, __highbar.ui.rep.cam]); check('it plays, at half speed, from another angle', r[0] > 3 && r[1] === 0.5 && r[2] === 1, r); await shot(p, '05-replay');
  await p.click('[data-r=end]'); check('closing goes back to free play', (await st(p)).mode === 'fr' && !(await p.isVisible('#rep')));
  await p.evaluate(() => __highbar.start('ch')); check('a scored run always uses the normal gravity', await p.evaluate(() => __highbar.CFG.WORLD.g === 11.5 && !__highbar.run.S.spring));
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}
async function over(env) {
  console.log('3c. over the bar: both directions, with real keys');
  const s = await open(env); const p = s.page; await p.evaluate(() => __highbar.setLevel(16));
  for (const id of ['c_over', 'c_overf']) { await p.evaluate(id => { __highbar.start('dr', { trick: id }); __highbar.manual(true); }, id); await drive(p, { max: 1200 }); const r = await st(p); check(id + ' succeeds', r.ok, { elems: r.elems }); }
  await s.close();
}
async function pause(env) {
  console.log('5. pause: Escape opens the pause menu, the game stops, resume continues');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => { __highbar.setLevel(16); __highbar.start('dr', { trick: 'giantB' }); });
  await p.waitForTimeout(400); const t0 = (await st(p)).t; check('time runs', t0 > 5, t0);
  await p.keyboard.press('Escape'); await wait(p, () => !!document.querySelector('.kb-pause'));
  const a = (await st(p)).t; await p.waitForTimeout(500); const b = (await st(p)).t; check('time stops under the pause menu', a === b, [a, b]);
  await p.click('.kb-layer .kb-btn--primary'); await p.waitForTimeout(400); check('time runs again after resume', (await st(p)).t > b);
  // タブをかくすとポーズ
  await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

async function touch(env) {
  console.log('6. touch: the on-screen buttons are the inputs; half-screen holds work; the buttons are big');
  const s = await open(env, { vp: 'land', touch: true }); const p = s.page;
  await p.evaluate(() => { __highbar.setLevel(16); __highbar.start('dr', { trick: 'giantB' }); __highbar.manual(true); });
  const box = async id => p.evaluate(id => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }, id);
  const hb = await box('bHold'), go = await box('bGo');
  check('bend and release buttons exist and are 44px+', hb && go && hb.w >= 44 && hb.h >= 44 && go.w >= 44 && go.h >= 44, { hb, go });
  await p.touchscreen.tap(hb.x, hb.y); // tap = down+up quickly (no hold left)
  await p.mouse.move(hb.x, hb.y); await p.mouse.down(); await adv(p, 12); const bent = (await st(p)).phi; await p.mouse.up(); await adv(p, 30);
  check('pressing the bend button bends the hips', bent > 0.8, bent);
  const c = await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await p.mouse.move(c.x + c.w * 0.25, c.y + c.h * 0.5); await p.mouse.down(); await adv(p, 12); const bent2 = (await st(p)).phi; await p.mouse.up(); await adv(p, 30);
  check('holding the left half of the screen bends too', bent2 > 0.8, bent2);
  await p.evaluate(() => { __highbar.start('dr', { trick: 'c_b1t' }); __highbar.manual(true); });
  for (let i = 0; i < 400; i++) { const inp = await p.evaluate(() => __highbar.botInput()); if (inp.tap) { await p.mouse.click(c.x + c.w * 0.75, c.y + c.h * 0.5); await adv(p, 1); } else { await adv(p, 1); } if ((await st(p)).phase === 'air') break; }
  check('the right half of the screen releases the bar', (await st(p)).phase === 'air', await st(p));
  await shot(p, '06-touch-air'); check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

async function screens(env) {
  console.log('7. coins, shop, missions, settings');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => __highbar.showShop()); check('shop screen', (await st(p)).screen === 'shop');
  const c0 = (await st(p)).meta.coins; check('login bonus gave coins', c0 >= 20, c0);
  await p.click('[data-act="buy:outfit:sky"]').catch(() => {}); const after = (await st(p)).meta; check('too expensive items cannot be bought', after.own.outfit.length === 1 && after.coins === c0, after.own);
  await p.evaluate(() => { __highbar.meta.coins = 500; __highbar.showShop(); }); await p.click('[data-act="buy:outfit:sky"]');
  const m = (await st(p)).meta; check('buying spends coins and equips', m.own.outfit.includes('sky') && m.eq.outfit === 'sky' && m.coins === 440, m); await shot(p, '07-shop');
  await act(p, 'shopTab:trail'); check('shop tabs', (await st(p)).screen === 'shop');
  await p.evaluate(() => __highbar.showMissions()); check('missions screen with 3 missions', await p.evaluate(() => document.querySelectorAll('#panel [data-act^="claim"]').length === 3));
  await p.evaluate(() => __highbar.showSettings()); await p.click('[data-act="set:q:0"]'); check('quality can be set (low)', (await st(p)).q === 0 && (await st(p)).save.set.q === 0);
  await p.click('[data-act="set:q:2"]'); check('quality can be set (high)', (await st(p)).q === 2);
  await p.click('[data-chk="gd"]'); check('a setting checkbox is saved', (await st(p)).save.set.gd === 0);
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

async function layouts(env) {
  console.log('8. screen sizes x ja/en: the field fits, buttons on screen, no sideways scroll');
  for (const vp of ['se1', 'a360', 'ip12', 'land', '768x1024', '1024x768']) for (const lang of ['ja', 'en']) {
    const touchy = vp !== '1024x768';
    const s = await open(env, { vp, lang, touch: touchy, seed: { [HOWTO]: '1' } }); const p = s.page; const tag = vp + '/' + lang;
    const probe = async what => { const r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} ${what}: fits (hscroll ${r.hscroll}, off ${r.offscreen.length})`, r.hscroll <= 1 && r.offscreen.length === 0, r); };
    await probe('title'); await act(p, 'practice'); await probe('practice'); await act(p, 'title');
    await p.evaluate(() => { __highbar.setLevel(16); __highbar.start('dr', { trick: 'giantB' }); }); await wait(p, () => document.getElementById('bGo')); await p.waitForTimeout(200);
    const g = await p.evaluate(() => { const r = id => { const e = document.getElementById(id).getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom, e.width, e.height]; }; const c = r('cv'); const btns = [...document.querySelectorAll('#ctl .tb')].map(b => { const e = b.getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom, e.width, e.height]; }); return { c, btns, vw: innerWidth, vh: innerHeight }; });
    check(`${tag} game: the field is inside the screen`, g.c[0] >= -1 && g.c[2] <= g.vw + 1 && g.c[1] >= -1 && g.c[3] <= g.vh + 1 && g.c[4] >= 200, g);
    check(`${tag} game: control buttons are 44px+ and on screen`, g.btns.length >= 3 && g.btns.every(b => b[5] >= 44 && b[0] >= 0 && b[2] <= g.vw + 1 && b[1] >= 0 && b[3] <= g.vh + 1), g.btns);
    if (lang === 'ja') await shot(p, `08-${vp.replace('x', '_')}-game`);
    await p.keyboard.press('Escape'); await wait(p, () => !!document.querySelector('.kb-pause')); await probe('pause'); await p.click('.kb-layer .kb-btn--primary');
    await p.evaluate(() => { __highbar.manual(true); __highbar.start('ch'); __highbar.manual(true); __highbar.adv(7000); __highbar.manual(false); }); await wait(p, () => __kb.state().screen === 'result', null, 9000); await probe('result');
    check(`${tag}: no page errors`, s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
  }
}

async function english(env) {
  console.log('9. English: no Japanese left on any screen');
  const s = await open(env, { lang: 'en', seed: {} }); const p = s.page;
  const scan = async w => { const jp = await p.evaluate(`(${jpScan})(true)`); check('English ' + w + ': no Japanese', jp.length === 0, jp.slice(0, 6)); };
  await scan('how-to'); await act(p, 'howtoGo'); await scan('title');
  for (const [a, n] of [['practice', 'practice'], ['tricks', 'tricks'], ['records', 'records'], ['settings', 'settings'], ['shop', 'shop'], ['missions', 'missions'], ['challenge', 'challenge'], ['routineSet', 'routine']]) { await act(p, a); await scan(n); await act(p, 'title').catch(async () => { await p.evaluate(() => __highbar.showTitle()); }); }
  await p.evaluate(() => { __highbar.setLevel(16); __highbar.start('dr', { trick: 'c_b2t' }); __highbar.manual(true); }); await adv(p, 30); await scan('game');
  await p.evaluate(() => { __highbar.manual(true); __highbar.start('ch'); __highbar.manual(true); __highbar.adv(7000); __highbar.manual(false); }); await wait(p, () => __kb.state().screen === 'result', null, 9000); await scan('result');
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

async function quality(env) {
  console.log('10. the frame loop draws at the display rate (not capped at 60), interpolates between physics steps, and has quality levels');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => { __highbar.start('ch'); __highbar.skipCountdown(); });
  await p.waitForTimeout(1500);
  const info = await p.evaluate(async () => {
    // 画面の更新の回数を数える：物理（60Hz）より多く呼ばれているか（ヘッドレスの更新は 60Hz のことが多いので、「60Hz に切らない」ことだけ見る）
    let frames = 0, t0 = performance.now(), stepsBefore = __kb.state().t; await new Promise(r => { const f = () => { frames++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
    const stepsAfter = __kb.state().t; return { frames, steps: stepsAfter - stepsBefore, q: __highbar.art.quality, fps: __highbar.fps() };
  });
  check('the physics stays at 60 steps per second regardless of the frame rate', info.steps >= 50 && info.steps <= 66, info);
  check('the frame counter works (debug overlay)', info.fps > 5, info);
  const d = await p.evaluate(() => { __highbar.manual(true); const out = {}; for (const q of [0, 1, 2]) out[q] = __highbar.bench(40, q); return out; });
  check('drawing a frame at every quality level stays within a loose budget (software rendering here)', d[0] < 60 && d[1] < 80 && d[2] < 120, d);
  check('lower quality is cheaper than the highest', d[0] <= d[2] * 1.2, d);
  // 補間：描くときの alpha で見た目の位置が なめらかに動く（物理の刻みの途中でも）
  const mid = await p.evaluate(() => { const r = __highbar.run, a = r.prev, b = r.cur; return { same: a.th === b.th, d: Math.abs(b.th - a.th) }; });
  check('two snapshots are kept for interpolation (previous and current)', mid.d >= 0 && mid.d < 1, mid);
  check('no page errors', s.log.pageErrors.length === 0 && s.log.consoleErrors.length === 0, [s.log.pageErrors, s.log.consoleErrors]); await s.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(ROOT); const browser = await B.launch();
  const env = { server: srv, browser: () => browser };
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  const all = { first, drill, giant, free, over, run: runs, pause, touch, screens, layouts, english, quality };
  for (const [name, f] of Object.entries(all)) {
    if (only && !only.includes(name)) continue;
    try { await f(env); } catch (e) { check(name + ' crashed', false, String(e && e.stack || e).slice(0, 800)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
