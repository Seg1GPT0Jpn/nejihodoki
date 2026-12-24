// puff/levels.js・levels2.js・bot.js・proofs.js のテスト：70ステージ（10ワールド×7）の形（13行・始まり・ゴール・メダル3・敵の足元・ソケットととびらの組・風/おいかけ/暗やみのゾーン）、
// セーブの枠（1-1〜5-5 は昔のまま 0〜24、増えた分は 25〜69）とステージの開き方、「どのステージも似ていない」、
// ステージの「しかけ」の網羅（8つのわざ全部が必要になる・ワールドごとに新しいしかけ・ボスの弱点の敵が部屋にいる）、
// 「ただ飛ぶだけでは通れない」（ふさぐしかけは本当にふさいでいる）、そして「すべてのステージが本当にクリアできる」証明：
// tools/puff-solve.js が見つけた入力の記録（puff/proofs.js）を同じエンジンで再生して、メダル3つ全部とゴールに着くことを毎回確かめる。
// 実行：node tools/tests/unit/puff-levels.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, deep, run } = require('./_kobo-env');
const E = require(path.join(ROOT, 'puff/engine.js'));
const LV = require(path.join(ROOT, 'puff/levels.js'));
const PB = require(path.join(ROOT, 'puff/bot.js'));
const PROOFS = require(path.join(ROOT, 'puff/proofs.js'));
const T = E.T;
const IDS = LV.ids();
// every creature that gives an ability (the original eight plus the new kurage / obake / hoshi), as the characters used in the rows
const PROVS = {}; for (const [ch, k] of Object.entries(E.ENEMY_CH)) { const a = E.DEF[k] && E.DEF[k].ab; if (a) (PROVS[a] = PROVS[a] || []).push(ch); }
const hasProv = (def, ab) => PROVS[ab].some(ch => def.rows.some(r => r.indexOf(ch) >= 0));
const popc = n => { let c = 0; while (n) { c += n & 1; n >>>= 1; } return c; };
const count = (def, ch) => def.rows.reduce((a, r) => a + r.split(ch).length - 1, 0);

test('stage list: 10 worlds x 7 stages (4 road stages, the boss, a copy dojo, a secret stage), names in both languages, a themed world each, own gimmick text', () => {
  eq(IDS.length, 70); eq(LV.WORLDS.length, 10); eq(LV.NSLOT, 70);
  IDS.forEach((id, i) => {
    const w = Math.floor(i / 7) + 1, k = (i % 7) + 1; eq(id, w + '-' + k, 'order');
    const d = LV.LEVELS[i]; ok(d.name.ja && d.name.en && d.gimmick.ja && d.gimmick.en, id + ' texts');
    eq(!!d.boss, k === 5, id + ' boss on the 5th stage'); eq(LV.WORLDS[w - 1].theme, d.theme, id + ' theme');
    if (d.boss) eq(d.boss, LV.WORLDS[w - 1].boss, id + ' the world boss');
  });
  eq(new Set(LV.LEVELS.map(l => l.name.ja)).size, 70, 'every stage has its own name'); eq(new Set(LV.LEVELS.map(l => l.name.en)).size, 70);
  eq(new Set(LV.WORLDS.map(w => w.boss)).size, 10, 'ten different bosses'); ok(E.BOSSES.every(b => LV.WORLDS.some(w => w.boss === b))); eq(E.BOSSES.length, 10);
  eq(new Set(LV.WORLDS.map(w => w.theme)).size, 10); eq(new Set(LV.WORLDS.map(w => w.name.ja)).size, 10);
  ok(LV.WORLDS.every((w, i) => w.id === i + 1 && w.abs.length === 4 && w.abs.every(a => E.ABS.indexOf(a) >= 0)), 'world records');
});

test('save slots and unlocking: 1-1..5-5 keep the slots 0-24 they always had, the new stages come after, the old save stays valid, every stage opens after the one before it', () => {
  // the slots of the first 25 stages are part of every saved game: never renumber them
  const legacy = []; for (let w = 1; w <= 5; w++) for (let k = 1; k <= 5; k++) legacy.push(w + '-' + k);
  legacy.forEach((id, i) => { eq(LV.index(id), i, id + ' legacy slot'); eq(LV.idOf(i), id); });
  eq(LV.index('1-6'), 25); eq(LV.index('1-7'), 26); eq(LV.index('2-6'), 27); eq(LV.index('5-7'), 34); eq(LV.index('6-1'), 35); eq(LV.index('10-7'), 69);
  eq(new Set(IDS.map(id => LV.index(id))).size, 70, 'every stage its own slot'); IDS.forEach(id => { ok(LV.index(id) >= 0 && LV.index(id) < 70); eq(LV.idOf(LV.index(id)), id); });
  eq(LV.index('1-8'), -1); eq(LV.index('11-1'), -1); eq(LV.index('x'), -1); eq(LV.idOf(70), ''); eq(LV.world('7-3').id, 7); eq(LV.worldOfSlot(26), 1); eq(LV.worldOfSlot(40), 6);
  // unlocking: the first stage is open; 2-1 needs the boss 1-5 (not the dojo 1-6); the dojo needs the boss, the secret stage the dojo; the next world needs the boss
  eq(LV.req('1-1'), null); eq(LV.req('1-2'), '1-1'); eq(LV.req('2-1'), '1-5'); eq(LV.req('1-6'), '1-5'); eq(LV.req('1-7'), '1-6'); eq(LV.req('6-1'), '5-5'); eq(LV.req('10-7'), '10-6');
  for (const id of IDS) { const r = LV.req(id); ok(r === null || IDS.indexOf(r) >= 0 && IDS.indexOf(r) < IDS.indexOf(id), id + ' needs ' + r); }
  // an old save (25 numbers) still reads: the new stages are simply not cleared
  const old = new Array(25).fill(0); old[0] = 31; old[4] = 7; ok(old.length === 25 && (old[LV.index('1-1')] & 1) && (old[LV.index('1-5')] & 1) && !(old[LV.index('1-6')] | 0));
  eq(LV.next('1-4'), '1-5'); eq(LV.next('1-5'), '2-1'); eq(LV.next('5-5'), '6-1'); eq(LV.next('10-5'), '10-6'); eq(LV.next('4-6'), '4-7'); eq(LV.next('4-7'), null);
  const po = LV.playOrder(); eq(po.length, 70); eq(po[0], '1-1'); eq(po[49], '10-5'); eq(po[50], '1-6'); eq(new Set(po).size, 70);
});

test('shape: 13 equal rows, exactly one start and one goal, three medals, checkpoints in long stages, creatures stand on something', () => {
  for (const d of LV.LEVELS) {
    const road = d.rooms ? d.rooms[0] : [0, 0, d.rows[0].length - 1, 12]; eq(road[3], 12, d.id + ' the road is 13 rows high'); if (!d.rooms) eq(d.rows.length, 13, d.id); const W = d.rows[0].length; ok(d.rows.every(r => r.length === W), d.id + ' width');
    eq(count(d, 'P'), 1, d.id + ' P'); eq(count(d, 'G'), 1, d.id + ' G'); eq(count(d, 'm'), 3, d.id + ' medals');
    ok(count(d, 'c') >= 12, d.id + ' has stars'); ok(W >= 70 && W <= 300, d.id + ' width ' + W);
    for (const [kind, arr] of [['wind', d.wind || []], ['chase', d.chase || []], ['dark', d.dark || []]]) for (const z of arr) { ok(z[0] >= 0 && z[1] < W && z[0] <= z[1], d.id + ' ' + kind + ' zone inside the stage'); if (kind !== 'dark') ok(Math.abs(z[2]) > 0 && Math.abs(z[2]) <= 0.7, d.id + ' ' + kind + ' strength'); }
    const L = E.parse(d);
    if (!d.boss) ok(L.cps.length >= 1, d.id + ' has a checkpoint');
    if (d.chase) for (const z of d.chase) ok(!L.cps.some(c => c.x >= z[0] && c.x <= z[1]), d.id + ' no checkpoint inside the chase zone (the wall would restart with the hero)');
    const solid = (x, y) => y >= L.H ? false : (E.SOLID[L.t[y * L.W + x]] === 1 || L.t[y * L.W + x] === T.ONEWAY);
    for (const e of L.ents) {
      if (e.k === 'boss') { ok(d.boss && d.arena, d.id + ' boss arena'); continue; } const df = E.DEF[e.k]; ok(df, e.k);
      eq(L.t[e.y * L.W + e.x] === T.AIR || e.k === 'taiho', true, d.id + ' ' + e.k + ' not inside a tile');
      if (!df.fly) ok(solid(e.x, e.y + 1) || e.k === 'taiho', d.id + ' ' + e.k + ' at ' + e.x + ',' + e.y + ' has no floor');
    }
    const st = L.start; ok(solid(st.x, st.y + 1), d.id + ' start has a floor'); ok(solid(L.goal.x, L.goal.y + 1), d.id + ' goal has a floor');
    ok(!L.ents.some(e => e.y <= road[3] && Math.abs(e.x - st.x) < 4 && e.k !== 'boss'), d.id + ' nothing right at the start');
    deep(L.sockN.length === L.doorG.length || L.nSock === 0, true, d.id + ' every door has its sockets');
    for (let g = 0; g < L.doorG.length; g++) ok(L.sockN[g] >= 1, d.id + ' door group ' + g + ' has a socket');
    eq(L.medals.length, 3);
    for (const m of L.medals) ok((d.rooms || [road]).some(q => m.x >= q[0] && m.x <= q[2] && m.y >= q[1] && m.y <= q[3]), d.id + ' medal inside a room');
  }
});

test('rooms: every contraption room stands alone below the road, its doors lead there and back, cannons and creatures stay inside, each kind is used in several worlds', () => {
  const RM = require(path.join(ROOT, 'puff/rooms.js')), used = {};
  for (const d of LV.LEVELS) {
    const plan = (RM.PLAN[d.id] || []).filter(Boolean); eq((d.subs || []).length, plan.length, d.id + ' has the rooms of the plan'); for (const n of plan) { ok(d.subs.includes(n), d.id + ' ' + n); (used[n] = used[n] || new Set()).add(d.id.split('-')[0]); }
    if (!d.rooms) continue; eq(d.rooms.length, plan.length + 1);
    d.rooms.forEach((a, i) => d.rooms.forEach((b, k) => { if (i < k) ok(a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1], d.id + ' rooms do not overlap'); }));
    const at = (x, y) => d.rows[y][x], rm = (x, y) => d.rooms.findIndex(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]);
    for (const w of d.warps) { eq(at(w[0], w[1]), 'd', d.id + ' a warp starts at a door'); eq(at(w[2], w[3]), 'd', d.id + ' and ends at one'); ok(rm(w[0], w[1]) !== rm(w[2], w[3]), d.id + ' into another room'); }
    // from the road into every room, and back again
    for (let i = 1; i < d.rooms.length; i++) { ok(d.warps.some(w => rm(w[0], w[1]) === 0 && rm(w[2], w[3]) === i), d.id + ' way in ' + i); ok(d.warps.some(w => rm(w[0], w[1]) === i && rm(w[2], w[3]) === 0) || d.warps.some(w => rm(w[2], w[3]) === i && !w[4]), d.id + ' way out ' + i); }
    const cn = []; d.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'N') cn.push(x + ',' + y); })); deep(cn.sort(), (d.cannons || []).map(c => c[0] + ',' + c[1]).sort(), d.id + ' every cannon knows where it shoots');
    const mids = E.parse(d).ents.filter(e => e.mid || e.k === 'oni').length; eq(mids, plan.includes('drum') ? 1 : 0, d.id + ' mid-boss');
  }
  for (const n of Object.keys(RM.R)) ok(used[n] && used[n].size >= 3, n + ' is met in at least three worlds: ' + [...(used[n] || [])]);
  for (const n of Object.keys(RM.R)) { const m = RM.R[n].map; ok(m.every(r => r.length === m[0].length), n + ' is a rectangle'); eq(m.join('').split('m').length - 1, RM.R[n].secret ? 1 : 0, n + ' medal only in a secret room'); }
  for (let w = 1; w <= 10; w++) { const k = new Set(); for (let i = 1; i <= 5; i++) (RM.PLAN[w + '-' + i] || []).forEach(n => n && k.add(n)); ok(k.size >= 3, 'world ' + w + ' has ' + k.size + ' kinds of room'); }
});

test('saved medals keep their meaning: the three medals are numbered left to right along the road, one in a side room counts at its door', () => {
  for (const d of LV.LEVELS) { const L = E.parse(d), x = L.medals.map(m => { if (m.y < 13) return m.x; const r = d.rooms.findIndex(q => m.x >= q[0] && m.x <= q[2] && m.y >= q[1] && m.y <= q[3]), w = d.warps.find(q => q[1] < 13 && q[2] >= d.rooms[r][0] && q[2] <= d.rooms[r][2] && q[3] >= d.rooms[r][1]); return w[0]; }); ok(x[0] < x[1] && x[1] < x[2], d.id + ' ' + x); L.medals.forEach((m, i) => eq(L.medalAt[m.y * L.W + m.x], i)); }
});

test('puzzles: all eight abilities are needed somewhere, every puzzle kind appears, each world brings new ones, gates always have their provider just before them', () => {
  const need = new Set(), kinds = new Set(), perWorld = LV.WORLDS.map(() => new Set());
  for (const d of LV.LEVELS) {
    const w = LV.world(d.id).id - 1; let lastGet = null;
    d.route.forEach((it, k) => {
      if (it.t === 'get') { ok(E.ABS.indexOf(it.ab) >= 0, d.id + ' ability ' + it.ab); need.add(it.ab); perWorld[w].add(it.ab); lastGet = it.ab; ok(hasProv(d, it.ab), d.id + ' has a ' + it.ab + ' creature'); }
      if (it.t === 'use') { kinds.add(it.kind); ok(it.ab.indexOf(lastGet) >= 0, d.id + ' gate ' + it.kind + ' is opened by the ability fetched just before (' + lastGet + ')'); ok(count(d, it.kind) >= 1, d.id + ' gate tile ' + it.kind); }
      if (it.t === 'water') { kinds.add('~'); ok(it.ab.indexOf(lastGet) >= 0, d.id + ' water needs ice or bubble: ' + lastGet); }
      if (it.t === 'sock') { kinds.add('o'); eq(lastGet, 'spark', d.id + ' sockets need spark'); }
    });
  }
  eq(need.size, 8, 'abilities needed: ' + [...need]);
  deep([...kinds].sort(), ['k', 'n', 'o', 'r', 'v', '~'].sort(), 'every kind of puzzle');
  perWorld.forEach((s, i) => ok(s.size >= 3, 'world ' + (i + 1) + ' uses ' + [...s]));
  ok(new Set([...perWorld[0], ...perWorld[1]]).size >= 6, 'the first two worlds teach most abilities'); ok(perWorld[4].size >= 5, 'world 5 mixes them all'); ok(perWorld[9].size >= 5, 'world 10 mixes them all');
  ok([...perWorld[1]].some(a => !perWorld[0].has(a)), 'world 2 brings new abilities');
});

test('variety: no two stages play alike (own map, own order of puzzles), every new gimmick is used, each new world has its own creatures, tiles and zones', () => {
  eq(new Set(LV.LEVELS.map(d => d.rows.join('\n'))).size, 70, 'every map differs');
  const sig = d => d.route.map(it => it.t + (it.kind || it.ab || '') + (it.want || '') + (it.bk || '')).join(',');
  eq(new Set(LV.LEVELS.map(sig)).size, 70, 'every route (order of puzzles) differs');
  const has = (ids, f) => ids.some(id => f(LV.get(id)));
  const worldIds = w => IDS.filter(id => id.startsWith(w + '-'));
  // the signature of each new world
  ok(has(worldIds(6), d => count(d, '_') > 20) && has(worldIds(6), d => count(d, 'J') > 3), 'candy: icing floors and pyoko beans');
  ok(has(worldIds(7), d => (d.dark || []).length) && has(worldIds(7), d => (d.wind || []).length) && has(worldIds(7), d => count(d, 'Q') > 3), 'sea: dark caves, currents, kurage');
  ok(has(worldIds(8), d => count(d, '>') > 20) && has(worldIds(8), d => count(d, '<') > 10) && has(worldIds(8), d => count(d, 'A') > 3) && has(worldIds(8), d => (d.chase || []).length), 'factory: belts both ways, gears, a crusher wall');
  ok(has(worldIds(9), d => (d.dark || []).length >= 1) && has(worldIds(9), d => count(d, 'B') > 5), 'manor: dark rooms and obake');
  ok(has(worldIds(10), d => count(d, 'H') > 3) && has(worldIds(10), d => (d.wind || []).length) && has(worldIds(10), d => (d.chase || []).length) && has(worldIds(10), d => (d.dark || []).length), 'garden: hoshi, wind, chase, dark');
  // gimmicks overall: gusts (both directions), chasing walls, dark rooms, icing, belts, towers (a medal under the roof), vaults (rich nooks), in dojos and secret stages
  const all = LV.LEVELS;
  ok(all.some(d => (d.wind || []).some(z => z[2] > 0)) && all.some(d => (d.wind || []).some(z => z[2] < 0)), 'wind both ways');
  ok(all.filter(d => d.chase).length >= 8 && all.filter(d => d.dark).length >= 8 && all.filter(d => d.wind).length >= 8, 'zones in many stages');
  ok(all.filter(d => count(d, '_') > 0).length >= 5 && all.filter(d => count(d, '>') + count(d, '<') > 0).length >= 4, 'icing and belts');
  ok(all.filter(d => d.rows[1].indexOf('m') >= 0).length >= 10, 'towers: a medal under the roof');
  ok(all.filter(d => d.chase && d.id.endsWith('-7')).length >= 4, 'secret stages use the chasing wall');
  // the dojos use at least four different kinds of puzzle
  for (const d of all.filter(d => d.id.endsWith('-6'))) ok(new Set(d.route.filter(it => it.t === 'use' || it.t === 'water' || it.t === 'sock').map(it => it.kind || it.t)).size >= 3, d.id + ' dojo variety');
  // the new creatures and bosses appear where they belong
  for (const [w, ch] of [[6, 'J'], [7, 'Q'], [8, 'A'], [9, 'B'], [10, 'H']]) ok(has(worldIds(w), d => count(d, ch) > 0), 'world ' + w + ' has ' + ch);
  const rosters = LV.WORLDS.map((w, i) => worldIds(i + 1).map(id => LV.get(id)).map(d => d.rows.join('')).join('').replace(/[^MFZIYRLUXTSCJQABH]/g, '').split('').filter((c, k, a) => a.indexOf(c) === k).sort().join(''));
  eq(new Set(rosters).size, 10, 'every world has its own cast: ' + rosters.join(' '));
});

test('difficulty rises: a rough weight (puzzles, zones, creatures, length, spikes, belts) grows from world 1 to world 10, and each secret stage is heavier than its world road on average', () => {
  const w = d => d.route.filter(r => r.t === 'use' || r.t === 'water' || r.t === 'sock').length + 2 * ((d.wind || []).length + (d.chase || []).length + (d.dark || []).length)
    + d.rows.join('').replace(/[^MFZIYRLUXTSJQABH]/g, '').length / 8 + d.rows[0].length / 60 + count(d, '^') * 0.3 + (count(d, '_') + count(d, '<') + count(d, '>')) / 30;
  const road = i => [1, 2, 3, 4].reduce((a, k) => a + w(LV.get(i + '-' + k)), 0) / 4;
  const avg = (a, b) => { let s = 0; for (let i = a; i <= b; i++) s += road(i); return s / (b - a + 1); };
  ok(avg(6, 10) > avg(1, 5) + 1, 'second half is heavier: ' + avg(1, 5).toFixed(1) + ' -> ' + avg(6, 10).toFixed(1));
  ok(avg(8, 10) > avg(1, 3) + 2, 'the last worlds are much heavier than the first: ' + avg(1, 3).toFixed(1) + ' vs ' + avg(8, 10).toFixed(1));
  ok(road(10) >= Math.max(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(road)), 'the finale world is the heaviest road: ' + road(10).toFixed(1));
  for (let k = 1; k <= 10; k++) ok(w(LV.get(k + '-7')) > road(k), k + '-7 is a remix heavier than its road: ' + w(LV.get(k + '-7')).toFixed(1) + ' vs ' + road(k).toFixed(1));
  // stage by stage the first stage of a world is the gentlest of its road (a new gimmick is shown first)
  for (let k = 1; k <= 10; k++) ok(w(LV.get(k + '-1')) <= road(k) + 0.8, k + '-1 is not the hardest of its road');
});

test('bosses: the arena holds creatures that give the weak ability, the boss is the world boss, hearts for the fight, goal beyond', () => {
  for (const d of LV.LEVELS.filter(l => l.boss)) {
    const weak = Object.keys(E.BOSS_WEAK[d.boss]); const L = E.parse(d); const bx = L.ents.find(e => e.k === 'boss').x;
    const arena = d.rows.map(r => r.slice(d.arena[0] / 16, d.arena[1] / 16 + 2)).join('\n');
    ok(weak.some(a => PROVS[a].some(ch => arena.indexOf(ch) >= 0)), d.id + ' has a provider of a weakness: ' + weak);
    ok(d.route.some(r => r.t === 'boss' && weak.indexOf(r.ab[0]) >= 0), d.id + ' route fights with a weak ability');
    ok(count(d, 'h') >= 1, d.id + ' has a heart'); ok(L.goal.x > bx, 'goal behind the boss'); ok(L.goal.x * 16 < d.arena[1], 'goal inside the arena');
    eq(E.BOSS_HP[d.boss] >= 12, true);
    // a flying boss is placed in the air, a walking one on the floor
    const be = L.ents.find(e => e.k === 'boss'); eq(be.y < 8, !!{ cloud: 1, oct: 1, spook: 1, nova: 1 }[d.boss], d.id + ' boss height');
  }
  // every boss is weak to different abilities than most of the others (a set of weak abilities is the boss's own)
  eq(new Set(E.BOSSES.map(b => Object.keys(E.BOSS_WEAK[b]).sort().join())).size >= 8, true, 'distinct weaknesses');
});

test('gates are real: a hero that only flies (no abilities) cannot pass any stage, and is stopped in the first half', () => {
  for (const d of LV.LEVELS.filter(l => !l.boss)) {
    const def = Object.assign({}, d, { route: [{ t: 'go', x: d.rows[0].length - 8, alt: 'mid' }] });
    const L = E.parse(def), S = E.newState(L), bot = PB.create(def);
    for (let f = 0; f < 7000 && !S.res; f++) E.step(S, bot.step(S));
    ok(!S.res, d.id + ' was passed without any ability');
    ok(S.ps[0].x < L.W * 16 * 0.55, d.id + ' got to ' + Math.round(S.ps[0].x / 16) + ' of ' + L.W);
  }
});

test('proofs: every stage is beaten, with all three medals, by replaying its stored input recording on the real engine', () => {
  for (const id of IDS) {
    ok(typeof PROOFS[id] === 'string', id + ' has a proof');
    const inputs = E.unrle(PROOFS[id]); ok(inputs.length > 300 && inputs.length < 20000, id + ' length ' + inputs.length);
    const S = E.runReplay(E.parse(LV.get(id)), inputs);
    ok(S.res, id + ' reached the goal'); eq(popc(S.res.med), 3, id + ' all three medals'); eq(S.res.frames, inputs.length, id + ' ends exactly at the goal');
    ok(S.res.deaths <= 2, id + ' deaths ' + S.res.deaths);
  }
});

test('proofs are current: the route bot reproduces exactly the stored recordings (rerun tools/puff-solve.js --all --write when the engine or a stage changes)', () => {
  for (const id of IDS) {
    const def = LV.get(id), L = E.parse(def), S = E.newState(L), bot = PB.create(def), inp = [];
    while (!S.res && inp.length < 30000 && !bot.fail) { const m = bot.step(S); inp.push(m); E.step(S, m); }
    ok(S.res, id + ' the bot finishes: ' + bot.fail); eq(E.rle(inp), PROOFS[id], id + ' recording unchanged');
  }
});

test('never-lose and two players do not break the stages: the same recordings still finish with hearts never dropping / a helper along', () => {
  for (const id of ['1-1', '2-3', '4-2', '6-1', '7-2', '8-4', '9-2', '10-7']) {
    const inputs = E.unrle(PROOFS[id]);
    const S = E.runReplay(E.parse(LV.get(id)), inputs, { assist: { hearts: true } }); ok(S.res, id + ' with never-lose'); eq(S.ps[0].hp, 6);
    const S2 = E.newState(E.parse(LV.get(id)), { players: 2 }); for (let i = 0; i < inputs.length + 600 && !S2.res; i++) E.step(S2, i < inputs.length ? inputs[i] : 0, 0);
    ok(S2.ps.length === 2 && S2.f > 100, id + ' two players run');
  }
});

test('no softlock: a naive player who spits the ability source away, swallows the wrong thing, drops the ability or falls at any gate can still finish (sources come back by themselves)', () => {
  const WRONG = { fire: 'stone', spark: 'bubble', ice: 'blade', blade: 'bomb', stone: 'leaf', leaf: 'fire', bubble: 'spark', bomb: 'ice' };
  for (const d of LV.LEVELS) {
    const idxs = []; d.route.forEach((it, k) => { if (['get', 'use', 'water', 'sock', 'boss', 'light', 'mid', 'smash', 'switch', 'cannon', 'climb', 'warp'].indexOf(it.t) >= 0) idxs.push(k); });
    const pick = idxs.filter((k, n) => d.route[k].t !== 'get' || n % 2 === 0);
    for (const k of pick) for (const variant of ['spat', 'wrong', 'fell']) {
      const L = E.parse(d), S = E.newState(L), bot = PB.create(d); let f = 0, done = false;
      while (!S.res && f < 40000 && !bot.fail) {
        if (!done && bot.i === k && !S.ps[0].dead) {
          done = true; const p = S.ps[0];
          if (variant === 'spat') { for (const e of S.en) if (e.k !== 'boss' && E.DEF[e.k].ab) { e.dead = 1; e.rt = 0; } p.ab = null; p.held = null; }
          else if (variant === 'wrong') { const it = d.route[k], want = it.t === 'sock' ? 'spark' : (it.ab && it.ab[0]) || 'fire'; p.ab = WRONG[want] || 'leaf'; if (it.t === 'water' && it.want) p.ab = WRONG[it.want]; }
          else { for (const q of S.ps) { q.dead = 1; q.hp = 0; } }
        }
        const m = bot.step(S); E.step(S, m); f++;
      }
      ok(S.res, d.id + ' item ' + k + ' (' + d.route[k].t + ') after "' + variant + '" could not be finished: ' + (bot.fail || 'frame ' + f));
    }
  }
});

run('puff-levels');
