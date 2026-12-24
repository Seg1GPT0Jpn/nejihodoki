// ぐるぐる星わたり：歯車と ぜんまいの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyGear
// ---------------------------------------------------------------------------------
// テーマは「自分も 部品の 1つ」。覚えている ことは S.g.gr（M(S)）。どれにも 時間せいげんは ない。
//   msh   歯車の 台（軸 ax と 出口 out）・gpc もち運ぶ 歯車（ふれると もつ。軸の そばで スピン：はめる・はずす。ドスン：台へ もどす）
//   cap   ぜんまいの じく（まわりを 走ると まける。とまると すこしずつ ほどける）
//   tbl   かたむく 台と 玉（立った 方へ かたむく）
//   grd   ねずみの 庭（そばで スピン：むいた 方へ まがる。やじるしの 板は ドスンで まわる）
//   clk   大とけい（長い 針を おして 時こくを あわせる）
//   hgl   砂時計の レバー（スピンで 上と 下が 入れかわる）・gkey かぎ
//   plk   つながった ピストン（かた方を ドスンすると、すこし あとに もう かた方が とびだす）
//   prt   ながれてくる 部品・frm くみたて台・pnt いろの きり
//   lok   かぎの 山（ドスンで さがり、となりが あがる）
//   prg   めいれいで うごく 人形（板を ドスンで めいれいを かえ、レバーで スタート）
//   bal   おもりの つるべ（ドスンで おもりを おとすと、自分の 側が 上がる）・brs もどす レバー
//   gst   歯車おき場・trp 床の 軸（ガーディアンを ひっかける）
//   wlk   大きな からくり（左右の 足ぶみ板を かわるがわる ドスンで 前へ。おなじ 足を つづけると その むきへ まがる）
//   pnd   ふりこ（その 場所の 重力の むきを 見せる。うごきは ゾーンの rot と おなじ）
//   体（bodies）の mg：cog / lft / tbl / hsand / pst / psl / pin / pan / rim / rtt / wlk
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const UP = [0, 1, 0], TAU = Math.PI * 2, SZ = [0, 1.6, 2.4, 3.2], TN = [0, 8, 12, 16];
  const KIND = {}, MOVE = { gpc: 1, prt: 1 }, BK = {}; 'msh gpc cap tbl grd clk hgl gkey plk prt frm pnt lok prg bal brs gst trp wlk pnd'.split(' ').forEach(k => { KIND[k] = 1; }); 'cog lft tbl hsand pst psl pin pan rim rtt wlk'.split(' ').forEach(k => { BK[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.gr || (S.g.gr = { gp: {}, cg: -1, gc: 0, ms: {}, cw: {}, cl: {}, tt: {}, gd: {}, ck: {}, hg: {}, pk: {}, pt: {}, cp: -1, fr: {}, lk: {}, pr: {}, bl: {}, wk: {}, bc: 0, tr: {}, tn: 0, nx: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const dist = (S, i) => (S.ep[i] ? V.len(V.sub(S.ep[i], S.h.x)) : 1e9), hy = (a, b) => V.len([a, 0, b]);
  const near1 = (S, k, r) => { let b = -1, d = r; each(S, k, i => { const l = dist(S, i); if (l < d) { d = l; b = i; } }); return b; };
  const win = (S, fl, n, p) => { if (S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; };
  const hopUp = (h, v) => { const u = h.up; h.v = V.add(V.sub(h.v, V.mul(u, V.dot(h.v, u))), V.mul(u, v)); air(h); };
  const ang2 = (dx, dz) => { const d = hy(dx, dz) || 1, a = A.acosD(V.clamp(dx / d, -1, 1)); return dz > 0 ? -a : a; }; // V.axM(UP) の むき
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; // むき 0:右 1:手まえ 2:左 3:おく
  function scan(L, m) {
    for (const i of m.k.msh || []) { const e = L.ents[i]; e.nb = e.gx.map((a, x) => e.gx.map((b, y) => (x === y ? null : { d: hy(b.p[0] - a.p[0], b.p[1] - a.p[1]), f: ang2(b.p[0] - a.p[0], b.p[1] - a.p[1]) }))); e.pc = (m.k.gpc || []).filter(j => L.ents[j].msh === e.id); }
    for (const i of m.k.gpc || []) L.ents[i].mi = L.eidx[L.ents[i].msh]; for (const i of m.k.frm || []) L.ents[i].pc = (m.k.prt || []).filter(j => L.ents[j].frm === L.ents[i].id);
    for (const i of m.k.cap || []) { const e = L.ents[i]; if (e.path) { let s = 0; e.ps = [0]; for (let k = 1; k < e.path.length; k++) { s += V.len(V.sub(e.path[k], e.path[k - 1])); e.ps.push(s); } } }
    m.psb = []; L.bodies.forEach((b, i) => { if (b.mg && (b.mg.k === 'pst' || b.mg.k === 'psl')) m.psb.push(i); if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; });
  }

  // ---------- 歯車の つながり ----------
  const gz = (S, e, q, a) => e.gx[a].fix || (q.at[a] >= 0 ? S.L.ents[q.at[a]].sz : 0);
  function meshStep(S, m, i, e) {
    let q = m.ms[i]; if (!q) q = m.ms[i] = { at: e.gx.map(() => -1), th: 0, an: e.gx.map(() => 0), sg: e.gx.map(() => 0), jam: 0, t: 0, r: 0 }; const n = e.gx.length, sz = e.gx.map((a, k) => gz(S, e, q, k)), D = A.DT; q.sg = e.gx.map(() => 0); q.jam = 0;
    const d0 = e.gx.findIndex(a => a.drv); const Q = [d0]; q.sg[d0] = e.gx[d0].drv; for (let k = 0; k < Q.length; k++) { const a = Q[k]; for (let b = 0; b < n; b++) { if (b === a || !sz[b] || Math.abs(e.nb[a][b].d - SZ[sz[a]] - SZ[sz[b]]) > 0.2) continue; if (!q.sg[b]) { q.sg[b] = -q.sg[a]; Q.push(b); q.pa = q.pa || {}; q.pa[b] = a; } else if (q.sg[b] === q.sg[a]) q.jam = 1; } }
    if (!q.jam) { q.th += (e.v || 1.7) / SZ[sz[d0]] * e.gx[d0].drv * D; q.an[d0] = q.th; for (const b of Q.slice(1)) { const a = q.pa[b], f = e.nb[a][b].f; q.an[b] = f + Math.PI + (Math.PI - (q.an[a] - f) * TN[sz[a]]) / TN[sz[b]]; } }
    if (S.flag[e.fl]) return; const s = q.jam ? 0 : q.sg[e.out]; if (s === e.dir) { q.t += D; if (q.t > 0.5) win(S, e.fl, 'gearok', axP(S, e, i, e.out)); } else q.t = 0; const r = q.jam ? 9 : s === -e.dir ? 1 : 0; if (r !== q.r) { q.r = r; if (r) say(S, r === 9 ? 'gearjam' : 'gearrev', axP(S, e, i, e.out)); }
  }
  const axP = (S, e, i, a) => A.bodyAt(S, e.bi, [e.gx[a].p[0], e.l[1], e.gx[a].p[1]]);
  // いちばん 近い からの 軸／はずせる 歯車
  function axNear(S, i, e, r) { let b = -1, d = r; for (let a = 0; a < e.gx.length; a++) { if (e.gx[a].fix) continue; const p = axP(S, e, i, a), l = hy(p[0] - S.h.x[0], p[2] - S.h.x[2]); if (l < d && Math.abs(p[1] - S.h.x[1]) < 3.4) { d = l; b = a; } } return b; }

  // ---------- 道の 上の いち ----------
  function along(e, s) { const P = e.path, q = e.ps; s = V.clamp(s, 0, q[q.length - 1]); let k = 0; while (k < q.length - 2 && s > q[k + 1]) k++; const f = (s - q[k]) / (q[k + 1] - q[k]); return V.add(P[k], V.mul(V.sub(P[k + 1], P[k]), f)); }
  const pstH = (b, t) => { const g = b.mg, x = ((t / g.T + (g.o || 0)) % 1 + 1) % 1 * g.T, u = 0.22, h = g.hold || 1.1; return x < u ? x / u : x < u + h ? 1 : x < u + h + 0.7 ? 1 - (x - u - h) / 0.7 : 0; }; // 0〜1
  const pstW = (b, t) => { const g = b.mg, x = ((t / g.T + (g.o || 0)) % 1 + 1) % 1 * g.T; return g.T - x; }; // つぎに とびだすまで
  const slH = (m, b) => { const q = m.pk[b.mg.ei]; return q ? q.y[b.mg.s] : b.mg.up ? 1 : 0; };
  const hidden = (S, b) => { const g = b.mg, m = S.g && S.g.gr; if (g.k === 'cog') { const e = S.L.ents[g.ei], q = m && m.ms[g.ei]; return (e.gx[g.a].fix || 0) !== g.sz && !(q && gz(S, e, q, g.a) === g.sz); } return false; };
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.gr; if (g.k === 'rim') return { p: f.p, R: V.mulM(V.axM([0, 0, 1], S.t * g.w), f.R) }; if (g.k === 'rtt') { const a = g.a + S.t * g.w; return { p: [g.c[0] + g.r * A.cosD(a), g.c[1] + g.r * A.sinD(a), f.p[2]], R: V.axM([0, 0, 1], a) }; }
    if (g.k === 'pst') return { p: V.add(f.p, V.mul(g.d, pstH(b, S.t))), R: f.R }; if (!m) return f; const i = g.ei, e = S.L.ents[i];
    if (g.k === 'cog') { const q = m.ms[i]; return q ? { p: f.p, R: V.axM(UP, q.an[g.a] % TAU) } : f; }
    if (g.k === 'lft') { const w = m.cw[i] ? m.cw[i].w : 0; if (e.path) return { p: V.add(f.p, along(e, (w - (e.min || 0)) * e.per)), R: f.R }; const k = V.clamp(w - (g.o || 0), 0, g.n || e.max); return { p: V.add(f.p, V.mul(g.d, k)), R: f.R }; }
    if (g.k === 'tbl') { const q = m.tt[i]; if (!q) return f; const l = hy(q.ax, q.az); return l < 1e-5 ? f : { p: f.p, R: V.axM([q.az / l, 0, -q.ax / l], l) }; }
    if (g.k === 'hsand') { const q = m.hg[i], a = q ? q.a : e.a0 || 0, k = g.s > 0 ? a : 1 - a; return { p: V.add(f.p, [0, g.s * k * e.H, 0]), R: f.R }; }
    if (g.k === 'wlk') { const q = m.wk[i]; return q ? { p: [q.sx, f.p[1] + q.y, q.sz], R: V.axM(UP, -q.sa) } : f; }
    if (g.k === 'psl') return { p: V.add(f.p, V.mul(g.d, slH(m, b))), R: f.R };
    if (g.k === 'pin') { const q = m.lk[i]; return { p: V.add(f.p, [0, (q ? q.a[g.n] : e.st[g.n]) * e.u, 0]), R: f.R }; }
    const q = m.bl[i]; return { p: V.add(f.p, [0, q ? q.y[g.n] : 0, 0]), R: f.R };
  }
  const ap = (v, t, s) => (Math.abs(t - v) <= s ? t : v + Math.sign(t - v) * s);
  function values(S) {
    const m = M(S), D = A.DT, K = S.L.gm.k, h = S.h, E = S.L.ents;
    for (const i of K.msh || []) meshStep(S, m, i, E[i]);
    for (const i of K.cap || []) winder(S, m, i, E[i]);
    for (const i of K.tbl || []) table(S, m, i, E[i]);
    for (const i of K.hgl || []) { const e = E[i]; if (e.of) continue; const q = m.hg[i] || (m.hg[i] = { a: e.a0 || 0, up: 1 }); if (!q.go) { if (h.on < 0 || V.len(V.sub(h.x, e.c)) > e.R + e.HH) continue; q.go = 1; } /* 着くまで さらさら しない */ q.a = V.clamp(q.a + q.up * D / e.T, 0, 1); }
    for (const i of K.plk || []) { const e = E[i], q = m.pk[i] || (m.pk[i] = { s: e.s0 || 0, y: e.s0 ? [0, 1] : [1, 0], t: 0, n: e.s0 || 0 }); if (q.t > 0) { q.t -= D; if (q.t <= 0) { q.s = q.n; const b = S.L.idx[e.b[q.s]]; say(S, 'pstup', S.xf[b].p); if (h.on === b) { q.fly = 1; } } } for (let s = 0; s < 2; s++) q.y[s] = ap(q.y[s], q.s === s ? 1 : 0, (q.s === s ? 5 : 3) * D); }
    for (const i of K.wlk || []) walker(S, m, i, E[i]);
    for (const i of K.lok || []) { const e = E[i], q = m.lk[i] || (m.lk[i] = { l: e.st.slice(), a: e.st.slice() }); for (let k = 0; k < q.l.length; k++) q.a[k] = ap(q.a[k], q.l[k], 3 * D); }
    for (const i of K.bal || []) { const e = E[i], q = m.bl[i] || (m.bl[i] = { n: e.n0.slice(), y: e.n0.map(() => 0) }), av = q.n.reduce((a, b) => a + b, 0) / q.n.length; for (let k = 0; k < q.n.length; k++) q.y[k] = ap(q.y[k], (av - q.n[k]) * e.u, 2.6 * D); }
  }
  // ---------- まく ----------
  function winder(S, m, i, e) {
    const D = A.DT, h = S.h, q = m.cw[i] || (m.cw[i] = { w: e.w0 || 0, p: null, on: 0, n: 0 }), c = S.xf[e.bi].p, x = h.x[0] - c[0] - e.l[0], z = h.x[2] - c[2] - e.l[2], r = hy(x, z); let dw = 0; const at = h.on === e.bi && !h.lau && r > 0.5 && r < (e.rad || 3.6);
    if (at && q.p) { const cr = q.p[0] * z - q.p[1] * x, d = r * hy(q.p[0], q.p[1]); dw = V.clamp(cr / d, -0.3, 0.3) / TAU; } q.p = at ? [x, z] : null; q.on = at ? 1 : 0; const w0 = q.w; if (Math.abs(dw) > 0.0012) q.w += dw * (e.gain || 1); else q.w = e.w0 != null && !e.back ? q.w : ap(q.w, e.home || 0, (e.back || 0.3) * D); q.w = V.clamp(q.w, e.min || 0, e.max);
    q.v = (q.w - w0) / D; const n = Math.floor(q.w * 4); if (n !== q.n) { if (Math.abs(dw) > 0.0012) say(S, 'tick', S.ep[i] || h.x, n); q.n = n; } if (q.w >= e.max && w0 < e.max) say(S, 'woundup', S.ep[i] || h.x);
  }
  // ---------- 大きな からくり ----------
  const ST = 2.7, WT = 0.55, head = (dx, dz) => -ang2(dx, dz), wq = (e, m, i) => m.wk[i] || (m.wk[i] = { x: e.at[0], z: e.at[1], a: e.a0 || 0, sx: e.at[0], sz: e.at[1], sa: e.a0 || 0, ox: 0, oz: 0, oa: 0, t: 0, y: 0, last: 0 });
  function walker(S, m, i, e) { const q = wq(e, m, i), D = A.DT; if (q.t > 0) { q.t = Math.max(0, q.t - D); const k = 1 - q.t / WT, s = k * k * (3 - 2 * k); q.sx = q.ox + (q.x - q.ox) * s; q.sz = q.oz + (q.z - q.oz) * s; q.sa = q.oa + (q.a - q.oa) * s; q.y = 0.5 * A.sinD(Math.PI * k); if (q.t === 0) { q.y = 0; say(S, 'giantstep', [q.x, S.xf[S.L.idx[e.body]].p[1], q.z]); if (!S.flag[e.fl] && hy(q.x - e.goal[0], q.z - e.goal[1]) < e.goal[2]) win(S, e.fl, 'giantok', S.h.x); } } }
  const pedal = (S, e, i, s) => { const b = S.xf[S.L.idx[e.body]], l = [0.3, e.top || 1, 1.9 * s]; return V.add(b.p, V.mv(b.R, l)); };
  function stomp(S, m, i) { const e = S.L.ents[i], q = wq(e, m, i), h = S.h; if (q.t > 0 || S.flag[e.fl]) return; const a = V.len(V.sub(pedal(S, e, i, 1), h.x)), b = V.len(V.sub(pedal(S, e, i, -1), h.x)), s = a < b ? 1 : -1; if (Math.min(a, b) > 1.7) return; q.ox = q.x; q.oz = q.z; q.oa = q.a;
    if (q.last === s) { q.a += s * Math.PI / 6; q.t = WT; say(S, 'giantturn', h.x, s); return; } const x = q.x + A.cosD(q.a) * ST, z = q.z + A.sinD(q.a) * ST; q.last = s; if ((e.rk || []).some(r => hy(x - r[0], z - r[1]) < r[2] + (e.R || 3.4)) || (e.box && (x < e.box[0] || x > e.box[1] || z < e.box[2] || z > e.box[3]))) { say(S, 'giantbump', h.x); q.t = WT * 0.6; return; } q.x = x; q.z = z; q.t = WT; say(S, 'giantgo', h.x, s); }
  // ---------- かたむく 台 ----------
  const TM = 0.2, MR = 0.45;
  function table(S, m, i, e) {
    const D = A.DT, h = S.h, b = S.L.idx[e.body], q = m.tt[i] || (m.tt[i] = { ax: 0, az: 0, b: e.balls.map(p => ({ x: p[0], z: p[1], vx: 0, vz: 0, in: 0, w: 0 })) }), c = S.xf[b].p, on = h.on === b && !h.lau; let tx = 0, tz = 0; if (on) { tx = V.clamp((h.x[0] - c[0]) / e.h[0], -1, 1) * TM; tz = V.clamp((h.x[2] - c[2]) / e.h[1], -1, 1) * TM; } q.ax = ap(q.ax, tx, 0.5 * D); q.az = ap(q.az, tz, 0.5 * D); if (S.flag[e.fl]) return;
    q.b.forEach((o, k) => { if (o.in) return; if (o.w > 0) { o.w -= D; return; } if (!on && hy(o.vx, o.vz) < 0.01 && hy(q.ax, q.az) < 0.01) return; const f = 1 - 0.55 * D; o.vx = (o.vx + 21 * q.ax * D) * f; o.vz = (o.vz + 21 * q.az * D) * f; o.x += o.vx * D; o.z += o.vz * D;
      const W = e.h[0] - MR - 0.15, H = e.h[1] - MR - 0.15; if (Math.abs(o.x) > W) { o.x = V.clamp(o.x, -W, W); o.vx *= -0.3; } if (Math.abs(o.z) > H) { o.z = V.clamp(o.z, -H, H); o.vz *= -0.3; }
      for (const w of e.walls || []) { const dx = o.x - w[0], dz = o.z - w[1], nx = V.clamp(dx, -w[2], w[2]), nz = V.clamp(dz, -w[3], w[3]), ex = dx - nx, ez = dz - nz, d = hy(ex, ez); if (d >= MR) continue; if (d < 1e-6) { o.x += dx > 0 ? 0.1 : -0.1; continue; } const ux = ex / d, uz = ez / d, v = o.vx * ux + o.vz * uz; o.x = w[0] + nx + ux * MR; o.z = w[1] + nz + uz * MR; if (v < 0) { if (v < -2) say(S, 'ballhit', S.xf[b].p); o.vx -= 1.3 * v * ux; o.vz -= 1.3 * v * uz; } }
      for (const g of e.goals) if (!g[3] && hy(o.x - g[0], o.z - g[1]) < 0.62 && !q.b.some(z => z.in === g)) { o.in = g; o.x = g[0]; o.z = g[1]; say(S, 'ballone', A.bodyAt(S, b, [o.x, 1, o.z])); }
      for (const g of e.holes || []) if (hy(o.x - g[0], o.z - g[1]) < (g[2] || 0.62)) { say(S, 'ballout', A.bodyAt(S, b, [o.x, 1, o.z])); o.x = e.balls[k][0]; o.z = e.balls[k][1]; o.vx = o.vz = 0; o.w = 0.8; break; } });
    if (q.b.every(o => o.in)) win(S, e.fl, 'ballgo', S.xf[b].p);
  }
  // ---------- ねずみ・人形の ます ----------
  const cell = (e, x, z) => (z < 0 || z >= e.map.length || x < 0 || x >= e.map[0].length ? '#' : e.map[z][x]), PL = '>v<^';
  const cellP = (S, e, x, z, y) => A.bodyAt(S, e.bi, [e.l[0] + (x - (e.map[0].length - 1) / 2) * e.c, y == null ? e.l[1] : y, e.l[2] + (e.mo ? e.mo[1] : 0) + (z - (e.map.length - 1) / 2) * e.c]);
  const plate = (e, q, x, z) => { const k = PL.indexOf(cell(e, x, z)); return k < 0 ? -1 : q.ar[x + ',' + z] != null ? q.ar[x + ',' + z] : k; };
  const mausP = (S, e, o) => { const a = cellP(S, e, o.x, o.z), b = cellP(S, e, o.x + DX[o.d], o.z + DZ[o.d]); return V.add(a, V.mul(V.sub(b, a), o.p)); };
  function mice(S, m) {
    const D = A.DT; each(S, 'grd', (i, e) => { const q = m.gd[i] || (m.gd[i] = { ar: {}, ms: e.ms.map(s => ({ x: s[0], z: s[1], d: s[2], p: 0, nx: -1, home: 0, w: 1 })) }); if (S.flag[e.fl]) return; if (V.len(V.sub(S.xf[e.bi].p, S.h.x)) > 40) return;
      q.ms.forEach((o, k) => { if (o.home) return; if (o.w > 0) { o.w -= D; return; } if (o.p > 0 || o.go) { o.p += (e.v || 1.9) / e.c * D; if (o.p < 1) return; o.x += DX[o.d]; o.z += DZ[o.d]; o.p = 0; o.go = 0; }
        const c = cell(e, o.x, o.z), a = plate(e, q, o.x, o.z); if (c === 'G') { o.home = 1; say(S, 'msehome', cellP(S, e, o.x, o.z)); if (q.ms.every(z => z.home)) win(S, e.fl, 'mseall', cellP(S, e, o.x, o.z)); return; } if (c === 'o') { say(S, 'msefall', cellP(S, e, o.x, o.z)); const s = e.ms[k]; o.x = s[0]; o.z = s[1]; o.d = s[2]; o.nx = -1; o.w = 1; return; }
        if (o.nx >= 0) { o.d = o.nx; o.nx = -1; } else if (a >= 0) o.d = a; for (const t of [0, 1, 3, 2]) { const d = (o.d + t) % 4; if (cell(e, o.x + DX[d], o.z + DZ[d]) !== '#') { o.d = d; o.go = 1; break; } } }); });
  }
  // ---------- 大とけい ----------
  const hand = (t, T) => { const a = t / T * TAU; return [A.sinD(a), -A.cosD(a)]; };
  function clocks(S, m) {
    const D = A.DT, h = S.h; each(S, 'clk', (i, e) => { const q = m.ck[i] || (m.ck[i] = { t: e.t0, n: 0, h: 0, a: e.t0 }), c = S.ep[i], x = h.x[0] - c[0], z = h.x[2] - c[2], r = hy(x, z), y = h.x[1] - c[1]; q.mv = 0; if (r > 1.2 && r < e.R && y > -1 && y < 1.5 && !h.lau) { const u = hand(q.t, 60), cr = (u[0] * z - u[1] * x), dt = u[0] * x + u[1] * z; if (dt > 0 && Math.abs(cr) < 0.95) { const s = cr > 0 ? 1 : -1, da = Math.min(0.12, (0.95 - Math.abs(cr)) / r); q.t = ((q.t - s * da / TAU * 60) % 720 + 720) % 720; q.mv = -s; const n = Math.floor(q.t / 5); if (n !== q.k) { q.k = n; say(S, 'handtick', h.x); } } }
      if (q.n >= e.gl.length) return; const g = e.gl[q.n], d = Math.abs(((q.t - g) % 720 + 1080) % 720 - 360); if (d < 2.2) { q.h += D; if (q.h > 0.8) { q.t = g; q.h = 0; q.n++; win(S, e.fl[q.n - 1], 'clockok', c); } } else q.h = 0; });
  }
  // ---------- 砂時計（ガラスの かべと、上下の 入れかえ） ----------
  function glass(S, m) { const h = S.h; each(S, 'hgl', (i, e) => { if (e.of) return; const c = e.c, x = h.x[0] - c[0], z = h.x[2] - c[2], r = hy(x, z), y = Math.abs(h.x[1] - c[1]); if (h.lau || y > e.HH + 3 || r > e.R + 4) return; if (r > e.R - 0.5) { const n = [x / r, 0, z / r], v = V.dot(h.v, n); h.x = V.sub(h.x, V.mul(n, r - e.R + 0.5)); if (v > 0) h.v = V.sub(h.v, V.mul(n, v)); } }); }
  function flip(S, m, i) { const e0 = S.L.ents[i], i0 = e0.of ? S.L.eidx[e0.of] : i, e = S.L.ents[i0], q = m.hg[i0], h = S.h; if (!q || m.fc > S.t) return; m.fc = S.t + 1; q.up = -q.up; if (!S.gd) S.gd = {}; S.gd[e.gk] = [0, -q.up, 0]; h.lcd = 0.5; h.v = V.mul(h.v, 0.2); air(h); say(S, 'hourflip', S.ep[i]); }
  // ---------- ピストン ----------
  function pistons(S, m) {
    const h = S.h, D = A.DT; if (h.on < 0 || h.lau) return; const b = S.L.bodies[h.on], g = b.mg; if (!g) return; if (g.k === 'pst') { const a = pstH(b, S.t), z = pstH(b, S.t - D); if (a >= 1 && z < 1) { hopUp(h, g.v || 15); say(S, 'pstjump', h.x); } }
    if (g.k === 'psl') { const q = m.pk[g.ei]; if (q && q.fly && q.y[g.s] >= 1) { q.fly = 0; hopUp(h, g.v || 15); say(S, 'pstjump', h.x); } }
  }
  // ---------- 部品 ----------
  function belt(e, t) { const w = e.hx * 2, d = e.hz * 2, P = 2 * (w + d); let s = ((t * e.v + e.o) % P + P) % P; if (s < w) return [-e.hx + s, -e.hz, s]; s -= w; if (s < d) return [e.hx, -e.hz + s, w + s]; s -= d; if (s < w) return [e.hx - s, e.hz, w + d + s]; s -= w; return [-e.hx, e.hz - s, 2 * w + d + s]; }
  const colOf = (S, m, i) => (m.pt[i] && m.pt[i].c != null ? m.pt[i].c : S.L.ents[i].col || 0);
  function parts(S, m) {
    if (!(S.L.gm.k.pnt || []).length) return; each(S, 'prt', (i, e) => { if (m.cp === i || (m.pt[i] && m.pt[i].s)) return; each(S, 'pnt', (j, p) => { if (p.frm !== e.frm) return; const a = belt(e, S.t)[2], b = belt(e, S.t - A.DT)[2]; if (b <= p.at && a > p.at && a - p.at < 1) { const q = m.pt[i] || (m.pt[i] = { s: 0 }); q.c = (colOf(S, m, i) + 1) % 3; if (dist(S, i) < 14) say(S, 'painted', S.ep[i], q.c); } }); });
  }
  // ---------- 人形 ----------
  function dolls(S, m) {
    const D = A.DT; each(S, 'prg', (i, e) => { const q = m.pr[i] || (m.pr[i] = { c: e.c0.slice(), run: -1, x: e.s[0], z: e.s[1], d: e.s[2], t: 0, y: 0 }); if (q.run < 0 || S.flag[e.fl]) return; q.t += D; if (q.t < 0.7) return; q.t = 0; const N = q.c.length * (e.rep || 1);
      if (q.mv) { q.x += DX[q.d]; q.z += DZ[q.d]; q.mv = 0; const c = cell(e, q.x, q.z); if (c === 'G') { q.run = -1; win(S, e.fl, 'dollok', cellP(S, e, q.x, q.z)); return; } if (c === 'o') { say(S, 'dollfall', cellP(S, e, q.x, q.z)); home(q, e); return; } }
      if (q.run >= N) { say(S, 'dollstop', cellP(S, e, q.x, q.z)); home(q, e); return; } const k = q.c[q.run % q.c.length]; q.run++; if (k === 0) { if (cell(e, q.x + DX[q.d], q.z + DZ[q.d]) !== '#') q.mv = 1; else say(S, 'dollbump', cellP(S, e, q.x, q.z)); } else q.d = (q.d + (k === 1 ? 1 : 3)) % 4; say(S, 'dollstep', cellP(S, e, q.x, q.z)); });
  }
  const home = (q, e) => { q.run = -1; q.x = e.s[0]; q.z = e.s[1]; q.d = e.s[2]; q.t = 0; q.mv = 0; };
  const slotP = (S, e, k) => A.bodyAt(S, e.bi, [e.l[0] + e.sl[0] + (k - (e.c0.length - 1) / 2) * 2.2, e.l[1], e.l[2] + e.sl[1]]);
  // ---------- ガーディアン：床の 軸に はめた 歯車で ひっかける ----------
  const GR = 2.7;
  function traps(S, m) {
    const bo = S.boss, K = S.L.gm.k; each(S, 'gst', i => { if (m.tn > 0 || dist(S, i) > 1.5 || (m.tr['s' + i] || 0) > S.t) return; m.tn = 1; m.tr['s' + i] = S.t + 5; say(S, 'gearget', S.ep[i], 9); });
    if (!bo || !(K.trp || []).length || bo.st === 'stun' || bo.st === 'hurt' || bo.st === 'dead' || bo.st === 'gone' || bo.st === 'jump') return; const p = A.bossPos ? A.bossPos(S) : null, e = S.L.ents[bo.i], R = S.L.bodies[e.bi].r; void p; each(S, 'trp', (i, t) => { if (m.tr[i] !== 1) return; const a = A.acosD(V.clamp(V.dot(V.norm(t.l), V.norm(bo.d)), -1, 1)); if (a * R > GR || bo.st === 'stun') return; m.tr[i] = 0; say(S, 'geartrap', S.ep[i]); A.jab(S, bo.d, 9); });
  }

  // ---------- スピン ----------
  function spinStart(S) {
    const m = M(S), h = S.h, K = S.L.gm.k, E = S.L.ents;
    if (K.msh && m.gc <= S.t) { let done = 0; each(S, 'msh', (i, e) => { if (done || S.flag[e.fl]) return; const q = m.ms[i], a = axNear(S, i, e, m.cg >= 0 ? 2.8 : 2.4); if (a < 0 || !q) return; const p = axP(S, e, i, a);
        if (m.cg >= 0) { if (E[m.cg].msh !== e.id) return; if (q.at[a] >= 0) return; const r = SZ[E[m.cg].sz]; for (let b = 0; b < e.gx.length; b++) { const z = gz(S, e, q, b); if (b !== a && z && e.nb[a][b].d < r + SZ[z] - 0.2) { say(S, 'gearno', p); m.gc = S.t + 0.4; done = 1; return; } } q.at[a] = m.cg; m.gp[m.cg] = a + 2; m.cg = -1; m.gc = S.t + 0.5; hopUp(h, 8); say(S, 'gearset', p); done = 1; }
        else if (q.at[a] >= 0) { const k = q.at[a]; q.at[a] = -1; m.gp[k] = 1; m.cg = k; m.gc = S.t + 0.5; say(S, 'geartake', p); done = 1; } }); }
    each(S, 'grd', (i, e) => { const q = m.gd[i]; if (!q || S.flag[e.fl]) return; let b = null, d = 2.6; for (const o of q.ms) { if (o.home) continue; const l = V.len(V.sub(mausP(S, e, o), h.x)); if (l < d) { d = l; b = o; } } if (!b) return; const f = h.fw, k = Math.abs(f[0]) > Math.abs(f[2]) ? (f[0] > 0 ? 0 : 2) : f[2] > 0 ? 1 : 3; b.nx = k; say(S, 'mseturn', mausP(S, e, b), k); });
    { const i = near1(S, 'hgl', 2.5); if (i >= 0) flip(S, m, i); }
    if (K.prt) { let done = 0; if (m.cp >= 0) { const i = near1(S, 'frm', 3.6); if (i >= 0 && !S.flag[E[i].fl]) { const e = E[i], n = m.fr[i] || 0, w = e.need[n], p = E[m.cp], c = colOf(S, m, m.cp); done = 1; if (p.frm === e.id && p.ty === w[0] && (w[1] == null || w[1] === c)) { (m.pt[m.cp] = m.pt[m.cp] || {}).s = 2; m.cp = -1; m.fr[i] = n + 1; if (n + 1 >= e.need.length) win(S, e.fl, 'robotgo', S.ep[i]); else say(S, 'partok', S.ep[i], n + 1); } else { (m.pt[m.cp] = m.pt[m.cp] || {}).s = 0; m.cp = -1; say(S, 'partno', S.ep[i]); } } } if (!done) { let b = -1, d = 2.7; each(S, 'prt', i => { if (m.cp === i || (m.pt[i] && m.pt[i].s)) return; const l = dist(S, i); if (l < d) { d = l; b = i; } }); if (b >= 0) { if (m.cp >= 0) (m.pt[m.cp] = m.pt[m.cp] || {}).s = 0; m.cp = b; (m.pt[b] = m.pt[b] || {}).s = 1; say(S, 'partget', S.ep[b]); } } }
    each(S, 'prg', (i, e) => { if (dist(S, i) > 2.4) return; const q = m.pr[i]; if (!q || q.run >= 0 || S.flag[e.fl]) return; q.run = 0; q.t = 0.3; say(S, 'dollgo', S.ep[i]); });
    { const i = near1(S, 'brs', 2.4); if (i >= 0) { const j = S.L.eidx[E[i].bal], q = m.bl[j]; if (q && !S.flag[E[j].fl]) { q.n = E[j].n0.slice(); say(S, 'balback', S.ep[i]); } } }
    if (K.trp && m.tn > 0) { let b = -1, d = 3; each(S, 'trp', i => { const l = dist(S, i); if (l < d && m.tr[i] !== 1) { d = l; b = i; } }); if (b >= 0) { m.tn = 0; m.tr[b] = 1; say(S, 'trapset', S.ep[b]); } }
  }
  // ---------- ドスン ----------
  function pound(S) {
    const m = M(S), h = S.h, K = S.L.gm.k, E = S.L.ents, b = h.lp >= 0 ? S.L.bodies[h.lp] : null, g = b && b.mg;
    if (m.cg >= 0) { say(S, 'gearback', h.x); m.gp[m.cg] = 0; m.cg = -1; m.gc = S.t + 0.6; }
    each(S, 'grd', (i, e) => { const q = m.gd[i]; if (!q || S.flag[e.fl] || h.lp !== e.bi) return; for (let z = 0; z < e.map.length; z++) for (let x = 0; x < e.map[0].length; x++) { const a = plate(e, q, x, z); if (a < 0 || V.len(V.sub(cellP(S, e, x, z), h.x)) > 1.5) continue; q.ar[x + ',' + z] = (a + 1) % 4; say(S, 'arrowturn', cellP(S, e, x, z)); } });
    if (g && g.k === 'psl') { const q = m.pk[g.ei]; if (q && q.s === g.s && !(q.t > 0)) { q.n = 1 - g.s; q.s = -1; q.t = E[g.ei].dl || 1.7; say(S, 'pstdown', h.x); } }
    if (g && g.k === 'wlk') stomp(S, m, g.ei);
    if (g && g.k === 'pin') { const e = E[g.ei], q = m.lk[g.ei]; if (q && !S.flag[e.fl]) { const N = e.st.length, n = g.n; q.l[n] = (q.l[n] + 2) % 3; const o = n + 1 < N ? n + 1 : e.wrap ? 0 : -1; if (o >= 0) q.l[o] = (q.l[o] + 1) % 3; say(S, 'pinmove', h.x); if (q.l.every((v, k) => v === e.goal[k])) win(S, e.fl, 'pinok', h.x); } }
    if (g && g.k === 'pan') { const q = m.bl[g.ei]; if (q) { if (q.n[g.n] > 0) { q.n[g.n]--; say(S, 'balloff', h.x, q.n[g.n]); } else say(S, 'balnone', h.x); } }
    each(S, 'prg', (i, e) => { const q = m.pr[i]; if (!q || q.run >= 0 || S.flag[e.fl] || h.lp !== e.bi) return; for (let k = 0; k < q.c.length; k++) if (V.len(V.sub(slotP(S, e, k), h.x)) < 1.5) { q.c[k] = (q.c[k] + 1) % 3; say(S, 'dollset', slotP(S, e, k), q.c[k]); return; } });
  }

  // ---------- まいコマ ----------
  function step(S) {
    const m = M(S), h = S.h, K = S.L.gm.k, back = !!S.g.bk, lau = S.ev.some(q => q[0] === 'launch');
    if (back) for (const i in m.bl) m.bl[i].n = S.L.ents[i].n0.slice();
    if (back) for (const i in m.hg) { m.hg[i].a = 0; m.hg[i].up = 1; m.hg[i].go = 0; } // むきも 砂も はじめから
    if (back || lau) { if (m.cg >= 0) { m.gp[m.cg] = 0; m.cg = -1; } if (m.cp >= 0) { m.pt[m.cp].s = 0; m.cp = -1; } m.tn = 0; }
    if (K.gpc && m.gc <= S.t) each(S, 'gpc', (i, e) => { if (m.gc > S.t || m.gp[i] || S.flag[S.L.ents[e.mi].fl] || dist(S, i) > 1.6) return; if (m.cg >= 0) m.gp[m.cg] = 0; /* もちかえる */ m.cg = i; m.gp[i] = 1; m.gc = S.t + 0.3; say(S, 'gearget', S.ep[i], e.sz); });
    if (K.gkey) each(S, 'gkey', (i, e) => { if (dist(S, i) > 1.7) return; S.e[i] = 1; win(S, e.fl, 'keyget', S.ep[i]); });
    if (K.grd) mice(S, m); if (K.clk) clocks(S, m); if (K.hgl) glass(S, m); if (S.L.gm.psb.length) pistons(S, m); if (K.prt) parts(S, m); if (K.prg) dolls(S, m); if (K.trp) traps(S, m);
  }
  function pos(S, i) {
    const e = S.L.ents[i], m = S.g.gr; if (e.k === 'gpc') { const g = m ? m.gp[i] || 0 : 0; if (g === 0) return A.bodyAt(S, e.bi, e.l); if (g === 1) return V.add(S.h.x, V.mul(S.h.up, 1.7)); const b = S.L.ents[e.mi]; return axP(S, b, e.mi, g - 2); }
    const s = m && m.pt[i] ? m.pt[i].s : 0; if (s === 1) return V.add(S.h.x, V.mul(S.h.up, 1.8)); if (s === 2) return null; const q = belt(e, S.t); return [e.p[0] + q[0], e.p[1], e.p[2] + q[1]];
  }
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, near1, SZ, TN, gz, axP, cell, cellP, plate, mausP, hand, pstH, pstW, belt, colOf, slotP, along, DX, DZ, TM, MR, GR, head, pedal, wq };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyGear = api;
})(typeof window !== 'undefined' ? window : globalThis);
