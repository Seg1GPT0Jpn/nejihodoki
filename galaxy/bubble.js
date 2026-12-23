// ぐるぐる星わたり：あわと 水の 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyBubble
// ---------------------------------------------------------------------------------
// テーマは「うく・しずむ・ながれる」。覚えている ことは S.g.b（M(S)）。どれにも 時間せいげんは ない。
//   bubb  あわの もと（ふれると 中に はいって ただよう）・thn とげの さんご（われる）・kid まいご（あわに 入る。1人ごとに あわが 大きくなる）・nst かえる 家・blow 風
//   well  つながった 水そう（いかだの 上で スピン：むいた 方の 水そうへ 水を 1だん おくる。ドスン：はじめに もどす）
//   raft  いかだ（スピンで むいた 方へ こぐ）・mail 手紙
//   swg   ふりこの 月（まん中を とおる ときに ドスンで 大きく、しゃがむと しずまる）
//   lamp  灯台の あかり・lwh あかりを うごかす 輪・clam 貝（ひかりで ひらき、かげで とじる）
//   tmn   しおの 月（ついてくる。ちかくの 水が もちあがる）・thk 月を かける かぎ
//   sea   もぐって とびだす 海（ドスンを おしている あいだ しずみ、はなすと うきあがる）
//   pier  つりざお（スピンで なげ、くいついたら もう いちど）
//   bott  びん（ドスンの なみで はこぶ）
//   soapd せっけん（空中で スピンすると 足もとに あわの 台。3つまで）
//   wavs  大波（岩の かげで やりすごす。砂の 山は くずれる。さいごは とびのって かえる）
//   fall  たきの すじ・prsl はっぱの かさ（立つと むいた 方へ ながれる）・bkt おけ
//   drn   うずの せん・hdl せんを あける 輪（ボス）
//   whale くじら（せなかの 右・左に よると まがる）・wsea うみ（絵。およげる ところは 場所の zone）
//   体（bodies）の mg：well / raft / swg / tide / foam / sand / whale
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const UP = [0, 1, 0], TAU = Math.PI * 2;
  const KIND = {}, MOVE = { kid: 1, bott: 1, bkt: 1, tmn: 1, lamp: 1, fall: 1 }, BK = { well: 1, raft: 1, swg: 1, tide: 1, foam: 1, sand: 1, whale: 1 }; 'bubb thn kid nst blow well raft mail swg lamp lwh clam tmn thk sea pier bott soapd wavs fall prsl bkt drn hdl whale wsea'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.b || (S.g.b = { bb: null, bc: 0, kd: {}, nx: 0, wl: {}, wa: {}, wc: 0, rf: {}, sw: {}, la: {}, cl: {}, tm: {}, hk: {}, wet: 0, lf: 0, rod: {}, bt: {}, sc: 0, fo: [null, null, null], fn: 0, sd: {}, wf: {}, wv: 0, sf: null, pr: 0, bk: {}, dr: {}, sp: 0, wh: {} });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const dist = (S, i) => (S.ep[i] ? V.len(V.sub(S.ep[i], S.h.x)) : 1e9), hy = (a, b) => V.len([a, 0, b]), hd = (p, q) => hy(p[0] - q[0], p[2] - q[2]);
  const near1 = (S, k, r) => { let b = -1, d = r; each(S, k, i => { const l = dist(S, i); if (l < d) { d = l; b = i; } }); return b; };
  const flat = (S, v) => V.sub(v, V.mul(S.h.up, V.dot(v, S.h.up)));
  const win = (S, fl, n, p) => { if (S.flag[fl]) return; S.flag[fl] = 1; S.cnt.coin += 2; say(S, n, p); };
  const air = h => { h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.pound = 0; };
  function scan(L, m) { for (const i of m.k.kid || []) { const e = L.ents[i]; e.ni = L.eidx[e.nst]; } }

  // ---------- 体の いち ----------
  const eOf = (S, b) => S.L.eidx[b.mg.e];
  const hidden = (S, b) => { const g = b.mg, m = S.g && S.g.b; if (g.k === 'foam') return !(m && m.fo[g.i]); if (g.k === 'sand') return !!(m && (m.sd[b.i] || 0) >= g.n); return false; };
  const swP = (e, th) => { const s = A.sinD(th) * e.L, c = A.cosD(th) * e.L; return [e.piv[0] + e.ax[0] * s, e.piv[1] - c, e.piv[2] + e.ax[2] * s]; };
  const whP = (e, q) => [e.c[0] + q.r * A.cosD(q.a), e.y + (q.y || 0), e.c[2] + q.r * A.sinD(q.a)];
  const tideY = (e, mx, x) => { const d = (x - mx) / e.w; return e.H * A.expD(-Math.min(20, d * d)); };
  function xf(S, b, f) {
    const g = b.mg, m = S.g && S.g.b; if (!m) return f; if (g.k === 'foam') { const q = m.fo[g.i]; return q ? { p: q.p, R: f.R } : f; } if (g.k === 'sand') return f; const i = eOf(S, b), e = S.L.ents[i];
    if (g.k === 'well') { const a = m.wa[i] || e.lv0; return { p: V.add(f.p, [0, a[g.c] * e.u, 0]), R: f.R }; }
    if (g.k === 'raft') { const q = m.rf[i]; return q ? { p: [q.x, f.p[1], q.z], R: f.R } : f; }
    if (g.k === 'swg') { const q = m.sw[i]; return { p: swP(e, q ? q.th : e.th0 || 0), R: f.R }; }
    if (g.k === 'whale') { const q = m.wh[i]; if (!q) return f; return { p: whP(e, q), R: V.axM(UP, -q.a) }; }
    const q = m.tm[i]; return { p: V.add(f.p, [0, tideY(e, q == null ? e.x0 : q, f.p[0]), 0]), R: f.R };
  }
  function values(S) {
    const m = M(S), D = A.DT, K = S.L.gm.k;
    for (const i of K.well || []) { const e = S.L.ents[i]; if (!m.wl[i]) { m.wl[i] = e.lv0.slice(); m.wa[i] = e.lv0.slice(); } const a = m.wa[i], l = m.wl[i], s = 1.7 * D; for (let c = 0; c < l.length; c++) { const d = l[c] - a[c]; a[c] = Math.abs(d) < s ? l[c] : a[c] + Math.sign(d) * s; } }
    for (const i of K.swg || []) { const e = S.L.ents[i]; let q = m.sw[i]; if (!q) q = m.sw[i] = { th: e.th0 || 0, w: 0 }; const on = S.h.on >= 0 && S.L.bodies[S.h.on].mg && S.L.bodies[S.h.on].mg.k === 'swg' && eOf(S, S.L.bodies[S.h.on]) === i; q.w += (-SWG / e.L * A.sinD(q.th) - q.w * (on && S.h.cr ? 1.5 : 0.008)) * D; q.th += q.w * D; }
    for (const i of K.raft || []) raftStep(S, m, i, S.L.ents[i]);
    for (const i of K.whale || []) whaleStep(S, m, i, S.L.ents[i]);
    for (const i of K.tmn || []) { const e = S.L.ents[i], h = S.h; if (m.tm[i] == null) m.tm[i] = e.x0; let t = m.tm[i]; if (e.auto) { m.tm[i] = (e.x0 + e.x1) / 2 + (e.x1 - e.x0) / 2 * A.sinD(S.t / e.auto * TAU); continue; } if (m.hk[i] != null) t = S.L.ents[m.hk[i]].hx; else if (h.x[0] > e.x0 - 7 && h.x[0] < e.x1 + 7 && Math.abs(h.x[2] - e.z) < 9 && !h.lau) t = V.clamp(h.x[0], e.x0, e.x1); const d = t - m.tm[i], s = e.v * (m.hk[i] != null ? 2.2 : 1) * D; m.tm[i] = Math.abs(d) < s ? t : m.tm[i] + Math.sign(d) * s; }
  }

  // ---------- あわに のる ----------
  const BR = 1.05, bubR = m => BR + 0.34 * (m.bb ? m.bb.kids.length : 0);
  function bubble(S, m, inp) {
    const h = S.h, D = A.DT; let b = m.bb; if (b && (h.lau || h.dead || S.g.bk)) { m.bb = null; b = null; if (h.pw && h.pw.k === 'bubble') h.pw = null; for (const i in m.kd) if (m.kd[i] === 1) m.kd[i] = 0; }
    if (!b) { if (m.bc > S.t || h.on < 0) return; each(S, 'bubb', (i, e) => { if (m.bb || dist(S, i) > 1.5) return; m.bb = { i, s: 1, v: [0, 0, 0], y: S.ep[i][1] + (e.alt || 1.6), kids: [], bk: h.x.slice() }; h.pw = { k: 'bubble', t: 600 }; say(S, 'bubin', S.ep[i]); }); if (!m.bb) return; b = m.bb; }
    if (b.s === 1 && !(h.pw && h.pw.k === 'bubble')) { for (const j of b.kids) m.kd[j] = 0; b.kids = []; b.s = 2; } if (b.s === 1) h.pw.t = 600; // あわは からだに つける 力の 1つ（なくなったら 岸へ もどる）
    air(h); h.nd = 1; h.scd = Math.max(h.scd, 0.1); h.spin = 0;
    if (b.s === 2) { const d = V.sub(b.bk, h.x), l = V.len(d); if (l < 0.6) { h.v = [0, 0, 0]; m.bb = null; m.bc = S.t + 0.9; h.nd = 0; return; } h.v = V.mul(d, Math.min(17, l / D) / l); h.inv = Math.max(h.inv, 0.3); return; }
    let w = [0, 0, 0]; each(S, 'blow', (i, e) => { if (Math.abs(h.x[0] - e.p[0]) < e.h[0] && Math.abs(h.x[2] - e.p[2]) < e.h[1]) w = V.add(w, e.a); });
    const t = V.add(V.mul([inp.d[0], 0, inp.d[2]], 6.4), w), d = V.sub(t, b.v), l = V.len(d), a = 8.5 * D; b.v = l < a ? t : V.add(b.v, V.mul(d, a / l)); h.v = [b.v[0], (b.y - h.x[1]) * 3 + A.K.G0 * D + 0.25 * A.sinD(S.t * 2.2), b.v[2]]; const r = bubR(m);
    let pop = -1; each(S, 'thn', (i, e) => { if (hd(S.ep[i], h.x) < r + (e.rad || 0.7)) pop = i; }); if (pop >= 0) { say(S, 'bubpop', h.x, b.kids.length); for (const j of b.kids) m.kd[j] = 0; b.kids = []; b.s = 2; h.pw = null; return; }
    each(S, 'kid', (i, e) => { if (m.kd[i] || hd(S.ep[i], h.x) > r + 0.9) return; m.kd[i] = 1; b.kids.push(i); say(S, 'kidin', S.ep[i], b.kids.length); });
    each(S, 'nst', (i, e) => { if (hd(S.ep[i], h.x) > (e.rad || 2.2)) return; const all = (S.L.gm.k.kid || []).filter(j => S.L.ents[j].nst === e.id), left = all.filter(j => m.kd[j] !== 1 && m.kd[j] !== 2).length; if (left) { if (m.nx < S.t) { m.nx = S.t + 1.4; say(S, 'nestno', S.ep[i], left); } return; } if (S.flag[e.fl]) return; for (const j of b.kids) m.kd[j] = 2; win(S, e.fl, 'nestok', S.ep[i]); m.bb = null; h.pw = null; m.bc = S.t + 0.5; h.v = V.mul(b.v, 0.4); h.nd = 0; });
  }

  // ---------- つながった 水そう ----------
  const wellC = (S, on) => { const b = on >= 0 ? S.L.bodies[on] : null; return b && b.mg && b.mg.k === 'well' ? { i: eOf(S, b), c: b.mg.c } : null; };
  function wellTo(S, q, fw) { const e = S.L.ents[q.i], a = e.cs[q.c]; let b = -1, bd = 0.62; e.adj.forEach(([p, r]) => { const o = p === q.c ? r : r === q.c ? p : -1; if (o < 0) return; const c = e.cs[o], d = V.norm([c[0] - a[0], 0, c[1] - a[1]]), k = V.dot(d, fw); if (k > bd) { bd = k; b = o; } }); return b; }

  // ---------- いかだ ----------
  const RR = 2.1;
  function raftStep(S, m, i, e) {
    const D = A.DT, h = S.h; let q = m.rf[i]; if (!q) q = m.rf[i] = { x: e.at[0], z: e.at[1], vx: 0, vz: 0, dk: 0 }; if (q.dk) return; const on = h.on >= 0 && S.L.bodies[h.on].id === e.body;
    if (!on && h.on >= 0 && hy(q.x - h.x[0], q.z - h.x[2]) > 5) { const d = [e.at[0] - q.x, e.at[1] - q.z], l = hy(d[0], d[1]); if (l > 0.3) { const s = Math.min(14, l / D) / l; q.x += d[0] * s * D; q.z += d[1] * s * D; q.vx = q.vz = 0; } return; } // のりおくれたら かえってくる
    const f = Math.max(0, 1 - 0.62 * D); q.vx *= f; q.vz *= f; for (const c of e.flow || []) if (Math.abs(q.x - c[0]) < c[2] && Math.abs(q.z - c[1]) < c[3]) { q.vx += c[4] * D; q.vz += c[5] * D; }
    q.x += q.vx * D; q.z += q.vz * D; const B = e.box; let hit = 0; if (q.x < B[0]) { q.x = B[0]; q.vx = Math.abs(q.vx) * 0.4; hit = 1; } if (q.x > B[1]) { q.x = B[1]; q.vx = -Math.abs(q.vx) * 0.4; hit = 1; } if (q.z < B[2]) { q.z = B[2]; q.vz = Math.abs(q.vz) * 0.4; hit = 1; } if (q.z > B[3]) { q.z = B[3]; q.vz = -Math.abs(q.vz) * 0.4; hit = 1; }
    for (const c of e.whl || []) { const dx = q.x - c[0], dz = q.z - c[1], l = hy(dx, dz); if (l < c[2] && l > 0.1) { const k = c[3] * (1.25 - l / c[2]); q.vx += (-dz / l * k - dx / l * 1.0) * D; q.vz += (dx / l * k - dz / l * 1.0) * D; } }
    for (const c of e.rk) { const dx = q.x - c[0], dz = q.z - c[1], l = hy(dx, dz), r = RR + c[2]; if (l >= r || l < 1e-6) continue; const n = [dx / l, dz / l], vn = q.vx * n[0] + q.vz * n[1]; q.x = c[0] + n[0] * r; q.z = c[1] + n[1] * r; if (vn < 0) { q.vx -= 1.45 * vn * n[0]; q.vz -= 1.45 * vn * n[1]; if (vn < -1.5) hit = 2; } }
    if (hit === 2 && on) say(S, 'raftbump', S.h.x); if (!on) return;
    const all = (S.L.gm.k.mail || []).filter(j => S.L.ents[j].grp === e.id); for (const j of all) if (!S.e[j] && S.ep[j] && hy(q.x - S.ep[j][0], q.z - S.ep[j][2]) < 3) { S.e[j] = 1; say(S, 'mailget', S.ep[j], all.filter(z => S.e[z]).length); }
    if (hy(q.x - e.dock[0], q.z - e.dock[1]) < 1.8) { const left = all.filter(j => !S.e[j]).length; if (left) { if (m.nx < S.t) { m.nx = S.t + 1.6; say(S, 'mailno', h.x, left); } } else { q.dk = 1; win(S, e.fl, 'mailok', h.x); } }
  }

  // ---------- くじら：せなかの 外がわに よると 外へ、内がわに よると 内へ まがる ----------
  function whaleStep(S, m, i, e) {
    const D = A.DT, h = S.h; let q = m.wh[i]; if (!q) q = m.wh[i] = { a: e.a0, r: e.R0, s: 0, vr: 0, y: 0, b: 0 }; const on = h.on >= 0 && S.L.bodies[h.on].mg && S.L.bodies[h.on].mg.k === 'whale', all = (S.L.gm.k.mail || []).filter(j => S.L.ents[j].grp === e.id), left = all.filter(j => !S.e[j]).length, dk = A.sinD(q.a - e.a0), home = A.cosD(q.a - e.a0) > 0.9 && Math.abs(dk) < 0.06;
    if (!on && h.on >= 0 && !home) { q.a = e.a0; q.r = e.R0; q.s = q.vr = 0; return; } if (S.flag[e.fl] || (!on && h.on >= 0)) { q.s *= 0.94; if (S.flag[e.fl]) { if (q.a - e.a0 > Math.PI) q.a -= TAU; const s = 5 / q.r * D; q.a = Math.abs(e.a0 - q.a) < s ? e.a0 : q.a + Math.sign(e.a0 - q.a) * s; q.r += (e.R0 - q.r) * 0.03; q.s = q.vr = 0; } return; }
    if (q.b > 0) q.b -= D; const v = q.b > 0 ? -2.2 : on || h.on < 0 && q.s > 1 ? e.v : 0; q.s += V.clamp(v - q.s, -7 * D, 7 * D); let w = 0; if (on) { const d = [h.x[0] - e.c[0], h.x[2] - e.c[2]]; w = V.clamp((hy(d[0], d[1]) - q.r) * 3.2, -5, 5); if (Math.abs(w) < 0.8) w = 0; } q.vr += V.clamp(w - q.vr, -9 * D, 9 * D); q.r = V.clamp(q.r + q.vr * D, e.r0, e.r1); q.a += q.s / q.r * D; if (q.a - e.a0 > TAU) q.a -= TAU; q.y = 0.12 * A.sinD(S.t * 2.1);
    const p = whP(e, q); if (!(q.b > 0)) for (const c of e.rk) { const x = e.c[0] + c[1] * A.cosD(c[0] * Math.PI / 180), z = e.c[2] + c[1] * A.sinD(c[0] * Math.PI / 180); if (hy(p[0] - x, p[2] - z) < c[2] + 2.5 && ((c[0] * Math.PI / 180 - q.a) % TAU + TAU) % TAU < 1) { q.b = 1.1; q.s = -2.2; say(S, 'whalebump', p); break; } }
    if (!on) return; for (const j of all) if (!S.e[j] && S.ep[j] && hy(p[0] - S.ep[j][0], p[2] - S.ep[j][2]) < 3.0) { S.e[j] = 1; say(S, 'mailget', S.ep[j], all.length - left + 1); } if (left) { const k = Math.floor(q.a / TAU * 6); if (k === 5 && q.k6 !== S.f && !q.t6) { q.t6 = 1; say(S, 'mailno', p, left); } if (k < 5) q.t6 = 0; } else if (home || (q.a % TAU) > TAU - 0.5) win(S, e.fl, 'mailok', p);
  }

  // ---------- ふりこの 月 ----------
  const SWG = 13; const swE = (e, q) => q.w * q.w / 2 + SWG / e.L * (1 - A.cosD(q.th));

  // ---------- 灯台と 貝 ----------
  const lampP = (S, e, i) => { const q = S.g && S.g.b && S.g.b.la[i]; return q || e.ps[0]; };
  const fishP = (e, f, t) => { const a = t / f.T * TAU + (f.ph || 0); return [e.c[0] + f.R * A.cosD(a), e.c[1] + f.R * A.sinD(a)]; };
  // 0 ひかり / 1 岩や 魚の かげ / 2 じぶんの かげ
  function dark(S, e, L0, c) {
    const d = [c[0] - L0[0], c[2] - L0[1]], l = hy(d[0], d[1]), n = [d[0] / l, d[1] / l]; for (const r of e.rk || []) { const x = r[0] - L0[0], z = r[1] - L0[1], k = x * n[0] + z * n[1]; if (k > 0 && k < l && Math.abs(x * n[1] - z * n[0]) < r[2]) return 1; } for (const f of e.fish || []) { const p = fishP(e, f, S.t); if (hy(p[0] - c[0], p[1] - c[2]) < f.r) return 1; }
    const h = S.h, x = h.x[0] - L0[0], z = h.x[2] - L0[1], hl = hy(x, z), k = x * n[0] + z * n[1]; if (l > hl && l < hl + 4.6 + h.air * 6 && k > 0 && Math.abs(x * n[1] - z * n[0]) < 0.95 && Math.abs(h.x[1] - c[1]) < 5) return 2; return 0;
  }
  function clams(S, m) {
    const D = A.DT, h = S.h; each(S, 'lamp', (i, e) => { if (!m.la[i]) { m.la[i] = e.ps[0].slice(); m.la[i].k = 0; } const q = m.la[i], t = e.ps[q.k], d = [t[0] - q[0], t[1] - q[1]], l = hy(d[0], d[1]), s = 6 * D; if (l < s) { q[0] = t[0]; q[1] = t[1]; } else { q[0] += d[0] / l * s; q[1] += d[1] / l * s; }
      each(S, 'clam', (j, c) => { if (c.lamp !== e.id || S.flag[c.fl]) return; const o = m.cl[j] || (m.cl[j] = { o: 0, d: 0 }); const k = dark(S, e, q, S.ep[j]); if (k && !o.d && o.o > 0.5 && dist(S, j) < 9) say(S, k === 2 ? 'clamme' : 'clamshut', S.ep[j]); o.d = k; o.o = V.clamp(o.o + (k ? -4.5 : 0.75) * D, 0, 1); }); });
  }

  // ---------- もぐって とびだす ----------
  function dive(S, m, inp) {
    const h = S.h, D = A.DT; let e = null; each(S, 'sea', (i, q) => { if (Math.abs(h.x[0] - q.p[0]) < q.h[0] && Math.abs(h.x[2] - q.p[2]) < q.h[1]) e = q; }); const inn = e && h.x[1] < e.top && h.x[1] > e.top - e.dp - 1.2; h.nd = inn ? 1 : 0;
    if (!inn) { if (m.wet) { m.wet = 0; if (V.dot(h.v, h.up) > 4) { m.lf = 1; say(S, 'leap', h.x, Math.round(h.v[1])); } } if (h.on >= 0 || h.lau || h.dead) m.lf = 0; if (m.lf && e) { const t = V.mul([inp.d[0], 0, inp.d[2]], 9.6), v = [h.v[0], 0, h.v[2]], d = V.sub(t, v), l = V.len(d), a = 14 * D, n = l < a ? t : V.add(v, V.mul(d, a / l)); h.v = [n[0], h.v[1], n[2]]; h.fa = 0; } return; }
    if (!m.wet) { m.wet = 1; say(S, 'splash', h.x); if (h.pound === 1) h.v = V.add(h.v, [0, 7, 0]); } const dep = e.top - h.x[1], P = !!(inp.bt & 4), vy0 = h.v[1]; let vy = vy0; const g = A.K.G0 * D; h.pound = 0; h.fa = 0; h.on = -1; h.cy = 0; h.tj = h.jk = h.ta = h.cr = 0;
    if (P) vy = Math.max(-11.5, vy + g - 46 * D); else if (dep < 0.75 && vy < 5) { vy = V.clamp((dep - 0.35) * 5, -2, 3); if (h.jb > 0) { vy = 9.4; h.jb = 0; say(S, 'swim', h.x); } } else vy = Math.min(20, vy + g + 38 * D); if (vy < -11.5) vy += 60 * D;
    const t = V.mul([inp.d[0], 0, inp.d[2]], 9.6), v = [h.v[0], 0, h.v[2]], d = V.sub(t, v), l = V.len(d), a = 26 * D, n = l < a ? t : V.add(v, V.mul(d, a / l)); h.v = [n[0], vy, n[2]];
  }

  // すこし ずれて いても、ねらった ものの 方へ（スマホでも あわせやすいように）
  const aim = (h, d, c) => { const f = V.norm([h.fw[0], 0, h.fw[2]]), n = V.norm([d[0], 0, d[2]]); return V.dot(f, n) > c ? n : f; };
  // ---------- つり ----------
  const fishA = (e, r, t) => { const q = e.sp[r], a = t / q.T * TAU + (q.ph || 0); return [q.c[0] + q.rx * A.cosD(a), e.wy, q.c[1] + q.rz * A.sinD(a)]; };
  function rods(S, m) {
    const D = A.DT, h = S.h; each(S, 'pier', (i, e) => { const q = m.rod[i] || (m.rod[i] = { n: 0, c: null, ft: 0, b: 0 }); if (S.flag[e.fl]) return; if (!(q.b > 0)) q.ft += D; if (q.c && (dist(S, i) > 5.5 || h.lau)) { q.c = null; q.b = 0; } if (!q.c) { q.b = 0; return; } q.c.t += D;
      if (q.b > 0) { q.b -= D; if (q.b <= 0) { q.c = null; q.b = 0; say(S, 'fishoff', h.x); } return; } if (q.c.t < 0.5) return; const f = fishA(e, q.n, q.ft); if (hd(f, q.c.p) < 1.7) { q.b = 1.9; say(S, 'fishbite', q.c.p); } });
  }

  // ---------- なみで はこぶ びん ----------
  function ripple(S, m, r, k) {
    const h = S.h; each(S, 'bott', (i, e) => { const q = m.bt[i]; if (!q || S.flag[e.fl] || h.lp !== e.bi) return; const c = S.xf[e.bi].p, x = q.x + c[0] - h.x[0], z = q.z + c[2] - h.x[2], l = hy(x, z); if (l > r || l < 1e-4) return; const v = k * (1 - 0.75 * l / r); q.vx += x / l * v; q.vz += z / l * v; m.wv = 0; q.hit = 1; });
  }
  function bottles(S, m) {
    const D = A.DT; each(S, 'bott', (i, e) => { const q = m.bt[i] || (m.bt[i] = { x: e.l[0], z: e.l[2], vx: 0, vz: 0 }); if (S.flag[e.fl]) return; const f = Math.max(0, 1 - 1.15 * D); q.vx *= f; q.vz *= f; for (const w of e.flow || []) if (hy(q.x - w[0], q.z - w[1]) < w[2]) { q.vx += w[3] * D; q.vz += w[4] * D; } q.x += q.vx * D; q.z += q.vz * D;
      const l = hy(q.x, q.z); if (l > e.R) { const n = [q.x / l, q.z / l], vn = q.vx * n[0] + q.vz * n[1]; q.x = n[0] * e.R; q.z = n[1] * e.R; if (vn > 0) { q.vx -= 1.5 * vn * n[0]; q.vz -= 1.5 * vn * n[1]; } } for (const c of e.rk || []) { const dx = q.x - c[0], dz = q.z - c[1], k = hy(dx, dz), r = c[2] + 0.5; if (k >= r || k < 1e-6) continue; const n = [dx / k, dz / k], vn = q.vx * n[0] + q.vz * n[1]; q.x = c[0] + n[0] * r; q.z = c[1] + n[1] * r; if (vn < 0) { q.vx -= 1.5 * vn * n[0]; q.vz -= 1.5 * vn * n[1]; } }
      if (hy(q.x - e.gl[0], q.z - e.gl[1]) < 1.6) win(S, e.fl, 'bottok', S.ep[i]); });
  }

  // ---------- 大波 ----------
  const waveX = (e, t) => e.x0 - e.v * (((t + (e.ph || 0)) % e.T + e.T) % e.T);
  function waves(S, m) {
    const h = S.h, D = A.DT; each(S, 'wavs', (i, e) => { if (h.x[0] > e.x0 + 14 || Math.abs(h.x[2] - e.z) > 40) return; const w = waveX(e, S.t), pw = waveX(e, S.t - D), f = m.sf;
      if (f && f.i === i) { if (h.lau || h.dead) { m.sf = null; return; } air(h); h.nd = 1; if (h.x[0] <= e.x1 + 0.5) { m.sf = null; h.nd = 0; h.v = [-4.5, 14.5, 0]; say(S, 'waveup', h.x); return; } const wx = Math.max(w, e.x1 - 1); h.v = [(wx - 0.6 - h.x[0]) * 8 - (w > e.x1 ? e.v : 0), (e.y + e.hgt + 0.7 - h.x[1]) * 8 + A.K.G0 * D, V.clamp((e.z - h.x[2]) * 0.8, -2, 2)]; return; }
      if (pw < w) { for (const b of S.L.bodies) if (b.mg && b.mg.k === 'sand' && S.bOn[b.i] && m.sd[b.i] >= b.mg.n) { m.sd[b.i]++; if (m.sd[b.i] > b.mg.n + 2) m.sd[b.i] = 0; } return; } // くずれた 砂の 山は 2つ あとの なみで もどる
      for (const b of S.L.bodies) if (b.mg && b.mg.k === 'sand' && S.bOn[b.i] && !((m.sd[b.i] || 0) >= b.mg.n) && pw > b.p[0] && w <= b.p[0]) { m.sd[b.i] = (m.sd[b.i] || 0) + 1; say(S, m.sd[b.i] >= b.mg.n ? 'sandoff' : 'sandhit', S.xf[b.i].p); }
      if (!(pw > h.x[0] && w <= h.x[0]) || w < e.x1 || Math.abs(h.x[2] - e.z) > e.hz || h.lau || h.dead) return; const y = h.x[1] - e.y; if (y > e.hgt + 0.8 || y < -1) return;
      if (e.ride && S.flag[e.ride] && h.on < 0 && y > 1.1) { m.sf = { i }; h.inv = Math.max(h.inv, 0.4); say(S, 'wavesurf', h.x); return; }
      const safe = e.rk.some(r => { const x = r[0] - h.x[0]; return x > 0 && x < 3.6 && Math.abs(h.x[2] - r[1]) < r[2] && !(r[3] != null && (m.sd[S.L.idx[r[3]]] || 0) > S.L.bodies[S.L.idx[r[3]]].mg.n); }); if (safe) { say(S, 'wavesafe', h.x); return; }
      m.wt = 0.75; air(h); h.x = V.add(h.x, [0, 0.1, 0]); h.v = [-11, 5.5, 0]; say(S, 'wavehit', h.x); });
    if (m.wt > 0) { m.wt -= D; h.v = [-11, h.v[1], h.v[2] * 0.9]; h.nd = 1; if (m.wt <= 0) h.nd = 0; }
  }

  // ---------- はっぱの かさ ----------
  const RT = 3.6, fallP = (S, i) => S.ep[i];
  function rain(S, m) {
    const h = S.h, D = A.DT; each(S, 'prsl', (i, e) => { if (!m.pr && dist(S, i) < 1.5) { m.pr = 1; say(S, 'parasol', S.ep[i]); } }); m.sp = null;
    each(S, 'fall', (i, e) => { const p = fallP(S, i); if (!p || hd(p, h.x) > 1.5 || h.x[1] > p[1] + (e.hi || 9) || h.x[1] < p[1] - 1.5) return; if (!m.pr) { if (m.nx < S.t) { m.nx = S.t + 2; say(S, 'soaked', h.x); } return; } let u = V.norm([h.fw[0], 0, h.fw[2]]); each(S, 'bkt', j => { const d = V.sub(S.ep[j], p); if (V.len([d[0], 0, d[2]]) < RT + 1.3) u = aim(h, d, 0.88); }); const t = V.add(p, V.mul(u, RT)); m.sp = t; m.si = i; });
    each(S, 'bkt', (i, e) => { if (S.flag[e.fl]) return; const q = m.bk[i] || 0; if (m.sp && hd(m.sp, S.ep[i]) < 1.3 && Math.abs(m.sp[1] - S.ep[i][1]) < 4) { if (q === 0) say(S, 'bktin', S.ep[i]); m.bk[i] = q + D / (e.need || 2); if (m.bk[i] >= 1) win(S, e.fl, 'bktfull', S.ep[i]); } });
  }

  // ---------- うずしおおう：せんに 引きこむ ----------
  const DR = 5.2;
  function drains(S, m) {
    const bo = S.boss, D = A.DT; if (!bo || !(S.L.gm.k.drn || []).length) return; const e = S.L.ents[bo.i], R = S.L.bodies[e.bi].r; each(S, 'drn', (i, q) => { if (!(m.dr[i] > S.t)) return; if (bo.st === 'stun' || bo.st === 'hurt' || bo.st === 'dead' || bo.st === 'gone' || bo.st === 'jump' || bo.st === 'aim' || bo.st === 'charge') return; const n = V.norm(q.l), b = V.norm(bo.d), a = A.acosD(V.clamp(V.dot(n, b), -1, 1)); if (a * R > DR) return; const s = 1.5 * D; bo.t = Math.max(bo.t, 0.4); bo.ring = -1; if (bo.st !== 'walk') bo.st = 'walk';
      if (a > s + 0.02) { bo.d = V.norm(V.add(V.mul(b, A.cosD(s)), V.mul(V.norm(V.sub(n, V.mul(b, V.dot(n, b)))), A.sinD(s)))); m.pull = S.t; return; } m.dr[i] = 0; m.dc = m.dc || {}; m.dc[i] = S.t + 3; say(S, 'drainin', S.ep[i]); A.jab(S, bo.d, 9); if (bo.st !== 'stun') { bo.rb = 1.3; } });
  }

  // ---------- スピン ----------
  function spinStart(S) {
    const m = M(S), h = S.h, K = S.L.gm.k; if (m.bb) return;
    if (K.well) { const q = wellC(S, h.on); if (q && m.wc <= S.t) { const e = S.L.ents[q.i], l = m.wl[q.i], o = wellTo(S, q, h.fw); if (o >= 0) { m.wc = S.t + 0.35; if (l[q.c] > 0 && l[o] < e.mx) { l[q.c]--; l[o]++; say(S, 'pump', h.x, l[o]); } else say(S, 'pumpno', h.x); } } }
    if (K.raft && h.on >= 0) { const b = S.L.bodies[h.on]; if (b.mg && b.mg.k === 'raft') { const q = m.rf[eOf(S, b)]; if (q && !q.dk) { q.vx += h.fw[0] * 5.6; q.vz += h.fw[2] * 5.6; const l = hy(q.vx, q.vz); if (l > 8.5) { q.vx *= 8.5 / l; q.vz *= 8.5 / l; } say(S, 'paddle', h.x); } } }
    if (K.lwh) { const i = near1(S, 'lwh', 2.4); if (i >= 0) { const e = S.L.ents[S.L.eidx[S.L.ents[i].lamp]], q = m.la[S.L.eidx[S.L.ents[i].lamp]]; if (q) { q.k = (q.k + 1) % e.ps.length; say(S, 'lampgo', S.ep[i]); } } }
    if (K.clam) { const i = near1(S, 'clam', 2.6); if (i >= 0) { const e = S.L.ents[i], q = m.cl[i]; if (!S.flag[e.fl]) { if (q && q.o > 0.8) win(S, e.fl, 'pearl', S.ep[i]); else say(S, 'clamno', S.ep[i]); } } }
    if (K.thk) { const i = near1(S, 'thk', 2.5); if (i >= 0) { const e = S.L.ents[i], t = S.L.eidx[e.tmn]; if (m.hk[t] === i) { m.hk[t] = null; say(S, 'moonoff', S.ep[i]); } else { m.hk[t] = i; say(S, 'moonon', S.ep[i]); } } }
    if (K.pier) { const i = near1(S, 'pier', 3.2); if (i >= 0 && !S.flag[S.L.ents[i].fl]) { const e = S.L.ents[i], q = m.rod[i]; if (q) { if (!q.c) { const p = V.add(h.x, V.mul(V.norm([h.fw[0], 0, h.fw[2]]), e.R)); q.c = { p: [p[0], e.wy, p[2]], t: 0 }; say(S, 'castrod', h.x); } else if (q.b > 0) { q.c = null; q.b = 0; q.n++; q.ft = 0; if (q.n >= e.sp.length) win(S, e.fl, 'fishgot', h.x); else say(S, 'fishrun', h.x, q.n); } else { q.c = null; say(S, 'fishno', h.x); } } } }
    if (K.bott) ripple(S, m, 5, 2.6);
    if (K.soapd && h.on < 0 && !h.lau) { if (m.sc > 0) { m.sc--; const k = m.fn % 3; m.fn++; m.fo[k] = { p: V.sub(h.x, V.mul(h.up, 1.02)), t: S.t }; h.v = V.add(flat(S, h.v), V.mul(h.up, -1)); h.as = 0; say(S, 'foam', m.fo[k].p, m.sc); } else if (m.soap) say(S, 'nosoap', h.x); }
    if (K.hdl) { const i = near1(S, 'hdl', 2.6); if (i >= 0) { const j = S.L.eidx[S.L.ents[i].drn]; if (((m.dc || {})[j] || 0) > S.t) say(S, 'drainwait', S.ep[i]); else { m.dr[j] = S.t + 3.4; say(S, 'drainon', S.ep[j]); } } }
  }
  // ---------- ドスン ----------
  function pound(S) {
    const m = M(S), h = S.h, K = S.L.gm.k, b = h.lp >= 0 ? S.L.bodies[h.lp] : null;
    if (K.swg && b && b.mg && b.mg.k === 'swg') { const i = eOf(S, b), e = S.L.ents[i], q = m.sw[i], am = Math.max(0.12, A.acosD(V.clamp(1 - swE(e, q) * e.L / SWG, -1, 1))), c = Math.max(0, 1 - q.th * q.th / am / am); if (c < 0.35 && am > 0.2) { say(S, 'swbad', h.x); return; } q.w += (q.w > 1e-3 || q.w > -1e-3 && V.dot(h.fw, e.ax) > 0 ? 1 : -1) * 0.4 * c; const E = swE(e, q), mx = SWG / e.L * (1 - A.cosD(e.mx || 1.15)); if (E > mx) q.w *= Math.sqrt(Math.max(0, (mx - SWG / e.L * (1 - A.cosD(q.th))) / (E - SWG / e.L * (1 - A.cosD(q.th))))); say(S, 'swgo', h.x, Math.round(am * 100)); }
    if (K.well) { const q = wellC(S, h.lp); if (q) { const e = S.L.ents[q.i], l = m.wl[q.i]; if (l.some((v, c) => v !== e.lv0[c])) { m.wl[q.i] = e.lv0.slice(); say(S, 'wellback', h.x); } } } // ドスンで この いたの 水を はじめに もどす（いきどまりを のこさない）
    if (K.bott) { ripple(S, m, 10, 8.4); if ((K.bott || []).some(i => S.L.ents[i].bi === h.lp)) say(S, 'ripple', h.x); }
  }

  // ---------- まいコマ ----------
  function step(S, mag, inp) {
    const m = M(S), h = S.h, K = S.L.gm.k, back = !!S.g.bk, lau = S.ev.some(q => q[0] === 'launch');
    if (back || lau) { m.pr = 0; m.sc = 0; m.soap = 0; m.fo = [null, null, null]; m.sf = null; m.wt = 0; m.lf = 0; h.nd = 0; if (back) { for (const i of K.well || []) if (!(K.well && S.flag['ok' + i])) m.wl[i] = S.L.ents[i].lv0.slice(); for (const i in m.rf) if (!m.rf[i].dk) { const e = S.L.ents[i]; m.rf[i] = { x: e.at[0], z: e.at[1], vx: 0, vz: 0, dk: 0 }; } for (const i in m.hk) m.hk[i] = null; } }
    if (K.bubb) bubble(S, m, inp);
    if (K.mail) each(S, 'mail', (i, e) => { if (!e.fl || dist(S, i) > 1.7) return; S.e[i] = 1; win(S, e.fl, 'mailget', S.ep[i]); });
    if (K.lamp) clams(S, m);
    if (K.sea) dive(S, m, inp);
    if (K.pier) rods(S, m);
    if (K.bott) bottles(S, m);
    if (K.soapd) each(S, 'soapd', (i, e) => { if (dist(S, i) > 1.7 || m.sc >= (e.cnt || 3)) return; m.sc = e.cnt || 3; m.soap = 1; say(S, 'soapget', S.ep[i], m.sc); });
    if (K.wavs) waves(S, m);
    if (K.fall) rain(S, m);
    if (K.drn) drains(S, m);
  }
  function pos(S, i) {
    const e = S.L.ents[i], m = S.g.b; if (e.k === 'lamp') { const q = lampP(S, e, i); return [q[0], e.y, q[1]]; }
    if (e.k === 'kid') { const k = m ? m.kd[i] || 0 : 0; if (k === 1 && m.bb) { const n = m.bb.kids.indexOf(i), a = S.t * 1.3 + n * 2.1; return V.add(S.h.x, [0.75 * A.cosD(a), 0.25 + 0.2 * A.sinD(a * 1.7), 0.75 * A.sinD(a)]); } if (k === 2) { const n = S.ep[e.ni]; return n ? V.add(n, [A.cosD(e.sl * 2.1) * 1.1, 0.2, A.sinD(e.sl * 2.1) * 1.1]) : null; } return null; }
    if (e.k === 'fall') return e.sway ? V.add(e.p, V.mul(e.sway.d, A.sinD(S.t / e.sway.T * TAU))) : e.p;
    if (e.k === 'bott') { const q = m && m.bt[i]; return q ? V.add(S.xf[e.bi].p, [q.x, e.l[1], q.z]) : null; }
    if (e.k === 'bkt') { if (!e.orb || !e.orb.T) return null; const a = (m && S.flag[e.fl] ? m['bf' + i] || (m['bf' + i] = S.t) : S.t) / e.orb.T * TAU, c = e.orb.c; return [c[0] + e.orb.R * A.cosD(a), c[1], c[2] + e.orb.R * A.sinD(a)]; }
    const x = m && m.tm[i] != null ? m.tm[i] : e.x0; return [x, e.y + 9.5, e.z];
  }
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, near1, wellC, wellTo, swP, swE, SWG, dark, lampP, fishP, fishA, waveX, tideY, bubR, RT, RR, DR, whP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyBubble = api;
})(typeof window !== 'undefined' ? window : globalThis);
