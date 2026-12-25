// ぐるぐる星わたり：g16 ゆけむり だんだんの 場所ごとの しかけ（純粋。gimmicks.js の EX から よばれる）。window.GalaxyBathhouse
// ---------------------------------------------------------------------------------
// 状態は S.g.yk。テーマは「湯と ひえ」。しっぱいしても ハートは へらない（ボスは べつ）。乱数は つかわない。
//   hsm   あつい すじの ある 湯（こおりの ランプで わたり、うき灯ろうを ともす）   egp   温泉たまご（いっせいに ゆであげる）
//   scb   石がめの こうらを みがく（泡は 走ると へる）                               yum   湯めぐり（からだの あたたかさを ちょうどに する）
//   bln   ゆげの ききゅう（ジャンプで ひを たく）                                    wdc   まきわり（おなじ 長さに きる）
//   amd   竹の といの あみだ（よこの といを たす）                                   png   おさるの たっきゅう
//   csp   大湯の 水ぐち（つめたい 所だけ こおらせられる：ボス）                      koi   こいの たきのぼり
//   nrn   のれんの きまり（つぎに くるのは？）                                       bmb   竹の 高さくらべ（のぞき窓から いくつ 見える？）
//   kct   こいの 池（いちばん 多いのは？）
(function (root) {
  'use strict';
  const TAU = Math.PI * 2; let A = null, V = null;
  const KIND = {}, MOVE = {}, BK = {}; 'hsm egp scb yum bln wdc amd png csp koi nrn bmb kct'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.yk || (S.g.yk = { q: {}, nx: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]);
  const win = (S, fl, n, p, x) => { if (!fl || S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; h.nd = 1; };
  const nearOf = (S, ps, r, y) => { let b = -1, d = r; ps.forEach((p, k) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < (y || 2.8)) { d = l; b = k; } }); return b; };
  const W = (e, x, y, z) => [e.o[0] + x, e.o[1] + y, e.o[2] + z], Q = (m, i, f) => m.q[i] || (m.q[i] = f());
  const stickZ = (S, inp) => inp.d || [0, 0, 0];
  function scan(L, m) { for (const i of m.k.scb || []) { const e = L.ents[i], N = e.N; e.u = []; for (let k = 0; k < N; k++) { const y = 1 - 2 * (k + 0.5) / N, r = Math.sqrt(1 - y * y), a = k * 2.399963; e.u.push([r * A.cosD(a), y, r * A.sinD(a)]); } } }

  // ---------- あつい すじの ある 湯 ----------
  // e.bl うき灯ろう [[x, z]], e.hs あつい 所 [{ x, z, r, ax, az, T, ph }], e.hx・hz 湯の ひろさ, e.sh 石 [[x, z, r]]（安全）
  const hsQ = (m, i) => Q(m, i, () => ({ b: {}, w: 0 })), hsP = (e, k, t) => { const s = e.hs[k], a = t * TAU / (s.T || 6) + (s.ph || 0); return W(e, s.x + (s.ax || 0) * A.sinD(a), 0, s.z + (s.az || 0) * A.cosD(a)); };
  const icy = S => { const h = S.h, l = S.ice && S.ice[S.ice.length - 1]; return !!(h.pw && h.pw.k === 'frost' && l && S.t - l.t < 0.4); };
  function streams(S, m) { const h = S.h; each(S, 'hsm', (i, e) => { const q = hsQ(m, i); if (Math.abs(h.x[1] - e.o[1]) > 4) return; e.bl.forEach((b, k) => { if (!q.b[k] && flat(S, W(e, b[0], 0, b[1])) < 1.5) { q.b[k] = 1; say(S, 'buoylit', W(e, b[0], 1, b[1]), Object.keys(q.b).length); if (Object.keys(q.b).length === e.bl.length) win(S, e.fl, 'buoyok', W(e, b[0], 1, b[1])); } });
    if (h.on >= 0 && S.L.bodies[h.on].surf !== 'onsen' && !h.dead) q.l = h.x.slice(); if (!icy(S)) return; let hot = 0; e.hs.forEach((s, k) => { if (flat(S, hsP(e, k, S.t)) < s.r - 0.15) hot = 1; }); q.w = hot ? q.w + A.DT : 0; if (q.w > 0.12) { q.w = 0; say(S, 'lampout', h.x); h.pw = null; S.ice = []; if (q.l) { h.x = q.l.slice(); h.v = [0, 0, 0]; } } }); }

  // ---------- 温泉たまご ----------
  // e.pt [[x, z]] つぼ, e.rd [[つぼ, ゆでる びょう], …] を くみあわせた もの, e.tl できあがりが もつ びょう
  const egQ = (m, i) => Q(m, i, () => ({ r: 0, p: {}, w: 0 })), egP = (e, k) => W(e, e.pt[k][0], 0, e.pt[k][1]);
  const egR = (e, q, k) => { const c = e.rd[q.r].find(v => v[0] === k), t = q.p[k]; return !c || t == null ? null : c[1] - t; }; // のこり びょう（0 いか ＝ できた）
  function boil(S, m) { each(S, 'egp', (i, e) => { if (S.flag[e.fl]) return; const q = egQ(m, i); if (q.w > 0) { q.w -= A.DT; return; } let all = 1; for (const [k, T] of e.rd[q.r]) { if (q.p[k] == null) { all = 0; continue; } const o = q.p[k]; q.p[k] += A.DT; if (o < T && q.p[k] >= T) say(S, 'eggdone', egP(e, k)); if (q.p[k] < T) all = 0; else if (q.p[k] > T + e.tl) { delete q.p[k]; all = 0; say(S, 'eggover', egP(e, k)); } }
    if (all) { q.r++; q.p = {}; q.w = 1.2; if (q.r >= e.rd.length) { q.r = e.rd.length - 1; win(S, e.fl, 'eggok', S.h.x); } else say(S, 'eggset', S.h.x, q.r); } }); }
  function dropEgg(S, m) { let done = 0; each(S, 'egp', (i, e) => { if (done || S.flag[e.fl]) return; const q = egQ(m, i), k = nearOf(S, e.pt.map((_, n) => egP(e, n)), 1.9); if (k < 0) return; done = 1; if (q.w > 0) return; if (!e.rd[q.r].some(v => v[0] === k)) return; if (q.p[k] != null) { delete q.p[k]; say(S, 'eggout', egP(e, k)); return; } q.p[k] = 0; say(S, 'eggin', egP(e, k)); }); return done; }

  // ---------- 石がめの こうら ----------
  // e.b からだ, e.N 数, e.dish せっけん [[むき]], e.cap 泡で 走れる きょり, e.need のこして いい 数
  const scQ = (m, i, e) => Q(m, i, () => ({ c: new Uint8Array(e.N), n: 0, s: 0, p: null })), scP = (S, e, u, h) => { const c = S.xf[e.bi].p; return V.add(c, V.mul(u, S.L.bodies[e.bi].r + (h || 0))); };
  function scrub(S, m) { const h = S.h; each(S, 'scb', (i, e) => { if (S.flag[e.fl]) return; const q = scQ(m, i, e); if (h.on !== e.bi) { q.p = null; return; } const u = V.norm(V.sub(h.x, S.xf[e.bi].p)), R = S.L.bodies[e.bi].r; for (const d of e.dish) if (V.len(V.sub(d, u)) * R < 1.5 && q.s < e.cap - 1) { q.s = e.cap; say(S, 'soapup', h.x); } if (q.p) { const l = V.len(V.sub(h.x, q.p)); if (l < 1.5 && q.s > 0) { q.s = Math.max(0, q.s - l); if (q.s === 0) say(S, 'soapout', h.x); } } q.p = h.x.slice();
    if (q.s > 0) { const n0 = q.n; for (let k = 0; k < e.N; k++) if (!q.c[k] && V.len(V.sub(e.u[k], u)) * R < 1.75) { q.c[k] = 1; q.n++; } if (q.n > n0) { const o = Math.floor(n0 / 10), c = Math.floor(q.n / 10); say(S, c > o ? 'scrubmany' : 'scrub', h.x, q.n); } }
    for (const j of S.act) { const f = S.L.ents[j]; if (f.k !== 'walker' || f.bi !== e.bi || S.e[j] || !S.ep[j]) continue; const v = V.norm(V.sub(S.ep[j], S.xf[e.bi].p)); for (let k = 0; k < e.N; k++) if (q.c[k] && V.len(V.sub(e.u[k], v)) * R < 1.2) { q.c[k] = 0; q.n--; say(S, 'muddy', S.ep[j]); } }
    if (q.n >= e.N - e.need) win(S, e.fl, 'scrubok', h.x); }); }

  // ---------- 湯めぐり ----------
  // e.nd [[x, z, あたたまり]]（0 はじめ・さいごが ゴール）, e.c 間, e.s0 はじめの あたたかさ, e.mx さいだい, e.gt ゴールで ちょうど
  const yuQ = (m, i, e) => Q(m, i, () => ({ at: 0, t: e.s0 })), yuP = (e, k) => W(e, e.nd[k][0] * e.c, 0, e.nd[k][1] * e.c), yuAdj = (e, a, b) => a !== b && Math.max(Math.abs(e.nd[a][0] - e.nd[b][0]), Math.abs(e.nd[a][1] - e.nd[b][1])) === 1;
  function soak(S, m) { const h = S.h; each(S, 'yum', (i, e) => { if (S.flag[e.fl] || h.on < 0) return; const q = yuQ(m, i, e), k = nearOf(S, e.nd.map((_, n) => yuP(e, n)), 2.1, 1.6); if (k < 0 || k === q.at) return; q.at = k; const t = e.nd[k][2]; if (k === 0) { q.t = e.s0; return; } if (k === e.nd.length - 1) { if (q.t === e.gt) win(S, e.fl, 'soakok', yuP(e, k)); else say(S, 'soaknot', yuP(e, k), q.t > e.gt ? 1 : 0); return; } q.t += t; if (q.t > e.mx || q.t < 0) { say(S, q.t < 0 ? 'soakcold' : 'soakdizzy', h.x); const p = yuP(e, 0); h.x = [p[0], p[1] + 0.5, p[2]]; h.v = [0, 0, 0]; q.at = 0; q.t = e.s0; say(S, 'soakback', h.x); return; } say(S, t > 0 ? 'soakhot' : 'soakcool', yuP(e, k), q.t); }); }
  function yuPlan(e, a, t) { const G = e.nd.length - 1, qu = [[a, t, []]], seen = new Set(); while (qu.length) { const [n, v, p] = qu.shift(); if (n === G) { if (v === e.gt) return p; } const key = n + '/' + v; if (seen.has(key)) continue; seen.add(key); for (let b = 0; b <= G; b++) { if (!yuAdj(e, n, b)) continue; const w = b === 0 ? e.s0 : v + e.nd[b][2]; if (w < 0 || w > e.mx) continue; qu.push([b, w, p.concat(b)]); } } return null; }

  // ---------- ゆげの ききゅう ----------
  // e.len きょり, e.H 高さ, e.gt とおりみち [{ x, y, h あきの はんぶん, a ゆれ, T }], e.dr 風 [{ a, b, g }], e.v はやさ
  const blQ = (m, i) => Q(m, i, () => ({ x: 0, y: 0, vy: 0, go: 0, bk: 0, n: 0 })), blG = (g, t) => g.y + (g.a || 0) * A.sinD(t * TAU / (g.T || 4)), blP = (e, q) => W(e, q.x, q.y + 0.6, 0);
  function balloon(S, m, inp) { const h = S.h, D = A.DT; if (S.h.dead || h.lau) { if (m.rd != null) h.nd = 0; m.rd = null; return; } each(S, 'bln', (i, e) => { const q = blQ(m, i); if (q.go === 2 || (m.rd != null && m.rd !== i)) return; if (!q.go) { if (h.on >= 0 && flat(S, W(e, 0, 0, 0)) < 1.1 && Math.abs(h.x[1] - e.o[1]) < 2) { q.go = 1; q.x = 0; q.y = 0; q.vy = 0; q.gt = 0; m.rd = i; say(S, 'balloonup', h.x); } return; }
    const J = (inp.bt || 0) & 1; q.bn = J; let g = J ? 15 : -10; for (const d of e.dr || []) if (q.x > d.a && q.x < d.b) g += d.g; q.vy = V.clamp(q.vy + g * D, -5.5, 6.5); q.y += q.vy * D; if (q.y < 0) { q.y = 0; q.vy = Math.max(0, q.vy); } if (q.y > e.H) { q.y = e.H; q.vy = Math.min(0, q.vy); } const x0 = q.x; if (q.bk > 0) { q.bk -= D; q.x = Math.max(0, q.x - 5 * D); } else q.x += e.v * D; if (J && !(m.pb & 1)) say(S, 'burner', h.x);
    if (q.bk <= 0) e.gt.forEach((o, k) => { if (x0 < o.x && q.x >= o.x) { if (Math.abs(q.y + 1 - blG(o, S.t)) < o.h) { say(S, 'gatepass', h.x, ++q.n); } else { q.x = x0; q.bk = 1.1; say(S, 'gatebump', h.x); } } }); const p = blP(e, q); h.x = p; h.v = [0, 0, 0]; h.fw = [1, 0, 0]; air(h); h.inv = Math.max(h.inv, 0.1); if (q.x >= e.len) { q.go = 2; m.rd = null; h.nd = 0; h.x = W(e, e.len + 2.2, e.ey + 0.7, 0); h.v = [1, 0, 0]; win(S, e.fl, 'balloonok', h.x); } }); }

  // ---------- まきわり ----------
  // e.rd [{ c きる 所（0〜1）の 目あて }], e.lg 長さ（まきは x の むき）
  const wdQ = (m, i) => Q(m, i, () => ({ r: 0, c: [], w: 0, f: 0 })), wdTol = (e, r) => 0.62 / e.lg, wdHit = (e, r, c, u) => e.rd[r].c.findIndex((t, k) => Math.abs(t - u) < wdTol(e, r) && !c.some(v => v.k === k));
  function chop(S, m) { let done = 0; each(S, 'wdc', (i, e) => { if (done || S.flag[e.fl]) return; const q = wdQ(m, i), h = S.h, u = (h.x[0] - e.o[0]) / e.lg + 0.5; if (Math.abs(h.x[2] - e.o[2]) > 2 || u < 0 || u > 1 || Math.abs(h.x[1] - e.o[1]) > 3) return; done = 1; if (q.w > 0) return; const k = wdHit(e, q.r, q.c, u), p = W(e, (u - 0.5) * e.lg, 1, 0); if (k < 0) { q.c.push({ u, k: -1 }); q.w = 1.3; q.x = 1; q.f++; say(S, 'logbad', p); return; } q.c.push({ u: e.rd[q.r].c[k], k }); if (q.c.length === e.rd[q.r].c.length) { q.w = 1.3; q.x = 0; say(S, 'logset', p, q.r + 1); } else say(S, 'logcut', p); }); return done; }
  function logs(S, m) { each(S, 'wdc', (i, e) => { const q = m.q[i]; if (!q || !(q.w > 0) || S.flag[e.fl]) return; q.w -= A.DT; if (q.w > 0) return; q.c = []; if (!q.x) { q.f = 0; q.r++; if (q.r >= e.rd.length) { q.r = e.rd.length - 1; win(S, e.fl, 'logok', W(e, 0, 1, 0)); } else say(S, 'lognext', W(e, 0, 1, 0)); } }); }

  // ---------- 竹の といの あみだ ----------
  // e.nl 本数, e.L だん, e.b0 はじめから ある よこの とい [[だん, 左の 列]], e.nk たせる 数, e.g 列ごとの 行き先（g[はじめの 列] = おわりの 列）
  const amQ = (m, i) => Q(m, i, () => ({ b: [], t: -1 })), amZ = (e, l) => (l - (e.nl - 1) / 2) * 2.7, amX = (e, r) => (r - (e.L - 1) / 2) * 2.5, amP = (e, r, l) => W(e, amX(e, r), 0, amZ(e, l) + 1.35), amB = (e, w) => W(e, amX(e, -1) - 1.9, 0, 0);
  const amHas = (l, r, a) => l.some(b => b[0] === r && b[1] === a), amCan = (e, b, r, a) => { const l = e.b0.concat(b); return a >= 0 && a < e.nl - 1 && !amHas(l, r, a) && !amHas(l, r, a - 1) && !amHas(l, r, a + 1); };
  const amRun = (e, b, s, R) => { const l = e.b0.concat(b); let c = s; for (let r = 0; r < (R == null ? e.L : R); r++) { if (amHas(l, r, c)) c++; else if (amHas(l, r, c - 1)) c--; } return c; }, amOk = (e, b) => e.g.every((g, s) => amRun(e, b, s) === g);
  function amPlans(e, max) { const sl = [], o = []; for (let r = 0; r < e.L; r++) for (let a = 0; a < e.nl - 1; a++) if (amCan(e, [], r, a)) sl.push([r, a]); const go = (k, b) => { if (o.length >= (max || 999)) return; if (amOk(e, b)) o.push(b.slice()); if (b.length >= e.nk) return; for (let j = k; j < sl.length; j++) if (amCan(e, b, sl[j][0], sl[j][1])) go(j + 1, b.concat([sl[j]])); }; go(0, []); return o; }
  function chute(S, m) { let done = 0; each(S, 'amd', (i, e) => { if (done || S.flag[e.fl]) return; const q = amQ(m, i); if (flat(S, amB(e)) < 1.5) { done = 1; if (q.t < 0) { q.t = 0; say(S, 'chuterun', amB(e)); } return; } const sl = []; for (let r = 0; r < e.L; r++) for (let a = 0; a < e.nl - 1; a++) sl.push([r, a]); const k = nearOf(S, sl.map(s => amP(e, s[0], s[1])), 1.3); if (k < 0) return; done = 1; if (q.t >= 0) return; const [r, a] = sl[k], p = amP(e, r, a), j = q.b.findIndex(b => b[0] === r && b[1] === a); if (j >= 0) { q.b.splice(j, 1); say(S, 'chuteoff', p); return; } if (amHas(e.b0, r, a) || !amCan(e, q.b, r, a) || q.b.length >= e.nk) { say(S, 'chuteno', p); return; } q.b.push([r, a]); say(S, 'chuteon', p); }); return done; }
  const AMT = 0.42; function flow(S, m) { each(S, 'amd', (i, e) => { const q = m.q[i]; if (!q || q.t < 0 || S.flag[e.fl]) return; q.t += A.DT; if (q.t < (e.L + 1) * AMT + 0.5) return; q.t = -1; if (amOk(e, q.b)) win(S, e.fl, 'chuteok', W(e, amX(e, e.L), 1, 0)); else say(S, 'chutebad', W(e, amX(e, e.L), 1, 0)); }); }

  // ---------- おさるの たっきゅう ----------
  // e.rd [{ T 玉の びょう, vo さるの はやさ, w かち }], e.sq おちる 所の じゅん
  const HX = -3.6, BX = 7, pnQ = (m, i) => Q(m, i, () => ({ r: 0, st: 0, t: 0, oz: 0, me: 0, op: 0, n: 0, z0: 0, z1: 0, w: 1.6 })), pnIn = (e, q) => { const T = e.rd[q.r].T, u = q.t / T; if (u < 0.68) { const v = u / 0.68; return [BX + (HX - BX) * v, 1.2 + 6.5 * v * (1 - v) - 1.1 * v, q.z0 + (q.z1 - q.z0) * v]; } const v = (u - 0.68) / 0.32; return [HX - 5.2 * v, 0.1 + 7.2 * v * (1 - v) + 0.6 * v, q.z1 + (q.z1 - q.z0) * 0.32 * v]; }, pnOut = (e, q) => { const v = q.t / 0.95; return [q.x0 + (BX - q.x0) * v, 1.1 + 9 * v * (1 - v), q.z0 + (q.z1 - q.z0) * v]; };
  function rally(S, m) { const h = S.h, D = A.DT; each(S, 'png', (i, e) => { if (S.flag[e.fl]) return; const q = pnQ(m, i), R = e.rd[q.r], in0 = h.x[0] < e.o[0] - 0.5 && h.x[0] > e.o[0] - 11 && Math.abs(h.x[2] - e.o[2]) < 8 && Math.abs(h.x[1] - e.o[1]) < 4 && !h.dead; if (!in0) { q.st = 0; q.w = 1.4; return; }
    if (q.st === 0) { q.oz -= V.clamp(q.oz, -2 * D, 2 * D); q.w -= D; if (q.w <= 0) { q.st = 1; q.t = 0; q.z0 = q.oz; q.z1 = e.sq[q.n++ % e.sq.length]; say(S, 'pongserve', W(e, BX, 1, q.oz)); } return; }
    if (q.st === 1) { q.t += D; q.oz -= V.clamp(q.oz, -R.vo * 0.35 * D, R.vo * 0.35 * D); if (q.t >= R.T) { q.st = 0; q.w = 1.5; q.op++; say(S, 'pongmiss', W(e, HX - 4, 0.5, q.z1)); if (q.op >= 5) { q.op = q.me = 0; say(S, 'pongagain', h.x); } } return; }
    q.t += D; const d = q.z1 - q.oz, s = R.vo * D; q.oz += V.clamp(d, -s, s); if (q.t >= 0.95) { if (Math.abs(q.z1 - q.oz) < 0.9) { q.st = 1; q.t = 0; q.z0 = q.z1; q.z1 = e.sq[q.n++ % e.sq.length]; say(S, 'pongback', W(e, BX, 1, q.oz)); } else { q.st = 0; q.w = 1.4; q.me++; say(S, 'pongpoint', W(e, BX, 1, q.z1), q.me); if (q.me >= R.w) { q.me = q.op = 0; if (q.r + 1 >= e.rd.length) win(S, e.fl, 'pongok', W(e, BX, 1, 0)); else { q.r++; q.w = 2.2; say(S, 'pongset', W(e, BX, 1, 0), q.r); } } } } }); }
  function smash(S, m) { let done = 0; each(S, 'png', (i, e) => { if (done || S.flag[e.fl]) return; const q = m.q[i], h = S.h; if (!q || q.st !== 1) return; const b = W(e, ...pnIn(e, q)); if (b[0] > e.o[0] - 1.5 || flat(S, b) > 2.6 || Math.abs(b[1] - h.x[1]) > 2.6) return; done = 1; const f = h.fw, z = V.clamp((b[2] - e.o[2]) * 0.3 + (f[0] > -0.3 ? f[2] * 5.4 : 0), -3.9, 3.9); q.st = 2; q.t = 0; q.x0 = b[0] - e.o[0]; q.z0 = b[2] - e.o[2]; q.z1 = z; say(S, 'ponghit', b); }); return done; }

  // ---------- 大湯の 水ぐち（ボス） ----------
  // e.sp 水ぐち [[x, z]]（まんなかの 島の ふち。むいて いる ほうの 1/4 が ひえる）, e.cd ひえて いる びょう
  const csQ = (m, i, e) => Q(m, i, () => ({ c: e.sp.map(() => 0), w: 0 })), csS = (e, p) => { let b = 0, bd = -9; const x = p[0] - e.o[0], z = p[2] - e.o[2]; e.sp.forEach((s, k) => { const d = (x * s[0] + z * s[1]) / hy(s[0], s[1]); if (d > bd) { bd = d; b = k; } }); return b; }, csP = (e, k) => W(e, e.sp[k][0], 0, e.sp[k][1]);
  function spouts(S, m) { const h = S.h; each(S, 'csp', (i, e) => { const q = csQ(m, i, e); q.c.forEach((c, k) => { if (c <= 0) return; q.c[k] = Math.max(0, c - A.DT); if (c > 3 && q.c[k] <= 3) say(S, 'poolwarm', csP(e, k)); }); if (S.ice && S.ice.length) S.ice = S.ice.filter(o => q.c[csS(e, o.p)] > 0); if (!icy0(S, e)) { q.w = 0; return; } if (q.c[csS(e, h.x)] > 0) { q.w = 0; return; } q.w += A.DT; if (q.w > 0.1) { q.w = 0; const d = V.norm([e.o[0] - h.x[0], 0, e.o[2] - h.x[2]]), l = hy(e.o[0] - h.x[0], e.o[2] - h.x[2]), v = Math.max(3, (l - 4.6) / 0.95); h.v = [d[0] * v, 12.4, d[2] * v]; air(h); h.nd = 0; h.inv = Math.max(h.inv, 1.2); say(S, 'poolhot', h.x); } }); }
  const icy0 = (S, e) => { const h = S.h; return h.on >= 0 && h.on === S.L.idx[e.pbd] && h.pw && h.pw.k === 'frost' && hy(h.x[0] - e.o[0], h.x[2] - e.o[2]) > e.ir; };
  function openSpout(S, m) { let done = 0; each(S, 'csp', (i, e) => { if (done) return; const k = nearOf(S, e.sp.map((_, n) => csP(e, n)), 1.9); if (k < 0) return; done = 1; csQ(m, i, e).c[k] = e.cd; say(S, 'poolcool', csP(e, k), k); }); return done; }

  // ---------- こいの たきのぼり ----------
  // e.ob この たきの かけらの id（ぜんぶ とるまで 下へ もどる）, e.len, e.W はば, e.v はやさ, e.dx・dy かたむき, e.ev [{ s, k 'log' はねる・'rock' よける・'jet' 上へ とばす, z, w, a ゆれ, T }]
  const koQ = (m, i) => Q(m, i, () => ({ s: 0, z: 0, vz: 0, y: 0, vy: 0, v: 0, go: 0 })), koZ = (o, t) => o.z + (o.a || 0) * A.sinD(t * TAU / (o.T || 4)), koP = (e, s, z, y) => W(e, s * e.dx - y * e.dy, s * e.dy + y * e.dx, z);
  function climb(S, m, inp) { const h = S.h, D = A.DT; each(S, 'koi', (i, e) => { const q = koQ(m, i); if (q.go === 2 || (m.rd != null && m.rd !== i)) return; if (!q.go) { if (!h.dead && !h.lau && h.on >= 0 && flat(S, koP(e, 0, 0, 0)) < 1.5 && Math.abs(h.x[1] - e.o[1]) < 2) { Object.assign(q, { s: 0, z: 0, vz: 0, y: 0, vy: 0, v: 0, go: 1 }); m.rd = i; say(S, 'koion', h.x); } return; }
    const w = stickZ(S, inp), J = (inp.bt || 0) & 1; q.vz += (w[2] * 8 - q.vz) * Math.min(1, 9 * D); q.z = V.clamp(q.z + q.vz * D, -e.W, e.W); if (J && !(m.pb & 1) && q.y <= 0) { q.vy = 9.5; q.y = 0.01; say(S, 'koihop', h.x); } if (q.y > 0) { q.y += q.vy * D; q.vy -= 24 * D; if (q.y <= 0) { q.y = 0; q.vy = 0; say(S, 'koidip', h.x); } } q.v = Math.min(e.v, q.v + 11 * D); const s0 = q.s; q.s = Math.max(0, q.s + q.v * D);
    if (q.v > 0) for (const o of e.ev) if (s0 < o.s && q.s >= o.s) { const near = Math.abs(q.z - koZ(o, S.t)) < o.w + (o.k === 'jet' ? 0.3 : 0.45); if (!near) continue; if (o.k === 'jet') { q.vy = 13; q.y = Math.max(q.y, 0.01); say(S, 'koijet', h.x); } else if (o.k === 'rock' || q.y < 0.75) { q.s = s0; q.v = -8; say(S, 'koibump', h.x); } }
    h.x = koP(e, q.s, q.z, q.y + 0.75); h.v = [0, 0, 0]; h.fw = [1, 0, 0]; air(h); h.inv = Math.max(h.inv, 0.1); if (q.s >= e.len) { m.rd = null; h.nd = 0; if ((e.ob || []).some(id => !S.e[S.L.eidx[id]])) { q.go = 0; h.x = koP(e, 0, 0, 0); h.x[1] += 0.6; h.v = [0, 0, 0]; say(S, 'koiback', h.x); return; } q.go = 2; h.x = koP(e, e.len, 0, 0); h.x[0] += 2.6; h.x[1] += 1.2; h.v = [3, 3, 0]; win(S, e.fl, 'koiok', h.x); } }); }

  // ---------- のれんの きまり ----------
  // e.rd [{ s [[色, 点]] お手本, o [[色, 点] ×3] えらぶ のれん, a こたえ }], e.c へやの 長さ。へやの さかいは x = (k + 1) * e.c
  const nrQ = (m, i, e) => Q(m, i, () => ({ k: 0, r: e.rd.map(() => 0) })), NZ = 3.3, nrO = (e, q, k, l) => e.rd[k].o[(l + q.r[k]) % 3], nrA = (e, q, k) => (e.rd[k].a - q.r[k] + 6) % 3;
  function noren(S, m) { const h = S.h; each(S, 'nrn', (i, e) => { if (S.flag[e.fl]) return; const q = nrQ(m, i, e), x = h.x[0] - e.o[0], X = (q.k + 1) * e.c; if (Math.abs(h.x[1] - e.o[1]) > 4 || Math.abs(h.x[2] - e.o[2]) > 6 || x < X || x > X + 2) return; const l = V.clamp(Math.round((h.x[2] - e.o[2]) / NZ) + 1, 0, 2); if (l === nrA(e, q, q.k)) { q.k++; if (q.k >= e.rd.length) { q.k = e.rd.length - 1; win(S, e.fl, 'norenok', h.x); } else say(S, 'norenyes', h.x, q.k); return; } q.r[q.k] = (q.r[q.k] + 1) % 3; say(S, 'norenno', h.x); h.x = [e.o[0] + X - e.c + 1.3, h.x[1], e.o[2]]; h.v = [0, 0, 0]; }); }

  // ---------- 竹の 高さくらべ ----------
  // e.rd [{ n, g はじめから ある 高さ（0 は じぶんで）, l r t b のぞき窓の 数（0 は なし） }]。行 z・列 x
  const bmQ = (m, i, e) => Q(m, i, () => ({ r: 0, h: e.rd[0].g.slice() })), bmP = (e, r, x, z) => W(e, (x - (r.n - 1) / 2) * e.c, 0, (z - (r.n - 1) / 2) * e.c);
  const bmSee = l => { let t = 0, n = 0; for (const v of l) if (v > t) { t = v; n++; } return n; }, bmRow = (r, h, z) => Array.from({ length: r.n }, (_, x) => h[z * r.n + x]), bmCol = (r, h, x) => Array.from({ length: r.n }, (_, z) => h[z * r.n + x]);
  const bmClues = r => { const o = []; for (let k = 0; k < r.n; k++) { if (r.l[k]) o.push(['l', k, r.l[k]]); if (r.r[k]) o.push(['r', k, r.r[k]]); if (r.t[k]) o.push(['t', k, r.t[k]]); if (r.b[k]) o.push(['b', k, r.b[k]]); } return o; }, bmLine = (r, h, c) => { const a = c[0] === 'l' || c[0] === 'r' ? bmRow(r, h, c[1]) : bmCol(r, h, c[1]); return c[0] === 'r' || c[0] === 'b' ? a.reverse() : a; };
  const bmDup = (r, h) => { for (let k = 0; k < r.n; k++) for (const a of [bmRow(r, h, k), bmCol(r, h, k)]) { const f = a.filter(v => v); if (new Set(f).size !== f.length) return true; } return false; }, bmOk = (r, h) => h.every(v => v) && !bmDup(r, h) && bmClues(r).every(c => bmSee(bmLine(r, h, c)) === c[2]);
  function bmAll(r, max) { const o = [], h = r.g.slice(), go = k => { if (o.length >= (max || 99)) return; if (k === h.length) { if (bmOk(r, h)) o.push(h.slice()); return; } if (r.g[k]) { go(k + 1); return; } for (let v = 1; v <= r.n; v++) { h[k] = v; if (!bmDup(r, h)) go(k + 1); h[k] = 0; } }; go(0); return o; }
  function grow(S, m) { let done = 0; each(S, 'bmb', (i, e) => { if (done || S.flag[e.fl]) return; const q = bmQ(m, i, e), r = e.rd[q.r], k = nearOf(S, r.g.map((_, n) => bmP(e, r, n % r.n, Math.floor(n / r.n))), 1.35); if (k < 0) return; done = 1; const p = bmP(e, r, k % r.n, Math.floor(k / r.n)); if (r.g[k]) { say(S, 'bamboofix', p); return; } q.h[k] = (q.h[k] + 1) % (r.n + 1); say(S, 'bamboo', p, q.h[k]); if (bmOk(r, q.h)) { if (q.r === e.rd.length - 1) { win(S, e.fl, 'bambook', p); return; } q.r++; q.h = e.rd[q.r].g.slice(); say(S, 'bambooset', p, q.r); } }); return done; }

  // ---------- こいの 池 ----------
  // e.pp [[x, z]] 池, e.rd [{ p [[赤, 白]] 池ごと, w 0 ぜんぶ・1 赤だけ・2 白だけ, mn 1 なら いちばん 少ない }]
  const kcQ = (m, i) => Q(m, i, () => ({ r: 0, s: 0, no: 0 })), kcN = (e, q, k) => e.rd[q.r].p[(k + q.s) % e.pp.length], kcV = (r, n) => (r.w === 1 ? n[0] : r.w === 2 ? n[1] : n[0] + n[1]), kcA = (e, q) => { const r = e.rd[q.r], l = e.pp.map((_, k) => kcV(r, kcN(e, q, k))), v = r.mn ? Math.min(...l) : Math.max(...l); return l.indexOf(v); };
  function scoop(S, m) { let done = 0; each(S, 'kct', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.pp.map(p => W(e, p[0], 0, p[1])), 3.2); if (k < 0) return; done = 1; const q = kcQ(m, i), p = W(e, e.pp[k][0], 0.5, e.pp[k][1]); if (k === kcA(e, q)) { if (q.r === e.rd.length - 1) { win(S, e.fl, 'koiponds', p); return; } q.r++; q.s = 0; say(S, 'koiyes', p, q.r); } else { q.s = (q.s + 1) % e.pp.length; say(S, 'koino', p); } }); return done; }

  function xf(S, b, f) { return f; }
  function values() {}
  function hidden() { return false; }
  function spinStart(S) { const m = M(S), K = S.L.gm.k; if (m.rd != null || m.nx > S.t) return; m.nx = S.t + 0.25; if (K.png && smash(S, m)) return; if (K.csp && openSpout(S, m)) return; if (K.egp && dropEgg(S, m)) return; if (K.amd && chute(S, m)) return; if (K.bmb && grow(S, m)) return; if (K.kct) scoop(S, m); }
  function pound(S) { if (S.L.gm.k.wdc) chop(S, M(S)); }
  function step(S, mag, inp) { const m = M(S), K = S.L.gm.k, I = inp || { bt: 0 }; if (S.g.bk || S.h.dead) { if (m.rd != null) { S.h.nd = 0; const q = m.q[m.rd]; if (q) q.go = 0; } m.rd = null; } if (K.hsm) streams(S, m); if (K.egp) boil(S, m); if (K.scb) scrub(S, m); if (K.yum) soak(S, m); if (K.bln) balloon(S, m, I); if (K.wdc) logs(S, m); if (K.amd) flow(S, m); if (K.png) rally(S, m); if (K.csp) spouts(S, m); if (K.koi) climb(S, m, I); if (K.nrn) noren(S, m); m.pb = I.bt | 0; }
  const pos = () => null;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, hy, W, hsQ, hsP, egQ, egP, egR, scQ, scP, yuQ, yuP, yuAdj, yuPlan, blQ, blG, blP, wdQ, wdTol, wdHit, amQ, amZ, amX, amP, amB, amHas, amCan, amRun, amOk, amPlans, AMT, HX, BX, pnQ, pnIn, pnOut, csQ, csS, csP, koQ, koZ, koP, NZ, nrQ, nrO, nrA, bmQ, bmP, bmSee, bmClues, bmLine, bmDup, bmOk, bmAll, kcQ, kcN, kcV, kcA };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyBathhouse = api;
})(typeof window !== 'undefined' ? window : globalThis);
