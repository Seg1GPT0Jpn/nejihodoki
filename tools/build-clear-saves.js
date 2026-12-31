#!/usr/bin/env node
'use strict';
// デバッグモード（オーナーだけ）の「全ゲーム全クリア」のセーブを作る → common/clear-saves.json
//   node tools/build-clear-saves.js          作って書く
// ステージ・キャラ・アイテムの一覧は、できるだけ 本物のエンジンから読む。実績の条件（common/games.js）は 自動で みたす。
// ステージや 実績を 足したら 作り直す（tools/tests/unit/clear-saves.test.js が 足りない所を 見つける）。
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), q = f => require(path.join(ROOT, f));
globalThis.window = globalThis.window || globalThis; // ブラウザ用のファイルを node で読むため
const R0 = q('common/games.js'), GAMES = (R0.games ? R0 : globalThis.KOBO_REGISTRY).games;
const fill = (n, v) => Array.from({ length: n }, (_, i) => (typeof v === 'function' ? v(i) : v));
const map = (ids, v) => Object.fromEntries(ids.map((id, i) => [id, typeof v === 'function' ? v(id, i) : v]));
const T0 = 1767225600000, DAY = 20260101, DAY1 = 20454; // 決まった日付（作り直しても 同じ中身になる）
const ENDLESS = 300; // 終わりのないゲーム（ネジ・いろみず・くるま）は ここまで クリアした ことにする

const B = {
  neji: () => ({ 'nejihodoki3d.level': 1, 'nejihodoki3d.maxLevel': ENDLESS + 1, 'nejihodoki3d.stars': map(fill(ENDLESS, i => i + 1), 3), 'nejihodoki3d.daily': map(fill(14, i => DAY + i), 3), 'nejihodoki3d.tutorial': true, 'nejihodoki3d.seenHelp': true }),
  blocks: () => ({ best: 200000, howto: 1, tutorial: 1, x: { v: 1, s: fill(q('blocks/engine.js').STAGE_N, 3), ta: 50000 } }),
  drop: () => ({ best: 300000, seen: 1, tut: 1, x: { v: 1, s: fill(q('drop/engine.js').STAGE_N, 3), sp: 60000 } }),
  fujisawa: () => ({ pts: 400, seen: 1, save: { v: 1, s: {}, r: map(q('fujisawa/walk.js').REQ.map(a => a.id), 1), cur: null, way: 300, dist: 0, bk: 0, tr: 0, ph: 0, fit: 0 } }),
  rail: () => ({ best: 100, best2: 100, best3: 100, best4: 100, best5: 100, best6: 100, works: 21, lines: 100, titles: Object.fromEntries(require('../rail/titles.js').T.map(t => [t.id, 1])) }),
  raft: () => ({ best: 101, seen3: 1, save: raftRun(), x: { v: 1, s: fill(q('raft/engine.js').VOYAGES.length, 3) } }),
  gates: () => { const E = q('gates/engine.js'), H = ['ren', 'mina', 'bulk', 'shizuku', 'gou', 'sora', 'kai']; return {
    save: { v: 2, best: 100, stage: 101, coins: 9999999, mat: 99999, exp: 9999999, bld: { hq: 15, bar: 30, lab: 30, arm: 30, truck: 30 }, heroes: map(H, { lv: 99, star: 5, cards: 999 }), sel: H.slice(0, 3), runs: 100, tut: 1, seen: 1 },
    x: { v: 1, s: fill(E.MISSIONS.length, 3), t: fill(E.MISSIONS.length, 30) } }; },
  n59049: () => ({ best: 2000000, bestTile: 59049, howto: 1, tutorial: 1, x: { v: 1, s: fill(q('n59049/engine.js').STAGE_N, 3), r: 50000 } }),
  water: () => ({ save: { level: 1, best: ENDLESS + 1, stars: map(fill(ENDLESS, i => i + 1), 3) }, howto: 1, tut: 1, x: { v: 1, s: fill(q('water/engine.js').STAGE_N, 3), sp: 60000 } }),
  parking: () => ({ save: { level: 1, best: ENDLESS + 1, stars: map(fill(ENDLESS, i => i + 1), 3) }, howto: 1, tutorial: 1, x: { v: 1, s: fill(q('parking/engine.js').MISSION_N, 3), r: 50000 } }),
  hole: () => { q('hole/cities.js'); const C = globalThis.HOLE_CITIES.cities, M = q('hole/engine.js').MISSIONS; return {
    save: { best: { matchRank: 1, matchPts: 9999, maxPts: 9999, soloPct: 100, soloStars: 3, maxSize: 40 }, coins: 99999, skins: { owned: ['kuro', 'sakura', 'mint', 'lemon', 'sora', 'kinoko', 'neon', 'niji'], sel: 'kuro' }, perks: { size: 3, speed: 5 }, wins: 100,
      camp: { open: C.filter(c => !c.free).length, stars: fill(C.length, 3), best: fill(C.length, 100) }, online: { plays: 10, wins: 10, best: 1 }, city: -1, seen: 1, tut: 1 },
    x: { v: 1, s: fill(M.length, 3), b: fill(M.length, 9999), c: 99 }, feast: { v: 1, s: fill(80, 3), b: { mag: 99, big: 99, clock: 99 } } }; },
  hitsumabushi: () => ({ howto: 1, save: { v: 1, day: 101, best: 9999, money: 9999999, stock: 99, rep: 9999, rank: 4, up: { grills: 2, seats: 4, coal: 1, look: 3 }, menu: ['hitsu', 'don', 'kimo', 'shira', 'umaki'], regs: map(['matsu', 'hana', 'kenta', 'chiyo', 'gen'], { visits: 20, known: true }), stats: { served: 999, perfect: 500, remembered: 100, days: 100, angry: 0, score: 99999 }, story: 4, tut: 1 },
    x: { v: 1, s: fill(q('hitsumabushi/engine.js').N, 3), b: fill(q('hitsumabushi/engine.js').N, 99999), c: 99 } }),
  planet: () => { const S = q('planet/sim.js'), L = q('planet/learn.js'), marks = [...fs.readFileSync(path.join(ROOT, 'planet/index.html'), 'utf8').match(/const MARK = \{(.*)\};/)[1].matchAll(/(\w+): \[/g)].map(m => m[1]); return { howto: 1, save: { v: 1, sc: map(S.SC_IDS, { best: 1000, stars: 3 }), total: S.SC_IDS.length * 1000,
    stats: { worlds: 20, life: 20, goe: 10, thaw: 10, civ: 10, space: 10, ext: 1, collapse: 1, clears: 20, maxMyr: 9999, combos: 5, ends: 9, ms: 99, dex: marks.length, spark: 999, walk: 1, wonders: S.WONDERS.length, learn: L.CHAPTERS.length, sculpt: 99 }, tut: 1, cmb: 'vent,rain,melt,current,super', dex: marks.map(k => 'k:' + k).join(','), learn: L.CHAPTERS.map(c => c.id).join(','), won: S.WONDERS.join(',') } }; },
  hitblow: () => { const E = q('hitblow/engine.js'), bests = {}; for (const k of ['n', 'c']) for (const d of [3, 4, 5]) for (const x of ['', 'x']) bests[k + d + x] = { s: 5000, g: 2, t: 20000 }; return { howto: 1, save: { v: 1, best: 5000, bests, stats: { plays: 200, wins: 200, losses: 0 }, daily: { last: 0, win: 0, streak: 0, max: 30 }, tut: 1 }, x: { v: 1, s: fill(E.MISSIONS.length, 3), b: fill(E.MISSIONS.length, 2), ws: 50, wm: 50 } }; },
  shogi: () => ({ howto: 1, save: { v: 1, cpu: map(['l1', 'l2', 'l3', 'l4', 'l5'], { w: 20, l: 0, d: 0 }), top: 20, on: { r: 2000, w: 20, l: 0, d: 0, best: 2000 }, mate: { s: q('shogi/puzzles.js').map(p => p.id) }, stats: { games: 100, wins: 100, moves: 9999 }, tut: 1 } }),
  escape: () => ({ howto: 1, save: { v: 1, rooms: map(['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9', 'r10'], { s: 1500, t: 120000, r: 4, nh: 1, c: 5 }), total: 7500, stats: { clears: 30, nh: 30, sRank: 30, fast: 30, hints: 0, done: 10 }, tut: 1 } }),
  td: () => { const M = q('td/engine.js').MAPS; return { howto: 1, save: { v: 1, maps: map(M.map(m => m.id), { st: 3, c: 5, ew: 60, es: 99999 }), best: 99999, stars: M.length * 3, stats: { kills: 99999, wins: 99, perfect: 99, boss: 99, built: 999, early: 99, endW: 60, daily: 30 }, tut: 1 } }; },
  physics: () => { const L = q('physics/levels.js').LEVELS; return { howto: 1, save: { v: 1, lv: map(L.map(l => l.id), { c: 1, g: 1, p: 1, b: 1, t: 5000 }), stars: L.length * 3, done: L.length, stats: { runs: 999, wins: 999, gears: 999, par: 999, perfect: 999 }, tut: 1 } }; },
  minigolf: () => { const M = q('minigolf/holes.js'), c = {}; M.COURSES.forEach((C, k) => { const hs = M.HOLES.filter(h => h.course === k), s = {}; let t = 0; for (const h of hs) { s[h.no] = Math.max(1, h.par - 1); t += s[h.no]; } c[C.id] = { r: 3, t, s }; }); return { howto: 1, save: { v: 2, c, stars: 0, under: 0, done: 0, stats: { rounds: 66, holes: 594, strokes: 999, aces: 50, birdies: 99, ink: 0, daily: 30, under: 50 }, tut: 1 } }; },
  trade: () => { const n = q('trade/engine.js').MISSIONS.length; return { save: { v: 1, plays: 100, best: 999999, bestX: 999, types: { A: 25, B: 25, C: 25, D: 25 }, typesN: 4, deals: 999, dTop: 25, wins: 100 }, x: { v: 1, s: fill(n, 3), b: fill(n, 999) } }; },
  cards: () => { const g = {}; for (const k of ['om', 'jj', 'cn', 'sv', 'dh', 'pk', 'bj']) g[k] = { p: 50, w: 50, l: 0 }; for (const k of ['k1', 'k3', 'fc', 's1', 's2', 's4']) g[k] = { p: 20, w: 20, bt: 180, bm: 120 }; return { howto: 1, save: { v: 1, pts: 999, g, stats: { plays: 400, wins: 400 }, set: { game: 'oldmaid', n: 3, level: 2, fast: 0, o: {} }, tut: 1 } }; },
  fit: () => { const E = q('fit/engine.js'); return { howto: 1, save: { v: 1, st: map(E.STAGES.map(s => s.id), { s: 3, t: 8000, c: 3 }), best: 40, stars: E.STAGES.length * 3, stats: { solved: 999, perfect: 999, noHint: 999, fast: 99, decoy: 99, daily: 30, atRuns: 20, worlds: E.WORLDS.length, flips: 99 }, daily: { last: 0, ms: 0 }, tut: 1 } }; },
  town: () => { const E = q('town/engine.js'), S = E.newState(T0, 12345); S.best = 5000; S.tier = 9; S.renown = 999; S.rs = map(E.RESEARCH.map(r => r.id), (_, i) => E.RESEARCH[i].max); S.qd = map(E.QUESTS.map(x => x.id), 1); S.un = map(Object.keys(E.BUILDINGS), 1); S.land = E.GRID; S.tut = 1; for (const k of Object.keys(S.stats)) S.stats[k] = 99999; S.res = { coin: 1e9, wood: 1e9, food: 1e9, spark: 9999 };
    const N = E.GRID, order = ['house', 'farm', 'market', 'lumber', 'house', 'park', 'mill', 'workshop', 'house', 'library', 'tower', 'well']; for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++) { if (E.isShore(x, y) && E.TYPES.includes('harbor') && !E.canBuild(S, 'harbor', x, y)) E.build(S, 'harbor', x, y); else for (let t = 0; t < order.length; t++) if (!E.canBuild(S, order[k % order.length], x, y)) { E.build(S, order[k++ % order.length], x, y); break; } else k++; S.res.coin = S.res.wood = S.res.food = 1e12; }
    for (const b of S.g) if (b && !E.BUILDINGS[b.b].fixed) b.lv = E.maxLv(S); S.res = { coin: 1e9, wood: 1e9, food: 1e9, spark: 9999 }; for (const k of Object.keys(S.stats)) S.stats[k] = 99999;
    return { howto: 1, save: E.packMeta(S), run: E.packRun(S) }; },
  colorcards: () => ({ howto: 1, save: { v: 1, pts: 999, w: { q: { p: 100, w: 100 }, m: { p: 20, w: 20 } }, stats: { plays: 120, wins: 120 }, set: { n: 3, level: 2, mode: 'quick', fast: 0 }, tut: 1 } }),
  brawl: () => { const E = q('brawl/engine.js'); q('brawl/kits.js'); const ST = q('brawl/story.js'), sv = ST.defSv(); for (const b of ST.BATTLES) ST.setDone(sv, b.id); sv.b = 999; sv.c = ST.CHARMS.map(c => c.id); sv.r = ST.REGIONS.length; return { howto: 1, land: 1, save: { v: 1, best: 50000, lw: 200, cl: 20, un: { c: map(E.CHAR_IDS, 1), s: map(E.STAGE_IDS, 1) }, sv, cp: map(E.CHAR_IDS, 5), stats: { plays: 500, wins: 500 }, set: {}, tut: 1 } }; },
  train: () => { const E = q('train/engine.js'); return { howto: 1, save: { v: 1, total: 0, stars: 0, r: map(E.ROUTE_IDS, { b: 5000, s: 3, p: 5 }), un: map(E.LINES.map(l => l.id), 1), stats: { plays: 45, clears: 45, legs: 200, stops: 200, pita: 100, ontime: 100, smooth: 40, gold: 99, three: 40, night: 10, waits: 10, ats: 0, red: 0 }, set: { route: 'r1' }, tut: 1 } }; },
  reversi: () => { const w = {}; for (const n of [6, 8]) for (const l of [1, 2, 3, 4]) w[n + '-' + l] = { p: 20, w: 20 }; return { howto: 1, save: { v: 1, pts: 999, w, stats: { plays: 160, wins: 160 }, set: {}, dl: { last: 0, pts: 0, r: [] }, tut: 1 } }; },
  manabi: () => { const G = q('manabi/gen.js'), E = q('manabi/engine.js'), idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'manabi/data/index.json'), 'utf8')), b = {}, jp = {}, day = 5 + E.encDay(E.EPOCH + 3000); // 復習の期限が 来ない、先の日付
    for (const c of idx.courses) for (const s of c.subjects) for (const u of s.units) { for (const t of u.sets) b[t.id] = E.packBoxes(t.h, day.repeat(t.n)); for (const x of (u.subs && u.subs.length ? u.subs : [{ id: 'a' }])) jp[u.id + '-' + x.id] = 1; }
    return { howto: 1, save: Object.assign(E.defSave(), { xp: 99999, d: fill(60, i => DAY1 - 59 + i), b, st: { q: 9999, ok: 9999, ls: 999, mk: 50, best: 60 }, gm: 99999, fz: 2, hr: 5, cw: map(G.UNITS.map(u => u.id), 5), dq: { d: DAY1, c: [1, 1, 1] }, lg: { w: 0, t: 5 }, sk: 0, ow: [0, 1, 2, 3, 4, 5], jp, tut: 1 }) }; },
  orchestra: () => { const X = q('orchestra/scores/index.json'), ids = (X.pieces || X).map(p => p.id), CC = q('orchestra/concert.js').defStore(), CT = q('orchestra/contest.js').defStore(); Object.assign(CC.stats, { done: 20, s: 20, a: 20, pieces: 80, minutes: 600 }); for (const k of ['q', 'f', 'n']) CT.r[k] = { s: 100, m: 3, b: 11, n: 5, c: 1, sc: 100, sf: 100 }; Object.assign(CT.stats, { entries: 15, gold: 15, passed: 10, cups: 5, grand: 5, duels: 20, wins: 20 });
    const p = {}; for (const id of ids) p[id] = { b0: 100, s0: 3, b1: 100, s1: 3, b2: 100, s2: 3, n: 3 }; return { howto: 1, save: { v: 1, total: 0, stars: 0, p, stats: { plays: 200, finishes: 200, cues: 9999, perfect: 9999, beats: 99999, three: 150 }, set: { diff: 'normal', piece: '' }, tut: 1 }, concert: CC, contest: CT }; },
  gomoku: () => { const w = {}; for (const n of [9, 13, 15]) for (const l of [1, 2, 3, 4]) w[n + '-' + l] = { p: 20, w: 20 }; return { howto: 1, save: { v: 1, pts: 999, w, stats: { plays: 240, wins: 240 }, set: {}, dl: { last: 0, pts: 0, r: [] }, tut: 1 } }; },
  sudoku: () => { const st = {}; for (const b of ['9n', '9x', '6n', '4n']) for (let l = 1; l <= 6; l++) st[b + '-' + l] = { n: 20, b: 120000, c: 20 }; return { howto: 1, save: { v: 1, pts: 999, st, stats: { solved: 480, clean: 480, flawless: 480 }, daily: { last: 0, streak: 0, max: 60, days: {} }, cfg: {}, tut: 1 } }; },
  crates: () => { const LV = q('crates/levels.js'), lv = {}; for (const l of LV.ALL) lv[l.id] = { m: l.par[1], p: l.par[0], s: 3, pf: 1 }; return { howto: 1, save: { v: 1, stars: 0, lv, pk: {}, stats: { plays: 500, clears: 500, pushes: 9999, moves: 9999 }, set: { dead: 1, pad: 0, hand: 0 }, dl: { k: 0, m: 0, p: 0, s: 0, st: 0, bs: 30 }, ed: [], tut: 1 } }; },
  hop: () => { const L = q('hop/levels.js'), n = 24; return { howto: 1, save: { v: 1, pt: 0, lv: fill(n, 255), bt: {}, coins: 9999, stats: { plays: 500, clears: 500 }, hs: 63, rv: 4, set: {}, dl: { k: 0, t: 0, st: 0, bs: 30, n: 30 }, tut: 1 } }; },
  maze: () => { const E = q('maze/engine.js'), b = {}; for (const m of E.MODES || ['classic', 'fog', 'd3', 'keys', 'timed']) for (const z of ['XS', 'S', 'M', 'L', 'XL']) b[E.slotKey(m, z)] = { s: 3, t: 20000, m: 50, n: 5 }; return { howto: 1, save: { v: 1, stars: 0, b, en: { best: 50, score: 99999, runs: 20 }, dl: { k: 0, t: 0, m: 0, s: 0, st: 0, bs: 60, n: 200 }, coins: 99999, gems: 9999, wz: map(E.WORLDS.map(w => w.id), 1), world: 'forest', stats: Object.assign(map(['classic', 'fog', 'd3', 'keys', 'timed'], 200), { clears: 1000, moves: 9999, three: 500, xl: 100, codes: 20, coinsGot: 99999, floors: 500, worlds: E.WORLDS.length }), set: {}, tut: 1 } }; },
  shmup: () => { const D = fill(4, i => String(i)); return { howto: 1, save: { v: 1, rank: 20000000, best: { a: map(D, 20000000), r: map(D, 5000000), p: map(fill(7, i => String(i)), 3000000) }, dl: { k: 0, s: 0 }, reach: 7, cl: { a0: 5, a1: 5, a2: 5, a3: 5, rush: 5 }, stats: { plays: 100, kills: 99999, bosses: 127, bossn: 7, shipn: 3 }, ships: 7, set: {}, tut: 1 } }; },
  fishing: () => { const E = q('fishing/engine.js'), s = E.newSave(); for (let i = 0; i < E.N; i++) { E.zSet(s, i); s.b[i] = Math.round((E.FISH[i].hi || E.FISH[i].max || (E.FISH[i].s && E.FISH[i].s[1]) || 100) * 10); } s.coins = 9999999; s.g = { r: E.RODS.length - 1, e: E.REELS.length - 1, n: E.LINES.length - 1, u: (1 << E.LURES.length) - 1, a: fill(E.BAITS.length, 999), sb: 0, sl: -1 }; s.lm = (1 << E.LOCATIONS.length) - 1; s.tn.w = 5; s.tn.bt = 1; s.aq = { f: fill(12, i => i * 12), d: (1 << E.DECOR.length) - 1 }; for (const k of Object.keys(s.stats)) s.stats[k] = 9999; s.stats.locs = E.LOCATIONS.length; s.tut = 1; return { howto: 1, save: E.sanitize(s) }; },
  mahjong: () => ({ howto: 1, save: { v: 1, best: 100000, g: map(['mini', 'east', 'hanchan'], { p: 50, w: 50, r1: 50, r2: 0, r3: 0, r4: 0, b: 100000 }), stats: { games: 150, hands: 1500 }, y: map(Object.keys(q('mahjong/engine.js').YAKU), 5), set: {}, tut: 1 } }),
  akin: () => ({ howto: 1, save: { v: 1, rk: 999, num: map(['r100', 'r1k', 'r1m', 'cust'], { p: 50, w: 50, b: 5 }), th: map(['animals', 'foods', 'sports', 'countries', 'jobs', 'things'].concat((() => { const E = q('akin/engine.js'); q('akin/big/list.js'); return E.THEMES.filter(t => t.bigN).map(t => t.id); })()), { p: 50, w: 50, b: 5 }), stats: { fp: 60, fw: 50, fq: 20, plays: 500, wins: 500 }, set: {}, tut: 1 } }),
  chess: () => ({ howto: 1, save: { v: 1, pts: 999, cs: 10, w: map(fill(6, i => String(i + 1)), { p: 20, w: 20, d: 0 }), stats: map(['l1', 'l2', 'l3', 'l4', 'l5', 'l6'], 20), set: {}, dl: { last: 0, pts: 0, r: [] }, tut: 1 } }),
  wordwolf: () => ({ howto: 1, save: { v: 1, rank: 500, stats: map(Object.keys(q('wordwolf/engine.js').newStats()), 200), set: {}, recent: [] } }),
  puff: () => { const L = q('puff/levels.js'), n = 70; return { howto: 1, tip: 1, save: { v: 1, lv: fill(n, 31), stars: 9999, ab: 255, stats: { plays: 500, clears: 500 }, set: {}, tut: 1 } }; },
  sports: () => { const C = q('sports/core.js'), I = q('sports/island.js'), top = t => t.map(x => x[2] + 1), low = t => t.map(x => x[2]), s = C.newSave(), VK = [...fs.readFileSync(path.join(ROOT, 'sports/core.js'), 'utf8').split('const VARIANTS = {')[1].split('\n  };')[0].matchAll(/^\s+(\w+): \{ sport/gm)].map(m => m[1]);
    for (const p of C.SPORTS) { s.b[p.id] = top(p.thr); s.x[p.id] = [0, 0, 0]; s.tm |= 1 << p.bit; s.tu |= 1 << p.bit; } for (const k of VK) s.vb[k] = [99999, 99999, 99999].map((_, d) => { for (const v of [1, 3, 10, 30, 100, 300, 1000, 3000, 10000, 99999]) if (C.variantStars(k, d, v) === 3) return v; return 99999; });
    s.fl = { b: [999, 999, 999], ph: 0xffff, n: 99 }; s.gf = { b: [200, 200, 200], m: 20 }; s.bk = { n: 255, w: 15 }; s.tut = 1; s.stats = map(['plays', 'daily', 'twop', 'wins2p', 'stars3', 'strikes', 'spares', 'turkey', 'perfect', 'bulls', 'hio', 'birdie', 'swish', 'catches', 'parry', 'ace', 'jumpM', 'canoeW', 'cycW', 'rallyW', 'streak', 'clears', 'flights', 'photos', 'rings', 'landings', 'pops', 'matchW', 'airs', 'duelWins', 'thumbW', 'skateW'], 200); s.stats.stamps = I.stampCount(s); return { howto: 1, save: C.sanitize(s) }; },
  galaxy: () => { const LV = q('galaxy/levels.js'), s = { v: 1, pts: 0, sh: {}, lm: {}, bt: {}, rk: {}, cn: 9999, cr: 999, un: 0x7fffffff, stats: { plays: 500, clears: 500, final: 1, gauntlet: 1 }, set: {}, tut: 1, sn: { a: 0x3ffff, b: 0x3ffff } };
    for (const g of LV.GALAXIES) { s.sh[g.id] = LV.def(g.id).missions.reduce((v, m, i) => (m.kind === 'hunt' ? v : v | 1 << i), 0); s.lm[g.id] = 255; s.sn[g.id] = 0x3ffff; for (const m of LV.def(g.id).missions) { const k = m.id + (m.rev ? 'r' + m.rev : ''); s.rk[k] = 3; s.rk[m.id] = 3; } } return { howto: 1, tip: 1, save: s }; },
  invade: () => { const L = q('invade/levels.js'), n = 45, M = ['classic', 'survival', 'endless', 'coop', 'alt', 'daily']; return { howto: 1, save: { v: 1, rank: 1000000, best: map(M, 1000000), bw: { classic: 50, survival: 50, endless: 50 }, cs: fill(n, 3), dl: { k: 0, s: 0 }, stats: { plays: 200 }, capm: 0xffff, bossm: 0x1ff, set: {}, tut: 7 } }; },
  headkick: () => { const C = q('headkick/config.js'), E = q('headkick/engine.js'), H = q('headkick/meta.js'), M = C.META, m = H.newMeta(T0), ids = C.CHARS.map(c => c.id); Object.assign(m, { coin: 9999999, gem: 99999, tix: 999, fans: 99999, lg: M.LEAGUES.length - 1, br: M.BRACKETS - 1, lp: 0 }); m.own = map(ids, { lv: M.UP.max, cards: 999 }); m.sd = map(Object.keys(E.SUP_IDX), { dup: 99, lv: M.SUPUP.max }); m.cos = map(H.cosItems().map(x => x.id), 24); m.sk = map(M.SKILL.types, [20, 20, 20]); m.cr = { n: M.CAREER.stages, ms: 7 }; m.st = map(Object.keys(m.st), 200);
    return { howto: 1, save: { v: 1, cw: fill(10, 20), cp: fill(10, 20), stats: { plays: 200, wins: 200, tut: 1 }, used: map(Object.keys(E.SUP_IDX), 50), m: H.sanitize(m, T0), set: {}, tut: 1 } }; },
  diamond: () => { const C = q('diamond/config.js').CARDS, K = q('diamond/cards.js'), m = q('diamond/meta.js').newMeta(20260101), r = K.rng(77); let n = m.serial; for (const pos of K.POSS.concat(['C', 'SS', 'CF'])) m.cards.push(Object.assign(K.genCard(r, 3, 'h', pos, 'c' + (++n)), { lv: C.ENH_MAX })); for (let i = 0; i < 9; i++) m.cards.push(Object.assign(K.genCard(r, 3, 'p', i < 5 ? 'SP' : 'RP', 'c' + (++n)), { lv: C.ENH_MAX })); m.serial = n; m.coins = 999999; m.tickets = 999; m.packs = 0; m.earned = 999999; K.autoBuild(m);
    return { howto: 1, save: { v: 1, rank: 999, best: { runs: 30, hr: 12, hits: 30, ks: 27, streak: 50, lv: 10 }, lw: 0x7fe, tm: 0xfff, iw: 7, stats: {}, set: {}, tut: 1 }, meta: m }; },
  highbar: () => { const C = q('highbar/config.js'), M = q('highbar/meta.js'), m = M.newMeta(1); for (const k of Object.keys(M.COS)) m.own[k] = M.COS[k].map(c => c.id); m.coins = 99999; m.earned = 99999; const s = { runs: 500, ch: 200, ro: 200 }; return { howto: 1, save: { v: 1, rank: 50000, best: { ch: 50000, ro: 50000, giants: 50, chain: 20, elems: 30, exec: 10 }, xp: 99999, lv: 16, nm: C.TRICKS.length, stats: s, mast: map(C.TRICKS.map(t => t.id), 99), set: {}, tut: 1 }, meta: m }; },
};
// いかだ暮らし：任務を ぜんぶ 終えた 101日目の いかだ（施設は 最大レベル、クルー7人）
function raftRun() {
  const html = fs.readFileSync(path.join(ROOT, 'raft/index.html'), 'utf8'), fac = ['purifier', 'fishing', 'grill', 'quarters', 'tank', 'workbench', 'garden', 'lookout', 'ballista', 'sail', 'storage', 'purifier', 'fishing', 'grill', 'quarters', 'garden', 'ballista', 'ballista', 'ballista', 'storage', 'quarters'], tiles = {};
  let k = 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 2; j++) { const edge = i === -3 || i === 3 || j === -3 || j === 2; tiles[i + ',' + j] = { i, j, hp: 100, f: (edge ? (i + j) % 3 === 0 : true) && k < fac.length ? { t: fac[k++], lv: 6, acc: 0 } : null }; }
  const roles = ['漁師', '技師', '料理人', '戦士', '射手', '船乗り', '射手'], names = [...html.match(/const NAMES = \[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  return { v: +html.match(/SAVE_V = (\d+)/)[1], day: 101, time: 0.3, elapsed: 0, uid: 7, cap: { hp: 100, water: 100, food: 100, lv: 12, xp: 9999 }, res: map(['wood', 'plastic', 'cloth', 'scrap', 'gear', 'fish', 'meal', 'veg', 'water'], 99), tiles,
    crew: roles.map((role, i) => ({ id: i + 1, name: names[i], role, lv: 10, xp: 0, skill: ['名人', '名人', '名人', '怪力', '鷹の目', '航海術', '鷹の目'][i], hp: 100, job: null, row: i === 3 ? 'front' : 'back', starve: 0, hair: [0x2a1d14, 0x5a3a20, 0x111111, 0x8a5a2a, 0xd8c08a, 0x6a2a2a, 0x2a1d14][i], skin: [0xf1c9a0, 0xd9a878, 0xf5d7b8][i % 3], down: false, away: false })),
    up: { hook: 5, spear: 3, plank: 3, arrow: 3 }, mission: 52, lane: 0, laneTo: 0, laneT: 0, allHands: false, tutOff: true, stats: { caught: 9999, sharks: 200, rescued: 50, raidsWon: 99, raidsLost: 0, expWon: 50, lost: 0, tilesLost: 0 } };
}

// ---- 実績の条件を みたす（足りない数字だけ 上げる）
function lift(game, out) {
  const leaf = w => (w.rec ? [w] : w.all ? w.all.flatMap(leaf) : w.any ? w.any.flatMap(leaf) : []);
  for (const a of game.achievements || []) for (const w of leaf(a.when)) {
    const r = w.rec, need = w.gte + (r.offset ? -r.offset : 0); if (r.measure && r.measure !== 'value') continue; if (r.each) continue;
    const p = r.path || (r.paths && r.paths[0]); let o = out[r.key];
    if (!p) { if (!(Number(o) >= need)) out[r.key] = need; continue; }
    if (o == null) o = out[r.key] = { v: 1 }; const ks = p.split('.'); if (typeof o !== 'object') continue;
    for (const k of ks.slice(0, -1)) { if (o[k] == null) o[k] = {}; o = o[k]; }
    const k = ks[ks.length - 1]; if (typeof o[k] === 'object' && o[k]) continue; if (!(Number(o[k]) >= need)) o[k] = need;
  }
}
function build() {
  const data = {};
  for (const g of GAMES) {
    if (!B[g.id]) throw new Error('no full save for ' + g.id);
    const raw = B[g.id](), out = {}; for (const k of Object.keys(raw)) out[k.includes('.') ? k : 'kusoge.' + g.id + '.' + k] = JSON.parse(JSON.stringify(raw[k]));
    lift(g, out); for (const k of Object.keys(out)) data[k] = typeof out[k] === 'string' ? out[k] : JSON.stringify(out[k]);
  }
  return Object.assign(data, platform());
}
// 工房ぜんたい：実績ぜんぶ・レベル・遊んだ回数
function platform() {
  q('common/platform.js'); const A0 = q('common/achievements.js'), A = A0.all ? A0 : globalThis.KoboAchievements, ach = {}, a = {}, r = {}, st = {};
  for (const d of A.all()) { ach[d.id] = T0; a[d.id] = d.xp || 10; r[d.id] = 1; }
  for (const g of GAMES) st[g.id] = { plays: 100, ms: 36e5, clears: 100 };
  return { 'kobo.ach': JSON.stringify(ach), 'kobo.xp': JSON.stringify({ v: 1, d: {}, ar: {}, a, r, arch: 230000 }), 'kobo.stats': JSON.stringify({ dbg: st }), 'kobo.news.read': '999999' };
}
const stamp = d => require('crypto').createHash('sha256').update(JSON.stringify(d)).digest('hex').slice(0, 12); // 中身が かわったら、次に デバッグモードに入るとき 入れなおす
module.exports = { build, stamp, GAMES };
if (require.main === module) { const d = build(), f = path.join(ROOT, 'common/clear-saves.json'); fs.writeFileSync(f, JSON.stringify({ v: stamp(d), data: d }) + '\n'); console.log('keys', Object.keys(d).length, 'bytes', fs.statSync(f).size); }
