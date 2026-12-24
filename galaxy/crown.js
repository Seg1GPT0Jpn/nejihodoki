// ぐるぐる星わたり：ほしの おうかんの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyCrown
// ---------------------------------------------------------------------------------
// テーマは「星空の きまりを、じぶんの 手で 動かす」。覚えている ことは S.g.cr（M(S)）。どれにも 時間せいげんは ない。
//   cst   星を むすぶ（星の くいで スピン → ひかりの 糸を もって、つぎの くいで スピン）。pic が あれば お手本と おなじ 形で ひらく。糸が 橋に なる 場所も ある（体 lnk）
//   orr   あるいた ぶんだけ すすむ 時（体 orp）・orl 時の むきの レバー
//   mrg   がっちゃんこ（スピンで おすと、ぶつかるまで すべる。おなじ 大きさは くっついて 大きく なる）・mrl もどす レバー
//   han   わの 塔（いちばん 上の わを スピンで もつ・おく。大きい わは 小さい わに のせられない。体 hrg）
//   sld   床の パズル（すきまの となりの 板で ドスン → 板が すべる。体 pnl）
//   jug   星の すなを はかる（つぼを もって、いずみ・もう 1つの つぼ・すてる 穴・はかり）
//   obs   みちの こまりごと・fbl 友だちを よぶ すず（なおせる 友だちを、じゅんばんに）
//   byg   いれかわり星の 台・byh のって いる あいだだけ ひらく 板（じぶんでも 星でも よい）
//   twn   ふたごの 星（じぶんが 1ます うごくと、むこうの ふたごも かがみの ように 1ます うごく。ふたりとも 星の 上に）
//   kst   王さまの 星の くい（2本の あいだに 糸を はって、足を ひっかける）
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const TAU = Math.PI * 2;
  const KIND = {}, MOVE = {}, BK = {}; 'cst orr orl mrg mrl han sld jug obs fbl byg byh twn kst'.split(' ').forEach(k => { KIND[k] = 1; }); 'lnk orp hrg pnl'.split(' ').forEach(k => { BK[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.cr || (S.g.cr = { cs: {}, or: {}, mb: {}, ha: {}, sl: {}, ju: {}, ob: {}, sw: null, tw: {}, ks: { at: -1, ln: null, rest: {} }, nx: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const dist = (S, i) => (S.ep[i] ? V.len(V.sub(S.ep[i], S.h.x)) : 1e9), hy = (a, b) => V.len([a, 0, b]), flat = (S, p) => hy(p[0] - S.h.x[0], p[2] - S.h.x[2]);
  const near1 = (S, k, r) => { let b = -1, d = r; each(S, k, i => { const l = dist(S, i); if (l < d) { d = l; b = i; } }); return b; };
  const win = (S, fl, n, p, x) => { if (S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p, x); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; };
  const ap = (v, t, s) => (Math.abs(t - v) <= s ? t : v + Math.sign(t - v) * s);
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1]; // むき 0:右 1:手まえ 2:左 3:おく
  function scan(L, m) { L.bodies.forEach(b => { if (b.mg && b.mg.e) b.mg.ei = L.eidx[b.mg.e]; }); for (const i of m.k.fbl || []) L.ents[i].oi = L.eidx[L.ents[i].ob]; for (const i of m.k.orl || []) L.ents[i].oi = L.eidx[L.ents[i].of]; for (const i of m.k.mrl || []) L.ents[i].oi = L.eidx[L.ents[i].of]; }

  // ---------- からだ ----------
  const has = (q, a, b) => !!q && q.ln.some(z => z[0] === Math.min(a, b) && z[1] === Math.max(a, b));
  const ringAt = (q, s) => { for (let k = 0; k < q.p.length; k++) { const n = q.p[k].indexOf(s); if (n >= 0) return [k, n]; } return null; };
  function hidden(S, b) { const g = b.mg, m = S.g && S.g.cr, i = g.ei; if (g.k === 'lnk') return !(m && has(m.cs[i], g.a, g.b)); if (g.k === 'hrg') { const q = m && m.ha[i]; return !!q && !ringAt(q, g.s); } return false; }
  const orbP = (g, th) => { if (g.d) return V.add(g.c, V.mul(g.d, V.clamp(th * g.w, 0, 1))); const a = g.a0 + g.w * th, u = A.cosD(a) * g.r, v = A.sinD(a) * g.r; return g.ax === 'z' ? [g.c[0] + u, g.c[1] + v, g.c[2]] : [g.c[0] + u, g.c[1], g.c[2] + v]; };
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.cr, i = g.ei, e = S.L.ents[i]; if (g.k === 'orp') return { p: orbP(g, m && m.or[i] ? m.or[i].th : 0), R: f.R }; if (!m) return f;
    if (g.k === 'hrg') { const q = m.ha[i], w = q && ringAt(q, g.s); return w ? { p: V.add(e.pg[w[0]], [0, RH + w[1] * RH * 2, 0]), R: f.R } : f; }
    if (g.k === 'pnl') { const q = m.sl[i]; return q ? { p: [e.o[0] + (q.a[g.n][0] - (e.w - 1) / 2) * e.c, f.p[1], e.o[2] + (q.a[g.n][1] - (e.t0.length / e.w - 1) / 2) * e.c], R: f.R } : f; }
    return f;
  }
  function values(S) {
    const m = M(S), D = A.DT, K = S.L.gm.k, h = S.h, E = S.L.ents;
    for (const i of K.orr || []) { const e = E[i], q = m.or[i] || (m.or[i] = { th: e.th0 || 0, d: 1, v: 0, n: 0 }); q.v = 0; if (S.act.indexOf(i) < 0 || h.on < 0 || h.lau || h.dead || !inBox(e, h.x)) continue; const u = h.up, v = V.sub(h.v, V.mul(u, V.dot(h.v, u))), s = Math.min(8, V.len(v)); if (s < 0.6) continue; q.v = s * q.d; q.th = V.clamp(q.th + q.v * D, e.lo == null ? -1e9 : e.lo, e.hi == null ? 1e9 : e.hi); const n = Math.floor(Math.abs(q.th) / 3.2); if (n !== q.n) { q.n = n; say(S, 'timetick', h.x, n); } }
    for (const i of K.han || []) if (!m.ha[i]) m.ha[i] = { p: E[i].n0.map(a => a.slice()), c: 0 };
    for (const i of K.sld || []) { const e = E[i]; let q = m.sl[i]; if (!q) { q = m.sl[i] = { t: e.t0.slice(), a: {} }; q.t.forEach((n, k) => { if (n) q.a[n] = [k % e.w, Math.floor(k / e.w)]; }); } q.t.forEach((n, k) => { if (!n) return; const z = q.a[n]; z[0] = ap(z[0], k % e.w, 2.4 * D); z[1] = ap(z[1], Math.floor(k / e.w), 2.4 * D); }); }
  }
  const inBox = (e, x) => Math.abs(x[0] - e.c[0]) < e.h[0] && Math.abs(x[1] - e.c[1]) < e.h[1] && Math.abs(x[2] - e.c[2]) < e.h[2];

  // ---------- 星を むすぶ ----------
  const csQ = (m, i) => m.cs[i] || (m.cs[i] = { ln: [], at: -1 });
  const same = (a, b) => a.length === b.length && a.every(q => b.some(z => z[0] === q[0] && z[1] === q[1]));
  const starNear = (S, e) => { let b = -1, d = 2.4; e.sp.forEach((p, k) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < 2.6) { d = l; b = k; } }); return b; };
  function tie(S, m) {
    each(S, 'cst', (i, e) => { if (e.fl && S.flag[e.fl]) return; const k = starNear(S, e); if (k < 0) return; const q = csQ(m, i), p = e.sp[k]; if (q.at < 0) { q.at = k; say(S, 'starpick', p); return; } if (q.at === k) { q.at = -1; say(S, 'stardrop', p); return; } const a = Math.min(q.at, k), b = Math.max(q.at, k);
      if (e.pic ? !e.pic.some(z => z[0] === a && z[1] === b) : !e.can.some(z => z[0] === a && z[1] === b)) { say(S, 'starno', p); return; } if (!has(q, a, b)) { q.ln.push([a, b]); if (e.max && q.ln.length > e.max) q.ln.shift(); } say(S, 'startie', p, q.ln.length); q.at = e.pic ? k : -1; if (e.pic && same(q.ln, e.pic)) { q.at = -1; win(S, e.fl, 'starpicok', e.sky || p); } });
  }
  // ---------- がっちゃんこ ----------
  const cell = (e, x, z) => (z < 0 || z >= e.map.length || x < 0 || x >= e.map[0].length ? '#' : e.map[z][x]);
  const cellP = (S, e, x, z) => A.bodyAt(S, e.bi, [e.l[0] + (x - (e.map[0].length - 1) / 2) * e.c, e.l[1], e.l[2] + (z - (e.map.length - 1) / 2) * e.c]);
  const mbQ = (m, i, e) => { let q = m.mb[i]; if (!q) { q = m.mb[i] = { s: [] }; e.map.forEach((r, z) => [...r].forEach((c, x) => { if (c > '0' && c < '9') q.s.push({ x, z, px: x, pz: z, l: +c, mv: 0, k: q.s.length }); })); } return q; };
  // おした むきへ、どこまで すべるか（つぎの いちと、くっつく あいて）
  function slide(e, s, o, d) { let x = o.x, z = o.z; for (let n = 0; n < 12; n++) { const X = x + DX[d], Z = z + DZ[d]; if (cell(e, X, Z) === '#') break; const w = s.find(q => q !== o && !q.off && q.x === X && q.z === Z); if (w) return w.l === o.l && !w.mv ? { x: X, z: Z, w } : { x, z }; x = X; z = Z; } return { x, z }; }
  function boards(S, m) {
    const D = A.DT, h = S.h; each(S, 'mrg', (i, e) => { const q = mbQ(m, i, e); if (S.flag[e.fl]) return; for (const o of q.s) { if (o.off) continue; if (o.mv) { o.px = ap(o.px, o.x, 7 * D); o.pz = ap(o.pz, o.z, 7 * D); if (o.px === o.x && o.pz === o.z) { o.mv = 0; if (o.w) { o.w.off = 1; o.w = null; o.l++; o.pop = S.t; const p = cellP(S, e, o.x, o.z); say(S, 'starmerge', p, o.l); if (o.l >= e.need) win(S, e.fl, 'starbig', p); } else say(S, 'starstop', cellP(S, e, o.x, o.z)); } }
        const p = cellP(S, e, o.px, o.pz), r = 0.75 + o.l * 0.16 + 0.4, dx = h.x[0] - p[0], dz = h.x[2] - p[2], l = hy(dx, dz); if (l < r && Math.abs(h.x[1] - p[1]) < 1.6 && !h.lau) { const n = l > 0.01 ? [dx / l, 0, dz / l] : [1, 0, 0], v = V.dot(h.v, n); h.x = V.add(h.x, V.mul(n, r - l)); if (v < 0) h.v = V.sub(h.v, V.mul(n, v)); } } });
  }
  const pushDir = (S, p) => { const x = p[0] - S.h.x[0], z = p[2] - S.h.x[2]; return Math.abs(x) > Math.abs(z) ? (x > 0 ? 0 : 2) : z > 0 ? 1 : 3; };
  function push(S, m) { let done = 0; each(S, 'mrg', (i, e) => { if (done || S.flag[e.fl]) return; const q = mbQ(m, i, e); if (q.s.some(o => o.mv && !o.off)) return; let b = null, d = 2.7, bp; for (const o of q.s) { if (o.off) continue; const p = cellP(S, e, o.x, o.z), l = V.len(V.sub(p, S.h.x)); if (l < d) { d = l; b = o; bp = p; } } if (!b) return; done = 1; const w = slide(e, q.s, b, pushDir(S, bp)); if (w.x === b.x && w.z === b.z) { say(S, 'starstuck', bp); return; } b.x = w.x; b.z = w.z; b.w = w.w || null; b.mv = 1; say(S, 'starpush', bp); }); return done; }
  // ---------- わの 塔 ----------
  const RH = 0.4, RR = s => 0.95 + 0.6 * s, pegNear = (S, e) => { let b = -1, d = 4.3; e.pg.forEach((p, k) => { const l = flat(S, p); if (l < d && S.h.x[1] - p[1] < 4.4) { d = l; b = k; } }); return b; };
  function rings(S, m) { let done = 0; each(S, 'han', (i, e) => { if (done || S.flag[e.fl]) return; const k = pegNear(S, e), q = m.ha[i]; if (k < 0 || !q) return; const a = q.p[k], top = a[a.length - 1], p = V.add(e.pg[k], [0, a.length * RH * 2 + 0.4, 0]); if (!q.c) { if (!top) return; a.pop(); q.c = top; done = 1; say(S, 'ringget', p, top); return; } done = 1; if (top && top < q.c) { say(S, 'ringno', p); return; } a.push(q.c); q.c = 0; { const b = S.L.bodies.find(z => z.mg && z.mg.k === 'hrg' && z.mg.ei === i && z.mg.s === a[a.length - 1]), l = flat(S, p); if (b && l < b.r + 0.5 && Math.abs(S.h.x[1] - p[1]) < 1) { const o = l > 0.1 ? [(S.h.x[0] - p[0]) / l, 0, (S.h.x[2] - p[2]) / l] : [1, 0, 0]; S.h.x = V.add(S.h.x, V.mul(o, b.r + 0.55 - l)); } } say(S, 'ringset', p, a.length); if (k === e.goal && a.length === e.n0.reduce((s, z) => s + z.length, 0)) win(S, e.fl, 'ringok', p); }); return done; }
  // ---------- すなを はかる ----------
  const jugQ = (m, i, e) => m.ju[i] || (m.ju[i] = { v: e.caps.map(() => 0), c: -1, r: 0, k: 0 });
  const JS = ['jar', 'fnt', 'drn', 'scl'];
  function spot(S, e) { let b = null, d = 2.5; const t = (k, p, n) => { const l = flat(S, p); if (l < d && Math.abs(p[1] - S.h.x[1]) < 2.6) { d = l; b = [k, n]; } }; e.jar.forEach((p, n) => t('jar', p, n)); t('fnt', e.fnt); t('drn', e.drn); t('scl', e.scl); return b; }
  function jugs(S, m) { let done = 0; each(S, 'jug', (i, e) => { if (done || S.flag[e.fl]) return; const w = spot(S, e), q = jugQ(m, i, e); if (!w) return; done = 1; const c = q.c, p = w[0] === 'jar' ? e.jar[w[1]] : e[w[0]]; if (c < 0) { if (w[0] === 'jar') { q.c = w[1]; say(S, 'jugget', p, w[1]); } else done = 0; return; }
      if (w[0] === 'jar') { if (w[1] === c) { q.c = -1; say(S, 'jugput', p); return; } const n = Math.min(q.v[c], e.caps[w[1]] - q.v[w[1]]); if (!n) { say(S, 'jugnone', p); return; } q.v[c] -= n; q.v[w[1]] += n; say(S, 'jugpour', p, n); return; }
      if (w[0] === 'fnt') { q.v[c] = e.caps[c]; say(S, 'jugfill', p); return; } if (w[0] === 'drn') { q.v[c] = 0; say(S, 'jugempty', p); return; } const ws = [].concat(e.want), d = q.v[c] - ws[Math.min(ws.length - 1, q.k)]; q.r = Math.sign(d); q.rt = S.t; if (!d) { q.k++; if (q.k >= ws.length) { q.c = -1; win(S, e.fl, 'jugok', p); } else say(S, 'jughalf', p, q.k); } else say(S, d > 0 ? 'jugheavy' : 'juglight', p); }); return done; }
  // ---------- 友だち ----------
  const obQ = (m, i) => m.ob[i] || (m.ob[i] = { n: 0, t: 0, who: '', ok: 0, at: null });
  function call(S, m) { const i = near1(S, 'fbl', 2.5); if (i < 0) return 0; const e = S.L.ents[i], o = S.L.ents[e.oi], q = obQ(m, e.oi); if (S.flag[o.fl] || q.t > 0) return 1; const ok = o.seq[q.n] === e.who; q.who = e.who; q.t = ok ? 1.5 : 1.1; q.ok = ok ? 1 : 0; q.at = S.ep[i].slice(); q.s0 = S.t; say(S, 'friendcall', S.ep[i]); return 1; }
  function friends(S, m) { const D = A.DT; for (const i in m.ob) { const q = m.ob[i], e = S.L.ents[i]; if (!(q.t > 0)) continue; q.t -= D; if (q.t > 0) continue; if (!q.ok) { say(S, 'friendno', q.at); continue; } q.n++; if (e.sf && e.sf[q.n - 1]) S.flag[e.sf[q.n - 1]] = 1; if (q.n >= e.seq.length) win(S, e.fl, 'friendok', S.ep[i]); else say(S, 'friendone', S.ep[i], q.n); } }
  // ---------- いれかわり星 ----------
  const BV = 15, BL = 10.5; // とぶ はやさ・とどく 長さ
  const buoyP = (S, m) => { const q = m.sw; if (!q) return null; if (q.s === 1) return V.add(S.h.x, V.mul(S.h.up, 1.5)); return q.b >= 0 ? A.bodyAt(S, q.b, q.l) : q.p; };
  function park(S, q, p) { q.p = p; q.b = -1; let bd = 2.6; S.L.bodies.forEach((b, i) => { if (!b.mg && !b.mv.length || !A.bAct(S, i)) return; const f = S.xf[i], d = V.sub(p, f.p), t = b.hh || (b.h && b.h[1]) || 0, r = b.r || Math.max(b.h[0], b.h[2]); const y = d[1] - t; if (hy(d[0], d[2]) < r && y > -0.4 && y < bd) { bd = y; q.b = i; q.l = V.mtv(f.R, d); } }); const b = q.b >= 0 ? S.L.bodies[q.b] : null; if (b && b.k === 'y') { const w = hy(q.l[0], q.l[2]), z = Math.max(0.3, b.r - 1.2); if (w > z) q.l = [q.l[0] * z / w, q.l[1], q.l[2] * z / w]; } /* ふちに のったら 内がわへ よせる */ }
  function swap(S, m) {
    const q = m.sw, h = S.h; if (!q) return 0; if (q.c > S.t) return 1; if (q.s === 1) { let f = V.sub(h.fw, V.mul(h.up, V.dot(h.fw, h.up))); f = V.len(f) > 0.1 ? V.norm(f) : A.perp(h.up); q.s = 2; q.p = V.add(h.x, V.mul(h.up, 0.35)); q.f = f; q.g = 0; q.b = -1; q.c = S.t + 0.3; say(S, 'swapthrow', h.x); return 1; }
    if (q.s === 3) { const p = buoyP(S, m), o = h.x.slice(), on = h.on; h.x = V.add(p, V.mul(h.up, 0.1)); h.v = V.mul(h.up, 3); air(h); h.lp = -1; S.trail = [h.x.slice()]; q.s = 4; if (on >= 0) { q.b = on; q.l = V.mtv(S.xf[on].R, V.sub(o, S.xf[on].p)); } else { q.b = -1; q.p = o; } q.c = S.t + 0.45; say(S, 'swapgo', p); say(S, 'swapfrom', o); return 1; }
    if (q.s === 4) { q.s = 1; q.c = S.t + 0.35; say(S, 'swapback', h.x); return 1; } return 1;
  }
  function buoy(S, m) {
    const h = S.h, D = A.DT, q = m.sw; if (!q) { const i = near1(S, 'byg', 1.8); if (i >= 0 && !h.lau) { m.sw = { s: 1, i, p: h.x.slice(), b: -1, c: S.t + 0.3 }; say(S, 'swapget', S.ep[i]); } return; }
    const e = S.L.ents[q.i]; if (h.lau || !inBox(e, h.x)) { m.sw = null; return; } if (q.s !== 2) return; const n = V.add(q.p, V.mul(q.f, BV * D)); q.g += BV * D; let hit = 0; for (let i = 0; i < S.L.bodies.length; i++) { const b = S.L.bodies[i]; if (b.net || !S.bOn[i] || !A.bAct(S, i)) continue; if (V.len(V.sub(S.xf[i].p, n)) > b.br + 1) continue; if (A.sdfW(S, i, n)[0] < 0.35) hit = 1; } if (!hit) q.p = n; if (hit || q.g >= BL) { q.s = 3; park(S, q, q.p); say(S, 'swapstay', q.p); }
  }
  function plates(S, m) { const h = S.h, q = m.sw, bp = q && q.s >= 3 ? buoyP(S, m) : null; each(S, 'byh', (i, e) => { const p = S.ep[i], on = x => hy(x[0] - p[0], x[2] - p[2]) < (e.r || 1.5) && x[1] - p[1] > -1.2 && x[1] - p[1] < 1.3, v = (h.on >= 0 && !h.lau && on(h.x)) || (bp && on(bp)) ? 1 : 0; if (v !== (S.flag[e.fl] | 0)) { S.flag[e.fl] = v; say(S, v ? 'plateon' : 'plateoff', p); } }); }
  // ---------- ふたごの 星 ----------
  const RT = { m: [0, 3, 2, 1], r: [1, 2, 3, 0] }; // ふたごの うごく むき（m かがみ・r くるりと 90ど）
  const gcell = (g, x, z) => (z < 0 || z >= g.length || x < 0 || x >= g[0].length ? '#' : g[z][x]), gfind = (g, c) => { for (let z = 0; z < g.length; z++) { const x = g[z].indexOf(c); if (x >= 0) return [x, z]; } return [0, 0]; };
  const gridP = (e, o, g, x, z) => [o[0] + (x - (g[0].length - 1) / 2) * e.c, o[1], o[2] + (z - (g.length - 1) / 2) * e.c];
  const twQ = (m, i, e) => { let q = m.tw[i]; if (!q) { const s = gfind(e.tm, 'S'); q = m.tw[i] = { x: s[0], z: s[1], px: s[0], pz: s[1], hx: -1, hz: -1 }; } return q; };
  function twins(S, m) {
    const D = A.DT, h = S.h; each(S, 'twn', (i, e) => { const q = twQ(m, i, e), W = e.hm[0].length, H = e.hm.length; q.px = ap(q.px, q.x, 5.5 * D); q.pz = ap(q.pz, q.z, 5.5 * D); if (S.flag[e.fl]) return;
      const x = Math.round((h.x[0] - e.ho[0]) / e.c + (W - 1) / 2), z = Math.round((h.x[2] - e.ho[2]) / e.c + (H - 1) / 2), inn = x >= 0 && z >= 0 && x < W && z < H && Math.abs(h.x[1] - e.ho[1]) < 5 && !h.lau && !h.dead;
      if (!inn) { if (q.hx >= 0) { q.hx = -1; const s = gfind(e.tm, 'S'); if (q.x !== s[0] || q.z !== s[1]) say(S, 'twinback', gridP(e, e.to, e.tm, q.x, q.z)); q.x = s[0]; q.z = s[1]; } return; } // 板から おりると ふたごは はじめの 所へ
      if (q.hx < 0) { q.hx = x; q.hz = z; } let mv = 0, st = 0; const go = d => { const k = RT[e.rot || 'm'][d], X = q.x + DX[k], Z = q.z + DZ[k]; if (gcell(e.tm, X, Z) === '#') st = 1; else { q.x = X; q.z = Z; mv = 1; } };
      while (q.hx !== x) { const d = x > q.hx ? 0 : 2; q.hx += DX[d]; go(d); } while (q.hz !== z) { const d = z > q.hz ? 1 : 3; q.hz += DZ[d]; go(d); } if (mv) say(S, 'twinhop', gridP(e, e.to, e.tm, q.x, q.z)); else if (st) say(S, 'twinbump', gridP(e, e.to, e.tm, q.x, q.z));
      if (h.on >= 0 && gcell(e.hm, x, z) === 'G' && gcell(e.tm, q.x, q.z) === 'G' && q.px === q.x && q.pz === q.z) win(S, e.fl, 'twinok', h.x); });
  }
  // ---------- 王さまの 足もとの 糸 ----------
  // 大きな 円の 上の、a から b までの ひもと d の あいだの はなれ（角度）
  function arcD(a, b, d) { const n = V.norm(V.cross(a, b)), s = V.dot(d, n), f = V.norm(V.sub(d, V.mul(n, s))); if (V.dot(V.cross(a, f), n) >= 0 && V.dot(V.cross(f, b), n) >= 0) return Math.abs(Math.PI / 2 - A.acosD(V.clamp(s, -1, 1))); return Math.min(A.acosD(V.clamp(V.dot(a, d), -1, 1)), A.acosD(V.clamp(V.dot(b, d), -1, 1))); }
  function thread(S, m) { const k = m.ks, i = near1(S, 'kst', 2.7); if (i < 0) return 0; if ((k.rest[i] || 0) > S.t) { say(S, 'starno', S.ep[i]); return 1; } if (k.at < 0) { k.at = i; say(S, 'starpick', S.ep[i]); } else if (k.at === i) { k.at = -1; say(S, 'stardrop', S.ep[i]); } else { k.ln = [k.at, i]; k.at = -1; say(S, 'threadset', S.ep[i]); } return 1; }
  function trip(S, m) { const k = m.ks, bo = S.boss; if (!bo || !k.ln || bo.st === 'stun' || bo.st === 'hurt' || bo.st === 'dead' || bo.st === 'gone' || bo.st === 'jump') return; const E = S.L.ents, R = S.L.bodies[E[bo.i].bi].r, a = V.norm(E[k.ln[0]].l), b = V.norm(E[k.ln[1]].l); if (arcD(a, b, V.norm(bo.d)) * R > 1.5) return; for (const i of k.ln) k.rest[i] = S.t + 5; k.ln = null; if (k.at >= 0 && k.rest[k.at] > S.t) k.at = -1; say(S, 'kingtrip', V.add(S.xf[E[bo.i].bi].p, V.mul(bo.d, R + 1))); A.jab(S, bo.d, 9); }

  // ---------- スピン・ドスン・まいコマ ----------
  function spinStart(S) {
    const m = M(S), K = S.L.gm.k, E = S.L.ents; if (m.nx > S.t) return; m.nx = S.t + 0.25; if (K.cst) tie(S, m); { const i = near1(S, 'orl', 2.5); if (i >= 0) { const q = m.or[E[i].oi]; if (q) { q.d = -q.d; say(S, 'timeflip', S.ep[i], q.d); } } }
    if (K.mrl && !(K.mrg && push(S, m))) { const i = near1(S, 'mrl', 2.4); if (i >= 0 && !S.flag[E[E[i].oi].fl]) { delete m.mb[E[i].oi]; if (m.sl[E[i].oi]) m.sl[E[i].oi].t = E[E[i].oi].t0.slice(); say(S, 'starreset', S.ep[i]); } }
    if (K.han) rings(S, m); if (K.jug) jugs(S, m); if (K.fbl) call(S, m); if (K.kst) thread(S, m); if (K.byg) swap(S, m);
  }
  function pound(S) {
    const m = M(S), h = S.h, E = S.L.ents, b = h.lp >= 0 ? S.L.bodies[h.lp] : null, g = b && b.mg;
    each(S, 'cst', (i, e) => { const q = m.cs[i]; if (!q || (e.fl && S.flag[e.fl]) || !e.sp.some(p => flat(S, p) < 5 && Math.abs(p[1] - h.x[1]) < 4)) return; if (q.at >= 0) { q.at = -1; say(S, 'stardrop', h.x); } });
    each(S, 'jug', (i, e) => { const q = m.ju[i]; if (q && q.c >= 0) { say(S, 'jugput', h.x); q.c = -1; } void e; }); if (m.ks.at >= 0) { m.ks.at = -1; say(S, 'stardrop', h.x); }
    if (g && g.k === 'pnl') { const e = E[g.ei], q = m.sl[g.ei]; if (!q || S.flag[e.fl]) return; const k = q.t.indexOf(g.n), o = q.t.indexOf(0), W = e.w; if (Math.abs(k % W - o % W) + Math.abs(Math.floor(k / W) - Math.floor(o / W)) !== 1) { say(S, 'panelno', h.x); return; } q.t[o] = g.n; q.t[k] = 0; say(S, 'panelgo', h.x); if (q.t.join() === e.t1.join()) win(S, e.fl, 'panelok', e.o); }
  }
  function step(S) {
    const m = M(S), K = S.L.gm.k, back = !!S.g.bk, lau = S.ev.some(q => q[0] === 'launch');
    if (back || lau) { for (const i in m.cs) m.cs[i].at = -1; for (const i in m.ju) m.ju[i].c = -1; m.ks.at = -1; if (m.sw) m.sw = back ? { s: 1, i: m.sw.i, p: S.h.x.slice(), b: -1, c: S.t + 0.3 } : null; for (const i in m.ha) { const q = m.ha[i]; if (q.c) { const k = q.p.findIndex(a => !a.length || a[a.length - 1] > q.c); q.p[k].push(q.c); q.c = 0; } } } // もって いた ものは もどす
    if (K.cst) each(S, 'cst', (i, e) => { if (e.mid && S.h.on >= 0 && flat(S, e.mid) < 1.8 && Math.abs(S.h.x[1] - e.mid[1]) < 2) win(S, e.fl, 'starmid', e.mid); }); if (K.mrg) boards(S, m); if (K.obs) friends(S, m); if (K.twn) twins(S, m); if (K.byg) buoy(S, m); if (K.byh) plates(S, m); if (K.kst) trip(S, m);
  }
  const pos = () => null;
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, near1, has, orbP, csQ, starNear, cell, cellP, mbQ, slide, pushDir, RH, RR, jugQ, obQ, buoyP, arcD, BL, DX, DZ, RT, gcell, gfind, gridP, twQ, JS, inBox };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyCrown = api;
})(typeof window !== 'undefined' ? window : globalThis);
