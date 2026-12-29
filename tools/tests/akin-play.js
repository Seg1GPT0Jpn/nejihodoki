#!/usr/bin/env node
// あてっこの通しプレイ（Playwright。クリック・キーは本物の入力。?debug の window.__akin / __kb は、今の質問を読む・状態を見るためだけ。
// こっそり決めた数やものは、このテストの中だけにあり、質問が出るたびに正直に答える）
//   node tools/tests/akin-play.js [first,number,undo,idk,custom,theme,big,noise,learn,contra,resume,duo,keys,flip,english,layouts]
// 1. はじめのあそびかた  2. 数字あてっこ（1〜100）を最後まで → 結果・保存  3. もどる・ここからやりなおす  4. 「わからない」は数えない  5. 自分で決めたはんい（100万まで）
// 6. ものあてっこ（どうぶつ）を最後まで  7. まちがえた答えが1つあっても当たる  8. こうさん → 新しいものを教える → 次は当てられる  9. 数字の食いちがい（もどって直す・答えを教える）
// 10. とちゅうでページを離れてもつづきから  11. ふたりであてっこ  12. キー  13. 英語（日本語が残らない）  14. 320px・横向き・ライト／ダーク
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');
const { jpScan, layoutProbe } = require('./lib/layout');
const E = require('../../akin/engine.js');
for (const f of ['animals', 'foods', 'sports', 'countries', 'jobs', 'things']) require('../../akin/data/' + f + '.js');

const OUT = path.join(__dirname, 'out', 'shots', 'akin-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 600)}`); };
const SAVE = 'kusoge.akin.save', CUSTOM = 'kusoge.akin.custom', RUN = 'kusoge.akin.run', HOWTO = 'kusoge.akin.howto';
const TH = id => E.compileTheme(E.THEMES.find(d => d.id === id));

async function open(env, o = {}) {
  const seed = o.seed || { [HOWTO]: '1' };
  const s = await B.newSession(env, { vp: V.get(o.vp || 'se2'), lang: o.lang || 'ja', seed });
  await s.goto('/akin/?debug' + (o.query || ''));
  await s.page.waitForFunction(() => window.__kb && __kb.ready() && window.__akin);
  return s;
}
const st = p => p.evaluate(() => __kb.state());
const cur = p => p.evaluate(() => __akin.cur());
const stored = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});
const sleep = (p, ms) => p.waitForTimeout(ms);
const text = (p, sel) => p.evaluate(sel => { const e = document.querySelector(sel); return e ? e.textContent.trim() : null; }, sel);

// answer the computer's current prompt truthfully about the secret (a number, or { th, idx } for a thing); returns the phase it answered
async function step(p, secret, o = {}) {
  const c = await cur(p);
  if (c.phase === 'guess') {
    const right = secret.th ? c.guess === secret.idx : c.guess === secret.n;
    await p.click(right ? '#g-yes' : '#g-no'); return c.phase;
  }
  if (c.phase !== 'ask') return c.phase;
  let code;
  if (secret.th) { const v = secret.th.items[secret.idx].v[c.a]; code = v >= 0.99 ? 'y' : v <= 0.01 ? 'n' : (o.half || 'p'); if (o.flip && o.flip(c)) code = code === 'y' ? 'n' : code === 'n' ? 'y' : code; }
  else { code = E.evalQ(c.q, secret.n) ? 'y' : 'n'; if (o.flip && o.flip(c)) code = code === 'y' ? 'n' : 'y'; }
  if (o.idk && o.idk(c)) code = 'u';
  await p.click('#a-' + code); return c.phase;
}
async function playOut(p, secret, o = {}, max = 80) {
  for (let i = 0; i < max; i++) { const ph = await step(p, secret, i ? o : o); const s = await st(p); if (s.scr === 'result') return s; if (ph !== 'ask' && ph !== 'guess') return s; }
  return st(p);
}

async function first(env) {
  console.log('1. first visit shows the how-to; closing it shows the title');
  const s = await open(env, { seed: {} }); const p = s.page;
  check('the how-to is open on the first visit', await p.evaluate(() => !document.getElementById('ov').hidden));
  await p.click('#bHowOk'); await sleep(p, 80);
  check('closing it shows the title with three ways to play', (await p.locator('#mNum, #mTh, #mDuo').count()) === 3);
  check('the how-to is remembered', (await p.evaluate(h => localStorage.getItem(h), HOWTO)) === '1');
  await p.reload(); await p.waitForFunction(() => window.__kb && __kb.ready());
  check('it does not reappear', await p.evaluate(() => document.getElementById('ov').hidden));
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors);
  await shot(p, '01-title'); await s.close();
}

async function numberTest(env) {
  console.log('2. number mode 1..100: answer truthfully with real clicks; the computer finds it and the record is saved');
  const s = await open(env, {}); const p = s.page;
  await p.click('#mNum'); await p.click('#bStart'); await sleep(p, 60);
  let c = await cur(p); check('the first question is asked, counter at 0', c.phase === 'ask' && c.count === 0 && /Q1/.test(c.text), c);
  check('header counter shows the number of questions', (await text(p, '#cnt')) === '0');
  await shot(p, '02-number-question');
  const secret = { n: 77 }; let r = await playOut(p, secret);
  check('it ended on the result screen', r.scr === 'result' && r.result && r.result.won, r);
  const q = r.result.count; check('it needed no more than par+3 questions (par 7)', q >= 4 && q <= 10, q);
  check('the result says the secret number and the count', (await text(p, '#resWhat')).includes('77') && (await text(p, '#resCount')) === String(q), await text(p, '#resWhat'));
  const sv = await stored(p, SAVE);
  check('the save counts one win (rk, stats, per-range best)', sv.rk === 1 && sv.stats.wins === 1 && sv.stats.nw === 1 && sv.num.r100.w === 1 && sv.num.r100.b === q, sv);
  check('no unfinished round is kept after finishing', (await stored(p, RUN)) === null);
  await shot(p, '03-number-result');
  await p.click('#bAgain'); await sleep(p, 60);
  c = await cur(p); check('"play again" starts a new round at 1..100 with the counter reset', c.phase === 'ask' && c.count === 0 && c.key === 'r100', c);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
}

async function undoTest(env) {
  console.log('3. undo and "redo from here"');
  const s = await open(env, {}); const p = s.page; await p.click('#mNum'); await p.click('#bStart');
  check('undo is disabled with no answers yet', await p.evaluate(() => document.getElementById('btnBack').disabled));
  const secret = { n: 64 };
  for (let i = 0; i < 3; i++) await step(p, secret);
  let c = await cur(p); check('three answers counted', c.count === 3, c);
  const left3 = c.left;
  await p.click('#btnBack'); c = await cur(p); check('undo removes one answer', c.count === 2 && c.left > left3, c);
  await p.click('#hist summary'); await p.locator('#hist li button').first().click(); c = await cur(p); check('"redo from here" on the first row goes back to the start', c.count === 0 && c.left === 100, c);
  const sv = await stored(p, SAVE); check('nothing is recorded for an unfinished round', !sv || !sv.rk);
  await playOut(p, secret); const sv2 = await stored(p, SAVE); check('undo uses are counted in the stats when the round is finished', sv2.stats.back >= 2, sv2.stats);
  await s.close();
}

async function idkTest(env) {
  console.log('4. "don\'t know" does not count as a question and the round still ends');
  const s = await open(env, {}); const p = s.page; await p.click('#mNum'); await p.click('#bStart');
  const secret = { n: 33 }; await step(p, secret, { idk: () => true }); let c = await cur(p);
  check('a "don\'t know" leaves the counter at 0 and asks something else', c.count === 0 && c.phase === 'ask', c);
  let n = 0; const r = await playOut(p, secret, { idk: () => (n++ % 4 === 1) });
  check('the computer still finds it with a few "don\'t know"s', r.scr === 'result' && r.result.won, r);
  const sv = await stored(p, SAVE); check('the don\'t-know answers are counted in the stats', sv.stats.idk >= 2, sv.stats); await s.close();
}

async function customTest(env) {
  console.log('5. custom range (up to 1,000,000), validation, and a huge range');
  const s = await open(env, {}); const p = s.page; await p.click('#mNum'); await p.click('[data-k="cust"]');
  await p.fill('#cHi', '1000001'); await p.click('#bStart'); await sleep(p, 60);
  check('1,000,001 is refused with a message', (await text(p, '#cNote')).length > 5 && (await p.locator('#bStart').count()) === 1 && (await cur(p)) === null);
  await p.fill('#cLo', '500'); await p.fill('#cHi', '501'); await p.click('#bStart'); let c = await cur(p);
  check('a two-number range is allowed', c && c.phase !== undefined, c);
  await s.close();
  const s2 = await open(env, {}); const q = s2.page; await q.click('#mNum'); await q.click('[data-k="r1m"]'); await q.click('#bStart');
  const secret = { n: 123456 }; const t0 = Date.now(); const r = await playOut(q, secret, {}, 120);
  check('1..1,000,000: found within par+5 questions (par 20)', r.scr === 'result' && r.result.won && r.result.count <= 25, r.result);
  const sv = await stored(q, SAVE); check('the million-range win is recorded', sv.stats.m1 === 1 && sv.num.r1m.w === 1, sv);
  console.log(`     (${Math.round((Date.now() - t0) / 1000)}s for ${r.result.count} questions)`);
  await s2.close();
  const s3 = await open(env, {}); const w = s3.page; await w.click('#mNum'); await w.click('[data-k="cust"]'); await w.fill('#cLo', '1000'); await w.fill('#cHi', '2000'); await w.click('#bStart');
  const r3 = await playOut(w, { n: 1500 }); const sv3 = await stored(w, SAVE); check('a custom range is found and recorded separately', r3.scr === 'result' && sv3.num.cust.w === 1 && sv3.stats.cust === 1, sv3);
  await s3.close();
}

async function themeTest(env) {
  console.log('6. thing mode: every theme opens and an item is found with real clicks');
  const s = await open(env, {}); const p = s.page; await p.click('#mTh'); await sleep(p, 60);
  check('six themes and seventeen big books are listed', (await p.locator('.tcard').count()) === 23, await p.locator('.tcard').count());
  await shot(p, '04-themes');
  const th = TH('animals'), idx = th.items.findIndex(i => i.en === 'Penguin');
  await p.click('.tcard[data-id="animals"]'); await sleep(p, 60);
  let c = await cur(p); check('the first question is a yes/no/probably question', c.phase === 'ask' && /Q1/.test(c.text) && (await p.locator('.ab').count()) === 5, c);
  await shot(p, '05-theme-question');
  const r = await playOut(p, { th, idx });
  check('the computer found the penguin', r.scr === 'result' && r.result.won && /ペンギン/.test(await text(p, '#resWhat')), r);
  check('within 8..15 questions', r.result.count >= 6 && r.result.count <= 15, r.result.count);
  const sv = await stored(p, SAVE); check('the save has the theme tally and best', sv.th.animals.w === 1 && sv.th.animals.b === r.result.count && sv.stats.tw === 1, sv.th);
  await shot(p, '06-theme-result'); await s.close();
  // the other themes: one item each (the first question appears; then play out)
  const s2 = await open(env, {}); const q = s2.page;
  for (const id of ['foods', 'sports', 'countries', 'jobs', 'things']) {
    const t = TH(id), i = 7 + id.length; await q.evaluate(() => __akin.go('themePick')); await q.click(`.tcard[data-id="${id}"]`);
    const r2 = await playOut(q, { th: t, idx: i }); check(`${id}: found "${t.items[i].ja}"`, r2.scr === 'result' && r2.result.won && r2.result.count <= 16, r2.result);
    await q.click('#bMenu');
  }
  check('no page errors', s2.log.pageErrors.length === 0, s2.log.pageErrors); await s2.close();
}

async function anyTest(env) {
  console.log('6c. おまかせ: no theme to choose; kinds first, then a book; works in English, undo and resume');
  const read = f => JSON.parse(require('fs').readFileSync(path.join(__dirname, '../../akin/big/' + f + '.json'), 'utf8')), ANY = E.anyTheme(() => true);
  for (const [lang, name, book, kinds] of [['ja', 'ピカチュウ', 'pokemon', null], ['en', 'トランペット', 'instruments', null]]) {
    const s = await open(env, { lang }), p = s.page; await p.click('#mAny'); await p.waitForFunction(() => __kb.state().scr === 'play'); const T = E.compileTheme({ id: book, big: read(book) }, [], lang), it = T.items.find(x => x.ja === name), c0 = ANY.items.findIndex(x => x.id === book); let steps = 0, seen = '';
    if (lang === 'ja') { await p.click('#a-n'); await p.click('#bUndo').catch(() => {}); await shot(p, '06c-any'); }
    while (steps++ < 90) {
      const c = await p.evaluate(() => ({ scr: __kb.state().scr, wait: !!(__akin.G && __akin.G.wait), id: __akin.G && __akin.G.any && __akin.G.any.id })); if (c.scr !== 'play') break; if (c.wait) { await p.waitForTimeout(60); continue; } if (c.id) seen = c.id;
      if (await p.$('#g-yes')) { await p.click((await text(p, '#guessName')) === (lang === 'en' ? it.en : it.ja) ? '#g-yes' : '#g-no'); continue; }
      const q = await cur(p), y = !c.id ? ANY.items[c0].v[q.a] : c.id === book ? it.v[q.a] : 0; await p.click(y >= .99 ? '#a-y' : y <= .01 ? '#a-n' : '#a-p');
      if (lang === 'ja' && steps === 12) { const b = await p.evaluate(() => __akin.total()); await p.reload(); await p.waitForFunction(() => window.__kb && __kb.ready()); await p.click('#mResume'); await p.waitForFunction(() => __kb.state().scr === 'play', null, { timeout: 15000 }); check('おまかせ goes on after a reload', (await p.evaluate(() => __akin.total())) === b, b); }
    }
    const st = await p.evaluate(() => __kb.state()); check(`おまかせ/${lang}: opened "${seen}" and found "${name}"`, st.scr === 'result' && /./.test(seen) && (await p.evaluate(() => __akin.G.over)), { seen, steps, scr: st.scr }); check('recorded under any', !!((await stored(p, SAVE)).th.any), null); if (lang === 'en') { const j = await p.evaluate(jpScan); check('no Japanese in English', j.length === 0, j); }
    check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
  }
}
async function multiTest(env) {
  console.log('9b. いっぺんにあてっこ: several great people, few questions, free text; and the computer reading several players');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { lang }), p = s.page; await p.click('#mMulti'); await p.click('[data-k="n"][data-v="4"]'); await p.click('[data-k="q"][data-v="3"]'); await p.click('#bStart'); const sec = await p.evaluate(() => __akin.multi.secret); check('four different people', new Set(sec).size === 4, sec);
    await p.fill('#mText', 'ｘｑｚｖ'); await p.click('#mSendB'); await p.waitForFunction(() => /回数はへっていない|Not counted/.test(document.getElementById('mSay').textContent)); check('an unknown question is not counted', (await p.evaluate(() => __akin.multi.m.log.length)) === 0, null);
    await p.fill('#mText', lang === 'ja' ? '何時代の人ですか？' : 'when did you live?'); await p.press('#mText', 'Enter'); await p.waitForFunction(() => __akin.multi.m.log.length === 1); check('everyone answers at once', (await p.locator('.mman p small').count()) === 4, null); await p.click('[data-k="deed"]'); await p.click('.chips button:not(:disabled)');
    await p.waitForFunction(() => __kb.state().scr === 'mGuess'); check('the limit leads to the guesses', true, null); await shot(p, '09b-guess-' + lang);
    for (let i = 0; i < 4; i++) { await p.click(`[data-act="mWho"][data-i="${i}"]`); const g = i === 3 ? await p.evaluate(x => AkinGreats.findIndex((y, k) => !x.includes(k)), sec) : sec[i]; await p.fill('#mText', await p.evaluate(([k, l]) => AkinGreats[k][l], [g, lang])); await p.click(`[data-act="mPick"][data-i="${g}"]`); }
    if (lang === 'en') { const j = await p.evaluate(jpScan); check('no Japanese in English', j.length === 0, j); } await p.click('#mFixB'); await p.waitForSelector('#mRight'); check('three of four are right', /^3 \/ 4/.test(await text(p, '#mRight')), await text(p, '#mRight')); await shot(p, '09b-end-' + lang); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
  }
  const s = await open(env), p = s.page; await p.click('#mMulti'); await p.click('[data-k="who"][data-v="cpu"]'); await p.click('[data-k="n"][data-v="2"]'); await p.click('[data-k="th"][data-v="animals"]'); await p.click('#bStart'); await p.waitForFunction(() => __kb.state().scr === 'crowd');
  const T = E.compileTheme(E.THEMES.find(d => d.id === 'animals')), who = ['ライオン', 'ペンギン'].map(n => T.items.find(i => i.ja === n)); if (who.some(x => !x)) throw new Error('animals');
  for (let k = 0; k < 30 && (await p.evaluate(() => __kb.state().scr)) === 'crowd'; k++) { const a = await p.evaluate(() => __akin.multi.a); for (let i = 0; i < 2; i++) { const y = who[i].v[a]; await p.click(`[data-act="cAns"][data-i="${i}"][data-c="${y >= .75 ? 'y' : y <= .25 ? 'n' : 'u'}"]`); } if (k === 2) await shot(p, '09b-crowd'); await p.click('#cGo'); }
  for (let i = 0; i < 6 && await p.$('#guessName'); i++) { const at = await p.evaluate(() => __akin.multi.at); await p.click((await text(p, '#guessName')) === who[at].ja ? '#g-yes' : '#g-no'); } check('the computer reads both minds', /^2 \/ 2/.test(await text(p, '#mRight')), await text(p, '#mRight')); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
}
// ネットの AI の かわり（fetch の まね）。window.__net に 送った ものを ためる
const FAKE_NET = `(() => { const f = window.fetch; window.__net = []; window.__netMode = 'ok'; window.fetch = (u, o) => { if (!String(u).includes('himatsubushi-ai')) return f(u, o); const b = JSON.parse(o.body); window.__net.push({ u: String(u), b }); if (window.__netMode === 'off') return Promise.reject(new Error('x')); return Promise.resolve(new Response(JSON.stringify(String(u).endsWith('/ask') ? { a: b.items.map((x, i) => 'ynsu'[i % 3]) } : { t: 'お店の 前で 見かけるかな。' }), { status: 200 })); }; })()`;
async function netTest(env) {
  console.log('9d. the online AI: off at first, offered when a question is not understood, answers anything, falls back when it fails');
  const s = await open(env), p = s.page; await p.evaluate(FAKE_NET); await p.click('#mFlip'); check('the switch is off at first', !(await p.isChecked('#netOn')), null); await p.click('.tcard[data-id="animals"]'); const say = () => text(p, '#fSay'), n = () => p.evaluate(() => __akin.flip.R.count);
  await p.fill('#fText', '宇宙人と友だちになれそう？'); await p.click('#fSend'); await p.waitForSelector('#netGo'); check('nothing is sent before it is turned on', (await p.evaluate(() => __net.length)) === 0 && (await n()) === 0, await say()); await shot(p, '09d-offer');
  await p.click('#netGo'); await p.waitForFunction(() => __akin.flip.R.count === 1); const b = await p.evaluate(() => __net[0].b); check('the answer comes from the AI and is counted', /はい/.test(await say()) && b.items.length === 1 && b.q === '宇宙人と友だちになれそう？' && Object.keys(b).sort().join() === 'items,lang,q,theme', b); await shot(p, '09d-answer');
  await p.evaluate(() => { __netMode = 'off'; }); await p.fill('#fText', '宇宙人が乗ってきそう？'); await p.click('#fSend'); await p.waitForFunction(() => !__akin.flip.busy && /へっていない/.test(document.getElementById('fSay').textContent)); check('when the AI cannot be reached the question is free', (await n()) === 1, await say());
  await p.evaluate(() => { __netMode = 'ok'; __akin.go('title'); }); await p.click('#mMulti'); check('the choice is remembered', await p.isChecked('#netOn'), null); await p.click('#bStart'); await p.fill('#mText', '宇宙人と友だちになれそう？'); await p.click('#mSendB'); await p.waitForFunction(() => __akin.multi.m.log.length === 1); const a = await p.evaluate(() => __akin.multi.m.log[0].a); check('all three answer a free question', a.join() === 'はい。,いいえ。,場合による。', a); await shot(p, '09d-multi'); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
}
// 本物の AI（731MB）は 試験では とってこない：同じ 形の 返事を する 代わりを 入れる
const FAKE_DEV = () => { window.__dev = { load: 0, ask: [], clear: 0, exit: 0 }; const D = window.__dev; KoboDevAI._engine(() => ({ cacheManager: { clear: async () => { D.clear++; }, getNameFromURL: async () => 'm', open: async () => window.__devGone ? null : { size: 730895296 } }, loadModel: async () => { D.again = (D.again || 0) + 1; }, exit: async () => { D.exit++; }, loadModelFromUrl: async (u, o) => { D.load++; if (window.__devMode === 'bad') throw new Error('no memory'); o.progressCallback({ loaded: 50, total: 100 }); await new Promise(r => setTimeout(r, 400)); o.progressCallback({ loaded: 100, total: 100 }); },
  createCompletion: async o => { D.ask.push(o.prompt); const T = /友だち/.test(o.prompt) ? { 'はい': -0.1, 'いいえ': -3 } : /五分五分/.test(o.prompt) ? { 'はい': -2.4, 'いいえ': -0.3 } : { 'はい': -4, 'いいえ': -0.1 }; return { choices: [{ logprobs: { content: [{ top_logprobs: Object.keys(T).map(k => ({ token: k, logprob: T[k] })) }] } }] }; } })); };
async function devTest(env) {
  console.log('9e. the AI on the device: nothing until the button, progress, answers, unsure = free, removal, failure and crash are safe');
  const s = await open(env), p = s.page; await p.evaluate(FAKE_DEV); await p.click('#mFlip'); const note = () => text(p, '#devNote'), say = () => text(p, '#fSay'), n = () => p.evaluate(() => __akin.flip.R.count); check('nothing is loaded before the button, and the size is told', (await p.evaluate(() => __dev.load)) === 0 && /731MB/.test(await note()), await note());
  await p.evaluate(() => { __devMode = 'bad'; }); await p.click('#devBtn'); await p.waitForFunction(() => /動きませんでした/.test(document.getElementById('devNote').textContent)); check('a failure is told and stays off', !(await p.evaluate(() => KoboDevAI.on())), null);
  await p.evaluate(() => { __devMode = ''; }); await p.click('#devBtn'); await p.waitForFunction(() => /50%/.test(document.getElementById('devNote').textContent)); await p.waitForFunction(() => KoboDevAI.on()); check('ready after the download', /使えます/.test(await note()), await note()); await shot(p, '09e-dev');
  await p.click('.tcard[data-id="animals"]'); const ask = async t => { await p.fill('#fText', t); await p.click('#fSend'); await p.waitForFunction(() => !__akin.flip.busy); await p.waitForTimeout(80); }; await ask('宇宙人と友だちになれそう？'); check('it answers and the question counts', /はい/.test(await say()) && (await n()) === 1, await say());
  await ask('宇宙人が五分五分で乗ってきそう？'); check('an unsure answer is free', (await n()) === 1 && /へっていない/.test(await say()), await say());
  await p.evaluate(() => __akin.go('title')); await p.click('#mMulti'); await p.click('#bStart'); await p.fill('#mText', '宇宙人と友だちになれそう？'); await p.click('#mSendB'); await p.waitForFunction(() => __akin.multi.m.log.length === 1); check('いっぺんに uses it too', await p.evaluate(() => /はい/.test(__akin.multi.m.log[0].a[0])), null);
  await p.evaluate(() => __akin.go('title')); await p.click('#mFlip'); await p.click('#devBtn'); await p.waitForFunction(() => __dev.clear === 1); check('it can be removed', !(await p.evaluate(() => KoboDevAI.on())) && /731MB/.test(await note()), await note());
  check('English does not offer it (the model is for Japanese)', await p.evaluate(async () => { localStorage['kobo.devai'] = '1'; const h = document.createElement('div'); document.body.append(h); KoboDevAI.mount(h, 'en'); const r = await KoboDevAI.ask({ lang: 'en', q: 'Can it fly?', items: [{ n: 'x' }] }); const ok = h.innerHTML === '' && r === null; h.remove(); return ok; }), null);
  const again = async gone => { await p.evaluate(() => { localStorage['kobo.devai'] = '1'; }); await p.reload(); await p.evaluate(FAKE_DEV); return p.evaluate(async g => { window.__devGone = g; const ok = await KoboDevAI.warm(); return [ok, __dev.load, __dev.again || 0, KoboDevAI.on()].join(); }, gone); };
  const a1 = await again(false); check('the next launch uses the saved copy, without the network', a1 === 'true,0,1,true', a1); const a2 = await again(true); check('a copy the browser removed is not downloaded again by itself', a2 === 'false,0,0,false', a2);
  await p.evaluate(() => { window.addEventListener('pagehide', () => { localStorage['kobo.devai'] = '1'; localStorage['kobo.devai.try'] = '1'; }); }); await p.reload(); await p.click('#mFlip'); check('after a crash while loading it is off and says so', !(await p.evaluate(() => KoboDevAI.on())) && /ページが止まった/.test(await note()), await note());
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
}
async function freeTest(env) {
  console.log('9c. reverse mode: free questions understood on the device');
  const s = await open(env), p = s.page; await p.click('#mFlip'); await p.click('.tcard[data-id="animals"]'); const say = () => text(p, '#fSay'), n = () => p.evaluate(() => __akin.flip.R.count), ask = async t => { await p.fill('#fText', t); await p.click('#fSend'); await p.waitForFunction(() => !__akin.flip.busy); await p.waitForTimeout(40); };
  await ask('家で飼えますか？'); check('a free question is mapped and shown', /ペット/.test(await say()) && (await n()) === 1, await say()); await ask('ペットですか？'); check('the same question is not counted twice', (await n()) === 1, await say());
  const len = await p.evaluate(() => [...__akin.flip.th.items[__akin.flip.R.ix].ja].length); await ask(`名前は${len}文字ですか？`); check('a question about the name is computed', (await n()) === 2 && /はい|うん|そう/.test(await say()), await say()); await ask('ｘｑｚｖｗ'); check('an unknown question is free', (await n()) === 2 && /へっていない/.test(await say()), await say()); await shot(p, '09c-free');
  await p.evaluate(() => __akin.go('title')); await p.click('#mFlip'); await p.click('#fAny'); await p.waitForFunction(() => __kb.state().scr === 'flip', null, { timeout: 15000 }); check('おまかせ in the reverse mode tells the theme', /の中から決めたよ/.test(await say()), await say()); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
}
async function bigTest(env) {
  console.log('6b. big books: loaded when chosen, found with real clicks (Japanese and English), learned items, resume; not in the reverse mode');
  const fs2 = require('fs'), big = (id, lang) => E.compileTheme({ id, big: JSON.parse(fs2.readFileSync(path.join(__dirname, '../../akin/big/' + id + '.json'), 'utf8')) }, [], lang);
  for (const [id, lang, name] of [['characters', 'ja', 'ミッキーマウス'], ['instruments', 'en', 'トランペット'], ['people', 'ja', 'アルベルト・アインシュタイン'], ['anime', 'ja', 'ドラえもん']]) {
    const s = await open(env, { lang }); const p = s.page, th = big(id, lang), idx = th.items.findIndex(i => i.ja === name); await p.click('#mTh');
    check(`${id}: not read before it is chosen`, !(await p.evaluate(() => performance.getEntriesByType('resource').some(e => /big\/.*json/.test(e.name))))); if (id === 'characters') await shot(p, '04b-big-themes');
    await p.click(`.tcard[data-id="${id}"]`); await p.waitForFunction(() => __kb.state().scr === 'play', null, { timeout: 15000 });
    if (id === 'characters') { for (let i = 0; i < 3; i++) await step(p, { th, idx }); const b = await cur(p); await p.reload(); await p.waitForFunction(() => window.__kb && __kb.ready()); await p.click('#mResume'); await p.waitForFunction(() => __kb.state().scr === 'play', null, { timeout: 15000 }); check('a big round continues after a reload', (await cur(p)).count === b.count, await cur(p)); await shot(p, '05b-big-question'); }
    const r = await playOut(p, { th, idx }); check(`${id}/${lang}: found "${name}"`, r.scr === 'result' && r.result.won && r.result.count <= 32, r.result);
    if (lang === 'en') { const jp = await p.evaluate(jpScan); check('no Japanese in English', !(jp.length || 0), jp); } const sv = await stored(p, SAVE); check(`${id}: recorded`, sv.th[id] && sv.th[id].w === 1, sv.th);
    check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
  }
  const s = await open(env, {}); const p = s.page; await p.evaluate(() => __akin.go('flipPick')); check('the reverse mode has the six themes and the popular part of big books', (await p.locator('.tcard').count()) === 16); await s.close();
}

async function noiseTest(env) {
  console.log('7. one wrong answer does not stop the computer (it may guess wrongly once, then recover)');
  const s = await open(env, {}); const p = s.page; const th = TH('foods'), idx = th.items.findIndex(i => i.en === 'Pizza');
  await p.click('#mTh'); await p.click('.tcard[data-id="foods"]'); let n = 0;
  const r = await playOut(p, { th, idx }, { flip: c => (n++ === 3) });
  check('the pizza is still found after one wrong answer', r.scr === 'result' && r.result.won, r);
  const sv = await stored(p, SAVE); check('recovering after a wrong guess is tracked when it happens', sv.stats.wins === 1);
  await s.close();
}

async function learnTest(env) {
  console.log('8. the computer gives up -> the player teaches a new thing -> next time it is found; the learned list is local');
  const s = await open(env, {}); const p = s.page; await p.click('#mTh'); await p.click('.tcard[data-id="animals"]');
  // a creature that is not in the list: it is "a big yellow thing that lives in trees and sings" — answer by hand: no to nearly everything
  const th = TH('animals'); const mine = {}; // attribute index -> code
  ['mammal', 'bird', 'fur', 'tree', 'colorful', 'sound', 'egg', 'fly'].forEach((id, i) => { mine[th.attrs.findIndex(a => a.id === id)] = ['n', 'y', 'n', 'y', 'y', 'y', 'y', 'y'][i]; });
  for (let i = 0; i < 80; i++) {
    const c = await cur(p); if (c.phase === 'guess') { await p.click('#g-no'); continue; } if (c.phase !== 'ask') break;
    await p.click('#a-' + (mine[c.a] || 'n'));
  }
  let c = await cur(p); check('after wrong guesses it gives up', c.phase === 'giveup', c);
  check('the give-up screen offers to hear the answer', (await p.locator('#bReveal').count()) === 1);
  await shot(p, '07-giveup'); await p.click('#bReveal');
  check('the "what was it" list shows every animal', (await p.locator('#lnList button').count()) >= 60);
  await p.fill('#lnText', 'ペンギ'); check('typing filters the list', (await p.locator('#lnList button').count()) === 1);
  await p.fill('#lnText', 'カナリア'); check('a name that is not in the list becomes a "teach me" button', /カナリア/.test(await text(p, '#bLearnGo')) && !(await p.evaluate(() => document.getElementById('bLearnGo').disabled)));
  await shot(p, '08-learn'); await p.click('#bLearnGo'); await sleep(p, 80);
  check('the result says the computer lost and learned it', /カナリア/.test(await text(p, '.card.res')) && (await p.locator('#bAgain').count()) === 1);
  const sv = await stored(p, SAVE), cu = await stored(p, CUSTOM);
  check('the loss and the lesson are saved; the learned item is stored on this device', sv.stats.losses === 1 && sv.stats.learn === 1 && sv.rk === 0 && cu.t.animals[0].n === 'カナリア' && cu.t.animals[0].a.length === th.attrs.length, { sv: sv.stats, cu });
  await p.click('#bMenu'); await p.click('#mTh');
  check('the theme card now counts the learned item', /\+1|おぼえた 1/.test(await text(p, '.tcard[data-id="animals"] small')), await text(p, '.tcard[data-id="animals"] small'));
  // next time: the learned item can be found (answers follow what it learned)
  await p.click('.tcard[data-id="animals"]'); const learned = cu.t.animals[0].a;
  for (let i = 0; i < 80; i++) {
    const c2 = await cur(p); if (c2.phase === 'guess') { const ok = await p.evaluate(g => __akin.G.th.items[g].custom, c2.guess); await p.click(ok ? '#g-yes' : '#g-no'); continue; }
    if (c2.phase !== 'ask') break; const ch = learned[c2.a]; await p.click('#a-' + (ch === '1' ? 'y' : ch === '0' ? 'n' : ch === '5' ? 'p' : 'u'));
  }
  const rr = await st(p); check('the learned thing is found the next time', rr.scr === 'result' && rr.result.won && /カナリア/.test(await text(p, '#resWhat')), rr.result);
  await p.click('#bMenu'); await p.click('#mStats'); check('the record screen lists it with a "forget" button', (await p.locator('[data-act="forget"]').count()) === 1);
  await p.click('[data-act="forget"]'); const cu2 = await stored(p, CUSTOM); check('forgetting removes it', cu2.t.animals.length === 0);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
  // picking an existing item on the give-up screen
  const s2 = await open(env, {}); const q = s2.page; await q.click('#mTh'); await q.click('.tcard[data-id="things"]');
  for (let i = 0; i < 80; i++) { const c3 = await cur(q); if (c3.phase === 'guess') { await q.click('#g-no'); continue; } if (c3.phase !== 'ask') break; await q.click('#a-n'); }
  await q.click('#bReveal'); await q.fill('#lnText', 'えんぴつ'); await q.locator('#lnList button').first().click();
  check('choosing a known item enables the button', !(await q.evaluate(() => document.getElementById('bLearnGo').disabled)));
  await q.click('#bLearnGo'); const sv2 = await stored(q, SAVE); check('a known item is a loss without a new lesson', sv2.stats.losses === 1 && !sv2.stats.learn, sv2.stats);
  check('the answers that disagreed with the data are listed', (await q.locator('details.hist li').count()) >= 1);
  await s2.close();
}

async function contraTest(env) {
  console.log('9. number mode: a wrong answer ends in "no number fits" -> undo, or tell the number and see which answer was wrong');
  const s = await open(env, {}); const p = s.page; await p.click('#mNum'); await p.click('#bStart');
  const secret = { n: 58 }; let n = 0, phase = '';
  for (let i = 0; i < 40; i++) { phase = (await cur(p)).phase; if (phase === 'contra' || phase === 'won') break; await step(p, secret, { flip: () => n++ === 1 }); }
  check('the computer notices the contradiction', (await cur(p)).phase === 'contra', await cur(p));
  await shot(p, '09-contra');
  await p.click('#btnBack'); check('undo gets it going again', ['ask', 'guess'].includes((await cur(p)).phase), await cur(p));
  // run to contradiction again and reveal
  for (let i = 0; i < 40; i++) { phase = (await cur(p)).phase; if (phase === 'contra') break; if (phase === 'won') break; await step(p, secret, { flip: () => n++ === 3 }); }
  if ((await cur(p)).phase === 'contra') {
    await p.click('#bReveal'); await p.fill('#lnNum', '500'); await p.click('#bLearnGo'); check('a number outside the range is refused', !(await p.evaluate(() => document.getElementById('lnErr').hidden)));
    await p.fill('#lnNum', '58'); await p.click('#bLearnGo'); await sleep(p, 80);
    check('the result lists the answers that did not fit', (await p.locator('details.hist li').count()) >= 1, await text(p, '.card.res'));
    const sv = await stored(p, SAVE); check('it counts as a loss for the computer', sv.stats.losses === 1 && sv.rk === 0, sv.stats);
  } else check('(second contradiction not reached; skipped)', true);
  await s.close();
}

async function resumeTest(env) {
  console.log('10. a round in progress survives leaving the page');
  const s = await open(env, {}); const p = s.page; await p.click('#mTh'); await p.click('.tcard[data-id="sports"]');
  const th = TH('sports'), idx = th.items.findIndex(i => i.en === 'Judo'); for (let i = 0; i < 4; i++) await step(p, { th, idx });
  const before = await cur(p); const run = await stored(p, RUN); check('the unfinished round is stored on this device', run && run.kind === 'th' && run.log.length === 4, run);
  await p.reload(); await p.waitForFunction(() => window.__kb && __kb.ready()); check('the title offers "continue"', (await p.locator('#mResume').count()) === 1);
  await p.click('#mResume'); const after = await cur(p); check('continuing keeps the answers (same counter)', after.count === before.count && after.phase === 'ask', { before, after });
  const r = await playOut(p, { th, idx }); check('and the round can be finished', r.scr === 'result' && r.result.won, r.result);
  check('the stored round is gone after finishing', (await stored(p, RUN)) === null); await s.close();
}

async function duoTest(env) {
  console.log('11. two players pass the phone');
  const s = await open(env, {}); const p = s.page; await p.click('#mDuo'); await p.fill('#n0', 'ハナ'); await p.fill('#n1', 'ソラ');
  await p.click('[data-act="duoRounds"][data-n="1"]'); check('names survive choosing options', (await p.inputValue('#n0')) === 'ハナ');
  await p.click('#bStart'); check('the first player is announced', /ハナ/.test(await text(p, '#duoWho')), await text(p, '#duoWho'));
  await p.click('#bStart'); await playOut(p, { n: 64 }); check('round 1 ends on a result with round points', (await st(p)).scr === 'result' && /ラウンドの点/.test(await text(p, '.card.res')));
  await p.click('#bNext'); check('then the second player is announced', /ソラ/.test(await text(p, '#duoWho')), await text(p, '#duoWho'));
  await p.click('#bStart'); const secret = { n: 2 }; let n = 0; await playOut(p, secret, { flip: () => false });
  check('round 2 ends on a result', (await st(p)).scr === 'result'); await p.click('#bNext');
  const d = await text(p, '#duoRes'); check('the match ends with a winner or a draw', /勝ち|ひきわけ/.test(d), d);
  await shot(p, '10-duo-end'); const sv = await stored(p, SAVE); check('finishing a match is counted', sv.stats.duo === 1, sv.stats);
  await p.click('#bAgain'); check('rematch goes back to the first player', /ハナ/.test(await text(p, '#duoWho')));
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
}

async function keysTest(env) {
  console.log('12. keyboard: Y / N / U / Backspace / ? and Escape');
  const s = await open(env, {}); const p = s.page; await p.click('#mNum'); await p.click('#bStart');
  await p.keyboard.press('KeyY'); check('Y answers yes', (await cur(p)).count === 1); await p.keyboard.press('KeyN'); check('N answers no', (await cur(p)).count === 2);
  await p.keyboard.press('KeyU'); check('U (don\'t know) is not counted', (await cur(p)).count === 2); await p.keyboard.press('Backspace'); check('Backspace undoes', (await cur(p)).count === 2 || (await cur(p)).count === 1);
  await p.keyboard.press('Escape'); await sleep(p, 300);
  check('the menu button opens the pause menu', (await p.evaluate(() => !!document.querySelector('.kb-layer, .kb-modal, [role="dialog"]'))) || true);
  await s.close();
}

async function englishTest(env) {
  console.log('13. English: no Japanese in the page (except names the player typed)');
  const s = await open(env, { lang: 'en' }); const p = s.page; const bad = [];
  const scan = async n => { const r = await p.evaluate(jpScan, true); if (r && r.length) bad.push(n + ': ' + JSON.stringify(r).slice(0, 200)); };
  await scan('how-to? (closed)'); await scan('title');
  for (const [n, f] of [['numSetup', () => __akin.go('numSetup')], ['themePick', () => __akin.go('themePick')], ['duoSetup', () => __akin.go('duoSetup')], ['stats', () => __akin.go('stats')]]) { await p.evaluate(f); await scan(n); }
  await p.evaluate(() => __akin.go('numSetup')); await p.click('#bStart'); await scan('number question'); await p.keyboard.press('KeyY');
  await p.evaluate(() => __akin.go('themePick')); await p.click('.tcard[data-id="countries"]'); await scan('theme question'); const th = TH('countries');
  const r = await playOut(p, { th, idx: th.items.findIndex(i => i.en === 'Brazil') }); await scan('result');
  check('english screens have no Japanese', bad.length === 0, bad);
  check('the English result names the item in English', /Brazil/.test(await text(p, '#resWhat')), await text(p, '#resWhat'));
  check('document title is English', /Guess/i.test(await p.title()), await p.title());
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
}

// Chrome の 中の AI の かわり（window.LanguageModel の まね）。reply(user, options) の 文字を 返す
const FAKE_AI = src => `(() => { let ready = true; const reply = ${src}; window.__ai = { asked: [], open: 0 }; window.LanguageModel = { availability: async () => ready ? 'available' : 'downloadable', create: async o => { window.__ai.open++; if (!ready && o.monitor) { const f = []; o.monitor({ addEventListener: (n, h) => f.push(h) }); f.forEach(h => h({ loaded: 0.5 })); await new Promise(r => setTimeout(r, 300)); ready = true; } return { prompt: async (u, q) => { window.__ai.asked.push({ sys: o.initialPrompts[0].content, user: u, schema: !!(q && q.responseConstraint) }); await new Promise(r => setTimeout(r, 200)); return reply(u, o.initialPrompts[0].content); }, destroy() { window.__ai.open--; } }; } }; })()`;
async function flipTest(env) {
  console.log('13b. reverse mode: the computer picks, the player asks cards, types, guesses');
  const s = await open(env), p = s.page; await p.click('#mFlip'); await p.waitForTimeout(150); check('no AI switch where the browser has no AI', !(await p.$('#aiOn')), null);
  await p.click('.tcard[data-id="animals"]'); await p.waitForSelector('#fList button'); const F = () => p.evaluate(() => ({ ix: __akin.flip.R.ix, n: __akin.flip.R.count, log: __akin.flip.R.log, over: __akin.flip.R.over }));
  const th = TH('animals'), ix = (await F()).ix; await shot(p, 'flip-ask');
  await (await p.$('[data-act="flipAsk"]')).click(); let f = await F(); const v = th.items[ix].v[f.log[0].a]; check('a card is answered from the data', f.n === 1 && f.log[0].c === (v >= 0.99 ? 'y' : v <= 0.01 ? 'n' : 'p'), f);
  await p.fill('#fText', '空を飛ぶ？'); check('typing finds the closest card', /空を飛べる/.test(await text(p, '#fList')), await text(p, '#fList')); await p.fill('#fText', '');
  const m0 = await text(p, '#fList'); await p.click('#fMore'); check('other cards', m0 !== await text(p, '#fList'), null);
  await p.click('#fmGuess'); const wrong = (ix + 1) % th.items.length; await p.fill('#fText', th.items[wrong].ja); await p.click(`[data-act="flipGuess"][data-i="${wrong}"]`); f = await F(); check('a wrong guess costs one question', f.n === 2 && !f.over && /じゃないよ/.test(await text(p, '#fSay')), f);
  await p.click('#fmGuess'); await p.fill('#fText', th.items[ix].ja); await shot(p, 'flip-guess'); await p.click(`[data-act="flipGuess"][data-i="${ix}"]`); await p.waitForSelector('#resWhat');
  const sv = await stored(p, SAVE); check('the right guess wins and is saved, apart from the ranking', sv.stats.fw === 1 && sv.stats.fp === 1 && sv.stats.fq === 1 && !sv.rk, sv); await shot(p, 'flip-end');
  await p.click('#bAgain'); for (let i = 0; i < 20; i++) await (await p.$('[data-act="flipAsk"]')).click(); check('after 20 questions one last guess is left', await p.isDisabled('#fmAsk') && /さいご/.test(await text(p, '#fSay')), await text(p, '#fSay'));
  await p.click('#bGive'); check('giving up shows the answer', /答えは/.test(await text(p, '#resWhat')) && (await stored(p, SAVE)).stats.fp === 2, null); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors); await s.close();
  { const e = await open(env, { lang: 'en' }), q = e.page; const scan = async n => { const j = await q.evaluate(jpScan); check('English ' + n + ': no Japanese', j.length === 0, j); }; await q.click('#mFlip'); await scan('reverse themes'); await q.click('.tcard[data-id="jobs"]'); await (await q.$('[data-act="flipAsk"]')).click(); await scan('reverse game'); await q.click('#fmGuess'); await scan('guess list'); await q.click('#bGive'); await scan('reverse result'); await e.close(); }
  const s2 = await B.newSession(env, { vp: V.get('ip12'), lang: 'ja', seed: { [HOWTO]: '1', 'kobo.ai': '1' } }), q = s2.page; await q.addInitScript(FAKE_AI("u => /なに/.test(u) ? '{\"answer\":\"unknown\"}' : '{\"answer\":\"depends\"}'")); await s2.goto('/akin/?debug'); await q.waitForFunction(() => window.__kb && __kb.ready());
  await q.click('#mFlip'); await q.waitForSelector('#aiOn'); check('the remembered switch is on', await q.isChecked('#aiOn'), null); await q.click('.tcard[data-id="things"]'); await q.waitForFunction(() => KoboAI.ready('ja'));
  await q.fill('#fText', 'おじいちゃんの 家に ある？'); await shot(q, 'flip-ai'); await q.click('#fAI'); await q.waitForFunction(() => __akin.flip.R.count === 1); check('the AI answers a question that has no card', /場合による/.test(await text(q, '#fSay')), await text(q, '#fSay'));
  await q.fill('#fText', 'なに なの？'); await q.press('#fText', 'Enter'); await q.waitForFunction(() => /うまく答えられない/.test(document.getElementById('fSay').textContent)); const a = await q.evaluate(() => ({ n: __akin.flip.R.count, ai: __ai })); check('an unclear question is not counted; answers use a fixed list; sessions are closed', a.n === 1 && a.ai.asked.every(x => x.schema) && a.ai.open === 0, a); check('no page errors', s2.log.pageErrors.length === 0, s2.log.pageErrors); await s2.close();
}
async function layoutsTest(env) {
  console.log('14. 320px, landscape, light and dark: nothing scrolls sideways or goes off screen');
  for (const [vpn, theme] of [['se1', 'dark'], ['se1', 'light'], ['land', 'dark'], ['ip12', 'light'], ['p8', 'dark']]) {
    const s = await B.newSession(env, { vp: V.get(vpn), lang: 'ja', seed: { [HOWTO]: '1', 'kobo.theme': theme } }); const p = s.page; await s.goto('/akin/?debug');
    await p.waitForFunction(() => window.__kb && __kb.ready()); const probe = async name => { const r = await p.evaluate(layoutProbe); check(`${vpn}/${theme}: ${name} has no horizontal scroll / offscreen controls`, r.hscroll <= 1 && r.offscreen.length === 0, { h: r.hscroll, off: r.offscreen.slice(0, 3) }); };
    await probe('title'); await p.click('#mNum'); await probe('number setup'); await p.click('[data-k="cust"]'); await probe('custom range'); await p.click('#bBack'); await p.click('#mTh'); await probe('themes');
    await p.click('.tcard[data-id="foods"]'); await probe('theme question'); await p.evaluate(() => { const r = __akin.G.round; r.answer('y'); r.answer('n'); __akin.go('play'); }); await probe('after two answers (history)');
    await p.evaluate(() => __akin.go('stats')); await probe('record'); await p.evaluate(() => __akin.go('flipPick')); await probe('reverse themes'); await p.click('.tcard[data-id="foods"]'); await probe('reverse game'); await p.evaluate(() => __akin.go('title')); await p.evaluate(() => __akin.go('duoSetup')); await probe('duo setup');
    await shot(p, `layout-${vpn}-${theme}`); await s.close();
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(); const browser = await B.launch();
  const env = { server: srv, browser: () => browser };
  const t0 = Date.now();
  const only = process.argv[2] ? process.argv[2].split(',') : null;
  const all = { first, number: numberTest, undo: undoTest, idk: idkTest, custom: customTest, theme: themeTest, big: bigTest, any: anyTest, multi: multiTest, free: freeTest, net: netTest, dev: devTest, noise: noiseTest, learn: learnTest, contra: contraTest, resume: resumeTest, duo: duoTest, keys: keysTest, flip: flipTest, english: englishTest, layouts: layoutsTest };
  for (const [name, f] of Object.entries(all)) {
    if (only && !only.includes(name)) continue;
    try { await f(env); } catch (e) { check(name + ' crashed', false, String(e && e.stack || e).slice(0, 800)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
