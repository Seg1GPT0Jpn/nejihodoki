// あけぞらバー：きまった動きの中身（物理・技の判定・得点）。DOM は使わない。60Hz 固定刻み・同じ入力なら かならず同じ結果（乱数なし）。
// 状態 S はただの JSON（コピー・保存・比べるのが かんたん）。1刻み＝ step(S, inp)。inp = { hold: 0|1, tap: 0|1（このフレームで押した）, tw: -1|0|1 }。
//   ぶら下がり（phase 'hang'）：二重ふりこ（うで＋どうたい／あし）。腰の角度 phi を サーボで動かし、運動方程式の腰の項で勢いが出入りする。
//   空中（phase 'air'）：重心は放物線、角運動量 L は変わらず（かかえこむと I が小さくなって速く回る）。
//   着地（phase 'done'）：足から・体のかたむき・回転・横の速さで 立つ／一歩／しりもち／転倒。
// 角度 th：まっすぐ下を 0、反時計まわり（足が まえへ上がる向き）が正。「うしろ回り」＝ th が増える向き。
(function (root) {
  'use strict';
  const CFG = (typeof require === 'function' && typeof module !== 'undefined' && !root.HighbarConfig) ? require('./config.js') : root.HighbarConfig;
  const PI = Math.PI, TAU = PI * 2;
  const W = CFG.WORLD, B = CFG.BODY, HG = CFG.HANG, AR = CFG.AIR, CA = CFG.CATCH, LD = CFG.LAND, SC = CFG.SCORE, DT = CFG.DT;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const wrap = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };

  // ---------------------------------------------------------------- からだの定数（2リンク）
  const m1 = B.M * B.f1, m2 = B.M * (1 - B.f1), Lu = B.Lu, Ll = B.Ll, d1 = B.d1, d2 = B.d2;
  const I1 = m1 * Lu * Lu / 12, I2 = m2 * Ll * Ll / 12;
  const l1 = Lu - d1, mu = m1 * m2 / B.M;
    const s1 = d1 / Lu;                                        // どうたいの重心の位置（うで＋どうたいの長さに対する割合）
  // 握りの点まわりの慣性（腰の角度 phi と うでの長さ ell で変わる）
  const Aof = (phi, ell) => { ell = ell == null ? Lu : ell; return m1 * s1 * s1 * ell * ell + I1 + m2 * (ell * ell + d2 * d2 + 2 * ell * d2 * Math.cos(phi)) + I2; };
  const Bof = (phi, ell) => { ell = ell == null ? Lu : ell; return m2 * (ell * d2 * Math.cos(phi) + d2 * d2) + I2; };
  const Acm = phi => I1 + I2 + mu * (l1 * l1 + d2 * d2 + 2 * l1 * d2 * Math.cos(phi));   // 重心まわり
  const Jcm = phi => I2 + mu * (d2 * d2 + l1 * d2 * Math.cos(phi));
  // 握りの点から重心までのベクトル
  function comRel(th, phi, ell) {
    ell = ell == null ? Lu : ell;
    const sa = Math.sin(th), ca = Math.cos(th), sb = Math.sin(th + phi), cb = Math.cos(th + phi), k = m1 * s1 * ell + m2 * ell;
    return { x: (k * sa + m2 * d2 * sb) / B.M, y: -(k * ca + m2 * d2 * cb) / B.M };
  }
  function comVel(th, phi, thd, phid, ell, elld) {
    ell = ell == null ? Lu : ell; elld = elld || 0;
    const sa = Math.sin(th), ca = Math.cos(th), sb = Math.sin(th + phi), cb = Math.cos(th + phi), k = m1 * s1 + m2;   // e = (sin, -cos)、e⊥ = (cos, sin)
    return { x: (k * (elld * sa + ell * thd * ca) + m2 * d2 * (thd + phid) * cb) / B.M, y: (k * (-elld * ca + ell * thd * sa) + m2 * d2 * (thd + phid) * sb) / B.M };
  }
  // 関節の位置（握りの点を原点に）。head は うでの先から 0.62 の位置
  function joints(th, phi, ell) {
    ell = ell == null ? Lu : ell;
    const sa = Math.sin(th), ca = Math.cos(th), sb = Math.sin(th + phi), cb = Math.cos(th + phi);
    const hip = { x: ell * sa, y: -ell * ca };
    const sh = ell - 0.55, hd = sh - 0.1;
    return { hand: { x: 0, y: 0 }, head: { x: hd * sa, y: -hd * ca }, shoulder: { x: sh * sa, y: -sh * ca }, hip, knee: { x: hip.x + Ll * 0.5 * sb, y: hip.y - Ll * 0.5 * cb }, feet: { x: hip.x + Ll * sb, y: hip.y - Ll * cb } };
  }

  // 腰のサーボ：目標へ向かう速さ（上限つき）を、加速度の上限つきで追いかける
  function servo(phi, phid, target, rate, accel, kp, h) {
    const v = clamp(kp * (target - phi), -rate, rate);
    return phid + clamp(v - phid, -accel * h, accel * h);
  }

  // ---------------------------------------------------------------- 状態
  function newRun(o) {
    o = o || {};
    const S = {
      v: 1, t: 0, phase: 'hang', mode: o.mode || 'free', assist: o.assist || 1, gSince: 0, lim: o.lim || 0, decl: o.decl ? o.decl.slice() : null,
      th: o.th != null ? o.th : CFG.HINT.startTh, thd: o.thd != null ? o.thd : 0, phi: HG.phiRest, phid: 0, ell: Lu, elld: 0,
      x: 0, y: 0, vx: 0, vy: 0, L: 0, tw: 0, twd: 0, twIn: 0,
      hold: 0, holdF: 0, tapLock: 0, grabBuf: 0, hist: [],
      thRef: 0, amp: 0, ampMax: 0, kipDone: 0, giants: 0, gdir: 0,
      rel: null, elems: [], ded: 0, bonus: 0, chainAt: -9999, lastCatchT: -9999, lastElemKind: '',
      grabs: 0, misses: 0, over: false, res: null, ev: [], G: 1, hits: 0, lands: null, catchOff: null, jump: 0, ups: 0,
    };
    if (o.speed) { S.th = 0; S.thd = (o.dir || 1) * o.speed; S.lastSign = S.thd > 0 ? 1 : -1; }
    if (o.air) { S.phase = 'air'; Object.assign(S, o.air); }
    return S;
  }
  const clone = S => JSON.parse(JSON.stringify(S));
  function hash(S) {
    const q = [S.t, S.phase, S.th, S.thd, S.phi, S.x, S.y, S.vx, S.vy, S.L, S.tw, S.elems.length, S.res ? S.res.total : 0];
    let h = 2166136261 >>> 0; const s = q.map(v => typeof v === 'number' ? Math.round(v * 1e5) : v).join(',');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }

  // ---------------------------------------------------------------- 計算ヘルパー
  const barPos = () => ({ x: 0, y: W.barY });
  // 空中の握りの点（手）の位置（世界）
  function handPos(S) { const c = comRel(S.th, S.phi); return { x: S.x - c.x, y: S.y - c.y }; }
  function posesAir(S) { const h = handPos(S), j = joints(S.th, S.phi), o = {}; for (const k of Object.keys(j)) o[k] = { x: h.x + j[k].x, y: h.y + j[k].y }; return o; }
  // 世界座標の関節（ぶら下がり／空中ともに）。hang: 握りの点＝鉄棒
  function pose(S) {
    if (S.phase === 'hang') { const j = joints(S.th, S.phi, S.ell), o = {}; for (const k of Object.keys(j)) o[k] = { x: j[k].x, y: W.barY + j[k].y }; return o; }
    return posesAir(S);
  }
  function comWorld(S) { if (S.phase === 'hang') { const c = comRel(S.th, S.phi, S.ell); return { x: c.x, y: W.barY + c.y }; } return { x: S.x, y: S.y }; }
  // 握りの点まわりの角運動量（ぶら下がり）
  // 握りの点まわりの角運動量 H = A·thd + b（b は 腰・うでの動きから）
  const bterm = (phi, phid, ell, elld) => m2 * (ell * d2 * Math.cos(phi) * phid - d2 * Math.sin(phi) * elld + d2 * d2 * phid) + I2 * phid;
  const Hbar = S => Aof(S.phi, S.ell) * S.thd + bterm(S.phi, S.phid, S.ell, S.elld);
  // 握りの負荷（体重の何倍か）
  function gripG(S) { const c = comRel(S.th, S.phi, S.ell), r = Math.hypot(c.x, c.y); const cosA = r > 0 ? -c.y / r : 1; return Math.max(0, (r * S.thd * S.thd + W.g * cosA) / W.g); }
  const emit = (S, e) => { S.ev.push(e); return e; };

  // ---------------------------------------------------------------- ぶら下がり
  function hangStep(S, inp) {
    const h = DT / CFG.SUB;
    const tgt = S.hold ? HG.phiMax : HG.phiRest, tl = Lu - (S.hold ? HG.pull : 0);
    let H = Hbar(S);
    for (let i = 0; i < CFG.SUB; i++) {
      S.phid = servo(S.phi, S.phid, tgt, HG.rate, HG.accel, HG.kp, h);
      let np = S.phi + S.phid * h;
      if (np > HG.phiMax) { np = HG.phiMax; S.phid = Math.min(S.phid, 0); } else if (np < HG.phiMin) { np = HG.phiMin; S.phid = Math.max(S.phid, 0); }
      S.elld = servo(S.ell, S.elld, tl, HG.pullRate, HG.pullAccel, HG.pullKp, h);
      S.ell += S.elld * h;
      const tau = -W.g * ((m1 * s1 + m2) * S.ell * Math.sin(S.th) + m2 * d2 * Math.sin(S.th + S.phi));
      H += (tau - HG.damp * H) * h;
      S.phi = np;
      S.thd = (H - bterm(S.phi, S.phid, S.ell, S.elld)) / Aof(S.phi, S.ell);
      S.th += S.thd * h;
    }
    S.G = gripG(S);
    // ふれはば・折り返し・大車輪の数え
    const a = Math.abs(S.th - S.thRef);
    if (a > S.amp) S.amp = a;
    if ((S.thd > 0) !== (S.lastSign > 0) && Math.abs(S.thd) > 1e-9) {
      if (S.lastSign !== undefined && Math.abs(S.thd) < 3.5) { S.thRef = S.th; S.ampMax = Math.max(S.ampMax, S.amp); S.amp = 0; }
      S.lastSign = S.thd > 0 ? 1 : -1;
    }
    if (S.th - S.thRef >= TAU) { S.thRef += TAU; giant(S, 1); } else if (S.th - S.thRef <= -TAU) { S.thRef -= TAU; giant(S, -1); }
    if (S.G > HG.gripG) { emit(S, { k: 'slip', G: S.G }); doRelease(S, true); }
  }
  function giant(S, dir) {
    if (S.gdir === dir) S.giants++; else { S.giants = 1; S.gdir = dir; }
    const id = dir > 0 ? 'giantB' : 'giantF';
    S.gSince++;
    if (S.elems.filter(e => e.id === id).length < SC.maxGiants) addElem(S, CFG.trick(id), { n: S.giants });
    emit(S, { k: 'giant', dir, n: S.giants });
  }

  // ---------------------------------------------------------------- はなす・つかむ
  function doRelease(S, slip) {
    const c = comRel(S.th, S.phi, S.ell), v = comVel(S.th, S.phi, S.thd, S.phid, S.ell, S.elld);
    const H = Hbar(S);
    S.L = H - B.M * (c.x * v.y - c.y * v.x);
    S.x = c.x; S.y = W.barY + c.y; S.vx = v.x; S.vy = v.y;
    if (S.spring && !slip) { const k = 1 + 0.025 * S.spring * Math.min(5, S.G); S.vx *= k; S.vy *= k; }   // じゆう練習だけ：しなる棒に はじかれる
    S.phase = 'air'; S.jump++; S.ell = Lu; S.elld = 0;
    const ll = S.lastCatchT;
    S.rel = { t0: S.t, th0: S.th, thd0: S.thd, x0: S.x, y0: S.y, vx0: v.x, vy0: v.y, phiMax: S.phi, ymax: S.y, tuckF: 0, twMax: 0, hit: 0, ok: 0, closest: 9, slip: !!slip, chained: (S.t - ll) <= SC.chainFrames && S.lastElemKind === 'catch', afterGiant: S.gSince > 0, amp: S.ampMax };
    S.grabBuf = 0; S.hist = []; S.tapLock = 4; S.catchOff = null;
    emit(S, { k: 'release', th: S.th, thd: S.thd, vx: v.x, vy: v.y, y: S.y, slip: !!slip });
  }
  // つかめるか：手の位置・体の向き・手の速さ
  function catchCheck(a, mul) {
    // a = { x, y, th, phi, thd... } 空中の状態（のコピー）
    const hp = { x: a.x - comRel(a.th, a.phi).x, y: a.y - comRel(a.th, a.phi).y };
    const dx = hp.x, dy = hp.y - W.barY, dist = Math.hypot(dx, dy);
    const ang = Math.abs(wrap(a.th));
    const hv = { x: a.vx + (-a.thd * comRel(a.th, a.phi).y * -1) * 0, y: a.vy };
    const spd = Math.hypot(a.vx, a.vy);
    return { dist, ang, spd, ok: dist <= CA.radius * (mul || 1) && ang <= CA.angle && a.phi <= 1.35 && spd <= CA.speedMax, hp };
  }
  function airSnap(S) { return { x: S.x, y: S.y, vx: S.vx, vy: S.vy, th: S.th, phi: S.phi, phid: S.phid, thd: S.thd, L: S.L, tw: S.tw, twd: S.twd, t: S.t, phiMax: S.rel ? S.rel.phiMax : 0 }; }
  function tryCatch(S) {
    const a = airSnap(S), r = catchCheck(a, S.assist);
    if (S.rel && r.dist < S.rel.closest) S.rel.closest = r.dist;
    if (!r.ok) return false;
    doCatch(S, r); return true;
  }
  function doCatch(S, r) {
    const hp = r.hp;
    // 勢い：握りの点（鉄棒）まわりの角運動量を保ったまま ぶら下がりへ
    const cx = S.x - 0, cy = S.y - W.barY;
    const H = S.L + B.M * (cx * S.vy - cy * S.vx);
    const off = { x: hp.x - 0, y: hp.y - W.barY };
    S.phase = 'hang'; S.jump++;
    S.ell = Lu; S.elld = 0;
    S.thd = (H * (1 - CA.loss) - bterm(S.phi, S.phid, Lu, 0)) / Aof(S.phi, Lu);
    S.catchOff = { x: off.x, y: off.y, t: 0 };
    S.lastCatchT = S.t; S.gSince = 0; S.grabBuf = 0; S.hist = []; S.tapLock = 6; S.grabs++;
    S.thRef = S.th; S.amp = 0; S.lastSign = S.thd > 0 ? 1 : -1; S.holdF = 0;
    const R = S.rel; R.th1 = S.th; R.dist = r.dist; R.ang = r.ang; R.t1 = S.t;
    // 勢いが強すぎて握れない
    S.G = gripG(S);
    finishCatch(S, R, r);
  }
  function rotInfo(S, R) {
    const dpsi = S.th - R.th0, units = Math.abs(dpsi) / TAU;
    const rot = Math.floor(units + CFG.ROT_ROUND);
    const hw = Math.round(Math.abs(S.tw) / PI);
    const shape = R.phiMax < 0.7 ? 'lay' : R.phiMax < 1.8 ? 'pike' : 'tuck';
    return { dpsi, units, rot, dir: dpsi >= 0 ? 1 : -1, hw, shape, twErr: Math.abs(S.tw - Math.round(S.tw / PI) * PI) };
  }
  function matchTrick(kind, ri) {
    let best = null;
    for (const t of CFG.TRICKS) {
      if (t.kind !== kind) continue;
      if (t.rot !== ri.rot || t.tw !== ri.hw) continue;
      if (kind === 'catch' && ri.rot === 0 && (t.over ? !ri.over || t.dir !== ri.dir : ri.over)) continue;
      if (ri.rot > 0 && t.dir !== ri.dir) continue;
      if (ri.rot > 0 && t.shape !== ri.shape) continue;
      best = t; break;
    }
    return best;
  }
  function finishCatch(S, R, r) {
    const ri = rotInfo(S, R);
    ri.over = R.over && S.x * R.over > 0.35 ? 1 : 0;
    let t = matchTrick('catch', ri);
    let ded = 0;
    ded += clamp(r.dist / CA.radius, 0, 1) * 0.25 + clamp(r.ang / CA.angle, 0, 1) * 0.2;
    if (ri.twErr > 0.35 && ri.hw > 0) ded += 0.25;
    if (R.hit) ded += 0.5;
    const lowH = R.ymax < W.barY + 0.3 && ri.rot > 0; if (lowH) ded += 0.3;
    const ex = { rot: ri.rot, shape: ri.shape, dir: ri.dir, hw: ri.hw, dist: r.dist, ang: r.ang, ymax: R.ymax, chained: R.chained, over: ri.over, ded, hang: S.t - R.t0 };
    if (!t) { const o = CFG.OTHER.catch; t = { id: o.id, kind: 'catch', ja: o.ja, en: o.en, diff: o.diff * Math.max(1, ri.rot), rot: ri.rot, shape: ri.shape, dir: ri.dir, tw: ri.hw, lv: 0 }; }
    // 高さのごほうび
    ex.hb = clamp((R.ymax - W.barY) / 2.5, 0, 1) * SC.heightBonus * (ri.rot > 0 ? 1 : 0);
    if (ri.hw % 2 === 1) ex.ded += 0.3, ded += 0.3;
    addElem(S, t, ex);
    if (ri.over && ri.rot > 0) ex.hb += 0.3;                          // 宙返りで とびこえた
    S.ded += ded; S.bonus += ex.hb;
    S.lastElemKind = 'catch';
    emit(S, { k: 'catch', id: t.id, rot: ri.rot, dir: ri.dir, shape: ri.shape, hw: ri.hw, over: ri.over, dist: r.dist, ded, chained: R.chained, G: S.G });
    S.rel = null; S.twd = 0; S.tw = 0;
  }
  function addElem(S, t, ex) {
    const first = !S.elems.some(e => e.id === t.id);
    const rep = S.elems.filter(e => e.id === t.id).length;
    const e = Object.assign({ id: t.id, kind: t.kind, diff: t.diff, w: rep ? Math.pow(SC.repeat, rep) : 1, f: S.t, first }, ex || {});
    S.elems.push(e); return e;
  }

  // ---------------------------------------------------------------- 空中
  function airStep(S, inp) {
    const R = S.rel;
    const tgt = S.hold ? AR.phiTuck : AR.phiExt;
    S.phid = servo(S.phi, S.phid, tgt, AR.rate, AR.accel, AR.kp, DT);
    S.phi = clamp(S.phi + S.phid * DT, -0.5, AR.phiTuck + 0.05);
    S.thd = (S.L - Jcm(S.phi) * S.phid) / Acm(S.phi);
    S.th += S.thd * DT;
    S.vy -= W.g * DT; { const x0 = S.x; S.x += S.vx * DT; if (R && x0 * S.x < 0 && S.y > W.barY + 0.3) R.over = S.vx > 0 ? 1 : -1; } S.y += S.vy * DT;
    // ひねり
    S.twIn = inp && inp.tw ? inp.tw : 0;
    if (S.twIn && S.phi <= AR.twistPhiMax) S.twd = clamp(S.twd + S.twIn * AR.twistAccel * DT, -AR.twistMax, AR.twistMax);
    else if (S.twd !== 0) { const b = AR.twistBrake * DT; S.twd = Math.abs(S.twd) <= b ? 0 : S.twd - Math.sign(S.twd) * b; }
    S.tw += S.twd * DT;
    if (!S.twIn && S.twd === 0) { const tg = Math.round(S.tw / PI) * PI, e = tg - S.tw; if (Math.abs(e) < AR.twistSnap) S.tw += clamp(e, -6 * DT, 6 * DT); }
    if (R) {
      R.phiMax = Math.max(R.phiMax, S.phi); R.ymax = Math.max(R.ymax, S.y); if (S.phi > 1.5) R.tuckF++;
      // 鉄棒への ぶつかり（はなした直後はなし）
      if (S.t - R.t0 > CA.grace) {
        const P = posesAir(S), b = barPos();
        for (const k of ['hip', 'knee', 'feet', 'shoulder', 'head']) { if (Math.hypot(P[k].x - b.x, P[k].y - b.y) < CA.hitR) { if (!R.hit) { R.hit = 1; S.hits++; emit(S, { k: 'hit', part: k }); S.vx *= -0.3; S.vy = Math.min(S.vy, 0) * 0.5; S.L *= 0.6; S.ded += 0.5; } break; } }
      }
    }
    // つかむ・ふくろの履歴
    S.hist.push(airSnap(S)); if (S.hist.length > CA.lateFrames + 1) S.hist.shift();
    if (S.grabBuf > 0) { if (tryCatch(S)) return; S.grabBuf--; }
    else if (R) { const r = catchCheck(airSnap(S), S.assist); if (r.dist < R.closest) R.closest = r.dist; }
    // 地面
    const P = posesAir(S);
    let low = 'feet', ly = P.feet.y;
    for (const k of ['hip', 'hand', 'head', 'knee']) if (P[k].y < ly - 1e-9) { ly = P[k].y; low = k; }
    if (ly <= W.groundY) land(S, low, P);
  }

  // ---------------------------------------------------------------- 着地
  function land(S, part, P) {
    const R = S.rel; S.phase = 'done'; S.over = true; S.jump++;
    const ri = R ? rotInfo(S, R) : { rot: 0, hw: 0, dir: 1, shape: 'lay', twErr: 0, units: 0 };
    const v = { x: P.feet.x - S.x, y: P.feet.y - S.y };
    const tilt = Math.atan2(Math.abs(v.x), -v.y);
    let g = tilt <= LD.perfect ? 0 : tilt <= LD.good ? 1 : tilt <= LD.ok ? 2 : tilt <= LD.sit ? 3 : 4;
    const om = Math.abs(S.thd);
    const mods = [];
    if (part !== 'feet' && part !== 'knee') { g = 4; mods.push('part'); }
    else {
      if (om > LD.omegaOk) { g++; mods.push('spin'); }
      if (Math.abs(S.vx) > LD.vxOk) { g++; mods.push('drift'); }
      if (S.phi > 0.9) { g++; mods.push('tuck'); }
      if (ri.twErr > LD.twistTol) { g++; mods.push('twist'); }
      else if (ri.hw % 2 === 1) { g++; mods.push('facing'); }
    }
    g = Math.min(4, g);
    const q = ['stick', 'step', 'big', 'sit', 'fall'][g];
    const pen = [SC.landStick, SC.landStep, SC.landBig, SC.landSit, SC.landFall][g];
    S.ded += pen; S.bonus += SC.landBonus[q];
    let t = null, ex = { rot: ri.rot, shape: ri.shape, dir: ri.dir, hw: ri.hw, land: q, tilt, om, vx: S.vx, mods, ymax: R ? R.ymax : 0, chained: R ? R.chained : false, ded: pen };
    if (R && !R.slip && R.closest != null) {
      t = matchTrick('dismount', ri);
      if (!t) { const o = CFG.OTHER.dismount; t = { id: o.id, kind: 'dismount', ja: o.ja, en: o.en, diff: o.diff * Math.max(1, ri.rot), rot: ri.rot, shape: ri.shape, dir: ri.dir, tw: ri.hw, lv: 0 }; }
    }
    // おりる技の点は、立てた（しりもちまで）ときだけ。転んだら難度は半分
    if (t) { const e = addElem(S, t, ex); if (g >= 4) e.w *= 0.5; e.hb = clamp(((R ? R.ymax : 0) - W.barY) / 2.5, 0, 1) * SC.heightBonus * (g <= 3 ? 1 : 0); S.bonus += e.hb; }
    S.lastElemKind = 'dismount';
    S.lands = { q, g, tilt, om, mods, part, rot: ri.rot, hw: ri.hw, shape: ri.shape, dir: ri.dir };
    emit(S, { k: 'land', q, g, tilt, mods, id: t ? t.id : null, rot: ri.rot, part, x: P.feet.x });
    finish(S);
  }

  // ---------------------------------------------------------------- 得点
  function score(S) {
    const dw = (S.decl || null);
    let D = 0, C = 0, n = 0;
    for (const e of S.elems) {
      if (n >= SC.maxElems) break; n++;
      let w = e.w;
      if (dw) w *= dw.indexOf(e.id) >= 0 ? SC.declared : SC.undeclared;
      D += e.diff * w;
      if (e.chained && e.kind !== 'grip') C += e.kind === 'catch' || e.kind === 'dismount' ? (e.afterGiant ? SC.chainGiant : SC.chainBonus) * w : 0;
    }
    const any = S.elems.length > 0;
    let E = SC.eStart - S.ded + S.bonus;
    if (!S.lands) E -= SC.noDismount;
    E = clamp(E, 0, 10);
    const total = any ? clamp(Math.round((D + E + C) * SC.mult), 0, SC.cap) : 0;
    return { D, E, C, total, n: S.elems.length };
  }
  function finish(S) { S.res = score(S); S.res.land = S.lands ? S.lands.q : 'none'; S.over = true; if (S.phase !== 'done') S.phase = 'done'; emit(S, { k: 'end', total: S.res.total }); }

  // ---------------------------------------------------------------- 1刻み
  function step(S, inp) {
    S.ev = [];
    if (S.over) return S.ev;
    inp = inp || {};
    const hold = inp.hold ? 1 : 0;
    // けあがり：曲げてから のばしたとき（ふれはばが小さい うちだけ）
    if (S.hold && !hold && S.phase === 'hang') {
      if (!S.kipDone && S.holdF >= 10 && S.th > 0.3 && S.th < 1.4 && S.thd > 0.4 && S.ampMax < 1.7) {
        S.kipDone = 1; S.thd += 1.2; addElem(S, CFG.trick('kip'), {}); emit(S, { k: 'kip' });
      }
    }
    S.hold = hold; S.holdF = hold ? S.holdF + 1 : 0;
    S.t++;
    if (S.tapLock > 0) S.tapLock--;
    if (S.phase === 'hang') {
      if (inp.tap && S.tapLock <= 0) { doRelease(S, false); }
    } else if (S.phase === 'air') {
      if (inp.tap) {
        S.grabBuf = CA.grabBuffer;
        // すこし通りすぎた分は、時間をもどして つかむ
        for (let i = S.hist.length - 1; i >= 0 && CA.lateFrames > 0; i--) {
          const a = S.hist[i], r = catchCheck(a, S.assist);
          if (r.ok) { Object.assign(S, a, { t: a.t }); if (S.rel) S.rel.phiMax = Math.max(S.rel.phiMax, a.phiMax || 0); doCatch(S, r); break; }
        }
      }
    }
    if (S.over) return S.ev;
    if (S.phase === 'hang') hangStep(S, inp);
    else if (S.phase === 'air') airStep(S, inp);
    if (S.catchOff) { S.catchOff.t++; if (S.catchOff.t > 6) S.catchOff = null; }
    // 時間切れ（チャレンジなど）
    if (!S.over && S.lim && S.t >= S.lim) { emit(S, { k: 'timeup' }); if (S.phase === 'hang') doRelease(S, false); }
    return S.ev;
  }


  // ---------------------------------------------------------------- 手びき・おまかせ（テスト・おてほん・「ここではなす」の表示に使う）
  // スイングの いきおい：いちばん下を通るときの 角速度（rad/s）に直した値
  function bottomSpeed(S) {
    if (S.phase !== 'hang') return 0;
    const A = Aof(S.phi, S.ell), k = (m1 * s1 + m2) * S.ell, V = -W.g * (k * Math.cos(S.th) + m2 * d2 * Math.cos(S.th + S.phi)), Vb = -W.g * (k + m2 * d2);
    const Ek = 0.5 * A * S.thd * S.thd;
    return Math.sqrt(Math.max(0, 2 * (Ek + V - Vb) / A)) * (S.thd < 0 ? -1 : 1);
  }
  // ふりのヒント：鉄棒のうしろ側にいるとき「曲げる」、まえ側で「のばす」
  function pumpHint(S, dir) {
    const h = CFG.HINT[dir < 0 ? '-1' : '1'];
    let ph = Math.atan2(S.thd / CFG.HINT.w0, wrap(S.th)) - h.start; ph = ((ph % TAU) + TAU) % TAU;
    return ph < h.len ? 1 : 0;
  }
  // 空中のおまかせ：plan = { rot（回転数）, dir（+1 うしろ/-1 まえ）, shape, ext（のばしはじめる残りの角度）, off, hw（半ひねり）, grab（0/1）, d0 }
  function flightInput(S, th0, i, plan) {
    const inp = { hold: 0, tap: 0, tw: 0 };
    const prog = (S.th - th0) * plan.dir, target = plan.rot * TAU + (plan.off || 0);
    if (plan.shape !== 'lay' && i >= (plan.d0 || 0) && prog < target - plan.ext) inp.hold = plan.shape === 'pike' ? (S.phi < 1.2 ? 1 : 0) : 1;
    if (plan.hw && S.phi <= AR.twistPhiMax) { const stop = S.twd * S.twd / (2 * AR.twistBrake); if (Math.abs(S.tw) + stop < plan.hw * PI - 0.1) inp.tw = plan.tdir || 1; }
    if (plan.grab && (!plan.over || (S.rel && S.rel.over && S.x * S.rel.over > 0.35))) { const r = catchCheck(airSnap(S), S.assist); if (r.ok && r.dist < CA.radius * S.assist * 0.9) inp.tap = 1; }
    return inp;
  }
  // 1回ぶんの おまかせ飛行：ここ（S は はなした直後の空中の状態）からplanを実行して、どうなるか
  function runFlight(S0, plan, maxF) {
    const S = clone(S0), th0 = S.th;
    for (let i = 0; i < (maxF || 300) && !S.over; i++) {
      const ev = step(S, flightInput(S, th0, i, plan));
      for (const e of ev) if (e.k === 'catch') return { kind: 'catch', ev: e, S, frames: i };
    }
    if (S.over) return { kind: 'land', ev: S.lands, S, frames: S.t - S0.t };
    return { kind: 'none', S };
  }
  const planFor = (t, ext, off) => ({ rot: t.rot, dir: t.dir || 1, shape: t.shape || 'lay', ext, off: off || 0, hw: t.tw || 0, over: t.over || 0, grab: 1 });
  const EXTS = [0.4, 0.9, 1.4, 1.9, 2.4, 2.9, 3.4], OFFS = [0, -0.9];
  // 「ここではなすと そのわざが とどく」フレーム（いまのふりをそのまま続けたとき）。stride 刻みで 先 horizon フレームまで
  function zone(S0, trick, o) {
    o = o || {}; const H = o.horizon || 90, stride = o.stride || 2, out = [], S = clone(S0);
    if (S.phase !== 'hang') return out;
    for (let k = 0; k < H; k++) {
      if (k % stride === 0) {
        const T = clone(S); T.ev = []; const keepAssist = T.assist; T.assist = o.assist || 1.15; T.tapLock = 0; step(T, { hold: S.hold, tap: 1 }); T.assist = o.assist || 1.15;
        if (T.phase === 'air') {
          let ok = false;
          for (const ext of EXTS) { for (const off of OFFS) {
            const r = runFlight(T, planFor(trick, ext, off), 220);
            if (trickOk(r, trick)) { ok = true; break; }
          } if (ok) break; if (trick.rot === 0 && trick.kind === 'catch') break; }
          T.assist = keepAssist;
          if (ok) out.push({ k, th: S.th, thd: S.thd });
        }
      }
      step(S, { hold: o.pump ? pumpHint(S) : S.hold });
      if (S.phase !== 'hang') break;
    }
    return out;
  }

  // zone を すこしずつ進める版（画面の更新ごとに next() を呼ぶ。1回の next は ふりの 1 候補ぶん＝約 1〜2ms）。out に結果がたまる。
  function zoneJob(S0, trick, o) {
    o = o || {};
    const job = { out: [], done: false };
    const H = o.horizon || 90, stride = o.stride || 2, S = clone(S0), asst = o.assist || 1.15;
    let k = 0;
    job.next = function () {
      if (job.done) return { done: true };
      while (k < H) {
        const kk = k++;
        let hit = false;
        if (kk % stride === 0) {
          const T = clone(S); T.ev = []; T.assist = asst; T.tapLock = 0; step(T, { hold: S.hold, tap: 1 }); T.assist = asst;
          if (T.phase === 'air') {
            for (const ext of EXTS) {
              for (const off of OFFS) {
                const r = runFlight(T, planFor(trick, ext, off), 220);
                if (trickOk(r, trick)) { hit = true; break; }
              }
              if (hit || (trick.rot === 0 && trick.kind === 'catch')) break;
            }
            if (hit) job.out.push({ k: kk, th: S.th, thd: S.thd });
          }
        }
        step(S, { hold: S.hold });
        if (S.phase !== 'hang') { k = H; }
        if (kk % stride === 0) return { done: false };
      }
      job.done = true; return { done: true };
    };
    return job;
  }

  // その技が決まるか：いま（S は ぶら下がり）はなしたとき、おまかせの計画のどれかで技になる？ なる計画を返す（なければ null）
  function trickOk(r, trick) {
    return trick.kind === 'catch' ? (r.kind === 'catch' && r.ev.rot === trick.rot && r.ev.hw === trick.tw && r.ev.shape === (trick.rot ? trick.shape : r.ev.shape) && r.ev.dir === (trick.rot || trick.over ? trick.dir : r.ev.dir) && (trick.rot > 0 || !!trick.over === !!r.ev.over))
      : (r.kind === 'land' && r.ev && r.ev.rot === trick.rot && r.ev.hw === trick.tw && r.ev.g <= 2 && (trick.rot === 0 || (r.ev.dir === trick.dir && r.ev.shape === trick.shape)));
  }
  function autoPlan(S0, trick, assist) {
    if (S0.phase !== 'hang') return null;
    const T = clone(S0); T.ev = []; T.assist = assist || S0.assist; T.tapLock = 0; step(T, { hold: S0.hold, tap: 1 });
    if (T.phase !== 'air') return null;
    for (const ext of EXTS) for (const off of OFFS) { const plan = planFor(trick, ext, off); if (trickOk(runFlight(T, plan, 220), trick)) return plan; if (trick.rot === 0 && trick.kind === 'catch') break; }
    return null;
  }

  const API = { bottomSpeed, pumpHint, flightInput, runFlight, planFor, zone, zoneJob, autoPlan, trickOk, bterm, CFG, step, newRun, clone, hash, pose, comWorld, comRel, comVel, joints, handPos, Aof, Bof, Acm, Jcm, Hbar, gripG, catchCheck, rotInfo, score, wrap, servo, TAU, PI, consts: { m1, m2, I1, I2, mu, l1 }, tricks: CFG.TRICKS, finish };
  root.HighbarEngine = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
