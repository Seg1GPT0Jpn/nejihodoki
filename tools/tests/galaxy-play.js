#!/usr/bin/env node
// ぐるぐる星わたりの通しプレイ（Playwright）。キーボード・タッチ（CDP）・ゲームパッドは本物の入力。?debug の window.__kb / __galaxy は状態を読む・
// 「手動の刻み」（__galaxy.manual(true) → hold / stepN：ループを止めて、決まった入力で n フレームだけ進める）だけに使う。
//   node tools/tests/galaxy-play.js [first,story,hub,rooms,keys,proofs,touch,jumps,taps,pause,save,files,volume,gamepad,english,orient,layouts,boss,perf,nogl,settings]
// 1. 初回のあそびかた→ほしみ台  2. ゲートとミッションえらび・ロック  3. 本物のキーで歩く（星の表面にいる）・ジャンプ・スピン・ドスン  4. 保存した証明（ボットの入力）を、
// ページの本物のエンジンで全10ミッション再生  5. タッチのスティック・ボタン・カメラ  6. 一時停止  7. 保存と再読み込み  8. ゲームパッド  9. 英語  10. 画面のむき  11. 画面サイズ×ja/en
// 12. 速さ（FPS・画質の自動調整）  13. WebGL なしの案内  14. せってい（たすけ・うごきをへらす・かるい描画）
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');
const { jpScan, layoutProbe } = require('./lib/layout');
const E = require('../../galaxy/engine.js');
const LV = require('../../galaxy/levels.js');
const PROOFS = require('../../galaxy/proofs.js');
const bk = id => { const m = LV.def(id.replace(/([mxv]\d|hunt)$/, '')).missions.find(x => x.id === id); return id + (m.rev ? 'r' + m.rev : ''); }; // ベストタイムの 名前（作りなおした コースは あたらしい 名前）

const OUT = path.join(__dirname, 'out', 'shots', 'galaxy-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 600)}`); };
const SAVE = 'kusoge.galaxy.save', HOWTO = 'kusoge.galaxy.howto', ORI = 'kusoge.galaxy.ori';
const st = p => p.evaluate(() => __kb.state());
const sleep = (p, ms) => p.waitForTimeout(ms);
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});
const wait = (p, f, arg, t) => p.waitForFunction(f, arg, { timeout: t || 15000 });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// さいしょの とびら（「がめんに タッチ」）。本物の クリック／タップで 開ける
const gate = async (p, touch) => { if (await p.locator('#ovOpen').isVisible()) { await (touch ? p.tap('#ovOpen') : p.click('#ovOpen')); await wait(p, () => document.getElementById('ovOpen').hidden && !document.getElementById('ovTitle').hidden); } };
async function open(env, o = {}) {
  const touch = !!o.touch;
  const s = await B.newSession(env, { vp: V.pick(o.vp || 'ip12')[0], lang: o.lang || 'ja', seed: o.seed || { [HOWTO]: '1' }, isMobile: touch, hasTouch: touch, initScripts: o.initScripts, noGl: o.noGl });
  await s.goto('/galaxy/?debug' + (o.query || ''));
  if (!o.noGl) await s.page.waitForFunction(() => window.__kb && __kb.ready() && window.__galaxy, null, { timeout: 15000 });
  if (!o.noGl && !o.gate) await gate(s.page, touch);
  return s;
}
// タイトル → データえらび（6つの星）→ カーソルの ある 星 →「このデータで あそぶ」か「あたらしく はじめる」。ぜんぶ 本物の クリック／タップ。
// 新しい データは プロローグが 出る：scene: true なら そのまま、ふつうは とばして 先へ
async function go(p, o = {}) {
  const hit = sel => (o.touch ? p.tap(sel) : p.click(sel)); await gate(p, o.touch); await hit('#tGo'); await wait(p, () => __kb.state().files); const f = (await st(p)).files, had = !!f.info[f.sel - 1];
  await hit(`#fiGrid .fp[data-s="${f.sel}"]`); await hit(`#fdBody [data-a="${had ? 'play' : 'new'}"]`);
  if (!had && !o.scene) { await wait(p, () => __kb.state().scene === 'prologue'); await p.keyboard.press('Escape'); await wait(p, () => !__kb.state().scene); }
}
// ミッションを（本物のクリックで）はじめる：タイトル → ほしみ台 → ゲート → ミッション。noIntro=true でフライインを飛ばす
async function startReal(p, gal, mid) {
  const a = await st(p);
  if (a.title) await go(p);
  await wait(p, () => __kb.state().mode === 'hub');
  await p.evaluate(g => __galaxy.openSelect(g), gal); await wait(p, () => __kb.state().sel);
  await p.locator(`#selBody .qm[data-m="${mid}"]`).click(); await wait(p, () => __kb.state().mode === 'play');
  await p.keyboard.press('Space'); await wait(p, () => !__kb.state().intro, null, 8000);
  if ((await st(p)).scene) { await p.keyboard.press('Escape'); await wait(p, () => !__kb.state().scene); } // the arrival scene of a galaxy seen for the first time
}
// ほしみ台の 門（ドア・あおぼし）の d だけ 手前に 立って、そちらを 向く
const put = (p, id, d) => p.evaluate(([id, d]) => { const G = __galaxy, S = G.S, E = G.E, V = E.vec, i = S.L.eidx[id], e = S.L.ents[i], q = S.ep[i], u = E.entUp(S, i), room = G.G.mid !== 'free', o = e.door ? S.xf[S.L.idx['h' + e.door]].p : null, s = V.norm(o ? E.projT(V.sub(q, o), u) : room ? [0, 0, 1] : E.perp(u)); const h = E.sdfW(S, e.bi, q)[0]; G.setPos(V.add(q, V.add(V.mul(u, 0.55 - h), V.mul(s, d))), u); S.cam.fw = V.norm(E.projT(V.sub(q, S.h.x), u)); S.cam.up = u.slice(); }, [id, d]);
const holdKeys = async (p, keys, ms) => { for (const k of keys) await p.keyboard.down(k); await sleep(p, ms); for (const k of keys) await p.keyboard.up(k); };

async function first(env) {
  console.log('1. first visit: how to play, then the Stargazer Deck');
  const s = await open(env, { seed: {} }); const p = s.page; let a = await st(p);
  check('starts on the title with the 3D deck behind it', a.title && a.mode === 'title' && a.tris > 100, a);
  await go(p, { scene: true }); await wait(p, () => __kb.state().scene === 'prologue'); check('the first start plays the prologue', true);
  await p.keyboard.press('Escape'); await wait(p, () => !__kb.state().scene); a = await st(p); check('then shows how to play', a.howto, a); await shot(p, 'howto');
  await p.click('#howtoGo'); await wait(p, () => __kb.state().mode === 'hub'); a = await st(p); check('then the hub (Stargazer Deck)', a.mode === 'hub' && a.gid === 'hub' && a.playing, a);
  check('how-to is remembered', (await p.evaluate(k => localStorage.getItem(k), HOWTO)) === '1');
  check('no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}

// おはなし：本物の キー・タッチ・パッドで、プロローグ → とばす → ほしみ台 → 銀河 → シャード
async function story(env) {
  console.log('1b. story with real input: prologue, skip, hub talk, book, arrival, star and resolution, no repeats, old saves');
  const save = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), SAVE), none = p => wait(p, () => !__kb.state().scene, null, 20000);
  // Space で 送る：文字が出きる → つぎの せりふ
  let s = await open(env, { vp: '1024x640', seed: {} }), p = s.page; await go(p, { scene: true }); await wait(p, () => __kb.state().line);
  let l0 = (await st(p)).line, f0 = (await st(p)).frame; await sleep(p, 250); await p.keyboard.press('Space'); await sleep(p, 250); check('Space shows the whole line first', (await p.locator('#dlgTxt').innerText()).length >= l0.length - 1 || (await st(p)).line !== l0, l0);
  const seen = new Set([l0]); for (let i = 0; i < 60 && seen.size < 4; i++) { await p.keyboard.press('Space'); await sleep(p, 250); const a = await st(p); if (a.line) seen.add(a.line); } check('Space goes on line by line', seen.size >= 4, [...seen]); await shot(p, 'story-prologue');
  check('the rules stand still during a scene', (await st(p)).frame === f0); await p.keyboard.press('Escape'); await none(p); check('Esc skips to how to play', (await st(p)).howto);
  await p.click('#howtoGo'); await wait(p, () => __kb.state().mode === 'hub'); check('the prologue is remembered', ((await save(p)).sn.a & 1) === 1, await save(p));
  // 灯台もりの トモリまで 本当に歩いて、スピンで 話す
  await p.keyboard.down('KeyW'); try { await wait(p, () => __kb.state().near === 'tomori', null, 15000); } catch (e) {} await p.keyboard.up('KeyW'); check('walking up to the keeper offers to talk', (await st(p)).near === 'tomori' && await p.locator('#talkBtn').isVisible(), await st(p));
  await sleep(p, 300); await p.keyboard.press('KeyJ', { delay: 90 }); await wait(p, () => __kb.state().scene === 'talk_tomori'); await wait(p, () => __kb.state().line); check('J (spin) talks to her', true); await shot(p, 'story-talk');
  for (let i = 0; i < 40 && (await st(p)).scene; i++) { await p.keyboard.press('Enter'); await sleep(p, 150); } check('Enter reads to the end and the walk goes on', !(await st(p)).scene && (await st(p)).mode === 'hub'); const fr = (await st(p)).frame; await sleep(p, 400); check('the hub runs again', (await st(p)).frame > fr);
  // 銀河：であい → 記録した クリアの 入力 → おわりの 場面 → けっか
  await startAt(p, 'g1', 'g1m1'); await wait(p, () => __kb.state().scene === 'g1_arrive', null, 12000); check('the first visit to a galaxy plays its arrival', true); await wait(p, () => __kb.state().line); await shot(p, 'story-arrive'); await p.keyboard.press('Escape'); await none(p);
  await clearNow(p, 'g1m1'); await wait(p, () => __kb.state().scene, null, 12000); let a = await st(p); check('taking the star plays the resolution', /^g1m1/.test(a.scene) || /g1/.test(a.scene), a.scene); check('the star is already saved while it plays', (await save(p)).pts === 1, await save(p)); await wait(p, () => __kb.state().line); await shot(p, 'story-resolve');
  await p.keyboard.press('Escape'); await wait(p, () => __kb.state().resultShown); check('then the result', true);
  // くりかえさない
  await startAt(p, 'g1', 'g1m1'); await sleep(p, 700); a = await st(p); check('a retry has no scene before it', !a.scene && a.mode === 'play', a); await clearNow(p, 'g1m1'); await wait(p, () => __kb.state().resultShown, null, 12000); check('and none after the star', !(await st(p)).scene);
  // ほしみ台に もどると 本すじの つづき。いちど見たら 出ない
  await p.evaluate(() => __galaxy.enterHub()); await wait(p, () => __kb.state().scene === 'first'); check('the first star brings the next beat of the story to the hub', true); await p.keyboard.press('Escape'); await none(p); await p.evaluate(() => __galaxy.enterHub()); await sleep(p, 500); check('which does not repeat', !(await st(p)).scene);
  // 一覧から もういちど・絵本
  await p.evaluate(() => __galaxy.showTitle()); await p.click('#tStory'); check('the story list opens from the title', (await st(p)).story); await p.locator('#stBody .qm[data-s="prologue"]').click(); await wait(p, () => __kb.state().scene === 'prologue'); check('a seen scene plays again', true); await p.keyboard.press('Escape'); await wait(p, () => __kb.state().story);
  await p.locator('#stTabs [data-t="book"]').click(); await p.locator('#stBody .qm[data-s="c1"]').click(); await wait(p, () => __kb.state().scene === 'c1' && __kb.state().line); check('the first chapter opens in a book frame', await p.evaluate(() => document.body.classList.contains('book'))); await shot(p, 'story-book');
  for (let i = 0; i < 90 && (await st(p)).scene; i++) { await p.keyboard.press('Space'); await sleep(p, 150); } check('reading to the last page comes back to the list, marked as read', (await st(p)).story && ((await save(p)).sn.b & 1) === 1); await p.click('#stClose'); check('closing returns to the title', (await st(p)).title);
  const lp = await p.evaluate(() => new Promise(res => { let n = 0; const l = __kb.state().loops, f = () => { if (++n < 12) requestAnimationFrame(f); else res([__kb.state().loops - l, n]); }; requestAnimationFrame(f); })); check('after many scenes there is still one draw loop (one step per frame)', lp[0] <= lp[1] + 1, lp);
  check('no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
  // タッチ
  s = await open(env, { vp: 'ip12', touch: true, seed: {} }); p = s.page; await go(p, { scene: true, touch: true }); await wait(p, () => __kb.state().line); l0 = (await st(p)).line; for (let i = 0; i < 20 && (await st(p)).line === l0; i++) { await p.touchscreen.tap(180, 300); await sleep(p, 200); } check('[touch] a tap goes on', (await st(p)).line !== l0); await p.tap('#scSkip'); await none(p); check('[touch] the Skip button skips', (await st(p)).howto); check('[touch] no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, s.log.pageErrors); await s.close();
  // ゲームパッド
  const init = `(() => { const pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), timestamp: 1 }; window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null]; })();`;
  s = await open(env, { vp: '1024x640', seed: {}, initScripts: [init] }); p = s.page; const press = async i => { await p.evaluate(i => { __pad.buttons[i].pressed = true; }, i); await sleep(p, 180); await p.evaluate(i => { __pad.buttons[i].pressed = false; }, i); await sleep(p, 180); };
  await go(p, { scene: true }); await wait(p, () => __kb.state().line); l0 = (await st(p)).line; for (let i = 0; i < 12 && (await st(p)).line === l0; i++) await press(0); check('[pad] A goes on', (await st(p)).line !== l0); await press(1); await none(p); check('[pad] B skips', (await st(p)).howto); check('[pad] no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, s.log.pageErrors); await s.close();
  // 前の版の セーブ（sn なし）：プロローグも、クリアずみの 銀河の 場面も 出ない。記録は そのまま
  const old = { v: 1, pts: 10, sh: { g1: 31 - 16 + 32, g2: 7, g3: 3 }, lm: {}, bt: { g1m1: 900 }, un: 7, rk: { g1m1: 2 }, cn: 77, cr: 0, stats: { plays: 30, clears: 12, boss: 1 }, set: { sens: 1, ac: 1, tc: 'auto' }, tut: 1 };
  s = await open(env, { vp: '1024x640', seed: { [HOWTO]: '1', [SAVE]: JSON.stringify(old) } }); p = s.page; const p0 = (await st(p)).save; check('[old save] shards, times, ranks, coins are kept', p0.pts === 10 && p0.bt.g1m1 === 900 && p0.rk.g1m1 === 2 && p0.cn === 77 && p0.sh.g1 === 47, p0);
  await go(p); await wait(p, () => __kb.state().mode === 'hub'); await sleep(p, 500); a = await st(p); check('[old save] straight to the hub: no prologue, no how-to; the new house is shown', a.scene === 'rebuilt' && !a.howto && a.mode === 'hub', a); await p.keyboard.press('Escape'); await none(p); await p.evaluate(() => __galaxy.enterHub()); await sleep(p, 500); check('[old save] once, with no backlog of other scenes', !(await st(p)).scene, (await st(p)).scene);
  await startAt(p, 'g1', 'g1m1'); await sleep(p, 700); a = await st(p); check('[old save] a cleared mission starts without a scene', !a.scene && a.mode === 'play' && !a.intro, a); await p.evaluate(() => { __galaxy.enterHub(); __galaxy.showTitle(); }); check('[old save] the quick route to the galaxies is on the title', await p.locator('#tSel').isVisible()); await p.click('#tSel'); await wait(p, () => __kb.state().sel); check('[old save] and opens the list at once', true);
  check('[old save] no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}
// 本物のクリックで はじめて、フライインだけ とばす（場面は とばさない）
async function startAt(p, gal, mid) { await p.evaluate(g => { __galaxy.enterHub({ quiet: true }); __galaxy.openSelect(g); }, gal); await wait(p, () => __kb.state().sel); await p.locator(`#selBody .qm[data-m="${mid}"]`).click(); await wait(p, () => __kb.state().mode === 'play' && __kb.state().intro); await p.keyboard.press('Space'); await wait(p, () => !__kb.state().intro, null, 8000); }
// 記録した クリアを 同じ 状態から ながす（場面の しるしは そのまま）
async function clearNow(p, mid) { await p.evaluate(([mid, rec]) => { __galaxy.manual(true); __galaxy.startMission(mid.replace(/m.*/, ''), mid, { noIntro: true }); __galaxy.G.intro = false; __galaxy.runRec(rec); __galaxy.release(); __galaxy.manual(false); }, [mid, E.unrle(PROOFS[mid].rec)]); }

async function hub(env) {
  console.log('2. gates, galaxy list, locks');
  const s = await open(env); const p = s.page; await go(p); await wait(p, () => __kb.state().mode === 'hub');
  await p.evaluate(() => __galaxy.openSelect('g1')); let a = await st(p); check('the mission list opens', a.sel && a.paused, a);
  check('galaxy 1 lists 5 missions, the Lumi hunt, the hidden star and the challenge', (await p.locator('#selBody .qm').count()) === 8); check('22 galaxy tabs', (await p.locator('#selTabs button').count()) === 22);
  await p.locator('#selTabs button[data-g="g2"]').click(); check('the ice galaxy is locked at first', (await p.locator('#selBody .qm:disabled').count()) === (await p.locator('#selBody .qm').count()) && (await p.locator('#selBody .qm').count()) === 6, await p.locator('#selBody').innerText());
  await shot(p, 'select-locked'); await p.click('#selClose'); a = await st(p); check('closing resumes the hub', !a.sel && !a.paused && a.mode === 'hub', a);
  // walk for real: the deck → the boathouse door → the blue star → its galaxies → the missions
  await put(p, 'doorr1', 4.2); await p.keyboard.down('KeyW'); try { await wait(p, () => __kb.state().room === 'r1', null, 12000); } catch (e) {} await p.keyboard.up('KeyW'); a = await st(p); check('walking into a door leads into its room', a.room === 'r1' && a.mode === 'hub', a); await sleep(p, 400); await shot(p, 'room-door');
  await p.keyboard.down('KeyW'); try { await wait(p, () => __kb.state().sky, null, 12000); } catch (e) {} await p.keyboard.up('KeyW'); a = await st(p); check('walking on under the star touches it and it lifts you', a.sky && a.sky.id === 'r1', a);
  await wait(p, () => __kb.state().sky.ph === 'view'); a = await st(p); check('only the galaxies of this room come into view', a.sky.gals.join() === 'g1,g2,g3,g4', a.sky); const tx = await p.locator('#skGrid').innerText(); check('locked ones say how many more shards they need', /あと ★3 こで ひらく/.test(tx) && /あと ★8 こで ひらく/.test(tx), tx); await sleep(p, 500); await shot(p, 'select-gate');
  await p.locator('#skGrid [data-g="g2"]').click(); await sleep(p, 200); check('a locked galaxy does not start', (await st(p)).sky.ph === 'view'); await p.locator('#skGrid [data-g="g1"]').click(); await wait(p, () => __kb.state().sel); a = await st(p); check('choosing one flies there and opens its missions', a.sel && a.sky.ph === 'sel', a);
  await p.locator('#selBody .qm').first().click(); await wait(p, () => __kb.state().mode === 'play'); a = await st(p); check('a mission starts with the fly-in', a.mid === 'g1m1' && a.intro, a);
  await sleep(p, 900); await shot(p, 'flyin'); await p.keyboard.press('Space'); await wait(p, () => !__kb.state().intro); await wait(p, () => __kb.state().scene === 'g1_arrive'); check('the first visit opens with the arrival scene', true);
  check('no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}

// へや：ぜんぶの へやと 銀河へ、キー・ゆび・パッドで 行けること。もどる 場所・むかしの データ・画面の 大きさ
async function rooms(env) {
  console.log('2b. rooms and blue stars: every room and galaxy, by keys, finger and pad; returning; old saves; layouts');
  const RM = require('../../galaxy/rooms.js'), full = { v: 1, sh: {}, tut: 1, cn: 3000, stats: { gauntlet: 1, final: 1 }, sn: { a: 0x3ffff } }; for (const g of LV.GALAXIES) if (g.id !== 'g13') LV.def(g.id).missions.forEach((m, i) => { if (m.kind !== 'hunt') full.sh[g.id] = full.sh[g.id] | (1 << i); });
  const pad = `(() => { const pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), timestamp: 1 }; window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null]; })();`;
  const calm = async p => { for (let i = 0; i < 12; i++) { const a = await st(p); if (!a.scene) return; await p.keyboard.press('Escape'); await sleep(p, 250); } };
  for (const io of (process.env.IO || 'keys,touch,pad').split(',')) {
    const s = await open(env, { vp: io === 'touch' ? 'ip12' : '1024x640', touch: io === 'touch', initScripts: io === 'pad' ? [pad] : [], seed: { [HOWTO]: '1', [SAVE]: JSON.stringify(full) } }), p = s.page; await go(p, { touch: io === 'touch' }); await wait(p, () => __kb.state().mode === 'hub'); await calm(p); await p.evaluate(() => __galaxy.R.setQuality(0, true));
    let cdp = null, z = null; if (io === 'touch') { cdp = await s.ctx.newCDPSession(p); z = await p.evaluate(() => { const q = document.getElementById('stickz').getBoundingClientRect(); return { x: q.left + q.width * 0.45, y: q.top + q.height * 0.6 }; }); }
    const fwd = async on => { if (io === 'keys') return on ? p.keyboard.down('KeyW') : p.keyboard.up('KeyW'); if (io === 'pad') return p.evaluate(v => { __pad.axes[1] = v; }, on ? -1 : 0); if (on) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: z.x, y: z.y, id: 1 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: z.x, y: z.y - 60, id: 1 }] }); } else await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    const press = async b => { /* 画面が 出て すぐの ボタンは 数えない きまり */ if (b < 2) await sleep(p, 450); await p.evaluate(i => { __pad.buttons[i].pressed = true; }, b); await sleep(p, 160); await p.evaluate(i => { __pad.buttons[i].pressed = false; }, b); await sleep(p, 160); }, until = async (f, arg) => { try { await wait(p, f, arg, 12000); return true; } catch (e) { if (process.env.V) { const a = await st(p); console.log('      timeout', String(f).slice(0, 90), JSON.stringify([a.mode, a.room, a.sky, a.sel, a.paused, a.x, a.near])); } return false; } };
    const lost = [], wrong = [], back = [];
    for (const pl of RM.PLACES) { if (process.env.V) console.log('    ', io, pl.id, new Date().toISOString().slice(14, 19));
      if (pl.room) { await p.evaluate(() => __galaxy.enterHub({ quiet: true })); await sleep(p, 120); await put(p, 'door' + pl.id, 4); await fwd(true); const ok = await until(id => __kb.state().room === id, pl.id); await fwd(false); if (!ok) { lost.push(pl.id); console.log('    lost ' + pl.id, io, JSON.stringify(await st(p)).slice(0, 300)); continue; } await sleep(p, 250); } else { await p.evaluate(() => __galaxy.enterHub({ quiet: true })); await sleep(p, 120); await put(p, 'star' + pl.id, 4); }
      await fwd(true); const ok = await until(() => !!__kb.state().sky); await fwd(false); if (!ok) { lost.push('star ' + pl.id); console.log('    lost star ' + pl.id, io, JSON.stringify(await st(p)).slice(0, 300)); continue; }
      await until(() => __kb.state().sky && __kb.state().sky.ph === 'view'); if (io === 'keys') { await sleep(p, 350); await shot(p, 'sky-' + pl.id); }
      if ((await st(p)).sky.gals.join() !== pl.gals.join()) wrong.push(pl.id);
      for (let k = 0; k < pl.gals.length; k++) { const g = pl.gals[k];
        if (io === 'touch') { await p.tap(`#skGrid [data-g="${g}"]`); } else if (io === 'keys') { for (let t = 0; t < 8 && (await p.evaluate(() => document.activeElement.dataset.g)) !== g; t++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); } else { for (let t = 0; t < 8 && (await p.evaluate(() => document.activeElement.dataset.g)) !== g; t++) await press(15); await press(0); }
        const seen = await until(() => __kb.state().sel); if (!seen || (await p.locator('#selTitle').innerText()) !== LV.def(g).name.ja) { lost.push(g); if (!seen) continue; }
        if (io === 'touch') await p.tap('#selClose'); else if (io === 'keys') await p.keyboard.press('Escape'); else await press(1); if (!(await until(() => __kb.state().sky && __kb.state().sky.ph === 'view'))) back.push('list ' + g); }
      if (io === 'touch') await p.tap('#skyClose'); else if (io === 'keys') await p.keyboard.press('Escape'); else await press(1); await until(() => !__kb.state().sky); await sleep(p, 350); const a = await st(p); if (a.sky || a.mode !== 'hub' || a.room !== (pl.room ? pl.id : 'free') || a.paused) back.push(pl.id);
      if (pl.room) { await put(p, 'exit' + pl.id, 4); await p.evaluate(() => { const S = __galaxy.S, V = __galaxy.E.vec, i = S.act.find(i => S.L.ents[i].exit), q = S.ep[i]; __galaxy.setPos([q[0], 0.55, q[2] - 4], [0, 1, 0]); S.cam.fw = [0, 0, 1]; S.cam.up = [0, 1, 0]; }); await fwd(true); const out = await until(() => __kb.state().room === 'free'); await fwd(false); if (!out) back.push('exit ' + pl.id); else { await sleep(p, 500); if ((await st(p)).room !== 'free') back.push('bounced ' + pl.id); } }
    }
    check(`[${io}] all 6 rooms, 10 blue stars and 23 galaxies can be reached`, !lost.length, lost); check(`[${io}] each star shows only its own galaxies`, !wrong.length, wrong); check(`[${io}] closing goes back one step at a time: list, galaxies, room, outside`, !back.length, back); check(`[${io}] no page errors`, !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
  }
  // ミッションから 同じ へやへ もどる・メニューから へやへ・とばす
  let s = await open(env, { vp: '1024x640', seed: { [HOWTO]: '1', [SAVE]: JSON.stringify(full) } }), p = s.page; await go(p); await wait(p, () => __kb.state().mode === 'hub'); await calm(p);
  for (const g of ['g9', 'g12', 'g8']) { await p.evaluate(g => { __galaxy.startMission(g, g + 'm1', { noIntro: true }); }, g); await calm(p); await p.evaluate(() => __galaxy.enterHub({ from: __galaxy.G.gid })); await sleep(p, 700); const a = await st(p), q = RM.placeOf(g); check(`after ${g} you are back ${q.room ? 'in its room' : 'at its star'}, not lifted again`, a.room === (q.room ? q.id : 'free') && !a.sky && a.mode === 'hub', a); }
  await p.keyboard.press('Escape'); await wait(p, () => __kb.state().pauseOpen); await p.getByText('へやと せいざマップ').first().click(); check('the menu lists the rooms', (await p.locator('#mapRooms button:not(:disabled)').count()) === 7); await shot(p, 'map-rooms'); await p.locator('#mapRooms [data-r="r5"]').click(); await wait(p, () => __kb.state().room === 'r5'); await sleep(p, 300); check('and takes you there at once', !(await st(p)).paused);
  await p.evaluate(() => __galaxy.touchStar('r5')); await sleep(p, 100); check('the lift plays', (await st(p)).sky.ph === 'lift'); await p.keyboard.press('Space'); await sleep(p, 120); check('and a press skips it', (await st(p)).sky.ph === 'view'); await p.keyboard.press('Escape'); await sleep(p, 300);
  const t0 = Date.now(); await p.evaluate(() => { __galaxy.setSave(Object.assign(JSON.parse(JSON.stringify(__galaxy.save)), {})); __galaxy.save.set.rm = 1; __galaxy.touchStar('r5'); }); await sleep(p, 120); check('reduced motion: no lift, the galaxies are there at once', (await st(p)).sky.ph === 'view', Date.now() - t0); await s.close();
  // しまっている ドア
  s = await open(env, { vp: '1024x640' }); p = s.page; await go(p); await wait(p, () => __kb.state().mode === 'hub'); await calm(p); await put(p, 'doorr2', 3.5); await p.keyboard.down('KeyW'); await sleep(p, 1800); await p.keyboard.up('KeyW'); check('a shut door says who can open it', (await st(p)).room === 'free' && /ボスを たすけるか、★を 10こ/.test(await p.locator('#toastbar').innerText()), await p.locator('#toastbar').innerText()); check('its room cannot be chosen from the menu', await p.evaluate(() => { __galaxy.openMap(); const r = [...document.querySelectorAll('#mapRooms button:disabled')].length; return r === 5; })); await s.close();
  // むかしの セーブ（0・5・20・45・84）
  for (const pts of [0, 5, 20, 45, 84]) { const o = { v: 1, sh: {}, tut: 1, sn: pts ? { a: 0x7fff } : undefined }; let n = pts; for (const g of LV.GALAXIES) { if (g.id === 'g13' || !n) continue; const ms = LV.def(g.id).missions; for (let i = 0; i < ms.length && n; i++) if (ms[i].kind !== 'hunt') { o.sh[g.id] = o.sh[g.id] | (1 << i); n--; } } if (!pts) { delete o.sn; }
    s = await open(env, { vp: '1024x640', seed: { [HOWTO]: '1', [SAVE]: JSON.stringify(o) } }); p = s.page; const real = (await st(p)).save.pts; await go(p); await wait(p, () => __kb.state().mode === 'hub', null, 20000).catch(() => {}); await sleep(p, 700); const sc = []; for (let i = 0; i < 8; i++) { const a = await st(p); if (!a.scene) break; sc.push(a.scene); await p.keyboard.press('Escape'); await sleep(p, 500); }
    const r = await p.evaluate(() => { const G = __galaxy, op = G.roomInfo().open, bad = []; for (const g of G.LV.GALAXIES) { if (g.reqStats || g.coins || G.save.pts < g.need) continue; /* ★の 数だけで ひらく 銀河 */ const q = G.RM.placeOf(g.id); if (!op[q.id]) bad.push(g.id); } return { bad, open: Object.keys(op).filter(k => op[k]) }; }); check(`[old save ${pts}] every galaxy it could open is in an open place`, real === pts && !r.bad.length, [real, r]); check(`[old save ${pts}] ${pts ? 'only the "rebuilt" scene, once' : 'no such scene'}`, sc.join() === (pts ? 'rebuilt' : ''), sc);
    await p.evaluate(() => __galaxy.enterHub()); await sleep(p, 500); check(`[old save ${pts}] which does not repeat`, !(await st(p)).scene, (await st(p)).scene); check(`[old save ${pts}] no page errors`, !s.log.pageErrors.length, s.log.pageErrors); await s.close(); }
  // 画面の 大きさ
  for (const vp of ['se1', 'a360', 'ip12', 'land', '768x1024', '1024x768']) for (const lang of ['ja', 'en']) { s = await open(env, { vp, lang, touch: !/^\d+x/.test(vp) }); p = s.page; await go(p); await wait(p, () => __kb.state().mode === 'hub'); await calm(p); const bad = [];
    for (const id of ['r2', 'r1', 's8']) { await p.evaluate(id => { __galaxy.enterHub({ room: id[0] === 'r' ? id : '', quiet: true }); __galaxy.touchStar(id); }, id); await p.waitForTimeout(120); await p.evaluate(() => { if (__kb.state().sky.ph === 'lift') __galaxy.skySkip(); }); await sleep(p, 350); const q = await p.evaluate(() => { const W = innerWidth, H = innerHeight, o = []; for (const b of [...document.querySelectorAll('#skGrid .sg'), document.getElementById('skyClose')]) { const r = b.getBoundingClientRect(); if (r.left < -1 || r.right > W + 1 || r.top < 0 || r.bottom > H + 1 || r.height < 44 || r.width < 44 || b.scrollWidth > b.clientWidth + 1) o.push([b.dataset.g || b.id, r.left | 0, r.top | 0, r.right | 0, r.bottom | 0, b.scrollWidth, b.clientWidth]); } return o; }); if (q.length) bad.push([id, q]); if (id === 'r2') { await shot(p, `layout-sky-${vp}-${lang}`); if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); if (jp.length) bad.push(['jp', jp.slice(0, 4)]); } } await p.evaluate(() => __galaxy.skyBack()); }
    check(`[${vp} ${lang}] the galaxies of a room fit the screen`, !bad.length, bad); check(`[${vp} ${lang}] no page errors`, !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close(); }
}

async function keys(env) {
  console.log('3. real keys: walk on the planet, jump, spin, pound');
  const s = await open(env); const p = s.page; await startReal(p, 'g1', 'g1m1'); let a = await st(p);
  const c = LV.compile(E, 'g1').bodies[0]; const x0 = a.x;
  await holdKeys(p, ['KeyW'], 1500); a = await st(p); check('W runs forward and the hero is on the planet surface', dist(a.x, x0) > 3 && a.on >= 0 && Math.abs(Math.hypot(...a.x) - 9.5) < 0.12, { d: dist(a.x, x0), r: Math.hypot(...a.x), on: a.on });
  const up = a.up; await holdKeys(p, ['KeyA'], 700); a = await st(p); check('turning keeps the up-vector on the surface normal', a.up[0] * a.x[0] / Math.hypot(...a.x) + a.up[1] * a.x[1] / Math.hypot(...a.x) + a.up[2] * a.x[2] / Math.hypot(...a.x) > 0.97, a.up);
  const j0 = a.jumps; await p.keyboard.down('Space'); await sleep(p, 120); const mid = await st(p); await p.keyboard.up('Space'); check('Space jumps (leaves the ground, counted)', mid.jumps > j0 && mid.on < 0, mid);
  await wait(p, () => __kb.state().on >= 0); await p.keyboard.down('KeyJ'); await sleep(p, 90); await p.keyboard.up('KeyJ'); await sleep(p, 150); a = await st(p); check('J spins', a.spins >= 1, a);
  await wait(p, () => __kb.state().on >= 0); await p.keyboard.down('Space'); await sleep(p, 250); await p.keyboard.up('Space'); await p.keyboard.down('KeyL'); await sleep(p, 90); await p.keyboard.up('KeyL'); try { await wait(p, () => __kb.state().pounds >= 1, null, 4000); } catch (e) {} a = await st(p); check('L in the air pounds', a.pounds >= 1, a);
  const cam0 = await p.evaluate(() => __galaxy.S.cam.fw.slice()); await holdKeys(p, ['KeyE'], 600); const cam1 = await p.evaluate(() => __galaxy.S.cam.fw.slice()); check('E turns the camera', dist(cam0, cam1) > 0.1, [cam0, cam1]);
  await p.keyboard.press('Escape'); await wait(p, () => __kb.state().pauseOpen); check('Esc opens the pause menu', true); await shot(p, 'pause');
  check('no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}

async function proofs(env) {
  console.log('4. the recorded proofs: every mission cleared on the real engine in the page');
  const s = await open(env); const p = s.page;
  for (const g of LV.GALAXIES) for (const m of LV.def(g.id).missions) {
    const rec = E.unrle(PROOFS[m.id].rec);
    const r = await p.evaluate(([gid, mid, rec]) => { __galaxy.resetSave(); __galaxy.manual(true); __galaxy.startMission(gid, mid, { noIntro: true }); __galaxy.skip(); const G0 = __galaxy.G; G0.intro = false; __galaxy.runRec(rec); __galaxy.stepN(130, { sx: 0, sy: 0, b: 0 }); const s0 = __kb.state(); __galaxy.release(); return { ok: s0.ok, over: s0.over, frame: s0.frame, result: s0.resultShown, pts: s0.save.pts }; }, [g.id, m.id, rec]);
    check(`${m.id} (${m.name.en}) is cleared by the recorded inputs; the result opens; the shard (or hunt) is saved`, r.ok && r.over && r.result && r.pts === (m.kind === 'hunt' ? 0 : 1), r);
  }
  await p.evaluate(() => __galaxy.manual(false)); check('no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}

async function music(env) {
  console.log('4c. the title gate and the music');
  const s = await open(env, { gate: true }), p = s.page, b = () => p.evaluate(() => ({ u: KoboAudio.bgm.url, on: KoboAudio.bgm.playing, t: KoboAudio.bgm.time() })); let a;
  check('the page opens on the big title and waits for a touch, silent', await p.locator('#ovOpen').isVisible() && !(await p.locator('#ovTitle').isVisible()) && !(await b()).on, await b()); await shot(p, 'open');
  await p.keyboard.press('Space'); await wait(p, () => KoboAudio.bgm.playing, null, 15000); a = await b(); check('a key opens the menu and the overture starts', await p.locator('#tGo').isVisible() && /overture/.test(a.u), a); check('the first button is ready', (await p.evaluate(() => document.activeElement.id)) === 'tGo'); await shot(p, 'title');
  await p.click('#tSet'); check('the settings have music, effects and overall sliders', (await p.locator('#setBody .vol input').count()) === 3); await p.locator('#setBody [data-v="bgm"]').fill('0'); check('the music slider reaches the shared volume', (await p.evaluate(() => KoboAudio.get().bgm)) === 0); await p.locator('#setBody [data-v="bgm"]').fill('60'); check('and back', (await p.evaluate(() => KoboAudio.get().bgm)) === 0.6); await p.click('#setClose');
  await p.evaluate(() => { __galaxy.setSave({ sn: { a: 262143, b: 0, g1: 262143 } }); __galaxy.startMission('g1', 'g1m1', { noIntro: true }); }); await wait(p, () => /meadow/.test(KoboAudio.bgm.url) && KoboAudio.bgm.playing, null, 15000); check('the first galaxy has a piece of its own', true);
  await p.evaluate(() => __galaxy.startMission('g2', 'g2m1', { noIntro: true })); await wait(p, () => !KoboAudio.bgm.playing, null, 8000); check('a galaxy without a piece stays quiet', true);
  await p.evaluate(() => { __galaxy.startMission('g1', 'g1m5', { noIntro: true }); }); await wait(p, () => /meadow/.test(KoboAudio.bgm.url)); await p.evaluate(() => { const g = __galaxy, S = g.S, u = g.E.bossUp(S); g.setPos(g.E.bossPos(S).map((x, i) => x + u[i] * 5), u); }); await wait(p, () => /boss-1/.test(KoboAudio.bgm.url), null, 8000); await p.evaluate(() => { __galaxy.S.boss.hp = 1; }); await wait(p, () => /boss-2/.test(KoboAudio.bgm.url), null, 8000); check('a boss has its own piece and a faster one when it is angry', true);
  await p.evaluate(() => { __galaxy.enterHub(); __galaxy.skip(); }); await wait(p, () => /station-1/.test(KoboAudio.bgm.url) && KoboAudio.bgm.playing, null, 20000); check('the station plays its waltz, small at first', true);
  await p.evaluate(() => { __galaxy.playScene(__galaxy.ST.scene('flicker')); }); await wait(p, () => /music-box/.test(KoboAudio.bgm.url), null, 8000); await p.evaluate(() => __galaxy.sceneSkip()); await wait(p, () => /station-1/.test(KoboAudio.bgm.url), null, 8000); check('a sad scene plays the music box and the waltz comes back', true);
  await p.evaluate(() => __galaxy.showTitle()); await wait(p, () => /overture/.test(KoboAudio.bgm.url) && KoboAudio.bgm.playing, null, 15000); check('back on the title there is no second gate and the overture plays again', !(await p.locator('#ovOpen').isVisible()));
  await p.evaluate(() => { __galaxy.staffRoll(); }); await wait(p, () => /main-theme/.test(KoboAudio.bgm.url)); await p.keyboard.press('Escape'); await wait(p, () => __kb.state().scene === ''); check('the staff roll can be skipped', await p.locator('#ovEnd').isVisible());
  { const m = await open(env, { gate: true }), q = m.page, got = []; await q.evaluate(() => KoboAudio.set({ mute: true })); q.on('request', r => { if (/\.mp3/.test(r.url())) got.push(r.url()); }); await gate(q); await sleep(q, 1500); check('with the sound off no music file is fetched', !got.length, got); await q.evaluate(() => __galaxy.staffRoll()); await wait(q, () => __galaxy.SC && __galaxy.SC.cine.t > 1.5, null, 15000); check('and the staff roll still moves', true); await m.close(); }
  check('[music] no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}

async function ending(env) {
  console.log('4b. final boss -> result -> ending credits -> hub; the ending can be watched again from the title');
  const s = await open(env); const p = s.page; const rec = E.unrle(PROOFS.g8m3.rec);
  await p.evaluate(([rec]) => { __galaxy.resetSave(); __galaxy.manual(true); __galaxy.startMission('g8', 'g8m3', { noIntro: true }); __galaxy.skip(); __galaxy.G.intro = false; __galaxy.runRec(rec); __galaxy.stepN(130, { sx: 0, sy: 0, b: 0 }); __galaxy.release(); __galaxy.manual(false); }, [rec]);
  let a = await st(p); check('the final boss result shows "to the ending"', a.resultShown && /エンディング/.test(await p.locator('#rNext').innerText()), await p.locator('#rNext').innerText());
  await p.click('#rNext'); await wait(p, () => __kb.state().scene === 'ending'); check('the ending scene plays before the credits', true); await p.keyboard.press('Escape');
  await wait(p, () => __kb.state().scene === 'staffroll'); check('then the staff roll starts', true); await wait(p, () => KoboAudio.bgm.playing && KoboAudio.bgm.time() > 2.5, null, 20000); const y = await p.evaluate(() => ({ u: KoboAudio.bgm.url, d: KoboAudio.bgm.time() - __galaxy.SC.cine.t, c: document.querySelector('#roll .card h3').textContent })); check('with the main theme, the pictures on the time of the music, and a card', /main-theme/.test(y.u) && Math.abs(y.d) < 0.4 && y.c === 'ぐるぐる星わたり', y); await shot(p, 'staffroll');
  await p.keyboard.press('Escape'); await wait(p, () => !document.getElementById('ovEnd').hidden); const txt = await p.locator('#endRoll').innerText(); check('the credits roll with the player\'s stats', /\/ 116/.test(txt) && txt.length > 120, txt.slice(0, 200)); await shot(p, 'ending');
  const sv = JSON.parse(await p.evaluate(k => localStorage.getItem(k), SAVE)); check('final clear is saved (stat) and the shard counted', sv.stats.final === 1 && sv.pts === 1, sv);
  await p.click('#endGo'); await wait(p, () => __kb.state().mode === 'hub'); check('back on the Stargazer Deck', true);
  await p.evaluate(() => __galaxy.showTitle()); check('the title offers to watch the ending again', await p.locator('#tEnd').isVisible());
  check('no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}

async function touch(env) {
  console.log('5. touch: floating stick, buttons, drag to look (portrait and landscape)');
  for (const vp of ['ip12', 'land']) {
    const s = await open(env, { vp, touch: true }); const p = s.page; const cdp = await s.ctx.newCDPSession(p);
    const tstart = (x, y, id) => cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id }] });
    const tmove = (pts) => cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts });
    const tend = () => cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await go(p, { touch: true }); await wait(p, () => __kb.state().mode === 'hub');
    await p.evaluate(() => __galaxy.openSelect('g1')); await p.tap('#selBody .qm'); await wait(p, () => __kb.state().mode === 'play'); await p.evaluate(() => __galaxy.skip()); await wait(p, () => !__kb.state().intro, null, 8000);
    let a = await st(p); check(`[${vp}] touch buttons are shown in play`, a.touch && await p.locator('#bJ').isVisible() && await p.locator('#stickz').isVisible(), a);
    const r = await p.evaluate(() => { const q = id => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, r: b.right, b: b.bottom }; }; const z = document.getElementById('stickz').getBoundingClientRect(); return { J: q('bJ'), S: q('bS'), P: q('bP'), z: { x: z.left, y: z.top, w: z.width, h: z.height }, W: innerWidth, H: innerHeight }; });
    check(`[${vp}] the three buttons are on screen and at least 44px`, [r.J, r.S, r.P].every(b => b.x - b.w / 2 >= 0 && b.r <= r.W + 1 && b.b <= r.H + 1 && Math.min(b.w, b.h) >= 44), r);
    const xd = a.x; await tstart(r.z.x + r.z.w * 0.4, r.z.y + r.z.h * 0.6, 4); await tmove([{ x: r.z.x + r.z.w * 0.4, y: r.z.y + r.z.h * 0.6 - 6, id: 4 }]); await sleep(p, 600); a = await st(p); check(`[${vp}] a tiny stick movement is inside the dead zone (hero stays)`, dist(a.x, xd) < 0.6, dist(a.x, xd)); await tend();
    const x0 = a.x; await tstart(r.z.x + r.z.w * 0.4, r.z.y + r.z.h * 0.6, 1); await tmove([{ x: r.z.x + r.z.w * 0.4, y: r.z.y + r.z.h * 0.6 - 50, id: 1 }]); await sleep(p, 1100); a = await st(p);
    check(`[${vp}] dragging the stick runs the hero`, dist(a.x, x0) > 2.5, { d: dist(a.x, x0) }); await tend();
    const j0 = a.jumps; await tstart(r.J.x, r.J.y, 2); await sleep(p, 150); await tend(); a = await st(p); check(`[${vp}] the jump button jumps`, a.jumps > j0, a);
    await wait(p, () => __kb.state().on >= 0); const f0 = await p.evaluate(() => __galaxy.S.cam.fw.slice());
    await tstart(r.W * 0.8, r.z.y + 20, 3); for (let i = 1; i <= 6; i++) await tmove([{ x: r.W * 0.8 + i * 18, y: r.z.y + 20, id: 3 }]); await sleep(p, 300); await tend(); const f1 = await p.evaluate(() => __galaxy.S.cam.fw.slice());
    check(`[${vp}] dragging the right side turns the camera`, dist(f0, f1) > 0.05, [f0, f1]); await shot(p, 'touch-' + vp);
    check(`[${vp}] no page errors`, !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
  }
}

// ジャンプの ワザ：本物の キー・ゆび・パッドで。3だん・幅とび・後ろ宙返り・横宙返り
async function jumps(env) {
  console.log('5b. jump moves with real keys, fingers and a pad; the practice yard; no pound by accident');
  const cnt = p => p.evaluate(() => { const c = __galaxy.S.cnt; return { j3: c.j3, lj: c.lj, bf: c.bf, sf: c.sf, pound: c.pound, cr: __galaxy.S.h.cr, on: __galaxy.S.h.on }; }), sum = c => [c.j3, c.lj, c.bf, c.sf, c.pound].join();
  // ひろい 何もない 場所（ほしみ台の れんしゅう ひろば）
  const yard = p => p.evaluate(() => { const S = __galaxy.S, V = GalaxyEngine.vec, d = (la, lo) => [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], k = Math.PI / 180, a = d(-36 * k, 315 * k), b = d(-36 * k, 335 * k); S.h.x = V.mul(a, 12.55); S.h.v = [0, 0, 0]; S.h.on = -1; S.h.up = a; S.cam.up = a; S.cam.fw = GalaxyEngine.projT(V.sub(b, a), a); S.h.fw = S.cam.fw.slice(); });
  const near = p => p.waitForFunction(() => { const S = __galaxy.S, h = S.h, E = GalaxyEngine, g = E.gravAt(S, h.x, h.gb); return h.on >= 0 || (E.vec.dot(h.v, h.up) < 0 && g.d - 0.5 < 0.8); }, null, { polling: 4, timeout: 5000 }), still = async p => { await wait(p, () => __galaxy.S.h.on >= 0); await sleep(p, 350); };
  const ready = async (o) => { const s = await open(env, o), p = s.page; await go(p, { touch: !!o.touch }); await wait(p, () => __kb.state().mode === 'hub'); await p.evaluate(() => __galaxy.R.setQuality(0, true)); await yard(p); await still(p); return s; };
  // どの 入力でも 同じ 手じゅん：dn/up（ボタンの なまえ）と、st（スティック）
  const moves = async (tag, p, io, shotIt) => {
    await io.dn('P'); await sleep(p, 180); let c = await cnt(p); check(`[${tag}] crouch on the ground, not a pound`, c.cr === 1 && c.pound === 0, c); await io.dn('J'); await sleep(p, 260); if (shotIt) await shot(p, 'jump-back-' + tag); await sleep(p, 120); await io.up('J'); await io.up('P'); c = await cnt(p); check(`[${tag}] crouch + jump standing: backflip`, sum(c) === '0,0,1,0,0', c); await still(p);
    await yard(p); await still(p); await io.st(0, 1); await sleep(p, 450); await io.dn('P'); await sleep(p, 70); await io.dn('J'); await sleep(p, 240); if (shotIt) await shot(p, 'jump-long-' + tag); await io.up('J'); await io.up('P'); await io.st(0, 0); c = await cnt(p); check(`[${tag}] running crouch + jump: long jump, still no pound`, sum(c) === '0,1,1,0,0', c); await still(p);
    await yard(p); await still(p); await io.st(1, 0); await sleep(p, 450); await io.st(-1, 0); await sleep(p, 30); await io.dn('J'); await sleep(p, 260); if (shotIt) await shot(p, 'jump-side-' + tag); await sleep(p, 100); await io.up('J'); await io.st(0, 0); c = await cnt(p); check(`[${tag}] a quick turn + jump: side flip`, sum(c) === '0,1,1,1,0', c); await still(p);
    let ok3 = false; for (let t = 0; t < 3 && !ok3; t++) { await yard(p); await still(p); await io.st(0, 1); await sleep(p, 350); for (let j = 0; j < 3; j++) { if (j) await near(p); await io.dn('J'); await sleep(p, j === 2 ? 260 : 170); if (j === 2 && shotIt) await shot(p, 'jump-third-' + tag); await io.up('J'); } await io.st(0, 0); ok3 = (await cnt(p)).j3 > 0; await still(p); } check(`[${tag}] three jumps in a run: the third is the high one`, ok3, await cnt(p));
  };
  let s = await ready({ vp: '1024x640' }), p = s.page, held = []; const KEY = { J: 'Space', P: 'KeyC' };
  await moves('keys', p, { dn: k => p.keyboard.down(KEY[k]), up: k => p.keyboard.up(KEY[k]), st: async (x, y) => { for (const k of held) await p.keyboard.up(k); held = []; if (x > 0) held.push('ArrowRight'); if (x < 0) held.push('ArrowLeft'); if (y > 0) held.push('ArrowUp'); for (const k of held) await p.keyboard.down(k); } }, true);
  check('the practice yard names the move', await p.evaluate(() => !document.getElementById('radio').hidden || !document.getElementById('toastbar').hidden)); check('[keys] no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
  for (const vp of ['ip12', 'land']) {
    s = await ready({ vp, touch: true }); p = s.page; const cdp = await s.ctx.newCDPSession(p), r = await p.evaluate(() => { const q = id => { const b = document.getElementById(id).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, z = document.getElementById('stickz').getBoundingClientRect(); return { J: q('bJ'), P: q('bP'), Z: { x: z.left + z.width * 0.45, y: z.top + z.height * 0.6 } }; }), pts = {}; const IDS = { Z: 1, P: 2, J: 3 };
    const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: Object.keys(pts).map(k => ({ x: pts[k].x, y: pts[k].y, id: IDS[k] })) }), dn = async k => { pts[k] = { x: r[k].x, y: r[k].y }; await send('touchStart'); }, up = async k => { const q = pts[k]; delete pts[k]; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: q.x, y: q.y, id: IDS[k] }] }); /* touchEnd に 入れた ゆびだけが はなれる */ };
    const st0 = async (x, y) => { if (!x && !y) { if (pts.Z) await up('Z'); return; } if (!pts.Z) await dn('Z'); pts.Z = { x: r.Z.x + x * 60, y: r.Z.y - y * 60 }; await send('touchMove'); };
    await moves('touch ' + vp, p, { dn, up, st: st0 }, false);
    // 1本の 親指を しゃがむ から ジャンプへ すべらせる
    await yard(p); await still(p); const c0 = await cnt(p); await st0(0, 1); await sleep(p, 450); await dn('P'); await sleep(p, 50); for (let i = 1; i <= 4; i++) { pts.P = { x: r.P.x + (r.J.x - r.P.x) * i / 4, y: r.P.y + (r.J.y - r.P.y) * i / 4 }; await send('touchMove'); await sleep(p, 16); } await sleep(p, 200); await shot(p, 'jump-slide-' + vp); await up('P'); await st0(0, 0); const c1 = await cnt(p); check(`[touch ${vp}] one thumb sliding from crouch to jump: long jump`, c1.lj === c0.lj + 1 && c1.pound === c0.pound, [c0, c1]); await still(p); check(`[touch ${vp}] nothing stays pressed`, await p.evaluate(() => !document.querySelector('.tb.on') && !__galaxy.S.pb));
    const fit = await p.evaluate(() => { const b = document.getElementById('bP'), t = b.firstElementChild.getBoundingClientRect(), q = b.getBoundingClientRect(); return [b.textContent, t.width <= q.width - 4]; }); check(`[touch ${vp}] the button says crouch on the ground and fits`, fit[0] === 'しゃがむ' && fit[1], fit); check(`[touch ${vp}] no page errors`, !s.log.pageErrors.length, s.log.pageErrors); await s.close();
  }
  const init = `(() => { const pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), timestamp: 1 }; window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null]; })();`;
  s = await ready({ vp: '1024x640', initScripts: [init] }); p = s.page; const btn = (k, v) => p.evaluate(([i, v]) => { __pad.buttons[i].pressed = v; }, [k === 'J' ? 0 : 1, v]); await moves('pad', p, { dn: k => btn(k, true), up: k => btn(k, false), st: (x, y) => p.evaluate(([x, y]) => { __pad.axes[0] = x; __pad.axes[1] = -y; }, [x, y]) }, false); check('[pad] no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}

// コマが 長く 止まって いる あいだに おして はなした ボタン：1回だけ とどく。画面の 中の 1つの しごとで 両方の イベントを 出すので、あいだに コマは 入らない（まいかい 同じ 結果に なる）
async function taps(env) {
  console.log('5c. short taps inside one stalled frame: handed over exactly once, never carried out of a menu, a talk or a respawn');
  const init = `(() => { const pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), timestamp: 1 }; window.__pad = pad; navigator.getGamepads = () => (window.__padOn ? [pad, null, null, null] : []); })();`;
  const s = await open(env, { vp: 'land', touch: true, initScripts: [init] }), p = s.page; await startReal(p, 'g1', 'g1m1');
  await p.evaluate(() => { window.__tap = { stall: ms => { const t = performance.now(); while (performance.now() - t < ms); }, key: (up, code) => document.dispatchEvent(new KeyboardEvent(up ? 'keyup' : 'keydown', { code: code || 'Space', bubbles: true, cancelable: true })), btn: (id, up) => document.getElementById(id).dispatchEvent(new PointerEvent(up ? 'pointerup' : 'pointerdown', { pointerId: 77, pointerType: 'touch', bubbles: true, cancelable: true })) }; });
  const land = async () => { await wait(p, () => __galaxy.S.h.on >= 0 && !__galaxy.S.pb); await sleep(p, 250); }, n = () => p.evaluate(() => { const c = __galaxy.S.cnt; return [c.jump, c.spin, c.die]; });
  const one = async (label, k, f) => { await land(); const a = await n(); await p.evaluate(f); await sleep(p, 900); await land(); const b = await n(); check(label, b[k] === a[k] + 1, [a, b]); };
  await one('a key pressed and released inside one stalled frame jumps exactly once', 0, () => { __tap.stall(120); __tap.key(0); __tap.stall(160); __tap.key(1); __tap.stall(120); });
  await one('the jump button too', 0, () => { __tap.stall(120); __tap.btn('bJ', 0); __tap.stall(160); __tap.btn('bJ', 1); __tap.stall(120); });
  await one('and the spin button', 1, () => { __tap.stall(120); __tap.btn('bS', 0); __tap.stall(160); __tap.btn('bS', 1); __tap.stall(120); });
  await one('a press that stays held jumps once, not twice', 0, () => { __tap.key(0); setTimeout(() => __tap.key(1), 500); });
  await land(); let a = await n(); await p.evaluate(() => __tap.key(0)); await sleep(p, 900); await wait(p, () => __galaxy.S.h.on >= 0); let b = await n(); check('holding on does not jump again', b[0] === a[0] + 1, [a, b]); await p.evaluate(() => { __tap.key(1); __tap.key(0); __tap.stall(120); __tap.key(1); }); await sleep(p, 900); await land(); let c = await n(); check('let go and pressed again inside one stalled frame: one more jump', c[0] === b[0] + 1, [b, c]);
  await p.evaluate(() => { window.__padOn = 1; }); await sleep(p, 300); await one('a pad press seen in a single frame jumps once', 0, () => { __pad.buttons[0].pressed = true; requestAnimationFrame(() => { __pad.buttons[0].pressed = false; }); }); /* ページの コマは さきに よやくされて いるので、ちょうど 1コマだけ 見える */ await p.evaluate(() => { window.__padOn = 0; });
  // もちこさない：ポーズ・おはなし・やられた あと
  await land(); a = await n(); await p.evaluate(() => { __tap.key(0); __tap.key(1); __tap.key(0, 'Escape'); }); await wait(p, () => __kb.state().pauseOpen); await sleep(p, 200); await p.locator('[role=dialog] button', { hasText: 'つづける' }).first().click(); await wait(p, () => !__kb.state().pauseOpen && !__kb.state().paused); await sleep(p, 500); b = await n(); check('a press just before the pause menu does not come back out of it', b[0] === a[0], [a, b]);
  await land(); a = await n(); await p.evaluate(() => { __tap.key(0); __tap.key(1); __galaxy.playScene(__galaxy.ST.scene('prologue')); }); await wait(p, () => __kb.state().scene); await p.keyboard.press('Escape'); await wait(p, () => !__kb.state().scene); await sleep(p, 500); b = await n(); check('nor out of a story window', b[0] === a[0], [a, b]);
  await land(); a = await n(); await p.evaluate(() => { const S = __galaxy.S; S.h.hp = 1; S.h.inv = 0; GalaxyEngine.hurt(S, [0, 0, 0]); }); await p.waitForFunction(d => { const S = __galaxy.S; if (S.cnt.die === d) return false; if (S.h.dead > 0) { for (const u of [0, 1]) __tap.key(u); return false; } return S.h.on >= 0; }, a[2], { polling: 'raf', timeout: 20000 }).catch(() => {}); await sleep(p, 700); b = await n(); check('nothing is stored through a respawn', b[2] === a[2] + 1 && b[0] === a[0], [a, b]);
  check('[taps] no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}
async function pause(env) {
  console.log('6. pause, resume, hidden page');
  const s = await open(env); const p = s.page; await startReal(p, 'g1', 'g1m1'); await p.keyboard.press('Escape'); await wait(p, () => __kb.state().pauseOpen);
  const f0 = (await st(p)).frame; await sleep(p, 500); const f1 = (await st(p)).frame; check('the game stands still while paused', f0 === f1, [f0, f1]);
  const items = await p.locator('.kb-modal button, .kb-sheet button, [role=dialog] button').allInnerTexts(); check('the menu has resume, back to the station, settings', items.some(t => /つづける/.test(t)) && items.some(t => /ほしみ台/.test(t)) && items.some(t => /せってい/.test(t)), items);
  await p.locator('[role=dialog] button', { hasText: 'つづける' }).first().click(); await sleep(p, 400); check('resume continues', (await st(p)).frame > f1 && !(await st(p)).paused);
  await p.keyboard.press('Escape'); await wait(p, () => __kb.state().pauseOpen); await sleep(p, 300); const f2 = (await st(p)).frame; await p.keyboard.press('Escape'); await sleep(p, 500); { const a = await st(p); check('Esc closes the pause menu and it stays closed', !a.pauseOpen && !a.paused && a.frame > f2, [a.pauseOpen, a.paused, a.frame, f2]); } await p.keyboard.press('Escape'); await wait(p, () => __kb.state().pauseOpen); check('the next Esc opens it again', true); await p.keyboard.down('Escape'); await p.keyboard.down('Escape'); await p.keyboard.down('Escape'); await sleep(p, 300); check('holding Esc closes it once', !(await st(p)).pauseOpen); await p.keyboard.up('Escape');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(p, 300); check('hiding the page pauses', (await st(p)).paused);
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}

async function saveTest(env) {
  console.log('7. save and reload');
  const s = await open(env); const p = s.page;
  await p.evaluate(() => __galaxy.resetSave()); const rec = E.unrle(PROOFS.g1m1.rec);
  await p.evaluate(([rec]) => { __galaxy.manual(true); __galaxy.startMission('g1', 'g1m1', { noIntro: true }); __galaxy.skip(); __galaxy.G.intro = false; __galaxy.runRec(rec); __galaxy.stepN(130, { sx: 0, sy: 0, b: 0 }); __galaxy.release(); }, [rec]);
  let a = await st(p); check('the result shows the shard count', a.resultShown && /1 \/ 116/.test(await p.locator('#rKv').innerText()), await p.locator('#rKv').innerText());
  const sv = JSON.parse(await p.evaluate(k => localStorage.getItem(k), SAVE)); check('saved: shard bit, pts, best time, coins', sv.pts === 1 && (sv.sh.g1 & 1) === 1 && sv.bt[bk('g1m1')] > 0 && sv.cn >= 5 && sv.stats.clears === 1, sv);
  await s.reload(); await p.waitForFunction(() => window.__galaxy); await gate(p); a = await st(p); check('after reload the progress is still there', a.save.pts === 1 && a.hud.shard.includes("1/116"), a.save);
  // a saved best never goes up when a slower run follows
  const bt = sv.bt[bk('g1m1')]; await p.evaluate(() => { __galaxy.manual(true); __galaxy.startMission('g1', 'g1m1', { noIntro: true }); __galaxy.skip(); __galaxy.G.intro = false; for (let i = 0; i < 600; i++) __galaxy.stepN(1, { sx: i < 300 ? 0 : 1, sy: 0, b: 0 }); __galaxy.release(); __galaxy.manual(false); });
  check('a quit mission does not change the best time', JSON.parse(await p.evaluate(k => localStorage.getItem(k), SAVE)).bt[bk('g1m1')] === bt && bt > 0);
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}

// セーブデータ（6つの星）：つくる・あそぶ・切りかえ・コピー・アイコン・けす・やめる を、タッチ・キー・パッドで。前からの セーブは データ1
async function files(env) {
  console.log('7b. save files: six planets, make, play, switch, copy, icon, erase, cancel; touch, keys and pad; two tabs');
  const FK = 'kusoge.galaxy.files', raw = (p, k) => p.evaluate(k => localStorage.getItem(k), k), fs0 = async p => (await st(p)).files, clean = (s, t) => check(`${t} no page errors`, !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3));
  const five = { v: 1, pts: 5, sh: { g1: 15, g2: 1 }, lm: { g1: 1 }, bt: { g1m1: 2400 }, cn: 240, cr: 4, un: 1, stats: { plays: 14, clears: 9 }, set: { sens: 1.5, ac: 1, iy: 1, rm: 0, sk: 1, tc: 'auto' }, tut: 1, sn: { a: 3, b: 0 } }, seed = { [HOWTO]: '1', [SAVE]: JSON.stringify(five) };
  const quiet = async p => { await wait(p, () => __kb.state().scene || __kb.state().mode === 'hub'); for (let i = 0; i < 4 && (await st(p)).scene; i++) { await p.keyboard.press('Escape'); await sleep(p, 250); } await wait(p, () => __kb.state().mode === 'hub' && !__kb.state().scene); };

  // ---- タッチ・たて
  let s = await open(env, { vp: 'ip12', touch: true, seed }), p = s.page, a; const tap = sel => p.tap(sel), pl = n => `#fiGrid .fp[data-s="${n}"]`, act = k => `#fdBody [data-a="${k}"]`;
  check('[touch] opening the page writes no new key: the save from before is untouched', (await raw(p, FK)) === null && (await raw(p, SAVE)) === JSON.stringify(five)); check('the title names file 1 and its shards', /データ1/.test(await p.locator('#tInfo').innerText()) && /5 \/ 116/.test(await p.locator('#tInfo').innerText()));
  await tap('#tGo'); await wait(p, () => __kb.state().files); a = await fs0(p); check('six planets; the save from before is file 1 and the others are empty', a.info.length === 6 && a.info[0].id === 'one' && a.info[0].pts === 5 && a.info[0].cn === 240 && a.info.slice(1).every(x => !x), a); check('the cursor is on it', a.sel === 1); check('no play time or date is made up for it', a.info[0].pt === 0 && !/\d:\d\d/.test(await p.locator(pl(1)).innerText()), await p.locator(pl(1)).innerText()); await sleep(p, 500); check('the planets are drawn', (await st(p)).tris > 1000); await shot(p, 'files-touch');
  const fits = await p.evaluate(() => [...document.querySelectorAll('.fp')].every(b => { const r = b.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; })); check('[touch] all six are on the screen and big enough', fits);
  await tap(pl(3)); check('an empty planet offers a new file', (await fs0(p)).dlg === 'new' && /あたらしく はじめる/.test(await p.locator('#fdBody').innerText())); await tap(act('back')); check('backing out makes nothing', !(await fs0(p)).dlg && (await raw(p, FK)) === null);
  await tap(pl(3)); await tap(act('new')); await wait(p, () => __kb.state().scene === 'prologue'); check('a new file starts at the prologue', true); await quiet(p); a = await st(p); check('it is empty: no shards, no coins, only the first galaxy', a.save.pts === 0 && a.save.cn === 0 && /0\/116/.test(a.hud.shard), a.save); check('settings are shared, the costume is not', a.save.set.sens === 1.5 && a.save.set.iy === 1 && !a.save.set.sk, a.save.set);
  check('file 1 is untouched', (await raw(p, SAVE)) === JSON.stringify(five)); const id3 = a.cur;
  await clearNow(p, 'g1m1'); await wait(p, () => __kb.state().resultShown || __kb.state().scene, null, 12000); if ((await st(p)).scene) { await p.tap('#scSkip'); await wait(p, () => __kb.state().resultShown); } check('a shard goes to this file only', (await st(p)).save.pts === 1 && JSON.parse(await raw(p, FK)).f[id3].d.pts === 1 && (await raw(p, SAVE)) === JSON.stringify(five));
  // ポーズメニューから もどって 切りかえる
  await p.evaluate(() => __galaxy.enterHub()); await quiet(p); await tap('#pauseBtn'); await wait(p, () => __kb.state().pauseOpen); await p.getByText('データを えらぶ').first().tap(); await wait(p, () => __kb.state().files); a = await fs0(p); check('the hub menu leads to the planets, on this file, saved', a.sel === 3 && a.info[2].pts === 1 && a.info[2].pt > 0, a); await shot(p, 'files-two');
  await tap(pl(1)); await tap(act('play')); await quiet(p); a = await st(p); check('file 1 plays with its own shards, coins, times, costume', a.cur === 'one' && a.save.pts === 5 && a.save.cn === 240 && a.save.bt.g1m1 === 2400 && a.save.set.sk === 1 && /5\/116/.test(a.hud.shard), a);
  const g2 = await p.evaluate(() => { __galaxy.openSelect('g2'); const n = document.querySelectorAll('#selBody .qm:disabled').length, t = document.querySelectorAll('#selBody .qm').length; document.getElementById('selClose').click(); return [n, t]; }); check('and its own open galaxies', g2[0] < g2[1], g2);
  // 読みなおし
  await s.reload(); await p.waitForFunction(() => window.__galaxy); await gate(p); a = await st(p); check('after a reload the last file is ready', a.cur === 'one' && a.save.pts === 5 && /5\/116/.test(a.hud.shard)); await tap('#tGo'); await wait(p, () => __kb.state().files); check('both files are still there', (await fs0(p)).info[2].pts === 1 && (await fs0(p)).sel === 1);
  // けす：安全な ほうが さき
  await tap(pl(3)); await tap(act('erase')); check('erase asks, naming the file and its shards, with the cursor on the safe answer', /データ3/.test(await p.locator('#fdTitle').innerText()) && /1\/116/.test(await p.locator('#fdText').innerText()) && await p.evaluate(() => document.activeElement.dataset.a === 'no'), await p.locator('#fiDlg').innerText()); await shot(p, 'files-erase'); await tap(act('no')); check('cancel erases nothing', JSON.parse(await raw(p, FK)).f[id3].d.pts === 1);
  await tap(act('erase')); await tap(act('yes')); a = await fs0(p); check('erased: the planet is empty and file 1 is still there', !a.info[2] && a.info[0].pts === 5, a); check('the best record of the platform does not drop', (await p.evaluate(() => KoboPlatform.rankValue('galaxy'))) === 5);
  clean(s, '[touch]'); await s.close();

  // ---- キーボードだけ・よこ
  s = await open(env, { vp: '1024x640', seed }); p = s.page; const key = async (...k) => { for (const x of k) { await p.keyboard.press(x); await sleep(p, 90); } }, dlg = async () => (await fs0(p)).dlg;
  await key('Enter'); await wait(p, () => __kb.state().files); await key('ArrowRight', 'ArrowDown'); check('[keys] arrows move over the planets', (await fs0(p)).sel === 5, await fs0(p)); await key('ArrowUp', 'ArrowLeft', 'Enter'); check('[keys] Enter opens the menu', await dlg() === 'menu');
  await key('ArrowDown', 'ArrowDown', 'Enter'); check('[keys] the icon list', await dlg() === 'icon'); await key('ArrowRight', 'Enter'); check('[keys] another icon is kept', (await fs0(p)).info[0].ic === 'ponpo' && JSON.parse(await raw(p, FK)).f.one.ic === 'ponpo', await fs0(p)); check('[keys] changing the icon does not touch the save', JSON.parse(await raw(p, SAVE)).pts === 5);
  await key('ArrowUp', 'Enter'); a = await fs0(p); check('[keys] copy asks for a planet and points at an empty one', a.from === 1 && a.sel === 2, a); await key('Enter'); check('[keys] and asks to go on', await dlg() === 'copy'); await key('Enter'); a = await fs0(p); check('[keys] copied: same shards on both', a.info[1] && a.info[1].pts === 5 && a.info[1].id !== a.info[0].id && a.info[1].ic === 'ponpo', a); await shot(p, 'files-copied');
  const top = JSON.parse(await raw(p, FK)).top; check('[keys] a copy does not add up counters or the ranking', (top.stats.plays || 0) <= 14 && (await p.evaluate(() => KoboPlatform.rankValue('galaxy'))) === 5, top);
  await key('Enter', 'ArrowDown', 'Enter', 'ArrowRight', 'ArrowLeft'); a = await fs0(p); if (a.sel !== 1) await key('ArrowLeft'); await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('kusoge.galaxy.files')); window.__f0 = JSON.stringify(o.f); }); await key('Enter'); check('[keys] copying onto a used planet warns with its name and shards; safe answer first', await dlg() === 'over' && /データ1/.test(await p.locator('#fdText').innerText()) && /5\/116/.test(await p.locator('#fdText').innerText()) && await p.evaluate(() => document.activeElement.dataset.a === 'no')); await shot(p, 'files-over'); await key('Enter'); check('[keys] the safe answer changes nothing', await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('kusoge.galaxy.files')).f) === window.__f0));
  await key('Escape'); check('[keys] Esc leaves copy mode', !(await fs0(p)).from); await key('Escape'); check('[keys] Esc goes back to the title', (await st(p)).title);
  // 前からの データ1 を けす：前のキーは のこるが、画面では あき。もういちど 作ると べつの データ
  await key('Enter'); await wait(p, () => __kb.state().files); await p.click(pl(1)); await p.click(act('erase')); await p.click(act('yes')); a = await fs0(p); check('file 1 can be erased', !a.info[0] && a.info[1].pts === 5, a); check('the old key stays for pages of the older version', JSON.parse(await raw(p, SAVE)).pts === 5); await s.reload(); await p.waitForFunction(() => window.__galaxy); await gate(p); await key('Enter'); await wait(p, () => __kb.state().files); check('it does not come back after a reload', !(await fs0(p)).info[0] && (await fs0(p)).sel === 2);
  await p.click(pl(1)); await p.click(act('new')); await quiet(p); a = await st(p); check('a new file 1 starts from nothing', a.cur !== 'one' && a.save.pts === 0 && JSON.parse(await raw(p, SAVE)).pts === 5, a.save);
  clean(s, '[keys]');
  // ---- 2つの タブ：べつの データを 遊んでも まざらない。片方で けしたら、もう片方は 止まって えらぶ画面へ
  { const [q] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(() => { window.open(location.href); })]); /* 新しい タブは sessionStorage を うけつぐので、はじめの 値は 入れなおされない */ await q.waitForFunction(() => window.__galaxy); await gate(q); await q.click('#tGo'); await q.waitForFunction(() => __kb.state().files); await q.click(pl(2)); await q.click(act('play')); await quiet(q); const idA = (await st(p)).cur, idB = (await st(q)).cur;
    for (const [t, m, n] of [[p, 'g1m1', 1], [q, 'g1m5', 6]]) { await t.bringToFront(); /* うしろの タブは 絵を 進めないので、前に 出してから（うしろに まわると 一時停止に なるので つづける） */ await sleep(t, 300); await t.evaluate(() => __galaxy.R.setQuality(0, true)); if ((await st(t)).pauseOpen) { await t.getByText('つづける').first().click(); await sleep(t, 400); } await clearNow(t, m); await wait(t, n => __kb.state().save.pts === n, n, 60000); } await p.evaluate(() => { __galaxy.save.cn = 11; dispatchEvent(new Event('pagehide')); }); await q.evaluate(() => { __galaxy.save.cn = 999; dispatchEvent(new Event('pagehide')); }); await p.evaluate(() => { __galaxy.save.cn = 12; dispatchEvent(new Event('pagehide')); }); const f = JSON.parse(await raw(p, FK)).f; check('two tabs on two files do not overwrite each other', idA !== idB && f[idA].d.pts === 1 && f[idA].d.cn === 12 && f[idB].d.pts === 6 && f[idB].d.cn === 999, [idA, idB, f[idA].d.pts, f[idA].d.cn, f[idB].d.pts, f[idB].d.cn]);
    await p.evaluate(() => __galaxy.showTitle()); await p.click('#tGo'); await wait(p, () => __kb.state().files); await p.click(pl(2)); await p.click(act('erase')); await p.click(act('yes')); await q.waitForFunction(() => __kb.state().files && __kb.state().files.note, null, { timeout: 8000 }); check('the tab whose file was erased stops and says so', !(await st(q)).cur && /けされました/.test((await st(q)).files.note), (await st(q)).files); await q.evaluate(() => dispatchEvent(new Event('pagehide'))); check('and does not write it back', !JSON.parse(await raw(p, FK)).f[idB]); await q.close(); }
  await s.close();

  // ---- ゲームパッドだけ
  const init = `(() => { const pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), timestamp: 1 }; window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null]; })();`;
  s = await open(env, { vp: '1024x640', seed, initScripts: [init] }); p = s.page; const press = async i => { await p.evaluate(i => { __pad.buttons[i].pressed = true; }, i); await sleep(p, 160); await p.evaluate(i => { __pad.buttons[i].pressed = false; }, i); await sleep(p, 240); };
  await sleep(p, 500); await press(0); await wait(p, () => __kb.state().files); await sleep(p, 500); check('[pad] A starts from the title', true); await press(15); check('[pad] the d-pad moves', (await fs0(p)).sel === 2, await fs0(p)); await press(0); await sleep(p, 250); check('[pad] A opens the empty planet', (await fs0(p)).dlg === 'new'); await press(1); check('[pad] B closes it', !(await fs0(p)).dlg); await sleep(p, 300); await press(14); await press(0); await sleep(p, 300); await press(13); await press(13); await press(13); await press(0); await sleep(p, 300); check('[pad] down to Erase', (await fs0(p)).dlg === 'erase', await fs0(p)); await press(0); await sleep(p, 300); check('[pad] A on the first answer keeps the file', (await fs0(p)).dlg === 'menu' && (await fs0(p)).info[0].pts === 5);
  await press(1); await sleep(p, 300); await press(0); await sleep(p, 300); await press(0); await quiet(p); check('[pad] and A, A plays it', (await st(p)).save.pts === 5); clean(s, '[pad]'); await s.close();

  // ---- いろいろな 大きさ ・ 英語 ・ うごきを へらす
  const many = { v: 1, top: {}, del: {}, f: { one: { s: 1, mv: 0, c: 0, u: 1766e9, pt: 0, ic: 'pip' } } }; for (let i = 2; i <= 5; i++) many.f['fileno00' + i] = { s: i, mv: 0, c: 1, u: 1766e9 + i, pt: 3599999, ic: 'katatsu', d: Object.assign({}, five, { cn: 123456, stats: { plays: 5, final: 1 } }) };
  for (const vp of ['se1', 'a360', 'land', 'p8', '1024x640']) for (const lang of ['ja', 'en']) {
    s = await open(env, { vp, lang, seed: Object.assign({}, seed, { [FK]: JSON.stringify(many) }) }); p = s.page; await p.click('#tGo'); await wait(p, () => __kb.state().files); await sleep(p, 250);
    const bad = () => p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('.fp, #fiBack, #fiTitle')) { const r = e.getBoundingClientRect(); if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) out.push([e.className || e.id, 'off screen']); } for (const e of document.querySelectorAll('.fp')) { const f = e.querySelector('.fi').getBoundingClientRect(), r = e.getBoundingClientRect(); if (f.bottom > r.bottom + 1 || f.right > r.right + 1) out.push([e.dataset.s, 'text out of its cell']); if (e.querySelector('.pl').getBoundingClientRect().height < 40) out.push([e.dataset.s, 'no room for the planet']); } return out; }); let b = await bad(); check(`[${vp} ${lang}] six planets fit`, !b.length, b);
    if (lang === 'en') { const j = await p.evaluate(`(${jpScan})(true)`); check(`[${vp}] no Japanese on the English screen`, !j.length, j); } await shot(p, `files-${vp}-${lang}`);
    await p.click(pl(4)); await p.evaluate(() => Promise.all(document.querySelector('#fiDlg .panel').getAnimations().map(x => x.finished))); /* せり上がる 動きが 終わってから 測る */ const m = await p.evaluate(() => { const r = document.querySelector('#fiDlg .panel').getBoundingClientRect(), l = [...document.querySelectorAll('#fdBody .btn')].map(e => e.getBoundingClientRect()); return [r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, l.every(x => x.height >= 43), document.querySelector('#fdBody').scrollHeight - document.querySelector('#fdBody').clientHeight]; }); check(`[${vp} ${lang}] the menu fits`, m[0] && m[1], m); await shot(p, `files-menu-${vp}-${lang}`); clean(s, `[${vp} ${lang}]`); await s.close();
  }
}

// 23の銀河：前の版（13銀河・52こ）のセーブ、ひみつの シャード、チャレンジ、作り直した ボスの記録、果樹園の島、新しい4つの銀河を 本物のキーで
async function volume(env) {
  console.log('7c. new galaxies, secret shards, challenges, and a save from the version with 13 galaxies');
  const run = (p, gid, mid, name) => p.evaluate(([gid, mid, rec]) => { __galaxy.manual(true); __galaxy.startMission(gid, mid, { noIntro: true }); __galaxy.skip(); __galaxy.G.intro = false; __galaxy.runRec(rec); __galaxy.stepN(130, { sx: 0, sy: 0, b: 0 }); __galaxy.release(); }, [gid, mid, E.unrle(PROOFS[name || mid].rec)]);
  const old = { v: 1, pts: 14, sh: { g1: 15 + 32, g2: 15, g3: 7, g5: 3 }, lm: { g1: 128 }, bt: { g1m1: 9000, g1m5: 50 }, un: 63, rk: { g1m5: 3 }, cn: 10, cr: 0, stats: { plays: 30, clears: 12, boss: 1, final: 1 }, set: { sens: 1, ac: 1, tc: 'auto' }, tut: 1, sn: { a: 63, b: 0, g1: 262143 } };
  const s = await open(env, { vp: '1024x640', seed: { [HOWTO]: '1', [SAVE]: JSON.stringify(old) } }); const p = s.page; let a = await st(p); const n0 = a.save.pts;
  check('[13 galaxies] every shard, time, rank and seen scene is kept', n0 === 5 + 4 + 3 + 2 && a.save.bt.g1m5 === 50 && a.save.rk.g1m5 === 3 && a.save.sn.a === 63 && a.save.stats.final === 1, a.save);
  const row = async (g, m) => { await p.evaluate(g => __galaxy.openSelect(g), g); await wait(p, () => __kb.state().sel); const q = p.locator('#selBody .qm[data-m="' + m + '"]'); return { n: await q.count(), off: await q.isDisabled(), t: await q.innerText() }; };
  await go(p); await wait(p, () => __kb.state().mode === 'hub'); let r = await row('g1', 'g1x1'); check('an unfound secret is a closed row with a hint, not its name', r.n === 1 && r.off && /？？？/.test(r.t) && !r.t.includes(LV.def('g1').missions.find(m => m.id === 'g1x1').name.ja), r); await shot(p, 'select-secret');
  r = await row('g1', 'g1v1'); check('a challenge is open once its mission is cleared', r.n === 1 && !r.off, r); r = await row('g5', 'g5m1'); check('a galaxy that was open stays open', !r.off, r); r = await row('g14', 'g14m1'); check('the orchard opens at its shard count', !r.off, r); r = await row('g15', 'g15m1'); check('the theatre is still closed', r.off || r.n === 0, r); await p.keyboard.press('Escape'); await p.evaluate(() => { document.getElementById('ovSel').hidden = true; });
  await run(p, 'g1', 'g1m2', 'g1x1'); await wait(p, () => __kb.state().resultShown, null, 8000).catch(() => {}); a = await st(p); check('the secret found inside another mission counts as its own shard', a.save.pts === n0 + 1 && (a.save.sh.g1 & 64) === 64 && a.save.bt[bk('g1x1')] > 0 && !a.save.bt[bk('g1m2')], a.save); await shot(p, 'result-secret');
  r = await row('g1', 'g1x1'); check('a found secret can be chosen', !r.off && !/？？？/.test(r.t), r); await p.evaluate(() => { document.getElementById('ovSel').hidden = true; });
  await run(p, 'g1', 'g1m5'); a = await st(p); check('the rebuilt boss keeps the old best and writes its own', a.save.bt.g1m5 === 50 && a.save.bt[bk('g1m5')] > 5000, a.save.bt);
  await run(p, 'g1', 'g1v1'); a = await st(p); check('a challenge gives a shard too', a.save.pts === n0 + 2 && (a.save.sh.g1 & 128) === 128, a.save);
  await s.reload(); await p.waitForFunction(() => window.__galaxy); await gate(p); a = await st(p); check('after a reload all of it is there', a.save.pts === n0 + 2 && a.save.bt[bk('g1m5')] > 0 && a.save.stats.final === 1, a.save);
  const size = (await p.evaluate(k => localStorage.getItem(k).length, SAVE)); check('the save is small', size < 6000, size);
  check('[13 galaxies] no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
  // 新しい銀河を 本物のキーで
  for (const [g, m] of [['g14', 'g14m1'], ['g15', 'g15m1'], ['g16', 'g16m1'], ['g17', 'g17m1'], ['g18', 'g18m1'], ['g19', 'g19m1'], ['g20', 'g20m1'], ['g21', 'g21m1'], ['g22', 'g22m1'], ['g23', 'g23m1']]) {
    const s2 = await open(env, { vp: '1024x640' }), q = s2.page; await q.evaluate(() => __galaxy.unlockAll()); await startReal(q, g, m); const b = await st(q); check(g + ' starts from its gate', b.gid === g && b.mode === 'play', b);
    await holdKeys(q, ['Space'], 160); await sleep(q, 700); await holdKeys(q, ['ArrowUp'], 700); await sleep(q, 200); const c = await st(q); check(g + ' walks and jumps with real keys', dist(c.x, b.x) > 1.5 && c.jumps >= 1, [b.x, c.x, c.jumps]); await shot(q, 'new-' + g);
    await q.keyboard.press('Escape'); await wait(q, () => __kb.state().paused !== false); check(g + ' no page errors', !s2.log.pageErrors.length && !s2.log.consoleErrors.length, [...s2.log.pageErrors, ...s2.log.consoleErrors].slice(0, 3)); await s2.close();
  }
}

async function gamepad(env) {
  console.log('8. gamepad');
  const init = `(() => { const pad = { id: 'Fake Pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), timestamp: 1 }; window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null]; })();`;
  const s = await open(env, { initScripts: [init] }); const p = s.page; await startReal(p, 'g1', 'g1m1'); let a = await st(p); const x0 = a.x;
  await p.evaluate(() => { __pad.axes[1] = -1; }); await sleep(p, 1200); await p.evaluate(() => { __pad.axes[1] = 0; }); a = await st(p); check('the left stick runs the hero', dist(a.x, x0) > 3, a);
  await p.evaluate(() => { __pad.buttons[0].pressed = true; }); await sleep(p, 200); await p.evaluate(() => { __pad.buttons[0].pressed = false; }); a = await st(p); check('A jumps', a.jumps >= 1, a);
  await wait(p, () => __kb.state().on >= 0); await p.evaluate(() => { __pad.buttons[2].pressed = true; }); await sleep(p, 150); await p.evaluate(() => { __pad.buttons[2].pressed = false; }); a = await st(p); check('X spins', a.spins >= 1, a);
  const f0 = await p.evaluate(() => __galaxy.S.cam.fw.slice()); await p.evaluate(() => { __pad.axes[2] = 1; }); await sleep(p, 500); await p.evaluate(() => { __pad.axes[2] = 0; }); const f1 = await p.evaluate(() => __galaxy.S.cam.fw.slice()); check('the right stick turns the camera', dist(f0, f1) > 0.1);
  await p.evaluate(() => { __pad.buttons[9].pressed = true; }); await wait(p, () => __kb.state().pauseOpen); check('Start pauses', true);
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}

async function english(env) {
  console.log('9. English: no Japanese left on any screen');
  const s = await open(env, { lang: 'en', seed: { [HOWTO]: '1' } }); const p = s.page; const scan = async name => { const jp = await p.evaluate(`(${jpScan})(true)`); check(`English ${name}: no Japanese visible`, jp.length === 0, jp.slice(0, 6)); };
  await scan('title'); await p.click('#tHow'); await scan('how to play'); await p.click('#howtoGo'); await wait(p, () => __kb.state().mode === 'hub' || __kb.state().title);
  if ((await st(p)).title) await go(p); await wait(p, () => __kb.state().mode === 'hub'); await scan('hub');
  await p.evaluate(() => __galaxy.openSelect('g3')); await scan('mission list'); await p.click('#selClose'); await p.evaluate(() => __galaxy.showSettings()); await scan('settings'); await p.click('#setClose'); await sleep(p, 200);
  await p.evaluate(() => { __galaxy.unlockAll(); __galaxy.manual(true); __galaxy.startMission('g1', 'g1m4', { noIntro: false }); }); await scan('mission start banner'); await p.evaluate(() => { __galaxy.skip(); __galaxy.G.intro = false; __galaxy.stepN(5); });
  await sleep(p, 300); await scan('hud');
  await p.evaluate(rec => { __galaxy.startMission('g1', 'g1m4', { noIntro: true }); __galaxy.skip(); __galaxy.G.intro = false; __galaxy.runRec(rec); __galaxy.stepN(130, { sx: 0, sy: 0, b: 0 }); __galaxy.release(); }, E.unrle(PROOFS.g1m4.rec)); await scan('result with rank');
  const html = await p.evaluate(() => document.documentElement.lang); check('html lang is en', html === 'en');
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}

async function orient(env) {
  console.log('10. screen orientation preference');
  const s = await B.newSession(env, { vp: V.pick('ip12')[0], lang: 'ja', seed: { [HOWTO]: '1', [ORI]: 'land' }, isMobile: true, hasTouch: true }); await s.goto('/galaxy/?debug'); const p = s.page; await sleep(p, 1500);
  const fr = p.frames(); check('"landscape" mode runs the game inside the rotating shell', fr.length >= 2, fr.map(f => f.url()));
  const f = fr.find(x => /\/galaxy\//.test(x.url()) && x !== p.mainFrame()) || p.mainFrame(); const ok = await f.evaluate(() => !!document.getElementById('cv') && innerWidth > innerHeight).catch(() => false); check('the game sees a landscape screen', ok);
  await s.close();
  const s2 = await open(env, { vp: 'ip12', touch: true, seed: { [HOWTO]: '1' } }); await s2.page.click('#tSet'); check('settings has the orientation choice', (await s2.page.locator('#oOri .opt').count()) === 3); await s2.close();
}

// 場面を さいごまで 送りながら、せりふの箱が 画面と 箱からはみ出さないかを見る
const sceneBoxes = p => p.evaluate(async () => { const bad = [], ids = new Set(), W = innerWidth, H = innerHeight; const raf = () => new Promise(r => requestAnimationFrame(r)); const t0 = performance.now();
  while (__galaxy.SC && performance.now() - t0 < 20000) { const s = __kb.state(); if (s.line && !ids.has(s.line) && !document.getElementById('dlg').hidden) { ids.add(s.line); const b = document.getElementById('dlgBox'), q = b.getBoundingClientRect(), k = document.getElementById('scSkip').getBoundingClientRect(); if (q.left < 0 || q.right > W + 1 || q.bottom > H + 1 || q.top < H * 0.25 || b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 || k.top < 0 || k.right > W + 1 || k.height < 40) bad.push([s.line.slice(0, 30), q.left, q.top, q.right, q.bottom, k.height]); if (ids.size === 6) break; } __galaxy.sceneAdvance(); await raf(); }
  return { lines: ids.size, bad }; });

async function layouts(env) {
  console.log('11. layouts 320px to tablet, ja and en');
  for (const spec of ['se1', 'a360', 'ip12', 'land', '768x1024', '1024x768']) for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp: spec, lang, touch: !/^\d+x/.test(spec) }); const p = s.page; const tag = `[${spec} ${lang}]`;
    let r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} title: no sideways scroll, primary button visible and 44px`, r.hscroll <= 1 && r.primary.every(x => !x.problems.length && x.h >= 44), r);
    await go(p); await wait(p, () => __kb.state().mode === 'hub'); await sleep(p, 300);
    r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} hub: controls reachable`, r.hscroll <= 1 && r.offscreen.length === 0, r.offscreen);
    const box = await p.evaluate(() => { const o = {}; for (const id of ['bJ', 'bS', 'bP', 'pauseBtn', 'hud']) { const e = document.getElementById(id), b = e.getBoundingClientRect(); o[id] = { l: b.left, r: b.right, t: b.top, b: b.bottom, vis: !!(e.offsetWidth || e.offsetHeight) }; } return { o, W: innerWidth, H: innerHeight }; });
    if (spec === 'ip12') { const cut = await p.evaluate(j => fetch('index.html').then(r => r.text()).then(h => { const a = h.indexOf('const TIP1 = {'), T = eval('(' + h.slice(h.indexOf('{', a), h.indexOf('\n};', a) + 2) + ')'), el = document.getElementById('toastbar'), was = el.hidden, o = []; el.hidden = false; for (const k in T) { el.textContent = T[k][j]; if (el.scrollWidth > el.clientWidth + 1) o.push(k); } el.hidden = was; return [Object.keys(T).length, o]; }), lang === 'ja' ? 0 : 1); check(`${tag} every first-time message fits on one line`, cut[0] >= 30 && cut[1].length === 0, cut); }
    const inside = Object.entries(box.o).filter(([k, b]) => b.vis).every(([k, b]) => b.l >= -1 && b.r <= box.W + 1 && b.t >= -1 && b.b <= box.H + 1); check(`${tag} HUD and pause button are on screen`, inside, box);
    await p.evaluate(() => __galaxy.openSelect('g1')); r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} mission list: primary visible, reachable`, r.offscreen.length === 0 && r.primary.every(x => !x.problems.length), r);
    await shot(p, `layout-${spec}-${lang}`);
    await p.evaluate(() => { document.getElementById('ovSel').hidden = true; __galaxy.setSave({ v: 1, sh: { g1: 31, g2: 27 }, tut: 1 }); __galaxy.openStory('gal'); }); r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} story list: reachable, no sideways scroll`, r.hscroll <= 1 && r.offscreen.length === 0, r); await shot(p, `layout-story-${spec}-${lang}`);
    await p.evaluate(() => { document.getElementById('ovStory').hidden = true; __galaxy.playScene(__galaxy.ST.scene('truth')); }); const seen = await sceneBoxes(p); check(`${tag} dialogue: every line fits its box, box and Skip are on screen`, seen.lines >= 5 && !seen.bad.length, seen);
    await shot(p, `layout-scene-${spec}-${lang}`); check(`${tag} no page errors`, !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
  }
}

// 12b. ボスせん：ほんとうに かかれた カメラ（__galaxy.camOut()）で たしかめる。エンジンだけの テストでは、ページが カメラの かたむきを 落とした 不具合に 気づけなかった。
// きろくの とおりに 1コマずつ すすめ、「ふりかぶり」の あいだ ボスが がめんに いること・ピップが いちども かくれないことを、よこ長と たて長で 見る。作りなおした ボスは ここに 足す。
const BOSSES = ['g1m5', 'g2m4', 'g3m3', 'g4m4', 'g5m4', 'g6m4', 'g7m4', 'g8m3', 'g9m3', 'g10m3', 'g11m3', 'g12m3', 'g13m5', 'g14m3', 'g15m3', 'g16m3', 'g17m3', 'g18m3', 'g19m3', 'g20m3', 'g21m3', 'g23m3'];
async function boss(env) {
  console.log('12b. boss fights with the camera that is really drawn');
  for (const spec of ['land', 'ip12']) { const s = await open(env, { vp: spec, touch: true }), p = s.page; for (const mid of process.env.BOSS ? process.env.BOSS.split(',') : BOSSES) {
    const tag = `[${spec} ${mid}]`;
    const o = await p.evaluate(([mid, rec]) => {
      const A = __galaxy, E = GalaxyEngine, V = E.vec; A.unlockAll(); A.R.setQuality(0, true); A.manual(true); A.startMission(mid.match(/g\d+/)[0], mid, { noIntro: true }); A.skip(); A.G.intro = false;
      const S = A.G.S, e = S.L.ents[S.boss.i], asp = innerWidth / innerHeight, th = Math.tan(asp < 0.8 ? 0.625 : 0.5), W = [th * asp, th], O = { n: 0, w: 0, ws: 0, hid: 0, cam: 0 }; let i = 0;
      while (i < rec.length && !S.over && !(S.h.gb === e.bi && !S.h.lau && S.boss.met)) { A.runRec(rec.slice(i, i + 20)); i += 20; }
      for (; i < rec.length && !S.over; i++) { A.runRec([rec[i]]); const bo = S.boss; if (bo.st === 'gone' || bo.st === 'dead' || S.h.lau) continue; const c = A.camOut(); O.n++; if (E.bossPose(S)) O.cam++; if (!E.camSees(S, c, V.add(S.h.x, V.mul(S.h.up, 0.4)), ...W)) O.hid++; if (bo.st === 'aim' || bo.st === 'jump' || S.L.gm.k.dre /* わるい ゆめ：ふりかぶらずに ずっと 追ってくる → 毎コマ 見えて いること */) { O.w++; if (E.bossSeen(S, c, ...W)) O.ws++; } }
      O.ok = !!(S.res && S.res.ok); return O;
    }, [mid, E.unrle(PROOFS[mid].rec)]);
    check(`${tag} the recorded fight runs to the end on the page`, o.ok && o.n > 600 && o.w > 30 && o.cam > o.n * 0.9, o); check(`${tag} the boss is on the picture while he winds up (${(o.ws / o.w).toFixed(3)} of ${o.w} frames)`, o.ws / o.w >= 0.95, o); check(`${tag} the hero is never hidden or off the picture`, o.hid === 0, o); check(`${tag} no page errors`, !s.log.pageErrors.length, s.log.pageErrors);
    // ハートを ぜんぶ なくして やりなおした あとも、1コマも ピップが 画面から 外れない（まえの カメラから すべらせない）
    for (const wait of [400, 900]) { const d = await p.evaluate(([mid, rec, wait]) => {
      const A = __galaxy, E = GalaxyEngine, V = E.vec, still = [E.pack({ sx: 0, sy: 0, b: 0 })]; A.startMission(mid.match(/g\d+/)[0], mid, { noIntro: true }); A.skip(); A.G.intro = false;
      const S = A.G.S, e = S.L.ents[S.boss.i], asp = innerWidth / innerHeight, th = Math.tan(asp < 0.8 ? 0.625 : 0.5), W = [th * asp, th], O = { n: 0, bad: [], back: -1 }; let i = 0, g = 0;
      while (i < rec.length && !S.over && !(S.h.gb === e.bi && !S.h.lau && S.boss.met)) { A.runRec(rec.slice(i, i + 20)); i += 20; } for (const z of rec.slice(i, i + wait)) A.runRec([z]); i += wait; /* 1コマずつ：まとめて とばすと カメラが ついて こない */
      while (!S.h.dead && g++ < 900) { if (S.h.lau) { A.runRec([rec[i++]]); continue; } S.h.inv = 0; E.hurt(S, E.bossPos(S)); if (!S.h.dead) A.runRec(still); }
      O.fight = S.boss.st; O.dead = !!S.h.dead; for (let k = 0; k < 150; k++) { const was = S.h.dead; A.runRec(still); if (was && !S.h.dead) O.back = k; O.n++; if (!E.camSees(S, A.camOut(), V.add(S.h.x, V.mul(S.h.up, 0.4)), ...W)) O.bad.push(k - O.back); } return O;
    }, [mid, E.unrle(PROOFS[mid].rec), wait]);
    check(`${tag} all hearts lost ${wait} frames into the fight: the hero is on every frame of the new try`, d.dead && d.back > 0 && d.back < 90 && d.n === 150 && !d.bad.length, d); }
  } await s.close(); }
}

async function perf(env) {
  console.log('12. speed: frame rate, draw cost, automatic quality');
  const s = await open(env, { vp: 'ip12', touch: true }); const p = s.page; await startReal(p, 'g1', 'g3' === 'x' ? '' : 'g1m3');
  const r = await p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 > 2500) res({ fps: n / ((performance.now() - t0) / 1000), st: __kb.state() }); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
  console.log(`      headless software GL: ${r.fps.toFixed(1)} fps, draw ${r.st.ms} ms, ${r.st.tris} tris, quality ${r.st.q}`);
  check('the loop keeps drawing (software GL, a few fps at least) and the scene is light', r.fps > 4 && r.st.tris < 60000, r); check('quality is within 0..2', r.st.q >= 0 && r.st.q <= 2, r.st); check('off-screen planets are culled (the culling counter exists)', await p.evaluate(() => typeof __galaxy.R.state.culled === 'number'));
  await p.evaluate(() => { __galaxy.R.setQuality(2, false); for (let i = 0; i < 400; i++) __galaxy.R.adapt(60); }); check('slow frames lower the quality automatically', (await st(p)).q < 2, await st(p));
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}

async function nogl(env) {
  console.log('13. no WebGL: a friendly message');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { noGl: true, lang }); const p = s.page; await sleep(p, 500);
    const t = await p.evaluate(() => (document.getElementById('ovNoGl').hidden ? '' : document.getElementById('ovNoGl').innerText)); check(`[${lang}] the needs-WebGL screen is shown`, /WebGL/.test(t), t);
    check(`[${lang}] a list of every place and galaxy with what opens it`, (await p.locator('#ngList h3').count()) === 9 && (await p.locator('#ngList li').count()) === 22, await p.locator('#ngList').innerText()); check(`[${lang}] a way back to the games list`, (await p.locator('#ngHome').getAttribute('href')) === '../'); if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('[en] no Japanese', jp.length === 0, jp); }
    check(`[${lang}] no page errors`, !s.log.pageErrors.length, s.log.pageErrors); await s.close();
  }
}

async function settings(env) {
  console.log('14. settings: assists, reduce motion, light graphics');
  const s = await open(env); const p = s.page; await p.click('#tSet');
  const set = async (k, v) => p.locator(`.seg[data-k="${k}"] .opt[data-v="${v}"]`).click();
  await set('ahp', 1); await set('anf', 1); await set('asl', 1); await set('rm', 1); await set('lp', 1); await set('sens', 1.5); await set('tc', 'on');
  /* 設定は 全データ 共通：データを 作る前でも、みんなで つかう 設定に のこる */ const sv = JSON.parse(await p.evaluate(k => localStorage.getItem(k), 'kusoge.galaxy.files')); check('settings are saved', sv.set.ahp === 1 && sv.set.anf === 1 && sv.set.asl === 1 && sv.set.rm === 1 && sv.set.lp === 1 && sv.set.sens === 1.5 && sv.set.tc === 'on', sv.set);
  check('reduce motion adds a body class', await p.evaluate(() => document.body.classList.contains('rm')));
  await p.click('#setClose'); await go(p); await wait(p, () => __kb.state().mode === 'hub'); await p.evaluate(() => __galaxy.openSelect('g1')); await p.locator('#selBody .qm[data-m="g1m4"]').click(); await wait(p, () => __kb.state().mode === 'play');
  const a = await st(p); check('6 hearts and a 1.6x comet clock with the assists', a.hud.hearts.length === 6 && a.tl > 45, a); check('light graphics fixes the quality at the lowest', a.q === 0, a.q);
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}

async function museum(env) {
  console.log('15. the secret Galaxy of Idle Hours: hidden at first, opens after the true ending, and the Museum lists every game');
  const s = await open(env); const p = s.page; await go(p); await wait(p, () => __kb.state().mode === 'hub');
  await p.evaluate(() => __galaxy.openSelect('g1')); check('the secret galaxy has no tab at first', (await p.locator('#selTabs button').count()) === 22);
  await p.evaluate(() => { const LV = __galaxy.LV, sh = {}; for (const g of LV.GALAXIES) if (g.id !== 'g13') sh[g.id] = (1 << LV.def(g.id).missions.length) - 1; __galaxy.setSave({ v: 1, sh, stats: { gauntlet: 1, final: 1 }, tut: 1 }); });
  await p.evaluate(() => __galaxy.openSelect('g1')); await sleep(p, 100); check('after the true ending its tab appears', (await p.locator('#selTabs button').count()) === 23);
  await p.locator('#selTabs button[data-g="g13"]').click(); check('its trip and Lumi hunt can be played', (await p.locator('#selBody .qm:not(:disabled)').count()) === 6, await p.locator('#selBody').innerText());
  await p.evaluate(() => { document.getElementById('ovSel').hidden = true; __galaxy.openMuseum(); }); await sleep(p, 300);
  const n = await p.locator('#muBody a').count(), total = await p.evaluate(() => KOBO_GAMES.length); check('the Museum lists every game of the platform', n === total && n >= 40, [n, total]);
  const ok = await p.evaluate(() => [...document.querySelectorAll('#muBody .mi')].every(i => i.querySelector('svg'))); check('every game shows its own icon (inline, works offline)', ok);
  check('each museum entry links to its game', await p.evaluate(() => [...document.querySelectorAll('#muBody a')].every(a => /\.\.\/[a-z0-9]+\/?/.test(a.getAttribute('href')))));
  check('opening it is counted', (await p.evaluate(() => __galaxy.save.stats.museum)) >= 1); await shot(p, 'museum');
  // after the Idle King: credits with every game, the golden costume, the title button
  check('the golden costume is locked before the Idle King', await p.evaluate(() => { __galaxy.showSettings(); const b = [...document.querySelectorAll('#skSeg .opt')].pop(); const r = !!b.disabled; document.getElementById('setClose').click(); return r; }));
  await p.evaluate(() => { const o = JSON.parse(JSON.stringify(__galaxy.save)); o.stats.idle = 1; __galaxy.setSave(o); document.getElementById('ovMuseum').hidden = true; __galaxy.showCredits(); }); await sleep(p, 300);
  const rows = await p.locator('#endRoll .crow').count(), tot = await p.evaluate(() => KOBO_GAMES.length); check('the credits list every game with its icon and a thank-you line', rows === tot && (await p.locator('#endRoll .crow svg').count()) === tot, [rows, tot]); await shot(p, 'credits');
  check('watching the credits is counted', (await p.evaluate(() => __galaxy.save.stats.credits)) >= 1);
  check('the golden costume opens after the Idle King', await p.evaluate(() => { document.getElementById('ovEnd').hidden = true; __galaxy.showSettings(); const b = [...document.querySelectorAll('#skSeg .opt')].pop(); const r = !b.disabled; document.getElementById('setClose').click(); return r; }));
  check('no page errors', !s.log.pageErrors.length && !s.log.consoleErrors.length, [...s.log.pageErrors, ...s.log.consoleErrors].slice(0, 3)); await s.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(); const browser = await B.launch(); let noglBrowser = null;
  const env = { server: srv, browser: noGl => { if (!noGl) return browser; return noglBrowser; } };
  noglBrowser = await B.launch({ noGl: true });
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  const all = { first, story, museum, hub, rooms, keys, proofs, music, ending, touch, jumps, taps, pause, save: saveTest, files, volume, gamepad, english, orient, layouts, boss, perf, nogl, settings };
  for (const [name, f] of Object.entries(all)) {
    if (only && !only.includes(name)) continue;
    try { await f(env); } catch (e) { check(name + ' crashed', false, String(e && e.stack || e).slice(0, 800)); }
  }
  await browser.close(); await noglBrowser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
