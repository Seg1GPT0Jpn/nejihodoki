// ぐるぐる星わたりの ものがたり（story.js / cine.js / cast.js）。画面なしで、ぜんぶの場面を はじめから おわりまで 日英・たてよこで 流す。
//   node tools/tests/unit/galaxy-story.test.js
'use strict';
const E = require('../../../galaxy/engine.js'), LV = require('../../../galaxy/levels.js'), CAST = require('../../../galaxy/cast.js'), CI = require('../../../galaxy/cine.js'), ST = require('../../../galaxy/story.js');
const fs = require('fs'), path = require('path');
let n = 0, bad = 0; const fails = [];
function test(name, fn) { n++; try { fn(); console.log('  ok   ' + name); } catch (e) { bad++; fails.push(name); console.log('  FAIL ' + name + '\n       ' + (e && e.message)); } }
const ok = (c, m) => { if (!c) throw new Error(m || 'not ok'); }, eq = (a, b, m) => ok(a === b, (m || '') + ' got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b));
const V = E.vec, JP = /[\u3040-\u30ff\u4e00-\u9fff]/;
const missions = [].concat(...LV.GALAXIES.map(g => LV.def(g.id).missions.map((m, i) => ({ g: g.id, m, i }))));

// ぜんぶの場面（本すじ・絵本・到着・出発・解決・ボス）
const all = ST.SCENES.concat(ST.BOOK);
for (const g of LV.GALAXIES) { all.push(ST.arriveScene(g.id)); all.push(Object.assign(ST.bossScene(ST.bossMid(g.id)), { mid: ST.bossMid(g.id) })); }
for (const { g, m } of missions) { const b = ST.briefScene(m.id); if (b) all.push(Object.assign(b, { mid: m.id })); const r = ST.resolveScene(m.id, m.id === ST.bossMid(g)); if (r) all.push(Object.assign(r, { mid: m.id })); }

// index.html の stageOf と 同じ置き方（描画なし）
function stager(sc) {
  return (name, place) => {
    if (name === 'mission' || name === 'boss') { const L = LV.compile(E, sc.gal), S = E.create(L, sc.mid || L.mlist[0].id, {}); let x = S.h.x, hint = S.h.gb, fw = S.h.fw;
      if (name === 'boss') { x = E.bossPos(S); hint = L.ents[S.boss.i].bi; fw = V.sub(S.h.x, x); } else if (place === 'goal') { for (const f of ['orbs', 'lanterns', 'boss']) S.flag[f] = 1; const m = L.missions[S.mid], si = m.shard ? L.eidx[m.shard] : null; if (si != null) { x = E.entPos(S, si); hint = L.ents[si].bi; } fw = null; }
      const g = CI.groundAt(S, x, hint); return CI.makeAnchor(S, { b: g.b, p: g.p, up: g.b < 0 ? S.h.up : g.up, z: fw }); }
    if (name.slice(0, 4) === 'deck') { const L = LV.compile(E, 'hub'), S = E.create(L, 'free', {}); S.flag.sww2 = S.flag.sww3 = 1; const a = 66 * Math.PI / 180, up = [0, Math.sin(a), Math.cos(a)]; return CI.makeAnchor(S, { b: 0, p: V.mul(up, 12), up, z: [0, -Math.cos(a), Math.sin(a)] }); }
    ok(CI.SETS[name], sc.id + ': unknown stage ' + name); const L = E.compile(CI.SETS[name]()), S = E.create(L, 'x', {}); return CI.makeAnchor(S, { b: 0, p: [0, L.bodies[0].r, 0], up: [0, 1, 0], z: [0, 0, 1] });
  };
}
function run(sc, o, each) { const c = CI.create(sc, Object.assign({ stage: stager(sc), aspect: () => 1.6, lang: 'ja', auto: true }, o)); let k = 0; while (!c.done && k++ < 60 * 400) { c.step(1 / 60); c.out.length = 0; if (each) each(c, k); } ok(c.done, sc.id + ' never ends (stuck at step ' + c.i + ')'); return c; }

console.log('galaxy story');
test('every scene and chapter has steps and a unique id', () => { const ids = {}; for (const s of all) { ok(s.steps && s.steps.length > 2, s.id); ok(!ids[s.id], 'twice: ' + s.id); ids[s.id] = 1; } ok(all.length > 150, 'scenes: ' + all.length); });
test('every line exists in both languages, fits the box, and each language is itself', () => {
  const chk = (ja, en, w) => { ok(typeof ja === 'string' && ja.trim() && typeof en === 'string' && en.trim(), w + ' empty'); ok(JP.test(ja) || /^[…？?・。]+$/.test(ja), w + ' not Japanese: ' + ja); ok(!JP.test(en), w + ' Japanese in English: ' + en); ok(ja.length <= 62, w + ' too long: ' + ja.length + ' ' + ja); ok(en.length <= 125, w + ' too long: ' + en.length + ' ' + en); };
  for (const s of all) for (const st of s.steps) { if (st[0] === 'say') chk(st[2], st[3], s.id); if (st[0] === 'nar') chk(st[1], st[2], s.id); if (st[0] === 'title') { chk(st[1], st[2], s.id); chk(st[3], st[4], s.id); } }
  for (const s of ST.SCENES.concat(ST.BOOK)) chk(s.name.ja, s.name.en, s.id); for (const k in ST.NAMES) chk(ST.NAMES[k].ja, ST.NAMES[k].en, k);
  for (const f of ST.HUB.folk) f.lines.forEach((l, i) => { ok(l.t.length >= 1 && l.t.length <= 3, f.who); l.t.forEach(q => chk(q[0], q[1], f.who + i)); });
  for (const { m } of missions) { const t = ST.missionOf(m.id).m; if (t && t.w) for (const k in t.w) chk(t.w[k][0], t.w[k][1], m.id + ' w' + k); }
});
test('every actor, animation, face, sound and step name exists', () => {
  const html = fs.readFileSync(path.join(__dirname, '../../../galaxy/index.html'), 'utf8'), snd = html.slice(html.indexOf('const SND = {'), html.indexOf('const lastSnd'));
  const an = (a, w) => ok(a == null || CAST.ANIMS[a], w + ' anim ' + a), ey = (e, w) => ok(e == null || CAST.EYE[e], w + ' eye ' + e);
  for (const s of all) { const on = new Set(); const has = (k, w) => ok(on.has(k), s.id + ' ' + w + ': nobody called ' + k);
    s.steps.forEach((st, i) => { const w = s.id + '#' + i; switch (st[0]) {
      case 'cast': for (const k in st[1]) { on.add(k); const o = st[1][k]; ok(CAST.KINDS[o.k || k], w + ' kind ' + (o.k || k)); an(o.anim, w); ey(o.eye, w); } for (const k in st[1]) { const f = st[1][k].face; if (typeof f === 'string') has(f, w); } break;
      case 'say': ok(st[1] === 'BOSS' || on.has(st[1]), w + ' says ' + st[1]); an(st[4].a, w); ey(st[4].e, w); break;
      case 'go': case 'anim': case 'face': case 'set': case 'hide': has(st[1], w); if (st[0] === 'anim') { an(st[2], w); ey(st[3], w); } if (st[0] === 'hide') on.delete(st[1]); if (st[0] === 'face' && typeof st[2] === 'string') has(st[2], w); if (st[0] === 'go' && st[4] && typeof st[4].face === 'string') has(st[4].face, w); break;
      case 'cam': if (typeof st[1] === 'string') { const p = st[1].split(':'); ok(['wide', 'two', 'close', 'mid', 'full', 'low', 'over'].indexOf(p[0]) >= 0, w + ' cam ' + st[1]); if (p[1]) p[1].split(',').forEach(k => has(k, w)); ok(p[0] === 'wide' || p[1], w); } else if (typeof st[1].l === 'string' && st[1].l[0] !== '@') has(st[1].l, w); break;
      case 'snd': ok(new RegExp('[ {,]' + st[1] + ': ').test(snd), w + ' sound ' + st[1]); break;
      case 'fx': ok(st[1] === 'burst' || st[1] === 'ring', w); if (typeof st[2] === 'string' && st[2][0] !== '@') has(st[2], w); ok(typeof st[3] !== 'string' || CI.COL[st[3]], w + ' colour ' + st[3]); break;
      case 'stage': on.clear(); break; case 'title': case 'nar': case 'wait': case 'fade': case 'shake': case 'stars': case 'flash': break; default: throw new Error(w + ' step ' + st[0]); } }); }
});
test('scenes are staged: camera cuts or moves, and people act, in every one', () => { for (const s of all) { const c = s.steps.filter(x => x[0] === 'cam').length, a = s.steps.filter(x => x[0] === 'go' || x[0] === 'anim' || x[0] === 'fx' || (x[0] === 'say' && x[4].a)).length; ok(c >= 2, s.id + ' cams ' + c); ok(a >= 1 || /_boss$/.test(s.id), s.id + ' acting ' + a); /* the real boss acts for itself */ } });
test('all scenes play to the end in ja / en, portrait / landscape, and with reduced motion', () => { for (const s of all) { run(s, {}); run(s, { lang: 'en', aspect: () => 0.5 }); run(s, { rm: true, aspect: () => 2.1 }); } });
test('skipping works at any moment', () => { for (const s of all) for (const k of [0, 7, 90]) { const c = CI.create(s, { stage: stager(s) }); for (let i = 0; i < k; i++) c.step(1 / 60); if (c.done) continue; c.skip(); ok(c.done && c.skipped, s.id); } });
test('the first press completes the line, the second goes on', () => { const c = CI.create(ST.scene('first'), { stage: stager(ST.scene('first')) }); while (!c.line) c.step(1 / 60); const i = c.i; ok(!c.line.full); c.advance(); ok(c.line.full && c.i === i); c.advance(); ok(c.i > i); });
test('the camera is finite, never inside a planet, and shows whoever is speaking', () => {
  const off = {}; for (const s of all) for (const as of [0.46, 0.75, 1.78, 2.16]) { let li = -1, wait = 0; run(s, { aspect: () => as, auto: false }, (c, k) => {
    const cam = c.cam(); ok([].concat(cam.p, cam.f, cam.u).every(isFinite), s.id + ' camera NaN'); const S = c.A.S; if (k % 6 === 0) for (let b = 0; b < S.L.bodies.length; b++) if (E.bodyActive(S, b)) ok(E.sdfW(S, b, cam.p)[0] > 0.1, s.id + '#' + c.i + ' camera inside ' + S.L.bodies[b].id + ' ' + as);
    const l = c.line; if (!l) return; if (c.i !== li) { li = c.i; wait = 0; } wait++; if (wait === 150 && l.kind === 'say' && c.ac[l.who] && !c.scene.steps[c.i][4].v) { const h = c.head(l.who), d = V.sub(h, cam.p), r = V.norm(V.cross(cam.f, cam.u)), u = V.cross(r, cam.f), z = V.dot(d, cam.f), t = Math.tan(cam.fov / 2), y = V.dot(d, u) / z / t, x = V.dot(d, r) / z / t / as; if (!(z > 0 && Math.abs(x) < 0.98 && y < 0.95 && y > -0.62)) off[s.id + '#' + c.i + ' ' + l.who + ' @' + as] = [x.toFixed(2), y.toFixed(2), z.toFixed(1)].join(); }
    if (wait > 151) c.advance(); }); }
  const k = Object.keys(off); ok(!k.length, k.length + ' speakers off screen: ' + k.slice(0, 40).map(x => x + ' ' + off[x]).join(' | '));
});
test('mission moments sit on checkpoints that exist', () => { for (const { g, m } of missions) { const t = ST.missionOf(m.id).m; ok(t, 'no story for ' + m.id); const L = LV.compile(E, g), S = E.create(L, m.id, {}), c = S.act.filter(i => L.ents[i].k === 'cp').length; for (const k in t.w || {}) { ok(+k >= 1 && +k <= c, m.id + ' moment ' + k + ' of ' + c); ok(ST.moment(m.id, +k)); } ok(t.w && Object.keys(t.w).length >= 1, m.id + ' has no moment'); } });
test('every galaxy has a resident, an arrival, a boss line and a resolution', () => { for (const g of LV.GALAXIES) { const t = ST.TALES[g.id]; ok(ST.NAMES[t.who] && CAST.KINDS[t.who]); ok(ST.arriveScene(g.id)); ok(t.bossline); ok(LV.def(g.id).missions.some(m => m.id === ST.bossMid(g.id)), g.id); } for (const { g, m } of missions) ok(m.kind === 'final' || ST.resolveScene(m.id, m.id === ST.bossMid(g)), 'no resolution ' + m.id); });
const P = o => Object.assign({ pts: 0, final: false, idle: false, g13: false, boss: {}, any: {} }, o);
test('main scenes and chapters all open on a normal climb from 0 stars to the end', () => {
  const tot = LV.total(), a = new Set(['prologue']), b = new Set(); let seen = 1; const go = p => { for (let i = 0; i < 9; i++) { const s = ST.nextBeat(p, seen); if (!s) break; a.add(s.id); seen |= 1 << s.bit; } for (const c of ST.BOOK) if (ST.chapterOpen(c, p)) b.add(c.id); if (p.final) { a.add('climax'); a.add('ending'); } };
  for (let k = 0; k <= tot; k++) { go(P({ pts: k, final: k >= 24, g13: k >= 47, idle: false })); } go(P({ pts: tot, final: true, g13: true, idle: true }));
  for (const s of ST.SCENES) ok(a.has(s.id), 'never plays: ' + s.id); for (const c of ST.BOOK) ok(b.has(c.id), 'never opens: ' + c.id); const bits = ST.SCENES.map(s => s.bit), bb = ST.BOOK.map(s => s.bit); eq(new Set(bits).size, bits.length); eq(new Set(bb).size, bb.length); ok(Math.max(...bits, ...bb) < 18);
});
test('a veteran save is never made to watch old scenes', () => { for (const p of [P({ pts: 1 }), P({ pts: 13 }), P({ pts: 25 }), P({ pts: 40, final: true }), P({ pts: 52, final: true, idle: true, g13: true })]) { const m = ST.migrate(p); ok(m & 1, 'prologue'); eq(ST.nextBeat(p, m), null, 'beat after migration at ' + p.pts); } });
test('people on the deck: placed on ground, clear of gates, always something to say', () => {
  const L = LV.compile(E, 'hub'), S = E.create(L, 'free', {}); S.flag.sww2 = S.flag.sww3 = 1; for (const f of ST.HUB.folk) { ok(L.bodies.some(b => b.id === f.at[0]), f.who); for (const p of [P(), P({ pts: 1 }), P({ pts: 6 }), P({ pts: 13 }), P({ pts: 18 }), P({ pts: 23 }), P({ pts: 31, final: true }), P({ pts: 52, final: true, idle: true })]) ok(ST.hubLines(f, p).length, f.who + ' is silent at ' + p.pts); }
  const t = ST.HUB.folk.find(f => f.who === 'tomori'), said = new Set(); for (const k of [0, 1, 5, 12, 17, 22]) said.add(ST.hubLines(t, P({ pts: k }))[0][0]); ok(said.size === 6, 'Wick says ' + said.size + ' different things');
});
test('hub launch stars land where they should, wings stay closed until their stars', () => {
  const L = LV.compile(E, 'hub'), I = { sx: 0, sy: 0, b: 0, lx: 0, ly: 0, sens: 1, auto: 1 }; for (const [id, to] of [['hLib', 'lib'], ['hLibB', 'deck'], ['hPier', 'pier'], ['hPierB', 'deck'], ['hCove', 'cove'], ['hCoveB', 'deck']]) for (const w of [1, 0]) { const S = E.create(L, 'free', { assist: { nofall: true } }); if (w) S.flag.sww2 = S.flag.sww3 = 1; E.step(S, I); const n0 = S.cnt.launch; S.h.x = S.ep[L.eidx[id]].slice(); S.h.on = -1; for (let i = 0; i < 220; i++) E.step(S, I); if (w) { ok(S.h.on >= 0 && L.bodies[S.h.on].id === to, id + ' lands on ' + (S.h.on >= 0 ? L.bodies[S.h.on].id : 'nothing')); eq(S.cnt.die, 0); eq(S.gate, -1, id + ' lands in a gate'); } else if (!/Lib/.test(id)) eq(S.cnt.launch, n0, id + ' works while closed'); }
  eq(ST.WINGS.w2, LV.GALAXIES.find(g => g.id === 'g5').need); eq(ST.WINGS.w3, LV.GALAXIES.find(g => g.id === 'g9').need);
});
test('the story stays out of the rules: engine, levels and proofs never mention it', () => { for (const f of ['engine.js', 'proofs.js', 'par.js', 'bot.js']) ok(!/GalaxyStory|GalaxyCine|GalaxyCast/.test(fs.readFileSync(path.join(__dirname, '../../../galaxy', f), 'utf8')), f); });
console.log(`\n${n - bad}/${n} passed, ${all.length} scenes`); if (bad) { console.log('failed: ' + fails.join(', ')); process.exit(1); }
