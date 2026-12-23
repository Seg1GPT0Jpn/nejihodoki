// ぐるぐる星わたり：ようがんの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyMagma
// ---------------------------------------------------------------------------------
// テーマは「熱い ものは、かたちが かわる」。覚えている ことは S.g.m（M(S)）。どれにも 時間せいげんは ない。
//   pour  水玉（nut の wat）を なげた 5.2 さきの ようがんが 岩に なる。岩は 3つまで、4つめで いちばん 古い ものが とける
//   isl   島の 印（のると ともる）・steam じょうきの 石（のった 石に つながった 石だけが うかぶ）と gate じょうきの せん（ドスンで つながりが かわる）
//   volc  火の玉を わたしの いる 所へ なげる 山・braz ひばち（ちかくに おちると ともる。lid ふた、pair ふたつ いっしょ）
//   forge やけた 鉄の いた（ドスンで のびる。右を うてば 右へ）と bello ふいご（スピンで また 熱く なる）
//   turn  わの 橋を まわす レバー・fuse どうかせんの 板（スピンで むきが かわる）と ignit 火うち石
//   glare 消せる たいまつ（スピンで となりも いっしょに かわる）・burn ねつ気きゅうの 口（スピンで うく）と hoop 火の わ
//   pil   石の 柱（スピンで むこうへ たおれる。つぎの 柱に あたると つづけて たおれる）・cata シーソー（スピンで むき、ドスンで とばす）と mark2 こわす 岩
//   lid   かまの ふた（ドスンで ぬける。光っている ふたは 熱い）・pot つぼの かくれんぼ・warm かくれた 熱・spk ひのこ（しっぽに なって ついてくる）
//   体（bodies）の mg：spot 冷えた 岩 / ring わの 橋 / pil たおれる 柱 / bal ねつ気きゅうの かご
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const UP = [0, 1, 0], TAU = Math.PI * 2;
  const KIND = {}, MOVE = { mark2: 1, pot: 1, spk: 1, warm: 1 }; 'isl wick flame steam sgate volc braz forge bello turn fuse ignit glare burn hoop pil cata mark2 lid potm pot warm spk snake'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.m || (S.g.m = { sp: [], fl: null, st: {}, vb: null, vt: 1.6, hot: {}, ro: {}, tu: {}, rt: {}, ig: null, of: {}, bl: null, hp: 0, pi: {}, ca: {}, wx: {}, bo: [], po: {}, wm: 9, tail: [], cd: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const all = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (S.act.indexOf(i) >= 0) f(i, S.L.ents[i]); };
  // じょうきの 石の つながり：せんを たたくと、あとの ものほど 優先して かわる
  const linkOf = (S, e, c) => { let l = e.lk[c]; for (const q of e.gs) if (S.flag[q.fl] && q.lk[c]) l = q.lk[c]; return l; };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const dist = (S, i) => (S.ep[i] ? V.len(V.sub(S.ep[i], S.h.x)) : 1e9), hy = (a, b) => V.len([a, 0, b]);
  const loc = (S, b, p) => V.mtv(S.xf[b].R, V.sub(p, S.xf[b].p)), ease = k => k * k * (3 - 2 * k);
  const near1 = (S, k, r) => { let b = -1, d = r; each(S, k, i => { const l = dist(S, i); if (l < d) { d = l; b = i; } }); return b; };
  const done = (S, fl) => { if (!S.flag[fl]) { S.flag[fl] = 1; say(S, 'ready', S.h.x); } };
  const DEG = Math.PI / 180, dir8 = k => [A.cosD(k * TAU / 8), 0, A.sinD(k * TAU / 8)];

  // 銀河の なかの 名前を 番号に しておく
  function scan(L, m) {
    m.mg = 1; m.spots = []; m.pb = {}; L.bodies.forEach((b, i) => { if (b.mg && b.mg.k === 'spot') m.spots.push(i); if (b.mg && b.mg.k === 'pil') m.pb[b.mg.e] = i; });
    for (const i of m.k.steam || []) { const e = L.ents[i]; e.ti = e.st.map(q => L.idx[q]); }
    for (const i of m.k.forge || []) { const e = L.ents[i]; e.ti = e.seg.map(q => L.idx[q]); }
    for (const i of m.k.burn || []) { const e = L.ents[i]; e.bk = L.idx[e.bal]; }
    for (const i of m.k.pil || []) { const e = L.ents[i]; e.pb = m.pb[e.id]; }
  }

  // ---------- 体の いち：冷えた 岩・わの 橋・たおれる 柱・ねつ気きゅう ----------
  function hidden(S, b) { const g = b.mg, m = S.g && S.g.m; return g.k === 'spot' && !(m && m.sp[g.i]); }
  const turnV = (S, r) => { const m = S.g && S.g.m, q = m && m.ro[r]; return q ? q.a : null; };
  // 柱が たおれた ときの 向き。平らな 所では 横へ、丸い 星では 星に そって
  function pilXf(S, b, f) {
    const g = b.mg, i = S.L.eidx[g.e], e = S.L.ents[i], q = S.g && S.g.m && S.g.m.pi[i], n = g.n || UP; if (!q || !(q.a > 0)) return f;
    const ax = V.norm(V.cross(n, q.d)), k = ease(Math.min(1, q.a)) * Math.PI / 2 * (e.lean || 1), R = V.axM(ax, k), u = V.sub(f.p, g.o); return { p: V.add(g.o, V.mv(R, u)), R: V.mulM(R, f.R) };
  }
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.m;
    if (g.k === 'spot') { const q = m && m.sp[g.i]; return q ? { p: V.add(S.xf[S.L.idx[g.b]].p, V.mul(q.n, g.h - 1.6 * (1 - Math.min(1, (S.t - q.t) * 4)))), R: f.R } : f; }
    if (g.k === 'ring') { const v = turnV(S, g.r), a = -(v == null ? g.v0 : v) * Math.PI / 3, R = V.axM(UP, a); return { p: V.add(g.c, V.mv(R, V.sub(f.p, g.c))), R: V.mulM(R, f.R) }; }
    if (g.k === 'pil') return pilXf(S, b, f);
    if (g.k === 'wax') { const q = m && m.wx[S.L.eidx[g.e]]; return q ? { p: V.add(f.p, [0, -q.d, 0]), R: f.R } : f; }
    return m && m.bl ? { p: m.bl.p, R: f.R } : f; // 'bal'
  }

  // 体が うごく まえに よばれる
  function values(S) {
    const m = M(S), D = A.DT, L = S.L, h = S.h;
    for (const r in m.ro) { const q = m.ro[r], d = q.t - q.a; q.a = Math.abs(d) < D / 0.45 ? q.t : q.a + Math.sign(d) * D / 0.45; }
    for (const i in m.pi) { const q = m.pi[i], e = L.ents[i]; if (q.s === 1) { q.a = Math.min(1, q.a + D / 0.5); if (q.a >= 1) fell(S, +i, e, q); } else if (q.s === 2 && q.t > 0) { const b = e.pb; if (h.on !== b && h.x) q.t -= D; if (q.t <= 0) { q.s = 3; say(S, 'pilup', S.ep[i] || L.bodies[b].p); } } else if (q.s === 3) { q.a = Math.max(0, q.a - D / 0.8); if (q.a <= 0) delete m.pi[i]; } }
    for (const i in m.wx) { const q = m.wx[i], e = L.ents[i]; if (q.up) { q.d = Math.max(0, q.d - 4 * D); if (q.d <= 0) q.up = 0; } else if (q.lit) { q.d += 1.5 * D; if (q.d >= e.max) { q.lit = 0; q.up = 1; say(S, 'waxup', S.ep[i] || L.bodies[e.bi].p); } } else if (e.auto && q.off > 0) { q.off -= D; if (q.off <= 0) { q.lit = 1; say(S, 'wicklit', S.ep[i] || L.bodies[e.bi].p); } } if (h.on === L.idx[e.home] && q.d > 0 && !q.up) { q.up = 1; q.lit = 0; q.off = 0; } }
    if (m.bl) balloon(S, m.bl, D);
  }

  // ---------- 水玉を なげる ----------
  const AIM = 5.2;
  function pourAt(S) { const h = S.h; for (const i of S.L.gm.spots) { const b = S.L.bodies[i]; if (!S.bOn[i]) continue; const o = S.L.idx[b.mg.b], c = S.xf[o].p, R = S.L.bodies[o].r, d = V.sub(h.x, c); if (V.len(d) > R + 8) continue; const n = V.norm(d), f = A.projT(h.fw, n), a = AIM / R; return { o, R, n: V.norm(V.add(V.mul(n, A.cosD(a)), V.mul(f, A.sinD(a)))) }; } return null; }
  function pour(S) { const h = S.h, i = h.car - 1, m = M(S), q = pourAt(S); if (!S.nt) S.nt = {}; S.nt[i] = 1.1; h.car = 0; h.ncd = S.t + 0.35; S.cnt.thr = (S.cnt.thr || 0) + 1; say(S, 'throw', h.x); if (q) m.fl = { a: V.add(h.x, V.mul(h.up, 0.8)), n: q.n, o: q.o, R: q.R, t: 0 }; }
  function splash(S, m, f) {
    const L = S.L, p = V.add(S.xf[f.o].p, V.mul(f.n, f.R + 0.2)); for (let i = 0; i < L.bodies.length; i++) { const b = L.bodies[i]; if (i === f.o || b.mg || !A.bAct(S, i) || V.len(V.sub(p, S.xf[i].p)) > b.br + 2) continue; if (A.sdfW(S, i, p)[0] < 0.5) { say(S, 'fizz', p); return; } }
    { let hit = 0; each(S, 'flame', (i, e) => { if (hit || S.flag[e.fl] || V.len(V.sub(S.ep[i], p)) > 2.3) return; hit = 1; S.flag[e.fl] = 1; S.e[i] = 1; S.cnt.coin += 2; say(S, 'doused', S.ep[i]); if (e.of.every(q => S.flag[q])) done(S, e.last); }); if (hit) return; }
    const sl = L.gm.spots.filter(i => S.bOn[i]).map(i => L.bodies[i].mg.i); let k = sl.find(j => m.sp[j] && V.len(V.sub(m.sp[j].n, f.n)) * f.R < 2.2); // おなじ 所なら つくりなおす
    if (k == null) k = sl.find(j => !m.sp[j]); if (k == null) { k = sl.reduce((a, j) => (m.sp[j].t < m.sp[a].t ? j : a)); say(S, 'meltoff', V.add(S.xf[f.o].p, V.mul(m.sp[k].n, f.R + 0.5))); } m.sp[k] = { n: f.n.map(v => Math.round(v * 1e5) / 1e5), t: S.t }; say(S, 'cooled', p, sl.filter(j => m.sp[j]).length);
  }

  // ---------- スピン ----------
  function spinStart(S) {
    const m = M(S), h = S.h; let hit = false; const cd = () => { m.cd = S.t + 0.4; hit = true; }; if (m.cd > S.t) return;
    each(S, 'braz', (i, e) => { if (e.lid && !S.flag[e.fl] && dist(S, i) < 3) { m.of[i] = S.t + 7; say(S, 'lidop', S.ep[i]); } });
    { const i = near1(S, 'bello', 3); if (i >= 0) { const e = S.L.ents[i], j = S.L.eidx[e.at]; m.hot[j] = 3; say(S, 'bellow', S.ep[i]); cd(); } }
    { const i = near1(S, 'turn', 2.6); if (i >= 0 && !hit) { const e = S.L.ents[i]; let mv = 0; for (const r in e.go) { const q = m.ro[r], L0 = e.lim && e.lim[r]; if (!q) continue; const t = q.t + e.go[r]; if (L0 && (t < L0[0] || t > L0[1])) continue; q.t = t; mv = 1; } if (!mv) { say(S, 'clink', S.ep[i]); cd(); return; } m.tu[i] = (m.tu[i] || 0) + 1; say(S, 'ringturn', S.ep[i]); cd(); } }
    { const i = near1(S, 'fuse', 2.7), g = near1(S, 'ignit', 2.4); if (g >= 0 && dist(S, g) < (i < 0 ? 9 : dist(S, i) + 0.2)) { if (!m.ig) { m.ig = light(S, S.L.ents[g]); say(S, 'spark', S.ep[g]); } cd(); } else if (i >= 0 && !hit) { const e = S.L.ents[i]; if (e.fix) say(S, 'clink', S.ep[i]); else if (!m.ig) { m.rt[i] = (rotOf(S, i) + 1) % 4; if (e.mate) { const j = S.L.eidx[e.mate]; m.rt[j] = (rotOf(S, j) + 1) % 4; } say(S, 'fuserot', S.ep[i]); } cd(); } }
    { const i = near1(S, 'glare', 2.8); if (i >= 0 && !hit) { const e = S.L.ents[i], gl = S.L.gm.k.glare.filter(j => S.L.ents[j].grp === e.grp && S.act.indexOf(j) >= 0); for (const id of [e.id].concat(e.ln)) { const j = S.L.eidx[id]; m.of[j] = isOff(S, j) ? 0 : 1; } say(S, m.of[i] ? 'torchoff' : 'torchon', S.ep[i], gl.filter(j => isOff(S, j)).length); if (gl.every(j => isOff(S, j))) done(S, e.fl); cd(); } }
    { const i = near1(S, 'pil', 2.9); if (i >= 0 && !hit && !m.pi[i]) { tip(S, i, null); cd(); } }
    { const i = near1(S, 'cata', 2.7); if (i >= 0 && !hit) { m.ca[i] = (caOf(S, i) + 1) % 8; say(S, 'aimturn', S.ep[i]); cd(); } }
    each(S, 'wick', (i, e) => { const q = m.wx[i]; if (!q || !q.lit || h.on !== e.bi) return; q.lit = 0; if (e.auto) q.off = e.auto; say(S, 'wickoff', S.ep[i]); });
    if (m.bl && h.on === m.bl.b) { m.bl.vy = 3.6; say(S, 'burner', h.x); }
    each(S, 'potm', (i, e) => { const q = m.po[i]; if (!q || hit || q.s !== 2) return; let b = -1, d = 2.6; q.id.forEach(j => { const l = dist(S, j); if (l < d) { d = l; b = j; } }); if (b < 0) return; hit = true; pick(S, i, e, q, b); });
    each(S, 'warm', (i, e) => { if (hit || !turnOf(S, e)) return; if (dist(S, i) < 2.5) { S.e[i] = 1; S.flag[e.fl] = 1; S.cnt.coin += 2; say(S, 'dugup', S.ep[i], e.k0 + 1); hit = true; if (e.last) done(S, e.last); } });
  }
  // ---------- ドスン ----------
  function pound(S) {
    const m = M(S), h = S.h, on = h.lp; // ドスンの その しゅんかんは まだ h.on が きまっていない
    each(S, 'wick', (i, e) => { if (on !== e.bi) return; const q = m.wx[i] || (m.wx[i] = { d: 0 }); if (q.lit || q.up) return; q.lit = 1; say(S, 'wicklit', S.ep[i]); });
    each(S, 'sgate', (i, e) => { if (dist(S, i) > 2.4 || S.flag[e.fl]) return; S.flag[e.fl] = 1; say(S, 'steamgate', S.ep[i]); });
    each(S, 'forge', (i, e) => { const s = e.ti.indexOf(on); if (s < 0 && on !== e.bi || dist(S, i) > 9) return; const q = V.dot(V.sub(h.x, S.ep[i]), e.dx), side = e.both ? (q >= 0 ? 'r' : 'l') : 'r'; if (s < 0 && Math.abs(q) > 1.7) return; if (on === e.bi && dist(S, i) > 2.2) return; if (!(hotOf(S, i, e) > 0)) { say(S, 'coldiron', h.x); return; } let n = 0; while (S.flag[e.v + side + n]) n++; if (n >= (side === 'r' ? e.nr : e.nl)) { say(S, 'clink', h.x); return; } S.flag[e.v + side + n] = 1; m.hot[i] = hotOf(S, i, e) - 1; say(S, 'forged', h.x, m.hot[i]); });
    { const i = near1(S, 'cata', 2.7); if (i >= 0) { const e = S.L.ents[i]; if (e.empty) say(S, 'clink', S.ep[i]); else if (!m.bo.some(q => q.c === i)) fling(S, i, i); } }
    { let b = -1, d = 2.2; each(S, 'lid', (i, e) => { if (S.flag[e.fl]) return; const l = dist(S, i); if (on === S.L.idx[e.tb] && l < d) { d = l; b = i; } }); if (b >= 0) { const e = S.L.ents[b]; if (lidHot(S, e)) { say(S, 'hotlid', S.ep[b]); m.burn = 1; } else { S.flag[e.fl] = 1; say(S, 'digin', S.ep[b]); } } }
  }
  const isOff = (S, j) => { const m = S.g && S.g.m; return m && m.of[j] != null ? m.of[j] : S.L.ents[j].off0 || 0; };
  const hotOf = (S, i, e) => { const m = S.g && S.g.m; return m && m.hot[i] != null ? m.hot[i] : e.h0; };
  const lidHot = (S, e) => (e.hot == null ? 0 : e.cyc ? (Math.floor(S.t / e.cyc) % e.mod !== e.hot ? 1 : 0) : e.hot);
  // ---------- どうかせん ----------
  const rotOf = (S, i) => { const m = S.g && S.g.m; return m && m.rt[i] != null ? m.rt[i] : S.L.ents[i].r0; };
  const OPEN = { I: [0, 2], L: [0, 1], T: [0, 1, 3] }, DX = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // 0 右・1 手前・2 左・3 おく
  function light(S, g) { const L = S.L, at = {}; for (const i of L.gm.k.fuse) { const e = L.ents[i]; if (e.grp === g.grp && S.act.indexOf(i) >= 0) at[e.c + ',' + e.r] = i; } const T = [], seen = {}, end = []; let q = [{ c: g.c, r: g.r, d: 0, t: 0 }];
    while (q.length) { const w = q.shift(), k = w.c + ',' + w.r, ke = g.kegs.findIndex(z => z[0] === w.c && z[1] === w.r); if (ke >= 0) { end.push({ k: ke, t: w.t }); continue; } const i = at[k]; if (i == null || seen[k]) continue; const e = L.ents[i], op = OPEN[e.sh].map(o => (o + rotOf(S, i)) % 4); if (op.indexOf((w.d + 2) % 4) < 0) continue; seen[k] = 1; T.push({ i, t: w.t, f: (w.d + 2) % 4 }); for (const o of op) if (o !== (w.d + 2) % 4) q.push({ c: w.c + DX[o][0], r: w.r + DX[o][1], d: o, t: w.t + 1 }); }
    let mx = 0; for (const w of T) mx = Math.max(mx, w.t); for (const w of end) mx = Math.max(mx, w.t); return { g: g.i, t: 0, T, end, mx, ok: new Set(end.map(w => w.k)).size >= g.kegs.length ? 1 : 0 }; }
  const STEP = 0.4;
  // ---------- 柱 ----------
  // けった 人から とおい ほうへ たおれる。平らな 所では 4つの 向き、丸い 星では そのまま
  function tip(S, i, d) {
    const m = M(S), e = S.L.ents[i], g = S.L.bodies[e.pb].mg, n = g.n || UP; if (!d) { const w = V.sub(g.o, S.h.x); if (g.n) d = A.projT(w, n); else d = Math.abs(w[0]) >= Math.abs(w[2]) ? [Math.sign(w[0]) || 1, 0, 0] : [0, 0, Math.sign(w[2]) || 1]; }
    m.pi[i] = { d, a: 0, s: 1, t: 0 }; say(S, 'topple', S.ep[i] || g.o);
  }
  const span = e => e.len || 6.6;
  function fell(S, i, e, q) {
    q.s = 2; const L = S.L, g = L.bodies[e.pb].mg, tipP = V.add(g.o, V.mul(q.d, span(e))); say(S, 'pildown', tipP);
    if (e.boss) { q.t = e.back || 5; const c = S.xf[e.bi].p, R = L.bodies[e.bi].r, n = V.norm(V.sub(g.o, c)), b = S.boss && V.norm(V.mv(S.xf[e.bi].R, S.boss.d)); if (!b || S.boss.st === 'jump') return; const f = V.norm(V.sub(q.d, V.mul(n, V.dot(q.d, n)))), al = Math.atan2 ? V.dot(b, f) : 0, up = V.dot(b, n), sd = Math.abs(V.dot(b, V.cross(n, f))) * R, a = A.acosD(V.clamp(up / Math.max(1e-6, V.len([al, up, 0])), -1, 1)) * R; if (al > 0 && a < span(e) + 1.4 && sd < 2.5) A.jab(S, S.boss.d, 0.1); else say(S, 'miss', tipP); return; }
    for (const j of L.gm.k.pil) { const w = L.ents[j]; if (j === i || S.act.indexOf(j) < 0 || M(S).pi[j]) continue; const o = V.sub(L.bodies[w.pb].mg.o, g.o), al = V.dot(o, q.d), sd = V.len(V.sub(o, V.mul(q.d, al))); if (al > 1 && al < span(e) + 1 && sd < 1.6) tip(S, j, q.d); }
    const ok = (e.ok || []).some(w => w[0] * q.d[0] + w[1] * q.d[2] > 0.9); if (ok) { q.t = 0; if (e.fl) S.flag[e.fl] = 1; } else { q.t = 2.2; say(S, 'pilmiss', tipP); }
  }
  // ---------- シーソー ----------
  const caOf = (S, i) => { const m = S.g && S.g.m; return m && m.ca[i] != null ? m.ca[i] : S.L.ents[i].r0; }, FLY = 1.15;
  function fling(S, i, c) { const m = M(S), e = S.L.ents[i], d = dir8(caOf(S, i)), a = V.add(S.ep[i], V.mul(d, 1.2)); m.bo.push({ a, b: V.add(S.ep[i], V.mul(d, e.rng)), t: 0, c, f: i }); say(S, 'fling', S.ep[i]); }
  function boulders(S, m) {
    for (let k = m.bo.length - 1; k >= 0; k--) { const q = m.bo[k]; q.t += A.DT; if (q.t < FLY) continue; m.bo.splice(k, 1); let hit = false; each(S, 'cata', (i, e) => { if (hit || i === q.f || V.len(V.sub(S.ep[i], q.b)) > 2.2) return; hit = true; fling(S, i, q.c); }); if (hit) continue;
      each(S, 'mark2', (i, e) => { if (hit || V.len(V.sub(S.ep[i], q.b)) > (e.rad || 2)) return; hit = true; S.e[i] = 1; S.flag[e.fl] = 1; S.cnt.coin += 2; say(S, 'smash', S.ep[i]); }); if (!hit) say(S, 'thud', q.b); }
  }
  // ---------- つぼの かくれんぼ ----------
  const potAt = (e, k, n) => { const a = k / n * TAU + (e.a0 || 0); return [e.rad * A.cosD(a), 0, e.rad * A.sinD(a)]; };
  function potNew(S, i, e, r) { const rd = e.rounds[r], id = e.pots.slice(0, rd.n).map(q => S.L.eidx[q]), seed = (r * 7 + ((M(S).po[i] || {}).tr || 0) * 5) % 11; return { r, id, at: id.map((_, k) => k), who: (seed + 1) % rd.n, s: 0, t: 1.5, sw: null, k: 0, seed, tr: (M(S).po[i] || {}).tr || 0 }; }
  function pots(S, i, e) {
    const m = M(S), D = A.DT; let q = m.po[i]; if (S.flag[e.fl]) return; if (!q) { if (S.h.gb !== e.bi || S.h.on < 0) return; q = m.po[i] = potNew(S, i, e, 0); say(S, 'potlook', S.xf[e.bi].p); } const rd = e.rounds[q.r]; if (q.s === 2) return; q.t -= D; if (q.t > 0) return;
    if (q.s === 0) { q.s = 1; q.sw = null; } if (q.s === 3) { if (q.w) { if (q.r + 1 >= e.rounds.length) { S.flag[e.fl] = 1; return; } m.po[i] = potNew(S, i, e, q.r + 1); } else { q.tr++; m.po[i] = potNew(S, i, e, q.r); } say(S, 'potlook', S.xf[e.bi].p); return; }
    if (q.sw) { const [a, b] = q.sw, t = q.at[a]; q.at[a] = q.at[b]; q.at[b] = t; q.sw = null; q.k++; } if (q.k >= rd.k) { q.s = 2; say(S, 'potready', S.xf[e.bi].p); return; }
    q.seed = (q.seed * 5 + 3) % 17; const n = rd.n, a = (q.k % 2 === 0) ? q.who : q.seed % n, b = (a + 1 + (q.seed >> 1) % (n - 1)) % n; q.sw = [a, b]; q.t = rd.T; say(S, 'potmove', S.xf[e.bi].p); // かならず 2かいに 1どは ほんものが うごく
  }
  function pick(S, i, e, q, j) { const k = q.id.indexOf(j); q.s = 3; q.w = k === q.who ? 1 : 0; q.pk = k; q.t = q.w ? 1.1 : 1.6; say(S, q.w ? 'potyes' : 'potno', S.ep[j], q.r + 1); if (q.w) S.cnt.coin += 2; }
  function potPos(S, i) { const L = S.L, m = S.g.m; let r = null; for (const z of L.gm.k.potm) { const e = L.ents[z], k = e.pots.indexOf(L.ents[i].id); if (k < 0) continue; const q = m && m.po[z], n = q ? q.id.length : e.rounds[0].n, c = L.bodies[e.bi].hh + 0.7; let l = potAt(e, k, n); if (k >= n) l = [0, -30, 0]; else if (q) { l = potAt(e, q.at[k], n); if (q.sw && q.sw.indexOf(k) >= 0) { const o = q.sw[0] === k ? q.sw[1] : q.sw[0], w = 1 - V.clamp(q.t / e.rounds[q.r].T, 0, 1), a = potAt(e, q.at[k], n), b = potAt(e, q.at[o], n), f = ease(w), md = V.add(V.mul(a, 1 - f), V.mul(b, f)), sd = V.norm(V.cross(UP, V.sub(b, a))); l = V.add(md, V.mul(sd, 1.5 * A.sinD(f * Math.PI))); } } r = A.bodyAt(S, e.bi, [l[0], c + l[1], l[2]]); } return r; }
  // ---------- かくれた 熱 ----------
  const turnOf = (S, e) => !S.flag[e.fl] && (e.k0 === 0 || S.flag[e.pv]);
  // ---------- しっぽ ----------
  const TG = 15, tailAt = (S, k) => { const tr = S.trail, n = tr.length; return tr[Math.max(0, n - 1 - TG * (k + 1))] || S.h.x; };
  function snake(S, i, e) {
    const m = M(S), h = S.h, L = S.L; if (S.flag[e.fl] || h.gb !== e.bi || h.lau) return; const lose = () => { for (const j of m.tail) S.e[j] = 0; for (const j of m.tail) S.ep[j] = A.bodyAt(S, L.ents[j].bi, L.ents[j].l); const n = m.tail.length; m.tail = []; m.cd = S.t + 1.2; say(S, 'tailcut', h.x, n); };
    if (S.ev.some(q => q[0] === 'hurt' || q[0] === 'respawn') && m.tail.length) { lose(); return; } if (m.cd > S.t && !m.tail.length) return;
    for (let k = 3; k < m.tail.length; k++) if (V.len(V.sub(tailAt(S, k), h.x)) < 0.85) { lose(); return; }
    each(S, 'spk', (j, w) => { if (dist(S, j) > 1.6) return; S.e[j] = 1; m.tail.push(j); say(S, 'sparkle', S.ep[j] || h.x, m.tail.length); if (m.tail.length >= e.gn) { m.tail = []; done(S, e.fl); } else if (e.g2 && m.tail.length >= e.g2 && !S.flag[e.fl2]) { S.flag[e.fl2] = 1; say(S, 'steamgate', h.x); } });
  }
  // ---------- ねつ気きゅう：高さで 風の むきが かわる ----------
  const bandOf = (e, y) => { let k = 0; while (k < e.band.length - 1 && y > e.band[k].top) k++; return k; };
  function balloon(S, q, D) {
    const L = S.L, e = L.ents[q.e], h = S.h, ride = h.on === q.b; if (ride) q.up = 1; if (!q.up) return; if (!ride && h.on >= 0) { q.of = (q.of || 0) + D; if (q.of > 1.5) { q.p = L.bodies[q.b].p.slice(); q.v = [0, 0, 0]; q.vy = 0; q.up = 0; q.of = 0; say(S, 'basket', q.p); return; } } else q.of = 0;
    q.vy = Math.max(-1.7, q.vy - 3.4 * D); const w = e.band[bandOf(e, q.p[1] - e.y0)].w; q.v = [q.v[0] + (w[0] - q.v[0]) * 2.6 * D, 0, q.v[2] + (w[2] - q.v[2]) * 2.6 * D]; const p = V.add(q.p, V.mul([q.v[0], q.vy, q.v[2]], D)); for (let a = 0; a < 3; a++) p[a] = V.clamp(p[a], e.box[0][a], e.box[1][a]);
    // かごが 島に めりこまないように おしだす
    for (const id of e.solid) { const b = L.idx[id], o = L.bodies[b], c = S.xf[b].p, dx = p[0] - c[0], dz = p[2] - c[2], r = hy(dx, dz), R = o.r + 1.9, dy = p[1] - c[1]; if (r < R && Math.abs(dy) < o.hh + 0.5) { if (dy > o.hh - 0.2 && q.vy <= 0) { p[1] = c[1] + o.hh + 0.5; q.vy = 0; q.v = [0, 0, 0]; } else { const k = R / (r || 1); p[0] = c[0] + dx * k; p[2] = c[2] + dz * k; } } } q.p = p;
  }

  // ---------- まいコマ ----------
  function step(S) {
    const m = M(S), h = S.h, L = S.L, D = A.DT, K = L.gm.k, back = S.ev.some(e => e[0] === 'respawn');
    if (m.burn) { m.burn = 0; A.hurt(S, null); h.v = V.mul(h.up, 9); }
    if (m.fl) { m.fl.t += D; if (m.fl.t >= 0.5) { const f = m.fl; m.fl = null; splash(S, m, f); } }
    if (back) { m.sp = []; m.fl = null; m.bo = []; m.vb = null; m.ig = null; }
    for (const i of K.turn || []) { const e = L.ents[i]; if (S.act.indexOf(i) >= 0 && e.v0) for (const r in e.v0) if (!m.ro[r]) m.ro[r] = { a: e.v0[r], t: e.v0[r] }; }
    each(S, 'isl', (i, e) => { if (S.flag[e.fl] || h.on < 0 || h.on !== L.idx[e.tb]) return; S.flag[e.fl] = 1; say(S, 'islelit', S.ep[i]); if (e.all && e.all.every(q => S.flag[q])) done(S, e.last); });
    // じょうきの 石：いま のっている 石から つながった 石だけ うかぶ
    each(S, 'steam', (i, e) => { let q = m.st[i]; if (!q) q = m.st[i] = { c: -1 }; if (back) q.c = -1; const k = h.on < 0 ? null : h.on === e.bi ? -1 : h.on === L.idx[e.goal] ? e.st.length : e.ti.indexOf(h.on); if (k != null && k !== q.c && (k >= 0 || h.on === e.bi)) { q.c = k; say(S, 'steamup', h.x); } const ln = q.c < 0 ? e.s0 : q.c >= e.st.length ? e.s1 : linkOf(S, e, q.c); e.ti.forEach((b, j) => { S.g.t[e.v + j] = j === q.c || ln.indexOf(j) >= 0 ? 1 : 0; }); });
    // 火の玉
    each(S, 'volc', (i, e) => { const all0 = S.flag[e.fl]; if (h.gb !== e.bi || h.lau || h.dead || all0) { m.vb = null; m.vt = 1.6; return; } if (!m.vb) { m.vt -= D; if (m.vt <= 0) { const u = V.mv(S.xf[e.bi].R, UP), q = loc(S, e.bi, h.x), B = L.bodies[e.bi], t = [q[0], B.hh + 0.05, q[2]], r = hy(t[0], t[2]); if (r > B.r - 0.4) { t[0] *= (B.r - 0.4) / r; t[2] *= (B.r - 0.4) / r; } m.vb = { t: 0, a: V.add(S.ep[i], V.mul(u, e.top)), b: A.bodyAt(S, e.bi, t) }; say(S, 'lob', S.ep[i]); } return; }
      m.vb.t += D; if (m.vb.t < 1.5) return; const p = m.vb.b; m.vb = null; m.vt = e.gap || 1.3; let lit = 0; const hit = []; each(S, 'braz', (j, w) => { if (S.flag[w.fl] || V.len(V.sub(S.ep[j], p)) > 3.1) return; if (w.lid && !(m.of[j] > S.t)) { say(S, 'clink', S.ep[j]); return; } hit.push(j); }); for (const j of hit) { const w = L.ents[j]; if (w.pair && !hit.some(z => L.ents[z].id === w.pair)) { say(S, 'halflit', S.ep[j]); continue; } S.flag[w.fl] = 1; lit++; say(S, 'litup', S.ep[j]); } say(S, 'bomb', p); if (V.len(V.sub(p, h.x)) < 2.0) A.hurt(S, p); if (lit && e.of.every(f => S.flag[f])) done(S, e.fl); });
    // どうかせんの 火
    if (m.ig) { const g = L.ents[m.ig.g]; m.ig.t += D / STEP; if (m.ig.t >= m.ig.mx + 1) { if (m.ig.ok) { S.e[m.ig.g] = 1; S.cnt.coin += 3; for (const z of g.kp) say(S, 'keg', z); done(S, g.fl); } else { const w = m.ig.T[m.ig.T.length - 1]; say(S, 'sparkoff', w ? S.ep[w.i] : S.ep[m.ig.g]); } m.ig = null; } }
    for (const i of K.burn || []) { if (S.act.indexOf(i) < 0) continue; const e = L.ents[i]; if (!m.bl || back) { const p = L.bodies[e.bk].p.slice(); m.bl = { e: i, b: e.bk, p, v: [0, 0, 0], vy: 0, up: 0, of: 0 }; } }
    if (m.bl) each(S, 'hoop', (i, e) => { const p = V.add(m.bl.p, [0, 1.4, 0]); if (h.on !== m.bl.b || S.flag[e.fl] || V.len(V.sub(S.ep[i], p)) > 3.3) return; S.flag[e.fl] = 1; S.e[i] = 1; S.cnt.coin += 3; say(S, 'hoop', S.ep[i], ++m.hp); if (e.last) done(S, e.last); });
    if (m.bo.length) boulders(S, m);
    each(S, 'potm', (i, e) => pots(S, i, e));
    // あつい・さむい：ちかいほど 1に ちかい
    { let w = 9e9; each(S, 'warm', (i, e) => { if (turnOf(S, e) && h.gb === e.bi) w = Math.min(w, dist(S, i)); }); if (w < 9e8 && h.on >= 0) { m.wt = (m.wt || 0) - D; if (m.wt <= 0 && w < 16) { m.wt = 0.22 + w * 0.085; say(S, 'warm', h.x, Math.round(w)); } } m.wm = w; }
    each(S, 'snake', (i, e) => snake(S, i, e));
  }
  function pos(S, i) {
    const e = S.L.ents[i]; if (e.k === 'pot') return potPos(S, i); if (e.k === 'mark2') { const p = e.p || A.bodyAt(S, e.bi, e.l); return e.sway ? V.add(p, V.mul(e.sway, A.sinD(TAU * S.t / e.T))) : p; }
    if (e.run && turnOf(S, e)) return A.bodyAt(S, e.bi, V.rodr(e.l, e.run, 0.16 * S.t)); return A.bodyAt(S, e.bi, e.l);
  }
  const api = { near1, isOff, linkOf, use, KIND, MOVE, scan, M, xf, hidden, values, pour, pourAt, spinStart, pound, step, pos, hotOf, lidHot, rotOf, caOf, dir8, bandOf, turnOf, tailAt, turnV, OPEN, DX, STEP, FLY, AIM, DEG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyMagma = api;
})(typeof window !== 'undefined' ? window : globalThis);
