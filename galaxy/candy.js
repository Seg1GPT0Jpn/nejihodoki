// ぐるぐる星わたり：おかしの 場所の しかけ（純粋。gimmicks.js から よばれる）。window.GalaxyCandy
// ---------------------------------------------------------------------------------
// テーマは「やわらかい もの」：はねる・ぬける・くっつく・のびる・とける・まざる。覚えている ことは S.g.c（M(S)）。どれにも 時間せいげんは ない。
//   jd    ゼリーの たいこ（ちょうど 着地の ときに ジャンプで、はずみが 1つ ふえる。3つまで）と cherry さくらんぼ
//   trace 点線（じゅんに ひとまわり なぞると、中の クッキーが ふくらむ）
//   fluff わたあめ（くっついて おもく なる）・rinse ふんすい（きれいに 落とす）・pan はかり
//   pull  ガムの くい（くっついて ひっぱり、スピンで とぶ）
//   tank  チョコの なべ と hard かたい チョコ（ほのおスピンで とかす。とかした ほうへ 流れる）
//   stove かまど・emb 火だね・lock アメの かぎ（火は 3つまで。とかすと 橋が たおれる）
//   mal   マシュマロ（ほのおスピンで 1だんずつ ふくらむ。4つめで こげて しぼむ）・seal と cup プリンの カップ
//   deco と sample（お手本と 同じ かざり）・syr シロップ（まざると 色が かわる。同じ 色の 石だけに のれる）
//   sugar アリの さとう道・drw ひきだし・cake 切り分ける ケーキ・nib つまみぐいの ルミ と jar クッキーの びん・bank はずむ カーブ
//   体（bodies）の mg：mal ふくらむ / col 色の 石
// この ファイルが ないと gimmicks.js は 読みこみの とちゅうで とまる。
(function (root) {
  'use strict';
  let A = null, V = null; const UP = [0, 1, 0], TAU = Math.PI * 2;
  const KIND = {}, MOVE = { mal: 1, nib: 1 }, BK = { mal: 1, col: 1 }; 'jd cherry trace fluff rinse pan pull tank hard stove emb lock mal seal cup deco sample syr sugar drw cake nib jar bank jelk'.split(' ').forEach(k => { KIND[k] = 1; });
  const use = a => { A = a; V = a.vec; };
  const M = S => S.g.c || (S.g.c = { jl: -1, jt: -9, jb: -1, tr: {}, w: 0, fu: {}, pn: {}, pl: null, pc: 0, fly: null, ml: {}, fw: null, vo: {}, fm: 0, em: {}, mw: {}, dc: {}, co: 0, su: null, dw: {}, cu: {}, ck: 0, nb: {}, bs: 0, bn: 0, bt: -9, bl: -1, ap: 0, cd: 0, os: -1 });
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && S.act.indexOf(i) >= 0 && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const dist = (S, i) => (S.ep[i] ? V.len(V.sub(S.ep[i], S.h.x)) : 1e9), hy = (a, b) => V.len([a, 0, b]);
  const loc = (S, b, p) => V.mtv(S.xf[b].R, V.sub(p, S.xf[b].p));
  const near1 = (S, k, r) => { let b = -1, d = r; each(S, k, i => { const l = dist(S, i); if (l < d) { d = l; b = i; } }); return b; };
  const done = (S, fl) => { if (!S.flag[fl]) { S.flag[fl] = 1; say(S, 'ready', S.h.x); } };
  const hot = S => !!(S.h.pw && S.h.pw.k === 'fire');

  function scan(L, m) {
    m.cd = 1; for (const i of m.k.tank || []) { const e = L.ents[i]; e.hi = {}; for (const n in e.E) for (const q of e.E[n]) if (q[0]) e.hi[q[0]] = L.eidx[q[0]]; }
    for (const i of m.k.mal || []) L.ents[i].mb = L.ents[i].bi;
  }

  // ---------- 体の いち ----------
  const hidden = (S, b) => { const g = b.mg, m = S.g && S.g.c; return g.k === 'col' && !(m && m.co === g.c); };
  function xf(S, b, f) { const g = b.mg, m = S.g && S.g.c; if (g.k !== 'mal') return f; const q = m && m.mw[S.L.eidx[g.e]]; return q ? { p: V.add(f.p, V.mul(g.n || UP, g.u * q.a)), R: f.R } : f; }
  function values(S) {
    const m = M(S), D = A.DT;
    for (const i of S.L.gm.k.mal || []) if (!m.mw[i]) { const k = S.L.ents[i].l0 || 0; m.mw[i] = { l: k, a: k, bt: 0 }; }
    for (const i in m.mw) { const q = m.mw[i], d = q.l - q.a; q.a = Math.abs(d) < 3.2 * D ? q.l : q.a + Math.sign(d) * 3.2 * D; if (q.bt > 0) { q.bt -= D; if (q.bt <= 0) { q.bt = 0; q.l = 0; } } }
  }

  // ---------- ゼリーの たいこ ----------
  const JV = [12, 15, 18, 21];
  function boing(S, m, i, e) {
    const h = S.h, u = h.up, on = e.bi; if (h.on !== on || h.pound === 1) return; const T = h.jb > 0, first = m.jl < 0 || S.t - m.jt > 2.6; m.jl = first ? (e.boss && T ? 1 : 0) : Math.min(3, m.jl + (T ? 1 : 0) + (e.boss ? 1 : 0)); /* ボスせんの ゼリーは、ボタンが ずれても 1だんずつ 高く なる */ m.jt = S.t; m.jb = on;
    const vu = V.dot(h.v, u); h.v = V.add(V.sub(h.v, V.mul(u, vu)), V.mul(u, JV[m.jl])); h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fa = 0; h.as = 0; h.pound = 0; S.cnt.jump++; say(S, 'boing', h.x, m.jl);
  }

  // ---------- 点線を なぞる ----------
  function traceStep(S, m, i, e) {
    const h = S.h; if (S.flag[e.fl] || h.on !== e.bi) return; const l = loc(S, e.bi, h.x), n = V.norm(l), N = e.pts.length, R = S.L.bodies[e.bi].r; let q = m.tr[i]; if (!q) q = m.tr[i] = { on: [] };
    const d = k => A.acosD(V.clamp(V.dot(n, e.pts[k]), -1, 1)) * R, last = q.on.length ? q.on[q.on.length - 1] : -1; let b = -1;
    if (last >= 0) { const dr = q.on.length > 1 ? (((q.on[1] - q.on[0]) % N + N) % N === 1 ? 1 : -1) : 0; for (const w of dr ? [dr] : [1, -1]) { const k = (last + w + N) % N; if (d(k) < 1.15 && q.on.indexOf(k) < 0) { b = k; break; } } if (b < 0) { if (q.on.some(k => d(k) < 1.9)) return; let c = -1, cd = 1.1; for (let k = 0; k < N; k++) if (d(k) < cd) { cd = d(k); c = k; } if (c < 0) return; q.on = [c]; say(S, 'traceno', h.x); return; } }
    else { let cd = 1.1; for (let k = 0; k < N; k++) if (d(k) < cd) { cd = d(k); b = k; } if (b < 0) return; }
    q.on.push(b); say(S, 'tracedot', h.x, Math.round(100 * q.on.length / N)); if (q.on.length >= N) { S.flag[e.fl] = 1; S.cnt.coin += 2; say(S, 'cookieup', S.ep[i]); }
  }

  // ---------- くっつく 重さ・はかり ----------
  const WMAX = 6;
  function weigh(S, m) {
    const h = S.h; each(S, 'fluff', (i, e) => { if (m.fu[i] > S.t || m.w >= WMAX || dist(S, i) > 1.25) return; m.fu[i] = S.t + 5; m.w++; say(S, 'puffon', S.ep[i], m.w); });
    if (m.w && S.ev.some(q => q[0] === 'jump')) { const vu = V.dot(h.v, h.up); if (vu > 0) h.v = V.sub(h.v, V.mul(h.up, vu * 0.075 * m.w)); }
    if (m.w && h.on >= 0 && !h.cr) { const vu = V.dot(h.v, h.up), t = V.sub(h.v, V.mul(h.up, vu)), l = V.len(t), x = A.K.RUN * (1 - 0.05 * m.w); if (l > x) h.v = V.add(V.mul(t, x / l), V.mul(h.up, vu)); }
    each(S, 'pan', (i, e) => { let q = m.pn[i]; if (!q) q = m.pn[i] = { t: 0, st: '' }; if (S.flag[e.fl]) { S.g.t[e.v] = 0.62; return; } const on = h.on === e.bi; let k = 0, st = ''; if (on) { st = m.w < e.lo ? 'lt' : m.w > e.hi ? 'hv' : 'ok'; k = st === 'lt' ? 0.4 * m.w / e.lo : st === 'ok' ? 0.62 : 1; } S.g.t[e.v] = k; if (on && st !== q.st && h.air === 0) say(S, { ok: 'panok', hv: 'panhv', lt: 'panlt' }[st], S.ep[i], m.w); q.st = st; q.t = st === 'ok' ? q.t + A.DT : 0; if (q.t > 0.55) { S.flag[e.fl] = 1; m.w = 0; /* とまると、わたあめは ふわっと とんで いく */ S.cnt.coin += 2; say(S, 'panlock', S.ep[i]); } });
  }

  // ---------- ガムを ひっぱって とぶ ----------
  const PV = 15, pullV = L => 2 + 3.6 * L;
  function pullStep(S, m) {
    const h = S.h, D = A.DT;
    if (m.fly) { const f = m.fly; f.t += D; const ev = V.len(V.sub(h.v, f.v)); if (h.on >= 0 || h.lau || h.dead || f.t > 4 || (f.t > 0.05 && ev > 4)) { m.fly = null; m.pc = S.t + 0.25; } else { f.v = V.sub(f.v, V.mul(h.up, A.K.G0 * D)); h.v = f.v.slice(); h.fa = 0; } return; }
    if (m.pl) { const e = S.L.ents[m.pl.i], p = S.ep[m.pl.i]; if (!p || h.lau || h.dead) { m.pl = null; return; } const d = V.sub(h.x, p), y = V.dot(d, h.up), t = V.sub(d, V.mul(h.up, y)), l = V.len(t); if (y < -2.5 || y > 6) { m.pl = null; m.pc = S.t + 0.8; return; } m.pl.L = l; const mx = e.max || 6;
      if (l > 0.3) { const n = V.mul(t, 1 / l), out = V.dot(h.v, n); if (out > 0) h.v = V.sub(h.v, V.mul(n, out * (l > mx ? 1 : 0.35 * l / mx))); if (l > mx + 0.02) h.x = V.sub(h.x, V.mul(n, l - mx)); } return; }
    if (h.on >= 0 && !(m.pc > S.t)) each(S, 'pull', (i, e) => { if (m.pl || dist(S, i) > 1.5) return; m.pl = { i, L: 0 }; say(S, 'gumstick', S.ep[i]); });
  }
  function release(S, m) { const h = S.h, i = m.pl.i, p = S.ep[i], L = m.pl.L; m.pl = null; m.pc = S.t + 0.9; h.spin = 0; if (L < 1.6) { say(S, 'gumoff', h.x); return; } const f = A.projT(V.sub(p, h.x), h.up), v = V.add(V.mul(f, pullV(L)), V.mul(h.up, PV)); m.fly = { v, t: 0 }; h.v = v.slice(); h.on = -1; h.cy = 0; h.jb = 0; h.jh = 0; h.tj = h.jk = h.ta = h.cr = 0; h.fw = f; h.inv = Math.max(h.inv, 0.3); say(S, 'gumshot', h.x, Math.round(L * 10)); }

  // ---------- とかして 流す ----------
  function plan(S, i, e, m) { const segs = [], got = {}; let mx = 0; const go = (n, t, vol) => { if (e.M[n]) { got[n] = (got[n] || 0) + vol; mx = Math.max(mx, t); return; } const op = (e.E[n] || []).filter(q => !q[0] || m.ml[e.hi[q[0]]]); if (!op.length) { got._ = (got._ || 0) + vol; mx = Math.max(mx, t); return; } for (const q of op) { const T = V.len(V.sub(e.P[q[1]], e.P[n])) / 9; segs.push({ a: n, b: q[1], t0: t, t1: t + T, v: vol / op.length }); go(q[1], t + T, vol / op.length); } }; go(e.src, 0, 1); return { i, t: 0, segs, got, mx }; }
  function flow(S, m) {
    const f = m.fw; if (!f) return; f.t += A.DT; if (f.t < f.mx + 0.25) return; const e = S.L.ents[f.i]; m.fw = null; let ok = 0; for (const n in f.got) { if (n === '_') continue; const q = e.M[n]; if (S.flag[q.fl]) { ok = 1; continue; } m.vo[q.fl] = (m.vo[q.fl] || 0) + f.got[n]; ok = 1; const w = A.bodyAt(S, e.bi, e.P[n]); if (m.vo[q.fl] >= q.need - 0.01) { S.flag[q.fl] = 1; S.cnt.coin += 2; say(S, 'chocoset', w); } else say(S, 'chocohalf', w); } if (!ok) say(S, 'chocono', S.ep[f.i]); for (const k in e.hi) m.ml[e.hi[k]] = 0;
  }

  // ---------- スピン ----------
  function lockD(S, i) { const e = S.L.ents[i], d = V.sub(S.h.x, S.ep[i]), k = e.ax ? 2 : 0, r = e.hl || 0; d[k] = Math.sign(d[k]) * Math.max(0, Math.abs(d[k]) - r); return V.len(d); } // 橋の どちらの はしからでも とどく
  function spinStart(S) {
    const m = M(S), h = S.h; if (m.pl) { release(S, m); return; } if (m.cd > S.t) return; let hit = false; const cd = t => { m.cd = S.t + (t || 0.4); hit = true; }; const fire = hot(S);
    { const a = near1(S, 'hard', fire ? 2.9 : 2.6), b = near1(S, 'tank', fire ? 3.4 : 3.0), i = a >= 0 && (b < 0 || dist(S, a) < dist(S, b)) ? a : b; if (i >= 0) { if (!fire) say(S, 'coldchoc', S.ep[i]); else if (i === a) { if (!m.ml[i] && !m.fw) { m.ml[i] = 1; say(S, 'chocmelt', S.ep[i]); } } else if (!m.fw) { m.fw = plan(S, i, S.L.ents[i], m); say(S, 'chocflow', S.ep[i]); } cd(); } }
    { const i = near1(S, 'stove', 2.7); let lk = 9; each(S, 'lock', (j, w) => { if (!S.flag[w.fl]) lk = Math.min(lk, lockD(S, j)); }); if (i >= 0 && !hit && !(m.fm > 0 && lk < 2.7)) { const e = S.L.ents[i]; each(S, 'lock', (j, w) => { if (w.grp === e.grp) S.flag[w.fl] = 0; }); for (const j of S.L.gm.k.lock || []) if (S.L.ents[j].grp === e.grp) S.flag[S.L.ents[j].fl] = 0; for (const j of S.L.gm.k.emb || []) if (S.L.ents[j].grp === e.grp) m.em[j] = 0; m.fm = e.fn; m.fg = e.grp; say(S, 'stoveon', S.ep[i], e.fn); cd(); } }
    { let b = -1, d = 2.7; each(S, 'lock', (i, e) => { const l = lockD(S, i); if (!S.flag[e.fl] && l < d) { d = l; b = i; } }); if (b >= 0 && !hit) { const e = S.L.ents[b]; if (m.fm > 0) { m.fm--; S.flag[e.fl] = 1; say(S, 'lockmelt', S.ep[b], m.fm); } else say(S, 'nofire', S.ep[b]); cd(); } }
    each(S, 'mal', (i, e) => { const b = S.xf[e.bi], q = V.sub(h.x, b.p), up = V.mv(b.R, UP), y = V.dot(q, up), t = V.len(V.sub(q, V.mul(up, y))); if (t > (e.rad || 3) || Math.abs(y - S.L.bodies[e.bi].hh) > 7) return; if (!fire) { if (h.on === e.bi) say(S, 'coldchoc', S.ep[i]); return; } const w = m.mw[i]; hit = true; if (w.bt > 0) return; if (w.l >= 3) { w.bt = 0.9; say(S, 'burnt', S.ep[i]); return; } w.l++; say(S, 'malpuff', S.ep[i], w.l); });
    if (fire) each(S, 'seal', (i, e) => { if (S.flag[e.fl] || dist(S, i) > 2.6) return; S.flag[e.fl] = 1; hit = true; say(S, 'sealoff', S.ep[i]); }); else { const i = near1(S, 'seal', 2.4); if (i >= 0 && !S.flag[S.L.ents[i].fl]) say(S, 'coldchoc', S.ep[i]); }
    { // ひきだし：手の 高さで いちばん 近い もの。のっている ひきだしと、その 上は 引けない。いちどに 開くのは mx まで（古い ほうが 引っこむ）
      let b = -1, d = 2.6; const at = V.add(h.x, V.mul(h.up, 0.9)), me = (S.L.gm.k.drw || []).find(i => m.dw[i] && S.L.idx[S.L.ents[i].ds] === h.on), w = me == null ? null : S.L.ents[me]; each(S, 'drw', (i, e) => { if (i === me || w && w.grp === e.grp && w.c === e.c) return; const l = V.len(V.sub(S.ep[i], at)); if (l < d) { d = l; b = i; } });
      if (b >= 0 && !hit) { const e = S.L.ents[b]; if (e.lock) say(S, 'clink', S.ep[b]); else if (m.dw[b]) { m.dw[b] = 0; S.g.t[e.v] = 0; m.dq = m.dq.filter(j => j !== b); say(S, 'drawin', S.ep[b]); } else { const q = m.dq = (m.dq || []).filter(j => S.L.ents[j].grp === e.grp && m.dw[j]); if (q.length >= e.mx) { const j = q.shift(); m.dw[j] = 0; S.g.t[S.L.ents[j].v] = 0; } q.push(b); m.dw[b] = 1; S.g.t[e.v] = 1; if (e.fl) done(S, e.fl); say(S, 'drawout', S.ep[b]); } cd(); } }
    each(S, 'nib', (i, e) => { const q = m.nb[i]; if (!q || q.s !== 2 && q.s !== 1 || hit || dist(S, i) > 2.5) return; hit = true; q.s = 5; S.flag[e.fl] = 1; S.cnt.coin += 3; say(S, 'nibgot', S.ep[i]); });
  }
  // ---------- ドスン ----------
  function pound(S) {
    const m = M(S), h = S.h, on = h.lp;
    each(S, 'cup', (i, e) => { if (on !== e.bi || S.flag[e.fl]) return; if (e.of.every(f => S.flag[f])) { S.flag[e.fl] = 1; say(S, 'cupoff', S.ep[i]); } else say(S, 'cupno', S.ep[i], e.of.filter(f => !S.flag[f]).length); });
    { const i = near1(S, 'deco', 2.0); if (i >= 0) { m.dc[i] = ((m.dc[i] || 0) + 1) % 4; say(S, 'decoput', S.ep[i], m.dc[i]); each(S, 'sample', (j, e) => { if (S.flag[e.fl] || e.of.indexOf(S.L.ents[i].id) < 0) return; if (e.of.every((id, k) => (m.dc[S.L.eidx[id]] || 0) === e.want[k])) { S.flag[e.fl] = 1; S.cnt.coin += 3; say(S, 'decook', S.ep[i]); if (e.last) done(S, e.last); } }); } }
    each(S, 'cake', (i, e) => { if (on !== e.bi || S.flag[e.fl]) return; const q = m.cu[i] || (m.cu[i] = { r: 0, cut: new Array(12).fill(0), s: 0, t: 0 }); if (q.s) return; const l = loc(S, e.bi, h.x), r = hy(l[0], l[2]); if (r < e.R - 3.2) return; const rd = e.rounds[q.r], k = ((Math.round(Math.atan2(l[2], l[0]) / (TAU / 12)) % 12) + 12) % 12; if (rd.ng && rd.ng.indexOf(k) >= 0) { say(S, 'clink', h.x); return; } q.cut[k] = q.cut[k] ? 0 : 1; say(S, q.cut[k] ? 'cutin' : 'cutout', h.x); if (q.cut.reduce((a, b) => a + b, 0) !== rd.n) return; if (share(q.cut, rd.st).every(v => v === 1)) { q.s = 1; q.t = 1.7; S.cnt.coin += 2; say(S, 'cutok', S.ep[i], q.r + 1); } else say(S, 'cutbad', S.ep[i]); });
    if (S.boss && S.L.ents[S.boss.i].squash) squash(S, m);
  }
  // きれめと きれめの あいだの いちごの 数
  function share(cut, st) { const c = []; cut.forEach((v, k) => { if (v) c.push(k); }); if (c.length < 2) return [st.length]; return c.map((a, j) => { const b = c[(j + 1) % c.length], w = ((b - a) + 12) % 12 || 12; return st.filter(s => { const x = ((s[0] - a) % 12 + 12) % 12; return x > 0 && x < w; }).length; }); }
  // ---------- ガムおう：上から つぶす ----------
  const SQ = { H: 3.2, R: 3.2 };
  function squash(S, m) {
    const h = S.h, bo = S.boss, e = S.L.ents[bo.i]; if (bo.st === 'stun' || bo.st === 'hurt' || bo.st === 'dead' || bo.st === 'gone' || bo.st === 'jump' || h.gb !== e.bi) return; const c = S.xf[e.bi].p, R = S.L.bodies[e.bi].r, n = V.norm(V.sub(h.x, c)), b = V.norm(V.mv(S.xf[e.bi].R, bo.d)); if (A.acosD(V.clamp(V.dot(n, b), -1, 1)) * R > SQ.R) return; const p = V.add(c, V.mul(b, R + 1.5));
    if (m.ap < SQ.H) { say(S, 'lowpound', p); return; } A.jab(S, bo.d, 9); bo.rb = 1.2; say(S, 'squash', p); h.inv = Math.max(h.inv, 1.1); if (bo.st !== 'stun') { const o = A.projT(V.sub(h.x, p), n); h.v = V.add(V.mul(V.len(o) > 0.5 ? o : A.perp(n), 6), V.mul(n, 11)); h.on = -1; h.pound = 0; }
  }

  // ---------- アリの さとう道 ----------
  const SG = 0.5, inMud = (e, x, z) => (e.mud || []).some(q => hy(x - q[0], z - q[1]) < q[2]);
  function sugar(S, m) {
    const h = S.h; let q = m.su;
    if (q && q.s === 2) { const e = S.L.ents[q.i]; q.t += A.DT * 7; if (q.t >= q.tr.length * SG + 1) { S.flag[e.fl] = 1; S.cnt.coin += 2; say(S, 'antsgo', S.ep[q.i]); m.su = null; } return; }
    each(S, 'sugar', (i, e) => { if (S.flag[e.fl] || dist(S, i) > 1.7 || h.on !== e.bi) return; if (q && q.i === i && q.tr.length < 5) return; const l = loc(S, e.bi, h.x); q = m.su = { i, s: 1, t: 0, tr: [[l[0], l[2]]], got: e.pk.map(() => 0) }; say(S, 'sugarget', S.ep[i], Math.round(e.len)); });
    if (!q) return; const e = S.L.ents[q.i]; if (h.gb !== e.bi && h.on >= 0 && h.on !== e.bi || h.lau) { m.su = null; return; } if (h.on !== e.bi) return; const l = loc(S, e.bi, h.x), z = q.tr[q.tr.length - 1], d = hy(l[0] - z[0], l[2] - z[1]); if (d < SG) return;
    const n = Math.max(1, Math.round(d / SG)); for (let k = 1; k <= n; k++) { const x = z[0] + (l[0] - z[0]) * k / n, y = z[1] + (l[2] - z[1]) * k / n; if (inMud(e, x, y)) { m.su = null; say(S, 'sugarwet', h.x); return; } q.tr.push([Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]); } if (q.tr.length * SG > e.len) { m.su = null; say(S, 'sugarout', h.x); return; }
    e.pk.forEach((p, k) => { if (!q.got[k] && hy(l[0] - p[0], l[2] - p[1]) < 1.6) { q.got[k] = 1; say(S, 'sugarpk', h.x, k + 1); } }); if (hy(l[0] - e.goal[0], l[2] - e.goal[1]) < 1.6) { if (q.got.every(v => v)) { q.s = 2; q.t = 0; say(S, 'antsoff', S.ep[q.i]); } else if (!q.no) { q.no = 1; say(S, 'sugarno', h.x); } }
  }

  // ---------- つまみぐいの ルミ：かくれて いると 出てきて、たべる。見られて いると 出てこない ----------
  const nibP = (S, e, q) => { const R = S.L.bodies[e.bi].r + 0.8, a = V.norm(e.hole), b = V.norm(e.l), k = q ? q.k : 0; return A.bodyAt(S, e.bi, V.mul(V.norm(V.add(V.mul(a, 1 - k), V.mul(b, k * 0.92))), R - (q && q.k > 0 ? 0 : 1.6))); };
  // 山の かげか、とおくに いれば 見えない
  function unseen(S, e) { const p = A.bodyAt(S, e.bi, V.mul(V.norm(e.l), S.L.bodies[e.bi].r + 0.9)), d = V.sub(S.h.x, p), l = V.len(d); if (l > 13) return true; const n = V.mul(d, 1 / l); for (let t = 0.8; t < l - 0.5; t += 0.4) { const x = V.add(p, V.mul(n, t)); for (const b of S.L.bodies) if (b.cov && A.bAct(S, b.i) && A.sdfW(S, b.i, x)[0] < 0.05) return true; } return false; }
  const nibFw = (S, e, q) => { const n = V.norm(V.sub(S.ep[S.L.eidx[e.id]] || S.h.x, S.xf[e.bi].p)), hl = A.bodyAt(S, e.bi, V.mul(V.norm(e.hole), S.L.bodies[e.bi].r)), a = A.projT(V.sub(hl, S.ep[S.L.eidx[e.id]] || S.h.x), n); return V.rodr(V.len(a) > 0.1 ? a : A.perp(n), n, (q.lk % e.look.length ? e.look[q.lk % e.look.length] : e.look[0]) * Math.PI / 180); };
  function nibble(S, m) {
    const h = S.h, D = A.DT; each(S, 'jar', i => { if (!m.ck && dist(S, i) < 1.7) { m.ck = 1; say(S, 'cookget', S.ep[i]); } });
    each(S, 'nib', (i, e) => { let q = m.nb[i]; if (!q) q = m.nb[i] = { s: 0, t: 0, k: 0, lk: 0, c: 0 }; if (S.flag[e.fl]) return; const dish = A.bodyAt(S, e.bi, e.l), dd = V.len(V.sub(dish, h.x));
      if (q.s === 0) { if (!q.c) { if (m.ck && dd < 1.9) { m.ck = 0; q.c = 1; q.t = 0; say(S, 'cookput', dish); } return; } const u = unseen(S, e); q.t = u ? q.t + D : 0; if (q.t > 1.3) { q.s = 1; q.t = 0; say(S, 'nibout', S.ep[i]); } return; }
      if (q.s === 1) { q.k = Math.min(1, q.k + D / 1.1); if (q.k >= 1) { q.s = 2; q.t = 0; q.lk = 0; } }
      else if (q.s === 2) { q.t += D; if (q.t > (e.turn || 1.5)) { q.t = 0; q.lk++; say(S, 'nibbite', S.ep[i]); } }
      else if (q.s === 3) { q.k = Math.max(0, q.k - D / 0.45); if (q.k <= 0) { q.s = 0; q.t = 0; q.c = 0; } return; } else return;
      if (q.s === 2 && !unseen(S, e)) { const p = S.ep[i], v = V.sub(h.x, p), l = V.len(v); if (l < 11 && l > 2.2 && V.dot(A.projT(v, h.up), nibFw(S, e, q)) > 0.5) { q.w = (q.w || 0) + D; if (q.w > 0.35) { q.s = 3; q.w = 0; say(S, 'nibrun', p); } } else q.w = 0; } });
  }

  // ---------- はずむ カーブ ----------
  const BV = [0, 14, 17, 20];
  function banks(S, m, mag) {
    const h = S.h, sk = h.pw && h.pw.k === 'skate', up = h.up, vu = V.dot(h.v, up), t = V.sub(h.v, V.mul(up, vu)), l = V.len(t); if (!sk || h.dead || h.lau) { m.bs = 0; m.bn = 0; return; }
    each(S, 'bank', (i, e) => { if (m.bl === i && S.t - m.bt < 1.5 || dist(S, i) > (e.rad || 2.6) || h.on < 0) return; const n = m.bs > 0 || S.t - m.bt < 1.6 ? Math.min(3, m.bn + 1) : 1; m.bl = i; m.bt = S.t; m.bn = n; m.bs = BV[n]; const d = V.norm(e.d); h.v = V.add(V.mul(d, m.bs), V.mul(up, vu)); h.fw = A.projT(d, up); say(S, 'bank', S.ep[i], n); h.pw.t = Math.max(h.pw.t, 20); });
    if (!(m.bs > 0) || S.t - m.bt < 0.02) return; if (l < 7.5) { m.bs = 0; m.bn = 0; say(S, 'bankoff', h.x); return; } if (h.on >= 0) m.bs -= (mag < 0.3 ? 26 : 0.9) * A.DT; /* スティックを はなすと とまる */ if (m.bs < 12) { m.bs = 0; m.bn = 0; return; } h.v = V.add(V.mul(t, m.bs / l), V.mul(up, vu));
  }

  // ---------- まいコマ ----------
  function step(S, mag) {
    const m = M(S), h = S.h, K = S.L.gm.k, back = !!S.g.bk, lau = S.ev.some(q => q[0] === 'launch');
    if (back || lau) { m.w = 0; m.co = 0; m.pl = null; m.fly = null; m.ck = 0; m.jl = -1; m.bs = 0; m.bn = 0; if (m.su && m.su.s === 1) m.su = null; if (back) for (const i in m.nb) if (m.nb[i].s < 5 && m.nb[i].s > 0) m.nb[i] = null; }
    if (S.boss) { const e = S.L.ents[S.boss.i]; if (e.bi === h.gb) { const y = V.len(V.sub(h.x, S.xf[e.bi].p)) - S.L.bodies[e.bi].r - 0.5; m.ap = h.on >= 0 && h.pound === 0 || S.ev.some(q => q[0] === 'kingbop') ? 0 : Math.max(m.ap, y); } }
    if (K.jd) { if (h.on >= 0 && !K.jd.some(i => S.L.ents[i].bi === h.on)) { m.jl = -1; } each(S, 'jd', (i, e) => boing(S, m, i, e)); each(S, 'cherry', (i, e) => { if (dist(S, i) > 1.55) return; S.e[i] = 1; S.flag[e.fl] = 1; S.cnt.coin += 2; say(S, 'cherry', S.ep[i]); }); }
    if (K.trace) each(S, 'trace', (i, e) => traceStep(S, m, i, e));
    if (K.fluff || K.pan) weigh(S, m);
    if (K.rinse) each(S, 'rinse', (i, e) => { if ((!m.w && !m.co) || dist(S, i) > (e.rad || 1.9)) return; m.w = 0; m.co = 0; say(S, 'rinsed', S.ep[i]); });
    if (K.pull) pullStep(S, m);
    if (K.tank) flow(S, m);
    if (K.emb) each(S, 'emb', (i, e) => { if (m.em[i] || dist(S, i) > 1.5) return; m.em[i] = 1; m.fm++; say(S, 'embget', S.ep[i], m.fm); });
    if (K.syr) each(S, 'syr', (i, e) => { if ((m.co & e.c) || dist(S, i) > 1.7 || h.on < 0) return; m.co |= e.c; say(S, 'dyed', S.ep[i], m.co); });
    if (K.sugar) sugar(S, m);
    if (K.cake) each(S, 'cake', (i, e) => { const q = m.cu[i]; if (!q || !q.s) return; q.t -= A.DT; if (q.t > 0) return; if (q.r + 1 >= e.rounds.length) { q.s = 0; done(S, e.fl); } else { q.r++; q.cut = new Array(12).fill(0); q.s = 0; say(S, 'caketurn', S.ep[i], q.r + 1); } });
    if (K.nib) nibble(S, m);
    if (K.bank) banks(S, m, mag);
  }
  function pos(S, i) {
    const e = S.L.ents[i]; if (e.k === 'mal') { const b = S.L.bodies[e.bi]; return A.bodyAt(S, e.bi, [0, b.hh + 0.1, 0]); }
    return nibP(S, e, S.g.c && S.g.c.nb[i]);
  }
  const api = { use, KIND, MOVE, BK, scan, M, xf, hidden, values, spinStart, pound, step, pos, near1, share, unseen, nibFw, lockD, pullV, PV, JV, BV, WMAX, SG, SQ, inMud };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyCandy = api;
})(typeof window !== 'undefined' ? window : globalThis);
