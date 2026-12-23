#!/usr/bin/env node
// ずつきサッカーのオンライン1対1の通し（Playwright。本物のブラウザ2ページ ＋ Firebase エミュレーター ＋ hk/ のルール）。
//   node tools/tests/headkick-online-play.js [lobby,room,quick,link,cpu,forfeit,desync,keys,taps]
// ・ページは ?debug&netlat=…&netjit=…&netloss=… で、受け取る入力にわざと遅れ・ゆれ・取りこぼし（％）を入れる（片道）。&olsecs=… で試合を短くする（2ページに同じ値）
// ・入力は __hkBot（?debug の試験用）：いまの状態のコピーを CPU（ai.js）に聞く。keys だけは本物のキー
// ・見ること：2ページの最後の状態の指紋と勝者が同じ・60フレームごとの指紋が同じ・もう一度（左右のいれかえ）・ホストの設定が相手に届く・切断（不戦勝）・ずれ（desync）の検出・
//   「友だちが来ないとき」の CPU 戦・招待リンク（?room=）・ルールが拒否したことでエラーが出ていない
// ルールはリポジトリの database.rules.json の hk（エミュレーターに読み込ませる）。
'use strict';
const path = require('path');
const fs = require('fs');
const server = require('./lib/server');
const B = require('./lib/browser');
const { jpScan } = require('./lib/layout');
const { newPage } = require('./rules/clients');
const { mergedRules } = require('./rules/headkick-rules');

const OUT = path.join(__dirname, 'out', 'shots', 'headkick-online');
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info).slice(0, 700)}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const HOWTO = 'kusoge.headkick.howto';
let emu, T, srv, browser;

async function mk(nick, q, o = {}) {
  const p = await newPage(browser, { url: srv.url }, T, nick, o.vp || { width: 844, height: 390 });
  await p.ctx.addInitScript(([k, l]) => { try { localStorage.setItem(k, '1'); localStorage.setItem('kusoge.headkick.ori', 'auto'); if (l) localStorage.setItem('kobo.lang', l); } catch (e) {} }, [HOWTO, o.lang || 'ja']);
  await p.goto(srv.url + (o.path || '/headkick/?debug') + (q || ''));
  await p.waitForFunction(() => window.__kb && __kb.ready() && window.__headkick && __headkick.ON);
  return p;
}
const ons = p => p.evaluate(() => __headkick.ON.state());
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});
async function openOnline(p, nick) { await p.click('[data-act="online"]'); await p.waitForSelector('#ovOnline:not([hidden]) #olNick'); await p.fill('#olNick', nick); }
const bot = p => p.evaluate(() => { window.__hkBot = (st, me) => { const E = HeadkickEngine, c = E.clone(st); window.__ai = window.__ai || HeadkickAI.create(5, me, 7); return HeadkickAI.think(window.__ai, c); }; });
const waitPhase = (p, ph, ms) => p.waitForFunction(ph => __headkick.ON.state().phase === ph, ph, { timeout: ms || 30000 });
const RACE = /FIREBASE WARNING: set at \/hk\/rooms\/[^/]+\/in\/[^ ]+ failed: permission_denied/;
const noErr = (label, ...pages) => {
  const all = pages.flatMap(p => p.errs), race = all.filter(m => RACE.test(m)), e = all.filter(m => !RACE.test(m));
  check(label + ': no page errors / permission errors' + (race.length ? ' (besides ' + race.length + ' input write refused just as the room was removed)' : ''), !e.length && race.length <= 2, e.slice(0, 4));
};
const collect = p => p.evaluate(() => ({ s: __headkick.ON.state(), ck: __headkick.ON.checkpoints(), save: JSON.parse(localStorage.getItem('kusoge.headkick.save') || 'null') }));
function compare(label, A, Bc) {
  const ma = A.s.match, mb = Bc.s.match;
  check(label + ': both finished the same way', ma && mb && ma.done === mb.done && ma.result && mb.result && ma.result.why === mb.result.why, { a: ma && ma.result, b: mb && mb.result });
  check(label + ': same winner', ma.win === mb.win, { a: ma.win, b: mb.win });
  check(label + ': identical final state hash', ma.hash === mb.hash, { a: ma.hash, b: mb.hash });
  const common = Object.keys(A.ck).filter(f => f in Bc.ck), bad = common.filter(f => A.ck[f] !== Bc.ck[f]);
  check(label + ': every 60-frame checkpoint identical (' + common.length + ' compared)', common.length >= 3 && !bad.length, { common: common.length, bad: bad.slice(0, 5) });
}
const resultUp = (p, ms) => p.waitForFunction(() => __kb.state().screen === 'result', null, { timeout: ms || 90000 });

// 2ページを部屋でつなぐ（code: コードで／なし: クイックマッチ）
async function connect(label, q, o = {}) {
  const A = await mk('Aoi', q), Bp = await mk('Ben', q);
  await openOnline(A, 'Aoi'); await openOnline(Bp, 'Ben');
  let code = null;
  if (o.code) {
    await A.click('[data-a="make"]'); await A.waitForSelector('.olcode', { timeout: 30000 });
    code = (await A.textContent('.olcode')).trim(); check(label + ': the room shows a 6-digit code', /^\d{6}$/.test(code), code);
    check(label + ': the share link carries the code', /\?room=\d{6}$/.test((await ons(A)).link) && (await ons(A)).link.endsWith(code), (await ons(A)).link);
    await Bp.fill('#olCode', code); await Bp.click('[data-a="join"]');
  } else { await A.click('[data-a="quick"]'); await sleep(400); await Bp.click('[data-a="quick"]'); }
  await waitPhase(A, 'room', 40000); await waitPhase(Bp, 'room', 40000);
  await A.waitForFunction(() => Object.keys(__headkick.ON.state().seats).length === 2, null, { timeout: 20000 });
  await Bp.waitForFunction(() => Object.keys(__headkick.ON.state().seats).length === 2, null, { timeout: 20000 });
  const sa = await ons(A), sb = await ons(Bp);
  check(label + ': both are in the same room, exactly one is the host' + (o.code ? ' (the creator)' : ''), sa.rid && sa.rid === sb.rid && sa.host !== sb.host && (!o.code || sa.host), { a: sa.rid, b: sb.rid });
  return { A, Bp, sa, sb, code };
}
async function readyBoth(A, Bp) { await A.click('[data-a="ready"]'); await sleep(300); check('one ready is not enough to start', (await ons(A)).phase === 'room', null); await Bp.click('[data-a="ready"]'); }

async function lobby() {
  console.log('1. lobby: title button, nickname required, 320px ja/en');
  for (const lang of ['ja', 'en']) {
    const p = await mk('', '', { vp: { width: 320, height: 568 }, lang });
    check(lang + ': the title has the Online button', !!(await p.$('[data-act="online"]')), null);
    await p.click('[data-act="online"]'); await p.waitForSelector('#ovOnline:not([hidden]) #olNick');
    await p.fill('#olNick', ''); await p.click('[data-a="quick"]'); await sleep(200);
    check(lang + ': a nickname is required', /.+/.test(await p.textContent('.olerr')), await p.textContent('.olerr'));
    await p.fill('#olCode', '12'); await p.fill('#olNick', 'Aoi'); await p.click('[data-a="join"]'); await sleep(200);
    check(lang + ': the code must be 6 digits', /6/.test(await p.textContent('.olerr')), await p.textContent('.olerr'));
    const fit = await p.evaluate(() => { const r = document.querySelector('#ovOnline .panel').getBoundingClientRect(); return [r.left, r.right, innerWidth, document.documentElement.scrollWidth]; });
    check(lang + ': the lobby fits 320 px', fit[0] >= 0 && fit[1] <= fit[2] + 1 && fit[3] <= fit[2] + 1, fit);
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English lobby: no Japanese', jp.length === 0, jp.slice(0, 6)); }
    await shot(p, 'lobby-' + lang);
    await p.keyboard.press('Escape'); await p.waitForSelector('#ov:not([hidden])', { timeout: 5000 });
    check(lang + ': Escape goes back to the title', (await p.evaluate(() => __kb.state().screen)) === 'title', null);
    noErr('lobby ' + lang, p); await p.ctx.close();
  }
}

async function room() {
  console.log('2. room code, 90 ms one way, jitter 30, 4% of inputs dropped, 12 s match; settings, ready, rematch');
  const q = '&netlat=90&netjit=30&netloss=4&olsecs=12&netseed=11';
  const { A, Bp, sa, code } = await connect('room', q, { code: true });
  const HP = sa.host ? A : Bp, GP = sa.host ? Bp : A;
  await A.click('#olPick [data-id="goro"]'); await Bp.click('#olPick [data-id="hana"]');
  const both = () => { const s = __headkick.ON.state().seats; return s[0] && s[1] && [s[0].c, s[1].c].sort().join() === 'goro,hana'; };
  await A.waitForFunction(both, null, { timeout: 15000 }); await Bp.waitForFunction(both, null, { timeout: 15000 });
  check('room: character picks reach both pages', true, null);
  await HP.click('#olStages [data-id="5"]'); await HP.click('[data-a="len"][data-v="2"]'); await HP.click('[data-a="slots"][data-v="3"]');
  await GP.waitForFunction(() => { const c = __headkick.ON.state().cfg; return String(c.s) === '5' && c.l === 2 && c.k === 3; }, null, { timeout: 15000 });
  check('room: the host\'s stadium, length and slot choices reach the guest', true, null);
  check('room: the guest has no stadium buttons', !(await GP.$('#olStages')), null);
  await GP.click('#olSups [data-id="mud"]'); await sleep(300); const ld = (await ons(GP)).seats[(await ons(GP)).seat].ld; check('room: the guest\'s super picks are written to its seat', Array.isArray(ld) && ld.length >= 1, ld);
  await sleep(2500); await shot(A, 'room-host'); await shot(Bp, 'room-guest');
  await readyBoth(A, Bp);
  await waitPhase(A, 'play', 30000); await waitPhase(Bp, 'play', 30000);
  await Promise.all([bot(A), bot(Bp)]);
  const gA = (await ons(A)).go, gB = (await ons(Bp)).go;
  check('room: both pages got the same go (seed, stadium 5, 3 slots, 2 characters)', JSON.stringify(gA) === JSON.stringify(gB) && gA.g === 1 && gA.sg === 5 && gA.k === 3 && gA.c.length === 2, { gA, gB });
  check('room: the host is on the left, each character follows its player', gA.pl[0] === sa.uid && gA.c[0] === (await ons(A)).seats[0].c, gA);
  await A.waitForFunction(() => __headkick.M && __headkick.M.kind === 'online' && __headkick.ON.state().match.phase === 'play', null, { timeout: 20000 });
  await sleep(3000); await shot(A, 'match-A'); await shot(Bp, 'match-B');
  const hud = await A.evaluate(() => (document.getElementById('olHud') || {}).textContent || ''); check('room: the HUD shows ping', /ms/.test(hud), hud);
  await resultUp(A, 90000); await resultUp(Bp, 60000);
  const [ca, cb] = [await collect(A), await collect(Bp)]; compare('room', ca, cb);
  check('room: online results are counted as plays/wins only, no ranking points', ca.save.stats.op === 1 && ca.save.pts === 0 && ca.save.stats.plays === 0 && ca.save.cw.every(v => v === 0), ca.save && ca.save.stats);
  const ta = await A.textContent('#panel h2'), tb = await Bp.textContent('#panel h2'); check('room: one wins and the other loses (or both see a draw)', ca.s.match.win < 0 ? ta === tb : ta !== tb, { ta, tb });
  await shot(A, 'result-A');
  // rematch with the sides swapped
  await A.click('[data-act="olrematch"]'); await sleep(500); check('rematch: the first click shows waiting', /待って|Waiting/.test(await A.textContent('[data-act="olrematch"]')), await A.textContent('[data-act="olrematch"]'));
  await Bp.click('[data-act="olrematch"]');
  await A.waitForFunction(() => __headkick.ON.state().go.g === 2 && __headkick.ON.state().phase === 'play', null, { timeout: 30000 }); await Bp.waitForFunction(() => __headkick.ON.state().go.g === 2 && __headkick.ON.state().phase === 'play', null, { timeout: 30000 });
  const g2 = (await ons(A)).go; check('rematch: game 2 swaps the sides', g2.pl[0] === gA.pl[1] && g2.pl[1] === gA.pl[0] && g2.c[0] === gA.c[1], { gA, g2 });
  await Promise.all([bot(A), bot(Bp)]); await resultUp(A, 90000); await resultUp(Bp, 60000);
  const [c2a, c2b] = [await collect(A), await collect(Bp)]; compare('rematch', c2a, c2b); check('rematch: plays counted twice', c2a.save.stats.op === 2 && c2b.save.stats.op === 2, c2a.save.stats);
  // leaving: the other side sees it
  await A.click('[data-act="olquit"]'); await A.waitForSelector('#ov:not([hidden])', { timeout: 10000 });
  await Bp.waitForFunction(() => { const b = document.querySelector('[data-act="olrematch"]'); return b && b.disabled; }, null, { timeout: 15000 }); check('leaving: the other side sees the opponent left and cannot rematch', true, null);
  await sleep(1200);
  const left = await Bp.evaluate(async rid => (await firebase.database().ref('hk/rooms/' + rid + '/meta').once('value')).val(), sa.rid);
  check('leaving: the host leaving removes the room', left === null, left);
  noErr('room', A, Bp); await A.ctx.close(); await Bp.ctx.close();
}

async function quick() {
  console.log('3. quick match (two strangers), 60 ms one way, 8 s match');
  const q = '&netlat=60&netjit=15&olsecs=8&netseed=7';
  const { A, Bp } = await connect('quick', q, {});
  const r = await Promise.all([A.textContent('#olTitle'), Bp.textContent('#olTitle')]); check('quick: the room is titled quick match', r.every(t => /クイック|Quick/.test(t)), r);
  await readyBoth(A, Bp); await waitPhase(A, 'play', 30000); await waitPhase(Bp, 'play', 30000);
  await Promise.all([bot(A), bot(Bp)]); await resultUp(A, 90000); await resultUp(Bp, 60000);
  compare('quick', await collect(A), await collect(Bp));
  await A.click('[data-act="olroom"]'); await A.waitForSelector('#ovOnline:not([hidden]) [data-a="ready"]', { timeout: 10000 }); check('quick: Back to the room returns to the lobby', (await ons(A)).phase === 'room', null);
  noErr('quick', A, Bp); await A.ctx.close(); await Bp.ctx.close();
}

async function link() {
  console.log('4. invitation link: opening ?room=CODE opens the join screen with the code filled in');
  const A = await mk('Aoi', '&olsecs=8'); await openOnline(A, 'Aoi'); await A.click('[data-a="make"]'); await A.waitForSelector('.olcode', { timeout: 30000 });
  const code = (await A.textContent('.olcode')).trim(), url = (await ons(A)).link;
  const Bp = await mk('Ben', '&room=' + code + '&olsecs=8');
  await Bp.waitForSelector('#ovOnline:not([hidden]) #olCode'); check('link: the code field is filled from ?room=', (await Bp.inputValue('#olCode')) === code, await Bp.inputValue('#olCode'));
  check('link: the share link points to this page with ?room=', url.includes('/headkick/') && url.endsWith('?room=' + code), url);
  await Bp.fill('#olNick', 'Ben'); await Bp.click('[data-a="join"]'); await waitPhase(Bp, 'room', 30000); await waitPhase(A, 'room', 5000);
  await A.waitForFunction(() => Object.keys(__headkick.ON.state().seats).length === 2, null, { timeout: 15000 }); check('link: the friend joined by the link', true, null);
  const dead = await mk('Cy', '&room=999999'); await dead.waitForSelector('#ovOnline:not([hidden]) #olCode'); await dead.fill('#olNick', 'Cy'); await dead.click('[data-a="join"]'); await dead.waitForFunction(() => /見つかり|not found/.test((document.querySelector('.olerr') || {}).textContent || ''), null, { timeout: 20000 }); check('link: an unknown code shows "room not found"', true, null);
  noErr('link', A, Bp, dead); for (const p of [A, Bp, dead]) await p.ctx.close();
}

async function cpu() {
  console.log('5. no friend shows up: the host plays the CPU from the room (level 4) and the room is removed');
  const A = await mk('Aoi', '&olsecs=8'); await openOnline(A, 'Aoi'); await A.click('[data-a="make"]'); await A.waitForSelector('.olcode', { timeout: 30000 });
  const rid = (await ons(A)).rid;
  check('cpu: the room offers a CPU level picker while alone', !!(await A.$('[data-a="cpulv"][data-v="10"]')), null);
  await A.click('[data-a="cpulv"][data-v="4"]'); await A.click('[data-a="cpu"]');
  await A.waitForFunction(() => __kb.state().kind === 'cpu' && __kb.state().lv === 4, null, { timeout: 15000 }); check('cpu: a local match vs level 4 starts', true, null);
  await sleep(1500); const gone = await A.evaluate(async rid => (await firebase.database().ref('hk/rooms/' + rid + '/meta').once('value')).val(), rid); check('cpu: the room was removed', gone === null, gone);
  noErr('cpu', A); await A.ctx.close();
}

async function forfeit() {
  console.log('6. forfeit: one side closes the page mid-match, the other wins');
  const q = '&netlat=40&olsecs=60&netseed=3'; const { A, Bp } = await connect('forfeit', q, {});
  await readyBoth(A, Bp); await waitPhase(A, 'play', 30000); await waitPhase(Bp, 'play', 30000); await Promise.all([bot(A), bot(Bp)]);
  await A.waitForFunction(() => __headkick.ON.state().match.phase === 'play' && __headkick.ON.state().match.f > 120, null, { timeout: 30000 });
  await Bp.ctx.close();
  await resultUp(A, 40000); const s = await ons(A); check('forfeit: the staying side ends with a forfeit win', s.match.result && s.match.result.why === 'forfeit' && s.match.result.win === s.match.me, s.match.result);
  check('forfeit: the result card says you win', /かち|win/i.test(await A.textContent('#panel h2')), await A.textContent('#panel h2'));
  await A.ctx.close();
}

async function desync() {
  console.log('7. desync: a state changed behind the netcode makes both pages report it');
  const q = '&netlat=40&olsecs=30&netseed=5'; const { A, Bp } = await connect('desync', q, {});
  await readyBoth(A, Bp); await waitPhase(A, 'play', 30000); await waitPhase(Bp, 'play', 30000); await Promise.all([bot(A), bot(Bp)]);
  await A.waitForFunction(() => __headkick.ON.state().match.phase === 'play' && __headkick.ON.state().match.f > 150, null, { timeout: 30000 });
  await Bp.evaluate(() => { const s = __headkick.ON.match().sess; s.st.p[0].x += 5; for (const sn of s.snap) if (sn && sn.f >= s.st.f - 31) sn.st.p[0].x += 5; });
  await resultUp(A, 40000); await resultUp(Bp, 40000);
  const [sa, sb] = [await ons(A), await ons(Bp)]; check('desync: both pages ended with desync and no winner', sa.match.result.why === 'desync' && sb.match.result.why === 'desync' && sa.match.result.win === -1, { a: sa.match.result, b: sb.match.result });
  const ta = await A.textContent('#panel h2'); check('desync: the result card says the match is void', /ずれ|drift/.test(ta), ta);
  const sv = (await collect(A)).save; const so = (sv && sv.stats) || {}; check('desync: not counted as a match or win', (so.op | 0) === 0 && (so.ow | 0) === 0, so);
  await A.ctx.close(); await Bp.ctx.close();
}

async function keys() {
  console.log('8. real keyboard in an online match moves the player and the other page sees it');
  const q = '&netlat=40&olsecs=30&netseed=9'; const { A, Bp } = await connect('keys', q, {});
  await readyBoth(A, Bp); await waitPhase(A, 'play', 30000); await waitPhase(Bp, 'play', 30000);
  await A.waitForFunction(() => __headkick.ON.state().match.phase === 'play' && __headkick.ON.state().match.f > 90, null, { timeout: 30000 });
  const me = (await ons(A)).match.me, x0 = await A.evaluate(me => __headkick.ON.match().st().p[me].x, me);
  await A.keyboard.down(me === 0 ? 'KeyD' : 'KeyA'); await sleep(900); await A.keyboard.up(me === 0 ? 'KeyD' : 'KeyA');
  const x1 = await A.evaluate(me => __headkick.ON.match().st().p[me].x, me), x1b = await Bp.evaluate(me => __headkick.ON.match().st().p[me].x, me);
  check('keys: A moved toward the middle', Math.abs(x1 - x0) > 60, { x0, x1 }); check('keys: the other page sees the move (same position within a few frames)', Math.abs(x1 - x1b) < 60, { x1, x1b });
  await A.keyboard.press('Escape'); await A.waitForSelector('#olAsk', { timeout: 5000 }); check('keys: Escape asks before leaving the match', true, null);
  await A.click('#olAsk [data-q="keep"]'); await sleep(200); check('keys: "keep playing" closes the question', !(await A.$('#olAsk')), null);
  await A.ctx.close(); await Bp.ctx.close();
}

// 短いタップ（ジャンプ・ひくい・たかい・ひっさつ）は、オンラインでも そのときだけ。はなしたあとも 押しっぱなしに ならない（実際に起きた不具合）
async function taps() {
  console.log('9. short taps online: seen, then released (keyboard and on-screen buttons)');
  const q = '&netlat=60&netjit=20&olsecs=30&netseed=11'; const { A, Bp } = await connect('taps', q, {});
  await readyBoth(A, Bp); await waitPhase(A, 'play', 30000); await waitPhase(Bp, 'play', 30000);
  await A.waitForFunction(() => __headkick.ON.state().match.phase === 'play' && __headkick.ON.state().match.f > 90, null, { timeout: 30000 });
  await A.evaluate(() => document.body.classList.add('touch'));       // このブラウザは マウスなので、画面のボタンを 出しておく
  const lf = () => A.evaluate(() => __headkick.ON.match().sess.lf);
  const read = (p, seat, a, b, mask) => p.evaluate(([seat, a, b, mask]) => { const v = __headkick.ON.match().sess.inp[seat]; let n = 0, tail = 0, miss = 0; for (let k = a + 1; k <= b; k++) { if (v[k] < 0) { miss++; continue; } if (v[k] & mask) { n++; if (k > b - 20) tail++; } } return { n, tail, miss }; }, [seat, a, b, mask]);
  const bits = await A.evaluate(() => { const B = HeadkickEngine.B; return { J: B.J, K1: B.K1, K2: B.K2, S: 7 << B.SUP }; }), me = (await ons(A)).match.me;
  const one = async (name, act, mask) => {
    const a = await lf(); await act(); await A.waitForFunction(f => __headkick.ON.match().sess.lf > f, a + 50, { timeout: 15000 }); const b = a + 50;
    const r = await read(A, me, a, b, mask); check('taps: ' + name + ' is pressed for a moment (' + r.n + ' frames), then released', r.n >= 1 && r.n <= 20 && r.tail === 0, r);
    await Bp.waitForFunction(([s, f]) => __headkick.ON.match().sess.cf[s] >= f, [me, b], { timeout: 15000 });
    const o = await read(Bp, me, a, b, mask); check('taps: ' + name + ' arrives the same on the other page', o.n === r.n && o.tail === 0 && !o.miss, { r, o });
  };
  await one('jump key', () => A.keyboard.press('KeyW'), bits.J); await one('high-kick key', () => A.keyboard.press('KeyX'), bits.K2); await one('low-kick key', () => A.keyboard.press('KeyZ'), bits.K1);
  await one('super key', () => A.keyboard.press('Digit1'), bits.S);
  await one('jump button', () => A.click('#ctl [data-b="J"]'), bits.J); await one('high-kick button', () => A.click('#ctl [data-b="K2"]'), bits.K2);
  if (await A.$('#ctl [data-sup]:not([data-sup="0"]).tb')) await one('super button', () => A.click('#ctl .tb[data-sup="1"]'), bits.S);
  const a = await lf(); await A.waitForFunction(f => __headkick.ON.match().sess.lf > f, a + 60, { timeout: 15000 }); const z = await read(A, me, a, a + 60, 0xffff); check('taps: hands off = no input at all', z.n === 0, z);
  noErr('taps', A, Bp); await A.ctx.close(); await Bp.ctx.close();
}

(async () => {
  const only = process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2].split(',') : null;
  emu = await require('./rules/emulator').start({});
  const m = mergedRules();
  const r = await fetch(`http://127.0.0.1:${emu.ports.database}/.settings/rules.json?ns=${emu.ns}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: m.text });
  if (!r.ok) { console.error('rules rejected', await r.text()); process.exit(2); }
  console.log('rules: database.rules.json (hk)');
  T = { name: 'emulator', emu: true, ports: emu.ports, ns: emu.ns };
  srv = await server.start(); browser = await B.launch();
  const t0 = Date.now();
  for (const f of [lobby, room, quick, link, cpu, forfeit, desync, keys, taps]) {
    if (only && !only.includes(f.name)) continue;
    try { await f(); } catch (e) { check(f.name + ' crashed', false, String(e && e.stack || e).slice(0, 900)); }
  }
  await browser.close(); await srv.close(); await emu.stop();
  const fail = results.filter(x => !x.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
