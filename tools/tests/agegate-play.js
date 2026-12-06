#!/usr/bin/env node
// 学年の申告（kobo.age）と「未成年はオン固定」の通しプレイ（Playwright。クリック・入力は本物）
//   node tools/tests/agegate-play.js [first,minor,adult,lock,change,en,layout]
// 1. first   はじめて（申告なし）：ハブにも、ゲームのページにも、ふさげないモーダルが出る（外を押す・Esc・Tab でも閉じない）。えらぶまで「きめる」は押せない
// 2. minor   小学生以下／中学生／高校生／こたえたくない：勉強ガードがオン固定（設定のスイッチが押せない）。ゲームのページで、時間が来るとクイズが出る（オプトインなしで）
// 3. adult   大学生・社会人：今までどおりオプトイン（オフのまま・スイッチが押せる・ハブで「使いますか？」）
// 4. lock    未成年：対戦中はお休みの画面を出さない。終わったら出る
// 5. change  未成年→大人は、ねがい→24時間まち→保護者の計算→やっと変わる（3回まちがうとやり直し）。大人→未成年はすぐ
// 6. en      英語：文言が英語。サイトのデータを消すともう一度聞く
// 7. layout  320px・390px：モーダルが画面の中・横スクロールなし・ボタン 44px 以上
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');

const OUT = path.join(__dirname, 'out', 'shots', 'agegate-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 500)}`); };
const wait = (p, f, arg, t) => p.waitForFunction(f, arg, { timeout: t || 12000 });
const stored = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
const GAME = '/reversi/?debug';
const ASKED = { 'kobo.sg': { v: 1, on: false, ask: { s: 'no', n: 0, t: 1 } } };

async function open(env, url, o = {}) {
  const s = await B.newSession(env, { vp: V.get(o.vp || 'ip12'), lang: o.lang || 'ja', seed: o.seed || {}, age: o.age, isMobile: !!o.touch, hasTouch: !!o.touch });
  await s.goto(url);
  return s;
}
const modalUp = p => p.evaluate(() => !!document.querySelector('[data-sg-layer="age"]') && !!document.getElementById('sg-age-ok'));
const age = p => stored(p, 'kobo.age');
async function pick(p, k) { await p.click('#sg-age-' + k); await p.click('#sg-age-ok'); await wait(p, () => !document.querySelector('[data-sg-layer="age"]')); }
async function openSettings(p) { await p.click('#setBtn'); await p.waitForSelector('.kb-set'); await (await p.$('.kb-set__row:has-text("勉強ガード"), .kb-set__row:has-text("Study guard")')).$('button').then(b => b.click()); await p.waitForSelector('#sg-sbody'); }

async function first(env) {
  console.log('1. first visit: an age question that cannot be skipped');
  for (const url of ['/?debug', GAME]) {
    const s = await open(env, url, { age: false }); const p = s.page;
    await p.waitForSelector('#sg-age-ok', { timeout: 10000 });
    check(url + ': the modal shows (5 options, 決める disabled)', (await modalUp(p)) && (await p.$$('.sg-ch[data-age]')).length === 5 && await p.isDisabled('#sg-age-ok'));
    const labels = await p.$$eval('.sg-ch[data-age]', b => b.map(x => x.textContent.trim()));
    check(url + ': options 小学生以下 / 中学生 / 高校生 / 大学生・社会人 / こたえたくない', ['小学生以下', '中学生', '高校生', '大学生・社会人', 'こたえたくない'].every(x => labels.includes(x)), labels);
    const note = await p.textContent('.sg-bd');
    check(url + ': it says honestly what happens (forced on for students, this device only, never sent, data clear asks again)', /オフにはできません/.test(note) && /どこにも送りません/.test(note) && /もう一度聞きます/.test(note), note.slice(0, 200));
    await shot(p, '01-' + (url === '/?debug' ? 'hub' : 'game'));
    await p.mouse.click(5, 5); await p.keyboard.press('Escape'); await p.keyboard.press('Tab'); await p.keyboard.press('Escape');
    check(url + ': tapping outside / Esc does not close it', await modalUp(p));
    check(url + ': nothing is stored yet', (await age(p)) === null);
    check(url + ': the page behind is inert (cannot be played)', await p.evaluate(() => [...document.body.children].filter(c => !c.classList.contains('sg-ov') && c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE').some(c => c.hasAttribute('inert'))));
    await s.reload(); await p.waitForSelector('#sg-age-ok', { timeout: 10000 });
    check(url + ': after a reload it asks again (nothing was decided)', await modalUp(p));
    await s.close();
  }
}

async function minor(env) {
  console.log('2. minor path: the guard is forced on and cannot be turned off');
  for (const [k, name] of [['e', '小学生以下'], ['j', '中学生'], ['h', '高校生'], ['n', 'こたえたくない']]) {
    const s = await open(env, '/?debug', { age: false }); const p = s.page; await p.waitForSelector('#sg-age-ok');
    await pick(p, k);
    const a = await age(p);
    check(name + ': saved on this device', a && a.s === k && a.v === 1 && a.t > 0, a);
    check(name + ': the guard is on (settings say on, platform says enabled)', await p.evaluate(() => __sg.settings().on === true && KoboPlatform.studyGuard.enabled() === true && KoboStudyGuard.enabled() === true));
    check(name + ': no "use the study guard?" question (already on)', !(await p.$('#sg-ask')));
    await openSettings(p);
    check(name + ': the on/off switch is locked on, with the reason', await p.evaluate(() => { const b = document.getElementById('sg-on'); return b.disabled && b.getAttribute('aria-checked') === 'true'; }) && /オフにできません/.test(await p.textContent('#sg-forced')));
    check(name + ': no test-period date, no "never rest" choice, interval choices are 3-15 min', !(await p.$('#sg-until')) && !(await p.$('#sg-thr [data-v="0"]')) && (await p.$$eval('#sg-min button', b => b.map(x => x.dataset.v))).join() === '3,5,10,15');
    check(name + ': the parent note is shown', (await p.textContent('#sg-parentnote')).includes('保護者'));
    check(name + ': the stage can be changed here (current shown)', (await p.textContent('#sg-agecur')).includes(name));
    if (k === 'j') await shot(p, '02-settings-minor');
    await s.close();
  }
  // 強制：保存された設定を「オフ」に書き換えても、読むときにオンになる
  let s = await open(env, '/?debug', { seed: { 'kobo.sg': { v: 1, on: false, ask: { s: 'no', n: 0, t: 1 } } }, age: 'j' }); let p = s.page;
  check('a saved "off" setting is overridden for a minor', await p.evaluate(() => __sg.settings().on === true));
  check('the guard script is loaded on the hub for a minor even though kobo.sg is off', await p.evaluate(() => !!window.KoboStudyGuard));
  await s.close();
  // ゲームのページ：オプトインなしで、時間が来るとクイズが出る
  s = await open(env, GAME, { age: 'j', seed: { 'kobo.sg': { v: 1, on: false, ask: { s: 'no', n: 0, t: 1 } } } }); p = s.page;
  await wait(p, () => window.__sg, null, 15000);
  await p.mouse.move(100, 200); await p.mouse.click(60, 300).catch(() => {});
  await p.evaluate(() => __sg.advance(9 * 60000)); await p.waitForTimeout(1500);
  check('9 min of play: no quiz yet (minor default is 10 min)', !(await p.evaluate(() => __sg.quiz())));
  await p.evaluate(() => __sg.advance(2 * 60000));
  await wait(p, () => __sg.quiz() && document.querySelector('#sg-ans'), null, 20000);
  check('10 min of play: the quiz appears on the game page without any opt-in', await p.evaluate(() => !!__sg.quiz()));
  await shot(p, '02-quiz-minor');
  // 問題は学年のはんいに：中学生なら中学の問題（JH）だけ
  const unit = await p.evaluate(() => { const q = document.querySelector('.sg-tags .sg-tag:nth-child(2)'); return q ? q.textContent : ''; });
  check('the quiz shows a question (unit tag present)', unit.length > 0, unit);
  await s.close();
  // 大人でないのに、データ上 kobo.age を書き換えても…は自己申告なので、ここでは「消すともう一度聞く」だけ確かめる
  s = await open(env, '/?debug', { age: 'h' }); p = s.page;
  await p.evaluate(() => localStorage.clear()); await s.reload(); await p.waitForSelector('#sg-age-ok', { timeout: 10000 });
  check('clearing the site data resets it (honest limit): the question comes back', await modalUp(p));
  await s.close();
}

async function adult(env) {
  console.log('3. adult path: still opt-in');
  let s = await open(env, '/?debug', { age: false }); let p = s.page; await p.waitForSelector('#sg-age-ok');
  await pick(p, 'a');
  check('大学生・社会人: saved', (await age(p)).s === 'a');
  check('the guard is off by default and not forced', await p.evaluate(() => __sg.settings().on === false && !KoboPlatform.studyGuard.enabled()));
  await p.waitForSelector('#sg-ask', { timeout: 8000 });
  check('the hub then asks the old opt-in question (はい / あとで / いいえ)', (await p.$$('#sg-ask button')).length === 3);
  await p.click('#sg-ask-no');
  await openSettings(p);
  check('the switch can be used and the date / never-rest choices exist', !(await p.isDisabled('#sg-on')) && !!(await p.$('#sg-until')) && !!(await p.$('#sg-thr [data-v="0"]')) && !(await p.$('#sg-forced')));
  await p.click('#sg-on');
  check('an adult can turn it on', (await stored(p, 'kobo.sg')).on === true);
  await p.click('#sg-on');
  check('and off again', (await stored(p, 'kobo.sg')).on === false);
  await s.close();
  s = await open(env, GAME, { age: 'a', seed: ASKED }); p = s.page;
  check('an adult who said no: studyguard.js is not even loaded on a game page', await p.evaluate(() => !window.KoboStudyGuard));
  await s.close();
}

async function lock(env) {
  console.log('4. the rest screen waits while an online match round is on');
  const s = await open(env, GAME, { age: 'j', seed: {} }); const p = s.page;
  await wait(p, () => window.__sg, null, 15000);
  await p.evaluate(() => { const r = __sg.run(); r.lockUntil = Date.now() + 600000; localStorage.setItem('kobo.sg.run', JSON.stringify(r)); KoboPlatform.emit('play_start', { mode: 'versus' }); __sg.tick(); });
  await p.waitForTimeout(2500);
  check('during a versus round the rest screen is not shown', !(await p.evaluate(() => __sg.locked())));
  await p.evaluate(() => { KoboPlatform.emit('play_end', { mode: 'versus', reason: 'clear' }); __sg.tick(); });
  await wait(p, () => __sg.locked(), null, 8000);
  check('after the round it appears (still resting)', await p.evaluate(() => __sg.locked()));
  await s.close();
}

async function change(env) {
  console.log('5. changing the stage');
  const H = 3600000;
  let s = await open(env, '/?debug', { age: 'h', seed: ASKED }); let p = s.page;
  await openSettings(p);
  await p.click('#sg-agepick [data-v="a"]');
  let a = await age(p);
  check('minor → adult: only a request is stored (24 h wait); the stage stays', a.s === 'h' && a.p && a.p.to === 'a', a);
  check('the screen says to come back in 24 hours', /24時間/.test(await p.textContent('#sg-agemsg')), await p.textContent('#sg-agemsg'));
  check('the guard is still forced on meanwhile', await p.evaluate(() => __sg.settings().on === true));
  await p.click('#sg-agepick [data-v="a"]');
  check('tapping again too early only says "wait"', /あと約\d+時間/.test(await p.textContent('#sg-agemsg')) && (await age(p)).s === 'h');
  await s.close();
  // 24時間たったあと：時計を進めて
  s = await open(env, '/?debug', { age: 'h', seed: Object.assign({ 'kobo.age': { v: 1, s: 'h', t: 1, p: { to: 'a', at: Date.now() - 25 * H, w: 0 }, c: 0 }, 'kobo.sg.skew': 0 }, ASKED) }); p = s.page;
  await openSettings(p);
  await p.click('#sg-agepick [data-v="a"]');
  await p.waitForSelector('#sg-ageans');
  const q = await p.evaluate(() => document.getElementById('sg-agecheck').textContent);
  const m = /(\d+) × (\d+)/.exec(q); check('a parent check question appears (a × b)', !!m, q);
  await p.fill('#sg-ageans', String(Number(m[1]) * Number(m[2]) + 1)); await p.click('#sg-ageok');
  check('a wrong answer is refused with the tries left', /あと2回/.test(await p.textContent('#sg-agemsg')) && (await age(p)).s === 'h', await p.textContent('#sg-agemsg'));
  await p.fill('#sg-ageans', String(Number(m[1]) * Number(m[2]))); await p.click('#sg-ageok');
  await wait(p, () => JSON.parse(localStorage.getItem('kobo.age')).s === 'a');
  a = await age(p); check('the right answer after the wait switches to adult; the guard becomes opt-in', a.s === 'a' && a.p === null && await p.evaluate(() => !document.getElementById('sg-on').disabled), a);
  await s.close();
  // 3回まちがい → やり直し
  s = await open(env, '/?debug', { age: 'j', seed: Object.assign({ 'kobo.age': { v: 1, s: 'j', t: 1, p: { to: 'a', at: Date.now() - 30 * H, w: 0 }, c: 0 } }, ASKED) }); p = s.page;
  await openSettings(p); await p.click('#sg-agepick [data-v="a"]'); await p.waitForSelector('#sg-ageans');
  for (let i = 0; i < 3; i++) { await p.fill('#sg-ageans', '1'); await p.click('#sg-ageok'); if (i < 2) await p.waitForSelector('#sg-ageans'); }
  await p.waitForTimeout(300); a = await age(p);
  check('three wrong answers restart the 24 h wait', a.s === 'j' && a.p && Date.now() - a.p.at < 5 * 60000, a);
  await s.close();
  // 大人 → 未成年はすぐ
  s = await open(env, '/?debug', { age: 'a', seed: ASKED }); p = s.page; await openSettings(p);
  await p.click('#sg-agepick [data-v="j"]'); await wait(p, () => JSON.parse(localStorage.getItem('kobo.age')).s === 'j');
  check('adult → minor is immediate and turns the guard on', await p.evaluate(() => __sg.settings().on === true && document.getElementById('sg-on').disabled));
  // 未成年どうし・「こたえたくない」にもすぐ
  await p.click('#sg-agepick [data-v="n"]'); await wait(p, () => JSON.parse(localStorage.getItem('kobo.age')).s === 'n');
  check('minor → "prefer not to say" is immediate', (await age(p)).s === 'n');
  await s.close();
}

async function en(env) {
  console.log('6. English');
  const s = await open(env, '/?debug', { age: false, lang: 'en' }); const p = s.page; await p.waitForSelector('#sg-age-ok');
  const txt = await p.textContent('.sg-panel');
  check('the modal is in English', /Which one are you/.test(txt) && /University \/ working adult/.test(txt) && /Prefer not to say/.test(txt) && /never sent anywhere/.test(txt) && !/小学生/.test(txt), txt.slice(0, 200));
  await shot(p, '06-en');
  await pick(p, 'j');
  await openSettings(p);
  check('English settings: locked switch note + stage section + parent note', /cannot be turned off/.test(await p.textContent('#sg-forced')) && /School stage/.test(await p.textContent('#sg-age')) && /For parents/.test(await p.textContent('#sg-parentnote')));
  await s.close();
}

async function layout(env) {
  console.log('7. layout');
  for (const vp of ['se1', 'ip12']) for (const lang of ['ja', 'en']) {
    const s = await open(env, GAME, { age: false, vp, lang, touch: true }); const p = s.page; await p.waitForSelector('#sg-age-ok');
    const r = await p.evaluate(() => { const pn = document.querySelector('.sg-panel').getBoundingClientRect(); return { l: pn.left, r: pn.right, t: pn.top, b: pn.bottom, w: innerWidth, h: innerHeight, hs: document.documentElement.scrollWidth > innerWidth + 1, btn: [...document.querySelectorAll('.sg-ch,#sg-age-ok')].every(b => b.getBoundingClientRect().height >= 43.5), body: (() => { const b = document.querySelector('.sg-bd'); return b.scrollHeight <= b.clientHeight + 1 || getComputedStyle(b).overflowY !== 'visible'; })() }; });
    check(`${vp}/${lang}: modal inside the screen, no horizontal scroll, buttons ≥ 44px, body scrolls if long`, r.l >= 0 && r.r <= r.w && r.t >= 0 && r.b <= r.h + 1 && !r.hs && r.btn && r.body, r);
    await p.click('#sg-age-j'); const ok = await p.isEnabled('#sg-age-ok'); check(`${vp}/${lang}: 決める becomes enabled after a pick`, ok);
    if (vp === 'se1') await shot(p, '07-' + vp + '-' + lang);
    await s.close();
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(); const browser = await B.launch(); const env = { server: srv, browser: () => browser };
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  for (const f of [first, minor, adult, lock, change, en, layout]) {
    if (only && !only.includes(f.name)) continue;
    try { await f(env); } catch (e) { check(f.name + ' crashed', false, String(e && e.stack || e).slice(0, 700)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)`);
  process.exit(fail ? 1 : 0);
})();
