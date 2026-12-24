// ダイヤモンドデイズ：やきゅうエンジン（かならず同じ手順なら同じ結果になる。node でもブラウザでも動く）
// 1球ごとに startPitch → step（60分の1秒ずつ）→ 結果 → next。状態 S はただの JSON（JSON.parse(JSON.stringify(S)) でコピーできる）。
// ぜんぶオリジナルの仕組みです。数字は「手ざわりで決めた」もの（docs/research/baseball-mechanics.md）。
(function (root) {
  'use strict';
  const D2R = Math.PI / 180;
  const CFG = root.DiamondConfig || (typeof require === 'function' ? require('./config.js') : null);
  const C = CFG.C;
  const POS = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
  const POSN = { P: { ja: 'ピッチャー', en: 'pitcher' }, C: { ja: 'キャッチャー', en: 'catcher' }, '1B': { ja: 'ファースト', en: 'first' }, '2B': { ja: 'セカンド', en: 'second' }, '3B': { ja: 'サード', en: 'third' }, SS: { ja: 'ショート', en: 'short' }, LF: { ja: 'レフト', en: 'left' }, CF: { ja: 'センター', en: 'center' }, RF: { ja: 'ライト', en: 'right' } };
  const SPOT = { P: [0, 18.4], C: [0, -1.5], '1B': [17.5, 25], '2B': [8.5, 38], SS: [-9, 37], '3B': [-21, 24], LF: [-33, 70], CF: [0, 78], RF: [33, 70] };
  const PITCH = CFG.PITCH;
  const cl = (x, a, b) => (x < a ? a : x > b ? b : x);
  const L2 = (ja, en) => ({ ja, en });
  const FOLD = (n, d) => { const k = Math.pow(10, d); return Math.round(n * k) / k; };

  // ---------------------------------------------------------------- 乱数（mulberry32）
  function rnd(S) { let t = (S.rs = (S.rs + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function gauss(S) { const u = rnd(S) || 1e-9, v = rnd(S); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const clone = o => JSON.parse(JSON.stringify(o));

  // ---------------------------------------------------------------- 新しい試合
  function prepTeam(t) {
    const T = clone(t);
    T.ps = T.ps || [].concat(T.sp.slice(0, 1), T.sp.slice(1), T.bp);
    T.cp = 0; T.bi = 0; T.shift = 0; T.used = [0];
    const z = () => ({ ab: 0, h: 0, d2: 0, d3: 0, hr: 0, rbi: 0, bb: 0, k: 0, r: 0, sb: 0 });
    for (const h of T.lu.concat(T.bench)) h.st = z();
    for (const p of T.ps) { p.st = { o: 0, h: 0, r: 0, er: 0, bb: 0, k: 0, np: 0, hr: 0 }; p.cnt = 0; }
    return T;
  }
  function pitcherBat(p) { return { id: p.id, name: p.name, pos: 'P', hand: p.hand, con: 24, pow: 18, spd: 38, arm: p.arm || 55, fld: p.fld || 55, traj: 1, isP: true, st: { ab: 0, h: 0, d2: 0, d3: 0, hr: 0, rbi: 0, bb: 0, k: 0, r: 0, sb: 0 } }; }
  function newGame(o) {
    o = o || {};
    const A = prepTeam(o.teams[0]), B = prepTeam(o.teams[1]);
    const S = {
      v: CFG.NETV, rs: (o.seed | 0) || 1, opts: { innings: o.innings || 9, dh: o.dh !== false, mercy: !!o.mercy, extra: o.extra == null ? 3 : o.extra, cur: o.cur || [1, 1], as: o.as || [0, 0], ask: o.ask || [false, false] },
      teams: [A, B], inn: 1, half: 0, outs: 0, balls: 0, strikes: 0, bases: [null, null, null], runs: [0, 0], hits: [0, 0], errs: [0, 0], line: [[], []],
      phase: 'ready', pitch: null, sw: null, steal: 0, last: null, pend: null, over: false, result: null, log: [], frame: 0, pc: 0, hrs: 0, inRuns: 0,
    };
    for (let i = 0; i < 2; i++) {
      const T = S.teams[i];
      if (o.start && o.start[i] != null && o.start[i] > 0 && o.start[i] < 5) { const p = T.ps.splice(o.start[i], 1)[0]; T.ps.unshift(p); }
      if (!S.opts.dh) { const k = T.lu.findIndex(h => h.pos === 'DH'); if (k >= 0) T.lu[k] = pitcherBat(T.ps[0]); }
    }
    S.line[0].push(0);
    return S;
  }
  const assistOf = S => CFG.ASSIST[(S.opts.as || [0, 0])[S.half]] || CFG.ASSIST[0], lagOf = S => assistOf(S).lag; // いま 打つ人の てだすけ
  const batTeam = S => S.teams[S.half], fldTeam = S => S.teams[1 - S.half];
  const curBatter = S => { const T = batTeam(S); return T.lu[T.bi % 9]; };
  const curPitcher = S => { const T = fldTeam(S); return T.ps[T.cp]; };
  const capOf = p => CFG.PITCHER.STAMINA_BASE + p.sta * CFG.PITCHER.STAMINA_K;
  const fatigue = p => cl((p.cnt - capOf(p) * 0.55) / (capOf(p) * 0.65), 0, 1);

  // ---------------------------------------------------------------- 球のすじ（ストライクゾーンは x,y とも -1〜1。キャッチャーから見て x は右がプラス、y は上がプラス）
  function pitchPos(pt, f) {
    const d = cl(f / pt.N, 0, 1), s = cl((d - 0.38) / 0.62, 0, 1), sb = s * s;
    const sx = pt.rx + (pt.x - pt.mx - pt.rx) * d, sy = pt.ry + (pt.y - pt.my - pt.ry) * d;
    return { x: sx + pt.mx * sb, y: sy + pt.my * sb, d };
  }
  function startPitch(S, pi) {
    if (S.phase !== 'ready') return false;
    const p = curPitcher(S); pi = pi || {};
    let type = PITCH[pi.type] ? pi.type : 'ff', lv = 0;
    if (type !== 'ff') { const e = p.pitches.find(a => a[0] === type); if (!e) type = 'ff'; else lv = e[1]; }
    const def = PITCH[type], fat = fatigue(p);
    const q = cl(pi.q == null ? 0.5 : pi.q, 0, 1);
    const PC = CFG.PITCHER, base = PC.SIG_BASE - p.ctl * PC.SIG_CTL;
    const sig = base * (1 + fat * 0.9) * (1.9 - 1.5 * q) * (1 + lv * 0.02) * (S.quick ? PC.QUICK_SIG : 1);
    const tx = cl(+pi.tx || 0, -1.9, 1.9), ty = cl(+pi.ty || 0, -1.9, 1.9);
    const x = tx + gauss(S) * sig, y = ty + gauss(S) * sig * 0.9;
    const spd = Math.round(p.spd + def.dv - fat * 7 + (q - 0.5) * 3);
    const mir = p.hand === 'L' ? -1 : 1;
    const N = Math.round(cl(Math.round(38 + (162 - spd) * 0.9), 36, 100) * assistOf(S).slow);
    S.pitch = { type, lv, spd, N, f: 0, tx, ty, x: FOLD(x, 3), y: FOLD(y, 3), mx: def.mx * lv * mir, my: def.my * lv, rx: 0.15 * mir, ry: 1.6, q: FOLD(q, 3), sig: FOLD(sig, 3), steal: S.steal, quick: S.quick ? 1 : 0 };
    S.sw = null; S.phase = 'flight'; S.cur = { cx: 0, cy: 0 };
    return true;
  }
  // bi: { cx, cy, swing: 0|1|2|3(バント) }
  function step(S, bi) {
    if (S.phase !== 'flight') return;
    const pt = S.pitch; bi = bi || {};
    if (bi.cx != null) { S.cur.cx = cl(+bi.cx, -2.2, 2.2); S.cur.cy = cl(+bi.cy, -2.2, 2.2); }
    if (bi.swing && !S.sw) S.sw = { kind: bi.swing | 0, f: pt.f, cx: S.cur.cx, cy: S.cur.cy };
    pt.f++; S.frame++;
    if (pt.f >= pt.N) resolvePitch(S);
  }
  function runPitch(S, pi, plan) { // テストやボット用：1球ぶんを最後まで進める。plan = { fs, kind, cx, cy }（fs は押すフレーム）
    if (!startPitch(S, pi)) return false;
    plan = plan || {};
    for (let i = 0; i < C.MAX_PITCH_FRAMES && S.phase === 'flight'; i++) step(S, { cx: plan.cx || 0, cy: plan.cy || 0, swing: plan.kind && S.pitch.f === plan.fs ? plan.kind : 0 });
    return true;
  }

  // ---------------------------------------------------------------- ことば
  function pushLog(S, ja, en) { S.log.push({ ja, en, i: S.inn, h: S.half }); if (S.log.length > 400) S.log.splice(0, 100); }
  const ordinal = n => ({ ja: n + '回' + '', en: n + '' });
  function setLast(S, o) { S.last = Object.assign({ k: 'pitch', txt: L2('', ''), sub: null, runs: 0, outs: 0, moves: [], hit: null }, o); S.last.pitch = S.pitch ? { type: S.pitch.type, spd: S.pitch.spd, x: S.pitch.x, y: S.pitch.y } : null; pushLog(S, S.last.txt.ja + (S.last.sub ? ' ' + S.last.sub.ja : ''), S.last.txt.en + (S.last.sub ? ' ' + S.last.sub.en : '')); }

  // ---------------------------------------------------------------- 1球の結果
  function isStrikeLoc(S, x, y) {
    const e = 0.07; const ax = Math.abs(x), ay = Math.abs(y);
    if (ax <= C.ZH - e && ay <= C.ZH - e) return true;
    if (ax > C.ZH + e || ay > C.ZH + e) return false;
    return rnd(S) < 0.5; // ふちの判定
  }
  function resolvePitch(S) {
    const pt = S.pitch, sw = S.sw, p = curPitcher(S), b = curBatter(S);
    p.cnt++; p.st.np++; S.pc++;
    if (sw && sw.kind === 3) return resolveBunt(S, pt, sw, p, b);
    if (sw) return resolveSwing(S, pt, sw, p, b);
    const strike = isStrikeLoc(S, pt.x, pt.y);
    // 盗塁（見のがし）
    if (strike) {
      S.strikes++;
      if (S.strikes >= 3) { setLast(S, { k: 'k', txt: L2('見のがし三振！', 'Struck out looking!') }); return strikeout(S, b, p, true); }
      setLast(S, { k: 'strike', txt: L2('ストライク', 'Strike') });
    } else {
      // デッドボール・暴投
      const inside = (b.hand === 'L' ? pt.x : -pt.x);
      if (inside > 1.2 && rnd(S) < 0.16 * (inside - 1.1)) return hbp(S, b, p);
      S.balls++;
      const wild = (Math.abs(pt.x) > 2.05 || pt.y < -1.8) && S.bases.some(Boolean);
      if (S.balls >= 4) return walk(S, b, p, false);
      let ex = '';
      if (wild && rnd(S) < 0.45) { const m = wildAdvance(S); if (m) ex = m; }
      setLast(S, { k: 'ball', txt: L2('ボール', 'Ball'), sub: ex ? L2('暴投で進塁', 'Wild pitch, runners advance') : null });
    }
    finishPitch(S, false);
  }
  function wildAdvanceAll(S) { let n = 0; if (S.bases[2]) { score(S, S.bases[2], false); S.bases[2] = null; n++; } if (S.bases[1]) { S.bases[2] = S.bases[1]; S.bases[1] = null; } if (S.bases[0]) { S.bases[1] = S.bases[0]; S.bases[0] = null; } return n; }
  function wildAdvance(S) {
    let moved = false;
    for (let j = 2; j >= 0; j--) { const r = S.bases[j]; if (!r) continue; if (j === 2) { score(S, r, false); S.bases[2] = null; moved = true; } else if (!S.bases[j + 1]) { S.bases[j + 1] = r; S.bases[j] = null; moved = true; } }
    return moved;
  }
  // 盗塁など、1球のおわりの処理（打席がつづくとき）
  function finishPitch(S, inPlayDone) {
    if (S.steal && !inPlayDone && !S.over) stealResolve(S);
    S.steal = 0; S.quick = 0;
    if (S.outs >= 3 && !S.pend) { S.pend = 'half'; }
    S.phase = 'result';
  }
  function stealResolve(S) {
    const pt = S.pitch, c = fieldersOf(S).C, p = curPitcher(S); let txt = '';
    // 2塁ランナー→3塁と 1塁ランナー→2塁（あいた塁だけ）
    const goes = [];
    if (S.bases[1] && !S.bases[2]) goes.push(1);
    if (S.bases[0] && !S.bases[1]) goes.push(0);
    if (S.bases[0] && S.bases[1] && !S.bases[2]) { /* 満塁でないダブルスチール */ goes.length = 0; goes.push(1, 0); }
    for (const j of goes) {
      const r = S.bases[j]; if (!r) continue; const h = batTeam(S).lu[r.i] || batTeam(S).bench[0];
      const lead = pt.N - 50; // おそい球ほど走りやすい
      const pr = cl(0.52 + (h.spd - 50) * 0.0075 + lead * 0.006 - (c.arm - 50) * 0.005 - (p.hand === 'L' ? 0.04 : 0) + (j === 1 ? -0.04 : 0) + (pt.quick ? CFG.PITCHER.QUICK_STEAL : 0), 0.12, 0.93);
      if (rnd(S) < pr) { S.bases[j + 1] = r; S.bases[j] = null; h.st.sb++; txt += (j === 1 ? '3' : '2') + '盗塁成功 '; pushLog(S, h.name.ja + ' 盗塁成功', h.name.en + ' steals ' + (j + 2)); S.last && S.last.moves.push({ from: j + 1, to: j + 2 }); }
      else { S.bases[j] = null; outsAdd(S, 1, true); pushLog(S, h.name.ja + ' 盗塁失敗', h.name.en + ' caught stealing'); S.last && S.last.moves.push({ from: j + 1, to: -1 }); S.last && (S.last.cs = (S.last.cs || 0) + 1); }
    }
    if (S.last && goes.length) { S.last.steal = true; S.last.sub = S.last.sub || L2('盗塁をしかけた', 'Steal attempt'); }
    void txt;
  }
  function outsAdd(S, n, pitcherCredit) {
    S.outs += n; if (pitcherCredit) curPitcher(S).st.o += n; if (S.last) S.last.outs += n;
    if (S.outs >= 3) S.pend = 'half';
  }
  function score(S, r, rbi) {
    const t = S.half, b = batTeam(S);
    S.runs[t]++; S.line[t][S.line[t].length - 1]++; if (S.last) S.last.runs++;
    const h = b.lu[r.i] || null; if (h) h.st.r++;
    const rp = fldTeam(S).ps[r.p]; if (rp) { rp.st.r++; if (!r.ue) rp.st.er++; }
    return rbi;
  }
  function strikeout(S, b, p, look) {
    b.st.ab++; b.st.k++; p.st.k++;
    outsAdd(S, 1, true); if (S.steal) { S.steal = 0; }
    endPA(S); S.phase = 'result';
  }
  function walk(S, b, p, ibb) {
    b.st.bb++; p.st.bb++;
    const rb = forceAdvance(S, { i: batTeam(S).bi % 9, p: fldTeam(S).cp, ue: false });
    setLast(S, { k: 'bb', txt: L2(ibb ? '敬遠' : 'フォアボール', ibb ? 'Intentional walk' : 'Walk'), sub: rb ? L2(rb + '点', rb + ' run' + (rb > 1 ? 's' : '')) : null });
    if (rb) b.st.rbi += rb;
    endPA(S); S.steal = 0; S.phase = 'result'; checkWalkoff(S);
  }
  function hbp(S, b, p) {
    p.st.bb++; // 与四死球としてまとめる
    const rb = forceAdvance(S, { i: batTeam(S).bi % 9, p: fldTeam(S).cp, ue: false }); if (rb) b.st.rbi += rb;
    setLast(S, { k: 'hbp', txt: L2('デッドボール', 'Hit by pitch') });
    endPA(S); S.steal = 0; S.phase = 'result'; checkWalkoff(S);
  }
  function forceAdvance(S, runner) { // バッターが1塁へ。押し出しだけ点が入る
    const B = S.bases; let rb = 0;
    if (B[0]) { if (B[1]) { if (B[2]) { score(S, B[2], true); rb = 1; } B[2] = B[1]; } B[1] = B[0]; }
    B[0] = runner; return rb;
  }
  function endPA(S) { const T = batTeam(S); T.bi++; S.balls = 0; S.strikes = 0; S.steal = 0; }

  // ---------------------------------------------------------------- スイング
  const l0 = (S, pt, sw) => [FOLD(pt.x - sw.cx, 2), FOLD(pt.y - sw.cy, 2)]; // カーソルと 球の ずれ（ふりかえり用）
  function resolveSwing(S, pt, sw, p, b) {
    const as = assistOf(S), dt = (sw.f + as.lag - pt.N) / as.slow, power = sw.kind === 2;
    const BC = CFG.BAT, cs = ((S.opts.cur || [1, 1])[S.half]) || 1;
    const W = ((power ? BC.WIN_POWER : BC.WIN_CONTACT) + b.con * BC.WIN_CON) * as.win;
    const t = 1 - Math.abs(dt) / W; S.tm = { d: FOLD(cl(dt / W, -1.6, 1.6), 2), miss: l0(S, pt, sw) };
    const dx = pt.x - sw.cx, dy = pt.y - sw.cy, d = Math.hypot(dx, dy);
    const R = ((power ? BC.R_POWER : BC.R_CONTACT) + b.con * BC.R_CON) * cs * as.r;
    const l = 1 - d / R;
    const out = Math.hypot(Math.max(Math.abs(pt.x) - 1, 0), Math.max(Math.abs(pt.y) - 1, 0));
    const fat = fatigue(p);
    const stuff = cl((pt.spd - 125) / 35 * 0.3 + pt.lv / 7 * 0.34 - fat * 0.1, 0, 0.8);
    if (t <= 0 || l <= 0) return swingMiss(S, b, p, t <= 0 ? (dt < 0 ? L2('はやすぎる！', 'Way early') : L2('おそすぎる！', 'Way late')) : L2('ミートできず', 'Missed the pitch'), dt, t <= 0.15 || l <= 0.15 ? null : null);
    const q = Math.sqrt(t * l);
    const pc = cl(BC.PC0 + BC.PCQ * q + (b.con - 50) * BC.PC_CON - stuff * BC.PC_STUFF - out * BC.PC_OUT + (power ? -0.04 : 0.04), 0.03, 0.99);
    if (rnd(S) > pc && !as.sure) return swingMiss(S, b, p, L2('空振り', 'Swing and a miss'), dt);
    const qq = cl((as.sure ? as.floor + q * (1 - as.floor) : q) + (rnd(S) - 0.5) * 0.25 + (b.con - 50) * 0.002 - stuff * 0.1 - out * 0.2, 0, 1);
    // むき：はやいほど引っぱる（右打者はレフト側。マイナス=レフト）
    const pull = (b.hand === 'L' ? 1 : b.hand === 'S' ? (p.hand === 'R' ? 1 : -1) : -1);
    const inside = (b.hand === 'L' ? pt.x : b.hand === 'S' ? (p.hand === 'R' ? pt.x : -pt.x) : -pt.x);
    let ang = pull * ((as.sure ? -dt / W * 37 : -dt * 4.3) + inside * 6.5) + gauss(S) * (6.5 - qq * 3.5);
    let la = 9 + (b.traj - 1) * 4.5 + dy * 20 + gauss(S) * (8.5 - qq * 5) + (power ? 2.5 : 0);
    la = cl(la, -28, 72);
    const v0 = (108 + b.pow * 0.5 + (power ? 12 : 0) + (pt.spd - 135) * 0.1) * (0.6 + 0.5 * qq) * (1 + gauss(S) * 0.025);
    const foul = Math.abs(ang) > C.DEG_FOUL || (qq < 0.18 && rnd(S) < 0.4);
    if (foul) return foulBall(S, b, p, pt, ang, la, v0);
    return ballInPlay(S, b, p, pt, ang, la, v0, qq, false);
  }
  function swingMiss(S, b, p, why, dt) {
    S.strikes++;
    if (S.strikes >= 3) { setLast(S, { k: 'k', txt: L2('空振り三振！', 'Struck out swinging!'), sub: null, swing: true }); return strikeout(S, b, p, false); }
    setLast(S, { k: 'swing', txt: why, sub: L2('ストライク', 'Strike'), swing: true, dt });
    finishPitch(S, false);
  }
  function foulBall(S, b, p, pt, ang, la, v0) {
    const high = la > 52 && rnd(S) < 0.3;
    if (high && Math.abs(ang) > 45 && v0 < 120) {
      // ファウルフライをとられる
      b.st.ab++; outsAdd(S, 1, true); setLast(S, { k: 'out', txt: L2('ファウルフライ', 'Fouled out'), sub: null, foul: true }); endPA(S); S.phase = 'result'; return;
    }
    if (S.strikes < 2) S.strikes++;
    setLast(S, { k: 'foul', txt: L2('ファウル', 'Foul'), sub: null, swing: true, hit: { ang: FOLD(ang, 1), la: FOLD(la, 1), v: Math.round(v0) } });
    finishPitch(S, false);
  }

  // ---------------------------------------------------------------- 打球のすじ
  function fenceAt(a) { const u = cl(Math.abs(a) / C.DEG_FOUL, 0, 1); return C.FENCE_MAX - (C.FENCE_MAX - C.FENCE_MIN) * u * u; }
  function simBall(vk, angDeg, laDeg) {
    const SUB = C.SUB || 1, dt = 1 / 60 / SUB, v = vk / 3.6, Lr = laDeg * D2R, Ar = angDeg * D2R;
    let vx = v * Math.cos(Lr) * Math.sin(Ar), vy = v * Math.cos(Lr) * Math.cos(Ar), vz = v * Math.sin(Lr);
    let x = 0, y = 0, z = 1.0, bounced = 0, rolling = false;
    const P = []; let wall = -1, hr = -1, n = 0, done = false, land = 0;
    for (let i = 0; i < 900 && !done; i++) {
      P.push(x, y, z, bounced); n++;
      for (let q = 0; q < SUB; q++) {
        if (!rolling) {
          const sp = Math.hypot(vx, vy, vz), k = C.DRAG * sp;
          vx -= k * vx * dt; vy -= k * vy * dt; vz -= (C.G + k * vz) * dt;
          if (!bounced && laDeg > 8) vz += C.LIFT * Math.min(Math.hypot(vx, vy), 40) * dt * Math.min(1, laDeg / 30) * 0.3;
          x += vx * dt; y += vy * dt; z += vz * dt;
          if (z <= 0) {
            z = 0; if (!bounced) land = Math.hypot(x, y); bounced = 1;
            if (-vz > 2.2) { vz = -vz * C.REST; vx *= C.FRIC; vy *= C.FRIC; } else { vz = 0; rolling = true; }
          }
        } else {
          const sp = Math.hypot(vx, vy), ns = sp - C.ROLL * dt;
          if (ns < 0.4) { P.push(x, y, 0, 1); n++; done = true; break; }
          vx *= ns / sp; vy *= ns / sp; x += vx * dt; y += vy * dt;
        }
        const a = Math.atan2(x, y) / D2R, r = Math.hypot(x, y), fr = fenceAt(a);
        if (r >= fr) { if (z >= C.FENCE_H) hr = n; else wall = n; P.push(x, y, z >= C.FENCE_H ? z : Math.max(0, Math.min(z, C.FENCE_H)), bounced); n++; done = true; break; }
      }
    }
    if (hr >= 0) for (let i = 0; i < 4000 && z > 0; i++) { const k = C.DRAG * Math.hypot(vx, vy, vz); vx -= k * vx * dt; vy -= k * vy * dt; vz -= (C.G + k * vz) * dt; x += vx * dt; y += vy * dt; z += vz * dt; if (z <= 0) land = Math.hypot(x, y); } // フェンスの むこうまで 飛んだ 距離
    return { P, n, wall, hr, land: land || Math.hypot(x, y) };
  }
  function defense(S) {
    const T = fldTeam(S), sh = T.shift | 0, p = T.ps[T.cp], m = {};
    for (const h of T.lu) if (h.pos !== 'DH') m[h.pos] = h;
    m.P = m.P || { fld: p.fld || 50, arm: p.arm || 55, pos: 'P' };
    const F = {};
    for (const pos of POS) {
      const h = m[pos] || { fld: 50, arm: 50 }, sp = SPOT[pos];
      let x = sp[0], y = sp[1];
      const inf = pos === 'P' || pos === 'C' || pos === '1B' || pos === '2B' || pos === 'SS' || pos === '3B';
      if (sh === 1 && inf && pos !== 'P' && pos !== 'C') { y *= 0.74; x *= 0.9; }
      if (sh === 2 && !inf) { y += 9; }
      F[pos] = { pos, x, y, fld: h.fld, arm: h.arm, h };
    }
    return F;
  }
  function fieldersOf(S) { return defense(S); }
  const isInf = pos => pos === 'P' || pos === 'C' || pos === '1B' || pos === '2B' || pos === 'SS' || pos === '3B';
  const runFirst = spd => CFG.RUN.FIRST0 - spd * CFG.RUN.FIRST_K;
  const seg = spd => CFG.RUN.SEG0 - spd * CFG.RUN.SEG_K;
  const tBat = (spd, T) => runFirst(spd) + (T - 1) * seg(spd);
  const tRunner = (spd, j, T, bonus) => 0.35 + (T - j) * seg(spd) + 0.2 - (bonus || 0);
  const armSpeed = arm => CFG.RUN.ARM0 + arm * CFG.RUN.ARM_K;
  function throwT(fp, fx, fy, base, arm, inf) {
    const d = dist(fx, fy, C.BASES[base][0], C.BASES[base][1]);
    return d / armSpeed(arm) + (inf ? 0.32 : 0.46) + (d > 62 ? 0.5 : 0);
  }
  function posName(pos, lang) { return POSN[pos][lang]; }

  function ballInPlay(S, b, p, pt, ang, la, v0, qq, bunt) {
    const rs0 = S.rs;
    const sim = simBall(v0, ang, la);
    const F = defense(S), fl = Object.values(F);
    for (const f of fl) {
      const air = 1;
      const FC = CFG.FIELD; f.vf = FC.VF0 + f.fld * FC.VF_K; f.react = FC.REACT0 + (100 - f.fld) * FC.REACT_K; f.rA = FC.RA0 + f.fld * FC.RA_K; f.rG = FC.RG0 + f.fld * FC.RG_K; f.dive = cl(FC.DIVE0 + f.fld * FC.DIVE_K, 0.2, 0.75); void air;
    }
    const cond = la > 24 ? 'fly' : la > 9 ? 'line' : 'ground';
    const hitInfo = { v: Math.round(v0), la: FOLD(la, 1), ang: FOLD(ang, 1), type: cond };
    // ホームランのとき
    const dis = {};
    let hit = null; const stepI = 2;
    const end = sim.hr >= 0 ? sim.hr : sim.n - 1;
    for (let i = 0; i <= end && !hit; i += stepI) {
      const x = sim.P[i * 4], y = sim.P[i * 4 + 1], z = sim.P[i * 4 + 2], bn = sim.P[i * 4 + 3], t = i / 60;
      if (sim.hr >= 0 && i >= sim.hr - 1) break;
      for (const f of fl) {
        if (dis[f.pos]) continue;
        const d = Math.hypot(x - f.x, y - f.y), air = !bn && z > 0.05, zmax = air ? 2.7 : 1.0, r = air ? f.rA : f.rG;
        if (z > zmax || t < f.react + 0.05 || (f.pos === 'C' && (t < 1.0 || y > 12))) continue;
        const avail = Math.max(0, t - f.react) * f.vf;
        if (d - r <= avail) { hit = { f, i, t, x, y, z, air, dive: false }; break; }
        if (d - r <= avail + 1.3 && rnd(S) < f.dive) { hit = { f, i, t, x, y, z, air, dive: true }; break; }
        if (d - r <= avail + 1.3) dis[f.pos] = 1;
      }
    }
    const hi = Object.assign(hitInfo, { path: pathOf(sim, hit ? hit.i : (sim.hr >= 0 ? sim.hr : sim.n - 1)), dist: FOLD(sim.hr >= 0 ? sim.land : Math.hypot(sim.P[(sim.n - 1) * 4], sim.P[(sim.n - 1) * 4 + 1]), 1), land: FOLD(sim.land, 1) });
    if (!hit && sim.hr >= 0) return homeRun(S, b, p, hi, sim);
    // 守りの人が「どこへ投げるか」をえらぶ：ランナーがいて、フライでとれない打球のときだけ聞く（答えをうけて、同じ乱数から やりなおす）
    if (S.opts.ask && S.opts.ask[1 - S.half] && S.pref == null && !bunt && S.bases.some(Boolean) && !(hit && hit.air)) {
      S.rs = rs0; S.ask = { ang, la, v0, qq, bases: askBases(S) }; S.phase = 'ask'; return;
    }
    return fieldPlay(S, b, p, hit, sim, F, hi, cond, ang, qq, bunt, la);
  }
  function askBases(S) { const o = []; if (S.bases[0] || true) o.push(1); if (S.bases[0]) o.push(2); if (S.bases[0] && S.bases[1]) o.push(3); if (S.bases[2]) o.push(4); return o; }
  function answer(S, base) { // 0 = おまかせ。1〜4 = その塁へ投げる（4 = ホーム）
    if (S.phase !== 'ask' || !S.ask) return false;
    const a = S.ask; S.ask = null; S.phase = 'flight'; S.pref = base | 0;
    const b = curBatter(S), p = curPitcher(S);
    ballInPlay(S, b, p, S.pitch, a.ang, a.la, a.v0, a.qq, false); S.pref = null; return true;
  }
  function pathOf(sim, upto) {
    const out = []; const m = Math.min(upto + 1, sim.n);
    for (let i = 0; i < m; i += 1) out.push(FOLD(sim.P[i * 4], 1), FOLD(sim.P[i * 4 + 1], 1), FOLD(sim.P[i * 4 + 2], 1));
    return out;
  }
  function homeRun(S, b, p, hi, sim) {
    let n = 1; const T = batTeam(S);
    for (let j = 0; j < 3; j++) if (S.bases[j]) { score(S, S.bases[j], true); n++; S.bases[j] = null; }
    S.hrs++;
    const runner = { i: T.bi % 9, p: fldTeam(S).cp, ue: false }; score(S, runner, true);
    b.st.ab++; b.st.h++; b.st.hr++; b.st.rbi += n; p.st.h++; p.st.hr++; S.hits[S.half]++;
    const moves = [{ from: 0, to: 4 }]; for (let j = 0; j < 3; j++) moves.push({ from: j + 1, to: 4 });
    setLast(S, { k: 'hr', txt: L2('ホームラン！', 'HOME RUN!'), sub: L2(Math.round(hi.dist) + 'm ' + (n > 1 ? n + '点' : 'ソロ'), Math.round(hi.dist) + 'm ' + (n > 1 ? n + ' runs' : 'solo')), hit: hi, runs: n, moves });
    S.last.runs = n; S.last.hr = true; S.lastHR = { path: hi.path, v: hi.v, la: hi.la, ang: hi.ang, dist: hi.dist, by: b.name };
    endPA(S); S.steal = 0; S.phase = 'result'; checkWalkoff(S);
    void sim;
  }
  function addMove(S, from, to) { S.last.moves.push({ from, to }); }

  // ---------------------------------------------------------------- 守備（じどう）
  function fieldPlay(S, b, p, hit, sim, F, hi, cond, ang, qq, bunt, la) {
    const T = batTeam(S), bat = { i: T.bi % 9, p: fldTeam(S).cp, ue: false }, B = S.bases, outs0 = S.outs;
    const spdB = b.spd, trail = []; let first = true;
    setLast(S, { k: 'play', txt: L2('', ''), hit: hi, moves: [] }); S.last.pos = null;
    S.pend = S.pend; first = !first;
    const lastI = sim.n - 1;
    // 打球がだれにも取られなかった：外野の奥・フェンス
    let f, tp, px, py, air = false, dive = false, bn = 1;
    if (hit) { f = hit.f; tp = hit.t; px = hit.x; py = hit.y; air = hit.air; dive = hit.dive; }
    else {
      px = sim.P[lastI * 4]; py = sim.P[lastI * 4 + 1]; tp = lastI / 60;
      let best = null; for (const k of Object.values(F)) { const d = Math.hypot(px - k.x, py - k.y); const t = Math.max(tp, (d - 1) / (6.2 + k.fld * 0.022) + 0.3) + (sim.wall >= 0 ? 0.7 : 0.4); if (!best || t < best.t) best = { k, t }; }
      f = best.k; tp = best.t; air = false;
    }
    S.last.pos = f.pos; S.last.fx = FOLD(px, 1); S.last.fy = FOLD(py, 1); S.last.dive = dive;
    const pn = f.pos, jn = POSN[pn].ja, en = POSN[pn].en;
    if (hit) hi.path = pathOf(sim, hit.i);
    // ---- 空中で取った
    if (air && hit) {
      const errP = cl(0.01 + (60 - f.fld) * 0.0003, 0.002, 0.03);
      if (rnd(S) < errP) return errorPlay(S, b, p, bat, f, tp, true);
      b.st.ab++;
      const kind = la > 50 && isInf(pn) ? L2(jn + 'ポップフライ', 'Popup to ' + en) : cond === 'line' ? L2(jn + 'ライナー', 'Lineout to ' + en) : L2(jn + 'フライ', 'Flyout to ' + en);
      outsAdd(S, 1, true); S.last.k = 'out'; S.last.txt = kind; let sac = false;
      // タッチアップ
      if (S.outs < 3 && !isInf(pn)) sac = tagUp(S, f, tp, px, py, b);
      if (sac) { b.st.ab--; S.last.sub = L2('犠牲フライ ' + S.last.runs + '点', 'Sacrifice fly, ' + S.last.runs + ' run'); }
      endPA(S); S.steal = 0; S.phase = 'result'; checkWalkoff(S); return;
    }
    // ---- ゴロ・はずんだ球（地面でとった）／外野へぬけた
    const infield = isInf(pn);
    if (infield) return groundPlay(S, b, p, bat, f, F, tp, px, py, hi, ang, la, bunt);
    return outfieldHit(S, b, p, bat, f, tp, px, py, hi, sim, ang);
  }
  function errorPlay(S, b, p, bat, f, tp, air) {
    const T = batTeam(S); void T;
    const t = fldTeam(S); S.errs[1 - S.half]++; void t; b.st.ab++;
    bat.ue = true;
    const moves = []; let rb = 0;
    // しばられた走者は1つすすむ（満塁のときは1点）
    const B = S.bases;
    if (B[2] && B[1] && B[0]) { score(S, B[2], false); rb++; B[2] = null; moves.push({ from: 3, to: 4 }); }
    if (B[1] && B[0] && !B[2]) { B[2] = B[1]; B[1] = null; moves.push({ from: 2, to: 3 }); }
    if (B[0] && !B[1]) { B[1] = B[0]; B[0] = null; moves.push({ from: 1, to: 2 }); }
    if (B[2] && !B[1] === false) { /* 何もしない */ }
    // 3塁・2塁ランナーも進む（エラーなので1つ）
    if (B[2]) { score(S, B[2], false); rb++; B[2] = null; moves.push({ from: 3, to: 4 }); }
    if (B[1] && !B[2]) { B[2] = B[1]; B[1] = null; moves.push({ from: 2, to: 3 }); }
    B[0] = bat; moves.push({ from: 0, to: 1 });
    S.last.k = 'error'; S.last.txt = L2(POSN[f.pos].ja + 'エラー', 'Error by ' + POSN[f.pos].en); S.last.sub = rb ? L2(rb + '点', rb + ' run' + (rb > 1 ? 's' : '')) : null; S.last.moves = moves;
    endPA(S); S.steal = 0; S.phase = 'result'; checkWalkoff(S); void air; void tp; void p;
  }
  function tagUp(S, f, tp, px, py, b) {
    const B = S.bases; let sac = false; const T = batTeam(S);
    // 3塁ランナー
    const r3 = B[2];
    if (r3 && S.outs < 3) {
      const h = T.lu[r3.i] || T.bench[0], depth = Math.hypot(px, py);
      if (depth > 32) {
        const tr = tRunner(h.spd, 3, 4, 0) + 0.15, tb = tp + throwT(f.pos, px, py, 4, f.arm, false);
        const m = tb - tr + gauss(S) * 0.18;
        if (m > 0.22 || (m > -0.1 && rnd(S) < 0.55 + (S.outs < 1 ? 0 : 0.1))) {
          if (m > 0) { score(S, r3, true); B[2] = null; S.last.moves.push({ from: 3, to: 4 }); b.st.rbi++; sac = true; }
          else { B[2] = null; outsAdd(S, 1, true); S.last.moves.push({ from: 3, to: -1 }); }
        }
      }
    }
    const r2 = B[1];
    if (r2 && !B[2] && S.outs < 3 && Math.hypot(px, py) > 62) {
      const h = T.lu[r2.i] || T.bench[0]; const tr = tRunner(h.spd, 2, 3, 0) + 0.1, tb = tp + throwT(f.pos, px, py, 3, f.arm, false);
      if (tb - tr + gauss(S) * 0.2 > 0.35) { B[2] = r2; B[1] = null; S.last.moves.push({ from: 2, to: 3 }); }
    }
    return sac;
  }
  function groundPlay(S, b, p, bat, f, F, tp, px, py, hi, ang, la, bunt) {
    const B = S.bases, T = batTeam(S), outs0 = S.outs, bs = b.spd;
    const errP = cl(0.016 + (60 - f.fld) * 0.00045 + (hi.v - 110) * 0.00012, 0.003, 0.06) * (bunt ? 1.3 : 1);
    if (rnd(S) < errP) return errorPlay(S, b, p, bat, f, tp, false);
    const as = f.arm, rel = tp + 0.12;
    const tb1 = tBat(bs, 1) + gauss(S) * 0.1 - (bunt ? 0.0 : 0);
    const r1 = B[0], r2 = B[1], r3 = B[2];
    const rh = r => (r ? (T.lu[r.i] || T.bench[0]) : null);
    const aOut1 = rel + throwT(f.pos, px, py, 1, as, true) + gauss(S) * 0.1;
    const moves = []; let rb = 0, desc = null;
    const loaded = r1 && r2 && r3;
    const shiftIn = fldTeam(S).shift === 1;
    const jn = POSN[f.pos].ja, en = POSN[f.pos].en;
    const note = (j, e) => { S.last.sub = L2(j, e); };
    b.st.ab++;
    let batterOut = false, extraOuts = 0, forcedOut = false, runnersScored = 0;
    S.last.k = 'out';
    // バント（ぎせい）は別あつかいにしない：同じ流れでアウト・セーフを決める
    const pref = S.pref | 0;
    if (loaded && outs0 < 2 && (!pref || pref === 4)) {
      // ホームで1つ、1塁でもう1つ（ゲッツー）をねらう
      const aH = rel + throwT(f.pos, px, py, 4, as, true), tr3 = tRunner(rh(r3).spd, 3, 4, 0.1);
      if (aH + gauss(S) * 0.1 < tr3) {
        const aF = aH + 0.5 + 27 / armSpeed(F.C.arm) + 0.1;
        forcedOut = true; extraOuts = 1; r3 && (B[2] = null); moves.push({ from: 3, to: -1 });
        if (aF + gauss(S) * 0.1 < tb1) { batterOut = true; extraOuts = 2; S.last.txt = L2(jn + 'ゴロ ホームゲッツー', 'Home-to-first double play (' + en + ')'); }
        else { S.last.txt = L2(jn + 'ゴロ ホームフォースアウト', 'Force out at home (' + en + ')'); }
      }
    }
    if (!forcedOut && r1 && (outs0 < 2 || pref === 2) && (!pref || pref === 2)) {
      const a2 = rel + throwT(f.pos, px, py, 2, as, true), tr1 = tRunner(rh(r1).spd, 1, 2, 0.1);
      if (a2 + gauss(S) * 0.1 < tr1) {
        forcedOut = true; extraOuts = 1; B[0] = null; moves.push({ from: 1, to: -1 });
        const piv = a2 + 0.42 + 26 / armSpeed(F['2B'].arm);
        if (piv + gauss(S) * 0.1 < tb1) { batterOut = true; extraOuts = 2; S.last.txt = L2(jn + 'ゴロ ゲッツー', 'Double play, grounder to ' + en); }
        else S.last.txt = L2(jn + 'ゴロ フィールダースチョイス', "Fielder's choice, " + en);
      }
    }
    if (!forcedOut) {
      // ふつうに1塁へ
      if (pref === 3 && r1 && r2 && !r3) {
        const a3 = rel + throwT(f.pos, px, py, 3, as, true), tr2 = tRunner(rh(r2).spd, 2, 3, 0.1);
        if (a3 + gauss(S) * 0.1 < tr2) { forcedOut = true; extraOuts = 1; B[1] = null; moves.push({ from: 2, to: -1 }); S.last.txt = L2(jn + 'ゴロ サードでフォースアウト', 'Force out at third (' + en + ')'); }
      }
      if (!forcedOut && (shiftIn || pref === 4) && r3 && outs0 < 2 && !bunt) {
        const aH = rel + throwT(f.pos, px, py, 4, as, true), tr3 = tRunner(rh(r3).spd, 3, 4, 0.0);
        if (aH + gauss(S) * 0.1 < tr3 + 0.1) { forcedOut = true; extraOuts = 1; B[2] = null; moves.push({ from: 3, to: -1 }); S.last.txt = L2(jn + 'ゴロ ホームでタッチアウト', 'Cut down at home, ' + en); b.st.ab--; }
      }
      if (!forcedOut) {
        if (aOut1 < tb1) { batterOut = true; extraOuts = 1; S.last.txt = bunt ? L2('送りバント', 'Sacrifice bunt') : L2(jn + 'ゴロ', 'Groundout to ' + en); }
        else { // 内野安打
          S.last.k = 'hit'; S.last.txt = L2(jn + 'への内野安打', 'Infield single to ' + en); b.st.h++; p.st.h++; S.hits[S.half]++; extraOuts = 0; if (bunt) S.last.txt = L2('バントヒット', 'Bunt single');
        }
      }
    }
    // ランナー移動
    const nr = [null, null, null];
    const reachB = !batterOut && !(forcedOut && !batterOut && false);
    // フォースプレーで1つアウトになったとき、バッターはセーフ（FC）
    const batterOn = !batterOut;
    if (outs0 + extraOuts >= 3) {
      outsAdd(S, extraOuts, true); S.last.moves = moves; if (batterOn && !batterOut) S.last.moves.push({ from: 0, to: 1 });
      S.bases = [B[0], B[1], B[2]].map(() => null);
      endPA(S); S.steal = 0; S.phase = 'result'; if (batterOut) b.st.ab; return;
    }
    // 生き残ったランナーは進塁
    const adv = (j, by) => { const r = B[j]; if (!r) return; B[j] = null; const to = j + 1 + by; if (to >= 3) { score(S, r, true); rb++; moves.push({ from: j + 1, to: 4 }); } else { nr[to] = r; moves.push({ from: j + 1, to: to + 1 }); } };
    const rightSide = ang > 0, holdProb = rightSide ? 0.1 : 0.45;
    if (B[2]) { if (outs0 + extraOuts < 3 && !(shiftIn && !forcedOut)) { if (extraOuts >= 1 || rnd(S) < 0.9) { adv(2, 0); } else nr[2] = B[2]; } else if (B[2]) { nr[2] = B[2]; } B[2] = null; }
    if (B[1]) { const forced = false; void forced; if (!nr[2] && (rnd(S) > holdProb || bunt || !batterOut)) adv(1, 0); else { nr[1] = B[1]; B[1] = null; } }
    if (B[0]) { if (batterOut || !batterOn || true) { if (!nr[1]) adv(0, 0); else { nr[0] = B[0]; B[0] = null; } } }
    // 内野安打（バッターがセーフ）のとき、しばられたランナーを1つずつ進める
    if (batterOn) {
      // 先にしばられる者は押し出される
      for (let j = 2; j >= 0; j--) { if (B[j]) { const r = B[j]; B[j] = null; if (j === 2) { score(S, r, true); rb++; moves.push({ from: 3, to: 4 }); } else { if (nr[j + 1]) { /* ならび直し */ } nr[j + 1] = nr[j + 1] || r; moves.push({ from: j + 1, to: j + 2 }); } } }
      if (!nr[0]) { nr[0] = bat; moves.push({ from: 0, to: 1 }); } else { /* 1塁がうまっている：1つ先へ */ const k = nr[1] ? 2 : 1; nr[k] = nr[k] || bat; moves.push({ from: 0, to: k + 1 }); }
    }
    S.bases = nr;
    outsAdd(S, extraOuts, true);
    if (batterOut) { S.last.moves = moves.concat([{ from: 0, to: -1 }]); if (rb && outs0 + extraOuts < 3) b.st.rbi += rb; } else S.last.moves = moves.concat(batterOn && !moves.find(m => m.from === 0) ? [{ from: 0, to: 1 }] : []);
    if (rb) { S.last.sub = L2(rb + '点', rb + ' run' + (rb > 1 ? 's' : '')); if (!batterOut && S.last.k === 'hit') b.st.rbi += rb; else if (batterOut && extraOuts === 1) b.st.rbi += 0; }
    if (bunt && batterOut) { b.st.ab--; }
    if (S.last.k === 'hit' && p) { /* hits counted above */ }
    void note;
    endPA(S); S.steal = 0; S.phase = 'result'; checkWalkoff(S);
  }
  function outfieldHit(S, b, p, bat, f, tp, px, py, hi, sim, ang) {
    const B = S.bases, T = batTeam(S), outs0 = S.outs, inf = false;
    const errP = 0.006; if (rnd(S) < errP) return errorPlay(S, b, p, bat, f, tp, false);
    const wall = sim.wall >= 0;
    const as = f.arm, prf = S.pref | 0, tb = k => tp + 0.15 + throwT(f.pos, px, py, k, as, inf) + gauss(S) * 0.1 + (prf && k !== prf ? CFG.THROW.PENALTY : 0);
    // 打球のかんじで名前をつける
    const dep = Math.hypot(px, py);
    const rh = r => (T.lu[r.i] || T.bench[0]);
    // 1. 先頭ランナーから目標塁を決める
    const targets = [];
    let ahead = 5; // 先の走者がとまる塁（5＝制限なし）
    const rs = [[2, B[2]], [1, B[1]], [0, B[0]]];
    const order = rs.filter(a => a[1]);
    const out = [];
    const bonus = outs0 === 2 ? 0.35 : 0;
    let lim = 5, rbs = 0, outsNew = 0; const moves = [], nr = [null, null, null];
    function decide(spd, j, minT, maxT) {
      let T2 = maxT;
      for (; T2 > minT; T2--) {
        const m = tb(T2) - (j === 0 ? tBat(spd, T2) : tRunner(spd, j, T2, bonus)) + gauss(S) * 0.12;
        if (m > 0.3) return { to: T2, out: false };
        if (m > -0.12 && rnd(S) < (0.28 + (outs0 === 2 ? 0.25 : 0))) return { to: T2, out: m <= 0.0 };
      }
      return { to: minT, out: false };
    }
    // 打者の目標（単打=1塁〜）
    const stop = (to, j, runner, isOut) => { if (isOut) { outsNew++; moves.push({ from: j, to: -1 }); lim = Math.min(lim, 99); return; } if (to >= 4) { score(S, runner, true); rbs++; moves.push({ from: j, to: 4 }); lim = 4; } else { nr[to - 1] = runner; moves.push({ from: j, to: to }); lim = to; } };
    let maxLim = 4;
    for (const [j, r] of order) {
      const h = rh(r), j1 = j + 1;
      const minT = Math.min(j1 + 0, 4); // バッターが1塁だと、ランナーは最低でも1つ先（フォースがあるとき）
      const forcedMin = 0;
      const maxT = Math.min(maxLim === 4 ? 4 : Math.min(4, maxLim - 1), 4);
      // ふつうの安打：最低でもだれかにおされて1つすすむ。シングル：ここで最低進塁を決めておく
      const need = (() => { let n = j1 + 1; return Math.min(n, 4); })();
      const dres = decide(h.spd, j1, Math.min(need, maxT), Math.max(maxT, Math.min(need, maxT)));
      if (dres.out) { stop(dres.to, j1, r, true); continue; }
      let to = dres.to; if (maxLim < 4 && to >= maxLim) to = Math.max(maxLim - 1, j1);
      if (to === j1 && j1 < 4 && nr[j1 - 1] === null && false) { /* とどまる */ }
      stop(to, j1, r, false); maxLim = to >= 4 ? 4 : to;
    }
    // バッター
    const mt = Math.min(maxLim === 4 ? 4 : Math.max(1, maxLim - 1), wall ? 3 : 4);
    const bRes = decide(b.spd, 0, 1, Math.max(1, mt));
    let bTo = bRes.to; b.st.ab++;
    if (bRes.out) { moves.push({ from: 0, to: -1 }); outsNew++; bTo = 0; }
    else { const k = bTo; nr[k - 1] = bat; moves.push({ from: 0, to: k }); }
    // 守備が打者をアウトにしたら（3つ目なら得点なし）
    let kind, k2 = bRes.out ? Math.max(1, bRes.to - 1) : bRes.to;
    const jn = POSN[f.pos].ja, en = POSN[f.pos].en;
    b.st.h++; p.st.h++; S.hits[S.half]++; if (k2 === 2) b.st.d2++; if (k2 === 3) b.st.d3++;
    if (k2 === 4) { b.st.hr++; p.st.hr++; }
    const names = { 1: L2(jn + 'へのヒット', 'Single to ' + en), 2: L2(jn + 'オーバー ツーベース', 'Double to ' + en), 3: L2(jn + 'への スリーベース', 'Triple to ' + en), 4: L2('ランニングホームラン', 'Inside-the-park home run') };
    S.last.k = 'hit'; S.last.txt = names[k2]; if (k2 === 4) S.last.hr = true;
    if (bRes.out) S.last.sub = L2('さらに進塁をねらってアウト', 'thrown out trying to stretch it'); else if (outsNew) S.last.sub = L2('ランナーがアウト', 'a runner is thrown out');
    S.bases = nr; S.last.moves = moves;
    if (rbs) { b.st.rbi += rbs; S.last.sub = S.last.sub ? S.last.sub : L2(rbs + '点', rbs + ' run' + (rbs > 1 ? 's' : '')); }
    if (outsNew) { if (outs0 + outsNew >= 3) { /* 3アウト：その時点までの走者は得点なし（簡易） */ } outsAdd(S, outsNew, true); if (S.outs >= 3) { S.bases = [null, null, null]; } }
    void ang; void dep; void targets; void out;
    endPA(S); S.steal = 0; S.phase = 'result'; checkWalkoff(S);
  }

  // ---------------------------------------------------------------- バント
  function resolveBunt(S, pt, sw, p, b) {
    const as = assistOf(S), dt = (sw.f + as.lag - pt.N) / as.slow, W = (6.2 + b.con * 0.02) * as.win, t = 1 - Math.abs(dt) / W;
    const d = Math.hypot(pt.x - sw.cx, pt.y - sw.cy), l = 1 - d / 1.5;
    if (t <= 0 || l <= 0) { return swingMiss(S, b, p, L2('バントをしくじる', 'Missed the bunt'), dt); }
    const q = Math.sqrt(t * l) + (b.con - 50) * 0.002 + gauss(S) * 0.08;
    const foul = q < 0.38 && rnd(S) < 0.6 || rnd(S) < 0.1;
    if (foul) {
      if (S.strikes >= 2) { setLast(S, { k: 'k', txt: L2('バントファウルで三振', 'Foul bunt, strike three') }); return strikeout(S, b, p, false); }
      S.strikes++; setLast(S, { k: 'foul', txt: L2('バントファウル', 'Foul bunt'), swing: true }); return finishPitch(S, false);
    }
    if (q < 0.5 && rnd(S) < 0.45) { // ポップアップ
      b.st.ab++; outsAdd(S, 1, true); setLast(S, { k: 'out', txt: L2('バントがフライに', 'Bunt popped up') }); endPA(S); S.phase = 'result'; return;
    }
    // ころがる
    const ang = (rnd(S) - 0.5) * 70, dd = 3 + (1 - cl(q, 0, 1)) * 9 + rnd(S) * 3;
    const x = Math.sin(ang * D2R) * dd, y = Math.cos(ang * D2R) * dd, v = 9 + (1 - q) * 4;
    const sim = { P: [], n: 0, wall: -1, hr: -1 };
    const dv = [Math.sin(ang * D2R) * v, Math.cos(ang * D2R) * v]; let cx = 0, cy = 0, sp = v;
    for (let i = 0; i < 240 && sp > 0.4; i++) { sim.P.push(cx, cy, 0, 1); sim.n++; sp = Math.max(0, sp - 4.2 / 60 * 1.5); cx += Math.sin(ang * D2R) * sp / 60; cy += Math.cos(ang * D2R) * sp / 60; }
    void x; void y; void dv;
    const F = defense(S), fl = Object.values(F);
    for (const f of fl) { f.vf = 6.2 + f.fld * 0.022; f.react = 0.2 + (100 - f.fld) * 0.0012; f.rA = 1.15; f.rG = 0.9 + f.fld * 0.008; f.dive = 0.3; }
    let hit = null;
    for (let i = 0; i < sim.n && !hit; i += 2) { const t2 = i / 60, bx = sim.P[i * 4], by = sim.P[i * 4 + 1]; for (const f of fl) { if (f.pos === 'C' && by > 2.5 && false) continue; const dd2 = Math.hypot(bx - f.x, by - f.y), av = Math.max(0, t2 - f.react) * f.vf; if (dd2 - f.rG <= av) { hit = { f, i, t: t2, x: bx, y: by, air: false, dive: false }; break; } } }
    const hi = { v: Math.round(v * 3.6), la: 0, ang: FOLD(ang, 1), type: 'bunt', path: pathOf(sim, hit ? hit.i : sim.n - 1), dist: FOLD(dd, 1) };
    if (!hit) hit = { f: F.P, i: sim.n - 1, t: sim.n / 60 + 0.5, x: sim.P[(sim.n - 1) * 4], y: sim.P[(sim.n - 1) * 4 + 1], air: false, dive: false };
    setLast(S, { k: 'play', hit: hi, moves: [] });
    return groundPlay(S, b, p, { i: batTeam(S).bi % 9, p: fldTeam(S).cp, ue: false }, hit.f, F, hit.t, hit.x, hit.y, hi, 0, 0, true);
  }

  // ---------------------------------------------------------------- 試合の進行
  function checkWalkoff(S) {
    if (S.over) return;
    const lastInn = S.inn >= S.opts.innings;
    if (S.half === 1 && lastInn && S.runs[1] > S.runs[0]) { S.pend = 'walkoff'; }
  }
  function next(S) {
    if (S.phase !== 'result') return;
    const pend = S.pend; S.pend = null;
    if (pend === 'walkoff') { return finish(S, 'walkoff'); }
    if (S.outs >= 3 || pend === 'half') {
      const tied = S.runs[0] === S.runs[1];
      const lastInn = S.inn >= S.opts.innings, maxInn = S.opts.innings + S.opts.extra;
      S.line[S.half].length || S.line[S.half].push(0);
      if (S.half === 0) {
        // 表のおわり：うらの攻撃が不要（さいしゅうかい以降でホームがリード）
        if (lastInn && S.runs[1] > S.runs[0]) return finish(S, 'normal');
        S.half = 1; if (S.line[1].length < S.inn) S.line[1].push(0);
      } else {
        if (mercyCheck(S)) return finish(S, 'mercy');
        if (lastInn && !tied) return finish(S, 'normal');
        if (S.inn >= maxInn) return finish(S, 'draw');
        S.inn++; S.half = 0; S.line[0].push(0);
      }
      S.outs = 0; S.balls = 0; S.strikes = 0; S.bases = [null, null, null]; S.inRuns = 0;
      for (const T of S.teams) T.bi = T.bi; // のこす
      S.phase = 'ready'; S.last = null; S.pitch = null;
      return;
    }
    S.phase = 'ready'; S.pitch = null;
  }
  function mercyCheck(S) {
    if (!S.opts.mercy || S.opts.innings < 5) return false;
    const n = S.opts.innings, diff = Math.abs(S.runs[0] - S.runs[1]);
    return (S.inn >= Math.ceil(n * 5 / 9) && diff >= 10) || (S.inn >= Math.ceil(n * 7 / 9) && diff >= 7);
  }
  function finish(S, how) {
    S.over = true; S.phase = 'over';
    const w = S.runs[0] > S.runs[1] ? 0 : S.runs[1] > S.runs[0] ? 1 : -1;
    S.result = { winner: w, how, runs: S.runs.slice(), inn: S.inn, hits: S.hits.slice(), errs: S.errs.slice() };
    pushLog(S, w < 0 ? '引き分け' : S.teams[w].short.ja + ' の勝ち', w < 0 ? 'Draw' : S.teams[w].short.en + ' win');
  }

  // ---------------------------------------------------------------- 采配
  function changePitcher(S, teamIdx, psIdx) {
    const T = S.teams[teamIdx];
    if (psIdx === T.cp || !T.ps[psIdx] || T.used.indexOf(psIdx) >= 0 || S.phase !== 'ready' || teamIdx !== 1 - S.half) return false;
    // 満たしていなければ代えられない（一度つかった投手は戻れない）
    T.cp = psIdx; T.used.push(psIdx);
    if (!S.opts.dh) { const k = T.lu.findIndex(h => h.pos === 'P'); if (k >= 0) T.lu[k] = pitcherBat(T.ps[psIdx]); }
    pushLog(S, T.short.ja + ' ピッチャー交代 ' + T.ps[psIdx].name.ja, T.short.en + ' pitching change: ' + T.ps[psIdx].name.en);
    return true;
  }
  // ---- 選手交代：代打・代走・守備がわり（ベンチの選手と入れかえる。出た選手はもどれない）
  function substitute(S, ti, slot, bi) {
    const T = S.teams[ti]; if (S.phase !== 'ready' || !T.bench[bi] || !T.lu[slot] || T.lu[slot].isP) return false;
    const old = T.lu[slot], nw = T.bench.splice(bi, 1)[0]; nw.pos = old.pos; T.lu[slot] = nw; (T.gone = T.gone || []).push(old);
    pushLog(S, nm2(T) + ' 選手交代 ' + old.name.ja + ' → ' + nw.name.ja, nm2e(T) + ' substitution: ' + old.name.en + ' -> ' + nw.name.en); return true;
  }
  const nm2 = T => T.short.ja, nm2e = T => T.short.en;
  function pinchHit(S, ti, bi) { return ti === S.half && substitute(S, ti, S.teams[ti].bi % 9, bi); }
  function pinchRun(S, ti, base, bi) { const r = S.bases[base - 1]; return !!(r && ti === S.half && substitute(S, ti, r.i, bi)); }
  function defSwap(S, ti, slot, bi) { return ti === 1 - S.half && substitute(S, ti, slot, bi); }
  function setQuick(S, on) { if (S.phase !== 'ready') return false; S.quick = on ? 1 : 0; return true; }
  function setShift(S, mode) { if (S.phase !== 'ready') return false; fldTeam(S).shift = cl(mode | 0, 0, 2); return true; }
  function setSteal(S, on) { if (S.phase !== 'ready') return false; S.steal = on ? 1 : 0; return true; }
  function ibb(S) { if (S.phase !== 'ready') return false; const b = curBatter(S), p = curPitcher(S); p.cnt += 2; S.pitch = null; walk(S, b, p, true); return true; }
  function pickoff(S, base) {
    if (S.phase !== 'ready') return false; const r = S.bases[base - 1];
    if (!r) { // ランナーのいない塁へ投げるとボーク：ランナーが1つずつ進む
      if (!S.bases.some(Boolean)) return false;
      const rb = wildAdvanceAll(S); setLast(S, { k: 'balk', txt: L2('ボーク！', 'Balk!'), sub: rb ? L2(rb + '点', rb + ' run' + (rb > 1 ? 's' : '')) : null }); S.pitch = null; S.steal = 0; S.phase = 'result'; checkWalkoff(S); return true;
    }
    const p = curPitcher(S), T = batTeam(S), h = T.lu[r.i] || T.bench[0];
    const prob = 0.05 + (p.hand === 'L' ? 0.03 : 0) + (S.steal ? 0.1 : 0) - (h.spd - 50) * 0.0006;
    if (rnd(S) < prob) { S.bases[base - 1] = null; outsAdd(S, 1, true); setLast(S, { k: 'out', txt: L2('牽制アウト！', 'Picked off!') }); S.pitch = null; S.phase = 'result'; return true; }
    S.last = null; pushLog(S, '牽制球', 'Pickoff throw'); return false;
  }
  function autoManage(S, lvl) {
    if (S.phase !== 'ready') return false;
    const ti = 1 - S.half, T = S.teams[ti], p = T.ps[T.cp];
    const lead = S.runs[ti] - S.runs[1 - ti];
    const late = S.inn >= S.opts.innings - 1;
    const tired = fatigue(p) > 0.85 || p.cnt > capOf(p) * 1.25;
    const shelled = S.inRuns >= 5 && p.cnt > 25;
    let want = null;
    if (tired || shelled) {
      const avail = T.ps.map((q, i) => i).filter(i => T.used.indexOf(i) < 0 && i >= 5);
      if (avail.length) want = (late && lead > 0 && lead <= 3 && avail.find(i => T.ps[i].role === 'CL')) || avail.find(i => T.ps[i].role !== 'CL') || avail[0];
    } else if (late && lead > 0 && lead <= 3 && S.inn >= S.opts.innings && p.role !== 'CL' && S.outs === 0 && p.cnt > 35) {
      const i = T.ps.findIndex((q, k) => q.role === 'CL' && T.used.indexOf(k) < 0); if (i >= 0) want = i;
    }
    if (want != null) return changePitcher(S, ti, want);
    return false;
  }
  function hash(S) {
    let h = 2166136261 >>> 0;
    const a = [S.rs, S.inn, S.half, S.outs, S.balls, S.strikes, S.runs[0], S.runs[1], S.hits[0], S.hits[1], S.frame, S.pc, S.teams[0].bi, S.teams[1].bi, S.teams[0].cp, S.teams[1].cp, S.bases.map(r => r ? r.i + 1 : 0).join('')];
    const s = a.join(',');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h;
  }
  function boxLine(T) {
    const out = []; for (const h of T.lu.concat(T.bench, T.gone || [])) if (h.st.ab + h.st.bb + h.st.r > 0) out.push(h); return out;
  }
  const API = { lagOf, assistOf, C, POS, POSN, SPOT, PITCH, newGame, startPitch, step, runPitch, next, changePitcher, setShift, setSteal, ibb, pickoff, answer, substitute, pinchHit, pinchRun, defSwap, setQuick, CFG, autoManage, hash, clone, pitchPos, fatigue, capOf, curBatter, curPitcher, batTeam, fldTeam, isStrikeLoc, simBall, fenceAt, defense, boxLine, rnd, gauss, pitcherBat, runFirst, tBat, ordinal };
  root.DiamondEngine = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
