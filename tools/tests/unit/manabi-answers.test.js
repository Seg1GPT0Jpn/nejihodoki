// まなびの工房：すべての問題（データ 13,810 問＋自動でつくる問題）の「答えが正しく出るか」の検査。
//   空の答え・選択肢にない答え・変換されずに残ったしるし（[[u:…]] など）・$ の数が合わない・KaTeX が読めない数式・'undefined' '[object' '&amp;' などの文字・
//   画面が期待する説明（e）がないもの・答えを出すのに別の問題や資料が要るのに付いていない問題 を探す。
// データは tools/build-manabi.js が作るので手で直さない。見つかったらこのテストが落ちる（既知の欠けは KNOWN で名前を挙げて、数も固定している）。
// 実行：node tools/tests/unit/manabi-answers.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, test, eq, ok, deep, run } = require('./_kobo-env');
const MANABI = path.join(ROOT, 'manabi');
const E = require(path.join(MANABI, 'engine.js')); globalThis.ManabiEngine = E;
const G = require(path.join(MANABI, 'gen.js')); require(path.join(MANABI, 'gen2.js'));
const katex = require(path.join(MANABI, 'vendor/katex/katex.min.js'));

// 模試の資料（図・表）が元データに付いていない問題（レッスンには出ない模試のなかの問題。直せないので、数と名前を固定して知らせる）
const KNOWN_MOCK_MISSING = ['KNG-MOCK-R8-02-SOC-Q006', 'KNG-MOCK-R8-02-SOC-Q007', 'KNG-MOCK-R8-02-SOC-Q008', 'KNG-MOCK-R8-02-SOC-Q009'];

function* allQuestions() {
  for (const d of ['u', 'x']) for (const f of fs.readdirSync(path.join(MANABI, 'data', d)).sort()) {
    const j = JSON.parse(fs.readFileSync(path.join(MANABI, 'data', d, f), 'utf8'));
    for (const q of j.q) yield { q, S: j.S || {}, file: d + '/' + f };
  }
}
const BAD_TEXT = /undefined|\[object |\bNaN\b|&(?:amp|lt|gt|quot|nbsp|#\d+);|<\/?(?:br|b|i|p|span|sub|sup|div|strong|em)\b[^>]*>/i;
const mathErrors = [];
function checkText(s, where, out) {
  if (typeof s !== 'string') { out.push(where + ': not a string'); return; }
  if (!s.trim()) { out.push(where + ': empty'); return; }
  if (BAD_TEXT.test(s)) out.push(where + ': bad text ' + (BAD_TEXT.exec(s) || [])[0]);
  const toks = E.tokenize(s);
  for (const t of toks) {
    if (t.k === 't') {
      if (t.v.includes('$')) out.push(where + ': unbalanced $');
      if (/\[\[(?:u|blank|mark)/.test(t.v)) out.push(where + ': unparsed [[ ]]');
      if (/\\(?:frac|dfrac|sqrt|mathrm|times|cdot|text|left|right|begin)\b/.test(t.v)) out.push(where + ': raw TeX outside $ $');
    } else if (t.k === 'm') {
      try { katex.renderToString(t.v, { throwOnError: true, strict: 'ignore', displayMode: !!t.d }); } catch (e) { out.push(where + ': KaTeX ' + String(e.message).slice(0, 60)); }
    }
  }
}

test('13,810 questions: every answer exists, is among the choices, and shows as text (no empty / raw / garbled)', () => {
  const bad = []; let n = 0;
  for (const { q, file } of allQuestions()) {
    n++; const out = [], id = q.i;
    if (!id || !q.t) out.push('no id/type');
    checkText(q.q, 'q', out);
    if (q.t === 'mc' || q.t === 'ms' || q.t === 'or') {
      const labs = (q.c || []).map(c => c[0]);
      if (labs.length < (q.t === 'or' ? 2 : 2)) out.push('too few choices');
      if (new Set(labs).size !== labs.length) out.push('duplicate labels');
      (q.c || []).forEach((c, i) => checkText(c[1], 'c' + i, out));
      const ans = Array.isArray(q.a) ? q.a : [q.a];
      if (q.t === 'mc' && Array.isArray(q.a)) out.push('mc answer is an array');
      if (!ans.length || ans.some(a => !labs.includes(a))) out.push('answer not among choices');
      if (q.t === 'or' && ans.length !== labs.length) out.push('ordering answer does not use every item');
    } else {
      if (typeof q.a !== 'string' || !q.a.trim()) out.push('empty answer');
      else { checkText(q.d || q.a, 'a', out); }
      (q.x || []).forEach((x, i) => { if (typeof x !== 'string' || !x.trim()) out.push('empty alternative ' + i); });
    }
    if (!q.e || !String(q.e).trim()) out.push('no explanation e'); else checkText(q.e, 'e', out);
    if (q.ea) checkText(q.ea, 'ea', out);
    (q.es || []).forEach((s, i) => checkText(s, 'es' + i, out));
    if ((q.ea && !q.es) || (q.es && !q.ea)) out.push('ea and es come as a pair');
    // 画面に出す答えの文字
    let at; try { at = E.answerText(q); } catch (e) { out.push('answerText threw ' + e.message); }
    if (at) { if (!at.length || at.some(t => typeof t !== 'string' || !t.trim() || BAD_TEXT.test(t))) out.push('answerText empty/garbled: ' + JSON.stringify(at).slice(0, 80)); at.forEach(t => checkText(t, 'answerText', out)); }
    // 正しい入力が、自分の答え合わせを通る
    if (q.t === 'mc' || q.t === 'ms' || q.t === 'or') { if (!E.check(q, q.a).ok) out.push('own answer rejected'); }
    else if (q.t === 'nu' || q.t === 'sa') { const r = E.check(q, String(q.a).replace(/\$/g, '')); if (!r.ok) out.push('own answer rejected: ' + q.a); }
    if (out.length) bad.push(id + ' [' + file + '] ' + out.join('; '));
  }
  ok(n >= 13800, 'scanned ' + n);
  eq(bad.length, 0, bad.length + ' problem(s):\n    ' + bad.slice(0, 15).join('\n    '));
});

test('a question that needs another question or a source (前の問題・資料1・会話文) never reaches a lesson; only the known mock-exam gaps remain', () => {
  const orphan = [], missing = [];
  for (const { q, S } of allQuestions()) {
    const has = (q.st && S[q.st]) || q.f || q.tb || q.svg || q.sp;
    if (!has && /前の問題|前問|資料[1-9１-９]|会話文の中で/.test(q.q)) { orphan.push(q.i); if (!E.isOrphan(q)) missing.push(q.i); }
  }
  deep(missing.filter(i => !KNOWN_MOCK_MISSING.includes(i)), [], 'orphans that a lesson could still pick');
  ok(orphan.length >= 25 && orphan.length <= 40, 'orphans found: ' + orphan.length);
  // 実際に、レッスンの候補から外れる
  const qs = [{ i: 'a', t: 'sa', q: '前の問題のデータの標準偏差を求めなさい。', a: '2', df: 1 }, { i: 'b', t: 'sa', q: '1+1 は？', a: '2', df: 1 }];
  const L = E.createLesson({ qs, boxes: '000000', today: 100, seed: 's', size: 2 });
  eq(L.cand.length, 1); eq(L.cand[0].q.i, 'b');
  eq(E.isOrphan({ q: '前の問題で…', st: 'x' }), false, 'a question with a passage is fine');
  deep(KNOWN_MOCK_MISSING.filter(i => orphan.includes(i)), KNOWN_MOCK_MISSING, 'the known gaps are still there (update the list if the data is fixed)');
});

test('generated questions (special courses + math/English labs, 6 seeds): answers exist, text is clean, KaTeX parses, own answer is accepted', () => {
  const C = p => JSON.parse(fs.readFileSync(path.join(MANABI, 'content', p + '.json'), 'utf8'));
  const content = { kobun: C('kobun'), science: C('science'), social: C('social'), mapJp: C('map-jp'), mapWorld: C('map-world'), english: C('english') };
  const bad = []; let n = 0;
  const solve = q => (q.t === 'mp' ? q.pairs : q.t === 'ft' ? Object.fromEntries(q.cells.map((c, i) => [i, c && c.ask ? c.v[0] : null]).filter(x => x[1] != null)) : q.t === 'tt' || q.t === 'wb' || q.t === 'hs' ? q.a : q.a);
  for (const u of G.UNITS) for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) for (const q of G.make(u.id, seed, content, 8)) {
    n++; const out = [];
    checkText(q.q, 'q', out);
    if (q.t === 'mc') { (q.c || []).forEach((c, i) => checkText(c[1], 'c' + i, out)); if (!q.c.some(c => c[0] === q.a)) out.push('answer not among choices'); if (new Set(q.c.map(c => c[1])).size !== q.c.length) out.push('duplicate choice text'); }
    if (q.t === 'nu' || q.t === 'sa') { if (!String(q.a).trim()) out.push('empty answer'); checkText(String(q.a), 'a', out); }
    if (q.e) checkText(q.e, 'e', out); else if (q.t !== 'ft') out.push('no explanation');
    const at = E.answerText(q); if (!at.length || at.some(t => !String(t).trim() || BAD_TEXT.test(String(t)))) out.push('answerText empty/garbled');
    const r = E.check(q, q.t === 'nu' || q.t === 'sa' ? String(q.a).replace(/\$/g, '') + (q.un || '') : solve(q)); if (!r.ok) out.push('own answer rejected');
    if (out.length) bad.push(u.id + ' ' + q.i + ' ' + out.join('; '));
  }
  ok(n >= 24 * 6 * 8 - 10 && n > 1000, 'generated ' + n);
  eq(bad.length, 0, bad.length + ' problem(s):\n    ' + bad.slice(0, 12).join('\n    '));
});

test('KaTeX is vendored (MIT licence + fonts included); no page loads it from a CDN', () => {
  const dir = path.join(MANABI, 'vendor', 'katex');
  for (const f of ['katex.min.js', 'katex.min.css', 'LICENSE']) ok(fs.existsSync(path.join(dir, f)), f);
  ok(/MIT/.test(fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8')), 'licence text');
  const css = fs.readFileSync(path.join(dir, 'katex.min.css'), 'utf8');
  const fonts = [...css.matchAll(/url\(fonts\/([A-Za-z0-9_-]+\.woff2)\)/g)].map(m => m[1]);
  ok(fonts.length >= 15, 'font references ' + fonts.length);
  for (const f of fonts) ok(fs.existsSync(path.join(dir, 'fonts', f)), 'font file ' + f);
  ok(!/url\((?:https?:)?\/\//.test(css), 'no remote url() in the CSS');
  eq(katex.version, '0.16.9');
  for (const f of ['manabi/index.html', 'manabi/app.js', 'common/studyguard.js']) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    ok(!/cdnjs\.cloudflare\.com\/ajax\/libs\/KaTeX/i.test(src), f + ' must not use the CDN copy');
    ok(!/integrity=|\.integrity\s*=/.test(src), f + ' has no integrity hash to get wrong');
  }
  ok(fs.readFileSync(path.join(ROOT, 'manabi/index.html'), 'utf8').includes('vendor/katex/katex.min.css'), 'css link');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'); ok(sw.includes("'./manabi/vendor/katex/katex.min.js'") && sw.includes("'./manabi/vendor/katex/katex.min.css'"), 'sw.js saves it with the game');
});

run('manabi-answers');
