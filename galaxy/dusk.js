// ぐるぐる星わたり：おばけ星雲の 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyDusk
// ---------------------------------------------------------------------------------
// テーマは「あかりと かげ と おばけは ともだち」。覚えている ことは S.g.dk（M(S)）。どれにも 時間せいげんは ない。
//   gho   あかりに ついてくる おばけ（スピンで ちょうちんを けすと、むいていた 方へ すうっと すすむ。さくも ぬける）・glv レバー・lmp 立ちあかり（そばで スピン：つける・けす）
//   mbm   月の ひかりと かがみ（そばで スピン：かがみの むき）。ひかりの とおる 雲だけ のれる。人の かげで 切れる
//   sgh   はずかしがりの おばけ（見られると 石に なる。せなかを むけると ついてくる）
//   dial  日どけいの 塔（スピンで あかりが まわる・ドスンで 高さが かわる）。はんたいがわに できる かげが 橋に なる
//   pic   絵の とびら（いきおいの まま、むこうの 絵から とびだす。そばで スピン：つながる 絵を かえる）
//   bel   なまえの すず・grv お墓の あかり（おなじ まばたきの 所へ かえす）
//   flp   ふれると しばらく 光る ともしび（光の あいだだけ 足ばが ある）
//   ffy   ほたる・fpo ほたるの とうろう（スピンで あずけ、ドスンで かえしてもらう）
//   sht   おばけの シーツ・spl あかりの わ（シーツが ぬげる）
//   ecb   こだまの かね（スピンで きろく→もういちど スピンで もどる。じぶんの まぼろしが おなじに うごく）・epl 重さの 板
//   prd   おばけの 行列（あいた 所に まぎれて あるく）
//   fgh   空の おばけ（かげを ドスンで ふむ）・slp かげの あかり
//   thg   いたずらおばけ（島から 島へ にげる）・gat 橋の とびら（スピンで あける・しめる）
//   qlp   じょおうの 星の あかり（ともすと、はんたいがわに じょおうの かげが おちる）
//   体（bodies）の mg：cld / sgb / shd / lpl / drk / lat / gtb
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const UP = [0, 1, 0], TAU = Math.PI * 2;
  const KIND = {}, MOVE = { gho: 1, sgh: 1, bel: 1, ffy: 1, fgh: 1, thg: 1 }, BK = {}; 'gho glv lmp mbm sgh dial dlk pic bel grv flp ffy fpo sht spl ecb epl prd fgh slp thg gat qlp'.split(' ').forEach(k => { KIND[k] = 1; }); 'cld sgb shd lpl drk lat gtb'.split(' ').forEach(k => { BK[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.dk || (S.g.dk = { ln: 1, gh: {}, la: {}, mb: {}, cl: {}, sb: {}, dl: {}, pc: {}, pt: 0, cb: -1, bl: {}, bt: 0, lt: {}, fy: {}, fp: {}, sh: 0, ec: null, eg: [], ep: {}, pr: {}, sl: -1, fg: {}, th: {}, gt: {}, ql: -1, bk: 0 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const dist = (S, i) => (S.ep[i] ? V.len(V.sub(S.ep[i], S.h.x)) : 1e9), hy = (a, b) => V.len([a, 0, b]);
  const near1 = (S, k, r) => { let b = -1, d = r; each(S, k, i => { const l = dist(S, i); if (l < d) { d = l; b = i; } }); return b; };
  const win = (S, fl, n, p) => { if (S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; };
  const ap = (v, t, s) => (Math.abs(t - v) <= s ? t : v + Math.sign(t - v) * s);
  const ang2 = (dx, dz) => { const d = hy(dx, dz) || 1, a = A.acosD(V.clamp(dx / d, -1, 1)); return dz > 0 ? -a : a; }; // V.axM(UP) の むき
  const DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1], RF = [[3, 2, 1, 0], [1, 0, 3, 2]]; // むき 0:右 1:手まえ 2:左 3:おく。かがみ 0:/ 1:＼
  function scan(L, m) {
    m.cb = {}; L.bodies.forEach((b, i) => { if (!b.mg || !BK[b.mg.k]) return; if (b.mg.e) b.mg.ei = L.eidx[b.mg.e]; if (b.mg.k === 'cld') (m.cb[b.mg.ei] = m.cb[b.mg.ei] || []).push(i); });
    for (const i of m.k.pic || []) { const e = L.ents[i]; e.gos = [].concat(e.go || []).map(q => L.eidx[q]); }
    for (const i of m.k.prd || []) { const e = L.ents[i]; let s = 0; e.ps = [0]; for (let k = 1; k < e.path.length; k++) { s += hy(e.path[k][0] - e.path[k - 1][0], e.path[k][1] - e.path[k - 1][1]); e.ps.push(s); } e.ls = s; }
    for (const i of m.k.dlk || []) L.ents[i].di = L.eidx[L.ents[i].of]; for (const i of m.k.fpo || []) { const e = L.ents[i]; e.gi = e.of ? L.eidx[e.of] : i; } for (const i of m.k.gat || []) L.ents[i].ti = L.eidx[L.ents[i].th];
  }

  // ---------- 体 ----------
  const SR = 2.45; // おばけの 石は ここまでしか ちかづかない
  function hidden(S, b) {
    const g = b.mg, m = S.g && S.g.dk; if (g.k === 'lat') return !!(m && m.sh); if (!m) return g.k !== 'gtb';
    if (g.k === 'cld') return !((m.cl[b.i] || 0) > S.t); if (g.k === 'sgb') { const q = m.sb[g.ei]; return !(q && q.f); }
    if (g.k === 'shd') { const q = m.dl[g.ei]; return !q || q.mv > 0 || q.lo !== (g.lo || 0); }
    if (g.k === 'lpl') return !((m.lt[g.ei] || 0) > S.t);
    if (g.k === 'drk') { if (g.ei != null) { const e = S.L.ents[g.ei]; return (m.fp[e.gi] || 0) < e.need; } return V.len(V.sub(b.p, S.h.x)) > seeR(m) + (b.r || 0); }
    const e = S.L.ents[g.ei]; return !(m.gt[g.ei] == null ? e.shut : m.gt[g.ei]);
  }
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.dk; if (!m) return f;
    if (g.k === 'sgb') { const q = m.sb[g.ei]; return q ? { p: [q.x, f.p[1], q.z], R: f.R } : f; }
    if (g.k === 'shd') { const q = m.dl[g.ei]; if (!q) return f; const e = S.L.ents[g.ei], a = q.a, r = e.r0 + b.h[0], c = A.cosD(a), s = A.sinD(a); return { p: [f.p[0] + c * r, f.p[1], f.p[2] + s * r], R: V.axM(UP, -a) }; }
    return f;
  }
  const seeR = m => 2.6 + 1.15 * Object.keys(m.fy).filter(k => m.fy[k] === 1).length; // ほたるを つれている ぶんだけ、まわりが 見える
  const dialA = (e, n) => n * TAU / e.N; // かげの むき
  function values(S) {
    const m = M(S), D = A.DT, K = S.L.gm.k, E = S.L.ents;
    for (const i of K.mbm || []) if (live(S, i)) beam(S, m, i, E[i]);
    for (const i of K.sgh || []) if (live(S, i)) stare(S, m, i, E[i]);
    for (const i of K.dial || []) { const e = E[i], q = m.dl[i] || (m.dl[i] = { n: e.n0 || 0, a: dialA(e, e.n0 || 0), lo: e.lo0 || 0, mv: 0 }); const t = dialA(e, q.n); q.a = ap(q.a, t, 2.6 * D); if (q.mv > 0) { q.mv = Math.max(0, q.mv - D); if (q.mv === 0 && q.a !== t) q.mv = D; } }
  }

  // ---------- 月の ひかり ----------
  const dirOf = (o, d) => RF[o][d];
  function trace(e, o, block) {
    let x = e.src[0], z = e.src[1], d = e.d; const seg = [], X0 = e.p; let last = -1;
    for (let k = 0; k < 12; k++) {
      let b = -1, l = e.len || 60; e.mir.forEach((q, i) => { if (i === last) return; const s = (q[0] - x) * DX[d] + (q[1] - z) * DZ[d], w = Math.abs((q[0] - x) * DZ[d] - (q[1] - z) * DX[d]); if (s > 0.1 && w < 0.3 && s < l) { l = s; b = i; } });
      let cut = 0; for (const q of e.wall || []) { const s = (q[0] - x) * DX[d] + (q[1] - z) * DZ[d], w = Math.abs((q[0] - x) * DZ[d] - (q[1] - z) * DX[d]); if (s > 0.1 && w < 0.9 && s < l) { l = s; b = -1; } }
      if (block) { const s = (block[0] - X0[0] - x) * DX[d] + (block[1] - X0[2] - z) * DZ[d], w = Math.abs((block[0] - X0[0] - x) * DZ[d] - (block[1] - X0[2] - z) * DX[d]); if (s > 0.2 && s < l && w < 0.6) { l = s; cut = 1; } }
      const nx = x + DX[d] * l, nz = z + DZ[d] * l; seg.push([x, z, nx, nz]); if (b < 0 || cut) return { seg, cut }; x = nx; z = nz; d = dirOf(o[b], d); last = b;
    } return { seg, cut: 0 };
  }
  const segD = (q, x, z) => { const dx = q[2] - q[0], dz = q[3] - q[1], l2 = dx * dx + dz * dz || 1, t = V.clamp(((x - q[0]) * dx + (z - q[1]) * dz) / l2, 0, 1); return hy(x - q[0] - dx * t, z - q[1] - dz * t); };
  function beam(S, m, i, e) {
    const q = m.mb[i] || (m.mb[i] = { o: e.mir.map(z => z[2] || 0), seg: [], cut: 0 }), h = S.h, by = Math.abs(h.x[1] - e.p[1]) < 1.15 ? [h.x[0], h.x[2]] : null, r = trace(e, q.o, by); q.seg = r.seg; if (r.cut && !q.cut) say(S, 'beamcut', h.x); q.cut = r.cut;
    for (const b of S.L.gm.cb[i] || []) { const p = S.L.bodies[b].p, on = q.seg.some(s => segD(s, p[0] - e.p[0], p[2] - e.p[2]) < 1); if (on) { if (!((m.cl[b] || 0) > S.t)) say(S, 'cloudset', p); m.cl[b] = S.t + 0.35; } }
  }
  // ---------- 見られると 石 ----------
  function stare(S, m, i, e) {
    const D = A.DT, h = S.h, q = m.sb[i] || (m.sb[i] = { x: e.p[0], z: e.p[2], f: 0, a: 0, t: 0 }), b = S.L.idx[e.body], dx = h.x[0] - q.x, dz = h.x[2] - q.z, d = hy(dx, dz), f = hy(h.fw[0], h.fw[2]) || 1, far = d > (e.see || 17) || Math.abs(h.x[1] - e.p[1]) > 7;
    const look = !far && (h.on === b || d < 1.7 || -(h.fw[0] * dx + h.fw[2] * dz) / f / (d || 1) > 0.3); q.t = Math.max(0, q.t - D); // いま 見ているか（ふりかえって すぐは かわらない）
    if (look !== !!q.f && q.t <= 0) { q.f = look ? 1 : 0; q.t = 0.12; if (!far) say(S, look ? 'ghoststone' : 'ghostwake', [q.x, e.p[1], q.z]); }
    if (!q.f && !far && h.on >= 0 && d > SR) { const v = (e.v || 2.8) * D, nx = V.clamp(q.x + dx / d * v, e.box[0], e.box[1]), nz = V.clamp(q.z + dz / d * v, e.box[2], e.box[3]); let ok = 1; for (const j of S.L.gm.k.sgh) { const o = j !== i && m.sb[j]; if (o && live(S, j) && hy(nx - o.x, nz - o.z) < 2.5 && hy(nx - o.x, nz - o.z) < hy(q.x - o.x, q.z - o.z)) ok = 0; } if (ok) { q.x = nx; q.z = nz; } q.a = ang2(dx, dz); }
  }

  // ---------- あかりに ついてくる ----------
  function ghosts(S, m) {
    const D = A.DT, h = S.h; each(S, 'gho', (i, e) => {
      const q = m.gh[i] || (m.gh[i] = { x: e.p[0], z: e.p[2], hx: 0, hz: 1, v: 0, g: 0, in: 0 }); if (q.in) return; let t = null, bd = e.see || 11; if (m.ln) { const d = hy(h.x[0] - q.x, h.x[2] - q.z); if (d < bd) { bd = d; t = [h.x[0], h.x[2]]; } }
      each(S, 'lmp', (j, l) => { if (!lampOn(m, j, l)) return; const p = S.ep[j], d = hy(p[0] - q.x, p[2] - q.z); if (d < bd) { bd = d; t = [p[0], p[2]]; } });
      if (t) { if (!q.s) { q.s = 1; say(S, 'ghostsee', [q.x, e.p[1], q.z]); } if (bd > 0.1) { q.hx = (t[0] - q.x) / bd; q.hz = (t[1] - q.z) / bd; } q.v = ap(q.v, bd > 1.8 ? 3.6 : 0, 12 * D); q.g = 1.9; } else { q.s = 0; if (q.g > 0) { q.g -= D; q.v = ap(q.v, 3.6, 6 * D); } else { const dx = e.p[0] - q.x, dz = e.p[2] - q.z, d = hy(dx, dz); q.v = ap(q.v, d > 0.2 ? 1.1 : 0, 4 * D); if (d > 0.2) { q.hx = dx / d; q.hz = dz / d; } } }
      q.x = V.clamp(q.x + q.hx * q.v * D, e.box[0], e.box[1]); q.z = V.clamp(q.z + q.hz * q.v * D, e.box[2], e.box[3]);
      each(S, 'glv', (j, l) => { if (q.in || S.flag[l.fl] || hy(S.ep[j][0] - q.x, S.ep[j][2] - q.z) > 1.7) return; q.in = 1; q.x = S.ep[j][0]; q.z = S.ep[j][2]; win(S, l.fl, 'ghostpull', S.ep[j]); });
    });
  }
  const lampOn = (m, i, e) => (m.la[i] == null ? !!e.lit0 : !!m.la[i]);

  // ---------- 絵の とびら ----------
  const camTo = (S, d) => { const f = V.sub(d, V.mul(S.cam.up, V.dot(d, S.cam.up))); if (V.len(f) > 0.3) { S.cam.fw = V.norm(f); S.h.fw = V.norm(f); } };
  function pictures(S, m) {
    const h = S.h, y0 = h.x[1]; if (h.on >= 0) { m.pf = m.ay == null ? 0 : m.ay - y0; m.ay = y0; } else { m.pf = 0; m.ay = m.ay == null ? y0 : Math.max(m.ay, y0); } each(S, 'pic', (i, e) => {
      if (S.t < m.pt) return; const n = e.nm, r = V.sub(h.x, S.ep[i]), dn = V.dot(r, n), side = V.sub(r, V.mul(n, dn)); if (dn < -0.7 || dn > 0.75 || V.len(side) > (e.rad || 1.7)) return; const sp = n[1] > 0.5 ? Math.sqrt(52 * Math.max(0, m.pf)) : -V.dot(h.v, n); /* おちた 高さで きまる（ドスンでも おなじ） */ if (sp < (n[1] > 0.5 ? 5 : 2)) return;
      const j = e.gos[m.pc[i] || 0]; if (j == null) return; const t = S.L.ents[j], u = t.nm, v = V.clamp(sp, 7, 24); say(S, 'paintin', S.ep[i]); air(h); h.x = V.add(S.ep[j], V.mul(u, 0.95)); h.v = V.mul(u, v); h.jk = Math.abs(u[1]) < 0.5 ? 4 : 0; h.pvf = 0; m.pt = S.t + 0.3; m.ay = h.x[1]; camTo(S, u); say(S, 'paintout', S.ep[j], v);
    });
  }
  // ---------- まばたき ----------
  const UN = 0.26, blink = (pat, t) => { let s = 0; for (const k of pat) s += k * 2 + 1 + 1; s += 4; let x = (t / UN) % s; for (const k of pat) { const on = k * 2 + 1; if (x < on) return 1; x -= on + 1; if (x < 0) return 0; } return 0; }; // 0:みじかい 1:ながい
  const same = (a, b) => a.length === b.length && a.every((v, k) => v === b[k]);
  function bells(S, m) { if (m.bt > S.t) return; each(S, 'bel', (i, e) => { if (m.bt > S.t || m.bl[i] || dist(S, i) > 1.5) return; if (m.cb >= 0) m.bl[m.cb] = 0; m.cb = i; m.bl[i] = 1; m.bt = S.t + 0.5; say(S, 'bellget', S.ep[i], i); }); }
  // ---------- ともしび ----------
  function lamps(S, m) { each(S, 'flp', (i, e) => { const was = (m.lt[i] || 0) > S.t; if (dist(S, i) < (e.rad || 1.9)) { if (!was) say(S, 'flameon', S.ep[i]); m.lt[i] = S.t + e.T; } else if (was && !((m.lt[i] || 0) > S.t + A.DT)) say(S, 'flameoff', S.ep[i]); }); }
  // ---------- ほたる ----------
  const carried = m => Object.keys(m.fy).filter(k => m.fy[k] === 1).map(Number).sort((a, b) => a - b);
  function fireflies(S, m) { each(S, 'ffy', i => { if (m.fy[i] || dist(S, i) > 1.6) return; m.fy[i] = 1; say(S, 'flyget', S.ep[i], carried(m).length); }); each(S, 'fpo', (i, e) => { if (!e.fl) return; const on = (m.fp[e.gi] || 0) >= S.L.ents[e.gi].need; if (on && !S.flag[e.fl]) { S.flag[e.fl] = 1; say(S, 'flyfull', S.ep[i]); } else if (!on && S.flag[e.fl] && !e.keep) S.flag[e.fl] = 0; }); }
  // ---------- シーツ ----------
  function sheets(S, m) {
    const h = S.h; each(S, 'sht', i => { if (!m.sh && dist(S, i) < 1.5) { m.sh = 1; say(S, 'sheeton', h.x); } }); if (!m.sh) return; each(S, 'spl', (i, e) => { if (!m.sh) return; const p = spotP(S, e); if (hy(p[0] - h.x[0], p[2] - h.x[2]) < e.r && Math.abs(h.x[1] - p[1]) < 4) { m.sh = 0; say(S, 'sheetoff', h.x); } });
    if (m.sh && h.on < 0 && h.pound === 0 && !h.lau) { const v = V.dot(h.v, h.up); if (v < -2.6) h.v = V.add(h.v, V.mul(h.up, -2.6 - v)); }
  }
  const spotP = (S, e) => { const p = S.ep[e.i]; if (!e.mv) return p; const s = A.sinD(TAU * S.t / e.T + (e.o || 0)); return [p[0] + e.mv[0] * s, p[1], p[2] + e.mv[1] * s]; };
  // ---------- こだま ----------
  function echoStop(S, m) { const c = m.ec, e = S.L.ents[c.i], h = S.h; m.eg.push({ i: c.i, q: c.q, k: 0 }); while (m.eg.length > (e.ne || 1)) m.eg.shift(); m.ec = null; for (const g of m.eg) g.k = 0; const p = A.bodyAt(S, e.bi, [e.l[0], e.l[1], e.l[2] + 1.6]); say(S, 'echoback', h.x); air(h); h.x = p; h.v = [0, 0, 0]; say(S, 'echogo', p, m.eg.length); }
  const echoP = g => g.q[Math.min(g.q.length - 1, g.k >> 1)];
  function echoes(S, m) {
    const h = S.h; for (const g of m.eg) g.k++; if (m.ec) { const c = m.ec, e = S.L.ents[c.i]; if (c.f % 2 === 0) c.q.push(h.x.slice()); c.f++; if (c.f * A.DT >= e.T) echoStop(S, m); }
    each(S, 'epl', (i, e) => { const p = S.ep[i], on = x => hy(x[0] - p[0], x[2] - p[2]) < 1.35 && Math.abs(x[1] - p[1]) < 0.9; let k = h.on >= 0 && on(h.x) ? 1 : 0; for (const g of m.eg) if (g.q.length && on(echoP(g))) k = 1; if (k !== (m.ep[i] || 0)) { m.ep[i] = k; say(S, k ? 'plateon' : 'plateoff', p); } S.flag[e.fl] = k; });
    each(S, 'ecb', (i, e) => { if (!e.all || S.flag[e.fl]) return; if (e.all.every(q => S.flag[q])) win(S, e.fl, 'echook', h.x); });
  }
  // ---------- 行列 ----------
  const pathP = (e, s) => { const P = e.path, q = e.ps; s = V.clamp(s, 0, e.ls); let k = 0; while (k < q.length - 2 && s > q[k + 1]) k++; const f = (s - q[k]) / (q[k + 1] - q[k]); return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f, k]; };
  const marchS = (e, t) => { if (!e.stop) return e.v * t; const T = e.stop[0], g = T - e.stop[1], n = Math.floor(t / T), x = t - n * T; return e.v * (n * g + Math.min(x, g)); }; // stop：[ひとまわり, とまる びょう]
  const marching = (e, t) => !e.stop || t % e.stop[0] < e.stop[0] - e.stop[1];
  const slots = (e, t) => { const N = Math.floor(e.ls / e.gap) + 1, o = [], b = marchS(e, t); for (let k = 0; k < N * 1; k++) { const s = ((b + k * e.gap) % (N * e.gap) + N * e.gap) % (N * e.gap); o.push({ s, k, no: (((k % e.per) + e.per) % e.per) === 0 }); } return o; }; // per 人に 1つ、あいた 所
  const projS = (e, x, z) => { let b = 0, bd = 1e9; for (let k = 0; k < e.path.length - 1; k++) { const p = e.path[k], q = e.path[k + 1], dx = q[0] - p[0], dz = q[1] - p[1], l = hy(dx, dz), t = V.clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (l * l), 0, 1), d = hy(x - p[0] - dx * t, z - p[1] - dz * t); if (d < bd) { bd = d; b = e.ps[k] + l * t; } } return [b, bd]; };
  function parades(S, m) {
    const h = S.h; each(S, 'prd', (i, e) => { const q = m.pr[i] || (m.pr[i] = { t: 0 }); if (S.flag[e.fl] || h.lau) return; const [s, d] = projS(e, h.x[0], h.x[2]); if (d > 4 || Math.abs(h.x[1] - e.p[1]) > 5) { q.t = 0; return; } if (s >= e.ls - 0.6) { win(S, e.fl, 'paradeok', h.x); return; }
      const w = e.wt.some(z => s > z[0] && s < z[1]); let ok = 0; for (const z of slots(e, S.t)) if (z.no && Math.abs(z.s - s) < 1.55 && d < 1.5) ok = 1; q.w = w ? (ok ? 1 : 2) : 0; if (!w || ok) { q.t = Math.max(0, q.t - A.DT); return; } q.t += A.DT; if (q.t > 0.55) { q.t = 0; say(S, 'paradeno', h.x); air(h); h.v = [0, 0, 0]; h.x = e.back.slice(); say(S, 'paradein', h.x); } });
  }
  // ---------- かげふみ ----------
  const flyP = (S, e) => { const a = (e.a || 0) + e.w * S.t; return [e.p[0] + e.r * A.cosD(a), e.p[1] + 0.3 * A.sinD(S.t * 1.7), e.p[2] + (e.rz || e.r) * A.sinD(a)]; };
  function shadeP(S, i) { const e = S.L.ents[i], m = M(S), p = flyP(S, e), fy = e.fy; if (e.lamps) { const j = S.L.eidx[e.lamps[Math.max(0, m.sl) % e.lamps.length]], q = S.ep[j] || S.L.ents[j].p; const k = e.k2 || 0.55; return [p[0] + (p[0] - q[0]) * k, fy, p[2] + (p[2] - q[2]) * k]; } return [p[0], fy, p[2]]; }
  // ---------- おいかけっこ ----------
  const gateShut = (S, m, g) => { const i = S.L.eidx[g], e = S.L.ents[i]; return m.gt[i] == null ? !!e.shut : !!m.gt[i]; };
  function chase(S, m) {
    const D = A.DT, h = S.h; each(S, 'thg', (i, e) => {
      const N = e.nodes, q = m.th[i] || (m.th[i] = { n: e.at, to: -1, s: 0, x: N[e.at][0], z: N[e.at][1], c: 0, w: 0.4 }); if (S.flag[e.fl] || h.lau) return; const d = hy(h.x[0] - q.x, h.x[2] - q.z), same2 = Math.abs(h.x[1] - e.p[1]) < 4; if (d < 1.75 && same2) { win(S, e.fl, 'thiefgot', [q.x, e.p[1], q.z]); return; }
      if (q.to >= 0) { const a = N[q.n], b = N[q.to], l = hy(b[0] - a[0], b[1] - a[1]); q.s += (e.v || 8.6) * D; const f = Math.min(1, q.s / l); q.x = a[0] + (b[0] - a[0]) * f; q.z = a[1] + (b[1] - a[1]) * f; if (f >= 1) { q.n = q.to; q.to = -1; q.w = 0.35; } return; }
      q.w -= D; if (!same2 || d > (e.see || 7.5)) { q.c = 0; return; } if (q.w > 0) return; let b = -1, bs = -1e9; for (const g of e.edges) { const o = g[0] === q.n ? g[1] : g[1] === q.n ? g[0] : -1; if (o < 0 || (g[2] && gateShut(S, m, g[2]))) continue; const n = N[o], l = hy(n[0] - q.x, n[1] - q.z), ux = (n[0] - q.x) / l, uz = (n[1] - q.z) / l, to = (h.x[0] - q.x) * ux + (h.x[2] - q.z) * uz; if (to > 0.75 * d) continue; /* 人の 方へは にげない */ const s = hy(n[0] - h.x[0], n[1] - h.x[2]); if (s > bs) { bs = s; b = o; } }
      if (b >= 0) { q.to = b; q.s = 0; q.c = 0; say(S, 'thiefrun', [q.x, e.p[1], q.z]); } else if (!q.c) { q.c = 1; say(S, 'thiefstuck', [q.x, e.p[1], q.z]); }
    });
  }
  // ---------- やみの じょおう：あかりの はんたいがわに おちる かげ ----------
  const SD = 0.44;
  function queenShade(S) { const m = M(S), bo = S.boss; if (!bo || m.ql < 0 || bo.st === 'dead' || bo.st === 'gone') return null; const l = V.norm(S.L.ents[m.ql].l), d = V.norm(bo.d), ax = V.cross(l, d); if (V.len(ax) < 0.02) return null; return V.norm(V.rodr(d, V.norm(ax), SD)); }

  const dialOf = S => { const a = near1(S, 'dlk', 2.6); return a >= 0 ? S.L.ents[a].di : near1(S, 'dial', 4.2); }; // はなれた 岸の わからも まわせる
  // ---------- スピン ----------
  function spinStart(S) {
    const m = M(S), h = S.h, K = S.L.gm.k, E = S.L.ents;
    if (K.gho) { const j = near1(S, 'lmp', 2.5); if (j >= 0) { m.la[j] = lampOn(m, j, E[j]) ? 0 : 1; say(S, m.la[j] ? 'lampon' : 'lampoff', S.ep[j]); } else { let c = 0; each(S, 'gho', (i, e) => { const q = m.gh[i]; if (q && hy(q.x - h.x[0], q.z - h.x[2]) < 26 && Math.abs(e.p[1] - h.x[1]) < 6) c = 1; }); if (c) { m.ln = m.ln ? 0 : 1; say(S, m.ln ? 'lanternon' : 'lanternoff', h.x); } } }
    each(S, 'mbm', (i, e) => { const q = m.mb[i]; if (!q || S.flag[e.fl]) return; let b = -1, d = 2.6; e.mir.forEach((z, k) => { if (z[3]) return; const l = hy(e.p[0] + z[0] - h.x[0], e.p[2] + z[1] - h.x[2]); if (l < d && Math.abs(h.x[1] - e.p[1]) < 3) { d = l; b = k; } }); if (b >= 0) { q.o[b] = 1 - q.o[b]; say(S, 'mirror', [e.p[0] + e.mir[b][0], e.p[1], e.p[2] + e.mir[b][1]]); } });
    { const i = dialOf(S); if (i >= 0) { const q = m.dl[i], e = E[i]; q.n++; q.mv = 0.45; say(S, 'dialturn', S.ep[i], q.n % e.N); } }
    { let b = -1, d = 3.2; each(S, 'pic', (i, e) => { if (e.gos.length < 2) return; const l = dist(S, i); if (l < d) { d = l; b = i; } }); if (b >= 0) { m.pc[b] = ((m.pc[b] || 0) + 1) % E[b].gos.length; say(S, 'paintswap', S.ep[b]); } }
    if (m.cb >= 0) { const i = near1(S, 'grv', 2.8); if (i >= 0 && !S.flag[E[i].fl]) { const b = m.cb; m.cb = -1; m.bt = S.t + 0.6; if (same(E[b].pat, E[i].pat)) { m.bl[b] = i + 2; win(S, E[i].fl, 'bellok', S.ep[i]); } else { m.bl[b] = 0; say(S, 'bellno', S.ep[i]); } } }
    if (K.fpo) { const i = near1(S, 'fpo', 2.7); if (i >= 0) { const e = E[i], c = carried(m), g = E[e.gi]; if ((m.fp[e.gi] || 0) >= g.need) say(S, 'flybusy', S.ep[i]); else if (!c.length) say(S, 'flynone', S.ep[i]); else { m.fy[c[c.length - 1]] = 2 + e.gi; m.fp[e.gi] = (m.fp[e.gi] || 0) + 1; say(S, 'flygive', S.ep[i], g.need - m.fp[e.gi]); } } }
    if (K.ecb) { if (m.ec) { if (m.ec.f > 20) echoStop(S, m); } else { const i = near1(S, 'ecb', 2.6); if (i >= 0 && !(E[i].fl && S.flag[E[i].fl])) { m.ec = { i, q: [], f: 0 }; for (const g of m.eg) g.k = 0; say(S, 'echorec', S.ep[i]); } } }
    if (K.slp) { const i = near1(S, 'slp', 2.6); if (i >= 0) { const n = E[i].n2; if (m.sl !== n) { m.sl = n; say(S, 'lampon', S.ep[i]); } } }
    { const i = near1(S, 'gat', 2.9); if (i >= 0) { const v = m.gt[i] == null ? (E[i].shut ? 1 : 0) : m.gt[i]; m.gt[i] = v ? 0 : 1; say(S, m.gt[i] ? 'gateshut' : 'gateopen', S.ep[i]); } }
    if (K.qlp) { const i = near1(S, 'qlp', 2.7); if (i >= 0 && m.ql !== i) { m.ql = i; S.flag.lanternsql = 1; say(S, 'queenlamp', S.ep[i]); } }
  }
  // ---------- ドスン ----------
  function pound(S) {
    const m = M(S), h = S.h, E = S.L.ents;
    { const i = dialOf(S); if (i >= 0 && E[i].two) { const q = m.dl[i]; q.lo = 1 - q.lo; q.mv = 0.45; say(S, 'dialslide', S.ep[i], q.lo); } }
    { const i = near1(S, 'fpo', 2.7); if (i >= 0) { const e = E[i], g = e.gi; let n = 0; for (const k in m.fy) if (m.fy[k] === 2 + g) { m.fy[k] = 1; n++; } m.fp[g] = 0; if (n) say(S, 'flyback', S.ep[i], n); } }
    if (m.eg.length && !m.ec) { const i = near1(S, 'ecb', 2.6); if (i >= 0) { m.eg = []; say(S, 'echoclear', S.ep[i]); } }
    each(S, 'fgh', (i, e) => { if (m.fg[i]) return; const p = shadeP(S, i); if (hy(p[0] - h.x[0], p[2] - h.x[2]) > 1.75 || Math.abs(p[1] - h.x[1]) > 1.6) return; m.fg[i] = S.t + 0.01; const g = (S.L.gm.k.fgh || []).filter(j => E[j].fl === e.fl); say(S, 'shadestep', p); if (g.every(j => m.fg[j])) win(S, e.fl, 'shadeall', h.x); else say(S, 'shadeleft', p, g.filter(j => !m.fg[j]).length); });
    const bo = S.boss, q = S.L.gm.k.qlp && bo && queenShade(S); if (q && (bo.st === 'walk' || bo.st === 'aim' || bo.st === 'land')) { const b = S.xf[E[bo.i].bi], u = V.norm(V.sub(h.x, b.p)), a = A.acosD(V.clamp(V.dot(u, q), -1, 1)) * S.L.bodies[E[bo.i].bi].r; if (a < 2.5) { const n = bo.jb || 0; say(S, 'queenshade', h.x); A.jab(S, bo.d, 9); if ((bo.jb || 0) > n) { m.ql = -1; S.flag.lanternsql = 0; say(S, 'queenveil', h.x); } /* まだ ヴェールが のこって いる：あかりを けして にげる */ } }
  }

  // ---------- まいコマ ----------
  function step(S) {
    const m = M(S), h = S.h, K = S.L.gm.k, back = !!S.g.bk, lau = S.ev.some(q => q[0] === 'launch');
    if (back || lau) { if (m.cb >= 0) { m.bl[m.cb] = 0; m.cb = -1; } m.sh = 0; m.ec = null; if (lau) m.eg = []; if (back) for (const i in m.sb) { const e = S.L.ents[i]; m.sb[i] = { x: e.p[0], z: e.p[2], f: 0, a: 0, t: 0 }; } }
    if (K.gho) ghosts(S, m); if (K.pic) pictures(S, m); if (K.bel) bells(S, m); if (K.flp) lamps(S, m); if (K.ffy) fireflies(S, m); if (K.sht) sheets(S, m); if (K.ecb) echoes(S, m); if (K.prd) parades(S, m); if (K.thg) chase(S, m);
    if (K.qlp && S.boss && m.ql >= 0 && !S.flag.lanternsql) { m.ql = -1; } // ダメージを うけると じょおうが あかりを けす
  }
  function pos(S, i) {
    const e = S.L.ents[i], m = S.g.dk; if (e.k === 'gho') { const q = m && m.gh[i]; return q ? [q.x, e.p[1], q.z] : e.p; } if (e.k === 'sgh') { const q = m && m.sb[i]; return q ? [q.x, e.p[1], q.z] : e.p; }
    if (e.k === 'thg') { const q = m && m.th[i]; return q ? [q.x, e.p[1], q.z] : e.p; } if (e.k === 'fgh') return flyP(S, e);
    if (e.k === 'bel') { const s = m ? m.bl[i] || 0 : 0; if (s === 1) return V.add(S.h.x, V.mul(S.h.up, 1.6)); if (s > 1) return V.add(S.ep[s - 2] || e.p, [0, 1.5, 0]); return e.p; }
    const s = m ? m.fy[i] || 0 : 0, w = S.t * 1.5 + i * 1.9; if (s === 1) { const k = carried(m).indexOf(i); return V.add(S.h.x, V.add(V.mul(S.h.up, 1.2 + 0.2 * A.sinD(w * 2)), [A.cosD(w + k * 1.3) * 1.1, 0, A.sinD(w + k * 1.3) * 1.1])); } if (s > 1) { const q = S.ep[s - 2]; return q ? V.add(q, [0.4 * A.cosD(w), 1.2 + 0.2 * A.sinD(w * 1.3), 0.4 * A.sinD(w)]) : e.p; } return [e.p[0] + 0.7 * A.cosD(w), e.p[1] + 0.35 * A.sinD(w * 1.4), e.p[2] + 0.7 * A.sinD(w)];
  }
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, near1, trace, segD, lampOn, dialA, blink, same, seeR, carried, spotP, echoP, pathP, marchS, marching, slots, projS, flyP, shadeP, gateShut, queenShade, DX, DZ, SR, SD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyDusk = api;
})(typeof window !== 'undefined' ? window : globalThis);
