#!/usr/bin/env node
// ころがし工房ゴルフ：世界めぐり（コース23〜30）のホールを作る道具。
//   node tools/minigolf-tour.js [--course 23,24] [--jobs 2]   … 9つの番号ごとに、形（12種）と その世界の しかけを 組み合わせ、答えと 人のまねで 確かめて えらぶ
// 結果は minigolf/holes-tour.js と tools/tests/minigolf-solutions-gen.json。1ホール きまるたびに 書く。もう きまった ホールは 作り直さない（--replace で 作り直す）
// えらび方：3打以上の道・でたらめの1打では入らない・人のまねの成功率が目安の中・ほかのどのホールとも形が似ていない（裏がえしも）
'use strict';
const fs = require('fs'), path = require('path'), { fork } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), MG = require(path.join(ROOT, 'minigolf/engine.js')), HU = require('./tests/minigolf-human.js');
const FILE = path.join(ROOT, 'minigolf/holes-tour.js'), SOL = path.join(__dirname, 'tests/minigolf-solutions-gen.json');
const r2 = v => Math.round(v * 20) / 20, R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => p.map(r2));
const ring = (cx, cy, rx, ry, n, a0) => Array.from({ length: n }, (_, i) => { const a = (a0 || 0) + (i + 0.5) / n * Math.PI * 2; return [r2(cx + Math.cos(a) * rx), r2(cy + Math.sin(a) * ry)]; });
// 12の形。spots：しかけを置ける場所 [x, y, 広さ, 道の向き（度）]
const SHAPES = {
  donut: q => ({ poly: ring(4.5, 7.5, 4.1, 6.3, 16), blocks: [ring(4.5, 7.5, 1.4 + q() * 0.5, 2.3 + q() * 0.4, 12), R(0.4, 7.3, 3, 7.6), R(4, 3.7, 8.8, 4), R(7.2, 9.6, 8.6, 9.9)], tee: [4.5, 12.6], cup: [4.5, 2.7], spots: [[7.3, 7.0, 1, -90], [2.2, 4.6, 1, -90]] }),
  spiral: () => ({ poly: [[2, 1], [7, 1], [8.5, 2.5], [8.5, 12.5], [7, 14], [0.5, 14], [0.5, 2.5]], blocks: [R(2.8, 3.4, 3.1, 14), R(3.1, 3.4, 6.2, 3.7), R(5.9, 3.7, 6.2, 9)], tee: [1.65, 12.8], cup: [4.5, 5.2], spots: [[1.65, 7.5, 1, -90], [7.35, 7.6, 1, 90], [4.5, 12.4, 1.2, 180]] }),
  snake: () => ({ poly: [[0.5, 14.5], [0.5, 7], [2, 5.6], [0.5, 4], [0.5, 1], [7, 1], [8.5, 2.5], [8.5, 8.2], [7, 9.7], [8.5, 11], [8.5, 14.5]], blocks: [R(0.5, 9.7, 5.3, 10), R(3.4, 5.3, 8.5, 5.6)], tee: [1.8, 12.4], cup: [6.9, 3.1], spots: [[4.4, 12.4, 1.2, 0], [4.5, 7.6, 1.2, 180], [3, 3.1, 1.2, 0]] }),
  uturn: () => ({ poly: [[2.2, 1], [6.8, 1], [8.5, 2.7], [8.5, 14], [5.6, 14], [5.6, 4.8], [3.4, 4.8], [3.4, 14], [0.5, 14], [0.5, 2.7]], tee: [1.95, 12.8], cup: [7.05, 12.3], spots: [[1.95, 8, 1.1, -90], [7.05, 8.3, 1.1, 90], [4.5, 2.9, 1.3, 0]] }),
  waist: q => ({ poly: [[1, 14.5], [8, 14.5], [8, 10.8], [5.5, 8.3], [5.5, 7], [8, 4.5], [8, 1], [1, 1], [1, 4.5], [3.5, 7], [3.5, 8.3], [1, 10.8]], blocks: [R(3.5, 9.6, 5.5, 9.9), R(3.4, 5.4, 5.6, 5.7)], tee: [2 + q() * 5, 13.4], cup: [2 + q() * 5, 2.3], spots: [[4.5, 11.2, 1.2, -90], [4.5, 3.9, 1.1, -90]] }),
  plus: () => ({ poly: [[3, 14.5], [3, 9.6], [0.5, 9.6], [0.5, 5.4], [3, 5.4], [3, 1], [6, 1], [6, 5.4], [8.5, 5.4], [8.5, 9.6], [6, 9.6], [6, 14.5]], blocks: [R(1.9, 7.3, 7.1, 7.6), R(3, 4.4, 4.9, 4.7)], tee: [4.5, 13.4], cup: [3.7, 2], spots: [[4.5, 11, 1.2, -90], [2, 8.6, 0.9, 180], [6.6, 6.4, 0.9, 180]] }),
  zigzag: () => ({ poly: [[0.5, 14.8], [0.5, 11], [4.8, 8.6], [0.5, 6.2], [0.5, 1], [4.6, 1], [4.6, 4.2], [8.5, 6.8], [8.5, 10.2], [4, 12.8], [4, 14.8]], tee: [2.2, 13.7], cup: [2.5, 2.3], spots: [[6.6, 8.6, 1.3, -90], [2.6, 4.9, 1.2, -90]] }),
  island: q => { const a = 90 + (q() - 0.5) * 150, c = [4.5, 4.3], arc = [], W = 28; for (let i = 0; i <= 14; i++) { const t = (a + W + (360 - 2 * W) * i / 14) * Math.PI / 180; arc.push([r2(c[0] + Math.cos(t) * 2.9), r2(c[1] + Math.sin(t) * 2.9)]); } for (let i = 14; i >= 0; i--) { const t = (a + W + (360 - 2 * W) * i / 14) * Math.PI / 180; arc.push([r2(c[0] + Math.cos(t) * 1.75), r2(c[1] + Math.sin(t) * 1.75)]); } return { poly: [[0.5, 2.5], [2, 1], [7, 1], [8.5, 2.5], [8.5, 14.8], [0.5, 14.8]], blocks: [R(0.5, 10.6, 5.6, 10.9), R(4.4, 8.6, 8.5, 8.9)], ink: [arc], tee: [2 + q() * 5, 13.6], cup: c, spots: [[4.5, 10.6, 1.5, -90], [2, 8.4, 1, 0]] }; },
  diamond: q => ({ poly: [[4.5, 0.6], [8.6, 7.5], [4.5, 14.8], [0.4, 7.5]], blocks: [R(2.1, 8.2, 8.3, 8.5), R(1.6, 5.6, 5.9, 5.9), R(4.2, 3.4, 6.2, 3.7)], tee: [4.5, 13], cup: [4.5, 2.6], spots: [[4.5, 7.05, 0.8, 0], [6.9, 5.9, 0.7, -90], [4.5, 11.3, 1, -90]] }),
  tee: q => ({ poly: [[3, 14.8], [3, 6.2], [0.5, 6.2], [0.5, 2.5], [2, 1], [7, 1], [8.5, 2.5], [8.5, 6.2], [6, 6.2], [6, 14.8]], blocks: [R(2.9, 3.9, 3.2, 6.2), R(5.8, 3.9, 6.1, 6.2), R(4.2, 9.2, 6, 9.5)], tee: [4.5, 13.6], cup: [q() < 0.5 ? 1.6 : 7.4, 4.9], spots: [[4.5, 11.2, 1.1, -90], [4.5, 2.6, 1.1, 0]] }),
  eight: () => ({ poly: [[1, 3.2], [2.6, 1], [6.4, 1], [8, 3.2], [8, 5.8], [6.1, 7.7], [8, 9.6], [8, 12.2], [6.4, 14.4], [2.6, 14.4], [1, 12.2], [1, 9.6], [2.9, 7.7], [1, 5.8]], blocks: [ring(4.5, 4.6, 1.15, 1.15, 8), ring(4.5, 10.8, 1.15, 1.15, 8)], tee: [4.5, 13.2], cup: [4.5, 2.2], spots: [[4.5, 7.7, 1.2, -90], [2.1, 10.8, 0.95, -90], [6.9, 4.6, 0.95, -90]] }),
  stairs: () => ({ poly: [[0.5, 14.8], [0.5, 10.6], [2.3, 10.6], [2.3, 7], [4.1, 7], [4.1, 3.6], [5.4, 3.6], [5.4, 1], [8.5, 1], [8.5, 5.8], [7.1, 5.8], [7.1, 9.2], [5.3, 9.2], [5.3, 12.8], [3.5, 12.8], [3.5, 14.8]], blocks: [R(0.5, 11.6, 2.4, 11.9), R(2.3, 8.5, 4.6, 8.8), R(4.6, 5.9, 7.1, 6.2)], tee: [1.9, 13.6], cup: [7, 2.3], spots: [[3.8, 10.4, 1.2, -60], [5.6, 6.9, 1.2, -60]] }),
};
const ORDER = Object.keys(SHAPES);
// しかけ。s：場所 [x, y, 広さ, 道の向き]
const vec = (d, l) => [r2(Math.cos(d * Math.PI / 180) * l), r2(Math.sin(d * Math.PI / 180) * l)];
const box = (s, k) => { const w = s[2] * (k || 1.15) + 0.2, a = s[3] * Math.PI / 180, al = Math.abs(Math.cos(a)) > 0.8; return al ? R(s[0] - 1.25, s[1] - w - 0.6, s[0] + 1.25, s[1] + w + 0.6) : R(s[0] - w - 0.6, s[1] - 1.25, s[0] + w + 0.6, s[1] + 1.25); };
const add = (h, k, v) => { (h[k] = h[k] || []).push(v); };
const F = {
  pond: (h, s, q) => { const r = s[2] * (0.42 + q() * 0.16); add(h, 'ink', ring(s[0] + (q() - 0.5) * 0.5, s[1], r * 1.15, r, 10)); },
  stream: (h, s, q) => add(h, 'belts', { p: box(s), v: vec(s[3] + (q() < 0.5 ? 60 : -60), 1.6 + q() * 0.9) }),
  wave: (h, s, q) => add(h, 'belts', { p: box(s, 1.3), v: vec(s[3] + (q() < 0.5 ? 90 : -90), 1.8 + q()) }),
  belt: (h, s, q) => add(h, 'belts', { p: box(s), v: vec(s[3] + [0, 90, -90, 180][q() * 4 | 0], 1.5 + q() * 0.7) }),
  ice: (h, s) => add(h, 'ice', box(s, 1.7)),
  sand: (h, s, q) => add(h, 'sand', ring(s[0] + (q() - 0.5) * s[2], s[1] + (q() - 0.5) * 0.6, s[2] * (0.5 + q() * 0.2), 0.7, 9)),
  wind: (h, s, q) => add(h, 'winds', { p: box(s, 1.7), g: vec(s[3] + (q() < 0.5 ? 90 : -90), 7 + q() * 4), per: [3, 4, 5][q() * 3 | 0], ph: r2(q()) }),
  disc: (h, s, q) => { const r = r2(Math.max(1, s[2])); add(h, 'discs', { x: r2(s[0]), y: r2(s[1]), r, w: (q() < 0.5 ? 1 : -1) * r2(1.8 + q() * 0.6) }); add(h, 'posts', [r2(s[0]), r2(s[1]), 0.34]); },
  jelly: (h, s, q) => { const o = s[2] * 0.5, d = q() < 0.5 ? 1 : -1; add(h, 'bumpers', [r2(s[0] + o * d), r2(s[1] - 0.3), 0.36]); if (s[2] > 1.1) add(h, 'bumpers', [r2(s[0] - o * d), r2(s[1] + 0.8), 0.3]); },
  posts: (h, s, q) => { add(h, 'posts', [r2(s[0] - s[2] * 0.45), r2(s[1] + (q() - 0.5)), 0.26]); add(h, 'posts', [r2(s[0] + s[2] * 0.5), r2(s[1] + (q() - 0.5)), 0.26]); },
  gear: (h, s, q) => { add(h, 'gears', { x: r2(s[0]), y: r2(s[1]), r: r2(Math.max(0.65, s[2] * 0.72)), arms: 2 + (q() * 2 | 0), w: (q() < 0.5 ? 1 : -1) * r2(1 + q() * 0.6) }); },
  slope: (h, s, q) => add(h, 'slopes', { p: box(s, 1.4), g: vec(s[3] + (q() < 0.5 ? 100 : -100), 2.2 + q() * 1.2) }),
  planet: (h, s, q) => { add(h, 'wells', [r2(s[0]), r2(s[1]), r2(s[2] * 2 + 0.4), r2(4 + q() * 3)]); add(h, 'posts', [r2(s[0]), r2(s[1]), r2(0.34 + q() * 0.14)]); },
  push: (h, s, q) => { add(h, 'wells', [r2(s[0]), r2(s[1]), r2(s[2] * 1.7 + 0.3), -r2(5 + q() * 3)]); },
};
const WORLD = {
  23: { f: ['stream', 'pond', 'stream', 'posts'], from: 0 }, 24: { f: ['wave', 'sand', 'wave', 'pond'], from: 5 }, 25: { f: ['ice', 'posts', 'ice', 'slope'], from: 2 }, 26: { f: ['wind', 'sand', 'wind', 'posts'], from: 7 },
  27: { f: ['disc', 'jelly', 'disc', 'posts'], from: 4 }, 28: { f: ['jelly', 'belt', 'jelly', 'belt'], from: 1 }, 29: { f: ['gear', 'pond', 'belt', 'gear'], from: 8 }, 30: { f: ['planet', 'planet', 'push', 'planet'], from: 3 },
};
const NAMES = {
  23: [['太鼓橋', 'Arched Bridge'], ['うずまき小川', 'Curling Brook'], ['飛び石', 'Stepping Stones'], ['竹のこみち', 'Bamboo Lane'], ['茶室の前', 'Tea House'], ['四つ辻', 'Crossway'], ['いなずま水路', 'Zigzag Channel'], ['はすの浮島', 'Lotus Isle'], ['花いかだ', 'Petal Raft']],
  24: [['桟橋', 'The Pier'], ['寄せ波', 'Breakers'], ['砂の島', 'Sand Isle'], ['ひし形の潟', 'Diamond Lagoon'], ['防波堤', 'Breakwater'], ['ふたつの入り江', 'Twin Coves'], ['岩の階段', 'Rock Steps'], ['浮き輪', 'Swim Ring'], ['さざえの道', 'Turban Shell']],
  25: [['氷のつづら折り', 'Icy Bends'], ['Uの谷', 'U Valley'], ['くびれた橋', 'Narrow Neck'], ['雪の四つ角', 'Snowy Corner'], ['スキーの跡', 'Ski Tracks'], ['氷上の島', 'Isle on Ice'], ['水晶', 'Crystal'], ['ロッジ前', 'Lodge Front'], ['だるま池', 'Snowman Ponds']],
  26: [['オアシス', 'Oasis'], ['砂の結晶', 'Sand Crystal'], ['隊商の道', 'Caravan Road'], ['ふたご砂丘', 'Twin Dunes'], ['遺跡の階段', 'Ruin Steps'], ['風の輪', 'Wind Ring'], ['砂うずまき', 'Sand Spiral'], ['へび砂丘', 'Serpent Dune'], ['干上がった川', 'Dry River']],
  27: [['砂時計広場', 'Hourglass Square'], ['十字の屋台', 'Stall Cross'], ['ジグザグ列', 'Zigzag Queue'], ['池の舞台', 'Pond Stage'], ['ミラーハウス', 'Mirror House'], ['正面ゲート', 'Front Gate'], ['8の字レール', 'Figure Eight'], ['花火の階段', 'Firework Steps'], ['大きな輪', 'The Big Ring']],
  28: [['あめの渦', 'Candy Swirl'], ['チョコの川', 'Chocolate Run'], ['ドーナツ棚', 'Doughnut Rack'], ['くびれプリン', 'Pudding Waist'], ['ウエハース', 'Wafer Cross'], ['グミの坂', 'Gummy Zigzag'], ['シロップの島', 'Syrup Isle'], ['ひしもち', 'Diamond Cake'], ['こなの塔', 'Flour Tower']],
  29: [['黒い水晶', 'Black Crystal'], ['火口の柱', 'Crater Pillar'], ['ふたつの火口', 'Twin Craters'], ['溶岩の段', 'Lava Steps'], ['火の輪', 'Ring of Fire'], ['溶岩うず', 'Lava Coil'], ['へびの道', 'Serpent Path'], ['山の裏側', 'Far Side'], ['くびれ岩', 'Pinched Rock']],
  30: [['衛星軌道', 'Orbit'], ['くびれた銀河', 'Narrow Galaxy'], ['南十字', 'Southern Cross'], ['いなずま航路', 'Zigzag Course'], ['惑星の輪', "Planet's Ring"], ['ひし形星雲', 'Diamond Nebula'], ['発射台', 'Launch Pad'], ['ふたご星', 'Twin Stars'], ['宇宙の階段', 'Star Steps']],
};
const TIP = { 23: ['小川に乗ると、球が流される', 'The stream carries the ball along'], 24: ['波の帯では、球が横へ動く', 'On the wave bands the ball drifts sideways'], 25: ['氷の上は、よくすべる。弱めに打とう', 'Ice hardly slows the ball. Hit it softly'], 26: ['旗がゆれたら突風。やむのを待とう', 'When the streamers fly, a gust is blowing. Wait for it'], 27: ['回る台に乗ると、道がまがる', 'A turning floor bends the path'], 28: ['ゼリーは強くはじく', 'Jellies bounce the ball hard'], 29: ['溶岩に落ちると罰打1', 'Fall in the lava and it costs a stroke'], 30: ['惑星のそばを通ると、引きよせられる', 'Pass close to a planet and it pulls the ball in'] };

function make(course, slot, seed) {
  const q = HU.rng(course * 1009 + slot * 131 + seed * 7919); for (let i = 0; i < 5; i++) q();
  const W = WORLD[course], h = SHAPES[course === 29 && slot === 5 ? 'plus' : ORDER[(W.from + slot) % 12]](q), sp = h.spots.slice(); delete h.spots;
  const n = Math.min(sp.length, slot < 2 ? 1 + (sp.length > 2 ? 1 : 0) : 2 + (slot > 5 ? 1 : 0));
  while (sp.length > n) sp.splice(q() * sp.length | 0, 1);
  sp.forEach((s, i) => F[W.f[(i ? (q() * 4 | 0) : seed % 2 * 2)]](h, s, q));
  for (const k of ['ink', 'sand']) if (h[k]) h[k] = h[k].map(P => P.map(p => p.map(r2)));
  h.tee = h.tee.map(r2); h.cup = h.cup.map(r2);
  if (q() < 0.5) { const { mirror } = require('./tests/minigolf-levels.js'), c = MG.bbox(h.poly), X = c.x0 + c.x1, m = mirror(h); m.tee = [r2(X - h.tee[0]), h.tee[1]]; m.cup = [r2(X - h.cup[0]), h.cup[1]]; m.wells = (h.wells || []).map(w => [r2(X - w[0]), w[1], w[2], w[3]]); for (const k of Object.keys(m)) if (Array.isArray(m[k]) && !m[k].length) delete m[k]; const f = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(f) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, f(b)])) : v); return f(m); }
  return h;
}
function evaluate(course, slot, seed) {
  const h = make(course, slot, seed); h.id = course + '-' + (slot + 1); h.par = 5;
  const near = (p, x, y, r) => (p[0] - x) ** 2 + (p[1] - y) ** 2 < r * r, ends = [h.tee, h.cup];
  if (!require('./minigolf-gen.js').valid(h)) return { bad: 'invalid' };
  if (ends.some(p => (h.discs || []).some(d => near(p, d.x, d.y, d.r + 0.3)) || (h.belts || []).concat((h.winds || [])).some(b => MG.inPoly(b.p, p[0], p[1])) || (h.wells || []).some(w => near(p, w[0], w[1], w[2] * 0.75)) || (h.posts || []).some(b => near(p, b[0], b[1], b[2] + 0.5)))) return { bad: 'ends' };
  if ((h.gears || []).length && require('./tests/minigolf-levels.js').clearance(h) < 2 * MG.BALL_R + 0.02) return { bad: 'pinch' };
  if (HU.randomAce(h, 150) > 0) return { bad: 'ace' };
  const { solve } = require('./tests/minigolf-levels.js'), sol = solve(h, { beam: 4, max: 5, deadline: Date.now() + 160000 });
  if (!sol) return { bad: 'nosol' }; if (sol.strokes < 2) return { bad: 'easy' };
  const lo = 0.4, hi = slot < 3 ? 0.97 : 0.88; let best = null;
  for (let par = Math.max(2, sol.strokes); par <= Math.min(5, sol.strokes + 2); par++) { const r = HU.human(h, sol.shots, { tier: 6, n: 14, par }); if (r.rate >= lo) { best = { par, rate: r.rate }; break; } }
  if (!best) return { bad: 'hard' }; if (best.rate > hi) return { bad: 'soft' };
  h.par = best.par; return { h, shots: sol.shots, rate: best.rate, strokes: sol.strokes };
}
if (process.argv[2] === '--tour-worker') {
  process.on('message', j => { if (!j) process.exit(0); let r; const t = Date.now(); try { r = evaluate(j.c, j.s, j.seed); } catch (e) { r = { bad: 'error ' + e.message }; } process.send(Object.assign(r, j, { ms: Date.now() - t })); });
} else if (require.main === module) {
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const courses = (arg('--course') || '23,24,25,26,27,28,29,30').split(',').map(Number), J = +(arg('--jobs') || 2);
  const have = fs.existsSync(FILE) ? require(FILE).slice() : [], hand = require(path.join(ROOT, 'minigolf/holes.js')).HOLES.filter(h => +h.id.split('-')[0] < 23), { mirror } = require('./tests/minigolf-levels.js');
  if (process.argv.includes('--replace')) for (let i = have.length - 1; i >= 0; i--) if (courses.includes(+have[i].id.split('-')[0])) have.splice(i, 1);
  const base = hand.map(HU.raster).concat(hand.map(h => HU.raster(mirror(h))));
  const todo = []; for (let s = 0; s < 9; s++) for (const c of courses) if (!have.some(h => h.id === c + '-' + (s + 1))) todo.push({ c, s, seed: +(arg('--seed') || 1) });
  const order = (a, b) => { const x = a.split('-').map(Number), y = b.split('-').map(Number); return x[0] - y[0] || x[1] - y[1]; };
  const save = (h, shots) => {
    have.push(h); have.sort((a, b) => order(a.id, b.id));
    fs.writeFileSync(FILE, '// ころがし工房ゴルフ：世界めぐり（コース23〜30）。tools/minigolf-tour.js が作った。手で直さず、作り直すこと。\n(function (root) {\n  \'use strict\';\n  var H = [\n' + have.map(x => '    ' + JSON.stringify(x) + ',').join('\n') + '\n  ];\n  if (typeof module !== \'undefined\' && module.exports) module.exports = H;\n  root.MinigolfHolesTour = H;\n})(typeof globalThis !== \'undefined\' ? globalThis : typeof self !== \'undefined\' ? self : this);\n');
    const S = JSON.parse(fs.readFileSync(SOL, 'utf8')); S[h.id] = shots; fs.writeFileSync(SOL, '{\n' + Object.keys(S).sort(order).map(k => '  ' + JSON.stringify(k) + ': ' + JSON.stringify(S[k])).join(',\n') + '\n}\n');
  };
  const t0 = Date.now(); let live = 0;
  for (let k = 0; k < J; k++) {
    const w = fork(__filename, ['--tour-worker']); live++; const give = () => w.send(todo.shift() || null);
    w.on('message', r => {
      if (r.h) { const ra = HU.raster(r.h), others = base.concat(have.map(HU.raster), have.map(h => HU.raster(mirror(h)))), sim = Math.max(...others.map(o => HU.similarity(ra, o))); if (sim > 0.72) r.bad = 'alike ' + sim.toFixed(2); }
      console.log(`${r.c}-${r.s + 1} seed ${r.seed}: ${r.bad || 'par ' + r.h.par + ' human ' + Math.round(r.rate * 100) + '%'} ${Math.round(r.ms / 1000)}s  (${todo.length} left, ${Math.round((Date.now() - t0) / 1000)}s)`);
      if (r.bad) { if (r.seed < 60) todo.push({ c: r.c, s: r.s, seed: r.seed + 1 }); }
      else { const id = r.c + '-' + (r.s + 1), h = Object.assign({ id, n: NAMES[r.c][r.s], par: r.h.par }, r.h, { id, seed: r.seed }); if (r.s === 0) h.tip = TIP[r.c]; save(h, r.shots); }
      give();
    });
    w.on('exit', () => { if (--live === 0) console.log('done', have.length, Math.round((Date.now() - t0) / 1000) + 's'); }); give();
  }
}
module.exports = { make, evaluate, SHAPES, WORLD };
