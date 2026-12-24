// ダイヤモンドデイズ：CPU のかしこさ（レベル 1〜10）。ピッチャーの配球・バッターのスイング・走塁・ベンチをきめる。
// レベルがあがるほど、コントロールがよく、配球にまぜかたがあり、見きわめとタイミングが正確になる。
(function (root) {
  'use strict';
  const E = root.DiamondEngine || (typeof require !== 'undefined' ? require('./engine.js') : null);
  const cl = (x, a, b) => (x < a ? a : x > b ? b : x);
  const tOf = lvl => (cl(lvl, 1, 10) - 1) / 9;

  // ---- ピッチャー（CPU）：{ type, tx, ty, q }
  function planPitch(S, lvl) {
    const t = tOf(lvl), p = E.curPitcher(S), b = E.curBatter(S), rnd = () => E.rnd(S);
    const types = ['ff'].concat(p.pitches.map(a => a[0]));
    let type;
    const hist = S.aiHist || (S.aiHist = []);
    const last = hist.length ? hist[hist.length - 1] : null;
    const ahead = S.strikes - S.balls;
    if (t < 0.25) type = types[(rnd() * types.length) | 0];
    else {
      // ストレート主体。2ストライクではかわす球、3ボールではストレート
      const w = types.map((k, i) => (k === 'ff' ? (S.balls === 3 ? 5 : ahead >= 1 ? 1.6 : 2.6) : (ahead >= 1 ? 2.2 : 1.2) + (p.pitches.find(a => a[0] === k) || [0, 3])[1] * 0.15));
      if (last && t > 0.5) { const i = types.indexOf(last); if (i >= 0 && hist.length > 1 && hist[hist.length - 2] === last) w[i] *= 0.3; }
      let s = w.reduce((a, c) => a + c, 0), r = rnd() * s; type = types[0]; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) { type = types[i]; break; } }
    }
    // コース
    let tx, ty;
    const strikeNeeded = S.balls === 3 || (t < 0.3);
    const chase = !strikeNeeded && (S.strikes === 2 || ahead >= 1) && rnd() < 0.25 + 0.5 * t;
    if (strikeNeeded && t < 0.3) { tx = (rnd() - 0.5) * 1.1; ty = (rnd() - 0.5) * 1.1; }
    else if (chase) { const side = rnd() < 0.5 ? -1 : 1; tx = side * (1.05 + rnd() * 0.3); ty = (rnd() - 0.6) * 1.8; if (rnd() < 0.5) { tx = (rnd() - 0.5) * 1.2; ty = -1.1 - rnd() * 0.25; } }
    else { const edge = 0.95 + 0.4 * t; tx = (rnd() < 0.5 ? -1 : 1) * edge * (0.35 + rnd() * 0.75); ty = (rnd() < 0.5 ? -1 : 1) * edge * (0.3 + rnd() * 0.8); if (S.balls === 3) { tx *= 0.5; ty *= 0.5; } }
    if (b.hand === 'L' && t > 0.4 && rnd() < 0.3) tx = Math.abs(tx) * -1;
    const q = cl(0.3 + 0.58 * t + E.gauss(S) * (0.2 - 0.12 * t), 0.05, 1);
    hist.push(type); if (hist.length > 6) hist.shift();
    return { type, tx, ty, q };
  }

  // ---- バッター（CPU）：球が投げられた直後に1回だけきめる。{ kind: 0|1|2|3, fs, cx, cy }
  function planBat(S, lvl, opts) {
    opts = opts || {};
    const t = tOf(lvl), pt = S.pitch, b = E.curBatter(S), p = E.curPitcher(S);
    const g = () => E.gauss(S), rnd = () => E.rnd(S);
    const eye = 0.5 - 0.4 * t;
    const px = pt.x + g() * eye, py = pt.y + g() * eye * 0.9;
    const inZone = Math.abs(px) <= 0.98 && Math.abs(py) <= 0.98;
    let go;
    const two = S.strikes === 2;
    const firstTake = S.balls === 0 && S.strikes === 0 ? 0.4 - 0.15 * t : 0;
    if (inZone) go = two ? 0.97 : 0.72 + 0.12 * t - firstTake;
    else go = two ? 0.3 - 0.2 * t : 0.1 - 0.08 * t;
    if (S.balls === 3 && S.strikes < 2) go = inZone ? 0.55 : 0.02;
    const bunt = !opts.noBunt && S.outs < 2 && (S.bases[0] || S.bases[1]) && !S.bases[2] && b.pow < 40 && S.strikes < 2 && t > 0.2 && rnd() < 0.5 && (S.inn >= 3);
    if (rnd() > go && !bunt) return { kind: 0, fs: 0, cx: 0, cy: 0 };
    const power = !bunt && b.pow > 62 && S.strikes < 2 && t > 0.15 && rnd() < (0.15 + 0.5 * t * (b.pow - 55) / 45);
    const sig = (6.4 - 5.2 * t) * (1.25 - b.con / 200);
    const fs = Math.max(0, Math.round(pt.N - E.lagOf(S) + g() * sig + (power ? 0.5 : 0)));
    const cs = 0.3 - 0.22 * t;
    return { kind: bunt ? 3 : power ? 2 : 1, fs, cx: cl(px + g() * cs, -1.8, 1.8), cy: cl(py + g() * cs, -1.8, 1.8) };
  }
  // 攻めの作戦：盗塁・敬遠
  function planStealing(S, lvl) {
    const t = tOf(lvl); if (t < 0.35) return false;
    const T = E.batTeam(S);
    if (S.outs >= 2 && t < 0.5) return false;
    const r = S.bases[1] && !S.bases[2] ? S.bases[1] : (S.bases[0] && !S.bases[1] ? S.bases[0] : null);
    if (!r) return false;
    const h = T.lu[r.i] || T.bench[0];
    if (h.spd < 68 || Math.abs(S.runs[0] - S.runs[1]) > 3) return false;
    return E.rnd(S) < 0.07 + 0.1 * t;
  }
  function planDefence(S, lvl) { // 内野を前に出すか
    const t = tOf(lvl); if (t < 0.4) return 0;
    const lead = S.runs[1 - S.half] - S.runs[S.half];
    return (S.bases[2] && S.outs < 2 && S.inn >= S.opts.innings - 2 && Math.abs(lead) <= 1) ? 1 : 0;
  }
  // ベンチ：代打（おそい回で弱い打者のとき）・代走（おそい回で足のおそい走者が1・2塁）・守備がわり（リードしている終盤）
  function autoBench(S, ti, lvl) {
    if (S.phase !== 'ready' || tOf(lvl) < 0.3) return false;
    const T = S.teams[ti], late = S.inn >= S.opts.innings - 2, diff = S.runs[ti] - S.runs[1 - ti];
    if (!late || !T.bench.length) return false;
    if (S.half === ti) {
      const b = T.lu[T.bi % 9];
      if (!b.isP && Math.abs(diff) <= 2 && (S.bases[1] || S.bases[2] || S.outs === 2) && b.con < 48) {
        let k = -1, best = b.con + 12; T.bench.forEach((h, i) => { if (h.con > best) { best = h.con; k = i; } });
        if (k >= 0) return E.pinchHit(S, ti, k);
      }
      if (diff <= 0 && diff >= -1) for (const j of [1, 0]) {
        const r = S.bases[j]; if (!r) continue; const h = T.lu[r.i]; if (!h || h.isP || h.spd >= 45) continue;
        let k = -1, best = h.spd + 15; T.bench.forEach((q, i) => { if (q.spd > best) { best = q.spd; k = i; } });
        if (k >= 0) return E.pinchRun(S, ti, j + 1, k);
      }
    } else if (diff > 0 && diff <= 3 && S.inn >= S.opts.innings) {
      let slot = -1, worst = 999; T.lu.forEach((h, i) => { if (!h.isP && h.pos !== 'DH' && h.fld < worst) { worst = h.fld; slot = i; } });
      if (slot >= 0) { let k = -1, best = worst + 12; T.bench.forEach((q, i) => { if (q.fld > best) { best = q.fld; k = i; } }); if (k >= 0) return E.defSwap(S, ti, slot, k); }
    }
    return false;
  }
  // 1球ぶん：CPU どうし（または片方ひと）で最後まで進める
  function playPitch(S, pLvl, bLvl, ov) {
    ov = ov || {};
    const pi = ov.pitch || planPitch(S, pLvl);
    if (!ov.bat) { E.setShift(S, planDefence(S, pLvl)); E.setSteal(S, planStealing(S, bLvl)); }
    E.startPitch(S, pi);
    const bp = ov.bat || planBat(S, bLvl);
    for (let i = 0; i < 200 && S.phase === 'flight'; i++) E.step(S, { cx: bp.cx, cy: bp.cy, swing: bp.kind && S.pitch.f === bp.fs ? bp.kind : 0 });
    return bp;
  }
  // 試合まるごと（テスト・ボット）。lv = [away, home]
  function playGame(S, lv, cb) {
    let guard = 0;
    while (!S.over && guard++ < 6000) {
      if (S.phase === 'ready') {
        const fi = 1 - S.half;
        E.autoManage(S, lv[fi]); autoBench(S, fi, lv[fi]); autoBench(S, S.half, lv[S.half]);
        playPitch(S, lv[fi], lv[S.half]);
      } else if (S.phase === 'result') { if (cb) cb(S); E.next(S); }
    }
    return S;
  }
  const API = { autoBench, planPitch, planBat, planStealing, planDefence, playPitch, playGame, tOf };
  root.DiamondAI = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
