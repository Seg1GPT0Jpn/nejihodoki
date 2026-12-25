// ぽかぽか島スポーツ：ゆび相撲（ゆび人形どうしの おさえっこ）の 中身。pure・UMD：window.SportsThumb / require
// ひとりの 指 = { x かたむき -1..1, d たおし 0(立つ)..1(ねる), g 大きさ 1..1.8, st 'free' | 'pin' おさえ中 | 'held' おさえられ中 }
// きまり：① 相手が ねている ところへ 上から かぶせると おさえこみ。3カウントで 1本、2本 先取。② だれも おさえずに ねかせて いると 大きくなる（光る ツボの 上なら 倍の 速さ）。でも その間は つかまる。
//         ③ おさえられたら 左右に ほどよい リズムで ふる（速すぎても おそすぎても ぬけにくい）。ぬけたら ふたりとも もとの 大きさ
(function (root) {
  'use strict';
  const C = (typeof require === 'function' && typeof module === 'object') ? require('./core.js') : root.SportsCore, { rng, hash32, clamp } = C;
  const DT = 1 / 60, GMAX = 1.8, WIN = 2, COUNT = 0.85;
  // 相手の くせ：re 気づく 速さ(秒), greed 大きく なりたがる, feint さそい, wig ぬける リズムの うまさ, aim よこの ねらい
  const FOES = [
    [{ re: 0.62, greed: 0.75, feint: 0.05, wig: 0.35, aim: 0.55 }, { re: 0.54, greed: 0.55, feint: 0.15, wig: 0.42, aim: 0.62 }, { re: 0.46, greed: 0.65, feint: 0.2, wig: 0.5, aim: 0.7 }],
    [{ re: 0.46, greed: 0.7, feint: 0.15, wig: 0.5, aim: 0.7 }, { re: 0.4, greed: 0.45, feint: 0.35, wig: 0.58, aim: 0.76 }, { re: 0.33, greed: 0.6, feint: 0.3, wig: 0.66, aim: 0.82 }],
    [{ re: 0.34, greed: 0.6, feint: 0.3, wig: 0.64, aim: 0.8 }, { re: 0.29, greed: 0.5, feint: 0.45, wig: 0.72, aim: 0.86 }, { re: 0.24, greed: 0.55, feint: 0.4, wig: 0.8, aim: 0.92 }],
  ];
  const thumb = () => ({ x: 0, vx: 0, d: 0, g: 1, st: 'free', up: 1, hit: 9, stun: 0, esc: 0, side: 0, tr: 9, ix: 0, ip: 0, tire: 0, nod: 0 });
  function newRun(diff, seed, o) { diff = clamp(diff | 0, 0, 2); const r = { diff, seed, two: !!(o && o.two), r: rng(hash32('thumb:' + seed + ':' + diff)), match: 0, wins: [0, 0], won: 0, score: 0, t: 0, phase: 'ready', pt: 0, f: [thumb(), thumb()], spot: { x: 0, tx: 0, t: 0 }, cnt: 0, cn: 0, ev: [], done: false, stats: { pins: 0, breaks: 0, big: 0 }, ai: { t: 0.8, m: 'wait', x: 0, seen: 0, w: 0, ws: 1 }, mt: 0 }; return r; }
  function round(r) { r.f = [thumb(), thumb()]; r.phase = 'ready'; r.pt = 0; r.cnt = r.cn = 0; r.ai = { t: 0.6 + r.r() * 0.6, m: 'wait', x: 0, seen: 0, w: 0, ws: 1 }; r.spot.t = 0; }
  // 自分の そうさ：x -1..1、p 0..1（下へ おす）
  function input(r, who, x, p) { const f = r.f[who]; f.ix = clamp(x, -1, 1); f.ip = clamp(p, 0, 1); }
  const width = g => 0.3 + (g - 1) * 0.22;
  function step(r, dt) {
    if (r.done) return; r.t += dt; r.pt += dt; const [a, b] = r.f;
    if (r.phase === 'ready') { if (r.pt > 1.3) { r.phase = 'fight'; r.pt = 0; r.ev.push({ e: 'go' }); } return; }
    if (r.phase === 'point') { if (r.pt > 1.9) next(r); return; }
    r.mt += dt; r.spot.t -= dt; if (r.spot.t <= 0) { r.spot.t = 3.2 + r.r() * 2.2; r.spot.tx = (r.r() * 2 - 1) * 0.75; } r.spot.x += clamp(r.spot.tx - r.spot.x, -0.5 * dt, 0.5 * dt);
    if (!r.two) cpu(r, dt); const pd = [a.d, b.d];
    for (const f of r.f) {
      // 立ちっぱなしは つかれる：7秒 たおさないと 指が 1秒 かってに ねる（待つだけの しあいに しない）
      if (f.st === 'free' && f.d < 0.6) { f.tire += dt; if (f.tire > 7) { f.tire = 0; f.nod = 1.1; r.ev.push({ e: 'nod', who: f === a ? 0 : 1 }); } } else f.tire = 0; f.nod = f.st === 'free' ? Math.max(0, f.nod - dt) : 0;
      f.stun = Math.max(0, f.stun - dt); f.hit += dt; const held = f.st === 'held', ip = held ? 1 : f.stun > 0 ? 0 : f.nod > 0 ? 0.8 : f.ip, sp = held ? 0 : f.d > 0.6 ? 2.4 : 6.5; f.x += clamp(f.ix - f.x, -sp * dt, sp * dt); const o = f.d; f.d += clamp(ip - f.d, -7.5 * dt, 9 * dt); if (o < 0.35 && f.d >= 0.35) f.up = 0; if (f.d < 0.2) f.up = 1; f.v = (f.d - o) / dt;
    }
    // かぶせる：上から おりて きた ほうが、さきに ねて いた ほうを つかまえる
    for (const i of [0, 1]) { const f = r.f[i], o = r.f[1 - i]; if (f.st !== 'free' || o.st !== 'free' || f.stun > 0) continue; if (pd[i] < 0.72 && f.d >= 0.72 && pd[1 - i] > 0.62) { const dx = Math.abs(f.x - o.x); if (dx < width(f.g)) { f.st = 'pin'; o.st = 'held'; o.esc = 0; o.tr = 9; o.side = 0; r.cnt = 0; r.cn = 0; r.ai.seen = 0; r.ev.push({ e: 'pin', who: i }); if (i === 0) r.stats.pins++; } else { f.hit = 0; r.ev.push({ e: 'miss', who: i }); } } }
    const pi = r.f.findIndex(f => f.st === 'pin');
    if (pi >= 0) {
      const p = r.f[pi], o = r.f[1 - pi]; r.cnt += dt / COUNT * clamp(1 + (p.g - o.g) * 0.35, 0.72, 1.3); p.x += (o.x - p.x) * Math.min(1, dt * 10);
      // ぬける リズム：左右の きりかえしの 間が 0.15〜0.42秒 なら よく ゆるむ
      o.tr += dt; const s = o.ix > 0.3 ? 1 : o.ix < -0.3 ? -1 : 0; if (s && s !== o.side) { if (o.side) { const good = o.tr >= 0.15 && o.tr <= 0.42, k = clamp(1 + (o.g - p.g) * 0.5, 0.65, 1.5); o.esc += (good ? 0.15 : 0.012) * k; r.ev.push({ e: 'wig', who: 1 - pi, good, fast: o.tr < 0.15 }); } o.side = s; o.tr = 0; } o.esc = Math.max(0, o.esc - 0.1 * dt);
      const n = Math.floor(r.cnt); if (n > r.cn && n < 3) { r.cn = n; r.ev.push({ e: 'count', n, who: pi }); }
      if (o.esc >= 1 || p.ip < 0.4) { const by = o.esc >= 1; for (const f of r.f) { f.st = 'free'; f.g = 1; f.stun = 0.45; f.ip = 0; f.esc = 0; } if (by) p.stun = 0.75; r.ev.push({ e: 'break', who: 1 - pi, by }); if (by && pi === 1) r.stats.breaks++; }
      else if (r.cnt >= 3) { r.wins[pi]++; r.phase = 'point'; r.pt = 0; r.last = pi; r.ev.push({ e: 'point', who: pi }); }
    } else for (const i of [0, 1]) { const f = r.f[i]; if (f.d > 0.8 && f.stun <= 0) { f.on = Math.abs(f.x - r.spot.x) < 0.2; const g0 = f.g; f.g = Math.min(GMAX, f.g + (f.on ? 0.42 : 0.2) * dt); if (g0 < GMAX && f.g >= GMAX) { r.ev.push({ e: 'big', who: i }); if (!i) r.stats.big++; } } else f.on = false; }
  }
  function next(r) {
    if (r.wins[0] < WIN && r.wins[1] < WIN) return round(r); const w = r.wins[0] >= WIN;
    r.score += w ? 700 + (r.wins[1] ? 0 : 200) + Math.round(clamp(1 - (r.mt - 20) / 60, 0, 1) * 100) : r.wins[0] * 200; if (w) r.won++; r.ev.push({ e: 'match', won: w }); r.match++; if (r.two || r.match >= 3) { r.done = true; r.phase = 'over'; return; } r.wins = [0, 0]; r.mt = 0; round(r);
  }
  const foe = r => FOES[r.diff][Math.min(2, r.match)];
  function cpu(r, dt) {
    const a = r.ai, me = r.f[1], op = r.f[0], q = foe(r); a.t -= dt; let x = a.x, p = 0;
    if (me.st === 'held') { a.w -= dt; if (a.w <= 0) { a.ws = -a.ws; a.w = r.r() < q.wig ? 0.17 + r.r() * 0.2 : r.r() < 0.5 ? 0.09 : 0.6; } input(r, 1, a.ws, 1); return; } if (me.st === 'pin') { input(r, 1, me.x, 1); a.m = 'wait'; a.t = 0.4; return; }
    if (op.d > 0.62) a.seen += dt; else a.seen = 0;
    if (a.m === 'strike') { x = a.x; p = 1; if (a.t <= 0) { a.m = 'wait'; a.t = 0.25 + r.r() * 0.4; } }
    else if (me.d < 0.3 && a.seen > q.re && me.stun <= 0) { x = op.x + (r.r() * 2 - 1) * (1 - q.aim) * 0.9; a.x = x; if (Math.abs(me.x - op.x) < 0.3) { a.m = 'strike'; a.t = 0.3; p = 1; a.seen = 0; } }
    else if (a.m === 'charge') { p = 1; x = a.x; if (a.t <= 0) { a.m = 'wait'; a.t = 0.5 + r.r() * 0.8; } else if (op.d < 0.3 && Math.abs(op.x - me.x) < 0.25 && r.r() < dt * [0.8, 2, 3.4][r.diff]) { a.m = 'wait'; a.t = 0.35; } }
    else if (a.m === 'feint') { p = 0.5; if (a.t <= 0) { a.m = 'wait'; a.t = 0.2 + r.r() * 0.3; } }
    else { x = a.x; if (a.t <= 0) { const u = r.r(); if (u < q.feint) { a.m = 'feint'; a.t = 0.22; } else if (u < q.feint + q.greed * (1 - q.feint)) { a.m = 'charge'; a.t = [0.9, 0.6, 0.36][r.diff] + r.r() * [1.3, 0.9, 0.55][r.diff]; a.x = clamp(r.spot.x + (r.r() * 2 - 1) * 0.25, -1, 1); x = a.x; } else { a.t = 0.4 + r.r() * 0.5; a.x = clamp(op.x + (r.r() * 2 - 1) * 0.6, -1, 1); } } }
    input(r, 1, x, p);
  }
  // 検証用の 手：re 気づく 秒、wig リズム、greedy ずっと おすだけ
  function bot(r, o, m) {
    m = m || r.bm || (r.bm = { seen: 0, w: 0, s: 1, t: 0, st: 0 }); const me = r.f[0], op = r.f[1]; if (o.idle) return; if (o.mash) { m.w += DT; input(r, 0, Math.floor(m.w / 0.06) % 2 ? 1 : -1, 1); return; }
    if (me.st === 'held') { m.w -= DT; if (m.w <= 0) { m.s = -m.s; m.w = o.wig; } input(r, 0, m.s, 1); return; } if (me.st === 'pin') { input(r, 0, me.x, 1); return; }
    if (m.st > 0) { m.st -= DT; input(r, 0, m.x, 1); return; } m.seen = op.d > 0.66 ? m.seen + DT : 0; let p = 0; if (m.seen > o.re && Math.abs(op.x - me.x) < 0.2 && me.d < 0.3) { m.st = 0.3; m.x = op.x; p = 1; } input(r, 0, op.x, p);
  }
  const api = { DT, GMAX, WIN, FOES, newRun, input, step, bot, foe, width }; if (typeof module === 'object' && module.exports) module.exports = api; else root.SportsThumb = api;
})(typeof window !== 'undefined' ? window : globalThis);
