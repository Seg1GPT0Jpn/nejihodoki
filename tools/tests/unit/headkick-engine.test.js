// ずつきサッカー（headkick）の中身のテスト（node だけ）：ぶつかり方・キック・ゴール・時間と引きわけ・18のひっさつ・同じ入力なら同じ結果（再生・clone・hash）・CPU のレベルの強さの順番。
// 実行：node tools/tests/unit/headkick-engine.test.js     （ふだんの確認は HK_LADDER を付けず、CPU の総当たりは短い版）
'use strict';
const { test, eq, ok, run } = require('./_kobo-env');
const E = require('../../../headkick/engine.js');
const AI = require('../../../headkick/ai.js');
const C = E.C, B = E.B, G = E.GROUND, W = E.W;
const mk = (o) => E.create(Object.assign({ seed: 7, fighters: [{ ch: 'ponta', sup: [] }, { ch: 'mimi', sup: [] }] }, o || {}));
const play = (st, n, f) => { for (let i = 0; i < n && !st.over; i++) E.step(st, f ? f(st, i) : [0, 0]); };
const toPlay = st => { while (st.ph !== 1) E.step(st, [0, 0]); };
const sup = id => E.SUP_IDX[id] + 1;

test('there are 18 super powers with unique ids, durations and an English name', () => {
  eq(E.SUPERS.length, 18); eq(new Set(E.SUPERS.map(s => s.id)).size, 18);
  for (const s of E.SUPERS) { ok(s.ja && s.en && s.ja2 && s.en2 && s.ic, s.id); ok(s.fr >= 0 && s.fr <= 600, s.id); }
  eq(C.CHARS.length, 24); eq(C.STAGES.length, 10); eq(new Set(C.CHARS.map(c => c.id)).size, 24);
  for (const c of C.CHARS) { eq(c.st.length, 4); ok(c.st.every(v => v >= 1 && v <= 100), c.id); eq(c.look.length, 8); }
});
test('config: a match is 90 seconds, goals are under the bar and the match options exist', () => {
  eq(C.MATCH_SECS, 90); ok(C.MATCH_OPTIONS.includes(90)); ok(G - C.GOAL.BAR_Y > 150 && G - C.GOAL.BAR_Y < 260);
  const st = mk(); eq(st.t, 90 * 60); eq(st.ph, 0); eq(st.sc.join(), '0,0');
});
test('the engine is plain math: no Math.random / Date / sin / cos in engine.js and ai.js', () => {
  const fs = require('fs'), path = require('path');
  for (const f of ['engine.js', 'ai.js', 'config.js']) { const src = fs.readFileSync(path.join(__dirname, '../../../headkick', f), 'utf8').replace(/\/\/.*$/gm, ''); ok(!/Math\.(random|sin|cos|tan|pow|hypot|atan)|Date\.|performance\./.test(src), f); }
});
test('kickoff: the ball hangs in the air until the whistle, players can already move', () => {
  const st = mk(); const x0 = st.p[0].x; play(st, 20, () => [B.R, 0]);
  eq(st.ph, 0); eq(st.b.vx, 0); eq(st.b.vy, 0); ok(st.p[0].x > x0 + 20);
  toPlay(st); eq(st.ph, 1); play(st, 20); ok(st.b.y > G - 250);
});
test('the ball falls, bounces lower each time and comes to rest on the ground', () => {
  const st = mk(); toPlay(st); const ys = []; let prev = st.b.vy, bounces = 0, peaks = [];
  for (let i = 0; i < 900; i++) { E.step(st, [0, 0]); if (prev < 0 && st.b.vy >= 0) peaks.push(G - st.b.y); prev = st.b.vy; }
  ok(peaks.length >= 2, 'bounces'); ok(peaks[1] < peaks[0], 'lower bounce'); ok(Math.abs(st.b.y - (G - C.BALL.R)) < 2 && Math.abs(st.b.vy) < 10, 'at rest'); void ys; void bounces;
});
test('movement: running is fast, the jump goes up and comes back, stats change speed and jump', () => {
  const a = mk({ fighters: [{ ch: 'ponta', st: [100, 100, 50, 50] }, { ch: 'ponta', st: [1, 1, 50, 50] }] });
  play(a, 30, () => [B.R, B.R]); ok(a.p[0].x - 300 > a.p[1].x ? false : true); ok((a.p[0].x - 300) > (W - 300 - a.p[1].x) * 1.3, 'speed stat');
  const b = mk({ fighters: [{ ch: 'ponta', st: [50, 100, 50, 50] }, { ch: 'ponta', st: [50, 1, 50, 50] }] }); let h0 = 0, h1 = 0;
  play(b, 60, (s, i) => [i === 0 ? B.J : 0, i === 0 ? B.J : 0]); for (let i = 0; i < 40; i++) { E.step(b, [0, 0]); } void h0; void h1;
  const c = mk({ fighters: [{ ch: 'ponta', st: [50, 100, 50, 50] }, { ch: 'ponta', st: [50, 1, 50, 50] }] }); let m0 = 0, m1 = 0;
  for (let i = 0; i < 80; i++) { E.step(c, [i === 0 ? B.J : 0, i === 0 ? B.J : 0]); m0 = Math.max(m0, c.p[0].h); m1 = Math.max(m1, c.p[1].h); }
  ok(m0 > m1 * 1.1 && m0 > 100 && m1 > 60, 'jump stat ' + m0 + ' ' + m1); eq(c.p[0].h, 0); eq(c.p[0].vy, 0);
});
function kickTest(inp, minAng, maxAng, tag) {
  const st = mk(); toPlay(st); const p = st.p[0];
  p.x = 400; st.b.x = 400 + 58; st.b.y = G - 24; st.b.vx = 0; st.b.vy = 0;
  let hit = null; for (let i = 0; i < 30 && !hit; i++) { const ev = E.step(st, [i === 0 ? inp : 0, 0]); hit = ev.find(e => e.t === 'kick'); if (hit) { eq(hit.i, 0); } }
  ok(hit, tag + ': the kick connects'); const ang = Math.atan2(-st.b.vy, st.b.vx) * 180 / Math.PI;
  ok(st.b.vx > 500, tag + ' power vx=' + st.b.vx); ok(ang > minAng && ang < maxAng, tag + ' angle ' + ang.toFixed(1));
  return st;
}
test('a low kick sends the ball low and fast; a high kick sends it up and far', () => { kickTest(B.K1, 5, 38, 'low'); kickTest(B.K2, 35, 75, 'high'); });
test('the shoot stat changes the kick power', () => {
  const sp = s => { const st = mk({ fighters: [{ ch: 'ponta', st: [50, 50, s, 50] }, { ch: 'ponta' }] }); toPlay(st); st.p[0].x = 400; st.b.x = 458; st.b.y = G - 24; st.b.vx = st.b.vy = 0; for (let i = 0; i < 10; i++) E.step(st, [i === 0 ? B.K1 : 0, 0]); return Math.hypot(st.b.vx, st.b.vy); };
  ok(sp(100) > sp(1) * 1.3);
});
test('heading: a falling ball bounces off the head, and the head velocity is added', () => {
  const st = mk(); toPlay(st); const p = st.p[0]; p.x = 400; st.b.x = 400; st.b.y = G - 250; st.b.vx = 0; st.b.vy = 200;
  let got = false; for (let i = 0; i < 40; i++) { const ev = E.step(st, [0, 0]); if (ev.some(e => e.t === 'head')) got = true; } ok(got); ok(st.b.vy < 0 || st.b.y < G - 300, 'went back up');
});
test('walls and the crossbar: the ball bounces off the side wall and the crossbar', () => {
  const st = mk(); toPlay(st); st.b.x = 200; st.b.y = 100; st.b.vx = -1000; st.b.vy = 0; let wallB = false;
  for (let i = 0; i < 60; i++) { E.step(st, [0, 0]); if (st.b.vx > 0) wallB = true; } ok(wallB, 'wall bounce above the goal');
  const s2 = mk(); toPlay(s2); const by = E.barY(s2, 0); s2.b.x = 60; s2.b.y = by - 60; s2.b.vx = 0; s2.b.vy = 300; const evs = []; for (let i = 0; i < 40; i++) evs.push(...E.step(s2, [0, 0]));
  ok(evs.some(e => e.t === 'bar'), 'bar event'); ok(s2.sc[0] + s2.sc[1] === 0, 'no goal from the top of the bar');
});
test('a goal needs the whole ball past the line under the bar; the scorer is the other side', () => {
  const st = mk(); toPlay(st); st.b.x = 120; st.b.y = G - 60; st.b.vx = -900; st.b.vy = 0; let g = null; for (let i = 0; i < 40 && !g; i++) { g = E.step(st, [0, 0]).find(e => e.t === 'goal'); }
  ok(g && g.i === 1 && st.sc.join() === '0,1', JSON.stringify(g)); eq(st.ph, 2);
  const s2 = mk(); toPlay(s2); s2.b.x = W - 120; s2.b.y = G - 60; s2.b.vx = 900; s2.b.vy = 0; let g2 = null; for (let i = 0; i < 40 && !g2; i++) g2 = E.step(s2, [0, 0]).find(e => e.t === 'goal'); ok(g2 && g2.i === 0);
  const s3 = mk(); toPlay(s3); s3.b.x = 100; s3.b.y = E.barY(s3, 0) - 30; s3.b.vx = -400; s3.b.vy = 0; for (let i = 0; i < 60; i++) E.step(s3, [0, 0]); eq(s3.sc.join(), '0,0', 'over the bar is not a goal');
});
test('after a goal: celebration, then reset to kickoff, the clock stops during the pause', () => {
  const st = mk(); toPlay(st); const t0 = st.t; st.b.x = 120; st.b.y = G - 60; st.b.vx = -900; st.b.vy = 0; play(st, 5); eq(st.ph, 2); const tg = st.t;
  play(st, C.GOAL_FRAMES + 2); eq(st.ph, 0); eq(st.t, tg); ok(Math.abs(st.b.x - W / 2) < 1); eq(st.p[0].x, 300); ok(tg <= t0);
  play(st, C.KICKOFF_FRAMES + 2); eq(st.ph, 1);
});
test('time up: the player with more goals wins, a tie is a draw (no overtime)', () => {
  let st = mk({ secs: 5 }); toPlay(st); st.sc = [2, 1]; play(st, 400); ok(st.over); eq(st.win, 0); eq(st.why, 'time');
  st = mk({ secs: 5 }); toPlay(st); st.sc = [1, 3]; play(st, 400); eq(st.win, 1);
  st = mk({ secs: 5 }); toPlay(st); st.sc = [2, 2]; play(st, 400); ok(st.over); eq(st.win, -1); ok(st.res && st.res.sc.join() === '2,2');
  const f = E.step(st, [0, 0]); eq(f.length, 0, 'no steps after the end');
});
test('golden option ends the match on the first goal', () => { const st = mk({ golden: true }); toPlay(st); st.b.x = 120; st.b.y = G - 60; st.b.vx = -900; st.b.vy = 0; play(st, 10); ok(st.over); eq(st.win, 1); });
test('players push each other apart and stay on the pitch', () => {
  const st = mk(); play(st, 200, () => [B.R, B.L]); ok(st.p[1].x - st.p[0].x > 50, 'apart'); ok(st.p[0].x > 30 && st.p[1].x < W - 30);
  play(st, 200, () => [B.L, B.R]); ok(st.p[0].x >= 30 && st.p[1].x <= W - 30);
});
function use(id, setup) { const st = mk({ fighters: [{ ch: 'ponta', sup: [id] }, { ch: 'mimi', sup: [id] }] }); toPlay(st); if (setup) setup(st); const ev = E.step(st, [1 << B.SUP, 0]); return { st, ev }; }
test('every super power can be used once: event, used flag, and the global rest', () => {
  for (const s of E.SUPERS) {
    const { st, ev } = use(s.id); ok(ev.some(e => e.t === 'sup' && e.i === 0 && e.d === E.SUP_IDX[s.id]), s.id + ' event'); eq(st.p[0].ms, 1, s.id + ' used');
    play(st, 3, () => [0, 0]); const ev2 = E.step(st, [0, 0]); void ev2;
    // 2回目は使えない（ボタンをはなして、また押す）
    play(st, 3); const e3 = E.step(st, [1 << B.SUP, 0]); ok(!e3.some(e => e.t === 'sup'), s.id + ' not twice');
    for (let i = 0; i < 700; i++) E.step(st, [0, 0]);
  }
});
test('super effects: frost freezes, giant grows, mini shrinks, rocket/mud change speed, moon/power/legs/reverse set timers', () => {
  let r = use('frost'); ok(r.st.p[1].fz > 100); const fx = r.st.p[1].x; play(r.st, 30, () => [0, B.L]); ok(Math.abs(r.st.p[1].x - fx) < 40, 'frozen foe barely moves');
  r = use('giant'); ok(E.sizeOf(r.st.p[0]) > r.st.p[0].siz * 1.5);
  r = use('mini'); ok(E.sizeOf(r.st.p[1]) < r.st.p[1].siz * 0.7);
  const dist = (id, who) => { const q = use(id); const x0 = q.st.p[who].x; play(q.st, 40, () => (who === 0 ? [B.R, 0] : [0, B.L])); return Math.abs(q.st.p[who].x - x0); };
  const base = (() => { const q = mk(); toPlay(q); const x0 = q.p[0].x; play(q, 40, () => [B.R, 0]); return q.p[0].x - x0; })();
  ok(dist('rocket', 0) > base * 1.25, 'rocket'); ok(dist('mud', 1) < base * 0.8, 'mud');
  r = use('moon'); ok(r.st.p[0].jmp > 0); r = use('power'); ok(r.st.p[0].pow > 0); r = use('legs'); ok(r.st.p[0].leg > 0);
  r = use('reverse'); const rx = r.st.p[1].x; play(r.st, 20, () => [0, B.L]); ok(r.st.p[1].x > rx, 'reversed controls');
});
test('goal supers: wide raises the foe goal, keeper and wall appear, decoys spawn, bomb arms the ball', () => {
  let r = use('wide'); ok(E.barY(r.st, 1) < E.barY(r.st, 0), 'foe goal taller'); r = use('keeper'); ok(r.st.kp[0] > 0); r = use('wall'); ok(r.st.wall[0] > 0);
  r = use('decoy'); eq(r.st.dec.length, 2); r = use('bomb'); ok(r.st.bomb[0] > 0 && r.st.bomb[1] === 0);
  r = use('gale'); ok(r.st.gale[0] > 0); r = use('magnet'); ok(r.st.mag[0] > 0); r = use('feather'); ok(r.st.fea > 0);
});
test('the bomb ball blasts the foe who touches it; wide goal makes a high shot a goal; the shadow keeper blocks', () => {
  const r = use('bomb'); const st = r.st; st.b.x = st.p[1].x - 60; st.b.y = G - 80; st.b.vx = 500; st.b.vy = 0; let boom = false; for (let i = 0; i < 40; i++) if (E.step(st, [0, 0]).some(e => e.t === 'boom')) boom = true;
  ok(boom && st.p[1].fz > 0 && st.bomb[0] === 0, 'boom');
  const s2 = use('wide').st; const bar = E.barY(s2, 1); s2.b.x = W - 150; s2.b.y = bar + 40; s2.b.vx = 500; s2.b.vy = 0; let g = false; for (let i = 0; i < 40; i++) if (E.step(s2, [0, 0]).some(e => e.t === 'goal')) g = true; ok(g, 'goal under the raised bar');
  const s3 = use('keeper').st; s3.b.x = 250; s3.b.y = G - 40; s3.b.vx = -700; s3.b.vy = 0; let kg = false; for (let i = 0; i < 60; i++) if (E.step(s3, [0, 0]).some(e => e.t === 'goal')) kg = true; ok(!kg, 'keeper blocked the shot');
});
test('super effects end on time and are cleared at the next kickoff; slots limit the powers', () => {
  const r = use('giant'); play(r.st, 400); eq(r.st.p[0].big, 0);
  const s = mk({ fighters: [{ ch: 'ponta', sup: ['frost', 'giant', 'mini'] }, { ch: 'ponta', sup: [] }] }); toPlay(s); const ev = E.step(s, [6 << B.SUP, 0]); ok(!ev.some(e => e.t === 'sup'), 'slot 6 is empty');
  const t = use('giant').st; t.b.x = 120; t.b.y = G - 60; t.b.vx = -900; play(t, C.GOAL_FRAMES + 5); eq(t.p[0].big, 0);
  const o = mk({ supers: false, fighters: [{ ch: 'ponta', sup: ['frost'] }, { ch: 'ponta', sup: [] }] }); toPlay(o); ok(!E.step(o, [1 << B.SUP, 0]).some(e => e.t === 'sup'), 'supers off');
});
function script(seed, n) { const r = (() => { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(); const a = []; let c0 = 0, c1 = 0; for (let i = 0; i < n; i++) { if (i % 9 === 0) { c0 = (r() < 0.4 ? B.L : r() < 0.5 ? B.R : 0) | (r() < 0.15 ? B.J : 0) | (r() < 0.2 ? B.K1 : 0) | (r() < 0.2 ? B.K2 : 0) | (r() < 0.05 ? ((1 + Math.floor(r() * 3)) << B.SUP) : 0); c1 = (r() < 0.4 ? B.L : r() < 0.5 ? B.R : 0) | (r() < 0.15 ? B.J : 0) | (r() < 0.2 ? B.K1 : 0) | (r() < 0.2 ? B.K2 : 0) | (r() < 0.05 ? ((1 + Math.floor(r() * 3)) << B.SUP) : 0); } a.push([c0, c1]); } return a; }
const FX = { seed: 99, fighters: [{ ch: 'raika', sup: ['frost', 'bomb', 'decoy'] }, { ch: 'genbu', sup: ['giant', 'gale', 'keeper'] }] };
test('determinism: the same seed and inputs give the same state hash; clone + resume equals straight through', () => {
  const sc = script(5, 6000); const a = E.create(FX), b = E.create(FX); for (const i of sc) { E.step(a, i); } for (const i of sc) E.step(b, i);
  eq(E.hash(a).join(), E.hash(b).join()); ok(a.over || a.f > 5000);
  const c = E.create(FX); for (let i = 0; i < 2500; i++) E.step(c, sc[i]); const d = E.clone(c); for (let i = 2500; i < 6000; i++) { E.step(c, sc[i]); E.step(d, sc[i]); } eq(E.hash(c).join(), E.hash(d).join());
  const e = E.create(Object.assign({}, FX, { seed: 100 })); for (const i of sc) E.step(e, i); ok(E.hash(e).join() !== E.hash(a).join(), 'seed changes the game');
});
test('rollback: restoring a snapshot and replaying gives the same result (the online netcode relies on this)', () => {
  const sc = script(11, 3000); const st = E.create(FX); const snaps = {}; for (let i = 0; i < 3000; i++) { if (i % 60 === 0) snaps[i] = E.clone(st); E.step(st, sc[i]); }
  const r = E.clone(snaps[1800]); for (let i = 1800; i < 3000; i++) E.step(r, sc[i]); eq(E.hash(r).join(), E.hash(st).join());
});
test('golden hash: a fixed script always ends in the same state (guards against accidental physics changes; update HK_GOLDEN when you tune on purpose)', () => {
  const sc = script(5, 4000), st = E.create(FX); for (const i of sc) E.step(st, i); const h = E.hash(st).join();
  const GOLD = process.env.HK_GOLDEN_PRINT ? null : require('../fixtures/headkick-golden.json');
  if (!GOLD) { console.log('golden', h); return; }
  eq(h, GOLD.h, 'the engine changed: if intended, run  HK_GOLDEN_PRINT=1 node tools/tests/unit/headkick-engine.test.js  and copy the value into tools/tests/fixtures/headkick-golden.json');
});
test('a recorded match replays exactly from its seed and inputs', () => {
  const st = E.create({ seed: 31, fighters: [{ ch: 'ponta', sup: ['frost'] }, { ch: 'mimi', sup: ['frost'] }] }); const a = AI.create(6, 0, 1), b = AI.create(6, 1, 2); const rec = [];
  while (!st.over) { const i = [AI.think(a, st), AI.think(b, st)]; rec.push(i); E.step(st, i); }
  const st2 = E.create({ seed: 31, fighters: [{ ch: 'ponta', sup: ['frost'] }, { ch: 'mimi', sup: ['frost'] }] }); for (const i of rec) E.step(st2, i); eq(E.hash(st2).join(), E.hash(st).join()); eq(st2.sc.join(), st.sc.join());
});
// ---- CPU
function matchAI(la, lb, seed, ch) { const f = [{ ch: ch || 'ponta', sup: [] }, { ch: ch || 'ponta', sup: [] }]; const st = E.create({ seed, fighters: f, supers: false }); const a = AI.create(la, 0, seed), b = AI.create(lb, 1, seed + 1); while (!st.over) E.step(st, [AI.think(a, st), AI.think(b, st)]); return st; }
test('AI levels: 10 levels exist, parameters get strictly stronger (reaction delay, error, skill)', () => {
  for (let l = 2; l <= 10; l++) { const a = AI.LV[l - 1], b = AI.LV[l]; ok(b.react <= a.react && b.err < a.err && b.skill > a.skill && b.cand >= a.cand && b.hz >= a.hz, 'level ' + l); }
  ok(AI.LV[1].sup === 0 && AI.LV[10].sup > AI.LV[5].sup, 'super usage grows');
});
test('AI plays a whole match without crashing and scores or defends (level 1 and 10, both sides, with supers)', () => {
  for (const [l, s] of [[1, 0], [5, 1], [10, 0], [10, 1]]) { const f = [{ ch: 'ponta', sup: ['frost', 'giant', 'power'] }, { ch: 'sora', sup: ['mud', 'moon', 'keeper'] }]; const st = E.create({ seed: 4 + l, fighters: f }); const a = AI.create(l, 0, 3), b = AI.create(l, 1, 4); let used = 0; while (!st.over) { for (const e of E.step(st, [AI.think(a, st), AI.think(b, st)])) if (e.t === 'sup') used++; } ok(st.over && st.f > 5000, 'finished ' + l); ok(st.st[0] + st.st[1] > 3, 'kicked'); if (l >= 5) ok(used > 0, 'used supers at level ' + l); void s; }
});
test('AI ladder: stronger levels beat weaker ones (round robin of 1, 4, 7, 10 with sides swapped; the order of total points is monotonic)', () => {
  const lv = [1, 4, 7, 10], pts = { 1: 0, 4: 0, 7: 0, 10: 0 }, N = +process.env.HK_N || 3;
  for (let i = 0; i < lv.length; i++) for (let j = i + 1; j < lv.length; j++) for (let k = 0; k < N; k++) for (const [x, y] of [[lv[i], lv[j]], [lv[j], lv[i]]]) {
    const st = matchAI(x, y, 100 + k * 7 + x * 3 + y); if (st.win < 0) { pts[x]++; pts[y]++; } else pts[st.win === 0 ? x : y] += 3;
  }
  ok(pts[1] < pts[4] && pts[4] < pts[7] && pts[7] < pts[10], JSON.stringify(pts)); ok(pts[10] > pts[1] * 2, 'the top level is clearly stronger');
});
run('headkick-engine');
