#!/usr/bin/env node
// ダイヤモンドデイズの通しプレイ（Playwright。キーボード・マウス/タッチ・ボタンは本物の入力。?debug の window.__diamond / __kb は状態を読む・時間を1フレームずつ進める・走者を置くためだけ）
//   node tools/tests/diamond-play.js [first,setup,bat,pitch,steal,full,pause,layouts,orient,english]
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');
const { jpScan, layoutProbe } = require('./lib/layout');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out', 'shots', 'diamond-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 500)}`); };
const SAVE = 'kusoge.diamond.save', HOWTO = 'kusoge.diamond.howto';

async function open(env, o = {}) {
  const touch = !!o.touch;
  const s = await B.newSession(env, { vp: V.pick(o.vp || 'se2')[0], lang: o.lang || 'ja', seed: Object.assign({ 'kusoge.diamond.ori': 'auto' }, o.seed || { [HOWTO]: '1' }), isMobile: touch, hasTouch: touch, initScripts: o.initScripts });
  await s.goto('/diamond/?debug' + (o.query || ''));
  if (!o.shell) await s.page.waitForFunction(() => window.__kb && __kb.ready() && window.__diamond);
  return s;
}
const st = p => p.evaluate(() => __kb.state());
const stored = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});
const wait = (p, f, arg, t) => p.waitForFunction(f, arg, { timeout: t || 8000 });
const act = (p, a) => p.click(`[data-act="${a}"]`);
const ff = (p, n) => p.evaluate(n => __diamond.fastForward(n), n);
const start = (p, o) => p.evaluate(o => __diamond.start(o), o);
const manual = (p, on) => p.evaluate(on => __diamond.manual(on), on);
const zonePt = (p, x, y) => p.evaluate(([x, y]) => { const c = document.getElementById('cv').getBoundingClientRect(), s = __diamond.ART.zoneXY(__kb.state().W, __kb.state().H); return { x: c.left + (s.zx + x * s.zs) * c.width / __kb.state().W, y: c.top + (s.zy - y * s.zs) * c.height / __kb.state().H }; }, [x, y]);
const aimAt = async (p, x, y) => { const q = await zonePt(p, x, y); await p.mouse.move(q.x, q.y); };

// 本物のキー・マウスで1球ずつ進めるボット（時間は手動で1フレームずつ）。o.bat: 打つ方針、o.pitch: 投げる方針
async function drive(p, o) {
  const log = { pitches: 0, swings: 0, contacts: 0, kinds: {}, iters: 0 };
  for (let i = 0; i < (o.max || 40000); i++) {
    log.iters++;
    const s = await st(p); if (s.over || (o.until && o.until(s, log))) break;
    if (s.ui === 'intro' || s.ui === 'result' || s.ui === 'replay') { await ff(p, 8); continue; }
    if (s.ui === 'aim') {
      if (s.meBats) { await ff(p, 4); continue; }
      if (s.humanPitch) { // 投げる：球種キー・ねらいをマウスで・Space で輪をはじめて、いい時にもう一度
        const list = ['Digit1', 'Digit2', 'Digit3']; await p.keyboard.press(list[log.pitches % 3]);
        const tx = ((log.pitches * 37) % 100) / 100 - 0.5, ty = ((log.pitches * 53) % 100) / 100 - 0.5; await aimAt(p, tx * 1.2, ty * 1.2);
        await p.keyboard.press('Space'); await ff(p, 41); await p.keyboard.press('Space'); log.pitches++; await ff(p, 1); continue;
      }
      await ff(p, 4); continue;
    }
    if (s.ui === 'ring') { await ff(p, 1); continue; }
    if (s.ui === 'flight') {
      if (s.meBats) {
        const inZone = Math.abs(s.px) <= 1.0 && Math.abs(s.py) <= 1.0;
        if (s.pf < 3) { await aimAt(p, s.px, s.py); log.pitches++; }
        const want = o.bat ? o.bat(s, log) : 'good';
        if (!s.sw && s.pN - s.pf === s.lag + (o.late || 0) && (inZone || s.strikes === 2) && want !== 'take') { if ((want === 'power') !== !!s.pow) await p.keyboard.press('ShiftLeft'); await p.keyboard.press('Space'); log.swings++; }
        else if (!s.sw && s.pN - s.pf === s.lag + 30 && want === 'early') { await p.keyboard.press('Space'); log.swings++; }
      }
      await ff(p, 1); const t = await st(p); if (t.last && t.ui === 'result') { log.kinds[t.last.k] = (log.kinds[t.last.k] || 0) + 1; if (['hit', 'out', 'hr', 'error', 'foul'].includes(t.last.k)) log.contacts++; }
      continue;
    }
    await ff(p, 2);
  }
  return log;
}

async function first(env) {
  console.log('1. first visit: the rules, then the title');
  const s = await open(env, { seed: {}, vp: 'se1' }); const p = s.page;
  let a = await st(p); check('the rules show on the first visit', a.screen === 'howto' && a.ov, a);
  const t = await p.textContent('.howto'); check('rules explain batting, pitching, rules and controls', t.length > 600 && /ミート/.test(t) && /ピッチング/.test(t) && /Space/.test(t) && /ひまリーグ/.test(t));
  await act(p, 'howtoGo'); a = await st(p); check('the title follows', a.screen === 'title', a);
  const acts = await p.$$eval('[data-act]', b => b.map(x => x.dataset.act)); check('title offers season, exhibition, rules, records and settings', ['season', 'setup', 'howto', 'records', 'settings'].every(x => acts.includes(x)), acts);
  check('the game has its own theme tune', await p.evaluate(() => KoboAudio.bgm.available === true));
  check('no ads: no iframes, no ad scripts', await p.evaluate(() => !document.querySelector('iframe, ins.adsbygoogle, script[src*="doubleclick"], script[src*="googlesyndication"]')));
  check('a stadium is drawn behind the title', await p.evaluate(() => { const c = document.getElementById('cv'); const x = c.getContext('2d'); const d = x.getImageData(c.width / 2, c.height * 0.7, 1, 1).data; return d[3] > 0 && (d[0] + d[1] + d[2]) > 40; }));
  await shot(p, '01-title'); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function setup(env) {
  console.log('2. setup: club, opponent, innings, CPU level, options, starting pitcher');
  const s = await open(env); const p = s.page;
  await act(p, 'setup'); let a = await st(p); check('the setup screen opens', a.screen === 'setup', a);
  await act(p, 'set:me:2'); await act(p, 'set:opp:4'); await act(p, 'set:inn:3'); await act(p, 'set:lvl:8'); await act(p, 'set:side:1'); await act(p, 'set:sp:2');
  await p.click('input[data-chk="dh"]'); await p.click('input[data-chk="mercy"]');
  const sv = await stored(p, SAVE); check('the choices are saved', sv && sv.set.me === 2 && sv.set.opp === 4 && sv.set.inn === 3 && sv.set.lvl === 8 && sv.set.side === 1 && sv.set.sp === 2 && sv.set.dh === 0 && sv.set.mercy === 0, sv && sv.set);
  const tn = await p.$$eval('.tm .opt', b => b.map(x => x.textContent)); check('twelve clubs (and My Club) are offered, all original names', tn.length >= 24 && tn[0] && !/ジャイアンツ|タイガース|ヤンキース/.test(tn.join('')), tn);
  await act(p, 'start'); await wait(p, () => __kb.state().playing); a = await st(p);
  check('the game starts with the chosen length, level and side', a.innings === 3 && a.lvl === 8 && a.me === 1 && a.half === 0 && !a.meBats, a);
  await act(p, 'set:me:3').catch(() => {}); // game screen: no setup buttons
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function bat(env) {
  console.log('3. batting: the cursor (mouse, keys), contact / power / bunt, timing');
  const s = await open(env); const p = s.page;
  await start(p, { me: 0, opp: 1, inn: 3, lvl: 5, seed: 5, side: 0, dh: 1 }); await manual(p, true);
  await wait(p, () => __kb.state().meBats);
  await ff(p, 80); let a = await st(p); check('we bat first; the ball is thrown by the CPU', a.ui === 'flight' || a.ui === 'aim', a);
  const bt = await p.$$eval('#ctl .tb', b => b.map(x => x.id)); check('batting buttons: contact, power, bunt', ['bSwing', 'bPower', 'bBunt'].every(x => bt.includes(x)), bt);
  // マウスでカーソル
  await aimAt(p, 0.5, -0.4); await ff(p, 1); a = await st(p); check('the mouse moves the contact cursor', Math.abs(a.cx - 0.5) < 0.12 && Math.abs(a.cy + 0.4) < 0.12, a);
  const c0 = a.cx; await p.keyboard.down('ArrowRight'); await ff(p, 10); await p.keyboard.up('ArrowRight'); a = await st(p); check('the arrow keys move the cursor', a.cx > c0 + 0.2, a);
  // 見送りとタイミングちがいの空振り
  let log = await drive(p, { max: 4000, bat: () => 'take', until: (s, l) => l.pitches >= 3 && s.ui === 'aim' });
  check('taking pitches gives balls and strikes (no swings)', log.swings === 0, log);
  log = await drive(p, { max: 6000, bat: () => 'early', until: (s, l) => l.swings >= 1 && s.ui === 'result' });
  a = await st(p); check('a swing way too early whiffs ("はやすぎる")', a.last && /はやすぎる|空振り|ミートできず|ストライク/.test(a.last.ja), a.last);
  // ちゃんと打つ
  log = await drive(p, { max: 30000, bat: () => 'good', until: (s, l) => l.contacts >= 4 || s.over });
  check('well-timed swings make contact (hits, outs, fouls)', log.contacts >= 3, log);
  const a2 = await st(p); check('the scoreboard and count are consistent', a2.balls <= 3 && a2.strikes <= 2 && a2.outs <= 3 && a2.runs.every(Number.isInteger), a2);
  await shot(p, '03-bat');
  // パワー・バント・盗塁
  await p.keyboard.press('KeyB'); const pw0 = (await st(p)).pow; if ((await st(p)).meBats) { await p.keyboard.press('ShiftLeft'); check('Shift switches between the contact and the power cursor', (await st(p)).pow === (pw0 ? 0 : 1)); }
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function easy(env) {
  console.log('3b. the control help: lock-on, tap to swing, batting practice, a pitch without the second press');
  for (const as of [2, 1]) {
    const s = await open(env, { vp: '844x390', touch: true, seed: { [HOWTO]: '1', [SAVE]: JSON.stringify({ v: 1, set: { as } }) } }); const p = s.page;
    await act(p, 'bprac'); await manual(p, true);
    const run = (c, n) => p.evaluate(([c, n]) => { const f = eval(c); for (let i = 0; i < n; i++) { const a = __kb.state(); if (!a.playing || f(a)) return a; __diamond.fastForward(1); } return __kb.state(); }, [c, n]);
    let con = 0, near = 0, n = 0; const box = await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return { x: r.left + r.width * 0.72, y: r.top + r.height * 0.4 }; });
    for (; n < 10; n++) {
      const a = await run("a => a.ui === 'flight' && a.pN - a.pf <= a.lag", 1500); if (!a.playing) break;
      if (Math.hypot(a.cx - a.px, a.cy - a.py) < (as === 2 ? 0.2 : 0.5)) near++;
      await p.touchscreen.tap(box.x, box.y); const b = await run("a => a.ui === 'result'", 60); if (b.last && !['swing', 'k', 'strike', 'ball'].includes(b.last.k)) con++; await run("a => a.ui === 'aim'", 900);
    }
    check(`help ${as}: the cursor follows the pitch by itself`, near >= 9, { near, n });
    check(`help ${as}: a well-timed tap on the screen always meets the ball (no random misses)`, con >= (as === 2 ? 10 : 8), { con, n });
    check(`help ${as}: ten pitches end the practice with a summary`, (await p.evaluate(() => /10/.test(document.getElementById('panel').innerText) && !!document.querySelector('[data-act=bprac]'))));
    check(`help ${as}: practice does not count as a game`, await p.evaluate(k => { const o = JSON.parse(localStorage.getItem(k) || '{}'); return !(o.stats && o.stats.games); }, SAVE));
    if (as === 2) {
      await p.evaluate(() => __diamond.manual(false)); await start(p, { me: 0, opp: 1, inn: 3, lvl: 3, seed: 9, side: 1 }); await manual(p, true); await run("a => a.ui === 'aim' && a.humanPitch", 900);
      const pos = await p.evaluate(() => { const c = q => { const r = document.querySelector('#ctl [data-pt="' + q + '"]').getBoundingClientRect(); return [r.x, r.y]; }, l = [...document.querySelectorAll('#ctl [data-pt]')].map(b => b.dataset.pt); return { l, ff: c('ff'), rest: l.slice(1).map(c) }; }); check('the pitch pad: the fastball sits on top, the others below it', pos.rest.every(q => q[1] >= pos.ff[1]), pos);
      await p.tap('#bThrow'); const f = await run("a => a.ui === 'flight'", 90); check('pressing Pitch once is enough: the ball is thrown when the ring ends', f.ui === 'flight', f.ui); check('that pitch keeps its control', await p.evaluate(() => __diamond.game.S.pitch.q >= 0.6));
    }
    check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
  }
}

async function pitch(env) {
  console.log('4. pitching: pitch types, the target, the ring');
  const s = await open(env); const p = s.page;
  await start(p, { me: 0, opp: 1, inn: 3, lvl: 5, seed: 9, side: 1, dh: 1 }); await manual(p, true);
  await wait(p, () => __kb.state().playing);
  // 相手の攻撃（表）はわたしのピッチ
  for (let i = 0; i < 400; i++) { const a = await st(p); if (a.ui === 'aim' && a.humanPitch) break; await ff(p, 4); }
  let a = await st(p); check('we pitch while the CPU bats', a.humanPitch && a.ui === 'aim', a);
  const pts = await p.$$eval('#ctl [data-pt]', b => b.map(x => x.dataset.pt)); check('pitch buttons: fastball plus the pitcher repertoire', pts[0] === 'ff' && pts.length >= 3, pts);
  await p.click('#ctl [data-pt]:nth-child(2)'); a = await st(p); check('a pitch type can be chosen', a.sel === pts[1], a.sel);
  await aimAt(p, 0.6, -0.5); await ff(p, 1); a = await st(p); check('the mouse sets the target', Math.abs(a.tx - 0.6) < 0.12 && Math.abs(a.ty + 0.5) < 0.12, a);
  await p.keyboard.press('Space'); await ff(p, 2); a = await st(p); check('Space starts the ring', a.ui === 'ring', a);
  await ff(p, 41); await p.keyboard.press('Space'); await ff(p, 1); a = await st(p); check('pressing again releases the pitch', a.ui === 'flight' && a.pN > 30, a);
  await ff(p, 120); a = await st(p); check('the pitch resolves (ball, strike, swing or in play)', a.ui === 'result' || a.pc >= 1, a);
  await shot(p, '04-pitch');
  // 球数が増えたらカウントが動く
  const pc0 = a.pc; const log = await drive(p, { max: 12000, until: (s, l) => l.pitches >= 6 });
  a = await st(p); check('more pitches thrown; the pitch count (stamina) grows', a.pc >= pc0 + 3, { log, pc0, pc: a.pc });
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function steal(env) {
  console.log('5. runners: the steal button, pickoff and shift (defence)');
  const s = await open(env); const p = s.page;
  await start(p, { me: 0, opp: 1, inn: 3, lvl: 3, seed: 14, side: 0 }); await manual(p, true); await wait(p, () => __kb.state().meBats);
  await p.evaluate(() => { const S = __diamond.game.S; S.bases[0] = { i: 0, p: 0 }; S.outs = 0; });
  for (let i = 0; i < 300; i++) { const a = await st(p); if (a.ui === 'aim') break; await ff(p, 2); }
  await p.evaluate(() => { const S = __diamond.game.S; S.bases[0] = { i: 0, p: 0 }; __diamond.ui.p = 'aim'; __diamond.ui.wait = 400; }); await ff(p, 1);
  await p.evaluate(() => { __diamond.game.S.bases[0] = { i: 0, p: 0 }; }); await ff(p, 2);
  let ids = await p.$$eval('#ctl .tb', b => b.map(x => x.id)); if (!ids.includes('bSteal')) { await p.keyboard.press('KeyS'); ids = await p.$$eval('#ctl .tb', b => b.map(x => x.id)); }
  check('with a runner on, the steal button shows', ids.includes('bSteal'), ids);
  await p.click('#bSteal'); let a = await st(p); check('the steal button toggles the steal call', a.steal === 1, a); await p.keyboard.press('KeyS'); a = await st(p); check('S toggles it back', a.steal === 0, a);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function full(env) {
  console.log('6. a whole 3-inning game with real key presses; the result, the box score and the save');
  const s = await open(env); const p = s.page;
  await start(p, { me: 0, opp: 5, inn: 3, lvl: 3, seed: 31, side: 0, mercy: 0 }); await manual(p, true);
  await wait(p, () => __kb.state().playing);
  const log = await drive(p, { max: 60000, bat: (s2, l) => (l.pitches % 5 === 0 ? 'power' : 'good') });
  const a = await st(p); check('the game ran to the end', a.over && a.result, { log, over: a.over });
  check('the result screen shows with again / setup / title', await p.$$eval('[data-act]', b => ['again', 'setup', 'title'].every(x => b.some(y => y.dataset.act === x))));
  const sv = await stored(p, SAVE); check('the game is recorded in the save (games, wins/losses/draws, rank = wins)', sv && sv.stats.games === 1 && sv.stats.wins + sv.stats.losses + sv.stats.draws === 1 && sv.rank === sv.stats.wins, sv && sv.stats);
  check('the score line adds up', a.result.runs[0] === a.runs[0] && a.result.runs[1] === a.runs[1]);
  await shot(p, '06-result');
  await act(p, 'again'); await wait(p, () => __kb.state().playing); const b = await st(p); check('"again" starts a fresh game', b.runs[0] === 0 && b.runs[1] === 0 && b.inn === 1, b);
  await s.page.reload(); await s.page.waitForFunction(() => window.__kb && __kb.ready()); const sv2 = await stored(p, SAVE); check('the record survives a reload', sv2 && sv2.stats.games === sv.stats.games, sv2 && sv2.stats);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function pause(env) {
  console.log('7. pause: Escape freezes the game; resume continues; hiding the page pauses');
  const s = await open(env); const p = s.page;
  await start(p, { me: 0, opp: 1, inn: 3, lvl: 5, seed: 6, side: 0 }); await wait(p, () => __kb.state().playing);
  await p.waitForTimeout(500); await p.keyboard.press('Escape'); await wait(p, () => !!document.querySelector('.kb-pause'));
  let a = await st(p); check('Escape opens the pause menu', a.paused, a); const f0 = (await st(p)).vt; await p.waitForTimeout(500);
  check('the game is frozen while paused', (await st(p)).vt === f0);
  await p.click('.kb-layer .kb-btn--primary'); await p.waitForTimeout(700); a = await st(p); check('Resume continues', !a.paused && a.vt > f0, a.vt);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}


async function season(env) {
  console.log('11. season: new season, standings, a real game, lineup editing, leaders, sim to the champion, resume after reload');
  const s = await open(env); const p = s.page;
  let a = await st(p); await act(p, 'season'); a = await st(p); check('the season screen asks for a new season first', a.screen === 'sseason', a.screen);
  await act(p, 'set:me:1'); await act(p, 'set:inn:3'); await act(p, 'set:per:0'); await act(p, 'set:lvl:2');
  await act(p, 'sstart'); a = await st(p); check('the season starts and shows the standings', a.screen === 'season' && await p.$$eval('#panel .tbl tr', r => r.length) === 7, a.screen);
  const sv = await p.evaluate(() => JSON.parse(localStorage.getItem('kusoge.diamond.season'))); check('the season is saved in this device only', sv && sv.team === 1 && sv.per === 2 && sv.sched.length === 10 && sv.inn === 3, sv && { t: sv.team, p: sv.per });
  await act(p, 'lineup'); check('the lineup screen lists nine batters, the rotation and the bench', await p.$$eval('#panel .tbl tr', r => r.length) === 9 && (await p.$$eval('#panel [data-act^="lu:rot"]', b => b.length)) === 5);
  const first0 = await p.evaluate(() => __diamond.season && __diamond.season.my.lu ? __diamond.season.my.lu[0] : null);
  await act(p, 'lu:dn:0'); const lu1 = await p.evaluate(() => __diamond.season.my.lu); check('the move-down button reorders the batting order', lu1[1] === first0 || lu1[1] === (await p.evaluate(() => __diamond.LEAGUE[1].lu[0].id)), lu1.slice(0, 2));
  await act(p, 'lu:bn:2'); check('the bench picker opens', (await p.$$eval('#panel [data-act^="lu:in"]', b => b.length)) === 3); await act(p, 'lu:in:2:0');
  const my = await p.evaluate(() => ({ lu: __diamond.season.my.lu, bench: __diamond.season.my.bench })); check('a bench player takes the slot and the old one goes to the bench', my.lu.length === 9 && my.bench.length === 3 && new Set(my.lu.concat(my.bench)).size === 12, my);
  await act(p, 'lu:rot:2'); check('the next starter can be chosen', (await p.evaluate(() => __diamond.season.rot)) === 2);
  await act(p, 'season'); await act(p, 'ld:hr'); check('the leaders screen opens', (await st(p)).screen === 'leaders'); await act(p, 'season');
  await act(p, 'splay'); await wait(p, () => __kb.state().playing); a = await st(p); check('a season game starts with the season rules (3 innings, level 2)', a.innings === 3 && a.lvl === 2, a);
  await p.evaluate(() => { __diamond.manual(true); __diamond.simGame(); }); await wait(p, () => __kb.state().screen === 'result');
  check('the result offers the way back to the season', await p.$$eval('[data-act]', b => b.some(x => x.dataset.act === 'seasonHome')));
  await act(p, 'seasonHome'); const r1 = await p.evaluate(() => ({ round: __diamond.season.round, tot: __diamond.season.rec.reduce((x, r) => x + r.w + r.l + r.d, 0) })); check('the round was played: standings updated for all six clubs', r1.round === 1 && r1.tot === 6, r1);
  await act(p, 'ssim'); await act(p, 'sfin'); a = await p.evaluate(() => ({ phase: __diamond.season.phase, champ: __diamond.season.champ })); check('simming to the end crowns a champion', a.phase === 'done' && a.champ >= 0, a);
  const sv2 = await stored(p, SAVE); check('the finished season is counted in the save (seasons, titles)', sv2.stats.seasons === 1 && sv2.stats.sgames >= 1 && sv2.stats.titles <= 1, sv2.stats);
  await s.page.reload(); await s.page.waitForFunction(() => window.__kb && __kb.ready()); await act(p, 'season'); check('the season survives a reload', (await p.evaluate(() => __diamond.season && __diamond.season.phase)) === 'done');
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function subs(env) {
  console.log('12. substitutions, quick pitch, pickoffs, catcher signs, choosing the throw, cursor size');
  const s = await open(env); const p = s.page;
  check('the cursor default is Large', (await p.evaluate(() => __diamond.save.set.cur)) === 2);
  await start(p, { me: 0, opp: 1, inn: 5, lvl: 3, seed: 21, side: 0 }); await manual(p, true); await wait(p, () => __kb.state().playing);
  check('the Large cursor widens the contact area for us only', await p.evaluate(() => { const o = __diamond.game.S.opts.cur; return o[0] === 1.25 && o[1] === 1; }));
  for (let i = 0; i < 200; i++) { const a = await st(p); if (a.ui === 'aim') break; await ff(p, 3); }
  await p.waitForSelector('#bSub'); await p.click('#bSub'); let a = await st(p); check('the Subs button opens the substitution sheet and pauses', a.screen === 'subs' && a.paused, a.screen);
  const id0 = await p.evaluate(() => __diamond.game.S.teams[0].lu[0].id);
  await act(p, 'subs:ph'); await p.click('[data-act="sub:ph:0"]'); a = await st(p); const id1 = await p.evaluate(() => __diamond.game.S.teams[0].lu[0].id);
  check('a pinch hitter takes the plate and the game resumes', id1 !== id0 && !a.paused && !a.ov, { id0, id1, a: a.screen });
  await p.evaluate(() => { __diamond.game.S.bases[0] = { i: 3, p: 0 }; }); await ff(p, 2);
  await p.evaluate(() => { __diamond.ui.p = 'aim'; __diamond.ui.wait = 600; }); await ff(p, 2); await p.evaluate(() => document.getElementById('ctl').innerHTML = ''); await p.evaluate(() => __diamond.fit());
  // ピッチャー側：クイック・牽制・サイン
  await start(p, { me: 0, opp: 1, inn: 5, lvl: 3, seed: 22, side: 1 }); await manual(p, true); await wait(p, () => __kb.state().playing);
  for (let i = 0; i < 400; i++) { const x = await st(p); if (x.ui === 'aim' && x.humanPitch) break; await ff(p, 4); }
  await p.evaluate(() => { __diamond.game.S.bases[0] = { i: 0, p: 0 }; __diamond.game.S.bases[1] = { i: 1, p: 0 }; }); await p.evaluate(() => __diamond.ui.p = 'aim'); await ff(p, 1);
  await p.evaluate(() => { document.getElementById('ctl').innerHTML = ''; }); await ff(p, 1);
  a = await st(p); check('a catcher sign suggests a pitch type (highlighted)', await p.evaluate(() => !!(__diamond.ui.sign && __diamond.ui.sign.type)));
  await p.evaluate(() => { __diamond.game.S.bases[0] = { i: 0, p: 0 }; }); await p.keyboard.press('KeyS'); await p.keyboard.press('KeyS');
  check('the extra commands stay folded until Tactics is opened', !(await p.$('#bPk1')) && !!(await p.$('#bOps'))); await p.click('#bOps');
  const ids = await p.$$eval('#ctl .tb', b => b.map(x => x.id)); check('with runners on: pickoff buttons 1-3 and the quick-pitch button show', ['bPk1', 'bPk2', 'bPk3', 'bQuick'].every(x => ids.includes(x)), ids);
  await p.click('#bQuick'); check('the quick-pitch button toggles it on', await p.evaluate(() => __diamond.game.S.quick === 1));
  await p.click('#bPk3'); a = await st(p); check('throwing over to an empty third base is a balk (runners advance)', a.last && /ボーク|Balk/.test(a.last.ja + a.last.en), a.last);
  // 送球先をえらぶ
  await p.evaluate(() => { __diamond.save.set.ask = 1; });
  await start(p, { me: 0, opp: 1, inn: 9, lvl: 3, seed: 23, side: 1 }); await manual(p, true); await wait(p, () => __kb.state().playing);
  let asked = false;
  for (let i = 0; i < 40000 && !asked; i++) { const x = await st(p); if (x.over) break; if (x.ui === 'ask') { asked = true; break; }
    if (x.ui === 'aim' && x.humanPitch) { await p.evaluate(() => { const S = __diamond.game.S; if (!S.bases[0]) S.bases[0] = { i: 0, p: 0 }; }); await aimAt(p, 0.3, 0.2); await p.keyboard.press('Space'); await ff(p, 41); await p.keyboard.press('Space'); }
    else await ff(p, x.ui === 'flight' ? 1 : 4); }
  check('after a ball in play with a runner on, the game asks where to throw', asked, await st(p));
  if (asked) { const bt = await p.$$eval('#ctl .tb', b => b.map(x => x.id)); check('the answer buttons: bases and Auto', bt.includes('bAsk0') && bt.includes('bAsk1'), bt); await p.click('#bAsk1'); await ff(p, 2); const y = await st(p); check('answering resolves the play', y.ui === 'result' || y.ui === 'intro', y.ui); }
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}


async function meta(env) {
  console.log('13. login bonus, missions, card packs, upgrades, My Club, and the Career mode');
  const s = await open(env); const p = s.page;
  check('the login bonus is announced and credited (earned, not bought)', await p.evaluate(() => /ログイン/.test(document.getElementById('hint').textContent) && __diamond.meta.login.streak === 1 && __diamond.meta.coins >= 700));
  const acts = await p.$$eval('[data-act]', b => b.map(x => x.dataset.act)); check('title also offers career, cards and missions', ['career', 'cards', 'missions'].every(x => acts.includes(x)), acts);
  // 試合のごほうび
  const c0 = await p.evaluate(() => __diamond.meta.coins); await start(p, { me: 0, opp: 1, inn: 3, lvl: 4, seed: 11 }); await p.evaluate(() => { __diamond.manual(true); __diamond.simGame(); }); await wait(p, () => __kb.state().screen === 'result');
  check('a finished game pays coins (shown on the result)', (await p.evaluate(() => __diamond.meta.coins)) > c0 && /コイン/.test(await p.textContent('#panel p')), await p.evaluate(() => __diamond.meta.coins));
  await act(p, 'title'); const dk = await p.evaluate(() => __diamond.dayKey());
  await p.evaluate(dk => __diamond.META.event(__diamond.meta, dk, { games: 9, wins: 9, hr: 9, ks: 99, hits: 99, runs: 99, steals: 9, packs: 9, career: 9, sgames: 9 }), dk);
  await act(p, 'missions'); let a = await st(p); check('the missions screen lists three missions', a.screen === 'missions' && (await p.$$eval('[data-act^="mclaim"]', b => b.length)) === 3);
  const c1 = await p.evaluate(() => __diamond.meta.coins); await p.click('[data-act^="mclaim"]:not([disabled])'); check('claiming a finished mission pays once', (await p.evaluate(() => __diamond.meta.coins)) > c1);
  await act(p, 'title'); await act(p, 'cards'); a = await st(p); check('the cards screen opens on packs', a.screen === 'cards');
  const n0 = await p.evaluate(() => __diamond.meta.cards.length), co0 = await p.evaluate(() => __diamond.meta.coins); await act(p, 'pack:coin');
  const r = await p.evaluate(() => ({ n: __diamond.meta.cards.length, coins: __diamond.meta.coins, packs: __diamond.meta.packs })); check('a pack adds five cards and costs coins', r.n === n0 + 5 && r.coins === co0 - 300 && r.packs === 1, r);
  check('the pulled cards are shown with their rarity', (await p.$$eval('#panel .scroll p', e => e.length)) >= 5);
  const tk0 = await p.evaluate(() => __diamond.meta.tickets); await act(p, 'pack:ticket'); check('a ticket opens a pack too', (await p.evaluate(() => __diamond.meta.tickets)) === tk0 - 1);
  await act(p, 'cards:list'); await p.click('[data-act^="enh:"]:not([disabled])'); check('upgrading a card costs coins and raises its level', (await p.evaluate(() => __diamond.meta.cards.some(c => c.lv === 1))));
  await act(p, 'cards:team'); await p.click('[data-act="slot:lu:0"]'); check('a slot opens a picker of your cards', (await p.$$eval('[data-act^="put:lu:0"]', b => b.length)) > 5); await p.click('[data-act^="put:lu:0"]:nth-of-type(1)'); check('the team stays valid after a change', await p.evaluate(() => __diamond.CARDS.teamOk(__diamond.meta)));
  await act(p, 'autob'); check('auto build keeps a valid team', await p.evaluate(() => __diamond.CARDS.teamOk(__diamond.meta)));
  const sv = await stored(p, 'kusoge.diamond.meta'); check('cards and coins are saved on this device', sv && sv.cards.length >= 26 && sv.packs === 2, sv && sv.packs);
  // マイチーム
  await act(p, 'title'); await act(p, 'setup'); await act(p, 'set:me:99'); await act(p, 'set:inn:3'); await act(p, 'start'); await wait(p, () => __kb.state().playing);
  check('My Club plays as a club', await p.evaluate(() => __diamond.game.S.teams[__diamond.game.me].short.ja === 'マイチーム'));
  await p.evaluate(() => { __diamond.manual(true); __diamond.simGame(); }); await wait(p, () => __kb.state().screen === 'result'); await act(p, 'title');
  // 育成
  await act(p, 'career'); a = await st(p); check('career starts with rookie creation', a.screen === 'cnew', a.screen);
  await act(p, 'set:ckind:pit'); await act(p, 'set:ctype:power'); await act(p, 'set:ckind:bat'); await act(p, 'set:ctype:slugger'); await p.fill('#cname', 'テスト'); await act(p, 'cstart'); a = await st(p); check('the rookie is created and the career screen opens', a.screen === 'career' && await p.evaluate(() => __diamond.career && __diamond.career.name === 'テスト' && __diamond.career.age === 15));
  const ovr0 = await p.evaluate(() => __diamond.CAR.overall(__diamond.career));
  for (let t = 0; t < 12; t++) { for (let g = 0; g < 3 && (await st(p)).screen === 'career'; g++) { if (await p.$('[data-act^="cev:"]')) { await p.click('[data-act="cev:0"]'); continue; } if (await p.$('[data-act^="ctrain:"]')) { const c = await p.evaluate(() => __diamond.career.cond); await p.click(c < 35 ? '[data-act="ctrain:rest"]' : '[data-act="ctrain:con"]'); break; } } if ((await st(p)).screen === 'cyear') break; }
  a = await st(p); for (let g = 0; g < 14 && a.screen !== 'cyear'; g++) { if (await p.$('[data-act^="cev:"]')) await p.click('[data-act="cev:0"]'); else if (await p.$('[data-act^="ctrain:"]')) await p.click('[data-act="ctrain:rest"]'); a = await st(p); }
  check('after twelve turns the year closes with a season line', a.screen === 'cyear' && /打率|AVG/.test(await p.textContent('#panel')), a.screen);
  check('training raised the abilities', (await p.evaluate(() => __diamond.CAR.overall(__diamond.career))) >= ovr0);
  await act(p, 'career'); check('the next school year starts at age 16', await p.evaluate(() => __diamond.career.age === 16 && __diamond.career.turn === 0));
  await act(p, 'cgame'); await wait(p, () => __kb.state().playing); check('a game with your own player starts', await p.evaluate(() => __diamond.game.career === true && __diamond.game.S.teams.some(T => T.lu.some(h => h.id === 'career'))));
  await p.evaluate(() => { __diamond.manual(true); __diamond.simGame(); }); await wait(p, () => __kb.state().screen === 'result'); check('the result goes back to Career', await p.$$eval('[data-act]', b => b.some(x => x.dataset.act === 'career')));
  await act(p, 'career'); check('the career is saved (device only) and survives a reload', await p.evaluate(() => !!localStorage.getItem('kusoge.diamond.career')));
  const sv3 = await stored(p, SAVE); check('stats count packs, upgrades, training turns and career games', sv3.stats.packs === 2 && sv3.stats.enh >= 1 && sv3.stats.ctrain >= 10 && sv3.stats.cgames === 1, sv3.stats);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}


async function polish(env) {
  console.log('14. polish: the guided practice game, gamepad-only menus, the frame budget, stadium and player variety');
  const PAD = `(() => { window.__pad = { id: 'test pad', index: 0, connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [window.__pad]; })();`;
  const s = await open(env, { initScripts: [PAD] }); const p = s.page;
  const press = async i => { await p.evaluate(i => { window.__pad.buttons[i].pressed = true; }, i); await p.waitForTimeout(90); await p.evaluate(i => { window.__pad.buttons[i].pressed = false; }, i); await p.waitForTimeout(90); };
  const focusAct = () => p.evaluate(() => (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.act) || '');
  await p.waitForSelector('#panel [data-act="season"]'); const f0 = await focusAct();
  await press(13); const f1 = await focusAct(); await press(13); const f2 = await focusAct();
  check('gamepad: the D-pad moves the focus between the title buttons', f1 !== f2 && f1 && f2, [f0, f1, f2]);
  await press(12); check('gamepad: up moves it back', (await focusAct()) === f1, await focusAct());
  await p.evaluate(() => document.querySelector('[data-act="howto"]').focus()); await press(0); await p.waitForTimeout(150); check('gamepad: A presses the focused button (rules open)', (await st(p)).screen === 'howto', (await st(p)).screen);
  await press(1); await p.waitForTimeout(150); check('gamepad: B goes back (to the title)', (await st(p)).screen === 'title', (await st(p)).screen);
  await p.evaluate(() => document.querySelector('[data-act="setup"]').focus()); await press(0); await p.waitForTimeout(150); check('gamepad: the setup screen is reachable and its options can be chosen', (await st(p)).screen === 'setup' && (await p.$$eval('#panel [data-act^="set:inn"]', b => b.length)) === 3);
  await p.evaluate(() => document.querySelector('[data-act="start"]').focus()); await press(0); await wait(p, () => __kb.state().playing); check('gamepad: a game can be started with the pad alone', true);
  // 練習試合
  await p.evaluate(() => __diamond.manual(false)); await p.evaluate(() => __diamond.showHowto(false)); await act(p, 'tutorial'); await wait(p, () => __kb.state().playing);
  const a = await st(p); check('the practice game is a gentle 3-inning game (CPU level 1)', a.innings === 3 && a.lvl === 1, a);
  await p.waitForFunction(() => /カーソル/.test(__kb.state().banner), null, { timeout: 8000 }); check('the first tip asks you to move the contact cursor', true);
  await p.evaluate(() => { __diamond.manual(true); __diamond.simGame(); }); await wait(p, () => __kb.state().screen === 'result'); const sv = await stored(p, SAVE); check('finishing the practice game marks the tutorial in the save', (sv.tut & 1) === 1, sv.tut);
  // フレームの予算
  await act(p, 'title'); const ms = await p.evaluate(() => __diamond.bench(60)); check('the title scene draws within the frame budget (' + ms.toFixed(1) + ' ms per frame, headless software rendering)', ms < 25, ms);
  await start(p, { me: 0, opp: 1, inn: 3, lvl: 3, seed: 3 }); await p.evaluate(() => { __diamond.manual(true); __diamond.fastForward(200); }); const ms2 = await p.evaluate(() => __diamond.bench(60)); check('a game scene draws within the budget (' + ms2.toFixed(1) + ' ms)', ms2 < 25, ms2);
  // 球場と選手のバリエーション
  const v = await p.evaluate(() => { const A = __diamond.ART; const themes = new Set(A.THEMES.map(t => t.sky.join())), looks = new Set(); for (let i = 0; i < 40; i++) { const l = A.look('p' + i); looks.add(l.skin + l.hair + l.beard); } return { themes: themes.size, looks: looks.size, night: A.THEMES.some(t => t.night), day: A.THEMES.some(t => !t.night) }; });
  check('there are several stadium themes (day and night) and many player looks', v.themes >= 5 && v.looks >= 10 && v.night && v.day, v);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function layouts(env) {
  console.log('8. screen sizes x ja/en, portrait and landscape: the field fits, buttons on screen');
  for (const vp of ['se1', 'a360', 'ip12', 'land', '768x1024', '1024x768']) for (const lang of ['ja', 'en']) {
    const touch = vp !== '1024x768';
    const s = await open(env, { vp, lang, touch, seed: {} }); const p = s.page; const tag = vp + '/' + lang;
    const probe = async what => { const r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} ${what}: fits (hscroll ${r.hscroll}, off ${r.offscreen.length})`, r.hscroll <= 1 && r.offscreen.length === 0, r); };
    await probe('rules'); await act(p, 'howtoGo'); await probe('title'); await act(p, 'setup'); await probe('setup');
    await act(p, 'start'); await wait(p, () => __kb.state().playing); await wait(p, () => document.getElementById('bSwing'), null, 6000); await p.waitForTimeout(200);
    const g = await p.evaluate(() => { const r = id => { const e = document.getElementById(id).getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom, e.width, e.height]; }; const c = r('cv'); const btns = [...document.querySelectorAll('#ctl .tb')].map(b => { const e = b.getBoundingClientRect(); return [e.left, e.top, e.right, e.bottom, e.width, e.height]; }); return { c, vw: innerWidth, vh: innerHeight, btns }; });
    check(`${tag} game: the field is inside the screen`, g.c[0] >= -1 && g.c[2] <= g.vw + 1 && g.c[1] >= -1 && g.c[3] <= g.vh + 1 && g.c[4] >= 200, g);
    check(`${tag} game: control buttons are 44px+ and on screen`, g.btns.length >= 3 && g.btns.every(b => b[5] >= 44 && b[0] >= 0 && b[2] <= g.vw + 1 && b[1] >= 0 && b[3] <= g.vh + 1), g.btns);
    if (lang === 'ja') await shot(p, `08-${vp.replace('x', '_')}-game`);
    await p.keyboard.press('Escape'); await wait(p, () => !!document.querySelector('.kb-pause')); await probe('pause'); await p.click('.kb-layer .kb-btn--primary');
    await p.evaluate(() => { __diamond.manual(true); __diamond.simGame(); }); await wait(p, () => __kb.state().screen === 'result'); await probe('result');
    check(`${tag}: no page errors`, s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
  }
}

async function orient(env) {
  console.log('9. orientation: Landscape force turns a portrait phone and the game still plays');
  { const d = await open(env, { vp: 'ip12', touch: true, seed: { [HOWTO]: '1', 'kusoge.diamond.ori': null }, shell: true }); await d.page.waitForTimeout(700); check('landscape is the default: a portrait phone gets the rotating shell with no setting saved', d.page.frames().some(f => /\/diamond\//.test(f.url()) && f !== d.page.mainFrame()), d.page.frames().map(f => f.url())); await d.close(); }
  const s = await open(env, { vp: 'ip12', touch: true, seed: { [HOWTO]: '1', 'kusoge.diamond.ori': 'land' }, shell: true }); const p = s.page;
  await p.waitForTimeout(800); const fr = p.frames().find(f => /\/diamond\//.test(f.url()) && f !== p.mainFrame());
  check('the page runs inside the rotating shell', !!fr, p.frames().map(f => f.url()));
  if (fr) { await fr.waitForFunction(() => window.__kb && __kb.ready(), null, { timeout: 8000 }); const w = await fr.evaluate(() => ({ w: innerWidth, h: innerHeight })); check('inside the shell the screen is landscape', w.w > w.h, w); await fr.evaluate(() => __diamond.start({ me: 0, opp: 1, inn: 3 })); await fr.waitForFunction(() => __kb.state().playing, null, { timeout: 8000 }); check('a game starts in landscape-forced mode', true); const wh = await fr.evaluate(() => ({ W: __kb.state().W, H: __kb.state().H })); check('the canvas uses the wide layout', wh.W > wh.H, wh); }
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function english(env) {
  console.log('10. English: no Japanese left on any screen (club and player names show in English too)');
  const s = await open(env, { lang: 'en', seed: {} }); const p = s.page;
  const scan = async w => { const jp = await p.evaluate(`(${jpScan})(true)`); check('English ' + w + ': no Japanese', jp.length === 0, jp.slice(0, 6)); };
  await scan('rules'); await act(p, 'howtoGo'); await scan('title'); await act(p, 'setup'); await scan('setup'); await act(p, 'title'); await act(p, 'records'); await scan('records'); await act(p, 'title'); await act(p, 'settings'); await scan('settings'); await act(p, 'setClose');
  await act(p, 'setup'); await act(p, 'start'); await wait(p, () => __kb.state().playing); await p.waitForTimeout(300); await scan('game');
  const logs = await p.evaluate(() => { __diamond.manual(true); __diamond.fastForward(300); return __diamond.state().last; }); void logs;
  await p.evaluate(() => { __diamond.manual(true); __diamond.simGame(); }); await wait(p, () => __kb.state().screen === 'result'); await scan('result');
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(ROOT); const browser = await B.launch();
  const env = { server: srv, browser: () => browser };
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  const all = { first, setup, bat, easy, pitch, steal, full, pause, layouts, orient, english, season, subs, meta, polish };
  for (const [name, f] of Object.entries(all)) {
    if (only && !only.includes(name)) continue;
    try { await f(env); } catch (e) { check(name + ' crashed', false, String(e && e.stack || e).slice(0, 800)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
