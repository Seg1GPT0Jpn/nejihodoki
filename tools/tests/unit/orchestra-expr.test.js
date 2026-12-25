// 指揮者ゲーム：表現（左手・間・けいこ）の 計算。node tools/tests/unit/orchestra-expr.test.js
const { test, ok, eq, ROOT, run } = require('./_kobo-env.js'), fs = require('fs'), path = require('path');
const E = require('../../../orchestra/engine.js'), X = require('../../../orchestra/expr.js');
const load = id => new E.Score(JSON.parse(fs.readFileSync(path.join(ROOT, 'orchestra/scores', id + '.json'), 'utf8')));
const ids = JSON.parse(fs.readFileSync(path.join(ROOT, 'orchestra/scores/index.json'), 'utf8')).pieces.map(p => p.id);
// plan(k) = どれだけ 待ってから 拍 k を 振るか（楽譜の 1拍の 何倍か）。left(session, k, t) = 左手
function play(id, o) {
  o = o || {}; const score = o.score || load(id), ph = X.phrases(score), mk = o.marks || X.marks(score), bal = new X.Balance(score.sections.map(s => s.id)), take = new X.Take(score, { phrases: ph, marks: mk, memory: o.mem });
  const notes = [], sink = { noteOn: (t, si, p, sh, g, nid) => notes.push([t, nid]), setBalance: (sid, g) => { (sink.g = sink.g || {})[sid] = g; } };
  const s = new E.Session({ score, diff: 'normal', sink, expr: o.plain ? null : { X, bal, take, mem: o.mem || null, mk } }); let t = 0, next = 0.5, k = -1, last = null;
  const per = b => 60 / score.bpmAt(Math.max(0, Math.min(score.nBeats - 1, b)));
  while (s.state !== 'ended' && t < 1500) { if (t >= next) { const r = s.ictus(t, { level: o.level ? o.level(s.kAcc + 1) : 0.5 }); k = s.kAcc; if (r.kind === 'cutoff') { next = Infinity; } else { if (o.left) o.left(s, k, t, bal); const f = s.hold; next = t + per(Math.max(0, k)) * (o.plan ? o.plan(k, f) : 1); if (k >= score.nBeats - 1 && !(o.plan && f)) next = Infinity; } } s.tick(t); if (o.each) o.each(s, t); t += 0.02; }
  return { s, take, notes, t, res: s.result(), ex: take.result(), score, mk, ph, bal, sink };
}
test('every piece has phrases that cover it, a last chord to hold, and marks inside the piece', () => {
  ids.forEach(id => { const sc = load(id), ph = X.phrases(sc), mk = X.marks(sc); eq(ph[0].from, 0, id); eq(ph[ph.length - 1].to, sc.nBeats, id); for (let i = 1; i < ph.length; i++) eq(ph[i].from, ph[i - 1].to, id);
    ok(mk.fermata.length && mk.fermata[mk.fermata.length - 1].final, id + ' last chord'); mk.fermata.forEach(f => ok(f.k >= 0 && f.end <= sc.nBeats && f.end > f.k, id + ' fermata ' + JSON.stringify(f))); mk.rit.forEach(r => ok(r.from >= 0 && r.to > r.from && r.to < sc.nBeats, id + ' rit')); eq(X.leads(sc, ph).length, ph.length); });
  ok(X.marks(load('beethoven5')).fermata.some(f => f.k === 3), 'the famous first hold of the Fifth');
});
test('a steady conductor finishes every piece, all notes sound, and the ordinary score is as good as without expression', () => {
  ids.forEach(id => { if (load(id).nBeats > 420) return; const a = play(id), b = play(id, { plain: true }); eq(a.s.state, 'ended', id); eq(a.notes.length, a.score.noteCount, id + ' notes'); ok(a.res.total >= b.res.total - 3, id + ' ' + a.res.total + ' vs ' + b.res.total); ok(a.ex.bonus <= 10, id); });
});
test('holding a chord makes the orchestra wait on it, scores better than playing on, and costs nothing in tempo', () => {
  const id = 'beethoven5', long = (k, f) => (f && k === f.f.k ? (f.f.end - f.f.k) * 2 : 1), a = play(id, { plan: long }), b = play(id);
  eq(a.s.state, 'ended'); eq(a.notes.length, a.score.noteCount); ok(a.ex.hold >= 90, 'held ' + a.ex.hold); ok(b.ex.hold <= 50, 'played on ' + b.ex.hold); ok(a.res.tempo >= b.res.tempo - 4, a.res.tempo + ' vs ' + b.res.tempo);
  const f = a.mk.fermata[0]; ok(a.take.ferm[0] > 1.6 && a.take.ferm[0] < 2.6, 'about twice as long: ' + a.take.ferm[0]); ok(f.k === 3);
});
test('the last chord: a stroke ends it, without one it ends by itself', () => {
  const cut = play('kobo-ice', { plan: (k, f) => (f && f.f.final ? (f.f.end - f.f.k) * 1.8 : 1) }), self = play('kobo-ice'); eq(cut.s.state, 'ended'); eq(self.s.state, 'ended'); ok(cut.ex.hold > 90, 'cut ' + cut.ex.hold); eq(self.ex.hold, 35);
});
test('slowing down into the end is followed at once and rewarded, and the tempo comes back after it', () => {
  const slow = (k, f) => { const r = X.inRit(X.marks(load('kobo-walz3')), k + 1); return r ? 1 + 0.12 * (k + 1 - r.from) : 1; }, a = play('kobo-walz3', { plan: slow }), b = play('kobo-walz3'); ok(a.ex.rit >= 90, 'rit ' + a.ex.rit); eq(b.ex.rit, 0); ok(a.res.tempo >= b.res.tempo - 4, a.res.tempo + ' ' + b.res.tempo);
  const mk = X.marks(load('dvorak9-2')), r0 = mk.rit[1], c = play('dvorak9-2', { plan: k => { const r = X.inRit(mk, k + 1); return r ? 1.2 : 1; } }); ok(Math.abs(c.take.r[r0.to + 6] - 1) < 0.08, 'a tempo ' + c.take.r[r0.to + 6]); eq(c.notes.length, c.score.noteCount);
});
test('the left hand: louder and softer within reason, it rests after a while, and drawing out the melody is seen', () => {
  ok(X.gainOf(1) > 2 && X.gainOf(1) < 2.5 && X.gainOf(-1) > 0.3 && X.gainOf(-1) < 0.4 && X.gainOf(0) === 1);
  const b = new X.Balance(['a', 'b']); b.set('a', 5, 0); eq(b.v.a, 1); b.tick(1, 3); eq(b.v.a, 1, 'stays for 5 seconds'); for (let t = 5; t < 20; t += 0.1) b.tick(0.1, t); eq(b.v.a, 0); eq(b.set('zz', 1, 0), 0);
  const L = X.leads(load('kobo-sea'), X.phrases(load('kobo-sea'))), a = play('kobo-sea', { left: (s, k, t, bal) => { const i = X.phraseAt(X.phrases(s.score), k); if (L[i]) bal.set(L[i], 0.7, t); } }), n = play('kobo-sea'); ok(a.ex.song >= 95, 'song ' + a.ex.song); eq(n.ex.song, 0); ok(a.sink.g && Object.values(a.sink.g).some(g => g > 1.2), 'reaches the sound');
});
test('rehearsal: repeating the same idea makes the memory stronger, a different idea replaces it, and it survives saving', () => {
  const sc = load('kobo-ice'), ph = X.phrases(sc), m = new X.Memory(ph), len = ph[1].to - ph[1].from, tk = (r, l) => ({ r: new Array(len).fill(r), l: new Array(len).fill(l), b: { gl: 0.6 } });
  eq(m.strength(1), 0); m.learn(1, tk(0.9, 0.7)); const s1 = m.strength(1); const q = m.learn(1, tk(0.91, 0.68)); ok(q.same > 0.8 && m.strength(1) > s1); m.learn(1, tk(0.9, 0.7)); m.learn(1, tk(0.9, 0.7)); m.learn(1, tk(0.9, 0.7)); eq(m.times(1), X.MAXN);
  const d = m.learn(1, tk(1.35, 0.15)); ok(d.same < 0.5); eq(m.times(1), X.MAXN); ok(m.at(ph[1].from).r > 1.1, 'moved to the new idea'); eq(m.at(0), null); eq(m.learn(1, { r: new Array(len).fill(null), l: [], b: {} }), null, 'an unfinished take teaches nothing');
  const again = new X.Memory(ph, JSON.parse(JSON.stringify(m))); eq(JSON.stringify(again), JSON.stringify(m)); eq(Object.keys(new X.Memory(ph, { 1: { n: 9, r: [1], l: [1] }, x: null }).d).length, 0, 'broken data is dropped'); ok(JSON.stringify(m).length < 900);
});
test('a rehearsed orchestra plays it that way: tempo, loudness and balance lean to the memory', () => {
  const sc = load('kobo-ice'), ph = X.phrases(sc), m = new X.Memory(ph); ph.forEach(p => { const n = p.to - p.from; for (let i = 0; i < 4; i++) m.learn(p.i, { r: new Array(n).fill(0.85), l: new Array(n).fill(0.9), b: { gl: 0.8 } }); }); ok(m.total() > 0.99);
  let lv = 0, a = play('kobo-ice', { mem: m, each: s => { if (s.state === 'playing') lv = Math.max(lv, s.soundLevel()); } }), n = play('kobo-ice'); eq(a.notes.length, n.notes.length); ok(lv > 0.6, 'louder ' + lv); ok(a.sink.g.gl > 1.5, 'balance ' + a.sink.g.gl);
  const same = play('kobo-ice', { mem: m, plan: () => 1 / 0.85, level: () => 0.9, left: (s, k, t, b) => b.set('gl', 0.8, t) }); ok(same.ex.unity > a.ex.unity && same.ex.unity >= 80, 'unity ' + same.ex.unity + ' vs ' + a.ex.unity);
});

run('orchestra-expr');
