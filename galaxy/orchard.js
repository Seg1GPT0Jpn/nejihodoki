// ぐるぐる星わたり：みのりの くだものえんの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyOrchard
// ---------------------------------------------------------------------------------
// テーマは「みのり ＝ 落ちる・ころがる・そだつ」。覚えている ことは S.g.or（M(S)）。どれにも 時間せいげんは ない。
//   ntr   ころころの 坂（ナッツが とおると 葉の むきが かわる。どの 口から 入れるかで かごに わける）
//   nth   ナッツ なげ（とぶ みちは いつも おなじ。立つ 場所と むきで かねに あてる）
//   bee   はちの ダンス（まうえ＝お日さま。ダンスの かたむきと ふるえた 数で 花の 場所が わかる）
//   hvs   ゆらして うける（ドスンで ゆらす。ひくい 実から じゅんに おちて くる）
//   tnt   かごの なぞ（木 1本に かごが 1つ。かごどうしは となりあわない）
//   lgr   まるたの 川（体 lgr）
//   lfd   ひらひら おちる 葉（体 lfd。みちは どの 葉も おなじ）
//   pod   はじける さや（1つ はじくと、矢じるしの さきも はじける。1かいで ぜんぶ）
//   vsw   つるから つるへ（空中で つかまり、ジャンプで はなす）
//   tng   からまった つる（目で たどる）
//   crw   かかしの ゆびさす 先（2つの 線の まじわる ところ）
//   wgh   どんぐりの てんびん（1つだけ おもい）
//   btr   実の なる 木（ボスが ぶつかると 実が おちる）
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const TAU = Math.PI * 2;
  const KIND = {}, MOVE = {}, BK = { lgr: 1, lfd: 1 }; 'ntr nth bee hvs tnt lgr lfd pod vsw tng crw wgh btr'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.or || (S.g.or = { nt: {}, th: {}, be: {}, hv: {}, te: {}, pd: {}, tg: {}, cw: {}, wg: {}, bt: {}, vs: null, vb: 0, nx: 0, tc: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]), by = (S, p, r, y) => flat(S, p) < r && Math.abs(p[1] - S.h.x[1]) < (y || 2.6);
  const win = (S, fl, n, p, x) => { if (!fl || S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; h.nd = 1; };
  const nearOf = (S, ps, r, y) => { let b = -1, d = r; ps.forEach((p, k) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < (y || 2.8)) { d = l; b = k; } }); return b; };
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; // むき 0:おく（+x） 1:右（+z） 2:手まえ 3:左
  function scan(L, m) { L.bodies.forEach(b => { if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; }); for (const i of m.k.lgr || []) { const e = L.ents[i]; e.bs = L.bodies.map((b, n) => (b.mg && b.mg.k === 'lgr' && b.mg.e === e.id ? n : -1)).filter(n => n >= 0); } for (const i of m.k.lfd || []) { const e = L.ents[i]; e.bs = L.bodies.map((b, n) => (b.mg && b.mg.k === 'lfd' && b.mg.e === e.id ? n : -1)).filter(n => n >= 0); } }
  const grid = (e, x, z, y) => [e.o[0] + (x - (e.nx - 1) / 2) * e.c, e.o[1] + (y || 0), e.o[2] + (z - (e.nz - 1) / 2) * e.c];
  const cellOf = (e, p) => { const x = Math.round((p[0] - e.o[0]) / e.c + (e.nx - 1) / 2), z = Math.round((p[2] - e.o[2]) / e.c + (e.nz - 1) / 2); return x >= 0 && z >= 0 && x < e.nx && z < e.nz && Math.abs(p[1] - e.o[1]) < 2.4 ? [x, z] : null; };

  // ---------- ころころの 坂 ----------
  // e.E 入り口の 数, e.f0 葉の むき（だんごと。0:左 1:右）, e.goal かごの 数, e.pads 入れる 場所, e.rs やりなおしの せん
  const NT = 0.42, ntQ = (m, i, e) => m.nt[i] || (m.nt[i] = { f: e.f0.map(r => r.slice()), c: e.goal.map(() => 0), n: null });
  const ntP = (e, r, c) => [e.o[0] + r * e.cy, e.o[1], e.o[2] + (c - (e.E + r - 1) / 2) * e.cx];
  function ntFall(e, f, k) { const g = f.map(r => r.slice()); let c = k; for (let r = 0; r < g.length; r++) { const d = g[r][c]; g[r][c] = 1 - d; c += d; } return { f: g, b: c }; }
  function dropIn(S, m) { let done = 0; each(S, 'ntr', (i, e) => { if (done || S.flag[e.fl]) return; const q = ntQ(m, i, e), k = nearOf(S, e.pads, 1.5); if (k >= 0) { done = 1; if (q.n) return; q.n = { r: 0, c: k, t: 0 }; say(S, 'nutdrop', ntP(e, 0, k), k); return; } if (by(S, e.rs, 1.7)) { done = 1; m.nt[i] = null; say(S, 'nutback', e.rs); } }); return done; }
  function nuts(S, m) { each(S, 'ntr', (i, e) => { const q = ntQ(m, i, e), n = q.n; if (!n) return; n.t += A.DT; if (n.t < NT) return; n.t -= NT; if (n.r < e.f0.length) { const d = q.f[n.r][n.c]; q.f[n.r][n.c] = 1 - d; n.pc = n.c; n.r++; n.c += d; say(S, 'nutturn', ntP(e, n.r - 1, n.pc), n.r); return; } q.n = null; q.c[n.c]++; const p = ntP(e, n.r, n.c); if (q.c[n.c] > e.goal[n.c]) { m.nt[i] = null; say(S, 'nutspill', p); return; } if (q.c.every((v, k) => v === e.goal[k])) win(S, e.fl, 'nutok', p); else say(S, 'nutin', p, q.c[n.c]); }); }
  function ntPlan(e, q) { const Q = [[q.f, q.c, []]], seen = new Set(); while (Q.length) { const [f, c, p] = Q.shift(); if (c.every((v, k) => v === e.goal[k])) return p; const key = JSON.stringify([f, c]); if (seen.has(key)) continue; seen.add(key); for (let k = 0; k < e.E; k++) { const r = ntFall(e, f, k), d = c.slice(); if (++d[r.b] > e.goal[r.b]) continue; Q.push([r.f, d, p.concat(k)]); } } return null; }

  // ---------- ナッツ なげ ----------
  // e.tg [{ p, a ゆれる はば, T, ph, w 輪の 半径 }]。ナッツは engine の ものを そのまま とばす（前へ 14、上へ 6、おもさ 22）
  const thP = (S, e, k) => { const g = e.tg[k], a = TAU * S.t / (g.T || 1) + (g.ph || 0); return g.w ? [g.p[0], g.p[1] + g.w * A.sinD(a), g.p[2] + g.w * A.cosD(a)] : g.a ? [g.p[0] + g.a[0] * A.sinD(a), g.p[1] + g.a[1] * A.sinD(a), g.p[2] + g.a[2] * A.sinD(a)] : g.p; };
  const thQ = (m, i, e) => m.th[i] || (m.th[i] = { h: e.tg.map(() => 0) }), arcY = t => 1 + 6 * t - 11 * t * t;
  // すこしの ずれは なおす：むき 16度、つよさ 18% まで
  function aim(S, e, q, o) { const v = hy(o.v[0], o.v[2]); if (v < 1) return; let b = null, bs = 1; const t0 = S.t; e.tg.forEach((_, k) => { if (q.h[k]) return; let T = 0.6, p = thP(S, e, k); for (let n = 0; n < 3; n++) { const dy = p[1] - o.p[1]; T = (o.v[1] + Math.sqrt(Math.max(0, o.v[1] * o.v[1] - 44 * dy))) / 22; S.t = t0 + T; p = thP(S, e, k); S.t = t0; } const dx = p[0] - o.p[0], dz = p[2] - o.p[2], l = hy(dx, dz) || 1, c = (dx * o.v[0] + dz * o.v[2]) / l / v, r = l / T / v; if (c < 0.961 || r < 0.78 || r > 1.28) return; const s = (1 - c) * 20 + Math.abs(r - 1); if (s < bs) { bs = s; const u = v * V.clamp(r, 0.82, 1.18); b = [dx / l * u, dz / l * u]; } }); if (b) o.v = [b[0], o.v[1], b[1]]; }
  function tosses(S, m) { if (!S.pr) return; each(S, 'nth', (i, e) => { if (S.flag[e.fl]) return; const q = thQ(m, i, e); for (const o of S.pr) { if (o.k !== 'nut' || o.t > 3.9) continue; if (!o.aj) { o.aj = 1; aim(S, e, q, o); } e.tg.forEach((_, k) => { if (q.h[k] || o.t > 3.9) return; const p = thP(S, e, k); if (V.len(V.sub(p, o.p)) > (e.r || 1.8)) return; q.h[k] = 1; o.t = 9; const n = q.h.reduce((a, b) => a + b, 0); if (n === e.tg.length) win(S, e.fl, 'tossok', p); else say(S, 'tosshit', p, n); }); } }); }

  // ---------- はちの ダンス ----------
  // e.rd [{ d むき 0〜7（45度ずつ・右まわり）, n とおさ 1〜3, s お日さまの むき, mv お日さまが うごく }]
  const BR = [4.2, 7.5, 10.8], bee = d => [A.cosD(d * TAU / 8), A.sinD(d * TAU / 8)], beeP = (e, d, n) => { const v = bee(d), r = BR[n - 1]; return [e.o[0] + v[0] * r, e.o[1], e.o[2] + v[1] * r]; };
  const sunA = (S, e, r) => r.s + (r.mv ? S.t / r.mv * 8 : 0), beQ = (m, i) => m.be[i] || (m.be[i] = { r: 0, no: [], t: 0 });
  function petal(S, m) { let done = 0; each(S, 'bee', (i, e) => { if (done || S.flag[e.fl] || Math.abs(S.h.x[1] - e.o[1]) > 2.4) return; const q = beQ(m, i), r = e.rd[q.r]; let b = null, bl = 1.7; for (let d = 0; d < 8; d++) for (let n = 1; n < 4; n++) { const l = flat(S, beeP(e, d, n)); if (l < bl) { bl = l; b = [d, n]; } } if (!b) return; done = 1; const p = beeP(e, b[0], b[1]), key = b[0] + '/' + b[1]; if (b[0] === r.d && b[1] === r.n) { q.r++; q.no = []; q.t = 0; if (q.r >= e.rd.length) win(S, e.fl, 'beeok', p); else say(S, 'beegot', p, q.r); } else if (q.no.indexOf(key) < 0) { q.no.push(key); say(S, 'beeno', p); } }); return done; }
  const bees = (S, m) => each(S, 'bee', (i, e) => { if (S.flag[e.fl]) return; const q = beQ(m, i), d0 = q.t; q.t += A.DT; const r = e.rd[q.r], c = d0 % 3; if (by(S, e.o, 13)) for (let k = 0; k < r.n; k++) if (c < 0.6 + k * 0.45 && c + A.DT >= 0.6 + k * 0.45) say(S, 'beewag', e.o, k); });

  // ---------- ゆらして うける ----------
  // e.tr みき [x, z], e.fr [{ p:[x, z], h 高さ, k 1:いが }], e.v おちる はやさ。st 0 まつ 1 おちて いる 2 やすむ
  const hvQ = (m, i, e) => m.hv[i] || (m.hv[i] = { st: 0, t: 0, g: e.fr.map(() => 0), s: 1 }), hvY = (e, q, k) => e.fr[k].h - (q.st === 1 ? Math.max(0, q.t - 0.5) * e.v * q.s : 0);
  function shake(S, m) { let done = 0; each(S, 'hvs', (i, e) => { if (done || S.flag[e.fl]) return; const p = [e.o[0] + e.tr[0], e.o[1], e.o[2] + e.tr[1]]; if (!by(S, p, 3.4)) return; done = 1; const q = hvQ(m, i, e); if (q.st) return; q.st = 1; q.t = 0; q.g = e.fr.map(() => 0); say(S, 'fruitshake', p); }); return done; }
  function fruits(S, m) { const h = S.h; each(S, 'hvs', (i, e) => { const q = hvQ(m, i, e); if (S.flag[e.fl] || !q.st) return; q.t += A.DT; if (q.st === 2) { if (q.t > 1.1) { q.st = 0; q.g = e.fr.map(() => 0); } return; } e.fr.forEach((f, k) => { if (q.g[k]) return; const y = hvY(e, q, k), p = [e.o[0] + f.p[0], e.o[1] + y, e.o[2] + f.p[1]], l = flat(S, p), dy = p[1] - h.x[1]; if (l < (f.k ? 0.9 : 1.45) && dy < 1.5 && dy > -0.8 && !h.dead) { q.g[k] = 1; if (f.k) { if (A.hurt(S, p)) say(S, 'fruitburr', p); } else say(S, 'fruitgot', p, q.g.filter((v, j) => v === 1 && !e.fr[j].k).length); } else if (y < 0.3) { q.g[k] = f.k ? 1 : 2; say(S, f.k ? 'fruitthud' : 'fruitmiss', p); } }); if (q.g.every(v => v)) { if (q.g.every(v => v === 1)) win(S, e.fl, 'fruitok', h.x); else { q.st = 2; q.t = 0; q.s = Math.max(0.6, q.s * 0.85); say(S, 'fruitagain', e.o); } } }); }

  // ---------- かごの なぞ ----------
  // e.map T:木, e.R よこの 列の 数, e.C たての 列の 数
  const teQ = (m, i) => m.te[i] || (m.te[i] = { b: {} }), isT = (e, x, z) => x >= 0 && z >= 0 && x < e.nx && z < e.nz && e.map[z][x] === 'T';
  const teTouch = (b, x, z) => { for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) if ((a || c) && b[(x + a) + ',' + (z + c)]) return true; return false; };
  function teOk(e, b) { const K = Object.keys(b).filter(k => b[k]).map(k => k.split(',').map(Number)), T = []; e.map.forEach((r, z) => [...r].forEach((c, x) => { if (c === 'T') T.push([x, z]); })); if (K.length !== T.length) return false; for (const [x, z] of K) if (teTouch(b, x, z)) return false; if (e.R.some((v, z) => K.filter(k => k[1] === z).length !== v) || e.C.some((v, x) => K.filter(k => k[0] === x).length !== v)) return false; const mt = {}, tr = (t, seen) => { for (let k = 0; k < K.length; k++) { if (seen[k] || Math.abs(K[k][0] - T[t][0]) + Math.abs(K[k][1] - T[t][1]) !== 1) continue; seen[k] = 1; if (mt[k] == null || tr(mt[k], seen)) { mt[k] = t; return true; } } return false; }; return T.every((_, t) => tr(t, {})); }
  function basket(S, m) { let done = 0; each(S, 'tnt', (i, e) => { if (done || S.flag[e.fl]) return; const c = cellOf(e, S.h.x); if (!c) return; done = 1; const q = teQ(m, i), k = c.join(), p = grid(e, c[0], c[1]); if (isT(e, c[0], c[1])) { say(S, 'tentno', p); return; } if (q.b[k]) { delete q.b[k]; say(S, 'tentoff', p); return; } q.b[k] = 1; if (teOk(e, q.b)) win(S, e.fl, 'tentok', p); else say(S, 'tentset', p, teTouch(q.b, c[0], c[1]) ? 1 : 0); }); return done; }
  function tePlan(e) { const T = []; e.map.forEach((r, z) => [...r].forEach((c, x) => { if (c === 'T') T.push([x, z]); })); const out = []; const go = (n, b) => { if (out.length > 1) return; if (n === T.length) { if (teOk(e, b) && !out.some(o => Object.keys(o).sort().join() === Object.keys(b).sort().join())) out.push(Object.assign({}, b)); return; } for (let d = 0; d < 4; d++) { const x = T[n][0] + DX[d], z = T[n][1] + DZ[d], k = x + ',' + z; if (x < 0 || z < 0 || x >= e.nx || z >= e.nz || isT(e, x, z) || b[k] || teTouch(b, x, z)) continue; b[k] = 1; go(n + 1, b); delete b[k]; } }; go(0, {}); return out; }

  // ---------- まるたの 川 ----------
  // e.ln [{ x, v はやさ, W はば, zs [はじめの 所], hl 長さの 半分, dp しずむ びょう, y }]
  const lgZ = (l, k, t) => { const w = l.W * 2, a = (l.zs[k] + l.v * t + l.W) % w; return (a < 0 ? a + w : a) - l.W; };
  const lgDip = (l, t) => { if (!l.dp) return 0; const u = ((t / l.dp + (l.ph || 0)) % 1 + 1) % 1; return u < 0.62 ? 0 : A.sinD((u - 0.62) / 0.38 * Math.PI) * 2.2; };
  const lgP = (e, n, k, t) => { const l = e.ln[n], z = lgZ(l, k, t), d = l.W - Math.abs(z); return [e.o[0] + l.x, e.o[1] + (l.y || 0) - (d < 2 ? (2 - d) * 1.4 : 0) - lgDip(l, t), e.o[2] + z]; };
  function logs(S) { const h = S.h; if (h.on < 0) return; const b = S.L.bodies[h.on]; if (!b.mg || b.mg.k !== 'lgr') return; const e = S.L.ents[b.mg.ei], l = e.ln[b.mg.n]; if (l.W - Math.abs(lgZ(l, b.mg.a, S.t)) < 1.3) { say(S, 'logfall', h.x); air(h); h.nd = 0; } }

  // ---------- ひらひら おちる 葉 ----------
  // e.y1 → e.y0 へ T びょう。よこゆれ e.wx・e.wz は どの 葉も おなじ（ph だけ ずれる）
  const lfU = (e, k, t) => { const u = t / e.T + k / e.nn; return u - Math.floor(u); }, lfAt = (e, u) => [e.o[0] + e.wx * A.sinD(TAU * (e.wv * u + (e.p0 || 0))), e.y1 + (e.y0 - e.y1) * u, e.o[2] + e.wz * A.cosD(TAU * (e.wv * u + (e.p0 || 0)))], lfP = (e, k, t) => lfAt(e, lfU(e, k, t));
  function leaves(S) { const h = S.h; if (h.on < 0) return; const b = S.L.bodies[h.on]; if (!b.mg || b.mg.k !== 'lfd') return; if (lfU(S.L.ents[b.mg.ei], b.mg.n, S.t) > 0.975) { air(h); h.nd = 0; say(S, 'leafgone', h.x); } }

  // ---------- はじける さや ----------
  // e.pd [{ x, z, d:[むき], tn まわせる }]。はじくと、矢じるしの さきの いちばん 近い さやへ たねが とぶ
  const pdQ = (m, i, e) => m.pd[i] || (m.pd[i] = { r: e.pd.map(() => 0), x: e.pd.map(() => 0), sd: [], st: 0, t: 0 });
  const pdNext = (e, x, k, d) => { let b = -1, bl = 99; e.pd.forEach((o, j) => { if (j === k || x[j]) return; const a = o.x - e.pd[k].x, c = o.z - e.pd[k].z, l = a * DX[d] + c * DZ[d]; if (l > 0 && Math.abs(a * DZ[d] - c * DX[d]) < 0.01 && l < bl) { bl = l; b = j; } }); return b < 0 ? null : [b, bl]; };
  const pdDirs = (e, q, k) => e.pd[k].d.map(d => (d + q.r[k]) % 4);
  function burst(S, e, q, k) { q.x[k] = 1; const p = grid(e, e.pd[k].x, e.pd[k].z, 0.6); say(S, 'podpop', p, q.x.reduce((a, b) => a + b, 0)); q.wt = (q.wt || []).concat([[k, 0.18]]); }
  function pokePod(S, m) { let done = 0; each(S, 'pod', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.pd.map(o => grid(e, o.x, o.z)), 2.0); if (k < 0) return; done = 1; const q = pdQ(m, i, e); if (q.st) return; q.st = 1; q.t = 0; q.x = e.pd.map(() => 0); q.sd = []; q.wt = []; burst(S, e, q, k); }); return done; }
  function turnPod(S, m) { let done = 0; each(S, 'pod', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.pd.map(o => grid(e, o.x, o.z)), 2.0); if (k < 0) return; done = 1; const q = pdQ(m, i, e), p = grid(e, e.pd[k].x, e.pd[k].z, 0.6); if (q.st) return; if (!e.pd[k].tn) { say(S, 'podstiff', p); return; } q.r[k] = (q.r[k] + 1) % 4; say(S, 'podturn', p); }); return done; }
  function pods(S, m) { each(S, 'pod', (i, e) => { const q = pdQ(m, i, e); if (!q.st || S.flag[e.fl]) return; q.t += A.DT; if (q.st === 2) { if (q.t > 1.3) { q.st = 0; q.x = e.pd.map(() => 0); say(S, 'podgrow', e.o); } return; }
    q.wt = (q.wt || []).filter(w => { w[1] -= A.DT; if (w[1] > 0) return true; for (const d of pdDirs(e, q, w[0])) { const n = pdNext(e, q.x, w[0], d); q.sd.push({ k: w[0], d, to: n ? n[0] : -1, l: n ? n[1] : 1.6, s: 0 }); } return false; });
    q.sd = q.sd.filter(o => { o.s += 9 / e.c * A.DT; if (o.s < o.l) return true; if (o.to >= 0 && !q.x[o.to]) burst(S, e, q, o.to); return false; });
    if (!q.wt.length && !q.sd.length) { if (q.x.every(v => v)) win(S, e.fl, 'podok', e.o); else { q.st = 2; q.t = 0; say(S, 'podleft', e.o, q.x.filter(v => !v).length); } } }); }
  const pdSim = (e, r, k0) => { const x = e.pd.map(() => 0), Q = [k0]; x[k0] = 1; while (Q.length) { const k = Q.shift(), hit = []; for (const d of e.pd[k].d) { const n = pdNext(e, x, k, (d + r[k]) % 4); if (n) hit.push(n[0]); } for (const j of hit) if (!x[j]) { x[j] = 1; Q.push(j); } } return x.reduce((a, b) => a + b, 0); };
  function pdPlan(e) { const T = e.pd.map((o, k) => (o.tn ? k : -1)).filter(k => k >= 0), out = []; for (let c = 0; c < Math.pow(4, T.length); c++) { const r = e.pd.map(() => 0); let v = c, cost = 0; T.forEach(k => { r[k] = v % 4; cost += v % 4; v = Math.floor(v / 4); }); for (let k = 0; k < e.pd.length; k++) if (pdSim(e, r, k) === e.pd.length) out.push({ r, k, cost }); } return out.sort((a, b) => a.cost - b.cost); }

  // ---------- つるから つるへ ----------
  // e.o ねもと, e.Lg 長さ, e.A はば（ラジアン）, e.T
  const vsA = (e, t) => e.A * A.sinD(TAU * t / e.T + (e.ph || 0)), vsP = (e, t, l) => { const a = vsA(e, t), L = l == null ? e.Lg : l; return [e.o[0] + A.sinD(a) * L * e.d[0], e.o[1] - A.cosD(a) * L, e.o[2] + A.sinD(a) * L * e.d[1]]; };
  const vsV = (e, t) => V.mul(V.sub(vsP(e, t + 0.01), vsP(e, t - 0.01)), 50);
  function vines(S, m, inp) {
    const h = S.h; if (m.vs) { const e = S.L.ents[m.vs.i]; m.vs.t += A.DT; const p = vsP(e, S.t, e.Lg - 0.3); h.x = p; h.v = [0, 0, 0]; air(h); h.inv = Math.max(h.inv, 0.1); if (m.vs.t > 0.12 && ((inp.bt || 0) & 1) && !(m.vb & 1)) { const v = vsV(e, S.t); h.v = [v[0] * 1.1, Math.max(0, v[1]) * 0.5 + 10.2, v[2] * 1.1]; h.nd = 0; m.tc = S.t + 0.45; m.lv = m.vs.i; m.vs = null; say(S, 'vineoff', h.x); } return; }
    if (h.on >= 0) m.lv = -1; if (h.on >= 0 || h.lau || h.dead || h.pound) return; each(S, 'vsw', (i, e) => { if (m.vs || (m.tc > S.t && m.lv === i)) return; let hit = 0; for (const l of [0.2, 1.0, 1.8, 2.6]) if (V.len(V.sub(vsP(e, S.t, e.Lg - l), h.x)) < 1.45) hit = 1; if (!hit) return; m.vs = { i, t: 0 }; air(h); say(S, 'vineon', h.x); });
  }

  // ---------- からまった つる ----------
  // e.rd [{ n, sw [いれかわる 左がわ, …], g ルミの つながる さき }]。手まえの くいは x = 0、さきは x = e.W
  const tgQ = (m, i) => m.tg[i] || (m.tg[i] = { r: 0, v: 0, st: 0, t: 0, k: -1 }), tgSw = (e, q) => { const r = e.rd[Math.min(q.r, e.rd.length - 1)]; return q.v % 2 ? r.sw.map(s => r.n - 2 - s) : r.sw; };
  const tgLane = (sw, k, n) => { let a = k; for (let j = 0; j < n; j++) a = sw[j] === a ? a + 1 : sw[j] + 1 === a ? a - 1 : a; return a; }, tgZ = (e, n, a) => (a - (n - 1) / 2) * e.c;
  const tgGoal = (e, q) => { const r = e.rd[Math.min(q.r, e.rd.length - 1)]; return q.v % 2 ? r.n - 1 - r.g : r.g; }, tgRoot = (e, q) => { const r = e.rd[Math.min(q.r, e.rd.length - 1)], sw = tgSw(e, q); for (let k = 0; k < r.n; k++) if (tgLane(sw, k, sw.length) === tgGoal(e, q)) return k; return 0; };
  function pull(S, m) { let done = 0; each(S, 'tng', (i, e) => { if (done || S.flag[e.fl]) return; const q = tgQ(m, i), r = e.rd[Math.min(q.r, e.rd.length - 1)]; if (q.st) return; const k = nearOf(S, Array.from({ length: r.n }, (_, a) => [e.o[0], e.o[1], e.o[2] + tgZ(e, r.n, a)]), 1.7); if (k < 0) return; done = 1; q.st = 1; q.t = 0; q.k = k; q.ok = k === tgRoot(e, q) ? 1 : 0; say(S, 'vinepull', [e.o[0], e.o[1], e.o[2] + tgZ(e, r.n, k)]); }); return done; }
  function tangles(S, m) { each(S, 'tng', (i, e) => { const q = tgQ(m, i); if (!q.st || S.flag[e.fl]) return; q.t += A.DT; const r = e.rd[Math.min(q.r, e.rd.length - 1)], sw = tgSw(e, q), far = [e.o[0] + e.W, e.o[1] + 0.5, e.o[2] + tgZ(e, r.n, tgLane(sw, q.k, sw.length))]; if (q.st === 1 && q.t > 0.9) { q.st = 2; q.t = 0; say(S, q.ok ? 'vinegot' : 'vinemole', far); if (q.ok && q.r === e.rd.length - 1) win(S, e.fl, 'vineok', far); } if (q.st === 2 && q.t > 1.4) { q.st = 0; if (q.ok) { q.r++; q.v = 0; } else q.v++; } }); }

  // ---------- かかしの ゆびさす 先 ----------
  // e.rd [{ g:[x, z], cr:[{ p:[x, z], w [さす ます] }] }]。カラスの とまった かかしは でたらめを さす
  const cwQ = (m, i) => m.cw[i] || (m.cw[i] = { r: 0, o: [] });
  function hay(S, m) { let done = 0; each(S, 'crw', (i, e) => { if (done || S.flag[e.fl]) return; const c = cellOf(e, S.h.x); if (!c || S.h.x[1] > e.o[1] + 2.4) return; done = 1; const q = cwQ(m, i), r = e.rd[q.r], p = grid(e, c[0], c[1], 0.6), k = c.join(); if (q.o.indexOf(k) >= 0) return; if (c[0] === r.g[0] && c[1] === r.g[1]) { q.r++; q.o = []; if (q.r >= e.rd.length) { q.r = e.rd.length - 1; q.o = [k]; win(S, e.fl, 'hayok', p); } else say(S, 'haygot', p, q.r); } else { q.o.push(k); if (q.o.length > 5) q.o.shift(); say(S, 'hayno', p); } }); return done; }

  // ---------- どんぐりの てんびん ----------
  // e.rd [{ n, hv おもい もの }], e.pan [左, 右], e.o ならぶ 列の まん中。at 0 列 1 左の さら 2 右の さら、h もって いる
  const wgQ = (m, i, e) => m.wg[i] || (m.wg[i] = { r: 0, at: Array(e.rd[0].n).fill(0), h: -1, hv: e.rd[0].hv, a: 0, no: -1 }), wgHome = (e, n, k) => [e.o[0], e.o[1], e.o[2] + (k - (n - 1) / 2) * 2.1];
  const wgSide = (q, s) => q.at.reduce((a, v, k) => a + (v === s ? (k === q.hv ? 11 : 10) : 0), 0), wgTilt = q => { const d = wgSide(q, 2) - wgSide(q, 1); return d === 0 ? 0 : Math.abs(d) === 1 ? d * 0.5 : d > 0 ? 1 : -1; };
  function scale(S, m) { let done = 0; each(S, 'wgh', (i, e) => { if (done || S.flag[e.fl]) return; const q = wgQ(m, i, e), n = e.rd[q.r].n, s = nearOf(S, e.pan, 2.3, 3.2); if (s >= 0) { done = 1; if (q.h >= 0) { q.at[q.h] = s + 1; q.h = -1; say(S, 'acornset', e.pan[s], Math.abs(wgTilt(q)) === 0.5 ? 2 : wgTilt(q) ? 0 : 1); return; } let k = -1; q.at.forEach((v, j) => { if (v === s + 1) k = j; }); if (k >= 0) { q.at[k] = 0; q.h = k; say(S, 'acornlift', e.pan[s]); } return; } const k = nearOf(S, Array.from({ length: n }, (_, j) => wgHome(e, n, j)), 1.5); if (k < 0) return; done = 1; if (q.h >= 0) { q.h = -1; say(S, 'acornhome', S.h.x); return; } if (q.at[k] === 0) { q.h = k; q.no = -1; say(S, 'acornlift', wgHome(e, n, k)); } }); return done; }
  function crackIt(S, m) { let done = 0; each(S, 'wgh', (i, e) => { if (done || S.flag[e.fl]) return; const q = wgQ(m, i, e), n = e.rd[q.r].n, k = nearOf(S, Array.from({ length: n }, (_, j) => wgHome(e, n, j)), 1.3); if (k < 0 || q.at[k] || q.h === k) return; done = 1; const p = wgHome(e, n, k); if (k === q.hv) { q.r++; if (q.r >= e.rd.length) { q.r = e.rd.length - 1; q.gd = 1; win(S, e.fl, 'acornok', p); return; } q.at = Array(e.rd[q.r].n).fill(0); q.h = -1; q.hv = e.rd[q.r].hv; say(S, 'acorngot', p, q.r); } else { q.at = q.at.map(() => 0); q.h = -1; q.no = k; q.hv = (q.hv + 2) % n; say(S, 'acornno', p); } }); return done; }
  const beams = (S, m) => each(S, 'wgh', (i, e) => { const q = wgQ(m, i, e), t = wgTilt(q) * 0.3; q.a += V.clamp(t - q.a, -0.8 * A.DT, 0.8 * A.DT); });

  // ---------- 実の なる 木（ボス） ----------
  // e.nt 実（engine の nut。req は しるし 'bn' + e.id）。とっしんが 木に あたると おちる。なげたら また なる
  function trees(S, m) { const bo = S.boss; if (!bo) return; const bp = A.bossPos(S); each(S, 'btr', (i, e) => { const p = S.ep[i], f = e.fg, q = m.bt[i] || 0; if (S.flag[f]) { const j = S.L.eidx[e.nt]; if (S.e[j]) m.bt[i] = 2; if (q === 2 && !S.e[j]) { delete S.flag[f]; m.bt[i] = 0; } return; } if (bo.st === 'charge' && hy(bp[0] - p[0], bp[2] - p[2]) < 3.1) { S.flag[f] = 1; m.bt[i] = 1; say(S, 'treebump', p); } }); }

  // ---------- 体の 場所・スピン・ドスン・まいコマ ----------
  function xf(S, b, f) { const e = S.L.ents[b.mg.ei], g = b.mg; return { p: g.k === 'lgr' ? lgP(e, g.n, g.a, S.t + A.DT) : lfP(e, g.n, S.t + A.DT), R: f.R }; }
  function values() {} function hidden() { return false; }
  function spinStart(S) { const m = M(S), K = S.L.gm.k; if (m.nx > S.t || m.vs) return; m.nx = S.t + 0.25; if (K.ntr && dropIn(S, m)) return; if (K.bee && petal(S, m)) return; if (K.tnt && basket(S, m)) return; if (K.pod && turnPod(S, m)) return; if (K.tng && pull(S, m)) return; if (K.crw && hay(S, m)) return; if (K.wgh) scale(S, m); }
  function pound(S) { const m = M(S), K = S.L.gm.k; if (K.hvs) shake(S, m); if (K.pod) pokePod(S, m); if (K.wgh) crackIt(S, m); }
  function step(S, mag, inp) { const m = M(S), K = S.L.gm.k, h = S.h; if (S.g.bk || h.dead || S.ev.some(q => q[0] === 'launch')) { if (m.vs) h.nd = 0; m.vs = null; } if (K.ntr) nuts(S, m); if (K.nth) tosses(S, m); if (K.bee) bees(S, m); if (K.hvs) fruits(S, m); if (K.lgr) logs(S); if (K.lfd) leaves(S); if (K.pod) pods(S, m); if (K.tng) tangles(S, m); if (K.wgh) beams(S, m); if (K.vsw) vines(S, m, inp || { bt: 0 }); if (K.btr) trees(S, m); m.vb = inp ? inp.bt | 0 : 0; }
  const pos = () => null;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, DX, DZ, hy, grid, cellOf, NT, ntQ, ntP, ntFall, ntPlan, thP, thQ, arcY, BR, beeP, sunA, beQ, hvQ, hvY, teQ, teTouch, teOk, tePlan, isT, lgZ, lgP, lgDip, lfU, lfAt, lfP, pdQ, pdNext, pdDirs, pdSim, pdPlan, vsA, vsP, vsV, tgQ, tgSw, tgLane, tgZ, tgGoal, tgRoot, cwQ, wgQ, wgHome, wgSide, wgTilt };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyOrchard = api;
})(typeof window !== 'undefined' ? window : globalThis);
