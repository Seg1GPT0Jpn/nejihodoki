// ぐるぐる星わたり：ふかい うみの みぞの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyAbyss
// ---------------------------------------------------------------------------------
// テーマは「深い 海 ＝ 重さ・暗さ・うた」。覚えている ことは S.g.ab（M(S)）。どれにも 時間せいげんは ない。
//   bls   おもり真珠（もった 重さの 合計で 浮かぶ 深さが きまる。しまいの たなへ）
//   shf   かいがらの きがえ（おも貝・ばね貝・とげ貝。1つだけ。ぬいだ 所に のこる）
//   ane   いそぎんちゃく（ドスンで じぶんと となりが いっしょに ひらく・とじる）
//   gaz   ランタン魚の 見はり（あかりに 入らず、岩と こんぶに かくれて すすむ）
//   crn   ひきあげクレーン（やじるしの 台で うごかし、レバーで つかむ・おろす。体 crn）
//   fsh   食べっこ（ついてくる こざかなは、じぶんより 小さい 数の 魚だけ 食べられる）
//   jet   潮ふき穴（水の 力は ひらいた 穴で わけあう。ふたを して 高く のぼる）
//   unt   こんぶの もつれ（ねっこを うごかして、つるが 交わらない ように）
//   sng   うたの かい（リヴァイアサンの うたを おなじ じゅんで かえす）
//   whr   うず（まわされて、いい むきで とび出す）
//   nim   真珠とり（たこと かわりばんこ。さいごの 1つを とったら かち）
//   lie   うそつきの 貝（ほんとうを いう 貝の 数から、真珠の ありかを 見ぬく）
//   crb   かにとび（となりを とびこえると、とばれた かには 砂へ もぐる。1ぴき のこす）
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const TAU = Math.PI * 2;
  const KIND = {}, MOVE = {}, BK = { crn: 1 }; 'bls shf ane gaz crn fsh jet unt sng whr nim lie crb'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.ab || (S.g.ab = { bl: {}, sh: {}, an: {}, gz: {}, cr: {}, fs: {}, jt: {}, un: {}, sg: null, wh: null, wc: 0, nm: {}, li: {}, cb: {}, rd: null, nx: 0, pb: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]), by = (S, p, r, y) => flat(S, p) < r && Math.abs(p[1] - S.h.x[1]) < (y || 2.6);
  const win = (S, fl, n, p, x) => { if (!fl || S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; h.nd = 1; };
  const nearOf = (S, ps, r, y) => { let b = -1, d = r; ps.forEach((p, k) => { if (!p) return; const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < (y || 2.8)) { d = l; b = k; } }); return b; };
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; // むき 0:右 1:手まえ 2:左 3:おく
  const cp = (e, x, z, y) => [e.o[0] + x * e.c, e.o[1] + (y || 0), e.o[2] + z * e.c], cellAt = (e, p) => [Math.round((p[0] - e.o[0]) / e.c), Math.round((p[2] - e.o[2]) / e.c)], ch = (e, x, z) => (z < 0 || z >= e.map.length || x < 0 || x >= e.map[0].length ? ' ' : e.map[z][x]);
  // はばひろ さがし（まいしゅう おなじ こたえ）。てじゅんの さいしょの 1手を かえす ときにも つかう
  const search = (s0, next, goal, key, cap) => { let Q = [[s0, []]]; const seen = new Set([key(s0)]); while (Q.length) { const N = []; for (const [s, p] of Q) { if (goal(s)) return p; for (const [m, n] of next(s)) { const k = key(n); if (seen.has(k)) continue; seen.add(k); if (seen.size > (cap || 200000)) return null; N.push([n, p.concat([m])]); } } Q = N; } return null; };
  function scan(L) { L.bodies.forEach(b => { if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; }); }

  // ---------- もとの 所へ ふわりと もどす ----------
  const bring = (S, m, to) => { const h = S.h; m.rd = { a: h.x.slice(), b: to.slice(), t: 0, T: Math.max(0.6, Math.min(1.4, V.len(V.sub(to, h.x)) / 14)) }; air(h); };
  function carry(S, m) { const r = m.rd, h = S.h; r.t += A.DT; const f = Math.min(1, r.t / r.T), s = f * f * (3 - 2 * f), p = V.add(r.a, V.mul(V.sub(r.b, r.a), s)); h.x = V.add(p, [0, A.sinD(Math.PI * s) * 2.6, 0]); h.v = [0, 0, 0]; air(h); h.inv = Math.max(h.inv, 0.3); if (f >= 1) { m.rd = null; h.nd = 0; say(S, 'foamdrop', h.x); } }
  // 高さ y へ ゆっくり 近づける 水の 力（重力 26 を うちけす）
  const float = (h, y, k, mx) => { const w = V.clamp((y - h.x[1]) * k, -mx, mx); h.v[1] += V.clamp(w - h.v[1], -70 * A.DT, 70 * A.DT) + 26 * A.DT; h.fa = 0; h.as = 0; if (h.pound === 1) h.pound = 0; };

  // ---------- おもり真珠 ----------
  // e.o 水めんの まんなか, e.R たて穴の 半径, e.H 1だんの 深さ, e.lv いちばん 深い だん, e.cap もてる 数, e.al たな [{ d だん, p 場所 }], e.pr 真珠 [{ w 重さ, a たな }], e.ex 出口の たな
  const blQ = (m, i) => m.bl[i] || (m.bl[i] = { c: [] }), blW = (e, c) => Math.min(e.lv, c.reduce((s, k) => s + e.pr[k].w, 0)), blP = (e, k) => e.al[e.pr[k].a].p;
  const blNext = e => s => { const o = [], d = blW(e, s); e.pr.forEach((q, k) => { if (s.indexOf(k) < 0 && e.al[q.a].d === d) o.push([k, (s.length >= e.cap ? s.slice(1) : s).concat(k)]); }); if (s.length) o.push([-1, s.slice(1)]); return o; };
  const blPlan = (e, c) => search(c, blNext(e), s => blW(e, s) === e.al[e.ex].d, String);
  const inShaft = (S, e, r) => hy(S.h.x[0] - e.o[0], S.h.x[2] - e.o[2]) < r && S.h.x[1] < e.o[1] + 2.5 && S.h.x[1] > e.o[1] - e.lv * e.H - 6;
  function pearl(S, m) { let done = 0; each(S, 'bls', (i, e) => { if (done || S.flag[e.fl] || !inShaft(S, e, e.R + 5.5)) return; const q = blQ(m, i), k = nearOf(S, e.pr.map((_, n) => (q.c.indexOf(n) >= 0 ? null : blP(e, n))), 2.4, 2); done = 1; if (k >= 0) { if (q.c.length >= e.cap) q.c.shift(); q.c.push(k); say(S, 'pearlin', S.h.x, blW(e, q.c)); return; } if (!q.c.length) { say(S, 'pearlno', S.h.x); return; } q.c.shift(); say(S, 'pearlout', S.h.x, blW(e, q.c)); }); return done; }
  function shaft(S, m) { const h = S.h; for (const i of S.L.gm.k.bls || []) { const e = S.L.ents[i]; if (S.act.indexOf(i) < 0 || h.lau || h.dead) continue; const q = blQ(m, i), x = e.al[e.ex].p; if (h.on >= 0 && !S.flag[e.fl] && by(S, x, 2.3, 1.4)) win(S, e.fl, 'pearlok', x); if (h.on >= 0 || !inShaft(S, e, e.R) || h.x[1] > e.o[1] + 0.5) { if (h.on >= 0) q.w = 0; continue; } if (!q.w) { q.w = 1; say(S, 'splashin', h.x); } float(h, e.o[1] - blW(e, q.c) * e.H, 2.2, 6.2); } }

  // ---------- かいがらの きがえ ----------
  // e.nd 場所, e.ed [[a, b, t]] t 1 ながれ（おも貝）2 かべ（ばね貝）3 うに（とげ貝）, e.s0 はじめに ある 貝, e.gl つく 所
  const shQ = (m, i, e) => m.sh[i] || (m.sh[i] = { s: e.s0.slice(), h: 0, at: 0 }), shNext = e => s => { const o = []; if (s.s[s.at] || s.h) { const n = s.s.slice(); n[s.at] = s.h; o.push([-1, { s: n, h: s.s[s.at], at: s.at }]); } e.ed.forEach(([a, b, t]) => { if (t && t !== s.h) return; if (a === s.at) o.push([b, { s: s.s, h: s.h, at: b }]); if (b === s.at) o.push([a, { s: s.s, h: s.h, at: a }]); }); return o; }, shPlan = (e, q) => search({ s: q.s, h: q.h, at: q.at }, shNext(e), s => s.at === e.gl, s => s.s.join('') + s.h + '/' + s.at);
  function wear(S, m) { let done = 0; each(S, 'shf', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.nd, 2.3); if (k < 0) return; const q = shQ(m, i, e); done = 1; if (!q.s[k] && !q.h) { say(S, 'shellno', e.nd[k]); return; } const t = q.s[k]; q.s[k] = q.h; q.h = t; say(S, t ? 'shellon' : 'shelloff', e.nd[k], t); }); return done; }
  function shells(S, m) {
    const h = S.h; each(S, 'shf', (i, e) => { const q = shQ(m, i, e); if (S.flag[e.fl]) return; if (h.on >= 0) { const k = nearOf(S, e.nd, 2.6, 1.6); if (k >= 0) { q.at = k; if (k === e.gl) { q.h = 0; win(S, e.fl, 'shellok', e.nd[k]); return; } } }
      if (q.h === 2 && S.ev.some(v => v[0] === 'jump') && h.v[1] > 4 && flat(S, e.nd[q.at]) < 22) { h.v[1] = 17.8; h.jh = 0; say(S, 'shellspring', h.x); }
      for (const [a, b, t] of e.ed) { if ((t !== 1 && t !== 3) || t === q.h) continue; const p = e.nd[a], w = V.sub(e.nd[b], p), l = hy(w[0], w[2]), dx = w[0] / l, dz = w[2] / l, u = ((h.x[0] - p[0]) * dx + (h.x[2] - p[2]) * dz) / l, s = Math.abs((h.x[0] - p[0]) * dz - (h.x[2] - p[2]) * dx); if (u > 0.36 && u < 0.64 && s < 3 && h.x[1] > p[1] - 1 && h.x[1] < p[1] + 9) { say(S, t === 1 ? 'shellpush' : 'shellprick', h.x); bring(S, m, e.nd[q.at]); return; } } });
  }

  // ---------- いそぎんちゃく ----------
  const anQ = (m, i, e) => m.an[i] || (m.an[i] = e.map.map(r => [...r].map(c => (c === ' ' ? -1 : c === 'O' ? 1 : 0)))), anOk = q => q.every(r => r.every(v => v !== 0)), anHit = (q, x, z) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) { const r = q[z + b]; if (r && r[x + a] >= 0) r[x + a] = 1 - r[x + a]; } };
  const anPlan = q => { const c = []; q.forEach((r, z) => r.forEach((v, x) => { if (v >= 0) c.push([x, z]); })); let best = null; for (let b = 0; b < (1 << c.length); b++) { let n = 0; for (let k = b; k; k &= k - 1) n++; if (best && n >= best.length) continue; const w = q.map(r => r.slice()), l = c.filter((_, k) => b >> k & 1); for (const [x, z] of l) anHit(w, x, z); if (anOk(w)) best = l; } return best; };
  function bloom(S, m) { each(S, 'ane', (i, e) => { if (S.flag[e.fl]) return; const c = cellAt(e, S.h.x); if (ch(e, c[0], c[1]) === ' ' || Math.abs(S.h.x[1] - e.o[1]) > 2) return; const q = anQ(m, i, e), p = cp(e, c[0], c[1], 0.4); anHit(q, c[0], c[1]); say(S, 'anemone', p, q[c[1]][c[0]]); if (anOk(q)) win(S, e.fl, 'anemok', cp(e, (e.map[0].length - 1) / 2, (e.map.length - 1) / 2, 0.6)); }); }

  // ---------- ランタン魚の 見はり ----------
  // e.w [{ p 場所, a まんなかの むき, am ふれはば, T, o }] か [{ p, q はし, T, o }]（いったり きたり）。e.L あかりの 長さ, e.A はんぶんの 角, e.rk 岩 [[x, z, r]], e.kp こんぶ [[x, z, r]], e.sf もどる 所, e.gl 出口
  function gzP(e, k, t) { const w = e.w[k]; if (!w.q) { const a = w.a + w.am * A.sinD(TAU * (t / w.T + (w.o || 0))); return { p: w.p, d: [A.cosD(a), 0, A.sinD(a)] }; }
    const f = ((t / w.T + (w.o || 0)) % 1 + 1) % 1, tn = 0.14, go = 0.5 - tn, d0 = V.norm([w.q[0] - w.p[0], 0, w.q[2] - w.p[2]]); let u, a = 0; if (f < go) u = f / go; else if (f < 0.5) { u = 1; a = Math.PI * (f - go) / tn; } else if (f < 0.5 + go) { u = 1 - (f - 0.5) / go; a = Math.PI; } else { u = 0; a = Math.PI + Math.PI * (f - 0.5 - go) / tn; } const c = A.cosD(a), n = A.sinD(a); return { p: V.add(w.p, V.mul(V.sub(w.q, w.p), u)), d: [d0[0] * c - d0[2] * n, 0, d0[2] * c + d0[0] * n] }; }
  function lit(e, x, z, t, m0) { const mg = m0 || 0; for (let k = 0; k < e.w.length; k++) { const g = gzP(e, k, t), dx = x - g.p[0], dz = z - g.p[2], l = hy(dx, dz); if (l > e.L + mg || l < 0.3) continue; const c = (dx * g.d[0] + dz * g.d[2]) / l; if (c < A.cosD(e.A + (mg ? Math.min(0.5, mg / Math.max(1, l)) : 0))) continue; if (e.rk.some(r => { const u = V.clamp(((r[0] - g.p[0]) * dx + (r[1] - g.p[2]) * dz) / (l * l), 0, 1), q = hy(g.p[0] + dx * u - r[0], g.p[2] + dz * u - r[1]); return q < r[2] - (mg ? 0.35 : 0.05) && u > 0.02 && u < 1; })) continue; return k; } return -1; }
  function watch(S, m) { const h = S.h; each(S, 'gaz', (i, e) => { const q = m.gz[i] || (m.gz[i] = { u: 0, s: 0, by: -1 }); if (S.flag[e.fl] || m.rd || h.dead || h.lau) return; if (h.on >= 0) { const k = nearOf(S, e.sf, 2.2, 2); if (k > q.s) { q.s = k; say(S, 'gazsafe', e.sf[k], k); } if (by(S, e.gl, 2.4, 2)) { win(S, e.fl, 'gazok', e.gl); return; } }
      const hid = h.cr && e.kp.some(p => hy(p[0] - h.x[0], p[1] - h.x[2]) < p[2]); q.hid = hid ? 1 : 0; const by0 = hid || Math.abs(h.x[1] - e.o[1]) > 4 ? -1 : lit(e, h.x[0], h.x[2], S.t); if (by0 >= 0) { if (!(q.u > 0)) say(S, 'gazlook', h.x); q.by = by0; q.u += A.DT; if (q.u > 0.42) { q.u = 0; say(S, 'gazcaught', h.x); bring(S, m, e.sf[q.s]); } } else q.u = Math.max(0, q.u - A.DT * 1.5); }); }

  // ---------- ひきあげクレーン ----------
  // e.W, e.D ますの 数, e.s0 はじめの つみ荷（ますごとに [はこの 番号]）, e.ty はこの しゅるい, e.tg 見本（ますごとに しゅるいの ならび）, e.mx いちばん 高く, e.pd やじるしの 台 4つ, e.lv レバー, e.bh はこの 高さ
  const crQ = (m, i, e) => m.cr[i] || (m.cr[i] = { s: e.s0.map(a => a.slice()), x: 0, z: 0, h: -1, t: 0, dn: 0, b: [], cx: 0, cz: 0 }), crOk = (e, s) => s.every((a, k) => a.map(n => e.ty[n]).join('') === (e.tg[k] || []).join('')), crTop = e => e.mx * e.bh + 2.6;
  const crPlan = (e, q) => search({ s: q.s, h: q.h }, st => { const o = []; if (st.h < 0) st.s.forEach((a, k) => { if (a.length) o.push([k, { s: st.s.map((b, j) => (j === k ? b.slice(0, -1) : b)), h: a[a.length - 1] }]); }); else st.s.forEach((a, k) => { if (a.length < e.mx) o.push([k, { s: st.s.map((b, j) => (j === k ? b.concat(st.h) : b)), h: -1 }]); }); return o; }, s => s.h < 0 && crOk(e, s.s), s => s.s.map(a => a.map(n => e.ty[n]).join('')).join('|') + (s.h < 0 ? '' : '/' + e.ty[s.h]), 60000);
  function crane(S, m) { let done = 0; each(S, 'crn', (i, e) => { if (done || S.flag[e.fl] || !by(S, e.lv, 2.2)) return; done = 1; const q = crQ(m, i, e), k = q.z * e.W + q.x, p = [q.cx + e.o[0], e.o[1] + 1, q.cz + e.o[2]]; if (q.dn > 0) return; if (q.h < 0) { if (!q.s[k].length) { say(S, 'craneno', p); return; } q.h = q.s[k].pop(); say(S, 'cranegrab', p); } else { if (q.s[k].length >= e.mx) { say(S, 'craneno', p); return; } q.s[k].push(q.h); q.h = -1; say(S, 'cranedrop', p, q.s[k].length); if (crOk(e, q.s)) win(S, e.fl, 'craneok', p); } q.dn = 0.5; }); return done; }
  const crB = (e, q, n) => { if (q.h === n) return [q.cx, crTop(e) - 1.2, q.cz]; for (let k = 0; k < q.s.length; k++) { const j = q.s[k].indexOf(n); if (j >= 0) return [(k % e.W) * e.c, (j + 0.5) * e.bh, Math.floor(k / e.W) * e.c]; } return [0, 0, 0]; };
  function cranes(S, m) { for (const i of S.L.gm.k.crn || []) { if (S.act.indexOf(i) < 0) continue; const e = S.L.ents[i], q = crQ(m, i, e), D = A.DT; if (q.dn > 0) q.dn -= D; if (!S.flag[e.fl] && S.h.on >= 0 && !(q.dn > 0)) { const k = nearOf(S, e.pd, 1.05, 1.6); if (k >= 0) { q.t -= D; if (q.t <= 0 && Math.abs(q.cx - q.x * e.c) + Math.abs(q.cz - q.z * e.c) < 0.6) { const x = q.x + DX[k], z = q.z + DZ[k]; q.t = q.rp ? 0.2 : 0.55; q.rp = 1; if (x >= 0 && z >= 0 && x < e.W && z < e.D) { q.x = x; q.z = z; say(S, 'cranemove', e.pd[k]); } } } else { q.t = 0; q.rp = 0; } }
      const go = (a, b) => a + V.clamp(b - a, -9 * D, 9 * D); q.cx = go(q.cx, q.x * e.c); q.cz = go(q.cz, q.z * e.c); e.ty.forEach((_, n) => { const t = crB(e, q, n), b = q.b[n] || t; q.b[n] = [t[0], b[1] + V.clamp(t[1] - b[1], -14 * D, 14 * D), t[2]]; }); } }

  // ---------- 食べっこ ----------
  // e.f 魚 [{ n 数, x2 ばいの 貝, c 中心, r [よこ, おく], T, o, k ぬし }]。e.n0 こざかなの はじめの 数, e.rs やりなおしの すず
  const fsQ = (m, i, e, S) => m.fs[i] || (m.fs[i] = { n: e.n0, g: [], p: S ? S.h.x.slice() : [0, 0, 0], cd: 0, on: 0 }), fsP = (e, k, t) => { const f = e.f[k], a = TAU * (t / f.T + (f.o || 0)); return [f.c[0] + A.cosD(a) * f.r[0], f.c[1], f.c[2] + A.sinD(a) * f.r[1]]; };
  const fsPlan = (e, q) => search({ n: q.n, g: q.g }, s => e.f.map((f, k) => (s.g.indexOf(k) >= 0 || (!f.x2 && f.n >= s.n) ? null : [k, { n: f.x2 ? s.n * 2 : s.n + f.n, g: s.g.concat(k) }])).filter(Boolean), s => s.g.some(k => e.f[k].k), s => s.n + '/' + s.g.slice().sort((a, b) => a - b).join());
  const fsBack = (q, e) => { q.n = e.n0; q.g = []; q.cd = 1.4; };
  function fishBell(S, m) { let done = 0; each(S, 'fsh', (i, e) => { if (done || S.flag[e.fl] || !by(S, e.rs, 2.2)) return; done = 1; fsBack(fsQ(m, i, e, S), e); say(S, 'fishbell', e.rs); }); return done; }
  function fishes(S, m) { const h = S.h; each(S, 'fsh', (i, e) => { const q = fsQ(m, i, e, S), D = A.DT, in0 = hy(h.x[0] - e.o[0], h.x[2] - e.o[2]) < e.R && Math.abs(h.x[1] - e.o[1]) < 5; if (!in0) { q.on = 0; return; } if (!q.on) { q.on = 1; q.p = V.add(h.x, V.mul(h.fw, -1.6)); } const b = V.add(h.x, V.mul(h.fw, -1.7)), d = V.sub([b[0], e.o[1] + 1, b[2]], q.p); q.p = V.add(q.p, V.mul(d, Math.min(1, 7 * D))); if (q.cd > 0) { q.cd -= D; return; } if (S.flag[e.fl]) return;
      for (let k = 0; k < e.f.length; k++) { if (q.g.indexOf(k) >= 0) continue; const f = e.f[k], p = fsP(e, k, S.t); if (hy(p[0] - q.p[0], p[2] - q.p[2]) > (f.k ? 1.9 : 1.35)) continue; if (f.x2 || f.n < q.n) { q.g.push(k); q.n = f.x2 ? q.n * 2 : q.n + f.n; S.cnt.coin++; if (f.k) win(S, e.fl, 'fishok', p); else say(S, f.x2 ? 'fishtwice' : 'fisheat', p, q.n); } else { say(S, 'fishouch', p); fsBack(q, e); } return; } }); }

  // ---------- 潮ふき穴 ----------
  // e.hl 穴 [{ p, a たな }], e.fs たな [{ p, r }], e.T 水の 力, e.u 1あたりの 高さ, e.o0 はじめに ひらいた 穴, e.gl 出口の たな
  const jtQ = (m, i, e) => m.jt[i] || (m.jt[i] = e.o0.slice()), jtH = (e, q) => e.u * e.T / Math.max(1, q.reduce((a, b) => a + b, 0)), jtGo = (e, q, k, f) => { const F = e.fs[f], P = e.hl[k].p, d = Math.max(0, hy(P[0] - F.p[0], P[2] - F.p[2]) - F.r - 0.6); return !!q[k] && P[1] + jtH(e, q) - F.p[1] > 0.9 + 0.27 * d * d; }, jtDn = (e, a, b) => { const P = e.fs[a], Q = e.fs[b]; return a !== b && hy(P.p[0] - Q.p[0], P.p[2] - Q.p[2]) - P.r - Q.r < 5 && Q.p[1] < P.p[1] + 1.9; };
  const jtNext = e => s => { const o = []; e.hl.forEach((h, k) => { if (h.a !== s.f) return; if (!(s.q[k] && s.q.reduce((a, b) => a + b, 0) < 2)) { const n = s.q.slice(); n[k] = 1 - n[k]; o.push([['lid', k], { q: n, f: s.f }]); } e.fs.forEach((_, f) => { if (f !== s.f && jtGo(e, s.q, k, f)) o.push([['up', k, f], { q: s.q, f }]); }); }); e.fs.forEach((_, b) => { if (jtDn(e, s.f, b)) o.push([['down', b], { q: s.q, f: b }]); }); return o; }, jtPlan = (e, q, f) => search({ q, f }, jtNext(e), s => s.f === e.gl, s => s.q.join('') + s.f);
  function lid(S, m) { let done = 0; each(S, 'jet', (i, e) => { if (done || S.flag[e.fl] || S.h.on < 0) return; const k = nearOf(S, e.hl.map(h => h.p), 2.3, 1.6); if (k < 0) return; done = 1; const q = jtQ(m, i, e); if (q[k] && q.reduce((a, b) => a + b, 0) < 2) { say(S, 'jetno', e.hl[k].p); return; } q[k] = 1 - q[k]; say(S, q[k] ? 'jetopen' : 'jetlid', e.hl[k].p, q.reduce((a, b) => a + b, 0)); }); return done; }
  function jets(S, m) { const h = S.h; each(S, 'jet', (i, e) => { const q = jtQ(m, i, e), H = jtH(e, q); if (h.on >= 0 && !S.flag[e.fl] && by(S, e.fs[e.gl].p, e.fs[e.gl].r, 1.4)) win(S, e.fl, 'jetok', e.fs[e.gl].p); e.hl.forEach((o, k) => { if (!q[k] || flat(S, o.p) > 1.05) return; const y = h.x[1] - o.p[1]; if (y < -0.4 || y > H + 1.2 || h.lau || h.dead) return; if (h.on >= 0) { h.on = -1; h.cy = 0; h.jb = 0; say(S, 'jetride', h.x); } float(h, o.p[1] + H, 3.4, 11); }); }); }

  // ---------- こんぶの もつれ ----------
  // e.sp 岩 [[x, y, z]], e.s0 ねっこ → 岩, e.ed つる [[a, b]]
  const unQ = (m, i, e) => m.un[i] || (m.un[i] = { s: e.s0.slice(), h: -1 }), cr2 = (a, b, c) => (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]), hits = (a, b, c, d) => { const p = cr2(a, b, c), q = cr2(a, b, d), r = cr2(c, d, a), s = cr2(c, d, b), z = 0.4; if (Math.abs(p) < z && Math.abs(q) < z) { const f = v => Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]) ? v[0] : v[2], lo = Math.max(Math.min(f(a), f(b)), Math.min(f(c), f(d))), hi = Math.min(Math.max(f(a), f(b)), Math.max(f(c), f(d))); return hi - lo > 0.3; } return p * q < 0 && r * s < 0; };
  const cross = (e, s) => { const o = []; e.ed.forEach((a, i) => e.ed.forEach((b, j) => { if (j <= i) return; const P = k => e.sp[s[k]]; if (a.some(k => b.indexOf(k) >= 0)) { const c = a.find(k => b.indexOf(k) >= 0), x = a[0] === c ? a[1] : a[0], y = b[0] === c ? b[1] : b[0], u = V.sub(P(x), P(c)), v = V.sub(P(y), P(c)); if (Math.abs(u[0] * v[2] - u[2] * v[0]) < 0.4 && u[0] * v[0] + u[2] * v[2] > 0) o.push(i, j); return; } if (hits(P(a[0]), P(a[1]), P(b[0]), P(b[1]))) o.push(i, j); })); return o; };
  const unPlan = (e, s0) => search(s0, s => { const o = []; s.forEach((p, k) => e.sp.forEach((_, j) => { if (s.indexOf(j) < 0) o.push([[k, j], s.map((v, n) => (n === k ? j : v))]); })); return o; }, s => !cross(e, s).length, String, 40000);
  function kelp(S, m) { let done = 0; each(S, 'unt', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.sp, 2.1); if (k < 0) return; done = 1; const q = unQ(m, i, e), n = q.s.indexOf(k); if (q.h >= 0) { if (n >= 0 && n !== q.h) { say(S, 'kelpno', e.sp[k]); return; } const o = q.h; q.s[o] = k; q.h = -1; if (!cross(e, q.s).length) win(S, e.fl, 'kelpok', e.sp[k]); else say(S, 'kelpput', e.sp[k], cross(e, q.s).length); return; } if (n < 0) { say(S, 'kelpno', e.sp[k]); return; } q.h = n; say(S, 'kelptake', e.sp[k]); }); return done; }

  // ---------- うたの かい（ボス） ----------
  // e.bl かいの むき, e.sq だんかいごとの うた。q.st 0 うたっている 1 こたえを まつ 2 とどいた
  const NT = 0.72, sgP = (S, e, k, y) => { const f = S.xf[e.bi]; return V.add(f.p, V.mul(V.mv(f.R, e.bl[k]), S.L.bodies[e.bi].r + (y || 0.5))); };
  function song(S, m) { const bo = S.boss; if (!bo) return; each(S, 'sng', (i, e) => { const lost = Math.min(e.sq.length - 1, bo.hp0 - bo.hp); let q = m.sg; if (!q || q.l !== lost || (q.dn && bo.st === 'walk')) q = m.sg = { l: lost, s: e.sq[lost], k: 0, st: 0, t: -1.2, n: -1, w: 0, dn: 0 }; if (bo.st === 'stun') q.dn = 1; if (!bo.met || q.dn || /stun|hurt|dead|gone/.test(bo.st)) return; if (q.st === 2) { if (!/jump/.test(bo.st)) A.jab(S, V.norm(bo.d), 9); return; } if (q.st === 0) { q.t += A.DT; const n = Math.floor(q.t / NT); if (n > q.n && n >= 0) { q.n = n; if (n < q.s.length) say(S, 'songnote', sgP(S, e, q.s[n]), q.s[n]); else { q.st = 1; q.k = 0; say(S, 'songask', A.bossPos(S)); } } } }); }
  function horn(S, m) { let done = 0; if (!S.boss) return 0; each(S, 'sng', (i, e) => { const q = m.sg; if (!q || q.dn || q.st === 2) return; let k = -1; e.bl.forEach((_, n) => { if (V.len(V.sub(sgP(S, e, n), S.h.x)) < 2.5) k = n; }); if (k < 0) return; done = 1; const p = sgP(S, e, k); if (q.st === 0) { say(S, 'songwait', p, k); return; } if (q.s[q.k] === k) { q.k++; if (q.k === q.s.length) { q.st = 2; S.cnt.coin += 2; say(S, 'songfull', p, k); } else say(S, 'songhit', p, k); return; } q.w++; q.k = 0; q.st = 0; q.t = -1.3; q.n = -1; say(S, 'songmiss', p, k); }); return done; }

  // ---------- うず ----------
  // e.o まんなか, e.R つかまる 広さ, e.r まわる 半径, e.w はやさ（むきつき）, e.mv [むき, 時間, ずれ] うごく うず
  const whP = (S, e) => (e.mv ? V.add(e.o, V.mul(e.mv[0], A.sinD(TAU * (S.t / e.mv[1] + (e.mv[2] || 0))))) : e.o);
  function whirls(S, m, inp) { const h = S.h, L = S.L; if (m.wc > 0) m.wc -= A.DT; if (h.dead || h.lau) { m.wh = null; return; } const j = (inp.bt & 1) && !(m.pb & 1); if (m.wh) { const q = m.wh, e = L.ents[q.i], c = whP(S, e); q.t += A.DT; const cs = A.cosD(e.w * A.DT), sn = A.sinD(e.w * A.DT), u = q.u = V.norm([q.u[0] * cs - q.u[2] * sn, 0, q.u[2] * cs + q.u[0] * sn]), tn = V.mul([-u[2], 0, u[0]], Math.sign(e.w)); q.r += (e.r - q.r) * Math.min(1, 5 * A.DT); h.x = V.add(c, [u[0] * q.r, 0.35, u[2] * q.r]); h.v = [0, 0, 0]; h.fw = tn; air(h); if (j && q.t > 0.25) { m.wh = null; m.wc = 0.45; h.nd = 0; h.v = V.add(V.mul(tn, e.v || 9.4), [0, 10.6, 0]); say(S, 'whirlout', h.x); } return; }
    if (m.wc > 0 || h.on >= 0) return; each(S, 'whr', (i, e) => { if (m.wh) return; const c = whP(S, e), dx = h.x[0] - c[0], dz = h.x[2] - c[2], l = hy(dx, dz), y = h.x[1] - c[1]; if (l < e.R && y < 1.1 && y > -1.6 && h.v[1] < 3) { m.wh = { i, u: l > 0.05 ? [dx / l, 0, dz / l] : [1, 0, 0], r: Math.max(0.6, l), t: 0 }; say(S, 'whirlin', c); } }); }

  // ---------- 真珠とり ----------
  // e.rd [{ h 山, mx 1かいに とれる 数, ai 0 のんびり 1 ほんき }], e.pd 台 [{ p, j 山, a 数 }]
  const nmQ = (m, i, e) => m.nm[i] || (m.nm[i] = { r: 0, h: e.rd[0].h.slice(), st: 0, t: 0, w: 0, lt: 0 }), nmGood = (h, mx) => { const memo = {}, f = a => { const k = a.join(); if (memo[k] !== undefined) return memo[k]; memo[k] = null; for (let j = 0; j < a.length; j++) for (let n = 1; n <= Math.min(mx, a[j]); n++) { const b = a.slice(); b[j] -= n; if (!f(b)) { memo[k] = [j, n]; return memo[k]; } } return memo[k]; }; return f(h); }; // 山 → かてる 1手（ない ときは null）
  function take(S, m) { let done = 0; each(S, 'nim', (i, e) => { if (done || S.flag[e.fl]) return; const q = nmQ(m, i, e), r = e.rd[q.r], k = nearOf(S, e.pd.map(d => (d.j < r.h.length && d.a <= r.mx ? d.p : null)), 1.7); if (k < 0) return; done = 1; const d = e.pd[k]; if (q.st) return; if (q.h[d.j] < d.a) { say(S, 'nimno', d.p); return; } q.h[d.j] -= d.a; q.lt = d.a; if (q.h.every(v => !v)) { q.r++; q.w = 0; S.cnt.coin += 2; if (q.r === e.rd.length) { q.r--; win(S, e.fl, 'nimok', e.o); } else { q.st = 3; q.t = 1.3; say(S, 'nimround', e.o, q.r); } return; } q.st = 1; q.t = 1.4; say(S, 'nimtake', d.p, d.a); }); return done; }
  function octo(S, m) { each(S, 'nim', (i, e) => { const q = nmQ(m, i, e); if (!q.st || S.flag[e.fl]) return; q.t -= A.DT; if (q.t > 0) return; const r = e.rd[q.r]; if (q.st === 1) { const g = r.ai && q.w < 2 ? nmGood(q.h, r.mx) : null, j = g ? g[0] : q.h.findIndex(v => v > 0), n = g ? g[1] : 1; q.h[j] -= n; q.lt = -n; if (q.h.every(v => !v)) { q.st = 2; q.t = 1.8; q.w++; say(S, 'nimlose', e.o); } else { q.st = 0; say(S, 'nimocto', e.o, n); } } else { q.h = r.h.slice(); q.st = 0; q.lt = 0; say(S, 'nimset', e.o); } }); }

  // ---------- うそつきの 貝 ----------
  // e.rd だんかいごとの もんだい [[{ c 貝の ことば [さす 貝, ある？], t ほんとうの 数, s こたえ }, …]]
  const liQ = (m, i) => m.li[i] || (m.li[i] = { r: 0, v: 0, st: 0, t: 0, k: -1 }), liTrue = (z, s) => z.c.filter(([a, y]) => (a === s) === !!y).length, liP = (e, n, k) => { const a = TAU * k / n - Math.PI / 2; return [e.o[0] + A.cosD(a) * e.R, e.o[1] + 0.5, e.o[2] + A.sinD(a) * e.R]; };
  function guess(S, m) { let done = 0; each(S, 'lie', (i, e) => { if (done || S.flag[e.fl]) return; const q = liQ(m, i), z = e.rd[q.r][q.v], n = z.c.length, k = nearOf(S, z.c.map((_, j) => liP(e, n, j)), 2.2); if (k < 0) return; done = 1; if (q.st) return; const p = liP(e, n, k); q.k = k; if (k === z.s) { S.cnt.coin += 2; if (q.r + 1 === e.rd.length) { q.st = 9; win(S, e.fl, 'shelltrue', p); } else { q.st = 1; q.t = 1.5; say(S, 'shellgood', p); } } else { q.st = 2; q.t = 2.2; say(S, 'shellsnap', p); } }); return done; }
  function oysters(S, m) { each(S, 'lie', (i, e) => { const q = liQ(m, i); if (!q.st || q.st === 9) return; q.t -= A.DT; if (q.t > 0) return; if (q.st === 1) { q.r++; q.v = 0; } else q.v = (q.v + 1) % e.rd[q.r].length; q.st = 0; q.k = -1; say(S, 'shellnew', e.o); }); }

  // ---------- かにとび ----------
  // e.map 'c' かに '.' あいた 所。e.rs やりなおしの すず
  const cbQ = (m, i, e) => m.cb[i] || (m.cb[i] = { s: e.map.reduce((a, r, z) => a.concat([...r].map((c, x) => (c === 'c' ? [x, z] : null)).filter(Boolean)), []), j: null, u: [] }), cbHop = (e, s, k, d) => { const [x, z] = s[k], mx = x + DX[d], mz = z + DZ[d], tx = x + 2 * DX[d], tz = z + 2 * DZ[d], o = s.findIndex(c => c[0] === mx && c[1] === mz); if (o < 0 || ch(e, tx, tz) === ' ' || s.some(c => c[0] === tx && c[1] === tz)) return null; return { s: s.map((c, n) => (n === k ? [tx, tz] : c)).filter((_, n) => n !== o), o: s[o], f: [x, z], t: [tx, tz] }; };
  const cbPlan = (e, s) => search(s, q => { const o = []; q.forEach((_, k) => { for (let d = 0; d < 4; d++) { const n = cbHop(e, q, k, d); if (n) o.push([[q[k], d], n.s]); } }); return o; }, q => q.length === 1, q => q.map(c => c.join('.')).sort().join('|'));
  function crab(S, m) { let done = 0; each(S, 'crb', (i, e) => { if (done || S.flag[e.fl]) return; if (by(S, e.rs, 2.1)) { done = 1; delete m.cb[i]; say(S, 'crabbell', e.rs); return; } const q = cbQ(m, i, e), k = nearOf(S, q.s.map(c => cp(e, c[0], c[1], 0.5)), 2.2, 1.8); if (k < 0) return; done = 1; const p = cp(e, q.s[k][0], q.s[k][1], 0.6), dx = p[0] - S.h.x[0], dz = p[2] - S.h.x[2], d = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 0 : 2) : dz > 0 ? 1 : 3, n = cbHop(e, q.s, k, d); if (!n) { say(S, 'crabno', p); return; } q.s = n.s; q.j = { f: n.f, t: n.t, o: n.o, at: S.t }; if (q.s.length === 1) win(S, e.fl, 'crabok', cp(e, n.t[0], n.t[1], 0.6)); else say(S, 'crabhop', p, q.s.length); }); return done; }

  // ---------- からだ ----------
  function values(S) { const m = M(S), K = S.L.gm.k; if (K.crn) cranes(S, m); }
  const hidden = () => false;
  function xf(S, b, f) { const g = b.mg, m = S.g && S.g.ab, i = g.ei, e = S.L.ents[i], q = m && m.cr[i], p = q && q.b[g.n] ? q.b[g.n] : crB(e, { s: e.s0, h: -1 }, g.n); return { p: V.add(e.o, p), R: f.R }; }

  // ---------- スピン・ドスン・まいコマ ----------
  function spinStart(S) { const m = M(S), K = S.L.gm.k; if (m.rd || m.wh || m.nx > S.t) return; m.nx = S.t + 0.25; if (K.bls && pearl(S, m)) return; if (K.shf && wear(S, m)) return; if (K.crn && crane(S, m)) return; if (K.fsh && fishBell(S, m)) return; if (K.jet && lid(S, m)) return; if (K.unt && kelp(S, m)) return; if (K.sng && horn(S, m)) return; if (K.nim && take(S, m)) return; if (K.lie && guess(S, m)) return; if (K.crb) crab(S, m); }
  function pound(S) { const m = M(S), K = S.L.gm.k; if (K.ane) bloom(S, m); }
  function step(S, mag, inp) {
    const m = M(S), K = S.L.gm.k, h = S.h; if (S.g.bk || h.dead || S.ev.some(q => q[0] === 'launch')) { if (m.rd || m.wh) h.nd = 0; m.rd = null; m.wh = null; }
    if (m.rd) carry(S, m); else { if (K.shf) shells(S, m); if (K.gaz) watch(S, m); } if (K.bls) shaft(S, m); if (K.fsh) fishes(S, m); if (K.jet) jets(S, m); if (K.sng) song(S, m); if (K.whr) whirls(S, m, inp || { bt: 0 }); if (K.nim) octo(S, m); if (K.lie) oysters(S, m); m.pb = (inp && inp.bt) || 0;
  }
  const pos = () => null;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, DX, DZ, hy, cp, cellAt, at: ch, search, blQ, blW, blP, blPlan, shQ, shPlan, anQ, anOk, anHit, anPlan, gzP, lit, crQ, crOk, crPlan, crTop, fsQ, fsP, fsPlan, jtQ, jtH, jtGo, jtDn, jtPlan, unQ, cross, unPlan, NT, sgP, whP, nmQ, nmGood, liQ, liTrue, liP, cbQ, cbHop, cbPlan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyAbyss = api;
})(typeof window !== 'undefined' ? window : globalThis);
