// のんびり釣り：絵（Canvas。画像ファイルなし）。魚はパーツ（体の輪郭・尾・背びれ・飾り・もよう・色）から描く。
// drawFish(ctx, art, x, y, w, opts) … 魚1ひき。場面（空・水・岸・つり人・ウキ）は scene.js。
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; const n = parseInt(c, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  const rgb = a => 'rgb(' + a.map(v => Math.round(clamp(v, 0, 255))).join(',') + ')';
  const mix = (a, b, t) => { const x = typeof a === 'string' ? hex(a) : a, y = typeof b === 'string' ? hex(b) : b; return [lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)]; };
  const shade = (c, f) => rgb(f < 0 ? mix(c, [0, 0, 20], -f) : mix(c, [255, 255, 240], f));
  function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }

  // ---- 体の輪郭（頭が +x、尾が -x。長さ約1） ----
  const PROF = { fus: { a: 0.85, b: 0.7, c: 0.14, bel: 1.1 }, dee: { a: 0.9, b: 0.55, c: 0.1, bel: 1.15 }, lon: { a: 0.75, b: 0.5, c: 0.3, bel: 0.9 }, tor: { a: 1.4, b: 0.6, c: 0.12, bel: 1.05 },
    cat: { a: 0.65, b: 0.7, c: 0.2, bel: 0.75 }, sha: { a: 1.2, b: 0.55, c: 0.12, bel: 0.95 }, rou: { a: 0.9, b: 0.42, c: 0.08, bel: 1 }, eel: { a: 0.5, b: 0.35, c: 0.85, bel: 1 }, fla: { a: 0.9, b: 0.5, c: 0.1, bel: 1 }, ang: { a: 0.7, b: 0.45, c: 0.12, bel: 1.1 } };
  const X0 = -0.36, X1 = 0.5, NP = 28;
  function bodyPts(art, t) {
    const P = PROF[art.shape] || PROF.fus, hh = clamp(art.D / art.L * 0.31, 0.03, 0.34), up = [], dn = [];
    for (let k = 0; k <= NP; k++) { const u = k / NP; let s = P.c + (1 - P.c) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, P.a))), P.b); if (u > 0.94) s *= 1 - (u - 0.94) * 6 * (art.shape === 'sha' || art.shape === 'lon' ? 1.2 : 0.6);
      const x = lerp(X0, X1, u), wave = art.shape === 'eel' ? Math.sin(u * 7 + t * 4) * 0.05 * (1 - u * 0.4) : 0;
      up.push([x, -hh * s + wave]); dn.push([x, hh * s * P.bel + wave]); }
    return { up, dn, hh };
  }
  function pathBody(ctx, b) { ctx.beginPath(); ctx.moveTo(b.up[0][0], b.up[0][1]); for (const p of b.up) ctx.lineTo(p[0], p[1]); for (let k = b.dn.length - 1; k >= 0; k--) ctx.lineTo(b.dn[k][0], b.dn[k][1]); ctx.closePath(); }
  function tailShape(ctx, art, b, wag, ink, col) {
    const base = b.up[0], bd = b.dn[0], cy = (base[1] + bd[1]) / 2, hh = Math.max(0.05, b.hh), len = art.shape === 'eel' ? 0.07 : 0.2;
    ctx.save(); ctx.translate(X0 + 0.01, cy); ctx.rotate(wag); ctx.beginPath();
    switch (art.tail) {
      case 'fork': ctx.moveTo(0, -0.03); ctx.lineTo(-len, -hh * 1.35); ctx.lineTo(-len * 0.65, 0); ctx.lineTo(-len, hh * 1.35); ctx.lineTo(0, 0.03); break;
      case 'lun': ctx.moveTo(0, -0.025); ctx.quadraticCurveTo(-len * 0.4, -hh * 1.8, -len * 1.1, -hh * 2); ctx.quadraticCurveTo(-len * 0.55, -hh * 0.3, -len * 0.6, 0); ctx.quadraticCurveTo(-len * 0.55, hh * 0.3, -len * 1.1, hh * 2); ctx.quadraticCurveTo(-len * 0.4, hh * 1.8, 0, 0.025); break;
      case 'fan': ctx.moveTo(0, -0.02); ctx.quadraticCurveTo(-len * 1.1, -hh * 2.2, -len * 1.35, -hh * 0.6); ctx.quadraticCurveTo(-len * 1.2, 0, -len * 1.35, hh * 0.6); ctx.quadraticCurveTo(-len * 1.1, hh * 2.2, 0, 0.02); break;
      case 'fil': ctx.moveTo(0, -0.02); ctx.quadraticCurveTo(-len, -hh * 0.6, -len * 2.1, 0); ctx.quadraticCurveTo(-len, hh * 0.6, 0, 0.02); break;
      default: ctx.moveTo(0, -0.03); ctx.quadraticCurveTo(-len * 1.2, -hh * 1.5, -len * 1.1, 0); ctx.quadraticCurveTo(-len * 1.2, hh * 1.5, 0, 0.03);
    }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.008; ctx.stroke(); ctx.restore();
  }
  function dorsal(ctx, art, b, ink, col) {
    const f = art.fin; if (f === 'none') return; const hh = b.hh, pts = b.up; const at = u => pts[clamp(Math.round(u * NP), 0, NP)];
    ctx.beginPath(); const mk = (u0, u1, h, spikes) => { const p0 = at(u0), p1 = at(u1); ctx.moveTo(p0[0], p0[1] + 0.01);
      if (spikes) { for (let k = 0; k <= spikes; k++) { const u = lerp(u0, u1, k / spikes), p = at(u); ctx.lineTo(p[0] + 0.01, p[1] - h * (k % 2 ? 0.5 : 1)); } } else { const m = at((u0 + u1) / 2); ctx.quadraticCurveTo(m[0] - 0.02, m[1] - h * 1.6, p1[0], p1[1] + 0.01); return; } ctx.lineTo(p1[0], p1[1] + 0.01); };
    if (f === 'low') mk(0.38, 0.62, hh * 0.35); else if (f === 'mid') mk(0.3, 0.68, hh * 0.6); else if (f === 'high') mk(0.3, 0.62, hh * 1.1); else if (f === 'sail') mk(0.25, 0.75, hh * 1.9);
    else if (f === 'spin') mk(0.25, 0.7, hh * 0.65, 8); else if (f === 'long') mk(0.12, 0.8, hh * 0.38);
    else if (f === 'two') { mk(0.26, 0.45, hh * 0.55); mk(0.55, 0.65, hh * 0.3); }
    ctx.closePath(); ctx.fillStyle = col; ctx.globalAlpha *= 0.9; ctx.fill(); ctx.globalAlpha /= 0.9; ctx.strokeStyle = ink; ctx.lineWidth = 0.007; ctx.stroke();
  }
  function pattern(ctx, art, b, key) {
    const r = prng(hash(key)), hh = b.hh, c1 = art.c1, c3 = art.c3, dark = shade(c1, -0.45), lite = shade(c1, 0.4); ctx.save();
    switch (art.pat) {
      case 'bars': { const n = 4 + Math.floor(r() * 3); ctx.fillStyle = dark; ctx.globalAlpha = 0.55; for (let k = 0; k < n; k++) { const x = lerp(-0.2, 0.34, (k + 0.5) / n); ctx.fillRect(x - 0.02, -0.5, 0.04, 1); } break; }
      case 'line': ctx.fillStyle = c3; ctx.globalAlpha = 0.85; ctx.fillRect(-0.32, -hh * 0.06, 0.8, hh * 0.22); break;
      case 'spot': { ctx.fillStyle = c3; ctx.globalAlpha = 0.8; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(lerp(-0.25, 0.38, r()), (r() - 0.5) * hh * 1.6, 0.012 + r() * 0.014, 0, TAU); ctx.fill(); } break; }
      case 'saddle': { ctx.fillStyle = c3; ctx.globalAlpha = 0.8; for (let k = 0; k < 4; k++) { const x = lerp(-0.2, 0.3, (k + 0.5) / 4); ctx.beginPath(); ctx.ellipse(x, -hh * 0.75, 0.05, hh * 0.45, 0, 0, TAU); ctx.fill(); } break; }
      case 'mott': { ctx.globalAlpha = 0.5; for (let k = 0; k < 16; k++) { ctx.fillStyle = r() < 0.5 ? dark : c3; ctx.beginPath(); ctx.ellipse(lerp(-0.3, 0.4, r()), (r() - 0.5) * hh * 1.8, 0.02 + r() * 0.04, 0.012 + r() * 0.03, r() * 3, 0, TAU); ctx.fill(); } break; }
      case 'scale': { ctx.strokeStyle = dark; ctx.globalAlpha = 0.35; ctx.lineWidth = 0.004; for (let ix = 0; ix < 12; ix++) for (let iy = -3; iy <= 3; iy++) { const x = -0.3 + ix * 0.06 + (iy & 1) * 0.03, y = iy * hh * 0.28; ctx.beginPath(); ctx.arc(x, y, 0.03, -1.2, 1.2); ctx.stroke(); } break; }
      case 'glow': { ctx.fillStyle = c3; for (let k = 0; k < 10; k++) { const x = lerp(-0.25, 0.38, r()), y = hh * (0.25 + r() * 0.6); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(x, y, 0.03, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.arc(x, y, 0.011, 0, TAU); ctx.fill(); } break; }
      case 'grad': { const g = ctx.createLinearGradient(-0.35, 0, 0.5, 0); g.addColorStop(0, c3); g.addColorStop(0.6, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.7; ctx.fillStyle = g; ctx.fillRect(-0.4, -0.5, 1, 1); break; }
      default: break;
    }
    ctx.restore(); void lite;
  }
  function extras(ctx, art, b, ink) {
    const hh = b.hh, nose = b.up[NP], x = nose[0], mid = (b.up[NP][1] + b.dn[NP][1]) / 2;
    switch (art.ext) {
      case 'barb': ctx.strokeStyle = ink; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(x - 0.01, mid + hh * 0.2); ctx.quadraticCurveTo(x + 0.06, mid + hh * 0.5, x + 0.05, mid + hh * 1.1); ctx.moveTo(x - 0.03, mid + hh * 0.3); ctx.quadraticCurveTo(x + 0.03, mid + hh * 0.9, x + 0.0, mid + hh * 1.4); ctx.stroke(); break;
      case 'lure': { const lx = x - 0.12, ly = -hh * 2.2; ctx.strokeStyle = ink; ctx.lineWidth = 0.01; ctx.beginPath(); ctx.moveTo(x - 0.16, -hh * 0.9); ctx.quadraticCurveTo(x - 0.1, -hh * 2.4, x + 0.1, -hh * 1.9); ctx.stroke();
        ctx.fillStyle = 'rgba(255,240,150,.35)'; ctx.beginPath(); ctx.arc(x + 0.1, -hh * 1.9, 0.07, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff6a8'; ctx.beginPath(); ctx.arc(x + 0.1, -hh * 1.9, 0.028, 0, TAU); ctx.fill(); void lx; void ly; break; }
      case 'beak': ctx.fillStyle = art.c3; ctx.strokeStyle = ink; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(x - 0.03, mid - hh * 0.2); ctx.lineTo(x + 0.14, mid + hh * 0.25); ctx.lineTo(x - 0.03, mid + hh * 0.35); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      case 'bill': ctx.fillStyle = shade(art.c1, -0.2); ctx.strokeStyle = ink; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(x - 0.03, mid - 0.02); ctx.lineTo(x + 0.34, mid); ctx.lineTo(x - 0.03, mid + 0.025); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      case 'hump': ctx.fillStyle = shade(art.c1, 0.1); ctx.strokeStyle = ink; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.ellipse(x - 0.09, -hh * 0.95, 0.07, hh * 0.5, -0.3, 0, TAU); ctx.fill(); ctx.stroke(); break;
      case 'tube': ctx.fillStyle = art.c3; ctx.strokeStyle = ink; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.rect(x - 0.02, mid - hh * 0.2, 0.09, hh * 0.45); ctx.fill(); ctx.stroke(); break;
      case 'horn': ctx.fillStyle = art.c3; ctx.strokeStyle = ink; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.moveTo(x - 0.12, -hh * 0.8); ctx.lineTo(x - 0.05, -hh * 2.1); ctx.lineTo(x - 0.03, -hh * 0.75); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      case 'spot': ctx.fillStyle = art.c3; ctx.strokeStyle = ink; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.arc(X0 + 0.2, 0, hh * 0.45, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X0 + 0.2, 0, hh * 0.18, 0, TAU); ctx.fill(); break;
      default: break;
    }
  }
  function fishBody(ctx, art, o) {
    const b = bodyPts(art, o.t), ink = shade(art.c1, -0.55), wag = Math.sin(o.t * 6) * 0.18 * (o.wag == null ? 1 : o.wag);
    if (o.sil) { ctx.fillStyle = o.sil; tailShape(ctx, art, b, wag, o.sil, o.sil); dorsal(ctx, art, b, o.sil, o.sil); pathBody(ctx, b); ctx.fill(); if (art.ext === 'barb' || art.ext === 'lure' || art.ext === 'beak' || art.ext === 'bill' || art.ext === 'horn' || art.ext === 'tube' || art.ext === 'hump') extras(ctx, Object.assign({}, art, { c3: o.sil, c1: o.sil }), b, o.sil); return; }
    // ひれは すじの入った半とうめい、体は上がこく下が明るい4段の色、うろこ、背中のつや、丸い目
    const hh = b.hh, finC = shade(art.c3, 0.04), at = u => b.up[clamp(Math.round(u * NP), 0, NP)], ab = u => b.dn[clamp(Math.round(u * NP), 0, NP)];
    tailShape(ctx, art, b, wag, ink, finC); ctx.save(); ctx.translate(X0 + 0.01, (b.up[0][1] + b.dn[0][1]) / 2); ctx.rotate(wag); ctx.strokeStyle = ink; ctx.globalAlpha *= 0.32; ctx.lineWidth = 0.004; const tl = art.shape === 'eel' ? 0.05 : art.tail === 'fil' ? 0.3 : 0.15; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(-0.015, k * 0.006); ctx.lineTo(-tl * (art.tail === 'fork' || art.tail === 'lun' ? 0.7 + Math.abs(k) * 0.08 : 1), k * hh * (art.tail === 'fil' ? 0.06 : 0.28)); ctx.stroke(); } ctx.restore();
    if (art.shape === 'fla') { ctx.fillStyle = shade(art.c1, -0.15); ctx.beginPath(); ctx.moveTo(-0.3, -hh); ctx.quadraticCurveTo(0.1, -hh * 1.35, 0.4, -hh * 0.3); ctx.lineTo(0.4, 0.2); ctx.quadraticCurveTo(0.1, hh * 1.45, -0.3, hh); ctx.fill(); ctx.strokeStyle = ink; ctx.globalAlpha *= 0.3; ctx.lineWidth = 0.004; for (let k = 0; k < 22; k++) { const u = 0.08 + k * 0.038, x = at(u)[0]; ctx.beginPath(); ctx.moveTo(x, -hh * 1.24 * Math.sin(Math.PI * Math.min(1, u + 0.06))); ctx.lineTo(x + 0.012, 0); ctx.lineTo(x, hh * 1.3 * Math.sin(Math.PI * Math.min(1, u + 0.06))); ctx.stroke(); } ctx.globalAlpha /= 0.3; }
    dorsal(ctx, art, b, ink, finC); if (art.fin !== 'none' && art.fin !== 'low') { ctx.save(); ctx.strokeStyle = ink; ctx.globalAlpha *= 0.28; ctx.lineWidth = 0.004; const fh = { mid: 0.55, high: 1, sail: 1.7, spin: 0.5, long: 0.33, two: 0.4 }[art.fin] || 0.4, u0 = art.fin === 'long' ? 0.16 : 0.32, u1 = art.fin === 'long' ? 0.76 : 0.6; for (let k = 0; k <= 7; k++) { const u = lerp(u0, u1, k / 7), q = at(u); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - 0.02, q[1] - hh * fh * Math.sin(Math.PI * (0.18 + 0.64 * k / 7)) * 0.62); ctx.stroke(); } ctx.restore(); }
    ctx.fillStyle = shade(art.c3, -0.08); ctx.strokeStyle = ink; ctx.lineWidth = 0.006; const pb = ab(0.62), an = ab(0.26); if (art.shape !== 'eel') { ctx.beginPath(); ctx.moveTo(pb[0] + 0.01, pb[1] - 0.012); ctx.quadraticCurveTo(pb[0] - 0.05, pb[1] + hh * 0.5, pb[0] - 0.12, pb[1] + hh * 0.62); ctx.quadraticCurveTo(pb[0] - 0.1, pb[1] + hh * 0.1, pb[0] - 0.09, pb[1] - 0.012); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(an[0] + 0.07, an[1] + 0.002); ctx.quadraticCurveTo(an[0] + 0.02, an[1] + hh * 0.5, an[0] - 0.05, an[1] + hh * 0.42); ctx.lineTo(an[0] - 0.05, an[1] - 0.008); ctx.fill(); ctx.stroke(); }
    const g = ctx.createLinearGradient(0, -hh, 0, hh * 1.1); g.addColorStop(0, shade(art.c1, -0.28)); g.addColorStop(0.26, art.c1); g.addColorStop(0.6, rgb(mix(art.c1, art.c2, 0.6))); g.addColorStop(0.84, art.c2); g.addColorStop(1, shade(art.c2, -0.16));
    pathBody(ctx, b); ctx.fillStyle = g; ctx.fill(); ctx.save(); pathBody(ctx, b); ctx.clip(); pattern(ctx, art, b, o.key || art.c1 + art.pat);
    if (!['cat', 'eel', 'sha', 'rou'].includes(art.shape)) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 0.0035; const st = clamp(hh * 0.2, 0.017, 0.034); for (let ix = 0; ix < 0.62 / st; ix++) for (let iy = -4; iy <= 4; iy++) { const x = -0.31 + ix * st + (iy & 1) * st * 0.5, y = iy * st * 0.8; if (Math.abs(y) > hh * 0.86) continue; ctx.beginPath(); ctx.arc(x, y, st * 0.56, 2.0, 4.3); ctx.stroke(); } ctx.restore(); }
    const sh = ctx.createLinearGradient(0, -hh, 0, hh); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.24, 'rgba(255,255,255,.42)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); sh.addColorStop(0.8, 'rgba(10,20,50,0)'); sh.addColorStop(1, 'rgba(10,20,50,.26)'); ctx.fillStyle = sh; ctx.fillRect(-0.45, -0.5, 1, 1);
    const hd = ctx.createLinearGradient(0.24, 0, 0.5, 0); hd.addColorStop(0, 'rgba(0,0,20,0)'); hd.addColorStop(1, 'rgba(0,0,20,.16)'); ctx.fillStyle = hd; ctx.fillRect(0.24, -0.5, 0.3, 1); ctx.restore();
    pathBody(ctx, b); ctx.strokeStyle = ink; ctx.lineWidth = 0.007; ctx.stroke();
    const gp = b.up[NP - 9], gy = b.dn[NP - 9][1]; ctx.save(); ctx.strokeStyle = ink; ctx.globalAlpha *= 0.5; ctx.lineWidth = 0.007; ctx.beginPath(); ctx.moveTo(gp[0] + 0.01, gp[1] * 0.72); ctx.quadraticCurveTo(gp[0] - 0.045, 0.01, gp[0] + 0.015, gy * 0.78); ctx.stroke(); ctx.restore();
    if (art.shape !== 'eel' || art.D > 3) { const fl = Math.sin(o.t * 5) * 0.12; ctx.save(); ctx.translate(gp[0] - 0.035, hh * 0.28); ctx.rotate(0.5 + fl); ctx.fillStyle = shade(art.c3, 0.1); ctx.strokeStyle = ink; ctx.lineWidth = 0.005; const pl = clamp(hh * 0.62, 0.045, 0.13); ctx.beginPath(); ctx.moveTo(0, -0.012); ctx.quadraticCurveTo(-pl * 0.8, -pl * 0.42, -pl * 1.15, 0.004); ctx.quadraticCurveTo(-pl * 0.7, pl * 0.4, 0, 0.014); ctx.fill(); ctx.stroke(); ctx.globalAlpha *= 0.35; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-0.006, 0); ctx.lineTo(-pl * 0.95, k * pl * 0.16); ctx.stroke(); } ctx.restore(); }
    const ns = b.up[NP], ms = b.dn[NP]; ctx.save(); ctx.strokeStyle = ink; ctx.globalAlpha *= 0.75; ctx.lineWidth = 0.008; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ns[0] - 0.004, lerp(ns[1], ms[1], 0.6)); ctx.quadraticCurveTo(ns[0] - 0.03, lerp(ns[1], ms[1], 0.72), ns[0] - 0.055, lerp(ns[1], ms[1], 0.66) + 0.008); ctx.stroke(); ctx.restore();
    extras(ctx, art, b, ink); const ep = b.up[NP - 5], er = clamp(hh * 0.17, 0.015, 0.036), ex = ep[0], ey = ep[1] * 0.42; ctx.fillStyle = shade(art.c2, 0.25); ctx.beginPath(); ctx.arc(ex, ey, er * 1.24, 0, TAU); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.004; ctx.stroke(); ctx.fillStyle = art.pat === 'glow' ? '#9ff5ff' : '#f0c040'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill(); ctx.fillStyle = '#10131c'; ctx.beginPath(); ctx.arc(ex + er * 0.08, ey, er * 0.68, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + er * 0.3, ey - er * 0.34, er * 0.26, 0, TAU); ctx.fill();
  }
  // ---- ふつうの魚でない形 ----
  function drawRay(ctx, a, o) { const ink = shade(a.c1, -0.55), w = a.D / a.L; const wob = Math.sin(o.t * 3) * 0.06; ctx.beginPath(); ctx.moveTo(0.46, 0); ctx.quadraticCurveTo(0.2, -0.3 - wob, -0.18, -0.34 - wob * 2); ctx.quadraticCurveTo(-0.12, 0, -0.18, 0.34 + wob * 2); ctx.quadraticCurveTo(0.2, 0.3 + wob, 0.46, 0); ctx.closePath();
    const g = ctx.createLinearGradient(0, -0.3, 0, 0.3); g.addColorStop(0, a.c1); g.addColorStop(1, a.c2); if (o.sil) ctx.fillStyle = o.sil; else { ctx.strokeStyle = ink; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(-0.14, 0); ctx.quadraticCurveTo(-0.4, 0.01, -0.55 - w * 0.05, 0.04); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.46, 0); ctx.quadraticCurveTo(0.2, -0.3 - wob, -0.18, -0.34 - wob * 2); ctx.quadraticCurveTo(-0.12, 0, -0.18, 0.34 + wob * 2); ctx.quadraticCurveTo(0.2, 0.3 + wob, 0.46, 0); ctx.closePath(); ctx.fillStyle = g; }
    ctx.fill(); if (!o.sil) { ctx.strokeStyle = ink; ctx.lineWidth = 0.01; ctx.stroke(); ctx.save(); ctx.clip(); const b = { hh: 0.2 }; pattern(ctx, a, b, o.key || 'ray'); ctx.restore(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.3, -0.05, 0.012, 0, TAU); ctx.arc(0.3, 0.05, 0.012, 0, TAU); ctx.fill(); if (a.ext === 'horn') { ctx.fillStyle = a.c2; ctx.beginPath(); ctx.moveTo(0.43, -0.06); ctx.lineTo(0.55, -0.05); ctx.lineTo(0.43, -0.015); ctx.moveTo(0.43, 0.06); ctx.lineTo(0.55, 0.05); ctx.lineTo(0.43, 0.015); ctx.fill(); } } }
  function drawSeahorse(ctx, a, o) { const ink = shade(a.c1, -0.55), sw = Math.sin(o.t * 2) * 0.02; ctx.save(); ctx.rotate(-Math.PI / 2 * 0); ctx.fillStyle = o.sil || a.c1; ctx.strokeStyle = o.sil || ink; ctx.lineWidth = 0.012;
    ctx.beginPath(); ctx.moveTo(0.1, -0.3); ctx.quadraticCurveTo(0.2, -0.35, 0.34, -0.28); ctx.lineTo(0.42, -0.26); ctx.lineTo(0.34, -0.23); ctx.quadraticCurveTo(0.2, -0.2, 0.2, -0.1); ctx.quadraticCurveTo(0.26, 0.1, 0.1, 0.2); ctx.quadraticCurveTo(-0.06 + sw, 0.32, -0.12, 0.2); ctx.quadraticCurveTo(-0.16, 0.12, -0.08, 0.14); ctx.quadraticCurveTo(0.0, 0.12, 0.0, 0); ctx.quadraticCurveTo(-0.08, -0.12, 0.02, -0.26); ctx.closePath(); ctx.fill(); if (!o.sil) { ctx.stroke(); ctx.fillStyle = a.c3; ctx.beginPath(); ctx.arc(0.08, -0.05, 0.02, 0, TAU); ctx.arc(0.12, 0.05, 0.02, 0, TAU); ctx.arc(0.08, 0.14, 0.02, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.16, -0.27, 0.012, 0, TAU); ctx.fill(); } ctx.restore(); }
  function drawSquid(ctx, a, o) { const ink = shade(a.c1, -0.5), body = a.L / 22 + 0.18; ctx.fillStyle = o.sil || a.c1; ctx.strokeStyle = o.sil || ink; ctx.lineWidth = 0.01;
    ctx.beginPath(); ctx.moveTo(-0.2 - body * 0.3, 0); ctx.quadraticCurveTo(-0.05, -0.17 * (a.D / 6 + 0.3), 0.25, -0.1); ctx.lineTo(0.25, 0.1); ctx.quadraticCurveTo(-0.05, 0.17 * (a.D / 6 + 0.3), -0.2 - body * 0.3, 0); ctx.fill(); if (!o.sil) ctx.stroke();
    if (a.tail === 'fan' || a.tail === 'lun') { ctx.beginPath(); ctx.moveTo(-0.2 - body * 0.3, 0); ctx.lineTo(-0.1, -0.13); ctx.lineTo(-0.05, 0); ctx.lineTo(-0.1, 0.13); ctx.closePath(); ctx.fillStyle = o.sil || a.c3; ctx.fill(); }
    ctx.strokeStyle = o.sil || a.c2; ctx.lineWidth = 0.014; for (let k = 0; k < 6; k++) { const y = (k - 2.5) * 0.034, w = Math.sin(o.t * 4 + k) * 0.015; ctx.beginPath(); ctx.moveTo(0.25, y); ctx.quadraticCurveTo(0.36, y + w, 0.46 + (k % 3) * 0.02, y * 1.4 + w); ctx.stroke(); }
    if (!o.sil) { ctx.save(); ctx.beginPath(); ctx.moveTo(-0.2 - body * 0.3, 0); ctx.quadraticCurveTo(-0.05, -0.17, 0.25, -0.1); ctx.lineTo(0.25, 0.1); ctx.quadraticCurveTo(-0.05, 0.17, -0.2 - body * 0.3, 0); ctx.clip(); pattern(ctx, a, { hh: 0.1 }, o.key || 'sq'); ctx.restore(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.19, -0.03, 0.025, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.2, -0.03, 0.014, 0, TAU); ctx.fill(); } }
  function drawOcto(ctx, a, o) { const ink = shade(a.c1, -0.5), R = 0.13 + a.D / 80; ctx.fillStyle = o.sil || a.c1; ctx.strokeStyle = o.sil || ink; ctx.lineWidth = 0.012; ctx.lineCap = 'round';
    for (let k = 0; k < 8; k++) { const ang = Math.PI * (0.62 + k * 0.1), w = Math.sin(o.t * 3 + k) * 0.05, ex = -0.05 + Math.cos(ang) * 0.5 + w, ey = Math.sin(ang) * 0.34; ctx.lineWidth = 0.035; ctx.strokeStyle = o.sil || a.c1; ctx.beginPath(); ctx.moveTo(0, 0.04); ctx.quadraticCurveTo(Math.cos(ang) * 0.2, 0.15, ex, ey); ctx.stroke(); }
    ctx.lineWidth = 0.01; ctx.strokeStyle = o.sil || ink; ctx.beginPath(); ctx.ellipse(0, -0.04, R * 1.15, R, 0, 0, TAU); ctx.fill(); if (!o.sil) { ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.ellipse(0, -0.04, R * 1.15, R, 0, 0, TAU); ctx.clip(); pattern(ctx, a, { hh: R }, o.key || 'oc'); ctx.restore(); if (a.pat === 'grad' && a.D < 10) { ctx.fillStyle = a.c3; ctx.beginPath(); ctx.ellipse(-R * 1.1, -0.1, 0.04, 0.07, -0.5, 0, TAU); ctx.ellipse(R * 1.1, -0.1, 0.04, 0.07, 0.5, 0, TAU); ctx.fill(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-0.05, 0.0, 0.025, 0, TAU); ctx.arc(0.06, 0.0, 0.025, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-0.05, 0.005, 0.014, 0, TAU); ctx.arc(0.06, 0.005, 0.014, 0, TAU); ctx.fill(); } }
  function drawCrab(ctx, a, o) { const ink = shade(a.c1, -0.55), W = 0.18 + a.L / 90, H = 0.12 + a.D / 110, shr = a.L > 11; ctx.lineCap = 'round'; ctx.strokeStyle = o.sil || ink;
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 3; k++) { const x = -0.12 + k * 0.12, w = Math.sin(o.t * 5 + k * 2 + s) * 0.02; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(x, 0.02); ctx.lineTo(x + w, 0.17 + 0.02 * s + (shr ? 0.05 : 0)); ctx.lineTo(x + w * 2, 0.27 + (shr ? 0.08 : 0)); ctx.stroke(); }
    for (const sx of [1, -1]) { ctx.fillStyle = o.sil || a.c3; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(sx * W * 0.7, -H * 0.2); ctx.lineTo(sx * (W + 0.1), -H * 1.4); ctx.lineTo(sx * (W + 0.17), -H * 0.9); ctx.lineTo(sx * (W + 0.08), -H * 0.55); ctx.lineTo(sx * (W + 0.16), -H * 0.2); ctx.lineTo(sx * W * 0.8, 0.0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = o.sil || a.c1; ctx.beginPath(); ctx.ellipse(0, 0, W, H, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (!o.sil) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, W, H, 0, 0, TAU); ctx.clip(); pattern(ctx, a, { hh: H }, o.key || 'cr'); ctx.restore(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-0.05, -H * 0.9, 0.018, 0, TAU); ctx.arc(0.05, -H * 0.9, 0.018, 0, TAU); ctx.fill(); if (a.ext === 'horn') { ctx.fillStyle = a.c2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 0.06 - 0.02, -H * 0.8); ctx.lineTo(k * 0.06, -H * 1.5); ctx.lineTo(k * 0.06 + 0.02, -H * 0.8); ctx.fill(); } } } }
  function drawShrimp(ctx, a, o) { const ink = shade(a.c1, -0.5), n = 6, col = o.sil || a.c1; ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(0.3, -0.12); ctx.quadraticCurveTo(0.55, -0.22, 0.62, -0.1); ctx.moveTo(0.3, -0.08); ctx.quadraticCurveTo(0.6, -0.05, 0.64, 0.05); ctx.stroke();
    for (let k = 0; k < n; k++) { const u = k / (n - 1), x = lerp(0.3, -0.3, u), y = -Math.sin(u * Math.PI) * 0.1 + u * 0.18, r = 0.075 - u * 0.03; ctx.fillStyle = k % 2 && !o.sil ? shade(a.c1, 0.1) : col; ctx.strokeStyle = o.sil || ink; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.ellipse(x, y, r * 1.2, r, 0, 0, TAU); ctx.fill(); if (!o.sil) ctx.stroke(); }
    ctx.fillStyle = o.sil || a.c3; ctx.beginPath(); ctx.moveTo(-0.3, 0.18); ctx.lineTo(-0.42, 0.1); ctx.lineTo(-0.44, 0.2); ctx.lineTo(-0.4, 0.3); ctx.closePath(); ctx.fill(); if (!o.sil) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.3, -0.1, 0.018, 0, TAU); ctx.fill(); if (a.ext === 'horn') { ctx.fillStyle = a.c3; ctx.beginPath(); ctx.ellipse(0.38, 0.02, 0.07, 0.04, 0.5, 0, TAU); ctx.fill(); } } }
  function drawJelly(ctx, a, o) { const R = 0.2 + a.L / 80, ink = shade(a.c1, -0.4), pul = 1 + Math.sin(o.t * 2.5) * 0.06; ctx.lineCap = 'round';
    const starfish = a.pat === 'spot' && a.D === a.L && a.tail === 'none' && a.fin === 'none' && a.ext === '-' && a.L === 8; if (starfish) { ctx.fillStyle = o.sil || a.c1; ctx.strokeStyle = o.sil || ink; ctx.lineWidth = 0.012; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.1 : 0.4, ang = k * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); } ctx.closePath(); ctx.fill(); if (!o.sil) { ctx.stroke(); ctx.fillStyle = a.c3; for (let k = 0; k < 5; k++) { const ang = k * TAU / 5 - Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(ang) * 0.22, Math.sin(ang) * 0.22, 0.02, 0, TAU); ctx.fill(); } } return; }
    if (a.ext === 'horn') { const sl = true; ctx.fillStyle = o.sil || a.c1; ctx.strokeStyle = o.sil || ink; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.ellipse(0, 0, sl ? 0.33 : 0.28, sl ? 0.16 : 0.2, 0, 0, TAU); ctx.fill(); if (!o.sil) { ctx.stroke(); ctx.fillStyle = a.c3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(-0.18 + k * 0.12, -0.05 + (k % 2) * 0.08, 0.035, 0.03, 0, 0, TAU); ctx.fill(); } ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.22, -0.02, 0.014, 0, TAU); ctx.fill(); } if (a.ext === 'horn') { ctx.strokeStyle = o.sil || a.c3; ctx.lineWidth = 0.016; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 0.08, -0.15); ctx.quadraticCurveTo(k * 0.09, -0.3, k * 0.06 + 0.02, -0.34); ctx.stroke(); } } return; }
    ctx.save(); ctx.scale(1, pul); ctx.beginPath(); ctx.arc(0, -0.05, R, Math.PI, TAU); ctx.quadraticCurveTo(R * 0.6, 0.08, 0, 0.06); ctx.quadraticCurveTo(-R * 0.6, 0.08, -R, -0.05); ctx.closePath(); ctx.fillStyle = o.sil || rgb(mix(a.c1, '#ffffff', 0.15)); ctx.globalAlpha *= o.sil ? 1 : 0.88; ctx.fill(); ctx.globalAlpha /= o.sil ? 1 : 0.88; if (!o.sil) { ctx.strokeStyle = ink; ctx.lineWidth = 0.008; ctx.stroke(); ctx.strokeStyle = a.c3; ctx.lineWidth = 0.012; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(0, -0.06, R * 0.14 * (k + 1), R * 0.07 * (k + 1), 0, Math.PI, TAU); ctx.stroke(); } } ctx.restore();
    ctx.strokeStyle = o.sil || a.c2; ctx.lineWidth = 0.012; for (let k = -3; k <= 3; k++) { const w = Math.sin(o.t * 3 + k) * 0.03; ctx.beginPath(); ctx.moveTo(k * R * 0.28, 0.06); ctx.quadraticCurveTo(k * R * 0.28 + w, 0.2, k * R * 0.26 - w, 0.34 + (k & 1) * 0.08); ctx.stroke(); } }
  function drawTurtle(ctx, a, o) { const ink = shade(a.c1, -0.55); ctx.fillStyle = o.sil || a.c3; ctx.strokeStyle = o.sil || ink; ctx.lineWidth = 0.01; const f = Math.sin(o.t * 3) * 0.05; ctx.beginPath(); ctx.ellipse(0.1, 0.15 + f, 0.2, 0.06, 0.6, 0, TAU); ctx.fill(); if (!o.sil) ctx.stroke(); ctx.beginPath(); ctx.ellipse(-0.1, -0.15 - f, 0.2, 0.06, -0.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.4, 0, 0.1, 0.07, 0, 0, TAU); ctx.fill(); if (!o.sil) { ctx.stroke(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.43, -0.02, 0.012, 0, TAU); ctx.fill(); } if (a.fin === 'low' || a.fin === 'none') { ctx.fillStyle = o.sil || a.c3; ctx.beginPath(); ctx.moveTo(-0.34, 0); ctx.lineTo(-0.5, 0.03); ctx.lineTo(-0.34, 0.06); ctx.fill(); }
    const g = ctx.createLinearGradient(0, -0.3, 0, 0.3); g.addColorStop(0, a.c1); g.addColorStop(1, a.c2); ctx.fillStyle = o.sil || g; ctx.beginPath(); ctx.moveTo(-0.34, 0.04); ctx.quadraticCurveTo(-0.3, -0.3, 0.05, -0.3); ctx.quadraticCurveTo(0.34, -0.28, 0.34, 0.04); ctx.closePath(); ctx.fill(); if (!o.sil) { ctx.stroke(); ctx.save(); ctx.clip(); ctx.strokeStyle = ink; ctx.globalAlpha = 0.4; ctx.lineWidth = 0.008; for (let k = -1; k <= 1; k++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.ellipse(k * 0.15, -0.12 - j * 0.1 + 0.05, 0.07, 0.06, 0, 0, TAU); ctx.stroke(); } ctx.restore(); } }
  // 1ひきを描く。w＝全体の幅（px）。opts: { t:時間, flip, sil:単色, rot, alpha, key, wag }
  function drawFish(ctx, art, x, y, w, o) {
    o = o || {}; ctx.save(); ctx.translate(x, y); const s = w / 1.12; ctx.scale(o.flip ? -s : s, s); if (o.rot) ctx.rotate(o.rot); if (o.alpha != null) ctx.globalAlpha = o.alpha; ctx.lineJoin = 'round'; o = Object.assign({ t: 0 }, o);
    // たてに長い形（タツノオトシゴ・クラゲ・ヒトデ）以外は横向き。体が長い魚は、枠におさまるよう縮める
    const long = { eel: 1, lon: 1 }[art.shape] ? clamp(11 / art.L, 0.5, 1) : 1; if (long < 1) ctx.scale(long * 1.0, 1);
    switch (art.shape) {
      case 'ray': drawRay(ctx, art, o); break; case 'sea': drawSeahorse(ctx, art, o); break; case 'squ': drawSquid(ctx, art, o); break; case 'oct': drawOcto(ctx, art, o); break;
      case 'cra': drawCrab(ctx, art, o); break; case 'shr': drawShrimp(ctx, art, o); break; case 'jel': drawJelly(ctx, art, o); break; case 'tur': drawTurtle(ctx, art, o); break;
      default: fishBody(ctx, art, o);
    }
    ctx.restore();
  }

  // ---- 背景 ----
  const SKY = [[0, '#050a1e', '#1a2a50'], [5, '#0d1633', '#2b3a68'], [6.5, '#e98a8a', '#ffd2a0'], [8.5, '#5aa9e8', '#cfeaff'], [15.5, '#5aa9e8', '#cfeaff'], [17.5, '#6d4a8c', '#ff9d5c'], [19.5, '#0d1633', '#2b3a68'], [24, '#050a1e', '#1a2a50']];
  function skyAt(h) { for (let i = 1; i < SKY.length; i++) if (h <= SKY[i][0]) { const a = SKY[i - 1], b = SKY[i], t = (h - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; } return [hex(SKY[0][1]), hex(SKY[0][2])]; }
  // 水しぶき・波紋・きらきらの粒。list の要素: { x,y,vx,vy,life,max,kind:'drop'|'ring'|'spark'|'bubble',r,c }
  function drawParticles(ctx, list) {
    for (const p of list) { const a = clamp(p.life / p.max, 0, 1); ctx.save(); ctx.globalAlpha = a * (p.alpha == null ? 1 : p.alpha);
      if (p.kind === 'ring') { ctx.strokeStyle = p.c || '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (2 - a), p.r * (2 - a) * 0.3, 0, 0, TAU); ctx.stroke(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.c || '#ffe680'; ctx.translate(p.x, p.y); ctx.rotate(p.life * 3); ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? p.r * 0.35 : p.r, an = k * Math.PI / 4; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); ctx.fill(); }
      else { ctx.fillStyle = p.c || '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); if (p.kind === 'bubble') { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); } }
      ctx.restore(); }
  }
  // 水そう（水族館）。list: [{ art, x, y, vx, ph, w }] decor: ビット
  function drawTank(ctx, W, H, T, fish, decor, dark) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dark ? '#0f3b57' : '#7fd0ee'); g.addColorStop(1, dark ? '#0a2236' : '#2f87b8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(W * (0.1 + k * 0.25), 0); ctx.lineTo(W * (0.2 + k * 0.25), 0); ctx.lineTo(W * (0.1 + k * 0.25) + 30, H); ctx.lineTo(W * (0.0 + k * 0.25), H); ctx.fill(); }
    ctx.fillStyle = dark ? '#6a5a40' : '#e8d5a0'; ctx.fillRect(0, H * 0.88, W, H * 0.12);
    const has = k => (decor >> k) & 1;
    if (has(1)) { ctx.fillStyle = '#8a8a96'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(W * (0.15 + k * 0.12), H * 0.9, 20 - k * 3, 11, 0, Math.PI, TAU); ctx.fill(); } }
    if (has(0)) { ctx.strokeStyle = '#3aa65a'; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { const x = W * (0.7 + k * 0.04); ctx.beginPath(); ctx.moveTo(x, H * 0.9); ctx.quadraticCurveTo(x + Math.sin(T + k) * 8, H * 0.75, x + Math.sin(T * 1.2 + k) * 10, H * 0.6 - k * 4); ctx.stroke(); } }
    if (has(2)) { ctx.fillStyle = '#f4d4c4'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(W * (0.42 + k * 0.05), H * 0.91, 9, 7, 0.3 * k, Math.PI, TAU); ctx.fill(); } }
    if (has(5)) { const x = W * 0.5; ctx.fillStyle = '#b89ad0'; ctx.fillRect(x - 24, H * 0.72, 48, H * 0.16); ctx.fillRect(x - 30, H * 0.68, 10, H * 0.2); ctx.fillRect(x + 20, H * 0.68, 10, H * 0.2); ctx.fillStyle = '#6a4a88'; ctx.fillRect(x - 7, H * 0.8, 14, H * 0.08); }
    if (has(6)) { const x = W * 0.3, y = H * 0.86; ctx.fillStyle = '#9a6a30'; ctx.fillRect(x, y, 34, 18); ctx.fillStyle = '#e8c04a'; ctx.fillRect(x, y, 34, 5); }
    if (has(7)) { ctx.strokeStyle = '#f2706a'; ctx.lineWidth = 3; const x = W * 0.86; ctx.beginPath(); ctx.moveTo(x, H * 0.9); ctx.lineTo(x, H * 0.62); ctx.moveTo(x, H * 0.75); ctx.lineTo(x - 14, H * 0.64); ctx.moveTo(x, H * 0.7); ctx.lineTo(x + 14, H * 0.6); ctx.stroke(); }
    if (has(3)) { ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 12; k++) { const y = H - ((T * 40 + k * 41) % H); ctx.beginPath(); ctx.arc(W * 0.9 + Math.sin(T * 2 + k) * 4, y, 2 + (k % 3), 0, TAU); ctx.fill(); } }
    for (const f of fish) drawFish(ctx, f.art, f.x, f.y, f.w, { t: T + f.ph, flip: f.vx < 0, key: f.key });
    if (has(4)) { const x = W * 0.58, y = H * 0.08; const rg = ctx.createRadialGradient(x, y, 2, x, y, H * 0.7); rg.addColorStop(0, 'rgba(255,240,170,.5)'); rg.addColorStop(1, 'rgba(255,240,170,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ffe88a'; ctx.beginPath(); ctx.arc(x, y + 4, 7, 0, TAU); ctx.fill(); }
  }
  const api = { drawFish, drawParticles, drawTank, shade, mix, prng, hash, skyAt };
  root.FishingArt = api; if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
