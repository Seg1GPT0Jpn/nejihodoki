// ぐるぐる星わたり：場面（カットシーン）の 再生係。データ（story.js の steps）を 1コマずつ進める。window.GalaxyCine
// ゲームのルール（engine.js の S）には 書きこまない。同じ描画器・同じ星で、カメラと役者だけを 動かす。node でも動く（試験は ここを直接まわす）。
//
// 舞台の座標：ある星の表面の1点を原点に、x = 見る人から見て右、y = 上、z = 手前（見る人の側）。人は 星の丸みに そって立つ。
// steps の1つ1つ（[名前, …]）。say・nar・wait・fade・title だけが 終わるのを待つ。ほかは 動かしはじめて すぐ次へ。
//   ['cast', { 名前: { k, at:[x,z], h, yaw, s, anim, … } }]  役者を おく       ['cam', 見せ方, 秒(0=切りかえ), { az, el, d, fov }]
//   ['say', だれ, 日本語, 英語, { e 表情, a 動き }]   ['nar', 日本語, 英語]    ['title', 日本語, 英語, 小さな字]
//   ['go', だれ, [x,z], 秒, { h, arc, run }]  ['anim', だれ, 動き, 表情]  ['face', だれ, 相手 or 角度]  ['set', だれ, { … }, 秒]  ['hide', だれ]
//   ['fx', 'burst'|'ring'|'fire'（花火）, だれ or [x,h,z], 色, 数]  ['snd', 音]  ['shake', 強さ]  ['wait', 秒]  ['until', 場面の時計の 秒]  ['fade', 0..1, 秒, 色]  ['stage', 舞台, 置き場所]  ['stars', …]
// 見せ方：'wide' 'two:a,b' 'close:a' 'mid:a' 'full:a' 'low:a' 'over:a,b'（a の肩ごしに b） または { p:[x,y,z], l:[x,y,z] か だれ }
(function (root) {
  'use strict';
  const E = root.GalaxyEngine || (typeof require !== 'undefined' ? require('./engine.js') : null), CAST = root.GalaxyCast || (typeof require !== 'undefined' ? require('./cast.js') : null);
  const V = E.vec, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ez = x => x * x * (3 - 2 * x), DEG = Math.PI / 180;
  const EASE = { io: ez, i: x => x * x, o: x => 1 - (1 - x) * (1 - x), l: x => x };
  const BLOCK = { say: 1, nar: 1, wait: 1, until: 1, fade: 1, title: 1 };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const COL = { gold: [1, 0.85, 0.35], cyan: [0.45, 0.9, 1], white: [1, 1, 1], pink: [1, 0.55, 0.85], orange: [1, 0.6, 0.25], red: [1, 0.35, 0.3], violet: [0.7, 0.5, 1], green: [0.5, 1, 0.6], blue: [0.4, 0.6, 1] };
  const col = v => (typeof v === 'string' ? COL[v] || COL.gold : v || COL.gold);

  // ---------- 舞台（星の表面の1点） ----------
  // o = { b 星の番号, p 足もとの点, up, z 手前の向き }
  function makeAnchor(S, o) {
    const up = V.norm(o.up); let z = o.z ? E.projT(o.z, up) : E.perp(up); if (V.len(z) < 0.5) z = E.perp(up); const x = V.norm(V.cross(up, z)); return { S, b: o.b, p: o.p.slice(), up, x, z };
  }
  // 地面の点（世界）→ いちばん近い星の 足もと
  function groundAt(S, x, hint) { const g = E.gravAt(S, x, hint == null ? -1 : hint); if (g.i < 0) return { b: -1, p: x.slice(), up: [0, 1, 0] }; const r = E.sdfW(S, g.i, x); return { b: g.i, p: V.sub(x, V.mul([r[1], r[2], r[3]], r[0])), up: [r[1], r[2], r[3]] }; }
  function spot(A, lx, lz, h) {
    h = h || 0; const d = Math.hypot(lx, lz), b = A.b >= 0 ? A.S.L.bodies[A.b] : null;
    if (b && b.k === 's') { const c = A.S.xf[A.b].p, rr = V.len(V.sub(A.p, c)), t = d > 1e-6 ? V.mul(V.add(V.mul(A.x, lx), V.mul(A.z, lz)), 1 / d) : A.z, an = d / rr, up = V.add(V.mul(A.up, Math.cos(an)), V.mul(t, Math.sin(an))); const q = V.add(c, V.mul(up, rr + h)), k = clamp((h - 3) / 3, 0, 1); if (!k) return { p: q, up }; /* 空の高いところは 平らに数える（遠くへ飛ぶ人が 星のうらへ まわりこまない） */ const f = V.add(A.p, V.add(V.add(V.mul(A.x, lx), V.mul(A.z, lz)), V.mul(A.up, h))); return { p: mix(q, f, k), up: V.norm(mix(up, A.up, k)) }; }
    let p = V.add(A.p, V.add(V.mul(A.x, lx), V.mul(A.z, lz)));
    if (b) { const q = V.add(p, V.mul(A.up, 0.2)), r = E.sdfW(A.S, A.b, q), n = [r[1], r[2], r[3]]; p = V.sub(q, V.mul(n, r[0])); if (V.dot(n, A.up) > 0.3) return { p: V.add(p, V.mul(n, h)), up: n }; p = V.add(A.p, V.add(V.mul(A.x, lx), V.mul(A.z, lz))); }
    return { p: V.add(p, V.mul(A.up, h)), up: A.up.slice() };
  }
  const flat = (A, q) => V.add(A.p, V.add(V.add(V.mul(A.x, q[0]), V.mul(A.up, q[1])), V.mul(A.z, q[2])));

  // ---------- 再生 ----------
  // opt = { stage(name, place) → anchor（舞台を読みこむ）、fx（ART.Fx か なし）、rm 動きをへらす、aspect() 画面の横/縦、box() せりふの箱が かくす 下の割合 0..0.5、lang 'ja'|'en'、auto（試験用：せりふを自動で進める） }
  function Cine(scene, opt) {
    this.scene = scene; this.opt = opt || {}; this.i = -1; this.t = 0; this.wait = 0; this.done = false; this.ac = {}; this.tw = []; this.out = []; this.line = null; this.A = null; this.skipT = null;
    this.camA = null; this.camB = null; this.camT = 0; this.camD = 0; this.camZ = 0; this.dark = { a: 0, from: 0, to: 0, t: 0, d: 0, col: '#05041a' }; this.shk = 0; this.stars = []; this.fps = 0; this.nseq = 0; this.shots = 0;
    this.setStage(scene.stage || 'home', scene.place); this.camNow = this.opt.from || null; this.bx = this.boxNow(); this.lastWho = null; this.camB = { sp: 'wide', o: {} }; this.next();
  }
  const P = Cine.prototype;
  P.setStage = function (name, place) { this.A = this.opt.stage(name, place); this.stageName = name; };
  P.boxNow = function () { return clamp(this.opt.box ? this.opt.box() : 0.3, 0, 0.5); };
  P.txt = function (ja, en) { return this.opt.lang === 'en' ? en : ja; };
  P.actor = function (n) { return this.ac[n]; };
  P.putActor = function (n, o) {
    const a = this.ac[n] = Object.assign({ k: n, s: 1, yaw: 0, anim: 'idle', at: this.t, h: 0, ph: (++this.nseq) * 1.7 }, o); a.name = n; a.l = o.at ? [o.at[0], o.at[1]] : [0, 0]; a.at = this.t; a.look = o.face || null; if (o.col) a.col = col(o.col); this.sync(a, 1); return a;
  };
  P.sync = function (a, snap) {
    const A = this.A, q = spot(A, a.l[0], a.l[1], a.h); a.p = q.p; a.up = a.tilt ? V.norm(V.add(q.up, V.mul(A.x, a.tilt))) : q.up; a.lift = a.h;
    let f; const tg = a.look && typeof a.look === 'string' ? this.ac[a.look] : null;
    if (tg && tg.p) { f = E.projT(V.sub(tg.p, a.p), a.up); const z = E.projT(A.z, a.up), b = 0.7 * clamp(1 + V.dot(f, z), 0, 1); f = V.norm(V.add(f, V.mul(z, b))); /* 顔が 見えるように すこし 手前を向く */ } else { const y = (a.yaw || 0) * DEG; f = E.projT(V.add(V.mul(A.z, Math.cos(y)), V.mul(A.x, Math.sin(y))), a.up); }
    if (!(V.len(f) > 0.5)) f = E.perp(a.up); f = this.faceCam(a, f); a.see = tg && tg.p ? this.head(a.look) : null; { const b = A.b >= 0 ? A.S.L.bodies[A.b] : null; a.cv = b && b.k === 's' ? 1 / b.r : 0; } const kt = 1 - Math.pow(1 - (a.turn || 0.16), (this.dt || 1 / 60) * 60);
    a.fwT = f; if (snap || !a.fw) a.fw = f; else { let g = V.add(V.mul(E.projT(a.fw, a.up), 1 - kt), V.mul(f, kt)); if (V.len(g) < 0.2) g = V.add(g, V.mul(V.cross(a.up, f), 0.4)); a.fw = V.norm(g); }
  };
  // 話している人は カメラに 背中を向けない（ななめ前まで）。きいている人も 横顔まで。歩いている人・肩ごしの手前の人・back:1 の人は そのまま
  P.faceCam = function (a, f) {
    const c = this.camNow, sp = this.camB && this.camB.sp; if (!c || a.back || a.mv || (typeof sp === 'string' && sp.slice(0, 5) === 'over:' && sp.slice(5).split(',')[0] === a.name)) return f; const d = V.sub(c.p, a.p); if (V.len(d) > 16) return f; const q = E.projT(d, a.up); if (V.len(q) < 0.3) return f;
    const say = this.lastWho === a.name, lim = (say ? 45 : a.look ? 88 : 400) * DEG, an = Math.atan2(V.dot(V.cross(q, f), a.up), V.dot(q, f)); return Math.abs(an) <= lim ? f : V.norm(V.rodr(q, a.up, lim * Math.sign(an || 1)));
  };
  P.bodyPos = function (q) { const L = this.A.S.L, i = L.idx ? L.idx[q.slice(1)] : -1, j = i >= 0 ? i : L.bodies.findIndex(b => b.id === q.slice(1)); return j >= 0 ? this.A.S.xf[j].p.slice() : this.A.p; };
  P.head = function (n) { const a = typeof n === 'string' ? this.ac[n] : null; if (!a) return this.A.p; const K = CAST.KINDS[a.k] || { h: 1 }; const hh = ((K.eye && K.piv && K.piv.head ? K.piv.head[1] + K.eye.at[1] + 0.08 : K.h * 0.6) + (K.float || 0)) * a.s; return V.add(a.p, V.mul(a.up, a.anim === 'lie' ? 0.35 * a.s : hh)); };
  const hgt = a => { const K = CAST.KINDS[a.k] || { h: 1 }; return ((K.h || 1) + (K.float || 0)) * a.s; };
  // 見せ方 → カメラの位置と 見る点。箱の上に のこる 高さと 画面の横はばに ちょうど おさまる 遠さを 計算する
  P.shot0 = function (sp, o) {
    o = o || {}; const A = this.A, as = this.opt.aspect ? this.opt.aspect() : 1.6, w = as < 0.62 ? 1.46 : as < 0.8 ? 1.42 : as < 1.25 ? 1.15 : 1, tn = Math.tan((as < 0.8 ? 1.0 : 0.82) * (o.fov || 1) / 2), free = 1 - this.bx, fit = (h, wd) => Math.max(h / (2 * tn * free), wd / (2 * tn * as)); let l, dir, d, up = A.up;
    const around = (az, el, u) => { const z = E.projT(A.z, u), x = V.norm(V.cross(u, z)), a = az * DEG, e = el * DEG; return V.add(V.mul(V.add(V.mul(z, Math.cos(a)), V.mul(x, Math.sin(a))), Math.cos(e)), V.mul(u, Math.sin(e))); };
    if (typeof sp === 'string') {
      const k = sp.split(':')[0], who = (sp.split(':')[1] || '').split(',').filter(Boolean), a = this.ac[who[0]], b = this.ac[who[1]];
      if (k === 'two' && a && b) { up = V.norm(V.add(a.up, b.up)); const ab = V.sub(b.p, a.p), sd = V.dot(ab, A.x) < 0 ? -1 : 1, hy = q => V.dot(V.sub(q, a.p), up), lo = Math.min(0, hy(b.p)), hi = Math.max(hy(V.add(a.p, V.mul(a.up, hgt(a)))), hy(V.add(b.p, V.mul(b.up, hgt(b))))), wd = (hgt(a) + hgt(b)) * 0.36 + 0.55;
        // たて長の画面では 横からでなく ななめから（きき手の 肩がわ）撮って、2人を 大きく見せる。話すほうへ 少し寄る
        const pt = clamp((1.15 - as) / 0.5, 0, 1), a0 = o.az == null ? 10 * sd : o.az, az = a0 + ((Math.sign(o.az || sd) * Math.max(Math.abs(a0), 46)) - a0) * pt, flat2 = V.sub(ab, V.mul(up, V.dot(ab, up))), sep = V.len(flat2), cs = Math.abs(Math.cos(az * DEG)), k = this.lastWho === who[1] ? 0.58 : this.lastWho === who[0] ? 0.42 : 0.5;
        l = V.add(V.add(a.p, V.mul(flat2, pt ? 0.5 + (k - 0.5) * pt : 0.5)), V.mul(up, lo + (hi - lo) * 0.52)); d = fit((hi - lo) * 1.16 + 0.32, sep * cs + wd) + sep * Math.sqrt(1 - cs * cs) * 0.42; dir = around(az, o.el == null ? 8 : o.el, up); }
      else if (k === 'over' && a && b) { const ha = this.head(who[0]), hb = this.head(who[1]); up = b.up; const v = V.norm(V.sub(ha, hb)), sd = V.norm(V.cross(up, v)); l = hb; const cp = V.add(V.add(ha, V.mul(v, 1.5 + hgt(a) * 0.5)), V.add(V.mul(sd, (o.az || 1) * (0.55 + hgt(a) * 0.35)), V.mul(up, 0.35 + hgt(a) * 0.12))); dir = V.norm(V.sub(cp, l)); d = V.len(V.sub(cp, l)) * (w > 1 ? 1.12 : 1); }
      else if (a) { const H = hgt(a), hd = this.head(who[0]); up = a.up; const face = o.az == null ? null : o.az; const es = ((CAST.KINDS[a.k] || {}).eye || { s: H }).s * a.s, up1 = k === 'close' ? -0.02 : k === 'full' ? -0.26 : -0.17; l = V.add(hd, V.mul(up, H * up1)); d = k === 'close' ? fit(es * 1.25 + H * 0.28 + 0.12, es * 1.18 + 0.2) : k === 'full' ? fit(H * 1.42 + 0.35, H * 0.85 + 0.7) : fit(H * 1.12 + 0.3, H * 0.75 + 0.5); dir = around(face == null ? 14 : face, o.el == null ? (k === 'low' ? -4 : k === 'close' ? 3 : 8) : o.el, up); }
      else { l = flat(A, [0, 0.8, 0]); d = 8.5 * w; dir = around(o.az == null ? 0 : o.az, o.el == null ? 16 : o.el, up); }
      if (o.d) d *= o.d; const out = { l, p: V.add(l, V.mul(dir, d)), up, fov: o.fov || 0 }; if (o.off) { const of = V.add(V.add(V.mul(A.x, o.off[0]), V.mul(A.up, o.off[1])), V.mul(A.z, o.off[2] || 0)); out.l = V.add(out.l, of); out.p = V.add(out.p, of); } return this.tame(out, d, o);
    }
    l = typeof sp.l === 'string' ? (sp.l.charAt(0) === '@' ? this.bodyPos(sp.l) : this.head(sp.l)) : flat(A, sp.l || [0, 1, 0]); let p = sp.o ? V.add(this.head(sp.o), V.sub(flat(A, sp.p), A.p)) : flat(A, sp.p); if (w > 1 && !sp.fix) p = V.add(l, V.mul(V.sub(p, l), 1 + (w - 1) * 0.7)); if (sp.roll) up = V.rodr(up, V.norm(V.sub(l, p)), sp.roll * DEG);
    return this.tame({ l, p, up, fov: o.fov || 0 }, V.len(V.sub(l, p)), sp.fix ? { fix: 1 } : o);
  };
  // 話す人・見せたい人の前に ほかの人が かぶるときは、カメラが 横へ まわりこむ
  P.blocked = function (c, who) {
    let m = 0; for (const n of who) { const a = this.ac[n]; if (!a || a.hide || !a.p || !(CAST.KINDS[a.k] || {}).h) continue; const h = this.head(n), v = V.sub(c, h), L2 = V.dot(v, v); for (const q in this.ac) { const b = this.ac[q]; if (q === n || b.hide || !b.p || !(CAST.KINDS[b.k] || {}).h) continue; const H = hgt(b), e = V.sub(V.add(b.p, V.mul(b.up, H * 0.5)), h), k = clamp(V.dot(e, v) / L2, 0, 1), r = H * 0.44; if (k > 0.08) m = Math.max(m, 1 - V.len(V.sub(e, V.mul(v, k))) / r); } } return m;
  };
  P.around = function (c, a) { return a ? V.add(c.l, V.rodr(V.sub(c.p, c.l), c.up, a * DEG)) : c.p; };
  P.clearWay = function () {
    const b = this.camB, o = b.o || {}, s = typeof b.sp === 'string'; if (o.fix || o.level || (s ? /^(over|wide)/.test(b.sp) : b.sp.fix || b.sp.o)) { this.occT = 0; return; } const who = s ? (b.sp.split(':')[1] || '').split(',').filter(Boolean) : []; if (this.line && this.line.who && who.indexOf(this.line.who) < 0) who.push(this.line.who); if (!who.length) { this.occT = 0; return; }
    const c = this.shot0(b.sp, o); let best = 0, bv = 9; for (const a of [this.occT || 0, 0, 16, -16, 30, -30, 45, -45, 60, -60]) { const v = Math.max(0.12, this.blocked(this.around(c, a), who)); if (v < bv - 0.04) { bv = v; best = a; } if (bv <= 0.121) break; } this.occT = best;
  };
  P.shot = function (sp, o) { const c = this.shot0(sp, o), a = this.occ || 0; if (Math.abs(a) < 0.05) return c; c.p = this.around(c, a); const oy = c.oy; this.tame(c, 0, o); c.oy = oy; return c; };
  // 星や建物に カメラが めりこまないように 持ち上げる。せりふの箱のぶんは、絵ぜんたいを 上へ ずらす（oy。見下ろさないので 顔が 正面に見える）
  P.tame = function (c, d, o) {
    const S = this.A.S; let p = c.p; if (S) for (let i = 0; i < 14; i++) { let m = 9; for (let b = 0; b < S.L.bodies.length; b++) { if (!E.bodyActive(S, b)) continue; const B = S.L.bodies[b]; if (V.len(V.sub(p, S.xf[b].p)) > B.br + 2) continue; const r = E.sdfW(S, b, p); if (r[0] < m) m = r[0]; } if (m > 0.45) break; p = V.add(p, V.mul(c.up, 0.35)); }
    c.p = p; c.oy = o && (o.level || o.fix) ? 0 : this.bx; return c;
  };
  // へやの 中：カベや 家具に めりこむときは、見る点の ほうへ まっすぐ 寄る
  P.indoor = function (p, l) {
    const S = this.A.S; if (!S) return p; for (let i = 0; i < 12; i++) { let m = 9; for (let b = 0; b < S.L.bodies.length; b++) { if (!E.bodyActive(S, b)) continue; if (V.len(V.sub(p, S.xf[b].p)) > S.L.bodies[b].br + 1) continue; m = Math.min(m, E.sdfW(S, b, p)[0]); } if (m > 0.16) break; p = mix(p, l, 0.09); } return p;
  };
  P.camSet = function (st) { const cur = this.camNow ? this.camNow : null, dur = this.opt.rm ? 0 : (st[2] || 0); this.camB = { sp: st[1], o: st[3] || {} }; this.camA = dur > 0 && cur ? { p: cur.p, l: cur.l, up: cur.up, fov: cur.fov, oy: cur.oy || 0 } : null; this.camT = 0; this.camD = dur; this.camE = EASE[(st[3] || {}).ease] || ez; this.camZ = 0; this.shots++; this.occT = 0; this.clearWay(); if (!(dur > 0)) { this.occ = this.occT; const c = this.shot(st[1], this.camB.o); this.camNow = { p: c.p.slice(), l: c.l.slice(), up: c.up.slice(), fov: c.fov || 1, oy: c.oy }; for (const n in this.ac) this.sync(this.ac[n], 1); } };
  P.cam = function () {
    this.occ = (this.occ || 0) + ((this.occT || 0) - (this.occ || 0)) * Math.min(1, (this.dt || 1 / 60) * 2.4);
    const b = this.shot(this.camB.sp, this.camB.o); let c = b; if (this.camA && this.camT < this.camD) { const k = this.camE(this.camT / this.camD); c = { p: mix(this.camA.p, b.p, k), l: mix(this.camA.l, b.l, k), up: V.norm(mix(this.camA.up, b.up, k)), fov: (this.camA.fov || 1) + ((b.fov || 1) - (this.camA.fov || 1)) * k, oy: this.camA.oy + (b.oy - this.camA.oy) * k }; }
    this.camNow = { p: c.p.slice(), l: c.l.slice(), up: c.up.slice(), fov: c.fov || 1, oy: c.oy || 0 };
    // 止め絵に見えないよう、とてもゆっくり 寄りながら 横に流れる
    let p = c.p; if (!this.opt.rm && !(this.camB.o && this.camB.o.still)) { const z = Math.min(1, this.camZ / 14), v = V.sub(c.p, c.l); p = V.add(c.l, V.mul(V.rodr(v, c.up, Math.sin(this.camZ * 0.13) * 0.09 * (this.camB.o.sway == null ? 1 : this.camB.o.sway)), 1 - 0.1 * ez(z))); }
    p = this.indoor(p, c.l);
    let f = V.norm(V.sub(c.l, p)); if (this.shk > 0 && !this.opt.rm) { const s = this.shk * 0.06, t = this.t; f = V.norm(V.add(f, [Math.sin(t * 71) * s, Math.cos(t * 83) * s, Math.sin(t * 59) * s])); }
    let u = c.up; if (Math.abs(V.dot(f, u)) > 0.985) u = this.A.z; const as = this.opt.aspect ? this.opt.aspect() : 1.6; return { p, f, u, l: c.l, fov: (as < 0.8 ? 1.0 : 0.82) * (c.fov || 1), oy: c.oy || 0 };
  };
  P.tween = function (d, fn, e) { if (d <= 0) { fn(1); return; } this.tw.push({ t: 0, d, fn, e: EASE[e] || ez }); };
  P.pos = function (q) { if (typeof q === 'string') return q.charAt(0) === '@' ? this.bodyPos(q) : this.head(q); const s = spot(this.A, q[0], q[2], q[1]); return s.p; };
  P.next = function () { // カメラの切りかえは shot を先に計算するので、役者が まだ いないときも 動く
    let guard = 0; while (!this.done && guard++ < 400) { this.i++; const st = this.scene.steps[this.i]; if (!st) { this.finish(false); return; } this.run(st); if (BLOCK[st[0]]) return; }
  };
  P.run = function (st) {
    const a = typeof st[1] === 'string' ? this.ac[st[1]] : null, o = st[4] || {}, t = this.t;
    switch (st[0]) {
      case 'cast': for (const n in st[1]) this.putActor(n, st[1][n]); for (const n in st[1]) this.sync(this.ac[n], 1); break;
      case 'cam': this.camSet(st); break;
      case 'say': { this.lastWho = st[1]; for (const n in this.ac) this.ac[n].talk = 0; if (a) { a.talk = 1; if (o.a) CAST.setAnim(a, o.a, t); if (o.e) a.eye = o.e; else a.eye = null; } this.line = { kind: 'say', who: st[1], text: this.txt(st[2], st[3]), n: 0, full: false, t: 0, voice: a && CAST.KINDS[a.k] ? CAST.KINDS[a.k].voice : st[1] === 'BOSS' ? 120 : 400 }; this.clearWay(); break; }
      case 'nar': for (const n in this.ac) this.ac[n].talk = 0; this.line = { kind: 'nar', who: '', text: this.txt(st[1], st[2]), n: 0, full: false, t: 0, voice: 0 }; break;
      case 'title': this.line = { kind: 'title', who: '', text: this.txt(st[1], st[2]), sub: st[3] ? this.txt(st[3], st[4] || st[3]) : '', n: 999, full: true, t: 0, voice: 0, auto: st[5] || 2.6 }; break;
      case 'wait': this.wait = st[1]; this.line = null; for (const n in this.ac) this.ac[n].talk = 0; break;
      case 'until': this.wait = Math.max(0, st[1] - t); this.line = null; break; // 場面の 時計が その秒に なるまで（曲に あわせる）
      case 'go': { const go = st[4] || {}, fl = a.l.slice(), fh = a.h, tl = st[2], th = go.h == null ? a.h : go.h, d = st[3] || 1, v = Math.hypot(tl[0] - fl[0], tl[1] - fl[1]) / d; if (!go.slide && !go.keep) { a.look = null; if (v > 0.05) a.yaw = Math.atan2(tl[0] - fl[0], tl[1] - fl[1]) / DEG; } if (!go.slide && !go.arc && th === fh) a.mv = go.run ? 7 : Math.max(0.1, v); this.tween(d, k => { a.l = [fl[0] + (tl[0] - fl[0]) * k, fl[1] + (tl[1] - fl[1]) * k]; a.h = fh + (th - fh) * k + (go.arc ? go.arc * 4 * k * (1 - k) : 0); if (k >= 1) { a.mv = 0; a.pv = a.pl || null; a.at = this.t; if (go.face != null) { if (typeof go.face === 'string') a.look = go.face; else { a.look = null; a.yaw = go.face; } } } }, go.ease || (go.slide || go.arc || th !== fh ? 'io' : 'l')); break; }
      case 'anim': CAST.setAnim(a, st[2], t); a.eye = st[3] || null; break;
      case 'face': if (typeof st[2] === 'string') a.look = st[2]; else { a.look = null; a.yaw = st[2]; } break;
      case 'set': { const to = st[2], d = st[3] || 0; for (const k in to) { const from = a[k], v = to[k]; if (typeof v === 'number' && d > 0) { const f0 = typeof from === 'number' ? from : (k === 's' || k === 'flame' || k === 'a' ? 1 : 0); this.tween(d, q => { a[k] = f0 + (v - f0) * q; }); } else a[k] = k === 'col' ? col(v) : v; } break; }
      case 'hide': delete this.ac[st[1]]; break;
      case 'fx': this.out.push(['fx', st[1], this.pos(st[2]), col(st[3]), st[4] || 16, this.A.up]); break;
      case 'music': this.cue = st[1]; break; // この先の 曲（'' ＝ 音楽なし）
      case 'snd': this.out.push(['snd', st[1]]); break;
      case 'shake': this.shk = st[1]; break;
      case 'fade': { this.dark = { a: this.dark.a, from: this.dark.a, to: st[1], t: 0, d: st[2] || 0.6, col: st[3] || this.dark.col }; this.wait = st[2] || 0.6; this.line = null; break; }
      case 'stage': this.ac = {}; this.tw = []; this.setStage(st[1], st[2]); this.camNow = null; this.camSet(['cam', 'wide', 0]); break;
      case 'stars': this.runStars(st[1], st[2] || {}); break;
      case 'flash': this.out.push(['flash', st[1] || 0.8]); break;
      default: throw new Error('unknown step ' + st[0] + ' in ' + this.scene.id);
    }
  };
  // 空の灯り：'on' 数だけ ともす・'out' 1つずつ 消す・'back' 1つずつ もどす・'to' 1点へ あつまる
  P.runStars = function (m, o) {
    if (m === 'on') { this.stars = []; let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < (o.n || 40); i++) { const az = (rnd() - 0.5) * (o.w || 150) * DEG, el = (4 + rnd() * (o.el || 62)) * DEG, r = 55 + rnd() * 25; this.stars.push({ q: [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, -Math.cos(az) * Math.cos(el) * r * (o.back ? -1 : 1)], s: 1.8 + rnd() * 3.4, c: [COL.gold, COL.white, COL.cyan, COL.pink][Math.floor(rnd() * 4)], a: o.a == null ? 1 : o.a, ph: rnd() * 9 }); } }
    else { const n = this.stars.length, d = o.d || 3, to = o.to || null; this.stars.forEach((s, i) => { s.k0 = this.t + (i / n) * d * 0.85; s.dur = d * 0.25; s.a0 = s.a; s.a1 = m === 'back' ? 1 : 0; s.q0 = s.q.slice(); s.q1 = to; }); }
  };
  P.advance = function () { if (this.done) return; const l = this.line; if (l && !l.full) { l.n = l.text.length; l.full = true; return; } if (l) { this.line = null; this.next(); } };
  P.finish = function (skipped) { if (this.done) return; this.done = true; this.skipped = !!skipped; this.line = null; };
  P.skip = function () { this.finish(true); };
  P.step = function (dt) {
    if (this.done) return; this.dt = dt; this.bx += (this.boxNow() - this.bx) * (1 - Math.exp(-dt * 6)); this.t += dt; this.camT += dt; this.camZ += dt; this.shk = Math.max(0, this.shk - dt * 1.6);
    const run = this.tw; this.tw = []; for (const w of run) { w.t += dt; const k = Math.min(1, w.t / w.d); w.fn(w.e(k)); if (k < 1) this.tw.push(w); }
    if (this.dark.d && this.dark.t < this.dark.d) { this.dark.t = Math.min(this.dark.d, this.dark.t + dt); this.dark.a = this.dark.from + (this.dark.to - this.dark.from) * (this.dark.t / this.dark.d); }
    for (const n in this.ac) this.sync(this.ac[n]);
    for (const s of this.stars) if (s.k0 != null) { const k = clamp((this.t - s.k0) / s.dur, 0, 1); s.a = s.a0 + (s.a1 - s.a0) * k; if (s.q1) s.q = mix(s.q0, s.q1, k * k); }
    const l = this.line;
    if (l) { l.t += dt; if (!l.full) { const n0 = Math.floor(l.n); l.n += dt * (this.opt.lang === 'en' ? 48 : 26); if (Math.floor(l.n) > n0 && Math.floor(l.n) % 2 === 0 && /\S/.test(l.text.charAt(n0)) && l.voice) this.out.push(['voice', l.voice]); if (l.n >= l.text.length) { l.n = l.text.length; l.full = true; for (const n in this.ac) this.ac[n].talk = 0; } } else if (l.auto && l.t >= l.auto) { this.line = null; this.next(); } else if (this.opt.auto) this.advance(); return; }
    this.wait -= dt; if (this.wait <= 0) this.next();
  };
  // この場面で 描くもの（objs と 光）
  P.draw = function (objs, fx) { for (const n in this.ac) { const a = this.ac[n]; CAST.draw(objs, fx, a, this.t); if (a.to && this.ac[a.to]) { const d = V.sub(this.head(a.to), a.p), L = V.len(d) || 1; CAST.beam(fx, a.p, V.mul(d, 1 / L), L, a.col, a.a == null ? 0.35 : a.a * 0.5, 1.6); } if (a.sweep) { const w = this.t * a.sweep, dd = V.norm(V.add(V.add(V.mul(this.A.x, Math.cos(w)), V.mul(this.A.z, Math.sin(w))), V.mul(this.A.up, a.sweepY || 0.08))); CAST.beam(fx, a.p, dd, 16, a.col, 0.34, 2.6); } } for (const s of this.stars) if (s.a > 0.01) fx.glow(flat(this.A, s.q), s.c, s.s * (0.85 + Math.sin(this.t * 2 + s.ph) * 0.15), s.a); };

  // ---------- 場面だけの 小さな舞台（星の形は engine の体。ミッションの記録とは 無関係） ----------
  const SKY = { night: { n1: [0.06, 0.09, 0.3], n2: [0.35, 0.22, 0.6], band: [0.3, 0.9, 0.3], sun: [0.45, 0.7, 0.55], sunc: [0.95, 0.92, 1], stars: 0.6 }, dusk: { n1: [0.16, 0.12, 0.4], n2: [0.8, 0.42, 0.5], band: [0.2, 0.95, 0.2], sun: [-0.5, 0.45, 0.74], sunc: [1, 0.86, 0.66], stars: 0.8 }, dark: { n1: [0.02, 0.02, 0.06], n2: [0.1, 0.05, 0.2], band: [0.3, 0.9, 0.3], sun: [0.3, 0.8, 0.5], sunc: [0.6, 0.58, 0.95], stars: 0.12 }, dawn: { n1: [0.24, 0.3, 0.62], n2: [1, 0.62, 0.5], band: [0.1, 0.96, 0.2], sun: [0.5, 0.4, 0.76], sunc: [1, 0.92, 0.72], stars: 0.5 } };
  const one = (id, surf, r, sky, deco) => ({ id: 'set_' + id, name: { ja: id, en: id }, theme: 'set', sky: SKY[sky], bodies: [{ id: 'g', k: 's', p: [0, 0, 0], r, surf }], ents: [{ k: 'keep', b: 'g', l: [0, r, 0] }, { k: 'keep', b: 'g', l: [2, r - 0.3, 0.6] }, { k: 'keep', b: 'g', l: [-2, r - 0.3, 0.6] }, { k: 'keep', b: 'g', l: [0.4, r - 0.4, 2.4] }, { k: 'keep', b: 'g', l: [0, r - 0.4, -2] }], zones: [], missions: [{ id: 'x', start: { b: 'g', l: [0, r + 0.5, 0] } }], deco: deco || [] });
  const SETS = {
    home: () => one('home', 'grass', 9, 'night', [{ dir: [-0.5, 0.35, -0.8], r: 30, col: [0.95, 0.65, 0.4], ring: 1 }, { dir: [0.75, 0.4, -0.55], r: 16, col: [0.45, 0.75, 0.95] }]),
    homedawn: () => one('homedawn', 'grass', 9, 'dawn', [{ dir: [-0.5, 0.35, -0.8], r: 30, col: [0.95, 0.65, 0.4], ring: 1 }]),
    void: () => one('void', 'stone', 3, 'dark'),
    old: () => one('old', 'moss', 10, 'dusk', [{ dir: [0.6, 0.35, -0.75], r: 26, col: [0.95, 0.75, 0.45] }]),
    oldnight: () => one('oldnight', 'moss', 10, 'night', [{ dir: [0.6, 0.35, -0.75], r: 26, col: [0.6, 0.6, 0.85] }]),
    olddark: () => one('olddark', 'moss', 10, 'dark'),
    farlight: () => one('farlight', 'stone', 10, 'night', [{ dir: [0.75, 0.3, -0.6], r: 14, col: [0.45, 0.5, 0.8] }]),
    farlightdawn: () => one('farlightdawn', 'stone', 10, 'dawn', [{ dir: [0.8, 0.35, -0.6], r: 14, col: [0.75, 0.6, 0.8] }]),
    crown: () => one('crown', 'dusk', 12, 'dark', [{ dir: [0, 0.3, -0.95], r: 34, col: [0.45, 0.3, 0.8], ring: 1 }]),
    crowndawn: () => one('crowndawn', 'star', 12, 'dawn', [{ dir: [0, 0.3, -0.95], r: 34, col: [1, 0.75, 0.5], ring: 1 }]),
  };
  const GalaxyCine = { SKY, Cine, makeAnchor, groundAt, spot, flat, SETS, BLOCK, COL, create: (sc, opt) => new Cine(sc, opt) };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyCine; else root.GalaxyCine = GalaxyCine;
})(typeof window !== 'undefined' ? window : globalThis);
