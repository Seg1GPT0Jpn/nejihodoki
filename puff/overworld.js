// ふわふわぱふ: the hub map. Ten worlds side by side (scroll sideways), seven stops each: four stages, the boss, and two side stops above the path (the copy dojo and the secret stage).
// The cloud-creature hops along the path. A pill at the top switches worlds (tap its arrows, PageUp/PageDown, Q/E or the pad's bumpers).
//   const OW = PuffOverworld.create({ ART, LV, get save(), unlocked(i), popc(n), L(ja,en), startLevel(id), exit(), toast(msg) })
//   OW.cur is a save slot (LV.index(id)); OW.open(id) / OW.resize(w,h) / OW.draw(ctx,dpr) / OW.update() / OW.tap(x,y) / OW.dir(dx,dy) / OW.world(d) / OW.activate() / OW.back()
(function (root) {
  'use strict';
  const TAU = Math.PI * 2;
  const WW = 340, VH = 232, PILL_H = 22;
  // the place of a stage on the map: the road 1-5 wanders through the world, the dojo (6) and the secret stage (7) sit above it near the boss
  const posOf = (w, k) => k < 5 ? { x: w * WW + 52 + k * 58 + (k === 4 ? 8 : 0), y: 118 + Math.sin(k * 1.25 + w * 0.9) * 38 + (k === 4 ? -6 : 0) } : { x: w * WW + 238 + (k - 5) * 58, y: 40 + (k - 5) * 8 };

  function create(o) {
    const ART = o.ART, LV = o.LV, L = o.L, NS = LV.NSLOT, NWD = LV.NW;
    const OW = { cur: 0, camx: 0, w: 320, h: 200, sc: 1, t: 0, hop: 0, nodes: [], pill: null };
    for (let i = 0; i < NS; i++) { const q = LV.parse(LV.idOf(i)); OW.nodes.push(Object.assign(posOf(q.w - 1, q.s - 1), { w: q.w - 1, k: q.s - 1 })); }
    const order = () => LV.ids().map(id => LV.index(id));                        // left-to-right order of the stops (dojo and secret after the boss)
    const nw = () => Math.min(NWD, LV.WORLDS.length);
    OW.resize = (w, h) => { OW.w = w; OW.h = h; OW.sc = Math.max(0.5, Math.min(h / VH, w / 250)); };
    OW.open = id => { const i = id ? LV.index(id) : -1; OW.cur = i >= 0 ? i : firstOpen(); OW.camx = target(); OW.hop = 0; };
    // the first stage that is open and not cleared (the main road first), else the last open one
    function firstOpen() { let n = 0; for (const id of LV.playOrder()) { const i = LV.index(id); if (o.unlocked(i)) { n = i; if (!(o.save.lv[i] & 1)) return i; } } return n; }
    const target = () => Math.max(0, Math.min(nw() * WW - OW.w / OW.sc, OW.nodes[OW.cur].x - OW.w / OW.sc / 2));
    OW.info = () => { const i = OW.cur, id = LV.idOf(i), d = LV.get(id), b = o.save.lv[i] | 0, un = o.unlocked(i); return { i, id, def: d, name: L(d.name.ja, d.name.en), gimmick: L(d.gimmick.ja, d.gimmick.en), un, cleared: !!(b & 1), medals: o.popc((b >> 1) & 7), nohurt: !!(b & 16), boss: !!d.boss, kind: OW.nodes[i].k === 5 ? 'dojo' : OW.nodes[i].k === 6 ? 'secret' : d.boss ? 'boss' : 'stage', world: OW.nodes[i].w + 1 }; };
    const hop = () => { OW.hop = 14; if (o.onMove) o.onMove(); };
    OW.dir = (dx, dy) => { const ord = order(), p = ord.indexOf(OW.cur), n = Math.max(0, Math.min(ord.length - 1, p + (dx || dy))); if (ord[n] !== OW.cur) { OW.cur = ord[n]; hop(); } };
    // jump to another world: its first open stage that is not cleared (the road), else its first stop
    OW.world = d => {
      const w = Math.max(0, Math.min(nw() - 1, OW.nodes[OW.cur].w + d)); if (w === OW.nodes[OW.cur].w) return;
      let pick = LV.index((w + 1) + '-1');
      for (let k = 1; k <= 5; k++) { const i = LV.index((w + 1) + '-' + k); if (!o.unlocked(i)) break; pick = i; if (!(o.save.lv[i] & 1)) break; }
      OW.cur = pick; hop();
    };
    OW.activate = () => { const f = OW.info(); if (!f.un) { o.toast(L('まえのステージをクリアしよう', 'Clear the previous stage first')); return; } o.startLevel(f.id); };
    OW.back = () => o.exit();
    OW.tap = (x, y) => {
      const pl = OW.pill; if (pl && y >= pl.y && y <= pl.y + pl.h && x >= pl.x && x <= pl.x + pl.w) { OW.world(x < pl.x + pl.w / 2 ? -1 : 1); return; }
      const wx = x / OW.sc + OW.camx, wy = (y - Math.max(0, (OW.h - VH * OW.sc) / 2)) / OW.sc; let best = -1, bd = 26;
      for (let i = 0; i < NS; i++) { if (!LV.get(LV.idOf(i))) continue; const d = Math.hypot(OW.nodes[i].x - wx, OW.nodes[i].y - wy); if (d < bd) { bd = d; best = i; } }
      if (best < 0) return;
      if (best === OW.cur) OW.activate(); else { OW.cur = best; hop(); }
    };
    OW.update = () => { OW.t++; if (OW.hop > 0) OW.hop--; OW.camx += (target() - OW.camx) * 0.14; };
    const lum = hex => { const v = parseInt(hex.slice(1), 16); return (v >> 16) + ((v >> 8) & 255) + (v & 255); };
    function scenery(c, T, name, x0, w, t) {
      if (name === 'castle' || name === 'garden' || name === 'mansion') { c.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { c.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 0.04 + i)); c.fillRect(x0 + (i * 53) % WW, (i * 29) % 90, 1.4, 1.4); } c.globalAlpha = 1; }
      if (name === 'volcano' || name === 'factory') { c.fillStyle = name === 'volcano' ? 'rgba(255,150,60,.25)' : 'rgba(255,200,90,.2)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x0 + 40 + i * 80, 160 + Math.sin(t * 0.03 + i) * 4, 22, 0, TAU); c.fill(); } }
      if (name === 'sea') { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(x0 + (i * 37) % WW, 200 - ((t * 0.3 + i * 29) % 190), 1.5 + (i % 3), 0, TAU); c.stroke(); } }
      if (name === 'candy') { const cols = ['#ff8fc0', '#8fd8ff', '#ffe27a', '#b9a0ff']; for (let i = 0; i < 7; i++) { c.fillStyle = cols[i % 4]; c.beginPath(); c.arc(x0 + 20 + i * 48, 164 + (i % 3) * 5, 6, 0, TAU); c.fill(); } }
    }
    OW.draw = (c, dpr) => {
      const nwd = nw(), th = i => ART.THEMES[LV.WORLDS[i].theme], t = OW.t, sc = OW.sc, vw = OW.w / sc, oy = Math.max(0, (OW.h - VH * sc) / 2);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wv = Math.max(0, Math.min(nwd - 1, Math.floor((OW.camx + vw / 2) / WW)));
      const g = c.createLinearGradient(0, 0, 0, OW.h); g.addColorStop(0, th(wv).sky[0]); g.addColorStop(1, th(wv).sky[1]); c.fillStyle = g; c.fillRect(0, 0, OW.w, OW.h);
      c.save(); c.translate(0, oy); c.scale(sc, sc); c.translate(-OW.camx, 0);
      for (let w = 0; w < nwd; w++) {
        const x0 = w * WW - 6, T = th(w); if (x0 > OW.camx + vw || x0 + WW < OW.camx) continue;
        const gr = c.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, T.sky[0]); gr.addColorStop(1, T.sky[1]); c.fillStyle = gr; c.fillRect(x0, 0, WW, VH);
        c.fillStyle = T.far; c.beginPath(); c.moveTo(x0, VH); for (let x = 0; x <= WW; x += 10) c.lineTo(x0 + x, 150 - (Math.sin((x0 + x) * 0.03 + w) * 0.5 + 0.5) * 34); c.lineTo(x0 + WW, VH); c.closePath(); c.fill();
        c.fillStyle = T.far2; c.beginPath(); c.moveTo(x0, VH); for (let x = 0; x <= WW; x += 10) c.lineTo(x0 + x, 176 - (Math.sin((x0 + x) * 0.05 + w * 2) * 0.5 + 0.5) * 22); c.lineTo(x0 + WW, VH); c.closePath(); c.fill();
        c.fillStyle = T.top; c.fillRect(x0, 200, WW, VH - 200); c.fillStyle = T.top2; c.fillRect(x0, 200, WW, 3);
        scenery(c, T, LV.WORLDS[w].theme, x0, WW, t);
        c.fillStyle = T.cloud; c.globalAlpha = 0.85; for (let i = 0; i < 3; i++) { const cx = x0 + 40 + i * 110 + Math.sin(t * 0.01 + i) * 6, cy = 28 + i * 14; c.beginPath(); c.arc(cx, cy, 9, 0, TAU); c.arc(cx + 10, cy + 2, 7, 0, TAU); c.arc(cx - 9, cy + 3, 6, 0, TAU); c.fill(); } c.globalAlpha = 1;
        c.font = '800 13px sans-serif'; c.textAlign = 'left'; c.fillStyle = lum(T.sky[0]) < 330 ? 'rgba(255,255,255,.9)' : 'rgba(30,30,50,.72)'; c.fillText(String(w + 1) + '  ' + L(LV.WORLDS[w].name.ja, LV.WORLDS[w].name.en), x0 + 14, 18);
      }
      // the road: the main stops of every world in a line; a dashed spur from the boss up to the dojo and the secret stage
      const road = []; for (let w = 0; w < nwd; w++) for (let k = 0; k < 5; k++) { const i = LV.index((w + 1) + '-' + (k + 1)); if (LV.get(LV.idOf(i))) road.push(OW.nodes[i]); }
      c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); road.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y)); c.stroke();
      c.lineWidth = 2; c.setLineDash([2, 6]); c.strokeStyle = 'rgba(90,60,80,.55)'; c.stroke(); c.setLineDash([]);
      for (let w = 0; w < nwd; w++) { const a = OW.nodes[LV.index((w + 1) + '-5')]; c.lineWidth = 3; c.setLineDash([3, 5]); c.strokeStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.moveTo(a.x, a.y); for (const k of [6, 7]) { const q = LV.get((w + 1) + '-' + k) && OW.nodes[LV.index((w + 1) + '-' + k)]; if (q) c.lineTo(q.x, q.y); } c.stroke(); c.setLineDash([]); }
      for (let i = 0; i < NS; i++) {
        if (!LV.get(LV.idOf(i))) continue;
        const p = OW.nodes[i], b = o.save.lv[i] | 0, un = o.unlocked(i), boss = p.k === 4, extra = p.k >= 5, r = boss ? 13 : extra ? 10 : 9, sel = i === OW.cur;
        c.save(); c.translate(p.x, p.y);
        if (sel) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(0, 0, r + 6 + Math.sin(t * 0.15) * 1.5, 0, TAU); c.fill(); }
        c.fillStyle = !un ? '#9a9aa8' : (b & 1) ? '#7be0a0' : boss ? '#ff9a7a' : p.k === 5 ? '#8fd4ff' : p.k === 6 ? '#d6a8ff' : '#ffd23f'; c.strokeStyle = ART.OUT; c.lineWidth = 1.6; c.beginPath();
        if (extra) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, rr = r + (p.k === 6 && k % 2 ? 2.5 : 0); c[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); } else c.arc(0, 0, r, 0, TAU);
        c.fill(); c.stroke();
        if (boss) { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-8, -r - 1); c.lineTo(-6, -r - 8); c.lineTo(-2, -r - 3); c.lineTo(0, -r - 10); c.lineTo(2, -r - 3); c.lineTo(6, -r - 8); c.lineTo(8, -r - 1); c.closePath(); c.fill(); c.stroke(); }
        c.fillStyle = '#4a3040'; c.font = '800 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(un ? (p.k === 5 ? L('道', 'D') : p.k === 6 ? '★' : String(p.k + 1)) : '', 0, 1);
        if (!un) { c.strokeStyle = '#4a4a58'; c.lineWidth = 1.6; c.strokeRect(-4, -2, 8, 6); c.beginPath(); c.arc(0, -2, 3, Math.PI, 0); c.stroke(); }
        for (let k = 0; k < 3; k++) { c.fillStyle = (b >> (1 + k)) & 1 ? '#ffd23f' : 'rgba(40,30,50,.35)'; c.beginPath(); c.arc((k - 1) * 5, r + 6, 2, 0, TAU); c.fill(); }
        c.restore();
      }
      // the hero on the current node
      const p = OW.nodes[OW.cur], hp = OW.hop > 0 ? Math.sin((14 - OW.hop) / 14 * Math.PI) * 12 : Math.sin(t * 0.12) * 1.5;
      c.save(); c.translate(p.x - 5, p.y - 24 - hp); ART.drawHeroBody(c, { on: true, vx: 0, vy: 0, face: 1, puff: 0, ab: null, held: null, stun: 0, inh: 0, zap: 0, slash: 0, stone: 0, flash: 0 }, t, {}, false); c.restore();
      c.restore();
      // the world pill (screen space): ◀ 3/10 name ▶
      const cw = OW.nodes[OW.cur].w, wn = LV.WORLDS[cw], label = (cw + 1) + '/' + nwd + '  ' + L(wn.name.ja, wn.name.en);
      c.font = '800 12px sans-serif'; const tw = c.measureText(label).width, pw = Math.min(OW.w - 12, tw + 64), px = (OW.w - pw) / 2, py = 4;
      OW.pill = { x: px, y: py, w: pw, h: PILL_H };
      c.fillStyle = 'rgba(30,24,50,.62)'; c.beginPath(); const r2 = PILL_H / 2; c.moveTo(px + r2, py); c.arcTo(px + pw, py, px + pw, py + PILL_H, r2); c.arcTo(px + pw, py + PILL_H, px, py + PILL_H, r2); c.arcTo(px, py + PILL_H, px, py, r2); c.arcTo(px, py, px + pw, py, r2); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(label, OW.w / 2, py + PILL_H / 2 + 1);
      c.globalAlpha = cw > 0 ? 1 : 0.3; c.fillText('◀', px + 14, py + PILL_H / 2 + 1); c.globalAlpha = cw < nwd - 1 ? 1 : 0.3; c.fillText('▶', px + pw - 14, py + PILL_H / 2 + 1); c.globalAlpha = 1;
    };
    OW.open(null);
    return OW;
  }
  const PO = { create, posOf, WW, VH };
  if (typeof module === 'object' && module && module.exports) module.exports = PO;
  root.PuffOverworld = PO;
})(typeof window !== 'undefined' ? window : globalThis);
