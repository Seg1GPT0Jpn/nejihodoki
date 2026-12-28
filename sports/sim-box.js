// ぽかぽか島スポーツ：いかだボクシングの 中身。pure・UMD：window.SportsBox / require
// ひとり = { hp ふんばり 0..100, en パンチの 力 0..1, lx かたむき -1..1, g まもり 0 なし | 1 うえ | 2 した, p うっている パンチ | null, stun, down }
// きまり：① S 直 / H 横 / U 上 / B おなか。うえの まもりは S・H を、したの まもりは U・B を とめる。② 体を よこへ かたむけると S・U・B は よけられる（H は よけられない＝まもる）。
//         ③ ぎりぎりで よけると 相手が すきだらけ＋まわりが ゆっくり。④ うつたびに 力が へる。からっぽだと よわい。⑤ いかだが 相手の がわへ かたむく 時に うつと 強い（波のり パンチ＝この島だけの きまり）
(function (root) {
  'use strict';
  const C = (typeof require === 'function' && typeof module === 'object') ? require('./core.js') : root.SportsCore, { rng, hash32, clamp } = C;
  const DT = 1 / 60, TIME = 75, DOWNS = 3, WAVE = 2.4;
  // w ふりかぶり, r もどり, d いたさ, c つかう 力
  const PUNCH = { S: { w: 0.12, r: 0.2, d: 4.4, c: 0.11, hi: 1 }, H: { w: 0.2, r: 0.3, d: 7.2, c: 0.19, hi: 1 }, U: { w: 0.25, r: 0.4, d: 9.4, c: 0.26, hi: 0 }, B: { w: 0.16, r: 0.27, d: 5.6, c: 0.14, hi: 0 } };
  // 相手：tell ふりかぶりの 長さ(秒), gap うつまでの 間, chain つづけて うつ 数, pw つよさ, gd まもりの うまさ, ds よける うまさ, kinds つかう パンチ, up おきあがり
  const F = (tell, gap, chain, pw, gd, ds, kinds, up) => ({ tell, gap, chain, pw, gd, ds, kinds, up });
  const FOES = [
    [F(0.95, 1.9, 1, 0.8, 0.25, 0, 'SSB', 0.3), F(0.85, 1.7, 2, 0.9, 0.35, 0.03, 'SBH', 0.45), F(0.76, 1.5, 2, 1, 0.42, 0.06, 'SHBU', 0.6)],
    [F(0.74, 1.45, 2, 1.05, 0.45, 0.06, 'SSBH', 0.5), F(0.66, 1.3, 2, 1.15, 0.52, 0.1, 'SHBU', 0.65), F(0.58, 1.15, 3, 1.25, 0.58, 0.14, 'SHBU', 0.8)],
    [F(0.58, 1.15, 3, 1.3, 0.56, 0.12, 'SHBU', 0.7), F(0.5, 1.0, 3, 1.4, 0.62, 0.17, 'SHHBU', 0.85), F(0.43, 0.9, 4, 1.5, 0.68, 0.22, 'SHHBUU', 1)],
  ];
  const man = () => ({ hp: 100, en: 1, lx: 0, ix: 0, lt: 9, g: 0, ig: 0, p: null, stun: 0, down: 0, downs: 0, hurt: 9, q: null, hand: 1, dod: 0 });
  function newRun(diff, seed, o) { diff = clamp(diff | 0, 0, 2); return { diff, seed, two: !!(o && o.two), r: rng(hash32('box:' + seed + ':' + diff)), match: 0, won: 0, score: 0, t: 0, phase: 'ready', pt: 0, left: TIME, f: [man(), man()], slow: 0, cnt: 0, cn: 0, get: 0, ev: [], done: false, stats: { hits: 0, dodge: 0, wave: 0, ko: 0 }, ai: ai0() }; }
  const ai0 = () => ({ t: 1.4, n: 0, g: 1, gt: 0.5 });
  const foe = r => FOES[r.diff][Math.min(2, r.match)];
  // いかだの かたむき -1..1。プラス＝1P から 相手の がわへ さがる
  const roll = r => Math.sin(r.t / WAVE * Math.PI * 2);
  function lean(r, who, x) { const f = r.f[who]; x = clamp(x, -1, 1); const s = Math.abs(x) > 0.5 ? Math.sign(x) : 0; if (s && s !== f.ls) f.lt = 0; f.ls = s; f.ix = x; }
  function guard(r, who, g) { r.f[who].ig = g; }
  function punch(r, who, k, side) { const f = r.f[who]; if (r.phase !== 'fight' || !PUNCH[k] || f.stun > 0) return false; if (f.p) { if (f.p.hit) f.q = [k, side]; return false; } start(r, who, k, side, 1); return true; }
  function start(r, who, k, side, m) { const f = r.f[who], P = PUNCH[k]; f.hand = side || -f.hand; f.p = { k, side: f.hand, t: 0, w: m === 1 ? P.w * (f.en < P.c ? 1.5 : 1) : m, r: P.r, hit: false, weak: f.en < P.c }; f.en = Math.max(0, f.en - P.c); f.g = 0; r.ev.push({ e: m === 1 ? 'swing' : 'tell', who, k, side: f.hand }); }
  function land(r, who) {
    const a = r.f[who], b = r.f[1 - who], p = a.p, P = PUNCH[p.k], dg = p.k !== 'H' && Math.abs(b.lx) > 0.45 && b.stun <= 0; p.hit = true;
    if (dg) { const just = b.lt < 0.3; r.ev.push({ e: 'dodge', who: 1 - who, just }); p.r += just ? 0.25 : 0; if (just) { a.stun = 1.25; a.open = 1.25; b.en = Math.min(1, b.en + 0.35); if (!r.two) r.slow = who === 1 ? 0.9 : 0; if (who === 1) r.stats.dodge++; } return; }
    const blk = b.g && b.stun <= 0 && (b.g === 1) === !!P.hi, w = (who ? -1 : 1) * roll(r), wave = w > 0.45; let d = P.d * (p.weak ? 0.45 : 1) * (wave ? 1.45 : 1) * (a.stun > 0 ? 0 : 1) * (b.open > 0 ? 1.5 : 1); if (!r.two) d *= who === 1 ? foe(r).pw * 1.5 : [0.72, 0.62, 0.54][r.diff];
    // おなじ 高さ ばかり うつと よまれる
    if (who === 0) { const A = r.ai; A.rp = A.lh === P.hi ? Math.min(6, (A.rp || 0) + 1) : 0; A.lh = P.hi; if (A.rp >= [4, 3, 2][r.diff] && !r.two) { A.g = P.hi ? 1 : 2; A.gt = 1.4; } }
    if (blk) { b.hp = Math.max(1, b.hp - d * 0.12); b.en = Math.max(0, b.en - 0.07); r.ev.push({ e: 'block', who: 1 - who, k: p.k }); if (who === 0 && !r.two && !b.p) { const A = r.ai; A.t = Math.min(A.t, 0.05); A.c = 1; A.n = Math.max(A.n, 1); } return; }
    b.hp -= d; b.hurt = 0; if (b.p && !b.p.hit && (p.k !== 'S' || r.two)) b.p = null; if (b.open <= 0 || !b.open) b.stun = Math.max(b.stun, p.k === 'S' ? 0.12 : 0.22); if (who === 0) { r.stats.hits++; if (wave) r.stats.wave++; } r.ev.push({ e: 'hit', who: 1 - who, k: p.k, side: p.side, d, wave, big: d > 11 });
    if (b.hp <= 0) { b.hp = 0; b.downs++; b.down = 1; b.p = null; b.stun = 0; b.open = 0; a.p = null; a.q = null; r.slow = 0; r.phase = 'count'; r.pt = 0; r.cnt = 0; r.cn = 0; r.get = 0; r.who = 1 - who; r.need = r.two ? 6 + b.downs * 4 : 5 + r.diff * 2 + b.downs * 4; r.ups = who === 1 ? true : b.downs < DOWNS && r.r() < foe(r).up * (b.downs === 1 ? 1 : 0.55); r.upAt = 4 + r.r() * 4; r.ev.push({ e: 'down', who: 1 - who, n: b.downs }); }
  }
  // 海へ おちた とき：おすたびに いかだへ よじのぼる
  function climb(r, who) { if (r.phase === 'count' && r.who === who && r.pt > 0.8) { r.get++; r.ev.push({ e: 'climb', who }); } }
  function step(r, dt) {
    if (r.done) return; r.pt += dt; if (r.phase === 'ready') { r.t += dt; if (r.pt > 1.6) { r.phase = 'fight'; r.pt = 0; r.ev.push({ e: 'go' }); } return; }
    if (r.phase === 'end') { r.t += dt; if (r.pt > 2.4) next(r); return; }
    if (r.phase === 'count') { r.t += dt; const b = r.f[r.who]; r.cnt = r.pt / 0.8; const n = Math.floor(r.cnt); if (n > r.cn && n <= 10) { r.cn = n; r.ev.push({ e: 'count', n }); } const up = r.who === 1 && !r.two ? r.ups && r.cnt > r.upAt : r.get >= r.need; if (b.downs >= DOWNS || r.cnt >= 10) { r.ev.push({ e: 'ko', who: 1 - r.who }); return finish(r, 1 - r.who, true); } if (up) { b.hp = Math.max(28, 62 - b.downs * 14); b.down = 0; b.en = 1; r.f[1 - r.who].en = 1; for (const f of r.f) { f.p = f.q = null; f.stun = 0; f.open = 0; } r.phase = 'fight'; r.pt = 0; r.ai = ai0(); r.ev.push({ e: 'up', who: r.who }); } return; }
    // よけた あとは 相手だけ ゆっくり
    r.slow = Math.max(0, r.slow - dt); r.t += dt; r.left -= dt; if (!r.two) cpu(r, dt * (r.slow > 0 ? 0.35 : 1));
    for (const i of [0, 1]) { const f = r.f[i], d = i === 1 && r.slow > 0 ? dt * 0.35 : dt; f.lt += dt; f.hurt += dt; f.stun = Math.max(0, f.stun - dt); f.open = Math.max(0, (f.open || 0) - dt); const tx = f.p && i === 0 ? f.ix * 0.5 : f.ix; f.lx += clamp(tx - f.lx, -9 * dt, 9 * dt); f.g = f.p || f.stun > 0 || Math.abs(f.ix) > 0.5 ? 0 : f.ig; f.en = Math.min(1, f.en + dt * (f.p ? 0 : f.g ? 0.09 : 0.3));
      if (f.p) { if (f.stun > 0.3 && !f.p.hit) { f.p = null; continue; } f.p.t += d; if (!f.p.hit && f.p.t >= f.p.w) { land(r, i); if (r.phase !== 'fight') return; } if (f.p && f.p.t >= f.p.w + f.p.r) { f.p = null; if (f.q && f.stun <= 0) { const q = f.q; f.q = null; start(r, i, q[0], q[1], 1); } } } }
    if (r.left <= 0) { r.left = 0; const v = f => f.hp - f.downs * 40; r.ev.push({ e: 'time' }); finish(r, v(r.f[0]) >= v(r.f[1]) ? 0 : 1, false); }
  }
  function finish(r, w, ko) { r.phase = 'end'; r.pt = 0; r.last = w; r.ko = ko; if (w === 0) { r.won++; if (ko) r.stats.ko++; r.score += 600 + (ko ? 150 : 0) + Math.round(r.f[0].hp * (r.f[0].downs ? 0.5 : 1.5)) + Math.round(r.left / TIME * 100); } else r.score += Math.round(clamp(100 - r.f[1].hp, 0, 100) * 1.5) + r.f[1].downs * 60; r.ev.push({ e: 'match', won: w === 0, ko }); }
  function next(r) { r.match++; if (r.two || r.match >= 3) { r.done = true; r.phase = 'over'; return; } r.f = [man(), man()]; r.phase = 'ready'; r.pt = 0; r.left = TIME; r.slow = 0; r.ai = ai0(); }
  function cpu(r, dt) {
    const a = r.ai, me = r.f[1], op = r.f[0], q = foe(r); a.t -= dt; a.gt -= dt; if (me.stun > 0) { a.n = 0; a.t = Math.max(a.t, [0.35, 0.25, 0.15][r.diff]); return; }
    // まもりは うえ と した を いったり きたり。たまに ふらっと 下ろす
    if (a.gt <= 0) { a.gt = 0.7 + r.r() * 1.1; const u = r.r(); a.g = u < q.gd ? 1 : u < q.gd * 1.5 ? 2 : 0; } guard(r, 1, a.g);
    if (op.p && !op.p.seen && !me.p) { op.p.seen = 1; a.dg = r.r() < q.ds && op.p.k !== 'H' ? 0.35 : 0; } a.dg = Math.max(0, (a.dg || 0) - dt); lean(r, 1, a.dg > 0 ? op.p && op.p.side > 0 ? 1 : -1 : 0);
    if (!me.p && a.t <= 0) { if (a.n <= 0) a.n = 1 + Math.floor(r.r() * q.chain); const k = q.kinds[Math.floor(r.r() * q.kinds.length)]; start(r, 1, k, r.r() < 0.5 ? 1 : -1, q.tell * (a.c ? 0.72 : 1)); a.n--; a.c = a.n > 0; a.t = a.n > 0 ? q.tell * 0.72 + PUNCH[k].r + 0.05 : q.tell + q.gap * (0.7 + r.r() * 0.6); }
  }
  // 検証用の 手：re 気づく 秒, ac 正しい まもりを えらぶ 率, open まもりの あいた ほうを うつ 率 / mash 直だけ 連打 / turtle まもるだけ / idle
  function bot(r, o) {
    const m = r.bm || (r.bm = { t: 0, c: 0, r: rng(hash32('b' + r.seed)) }), me = r.f[0], op = r.f[1]; if (r.phase === 'count' && r.who === 0) { m.c += DT; if (m.c > (o.idle ? 99 : 0.2)) { m.c = 0; climb(r, 0); } return; } if (r.phase !== 'fight' || o.idle) return;
    if (o.mash) { punch(r, 0, 'S'); return; } if (o.turtle) { guard(r, 0, 1); return; } m.t -= DT;
    if (op.p && !op.p.hit) { const p = op.p; if (p.bot == null) p.bot = m.r() < o.ac ? 1 : 0; const left = (p.w - p.t) / (r.slow > 0 ? 0.35 : 1); if (p.t > o.re && !me.p) { if (!p.bot) { return; } if (p.k === 'H') { lean(r, 0, 0); guard(r, 0, 1); } else if (left < 0.22) lean(r, 0, p.side > 0 ? -1 : 1); return; } return; }
    lean(r, 0, 0); guard(r, 0, 0); if (m.t > 0 || me.p) return; const smart = m.r() < o.open, hi = op.g === 2 || (op.g === 0 && m.r() < 0.5); if (op.stun <= 0 && smart && me.en < 0.35) { m.t = 0.3; return; } if (o.wave && op.stun <= 0 && roll(r) < 0) { m.t = 0.1; return; } punch(r, 0, smart ? (op.stun > 0 ? 'U' : hi ? 'H' : 'B') : 'SHUB'[Math.floor(m.r() * 4)]); m.t = o.gap || 0.25;
  }
  const api = { DT, TIME, DOWNS, WAVE, PUNCH, FOES, newRun, step, lean, guard, punch, climb, bot, foe, roll }; if (typeof module === 'object' && module.exports) module.exports = api; else root.SportsBox = api;
})(typeof window !== 'undefined' ? window : globalThis);
