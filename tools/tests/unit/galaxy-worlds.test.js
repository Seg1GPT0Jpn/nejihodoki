// galaxy/worlds.js ほか：あとから できた 4つの 銀河（g14〜g17）の しかけ・てき・ボス、つくりなおした ボスの 舞台、かくしシャード、ちょうせん。
// 実行：node tools/tests/unit/galaxy-worlds.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, run } = require('./_kobo-env');
const E = require(path.join(ROOT, 'galaxy/engine.js')), LV = require(path.join(ROOT, 'galaxy/levels.js')), Bot = require(path.join(ROOT, 'galaxy/bot.js'));
const B = E.B, V = E.vec;
const mk = (bodies, ents, zones, start) => E.compile({ id: 't', bodies, ents: ents || [], zones: zones || [], missions: [{ id: 'm', start: start || { p: [0, 1.6, 0] } }] });
const slab = (o) => Object.assign({ id: 'f', k: 'b', p: [0, 0, 0], h: [16, 1, 16], rr: 0.3 }, o || {}), downZ = { s: 'box', c: [0, 0, 0], h: [30, 30, 30], m: 'dir', dir: [0, -1, 0] };
const evs = (S, n, f) => { const o = []; for (let i = 0; i < n && !S.over; i++) { E.step(S, typeof f === 'function' ? f(i, S) : f || {}); for (const e of S.ev) o.push(e[0] === 'banner' ? 'banner:' + e[1] : e[0]); } return o; };
const face = (S, d) => { S.h.fw = V.norm(d); S.cam.fw = V.norm(d); };
const foe = (look, arm, l, o) => Object.assign({ k: 'walker', b: 'f', l, l0: l, ax: [0, 1, 0], flat: 1, w: 0, look, arm, id: 'x' }, o || {});
const NEW = ['g14', 'g15', 'g16', 'g17', 'g18', 'g19', 'g20', 'g21', 'g22'];
// g23（あさやけの みち）と g8m3 は「いままで おぼえた ことの おさらい」なので、かぶりを しらべる ときは のぞく。g22 は ボスの いない 銀河
const RECAP = { g23: 1 }, RECAPM = { g8m3: 1 }, NOBOSS = { g22: 1 };

test('carry and throw: a nut is picked up by touch, thrown with spin, cracks a burr that shrugs off the spin, and grows back', () => {
  const L = mk([slab()], [foe('burr', 'throw', [0, 1.7, -8]), { k: 'nut', id: 'n', b: 'f', l: [0, 1.7, 0] }], [downZ]);
  const S = E.create(L, 'm'); let ev = evs(S, 30); ok(ev.includes('grab') && S.h.car === 2, 'picked up by touch'); face(S, [0, 0, -1]);
  ev = evs(S, 50, i => ({ b: i === 2 ? B.S : 0 })); ok(ev.includes('throw') && ev.includes('kill') && S.e[0] === 1, 'the nut breaks the burr: ' + ev); eq(S.h.car, 0, 'the hand is empty');
  evs(S, 120); ok(S.e[1] === 0 || S.h.car === 2, 'the nut grows back');
  const S2 = E.create(L, 'm'); S2.e[1] = 1; S2.h.x = [0, 1.6, -6.2]; ev = evs(S2, 30, i => ({ b: i === 3 ? B.S : 0 })); ok(ev.includes('clang') && !S2.e[0], 'a spin only clangs off');
});
test('bells and baskets: every bell must be hit, a basket counts what is carried in, and each opens its own way', () => {
  const L = mk([slab()], [{ k: 'nut', id: 'n', b: 'f', l: [0, 1.7, 0] }, { k: 'tgt', id: 'be', p: [0, 5, -11], r: 1.6, grp: 'q', gn: 1 }], [downZ]); const S = E.create(L, 'm'); evs(S, 30); face(S, [0, 0, -1]); const ev = evs(S, 90, i => ({ b: i === 2 ? B.S : 0 })); ok(ev.includes('bell') && ev.includes('banner:bells') && S.flag.swq, 'the bell rings: ' + ev);
  const L2 = mk([slab()], [{ k: 'nut', id: 'n', b: 'f', l: [0, 1.7, 0] }, { k: 'bask', id: 'ba', b: 'f', l: [0, 1.7, -7], grp: 'b', gn: 2 }], [downZ]); const S2 = E.create(L2, 'm'); evs(S2, 20); face(S2, [0, 0, -1]); evs(S2, 70, { sy: 1 }); eq(S2.fc.b, 1, 'one fruit in'); ok(!S2.flag.swb, 'one is not enough');
});
test('paper guards: the shield turns a spin from the front, the back does not', () => {
  const go = front => { const L = mk([slab()], [foe('paperguard', 'back', [0, 1.7, -5], { pat: { d: [0, 0, 3], T: 1000 } })], [downZ]), S = E.create(L, 'm'), f = E.foeFw(S, 0); S.h.x = V.add(S.ep[0], V.mul(f, front ? 1.9 : -1.9)); const ev = evs(S, 10, i => ({ b: i === 1 ? B.S : 0 })); return { ev, dead: S.e[0] === 1 }; };
  const a = go(true), b = go(false); ok(a.ev.includes('clang') && !a.dead, 'front ' + a.ev); ok(b.dead, 'back ' + b.ev);
});
test('shadow theatre: a floor marked lit is there only inside a light; the hand lamp carries its own light for 13 seconds', () => {
  const L = mk([slab({ p: [0, 0, 20], h: [2, 1, 2] }), { id: 't', k: 'b', p: [0, 0, 0], h: [3, 0.4, 3], rr: 0.1, lit: 0.4 }], [{ k: 'beam', id: 'bm', p: [0, 1, 0], fol: 1, r: 4.6 }], [downZ]);
  const S = E.create(L, 'm'); evs(S, 90); ok(S.h.x[1] < -1, 'in the dark the hero falls through: y ' + S.h.x[1].toFixed(1));
  const S2 = E.create(L, 'm'); S2.h.pw = { k: 'glow', t: 13 }; evs(S2, 90); ok(S2.h.on >= 0 && S2.h.x[1] > 0.5, 'with the lamp the floor holds'); evs(S2, 60 * 13); ok(!S2.h.pw && S2.h.x[1] < -1, 'it goes out with the lamp');
});
test('hot spring: the frost boots freeze a path on hot water while moving; standing still melts it, and without them the water burns', () => {
  const L = mk([slab({ surf: 'onsen' })], [], [downZ]); const S = E.create(L, 'm'); const ev = evs(S, 60, { sy: 1 }); ok(ev.includes('hurt'), 'hot water burns: ' + ev);
  const S2 = E.create(L, 'm'); S2.h.pw = { k: 'frost', t: 24 }; const e2 = evs(S2, 150, i => ({ sy: 1, sx: Math.sin(i / 20) })); ok(!e2.includes('hurt') && S2.ice.length >= 3, 'ice under the feet: ' + (S2.ice || []).length); evs(S2, 20 * 1); const e3 = evs(S2, 150, {}); ok(e3.includes('hurt') || !S2.h.pw, 'standing still melts it');
});
test('doll house: an arrow plate turns which way is down for the whole room, and foes that cannot be hit fall with it', () => {
  const L = LV.compile(E, 'g17'), S = E.create(L, 'g17m1'), i = S.act.find(q => L.ents[q].k === 'garrow' && /Wy-$/.test(L.ents[q].b)), e = L.ents[i]; const before = E.roomDir(S, e.grp).join(); S.h.x = S.ep[i].slice(); S.h.up = V.mul(E.roomDir(S, e.grp), -1); evs(S, 30); ok(E.roomDir(S, e.grp).join() !== before && V.dot(E.roomDir(S, e.grp), e.to3) > 0.99, 'down is now ' + E.roomDir(S, e.grp));
  const r = Bot.run(L, 'g17m1', { max: 60000 }); ok(r.ok); ok(r.S.act.filter(q => L.ents[q].look === 'daruma').every(q => r.S.e[q] === 1), 'every daruma was dropped');
  const L2 = mk([slab()], [foe('daruma', 'drop', [0, 1.7, -1.8])], [downZ]), S2 = E.create(L2, 'm'); const ev = evs(S2, 10, i2 => ({ b: i2 === 1 ? B.S : 0 })); ok(ev.includes('clang') && !S2.e[0], 'a spin does nothing');
});
test('each new galaxy rests on its own idea: at least 4 kinds of section, foes and hazards nobody else has, a boss and a look of its own', () => {
  const all = {}; for (const g of LV.GALAXIES) { const d = LV.def(g.id), s = new Set(); d.missions.forEach(m => { if (m.kind !== 'secret' && m.kind !== 'variant' && !RECAPM[m.id]) (m.mech || []).forEach(k => s.add(k)); }); all[g.id] = { s, d }; }
  for (const id of NEW) { const own = [...all[id].s].filter(k => LV.GALAXIES.every(g => g.id === id || RECAP[g.id] || !all[g.id].s.has(k))); ok(own.length >= 4, id + ' own sections ' + own); ok(own.length === all[id].s.size, id + ' borrows nothing: ' + [...all[id].s]);
    const boss = all[id].d.ents.filter(e => e.k === 'boss'); if (NOBOSS[id]) { eq(boss.length, 0); ok(!all[id].d.missions.some(m => m.kind === 'boss')); } else { eq(boss.length, 1); } ok(NOBOSS[id] || LV.GALAXIES.every(g => g.id === id || RECAP[g.id] || !all[g.id].d.ents.some(e => e.k === 'boss' && e.look === boss[0].look)), id + ' boss look');
    // ミッションどうしが 同じ ならびに ならない（形・リズム）
    const ms = all[id].d.missions.filter(m => m.mech && m.long).map(m => JSON.stringify(m.route.length) + m.mech.join()); eq(new Set(ms).size, ms.length, id + ' missions differ'); const starts = all[id].d.missions.filter(m => m.mech && m.kind !== 'hunt').map(m => m.mech[0]); ok(new Set(starts).size >= 2, id + ' openings ' + starts); }
  // おさらいの 銀河は、新しい 銀河の しかけを 5つ以上の 銀河から あつめる。もとの 銀河が 作りなおされると 名前が 変わるので、はじめに どの 銀河の しかけだったかを ここに のこす
  const FROM = { g18: 'cards cardtower cardfloor carddeck', g15: 'guards firefly spothop', g19: 'hooks roofs hooktower moonnest', g16: 'pool', g21: 'fastlift carousel popfloor bigtop', g20: 'lock floodgate', g22: 'stroke', g14: 'bells', g17: 'corridor' };
  const src = new Set(); for (const k of all.g23.s) for (const id of NEW) if (all[id].s.has(k) || (FROM[id] || '').split(' ').includes(k)) src.add(id); ok(src.size >= 6, 'the last road recalls ' + [...src]);
});
test('seven ways to handle the new ordinary foes: throw, light, back, frost, gravity, ground pound on the hop, keep off', () => {
  const arms = {}; for (const id of NEW) for (const e of LV.def(id).ents) if (e.k === 'walker' && e.arm) (arms[e.arm] = arms[e.arm] || new Set()).add(e.look); eq(Object.keys(arms).sort().join(), 'back,cold,drop,hop,lit,ride,throw'); eq(new Set(Object.values(arms).map(s => [...s].join())).size, 7, 'seven different sets of foes');
});
test('boss arenas: every boss stands on its own ground, and only the sphere bosses of old keep a plain ball', () => {
  const sig = {}; for (const g of LV.GALAXIES) { const L = LV.compile(E, g.id), e = L.ents.find(x => x.k === 'boss'); if (!e) continue; const m = L.mlist.find(x => x.id === (e.m || [])[0]) || L.mlist.find(x => x.kind === 'boss' || x.kind === 'final'), b = L.bodies[e.bi], S = E.create(L, m.id); const near = L.bodies.filter(x => S.bOn[x.i] && x.i !== b.i && V.len(V.sub(x.p, b.p)) < 26).map(x => x.k + x.surf).sort().join(); sig[g.id] = b.k + ':' + b.surf + ':' + near + ':' + ['pits', 'gale', 'toss', 'dark', 'needLit', 'bk'].filter(k => e[k]).join(); }
  const dream = sig.g23; delete sig.g23; ok(dream, 'the last road has a boss'); /* g23 は ゆめの 中で むかしの ボスの 場所へ もどる */ const v = Object.values(sig); eq(new Set(v).size, v.length, 'no two arenas alike ' + JSON.stringify(sig).slice(0, 400)); for (const id of ['g1', 'g4', 'g5', 'g7', 'g9', 'g10']) ok(!/^s:grass/.test(sig[id]), id + ' left the green ball: ' + sig[id].slice(0, 40));
});
test('boss rules, on the real fights: gale and rocks (g9), quicksand (g10), armour and nuts (g14), spotlights (g15), ice (g16), flipping the room (g17)', () => {
  const fight = (g, mid) => { const L = LV.compile(E, g), S = E.create(L, mid), bot = Bot.create(L, mid), c = {}; let hid = 0, hurtBlow = 0; while (!S.over && S.f < 60000 && !bot.fail) { E.step(S, E.unpack(E.pack(E.quant(bot.act(S))))); for (const e of S.ev) c[e[0]] = (c[e[0]] || 0) + 1; if (S.boss.st === 'blow') { if (S.boss.hid) hid++; } } void hurtBlow; ok(S.res && S.res.ok, mid + ' cleared ' + bot.fail); return { c, hid, S, L }; };
  const a = fight('g9', 'g9m3'); ok(a.c.gale >= 2 && a.hid > 60, 'gales ' + a.c.gale + ', sheltered for ' + a.hid + ' frames'); const b = fight('g10', 'g10m3'); ok(b.c.sink >= 3, 'the scarab sinks ' + b.c.sink); const n = fight('g14', 'g14m3'); ok(n.c.crack >= 6 && n.c.throw >= 6, 'armour cracked ' + n.c.crack); const t = fight('g15', 'g15m3'); ok(t.c.flashlit >= 3, 'caught in the light ' + t.c.flashlit); const s = fight('g16', 'g16m3'); ok(s.c.splash >= 4 && s.c.bosshit >= 3, 'jumps ' + s.c.splash); const j = fight('g17', 'g17m3'); ok(j.c.grav >= 6 && j.c.bosshit >= 2, 'turns ' + j.c.grav);
});
test('the gale blows a hero in the open away, and not one behind a rock', () => {
  const go = behind => { const L = LV.compile(E, 'g9'), S = E.create(L, 'g9m3'), e = L.ents[S.boss.i], X = S.xf[e.bi], at = l => V.add(X.p, V.mv(X.R, l)); S.h.lau = null; const r = e.rocks[0]; S.h.x = at([r[0] + (behind ? 2.3 : 0), 2.1, r[2] + (behind ? 0 : 6)]); S.h.up = [0, 1, 0]; S.boss.d = [-0.4, 0, 0]; S.boss.met = 1; S.boss.st = 'blow'; S.boss.t = 1.4; const x0 = S.h.x.slice(); for (let i = 0; i < 70; i++) E.step(S, {}); return V.len(V.sub(S.h.x, x0)); };
  const open = go(false), safe = go(true); ok(open > safe + 2, 'open ' + open.toFixed(1) + ' behind ' + safe.toFixed(1));
});
test('secret shards: eighteen, each found inside its base mission by doing something extra; the base route alone never finds them', () => {
  let n = 0; for (const g of LV.GALAXIES) { const L = LV.compile(E, g.id); for (const m of L.mlist) { if (m.kind !== 'secret') continue; n++; const base = L.missions[m.as]; ok(base && base.kind !== 'hunt', m.id + ' lives in ' + m.as); ok(m.hint.ja && m.hint.en, m.id + ' hint'); const alt = L.ents.find(e => e.k === 'shard' && e.alt === m.id); ok(alt && L.ents.some(e => e.req && (e.id || '').indexOf(m.id) === 0), m.id + ' opens by a trigger');
    const r0 = Bot.run(L, m.as, { max: 60000 }); ok(r0.ok && r0.S.res.alt === '', m.as + ' by its own route gives its own shard'); const r = Bot.run(L, m.id, { max: 60000 }); ok(r.ok && r.S.res.alt === m.id, m.id + ' gives the secret shard: ' + (r.S.res && r.S.res.alt));
    // もとの ミッションで はじめても、同じ 入力で 同じ シャードに とどく
    const S = E.replay(L, m.as, r.rec); ok(S.res && S.res.ok && S.res.alt === m.id, m.id + ' can be found while playing ' + m.as); } }
  eq(n, 18);
});
test('challenges: eight, on known courses with a different rule (never a clock), and the rule really bites', () => {
  const kinds = {}; for (const g of LV.GALAXIES) { const L = LV.compile(E, g.id); for (const m of L.mlist) { if (m.kind !== 'variant') continue; const k = Object.keys(m.rule).join(); kinds[k] = (kinds[k] || 0) + 1; ok(!m.timer && L.missions[m.as], m.id); const S = E.create(L, m.id); eq(JSON.stringify(S.rule), JSON.stringify(m.rule)); for (let i = 0; i < 60; i++) E.step(S, {}); ok(!S.over || S.res.why !== 'time', m.id + ' has no clock'); } }
  eq(Object.keys(kinds).sort().join(), 'coins,moon,nospin,shades');
  const L1 = LV.compile(E, 'g2'), S1 = E.create(L1, 'g2v1'); eq(evs(S1, 40, i => ({ b: i % 10 === 5 ? B.S : 0 })).filter(e => e === 'spin').length, 0, 'no spin');
  const top = mid => { const S = E.create(LV.compile(E, 'g3'), mid); evs(S, 40); const p = S.h.x.slice(); let t = 0; for (let i = 0; i < 60; i++) { E.step(S, { b: i < 30 ? B.J : 0 }); t = Math.max(t, V.dot(V.sub(S.h.x, p), S.h.up)); } return t; }; ok(top('g3v1') > top('g3m2') * 1.5, 'moon jumps');
  const L2 = LV.compile(E, 'g1'), S2 = E.create(L2, 'g1v1'); const walk = evs(S2, 170, { sy: 1 }); const S3 = E.create(L2, 'g1v1'); evs(S3, 60, { sy: 1 }); const hit = evs(S3, 200, {}); ok(hit.includes('hurt'), 'standing still, the shadow catches up'); ok(walk.filter(e => e === 'hurt').length <= 1, 'moving on, it does not');
});
test('the hub: every galaxy hangs under exactly one blue star, and rooms load apart from the outside', () => {
  const RM = require('../../../galaxy/rooms.js'), L = LV.compile(E, 'hub'), all = RM.PLACES.flatMap(p => p.gals); eq(all.slice().sort().join(), LV.GALAXIES.map(g => g.id).sort().join()); for (const p of RM.PLACES) { const mid = p.room ? p.id : 'free', S = E.create(L, mid, {}), i = L.eidx['star' + p.id]; ok(S.act.includes(i), p.id + ' star'); if (p.room) { ok(!E.bodyActive(S, L.idx.deck) && S.act.includes(L.eidx['exit' + p.id]), p.id); ok(E.create(L, 'free', {}).act.includes(L.eidx['door' + p.id]), p.id + ' door'); } }
});
test('every mission starts looking at the first thing to reach', () => {
  const bad = []; let n = 0; for (const g of LV.GALAXIES) { const L = LV.compile(E, g.id); for (const m of LV.def(g.id).missions) { const S = E.create(L, m.id, {}), up = S.h.up; for (const q of m.route || []) { const id = typeof q === 'string' ? q : q.to || q.hit || q.beam || q.grav || q.take || q.on || q.pw; if (!id || /jc$/.test(id)) continue; const pp = m.pts && m.pts[id], f = pp && !Array.isArray(pp) ? S.xf[L.idx[pp.b]] : null, i = L.eidx[id], t = f ? V.add(f.p, V.mv(f.R, pp.l)) : pp || (i != null ? E.entPos(S, i) : L.idx[id] != null ? S.xf[L.idx[id]].p : null); if (!t) continue; const w = V.sub(t, S.h.x), d = V.sub(w, V.mul(up, V.dot(w, up))); if (V.len(d) < 1.6 || V.len(d) > 1e3) continue; n++; const c = V.dot(V.norm(d), V.norm(E.projT(S.cam.fw, up))); if (c < 0.5) bad.push(m.id + ' ' + id + ' ' + c.toFixed(2)); break; } } }
  ok(n > 80, 'checked ' + n); ok(!bad.length, bad.join(', '));
});
test('everything drawn has a real shape: no flat or broken matrices, in every mission', () => {
  const ART = require(path.join(ROOT, 'galaxy/art.js')), P = require(path.join(ROOT, 'galaxy/proofs.js')), bad = new Set(); let n = 0;
  for (const g of LV.GALAXIES) { const L = LV.compile(E, g.id); for (const m of LV.def(g.id).missions) { const S = E.create(L, m.id, {}), fx = new ART.Fx(false), rec = E.unrle(P[m.id].rec); rec.forEach((q, i) => { E.step(S, E.unpack(q)); if (i % 420) return; for (const o of ART.scene(S, i / 60, fx, {})) { const a = o.M, d = a[0] * (a[5] * a[10] - a[6] * a[9]) - a[4] * (a[1] * a[10] - a[2] * a[9]) + a[8] * (a[1] * a[6] - a[2] * a[5]), s = Math.hypot(a[0], a[1], a[2]) * Math.hypot(a[4], a[5], a[6]) * Math.hypot(a[8], a[9], a[10]); n++; if (!Array.from(a).every(isFinite) || (s > 1e-9 ? Math.abs(d) < 0.2 * s : o.m !== 'shadow' && s === 0)) bad.add(m.id + ' ' + o.m); } }); } }
  ok(n > 5000, 'drew ' + n); ok(!bad.size, [...bad].slice(0, 30).join(', '));
});
run('galaxy-worlds');
