'use strict';
// デバッグモード（オーナーだけ）：プロフィールの切り替え → 全クリア → ふつうに もどる。ふつうの記録が 1文字も かわらないこと。
//   BASE=http://localhost:8080/ node tools/tests/debugmode-play.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8080/', J = JSON.parse(fs.readFileSync(path.join(__dirname, '../../common/clear-saves.json'), 'utf8'));
let ok = 0, bad = 0; const t = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'ok   ' : 'FAIL ') + n + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); };
const REAL = { 'kobo.age': JSON.stringify({ v: 1, s: 'a', t: 1, p: null, c: 0 }), 'kobo.lang': 'ja', 'kobo.nick': 'ためし', 'kusoge.hop.save': '{"v":1,"lv":[1],"tut":1}', 'kusoge.hop.howto': '1', 'nejihodoki3d.maxLevel': '3' };
const cloud = owner => `window.KoboCloud={sync(){},onChange(f){f({user:{uid:'u'}})},mountLogin(){},login(){},logout(){},push(){return Promise.resolve()},pull(){},setNickname(){return Promise.resolve()},nickname:()=>'ためし',submitScores(){},loadRanks(){},me:()=>'u',ready:()=>Promise.resolve(true),user:()=>({uid:'u',isAnonymous:false,name:'x'}),isOwner:()=>${owner},ensureGuest(){},linkGoogle(){},isIdle:()=>true};`;
(async () => {
  const br = await chromium.launch(), errs = [];
  const open = async owner => { const c = await br.newContext({ viewport: { width: 420, height: 800 }, serviceWorkers: 'block' }); await c.route('**/common/cloud.js', r => r.fulfill({ contentType: 'text/javascript', body: cloud(owner) })); await c.route(u => /gstatic|googleapis|firebaseio/.test(u.host), r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(BASE + 'offline.html'); await p.evaluate(d => { for (const k in d) localStorage.setItem(k, d[k]); }, REAL); return { c, p }; };
  const other = await open(false); await other.p.goto(BASE + 'profile/'); await other.p.waitForTimeout(800); t('someone else sees no switch', await other.p.locator('#dbgBox').isHidden()); await other.c.close();
  const { p } = await open(true), raw = () => p.evaluate(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  await p.goto(BASE + 'profile/'); await p.locator('#dbgOn').waitFor(); const before = await raw();
  t('normal: no badge', await p.locator('#koboDbg').count() === 0);
  await Promise.all([p.waitForNavigation(), p.click('#dbgOn')]); await p.locator('#dbgOff').waitFor();
  t('debug: badge shown', await p.locator('#koboDbg').count() === 1); t('debug: delete is off', await p.locator('#delBtn').isDisabled());
  const sum = await p.locator('#achSum').textContent(), m = sum.match(/([\d,]+)\s*\/\s*([\d,]+)/); t('every achievement is there', m && m[1] === m[2], sum);
  const sv = await p.evaluate(() => ({ hop: JSON.parse(localStorage.getItem('kusoge.hop.save')), send: null })); t('hop is fully cleared', sv.hop.lv.length === 24 && sv.hop.lv.every(x => x === 255));
  t('nothing goes to the rankings', (await p.evaluate(() => window.KoboRank.submit('hop', 100))).reason === 'debug'); t('no public profile', (await p.evaluate(() => window.KoboAchievements.profile.publish({ force: true }))).reason === 'debug');
  t('account data cannot be erased from here', (await p.evaluate(() => window.KoboAccount.erase({ cloud: true }))).ok === false);
  await p.goto(BASE); await p.waitForTimeout(1500); t('hub: badge and no errors', await p.locator('#koboDbg').count() === 1 && !errs.length, errs);
  await p.goto(BASE + 'hop/'); await p.waitForTimeout(1500); t('hop opens cleared', !errs.length, errs); await p.goto(BASE + 'about/'); await p.evaluate(() => localStorage.setItem('kusoge.hop.save', '{"v":1,"lv":[3]}'));
  await p.goto(BASE + 'profile/'); await p.locator('#dbgFill').waitFor(); t('debug play is kept', await p.evaluate(() => /"lv":\[(3|1)/.test(localStorage.getItem('kusoge.hop.save'))));
  await Promise.all([p.waitForNavigation(), p.click('#dbgFill')]); await p.locator('#dbgOff').waitFor(); t('refill: cleared again', await p.evaluate(() => localStorage.getItem('kusoge.hop.save')) === J.data['kusoge.hop.save']);
  await Promise.all([p.waitForNavigation(), p.click('#dbgOff')]); await p.locator('#dbgOn').waitFor(); const after = await raw(), diff = [];
  for (const k of Object.keys(before)) if (before[k] !== after[k]) diff.push(k); for (const k of Object.keys(after)) if (!(k in before) && !/^kobodbg::|^kobo\.dbgv$/.test(k)) diff.push('+' + k);
  t('back to normal: the normal data did not change at all', !diff.length, diff); t('back to normal: no badge', await p.locator('#koboDbg').count() === 0); t('no page errors', !errs.length, errs);
  await br.close(); console.log('ok ' + ok + ' / fail ' + bad); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
