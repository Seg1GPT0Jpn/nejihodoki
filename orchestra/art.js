// orchestra/art.js — draws the concert stage (original vector art; the players are plain shapes, no real people) in a pseudo-3D view FROM THE PODIUM:
// the conductor's stand in the foreground, the orchestra on rising risers receding into the hall, every player scaled by depth. The sections perform in time
// with the notes (strings bow, winds breathe and lift, brass raise, timpani strike, the harp plucks), lean with the dynamics, look up at the conductor on cues,
// turn their heads towards the baton and react to ragged vs good conducting. Entrance glows, the baton trail, the beat-pattern guide, the ghost baton, the level
// meter and the score-follow bar are drawn on top. UMD: window.OrchArt. Canvas 2D in CSS pixels (the context is scaled by the device pixel ratio); the static
// hall and the foreground are pre-rendered to offscreen canvases (rebuilt only on resize / theme change).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OrchArt = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // The classic beat patterns as points the baton visits (x right, y down, 0..1 inside a small box)
  const PATTERNS = {
    1: [[0.5, 0.15], [0.5, 0.85]],
    2: [[0.5, 0.15], [0.5, 0.88], [0.78, 0.4]],
    3: [[0.5, 0.15], [0.5, 0.88], [0.86, 0.6], [0.78, 0.3]],
    4: [[0.5, 0.15], [0.5, 0.88], [0.14, 0.62], [0.86, 0.62], [0.6, 0.25]],
    5: [[0.5, 0.15], [0.5, 0.88], [0.18, 0.7], [0.4, 0.5], [0.8, 0.55], [0.62, 0.25]],
  };
  const BEATPOINT = { 1: [1], 2: [1, 2], 3: [1, 2, 3], 4: [1, 2, 3, 4] };

  function pal(dark) {
    return dark
      ? { bg0: '#1b1015', bg1: '#2a1820', wall0: '#150b10', wall1: '#33202a', floor0: '#6a4634', floor1: '#2e1b19', tierTop: '#5b3b2d', tierFace: '#22130f', pipe: '#9a8a74', pipeHi: '#d8c8aa',
          rim: 'rgba(255,214,150,.22)', ink: '#f6ecdf', dim: 'rgba(246,236,223,.7)', podium: '#5b2a2f', podiumTop: '#7a3a40',
          gold: '#ffcf6a', good: '#7be0a0', bad: '#ff8f80', panel: 'rgba(0,0,0,.34)', line: 'rgba(255,255,255,.2)', trail: '255,236,190', seat: 0.62, stand: 'rgba(255,255,255,.22)',
          body: l => 'hsl(' + l + ',24%,38%)', bodyD: l => 'hsl(' + l + ',24%,26%)', sheet: '#cfc3a4', wood: '#b0693a', woodD: '#6e3a1c', brass: '#f0bf55', brassD: '#a8741c', silver: '#dfe6ee', bow: '#e8d9b8', label: 'rgba(14,6,10,.66)', spot: '255,226,170' }
      : { bg0: '#f6ecdf', bg1: '#e9d8c3', wall0: '#eadbc3', wall1: '#cdb391', floor0: '#e0b27a', floor1: '#b88a58', tierTop: '#d6a971', tierFace: '#8c5c38', pipe: '#b49e80', pipeHi: '#efe1c4',
          rim: 'rgba(90,40,30,.28)', ink: '#2c1a14', dim: 'rgba(44,26,20,.72)', podium: '#8a3b3f', podiumTop: '#a8494e',
          gold: '#b8780a', good: '#2c8a52', bad: '#c2412a', panel: 'rgba(255,255,255,.55)', line: 'rgba(60,30,20,.25)', trail: '120,60,30', seat: 0.5, stand: 'rgba(60,30,20,.3)',
          body: l => 'hsl(' + l + ',22%,24%)', bodyD: l => 'hsl(' + l + ',22%,15%)', sheet: '#f6efdc', wood: '#9a5326', woodD: '#5e2e12', brass: '#d9a02e', brassD: '#8e5d0c', silver: '#9aa6b4', bow: '#3a2216', label: 'rgba(255,248,236,.82)', spot: '255,238,200' };
  }
  const hsl = (h, s, l, a) => 'hsla(' + h + ',' + s + '%,' + l + '%,' + (a == null ? 1 : a) + ')';
  const SKIN = ['#f0c9a4', '#e3b088', '#c68e66', '#9a6a49', '#f6d7bb'];
  const HAIR = ['#2a1b14', '#4a3020', '#16110f', '#6b4a2c', '#8d8d92', '#1d1d26'];
  const STRINGS = { vln: 1, vla: 1, vc: 1, cb: 1 };
  const WINDS = { fl: 1, ob: 1, cl: 1, fg: 1, hn: 1, tp: 1, tb: 1, tu: 1 };
  const NOSTAND = { vc: 1, cb: 1, timp: 1, bd: 1, cym: 1, harp: 1 };
  const root = typeof self !== 'undefined' ? self : globalThis, SEAT = root.OrchSeating, SEC_SEED = id => id.charCodeAt(0) * 0.7 + id.length * 3.1 + id.charCodeAt(id.length - 1) * 1.3;

  function create(canvas, o) {
    const ctx = canvas.getContext('2d'), P2 = root.OrchPlayers; let SP = null; // the pictures of the players, made once per size
    const A = { W: 0, H: 0, dpr: 1, cfg: Object.assign({ dark: true, en: false, reduced: false, T: s => s }, o || {}), seats: {}, barRect: null, stageH: 0, state: {}, mood: { rag: 0, good: 0 }, prevNow: null, hall: null, fore: null, gaze: { x: 0, y: 0, on: false } };
    A.setCfg = c => Object.assign(A.cfg, c);
    A.resize = function (w, h, dpr) {
      A.dpr = dpr || (typeof devicePixelRatio === 'number' ? Math.min(2.5, devicePixelRatio) : 1);
      A.W = Math.max(160, Math.round(w)); A.H = Math.max(160, Math.round(h));
      canvas.width = Math.round(A.W * A.dpr); canvas.height = Math.round(A.H * A.dpr); canvas.style.width = A.W + 'px'; canvas.style.height = A.H + 'px';
      A.barH = clamp(Math.round(A.H * 0.15), 50, 84); A.stageH = A.H - A.barH; A.scale = Math.min(A.W, A.stageH);
      A.hall = A.fore = null; A.geom();
    };

    // ---- the camera: the conductor's eye looking at the stage. s = 1 at the podium, smaller further back --------------------------------------------------
    A.geom = function () {
      A.cam = SEAT.camera(A.W, A.stageH);
      const H = A.stageH, W = A.W;
      A.hy = H * (W > H * 1.3 ? 0.2 : 0.19); A.yf = H * 0.9; A.rh = Math.max(5, H * 0.03); A.K = 0.95;
      A.u0 = A.cam.head * A.cam.f / (SEAT.EYE + 2); SP = null;
    };
    A.geom();

    // seat positions in CSS pixels for the given sections definitions: the centre of the cluster of players
    A.layout = function (secs) {
      A.seats = {}; A.state = {}; A.geom();
      secs.forEach(s => {
        const d = s.def; if (!d) return;
        const inst = d.inst, big = A.W > 560, stand = P2.STANDING[inst], pos = SEAT.seats(s.id, d.n, big, d.band, !big && A.W < A.stageH), slots = [];
        pos.forEach((q, i) => { const g = A.cam.p(q.x, q.z, q.h), u = A.cam.head * g[2], yaw = Math.round((Math.atan2(-q.x, q.z) - Math.atan2(-q.x, q.z + SEAT.EYE)) / 0.0873) * 0.0873; slots.push({ i, z: q.z, x: g[0], y: g[1] - u * (stand ? 4.5 : 3.85), foot: g[1], u, yaw, stand: q.stand ? A.cam.p(q.stand[0], q.stand[1], q.h) : null, standZ: q.stand ? q.stand[1] : 0, V: P2.variant(i * 1.7 + d.hue * 0.31 + SEC_SEED(s.id), inst), ph: hash(i * 3.1 + d.hue) * TAU, r: hash(i * 7.7 + d.hue * 0.37 + 1) }); });
        slots.sort((p, q) => q.z - p.z);
        const n = slots.length, mx = slots.reduce((a, q) => a + q.x, 0) / n, mz = slots.reduce((a, q) => a + q.foot, 0) / n, u = slots.reduce((a, q) => a + q.u, 0) / n, wide = u * ({ timp: 2.9, mar: 2.5, vib: 2, bd: 1.9, harp: 2.2 }[inst] || 1.1), mid = slots.slice().sort((p, q) => Math.hypot(p.x - mx, p.foot - mz) - Math.hypot(q.x - mx, q.foot - mz))[0], front = slots.filter(q => Math.abs(q.x - mx) < u * 4).sort((p, q) => q.foot - p.foot)[0] || slots[n - 1];
        const L0 = Math.min(...slots.map(q => q.x)) - wide, R0 = Math.max(...slots.map(q => q.x)) + wide, top = Math.min(...slots.map(q => q.y - q.u * 1.4)), bot = Math.max(...slots.map(q => q.foot));
        A.seats[s.id] = { id: s.id, x: mid.x + (inst === 'harp' ? u : 0), y: mid.y + mid.u * 0.6, hue: d.hue, n, inst, def: d, u, pr: u * 1.35, r: u * 2, halfW: (R0 - L0) / 2, halfH: (bot - top) / 2, cx: front.x, foot: front.foot, top, bot, slots, wide, labelW: 0, labelKey: '' };
      });
      const all = []; A.seatList().forEach(s => s.slots.forEach(q => { all.push({ z: q.z, s, q }); if (q.stand) all.push({ z: q.standZ, st: q.stand, s, q0: q }); })); A.order = all.sort((a, b) => b.z - a.z);
      A.podium = { x: A.W * 0.5, y: A.stageH * 0.94 };
    };
    A.hit = function (x, y) { // the nearest player, measured to the middle of the body
      let best = null, bd = 1e9; const lim = Math.max(30, A.scale * 0.09);
      for (const id in A.seats) A.seats[id].slots.forEach(q => { const d = Math.max(0, Math.abs(x - q.x) - q.u * 0.4) + Math.max(0, Math.abs(y - q.y - q.u * 0.6) - q.u * 1.2) * 0.8 + Math.hypot(x - q.x, y - q.y - q.u * 0.6) * 0.05; if (d < bd) { bd = d; best = id; } });
      return bd < lim ? best : null;
    };
    A.seatList = () => Object.keys(A.seats).map(k => A.seats[k]);

    function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function offscreen() { const k = Math.min(A.dpr, 2), cv = document.createElement('canvas'); cv.width = Math.round(A.W * k); cv.height = Math.round(A.stageH * k); const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); return { cv, c }; }

    // ---- the static hall (pre-rendered): a wooden concert hall. Shell walls, organ, choir balcony, ceiling reflectors, risers, polished floor ------------------
    function buildHall(dark) {
      const o = offscreen(), c = o.c, P = pal(dark), W = A.W, H = A.stageH, vx = W / 2, Cm = A.cam, PR = (x, z, y) => Cm.p(x, z, y), WZ = 11.9, wallBot = PR(0, WZ, 0)[1] - PR(0, WZ, 0)[2] * 0.5, poly = (pts, f) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = f; c.fill(); };
      const lin = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((k, i) => g.addColorStop(i / (st.length - 1), k)); return g; }, B = dark ? 1 : 1.25, w = (r, g, b, a) => 'rgba(' + Math.min(255, r * B | 0) + ',' + Math.min(255, g * B | 0) + ',' + Math.min(255, b * B | 0) + ',' + (a == null ? 1 : a) + ')';
      c.fillStyle = w(34, 18, 14); c.fillRect(0, 0, W, H);
      const cl = clamp(PR(-8.4, WZ, 0)[0], W * 0.03, W * 0.2), cr = W - cl, ct = wallBot * 0.17; // the back wall; the side walls run from it to the edges of the picture
      c.fillStyle = lin(0, ct, 0, wallBot, [w(120, 72, 38), w(164, 103, 56), w(128, 76, 40)]); c.fillRect(cl, ct, cr - cl, wallBot - ct);
      // side walls: tall panels that lean towards us, each with a lit edge
      const side = m => { const X = x => (m ? W - x : x), n = 6; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x0 = lerp(0, cl, t0), x1 = lerp(0, cl, t1), top = t => lerp(-H * 0.12, ct, t), bot = t => lerp(PR(0, 4, 0)[1], wallBot, t); poly([[X(x0), top(t0)], [X(x1), top(t1)], [X(x1), bot(t1)], [X(x0), bot(t0)]], lin(X(x0), 0, X(x1), 0, i % 2 ? [w(88, 48, 24), w(140, 84, 44)] : [w(150, 92, 50), w(96, 54, 27)])); c.fillStyle = w(255, 214, 150, 0.16); poly([[X(x1 - W * 0.002), top(t1)], [X(x1), top(t1)], [X(x1), bot(t1)], [X(x1 - W * 0.002), bot(t1)]], w(255, 214, 150, 0.35)); } };
      side(false); side(true);
      // boxes on the side walls, with a warm lamp each
      [0.34, 0.68].forEach(t => [0, 1].forEach(m => { const X = x => (m ? W - x : x), y = lerp(H * 0.1, wallBot * 0.5, t), x0 = lerp(0, cl, t - 0.26), x1 = lerp(0, cl, t + 0.12), h = lerp(H * 0.07, H * 0.035, t); poly([[X(x0), y], [X(x1), y + h * 0.18], [X(x1), y + h * 0.95], [X(x0), y + h * 1.25]], lin(0, y, 0, y + h, [w(214, 160, 88), w(120, 72, 34)])); poly([[X(x0), y - h * 0.9], [X(x1), y - h * 0.5], [X(x1), y + h * 0.18], [X(x0), y]], w(30, 14, 12)); const g = c.createRadialGradient(X((x0 + x1) / 2), y - h * 0.3, 0, X((x0 + x1) / 2), y - h * 0.3, h * 1.8); g.addColorStop(0, 'rgba(255,220,150,.75)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(X((x0 + x1) / 2) - h * 2, y - h * 2.4, h * 4, h * 4); }));
      // panels on the back wall
      const np = 14; for (let i = 0; i < np; i++) { const x = lerp(cl, cr, i / np), pw = (cr - cl) / np; c.fillStyle = lin(x, 0, x + pw, 0, [w(80, 44, 22, 0.55), w(210, 148, 86, 0.28), w(70, 38, 18, 0.5)]); c.fillRect(x, ct, pw, wallBot - ct); }
      // the organ: a carved case with three towers
      const oc = W / 2, ow = Math.min(W * 0.36, H * 0.86), obot = wallBot * 0.8, otop = Math.max(2, ct * 0.75), tw = [[-0.5, -0.32, 0.9], [-0.32, -0.12, 0.66], [-0.12, 0.12, 1], [0.12, 0.32, 0.66], [0.32, 0.5, 0.9]];
      tw.forEach((t, k) => { const x0 = oc + t[0] * ow, x1 = oc + t[1] * ow, h = (obot - otop) * t[2], y = obot - h, n = k === 2 ? 9 : 7; c.fillStyle = w(74, 38, 20); c.fillRect(x0 - 2, y - 3, x1 - x0 + 4, h + 3); poly([[x0 - 4, y - 2], [(x0 + x1) / 2, y - (k % 2 ? 4 : H * 0.02)], [x1 + 4, y - 2]], w(196, 140, 66)); for (let i = 0; i < n; i++) { const q = Math.abs(i - (n - 1) / 2) / ((n - 1) / 2), pw = (x1 - x0) / n, px = x0 + i * pw, ph = h * (0.93 - 0.2 * (k % 2 ? 1 - q : q)), py = obot - ph; c.fillStyle = lin(px, 0, px + pw, 0, [w(120, 108, 90), w(250, 238, 206), w(196, 180, 146), w(98, 86, 70)]); c.beginPath(); c.moveTo(px + pw * 0.08, py + pw * 0.3); c.quadraticCurveTo(px + pw / 2, py - pw * 0.15, px + pw * 0.92, py + pw * 0.3); c.lineTo(px + pw * 0.92, obot - h * 0.1); c.lineTo(px + pw * 0.6, obot); c.lineTo(px + pw * 0.4, obot); c.lineTo(px + pw * 0.08, obot - h * 0.1); c.fill(); c.fillStyle = w(50, 32, 20, 0.85); c.beginPath(); c.ellipse(px + pw / 2, obot - h * 0.13, pw * 0.24, pw * 0.2, 0, 0, TAU); c.fill(); } c.fillStyle = w(150, 98, 48); c.fillRect(x0 - 2, obot, x1 - x0 + 4, 3); });
      // the choir balcony in front of the organ
      c.fillStyle = lin(0, wallBot * 0.79, 0, wallBot, [w(222, 166, 98), w(150, 94, 48), w(92, 52, 26)]); c.fillRect(cl, wallBot * 0.81, cr - cl, wallBot * 0.19); c.fillStyle = w(255, 226, 170, 0.75); c.fillRect(cl, wallBot * 0.81, cr - cl, 1.5); for (let i = 1; i < 18; i++) { c.fillStyle = w(70, 38, 18, 0.5); c.fillRect(lerp(cl, cr, i / 18), wallBot * 0.84, 1.2, wallBot * 0.13); }
      // ceiling: curved wooden reflectors with a row of lamps
      for (let i = 0; i < 5; i++) { const x = W * (0.1 + i * 0.2), y = -H * 0.012, rw = W * 0.095, h = ct * 0.95; c.fillStyle = lin(0, y, 0, y + h, [w(104, 60, 32), w(190, 126, 72)]); c.beginPath(); c.moveTo(x - rw, y); c.lineTo(x + rw, y); c.quadraticCurveTo(x + rw * 0.9, y + h, x, y + h * 1.12); c.quadraticCurveTo(x - rw * 0.9, y + h, x - rw, y); c.fill(); c.strokeStyle = w(255, 226, 170, 0.45); c.lineWidth = 1; c.stroke(); }
      for (let i = 0; i < 7; i++) { const x = W * (0.08 + i * 0.14), y = ct * 1.05, r = Math.max(8, H * 0.075), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(0.09, 'rgba(255,240,200,.95)'); g.addColorStop(0.2, 'rgba(255,214,140,.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
      // the floor and the risers, back to front: honey-coloured boards with a polish
      const boards = (z0, z1, hw, y, tint) => { const a = PR(-hw, z0, y), b = PR(hw, z0, y), d = PR(hw, z1, y), e = PR(-hw, z1, y); c.save(); c.beginPath(); [a, b, d, e].forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = lin(0, e[1], 0, a[1], tint); c.fill(); c.clip(); const bw = 0.32; for (let i = -Math.ceil(hw / bw); i <= hw / bw; i++) { const X = i * bw, p = PR(X, z0, y), q = PR(X, z1, y), p1 = PR(X + bw, z0, y), q1 = PR(X + bw, z1, y), k = hash(i * 9.1 + z0); if (k > 0.35) poly([[p[0], p[1]], [p1[0], p1[1]], [q1[0], q1[1]], [q[0], q[1]]], k > 0.68 ? w(255, 214, 156, 0.13) : w(70, 32, 12, 0.1)); c.strokeStyle = w(70, 34, 14, 0.26); c.lineWidth = 0.8; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } c.restore(); return [a, b]; };
      c.fillStyle = w(150, 92, 50); c.fillRect(0, wallBot, W, H - wallBot); boards(-3.5, WZ, 16, 0, [w(150, 94, 52), w(204, 142, 86), w(186, 124, 72)]);
      for (let e = 4; e >= 1; e--) { const nz = W <= 560 && W < H ? SEAT.NARROW : 0, T0 = SEAT.STEPS[e - 1], T = [T0[0] - nz, T0[1] - nz, T0[2]], y = SEAT.RISE[e], y0 = 0; const g = PR(0, T[0], 0), sh = g[2] * 0.5; c.fillStyle = lin(0, g[1], 0, g[1] + sh * 0.6, ['rgba(40,16,6,.4)', 'rgba(40,16,6,0)']); const a0 = PR(-T[2], T[0], 0), b0 = PR(T[2], T[0], 0); c.fillRect(a0[0], g[1], b0[0] - a0[0], sh * 0.6); const [a, b] = boards(T[0], T[1], T[2], y, [w(172, 110, 62), w(218, 156, 96)]); poly([[a[0], a[1]], [b[0], b[1]], [b0[0], b0[1]], [a0[0], a0[1]]], lin(0, a[1], 0, a0[1], [w(132, 78, 40), w(72, 38, 18)])); c.fillStyle = w(255, 230, 178, 0.75); c.fillRect(a[0], a[1] - 0.8, b[0] - a[0], 1.6); [[-1, a, a0], [1, b, b0]].forEach(q => { const bk = PR(q[0] * T[2], T[1], y), bk0 = PR(q[0] * T[2], T[1], y0); if ((bk[0] - q[1][0]) * q[0] > 0) poly([[q[1][0], q[1][1]], [bk[0], bk[1]], [bk0[0], bk0[1]], [q[2][0], q[2][1]]], w(92, 52, 26)); }); }
      // light: pools from above, darker corners
      [[0.5, 0.62, 0.62, 0.3], [0.2, 0.6, 0.34, 0.18], [0.8, 0.6, 0.34, 0.18]].forEach(q => { const g = c.createRadialGradient(W * q[0], H * q[1], 4, W * q[0], H * q[1], W * q[2]); g.addColorStop(0, 'rgba(255,232,180,' + q[3] + ')'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(0, wallBot, W, H - wallBot); });
      if (dark) { const g = c.createRadialGradient(vx, H * 0.5, Math.min(W, H) * 0.42, vx, H * 0.5, Math.hypot(W, H) * 0.6); g.addColorStop(0, 'rgba(16,6,8,0)'); g.addColorStop(1, 'rgba(16,6,8,.62)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      // 客席の 明かり：ダークは 本番の くらさ（舞台の まん中だけ 照らす）、ライトは 明るい リハーサルの 光
      if (dark) { c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createRadialGradient(vx, H * 0.72, H * 0.12, vx, H * 0.62, Math.max(W * 0.62, H * 0.9)); g.addColorStop(0, 'rgb(205,180,160)'); g.addColorStop(0.5, 'rgb(138,114,108)'); g.addColorStop(1, 'rgb(82,64,72)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
      else { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgb(84,68,50)'; c.fillRect(0, 0, W, H); c.restore(); }
      A.hall = { cv: o.cv, dark };
    }
    // ---- the static foreground (pre-rendered): vignette, podium, rail and the conductor's stand -------------------------------------------------------------
    function buildFore(dark) {
      const o = offscreen(), c = o.c, P = pal(dark), W = A.W, H = A.stageH, cx = W / 2;
      let g = c.createRadialGradient(cx, H * 0.55, Math.min(W, H) * 0.35, cx, H * 0.55, Math.max(W, H) * 0.85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, dark ? 'rgba(0,0,0,.5)' : 'rgba(60,25,10,.28)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      g = c.createLinearGradient(0, H * 0.78, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, dark ? 'rgba(0,0,0,.45)' : 'rgba(60,25,10,.3)'); c.fillStyle = g; c.fillRect(0, H * 0.78, W, H * 0.22);
      // the podium (we stand on it) and its brass rail
      const pw = Math.min(W * 0.62, 360), py = H * 0.905;
      g = c.createLinearGradient(0, py, 0, H); g.addColorStop(0, P.podiumTop); g.addColorStop(1, P.podium); c.fillStyle = g; roundRect(c, cx - pw / 2, py, pw, H - py + 14, 14); c.fill();
      c.strokeStyle = P.brass; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - pw / 2 + 10, py + 6); c.quadraticCurveTo(cx, py - 10, cx + pw / 2 - 10, py + 6); c.stroke();
      // the stand: a lit score on a desk, seen from behind
      const sw = Math.min(46, W * 0.12), y0 = H * 0.832, y1 = H * 0.9;
      g = c.createRadialGradient(cx, y0, 2, cx, y0, sw * 2.2); g.addColorStop(0, 'rgba(' + P.spot + ',.45)'); g.addColorStop(1, 'rgba(' + P.spot + ',0)'); c.fillStyle = g; c.fillRect(cx - sw * 2.4, y0 - sw * 2, sw * 4.8, sw * 4);
      c.fillStyle = dark ? '#0d0709' : '#3a2018'; c.beginPath(); c.moveTo(cx - sw * 0.9, y0 - 2); c.lineTo(cx + sw * 0.9, y0 - 2); c.lineTo(cx + sw * 1.1, y1); c.lineTo(cx - sw * 1.1, y1); c.closePath(); c.fill();
      c.fillStyle = P.sheet; c.beginPath(); c.moveTo(cx - sw * 0.78, y0 + 1); c.lineTo(cx + sw * 0.78, y0 + 1); c.lineTo(cx + sw * 0.94, y1 - 3); c.lineTo(cx - sw * 0.94, y1 - 3); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(40,25,15,.4)'; c.lineWidth = 1; for (let i = 1; i < 6; i++) { const y = lerp(y0, y1 - 3, i / 6), k = i / 6; c.beginPath(); c.moveTo(cx - lerp(sw * 0.74, sw * 0.9, k), y); c.lineTo(cx + lerp(sw * 0.74, sw * 0.9, k), y); c.stroke(); }
      c.strokeStyle = 'rgba(40,25,15,.5)'; c.beginPath(); c.moveTo(cx, y0 + 1); c.lineTo(cx, y1 - 3); c.stroke();
      A.fore = { cv: o.cv, dark };
    }

    // ---- state: note-ons, bows, breathing, looking, moods ------------------------------------------------------------------------------------------------------
    function secState(s) {
      let S = A.state[s.id]; if (S) return S;
      S = A.state[s.id] = { prev: 0, on: -9, nOn: 0, raise: 0, iv: 0.5, lastOn: -9, look: 0.5, breath: 0, pl: [], ph: hash(s.hue * 1.3) * TAU, strike: -9, side: 0, hitAmt: 0 };
      for (let i = 0; i < s.n; i++) S.pl.push({ dir: 1, bow: 0, sway: 0, vs: 0, look: 0.4, flipAt: 0, hitT: -9, slide: 0.5, slideT: 0.5 });
      return S;
    }
    function update(st, dt) {
      const now = st.now, M = A.mood, playing = st.pos > 0.05, tol = Math.max(0.5, st.tol || 1);
      // moods: ragged when the level strays from the target or beats are early/late, good when it follows
      let rt = 0, gt = 0;
      if (playing) { const mis = Math.abs(clamp(st.level, 0, 1) - clamp(st.target, 0, 1)) / (0.2 * tol); rt = clamp(mis - 0.7, 0, 1) * 0.8; gt = mis < 0.45 ? 0.6 : 0; }
      const kk = 1 - Math.exp(-dt * 1.4); M.rag += (rt - M.rag) * kk; M.good += (gt - M.good) * kk;
      for (const id in st.glow) { const g = st.glow[id]; if (g.kind === 'bad') M.rag = Math.max(M.rag, 0.8 * g.k); else if (g.kind === 'good') M.good = Math.max(M.good, 0.85 * g.k); }
      if (st.bflash && st.bflash.k > 0) { const f = st.bflash.state; if (f === 'fast' || f === 'slow') M.rag = Math.max(M.rag, 0.6 * st.bflash.k); else if (f === 'ok') M.good = Math.max(M.good, 0.6 * st.bflash.k); }
      M.rag = clamp(M.rag, 0, 1); M.good = clamp(M.good, 0, 1);
      const rag = M.rag;
      A.seatList().forEach(s => {
        const S = secState(s), act = st.act[s.id] || 0, gl = st.glow[s.id];
        if (act > S.prev + 0.12) { // a note-on
          if (S.lastOn > 0) S.iv += (clamp(now - S.lastOn, 0.09, 2.4) - S.iv) * 0.4; S.lastOn = now; S.on = now; S.nOn++; S.hitAmt = 1;
          S.pl.forEach((p, i) => { const sl = s.slots.find(q => q.i === i), r = sl ? sl.r : 0.5; p.flipAt = now + r * (0.03 + 0.3 * rag) + 0.0001; p.hitT = now + r * 0.2 * rag; p.vs += (0.35 + 0.5 * r) * act * (S.iv > 0.3 ? 1 : 0.4) * (S.nOn % 2 ? 1 : -1); p.slideT = (p.slideT + 0.35 + 0.4 * hash(S.nOn * 3.7 + i)) % 1; });
          S.side ^= 1; S.strT = (hash(S.nOn * 1.9 + s.hue) - 0.5) * 1.7; S.posT = hash(S.nOn * 2.7 + s.hue * 0.7);
        }
        S.str = (S.str || 0) + ((S.strT || 0) - (S.str || 0)) * (1 - Math.exp(-dt * 11)); S.pos = (S.pos == null ? 0.2 : S.pos) + ((S.posT || 0.2) - (S.pos == null ? 0.2 : S.pos)) * (1 - Math.exp(-dt * 13)); S.prev = act; S.hitAmt = Math.max(0, S.hitAmt - dt * 4);
        S.pl.forEach(p => {
          if (p.flipAt && now >= p.flipAt) { p.dir = -p.dir; p.flipAt = 0; }
          const reach = clamp(0.25 + 0.9 * st.level, 0.3, 1) * clamp(S.iv * 2.2, 0.3, 1); // long strokes for long loud notes, short ones for quick notes
          if (now - S.on < Math.max(1, S.iv * 1.6)) p.bow = clamp(p.bow + p.dir * dt * 2.1 * reach / Math.max(0.1, S.iv), -Math.max(reach, Math.abs(p.bow) - dt), Math.max(reach, Math.abs(p.bow) - dt)); p.slide += (p.slideT - p.slide) * (1 - Math.exp(-dt * 9));
        });
        const cue = gl && gl.kind === 'cue';
        // 入りの まえに 息を すって 体を おこす、入ったら 前へ
        const inh = cue && gl.rel != null && gl.rel < 1.1 ? Math.sin(clamp(1.1 - gl.rel, 0, 1) * Math.PI * 0.55) : 0; S.lift = (S.lift || 0) + (inh - (S.lift || 0)) * (1 - Math.exp(-dt * 8));
        const rt2 = now - S.on < 2.6 || (cue && gl.rel < 3) || (st.ready && !playing) ? 1 : 0; // instruments go down in a long rest and come up for the entrance
        S.raise += (rt2 - S.raise) * (1 - Math.exp(-dt * (rt2 ? 7 : 3)));
        const lt = cue ? 1 : !playing ? 0.85 : act > 0.1 ? 0.5 + 0.28 * Math.sin(now * 0.9 + S.ph) - 0.3 * rag : 0.35;
        S.look += (lt - S.look) * (1 - Math.exp(-dt * 5));
        const bt = act > 0.1 && WINDS[s.inst] ? 1 : 0; S.breath += (bt - S.breath) * (1 - Math.exp(-dt * 6));
      });
    }

    function drawFigure(c, sec, S, sl, st, time) {
      if (!SP) SP = new P2.Sprites(A.u0 * Math.min(A.dpr, 2));
      const inst = sec.inst, q = S.pl[sl.i % S.pl.length], red = A.cfg.reduced, M = A.mood, act = st.act[sec.id] || 0, lv = clamp(st.level, 0, 1), playing = st.pos > 0.05 ? 1 : 0.25, u = sl.u, k = S.raise * S.raise * (3 - 2 * S.raise);
      const V = sl.V, bt = st.pos * Math.PI, sus = time - S.on, lead = sl.i < 2 ? 1.5 : 1, dtp = A.dt || 0; // 首席は 大きく うごく
      // 体：拍に のる ゆっくりした ゆれ ＋ 音の あたまの ひとおし（ばね）＋ 息
      q.vs += (-q.sway * 26 - q.vs * 5.2) * dtp; q.sway += q.vs * dtp * 0.5; const wave = Math.sin(bt * 0.5 + sl.ph * (0.12 + M.rag)) * 0.034 * (0.3 + 1.3 * lv) * lead * k * playing, sway = red ? 0 : clamp(wave + q.sway * 0.16 * lead + Math.sin(time * 0.55 + sl.ph) * 0.007, -0.13, 0.13) * (STRINGS[inst] ? 1 : 0.6);
      const lift = red ? 0 : -0.1 * S.lift - 0.018 * Math.sin(time * 1.5 + sl.ph) + 0.05 * Math.exp(-sus * 7) * act;
      // 目：譜面 ⇄ 指揮者。ひとりずつ ちがう 時に 顔を あげる
      const glance = Math.sin(time * (0.5 + 0.3 * sl.r) + sl.ph * 3) > (S.look > 0.8 ? -2 : 0.35 + 0.5 * M.rag), blink = !red && ((time * 0.27 + sl.ph) % 1) > 0.975; q.look += ((glance ? 1 : 0) - q.look) * (1 - Math.exp(-dtp * 12));
      // 譜めくり：プルトの 内がわの 人が、ときどき 左手で
      let page = 0; if (STRINGS[inst] && sl.i % 2 === 0 && st.pos > 4 && !red) { const T = 48, w = (st.pos + hash(sec.hue + (sl.i >> 1)) * T) % T; if (w < 2.4) { page = Math.sin(Math.PI * w / 2.4); q.pageK = clamp((w - 0.7) / 1.1, 0, 1); } } q.page = page;
      const kk = k * (1 - 0.75 * page); c.save(); c.translate(sl.x, sl.y); c.scale(u, u);
      P2.draw(c, SP, V, inst, { k: kk, yaw: sl.yaw, sway, lift, page, vib: red || inst === 'cb' ? 0 : act > 0.12 && sus > 0.16 ? Math.sin(time * 34 + sl.ph) * clamp((sus - 0.16) * 4, 0, 1) : 0, pos: S.pos, bow: red ? 0 : clamp(q.bow + (sl.r - 0.5) * 0.08, -1, 1), str: S.str || 0, act, look: q.look > 0.5 ? 1 : 0, mood: M.rag > 0.45 ? -1 : M.good > 0.4 ? 1 : 0, breath: Math.max(S.breath, S.lift * 0.6), eye: !blink, slide: q.slide, on: red ? 9 : Math.max(0, time - S.on), side: S.side, t: red ? 0 : time, nod: red ? 0 : -0.05 * Math.exp(-sus * 6) * act * lv + 0.012 * Math.sin(time * 1.1 + sl.ph) });
      c.restore();
    }

    // ---- one section: floor light, players, cue marks -----------------------------------------------------------------------------------------------------------
    function drawFloor(s, st, time, P) { // light under every player of the section: warm while it plays, gold for a cue, green / red for the result
      const act = st.act[s.id] || 0, glow = st.glow[s.id] || null, c = ctx, pulse = 0.5 + 0.5 * Math.sin(time * 9); let col = null;
      if (glow) col = glow.kind === 'cue' ? 'rgba(255,196,70,' + (0.5 + 0.35 * pulse) + ')' : glow.kind === 'good' ? 'rgba(70,214,130,' + 0.75 * clamp(glow.k, 0, 1) + ')' : 'rgba(240,84,66,' + 0.7 * clamp(glow.k, 0, 1) + ')'; else if (act > 0.04) col = 'rgba(255,232,172,' + clamp(act * 0.4, 0, 0.4) + ')';
      if (!col) return; c.fillStyle = col; c.beginPath(); s.slots.forEach(q => { const rx = Math.max(q.u * 1.5, s.n === 1 ? s.wide : 0), y = q.foot - q.u * 0.25; c.moveTo(q.x + rx, y); c.ellipse(q.x, y, rx, q.u * 0.62, 0, 0, TAU); }); c.fill(); if (glow && glow.kind === 'cue') { c.strokeStyle = P.gold; c.lineWidth = 1.5 + pulse; c.stroke(); }
    }
    function drawMark(s, st, time, P) { // the count-down ring and arrow above the section
      const glow = st.glow[s.id], c = ctx; if (!glow || glow.kind !== 'cue') return; const r = Math.max(9, s.u * 0.8), x = s.x, y = s.y - s.u * 2.4 - r * 1.6 + 2 * Math.sin(time * 6); c.save(); c.fillStyle = 'rgba(20,10,8,.72)'; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.fill(); c.strokeStyle = P.gold; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(glow.k, 0, 1)); c.stroke(); c.fillStyle = P.gold; c.beginPath(); c.moveTo(x - 6, y + r + 4); c.lineTo(x + 6, y + r + 4); c.lineTo(x, y + r + 12); c.closePath(); c.fill(); c.restore();
    }
    // the labels (always readable): a small pill under each cluster, drawn after every player
    function drawLabels(st, P) {
      const c = ctx, fs = Math.max(9, Math.round(A.scale * 0.023)), font = '800 ' + fs + 'px system-ui, sans-serif'; c.save(); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
      A.seatList().forEach(s => {
        const lead = st.lead === s.id, bv = st.bal ? st.bal[s.id] || 0 : 0, ab = A.cfg.en ? s.def.ab.en : s.def.ab.ja, txt = (lead ? '♪ ' : '') + (st.keys[s.id] ? st.keys[s.id] + ' ' + ab : ab), key = txt + font;
        if (s.labelKey !== key) { s.labelKey = key; s.labelW = c.measureText(txt).width; }
        const w = s.labelW + 8, h = fs + 4, y = Math.min(s.foot + s.u * 0.1 + h / 2 + 1, A.stageH - h / 2 - 3), x = clamp(s.cx, w / 2 + 2, A.W - w / 2 - 2);
        c.fillStyle = lead ? P.gold : P.label; roundRect(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.fillStyle = lead ? '#2a1708' : P.ink; c.fillText(txt, x, y + 0.5);
        const on = st.left && st.left.id === s.id; if (on || Math.abs(bv) > 0.06) { // 左手の めもり：まん中から 上＝ひきだす、下＝おさえる
          const gh = Math.max(34, s.u * 2.6), gx = clamp(x + w / 2 + 7, 6, A.W - 34), gy = y - gh * 0.72; c.fillStyle = 'rgba(16,8,10,.72)'; roundRect(c, gx - 4, gy - gh / 2 - 4, 8, gh + 8, 4); c.fill(); c.fillStyle = bv >= 0 ? P.gold : '#8fc4ff'; roundRect(c, gx - 2.5, Math.min(gy, gy - bv * gh / 2), 5, Math.max(2, Math.abs(bv) * gh / 2), 2); c.fill(); c.fillStyle = '#fff'; c.fillRect(gx - 5, gy - 0.75, 10, 1.5); }
      });
      c.restore();
    }

    // ---- the beat pattern guide ---------------------------------------------------------------------------------------------------------------
    function drawPattern(st, c) {
      const w = Math.min(64, A.scale * 0.2), h = Math.min(78, A.scale * 0.24), pat = PATTERNS[st.pattern] || PATTERNS[2], bx = Math.max(6, A.podium.x - 50 - 8 - w), by = A.stageH - h - 6;
      ctx.save(); ctx.fillStyle = st.pal.panel; roundRect(ctx, bx, by, w, h, 10); ctx.fill();
      const P = pat.map(p => [bx + 8 + p[0] * (w - 16), by + 6 + p[1] * (h - 22)]);
      ctx.strokeStyle = st.pal.line; ctx.lineWidth = 1.5; ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      const nb = st.pattern;
      for (let i = 0; i < nb; i++) {
        const q = P[Math.min(P.length - 1, i + 1)], on = i === st.beatInBar;
        ctx.fillStyle = on ? st.pal.gold : st.pal.dim; ctx.beginPath(); ctx.arc(q[0], q[1], on ? 5.5 : 3.4, 0, TAU); ctx.fill();
      }
      ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = st.pal.ink; ctx.textBaseline = 'bottom';
      ctx.fillText(st.pattern + ' · ' + (st.beatInBar + 1), bx + w / 2, by + h - 2);
      ctx.restore();
    }

    // ---- level meter --------------------------------------------------------------------------------------------------------------------------------
    const METER_MARKS = [['ppp', 0.07], ['pp', 0.19], ['p', 0.30], ['mp', 0.40], ['mf', 0.50], ['f', 0.65], ['ff', 0.88]]; // the levels the strokes map to (engine.js Dynamics)
    function drawMeter(st) {
      const w = 12, x = A.W - w - 8, h = Math.min(A.stageH * 0.34, 170), y = A.stageH * 0.56;
      ctx.save(); ctx.fillStyle = st.pal.panel; roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
      const lv = clamp(st.level, 0, 1), tg = clamp(st.target, 0, 1);
      const near = Math.abs(lv - tg) < 0.14 * st.tol;
      ctx.fillStyle = near ? st.pal.good : st.pal.gold; const fh = h * lv; roundRect(ctx, x, y + h - fh, w, Math.max(2, fh), 4); ctx.fill();
      // the scale ppp..ff (so players can learn the range), the current mark in bold
      ctx.font = '700 9px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      METER_MARKS.forEach(m => { const my = y + h - h * m[1], cur = st.curMark === m[0]; ctx.fillStyle = st.pal.ink; ctx.globalAlpha = cur ? 1 : 0.5; ctx.fillRect(x + w - 3, my - 0.5, 3, 1); if (cur) { ctx.font = '900 10px system-ui, sans-serif'; } ctx.fillText(m[0], x, my); ctx.font = '700 9px system-ui, sans-serif'; });
      ctx.globalAlpha = 1;
      ctx.strokeStyle = st.pal.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 6, y + h - h * tg); ctx.lineTo(x + w + 6, y + h - h * tg); ctx.stroke();
      ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = st.pal.ink; ctx.fillText(st.mark, x - 9, y + h - h * tg);
      if (st.curMark) { ctx.font = '900 12px system-ui, sans-serif'; ctx.fillStyle = near ? st.pal.good : st.pal.gold; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(st.curMark, x + w / 2, y + h + 6); }
      ctx.restore();
    }

    // ---- score-follow bar ---------------------------------------------------------------------------------------------------------------------------
    function drawBar(st) {
      const y0 = A.stageH, h = A.barH, pad = 8, w = A.W - pad * 2, x0 = pad;
      ctx.save(); ctx.fillStyle = st.pal.panel; ctx.fillRect(0, y0, A.W, h);
      const d = st.dyn || '', nB = Math.max(1, d.length), bw = Math.max(1.5, w / nB), top = y0 + 16, bh = h - 28, pos = clamp(st.pos / nB, 0, 1);
      const step = Math.max(1, Math.floor(nB / (w / 2.4)));
      for (let b = 0; b < nB; b += step) {
        let g = 0; for (let k = 0; k < step && b + k < nB; k++) g = Math.max(g, d.charCodeAt(b + k) - 48);
        const x = x0 + (b / nB) * w, hh = (g + 1) / 9 * bh, played = (b + step) / nB <= pos;
        ctx.fillStyle = played ? 'rgba(255,200,100,.28)' : 'rgba(255,200,100,.55)'; if (!st.dark) ctx.fillStyle = played ? 'rgba(150,80,30,.25)' : 'rgba(150,80,30,.5)';
        ctx.fillRect(x, top + bh - hh, Math.max(1, (w / nB) * step - 0.6), hh);
      }
      // what the player did
      if (st.hist && st.hist.length) {
        ctx.strokeStyle = st.pal.ink; ctx.lineWidth = 1.6; ctx.beginPath(); let started = false;
        st.hist.forEach((v, b) => { if (v == null) return; const x = x0 + ((b + 0.5) / nB) * w, y = top + bh - clamp(v, 0, 1) * bh; if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y); });
        ctx.stroke();
      }
      // cue marks (a little flag in the section's colour)
      (st.cues || []).forEach(c => {
        const x = x0 + (c.b / nB) * w, h0 = st.secHue[c.secs[0]] != null ? st.secHue[c.secs[0]] : 40;
        ctx.fillStyle = c.q != null ? (c.q >= 0.45 ? st.pal.good : st.pal.bad) : hsl(h0, 70, st.dark ? 62 : 42, 1);
        ctx.beginPath(); ctx.moveTo(x, y0 + 3); ctx.lineTo(x + 5, y0 + 9); ctx.lineTo(x - 5, y0 + 9); ctx.closePath(); ctx.fill();
      });
      if (st.mem) st.mem.forEach(p => { if (!p.w) return; ctx.fillStyle = st.pal.good; ctx.globalAlpha = 0.25 + 0.7 * p.w; ctx.fillRect(x0 + p.from / nB * w + 1, y0 + h - 13, Math.max(2, (p.to - p.from) / nB * w - 2), 2.5); ctx.globalAlpha = 1; });
      if (st.marks) { ctx.fillStyle = st.pal.ink; ctx.strokeStyle = st.pal.ink; ctx.lineWidth = 1.4; st.marks.fermata.forEach(f => { const x = clamp(x0 + (f.k + 0.5) / nB * w, x0 + 6, x0 + w - 6), y = y0 + 20; ctx.beginPath(); ctx.arc(x, y, 5, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - 1.2, 1.2, 0, TAU); ctx.fill(); }); ctx.font = 'italic 700 9px Georgia, serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; if (w > 500) st.marks.rit.forEach(r => ctx.fillText('rit.', x0 + r.to / nB * w - 14, y0 + 18)); }
      // playhead
      const px = x0 + pos * w; ctx.fillStyle = st.pal.ink; ctx.fillRect(px - 1, y0 + 4, 2, h - 8);
      ctx.font = '800 11px system-ui, sans-serif'; ctx.textBaseline = 'bottom'; ctx.fillStyle = st.pal.dim; ctx.textAlign = 'left'; ctx.fillText(st.barText, x0, y0 + h - 2);
      ctx.textAlign = 'right'; ctx.fillText(st.timeText, A.W - pad, y0 + h - 2);
      ctx.restore();
    }

    // ---- the conductor's own hands and baton (foreground, in front of everything) --------------------------------------------------------------------------
    const HN = root.OrchHands.create();
    function drawBaton(st) {
      const tr = st.trail, c = ctx, now = st.now, active = !!(tr && tr.length >= 2 && now - tr[tr.length - 1].t < 1.2);
      c.save(); c.beginPath(); c.rect(0, 0, A.W, A.stageH); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round';
      if (tr && tr.length >= 2) {
        for (let i = 1; i < tr.length; i++) {
          const a = tr[i - 1], b = tr[i], age = (now - b.t); const al = clamp(1 - age / 0.9, 0, 1); if (al <= 0) continue;
          c.strokeStyle = 'rgba(' + st.pal.trail + ',' + (al * 0.8) + ')'; c.lineWidth = 1 + 4 * al; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        }
      }
      let tip = null; if (active) { const t = tr[tr.length - 1]; let k = tr.length - 1; while (k > 0 && t.t - tr[k].t < 0.05) k--; const dt = Math.max(0.016, t.t - tr[k].t), quiet = now - t.t > 0.12 ? 0 : 1; tip = { x: t.x, y: t.y, vx: (t.x - tr[k].x) / dt * quiet, vy: (t.y - tr[k].y) / dt * quiet }; }
      let cue = null, ck = 9; for (const id in st.glow) { const g = st.glow[id], q = A.seats[id]; if (g.kind === 'cue' && q && (g.rel == null ? 0 : g.rel) < ck) { ck = g.rel == null ? 0 : g.rel; cue = { x: q.x, y: q.y }; } } if (ck > 2.4) cue = null;
      HN.draw(c, { W: A.W, H: A.stageH, px: A.podium.x, py: A.podium.y, scale: A.scale, dark: st.dark, tip, level: clamp(st.level || 0, 0, 1), cue, left: st.left && A.seats[st.left.id] ? { pose: st.left.pose, x: Math.min(A.podium.x - A.scale * 0.06, lerp(A.podium.x - A.scale * 0.12, st.left.x, 0.55)), y: lerp(A.stageH * 0.9, st.left.y, 0.3) - (st.bal && st.bal[st.left.id] || 0) * A.stageH * 0.1 } : null, now, dt: A.dt || 0, reduced: A.cfg.reduced });
      if (tip) { c.fillStyle = st.pal.gold; c.beginPath(); c.arc(tip.x, tip.y, 2.6, 0, TAU); c.fill(); }
      c.restore();
    }

    // ---- baton-path guide (toggle) and the flash on every registered beat ------------------------------------------------------------------------
    function drawGuide(st) {
      if (!st.guide) return;
      const pat = PATTERNS[st.pattern] || PATTERNS[2], w = A.scale * 0.46, h = A.scale * 0.5, bx = A.W / 2 - w / 2, by = A.stageH * 0.22;
      const P = pat.map(p => [bx + p[0] * w, by + p[1] * h]);
      const q0 = st.guideTip ? 1 : 0.45; ctx.save(); ctx.globalAlpha = 0.5 * q0; ctx.strokeStyle = st.pal.gold; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]); ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.setLineDash([]);
      const fs = Math.max(11, Math.round(A.scale * 0.045)); ctx.font = '900 ' + fs + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < st.pattern; i++) { const q = P[Math.min(P.length - 1, i + 1)], on = i === st.beatInBar, r = fs * (on ? 0.95 : 0.7) * (0.6 + 0.4 * q0);
        ctx.globalAlpha = (on ? 0.95 : 0.55) * q0; ctx.fillStyle = i === 0 ? st.pal.gold : st.pal.panel; ctx.strokeStyle = st.pal.gold; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = i === 0 ? '#2a1708' : st.pal.ink; ctx.fillText(String(i + 1), q[0], q[1] + 1); }
      if (st.guideTip) { ctx.globalAlpha = 0.9; ctx.font = '800 ' + Math.max(10, Math.round(A.scale * 0.034)) + 'px system-ui, sans-serif'; ctx.fillStyle = st.pal.ink; ctx.textBaseline = 'top'; ctx.fillText(st.guideTip, A.W / 2, P[1][1] + fs * 1.1); }
      ctx.restore();
    }
    // the model (お手本) baton: a translucent baton moving along the pattern in time with the music; its swing size follows the dynamics guide
    const E_ghostPoint = (n, bib, f) => (typeof window !== 'undefined' && window.OrchEngine && OrchEngine.ghostPoint ? OrchEngine.ghostPoint(n, bib, f) : [0.5, 0.5]);
    function drawGhost(st) {
      const g = st.ghost; if (!g || !g.alpha) return;
      const w = A.scale * 0.46, h = A.scale * 0.5, bx = A.W / 2 - w / 2, by = A.stageH * 0.22, pt = E_ghostPoint(g.pattern, g.bib, g.f), k = 0.45 + 0.75 * clamp(g.level, 0, 1);
      const cx = bx + 0.5 * w, cy = by + 0.55 * h, x = cx + (bx + pt[0] * w - cx) * k, y = cy + (by + pt[1] * h - cy) * k;
      ctx.save(); ctx.globalAlpha = g.alpha; ctx.lineCap = 'round';
      ctx.strokeStyle = st.dark ? '#bfe3ff' : '#2a5d9a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 30 * (0.6 + 0.6 * k), y - 34 * (0.6 + 0.6 * k)); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = st.dark ? '#e8f4ff' : '#1f4a7d'; ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
      if (g.label) { ctx.globalAlpha = Math.min(1, g.alpha + 0.2); ctx.font = '900 ' + Math.max(11, Math.round(A.scale * 0.04)) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = st.pal.ink; ctx.fillText(g.label, A.W / 2, by - 4); }
      ctx.restore();
    }

    // のばしの わ：楽譜どおりの 長さで 1周、そのあと 金色に みちて いく
    function drawHold(st) {
      const H = st.hold, c = ctx; if (!H && !st.ritHint) return; const fs = Math.max(12, Math.round(A.scale * 0.032)), cx = A.W / 2, cy = A.stageH * 0.13; c.save(); c.font = '800 ' + fs + 'px system-ui, sans-serif'; c.textBaseline = 'middle';
      const txt = H ? H.text : st.ritHint, r = H ? Math.max(13, fs * 1.05) : 0, tw = c.measureText(txt).width, w = tw + (H ? r * 2 + 34 : 26), h = Math.max(fs + 14, r * 2 + 10), x = cx - w / 2; c.fillStyle = 'rgba(16,8,10,.74)'; roundRect(c, x, cy - h / 2, w, h, h / 2); c.fill();
      if (H) { const ox = x + r + 8, k = clamp(H.x, 0, 1), m = clamp((H.x - 1) / 0.6, 0, 1); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(ox, cy, r - 2, 0, TAU); c.stroke(); c.strokeStyle = m > 0 ? '#ffd36a' : '#fff'; c.beginPath(); c.arc(ox, cy, r - 2, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); if (m > 0) { c.fillStyle = 'rgba(255,211,106,' + 0.55 * m + ')'; c.beginPath(); c.arc(ox, cy, (r - 4) * m, 0, TAU); c.fill(); } c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.arc(ox, cy + 3, r * 0.42, Math.PI, 0); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ox, cy + 1.5, 1.7, 0, TAU); c.fill(); }
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(txt, x + (H ? r * 2 + 18 : 13), cy + 0.5); c.restore();
    }

    function drawBeatFlash(st) {
      const f = st.bflash; if (!f || f.k <= 0) return;
      ctx.save(); const k = clamp(f.k, 0, 1), col = f.state === 'ok' ? st.pal.good : f.state === 'fast' || f.state === 'slow' ? st.pal.bad : st.pal.gold;
      ctx.globalAlpha = k * 0.85; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(f.x, f.y, 10 + (1 - k) * A.scale * 0.1, 0, TAU); ctx.stroke();
      if (f.text) { ctx.globalAlpha = Math.min(1, k * 1.6); ctx.font = '900 ' + Math.max(12, Math.round(A.scale * 0.05)) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = col; ctx.fillText(f.text, clamp(f.x, 60, A.W - 60), Math.max(24, f.y - 18 - (1 - k) * 10)); }
      ctx.restore();
    }

    // ---- everything -----------------------------------------------------------------------------------------------------------------------------------
    // st: see index.html (act, glow, keys, level, target, mark, pattern, beatInBar, trail, dyn, hist, cues, pos, barText, timeText, hint, ...)
    A.draw = function (st) {
      const c = ctx, W = A.W, H = A.H, time = st.now; st.dark = !!st.dark; st.pal = pal(st.dark); const P = st.pal;
      c.setTransform(A.dpr, 0, 0, A.dpr, 0, 0);
      if (!A.hall || A.hall.dark !== st.dark) buildHall(st.dark);
      if (!A.fore || A.fore.dark !== st.dark) buildFore(st.dark);
      let dt = A.prevNow == null ? 0 : st.now - A.prevNow; if (!(dt >= 0) || dt > 0.25) dt = dt > 0.25 ? 0.05 : 0; A.prevNow = st.now; A.dt = dt;
      // where the players look: the baton tip while conducting, else the podium
      const tr = st.trail; if (tr && tr.length && st.now - tr[tr.length - 1].t < 1.2) { A.gaze.x = tr[tr.length - 1].x; A.gaze.y = tr[tr.length - 1].y; A.gaze.on = true; } else { A.gaze.x = A.W / 2; A.gaze.y = A.stageH * 0.9; A.gaze.on = false; }
      update(st, dt);
      c.drawImage(A.hall.cv, 0, 0, W, A.stageH);
      // the light of the hall warms with good conducting and reddens when it is ragged
      const M = A.mood; if (M.good > 0.02 || M.rag > 0.02) { c.fillStyle = M.rag > M.good ? 'rgba(220,70,50,' + (M.rag * 0.08) + ')' : 'rgba(255,214,130,' + (M.good * 0.07) + ')'; c.fillRect(0, 0, W, A.stageH); }
      // sections, back rows first
      A.seatList().forEach(s => { secState(s); drawFloor(s, st, time, P); });
      c.save(); c.beginPath(); c.rect(0, 0, W, A.stageH); c.clip(); // 前の 奏者の 弓が 楽譜の おびに はみ出ない
      A.order.forEach(o => { if (o.q) drawFigure(c, o.s, A.state[o.s.id], o.q, st, time); else { const u = A.cam.head * o.st[2]; if (!SP) return; c.save(); c.translate(o.st[0], o.st[1] - u * 3.9); c.scale(u, u); P2.stand(c, SP); const pl = A.state[o.s.id].pl, m = pl[o.q0.i - 1]; if (m && m.page > 0.05 && STRINGS[o.s.inst]) P2.page(c, m.pageK); c.restore(); } });
      c.restore();
      A.seatList().forEach(s => drawMark(s, st, time, P));
      drawLabels(st, P);
      c.drawImage(A.fore.cv, 0, 0, W, A.stageH);
      drawPattern(st, c); drawMeter(st); drawGuide(st); drawGhost(st); drawBaton(st); drawBeatFlash(st); drawHold(st);
      // centre message
      if (st.msg) {
        c.save(); c.font = '800 ' + Math.max(14, Math.round(A.scale * 0.045)) + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        const lines = String(st.msg).split('\n'), lh = Math.max(18, A.scale * 0.058), tw = Math.max(...lines.map(l => c.measureText(l).width)) + 28, th = lines.length * lh + 14, yy = A.stageH * 0.5;
        c.fillStyle = st.dark ? 'rgba(10,5,8,.72)' : 'rgba(255,250,240,.86)'; roundRect(c, W / 2 - tw / 2, yy - th / 2, tw, th, 14); c.fill();
        c.fillStyle = st.pal.ink; lines.forEach((l, i) => c.fillText(l, W / 2, yy - th / 2 + 7 + lh * (i + 0.5))); c.restore();
      }
      drawBar(st);
    };
    return A;
  }
  return { create, PATTERNS, BEATPOINT, hsl };
});
