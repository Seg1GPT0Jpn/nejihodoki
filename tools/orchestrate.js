'use strict';
// tools/orchestrate.js — turns a two-hand piano score (note lists from a Public Domain / CC MIDI) into parts for the orchestra of the 指揮者ゲーム.
// Our own arrangement rules, written for this site: no published orchestration is copied. Deterministic.
//
//   arrange(notes, o) -> [{ sec, tick, dur, pitch, vel }]
//   notes: { hand: 'u' | 'l', tick, dur, pitch, vel }   (u = upper staff, l = lower staff)
//   o: { ppq, bars: [{ tick, len, beats }], plan: 'smT…', seg: bars per letter, perc: 'march' | 'waltz' | 'galop', pad: true, keys: [pitch classes the timpani may play] }
//
// Each letter of the plan colours `seg` bars (the last letter repeats): who has the tune, who fills in, who has the bass.
//   s strings   l flute   o oboe   c clarinet   n horn (tune an octave down)   e cello (an octave down)   h flute and harp   g glockenspiel and flute
//   m strings with oboe, horns and bassoons     b brass     t everybody.   Capital letter = with drums (when `perc` is set).
const RANGE = { fl: [60, 96], ob: [58, 90], cl: [50, 91], fg: [34, 72], hn: [41, 77], tp: [55, 84], tb: [40, 70], tu: [28, 58], vln1: [55, 100], vln2: [55, 93], vla: [48, 84], vc: [36, 74], cb: [28, 58], harp: [28, 100], gl: [72, 105], timp: [38, 57] };
const fold = (p, id) => { const r = RANGE[id]; while (p < r[0]) p += 12; while (p > r[1]) p -= 12; return p; };
// tune: [section, octave shift, level]; in: fill-in of the upper staff; lo: fill-in of the lower staff; bass
const COLOUR = {
  s: { v: 0.62, tune: [['vln1', 0, 1]], up: ['vln2'], lo: ['vla'], bass: [['vc', 0], ['cb', -12]] },
  l: { v: 0.6, tune: [['fl', 0, 1.1]], up: ['vln2'], lo: ['vla'], bass: [['vc', 0]] },
  o: { v: 0.62, tune: [['ob', 0, 1.05]], up: ['cl'], lo: ['vla'], bass: [['fg', 0], ['cb', -12]] },
  c: { v: 0.6, tune: [['cl', 0, 1.1]], up: ['vln2'], lo: ['vla'], bass: [['vc', 0], ['cb', -12]] },
  n: { v: 0.66, tune: [['hn', -12, 1.1]], up: ['cl'], lo: ['vla'], bass: [['vc', 0], ['cb', -12]] },
  e: { v: 0.66, tune: [['vc', -12, 1.15]], up: ['vln2'], lo: ['vla'], bass: [['cb', -12], ['fg', 0]] },
  h: { v: 0.58, tune: [['fl', 0, 1.1]], up: ['cl'], lo: ['harp'], bass: [['harp', 0], ['cb', -12]] },
  g: { v: 0.6, tune: [['gl', 12, 0.8], ['fl', 0, 1]], up: ['vln2'], lo: ['vla'], bass: [['vc', 0]] },
  m: { v: 0.76, tune: [['vln1', 0, 1], ['ob', 0, 0.8]], up: ['vln2', 'cl'], lo: ['vla', 'hn'], bass: [['vc', 0], ['cb', -12], ['fg', 0]] },
  b: { v: 0.86, tune: [['tp', 0, 1], ['vln1', 0, 0.8]], up: ['hn', 'cl'], lo: ['tb', 'vla'], bass: [['tu', -12], ['vc', 0], ['cb', -12]] },
  t: { v: 0.95, tune: [['vln1', 0, 1], ['fl', 12, 0.85], ['ob', 0, 0.8], ['tp', 0, 0.75], ['vln2', -12, 0.8]], up: ['cl', 'hn'], lo: ['vla', 'tb'], bass: [['vc', 0], ['cb', -12], ['fg', 0], ['tu', -12]] },
};
const MAX = { vln2: 2, vla: 2, cl: 2, hn: 3, tb: 3, harp: 6 };

function arrange(notes, o) {
  const plan = o.plan || 'smt', seg = o.seg || 8, out = [], seen = new Map();
  const barAt = t => { let a = 0, b = o.bars.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (o.bars[m].tick <= t) a = m; else b = m - 1; } return a; };
  const letter = t => { const i = Math.floor(Math.max(0, barAt(t + (o.lead || 0))) / seg); return plan[Math.min(i, plan.length - 1)]; };
  const put = (sec, tick, dur, pitch, vel) => { const p = /^(perc|sn|cym)$/.test(sec) ? 60 : fold(pitch, sec), k = sec + ':' + tick + ':' + p, v = Math.round(Math.max(20, Math.min(120, vel))); const old = seen.get(k); if (old) { old.dur = Math.max(old.dur, dur); old.vel = Math.max(old.vel, v); return; } const n = { sec, tick, dur: Math.max(1, dur), pitch: p, vel: v }; seen.set(k, n); out.push(n); };
  // group by onset
  const on = new Map(); notes.forEach(n => { const g = on.get(n.tick) || { u: [], l: [] }; g[n.hand].push(n); on.set(n.tick, g); });
  const times = [...on.keys()].sort((a, b) => a - b), top = notes.filter(n => n.hand === 'u').sort((a, b) => a.tick - b.tick);
  // a tune note is the highest upper note that no longer, higher upper note is covering (a held melody over an accompaniment in the same hand)
  let act = [], ti = 0; const covered = (t, p) => { while (ti < top.length && top[ti].tick < t) act.push(top[ti++]); act = act.filter(n => n.tick + n.dur > t + 2); return act.some(n => n.pitch > p); };
  // the bass is the lowest lower note of each half bar and whatever starts within a third of it
  const half = t => { const b = o.bars[barAt(t)]; return b.tick + Math.floor((t - b.tick) / (b.len / 2)) * (b.len / 2); }, low = new Map();
  notes.forEach(n => { if (n.hand === 'l') { const h = half(n.tick); if (!low.has(h) || low.get(h) > n.pitch) low.set(h, n.pitch); } });
  const vmax = Math.max(...notes.map(n => n.vel)), vmin = Math.min(...notes.map(n => n.vel));
  times.forEach(t => {
    const g = on.get(t), L = letter(t), c = COLOUR[L.toLowerCase()], up = g.u.sort((a, b) => b.pitch - a.pitch), lo = g.l.sort((a, b) => a.pitch - b.pitch);
    const lev = n => 104 * c.v * (vmax > vmin ? 0.7 + 0.4 * (n.vel - vmin) / (vmax - vmin) : 1), bar = o.bars[barAt(t)], acc = t === bar.tick ? 1.08 : 1;
    let inner = up;
    if (up.length && !covered(t, up[0].pitch)) { const m = up[0]; c.tune.forEach(([s, sh, k]) => put(s, t, m.dur, m.pitch + sh, lev(m) * k * acc)); inner = up.slice(1); }
    const spread = (list, secs, k) => list.forEach((n, i) => { const s = secs[i % secs.length]; if (i < secs.length * (MAX[s] || 2)) put(s, t, n.dur, n.pitch, lev(n) * k); });
    spread(inner, c.up, 0.72);
    if (lo.length) { const b = lo[0], isBass = b.pitch <= low.get(half(t)) + 4; const rest = isBass ? lo.slice(1) : lo; if (isBass) c.bass.forEach(([s, sh]) => put(s, t, b.dur, b.pitch + sh, lev(b) * 0.85 * acc)); spread(rest, c.lo, 0.68); }
  });
  // held chords under broken ones: the pitch classes of each half bar, close together, in soft horns or violas
  if (o.pad) { const hs = new Map(); notes.forEach(n => { const h = half(n.tick), m = hs.get(h) || new Map(); m.set(n.pitch % 12, (m.get(n.pitch % 12) || 0) + n.dur); hs.set(h, m); });
    for (const [h, m] of hs) { const L = letter(h).toLowerCase(), c = COLOUR[L], b = o.bars[barAt(h)], pcs = [...m].filter(x => x[1] >= b.len / 12).sort((a, z) => z[1] - a[1]).slice(0, 3).map(x => x[0]); const secs = /[tbm]/.test(L) ? ['hn', 'vla'] : ['vla']; pcs.forEach((pc, i) => put(secs[i % secs.length], h, Math.round(b.len / 2), 54 + (pc - 54 % 12 + 12) % 12, 104 * c.v * 0.5)); } }
  // timpani: the bass note of a bar, when it is one of the two or three notes the drums are tuned to; and the drums of marches, waltzes and galops
  o.bars.forEach((b, i) => {
    const L = letter(b.tick), loud = /[tb]/i.test(L), g = on.get(b.tick), v = 104 * COLOUR[L.toLowerCase()].v; if (!g) return;
    const bass = [...g.l, ...g.u].sort((x, y) => x.pitch - y.pitch)[0]; if (loud && o.keys && o.keys.includes(bass.pitch % 12)) put('timp', b.tick, Math.min(b.len, o.ppq), bass.pitch, v * 0.85);
    if (!o.perc || L === L.toLowerCase()) return; const beat = b.len / b.beats;
    for (let k = 0; k < b.beats; k++) { const t = Math.round(b.tick + k * beat); if (o.perc === 'waltz') { if (!k) put('perc', t, 24, 60, v * 0.6); } else { put('perc', t, 24, 60, v * (k ? 0.55 : 0.7)); put('sn', Math.round(t + beat / 2), 12, 60, v * 0.5); if (o.perc === 'galop') put('sn', Math.round(t + beat * 0.75), 12, 60, v * 0.4); } }
    if (loud && i % (o.perc === 'waltz' ? 4 : 2) === 0) put('cym', b.tick, 48, 60, v * 0.6);
    if (i % seg === 0 && loud) put('cym', b.tick, 96, 60, v * 0.85);
  });
  return out.sort((a, b) => a.tick - b.tick || (a.sec < b.sec ? -1 : a.sec > b.sec ? 1 : a.pitch - b.pitch));
}
module.exports = { arrange, RANGE, COLOUR };
