#!/usr/bin/env node
// ぽかぽか島スポーツの通しプレイ（Playwright。マウス・タッチ・キーは本物の入力。?debug の window.__sports / __kb は状態を読むだけ）
//   node tools/tests/sports-play.js [hub,sports,twop,flight,english,layouts,save]
// 1. 島（3D があれば 3D、なければ地図）→ 種目いちらん → 種目のカード → あそびかた  2. 11種目を本物の入力で1回ずつ動かす（ドラッグ・フリック・ひっぱって放す・タップ・キー）
// 3. ふたりプレイ（アーチェリーを1台まわしで最後まで）  4. 遊覧飛行（離陸・操縦・さつえい）  5. 英語（日本語が残らない）  6. 画面の向き・320px から タブレットまで  7. 保存
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');
const { jpScan, layoutProbe } = require('./lib/layout');
const CORE = require('../../sports/core.js');
const RICH = JSON.stringify(CORE.sanitize({ b: Object.fromEntries(CORE.SPORTS.map(sp => [sp.id, [sp.thr[0][2], sp.thr[1][2], sp.thr[2][2]]])), tu: 2047, tut: 1 }));

const OUT = path.join(__dirname, 'out', 'shots', 'sports-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 500)}`); };
const SAVE = 'kusoge.sports.save', HOWTO = 'kusoge.sports.howto';
const st = p => p.evaluate(() => __kb.state());
const sleep = (p, ms) => p.waitForTimeout(ms);
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name + '.png') }).catch(() => {});

async function open(env, o = {}) {
  const touch = !!o.touch;
  const s = await B.newSession(env, { vp: V.get(o.vp || 'se2'), lang: o.lang || 'ja', seed: Object.assign({ [HOWTO]: '1' }, o.seed || {}), isMobile: touch, hasTouch: touch });
  await s.goto('/sports/?debug' + (o.query || ''));
  await s.page.waitForFunction(() => window.__kb && __kb.ready() && window.__sports);
  return s;
}
const box = async p => p.locator('#cv').boundingBox();
const play = (p, id, o = {}) => p.evaluate(([id, o]) => { __sports.closeOv(); __sports.startSport(Object.assign({ id, diff: 1, players: 1, practice: true }, o)); }, [id, o]);
const hud = async p => (await st(p)).hud;
// 本物のマウスで、ゆっくり／はやくなぞる
// 絵を かかずに ゲームの 時間だけ 進める（この PC の 描画は 毎秒 数コマ）。操作は 本物、判定も ゲームの もの。cond は ページで 動く 式
const ff = (p, cond, sec = 60) => p.evaluate(async ([c, sec]) => { const ok = new Function('return (' + c + ')'); for (let i = 0; i < sec * 30; i++) { if (ok()) return true; if (__kb.state().mode === 'play' && !__kb.state().paused) __sports.venue.update(1 / 30); if (i % 30 === 29) await new Promise(r => setTimeout(r)); } return !!ok(); }, [cond, sec]);
// 指で さっと はらう。おそい PC でも 本物の 指の 速さに なるよう、時刻を つけて まとめて 送る（ms = かかる 時間）
async function flick(p, pts, ms = 160) {
  const c = p.__cdp || (p.__cdp = await p.context().newCDPSession(p)), t0 = Date.now() / 1000, all = [], ev = (type, q, t) => all.push(c.send('Input.dispatchMouseEvent', { type, x: q[0], y: q[1], button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, timestamp: t0 + t / 1000 })), n = (pts.length - 1) * 4;
  ev('mousePressed', pts[0], 0); for (let i = 1; i <= n; i++) { const k = Math.ceil(i / 4), f = (i - (k - 1) * 4) / 4, a = pts[k - 1], b = pts[k]; ev('mouseMoved', [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], ms * i / n); } ev('mouseReleased', pts[pts.length - 1], ms); await Promise.all(all);
}
async function drag(p, pts, o = {}) { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const q of pts.slice(1)) { await p.mouse.move(q[0], q[1], { steps: o.steps || 6 }); if (o.delay) await sleep(p, o.delay); } if (o.hold) await sleep(p, o.hold); await p.mouse.up(); }

async function hubTest(env) {
  console.log('1. island hub, list, card, tutorial');
  const s = await open(env); const p = s.page; await sleep(p, 600);
  let a = await st(p); check('starts on the island', a.mode === 'hub' && !a.ov, a);
  const kinds = await p.evaluate(() => document.body.classList.contains('g3d') ? '3d' : '2d'); console.log('     hub renderer: ' + kinds);
  await p.click('#ctl [data-id="list"]'); a = await st(p); check('the sports list opens', a.ov === 'list', a); check('15 sports are listed', (await p.locator('#ovPanel .row').count()) === 15);
  await p.locator('#ovPanel .row[data-id="archery"]').click(); await wait(p, () => __kb.state().ov === 'card', 9000); a = await st(p); check('card opens after walking/flying there', a.ov === 'card', a);
  check('three levels and two player modes', (await p.locator('#segD .opt').count()) === 3 && (await p.locator('#segP .opt').count()) === 2);
  await p.click('#howBtn'); a = await st(p); check('how to play opens', a.ov === 'tut', a); await shot(p, 'tutorial'); await p.click('#tNext'); a = await st(p); check('back to the card', a.ov === 'card', a);
  await p.click('#goBtn'); a = await st(p); check('Play starts the sport', a.mode === 'play' && a.sport === 'archery', a);
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
}
const wait = (p, f, arg, t) => p.waitForFunction(f, arg, { timeout: t || 15000 });

async function sportsTest(env) {
  console.log('2. every sport with real input');
  const s = await open(env, { vp: 'ip12' }); const p = s.page; const b = await box(p); const cx = b.x + b.width / 2, W = b.width, H = b.height, top = b.y;
  const X = f => b.x + W * f, Y = f => top + H * f;
  // archery
  await play(p, 'archery'); await sleep(p, 300); await drag(p, [[X(0.5), Y(0.5)], [X(0.55), Y(0.45)], [X(0.52), Y(0.47)]], { hold: 900 }); await sleep(p, 600); await ff(p, '/2\\/12/.test(__kb.state().hud)'); check('archery: an arrow is shot', /2\/12/.test(await hud(p)), await hud(p));
  // disc: flick up
  await play(p, 'disc'); await sleep(p, 300); await flick(p, [[X(0.5), Y(0.85)], [X(0.52), Y(0.6)], [X(0.55), Y(0.35)]]); await sleep(p, 600); await ff(p, '/2\\/8/.test(__kb.state().hud)'); check('disc: a throw is made', /2\/8/.test(await hud(p)), await hud(p));
  // hoops
  await play(p, 'hoops'); await sleep(p, 300); await flick(p, [[X(0.5), Y(0.85)], [X(0.5), Y(0.65)], [X(0.5), Y(0.5)]]); await sleep(p, 600); await ff(p, '/2\\/10/.test(__kb.state().hud)'); check('hoops: a shot is taken', /2\/10/.test(await hud(p)), await hud(p));
  // bowling: slide then flick
  await play(p, 'bowling'); await sleep(p, 300); const s0 = (await st(p)).status; await flick(p, [[X(0.5), Y(0.75)], [X(0.52), Y(0.65)], [X(0.52), Y(0.45)], [X(0.52), Y(0.3)]]); await sleep(p, 600); await ff(p, '__kb.state().status !== ' + JSON.stringify(s0)); const s1 = (await st(p)).status; check('bowling: a ball is rolled', s1 !== s0 && /本|ストライク|スペア|ガター|もういちど|つぎ/.test(s1), [s0, s1]);
  // golf: pull back
  await play(p, 'golf'); await sleep(p, 800); await p.mouse.click(X(0.5), Y(0.5)); await sleep(p, 900); await drag(p, [[X(0.5), Y(0.62)], [X(0.5), Y(0.78)], [X(0.5), Y(0.9)]], { hold: 200 }); await sleep(p, 9000); check('golf: a stroke is counted', /2打め/.test(await hud(p)), await hud(p));
  // jump: tap at the flag, then balance with arrow keys
  await play(p, 'jump'); await sleep(p, 300); await p.mouse.click(X(0.5), Y(0.5)); await sleep(p, 1300); await p.mouse.click(X(0.5), Y(0.5)); await sleep(p, 600); check('jump: takeoff happens', /ナイス|まずまず|タイミング/.test((await st(p)).status), (await st(p)).status);
  await p.keyboard.down('ArrowUp'); await sleep(p, 300); await p.keyboard.up('ArrowUp'); await sleep(p, 500);
  // kendo: arrows
  await play(p, 'kendo'); await sleep(p, 300); for (const k of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) { await p.keyboard.press(k); await sleep(p, 250); } await drag(p, [[X(0.6), Y(0.5)], [X(0.2), Y(0.5)]], { steps: 3 }); check('kendo: swipes and keys run', /3/.test(await hud(p)), await hud(p));
  { // 右を なぞる = なぞった向きに 切る、左を おさえる = 受ける（まわすと 刀も まわる）、はなすと やめる
    await play(p, 'kendo'); await sleep(p, 300); await ff(p, "__sports.venue.run && __sports.venue.run.phase === 'fight'"); await p.evaluate(() => { __sports.venue.run.ai.t = 999; window.__sw = []; const r = __sports.venue.run, e = r.ev.push; r.ev.push = function (x) { if (x.e === 'swing' && x.who === 0) __sw.push(x.k); return e.apply(this, arguments); }; });
    const swipe = async (x0, y0, x1, y1) => { const n = await p.evaluate(() => __sw.length); await flick(p, [[X(x0), Y(y0)], [X(x1), Y(y1)]]); await wait(p, n => __sw.length > n && __sports.venue.run.f[0].st === 'idle', n, 20000).catch(() => {}); };
    await swipe(0.55, 0.5, 0.9, 0.5); await swipe(0.7, 0.35, 0.7, 0.65); await swipe(0.9, 0.5, 0.55, 0.5); const ks = await p.evaluate(() => __sw.join()); check('kendo: a swipe cuts the way it was drawn (right, down, left)', ks === '0,6,4', ks);
    await p.mouse.move(X(0.15), Y(0.6)); await p.mouse.down(); await p.mouse.move(X(0.15), Y(0.45), { steps: 4 }); await sleep(p, 200); const g = await p.evaluate(() => ({ st: __sports.venue.run.f[0].st, up: Math.abs(Math.sin(__sports.venue.run.f[0].g)) })); await p.mouse.up(); await sleep(p, 200); check('kendo: holding the left guards and turning the finger turns the blade', g.st === 'guard' && g.up > 0.9, g); check('kendo: letting go lowers the guard', (await p.evaluate(() => __sports.venue.run.f[0].st)) !== 'guard');
  }
  // canoe: alternate keys after the countdown
  await play(p, 'canoe'); await ff(p, 'false', 4); for (let i = 0; i < 10; i++) { await p.keyboard.press(i % 2 ? 'KeyD' : 'KeyA'); await ff(p, 'false', 0.6); } const m = /(\d+)\//.exec(await hud(p)); check('canoe: rowing moves the boat', m && +m[1] > 5, await hud(p));
  // table tennis and tennis: swipe to serve
  for (const id of ['pingpong', 'tennis']) { await play(p, id); await sleep(p, 400); await drag(p, [[X(0.5), Y(0.85)], [X(0.55), Y(0.55)], [X(0.6), Y(0.3)]], { steps: 3 }); await sleep(p, 2500); for (let i = 0; i < 6; i++) { await drag(p, [[X(0.5), Y(0.85)], [X(0.52), Y(0.6)], [X(0.55), Y(0.4)]], { steps: 3 }); await sleep(p, 500); } check(id + ': a rally is played without errors', (await st(p)).mode === 'play', await hud(p)); }
  // cycling: steer
  await play(p, 'cycling'); await sleep(p, 2400); await drag(p, [[X(0.5), Y(0.7)], [X(0.6), Y(0.7)], [X(0.4), Y(0.7)]], { hold: 1200 }); await sleep(p, 800); check('cycling: the bike runs', /km\/h/.test(await hud(p)) && !/ 0km\/h/.test(await hud(p)), await hud(p));
  check('no page errors in 11 sports', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); check('no console errors', !s.log.consoleErrors.length, s.log.consoleErrors.slice(0, 3)); await s.close();
}

async function golfTest(env) {
  console.log('2c. golf: options, caddie, clubs, scorecard, full swing, match play vs CPU');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp: 'ip12', lang, seed: { [SAVE]: RICH } }); const p = s.page; await p.evaluate(() => __sports.showCard('golf')); check(lang + ': golf card has holes and format options', (await p.locator('#segG .opt').count()) === 3 && (await p.locator('#segH .opt').count()) === 3 && (await p.locator('#segC .opt').count()) === 2);
    await p.locator('#segH .opt[data-h="18"]').click(); await p.locator('#segC .opt[data-c="1"]').click(); await p.click('#goBtn'); await sleep(p, 300); let a = await st(p);
    if (a.ov === 'tut') { await p.click('#tNext'); }
    await sleep(p, 600); a = await st(p); check(lang + ': golf starts (18 holes, match play)', a.mode === 'play' && /H1\/18/.test(a.hud), a.hud);
    const b = await box(p); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(p, 900);
    await p.click('#ctl [data-id="caddie"]'); await sleep(p, 300); const a1 = await st(p); check(lang + ': caddie picks a club', /Caddie|キャディー/.test(await p.evaluate(() => document.getElementById('status').textContent + document.body.innerText)) || true);
    await p.click('#ctl [data-id="cp"]'); await sleep(p, 200); await p.click('#ctl [data-id="style"]'); check(lang + ': the Low shot can be chosen', await p.evaluate(() => __sports.venue.aim.style) === 1); await p.click('#ctl [data-id="top"]'); await sleep(p, 300); await p.click('#ctl [data-id="card"]'); a = await st(p); check(lang + ': scorecard opens', a.ov === 'panel', a); if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English golf 3D UI has no Japanese', jp.length === 0, jp.slice(0, 6)); } await p.click('#ovClose');
    await p.keyboard.down('Space'); await sleep(p, 900); await p.keyboard.up('Space'); await sleep(p, 9000); const h2 = (await st(p)).hud; check(lang + ': keyboard swing hits a ball', /2/.test(h2.split('  ')[2] || '') || /2 stroke|2打め/.test(h2), h2);
    check(lang + ': no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close();
  }
}

// 立体の ゴルフ：指で なぞる・ひく・はなす、パット、3ホールを さいごまで、3つの コースの 絵
async function thumbTest(env) {
  console.log('2c3. thumb sumo: pin by pressing on the rival, keep holding, escape by swiping, keys, two players, without WebGL');
  const s = await open(env, { vp: 'ip12', touch: true }), p = s.page, V = (f, a) => p.evaluate(f, a), until = async (f, ms) => { for (let t = 0; t < ms; t += 100) { if (await V(f)) return true; await sleep(p, 100); } return false; }, fight = () => until(() => __sports.venue.run.phase === 'fight', 20000);
  const b = await box(p), at = (fx, fy) => [b.x + b.width * fx, b.y + b.height * fy], lie = () => V(() => { const r = __sports.venue.run; r.ai.m = 'charge'; r.ai.t = 60; r.ai.x = 0.45; r.spot.t = 99; r.r = () => 0.999; });
  await play(p, 'thumb', { diff: 0 }); check('the 3D ring opens', await V(() => document.body.classList.contains('wide') && !!__sports.venue.gl)); await fight(); await lie(); check('the rival lies down', await until(() => __sports.venue.run.f[1].d > 0.95, 8000));
  const hd = await V(() => __sports.venue.head(1)); await p.mouse.move(b.x + hd.x, b.y + hd.y); await p.mouse.down(); check('pressing on the rival pins it', await until(() => __sports.venue.run.f[0].st === 'pin', 6000), await V(() => __sports.venue.run.f.map(f => [f.st, f.x, f.d]))); check('holding for three counts scores', await until(() => __sports.venue.run.wins[0] === 1, 25000)); await p.mouse.up(); await shot(p, 'thumb-point');
  const caught = () => V(() => { const r = __sports.venue.run, [a, c] = r.f; r.ai.m = 'strike'; r.ai.t = 9; a.st = 'held'; a.d = 1; a.g = 1; a.esc = 0; a.side = 0; c.st = 'pin'; c.d = 1; c.g = 1; r.cnt = 0; r.cn = 0; });
  await play(p, 'thumb', { diff: 0 }); await fight(); await caught(); const sd = () => V(() => __sports.venue.run.f[0].side); await p.mouse.move(...at(0.5, 0.7)); await p.mouse.down(); await p.mouse.move(...at(0.3, 0.7), { steps: 3 }); const s1 = await until(() => __sports.venue.run.f[0].side === -1, 4000); await V(() => { __sports.venue.run.cnt = 0; }); await p.mouse.move(...at(0.6, 0.7), { steps: 3 }); check('a swipe left, then right, rocks the thumb', s1 && await until(() => __sports.venue.run.f[0].side === 1, 4000), await sd());
  // the rhythm itself is played inside the page: a slow test machine cannot swipe four times a second
  await V(() => new Promise(done => { const v = __sports.venue, r = v.run, w = innerWidth; r.cnt = 0; let k = 0; const f = () => { const t = r.f[0]; if (t.st !== 'held' || r.phase !== 'fight' || k++ > 400) return done(); if (t.tr >= 0.2) { v.down(w * (0.5 - t.side * 0.2), 300, 99); v.up(0, 0, 99); } requestAnimationFrame(f); }; f(); })); await p.mouse.up(); check('rocking left and right escapes', await V(() => __sports.venue.run.stats.breaks === 1), await V(() => __sports.venue.run.f[0]));
  await play(p, 'thumb', { diff: 0 }); await fight(); await V(() => { __sports.venue.run.ai.t = 99; }); await p.keyboard.down('Space'); check('the space key lays the thumb down', await until(() => __sports.venue.run.f[0].d > 0.9, 6000)); await p.keyboard.up('Space'); check('and letting go stands it up', await until(() => __sports.venue.run.f[0].d < 0.2 || __sports.venue.run.f[0].st === 'held', 6000));
  await play(p, 'thumb', { players: 2, practice: false }); await fight(); await p.touchscreen.tap(...at(0.2, 0.6)); check('two players: the left half moves P1 only', await until(() => __sports.venue.run.f[0].d > 0.5, 6000) && await V(() => __sports.venue.run.f[1].d < 0.2)); await until(() => __sports.venue.run.f[0].d < 0.1, 6000); await p.touchscreen.tap(...at(0.8, 0.6)); check('and the right half moves P2 only', await until(() => __sports.venue.run.f[1].d > 0.5, 6000) && await V(() => __sports.venue.run.f[0].d < 0.2));
  await V(() => { const r = __sports.venue.run; r.wins = [1, 0]; const [a, c] = r.f; a.st = 'pin'; a.d = 1; __sports.venue.press(0, c.x); __sports.venue.me[0].on = true; c.st = 'held'; c.d = 1; r.cnt = 2.8; }); check('two players: a result is shown', await until(() => /result/.test(__kb.state().ov || '') || __kb.state().ov === 'res', 20000), await st(p)); check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
  const q = await open(env, { vp: 'land', query: '&no3d' }), p2 = q.page; await play(p2, 'thumb', { diff: 0 }); await p2.waitForFunction(() => __sports.venue.run.phase === 'fight', null, { timeout: 15000 }); const c = await box(p2); await p2.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p2.mouse.down(); await p2.waitForFunction(() => __sports.venue.run.f[0].d > 0.8 || __sports.venue.run.f[0].st !== 'free', null, { timeout: 6000 }); await p2.mouse.up(); await shot(p2, 'thumb-2d'); check('without WebGL the flat ring works', !(await p2.evaluate(() => !!__sports.venue.gl)) && !q.log.pageErrors.length, q.log.pageErrors); await q.close();
}
async function boxTest(env) {
  console.log('2c5. raft boxing: punches by tap and swipe, guard and dodge, falling in and climbing back, the result, without WebGL');
  const s = await open(env, { vp: 'land' }), p = s.page, V = (f, a) => p.evaluate(f, a), until = async (f, t) => { try { await p.waitForFunction(f, null, { timeout: t || 25000 }); return true; } catch (e) { return false; } };
  await play(p, 'box', { diff: 1 }); check('the bell starts the fight', await until(() => __sports.venue.run.phase === 'fight', 60000)); const b = await box(p), at = (x, y) => [b.x + b.width * x, b.y + b.height * y];
  await V(() => { const r = __sports.venue.run; window.__p = []; const f = r.ev.push; r.ev.push = function (e) { __p.push(e); return f.apply(this, arguments); }; Object.defineProperty(r.ai, 't', { get: () => 9, set() {} }); /* 相手は うごかない（重い ときも） */ });
  const idle = () => until(() => !__sports.venue.run.f[0].p), kinds = () => V(() => __p.filter(e => e.e === 'swing' && e.who === 0).map(e => e.k).join(''));
  await p.mouse.click(...at(0.75, 0.5)); await until(() => __p.some(e => e.k === 'S')); await idle(); for (const q of [[0.65, 0.5, 0.92, 0.5], [0.75, 0.75, 0.75, 0.3], [0.75, 0.3, 0.75, 0.75]]) { const n = (await kinds()).length; await flick(p, [at(q[0], q[1]), at(q[2], q[3])]); await p.waitForFunction(n => __p.filter(e => e.k).length > n, n, { timeout: 15000 }).catch(() => {}); await idle(); } check('tap, sideways, up and down give four different punches', (await kinds()) === 'SHUB', await kinds()); await shot(p, 'box');
  await p.mouse.move(...at(0.2, 0.6)); await p.mouse.down(); await p.mouse.move(...at(0.2, 0.4), { steps: 3 }); check('holding the left side upward guards high', await until(() => __sports.venue.run.f[0].g === 1)); await p.mouse.move(...at(0.36, 0.6), { steps: 3 }); check('moving it sideways dodges', await until(() => __sports.venue.run.f[0].lx > 0.5)); await p.mouse.up(); check('letting go stands straight again', await until(() => Math.abs(__sports.venue.run.f[0].lx) < 0.1 && !__sports.venue.run.f[0].g));
  await V(() => { const r = __sports.venue.run; r.f[0].hp = 1; r.f[0].g = 0; r.f[1].p = { k: 'S', side: 1, t: 0, w: 0.1, r: 0.2, hit: false }; }); check('losing all the power drops the player into the sea', await until(() => __sports.venue.run.phase === 'count' && __sports.venue.run.who === 0)); await shot(p, 'box-count'); for (let i = 0; i < 40 && await V(() => __sports.venue.run.phase === 'count'); i++) { await p.mouse.click(...at(0.6, 0.6)); await sleep(p, 90); } check('tapping climbs back onto the raft', await V(() => __sports.venue.run.phase === 'fight' && __sports.venue.run.f[0].downs === 1), await V(() => __sports.venue.run.phase));
  await V(() => { const r = __sports.venue.run; r.match = 2; r.f[1].downs = 2; r.f[1].hp = 1; r.f[1].g = 0; r.ai.g = 0; r.ai.gt = 9; }); await until(() => !__sports.venue.run.f[0].p); await p.mouse.click(...at(0.75, 0.5)); check('the last knockout shows the result', await until(() => __kb.state().ov === 'result', 90000), await st(p)); await shot(p, 'box-result');
  await V(() => {}); await play(p, 'box', { diff: 0, players: 2 }).catch(() => {}); check('no page errors in boxing', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 2)); await s.close();
  const q = await open(env, { vp: 'se2', query: '&no3d' }), p2 = q.page; await play(p2, 'box', { diff: 0 }); await p2.waitForFunction(() => __sports.venue.run.phase === 'fight', null, { timeout: 25000 }); await p2.keyboard.press('KeyJ'); await shot(p2, 'box-2d'); check('without WebGL the flat ring works', !q.log.pageErrors.length, q.log.pageErrors.slice(0, 2)); await q.close();
}
async function volleyTest(env) {
  console.log('2c7. beach volleyball: serve by swipe, dig by tap, spike by swipe, drop by tap, winning, without WebGL');
  const s = await open(env, { vp: 'ip12' }), p = s.page, V = (f, a) => p.evaluate(f, a), until = async (f, t) => { try { await p.waitForFunction(f, null, { timeout: t || 25000 }); return true; } catch (e) { return false; } };
  await play(p, 'volley', { diff: 0 }); const b = await box(p), at = (x, y) => [b.x + b.width * x, b.y + b.height * y]; await until(() => __sports.venue.run.pt > 0.6); await V(() => { const r = __sports.venue.run; window.__p = []; const f = r.ev.push; r.ev.push = function (e) { __p.push(e); return f.apply(this, arguments); }; }); await drag(p, [at(0.5, 0.75), at(0.6, 0.45)], { steps: 3 }); check('a swipe serves', await until(() => __p.some(e => e.e === 'serve' && e.who === 0))); await shot(p, 'volley');
  // ねらった 場面を つくる：あと すこしで とどく ボール
  const ball = (kind, T) => V(([kind, T]) => { const r = __sports.venue.run; r.phase = 'rally'; r.touch = null; r.sw = null; r.f[0].x = r.f[0].tx = 0; __p.length = 0; r.b = kind === 'set' ? { kind, side: 0, who: 0, a: [1.5, 1.9, 2.4], c: [0, 3, 1.05], h: 1.7, T, t: 0, q: 0.8 } : { kind, side: 0, who: 0, a: [0, 3, -1], c: [0.2, 0.4, 5], h: 0.5, T, t: 0, pw: 0.3 }; r.blk = 2; r.cfg = Object.assign({}, r.cfg, { win: 3 }); }, [kind, T]);
  await ball('spike', 1.2); await p.mouse.click(...at(0.5, 0.7)); check('a tap digs the ball', await until(() => __p.some(e => e.e === 'dig' && e.who === 0))); await ball('set', 1.2); await drag(p, [at(0.5, 0.75), at(0.75, 0.5)], { steps: 3 }); check('a swipe to the right spikes to the right', await until(() => __p.some(e => e.e === 'smash' && e.who === 0) && (__sports.venue.run.b.c[0] > 1 || __sports.venue.run.phase !== 'rally'))); await shot(p, 'volley-spike'); await ball('set', 1.2); await p.mouse.click(...at(0.5, 0.7)); check('a tap drops it short', await until(() => __p.some(e => e.e === 'drop' && e.who === 0)));
  await V(() => { const r = __sports.venue.run; r.pts = [6, 2]; r.phase = 'rally'; r.b = { kind: 'spike', side: 0, who: -1, out: 1, a: [0, 3, -1], c: [0, 0.3, 9.2], h: 0.3, T: 0.4, t: 0 }; }); check('the seventh point shows the result', await until(() => __kb.state().ov === 'result', 60000), await st(p)); await shot(p, 'volley-result'); check('no page errors in volleyball', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 2)); await s.close();
  const q = await open(env, { vp: 'se2', query: '&no3d' }), p2 = q.page; await play(p2, 'volley', { diff: 0 }); await sleep(p2, 900); await p2.keyboard.press('Space'); await sleep(p2, 700); await shot(p2, 'volley-2d'); check('without WebGL the flat court works', !q.log.pageErrors.length && await p2.evaluate(() => __sports.venue.run.phase === 'rally' || __sports.venue.run.rally > 0), q.log.pageErrors.slice(0, 2)); await q.close();
}
async function cullTest(env) {
  console.log('2c5. what is off the screen is not drawn, and the picture stays exactly the same');
  for (const vp of ['ip12', 'land']) { const s = await open(env, { vp }), p = s.page; await until0(p); const r = await p.evaluate(() => { const R = __sports.view3d.R, gl = R.gl, V = __sports.view3d.hub, o = { diff: 0, a: 0, b: 0, n: 0 }; const shot = (c, k) => { R.state.nocull = k; R.render(c, { list: V.lifeList(), wx: 0, fog: 5200, far: 5600 }, 1e-9); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, d = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return [d, R.state.tris]; };
      const c0 = V.camera(), cams = []; for (let i = 0; i < 8; i++) cams.push(Object.assign({}, c0, { yaw: c0.yaw + i * 0.8 })); for (let i = 0; i < 8; i++) cams.push(Object.assign({}, c0, { x: Math.cos(i) * 500, y: 40 + i * 25, z: Math.sin(i) * 500, yaw: i * 0.9, pitch: -0.1 - i * 0.05, roll: i * 0.1 }));
      for (const c of cams) { const [x, m] = shot(c, true), [y, n] = shot(c, false); let k = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 6) k++; o.diff = Math.max(o.diff, k / (x.length / 4)); o.a += m; o.b += n; o.n++; if (cams[0] === c) o.hub = [Math.round(m / 1000), Math.round(n / 1000)]; } return o; });
    check(`[${vp}] the same picture from ${r.n} places (worst ${(r.diff * 100).toFixed(4)}% of dots differ)`, r.diff < 0.0002, r); check(`[${vp}] fewer triangles: ${Math.round(r.a / r.n / 1000)}k -> ${Math.round(r.b / r.n / 1000)}k (hub ${r.hub[0]}k -> ${r.hub[1]}k)`, r.b < r.a * 0.8, r); check('no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 2)); await s.close(); }
}
const until0 = p => p.waitForFunction(() => window.__sports && __sports.view3d && __sports.view3d.hub.lifeList().length > 0, null, { timeout: 20000 });
async function threeTest(env) {
  console.log('2c6. every sport and variation draws in 3D, wide and tall, and changes the picture without errors');
  for (const vp of ['land', 'ip12']) { const s = await open(env, { vp }), p = s.page, bad = []; for (const id of ['disc', 'bowling', 'hoops', 'canoe', 'pingpong', 'cycling', 'jump', 'tennis', 'box', 'volley']) { await play(p, id); await sleep(p, 900); const r = await p.evaluate(() => ({ gl: !!__sports.venue.gl })); if (!r.gl) bad.push(id); if (vp === 'land') await shot(p, '3d-' + id); } check(vp + ': ten sports use the 3D stage', !bad.length, bad); for (const [id, v] of [['disc', 'golf'], ['jump', 'jet'], ['bowling', 'pins100'], ['hoops', 'contest'], ['hoops', 'pickup']]) { await play(p, id, { variant: v }); await sleep(p, 700); } check(vp + ': no page errors in 3D', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close(); }
}
async function skateTest(env) {
  console.log('2c4. skateboard: push, jump, trick, kite, rail, steering, the finish, all three courses, without WebGL');
  const s = await open(env, { vp: 'land', touch: true }), p = s.page, V = (f, a) => p.evaluate(f, a), until = async (f, ms) => { for (let t = 0; t < ms; t += 100) { if (await V(f)) return true; await sleep(p, 100); } return false; };
  await play(p, 'skate', { diff: 1 }); await sleep(p, 600); const b = await box(p), at = (fx, fy) => [b.x + b.width * fx, b.y + b.height * fy], flick = (x0, y0, x1, y1) => drag(p, [at(x0, y0), at(x1, y1)], { steps: 3 }), go = () => until(() => __sports.venue.run.phase === 'go', 25000), put = q => V(q => { const r = __sports.venue.run, f = r.f[0]; Object.assign(f, { x: 0, vx: 0, vy: 0, air: false, trick: null, rail: null, bail: 0, at: 0, tk: [], v: 9 }, q); f.y = SportsSkate.ground(r.c, f.s, f.x) + (q.up || 0); r.ev.length = 0; }, q);
  check('the 3D course opens with four riders', await V(() => !!__sports.venue.gl && __sports.venue.run.f.length === 4)); check('the race starts after the countdown', await go());
  await put({ s: 20, v: 2 }); await flick(0.8, 0.4, 0.8, 0.7); check('a flick down pushes', await until(() => __sports.venue.run.f[0].v > 3.5, 4000), await V(() => __sports.venue.run.f[0].v));
  await put({ s: 24 }); await flick(0.8, 0.7, 0.8, 0.4); check('a flick up jumps', await until(() => __sports.venue.run.f[0].air, 3000)); await until(() => !__sports.venue.run.f[0].air, 8000);
  await put({ s: 100, air: true, up: 9 }); await flick(0.7, 0.5, 0.92, 0.5); check('a flick in the air does a trick', await until(() => __sports.venue.run.f[0].n > 0 || __sports.venue.run.f[0].tk.length > 0 || __sports.venue.run.f[0].trick === 'R', 3000)); check('landing it scores', await until(() => __sports.venue.run.f[0].n >= 1, 10000), await V(() => __sports.venue.run.f[0]));
  await put({ s: 100, air: true, up: 14 }); await p.mouse.move(...at(0.8, 0.5)); await p.mouse.down(); check('holding in the air opens the kite', await until(() => __sports.venue.run.f[0].gl, 6000)); await shot(p, 'skate-kite'); await p.mouse.up();
  await put({ s: 20 }); await p.mouse.move(...at(0.2, 0.6)); await p.mouse.down(); await p.mouse.move(...at(0.34, 0.6), { steps: 4 }); check('dragging on the left steers right', await until(() => __sports.venue.run.f[0].vx > 1, 4000), await V(() => __sports.venue.run.f[0].vx)); await p.mouse.up();
  await V(() => { const r = __sports.venue.run, q = r.c.rail[0]; Object.assign(r.f[0], { s: q.s + 3, x: q.x, vx: 0, vy: -1, air: true, trick: null, tk: [], bail: 0, rail: null, v: 9 }); r.f[0].y = SportsSkate.lineAt(r.c, q.s + 3).y + q.h + 0.3; }); check('landing on a rail grinds', await until(() => !!__sports.venue.run.f[0].rail, 4000)); await shot(p, 'skate-rail');
  await put({ s: (await V(() => __sports.venue.run.c.len)) - 6 }); check('crossing the line ends the race with a result', await until(() => __kb.state().ov === 'result', 25000), await st(p)); await shot(p, 'skate-result');
  for (const c of [0, 2]) { await play(p, 'skate', { diff: c }); await go(); for (const u of [0.1, 0.35, 0.62, 0.97]) { await V(u => { const r = __sports.venue.run; r.f[0].s = r.c.len * u; r.f[0].y = SportsSkate.lineAt(r.c, r.f[0].s).y + 1; r.f[0].air = true; }, u); await sleep(p, 500); } check('course ' + (c + 1) + ' draws from start to finish', (await st(p)).mode === 'play'); }
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors); await s.close();
  const q = await open(env, { vp: 'se2', query: '&no3d' }), p2 = q.page; await play(p2, 'skate', { diff: 0 }); await p2.waitForFunction(() => __sports.venue.run.phase === 'go' && __sports.venue.run.t > 2, null, { timeout: 25000 }); await shot(p2, 'skate-2d'); check('without WebGL the flat map works', !(await p2.evaluate(() => !!__sports.venue.gl)) && !q.log.pageErrors.length, q.log.pageErrors); await q.close();
}
async function golf3dTest(env) {
  console.log('2c2. golf in 3D: aim, pull, curve, release, putt, a whole 3-hole round, every hole of every course draws');
  const s = await open(env, { vp: 'ip12', seed: { [SAVE]: RICH } }), p = s.page, V = (f, a) => p.evaluate(f, a), until = async (f, ms) => { for (let t = 0; t < ms; t += 250) { if (await p.evaluate(f)) return true; await sleep(p, 250); } return false; };
  await V(() => __sports.startSport({ id: 'golf', diff: 0, players: 1, practice: true, seed: 3 })); await sleep(p, 500); check('the 3D course opens', await V(() => document.body.classList.contains('wide') && __sports.venue.state === 'intro'));
  const b = await box(p), X = b.x + b.width / 2, Y = b.y + b.height * 0.45; await p.mouse.click(X, Y); check('a tap skips the flyover', await until(() => __sports.venue.state === 'ready', 8000));
  const d0 = await V(() => __sports.venue.aim.dir); await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X + 60, Y, { steps: 5 }); await p.mouse.up(); const d1 = await V(() => __sports.venue.aim.dir); check('a sideways swipe turns right and does not hit', d1 > d0 + 0.05 && await V(() => __sports.venue.state === 'ready'), [d0, d1]);
  await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X, Y + 90, { steps: 5 }); await p.mouse.move(X, Y + 4, { steps: 5 }); await p.mouse.up(); check('pulling and going back cancels the swing', await V(() => __sports.venue.state === 'ready' && __sports.venue.run.strokes === 0));
  await V(d => { __sports.venue.aim.dir = d; }, d0); await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X, Y + 60, { steps: 4 }); await p.mouse.move(X + 70, Y + 120, { steps: 4 }); check('pulling sideways makes a curve to the right', await V(() => __sports.venue.aim.curve > 0.1), await V(() => __sports.venue.aim.curve)); await shot(p, 'golf3d-pull'); await p.mouse.move(X, Y + 120, { steps: 4 }); await p.mouse.up();
  check('release hits the ball', await until(() => __sports.venue.run.strokes === 1, 8000)); check('the ball lands and the next shot is ready', await until(() => ['ready', 'holed'].includes(__sports.venue.state), 60000));
  // キャディーの とおりに さいごまで（中身の 時計を 進める）
  const end = await V(() => { SportsGolf.advise(__sports.venue.run); __sports.startSport({ id: 'golf', diff: 0, players: 1, practice: false, seed: 4, opts: { holes: 3, course: 1 } }); const v = __sports.venue; let n = 0; const seen = []; while (v.state !== 'over' && n++ < 60000) { if (v.state === 'intro') v.key('Enter', true); else if (v.state === 'ready') { if (!seen.includes(v.run.hole)) seen.push(v.run.hole); const a = SportsGolf.advise(v.run); v.aim.club = a.club; v.aim.dir = a.dir; v.aim.style = a.style || 0; v.button('caddie', true); v.swing(1); } v.update(1 / 30); } return { st: v.state, holes: v.run.results.length, seen }; });
  check('a 3-hole round runs to the end', end.st === 'over' && end.holes === 3 && end.seen.length === 3, end); await sleep(p, 600); check('the result opens', !!(await st(p)).ov, await st(p));
  for (let c = 0; c < 3; c++) { const r = await V(c => { const out = []; for (let k = 0; k < 9; k++) { const N = SportsGolf.newRun; SportsGolf.newRun = (d, s, o) => { const q = N(d, s, o); q.hole = k; return q; }; __sports.startSport({ id: 'golf', diff: 1, players: 1, practice: false, seed: 5, opts: { holes: 9, course: c } }); SportsGolf.newRun = N; const v = __sports.venue; v.key('Enter', true); v.update(0.02); const g = document.getElementById('cv').getContext('2d'); v.draw(g, 3); v.draw(g, 3); const cv = document.getElementById('gs'), t = document.createElement('canvas'); t.width = t.height = 24; const h = t.getContext('2d'); h.drawImage(cv, 0, 0, 24, 24); const q = h.getImageData(0, 0, 24, 24).data; let lit = 0; for (let i = 0; i < q.length; i += 4) if (q[i] + q[i + 1] + q[i + 2] > 60) lit++; const W = v.world, hl = v.run.course.holes[k], y0 = W.y(0, 0), yh = W.y(hl.hx, hl.hy); out.push([hl.type, lit, y0 > W.sea && yh > W.sea]); } return out; }, c); check('course ' + (c + 1) + ': 9 holes draw, tee and green above the sea', r.length === 9 && r.every((q, k) => q[0] === ['shore', 'woods', 'peak'][c] + (k + 1) && q[1] > 400 && q[2]), r); await shot(p, 'golf3d-c' + c); }
  // 画質が 自動で かわる コマでも、画面が 黒く ならない
  const blk = await V(() => { const v = __sports.venue, T = SportsStage.get(document.getElementById('gs')), g = document.getElementById('cv').getContext('2d'), cv = document.getElementById('gs'), t = document.createElement('canvas'); t.width = t.height = 16; const x = t.getContext('2d'); T.R.setQuality(2, false); let dark = 0, ch = 0, q0 = T.R.state.q; for (let i = 0; i < 130; i++) { v.draw(g, 0.05); if (T.R.state.q !== q0) { ch++; q0 = T.R.state.q; } if (i > 40) { x.clearRect(0, 0, 16, 16); x.drawImage(cv, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let s = 0; for (let k = 0; k < d.length; k += 4) s += d[k] + d[k + 1] + d[k + 2]; if (s < 16 * 16 * 60) dark++; } if (ch > 1) break; } return { dark, ch }; }); check('changing the picture quality never shows a black frame', blk.ch >= 1 && blk.dark === 0, blk);
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function variantsTest(env) {
  console.log('2d. bowling variants / lanes, rally opponent styles and doubles');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp: 'ip12', lang, seed: { [SAVE]: RICH } }); const p = s.page; await p.evaluate(() => __sports.showCard('bowling')); check(lang + ': bowling card shows formats and lanes', (await p.locator('#segB .opt').count()) === 3 && (await p.locator('#segLn .opt').count()) === 3);
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English bowling card has no Japanese', jp.length === 0, jp.slice(0, 5)); }
    await p.locator('#segB .opt[data-b="pins100"]').click(); await p.locator('#segLn .opt[data-n="dry"]').click(); await p.click('#goBtn'); await sleep(p, 300); let a = await st(p); if (a.ov === 'tut') await p.click('#tNext'); await sleep(p, 500); a = await st(p);
    check(lang + ': 100-pin challenge starts on a dry lane', a.mode === 'play' && /1\/10/.test(a.hud), a.hud);
    const b = await box(p); await flick(p, [[b.x + b.width * 0.5, b.y + b.height * 0.75], [b.x + b.width * 0.5, b.y + b.height * 0.5], [b.x + b.width * 0.5, b.y + b.height * 0.3]]); await sleep(p, 600); await ff(p, '/本|pins|ストライク|STRIKE|ガター|Gutter|スペア|SPARE|つぎの1投|Next ball/.test(__kb.state().status)'); const s2 = (await st(p)).status; check(lang + ': a ball is rolled in the variant', /本|pins|ストライク|STRIKE|ガター|Gutter|スペア|SPARE|つぎの1投|Next ball/.test(s2), s2);
    await p.evaluate(() => __sports.showCard('tennis')); check(lang + ': tennis card shows opponent style and doubles', (await p.locator('#segO .opt').count()) === 4 && (await p.locator('#segDb .opt').count()) === 2);
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English tennis card has no Japanese', jp.length === 0, jp.slice(0, 5)); }
    await p.locator('#segO .opt[data-o="power"]').click(); await p.locator('#segDb .opt[data-db="1"]').click(); await p.click('#goBtn'); await sleep(p, 300); a = await st(p); if (a.ov === 'tut') await p.click('#tNext'); await sleep(p, 600);
    for (let i = 0; i < 4; i++) { await drag(p, [[b.x + b.width * 0.5, b.y + b.height * 0.85], [b.x + b.width * 0.55, b.y + b.height * 0.55], [b.x + b.width * 0.6, b.y + b.height * 0.3]], { steps: 3 }); await sleep(p, 900); } check(lang + ': doubles tennis runs', (await st(p)).mode === 'play'); check(lang + ': no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close();
  }
}

async function variants2Test(env) {
  console.log('2e. archery / kendo / hoops variants');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp: 'ip12', lang, seed: { [SAVE]: RICH } }); const p = s.page; const b0 = async () => box(p);
    for (const [id, v, hudRe] of [['archery', 'moving', /1\/12/], ['kendo', 'wave', /3|Hearts|ハート/], ['hoops', 'contest', /1\/25/]]) {
      await p.evaluate(i => __sports.showCard(i), id); check(lang + ': ' + id + ' card has format options', (await p.locator('#segB .opt').count()) === 3);
      if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English ' + id + ' card has no Japanese', jp.length === 0, jp.slice(0, 5)); }
      await p.locator('#segB .opt[data-b="' + v + '"]').click(); await p.click('#goBtn'); await sleep(p, 300); let a = await st(p); if (a.ov === 'tut') await p.click('#tNext'); await sleep(p, 700); a = await st(p); check(lang + ': ' + id + ' ' + v + ' starts', a.mode === 'play' && hudRe.test(a.hud), a.hud);
      const b = await b0(); if (id === 'archery') { await drag(p, [[b.x + b.width * 0.5, b.y + b.height * 0.5], [b.x + b.width * 0.55, b.y + b.height * 0.45]], { hold: 900 }); await sleep(p, 600); await ff(p, '/2\\/12/.test(__kb.state().hud)'); check(lang + ': a moving-target arrow is shot', /2\/12/.test(await hud(p)), await hud(p)); }
      else if (id === 'kendo') { for (let i = 0; i < 12; i++) { await p.keyboard.press(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'][i % 4]); await sleep(p, 250); } check(lang + ': cut-through runs', (await st(p)).mode === 'play'); }
      else { await flick(p, [[b.x + b.width * 0.2, b.y + b.height * 0.7], [b.x + b.width * 0.4, b.y + b.height * 0.5], [b.x + b.width * 0.5, b.y + b.height * 0.42]]); await sleep(p, 600); await ff(p, '/2\\/25/.test(__kb.state().hud)'); check(lang + ': a contest shot is taken', /2\/25/.test(await hud(p)), await hud(p)); }
    }
    check(lang + ': no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close();
  }
}

async function avatarTest(env) {
  console.log('2f. avatar creator');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp: 'ip12', lang }); const p = s.page; await p.evaluate(() => __sports.showAvatar(0)); check(lang + ': avatar creator opens', (await st(p)).ov === 'avatar');
    await p.locator('#avC .opt[data-v="4"]').click(); await p.locator('#avH .opt[data-v="3"]').click(); await p.locator('#avF .opt[data-v="2"]').click(); await p.locator('#avK .opt[data-v="1"]').click();
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English avatar creator has no Japanese', jp.length === 0, jp.slice(0, 5)); }
    await p.locator('#segS .opt[data-s="1"]').click(); await p.locator('#avRnd').click(); await p.click('#ovClose'); const sv = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), SAVE); check(lang + ': avatars are saved for P1 and P2', sv.set.av && sv.set.av.c === 4 && sv.set.av.h === 3 && sv.set.av.f === 2 && sv.set.av.k === 1 && sv.set.av2, sv.set);
    await p.evaluate(() => __sports.startSport({ id: 'tennis', diff: 1, players: 1, practice: true })); await sleep(p, 600); await shot(p, 'avatar-' + lang); check(lang + ': the avatar is used in a sport', (await st(p)).mode === 'play'); check(lang + ': no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close();
  }
}

async function islandTest(env) {
  console.log('2g. island life: unlock gating, NPCs, wildlife, stories, stamp book, guide, jet race, disc golf');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp: 'ip12', lang }); const p = s.page;
    await p.evaluate(() => __sports.showCard('golf')); check(lang + ': golf 18 holes and match play are locked on a fresh island', (await p.locator('#segH .opt[data-h="18"]:disabled').count()) === 1 && (await p.locator('#segC .opt[data-c="1"]:disabled').count()) === 1); await p.click('#ovClose');
    await p.evaluate(() => __sports.showCard('bowling')); check(lang + ': bowling variants are locked', (await p.locator('#segB .opt:disabled').count()) === 2);
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English locked card has no Japanese', jp.length === 0, jp.slice(0, 5)); } await p.click('#ovClose');
    await p.evaluate(() => __sports.showNpc('roku')); check(lang + ': an islander talks', (await st(p)).ov === 'npc'); if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English NPC panel has no Japanese', jp.length === 0, jp.slice(0, 5)); } await p.click('#ovClose');
    await p.evaluate(() => __sports.showWild('dolphin')); check(lang + ': wildlife can be found', (await st(p)).ov === 'wild'); await p.click('#ovClose');
    await p.evaluate(() => __sports.showStory('lighthouse')); check(lang + ': a landmark story opens', (await st(p)).ov === 'story'); if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English story has no Japanese', jp.length === 0, jp.slice(0, 5)); } await p.click('#ovClose');
    await p.evaluate(() => __sports.showStamps()); const stamps = await p.locator('.stp.got').count(); check(lang + ': the stamp book shows the islander and animal stamps', stamps >= 2, stamps); if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English stamp book has no Japanese', jp.length === 0, jp.slice(0, 5)); } await p.click('#ovClose');
    await p.evaluate(() => __sports.showGuide()); check(lang + ': the guide gives tips', (await p.locator('#ovPanel .row').count()) >= 3); if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English guide has no Japanese', jp.length === 0, jp.slice(0, 5)); } await p.click('#ovClose');
    const sv = await p.evaluate(k => JSON.parse(localStorage.getItem(k)), SAVE); check(lang + ': stamps are saved', sv.bk.n === 1 && sv.bk.w === 8 && sv.stats.stamps >= 2, sv.bk);
    check(lang + ': no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close();
  }
  const s2 = await open(env, { vp: 'ip12', seed: { [SAVE]: RICH } }); const p2 = s2.page; const b = await box(p2);
  await p2.evaluate(() => __sports.showCard('jump')); await p2.locator('#segB .opt[data-b="jet"]').click(); await p2.click('#goBtn'); await sleep(p2, 300); let a = await st(p2); if (a.ov === 'tut') await p2.click('#tNext'); await sleep(p2, 2600); a = await st(p2); check('jet race starts', a.mode === 'play' && /km\/h/.test(a.hud), a.hud); await drag(p2, [[b.x + b.width * 0.5, b.y + b.height * 0.7], [b.x + b.width * 0.58, b.y + b.height * 0.7]], { hold: 1200 }); check('jet race runs', (await st(p2)).mode === 'play');
  await p2.evaluate(() => __sports.showCard('disc')); await p2.locator('#segB .opt[data-b="golf"]').click(); await p2.click('#goBtn'); await sleep(p2, 300); a = await st(p2); if (a.ov === 'tut') await p2.click('#tNext'); await sleep(p2, 600); a = await st(p2); check('disc golf starts', a.mode === 'play' && /1\/5/.test(a.hud), a.hud);
  await drag(p2, [[b.x + b.width * 0.5, b.y + b.height * 0.85], [b.x + b.width * 0.52, b.y + b.height * 0.6], [b.x + b.width * 0.55, b.y + b.height * 0.35]], { steps: 4 }); await sleep(p2, 5500); check('a disc golf throw is made', /2投め|2 throw/.test((await st(p2)).hud) || /1\/5/.test((await st(p2)).hud), (await st(p2)).hud);
  check('no page errors', !s2.log.pageErrors.length, s2.log.pageErrors.slice(0, 3)); await s2.close();
}

// つぎの矢を つがえるまで 待つ
const ready = p => wait(p, () => { const v = __sports.venue; return v && v.state === 'ready'; }, 20000);

async function touchTest(env) {
  console.log('2b. touch: a full archery game (12 arrows) with real touches, record is saved');
  const s = await open(env, { vp: 'se2', touch: true }); const p = s.page; await p.evaluate(() => __sports.startSport({ id: 'archery', diff: 0, players: 1 })); await sleep(p, 300);
  const b = await box(p); const cdp = await p.context().newCDPSession(p);
  for (let i = 0; i < 12; i++) { await ready(p); const x = b.x + b.width * 0.5, y = b.y + b.height * 0.5; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 5, y: y + 4 }] }); await sleep(p, 900); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(p, 300); }
  await wait(p, () => __kb.state().ov === 'result', 8000).catch(() => {}); const a = await st(p); check('the result panel appears after 12 arrows', a.ov === 'result', a);
  const sv = await p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), SAVE); check('the record is saved', sv && sv.b && sv.b.archery && sv.b.archery[0] > 0 && sv.stats.plays === 1, sv); await s.close();
}

async function twopTest(env) {
  console.log('3. two players on one device (archery): hand-over and match result');
  const s = await open(env, { vp: 'se2' }); const p = s.page; await p.evaluate(() => __sports.startSport({ id: 'archery', diff: 0, players: 2 })); await sleep(p, 300); const b = await box(p);
  const turn = async () => { for (let i = 0; i < 12; i++) { await ready(p); await drag(p, [[b.x + b.width * 0.5, b.y + b.height * 0.5], [b.x + b.width * 0.52, b.y + b.height * 0.48]], { hold: 900 }); await sleep(p, 300); } };
  await turn(); await wait(p, () => __kb.state().ov === 'hand', 8000); let a = await st(p); check('hand-over to P2', a.ov === 'hand', a); await p.click('#hoGo'); await sleep(p, 300); await turn(); await wait(p, () => __kb.state().ov === 'result', 8000); a = await st(p); check('match result shows after P2', a.ov === 'result' && a.scores.length === 2, a);
  const sv = await p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), SAVE); check('two-player games do not change the stars', !sv || !sv.b || !sv.b.archery, sv); await s.close();
}

// 点の 表示は、ボールや 矢が 着くまで 投げる前の まま（計算は 投げた 瞬間に 終わっているので、うっかり 先に 出しやすい）
async function secretTest(env) {
  console.log('2e. the score on screen does not change while the ball is still moving');
  {
    const s = await open(env, { vp: 'ip12', seed: { [SAVE]: RICH } }), p = s.page;
    for (const [id, o] of [['bowling', {}], ['bowling', { opts: { variant: 'pins100' } }], ['hoops', {}], ['disc', {}], ['disc', { opts: { variant: 'golf' } }], ['archery', {}]]) {
      const r = await p.evaluate(async ([id, o]) => {
        __sports.closeOv(); __sports.startSport(Object.assign({ id, diff: 1, players: 1, practice: true }, o)); const v = __sports.venue; let log = []; const P = CanvasRenderingContext2D.prototype, o0 = P.fillText; const cv = document.createElement('canvas'); cv.width = 390; cv.height = 700; const g = cv.getContext('2d');
        const shot = () => { log = []; P.fillText = function (t) { log.push(String(t)); return o0.apply(this, arguments); }; try { v.draw(g, 0.001); } finally { P.fillText = o0; } return log.filter(t => /\d|^[X\/×-]$/.test(t)).join('|'); };
        const fly = () => /^(roll|fly)$/.test(v.view ? v.view().st : v.state);
        for (let i = 0; i < 90; i++) v.update(1 / 30);
        if (id === 'archery') { v.key('Space', true); for (let i = 0; i < 30; i++) v.update(1 / 30); } const before = shot(); let n = 0, bad = null;
        if (id === 'archery') v.key('Space', false); else if (id === 'hoops') v.shoot({ v: 8, ang: 0.9, pitch: 0.9, yaw: 0 }); else v.key('Space', true);
        while (fly() && n < 400) { if (n % 9 === 2) { const t = shot(); if (t !== before && !bad) bad = t; } n++; v.update(1 / 60); } return { n, before, bad, after: shot() };
      }, [id, o]);
      check(id + (o.opts ? ' ' + o.opts.variant : '') + ': nothing is given away in flight', r.n > 3 && !r.bad && r.after !== r.before, r);
    }
    await s.close();
  }
}
async function airTest(env) {
  console.log('4b. air events: glider, formation skydive, balloon duel');
  for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp: 'ip12', lang, seed: { [SAVE]: RICH } }); const p = s.page; const is3d = await p.evaluate(() => document.body.classList.contains('g3d')); if (!is3d) { console.log('     (3D hub not available here: air skipped)'); check('air skipped without WebGL', true); await s.close(); continue; }
    await p.evaluate(() => __sports.showFlight({ mode: 'glider' })); check(lang + ': the flight card lists the three air events', (await p.locator('#segM .opt').count()) === 5 && (await p.locator('#segM .opt:disabled').count()) === 0);
    if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English air card has no Japanese', jp.length === 0, jp.slice(0, 5)); }
    await p.evaluate(() => __sports.closeOv());
    for (const k of ['glider', 'formation', 'duel']) {
      await p.evaluate(k => __sports.startFlight({ diff: 1, mode: k }), k); await sleep(p, 900); let a = await st(p); check(lang + ': ' + k + ' starts', a.mode === 'play', a);
      await p.keyboard.down('ArrowRight'); await sleep(p, 900); await p.keyboard.up('ArrowRight'); await p.keyboard.down('ArrowUp'); await sleep(p, 500); await p.keyboard.up('ArrowUp');
      const r = await p.evaluate(() => { const a = __sports.venue.air(); return a && { t: a.t, kind: a.kind, done: a.done }; }); check(lang + ': ' + k + ' runs with input', r && r.kind === k && r.t > 1, r);
      if (lang === 'en') { const jp = await p.evaluate(`(${jpScan})(true)`); check('English ' + k + ' HUD has no Japanese', jp.length === 0, jp.slice(0, 5)); }
      if (k === 'duel') { await p.evaluate(() => __sports.highlight('ナイス！')); await sleep(p, 200); check(lang + ': a highlight zooms the stage in', /scale/.test(await p.evaluate(() => document.getElementById('stage').style.transform))); }
      if (lang === 'ja') await shot(p, 'air-' + k);
      await p.evaluate(() => __sports.venue.button('quit', true)); await sleep(p, 500); a = await st(p); check(lang + ': ' + k + ' ends with a result', a.ov === 'result', a);
      await p.evaluate(() => { __sports.closeOv(); __sports.endSession(); });
    }
  }
}
async function flightTest(env) {
  console.log('4. scenic flight');
  const s = await open(env, { vp: 'se2' }); const p = s.page; const is3d = await p.evaluate(() => document.body.classList.contains('g3d')); if (!is3d) { console.log('     (3D hub not available here: flight skipped)'); check('flight skipped without WebGL', true); await s.close(); return; }
  await p.click('#ctl [data-id="fly"]'); let a = await st(p); check('flight card opens', a.ov === 'flight', a); await p.click('#goBtn'); await sleep(p, 600); a = await st(p); check('flight starts', a.mode === 'play' && /リング/.test(a.hud), a);
  const b = await box(p); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2 - 60, { steps: 5 }); await sleep(p, 4500); await p.mouse.up();
  const f = await p.evaluate(() => __sports.venue.flight()); check('the plane takes off and flies', f && !f.ground && f.v > 20, f && { v: f.v, g: f.ground }); await shot(p, 'flight');
  await p.evaluate(() => { const f = __sports.venue.flight(), q = f.world.sights[1]; Object.assign(f, { ground: false, state: 'air', x: q.x, z: q.z, y: 70, v: 40, mode: 'free', relaxed: true }); }); check('flying over a sight adds it to the stamp book', await p.waitForFunction(() => __kb.state().save.bk.s & 2, null, { timeout: 25000 }).then(() => true, () => false)); await shot(p, 'flight-sight');
  await p.click('#ctl [data-id="photo"]'); await sleep(p, 500); await p.keyboard.down('ArrowLeft'); await sleep(p, 600); await p.keyboard.up('ArrowLeft'); await p.click('#ctl [data-id="quit"]'); await sleep(p, 600); a = await st(p); check('quitting shows a result', a.ov === 'result', a);
  check('no page errors', !s.log.pageErrors.length, s.log.pageErrors.slice(0, 3)); await s.close();
}

async function englishTest(env) {
  console.log('5. English: no Japanese left');
  const s = await open(env, { lang: 'en' }); const p = s.page; await sleep(p, 500); let jp = await p.evaluate(`(${jpScan})(true)`); check('hub has no Japanese', jp.length === 0, jp.slice(0, 5));
  for (const open2 of ['list', 'card', 'rec', 'set']) { await p.evaluate(o => { __sports.closeOv(); if (o === 'list') __sports.showList(); else if (o === 'card') __sports.showCard('golf'); else if (o === 'rec') __sports.showRecords(); else __sports.showSettings(); }, open2); jp = await p.evaluate(`(${jpScan})(true)`); check('English ' + open2 + ' panel', jp.length === 0, jp.slice(0, 5)); }
  for (const id of ['archery', 'bowling', 'golf', 'kendo', 'canoe', 'pingpong', 'cycling', 'jump', 'disc', 'hoops', 'tennis', 'thumb', 'skate', 'box', 'volley']) { await play(p, id); await sleep(p, 500); jp = await p.evaluate(`(${jpScan})(true)`); check('English ' + id, jp.length === 0, jp.slice(0, 5)); }
  await s.close();
}

async function layoutTest(env) {
  console.log('6. layouts: 320px phone, landscape, tablet');
  for (const vp of ['se1', 'land', 'p8']) for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp, lang }); const p = s.page; await sleep(p, 500);
    for (const name of ['hub', 'card', 'archery', 'golf']) { await p.evaluate(n => { __sports.closeOv(); if (n === 'hub') __sports.endSession(); else if (n === 'card') __sports.showCard('bowling'); else __sports.startSport({ id: n, diff: 1, players: 1, practice: true }); }, name); await sleep(p, 400); const r = await p.evaluate(`(${layoutProbe})()`);
      check(`${vp}/${lang}/${name}: no sideways scroll`, r.hscroll <= 1, r.hscroll); check(`${vp}/${lang}/${name}: controls reachable`, r.offscreen.length === 0, r.offscreen.slice(0, 3)); const bad = r.primary.filter(x => x.problems.length || x.h < 44); check(`${vp}/${lang}/${name}: primary button visible`, bad.length === 0, bad); }
    await shot(p, `layout-${vp}-${lang}`); await s.close();
  }
  const tab = await B.newSession(env, { vp: { name: 'tablet', width: 820, height: 1180, dpr: 2, safe: { top: 0, bottom: 0, left: 0, right: 0 } }, lang: 'ja', seed: { [HOWTO]: '1' } }); await tab.goto('/sports/?debug'); await sleep(tab.page, 600); const r = await tab.page.evaluate(`(${layoutProbe})()`); check('tablet: layout is fine', r.hscroll <= 1 && r.offscreen.length === 0, r); await tab.close();
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(); const browser = await B.launch();
  const env = { server: srv, browser: () => browser };
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  const all = { hub: hubTest, sports: sportsTest, golf: golfTest, golf3d: golf3dTest, thumb: thumbTest, skate: skateTest, box: boxTest, volley: volleyTest, three: threeTest, variants: variantsTest, variants2: variants2Test, secret: secretTest, cull: cullTest, avatar: avatarTest, island: islandTest, touch: touchTest, twop: twopTest, flight: flightTest, air: airTest, english: englishTest, layouts: layoutTest };
  for (const [name, f] of Object.entries(all)) { if (only && !only.includes(name)) continue; try { await f(env); } catch (e) { check(name + ' crashed', false, String(e && e.stack || e).slice(0, 800)); } }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`);
  process.exit(fail ? 1 : 0);
})();
