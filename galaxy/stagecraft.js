// ぐるぐる星わたり：g15 かげえの げきじょうの 場所ごとの しかけ（純粋。gimmicks.js の EX から よばれる）。window.GalaxyStagecraft
// ---------------------------------------------------------------------------------
// 状態は S.g.cf。どれも「ぶたいの 上で やってみる」しかけで、しっぱいしても ハートは へらない。乱数は つかわない。
//   tlp   2つしか ともらない あかり（てらした 所だけ ゆかが ある）    hol   穴の あいた かきわり（あう 所・あう かっこうで くぐる）
//   dnc   光る 板の ダンス                                             sit   おきゃくさんの 席（ねがいを ぜんぶ かなえる）
//   frz   ふりむく ひょうろんか（見ている あいだは とまる）            vcb   きえる 箱（レバーで つながりが かわる）
//   sty   ものがたりの 絵ならべ                                        dsh   皿まわし（ぜんぶ まわしつづける）
//   dlt   ミラーボールの 光の つぶ（のれる）                           who   しょうげんから さがす
//   odd   1人だけ ちがう うごき                                        mdl   もけいの ぶたい（むきが ちがう）
(function (root) {
  'use strict';
  const TAU = Math.PI * 2; let A = null, V = null;
  const KIND = {}, MOVE = {}, BK = { tlp: 1, dlt: 1 }; 'tlp hol dnc sit frz vcb sty dsh dlt who odd mdl'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.cf || (S.g.cf = { q: {}, nx: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]);
  const win = (S, fl, n, p, x) => { if (!fl || S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; h.nd = 1; };
  const nearOf = (S, ps, r, y) => { let b = -1, d = r; ps.forEach((p, k) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < (y || 2.8)) { d = l; b = k; } }); return b; };
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];
  function scan(L, m) { L.bodies.forEach(b => { if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; }); for (const k of ['tlp', 'dlt']) for (const i of m.k[k] || []) { const e = L.ents[i]; e.bs = L.bodies.map((b, n) => (b.mg && b.mg.k === k && b.mg.e === e.id ? n : -1)).filter(n => n >= 0); } }
  const grid = (e, x, z, y) => [e.o[0] + (x - (e.nx - 1) / 2) * e.c, e.o[1] + (y || 0), e.o[2] + (z - (e.nz - 1) / 2) * e.c];
  const cellOf = (e, p) => { const x = Math.round((p[0] - e.o[0]) / e.c + (e.nx - 1) / 2), z = Math.round((p[2] - e.o[2]) / e.c + (e.nz - 1) / 2); return x >= 0 && z >= 0 && x < e.nx && z < e.nz && Math.abs(p[1] - e.o[1]) < 2.6 ? [x, z] : null; };

  // ---------- 2つしか ともらない あかり ----------
  // e.pl [[x, z]] 台（0 はじめ・さいごが ゴール：いつも ある）, e.sw [{ a のって いる 台, l ともる 台, s 立つ 所 }], e.cap ともせる 数
  const tlQ = (m, i) => m.q[i] || (m.q[i] = { on: [] }), tlP = (e, n) => [e.o[0] + e.pl[n][0] * e.c, e.o[1], e.o[2] + e.pl[n][1] * e.c], tlS = (e, k) => { const p = tlP(e, e.sw[k].a), s = e.sw[k].s; return [p[0] + s[0], p[1], p[2] + s[1]]; };
  const tlUp = (e, on, n) => n === 0 || n === e.pl.length - 1 || on.indexOf(n) >= 0, tlGo = (e, on, l) => { const o = on.filter(v => v !== l).concat(l); while (o.length > (e.cap || 2)) o.shift(); return o; };
  const tlAdj = (e, a, b) => Math.abs(e.pl[a][0] - e.pl[b][0]) + Math.abs(e.pl[a][1] - e.pl[b][1]) === 1;
  function lampOn(S, m) { let done = 0; each(S, 'tlp', (i, e) => { if (done) return; const k = nearOf(S, e.sw.map((_, n) => tlS(e, n)), 1.5); if (k < 0 || !tlUp(e, tlQ(m, i).on, e.sw[k].a)) return; done = 1; const q = tlQ(m, i), l = e.sw[k].l, o = q.on; q.on = tlGo(e, o, l); say(S, 'lampon', tlP(e, l), l); const off = o.find(v => q.on.indexOf(v) < 0); if (off != null) say(S, 'lampoff', tlP(e, off), off); }); return done; }
  function lamps(S, m) { each(S, 'tlp', (i, e) => { if (S.flag[e.fl]) return; const g = tlP(e, e.pl.length - 1); if (S.h.on >= 0 && flat(S, g) < 2.4 && Math.abs(S.h.x[1] - g[1]) < 2) win(S, e.fl, 'lampok', g); }); }
  // さいたんの 手順：[['go', 台] / ['sw', スイッチ]]
  function tlPlan(e, a0, on0) { const G = e.pl.length - 1, Q = [[a0 || 0, on0 || [], []]], seen = new Set(); while (Q.length) { const [a, on, p] = Q.shift(); if (a === G) return p; const key = a + '|' + on.join(); if (seen.has(key)) continue; seen.add(key); e.sw.forEach((s, k) => { if (s.a !== a) return; const o = tlGo(e, on, s.l); if (tlUp(e, o, a)) Q.push([a, o, p.concat([['sw', k]])]); }); for (let b = 0; b <= G; b++) if (b !== a && tlAdj(e, a, b) && tlUp(e, on, b)) Q.push([b, on, p.concat([['go', b]])]); } return null; }

  // ---------- 穴の あいた かきわり ----------
  // e.rd [[ { c 列 0〜4, k 0 立ったまま 1 しゃがむ 2 とぶ, w ゆれる はば（列） } ]], e.v はやさ, e.L はじまる とおさ, e.gp 間
  const CW = 2.4, hlQ = (m, i, e) => m.q[i] || (m.q[i] = { k: 0, f: e.rd[0].map((_, n) => n), a: [], ps: 0, w: 1.2 }), hlC = (f, x, e) => (f.w ? V.clamp(f.c + f.w * A.sinD((e.L - x) * 0.42), 0, 4) : f.c), hlZ = (e, c) => e.o[2] + (c - 2) * CW;
  function flats(S, m) { const h = S.h; each(S, 'hol', (i, e) => { if (S.flag[e.fl]) return; const q = hlQ(m, i, e), y = h.x[1] - e.o[1], in0 = Math.abs(h.x[0] - e.o[0]) < e.hx + 0.4 && Math.abs(h.x[2] - e.o[2]) < e.hz + 0.4 && y > -0.5 && y < 5 && !h.dead, R = e.rd[q.k]; if (!in0) { if (q.a.length) { q.f = q.a.map(a => a.n).concat(q.f); q.a = []; } q.w = 1.2; return; } if (q.w > 0) { q.w -= A.DT; return; }
    if (q.f.length && (!q.a.length || q.a[q.a.length - 1].x < e.L - e.gp)) { q.a.push({ n: q.f.shift(), x: e.L }); say(S, 'holecome', [e.o[0] + e.L, e.o[1] + 2, e.o[2]]); }
    const hx = h.x[0] - e.o[0]; q.a = q.a.filter(a => { const o = a.x; a.x -= e.v * A.DT; if (o > hx && a.x <= hx) { const f = R[a.n], c = hlC(f, a.x, e), dz = Math.abs(h.x[2] - hlZ(e, c)), fit = dz < CW / 2 + 0.05 && (f.k === 1 ? h.cr > 0 && h.on >= 0 : f.k === 2 ? y > 1.12 : true); if (!fit) { say(S, 'holebonk', h.x, f.k); h.v = [-4.5, 5, 0]; air(h); h.nd = 0; q.f.push(a.n); return false; } q.ps++; say(S, 'holepass', h.x, q.ps); } return a.x > -e.hx - 2.5; });
    if (!q.f.length && !q.a.length) { q.k++; q.ps = 0; if (q.k >= e.rd.length) { q.k = e.rd.length - 1; win(S, e.fl, 'holeok', h.x); } else { q.f = e.rd[q.k].map((_, n) => n); q.w = 1.6; say(S, 'holeround', h.x, q.k); } } }); }

  // ---------- 光る 板の ダンス ----------
  // e.ph 曲ごとの もじ（0〜3 ふむ・a〜d その 板で スピン・. やすみ）, e.bt 1ぱくの びょう, e.R 板までの とおさ
  const DW = 0.27, dcQ = (m, i, e) => m.q[i] || (m.q[i] = { k: 0, t: -2.4, j: 0, hit: 0, ms: 0, sl: 1, g: 0, cb: 0 }), dcP = (e, d) => [e.o[0] + DX[d] * e.R, e.o[1], e.o[2] + DZ[d] * e.R], dcN = c => (c === '.' ? null : c >= 'a' ? { d: c.charCodeAt(0) - 97, s: 1 } : { d: +c, s: 0 }), dcT = (e, q, j) => j * e.bt * q.sl;
  function dance(S, m) { const h = S.h; each(S, 'dnc', (i, e) => { if (S.flag[e.fl]) return; const q = dcQ(m, i, e), P = e.ph[q.k], in0 = hy(h.x[0] - e.o[0], h.x[2] - e.o[2]) < e.R + 2.2 && Math.abs(h.x[1] - e.o[1]) < 4 && !h.dead; if (!in0) { if (q.t > -2) Object.assign(q, { t: -2.4, j: 0, hit: 0, ms: 0, g: 0, cb: 0 }); return; } const t0 = q.t; q.t += A.DT; const B = e.bt * q.sl, b0 = Math.floor(t0 / B), b1 = Math.floor(q.t / B); if (b1 > b0) say(S, 'dancetick', e.o, ((b1 % 4) + 4) % 4);
    if (q.j < P.length) { const n = dcN(P[q.j]), T = dcT(e, q, q.j); if (!n) { if (q.t > T) q.j++; } else { const p = dcP(e, n.d); if (!q.g && Math.abs(q.t - T) < DW && !n.s && h.on >= 0 && flat(S, p) < 1.3) { q.g = 1; q.hit++; q.cb++; say(S, 'dancehit', p, q.cb); } if (q.t > T + DW) { if (!q.g) { q.ms++; q.cb = 0; say(S, 'dancemiss', p); } q.g = 0; q.j++; } } return; }
    if (q.t < dcT(e, q, P.length) + 0.3) return; const all = q.hit + q.ms, ok = q.hit >= all * 0.7; Object.assign(q, { t: -2.4, j: 0, hit: 0, ms: 0, g: 0, cb: 0 }); if (!ok) { q.sl = Math.min(1.5, q.sl * 1.12); say(S, 'danceagain', e.o); return; } q.k++; if (q.k >= e.ph.length) { q.k = e.ph.length - 1; win(S, e.fl, 'danceok', e.o); } else say(S, 'dancephrase', e.o, q.k); }); }
  function twirl(S, m) { let done = 0; each(S, 'dnc', (i, e) => { if (done || S.flag[e.fl]) return; const q = m.q[i]; if (!q || q.j >= e.ph[q.k].length) return; const n = dcN(e.ph[q.k][q.j]); if (!n || !n.s || q.g || Math.abs(q.t - dcT(e, q, q.j)) > DW + 0.06) return; const p = dcP(e, n.d); if (flat(S, p) > 1.6) return; done = 1; q.g = 1; q.hit++; q.cb++; say(S, 'dancehit', p, q.cb); }); return done; }

  // ---------- おきゃくさんの 席 ----------
  // e.gs [{ w:[[ねがい, あいて]], tl せが 高い }]。x が 大きいほど まえの 列。f まえ b うしろ a はし n となり x となりは いや v まえに せの 高い 人が いない
  const seQ = (m, i, e) => m.q[i] || (m.q[i] = { at: e.gs.map(() => -1), h: -1 }), seP = (e, k) => grid(e, Math.floor(k / e.nz), k % e.nz), seL = (e, n) => [e.o[0] - (e.nx * e.c) / 2 - 2.6, e.o[1], e.o[2] + (n - (e.gs.length - 1) / 2) * 2.3];
  function seOk(e, at, n, w) { const s = at[n]; if (s < 0) return null; const x = Math.floor(s / e.nz), z = s % e.nz, o = w[1] == null ? -1 : at[w[1]], ox = Math.floor(o / e.nz), oz = o % e.nz; switch (w[0]) { case 'f': return x === e.nx - 1; case 'b': return x === 0; case 'a': return z === 0 || z === e.nz - 1; case 'n': return o < 0 ? null : ox === x && Math.abs(oz - z) === 1; case 'x': return o < 0 ? null : !(Math.abs(ox - x) <= 1 && Math.abs(oz - z) <= 1); case 'v': return !e.gs.some((g, j) => g.tl && j !== n && at[j] >= 0 && at[j] % e.nz === z && Math.floor(at[j] / e.nz) > x); default: return true; } }
  const seAll = (e, at) => at.every((s, n) => s >= 0 && e.gs[n].w.every(w => seOk(e, at, n, w)));
  function sePlan(e, max) { const N = e.nx * e.nz, out = [], at = e.gs.map(() => -1), go = n => { if (out.length >= (max || 99)) return; if (n === at.length) { if (seAll(e, at)) out.push(at.slice()); return; } for (let s = 0; s < N; s++) { if (at.indexOf(s) >= 0) continue; at[n] = s; go(n + 1); at[n] = -1; } }; go(0); return out; }
  function usher(S, m) { let done = 0; each(S, 'sit', (i, e) => { if (done || S.flag[e.fl]) return; const q = seQ(m, i, e), N = e.nx * e.nz, s = nearOf(S, Array.from({ length: N }, (_, k) => seP(e, k)), 1.25); if (s >= 0) { const g = q.at.indexOf(s); done = 1; if (q.h < 0 && g < 0) { done = 0; return; } const u = q.h; q.h = g; if (g >= 0) q.at[g] = -1; if (u >= 0) { q.at[u] = s; if (seAll(e, q.at)) { win(S, e.fl, 'seatok', seP(e, s)); return; } say(S, 'seatput', seP(e, s), e.gs[u].w.every(w => seOk(e, q.at, u, w) !== false) ? 1 : 0); } else say(S, 'seatlift', seP(e, s), g); return; }
    const l = nearOf(S, e.gs.map((_, n) => seL(e, n)), 1.3); if (l < 0) return; done = 1; if (q.h >= 0) { say(S, 'seatback', seL(e, l)); q.h = -1; return; } if (q.at[l] < 0) { q.h = l; say(S, 'seatlift', seL(e, l), l); } }); return done; }

  // ---------- ふりむく ひょうろんか ----------
  // e.pt [うたう びょう, 見る びょう, …], e.ln もどされる 線の x, e.bl うごく ゆか [{ a, b, v }], e.fl2 かくれられる ついたて [{ x, z, w }]。x は 0〜e.len
  const FT = 0.7, fzQ = (m, i) => m.q[i] || (m.q[i] = { t: 0, st: 0, n: 0, l: 0, c: 0 });
  const fzHid = (e, x, z) => (e.fs || []).some(f => f.x - x > 0 && f.x - x < 1.9 && Math.abs(z - f.z) < f.w);
  function critic(S, m) { const h = S.h; each(S, 'frz', (i, e) => { if (S.flag[e.fl]) return; const q = fzQ(m, i), x = h.x[0] - e.o[0], z = h.x[2] - e.o[2], in0 = x > -3 && x < e.len + 3 && Math.abs(z) < e.hz + 0.5 && Math.abs(h.x[1] - e.o[1]) < 5 && !h.dead; if (!in0) { q.t = 0; q.st = 0; return; } q.t += A.DT; const P = e.pt, g = P[(q.n * 2) % P.length], w = P[(q.n * 2 + 1) % P.length];
    if (q.st === 0 && q.t > g) { q.st = 1; q.t = 0; say(S, 'criticturn', [e.o[0] + e.len, e.o[1] + 2, e.o[2]]); } else if (q.st === 1 && q.t > FT) { q.st = 2; q.t = 0; q.c = 0; say(S, 'criticlook', [e.o[0] + e.len, e.o[1] + 2, e.o[2]]); } else if (q.st === 2 && q.t > w) { q.st = 0; q.t = 0; q.n++; say(S, 'criticaway', [e.o[0] + e.len, e.o[1] + 2, e.o[2]]); }
    let bv = 0; if (h.on >= 0) for (const b of e.bl || []) if (x > b.a && x < b.b) bv = b.v; if (bv) h.x = [h.x[0], h.x[1], V.clamp(h.x[2] + bv * A.DT, e.o[2] - e.hz + 0.4, e.o[2] + e.hz - 0.4)];
    e.ln.forEach((l, k) => { if (x > l && k > q.l) { q.l = k; say(S, 'criticline', h.x, k); } }); if (q.st === 2 && q.t > 0.12 && x > e.ln[0] && (h.on < 0 || hy(h.v[0], h.v[2]) > 2.3 /* ゆびの ふるえは みのがす */ || bv) && !fzHid(e, x, z)) { say(S, 'criticout', h.x); h.x = [e.o[0] + e.ln[q.l] - 0.9, h.x[1] - (h.on < 0 ? 0 : 0), h.x[2]]; h.v = [0, 0, 0]; q.t = 0.12; q.c++; return; }
    if (x > e.len - 2.4 && Math.abs(z) < 2.6 && h.on >= 0) win(S, e.fl, 'criticok', h.x); }); }

  // ---------- きえる 箱 ----------
  // e.is [[x, z, r]] 島, e.cb [{ i 島, d むき 0〜7, a A の ときの さき, b B の ときの さき }], e.lv レバーの ある 島, e.gl ゴールの 島
  const mcQ = (m, i) => m.q[i] || (m.q[i] = { m: 0, cd: 0, ls: -1 }), mcD = d => [A.cosD(d * TAU / 8), A.sinD(d * TAU / 8)], mcI = (e, k) => [e.o[0] + e.is[k][0], e.o[1], e.o[2] + e.is[k][1]], mcP = (e, k, r) => { const c = e.cb[k], p = mcI(e, c.i), v = mcD(c.d), R = e.is[c.i][2] - (r == null ? 0.8 : r); return [p[0] + v[0] * R, p[1], p[2] + v[1] * R]; };
  const mcTo = (e, q, k) => (q.m ? e.cb[k].b : e.cb[k].a);
  function vanish(S, m) { const h = S.h; each(S, 'vcb', (i, e) => { const q = mcQ(m, i); if (q.cd > 0) q.cd -= A.DT; if (h.dead || Math.abs(h.x[1] - e.o[1]) > 3) return; let k = -1; e.cb.forEach((_, n) => { if (flat(S, mcP(e, n)) < 0.95) k = n; }); if (k < 0) q.ls = -1; if (k >= 0 && k !== q.ls && q.cd <= 0) { const j = mcTo(e, q, k); if (j < 0) { q.ls = k; say(S, 'cabshut', mcP(e, k)); return; } const p = mcP(e, j, 2.3), v = mcD(e.cb[j].d); say(S, 'cabgone', h.x); h.x = [p[0], e.o[1] + (h.x[1] - e.o[1]), p[2]]; h.v = [0, 0, 0]; h.fw = [-v[0], 0, -v[1]]; q.cd = 0.7; q.ls = -1; say(S, 'cabcome', h.x); } if (!S.flag[e.fl] && h.on >= 0 && flat(S, mcI(e, e.gl)) < 1.5) win(S, e.fl, 'cabok', h.x); }); }
  function lever(S, m) { let done = 0; each(S, 'vcb', (i, e) => { if (done) return; const k = nearOf(S, e.lv.map(l => mcI(e, l)), 1.8); if (k < 0) return; done = 1; const q = mcQ(m, i); q.m = 1 - q.m; say(S, 'cablever', mcI(e, e.lv[k]), q.m); }); return done; }
  function mcPlan(e, a, m0) { const Q = [[a, m0, []]], seen = new Set(); while (Q.length) { const [s, d, p] = Q.shift(); if (s === e.gl) return p; const key = s + '/' + d; if (seen.has(key)) continue; seen.add(key); if (e.lv.indexOf(s) >= 0) Q.push([s, 1 - d, p.concat([['lv', s]])]); e.cb.forEach((c, k) => { if (c.i !== s) return; const j = d ? c.b : c.a; if (j >= 0) Q.push([e.cb[j].i, d, p.concat([['cb', k]])]); }); } return null; }

  // ---------- ものがたりの 絵ならべ ----------
  // e.a0 はじめの ならび（カードの 番号）, e.st [ものがたり], e.ln 1つの ながさ, e.cap かえられる 数。カード c = ものがたり × ln + 何番目。0番目は とめて ある
  const syQ = (m, i, e) => m.q[i] || (m.q[i] = { a: e.a0.slice(), s: -1, n: 0, w: 0 }), syP = (e, k) => [e.o[0] + (Math.floor(k / e.ln) - (e.st.length - 1) / 2) * 5.2, e.o[1], e.o[2] + (k % e.ln - (e.ln - 1) / 2) * 2.7], syPin = (e, k) => k % e.ln === 0;
  function sySwaps(a) { const b = a.slice(); let n = 0; for (let k = 0; k < b.length; k++) while (b[k] !== k) { const j = b[k]; b[k] = b[j]; b[j] = j; n++; } return n; }
  function card(S, m) { let done = 0; each(S, 'sty', (i, e) => { if (done || S.flag[e.fl]) return; const q = syQ(m, i, e), k = nearOf(S, e.a0.map((_, n) => syP(e, n)), 1.4); if (k < 0) return; done = 1; if (q.w > 0) return; const p = syP(e, k); if (syPin(e, k)) { say(S, 'storypin', p); return; } if (q.s < 0) { q.s = k; say(S, 'storypick', p); return; } if (q.s === k) { q.s = -1; say(S, 'storyoff', p); return; } const c = q.a[k]; q.a[k] = q.a[q.s]; q.a[q.s] = c; q.s = -1; q.n++; if (q.a.every((v, n) => v === n)) { win(S, e.fl, 'storyok', p); return; } say(S, 'storyswap', p, e.cap - q.n); if (q.n >= e.cap) q.w = 1.4; }); return done; }
  function pages(S, m) { each(S, 'sty', (i, e) => { const q = m.q[i]; if (!q || !(q.w > 0) || S.flag[e.fl]) return; q.w -= A.DT; if (q.w <= 0) { m.q[i] = null; say(S, 'storyreset', e.o); } }); }

  // ---------- 皿まわし ----------
  // e.pp [[x, z, T とまるまでの びょう]], e.nd ぜんぶ まわって いる びょう
  const ptQ = (m, i, e) => m.q[i] || (m.q[i] = { w: e.pp.map(() => 0), g: 0, go: 0 }), ptP = (e, k) => [e.o[0] + e.pp[k][0], e.o[1], e.o[2] + e.pp[k][1]];
  function plates(S, m) { each(S, 'dsh', (i, e) => { if (S.flag[e.fl]) return; const q = ptQ(m, i, e); q.w.forEach((w, k) => { if (w <= 0) return; q.w[k] = w - A.DT / e.pp[k][2]; if (q.w[k] <= 0) { q.w[k] = 0; q.g = Math.max(0, q.g - 3); say(S, 'platefall', ptP(e, k)); } else if (w > 0.3 && q.w[k] <= 0.3) say(S, 'platewob', ptP(e, k)); }); if (q.w.every(w => w > 0)) { const o = Math.floor(q.g); q.g += A.DT; if (Math.floor(q.g) > o) say(S, 'platetick', e.o, Math.floor(q.g)); if (q.g >= e.nd) win(S, e.fl, 'plateok', S.h.x); } }); }
  function whirl(S, m) { let done = 0; each(S, 'dsh', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.pp.map((_, n) => ptP(e, n)), 1.9); if (k < 0) return; done = 1; const q = ptQ(m, i, e); q.w[k] = 1; say(S, 'platespin', ptP(e, k), q.w.filter(w => w > 0).length); }); return done; }

  // ---------- ミラーボールの 光の つぶ ----------
  // e.rg [{ r, w はやさ（ラジアン）, n 数, ph }]
  const dlP = (e, r, n, t) => { const g = e.rg[r], a = (g.ph || 0) + TAU * n / g.n + g.w * t; return [e.o[0] + A.cosD(a) * g.r, e.o[1] + (g.y || 0), e.o[2] + A.sinD(a) * g.r]; };

  // ---------- しょうげんから さがす ----------
  // e.rd [{ a:[[ぼうし 0〜2, 服の 色 0〜2, もちもの 0〜2]], c:[[どれ 0〜2, 何, ちがう]], g }]
  const whQ = (m, i) => m.q[i] || (m.q[i] = { r: 0, no: [] }), whP = (e, n, k) => [e.o[0] + (Math.floor(k / 4) - (n > 4 ? 0.5 : 0)) * 4.4, e.o[1], e.o[2] + (k % 4 - 1.5) * 3.2], whFit = (r, k) => r.c.every(c => (r.a[k][c[0]] === c[1]) !== !!c[2]);
  function point(S, m) { let done = 0; each(S, 'who', (i, e) => { if (done || S.flag[e.fl]) return; const q = whQ(m, i), r = e.rd[q.r], k = nearOf(S, r.a.map((_, n) => whP(e, r.a.length, n)), 1.8); if (k < 0 || q.no.indexOf(k) >= 0) return; done = 1; const p = whP(e, r.a.length, k); if (k === r.g) { if (q.r === e.rd.length - 1) { win(S, e.fl, 'whook', p); return; } q.r++; q.no = []; say(S, 'whoyes', p, q.r); } else { q.no.push(k); say(S, 'whono', p); } }); return done; }

  // ---------- 1人だけ ちがう うごき ----------
  // e.rd [{ nx, nz, g だれ, k ちがいかた }]。まちがえると べつの 人に かわる
  const odQ = (m, i, e) => m.q[i] || (m.q[i] = { r: 0, g: e.rd[0].g }), odP = (e, r, k) => [e.o[0] + (Math.floor(k / r.nz) - (r.nx - 1) / 2) * 3.0, e.o[1], e.o[2] + (k % r.nz - (r.nz - 1) / 2) * 3.0];
  function spotOdd(S, m) { let done = 0; each(S, 'odd', (i, e) => { if (done || S.flag[e.fl]) return; const q = odQ(m, i, e), r = e.rd[q.r], N = r.nx * r.nz, k = nearOf(S, Array.from({ length: N }, (_, n) => odP(e, r, n)), 1.7); if (k < 0) return; done = 1; const p = odP(e, r, k); if (k === q.g) { if (q.r === e.rd.length - 1) { win(S, e.fl, 'oddok', p); return; } q.r++; q.g = e.rd[q.r].g; say(S, 'oddyes', p, q.r); } else { q.g = (q.g + Math.floor(N / 2) + 1) % N; say(S, 'oddno', p); } }); return done; }

  // ---------- もけいの ぶたい ----------
  // e.lm 目じるし [[x, z, 形]], e.rd [{ g:[x, z], t もけいの むき 0〜3 }], e.mp もけいの 場所
  const mdQ = (m, i) => m.q[i] || (m.q[i] = { r: 0, no: [] }), mdRot = (x, z, t) => { let a = x, b = z; for (let k = 0; k < t; k++) { const c = a; a = -b; b = c; } return [a, b]; };
  function trap(S, m) { let done = 0; each(S, 'mdl', (i, e) => { if (done || S.flag[e.fl]) return; const c = cellOf(e, S.h.x); if (!c) return; const q = mdQ(m, i), r = e.rd[q.r], k = c.join(), p = grid(e, c[0], c[1], 0.4); if (e.lm.some(l => l[0] === c[0] && l[1] === c[1]) || q.no.indexOf(k) >= 0) return; done = 1; if (c[0] === r.g[0] && c[1] === r.g[1]) { if (q.r === e.rd.length - 1) { q.no = [k]; win(S, e.fl, 'modelok', p); return; } q.r++; q.no = []; say(S, 'modelyes', p, q.r); } else { q.no.push(k); if (q.no.length > 6) q.no.shift(); say(S, 'modelno', p); } }); return done; }

  // ---------- 体の 場所・スピン・まいコマ ----------
  function xf(S, b, f) { const g = b.mg; if (g.k === 'dlt') return { p: dlP(S.L.ents[g.ei], g.r, g.n, S.t + A.DT), R: f.R }; return f; }
  function values() {}
  function hidden(S, b) { const g = b.mg; if (!g || g.k !== 'tlp' || !S.g) return false; const e = S.L.ents[g.ei]; return !tlUp(e, tlQ(M(S), g.ei).on, g.n); }
  function spinStart(S) { const m = M(S), K = S.L.gm.k; if (m.nx > S.t) return; m.nx = S.t + 0.25; if (K.dnc && twirl(S, m)) return; if (K.tlp && lampOn(S, m)) return; if (K.sit && usher(S, m)) return; if (K.vcb && lever(S, m)) return; if (K.sty && card(S, m)) return; if (K.dsh && whirl(S, m)) return; if (K.who && point(S, m)) return; if (K.odd && spotOdd(S, m)) return; if (K.mdl) trap(S, m); }
  function pound() {}
  function step(S) { const m = M(S), K = S.L.gm.k; if (K.tlp) lamps(S, m); if (K.hol) flats(S, m); if (K.dnc) dance(S, m); if (K.frz) critic(S, m); if (K.vcb) vanish(S, m); if (K.sty) pages(S, m); if (K.dsh) plates(S, m); }
  const pos = () => null;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, DX, DZ, hy, grid, cellOf, tlQ, tlP, tlS, tlUp, tlGo, tlAdj, tlPlan, CW, hlQ, hlC, hlZ, DW, dcQ, dcP, dcN, dcT, seQ, seP, seL, seOk, seAll, sePlan, FT, fzQ, fzHid, mcQ, mcD, mcI, mcP, mcTo, mcPlan, syQ, syP, syPin, sySwaps, ptQ, ptP, dlP, whQ, whP, whFit, odQ, odP, mdQ, mdRot };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyStagecraft = api;
})(typeof window !== 'undefined' ? window : globalThis);
