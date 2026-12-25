// ぐるぐる星わたり：すいしょうの どうくつの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyPrism
// ---------------------------------------------------------------------------------
// テーマは「水晶 ＝ 光・音・じしゃく・うつしみ」。覚えている ことは S.g.pm（M(S)）。どれにも 時間せいげんは ない。
//   tmb   ころがす 水晶（スピンで となりへ ぱたん。上の 色 ＝ 下の 色。体 tmb）
//   ech   音で 見る（ドスンの こだまで、かくれた 足場が 光る。足場の かたさは いつも おなじ）
//   grw   のびる けっしょう（めを ドスンすると、ぶつかるまで のびる。もういちどで ひっこむ。体 grw）
//   spz   光を わける（わける 水晶を 台に はめて、ちょうちんを ぜんぶ てらす）
//   crt   トロッコ（しゃがむ・はねる・こわす・よる。体 crt）
//   sym   はんぶんの もよう（むこうがわと おなじに ともす）
//   mgz   じしゃくの 場所（中では スカーフが 赤か 青に なり、スピンで いれかわる）・mgp ゆか・mgc とめ石
//   wav   なみを けす（はしらの 高さ ＝ なみの たし算。体 wav）
//   dfr   かがみの まちがいさがし
//   slh   ふたつの かげ（はしらを ひくくして、2つの かげを お手本に。体 slh）
//   cly   いろわけの ゆか（となりと ちがう 色に）
//   dce   さいころの 星（めの じゅんに ドスン）
//   plt   ボスの よろい（ちがう 色で ひきはがす）
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const TAU = Math.PI * 2, U = [0, 1, 0];
  const KIND = {}, MOVE = {}, BK = { tmb: 1, grw: 1, crt: 1, wav: 1, slh: 1 }; 'tmb ech grw spz crt sym mgz mgp mgc wav dfr slh cly dce plt'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.pm || (S.g.pm = { tb: {}, ec: null, gr: {}, sp: {}, ct: {}, sy: {}, wv: {}, df: {}, sl: {}, cl: {}, dc: {}, pl: null, ch: null, hk: -1, rd: null, nx: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]), by = (S, p, r, y) => flat(S, p) < r && Math.abs(p[1] - S.h.x[1]) < (y || 2.6);
  const win = (S, fl, n, p, x) => { if (!fl || S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; h.nd = 1; };
  const nearOf = (S, ps, r, y) => { let b = -1, d = r; ps.forEach((p, k) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < (y || 2.8)) { d = l; b = k; } }); return b; };
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; // むき 0:右 1:手まえ 2:左 3:おく
  const cp = (e, x, z, y) => [e.o[0] + x * e.c, e.o[1] + (y || 0), e.o[2] + z * e.c], cellAt = (e, p) => [Math.round((p[0] - e.o[0]) / e.c), Math.round((p[2] - e.o[2]) / e.c)], ch = (e, x, z) => (z < 0 || z >= e.map.length || x < 0 || x >= e.map[0].length ? ' ' : e.map[z][x]);
  function scan(L, m) {
    L.bodies.forEach(b => { if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; });
    for (const i of m.k.crt || []) { const e = L.ents[i]; e.bo = L.idx[e.body]; e.len = 0; e.sg = []; for (let k = 1; k < e.path.length; k++) { const l = V.len(V.sub(e.path[k], e.path[k - 1])); e.sg.push([e.len, l]); e.len += l; } }
  }

  // ---------- もとの 所へ ふわりと もどす ----------
  const bring = (S, m, to) => { const h = S.h; m.rd = { a: h.x.slice(), b: to.slice(), t: 0, T: Math.max(0.6, Math.min(1.4, V.len(V.sub(to, h.x)) / 14)) }; air(h); };
  function carry(S, m) { const r = m.rd, h = S.h; r.t += A.DT; const f = Math.min(1, r.t / r.T), s = f * f * (3 - 2 * f), p = V.add(r.a, V.mul(V.sub(r.b, r.a), s)); h.x = V.add(p, [0, A.sinD(Math.PI * s) * 2.6, 0]); h.v = [0, 0, 0]; air(h); h.inv = Math.max(h.inv, 0.3); if (f >= 1) { m.rd = null; h.nd = 0; say(S, 'glintdrop', h.x); } }

  // ---------- ころがす 水晶 ----------
  // e.map '.' ゆか '#' 石。e.bl [{ x, z, s:[たての 色, よこの 色, おくの 色] }], e.sl [{ x, z, k 色 }]
  const TT = 0.32, tbQ = (m, i, e) => m.tb[i] || (m.tb[i] = e.bl.map(b => ({ x: b.x, z: b.z, s: b.s.slice(), t: 0, d: 0 })));
  const tumble = (e, q, k, d) => { const b = q[k], x = b.x + DX[d], z = b.z + DZ[d]; if (ch(e, x, z) !== '.' || q.some((o, n) => n !== k && o.x === x && o.z === z)) return null; const s = b.s; return { x, z, s: d % 2 ? [s[2], s[1], s[0]] : [s[1], s[0], s[2]] }; };
  const tbOk = (e, q) => e.sl.every(s => q.some(b => b.x === s.x && b.z === s.z && b.s[0] === s.k));
  function tip(S, m) {
    let done = 0; each(S, 'tmb', (i, e) => { if (done || S.flag[e.fl]) return; const q = tbQ(m, i, e), h = S.h; if (by(S, e.rs, 2.2)) { done = 1; m.tb[i] = null; say(S, 'tipback', e.rs); return; }
      const k = nearOf(S, q.map(b => cp(e, b.x, b.z, 0.5)), 3.4, 1.8); if (k < 0) return; done = 1; if (q.some(o => o.t > 0)) return; const b = q[k], p = cp(e, b.x, b.z, 1.4), dx = p[0] - h.x[0], dz = p[2] - h.x[2], d = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 0 : 2) : dz > 0 ? 1 : 3, n = tumble(e, q, k, d); if (!n) { say(S, 'tipno', p); return; } Object.assign(b, n, { t: TT, d }); say(S, 'tip', p); }); return done;
  }
  function tips(S, m) { each(S, 'tmb', (i, e) => { const q = m.tb[i]; if (!q) return; q.forEach(b => { if (!(b.t > 0)) return; b.t -= A.DT; if (b.t > 0) return; b.t = 0; const p = cp(e, b.x, b.z, 0.6), s = e.sl.find(o => o.x === b.x && o.z === b.z); say(S, s ? (s.k === b.s[0] ? 'tipfit' : 'tipmiss') : 'tipland', p); if (tbOk(e, q)) win(S, e.fl, 'tipok', p); }); }); }

  // ---------- 音で 見る ----------
  const EV = 17, ET = 6.5; // こだまの はやさ・光って いる 時間
  const echoLit = (S, m, p) => { const q = m && m.ec; if (!q) return 0; const l = V.len(V.sub(p, q.p)), t = S.t - q.t - l / EV; return l > 34 || t < 0 || t > ET ? 0 : t < 0.2 ? t / 0.2 : Math.min(1, (ET - t) / 1.6); };
  function echo(S, m) { let n = 0; each(S, 'ech', (i, e) => { if (V.len(V.sub(e.o, S.h.x)) < e.r) n = 1; }); if (n) { m.ec = { p: S.h.x.slice(), t: S.t }; say(S, 'echo', S.h.x); } }

  // ---------- のびる けっしょう ----------
  // e.map 'L' 岸 'G' 出口 'i' 小島 '#' 石 '.' あな。e.sd [{ x, z, d }]
  const grQ = (m, i, e) => m.gr[i] || (m.gr[i] = e.sd.map(() => null)), grCell = (q, x, z) => { for (let k = 0; k < q.length; k++) if (q[k]) for (let n = 0; n < q[k].c.length; n++) if (q[k].c[n][0] === x && q[k].c[n][1] === z) return [k, n]; return null; };
  const growth = (e, q, k) => { const s = e.sd[k], o = []; let x = s.x + DX[s.d], z = s.z + DZ[s.d]; while (ch(e, x, z) === '.' && !grCell(q, x, z)) { o.push([x, z]); x += DX[s.d]; z += DZ[s.d]; } return o; };
  function seed(S, m) { let done = 0; each(S, 'grw', (i, e) => { if (done || S.flag[e.fl]) return; const q = grQ(m, i, e), k = nearOf(S, e.sd.map(s => cp(e, s.x, s.z, 0.5)), 1.7, 2.4); if (k < 0) return; done = 1; const p = cp(e, e.sd[k].x, e.sd[k].z, 0.5); if (q[k]) { q[k] = null; say(S, 'seedback', p); return; } const c = growth(e, q, k); if (!c.length) { say(S, 'seedno', p); return; } q[k] = { c, t: S.t }; say(S, 'seedgrow', p, c.length); }); return done; }

  // ---------- 光を わける ----------
  // e.src [{ x, z, d }], e.so 台 [[x, z], …], e.p0 はじめに はまっている もの（0・'T' 左右へ・'X' 左右と まえへ）, e.ln ちょうちん [[x, z], …]
  const spQ = (m, i, e) => m.sp[i] || (m.sp[i] = { s: e.p0.slice(), h: 0 });
  function rays(e, s) {
    const seg = [], on = {}, seen = {}, go = e.src.map(q => [q.x, q.z, q.d]); while (go.length) { const [x0, z0, d] = go.shift(), key = x0 + ',' + z0 + ',' + d; if (seen[key]) continue; seen[key] = 1; let x = x0, z = z0, n = 0;
      for (;;) { x += DX[d]; z += DZ[d]; n++; const c = ch(e, x, z); if (c === '#' || c === ' ' || n > 30) { seg.push([x0, z0, x - DX[d] * 0.5, z - DZ[d] * 0.5]); break; } const l = e.ln.findIndex(q => q[0] === x && q[1] === z); if (l >= 0) { on[l] = 1; seg.push([x0, z0, x, z]); break; } const k = e.so.findIndex(q => q[0] === x && q[1] === z); if (k >= 0 && s[k]) { seg.push([x0, z0, x, z]); go.push([x, z, (d + 1) % 4], [x, z, (d + 3) % 4]); if (s[k] === 'X') go.push([x, z, d]); break; } } } return { seg, lit: Object.keys(on).length, on };
  }
  function socket(S, m) { let done = 0; each(S, 'spz', (i, e) => { if (done || S.flag[e.fl]) return; const q = spQ(m, i, e), k = nearOf(S, e.so.map(s => cp(e, s[0], s[1], 0.5)), 2.3); if (k < 0) return; done = 1; const p = cp(e, e.so[k][0], e.so[k][1], 1); if (!q.h && !q.s[k]) { say(S, 'prismno', p); return; } const a = rays(e, q.s).lit, t = q.s[k]; q.s[k] = q.h; q.h = t; const r = rays(e, q.s); say(S, q.s[k] ? 'prismput' : 'prismtake', p); if (r.lit === e.ln.length) win(S, e.fl, 'rayok', p); else if (r.lit > a) say(S, 'raylit', p, r.lit); }); return done; }

  // ---------- トロッコ ----------
  // e.path 線路, e.ev [{ s きょり, k 'beam' くぐる・'stone' はねる・'wall' こわす・'side' よる, a よる むき }]
  const ctQ = (m, i) => m.ct[i] || (m.ct[i] = { s: 0, v: 0, y: 0, w: 0, go: 0, bk: {}, of: [0, 0], n: 0 });
  const track = (e, s) => { let k = 0; while (k < e.sg.length - 1 && s >= e.sg[k][0] + e.sg[k][1]) k++; const f = V.clamp((s - e.sg[k][0]) / e.sg[k][1], 0, 1), a = e.path[k], b = e.path[k + 1], w = V.sub(b, a), d = V.norm([w[0], 0, w[2]]); return { p: V.add(a, V.mul(w, f)), d, r: [-d[2], 0, d[0]] }; };
  const cartOk = (S, q, o) => (o.k === 'beam' ? !!S.h.cr : o.k === 'stone' ? q.y > 0.35 : o.k === 'wall' ? !!q.bk[o.s] : q.of[1] * o.a > 0.25);
  function carts(S, m) {
    const h = S.h, D = A.DT; for (const i of S.L.gm.k.crt || []) { const e = S.L.ents[i]; if (S.act.indexOf(i) < 0) continue; const q = ctQ(m, i); if (S.g.bk && q.go === 1) { m.ct[i] = null; continue; } if (q.go === 2) continue; const c0 = track(e, q.s), on = h.on === e.bo && !h.dead && !h.lau;
      if (!q.go) { q.n = on ? q.n + D : 0; if (q.n > 0.5) { q.go = 1; say(S, 'cartgo', c0.p); } continue; }
      if (h.dead) continue; const d = V.sub(h.x, V.add(c0.p, [0, q.y, 0])), ju = q.on && h.on < 0 && h.v[1] > 3; q.on = h.on >= 0 ? 1 : 0; if (h.on >= 0) q.of = [V.clamp(V.dot(d, c0.d), -1, 1), V.clamp(V.dot(d, c0.r), -1.05, 1.05)]; if (ju && q.y <= 0) { q.w = 8.6; say(S, 'carthop', c0.p); }
      if (q.y > 0 || q.w > 0) { q.y += q.w * D; q.w -= 24 * D; if (q.y <= 0) { say(S, 'cartclack', c0.p); q.y = 0; q.w = 0; } }
      q.v = Math.min(e.v, q.v + 8 * D); const s0 = q.s; q.s = Math.max(0, q.s + q.v * D); if (q.v > 0) for (const o of e.ev) if (s0 < o.s && q.s >= o.s) { const p = track(e, o.s).p; if (cartOk(S, q, o)) { if (o.k !== 'wall') say(S, 'cartpass', p); } else { q.s = s0; q.v = -8.5; say(S, 'cartbump', V.add(p, [0, 1, 0])); } }
      const c = track(e, q.s), t = V.add(c.p, V.add(V.mul(c.d, q.of[0]), V.mul(c.r, q.of[1]))), y0 = c.p[1] + q.y + 0.5; h.x = [t[0], h.on >= 0 ? y0 : Math.max(h.x[1] + c.p[1] - c0.p[1], y0), t[2]]; if (h.on < 0) { h.v = [c.d[0] * q.v, h.v[1], c.d[2] * q.v]; if (h.pound === 1) h.pound = 0; }
      if (q.s >= e.len - 0.02) { q.s = e.len; q.go = 2; q.y = 0; if (h.on < 0) h.v = [0, h.v[1], 0]; win(S, e.fl, 'cartok', c.p); } }
  }
  const smash = (S, m) => { let done = 0; each(S, 'crt', (i, e) => { const q = m.ct[i]; if (!q || q.go !== 1) return; const o = e.ev.find(v => v.k === 'wall' && !q.bk[v.s] && v.s > q.s - 1 && v.s - q.s < 8.5); if (o) { q.bk[o.s] = 1; S.cnt.coin++; say(S, 'cartsmash', V.add(track(e, o.s).p, [0, 1, 0])); } done = 1; }); return done; };

  // ---------- はんぶんの もよう ----------
  // e.map 'A' ともった お手本 'a' きえた お手本 '.' じぶんで ともす。e.md 0 たての かがみ 1 はんたいがわ（くるり） 2 4つおり
  const syQ = (m, i) => m.sy[i] || (m.sy[i] = {}), want = (e, x, z) => { const X = e.map[0].length - 1, Z = e.map.length - 1, f = (a, b) => e.map[b][a] === 'A'; return e.md === 1 ? f(X - x, Z - z) : e.md === 2 ? f(Math.min(x, X - x), Math.min(z, Z - z)) : f(X - x, z); };
  const syOk = (e, q) => e.map.every((r, z) => [...r].every((c, x) => c !== '.' || !!q[x + ',' + z] === want(e, x, z)));
  function lampTile(S, m) { each(S, 'sym', (i, e) => { if (S.flag[e.fl]) return; const c = cellAt(e, S.h.x), k = ch(e, c[0], c[1]); if (k === ' ' || Math.abs(S.h.x[1] - e.o[1]) > 2) return; const p = cp(e, c[0], c[1], 0.4), q = syQ(m, i), id = c.join(); if (k !== '.') { say(S, 'symfix', p); return; } if (q[id]) { delete q[id]; say(S, 'symoff', p); } else { q[id] = 1; say(S, 'symon', p); } if (syOk(e, q)) win(S, e.fl, 'symok', cp(e, (e.map[0].length - 1) / 2, (e.map.length - 1) / 2, 0.6)); }); }

  // ---------- じしゃく ----------
  // m.ch 0 赤 1 青。おなじ 色は はじき、ちがう 色は ひきつける
  const HANG = 1.35, inMag = (S, e) => Math.abs(S.h.x[0] - e.o[0]) < e.b[0] && Math.abs(S.h.x[1] - e.o[1]) < e.b[1] && Math.abs(S.h.x[2] - e.o[2]) < e.b[2];
  function magnets(S, m, inp) {
    const h = S.h, D = A.DT, L = S.L; let z = null; for (const i of L.gm.k.mgz || []) { const e = L.ents[i]; if (!z && e.m.indexOf(S.mid) >= 0 && inMag(S, e)) z = e; } if (!z || h.lau || h.dead) { m.ch = null; m.hk = -1; return; } if (m.ch == null) { m.ch = z.ch; say(S, 'magon', h.x, z.ch); }
    each(S, 'mgp', (i, e) => { const y = h.x[1] - e.o[1]; if (flat(S, e.o) > 1.9 || y < 0 || y > e.H + 1.6 || h.pound) return; if (e.col !== m.ch) { if (h.on < 0) h.v[1] -= 16 * D; return; } if (h.on >= 0) { h.on = -1; h.cy = 0; h.jb = 0; say(S, 'maglift', h.x); } const w = V.clamp((e.H - y) * 3.2, -5, 11); h.v[1] += V.clamp(w - h.v[1], -90 * D, 90 * D) + 26 * D; h.fa = 0; h.as = 0; });
    if (h.on >= 0) { m.hk = -1; return; } const d = inp && inp.d ? inp.d : [0, 0, 0]; let b = -1, bs = 1e9; each(S, 'mgc', (i, e) => { if (e.col === m.ch) return; const v = V.sub(S.ep[i], h.x), l = V.len(v); if (l > e.r) return; const s = l - 4 * (v[0] * d[0] + v[2] * d[2]) / (l || 1) - (i === m.hk ? 4 : 0); if (s < bs) { bs = s; b = i; } });
    if (b < 0) { m.hk = -1; return; } if (h.pound === 1) h.pound = 0; if (b !== m.hk) { m.hk = b; m.hg = 0; say(S, 'magpull', S.ep[b]); } const v = V.sub(V.add(S.ep[b], [0, -HANG, 0]), h.x), l = V.len(v), sp = Math.min(13, l * 9); h.v = l > 0.02 ? V.mul(v, sp / l) : [0, 0, 0]; h.v[1] += 26 * D; h.fa = 0; h.as = 0; if (l < 0.25 && !m.hg) { m.hg = 1; say(S, 'maghang', h.x); }
  }
  const flip = (S, m) => { const h = S.h, was = m.hk; m.ch = 1 - m.ch; say(S, 'magflip', h.x, m.ch); if (was >= 0) { const f = h.fw; h.v = [f[0] * 7.4, 7.5, f[2] * 7.4]; m.hk = -1; } };

  // ---------- なみを けす ----------
  // 高さ ＝ なみの たし算（e.tg めざす かたち。なければ たいら）。e.w [{ q ならび, a はじめの ずれ }], e.tap せんごとに うごく なみ, e.st もどる 所
  const WU = 1.5, wvQ = (m, i, e) => m.wv[i] || (m.wv[i] = { a: e.w.map(w => w.a), y: null }), wvH = (e, a, j) => e.w.reduce((s, w, k) => s + w.q[(j + a[k]) % w.q.length], 0), calm = (e, a) => { for (let j = 0; j < e.nn; j++) if (wvH(e, a, j) !== (e.tg ? e.tg[j] : 0)) return false; return true; };
  function ring(S, m) { let done = 0; each(S, 'wav', (i, e) => { if (done || S.flag[e.fl]) return; const k = nearOf(S, e.at, 2.2); if (k < 0) return; done = 1; const q = wvQ(m, i, e); for (const w of e.tap[k]) q.a[w] = (q.a[w] + 1) % e.w[w].q.length; say(S, 'wavering', e.at[k], k); if (calm(e, q.a)) win(S, e.fl, 'waveok', V.add(e.o, [e.nn * e.c / 2, 1, 0])); }); return done; }
  function waves(S, m) { for (const i of S.L.gm.k.wav || []) { if (S.act.indexOf(i) < 0) continue; const e = S.L.ents[i], q = wvQ(m, i, e); if (!q.y) q.y = Array.from({ length: e.nn }, (_, j) => wvH(e, q.a, j)); q.y = q.y.map((v, j) => v + V.clamp(wvH(e, q.a, j) - v, -3 * A.DT, 3 * A.DT)); } }
  const pit = (S, m) => { const h = S.h; if (h.on < 0 || m.rd) return; const g = S.L.bodies[h.on].mg; if (!g || g.k !== 'wav') return; const e = S.L.ents[g.ei], q = m.wv[g.ei]; if (q && q.y && q.y[g.n] < -0.4) { say(S, 'wavetoss', h.x); bring(S, m, e.st); } };

  // ---------- かがみの まちがいさがし ----------
  // e.ob [{ x, z, k 形, c 色 }], e.df [{ i, c?, k?, s?, m? }]（かがみの 中で ちがう ところ）, e.mx かがみの 場所
  const dfQ = (m, i) => m.df[i] || (m.df[i] = { f: [], no: -9, nk: -1 }), dfP = (e, k, y) => [e.o[0] + e.ob[k].x, e.o[1] + (y || 0), e.o[2] + e.ob[k].z], dfM = (e, k, y) => [e.o[0] + 2 * e.mx - e.ob[k].x, e.o[1] + (y || 0), e.o[2] + e.ob[k].z];
  function spot(S, m) { let done = 0; each(S, 'dfr', (i, e) => { if (done || S.flag[e.fl]) return; const q = dfQ(m, i), k = nearOf(S, e.ob.map((_, n) => dfP(e, n, 0.5)), 2.1); if (k < 0) return; done = 1; const p = dfP(e, k, 1); if (q.f.indexOf(k) >= 0) return; if (!e.df.some(o => o.i === k)) { q.no = S.t; q.nk = k; say(S, 'diffno', p); return; } q.f.push(k); S.cnt.coin += 2; if (q.f.length === e.df.length) win(S, e.fl, 'diffok', p); else say(S, 'difffind', p, q.f.length); }); return done; }

  // ---------- ふたつの かげ ----------
  // e.n よこ・おくの 数, e.H はじめの 高さ, e.f まえの かげ（xごと）, e.g よこの かげ（zごと）
  const SL = 1.05, slQ = (m, i, e) => m.sl[i] || (m.sl[i] = { h: Array(e.nn * e.nn).fill(e.H), y: Array(e.nn * e.nn).fill(e.H) }), front = (e, h) => e.f.map((_, x) => { let v = 0; for (let z = 0; z < e.nn; z++) v = Math.max(v, h[z * e.nn + x]); return v; }), side = (e, h) => e.g.map((_, z) => { let v = 0; for (let x = 0; x < e.nn; x++) v = Math.max(v, h[z * e.nn + x]); return v; }), slOk = (e, h) => front(e, h).join() === e.f.join() && side(e, h).join() === e.g.join();
  function carve(S, m) { each(S, 'slh', (i, e) => { if (S.flag[e.fl]) return; const c = cellAt(e, S.h.x); if (c[0] < 0 || c[1] < 0 || c[0] >= e.nn || c[1] >= e.nn || S.h.x[1] < e.o[1] || S.h.x[1] > e.o[1] + 6) return; const q = slQ(m, i, e), k = c[1] * e.nn + c[0], p = cp(e, c[0], c[1], q.h[k] * SL); q.h[k] = q.h[k] > 0 ? q.h[k] - 1 : e.H; say(S, q.h[k] === e.H ? 'carveup' : 'carve', p, q.h[k]); if (slOk(e, q.h)) win(S, e.fl, 'carveok', p); }); }
  function pillars(S, m) { for (const i of S.L.gm.k.slh || []) { if (S.act.indexOf(i) < 0) continue; const e = S.L.ents[i], q = slQ(m, i, e); q.y = q.y.map((v, k) => v + V.clamp(q.h[k] - v, -3.4 * A.DT, 2.6 * A.DT)); } }

  // ---------- いろわけの ゆか ----------
  // e.map ますごとの くぎりの なまえ, e.fx はじめから きまった 色 { A: 0 }。色は 3つ
  const clQ = (m, i, e) => m.cl[i] || (m.cl[i] = Object.assign({}, e.fx)), parts = e => [...new Set(e.map.join(''))].filter(c => c !== ' '), touch = e => { const o = {}; e.map.forEach((r, z) => [...r].forEach((c, x) => { for (const [X, Z] of [[x + 1, z], [x, z + 1]]) { const d = ch(e, X, Z); if (c !== ' ' && d !== ' ' && d !== c) o[c < d ? c + d : d + c] = 1; } })); return Object.keys(o); };
  const clBad = (e, q) => touch(e).filter(p => q[p[0]] != null && q[p[0]] === q[p[1]]), clOk = (e, q) => parts(e).every(c => q[c] != null) && !clBad(e, q).length;
  function paint(S, m) { each(S, 'cly', (i, e) => { if (S.flag[e.fl]) return; const c = cellAt(e, S.h.x), k = ch(e, c[0], c[1]); if (k === ' ' || Math.abs(S.h.x[1] - e.o[1]) > 2) return; const p = cp(e, c[0], c[1], 0.4), q = clQ(m, i, e); if (e.fx[k] != null) { say(S, 'paintfix', p); return; } q[k] = q[k] == null ? 0 : (q[k] + 1) % 3; if (clOk(e, q)) { win(S, e.fl, 'paintok', p); return; } say(S, clBad(e, q).some(b => b.indexOf(k) >= 0) ? 'paintbad' : 'paint', p, q[k]); }); }

  // ---------- さいころの 星 ----------
  const dcQ = (m, i) => m.dc[i] || (m.dc[i] = { n: 0 }), pip = (S, e, k, y) => { const f = S.xf[e.bi]; return V.add(f.p, V.mul(V.mv(f.R, e.fc[k]), S.L.bodies[e.bi].h[0] + (y || 0))); };
  function dice(S, m) { each(S, 'dce', (i, e) => { if (S.flag[e.fl] || S.h.gb !== e.bi) return; const q = dcQ(m, i); let k = -1; e.fc.forEach((_, n) => { if (V.len(V.sub(pip(S, e, n, 0.5), S.h.x)) < 2.6) k = n; }); if (k < q.n) return; const p = pip(S, e, k, 0.5); if (k !== q.n) { say(S, 'diceno', p); return; } q.n++; S.cnt.coin++; if (q.n === 6) win(S, e.fl, 'diceok', p); else say(S, 'dicestep', p, q.n); }); }

  // ---------- ボスの よろい ----------
  // e.sets だんかいごとの いろの ならび。ちがう 色で 近づくと はがれ、おなじ 色だと はじかれる
  const PR = 2.15, plP = (S, q, k) => { const u = V.norm(V.sub(A.bossPos(S), S.xf[S.L.ents[S.boss.i].bi].p)), a = A.perp(u), b = V.cross(u, a), w = q.a + k / q.c.length * TAU; return V.add(A.bossPos(S), V.add(V.mul(a, A.cosD(w) * PR), V.mul(b, A.sinD(w) * PR))); };
  function plates(S, m) {
    const bo = S.boss, h = S.h; if (!bo) return; each(S, 'plt', (i, e) => { const lost = Math.min(e.sets.length - 1, bo.hp0 - bo.hp); let q = m.pl; if (!q || q.l !== lost || (q.dn && bo.st === 'walk')) q = m.pl = { l: lost, c: e.sets[lost].slice(), a: q ? q.a : 0, dn: 0, cd: 0.8 }; q.a += (0.45 + 0.1 * lost) * A.DT; if (q.cd > 0) q.cd -= A.DT; if (bo.st === 'stun') q.dn = 1;
      if (!bo.met || q.cd > 0 || m.ch == null || h.dead || h.lau || /stun|hurt|dead|gone|jump/.test(bo.st)) return; let b = -1, d = 3.3; q.c.forEach((c, k) => { if (c < 0) return; const l = V.len(V.sub(plP(S, q, k), h.x)); if (l < d) { d = l; b = k; } }); if (b < 0) return; const p = plP(S, q, b);
      if (q.c[b] !== m.ch) { q.c[b] = -1; q.cd = 0.55; S.cnt.coin++; say(S, 'platepull', p, q.c.filter(c => c >= 0).length); A.jab(S, V.norm(bo.d), 9); return; }
      q.cd = 0.7; const w = V.norm(A.projT(V.sub(h.x, A.bossPos(S)), h.up)); h.v = V.add(V.mul(w, 10), V.mul(h.up, 6)); h.on = -1; h.cy = 0; h.inv = Math.max(h.inv, 0.5); if (bo.st === 'walk') bo.rb = 0.45; say(S, 'platepush', p); });
  }

  // ---------- からだ ----------
  function values(S) { const m = M(S), K = S.L.gm.k; if (K.crt) carts(S, m); if (K.wav) waves(S, m); if (K.slh) pillars(S, m); }
  const grOn = (S, g) => { const m = S.g && S.g.pm, q = m && m.gr[g.ei], c = q && grCell(q, g.x, g.z); return !!c && S.t >= q[c[0]].t + c[1] * 0.09; };
  const hidden = (S, b) => b.mg.k === 'grw' && !grOn(S, b.mg);
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.pm, i = g.ei, e = S.L.ents[i]; if (g.k === 'grw') return f; if (g.k === 'wav') { const q = m && m.wv[i], y = q && q.y ? q.y[g.n] : wvH(e, e.w.map(w => w.a), g.n); return { p: [f.p[0], f.p[1] + y * WU, f.p[2]], R: f.R }; }
    if (g.k === 'slh') { const q = m && m.sl[i]; return { p: [f.p[0], f.p[1] + (q ? q.y[g.n] : e.H) * SL, f.p[2]], R: f.R }; }
    if (g.k === 'crt') { const q = m && m.ct[i], c = track(e, q ? q.s : 0), d = c.d; return { p: V.add(c.p, [0, (q ? q.y : 0) - 0.25, 0]), R: [d[0], 0, -d[2], 0, 1, 0, d[2], 0, d[0]] }; }
    const b0 = m && m.tb[i] ? m.tb[i][g.n] : e.bl[g.n], p = cp(e, b0.x, b0.z, e.c / 2 - 0.05); if (!(b0.t > 0)) return { p, R: f.R }; const u = [DX[b0.d], 0, DZ[b0.d]], ax = V.cross(U, u), an = -(b0.t / TT) * Math.PI / 2, ed = V.add(p, [-u[0] * e.c / 2, -e.c / 2, -u[2] * e.c / 2]); return { p: V.add(ed, V.rodr(V.sub(p, ed), ax, an)), R: V.axM(ax, an) };
  }

  // ---------- スピン・ドスン・まいコマ ----------
  function spinStart(S) { const m = M(S), K = S.L.gm.k; if (m.rd) return; if (m.ch != null) { flip(S, m); return; } if (m.nx > S.t) return; m.nx = S.t + 0.25; if (K.crt && smash(S, m)) return; if (K.tmb && tip(S, m)) return; if (K.spz && socket(S, m)) return; if (K.wav && ring(S, m)) return; if (K.dfr) spot(S, m); }
  function pound(S) { const m = M(S), K = S.L.gm.k; if (K.ech) echo(S, m); if (K.grw && seed(S, m)) return; if (K.sym) lampTile(S, m); if (K.slh) carve(S, m); if (K.cly) paint(S, m); if (K.dce) dice(S, m); }
  function step(S, mag, inp) {
    const m = M(S), K = S.L.gm.k, h = S.h; if (S.g.bk || h.dead || S.ev.some(q => q[0] === 'launch')) { if (m.rd) h.nd = 0; m.rd = null; m.hk = -1; }
    if (m.rd) carry(S, m); if (K.tmb) tips(S, m); if (K.wav) pit(S, m); if (K.mgz) magnets(S, m, inp); if (K.plt) plates(S, m);
    if (K.grw && h.on >= 0) each(S, 'grw', (i, e) => { if (!S.flag[e.fl] && by(S, e.goal, e.gr || 2.2, 2)) win(S, e.fl, 'seedok', h.x); });
  }
  const pos = () => null;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, DX, DZ, hy, cp, cellAt, at: ch, TT, tbQ, tumble, tbOk, EV, ET, echoLit, grQ, grCell, growth, spQ, rays, ctQ, track, cartOk, syQ, want, syOk, HANG, inMag, WU, wvQ, wvH, calm, dfQ, dfP, dfM, SL, slQ, front, side, slOk, clQ, parts, touch, clBad, clOk, dcQ, pip, PR, plP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPrism = api;
})(typeof window !== 'undefined' ? window : globalThis);
