// ぽかぽか島スポーツ：スケートボード（島を かけおりる 4人の レース）の 中身。pure・UMD：window.SportsSkate / require
// 道は「まんなかの 線」で できていて、選手は s（すすんだ 長さ）・x（道の 右が +）・y（高さ）で うごく。単位は メートルと 秒
// あそび：手前へ さっと 引く = ける（はやくなる）。上へ はらう = とぶ。空中で はらう = わざ（着地できると はやくなる）。空中で おさえる = 背中の 凧で ふわり（うちだけの ひとひねり）
(function (root) {
  'use strict';
  const C = (typeof require === 'function' && typeof module === 'object') ? require('./core.js') : root.SportsCore, { rng, hash32, clamp } = C;
  const DT = 1 / 60, G = 15, PUSH = 10, VMAX = 19, TRICK = 0.4, KINDS = ['L', 'R', 'U', 'D'];
  // コース：区間 [長さ, まがり（度、右が +）, 高さの 変化, 道はば, もの…]。ものの 位置は 区間の はじめから、x は 道の まんなかから
  // R 坂[s, x, 幅, 長さ, 高さ]、L 手すり[s, x, 長さ, 高さ]、C 三角コーン[s, x]、B 木箱[s, x]、V 谷[s, 長さ]、S 階段[s, 長さ, 落差]、T 草[s, 長さ, x0, x1]、P 羽[s, x, 高さ]
  const COURSES = [
    { id: 'town', ja: '港まちの さかみち', en: 'Harbor Hill', day: 'noon', sec: [
      [40, 0, -2, 9], [55, 50, -5, 9, ['P', 20, 2, 0.8], ['P', 28, 2.4, 0.8]], [60, 0, -3, 9, ['R', 22, 0, 4, 5, 1.1], ['P', 33, 0, 3.0]], [50, -70, -4, 9, ['C', 18, 2.5], ['C', 24, 1.2], ['C', 30, 0]], [70, 0, -3, 9, ['L', 18, -2.4, 26, 0.6], ['T', 20, 30, 1.2, 4.5]],
      [45, 60, -6, 8.5], [70, 0, -2, 9, ['S', 14, 8, 2.4], ['P', 20, 0, 1.6], ['R', 44, 1.8, 3.4, 5, 1.2], ['P', 56, 1.8, 3.2]], [60, -55, -5, 9, ['B', 20, -2.4], ['B', 34, 2.2]], [80, 0, -4, 10, ['L', 10, 2.6, 24, 0.6], ['L', 42, -2.2, 28, 0.6], ['P', 38, 0.4, 1.6]],
      [55, 80, -4, 9, ['C', 20, -2], ['C', 30, -0.6]], [75, 0, -4, 10, ['R', 30, -1.8, 3.4, 6, 1.5], ['R', 30, 2, 3.2, 5, 0.9], ['P', 45, -1.8, 3.8], ['P', 50, -1.8, 3.4]], [60, -60, -5, 9, ['T', 14, 30, -4.5, -1]], [90, 0, -3, 10, ['R', 24, 0, 5, 6, 1.4], ['P', 38, 0, 3.6], ['P', 43, 0, 3.4], ['C', 66, -1.5], ['C', 66, 1.5]], [50, 0, -1, 11]] },
    { id: 'ruins', ja: '森と いせきの 近道', en: 'Forest Ruins', day: 'dusk', sec: [
      [40, 0, -2, 9], [55, -65, -5, 8.5, ['C', 20, -1.6], ['C', 32, 1.4]], [80, 0, -4, 9, ['R', 20, 0, 4.4, 6, 1.4], ['V', 26.1, 10], ['P', 31, 0, 2.6]], [60, 75, -5, 8.5, ['T', 12, 34, -4.3, -0.8], ['B', 36, 2.4]], [80, 0, -5, 9, ['S', 12, 8, 2.6], ['L', 30, 0, 30, 0.6], ['P', 45, 0, 1.6]],
      [50, -80, -5, 8.5, ['B', 14, 1.8], ['B', 26, -1.6]], [90, 0, -4, 9, ['R', 18, -2, 3.2, 5, 1.1], ['L', 30, -2, 24, 1.1], ['T', 24, 40, 0.4, 4.5], ['P', 40, -2, 2.1]], [60, 60, -6, 8.5, ['C', 16, 0], ['C', 28, 2], ['C', 40, -2]], [95, 0, -4, 9, ['R', 24, 0, 4, 7, 1.7], ['V', 31.1, 14], ['P', 36, 0, 3.6], ['P', 41, 0, 3.0]],
      [55, 70, -5, 8.5, ['T', 10, 30, 1, 4.3]], [80, -40, -5, 9, ['S', 14, 8, 2.6], ['S', 38, 8, 2.6], ['P', 18, 1, 1.8], ['P', 42, -1, 1.8]], [85, 0, -4, 9, ['L', 10, -2.6, 28, 0.6], ['L', 44, 2.4, 26, 0.6], ['B', 40, -0.4], ['P', 57, 2.4, 1.6]], [80, 0, -3, 10, ['R', 26, 0, 5, 6, 1.6], ['P', 42, 0, 3.8]], [45, 0, -1, 11]] },
    { id: 'peak', ja: 'けむり山 まっさかさま', en: 'Smoky Peak Plunge', day: 'dusk', sec: [
      [40, 0, -3, 8.5], [55, 85, -8, 8, ['C', 18, 2], ['C', 28, 0.6]], [85, 0, -6, 8.5, ['R', 20, 1.6, 3.2, 6, 1.5], ['V', 26.1, 13], ['P', 32, 1.6, 3.2]], [55, -90, -7, 8, ['B', 16, -1.8], ['B', 26, 1.4], ['C', 38, -0.6]], [90, 0, -6, 8, ['L', 14, 1.8, 24, 0.6], ['T', 16, 26, -4, 0.8], ['L', 48, -2, 24, 0.6], ['T', 48, 24, -0.8, 4]],
      [55, 90, -7, 8, ['B', 18, 2], ['B', 30, -1.4]], [100, 0, -6, 8.5, ['R', 22, -1.6, 3, 7, 1.8], ['V', 29.1, 17], ['P', 35, -1.6, 4.2], ['P', 41, -1.6, 3.6], ['C', 66, 0], ['C', 76, -2], ['C', 76, 2]], [60, -75, -8, 8, ['T', 12, 34, 0.4, 4], ['C', 24, -2]], [90, 0, -8, 8.5, ['S', 12, 8, 3], ['S', 32, 8, 3], ['S', 52, 8, 3], ['P', 36, 0, 2]],
      [55, 80, -7, 8, ['B', 14, -2], ['B', 24, 1.6], ['B', 36, -0.4]], [110, 0, -7, 8.5, ['R', 18, 0, 3.2, 6, 1.5], ['L', 32, 0, 30, 1.4], ['V', 34, 22], ['P', 46, 0, 2.4], ['P', 54, 0, 2.4]], [60, -70, -7, 8, ['C', 16, 1.6], ['C', 30, -1.4], ['C', 42, 1.2]], [105, 0, -5, 9.5, ['R', 28, 0, 5, 8, 2.1], ['V', 36.1, 20], ['P', 44, 0, 5], ['P', 51, 0, 4.4]], [50, 0, -1, 11]] },
  ];
  const cache = {};
  // 区間 → まんなかの 線（1m ごと）と ものの 一覧
  function build(ci) {
    ci = clamp(ci | 0, 0, 2); if (cache[ci]) return cache[ci]; const D = COURSES[ci], pts = [], it = { ramp: [], rail: [], hit: [], gap: [], stair: [], grass: [], leaf: [] }; let s = 0, x = 0, z = 0, y = 0, a = 0;
    for (const [len, turn, dy, wd, ...th] of D.sec) {
      for (const [k, q, ...v] of th) { const S0 = s + q; if (k === 'R') it.ramp.push({ s: S0, x: v[0], w: v[1], l: v[2], h: v[3] }); else if (k === 'L') it.rail.push({ s: S0, x: v[0], l: v[1], h: v[2] }); else if (k === 'C' || k === 'B') it.hit.push({ s: S0, x: v[0], k, i: it.hit.length }); else if (k === 'V') it.gap.push({ s: S0, l: v[0] }); else if (k === 'S') it.stair.push({ s: S0, l: v[0], h: v[1] }); else if (k === 'T') it.grass.push({ s: S0, l: v[0], a: v[1], b: v[2] }); else if (k === 'P') it.leaf.push({ s: S0, x: v[0], h: v[1], i: it.leaf.length }); }
      const st = th.filter(q => q[0] === 'S'), n = Math.round(len), slope = dy / len; for (let i = 0; i < n; i++) { const u = i / n, k = turn * Math.PI / 180 / n * (Math.PI / 2) * Math.sin(Math.PI * u); pts.push({ x, y, z, a, k, w: wd, g: slope }); a += k; x += Math.sin(a); z -= Math.cos(a); y += slope; for (const q of st) if (i >= q[1] && i < q[1] + q[2]) y -= q[3] / q[2]; } s += n;
    }
    for (let i = 0; i < 80; i++) { pts.push({ x, y, z, a, k: 0, w: 11, g: 0 }); x += Math.sin(a); z -= Math.cos(a); } // ゴールの さき
    return cache[ci] = Object.assign({ id: D.id, ja: D.ja, en: D.en, day: D.day, ci, len: s, pts }, it);
  }
  function lineAt(c, s) { const n = c.pts.length - 1; s = clamp(s, 0, n - 0.001); const i = Math.floor(s), t = s - i, p = c.pts[i], q = c.pts[i + 1], m = k => p[k] + (q[k] - p[k]) * t; return { x: m('x'), y: m('y'), z: m('z'), a: m('a'), k: p.k, w: m('w'), g: p.g }; }
  const inGap = (c, s) => c.gap.find(g => s > g.s && s < g.s + g.l) || null, inStair = (c, s) => c.stair.find(g => s > g.s && s < g.s + g.l) || null;
  const rampAt = (c, s, x) => c.ramp.find(r => s >= r.s && s < r.s + r.l && Math.abs(x - r.x) < r.w / 2) || null;
  // 地面の 高さ（谷の 上は -99）
  function ground(c, s, x) { const g = inGap(c, s); if (g) return -999; const r = rampAt(c, s, x), y = lineAt(c, s).y; if (!r) return y; const u = (s - r.s) / r.l; return y + r.h * u * u * (1.6 - 0.6 * u); }
  const rider = (i, x) => ({ i, s: 2, x, y: 0, v: 0, vx: 0, vy: 0, air: false, at: 0, ix: 0, glide: false, trick: null, tt: 0, tk: [], bail: 0, rail: null, cd: 0, buf: 0, ps: 9, kite: 1, place: 1, time: 0, fin: false, pts: 0, n: 0, best: 0, falls: 0, hits: {}, leaf: {}, lf: 0, safe: 2 });
  const SKILL = [[0.3, 0.42, 0.56], [0.5, 0.62, 0.76], [0.68, 0.8, 0.94]];
  function newRun(diff, seed, o) {
    diff = clamp(diff | 0, 0, 2); const c = build(o && o.course != null ? o.course : diff), r = { diff, seed, c, r: rng(hash32('skate:' + seed + ':' + diff)), t: 0, phase: 'ready', pt: 0, f: [], ev: [], done: false, score: 0 };
    for (let i = 0; i < (o && o.solo ? 1 : 4); i++) { const f = rider(i, [-0.9, -2.7, 0.9, 2.7][i]); f.y = ground(c, f.s, f.x); f.sk = i ? SKILL[diff][i - 1] : 0; r.f.push(f); } return r;
  }
  const ev = (r, f, e) => { e.who = f.i; r.ev.push(e); };
  // 操作：ける・とぶ・わざ（L R U D）・凧
  function push(r, i) { const f = r.f[i]; if (r.phase !== 'go' || f.fin || f.air || f.bail > 0 || f.rail || f.cd > 0) return false; f.cd = 0.34; f.ps = 0; if (f.v < PUSH) f.v = Math.min(PUSH, f.v + 2.6); ev(r, f, { e: 'push' }); return true; }
  function jump(r, i) { const f = r.f[i]; if (r.phase !== 'go' || f.fin || f.bail > 0) return false; if (f.air) return false; if (f.rail) { f.rail = null; lift(r, f, 5.4); return true; } const rp = rampAt(r.c, f.s, f.x); if (rp) { f.buf = f.s; return true; } lift(r, f, 5.6); return true; }
  function lift(r, f, vy) { f.air = true; f.at = 0; f.vy = vy + Math.min(0, lineAt(r.c, f.s).g * f.v) * 0.5; f.tk = []; f.trick = null; ev(r, f, { e: 'jump', v: vy }); }
  function trick(r, i, k) { const f = r.f[i]; if (!f.air || f.bail > 0 || f.trick || KINDS.indexOf(k) < 0) return false; f.trick = k; f.tt = 0; f.glide = false; ev(r, f, { e: 'trick', k }); return true; }
  function steer(r, i, x) { r.f[i].ix = clamp(x, -1, 1); }
  function glide(r, i, on) { r.f[i].glide = !!on; }
  function fall(r, f, why) { f.bail = why === 'gap' ? 1.5 : 0.85; f.falls++; f.trick = null; f.tk = []; f.glide = false; f.rail = null; f.why = why; f.v = why === 'gap' ? 0 : f.v * 0.3; ev(r, f, { e: 'bail', why }); }
  function move(r, f, dt) {
    const c = r.c; f.cd = Math.max(0, f.cd - dt); f.ps += dt;
    if (f.bail > 0) { f.bail -= dt; if (f.why === 'gap') { f.y -= 9 * dt; if (f.bail <= 0) { const g = c.gap.find(q => f.s > q.s - 2 && f.s < q.s + q.l + 2); f.s = g ? g.s + g.l + 1 : f.s + 1; f.x = 0; f.vx = 0; f.y = ground(c, f.s, 0); f.air = false; f.v = 5; ev(r, f, { e: 'back' }); } return; } if (f.bail <= 0) f.v = Math.max(f.v, 3); }
    const L = lineAt(c, f.s), half = L.w / 2, ps = f.s;
    // よこ：まがり角では 外へ ながされる
    if (f.rail) { f.x += (f.rail.x - f.x) * Math.min(1, dt * 14); f.vx = 0; } else { const tv = f.bail > 0 ? 0 : f.ix * (3 + f.v * 0.32) * (f.air ? 0.45 : 1); f.vx += clamp(tv - f.vx, -26 * dt, 26 * dt); f.x += (f.vx - L.k * f.v * f.v * 0.55) * dt; const lim = half + 1.6; if (Math.abs(f.x) > lim) { f.x = Math.sign(f.x) * lim; if (f.v > 8 && !f.air) f.v -= 10 * dt; } }
    // 前へ
    f.off = !f.air && !f.rail && (Math.abs(f.x) > half || c.grass.some(g => f.s > g.s && f.s < g.s + g.l && f.x > g.a && f.x < g.b)); const st = !f.air && !f.rail && inStair(c, f.s);
    if (f.air) f.v -= 0.12 * f.v * dt * (f.glide ? 1.2 : 0.3); else if (f.rail) f.v = Math.min(VMAX, f.v + 1.7 * dt); else { f.v += (-L.g * 9 - 0.3 - 0.02 * f.v - 0.0042 * f.v * f.v) * dt; if (f.off) f.v -= Math.max(0, f.v - 4.2) * 2.4 * dt; if (st) { f.v -= Math.max(0, f.v - 4.5) * 1.9 * dt; if (!f.rum) ev(r, f, { e: 'rattle' }); } f.rum = !!st; }
    f.v = clamp(f.v, f.fin ? 0 : 0.6, VMAX); f.s += f.v * dt;
    // たて
    const gy = ground(c, f.s, f.x);
    if (f.rail) { const q = f.rail; f.y = lineAt(c, f.s).y + q.h; f.rt += dt; f.pts += 60 * dt; if (f.s > q.s + q.l) { f.rail = null; lift(r, f, 3.4); ev(r, f, { e: 'railend', t: f.rt }); } }
    else if (!f.air) {
      const rp = rampAt(c, ps, f.x); if (rp && f.s >= rp.s + rp.l) { const nice = f.buf > rp.s + rp.l * 0.2; f.buf = 0; lift(r, f, 0); f.vy = Math.min(9.6, 2.2 + rp.h * 1.7 + f.v * 0.17) * (nice ? 1.2 : 1); f.y = lineAt(c, ps).y + rp.h; f.big = true; ev(r, f, { e: 'launch', nice }); }
      else if (gy < f.y - 0.55) { f.air = true; f.at = 0; f.vy = 0; f.tk = []; f.trick = null; f.big = false; } else f.y = gy;
    } else {
      f.at += dt; const gl = f.glide && f.vy < 0 && !f.trick; f.vy -= G * dt * (gl ? 0.25 : 1); if (gl && f.vy < -1.7) f.vy += (-1.7 - f.vy) * Math.min(1, dt * 9); f.y += f.vy * dt; f.gl = gl;
      if (f.trick) { f.tt += dt; if (f.tt >= TRICK) { f.tk.push(f.trick); f.trick = null; ev(r, f, { e: 'did', n: f.tk.length }); } }
      const ly = lineAt(c, f.s).y; if (f.vy <= 0) for (const q of c.rail) if (f.s > q.s && f.s < q.s + q.l - 1 && Math.abs(f.x - q.x) < 0.85 && f.y - ly < q.h + 0.12 && f.y - ly > q.h - 0.5) { land(r, f, q); return; }
      if (f.y <= gy) { f.y = gy; land(r, f, null); } else if (gy < -900 && f.y < ly - 2.2) fall(r, f, 'gap');
    }
    if (!f.air && !f.rail && f.y > -900) f.safe = f.s;
    for (const q of c.hit) if (!f.hits[q.i] && Math.abs(q.s - f.s) < 0.55 && Math.abs(q.x - f.x) < (q.k === 'B' ? 0.85 : 0.55) && f.y - lineAt(c, q.s).y < (q.k === 'B' ? 0.75 : 0.6) && f.bail <= 0) { f.hits[q.i] = 1; ev(r, f, { e: 'hit', k: q.k, i: q.i }); if (q.k === 'B') fall(r, f, 'box'); else f.v *= 0.72; }
    for (const q of c.leaf) if (!f.leaf[q.i] && Math.abs(q.s - f.s) < 1.1 && Math.abs(q.x - f.x) < 1.25 && Math.abs(lineAt(c, q.s).y + q.h - f.y - 0.6) < 1.5) { f.leaf[q.i] = 1; f.lf++; f.v = Math.min(VMAX, f.v + 0.7); ev(r, f, { e: 'leaf', i: q.i }); }
  }
  function land(r, f, rail) {
    f.air = false; f.glide = false; f.gl = false; const part = f.trick ? f.tt / TRICK : 1; if (f.trick && part >= 0.72) f.tk.push(f.trick); if (f.trick && part < 0.72) { f.air = false; fall(r, f, 'trick'); return; }
    f.trick = null; const n = f.tk.length, kinds = new Set(f.tk).size; if (n) { const add = Math.min(6, 1.3 * n + (kinds === n && n > 1 ? 0.7 * (n - 1) : 0)); f.v = Math.min(VMAX, f.v + add); const p = 100 * n + 60 * (kinds - 1); f.pts += p; f.n += n; f.best = Math.max(f.best, n); ev(r, f, { e: 'land', n, kinds, p }); } else ev(r, f, { e: 'touch', h: f.at }); f.tk = [];
    if (rail) { f.rail = rail; f.rt = 0; f.vy = 0; ev(r, f, { e: 'rail' }); }
  }
  function step(r, dt) {
    if (r.done) return; r.pt += dt; if (r.phase === 'ready') { const n = 3 - Math.floor(r.pt / 0.8); if (n !== r.cd && n > 0) { r.cd = n; r.ev.push({ e: 'count', n }); } if (r.pt >= 2.4) { r.phase = 'go'; r.pt = 0; r.ev.push({ e: 'go' }); } return; }
    r.t += dt; for (const f of r.f) { if (f.fin) { f.v = Math.max(0, f.v - 7 * dt); f.s += f.v * dt; f.y = ground(r.c, f.s, f.x); continue; } if (f.i || f.auto) think(r, f, dt); move(r, f, dt); if (f.s >= r.c.len) { f.fin = true; f.air = false; f.rail = null; f.trick = null; f.time = r.t; f.place = r.f.filter(q => q.fin).length; ev(r, f, { e: 'fin', place: f.place }); } }
    // せりあい：ならぶと 少し おしのける
    for (let i = 0; i < r.f.length; i++) for (let j = i + 1; j < r.f.length; j++) { const a = r.f[i], b = r.f[j], dx = b.x - a.x; if (Math.abs(a.s - b.s) < 1 && Math.abs(dx) < 0.9 && Math.abs(a.y - b.y) < 1 && !a.rail && !b.rail) { const p = (0.9 - Math.abs(dx)) * 0.5 * (dx < 0 ? -1 : 1); a.x -= p * 0.5; b.x += p * 0.5; if (!a.bmp || r.t - a.bmp > 0.6) { a.bmp = r.t; if (!i) ev(r, a, { e: 'bump' }); } } }
    const me = r.f[0]; if (!me.fin) me.place = 1 + r.f.filter(q => q.i && (q.fin || q.s > me.s)).length; else if (r.t > me.time + 1.6) { r.done = true; r.phase = 'over'; r.score = scoreOf(r); }
    if (r.t > 420) { me.fin = true; me.time = r.t; r.done = true; r.phase = 'over'; r.score = scoreOf(r); }
  }
  const PAR = [88, 92, 90];
  function scoreOf(r) { const f = r.f[0]; return Math.max(0, Math.round(clamp((PAR[r.c.ci] * 1.6 - f.time) / (PAR[r.c.ci] * 0.6), 0, 1.25) * 160 + [90, 60, 30, 0][Math.min(3, f.place - 1)] + Math.min(110, f.pts / 40 + f.lf * 3))); }
  // うごかしかたの 手本（あいての 3人と 検証用）：うまさ sk 0..1
  function think(r, f, dt) {
    const c = r.c, sk = f.sk, m = f.m || (f.m = { t: 0, x: 0, no: {} }), look = 6 + f.v * (0.7 + sk * 0.7); m.t -= dt; if (m.t <= 0) {
      m.t = 0.12 + (1 - sk) * 0.3; let want = null; const wob = (r.r() - 0.5) * (1 - sk) * 2.2, L = lineAt(c, f.s + look * 0.5), use = (q, p) => { const id = q.s + ':' + q.x; if (m.no[id] == null) m.no[id] = r.r() < p; return m.no[id]; };
      const near = a => a.filter(q => q.s + (q.l || 0) > f.s && q.s < f.s + look * 1.7).sort((p, q) => p.s - q.s), rp = near(c.ramp).filter(q => q.s > f.s - 1)[0], gp = near(c.gap)[0], rl = near(c.rail).filter(q => q.s + 4 > f.s)[0]; if (rp && (gp && gp.s < rp.s + rp.l + 3 || use(rp, 0.35 + sk * 0.65))) want = rp.x; else if (rl && use(rl, sk)) { want = rl.x; if (!f.air && f.s > rl.s - f.v * 0.34 && f.s < rl.s + rl.l * 0.4 && Math.abs(f.x - rl.x) < 0.8) jump(r, f.i); }
      if (want == null) { want = clamp(L.k * 28 * L.w * 0.3 * sk, -L.w * 0.3, L.w * 0.3) + wob; for (const g of c.grass) if (g.s < f.s + look && g.s + g.l > f.s && want > g.a - 0.6 && want < g.b + 0.6) want = (L.w / 2 + g.a) > (L.w / 2 - g.b) ? (g.a - L.w / 2) / 2 : (g.b + L.w / 2) / 2; for (const q of c.hit) if (q.s > f.s && q.s < f.s + look && Math.abs(q.x - want) < 1.2 && r.r() < 0.35 + sk) want = q.x + (q.x > 0 ? -1.6 : 1.6); } m.x = want;
      const sr = c.stair.find(q => q.s > f.s && q.s < f.s + f.v * 0.25); if (sr && !f.air && r.r() < 0.2 + sk) jump(r, f.i); const on = rampAt(c, f.s, f.x); if (on && r.r() < sk) jump(r, f.i);
      if (f.air && !f.trick) { const ly = ground(c, f.s + f.v * 0.4, f.x), ov = ly < -900, h = f.y - (ov ? lineAt(c, f.s).y : ly), left = (f.vy + Math.sqrt(Math.max(0, f.vy * f.vy + 2 * G * Math.max(0, h)))) / G, gg = gp && f.s < gp.s + gp.l ? (gp.s + gp.l - f.s) / Math.max(3, f.v) : 0; if (gg && left < gg + 0.15) f.glide = true; else if (left > TRICK * (1.5 - sk * 0.35) && left > gg + TRICK * 0.3 && r.r() < 0.25 + sk * 0.9) trick(r, f.i, KINDS[(f.tk.length + (r.r() * 4 | 0)) % 4]); } }
    if (f.v < PUSH - 1.2 && f.cd <= 0 && r.r() < dt * (1.5 + sk * 9)) push(r, f.i); const e = m.x - f.x; f.ix = clamp(e * (0.7 + sk * 0.8) + lineAt(c, f.s + 3).k * f.v * 0.9, -1, 1);
  }
  function bot(r, sk) { const f = r.f[0]; f.auto = true; f.sk = sk; }
  const api = { DT, G, PUSH, VMAX, TRICK, KINDS, COURSES, build, lineAt, ground, rampAt, inGap, newRun, step, push, jump, trick, steer, glide, bot, scoreOf, PAR }; if (typeof module === 'object' && module.exports) module.exports = api; else root.SportsSkate = api;
})(typeof window !== 'undefined' ? window : globalThis);
