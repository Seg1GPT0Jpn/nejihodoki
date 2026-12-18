#!/usr/bin/env node
// ダイヤモンドデイズのオンライン対戦の通し（Playwright。本物のブラウザ2ページ ＋ Firebase エミュレーター ＋ database.rules.json の tr/diamond）。
//   node tools/tests/diamond-online-play.js [lobby,room,quick,real,cpu,layout]
// ・ロビーは common/turnroom.js のもの。試合のなかみは online.js のログを2ページが再生する。入力は ?debug の __diamond.olAuto（自分の番の投球・スイングを ai.js にまかせる）。real だけは本物のキー
// ・見ること：2ページが最後に同じ試合（点・状態の指紋）を持つ・もう一度（席と クラブの入れかえ）・コードで入る・クイックマッチ・CPU でうめる・320px のロビー・English
'use strict';
const path = require('path');
const fs = require('fs');
const server = require('./lib/server');
const B = require('./lib/browser');
const { jpScan } = require('./lib/layout');
const { newPage } = require('./rules/clients');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out', 'shots', 'diamond-online');
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + JSON.stringify(info).slice(0, 700)}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const HOWTO = 'kusoge.diamond.howto';
let emu, T, srv, browser;
const st = p => p.evaluate(() => __kb.state());
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});

async function mk(nick, o = {}) {
  const p = await newPage(browser, { url: srv.url }, T, nick, o.vp || { width: 844, height: 390 });
  await p.ctx.addInitScript(([k, l]) => { try { localStorage.setItem(k, '1'); localStorage.setItem('kusoge.diamond.ori', 'auto'); if (l) localStorage.setItem('kobo.lang', l); } catch (e) {} }, [HOWTO, o.lang || 'ja']);
  await p.goto(srv.url + '/diamond/?debug' + (o.q || ''));
  await p.waitForFunction(() => window.__kb && __kb.ready() && window.__diamond);
  return p;
}
async function openLobby(p) { await p.click('[data-act="olsetup"]'); await p.click('[data-act="olgo"]'); await p.waitForSelector('[data-ktr="quick"]', { timeout: 15000 }); }
const inGame = p => p.waitForFunction(() => { const s = __kb.state(); return s.online && s.playing; }, null, { timeout: 60000 });
const finished = (p, ms) => p.waitForFunction(() => __kb.state().screen === 'olresult', null, { timeout: ms || 240000 });
const final = p => p.evaluate(() => { const S = __diamond.game.S; return { runs: S.runs.slice(), hash: __diamond.E.hash(S), over: S.over, inn: S.inn, winner: S.result && S.result.winner, ta: S.teams[0].idx, tb: S.teams[1].idx, me: __diamond.game.me }; });
const errs = p => p.errs.filter(m => !/permission_denied|PERMISSION_DENIED/.test(m));
const noErr = (label, ...pages) => { const e = pages.flatMap(errs); check(label + ': no page errors', !e.length, e.slice(0, 4)); };

async function connect(label, via) {
  const A = await mk('Aoi'), Bp = await mk('Ben');
  await A.click('[data-act="olsetup"]'); await A.click('[data-act="set:inn:3"]'); await A.click('[data-act="title"]');
  await openLobby(A); await openLobby(Bp);
  let code = null;
  if (via === 'code') {
    await A.click('[data-ktr="make"]'); await A.waitForSelector('[data-ktr="codeshow"]', { timeout: 30000 });
    code = (await A.textContent('[data-ktr="codeshow"]')).replace(/\D/g, ''); check(label + ': the room shows a 6-digit code', /^\d{6}$/.test(code), code);
    await Bp.fill('[data-ktr="code"]', code); await Bp.click('[data-ktr="join"]');
    // 2席が うまると、ホストは かってに はじめる
  } else { await A.click('[data-ktr="quick"]'); await sleep(300); await Bp.click('[data-ktr="quick"]'); }
  await inGame(A); await inGame(Bp);
  return { A, Bp, code };
}
async function playOut(A, Bp, label) {
  for (const p of [A, Bp]) await p.evaluate(() => { __diamond.olAuto(true); __diamond.speed(8); });
  await Promise.all([finished(A), finished(Bp)]);
  const fa = await final(A), fb = await final(Bp);
  check(label + ': both pages finished the same game (score)', fa.over && fb.over && fa.runs.join() === fb.runs.join(), { fa, fb });
  check(label + ': identical final state hash on both pages', fa.hash === fb.hash, { a: fa.hash, b: fb.hash });
  check(label + ': both pages agree on the winner and the result screen', fa.winner === fb.winner && /勝利|敗戦|引き分け/.test(await A.textContent('#panel')) && /勝利|敗戦|引き分け/.test(await Bp.textContent('#panel')), { w: [fa.winner, fb.winner] });
  return { fa, fb };
}

async function lobby() {
  console.log('1. lobby: the title button, the host options, 320px ja/en');
  for (const lang of ['ja', 'en']) {
    const p = await mk('Aoi', { vp: { width: 320, height: 568 }, lang });
    check(lang + ': the title has the Online button', !!(await p.$('[data-act="olsetup"]')), null);
    await p.click('[data-act="olsetup"]'); check(lang + ': the host options (clubs, innings, level, DH, mercy) show', (await p.$$('#panel .tm .opt')).length >= 24 && !!(await p.$('[data-act="set:inn:3"]')) && !!(await p.$('input[data-chk="mercy"]')), null);
    const fit = await p.evaluate(() => { const r = document.querySelector('#panel').getBoundingClientRect(); return [r.left, r.right, innerWidth, document.documentElement.scrollWidth]; });
    check(lang + ': the options fit 320 px', fit[0] >= 0 && fit[1] <= fit[2] + 1 && fit[3] <= fit[2] + 1, fit);
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English online options: no Japanese', jp.length === 0, jp.slice(0, 6)); }
    await p.click('[data-act="olgo"]'); await p.waitForSelector('[data-ktr="quick"]', { timeout: 15000 });
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English lobby: no Japanese', jp.length === 0, jp.slice(0, 6)); }
    const fit2 = await p.evaluate(() => { const r = document.querySelector('.ktr-card').getBoundingClientRect(); return [r.left, r.right, innerWidth]; }); check(lang + ': the lobby fits 320 px', fit2[0] >= 0 && fit2[1] <= fit2[2] + 1, fit2);
    await shot(p, 'lobby-' + lang); noErr('lobby ' + lang, p); await p.ctx.close();
  }
}
async function room() {
  console.log('2. room with a code: a whole 3-inning game between two pages, then a rematch with the seats and clubs swapped');
  const { A, Bp, code } = await connect('room', 'code');
  const sa = await st(A), sb = await st(Bp);
  check('room: two different seats, one game', sa.me !== sb.me && sa.me >= 0 && sb.me >= 0 && sa.innings === 5 || sa.innings === 3 || sa.innings === 9, [sa.me, sb.me]);
  await shot(A, 'game-a'); await shot(Bp, 'game-b');
  const r1 = await playOut(A, Bp, 'room game 1');
  await shot(A, 'result-a');
  for (const p of [A, Bp]) await p.click('[data-act="olagain"]');
  await Promise.all([A, Bp].map(p => p.waitForFunction(() => { const s = __kb.state(); return s.online && s.playing && s.runs[0] === 0 && s.runs[1] === 0; }, null, { timeout: 60000 })));
  const m2 = [await final(A), await final(Bp)];
  check('rematch: the seats and clubs are swapped (each person keeps their club)', m2[0].me !== r1.fa.me && m2[1].me !== r1.fb.me && m2[0].ta === r1.fa.tb && m2[0].tb === r1.fa.ta, { before: [r1.fa.ta, r1.fa.tb, r1.fa.me], after: [m2[0].ta, m2[0].tb, m2[0].me] });
  await playOut(A, Bp, 'room game 2');
  const sv = await A.evaluate(() => JSON.parse(localStorage.getItem('kusoge.diamond.save'))); check('the save counts the online games', sv.stats.online === 2, sv.stats.online);
  for (const p of [A, Bp]) await p.click('[data-act="olleave"]');
  await sleep(500); check('leaving goes back to the title', (await st(A)).screen === 'title', (await st(A)).screen);
  noErr('room', A, Bp); await A.ctx.close(); await Bp.ctx.close();
}
async function quick() {
  console.log('3. quick match: two pages are grouped without a code');
  const { A, Bp } = await connect('quick', 'quick');
  const sa = await st(A), sb = await st(Bp); check('quick: both are in an online game', sa.online && sb.online && sa.me !== sb.me, [sa.me, sb.me]);
  await playOut(A, Bp, 'quick game');
  noErr('quick', A, Bp); await A.ctx.close(); await Bp.ctx.close();
}
async function real() {
  console.log('4. real keys: one pitch (ring) and one swing (timing) across two pages');
  const { A, Bp } = await connect('real', 'code');
  const pages = [A, Bp], me = await Promise.all(pages.map(async p => (await st(p)).me));
  // 表の1球目は 後攻の席（1）が投げる
  const P = pages[me.indexOf(1)], Bt = pages[me.indexOf(0)];
  await P.waitForFunction(() => __kb.state().ui === 'aim' && __kb.state().humanPitch, null, { timeout: 30000 });
  await P.keyboard.press('Space'); await P.waitForFunction(() => __kb.state().ui === 'ring', null, { timeout: 5000 });
  await sleep(700); await P.keyboard.press('Space');
  await Bt.waitForFunction(() => __kb.state().ui === 'flight', null, { timeout: 20000 }); check('real: the batter page sees the pitch in flight', true, null);
  // タイミングよく打つ
  const t0 = Date.now(); let pressed = false;
  while (Date.now() - t0 < 6000 && !pressed) { const x = await Bt.evaluate(() => ({ f: __diamond.ui.f, N: __diamond.ui.olPitch ? __diamond.ui.olPitch.N : 0, ui: __kb.state().ui })); if (x.ui !== 'flight') break; if (x.N && x.f >= x.N - 6) { await Bt.keyboard.press('Space'); pressed = true; } }
  check('real: the swing was sent', pressed, null);
  await Promise.all(pages.map(p => p.waitForFunction(() => { const s = __kb.state(); return s.ui === 'result' || s.pc >= 1 || (s.last && s.last.k); }, null, { timeout: 20000 })));
  const la = await Promise.all(pages.map(p => p.evaluate(() => { const S = __diamond.game.S; return { pc: S.pc, k: S.last && S.last.k, h: __diamond.E.hash(S) }; })));
  check('real: both pages show the same result of that pitch', la[0].k === la[1].k && la[0].pc === la[1].pc, la);
  await sleep(1500); await shot(Bt, 'real-batter'); await shot(P, 'real-pitcher');
  noErr('real', A, Bp); await A.ctx.close(); await Bp.ctx.close();
}
async function cpu() {
  console.log('5. CPU fill: a host who starts alone gets a CPU at the level chosen, and the game finishes');
  const A = await mk('Aoi'); await A.click('[data-act="olsetup"]'); await A.click('[data-act="set:inn:3"]'); await A.click('[data-act="set:lvl:9"]'); await A.click('[data-act="olgo"]'); await A.waitForSelector('[data-ktr="make"]', { timeout: 15000 });
  await A.click('[data-ktr="make"]'); await A.waitForFunction(() => { const b = document.querySelector('[data-ktr="start"]'); return b && !b.disabled; }, null, { timeout: 30000 });
  await A.click('[data-ktr="start"]'); await inGame(A);
  const s = await A.evaluate(() => ({ lv: __diamond.game.S.opts.lv, cpu: __diamond.game.S.opts.cpu })); check('cpu: the empty seat is a CPU at level 9', s.lv === 9 && s.cpu.some(Boolean), s);
  await A.evaluate(() => { __diamond.olAuto(true); __diamond.speed(8); }); await finished(A, 300000);
  check('cpu: the game against the CPU finishes with a result', (await final(A)).over, null);
  noErr('cpu', A); await A.ctx.close();
}
async function layout() {
  console.log('6. the online game screen fits phones and shows the right buttons');
  for (const vp of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 667, height: 375 }]) {
    const { A, Bp } = await connect('layout', 'code');
    for (const p of [A, Bp]) await p.setViewportSize(vp);
    await Promise.all([A, Bp].map(p => p.waitForFunction(() => __kb.state().ui === 'aim', null, { timeout: 30000 }))); await sleep(400);
    const r = await Promise.all([A, Bp].map(p => p.evaluate(() => { const c = document.getElementById('cv').getBoundingClientRect(); return { l: c.left, r: c.right, t: c.top, b: c.bottom, w: innerWidth, h: innerHeight, hs: document.documentElement.scrollWidth, ids: [...document.querySelectorAll('#ctl .tb')].map(x => x.id) }; })));
    check(`${vp.width}x${vp.height}: the field is inside the screen on both pages`, r.every(x => x.l >= -1 && x.r <= x.w + 1 && x.hs <= x.w + 1), r);
    check(`${vp.width}x${vp.height}: one page has pitch buttons and the other swing buttons`, r.some(x => x.ids.includes('bThrow')) && r.some(x => x.ids.includes('bSwing')), r.map(x => x.ids));
    await A.ctx.close(); await Bp.ctx.close();
  }
}

(async () => {
  const only = process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2].split(',') : null;
  emu = await require('./rules/emulator').start({});
  const rules = fs.readFileSync(path.join(ROOT, 'database.rules.json'), 'utf8');
  const r = await fetch(`http://127.0.0.1:${emu.ports.database}/.settings/rules.json?ns=${emu.ns}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: rules });
  if (!r.ok) { console.error('rules rejected', await r.text()); process.exit(2); }
  T = { name: 'emulator', emu: true, ports: emu.ports, ns: emu.ns };
  srv = await server.start(); browser = await B.launch();
  const t0 = Date.now();
  for (const f of [lobby, room, quick, real, cpu, layout]) {
    if (only && !only.includes(f.name)) continue;
    try { await f(); } catch (e) { check(f.name + ' crashed', false, String(e && e.stack || e).slice(0, 900)); }
  }
  await browser.close(); await srv.close(); await emu.stop();
  const fail = results.filter(x => !x.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
