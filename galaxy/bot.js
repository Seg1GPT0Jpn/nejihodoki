// ぐるぐる星わたり：ミッションごとの道すじ（route）にそって、本物のエンジンへ「入力だけ」を送るボット。window.GalaxyBot
// ミッションが「ボットでクリアできる」ことの証明に使う（proofs.js に入力の記録を残す）。遊ぶときの「おまかせ」ではない。
//   const r = GalaxyBot.run(L, 'g1m1');   // → { ok, S, rec（入力を packして並べた配列）, frames, fail }
// route の1歩：'id'（ものの id か、pts の名前）／{ to, j（この距離でジャンプ）, tol, once, launch:1（はっしゃ→着地まで）, fly（ジャンプおしっぱなしで飛ぶ）, boss:1 }
(function (root) {
  'use strict';
  const E = root.GalaxyEngine || require('./engine.js');
  const V = E.vec, B = E.B, K = E.K;
  const norm1 = s => (typeof s === 'string' ? { to: s } : s);

  function create(L, mid) {
    const m = L.missions[mid], route = (m.route || []).map(norm1);
    const bot = { i: 0, sf: 0, jh: 0, jumped: false, launched: false, fail: null, ssp: 0 };
    const pt = (S, sp) => (Array.isArray(sp) ? sp : V.add(S.xf[typeof sp.b === 'string' ? L.idx[sp.b] : sp.b].p, V.mv(S.xf[typeof sp.b === 'string' ? L.idx[sp.b] : sp.b].R, sp.l)));
    function target(S, st) {
      const k = st.to || st.fly; if (m.pts && m.pts[k]) { const sp = m.pts[k]; return { p: pt(S, sp), i: -1, bi: Array.isArray(sp) ? -1 : (typeof sp.b === 'string' ? L.idx[sp.b] : sp.b) }; }
      const i = L.eidx[k]; if (i == null) throw new Error('route: no such thing ' + k);
      return { p: S.ep[i] || V.add([0, 0, 0], S.h.x), i, gone: !!S.e[i] || S.lit.indexOf(i) >= 0 };
    }
    // 世界の向き → スティック（カメラの向き基準。エンジンの camFrame と同じ）
    function stick(S, w, mag) {
      const fr = E.camFrame(S), t = V.sub(w, V.mul(S.h.up, V.dot(w, S.h.up))), l = V.len(t); if (l < 1e-6) return { sx: 0, sy: 0 };
      const d = V.mul(t, 1 / l); return { sx: V.dot(d, fr.r) * mag, sy: V.dot(d, fr.f) * mag };
    }
    function go(S, p, o) {
      o = o || {}; const h = S.h, d = V.sub(p, h.x), up = h.up, t = V.sub(d, V.mul(up, V.dot(d, up))), l = V.len(t);
      if (S.g && h.on >= 0 && V.dot(d, up) < -3.4 && (l < (V.dot(d, up) < -6 ? 3 : 2) || bot.apt > S.f)) { if (!(bot.apt > S.f)) { bot.apt = S.f + (L.bodies[h.on].k === 's' ? 50 : 110); bot.apw = V.len(h.v) > 3 ? h.v : E.perp(up); } const w = V.sub(bot.apw, V.mul(up, V.dot(bot.apw, up))); return stick(S, V.len(w) > 0.1 ? w : E.perp(up), 1); } // まうら：どちらへ まわっても おなじ。きめた ほうへ 走りきる
      if (l < (o.stop || 0.12)) return { sx: 0, sy: 0 };
      const fast = o.mag == null ? 1 : o.mag; let mag = Math.min(fast, Math.max(0.4, l / 1.5)); if (h.on >= 0 && L.bodies[h.on].fr < 0.5) mag = Math.min(mag, l < 4 ? 0.5 : 1);
      return stick(S, t, mag);
    }
    // スピンで たおせる てきか（からの かたい てき・よろいの てきは べつの やりかた）
    const can = (S, i, e) => (e.arm === 'cold' ? !!(S.h.pw && S.h.pw.k === 'frost') : e.arm === 'hop' ? E.airOf(S, e) > 0.6 : e.arm === 'back' ? V.dot(V.norm(V.sub(S.h.x, S.ep[i])), E.foeFw(S, i)) < 0.1 : !e.arm);
    function reflex(S, inp) {
      const h = S.h; if (h.dead || h.lau) return;
      if (S.g) { bot.stk = h.on >= 0 && Math.hypot(inp.sx, inp.sy) > 0.35 && V.len(h.v) < 0.8 ? (bot.stk | 0) + 1 : 0; if (bot.stk > 30) { bot.stk = 0; bot.uj = 14; } if (bot.uj > 0) { bot.uj--; inp.b |= B.J; } for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'chaser' || !S.ep[i] || !((S.trail || []).length > (e.delay || 130))) continue; const d = V.sub(S.ep[i], h.x), l = V.len(d); if (l < 3.2 && l > 0.5 && h.on >= 0 && !(S.pb & B.J) && V.dot(V.norm(h.v), V.norm(d)) > 0.2) bot.uj = 14; } } // すみに ひっかかったら とぶ
      for (const i of S.act) { const e = L.ents[i]; if (!e.arm || S.e[i] || !S.ep[i] || can(S, i, e) || (e.arm === 'lit' && S.bm.length)) continue; const d = V.sub(S.ep[i], h.x), l = V.len(d); if (l < 3.4 && l > 1.2 && h.on >= 0 && !(S.pb & B.J) && V.dot(V.norm(h.v), V.norm(d)) > 0.5) { bot.hop = 14; } }
      if (S.cnt.die && !(bot.hop > 0) && h.on >= 0 && !(S.pb & B.J)) for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'spike' || S.e[i] || !S.ep[i]) continue; const d = V.sub(S.ep[i], h.x), l = V.len(d); if (l < 2.9 && V.dot(V.norm(h.v), V.norm(d)) > 0.8) { if (h.pw && h.pw.k === 'fire') { if (h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; } else bot.hop = 14; break; } } // 1かい やられたら、トゲは とびこす（火の 力が あれば とかす）
      if (bot.hop > 0) { bot.hop--; inp.b |= B.J; }
      if (S.g && ((h.pw && h.pw.k === 'wet') || (S.g.fo && S.g.fo.length) || (route[bot.i] && route[bot.i].calm))) { // スピンできない とき（水を はこぶ・ちょうちょを つれている・そうっと）は、とびこえる
        for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'walker' || S.e[i] || !S.ep[i] || (e.pulse && (((S.t + 0.45) / e.pulse.T + (e.pulse.o || 0)) % 1) >= e.pulse.d)) continue; const d = V.sub(S.ep[i], h.x), l = V.len(d); if (l < 3.3 && l > 0.9 && h.on >= 0 && !(S.pb & B.J) && V.dot(V.norm(h.v), V.norm(d)) > 0.35) bot.hop = 14; } return; }
      for (const i of S.act) { const e = L.ents[i]; if ((e.k !== 'walker' && e.k !== 'crate' && !(e.k === 'drift' && !e.shot)) || S.e[i] || !S.ep[i] || (e.arm && !can(S, i, e)) || h.car) continue; if (V.len(V.sub(S.ep[i], h.x)) < 2.5 && h.scd <= 0 && !(S.pb & B.S) && h.inv <= 0) { inp.b |= B.S; return; } }
    }
    const near = (S, ids) => { let b = null, bd = 1e9; for (const k of ids) { const i = L.eidx[k], p = S.ep[i]; if (S.e[i] || !p) continue; const d = V.len(V.sub(p, S.h.x)); if (d < bd) { bd = d; b = p; } } return b; };
    const kindIds = k => L.ents.filter(e => e.k === k && e.m && e.m.indexOf(m.as || m.id) >= 0).map(e => e.id);
    // もっていなければ いちばん近い 実を とりに、もっていれば 的の ほうを むいて なげる
    function hurl(S, tp, r, nuts) {
      const h = S.h, inp = { sx: 0, sy: 0, b: 0 }; if (!h.car) { const p = near(S, nuts || kindIds('nut')); if (p) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; } return inp; }
      let bn = null, bl = 5.5; for (const i of S.act) { const e = L.ents[i]; if (e.arm !== 'throw' || S.e[i] || !S.ep[i]) continue; const l = V.len(V.sub(S.ep[i], h.x)); if (l < bl) { bl = l; bn = S.ep[i]; } } if (bn) tp = bn; const d = V.sub(tp, h.x), f = E.projT(d, h.up), a = V.dot(V.norm(f), h.fw); if (V.len(d) > r || a < 0.9) { const o = go(S, tp, { stop: 0.05, mag: V.len(d) > r ? 1 : 0.45 }); inp.sx = o.sx; inp.sy = o.sy; } else if (!(S.pb & B.S)) inp.b |= B.S; return inp;
    }
    // 平らな 台：12の 向きから、ふちを こえず、あいてから いちばん 遠くなる ほうへ
    function flee(S, from, e) { const h = S.h, bi = e.bi, c = S.xf[bi].p, R = (e.rim || 11) - 0.4, u = E.bossUp(S), a = E.perp(u), b = V.cross(u, a); let best = null, bs = -1e9; for (let k = 0; k < 12; k++) { const w = k / 12 * Math.PI * 2, q = V.add(h.x, V.add(V.mul(a, Math.cos(w) * 5), V.mul(b, Math.sin(w) * 5))), r = V.len(E.vec.sub(V.sub(q, c), V.mul(u, V.dot(V.sub(q, c), u)))), s = V.len(V.sub(q, from)) - Math.max(0, r - R) * 6 - (e.pits || []).reduce((n, z) => { const w = V.add(c, V.mv(S.xf[bi].R, [z[0], 0, z[1]])), m = V.mul(V.add(h.x, q), 0.5), f = y => V.len(E.projT(V.sub(y, w), u)); return n + (Math.min(f(m), f(q)) < z[2] + 0.3 ? 6 : 0); }, 0); if (s > bs) { bs = s; best = q; } } return go(S, best, { stop: 0.1 }); }
    function flatBoss(S, bo, e) {
      const h = S.h, inp = { sx: 0, sy: 0, b: 0 }, bp = E.bossPos(S), dd = V.len(V.sub(bp, h.x)); e = E.bossE(S); const set = o => { inp.sx = o.sx; inp.sy = o.sy; }, W = l => V.add(S.xf[e.bi].p, V.mv(S.xf[e.bi].R, l));
      // しょうげきの わ：むかって 走ると、すれちがいが みじかくて とびこえやすい
      const ringJump = () => { if (bot.rj > 0) { bot.rj--; if (h.on < 0 && V.dot(h.v, h.up) > 0) inp.b |= B.J; } bot.rv = Math.max(e.rs || 12, Math.min(24, (bo.ring - (bot.rl || 0)) * 60)); bot.rl = bo.ring; if (bo.st !== 'land' || !(bo.ring > 0)) return; const g = E.bossGround(S, bo.d), q = V.sub(h.x, g), t = V.sub(q, V.mul(h.up, V.dot(q, h.up))), ds = V.len(t); if (bo.nr >= 3 && h.on < 0 && V.dot(h.v, h.up) < 0.5 && h.scd <= 0 && !(S.pb & B.S) && ds - (bo.ring - 10) > -1.2) inp.b |= B.S; if (bo.nr >= 2 && ds < 4.6) { set(flee(S, bp, e)); if (h.on < 0) return; } for (let k = 0; k < (bo.nr || 1); k++) { const gap = ds - (bo.ring - 5 * k); if (gap > -1 && gap < 9 && bo.ring - 5 * k > 0) { if (ds > (bo.nr >= 2 ? 4.6 : 3.4)) set(go(S, g)); const vr = bot.rv - V.dot(h.v, V.norm(t)); if (gap / Math.max(1, vr) < 0.26 && h.on >= 0 && !(S.pb & B.J)) { inp.b |= B.J; bot.rj = 16; } return; } } };
      if (e.phs) { const c = W([0, 0, 0]), r0 = Math.hypot(h.x[0] - c[0], h.x[2] - c[2]); if (r0 > (e.rim || 11) + 1.5) { set(go(S, V.add(c, V.mul(h.up, 2)))); ringJump(); if (r0 > (e.rim || 11) + 1.5) set(go(S, V.add(c, V.mul(h.up, 2)))); return inp; } } // ふちへ ふきとばされたら、まず まんなかへ もどる
      const relight = () => { if (!e.needLit || S.flag['lanterns' + e.needLit]) return false; let b = null, bd = 1e9; for (const i of S.act) { const q = L.ents[i]; if (q.k !== 'lantern' || q.grp !== e.needLit || S.lit.indexOf(i) >= 0) continue; const d = V.len(V.sub(S.ep[i], h.x)) + (V.len(V.sub(S.ep[i], bp)) < 5 && bo.st !== 'stun' ? 20 : 0); if (d < bd) { bd = d; b = S.ep[i]; } } if (!b) return false; set(go(S, b, { stop: 0.05 })); return true; };
      if (bo.st === 'stun' && relight()) return inp;
      if (bo.st === 'stun') { let tg = bp; for (const r of e.rocks || []) { const q = W(r), f = V.sub(bp, h.x), l = V.len(f), n = V.mul(f, 1 / (l || 1)), t = V.sub(q, h.x), al = V.dot(t, n); if (al > 0 && al < l && V.len(V.sub(t, V.mul(n, al))) < 2.4 && al < 4.5) { const s = V.cross(h.up, n), sg = V.dot(t, s) >= 0 ? -1 : 1; tg = V.add(q, V.mul(s, 3.4 * sg)); } } set(go(S, tg, { stop: 0.5 })); if (dd < 3.1 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; return inp; }
      if (bo.st === 'dead' || bo.st === 'gone' || bo.st === 'hurt') { if (bo.st === 'hurt') set(flee(S, bp, e)); return inp; }
      const dodge = p => { const c = W([0, 0, 0]), a = V.sub(h.x, p), t = E.projT(a, h.up), s = V.cross(h.up, t), q = V.add(h.x, V.add(V.mul(t, 3), V.mul(s, 4))); set(go(S, V.len(E.vec.sub(q, V.add(c, V.mul(h.up, V.dot(V.sub(q, c), h.up))))) > (e.rim || 11) ? V.add(c, V.mul(h.up, 2)) : q)); };
      const burs = () => { for (const o of S.pr || []) if (o.k === 'bur' && V.len(V.sub(o.p, h.x)) < 7) { dodge(o.p); return true; } return false; };
      if (e.bk === 'moth') { if (h.hk) { if (h.hk < 0) inp.b |= B.S; return inp; } if (bo.st === 'aim') { if (dd > 13) { set(go(S, bp)); return inp; } const o = go(S, bp, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; if (!(S.pb & B.S)) inp.b |= B.S; return inp; } if (!burs()) { const a = S.f / 70, c = W([Math.cos(a) * 6, 2, Math.sin(a) * 6]); set(go(S, c)); } return inp; }
      if (e.bk === 'eel') { const tv = (S.tv && S.tv[e.grp]) || 0, tg = S.td && S.td[e.grp]; if (tg) { if (tv < 0.9) { if (!burs()) return inp; return inp; } return inp; } const vs = kindIds('valve').map(k => L.eidx[k]).filter(i => L.ents[i].grp === e.grp); let b = null, bd = 1e9; for (const i of vs) { const d = V.len(V.sub(S.ep[i], h.x)) - V.len(V.sub(S.ep[i], bp)) * 0.4; if (d < bd) { bd = d; b = i; } } if (burs() && V.len(V.sub(S.ep[b], h.x)) > 3) return inp; const bi = L.ents[b].bi, up = V.dot(V.sub(S.ep[b], h.x), h.up); set(go(S, S.ep[b], { stop: 0.4 })); if (V.len(V.sub(S.ep[b], h.x)) < 1.9 && h.scd <= 0 && !(S.pb & B.S) && !(S.vl > S.f)) inp.b |= B.S; if ((up > 0.9 || (h.on >= 0 && h.on !== bi && V.len(E.projT(V.sub(S.ep[b], h.x), h.up)) > 2.6)) && !(S.pb & B.J)) inp.b |= B.J; return inp; }
      if (e.bk === 'horse') { if (S.sl > 0.6) { set(go(S, bp, { stop: 0.3 })); if (dd < 3.3 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; return inp; } let b = null, bd = 1e9; for (const k of kindIds('slowb')) { const p = S.ep[L.eidx[k]], d = V.len(V.sub(p, h.x)); if (d < bd) { bd = d; b = p; } } set(go(S, b, { stop: 0.05 })); if (dd < 4.5 && h.on >= 0 && !(S.pb & B.J)) inp.b |= B.J; return inp; }
      if (e.deck && (bo.st === 'walk' || bo.st === 'aim' || bo.st === 'charge' || bo.st === 'land' || bo.st === 'jump') && h.x[1] < W([0, 3.4, 0])[1]) { const f = (S.fs | 0) ? 0 : 1; if (h.on >= 0 && L.bodies[h.on].bnc) return inp; if (h.on < 0 && V.dot(h.v, h.up) > 1) { set(go(S, W([0, 5, 0]))); return inp; } let b = null, bd = 1e9; L.bodies.forEach((q, i) => { if (!q.bnc || q.m !== L.bodies[e.bi].m && String(q.m) !== String(L.bodies[e.bi].m)) return; const d = V.len(V.sub(S.xf[i].p, h.x)); if (d < bd) { bd = d; b = S.xf[i].p; } }); if (h.on >= 0 && f !== 1 && bd < 8 && !(S.pb & B.J)) { inp.b |= B.J; return inp; } if (b) set(go(S, b, { stop: 0.05 })); return inp; }
      if (e.deck && h.on >= 0 && bo.st !== 'stun' && bo.st !== 'hurt' && bo.st !== 'dead') { const g = E.bossGround(S, bo.d), sf = S.fs | 0; ringJump(); if ((bo.st === 'walk' || bo.st === 'aim') && dd < 9 && dd > 3 && bo.t < 1.4 && !(S.pb & B.J)) inp.b |= B.J; else if (dd > 7) set(go(S, bp)); else if (dd < 4.5) set(flee(S, bp, e)); void g; void sf; return inp; }
      if (e.bk === 'cat') { const c = W([0, 0, 0]);
        if (h.on === e.bi && !(S.pb & B.J) && !((bo.st === 'aim' || bo.st === 'jump') && h.pw && h.pw.k === 'frost') && V.len(V.sub(h.x, c)) < 9) bot.hop = 14; if (bot.hop > 0) { bot.hop--; inp.b |= B.J; } if (bo.st === 'jump' && bo.t < 0.9 && S.ice && S.ice.some(q => V.len(V.sub(q.p, bo.mk)) < 2.7)) { set(go(S, V.add(c, V.mul(h.up, 2)))); return inp; }
        if (bo.st === 'aim' || bo.st === 'jump') { if (!h.pw || h.pw.k !== 'frost') { const p = near(S, kindIds('power')); if (p) set(go(S, p)); return inp; } const f = V.norm(E.projT(V.sub(bo.mk, c), h.up)), sd = V.cross(h.up, f), q = V.add(V.add(V.sub(bo.mk, V.mul(f, 2.5)), V.mul(sd, S.f % 40 < 20 ? 1.2 : -1.2)), [0, 0, 0]); set(go(S, q, { stop: 0.05 })); return inp; }
        if (!h.pw || h.pw.k !== 'frost' || h.pw.t < 8) { const p = near(S, kindIds('power')); if (p) { set(go(S, p)); return inp; } } set(go(S, V.add(c, V.mul(h.up, 2)), { stop: 1.2 })); return inp; }
      if (e.bk === 'box') { const dr = E.roomDir(S, e.room); let pl = null, pd = 1e9; for (const i of S.act) { const q = L.ents[i]; if (q.k !== 'garrow' || q.grp !== e.room || V.dot(q.to3, dr) > -0.5) continue; const d = V.len(V.sub(S.ep[i], h.x)) - V.len(V.sub(S.ep[i], bp)) * 0.7; if (d < pd) { pd = d; pl = S.ep[i]; } }
        ringJump(); if (h.on < 0) return inp; if (!pl) return inp; const d = V.sub(pl, h.x), l = V.len(d), wait = bo.hp < bo.hp0 && !(bo.st === 'aim' && bo.t < 0.5) && bo.st !== 'jump'; if (wait && dd < 5) { const away = V.norm(E.projT(V.sub(h.x, bp), h.up)); set(go(S, V.add(h.x, V.add(V.mul(away, 5), V.mul(V.cross(h.up, away), 4))))); return inp; } if (wait) { if (l > 3) set(go(S, pl)); return inp; } set(go(S, pl, { stop: 0.05 })); return inp; }
      if (e.dark && bo.st !== 'charge') { let b = null, bs = 1e9; for (const i of S.act) { const q = L.ents[i]; if (q.k !== 'spotsw') continue; const cd = S.sp && S.sp[i] > 0 ? 40 : 0, s = V.len(V.sub(S.ep[i], h.x)) + cd - V.len(V.sub(S.ep[i], bp)) * 0.5; if (s < bs) { bs = s; b = i; } } const q = L.ents[b], sw = S.ep[b], out = V.norm(E.projT(V.sub(sw, q.sp), h.up)), std = V.add(sw, V.mul(out, 2.0)), db = V.len(E.projT(V.sub(bp, q.sp), h.up)) * 1; const pl = V.sub(bp, q.sp), pln = V.len(V.sub(pl, V.mul(h.up, V.dot(pl, h.up)))); void db; if (pln < q.r - 0.3 && !(S.sp && S.sp[b] > 0)) set(go(S, sw, { stop: 0.05 })); else if (dd < 3.6) set(flee(S, bp, e)); else set(go(S, std, { stop: 0.4 })); return inp; }
      if (e.gale && (bo.st === 'aim' || bo.st === 'blow')) { let b = null, bd = 1e9; for (const r of e.rocks) { const q = W(r), f = V.norm(E.projT(V.sub(q, bp), h.up)), p = V.add(q, V.mul(f, 2.1)), d = V.len(V.sub(p, h.x)); if (d < bd) { bd = d; b = p; } } set(go(S, b, { stop: 0.15 })); return inp; }
      if (e.pits && bo.st === 'walk' && dd < 5) { set(flee(S, bp, e)); return inp; }
      if (e.pits && (bo.st === 'walk' || bo.st === 'aim')) { let b = null, bs = 1e9; for (const q of e.pits) { const w = W([q[0], 1.5, q[1]]), f = V.norm(E.projT(V.sub(w, bp), h.up)), p = V.add(w, V.mul(f, q[2] + 1.1)), s = V.len(V.sub(p, h.x)) + (V.len(V.sub(w, bp)) < 5 ? 12 : 0) + Math.max(0, V.len(V.sub(w, bp)) - 9) * 2; if (s < bs) { bs = s; b = p; } } set(go(S, b, { stop: 0.3 })); return inp; }
      if (bo.st === 'aim' || bo.st === 'charge') { const f = V.norm(E.projT(V.sub(h.x, bp), h.up)), s = V.cross(h.up, f), c = W([0, 0, 0]), sg = V.dot(s, V.sub(c, h.x)) >= 0 ? 1 : -1; set(go(S, V.add(h.x, V.mul(s, 6 * sg)))); if (bo.st === 'charge' && dd < 4 && h.on >= 0 && !(S.pb & B.J)) inp.b |= B.J; return inp; }
      if (dd > 4 && relight()) { ringJump(); return inp; }
      if (e.armor) { const from = bo.st === 'jump' ? E.bossGround(S, bo.tg) : bp; if (S.L.ents[bo.i].phs && !h.car && bo.ar > 0) { let b = null, bs = 1e9; for (const k of kindIds('nut')) { const i = L.eidx[k], p = S.ep[i]; if (S.e[i] || !p || (L.ents[i].req && !S.flag[L.ents[i].req])) continue; const s = V.len(V.sub(p, h.x)) + Math.max(0, 7 - V.len(V.sub(p, from))) * 4; if (s < bs) { bs = s; b = p; } } if (b) { let d = V.norm(E.projT(V.sub(b, h.x), h.up)); const aw = E.projT(V.sub(h.x, from), h.up), l = V.len(aw); if (l < 6) { const n = V.norm(aw), sd = V.cross(h.up, n), sg = V.dot(sd, d) >= 0 ? 1 : -1; d = V.norm(V.add(V.mul(d, 0.5), V.add(V.mul(n, (6 - l) * 0.5), V.mul(sd, sg)))); } set(go(S, V.add(h.x, V.mul(d, Math.min(4, V.len(V.sub(b, h.x))))))); } } else if (bo.st === 'jump' || dd < 5 || !(bo.ar > 0)) set(flee(S, from, e)); else { const o = hurl(S, bp, 13); set(o); inp.b |= o.b; } ringJump(); return inp; }
      set(flee(S, bo.st === 'jump' ? E.bossGround(S, bo.tg) : bp, e)); ringJump(); return inp;
    }
    function bossAct(S) {
      if (L.ents[S.boss.i].flat || L.ents[S.boss.i].bk) return flatBoss(S, S.boss, E.bossE(S));
      const bo = S.boss, h = S.h, e = L.ents[bo.i], bi = e.bi, c = S.xf[bi].p, R = L.bodies[bi].r, inp = { sx: 0, sy: 0, b: 0 };
      const bp = E.bossPos(S), hq = V.norm(V.mtv(S.xf[bi].R, V.sub(h.x, c))), rr = V.len(V.sub(h.x, c)), dist = E.geod(bo.d, hq) * rr, dd = V.len(V.sub(bp, h.x));
      if (bo.st === 'stun') {
        const o = go(S, bp, { stop: 0.5 }); inp.sx = o.sx; inp.sy = o.sy;
        if (dd < 3.1 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S;
      } else if (bo.st === 'dead' || bo.st === 'gone') { /* wait for the shard */ }
      else if (e.peg) { // まうらの くい：ボスの はんたいがわに ある くいへ 走って、着いたら ドスン
        const near = Math.abs(dist - bo.ring) < 3.2 || (bo.nr > 1 && Math.abs(dist - (bo.ring - 5)) < 3.2); if (bot.pj > 0 && bot.pi != null) { bot.pj--; if (h.on < 0) { if (bot.pj < 22 && h.pound === 0 && !(S.pb & B.P) && V.dot(h.v, h.up) < 6) inp.b |= B.P; else if (bot.pj >= 22) inp.b |= B.J; } return inp; }
        const bd = bo.st === 'jump' ? bo.tg : bo.d; let b = bot.pk != null && !S.flag[L.ents[bot.pk].fl] && bot.pks === bo.st && bo.st !== 'jump' ? bot.pk : -1, bs = 1e9; if (b < 0) { for (const i of S.act) { const q = L.ents[i]; if (q.k !== 'peg' || q.bi !== bi || S.flag[q.fl]) continue; const n = V.norm(q.l), s = E.geod(n, hq) * R + E.geod(V.mul(n, -1), V.norm(bd)) * R * 1.6 + (E.geod(n, V.norm(bd)) < 0.9 ? 20 : 0) - (S.g.ch[i] > 0 ? 6 : 0) + (bot.pban && bot.pban[i] > S.f ? 40 : 0); if (s < bs) { bs = s; b = i; } } bot.pk = b; bot.pks = bo.st; }
        if (b >= 0) { if (V.len(V.sub(S.ep[b], h.x)) < 1.4) { bot.pw = (bot.pw || 0) + 1; if (bot.pw > 420) { bot.pw = 0; bot.pban = bot.pban || {}; bot.pban[b] = S.f + 1200; bot.pk = null; } } /* 待っても 花が こない くいは あきらめて、べつの くいへ */ const q = L.ents[b], n = V.norm(q.l), l = V.len(V.sub(S.ep[b], h.x)), ph = q.wrap && q.wrap.some(f => S.flag[f]) && !(S.g.ch[b] > 0); if (l > 1.2) { const o = go(S, S.ep[b], { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; } if (l < 2.3 && ph && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; else if (l < 1.3 && !ph && bo.st !== 'jump' && E.geod(V.mul(n, -1), bo.d) < q.boss - 0.12 && h.on >= 0 && !(bo.st === 'land' && near)) { bot.pi = b; bot.pj = 40; bot.pw = 0; inp.b |= B.J; return inp; } }
        if (bo.st === 'land' && bo.ring > 0 && h.on >= 0 && near && !(S.pb & B.J)) bot.hop = 14; if (dd < 4.5) { const o = go(S, V.add(h.x, V.mul(V.norm(V.sub(h.x, bp)), 6)), { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy; } if (bot.hop > 0) { bot.hop--; inp.b |= B.J; }
      }
      else if (bo.st === 'aim' || bo.st === 'charge') {
        const side = V.norm(V.cross(h.up, V.norm(V.sub(bp, h.x)))); const sg = V.dot(side, V.sub(h.x, c)) >= 0 ? 1 : -1; const o = go(S, V.add(h.x, V.mul(side, 7 * sg)), { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy;
      } else {
        // にげる（ボスのいる向きと逆）
        let away = V.sub(h.x, bp); if (bo.st === 'jump') away = V.sub(h.x, V.add(c, V.mv(S.xf[bi].R, V.mul(bo.tg, R))));
        let ta = V.sub(away, V.mul(h.up, V.dot(away, h.up))); if (V.len(ta) < 0.4) away = E.perp(h.up); const run = V.add(h.x, V.mul(V.norm(away), 6)); const o = go(S, run, { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy;
        let near = false; for (let k = 0; k < (bo.nr || 1); k++) if (Math.abs(dist - (bo.ring - 5 * k)) < 3.1) near = true;
        if (bo.st === 'land' && bo.ring > 0 && h.on >= 0 && near) { if (!(S.pb & B.J)) inp.b |= B.J; }
      }
      return inp;
    }
    // ひこう：目ざす点へ むけて、スティックで 曲がる・上下する
    const aeroSteer = (S, inp, tp) => { const h = S.h, up = [0, 1, 0]; const d = h.fd ? V.norm(h.fd) : V.norm(h.fw), dh = V.norm(E.projT(d, up)), tv = V.sub(tp, h.x), th = V.len(E.projT(tv, up)) > 0.05 ? V.norm(E.projT(tv, up)) : dh;
      const s = V.dot(V.cross(dh, th), up), c = V.dot(dh, th); inp.sx = Math.max(-1, Math.min(1, -(c < 0 ? (s >= 0 ? 1 : -1) : s) * 7)); const err = V.dot(V.norm(tv), up) - V.dot(d, up); inp.sy = Math.max(-1, Math.min(1, -err * 7)); return inp; };
    // 切りかえした すぐあとに とぶと 横宙返りに なる：ふつうに とびたい ときは その すこし あとに
    const flips = (S, i) => { const h = S.h, m = Math.hypot(i.sx, i.sy) || 1; return S.f - h.sf <= E.K.SF_F || (S.f - h.sr <= 14 && (i.sx * h.sx + i.sy * h.sy) / m < -0.4); };
    // こおりの 場所の しかけ（frost.js）を つかう 手順
    // つるつるの 上：止まれる はやさを こえないように 走る
    function slide(S, p, vend) { const h = S.h, up = h.up, t = V.sub(V.sub(p, h.x), V.mul(up, V.dot(V.sub(p, h.x), up))), l = V.len(t), acc = 70 * (S.g ? E.vec.clamp(L.bodies[h.on >= 0 ? h.on : 0].fr, 0.03, 1) : 1); const d3 = V.len(V.sub(p, h.x)), v = Math.min(7.4, Math.sqrt((vend || 0) * (vend || 0) + 1.3 * acc * Math.max(0, d3 - 0.25))); const w = V.mul(t, l > 1e-3 ? v / l : 0), hv = V.sub(h.v, V.mul(up, V.dot(h.v, up))), e = V.sub(w, hv); const k = V.add(hv, V.mul(e, 1)), m = V.len(k); void m; return stick(S, V.len(e) > 0.6 && h.on >= 0 && L.bodies[h.on].fr < 0.2 ? V.add(w, V.mul(e, 1.2)) : w, Math.min(1, Math.max(0.12, V.len(w) / 7.4))); }
    function frost(S, st, inp, next, k) {
      const h = S.h, g = S.g, z = g.z || {}, { set, E_, dist, spin, hit } = k; const walk = (p, o) => set(h.on >= 0 && L.bodies[h.on].fr < 0.2 ? slide(S, p, (o && o.v) || 0) : go(S, p, o));
      if (st.vat) { if (Math.abs((g.v[st.vat] || 0) - st.v) < 0.02) { next(); return 1; } return inp; }
      if (st.spin1) { if (bot.sf > 30) { next(); return 1; } if (bot.sf > 6) spin(); return inp; }
      if (st.hold) { if (S.flag[st.fl]) { next(); return 1; } set(slide(S, pt(S, m.pts[st.hold]), 0)); if (bot.sf > 240) { bot.sf = 0; while (bot.i > 0 && !route[bot.i].spin1) bot.i--; if (bot.i > 0) bot.i--; } return inp; }
      if (st.glide) { const i = E_(st.to), p = S.ep[i]; if (bot.glf !== S.f && S.ev.some(e => e[0] === 'glimlost')) { bot.glf = S.f; bot.i = route.findIndex(r => r.grpAt != null && !S.flag[L.ents[E_(r.to)].fl]); bot.sf = 0; return 1; } if (S.e[i] || !p) { next(); return 1; }  set(slide(S, p, 7)); if (h.on >= 0) for (const b of L.bodies) { if (b.g !== 0 || !S.bOn[b.i] || h.on !== 0 && b.r > 3) continue; const d = V.sub(S.xf[b.i].p, h.x), l = V.len(d); if (l < 4.2 && V.dot(V.norm(h.v), V.norm(d)) > 0.75 && !(S.pb & B.J)) bot.jh = 16; } if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } return inp; }
      if (st.shake) { const i = E_(st.shake), e = L.ents[i], done = e.fl ? (st.frz ? !S.flag[e.fl] : S.flag[e.fl]) : z.sn && z.sn.some(s => s.f === i); if (done) { next(); return 1; } const d = dist(i); if (d > (st.air ? 3.0 : (e.at || 2.6) - 0.5)) walk(S.ep[i], { stop: 0.4 }); else spin(); if (d < 5.5 && !st.air && e.k === 'fir') spin(); if (st.air) { const t = V.sub(S.ep[i], h.x), f = V.len(E.projT ? V.sub(t, V.mul(h.up, V.dot(t, h.up))) : t); if (f < 2.2) { inp.sx = inp.sy = 0; if (h.on >= 0 && !(S.pb & B.J)) bot.jh = 18; if (h.on < 0 && d < 3.2) spin(); } if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } } else if (d > 5) reflex(S, inp); return inp; }
      if (st.plate) { const i = E_(st.plate); if (S.flag[L.ents[i].fl]) { next(); return 1; } set(slide(S, S.ep[i], 0)); if (dist(i) > 4) reflex(S, inp); if (st.redo && bot.sf > 700) { while (bot.i > 0 && !route[bot.i].kick) bot.i--; bot.sf = 0; } return inp; }
      if (st.kick) { // 雪だんごの うしろへ まわって、印の ほうへ おす
        const i = E_(st.kick), q = z.pk && z.pk[i], tp = S.ep[E_(st.at)]; if (!q) return inp; if (q.d) { bot.ks = 1; return inp; } if (q.t > 0 || (bot.ks && !q.d)) { bot.ks = 0; next(); return 1; } const c = S.ep[i]; if (!c) return inp; const n = E.entUp(S, L.ents[i].i), nn = V.norm(V.sub(c, S.xf[L.ents[i].bi].p)); void n; const gd = E.projT(V.sub(tp, c), nn), R = L.bodies[L.ents[i].bi].r, back = V.sub(c, V.mul(gd, 3.0)), dv = V.sub(c, h.x), l = V.len(dv), al = V.dot(E.projT(dv, nn), gd); void R;
        if (al > 0.985 && l < 5 && l > 1.2) { bot.kr = 1; } if (bot.kr && al > 0.93) { set(slide(S, V.add(c, V.mul(gd, 3)), 7)); return inp; } bot.kr = 0; let p = back; if (al < 0.3 && l < 4.5) { const s = V.cross(nn, gd), sg = V.dot(s, dv) > 0 ? -1 : 1; p = V.add(back, V.mul(s, 4 * sg)); } set(slide(S, p, 0)); reflex(S, inp); if (l < 3) inp.b &= ~B.S; return inp; }
      if (st.push) { // 雪だまを うしろから おす。たりなければ 回り道、大きすぎたら あつい 所へ
        const i = E_(st.push), q = z.sb && z.sb[i], vl = (st.vents || [st.vent]).map(v => L.ents[E_(v)]).filter(v => !S.flag[v.fl]); const w = vl.find(v => q && q.r >= v.lo && q.r <= v.hi - 0.05) || vl.find(v => q && q.r < v.lo) || vl[0]; if (!w || (st.n && st.vents.length - vl.length >= st.n)) { bot.pv = 0; next(); return 1; } if (!q || q.t > 0 || !S.ep[i]) { bot.pv = 0; return inp; } const bi = w.bi, R = L.bodies[bi].r, c = S.ep[i], cc = S.xf[bi].p, n = V.norm(V.sub(c, cc)); let tp = S.ep[w.i]; if (q.r > w.hi - 0.04) { if (!bot.pv && st.hot2 && q.r < 1.45) tp = S.ep[E_(st.hot2)]; else if (st.hot) tp = S.ep[E_(st.hot)]; if (V.len(V.sub(tp, c)) < q.r + 0.8) tp = V.add(tp, V.mul(E.perp(n), 1.6)); } else if (q.r < w.lo && V.len(V.sub(tp, c)) < 7) { bot.pv = 0; tp = V.add(c, V.mul(E.projT(V.sub(c, tp), n), 5)); } else if (st.via && !bot.pv) { const v = pt(S, m.pts[st.via]); tp = v; if (V.len(V.sub(v, c)) < 5 || q.r > w.lo + 0.15) bot.pv = 1; }
        let gd = E.projT(V.sub(tp, c), n); for (const b of L.bodies) { if (b.g !== 0 || !S.bOn[b.i] || b.r > 3) continue; const d = V.sub(S.xf[b.i].p, c), l = V.len(d); if (l < b.r + q.r + 3 && V.dot(E.projT(d, n), gd) > 0.6) { const s = V.cross(n, gd), sg = V.dot(s, d) > 0 ? -1 : 1; gd = V.norm(V.add(V.mul(gd, 0.35), V.mul(s, sg))); } } for (const j of S.act) { const e = L.ents[j]; if (e.k !== 'hotp' || q.r > w.hi - 0.04) continue; const d = V.sub(S.ep[j], c), l = V.len(d); if (l < e.rad + 2.6 && V.dot(E.projT(d, n), gd) > 0.45) { const s = V.cross(n, gd), sg = V.dot(s, d) > 0 ? -1 : 1; gd = V.norm(V.add(V.mul(gd, 0.35), V.mul(s, sg))); } }
        { const W = V.sub(V.mul(gd, Math.min(6, 2 + V.len(V.sub(tp, c)) * 0.6)), V.mul(V.mv(S.xf[bi].R, q.v), 0.75)); if (V.len(W) > 1.2) gd = E.projT(W, n); } const dv = V.sub(c, h.x), l = V.len(dv), dt = V.len(E.projT(dv, n)) ? E.projT(dv, n) : gd, al = V.dot(dt, gd), s = V.cross(n, gd), side = V.dot(dv, s); const near2 = V.len(V.sub(tp, c)) < 2.4; if (al > 0.78) { set(go(S, V.add(h.x, V.add(V.mul(gd, 4), V.mul(s, side * 3.4))), { stop: 0.05 })); if (near2) { inp.sx *= 0.55; inp.sy *= 0.55; } } else { const sg = side > 0 ? -1 : 1, bk = al > 0.1 ? 1 : 0; set(go(S, V.add(c, V.add(V.mul(gd, -(q.r + 1.3)), V.mul(s, (bk ? 0.3 : q.r + 1.7) * sg))), { stop: 0.05 })); } void l; reflex(S, inp); if (l < q.r + 2.4) inp.b &= ~B.S; return inp; }
      if (st.shot) { // カーリング：石の うしろへ まわり、近ければ からだで、遠ければ スピンで うつ。のこりが みじかければ いちど はなす
        const i = E_(st.shot), q = z.sb && z.sb[i], e = L.ents[i]; let tp = S.ep[E_(st.at)]; if (st.via) { const v = pt(S, m.pts[st.via]); if (!q || q.t > 0) bot.kv = 0; else if (S.ep[i] && V.len(V.sub(S.ep[i], v)) < 2.4) bot.kv = 1; if (!bot.kv) tp = v; } if (S.flag[L.ents[E_(st.at)].fl]) { next(); return 1; } if (!q || q.t > 0 || !S.ep[i] || V.len(q.v) > 0) { bot.kr = 0; return inp; } const c = S.ep[i], cc = S.xf[e.bi].p, n = V.norm(V.sub(c, cc)), R = L.bodies[e.bi].r + 0.45, ang = Math.acos(E.vec.clamp(V.dot(n, V.norm(V.sub(tp, cc))), -1, 1)) * R, far = ang > 13.5, gd = E.projT(V.sub(tp, c), n), dv = V.sub(c, h.x), l = V.len(dv), al = V.dot(E.projT(dv, n), gd), s = V.cross(n, gd), side = V.dot(dv, s);
        if (al > 0.97 && l < 4.6 && l > 1.4) bot.kr = 1; if (bot.kr && al > 0.9) { set(go(S, V.add(h.x, V.add(V.mul(gd, 4), V.mul(s, side * 4))), { stop: 0.05 })); if (far && l < 2.2 && al > 0.985) spin(); inp.b &= far ? ~0 : ~B.S; return inp; } bot.kr = 0; const bk = al > 0.2 && l < 6; set(go(S, V.add(c, V.add(V.mul(gd, -3.4), V.mul(s, (al < 0.2 && l < 5 ? 3 : 0) * (side > 0 ? -1 : 1)))), { stop: 0.4 })); void bk; if (l > 5) reflex(S, inp); return inp; }
      if (st.dig) { const i = E_(st.dig); if (S.e[i]) { next(); return 1; } walk(S.ep[i], { stop: 1.2 }); if (dist(i) < 2.4) spin(); else if (dist(i) > 4) reflex(S, inp); return inp; }
      if (st.dive) { const i = E_(st.dive), e = L.ents[i]; if (S.flag[e.fl]) { if (h.on >= 0) { bot.pj = 0; next(); return 1; } return inp; } const t0 = S.t; const lead = h.on < 0 ? 0 : 0.42; S.t = t0 + lead; const p = E.entPos(S, i); S.t = t0; const l = V.len(V.sub(p, h.x)); if (bot.pj > 0) { set(go(S, p, { stop: 0.3 })); hit(); return inp; } if (l > 1.25) { set(slide(S, p, e.w ? Math.abs(e.w * (e.r || 0)) : 0)); reflex(S, inp); } else hit(); return inp; }
      if (st.side) { const b = L.idx[st.side], y = V.dot(V.sub(h.x, S.xf[b].p), V.mv(S.xf[b].R, [0, 1, 0])) * st.to; if (y > 0.8 && h.on >= 0) { next(); return 1; } const c = S.xf[b].p; let o = V.sub(h.x, c); o = V.sub(o, V.mul(h.up, V.dot(o, h.up))); if (Math.abs(V.dot(h.up, [0, 1, 0])) < 0.9) { set(stick(S, [0, st.to, 0], 0.7)); return inp; } set(stick(S, V.len(o) > 0.5 ? o : E.perp(h.up), 0.9)); reflex(S, inp); return inp; }
      if (st.lever) { const i = E_(st.lever), e = L.ents[i]; if ((z.lv && z.lv[e.lv] | 0) === st.n) { next(); return 1; } set(go(S, S.ep[i], { stop: 1.4 })); if (dist(i) < 2.4 && !(z.lc > S.t)) spin(); return inp; }
      if (st.board) { if (h.rl) { next(); return 1; } const p = pt(S, m.pts[st.board]); set(go(S, p, { stop: 0.05 })); reflex(S, inp); return inp; }
      if (st.rideto) { if (h.on >= 0 && L.bodies[h.on].id === st.rideto) { next(); return 1; } if (h.rl) { dodge(S, inp); if (st.lev) { const i = E_(st.lev), e = L.ents[i]; if ((z.lv && z.lv[e.lv] | 0) !== st.n && dist(i) < 3.6) spin(); } } else if (h.on < 0) set(go(S, V.add(S.xf[L.idx[st.rideto]].p, [0, 1, 0]), { stop: 0.3 })); return inp; }
      if (st.ring) { const i = E_(st.ring); if (st.lau) { if (h.lau) { bot.launched = true; return inp; } if (bot.launched) { if (h.on >= 0) { next(); return 1; } return inp; } } else if (S.e[i]) { next(); return 1; } if (!h.rl) { if (h.on >= 0) { while (bot.i > 0 && !route[bot.i].board) bot.i--; bot.sf = 0; } return inp; }
        const R = E_(st.rl), r = h.rl, q = S.ep[i]; if (r.i !== R && r.j < 0) { const want = L.ents[R], t = V.norm(h.v), sd = V.cross(t, [0, 1, 0]), c = want.ct, out = V.sub(h.x, c), me = V.len([out[0], 0, out[2]]), to = V.len([want.P[0][0] - c[0], 0, want.P[0][2] - c[2]]), w = V.mul(V.norm([out[0], 0, out[2]]), to > me ? 1 : -1); void sd; set(stick(S, w, 1)); if (r.y <= 0 && !(S.pb & B.J)) bot.jh = 14; } else { dodge(S, inp); if (st.hop && q && V.len(V.sub(q, h.x)) < 5 && r.y <= 0 && !(S.pb & B.J)) bot.jh = 14; } if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } return inp; }
      return null;
    }
    const dodge = (S, inp) => { const h = S.h; for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'drift' || S.e[i] || !S.ep[i]) continue; if (V.len(V.sub(S.ep[i], h.x)) < 2.7 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; } };
    // 場所ごとの しかけ（gimmicks.js）を つかう 手順。すすんだら 1、入力を きめたら それ、かかわりなければ null
    function gimmick(S, st, inp, next) {
      const h = S.h, g = S.g, set = o => { inp.sx = o.sx; inp.sy = o.sy; }, E_ = id => L.eidx[id], dist = i => V.len(V.sub(S.ep[i] || h.x, h.x)), spin = () => { if (h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; };
      const hit = () => { if (bot.pj > 0) { bot.pj--; if (h.on < 0 && bot.pj < 22) { if (h.pound === 0 && !(S.pb & B.P) && V.dot(h.v, h.up) < 6) inp.b |= B.P; } else if (h.on >= 0 && bot.pj > 34) inp.b |= B.J; else if (h.on < 0) inp.b |= B.J; } else if (h.on >= 0 && h.pound === 0) { bot.pj = 40; inp.b |= B.J; } }; // その場で とんで ドスン
      if (L.gm.fz) { const q = frost(S, st, inp, next, { set, E_, dist, spin, hit }); if (q) return q; }
      if (st.flag) { if (S.flag[st.flag] && (!st.v || (g.v[st.flag] || 0) > 0.98)) { next(); return 1; } return inp; }
      if (st.peg) { const i = E_(st.peg), e = L.ents[i]; if (S.e[i] || (e.fl && S.flag[e.fl])) { if (h.on >= 0 && h.pound === 0) { bot.pj = 0; bot.pi = null; next(); return 1; } return inp; } const d = dist(i); if (d < 2.3 && e.wrap && !(g.ch[i] > 0) && e.wrap.some(f => S.flag[f])) { spin(); return inp; } if (d > 1.3 && !(bot.pj > 0)) { set(go(S, S.ep[i], { stop: 0.05 })); reflex(S, inp); } else hit(); return inp; }
      if (st.soak) { if (h.pw && h.pw.k === 'wet') { next(); return 1; } set(go(S, S.ep[E_(st.soak)] || E.entPos(S, E_(st.soak)), { stop: 0.05 })); reflex(S, inp); return inp; }
      if (st.water) { const i = E_(st.water), e = L.ents[i]; if (S.flag[e.fl]) { next(); return 1; } if (h.pw && h.pw.k === 'wet') { const d = dist(i); set(go(S, S.ep[i], { stop: 0.4 })); if (d < 2.7) spin(); else reflex(S, inp); return inp; } if (st.rain) { const cl = L.ents.find(q => q.k === 'cloud' && S.act.indexOf(q.i) >= 0); if (dist(i) > 1.8) { set(go(S, S.ep[i], { stop: 0.4 })); reflex(S, inp); } void cl; return inp; } if (bot.i > 0) { while (bot.i > 0 && !route[bot.i].soak) bot.i--; bot.sf = 0; return 1; } return inp; } // こぼしたら 池から
      if (st.catch) { const i = E_(st.catch), e = L.ents[i], t = g.th[i]; if (S.flag[e.fl] || (st.n && t && t.n >= st.n && !(t.d > 0))) { next(); return 1; } if (!S.ep[i] || (t && t.d > 0)) return inp; set(go(S, S.ep[i], { stop: 0.05 })); if (dist(i) < 2.4) spin(); else reflex(S, inp); return inp; }
      if (st.core) { const b = L.idx[st.core]; if (h.on === b) { next(); return 1; } const c = S.xf[b].p; if (h.on >= 0 && !(S.pb & B.J) && bot.sf % 60 > 8) bot.jh = 22; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } void c; return inp; } // 中の かべから しんへ：いちばん 高い 所で「した」が いれかわる
      if (st.roll) { const b = L.idx[st.on], k = g.v[st.roll] || 0, c = S.xf[b].p, top = V.add(c, [0, L.bodies[b].r, 0]); if (k >= (st.k || 0.985)) { next(); return 1; }
        if (h.on === b || (h.on < 0 && V.len(V.sub(h.x, c)) < 7 && bot.jumped)) { bot.jumped = true; const side = V.sub(h.x, top), s = V.sub(side, V.add(V.mul(st.d, V.dot(side, st.d)), [0, side[1], 0])), a = V.dot(side, st.d); const n = V.norm(E.vec.sub(L.bodies[b].roll.d, [0, 0, 0])); void n; set(go(S, V.add(h.x, V.add(V.mul(st.d, 6 - Math.max(-1, Math.min(2.4, a)) * 2.3), V.mul(s, -2.2))), { stop: 0.05 }));
          for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'drift' || S.e[i] || !S.ep[i]) continue; const d = V.sub(S.ep[i], h.x), f = V.dot(d, st.d); if (f > -0.5 && V.len(d) < 2.4) spin(); }
          return inp; }
        if (h.on >= 0) { const d = V.len(V.sub(c, h.x)); set(go(S, top, { stop: 0.05 })); if (d < L.bodies[b].r + 3.4 && !(S.pb & B.J)) bot.jh = 14; reflex(S, inp); } else set(go(S, top, { stop: 0.05 })); if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } return inp; }
      if (st.blow) { const i = E_(st.blow), e = L.ents[i]; if (g.t[e.v] === 1 && (st.down ? (g.v[e.v] || 0) > 0.5 : 1)) { next(); return 1; } if (g.t[e.v] === 1) return inp; const d = dist(i); set(go(S, S.ep[i], { stop: 0.6 })); if (d < 2.4) spin(); else reflex(S, inp); return inp; }
      if (st.ride2) { const b = L.idx[st.on]; if (h.on !== b && h.on >= 0) { while (bot.i > 0 && !route[bot.i].blow) bot.i--; bot.sf = 0; bot.jumped = false; return 1; } const k = g.v[st.ride2] || 0; if (st.k < 0.5 ? k <= st.k && !g.t[st.ride2] : k >= st.k) { next(); return 1; } set(go(S, S.xf[b].p, { stop: 0.4 })); return inp; }
      if (st.aim) { const i = E_(st.aim), e = L.ents[i]; if (h.lau) { bot.launched = true; return inp; } if (bot.launched) { if (h.on >= 0) next(); return inp; } const d = V.sub(S.ep[i], h.x), l = V.len(d), tt = (S.t + Math.max(0, (l - 1.5) / 7)) / e.cyc, ok = Math.floor(tt) % e.tos.length === st.n && Math.floor(tt + 0.12 / e.cyc) === Math.floor(tt) && (tt % 1) > 0.05; if (l > 3.4 || ok) set(go(S, S.ep[i], { stop: 0.05 })); reflex(S, inp); return inp; } // やじるしが 行きたい ほうを さしたら とびこむ
      if (st.burst) { const i = E_(st.burst); if (S.e[i]) { next(); return 1; } set(go(S, S.ep[i], { stop: 0.4 })); if (dist(i) < 2.3) spin(); return inp; }
      if (st.stab) { if (S.flag[st.fl]) { next(); return 1; } let b = -1, bs = 1e9; if (h.pound || bot.pj > 0) { if (bot.pi != null) hit(); return inp; } for (const k of st.pegs) { const i = E_(k), q = V.sub(V.mul(S.xf[L.ents[i].bi].p, 2), S.ep[i]); for (const w of st.stab) { const j = E_(w); if (S.e[j]) continue; const t0 = S.t, D = dist(i) / 7 + 0.45; S.t = t0 + D; const p = E.entPos(S, j); S.t = t0; const m = V.len(V.sub(p, q)); if (L.ents[i].wrap && !(g.ch[i] > 0) && L.ents[i].wrap.some(f => S.flag[f])) { if (dist(i) < 2.3) { spin(); return inp; } } else if (dist(i) < 1.2 && m < 2.6) { bot.pi = i; hit(); return inp; } const s = dist(i) + m * 2.5; if (s < bs) { bs = s; b = i; } } }
        for (const w of st.stab) { const j = E_(w); if (!S.e[j] && S.ep[j] && dist(j) < 3.4 && h.on >= 0 && !(S.pb & B.J)) bot.hop = 14; } if (bot.hop > 0) { bot.hop--; inp.b |= B.J; } if (b >= 0) set(go(S, S.ep[b], { stop: 0.5 })); return inp; }
      if (st.until) { if (S.flag[st.until]) { next(); return 1; } if (st.gn && ((g.fo || []).length + ((g.n || {})[st.grp] || 0)) < st.gn) { if (Object.keys(g.bf).some(k => g.bf[k] < 0)) return inp; bot.i -= st.back; bot.sf = 0; bot.jumped = false; return 1; } const p = target(S, st).p; set(go(S, p, { stop: st.tol || 0.5 })); if (V.len(V.sub(p, h.x)) > 3) reflex(S, inp); if (st.j != null && h.on >= 0 && V.len(V.sub(p, h.x)) < st.j && V.len(V.sub(p, h.x)) > 1.5 && !(S.pb & B.J)) bot.jh = 18; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } return inp; }
      return null;
    }
    bot.act = function (S) {
      const h = S.h, inp = { sx: 0, sy: 0, b: 0 };
      if (S.over || h.dead) return inp;
      if (bot.i >= route.length) return inp;
      if (m.redo) { if (S.cp !== bot.cp) { bot.cp = S.cp; bot.cpi = S.cp < 0 ? 0 : bot.i + (route[bot.i].launch ? 1 : 0); } if (S.ev.some(e => e[0] === 'respawn')) { bot.i = bot.cpi || 0; bot.sf = 0; bot.jumped = false; bot.launched = false; bot.jh = 0; bot.c0 = null; bot.rw = (S.cnt.hurt * 37) % 90; } if (bot.rw > 0) { bot.rw--; return inp; } } // 落ちたら その ばしょの はじめから やりなおす
      const st = route[bot.i]; bot.sf++;
      const nextStep = () => { bot.i++; bot.sf = 0; bot.stayN = 0; bot.jumped = false; bot.launched = false; bot.jh = 0; };
      if (h.lau && !st.launch) { const id = L.ents[h.lau.i].id, k = [1, 2, 3].find(k => route[bot.i + k] && route[bot.i + k].launch && route[bot.i + k].to === id); if (k) { bot.i += k - 1; nextStep(); return bot.act(S); } } // ジャンプの とちゅうで 先の はっしゃ星に ふれた
      if (st.gap) { const c = S.xf[L.idx[st.gap]].p, tx = target(S, { to: st.at }).p, d = V.sub(tx, h.x), D = V.len(d); let ok = true; for (let i = 0; i < L.ents.length; i++) { const e = L.ents[i]; if (e.arm !== 'ride' || !S.ep[i] || V.len(V.sub(S.ep[i], c)) > 12) continue; const w = e.w * E.slowRate(S), p0 = V.sub(S.ep[i], c); for (let t = 0; t < D / 7 + 0.2 && ok; t += 0.08) { const a = w * t, q = [p0[0] * Math.cos(a) + p0[2] * Math.sin(a) , p0[1], p0[2] * Math.cos(a) - p0[0] * Math.sin(a)], me = V.sub(V.add(h.x, V.mul(d, Math.min(1, Math.max(0, t - 0.12) * 7 / D))), c); const R0 = V.len(V.sub(h.x, c)), ml = V.len(me), k = L.bodies[L.idx[st.gap]].k === 's' && ml > 0.1 ? R0 / ml : 1; if (Math.hypot(q[0] - me[0] * k, k === 1 ? 0 : q[1] - me[1] * k, q[2] - me[2] * k) < 2.3) ok = false; } } const back = route[bot.i - 1] && route[bot.i - 1].slow; if ((ok && (!back || S.sl > 1.2)) || bot.sf > 500) { nextStep(); return bot.act(S); } if (back && !(S.sl > 1)) { bot.i--; bot.sf = 0; bot.jumped = false; } return inp; } // まわる てきの すきまを 待つ
      if (st.wait != null) { if (bot.sf <= st.wait) return inp; bot.i++; bot.sf = 0; return bot.act(S); }
      if (bot.sf > (st.max || 2400)) { bot.fail = 'stuck at step ' + bot.i + ' ' + JSON.stringify(st) + ' pos ' + h.x.map(v => v.toFixed(1)); return inp; }
      if (st.gnd && h.on >= 0 && (L.bodies[h.on].id === st.gnd || (bot.sf > 200 && bot.sf % 60 === 0 && V.dot(V.sub(target(S, st).p, h.x), h.up) > 6))) { while (bot.i > 0 && route[bot.i].gnd) bot.i--; bot.sf = 0; bot.jh = 0; return inp; } // 下の 地めんへ おちたら、のぼり口から
      if (st.boss) {
        if (S.flag.boss || (st.bq != null && S.flag['bq' + st.bq])) { nextStep(); return inp; }
        const o = bossAct(S); reflex(S, o); return o;
      }
      if (st.melt) {
        const i = L.eidx[st.melt]; if (S.e[i]) { nextStep(); return inp; }
        const p = S.ep[i], d = V.len(V.sub(p, h.x)); const o = go(S, p, { stop: 0.1 }); if (d > (st.at || 2.6)) { inp.sx = o.sx; inp.sy = o.sy; } else if (h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; if (S.cnt.die) reflex(S, inp); return inp;
      }
      if (st.await) { // まつ：うごく ゆかが めあての ばしょに くるまで
        const bi = L.idx[st.await], at = pt(S, m.pts[st.at]); if (V.len(V.sub(S.xf[bi].p, at)) < (st.r || 2.5)) { nextStep(); return bot.act(S); } return inp;
      }
      if (st.fish) { // つり：さかなの いちへ およいで、ちかづいたら スピン
        const i = L.eidx[st.fish]; if (S.e[i]) { nextStep(); return inp; } const p = S.ep[i], d = V.len(V.sub(p, h.x)); const o = go(S, p, { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy;
        const above = V.dot(V.sub(p, h.x), h.up), vu = V.dot(h.v, h.up); if (h.on >= 0 && !(S.pb & B.J)) inp.b |= B.J; else if (h.sw && above > -0.3 && vu < 1.2 && !(S.pb & B.J)) inp.b |= B.J;
        if (d < 2.3 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; return inp;
      }
      if (st.golf) { // ミニゴルフ：ボールの うしろに まわって スピンで うつ
        const i = L.eidx[st.golf]; if (S.e[i]) { nextStep(); return inp; } const bl = S.bl && S.bl[i]; if (!bl) return inp; const H = pt(S, m.pts[st.hole]); let dx = H[0] - bl.p[0], dz = H[2] - bl.p[2]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
        if (Math.hypot(bl.v[0], bl.v[1]) > 0.8) return inp; const stand = [bl.p[0] - dx * 1.5, h.x[1], bl.p[2] - dz * 1.5], dd = V.len(V.sub(stand, h.x)); const o = go(S, stand, { stop: 0.08 }); if (dd > 0.35) { inp.sx = o.sx; inp.sy = o.sy; return inp; }
        const o2 = go(S, [bl.p[0], h.x[1], bl.p[2]], { stop: 0.05 }); inp.sx = o2.sx * 0.3; inp.sy = o2.sy * 0.3; if (h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; return inp;
      }
      if (st.hit) { const i = L.eidx[st.hit]; if (S.e[i] || (st.fl && S.flag[st.fl])) { nextStep(); return inp; } if (S.pr && S.pr.some(q => q.k === 'nut')) return inp; const o = hurl(S, S.ep[i], st.r || 12, st.nuts); reflex(S, o); return o; }
      if (st.carry) { const i = L.eidx[st.carry]; if (h.car) bot.stayN = 1; const f = (S.fc || {})[L.ents[i].grp] || 0; if (bot.c0 == null) bot.c0 = f; if (f > bot.c0 || S.flag['sw' + L.ents[i].grp]) { bot.c0 = null; nextStep(); return inp; } const p = h.car ? S.ep[i] : near(S, st.nuts); if (p) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; if (st.up && h.on >= 0 && V.len(h.v) < 0.6 && (bot.cs = (bot.cs | 0) + 1) > 40) { bot.cs = 0; bot.uj = 14; } if (h.car) reflex(S, inp); else reflex(S, inp); } return inp; }
      if (st.hook) { const i = L.eidx[st.hook], p = S.ep[i], d = V.len(V.sub(p, h.x)); // みかづき：ねらって おしつづけ、ちかづいたら はなす
        if (h.hk === i + 1) { bot.jumped = true; const nx = st.nx && target(S, { to: st.nx }).p, o = nx ? go(S, nx, { stop: 0.05 }) : { sx: 0, sy: 0 }; inp.sx = o.sx; inp.sy = o.sy; if (d < 1.9 && h.hkt > 0.2 && (!st.stay || (bot.stayN = (bot.stayN || 0) + 1) > st.stay)) { nextStep(); return inp; } inp.b |= B.S; return inp; }
        if (h.hk) return inp; const o = go(S, p, { stop: 0.05 }); if (h.on >= 0 && d > (st.r || 14.5)) { inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; } const l = Math.hypot(o.sx, o.sy) || 1; inp.sx = o.sx / l; inp.sy = o.sy / l; if (bot.sf > 2 && !(S.pb & B.S) && !(h.hkc > S.f) && !(h.inv > 0.9 && h.on < 0)) inp.b |= B.S; return inp; }
      if (st.valve) { const i = L.eidx[st.valve], e = L.ents[i], cur = (S.td && S.td[e.grp]) || 0; if (cur === st.v) { if (Math.abs(((S.tv && S.tv[e.grp]) || 0) - st.v) < 0.03) nextStep(); return inp; } const o = go(S, S.ep[i], { stop: 0.3 }), d = V.len(V.sub(S.ep[i], h.x)); inp.sx = o.sx; inp.sy = o.sy; if (d < 1.9 && h.scd <= 0 && !(S.pb & B.S) && !(S.vl > S.f)) inp.b |= B.S; else reflex(S, inp); return inp; }
      if (st.ride) { // 水車：むこうから あがってくる 板に のる
        const on = h.on >= 0 && L.bodies[h.on].id.indexOf(st.ride) === 0; if (on) { nextStep(); return inp; } if (h.on < 0) { if (bot.tb != null) { const o = go(S, S.xf[bot.tb].p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } } return inp; }
        for (let k = 0; k < st.n; k++) { const bi = L.idx[st.ride + k], p = S.xf[bi].p, vy = p[1] - S.xp[bi].p[1]; if ((p[0] - st.cx) * st.side > 3 && vy > 0 && p[1] > st.y0 - 1.6 && p[1] < st.y1 - 1.4) { bot.tb = bi; bot.jh = 18; inp.b |= B.J; const o = go(S, p); inp.sx = o.sx; inp.sy = o.sy; return inp; } } return inp; }
      if (st.leave) { const p = pt(S, m.pts[st.leave]); if (V.len(V.sub(p, h.x)) < 2.4 && h.on >= 0 && L.bodies[h.on].mv.length === 0) { nextStep(); return inp; } const o = go(S, p, { stop: 0.1 }); if (h.on >= 0 && L.bodies[h.on].mv.length) { const q = go(S, S.xf[h.on].p, { stop: 0.3 }); if (h.x[1] > st.y && h.x[0] > st.cx + 3.5) { inp.sx = o.sx; inp.sy = o.sy; if (!(S.pb & B.J)) { bot.jh = 18; inp.b |= B.J; } } else { inp.sx = q.sx; inp.sy = q.sy; } return inp; } inp.sx = o.sx; inp.sy = o.sy; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } return inp; }
      if (st.meet && h.on >= 0 && st.bell && !(S.sl >= 2.2) && h.on === L.ents[L.eidx[st.bell]].bi) { const p = S.ep[L.eidx[st.bell]], o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; return inp; }
      if (st.meet && h.on >= 0 && !bot.jumped) { const bi = L.idx[st.meet], fly = 0.55 * E.slowRate(S), on = L.bodies[h.on].mv.length > 0, a = E.xfAt(L.bodies[bi], S.t + fly).p, me = E.xfAt(L.bodies[h.on], S.t).p, at = st.own ? [0, me[1], me[2]] : a, tz = st.own ? st.z : on ? me[2] : h.x[2], ty = h.x[1] - 1.6; if (h.on !== L.idx[st.meet.replace(/l\d+$/, 'sb')] && !(Math.abs(at[2] - tz) < 1.1 && a[1] - ty < 1.6)) { if (L.bodies[h.on].mv.length) { const o = go(S, S.xf[h.on].p, { stop: 0.5 }); inp.sx = o.sx; inp.sy = o.sy; } return inp; } }
      if (st.bridge) { // 市松の ふだ：いま 出ている 床の となりへ とんで わたる
        const sb = S.xf[L.idx[st.bridge + 'sb']].p; if (h.on === L.idx[st.bridge + 'sb']) { nextStep(); return inp; } if (h.on < 0) { if (bot.tb != null) { const o = go(S, S.xf[bot.tb].p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; } if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } return inp; }
        const f = (S.fs | 0) ? 0 : 1; let b = -1, bs = 1e9; L.bodies.forEach((q, i) => { if (!q.m || q.id.indexOf(st.bridge) || !(q.id === st.bridge + 'sb' || q.fs === f)) return; const p = S.xf[i].p, d = V.len(E.projT(V.sub(p, h.x), h.up)), dd = Math.hypot(p[0] - h.x[0], p[2] - h.x[2]); if (dd > 7.4 || p[0] < h.x[0] + 1.5) return; const s = Math.hypot(p[0] - sb[0], p[2] - sb[2]) + dd * 0.4; void d; if (s < bs) { bs = s; b = i; } }); if (b >= 0 && !(S.pb & B.J)) { bot.tb = b; bot.jh = 18; inp.b |= B.J; const o = go(S, S.xf[b].p); inp.sx = o.sx; inp.sy = o.sy; } return inp; }
      if (st.slow) { const i = L.eidx[st.slow]; if (S.sl > (st.min || 4)) { nextStep(); return inp; } const o = go(S, S.ep[i], { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; }
      if (st.fsv != null) { if ((S.fs | 0) === st.fsv && h.on >= 0) { nextStep(); return bot.act(S); } if (h.on >= 0 && !(S.pb & B.J)) inp.b |= B.J; return inp; } // かるたの うらおもてを そろえる（その場で ジャンプ）
      if (st.grav) { const i = L.eidx[st.grav], e = L.ents[i]; if (V.dot(E.roomDir(S, e.grp), e.to3) > 0.9) { if (h.on >= 0 && V.dot(h.up, e.to3) < -0.9) nextStep(); return inp; } const o = go(S, S.ep[i], { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; }
      if (st.beam) { const i = L.eidx[st.beam], e = L.ents[i], end = pt(S, m.pts[st.end]); if (V.len(V.sub(end, h.x)) < 1.4 && h.on >= 0) { nextStep(); return inp; } const bp = S.ep[i], lst = e.pts[e.pts.length - 1], at0 = V.len(V.sub(bp, e.pts[0])) < 1.2; if (!bot.jumped) { if (at0) bot.jumped = true; else return inp; } const nx = E.beamAt(S, e, S.t + 0.3), o = V.len(V.sub(bp, lst)) < e.r ? go(S, end, { stop: 0.1 }) : go(S, V.add(nx, [0, 0, 0]), { stop: 0.2 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; }
      if (st.pw) { if (h.pw && h.pw.k === st.k && h.pw.t > (st.min || 6)) { nextStep(); return inp; } const i = L.eidx[st.pw], q = L.ents[i], p = S.ep[i] || E.entPos(S, i); void q; const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; if (st.j && h.on >= 0 && V.len(V.sub(p, h.x)) < st.j && L.bodies[h.on].surf === 'onsen' && !(S.pb & B.J)) bot.jh = 14; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } reflex(S, inp); return inp; }
      if (st.rear || st.freeze || st.smack) { // うしろに まわって／こおらせて／ふつうに スピン
        const i = L.eidx[st.rear || st.freeze || st.smack]; if (S.e[i]) { nextStep(); return inp; } if (st.sl && !(S.sl > 0.8)) { const p = near(S, st.sl); if (p) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; } return inp; } if (st.freeze && !(h.pw && h.pw.k === 'frost')) { const p = near(S, st.f); if (p) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; } return inp; }
        let p = S.ep[i]; const d = V.len(V.sub(p, h.x)); if (st.rear) { const f = E.foeFw(S, i), off = V.dot(V.norm(V.sub(h.x, p)), f); if (off < -0.2 && d < 2.1) { if (h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; } const back = V.sub(p, V.mul(f, 1.7)); if (off > 0 && d < 4) { const s = V.cross(h.up, f), sg = V.dot(s, V.sub(h.x, p)) >= 0 ? 1 : -1; p = V.add(p, V.mul(s, 3.4 * sg)); p = V.sub(p, V.mul(f, 1.2)); } else p = back; } else if (d < 2.2 && (!L.ents[i].arm || can(S, i, L.ents[i])) && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S;
        const o = go(S, p, { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy; return inp; }
      if (st.gravdir) { const dr = E.roomDir(S, st.gravdir); if (V.dot(dr, st.to) > 0.9) { if (h.on >= 0 && V.dot(h.up, st.to) < -0.9) nextStep(); return inp; } const p = near(S, st.ids); const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; return inp; }
      if (st.sweep) { let b = null, bd = 1e9; for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'coin' || S.e[i]) continue; const d = V.len(V.sub(S.ep[i], h.x)); if (d < bd) { bd = d; b = S.ep[i]; } } if (!b || bd > st.sweep) { nextStep(); return inp; } const o = go(S, b, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; }
      if (st.fr && !(h.pw && h.pw.k === 'frost' && (h.pw.t > 1.5 || h.ic))) { const ids = kindIds('power').filter(k => { const q = L.ents[L.eidx[k]]; return q.type === 'frost'; }), p = near(S, ids); if (p && V.len(V.sub(p, h.x)) < 14) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; } }
      if ((st.rise || st.off) && h.on >= 0) { // ふきあげの 石：つぎの 石が ひくいとき（のる）・いまの 石が たかいとき（おりる）に とぶ
        const li = L.idx[st.rise || st.off], ly = S.xf[li].p[1]; if (st.rise ? h.on !== li && ly > h.x[1] + 0.4 && !bot.jumped : ly < st.y && h.on === li) return inp; }
      if (S.g) { const q = gimmick(S, st, inp, nextStep); if (q) return q === 1 ? bot.act(S) : q; }
      if (st.miss && h.on === L.idx[st.miss] && (bot.jumped || bot.sf < 4) && !(bot.jh > 0)) { bot.i = Math.max(0, bot.i - (st.back || 1)); bot.sf = 0; bot.jumped = false; return bot.act(S); } // おちたら、まえの 手順から
      if (st.run && h.on === L.idx[st.runb] && !(bot.jh > 0)) { const p = target(S, st).p, d = V.len(V.sub(p, h.x)); if (bot.jumped || (d < st.run * 0.6 && !bot.bk)) { bot.bk = 1; bot.jumped = false; } if (bot.bk) { if (d > st.run) bot.bk = 0; else { const o = go(S, V.add(h.x, V.mul(V.norm(E.projT(V.sub(h.x, p), h.up)), 4))); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; } } } // とどかなかったら、下がって もういちど
      const tg = target(S, st); if (st.at === 1) tg.gone = V.len(V.sub(tg.p, h.x)) < (st.tol || 1.0); if (st.got && S.g.bf[tg.i] > 0) tg.gone = true;
      if (st.launch) {
        // はっしゃ台まで歩き、飛んで、着地するまで
        if (h.lau) { bot.launched = true; return inp; }
        if (bot.launched) { if (h.on >= 0 || h.air > 0.4) { if (h.on >= 0) { nextStep(); } } return Object.assign(inp, go(S, h.x)); }
        const o = go(S, tg.p, { stop: 0.2 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp);
        if (st.j != null && h.on >= 0 && V.len(V.sub(tg.p, h.x)) < st.j && !(S.pb & B.J) && !bot.jumped && !flips(S, inp)) { bot.jh = 18; bot.jumped = true; }
        if (bot.sf > 500 && bot.sf % 140 === 0 && h.on >= 0) bot.jh = 18; // うごく 小星の 上などで 足ぶみしていたら とびうつる
        if (bot.jh > 0) { bot.jh--; inp.b |= B.J; }
        return inp;
      }
      if (st.fly) {
        if (tg.gone) { nextStep(); return inp; }
        const o = go(S, tg.p, { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy;
        if (st.aero) { if (h.fl) return aeroSteer(S, inp, tg.p); if (h.on >= 0 && !(S.pb & B.J)) inp.b |= B.J; return inp; }
        if (st.swim) { const above = V.dot(V.sub(tg.p, h.x), h.up), vu = V.dot(h.v, h.up); if ((h.on >= 0 || (h.sw && above > -0.2 && vu < 1.2)) && !(S.pb & B.J)) inp.b |= B.J; return inp; }
        if (h.pw && h.pw.k === 'kite') { const tb = tg.i >= 0 ? L.ents[tg.i].bi : -1; if (h.on >= 0) { if (!(S.pb & B.J)) inp.b |= B.J; } else if (tb < 0 || h.gb !== tb) inp.b |= B.J; }
        return inp;
      }
      // ふつうの：そこまで行く
      // 動く足場：出ていない（または出ている時間が足りない）ときは、ようすを見て立ちどまる
      if (tg.bi != null && tg.bi >= 0 && h.on >= 0 && L.bodies[tg.bi].fs == null && !(L.bodies[h.on] && L.bodies[h.on].cr) && (!E.bodyActive(S, tg.bi) || E.bodyWindow(S, tg.bi) < (st.win || 0.2))) { const dd = V.len(V.sub(tg.p, h.x)); if (dd < 14) return inp; }
      const cb = tg.bi != null && tg.bi >= 0 ? L.bodies[tg.bi].fs : null; if (cb != null && st.land && h.on === tg.bi) { nextStep(); return bot.act(S); } if (cb != null && st.j != null && h.on >= 0 && h.on !== tg.bi && (S.fs | 0) === cb && !(bot.jh > 0)) { if (!(S.pb & B.J)) inp.b |= B.J; return inp; } // いろが あわない：その場で 1かい とんで うらがえす
      const dist = V.len(V.sub(tg.p, h.x));
      if (!tg.gone) bot.lastP = tg.p;
      if (st.stay && dist < (st.tol || 1.0) && h.on >= 0) { bot.stayN = (bot.stayN || 0) + 1; if (bot.stayN < st.stay) return inp; bot.stayN = 0; }
      if (tg.i >= 0 ? tg.gone : dist < (st.tol || 1.0)) {
        if (st.land && (h.on < 0 || bot.jh > 0)) { const o = go(S, bot.lastP, { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } else if (st.hold && h.on < 0) inp.b |= B.J; return inp; }
        nextStep(); return bot.act(S);
      }
      const o = go(S, tg.p, { stop: 0.15, mag: st.mag }); inp.sx = o.sx; inp.sy = o.sy;
      if (st.aero && h.fl) return aeroSteer(S, inp, tg.p);
      if (st.swim && h.sw && bot.sf > 360 && bot.sf % 200 < 70) { inp.sx = bot.sf % 400 < 200 ? 1 : -1; inp.sy = bot.sf % 800 < 400 ? 1 : 0; return inp; }
      if (st.swim && h.sw) { const above = V.dot(V.sub(tg.p, h.x), h.up), vu = V.dot(h.v, h.up); if (above > -0.2 && vu < 1.2 && !(S.pb & B.J)) inp.b |= B.J; return inp; }
      if (st.bounce) { if ((st.max || 2400) <= 1200 && bot.sf > 700 && bot.sf % 240 < 50) { inp.sx = 1; inp.sy = 0.5; } if (!(S.pb & B.J)) inp.b |= B.J; return inp; }
      if (st.dash && h.pw && h.pw.k === 'dash' && h.on < 0 && (h.aj | 0) < 1 && V.dot(h.v, h.up) < 1.5 && !(S.pb & B.J)) inp.b |= B.J;
      if (st.j != null && h.on >= 0 && dist < st.j && !(S.pb & B.J) && !(st.once && bot.jumped) && !flips(S, inp)) { bot.jh = 18; bot.jumped = true; }
      if (bot.jh > 0) { bot.jh--; if (!(bot.jh === 17 && (S.pb & B.J))) inp.b |= B.J; }
      else if (st.hold && bot.jumped && h.on < 0) inp.b |= B.J;
      reflex(S, inp); return inp;
    };
    return bot;
  }
  // skill: { delay（反応のおくれ・フレーム）, noise（スティックのぶれ）, miss（ジャンプを押しそこなう確率）, seed } で「へたなプレイヤー」をまねる
  function run(L, mid, opt) {
    opt = opt || {}; const S = E.create(L, mid, opt), bot = create(L, mid), rec = [], max = opt.max || 9000, sk = opt.skill; const q = []; let rs = ((sk && sk.seed) || 1) >>> 0; const rnd = () => { rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0; return rs / 4294967296; };
    while (!S.over && S.f < max && !bot.fail) {
      let inp = bot.act(S);
      if (sk) { q.push(inp); const d = q.length > sk.delay ? q.shift() : { sx: 0, sy: 0, b: 0 }; inp = { sx: d.sx + (rnd() - 0.5) * 2 * sk.noise, sy: d.sy + (rnd() - 0.5) * 2 * sk.noise, b: d.b }; if ((inp.b & B.J) && rnd() < sk.miss) inp.b &= ~B.J; if ((inp.b & B.S) && rnd() < sk.miss * 0.5) inp.b &= ~B.S; }
      if (opt.naive) inp.b &= ~(B.S | B.P); // 「走ってジャンプ」だけのプレイヤー
      inp = E.quant(inp); rec.push(E.pack(inp)); E.step(S, E.unpack(rec[rec.length - 1])); if (opt.strip && S.h.pw) S.h.pw = null; // スーツなし
    }
    return { ok: !!(S.res && S.res.ok), S, rec, frames: S.f, fail: bot.fail || (S.res && !S.res.ok ? S.res.why : S.over ? '' : 'timeout'), step: bot.i };
  }
  const GalaxyBot = { create, run };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyBot; else root.GalaxyBot = GalaxyBot;
})(typeof window !== 'undefined' ? window : globalThis);
