// さんすう教室・情報ラボ・ことばラボ、数学／英語ラボの続き（manabi/gen3.js）：答えを、つくった側とは別のやり方でもう一度確かめる。
// 実行：node tools/tests/unit/manabi-gen3.test.js
'use strict';
const path = require('path'), fs = require('fs');
const { ROOT, test, eq, ok, run } = require('./_kobo-env');
const E = require(path.join(ROOT, 'manabi/engine.js')); globalThis.ManabiEngine = E;
const G = require(path.join(ROOT, 'manabi/gen.js')); globalThis.ManabiGen = G; require(path.join(ROOT, 'manabi/gen2.js')); require(path.join(ROOT, 'manabi/gen3.js'));
const H = require(path.join(ROOT, 'manabi/hints.js')), D = G.GEN3;
const NEW = G.UNITS.filter(u => ['P', 'I', 'W', 'M', 'EN'].some(k => D[k][u.id]));
const many = (id, f, N = 150) => { for (let k = 0; k < N; k++) for (const q of G.make(id, 's' + k, {}, 8)) f(q, q.meta, q.t === 'mc' ? q.c.find(c => c[0] === q.a)[1] : q.a); };
const val = s => E.evalMath(String(s)), near = (a, b, m) => ok(Math.abs(a - b) < 1e-9, m + ' ' + a + ' vs ' + b);

test('53 new units; every question accepts its own answer, refuses a wrong one, has distinct choices and no broken text', () => {
  eq(NEW.length, 53); eq(new Set(G.UNITS.map(u => u.id)).size, G.UNITS.length);
  for (const u of NEW) many(u.id, q => {
    ok(E.check(q, q.a).ok, u.id + ' ' + q.q); ok(!/NaN|undefined|null/.test(JSON.stringify(q)), u.id + ' ' + JSON.stringify(q).slice(0, 200)); ok(q.e, 'explanation');
    if (q.t === 'mc') { eq(new Set(q.c.map(c => c[1])).size, q.c.length); ok(q.c.length >= 2); for (const c of q.c) if (c[0] !== q.a) ok(!E.check(q, c[0]).ok); }
    if (q.t === 'nu') ok(!E.check(q, '98765').ok, u.id + ' accepts nonsense');
  }, 60);
});
test('a lesson does not repeat a question, and the same seed gives the same lesson', () => { for (const u of NEW) for (let k = 0; k < 40; k++) { const a = G.make(u.id, 'z' + k, {}, 8); eq(new Set(a.map(q => q.q + (q.f ? q.f.s : ''))).size, 8, u.id); eq(JSON.stringify(a), JSON.stringify(G.make(u.id, 'z' + k, {}, 8))); } });
test('every hint is there and none gives the answer away', () => { for (const u of NEW) many(u.id, (q, m, a) => { const h = H.hintsFor(q, { lang: 'ja', authored: {} }), L = (h.hints || h.list || h).map(x => (typeof x === 'string' ? x : x.t || x.text)); ok(L.length >= 1 && L.every(Boolean), u.id); for (const l of L) if (q.t === 'nu') ok(!new RegExp('(＝|は |が |を )' + String(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\d.])[^\\d]{0,3}$').test(l), u.id + ' hint gives it away: ' + l + ' / ' + a); }, 25); });
test('arithmetic: re-evaluated from the numbers', () => {
  const op = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b };
  for (const id of ['P2', 'P3', 'P5', 'P6', 'P10']) many(id, (q, m) => near(op[m.k](m.a, m.b), Number(q.a), q.q));
  many('P9', (q, m) => { let left = m.a, n = 0; while (left >= m.b) { left -= m.b; n++; } eq(m.k === '/' || m.ask ? n : left, Number(q.a)); });
  many('P14', (q, m) => near(m.k === 'd*' ? m.a / 10 * m.b : op[m.k[1]](m.a / 10, m.b / 10), Number(q.a), q.q));
  for (const id of ['P11', 'P16']) many(id, (q, m) => { if (m.k === 'bar') { eq((q.f.s.match(/#5fb6ea/g) || []).length, m.n); eq((q.f.s.match(/<rect/g) || []).length, m.d); return; } const x = m.n1 / m.d1, y = m.n2 / m.d2; near({ '+': x + y, '-': x - y, '\\times': x * y, '\\div': x / y }[m.o], val(q.a), q.q); ok(val(q.a) > 0); });
  many('P15', (q, m) => { let best = 0; for (let x = 0; x <= m.n + m.u; x += m.u) if (Math.abs(x - m.n) < Math.abs(best - m.n) || (Math.abs(x - m.n) === Math.abs(best - m.n) && x > best)) best = x; eq(best, Number(q.a), q.q); });
});
test('pictures: the drawing itself shows the answer (fruit, clock hands, coins, chart)', () => {
  many('P1', (q, m, a) => { eq((q.f.s.match(/r="16"/g) || []).length, Number(a)); });
  many('P4', (q, m, a) => { const L = [...q.f.s.matchAll(/M70 70L([\d.]+),([\d.]+)/g)].map(x => (Math.atan2(x[1] - 70, 70 - x[2]) / (2 * Math.PI) + 1) % 1), min = Math.round(L[1] * 60) % 60, hr = Math.floor(L[0] * 12 + 0.02) % 12 || 12; eq(a, hr + '時' + (min ? min + '分' : '')); });
  many('P7', (q, m) => { let s = 0; for (const x of q.f.s.matchAll(/>(\d+)</g)) s += Number(x[1]); eq(s, Number(q.a)); });
  many('P12', (q, m) => { const hs = [...q.f.s.matchAll(/width="28" height="([\d.]+)"/g)].map(x => Number(x[1])), one = [...q.f.s.matchAll(/>(\d+)</g)].map(x => Number(x[1])), top = Math.max(...one), ls = [...q.f.s.matchAll(/>([^\d<>]+)</g)].map(x => x[1]), nm = [...q.q.matchAll(/「([^」]+)」/g)].map(x => Math.round(hs[ls.indexOf(x[1])] * top / 110)); eq(nm.length === 2 ? nm[0] - nm[1] : nm[0], Number(q.a), q.q); });
});
test('word problems: solved back from the answer', () => {
  many('P8', (q, m) => eq((Number(q.a) - m.b) / m.f, m.a)); many('P13', (q, m) => { let n = 0; if (m.per) n = m.w + m.h + m.w + m.h; else for (let i = 0; i < m.h; i++) n += m.w; eq(n, Number(q.a)); });
  many('P17', (q, m) => { const a = Number(q.a); if (m.m === 0) near(a / m.b * 100, m.p, q.q); if (m.m === 1) near((m.b - a) / m.b * 100, m.p, q.q); if (m.m === 2) eq(a, m.p); ok(Number.isInteger(a)); });
  many('P18', (q, m) => { const n = q.q.match(/\d+/g).map(Number), a = Number(q.a); if (m.m === 0) eq(a / n[1], n[0]); if (m.m === 1) eq(a * n[1], n[0]); if (m.m === 2) eq(a * n[1], n[0]); });
  many('P19', (q, m) => { const a = Number(q.a); if (m.k === 'tri') near(a * 2, m.b * m.h, q.q); if (m.k === 'trap') near(a, m.a * m.h + (m.b - m.a) * m.h / 2, q.q); if (m.k === 'box') near(a / m.a / m.c, m.h, q.q); if (m.k === 'circ') near(a / 3.14, m.a * m.a, q.q); });
  many('P20', (q, m) => { const x = Number(q.a); if (m.k === 'ratio') eq(m.a * x, m.b * m.c); if (m.k === 'lin') eq(m.a * x + m.b, m.c); if (m.k === 'avg') near(m.vs.reduce((p, v) => p + (v - x), 0), 0, q.q); });
});
test('computing lab: parsed, simulated and enumerated', () => {
  many('I1', (q, m) => eq(m.k === 'b2d' ? parseInt(m.s, 2) : m.n, m.k === 'b2d' ? Number(q.a) : parseInt(q.a, 2)));
  many('I2', (q, m, a) => (q.t === 'mc' ? eq(parseInt(a, 16), m.n) : eq(parseInt(m.h, 16), Number(a))));
  many('I3', (q, m, a) => { const T = { AND: '0001', OR: '0111', XOR: '0110', NAND: '1110', NOR: '1000' }, f = (g, x, y) => Number(T[g][x * 2 + y]); let v = f(m.g, m.a, m.b); if (m.h) v = f(m.h, v, m.c); eq(String(v), a, q.q); });
  many('I4', (q, m) => { const a = Number(q.a); if (m.k === 'bits') eq(Math.log2(a), m.n); if (m.k === 'need') ok(2 ** a >= m.n && 2 ** (a - 1) < m.n); if (m.k === 'byte') eq(a / 8, m.n); if (m.k === 'img') eq(a * 8, m.w * m.h * m.b); });
  const steps = (q) => q.q.split('\n').slice(1).map(l => l.replace(/^\d+：/, ''));
  const ev = (s, e) => Function(...Object.keys(e), 'return ' + s.replace(/＋/g, '+').replace(/−/g, '-').replace(/×/g, '*'))(...Object.values(e));
  for (const id of ['I5', 'I6']) many(id, q => { // 画面に出ている手順の文を、そのまま実行する
    const e = {}, S = steps(q), set = s => { const m = s.match(/(\w) に ([^ ]+) を入れる/); e[m[1]] = ev(m[2], e); };
    for (let i = 0; i < S.length; i++) { let s = S[i], m;
      if ((m = s.match(/^i を 1 から (\d+) まで/))) { const b = S[i + 1].trim(), c = b.match(/もし i が (\d+) で割り切れるなら (.+)/); for (e.i = 1; e.i <= Number(m[1]); e.i++) { if (!c) set(b); else if (e.i % Number(c[1]) === 0) set(c[2]); } i++; continue; }
      if (/より大きい間/.test(s)) { while (e.x > 1) { e.x = Math.floor(e.x / 2); set(S[i + 2]); } i += 2; continue; }
      if ((m = s.match(/^もし x が (\d+) 以上なら (.+)/))) { if (e.x >= Number(m[1])) set(m[2]); else set(S[i + 1]); i++; continue; }
      for (const x of s.matchAll(/(\w) に ([^ 、]+)(?=、| を)/g)) e[x[1]] = ev(x[2], e); }
    eq(e[q.q.match(/、(\w) の値/)[1]], Number(q.a), q.q); });
  many('I7', (q, m) => { if (m.k === 'lin') return eq(m.v.findIndex(x => x === m.x) + 1, Number(q.a)); const depth = (v, d) => { const c = (v.length - 1) >> 1; return v[c] === m.x ? d : depth(v[c] < m.x ? v.slice(c + 1) : v.slice(0, c), d + 1); }; eq(depth(m.v, 1), Number(q.a)); });
  many('I8', (q, m, a) => { if (m.k === 'inv') { const key = m.v.join(''), goal = m.v.slice().sort().join(''); let cur = [key], seen = new Set(cur), n = 0; while (!seen.has(goal)) { n++; cur = cur.flatMap(s => [0, 1, 2].map(i => s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2))).filter(s => !seen.has(s) && seen.add(s)); } return eq(n, Number(a)); } const out = []; let hold = m.v[0]; for (const x of m.v.slice(1)) { out.push(Math.min(hold, x)); hold = Math.max(hold, x); } eq(out.concat(hold).join('、'), a); });
  many('I9', (q, m, a) => { const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', enc = [...m.w].map(c => (AB + AB)[AB.indexOf(c) + m.s]).join(''); eq(a, m.back ? m.w : enc); if (m.back) ok(q.q.includes(enc)); });
  many('I10', (q, m, a) => { const n = s => s.split('1').length - 1; if (m.k === 'par') eq((n(m.b) + Number(a)) % 2, 0); else eq(a, n(m.got) % 2 ? '誤りがある' : '誤りは見つからない'); });
});
test('mathematics, second half: numeric checks', () => {
  many('M15', (q, m) => { const a = Number(q.a); if (m.k === 'lf') eq(m.a * m.x + m.b, a); if (m.k === 'slope') eq(m.y1 + a * (m.x2 - m.x1), m.y2); if (m.k === 'icpt') eq(m.a * m.x + a, m.y); });
  many('M16', (q, m) => near(m.k === 'prop' ? m.y / m.x : m.x * m.y, m.k === 'prop' ? q.a / m.X : q.a * m.X, q.q));
  many('M17', (q, m) => { const f = x => m.a * x * x + m.b * x + m.c, xs = []; for (let x = -10; x <= 10; x++) xs.push([x, f(x) * Math.sign(m.a)]); xs.sort((p, r) => p[1] - r[1]); eq(m.ask ? xs[0][0] : f(xs[0][0]), Number(q.a), q.q); });
  many('M18', (q, m) => { eq(m.a * m.a + m.b * m.b, m.c * m.c); near(Math[m.f](Math.atan2(m.a, m.b)), val(q.a), q.q); });
  many('M19', (q, m) => { if (m.k === 'log') near(Math.log(m.v) / Math.log(m.b), Number(q.a), q.q); if (m.k === 'neg') near(Math.pow(m.b, -m.n), val(q.a), q.q); if (m.k === 'expd') eq(m.p - m.q, Number(q.a)); });
  many('M20', (q, m) => { const t = [[m.a * m.c, 0], [m.a * m.d, 1], [m.b * m.c, 1], [m.b * m.d, 2]].reduce((s, [v, p]) => { if (p === 1) s[1] += v; else s[0] += p ? -v : v; return s; }, [0, 0]); eq(t[m.re ? 0 : 1], Number(q.a), q.q); });
  many('M21', (q, m) => { if (m.k === 'abs') return near(Math.hypot(...m.a), Number(q.a), q.q); const s = (x, y) => x * x + y * y; near((s(m.a[0] + m.b[0], m.a[1] + m.b[1]) - s(...m.a) - s(...m.b)) / 2, Number(q.a), q.q); });
  many('M22', (q, m) => { const a = Number(q.a), n = m.v.length; if (m.k === 'med') ok(m.v.filter(x => x < a).length <= n / 2 && m.v.filter(x => x > a).length <= n / 2 && m.v.includes(a)); if (m.k === 'rng') eq(Math.max(...m.v) - Math.min(...m.v), a); if (m.k === 'var') near(m.v.reduce((s, x) => s + x * x, 0) / n - (m.v.reduce((s, x) => s + x, 0) / n) ** 2, a, q.q); });
  many('M23', (q, m) => { const a = Number(q.a); if (m.k === 'gcd') { let g = 0; for (let i = 1; i <= m.a; i++) if (m.a % i === 0 && m.b % i === 0) g = i; eq(g, a); } if (m.k === 'lcm') { let l = m.a; while (l % m.b) l += m.a; eq(l, a); } if (m.k === 'div') { let c = 0; for (let i = 1; i * i <= m.n; i++) if (m.n % i === 0) c += i * i === m.n ? 1 : 2; eq(c, a); } });
  many('M24', (q, m) => { const a = Number(q.a); if (m.k === 'absq') { eq(Math.abs(a - m.a), m.b); ok(Math.abs(a + 1 - m.a) > m.b); } if (m.k === 'ineq') ok(m.a * a + m.b < m.c && m.a * (a + 1) + m.b >= m.c); if (m.k === 'binom') { let p = [1]; for (let i = 0; i < m.n; i++) { const r = Array(p.length + 1).fill(0); p.forEach((v, j) => { r[j] += v; r[j + 1] += v * m.a; }); p = r; } eq(p[m.j], a); } });
});
test('word lists: no duplicates, no choice that would also be right; English forms follow the spelling rules', () => {
  for (const k in D.WORDS) { const L = D.WORDS[k], col = i => L.map(x => x[i]); ok(L.every(x => x.length === 2 && x[0] && x[1]), k); eq(new Set(col(0)).size, L.length, k + ' left ' + col(0).filter((x, i, a) => a.indexOf(x) !== i)); eq(new Set(col(1)).size, L.length, k + ' right ' + col(1).filter((x, i, a) => a.indexOf(x) !== i)); }
  ok(D.WORDS.yom.every(x => /^[ぁ-ん]+$/.test(x[1]))); ok(D.WORDS.idi.every(x => x[0].length === 4)); eq(new Set(D.WD.map(x => x[1])).size, D.WD.length); eq(new Set(D.WD.map(x => x[0])).size, D.WD.length);
  for (const v of D.VB) { const s = /(ch|sh|s|x|o)$/.test(v[0]) ? v[0] + 'es' : /[^aeiou]y$/.test(v[0]) ? v[0].slice(0, -1) + 'ies' : v[0] + 's'; eq(v[1], s); const g = ['run', 'swim', 'cut'].includes(v[0]) ? v[0] + v[0].slice(-1) + 'ing' : /e$/.test(v[0]) ? v[0].slice(0, -1) + 'ing' : v[0] + 'ing'; eq(v[2], g); }
});
test('every new course, section, title and goal has an English name', () => { const src = fs.readFileSync(path.join(ROOT, 'manabi/en.js'), 'utf8'); for (const u of NEW) for (const s of [u.ti, u.goal, u.sec]) ok(src.includes("'" + s + "':"), s); });
run('manabi-gen3');
