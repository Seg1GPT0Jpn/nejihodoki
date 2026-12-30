// ずつきサッカーの CPU（レベル 1〜10）。engine.js の「いまの状態」を見て、1フレームぶんの入力（ビット）を返す。
// しくみ：
//   ・うごく向き（左／右）は ルールで決める（ボールのうしろへ回る／ゴールの前で待つ／シュートの通り道へ入る）。
//   ・キックとジャンプは「ためし打ち」で決める：ボールが近いとき、いくつかの動き（なにもしない／ひくいキック／たかいキック／ジャンプ／ジャンプしてキック を数フレームおくらせたものも）を
//     engine のコピーで約0.5秒だけ先まで動かして、いちばん点のよいものをえらぶ（ボールがあいてのゴールへ行く・自分のゴールからはなれる・ゴールが入る を高く）。
// レベルでかわるもの（表 LV）：
//   react ＝ 見えるまでのおくれ（フレーム。ボールを「このフレーム前」のものとして見る）  err ＝ ボールの位置の読みちがい（ピクセル。ときどき引きなおす）
//   skill＝ためし打ちを「ちゃんと考える」確率（のこりは なんとなくキック）  cand＝ためし打ちの数  push＝前へ出る度合い  speed＝走る速さの出し方
//   out  ＝ ゴール前に なんフレームいたら 出るか（300 で こおる。よわいレベルは ときどき まにあわない）
//   sup  ＝ ひっさつを使うつもりになる確率（フレームごと。0なら使わない）  hz＝先を見るフレーム数  period＝ためし打ちをやりなおす間隔（フレーム）
// node でもブラウザでも動く（window.HeadkickAI）。engine と同じく sin / cos / random は使わない（種つきの乱数）。
(function (root) {
  'use strict';
  const E = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.HeadkickEngine;
  const { B, W, GROUND: G } = E;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const LV = [];
  for (let L = 1; L <= 10; L++) {
    const t = (L - 1) / 9;
    LV[L] = {
      react: Math.round(lerp(30, 2, t)), err: lerp(170, 3, Math.sqrt(t)), skill: lerp(0.0, 1.0, t), cand: Math.round(lerp(3, 10, t)), push: lerp(0.1, 0.85, t),
      speed: lerp(0.5, 1.0, t) - (L < 3 ? 0.12 : 0), refr: Math.round(lerp(30, 12, t)), sup: L < 3 ? 0 : lerp(0.0, 0.05, (L - 3) / 7), hz: Math.round(lerp(12, 28, t)), period: Math.round(lerp(10, 3, t)), out: Math.round(lerp(268, 225, t)),
    };

  }
  function mk(seed) { let s = (seed | 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function create(level, seat, seed) {
    level = clamp(level | 0, 1, 10);
    return { lv: level, seat, P: LV[level], r: mk((seed | 0) * 31 + level * 7 + seat), hist: [], errX: 0, errY: 0, errAt: -999, act: null, actAt: -999 };
  }

  // うごく向き（-1/0/1）を決めるルール。b＝見えているボール {x,y,vx,vy}、gain＝先読みの度合い
  function moveDir(st, seat, b, P, errX, gain) {
    const me = st.p[seat], foe = st.p[1 - seat], d = E.dirOf(me), s = E.sizeOf(me), lg = me.leg > 0 ? 1.7 : 1;
    const ownX = seat === 0 ? 0 : W, OFF = 52 * s * lg, hb = G - b.y;
    const land = E.landing(st, b), lx = clamp(land.x + errX, 30, W - 30);
    const ahead = (b.x - me.x) * d, mineSide = (b.x - ownX) * d < W * 0.5, incoming = (b.vx * d) < -80;
    const meDist = Math.abs(lx - me.x), foeDist = Math.abs(lx - foe.x);
    const ballMine = meDist <= foeDist + 50 * (1 - gain) - 25;
    let tx;
    if (ahead < -12 && mineSide) tx = b.x - d * OFF * 1.2;                                  // ボールがうしろ：ゴールがわへ回りこむ
    else if (ballMine || (!mineSide && !incoming)) {
      const cr = hb > 90 ? E.crossAt(st, b, G - 62) : null;                                  // 足のとどく高さでボールがくる場所
      const sx = cr ? cr.x + errX * 0.5 : (hb > 90 ? lx : b.x + b.vx * 0.05);
      tx = sx - d * OFF * 0.95;
      if (!mineSide && Math.abs(ahead) > 430 && !ballMine) tx = ownX + d * lerp(150, 330, P.push);
    } else {
      const hx = ownX + d * clamp(0.22 * Math.abs(b.x - ownX), 70, lerp(150, 260, P.push));
      const cr = incoming ? E.crossAt(st, b, G - 100) : null;
      tx = cr && Math.abs(cr.x - ownX) < 460 ? lerp(hx, clamp(cr.x - d * 20 + errX * 0.4, 40, W - 40), 0.9) : hx;
    }
    if (me.gz > P.out) tx = ownX + d * Math.max((tx - ownX) * d, E.C.CAMP.X + 26);          // こおる前に ゴール前から 出る
    tx = clamp(tx, 40, W - 40);
    const dx = tx - me.x, tol = 5 + P.err * 0.1 + Math.abs(me.vx) * 0.05;
    return Math.abs(dx) > tol ? (dx > 0 ? 1 : -1) : 0;
  }
  const bitsOf = mv => (mv > 0 ? B.R : mv < 0 ? B.L : 0);
  // ためし打ちの相手の動き（かんたんなルール。キックもする）
  function dummy(st, seat) {
    const p = st.p[seat], d = E.dirOf(p), b = st.b, s = E.sizeOf(p);
    const tx = b.x - d * 52 * s, dx = tx - p.x; let inp = Math.abs(dx) > 8 ? (dx > 0 ? B.R : B.L) : 0;
    const ahead = (b.x - p.x) * d, hb = G - b.y;
    if (ahead > -10 && ahead < 95 * s && hb < 120) inp |= hb > 60 ? B.K2 : B.K1;
    return inp;
  }
  // ためし打ち：{ j: ジャンプ, k: キック（0/1=ひくい/2=たかい）, dl: なんフレームあとに押すか }。よく使うものから順
  const ACTS = [
    { j: 0, k: 1, dl: 0 }, { j: 0, k: 2, dl: 0 }, { j: 1, k: 2, dl: 4 }, { j: 0, k: 1, dl: 4 }, { j: 0, k: 2, dl: 4 }, { j: 1, k: 0, dl: 0 },
    { j: 0, k: 1, dl: 8 }, { j: 0, k: 2, dl: 8 }, { j: 1, k: 2, dl: 8 }, { j: 0, k: 0, dl: 0 },
  ];
  function evaluate(st0, seat, a, hz, P, gain) {
    const st = E.clone(st0), d = seat === 0 ? 1 : -1, foeSeat = 1 - seat, ownX = seat === 0 ? 0 : W;
    const g0 = st.sc[seat] - st.sc[foeSeat];
    let minD = 1e9;
    for (let i = 0; i < hz; i++) {
      let inp = bitsOf(moveDir(st, seat, st.b, P, 0, gain));
      if (i >= a.dl && i < a.dl + 3) { if (a.j) inp |= B.J; if (a.k === 1) inp |= B.K1; else if (a.k === 2) inp |= B.K2; }
      const ins = [0, 0]; ins[seat] = inp; ins[foeSeat] = dummy(st, foeSeat);
      E.step(st, ins);
      if (st.ph === 2) break;
      const dd = Math.abs(st.b.x - ownX); if (dd < minD) minD = dd;
    }
    const b = st.b, g1 = st.sc[seat] - st.sc[foeSeat];
    let v = 1500 * (g1 - g0);
    v += (b.x - W / 2) * d * 0.55 + b.vx * d * 0.12;
    if (minD < 260) v -= (260 - minD) * 0.8;
    return v;
  }
  const press = (inp, a) => { if (a.j) inp |= B.J; if (a.k === 1) inp |= B.K1; else if (a.k === 2) inp |= B.K2; return inp; };
  // st: engine の状態。戻り値：入力ビット
  function think(ai, st) {
    const P = ai.P, me = st.p[ai.seat], foe = st.p[1 - ai.seat], r = ai.r;
    const b = st.b;
    ai.hist.push({ x: b.x, y: b.y, vx: b.vx, vy: b.vy });
    if (ai.hist.length > 40) ai.hist.shift();
    if (st.ph === 2) return 0;
    const ob = ai.hist[Math.max(0, ai.hist.length - 1 - P.react)];
    const gain = clamp((ai.lv - 3) / 6, 0, 1);
    if (st.f - ai.errAt > P.refr) { ai.errAt = st.f; ai.errX = (r() * 2 - 1) * P.err; ai.errY = (r() * 2 - 1) * P.err * 0.4; }
    const ex = P.react * gain / 60;
    const seen = { x: ob.x + ob.vx * ex + ai.errX * 0.4, y: Math.min(G - 20, ob.y + ob.vy * ex + ai.errY * 0.4), vx: ob.vx, vy: ob.vy };
    let inp = bitsOf(moveDir(st, ai.seat, seen, P, ai.errX, gain));
    if (inp && ((st.f + ai.seat * 3) % 10) >= Math.round(P.speed * 10)) inp = 0;       // おそいレベルは ときどき止まる
    const d = E.dirOf(me), s = E.sizeOf(me);
    const near = Math.abs(seen.x - me.x) < 150 * s + Math.abs(seen.vx) * 0.15 && seen.y > G - 260 && me.fz <= 0;
    if (near && !me.kk) {
      const age = st.f - ai.actAt;
      if (ai.act && age >= ai.act.dl && age < ai.act.dl + 3) inp = press(inp, ai.act);
      else if (age >= P.period) {
        const view = E.clone(st); view.b.x = seen.x; view.b.y = seen.y; view.b.vx = seen.vx; view.b.vy = seen.vy;
        let best = ACTS[0], bv = -1e18;
        if (r() < P.skill) { for (let i = 0; i < P.cand; i++) { const a = ACTS[i % ACTS.length], v = evaluate(view, ai.seat, a, P.hz, P, gain); if (v > bv) { bv = v; best = a; } } }
        else best = r() < 0.35 ? ACTS[9] : ACTS[Math.floor(r() * ACTS.length)];   // ためさずに、なんとなくの動き（ときどき なにもしない）
        ai.act = best; ai.actAt = st.f;
        if (best.dl === 0) inp = press(inp, best);
      }
    }
    // ひっさつ
    if (st.sup && st.ph === 1 && me.cd <= 0 && me.fz <= 0 && P.sup > 0) {
      const left = st.t / 60, ownX = ai.seat === 0 ? 0 : W;
      let slot = 0;
      for (let k = 0; k < me.sl.length && !slot; k++) {
        if ((me.ms >> k) & 1) continue;
        const sp = E.SUPERS[me.sl[k]].id, nearB = Math.abs(b.x - me.x) < 260, foeNear = Math.abs(b.x - foe.x) < 220, mineSide = (b.x - ownX) * d < W * 0.5, danger = mineSide && (b.vx * d) < -80;
        let ok = false;
        switch (sp) {
          case 'keeper': case 'wall': ok = danger && Math.abs(b.x - ownX) < 520; break;
          case 'frost': case 'mini': case 'mud': case 'reverse': ok = foeNear && nearB; break;
          case 'power': case 'legs': case 'giant': case 'rocket': case 'moon': ok = nearB; break;
          case 'warp': ok = Math.abs(b.x - me.x) > 320 && b.y > G - 80; break;
          case 'wide': case 'decoy': case 'bomb': case 'gale': case 'magnet': case 'feather': ok = !mineSide || nearB; break;
          default: ok = true;
        }
        if (left < 18) ok = true;
        if (ok && (r() < P.sup || left < 14)) slot = k + 1;
      }
      if (slot) inp |= slot << B.SUP;
    }
    return inp;
  }
  const api = { LV, create, think };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeadkickAI = api;
})(typeof window !== 'undefined' ? window : globalThis);
