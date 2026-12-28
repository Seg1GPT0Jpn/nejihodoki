// ふわふわぱふ (Fluffy Puff) - the pure engine. Runs in node and in the browser: fixed 60 Hz step, no randomness except a seeded LCG.
// Everything here is original: the cloud-creature "ぱふ", its helper "もこ", the creatures, the copy abilities and the bosses.
//
//   PuffEngine.parse(level)            -> L   (static, shared: tiles, spawn list, goal, sockets ...)
//   PuffEngine.newState(L, opts)       -> S   (mutable, plain data; clone() it freely). opts = { players: 1|2, assist: { hearts }, seed }
//   PuffEngine.step(S, in0, in1)       advance one frame. input = bit mask (B.*). S.res is set when the goal is reached. S.ev = this frame's events.
//   PuffEngine.clone(S) / hash(S) / sig(S) / runReplay(L, inputs, opts) / rle(inputs) / unrle(str)
//
// Units: pixels, 16 px tiles, levels are 13 rows high. Positions are the top-left corner of a box.
(function (root) {
  'use strict';
  const TS = 16;
  const B = { L: 1, R: 2, U: 4, D: 8, J: 16, ACT: 32, SW: 64, RUN: 128 };
  const MORE = root.PuffMore || require('./more.js'); let MO = null; // the second set of rules (more.js), connected at the end of this file
  const T = { AIR: 0, GROUND: 1, ONEWAY: 2, CRACK: 3, ROPE: 4, VINE: 5, SNOW: 6, WATER: 7, SPIKE: 8, SOCKET: 9, SOCKON: 10, DOOR: 11, ICEB: 12, COIN: 13, MEDAL: 14, HEART: 15, GOAL: 16, CP: 17, BRICK: 18, SLIP: 19, BELTR: 20, BELTL: 21,
    STARB: 22, BOMBB: 23, CRUMB: 24, FUSE: 25, CANNON: 26, LADDER: 27, KEY: 28, LOCK: 29, SWITCH: 30, RED: 31, BLUE: 32, REDX: 33, BLUEX: 34, WARP: 35, GATE: 36 };
  const CH = { '#': T.GROUND, '=': T.ONEWAY, k: T.CRACK, r: T.ROPE, v: T.VINE, n: T.SNOW, '~': T.WATER, '^': T.SPIKE, o: T.SOCKET, D: T.DOOR, i: T.ICEB, c: T.COIN, m: T.MEDAL, h: T.HEART, G: T.GOAL, K: T.CP, b: T.BRICK, _: T.SLIP, '>': T.BELTR, '<': T.BELTL,
    x: T.STARB, q: T.BOMBB, u: T.CRUMB, f: T.FUSE, N: T.CANNON, l: T.LADDER, e: T.KEY, p: T.LOCK, y: T.SWITCH, j: T.RED, a: T.BLUE, d: T.WARP, z: T.GATE };
  const SOLID = new Uint8Array(40); [T.STARB, T.BOMBB, T.CRUMB, T.CANNON, T.LOCK, T.SWITCH, T.RED, T.BLUE, T.GATE, T.GROUND, T.CRACK, T.ROPE, T.VINE, T.SNOW, T.SOCKET, T.SOCKON, T.DOOR, T.ICEB, T.BRICK, T.SLIP, T.BELTR, T.BELTL].forEach(t => { SOLID[t] = 1; });
  const ENEMY_CH = { M: 'mogu', F: 'bobo', Z: 'piri', I: 'kogori', Y: 'kiriri', R: 'goro', L: 'hirari', U: 'puka', X: 'bakuda', T: 'tobi', S: 'togeko', C: 'taiho', W: 'boss', J: 'pyoko', Q: 'kurage', A: 'gia', B: 'obake', H: 'hoshi', E: 'oni' };
  const ABS = ['fire', 'spark', 'ice', 'blade', 'stone', 'leaf', 'bubble', 'bomb'];
  // w,h = box, hp, ab = the copy ability it gives, inh = can be inhaled
  const DEF = {
    mogu: { w: 12, h: 12, hp: 1, inh: 1 }, bobo: { w: 12, h: 12, hp: 1, ab: 'fire', inh: 1 }, piri: { w: 12, h: 12, hp: 1, ab: 'spark', inh: 1, fly: 1 },
    kogori: { w: 12, h: 12, hp: 1, ab: 'ice', inh: 1 }, kiriri: { w: 12, h: 12, hp: 1, ab: 'blade', inh: 1 }, goro: { w: 12, h: 12, hp: 2, ab: 'stone', inh: 1 },
    hirari: { w: 12, h: 10, hp: 1, ab: 'leaf', inh: 1, fly: 1 }, puka: { w: 12, h: 12, hp: 1, ab: 'bubble', inh: 1, fly: 1 }, bakuda: { w: 12, h: 12, hp: 1, ab: 'bomb', inh: 1 },
    tobi: { w: 12, h: 10, hp: 1, inh: 1, fly: 1 }, togeko: { w: 12, h: 12, hp: 3, inh: 0, big: 1 }, taiho: { w: 16, h: 16, hp: 99, inh: 0 },
    pyoko: { w: 12, h: 12, hp: 1, inh: 1 }, kurage: { w: 12, h: 12, hp: 1, ab: 'spark', inh: 1, fly: 1 }, gia: { w: 14, h: 14, hp: 99, inh: 0 },
    obake: { w: 12, h: 12, hp: 1, ab: 'ice', inh: 1, fly: 1 }, hoshi: { w: 12, h: 12, hp: 1, ab: 'blade', inh: 1, fly: 1 },
    oni: { w: 26, h: 24, hp: 9, inh: 0 },
    mush: { w: 28, h: 26 }, lava: { w: 30, h: 22 }, snowk: { w: 26, h: 32 }, cloud: { w: 34, h: 22 }, moon: { w: 24, h: 24 },
    gum: { w: 30, h: 24 }, oct: { w: 32, h: 30 }, cog: { w: 28, h: 28 }, spook: { w: 24, h: 28 }, nova: { w: 28, h: 28 },
  };
  const BOSSES = ['mush', 'lava', 'snowk', 'cloud', 'moon', 'gum', 'oct', 'cog', 'spook', 'nova'];
  const BOSS_FLY = { cloud: 1, moon: 1, oct: 1, spook: 1, nova: 1 };
  const BOSS_HP = { mush: 12, lava: 12, snowk: 12, cloud: 12, moon: 14, gum: 12, oct: 13, cog: 13, spook: 14, nova: 16 };
  // damage a boss takes from each ability (anything else: 1; a spat star: 2)
  const BOSS_WEAK = { mush: { fire: 3, bomb: 2 }, lava: { ice: 3, bubble: 2 }, snowk: { fire: 3, bomb: 2 }, cloud: { leaf: 3, bubble: 2 }, moon: { blade: 3, bomb: 2, spark: 2 },
    gum: { stone: 3, bomb: 2 }, oct: { spark: 3, ice: 2 }, cog: { bomb: 3, stone: 2 }, spook: { blade: 3, leaf: 2 }, nova: { ice: 3, bomb: 2, blade: 2 } };
  const PW = 10, PH = 12, MAXHP = 6, MAXFLAP = 6, ACT_R = 300, COOP_SPAN = 230, EPS = 0.001;

  // ---- deterministic sine
  const SIN = new Float64Array(257);
  for (let i = 0; i <= 256; i++) SIN[i] = Math.round(Math.sin(i * Math.PI * 2 / 256) * 1e5) / 1e5;
  function sn(a) { let u = (a / 6.283185307179586) % 1; if (u < 0) u += 1; const f = u * 256, i = f | 0, r = f - i; return SIN[i] + (SIN[i + 1] - SIN[i]) * r; }
  const rnd = S => { S.rng = (Math.imul(S.rng, 1664525) + 1013904223) >>> 0; return S.rng / 4294967296; };
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // ---- level parsing
  function parse(lv) {
    const rows = lv.rows, H = rows.length, W = Math.max.apply(null, rows.map(r => r.length));
    const L = { id: lv.id, W, H, t: new Uint8Array(W * H), ents: [], start: null, goal: null, cps: [], medals: [], nCoin: 0, nSock: 0, doors: [], doorG: [], sockG: {}, sockN: [], meta: lv, medalAt: {}, boss: lv.boss || null };
    let grp = 0;
    for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) {
      const c = rows[y][x] || ' ', i = y * W + x;
      if (c === ' ' || c === '.') continue;
      if (CH[c] !== undefined) {
        L.t[i] = CH[c];
        if (c === 'c') L.nCoin++;
        if (c === 'G') L.goal = { x, y };
        if (c === 'K') L.cps.push({ x, y });
        if (c === 'o') { L.nSock++; L.sockG[i] = grp; L.sockN[grp] = (L.sockN[grp] || 0) + 1; }
        if (c === 'D') { if (!L.doorG[grp]) L.doorG[grp] = []; L.doorG[grp].push(i); L.doors.push(i); }
      } else if (c === 'P') L.start = { x, y };
      else if (ENEMY_CH[c]) L.ents.push({ k: c === 'W' ? 'boss' : ENEMY_CH[c], x, y });
    }
      if (L.doorG[grp] && L.doorG[grp].some(i => i % W === x)) grp++;
    }
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (L.t[y * W + x] === T.MEDAL) { L.medalAt[y * W + x] = L.medals.length; L.medals.push({ x, y }); }
    L.cps.sort((a, b) => a.x - b.x);
    // rooms: [x0, y0, x1, y1] in tiles (the camera never shows two at once); a stage without them is one room
    L.rooms = (lv.rooms || [[0, 0, W - 1, H - 1]]).map(r => r.slice()); L.multi = !!lv.rooms; L.bh = (L.rooms[0][3] + 1) * TS;
    // warp doors come in pairs [ax, ay, bx, by]; cannons: 'x,y' -> [vx, vy, frames]; a cannon with a fuse beside it only fires when the flame arrives
    L.warp = {}; for (const w of lv.warps || []) { L.warp[w[1] * W + w[0]] = [w[2], w[3]]; if (!w[4]) L.warp[w[3] * W + w[2]] = [w[0], w[1]]; }
    // the three medals keep their old places in the save (left to right along the road): a medal in a side room counts where its door is
    if (L.multi) { const rm = (x, y) => L.rooms.findIndex(r => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]), at = m => { const r = rm(m.x, m.y); if (!r) return m.x; const w = (lv.warps || []).find(q => rm(q[0], q[1]) === 0 && rm(q[2], q[3]) === r); return w ? w[0] : m.x; }; L.medals.sort((a, b) => at(a) - at(b)); L.medals.forEach((m, i) => { L.medalAt[m.y * W + m.x] = i; }); }
    L.can = {}; for (const c of lv.cannons || []) { const i = c[1] * W + c[0]; L.can[i] = { v: [c[2], c[3], c[4]], fuse: [i - 1, i + 1, i - W, i + W].some(j => L.t[j] === T.FUSE) }; }
    for (const e of L.ents) if (e.k === 'taiho') L.t[e.y * W + e.x] = T.BRICK;
    L.its = (lv.its || []).slice(); MO.dress(L); if (lv.startAt) L.start = { x: lv.startAt[0], y: lv.startAt[1] };
    return L;
  }

  // ---- state
  function newPlayer(x, y, id) {
    return { id, x, y, w: PW, h: PH, vx: 0, vy: 0, face: 1, on: false, coy: 0, jh: false, flaps: 0, puff: 0, hp: MAXHP, inv: 0, stun: 0, ab: null, held: null, inh: 0, pm: 0, cd: 0, act: 0, zap: 0,
      slash: 0, stone: 0, dead: 0, swim: false, sx: x, sy: y, gulp: 0, leaf: 0, fire: 0, flash: 0, ci: 0, slide: 0, guard: 0, fallT: 0, dive: 0, mv: null, mt: 0, chg: 0, run: 0, tapT: -99, tapD: 0, sup: 0, lol: 0, roll: 0, gal: 0, sng: 0, zzz: 0, cmb: 0 };
  }
  function newState(L, opts) {
    opts = opts || {};
    const as = opts.assist || {}, np = opts.players === 2 ? 2 : 1;
    const S = { L, f: 0, rng: (hashStr(L.id) ^ (opts.seed | 0)) >>> 0, mod: {}, en: [], pr: [], it: [], ps: [], vw: opts.vw || 320, cam: { x: 0 }, stars: 0, med: 0, hurts: 0, deaths: 0, kills: 0, copies: 0, drops: 0, abGot: 0, inhaled: 0,
      cpIdx: -1, bossDead: 0, res: null, sockOn: 0, sg: [], wipe: 0, ev: [], assist: { hearts: !!as.hearts }, snap: null, np, shake: 0, doorOpen: 0, abUse: {}, ch: null, chd: 0, tm: [], keys: 0, sw: 0, swT: 0, cpm: 0 };
    const st = L.start || { x: 2, y: L.H - 4 };
    for (let i = 0; i < np; i++) S.ps.push(newPlayer(st.x * TS + 3 + i * 12, st.y * TS + 4, i));
    if (opts.ab) S.ps[0].ab = opts.ab; if (opts.pal && np === 2) S.pal = 1;
    spawn(S); MO.start(S); if (opts.hard) { S.hard = 1; for (const e of S.en) if (e.k === 'boss' || e.mid) e.hp = e.max = Math.round((e.max || e.hp) * 1.6); }
    S.cam.x = camTarget(S); S.cam.y = camY(S);
    S.snap = snapOf(S);
    return S;
  }
  function mkEnemy(k, x, y) {
    const df = DEF[k];
    const e = { k, x: x * TS + (TS - df.w) / 2, y: y * TS + TS - df.h, w: df.w, h: df.h, vx: 0, vy: 0, dir: -1, t: (x * 5) % 40, s: 0, hp: df.hp || 1, dead: 0, rt: 0, fr: 0, hit: 0, pull: -9, on: false, ox: 0, oy: 0, inv: 0, ph: (x % 7) * 0.9 }; if (k === 'oni') { e.mid = 1; e.max = df.hp; }
    e.ox = e.x; e.oy = e.y;
    if (k === 'taiho') { e.x = x * TS; e.y = y * TS; e.ox = e.x; e.oy = e.y; e.t = 50 + (x * 3) % 40; }
    return e;
  }
  function spawn(S) {
    const L = S.L; S.en = [];
    for (const d of L.ents) {
      if (d.k === 'boss') {
        const bk = L.boss || 'mush', df = DEF[bk];
        const b = { k: 'boss', bk, x: d.x * TS + 8 - df.w / 2, y: d.y * TS + 16 - df.h, w: df.w, h: df.h, vx: 0, vy: 0, dir: -1, s: 0, t: 0, hp: BOSS_HP[bk], max: BOSS_HP[bk], inv: 0, dead: 0, ph: 1, hit: 0, on: false, n: 0, tx: 0, ty: 0, ox: 0, oy: 0, rt: 0, fr: 0, pull: -9 };
        b.ox = b.x; b.oy = b.y; S.en.push(b);
      } else { const e = mkEnemy(d.k, d.x, d.y); if (d.sup) { e.sup = 1; e.hp = 1; } S.en.push(e); }
    }
  }
  // the room around a point, and the camera's height inside it (only stages taller than one screen scroll up and down)
  function roomAt(S, x, y) { const tx = x / TS, ty = y / TS, R = S.L.rooms; for (const r of R) if (tx >= r[0] && tx < r[2] + 1 && ty >= r[1] - 1 && ty < r[3] + 1) return r; return R[0]; }
  function camY(S) { const L = S.L; if (L.H <= 13) return 0; const p = S.ps.find(q => !q.dead) || S.ps[0], r = roomAt(S, p.x + p.w / 2, p.y + p.h / 2); return Math.max(r[1] * TS, Math.min((r[3] + 1) * TS - 208, p.y + p.h / 2 - 118)); }
  function camTarget(S) {
    const L = S.L, vw = S.vw; let sx = 0, n = 0;
    for (const p of S.ps) if (!p.dead) { sx += p.x + p.w / 2 + p.face * vw * 0.06; n++; }
    if (!n) for (const p of S.ps) { sx += p.x; n++; }
    if (S.pal && !S.ps[0].dead) { n = 1; sx = S.ps[0].x + S.ps[0].w / 2 + S.ps[0].face * vw * 0.06; }
    if (L.multi) { const p = S.ps.find(q => !q.dead) || S.ps[0], r = roomAt(S, p.x + p.w / 2, p.y + p.h / 2), a = r[0] * TS, b = (r[2] + 1) * TS; return b - a <= vw ? (a + b - vw) / 2 : Math.max(a, Math.min(b - vw, sx / n - vw * 0.5)); }
    return Math.max(0, Math.min(L.W * TS - vw, sx / n - vw * 0.5));
  }

  // ---- cloning (the core is plain data; the static level is shared)
  const cl1 = o => { const r = {}; for (const k in o) r[k] = o[k]; if (o.mv) r.mv = Object.assign({}, o.mv); if (o.held) r.held = { n: o.held.n, k: o.held.k, ab: o.held.ab, sup: o.held.sup | 0 }; return r; };
  const clArr = a => a.map(cl1);
  function snapOf(S) { return { ps: clArr(S.ps), en: clArr(S.en), pr: [], it: clArr(S.it), mod: Object.assign({}, S.mod), stars: S.stars, med: S.med, rng: S.rng, sockOn: S.sockOn, sg: S.sg.slice(), bossDead: S.bossDead, cpIdx: S.cpIdx, doorOpen: S.doorOpen, ch: S.ch && { i: S.ch.i, x: S.ch.x }, chd: S.chd, tm: clArr(S.tm), keys: S.keys, sw: S.sw, cpm: S.cpm }; }
  function clone(S) {
    return { L: S.L, f: S.f, rng: S.rng, mod: Object.assign({}, S.mod), en: clArr(S.en), pr: clArr(S.pr), it: clArr(S.it), ps: clArr(S.ps), vw: S.vw, cam: { x: S.cam.x, y: S.cam.y }, tm: clArr(S.tm), keys: S.keys, sw: S.sw, swT: S.swT, cpm: S.cpm, moves: S.moves | 0, stars: S.stars, med: S.med, hurts: S.hurts, deaths: S.deaths, kills: S.kills,
      copies: S.copies, drops: S.drops, abGot: S.abGot, inhaled: S.inhaled, cpIdx: S.cpIdx, bossDead: S.bossDead, res: S.res && Object.assign({}, S.res), sockOn: S.sockOn, sg: S.sg.slice(), wipe: S.wipe, ev: [], assist: S.assist, snap: S.snap, np: S.np,
      shake: S.shake, doorOpen: S.doorOpen, abUse: Object.assign({}, S.abUse), ch: S.ch && { i: S.ch.i, x: S.ch.x }, chd: S.chd };
  }
  function restore(S) {
    const s = S.snap;
    S.ps = clArr(s.ps); S.en = clArr(s.en); S.it = clArr(s.it); S.pr = []; S.mod = Object.assign({}, s.mod); S.stars = s.stars; S.med = s.med; S.rng = s.rng; S.sockOn = s.sockOn; S.sg = s.sg.slice(); S.bossDead = s.bossDead; S.doorOpen = s.doorOpen; S.ch = s.ch && { i: s.ch.i, x: s.ch.x }; S.chd = s.chd; S.tm = clArr(s.tm); S.keys = s.keys; S.sw = s.sw; S.swT = 0; S.cpm = s.cpm;
    for (const p of S.ps) { p.can = 0; p.fly = 0; p.climb = 0; p.mv = null; p.mt = 0; p.slide = 0; p.dive = 0; p.guard = 0; p.chg = 0; p.hp = MAXHP; p.inv = 90; p.dead = 0; p.vx = 0; p.vy = 0; p.stone = 0; p.zap = 0; p.slash = 0; p.inh = 0; p.held = null; p.puff = 0; p.stun = 0; p.pm = 0; p.run = 0; p.roll = 0; p.gal = 0; p.zzz = 0; p.lol = 0; }
    S.wipe = 0; S.cam.x = camTarget(S); S.cam.y = camY(S);
  }

  // ---- tiles
  function tl(S, tx, ty) {
    const L = S.L;
    if (tx < 0 || tx >= L.W) return T.GROUND;
    if (ty < 0) return T.GROUND;
    if (ty >= L.H) return T.AIR;
    const i = ty * L.W + tx, m = S.mod[i];
    const t = m === undefined ? L.t[i] : m;
    if (t === T.RED) return S.sw ? T.REDX : t; if (t === T.BLUE) return S.sw ? t : T.BLUEX;       // the coloured blocks swap when a switch is hit
    return t;
  }
  function setTl(S, tx, ty, v) { S.mod[ty * S.L.W + tx] = v; }
  const solid = (S, tx, ty) => SOLID[tl(S, tx, ty)] === 1;
  const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const ev = (S, t, x, y, a) => { if (S.ev.length < 60) S.ev.push([t, x, y, a]); };
  function eachTile(S, x0, y0, x1, y1, fn) {
    const tx0 = Math.floor(x0 / TS), tx1 = Math.floor((x1 - EPS) / TS), ty0 = Math.floor(y0 / TS), ty1 = Math.floor((y1 - EPS) / TS);
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) fn(tx, ty, tl(S, tx, ty));
  }
  // an effect on tiles in a box: kinds = { tileId: replacementTile }
  function affect(S, x0, y0, x1, y1, kinds, evn) {
    let n = 0;
    eachTile(S, x0, y0, x1, y1, (tx, ty, t) => {
      if (kinds[t] !== undefined && tx >= 0 && tx < S.L.W && ty >= 0 && ty < S.L.H) { setTl(S, tx, ty, kinds[t]); n++; if (evn) ev(S, evn, tx * TS + 8, ty * TS + 8, t); }
    });
    return n;
  }
  // any blow opens star blocks, sets off bomb blocks and flips switches; fire also lights fuses
  function strike(S, x0, y0, x1, y1, fire) {
    eachTile(S, x0, y0, x1, y1, (tx, ty, t) => {
      if (t === T.STARB) { setTl(S, tx, ty, T.AIR); ev(S, 'star!', tx * TS + 8, ty * TS + 8); }
      else if (t === T.BOMBB) arm(S, tx, ty, 6);
      else if (t === T.SWITCH && S.f - S.swT > 24) { S.swT = S.f; S.sw ^= 1; ev(S, 'switch', tx * TS + 8, ty * TS + 8, S.sw); }
      else if (t === T.FUSE && fire) light(S, tx, ty);
    });
  }
  const timer = (S, i, k) => S.tm.some(q => q.i === i && q.k === k);
  function arm(S, tx, ty, d) { const i = ty * S.L.W + tx; if (!timer(S, i, 'b')) { S.tm.push({ k: 'b', i, t: d }); ev(S, 'arm', tx * TS + 8, ty * TS + 8); } }
  function light(S, tx, ty) { const i = ty * S.L.W + tx; if (!timer(S, i, 'f')) { S.tm.push({ k: 'f', i, t: 9 }); ev(S, 'fuse', tx * TS + 8, ty * TS + 8); } }
  // timers of tiles: b = a bomb block about to blow, f = a burning fuse, c = a floor that is giving way, r = a tile that comes back
  function stepTimers(S) {
    if (!S.tm.length) return; const W = S.L.W, out = [], old = S.tm; S.tm = out;
    for (const q of old) {
      if (--q.t > 0) { out.push(q); continue; }
      const tx = q.i % W, ty = (q.i / W) | 0;
      if (q.k === 'b') { S.mod[q.i] = T.AIR; explode(S, tx * TS + 8, ty * TS + 8, 1, 0, 1); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (tl(S, tx + a, ty + b) === T.BOMBB) arm(S, tx + a, ty + b, 7); }
      else if (q.k === 'f') {
        S.mod[q.i] = T.AIR; out.push({ k: 'r', i: q.i, t: 300, v: T.FUSE });
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = tl(S, tx + a, ty + b), j = (ty + b) * W + tx + a; if (t === T.FUSE) { if (!old.some(z => z.k === 'f' && z.i === j)) light(S, tx + a, ty + b); } else if (t === T.BOMBB) arm(S, tx + a, ty + b, 4); else if (t === T.CANNON) blast(S, j); }
      } else if (q.k === 'c') { S.mod[q.i] = T.AIR; ev(S, 'crumble', tx * TS + 8, ty * TS + 8); out.push({ k: 'r', i: q.i, t: 170, v: T.CRUMB }); }
      else if (q.k === 'r') { const b = { x: tx * TS, y: ty * TS, w: TS, h: TS }; if (q.v === T.CRUMB && S.ps.some(p => !p.dead && ov(p, b))) { q.t = 20; out.push(q); } else S.mod[q.i] = q.v; }
    }
  }
  // the cannon goes off: whoever sits inside flies
  function blast(S, i) { const c = S.L.can[i]; if (!c) return; const W = S.L.W, x = (i % W) * TS + 8, y = ((i / W) | 0) * TS + 8; ev(S, 'cannon', x, y); S.shake = Math.max(S.shake, 8); for (const p of S.ps) if (p.can === i + 1) { p.can = 0; p.fly = c.v[2]; p.vx = c.v[0]; p.vy = c.v[1]; p.fvx = c.v[0]; p.fvy = c.v[1]; p.x = x - p.w / 2; p.y = y - TS - p.h / 2; p.face = c.v[0] < 0 ? -1 : 1; p.inv = Math.max(p.inv, c.v[2] + 20); p.ck = i + 1; p.ckT = 40; } }
  const K_FIRE = { [T.ROPE]: T.AIR, [T.VINE]: T.AIR, [T.SNOW]: T.AIR }, K_CUT = { [T.VINE]: T.AIR }, K_BOMB = { [T.CRACK]: T.AIR, [T.ROPE]: T.AIR, [T.SNOW]: T.AIR }, K_STONE = { [T.CRACK]: T.AIR }, K_ICE = { [T.WATER]: T.ICEB };

  // ---- collision (shared by hero and creatures)
  function moveX(S, o) {
    o.x += o.vx; let hit = false;
    const ty0 = Math.floor(o.y / TS), ty1 = Math.floor((o.y + o.h - EPS) / TS);
    if (o.vx > 0) { const tx = Math.floor((o.x + o.w - EPS) / TS); for (let ty = ty0; ty <= ty1; ty++) if (solid(S, tx, ty)) { o.x = tx * TS - o.w; hit = true; break; } }
    else if (o.vx < 0) { const tx = Math.floor(o.x / TS); for (let ty = ty0; ty <= ty1; ty++) if (solid(S, tx, ty)) { o.x = (tx + 1) * TS; hit = true; break; } }
    if (hit) o.vx = 0;
    return hit;
  }
  function moveY(S, o, drop) {
    const py = o.y + o.h; o.y += o.vy; o.on = false;
    const tx0 = Math.floor(o.x / TS), tx1 = Math.floor((o.x + o.w - EPS) / TS);
    if (o.vy >= 0) {
      const ty = Math.floor((o.y + o.h - EPS) / TS);
      for (let tx = tx0; tx <= tx1; tx++) { const t = tl(S, tx, ty); if (SOLID[t] || ((t === T.ONEWAY || (t === T.LADDER && tl(S, tx, ty - 1) !== T.LADDER)) && !drop && py <= ty * TS + EPS)) { o.y = ty * TS - o.h; o.vy = 0; o.on = true; break; } }
    } else {
      const ty = Math.floor(o.y / TS);
      for (let tx = tx0; tx <= tx1; tx++) if (solid(S, tx, ty)) { o.y = (ty + 1) * TS; o.vy = 0; return true; }
    }
    return false;
  }

  // ---- helpers
  const cx = o => o.x + o.w / 2, cy = o => o.y + o.h / 2;
  function nearest(S, o) { let b = null, bd = 1e9; for (const p of S.ps) { if (p.dead) continue; const d = Math.abs(cx(p) - cx(o)) + Math.abs(cy(p) - cy(o)) * 0.5; if (d < bd) { bd = d; b = p; } } return b || S.ps[0]; }
  const near = (S, o, r) => S.ps.some(p => !p.dead && Math.abs(cx(p) - cx(o)) < r);
  // guard (crouching): blocks creatures and their shots, only a little push; spikes, water and falls (raw) go through
  function hurtP(S, p, src, dmg, raw) {
    if (p.inv > 0 || p.dead || p.stone > 0 || S.res || (!raw && MO.safe(p))) return false;
    p.zzz = 0; p.run = 0; p.roll = 0; p.gal = 0;
    if (!raw && p.guard > 0 && p.on) { p.inv = 16; p.vx = cx(p) < src ? -1.1 : 1.1; ev(S, 'guard', cx(p), cy(p)); return false; }
    if (!raw && (p.slide > 6 || p.dive > 0)) return false;
    S.hurts++; p.inv = 90; p.stun = 12; p.vy = -2.2; p.vx = (cx(p) < src ? -1.5 : 1.5); p.puff = 0; p.inh = 0; p.zap = 0; p.slash = 0; p.slide = 0; p.guard = 0; p.dive = 0; p.mv = null; p.chg = 0;
    if (!S.assist.hearts) { p.hp -= dmg || 1; if (p.hp <= 0) { p.hp = 0; p.dead = 1; p.held = null; ev(S, 'die', cx(p), cy(p)); } }
    ev(S, 'hurt', cx(p), cy(p));
    return true;
  }
  function spawnIt(S, k, x, y, o) { const it = Object.assign({ k, x, y, w: 10, h: 10, vx: 0, vy: -1.5, t: 0, on: false }, o || {}); S.it.push(it); return it; }
  function addPr(S, k, o) { const pr = Object.assign({ k, own: 0, x: 0, y: 0, w: 8, h: 8, vx: 0, vy: 0, t: 30, dmg: 1, who: 0, g: 0, ab: null, h: 8, hits: 0 }, o); S.pr.push(pr); return pr; }
  function killEnemy(S, e, by) {
    e.dead = 1; e.rt = 0; e.pull = -9; S.kills++; ev(S, 'kill', cx(e), cy(e), e.k);
    if (e.k === 'bakuda' && by !== 'boom') explode(S, cx(e), cy(e), 1, 0);
  }
  function hurtEnemy(S, e, dmg, ab, src) {
    if (e.dead || e.inv > 0) return;
    if (e.k === 'boss') return hurtBoss(S, e, dmg, ab);
    if (e.mid) return hurtMid(S, e, dmg, ab);
    if (e.k === 'taiho' || e.k === 'gia') { ev(S, 'clang', cx(e), cy(e)); return; }
    if (ab === 'ice') { if (e.fr <= 0) { e.fr = 150; e.hit = 8; e.inv = 6; ev(S, 'freeze', cx(e), cy(e)); } return; }      // ice freezes (harmless, can be shattered)
    if (e.fr > 0) dmg = Math.max(dmg, e.hp);                                                                        // anything shatters a frozen creature
    e.hp -= dmg; e.hit = 8; e.inv = 6;
    if (e.hp <= 0) killEnemy(S, e, src); else ev(S, 'hit', cx(e), cy(e));
  }
  // a mid-boss: when it is beaten it sits there dazed, and can be inhaled for the strong ability it carries
  function hurtMid(S, e, dmg, ab) { if (e.s === 5) return; e.hp -= ab === 'star' ? dmg + 1 : dmg; e.hit = 10; e.inv = 16; if (e.hp <= 0) { e.hp = 1; e.s = 5; e.n = 0; e.vx = 0; ev(S, 'middown', cx(e), cy(e)); S.kills++; S.shake = 14; if (!S.en.some(q => q.mid && !q.dead && q.s !== 5)) openGates(S); } else ev(S, 'bosshit', cx(e), cy(e), 0); }
  function openGates(S) { const L = S.L; for (let i = 0; i < L.t.length; i++) if (L.t[i] === T.GATE && S.mod[i] === undefined) { S.mod[i] = T.AIR; ev(S, 'door', (i % L.W) * TS + 8, ((i / L.W) | 0) * TS + 8); } }
  function hurtBoss(S, b, dmg, ab) {
    if (b.dead || b.inv > 0 || b.s === 9 || (b.bk === 'spook' && b.s === 1)) return;
    const w = BOSS_WEAK[b.bk];
    const d = ab === 'star' ? Math.max(dmg, 2) : (ab && w[ab]) || dmg;
    if (b.bk === 'lava' && b.s === 0 && ab !== 'bubble') { ev(S, 'clang', cx(b), cy(b)); b.inv = 10; return; }       // the shell is hard
    if (b.bk === 'cog' && b.s !== 3 && !(ab && w[ab])) { ev(S, 'clang', cx(b), cy(b)); b.inv = 10; return; }                       // armour: only the weak abilities hurt, others only while it is dizzy
    if (b.bk === 'cloud' && ab === 'spark') { ev(S, 'clang', cx(b), cy(b)); b.inv = 10; return; }                   // thunder does not hurt a thundercloud
    b.hp -= d; b.hit = 10; b.inv = 24; ev(S, 'bosshit', cx(b), cy(b), d >= 3 ? 1 : 0);
    const ph = b.hp > b.max * 0.66 ? 1 : b.hp > b.max * 0.33 ? 2 : 3;
    if (b.hp <= 0) { b.dead = 1; S.bossDead = 1; S.kills++; ev(S, 'bossdown', cx(b), cy(b)); spawnIt(S, 'heart', cx(b) - 5, cy(b) - 5); spawnIt(S, 'heart', cx(b) + 10, cy(b) - 5); S.pr = S.pr.filter(p => p.own === 0); S.shake = 30; return; }
    if (ph !== b.ph) { b.ph = ph; b.s = b.bk === 'lava' ? 0 : 0; b.t = 0; ev(S, 'phase', cx(b), cy(b), ph); spawnIt(S, 'heart', cx(b) - 5, b.y - 10); S.shake = 14; }
  }
  function explode(S, x, y, own, ownerId, block) {
    ev(S, 'boom', x, y); S.shake = Math.max(S.shake, 8); strike(S, x - 26, y - 26, x + 26, y + 26, 1);
    affect(S, x - 28, y - 28, x + 28, y + 28, K_BOMB, 'crack');
    for (const e of S.en) if (!e.dead && Math.abs(cx(e) - x) < 30 && Math.abs(cy(e) - y) < 30) hurtEnemy(S, e, 3, 'bomb', 'boom');
    for (const p of S.ps) if (own && !p.dead && Math.abs(cx(p) - x) < 24 && Math.abs(cy(p) - y) < 24) hurtP(S, p, x, 1);
  }
  function checkDoor(S, g) {
    const need = S.L.sockN[g] || 0, ds = S.L.doorG[g];
    if (!ds || !need || (S.sg[g] | 0) < need || (S.doorOpen >> g) & 1) return;
    S.doorOpen |= 1 << g; for (const i of ds) S.mod[i] = T.AIR; ev(S, 'door', (ds[0] % S.L.W) * TS + 8, Math.floor(ds[0] / S.L.W) * TS + 8);
  }

  // ---- the hero
  function mouth(p) { return { x: p.face > 0 ? p.x + p.w : p.x, y: p.y + 3 }; }
  function stepPlayer(S, p) {
    const m = p.in, prev = p.pm; p.pm = m;
    const edge = b => (m & b) && !(prev & b);
    if (p.dead) { p.dead++; p.vy = -0.2; p.vx = 0; p.y = Math.max(-6, p.y + p.vy); return; }
    if (p.inv > 0) p.inv--; if (p.stun > 0) p.stun--; if (p.cd > 0) p.cd--; if (p.gulp > 0) p.gulp--; if (p.flash > 0) p.flash--;
    const L = S.L, W = L.W * TS;
    if (p.ckT > 0 && --p.ckT === 0) p.ck = 0;
    if (p.can) { // inside a cannon: safe, waits for the flame (or fires by itself when there is no fuse); jump climbs out
      const i = p.can - 1, c = L.can[i]; p.x = (i % L.W) * TS + 8 - p.w / 2; p.y = ((i / L.W) | 0) * TS - 2; p.vx = 0; p.vy = 0; p.inv = Math.max(p.inv, 2); p.canT++; p.on = false;
      if (edge(B.J) && p.canT > 8) { p.ck = p.can; p.ckT = 40; p.can = 0; p.vy = -3; p.y -= 8; } else if (!c.fuse && p.canT > 34) blast(S, i); return;
    }
    if (p.fly > 0) { // shot out of a cannon: a straight flight that knocks creatures out and breaks star blocks
      p.fly--; p.vx = p.fvx; p.vy = p.fvy; strike(S, p.x - 4, p.y - 4, p.x + p.w + 4, p.y + p.h + 4); for (const e of S.en) if (!e.dead && e.k !== 'boss' && ov({ x: p.x - 4, y: p.y - 4, w: p.w + 8, h: p.h + 8 }, e)) hurtEnemy(S, e, 3, 'body');
      const h = moveX(S, p); moveY(S, p); if (h || p.on || (p.fvy < 0 && p.vy === 0)) p.fly = 0; if (!p.fly) { p.vx = p.fvx * 0.5; p.vy = Math.min(0, p.fvy * 0.5); p.flaps = 0; } p.pmJ = 0; return;
    }
    const cxp = cx(p), cyp = cy(p);
    // warp doors: up while standing in front of one
    if (p.on && edge(B.U) && L.multi) { const w = L.warp[Math.floor((p.y + p.h - 2) / TS) * L.W + Math.floor(cxp / TS)]; if (w) { for (const q of S.ps) if (!q.dead) { q.x = w[0] * TS + 8 - q.w / 2; q.y = (w[1] + 1) * TS - q.h; q.vx = 0; q.vy = 0; q.sx = q.x; q.sy = q.y; q.puff = 0; q.slide = 0; q.inv = Math.max(q.inv, 30); } S.cam.x = camTarget(S); S.cam.y = camY(S); S.pr = S.pr.filter(q => q.own === 0 && q.t < 0); ev(S, 'enter', cx(p), cy(p)); return; } }
    // ladders: up or down to climb, jump to let go
    const lad = tl(S, Math.floor(cxp / TS), Math.floor((p.y + p.h - 3) / TS)) === T.LADDER, ladB = tl(S, Math.floor(cxp / TS), Math.floor((p.y + p.h + 2) / TS)) === T.LADDER;
    if (!p.climb && !p.held && !p.stun && !p.stone && !p.mt && ((lad && (m & B.U)) || (ladB && !lad && (m & B.D) && p.on))) { p.climb = 1; p.puff = 0; p.slide = 0; p.vx = 0; if (!lad) p.y += 4; }
    if (p.climb) {
      const j = edge(B.J) && !(m & B.U); if (!lad && !ladB || p.stun || j) { p.climb = 0; if (j) { p.vy = -2.8; p.flaps = 0; ev(S, 'jump', cxp, p.y + p.h); } }
      else { const tx = Math.floor(cxp / TS) * TS + 8 - p.w / 2; p.x += Math.max(-1.5, Math.min(1.5, tx - p.x)); p.vy = (m & B.U) ? -1.35 : (m & B.D) ? 1.6 : 0; p.vx = 0; p.flaps = 0; p.fallT = 0; if ((m & B.U) && !lad) { p.vy = -1.35; } const d = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0); if (d) p.face = d; const go = p.vy; moveY(S, p, true); if (go > 0 && p.on) p.climb = 0; else if (go < 0 && tl(S, Math.floor(cxp / TS), Math.floor((p.y + p.h - 1) / TS)) !== T.LADDER) { p.climb = 0; p.vy = -1.6; } if (d && !(m & (B.U | B.D))) { p.climb = 0; p.vx = d * 1.2; } return; }
    }
    p.swim = p.ab === 'bubble' && (tl(S, Math.floor(cxp / TS), Math.floor(cyp / TS)) === T.WATER || tl(S, Math.floor(cxp / TS), Math.floor((p.y + p.h - 3) / TS)) === T.WATER);
    const dx = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0);
    const busy = p.stone > 0 || p.mt > 0 && p.mv && p.mv.lock > 0 || p.zzz > 0 || p.roll > 0 || p.gal > 0;
    // a quick double tap (or the stick pushed all the way) runs; letting go, turning or a wall ends it
    if (dx && (edge(dx > 0 ? B.R : B.L))) { if (S.f - p.tapT < 15 && p.tapD === dx && p.on) { p.run = dx; ev(S, 'dash', cxp, p.y + p.h); } p.tapT = S.f; p.tapD = dx; }
    if (dx && (m & B.RUN) && p.on && !p.run && !p.held) { p.run = dx; ev(S, 'dash', cxp, p.y + p.h); }
    if (p.run && (dx !== p.run || p.stun || p.puff || p.held || p.guard || p.swim || p.inh)) p.run = 0;
    // crouch = guard; crouch + jump = slide (on a thin floor it still drops through)
    p.guard = (m & B.D) && p.on && !busy && !p.stun && !p.held && !p.slide && !(m & B.ACT) && !p.zap && !p.slash ? Math.min(99, p.guard + 1) : 0;
    if (p.slide > 0) { p.slide--; if (!p.on) p.slide = 0; }
    const under = p.on ? tl(S, Math.floor(cxp / TS), Math.floor((p.y + p.h + 1) / TS)) : 0, slip = under === T.SLIP;
    // ---- horizontal
    if (p.slide > 0) p.vx = p.face * (1.1 + 2.1 * p.slide / 22);
    else if (p.guard > 0) { p.vx *= slip ? 0.98 : 0.78; if (Math.abs(p.vx) < 0.05) p.vx = 0; if (dx) p.face = dx; }
    else if (!p.stun && !busy) {
      const slow = p.held ? 0.7 : p.inh > 0 || p.zap > 0 || p.slash > 0 ? 0.5 : 1;
      const mx = (p.puff ? 1.15 : p.run ? 2.15 : 1.4) * slow, acc = p.on ? (slip ? 0.05 : 0.22) : 0.12;
      if (dx) { p.vx += dx * acc; if (Math.abs(p.vx) > mx) p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx) - mx, 0.3); if (!p.inh && !p.slash) p.face = dx; }
      else { const fr = p.on ? (slip ? 0.022 : 0.2) : 0.05; if (Math.abs(p.vx) <= fr) p.vx = 0; else p.vx -= Math.sign(p.vx) * fr; }
    } else if (busy) p.vx *= 0.8;
    // ---- vertical: jump, flap (puff), swim
    if (p.on) { p.coy = 5; p.flaps = 0; p.puff = 0; } else if (p.coy > 0) p.coy--;
    const jp = edge(B.J); if (p.ab === null) { p.mv = null; p.mt = 0; p.chg = 0; }
    const nearGround = () => { if (p.vy <= 0.6 || p.flaps || p.puff) return false; const y = p.y + p.h; for (const x of [p.x + 1, p.x + p.w - 1]) { const ty = Math.floor((y + 7) / TS), t = tl(S, Math.floor(x / TS), ty); if ((SOLID[t] || t === T.ONEWAY) && y <= ty * TS + 1) return true; } return false; }; // the button came a moment before landing: that is a jump, not a flap
    if (!p.stun && !busy && jp && p.guard > 0 && under !== T.ONEWAY) { p.slide = 22; p.guard = 0; ev(S, 'slide', cxp, p.y + p.h); }
    else if (!p.stun && !busy && jp && !p.slide) {
      if (nearGround()) p.coy = Math.max(p.coy, 1);
      if (p.coy > 0 && p.vy >= 0 && !p.swim) { p.dive = 0; p.vy = -3.55; p.jh = true; p.coy = 0; p.on = false; ev(S, 'jump', cxp, p.y + p.h); }
      else if (p.swim) { p.vy = -1.6; ev(S, 'swim', cxp, cyp); }
      else if (!p.held && p.flaps < MAXFLAP) { p.vy = -2.6; p.flaps++; p.puff = 1; p.jh = false; p.inh = 0; p.dive = 0; p.fallT = 0; ev(S, 'flap', cxp, cyp); }
    }
    if (!(m & B.J)) { if (p.jh && p.vy < -1.4) p.vy *= 0.55; p.jh = false; }
    let g = 0.22, fall = 3.4;
    if (p.swim) { g = 0.06; fall = 0.8; } else if (p.puff) { g = p.vy > 0 ? 0.1 : 0.14; fall = 0.85; if ((m & B.D) && p.vy > 0) { p.puff = 0; } }
    if (busy) { g = 0.55; fall = 5.2; }
    if (p.vy < fall) p.vy = Math.min(fall, p.vy + g); else p.vy = fall;
    // a long drop turns into a head-first dive that knocks creatures out and bounces
    if (p.on || p.puff || p.swim || p.stun || busy) { if (p.on) p.dive = 0; p.fallT = 0; } else if (p.vy >= 3.2 && ++p.fallT > 16 && !p.dive) { p.dive = 1; ev(S, 'dive', cxp, cyp); }
    if (p.slide > 0 || p.dive > 0) for (const e of S.en) if (!e.dead && e.k !== 'boss' && !e.mid && ov({ x: p.x - 3, y: p.y, w: p.w + 6, h: p.h + 3 }, e)) { const v = e.hp; hurtEnemy(S, e, 1, 'body'); if (p.dive && (e.dead || e.hp < v)) { p.vy = -2.6; p.dive = 0; p.fallT = 0; p.inv = Math.max(p.inv, 12); } }
    if (p.slide > 0) strike(S, p.x - 3, p.y + 2, p.x + p.w + 3, p.y + p.h - 1); else if (p.dive > 0) strike(S, p.x + 1, p.y + p.h, p.x + p.w - 1, p.y + p.h + 4);
    // ---- inhale / attack / spit
    if (!p.stun) useAction(S, p, m, edge);
    MO.pre(S, p, m, edge);
    // ---- swallow / drop
    if (edge(B.SW) && !p.stun) {
      if (p.held) {
        const h = p.held; p.held = null; p.gulp = 14;
        if (h.ab) { p.ab = h.ab; p.sup = h.sup ? MO.SUP_T : 0; p.sng = 0; if (h.ab === 'nap') p.zzz = 200; if (h.sup) { ev(S, 'super', cxp, cyp, h.ab); S.supers = (S.supers | 0) + 1; } S.copies++; S.abGot |= 1 << ABS.indexOf(h.ab); p.flash = 24; ev(S, 'copy', cxp, cyp, h.ab); } else ev(S, 'gulp', cxp, cyp);
      } else if (p.ab) {
        const a = p.ab; p.ab = null; p.sup = 0; p.roll = 0; p.gal = 0; p.zzz = 0; p.sng = 0; p.zap = 0; p.slash = 0; p.stone = 0; S.drops++; spawnIt(S, 'candy', cxp - 5 + p.face * 10, p.y - 6, { ab: a, wait: 26, vx: p.face * 0.8 }); ev(S, 'drop', cxp, cyp, a);
      }
    }
    // ---- move
    if (p.stone > 0) { p.stone++; }
    moveX(S, p);
    { let ride = (under === T.BELTR ? 0.55 : under === T.BELTL ? -0.55 : 0) + windAt(S, cxp, cyp);        // belts and gusts carry the hero along
      if (ride && !busy) { const v = p.vx; p.vx = ride; moveX(S, p); p.vx = v; } }
    const wasVy = p.vy;
    moveY(S, p, (m & B.D) && (m & B.J) && !busy);
    if (p.on) { const ty = Math.floor((p.y + p.h + 1) / TS); for (const x of [p.x + 1, p.x + p.w - 1]) { const tx = Math.floor(x / TS), t = tl(S, tx, ty), i = ty * L.W + tx; if (t === T.CRUMB && !timer(S, i, 'c')) { S.tm.push({ k: 'c', i, t: 30 }); ev(S, 'shaky', tx * TS + 8, ty * TS); } else if (t === T.CANNON && L.can[i] && p.ck !== i + 1 && !p.held && Math.abs(cx(p) - tx * TS - 8) < 7) { p.can = i + 1; p.canT = 0; p.puff = 0; p.slide = 0; p.guard = 0; ev(S, 'load', tx * TS + 8, ty * TS); break; } } }
    if (S.keys > 0) for (const x of [p.x - 2, p.x + p.w + 1]) { const tx = Math.floor(x / TS), ty = Math.floor(cy(p) / TS); if (tl(S, tx, ty) === T.LOCK) { S.keys--; let a = ty, b = ty; while (tl(S, tx, a - 1) === T.LOCK) a--; while (tl(S, tx, b + 1) === T.LOCK) b++; for (let y = a; y <= b; y++) setTl(S, tx, y, T.AIR); ev(S, 'unlock', tx * TS + 8, ty * TS + 8); } }
    if (p.stone > 0 && p.on && wasVy > 1) stoneLand(S, p);
    if (p.stone > 0 && !p.on && wasVy > 0) {                       // crush the cracked block under the feet while falling
      if (affect(S, p.x, p.y + p.h, p.x + p.w, p.y + p.h + 2, K_STONE, 'crack')) { p.vy = wasVy; }
    }
    if (p.stone > 40 || (p.stone > 8 && p.on)) { if (p.on || p.stone > 40) { p.stone = 0; } }
    if (p.x < 0) { p.x = 0; p.vx = 0; } if (p.x + p.w > W) { p.x = W - p.w; p.vx = 0; }
    // ---- remember a safe spot
    if (p.on && p.stone === 0) { const tx = Math.floor(cx(p) / TS), ty = Math.floor((p.y + p.h) / TS); const b = tl(S, tx, ty); if (SOLID[b] && b !== T.ICEB && tl(S, tx, ty - 1) !== T.SPIKE && tl(S, tx - 1, ty) !== T.WATER && tl(S, tx + 1, ty) !== T.WATER) { p.sx = p.x; p.sy = p.y; } }
    // ---- hazards
    let hz = 0;
    eachTile(S, p.x + 1, p.y + 1, p.x + p.w - 1, p.y + p.h - 1, (tx, ty, t) => { if (t === T.SPIKE) hz = 1; else if (t === T.WATER && p.ab !== 'bubble' && p.stone === 0) hz = Math.max(hz, 2); });
    if (hz === 1) hurtP(S, p, cx(p) + (p.vx >= 0 ? 1 : -1) * 6, 1, 1);
    else if (hz === 2 && p.inv < 60) { if (hurtP(S, p, cx(p), 1, 1) || p.inv < 1) { ev(S, 'splash', cx(p), cy(p)); } if (!p.dead) { p.x = p.sx; p.y = p.sy; p.vx = 0; p.vy = 0; p.inv = Math.max(p.inv, 70); } }
    if (p.y > (L.multi ? (roomAt(S, p.sx + 5, p.sy + 5)[3] + 1) * TS : L.H * TS) + 14) {
      ev(S, 'fall', cx(p), L.H * TS);
      hurtP(S, p, cx(p), 1, 1); p.inv = 70;
      if (!p.dead) { p.x = p.sx; p.y = p.sy; p.vx = 0; p.vy = 0; }
    }
  }
  function windAt(S, x, y) { const w = S.L.meta.wind; if (!w || y > S.L.bh) return 0; const tx = Math.floor(x / TS); for (const z of w) if (tx >= z[0] && tx <= z[1]) return z[2]; return 0; }
  // a chasing wall (the "auto scroll" stages): it starts when a hero enters the zone and sweeps along; whoever it catches is hurt and shoved ahead
  function stepChase(S, zs) {
    if (!S.ch) {
      for (let i = 0; i < zs.length; i++) if (!((S.chd >> i) & 1) && S.ps.some(q => !q.dead && cy(q) < S.L.bh && cx(q) >= (zs[i][0] + 3) * TS && cx(q) < zs[i][1] * TS)) { S.ch = { i, x: zs[i][0] * TS - 60 }; ev(S, 'chase', S.ch.x, 80); break; }
      return;
    }
    const z = zs[S.ch.i]; S.ch.x += z[2];
    if (S.ch.x > z[1] * TS) { S.chd |= 1 << S.ch.i; S.ch = null; return; }
    for (const q of S.ps) if (!q.dead && cy(q) < S.L.bh && cx(q) < S.ch.x + 4) { hurtP(S, q, S.ch.x - 20, 1); if (!q.dead) { q.vx = Math.max(q.vx, 2.6); q.stun = 0; } }
  }
  function stoneLand(S, p) {
    ev(S, 'quake', cx(p), p.y + p.h); S.shake = Math.max(S.shake, 6);
    const fy = Math.floor((p.y + p.h - 2) / TS);
    affect(S, p.x - 2, p.y + p.h, p.x + p.w + 2, p.y + p.h + 3, K_STONE, 'crack');
    affect(S, p.x - 34, fy * TS, p.x + p.w + 34, fy * TS + TS, K_STONE, 'crack'); strike(S, p.x - 20, p.y, p.x + p.w + 20, p.y + p.h + 4);
    for (const e of S.en) if (!e.dead && Math.abs(cx(e) - cx(p)) < 34 && Math.abs(e.y + e.h - (p.y + p.h)) < 18) hurtEnemy(S, e, e.k === 'boss' ? 2 : 3, 'stone');
    p.stone = Math.max(p.stone, 34);
  }
  function useAction(S, p, m, edge) {
    const held = (m & B.ACT) > 0, ae = edge(B.ACT), mo = mouth(p);
    if (p.stone > 0) return;
    if (p.ab) { p.inh = 0; useAbility(S, p, held, ae, mo); return; }
    if (p.held && (ae || !held || p.inh <= 0 || (p.held.n | 0) >= 2)) { // two creatures at once spit out as one big star that goes through everything
      p.inh = 0; if (ae) { const big = (p.held.n | 0) >= 2; addPr(S, 'star', { x: mo.x - (big ? 6 : 3), y: mo.y - (big ? 5 : 0), w: big ? 16 : 8, h: big ? 16 : 8, vx: p.face * 3.4, t: big ? 90 : 60, dmg: big ? 4 : 2, big: big ? 1 : 0, who: p.id, ab: 'star' }); ev(S, 'spit', mo.x, mo.y, p.held.k); p.held = null; } return; }
    if (p.puff) { p.inh = 0; if (ae) { addPr(S, 'air', { x: mo.x - 3, y: mo.y, w: 10, h: 10, vx: p.face * 2.6, t: 14, dmg: 1, who: p.id, ab: 'air' }); p.puff = 0; p.vy = Math.min(p.vy, 0.5); ev(S, 'puffout', mo.x, mo.y); } return; }
    if (held && p.on !== undefined) {
      p.inh++; if (p.inh === 1) ev(S, 'inhale', mo.x, mo.y);
      const strong = p.inh > 70 && !p.held, R = strong ? 96 : 62; if (p.inh === 71 && strong) ev(S, 'inhale2', mo.x, mo.y);
      const x0 = p.face > 0 ? mo.x : mo.x - R, x1 = p.face > 0 ? mo.x + R : mo.x, my = p.y + p.h / 2;
      const grab = (o, inh) => {
        const ox = cx(o), oy = cy(o);
        if (ox < x0 || ox > x1) return false;
        const d = Math.abs(ox - mo.x), reach = 10 + d * (strong ? 0.5 : 0.35);
        if (Math.abs(oy - my) > reach) return false;
        o.pull = S.f;
        const mx = mo.x - p.face * 2 - ox, my2 = my - oy, len = Math.hypot(mx, my2) || 1, sp = Math.min(len, 1.6 + (R - d) / 40);
        o.x += mx / len * sp; o.y += my2 / len * sp;
        if (len < 9) { if (p.held) { p.held.n = 2; if (inh && DEF[o.k] && DEF[o.k].ab) p.held.ab = DEF[o.k].ab; } else p.held = { n: strong && inh && !DEF[o.k].inh ? 2 : 1, k: o.k, ab: inh ? (o.mid ? S.L.meta.midAb || 'stone' : DEF[o.k] && DEF[o.k].ab) || null : null }; if (o.sup) p.held.sup = 1; if (o.mid) o.rt = -1e9; S.inhaled++; ev(S, 'gulp', ox, oy, o.k); return true; }
        return false;
      };
      let got = false;
      for (const e of S.en) { if (got) break; if (e.dead || !DEF[e.k] || !(DEF[e.k].inh || strong && DEF[e.k].big || e.s === 5 && e.mid) || e.k === 'boss') continue; if (grab(e, true)) { e.dead = 1; e.rt = e.mid ? -1e9 : 0; e.pull = -9; got = true; } }
      for (const q of S.pr) { if (got) break; if (q.own !== 1 || !q.inh) continue; if (grab(q, false)) { q.t = 0; got = true; } }
      for (const it of S.it) { if (got) break; if (it.k === 'ball') continue; }
    } else p.inh = 0;
  }
  // every copy ability has more than one move: the button alone, up + button, down + button in the air, and for some: hold and let go.
  // t = frames, lock = the hero cannot steer meanwhile
  const MOVES = {
    fire: { up: { n: 'uFire', t: 26 }, air: { n: 'aFire', t: 34, lock: 1 } }, ice: { up: { n: 'uIce', t: 30 }, air: { n: 'aIce', t: 30 } },
    spark: { up: { n: 'uSpark', t: 24 }, air: { n: 'aSpark', t: 26, lock: 1 }, chg: { n: 'cSpark', t: 10 } }, blade: { up: { n: 'uBlade', t: 22 }, air: { n: 'aBlade', t: 40, lock: 1 }, chg: { n: 'cBlade', t: 14 } },
    stone: { up: { n: 'uStone', t: 24, lock: 1 } }, leaf: { up: { n: 'uLeaf', t: 46 }, air: { n: 'aLeaf', t: 40 } },
    bubble: { up: { n: 'uBubble', t: 14 }, air: { n: 'aBubble', t: 30 } }, bomb: { up: { n: 'uBomb', t: 10 }, air: { n: 'aBomb', t: 10 } },
  };
  const CHARGE = 42;
  function startMove(S, p, mv) { p.mv = { n: mv.n, lock: mv.lock | 0, t: mv.t }; p.mt = mv.t; p.chg = 0; p.zap = 0; p.slash = 0; p.fire = 0; p.puff = 0; p.cd = mv.t + 6; { const mi = MOVE_IDS.indexOf(mv.n); if (mi >= 0 && mi < 31) S.moves = (S.moves | 0) | (1 << mi); } ev(S, 'move', cx(p), cy(p), mv.n); }
  const MOVE_IDS = []; for (const a in MOVES) for (const k in MOVES[a]) MOVE_IDS.push(MOVES[a][k].n);
  const area = (S, p, x, y, w, h, dmg, ab, tiles, evn) => { const b = { x, y, w, h }; for (const e of S.en) if (!e.dead && ov(b, e)) hurtEnemy(S, e, dmg, ab, 'move'); if (tiles) affect(S, x, y, x + w, y + h, tiles, evn); strike(S, x, y, x + w, y + h, ab === 'fire'); for (const q of S.pr) if (q.own === 1 && q.inh && ov(b, q)) q.t = 0; collectBox(S, p, b); };
  const sockets = (S, rx, ry, r) => eachTile(S, rx - r, ry - r, rx + r, ry + r, (tx, ty, t) => { if (t === T.SOCKET && Math.hypot(tx * TS + 8 - rx, ty * TS + 8 - ry) < r + 2) { setTl(S, tx, ty, T.SOCKON); S.sockOn++; const g = S.L.sockG[ty * S.L.W + tx]; S.sg[g] = (S.sg[g] | 0) + 1; ev(S, 'sock', tx * TS + 8, ty * TS + 8); checkDoor(S, g); } });
  function stepMove(S, p) {
    const n = p.mv.n, t = p.mv.t - p.mt, x = cx(p), y = cy(p), f = p.face, last = p.mt === 1, hit3 = t % 8 === 2; p.mt--;
    if (MO.move(S, p, n, t, x, y, f)) { /* more.js */ }
    else if (n === 'uFire') { if (t % 3 === 0) addPr(S, 'flame', { x: x - 5 + f * 2, y: p.y - 8, w: 10, h: 10, vx: f * 0.35 + sn(t * 0.5) * 0.4, vy: -2.4, t: 20, who: p.id, ab: 'fire' }); }
    else if (n === 'aFire') { p.vx = f * 1.9; p.vy = Math.min(3, 0.4 + t * 0.14); if (hit3 || t === 0) area(S, p, x - 13, y - 13, 26, 26, 2, 'fire', K_FIRE, 'burn'); if (p.on && t > 2) { p.vy = -2; p.mt = 0; } }
    else if (n === 'uIce') { p.vx *= 0.7; if (hit3) area(S, p, x - 30, y - 22, 60, 34, 1, 'ice', K_ICE, 'freeze'); }
    else if (n === 'aIce') { p.vy = Math.min(p.vy, 0.5); if (t % 9 === 1) addPr(S, 'icebr', { x: x - 6 + ((t / 9 | 0) - 1) * 5, y: p.y + p.h, w: 12, h: 12, vx: ((t / 9 | 0) - 1) * 0.5, vy: 2.6, t: 26, who: p.id, ab: 'ice' }); }
    else if (n === 'uSpark') { if (hit3) { area(S, p, x - 9, p.y - 62, 18, 64, 1, 'spark'); for (let i = 0; i < 4; i++) sockets(S, x, p.y - 8 - i * 16, 14); } }
    else if (n === 'aSpark') { p.vy = t < 5 ? -0.6 : 4.4; p.vx = 0; if (hit3) area(S, p, x - 12, y - 8, 24, 26, 2, 'spark'); sockets(S, x, y, 16); if (p.on && t > 5) { area(S, p, x - 30, p.y - 6, 60, 20, 2, 'spark'); sockets(S, x, y, 30); ev(S, 'zap', x, y); p.mt = 0; } else if (last && !p.on) p.mt = 2; }
    else if (n === 'cSpark') { if (t === 0) addPr(S, 'zball', { x: f > 0 ? p.x + p.w : p.x - 16, y: y - 8, w: 16, h: 16, vx: f * 2.2, t: 80, dmg: 3, who: p.id, ab: 'spark' }); }
    else if (n === 'uBlade') { if (t === 0) p.vy = -3.3; if (t < 14 && t % 6 === 0) area(S, p, x - 12 + f * 6, p.y - 16, 26, 32, 2, 'blade', K_CUT, 'cut'); }
    else if (n === 'aBlade') { p.vy = Math.min(p.vy, 1.1); p.vx = f * 1.2; if (t % 6 === 0) area(S, p, x - 18, y - 12, 36, 24, 1, 'blade', K_CUT, 'cut'); if (p.on && t > 4) p.mt = 0; }
    else if (n === 'cBlade') { if (t === 2) addPr(S, 'beam', { x: f > 0 ? p.x + p.w : p.x - 12, y: y - 13, w: 12, h: 26, vx: f * 3.6, t: 44, dmg: 3, who: p.id, ab: 'blade' }); }
    else if (n === 'uStone') { if (t === 0) { p.vy = -3.6; ev(S, 'quake', x, p.y + p.h); } if (t < 16 && t % 5 === 0) area(S, p, x - 11, p.y - 14, 22, 28, 3, 'stone', K_STONE, 'crack'); }
    else if (n === 'uLeaf') { if (t % 10 === 0) area(S, p, x - 24, y - 20, 48, 40, 1, 'leaf', K_CUT, 'cut'); p.inv = Math.max(p.inv, 3); }
    else if (n === 'aLeaf') { p.vy = Math.min(p.vy, 0.35); if (t % 10 === 1) addPr(S, 'air', { x: x - 5, y: p.y + p.h - 2, w: 12, h: 10, vx: sn(t) * 0.6, vy: 2.6, t: 16, dmg: 1, who: p.id, ab: 'leaf' }); }
    else if (n === 'uBubble') { if (t % 5 === 0 && t < 13) addPr(S, 'bub', { x: x - 6 + (t / 5 - 1) * 9, y: p.y - 10, w: 12, h: 12, vx: (t / 5 - 1) * 0.5, vy: -1.5, t: 60, dmg: 2, who: p.id, ab: 'bubble' }); }
    else if (n === 'aBubble') { p.vy = Math.max(p.vy - 0.34, -1.3); if (t % 6 === 0) addPr(S, 'air', { x: x - 5, y: p.y + p.h, w: 10, h: 12, vx: 0, vy: 3, t: 18, dmg: 1, who: p.id, ab: 'bubble' }); }
    else if (n === 'uBomb') { if (t === 0) addPr(S, 'bomb', { x: x - 4, y: p.y - 8, w: 8, h: 8, vx: f * 0.7, vy: -4.6, g: 0.2, t: 62, dmg: 3, who: p.id, ab: 'bomb' }); }
    else if (n === 'aBomb') { if (t === 0) { addPr(S, 'bomb', { x: x - 4, y: p.y + p.h, w: 8, h: 8, vx: 0, vy: 2.4, g: 0.2, t: 40, dmg: 3, who: p.id, ab: 'bomb' }); p.vy = -1.8; } }
    if (p.mt <= 0) p.mv = null;
  }
  function useAbility(S, p, held, ae, mo) {
    const a = p.ab, f = p.face, mvs = MOVES[a] || {};
    S.abUse[a] = (S.abUse[a] || 0) + (ae ? 1 : 0);
    if (p.mv) { stepMove(S, p); return; }
    if (MO.use(S, p, held, ae, mo)) return;
    if (ae && p.cd <= 0 && !p.zap && !p.slash) {
      const bombs = a === 'bomb' ? S.pr.filter(q => q.k === 'bomb' && q.who === p.id).length : 0;
      if (bombs < 2) { if ((p.in & B.U) && mvs.up) { startMove(S, p, mvs.up); return; } if ((p.in & B.D) && !p.on && mvs.air) { startMove(S, p, mvs.air); return; } }
    }
    if (mvs.chg) { if (held) { if (++p.chg === CHARGE) ev(S, 'charged', cx(p), cy(p)); } else { if (p.chg >= CHARGE && p.cd <= 0 && !p.zap && !p.slash) { startMove(S, p, mvs.chg); return; } p.chg = 0; } }
    if (MO.use2(S, p, held, ae, mo)) return;
    if (a === 'fire') {
      if (held && p.cd <= 0) {
        if (p.fire === 0) ev(S, 'fire', mo.x, mo.y);
        if (p.fire < 100) { p.fire++; if (p.fire % 3 === 0) addPr(S, 'flame', { x: mo.x - 3 + f * 3, y: mo.y - 1, w: 10, h: 10, vx: f * 1.9, vy: -0.05 * (p.fire % 4), t: 24, dmg: 1, who: p.id, ab: 'fire' }); }
        else { p.cd = 24; p.fire = 0; }
      } else if (!held) { if (p.fire > 0) p.cd = Math.max(p.cd, 8); p.fire = 0; }
    } else if (a === 'ice') {
      if (held && p.cd <= 0) { p.fire++; if (p.fire === 1) ev(S, 'ice', mo.x, mo.y); if (p.fire % 4 === 1) addPr(S, 'icebr', { x: mo.x - 3 + f * 3, y: mo.y, w: 12, h: 10, vx: f * 2.1, t: 20, dmg: 1, who: p.id, ab: 'ice' }); if (p.fire > 100) { p.cd = 24; p.fire = 0; } }
      else if (!held) p.fire = 0;
    } else if (a === 'spark') { if (ae && p.cd <= 0 && p.zap <= 0) { p.zap = 28; p.cd = 8; ev(S, 'zap', cx(p), cy(p)); } }
    else if (a === 'blade') { if (ae && p.cd <= 0) { p.slash = 14; p.cd = 4; ev(S, 'slash', cx(p), cy(p)); } }
    else if (a === 'stone') { if (ae && p.cd <= 0) { p.stone = 1; p.vx = 0; if (p.on) { p.vy = -2.4; } else p.vy = Math.max(p.vy, 2.6); p.cd = 10; ev(S, 'stone', cx(p), cy(p)); } }
    else if (a === 'leaf') { if (ae && p.cd <= 0 && !S.pr.some(q => q.k === 'leaf' && q.who === p.id)) { addPr(S, 'leaf', { x: mo.x - 5, y: mo.y - 2, w: 12, h: 12, vx: f * 2.7, t: 70, dmg: 1, who: p.id, ab: 'leaf', n: 0 }); p.cd = 6; ev(S, 'leaf', mo.x, mo.y); } }
    else if (a === 'bubble') { if (ae && p.cd <= 0) { addPr(S, 'bub', { x: mo.x - 5, y: mo.y - 2, w: 12, h: 12, vx: f * 1.5, vy: -0.25, t: 80, dmg: 2, who: p.id, ab: 'bubble' }); p.cd = 14; ev(S, 'bub', mo.x, mo.y); } }
    else if (a === 'bomb') { if (ae && p.cd <= 0 && S.pr.filter(q => q.k === 'bomb' && q.who === p.id).length < 2) { addPr(S, 'bomb', { x: mo.x - 4, y: mo.y - 4, w: 8, h: 8, vx: f * 1.6 + p.vx * 0.4, vy: -2.3, g: 0.2, t: 55, dmg: 3, who: p.id, ab: 'bomb' }); p.cd = 18; ev(S, 'bombset', mo.x, mo.y); } }
    // ability timers
    if (p.zap > 0) {
      p.zap--;
      const rx = cx(p), ry = cy(p); if (p.zap % 7 === 0) strike(S, rx - 24, ry - 24, rx + 24, ry + 24);
      for (const e of S.en) if (!e.dead && Math.hypot(cx(e) - rx, cy(e) - ry) < 28 && (p.zap % 7 === 0)) hurtEnemy(S, e, 1, 'spark');
      eachTile(S, rx - 28, ry - 28, rx + 28, ry + 28, (tx, ty, t) => { if (t === T.SOCKET && Math.hypot(tx * TS + 8 - rx, ty * TS + 8 - ry) < 30) { setTl(S, tx, ty, T.SOCKON); S.sockOn++; const g = S.L.sockG[ty * S.L.W + tx]; S.sg[g] = (S.sg[g] | 0) + 1; ev(S, 'sock', tx * TS + 8, ty * TS + 8); checkDoor(S, g); } });
    }
    if (p.slash > 0) {
      p.slash--;
      const hb = { x: f > 0 ? p.x + p.w - 2 : p.x - 20, y: p.y - 4, w: 22, h: p.h + 8 };
      if (p.slash > 4) {
        for (const e of S.en) if (!e.dead && ov(hb, e)) hurtEnemy(S, e, 2, 'blade');
        affect(S, hb.x, hb.y, hb.x + hb.w, hb.y + hb.h, K_CUT, 'cut'); strike(S, hb.x, hb.y, hb.x + hb.w, hb.y + hb.h);
        for (const q of S.pr) if (q.own === 1 && q.inh && ov(hb, q)) q.t = 0;
      }
    }
  }

  // ---- projectiles
  function stepProjectiles(S) {
    const out = [];
    for (const q of S.pr) {
      const own = S.ps[q.who] || S.ps[0];
      q.t--;
      if (q.pull === S.f) { if (q.t > 0) out.push(q); continue; }
      if (q.g) q.vy += q.g;
      let dead = false;
      if (q.own === 0 && q.k !== 'bomb') { const st = q.vx > 0 ? 3 : 0, sl = q.vx < 0 ? 3 : 0; strike(S, q.x - sl, q.y - (q.vy < -1 ? 3 : 0), q.x + q.w + st, q.y + q.h + (q.vy > 1 ? 3 : 0), q.k === 'flame'); }
      if (q.k === 'leaf') {
        q.n++;
        if (q.n < 20) { /* outbound */ } else { const dx = cx(own) - cx(q), dy = cy(own) - cy(q), len = Math.hypot(dx, dy) || 1; q.vx = dx / len * 3; q.vy = dy / len * 3; if (len < 8) dead = true; }
        q.x += q.vx; q.y += q.vy;
        if (q.n < 20 && solid(S, Math.floor(cx(q) / TS), Math.floor(cy(q) / TS))) q.n = 20;
        affect(S, q.x, q.y, q.x + q.w, q.y + q.h, K_CUT, 'cut');
        collectBox(S, own, q);
      } else if (q.k === 'bomb') {
        q.x += q.vx; if (solid(S, Math.floor((q.vx > 0 ? q.x + q.w : q.x) / TS), Math.floor(cy(q) / TS))) { q.x -= q.vx; q.vx = -q.vx * 0.4; }
        const oy = q.y; q.y += q.vy;
        if (q.vy > 0 && solid(S, Math.floor(cx(q) / TS), Math.floor((q.y + q.h) / TS))) { q.y = Math.floor((q.y + q.h) / TS) * TS - q.h; q.vy = -q.vy * 0.35; q.vx *= 0.7; if (Math.abs(q.vy) < 0.5) q.vy = 0; } else if (q.vy < 0 && solid(S, Math.floor(cx(q) / TS), Math.floor(q.y / TS))) { q.y = oy; q.vy = 0; }
        if (q.t <= 0) { explode(S, cx(q), cy(q), 0, q.who); dead = true; }
      } else if (q.k === 'flame' || q.k === 'icebr' || q.k === 'air' || q.k === 'star' || q.k === 'bub' || q.k === 'zball' || q.k === 'beam') {
        q.x += q.vx; q.y += q.vy;
        if (q.k === 'bub') { q.vy -= 0.004; q.vx *= 0.985; }
        const wall = solid(S, Math.floor((q.vx > 0 ? q.x + q.w : q.x) / TS), Math.floor(cy(q) / TS));
        if (q.k === 'flame') { affect(S, q.x, q.y, q.x + q.w, q.y + q.h, K_FIRE, 'burn'); if (wall) { q.t = 0; affect(S, q.x + q.vx * 4, q.y, q.x + q.w + q.vx * 4, q.y + q.h, K_FIRE, 'burn'); } }
        else if (q.k === 'icebr') { affect(S, q.x - 2, q.y, q.x + q.w + 2, q.y + q.h + 6, K_ICE, 'freeze'); if (wall) q.t = 0; }
        else if (q.k === 'zball') { sockets(S, cx(q), cy(q), 16); if (wall) q.t = 0; }
        else if (q.k === 'beam') { affect(S, q.x, q.y, q.x + q.w, q.y + q.h, K_CUT, 'cut'); if (wall) q.t = 0; }
        else if (wall) { q.t = 0; if (q.k === 'star') ev(S, 'starpop', cx(q), cy(q)); }
      } else if (q.k === 'spore' || q.k === 'fb' || q.k === 'ball' || q.k === 'pellet' || q.k === 'drop' || q.k === 'spike' || q.k === 'rock') {
        if (q.k === 'ball' && q.roll) {                  // rolls along the floor
          q.vy = Math.min(q.vy + 0.2, 3); q.x += q.vx; q.y += q.vy;
          if (solid(S, Math.floor(cx(q) / TS), Math.floor((q.y + q.h) / TS))) { q.y = Math.floor((q.y + q.h) / TS) * TS - q.h; q.vy = 0; }
          if (solid(S, Math.floor((q.vx > 0 ? q.x + q.w : q.x) / TS), Math.floor(cy(q) / TS))) q.t = 0;
        } else if (q.dly > 0) { q.dly--; if (q.dly === 0) q.vy = 3; }
        else {
          q.x += q.vx; q.y += q.vy;
          if (solid(S, Math.floor(cx(q) / TS), Math.floor(cy(q) / TS))) { if (q.k !== 'spore' || q.vy > 0) q.t = 0; }
        }
      } else if (q.k === 'orb') {                      // a slow wisp that bends toward the nearest hero for a while
        if (q.t > 70) { const p = nearest(S, q), dx = cx(p) - cx(q), dy = cy(p) - cy(q), len = Math.hypot(dx, dy) || 1; q.vx += dx / len * 0.035; q.vy += dy / len * 0.035; const sp = Math.hypot(q.vx, q.vy); if (sp > 1.05) { q.vx *= 1.05 / sp; q.vy *= 1.05 / sp; } }
        q.x += q.vx; q.y += q.vy;
      } else if (q.k === 'bolt' || q.k === 'pillar') {
        // a warning, then a column
        if (q.t === q.warn) ev(S, 'bolt', q.x + q.w / 2, q.y);
        q.live = q.t <= q.warn;
      } else { q.x += q.vx; q.y += q.vy; }
      // hits
      if (q.own === 0) {
        if (q.k !== 'leaf' || q.n % 6 === 0 || true) for (const e of S.en) if (!e.dead && e.pull !== S.f && ov(q, e)) {
          if (q.k === 'bub' && e.k !== 'boss' && DEF[e.k] && DEF[e.k].hp <= 2) { hurtEnemy(S, e, q.dmg, 'bubble'); dead = true; ev(S, 'pop', cx(q), cy(q)); break; }
          if (q.k === 'bub' && e.k === 'boss') { hurtEnemy(S, e, 1, 'bubble'); dead = true; ev(S, 'pop', cx(q), cy(q)); break; }
          hurtEnemy(S, e, q.dmg, q.ab);
          if ((q.k === 'star' && !q.big) || q.k === 'air') dead = true;
        }
        if (q.k === 'star' || q.k === 'air') for (const r of S.pr) if (r.own === 1 && r.k !== 'bolt' && r.k !== 'pillar' && !r.inh && ov(q, r)) { r.t = 0; if (!q.big) dead = true; }
      } else if (q.k === 'bolt' || q.k === 'pillar') {
        if (q.live) for (const p of S.ps) if (!p.dead && ov(q, p)) hurtP(S, p, cx(q), 1);
      } else if (q.pull !== S.f) { for (const p of S.ps) if (!p.dead && ov(q, p)) { if (hurtP(S, p, cx(q), 1)) { if (q.k !== 'spike') dead = true; } } }
      if (q.x < -40 || q.x > S.L.W * TS + 40 || q.y > S.L.H * TS + 40 || q.y < -60) dead = true;
      if (!dead && q.t > 0) out.push(q);
      else if (q.k === 'bomb' && q.t > 0) { /* dead by contact: nothing */ }
    }
    S.pr = out;
  }
  function collectBox(S, p, box) {
    eachTile(S, box.x, box.y, box.x + box.w, box.y + box.h, (tx, ty, t) => { if (t === T.COIN || t === T.MEDAL || t === T.HEART || t === T.KEY) take(S, p, tx, ty, t); });
    for (const it of S.it) if (!it.gone && it.t >= (it.wait | 0) && ov(box, it)) pickItem(S, p, it);
  }
  function take(S, p, tx, ty, t) {
    const i = ty * S.L.W + tx;
    if (t === T.KEY) { S.mod[i] = T.AIR; S.keys++; ev(S, 'key', tx * TS + 8, ty * TS + 8); return; }
    if (t === T.COIN) { S.mod[i] = T.AIR; S.stars++; ev(S, 'star', tx * TS + 8, ty * TS + 8); }
    else if (t === T.MEDAL) { S.mod[i] = T.AIR; S.med |= 1 << S.L.medalAt[i]; ev(S, 'medal', tx * TS + 8, ty * TS + 8); }
    else if (t === T.HEART) { if (p.hp < MAXHP) { S.mod[i] = T.AIR; p.hp = Math.min(MAXHP, p.hp + 2); ev(S, 'heart', tx * TS + 8, ty * TS + 8); } }
  }
  function pickItem(S, p, it) {
    if (MO.pick(S, p, it)) return;
    if (it.k === 'candy') { it.gone = 1; S.stars += 1; p.hp = Math.min(MAXHP, p.hp + 1); ev(S, 'candy', it.x, it.y); }
    else if (it.k === 'heart') { it.gone = 1; for (const q of S.ps) if (!q.dead) q.hp = Math.min(MAXHP, q.hp + 2); ev(S, 'heart', it.x, it.y); }
  }

  // ---- creatures
  function walker(S, e, sp, ledge) {
    if (DEF[e.k].ab && Math.abs(e.x - e.ox) > 56) e.dir = e.x > e.ox ? -1 : 1;          // creatures that give an ability stay near their spot
    e.vy = Math.min(e.vy + 0.22, 3.4);
    e.vx = e.dir * sp;
    const hit = moveX(S, e); moveY(S, e);
    if (hit) e.dir = -e.dir;
    else if (ledge && e.on) { const fx = e.dir > 0 ? e.x + e.w + 1 : e.x - 1, t = tl(S, Math.floor(fx / TS), Math.floor((e.y + e.h + 2) / TS)); if (!SOLID[t] && t !== T.ONEWAY) e.dir = -e.dir; }
  }
  function stepEnemy(S, e) {
    if (e.dead && e.k === 'boss') return;
    if (e.dead) {
      e.rt++;
      if (e.rt > 240 && (e.rt > 420 || !S.ps.some(q => !q.dead && Math.abs(cx(q) - e.ox) < 18 && Math.abs(cy(q) - e.oy) < 24))) { const n = mkEnemy(e.k, 0, 0); Object.assign(e, n, { x: e.ox, y: e.oy, ox: e.ox, oy: e.oy, ph: e.ph }); if (e.k === 'taiho') e.t = 60; }
      return;
    }
    if (e.k === 'boss') return stepBoss(S, e);
    if (e.hit > 0) e.hit--; if (e.inv > 0) e.inv--;
    if (e.pull === S.f) return;
    if (!near(S, e, ACT_R)) return;
    // a creature only wakes for a hero in its own room, and never leaves it through a wall
    if (S.L.multi) { const r = roomAt(S, e.ox + e.w / 2, e.oy + e.h / 2); if (!S.ps.some(q => !q.dead && roomAt(S, cx(q), cy(q)) === r)) return; e.x = Math.max(r[0] * TS, Math.min((r[2] + 1) * TS - e.w, e.x)); }
    if (e.fr > 0) { e.fr--; e.vy = Math.min(e.vy + 0.22, 3.4); if (!DEF[e.k].fly) moveY(S, e); return; }      // frozen
    const p = nearest(S, e), k = e.k, t = ++e.t;
    const fly = DEF[k].fly;
    if (k === 'oni') { // the mid-boss: strolls, leaps at you, and lobs rocks that you can inhale and spit back
      e.vy = Math.min(e.vy + 0.24, 3.6);
      if (e.s === 5) { e.vx = 0; moveY(S, e); if (++e.n > 420) { e.dead = 1; e.rt = -1e9; ev(S, 'kill', cx(e), cy(e), k); } return; }
      const hurtF = e.hp / e.max < 0.5 ? 1 : 0; if (e.s === 0) { e.dir = cx(p) < cx(e) ? -1 : 1; e.vx = e.dir * (0.35 + hurtF * 0.2); if (Math.abs(cx(p) - cx(e)) < 170 && Math.abs(cy(p) - cy(e)) < 100 && ++e.n > (hurtF ? 70 : 105)) { e.n = 0; e.s = (e.c = (e.c | 0) + 1) % 2 ? 1 : 2; e.vx = 0; } else if (Math.abs(cx(p) - cx(e)) >= 170) e.vx = 0; }
      else if (e.s === 1) { e.vx = 0; if (++e.n === 26) { e.vy = -4.7; e.on = false; e.s = 3; e.n = 0; e.lx = Math.max(-2, Math.min(2, (cx(p) - cx(e)) / 38)); ev(S, 'jump', cx(e), e.y + e.h); } }
      else if (e.s === 2) { e.vx = 0; ++e.n; if (e.n === 24 || (hurtF && e.n === 40)) { addPr(S, 'spore', { own: 1, inh: 1, x: cx(e) - 5, y: e.y - 4, w: 10, h: 10, vx: Math.max(-2, Math.min(2, (cx(p) - cx(e)) / 46)), vy: -2.9, g: 0.12, t: 150 }); ev(S, 'shoot', cx(e), cy(e)); } if (e.n > 56) { e.s = 0; e.n = 0; } }
      else if (e.s === 3) { e.vx = e.lx; }
      if (moveX(S, e)) e.lx = 0; moveY(S, e);
      if (e.s === 3 && e.on && ++e.n > 3) { e.s = 0; e.n = 0; ev(S, 'quake', cx(e), e.y + e.h); S.shake = 9; for (const q of S.ps) if (!q.dead && q.on && Math.abs(cx(q) - cx(e)) < 46) hurtP(S, q, cx(e), 1); }
    }
    else if (MO.enemy(S, e, p, t)) { /* more.js */ }
    else if (k === 'mogu') walker(S, e, 0.38, true);
    else if (k === 'bobo') { if (e.s === 0) { walker(S, e, 0.3, true); if (t % 130 === 129 && Math.abs(cx(p) - cx(e)) < 130) { e.s = 1; e.n = 0; } } else { e.n++; e.vy = Math.min(e.vy + 0.22, 3.4); moveY(S, e); e.dir = cx(p) < cx(e) ? -1 : 1; if (e.n === 24) addPr(S, 'fb', { own: 1, x: cx(e) - 3 + e.dir * 6, y: cy(e) - 3, w: 7, h: 7, vx: e.dir * 1.3, vy: -0.4, g: 0.025, t: 90 }); if (e.n > 40) e.s = 0; } }
    else if (k === 'kogori') walker(S, e, 0.3, true);
    else if (k === 'goro') walker(S, e, 0.85, true);
    else if (k === 'bakuda') {
      if (e.s === 0) { walker(S, e, 0.28, true); if (Math.abs(cx(p) - cx(e)) < 34 && Math.abs(cy(p) - cy(e)) < 26) { e.s = 1; e.n = 0; } }
      else { e.n++; e.vy = Math.min(e.vy + 0.22, 3.4); moveY(S, e); if (e.n > 46) { killEnemy(S, e, 'self'); return; } }
    }
    else if (k === 'kiriri') {
      e.vy = Math.min(e.vy + 0.22, 3.4);
      if (e.on) { e.vx = 0; if (t % 76 === 0) { e.dir = cx(p) < cx(e) ? -1 : 1; e.vy = -3.1; e.vx = e.dir * 1.0; } }
      const h = moveX(S, e); if (h) e.dir = -e.dir; moveY(S, e);
      if (e.on) e.vx = 0;
    }
    else if (k === 'piri') { e.x += e.dir * 0.3 + (cx(p) < cx(e) ? -0.12 : 0.12); e.y = e.oy + sn(t * 0.05 + e.ph) * 12; if (solid(S, Math.floor((e.x + (e.dir > 0 ? e.w : 0)) / TS), Math.floor(cy(e) / TS))) e.dir = -e.dir; if (t % 150 === 0) e.dir = -e.dir; }
    else if (k === 'hirari') { e.x += e.dir * 0.75; e.y = e.oy + sn(t * 0.05 + e.ph) * 14; if (t % 140 === 0 || solid(S, Math.floor((e.x + (e.dir > 0 ? e.w : 0)) / TS), Math.floor(cy(e) / TS))) e.dir = -e.dir; }
    else if (k === 'puka') { e.y = e.oy + sn(t * 0.03 + e.ph) * 20; e.x += e.dir * 0.22; if (t % 190 === 0 || solid(S, Math.floor((e.x + (e.dir > 0 ? e.w : 0)) / TS), Math.floor(cy(e) / TS))) e.dir = -e.dir; }
    else if (k === 'tobi') { const ddx = cx(p) - cx(e); if (Math.abs(ddx) < 150) { e.x += Math.sign(ddx) * 0.5; } else e.x += e.dir * 0.35; e.y = e.oy + sn(t * 0.07 + e.ph) * 16; if (t % 120 === 0) e.dir = -e.dir; }
    else if (k === 'togeko') walker(S, e, 0.32, true);
    else if (k === 'gia') walker(S, e, 0.7, true);
    else if (k === 'pyoko') {                                                   // a bouncy bean: never stops hopping
      e.vy = Math.min(e.vy + 0.22, 3.4);
      if (e.on) { if (Math.abs(cx(p) - cx(e)) < 110) e.dir = cx(p) < cx(e) ? -1 : 1; const fx = e.dir > 0 ? e.x + e.w + 6 : e.x - 6; if (!SOLID[tl(S, Math.floor(fx / TS), Math.floor((e.y + e.h + 2) / TS))]) e.dir = -e.dir; e.vy = -3.1; e.vx = e.dir * 0.62; }
      if (moveX(S, e)) { e.dir = -e.dir; e.vx = e.dir * 0.4; } moveY(S, e);
    }
    else if (k === 'kurage') { e.y = e.oy + sn(t * 0.045 + e.ph) * 26; e.x += e.dir * 0.2; if (t % 200 === 0 || solid(S, Math.floor((e.x + (e.dir > 0 ? e.w : 0)) / TS), Math.floor(cy(e) / TS))) e.dir = -e.dir; }
    else if (k === 'obake') {                                                   // shy: it freezes (and cannot hurt) while you look at it; it creeps up when you look away
      const dxp = cx(p) - cx(e), dyp = cy(p) - cy(e), len = Math.hypot(dxp, dyp) || 1;
      e.shy = len < 230 && (p.face > 0) === (dxp < 0) ? 1 : 0;
      if (len >= 230) { e.y += (e.oy + sn(t * 0.04 + e.ph) * 8 - e.y) * 0.05; }
      else if (!e.shy) { e.x += dxp / len * 0.6; e.y += dyp / len * 0.45; e.dir = dxp > 0 ? 1 : -1; }
    }
    else if (k === 'hoshi') {
      e.y = e.oy + sn(t * 0.06 + e.ph) * 10; e.x += e.dir * 0.15; if (t % 160 === 0) e.dir = -e.dir;
      if (t % 190 === 100 && Math.abs(cx(p) - cx(e)) < 140 && Math.abs(cy(p) - cy(e)) < 90) { const base = Math.atan2(cy(p) - cy(e), cx(p) - cx(e)); for (let i = -1; i <= 1; i++) addPr(S, 'pellet', { own: 1, inh: 1, x: cx(e) - 3, y: cy(e) - 3, w: 7, h: 7, vx: Math.cos(base + i * 0.34) * 0.95, vy: Math.sin(base + i * 0.34) * 0.95, t: 120 }); ev(S, 'shoot', cx(e), cy(e)); }
    }
    else if (k === 'taiho') {
      if (t % 110 === 0 && Math.abs(cx(p) - cx(e)) < 190) { const d = cx(p) < cx(e) ? -1 : 1; e.dir = d; addPr(S, 'ball', { own: 1, inh: 1, x: cx(e) + d * 9 - 4, y: e.y + 4, w: 8, h: 8, vx: d * 1.1, t: 160 }); ev(S, 'shoot', cx(e), cy(e)); }
    }
    if (k !== 'taiho' && !fly && e.y > S.L.H * TS + 20) { e.dead = 1; e.rt = 0; return; }
    // contact
    if (e.k !== 'taiho' || true) for (const q of S.ps) if (!q.dead && ov(q, e) && e.fr <= 0) { if (q.stone > 0) { hurtEnemy(S, e, 3, 'stone'); } else if (k === 'bakuda' && e.s === 0 || e.s === 5 && e.mid) { /* harmless until it lights; a beaten mid-boss is harmless too */ } else if (!e.shy) hurtP(S, q, cx(e), 1); }
  }

  // ---- bosses
  function stepBoss(S, b) {
    if (b.dead) return;
    if (b.inv > 0) b.inv--; if (b.hit > 0) b.hit--;
    const p = nearest(S, b), dirTo = cx(p) < cx(b) ? -1 : 1, ph = b.ph, t = ++b.t, bk = b.bk, W = S.L.W * TS;
    const grav = () => { b.vy = Math.min(b.vy + 0.24, 3.6); };
    if (bk === 'mush') {
      grav();
      if (b.s === 0) { b.vx = dirTo * (0.42 + 0.16 * ph); b.dir = dirTo; if (t > [150, 120, 90][ph - 1]) { b.s = 1; b.t = 0; b.vy = -4.6; b.vx = dirTo * 1.1; ev(S, 'jump', cx(b), b.y + b.h); } }
      moveX(S, b); moveY(S, b);
      if (b.s === 1 && b.on && b.t > 6) {
        b.s = 0; b.t = 0; ev(S, 'quake', cx(b), b.y + b.h); S.shake = 10;
        for (const q of S.ps) if (!q.dead && q.on && Math.abs(cx(q) - cx(b)) < 62) hurtP(S, q, cx(b), 1);
        if (ph >= 2) for (let i = 0; i < ph; i++) addPr(S, 'spore', { own: 1, inh: 1, x: cx(b) - 4, y: b.y - 4, w: 8, h: 8, vx: (i - (ph - 1) / 2) * 1.0 + dirTo * 0.5, vy: -3.2 - i * 0.2, g: 0.12, t: 160 });
      }
    } else if (bk === 'lava') {
      grav();
      if (b.s === 0) {
        if (!b.dir) b.dir = -1;
        b.vx = b.dir * (1.15 + 0.2 * ph);
        if (t > 100) { b.s = 1; b.t = 0; b.vx = 0; b.dir = dirTo; if (ph >= 2) addPr(S, 'fb', { own: 1, x: cx(b) - 3, y: b.y, w: 7, h: 7, vx: dirTo * 1.4, vy: -2.4, g: 0.07, t: 110 }); if (ph >= 3) { const px = Math.max(8, Math.min(W - 24, cx(p) - 8)); addPr(S, 'pillar', { own: 1, x: px, y: S.L.bh - 96, w: 16, h: 80, t: 62, warn: 22 }); } }
      } else { b.vx = 0; if (t > 70) { b.s = 0; b.t = 0; } }
      if (moveX(S, b) && b.s === 0) b.dir = -b.dir; moveY(S, b);
    } else if (bk === 'snowk') {
      grav();
      b.dir = dirTo; b.vx = b.s === 0 ? dirTo * 0.2 : b.vx;
      if (b.s === 0 && t % 110 === 100) addPr(S, 'ball', { own: 1, inh: 1, roll: 1, x: cx(b) + dirTo * 16 - 6, y: b.y + b.h - 12, w: 12, h: 12, vx: dirTo * 1.25, t: 240 });
      if (ph >= 2 && t % 150 === 70) { const px = Math.max(8, Math.min(W - 24, cx(p) - 6)); addPr(S, 'spike', { own: 1, x: px, y: 6, w: 12, h: 14, vy: 0, t: 90, warn: 0, fall: 1 }); const pq = S.pr[S.pr.length - 1]; pq.vy = 0; pq.g = 0; pq.dly = 36; }
      if (ph >= 3 && b.s === 0 && t % 170 === 160) { b.s = 1; b.vy = -4.4; b.vx = dirTo * 1.2; b.t = 0; ev(S, 'jump', cx(b), b.y + b.h); }
      moveX(S, b); moveY(S, b);
      if (b.s === 1 && b.on && b.t > 5) { b.s = 0; b.t = 0; ev(S, 'quake', cx(b), b.y + b.h); S.shake = 8; for (const q of S.ps) if (!q.dead && q.on && Math.abs(cx(q) - cx(b)) < 50) hurtP(S, q, cx(b), 1); }
    } else if (bk === 'cloud') {
      const ty = 44 + sn(t * 0.04) * 10;
      if (b.s === 0) {
        b.x += Math.max(-0.7 - 0.2 * ph, Math.min(0.7 + 0.2 * ph, cx(p) - cx(b))) * 0.5 * (Math.abs(cx(p) - cx(b)) > 6 ? 1 : 0); b.y += (ty - b.y) * 0.05;
        if (t % 120 === 100) { const px = Math.max(8, Math.min(W - 24, cx(p) - 8)); addPr(S, 'bolt', { own: 1, x: px, y: b.y + b.h, w: 14, h: S.L.bh - (b.y + b.h) - 30, t: 56, warn: 14 }); }
        if (ph >= 2 && t % 70 === 30) addPr(S, 'drop', { own: 1, x: cx(b) - 3 + ((t / 70) % 3 - 1) * 10, y: b.y + b.h, w: 6, h: 8, vy: 1.6, t: 100 });
        if (ph >= 3 && t > 260) { b.s = 1; b.t = 0; b.dir = dirTo; }
      } else { b.y += (112 - b.y) * 0.08; b.x += b.dir * 2.1; if (b.x < 10 || b.x + b.w > W - 10) { b.dir = -b.dir; b.x = Math.max(10, Math.min(W - 10 - b.w, b.x)); } if (t > 130) { b.s = 0; b.t = 0; } }
      for (const q of S.ps) if (!q.dead && ov(q, b)) hurtP(S, q, cx(b), 1);
      b.x = Math.max(8, Math.min(W - 8 - b.w, b.x)); clampBoss(S, b);
      return;
    } else if (bk === 'moon') {
      if (b.s === 0) { b.x += Math.max(-0.8, Math.min(0.8, cx(p) - cx(b) + dirTo * -50)) * 0.6; b.y += (70 + sn(t * 0.05) * 20 - b.y) * 0.05; if (t === 24) addFan(S, b, p, ph); if (t > 90) { b.s = 1; b.t = 0; } }
      else if (b.s === 1) { if (t === 1) ev(S, 'blink', cx(b), cy(b)); b.inv = Math.max(b.inv, 2); if (t > 26) { b.x = Math.max(12, Math.min(W - 12 - b.w, cx(p) - 12 + (t % 2 ? 70 : -70))); b.y = Math.max(24, Math.min(120, cy(p) - 40)); b.s = 2; b.t = 0; b.dir = cx(p) < cx(b) ? -1 : 1; } }
      else if (b.s === 2) { if (t > 26) { b.x += b.dir * (2.0 + ph * 0.2); if (t > 26 + 40) { b.s = 0; b.t = 0; if (ph >= 3 && S.en.length < 14) for (let i = 0; i < 2; i++) { const e2 = mkEnemy('tobi', 0, 0); e2.x = b.x + i * 12; e2.y = b.y; e2.ox = e2.x; e2.oy = e2.y; e2.s = 7; S.en.push(e2); } } } }
      b.x = Math.max(8, Math.min(W - 8 - b.w, b.x));
      for (const q of S.ps) if (!q.dead && b.s !== 1 && ov(q, b)) hurtP(S, q, cx(b), 1);
      clampBoss(S, b);
      return;
    } else if (bk === 'gum') {                       // candy king: wobbles, then rolls wall to wall (jump it or slam it with stone)
      grav(); const a = S.L.meta.arena || [0, W];
      if (b.s === 0) { b.vx = 0; b.dir = dirTo; if (t > [80, 62, 46][ph - 1]) { b.s = 1; b.t = 0; ev(S, 'jump', cx(b), b.y + b.h); } }
      else if (b.s === 1) { b.vx = b.dir * (1.7 + 0.3 * ph); if (ph >= 3 && b.on && b.t % 44 === 22) b.vy = -3.3; }
      else { b.vx = 0; if (t > 46) { b.s = 0; b.t = 0; } }
      const hit = moveX(S, b); moveY(S, b);
      if (b.s === 1 && b.t > 8 && (hit || (b.dir < 0 && b.x <= a[0] + 2) || (b.dir > 0 && b.x + b.w >= a[1] - 2))) {
        b.s = 2; b.t = 0; b.vx = 0; ev(S, 'quake', cx(b), b.y + b.h); S.shake = 9;
        if (ph >= 2) for (let i = 0; i < ph; i++) addPr(S, 'spore', { own: 1, inh: 1, x: cx(b) - 4, y: b.y - 4, w: 8, h: 8, vx: (i - (ph - 1) / 2) * 1.0 - b.dir * 0.7, vy: -3.0 - i * 0.2, g: 0.12, t: 150 });
      }
    } else if (bk === 'oct') {                       // sea giant: drifts above, flicks ink fans and lashes the floor under you
      const ty = 50 + sn(t * 0.035) * 12, sp = 0.55 + 0.15 * ph; b.dir = dirTo;
      b.x += Math.max(-sp, Math.min(sp, cx(p) - cx(b))) * 0.5 * (Math.abs(cx(p) - cx(b)) > 8 ? 1 : 0); b.y += (ty - b.y) * 0.05;
      if (t % [150, 120, 96][ph - 1] === 70) addFan(S, b, p, ph);
      const px = Math.max(8, Math.min(W - 24, cx(p) - 8));
      if (t % [170, 140, 110][ph - 1] === 100) addPr(S, 'pillar', { own: 1, x: px, y: S.L.bh - 96, w: 16, h: 80, t: 62, warn: 22 });
      if (ph >= 3 && t % 140 === 30) addPr(S, 'pillar', { own: 1, x: Math.max(8, Math.min(W - 24, px + (cx(p) < cx(b) ? 46 : -46))), y: S.L.bh - 96, w: 16, h: 80, t: 62, warn: 22 });
      for (const q of S.ps) if (!q.dead && ov(q, b)) hurtP(S, q, cx(b), 1);
      clampBoss(S, b);
      return;
    } else if (bk === 'cog') {                       // armoured general: winds up, charges, crashes into the wall and is dizzy for a moment
      grav(); const a = S.L.meta.arena || [0, W];
      if (b.s === 0) { b.dir = dirTo; b.vx = dirTo * 0.34; if (t > [130, 100, 78][ph - 1]) { b.s = 1; b.t = 0; b.vx = 0; } }
      else if (b.s === 1) { b.vx = 0; if (t > 36) { b.s = 2; b.t = 0; b.dir = dirTo; ev(S, 'jump', cx(b), b.y + b.h); } }
      else if (b.s === 2) b.vx = b.dir * (2.6 + 0.25 * ph);
      else { b.vx = 0; if (t > [90, 75, 60][ph - 1]) { b.s = 0; b.t = 0; } }
      const hit = moveX(S, b); moveY(S, b);
      if (b.s === 2 && b.t > 8 && (hit || (b.dir < 0 && b.x <= a[0] + 2) || (b.dir > 0 && b.x + b.w >= a[1] - 2))) {
        b.s = 3; b.t = 0; b.vx = 0; ev(S, 'quake', cx(b), b.y + b.h); S.shake = 10;
        for (let i = 0; i < ph - 1; i++) { const px = Math.max(8, Math.min(W - 24, cx(p) + (i ? 36 : -20))); addPr(S, 'spike', { own: 1, x: px, y: 6, w: 12, h: 14, vy: 0, t: 90, warn: 0, fall: 1 }); const pq = S.pr[S.pr.length - 1]; pq.g = 0; pq.dly = 30 + i * 14; }
      }
    } else if (bk === 'spook') {                     // count: fades out and in beside you, sending slow wisps that curve toward you
      const a = S.L.meta.arena || [0, W];
      if (b.s === 0) {
        if (!b.dir) b.dir = 1;
        const tx = cx(p) + b.dir * 62; b.x += Math.max(-0.8, Math.min(0.8, tx - cx(b))) * 0.6; b.y += (72 + sn(t * 0.05) * 14 - b.y) * 0.05;
        if (t === 24 || t === 56) { const base = Math.atan2(cy(p) - cy(b), cx(p) - cx(b)); for (let i = 0; i < (ph >= 3 ? 3 : ph >= 2 ? 2 : 1); i++) { const an = base + (i - ((ph >= 3 ? 3 : ph >= 2 ? 2 : 1) - 1) / 2) * 0.7; addPr(S, 'orb', { own: 1, inh: 1, x: cx(b) - 4, y: cy(b) - 4, w: 8, h: 8, vx: Math.cos(an) * 0.9, vy: Math.sin(an) * 0.9, t: 200 }); } ev(S, 'shoot', cx(b), cy(b)); }
        if (t > [110, 92, 76][ph - 1]) { b.s = 1; b.t = 0; ev(S, 'blink', cx(b), cy(b)); }
      } else {
        b.inv = Math.max(b.inv, 2);
        if (t > 34) { b.dir = (S.f >> 1 & 1) ? 1 : -1; b.x = Math.max(a[0] + 8, Math.min(a[1] - 8 - b.w, cx(p) + b.dir * 62 - b.w / 2)); b.y = Math.max(28, Math.min(120, cy(p) - 34)); b.s = 0; b.t = 0; ev(S, 'blink', cx(b), cy(b)); }
      }
      b.x = Math.max(8, Math.min(W - 8 - b.w, b.x));
      for (const q of S.ps) if (!q.dead && b.s !== 1 && ov(q, b)) hurtP(S, q, cx(b), 1);
      clampBoss(S, b);
      return;
    } else if (bk === 'nova') {                      // star queen: spiral rings of stars, bolts from above, and a sweeping dive
      const sp = 0.6 + 0.15 * ph;
      if (b.s === 0) {
        b.dir = dirTo; b.x += Math.max(-sp, Math.min(sp, cx(p) - cx(b))) * 0.5 * (Math.abs(cx(p) - cx(b)) > 6 ? 1 : 0); b.y += (56 + sn(t * 0.03) * 14 - b.y) * 0.05;
        if (t % [100, 84, 70][ph - 1] === 40) { const n = 5 + ph, a0 = t * 0.07; for (let i = 0; i < n; i++) { const an = a0 + i * Math.PI * 2 / n; addPr(S, 'pellet', { own: 1, x: cx(b) - 3, y: cy(b) - 3, w: 7, h: 7, vx: Math.cos(an) * 1.0, vy: Math.sin(an) * 1.0, t: 130 }); } ev(S, 'shoot', cx(b), cy(b)); }
        if (ph >= 2 && t % 130 === 100) { const px = Math.max(8, Math.min(W - 24, cx(p) - 8)); addPr(S, 'bolt', { own: 1, x: px, y: b.y + b.h, w: 14, h: S.L.bh - (b.y + b.h) - 30, t: 56, warn: 14 }); }
        if (ph >= 3 && t > 250) { b.s = 1; b.t = 0; b.dir = dirTo; }
      } else { b.y += (112 - b.y) * 0.08; b.x += b.dir * 2.1; if (b.x < 10 || b.x + b.w > W - 10) { b.dir = -b.dir; b.x = Math.max(10, Math.min(W - 10 - b.w, b.x)); } if (t > 120) { b.s = 0; b.t = 0; } }
      for (const q of S.ps) if (!q.dead && ov(q, b)) hurtP(S, q, cx(b), 1);
      clampBoss(S, b);
      return;
    }
    for (const q of S.ps) if (!q.dead && ov(q, b)) hurtP(S, q, cx(b), 1);
    clampBoss(S, b);
  }
  function clampBoss(S, b) { const a = S.L.meta.arena; if (a) { if (b.x < a[0]) { b.x = a[0]; b.dir = 1; if (b.vx < 0) b.vx = 0; } if (b.x + b.w > a[1]) { b.x = a[1] - b.w; b.dir = -1; if (b.vx > 0) b.vx = 0; } } }
  function addFan(S, b, p, ph) {
    const n = 2 + ph, base = Math.atan2(cy(p) - cy(b), cx(p) - cx(b));
    for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.35; addPr(S, 'pellet', { own: 1, x: cx(b) - 3, y: cy(b) - 3, w: 7, h: 7, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, t: 150 }); }
  }

  // ---- items
  function stepItems(S) {
    const out = [];
    for (const it of S.it) {
      if (it.gone) continue;
      it.t++; if (it.fix) { for (const p of S.ps) if (!p.dead && it.t >= (it.wait | 0) && ov(p, it)) { pickItem(S, p, it); break; } if (!it.gone) out.push(it); continue; }
      it.vy = Math.min(it.vy + 0.14, 2.6); it.vx *= 0.96;
      it.x += it.vx; const oy = it.y; it.y += it.vy; it.on = false;
      if (it.vy > 0 && solid(S, Math.floor((it.x + 5) / TS), Math.floor((it.y + it.h) / TS))) { it.y = Math.floor((it.y + it.h) / TS) * TS - it.h; it.vy = 0; it.on = true; }
      if (it.y > S.L.H * TS) continue;
      for (const p of S.ps) if (!p.dead && it.t >= (it.wait | 0) && ov(p, it)) { pickItem(S, p, it); break; }
      if (!it.gone && it.t < 1500) out.push(it);
    }
    S.it = out;
  }

  // ---- the frame
  function step(S, in0, in1) {
    if (S.res) return;
    S.ev = []; S.f++;
    if (S.shake > 0) S.shake--;
    S.ps[0].in = in0 | 0; if (S.ps[1]) S.ps[1].in = in1 | 0;
    for (const p of S.ps) stepPlayer(S, p);
    // the two heroes stay close: a hero left too far behind pops over to the other
    if (S.np === 2) {
      const a = S.ps[0], b = S.ps[1];
      if (a.dead && !b.dead) { /* revive when the partner is near */ }
      for (const [x, y] of [[a, b], [b, a]]) if (!x.dead && !y.dead && Math.abs(x.x - y.x) > COOP_SPAN) { const lead = x.x > y.x ? x : y, tail = lead === x ? y : x; tail.x = lead.x + (lead.face > 0 ? -14 : 14); tail.y = lead.y - 4; tail.vx = 0; tail.vy = 0; tail.inv = Math.max(tail.inv, 40); ev(S, 'warp', tail.x, tail.y); break; }
      for (const [x, y] of [[a, b], [b, a]]) if (S.pal && S.ps[1].dead > 300 && !S.ps[0].dead && S.ps[0].on) { const q = S.ps[1], h = S.ps[0]; q.dead = 0; q.hp = MAXHP; q.inv = 100; q.x = h.x; q.y = h.y - 14; q.vy = -2; q.pm = 0; ev(S, 'revive', cx(q), cy(q)); } else if (x.dead > 60 && !y.dead && Math.abs(cx(x) - cx(y)) < 36 && Math.abs(cy(x) - cy(y)) < 60) { x.dead = 0; x.hp = 3; x.inv = 100; x.vy = -2; x.pm = 0; ev(S, 'revive', cx(x), cy(x)); }
    }
    if (S.L.meta.chase) stepChase(S, S.L.meta.chase);
    stepProjectiles(S); stepTimers(S);
    for (const e of S.en) stepEnemy(S, e);
    if (S.en.length > 40) S.en = S.en.filter(e => !(e.s === 7 && e.dead));
    if (S.hard && S.f % 4 === 0) for (const e of S.en) if (e.k === 'boss' && !e.dead) stepEnemy(S, e);
    stepItems(S);
    // tiles under the heroes
    for (const p of S.ps) {
      if (p.dead) continue;
      eachTile(S, p.x, p.y, p.x + p.w, p.y + p.h, (tx, ty, t) => {
        if (t === T.COIN || t === T.MEDAL || t === T.HEART || t === T.KEY) take(S, p, tx, ty, t);
        else if (t === T.CP) { const i = S.L.cps.findIndex(c => c.x === tx && c.y === ty); if (S.L.multi ? !((S.cpm >> i) & 1) : i > S.cpIdx) { S.cpm |= 1 << i; S.cpIdx = i; ev(S, 'cp', tx * TS + 8, ty * TS + 8); S.snap = snapOf(S); } }
        else if (t === T.GOAL && (!S.L.boss || S.bossDead)) {
          S.res = { frames: S.f, med: S.med, stars: S.stars, hurts: S.hurts, deaths: S.deaths, kills: S.kills, copies: S.copies, ab: S.abGot, drops: S.drops, inhaled: S.inhaled, hp: S.ps.map(q => q.hp) };
          ev(S, 'goal', tx * TS + 8, ty * TS + 8);
        }
      });
      for (const it of S.it) if (!it.gone && it.t >= (it.wait | 0) && ov(p, it)) pickItem(S, p, it);
    }
    // everyone down: back to the checkpoint
    if (S.pal && S.ps[0].dead > 260 && !S.ps[1].dead) { S.ps[1].dead = 1; S.ps[1].hp = 0; }
    if (S.ps.every(p => p.dead)) { S.wipe++; if (S.wipe > 50) { S.deaths++; restore(S); ev(S, 'restore', 0, 0); } } else S.wipe = 0;
    S.cam.x += (camTarget(S) - S.cam.x) * 0.12; if (S.L.H > 13) S.cam.y += (camY(S) - S.cam.y) * 0.12;
  }

  // ---- recordings / hashing
  function rle(arr) {
    const out = []; let i = 0;
    while (i < arr.length) { let j = i; while (j < arr.length && arr[j] === arr[i]) j++; out.push(arr[i].toString(36) + ':' + (j - i).toString(36)); i = j; }
    return out.join(',');
  }
  function unrle(s) {
    const out = []; if (!s) return out;
    for (const part of s.split(',')) { const [v, n] = part.split(':'); const m = parseInt(v, 36), c = parseInt(n, 36); for (let i = 0; i < c; i++) out.push(m); }
    return out;
  }
  function hash(S) {
    let h = 0;
    for (const p of S.ps) h += ((p.x / 3) | 0) * 7919 + ((p.y / 3) | 0) * 104729 + ((p.vx * 3) | 0) * 31 + ((p.vy * 2) | 0) * 17 + (p.on ? 1 : 0) + p.hp * 13 + (p.ab ? ABS.indexOf(p.ab) * 101 + 7 : 0) + (p.held ? 301 : 0) + (p.inv > 0 ? 3 : 0);
    h += S.cpIdx * 977 + S.med * 131 + S.stars * 13 + S.sockOn * 71 + S.pr.length * 5;
    for (const e of S.en) if (e.k === 'boss') h += e.hp * 1000003 + e.s * 31;
    return h | 0;
  }
  function sig(S) { return [S.f, S.ps.map(p => [p.x.toFixed(2), p.y.toFixed(2), p.hp, p.ab || '', p.held ? p.held.k : ''].join('/')).join(';'), S.stars, S.med, S.hurts, S.deaths, S.kills, S.cpIdx, S.res ? 1 : 0, Object.keys(S.mod).length, S.en.filter(e => e.dead).length].join('|'); }
  function runReplay(L, inputs, opts) {
    const S = newState(L, opts);
    for (let i = 0; i < inputs.length && !S.res; i++) { step(S, inputs[i]); }
    return S;
  }

  function toCheckpoint(S) { if (S.res) return; restore(S); ev(S, 'restore', 0, 0); }
  MO = MORE.install({ TS, B, T, DEF, ABS, MOVES, SOLID, tl, cx, cy, ov, ev, area, strike, affect, sockets, addPr, spawnIt, hurtEnemy, hurtP, solid, K_FIRE, K_CUT, K_STONE, K_ICE, moveX, moveY, sn, startMove, MAXHP });
  const PE = { MORE: MO, pal: MO.pal, RUN: MO.RUN, SONGS: 3, SUP_T: MO.SUP_T, LOLLY_T: MO.LOLLY_T, MOVES, toCheckpoint, TS, B, T, CH, SOLID, DEF, ABS, BOSSES, BOSS_FLY, BOSS_HP, BOSS_WEAK, ENEMY_CH, MAXHP, MAXFLAP, PW, PH, ACT_R, COOP_SPAN, parse, newState, step, clone, restore, hash, sig, rle, unrle, runReplay, camTarget, camY, roomAt, tl, solid, cx, cy, ov, sn };
  if (typeof module === 'object' && module && module.exports) module.exports = PE;
  root.PuffEngine = PE;
})(typeof window !== 'undefined' ? window : globalThis);
