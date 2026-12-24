// ぐるぐる星わたり：すなの さばくの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyDune
// ---------------------------------------------------------------------------------
// テーマは「砂 ＝ かくす・ながれる・うまる」。覚えている ことは S.g.du（M(S)）。どれにも 時間せいげんは ない。
//   sdc   砂の かいだん（せんを ひねると、はしらの 砂が となりへ 1だん ながれる。体 sdc）
//   dgf   うずもれた 都（ドスンで ほる。石の 数字から、うまった しるしを あてる）
//   rkr   ころがる 岩（じぶんと 一れつに なると ころがって くる。よけて、穴へ さそう）
//   cpt   とぶ じゅうたん（まん中から ずれて 立った 方へ すすむ。体 cpt）
//   mrz   しんきろう（かげの ない 門・じぶんに ついて うごく 門は にせもの）
//   wsk   みずぶくろ（ますを 1つ すすむと 水が 1つ へる。いずみで くむ）
//   wmb   ワームの のりつぎ（穴から 穴へ とぶ せなかに のる。体 wmb）
//   stp   石の あし（ついて きて、下で 立ちどまると ドシン。体 stp）
//   ddv   つむじ風（まきあげられて、ふわりと おりる）
//   jsh   つぼの いれかえ（ルミが 入った つぼを 目で おう）
//   crv   らくだの ならべかえ（うしろの らくだしか つれだせない）
//   gph   すなネズミ（穴を ふさいで 行き先を なくす）
//   wjr   水がめ（ボス：となりの 砂を どろに かえる。しるし mud0〜）
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const TAU = Math.PI * 2, U = [0, 1, 0];
  const KIND = {}, MOVE = {}, BK = { sdc: 1, cpt: 1, wmb: 1, stp: 1 }; 'sdc dgf rkr cpt mrz wsk wmb stp ddv jsh crv gph wjr'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.du || (S.g.du = { sd: {}, dg: {}, rk: {}, cp: {}, mr: {}, ws: {}, st: {}, js: {}, cr: {}, gp: {}, jr: {}, rd: null, tw: null, fl: 0, nx: 0, tc: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]), by = (S, p, r, y) => flat(S, p) < r && Math.abs(p[1] - S.h.x[1]) < (y || 2.6);
  const win = (S, fl, n, p, x) => { if (!fl || S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; h.nd = 1; };
  const nearOf = (S, ps, r, y) => { let b = -1, d = r; ps.forEach((p, k) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < (y || 2.8)) { d = l; b = k; } }); return b; };
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; // むき 0:右 1:手まえ 2:左 3:おく
  function scan(L, m) { L.bodies.forEach(b => { if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; }); for (const k of ['cpt', 'wmb', 'stp']) for (const i of m.k[k] || []) { const e = L.ents[i]; e.bo = L.idx[e.body]; } }

  // ---------- もとの 所へ、つむじ風が はこんで もどす ----------
  const bring = (S, m, to) => { const h = S.h; m.rd = { a: h.x.slice(), b: to.slice(), t: 0, T: Math.max(0.6, Math.min(1.4, V.len(V.sub(to, h.x)) / 14)) }; air(h); };
  function carry(S, m) { const r = m.rd, h = S.h; r.t += A.DT; const f = Math.min(1, r.t / r.T), s = f * f * (3 - 2 * f), p = V.add(r.a, V.mul(V.sub(r.b, r.a), s)); h.x = V.add(p, [0, A.sinD(Math.PI * s) * 2.4, 0]); h.v = [0, 0, 0]; air(h); h.inv = Math.max(h.inv, 0.3); if (f >= 1) { m.rd = null; h.nd = 0; say(S, 'dustdrop', h.x); } }

  // ---------- 砂の かいだん ----------
  // e.h0 はじめの 高さ, e.tap [[から, へ, …], …], e.at せんの 場所, e.cap いちばん 上
  const SU = 1.85, sdQ = (m, i, e) => m.sd[i] || (m.sd[i] = { h: e.h0.slice(), a: e.h0.slice(), tm: -9, tk: -1 });
  const pourOk = (e, h, k) => { const t = e.tap[k]; return h[t[0]] >= t.length - 1 && t.slice(1).every(j => h[j] < e.cap); };
  const stairOk = (e, h) => { for (let j = 0; j < h.length; j++) { if (h[j] > 1) continue; let l = h[j], ok = 1; for (const x of h.slice(j + 1).concat([e.H])) { if (x - l > 1) { ok = 0; break; } l = x; } if (ok) return j + 1; } return 0; }; // なん本めから のぼれるか
  function pour(S, m) { let done = 0; each(S, 'sdc', (i, e) => { if (done) return; const k = nearOf(S, e.at, 2.2); if (k < 0) return; done = 1; const q = sdQ(m, i, e), t = e.tap[k]; if (!pourOk(e, q.h, k)) { say(S, 'sandno', e.at[k]); return; } q.h[t[0]] -= t.length - 1; for (const j of t.slice(1)) q.h[j]++; q.tm = S.t; q.tk = k; say(S, 'sandpour', e.at[k], q.h[t[1]]); if (stairOk(e, q.h)) say(S, 'sandstep', e.at[k]); }); return done; }
  function columns(S, m) { for (const i of S.L.gm.k.sdc || []) { if (S.act.indexOf(i) < 0) continue; const e = S.L.ents[i], q = sdQ(m, i, e); q.a = q.a.map((v, k) => v + V.clamp(q.h[k] - v, -1.5 * A.DT, 1.5 * A.DT)); } }

  // ---------- うずもれた 都 ----------
  // e.sl うまった しるし [[x, z], …], e.md 0:いちばん 近い しるしまでの 歩数 1:まわり 8ますの しるしの 数, e.kp いちどに あいて いられる 穴の 数
  const dgQ = (m, i) => m.dg[i] || (m.dg[i] = { o: [], f: [] }), dgP = (e, x, z) => [e.o[0] + (x - (e.nx - 1) / 2) * e.c, e.o[1], e.o[2] + (z - (e.k2 - 1) / 2) * e.c];
  const dgCell = (e, p) => { const x = Math.round((p[0] - e.o[0]) / e.c + (e.nx - 1) / 2), z = Math.round((p[2] - e.o[2]) / e.c + (e.k2 - 1) / 2); return x >= 0 && z >= 0 && x < e.nx && z < e.k2 && Math.abs(p[1] - e.o[1]) < 2 ? [x, z] : null; };
  const dgNum = (e, q, x, z) => { let b = 99, n = 0; e.sl.forEach((s, k) => { if (q.f.indexOf(k) >= 0) return; const a = Math.abs(s[0] - x), c = Math.abs(s[1] - z); b = Math.min(b, a + c); if (Math.max(a, c) === 1) n++; }); return e.md ? n : b; };
  function dig(S, m) { each(S, 'dgf', (i, e) => { if (S.flag[e.fl]) return; const c = dgCell(e, S.h.x); if (!c) return; const q = dgQ(m, i), p = dgP(e, c[0], c[1]), k = e.sl.findIndex((s, n) => s[0] === c[0] && s[1] === c[1] && q.f.indexOf(n) < 0); if (k >= 0) { q.f.push(k); q.o = q.o.filter(o => o[0] !== c[0] || o[1] !== c[1]); S.cnt.coin += 3; if (q.f.length === e.sl.length) win(S, e.fl, 'digok', p); else say(S, 'digseal', p, q.f.length); return; } if (e.sl.some(s => s[0] === c[0] && s[1] === c[1])) return; if (!q.o.some(o => o[0] === c[0] && o[1] === c[1])) { S.cnt.coin++; q.o.push([c[0], c[1], S.t]); if (q.o.length > e.kp) q.o.shift(); } say(S, 'digstone', p, dgNum(e, q, c[0], c[1])); }); }

  // ---------- ころがる 岩 ----------
  // e.map：# かべ  % われる かべ  O 穴。st 0 まつ 1 ふるえる 2 ころがる 3 穴に おちた
  const RR = 1.25, rkQ = (m, i, e) => m.rk[i] || (m.rk[i] = { x: e.r0[0], z: e.r0[1], st: 0, t: 0.8, d: 0, s: 0, ro: 0 }), rP = (e, x, z, y) => [e.o[0] + x * e.c, e.o[1] + (y || 0), e.o[2] + z * e.c];
  const crk = (e, x, z) => e.fl + 'k' + x + '_' + z, rcell = (S, e, x, z) => { if (z < 0 || z >= e.map.length || x < 0 || x >= e.map[0].length) return '#'; const c = e.map[z][x]; return c === '%' && S.flag[crk(e, x, z)] ? '.' : c; };
  const inLine = (S, e, q) => { const h = S.h, X = (h.x[0] - e.o[0]) / e.c, Z = (h.x[2] - e.o[2]) / e.c, a = X - q.x, b = Z - q.z, w = 1.15 / e.c; if (Math.abs(h.x[1] - e.o[1]) > 3) return -1; const d = Math.abs(b) < w && Math.abs(a) > 0.5 ? (a > 0 ? 0 : 2) : Math.abs(a) < w && Math.abs(b) > 0.5 ? (b > 0 ? 1 : 3) : -1; if (d < 0) return -1; const n = Math.round(d % 2 ? Math.abs(b) : Math.abs(a)); for (let k = 1; k <= n; k++) if ('#%O'.indexOf(rcell(S, e, q.x + DX[d] * k, q.z + DZ[d] * k)) >= 0) return -1; return d; };
  function rocks(S, m) {
    const h = S.h, D = A.DT; each(S, 'rkr', (i, e) => { const q = rkQ(m, i, e); if (q.st === 3 || h.lau || h.dead) return; const g = rP(e, q.x + DX[q.d] * q.s, q.z + DZ[q.d] * q.s, RR), dx = h.x[0] - g[0], dz = h.x[2] - g[2], l = hy(dx, dz), hit = l < RR + 0.55 && Math.abs(h.x[1] - g[1]) < RR + 0.6;
      if (hit) { if (q.st === 2 && (dx * DX[q.d] + dz * DZ[q.d]) > 0.2) { if (A.hurt(S, g)) say(S, 'rockhit', h.x); } else if (l > 1e-3) { const f = (RR + 0.55) / l; h.x = [g[0] + dx * f, h.x[1], g[2] + dz * f]; } }
      if (q.st === 0) { q.t = Math.max(0, q.t - D); const d = inLine(S, e, q); if (d < 0 || q.t > 0 || (d !== q.d && q.u > 0)) { q.u = 0; if (d >= 0) q.d = d; return; } q.d = d; q.u = (q.u || 0) + D; if (q.u > 0.4) { q.u = 0; q.s = 0; const c = rcell(S, e, q.x + DX[d], q.z + DZ[d]); if (c === '#') return; q.st = 1; q.t = 0.6; say(S, 'rockwake', g); } return; }
      if (q.st === 1) { q.t -= D; if (q.t <= 0) { q.st = 2; q.v = 2; say(S, 'rockgo', g); } return; }
      q.v = Math.min(11, q.v + 16 * D); q.s += q.v * D / e.c; q.ro += q.v * D / RR; while (q.s >= 1) { q.s -= 1; q.x += DX[q.d]; q.z += DZ[q.d]; if (rcell(S, e, q.x, q.z) === 'O') { q.s = 0; q.st = 3; q.tm = S.t; win(S, e.fl, 'rockin', rP(e, q.x, q.z, 0.5)); return; } }
      const c = rcell(S, e, q.x + DX[q.d], q.z + DZ[q.d]); if (c === '#' || c === '%') { q.s = 0; q.st = 0; q.t = 0.5; const w = rP(e, q.x + DX[q.d] * 0.6, q.z + DZ[q.d] * 0.6, 1); if (c === '%') { S.flag[crk(e, q.x + DX[q.d], q.z + DZ[q.d])] = 1; S.cnt.coin += 2; say(S, 'rockcrack', w); } else say(S, 'rockbump', w); } });
  }
  const rockBack = (S, m) => { let done = 0; each(S, 'rkr', (i, e) => { if (done || S.flag[e.fl] || !by(S, e.rs, 2.4)) return; done = 1; m.rk[i] = null; e.map.forEach((r, z) => [...r].forEach((c, x) => { if (c === '%') delete S.flag[crk(e, x, z)]; })); say(S, 'rockback', e.rs); }); return done; };

  // ---------- とぶ じゅうたん ----------
  const CH = 1.75, cpQ = (m, i, e) => m.cp[i] || (m.cp[i] = { p: e.dock.slice(), v: [0, 0], of: 0, n: e.st.map(() => 0), go: 0 });
  function carpets(S, m) {
    const h = S.h, D = A.DT; for (const i of S.L.gm.k.cpt || []) { const e = S.L.ents[i]; if (S.act.indexOf(i) < 0) continue; const q = cpQ(m, i, e), on = h.on === e.bo && !h.dead && !h.lau; if (S.g.bk) { q.p = e.dock.slice(); q.v = [0, 0]; q.of = 0; continue; } q.of = on ? 0 : q.of + D;
      if (on && !q.go) { q.go = 1; say(S, 'carpgo', h.x); } let tx = 0, tz = 0; if (on) { const dx = h.x[0] - q.p[0], dz = h.x[2] - q.p[1], l = hy(dx, dz); if (l > 0.42) { const s = Math.min(1, (l - 0.42) / 0.8) * e.v / l; tx = dx * s; tz = dz * s; } }
      if (q.of > 2.6) { const dx = e.dock[0] - q.p[0], dz = e.dock[1] - q.p[1], l = hy(dx, dz); if (l < 0.25) { q.p = e.dock.slice(); q.v = [0, 0]; q.go = 0; } else { const s = Math.min(l / D, 13); q.p = [q.p[0] + dx / l * s * D, q.p[1] + dz / l * s * D]; } continue; }
      const a = 1 - Math.max(0, 1 - 3.2 * D); q.v = [q.v[0] + (tx - q.v[0]) * a, q.v[1] + (tz - q.v[1]) * a]; let x = q.p[0] + q.v[0] * D, z = q.p[1] + q.v[1] * D; const b = e.bx; if (x < b[0] || x > b[1]) { x = V.clamp(x, b[0], b[1]); q.v[0] = 0; } if (z < b[2] || z > b[3]) { z = V.clamp(z, b[2], b[3]); q.v[1] = 0; }
      for (const r of e.rk) { const dx = x - r[0], dz = z - r[1], l = hy(dx, dz), R = r[2] + CH; if (l >= R || l < 1e-3) continue; const n = [dx / l, dz / l], vn = q.v[0] * n[0] + q.v[1] * n[1]; x = r[0] + n[0] * R; z = r[1] + n[1] * R; if (vn < 0) { const k = vn < -2 ? 1.7 : 1; q.v = [q.v[0] - n[0] * vn * k, q.v[1] - n[1] * vn * k]; if (vn < -2) say(S, 'carpbump', [x, e.y, z]); } } q.p = [x, z];
      e.st.forEach((s, k) => { if (q.n[k] || !on || hy(s[0] - x, s[1] - z) > 2.3) return; q.n[k] = 1; const c = q.n.reduce((a, b) => a + b, 0); say(S, 'carplamp', [s[0], e.y + 1.4, s[1]], c); if (c === e.st.length) win(S, e.fl, 'carpok', h.x); }); }
  }

  // ---------- しんきろう ----------
  // e.g 門の 場所, e.sets [[やく, …], …]。やく 0:ほんもの 1:かげが ない 2:ついて うごく 3:りょうほう 4:はたが ぎゃくむき
  const mrQ = (m, i) => m.mr[i] || (m.mr[i] = { s: 0, t: 0, k: -1 }), role = (e, q, k) => e.sets[q.s % e.sets.length][k];
  const gateP = (S, e, q, k) => { const p = e.g[k], r = role(e, q, k); if (r !== 2 && r !== 3) return p; const w = 0.3; return [p[0] + V.clamp((S.h.x[0] - e.o[0]) * w, -3, 3), p[1], p[2] + V.clamp((S.h.x[2] - e.o[2]) * w, -3, 3)]; };
  function gates(S, m) { const h = S.h; each(S, 'mrz', (i, e) => { const q = mrQ(m, i); if (S.flag[e.fl] || h.lau || h.dead) return; if (q.t > 0) { q.t -= A.DT; if (q.t <= 0) { q.s++; q.k = -1; say(S, 'mirback', e.o); } return; } for (let k = 0; k < e.g.length; k++) { const p = gateP(S, e, q, k); if (!by(S, p, 1.3, 3)) continue; if (role(e, q, k) === 0) win(S, e.fl, 'mirok', p); else { q.t = 1.6; q.k = k; say(S, 'mirfade', p); } return; } }); }

  // ---------- みずぶくろ ----------
  const wsQ = (m, i, e) => m.ws[i] || (m.ws[i] = { c: null, w: e.cap, u: {}, o: wfind(e, 'S') }), wfind = (e, c) => { for (let z = 0; z < e.map.length; z++) { const x = e.map[z].indexOf(c); if (x >= 0) return [x, z]; } return [0, 0]; }, wp = (e, x, z, y) => [e.o[0] + x * e.c, e.o[1] + (y || 0), e.o[2] + z * e.c];
  const wat = (e, x, z) => (z < 0 || z >= e.map.length || x < 0 || x >= e.map[0].length ? ' ' : e.map[z][x]);
  function thirst(S, m) {
    const h = S.h; each(S, 'wsk', (i, e) => { if (S.flag[e.fl] || h.lau || h.dead || m.rd) return; const q = wsQ(m, i, e), X = (h.x[0] - e.o[0]) / e.c, Z = (h.x[2] - e.o[2]) / e.c; let c = [Math.round(X), Math.round(Z)]; if (Math.abs(h.x[1] - e.o[1]) > 5) return; if (wat(e, c[0], c[1]) === ' ') { if (X < -0.6) { q.c = null; q.w = e.cap; } return; } if (q.c && Math.abs(X - q.c[0]) < 0.56 && Math.abs(Z - q.c[1]) < 0.56) return; // さかいめで ちらつかない
      const k = wat(e, c[0], c[1]); if (q.c || k !== 'S') { if (q.w < 1) { const o = wp(e, q.o[0], q.o[1], 0.6); say(S, 'thirst', h.x); q.c = q.o.slice(); q.w = e.cap; q.u = {}; bring(S, m, o); return; } q.w--; } q.c = c; if (k === 'S' || k === 'O') { if (q.w < e.cap || q.o[0] !== c[0] || q.o[1] !== c[1]) say(S, 'drinkfull', h.x); q.w = e.cap; q.o = c.slice(); q.u = {}; return; } const id = c.join(); if (k === 'o' && !q.u[id]) { q.u[id] = 1; q.w = Math.min(e.cap, q.w + 3); say(S, 'drinkone', h.x, q.w); return; } if (k === 'G') { win(S, e.fl, 'waterok', h.x); return; } say(S, 'sipone', h.x, q.w); });
  }

  // ---------- ワームの のりつぎ ----------
  // e.hl 穴 [[x, z], …] を じゅんに。R びょう 休んで、T びょうで とぶ
  const wmS = (e, t) => { const P = e.R + e.T, n = e.hl.length, u = (t + (e.ph || 0)) / P, k = Math.floor(u), f = (u - k) * P, a = ((k % n) + n) % n; return { k: a, n: (a + 1) % n, f: f < e.R ? 0 : (f - e.R) / e.T, l: f < e.R ? e.R - f : 0 }; };
  const wmP = (e, t) => { const s = wmS(e, t), a = e.hl[s.k], b = e.hl[s.n], f = s.f * s.f * (3 - 2 * s.f); return [a[0] + (b[0] - a[0]) * f, e.y + A.sinD(Math.PI * s.f) * e.A, a[1] + (b[1] - a[1]) * f]; };
  function worms(S) { const h = S.h; each(S, 'wmb', (i, e) => { const s = wmS(e, S.t), p = wmS(e, S.t - A.DT); if (flat(S, wmP(e, S.t)) > 26) return; if (s.f > 0 && p.f === 0) say(S, 'wormgo', wmP(e, S.t), h.on === e.bo ? 1 : 0); if (s.f === 0 && p.f > 0) say(S, 'wormland', wmP(e, S.t), h.on === e.bo ? 1 : 0); }); }

  // ---------- 石の あし ----------
  // e.r うごける はんい [x0, x1, z0, z1], e.H 高さ。sm ふまれる もの [{ p, fl, n しゅるい }]。st 0 ついてくる 1 ふるえる 2 おちる 3 やすむ 4 あがる
  const SH = [1.6, 1.0], stQ = (m, i, e) => m.st[i] || (m.st[i] = { x: (e.r[0] + e.r[1]) / 2, z: (e.r[2] + e.r[3]) / 2, y: e.H, st: 0, t: 0, u: 0, v: 0 });
  function stompers(S, m) {
    const h = S.h, D = A.DT; for (const i of S.L.gm.k.stp || []) { const e = S.L.ents[i]; if (S.act.indexOf(i) < 0) continue; const q = stQ(m, i, e), on = h.on === e.bo && !h.dead, inn = h.x[0] > e.r[0] - 2.4 && h.x[0] < e.r[1] + 2.4 && h.x[2] > e.r[2] - 2.4 && h.x[2] < e.r[3] + 2.4 && h.x[1] < e.y0 + e.H + 6 && h.x[1] > e.y0 - 1 && !h.lau && !h.dead; q.t += D;
      if (q.st === 0) { if (on) { q.u = 0; q.hd = 2.4; continue; } if (q.hd > 0) { q.hd -= D; continue; } if (!inn || h.x[1] > e.y0 + e.H) { q.u = 0; continue; } const tx = V.clamp(h.x[0], e.r[0], e.r[1]), tz = V.clamp(h.x[2], e.r[2], e.r[3]), dx = tx - q.x, dz = tz - q.z, l = hy(dx, dz), s = Math.min(l, 6 * D); if (l > 1e-4) { q.x += dx / l * s; q.z += dz / l * s; } if (hy(h.x[0] - q.x, h.x[2] - q.z) < 1.0 && h.on >= 0) { q.u += D; if (q.u > 0.45) { q.st = 1; q.t = 0; say(S, 'stompaim', [q.x, e.y0 + q.y, q.z]); } } else q.u = Math.max(0, q.u - D); continue; }
      if (q.st === 1) { if (q.t > 0.7) { q.st = 2; q.t = 0; q.v = 0; } continue; }
      if (q.st === 2) { q.v += 70 * D; q.y -= q.v * D; const dx = h.x[0] - q.x, dz = h.x[2] - q.z; if (Math.abs(dx) < SH[0] + 0.45 && Math.abs(dz) < SH[0] + 0.45 && h.x[1] < e.y0 + q.y && e.y0 + q.y - h.x[1] < 1.4 + q.v * D * 2 && h.on >= 0) { const k = Math.abs(dx) > Math.abs(dz), c = [q.x, h.x[1], q.z]; if (A.hurt(S, c)) say(S, 'stomphit', h.x); if (k) h.x[0] = q.x + (dx < 0 ? -1 : 1) * (SH[0] + 0.6); else h.x[2] = q.z + (dz < 0 ? -1 : 1) * (SH[0] + 0.6); } if (q.y <= 0) { q.y = 0; q.st = 3; q.t = 0; const p = [q.x, e.y0, q.z]; say(S, 'stomp', p); for (const o of e.sm) if (!S.flag[o.fl] && Math.abs(o.p[0] - q.x) < SH[0] + 0.9 && Math.abs(o.p[2] - q.z) < SH[0] + 0.9) win(S, o.fl, 'stompok', o.p); if (e.need && e.need.every(f => S.flag[f])) win(S, e.fl, 'stompall', p); } continue; }
      if (q.st === 3) { if (q.t > 2.2) { q.st = 4; q.t = 0; say(S, 'stompup', [q.x, e.y0 + 1, q.z]); } continue; }
      q.y = Math.min(e.H, q.y + 2.8 * D); if (q.y >= e.H) { q.st = 0; q.t = 0; q.u = 0; q.hd = on ? 2.4 : 0; } }
  }

  // ---------- つむじ風 ----------
  const dvP = (S, e) => { const a = TAU * S.t / e.T + (e.ph || 0); return e.w ? [e.o[0] + e.w[0] * A.sinD(a), e.o[1], e.o[2] + e.w[1] * A.cosD(a)] : e.o; }, FALL = 2.3;
  function devils(S, m) {
    const h = S.h, D = A.DT; if (m.tw) { const e = S.L.ents[m.tw.i], c = dvP(S, e); m.tw.t += D; m.tw.a += 11 * D; const y = h.x[1] + 9.5 * D, r = 0.9; h.x = [c[0] + A.cosD(m.tw.a) * r, y, c[2] + A.sinD(m.tw.a) * r]; h.v = [0, 0, 0]; air(h); h.inv = Math.max(h.inv, 0.2); if (y > e.o[1] + e.H) { m.tw = null; m.fl = 1; m.tc = S.t + 0.9; h.nd = 0; h.v = [0, 3, 0]; say(S, 'twistoff', h.x); } return; }
    if (h.on >= 0 || h.lau || h.dead || h.pound) m.fl = 0; if (m.fl && h.v[1] < -FALL) h.v[1] = -FALL;
    if (h.lau || h.dead || m.tc > S.t) return; each(S, 'ddv', (i, e) => { if (m.tw) return; const c = dvP(S, e), y = h.x[1] - e.o[1]; if (flat(S, c) > 1.5 || y < -1 || y > e.H - 2) return; m.tw = { i, t: 0, a: 0 }; air(h); say(S, 'twiston', h.x); });
  }

  // ---------- つぼの いれかえ ----------
  // e.rd [{ n つぼの 数, sw [[いれかえる 所], …], T 1かいの びょう, l はいる つぼ }, …]。ph 0 まつ 1 はいる 2 いれかえ 3 えらぶ 4 あける
  const jsQ = (m, i) => m.js[i] || (m.js[i] = { r: 0, ph: 0, t: 0, at: null, sl: 1, pk: -1 }), potX = (e, n, s) => [e.o[0], e.o[1], e.o[2] + (s - (n - 1) / 2) * 2.7];
  // つぼ k の いまの 場所
  function potP(e, q, k) { const r = e.rd[Math.min(q.r, e.rd.length - 1)], n = r.n, s = q.at ? q.at[k] : k; if (q.ph === 2 && q.at) { const w = r.sw[Math.min(r.sw.length - 1, q.n)], f = V.clamp(q.t / (r.T * q.sl), 0, 1), g = f * f * (3 - 2 * f), j = w.indexOf(s); if (j >= 0) { const a = potX(e, n, s), b = potX(e, n, w[1 - j]), y = Math.PI * g; return [a[0] + (j ? 1 : -1) * A.sinD(y) * 1.5, a[1], a[2] + (b[2] - a[2]) * (0.5 - 0.5 * A.cosD(y))]; } } return potX(e, n, s); }
  function shells(S, m) {
    const h = S.h, D = A.DT; each(S, 'jsh', (i, e) => { const q = jsQ(m, i); if (S.flag[e.fl] || h.lau) return; const r = e.rd[q.r]; q.t += D; if (q.ph === 0) { if (h.on >= 0 && by(S, e.o, 8.5)) { q.ph = 1; q.t = 0; q.at = Array.from({ length: r.n }, (_, k) => k); say(S, 'pothide', potX(e, r.n, r.l)); } return; }
      if (q.ph === 1) { if (q.t > 1.7) { q.ph = 2; q.t = 0; q.n = 0; say(S, 'potswap', e.o, 0); } return; }
      if (q.ph === 2) { if (q.t >= r.T * q.sl) { const w = r.sw[q.n]; q.at = q.at.map(s => (s === w[0] ? w[1] : s === w[1] ? w[0] : s)); q.t = 0; q.n++; if (q.n >= r.sw.length) { q.ph = 3; say(S, 'potstop', e.o); } else say(S, 'potswap', potP(e, q, q.at.indexOf(r.sw[q.n][0])), q.n); } return; }
      if (q.ph === 4 && q.t > 1.5) { if (q.ok) { q.r++; q.sl = 1; if (q.r >= e.rd.length) { win(S, e.fl, 'potok', e.o); return; } } else q.sl = Math.min(2, q.sl * 1.25); q.ph = 0; q.t = 0; q.at = null; } });
  }
  const openPot = (S, m) => { let done = 0; each(S, 'jsh', (i, e) => { const q = jsQ(m, i); if (done || S.flag[e.fl] || q.ph !== 3) return; const r = e.rd[q.r], k = nearOf(S, q.at.map((_, k) => potP(e, q, k)), 1.9); if (k < 0) return; done = 1; q.ph = 4; q.t = 0; q.pk = k; q.ok = k === r.l ? 1 : 0; say(S, q.ok ? 'potfound' : 'potempty', potP(e, q, k), q.r); }); return done; };

  // ---------- らくだの ならべかえ ----------
  // e.po 木の くい [{ p, d のびる むき, k 'q'|'s'|'o' }], e.s0 はじめの ならび（くいに 近い じゅん。つれだせるのは いちばん うしろ）
  const CAP = 3, crQ = (m, i, e) => m.cr[i] || (m.cr[i] = { s: e.s0.map(a => a.slice()), h: 0, f: -1 }), camP = (e, k, n) => { const o = e.po[k]; return [o.p[0] + o.d[0] * (1.9 + n * 2.3), o.p[1], o.p[2] + o.d[1] * (1.9 + n * 2.3)]; }, tailP = (e, q, k) => camP(e, k, Math.max(0, q.s[k].length - (q.h ? 0 : 1)));
  function camels(S, m) {
    let done = 0; each(S, 'crv', (i, e) => { if (done || S.flag[e.fl]) return; const q = crQ(m, i, e), k = nearOf(S, e.po.map((_, k) => tailP(e, q, k)), 2.5); if (k < 0) return; done = 1; const o = e.po[k], a = q.s[k], p = tailP(e, q, k);
      if (!q.h) { if (!a.length || o.k === 'o') { say(S, 'camelno', p); return; } q.h = a.pop(); q.f = k; q.tm = S.t; say(S, 'cameltake', p, q.h); return; }
      if (o.k === 'o' ? q.h !== a.length + 1 : a.length >= (o.k === 'q' ? 9 : CAP)) { say(S, 'camelno', p); return; } a.push(q.h); q.h = 0; q.f = -1; if (o.k === 'o') { say(S, 'camelgo', p, a.length); if (a.length === e.nc) win(S, e.fl, 'camelok', p); } else say(S, 'cameltie', p); }); return done;
  }

  // ---------- すなネズミ ----------
  // e.hl 穴の むき, e.rd [{ ed 穴の つながり, n ふたの 数, st はじめの 穴 }, …]
  const gpQ = (m, i, e) => m.gp[i] || (m.gp[i] = { r: 0, at: e.rd[0].st, pl: [], mv: 0, fr: -1, sk: 0 }), holeP = (S, e, k, y) => { const f = S.xf[e.bi]; return V.add(f.p, V.mul(V.mv(f.R, e.hl[k]), S.L.bodies[e.bi].r + (y || 0))); }, links = (r, k) => r.ed.filter(d => d.indexOf(k) >= 0).map(d => (d[0] === k ? d[1] : d[0]));
  const flee = (S, e, q, k) => { let b = -1, d = -1; for (const j of links(e.rd[q.r], k)) { if (q.pl.indexOf(j) >= 0) continue; const l = V.len(V.sub(holeP(S, e, j), S.h.x)); if (l > d + 1e-6) { d = l; b = j; } } return b; };
  function gophers(S, m) { const h = S.h; each(S, 'gph', (i, e) => { const q = gpQ(m, i, e); if (S.flag[e.fl] || h.lau || h.gb !== e.bi) return; if (q.mv > 0) { q.mv -= A.DT; if (q.mv <= 0) say(S, 'gophpeek', holeP(S, e, q.at, 0.6)); return; } const near = V.len(V.sub(holeP(S, e, q.at, 0.5), h.x)) < 4.2; if (!near) { q.sk = 0; return; } const b = flee(S, e, q, q.at); if (b < 0) { if (!q.sk) { q.sk = 1; say(S, 'gophstuck', holeP(S, e, q.at, 0.6)); } return; } q.sk = 0; q.fr = q.at; q.at = b; q.mv = q.m0 = Math.max(0.6, V.len(V.sub(holeP(S, e, b), holeP(S, e, q.fr))) / 14); say(S, 'gophrun', holeP(S, e, q.fr, 0.6)); }); }
  function lidHole(S, m) { each(S, 'gph', (i, e) => { const h = S.h, q = gpQ(m, i, e); if (S.flag[e.fl] || h.gb !== e.bi) return; let k = -1, d = 2.3; e.hl.forEach((_, j) => { const l = V.len(V.sub(holeP(S, e, j, 0.5), h.x)); if (l < d) { d = l; k = j; } }); if (k < 0) return; const p = holeP(S, e, k, 0.6), r = e.rd[q.r]; if (k === q.at && !(q.mv > 0)) { if (flee(S, e, q, k) >= 0) return; S.cnt.coin += 3; q.r++; if (q.r >= e.rd.length) { q.r = e.rd.length - 1; win(S, e.fl, 'gophok', p); return; } say(S, 'gophgot', p, q.r); q.at = e.rd[q.r].st; q.pl = []; q.fr = -1; q.sk = 0; q.mv = q.m0 = 0.8; return; } const j = q.pl.indexOf(k); if (j >= 0) { q.pl.splice(j, 1); say(S, 'holeopen', p); return; } if (q.pl.length >= r.n || (q.mv > 0 && k === q.at)) { say(S, 'holeno', p); return; } q.pl.push(k); say(S, 'holelid', p, r.n - q.pl.length); }); }

  // ---------- 水がめ（ボス） ----------
  function jars(S, m) { let b = -1, d = 2.6; each(S, 'wjr', i => { const l = V.len(V.sub(S.ep[i], S.h.x)); if (l < d) { d = l; b = i; } }); if (b < 0) return 0; const e = S.L.ents[b], fl = 'mud' + e.n2; if (S.flag[fl] || (m.jr[b] || 0) > S.t) { say(S, 'jarempty', S.ep[b]); return 1; } S.flag[fl] = 1; m.jr[b] = S.t + 7; say(S, 'jarpour', S.ep[b]); return 1; }

  // ---------- からだ ----------
  function values(S) { const m = M(S), K = S.L.gm.k; if (K.sdc) columns(S, m); if (K.cpt) carpets(S, m); if (K.stp) stompers(S, m); }
  function hidden() { return false; }
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.du, i = g.ei, e = S.L.ents[i]; if (!m) return f; if (g.k === 'sdc') { const q = m.sd[i]; return { p: [f.p[0], f.p[1] + (q ? q.a[g.n] : e.h0[g.n]) * SU, f.p[2]], R: f.R }; }
    if (g.k === 'cpt') { const q = m.cp[i]; return q ? { p: [q.p[0], f.p[1], q.p[1]], R: f.R } : f; } if (g.k === 'wmb') { const p = wmP(e, S.t + A.DT); return { p: [p[0], p[1] + g.y, p[2]], R: f.R }; }
    const q = stQ(m, i, e); return { p: [q.x + (q.st === 1 ? A.sinD(S.t * 60) * 0.06 : 0), e.y0 + q.y + SH[1], q.z], R: f.R };
  }

  // ---------- スピン・ドスン・まいコマ ----------
  function spinStart(S) { const m = M(S), K = S.L.gm.k; if (m.nx > S.t || m.rd || m.tw) return; m.nx = S.t + 0.25; if (K.sdc && pour(S, m)) return; if (K.rkr && rockBack(S, m)) return; if (K.jsh && openPot(S, m)) return; if (K.crv && camels(S, m)) return; if (K.wjr) jars(S, m); }
  function pound(S) { const m = M(S), K = S.L.gm.k; if (K.dgf) dig(S, m); if (K.jsh) openPot(S, m); if (K.gph) lidHole(S, m); }
  function step(S) {
    const m = M(S), K = S.L.gm.k, h = S.h, back = !!S.g.bk, lau = S.ev.some(q => q[0] === 'launch'); if (back || lau || h.dead) { if (m.rd || m.tw) h.nd = 0; m.rd = null; m.tw = null; m.fl = 0; if (back) for (const i in m.ws) { const q = m.ws[i]; if (q) { q.c = null; q.w = S.L.ents[i].cap; q.u = {}; } } }
    if (m.rd) carry(S, m); if (K.rkr) rocks(S, m); if (K.mrz) gates(S, m); if (K.wsk) thirst(S, m); if (K.wmb) worms(S); if (K.ddv) devils(S, m); if (K.jsh) shells(S, m); if (K.gph) gophers(S, m);
    if (K.sdc && h.on >= 0) each(S, 'sdc', (i, e) => { if (!S.flag[e.fl] && by(S, e.top, 3.4, 2)) win(S, e.fl, 'sandok', h.x); }); if (K.wmb && h.on >= 0) each(S, 'wmb', (i, e) => { if (e.fl && !S.flag[e.fl] && by(S, e.goal, 3.4, 2)) win(S, e.fl, 'wormok', h.x); });
  }
  const pos = () => null; void U;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, DX, DZ, hy, SU, sdQ, pourOk, stairOk, dgQ, dgP, dgCell, dgNum, RR, rkQ, rP, rcell, crk, inLine, CH, cpQ, mrQ, role, gateP, wsQ, wfind, wp, wat, wmS, wmP, SH, stQ, dvP, FALL, jsQ, potX, potP, CAP, crQ, camP, tailP, gpQ, holeP, links, flee };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyDune = api;
})(typeof window !== 'undefined' ? window : globalThis);
