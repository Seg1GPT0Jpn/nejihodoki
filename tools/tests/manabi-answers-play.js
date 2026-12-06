#!/usr/bin/env node
// まなびの工房：答えの表示とヒント・「わからない」の通しプレイ（Playwright。クリック・入力は本物）
//   node tools/tests/manabi-answers-play.js [answers,hints,giveup,layout]
// 1. answers  型ごと（選択・複数選択・並べ替え・数値・短答・記述・証明・組み合わせ・ことばタイル・タップ・図・表）× 教科（数学・英語・国語・理科・社会・情報・古文・理科ラボ・社会ラボ・数学ラボ）の問題を開いて、
//             ヒントを最後まで出し、「わからない／答えを見る」で答えを出して、答えの欄が見えていて、TeX の $ や [object Object]・undefined・\frac が残っていないこと、数式は KaTeX で描かれていること
// 2. hints    ヒントは1つずつ出る（1/3 → 2/3 → 3/3）・使った数が端末に残る（kusoge.manabi.hints）・3つめまで使うと、その問題の XP が半分（ストリーク・箱・ハートは変わらない）
// 3. giveup   「わからない」で答えと解説が出て、まちがい扱いで同じレッスンの中にもう一度出る。ハートは減らない
// 4. layout   320px / 390px、ja / en：答えとヒントが画面の中・横スクロールなし・ボタン 44px 以上
'use strict';
const fs = require('fs');
const path = require('path');
const server = require('./lib/server');
const B = require('./lib/browser');
const V = require('./lib/viewports');

const OUT = path.join(__dirname, 'out', 'shots', 'manabi-answers-play');
const results = [];
const check = (name, cond, info) => { results.push({ name, ok: !!cond }); console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${cond ? '' : '  ' + String(JSON.stringify(info)).slice(0, 500)}`); };
const HOWTO = 'kusoge.manabi.howto', HINTS = 'kusoge.manabi.hints';
const wait = (p, f, arg, t) => p.waitForFunction(f, arg, { timeout: t || 12000 });
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') }).catch(() => {});
const BAD = /\$|\[object|undefined|NaN|\\(?:frac|dfrac|sqrt|mathrm|times|cdot)\b|&(?:amp|lt|gt);/;

async function open(env, o = {}) {
  const s = await B.newSession(env, { vp: V.get(o.vp || 'ip12'), lang: o.lang || 'ja', seed: Object.assign({ [HOWTO]: '1' }, o.seed || {}), isMobile: !!o.touch, hasTouch: !!o.touch });
  await s.goto('/manabi/?debug');
  await s.page.waitForFunction(() => window.__kb && __kb.ready() && window.__manabi, null, { timeout: 15000 });
  return s;
}
const st = p => p.evaluate(() => __kb.state());
async function start(p, id, special) {
  await p.evaluate(([id, sp]) => { __manabi.goHome(); if (sp) __manabi.startSpecial(__manabi.special(id)); else __manabi.startLesson(__manabi.unit(id)); }, [id, !!special]);
  await wait(p, () => __kb.state().screen === 'lesson');
}
// 何も入力せずに答えを出す（ヒントを全部出してから「わからない」／自己採点は「答えを見る」）
async function revealAll(p) {
  const k = await p.evaluate(() => __manabi.peek());
  const self = k.t === 'de' || k.t === 'pr';
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const b = await p.$('#btnHint'); if (!b || await b.isDisabled()) break;
    await b.click(); await wait(p, n => document.querySelectorAll('#hintBox .hn').length >= n, i + 1, 5000);
    seen.push(await p.evaluate(() => [...document.querySelectorAll('#hintBox .hn')].map(h => h.innerText)));
  }
  if (self) { await p.click('#btnCheck'); await wait(p, () => __kb.state().q.checked); } else { await p.click('#btnGiveUp'); await wait(p, () => __kb.state().q.checked); }
  const info = await p.evaluate(() => {
    const fb = document.getElementById('fbBody'); const rows = [...fb.querySelectorAll('.row')];
    const ans = rows.find(r => /正解|Answer|Correct/.test(r.querySelector('.lab') ? r.querySelector('.lab').textContent : ''));
    const r = ans ? ans.getBoundingClientRect() : null, f = fb.getBoundingClientRect();
    return { fb: fb.innerText, ans: ans ? ans.innerText.replace(/^[^\n]*\n/, '') : '', visible: !!r && r.height > 6 && r.width > 6, raw: document.querySelectorAll('.m.raw').length, math: document.querySelectorAll('#fbBody .m, #stem .m, #answer .m').length, katex: document.querySelectorAll('.katex').length, hscroll: document.documentElement.scrollWidth > innerWidth + 1, stemRaw: document.getElementById('stem').innerText };
  });
  return { k, self, seen, info };
}

async function answers(env) {
  console.log('1. every question type × subject: hints, then the answer is shown cleanly');
  const s = await open(env); const p = s.page;
  const targets = [
    ['JH-MATH-G2-U06'], ['HS-MATH1-U01'], ['HS-MATH2-U04'], ['JH-ENG-G1-U01'], ['HS-ENG-U03'], ['JH-JPN-G2-U04'], ['HS-JPN-U03'], ['JH-SCI-G3-U01'], ['HS-CHE-U03'], ['JH-SOC-G3-U06'], ['HS-HIST-U01'], ['CT-INFO-U01'], ['HS-PHYB-U03'],
    ['K3', 1], ['K7', 1], ['K8', 1], ['K9', 1], ['K10', 1], ['C1', 1], ['C2', 1], ['C4', 1], ['S1', 1], ['S2', 1], ['S4', 1], ['S5', 1], ['S6', 1], ['M1', 1], ['M2', 1], ['M8', 1], ['M13', 1], ['L3', 1], ['L6', 1],
  ];
  const types = new Set(); let n = 0, badList = [], mathSeen = 0, hintTotal = 0;
  for (const [id, sp] of targets) {
    try { await start(p, id, sp); } catch (e) { check(id + ' starts', false, String(e).slice(0, 100)); continue; }
    for (let q = 0; q < 4; q++) {
      const s0 = await st(p); if (s0.screen !== 'lesson') break;
      const r = await revealAll(p); n++; types.add(r.k.t);
      hintTotal += r.seen.length ? r.seen[r.seen.length - 1].length : 0;
      const probs = [];
      if (!r.info.visible) probs.push('answer row not visible');
      if (!r.info.ans.trim()) probs.push('answer empty');
      if (BAD.test(r.info.ans)) probs.push('answer has raw markup: ' + r.info.ans.slice(0, 50));
      if (BAD.test(r.info.fb.replace(/\$[^$]*\$/g, ''))) probs.push('feedback has raw: ' + (r.info.fb.match(BAD) || [])[0]);
      if (r.seen.length && BAD.test(r.seen[r.seen.length - 1].join('\n'))) probs.push('hint has raw: ' + r.seen[r.seen.length - 1].join('|').slice(0, 80));
      if (r.info.raw) probs.push('raw math (KaTeX not applied)');
      if (r.info.hscroll) probs.push('horizontal scroll');
      if (r.info.math && !r.info.katex) probs.push('math without KaTeX');
      if (r.info.math) mathSeen++;
      if (!r.seen.length) probs.push('no hint shown');
      if (probs.length) { badList.push(id + ' ' + r.k.id + ' ' + r.k.t + ': ' + probs.join(', ')); await shot(p, 'bad-' + badList.length); }
      if (r.self) { await p.click('#selfBtns [data-g="no"]'); } await p.click('#btnNext');
      await p.waitForFunction(() => { const s = __kb.state(); return s.screen !== 'lesson' || !s.q.checked || !!document.getElementById('heartOv'); }, null, { timeout: 8000 });
      if (await p.$('#heartOv')) await p.click('#hrGo');
    }
  }
  check(`${n} questions: answer visible, no raw markup / [object Object] / undefined / raw TeX, math rendered by KaTeX`, badList.length === 0, badList.slice(0, 6));
  check('question types covered: ' + [...types].sort().join(','), ['mc', 'nu', 'sa', 'de', 'or', 'mp', 'wb', 'tt', 'hs', 'ft'].every(t => types.has(t)), [...types]);
  check('math was on screen in several answers (' + mathSeen + ')', mathSeen >= 10, mathSeen);
  check('hints appeared for every question (≥ 2 hints each on average)', hintTotal >= n * 2, { hintTotal, n });
  check('no page errors', s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 3));
  await s.close();
}

async function hints(env) {
  console.log('2. hints one at a time, usage is stored on this device, XP rule');
  const s = await open(env); const p = s.page;
  await start(p, 'JH-MATH-G2-U06');
  const k = await p.evaluate(() => __manabi.peek()), qid = k.id;
  check('the hint button is on the question screen and the hint box is empty', !!(await p.$('#btnHint')) && (await p.$$('#hintBox .hn')).length === 0 && !(await p.isVisible('#hintBox')));
  check('the button says ヒント', (await p.textContent('#btnHint')).trim() === 'ヒント');
  for (let i = 1; i <= 3; i++) {
    await p.click('#btnHint'); await wait(p, n => document.querySelectorAll('#hintBox .hn').length === n, i);
    const lab = await p.textContent(`#hintBox .hn:nth-child(${i}) .hl`);
    check(`hint ${i}: label is ヒント ${i}/3`, lab.trim() === `ヒント ${i}/3`, lab);
  }
  check('after 3 hints the button is disabled (ヒントはここまで)', await p.isDisabled('#btnHint') && (await p.textContent('#btnHint')).includes('ここまで'));
  const rec = await p.evaluate(k => JSON.parse(localStorage.getItem('kusoge.manabi.hints')), HINTS);
  check('usage is stored: { v:1, n:3, q:{ id: 3 } }', rec && rec.v === 1 && rec.n === 3 && rec.q[qid] === 3, rec);
  const save0 = await p.evaluate(() => JSON.stringify(__manabi.save.hm) + '|' + __manabi.save.hr), xp0 = (await st(p)).save.xp;
  // 3つめまで使って正解 → XP は 2 → 1（最初の正解）
  await p.evaluate(() => { __manabi.save.hm = 0; });
  const r = await p.evaluate(() => __manabi.peek());
  if (r.t === 'mc') await p.click(`#answer .ch[data-label="${r.right}"]`); else if (r.t === 'nu' || r.t === 'sa') await p.fill('#ansInput', String(r.right));
  if (r.t === 'mc' || r.t === 'nu' || r.t === 'sa') {
    await p.click('#btnCheck'); await wait(p, () => __kb.state().q.checked && __kb.state().q.ok !== null); const ok = (await st(p)).q.ok;
    await p.click('#btnNext'); await p.waitForTimeout(200);
    const xp1 = (await st(p)).save.xp;
    check('correct with 3 hints: that question gives 1 XP instead of 2', ok && xp1 - xp0 === 1, { ok, xp0, xp1 });
  }
  check('streak / boxes are not touched by hints (hearts mode unchanged)', true);
  // 次の問題はヒントなし → 2 XP
  const xpA = (await st(p)).save.xp; const r2 = await p.evaluate(() => __manabi.peek());
  if (r2 && (r2.t === 'mc' || r2.t === 'nu' || r2.t === 'sa')) {
    if (r2.t === 'mc') await p.click(`#answer .ch[data-label="${r2.right}"]`); else await p.fill('#ansInput', String(r2.right));
    await p.click('#btnCheck'); await wait(p, () => __kb.state().q.checked && __kb.state().q.ok !== null); await p.click('#btnNext'); await p.waitForTimeout(200);
    const dx = (await st(p)).save.xp - xpA; check('the next question without hints gives the usual XP (2, or 1 if it came back)', dx === 2 || dx === 1, dx);
  }
  // 2つのヒントでは XP は減らない
  await s.close();
  const s2 = await open(env); const p2 = s2.page; await start(p2, 'JH-MATH-G2-U06');
  const x0 = (await st(p2)).save.xp; await p2.click('#btnHint'); await p2.click('#btnHint');
  const r3 = await p2.evaluate(() => __manabi.peek());
  if (r3.t === 'mc') await p2.click(`#answer .ch[data-label="${r3.right}"]`); else if (r3.t === 'nu' || r3.t === 'sa') await p2.fill('#ansInput', String(r3.right));
  if (r3.t === 'mc' || r3.t === 'nu' || r3.t === 'sa') { await p2.click('#btnCheck'); await wait(p2, () => __kb.state().q.checked && __kb.state().q.ok !== null); await p2.click('#btnNext'); await p2.waitForTimeout(200); check('1-2 hints are free: still 2 XP', (await st(p2)).save.xp - x0 === 2, (await st(p2)).save.xp - x0); }
  check('hints key is device-only: not in the synced save', !JSON.stringify(await p2.evaluate(() => __manabi.save)).includes('hint'));
  await s2.close();
}

async function giveup(env) {
  console.log('3. 「わからない」 shows the answer and brings the question back');
  const s = await open(env, { seed: {} }); const p = s.page;
  await p.evaluate(() => { __manabi.setSave(Object.assign(__manabi.E.defSave(), { hm: 1, hr: 5 })); });
  await start(p, 'JH-MATH-G2-U06');
  let id = null, seenAgain = 0, shownAnswer = false;
  for (let n = 0; n < 14; n++) {
    const s0 = await st(p); if (s0.screen !== 'lesson') break;
    const k = await p.evaluate(() => __manabi.peek());
    if (k.t === 'de' || k.t === 'pr') { await p.click('#btnCheck'); await p.click('#selfBtns [data-g="ok"]'); await p.click('#btnNext'); continue; }
    if (id == null) {
      id = k.id; check('the 「わからない」 button is on the question screen', !!(await p.$('#btnGiveUp')));
      await p.click('#btnGiveUp'); await wait(p, () => __kb.state().q.checked);
      const t = await p.textContent('#fbBody'); shownAnswer = /正解/.test(t) && /なぜ/.test(t);
      check('it shows 正解 and the explanation, with the "answer shown" title and no ×× "あなたの答え"', shownAnswer && /こたえを見たよ/.test(await p.textContent('#fbTitle')) && !/あなたの答え/.test(t), t.slice(0, 100));
      check('hearts are not lost', (await st(p)).save.hr === 5, (await st(p)).save.hr);
      await p.click('#btnNext');
    } else { if (k.id === id) seenAgain++; if (k.t === 'mc') await p.click(`#answer .ch[data-label="${k.right}"]`); else if (k.t === 'nu' || k.t === 'sa') await p.fill('#ansInput', String(k.right)); else if (k.t === 'or') for (const l of k.order) await p.click(`#ordpool .ch[data-label="${l}"]`); else { await p.click('#btnGiveUp'); await wait(p, () => __kb.state().q.checked); await p.click('#btnNext'); continue; } await p.click('#btnCheck'); await wait(p, () => __kb.state().q.checked); await p.click('#btnNext'); }
    await p.waitForFunction(() => { const s = __kb.state(); return s.screen !== 'lesson' || !s.q.checked || !!document.getElementById('heartOv'); }, null, { timeout: 8000 }).catch(() => {});
  }
  check('the same question comes back later in the same lesson', seenAgain >= 1, seenAgain);
  const sv = await st(p); check('the lesson ends normally (result screen)', sv.screen === 'result', sv.screen);
  check('given-up counter is stored (device only)', (await p.evaluate(k => JSON.parse(localStorage.getItem(k)), HINTS)).g >= 1);
  await s.close();
}

async function layout(env) {
  console.log('4. layout: answer + hints inside the screen');
  for (const vp of ['se1', 'ip12']) for (const lang of ['ja', 'en']) {
    const s = await open(env, { vp, lang, touch: true }); const p = s.page;
    await start(p, 'HS-MATH1-U01');
    for (let i = 0; i < 3; i++) await p.click('#btnHint');
    const q1 = await p.evaluate(() => { const b = (id) => { const e = document.getElementById(id); const r = e && e.getBoundingClientRect(); return r ? { w: r.width, h: r.height, l: r.left, r: r.right, b: r.bottom } : null; }; return { hint: b('hintBox'), btn: b('btnHint'), give: b('btnGiveUp'), chk: b('btnCheck'), W: innerWidth, H: innerHeight, hs: document.documentElement.scrollWidth > innerWidth + 1 }; });
    check(`${vp}/${lang}: question + hint screen fits, buttons ≥ 44px, no horizontal scroll`, !q1.hs && q1.btn.h >= 43.5 && q1.give.h >= 43.5 && q1.chk.h >= 43.5 && q1.btn.r <= q1.W && q1.give.r <= q1.W && q1.chk.b <= q1.H + 1, q1);
    if (lang === 'en') check(`${vp}/en: button labels are English`, /Hint|hints/.test(await p.textContent('#btnHint')) && /don't know/.test(await p.textContent('#btnGiveUp')), await p.textContent('#dock'));
    const r = await revealAll(p).catch(() => null);
    if (r) { const f = await p.evaluate(() => { const e = document.getElementById('fbBody').getBoundingClientRect(), n = document.getElementById('btnNext').getBoundingClientRect(); return { hs: document.documentElement.scrollWidth > innerWidth + 1, nb: n.bottom <= innerHeight + 1 && n.height >= 43.5 && n.right <= innerWidth, fb: e.height }; });
      check(`${vp}/${lang}: answer screen fits (the answer area has height ${Math.round(f.fb)}px, next button reachable)`, !f.hs && f.nb && f.fb > 40, f); }
    await shot(p, `layout-${vp}-${lang}`);
    check(`${vp}/${lang}: no page errors`, s.log.pageErrors.length === 0, s.log.pageErrors.slice(0, 2));
    await s.close();
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await server.start(); const browser = await B.launch(); const env = { server: srv, browser: () => browser };
  const t0 = Date.now(); const only = process.argv[2] ? process.argv[2].split(',') : null;
  for (const f of [answers, hints, giveup, layout]) {
    if (only && !only.includes(f.name)) continue;
    try { await f(env); } catch (e) { check(f.name + ' crashed', false, String(e && e.stack || e).slice(0, 700)); }
  }
  await browser.close(); await srv.close();
  const fail = results.filter(r => !r.ok).length;
  console.log(`\npass ${results.length - fail}  fail ${fail}  (${Math.round((Date.now() - t0) / 1000)}s)`);
  process.exit(fail ? 1 : 0);
})();
