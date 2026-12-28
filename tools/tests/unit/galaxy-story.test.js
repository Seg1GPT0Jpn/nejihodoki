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
// ボスの いない銀河は 絵かきの g22 だけ（ひとふでがきが 主役。ボスの ひとことも ない）。ほかで ボスが ぬけたら ここで おちる
const NOBOSS = { g22: 1 };
for (const g of LV.GALAXIES) { all.push(ST.arriveScene(g.id)); if (!NOBOSS[g.id]) all.push(Object.assign(ST.bossScene(ST.bossMid(g.id)), { mid: ST.bossMid(g.id) })); }
for (const { g, m } of missions) { const b = ST.briefScene(m.id); if (b) all.push(Object.assign(b, { mid: m.id })); const r = ST.resolveScene(m.id, m.id === ST.bossMid(g)); if (r) all.push(Object.assign(r, { mid: m.id })); }

// index.html の stageOf と 同じ置き方（描画なし）
function stager(sc) {
  return (name, place) => {
    if (name === 'mission' || name === 'boss') { const L = LV.compile(E, sc.gal), S = E.create(L, sc.mid || L.mlist[0].id, {}); let x = S.h.x, hint = S.h.gb, fw = S.h.fw;
      if (name === 'boss') { x = E.bossPos(S); hint = L.ents[S.boss.i].bi; fw = V.sub(S.h.x, x); } else if (place === 'goal') { for (const f of ['orbs', 'lanterns', 'boss']) S.flag[f] = 1; const m = L.missions[S.mid], si = m.shard ? L.eidx[m.shard] : null; if (si != null) { x = E.entPos(S, si); hint = L.ents[si].bi; } fw = null; }
      const g = CI.groundAt(S, x, hint); return CI.makeAnchor(S, { b: g.b, p: g.p, up: g.b < 0 ? S.h.up : g.up, z: fw }); }
    if (name.slice(0, 4) === 'deck') { const L = LV.compile(E, 'hub'), S = E.create(L, 'free', {}); S.flag.sww2 = S.flag.sww3 = S.flag.sww4 = S.flag.sww5 = 1; const a = 66 * Math.PI / 180, up = [0, Math.sin(a), Math.cos(a)]; return CI.makeAnchor(S, { b: 0, p: V.mul(up, 12), up, z: [0, -Math.cos(a), Math.sin(a)] }); }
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
      case 'music': ok(st[1] === '' || require('../../../galaxy/show.js').TUNES[st[1]], w + ' music ' + st[1]); break;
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
    const l = c.line; if (!l) return; if (c.i !== li) { li = c.i; wait = 0; } wait++; if (wait === 150 && l.kind === 'say' && c.ac[l.who] && !c.scene.steps[c.i][4].v) { const h = c.head(l.who), d = V.sub(h, cam.p), r = V.norm(V.cross(cam.f, cam.u)), u = V.cross(r, cam.f), z = V.dot(d, cam.f), t = Math.tan(cam.fov / 2), y = V.dot(d, u) / z / t + cam.oy, x = V.dot(d, r) / z / t / as; if (!(z > 0 && Math.abs(x) < 0.98 && y < 0.95 && y > (typeof c.camB.sp === 'string' ? -0.4 : -0.62))) off[s.id + '#' + c.i + ' ' + l.who + ' @' + as] = [x.toFixed(2), y.toFixed(2), z.toFixed(1)].join(); }
    if (wait > 151) c.advance(); }); }
  const k = Object.keys(off); ok(!k.length, k.length + ' speakers off screen: ' + k.slice(0, 40).map(x => x + ' ' + off[x]).join(' | '));
});
test('whoever speaks turns to the camera (45 degrees at most) and nobody stands in the way', () => {
  const bad2 = []; let n2 = 0; for (const s of all) for (const as of [0.5, 1.78]) { let li = -1, wait = 0; run(s, { aspect: () => as, auto: false }, c => { const cam = c.cam(), l = c.line; if (!l) return; if (c.i !== li) { li = c.i; wait = 0; } if (++wait === 100 && l.kind === 'say') { const a = c.ac[l.who]; if (a && a.fw && !a.hide) { n2++; const q = V.norm(E.projT(V.sub(cam.p, a.p), a.up)), an = Math.acos(Math.max(-1, Math.min(1, V.dot(q, a.fw)))) * 180 / Math.PI, b = c.blocked(cam.p, [l.who]), w = s.id + '#' + c.i + ' ' + l.who + ' @' + as; if (!a.back && !a.mv && V.len(V.sub(cam.p, a.p)) < 15 && an > 52) bad2.push(w + ' turned ' + an.toFixed(0)); if (b > 0.35) bad2.push(w + ' hidden ' + b.toFixed(2)); } } if (wait > 101) c.advance(); }); }
  ok(n2 > 300, 'lines ' + n2); ok(!bad2.length, bad2.length + ': ' + bad2.slice(0, 20).join(' | '));
});
test('faces sit on the skin: eyes and mouths are neither buried nor floating, on every character and boss', () => {
  const GL = require('../../../galaxy/gl.js'), ms = {}; CAST.build({ MB: GL.MB, mesh: (k, f, o) => { const b = new GL.MB(1); b.mt = o && o.mt; f(b); ms[k] = b; } });
  const hit = (m, x, y, off) => { let z = -9; if (m) for (let i = 0; i < m.I.length; i += 3) { const [a, b, c] = [0, 1, 2].map(k => [0, 1, 2].map(j => m.P[m.I[i + k] * 3 + j] - off[j])), d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-9) continue; const u = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, v = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d; if (u < 0 || v < 0 || u + v > 1) continue; z = Math.max(z, a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2])); } return z; };
  let c2 = 0; for (const k in CAST.KINDS) { const K = CAST.KINDS[k], e = K.eye; if (!e) continue; const h = (K.piv && K.piv.head) || [0, 0, 0], x = e.at[0] + 0.16 * e.s, y = e.at[1] + 0.12 * e.s, z = Math.max(hit(ms['k_' + k + '_head'], x, y, [0, 0, 0]), hit(ms['k_' + k + '_body'], x, y, h)); if (z < -5) continue; /* 火の顔：あたまは ガラスの箱 */ const g = (e.at[2] + 0.345 * e.s - z) / e.s; c2++; ok(g > -0.06 && g < 0.13, k + ' eyes at ' + g.toFixed(3)); } ok(c2 >= 30, 'faces ' + c2);
});
test('every boss has a body of its own, and the player is the same Pip as in the scenes', () => { const ART = require('../../../galaxy/art.js'), seen = {}; for (const g of LV.GALAXIES) { if (NOBOSS[g.id]) continue; if (g.id === 'g23') { /* ゆめの 3にん：前の銀河の ボスが かげに なって つづけて 出る */ const L = LV.compile(E, 'g23'), S = E.create(L, 'g23m3', {}), bs = S.act.filter(i => L.ents[i].k === 'boss'), dr = L.ents.find(e => e.k === 'dre'); /* ボスは 1体で、すがたが 2かいずつ かわる（daybreak.js の lk） */ eq(bs.length, 1); eq(dr.lk.length, L.ents[bs[0]].hp); const q = [...new Set(dr.lk)].map(k => require('../../../galaxy/art2.js').LOOKB[k]); eq(q.length, 3); ok(new Set(q).size === 3 && q.every(x => CAST.KINDS[x]), 'dream bosses ' + q); continue; } const k = ART.BOSS[g.id]; ok(k && CAST.KINDS[k], g.id + ' boss rig ' + k); ok(!seen[k], k + ' used twice'); seen[k] = 1; } ok(CAST.KINDS.pip); });
test('models: finite, small enough for old phones, and lighter at each lower detail level', () => { const GL = require('../../../galaxy/gl.js'), ART = require('../../../galaxy/art.js'), T = {}, build = R => { ART.build(R); CAST.build(R); };
  build({ MB: GL.MB, mesh: (k, f, o) => { ok(!T[k], 'mesh defined twice: ' + k); T[k] = [0, 1, 2].map(l => { const b = new GL.MB(l); b.mt = o && o.mt; f(b); ok(b.P.every(isFinite) && b.N.every(isFinite) && b.C.every(isFinite), k + ' not finite'); ok(b.P.length / 3 < 65535, k + ' too many corners'); ok(b.I.length > 0 && Math.max(...b.I) < b.P.length / 3, k + ' index'); return b.I.length / 3; }); if (k[0] !== '_') /* _eye は 近くの段だけで使う */ /* 遠くの段は 目も 形に ふくむ（近くでは 別の形）ので そのぶん 180 まで */ ok(T[k][0] <= T[k][1] + 180 && T[k][1] <= T[k][2], k + ' levels ' + T[k]); } });
  const by = {}; for (const k in T) { if (k.slice(0, 2) !== 'k_') { ok(T[k][0] <= 1300, k + ' low ' + T[k][0]); ok(T[k][1] <= 4500, k + ' mid ' + T[k][1]); continue; } const q = Object.keys(CAST.KINDS).filter(n => k.indexOf('k_' + n + '_') === 0).sort((x, y) => y.length - x.length)[0]; if (!q) continue; by[q] = by[q] || [0, 0, 0]; T[k].forEach((v, i) => { by[q][i] += v; }); }
  for (const q in by) { ok(by[q][0] <= 3600, q + ' low ' + by[q][0]); ok(by[q][1] <= 6600, q + ' mid ' + by[q][1]); ok(by[q][2] <= 16500, q + ' high ' + by[q][2]); } ok(Object.keys(by).length >= 30, 'kinds ' + Object.keys(by).length); });
test('the shaders load before the renderer, online and offline', () => { const rd = f => fs.readFileSync(path.join(__dirname, '../../../', f), 'utf8'), h = rd('galaxy/index.html'), w = rd('sw.js'); ok(h.indexOf('src="shade.js"') > 0 && h.indexOf('src="shade.js"') < h.indexOf('src="gl.js"'), 'index.html order'); for (const f of ['shade', 'gl', 'art', 'cast', 'cine', 'story']) ok(w.includes('./galaxy/' + f + '.js'), 'sw.js lacks ' + f); });
test('mission moments sit on checkpoints that exist', () => { for (const { g, m } of missions) { const t = ST.missionOf(m.id).m; ok(t, 'no story for ' + m.id); const L = LV.compile(E, g), S = E.create(L, m.id, {}), c = S.act.filter(i => L.ents[i].k === 'cp').length; for (const k in t.w || {}) { ok(+k >= 1 && +k <= c, m.id + ' moment ' + k + ' of ' + c); ok(ST.moment(m.id, +k)); } ok(t.w && Object.keys(t.w).length >= 1, m.id + ' has no moment'); } });
test('every galaxy has a resident, an arrival, a boss line and a resolution', () => { for (const g of LV.GALAXIES) { const t = ST.TALES[g.id]; ok(ST.NAMES[t.who] && CAST.KINDS[t.who]); ok(ST.arriveScene(g.id)); const bm = LV.def(g.id).missions.find(m => m.id === ST.bossMid(g.id)); ok(bm, g.id); eq(bm.kind === 'boss' || bm.kind === 'final', !NOBOSS[g.id], g.id + ' boss mission'); eq(!!ST.bossScene(bm.id), !NOBOSS[g.id], g.id + ' boss scene'); ok(t.done || bm.kind === 'final', g.id + ' has no ending'); } for (const { g, m } of missions) ok(m.kind === 'final' || ST.resolveScene(m.id, m.id === ST.bossMid(g)), 'no resolution ' + m.id); });
const RM = require('../../../galaxy/rooms.js'), need = g => LV.GALAXIES.find(x => x.id === g).need;
const P = o => { const p = Object.assign({ pts: 0, final: false, idle: false, g13: false, boss: {}, any: {} }, o); p.room = {}; for (const q of RM.PLACES) if (q.room) p.room[q.id] = RM.open(q.id, p, need); return p; };
test('main scenes and chapters all open on a normal climb from 0 stars to the end', () => {
  const tot = LV.total(), a = new Set(['prologue']), b = new Set(); let seen = 1; const go = p => { for (let i = 0; i < 9; i++) { const s = ST.nextBeat(p, seen); if (!s) break; a.add(s.id); seen |= 1 << s.bit; } for (const c of ST.BOOK) if (ST.chapterOpen(c, p)) b.add(c.id); if (p.final) { a.add('climax'); a.add('ending'); } };
  for (let k = 0; k <= tot; k++) { go(P({ pts: k, final: k >= 24, g13: k >= 47, dawn: k >= 43, idle: false })); } go(P({ pts: tot, final: true, g13: true, idle: true }));
  for (const s of ST.SCENES) ok(a.has(s.id), 'never plays: ' + s.id); for (const c of ST.BOOK) ok(b.has(c.id), 'never opens: ' + c.id); const bits = ST.SCENES.map(s => s.bit), bb = ST.BOOK.map(s => s.bit); eq(new Set(bits).size, bits.length); eq(new Set(bb).size, bb.length); ok(Math.max(...bits, ...bb) < 18);
});
test('a veteran save is never made to watch old scenes', () => { for (const p of [P({ pts: 1 }), P({ pts: 13 }), P({ pts: 25 }), P({ pts: 40, final: true }), P({ pts: 52, final: true, idle: true, g13: true }), P({ pts: 60, final: true, idle: true, g13: true, dawn: true })]) { const m = ST.migrate(p); ok(m & 1, 'prologue'); eq((ST.nextBeat(p, m) || {}).id, 'rebuilt', 'only the short "rebuilt" scene, at ' + p.pts); eq(ST.nextBeat(p, m | ST.REBUILT), null, 'and nothing after it at ' + p.pts); } });
test('a save from before the rooms (its pier, raft and cove scenes seen) gets the one "rebuilt" scene and no room openings it already has', () => {
  const old = { pier: [12, 3], raftday: [15, 12], cove: [24, 8] }; for (const pts of [1, 5, 10, 12, 15, 20, 24, 31, 37, 45, 84, 116]) { const p = P({ pts, final: pts >= 24 }); let a = ST.migrate(p) & 0x7fff; for (const k in old) if (pts < old[k][0]) a &= ~(1 << old[k][1]); a |= ST.roomBits(p); eq((ST.nextBeat(p, a) || {}).id, 'rebuilt', 'at ' + pts); eq(ST.nextBeat(p, a | ST.REBUILT), null, 'then nothing at ' + pts); }
  eq(ST.SCENES.find(s => s.id === 'rebuilt').bit, 15); ok(!(ST.roomBits(P()) & ~0), 'a new save has no room marked'); });
test('people on the deck: placed on ground, clear of gates, always something to say', () => {
  const L = LV.compile(E, 'hub'), S = E.create(L, 'free', {}); for (const f of ST.HUB.folk) { ok(L.bodies.some(b => b.id === f.at[0]), f.who); for (const p of [P(), P({ pts: 1 }), P({ pts: 6 }), P({ pts: 13 }), P({ pts: 18 }), P({ pts: 23 }), P({ pts: 31, final: true }), P({ pts: 52, final: true, idle: true }), P({ pts: 84, final: true, idle: true })]) ok(ST.hubLines(f, p).length, f.who + ' is silent at ' + p.pts); }
  const t = ST.HUB.folk.find(f => f.who === 'tomori'), said = new Set(); for (const k of [0, 1, 5, 12, 17, 22]) said.add(ST.hubLines(t, P({ pts: k }))[0][0]); ok(said.size === 6, 'Wick says ' + said.size + ' different things');
});
test('hub launch stars land where they should, clear of every door and star', () => {
  const L = LV.compile(E, 'hub'), I = { sx: 0, sy: 0, b: 0, lx: 0, ly: 0, sens: 1, auto: 1 }, want = { hLib: 'lib', hLibB: 'deck', hRaft: 'raft', hRaftB: 'deck', hT3: 't3', hT3B: 'deck', hT4: 't4', hT4B: 'deck', hTop: 't6', hTop4: 't6', hTopB: 'deck' }; eq(L.ents.filter(e => e.k === 'launch').map(e => e.id).sort().join(), Object.keys(want).sort().join(), 'every launch star is checked');
  for (const id in want) { const S = E.create(L, 'free', { assist: { nofall: true } }); E.step(S, I); const n0 = S.cnt.launch; S.h.x = S.ep[L.eidx[id]].slice(); S.h.on = -1; for (let i = 0; i < 260; i++) E.step(S, I); ok(S.h.on >= 0 && L.bodies[S.h.on].id === want[id], id + ' lands on ' + (S.h.on >= 0 ? L.bodies[S.h.on].id : 'nothing')); eq(S.cnt.die, 0); eq(S.gate, -1, id + ' lands in a door'); eq(S.cnt.launch, n0 + 1, id + ' flies once'); }
});
test('the story stays out of the rules: engine, levels and proofs never mention it', () => { for (const f of ['engine.js', 'proofs.js', 'par.js', 'bot.js']) ok(!/GalaxyStory|GalaxyCine|GalaxyCast/.test(fs.readFileSync(path.join(__dirname, '../../../galaxy', f), 'utf8')), f); });
console.log(`\n${n - bad}/${n} passed, ${all.length} scenes`); if (bad) { console.log('failed: ' + fails.join(', ')); process.exit(1); }
