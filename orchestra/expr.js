// 指揮者ゲーム：表現（左手の バランス・間・けいこの 記憶）。画面にも 音にも さわらない 計算だけ（node でも 動く）。window.OrchExpr
//   Balance  左手：楽器ごとの 大きさ -1（おさえる）..+1（ひきだす）。手を はなすと ゆっくり もとへ もどる
//   marks    のばせる 音（フェルマータ）と、ゆっくりして よい ところ（リタルダンド）を 楽譜から 見つける
//   leads    いま 歌っている 楽器（ひきだすと よい 楽器）を 楽句ごとに 見つける
//   Memory   けいこ：楽句ごとに、1拍ずつの 速さ・大きさ・バランスを おぼえる。くり返すほど 強く おぼえ、本番で そのとおりに 弾こうとする
(function (root) {
  'use strict';
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;

  // ---------- 左手 ----------
  const DB = 7; // ±1 で ±7dB（おさえる ほうは 少し 深く）
  const gainOf = v => Math.pow(10, (v >= 0 ? v * DB : v * DB * 1.3) / 20);
  function Balance(ids) { this.v = {}; this.hold = {}; ids.forEach(id => { this.v[id] = 0; this.hold[id] = -9; }); }
  Balance.prototype.set = function (id, v, t) { if (!(id in this.v)) return 0; this.v[id] = clamp(v, -1, 1); this.hold[id] = t; return this.v[id]; };
  Balance.prototype.nudge = function (id, d, t) { return id in this.v ? this.set(id, this.v[id] + d, t) : 0; };
  Balance.prototype.reset = function () { for (const id in this.v) { this.v[id] = 0; this.hold[id] = -9; } };
  // base = けいこで おぼえた バランス。さわってから 5秒は そのまま、そのあと 4秒ほどで base へ もどる
  Balance.prototype.tick = function (dt, now, base) { for (const id in this.v) { if (now - this.hold[id] < 5) continue; const b = base && base[id] || 0; this.v[id] += (b - this.v[id]) * (1 - Math.exp(-dt / 1.6)); if (Math.abs(this.v[id] - b) < 0.004) this.v[id] = b; } };
  Balance.prototype.gain = function (id) { return gainOf(this.v[id] || 0); };

  // ---------- 楽句 ----------
  // 4小節（1小節1つぶりは 8小節）ごと。さいごの 半端は 前に つける
  function phrases(score) {
    const starts = []; for (let b = 0; b < score.nBeats; b++) if (score.beatInBar[b] === 0) starts.push(b);
    const bars = score.patternOfBeat[0] === 1 ? 8 : 4, out = [];
    for (let i = 0; i < starts.length; i += bars) out.push({ from: starts[i], to: i + bars < starts.length ? starts[i + bars] : score.nBeats, bar: i + 1 });
    if (out.length > 1 && out[out.length - 1].to - out[out.length - 1].from < (out[0].to - out[0].from) / 2) { const l = out.pop(); out[out.length - 1].to = l.to; }
    out.forEach((p, i) => { p.i = i; }); return out;
  }
  const phraseAt = (ph, b) => { for (let i = ph.length - 1; i >= 0; i--) if (b >= ph[i].from) return i; return 0; };

  // ---------- 間 ----------
  // fermata { b, k, end }：拍 k で 鳴りだした 音が、だれも 新しく 弾かないまま end まで のびる ところ（2拍以上・3つ以上の 楽器）。さいごの 和音は いつも。
  // rit { from, to }：さいごの 小節へ 入る 前の 4拍と、大きな のばしの 前の 2拍
  function marks(score) {
    const N = score.nBeats, ons = [], sus = new Float32Array(N + 1); const at = new Map();
    score.events.forEach(e => { if (!e.k) return; if (/^(perc|cym|sn|timp)$/.test(score.sections[e.si].id)) return; ons.push(e.b); const q = Math.round(e.b * 8) / 8; let m = at.get(q); if (!m) at.set(q, m = { n: new Set(), end: 0 }); m.n.add(e.si); m.end = Math.max(m.end, e.b + e.dur); });
    ons.sort((a, b) => a - b); const f = [];
    const next = b => { let lo = 0, hi = ons.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ons[m] <= b + 0.1) lo = m + 1; else hi = m; } return lo < ons.length ? ons[lo] : N; };
    const last = ons.length ? ons[ons.length - 1] : 0;
    [...at.keys()].sort((a, b) => a - b).forEach(b => {
      const m = at.get(b), nx = next(b), gap = nx - b, sec = gap * 60 / score.bpmAt(b), final = b >= last - 0.1; if (!final && (gap < 2 || sec < 1.2 || m.end - b < gap * 0.6 || m.n.size < 3)) return;
      if (f.length && b - f[f.length - 1].b < 12 && !final) return; if (Math.abs(b - Math.round(b)) > 0.13) return;
      const k = Math.min(N - 1, Math.round(b)); f.push({ b, k, end: Math.min(N, Math.max(k + 1, Math.min(nx, m.end))), final });
    });
    if (!f.length || !f[f.length - 1].final) { const b = Math.min(N - 1, Math.max(0, Math.floor(last))); f.push({ b, k: b, end: N, final: true }); }
    const rit = []; f.forEach(q => { const n = q.final ? 4 : 2, from = Math.max(0, q.k - n); if (q.k - from >= 2 && !rit.some(r => r.to > from)) rit.push({ from, to: q.k, final: q.final }); });
    return { fermata: f, rit };
  }
  const inRit = (mk, k) => mk.rit.find(r => k > r.from && k <= r.to) || null, fermataAt = (mk, k) => mk.fermata.find(f => f.k === k) || null;
  // のばした 長さ（楽譜どおりの 長さの 何倍か）→ 0..1。1.3倍から 3倍が いちばん よい
  const holdScore = x => (x < 1 ? 0.35 * clamp((x - 0.6) / 0.4, 0, 1) : x < 1.3 ? 0.35 + 0.65 * (x - 1) / 0.3 : x <= 3 ? 1 : Math.max(0.2, 1 - (x - 3) / 3));
  // ゆっくりの つけかた：はじめと おわりの 速さの 比 → 0..1。8%から 45% おそくなると よい
  const ritScore = q => { const d = 1 - q; return d <= 0 ? 0 : d < 0.08 ? d / 0.08 : d <= 0.45 ? 1 : Math.max(0.3, 1 - (d - 0.45) * 3); };

  // ---------- 歌っている 楽器 ----------
  // 楽句ごとに、高くて（とびぬけて）よく 動き、強い 音の 楽器を 1つ。はっきり しない 楽句は null
  function leads(score, ph) {
    const acc = ph.map(() => ({}));
    score.events.forEach(e => { if (!e.k) return; const id = score.sections[e.si].id; if (/^(perc|cym|sn|timp|cb|tu|harp)$/.test(id)) return; const a = acc[phraseAt(ph, e.b)], o = a[id] || (a[id] = { n: 0, d: 0, p: 0, v: 0, lo: 999, hi: 0 }); o.n++; o.d += Math.min(4, e.dur); o.p += e.pitch * Math.min(4, e.dur); o.v += e.vel; o.lo = Math.min(o.lo, e.pitch); o.hi = Math.max(o.hi, e.pitch); });
    return acc.map((a, i) => {
      const len = ph[i].to - ph[i].from; let best = null, sec = null;
      for (const id in a) { const o = a[id]; if (o.n < 5 || o.d < len * 0.35) continue; const s = (o.p / o.d - 60) / 12 + 1.2 * o.v / o.n / 100 + 0.4 * Math.min(1, (o.hi - o.lo) / 9) - 0.35 * Math.max(0, o.n / len - 2.5); const q = { id, s }; if (!best || s > best.s) { sec = best; best = q; } else if (!sec || s > sec.s) sec = q; }
      return best ? best.id : null;
    });
  }

  // ---------- けいこの 記憶 ----------
  // data = { 楽句の番号: { n 回数, r:[1拍ごとの 速さの比], l:[大きさ], b:{楽器:バランス} } }（そのまま 保存できる 形。比と 大きさは 2けた）
  const STR = [0, 0.45, 0.7, 0.85, 0.95], MAXN = 4, r2 = x => Math.round(x * 100) / 100;
  function Memory(ph, data) { this.ph = ph; this.d = {}; const src = data && typeof data === 'object' ? data : {}; ph.forEach(p => { const q = src[p.i], len = p.to - p.from; if (q && Array.isArray(q.r) && q.r.length === len && Array.isArray(q.l) && q.l.length === len && [...q.r, ...q.l].every(isFinite)) this.d[p.i] = { n: clamp(q.n | 0, 1, MAXN), r: q.r.map(x => clamp(x, 0.4, 2)), l: q.l.map(x => clamp(x, 0.04, 1)), b: Object.assign({}, q.b) }; }); }
  Memory.prototype.times = function (i) { return this.d[i] ? this.d[i].n : 0; };
  Memory.prototype.strength = function (i) { return STR[this.times(i)] || 0; };
  Memory.prototype.total = function () { return this.ph.length ? this.ph.reduce((s, p) => s + this.strength(p.i), 0) / this.ph.length / STR[MAXN] : 0; };
  // 1回 通した けいこを おぼえる。take = { r, l, b }（長さは 楽句と 同じ。ぬけた 拍は null）。前と にた 表現なら 記憶が 強まり、ちがえば 新しい ほうへ 寄る → { same 0..1, n }
  Memory.prototype.learn = function (i, take) {
    const p = this.ph[i]; if (!p) return null; const len = p.to - p.from, got = take.r.filter(x => x != null).length; if (got < len * 0.6) return null;
    const fill = (a, d) => { const o = []; let v = a.find(x => x != null); if (v == null) v = d; for (let k = 0; k < len; k++) { if (a[k] != null && isFinite(a[k])) v = a[k]; o.push(v); } return o; };
    const r = fill(take.r, 1).map(x => clamp(x, 0.4, 2)), l = fill(take.l, 0.45).map(x => clamp(x, 0.04, 1)), old = this.d[i];
    if (!old) { this.d[i] = { n: 1, r: r.map(r2), l: l.map(r2), b: tidy(take.b) }; return { same: null, n: 1 }; }
    const same = likeness(old, { r, l }), w = same > 0.75 ? 0.4 : 0.65; old.r = old.r.map((x, k) => r2(lerp(x, r[k], w))); old.l = old.l.map((x, k) => r2(lerp(x, l[k], w)));
    const b = {}; new Set([...Object.keys(old.b), ...Object.keys(take.b || {})]).forEach(id => { b[id] = lerp(old.b[id] || 0, (take.b || {})[id] || 0, w); }); old.b = tidy(b);
    old.n = same > 0.5 ? Math.min(MAXN, old.n + 1) : Math.max(1, old.n); return { same, n: old.n };
  };
  const tidy = b => { const o = {}; for (const id in b || {}) if (Math.abs(b[id]) >= 0.08) o[id] = r2(clamp(b[id], -1, 1)); return o; };
  // 2つの 表現が どれくらい にているか 0..1
  function likeness(a, b) { let s = 0; const n = Math.min(a.r.length, b.r.length); for (let k = 0; k < n; k++) s += 0.5 * Math.max(0, 1 - Math.abs(Math.log(a.r[k] / b.r[k])) / 0.28) + 0.5 * Math.max(0, 1 - Math.abs(a.l[k] - b.l[k]) / 0.35); return n ? s / n : 0; }
  // 拍 b で 楽団が おぼえている こと（おぼえて いなければ null）
  Memory.prototype.at = function (b) { const i = phraseAt(this.ph, b), q = this.d[i]; if (!q) return null; const k = clamp(Math.floor(b) - this.ph[i].from, 0, q.r.length - 1); return { i, w: STR[q.n], r: q.r[k], l: q.l[k], b: q.b }; };
  Memory.prototype.forget = function (i) { if (i == null) this.d = {}; else delete this.d[i]; };
  Memory.prototype.toJSON = function () { return this.d; };

  // ---------- 1回の 演奏の 記録と 点 ----------
  function Take(score, o) { o = o || {}; this.score = score; this.ph = o.phrases || phrases(score); this.mk = o.marks || marks(score); this.lead = o.leads || leads(score, this.ph); this.mem = o.memory || null; const N = score.nBeats; this.r = new Array(N).fill(null); this.l = new Array(N).fill(null); this.ferm = this.mk.fermata.map(() => null); this.song = this.ph.map(() => ({ on: 0, n: 0 })); this.bal = this.ph.map(() => ({})); }
  Take.prototype.ictus = function (k, ratio, level) { if (k >= 0 && k < this.r.length) { this.r[k] = ratio; this.l[k] = level; } };
  Take.prototype.held = function (k, x) { const i = this.mk.fermata.findIndex(f => f.k === k); if (i >= 0) this.ferm[i] = Math.max(this.ferm[i] || 0, x); return i; };
  // 1拍ごとに バランスを 見る：歌っている 楽器が ほかより 前に 出ているか
  Take.prototype.beat = function (b, bal) { const i = phraseAt(this.ph, b), s = this.song[i], id = this.lead[i]; for (const q in bal.v) if (Math.abs(bal.v[q]) > 0.05) { const o = this.bal[i]; o[q] = (o[q] || 0) + bal.v[q]; } s.n++; if (id) { const v = Object.keys(bal.v), oth = v.filter(q => q !== id).reduce((a, q) => a + bal.v[q], 0) / Math.max(1, v.length - 1); if (bal.v[id] - oth > 0.18) s.on++; } };
  Take.prototype.phraseTake = function (i) { const p = this.ph[i], b = {}; for (const q in this.bal[i]) b[q] = this.bal[i][q] / Math.max(1, this.song[i].n); return { r: this.r.slice(p.from, p.to), l: this.l.slice(p.from, p.to), b }; };
  // → { hold, rit, song, unity（けいこと 本番が そろったか）, total 0..100, bonus 0..10 }。やって いない ものは null（点を 引かない）
  Take.prototype.result = function () {
    const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
    const hold = avg(this.ferm.filter(x => x != null).map(holdScore));
    const rit = avg(this.mk.rit.map(q => { const a = this.r[q.from], b = this.r[q.to] != null ? this.r[q.to] : this.r[q.to - 1]; return a != null && b != null ? ritScore(b / a) : null; }).filter(x => x != null));
    const sg = this.song.filter((s, i) => this.lead[i] && s.n), song = sg.length ? clamp(avg(sg.map(s => s.on / s.n)) / 0.5, 0, 1) : null;
    let unity = null; if (this.mem) { const a = []; this.ph.forEach(p => { const q = this.mem.d[p.i], t = this.phraseTake(p.i); if (q && t.r.filter(x => x != null).length >= t.r.length * 0.6) a.push(this.mem.strength(p.i) * likeness(q, { r: t.r.map((x, k) => (x == null ? q.r[k] : x)), l: t.l.map((x, k) => (x == null ? q.l[k] : x)) })); }); if (a.length) unity = a.reduce((x, y) => x + y, 0) / this.ph.length; }
    const pc = x => (x == null ? null : Math.round(100 * x)), bonus = Math.round(3 * (hold || 0) + 2 * (rit || 0) + 3 * (song || 0) + 2 * (unity || 0));
    return { hold: pc(hold), rit: pc(rit), song: pc(song), unity: pc(unity), bonus };
  };
  const api = { Balance, gainOf, phrases, phraseAt, marks, inRit, fermataAt, holdScore, ritScore, leads, Memory, likeness, Take, STR, MAXN }; root.OrchExpr = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
