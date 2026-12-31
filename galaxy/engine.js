// ぐるぐる星わたり：ルール本体（純粋。ブラウザでも node でも動く）。window.GalaxyEngine
// ---------------------------------------------------------------------------------
// 小さな丸い星・四角い星・まるい筒の星の上を、「星の中心（または一番ちかい面）にむかう重力」で歩く・とぶ・まわる・ドスンと落ちる・かべをける。
// 決まった刻み（1/60秒）で進み、状態 S は JSON にできる（clone は JSON のうつし）。乱数は種つき。
//   const L = E.compile(def);  const S = E.create(L, missionId, { assist });  E.step(S, { sx, sy, b, lx, ly });
//   入力：sx（右+）・sy（前+）は -1〜1、b はボタンのビット（B.J ジャンプ・B.S スピン・B.P ドスン）、lx・ly は視点の回転（-1〜1）
//   当たりは「ぜんぶ解析的」：球・箱（丸み rr つき）・筒・カプセルの符号つき距離 sdf。主人公は半径 HR の球。
(function (root) {
  'use strict';
  const GM = root.GalaxyGimmicks || require('./gimmicks.js'); // 場所ごとの しかけ（なければ ここで とまる）
  // 決まった答えを出す sin/cos/exp/acos（Node と Chromium で Math.sin・Math.cos・Math.exp の最後のけたがずれて、記録したプレイが再生でずれるのを防ぐ。足し算・かけ算だけで作る）
  const sinD = x => { const PI = 3.141592653589793; x -= 6.283185307179586 * Math.round(x / 6.283185307179586); if (x > PI / 2) x = PI - x; else if (x < -PI / 2) x = -PI - x; const x2 = x * x; let t = x, s = x; for (let n = 1; n <= 11; n++) { t = -t * x2 / ((2 * n) * (2 * n + 1)); s += t; } return s; };
  const cosD = x => sinD(x + 1.5707963267948966);
  const expD = x => { const n = Math.round(x / 0.6931471805599453), r = x - n * 0.6931471805599453; let t = 1, s = 1; for (let k = 1; k <= 16; k++) { t = t * r / k; s += t; } let p = 1; const m = Math.abs(n); for (let i = 0; i < m; i++) p *= 2; return n >= 0 ? s * p : s / p; };
  const atanD = x => { let neg = x < 0; if (neg) x = -x; let inv = x > 1; if (inv) x = 1 / x; x = x / (1 + Math.sqrt(1 + x * x)); x = x / (1 + Math.sqrt(1 + x * x)); const x2 = x * x; let t = x, s = x; for (let n = 1; n <= 12; n++) { t = -t * x2; s += t / (2 * n + 1); } s *= 4; if (inv) s = 1.5707963267948966 - s; return neg ? -s : s; };
  const acosD = x => x >= 1 ? 0 : x <= -1 ? 3.141592653589793 : 2 * atanD(Math.sqrt((1 - x) / (1 + x)));
  const hypotD = (a, b, c) => Math.sqrt(a * a + b * b + (c === undefined ? 0 : c * c));
  const DT = 1 / 60, HR = 0.5, TAU = Math.PI * 2;
  const B = { J: 1, S: 2, P: 4 };
  const K = {
    G0: 26, RUN: 7.4, ACC_G: 70, FRIC: 55, ACC_A: 24, JUMP: 11, MAXFALL: 40, SKIN: 0.03, COYOTE: 0.12, BUFFER: 0.14,
    SPIN_T: 0.42, SPIN_R: 2.0, SPIN_CD: 0.18, POUND_V: 32, POUND_STUN: 0.3, POUND_R: 3.2, KICK_H: 8, KICK_V: 10, WALL_T: 0.14,
    INV: 1.6, VOID: 34, HOVER: 3.0, POWER_T: 28, ENEMY_R: 1.05,
    // 3だんジャンプ：2だんめ・3だんめの はやさ、着地から つぎを おすまでの コマ、いる はやさ。幅とび・後ろ宙返り・横宙返り
    J2: 12.7, J3: 15.6, TJ_F: 12, TJ_V2: 3.3, TJ_V3: 5.9, LJ_H: 14, LJ_V: 9, LJ_MIN: 4, BF_V: 15.3, BF_H: 2.8, SF_V: 15, SF_H: 4.5, SF_F: 12, CR_F: 8, LATE_F: 5, EXT: 6, LOST: 5,
  };
  // むずかしさ 0 やさしい（いままで）/ 1 ふつう / 2 むずかしい / 3 たつじん
  const DIF = { hp: [3, 3, 3, 3], inv: [1.6, 1.4, 1.2, 1.1], timer: [1, 1, 1, 1], wk: [1, 1.25, 1.5, 1.8], launchR: [1.55, 1.5, 1.45, 1.4], pick: [1, 1, 0.97, 0.95], coyote: [0.12, 0.11, 0.1, 0.1], buf: [0.14, 0.13, 0.12, 0.12], boss: [1, 1.08, 1.16, 1.25], stun: [1, 0.9, 0.8, 0.7], tele: [1, 0.9, 0.8, 0.7], bhp: [0, 0, 0, 0], er: [0, 0.1, 0.2, 0.3], sp: [0, 0.05, 0.1, 0.15], crum: [1, 0.8, 0.65, 0.5], lives: [99, 99, 99, 99], cp: [1, 1, 1, 1], vd: [0, 1, 1, 2] };
  const SURF = { grass: { fr: 1 }, sand: { fr: 0.9 }, ice: { fr: 0.1 }, dusk: { fr: 1 }, star: { fr: 1 }, water: { fr: 0.9 }, ruin: { fr: 1 }, gear: { fr: 1 }, crystal: { fr: 0.7 }, lava: { fr: 1, hurt: 1 }, candy: { fr: 0.85 }, jelly: { fr: 0.9 }, velvet: { fr: 1 }, stone: { fr: 1 }, metal: { fr: 1 }, moss: { fr: 1 }, chess: { fr: 1 }, felt: { fr: 0.95 }, tile: { fr: 1 }, bark: { fr: 1 }, stage: { fr: 1 }, spot: { fr: 1 }, onsen: { fr: 1, hurt: 1, hot: 1 }, snow: { fr: 0.8 }, wall: { fr: 1 }, quilt: { fr: 1 }, paper: { fr: 1 }, cardr: { fr: 1 }, cardb: { fr: 1 }, moonr: { fr: 1 }, roof: { fr: 1 }, canal: { fr: 1 }, brick: { fr: 1 }, tent: { fr: 1 }, board: { fr: 1 }, chalk: { fr: 1 } };

  // ---------- ベクトル・行列（9要素の行優先） ----------
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => hypotD(a[0], a[1], a[2]);
  const norm = a => { const l = len(a); return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0]; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rodr = (v, a, ang) => { const c = cosD(ang), s = sinD(ang), d = dot(a, v) * (1 - c), x = cross(a, v); return [v[0] * c + x[0] * s + a[0] * d, v[1] * c + x[1] * s + a[1] * d, v[2] * c + x[2] * s + a[2] * d]; };
  const axM = (a, ang) => { const e = [rodr([1, 0, 0], a, ang), rodr([0, 1, 0], a, ang), rodr([0, 0, 1], a, ang)]; return [e[0][0], e[1][0], e[2][0], e[0][1], e[1][1], e[2][1], e[0][2], e[1][2], e[2][2]]; };
  const mulM = (A, Bm) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = A[i * 3] * Bm[j] + A[i * 3 + 1] * Bm[3 + j] + A[i * 3 + 2] * Bm[6 + j]; return o; };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const mtv = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
  const IDM = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const eulerM = r => mulM(axM([0, 0, 1], r[2] || 0), mulM(axM([0, 1, 0], r[1] || 0), axM([1, 0, 0], r[0] || 0)));
  const slerpN = (a, b, k) => {
    const d = clamp(dot(a, b), -1, 1), ang = acosD(d); if (ang < 1e-4) return b.slice();
    let ax = cross(a, b); const l = len(ax); ax = l > 1e-6 ? mul(ax, 1 / l) : perp(a);
    return norm(rodr(a, ax, ang * k));
  };
  const perp = a => { const t = Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; return norm(cross(a, t)); };
  // 種つき乱数（mulberry32）。状態は S.rs
  function rnd(S) { let t = (S.rs = (S.rs + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  // ---------- 形：符号つき距離とそこでの外向きの向き（ローカル座標） ----------
  //  k: 's' 球 {r} / 'b' 箱 {h:[hx,hy,hz], rr} / 'y' 筒（軸はローカルY） {r, hh, rr} / 'p' カプセル（軸はY） {r, hl}
  function sdf(b, q) {
    const x = q[0], y = q[1], z = q[2];
    switch (b.k) {
      case 's': { const l = hypotD(x, y, z) || 1e-9; return [l - b.r, x / l, y / l, z / l]; }
      case 'b': {
        const rr = b.rr || 0, h = b.h, ax = Math.abs(x) - (h[0] - rr), ay = Math.abs(y) - (h[1] - rr), az = Math.abs(z) - (h[2] - rr);
        const ox = Math.max(ax, 0), oy = Math.max(ay, 0), oz = Math.max(az, 0), ol = hypotD(ox, oy, oz);
        if (ol > 0) return [ol - rr, Math.sign(x || 1) * ox / ol, Math.sign(y || 1) * oy / ol, Math.sign(z || 1) * oz / ol];
        const m = Math.max(ax, ay, az);
        if (m === ax) return [m - rr, Math.sign(x || 1), 0, 0]; if (m === ay) return [m - rr, 0, Math.sign(y || 1), 0]; return [m - rr, 0, 0, Math.sign(z || 1)];
      }
      case 'y': {
        const rr = b.rr || 0, rho = hypotD(x, z), dx = rho - (b.r - rr), dy = Math.abs(y) - (b.hh - rr), ox = Math.max(dx, 0), oy = Math.max(dy, 0), ol = hypotD(ox, oy), cr = rho > 1e-9 ? x / rho : 1, sr = rho > 1e-9 ? z / rho : 0;
        if (ol > 0) return [ol - rr, cr * ox / ol, Math.sign(y || 1) * oy / ol, sr * ox / ol];
        if (dx > dy) return [dx - rr, cr, 0, sr]; return [dy - rr, 0, Math.sign(y || 1), 0];
      }
      case 'h': { // 中が からっぽの 玉。r は かわの まんなか・th は かわの あつさの はんぶん・口は 上（+Y）で 角度の sin・cos が sa・ca。ふちは まるい
        const l = hypotD(x, y, z) || 1e-9; if (y < l * b.ca) { const s = l >= b.r ? 1 : -1; return [Math.abs(l - b.r) - b.th, s * x / l, s * y / l, s * z / l]; }
        const rho = hypotD(x, z), u = rho - b.r * b.sa, w = y - b.r * b.ca, m = hypotD(u, w) || 1e-9, cr = rho > 1e-9 ? x / rho : 1, sr = rho > 1e-9 ? z / rho : 0; return [m - b.th, cr * u / m, w / m, sr * u / m];
      }
      default: { // 'p'
        const c = clamp(y, -b.hl, b.hl), vy = y - c, l = hypotD(x, vy, z) || 1e-9; return [l - b.r, x / l, vy / l, z / l];
      }
    }
  }
  const boundR = b => (b.k === 's' ? b.r : b.k === 'h' ? b.r + b.th : b.k === 'b' ? hypotD(b.h[0], b.h[1], b.h[2]) : b.k === 'y' ? hypotD(b.r, b.hh) : b.hl + b.r);
  const sizeOf = b => (b.k === 's' ? b.r : b.k === 'h' ? b.r + b.th : b.k === 'b' ? Math.max(b.h[0], b.h[1], b.h[2]) : b.k === 'y' ? Math.max(b.r, b.hh) : b.hl + b.r);

  // ---------- コンパイル（定義 → 実行用） ----------
  const copy = o => JSON.parse(JSON.stringify(o));
  function compile(def) {
    const L = { id: def.id, def, name: def.name, theme: def.theme, sky: def.sky, deco: def.deco || [], bodies: [], zones: [], ents: [], missions: {}, mlist: [], idx: {}, eidx: {} };
    (def.bodies || []).forEach((b0, i) => {
      const b = copy(b0); b.i = i; b.R0 = eulerM(b.rot || [0, 0, 0]); b.g = b.g == null ? 1 : b.g; b.br = boundR(b); b.sz = sizeOf(b);
      if (b.gr == null) b.gr = clamp(5 + b.sz * 0.5, 6, 18);
      b.surf = b.surf || 'grass'; b.fr = b.slk || (SURF[b.surf] || SURF.grass).fr; b.mv = (b.mv || []).map(m => Object.assign({ ph: 0 }, m, m.a ? { a: norm(m.a) } : {}));
      b.p = b.p.slice(); L.bodies.push(b); if (b.id) L.idx[b.id] = i;
    });
    (def.zones || []).forEach(z0 => { const z = copy(z0); if (typeof z.b === 'string') z.b = L.idx[z.b]; if (z.dir) z.dir = norm(z.dir); if (z.rot) z.rot.a = norm(z.rot.a); L.zones.push(z); });
    const S0 = { bm: [], L, xf: L.bodies.map(b => xfAt(b, 0)), bOn: L.bodies.map(() => true), dis: L.bodies.map(() => 0), flag: {}, t: 0 };
    (def.ents || []).forEach((e0, i) => {
      const e = copy(e0); e.i = i; e.bi = e.b == null ? -1 : (typeof e.b === 'string' ? L.idx[e.b] : e.b); e.m = e.m || null;
      if (e.bi < 0 && e.p == null) e.p = [0, 0, 0];
      if (e.to && typeof e.to.b === 'string') e.to.b = L.idx[e.to.b];
      if (e.tos) e.tos.forEach(q => { if (typeof q.b === 'string') q.b = L.idx[q.b]; });
      if (e.to && e.to.lift && e.to.b != null) { const r = sdf(L.bodies[e.to.b], e.to.l); e.to.l = [e.to.l[0] + r[1] * e.to.lift, e.to.l[1] + r[2] * e.to.lift, e.to.l[2] + r[3] * e.to.lift]; }
      if (e.ax) e.ax = norm(e.ax);
      // 面の外向き（ローカル or 世界）
      if (e.bi >= 0) { const l0 = e.l0 || e.l; const r = sdf(L.bodies[e.bi], l0); e.n = [r[1], r[2], r[3]]; } else { const g = gravAt(S0, e.p, -1); e.n = g.up || [0, 1, 0]; }
      if (e.id) L.eidx[e.id] = i; L.ents.push(e);
    });
    L.gm = GM.scan(L);
    L.cards = L.bodies.some(b => b.fs != null); L.hooks = L.ents.some(e => e.k === 'hook' || (e.k === 'boss' && e.bk === 'moth'));
    (def.missions || []).forEach((m0, i) => { const m = copy(m0); m.idx = i; L.missions[m.id] = m; L.mlist.push(m); });
    return L;
  }
  function xfAt(b, t) {
    let p = b.p, R = b.R0;
    for (const m of b.mv) {
      const ph = t / m.T + m.ph;
      if (m.t === 'orbit') { const ang = TAU * ph; p = add(m.c, rodr(sub(b.p, m.c), m.a, ang)); if (m.lock) R = mulM(axM(m.a, ang), R); }
      else if (m.t === 'spin') R = mulM(axM(m.a, TAU * ph), R);
      else if (m.t === 'lin') p = add(p, mul(m.d, 0.5 - 0.5 * cosD(TAU * ph)));
    }
    return { p, R };
  }
  // 世界座標の符号つき距離（i 番の体の。x は世界座標）
  function sdfW(S, i, x) {
    const b = S.L.bodies[i], f = S.xf[i], q = mtv(f.R, sub(x, f.p)), r = sdf(b, q), n = mv(f.R, [r[1], r[2], r[3]]);
    return [r[0], n[0], n[1], n[2], q];
  }
  function inZone(z, x, S) {
    if (z.fl) { const k = (S.tv && S.tv[z.fl.g]) || 0, o = z.fl.d; if (k) x = [x[0] - o[0] * k, x[1] - o[1] * k, x[2] - o[2] * k]; }
    if (z.s === 'sphere') return len(sub(x, z.c)) < z.r + (z.rg ? z.rg.d * ((S.tv && S.tv[z.rg.g]) || 0) : 0);
    const d = sub(x, z.c), q = z.R ? mtv(z.R, d) : d; return Math.abs(q[0]) < z.h[0] && Math.abs(q[1]) < z.h[1] && Math.abs(q[2]) < z.h[2];
  }
  // 重力：{ i（重力を決める体）, d（面までの距離）, up（上向きの単位ベクトル）, gm（大きさ）, zone }
  function gravAt(S, x, hint, ext) {
    const L = S.L; let best = -1, bs = 1e9, hs = 1e9, bn = null, bd = 0, hn = null, hd = 0;
    for (let i = 0; i < L.bodies.length; i++) {
      const b = L.bodies[i]; if (b.g <= 0) continue;
      if (!bAct(S, i)) continue; const f = S.xf[i]; if (len(sub(x, f.p)) - b.br > b.gr + 0.5) continue;
      const r = sdfW(S, i, x); if (r[0] > b.gr) continue;
      const sc = r[0] / b.gr; if (i === hint) { hs = sc; hn = [r[1], r[2], r[3]]; hd = r[0]; }
      if (sc < bs) { bs = sc; best = i; bn = [r[1], r[2], r[3]]; bd = r[0]; }
    }
    if (hint >= 0 && hn && best !== hint && hd - bd < 0.35) { best = hint; bn = hn; bd = hd; }
    // 高い ジャンプで 重力の とどく 所を こえても、ほかに 引く星が なければ、もとの星が 引きもどす（ext だけ 遠くまで）
    if (ext && best < 0 && hint >= 0 && L.bodies[hint].g > 0 && bAct(S, hint)) { const r = sdfW(S, hint, x); if (r[0] < L.bodies[hint].gr + ext) { best = hint; bn = [r[1], r[2], r[3]]; bd = r[0]; } }
    let up = bn, gm = best >= 0 ? K.G0 * L.bodies[best].g : 0, zone = -1;
    for (let zi = 0; zi < L.zones.length; zi++) {
      const z = L.zones[zi]; if (z.m === 'wind' || (z.ms && z.ms.indexOf(S.mid) < 0)) continue; if (!inZone(z, x, S)) continue;
      if (z.m === 'dir') { const dr = z.gk && S.gd && S.gd[z.gk] ? S.gd[z.gk] : z.rot ? rodr(z.dir, z.rot.a, z.rot.amp * sinD(TAU * S.t / z.rot.T)) : z.dir; up = mul(dr, -1); gm = K.G0 * (z.g == null ? 1 : z.g); zone = zi; }
      else if (z.m === 'inv' && bn) { up = mul(bn, -1); zone = zi; }
      else if (z.m === 'body' && z.b >= 0) { const r = sdfW(S, z.b, x); up = [r[1], r[2], r[3]]; best = z.b; bd = r[0]; gm = K.G0 * L.bodies[z.b].g; zone = zi; }
      else if (z.m === 'zero') { gm = 0; zone = zi; }
      break;
    }
    return { i: best, d: bd, up, gm, zone };
  }

  // ---------- 状態 ----------
  function create(L, mid, opt) {
    opt = opt || {}; const as = opt.assist || {}; 
    const m = L.missions[mid] || L.mlist[0]; const dif = clamp(opt.dif != null ? opt.dif | 0 : (m.dif == null ? 0 : m.dif), 0, 3);
    const am = m.as || m.id; // as：ほかの ミッションと 同じ 場所を つかう（かくしシャード・ちょうせん）。rule：ちょうせんの きまり
    const S = { f: 0, t: 0, id: L.id, mid: am, run: m.id, rule: m.rule || null, bm: [], rs: (opt.seed == null ? 12345 : opt.seed) >>> 0, as: { hp: as.hp ? 1 : 0, nofall: as.nofall ? 1 : 0, slow: as.slow ? 1 : 0 },
      pb: 0, ev: [], e: new Array(L.ents.length).fill(0), flag: {}, cnt: { coin: 0, crystal: 0, orb: 0, kill: 0, stomp: 0, lumi: 0, die: 0, jump: 0, spin: 0, pound: 0, wk: 0, launch: 0, hurt: 0, hit: 0, j3: 0, lj: 0, bf: 0, sf: 0 }, lumi: 0, cp: -1, res: null, over: 0, gate: -1, bnr: null,
      cam: { fw: [0, 0, -1], up: [0, 1, 0], pitch: 0.4, man: 0 }, boss: null, need: { orb: 0, lan: 0 }, lit: [], lg: {}, dis: L.bodies.map(() => 0), stand: L.bodies.map(() => 0), tl: 0, hpMax: DIF.hp[dif] + (as.hp ? 3 : 0), bsig: 0, dif, wk: DIF.wk[dif], lives: DIF.lives[dif] + (as.hp ? 2 : 0) };
    Object.defineProperty(S, 'L', { value: L, writable: true, enumerable: false });
    Object.defineProperty(S, 'xf', { value: L.bodies.map(b => xfAt(b, 0)), writable: true, enumerable: false });
    Object.defineProperty(S, 'xp', { value: L.bodies.map(b => xfAt(b, 0)), writable: true, enumerable: false });
    Object.defineProperty(S, 'ep', { value: [], writable: true, enumerable: false });
    Object.defineProperty(S, 'bOn', { value: L.bodies.map(b => !b.m || b.m.indexOf(am) >= 0), writable: true, enumerable: false });
    if (L.gm) { S.g = GM.init(); for (const f of (L.missions[am] || m).flags || []) { S.flag[f] = 1; S.g.v[f] = 1; } L.bodies.forEach((b, i) => { if (b.gw || b.roll || b.mg) { S.xf[i] = GM.xf(S, b, S.xf[i]); S.xp[i] = S.xf[i]; } }); }
    S.act = []; L.ents.forEach((e, i) => { if ((!e.m || e.m.indexOf(am) >= 0) && !(e.bi >= 0 && !S.bOn[e.bi])) { S.act.push(i); if (e.k === 'orb') S.need.orb++; if (e.k === 'lantern') { S.need.lan++; S.lg[e.grp || ''] = (S.lg[e.grp || ''] || 0) + 1; } } });
    S.tl = m.timer ? Math.max(m.timer * DIF.timer[dif], (m.tmin || 0)) * (S.as.slow ? 1.6 : 1) : m.limit ? m.limit * (S.as.slow ? 1.6 : 1) : 0;
    const bl = S.act.filter(i => L.ents[i].k === 'boss').sort((a, b) => (L.ents[a].bq || 0) - (L.ents[b].bq || 0)), bs = bl.length ? bl[0] : -1; if (bl.length > 1) S.bq = bl;
    if (bs >= 0) mkBoss(S, bs);
    const st = m.start || (L.missions[am] || {}).start || { p: [0, 0, 0] };
    S.h = { x: [0, 0, 0], v: [0, 0, 0], up: [0, 1, 0], fw: [0, 0, -1], on: -1, gb: -1, gn: [0, 1, 0], wn: [0, 0, 0], wt: 0, cy: 0, jb: 0, hp: S.hpMax, inv: 0, spin: 0, scd: 0, pound: 0, pt: 0, lau: null, lcd: 0, pw: null, hov: 0, aj: 0, as: 0, dead: 0, jh: 0, air: 0, sp: 0, la: -1, vis: 1, fa: 0, jk: 0, tj: 0, ta: 0, tl: -99, td: [0, 0, 0], cr: 0, cf: -99, pq: 0, jf: -99, sx: 0, sy: 0, sf: -99, sr: -99, sd: [0, 0, 0], lost: 0 };
    S.stCfg = st;
    place(S, st); S.cp = -1; S.h.up = (gravAt(S, S.h.x, -1).up || [0, 1, 0]).slice(); S.h.gb = gravAt(S, S.h.x, -1).i;
    S.cam.up = S.h.up.slice(); S.cam.fw = st.fw ? projT(st.fw, S.h.up) : [0, 0, 0]; if (len(S.cam.fw) < 0.5) S.cam.fw = perp(S.h.up);
    S.h.fw = S.cam.fw.slice();
    calcBeams(S); refreshEnts(S, 0); return S;
  }
  function projT(v, up) { return norm(sub(v, mul(up, dot(v, up)))); }
  function place(S, st) {
    const L = S.L; let p;
    if (st.b != null) { const bi = typeof st.b === 'string' ? L.idx[st.b] : st.b; const f = S.xf[bi]; p = add(f.p, mv(f.R, st.l)); } else p = st.p.slice();
    S.h.x = p; S.h.v = [0, 0, 0]; S.h.on = -1;
  }
  function clone(S) {
    const o = JSON.parse(JSON.stringify(S));
    Object.defineProperty(o, 'L', { value: S.L, writable: true, enumerable: false });
    Object.defineProperty(o, 'xf', { value: S.xf.map(f => ({ p: f.p.slice(), R: f.R.slice() })), writable: true, enumerable: false });
    Object.defineProperty(o, 'xp', { value: S.xp.map(f => ({ p: f.p.slice(), R: f.R.slice() })), writable: true, enumerable: false });
    Object.defineProperty(o, 'bOn', { value: S.bOn.slice(), writable: true, enumerable: false });
    Object.defineProperty(o, 'ep', { value: S.ep.map(p => p && p.slice()), writable: true, enumerable: false });
    return o;
  }
  function hash(S) {
    let h = 2166136261 >>> 0; const mix = n => { h = Math.imul(h ^ (Math.round(n * 1000) | 0), 16777619) >>> 0; };
    mix(S.f); for (const k of S.h.x) mix(k); for (const k of S.h.v) mix(k); mix(S.h.hp); mix(S.cnt.coin); mix(S.cnt.crystal); mix(S.cnt.kill); mix(S.over); mix(S.res ? (S.res.ok ? 1 : 2) : 0);
    for (const e of S.e) mix(e); mix(S.lit.length); if (S.boss) { mix(S.boss.hp); mix(S.boss.t); } return h >>> 0;
  }

  // ---------- 動くもの ----------
  function bodyAt(S, i, q) { const f = S.xf[i]; return add(f.p, mv(f.R, q)); }
  // てきの うごき：ふつうは ぐるぐる歩く。dash＝止まって→ぐいっと走る（ボウラー・たねのさや）、hop＝ジャンプしながら（とびはね）、alt＝ういている、pulse＝出たり ひっこんだり（モグラ・ふんすい）
  const wAng = (e, t) => { if (e.dash) { const T = e.dash.T, d = e.dash.d, u = t / T + (e.dash.o || 0), f = Math.floor(u); return e.w * T * (f + Math.min((u - f) / d, 1)); } return e.w * t; };
  const foeOn = (S, e) => !e.pulse || ((S.t / e.pulse.T + (e.pulse.o || 0)) % 1) < e.pulse.d;
  function entLocal(e, t) { if (e.k === 'walker') { if (e.pat) return add(e.l0, mul(e.pat.d, sinD(TAU * t / e.pat.T + (e.ph || 0)))); if (e.c) return add(e.c, rodr(sub(e.l0, e.c), e.ax, (e.ph || 0) + wAng(e, t))); return rodr(e.l0, e.ax, (e.ph || 0) + wAng(e, t)); } return e.l; }
  function entPos(S, i) { const e = S.L.ents[i]; if (S.g && (GM.MOVE[e.k] || e.ai != null)) { const p = GM.pos(S, e.ai != null ? e.ai : i); if (p) return p; } if (e.room && S.tb && S.tb[i]) return S.tb[i].p; if (e.k === 'beam') return beamAt(S, e, S.t) || [1e4, 1e4, 1e4]; if (e.k === 'ball' && S.bl && S.bl[i]) return S.bl[i].p; if (e.k === 'fish' || e.k === 'drift') return add(e.p, mul(e.ax || [1, 0, 0], (e.amp || 4) * sinD(TAU * S.t / (e.T || 4) + (e.ph || 0)))); if (e.k === 'chaser') { const tr = S.trail || [], d = e.delay || 130; return tr.length > d ? tr[tr.length - 1 - d] : S.h.x; } if (e.bi >= 0) { const p = bodyAt(S, e.bi, entLocal(e, e.shy ? (S.sh && S.sh[i]) || 0 : S.t * (e.k === 'walker' ? S.wk : 1))); if (e.k === 'walker' && (e.hop || e.alt)) { const off = (e.alt || 0) + (e.hop ? e.hop.h * Math.abs(sinD(Math.PI * (e.shy ? (S.sh && S.sh[i]) || 0 : S.t * S.wk) / e.hop.T + (e.ph || 0))) : 0); return add(p, mul(entUp(S, i), off)); } return p; } return e.p; }
  function entUp(S, i) { const e = S.L.ents[i]; if (e.k === 'chaser') return S.h.up; if (e.room) return mul(roomDir(S, e.room), -1); if (e.bi >= 0) { const n = e.n; if (e.flat) return mv(S.xf[e.bi].R, n); if (e.side) { const l = entLocal(e, S.t * S.wk); return mv(S.xf[e.bi].R, norm([l[0], 0, l[2]])); } if (e.k === 'walker') return mv(S.xf[e.bi].R, norm(entLocal(e, e.shy ? (S.sh && S.sh[i]) || 0 : S.t * S.wk))); return mv(S.xf[e.bi].R, n); } return e.n; }
  function refreshEnts(S, dt) {
    S.ep.length = S.L.ents.length;
    for (const i of S.act) S.ep[i] = S.e[i] ? null : entPos(S, i);
  }
  // どちらへ すすんでいるか（てきの 前。うしろから しか たおせない てきの 判定と、見た目の 向き）
  function foeFw(S, i) { const e = S.L.ents[i], R = S.xf[e.bi].R; if (e.pat) { const s = cosD(TAU * S.t * S.wk / e.pat.T + (e.ph || 0)); return mul(norm(mv(R, e.pat.d)), s >= 0 ? 1 : -1); } const l = entLocal(e, S.t * S.wk), v = cross(e.ax, e.c ? sub(l, e.c) : l); return mul(norm(mv(R, v)), e.w < 0 ? -1 : 1); }
  // 部屋の じゅうりょく（やじるしの いたで えらぶ）
  function roomDir(S, k) { if (S.gd && S.gd[k]) return S.gd[k]; for (const z of S.L.zones) if (z.gk === k) return z.dir; return [0, -1, 0]; }
  // スポットライト：pts を T 秒で 行ったり来たり（はしで すこし 止まる）。fol＝あかりを もつ 主人公に ついてくる
  function beamAt(S, e, t) {
    if (e.fol) return S.h && S.h.pw && S.h.pw.k === 'glow' ? S.h.x : null; const P = e.pts; if (P.length < 2) return P[0];
    let u = t / e.T + (e.ph || 0); u -= Math.floor(u); if (!e.loop) { u = u < 0.5 ? u * 2 : 2 - u * 2; u = clamp(u * 1.24 - 0.12, 0, 1); }
    let tot = 0; const sg = []; for (let k = 1; k < P.length; k++) { const l = len(sub(P[k], P[k - 1])); sg.push(l); tot += l; } let d = u * tot; for (let k = 0; k < sg.length; k++) { if (d <= sg[k] || k === sg.length - 1) return add(P[k], mul(sub(P[k + 1], P[k]), sg[k] > 0 ? Math.min(1, d / sg[k]) : 0)); d -= sg[k]; } return P[0];
  }
  function calcBeams(S) { S.bm.length = 0; for (const i of S.act) { const e = S.L.ents[i]; if (e.k === 'spotsw') { if (S.sp && S.sp[i] > SPOT_CD) S.bm.push({ p: e.sp, r: e.r, i }); continue; } if (e.k !== 'beam' || (e.req && !S.flag[e.req]) || (e.until && S.flag[e.until]) || (e.cue != null && (S.cue || {})[e.grp] !== e.cue)) continue; const p = beamAt(S, e, S.t); if (p) S.bm.push({ p, r: e.r, i }); } }
  const SPOT_ON = 1.7, SPOT_CD = 2.2;
  const inBeam = (S, x, m) => { for (const b of S.bm || []) if (len(sub(x, b.p)) < b.r + m) return true; return false; };
  // ---- 平らな 場所の ボス：bo.d は 台の まんなかからの ずれ ÷ FN。丸い星では いままでどおり 向き ----
  const FN = 10;
  function bossInit(S, e) { const bo = S.boss; if (e.gale) bo.n = 1; if (e.flat) { bo.d = [e.l[0] / FN, 0, e.l[2] / FN]; bo.tg = bo.d.slice(); } if (e.armor) bo.ar = e.armor; if (e.bk === 'moth' || e.bk === 'eel' || e.bk === 'horse') { bo.a = 0; bo.U = [0, 1, 0]; bo.P = bodyAt(S, e.bi, [e.rr || 8, topOf(S.L.bodies[e.bi]) + 1.5, 0]); bo.t = 3; } if (e.bk === 'cat') { bo.a = 0; bo.U = [0, 1, 0]; bo.t = 4; catPos(S, e); } else if (e.bk === 'box') { bo.gd = roomDir(S, e.room).slice(); bo.U = mul(bo.gd, -1); bo.P = e.p0.slice(); bo.v = 0; bo.t = 3; } }
  const liftOf = S => S.L.ents[S.boss.i].lift || 0;
  const topOf = b => (b.k === 'y' ? b.hh : b.h[1]);
  function bossUp(S) { const bo = S.boss, e = S.L.ents[bo.i]; if (bo.U) return bo.U; return e.flat ? mv(S.xf[e.bi].R, [0, 1, 0]) : norm(mv(S.xf[e.bi].R, bo.d)); }
  // ある d の 地面の点（しるし・しょうげきの わを 描く・ボットが よむ）
  function bossGround(S, d) { const e = S.L.ents[S.boss.i], b = S.L.bodies[e.bi]; return e.flat ? bodyAt(S, e.bi, [d[0] * FN, topOf(b) + liftOf(S), d[2] * FN]) : bodyAt(S, e.bi, mul(norm(d), b.r)); }
  function bossPos(S) {
    if (S.boss.P) return S.boss.P.slice(); { const bo = S.boss, e = S.L.ents[bo.i]; if (e.flat) return bodyAt(S, e.bi, [bo.d[0] * FN, topOf(S.L.bodies[e.bi]) + liftOf(S) + (e.rad || 1.5) + bo.off - (bo.hole || 0), bo.d[2] * FN]); }
    const bo = S.boss, e = S.L.ents[bo.i], R = S.L.bodies[e.bi].r, q = mul(norm(bo.d), R + (e.rad || 1.5) + bo.off); return bodyAt(S, e.bi, q);
  }
  const isOn = (S, e) => { if (S.e[e.i]) return false; if (e.req && !S.flag[e.req]) return false; return true; };

  // ---------- 衝突（主人公は半径 HR の球） ----------
  function collide(S, x, v, fv, ct, crs) {
    const L = S.L, bodies = L.bodies;
    for (let it = 0; it < 3; it++) {
      let moved = false;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i], f = S.xf[i]; if (!bAct(S, i)) continue;
        if (len(sub(x, f.p)) > b.br + HR + 0.6) continue;
        const r = sdfW(S, i, x), d = r[0]; if (d >= HR + K.SKIN) continue;
        const n = [r[1], r[2], r[3]];
        if (d < HR) { x[0] += n[0] * (HR - d); x[1] += n[1] * (HR - d); x[2] += n[2] * (HR - d); moved = true; }
        // 体の点の速度（hero の座標の型に合わせた相対）
        const bv = bodyVelAt(S, i, r[4]), rel = sub(v, sub(bv, fv)), vn = dot(rel, n);
        if (vn < 0) { v[0] -= n[0] * vn; v[1] -= n[1] * vn; v[2] -= n[2] * vn; }
        if (it === 0) ct.push({ i, n, d });
      }
      for (const c of crs) { // こわせる箱（動かない球として）
        const d0 = len(sub(x, c.p)) - c.r; if (d0 >= HR) continue; const n = norm(sub(x, c.p)); if (!len(n)) continue;
        x[0] += n[0] * (HR - d0); x[1] += n[1] * (HR - d0); x[2] += n[2] * (HR - d0); moved = true; const vn = dot(v, n); if (vn < 0) { v[0] -= n[0] * vn; v[1] -= n[1] * vn; v[2] -= n[2] * vn; } if (it === 0) ct.push({ i: -1, n, d: d0 });
      }
      if (!moved) break;
    }
  }
  function bodyVelAt(S, i, q) {
    const a = S.xp[i], b = S.xf[i]; if (a === b || (a.p === b.p) || S.L.bodies[i].roll) return [0, 0, 0]; // ころがる 月は 足もとが すべる（はこばず、月の ほうが ついてくる）
    const p0 = add(a.p, mv(a.R, q)), p1 = add(b.p, mv(b.R, q)); return mul(sub(p1, p0), 1 / DT);
  }

  // ---------- 1ステップ ----------
  // ワザの とちゅうの しるしを けす（3だんの つながり・幅とび・横宙返りの かまえ）
  function noTrick(h) { h.fa = 0; h.jk = 0; h.tj = 0; h.ta = 0; h.cr = 0; h.cf = h.jf = h.sf = h.sr = -99; }
  function hurt(S, from, lethal) {
    const h = S.h; if (h.inv > 0 || h.dead || h.lau || S.over) return false;
    if (h.pw && h.pw.k === 'shield') { h.pw = null; h.inv = 1.0; S.ev.push(['shield', h.x[0], h.x[1], h.x[2]]); return false; }
    h.hp -= (S.dif >= 3 && lethal ? 9 : 1); h.inv = DIF.inv[S.dif]; S.cnt.hurt++; S.ev.push(['hurt', h.x[0], h.x[1], h.x[2]]);
    const away = from ? norm(sub(h.x, from)) : [0, 0, 0], u = h.up;
    const hz = norm(sub(away, mul(u, dot(away, u))));
    h.v = add(mul(hz, 6.5), mul(u, 8)); h.on = -1; noTrick(h); h.pound = 0; h.spin = 0; if (h.car) dropNut(S);
    if (h.hp <= 0) { h.dead = 1.1; S.cnt.die++; S.ev.push(['die', h.x[0], h.x[1], h.x[2]]); }
    return true;
  }
  function respawn(S) {
    const h = S.h, L = S.L;
    if (S.cp >= 0) { const e = L.ents[S.cp], p = entPos(S, S.cp), up = entUp(S, S.cp); h.x = add(p, mul(up, 1.2)); h.up = up.slice(); }
    else { place(S, S.stCfg); }
    S.trail = []; h.ht = 0; h.ic = 0; if (h.car) dropNut(S); if (S.gd) S.gd = {}; if (S.cue) S.cue = {}; h.hk = 0; h.lp = -1; S.fs = 0; unpaint(S); if (S.td) for (const g in S.td) S.td[g] = 0; // さかさまの 部屋も、切りかえた あかりも はじめから
    if (h.rl) h.rl = null; h.v = [0, 0, 0]; h.on = -1; h.lau = null; noTrick(h); h.lost = 0; h.pound = 0; h.spin = 0; h.dead = 0; h.inv = DIF.inv[S.dif]; if (h.hp <= 0) h.hp = S.hpMax;
    const g = gravAt(S, h.x, -1); h.gb = g.i; if (g.up) h.up = g.up.slice(); if (S.g) S.g.bk = 1; /* しかけの 計算は この あとの コマなので、できごと だけでは とどかない */ S.ev.push(['respawn', h.x[0], h.x[1], h.x[2]]);
  }
  // 動く足場：崩れる（cr）・ひっこむ（ph：T 周期の d 割だけ出る）・スイッチで出る（sw）
  function bAct(S, i) {
    if (!S.bOn[i]) return false; const b = S.L.bodies[i];
    if (S.dis[i] > 0) return false; if ((b.gw || b.mg) && GM.hidden(S, b)) return false;
    if (b.ph) { const x = ((S.t / b.ph.T + (b.ph.o || 0)) % 1 + 1) % 1; if (x >= b.ph.d) return false; }
    if (b.sw != null && !S.flag['sw' + b.sw]) return false; if (b.lit && !inBeam(S, S.xf[i].p, b.lit)) return false; if (b.un != null && S.flag['sw' + b.un]) return false;
    if (b.fs != null && b.fs !== (S.fs | 0)) return false; // かるた：ジャンプの たびに うらがえる
    if (b.swt != null) { const t0 = S.sT && S.sT[b.swt]; if (t0 == null || S.t - t0 > (b.swd || 3)) return false; }
    return true;
  }
  function bWin(S, i) { if (!bAct(S, i)) return 0; const b = S.L.bodies[i]; if (b.ph) { const x = ((S.t / b.ph.T + (b.ph.o || 0)) % 1 + 1) % 1; return (b.ph.d - x) * b.ph.T; } if (b.lit) { for (let k = 1; k <= 24; k++) { let on = false; for (const q of S.bm) { const e = S.L.ents[q.i], p = e.k === 'beam' ? beamAt(S, e, S.t + k * 0.125) : q.p; if (p && len(sub(S.xf[i].p, p)) < q.r + b.lit) { on = true; break; } } if (!on) return k * 0.125; } } return 99; }
  const magR = S => (S.h.pw && S.h.pw.k === 'magnet' ? 3.6 : 0);
  // ランク：パータイム・ノーダメージ・ルミ全部で点をつけ、S/A/B/C
  function rank(m, res, lumiAll) { let p = 0; const par = (m.par || 60) * 60; if (res.f <= par * 0.75) p += 2; else if (res.f <= par * 1.15) p += 1; if (res.die === 0 && res.hurt === 0) p += 1; if (lumiAll) p += 1; return p >= 4 ? 3 : p >= 3 ? 2 : p >= 2 ? 1 : 0; }
  const RANK_REWARD = [5, 15, 30, 50];
  function camFrame(S) {
    const up = S.h.up, f = projT(S.cam.fw, up); const fw = len(f) > 0.3 ? f : perp(up); return { f: fw, r: cross(fw, up), u: up };
  }
  function finish(S, ok, why) {
    if (S.over) return; S.over = 1;
    S.res = { alt: S.alt || '', ok: !!ok, why: why || '', f: S.f, t: S.f * DT, coin: S.cnt.coin, crystal: S.cnt.crystal, die: S.cnt.die, hurt: S.cnt.hurt, hp: S.h.hp, lumi: S.lumi, dif: S.dif };
    S.ev.push([ok ? 'done' : 'fail', S.h.x[0], S.h.x[1], S.h.x[2]]);
  }
  // ジャンプの しゅるい：1 ふつう・2 二だんめ・3 三だんめ（宙返り）・4 幅とび・5 後ろ宙返り・6 横宙返り
  function jumpKind(S, v, n0, gu, dirW, mag2, sprg) {
    const h = S.h; if (sprg || h.car || h.stk || h.sw || ember(S)) return 1; const vt = sub(v, mul(n0, dot(v, n0))), vl = len(vt);
    if (S.f - h.cf <= K.CR_F) { if (vl >= K.LJ_MIN) return h.pw && h.pw.k === 'kite' ? 1 : 4; return 5; }
    if (S.f - h.sf <= K.SF_F && mag2 > 0.6) return 6;
    if (!h.tj || h.ta || h.tj > 2 || S.f - h.tl > K.TJ_F || mag2 < 0.5 || dot(n0, gu) < 0.8) return 1; // 坂の 上では つながらない
    const d = projT(dirW, gu), vd = vl ? mul(vt, 1 / vl) : vt; if (dot(d, vd) < 0.5 || dot(h.td, vd) < 0.5) return 1; // きゅうに まがると 1だんめから
    return h.tj === 1 ? (vl >= K.TJ_V2 ? 2 : 1) : vl >= K.TJ_V3 ? 3 : 1;
  }
  // 重力の よわい 星では、ふつうの ジャンプとの 差だけを ちぢめる（とびだして もどれなく ならないように）
  const weak = gm => { const k = clamp(gm / K.G0, 0, 1); return k * Math.sqrt(k); };
  const trickUp = (kd, gm) => { const v = [0, K.JUMP, K.J2, K.J3, K.LJ_V, K.BF_V, K.SF_V][kd]; return v > K.JUMP ? K.JUMP + (v - K.JUMP) * weak(gm) : v; };
  function trickV(h, kd, vh, gu, dirW, gm) { // 横むきの はやさ（いつも 同じ 上限。つづけても 速くは ならない）
    if (kd === 4) { const d = len(vh) ? norm(vh) : h.fw; h.fw = projT(d, gu); return mul(d, K.RUN + (K.LJ_H - K.RUN) * weak(gm)); }
    if (kd === 5) return mul(projT(h.fw, gu), -K.BF_H); const d = projT(dirW, gu); h.fw = d.slice(); return mul(d, K.SF_H);
  }
  function step(S, inp) {
    inp = inp || {}; const L = S.L, h = S.h; S.ev = []; S.f++;
    if (S.over) { S.t += DT; moveBodies(S); refreshEnts(S, DT); camStep(S, inp, 0); return S; }
    const sx = clamp(inp.sx || 0, -1, 1), sy = clamp(inp.sy || 0, -1, 1), bt = inp.b | 0;
    const jp = (bt & B.J) && !(S.pb & B.J), sp = (bt & B.S) && !(S.pb & B.S) && !(S.rule && S.rule.nospin), po = (bt & B.P) && !(S.pb & B.P), jh = !!(bt & B.J);
    S.pb = bt;
    if (!S.trail) { S.trail = []; S.sh = {}; }
    if (S.boss && S.flag.ph1 === undefined) S.flag.ph1 = 1;
    if (!S.tg) { S.tg = {}; S.tin = {}; S.sq = {}; S.fc = {}; S.bl = {}; S.cd = {}; S.fb = {}; S.sT = {}; S.pk = {}; }
    for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'ball' || S.e[i]) continue; let b = S.bl[i]; if (!b) b = S.bl[i] = { p: e.p.slice(), v: [0, 0] };
      const sp = Math.hypot(b.v[0], b.v[1]); if (sp > 0) { const ns = Math.max(0, sp - 3.2 * DT); b.v[0] *= ns / sp; b.v[1] *= ns / sp; }
      b.p[0] += b.v[0] * DT; b.p[2] += b.v[1] * DT; const bx = e.box; if (bx) { if (b.p[0] < bx[0]) { b.p[0] = bx[0]; b.v[0] = Math.abs(b.v[0]) * 0.8; } if (b.p[0] > bx[1]) { b.p[0] = bx[1]; b.v[0] = -Math.abs(b.v[0]) * 0.8; } if (b.p[2] < bx[2]) { b.p[2] = bx[2]; b.v[1] = Math.abs(b.v[1]) * 0.8; } if (b.p[2] > bx[3]) { b.p[2] = bx[3]; b.v[1] = -Math.abs(b.v[1]) * 0.8; } }
      if (e.hole && Math.hypot(b.p[0] - e.hole[0], b.p[2] - e.hole[2]) < 1.15 && Math.hypot(b.v[0], b.v[1]) < 12) { S.e[i] = 1; S.flag['sw' + e.grp] = 1; S.ev.push(['holein', e.hole[0], e.hole[1], e.hole[2]]); } }
    if (h.burn) { h.burn = 0; hurt(S, sub(h.x, mul(h.up, 0.4))); }
    S.trail.push(h.x.slice()); if (S.trail.length > 400) S.trail.shift();
    for (const i of S.act) { const e = L.ents[i]; if (e.shy && !S.e[i] && S.ep[i]) { const dv = sub(S.ep[i], h.x), dd = len(dv); const seen = dd < 22 && dot(norm(dv), S.cam.fw) > 0.45; if (!seen) S.sh[i] = (S.sh[i] || 0) + DT * S.wk; } }
    // 体を動かす
    const hadGround = h.on >= 0, q0 = hadGround ? mtv(S.xf[h.on].R, sub(h.x, S.xf[h.on].p)) : null, R0 = hadGround ? S.xf[h.on].R : null;
    moveBodies(S);
    let gv = [0, 0, 0];
    if (hadGround) { // 乗っている体といっしょに動く
      const f = S.xf[h.on], nx = add(f.p, mv(f.R, q0)); gv = mul(sub(nx, h.x), 1 / DT); h.x = nx;
      const rel = mulM(f.R, [R0[0], R0[3], R0[6], R0[1], R0[4], R0[7], R0[2], R0[5], R0[8]]); h.fw = norm(mv(rel, h.fw)); h.v = mv(rel, h.v); S.cam.fw = norm(mv(rel, S.cam.fw)); S.cam.up = norm(mv(rel, S.cam.up));
    }
    S.t += DT * rate(S); if (S.sl > 0) { S.sl -= DT; if (S.sl <= 0) { S.sl = 0; S.ev.push(['fast']); } } calcBeams(S); refreshEnts(S, DT); if (S.bm.length) for (const i of S.act) if (L.ents[i].arm === 'lit' && !S.e[i] && S.ep[i] && inBeam(S, S.ep[i], 0.4)) hitEnt(S, i, 'lit'); if (S.nt || S.gd || S.pr || S.sp || S.ice) props(S);
    for (let i = 0; i < L.bodies.length; i++) { const bd = L.bodies[i]; if (S.dis[i] > 0) S.dis[i] -= DT; if (bd.cr) { if (h.on === i && S.dis[i] <= 0) { S.stand[i] += DT; if (S.stand[i] >= bd.cr * DIF.crum[S.dif]) { S.dis[i] = bd.back || 3; S.stand[i] = 0; S.ev.push(['crumble', S.xf[i].p[0], S.xf[i].p[1], S.xf[i].p[2]]); } } else S.stand[i] = Math.max(0, S.stand[i] - DT * 0.5); } }
    // 時計
    if (S.tl > 0 && !S.res) S.tl = Math.max(0, S.tl - DT); // ランクのための目安の時計。0になっても失敗にはならない
    h.inv = Math.max(0, h.inv - DT); h.scd = Math.max(0, h.scd - DT); h.lcd = Math.max(0, h.lcd - DT); h.wt = Math.max(0, h.wt - DT); h.jb = Math.max(0, h.jb - DT);
    if (h.pw) { h.pw.t -= DT; if (h.pw.t <= 0) h.pw = null; }
    if (jp) h.jb = DIF.buf[S.dif];
    if (h.dead) { h.dead -= DT; if (h.dead <= 0) { if (S.cnt.die >= S.lives && !S.res) { finish(S, false, 'ko'); } else respawn(S); } camStep(S, inp, 0); return S; }
    // ---- 打ち上げ中 ----
    if (h.lau) { launchStep(S, h.lau); pickups(S); camStep(S, inp, 0); S.h.sp = len(h.v); return S; }
    if (h.rl) { const f = camFrame(S), m = hypotD(sx, sy); GM.rail(S, { jp, sp, dir: m > 0.3 ? norm(add(mul(f.f, sy), mul(f.r, sx))) : [0, 0, 0] }); h.sp = len(h.v); if (h.rl) { pickups(S); if (h.lau) h.rl = null; else { if (h.spin > 0) spinHit(S); GM.step(S); if (S.boss) bossStep(S); } } camStep(S, inp, 0); return S; } // 光の 線路に のっている（frost.js）
    // ---- 重力 ----
    const g = gravAt(S, h.x, h.gb, h.jk > 1 && h.fa < 4 ? K.EXT : 0); h.gb = g.i; if (S.rule && S.rule.moon) g.gm *= S.rule.moon;
    const gu = g.up || h.up;
    if (!g.up) { // 重力の外
      const dd = nearestD(S, h.x);
      h.lost += DT; if (dd > K.VOID || h.lost > K.LOST) { h.lost = 0; voidOut(S); camStep(S, inp, 0); return S; } // どの星にも 引かれないまま ただよいつづけない
    } else if (h.fa > 8) { h.fa = 0; voidOut(S); camStep(S, inp, 0); return S; } // 重力の さかいめで ゆれつづけるときも
    else h.lost = 0;
    const k = 1 - expD(-(h.on >= 0 ? 14 : 7) * DT);
    h.up = slerpN(h.up, gu, k); if (!len(h.up)) h.up = gu.slice();
    // ---- 入力 → 向き ----
    const fr = camFrame(S), mag = Math.min(1, hypotD(sx, sy)), mag2 = mag < 0.08 ? 0 : mag;
    let dirW = add(mul(fr.f, sy), mul(fr.r, sx)); dirW = mag2 ? mul(norm(dirW), mag2) : [0, 0, 0];
    const grounded0 = h.on >= 0;
    if (!(bt & B.P)) h.pq = 0; else if (po) h.pq = 1; // pq：1＝地上なら しゃがめる、2＝ドスンの あと（はなすまで しゃがまない）
    if (h.pound === 2) { h.pt -= DT; if (h.pt <= 0) h.pound = 0; dirW = [0, 0, 0]; }
    // ---- 速度 ----
    const n0 = grounded0 ? h.gn : gu;
    let v = h.v.slice();
    let stk = false; for (const z of L.zones) { if (z.m === 'sticky' && (!z.ms || z.ms.indexOf(S.mid) >= 0) && (!z.req || S.flag[z.req]) && !(z.until && S.flag[z.until]) && inZone(z, h.x, S)) { stk = true; break; } } h.stk = stk ? 1 : 0;
    let swim = false, hot = false, flz = null; for (const z of L.zones) { if ((z.m === 'swim' || z.m === 'heat' || z.m === 'fly') && (!z.ms || z.ms.indexOf(S.mid) >= 0) && (!z.req || S.flag[z.req]) && !(z.until && S.flag[z.until]) && inZone(z, h.x, S)) { if (z.m === 'swim') swim = true; else if (z.m === 'fly') flz = z; else hot = true; } } h.sw = swim ? 1 : 0; h.fl = flz && !grounded0 ? 1 : 0; if (!h.fl) h.fp = 0;
    if (hot && grounded0 && len(h.v) < 2.4) { h.ht = (h.ht || 0) + DT; if (h.ht > 1.15) { h.ht = 0; S.ev.push(['burn', h.x[0], h.x[1], h.x[2]]); h.burn = 1; } } else h.ht = Math.max(0, (h.ht || 0) - 2 * DT);
    const speed = (stk ? 0.42 : 1) * (swim ? 0.8 : 1) * K.RUN * (h.pw && h.pw.k === 'jelly' ? 1.05 : h.pw && h.pw.k === 'skate' ? 1.6 : h.pw && h.pw.k === 'drill' ? 1.4 : 1) * (h.car ? 0.9 : 1) * (ember(S) ? 0.62 : 1); // 火を もつ あいだは、そっと あるく
    // しゃがむ：地上で ドスンを おしている あいだ。走っていれば すべりながら、立っていれば そろそろ あるく
    const crw = h.cr; h.cr = grounded0 && h.pq === 1 && h.pound === 0 && !stk && !swim && !h.car && !h.hk && !(h.pw && h.pw.k === 'jelly') ? 1 : 0; if (h.cr) { h.cf = S.f; if (!crw) S.ev.push(['crouch', h.x[0], h.x[1], h.x[2]]); }
    // 横宙返りの かまえ：走っていた スティックの むきを おぼえ、120度いじょう 切りかえしたら しばらく うけつける（スティックと 足もとの はやさの 両方で みる。カメラや 重力の むきが 変わっただけでは 出ない）
    if (grounded0 && !h.cr && mag2 > 0.6) { const vt = sub(h.v, mul(n0, dot(h.v, n0))), vl = len(vt), dn = projT(dirW, n0), al = vl > 0.1 ? dot(vt, dn) / vl : 0, sk = (sx * h.sx + sy * h.sy) / mag; if (S.f - h.sr <= 14 && sk < -0.5 && (vl < 1 || al < 0.3)) { h.sf = S.f; h.sr = -99; } else if (vl > 5 && al > 0.7) { h.sr = S.f; h.sx = sx / mag; h.sy = sy / mag; } }
    if (grounded0) {
      if (h.cr) dirW = len(h.v) > 2.4 ? [0, 0, 0] : mul(dirW, 0.28);
      let dsr = sub(dirW, mul(n0, dot(dirW, n0))); dsr = mul(dsr, speed);
      const vn = dot(v, n0), vt = sub(v, mul(n0, vn)), surf = (h.ic ? 0.32 : 1) * (S.g ? GM.fr(S) : L.bodies[h.on].fr) * (h.pw && h.pw.k === 'skate' ? 0.55 : h.pw && h.pw.k === 'drill' ? 0.4 : 1);
      let diff = sub(dsr, vt); const dl = len(diff), lim = (h.cr ? (len(vt) > K.RUN ? 30 : 9) : mag2 ? K.ACC_G : K.FRIC) * surf * DT;
      const nv = dl <= lim ? dsr : add(vt, mul(diff, lim / dl));
      v = add(nv, mul(n0, Math.min(vn, 0)));
    } else if (h.pound !== 1) {
      const vu = dot(v, gu), vh = sub(v, mul(gu, vu)); let want = mul(sub(dirW, mul(gu, dot(dirW, gu))), speed);
      if (mag2 && h.jk === 4) { const l0 = len(vh), vd = l0 ? mul(vh, 1 / l0) : vh, dw = sub(dirW, mul(gu, dot(dirW, gu))), a = dot(dw, vd); let nv = add(vh, mul(dw, 9 * DT)); const l1 = len(nv); if (a > -0.2 && l1 > 0) nv = mul(nv, l0 / l1); v = add(nv, mul(gu, vu)); } // 幅とび：まがりは すこしだけ。前へ たおしても 速くは ならない
      else if (mag2) { const diff = sub(want, vh), dl = len(diff), lim = (h.jk === 5 ? 12 : K.ACC_A) * DT; v = add(add(dl <= lim ? want : add(vh, mul(diff, lim / dl)), mul(gu, vu)), [0, 0, 0]); }
    }
    // 向き（顔）
    if (mag2 && h.jk !== 5 && !(h.cr && len(h.v) > 2.4)) { const t = projT(dirW, gu); if (len(t)) { const f2 = projT(slerpN(h.fw, t, 1 - expD(-18 * DT)), gu); h.fw = len(f2) ? f2 : t; } } else { const t = projT(h.fw, gu); h.fw = len(t) ? t : perp(gu); }
    // 重力
    if (h.dsh > 0) h.dsh -= DT;
    h.fa = grounded0 || h.fl || h.sw || h.hk || h.kw > 0 || (h.pw && h.pw.k === 'kite') ? 0 : h.fa + DT; if (h.fa > 2.5) { const k = h.fa - 2.5, vu = dot(v, gu); g.gm *= 1 + k * 0.8; if (gu) v = add(mul(gu, vu), mul(sub(v, mul(gu, vu)), Math.max(0, 1 - 1.5 * k * DT))); } // 小さな星の まわりを いつまでも まわりつづけない：ながく 空に いると、だんだん 強く 引かれる
    if (g.gm > 0) v = sub(v, mul(gu, g.gm * DT * (h.pound === 1 || h.dsh > 0 || h.fl || h.hk ? 0 : h.sw ? 0.2 : h.pw && h.pw.k === 'kite' && jh && !grounded0 && h.hov > 0 ? 0.22 : 1)));
    else v = mul(v, 1 - 0.35 * DT);
    if (h.sw && !grounded0) { v = mul(v, 1 - 1.4 * DT); const vu0 = dot(v, gu); if (vu0 < -3.2) v = add(v, mul(gu, -3.2 - vu0)); if (jp) { const vu = dot(v, gu); v = add(sub(v, mul(gu, vu)), mul(gu, Math.max(vu, 0) * 0.3 + 7.2)); S.ev.push(['swim', h.x[0], h.x[1], h.x[2]]); } } // およぎ：ジャンプでひとかき
    if (h.fl) { // ひこう：ずっと まえへ。スティックで 曲がる・上下
      const up = flz.up || [0, 1, 0]; const first = !h.fp; h.fp = 1; let d = first || !h.fd ? norm(add(projT(h.fw, up), mul(up, 0.12))) : h.fd; d = rodr(d, up, -sx * 2.4 * DT); const ax = cross(d, up);
      if (len(ax) > 1e-3) { const dn = rodr(d, norm(ax), -sy * 1.4 * DT), a1 = Math.abs(dot(dn, up)); if (a1 <= 0.78 || a1 < Math.abs(dot(d, up))) d = dn; }
      h.fd = d.slice(); v = mul(d, 13); const hd = projT(d, up); if (len(hd) > 0.05) h.fw = norm(hd);
    }
    // ジャンプ・スピン・ドスン
    h.cy = grounded0 ? DIF.coyote[S.dif] : Math.max(0, h.cy - DT);
    const canJump = h.cy > 0;
    let jumped = false;
    if (h.tj && !h.ta && S.f - h.tl > K.TJ_F) h.tj = 0; if (h.tj && (h.car || stk || swim || h.hk || h.pound)) h.tj = 0; if (h.sw || h.fl || h.hk) h.jk = 0;
    const jel = h.pw && h.pw.k === 'jelly';
    const padB = grounded0 && h.on >= 0 ? L.bodies[h.on].bnc || 0 : 0;
    if (padB && h.pa === 1 && (h.pvf || 0) < -2 && h.pound === 0) { // キャンディのバウンスパッド：おりると はねる（ジャンプをおすと、さらに高く）
      const imp = -h.pvf, up0 = Math.min(18, Math.max(8 + 5 * padB, imp * padB + (h.jb > 0 ? 3.2 : 0))); const vu = dot(v, gu); v = add(sub(v, mul(gu, vu)), mul(gu, up0)); noTrick(h); h.on = -1; h.cy = 0; h.jb = 0; jumped = true; h.jh = 1; h.as = 0; h.aj = 0; S.cnt.jump++; S.ev.push(['jump', h.x[0], h.x[1], h.x[2], 1]);
    } else if (jel && grounded0 && h.pa === 1 && (h.pvf || 0) < -4 && h.pound === 0) { // ゼリー：着地でぽよん。ちょうどよくジャンプを押すと、どんどん高く
      const imp = -h.pvf, up0 = Math.min(18, imp * 0.82 + (h.jb > 0 ? 3.2 : 0));
      if (up0 > 5) { const vu = dot(v, gu); v = add(sub(v, mul(gu, vu)), mul(gu, up0)); noTrick(h); h.on = -1; h.cy = 0; h.jb = 0; jumped = true; h.jh = 1; h.as = 0; h.aj = 0; S.cnt.jump++; S.ev.push(['jump', h.x[0], h.x[1], h.x[2], 1]); }
    }
    h.pa = grounded0 ? 0 : 1; if (!grounded0) h.pvf = dot(v, gu);
    if (!jumped && h.jb > 0 && canJump && h.pound !== 2) {
      const sprg = h.pw && h.pw.k === 'jelly'; const kd = jumpKind(S, v, n0, gu, dirW, mag2, sprg), jv = kd > 1 ? trickUp(kd, g.gm) : K.JUMP * (sprg ? 1.25 : 1) * (h.stk ? 0.8 : 1);
      const vu = dot(v, gu); v = add(kd > 3 ? trickV(h, kd, sub(v, mul(gu, vu)), gu, dirW, g.gm) : sub(v, mul(gu, vu)), mul(gu, jv)); if (grounded0) v = add(v, gv); h.jk = kd; h.tj = kd < 4 && !sprg && !h.car ? kd : 0; h.ta = 1; h.jf = grounded0 && kd < 4 && !h.car && !sprg && !stk ? S.f : -99; h.cr = 0; h.cf = h.sf = h.sr = -99; h.on = -1; h.cy = 0; h.jb = 0; jumped = true; h.jh = 1; h.as = 0; h.aj = 0; S.cnt.jump++; S.ev.push(['jump', h.x[0], h.x[1], h.x[2], sprg ? 1 : 0, kd]); if (kd > 2) S.cnt[['j3', 'lj', 'bf', 'sf'][kd - 3]]++; if (L.cards) { S.fs = S.fs ? 0 : 1; S.fsT = S.t; S.ev.push(['cards', h.x[0], h.x[1], h.x[2], S.fs]); }
    } else if (jp && !grounded0 && h.wt > 0 && h.pound !== 1) { // かべキック
      const wn = norm(h.wn); v = add(mul(wn, K.KICK_H), mul(gu, K.KICK_V)); noTrick(h); h.fw = projT(wn, gu); h.wt = 0; h.jb = 0; h.as = 0; h.aj = 0; S.cnt.wk++; S.ev.push(['wk', h.x[0], h.x[1], h.x[2]]);
    } else if (jp && !grounded0 && h.pw && h.pw.k === 'dash' && h.aj < 1 && h.pound !== 1) { // コメットダッシュ：空中でまっすぐ ぐいっと
      v = add(mul(projT(h.fw, gu), 15.5), mul(gu, 1.0)); noTrick(h); h.dsh = 0.3; h.aj++; h.jb = 0; S.ev.push(['puff', h.x[0], h.x[1], h.x[2]]);
    }
    if (!grounded0 && !jumped && h.jh && !jh && dot(v, gu) > 4.5 && h.pound !== 1) { v = sub(v, mul(gu, dot(v, gu) * (h.jk > 2 ? 0.3 : 0.5))); h.jh = 0; } // ボタンを離すと低く（宙返りは くるっと まわれるだけの 高さを のこす）
    if (!jh) h.jh = 0;
    if (L.hooks && (h.hk || sp) && !h.car) v = hookStep(S, v, gu, dirW, sp, !!(bt & B.S));
    if (h.hk || h.hkf === S.f) { /* スカーフで つかまっている あいだは スピンしない */ }
    else if (sp && h.car && h.pound === 0) throwNut(S, gu);
    else if (sp && h.scd <= 0 && h.pound === 0) {
      const fire = h.pw && h.pw.k === 'fire'; h.tj = 0; if (h.jk === 4) h.jk = 1; h.spin = K.SPIN_T * (fire ? 1.3 : 1); h.scd = h.spin + K.SPIN_CD; S.cnt.spin++; S.ev.push(['spin', h.x[0], h.x[1], h.x[2]]);
      if (!grounded0 && !h.as) { h.as = 1; const vu = dot(v, gu); if (vu < 3.5) v = add(sub(v, mul(gu, vu)), mul(gu, 3.5)); }
    }
    if (h.spin > 0) h.spin = Math.max(0, h.spin - DT);
    // とんだ 直後（LATE_F コマまで）に ドスンが かさなったら、しゃがみジャンプの つもりだった とみる。着地の すぐ手前なら ドスンに せず、着いてから しゃがむ
    if (po && !grounded0 && !jumped && h.pound === 0 && S.f - h.jf <= K.LATE_F) { const vu = dot(v, gu), vh = sub(v, mul(gu, vu)), kd = len(vh) >= K.LJ_MIN && !(h.pw && h.pw.k === 'kite') ? 4 : 5; v = add(trickV(h, kd, vh, gu, dirW, g.gm), mul(gu, trickUp(kd, g.gm))); h.jk = kd; h.tj = 0; h.jf = -99; S.cnt[kd === 4 ? 'lj' : 'bf']++; S.ev.push(['jump', h.x[0], h.x[1], h.x[2], 0, kd]); }
    else if (po && !grounded0 && h.pound === 0 && !h.sw && dot(v, gu) < -2 && g.i >= 0 && g.d - HR < 0.7) { /* 着地したら しゃがむ */ }
    else if (po && !grounded0 && h.pound === 0 && !h.nd) { noTrick(h); h.pq = 2; h.pound = 1; S.cnt.pound++; v = mul(gu, -K.POUND_V); S.ev.push(['poundgo', h.x[0], h.x[1], h.x[2]]); }
    if (h.pound === 1) { v = mul(gu, -K.POUND_V); }
    // カイト：グライド（風があると上へ）
    if (h.pw && h.pw.k === 'kite' && !grounded0 && jh && h.hov > 0 && h.pound === 0 && !jumped) { const vu = dot(v, gu), lift = (h.kw || 0) > 0, tgt = lift ? 3.4 : -2.4; if (vu < tgt) v = add(v, mul(gu, (tgt - vu) * Math.min(1, 9 * DT))); h.hov -= DT * (lift ? 0.25 : 1); } // カイト：風にのって ふわっと。風がなければ ゆっくり おちるだけ
    if (grounded0) h.hov = K.HOVER;
    // 落ちる速さ
    const vu2 = dot(v, gu); if (vu2 < -K.MAXFALL && h.pound !== 1) v = add(sub(v, mul(gu, vu2)), mul(gu, -K.MAXFALL));
    // かべすべり
    if (h.wt > 0 && !grounded0 && dot(v, gu) < -4 && h.pound !== 1) v = add(sub(v, mul(gu, dot(v, gu))), mul(gu, -4));
    // ---- 動かす ----
    let windy = false;
    for (const z of L.zones) { if (z.m !== 'wind' || (z.ms && z.ms.indexOf(S.mid) < 0) || !inZone(z, h.x, S)) continue; if (z.gust && ((S.t / z.gust.T) % 1) >= z.gust.d) continue; const a = z.sw ? mul(norm(cross(z.sw, sub(h.x, z.c))), z.str || 5) : z.to ? mul(norm(sub(z.to, h.x)), z.str || 20) : z.acc; v = add(v, mul(a, DT)); if (z.drag) v = mul(v, 1 - z.drag * DT); if (a) { windy = true; S.ev.push(['wind', h.x[0], h.x[1], h.x[2]]); } }
    h.kw = windy ? 0.3 : Math.max(0, (h.kw || 0) - DT);
    let x = h.x.slice(); const mvLen = len(v) * DT, nsub = clamp(Math.ceil(mvLen / 0.3), 1, 16), hh = DT / nsub, ct = [];
    const crs = []; for (const i of S.act) { const e = L.ents[i]; if (e.k === 'crate' && !S.e[i]) crs.push({ p: S.ep[i], r: 0.7, i }); }
    const fv = grounded0 && !jumped ? gv : [0, 0, 0];
    for (let s = 0; s < nsub; s++) { x[0] += v[0] * hh; x[1] += v[1] * hh; x[2] += v[2] * hh; collide(S, x, v, fv, ct, crs); }
    // 接触の整理
    let ground = null, wall = null, ceil = false, lava = false, ice = null;
    for (const c of ct) {
      const du = dot(c.n, gu);
      if (du > 0.55) { if (!ground || du > ground.du) ground = { i: c.i, n: c.n, du }; }
      else if (du > -0.4) { wall = c; }
      else ceil = true;
      if (c.i >= 0 && SURF[L.bodies[c.i].surf] && SURF[L.bodies[c.i].surf].hurt) { if (SURF[L.bodies[c.i].surf].hot && h.pw && h.pw.k === 'frost') ice = c; else lava = true; }
    }
    if (jumped || (h.hk && dot(v, gu) > 0.5)) ground = null;
    // 地面にくっつく（なだらかに曲がった面・角をまわる）
    if (!ground && grounded0 && h.on >= 0 && !jumped && !windy && dot(v, gu) < 3) {
      const r = sdfW(S, h.on, x), gap = r[0] - HR;
      if (gap > K.SKIN && gap < 0.32) { const n = [r[1], r[2], r[3]]; x = sub(x, mul(n, gap)); if (dot(n, gu) > 0.3) ground = { i: h.on, n, du: dot(n, gu) }; }
    }
    h.x = x;
    if (ground && ground.i >= 0) {
      const landed = h.on < 0, hv = h.pound === 1; if (L.bodies[ground.i].pn != null && h.lp !== ground.i) paint(S, ground.i); h.lp = ground.i;
      if (h.on !== ground.i) { // 着地、または別の体へ：その体の速さを引く（前の体の速さは足す）
        if (h.on >= 0) v = add(v, gv); const gvl = bodyVelAt(S, ground.i, sdfW(S, ground.i, x)[4]); v = sub(v, gvl); }
      if (landed) {
        h.aj = 0; h.as = 0; h.jh = 0; h.jk = 0; if (h.ta) { h.ta = 0; h.tl = S.f; h.td = norm(sub(v, mul(gu, dot(v, gu)))); }
        const imp = h.air; if (imp > 0.15) S.ev.push(['land', x[0], x[1], x[2], imp]);
        if (hv) { h.pound = 2; h.pt = K.POUND_STUN; S.cnt.pound++; S.ev.push(['pound', x[0], x[1], x[2]]); poundHit(S); }
      }
      h.on = ground.i; h.gn = ground.n; h.air = 0;
    } else {
      if (h.on >= 0) { v = add(v, gv); } // 歩いて落ちた：勢いはそのまま
      h.on = -1; h.air += DT;
      if (ground && ground.i < 0) { h.cy = K.COYOTE; h.air = 0; h.aj = 0; h.as = 0; h.jk = 0; if (h.ta) { h.ta = 0; h.tl = S.f; h.td = norm(sub(v, mul(gu, dot(v, gu)))); } }
      if (h.pound === 1 && ct.length && !ground) h.pound = 0; // かべにあたった
    }
    if (ceil && dot(v, gu) > 0) v = sub(v, mul(gu, dot(v, gu)));
    if (wall && !ground) { h.wn = wall.n; h.wt = K.WALL_T; }
    h.v = v; h.sp = len(v);
    h.hov = h.on >= 0 ? K.HOVER : h.hov;
    if (ice) { h.ic = 1; freeze(S, ice); } else if (h.on >= 0) { h.ic = 0; h.mt = 0; }
    if (lava && h.inv <= 0) { hurt(S, null, true); h.v = add(h.v, mul(gu, 9)); }
    // 何かに当たる・ひろう
    pickups(S);
    { S.gate = -1; for (const i of S.act) { const e = L.ents[i]; if (e.k === 'gate' && h.on >= 0 && len(sub(h.x, S.ep[i])) < 2.4) { S.gate = i; break; } } }
    if (h.spin > 0) spinHit(S);
    if (S.rule && S.rule.shades) shades(S);
    if (S.g) GM.step(S, hypotD(sx, sy), { bt, d: dirW });
    if (S.boss) bossStep(S);
    // 空に出てしまった
    { const dd = nearestD(S, h.x); if (dd > K.VOID) voidOut(S); }
    camStep(S, inp, mag2);
    return S;
  }
  // しおの みちひき：S.td（めざす たかさ 0/1）へ S.tv が ゆっくり ちかづく。b.fl の 体は いっしょに うきしずみ。おそい時間（S.sl）の あいだは 世界の 時計だけ ゆっくり
  const SLOW = 0.24, rate = S => (S.sl > 0 ? SLOW : 1);
  const floatXf = (S, b, f) => { const k = (S.tv && S.tv[b.fl.g]) || 0; return { p: add(f.p, mul(b.fl.d, k)), R: f.R }; };
  function moveBodies(S) {
    if (S.td) for (const g in S.td) { const v = (S.tv[g] || 0), d = S.td[g] - v; S.tv[g] = Math.abs(d) < DT / 2.4 ? S.td[g] : v + Math.sign(d) * DT / 2.4; }
    if (S.g) GM.values(S);
    for (let i = 0; i < S.L.bodies.length; i++) { const b = S.L.bodies[i]; S.xp[i] = S.xf[i]; if (b.gw || b.roll || b.mg) S.xf[i] = GM.xf(S, b, xfAt(b, S.t + DT * rate(S))); else if (b.fl) S.xf[i] = floatXf(S, b, xfAt(b, S.t + DT * rate(S))); else S.xf[i] = b.mv.length ? xfAt(b, S.t + DT * rate(S)) : S.xf[i]; }
  }
  function nearestD(S, x) { let d = 1e9; for (let i = 0; i < S.L.bodies.length; i++) { if (!bAct(S, i)) continue; const f = S.xf[i], b = S.L.bodies[i]; const c = len(sub(x, f.p)) - b.br; if (c > d + 60) continue; const r = sdfW(S, i, x)[0]; if (r < d) d = r; } return d; }
  function voidOut(S) {
    const h = S.h; S.ev.push(['void', h.x[0], h.x[1], h.x[2]]);
    if (!S.as.nofall && !S.L.missions[S.run].soft) /* soft：はじめの 銀河は、おちても ハートは へらない */ { h.hp -= 1 + (S.dif >= 3 ? 9 : 0); S.cnt.hurt++; }
    if (h.hp <= 0) { h.hp = S.hpMax; S.cnt.die++; if (S.cnt.die >= S.lives) { finish(S, false, 'ko'); return; } }
    respawn(S);
  }
  // 打ち上げ（星・大砲・パイプ）
  function startLaunch(S, i) {
    const e = S.L.ents[i], h = S.h, p0 = S.ep[i], up = entUp(S, i);
    let tp = e.to.p; if (e.to.b != null) tp = e.to.b;
    h.lau = { i, t: 0, p0: p0.slice(), u: up.slice(), T: e.T || 1.4, pre: e.mode === 'cannon' ? 0.55 : e.mode === 'pipe' ? 0.25 : 0.12, arc: e.arc == null ? 7 : e.arc, last: p0.slice() };
    if (e.tos) h.lau.to = e.tos[GM.aim(S, e)]; // 行き先が じゅんばんに かわる はっしゃ星
    h.x = p0.slice(); h.v = [0, 0, 0]; h.on = -1; noTrick(h); h.pound = 0; h.spin = 0; h.lcd = 1.0; if (h.car) dropNut(S); if (S.rule) S.trail = []; h.hk = 0; h.lp = -1; if (e.lane) { h.pw = null; S.fs = 0; } S.cnt.launch++; S.ev.push(['launch', p0[0], p0[1], p0[2], e.mode === 'cannon' ? 1 : e.mode === 'pipe' ? 2 : 0]);
  }
  function launchTarget(S, e) { if (e.to.b != null) return bodyAt(S, e.to.b, e.to.l); return e.to.p; }
  function launchStep(S, lau) {
    const h = S.h, e = S.L.ents[lau.i]; lau.t += DT; h.inv = Math.max(h.inv, 0.2);
    const sRaw = (lau.t - lau.pre) / lau.T, s = clamp(sRaw, 0, 1);
    if (sRaw < 0) { h.x = lau.p0.slice(); h.v = [0, 0, 0]; h.vis = e.mode === 'pipe' ? 0 : 1; return; }
    const tp = launchTarget(S, lau.to ? lau : e), ease = s * s * (3 - 2 * s), np = add(add(lau.p0, mul(sub(tp, lau.p0), ease)), mul(lau.u, lau.arc * 4 * s * (1 - s)));
    h.v = mul(sub(np, h.x), 1 / DT); h.x = np; h.vis = 1; h.on = -1;
    const g = gravAt(S, h.x, h.gb); h.gb = g.i; if (g.up) h.up = slerpN(h.up, g.up, 1 - expD(-8 * DT));
    if (s >= 1) { h.lau = null; h.lcd = 0.8; h.v = mul(h.v, 0.6); h.inv = Math.max(h.inv, 0.5); }
  }
  function spinHit(S) {
    const h = S.h, L = S.L;
    const fire = h.pw && h.pw.k === 'fire', R0 = K.SPIN_R * (fire ? 1.6 : 1);
    for (const i of S.act) {
      const e = L.ents[i]; if (S.e[i]) continue; if ((e.req && !S.flag[e.req]) || (e.until && S.flag[e.until])) continue;
      if (e.k === 'drift' && !e.shot && S.ep[i] && len(sub(S.ep[i], h.x)) < R0 + 0.3) { S.e[i] = 1; S.cnt.kill++; S.cnt.coin++; S.ev.push(['kill', S.ep[i][0], S.ep[i][1], S.ep[i][2], 0]); continue; }
      if (e.k === 'ball' && S.bl && S.bl[i]) { const b = S.bl[i], dx = b.p[0] - h.x[0], dz = b.p[2] - h.x[2], dd = Math.hypot(dx, dz); if (dd < R0 + 0.6 && dd > 1e-3 && Math.hypot(b.v[0], b.v[1]) < 6) { b.v = [dx / dd * 13, dz / dd * 13]; S.ev.push(['jump', b.p[0], b.p[1], b.p[2], 1]); } continue; }
      if (e.k === 'valve' && !(S.vl > S.f) && len(sub(S.ep[i], h.x)) < R0 + 0.7) { S.vl = S.f + 50; if (!S.td) { S.td = {}; S.tv = {}; } S.td[e.grp] = S.td[e.grp] ? 0 : 1; S.ev.push(['valve', S.ep[i][0], S.ep[i][1], S.ep[i][2], S.td[e.grp]]); continue; }
      if ((e.k === 'walker' || e.k === 'crate') && foeOn(S, e) && !e.bnc) { const p = S.ep[i]; if (len(sub(p, h.x)) < R0 + (e.k === 'crate' ? 0.5 : 0.2)) hitEnt(S, i, 'spin'); }
      else if (e.k === 'spike' && fire && S.ep[i] && len(sub(S.ep[i], h.x)) < R0 + 0.4) { S.e[i] = 1; S.ev.push(['melt', S.ep[i][0], S.ep[i][1], S.ep[i][2]]); }
    }
    if (S.boss && S.boss.st === 'stun') { const bp = bossPos(S); if (len(sub(bp, h.x)) < R0 + 1.6) bossHit(S); }
  }
  function poundHit(S) {
    const h = S.h, L = S.L; if (S.g) GM.pound(S);
    for (const i of S.act) { const e = L.ents[i]; if (S.e[i]) continue; if ((e.k === 'walker' || e.k === 'crate') && foeOn(S, e) && !e.bnc) { if (len(sub(S.ep[i], h.x)) < K.POUND_R) hitEnt(S, i, 'pound'); } }
    if (S.boss && S.boss.st === 'stun') { const bp = bossPos(S); if (len(sub(bp, h.x)) < K.POUND_R + 1.6) bossHit(S); }
  }
  // arm：ふつうの スピンでは たおせない てき。throw なげた実・back うしろから・cold こおり・lit あかり・drop おとす
  const airOf = (S, e) => (e.hop ? e.hop.h * Math.abs(sinD(Math.PI * S.t * S.wk / e.hop.T + (e.ph || 0))) : 0);
  function resist(S, i, e, how) {
    const h = S.h; if (e.arm === how) return false; if (e.arm === 'cold') return !(how === 'spin' && h.pw && h.pw.k === 'frost');
    if (e.arm === 'hop') return !(how === 'throw' || airOf(S, e) > 0.55); // おけの カエル：地めんに いる あいだは おけに かくれる。はねた ところを ねらう
    if (e.arm === 'back') { if (how === 'throw') return false; if (how !== 'spin' && how !== 'pound') return true; const d = sub(h.x, S.ep[i]), f = foeFw(S, i); if (dot(norm(d), f) < 0.15) return false; if (!(h.gk > S.t)) { h.gk = S.t + 0.4; const u = h.up, t = projT(d, u); h.v = add(mul(t, 9), mul(u, 3)); h.on = -1; } return true; }
    return true;
  }
  function hitEnt(S, i, how) {
    const e = S.L.ents[i], p = S.ep[i]; if (e.arm && resist(S, i, e, how)) { S.ev.push(['clang', p[0], p[1], p[2]]); return false; } if (e.iron && how !== 'roll') { S.ev.push(['clang', p[0], p[1], p[2]]); return; } S.e[i] = 1;
    if (e.k === 'walker') { if (e.kg) { if (!S.fc) S.fc = {}; S.fc[e.kg] = (S.fc[e.kg] || 0) + 1; if (S.fc[e.kg] >= e.gn) { S.flag['sw' + e.kg] = 1; S.ev.push(['banner', 'foes']); } } S.cnt.kill++; S.cnt.coin += 1; S.ev.push(['kill', p[0], p[1], p[2], how === 'stomp' ? 1 : 0]); }
    else if (e.k === 'crate') {
      S.ev.push(['crate', p[0], p[1], p[2]]);
      if (e.drop === 'heart') { S.h.hp = Math.min(S.hpMax, S.h.hp + 1); S.ev.push(['heart', p[0], p[1], p[2]]); }
      else if (e.drop === 'kite' || e.drop === 'jelly' || e.drop === 'dash' || e.drop === 'skate' || e.drop === 'fire' || e.drop === 'shield' || e.drop === 'drill' || e.drop === 'magnet') { givePower(S, e.drop, p); if (!S.nt) S.nt = {}; S.nt[i] = 24; } // 力の 木ばこは 24びょうで もどる（つかいきっても 先へ すすめる）
      else { S.cnt.coin += 3; S.ev.push(['coin', p[0], p[1], p[2]]); }
    }
  }
  function givePower(S, k, p) { if (S.h.car) dropNut(S); const ck = 'p' + k.slice(0, 2); S.cnt[ck] = (S.cnt[ck] || 0) + 1; S.h.pw = { k, t: k === 'glow' ? 13 : k === 'frost' ? 24 : k === 'wet' ? 600 : K.POWER_T }; S.h.hov = K.HOVER; S.h.aj = 0; S.ev.push(['power', p[0], p[1], p[2], k]); }
  function pickups(S) {
    const h = S.h, L = S.L;
    for (const i of S.act) {
      if (S.e[i]) continue; const e = L.ents[i]; if ((e.req && !S.flag[e.req]) || (e.until && S.flag[e.until])) continue;
      const p = S.ep[i]; if (!p) continue; const d = len(sub(p, h.x));
      switch (e.k) {
        case 'coin': if (d < (e.rad || 1.15) * DIF.pick[S.dif] + magR(S)) { S.e[i] = 1; S.cnt.coin++; S.ev.push(['coin', p[0], p[1], p[2]]); if (S.rule && S.rule.coins) { S.cnt.pk = (S.cnt.pk || 0) + 1; if (S.cnt.pk >= S.rule.coins) finish(S, true, 'sweep'); } } break;
        case 'nut': if (d < 1.4 && !h.car && !h.lau && !(h.ncd > S.t) && h.spin <= 0) { h.car = i + 1; S.e[i] = 1; S.ev.push(['grab', p[0], p[1], p[2]]); } break;
        case 'bask': if (d < 2.4 && h.car && !S.flag['sw' + e.grp]) { const j = h.car - 1; h.car = 0; h.ncd = S.t + 0.4; S.fc[e.grp] = (S.fc[e.grp] || 0) + 1; S.cnt.coin += 3; if (!L.ents[j].one) { if (!S.nt) S.nt = {}; S.nt[j] = 1.2; } S.ev.push(['orb', p[0], p[1], p[2]]); if (S.fc[e.grp] >= e.gn) { S.flag['sw' + e.grp] = 1; S.ev.push(['banner', 'basket']); } } break;
        case 'garrow': if (d < 1.5 && h.on >= 0 && h.lcd <= 0 && dot(roomDir(S, e.grp), e.to3) < 0.9) { if (!S.gd) S.gd = {}; S.gd[e.grp] = e.to3.slice(); h.lcd = 0.5; h.on = -1; if (e.calm) h.v = mul(h.v, 0.3); S.flag['gd' + e.grp] = 1; if (e.fl) S.flag[e.fl] = 1; S.ev.push(['grav', p[0], p[1], p[2]]); } break;
        case 'spotsw': if (!S.sp) S.sp = {}; if (d < 1.4 && !(S.sp[i] > 0)) { S.sp[i] = SPOT_ON + SPOT_CD; S.ev.push(['switch', p[0], p[1], p[2]]); } break;
        case 'crystal': if (d < 1.3 * DIF.pick[S.dif] + magR(S)) { S.e[i] = 1; S.cnt.crystal++; S.cnt.coin += 5; S.ev.push(['crystal', p[0], p[1], p[2]]); } break;
        case 'heart': if (d < 1.3) { S.e[i] = 1; h.hp = Math.min(S.hpMax, h.hp + 1); S.ev.push(['heart', p[0], p[1], p[2]]); } break;
        case 'orb': if (d < (e.rad || 1.5) * DIF.pick[S.dif] + magR(S)) { S.e[i] = 1; S.cnt.orb++; S.ev.push(['orb', p[0], p[1], p[2]]); if (S.cnt.orb >= S.need.orb) { S.flag.orbs = 1; S.ev.push(['banner', 'orbs']); } } break;
        case 'lumi': if (d < 1.5 * DIF.pick[S.dif] + magR(S)) { S.e[i] = 1; S.cnt.lumi++; S.lumi |= 1 << (e.n2 || 0); S.flag['lumi' + (e.n2 || 0)] = 1; S.ev.push(['lumi', p[0], p[1], p[2], e.n2 || 0]); const m = L.missions[S.mid]; if (m.kind === 'hunt' && S.cnt.lumi >= (m.lumi || 3)) finish(S, true, 'lumi'); } break;
        case 'crate': if (h.pw && h.pw.k === 'drill' && d < 1.55) hitEnt(S, i, 'roll'); else if (h.dsh > 0 && d < 1.55) hitEnt(S, i, 'dash'); break;
        case 'slowb': if (d < 1.6 && !(S.sl > (e.dur || 7) - 1.5)) { S.sl = e.dur || 7; S.ev.push(['slow', p[0], p[1], p[2]]); } break;
        case 'cue': if (d < 1.5 && h.on === e.bi) { if (!S.cue) S.cue = {}; if (S.cue[e.grp] !== e.cue) { S.cue[e.grp] = e.cue; S.ev.push(['switch', p[0], p[1], p[2]]); } } break;
        case 'switch': if (d < 1.4 && S.lit.indexOf(i) < 0) { S.lit.push(i); S.flag['sw' + (e.n2 || 0)] = 1; S.ev.push(['switch', p[0], p[1], p[2]]); } break;
        case 'lantern': if (d < 1.7 && S.lit.indexOf(i) < 0) { S.lit.push(i); S.ev.push(['lantern', p[0], p[1], p[2]]); const gp = e.grp || ''; let nl = 0; for (const j of S.lit) if ((L.ents[j].grp || '') === gp) nl++; if (nl >= S.lg[gp]) { S.flag['lanterns' + gp] = 1; S.flag.lanterns = S.flag.lanterns || (S.lit.length >= S.need.lan ? 1 : 0); S.ev.push(['banner', 'lanterns']); } } break;
        case 'power': if (e.type === 'wet' && h.pw && h.pw.k === 'wet') break; if (d < (e.rad || 1.5)) { S.e[i] = 1; givePower(S, e.type, p); if (e.re) { if (!S.nt) S.nt = {}; S.nt[i] = e.re; } } break;
        case 'cp': if (DIF.cp[S.dif] && d < 1.8 && S.cp !== i) { S.cp = i; S.ev.push(['cp', p[0], p[1], p[2]]); } break;
        case 'shard': if (d < 1.7) { S.e[i] = 1; S.ev.push(['shard', p[0], p[1], p[2]]); const m = L.missions[S.mid]; if (e.alt) S.alt = e.alt; if (m.kind !== 'hunt' && (e.alt || !m.shard || m.shard === e.id)) finish(S, true, 'shard'); } break;
        case 'launch': if (d < DIF.launchR[S.dif] && !h.lau && h.lcd <= 0 && S.h.dead === 0) startLaunch(S, i); break;
        case 'pad': if (d < 1.4 && h.lcd <= 0) { const up = entUp(S, i), v = h.v; h.v = add(sub(v, mul(up, dot(v, up))), mul(up, e.power || 20)); h.on = -1; h.lcd = 0.3; h.jh = 0; noTrick(h); S.ev.push(['pad', p[0], p[1], p[2]]); } break;
        case 'tog': { const key = e.grp + ':' + e.idx, inside = d < 1.3 && h.on >= 0; if (inside && !S.tin[key]) { S.tin[key] = 1; S.ev.push(['plate', p[0], p[1], p[2]]);
            if (e.tap != null) { S.sT[e.tap] = S.t; S.ev.push(['coin', p[0], p[1], p[2]]); S.tg[key] = 1; }
            else if (e.code) { const buf = S.cd[e.grp] = (S.cd[e.grp] || []).concat([e.idx]); if (buf.length >= 3) { let hit = 0, blow = 0; for (let a = 0; a < 3; a++) { if (buf[a] === e.code[a]) hit++; else if (e.code.indexOf(buf[a]) >= 0) blow++; } S.fb[e.grp] = [hit, blow]; S.cd[e.grp] = []; if (hit === 3) S.flag['sw' + e.grp] = 1; else S.ev.push(['wrong', p[0], p[1], p[2]]); } }
            else if (e.odd != null) { if (e.odd) { S.flag['sw' + e.grp] = 1; S.tg[key] = 1; } else S.ev.push(['wrong', p[0], p[1], p[2]]); }
            else if (e.ans != null) { if (e.ans) { S.flag['sw' + e.grp] = 1; S.tg[key] = 1; } else S.ev.push(['wrong', p[0], p[1], p[2]]); }
            else if (e.seq) { const want = (S.sq[e.grp] || 0) + 1; if (want > e.gn) { /* かんせい ずみ */ } else if (e.idx === want) { S.sq[e.grp] = want; S.tg[key] = 1; if (want >= e.gn) S.flag['sw' + e.grp] = 1; } else { S.sq[e.grp] = 0; for (let j = 1; j <= e.gn; j++) S.tg[e.grp + ':' + j] = 0; S.flag['sw' + e.grp] = 0; S.ev.push(['wrong', p[0], p[1], p[2]]); } }
            else { for (const j of e.flips || [e.idx]) S.tg[e.grp + ':' + j] = S.tg[e.grp + ':' + j] ? 0 : 1; let all = 1; for (let j = 0; j < e.gn; j++) if (!S.tg[e.grp + ':' + j]) all = 0; S.flag['sw' + e.grp] = all; } } else if (!inside) S.tin[key] = 0; } break;
        case 'fish': if (h.spin > 0 && d < 2.8) { S.e[i] = 1; S.cnt.coin += 2; S.fc[e.grp] = (S.fc[e.grp] || 0) + 1; S.ev.push(['coin', p[0], p[1], p[2]]); if (S.fc[e.grp] >= e.gn) S.flag['sw' + e.grp] = 1; } break;
        case 'drift': if (!S.e[i] && d < (e.shot ? 0.9 : 1.1)) hurt(S, p); break;
        case 'park': { const spd = len(h.v), ok = d < 1.2 && spd < 0.7 && h.on >= 0; S.pk[i] = ok ? (S.pk[i] || 0) + DT : 0; if (S.pk[i] > (e.hold || 1.0) && !S.flag['sw' + e.grp]) { S.flag['sw' + e.grp] = 1; S.ev.push(['cp', p[0], p[1], p[2]]); } } break;
        case 'chaser': if ((S.trail || []).length > (e.delay || 130) && (!e.act || len(sub(h.x, e.act.c)) < e.act.r) && d < 1.3) hurt(S, p); break;
        case 'spike': if (foeOn(S, e) && d < 0.95 + DIF.sp[S.dif]) hurt(S, p, true); break;
        case 'walker': if (foeOn(S, e) && d < K.ENEMY_R + 0.2 + DIF.er[S.dif]) {
          const up = h.up, rel = dot(sub(h.x, p), up), vu = dot(h.v, up);
          if (e.arm && !(e.arm === 'back' && rel > 0.45 && vu < -1)) { if (e.arm === 'lit' || e.arm === 'throw' || !(h.spin > 0 || h.pound === 1)) { if (!(e.arm === 'lit' && inBeam(S, p, 0))) hurt(S, p); } else if (h.spin <= 0) hitEnt(S, i, 'pound'); break; }
          if (e.arm === 'back') { h.v = add(sub(h.v, mul(up, vu)), mul(up, 9)); noTrick(h); h.on = -1; S.ev.push(['clang', p[0], p[1], p[2]]); break; }
          if (e.bnc && rel > 0.45 && vu < -1) { h.v = add(sub(h.v, mul(up, vu)), mul(up, (S.pb & B.J) ? 19 : 15)); noTrick(h); h.on = -1; h.aj = 0; h.as = 0; h.lcd = Math.max(h.lcd, 0.05); S.ev.push(['jump', p[0], p[1], p[2], 1]); break; }
          if (h.spin > 0 || h.pound === 1 || (h.pw && h.pw.k === 'drill') || h.dsh > 0) hitEnt(S, i, h.spin > 0 ? 'spin' : h.dsh > 0 ? 'dash' : 'pound');
          else if (rel > 0.45 && vu < -1) { hitEnt(S, i, 'stomp'); S.cnt.stomp++; h.v = add(sub(h.v, mul(up, vu)), mul(up, (S.pb & B.J) ? 11 : 8)); noTrick(h); h.on = -1; h.aj = 0; h.as = 0; }
          else hurt(S, p);
        } break;
        default: break;
      }
    }
  }
  // ---------- もつ・なげる・こおらせる・てらす・じゅうりょくを えらぶ（2ばんめの うみの 銀河） ----------
  const ember = S => (S.g && S.g.z ? S.g.z.em || 0 : 0);
  function dropNut(S) { const h = S.h; if (!h.car) return; if (!S.nt) S.nt = {}; S.nt[h.car - 1] = 0.9; h.car = 0; h.ncd = S.t + 0.5; }
  // なげる：前（45度くらい）に ねらえる ものが あれば そこへ。なければ 前へ 山なり
  function throwNut(S, up) {
    if (S.L.ents[S.h.car - 1].wat) { GM.pour(S); return; } // 水玉は 前の ようがんへ（magma.js）
    const h = S.h, i = h.car - 1, p = add(add(h.x, mul(up, 1.0)), mul(h.fw, 0.6)); let bt = null, bs = 1e9, bj = -1;
    const tr = (q, w, j) => { const d = sub(q, p), l = len(d); if (l > 24 || l < 0.5) return; const c = dot(norm(projT(d, up)), h.fw); if (c < 0.72 && l > 3) return; const s = l * (1.6 - c) * w; if (s < bs) { bs = s; bt = q; bj = j == null ? -1 : j; } };
    for (const j of S.act) { const e = S.L.ents[j]; if (S.e[j] || !S.ep[j] || (e.req && !S.flag[e.req])) continue; if (e.k === 'tgt') tr(S.ep[j], 1); else if (e.k === 'walker' && foeOn(S, e)) tr(add(S.ep[j], mul(entUp(S, j), 0.3)), e.arm === 'throw' ? 0.8 : 1.3, j); }
    if (S.boss && S.boss.ar > 0 && S.boss.st !== 'dead' && S.boss.st !== 'gone') tr(bossPos(S), 0.7);
    if (bt && bj >= 0) { const t0 = S.t, c0 = S.ep[bj]; S.t = t0 + Math.min(1.2, len(sub(bt, p)) / 19) * rate(S); const c1 = entPos(S, bj); S.t = t0; const m = sub(c1, c0); if (len(m) < 9) bt = add(bt, m); } // あるいている てきは、とどく ころの 場所を ねらう
    const G = 22; let v; if (bt) { const d = sub(bt, p), T = Math.max(0.22, len(d) / 19); v = add(mul(d, 1 / T), mul(up, 0.5 * G * T)); } else v = add(mul(h.fw, 14), mul(up, 6));
    if (!S.pr) S.pr = []; S.pr.push({ k: 'nut', i, p, v, u: up.slice(), t: 0 }); h.car = 0; h.ncd = S.t + 0.35; S.cnt.thr = (S.cnt.thr || 0) + 1; S.ev.push(['throw', p[0], p[1], p[2]]);
  }
  function freeze(S, c) { // あつい湯の 上を 歩くと、足もとが すこしの あいだ こおる。とまっていると とける
    const h = S.h; if (!S.ice) S.ice = []; const p = sub(h.x, mul(c.n, HR)), l = S.ice[S.ice.length - 1]; if (!l || len(sub(l.p, p)) > 1.0 || S.t - l.t > 1.6) { S.ice.push({ p, n: c.n.slice(), t: S.t }); if (S.ice.length > 40) S.ice.shift(); }
    if (len(h.v) < 1.4) { h.mt = (h.mt || 0) + DT; if (h.mt > 1.5) { h.mt = 0; h.pw = null; h.burn = 1; } } else h.mt = 0;
  }
  function props(S) {
    const L = S.L, h = S.h;
    if (S.nt) for (const k in S.nt) { S.nt[k] -= DT; if (S.nt[k] <= 0) { delete S.nt[k]; S.e[k] = 0; S.ep[k] = entPos(S, +k); } }
    if (S.sp) for (const k in S.sp) S.sp[k] = Math.max(0, S.sp[k] - DT);
    if (S.ice) while (S.ice.length && S.t - S.ice[0].t > 4) S.ice.shift();
    if (S.pr) { for (let q = S.pr.length - 1; q >= 0; q--) { const o = S.pr[q]; let end = false; o.t += DT; o.v = add(o.v, mul(o.u, -(o.k === 'nut' ? 22 : 16) * DT)); o.p = add(o.p, mul(o.v, DT));
      if (o.k === 'bur') { if (len(sub(o.p, h.x)) < 1.15) { hurt(S, o.p); end = true; } }
      else {
        for (const j of S.act) { const e = L.ents[j]; if (S.e[j] || !S.ep[j] || (e.req && !S.flag[e.req])) continue; const d = len(sub(S.ep[j], o.p));
          if (e.k === 'tgt' && d < (e.r || 1.5)) { S.e[j] = 1; S.fc[e.grp] = (S.fc[e.grp] || 0) + 1; S.cnt.coin += 2; S.ev.push(['bell', o.p[0], o.p[1], o.p[2]]); if (S.fc[e.grp] >= e.gn) { S.flag['sw' + e.grp] = 1; S.ev.push(['banner', 'bells']); } end = true; break; }
          if (e.k === 'walker' && d < 1.7 && foeOn(S, e)) { hitEnt(S, j, 'throw'); end = true; break; } }
        const bo = S.boss; if (!end && bo && bo.ar > 0 && bo.st !== 'dead' && bo.st !== 'gone' && bo.st !== 'hurt' && len(sub(bossPos(S), o.p)) < 2.5) { bo.ar--; bo.flash = 0.4; end = true; S.ev.push(['crack', o.p[0], o.p[1], o.p[2]]); if (!bo.ar) { bo.st = 'stun'; bo.t = Math.max(3, (L.ents[bo.i].stun || 5) * DIF.stun[S.dif]); bo.ring = -1; bo.off = 0; } }
      }
      if (!end && (o.t > 4 || (o.t > 0.1 && nearestD(S, o.p) < 0.25))) end = true;
      if (end) { S.ev.push(['pop', o.p[0], o.p[1], o.p[2]]); if (o.k === 'nut') { if (!S.nt) S.nt = {}; S.nt[o.i] = 1.1; } S.pr.splice(q, 1); } } }
    if (S.gd || S.tb) for (const i of S.act) { const e = L.ents[i]; if (!e.room || e.k !== 'walker' || S.e[i]) continue; if (!S.tb) S.tb = {}; const dr = roomDir(S, e.room); let o = S.tb[i]; if (!o) o = S.tb[i] = { p: S.ep[i].slice(), v: 0, d: [0, -1, 0], f: 0 };
      if (dot(o.d, dr) < 0.9) { o.d = dr.slice(); o.v = 0; o.f = 0; o.go = 1; } if (o.go) { o.v = Math.min(22, o.v + 20 * DT); const z = e.box, m = o.v * DT, n = add(o.p, mul(dr, m)); let hit = false; for (let a = 0; a < 3; a++) { const lo = z[a] - z[a + 3], hi = z[a] + z[a + 3]; if (n[a] < lo) { n[a] = lo; if (dr[a] < 0) hit = true; } if (n[a] > hi) { n[a] = hi; if (dr[a] > 0) hit = true; } } o.f += m; o.p = n; S.ep[i] = n; if (hit) { o.go = 0; if (o.f > 4) hitEnt(S, i, 'drop'); } } }
  }
  function shades(S) { const h = S.h, tr = S.trail; if (h.lau || h.dead || !tr) return; for (let k = 0; k < S.rule.shades; k++) { const d = 100 + 80 * k; if (tr.length > d && len(sub(tr[tr.length - 1 - d], h.x)) < 0.95) hurt(S, tr[tr.length - 1 - d]); } }
  // みかづきの つり手：スピンを おしている あいだ、スカーフで ひっぱられる。はなすと いきおいの まま とぶ（スティックの むきへ すこし おす）
  const HKR = 17;
  function hookPick(S, up, dir) {
    const h = S.h; let b = 0, bs = 1e9; const f = len(dir) > 0.3 ? norm(projT(dir, up)) : norm(projT(S.cam.fw, up));
    const tr = (id, p) => { const d = sub(p, h.x), l = len(d); if (l > HKR || l < 2.0) return; const t = sub(d, mul(up, dot(d, up))), c = len(t) > 1.2 ? dot(norm(t), f) : 0.6; if (c < 0.1) return; const s = l * (2.1 - c); if (s < bs) { bs = s; b = id; } };
    for (const i of S.act) { const e = S.L.ents[i]; if (e.k === 'hook' && !S.e[i] && !(e.req && !S.flag[e.req])) tr(i + 1, S.ep[i]); }
    if (S.boss && L_(S).bk === 'moth' && S.boss.st === 'aim') tr(-1, bossPos(S)); return b;
  }
  function hookStep(S, v, up, dir, sp, held) {
    const h = S.h;
    if (!h.hk) { if (!sp || (h.hkc || 0) > S.f) return v; const k = hookPick(S, up, dir); if (!k) return v; h.hk = k; h.hkf = S.f; if (h.on >= 0 && k > 0) v = add(v, mul(up, 7)); h.on = -1; h.cy = 0; h.pound = 0; h.as = 0; h.aj = 0; h.hkt = 0; S.ev.push(['hook', h.x[0], h.x[1], h.x[2]]); S.cnt.hook = (S.cnt.hook || 0) + 1; }
    const p = h.hk > 0 ? S.ep[h.hk - 1] : bossPos(S), d = p ? sub(p, h.x) : [0, 0, 0], l = len(d); h.hkt += DT; h.hkf = S.f;
    if (h.hk < 0) { const bo = S.boss; if (!held || bo.st !== 'aim') { h.hk = 0; h.hkc = S.f + 6; return v; } bo.pull = (bo.pull || 0) + DT; return mul(v, 1 - 6 * DT); } // ボスは こちらが ひっぱりおろす
    if (!held || !p || h.dead) { h.hk = 0; h.hkc = S.f + 6; const n = l < 2.6 ? add(mul(dir, 9), mul(up, 8.5)) : add(mul(v, 0.85), mul(up, 2.5)); S.ev.push(['jump', h.x[0], h.x[1], h.x[2], 1]); return n; }
    const want = l < 1.7 ? mul(d, 5) : mul(norm(d), Math.min(17, 5 + 26 * h.hkt)), k = 1 - expD(-(l < 1.7 ? 14 : 9) * DT); return add(v, mul(sub(want, v), k));
  }
  // ひとふでがき：ゆかを ふむと 色が つく。もういちど ふむと きえる。ぜんぶ ぬれたら 道が ひらく
  function paint(S, i) { const b = S.L.bodies[i], h = S.h; if (b.pn == null || S.flag['sw' + b.pn]) return; if (!S.pn) S.pn = {}; const p = h.x; if (S.pn[i]) { S.pn[i] = 0; S.ev.push(['wrong', p[0], p[1], p[2]]); return; } S.pn[i] = 1; S.ev.push(['paint', p[0], p[1], p[2]]); let n = 0; for (const k in S.pn) if (S.pn[k] && S.L.bodies[k].pn === b.pn) n++; if (n >= b.gn) { S.flag['sw' + b.pn] = 1; S.ev.push(['banner', 'paint']); } }
  function unpaint(S) { if (S.pn) for (const k in S.pn) if (!S.flag['sw' + S.L.bodies[k].pn]) S.pn[k] = 0; }
  // ---------- ボス：グツグツおうさま ----------
  function bossHit(S) {
    const bo = S.boss; if (bo.st !== 'stun') return; { const be = L_(S); if (be.needLit && !S.flag['lanterns' + be.needLit]) { const p0 = bossPos(S); S.ev.push(['clang', p0[0], p0[1], p0[2]]); return; } } bo.hp--; { const ph = bo.hp0 - bo.hp + 1; S.flag['ph' + ph] = 1; S.flag['ph' + (ph - 1)] = 0; if (bo.hp > 0) S.ev.push(['phase', ph]); } bo.flash = 0.7; bo.st = bo.hp <= 0 ? 'dead' : 'hurt'; bo.t = bo.hp <= 0 ? 2.2 : 0.9; S.cnt.hit++; { const be = S.L.ents[bo.i]; if (be.snuff && bo.hp > 0) { S.flag['lanterns' + be.needLit] = 0; S.lit = S.lit.filter(k => S.L.ents[k].grp !== be.needLit); S.ev.push(['snuff']); } }
    const p = bossPos(S); S.ev.push([bo.hp <= 0 ? 'boom' : 'bosshit', p[0], p[1], p[2]]);
    setPhase(S); if (bo.hp > 0 && L_(S).armor) bo.ar = L_(S).armor + ((S.L.ents[bo.i].phs ? bo.hp === 1 : bo.hp0 - bo.hp > 1) ? 1 : 0); if (bo.hp <= 0) { const q = S.bq ? S.bq.indexOf(bo.i) : -1; if (q >= 0) S.flag['bq' + q] = 1; if (q < 0 || q === S.bq.length - 1) { S.flag.boss = 1; S.ev.push(['banner', 'boss']); } }
  }
  // phs：あてた かずで きまりが かわる ボス。つなげて たたかう ときは bq の じゅん
  // まうらから くいで つつく：dv の 近くに いたら 目を まわす
  function jab(S, dv, r) { const bo = S.boss; if (bo.st === 'stun' || bo.st === 'hurt' || bo.st === 'dead' || bo.st === 'gone' || bo.st === 'jump') return; const p = bossPos(S); if (geod(norm(bo.d), dv) > r) { S.ev.push(['miss', p[0], p[1], p[2]]); return; } const e = S.L.ents[bo.i], nd = e.layers ? e.layers[Math.min(e.layers.length - 1, (e.hp || 3) - bo.hp)] : 1; bo.jb = (bo.jb || 0) + 1; if (bo.jb < nd) { bo.st = 'walk'; bo.t = 1.1; bo.ring = -1; S.ev.push(['crack', p[0], p[1], p[2]]); return; } bo.jb = 0; /* トゲの かさなり：なんまいか はがすと 目を まわす */ bo.st = 'stun'; bo.t = Math.max(3, (L_(S).stun || 5) * DIF.stun[S.dif]); bo.ring = -1; if (!e.fly) bo.off = 0; S.ev.push(['flashlit', p[0], p[1], p[2]]); }
  function L_(S) { const e = S.L.ents[S.boss.i]; if (!e.phs) return e; const k = Math.min(e.phs.length - 1, S.boss.pk || 0); if (!S.L.pc) S.L.pc = {}; const id = S.boss.i + ':' + k; return S.L.pc[id] || (S.L.pc[id] = Object.assign({}, e, e.phs[k])); }
  function setPhase(S) { const bo = S.boss, e = S.L.ents[bo.i]; if (!e.phs) return; const n = e.phs.length; let k = 0, c = 0; for (let q = 0; q < n; q++) { c += e.phs[q].hits || 1; if (bo.hp0 - bo.hp >= c) k = q + 1; } bo.pk = Math.min(k, n - 1); for (let q = 0; q < n; q++) S.flag['bp' + q] = q === bo.pk ? 1 : 0; const f = L_(S); bo.ar = f.armor || 0; }
  function mkBoss(S, bs) { const L = S.L, e = L.ents[bs], dif = S.dif; S.boss = { i: bs, hp: (e.hp || 3) + (e.bq == null ? DIF.bhp[dif] : 0), hp0: (e.hp || 3) + (e.bq == null ? DIF.bhp[dif] : 0), xh: e.bq == null ? DIF.bhp[dif] : 0, st: 'walk', t: 2, d: norm(e.l), tg: norm(e.l), ring: -1, rt: 0, flash: 0, off: 0 }; bossInit(S, e); setPhase(S); }
  function geod(a, b) { return acosD(clamp(dot(a, b), -1, 1)); }
  function bossStep(S) {
    if (S.boss.st === 'gone' && S.bq) { const q = S.bq.indexOf(S.boss.i); if (q >= 0 && q < S.bq.length - 1) mkBoss(S, S.bq[q + 1]); }
    const bo = S.boss, h = S.h, L = S.L, e = L_(S), b = L.bodies[e.bi], R = b.r;
    if ((e.bump || e.cam) && !bo.met) { if (h.lau || h.gb !== e.bi) return; bo.met = 1; bo.t = 1.6; } if ((e.flat || e.bk) && !bo.met) { if (len(sub(h.x, S.xf[e.bi].p)) > 34 || h.lau) return; bo.met = 1; } // 台に ついてから うごきだす
    bo.t -= DT; bo.flash = Math.max(0, bo.flash - DT);
    if (e.bk === 'moth') return mothStep(S, bo, e); if (e.bk === 'eel') return eelStep(S, bo, e); if (e.bk === 'horse') return horseStep(S, bo, e); if (e.bk === 'cat') return catStep(S, bo, e); if (e.bk === 'box') return boxStep(S, bo, e);
    const F = !!e.flat, lh = mtv(S.xf[e.bi].R, sub(h.x, S.xf[e.bi].p)), FR = F ? (e.rim || 11) / FN : 0; let hq = norm(lh); if (F) { hq = [lh[0] / FN, 0, lh[2] / FN]; const l = len(hq); if (l > FR) hq = mul(hq, FR / l); }
    // tired：ドスンの あとに 目を まわすか。からの ある・あかりが いる・すなに おとす ボスは、べつの やりかたで しか まわらない
    const slow = e.cam && !(S.cam.sv > 0) && (bo.t <= 0 || e.bump) || e.cam && bo.t <= 0 && (F ? len(sub(hq, bo.d)) : geod(bo.d, hq)) > BC.G ? 1.1 / (e.spd || 0.42) : 1 /* 見えない ところに いる ときは、いそいで 見える ところへ くる */, tired = !(e.bags || e.bump || e.armor || e.pits || e.dark || e.deck || e.peg), idle = () => { bo.st = 'walk'; bo.t = e.bags ? 3.4 : e.peg ? 6.4 - 0.5 * ((e.hp || 3) - bo.hp) : 1.5 + rnd(S) * 0.8; bo.ring = -1; }, dizzy = () => { bo.st = 'stun'; bo.t = Math.max(1.6, (e.stun || 5) * DIF.stun[S.dif]); bo.ring = -1; bo.off = 0; };
    if (e.dark && bo.st !== 'stun' && bo.st !== 'hurt' && bo.st !== 'dead' && bo.st !== 'gone') { const p = bossPos(S); for (const b of S.bm) if (S.L.ents[b.i].k === 'spotsw' && len(projOff(p, b.p, bossUp(S))) < b.r + 0.5) { if (e.cloak) { if (bo.lu > S.t) break; if (bo.ck == null) bo.ck = e.cloak[Math.min(e.cloak.length - 1, bo.hp0 - bo.hp)]; if (bo.ck > 0) { bo.ck--; bo.lu = S.t + 3.4; bo.st = 'walk'; bo.t = 0.9; bo.jp = 0; bo.ring = -1; S.ev.push(['flashlit', p[0], p[1], p[2]], ['cloakoff', p[0], p[1], p[2], bo.ck]); break; } bo.ck = null; } /* かげの マントを ぬがせて から */ dizzy(); S.ev.push(['flashlit', p[0], p[1], p[2]]); break; } }
    // かるたの 上の ボス：足もとの ふだが うらがえると、あなに おちて 目を まわす
    if (e.deck) { if (bo.st === 'walk' || bo.st === 'aim' || bo.st === 'land' || bo.st === 'charge') { bo.hole = 0; const g = bossGround(S, bo.d); let on = false; for (let i = 0; i < L.bodies.length; i++) { const q = L.bodies[i]; if (q.fs == null || !q.h || !bAct(S, i)) continue; const w = sub(g, S.xf[i].p); if (Math.abs(w[0]) < q.h[0] + 0.2 && Math.abs(w[2]) < q.h[2] + 0.2 && Math.abs(w[1]) < 2) { on = true; break; } } if (!on) { dizzy(); bo.sunk = 1; const p = bossPos(S); S.ev.push(['sink', p[0], p[1], p[2]]); } } if (bo.st === 'stun' || bo.st === 'hurt') bo.hole = Math.min(liftOf(S), (bo.hole || 0) + 14 * DT); else bo.hole = 0; }
    if (bo.st === 'walk') {
      bo.off = e.fly ? Math.min(e.fly, (bo.off || 0) + 4 * DT) /* 空に うかぶ ボス */ : 0; const ang = F ? len(sub(hq, bo.d)) : geod(bo.d, hq), step = bo.rb > 0 ? (bo.rb -= DT, -1.15 * DT) /* つぶされた いきおいで ころがって にげる */ : e.squash && h.on < 0 && ang < 0.62 ? 0 /* はねて いる 人を 見あげて、あしが とまる */ : e.gap && ang < e.gap ? (ang < e.gap - 0.05 && !(e.trees && hypotD(bo.d[0], bo.d[2]) * FN > 8) /* 木の うちがわに いる */ ? -0.5 * DT : 0) : e.cam && e.bump && ang < 0.55 ? (ang < 0.5 ? -0.5 * DT : 0) /* 近すぎたら すべって はなれる：かまえが 見えて、よける 間が ある */ : Math.min(ang, ((e.spd || 0.42) * DIF.boss[S.dif] + (e.spd ? 0.025 : 0.12) * (bo.hp0 - bo.hp)) * DT * slow);
      if (F) { if (ang > 0.03) bo.d = add(bo.d, mul(sub(hq, bo.d), Math.min(1, step / ang))); }
      else if (ang > 1e-4) bo.d = norm(add(mul(bo.d, cosD(step)), mul(norm(sub(hq, mul(bo.d, dot(hq, bo.d)))), sinD(step))));
      if (bo.t <= 0 && bossHold(S, bo, e)) { /* まだ みえて いない */ }
      else if (bo.t <= 0 && e.charge && (e.charge === 2 || (bo.n = (bo.n || 0) + 1) % 2 === 0)) { bo.st = 'aim'; bo.t = (e.cam ? 1.1 : 0.85) * DIF.tele[S.dif] + (bo.wr ? 1.2 : 0); bo.tz = 0; bo.tg = hq.slice(); bo.from = bo.d.slice(); S.ev.push(['bosswarn']); }
      else if (bo.t <= 0 && e.cam && !bo.jp) { bo.jp = 1; bo.st = 'aim'; bo.t = 0.9 * DIF.tele[S.dif] + (e.tl || 0); bo.tz = 0; bo.tg = hq.slice(); bo.from = bo.d.slice(); S.ev.push(['bosswarn']); } /* とぶ まえに 見える ところで かがむ */
      else if (bo.t <= 0) { bo.cn = e.chain || 0; bo.st = 'jump'; bo.t = 1.15 * DIF.tele[S.dif]; bo.t0 = bo.t; bo.from = bo.d.slice(); bo.tg = hq.slice(); S.ev.push(['bosswarn']); }
    } else if (bo.st === 'jump') {
      const s = 1 - bo.t / bo.t0; bo.off = (e.cam ? 5 : 7) * 4 * s * (1 - s) + (e.fly || 0) * (1 - s); if (F) bo.d = add(bo.from, mul(sub(bo.tg, bo.from), s)); else { const ang = geod(bo.from, bo.tg), sn = sinD(ang) || 1e-6;
      const w0 = sinD((1 - s) * ang) / sn, w1 = sinD(s * ang) / sn; bo.d = ang > 1e-4 ? norm(add(mul(bo.from, w0), mul(bo.tg, w1))) : bo.from.slice(); }
      if (bo.t <= 0) { bo.st = 'land'; bo.t = 0.9; bo.off = 0; bo.ring = 0; bo.d = bo.tg.slice(); const p = bossPos(S); S.ev.push(['bosslang', p[0], p[1], p[2]]); }
    } else if (bo.st === 'land') {
      const lost = bo.hp0 - bo.hp, eh = bo.hp - bo.xh; bo.nr = 1 + (e.dblAt != null && eh <= e.dblAt ? 1 : 0) + (e.triAt != null && eh <= e.triAt ? 1 : 0) + (e.dbl ? 1 : 0); if (bo.nr > 3) bo.nr = 3; bo.ring += (e.rs || 12) * DIF.boss[S.dif] * (1 + 0.04 * lost) * DT;
      { const rr = len(sub(h.x, S.xf[e.bi].p)) || R, dist = F ? hypotD(lh[0] - bo.d[0] * FN, lh[2] - bo.d[2] * FN) : geod(bo.d, hq) * rr, height = F ? lh[1] - topOf(b) - liftOf(S) - HR : rr - R - HR;
        let hit = false; for (let k = 0; k < bo.nr; k++) if (bo.ring - 5 * k > 0.4 && Math.abs(dist - (bo.ring - 5 * k)) < 0.9) hit = true; if (hit && height < 0.8) hurt(S, bossPos(S)); }
      if (bo.t <= 0) { if (bo.cn > 0) { bo.cn--; bo.st = 'jump'; bo.t = 0.85 * DIF.tele[S.dif]; bo.t0 = bo.t; bo.from = bo.d.slice(); bo.tg = hq.slice(); bo.ring = -1; S.ev.push(['bosswarn']); } else if (!tired) idle(); else { bo.st = 'stun'; bo.t = Math.max(1.6, ((e.stun || 5) - 0.25 * lost) * DIF.stun[S.dif]); bo.ring = -1; } }
    } else if (bo.st === 'aim') {
      if (e.cam) { const a = F ? 0 : geod(bo.d, hq); if (a > 1) { bo.d = norm(add(mul(bo.d, sinD(1) / sinD(a)), mul(hq, sinD(a - 1) / sinD(a)))); bo.tg = hq.slice(); } /* にげたら、すべって ついてくる（見えない ところから とっしん しない） */ if (bo.wr || S.cam.sv > 0) bo.tz = 0; else if ((bo.tz += DT) > 0.05) { bo.cx = (bo.cx || 0) + 1; if (bo.cx > 5) { bo.cx = 0; bo.wr = 1; bo.t = 2.3; S.ev.push(['bossalert']); } else { bo.st = 'walk'; bo.jp = 0; bo.t = 0; return; } } } /* かまえが とちゅうで 見えなくなったら、はじめから やりなおす：とっしんの まえには かならず まるごと 見える */
      if (bo.t <= 0 && bo.jp) { bo.st = 'jump'; bo.jp = 0; bo.cx = 0; bo.cn = e.chain || 0; bo.t = 1.15 * DIF.tele[S.dif]; bo.t0 = bo.t; bo.from = bo.d.slice(); bo.tg = hq.slice(); }
      else if (bo.t <= 0 && e.gale) { bo.st = 'blow'; bo.t = 2.6; S.ev.push(['gale']); }
      else if (bo.t <= 0 && e.toss && !(e.trees && (bo.tn = (bo.tn || 0) + 1) % 3 !== 0)) { /* 木の ある 庭では 3かいに 1かい だけ なげる。あとは とっしん */ bo.st = 'land'; bo.cn = 0; bo.ring = -99; bo.t = 0.8; const u = bossUp(S), p = add(bossPos(S), mul(u, 1.5)), q = bossGround(S, bo.tg); if (!S.pr) S.pr = []; for (let k = 0; k < e.toss; k++) { const T = 1.05 + 0.25 * k, a = (k - (e.toss - 1) / 2) * 0.4, d = sub(q, p), s = rodr(d, u, a); S.pr.push({ k: 'bur', p: p.slice(), v: add(mul(s, 1 / T), mul(u, 8 * T)), u: u.slice(), t: 0 }); } S.ev.push(['throw', p[0], p[1], p[2]]); }
      else if (bo.t <= 0 && F) { bo.st = 'charge'; bo.t = 0.95; bo.from = bo.d.slice(); const d = sub(bo.tg, bo.d); bo.ax = len(d) > 0.05 ? norm(d) : [1, 0, 0]; }
      else if (bo.t <= 0) { bo.cx = 0; bo.st = 'charge'; bo.t = e.bump ? 2.1 : 0.95; bo.from = bo.d.slice(); let ax = cross(bo.from, bo.tg); ax = len(ax) > 1e-3 ? norm(ax) : perp(bo.from); bo.ax = ax; }
    } else if (bo.st === 'blow') { // 大風：岩の かげに いないと、台の 外へ ふきとばされる
      const c = bossPos(S), u = bossUp(S), d = projOff(h.x, c, u), l = len(d); let hid = false; for (const r of e.rocks || []) { const q = bodyAt(S, e.bi, r), t = projOff(q, c, u), n = l > 0 ? mul(d, 1 / l) : d, al = dot(t, n); if (al > 0 && al < l && len(sub(t, mul(n, al))) < 1.7) hid = true; } bo.hid = hid ? 1 : 0;
      if (!hid && !h.lau && !h.dead && l > 0.1) h.v = add(h.v, mul(mul(d, 1 / l), (h.on >= 0 ? 78 : 26) * DT)); if (bo.t <= 0) { if (e.bags) idle(); else dizzy(); }
    } else if (bo.st === 'charge' && F) {
      bo.d = add(bo.d, mul(bo.ax, 1.2 * DIF.boss[S.dif] * DT)); { const l = len(bo.d); if (l > FR + 0.05) { bo.d = mul(bo.d, (FR + 0.05) / l); bo.t = Math.min(bo.t, 0.05); } }
      for (const q of e.pits || []) if (hypotD(q[0] - bo.d[0] * FN, q[1] - bo.d[2] * FN) < q[2] - 0.6) { const fl = 'mud' + e.pits.indexOf(q); if (e.jars && !S.flag[fl]) continue; /* かわいた 砂は すべって とおる。水で どろに なった 所だけ しずむ */ bo.d = [q[0] / FN, 0, q[1] / FN]; if (e.jars) { delete S.flag[fl]; bo.jb = (bo.jb || 0) + 1; if (bo.jb < (e.layers ? e.layers[Math.min(e.layers.length - 1, (e.hp || 3) - bo.hp)] : 1)) { idle(); bo.t = 1.6; const p = bossPos(S); S.ev.push(['sink', p[0], p[1], p[2]], ['crack', p[0], p[1], p[2]]); return; } bo.jb = 0; } dizzy(); bo.sunk = 1; const p = bossPos(S); S.ev.push(['sink', p[0], p[1], p[2]]); return; }
      if (bo.t <= 0) { if (tired) dizzy(); else idle(); }
    } else if (bo.st === 'charge') {
      bo.d = norm(rodr(bo.d, bo.ax, (e.bump ? 1.15 : 1.2) * DIF.boss[S.dif] * DT)); if (e.bump) { const k = GM.charge(S, bo, e); if (k === 1 && (bo.jb = (bo.jb || 0) + 1) >= (e.layers ? e.layers[Math.min(e.layers.length - 1, bo.hp0 - bo.hp)] : 1)) { bo.jb = 0; dizzy(); } else if (k || bo.t <= 0) { idle(); bo.t = 1.2; if (k === 1) { const p = bossPos(S); S.ev.push(['crack', p[0], p[1], p[2]]); } } } else if (bo.t <= 0) { bo.st = 'stun'; bo.t = Math.max(1.6, (e.stun || 5) * DIF.stun[S.dif]); bo.ring = -1; }
    } else if (bo.st === 'stun') { if (e.fly && bo.off > 0) bo.off = Math.max(0, bo.off - 12 * DT); // おちて くる
      if (bo.t <= 0) { bo.st = 'walk'; bo.sunk = 0; if (e.armor) bo.ar = e.armor + (S.L.ents[bo.i].phs && bo.hp === 1 ? 1 : 0); bo.t = 3.2 + rnd(S) * 1.2; }
    } else if (bo.st === 'hurt') {
      if (bo.t <= 0) { bo.st = 'walk'; bo.sunk = 0; bo.t = 2.4 + rnd(S); }
    } else if (bo.st === 'dead') {
      if (bo.t <= 0) bo.st = 'gone';
    }
    // 歩きまわっているあいだに、体にふれる
    if ((bo.st === 'walk' && !e.fly && !e.unseen /* うかんで いる あいだは ふれても いたくない */) || bo.st === 'jump' || bo.st === 'aim' || bo.st === 'charge' || bo.st === 'blow') { const p = bossPos(S); if (len(sub(p, h.x)) < 1.6 + HR + 0.2) { if (L_(S).squash && h.on < 0) { const ab = dot(sub(h.x, p), h.up) > 0.9; if (h.pound === 0 && (!ab || dot(h.v, h.up) < 0)) { const o = projT(sub(h.x, p), h.up), t = sub(h.v, mul(h.up, dot(h.v, h.up))); h.v = add(ab || len(o) < 0.1 ? t : mul(norm(o), 5), mul(h.up, ab ? 13 : 8)); /* 頭の 上からは 高く はねる：もう いちど ねらえる */ noTrick(h); S.ev.push(['kingbop', p[0], p[1], p[2]]); } } /* 体は ぷよぷよ：くうちゅうで さわると、いたくなくて はねかえる。じめんに いる ときだけ いたい */ else hurt(S, p); } }
    else if (bo.st === 'land') { const p = bossPos(S); if (len(sub(p, h.x)) < 1.5 + HR) hurt(S, p); }
    stompBoss(S, bo);
  }
  const projOff = (a, b, u) => { const d = sub(a, b); return sub(d, mul(u, dot(d, u))); };
  function stompBoss(S, bo) { const h = S.h;
    // 気絶中にふんづける
    if (bo.st === 'stun' && h.pound === 0) { const p = bossPos(S); if (len(sub(p, h.x)) < 1.6 + HR + 0.2 && dot(sub(h.x, p), h.up) > 0.9 && dot(h.v, h.up) < -1) { bossHit(S); h.v = add(sub(h.v, mul(h.up, dot(h.v, h.up))), mul(h.up, 11)); noTrick(h); h.on = -1; } }
  }
  const touchBoss = (S, r) => { const p = bossPos(S); if (len(sub(p, S.h.x)) < r) hurt(S, p); };
  // ゆの ぬし：まわりの 湯を およぎ、ねらいを さだめて 島を とびこえる。おちる 場所が こおっていると、ぶつかって 目を まわす
  function catPos(S, e) { const bo = S.boss; bo.P = bodyAt(S, e.bi, [cosD(bo.a) * e.rr, topOf(S.L.bodies[e.bi]) - 0.2, sinD(bo.a) * e.rr]); }
  function catStep(S, bo, e) {
    const top = topOf(S.L.bodies[e.bi]), lost = bo.hp0 - bo.hp, loc = (a, y) => bodyAt(S, e.bi, [cosD(a) * e.rr, top + y, sinD(a) * e.rr]);
    if (bo.st === 'walk') { bo.a += (e.spd || 0.7) * (1 + 0.18 * lost) * DIF.boss[S.dif] * DT; catPos(S, e); touchBoss(S, 2.3); if (bo.t <= 0) { bo.st = 'aim'; bo.t = 1.7 * DIF.tele[S.dif] + (e.tl || 0); bo.b = bo.a + (e.tn ? (rnd(S) < 0.5 ? -e.tn : e.tn) : Math.PI) + (rnd(S) - 0.5) * (e.tn ? 0.5 : 1.1); bo.mk = loc(bo.b, 0); S.ev.push(['bosswarn']); } }
    else if (bo.st === 'aim') { if (bo.t <= 0) { bo.st = 'jump'; bo.t = bo.t0 = 1.45; bo.p0 = bo.P.slice(); S.ev.push(['splash', bo.P[0], bo.P[1], bo.P[2]]); } }
    else if (bo.st === 'jump') { const s = 1 - bo.t / bo.t0; bo.P = add(add(bo.p0, mul(sub(bo.mk, bo.p0), s)), mul(bo.U, 26 * s * (1 - s))); touchBoss(S, 2.2);
      if (bo.t <= 0) { bo.a = bo.b; const p = bo.mk; let iced = false; for (const q of S.ice || []) if (len(sub(q.p, p)) < 2.9) iced = true; if (iced) { bo.st = 'stun'; bo.t = Math.max(3.4, (e.stun || 6) * DIF.stun[S.dif]); bo.P = loc(bo.a, 1.4); S.ev.push(['bosslang', p[0], p[1], p[2]]); } else { bo.st = 'land'; bo.t = 0.7; catPos(S, e); S.ev.push(['splash', p[0], p[1], p[2]]); bo.cn = bo.cn > 0 ? bo.cn - 1 : lost > 0 ? 1 : 0; } } }
    else if (bo.st === 'land') { if (bo.t <= 0) { bo.st = 'walk'; bo.t = bo.cn > 0 ? 0.5 : 2.4 + rnd(S) * 1.2; } }
    else if (bo.st === 'stun' || bo.st === 'hurt') { if (bo.t <= 0) { bo.st = 'walk'; bo.t = 2.6 + rnd(S); catPos(S, e); } }
    else if (bo.st === 'dead' && bo.t <= 0) bo.st = 'gone';
    stompBoss(S, bo);
  }
  // つきの ミミズク：空を まわって はねの たねを おとす。ぶらさげた 輪を スカーフで ひっぱると おちてくる
  function mothStep(S, bo, e) {
    const top = topOf(S.L.bodies[e.bi]), lost = bo.hp0 - bo.hp, h = S.h, at = (a, r, y) => bodyAt(S, e.bi, [cosD(a) * r, top + y, sinD(a) * r]), D = DIF.boss[S.dif];
    if (bo.st === 'walk') { bo.a += (e.spd || 0.55) * (1 + 0.15 * lost) * D * DT; const w = at(bo.a, e.rr || 8, 8.5 + sinD(S.t * 2) * 0.7); bo.P = add(bo.P, mul(sub(w, bo.P), 1 - expD(-3 * DT))); bo.dr = (bo.dr || 1.2) - DT;
      if (bo.dr <= 0) { bo.dr = Math.max(0.7, 1.5 - 0.25 * lost); if (!S.pr) S.pr = []; const n = 1 + Math.min(2, lost); for (let k = 0; k < n; k++) { const T = 0.95, q = add(h.x, mul(h.v, 0.35 + 0.4 * k)), d = sub(q, bo.P); S.pr.push({ k: 'bur', p: bo.P.slice(), v: add(mul(d, 1 / T), mul(bo.U, 8 * T)), u: bo.U.slice(), t: 0 }); } S.ev.push(['throw', bo.P[0], bo.P[1], bo.P[2]]); }
      if (bo.t <= 0) { bo.st = 'aim'; bo.t = Math.max(3.2, 5 - 0.5 * lost); bo.pull = 0; S.ev.push(['bosswarn']); } }
    else if (bo.st === 'aim') { bo.a += 0.35 * D * DT; const w = at(bo.a, (e.rr || 8) * 0.7, 6.2); bo.P = add(bo.P, mul(sub(w, bo.P), 1 - expD(-3 * DT))); if (bo.pull > 0.75) { bo.st = 'jump'; bo.t = bo.t0 = 0.45; bo.p0 = bo.P.slice(); bo.mk = at(bo.a, 5.5, 1.6); h.hk = 0; h.hkc = S.f + 6; } else if (bo.t <= 0) { bo.st = 'walk'; bo.t = 4.5; } }
    else if (bo.st === 'jump') { const s = 1 - bo.t / bo.t0; bo.P = add(bo.p0, mul(sub(bo.mk, bo.p0), s)); if (bo.t <= 0) { bo.P = bo.mk.slice(); bo.st = 'stun'; bo.t = Math.max(3, (e.stun || 5) * DIF.stun[S.dif]); S.ev.push(['bosslang', bo.P[0], bo.P[1], bo.P[2]]); } }
    else if (bo.st === 'stun' || bo.st === 'hurt') { if (bo.t <= 0) { bo.st = 'walk'; bo.t = 5; } } else if (bo.st === 'dead' && bo.t <= 0) bo.st = 'gone';
    stompBoss(S, bo);
  }
  // すいもんの ぬし：水が いっぱいの あいだは 速くて さわれない。水門を まわして 水を ぬくと、じたばたして うごけない
  function eelStep(S, bo, e) {
    const h = S.h, c = S.xf[e.bi].p, top = topOf(S.L.bodies[e.bi]), lost = bo.hp0 - bo.hp, g = e.grp, tv = (S.tv && S.tv[g]) || 0, D = DIF.boss[S.dif], y = c[1] + top + 1.3 + (1 - tv) * (e.dep || 5) * 0.55;
    if (bo.st === 'walk') { const d = sub(h.x, bo.P), t = [d[0], 0, d[2]], l = len(t), low = h.x[1] < c[1] + top + (e.dep || 5) + 0.4, cr = [cosD(bo.a) * (e.rr || 9) + c[0], y, sinD(bo.a) * (e.rr || 9) + c[2]]; bo.a += 0.9 * D * (1 + 0.2 * lost) * DT; const w = low && l > 0.1 ? [h.x[0], y, h.x[2]] : cr, q = sub(w, bo.P), m = len(q), v = (low ? (e.spd || 5) : 11) * D; if (m > 0.05) { bo.P = add(bo.P, mul(q, Math.min(1, v * DT / m))); bo.dv = norm(q); } bo.P[1] = y; touchBoss(S, 2.0);
      if (tv > 0.93) { bo.st = 'stun'; bo.t = Math.max(3.4, (e.stun || 6) * DIF.stun[S.dif]); bo.P[1] = c[1] + top + 1.2; S.ev.push(['splash', bo.P[0], bo.P[1], bo.P[2]]); }
      else if (bo.t <= 0) { bo.t = 3.4 - 0.4 * lost; const n = 2 + Math.min(2, lost); if (!S.pr) S.pr = []; for (let k = 0; k < n; k++) { const T = 1.1 + 0.2 * k, q2 = sub(add(h.x, mul(h.v, 0.3 * k)), bo.P); S.pr.push({ k: 'bur', p: bo.P.slice(), v: add(mul(q2, 1 / T), mul(bo.U, 8 * T)), u: bo.U.slice(), t: 0 }); } S.ev.push(['throw', bo.P[0], bo.P[1], bo.P[2]]); } }
    else if (bo.st === 'stun' || bo.st === 'hurt') { if (bo.t <= 0) { bo.st = 'walk'; bo.t = 3; if (S.td) S.td[g] = 0; S.vl = S.f + 170; } } else if (bo.st === 'dead' && bo.t <= 0) bo.st = 'gone';
    stompBoss(S, bo);
  }
  // はやまわりの 木馬：目に とまらない はやさで まわる。ねむりの ベルで 時間が ゆっくりに なった ときだけ あてられる
  function horseStep(S, bo, e) {
    const h = S.h, c = S.xf[e.bi].p, top = topOf(S.L.bodies[e.bi]), lost = bo.hp0 - bo.hp, k = rate(S), D = DIF.boss[S.dif], y = c[1] + top + 1.5; if (k < 1) bo.t += DT * (1 - k);
    if (bo.st === 'walk') { const dirn = lost % 2 ? -1 : 1, r = (e.rr || 9) - 1.6 * (lost % 3); bo.a += dirn * (e.spd || 2.5) * (1 + 0.12 * lost) * D * DT * k; const w = [c[0] + cosD(bo.a) * r, y, c[2] + sinD(bo.a) * r], p0 = bo.P; bo.P = add(bo.P, mul(sub(w, bo.P), 1 - expD(-5 * DT))); bo.dv = norm(sub(bo.P, p0)); if (bo.t <= 0) { bo.st = 'aim'; bo.t = 0.8 * DIF.tele[S.dif]; S.ev.push(['bosswarn']); } }
    else if (bo.st === 'aim') { if (bo.t <= 0) { bo.st = 'charge'; bo.t = 1.1; const d = sub(h.x, bo.P); bo.ax = norm([d[0], 0, d[2]]); bo.dv = bo.ax; } }
    else if (bo.st === 'charge') { bo.P = add(bo.P, mul(bo.ax, 19 * D * DT * k)); const o = sub(bo.P, c), l = hypotD(o[0], o[2]); if (l > (e.rim || 11.5)) bo.t = 0; if (bo.t <= 0) { bo.st = 'walk'; bo.t = 4 - 0.4 * lost; bo.a = (o[2] < 0 ? -1 : 1) * acosD(clamp(o[0] / (l || 1), -1, 1)); } }
    else if (bo.st === 'hurt') { if (bo.t <= 0) { bo.st = 'walk'; bo.t = 3; S.sl = 0; } } else if (bo.st === 'dead' && bo.t <= 0) bo.st = 'gone';
    const live = bo.st === 'walk' || bo.st === 'aim' || bo.st === 'charge'; if (live && k < 1) { const d = len(sub(bo.P, h.x)); if (h.spin > 0 && d < K.SPIN_R + 1.6) { bo.st = 'stun'; bossHit(S); return; } if (d < 1.9 && h.spin <= 0) hurt(S, bo.P); } else if (live) touchBoss(S, 2.0);
  }
  // びっくりばこ：部屋の じゅうりょくを さかさに すると、ふたの ほうから おちて 目を まわす。2かいめからは 床に すいつくので、はねた ときを ねらう
  function boxStep(S, bo, e) {
    const h = S.h, C = e.cen, H = e.hh, rad = e.rad || 1.7, dr = roomDir(S, e.room), lost = bo.hp0 - bo.hp, clampW = p => { for (let a = 0; a < 3; a++) p[a] = clamp(p[a], C[a] - H[a] + rad, C[a] + H[a] - rad); return p; };
    const wallAt = (p, d) => { let q = p; for (let a = 0; a < 3; a++) if (Math.abs(d[a]) > 0.5) { q = p.slice(); q[a] = C[a] + Math.sign(d[a]) * (H[a] - rad); } return q; };
    if (dot(dr, bo.gd) < 0.9 && bo.st !== 'dead' && bo.st !== 'gone' && bo.st !== 'stun' && bo.st !== 'hurt') { const loose = lost === 0 || bo.st === 'jump' || bo.st === 'aim'; bo.hold = (bo.hold || 0) + DT; if (loose || bo.hold > 1.4) { bo.opp = loose && dot(dr, bo.gd) < -0.5 ? 1 : 0; bo.gd = dr.slice(); bo.st = 'fall'; bo.v = 0; bo.hold = 0; bo.ring = -1; } } else bo.hold = 0;
    const u = mul(bo.gd, -1), flat = v => sub(v, mul(u, dot(v, u)));
    if (bo.st === 'walk') { bo.U = u; const d = flat(sub(h.x, bo.P)), l = len(d); if (l > 0.3) bo.P = clampW(add(bo.P, mul(d, Math.min(1, (e.spd || 2.4) * DIF.boss[S.dif] * DT / l)))); touchBoss(S, 2.3); if (bo.t <= 0) { bo.st = 'aim'; bo.t = 0.9; S.ev.push(['bosswarn']); } }
    else if (bo.st === 'aim') { touchBoss(S, 2.3); if (bo.t <= 0) { bo.st = 'jump'; bo.t = bo.t0 = 1.5; bo.p0 = bo.P.slice(); bo.mk = wallAt(clampW(add(bo.P, flat(sub(h.x, bo.P)))), bo.gd); } }
    else if (bo.st === 'jump') { const s = 1 - bo.t / bo.t0; bo.P = add(add(bo.p0, mul(sub(bo.mk, bo.p0), s)), mul(u, 22 * s * (1 - s))); touchBoss(S, 2.2); if (bo.t <= 0) { bo.P = bo.mk.slice(); bo.st = 'land'; bo.t = 0.9; bo.ring = 0; const p = bo.P; S.ev.push(['bosslang', p[0], p[1], p[2]]); } }
    else if (bo.st === 'fall') { bo.v = Math.min(26, bo.v + 26 * DT); bo.P = add(bo.P, mul(bo.gd, bo.v * DT)); const w = wallAt(bo.P, bo.gd); touchBoss(S, 2.1); if (dot(sub(bo.P, w), bo.gd) >= 0) { bo.P = clampW(w); const p = bo.P; S.ev.push(['bosslang', p[0], p[1], p[2]]); if (bo.opp) { bo.st = 'stun'; bo.t = Math.max(3.2, (e.stun || 6) * DIF.stun[S.dif]); bo.U = bo.gd.slice(); } else { bo.st = 'land'; bo.t = 0.9; bo.ring = 0; bo.U = u; } } }
    else if (bo.st === 'land') { bo.ring += (e.rs || 11) * DIF.boss[S.dif] * DT; const d = sub(h.x, bo.P), l = len(flat(d)), hgt = dot(d, u) + rad - HR; if (bo.ring > 0.4 && Math.abs(l - bo.ring) < 0.9 && hgt < 0.8 && hgt > -1) hurt(S, bo.P); if (bo.t <= 0) { bo.st = 'walk'; bo.t = 2.4 + rnd(S) * 1.2; bo.ring = -1; } }
    else if (bo.st === 'stun' || bo.st === 'hurt') { if (bo.t <= 0) { bo.st = 'walk'; bo.t = 2.2 + rnd(S); bo.U = u; bo.gd = bo.gd.slice(); } }
    else if (bo.st === 'dead' && bo.t <= 0) bo.st = 'gone';
    stompBoss(S, bo);
  }
  // ---------- カメラ ----------
  function camStep(S, inp, mag) {
    const c = S.cam, h = S.h; const lx = inp.lx || 0, ly = inp.ly || 0;
    c.up = slerpN(c.up, h.up, 1 - expD(-5 * DT));
    let fw = projT(c.fw, c.up); if (!len(fw)) fw = perp(c.up);
    if (Math.abs(lx) > 0.01) { fw = rodr(fw, c.up, -lx * 2.6 * DT * (inp.sens || 1)); c.man = 1.2; }
    if (Math.abs(ly) > 0.01) { c.pitch = clamp(c.pitch + ly * 1.5 * DT * (inp.sens || 1), -0.12, 1.25); c.man = 1.2; }
    c.man = Math.max(0, c.man - DT); if (S.boss && S.L.ents[S.boss.i].cam) fw = bossCam(S, inp, fw, ly);
    const sb = h.gb >= 0 ? h.gb : h.on, sv = sb >= 0 && !h.lau && S.L.bodies[sb].side; // 横から 見る 場所（たてに ならぶ 歯車）
    if (c.man <= 0) c.pitch += ((sv ? 0.26 : 0.42) - c.pitch) * Math.min(1, 0.6 * DT);
    if (sv) { const q = projT(mul(sv, -1), c.up); if (c.man <= 0 && inp.auto !== 0 && len(q) > 0.3) { const g = projT(add(fw, mul(sub(norm(q), fw), Math.min(1, 3 * DT))), c.up); if (len(g) > 0.1) fw = g; } }
    else if (c.man <= 0 && inp.auto !== 0 && !(c.bz > 0.2) && h.on >= 0 && !h.lau && mag > 0.35 && Math.abs(inp.sx || 0) < 0.55) { // 進む向きにゆっくりむく
      const hv = projT(h.v, c.up); if (len(hv) && len(h.v) > 2) { const a = acosD(clamp(dot(fw, hv), -1, 1)); if (a > 0.02) { const sgn = dot(cross(fw, hv), c.up) >= 0 ? 1 : -1; fw = rodr(fw, c.up, sgn * Math.min(a, a * 1.3 * DT + 0.2 * DT)); } }
    }
    c.fw = fw;
  }
  // ---------- ボスせんの カメラ（cam の ある ボスだけ） ----------
  // すこし ひいて 上から。ボスの ほうへ ゆっくり むく。手で うごかした あとは まつ（c.man）。c.sv＝つづけて 画面に うつって いる びょう
  const BC = { D: 13, N: 8.6, P: [1.08, 0.94, 1.2], Q: [0.62, 0.78, 0.95, 1.12], /* とぶ ボスは ひくめから：空の ほうも 入る */ W: 1.9, A: 5, SEE: 0.6, HID: 6, G: 0.8 };
  // たて長（390×844）でも よこ長でも はいる せまい わくで みる。星や 柱の かげなら みえない
  // ow：うちがわからだけ 見える かべ（にんぎょうの家の ように、外へ 出た カメラからは なかが 見える）
  const owShut = (S, i, p) => { const b = S.L.bodies[i]; return !!b.ow && dot(sub(p, S.xf[i].p), b.ow) < 1; };
  function camSees(S, po, q, fx, fy) {
    const d = sub(q, po.pos), z = dot(d, po.fw); if (z < 0.5) return false; const r = norm(cross(po.fw, po.up)), u = cross(r, po.fw); if (Math.abs(dot(d, r)) > z * (fx || 0.32) || Math.abs(dot(d, u)) > z * (fy || 0.5)) return false;
    const l = len(d), n = mul(d, 1 / l); for (let t = 1; t < l - 1.2;) { const p = add(po.pos, mul(n, t)); let m = 2; for (let i = 0; i < S.L.bodies.length; i++) { if (!bAct(S, i) || owShut(S, i, po.pos)) continue; const w = len(sub(p, S.xf[i].p)) - S.L.bodies[i].br; if (w > m) continue; m = Math.min(m, sdfW(S, i, p)[0]); } if (m < 0.02) return false; t += Math.max(0.15, m); } return true;
  }
  // 体の まんなかと 左右の 3点の うち 2点 みえれば「みえている」（ほそい 柱が 前を 横ぎっても よい）
  function bossSeen(S, po, fx, fy) { const q = bossEye(S), r = norm(cross(po.fw, po.up)); let n = 0; for (const k of [0, -1.2, 1.2]) if (camSees(S, po, add(q, mul(r, k)), fx, fy)) n++; return n > 1; }
  const bossEye = S => add(bossPos(S), mul(bossUp(S), 0.6));
  const bossPose = (S, d) => { const c = S.cam, k = c.bz || 0, s = k * k * (3 - 2 * k), D = 7.6 + ((d || BC.D) - 7.6) * s; let o = camPose(S, D, c.pitch + ((c.bp == null ? c.pitch : c.bp) - c.pitch) * s); if (k >= 1 && o.dist < Math.min(8, D - 1)) for (const p of [1.25, 1.42]) { const q = camPose(S, D, p); if (q.dist > o.dist + 2) { o = q; if (q.dist > 10) break; } } /* うしろに 柱が あって 近づきすぎる ときは、上から みおろす */ if (d && k >= 1 && o.dist < 4) { const f0 = c.fw; for (const p of [c.bp, 1.1, 1.25, 1.42]) if (o.dist < 6) { const q = camPose(S, D, p, 1); if (q.dist > o.dist + 2) o = q; } for (const y of [0.35, -0.35, 0.7, -0.7]) for (const p of [c.bp, 1.25]) if (o.dist < 6) { c.fw = rodr(f0, c.up, y); const q = camPose(S, D, p); if (q.dist > o.dist + 2) o = q; } c.fw = f0; } /* 見せる ほうだけ：それでも だめなら 横から */ return o; };
  // e.ctr：円い 池の まわりを まわる ボスは、まんなかから 見た むきを うつす（ピップが よこへ 走っても まわりすぎない）
  function bossCam(S, inp, fw, ly) {
    const c = S.cam, h = S.h, bo = S.boss, e = S.L.ents[bo.i], live = bo.st !== 'gone' && bo.st !== 'dead' && (h.gb === e.bi || !!e.bgl && bo.met && [0, 1, 2].every(a => Math.abs(h.x[a] - e.cen[a]) < e.hh[a] + 1)) && !h.lau && !S.over && (!e.bump || bo.met), hand = c.man > 0, auto = inp.auto !== 0;
    if (c.bz == null) { c.bz = 0; c.bp = (e.bump ? BC.P : BC.Q)[0]; c.bt = c.bp; c.bw = 0; c.sv = 0; c.by = 0; } c.bz = clamp(c.bz + (live ? DT : -DT) / 0.9, 0, 1); if (!live) { c.sv = 0; c.bw = 0; return fw; }
    const was = c.fw, see = c.sv > 0; let w = 0; c.fw = fw;
    if (!hand && auto) { let t = projT(sub(bossPos(S), e.ctr ? S.xf[e.bi].p : h.x), c.up); if (len(t)) { if (c.by) t = rodr(t, c.up, c.by); const a = acosD(clamp(dot(fw, t), -1, 1)), sg = dot(cross(fw, t), c.up) >= 0 ? 1 : -1; if (a > (c.bw || c.by ? 0.04 : see && bo.st !== 'jump' ? 0.22 : 0.08) && !(see && (bo.st === 'charge' || bo.st === 'stun'))) w = sg * Math.min(BC.W, 0.15 + a * 1.8); } }
    c.bw += clamp(w - c.bw, -BC.A * DT, BC.A * DT); if (hand) c.bw = 0; if (Math.abs(c.bw) < 0.02 && !w) c.bw = 0; if (c.bw) c.fw = fw = rodr(fw, c.up, c.bw * DT);
    // 柱が じゃまなら 上から
    if (hand) { if (Math.abs(ly) > 0.01) c.bp = clamp(c.bp + ly * 1.5 * DT * (inp.sens || 1), 0.1, 1.3); }
    else { if (S.f % 6 === 0) { const x0 = h.x, x1 = add(x0, mul(projT(h.v, c.up), 0.45 * len(h.v))), f0 = c.fw, good = (p, y) => { const t = projT(sub(bossPos(S), e.ctr ? S.xf[e.bi].p : x0), c.up); c.fw = y == null || !len(t) ? f0 : rodr(t, c.up, y); h.x = x1; const a = camPose(S, BC.D, p).dist; h.x = x0; const o = camPose(S, BC.D, p); const n = (Math.min(a, o.dist) > BC.D - 0.8 ? 1 : 0) + (bossSeen(S, o) ? 2 : 0); c.fw = f0; return n; }; if (bo.jp && c.bt > BC.Q[1]) c.bt = good(BC.Q[0]) >= 2 ? BC.Q[0] : BC.Q[1]; let b = good(c.bt) + 0.5; if (b < 3 && good(c.bt, c.by) < 3) { b = 0; for (const y of [c.by, 0, 0.2, -0.2]) for (const p of e.bump ? BC.P : BC.Q) { if (b > 2.9) break; const g = good(p, y); if (g > b) { b = g; c.bt = p; c.by = y; } } } else if (c.by && good(c.bt, 0) > 2.9) c.by = 0; } c.bp += clamp((c.bt - c.bp) * 4, e.bump ? -0.6 : -1.1, 1.4) * DT; }
    c.sv = bossSeen(S, bossPose(S)) ? c.sv + DT : 0; c.fw = was; return fw;
  }
  // みえて いないのに おそわない：みえるまで まつ（近づく）。ずっと カメラを よそに むけて いたら、大きな しらせを 出してから
  // 見せる ための カメラ（計算には つかわない）：がめんの かたちに あわせて、ボスが 入っている あいだは 近よる。q＝{ d きょり, a 上下の かたむき }、v＝[よこ, たて] の 見える はんい。ピップと ボスの 両方が 入るように すこし 見上げる（見おろす）
  const bossTilt = (po, a, y) => { if (y) po = Object.assign({}, po, { fw: rodr(po.fw, po.up, -y) }); const r = norm(cross(po.fw, po.up)); return a ? Object.assign({}, po, { fw: rodr(po.fw, r, a), up: rodr(po.up, r, a) }) : po; } /* よこへ とんだ ときだけ、すこし そちらを 見る */, bossUD = (S, po, v) => { const d = sub(bossEye(S), po.pos), z = dot(d, po.fw), m = Math.atan(v * (S.boss.st === 'jump' ? 0.78 : 0.62)); if (z < 1) return 0; const y = Math.atan2(dot(d, cross(norm(cross(po.fw, po.up)), po.fw)), z), w = Math.atan(v * 0.66); return y > w ? Math.min(m, y - w) : y < -w ? -Math.min(m, -w - y) : 0; };
  const bossNear = (S, q, dt, v) => {
    const dre = !!S.L.gm.k.dre; // ふりかぶらずに ずっと 追ってくる ボス：いつも すばやく そちらを 見る
    const lr = (po, k, mx) => { const d = sub(bossEye(S), po.pos), x = S.boss.st === 'jump' || S.L.ents[S.boss.i].ctr || dre ? Math.atan2(dot(d, norm(cross(po.fw, po.up))), Math.max(1, dot(d, po.fw))) : 0, w = Math.atan(v[0] * k); return x > w ? Math.min(mx, x - w) : x < -w ? -Math.min(mx, -w - x) : 0; }, m = [v[0] * 0.76, v[1] * 0.84]; if ((S.cam.bz || 0) < 1) return null; if (!q) return { d: BC.D, a: 0, y: 0 }; const at = d => { const po = bossPose(S, d); return [po, bossUD(S, po, v[1])]; }, ok = (x, a) => bossSeen(S, bossTilt(x[0], a, q.y), m[0], m[1]), c = at(q.d), n = q.d > BC.N ? at(Math.max(BC.N, q.d - 0.8)) : null, g = ok(c, q.a); let f; const ts = S.boss.st === 'jump' || dre ? 6 : S.boss.st === 'aim' && !g ? 40 : 1.5 /* とんだ ときは すばやく 見上げる */, wt = clamp(c[1] - q.a, -ts * dt, ts * dt);
    return { d: n && S.boss.st !== 'aim' && ok(n, n[1]) ? Math.max(BC.N, q.d - dt * 1.8) : !g && !ok(c, c[1]) && (f = at(BC.D), ok(f, f[1])) ? Math.min(BC.D, q.d + dt * (S.boss.st === 'aim' || S.boss.st === 'jump' ? 16 : 8)) : q.d /* 星の かげなら、はなれても 見えない */, a: q.a + wt, y: q.y + clamp(lr(c[0], dre ? 0.42 : 0.55, Math.atan(v[0] * (dre ? 0.92 : 0.82))) - q.y, -(dre ? 4.5 : 2) * dt, (dre ? 4.5 : 2) * dt) };
  };
  const bossAng = (S, bo, e) => { const l = mtv(S.xf[e.bi].R, sub(S.h.x, S.xf[e.bi].p)); return e.flat ? hypotD(l[0] / FN - bo.d[0], l[2] / FN - bo.d[2]) : geod(bo.d, norm(l)); }; // ピップまでの はなれ（台の 上の ボスは FN で わった 長さ）
  function bossHold(S, bo, e) { if (!e.cam || S.cam.sv >= BC.SEE && !((e.bump || e.gap) && bossAng(S, bo, e) < (e.gap ? e.gap - 0.08 : 0.42)) && bossAng(S, bo, e) <= BC.G + 0.02) { bo.hd = 0; bo.wr = 0; return false; } bo.hd = (bo.hd || 0) + DT; if (bo.hd < BC.HID) return true; bo.hd = 0; bo.wr = 1; S.ev.push(['bossalert']); return false; }
  // カメラの位置（まわりの体にめりこまないよう手前にひく）
  function camPose(S, dist, pitch, nr) { // nr：ピップの すぐ そばだけ、柱に もっと 近く とおって よい（見せる カメラだけ）
    const c = S.cam, h = S.h, up = c.up, fw = projT(c.fw, up), p = pitch == null ? c.pitch : pitch;
    const dir = add(mul(fw, -cosD(p)), mul(up, sinD(p))); const tgt = add(h.x, mul(up, 0.7));
    let dd = dist || 7.5;
    // 手前からカメラの位置まで、少しずつ進んで、体にぶつかる手前でとめる（めりこまない・遮られない）
    for (let t = 0.8; t <= dd; t += 0.35) { const pos = add(tgt, mul(dir, t)); let hit = false; for (let i = 0; i < S.L.bodies.length; i++) { if (S.L.bodies[i].nv || S.L.bodies[i].cv /* カメラだけ とおりぬける */ || S.L.bodies[i].ow && dot(S.L.bodies[i].ow, up) < 0.9 || !bAct(S, i)) continue; const f = S.xf[i], b = S.L.bodies[i]; if (len(sub(pos, f.p)) > b.br + 3) continue; if (sdfW(S, i, pos)[0] < (nr && t < 5 ? 0.35 : 0.6)) { hit = true; break; } } if (hit) { dd = Math.max(1.8, t - 0.5); break; } }
    return { pos: add(tgt, mul(dir, dd)), tgt, fw: norm(sub(tgt, add(tgt, mul(dir, dd)))), up, dist: dd };
  }
  // スティックの「あそび」と曲がり：dz 以下は 0、そこから 1 までをなめらかに（小さく倒すとゆっくり歩く）
  function stickCurve(x, y, dz) { dz = dz == null ? 0.12 : dz; const m = hypotD(x, y); if (m <= dz) return [0, 0]; const k = Math.pow(Math.min(1, (m - dz) / (1 - dz)), 1.25) / m; return [x * k, y * k]; }
  // 入力の記録（B をビット、sx・sy を -8〜8 の整数に）
  function quant(inp) { return { sx: Math.round(clamp(inp.sx || 0, -1, 1) * 8) / 8, sy: Math.round(clamp(inp.sy || 0, -1, 1) * 8) / 8, b: inp.b | 0, lx: 0, ly: 0 }; }
  function pack(inp) { return ((Math.round(clamp(inp.sx || 0, -1, 1) * 8) + 8) | ((Math.round(clamp(inp.sy || 0, -1, 1) * 8) + 8) << 5) | ((inp.b & 7) << 10)); }
  function unpack(n) { return { sx: ((n & 31) - 8) / 8, sy: (((n >> 5) & 31) - 8) / 8, b: (n >> 10) & 7 }; }
  function rle(a) { const o = []; for (let i = 0; i < a.length;) { let j = i; while (j < a.length && a[j] === a[i]) j++; o.push(a[i].toString(36) + ':' + (j - i).toString(36)); i = j; } return o.join(','); }
  function unrle(s) { const o = []; if (!s) return o; for (const t of s.split(',')) { const p = t.split(':'), v = parseInt(p[0], 36), n = parseInt(p[1], 36); for (let i = 0; i < n; i++) o.push(v); } return o; }
  function replay(L, mid, rec, opt) { const S = create(L, mid, opt); for (let i = 0; i < rec.length && !S.over; i++) step(S, unpack(rec[i])); return S; }

  GM.use({ DT, K, expD, sdfW, roomDir, projT, sinD, cosD, acosD, sdf, bodyAt, bAct, perp, slerpN, hitEnt, givePower, jab, hurt, bossPos, vec: { add, sub, mul, dot, cross, len, norm, rodr, mv, mtv, axM, mulM, clamp } });
  const nearCards = S => S.L.bodies.some((b, i) => b.fs != null && (!b.m || !b.m.length || b.m.includes(S.mid)) && len(sub(S.xf[i].p, S.h.x)) < 24); // 赤と 青の ふだが 近くに あるか（音と ヒントを 出す 所）
  const E = { bodyActive: bAct, owShut, nearCards, bodyWindow: bWin, DT, HR, B, K, DIF, rank, RANK_REWARD, SURF, compile, create, clone, hash, step, sdf, sdfW, xfAt, gravAt, entPos, entUp, bossPos, bossUp, bossGround, foeFw, roomDir, bossE: L_, airOf, slowRate: rate, hookPick, beamAt, FN, camFrame, camPose, camSees, bossPose, bossNear, bossTilt, bossSeen, bossEye, stickCurve, quant, pack, unpack, rle, unrle, replay, projT, perp, nearestD, hurt, respawn, finish, geod, vec: { add, sub, mul, dot, cross, len, norm, rodr, mv, mtv, axM, mulM, clamp, slerpN }, isOn };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.GalaxyEngine = E;
})(typeof window !== 'undefined' ? window : globalThis);
