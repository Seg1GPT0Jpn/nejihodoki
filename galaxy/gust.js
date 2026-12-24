// ぐるぐる星わたり：そらとぶ しまじまの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyGust
// ---------------------------------------------------------------------------------
// テーマは「風 ＝ 見えない した」。覚えている ことは S.g.gu（M(S)）。どれにも 時間せいげんは ない。
//   wwy   かざみちの 風車（スピンで むきを かえて、風の 川を つなぐ。川へ とびこむと はこばれる）
//   shp   くもひつじ（近づくと にげる。スピンの 風で おせる。おりへ あつめる。くろい 子は ついてくる）
//   kyt   たこあげ（たこは 風下の 空に うかぶ。じぶんが 歩いて、たこを 星に あてる。スピンで 糸の 長さ）
//   mab   ひきよせ星（引く・おす・ねむる を きりかえて、たいほうの とぶ 道を まげる）
//   fth   はねの 道（見えない 足場。小鳥が とまった 所を おぼえて わたる）
//   whl   ほかけ風車（ほを ひらいた うでが 風下へ まわる。体 whl）
//   gsl   かわる 風（空中だけ、風に はこばれる）
//   sbt   かぜきり ぶね（風上へは ななめにしか すすめない。スピンで ほを かえす。体 sbt）
//   zap   ひらいしん（かみなりは いちばん 高い ぼうへ。スピンで 高さを かえる）
//   ppe   くもの トンネル（ふく むきへ はこばれる。風見の わで むきを かえす）
//   wsr   風の うまれる 所（リボンの なびく むきから さがして、ドスン）
//   wbg   かぜぶくろ（大風で ふくらむ。スピンで 風を うちだす）
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const TAU = Math.PI * 2;
  const KIND = {}, MOVE = {}, BK = { whl: 1, sbt: 1 }; 'wwy shp kyt mab fth whl gsl sbt zap ppe wsr wbg'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.gu || (S.g.gu = { ww: {}, sh: {}, ky: null, kg: {}, mb: {}, ft: {}, wh: {}, sb: {}, zp: {}, pp: {}, ws: {}, bg: {}, rd: null, rc: 0, rg: 1, nx: 0, bt: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]), by = (S, p, r, y) => flat(S, p) < r && Math.abs(p[1] - S.h.x[1]) < (y || 2.6);
  const win = (S, fl, n, p, x) => { if (!fl || S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; h.nd = 1; };
  const inBox = (e, x) => Math.abs(x[0] - e.c[0]) < e.h[0] && Math.abs(x[1] - e.c[1]) < e.h[1] && Math.abs(x[2] - e.c[2]) < e.h[2];
  const nearOf = (S, ps, r) => { let b = -1, d = r; ps.forEach((p, k) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < 2.8) { d = l; b = k; } }); return b; };
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; // むき 0:右 1:手まえ 2:左 3:おく
  function scan(L, m) { L.bodies.forEach(b => { if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; }); for (const i of m.k.fth || []) { const e = L.ents[i]; e.si = e.steps.map(q => L.idx[q]); e.gi = L.idx[e.goal]; } for (const i of m.k.sbt || []) { const e = L.ents[i]; e.bo = L.idx[e.boat]; } }

  // ---------- のって はこばれる（風の 川・たいほう・くもの トンネル） ----------
  // rd：{ k しゅるい, P とおる 点, s いま どこまで, v はやさ, off はじめの ずれ, x おわった ときの こと }
  const pathLen = P => { let l = 0; for (let i = 1; i < P.length; i++) l += V.len(V.sub(P[i], P[i - 1])); return l; };
  function pathAt(P, s) { for (let i = 1; i < P.length; i++) { const d = V.sub(P[i], P[i - 1]), l = V.len(d); if (s <= l || i === P.length - 1) return { p: V.add(P[i - 1], V.mul(d, l > 0 ? Math.min(1, s / l) : 1)), d: V.mul(d, l > 0 ? 1 / l : 0) }; s -= l; } return { p: P[0], d: [1, 0, 0] }; }
  const board = (S, m, r) => { const h = S.h; r.len = pathLen(r.P); r.off = V.sub(h.x, pathAt(r.P, r.s).p); m.rd = r; air(h); m.rg = 0; };
  function ride(S, m, bt) {
    const r = m.rd, h = S.h, D = A.DT; r.s += r.v * D; r.off = V.mul(r.off, 0.88); const q = pathAt(r.P, r.s), n = V.add(q.p, r.off); h.v = V.mul(q.d, r.v); h.x = n; air(h); h.inv = Math.max(h.inv, 0.2); { const u = h.up, t = V.sub(q.d, V.mul(u, V.dot(q.d, u))); if (V.len(t) > 0.3) h.fw = V.norm(t); }
    const press = bt & ~m.bt & 5; if (r.k === 'w' && press && r.s > 1.2) { h.v = V.mul(q.d, 1.5); m.rd = null; m.rc = S.t + 0.5; h.nd = 0; say(S, 'windoff', h.x); return; }
    if (r.s >= r.len) { h.v = V.mul(q.d, r.ev || 0); m.rd = null; m.rc = S.t + 0.4; h.nd = 0; if (r.x) r.x(); }
  }

  // ---------- かざみち ----------
  const wcell = (e, x, z) => (z < 0 || z >= e.map.length || x < 0 || x >= e.map[0].length ? ' ' : e.map[z][x]), wP = (e, x, z, y) => [e.o[0] + x * e.c, e.o[1] + (y || 0), e.o[2] + z * e.c];
  const fans = e => { const o = []; e.map.forEach((r, z) => [...r].forEach((c, x) => { if (c === 'F') o.push([x, z]); })); return o; }, WY = 2.5; // 川の 高さ（じめんから）
  const wwQ = (m, i, e) => m.ww[i] || (m.ww[i] = { d: e.d0.slice(), tm: e.d0.map(() => -9) });
  // 風の 川の 道すじ：P は のれる ところまで、tail は 空へ きえる さき
  function stream(S, e, q) {
    const F = fans(e), s = wsrc(e); let [x, z] = s, d = e.sd, mill = 0, mill2 = 0, end = '', tail = null; const P = [wP(e, x, z, WY)], C = [[x, z]], seen = {}; for (let n = 0; n < 60; n++) { x += DX[d]; z += DZ[d]; const c = wcell(e, x, z); if (c === '#' || (c === '%' && !S.flag[e.gate]) || (c === '&' && !S.flag[e.gate2])) { tail = wP(e, x - DX[d] * 0.45, z - DZ[d] * 0.45, WY); end = 'wall'; break; } if (c === ' ') { tail = wP(e, x - DX[d] * 0.3, z - DZ[d] * 0.3, WY); end = 'sky'; break; } if (c === 'W') mill = 1; if (c === 'V') mill2 = 1; if (c === 'G') { P.push(wP(e, x, z, WY)); C.push([x, z]); end = 'goal'; break; } if (c === 'F') { P.push(wP(e, x, z, WY)); C.push([x, z]); const k = F.findIndex(f => f[0] === x && f[1] === z); if (seen[k]) { end = 'loop'; break; } seen[k] = 1; d = q.d[k]; } }
    return { P, C, tail, end, mill, mill2 };
  }
  const wcellOf = (e, c) => { for (let z = 0; z < e.map.length; z++) { const x = e.map[z].indexOf(c); if (x >= 0) return [x, z]; } return [0, 0]; }, wsrc = e => wcellOf(e, 'S');
  function rivers(S, m) {
    const h = S.h; each(S, 'wwy', (i, e) => { const q = wwQ(m, i, e), st = q.st && q.sk === q.d.join() + (S.flag[e.gate] | 0) + (S.flag[e.gate2] | 0) ? q.st : (q.sk = q.d.join() + (S.flag[e.gate] | 0) + (S.flag[e.gate2] | 0), q.st = stream(S, e, q)); if (st.mill && e.gate && !S.flag[e.gate]) win(S, e.gate, 'millon', e.o); if (st.mill2 && e.gate2 && !S.flag[e.gate2]) win(S, e.gate2, 'millon', e.o);
      if (h.on >= 0 && !S.flag[e.fl]) { const g = wcellOf(e, 'G'); if (by(S, wP(e, g[0], g[1], 0.5), 3.6)) win(S, e.fl, 'windok', h.x); } // むこう岸に 立てたら できあがり
      if (m.rd || h.on >= 0 || h.lau || h.dead || !m.rg || m.rc > S.t || h.pound) return; const P = st.P; let l0 = pathLen(P); const L0 = l0; for (let k = P.length - 1; k > 0; k--) { const a = P[k - 1], d = V.sub(P[k], a), l = V.len(d), u = V.mul(d, 1 / l), r = V.sub(h.x, a), t = V.clamp(V.dot(r, u), 0, l), off = V.sub(r, V.mul(u, t)); l0 -= l; if (hy(off[0], off[2]) > 1.5 || off[1] < -1.25 || off[1] > 1.6 || L0 - l0 - t < 3) continue; board(S, m, { k: 'w', P, s: l0 + t, v: 11, ev: 0, x: () => { say(S, 'windoff', h.x); } }); say(S, 'windon', h.x); return; } });
  }
  const turn = (S, m) => { let done = 0; each(S, 'wwy', (i, e) => { if (done) return; const F = fans(e).map(f => wP(e, f[0], f[1], 0.5)), k = nearOf(S, F, 2.7); if (k < 0) return; const q = wwQ(m, i, e); q.d[k] = (q.d[k] + 1) % 4; q.tm[k] = S.t; done = 1; say(S, 'fanturn', F[k], q.d[k]); }); return done; };

  // ---------- くもひつじ ----------
  const shQ = (m, i, e) => m.sh[i] || (m.sh[i] = { s: e.st.map(p => ({ p: p.slice(0, 2), v: [0, 0], in: 0, k: p[2] || 0, f: 1 })), g: 0 });
  function sheep(S, m) {
    const h = S.h, D = A.DT; each(S, 'shp', (i, e) => {
      const q = shQ(m, i, e), hx = h.x[0] - e.o[0], hz = h.x[2] - e.o[2], act = !h.lau && !h.dead && Math.abs(h.x[1] - e.o[1]) < 6 && hy(hx, hz) < 40; if (!act) return; let n = 0;
      q.s.forEach((s, a) => {
        let ax = 0, az = 0; const dx = s.p[0] - hx, dz = s.p[1] - hz, l = hy(dx, dz) || 0.01; const inn = Math.abs(s.p[0] - e.pen[0]) < e.pen[2] - 0.3 && Math.abs(s.p[1] - e.pen[1]) < e.pen[3] - 0.3; if (inn && !s.in) { s.in = 1; say(S, 'sheepin', [e.o[0] + s.p[0], e.o[1], e.o[2] + s.p[1]], a); }
        if (s.in) { ax = (e.pen[0] + ((a % 3) - 1) * 1.1 - s.p[0]) * 3; az = (e.pen[1] + (Math.floor(a / 3) - 0.5) * 1.5 - s.p[1]) * 3; n++; }
        else if (s.k) { if (n < q.s.length - 1) s.z = 1; else if (s.z) { s.z = 0; say(S, 'sheepwake', [e.o[0] + s.p[0], e.o[1], e.o[2] + s.p[1]]); } if (!s.z && l < 9 && l > 2.1) { ax = -dx / l * 13; az = -dz / l * 13; } } // あべこべの 子：みんなが 入ると 目を さまして、すきな 人に ついてくる
        else { if (l < 5) { const w = (5 - l) / 5; ax += dx / l * (5 + 17 * w); az += dz / l * (5 + 17 * w); const g = e.gt.find(z => s.p[0] < z[0] + 1); if (g) { const gx = g[0] + 1.6 - s.p[0], gz = g[1] - s.p[1], d = hy(gx, gz) || 1; if (d < 6 && hx < s.p[0] + 1.5) { ax += gx / d * 9; az += gz / d * 9; } } /* 入り口の 近くでは、じぶんで 入り口を さがす */ } let cx = 0, cz = 0, c = 0; q.s.forEach((o, b) => { if (b === a || o.in || o.z) return; const ox = o.p[0] - s.p[0], oz = o.p[1] - s.p[1], d = hy(ox, oz) || 0.01; if (d < 1.6) { ax -= ox / d * 14; az -= oz / d * 14; } else if (d < 7 && !o.k) { cx += ox; cz += oz; c++; } }); if (c) { ax += cx / c * 0.9; az += cz / c * 0.9; } }
        if (e.gl && !s.in) { ax += e.gl[0]; az += e.gl[1]; }
        if (!s.in) for (const j of [0, 1]) { const w = Math.abs(s.p[j]) - e.hw[j] + 3; if (w > 0) { const f = -Math.sign(s.p[j]) * w * 13; if (j) az += f; else ax += f; } } // はしっこは にがて：じぶんで もどってくる
        const fr = s.in ? 4 : 2.6; s.v[0] += (ax - s.v[0] * fr) * D; s.v[1] += (az - s.v[1] * fr) * D; const v = hy(s.v[0], s.v[1]), mx = 4.8; if (v > mx && !(s.b > S.t)) { s.v[0] *= mx / v; s.v[1] *= mx / v; } s.p[0] += s.v[0] * D; s.p[1] += s.v[1] * D; if (Math.abs(s.v[0]) > 0.4) s.f = Math.sign(s.v[0]);
        for (const w of e.wl) { const x = s.p[0] - w[0], z = s.p[1] - w[1], px = w[2] + 0.7 - Math.abs(x), pz = w[3] + 0.7 - Math.abs(z); if (px > 0 && pz > 0) { if (px < pz) { s.p[0] += px * Math.sign(x || 1); s.v[0] = 0; } else { s.p[1] += pz * Math.sign(z || 1); s.v[1] = 0; } } }
        s.p[0] = V.clamp(s.p[0], -e.hw[0], e.hw[0]); s.p[1] = V.clamp(s.p[1], -e.hw[1], e.hw[1]);
      }); q.n = n; if (n === q.s.length) win(S, e.fl, 'sheepok', [e.o[0] + e.pen[0], e.o[1] + 1, e.o[2] + e.pen[1]]);
    });
  }
  const gust = (S, m) => { let done = 0; each(S, 'shp', (i, e) => { const q = shQ(m, i, e); for (const s of q.s) { if (s.in || s.z) continue; const x = e.o[0] + s.p[0] - S.h.x[0], z = e.o[2] + s.p[1] - S.h.x[2], l = hy(x, z) || 0.01; if (l < 5.5 && Math.abs(e.o[1] - S.h.x[1]) < 3) { s.v[0] += x / l * 9; s.v[1] += z / l * 9; s.b = S.t + 0.5; done = 1; } } if (done) say(S, 'sheepgust', S.h.x); }); return done; };

  // ---------- たこあげ ----------
  const KL = [3.6, 6.2, 8.8], KS = 0.64, KC = 0.77, windA = (S, e) => (e.wd || 0) + (e.tw ? e.tw.a * A.sinD(TAU * S.t / e.tw.T) : 0), thP = (S, b) => (b.d ? V.add(b.p, V.mul(b.d, A.sinD(TAU * S.t / b.T + (b.ph || 0)))) : b.p);
  const kiteT = (S, e, x, n) => { const a = windA(S, e), l = KL[n]; return [x[0] + A.cosD(a) * l * KS, x[1] + l * KC, x[2] + A.sinD(a) * l * KS]; };
  function kite(S, m) {
    const h = S.h, D = A.DT; let k = m.ky; if (!k) { each(S, 'kyt', (i, e) => { if (m.ky || S.flag[e.fl] || h.lau || h.dead || (m.kc || 0) > S.t || !by(S, e.rl, 1.7)) return; m.ky = { i, n: e.n0 || 0, p: V.add(h.x, [0, 1.5, 0]) }; say(S, 'kiteget', e.rl); }); return; }
    const e = S.L.ents[k.i]; if (h.lau || h.dead || !inBox(e, h.x) || S.flag[e.fl]) { m.ky = null; m.kc = S.t + 1; return; } const T = kiteT(S, e, h.x, k.n), g = m.kg[k.i] || (m.kg[k.i] = e.st.map(() => 0)); k.p = V.add(k.p, V.mul(V.sub(T, k.p), Math.min(1, 7 * D)));
    for (const b of e.th || []) if (V.len(V.sub(thP(S, b), k.p)) < 1.3) { say(S, 'kitepop', k.p); m.ky = null; m.kc = S.t + 1.2; return; }
    e.st.forEach((p, n) => { if (g[n] || V.len(V.sub(p, k.p)) > 1.25) return; g[n] = 1; const c = g.reduce((a, b) => a + b, 0); say(S, 'kitestar', p, c); if (c === g.length) win(S, e.fl, 'kiteok', p); });
  }

  // ---------- ひきよせ星 ----------
  const mbQ = (m, i, e) => m.mb[i] || (m.mb[i] = { s: e.s0.slice(), key: '', P: [], ok: 0 });
  // 1/60びょう ずつ、星の 力を たして 道を つくる（y は そのまま）
  function shot(e, s) { let x = e.can[0], z = e.can[2], vx = e.v[0], vz = e.v[1]; const P = [], y = e.can[1] + 1.4, D = 1 / 60; let ok = 0, hit = 0; for (let n = 0; n < (e.T || 300); n++) { let ax = 0, az = 0; for (let k = 0; k < e.sun.length; k++) { if (!s[k]) continue; const u = e.sun[k], dx = u[0] - x, dz = u[2] - z, r = Math.sqrt(dx * dx + dz * dz), f = (s[k] === 1 ? 1 : -1) * u[3] / (r * r + 3) / (r || 1); ax += dx * f; az += dz * f; if (r < (u[4] || 1.6) + 0.5) hit = 1; } if (n % 3 === 0) P.push([x, y, z]); if (hit) break; vx += ax * D; vz += az * D; x += vx * D; z += vz * D; if (hy(x - e.tgt[0], z - e.tgt[2]) < 1.7) { P.push([e.tgt[0], y, e.tgt[2]]); ok = 1; break; } } return { P, ok, hit }; }
  const bend = (m, i, e) => { const q = mbQ(m, i, e), k = q.s.join(); if (q.key !== k) { const r = shot(e, q.s); q.key = k; q.P = r.P; q.ok = r.ok; q.hit = r.hit; } return q; };
  function pulls(S, m) {
    let done = 0; each(S, 'mab', (i, e) => { if (done) return; const q = bend(m, i, e), k = nearOf(S, e.post, 2.4); if (k >= 0) { q.s[k] = (q.s[k] + 1) % (e.ns || 2); bend(m, i, e); done = 1; say(S, 'starflip', e.post[k], q.s[k]); if (q.ok) say(S, 'aimok', e.can); return; } if (!by(S, e.can, 2.3)) return; done = 1; const h = S.h, ok = q.ok, back = V.add(e.can, [0, 0.6, 0]); say(S, 'shotgo', h.x);
      board(S, m, { k: 'm', P: q.P, s: 0, v: hy(e.v[0], e.v[1]), ev: 0, x: () => { if (ok) { say(S, 'shotland', h.x); win(S, e.fl, 'shotok', h.x); } else { say(S, 'shotmiss', h.x); board(S, m, { k: 'b', P: [h.x.slice(), back], s: 0, v: 20, ev: 0, x: () => say(S, 'windoff', h.x) }); } } }); }); return done;
  }

  // ---------- はねの 道 ----------
  const FT = 0.55, ftQ = (m, i) => m.ft[i] || (m.ft[i] = { t: -1, w: {}, x: 0, k: -1 }), ftOrd = (e, n) => (e.rev ? e.si.length - 1 - n : n), ftLit = (q, e, n) => { const k = ftOrd(e, n) * FT; return q.t >= k && q.t < k + 2.4 + q.x * 1.5 ? 1 : 0; };
  function birds(S, m) {
    const h = S.h, back = S.g.bk; each(S, 'fth', (i, e) => { const q = ftQ(m, i); if (back && Object.keys(q.w).length) { q.w = {}; q.x = Math.min(4, q.x + 1); q.t = -1; } if (h.lau) return; if (q.t < 0 && !q.auto && h.on >= 0 && by(S, e.pr, 4.6)) { q.auto = 1; q.t = 0; q.k = -1; say(S, 'birdgo', e.pr); }
      if (q.t >= 0) { q.t += A.DT; const k = Math.floor(q.t / FT); if (k !== q.k && k < e.si.length) { q.k = k; say(S, 'birdnote', S.xf[e.si[ftOrd(e, k)]].p, k); } if (q.t > e.si.length * FT + 2.6 + q.x * 1.5) q.t = -1; }
      if (h.on >= 0) { const n = e.si.indexOf(h.on); if (n >= 0 && !q.w[n]) { q.w[n] = 1; say(S, 'featherstep', S.xf[h.on].p, n); } if (h.on === e.gi) win(S, e.fl, 'birdok', h.x); } });
  }
  const callBird = (S, m) => { let done = 0; each(S, 'fth', (i, e) => { if (done || !by(S, e.pr, 2.6)) return; const q = ftQ(m, i); q.t = 0; q.k = -1; done = 1; say(S, 'birdgo', e.pr); }); return done; };

  // ---------- ほかけ風車 ----------
  const whQ = (m, i, e) => m.wh[i] || (m.wh[i] = { th: e.th0, w: 0, on: e.on0.slice(), c: 0, r: 0 }), whDir = a => [A.cosD(a), A.sinD(a)], mast = (e, q, k) => { const a = q.th + e.arm[k][0], r = e.arm[k][1] - 1.5; return [e.o[0] + A.cosD(a) * r, e.o[1], e.o[2] + A.sinD(a) * r]; };
  function wheels(S, m) {
    const D = A.DT; for (const i of S.L.gm.k.whl || []) { const e = S.L.ents[i]; if (S.act.indexOf(i) < 0) continue; const q = whQ(m, i, e); let x = 0, z = 0; q.on.forEach((v, k) => { if (v) { const d = whDir(q.th + e.arm[k][0]); x += d[0]; z += d[1]; } }); const l = hy(x, z); let t = 0; if (l > 0.05) { x /= l; z /= l; const w = whDir(e.wa[q.c]), cr = x * w[1] - z * w[0], dt = x * w[0] + z * w[1]; t = dt < 0 ? (cr >= 0 ? 0.62 : -0.62) : V.clamp(cr * 1.6, -0.62, 0.62); if (dt > 0 && Math.abs(cr) < 0.004) t = 0; } q.w += V.clamp(t - q.w, -0.9 * D, 0.9 * D); if (l <= 0.05 && Math.abs(q.w) < 0.01) q.w = 0; q.th += q.w * D; const mv = Math.abs(q.w) > 0.05 ? 1 : 0; if (q.r && !mv) say(S, 'wheelstop', e.o); q.r = mv; }
  }
  const sails = (S, m) => { let done = 0; each(S, 'whl', (i, e) => { if (done) return; const q = whQ(m, i, e), P = e.arm.map((a, k) => mast(e, q, k)), k = nearOf(S, P, 2.5); if (k >= 0 && e.arm[k][2] !== 0) { q.on[k] = q.on[k] ? 0 : 1; done = 1; say(S, 'sailflip', P[k], q.on[k]); return; } if (e.cock && by(S, e.cock, 2.5)) { q.c = (q.c + 1) % e.wa.length; done = 1; say(S, 'cockturn', e.cock, q.c); } }); return done; };
  function values(S) { const m = M(S), K = S.L.gm.k; if (K.whl) wheels(S, m); if (K.sbt) boats(S, m); }

  // ---------- かわる 風 ----------
  // sq：[[x, z, びょう], …] を くりかえす。かわりめは ゆっくり
  function gwind(S, e) { let T = 0; for (const q of e.sq) T += q[2]; let t = S.t % T; for (let k = 0; k < e.sq.length; k++) { const q = e.sq[k]; if (t < q[2]) { const n = e.sq[(k + 1) % e.sq.length], f = Math.min(1, t / 0.5), l = q[2] - t; return { v: [q[0] * f, q[1] * f], l, k, n: [n[0], n[1]] }; } t -= q[2]; } return { v: [0, 0], l: 0, k: 0, n: [0, 0] }; }
  const drift = S => { const h = S.h; if (h.on >= 0 || h.lau || h.dead || h.pound) return; each(S, 'gsl', (i, e) => { if (!inBox(e, h.x)) return; const w = gwind(S, e).v; h.x = V.add(h.x, [w[0] * A.DT, 0, w[1] * A.DT]); }); };

  // ---------- かぜきり ぶね ----------
  const sbQ = (m, i, e) => m.sb[i] || (m.sb[i] = { p: e.dock.slice(), sd: 1, st: 0, t: 0, a: 0 }), up2 = (e, p) => { let u = e.leg[0]; for (const l of e.leg) if (p[0] >= l[0]) u = l; return [u[1], u[2]]; }; // 風上の むき
  const bvel = (e, q) => { const u = up2(e, q.p), c = 0.74, s = 0.673 * q.sd; return [(u[0] * c - u[1] * s) * e.v, (u[1] * c + u[0] * s) * e.v]; };
  function boats(S, m) {
    const h = S.h, D = A.DT; for (const i of S.L.gm.k.sbt || []) { const e = S.L.ents[i]; if (S.act.indexOf(i) < 0) continue; const q = sbQ(m, i, e), on = h.on === e.bo && !h.dead && !h.lau; q.t += D;
      if (S.g.bk) { q.p = e.dock.slice(); q.st = 0; q.t = 0; q.sd = 1; q.of = 0; continue; } if (q.st === 3) continue; q.of = on ? 0 : (q.of || 0) + D;
      if (q.st === 0) { if (on && q.t > 0.4) { q.st = 1; q.t = 0; say(S, 'boatgo', h.x); } if (!on) q.t = 0; continue; }
      if (q.of > 2.2) { const d = [e.dock[0] - q.p[0], e.dock[1] - q.p[1]], l = hy(d[0], d[1]); if (l < 0.3) { q.p = e.dock.slice(); q.st = 0; q.t = 0; q.sd = 1; q.of = 0; } else { q.p[0] += d[0] / l * Math.min(l, 14 * D); q.p[1] += d[1] / l * Math.min(l, 14 * D); } continue; }
      if (q.st === 2) { const u = up2(e, q.p), k = 5 * Math.max(0, 1 - q.t / 1.3), x = q.p[0] - u[0] * k * D + q.n[0] * k * D, z = q.p[1] - u[1] * k * D + q.n[1] * k * D; if (!bumps(e, x, z)) { q.p[0] = x; q.p[1] = z; } if (q.t > 1.3) { q.st = 1; q.t = 0; } continue; }
      const v = bvel(e, q), k = Math.min(1, q.t / 0.6), x = q.p[0] + v[0] * k * D, z = q.p[1] + v[1] * k * D, b = bumps(e, x, z); if (b) { q.st = 2; q.t = 0; q.n = b; q.sd = -q.sd; say(S, 'boatbump', [q.p[0], e.y, q.p[1]]); continue; } q.p[0] = x; q.p[1] = z; if (hy(x - e.goal[0], z - e.goal[1]) < 2.4) { q.st = 3; q.p = e.goal.slice(); win(S, e.fl, 'boatdock', [x, e.y, z]); } }
  }
  function bumps(e, x, z) { for (const r of e.rk) { const a = x - r[0], b = z - r[1], l = hy(a, b); if (l < r[2] + 2.2) return [a / (l || 1), b / (l || 1)]; } for (const w of e.wl || []) { const a = x - w[0], b = z - w[1], px = w[2] + 2.2 - Math.abs(a), pz = w[3] + 2.2 - Math.abs(b); if (px > 0 && pz > 0) return px < pz ? [Math.sign(a), 0] : [0, Math.sign(b)]; } return null; }
  const tack = (S, m) => { let done = 0; each(S, 'sbt', (i, e) => { const q = sbQ(m, i, e); if (done || S.h.on !== e.bo || q.st === 3) return; q.sd = -q.sd; done = 1; say(S, 'boatturn', S.h.x, q.sd); }); return done; };

  // ---------- ひらいしん ----------
  const zpQ = (m, i, e) => m.zp[i] || (m.zp[i] = { h: e.h0.slice(), t: 3, n: e.rod.map(() => 0), k: -1, tm: -9, ht: e.h0.slice() }), RODH = 1.5;
  const tallest = (e, q) => { let b = -1, v = -1, tie = 0; q.h.forEach((a, k) => { const z = a + (e.base ? e.base[k] : 0); if (z > v) { v = z; b = k; tie = 0; } else if (z === v) tie = 1; }); return tie ? -1 : b; };
  function storm(S, m) {
    const h = S.h, D = A.DT; each(S, 'zap', (i, e) => { const q = zpQ(m, i, e); q.ht = q.ht.map((v, k) => v + V.clamp(q.h[k] - v, -3 * D, 3 * D)); if (S.flag[e.fl] || h.lau || hy(h.x[0] - e.o[0], h.x[2] - e.o[2]) > 26) { q.t = Math.max(q.t, 2); return; } q.t -= D; if (q.t > 0) return; q.t = e.cyc || 4; const k = tallest(e, q); q.k = k; q.tm = S.t; if (k < 0) { say(S, 'zaptie', V.add(e.o, [0, 8, 0])); return; } const p = V.add(e.rod[k], [0, q.h[k] * RODH + 1, 0]); say(S, 'zap', p, k); if (flat(S, p) < 1.9 && Math.abs(h.x[1] - e.rod[k][1]) < 3) { const d = [h.x[0] - p[0], 0, h.x[2] - p[2]], l = hy(d[0], d[2]); h.v = l > 0.1 ? [d[0] / l * 8, 7, d[2] / l * 8] : [8, 7, 0]; h.on = -1; } // そばに いると、びりっと はねとばされる（いたくは ない）
      if (e.want.indexOf(k) >= 0 && !q.n[k]) { q.n[k] = 1; say(S, 'zaplamp', p, k); if (e.want.every(w => q.n[w])) win(S, e.fl, 'zapok', p); } });
  }
  const crank = (S, m) => { let done = 0; each(S, 'zap', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.rod, 2.6); if (k < 0) return; done = 1; const q = zpQ(m, i, e); if (e.fix && e.fix[k]) { say(S, 'rodstuck', e.rod[k]); return; } const up = a => { q.h[a] = q.h[a] >= e.top ? 1 : q.h[a] + 1; }; up(k); for (const a of (e.ln && e.ln[k]) || []) up(a); q.t = Math.max(q.t, 1.6); say(S, 'rodup', e.rod[k], q.h[k]); }); return done; };

  // ---------- くもの トンネル ----------
  const ppQ = (m, i, e) => m.pp[i] || (m.pp[i] = { c: e.c0.slice() }), pdir = (q, p) => (q.c[p.c] ? -1 : 1) * (p.d || 1);
  function pipes(S, m) { const h = S.h; if (m.rd || h.lau || h.dead || m.rc > S.t) return; each(S, 'ppe', (i, e) => { const q = ppQ(m, i, e); for (const p of e.pp) { if (m.rd) return; const f = pdir(q, p) > 0, a = f ? p.P[0] : p.P[p.P.length - 1]; if (V.len(V.sub(a, h.x)) > 1.35) continue; const P = f ? p.P : p.P.slice().reverse(), n = P.length; const d = V.sub(P[n - 1], P[n - 2]), o = V.norm([d[0], 0, d[2]]); board(S, m, { k: 'p', P: P.concat([V.add(P[n - 1], V.mul(o, 1.9))]), s: 0, v: 15, ev: 3, x: () => say(S, 'pipeout', h.x) }); say(S, 'pipein', h.x); } }); }
  const flows = (S, m) => { let done = 0; each(S, 'ppe', (i, e) => { if (done) return; const k = nearOf(S, e.whl.map(w => w.p), 2.5); if (k < 0) return; const q = ppQ(m, i, e), c = e.whl[k].c; q.c[c] = q.c[c] ? 0 : 1; done = 1; say(S, 'pipeflip', e.whl[k].p, c); }); return done; };

  // ---------- 風の うまれる 所 ----------
  const wsQ = (m, i) => m.ws[i] || (m.ws[i] = { n: 0, f: [] });
  // 星の 上の むき v での リボンの なびく むき（星の 体の むきで）
  function ribbon(e, q, v) { const r = e.rd[Math.min(q.n, e.rd.length - 1)]; let o = [0, 0, 0]; r.s.forEach((s, k) => { if (q.f.indexOf(k) >= 0) return; const d = V.sub(v, V.mul(s, V.dot(v, s))); let t = V.sub(v, s); t = V.sub(t, V.mul(v, V.dot(t, v))); const l = V.len(t); if (l < 1e-3) return; t = V.mul(t, 1 / l); if (r.sw) t = V.cross(v, t); const a = A.acosD(V.clamp(V.dot(v, s), -1, 1)); o = V.add(o, V.mul(t, 1 / (0.25 + a * a))); void d; }); const l = V.len(o); return l > 1e-4 ? V.mul(o, 1 / l) : A.perp(v); }

  // ---------- かぜぶくろ ----------
  const BA = 0.93; // うちだす 風の むきの ひろさ（cos）
  function bags(S, m) { const bo = S.boss; if (!bo || bo.st !== 'blow') return; each(S, 'wbg', i => { const f = m.bg[i] || 0; if (f >= 1) return; const n = Math.min(1, f + A.DT / 1.8); m.bg[i] = n; if (n >= 1) say(S, 'bagfull', S.ep[i]); }); }
  function puffBag(S, m) { let b = -1, d = 2.7; each(S, 'wbg', i => { const l = V.len(V.sub(S.ep[i], S.h.x)); if (l < d) { d = l; b = i; } }); if (b < 0) return 0; const p = S.ep[b]; if (!((m.bg[b] || 0) >= 1)) { say(S, 'bagempty', p); return 1; } m.bg[b] = 0; const w = V.norm([p[0] - S.h.x[0], 0, p[2] - S.h.x[2]]), bo = S.boss; m.bs = { p: p.slice(), d: w, t: S.t }; say(S, 'bagshot', p); if (!bo) return 1; const q = A.bossPos(S), v = [q[0] - p[0], 0, q[2] - p[2]], l = hy(v[0], v[2]); if (l < 22 && (l < 1.2 || V.dot(w, V.mul(v, 1 / l)) > BA)) { say(S, 'baghit', q); m.bg = {}; /* ほかの ふくろも しぼむ：大風 1かいに 1ぱつ */ A.jab(S, bo.d, 9); } return 1; }

  // ---------- からだ ----------
  function hidden() { return false; }
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.gu, i = g.ei, e = S.L.ents[i]; if (g.k === 'whl') { const q = m && m.wh[i], a = (q ? q.th : e.th0) + (g.a || 0); return { p: [e.o[0] + A.cosD(a) * g.r, f.p[1], e.o[2] + A.sinD(a) * g.r], R: V.axM([0, 1, 0], -a) }; }
    const q = m && m.sb[i]; return q ? { p: [q.p[0], f.p[1], q.p[1]], R: f.R } : f;
  }

  // ---------- スピン・ドスン・まいコマ ----------
  function spinStart(S) {
    const m = M(S), K = S.L.gm.k; if (m.nx > S.t || m.rd) return; m.nx = S.t + 0.25; if (K.wwy && turn(S, m)) return; if (K.mab && pulls(S, m)) return; if (K.fth && callBird(S, m)) return; if (K.whl && sails(S, m)) return; if (K.sbt && tack(S, m)) return; if (K.zap && crank(S, m)) return; if (K.ppe && flows(S, m)) return; if (K.wbg && puffBag(S, m)) return;
    if (m.ky) { m.ky.n = (m.ky.n + 1) % 3; say(S, 'kitelen', m.ky.p, m.ky.n); } if (K.shp) gust(S, m);
  }
  function pound(S) {
    const m = M(S), h = S.h; each(S, 'wsr', (i, e) => { if (S.flag[e.fl] || h.gb !== e.bi) return; const q = wsQ(m, i), r = e.rd[q.n], f = S.xf[e.bi], v = V.norm(V.mtv(f.R, V.sub(h.x, f.p))), R = S.L.bodies[e.bi].r; let b = -1; r.s.forEach((s, k) => { if (q.f.indexOf(k) < 0 && A.acosD(V.clamp(V.dot(v, s), -1, 1)) * R < 2.3) b = k; }); if (b < 0) { say(S, 'ribno', h.x); return; } q.f.push(b); if (q.f.length < r.s.length) { say(S, 'ribhit', h.x, q.n); return; } q.n++; q.f = []; if (q.n >= e.rd.length) win(S, e.fl, 'ribok', h.x); else say(S, 'ribhit', h.x, q.n); });
  }
  function step(S, mag, inp) {
    const m = M(S), K = S.L.gm.k, h = S.h, back = !!S.g.bk, lau = S.ev.some(q => q[0] === 'launch'), bt = (inp && inp.bt) || 0; if (back || lau || h.dead) { if (m.rd) h.nd = 0; m.rd = null; m.ky = null; m.rg = 1; for (const i in m.wh) if (back) delete m.wh[i]; }
    if (h.on >= 0) m.rg = 1; if (m.rd) ride(S, m, bt); m.bt = bt; if (K.fth) birds(S, m); if (K.wwy) rivers(S, m); if (K.shp) sheep(S, m); if (K.kyt) kite(S, m); if (K.mab) each(S, 'mab', (i, e) => bend(m, i, e)); if (K.gsl) drift(S); if (K.zap) storm(S, m); if (K.ppe) pipes(S, m); if (K.wbg) bags(S, m);
  }
  const pos = () => null;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, inBox, DX, DZ, WY, wP, wcell, fans, wsrc, wwQ, stream, pathAt, pathLen, shQ, KL, KS, KC, windA, thP, kiteT, mbQ, shot, bend, FT, ftQ, ftOrd, ftLit, whQ, whDir, mast, gwind, sbQ, up2, bvel, bumps, zpQ, tallest, RODH, ppQ, pdir, wsQ, ribbon, BA, hy };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyGust = api;
})(typeof window !== 'undefined' ? window : globalThis);
