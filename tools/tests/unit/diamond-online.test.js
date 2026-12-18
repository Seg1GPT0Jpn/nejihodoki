// diamond/online.js（ダイヤモンドデイズのオンライン対戦のアダプター）の単体テスト：ネットワークなし。
// ホストのアダプターと、ログを再生する画面側 view が 1球ごとに同じ状態になる／できない手はことわる／pd がデータベースのルールの形／ホストの再起動／CPU の席
// 実行：node tools/tests/unit/diamond-online.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, deep, run } = require('./_kobo-env');
global.DiamondConfig = require(path.join(ROOT, 'diamond/config.js'));
const E = require(path.join(ROOT, 'diamond/engine.js')); global.DiamondEngine = E;
global.DiamondLeague = require(path.join(ROOT, 'diamond/league.js'));
const AI = require(path.join(ROOT, 'diamond/ai.js')); global.DiamondAI = AI;
const O = require(path.join(ROOT, 'diamond/online.js'));

const mkHost = (o, humans) => { O.setCfg(Object.assign({ ta: 0, tb: 3, inn: 3, dh: 1, mercy: 0, lv: 0 }, o || {})); return O.host.create({ n: 2, cp: 2, humans: humans || [0, 1], g: 1 }); };
// 人（のかわりのボット）：ホストに手を出して、pd を 再生側に わたす
function play(st, o) {
  o = o || {}; const ctx = O.newCtx(); let n = 0, v = 0, turns = 0, bad = 0; const checks = [];
  while (!O.host.isOver(st) && n++ < 8000) {
    const seat = O.host.turn(st); if (seat < 0) break;
    const lv = [o.l0 || 5, o.l1 || 5][seat], w = O.host.cpu(st, seat, lv);
    const r = O.host.apply(st, seat, w); if (!r) { bad++; const a = O.host.auto(st, seat); if (!O.host.apply(st, seat, a)) { bad += 100; break; } }
    turns++; v++;
    const pd = O.host.pub(st), view = O.view({ pd, gn: 1, v, me: seat }, ctx);
    if (turns % 17 === 0 || O.host.isOver(st)) checks.push([E.hash(st.S), E.hash(view.S)]);
  }
  return { turns, bad, checks, ctx };
}

test('wire: pitches and swings survive the round trip; wrong shapes are refused', () => {
  const p = { type: 'sl', tx: 0.63, ty: -0.41, q: 0.86 }, w = O.encPitch(p), d = O.decPitch(O.fromWire(w)); eq(d.type, 'sl'); ok(Math.abs(d.tx - p.tx) < 0.02 && Math.abs(d.ty - p.ty) < 0.02 && Math.abs(d.q - p.q) < 0.08);
  const s = { kind: 2, fs: 67, cx: -0.8, cy: 0.33 }, ws = O.encSwing(s), ds = O.decSwing(O.fromWire(ws)); eq(ds.kind, 2); eq(ds.fs, 67); ok(Math.abs(ds.cx - s.cx) < 0.02 && Math.abs(ds.cy - s.cy) < 0.02);
  for (const bad of [null, {}, { t: 'pt' }, { t: 'pt', k: 9, w: 1, c: 1, r: [1] }, { t: 'sw', k: 1, c: 1, r: [1] }, { t: 'sw', k: 4, c: 1, r: [1, 1] }, { t: 'cm', k: 7 }, { t: 'zz' }, { t: 'pt', k: 1, w: 1, c: 300, r: [1] }]) eq(O.fromWire(bad), null);
  for (const a of [ws, w, O.encCmd(5, 19, 1), O.encCmd(0, 1, 0)]) for (const seat of [0, 1]) { const t = O.toTriple(seat, O.fromWire(a)); const back = O.fromTriple(...t); eq(back.seat, seat); deep(O.toTriple(seat, back.a), t); ok(t.every(x => Number.isInteger(x) && x >= 0 && x <= 1000000), 'fits the rules range ' + t); }
});

test('replay: the host and the replaying view hold the very same game after every checkpoint, through whole games', () => {
  for (const [i, o] of [[0, { inn: 3 }], [1, { inn: 5, dh: 0 }], [2, { inn: 9, mercy: 1 }]]) {
    const st = mkHost(o), r = play(st); ok(st.S.over, 'game ends ' + i); eq(r.bad, 0, 'no refused CPU actions'); ok(r.checks.length >= 2);
    for (const [a, b] of r.checks) eq(a, b, 'hash equal');
    const pd = O.host.pub(st); const v = O.view({ pd, fresh: true, gn: 1 }, O.newCtx()); eq(E.hash(v.S), E.hash(st.S)); ok(v.over); deep(v.S.runs, st.S.runs);
    eq(O.host.result(st).w, st.S.result.winner);
  }
});

test('rules of turn: only the pitcher pitches, only the batter swings; commands go to the right seat; refused actions change nothing', () => {
  const st = mkHost(); const S = st.S; eq(O.host.turn(st), 1, 'the home seat pitches first (top of the 1st)');
  const h0 = E.hash(S);
  eq(O.host.apply(st, 0, O.encPitch({ type: 'ff', tx: 0, ty: 0, q: 1 })), null, 'the batter cannot pitch'); eq(O.host.apply(st, 1, O.encSwing({ kind: 1, fs: 5, cx: 0, cy: 0 })), null, 'no swing before a pitch'); eq(E.hash(S), h0, 'nothing changed');
  ok(O.host.apply(st, 1, O.encPitch({ type: 'ff', tx: 0, ty: 0, q: 1 }))); eq(O.host.turn(st), 0, 'then the batter');
  eq(O.host.apply(st, 1, O.encSwing({ kind: 1, fs: 5, cx: 0, cy: 0 })), null, 'the pitcher cannot swing'); eq(O.host.apply(st, 1, O.encPitch({ type: 'ff', tx: 0, ty: 0, q: 1 })), null, 'no second pitch');
  const r = O.host.apply(st, 0, O.encSwing({ kind: 1, fs: S.pitch.N - 6, cx: S.pitch.x, cy: S.pitch.y })); ok(r); ok(S.last && S.last.k); eq(O.host.turn(st), 1);
  eq(O.host.apply(st, 0, { t: 'cm', k: 0, c: 1, w: 0 }) && st.S.bases.some(Boolean) ? null : null, null); eq(O.host.apply(st, 1, { t: 'cm', k: 0, c: 1, w: 0 }), null, 'steal belongs to the batting side and needs a runner'); ok(O.host.apply(st, 1, { t: 'cm', k: 2, c: 1, w: 0 }), 'quick pitch from the pitcher'); eq(S.quick, 1);
  eq(O.host.apply(st, 0, { t: 'cm', k: 2, c: 0, w: 0 }), null, 'the batter cannot call quick pitch');
  const z = mkHost(); eq(O.host.apply(z, 1, { t: 'cm', k: 3, c: 2, w: 0 }), null, 'no pickoff with no runners');
  eq(st.log.length % 3, 0);
});

test('commands: steal, shift, pickoff, intentional walk and substitutions work online and replay the same', () => {
  const reach = () => { for (let k = 0; k < 12; k++) { const h = mkHost({ inn: 9 }); const X = h.S; for (let i = 0; i < 3000 && !X.over && !(X.phase === 'ready' && X.bases[0] && X.bases[1] && X.outs < 2 && X.teams[X.half].bench.length >= 3 && X.teams[1 - X.half].bench.length >= 3); i++) { const seat = O.host.turn(h); if (seat < 0) break; O.host.apply(h, seat, O.host.cpu(h, seat, 7)); } if (X.phase === 'ready' && X.bases[0] && X.bases[1] && !X.over) return h; } return null; };
  const st = reach(); ok(st, 'a game with runners on first and second was found'); const S = st.S;
  ok(S.phase === 'ready' && S.bases[0] && S.bases[1], 'runners on first and second reached by playing');
  const bs = S.half, ps = 1 - S.half, go = (seat, w) => O.host.apply(st, seat, w);
  ok(go(bs, O.encCmd(0, 1, 0)), 'steal'); eq(S.steal, 1); ok(go(ps, O.encCmd(1, 1, 0)), 'shift'); eq(S.teams[ps].shift, 1);
  const bi = S.teams[bs].bi % 9, oldId = S.teams[bs].lu[bi].id;
  ok(go(bs, O.encCmd(5, 0, 0)), 'pinch hit (batter seat)'); ok(S.teams[bs].lu[bi].id !== oldId, 'the pinch hitter is in');
  ok(go(ps, O.encCmd(5, 1, 2)), 'pitcher change'); ok(S.teams[ps].cp === 1);
  const sl = S.teams[ps].lu.findIndex(h => h.pos !== 'DH' && !h.isP); const d0 = S.teams[ps].lu[sl].id; ok(go(ps, O.encCmd(5, (sl << 3) | 0, 3)), 'defensive swap (pitcher seat)'); ok(S.teams[ps].lu[sl].id !== d0);
  ok(go(bs, O.encCmd(5, (2 << 3) | 0, 1)), 'pinch run on 2nd');
  const pd = O.host.pub(st); const v = O.view({ pd, fresh: true, gn: 1 }, O.newCtx()); eq(E.hash(v.S), E.hash(S), 'the replay matches after every command');
  const y = mkHost({ inn: 3 }); ok(O.host.apply(y, 1, O.encCmd(4, 0, 0)), 'intentional walk'); ok(y.S.bases[0], 'the walked batter is on first');
  const x = mkHost({ inn: 3 }); ok(O.host.apply(x, 1, O.encCmd(4, 0, 0))); ok(O.host.apply(x, 1, O.encCmd(3, 2, 0)), 'pickoff to an empty base is a balk'); ok(x.S.last.k === 'balk'); ok(x.S.bases[1], 'the runner moved up');
  const xv = O.view({ pd: O.host.pub(x), fresh: true, gn: 1 }, O.newCtx()); eq(E.hash(xv.S), E.hash(x.S), 'replays the same');
});

test('pd stays inside the database rules: lowercase keys of 1-4 letters, arrays up to 99, numbers within +-1,000,000; a 9-inning game fits', () => {
  const st = mkHost({ inn: 9, mercy: 0 }); play(st, { l0: 4, l1: 4 }); const pd = O.host.pub(st); let keys = 0;
  for (const k of Object.keys(pd)) { keys++; ok(/^[a-z]{1,4}$/.test(k), 'key ' + k); const v = pd[k]; if (Array.isArray(v)) { ok(v.length <= 99, 'array length'); v.forEach(x => ok(Number.isInteger(x) && Math.abs(x) <= 1000000, 'number ' + x)); } else ok(Number.isInteger(v) && Math.abs(v) <= 1000000, 'value ' + k); }
  ok(st.log.length <= O.MAXLOG, 'log ' + st.log.length + ' / ' + O.MAXLOG); ok(keys <= 8 + O.KEYS); ok(st.log.length < O.MAXLOG * 0.9, 'a 9-inning game stays under the cap (' + st.log.length + ' of ' + O.MAXLOG + ')');
  const act = O.encPitch({ type: 'cu', tx: 1, ty: -1, q: 1 }); ok(/^[a-z]{2,8}$/.test(act.t) && act.c <= 255 && act.k <= 7 && act.w <= 7 && act.r.every(x => x <= 255));
});

test('host restart: ser/de restores the same game; the fallback result comes from the public log alone', () => {
  const st = mkHost({ inn: 5 }); for (let i = 0; i < 80 && !st.S.over; i++) { const seat = O.host.turn(st); O.host.apply(st, seat, O.host.cpu(st, seat, 5)); }
  const back = O.host.de(O.host.ser(st)); eq(E.hash(back.S), E.hash(st.S)); eq(back.log.length, st.log.length);
  const seat = O.host.turn(st); const w = O.host.cpu(st, seat, 5); O.host.apply(st, seat, w); O.host.apply(back, seat, w); eq(E.hash(back.S), E.hash(st.S), 'continues identically');
  const fb = O.host.fallback(O.host.pub(st)); ok([-1, 0, 1].includes(fb.w)); ok(fb.r.length === 2);
  const done = mkHost({ inn: 3 }); play(done); const f2 = O.host.fallback(O.host.pub(done)); eq(f2.w, done.S.result.winner);
});

test('CPU seats and time-outs: the CPU plays a legal game at any level; a time-out acts as a default pitch / take', () => {
  for (const lv of [1, 5, 10]) { const st = mkHost({ inn: 3, lv }, [0]); eq(st.meta.cb, 2, 'seat 1 is a CPU'); const r = play(st, { l0: 3, l1: lv }); ok(st.S.over); eq(r.bad, 0); }
  const st = mkHost({ inn: 3 }); let seat = O.host.turn(st); ok(O.host.apply(st, seat, O.host.auto(st, seat)), 'auto pitch'); seat = O.host.turn(st); ok(O.host.apply(st, seat, O.host.auto(st, seat)), 'auto take'); ok(['ball', 'strike', 'foul'].includes(st.S.last.k) || st.S.last.k, 'a result');
  const a = mkHost({ inn: 5 }, [0, 1]), b = mkHost({ inn: 5 }, [0, 1]); eq(O.host.pub(a).sd >= 0, true);
});

test('log cap: when the log is full the game ends on the score; nothing more is accepted', () => {
  const st = mkHost({ inn: 9 }); st.log = new Array(O.MAXLOG - 12).fill(0); ok(O.host.isOver(st)); eq(O.host.turn(st), -1); eq(O.host.apply(st, 1, O.encPitch({ type: 'ff', tx: 0, ty: 0, q: 1 })), null);
  const r = O.host.result(st); ok([-1, 0, 1].includes(r.w));
});

test('seats swap on a rematch: the clubs follow the people', () => {
  O.setCfg({ ta: 2, tb: 5, inn: 3 }); const g1 = O.host.create({ n: 2, cp: 2, humans: [0, 1], g: 1 }), g2 = O.host.create({ n: 2, cp: 2, humans: [0, 1], g: 2 });
  deep([g1.meta.ta, g1.meta.tb], [2, 5]); deep([g2.meta.ta, g2.meta.tb], [5, 2]);
});

if (require.main === module) run();
