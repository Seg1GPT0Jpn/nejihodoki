// まなびの工房：解き筋のヒント（manabi/hints.js・manabi/content/hints.json）の単体テスト。
//   ・どの問題にも 1〜3 個のヒントがあり、だんだん詳しくなり、答えそのものを言わない
//   ・自動でつくった問題（数学ラボ・理科ドリル）のヒントの途中の数は、別のやり方で計算し直して一致する
//   ・手で書いたヒントは、実在する問題のもので、答えを言っていない
//   ・カバー率（具体的なヒントがある問題の割合）を表示する
// 実行：node tools/tests/unit/manabi-hints.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, test, eq, ok, deep, run, readText } = require('./_kobo-env');
const MANABI = path.join(ROOT, 'manabi');
const E = require(path.join(MANABI, 'engine.js')); globalThis.ManabiEngine = E;
const G = require(path.join(MANABI, 'gen.js')); require(path.join(MANABI, 'gen2.js'));
const H = require(path.join(MANABI, 'hints.js'));
const AUTH = JSON.parse(fs.readFileSync(path.join(MANABI, 'content/hints.json'), 'utf8')).h;
const strip = s => String(s).normalize('NFKC').replace(/\$/g, '').replace(/\\[a-zA-Z]+|[{}\\^_\s　]/g, '');
const SPECIFIC = new Set(['authored', 'gen', 'steps', 'expl']);

function* allQuestions() {
  for (const d of ['u', 'x']) for (const f of fs.readdirSync(path.join(MANABI, 'data', d)).sort()) {
    const j = JSON.parse(fs.readFileSync(path.join(MANABI, 'data', d, f), 'utf8'));
    for (const q of j.q) yield q;
  }
}
// 文の最後が「＝答え」か（式の途中の ＝ は数えない）
const endsWithAnswer = (line, a) => new RegExp('[=＝]' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\d.=＝]{0,3}$').test(strip(line));

test('coverage: every one of the 13,810 questions has 1-3 non-empty, distinct, progressive hints; the share with specific hints is reported', () => {
  const by = {}, len = {}; let n = 0, bad = [];
  for (const q of allQuestions()) {
    n++; const r = H.hintsFor(q, { authored: AUTH, lang: 'ja' });
    by[r.src] = (by[r.src] || 0) + 1; len[r.list.length] = (len[r.list.length] || 0) + 1;
    if (!r.list.length || r.list.length > 3 || r.list.some(t => typeof t !== 'string' || !t.trim()) || new Set(r.list).size !== r.list.length) bad.push(q.i);
    else if (r.src !== 'generic' && r.list.length < 2) bad.push(q.i + ' (specific but <2)');
    for (const lang of ['ja', 'en']) { const g = H.hintsFor(Object.assign({}, q, { es: null, ea: null, e: '' }), { lang }); if (g.list.length < 3 || g.src !== 'generic') bad.push(q.i + ' generic ' + lang); }
  }
  eq(bad.length, 0, bad.slice(0, 8).join(', '));
  const spec = (by.authored || 0) + (by.gen || 0) + (by.steps || 0) + (by.expl || 0);
  console.log('    hint coverage of ' + n + ' questions: ' + JSON.stringify(by) + '  → specific (authored/gen/steps/expl) ' + (100 * spec / n).toFixed(1) + '%, generic-only ' + (100 * ((by.generic || 0) + (by.idea || 0)) / n).toFixed(1) + '% (idea-only ' + (by.idea || 0) + ', fully generic ' + (by.generic || 0) + ')');
  ok(spec / n >= 0.95, 'at least 95% specific, got ' + (100 * spec / n).toFixed(1));
  eq(n, 13810);
});

test('hints do not state the final answer: numeric / short answers are never "…＝answer" in any hint line; no hint is the explanation e itself', () => {
  const bad = [];
  for (const q of allQuestions()) {
    const r = H.hintsFor(q, { authored: AUTH });
    if (q.t === 'nu' || q.t === 'sa') {
      const cands = [q.a, q.d].filter(Boolean).map(strip).filter(a => a.length && !/dfrac|frac/.test(String(q.a)));
      for (const line of r.list.join('\n').split('\n')) if (cands.some(a => endsWithAnswer(line, a))) bad.push(q.i + ' → ' + line.slice(0, 60));
    }
    if (r.list.some(t => /(?:答えは|正解は)[「『：:]/.test(t) && q.t !== 'de' && q.t !== 'pr')) bad.push(q.i + ' says "答えは"');
  }
  eq(bad.length, 0, bad.length + ': ' + bad.slice(0, 6).join(' / '));
});

test('hints get more detailed: a later hint never repeats an earlier one; step hints are cumulative', () => {
  let cum = 0, n = 0;
  for (const q of allQuestions()) {
    const r = H.hintsFor(q, { authored: AUTH });
    if (r.src !== 'steps' || r.list.length < 3) continue; n++;
    const a = r.list[1], b = r.list[2];
    if (b.length >= a.length && b.startsWith(a.split('\n')[0])) cum++;
  }
  ok(n > 5000 && cum / n > 0.9, 'cumulative ' + cum + '/' + n);
});

// ---- 自動でつくった問題：ヒントの途中の数を、別のやり方（式を文字列にして評価）で計算し直す
const calc = expr => { // 「＋－×÷」と数だけの式を計算する（それ以外の文字があれば null）
  const t = String(expr).normalize('NFKC').replace(/[×]/g, '*').replace(/[÷]/g, '/').replace(/[−－]/g, '-').replace(/\s+/g, '').replace(/＋/g, '+');
  if (!/^[-+*/().\d]+$/.test(t)) return null; try { return Function('return (' + t + ')')(); } catch (e) { return null; }
};
// 文中の「A × B ＝ N」の形の計算（数と＋－×÷だけの鎖）を全部取り出して確かめる。確かめた数を返す
function verifyClaims(text, where) {
  let n = 0;
  const re = /((?:\(?-?\d+(?:\.\d+)?\)?\s*[＋－×÷+\-*/]\s*)+\(?-?\d+(?:\.\d+)?\)?)\s*[＝=]\s*(-?\d+(?:\.\d+)?)(?![\d.])/g; let m;
  const t = String(text).normalize('NFKC');
  while ((m = re.exec(t))) { const v = calc(m[1]); if (v == null) continue; n++; if (Math.abs(v - Number(m[2])) > 1e-9) throw new Error(where + ': "' + m[0] + '" is not true (' + v + ')'); }
  return n;
}
test('math lab: every hint (14 generators × 300 seeds) has 2-3 hints, is made from the parameters, shows no final answer, and its arithmetic is true', () => {
  const M = G.GEN2.M; let claims = 0, total = 0;
  for (const k of Object.keys(M)) for (let seed = 1; seed <= 300; seed++) {
    const q = M[k](E.rng(seed * 7919 + k.length)); q.gen = k; q.i = 'g:' + k + ':' + seed; total++;
    const r = H.hintsFor(q, {});
    eq(r.src, 'gen', k + ' src'); ok(r.list.length >= 2 && r.list.length <= 3, k + ' count ' + r.list.length);
    for (const t of r.list) claims += verifyClaims(t, k + ' ' + JSON.stringify(q.meta));
    const ans = strip(q.t === 'mc' ? (q.c.find(c => c[0] === q.a) || [])[1] : q.a);
    for (const line of r.list.join('\n').split('\n')) ok(!endsWithAnswer(line, ans) || /^[A-Za-z]$/.test(ans), k + ' says the answer: ' + line + ' / ' + q.a);
  }
  ok(total === 14 * 300 && claims > 600, 'verified arithmetic claims: ' + claims);
});
test('math lab: key intermediate values match an independent recomputation', () => {
  const M = G.GEN2.M, pr = (k, seed) => { const q = M[k](E.rng(seed)); q.gen = k; q.i = 'g:' + k; return { q, h: H.hintsFor(q, {}).list }; };
  for (let s = 1; s <= 200; s++) {
    let { q, h } = pr('M1', s); const m = q.meta;
    const expr = '(' + m.a + ')' + m.o1.replace('\\times', '*') + '(' + m.b + ')' + m.o2.replace('\\times', '*') + '(' + m.c + ')'; eq(Function('return ' + expr)() + 0, Number(q.a) + 0, 'M1 meta matches the answer');
    if (m.o2 === '\\times' && m.o1 !== '\\times') ok(h.join('').includes('＝ ' + m.b * m.c) || Number(q.a) === m.b * m.c, 'M1 b×c ' + JSON.stringify(m));
    ({ q, h } = pr('M3', s)); { const { a, b, c, x } = q.meta; eq(a * x * x + b * x + c, Number(q.a)); ok(h[2].includes('＝ ' + x * x) || Number(q.a) === x * x, 'M3 x² ' + h[2]); }
    ({ q, h } = pr('M4', s)); { const { a, b, c, d, x } = q.meta; eq((a - c) * x, d - b); if (q.a !== '0') ok(h[1].includes('＝ ' + (a - c) + 'x') && h[2].includes((a - c) + 'x ＝ ' + (d - b)), 'M4 ' + h.join('|')); }
    ({ q, h } = pr('M8', s)); { const { b, c } = q.meta; if (q.a !== '0') ok(h[1].includes('たして ' + b + '、かけて ' + c), 'M8 ' + h[1]); }
    ({ q, h } = pr('M9', s)); { const { n, a, b } = q.meta; eq(a * a * b, n); ok(h[1].includes(n + ' ＝ ' + a * a + ' × ' + b), 'M9 ' + h[1]); }
    ({ q, h } = pr('M12', s)); { const m = q.meta; if (m.k === 'ap') { eq(m.a + (m.n - 1) * m.d, Number(q.a)); ok(h[2].includes('＝ ' + (m.n - 1) * m.d) || Number(q.a) === (m.n - 1) * m.d, 'ap ' + h[2]); } }
  }
  // 場合の数：公式の途中の数
  const P = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
  for (let s = 1; s <= 200; s++) { const { q, h } = pr('M10', s), m = q.meta; if (m.k === 'P') { eq(P(m.n, m.r), Number(q.a)); ok(h[2].includes(Array.from({ length: m.r }, (_, i) => m.n - i).join('×')), 'P ' + h[2]); } if (m.k === 'circ') { let f = 1; for (let i = 2; i < m.n; i++) f *= i; eq(f, Number(q.a)); } }
});

test('science drills / unit conversions: the hint formula, substituted expression and answer agree', () => {
  let n = 0;
  for (let seed = 1; seed <= 300; seed++) for (const u of ['S1', 'S2', 'S3']) {
    const content = {}; const q = G.make(u, 'h' + seed, content, 4)[0]; if (!q || q.t !== 'nu') continue;
    const r = H.hintsFor(q, {}); eq(r.src, 'gen', u + ' ' + q.q); ok(r.list.length >= 2, u);
    const sub = r.list.map(t => (/(?:数をあてはめた式|式)：(.*?)。あとは/.exec(t) || [])[1]).find(Boolean);
    if (sub) { const v = calc(sub); if (v != null) { n++; ok(Math.abs(v - Number(q.a)) < 1e-6 * Math.max(1, Math.abs(Number(q.a))), u + ' ' + sub + ' vs ' + q.a); } }
    ok(!r.list.some(t => endsWithAnswer(t, strip(q.a))), u + ' states the answer: ' + r.list.join(' | '));
  }
  ok(n > 300, 'checked substituted expressions: ' + n);
});

test('English lab hints follow the actual answer (plural / comparative / be-verb rules are checked against the answer)', () => {
  const EN = G.GEN2.EN, C = JSON.parse(fs.readFileSync(path.join(MANABI, 'content/english.json'), 'utf8'));
  for (let s = 1; s <= 120; s++) for (const k of ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7']) {
    const q = EN[k](E.rng(s * 31), C); q.gen = k; q.i = 'g:' + k; const r = H.hintsFor(q, {});
    eq(r.src, 'gen', k); ok(r.list.length === 3, k + ' ' + r.list.length);
    if (k === 'L3') { const ans = q.c.find(c => c[0] === q.a)[1], w = q.meta.w, rule = r.list[2];
      if (/es をつける/.test(rule) && /語尾が s/.test(rule)) ok(ans === w + 'es', 'plural es ' + w + ' ' + ans);
      if (/ies/.test(rule)) ok(ans === w.slice(0, -1) + 'ies', 'plural ies ' + w + ' ' + ans);
      if (/ふつうは s をつけるだけ/.test(rule)) ok(ans === w + 's', 'plural s ' + w + ' ' + ans); }
    if (k === 'L5') { const ans = q.c.find(c => c[0] === q.a)[1]; if (ans === 'am') ok(/I のときだけ/.test(r.list[2])); if (ans === 'are') ok(/複数/.test(r.list[2])); if (ans === 'is') ok(/単数の3人称/.test(r.list[2])); }
    if (k === 'L6') { const words = q.meta.s.split(' '); ok(r.list[1].includes('「' + words[0] + '」'), 'first word'); ok(!r.list.join('').includes(words.join(' ')), 'whole sentence not given'); }
    if (k === 'L4') { const ans = q.c.find(c => c[0] === q.a)[1]; if (/^(more|most) /.test(ans)) ok(/more \/ most/.test(r.list[2])); }
  }
});

test('special courses (古文・理科ラボ・社会ラボ): every unit has 3 hints in ja and en', () => {
  for (const u of G.UNITS) {
    if (['S1', 'S2', 'S3'].includes(u.id)) continue; // 公式の式から作る
    const ja = H.UNIT_HINT[u.id], en = ja && ja.map(x => x[1]);
    if (['M', 'L'].includes(u.id[0])) continue;
    ok(ja && ja.length === 3 && ja.every(x => x[0] && x[1]), u.id + ' has 3 hints (ja+en)');
    const q = { i: 'g:' + u.id + ':x', gen: u.id, t: 'mc', q: '', c: [['ア', 'x']], a: 'ア', e: '' };
    deep(H.hintsFor(q, { lang: 'en' }).list, en); deep(H.hintsFor(q, { lang: 'ja' }).list, ja.map(x => x[0]));
  }
});

test('authored hints: the ids exist, 2-3 hints each, no answer given away, every hard (Lv3+) question that had no specific hint is now covered', () => {
  const ids = new Map(); for (const q of allQuestions()) ids.set(q.i, q);
  const ks = Object.keys(AUTH); ok(ks.length >= 60, 'authored ' + ks.length);
  for (const k of ks) {
    const q = ids.get(k); ok(q, 'unknown question id ' + k); const l = AUTH[k];
    ok(Array.isArray(l) && l.length >= 2 && l.length <= 3 && l.every(t => typeof t === 'string' && t.length > 8), k + ' shape');
    const text = l.join('\n');
    if (q.t === 'nu' || q.t === 'sa') { const a = strip(q.a); if (!/frac/.test(q.a)) for (const line of text.split('\n')) ok(!endsWithAnswer(line, a), k + ' gives the answer: ' + line); }
    ok(!E.isOrphan(q), k + ' is an orphan (it never shows)');
    eq(H.hintsFor(q, { authored: AUTH }).src, 'authored');
  }
  let weak = 0; for (const q of allQuestions()) { const r = H.hintsFor(q, { authored: AUTH }); if (q.df >= 3 && !E.isOrphan(q) && (r.src === 'generic' || r.src === 'idea')) weak++; }
  eq(weak, 0, 'Lv3+ questions without a specific hint');
});

test('app wiring: the question screen has a hint button, give-up button, XP rule and device-only storage key', () => {
  const app = readText('manabi/app.js'), html = readText('manabi/index.html'), sw = readText('sw.js'), games = readText('common/games.js');
  ok(/id: 'btnHint'/.test(app) && /id: 'btnGiveUp'/.test(app), 'buttons'); ok(html.includes('<script src="hints.js">'), 'page loads hints.js');
  ok(sw.includes("'./manabi/hints.js'") && sw.includes("'./manabi/content/hints.json'"), 'sw');
  ok(/kusoge\.manabi\.hints/.test(app) && /kusoge\.manabi\.hints/.test(games), 'the key is in the registry');
  ok(!/kusoge\.manabi\.hints/.test(games.slice(games.indexOf("'kusoge.manabi.save'"), games.indexOf("'kusoge.manabi.save'") + 100)), 'not part of the synced save');
});

run('manabi-hints');
