#!/usr/bin/env node
// 学年の申告（kobo.age：クイズのむずかしさだけ）とテスト期間（kobo.sg.tp：期間の中と前の何日かはガードが外せない）の通しプレイ（Playwright。クリック・入力は本物）
//   node tools/tests/agegate-play.js [first,student,window,gate,lock,old,en,layout]
// 1. first   はじめて（申告なし）：ハブにもゲームのページにも、ふさげないモーダル（外・Esc・Tab で閉じない）。学年は何も強制しない旨が書いてある
// 2. student 学生（小学生以下・中学生・高校生）を選ぶと「テスト期間をおしえてね」（あとで、でもよい）。大人・こたえたくないには出ない。ガードはオプトインのまま
// 3. window  期間の中：ガードがオン固定・スイッチが押せない・間かくはきびしい方だけ・クイズが出る。期間の前：カウントダウン・自由に入れ切りできる
// 4. gate    ゆるめる変更（さくじょ）は、ねがい→24時間まち→保護者の計算（3回まちがうとまち直し）。きびしい変更（ついか）はすぐ
// 5. lock    期間の中でも、対戦中はお休みの画面を出さない。終わったら出る
// 6. old     前の版（学年で固定）の保存を、こわさない
// 7. en      英語
// 8. layout  320px・390px：モーダル・期間の入力・設定が画面の中・横スクロールなし・44px 以上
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
async function pick(p, k) { await p.click("#sg-age-" + k); await p.click("#sg-age-ok"); await wait(p, () => !document.querySelector('[data-sg-layer="age"]')); }
const H = 3600000, DAY = 86400000;
const tokyoKey = off => { const d = new Date(Date.now() + 9 * H + off * DAY); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }; // テストのブラウザは Asia/Tokyo
const period = (s, e, o) => Object.assign({ id: 'p1', n: '期末', s, e, lead: 7, wk: true, we: false }, o || {});
const TP = list => ({ 'kobo.sg.tp': { v: 1, list, hist: [], req: null } });
async function openSettings(p) { await p.click('#setBtn'); await p.waitForSelector('.kb-set'); await (await p.$('.kb-set__row:has-text("勉強ガード"), .kb-set__row:has-text("Study guard")')).$('button').then(b => b.click()); await p.waitForSelector('#sg-sbody'); }

async function first(env) {
  console.log('1. first visit: an age question that cannot be skipped, and it forces nothing');
  for (const url of ['/?debug', GAME]) {
    const s = await open(env, url, { age: false }); const p = s.page;
    await p.waitForSelector('#sg-age-ok', { timeout: 10000 });
    check(url + ': the modal shows (5 options, きめる disabled)', (await modalUp(p)) && (await p.$$('.sg-ch[data-age]')).length === 5 && await p.isDisabled('#sg-age-ok'));
    const labels = await p.$$eval('.sg-ch[data-age]', b => b.map(x => x.textContent.trim()));
    check(url + ': options 小学生以下 / 中学生 / 高校生 / 大学生・社会人 / こたえたくない', ['小学生以下', '中学生', '高校生', '大学生・社会人', 'こたえたくない'].every(x => labels.includes(x)), labels);
    const note = await p.textContent('.sg-bd');
    check(url + ': the text says the stage sets the quiz level, the guard is your choice (test period excepted), this device only, nothing sent, reset by clearing data', /むずかしさ/.test(note) && /自分で決められます/.test(note) && /テスト期間/.test(note) && /どこにも送りません/.test(note) && /もとにもどります/.test(note) && !/オフにはできません。/.test(note.replace(/（[^）]*）/g, '')), note.slice(0, 260));
    await shot(p, '01-' + (url === '/?debug' ? 'hub' : 'game'));
    await p.mouse.click(5, 5); await p.keyboard.press('Escape'); await p.keyboard.press('Tab'); await p.keyboard.press('Escape');
    check(url + ': tapping outside / Esc does not close it', await modalUp(p));
    check(url + ': nothing is stored yet', (await age(p)) === null);
    check(url + ': the page behind is inert', await p.evaluate(() => [...document.body.children].filter(c => !c.classList.contains('sg-ov') && c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE').some(c => c.hasAttribute('inert'))));
    await s.reload(); await p.waitForSelector('#sg-age-ok', { timeout: 10000 });
    check(url + ': after a reload it asks again', await modalUp(p));
    await s.close();
  }
}

async function student(env) {
  console.log('2. students are asked for the test period (they can say "later"); nobody is forced');
  for (const [k, name] of [['e', '小学生以下'], ['j', '中学生'], ['h', '高校生']]) {
    const s = await open(env, '/?debug', { age: false }); const p = s.page; await p.waitForSelector('#sg-age-ok');
    await pick(p, k).catch(async () => { await p.click('#sg-age-' + k); await p.click('#sg-age-ok'); });
    await p.waitForSelector('#sg-tpst', { timeout: 6000 });
    check(name + ': saved the stage and then the "テスト期間をおしえてね" step shows', (await age(p)).s === k && /テスト期間をおしえてね/.test(await p.textContent('#sg-tpst')));
    check(name + ': the step has name / start / end / lead (7) / weekend checkboxes (テストなし ON, お休み OFF) and 「あとで」', await p.evaluate(() => !!document.getElementById('sg-tsname') && document.getElementById('sg-tslead').value === '7' && document.getElementById('sg-tswk').checked && !document.getElementById('sg-tswe').checked && !!document.getElementById('sg-tslater')));
    if (k === 'j') {
      await p.click('#sg-tslater'); await p.waitForTimeout(300);
      check('あとで: closes, nothing registered, the guard is NOT forced for a junior-high student', !(await p.$('#sg-tpst')) && !(await stored(p, 'kobo.sg.tp')) && await p.evaluate(() => __sg.settings().on === false && !KoboPlatform.studyGuard.enabled()));
      check('the hub then asks the opt-in question (はい / あとで / いいえ)', (await p.$$('#sg-ask button')).length === 3);
    }
    if (k === 'h') {
      await p.fill('#sg-tsname', '期末'); await p.fill('#sg-tss', '2099-02-25'); await p.fill('#sg-tse', '2099-03-03'); await p.click('#sg-tssave');
      await p.waitForTimeout(300); const tp = await stored(p, 'kobo.sg.tp');
      check('とうろく: the period is saved on this device (2099-02-25..03-03, lead 7)', tp && tp.list.length === 1 && tp.list[0].s === 20990225 && tp.list[0].e === 20990303 && tp.list[0].lead === 7 && tp.list[0].n === '期末', tp);
      check('a future period does not force the guard now', await p.evaluate(() => __sg.settings().on === false));
    }
    if (k === 'e') { await p.fill('#sg-tss', '2099-03-05'); await p.fill('#sg-tse', '2099-03-01'); await p.click('#sg-tssave'); check('an end date before the start is refused with a message', /日づけ/.test(await p.textContent('#sg-tsmsg')) && !(await stored(p, 'kobo.sg.tp')), await p.textContent('#sg-tsmsg')); }
    await s.close();
  }
  for (const k of ['a', 'n']) {
    const s = await open(env, '/?debug', { age: false }); const p = s.page; await p.waitForSelector('#sg-age-ok'); await pick(p, k);
    await p.waitForTimeout(800);
    check((k === 'a' ? '大学生・社会人' : 'こたえたくない') + ': no test-period step, guard stays opt-in', !(await p.$('#sg-tpst')) && await p.evaluate(() => __sg.settings().on === false));
    if (k === 'a') { await p.waitForSelector('#sg-ask'); await openSettings(p); check('adult: the settings can still register a test period', !!(await p.$('#sg-tpadd')) && !(await p.isDisabled('#sg-on'))); }
    await s.close();
  }
  // 設定から、いつでも
  const s = await open(env, '/?debug', { age: 'j', seed: ASKED }); const p = s.page; await openSettings(p);
  check('settings: the 学年 section only sets the quiz level (changeable freely)', /むずかしさ/.test(await p.textContent('#sg-age')));
  await p.click('#sg-tpadd'); await p.fill('#sg-tpname', '中間'); await p.fill('#sg-tps', '2099-06-10'); await p.fill('#sg-tpe', '2099-06-14'); await p.fill('#sg-tplead', '5'); await p.click('#sg-tpsave');
  await p.waitForSelector('.sg-tprow');
  const tp = await stored(p, 'kobo.sg.tp'); check('settings: a period is added instantly (tightening) and shown in the list', tp.list.length === 1 && tp.list[0].lead === 5 && /中間/.test(await p.textContent('#sg-tplist')) && /6\/10〜6\/14/.test(await p.textContent('#sg-tplist')), tp);
  await p.click('#sg-agepick [data-v="h"]'); await wait(p, () => JSON.parse(localStorage.getItem('kobo.age')).s === 'h');
  check('changing the stage is free and forces nothing', await p.evaluate(() => __sg.settings().on === false));
  await s.close();
}

async function windowT(env) {
  console.log('3. inside the test period the guard cannot be turned off; before it there is a countdown');
  let s = await open(env, '/?debug', { age: 'h', seed: Object.assign({}, ASKED, TP([period(tokyoKey(5), tokyoKey(10))])) }); let p = s.page;   // 5日あとに始まる、7日前から → いま外せない
  check('lead-in days count: the period starts in 5 days (lead 7) → the guard is on now, though kobo.sg says off', await p.evaluate(() => __sg.settings().on === true && KoboPlatform.studyGuard.enabled() === true));
  await openSettings(p);
  check('the on/off switch is locked on with the reason; interval choices are 3/5/10/15; no auto-off date; no "never rest"', await p.evaluate(() => { const b = document.getElementById('sg-on'); return b.disabled && b.getAttribute('aria-checked') === 'true'; }) && /オフにできません/.test(await p.textContent('#sg-forced')) && (await p.$$eval('#sg-min button', b => b.map(x => x.dataset.v))).join() === '3,5,10,15' && !(await p.$('#sg-until')) && !(await p.$('#sg-thr [data-v="0"]')));
  check('the banner says it is a test period and the guard cannot be turned off', /いまはテスト期間のため、ガードはオフにできません/.test(await p.textContent('#sg-tpstat')), await p.textContent('#sg-tpstat'));
  await shot(p, '03-window'); await s.close();
  // 期間の前：カウントダウン・入れ切り自由
  s = await open(env, '/?debug', { age: 'j', seed: Object.assign({}, ASKED, TP([period(tokyoKey(20), tokyoKey(24))])) }); p = s.page;
  check('before the lead-in the guard is opt-in as ever', await p.evaluate(() => __sg.settings().on === false));
  await openSettings(p);
  const st = await p.textContent('#sg-tpstat'); const from = tokyoKey(13), m = Math.floor(from / 100) % 100 + '/' + from % 100;
  check('countdown: "あと 13日（' + m + 'からガードがつきます）"', st.includes('あと 13日') && st.includes(m + 'からガードがつきます'), st);
  check('the switch can be used and turned on and off; the settings are free', !(await p.isDisabled('#sg-on')) && !!(await p.$('#sg-until')) && !!(await p.$('#sg-thr [data-v="0"]')));
  await p.click('#sg-on'); check('turned on', (await stored(p, 'kobo.sg')).on === true); await p.click('#sg-on'); check('turned off again', (await stored(p, 'kobo.sg')).on === false);
  await s.close();
  // 土日はお休み：今日が土日なら外せない日にならない（先頭の準備の日）
  // 期間の中で、ゲームのページでクイズが出る（オプトインなし）
  s = await open(env, GAME, { age: 'j', seed: Object.assign({}, ASKED, TP([period(tokyoKey(-1), tokyoKey(3), { lead: 0 })])) }); p = s.page;
  await wait(p, () => window.__sg, null, 15000); await p.mouse.click(60, 300).catch(() => {});
  await p.evaluate(() => __sg.advance(9 * 60000)); await p.waitForTimeout(1200);
  check('9 min inside the period: no quiz yet (10 min is the default)', !(await p.evaluate(() => __sg.quiz())));
  await p.evaluate(() => __sg.advance(2 * 60000)); await wait(p, () => __sg.quiz() && document.querySelector('#sg-ans'), null, 20000);
  check('10 min of play inside the period: the quiz appears without any opt-in', await p.evaluate(() => !!__sg.quiz())); await shot(p, '03-quiz'); await s.close();
  // 終わったあと：自由にもどる。履歴にうつる
  s = await open(env, '/?debug', { age: 'j', seed: Object.assign({}, ASKED, TP([period(tokyoKey(-9), tokyoKey(-3), { lead: 0 })])) }); p = s.page;
  check('a finished period: the guard is free again', await p.evaluate(() => __sg.settings().on === false));
  await openSettings(p); const tp = await stored(p, 'kobo.sg.tp');
  check('it moves to the history (kept 30 days) and the list is empty', tp.list.length === 0 && tp.hist.length === 1 && /おわったテスト期間/.test(await p.textContent('#sg-tphist')), tp);
  await s.close();
}

async function gate(env) {
  console.log('4. loosening needs the 24 h gate; tightening is instant');
  const cur = period(tokyoKey(-1), tokyoKey(9), { lead: 7 });
  let s = await open(env, '/?debug', { age: 'h', seed: Object.assign({}, ASKED, TP([cur])) }); let p = s.page; await openSettings(p);
  await p.click('.sg-tprow [data-act="del"]'); await p.waitForTimeout(300);
  let tp = await stored(p, 'kobo.sg.tp');
  check('delete (loosening): only a request is stored, the period stays, the guard stays on', tp.list.length === 1 && tp.req && tp.req.next.length === 0 && await p.evaluate(() => __sg.settings().on === true), tp);
  check('the screen says to confirm after 24 hours', /24時間/.test(await p.textContent('#sg-tpmsg')) && /あと約\d+時間/.test(await p.textContent('#sg-tpreqmsg')), await p.textContent('#sg-tpmsg'));
  await p.click('.sg-tprow [data-act="edit"]'); await p.fill('#sg-tpe', tokyoKey(9) > 0 ? String(tokyoKey(12)).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3') : ''); await p.click('#sg-tpsave'); await p.waitForTimeout(300);
  tp = await stored(p, 'kobo.sg.tp');
  check('extending the end date (tightening) is instant; it also drops the old pending request', tp.list[0].e === tokyoKey(12) && tp.req === null, tp);
  await s.close();
  // 24時間たったねがい
  const nextEmpty = [];
  s = await open(env, '/?debug', { age: 'h', seed: Object.assign({}, ASKED, { 'kobo.sg.tp': { v: 1, list: [cur], hist: [], req: { at: Date.now() - 25 * H, w: 0, next: nextEmpty } } }) }); p = s.page; await openSettings(p);
  await p.waitForSelector('#sg-tpans'); const q = await p.evaluate(() => document.getElementById('sg-tpreq').textContent); const m = /(\d+) × (\d+)/.exec(q);
  check('after 24 h a parent check question appears (a × b)', !!m, q);
  await p.fill('#sg-tpans', String(Number(m[1]) * Number(m[2]) + 1)); await p.click('#sg-tpok'); await p.waitForSelector('#sg-tpans');
  check('a wrong answer is refused with the tries left, nothing changes', /あと2回/.test(await p.textContent('#sg-tpmsg')) && (await stored(p, 'kobo.sg.tp')).list.length === 1, await p.textContent('#sg-tpmsg'));
  await p.fill('#sg-tpans', String(Number(m[1]) * Number(m[2]))); await p.click('#sg-tpok'); await wait(p, () => JSON.parse(localStorage.getItem('kobo.sg.tp')).list.length === 0);
  tp = await stored(p, 'kobo.sg.tp'); check('the right answer confirms the change: the period is removed, the guard is free', tp.req === null && await p.evaluate(() => __sg.settings().on === false), tp);
  await s.close();
  // 3回まちがい
  s = await open(env, '/?debug', { age: 'h', seed: Object.assign({}, ASKED, { 'kobo.sg.tp': { v: 1, list: [cur], hist: [], req: { at: Date.now() - 30 * H, w: 0, next: [] } } }) }); p = s.page; await openSettings(p);
  for (let i = 0; i < 3; i++) { await p.waitForSelector('#sg-tpans'); await p.fill('#sg-tpans', '1'); await p.click('#sg-tpok'); await p.waitForTimeout(250); }
  tp = await stored(p, 'kobo.sg.tp'); check('three wrong answers restart the 24 h wait; the period stays', tp.list.length === 1 && tp.req && Date.now() - tp.req.at < 5 * 60000 && tp.req.w === 0, tp);
  await p.click('#sg-tpcancel'); check('the request can be cancelled', (await stored(p, 'kobo.sg.tp')).req === null);
  await s.close();
  // 過去の期間・遠い未来の期間：ゆるめも自由（過去）／ゆるめは待つ（未来）
  s = await open(env, '/?debug', { age: 'j', seed: Object.assign({}, ASKED, TP([period(tokyoKey(30), tokyoKey(33))])) }); p = s.page; await openSettings(p);
  await p.click('.sg-tprow [data-act="del"]'); await p.waitForTimeout(250);
  check('even a far-future period needs the gate to delete (its days are still ahead)', (await stored(p, 'kobo.sg.tp')).list.length === 1 && (await stored(p, 'kobo.sg.tp')).req);
  await s.close();
}

async function lock(env) {
  console.log('5. the rest screen waits while an online match round is on (also inside a test period)');
  const s = await open(env, GAME, { age: 'h', seed: Object.assign({}, ASKED, TP([period(tokyoKey(-1), tokyoKey(3), { lead: 0 })])) }); const p = s.page;
  await wait(p, () => window.__sg, null, 15000);
  await p.evaluate(() => { const r = __sg.run(); r.lockUntil = Date.now() + 600000; localStorage.setItem('kobo.sg.run', JSON.stringify(r)); KoboPlatform.emit('play_start', { mode: 'versus' }); __sg.tick(); });
  await p.waitForTimeout(2500);
  check('during a versus round the rest screen is not shown', !(await p.evaluate(() => __sg.locked())));
  await p.evaluate(() => { KoboPlatform.emit('play_end', { mode: 'versus', reason: 'clear' }); __sg.tick(); });
  await wait(p, () => __sg.locked(), null, 8000);
  check('after the round it appears (still resting)', await p.evaluate(() => __sg.locked()));
  await s.close();
}

async function old(env) {
  console.log('6. the previous release (guard forced by stage) does not break saves');
  const s = await open(env, '/?debug', { age: 'j', seed: { 'kobo.age': { v: 1, s: 'j', t: 1, p: { to: 'a', at: Date.now() - 3600000, w: 1 }, c: 2 }, 'kobo.sg': { v: 1, on: true, min: 10, q: 2, ask: { s: 'yes', n: 0, t: 1 } } } }); const p = s.page;
  check('a stored "on" setting simply stays on (it is now just the user\'s own setting)', await p.evaluate(() => __sg.settings().on === true && __sg.settings().min === 10));
  await openSettings(p);
  check('and it can be turned off now (no test period) — the old pending request is ignored', !(await p.isDisabled('#sg-on')));
  await p.click('#sg-on'); check('turned off', (await stored(p, 'kobo.sg')).on === false);
  check('the stage still reads fine', (await age(p)).s === 'j');
  await s.close();
}

async function en(env) {
  console.log('7. English');
  let s = await open(env, '/?debug', { age: false, lang: 'en' }); let p = s.page; await p.waitForSelector('#sg-age-ok');
  const txt = await p.textContent('.sg-panel');
  check('the modal is in English', /Which one are you/.test(txt) && /University \/ working adult/.test(txt) && /Prefer not to say/.test(txt) && /never sent anywhere/.test(txt) && !/小学生/.test(txt), txt.slice(0, 200));
  await shot(p, '07-en'); await p.click('#sg-age-h'); await p.click('#sg-age-ok'); await p.waitForSelector('#sg-tpst');
  check('the test-period step is in English with Later', /Tell us your test period/.test(await p.textContent('.sg-panel')) && /Later/.test(await p.textContent('#sg-tslater')) && !/テスト/.test(await p.textContent('.sg-panel')), (await p.textContent('.sg-panel')).slice(0, 200));
  await s.close();
  s = await open(env, '/?debug', { age: 'h', lang: 'en', seed: Object.assign({}, ASKED, TP([period(tokyoKey(2), tokyoKey(6))])) }); p = s.page; await openSettings(p);
  check('English settings: locked switch + banner + list + stage + honesty note', /cannot be turned off/.test(await p.textContent('#sg-forced')) && /test period/i.test(await p.textContent('#sg-tpstat')) && /from 7 days before/.test(await p.textContent('#sg-tplist')) && /School stage/.test(await p.textContent('#sg-age')) && /Clearing browser data resets it/.test(await p.textContent('#sg-tphonest')));
  await s.close();
  s = await open(env, '/?debug', { age: 'h', lang: 'en', seed: Object.assign({}, ASKED, TP([period(tokyoKey(20), tokyoKey(24))])) }); p = s.page; await openSettings(p);
  check('English countdown', /13 days until the test period/.test(await p.textContent('#sg-tpstat')), await p.textContent('#sg-tpstat'));
  await s.close();
}

async function layout(env) {
  console.log('8. layout');
  for (const vp of ['se1', 'ip12']) for (const lang of ['ja', 'en']) {
    let s = await open(env, GAME, { age: false, vp, lang, touch: true }); let p = s.page; await p.waitForSelector('#sg-age-ok');
    const box = () => p.evaluate(() => { const pn = document.querySelector('.sg-panel').getBoundingClientRect(); return { l: pn.left, r: pn.right, t: pn.top, b: pn.bottom, w: innerWidth, h: innerHeight, hs: document.documentElement.scrollWidth > innerWidth + 1, btn: [...document.querySelectorAll('.sg-panel button, .sg-panel input:not([type=checkbox])')].every(b => { const r = b.getBoundingClientRect(); return !r.width || r.height >= 43.5; }), inner: (() => { const b = document.querySelector('.sg-bd'); return b.scrollWidth <= b.clientWidth + 1; })() }; });
    let r = await box(); check(`${vp}/${lang}: age modal inside the screen, no sideways scroll, targets ≥ 44px`, r.l >= 0 && r.r <= r.w && r.t >= 0 && r.b <= r.h + 1 && !r.hs && r.btn && r.inner, r);
    await p.click('#sg-age-j'); await p.click('#sg-age-ok'); await p.waitForSelector('#sg-tpst');
    r = await box(); check(`${vp}/${lang}: test-period step fits, targets ≥ 44px, no sideways scroll`, r.l >= 0 && r.r <= r.w && r.b <= r.h + 1 && !r.hs && r.btn && r.inner, r);
    if (vp === 'se1') await shot(p, '08-step-' + vp + '-' + lang);
    await s.close();
    s = await open(env, '/?debug', { age: 'h', vp, lang, touch: true, seed: Object.assign({}, ASKED, TP([period(tokyoKey(2), tokyoKey(6)), period(tokyoKey(40), tokyoKey(44), { id: 'p2', n: '実力' })])) }); p = s.page; await openSettings(p);
    await p.click('#sg-tpadd'); await p.waitForSelector('#sg-tpform');
    r = await p.evaluate(() => { const bd = document.getElementById('sg-sbody'); const small = [...document.querySelectorAll('[data-sg-layer] button, [data-sg-layer] input:not([type=checkbox])')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map(e => (e.id || e.textContent).slice(0, 16)); return { hs: document.documentElement.scrollWidth > innerWidth + 1, inner: bd.scrollWidth - bd.clientWidth, small }; });
    check(`${vp}/${lang}: settings (locked, list, form) fit; targets ≥ 44px; no sideways scroll`, !r.hs && r.inner <= 1 && r.small.length === 0, r);
    if (vp === 'se1') await shot(p, '08-settings-' + vp + '-' + lang);
    await s.close();
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(); const browser = await B.launch(); const env = { server: srv, browser: () => browser };
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  for (const f of [first, student, windowT, gate, lock, old, en, layout]) {
    if (only && !only.includes(f === windowT ? 'window' : f.name)) continue;
    try { await f(env); } catch (e) { check(f.name + ' crashed', false, String(e && e.stack || e).slice(0, 700)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)`);
  process.exit(fail ? 1 : 0);
})();
