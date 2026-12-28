#!/usr/bin/env node
// ネジほどきの通しプレイ（Playwright。?debug の window.__kb は「どのネジを抜くか」を聞くため。抜くのは本物のタップ）
//   node tools/tests/neji-play.js [play,toysA,toysB,toysC,save,menu,gestures,english,layoutsA,layoutsB,perf]
// play：レベル1を本物のタップで最後まで→写真つきのクリア画面・★  toysA〜C：26種を順に組み立て、消えた部品なし・解ける・最後まで分解できる（9〜34面）
// save：途中で閉じて つづきから  menu：写真つきのレベル一覧  gestures：回す・下から見ると台がすける・ねじ回し・さび  layouts：全サイズ × ja/en
'use strict';
const fs = require('fs'), path = require('path');
const server = require('./lib/server'), B = require('./lib/browser'), V = require('./lib/viewports');
const { jpScan, layoutProbe } = require('./lib/layout');
const OUT = path.join(__dirname, 'out', 'shots', 'neji-play'), results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 600)}`); };
const K = 'nejihodoki3d.', TUT = { [K + 'seenHelp']: true, [K + 'tut']: 99 };
async function open(env, o = {}) {
  const s = await B.newSession(env, { vp: V.get(o.vp || 'ip12'), lang: o.lang || 'ja', seed: Object.assign({}, TUT, o.seed || {}), isMobile: !!o.touch, hasTouch: !!o.touch });
  await s.goto('/neji/?debug'); await ready(s.page); await s.page.evaluate(() => { document.getElementById('ovHelp').hidden = true; }); return s;
}
const ready = p => p.waitForFunction(() => window.__kb && __kb.ready && __kb.ready(), null, { timeout: 30000 });
const st = p => p.evaluate(() => __kb.state());
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
async function go(p, m, n) { await p.evaluate(([m, n]) => __kb.open(m, n), [m, n]); await p.waitForTimeout(60); await ready(p); }

async function play(env) {
  console.log('1. level 1 with real taps to the end');
  const s = await open(env), p = s.page; let miss = 0;
  for (let k = 0; k < 200; k++) {
    const q = await p.evaluate(() => { __kb.settle(); return __kb.aim(); }); if (!q) break; if (q.hidden) { check('every screw of the plan can be seen and touched from somewhere', false, q); break; }
    const a = (await st(p)).removed; await p.waitForTimeout(50); const q2 = await p.evaluate(() => __kb.aim(true)); if (!q2) break;
    await p.mouse.click(q2.x, q2.y); await p.evaluate(() => __kb.settle()); if ((await st(p)).removed === a) miss++;
  }
  await p.waitForFunction(() => __kb.state().won && !document.getElementById('ovWin').hidden, null, { timeout: 8000 }).catch(() => {});
  const x = await st(p); check('every screw came out with a tap on it, and the level is cleared', x.won && x.removed === x.screws, x); check('no tap missed its screw', miss <= 1, miss);
  const w = await p.evaluate(() => { const e = document.getElementById('winToy'), r = e.getBoundingClientRect(); return { w: r.width, bg: getComputedStyle(e).backgroundImage }; });
  check('the clear screen shows the picture of the toy', w.w > 90 && /toys\.webp/.test(w.bg), w); await shot(p, '1-clear');
  const sv = await p.evaluate(k => [JSON.parse(localStorage.getItem(k + 'stars')), localStorage.getItem(k + 'level')], K); check('stars and the next level are saved', sv[0] && sv[0][1] === 3 && Number(sv[1]) === 2, sv);
  await p.click('#nextBtn'); await p.waitForTimeout(100); await ready(p); check('on to level 2', (await st(p)).stage === 2);
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}
const toys = (lo, hi) => async env => {
  console.log(`2. toys ${lo + 1} to ${hi}: every one builds whole, can be solved, and comes apart to the last part`);
  const s = await open(env), p = s.page, n = (await p.evaluate(() => __kb.models())).length; if (!lo) check('26 toys', n === 26, n);
  for (let m = lo; m < Math.min(hi, n); m++) {
    for (const lv of [m + 1, m + 9]) {
      await go(p, m, lv); const a = await p.evaluate(() => ({ lost: __kb.lost(), parts: __kb.lostParts(), m: __kb.metrics(), n: __neji.state().name, s: __neji.state().screws, tri: __kb.info().triangles }));
      check(`${a.n} (level ${lv}): no part is missing at the start, a proper puzzle (${a.s} screws)`, a.lost === 0 && !a.m.fallback && a.s >= 12 && a.s % 3 === 0 && a.tri < 90000, a);
      if (lv === m + 9) { let r = 0; for (let k = 0; k < 12; k++) { r += await p.evaluate(() => __kb.step(8)); const x = await st(p); if (x.won || x.over) break; } const x = await st(p); check(`${a.n}: comes apart completely`, x.removed === x.screws && !x.over, { r, x }); }
    }
  }
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
};
async function save(env) {
  console.log('3. closing the page in the middle of a level');
  const s = await open(env, { seed: { [K + 'level']: 12, [K + 'maxLevel']: 12 } }), p = s.page; await p.evaluate(() => __kb.step(5)); const a = await st(p); await p.waitForTimeout(300);
  await p.reload(); await ready(p); const b = await st(p); check('five screws are still out after coming back (level 12, a new toy)', a.removed === 5 && b.removed === 5 && b.stage === 12, [a.removed, b.removed, b.stage]); await s.close();
  const o = await open(env, { seed: { [K + 'level']: 3, [K + 'state']: { v: 1, level: 3, daily: null, sig: 'old|page|9', snap: { removed: [1, 0], buf: [], act: [] }, nbuf: 4, hints: 1, undos: 1, t: 1 } } });
  const x = await st(o.page); check('a half-played level of an older version starts fresh without errors', x.removed === 0 && x.stage === 3 && o.log.pageErrors.length === 0, [x, o.log.pageErrors]); await o.close();
}
async function menu(env) {
  console.log('4. the level list with pictures');
  const s = await open(env, { seed: { [K + 'level']: 30, [K + 'maxLevel']: 40, [K + 'stars']: { 1: 3, 2: 2, 11: 3 } } }), p = s.page; await p.click('#menuBtn');
  const r = await p.evaluate(() => { const b = [...document.querySelectorAll('.levels button')]; return { n: b.length, pics: new Set(b.map(x => x.querySelector('.toy').style.backgroundPosition)).size, small: b.filter(x => { const q = x.getBoundingClientRect(); return q.width < 56 || q.height < 60; }).length, t: b[10].title }; });
  check('40 levels, all 26 pictures, big buttons, the toy name on the button', r.n === 40 && r.pics === 26 && r.small === 0 && r.t === 'おいわいケーキ', r);
  const img = await p.evaluate(async () => { const i = new Image(); i.src = 'toys.webp'; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }); check('the picture sheet is there (864×720)', img[0] === 864 && img[1] === 720, img);
  await p.waitForTimeout(150); await shot(p, '4-menu'); await p.click('#lvl-11'); await p.waitForTimeout(100); await ready(p); check('tapping a level opens it', (await st(p)).stage === 11); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}
async function gestures(env) {
  console.log('5. turning, looking from below, the screwdriver, rust, five rooms');
  const s = await open(env), p = s.page; await go(p, 13, 14); const r = await p.evaluate(() => { const q = document.getElementById('gl').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height * 0.85 }; });
  const look = () => p.evaluate(() => __kb.view()); const a = await look(); await p.mouse.move(r.x, r.y); await p.mouse.down(); await p.mouse.move(r.x - 90, r.y - 160, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(500); const b = await look();
  check('a drag turns the toy and the room behind it', Math.abs(b.yaw - a.yaw) > 0.3 && b.bg !== a.bg, [a, b]); check('from below the bench turns see-through', a.table > 0.95 && b.pitch < -0.2 && b.table < 0.3, [a, b]); await shot(p, '5-below');
  await go(p, 20, 21); const d = await p.evaluate(() => { __kb.settle(); const q = __kb.aim(); return q; }); await p.waitForTimeout(80); const q = await p.evaluate(() => __kb.aim(true)); await p.mouse.click(q.x, q.y); await p.waitForFunction(() => __kb.view().driver, null, { timeout: 3000 }).then(() => check('the screwdriver turns the screw out', true), () => check('the screwdriver turns the screw out', false, d)); await p.waitForFunction(() => !__kb.view().driver, null, { timeout: 3000 }).then(() => check('and goes away', true), () => check('and goes away', false));
  const rooms = []; for (let i = 0; i < 5; i++) { await p.evaluate(i => { __kb.theme(i); __kb.look(1, 0.3); }, i); await p.waitForTimeout(150); rooms.push(await p.evaluate(() => { const c = document.querySelector('#bg canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, 300).data; let h = 0; for (let i = 0; i < d.length; i += 997) h = (h * 31 + d[i]) >>> 0; return h; })); await shot(p, '5-room' + i); }
  check('five different rooms', new Set(rooms).size === 5, rooms); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}
async function english(env) {
  console.log('6. English'); const s = await open(env, { lang: 'en', seed: { [K + 'maxLevel']: 30 } }), p = s.page, jp = async n => { const r = await p.evaluate(`(${jpScan})(true)`); check(n + ': no Japanese', r.length === 0, r.slice(0, 5)); };
  await jp('game'); await p.click('#menuBtn'); await jp('menu'); const t = await p.$$eval('.levels button', b => b.map(x => x.title).filter(x => /[぀-ヿ一-鿿]/.test(x))); check('every toy has an English name', t.length === 0, t); await p.click('#menuClose');
  await p.evaluate(() => __kb.win()); await p.waitForTimeout(80); await jp('clear screen'); check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
}
const layouts = vps => async env => {
  console.log('7. every screen size × ja/en');
  for (const vp of vps) for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp, lang, seed: { [K + 'maxLevel']: 14 } }), p = s.page, tag = vp + '/' + lang;
    const fit = async n => { const r = await p.evaluate(`(${layoutProbe})()`); check(`${tag} ${n}: fits`, r.hscroll <= 1 && r.offscreen.length === 0 && r.primary.every(x => x.problems.length === 0), { off: r.offscreen.slice(0, 4), pr: r.primary.slice(0, 2) }); };
    await fit('game'); const g = await p.evaluate(() => { const q = document.getElementById('gl').getBoundingClientRect(), t = document.querySelector('.tools').getBoundingClientRect(), b = document.getElementById('bg').getBoundingClientRect(); return { h: q.height, t: t.bottom, ih: innerHeight, cover: b.left <= q.left + 1 && b.right >= q.right - 1 && b.top <= q.top + 1 && b.bottom >= q.bottom - 1 }; });
    check(`${tag}: the toy has room, the buttons are on screen, the room picture covers the stage`, g.h >= (/land/.test(tag) ? 240 : 90) && g.t <= g.ih + 1 && g.cover, g); if (lang === 'ja') await shot(p, '7-' + vp);
    await p.click('#menuBtn'); await fit('menu'); await p.evaluate(() => __kb.closeMenu()); await p.evaluate(() => __kb.win()); await p.waitForTimeout(60); await fit('clear screen'); if (lang === 'ja') await shot(p, '7-' + vp + '-clear'); check(`${tag}: no page errors`, s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3)); await s.close();
  }
};
async function perf(env) {
  console.log('8. weight of the picture (counted, not timed: the test machine draws without a graphics chip)');
  const s = await open(env), p = s.page; let calls = 0, tri = 0, w = ''; for (const m of [2, 13, 15, 16, 23]) { await go(p, m, m + 9); await p.evaluate(() => __kb.look(0.65, 0.3)); await p.waitForTimeout(150); const i = await p.evaluate(() => ({ c: __kb.info().calls, t: __kb.info().triangles, n: __neji.state().name })); if (i.c > calls) { calls = i.c; w = i.n; } tri = Math.max(tri, i.t); }
  check(`the heaviest toys: ${calls} draw calls (${w}), ${tri} triangles`, calls <= 260 && tri <= 90000, [calls, tri]);
  const f = (await st(p)).frames; await p.waitForTimeout(4000); const f1 = (await st(p)).frames; await p.waitForTimeout(1500); check('nothing is redrawn while nothing moves (battery)', (await st(p)).frames - f1 <= 2, [f, f1, (await st(p)).frames]); await s.close();
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const srv = await server.start(), browser = await B.launch(), env = { server: srv, browser: () => browser }, t0 = Date.now();
  const all = { play, toysA: toys(0, 9), toysB: toys(9, 18), toysC: toys(18, 26), save, menu, gestures, english, layoutsA: layouts(['se1', 'a360s', 'se2']), layoutsB: layouts(['ip12', 'land', 'xr']), perf };
  const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : Object.keys(all);
  for (const k of only) { try { await all[k](env); } catch (e) { check(k + ' crashed', false, String(e && e.stack || e).slice(0, 800)); } }
  await browser.close(); await srv.close(); const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)  shots: ${path.relative(process.cwd(), OUT)}`); process.exit(fail ? 1 : 0);
})();
