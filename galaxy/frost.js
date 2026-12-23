// ぐるぐる星わたり：こおりの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyFrost
// ---------------------------------------------------------------------------------
// 覚えている ことは S.g.z：sn 雪の 足場 / ho あいた 穴 / pk 雪だんご / sb 雪だま / tw かがみの ふたご / on 一筆の 床 / lv 線路の レバー / pl かがみの スイッチ / n かぞえた 数
//   fir 雪の 木（ドスンか スピンで 足もとに 雪が つもる）・puck 雪だんご（おすと まっすぐ すべり、通った 所が 雪の 道に）・plate かがみの スイッチ（上で 止まると 光る）・glim ながれ玉（止まらずに ぜんぶ）
//   shade 氷ごしの 影（まうえで ドスンすると 氷を ぬけて うらへ）・twin かがみの ふたご と pair ふたつで 1くみの 印・onep 一筆の 床（はなれた 床は しずむ）・icic つらら（重力の むきへ おちる）
//   curl カーリングの 石（からだで おすと 近くへ、スピンで うつと 遠くへ すべって 止まる）と mark 印（上で 止まれば 光る）と crack われめ（石が おちて もとへ）
//   prints 足あと（みるだけ）と pile 雪の 山（スピンで ほる：fl が あれば なかに だれか いる）
//   fire 火の もと（たき火。家の だんろは fl：火を もっていくと ともり、つぎの 火の もとに なる）と squall かぜの うなり（もっている 火は、かべの かざしもに いないと 消える）
//   snb 雪だま（おすと そだつ。hotp あつい 所で とける）と vent 穴（ちょうどの 大きさで ふさがる）・rail 光の 線路・rlev 線路の レバー・rbell すず・post 氷の 柱 と brk 雪の ブレーキ（すべり王）
// このファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const KIND = { fir: 1, puck: 1, plate: 1, glim: 1, shade: 1, twin: 1, pair: 1, onep: 1, icic: 1, snb: 1, hotp: 1, vent: 1, rail: 1, rlev: 1, rbell: 1, post: 1, brk: 1, curl: 1, mark: 1, crack: 1, prints: 1, pile: 1, fire: 1, squall: 1 }, MOVE = { curl: 1, puck: 1, shade: 1, twin: 1, snb: 1 }, UP = [0, 1, 0];
  const use = a => { A = a; V = a.vec; };
  const Z = S => S.g.z || (S.g.z = { sn: [], ho: [], pk: {}, sb: {}, tw: {}, on: {}, lv: {}, pl: {}, n: {}, rc: 0, gs: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const hy = (a, b) => V.len([a, 0, b]);
  const loc = (S, b, p) => V.mtv(S.xf[b].R, V.sub(p, S.xf[b].p));

  // ---------- 光の 線路：点を なめらかに つないで、こまかい 列に しておく ----------
  function prep(L, m) {
    for (const i of m.k.rail || []) { const e = L.ents[i], q = e.pts, n = q.length, c = e.closed, at = k => (c ? q[(k + n) % n] : q[Math.max(0, Math.min(n - 1, k))]), P = [], N = 10; for (let k = 0; k < (c ? n : n - 1); k++) for (let j = 0; j < N; j++) { const t = j / N, a = at(k - 1), b = at(k), d = at(k + 1), f = at(k + 2); P.push([0, 1, 2].map(x => 0.5 * (2 * b[x] + (d[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * d[x] - f[x]) * t * t + (3 * b[x] - a[x] - 3 * d[x] + f[x]) * t * t * t))); } P.push((c ? q[0] : q[n - 1]).slice());
      const S = [0]; let ct = [0, 0, 0]; for (let k = 1; k < P.length; k++) S.push(S[k - 1] + V.len(V.sub(P[k], P[k - 1]))); for (const p of P) ct = V.add(ct, V.mul(p, 1 / P.length)); let r = 0; for (const p of P) r = Math.max(r, V.len(V.sub(p, ct))); e.P = P; e.S = S; e.len = S[S.length - 1]; e.ct = ct; e.rr = r; }
    for (const i of m.k.rail || []) { const e = L.ents[i]; if (e.br) e.bi2 = e.br.map(q => L.eidx[q]); }
    // 足あと：道なりに 3.2 おきに ひとまとまり（絵だけ）
    for (const i of m.k.prints || []) { const e = L.ents[i], w = e.way; e.F = []; for (let k = 0; k < w.length - 1; k++) { const R = V.len(w[k]), a = V.norm(w[k]), b = V.norm(w[k + 1]), ax = V.norm(V.cross(a, b)), g = A.acosD(V.clamp(V.dot(a, b), -1, 1)), n = Math.max(1, Math.round(g * R / 3.2)); for (let j = 0; j < n; j++) { const u = V.rodr(a, ax, g * (j + 0.5) / n); e.F.push([V.mul(u, R), V.cross(ax, u)]); } } }
    for (const i of m.k.onep || []) { const e = L.ents[i]; e.ti = e.tiles.map(q => L.idx[q]); e.si = L.idx[e.start]; e.gi = L.idx[e.goal]; }
  }
  function along(e, s) { const n = e.S.length; if (e.closed) s = ((s % e.len) + e.len) % e.len; else s = V.clamp(s, 0, e.len); let a = 0, b = n - 1; while (b - a > 1) { const c = (a + b) >> 1; if (e.S[c] <= s) a = c; else b = c; } const k = (s - e.S[a]) / ((e.S[a + 1] - e.S[a]) || 1); return { p: V.add(e.P[a], V.mul(V.sub(e.P[a + 1], e.P[a]), k)), t: V.mul(V.norm(V.sub(e.P[a + 1], e.P[a])), e.dn ? -1 : 1) }; }
  function nearest(e, x) { let b = 1e9, s = 0; const n = e.P.length; for (let k = 0; k < n - 1; k++) { const p = e.P[k], d = V.sub(e.P[k + 1], p), l = V.dot(d, d) || 1e-9, t = V.clamp(V.dot(V.sub(x, p), d) / l, 0, 1), q = V.len(V.sub(x, V.add(p, V.mul(d, t)))); if (q < b) { b = q; s = e.S[k] + Math.sqrt(l) * t; } } return [b, s]; }
  const RIDE = 0.62, on = (S, i) => { const e = S.L.ents[i]; return S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]); };
  function board(S) {
    const h = S.h, z = Z(S); if (h.rl || h.lau || h.dead || h.pound === 1 || z.rc > S.t) return; const x = V.sub(h.x, [0, RIDE, 0]);
    for (const i of S.L.gm.k.rail || []) { const e = S.L.ents[i]; if (!on(S, i) || e.sub || V.len(V.sub(x, e.ct)) > e.rr + 3) continue; const q = nearest(e, x); if (q[0] > 1.15 || (!e.closed && q[1] > 3.4)) continue; h.rl = { i, s: q[1], y: 0, vy: 0, j: -1, q: 0 }; h.on = -1; h.car = 0; say(S, 'railon', h.x); return; }
  }
  // のっている あいだは 線路の 上の いちだけで きまる：おちない・とべる・となりへ うつれる
  function rail(S, o) {
    const h = S.h, L = S.L, D = A.DT, z = Z(S), r = h.rl, e = L.ents[r.i], v = e.v || 9.5; r.s += v * D * (e.dn ? -1 : 1); h.spin = Math.max(0, h.spin - D);
    if (!e.closed && r.s >= e.len) { if (e.bi2) { let k = z.lv[e.lv] || 0; if (!on(S, e.bi2[k])) k = 0; r.s -= e.len; r.i = e.bi2[k]; r.j = -1; r.q = 0; } else { const a = along(e, e.len); h.rl = null; z.rc = S.t + 0.7; h.v = V.add(V.mul(a.t, v * 0.55), [0, 4.5, 0]); h.on = -1; h.gb = -1; return; } }
    const e1 = L.ents[r.i], a = along(e1, r.s); let p = a.p, t = a.t; const sd = V.cross(t, UP);
    if (o.jp && r.y <= 0 && r.j < 0) { r.vy = 10.5; r.y = 0.01; S.cnt.jump++; say(S, 'jump', h.x, 1); }
    if (r.y > 0) { r.vy -= 26 * D; r.y += r.vy * D; }
    if (r.y > 0 && r.j < 0 && r.vy > -2 && Math.abs(V.dot(o.dir, sd)) > 0.4) { const w = Math.sign(V.dot(o.dir, sd)); let b = 1e9; for (const i of L.gm.k.rail) { const q = L.ents[i]; if (i === r.i || q.grp !== e1.grp || !on(S, i)) continue; const n = nearest(q, p), d = V.sub(along(q, n[1]).p, p); if (V.dot(d, sd) * w > 1 && n[0] < 6 && n[0] < b) { b = n[0]; r.j = i; r.q = 0; } } }
    if (r.j >= 0) { r.q = Math.min(1, r.q + D / 0.55); const q = L.ents[r.j], n = nearest(q, p), b = along(q, n[1]), k = r.q * r.q * (3 - 2 * r.q); p = V.add(V.mul(p, 1 - k), V.mul(b.p, k)); t = V.norm(V.add(V.mul(t, 1 - k), V.mul(b.t, k + 1e-3))); if (r.q >= 1 && r.y <= 0) { r.i = r.j; r.s = n[1]; r.j = -1; r.q = 0; say(S, 'railon', p); } }
    if (r.y <= 0) { r.y = 0; r.vy = 0; }
    const w = V.sub(t, V.mul(UP, V.dot(t, UP))), f = V.len(w) > 0.05 ? V.norm(w) : h.fw; h.x = V.add(p, [0, RIDE + r.y, 0]); h.v = V.mul(t, v); h.on = -1; h.gb = -1; h.air = 0; h.fa = 0; h.lost = 0; h.pound = 0; h.up = A.slerpN(h.up, UP, 1 - A.expD(-10 * D)); h.fw = A.projT(f, h.up);
    if (o.sp && h.scd <= 0) { h.spin = A.K.SPIN_T; h.scd = h.spin + A.K.SPIN_CD; S.cnt.spin++; say(S, 'spin', h.x); }
    if (!(S.cam.man > 0)) S.cam.fw = A.projT(A.slerpN(A.projT(S.cam.fw, S.cam.up), h.fw, 1 - A.expD(-2.6 * D)), S.cam.up);
  }

  // ---------- すべりぐあい：つもった 雪の 上なら ふんばれる ----------
  function fr(S) { const h = S.h, b = S.L.bodies[h.on], z = S.g.z; if (!z || !z.sn.length || b.fr > 0.5) return b.fr; const q = loc(S, h.on, h.x); for (const s of z.sn) if (s.b === h.on && V.len(V.sub(q, s.p)) < s.r) return 0.9; return b.fr; }
  function snow(S, b, p, r, big) { const z = Z(S); z.sn.push({ b, p: p.map(v => Math.round(v * 1000) / 1000), r, g: big ? 1 : 0, t: S.t }); let n = 0; for (const s of z.sn) if (!s.g) n++; if (n > 26) z.sn.splice(z.sn.findIndex(s => !s.g), 1); }
  // ほかの 体に ぶつかるか → むきの ある 法線
  function bump(S, own, p, r) { for (let i = 0; i < S.L.bodies.length; i++) { if (i === own || !A.bAct(S, i) || V.len(V.sub(p, S.xf[i].p)) > S.L.bodies[i].br + r + 0.1) continue; const d = A.sdfW(S, i, p); if (d[0] < r) return [d[1], d[2], d[3], r - d[0]]; } return null; }

  function pos(S, i) {
    const e = S.L.ents[i], z = S.g.z; if (e.k === 'shade') { const b = S.L.bodies[e.bi], c = shadeAt(S, e), hq = S.h ? loc(S, e.bi, S.h.x) : [0, 1, 0]; return A.bodyAt(S, e.bi, [c[0], (hq[1] >= 0 ? 1 : -1) * (b.hh + 0.05), c[1]]); }
    if (e.k === 'puck') { const q = z && z.pk[i]; return q ? A.bodyAt(S, e.bi, q.p) : null; }
    if (e.k === 'snb') { const q = z && z.sb[i]; return q ? A.bodyAt(S, e.bi, V.mul(q.n, S.L.bodies[e.bi].r + q.r)) : null; }
    if (e.k === 'curl') { const q = z && z.sb[i]; return q ? A.bodyAt(S, e.bi, V.mul(q.n, S.L.bodies[e.bi].r + 0.45)) : null; }
    const t = z && z.tw[i]; return t ? A.bodyAt(S, e.bi, [t.x, -e.side * (S.L.bodies[e.bi].hh + 0.5), t.z]) : null;
  }
  const shadeAt = (S, e) => { const a = (e.ph || 0) + (e.w || 0) * S.t; return [e.c[0] + (e.r || 0) * A.cosD(a), e.c[1] + (e.r || 0) * A.sinD(a)]; };
  // 氷を ぬけて うらがわへ
  function through(S, bi) { const h = S.h, b = S.L.bodies[bi], q = loc(S, bi, h.x), s = q[1] >= 0 ? 1 : -1; h.x = A.bodyAt(S, bi, [q[0], -s * (b.hh + 0.9), q[2]]); h.v = V.mul(V.mv(S.xf[bi].R, UP), -s * 8); h.up = V.mul(h.up, -1); h.on = -1; h.pound = 0; h.pt = 0; h.jk = 0; h.fa = 0; h.inv = Math.max(h.inv, 0.8); h.up = V.norm(V.add(h.up, V.mul(h.fw, 1e-3))); say(S, 'icehole', h.x); }

  // ---------- ドスン・スピン ----------
  const near = (S, i, r) => S.ep[i] && V.len(V.sub(S.ep[i], S.h.x)) < r;
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) { const e = S.L.ents[i]; if (S.e[i] || !on(S, i) || (e.bi >= 0 && !A.bAct(S, e.bi))) continue; f(i, e); } };
  function shake(S, r) {
    const z = Z(S), h = S.h; each(S, 'fir', (i, e) => { if (!near(S, i, r + 0.4)) return; if (z.sn.some(s => s.f === i)) return; snow(S, e.bi, e.l, e.r || 2.6, 1); z.sn[z.sn.length - 1].f = i; say(S, 'snowfall', S.ep[i]); });
    each(S, 'icic', (i, e) => { if (!near(S, i, e.at || r + 1.2)) return; if (e.tog) { if (z.tg > S.t) return; z.tg = S.t + 0.9; S.flag[e.fl] = S.flag[e.fl] ? 0 : 1; say(S, S.flag[e.fl] ? 'thaw' : 'lockice', S.ep[i]); } else if (!S.flag[e.fl]) { S.flag[e.fl] = 1; say(S, 'thaw', S.ep[i]); } });
    each(S, 'rlev', (i, e) => { if (!near(S, i, h.rl ? 4.2 : r + 0.4) || z.lc > S.t) return; const n = e.go.length; let k = z.lv[e.lv] || 0; for (let j = 0; j < n; j++) { k = (k + 1) % n; if (on(S, S.L.eidx[e.go[k]])) break; } if (k === (z.lv[e.lv] || 0)) { say(S, 'clink', S.ep[i]); return; } z.lv[e.lv] = k; z.lc = S.t + 0.5; say(S, 'lever', S.ep[i], k); });
    each(S, 'pile', (i, e) => { if (!near(S, i, r + 0.4)) return; S.e[i] = 1; if (e.fl) { S.flag[e.fl] = 1; say(S, 'chick', S.ep[i]); } else say(S, 'dug', S.ep[i]); });
    each(S, 'brk', (i, e) => { if (near(S, i, r + 1)) { S.e[i] = 1; say(S, 'snowoff', S.ep[i]); } });
  }
  function pound(S) {
    const h = S.h, z = Z(S), b = h.on >= 0 ? h.on : h.gb; shake(S, 2.8); let done = false; if (b < 0) return; const q = loc(S, b, h.x);
    for (const o of z.ho) if (!done && o.b === b && hy(o.x - q[0], o.z - q[2]) < 1.5) { done = true; through(S, b); }
    for (const real of [1, 0]) each(S, 'shade', (i, e) => { if (done || !!e.fl !== !!real || e.bi !== b || q[1] * (e.side || 1) < 0) return; const c = shadeAt(S, e); if (hy(c[0] - q[0], c[1] - q[2]) > (e.rad || 1.7)) return; done = true; if (!e.fl) { say(S, 'fishy', S.ep[i]); z.fs = S.t; return; } S.e[i] = 1; S.flag[e.fl] = 1; z.ho.push({ b, x: q[0], z: q[2] }); say(S, 'icelit', S.ep[i], 1); through(S, b); });
  }
  const spinStart = S => { shake(S, 2.6); const h = S.h, z = Z(S); for (const i in z.tw) { const t = z.tw[i], e = S.L.ents[i], q = loc(S, e.bi, h.x); if (hy(t.x - q[0], t.z - q[2]) > 0.4) { t.x = q[0]; t.z = q[2]; say(S, 'twincall', h.x); } } };

  // ---------- まいコマ ----------
  function step(S) {
    const h = S.h, L = S.L, D = A.DT, z = Z(S), sp = V.len(h.v), back = S.ev.some(e => e[0] === 'respawn' || e[0] === 'launch');
    if (back) { z.em = 0; z.tw = {}; for (const i in z.on) reset(S, L.ents[i], z.on[i]); }
    // 雪だんご：おした むきへ まっすぐ。ぶつかるか、すべりきると くだけて 広い 雪に なる
    each(S, 'puck', (i, e) => { const R = L.bodies[e.bi].r + 0.6; let q = z.pk[i]; if (!q) q = z.pk[i] = { p: V.mul(V.norm(e.l), R), d: null, s: 0, w: 0, t: 0 }; if (q.t > 0) { q.t -= D; if (q.t <= 0) z.pk[i] = null; return; }
      if (!q.d) { const c = A.bodyAt(S, e.bi, q.p), dv = V.sub(c, h.x), l = V.len(dv); if ((l < 1.35 && sp > 1.6) || (h.spin > 0 && l < 2.5)) { q.d = A.projT(loc(S, e.bi, V.add(S.xf[e.bi].p, dv)), V.norm(q.p)); q.s = e.dist || 13; q.w = 0; say(S, 'puckgo', c); } return; }
      const n = V.norm(q.p), ds = 9.5 * D, ax = V.cross(n, q.d), a = ds / R; q.p = V.mul(V.rodr(n, ax, a), R); q.d = A.projT(V.rodr(q.d, ax, a), V.norm(q.p)); q.s -= ds; q.w += ds; const c = A.bodyAt(S, e.bi, q.p), hit = bump(S, e.bi, c, 0.62); if (q.w > 1.3) { q.w = 0; snow(S, e.bi, V.mul(V.norm(q.p), R - 0.6), 1.35); }
      if (hit || q.s <= 0) { snow(S, e.bi, V.mul(V.norm(q.p), R - 0.6), 2.5); q.t = 1.4; say(S, 'snowfall', c); } });
    for (const i of L.gm.k.wipe) { const p = S.ep[i]; if (S.e[i] || !p || S.act.indexOf(i) < 0) continue; const b = L.ents[i].bi, q = loc(S, b, p); const n = z.sn.length; z.sn = z.sn.filter(s => s.f != null || s.b !== b || S.t - s.t < 4 || V.len(V.sub(s.p, q)) > 1.7); if (z.sn.length < n && h.gb === b && !(z.wt > S.t)) { z.wt = S.t + 3; say(S, 'wiped', p); } }
    each(S, 'plate', (i, e) => { if (S.flag[e.fl]) return; const ok = h.on === e.bi && sp < 1.1 && near(S, i, e.rad || 1.5); const c = z.pl[i] = V.clamp((z.pl[i] || 0) + (ok ? D / 0.8 : -D), 0, 1); if (c >= 1) { S.flag[e.fl] = 1; say(S, 'icelit', S.ep[i], 0); } });
    // ながれ玉：止まると もとに もどる
    if (L.gm.k.glim) { let got = 0; each2(S, 'glim', (i, e) => { if (!on(S, i)) return; if (!S.e[i] && near(S, i, 1.6)) { S.e[i] = 1; z.n[e.grp] = (z.n[e.grp] || 0) + 1; say(S, 'glim', S.ep[i], z.n[e.grp]); if (z.n[e.grp] >= e.gn) { S.flag[e.fl] = 1; say(S, 'ready', h.x); } } if (S.e[i] && !S.flag[e.fl]) got++; }); z.gs = got && ((h.on >= 0 && sp < 2.4) || h.dead) ? z.gs + D : 0; if (z.gs > 0.3) { z.gs = 0; each2(S, 'glim', (i, e) => { if (S.e[i] && !S.flag[e.fl]) { S.e[i] = 0; z.n[e.grp] = 0; } }); say(S, 'glimlost', h.x); } }
    // かがみの ふたご：うらがわで おなじ ほうへ 歩く。岩に つかえると ずれる
    each(S, 'twin', (i, e) => { const b = L.bodies[e.bi], q = loc(S, e.bi, h.x); if (h.gb !== e.bi || q[1] * e.side < b.hh || h.lau) { if (z.tw[i] && (h.lau || q[1] * e.side < 0)) delete z.tw[i]; return; } let t = z.tw[i]; if (!t) t = z.tw[i] = { x: q[0], z: q[2], u: q[0], w: q[2], f: 0 }; const dx = q[0] - t.u, dz = q[2] - t.w; t.u = q[0]; t.w = q[2]; t.x += dx; t.z += dz; if (hy(dx, dz) > 0.02) t.f = Math.round(Math.atan2(dx, dz) * 1000) / 1000;
      for (const o of e.blk) { const ax = t.x - o[0], az = t.z - o[1], l = hy(ax, az) || 1e-6; if (l < o[2] + 0.45) { t.x = o[0] + ax / l * (o[2] + 0.45); t.z = o[1] + az / l * (o[2] + 0.45); t.b = S.t; } } const l = hy(t.x, t.z), m = b.r - 0.9; if (l > m) { t.x *= m / l; t.z *= m / l; }
      each(S, 'pair', (j, p) => { if (S.flag[p.fl]) return; const ok = hy(q[0] - p.l[0], q[2] - p.l[2]) < 1.25 && hy(t.x - p.c[0], t.z - p.c[1]) < 1.25; const c = z.pl[j] = V.clamp((z.pl[j] || 0) + (ok ? D / 0.5 : -D), 0, 1); if (c >= 1) { S.flag[p.fl] = 1; say(S, 'icelit', S.ep[j], 0); } }); });
    // 一筆の 床：のりうつると、まえの 床が しずむ
    each(S, 'onep', (i, e) => { const q = z.on[i] || (z.on[i] = { k: -1, v: [] }); if (S.flag[e.fl]) return; const top = S.xf[e.si].p[1]; if (h.on >= 0) { const k = e.ti.indexOf(h.on); if (k >= 0 && k !== q.k) { if (q.k >= 0) { S.flag[e.v + q.k] = 1; say(S, 'icecrack', S.xf[e.ti[q.k]].p); } q.k = k; if (q.v.indexOf(k) < 0) q.v.push(k); say(S, 'ding', S.xf[h.on].p, q.v.length); if (q.v.length >= e.ti.length) { S.flag[e.fl] = 1; for (let j = 0; j < e.ti.length; j++) S.flag[e.v + j] = 0; say(S, 'ready', h.x); } } else if ((h.on === e.si || h.on === e.gi) && q.k >= 0) { reset(S, e, q); say(S, 'tileback', h.x); } }
      else if (q.k >= 0 && (e.cl ? h.x[1] > top + 5 : h.x[1] < top - 5)) { reset(S, e, q); h.x = A.bodyAt(S, e.si, e.sl); h.v = [0, 0, 0]; h.pound = 0; h.fa = 0; h.inv = Math.max(h.inv, 0.6); say(S, 'splash', h.x); } });
    // つらら：ゆるんだ ものは、いまの 重力の ほうへ おちる
    each(S, 'icic', (i, e) => { const up = A.roomDir(S, e.gk)[1] > 0 ? 1 : 0, v = S.g.t[e.v]; if (S.g.t[e.v] == null) S.g.v[e.v] = S.g.t[e.v] = e.at0 || 0; if (S.flag[e.fl] && v !== up) { S.g.t[e.v] = up; say(S, 'icefall', S.ep[i]); } });
    each(S, 'squall', (i, e) => squall(S, e, z));
    each(S, 'snb', (i, e) => ball(S, i, e, z));
    each(S, 'curl', (i, e) => stone(S, i, e, z));
    each2(S, 'rbell', (i, e) => { if (S.e[i] || (e.req && !S.flag[e.req]) || !near(S, i, 1.7)) return; S.e[i] = 1; z.n[e.grp] = (z.n[e.grp] || 0) + 1; if (e.fl1) S.flag[e.fl1] = 1; say(S, 'lull', S.ep[i], z.n[e.grp]); if (z.n[e.grp] >= e.gn) { S.flag[e.fl] = 1; say(S, 'ready', h.x); } });
    board(S);
  }
  const each2 = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (S.act.indexOf(i) >= 0) f(i, S.L.ents[i]); };
  function reset(S, e, q) { if (!e || S.flag[e.fl]) return; q.k = -1; q.v = []; for (let j = 0; j < e.ti.length; j++) S.flag[e.v + j] = 0; }
  // ひだね：たき火に さわると もてる。村の だんろに さわると ともる。風が ふく あいだは かべの かざしもへ。じかんぎれは ない
  const SQ = { calm: 2.0, warn: 0.9, blow: 1.4 }, sqT = SQ.calm + SQ.warn + SQ.blow;
  const sqDir = (S, e, n) => { let k = 0; for (const f of e.of) if (S.flag[f]) k++; const d = e.dirs[Math.min(k, e.dirs.length - 1)]; return d[n % d.length]; };
  const sqPh = t => (t < SQ.calm ? 0 : t < SQ.calm + SQ.warn ? 1 : 2);
  // x, z（みずうみの 上の 位置）が かざしもか：風かみへ 5 までの ところに かべが ある
  function lee(e, x, z, d) { for (const w of e.W) { const ax = d[0] ? 0 : 1, o = ax ? w[1] - z : w[0] - x, s = ax ? w[0] - x : w[1] - z, dir = ax ? d[1] : d[0]; if (Math.abs(s) < w[3 - ax] - 0.15 && o * -dir > 0 && o * -dir < 5) return true; } return false; }
  function squall(S, e, z) {
    const h = S.h, D = A.DT; if (h.gb !== e.bi || h.lau || h.dead) { z.sq = null; return; } const all = e.of.every(f => S.flag[f]), q = loc(S, e.bi, h.x), s = z.sq || (z.sq = { t: 0, n: 0, x: 0, d: sqDir(S, e, 0) });
    if (all) { s.t = 0; z.em = 0; return; } const p0 = sqPh(s.t); s.t += D; if (s.t >= sqT) { s.t -= sqT; s.n++; s.d = sqDir(S, e, s.n); } const p = sqPh(s.t); if (p === 1 && p0 === 0) { if (z.em) say(S, 'windwarn', h.x); } else if (p === 2 && p0 === 1) say(S, 'windblow', h.x);
    let warm = 0; each(S, 'fire', (i, f) => { if (f.bi !== e.bi || !near(S, i, 2)) return; if (f.fl && !S.flag[f.fl]) { if (z.em) { S.flag[f.fl] = 1; warm = 1; S.cnt.coin += 2; let n = 0; for (const g of e.of) if (S.flag[g]) n++; if (n >= e.of.length) { S.flag[e.fl] = 1; say(S, 'ready', h.x); } say(S, 'hearth', S.ep[i], n); s.t = 0; s.n = 0; s.d = sqDir(S, e, 0); } return; } warm = 1; if (!z.em) { z.em = 1; say(S, 'ember', S.ep[i]); } });
    s.x = p === 2 && z.em && !warm && !(q[1] < e.top && lee(e, q[0], q[2], s.d)) ? s.x + D : 0; if (s.x > 0.2) { z.em = 0; s.x = 0; say(S, 'emberout', h.x); }
  }
  // 雪だま：おすと ころがり、ころがった ぶんだけ 大きくなる
  function ball(S, i, e, z) {
    const h = S.h, D = A.DT, L = S.L, b = L.bodies[e.bi], R = b.r; let q = z.sb[i]; if (!q) q = z.sb[i] = { n: V.norm(e.l), r: e.r0 || 0.6, v: [0, 0, 0], t: 0, a: 0 }; if (q.t > 0) { q.t -= D; if (q.t <= 0) z.sb[i] = null; return; }
    let c = A.bodyAt(S, e.bi, V.mul(q.n, R + q.r)); const dv = V.sub(c, h.x), l = V.len(dv), touch = q.r + 0.55; let u = V.mtv(S.xf[e.bi].R, dv); u = V.sub(u, V.mul(q.n, V.dot(u, q.n))); const ul = V.len(u); u = ul > 1e-3 ? V.mul(u, 1 / ul) : A.perp(q.n);
    if (!h.lau && !h.dead && l < touch) { let hl = V.mtv(S.xf[e.bi].R, h.v); hl = V.sub(hl, V.mul(q.n, V.dot(hl, q.n))); const hs = V.len(hl), hv = V.dot(hl, u); if (hv > 0.5) { const g = V.norm(V.add(u, V.mul(hl, 1.5 / hs))), k = Math.max(V.dot(q.v, g), hs * 1.05); q.v = V.add(V.mul(g, k), V.mul(V.sub(q.v, V.mul(g, V.dot(q.v, g))), 0.6)); } else { const w = V.dot(q.v, u); q.v = V.add(q.v, V.mul(u, Math.max(0, 1.2 - w))); } /* あたった 向きと 走っている 向きの あいだへ ころがる：ねらいやすい */ q.n = V.norm(V.add(V.mul(q.n, R + q.r), V.mul(u, Math.min(0.3, touch - l)))); }
    if (h.spin > 0 && !(q.k > S.t) && l < q.r + 2) { q.v = V.mul(u, 9); q.k = S.t + 0.6; say(S, 'puckgo', c); }
    q.v = V.sub(q.v, V.mul(q.n, V.dot(q.v, q.n))); let s = V.len(q.v); if (s > 1e-3) { const ns = Math.max(0, s - 6 * D); q.v = V.mul(q.v, ns / s); s = ns; } const ds = s * D;
    if (ds > 1e-5) { const d = V.mul(q.v, 1 / s), ax = V.cross(q.n, d), a = ds / (R + q.r); q.n = V.norm(V.rodr(q.n, ax, a)); q.v = V.rodr(q.v, ax, a); q.a += ds / q.r; }
    c = A.bodyAt(S, e.bi, V.mul(q.n, R + q.r)); const hit = bump(S, e.bi, c, q.r * 0.86); if (hit) { let n = V.mtv(S.xf[e.bi].R, [hit[0], hit[1], hit[2]]); n = V.sub(n, V.mul(q.n, V.dot(n, q.n))); if (V.len(n) > 0.05) { n = V.norm(n); q.n = V.norm(V.add(V.mul(q.n, R + q.r), V.mul(n, hit[3]))); const w = V.dot(q.v, n); if (w < 0) q.v = V.sub(q.v, V.mul(n, w * 1.3)); } }
    let hot = 0; each(S, 'hotp', (j, w) => { if (w.bi === e.bi && A.acosD(V.clamp(V.dot(V.norm(w.l), q.n), -1, 1)) * R < w.rad) hot = 1; }); if (hot) { q.r = Math.max(0.5, q.r - ds * 0.16 - 0.05 * D); if (!(z.ht > S.t)) { z.ht = S.t + 0.5; say(S, 'hiss', c); } } else q.r = Math.min(e.max || 2, q.r + ds * (e.gw || 0.05));
    each(S, 'vent', (j, w) => { if (w.bi !== e.bi || S.flag[w.fl] || q.t > 0) return; const n = V.norm(w.l), a = A.acosD(V.clamp(V.dot(n, q.n), -1, 1)) * R; if (a > 1.3) return; if (q.r >= w.lo && q.r <= w.hi) { S.flag[w.fl] = 1; z.pl[j] = q.r; q.t = 1.4; S.cnt.coin += 3; say(S, 'plug', S.ep[j]); return; } if (q.kb > S.t) return; q.kb = S.t + 0.8; let o = V.sub(q.n, n); o = V.sub(o, V.mul(q.n, V.dot(o, q.n))); if (V.len(o) < 1e-3) o = A.perp(q.n); q.v = V.mul(V.norm(o), 7); say(S, q.r < w.lo ? 'small' : 'big', S.ep[j]); });
  }
  // カーリングの 石：うった 強さで 止まる ところが きまる（からだ＝近い、スピン＝遠い）
  function stone(S, i, e, z) {
    const h = S.h, D = A.DT, R = S.L.bodies[e.bi].r + 0.45, B = S.xf[e.bi]; let q = z.sb[i]; if (!q) q = z.sb[i] = { n: V.norm(e.l), v: [0, 0, 0], t: 0, a: 0, r: 0.6 }; if (q.t > 0) { q.t -= D; if (q.t <= 0) z.sb[i] = null; return; } if (q.in) return;
    const c = A.bodyAt(S, e.bi, V.mul(q.n, R)), dv = V.sub(c, h.x), l = V.len(dv); let s = V.len(q.v), u = V.mtv(B.R, dv); u = V.sub(u, V.mul(q.n, V.dot(u, q.n))); u = V.len(u) > 1e-3 ? V.norm(u) : A.perp(q.n);
    if (s < 0.5 && !h.lau && !h.dead && !(q.k > S.t)) { const hv = V.dot(V.mtv(B.R, h.v), u), k = h.spin > 0 && l < 2.4 ? 12.2 : l < 1.3 && hv > 1.5 ? 8.6 : 0; if (k) { let w = u, g = 0.94; each(S, 'mark', (j, m) => { if (S.flag[m.fl] || m.bi !== e.bi) return; const t = A.projT(V.mtv(B.R, V.sub(S.ep[j], c)), q.n), d = V.dot(t, u); if (d > g) { g = d; w = t; } }); /* 印の ほうへ 20度まで 手つだう */ q.v = V.mul(w, k); q.k = S.t + 0.5; s = k; say(S, 'puckgo', c); } }
    if (s <= 0) return; let dish = 0; each(S, 'mark', (j, m) => { if (!S.flag[m.fl] && m.bi === e.bi && V.len(V.sub(S.ep[j], c)) < (m.rad || 1.9) - 0.2) dish = 1; }); /* 印は くぼみ：ゆっくりなら おさまる */ const ns = Math.max(0, s - (dish && s < 7 ? 22 : 4) * D), ds = ns * D; if (ns <= 0) { q.v = [0, 0, 0]; let got = 0; each(S, 'mark', (j, m) => { if (got || S.flag[m.fl] || m.bi !== e.bi || V.len(V.sub(S.ep[j], c)) > (m.rad || 1.9) + 0.3) return; got = 1; q.in = 1; S.flag[m.fl] = 1; say(S, 'icelit', S.ep[j], 0); }); return; }
    const d = V.mul(q.v, 1 / s), ax = V.cross(q.n, d), a = ds / R; q.n = V.norm(V.rodr(q.n, ax, a)); q.v = V.mul(V.rodr(d, ax, a), ns); q.a += ds; const c2 = A.bodyAt(S, e.bi, V.mul(q.n, R)), hit = bump(S, e.bi, c2, 0.6);
    if (hit) { let n = V.mtv(B.R, [hit[0], hit[1], hit[2]]); n = V.sub(n, V.mul(q.n, V.dot(n, q.n))); if (V.len(n) > 0.05) { n = V.norm(n); q.n = V.norm(V.add(V.mul(q.n, R), V.mul(n, hit[3]))); const w = V.dot(q.v, n); if (w < 0) { q.v = V.sub(q.v, V.mul(n, w * 1.9)); say(S, 'clink', c2); } } }
    each(S, 'crack', (j, m) => { if (q.t > 0 || m.bi !== e.bi || V.len(V.sub(S.ep[j], c2)) > (m.rad || 1.3)) return; q.t = 1.2; say(S, 'splash', S.ep[j]); });
  }
  // ---------- すべり王：とっしんが 氷の 柱に あたると 目を まわす。雪の 上では とまってしまう ----------
  function charge(S, bo, e) {
    const R = S.L.bodies[e.bi].r; let hit = 0; each(S, 'post', (i, p) => { if (hit || S.flag[p.fl] || V.dot(V.norm(p.l), bo.d) < A.cosD(2.3 / R)) return; hit = 1; S.flag[p.fl] = 1; S.g.pb[p.fl] = 7; say(S, 'icebreak', S.ep[i]); });
    if (!hit) each(S, 'brk', (i, p) => { if (hit || V.dot(V.norm(p.l), bo.d) < A.cosD((p.rad || 1.8) / R)) return; hit = 2; S.e[i] = 1; say(S, 'snowstop', S.ep[i]); }); return hit;
  }
  const scan = (L, m) => { m.fz = 1; m.k.wipe = L.ents.map((e, i) => (e.wipe ? i : -1)).filter(i => i >= 0); prep(L, m); };
  const api = { use, KIND, MOVE, scan, pos, fr, pound, spinStart, step, rail, along, nearest, shadeAt, charge, Z, lee, sqPh, SQ };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyFrost = api;
})(typeof window !== 'undefined' ? window : globalThis);
