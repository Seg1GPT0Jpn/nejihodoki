// ダイヤモンドデイズ：オンライン対戦のアダプター（common/turnroom.js の KoboTurnRoom に渡すもの。node でも動く）
// ---------------------------------------------------------------------------------------------------------------------
// 設計：「1球ごとにやりとりする、きまった手順のログ」。engine.js は同じ種・同じ入力なら かならず同じ結果になるので、
//       ホスト（部屋を作った人のページ）が手（投球・スイング・作戦・交代）をたしかめて「手のログ」に足し、全員がそのログを engine で再生して同じ試合を持つ。
//       席 0 が先攻（表）のチーム、席 1 が後攻。投げる席が球種・コース・輪のできを送り、打つ席が自分の画面でボールを見て、スイングの「タイミング（フレーム）・カーソル・種類」を送る。
//       タイミングは「その人が球を見はじめてからのフレーム」なので、通信のおくれは打撃に関係しない。
//       足りない席は CPU（ホストが ai.js で打つ手を決める）。CPU の判断は state のコピーでおこない、乱数をログにない形でつかわない（全員の再生がずれないように）。
// RTDB に出るのは pd だけ（ルール：キーは英小文字 1〜4 字・配列の添字は 99 まで・数は ±1000000）：
//   { sd: 種（0〜999999）, ta, tb: 先攻・後攻のクラブ（0〜11）, in: イニング, dh, mc: 0|1, lv: CPU の強さ 1〜10, cb: CPU の席のビット（1=席0, 2=席1）, n: 手の数,
//     la〜lz: 手のログ。1手は 3つの数 [h, b1, b2]（h = 種類*2 + 席、b1 = k | w<<3 | c<<6、b2 = r0 | r1<<8）。1つのキーに 99 まで入る（26 キー） }
// 手（ワイヤー。act の形：t は英小文字 2〜8 字、c は 0〜255、k・w・x は 0〜7、r は 0〜255 の配列）：
//   { t: 'pt', k: 球種の番号, w: 輪のできの 0〜7, c: ねらいの x（0〜255）, r: [ねらいの y] }          投球（投げる席）
//   { t: 'sw', k: 0 見のがし|1 ミート|2 パワー|3 バント, c: タイミングのフレーム, r: [カーソル x, カーソル y] }   スイング（打つ席）。見のがしも送る
//   { t: 'cm', k: 作戦の種類, c, w }   0 盗塁（c=0|1）・1 守備位置（c=0〜2）・2 クイック（c=0|1）・3 牽制（c=塁）・4 敬遠・5 交代（w=0 代打 c=ベンチ／1 代走 c=塁*8+ベンチ／2 投手 c=番号／3 守備 c=打順*8+ベンチ）
(function (root) {
  'use strict';
  const E = root.DiamondEngine || (typeof require === 'function' ? require('./engine.js') : null);
  const AI = root.DiamondAI || (typeof require === 'function' ? require('./ai.js') : null);
  const LG = root.DiamondLeague || (typeof require === 'function' ? require('./league.js') : null);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const isInt = (v, a, b) => typeof v === 'number' && v === Math.floor(v) && v >= a && v <= b;
  const arr = v => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : []);
  const TYPES = ['ff', 'sl', 'cu', 'ch', 'fk', 'si', 'ct'];
  const CFG = { ta: 0, tb: 1, inn: 5, dh: 1, mercy: 0, lv: 0 };
  function setCfg(o) { if (!o) return Object.assign({}, CFG); for (const k of ['ta', 'tb']) if (isInt(o[k], 0, 11)) CFG[k] = o[k]; if (isInt(o.inn, 3, 9) && [3, 5, 9].includes(o.inn)) CFG.inn = o.inn; if (o.dh != null) CFG.dh = o.dh ? 1 : 0; if (o.mercy != null) CFG.mercy = o.mercy ? 1 : 0; if (isInt(o.lv, 0, 10)) CFG.lv = o.lv; return Object.assign({}, CFG); }
  const CPU_LV = [0, 3, 6, 9];
  let LEAGUE = null; const league = () => LEAGUE || (LEAGUE = LG.makeLeague(2026, 12));
  const KEYS = 26, MAXLOG = 99 * KEYS;      // pd に入る数の上限（キー 26 こ × 99 ＝ 2574 ＝ 858 手）。9回＋延長でも足りる。いっぱいになったら、そこで終了（点の多いほうが勝ち）
  const capped = n => n >= MAXLOG - 12;

  // ---------------------------------------------------------------- ワイヤー
  const q8 = (v, lo, hi) => clamp(Math.round((v - lo) / (hi - lo) * 255), 0, 255), d8 = (n, lo, hi) => lo + n / 255 * (hi - lo);
  const encPitch = pi => ({ t: 'pt', k: Math.max(0, TYPES.indexOf(pi.type)), w: clamp(Math.round((pi.q == null ? 0.5 : pi.q) * 7), 0, 7), c: q8(pi.tx || 0, -1.9, 1.9), r: [q8(pi.ty || 0, -1.9, 1.9)] });
  const decPitch = a => ({ type: TYPES[a.k] || 'ff', q: a.w / 7, tx: d8(a.c, -1.9, 1.9), ty: d8(a.r[0], -1.9, 1.9) });
  const encSwing = p => ({ t: 'sw', k: p.kind | 0, c: clamp(p.fs | 0, 0, 255), r: [q8(p.cx || 0, -2.2, 2.2), q8(p.cy || 0, -2.2, 2.2)] });
  const decSwing = a => ({ kind: a.k, fs: a.c, cx: d8(a.r[0], -2.2, 2.2), cy: d8(a.r[1], -2.2, 2.2) });
  const encCmd = (k, c, w) => ({ t: 'cm', k, c: c | 0, w: w | 0 });
  // 形のおかしいものは null（できる手かどうかは apply が見る）
  function fromWire(a) {
    if (!a || typeof a.t !== 'string') return null;
    if (a.t === 'pt') { const r = arr(a.r); if (!isInt(a.k, 0, 6) || !isInt(a.w, 0, 7) || !isInt(a.c, 0, 255) || r.length < 1 || !isInt(r[0], 0, 255)) return null; return { t: 'pt', k: a.k, w: a.w, c: a.c, r: [r[0]] }; }
    if (a.t === 'sw') { const r = arr(a.r); if (!isInt(a.k, 0, 3) || !isInt(a.c, 0, 255) || r.length < 2 || !isInt(r[0], 0, 255) || !isInt(r[1], 0, 255)) return null; return { t: 'sw', k: a.k, c: a.c, r: [r[0], r[1]] }; }
    if (a.t === 'cm') { if (!isInt(a.k, 0, 5) || !isInt(a.c == null ? 0 : a.c, 0, 255) || !isInt(a.w == null ? 0 : a.w, 0, 7)) return null; return { t: 'cm', k: a.k, c: a.c | 0, w: a.w | 0 }; }
    return null;
  }
  const CODE = { pt: 0, sw: 1, cm: 2 }, UNCODE = ['pt', 'sw', 'cm'];
  function toTriple(seat, a) { const r = a.r || []; return [CODE[a.t] * 2 + seat, (a.k | 0) | ((a.w | 0) << 3) | ((a.c | 0) << 6), (r[0] | 0) | ((r[1] | 0) << 8)]; }
  function fromTriple(h, b1, b2) {
    if (!isInt(h, 0, 5) || !isInt(b1, 0, 1 << 20) || !isInt(b2, 0, 65535)) return null; const t = UNCODE[h >> 1], seat = h & 1;
    const a = { t, k: b1 & 7, w: (b1 >> 3) & 7, c: (b1 >> 6) & 255, r: [b2 & 255, (b2 >> 8) & 255] }; if (t === 'pt') a.r = [a.r[0]]; if (t === 'cm') delete a.r; return { seat, a };
  }

  // ---------------------------------------------------------------- 試合のかたち（ホストも再生側も おなじ）
  const pitSeat = S => 1 - S.half, batSeat = S => S.half;
  function newState(o) {
    const lg = league(), S = E.newGame({ seed: o.sd + 1, teams: [lg[o.ta], lg[o.tb]], innings: o.inn, dh: !!o.dh, mercy: !!o.mc, cur: [1, 1], as: [1, 1], ask: [false, false] });
    S.opts.cpu = [!!(o.cb & 1), !!(o.cb & 2)]; S.opts.lv = o.lv || 5; return S;
  }
  // 結果を見せるために last をのこしたまま、つぎの打席（またはイニング）へ進める
  function finalize(S) {
    if (S.phase !== 'result') return;
    const last = S.last, half = S.half, inn = S.inn; E.next(S);
    if (!S.over && S.phase === 'ready') for (let t = 0; t < 2; t++) if (S.opts.cpu[t]) { if (t === pitSeat(S)) E.autoManage(S, S.opts.lv); AI.autoBench(S, t, S.opts.lv); }
    S.last = last || S.last; S.chg = (S.half !== half || S.inn !== inn) ? 1 : 0;
  }
  // 手をひとつ進める。できない手は false（ログには足さない）
  function applyWire(S, seat, a) {
    if (S.over || !a) return false;
    if (a.t === 'pt') {
      if (S.phase !== 'ready' || seat !== pitSeat(S)) return false;
      const pi = decPitch(a); if (!E.startPitch(S, pi)) return false; S.pitch.f = 0; return true;
    }
    if (a.t === 'sw') {
      if (S.phase !== 'flight' || seat !== batSeat(S)) return false;
      const p = decSwing(a); S.pitch.f = 0;
      for (let i = 0; i < E.C.MAX_PITCH_FRAMES && S.phase === 'flight'; i++) E.step(S, { cx: p.cx, cy: p.cy, swing: p.kind && S.pitch.f === p.fs ? p.kind : 0 });
      finalize(S); return true;
    }
    if (a.t === 'cm') {
      if (S.phase !== 'ready') return false; let ok = false;
      if (a.k === 0) { if (seat !== batSeat(S) || !S.bases.some(Boolean)) return false; ok = E.setSteal(S, !!a.c); }
      else if (a.k === 1) { if (seat !== pitSeat(S)) return false; ok = E.setShift(S, clamp(a.c, 0, 2)); }
      else if (a.k === 2) { if (seat !== pitSeat(S)) return false; ok = E.setQuick(S, !!a.c); }
      else if (a.k === 3) { if (seat !== pitSeat(S) || a.c < 1 || a.c > 3 || !S.bases.some(Boolean)) return false; E.pickoff(S, a.c); if (S.phase === 'result') finalize(S); ok = true; }
      else if (a.k === 4) { if (seat !== pitSeat(S)) return false; ok = E.ibb(S); if (ok) finalize(S); }
      else if (a.k === 5) {
        if (a.w === 0) ok = seat === batSeat(S) && E.pinchHit(S, seat, a.c);
        else if (a.w === 1) ok = seat === batSeat(S) && E.pinchRun(S, seat, a.c >> 3, a.c & 7);
        else if (a.w === 2) ok = seat === pitSeat(S) && E.changePitcher(S, seat, a.c);
        else if (a.w === 3) ok = seat === pitSeat(S) && E.defSwap(S, seat, a.c >> 3, a.c & 7);
      }
      return !!ok;
    }
    return false;
  }
  const nextTurn = S => (S.over ? -1 : S.phase === 'flight' ? batSeat(S) : pitSeat(S));

  // ---------------------------------------------------------------- ホスト側のアダプター
  const wrapForAI = S => { const w = Object.create(S); w.aiHist = []; return w; };   // AI の乱数は コピーの上だけ（ログにない形で S を変えない）
  const host = {
    create(o) {
      const sd = (Math.floor(Math.random() * 999983) + (o.g | 0)) % 999983, swap = ((o.g | 0) % 2 === 0);
      let ta = CFG.ta, tb = CFG.tb; if (ta === tb) tb = (ta + 1) % 12; if (swap) { const t = ta; ta = tb; tb = t; }
      const humans = [false, false]; for (const k of (o.humans || [])) if (k === 0 || k === 1) humans[k] = true;
      const cb = (humans[0] ? 0 : 1) | (humans[1] ? 0 : 2), lv = CFG.lv || CPU_LV[clamp(o.cp || 2, 1, 3)];
      const meta = { sd, ta, tb, inn: CFG.inn, dh: CFG.dh, mc: CFG.mercy, lv, cb };
      return { meta, S: newState(meta), log: [], humans, g: o.g || 1 };
    },
    turn: st => (capped(st.log.length) ? -1 : nextTurn(st.S)),
    isOver: st => !!st.S.over || capped(st.log.length),
    apply(st, seat, a) {
      const w = fromWire(a); if (!w || capped(st.log.length)) return null;
      const soft = w.t === 'cm', S = st.S, tr = toTriple(seat, w);
      // 毎回、ログから読んだときと同じ形にして使う（ホストも再生側と おなじ値で動く）
      const dec = fromTriple(tr[0], tr[1], tr[2]); if (!dec) return null;
      if (!applyWire(S, seat, dec.a)) return null;
      st.log.push(tr[0], tr[1], tr[2]);
      return { ev: [{ t: w.t === 'pt' ? 'pt' : w.t === 'sw' ? 'sw' : 'cm', s: seat, c: S.pc & 255 }], soft };
    },
    cpu(st, seat, lv) {
      const S = st.S, w = wrapForAI(S), level = clamp(lv || S.opts.lv || 5, 1, 10);
      if (S.phase === 'ready' && seat === pitSeat(S)) return encPitch(AI.planPitch(w, level));
      if (S.phase === 'flight' && seat === batSeat(S)) return encSwing(AI.planBat(w, level));
      return encSwing({ kind: 0, fs: 0, cx: 0, cy: 0 });
    },
    // 1手の持ち時間切れ：投げる席は まんなかへ ふつうに、打つ席は見のがし
    auto(st, seat) { const S = st.S; return S.phase === 'ready' && seat === pitSeat(S) ? encPitch({ type: 'ff', tx: 0, ty: 0, q: 0.4 }) : encSwing({ kind: 0, fs: 0, cx: 0, cy: 0 }); },
    pub(st) {
      const pd = { sd: st.meta.sd, ta: st.meta.ta, tb: st.meta.tb, in: st.meta.inn, dh: st.meta.dh, mc: st.meta.mc, lv: st.meta.lv, cb: st.meta.cb, n: st.log.length / 3 };
      for (let k = 0; k * 99 < st.log.length && k < KEYS; k++) pd['l' + String.fromCharCode(97 + k)] = st.log.slice(k * 99, k * 99 + 99);
      return pd;
    },
    priv() { return {}; },
    result(st) { const S = st.S, w = S.result ? S.result.winner : (S.runs[0] === S.runs[1] ? -1 : S.runs[0] > S.runs[1] ? 0 : 1); return { r: w === 0 ? [1, 2] : w === 1 ? [2, 1] : [1, 1], w: w < 0 ? -1 : w }; },
    // ホストがいなくなったとき：みんなが見えているログから再生して、終わっていればそのとおり、とちゅうなら点の多いほう
    fallback(pd) {
      const v = view({ pd, fresh: true, gn: 0 }, newCtx()); const S = v && v.S; if (!S) return { r: [1, 1], w: -1 };
      const w = S.over && S.result ? S.result.winner : (S.runs[0] === S.runs[1] ? -1 : S.runs[0] > S.runs[1] ? 0 : 1);
      return w === 0 ? { r: [1, 2], w: 0 } : w === 1 ? { r: [2, 1], w: 1 } : { r: [1, 1], w: -1 };
    },
    ser: st => JSON.stringify({ meta: st.meta, log: st.log, humans: st.humans, g: st.g }),
    de: s => { const o = JSON.parse(s), st = { meta: o.meta, S: newState(o.meta), log: [], humans: o.humans, g: o.g }; for (let i = 0; i < o.log.length; i += 3) { const d = fromTriple(o.log[i], o.log[i + 1], o.log[i + 2]); if (!d || !applyWire(st.S, d.seat, d.a)) break; st.log.push(o.log[i], o.log[i + 1], o.log[i + 2]); } return st; },
  };

  // ---------------------------------------------------------------- 画面側：model（pd）→ 再生した試合
  function newCtx() { return { S: null, n: 0, gn: -1, sig: '' }; }
  function readLog(pd) { const out = []; for (let k = 0; k < KEYS; k++) { const a = pd['l' + String.fromCharCode(97 + k)]; if (a == null) break; for (const x of arr(a)) out.push(x); } return out; }
  function view(m, ctx) {
    const pd = m && m.pd; if (!pd || typeof pd.sd !== 'number') return null;
    const meta = { sd: pd.sd, ta: clamp(pd.ta | 0, 0, 11), tb: clamp(pd.tb | 0, 0, 11), inn: [3, 5, 9].includes(pd.in) ? pd.in : 5, dh: pd.dh ? 1 : 0, mc: pd.mc ? 1 : 0, lv: clamp(pd.lv | 0, 1, 10), cb: pd.cb | 0 };
    const sig = [meta.sd, meta.ta, meta.tb, meta.inn, meta.dh, meta.mc, meta.lv, meta.cb].join();
    if (m.fresh || ctx.gn !== m.gn || !ctx.S || ctx.sig !== sig) { ctx.S = newState(meta); ctx.n = 0; ctx.gn = m.gn; ctx.sig = sig; }
    const log = readLog(pd), added = [];
    for (let i = ctx.n * 3; i + 2 < log.length; i += 3) {
      const d = fromTriple(log[i], log[i + 1], log[i + 2]); if (!d) break;
      const before = { half: ctx.S.half, inn: ctx.S.inn }, ok = applyWire(ctx.S, d.seat, d.a); if (!ok) break;
      const pitchCopy = d.a.t === 'pt' && ctx.S.pitch ? JSON.parse(JSON.stringify(ctx.S.pitch)) : null;
      added.push({ seat: d.seat, a: d.a, last: ctx.S.last, chg: ctx.S.chg | 0, before, pitch: d.a.t === 'pt' && pitchCopy ? pitchCopy : null }); ctx.n++;
    }
    const over = !!ctx.S.over || capped(ctx.n * 3);
    return { S: ctx.S, added, n: ctx.n, turn: over ? -1 : (m.tn != null && m.tn >= -1 ? m.tn : nextTurn(ctx.S)), over, me: m.me };
  }

  const API = { host, view, newCtx, applyWire, nextTurn, fromWire, toTriple, fromTriple, encPitch, decPitch, encSwing, decSwing, encCmd, readLog, newState, setCfg, cfg: CFG, CPU_LV, MAXLOG, KEYS, capped, TYPES, pitSeat, batSeat, finalize };
  root.DiamondOnline = API;
  if (typeof module === 'object' && module && module.exports) module.exports = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
