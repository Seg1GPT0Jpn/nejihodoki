// からくり工房からの脱出の「計算」の中身（node でも動く）。部屋の絵とクリックの処理は room1.js〜room6.js、画面・保存・ヒントは escape/index.html。
// ・点数とランク：scoreOf（200 ＋ ヒント分 最大400 ＋ 時間分 最大400 ＝ 1部屋 最高1,000点。ランキングの値の計算。意味は変えていない）、rankOf
// ・保存 kusoge.escape.save の読み込み（readSave）と合計（recount）。合計＝おまけでない部屋のベストの合計（ランキングの値）。おまけの部屋（r6）の点数は合計に入れない
// ・部屋6「親方の蔵」のなぞの計算：荷運びの床（箱を押して印に乗せる。解けるかどうかをボットが確かめる sokoSolve）と、びんを数える3けたの錠（codeOf）
// 読み込み：ブラウザでは <script src="engine.js"></script>（window.EscapeEngine）、node では require('./escape/engine.js')。
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EscapeEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- score ----------
  function scoreOf(par, ms, hints) {
    const hp = Math.max(0, 400 - 40 * hints);
    const tp = Math.round(400 * clamp((3 * par - ms) / (2 * par), 0, 1));
    return 200 + hp + tp;
  }
  const rankOf = s => (s >= 900 ? 4 : s >= 750 ? 3 : s >= 550 ? 2 : 1); // 4 = S

  // ---------- the save ----------
  // ids = every room id in order; bonus = the ids that do not count toward the ranking total
  function defSave() { return { v: 1, rooms: {}, total: 0, stats: { clears: 0, nh: 0, sRank: 0, fast: 0, hints: 0, done: 0 }, tut: 0 }; }
  function recount(s, ids, bonus) {
    let t = 0;
    for (const id of ids) { if (bonus && bonus.includes(id)) continue; const b = s.rooms[id]; if (b && b.s > 0) t += Math.min(1000, Math.floor(b.s)); }
    return t;
  }
  function readSave(raw, ids, bonus) {
    let s = null; try { s = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { s = null; }
    const d = defSave();
    if (!s || typeof s !== 'object' || Array.isArray(s)) return d;
    const out = Object.assign(d, s);
    out.rooms = s.rooms && typeof s.rooms === 'object' && !Array.isArray(s.rooms) ? s.rooms : {};
    out.stats = Object.assign(defSave().stats, s.stats && typeof s.stats === 'object' ? s.stats : {});
    out.total = recount(out, ids, bonus);
    return out;
  }

  // ---------- room 6: the cart floor (a small box-pushing puzzle) ----------
  // # wall  . mark  $ crate  @ you   (all rows the same width). Boxes can only be pushed, never pulled.
  const YARD_ROWS = [
    '#########',
    '#   #   #',
    '# $ # . #',
    '#@ $ $. #',
    '#   #   #',
    '#  .  # #',
    '#########',
  ];
  const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  function parseLevel(rows) {
    const walls = [], goals = [], crates = []; let p = null;
    rows.forEach((r, y) => { walls.push([...r].map(ch => ch === '#')); [...r].forEach((ch, x) => { if (ch === '.' || ch === '*' || ch === '+') goals.push([x, y]); if (ch === '$' || ch === '*') crates.push([x, y]); if (ch === '@' || ch === '+') p = [x, y]; }); });
    return { w: rows[0].length, h: rows.length, walls, goals, start: { p, c: crates } };
  }
  const YARD = parseLevel(YARD_ROWS);
  const isWall = (L, x, y) => x < 0 || y < 0 || x >= L.w || y >= L.h || L.walls[y][x];
  const crateAt = (st, x, y) => st.c.findIndex(q => q[0] === x && q[1] === y);
  // one step: returns the new state ({p, c, pushed}) or null when blocked
  function sokoMove(L, st, d) {
    const v = DIRS[d]; if (!v) return null;
    const nx = st.p[0] + v[0], ny = st.p[1] + v[1];
    if (isWall(L, nx, ny)) return null;
    const ci = crateAt(st, nx, ny);
    if (ci < 0) return { p: [nx, ny], c: st.c.map(q => q.slice()), pushed: false };
    const bx = nx + v[0], by = ny + v[1];
    if (isWall(L, bx, by) || crateAt(st, bx, by) >= 0) return null;
    const c = st.c.map(q => q.slice()); c[ci] = [bx, by];
    return { p: [nx, ny], c, pushed: true };
  }
  const sokoSolved = (L, st) => st.c.every(q => L.goals.some(g => g[0] === q[0] && g[1] === q[1]));
  const sokoKey = st => st.p.join(',') + '|' + st.c.map(q => q.join(',')).sort().join(';');
  // breadth-first search: the shortest list of moves ('UDLR' string) that solves it from st, or null when it cannot be solved
  function sokoSolve(L, st, limit) {
    st = st || L.start; limit = limit || 400000;
    if (sokoSolved(L, st)) return '';
    const prev = new Map([[sokoKey(st), null]]);
    let front = [st], n = 0;
    while (front.length) {
      const next = [];
      for (const s of front) {
        const k0 = sokoKey(s);
        for (const d of 'UDLR') {
          const t = sokoMove(L, s, d); if (!t) continue;
          const k = sokoKey(t); if (prev.has(k)) continue;
          prev.set(k, { from: k0, d });
          if (++n > limit) return null;
          if (sokoSolved(L, t)) { let out = '', cur = k; while (prev.get(cur)) { out = prev.get(cur).d + out; cur = prev.get(cur).from; } return out; }
          next.push(t);
        }
      }
      front = next;
    }
    return null;
  }

  // ---------- room 6: the jars and the ledger (a 3-digit lock) ----------
  // each shelf row: a picture and how many jars carry it. The ledger lists three of the pictures in order; the code is their counts.
  const JARS = [['gear', 3], ['sun', 4], ['star', 5], ['cloud', 1], ['moon', 2]];
  const LEDGER = ['moon', 'gear', 'star'];
  const countOf = k => { const r = JARS.find(j => j[0] === k); return r ? r[1] : 0; };
  const codeOf = () => LEDGER.map(countOf);

  // ---------- rooms 7–10 (chapter 2) ----------
  // a breadth-first search over any small puzzle: next(state) → [[move, state], …]; returns the shortest list of moves, or null
  function bfs(start, key, next, goal, limit) {
    if (goal(start)) return [];
    const prev = new Map([[key(start), null]]); let front = [start], n = 0;
    while (front.length) { const out = [];
      for (const s of front) for (const [m, t] of next(s)) { const k = key(t); if (prev.has(k)) continue; prev.set(k, [key(s), m]); if (goal(t)) { const r = []; let c = k; while (prev.get(c)) { r.unshift(prev.get(c)[1]); c = prev.get(c)[0]; } return r; } if (++n > (limit || 200000)) return null; out.push(t); }
      front = out; }
    return null;
  }
  // room 7: pipes. A piece is the set of its open sides (U 1, R 2, D 4, L 8); a tap turns it a quarter to the right
  const PW = 5, PH = 4, turnP = b => ((b << 1) | (b >> 3)) & 15;
  const PIPE_SOLVED = [10, 12, 6, 12, 9, 6, 5, 5, 3, 12, 3, 3, 9, 10, 5, 9, 10, 7, 6, 3];
  const PIPE_TURNS = [1, 3, 2, 1, 2, 1, 1, 1, 2, 3, 2, 3, 1, 1, 1, 0, 1, 2, 3, 2];
  const PIPE_START = PIPE_SOLVED.map((b, i) => { for (let k = 0; k < PIPE_TURNS[i]; k++) b = turnP(b); return b; });
  // the water enters at the left of the first piece and has to leave at the right of the last one
  function pipeFlow(g) {
    const wet = Array(PW * PH).fill(false); if (!(g[0] & 8)) return { wet, ok: false };
    const q = [0]; wet[0] = true;
    while (q.length) { const i = q.pop(), x = i % PW, y = (i / PW) | 0; for (const [bit, dx, dy, back] of [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]]) { if (!(g[i] & bit)) continue; const nx = x + dx, ny = y + dy, j = ny * PW + nx; if (nx < 0 || ny < 0 || nx >= PW || ny >= PH || wet[j] || !(g[j] & back)) continue; wet[j] = true; q.push(j); } }
    const last = PW * PH - 1; return { wet, ok: wet[last] && !!(g[last] & 2) };
  }
  // the fewest taps: search each path cell's needed turns (the route of the intended path)
  const pipeTaps = g => g.map((b, i) => { let k = 0; while (b !== PIPE_SOLVED[i] && k < 4) { b = turnP(b); k++; } return k % 4; });
  // room 7: two jugs (5 and 3) and a plate that wants exactly 4 in the big one
  const JUG = [5, 3], JUG_WANT = 4;
  function jugMove(s, m) {
    const [a, b] = s;
    if (m === 'fA') return [JUG[0], b]; if (m === 'fB') return [a, JUG[1]]; if (m === 'eA') return [0, b]; if (m === 'eB') return [a, 0];
    if (m === 'AB') { const t = Math.min(a, JUG[1] - b); return [a - t, b + t]; } if (m === 'BA') { const t = Math.min(b, JUG[0] - a); return [a + t, b - t]; }
    return s;
  }
  const jugSolve = s => bfs(s || [0, 0], String, q => ['fA', 'fB', 'eA', 'eB', 'AB', 'BA'].map(m => [m, jugMove(q, m)]), q => q[0] === JUG_WANT);
  // room 8: three discs with holes in front of a lamp. Light passes only where all three have a hole; turned right they write a number
  const DN = 7, GLYPH = ['.......', '#.#.###', '#.#...#', '###.###', '..#.#..', '..#.###', '.......'], DISC_START = [1, 2, 3];
  const lit = (x, y) => GLYPH[y][x] === '#';
  const DISCS = (() => { let s = 20261; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; const d = [0, 1, 2].map(() => []);
    for (let y = 0; y < DN; y++) for (let x = 0; x < DN; x++) { const shut = lit(x, y) ? [] : [Math.floor(R() * 3)]; if (shut.length && R() < 0.35) shut.push((shut[0] + 1) % 3); for (let k = 0; k < 3; k++) d[k].push(shut.includes(k) ? 0 : 1); } return d; })();
  // is there a hole at (x, y) of disc k after r quarter turns to the right?
  function hole(k, r, x, y) { for (let i = 0; i < r % 4; i++) { const t = x; x = y; y = DN - 1 - t; } return DISCS[k][y * DN + x]; }
  const lightAt = (rot, x, y) => !!(hole(0, rot[0], x, y) && hole(1, rot[1], x, y) && hole(2, rot[2], x, y));
  // room 8: the roofs of the painted town are the tune (heights 0–4, eight houses)
  const ROOFS = [1, 2, 4, 3, 1, 0, 2, 4];
  // room 9: shunting. Tracks: 0 = where the cars stand, 1 and 2 = sidings (2 cars each), 3 = behind the engine. The front car is the last of the list
  const CARS = ['coal', 'dine', 'mail', 'sleep'], TRACK_CAP = [4, 2, 2, 4], SHUNT_START = [['dine', 'sleep', 'coal', 'mail'], [], [], []];
  function shuntMove(t, a, b) { if (a === b || !t[a].length || t[b].length >= TRACK_CAP[b]) return null; const n = t.map(q => q.slice()); n[b].push(n[a].pop()); return n; }
  const shuntDone = t => t[3].join() === CARS.join();
  const shuntSolve = t => bfs(t || SHUNT_START, q => JSON.stringify(q), q => { const o = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const n = shuntMove(q, a, b); if (n) o.push([[a, b], n]); } return o; }, shuntDone);
  // room 9: the lantern (· short, – long) and the chart
  const SIGNALS = { hammer: '.-', bird: '-..', star: '...', moon: '--', kettle: '.-.', gear: '-.-' }, MESSAGE = ['bird', 'gear', 'moon'];
  // room 9: a clock seen in the dark window is mirrored: the hands at (h, m) look like the time 12:00 − (h, m)
  const TRAIN_TIME = [4, 40], mirrorTime = ([h, m]) => { const t = (720 - (h * 60 + m)) % 720; return [Math.floor(t / 60) || 12, t % 60]; };
  // room 10: moonlight and mirrors. 0 = /, 1 = the other way ; the beam enters row 4 from the left and has to reach the crystal
  const BN = 5, MIRRORS = [[1, 4], [1, 1], [3, 1], [3, 3], [0, 3], [3, 0]], MIRROR_START = [1, 1, 0, 0, 1, 1], CRYSTAL = [4, 3], STUCK = 3;
  function beam(m) {
    let x = -1, y = 4, dx = 1, dy = 0; const path = [[x, y]];
    for (let n = 0; n < 60; n++) { x += dx; y += dy; path.push([x, y]); if (x === CRYSTAL[0] && y === CRYSTAL[1]) return { path, ok: true }; if (x < 0 || y < 0 || x >= BN || y >= BN) break;
      const i = MIRRORS.findIndex(q => q[0] === x && q[1] === y); if (i >= 0) { if (m[i]) [dx, dy] = [dy, dx]; else [dx, dy] = [-dy, -dx]; } }
    return { path, ok: false };
  }
  const beamSolve = m => bfs(m || MIRROR_START, String, q => q.map((v, i) => [i, q.map((w, j) => (j === i ? 1 - w : w))]), q => beam(q).ok);
  // room 10: six bells; a rope swings its own bell and its neighbours. All six have to hang up
  const BELL_START = [0, 1, 1, 0, 1, 0], ringBell = (b, i) => b.map((v, j) => (Math.abs(i - j) <= 1 ? 1 - v : v));
  const bellSolve = b => bfs(b || BELL_START, String, q => q.map((v, i) => [i, ringBell(q, i)]), q => q.every(v => v));
  const ch2 = { PW, PH, turnP, PIPE_SOLVED, PIPE_START, pipeFlow, pipeTaps, JUG, JUG_WANT, jugMove, jugSolve, DN, GLYPH, DISCS, DISC_START, hole, lightAt, ROOFS, CARS, TRACK_CAP, SHUNT_START, shuntMove, shuntDone, shuntSolve, SIGNALS, MESSAGE, TRAIN_TIME, mirrorTime, BN, MIRRORS, MIRROR_START, CRYSTAL, STUCK, beam, beamSolve, BELL_START, ringBell, bellSolve };

  return { ch2, bfs, scoreOf, rankOf, defSave, recount, readSave, YARD_ROWS, YARD, DIRS, parseLevel, sokoMove, sokoSolved, sokoSolve, JARS, LEDGER, countOf, codeOf };
});
