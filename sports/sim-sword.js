// ぽかぽか島スポーツ：チャンバラの 中身（pure）。window.SportsSword / node は require
//   Duel 決闘：うかぶ台の上で 相手を 場外へ おし出す。2本先取を 3人つづけて。受けの 刀と 切る線が まじわると 止められて ひるむ
//   Wave 群れ：道を すすみながら、つぎつぎ くる 相手を たおす。3回 くらうと おわり
//   Iai  早切り：出てきた ものを 矢印の むきに 先に 切る。10本先取
// むき k は 0〜7（0 = 右へ、2 = 上へ、4 = 左へ、6 = 下へ。45度ずつ）。受けの 角度 g は ラジアン（0 = 刀が よこ）。同じ種・同じ入力なら 毎回 同じ。
(function (root) {
  'use strict';
  const C = (typeof require === 'function' && typeof module === 'object') ? require('./core.js') : root.SportsCore; const { rng, hash32, clamp } = C, PI = Math.PI;
  const angOf = k => k * PI / 4, lineDiff = (a, b) => { let d = Math.abs(a - b) % PI; return d > PI / 2 ? PI - d : d; };   // 線どうしの 角度（0〜90度）
  const blocks = (g, k) => lineDiff(g, angOf(k)) > 0.95;     // 刀と 切る線が 55度より 大きく まじわる = 止まる
  const guardFor = k => angOf(k) + PI / 2;
  // ---------- 決闘 ----------
  const GAP = 1.9, HALF = [4.4, 2.5, 1.9], LIMIT = 45, WIND = 0.12, REC = 0.2;
  // 相手の つよさ lv 0〜10
  const foeOf = lv => ({ wait: 1.7 - lv * 0.11, wind: 0.82 - lv * 0.045, react: 0.26 + lv * 0.055, combo: lv > 6 ? 3 : lv > 2 ? 2 : 1, feint: lv < 5 ? 0 : (lv - 4) * 0.07, hold: 0.25 + lv * 0.055, push: 1.05 + lv * 0.05, stun: 1.25 - lv * 0.05 });
  const LV = [[0, 1, 3], [2, 4, 6], [5, 7, 10]];
  const man = x => ({ x, st: 'idle', t: 0, k: 0, g: 0, tired: 0, combo: 0, last: -9, inv: 0, cuts: 0, vx: 0 });
  const Duel = {
    LIMIT, LV, HALF,
    newRun(diff, seed) { diff = clamp(diff | 0, 0, 2); const run = { kind: 'kendo', mode: 'duel', diff, seed, r: rng(hash32('duel:' + seed)), match: 0, wins: [0, 0], round: 0, narrow: 0, score: 0, won: 0, time: 0, ev: [], done: false, phase: 'ready', pt: 1.4, stats: { block: 0, hit: 0 } }; Duel.setup(run); return run; },
    setup(run) { run.f = [man(-GAP / 2), man(GAP / 2)]; run.lv = LV[run.diff][run.match]; run.F = foeOf(run.lv); run.half = HALF[run.narrow]; run.left = LIMIT; run.ai = { t: run.F.wait * 0.7, plan: 0 }; run.phase = 'ready'; run.pt = run.round ? 1.1 : 1.6; },
    // すぐ 切る。ひるんで いる時・切っている 時は だめ
    cut(run, k, who) { who = who | 0; const f = run.f[who]; if (run.phase !== 'fight' || f.st === 'stun' || f.st === 'hurt' || f.st === 'cut') return false; f.st = 'cut'; f.t = 0; f.k = k & 7; f.hit = false; f.tired = Math.min(1.6, f.tired + 0.3); f.cuts++; run.ev.push({ e: 'swing', who, k: f.k });
      if (who === 0) { const o = run.f[1], F = run.F; if (o.st === 'idle' || o.st === 'guard') { const p = o.st === 'guard' && !blocks(o.g, f.k) ? F.react * 0.45 : F.react; if (run.r() < p && f.tired < 1.3) { o.st = 'guard'; o.t = 0; o.g = guardFor(f.k); o.dur = 0.5; } } } return true; },
    guard(run, on, g, who) { const f = run.f[who | 0]; if (run.phase !== 'fight') return; if (on) { if (f.st === 'idle' || f.st === 'guard') { if (f.st !== 'guard') { f.st = 'guard'; f.t = 0; } f.g = g; f.dur = 99; } } else if (f.st === 'guard') { f.st = 'idle'; f.t = 0; } },
    strike(run, who) {
      const a = run.f[who], b = run.f[1 - who], s = who ? -1 : 1; a.hit = true;
      if (b.st === 'guard' && blocks(b.g, a.k)) { a.st = 'stun'; a.t = 0; a.dur = who ? run.F.stun : 0.85; a.vx = -s * 1.6; a.combo = 0; b.tired = Math.max(0, b.tired - 0.4); run.ev.push({ e: 'block', who: 1 - who, k: a.k }); if (who) run.stats.block++; else { run.ai.t = 0.1; run.ai.chain = Math.max(1, run.F.combo - 1); run.ai.guarded = true; run.ai.riposte = true; } return; }
      if (b.st === 'cut' && !b.hit && b.t > WIND * 0.3) { b.hit = true; a.vx = -s * 2; b.vx = s * 2; run.ev.push({ e: 'clash' }); return; }
      if (b.inv > 0) { run.ev.push({ e: 'graze', who }); return; }
      a.combo = run.time - a.last < 0.85 ? Math.min(3, a.combo + 1) : 1; a.last = run.time; const open = b.st === 'stun' ? 1.35 : 1, tired = a.tired > 1.05 ? 0.45 : 1, pw = (who ? run.F.push : 1) * open * tired * (a.combo === 3 ? 1.55 : a.combo === 2 ? 1.12 : 1);
      b.vx = s * 3.9 * pw; b.st = 'hurt'; b.t = 0; b.dur = 0.34; if (a.combo >= 3) { b.inv = 0.7; a.combo = 0; } if (!who) run.stats.hit++; run.ev.push({ e: 'hit', who, k: a.k, pw, combo: a.combo || 3 });
    },
    step(run, dt) {
      if (run.done) return; run.time += dt;
      if (run.phase === 'ready') { run.pt -= dt; if (run.pt <= 0) { run.phase = 'fight'; run.ev.push({ e: 'go' }); } return; }
      if (run.phase === 'fall') { run.pt -= dt; const f = run.f[run.fell]; if (f) f.t += dt; if (run.pt <= 0) Duel.next(run); return; }
      run.left -= dt; const [a, b] = run.f;
      for (let i = 0; i < 2; i++) { const f = run.f[i]; f.t += dt; f.inv = Math.max(0, f.inv - dt); f.tired = Math.max(0, f.tired - dt * (f.st === 'idle' || f.st === 'guard' ? 0.62 : 0.2)); f.x += f.vx * dt; f.vx *= Math.exp(-dt * 5.2);
        if (f.st === 'cut') { if (!f.hit && f.t >= WIND) Duel.strike(run, i); if (f.st === 'cut' && f.t >= WIND + REC + (f.tired > 1.05 ? 0.16 : 0)) { f.st = 'idle'; f.t = 0; } } else if ((f.st === 'stun' || f.st === 'hurt') && f.t >= f.dur) { f.st = 'idle'; f.t = 0; } else if (f.st === 'wind' && f.t >= f.dur) { f.st = 'cut'; f.t = WIND * 0.35; f.hit = false; run.ev.push({ e: 'swing', who: i, k: f.k }); } else if (f.st === 'guard' && f.dur < 90 && f.t >= f.dur) { f.st = 'idle'; f.t = 0; } }
      // 間合いを つめる
      const d = b.x - a.x - GAP; if (d > 0.02) { const v = Math.min(d, 2.5 * dt); if (a.st === 'idle' || a.st === 'cut' || a.st === 'guard') a.x += v * 0.62; if (b.st === 'idle' || b.st === 'cut' || b.st === 'guard') b.x -= v * 0.62; } else if (d < -0.02) { a.x += d * 0.5 * Math.min(1, dt * 14); b.x -= d * 0.5 * Math.min(1, dt * 14); }
      Duel.think(run, dt); if (b.x > run.half || a.x < -run.half) { run.fell = b.x > run.half ? 1 : 0; run.phase = 'fall'; run.pt = 1.9; const f = run.f[run.fell]; f.st = 'fall'; f.t = 0; run.f[1 - run.fell].st = 'idle'; run.wins[1 - run.fell]++; run.ev.push({ e: 'fall', who: run.fell }); if (run.fell) run.score += 100 + Math.round(clamp(run.left / LIMIT, 0, 1) * 50); }
      else if (run.left <= 0) { run.ev.push({ e: 'draw' }); if (run.narrow < 2) { run.narrow++; run.fell = -1; run.phase = 'fall'; run.pt = 1.5; run.redo = true; } else { run.fell = a.x + b.x >= 0 ? 1 : 0; run.wins[1 - run.fell]++; run.phase = 'fall'; run.pt = 1.5; } }
    },
    think(run, dt) { // 相手の 頭：まち → かまえ／ふりかぶり（むきを 見せる）→ 切る
      const f = run.f[1], F = run.F, A = run.ai, r = run.r; if (f.st === 'wind') { if (A.feint && f.t > f.dur * 0.5) { A.feint = false; f.k = (f.k + (r() < 0.5 ? 2 : 6)) & 7; f.dur += 0.14; run.ev.push({ e: 'feint' }); } return; }
      if (f.st !== 'idle' && f.st !== 'guard') { if (f.st === 'stun' || f.st === 'hurt') { A.chain = 0; A.t = Math.max(A.t, 0.25); } return; }
      A.t -= dt; if (A.t > 0) return; if (A.chain > 0 || r() > F.hold || A.guarded) { A.guarded = false; if (!A.chain) A.chain = 1 + Math.floor(r() * F.combo); A.chain--; f.st = 'wind'; f.t = 0; f.k = [0, 4, 6, 5, 7, 0, 4, 2][Math.floor(r() * (run.lv < 2 ? 3 : 8))]; f.dur = F.wind * (A.riposte ? 0.62 : A.chain ? 0.9 : 0.92 + r() * 0.2); A.riposte = false; A.feint = r() < F.feint; A.t = A.chain ? 0.3 : F.wait * (0.6 + r() * 0.8); run.ev.push({ e: 'wind', k: f.k }); }
      else { f.st = 'guard'; f.t = 0; f.g = angOf(Math.floor(r() * 4)); f.dur = 0.8 + r() * 0.9; A.t = f.dur + 0.15; A.guarded = true; run.ev.push({ e: 'stance' }); }
    },
    next(run) {
      if (run.redo) { run.redo = false; Duel.setup(run); return; } run.round++; run.narrow = 0;
      if (run.wins[0] >= 2) { run.won++; run.score += 700 + (run.wins[1] ? 0 : 60); run.match++; run.ev.push({ e: 'match', won: true }); if (run.match >= 3) { run.done = true; return; } run.wins = [0, 0]; run.round = 0; } else if (run.wins[1] >= 2) { run.ev.push({ e: 'match', won: false }); run.done = true; return; } Duel.setup(run);
    },
  };
  // ---------- 群れ ----------
  const LANES = [-1.25, 0, 1.25];
  const Wave = {
    TOTAL: [35, 50, 65],
    newRun(diff, seed) { diff = clamp(diff | 0, 0, 2); const r = rng(hash32('wave:' + seed)), n = Wave.TOTAL[diff], q = []; for (let i = 0; i < n; i++) { const u = i / n, boss = (i + 1) % 10 === 0; q.push({ i, lane: boss ? 1 : Math.floor(r() * 3), hp: boss ? 4 + diff : r() < 0.12 + 0.2 * u + diff * 0.05 ? 2 : 1, boss, guard: !boss && r() < 0.1 + 0.28 * u + diff * 0.08 ? angOf(Math.floor(r() * 4)) : null }); }
      return { kind: 'kendo', mode: 'wave', diff, seed, r, q, on: [], sent: 0, beat: 0, total: n, hearts: 3, combo: 0, best: 0, score: 0, time: 0, z: 0, inv: 0, me: { st: 'idle', t: 0, k: 0, g: 0 }, ev: [], gap: 1.2, done: false }; },
    cut(run, k) { const m = run.me; if (run.done || m.st === 'cut' || m.st === 'hurt') return false; m.st = 'cut'; m.t = 0; m.k = k & 7; m.hit = false; run.ev.push({ e: 'swing', who: 0, k: m.k }); return true; },
    guard(run, on, g) { const m = run.me; if (on && (m.st === 'idle' || m.st === 'guard')) { m.st = 'guard'; m.g = g; } else if (!on && m.st === 'guard') m.st = 'idle'; },
    strike(run) { const m = run.me, hor = m.k === 0 || m.k === 4, ver = m.k === 2 || m.k === 6, near = run.on.filter(f => f.z < 2.5 && f.st !== 'dead'); let any = 0; const T = hor ? near : near.sort((a, b) => Math.abs(a.x) - Math.abs(b.x) || a.z - b.z).slice(0, 1); m.hit = true;
      for (const f of T) { if (f.guard != null && f.st !== 'stun' && blocks(f.guard, m.k)) { run.ev.push({ e: 'block', who: 1, f }); continue; } f.hp -= ver ? 2 : 1; any++; run.ev.push({ e: 'hit', who: 0, f, k: m.k }); if (f.hp <= 0) { f.st = 'dead'; f.t = 0; f.dir = m.k; run.beat++; run.combo++; run.best = Math.max(run.best, run.combo); run.score += Math.round(((f.boss ? 330 : 150) + Math.min(40, run.combo * 2)) * 30 / run.total); } else { f.st = 'stun'; f.t = 0; f.dur = 0.5; f.guard = null; } } if (!any) run.combo = Math.max(0, run.combo - 1); },
    step(run, dt) {
      if (run.done) return; run.time += dt; run.inv = Math.max(0, run.inv - dt); const m = run.me; m.t += dt; if (m.st === 'cut') { if (!m.hit && m.t > 0.08) Wave.strike(run); if (m.t > 0.24) { m.st = 'idle'; m.t = 0; } } else if (m.st === 'hurt' && m.t > 0.35) m.st = 'idle';
      const live = run.on.filter(f => f.st !== 'dead'), cap = 2 + (run.sent > run.total * 0.3 ? 1 : 0); run.gap -= dt; if (!live.length || live.every(f => f.z > 4)) run.z += dt * 3;
      if (run.gap <= 0 && live.length < cap && run.sent < run.total && !(live.length && (run.q[run.sent].boss || live.some(f => f.boss)))) { const q = run.q[run.sent++]; let lane = q.lane; if (live.some(f => f.lane === lane)) lane = [0, 1, 2].find(l => !live.some(f => f.lane === l)); run.on.push(Object.assign({ x: LANES[lane], z: 9, st: 'walk', t: 0, wait: 0.15 + run.r() * 0.6 - run.diff * 0.05 }, q, { lane })); run.gap = 0.75 - run.diff * 0.12 + run.r() * 0.5; }
      for (const f of run.on) { f.t += dt; if (f.st === 'walk') { f.z -= dt * (3.4 + run.diff * 0.5); if (f.z <= 2) { f.z = 2; f.st = 'wait'; f.t = 0; } } else if (f.st === 'wait') { if (f.t > f.wait && run.on.filter(o => o !== f && o.st === 'wind').length < (run.beat > run.total * 0.55 && run.diff ? 2 : 1)) { f.st = 'wind'; f.t = 0; f.k = [0, 4, 6, 5, 7][Math.floor(run.r() * 5)]; f.dur = (f.boss ? 0.6 : 0.74) - run.diff * 0.09; run.ev.push({ e: 'wind', k: f.k, f }); } } else if (f.st === 'stun' && f.t > f.dur) { f.st = 'wait'; f.t = 0; }
        else if (f.st === 'wind' && f.t >= f.dur) { if (m.st === 'guard' && blocks(m.g, f.k)) { f.st = 'stun'; f.t = 0; f.dur = 1; f.guard = null; run.score += 5; run.ev.push({ e: 'block', who: 0, f }); } else { f.st = 'wait'; f.t = 0; f.wait = 0.9 + run.r() * 0.6; if (run.inv <= 0) { run.hearts--; run.inv = 1.1; run.combo = 0; m.st = 'hurt'; m.t = 0; run.ev.push({ e: 'hurt' }); if (run.hearts <= 0) { run.done = true; return; } } } } }
      run.on = run.on.filter(f => f.st !== 'dead' || f.t < 1.4); if (run.beat >= run.total && !run.on.length) { run.score += 1000 + run.hearts * 400; run.done = true; run.clear = true; run.ev.push({ e: 'clear' }); }
    },
  };
  // ---------- 早切り ----------
  const THINGS = ['bamboo', 'melon', 'lantern', 'candle', 'surf', 'kite', 'pencil', 'log'];
  const Iai = {
    THINGS, GOAL: 10,
    newRun(diff, seed) { diff = clamp(diff | 0, 0, 2); const run = { kind: 'kendo', mode: 'iai', diff, seed, r: rng(hash32('iai:' + seed)), pts: [0, 0], score: 0, time: 0, n: 0, ev: [], done: false, best: 9 }; Iai.setup(run); return run; },
    setup(run) { const r = run.r, d = run.diff; run.n++; run.phase = 'wait'; run.t = 0; run.wait = 1.1 + r() * 2.1; run.k = Math.floor(r() * (run.n < 3 ? 4 : 8)) * (run.n < 3 ? 2 : 1) & 7; run.th = THINGS[Math.floor(r() * THINGS.length)]; run.cpu = [1.1, 0.82, 0.64][d] * (0.86 + r() * 0.34) - Math.min(0.12, (run.n - 1) * 0.008); run.fake = d > 0 && run.n > 3 && r() < 0.22 ? 0.5 + r() * 0.5 : 0; },
    cut(run, k) { if (run.done || run.phase === 'end') return false; k &= 7; run.ev.push({ e: 'swing', who: 0, k }); if (run.phase === 'wait') return Iai.end(run, 1, 'early'); const df = Math.min((k - run.k + 8) & 7, (run.k - k + 8) & 7); return df === 0 ? Iai.end(run, 0, 'cut') : Iai.end(run, 1, 'wrong'); },
    end(run, w, why) { run.phase = 'end'; run.rt = run.t; run.why = why; run.w = w; run.t = 0; run.pts[w]++; if (!w) { run.best = Math.min(run.best, run.rt); run.score += 500 + Math.round(clamp((0.95 - run.rt) / 0.6, 0, 1) * 350); } run.ev.push({ e: 'point', who: w, why, rt: run.rt }); return true; },
    step(run, dt) { if (run.done) return; run.time += dt; run.t += dt; if (run.phase === 'wait') { if (run.fake && run.t > run.wait * run.fake) { run.fake = 0; run.ev.push({ e: 'fake' }); } if (run.t >= run.wait) { run.phase = 'show'; run.t = 0; run.ev.push({ e: 'show', k: run.k }); } } else if (run.phase === 'show') { if (run.t >= run.cpu) Iai.end(run, 1, 'late'); } else if (run.t > 1.5) { if (Math.max(...run.pts) >= 10) { if (run.pts[0] >= 10) run.score += 1000 + (10 - run.pts[1]) * 100; run.done = true; } else Iai.setup(run); } },
  };
  const api = { Duel, Wave, Iai, blocks, guardFor, angOf, lineDiff, GAP, WIND };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SportsSword = api;
})(typeof window !== 'undefined' ? window : this);
