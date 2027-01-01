// もうひとつの首都圏：会社（お金・免許・荷物・目標・できごと）。画面に さわらない。window.RailCo
//   お金の 単位は 千円（その年の ねだん）。文は [日本語の もと, さしこみ] で 返す（画面が 翻訳する）
(function (root) {
  'use strict';
  const E = typeof module !== 'undefined' && module.exports ? require('./engine.js') : root.RailEngine;
  const C2 = typeof module !== 'undefined' && module.exports ? require('./ch2.js') : root.RailCh2, C3 = typeof module !== 'undefined' && module.exports ? require('./ch3.js') : root.RailCh3, C4 = typeof module !== 'undefined' && module.exports ? require('./ch4.js') : root.RailCh4, C5 = typeof module !== 'undefined' && module.exports ? require('./ch5.js') : root.RailCh5, C6 = typeof module !== 'undefined' && module.exports ? require('./ch6.js') : root.RailCh6, MR = typeof module !== 'undefined' && module.exports ? require('./more.js') : root.RailMore;
  const HR = typeof module !== 'undefined' && module.exports ? require('./hero.js') : root.RailHero, FU = typeof module !== 'undefined' && module.exports ? require('./future.js') : root.RailFuture;
  const WORKS = C2.WORKS.concat(C3.WORKS, C4.WORKS, C5.WORKS, C6.WORKS), PROJ = C3.PROJ.concat(C4.PROJ, C5.PROJ, C6.PROJ);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), PX = y => E.price(y) / .38, END1 = 1889.5, END = [0, END1, 1922 + 10 / 12, 1955, 1987, 2026 + 11 / 12, 2050];   // 章の 終わり
  // basha＝馬車鉄道、steam＝蒸気鉄道。cap＝1編成の 人数、run＝1km 走る 費用（円）、keep＝線路1km・1年（千円）、set＝1編成の ねだん（千円）
  const TYPE = {
    basha: { n: '馬車鉄道', v: 11, cap: 28, f: [2, 3, 4, 6, 9, 12], fare: .020, run: .035, keep: .28, set: .35, g: 50 },
    steam: { n: '蒸気鉄道', v: 0, cap: 300, f: [.34, .5, .75, 1, 1.5, 2, 3, 4], fare: .0165, run: .26, keep: .8, set: 13, g: 25 },
    densha: { n: '電車', v: 31, cap: 85, f: [2, 3, 4, 6, 9, 12, 18, 24, 30, 36], fare: .0185, run: .17, keep: 1.9, set: 10, g: 40 }
  };
  const FARE = [[.75, 1.2], [1, 1], [1.35, .66]];
  // 荷物と 参けい客：もとの 場所（駅の 名前で しめす）→ 行き先。yen＝1885年ごろの 1年の 運賃（千円）
  const CARGO = [
    { id: 'silk', n: '生糸', at: '八王子', to: 'port', yen: 92, ic: '🧵' }, { id: 'silk2', n: 'まゆ', at: '本厚木', to: 'port', yen: 36, ic: '🧵' }, { id: 'coal', n: '造船所の石炭', at: '横須賀', to: 'port', yen: 52, ic: '⚓' },
    { id: 'daishi', n: 'お大師まいり', at: '川崎大師', to: 'any', yen: 17, ic: '⛩' }, { id: 'eno', n: '江の島まいり', at: '江ノ島', to: 'any', yen: 26, ic: '⛩' }, { id: 'tobacco', n: 'たばこ', at: '秦野', to: 'port', yen: 24, ic: '🍂' },
    { id: 'lime', n: '石灰と材木', at: '青梅', to: 'tokyo', yen: 42, ic: '🪵' }, { id: 'gravel', n: '多摩川の砂利', at: '府中', to: 'tokyo', yen: 20, ic: '🪨' }, { id: 'fish', n: '相模湾の魚', at: '小田原', to: 'port', yen: 25, ic: '🐟' }, { id: 'onsen', n: '箱根の湯治客', at: '箱根湯本', to: 'any', yen: 24, ic: '♨' }
  ];
  const AREA = [0, 15, 48, 200, 200, 200, 200, 200];   // 会社の 格ごとに、横浜から 何km まで 手を 出せるか
  const RANK = ['', '町の馬車屋', '郡の鉄道会社', '首都圏の鉄道会社', '首都圏いちの電鉄', '日本を動かす鉄道会社', '世界いちの都市鉄道', '世界がお手本にする鉄道'];
  const st = (K, n) => K.st.find(s => s.n === n);

  function create(name) { return { sz: 0, v: 1, ch: 1, wk: [], pj: {}, name: name || '', cash: 320, debt: 0, cap: 320, rep: 30, rank: 1, lic: 0, steamN: 0, L: {}, goal: 0, done: {}, fl: {}, news: [], yr: [], cur: blank(), m: Math.round(E.START * 12), cargo: {}, asset: 0, bad: 0, best: 0 }; }
  const blank = () => ({ big: 0, fare: 0, cargo: 0, run: 0, keep: 0, int: 0, div: 0, etc: 0 });
  const licRep = y => clamp(Math.round(62 - (y - 1873) * 3.2), 34, 60);
  const maxCap = (c, y) => c.rule === 'poor' ? c.cap : Math.max(c.cap, Math.round((280 + Math.max(0, c.asset - c.debt * .5) * .62) * clamp(c.rep / 48, .4, 1.7) * E.lin([[1872, .9], [1879, 1.2], [1885, 1.9], [1889, 2.5], [1900, 2.9], [1922, 3.6]], y)));
  const equity = c => c.cash + c.asset - c.debt, maxDebt = c => c.rule === 'poor' ? c.debt : Math.round(Math.max(60, c.asset * .55)), rate = y => .085;
  const sets = (t, km, f) => Math.max(1, Math.ceil(2 * km / (TYPE[t].v || 26) * f + .5)), setCost = (t, y) => TYPE[t].set * PX(y) * (t === 'steam' ? clamp(1 + (1888 - y) / 16, 1, 1.8) : 1);
  const WIRE = 12;   // 電線を 1km はる 費用（千円）
  // 敷く 前の 見つもり：線路＋車両
  function estimate(c, v, t, y, f) { f = f || (t === 'steam' ? .5 : 3); const n = sets(t, v.km, f), s = n * setCost(t, y), tr = v.cost + (t === 'densha' ? v.km * WIRE * PX(y) : 0); return { track: tr, stock: s, total: tr + s, n, f }; }
  function canBuild(c, t, est, y) { if (t !== 'basha' && !c.lic) return 'lic'; if (t === 'densha' && !hasEl(c, y)) return 'el'; if (est.total > c.cash) return 'cash'; return ''; }
  const hasEl = (c, y) => y >= 1899 && (c.wk || []).some(w => w.k === 'power');
  // 自分の 線路だけ（ほかの 会社の 線や、国に 売った 線も W.mine に 入って いる）
  const own = (c, W, y) => W.mine.filter(m => c.L[m.id] && (y === undefined || m.y <= y)), kmOf = (c, W, y) => sum(own(c, W, y).map(m => sum(m.km)));
  // 今の 線を 電車に かえる：電線と 新しい 車両
  function wireCost(c, id, y) { const l = c.L[id], f = l.t === 'basha' ? Math.max(3, l.f) : 3, n = sets('densha', l.km, f), up = l.t === 'basha' ? 16 : 0; return { f, n, total: l.km * (WIRE + up) * PX(y) + n * setCost('densha', y) }; }
  function electrify(c, W, id, y) { const l = c.L[id], m = W.mine.find(q => q.id === id); if (!l || !m || l.t === 'densha' || m.y > y) return ''; if (!hasEl(c, y)) return 'el'; const e = wireCost(c, id, y); if (e.total > c.cash) return 'cash'; c.cash -= e.total; c.asset += e.total * .9; l.paid += e.total; l.t = 'densha'; l.f = m.freq = e.f; l.n = e.n; l.auto = 1; m.v = TYPE.densha.v; m.light = 0; W.dirty = 1; c.rep = clamp(c.rep + 3, 0, 100); return 'ok'; }
  // 電車の 線を よくする：q＝急行（はやい）、g＝長い 編成（多く のれる）、ex＝名前の ある 特急（運賃と 評判）
  const UP = { q: { y: 1925, km: 34, v: 47 }, g: { y: 1925, km: 26 }, ex: { y: 1929, km: 14, add: 700, min: 20 }, el: { y: 1958, km: 160, ch: 4 }, dd: { y: 1960, km: 260, ch: 4 }, st: { y: 1995, km: 200, ch: 5 }, dr: { y: 2000, km: 380, ch: 5 }, au: { y: 2017, km: 500, ch: 5 } }, upCost = (c, id, k, y) => (c.L[id].km * UP[k].km + (UP[k].add || 0)) * PX(y);
  function canUp(c, id, k, y) { const l = c.L[id]; if (!l || l.t !== 'densha' || (UP[k].ch || 3) > c.ch || l[k] || y < UP[k].y || k === 'ex' && (!l.q || l.km < UP.ex.min)) return 'no'; return upCost(c, id, k, y) > c.cash ? 'cash' : ''; }
  function up(c, W, id, k, y, name) { const no = canUp(c, id, k, y), l = c.L[id], m = W.mine.find(q => q.id === id); if (no || !m) return no || 'no'; const v = upCost(c, id, k, y); c.cash -= v; c.asset += v * .9; l.paid += v; l[k] = k === 'ex' ? { n: String(name || '').slice(0, 10), y } : 1; if (k === 'q' || k === 'el' || k === 'dd') { m.v = 31 + (l.q ? 16 : 0) + (l.el ? 4 : 0) + (l.dd ? 6 : 0); W.dirty = 1; } c.rep = clamp(c.rep + (k === 'ex' ? 5 : k === 'dr' ? 4 : 2), 0, 100); return 'ok'; }
  // のこりの 線を まとめて（混んで いる 線から。お金が たりる 分だけ）
  const upAll = (c, W, k, y) => own(c, W, y).filter(m => canUp(c, m.id, k, y) !== 'no').sort((a, b) => (c.L[b.id].crowd || 0) - (c.L[a.id].crowd || 0));
  function upMany(c, W, k, y) { let n = 0; for (const m of upAll(c, W, k, y)) if (up(c, W, m.id, k, y) === 'ok') n++; return n; }
  // 直通運転：同じ 駅を 通る 自分の 線どうし、または 国や ほかの 会社の 線（史実の 線）と。c.thr＝[[自分の id, 相手の id] か [自分の id, -1, 史実の 線の 番号]]
  const thrCost = (c, id, y) => (900 + c.L[id].km * 30) * PX(y);
  function thrList(c, W, K, id, y) { const m = W.mine.find(q => q.id === id), l = c.L[id], o = []; if (!m || !l || l.t !== 'densha' || c.ch < 4) return o; const S = new Set(m.st), has = (a, b, n) => (c.thr || []).some(t => n === undefined ? t[2] === undefined && (t[0] === a && t[1] === b || t[0] === b && t[1] === a) : t[0] === a && t[2] === n); for (const q of own(c, W, y)) if (q.id !== id && c.L[q.id].t === 'densha' && q.st.some(s => S.has(s))) o.push({ id: q.id, at: q.st.find(s => S.has(s)), on: has(id, q.id) }); const op = E.liveOpen(W); for (const q of K.lines) if (q.kind === 'rail') { const k = q.e.findIndex((e, i) => op(q, i, y) && (S.has(e.a) || S.has(e.b))); if (k >= 0) o.push({ line: q.i, at: S.has(q.e[k].a) ? q.e[k].a : q.e[k].b, on: has(id, -1, q.i) }); } return o; }
  function through(c, W, K, id, t, y) { const q = thrList(c, W, K, id, y).find(z => t.id !== undefined ? z.id === t.id : z.line === t.line); if (!q || q.on) return 'no'; const v = thrCost(c, id, y); if (v > c.cash) return 'cash'; c.cash -= v; c.asset += v * .8; const m = W.mine.find(z => z.id === id); (c.thr = c.thr || []).push(q.id !== undefined ? [id, q.id] : [id, -1, q.line]); if (q.id !== undefined) (m.thr = m.thr || []).push(q.id); else (m.tl = m.tl || []).push(q.line); W.dirty = 1; W.touched = 1; c.rep = clamp(c.rep + 3, 0, 100); return 'ok'; }
  // 大事業：お金を はらって 始め、何年か たつと できあがる
  const pjCost = (id, y) => PROJ.find(p => p.id === id).cost * PX(y);
  function canPj(c, id, y) { const p = PROJ.find(q => q.id === id); if (c.pj[id]) return 'have'; if (c.rule === 'plain') return 'rule'; if (y < p.y || p.ch > c.ch) return 'year'; return pjCost(id, y) > c.cash ? 'cash' : ''; }
  function startPj(c, id, y) { const no = canPj(c, id, y); if (no) return no; const p = PROJ.find(q => q.id === id), v = pjCost(id, y); c.cash -= v; c.asset += v * .9; c.pj[id] = { y, e: Math.round((y + p.yrs) * 12) / 12, d: 0 }; return 'ok'; }
  function donePj(c, W, K, id, y) { const p = PROJ.find(q => q.id === id); c.pj[id].d = 1; W.dev = W.dev || {}; const add = (t, v) => { W.dev[t] = (W.dev[t] || 0) + v; }; for (const [n, v] of p.dev || []) add(st(K, n).t, v); if (p.all) for (const t of served(c, W, K, y)) add(t, p.all); if (p.boom) c.boom = [y + p.boom[0], p.boom[1]]; W.touched = 1; W.dirty = 1; c.rep = clamp(c.rep + p.rep, 0, 100); }
  const pjYear = (c, y) => { let v = 0; for (const id in c.pj) if (c.pj[id].d) { const p = PROJ.find(q => q.id === id); v += p.cost * PX(y) * p.r; } return v; };
  // ほかの 会社の 線：ねだんと 買い取り
  const rivals = (W, y) => W.mine.filter(m => m.who && !m.nat && m.y <= y), rivalPrice = (m, y) => sum(m.km) * 60 * PX(y) * clamp(.8 + (m.pax || 0) / 20, .8, 4);
  function buy(c, W, id, y, half) { const m = rivals(W, y).find(q => q.id === id); if (!m) return false; const v = half ? Math.min(rivalPrice(m, y) * .5, Math.max(0, c.cash) * .9) : rivalPrice(m, y); if (v > c.cash) return false; const t = m.y >= 1899 ? 'densha' : 'steam', km = sum(m.km), f = t === 'steam' ? .5 : 3; c.cash -= v; c.asset += v * .92; c.L[m.id] = { t, f, fare: 1, auto: 1, dbl: 0, paid: v, n: sets(t, km, f), km, on: 1 }; m.freq = f; m.v = TYPE[t].v; m.was = m.who; m.who = 0; W.dirty = 1; say(c, y, 'news', '{n}を買い取りました。', { n: m.was }); return true; }
  // ---- 史実の 路線を 買い取る：私鉄は 第3章（1925年）から、もとの 国鉄は 会社に 分かれた あと（1987年4月）から。c.hl＝{路線:{y,paid,n}}
  const natl = l => /東日本|国鉄|東海旅客/.test(l.co), histKm = (K, W, l, y) => { const o = E.liveOpen(W); return sum(l.e.map((e, k) => (o(l, k, y) ? e.km : 0))); };
  function histLine(c, W, K, li, y) { const l = K.lines[li], km = histKm(K, W, l, y), q = (W.hl || {})[li] || [0, 0], net = (q[0] * 365 * TYPE.densha.fare * .4 - km * TYPE.densha.keep * .3) * PX(y), nat = natl(l); return { li, km, nat, pax: q[1], net: Math.max(0, net), price: Math.max(km * 700 * PX(y), net * 20), from: nat ? 1987.25 : 1925 }; }
  const histList = (c, W, K, y) => ((c.ch || 1) < 3 ? [] : K.lines.filter(l => !(c.hl && c.hl[l.i])).map(l => histLine(c, W, K, l.i, y)).filter(q => q.km > .3 && y >= q.from));
  function buyHist(c, W, K, li, y) { const q = histList(c, W, K, y).find(z => z.li === li); if (!q) return 'no'; if (q.price > c.cash) return 'cash'; c.cash -= q.price; c.asset += q.price * .92; (c.hl = c.hl || {})[li] = { y, paid: q.price }; c.rep = clamp(c.rep + 1, 0, 100); return 'ok'; }
  // 買える だけ 買う：安い 線から
  function buyAll(c, W, K, y) { let n = 0; for (const q of histList(c, W, K, y).sort((a, b) => a.price - b.price)) { if (buyHist(c, W, K, q.li, y) !== 'ok') break; n++; } return n; }
  const histYear = (c, W, K, y) => { let s = 0; for (const li in c.hl || {}) s += histLine(c, W, K, +li, y).net; return s * (c.slow && y < c.slow[0] ? c.slow[1] : 1); };
  // 国が 買い上げる：いちばん 長い 蒸気鉄道
  const natLine = (c, W, y) => own(c, W, y).filter(m => c.L[m.id].t === 'steam').sort((a, b) => sum(b.km) - sum(a.km))[0];
  // 町の 事業
  const served = (c, W, K, y) => { const o = new Set(); for (const m of own(c, W, y)) for (const s of m.st) o.add(s < K.ns ? K.st[s].t : W.ps[s - K.ns].near[0][1]); return [...o].filter(t => t >= 0); };
  const LV = [1, 2.4, 5.2], LC = [1, 1.6, 4.2], growCost = (w, y) => ((w.l || 1) > 2 ? 0 : workCost(w.k, y) * LC[w.l || 1]);
  const workCost = (k, y) => WORKS.find(w => w.id === k).cost * PX(y), workYear = (c, W, w, y) => { const q = WORKS.find(z => z.id === w.k), t = own(c, W, y); return t.length ? q.cost * PX(y) * q.r * clamp(Math.sqrt(W.pop[w.t] / 25), .4, 2.4) * LV[(w.l || 1) - 1] * (w.k === 'power' ? clamp(t.length / 4, .5, 2) : 1) : 0; };
  function canWork(c, W, K, k, t, y) { const q = WORKS.find(w => w.id === k); if (y < q.y) return 'year'; if (c.wk.some(w => w.k === k && (q.one || w.t === t))) return 'have'; if (!served(c, W, K, y).includes(t)) return 'st'; return workCost(k, y) > c.cash ? 'cash' : ''; }
  function work(c, W, K, k, t, y) { const no = canWork(c, W, K, k, t, y); if (no) return no; const v = workCost(k, y), q = WORKS.find(w => w.id === k); c.cash -= v; c.asset += v * .9; c.wk.push({ k, t, y }); W.dev = W.dev || {}; W.dev[t] = (W.dev[t] || 0) + q.dev; W.touched = 1; W.dirty = 1; c.rep = clamp(c.rep + 2, 0, 100); return 'ok'; }
  // もう ある 事業を 大きくする（3だんかい まで）
  function grow(c, W, k, t, y) { const w = c.wk.find(q => q.k === k && q.t === t); if (!w || (w.l || 1) > 2 || c.ch < 3) return 'no'; const v = growCost(w, y); if (v > c.cash) return 'cash'; c.cash -= v; c.asset += v * .9; w.l = (w.l || 1) + 1; W.dev = W.dev || {}; W.dev[t] = (W.dev[t] || 0) + WORKS.find(q => q.id === k).dev * (w.l === 3 ? 1.2 : .8); W.touched = 1; W.dirty = 1; c.rep = clamp(c.rep + 2, 0, 100); return 'ok'; }
  // つぎの 章へ。とどかなかった 目標は 置いて いく（時代が すすみ、免許と 会社の 格は そろう）
  function next(c) { if (!c.fin || !END[c.ch + 1]) return false; c.ch++; c.fin = 0; c.lic = 1; c.rank = Math.max(c.rank, c.ch + 1); c.g1 = c.goal; c.goal = GOALS.findIndex(g => g.ch === c.ch); return true; }
  // むかしの セーブを 今の 形に
  function fix(c) { c.ch = c.ch || 1; c.wk = c.wk || []; c.pj = c.pj || {}; return c; }
  function open(c, m, t, est, o) { c.cash -= est.total; c.asset += est.total * .92; c.L[m.id] = { t, f: est.f, fare: 1, auto: 1, dbl: o && o.dbl ? 1 : 0, paid: est.total, n: est.n, km: m.km.reduce((a, b) => a + b, 0) }; m.freq = est.f; m.v = TYPE[t].v; m.light = t === 'basha' ? 1 : 0; if (o && o.dbl) m.dbl = 1; }
  // 今ある 線の 工事：e＝{add（新しい 駅の 数）, rem（なくす 駅）, km（工事の あとの 長さ）, lay（のばす 分の 線路の 費用。単線）, base（今の 線路を 敷く 費用。単線）, dbl（複線に する）}
  const STC = { basha: 3, steam: 14, densha: 18 };
  function editCost(c, id, e, y) {
    const l = c.L[id], dk = Math.max(0, e.km - l.km), px = PX(y), n = Math.max(0, sets(l.t, e.km, l.f) - l.n), two = l.dbl || e.dbl;
    let line = (e.lay || 0) * 1.2 * (two ? 1.65 : 1) + (l.t === 'densha' ? dk * WIRE * px : 0); for (const k in UP) if (l[k] && UP[k].km && k !== 'ex') line += dk * UP[k].km * px;
    const st = (e.add * STC[l.t] * (l.dr ? 4 : 1) + e.rem * STC[l.t] * .3) * px, dbl = e.dbl && !l.dbl ? e.base * .65 : 0, stock = n * setCost(l.t, y); return { line, st, dbl, stock, n, total: line + st + dbl + stock };
  }
  function edit(c, W, m, e, y) { const l = c.L[m.id], v = editCost(c, m.id, e, y); if (v.total > c.cash) return 'cash'; c.cash -= v.total; c.asset += v.total * .9; l.paid += v.total; l.n += v.n; l.km = sum(m.km); if (e.dbl) l.dbl = m.dbl = 1; if (c.thr) c.thr = c.thr.filter(t => { if (t[1] < 0 || t[0] !== m.id && t[1] !== m.id) return true; const o = W.mine.find(q => q.id === (t[0] === m.id ? t[1] : t[0])); return o && o.st.some(s => m.st.includes(s)); }); W.dirty = 1; return 'ok'; }
  function setFreq(c, m, f, y, auto) { const l = c.L[m.id], n = sets(l.t, l.km, f), d = Math.max(0, n - l.n) * setCost(l.t, y); if (f > 18 && !l.el || f > 30 && !l.au || d > c.cash * (auto ? .6 : 1)) return false; c.cash -= d; c.asset += d * .85; l.n = Math.max(n, l.n); l.f = m.freq = f; return true; }
  const cap = (l, y) => l.f * 30 * (l.t === 'densha' && y > 1922 ? E.lin([[1922, 1], [1955, 1.5], [1987, 2.6], [2026, 3]], y) : 1) * TYPE[l.t].cap * (l.g ? 2.4 : 1) * (l.dd ? 2.2 : 1) * (l.dbl ? 1.4 : 1) / 1000;   // 1日・往復の 定員（千人）
  function sell(c, W, id, y) { const l = c.L[id]; if (!l) return 0; const g = l.paid * .3; c.cash += g; c.asset = Math.max(0, c.asset - l.paid * .9); delete c.L[id]; E.remove(W, id); if (c.thr) c.thr = c.thr.filter(t => t[0] !== id && t[1] !== id); return g; }

  // 荷物の 道：もとの 場所の 1.8km いないの 駅 → 行き先。自分の 線路の 長さの 分だけ 運賃が 入る
  function haul(K, W, c, y) {
    const n = K.ns + W.ps.length, adj = Array.from({ length: n }, () => []), at = i => (i < K.ns ? K.st[i] : W.ps[i - K.ns]), open = E.liveOpen(W), on = new Uint8Array(n);
    for (const l of K.lines) if (l.kind === 'rail') l.e.forEach((e, k) => { if (open(l, k, y)) { adj[e.a].push([e.b, e.km, 0]); adj[e.b].push([e.a, e.km, 0]); on[e.a] = on[e.b] = 1; } });
    for (const m of W.mine) if (m.y <= y) { const own = !c.L[m.id] ? 0 : c.L[m.id].t === 'basha' ? 2 : 1; m.st.forEach((s, i) => { on[s] = 1; if (i) { adj[s].push([m.st[i - 1], m.km[i - 1], own]); adj[m.st[i - 1]].push([s, m.km[i - 1], own]); } }); }
    W.ps.forEach((q, i) => { for (const l of q.link) { adj[K.ns + i].push([l[1], l[0] + .5, 0]); adj[l[1]].push([K.ns + i, l[0] + .5, 0]); } });
    const near = (p, r) => { const o = []; for (let i = 0; i < n; i++) if (on[i] && Math.hypot(at(i).x - p.x, at(i).y - p.y) < r) o.push(i); return o; }, dest = { port: near(st(K, '桜木町'), 2.6), tokyo: near(st(K, '新橋'), 3.5).concat(near(st(K, '新宿'), 1.6)) }; dest.any = dest.port.concat(dest.tokyo); const res = {};
    for (const g of CARGO) {
      const src = near(st(K, g.at), 1.8), D = new Float64Array(n).fill(1e9), pv = new Int32Array(n).fill(-1), pe = [], done = new Uint8Array(n), goal = new Set(dest[g.to]); for (const s of src) D[s] = 0; let hit = -1;
      for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; done[u] = 1; if (goal.has(u)) { hit = u; break; } for (const e of adj[u]) if (D[u] + e[1] < D[e[0]]) { D[e[0]] = D[u] + e[1]; pv[e[0]] = u; pe[e[0]] = e; } }
      if (hit < 0) { res[g.id] = src.some(s => own(c, W).some(m => m.y <= y && m.st.includes(s))) ? { near: 1 } : 0; continue; }
      let mk = 0, all = 0, slow = 0; for (let u = hit; pv[u] >= 0; u = pv[u]) { all += pe[u][1]; if (pe[u][2]) mk += pe[u][1]; if (pe[u][2] === 2) slow += pe[u][1]; } if (!mk) { res[g.id] = 0; continue; }
      res[g.id] = { yen: g.yen * E.lin([[1872, .5], [1885, 1], [1889, 1.25], [1910, 2], [1922, 2.4]], y) * PX(y) * Math.min(1, .25 + mk / all) * (1 - .55 * slow / all) * (c.fl['up_' + g.id] || 1), km: all, own: mk };
    }
    return res;
  }
  // 町の 中の ちょっとした 移動（歴史エンジンは 町と 町の あいだだけを 数えるので、ここで 足す）。駅の ある 町ごとに、歩いて 来られる 人の いくらか。loc＝千人/日
  function local(K, W, c, y) {
    const by = {}, r = E.lin([[1872, .030], [1885, .046], [1889, .052], [1925, .16], [1940, .2], [1960, .23], [1990, .26]], y); for (const m of W.mine) { m.loc = 0; if (m.y > y) continue; const seen = {}; for (const s of m.st) { const t = s < K.ns ? K.st[s].t : W.ps[s - K.ns].near[0][1]; seen[t] = (seen[t] || 0) + 1; } for (const t in seen) (by[t] = by[t] || []).push([m, seen[t]]); }
    for (const t in by) { const L = by[t], n = L.reduce((a, b) => a + b[1], 0), p = W.pop[t] * Math.min(1, (6 + 7 * n) / K.tw[t].km2 * 1.7) * r * Math.min(1, .55 + .15 * n); for (const [m, k] of L) m.loc += p * k / n * (m.light ? 1 : .55); }
  }
  const riders = (c, W, y) => own(c, W, y).reduce((s, m) => s + (m.pax || 0) + (m.loc || 0), 0);
  // ---- 大きな 会社の 費用（1958年ごろから 少しずつ）：人を 運ぶ 費用（運賃の いくらか）＋ 線路 1kmごとの 費用。路線の 数が 多いほど 高い
  // c.sz＝この しくみが 始まった 年（前の セーブは、つづきを 始めた 年から 15年かけて 効く）
  function scale(c, W, y) { const L = W.mine.filter(m => c.L[m.id] && m.y <= y), km = sum(L.map(m => sum(m.km))), p = clamp((y - Math.max(1958, c.sz || 1958)) / (c.sz > 1958 ? 15 : 27), 0, 1); return { p, n: L.length, km, fare: p * .25 * Math.min(1, km / 700), km1: p * 90 * (1 + L.length / 80), pj: 1 - p * .25, wk: 1 / (1 + p * Math.max(0, (c.wk || []).length - 60) / 200) }; }
  function lineYear(c, m, y, z) { // その 路線の 1年の もうけ（千円）
    const l = c.L[m.id]; if (!l || m.y > y) return null; const t = TYPE[l.t], fr = FARE[l.fare], lo = m.loc || 0, want = ((m.pkm || 0) + lo * Math.min(3.2, l.km * .7)) * fr[1], r = ((m.pax || 0) + lo * Math.min(1, 3.2 / l.km)) * fr[1] / Math.max(.001, cap(l, y)), got = want * Math.min(1, 1.15 / Math.max(r, .01)) * (l.ex ? 1.12 : 1) * (l.st ? 1.1 : 1) * (l.rw && y < l.rw[0] ? l.rw[1] : 1) * (c.slow && y < c.slow[0] ? c.slow[1] : 1) * (c.boom && y < c.boom[0] ? c.boom[1] : 1), px = PX(y);
    return { fare: got * 365 * t.fare * fr[0] * px, run: l.f * 30 * l.km * 365 * t.run / 1000 * px * (l.g ? 1.6 : 1) * (l.q ? 1.1 : 1) * PROJ.reduce((v, p) => (p.save && c.pj && c.pj[p.id] && c.pj[p.id].d ? v * p.save : v), 1) * (l.au ? .75 : 1) * (c.fl.eco ? .9 : 1), keep: l.km * t.keep * (l.dbl ? 1.2 : 1) * px, crowd: r, pax: ((m.pax || 0) + lo) * fr[1], big: z && z.p ? got * 365 * t.fare * fr[0] * px * z.fare + l.km * z.km1 * px * (t === TYPE.basha ? .15 : 1) : 0 };
  }
  const office = (c, W) => (own(c, W).length ? 3 + c.rank * 2.5 : Math.min(5.5, 3 + c.rank * 2.5) * (c.ch > 1 ? .1 : 1));   // 本社の 1年の 費用
  const say = (c, y, who, k, p) => { c.news.push({ y, w: who, k, p: p || {} }); if (c.news.length > 60) c.news.shift(); };

  // 目標。ok を みたしたら つぎへ。いつも 1つだけ 大きく 出す
  const GOALS = [
    { k: '横浜から、馬車鉄道を敷く', h: '「線路」をおして、横浜駅と、3kmより先の町をさわりましょう。', ok: (c, W, K, y) => own(c, W, y).some(m => sum(m.km) >= 3), get: { cash: 45, rep: 6 } },
    { k: '1日に600人を運ぶ', h: '線路をのばすか、本数をふやすと、乗る人がふえます。', ok: (c, W, K, y) => riders(c, W, y) >= .6, get: { cash: 45, rep: 7 } },
    { k: '荷物か、おまいりの客を1つつなぐ', h: '地図の丸い絵が、荷物やおまいりの場所です。そこと、横浜か東京をつなぎましょう。', ok: c => Object.values(c.cargo).some(v => v && v.yen), get: { cash: 40, rep: 6 }, rank: 2 },
    { k: '蒸気鉄道の免許をとる', h: '評判を上げてから、「会社」の画面で役所に願い出ます。', ok: c => !!c.lic, get: { cash: 0, rep: 4 } },
    { k: '蒸気鉄道を10km、開業する', h: 'お金は「会社」の画面で、株と借り入れで集めます。', ok: (c, W, K, y) => own(c, W, y).some(m => !m.light && sum(m.km) >= 10), get: { cash: 80, rep: 8 }, rank: 3 },
    { k: '八王子の生糸を、横浜港へ運ぶ', h: '八王子と横浜を、線路でつなぎましょう。何回かに分けて敷いても大丈夫です。', ok: c => !!(c.cargo.silk && c.cargo.silk.yen), get: { cash: 160, rep: 10 } },
    { k: '荷物を3つ運び、自分の線路を60kmにする', h: '次の荷物を選びましょう。つなぐほど、近くの町が育ちます。', ok: (c, W, K, y) => Object.values(c.cargo).filter(v => v && v.yen).length >= 3 && kmOf(c, W, y) >= 60, get: { cash: 200, rep: 10 } },
    { k: '1日に6,000人を運ぶ', h: '客の多い線は、本数をふやすか、町の中の駅をふやしましょう。', ok: (c, W, K, y) => riders(c, W, y) >= 6, get: { cash: 180, rep: 6 } },
    { k: '荷物を5つ運ぶ', h: '「荷物」の一覧で、まだ運んでいない場所をさがしましょう。', ok: c => Object.values(c.cargo).filter(v => v && v.yen).length >= 5, get: { cash: 240, rep: 8 } },
    { k: '自分の線路を100kmにする', h: '次の時代へ、もうひとのばし。大きな町をつなぐと、町も会社も育ちます。', ok: (c, W, K, y) => kmOf(c, W, y) >= 100, get: { cash: 300, rep: 8 } }
  ].map(g => Object.assign({ ch: 1 }, g)).concat(C2.goals({ own, km: (c, W, y) => kmOf(c, W, y), riders: (c, W, y) => riders(c, W, y) }), C3.goals({ own, km: (c, W, y) => kmOf(c, W, y), riders: (c, W, y) => riders(c, W, y) }), C4.goals({ own, km: (c, W, y) => kmOf(c, W, y), riders: (c, W, y) => riders(c, W, y) }), C5.goals({ own, riders: (c, W, y) => riders(c, W, y), gain: (W, K, y) => W.pop.reduce((s, v, i) => s + Math.max(0, v - E.popAt(K, i, y)), 0) }), C6.goals({ own, riders: (c, W, y) => riders(c, W, y), gain: (W, K, y) => W.pop.reduce((s, v, i) => s + Math.max(0, v - E.popAt(K, i, y)), 0) }));
  const EXTRA = 3;   // 第1章の 終わりの 3つは おまけ（点数の もとは はじめの 7つ）
  const sum = a => a.reduce((x, y) => x + y, 0);

  // 史実の 新聞（年・文）。時代の 空気と、線路を のばす ヒントに なる もの だけ
  const PAPER = [
    [1872.83, '新橋と横浜のあいだに、はじめての鉄道が開業。所要53分。「陸をゆく船のようだ」と人々はおどろいた。'], [1874.4, '大阪と神戸のあいだでも鉄道が開業した。'], [1877.2, '西南戦争が始まる。物の値段が上がりはじめた。'], [1880.55, '横浜港の生糸の輸出がのびている。八王子から横浜へ続く道は、荷車でいっぱいだ。'],
    [1881.9, '日本鉄道会社ができる。国ではなく、会社が鉄道を敷く時代が始まった。'], [1882.5, '東京の町を、馬車鉄道が走りはじめた。新橋と日本橋のあいだが便利になった。'], [1883.6, '上野と熊谷のあいだに、日本鉄道が開業。'], [1885.2, '品川と赤羽を結ぶ線が開業。新宿や渋谷にも駅ができた。'], [1886.7, '各地で鉄道会社をつくる話が続く。鉄道の株が大人気だ。'], [1887.55, '横浜から国府津まで、線路がのびた。'], [1887.85, '横浜で、近代的な水道が使えるようになった。'], [1889.3, '市制が始まり、横浜は市になった。'], [1889.32, '新宿と立川のあいだに、甲武鉄道が開業。']
  ].concat(C2.PAPER, C3.PAPER, C4.PAPER, C5.PAPER, C6.PAPER);
  // できごと：えらぶと 会社や 町が かわる。fx：cash（千円・そのころの ねだん）・rep・pop{町:割合}・fl
  const EVENTS = [
    { id: 'coach', y: 1873.3, if: (c, W) => own(c, W).length > 0, w: 'rival', k: '乗合馬車の親方、大河原だ。線路なんぞ敷かれたら、うちの馬が食いっぱぐれる。どうしてくれる。', o: [['馬と人を、まとめてやとう', { cash: -14, rep: 7, fl: 'horses' }, '大河原はうでを組み、それから笑った。「話のわかる社長だ。馬のことはまかせろ」'], ['正々堂々、客を取り合う', { rep: -3, cash: 0 }, '「言ったな」。町では、どちらが速いかの話でもちきりになった。']] },
    { id: 'temple', y: 1874.6, if: (c, W) => own(c, W).length > 0, w: 'eng', k: '社長、線路のそばに古いお寺の林があります。まっすぐ切り開けば、馬車が少し速くなりますが……。', o: [['林をよけて、花の名所にする', { cash: -9, rep: 6 }, '春、よけて残した桜を見に、客がおしよせた。'], ['切り開いて、材木を売る', { cash: 16, rep: -6 }, '材木は高く売れた。けれど、手を合わせに来た人たちの顔はくもっていた。']] },
    { id: 'price', y: 1877.5, w: 'press', k: 'かわら版の千代です。戦争で米も運賃も上がるとうわさですが、社長の会社はどうします？', o: [['運賃はそのままにする', { cash: -12, rep: 8 }, '「町の足、値上げせず」。その号はよく売れた。'], ['正直に、苦しいと話す', { rep: 2 }, '記事は短かったが、正直な社長だと書いてあった。']] },
    { id: 'silk', y: 1879.4, w: 'silk', k: '八王子の生糸商、おりんと申します。横浜の港まで荷車で2日。雨の日は糸がいたみます。線路がつながったら、うちの荷をぜんぶ預けますよ。', o: [['かならず通す、と約束する', { rep: 4, fl: 'promise', up: ['silk', 1.25] }, '「その言葉、おぼえておきます」。おりんは小さな糸の束を置いていった。'], ['先に、お金を出してもらう', { cash: 45, fl: 'advance', up: ['silk', .9] }, '「商売上手だこと」。前金が入った。運賃は少しおまけすることになった。']] },
    { id: 'land', y: 1881.6, if: c => c.rank >= 2, w: 'eng', k: '駅ができると聞いて、地面の値段が上がっています。先に買っておきますか？', o: [['少しだけ買って、宿と茶屋を開く', { cash: -38, rep: 3, fl: 'inn' }, '駅前に明かりがともった。毎年、少しずつもうけが入る。'], ['町の人にまかせる', { rep: 5 }, '町の人たちが、自分たちの手で店を出しはじめた。']] },
    { id: 'cholera', y: 1882.6, w: 'press', k: 'コレラがはやっています。人の集まる乗り物はこわい、という声も出ています。', o: [['車内と井戸を、毎日洗う', { cash: -20, rep: 9 }, '手間はかかったが、「あの会社の車なら」と客はもどってきた。'], ['しばらく本数をへらす', { cash: -8, rep: 1 }, 'しずかな夏だった。秋には、いつもの客がもどった。']] },
    { id: 'guide', y: 1884.2, if: c => c.lic, w: 'eng', k: '機関士を目指す若者が集まりました。イギリス人の技師に習うか、自分たちで教えるか、どうしましょう。', o: [['技師をまねいて、みっちり習う', { cash: -42, rep: 4, fl: 'skill' }, '制動の合図は英語。半年後、運転は見ちがえるほどうまくなった。石炭も節約できる。'], ['本を訳して、自分たちで教える', { cash: -8, rep: 3 }, '夜おそくまで、駅の二階に明かりがついていた。']] },
    { id: 'merge', y: 1886.4, if: c => c.rank >= 3, w: 'off', k: '役所の柏木です。政府は、きみの線路を買い上げて、国の線にしたいと考えている。', o: [['ことわって、自分の道を行く', { rep: 5, fl: 'free' }, '柏木はうなずいた。「では、見せてもらおう。民の鉄道に何ができるのかを」'], ['売らないが、国の列車も通す', { cash: 70, rep: 2, fl: 'through' }, '線路を使う代金が入った。将来の直通運転に、役立つかもしれない。']] },
    { id: 'school', y: 1888.2, w: 'press', k: '沿線の村が、学校を建てたいそうです。寄付をつのっていますよ。', o: [['会社の名前で寄付する', { cash: -45, rep: 9, fl: 'school' }, '開校の日、子どもたちは汽車に手をふった。'], ['建てる材木を、ただで運ぶ', { cash: -10, rep: 5 }, '材木をのせた貨車が、毎朝いちばんに走った。']] }
  ].concat(C2.EVENTS.concat(C3.EVENTS, C4.EVENTS, C5.EVENTS, C6.EVENTS).map(e => Object.assign({ if: (c, W) => own(c, W).length > 0 }, e)), MR.STORY.map(e => Object.assign({}, e, { if: (c, W) => own(c, W).length > 0 && e.if(c, W) })));
  const needs = (c, W, e, t) => !e.need || (e.need === 'power' ? c.wk.some(w => w.k === 'power') : (m => m && sum(m.km) >= 15)(natLine(c, W, t)));
  const natPay = (l, y) => Math.max(l.paid * 1.8, l.km * 70 * PX(y));
  function choose(c, W, K, ev, i) { const fx = ev.o[i][1], px = PX(E.START + 0) && PX(c.m / 12); if (fx.cash) { const v = fx.cash * px; c.cash += v; c.cur.etc += v; } c.rep = clamp(c.rep + (fx.rep || 0), 0, 100); if (fx.fl) c.fl[fx.fl] = 1; if (fx.slow) c.slow = [c.m / 12 + fx.slow[0], fx.slow[1]]; if (fx.dev) { W.dev = W.dev || {}; for (const t of served(c, W, K, c.m / 12)) W.dev[t] = (W.dev[t] || 0) + fx.dev; } if (fx.nat) { const m = natLine(c, W, c.m / 12), l = m && c.L[m.id]; if (l) { const v = natPay(l, c.m / 12); c.cash += v; c.asset = Math.max(0, c.asset - l.paid * .9); delete c.L[m.id]; m.nat = 1; m.who = '国の鉄道'; m.freq = Math.max(1, m.freq); c.sold = { id: m.id, v }; } } if (fx.up) c.fl['up_' + fx.up[0]] = fx.up[1]; if (fx.deal) buy(c, W, fx.deal, c.m / 12, 1); if (ev.rv) MR.after(c, W, ev, fx, c.m / 12); c.done['e_' + ev.id] = i + 1; return ev.o[i][2]; }
  function licence(c, y) { const need = licRep(y); if (c.rep < need || c.lic) return false; c.lic = 1; say(c, y, 'off', '蒸気鉄道の免許がおりました。民間の会社としては、とても早い例です。'); return true; }
  function raise(c, y, v) { v = Math.min(v, maxCap(c, y) - c.cap); if (v <= 0) return 0; c.cap += v; c.cash += v; return v; }
  function borrow(c, v) { v = v > 0 ? Math.min(v, maxDebt(c) - c.debt) : -Math.min(-v, c.debt, Math.max(0, c.cash)); if (v > 0 || v < 0) { c.debt += v; c.cash += v; return v; } return 0; }

  // 駅の 記録：うちの 線の 駅 → [できた 年, 通る 線の id…]。use＝1日に 使う 人（千人。町の 中の 移動も 線の 駅に 分けて 足す）
  function stops(c, W, y) { const o = {}; for (const m of own(c, W, y)) for (const s of m.st) { const q = o[s] = o[s] || [m.y]; q[0] = Math.min(q[0], m.y); if (!q.includes(m.id, 1)) q.push(m.id); } return o; }
  const use = (c, W, s) => (W.su && W.su[s] || 0) + own(c, W, W.y).reduce((a, m) => a + (m.st.includes(s) ? (m.loc || 0) * 2 / m.st.length : 0), 0);
  function issue(c, W, K, t, out) { const S = stops(c, W, t); let top = null; if (W.su) for (const s in S) { const v = use(c, W, +s); if (!top || v > top[1]) top = [+s, v]; } const n = MR.news(c, W, K, t, { riders: riders(c, W, t), km: kmOf(c, W, t), lines: own(c, W, t).length, his: K.tw.map((q, i) => E.popAt(K, i, t)), old: K.tw.map((q, i) => E.popAt(K, i, t - 5)), top: top && top[1] > .2 ? top : null, doomed: t < 2026.95 ? E.doomed(K, W, t).find(q => !(c.nd || []).includes(q.l)) : null }); if (n && n.s.length) { const hn = HR.news(c); if (hn) n.s.splice(1, 0, hn); (c.np = c.np || []).push(n); out.push({ t: 'news', n }); } }

  // y までの 月を すすめる。返り値＝おきた こと [{t:'paper'|'event'|'goal'|'year'|'rescue'|'end', …}]
  function tick(c, W, K, y) {
    const out = []; if (c.fin) return out; fix(c); if (c.sz === undefined) c.sz = Math.max(1958, c.m / 12); let Z = null; for (const m of W.mine) if (c.L[m.id] && c.L[m.id].dbl && !m.dbl) { m.dbl = 1; W.dirty = 1; } const end = END[c.ch];
    while (c.m + 1 <= y * 12 + 1e-6) {
      c.m++; const t = c.m / 12, px = PX(t), u = c.cur; let g = 0; local(K, W, c, t); if (c.m % 3 === 0 || !c.hm || c.hm !== W.mine.length) { c.cargo = W.mine.length ? haul(K, W, c, t) : {}; c.hm = W.mine.length; }
      Z = scale(c, W, t); for (const m of W.mine) { const r = lineYear(c, m, t, Z), l = c.L[m.id]; if (!r) continue; if (!l.on) { l.on = 1; c.rep = clamp(c.rep + 3, 0, 100); out.push({ t: 'open', id: m.id }); }
        const sk = c.fl.skill && l.t === 'steam' ? .88 : c.fl.horses && l.t === 'basha' ? .85 : 1; u.fare += r.fare / 12; u.run += r.run * sk / 12; u.keep += r.keep / 12; u.big = (u.big || 0) + r.big / 12; g += (r.fare - r.run * sk - r.keep - r.big) / 12; l.pax = r.pax; l.crowd = r.crowd; l.net = r.fare - r.run * sk - r.keep - r.big; l.io = [r.fare, r.run * sk, r.keep + r.big].map(v => +v.toPrecision(4)); if (r.crowd > 1.2) c.rep = Math.max(0, c.rep - .10 * (c.ch > 2 ? Math.min(1, 3 / W.mine.length) : 1)); if (l.fare === 0) c.rep = Math.min(100, c.rep + .05); if (l.fare === 2) c.rep = Math.max(0, c.rep - .08);
        if (l.auto && c.m % 3 === 0) { const F = TYPE[l.t].f, i = F.indexOf(l.f); if (r.crowd > .95 && i < F.length - 1) setFreq(c, m, F[i + 1], t, 1); else if (i > 0 && r.crowd * l.f / F[i - 1] < .62) setFreq(c, m, F[i - 1], t); } }
      let cg = 0; for (const k in c.cargo) if (c.cargo[k] && c.cargo[k].yen) cg += c.cargo[k].yen; if (c.fl.inn) cg += 9 * px; if (c.fl.through) cg += 10 * px; let wg = 0; for (const w of c.wk) wg += workYear(c, W, w, t); wg *= Z.wk; wg += pjYear(c, t) * Z.pj; const hg = c.hl ? histYear(c, W, K, t) : 0; cg += wg + hg; c.wy = wg; c.hy = hg; for (const id in c.pj) if (!c.pj[id].d && t >= c.pj[id].e - 1e-6) { donePj(c, W, K, id, t); out.push({ t: 'proj', id }); }
      // 物の 値段が 何百倍にも なる 時代（1939〜52）：会社の お金は 土地や 品物に かえて 守る。ほんの 少しだけ へる
      if (c.ch === 3 && t > 1939 && t < 1952.5 && c.cash > 0) { const q = PX(t) / PX(t - 1 / 12); if (q > 1) c.cash *= 1 + (q - 1) * .985; } u.cargo += cg / 12; const it = c.debt * rate(t) / 12, of = office(c, W) * px / 12; u.int += it; u.keep += of; g += cg / 12 - it - of; c.cash += g;
      const goal = GOALS[c.goal]; if (goal && goal.ch === c.ch && goal.ok(c, W, K, t)) { c.goal++; const v = goal.get.cash * px; c.cash += v; u.etc += v; c.rep = clamp(c.rep + goal.get.rep, 0, 100); if (goal.rank) c.rank = Math.max(c.rank, goal.rank); out.push({ t: 'goal', i: c.goal - 1, cash: v, rep: goal.get.rep, rank: goal.rank }); }
      PAPER.forEach((p, i) => { if (!c.done['p' + i] && t >= p[0]) { c.done['p' + i] = 1; if (t - p[0] < 1.5) { say(c, t, 'news', p[1]); out.push({ t: 'paper', k: p[1] }); } } });
      for (const e of EVENTS) if (!c.done['e_' + e.id] && t >= e.y && t < e.y + 4 && (e.ch || 1) === c.ch && needs(c, W, e, t) && (!e.if || e.if(c, W)) && t - (c.le || 0) > .4) { c.done['e_' + e.id] = 9; c.le = t; out.push({ t: 'event', e }); break; }
      if (c.m % 3 === 0 && t - (c.le || 0) > .7 && t < end - .5) { const e = MR.move(c, W, K, t, own(c, W, t)); if (e) { c.done['e_' + e.id] = 9; c.le = t; out.push({ t: 'event', e }); } }
      if (c.m % 60 === 0) { issue(c, W, K, t, out); if (c.m % 120 === 0 && W.su) { const o = {}; for (const s in stops(c, W, t)) o[s] = Math.round(use(c, W, +s) * 10); (c.sh = c.sh || {})[Math.round(t)] = o; } }
      if (c.m % 12 === 0) { const p = u.fare + u.cargo - u.run - u.keep - (u.big || 0) - u.int, d = p > 0 ? c.ch > 1 ? Math.min(p * .4, Math.max(0, c.cash) * .5) : Math.min(p * .5, c.cap * .06) : 0; u.div = d; c.cash -= d; c.asset *= .985 * (c.ch > 1 ? PX(t) / PX(t - 1) : 1); c.rep = clamp(c.rep + (p > 0 ? 1 : -1), 0, 100); const r = Object.assign({ y: Math.round(t) - 1, p, eq: equity(c), rep: Math.round(c.rep) }, u); c.yr.push(r); c.cur = blank(); c.best = Math.max(c.best, equity(c)); out.push({ t: 'year', r }); const hv = HR.grow(c, W, K, t); if (hv) out.push(Object.assign({ t: 'hero' }, hv)); else if (!c.hero && !c.ha && c.goal > 0) { c.ha = 1; out.push({ t: 'heroask' }); } out.push(...FU.year(c, W, K, t, () => ({ popAt: E.popAt, served: served(c, W, K, t), riders: riders(c, W, t), lost: lostN(c, W, K, t) }))); }
      if (c.cash < -20 * px) { const v = -c.cash + 45 * px; c.cash += v; c.debt += v * .7; c.rep = Math.max(5, c.rep - 7); c.bad++; const top = Math.max(120, c.asset * .6); if (c.debt > top) { c.debt = top; c.rep = Math.max(5, c.rep - 4); } for (const m of W.mine) { const l = c.L[m.id]; if (l) { l.auto = 1; l.fare = Math.min(l.fare, 1); const F = TYPE[l.t].f; l.f = m.freq = F[Math.max(0, F.indexOf(l.f) - 2)]; } } say(c, t, 'off', 'お金がつきかけたので、町の人と銀行が助けてくれました。本数は、客の数に合わせて見直しました。'); out.push({ t: 'rescue', v }); }
      if (t >= end - 1e-6) { c.fin = 1; out.push({ t: 'end' }); break; }
    }
    return out;
  }
  // 章の まとめ：史実と くらべた 町の のび・会社・歴史の かわり方
  // 生まれない（見こみの）史実の 線の 数
  const lostN = (c, W, K, y) => ((c.ch || 1) < 5 ? E.doomed(K, W, y) : K.lines.filter(l => sum(l.e.map(e => e.km)) >= 3 && l.e.filter((e, k) => W.fate && W.fate[l.i + ':' + k] === 0).length / l.e.length > .6)).length;
  function review(c, W, K) {
    const y = W.y, tw = K.tw.map((t, i) => ({ i, d: W.pop[i] - E.popAt(K, i, y) })).filter(t => t.d > .3).sort((a, b) => b.d - a.d), gain = sum(tw.map(t => t.d)), km = kmOf(c, W), cg = Object.values(c.cargo).filter(v => v && v.yen).length, dm = (c.ch || 1) < 5 ? E.doomed(K, W, y) : K.lines.map(l => ({ l: l.i, y: Math.floor(Math.min(...l.e.map(e => e.y))), km: Math.round(sum(l.e.map(e => e.km))), n: l.e.filter((e, k) => W.fate[l.i + ':' + k] === 0).length / l.e.length })).filter(q => q.km >= 3 && q.n > .6);
    const ch = c.ch || 1, a = GOALS.findIndex(g => g.ch === ch), all = GOALS.filter(g => g.ch === ch).length - (ch === 1 ? EXTRA : 0), old = c['rep' + ch] && !(c.nr >= ch), hard = !old && ch > 3, big = ch === 1 ? 1 : ch === 2 ? 6 : ch === 3 ? 14 : !hard ? 30 : ch === 4 ? 60 : 180;
    const q2 = v => (hard ? Math.sqrt(clamp(v, 0, 1)) : clamp(v, 0, 1));   // 第4・5章は 満点を 遠くに。前に 終わった 章の 点は かえない（c.nr）
    const pt = { goal: Math.round(Math.min(1, (c.goal - a) / all) * 40), town: Math.round(q2(gain / 60 / big) * 20), co: Math.round(q2(equity(c) / PX(y) / 4000 / (ch === 1 ? PX(END1) ** -1 : ch === 2 ? 4 : ch === 3 ? 60 : hard ? (ch === 4 ? 1800 : 15000) : 600)) * 20), hist: hard ? Math.round(q2(dm.length / (ch === 4 ? 15 : 35)) * 20) : Math.min(20, dm.length * 5) }, s = pt.goal + pt.town + pt.co + pt.hist;
    return { ch, goals: [c.goal - a, all], works: (c.wk || []).length, lost: K.tw.map((t, i) => ({ i, d: W.pop[i] - E.popAt(K, i, y) })).filter(t => t.d < -.3).sort((a, b) => a.d - b.d).slice(0, 3), riders: riders(c, W, y), proj: Object.values(c.pj || {}).filter(p => p.d).length, thr: (c.thr || []).length, hl: Object.keys(c.hl || {}).length, el: Math.round(sum(own(c, W).filter(m => c.L[m.id].t === 'densha').map(m => sum(m.km)))), towns: tw.slice(0, 5), gain, km, cargo: cg, doomed: dm, pt, score: s, star: s >= 75 ? 3 : s >= 50 ? 2 : s >= 25 ? 1 : 0, eq: equity(c) };
  }
  const api = { HERO: HR, FUT: FU, lostN, MORE: MR, stops, use, scale, TYPE, FARE, CARGO, AREA, RANK, GOALS, PAPER, EVENTS, END1, END, WORKS, PROJ, RIVAL: C2.RIVAL, own, kmOf, hasEl, wireCost, electrify, rivals, rivalPrice, buy, histLine, histList, buyHist, buyAll, histYear, natLine, natPay, served, workCost, workYear, canWork, grow, growCost, UP, upCost, canUp, up, upAll, upMany, pjCost, canPj, startPj, pjYear, thrCost, thrList, through, office, work, next, fix, create, estimate, canBuild, open, edit, editCost, setFreq, setCost, sets, cap, sell, haul, riders, lineYear, licRep, licence, maxCap, maxDebt, equity, raise, borrow, choose, tick, review, say, PX, st };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RailCo = api;
})(typeof self !== 'undefined' ? self : globalThis);
