// ぐるぐる星わたり：場所ごとの しかけ（純粋。engine.js の 中から よばれる）。window.GalaxyGimmicks
// ---------------------------------------------------------------------------------
// 「その場で 何かを したら、場所が かわって、道が ひらく」ための 部品。かわった 場所は、やられても そのまま のこる（S.g）。
//   値（S.g.v[名前] 0〜1）：しるし（S.flag[名前]）が 立つと 1へ ちかづく。bodies の gw:{ v, d, T, a, b, hide } が 値に あわせて d だけ 引っこんだ 所から 出てくる
//   roll:{ v, d, home }     上で 走ると レールの 上を ころがる 月
//   ents：peg くい（ドスンで 星を つきぬけ、まうらへ 出る）・sprout め（ぬれた スカーフで スピン）・sunf ひまわり と bud はずかしがりの つぼみ・
//         bfly ちょうちょ（ついてくる。スピンで にげる）と bloom 花・thief にげる 子・dand わたげ（スピンで 足場が うかぶ）・cloud 雨ぐも・mound もぐら塚・hbud とじた 花・all ぜんぶ そろったら
// このファイルが ないと engine.js は 読みこみの とちゅうで とまる（古い ページで 半分だけ うごかないように）。
(function (root) {
  'use strict';
  const FZ = root.GalaxyFrost || (typeof require !== 'undefined' ? require('./frost.js') : null); if (!FZ) throw new Error('frost.js is missing'); // 古い ページで 半分だけ うごかないように
  const MG = root.GalaxyMagma || (typeof require !== 'undefined' ? require('./magma.js') : null); if (!MG) throw new Error('magma.js is missing');
  const CD = root.GalaxyCandy || (typeof require !== 'undefined' ? require('./candy.js') : null); if (!CD) throw new Error('candy.js is missing');
  // これより あとの 銀河の しかけは、この ならびに 足すだけ（形は bubble.js と おなじ：KIND・MOVE・BK・use・scan・values・xf・hidden・pos・pound・spinStart・step）
  const EX = [['GalaxyBubble', 'bubble.js'], ['GalaxyGear', 'gear.js'], ['GalaxyDusk', 'dusk.js'], ['GalaxyCrown', 'crown.js'], ['GalaxyGust', 'gust.js'], ['GalaxyDune', 'dune.js'], ['GalaxyPrism', 'prism.js'], ['GalaxyAbyss', 'abyss.js'], ['GalaxyPastime', 'pastime.js'], ['GalaxyOrchard', 'orchard.js'], ['GalaxyStagecraft', 'stagecraft.js'], ['GalaxyBathhouse', 'bathhouse.js'], ['GalaxyDollhouse', 'dollhouse.js'], ['GalaxyKaruta', 'karuta.js'], ['GalaxyRopeway', 'ropeway.js'], ['GalaxyCanal', 'canal.js'], ['GalaxyFair', 'fair.js'], ['GalaxyDoodle', 'doodle.js'], ['GalaxyDaybreak', 'daybreak.js']].map(([n, f]) => { const q = root[n] || (typeof require !== 'undefined' ? require('./' + f) : null); if (!q) throw new Error(f + ' is missing'); return q; }), EB = {}, EM = {}; EX.forEach(q => { for (const k in q.BK) EB[k] = q; for (const k in q.MOVE) EM[k] = q; });
  let A = null, V = null; const KIND = Object.assign({ peg: 1, sprout: 1, sunf: 1, bud: 1, bfly: 1, bloom: 1, thief: 1, dand: 1, cloud: 1, mound: 1, hbud: 1, all: 1, sleeper: 1, lull: 1 }, FZ.KIND, MG.KIND, CD.KIND, ...EX.map(q => q.KIND)), MOVE = Object.assign({ bfly: 1, thief: 1, cloud: 1 }, FZ.MOVE, MG.MOVE, CD.MOVE, ...EX.map(q => q.MOVE));
  const use = a => { A = a; V = a.vec; FZ.use(a); MG.use(a); CD.use(a); for (const q of EX) q.use(a); };
  // 銀河に しかけが あるか。値の 名前と 時間を あつめる
  function scan(L) {
    const m = { T: {}, roll: [], k: {} }; let any = false;
    L.bodies.forEach((b, i) => { if (b.gw) { any = true; if (m.T[b.gw.v] == null) m.T[b.gw.v] = b.gw.T || 1.2; } if (b.mg) any = true; if (b.roll) { any = true; m.roll.push(i); b.roll.n = V.norm(b.roll.d); b.roll.len = V.len(b.roll.d); b.roll.ax = V.norm(V.cross([0, 1, 0], b.roll.n)); } });
    L.ents.forEach((e, i) => { if (KIND[e.k]) { any = true; (m.k[e.k] = m.k[e.k] || []).push(i); } if (e.k === 'bask' && e.gv) { any = true; (m.k.bask = m.k.bask || []).push(i); } if (e.k === 'lumi' && e.at) e.ai = L.eidx[e.at]; if (e.q) e.q.b = L.idx[e.q.b]; });
    for (const i of m.k.sunf || []) { const e = L.ents[i]; e.bi2 = (e.buds || []).map(q => L.eidx[q]); if (e.look) e.li = [].concat(e.look).map(q => L.eidx[q]); }
    if (Object.keys(FZ.KIND).some(k => m.k[k])) FZ.scan(L, m);
    if (Object.keys(MG.KIND).some(k => m.k[k])) MG.scan(L, m);
    if (Object.keys(CD.KIND).some(k => m.k[k])) CD.scan(L, m);
    m.ex = EX.filter(q => Object.keys(q.KIND).some(k => m.k[k])); for (const q of m.ex) q.scan(L, m);
    return any ? m : null;
  }
  const init = () => ({ v: {}, t: {}, h: {}, r: {}, sf: {}, ch: {}, bf: {}, th: {}, cl: {}, pb: {}, q: {}, ns: 0, sp: 0 });
  const val = (S, b) => { const k = (S.g && S.g.v[b.gw.v]) || 0, a = b.gw.a || 0, z = b.gw.b == null ? 1 : b.gw.b; return V.clamp((k - a) / (z - a), 0, 1); };
  const ease = k => k * k * (3 - 2 * k);
  // しるし・かぞえた 数・わたげの 時間に あわせて 値を うごかす。月は のっている 人の はやさで ころがる
  function values(S) {
    const g = S.g, L = S.L, m = L.gm, h = S.h, D = A.DT;
    for (const n in g.h) { g.h[n] -= D; if (g.h[n] <= 0) { delete g.h[n]; g.t[n] = 0; } }
    for (const n in g.pb) { g.pb[n] -= D; if (g.pb[n] <= 0) { delete g.pb[n]; S.flag[n] = 0; } }
    for (const n in m.T) { const t = g.t[n] != null ? g.t[n] : S.flag[n] ? 1 : 0, v = g.v[n] || 0, s = D / m.T[n]; g.v[n] = Math.abs(t - v) <= s ? t : v + Math.sign(t - v) * s; }
    for (const i of m.roll) { if (!S.bOn[i]) continue; const b = L.bodies[i], q = b.roll, k = g.v[q.v] || 0; let r = g.r[q.v] || 0; const d = V.len(V.sub(h.x, S.xf[i].p));
      if (h.on === i) r += (V.dot(h.v, q.n) * Math.max(0, h.up[1]) + 7.5 * V.dot(h.up, q.n) - r) * Math.min(1, 9 * D); else if (h.on < 0 && d < b.r + 7) r *= 1 - 0.35 * D; else r *= 1 - 4 * D;
      if (q.home != null && k > 0 && d > b.r + 5 && h.on >= 0 && L.bodies[h.on].id === q.home) r = -14; // のりおくれた 月は、のり場に もどると かえってくる
      let top = 1; for (const z of q.stops || []) if (!S.flag[z.fl]) { top = Math.max(k, z.k); break; } const n = V.clamp(k + r * D / q.len, 0, top); if (n === k) r = 0; g.v[q.v] = n; g.r[q.v] = r; if (n >= 0.995 && q.fl && !S.flag[q.fl]) { S.flag[q.fl] = 1; S.ev.push(['dock', S.xf[i].p[0], S.xf[i].p[1], S.xf[i].p[2]]); } }
    if (m.mg) MG.values(S); if (m.cd) CD.values(S); for (const q of m.ex) q.values(S);
  }
  function xf(S, b, f) {
    if (b.mg) return (EB[b.mg.k] || (CD.BK[b.mg.k] ? CD : MG)).xf(S, b, f);
    if (b.gw) { const k = ease(val(S, b)); return k >= 1 ? f : { p: V.sub(f.p, V.mul(b.gw.d, 1 - k)), R: f.R }; }
    const k = (S.g && S.g.v[b.roll.v]) || 0; return { p: V.add(f.p, V.mul(b.roll.d, k)), R: V.mulM(V.axM(b.roll.ax, -k * b.roll.len / b.r), f.R) };
  }
  const hidden = (S, b) => (b.mg ? (EB[b.mg.k] || (CD.BK[b.mg.k] ? CD : MG)).hidden(S, b) : !!(b.gw && b.gw.hide && !(val(S, b) > 0)));
  // うごく ものの 場所
  function pos(S, i) {
    const e = S.L.ents[i], g = S.g; if (FZ.MOVE[e.k]) return FZ.pos(S, i); if (MG.MOVE[e.k]) return MG.pos(S, i); if (CD.MOVE[e.k]) return CD.pos(S, i); if (EM[e.k]) return EM[e.k].pos(S, i); if (e.k === 'thief') { const t = g.th[i]; return t ? A.bodyAt(S, t.b, t.p) : null; } if (e.k === 'cloud') return g.cl[i] || null;
    const q = g.bf[i] || 0, o = A.bodyAt(S, e.bi, e.l), up = V.mv(S.xf[e.bi].R, e.n), w = S.t * 1.7 + i * 2.1; if (q > 1) { const b = S.ep[q - 2]; return b ? V.add(b, V.add(V.mul(up, 1.1), [0.7 * A.cosD(w), 0.3 * A.sinD(w * 1.3), 0.7 * A.sinD(w)])) : o; }
    if (q > 0) { const tr = S.trail, n = tr.length, k = (g.fo || []).indexOf(i), p = tr[Math.max(0, n - 1 - 13 * (k + 1))] || S.h.x; return V.add(p, V.add(V.mul(S.h.up, 1.0 + 0.25 * A.sinD(w * 2)), V.mul(A.perp(S.h.up), 0.5 * A.sinD(w)))); }
    const t = A.perp(up); return V.add(o, V.add(V.mul(t, 0.6 * A.cosD(w)), V.mul(V.cross(up, t), 0.6 * A.sinD(w))));
  }
  const near = (S, i, r) => S.ep[i] && V.len(V.sub(S.ep[i], S.h.x)) < r;
  const live = (S, i) => { const e = S.L.ents[i]; return !S.e[i] && !(e.req && !S.flag[e.req]) && !(e.until && S.flag[e.until]) && S.act.indexOf(i) >= 0 && (e.bi < 0 || A.bAct(S, e.bi)); };
  const each = (S, k, f) => { for (const i of S.L.gm.k[k] || []) if (live(S, i)) f(i, S.L.ents[i]); };
  const say = (S, n, p, x) => S.ev.push(x == null ? [n, p[0], p[1], p[2]] : [n, p[0], p[1], p[2], x]);
  // くいの まうら（星の はんたいがわ）
  function through(S, e) { if (e.q) return A.bodyAt(S, e.q.b, e.q.l); const b = S.L.bodies[e.bi], n = V.norm(e.l), q = V.mul(n, -(b.k === 'p' ? b.r : b.r) - 0.5); return A.bodyAt(S, e.bi, q); }
  // ドスンが 当たった とき
  function pound(S) {
    if (S.L.gm.fz) FZ.pound(S); if (S.L.gm.mg) MG.pound(S); if (S.L.gm.cd) CD.pound(S); for (const q of S.L.gm.ex) q.pound(S);
    each(S, 'peg', (i, e) => { if (S.flag[e.fl] || !near(S, i, 2.4)) return; if (e.wrap && !(S.g.ch[i] > 0) && e.wrap.some(f => S.flag[f])) { say(S, 'clang', S.ep[i]); return; }
      S.flag[e.fl] = 1; if (e.back) S.g.pb[e.fl] = e.back; S.g.ch[i] = 0; const p = S.ep[i], q = through(S, e); S.ev.push(['peg', p[0], p[1], p[2], q[0], q[1], q[2]]);
      for (const j of S.act) { const f = S.L.ents[j]; if (f.k === 'walker' && f.arm === 'peg' && !S.e[j] && V.len(V.sub(S.ep[j], q)) < 3.4) A.hitEnt(S, j, 'peg'); }
      if (e.boss && S.boss) A.jab(S, V.norm(V.mul(e.l, -1)), e.boss); });
    each(S, 'mound', (i, e) => { if (!near(S, i, 2.2)) return; S.e[i] = 1; const p = S.ep[i]; if (e.fl) S.flag[e.fl] = 1; else S.cnt.coin += 2; say(S, 'mound', p, e.fl ? 1 : 0); });
  }
  const loseWater = S => { if (S.h.pw && S.h.pw.k === 'wet') { S.h.pw = null; say(S, 'spill', S.h.x); } };
  const scatter = S => { const g = S.g; if (g.fo && g.fo.length) { for (const i of g.fo) g.bf[i] = -1.3; g.fo = []; say(S, 'shoo', S.h.x); } };
  function spinStart(S) {
    const h = S.h; let hit = false;
    if (h.pw && h.pw.k === 'wet') { each(S, 'sprout', (i, e) => { if (hit || S.flag[e.fl] || !near(S, i, 3.2)) return; hit = true; S.flag[e.fl] = 1; h.pw = null; say(S, 'grow', S.ep[i]); }); if (!hit) loseWater(S); }
    else each(S, 'sprout', (i, e) => { if (!S.flag[e.fl] && near(S, i, 2.6)) say(S, 'thirsty', S.ep[i]); });
    each(S, 'dand', (i, e) => { if (!near(S, i, 2.7)) return; S.g.t[e.v] = 1; S.g.h[e.v] = e.hold || 6; say(S, 'fluff', S.ep[i]); });
    each(S, 'hbud', (i, e) => { if (!near(S, i, 2.6)) return; S.e[i] = 1; if (e.fl) S.flag[e.fl] = 1; else S.cnt.coin += 2; say(S, 'mound', S.ep[i], e.fl ? 1 : 0); });
    each(S, 'peg', (i, e) => { if (e.wrap && !(S.g.ch[i] > 0) && e.wrap.some(f => S.flag[f]) && near(S, i, 2.6)) { S.g.ch[i] = 1; say(S, 'melt', S.ep[i]); } });
    scatter(S); if (S.L.gm.fz) FZ.spinStart(S); if (S.L.gm.mg) MG.spinStart(S); if (S.L.gm.cd) CD.spinStart(S); for (const q of S.L.gm.ex) q.spinStart(S);
  }
  function step(S, mag, inp) {
    const g = S.g, L = S.L, h = S.h, m = L.gm, D = A.DT; if (S.ev.some(e => e[0] === 'hurt' || e[0] === 'void' || e[0] === 'launch')) { if (S.ev.some(e => e[0] !== 'launch')) loseWater(S); scatter(S); }
    if (h.spin > 0 && !(g.sp > 0)) spinStart(S); g.sp = h.spin;
    for (const i of m.k.bask || []) { const e = L.ents[i]; g.t[e.gv] = Math.min(1, ((S.fc && S.fc[e.grp]) || 0) / e.gn); }
    if (m.fz) FZ.step(S); if (m.mg) MG.step(S); if (m.cd) CD.step(S, mag); for (const q of m.ex) q.step(S, mag, inp || { bt: 0, d: [0, 0, 0] }); S.g.bk = 0;
    if (m.k.sleeper) hush(S);
    each(S, 'all', (i, e) => { if (!S.flag[e.fl] && e.of.every(q => S.flag[q])) { S.flag[e.fl] = 1; say(S, 'ready', h.x); } });
    // ひまわり：近くの 人の ほうを ゆっくり むく。ひとが 遠いと、気になる もの（look）を 見る
    each(S, 'sunf', (i, e) => { const b = S.xf[e.bi], n = V.norm(e.l), lh = V.mtv(b.R, V.sub(h.x, b.p)), far = V.len(V.sub(h.x, S.ep[i])); let hd = g.sf[i] || A.perp(n), tg = null;
      if (h.gb === e.bi && !(e.look && far > (e.far || 11))) tg = lh; else if (e.look) { const j = e.li.find(q => !S.e[q]); if (j != null) tg = L.ents[j].l; } if (tg) { const t = V.sub(tg, V.mul(n, V.dot(tg, n))); if (V.len(t) > 1.2) { const w = V.norm(t), a = A.acosD(V.clamp(V.dot(hd, w), -1, 1)); if (a > 1e-3) hd = V.norm(V.rodr(hd, n, Math.sign(V.dot(V.cross(hd, w), n) || 1) * Math.min(a, 1.5 * D))); } } g.sf[i] = hd;
      for (const j of e.bi2) { const q = L.ents[j]; if (S.flag[q.fl] || !live(S, j)) continue; const t = V.sub(q.l, V.mul(n, V.dot(q.l, n))), on = V.dot(V.norm(t), hd) > (e.cos || 0.97) && A.acosD(V.clamp(V.dot(V.norm(q.l), n), -1, 1)) < (e.reach || 2), shy = q.shy && near(S, j, q.shy); const c = g.ch[j] || 0; g.ch[j] = V.clamp(c + (on && !shy ? D / 1.1 : -0.7 * D), 0, 1); if (shy) g.ch[j] = 0; if (g.ch[j] >= 1) { S.flag[q.fl] = 1; say(S, 'grow', S.ep[j]); } } });
    // ちょうちょ
    each(S, 'bfly', (i, e) => { const q = g.bf[i] || 0; if (q < 0) { g.bf[i] = q + D >= 0 ? 0 : q + D; return; } if (q === 0 && h.spin <= 0 && near(S, i, 2.3)) { g.bf[i] = 1; (g.fo = g.fo || []).push(i); say(S, 'flutter', S.ep[i], g.fo.length); } });
    each(S, 'bloom', (i, e) => { const f = (g.fo || []).filter(j => L.ents[j].grp === e.grp); if (S.flag[e.fl] || !f.length || !near(S, i, 3.2)) return; if (f.length + ((g.n || {})[e.grp] || 0) < e.gn) { if (!e.any) return; } g.n = g.n || {}; g.n[e.grp] = (g.n[e.grp] || 0) + f.length; for (const j of f) g.bf[j] = i + 2; g.fo = g.fo.filter(j => f.indexOf(j) < 0); if (g.n[e.grp] >= e.gn) { S.flag[e.fl] = 1; say(S, 'grow', S.ep[i]); } });
    // にげる 子：はなれるように 走る。つかれると すこし とまる。つかまると つぎの 場所へ もぐる
    each(S, 'thief', (i, e) => { let t = g.th[i]; if (!t) { const s = e.stops[0]; t = g.th[i] = { n: 0, b: L.idx[s.b], p: s.l.slice(), d: 0, s: 1.8, r: 0 }; } if (S.flag[e.fl]) return;
      if (t.d > 0) { t.d -= D; if (t.d <= 0) { t.d = 0; const s = e.stops[t.n]; t.b = L.idx[s.b]; t.p = s.l.slice(); t.s = 1.8; say(S, 'mound', A.bodyAt(S, t.b, t.p), 1); } return; }
      const w = A.bodyAt(S, t.b, t.p), dv = V.sub(w, h.x), dd = V.len(dv); if (h.spin > 0 && dd < A.K.SPIN_R + 0.7 && !h.lau) { t.n++; if (t.n >= e.stops.length) { S.flag[e.fl] = 1; say(S, 'caught', w, 1); } else { t.d = 0.9; if (e.fls && e.fls[t.n - 1]) S.flag[e.fls[t.n - 1]] = 1; say(S, 'caught', w, 0); } return; }
      const f = S.xf[t.b], b = L.bodies[t.b], r0 = A.sdf(b, t.p), n = [r0[1], r0[2], r0[3]]; t.r = 0; if (dd < (e.see || 10) && h.gb === t.b) { t.s -= D; if (t.s < -0.85) t.s = e.run || 2.0; let u = V.mtv(f.R, dv); u = V.sub(u, V.mul(n, V.dot(u, n))); u = V.len(u) > 1e-3 ? V.norm(u) : A.perp(n); const k = t.s > 0 ? e.v || 6.4 : 1.2; t.r = k; t.f = u; let q = V.add(t.p, V.mul(u, k * D)); const r = A.sdf(b, q); q = V.sub(q, V.mul([r[1], r[2], r[3]], r[0] - 0.7)); t.p = q; } });
    // 雨ぐも：あたまの 上へ ゆっくり ついてくる。下に いると スカーフが ぬれる
    each(S, 'cloud', (i, e) => { let p = g.cl[i]; const b = S.xf[e.bi], R = L.bodies[e.bi].r + (e.alt || 4.5); if (!p) p = g.cl[i] = A.bodyAt(S, e.bi, e.l); if (h.gb === e.bi) { const a = V.norm(V.sub(p, b.p)), c = V.norm(V.sub(h.x, b.p)), w = A.acosD(V.clamp(V.dot(a, c), -1, 1)); g.cl[i] = V.add(b.p, V.mul(w > 1e-3 ? A.slerpN(a, c, Math.min(1, (e.v || 2.6) * D / R / w)) : a, R)); if (w * L.bodies[e.bi].r < 1.6 && !(h.pw && h.pw.k === 'wet')) A.givePower(S, 'wet', h.x); } });
  }
  // おねむの 月：近くで ドスン・スピン・着地・かけ足を すると 目を さます。そうっと すずを あつめる（起こすと すずは もとの 所へ）
  function hush(S) {
    const g = S.g, h = S.h, L = S.L; each(S, 'sleeper', (i, e) => { if (S.flag[e.fl]) { g.ns = 0; return; } const d = V.len(V.sub(S.ep[i], h.x)); let a = -0.16 * A.DT; if (d < e.r && h.gb === e.bi) { const c = 1 - 0.55 * d / e.r; for (const v of S.ev) { if (v[0] === 'land') a += 0.42 * c; else if (v[0] === 'spin') a += 0.6 * c; else if (v[0] === 'pound') a += 1.2; } if (h.on >= 0 && !h.cr && V.len(h.v) > 4.2) a += 0.8 * c * A.DT; }
      g.ns = V.clamp(g.ns + a, 0, 1); if (g.ns >= 1) { g.ns = 0; g.wk = S.t + 1.6; let n = 0; for (const j of L.gm.k.lull || []) if (g.q[j]) { g.q[j] = 0; S.e[j] = 0; S.ep[j] = A.bodyAt(S, L.ents[j].bi, L.ents[j].l); n++; } const u = A.projT(V.sub(h.x, S.ep[i]), h.up); h.v = V.add(V.mul(u, 9), V.mul(h.up, 7)); h.on = -1; say(S, 'woke', S.ep[i], n); } });
    each(S, 'lull', (i, e) => { if (!near(S, i, 1.5)) return; S.e[i] = 1; g.q[i] = 1; const n = (L.gm.k.lull || []).filter(j => g.q[j] && L.ents[j].grp === e.grp).length; say(S, 'lull', S.ep[i], n); if (n >= e.gn) { S.flag[e.fl] = 1; say(S, 'ready', h.x); } });
  }
  const aim = (S, e) => Math.floor(S.t / (e.cyc || 1.6)) % e.tos.length;
  const fr = S => (S.L.gm.fz ? FZ.fr(S) : S.L.bodies[S.h.on].fr);
  const api = { pour: MG.pour, fr, rail: FZ.rail, charge: FZ.charge, along: FZ.along, use, scan, init, values, xf, val, hidden, pos, MOVE, pound, step, aim, through, live };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyGimmicks = api;
})(typeof window !== 'undefined' ? window : globalThis);
