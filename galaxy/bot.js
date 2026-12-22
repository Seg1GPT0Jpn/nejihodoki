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
      if (l < (o.stop || 0.12)) return { sx: 0, sy: 0 };
      const fast = o.mag == null ? 1 : o.mag; let mag = Math.min(fast, Math.max(0.4, l / 1.5)); if (h.on >= 0 && L.bodies[h.on].fr < 0.5) mag = Math.min(mag, l < 4 ? 0.5 : 1);
      return stick(S, t, mag);
    }
    // スピンで たおせる てきか（からの かたい てき・よろいの てきは べつの やりかた）
    const can = (S, i, e) => (e.arm === 'cold' ? !!(S.h.pw && S.h.pw.k === 'frost') : e.arm === 'back' ? V.dot(V.norm(V.sub(S.h.x, S.ep[i])), E.foeFw(S, i)) < 0.1 : !e.arm);
    function reflex(S, inp) {
      const h = S.h; if (h.dead || h.lau) return;
      for (const i of S.act) { const e = L.ents[i]; if (!e.arm || S.e[i] || !S.ep[i] || can(S, i, e) || (e.arm === 'lit' && S.bm.length)) continue; const d = V.sub(S.ep[i], h.x), l = V.len(d); if (l < 3.4 && l > 1.2 && h.on >= 0 && !(S.pb & B.J) && V.dot(V.norm(h.v), V.norm(d)) > 0.5) { bot.hop = 14; } }
      if (bot.hop > 0) { bot.hop--; inp.b |= B.J; }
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
      const h = S.h, inp = { sx: 0, sy: 0, b: 0 }, bp = E.bossPos(S), dd = V.len(V.sub(bp, h.x)), set = o => { inp.sx = o.sx; inp.sy = o.sy; }, W = l => V.add(S.xf[e.bi].p, V.mv(S.xf[e.bi].R, l));
      // しょうげきの わ：むかって 走ると、すれちがいが みじかくて とびこえやすい
      const ringJump = () => { if (bo.st !== 'land' || !(bo.ring > 0)) return; const g = E.bossGround(S, bo.d), q = V.sub(h.x, g), t = V.sub(q, V.mul(h.up, V.dot(q, h.up))), ds = V.len(t); for (let k = 0; k < (bo.nr || 1); k++) { const gap = ds - (bo.ring - 5 * k); if (gap > -1 && gap < 6.5 && bo.ring - 5 * k > 0) { if (ds > 3.4) set(go(S, g)); const vr = (e.rs || 12) - V.dot(h.v, V.norm(t)); if (gap / Math.max(1, vr) < 0.24 && h.on >= 0 && !(S.pb & B.J)) inp.b |= B.J; return; } } };
      const relight = () => { if (!e.needLit || S.flag['lanterns' + e.needLit]) return false; let b = null, bd = 1e9; for (const i of S.act) { const q = L.ents[i]; if (q.k !== 'lantern' || q.grp !== e.needLit || S.lit.indexOf(i) >= 0) continue; const d = V.len(V.sub(S.ep[i], h.x)) + (V.len(V.sub(S.ep[i], bp)) < 5 && bo.st !== 'stun' ? 20 : 0); if (d < bd) { bd = d; b = S.ep[i]; } } if (!b) return false; set(go(S, b, { stop: 0.05 })); return true; };
      if (bo.st === 'stun' && relight()) return inp;
      if (bo.st === 'stun') { let tg = bp; for (const r of e.rocks || []) { const q = W(r), f = V.sub(bp, h.x), l = V.len(f), n = V.mul(f, 1 / (l || 1)), t = V.sub(q, h.x), al = V.dot(t, n); if (al > 0 && al < l && V.len(V.sub(t, V.mul(n, al))) < 2.4 && al < 4.5) { const s = V.cross(h.up, n), sg = V.dot(t, s) >= 0 ? -1 : 1; tg = V.add(q, V.mul(s, 3.4 * sg)); } } set(go(S, tg, { stop: 0.5 })); if (dd < 3.1 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; return inp; }
      if (bo.st === 'dead' || bo.st === 'gone' || bo.st === 'hurt') { if (bo.st === 'hurt') set(flee(S, bp, e)); return inp; }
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
      if (e.armor) { const from = bo.st === 'jump' ? E.bossGround(S, bo.tg) : bp; if (bo.st === 'jump' || dd < 5 || !(bo.ar > 0)) set(flee(S, from, e)); else { const o = hurl(S, bp, 13); set(o); inp.b |= o.b; } ringJump(); return inp; }
      set(flee(S, bo.st === 'jump' ? E.bossGround(S, bo.tg) : bp, e)); ringJump(); return inp;
    }
    function bossAct(S) {
      if (L.ents[S.boss.i].flat || L.ents[S.boss.i].bk) return flatBoss(S, S.boss, L.ents[S.boss.i]);
      const bo = S.boss, h = S.h, e = L.ents[bo.i], bi = e.bi, c = S.xf[bi].p, R = L.bodies[bi].r, inp = { sx: 0, sy: 0, b: 0 };
      const bp = E.bossPos(S), hq = V.norm(V.mtv(S.xf[bi].R, V.sub(h.x, c))), rr = V.len(V.sub(h.x, c)), dist = E.geod(bo.d, hq) * rr, dd = V.len(V.sub(bp, h.x));
      if (bo.st === 'stun') {
        const o = go(S, bp, { stop: 0.5 }); inp.sx = o.sx; inp.sy = o.sy;
        if (dd < 3.1 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S;
      } else if (bo.st === 'dead' || bo.st === 'gone') { /* wait for the shard */ }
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
    bot.act = function (S) {
      const h = S.h, inp = { sx: 0, sy: 0, b: 0 };
      if (S.over || h.dead) return inp;
      if (bot.i >= route.length) return inp;
      if (m.redo) { if (S.cp !== bot.cp) { bot.cp = S.cp; bot.cpi = S.cp < 0 ? 0 : bot.i + (route[bot.i].launch ? 1 : 0); } if (S.ev.some(e => e[0] === 'respawn')) { bot.i = bot.cpi || 0; bot.sf = 0; bot.jumped = false; bot.launched = false; bot.jh = 0; bot.c0 = null; } } // 落ちたら その ばしょの はじめから やりなおす
      const st = route[bot.i]; bot.sf++;
      if (st.wait != null) { if (bot.sf <= st.wait) return inp; bot.i++; bot.sf = 0; return bot.act(S); }
      if (bot.sf > (st.max || 2400)) { bot.fail = 'stuck at step ' + bot.i + ' ' + JSON.stringify(st) + ' pos ' + h.x.map(v => v.toFixed(1)); return inp; }
      if (st.gnd && h.on >= 0 && L.bodies[h.on].id === st.gnd) { while (bot.i > 0 && route[bot.i].gnd) bot.i--; bot.sf = 0; bot.jh = 0; return inp; } // 下の 地めんへ おちたら、のぼり口から
      const nextStep = () => { bot.i++; bot.sf = 0; bot.stayN = 0; bot.jumped = false; bot.launched = false; bot.jh = 0; };
      if (st.boss) {
        if (S.flag.boss) { nextStep(); return inp; }
        const o = bossAct(S); reflex(S, o); return o;
      }
      if (st.melt) {
        const i = L.eidx[st.melt]; if (S.e[i]) { nextStep(); return inp; }
        const p = S.ep[i], d = V.len(V.sub(p, h.x)); const o = go(S, p, { stop: 0.1 }); if (d > (st.at || 2.6)) { inp.sx = o.sx; inp.sy = o.sy; } else if (h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; return inp;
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
      if (st.carry) { const i = L.eidx[st.carry]; if (h.car) bot.stayN = 1; const f = (S.fc || {})[L.ents[i].grp] || 0; if (bot.c0 == null) bot.c0 = f; if (f > bot.c0 || S.flag['sw' + L.ents[i].grp]) { bot.c0 = null; nextStep(); return inp; } const p = h.car ? S.ep[i] : near(S, st.nuts); if (p) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; if (h.car) reflex(S, inp); else reflex(S, inp); } return inp; }
      if (st.grav) { const i = L.eidx[st.grav], e = L.ents[i]; if (V.dot(E.roomDir(S, e.grp), e.to3) > 0.9) { if (h.on >= 0 && V.dot(h.up, e.to3) < -0.9) nextStep(); return inp; } const o = go(S, S.ep[i], { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; }
      if (st.beam) { const i = L.eidx[st.beam], e = L.ents[i], end = pt(S, m.pts[st.end]); if (V.len(V.sub(end, h.x)) < 1.4 && h.on >= 0) { nextStep(); return inp; } const bp = S.ep[i], lst = e.pts[e.pts.length - 1], at0 = V.len(V.sub(bp, e.pts[0])) < 1.2; if (!bot.jumped) { if (at0) bot.jumped = true; else return inp; } const nx = E.beamAt(S, e, S.t + 0.3), o = V.len(V.sub(bp, lst)) < e.r ? go(S, end, { stop: 0.1 }) : go(S, V.add(nx, [0, 0, 0]), { stop: 0.2 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; }
      if (st.pw) { if (h.pw && h.pw.k === st.k && h.pw.t > (st.min || 6)) { nextStep(); return inp; } const i = L.eidx[st.pw], q = L.ents[i], p = S.ep[i] || E.entPos(S, i); void q; const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; if (st.j && h.on >= 0 && V.len(V.sub(p, h.x)) < st.j && L.bodies[h.on].surf === 'onsen' && !(S.pb & B.J)) bot.jh = 14; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } reflex(S, inp); return inp; }
      if (st.rear || st.freeze || st.smack) { // うしろに まわって／こおらせて／ふつうに スピン
        const i = L.eidx[st.rear || st.freeze || st.smack]; if (S.e[i]) { nextStep(); return inp; } if (st.freeze && !(h.pw && h.pw.k === 'frost')) { const p = near(S, st.f); if (p) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; } return inp; }
        let p = S.ep[i]; const d = V.len(V.sub(p, h.x)); if (st.rear) { const f = E.foeFw(S, i), off = V.dot(V.norm(V.sub(h.x, p)), f); if (off < -0.2 && d < 2.1) { if (h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S; } const back = V.sub(p, V.mul(f, 1.7)); if (off > 0 && d < 4) { const s = V.cross(h.up, f), sg = V.dot(s, V.sub(h.x, p)) >= 0 ? 1 : -1; p = V.add(p, V.mul(s, 3.4 * sg)); p = V.sub(p, V.mul(f, 1.2)); } else p = back; } else if (d < 2.2 && h.scd <= 0 && !(S.pb & B.S)) inp.b |= B.S;
        const o = go(S, p, { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy; return inp; }
      if (st.gravdir) { const dr = E.roomDir(S, st.gravdir); if (V.dot(dr, st.to) > 0.9) { if (h.on >= 0 && V.dot(h.up, st.to) < -0.9) nextStep(); return inp; } const p = near(S, st.ids); const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; return inp; }
      if (st.sweep) { let b = null, bd = 1e9; for (const i of S.act) { const e = L.ents[i]; if (e.k !== 'coin' || S.e[i]) continue; const d = V.len(V.sub(S.ep[i], h.x)); if (d < bd) { bd = d; b = S.ep[i]; } } if (!b || bd > st.sweep) { nextStep(); return inp; } const o = go(S, b, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; }
      if (st.fr && !(h.pw && h.pw.k === 'frost' && (h.pw.t > 1.5 || h.ic))) { const ids = kindIds('power').filter(k => { const q = L.ents[L.eidx[k]]; return q.type === 'frost'; }), p = near(S, ids); if (p && V.len(V.sub(p, h.x)) < 14) { const o = go(S, p, { stop: 0.05 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp); return inp; } }
      if ((st.rise || st.off) && h.on >= 0) { // ふきあげの 石：つぎの 石が ひくいとき（のる）・いまの 石が たかいとき（おりる）に とぶ
        const li = L.idx[st.rise || st.off], ly = S.xf[li].p[1]; if (st.rise ? h.on !== li && ly > h.x[1] + 0.4 && !bot.jumped : ly < st.y && h.on === li) return inp; }
      const tg = target(S, st);
      if (st.launch) {
        // はっしゃ台まで歩き、飛んで、着地するまで
        if (h.lau) { bot.launched = true; return inp; }
        if (bot.launched) { if (h.on >= 0 || h.air > 0.4) { if (h.on >= 0) { nextStep(); } } return Object.assign(inp, go(S, h.x)); }
        const o = go(S, tg.p, { stop: 0.2 }); inp.sx = o.sx; inp.sy = o.sy; reflex(S, inp);
        if (st.j != null && h.on >= 0 && V.len(V.sub(tg.p, h.x)) < st.j && !(S.pb & B.J) && !bot.jumped) { bot.jh = 18; bot.jumped = true; }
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
      if (tg.bi != null && tg.bi >= 0 && h.on >= 0 && !(L.bodies[h.on] && L.bodies[h.on].cr) && (!E.bodyActive(S, tg.bi) || E.bodyWindow(S, tg.bi) < (st.win || 0.2))) { const dd = V.len(V.sub(tg.p, h.x)); if (dd < 14) return inp; }
      const dist = V.len(V.sub(tg.p, h.x));
      if (!tg.gone) bot.lastP = tg.p;
      if (st.stay && dist < (st.tol || 1.0) && h.on >= 0) { bot.stayN = (bot.stayN || 0) + 1; if (bot.stayN < st.stay) return inp; bot.stayN = 0; }
      if (tg.i >= 0 ? tg.gone : dist < (st.tol || 1.0)) {
        if (st.land && (h.on < 0 || bot.jh > 0)) { const o = go(S, bot.lastP, { stop: 0.1 }); inp.sx = o.sx; inp.sy = o.sy; if (bot.jh > 0) { bot.jh--; inp.b |= B.J; } else if (st.hold && h.on < 0) inp.b |= B.J; return inp; }
        nextStep(); return bot.act(S);
      }
      const o = go(S, tg.p, { stop: 0.15 }); inp.sx = o.sx; inp.sy = o.sy;
      if (st.aero && h.fl) return aeroSteer(S, inp, tg.p);
      if (st.swim && h.sw) { const above = V.dot(V.sub(tg.p, h.x), h.up), vu = V.dot(h.v, h.up); if (above > -0.2 && vu < 1.2 && !(S.pb & B.J)) inp.b |= B.J; return inp; }
      if (st.bounce) { if ((st.max || 2400) <= 1200 && bot.sf > 700 && bot.sf % 240 < 50) { inp.sx = 1; inp.sy = 0.5; } if (!(S.pb & B.J)) inp.b |= B.J; return inp; }
      if (st.dash && h.pw && h.pw.k === 'dash' && h.on < 0 && (h.aj | 0) < 1 && V.dot(h.v, h.up) < 1.5 && !(S.pb & B.J)) inp.b |= B.J;
      if (st.j != null && h.on >= 0 && dist < st.j && !(S.pb & B.J) && !(st.once && bot.jumped)) { bot.jh = 18; bot.jumped = true; }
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
