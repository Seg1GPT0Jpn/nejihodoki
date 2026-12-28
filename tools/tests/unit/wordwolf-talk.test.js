// ワードウルフの 話し合い（wordwolf/talk.js）と、ぎゃくあてっこ（akin/flip.js）、ブラウザの中のAIの 部品（common/localai.js）
'use strict';
const path = require('path'), fs = require('fs'), vm = require('vm');
const { ROOT, test, eq, ok, run } = require('./_kobo-env');
const E = require(path.join(ROOT, 'wordwolf/engine.js')), T = require(path.join(ROOT, 'wordwolf/talk.js'));
const A = require(path.join(ROOT, 'akin/engine.js')), F = require(path.join(ROOT, 'akin/flip.js'));
for (const f of ['animals', 'foods', 'sports', 'countries', 'jobs', 'things']) require(path.join(ROOT, 'akin/data', f + '.js'));
const JP = /[぀-ヿ一-龯]/;
const game = (i, o) => { const S = E.newGame(Object.assign({ seed: 't' + i, n: 5, humans: 1, rounds: 2, skill: 2, names: ['Me', 'Ann', 'Bob', 'Cat', 'Dan'] }, o)); for (let r = 0; r < 2; r++) S.order.forEach(p => S.hints.push({ p, tag: E.cpuHintTag(S, p, r), r })); return S; };

test('lines: 5 personalities x 9 scenes, both languages, no brand or bad words, all different', () => {
  const seen = new Set(); eq(Object.keys(T.LINES).length, E.PERSONAS.length);
  for (const P of E.PERSONAS) for (const sc of T.SCENES) { const a = T.LINES[P.id][sc]; ok(a && a.length >= 3, P.id + sc); for (const x of a) { const [ja, en, no] = x.split('|'); ok(ja && en && no === undefined, x); ok(JP.test(ja) && !JP.test(en), x); ok(!seen.has(ja), 'twice: ' + ja); seen.add(ja); ok(ja.length <= 45 && en.length <= 75, 'long: ' + x); eq(/\{h\}/.test(ja), /\{h\}/.test(en), x); eq(/\{n\}/.test(ja), /\{n\}/.test(en), x); } }
});
test('the opening: CPUs only, a named player really gave that hint, it really does not fit the speaker, same seed = same talk', () => {
  let acc = 0, hit = 0;
  for (let i = 0; i < 300; i++) {
    const S = game(i), a = T.opening(S); ok(a.length >= 4 && a.length <= 8); eq(JSON.stringify(a), JSON.stringify(T.opening(S)));
    for (const x of a) { ok(S.players[x.p].cpu); ok(!/[{}]/.test(x.text.ja + x.text.en), x.text.ja); if (x.kind === 'accuse') { acc++; if (S.players[x.q].wolf) hit++; ok(x.q !== x.p); ok(E.hintsBy(S, x.q).some(h => h.tag === x.tag)); ok(E.wordOf(S, x.p).all.indexOf(x.tag) < 0); } }
  }
  ok(acc > 60, acc); ok(hit / acc > 0.35, 'better than blind (1 of 4): ' + hit / acc);
});
test('answers never lie: yes only when it fits, no only when it does not; a CPU knows nothing about who the wolf is', () => {
  const c = { yes: 0, no: 0, hedge: 0 };
  for (let i = 0; i < 300; i++) { const S = game(i), tag = E.wordOf(S, 0).all[i % 15]; for (const p of [1, 2, 3, 4]) { const a = T.answer(S, p, tag, 0), own = E.wordOf(S, p).all.indexOf(tag) >= 0; c[a.kind]++; if (a.kind !== 'hedge') eq(a.kind === 'yes', own); } }
  ok(c.yes && c.no && c.hedge, JSON.stringify(c));
  const src = fs.readFileSync(path.join(ROOT, 'wordwolf/talk.js'), 'utf8'); ok(!/\.wolf\b|\.wolves|majorityWord|wolfWord/.test(src), 'talk.js never looks at the roles');
});
test('AI: the prompt has only this player\'s word; replies with a word, a link, bad words or too much text are dropped', () => {
  for (let i = 0; i < 200; i++) { const S = game(i), P = E.pairOf(S), p = 1 + i % 4, w = E.wordOf(S, p), o = w === P.a ? P.b : P.a; for (const lang of ['ja', 'en']) { const q = T.promptFor(S, p, 'x?', lang, []); ok(q.system.includes(w[lang])); ok(!q.system.includes('「' + o.ja + '」') && !q.system.includes('"' + o.en + '"')); } }
  const S = game(3), P = E.pairOf(S);
  for (const w of [P.a, P.b]) { eq(T.clean(S, 'それは' + w.ja + 'だよ', 'ja'), null); eq(T.clean(S, 'It is ' + w.en.toUpperCase() + ' for sure', 'en'), null); }
  eq(T.clean(S, 'ミケ：「まいにち 見かけるよ。」\nつぎの行', 'ja'), 'まいにち 見かけるよ。'); eq(T.clean(S, 'https://x.example を見てね', 'ja'), null); eq(T.clean(S, 'あ'.repeat(90), 'ja'), null); eq(T.clean(S, 'hello there', 'ja'), null); eq(T.clean(S, '', 'ja'), null); eq(T.clean(S, null, 'en'), null);
});
test('asked questions do not count as hint cards', () => { const S = game(5); S.hints.push({ p: 0, tag: 1, r: 2, ask: 1 }); const st = E.newStats(); S.votes = []; E.applyVotes(S, S.players.map((_, i) => [(i + 1) % 5])); E.finish(S, false); E.record(st, S, 0); eq(st.hints, 2); });

test('reverse mode: every theme can be won within 20, answers come from the data, wrong guesses cost one', () => {
  for (const d of A.THEMES) {
    const t = A.compileTheme(d), r = A.rng(11); let w = 0;
    for (let g = 0; g < 80; g++) { const R = F.newRound(t, r); while (!R.over) { const a = F.alive(t, R); ok(a.includes(t.items[R.ix])); if (a.length <= 2 || R.last) F.guess(R, t.items.indexOf(a[0])); else { const c = F.cards(t, R, r, 6); ok(c.length > 0 && new Set(c).size === c.length); eq(F.ask(t, R, c[0]), F.code(t.items[R.ix].v[c[0]])); } ok(R.count <= F.MAX_Q); } if (R.won) w++; }
    ok(w >= 68, d.id + ' ' + w + '/80');
  }
});
test('reverse mode: typing finds the matching card; the same card cannot be asked twice', () => {
  const t = A.compileTheme(A.THEMES.find(x => x.id === 'animals')), top = (q, l) => { const h = F.find(t, q, l); return h.length ? t.attrs[h[0].i].id : ''; };
  eq(top('空を飛ぶ？', 'ja'), 'fly'); eq(top('海に住んでる？', 'ja'), 'sea'); eq(top('毛がある？', 'ja'), 'fur'); eq(top('can it fly', 'en'), 'fly'); eq(F.find(t, '', 'ja').length, 0);
  t.attrs.forEach((a, i) => { for (const l of ['ja', 'en']) eq(F.find(t, a.q[l], l)[0].i, i, a.q[l]); });
  const R = F.newRound(t, A.rng(1)); ok(F.ask(t, R, 0)); eq(F.ask(t, R, 0), null); eq(R.count, 1);
  eq(F.parse('{"answer":"yes"}'), 'y'); eq(F.parse('{"answer":"maybe"}'), null); eq(F.parse('oops'), null); eq(F.parse(null), null);
});

function ai(LM, stage) { const ctx = { LanguageModel: LM, KoboPlatform: { age: { stage: () => stage } }, AbortController, setTimeout, clearTimeout, Promise, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } }; ctx.self = ctx; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'common/localai.js'), 'utf8'), ctx); return ctx.KoboAI; }
test('local AI: absent, too young or refused = null; slow = null; the session is always closed', async () => {
  let open = 0; const mk = (say, av) => ({ availability: async () => av || 'available', create: async o => { open++; if (o.monitor) o.monitor({ addEventListener: (n, f) => f({ loaded: 0.5 }) }); return { prompt: say, destroy() { open--; } }; } });
  eq(await ai(undefined, 'a').status('ja'), 'no'); eq(await ai(mk(async () => 'x'), 'e').status('ja'), 'no'); eq(await ai(mk(async () => 'x'), '').status('ja'), 'no'); eq(await ai(mk(0, 'unavailable'), 'a').status('ja'), 'no'); eq(await ai(mk(0, 'downloadable'), 'a').status('ja'), 'download');
  const a = ai(mk(async (u, o) => u + (o.responseConstraint ? '!' : '')), 'a'); eq(await a.ask({ lang: 'ja', user: 'q' }), null, 'not prepared yet'); let pr = 0; eq(await a.prepare('ja', f => { pr = f; }), true); eq(pr, 0.5); eq(await a.ask({ lang: 'ja', user: 'q' }), 'q'); eq(await a.ask({ lang: 'ja', user: 'q', schema: {} }), 'q!');
  const b = ai(mk(() => new Promise(() => {})), 'h'); await b.prepare('ja'); eq(await b.ask({ lang: 'ja', user: 'q', ms: 40 }), null);
  const c = ai(mk(async () => { throw new Error('x'); }), 'j'); await c.prepare('en'); eq(await c.ask({ lang: 'en', user: 'q' }), null); eq(open, 0);
  eq(await ai({ availability: async () => 'available', create: async () => { throw new Error('no'); } }, 'a').prepare('ja'), false);
});
run('wordwolf-talk');
