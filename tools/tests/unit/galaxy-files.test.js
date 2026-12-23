// ぐるぐる星わたりの セーブデータ（6つ）：出し入れ（galaxy/files.js）と、2つの端末の まぜかた（common/platform.js の mergeSlots）。node だけで動く
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const ROOT = path.join(__dirname, '../../..');
global.window = global; require(path.join(ROOT, 'common/games.js')); const P = require(path.join(ROOT, 'common/platform.js')); delete global.window;
const GF = require(path.join(ROOT, 'galaxy/files.js'));
const SAVE = 'kusoge.galaxy.save', FILES = 'kusoge.galaxy.files', RULES = P.syncMap({ games: ['galaxy'], platform: false, shared: false });
const J = JSON.stringify, clone = v => JSON.parse(J(v));
const data = (pts, o) => Object.assign({ v: 1, pts, sh: { g1: (1 << pts) - 1 }, lm: {}, bt: {}, rk: {}, cn: pts * 10, cr: 0, un: 1, stats: { plays: pts + 1, clears: pts }, sn: { a: 1, b: 0 } }, o);
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// 端末 = 2つのキー。page = ページが 読んで 書く
const dev = (o = {}) => ({ save: o.save ? J(o.save) : null, t: o.t || 0, files: o.files ? J(o.files) : null });
const load = d => GF.settle(GF.read(d.files), d.save, d.t);
const put = (d, F) => { const s = J({ v: 1, set: F.set, top: F.top, f: F.f, del: F.del }); d.files = RULES[FILES].merge(s, s, {}); };
const edit = (d, f) => { const F = load(d), r = f(F); put(d, F); return r; };
const play = (d, id, now, x) => edit(d, F => { const e = F.f[id]; assert.ok(e, 'the file exists'); e.u = GF.stamp(F, e, now); e.pt += 60; if (id === 'one') { d.save = J(x); d.t = now; } else e.d = x; GF.raise(F, x); });
const oldPage = (d, x, now) => { d.save = J(x); d.t = now; }; // 前の版の ページ：前からの キーだけを 書く
const mg = (k, a, b, ta, tb) => (a == null ? b : b == null ? a : RULES[k].merge(a, b, { localT: ta, remoteT: tb }));
function sync(a, b) { // 両方向に まぜて、同じ 答えに なることを たしかめる
  const s1 = mg(SAVE, a.save, b.save, a.t, b.t), s2 = mg(SAVE, b.save, a.save, b.t, a.t), f1 = mg(FILES, a.files, b.files, 0, 0), f2 = mg(FILES, b.files, a.files, 0, 0);
  assert.equal(f1, f2, 'the merge is the same from both sides'); if (f1) assert.equal(RULES[FILES].merge(f1, f1, {}), f1, 'merging again changes nothing');
  a.save = s1; b.save = s2; a.files = b.files = f1; a.t = b.t = Math.max(a.t, b.t);
}
const slots = d => { const F = load(d), h = GF.taken(F), o = {}; for (const s in h) o[s] = h[s] === 'one' ? JSON.parse(d.save).pts : F.f[h[s]].d.pts; return o; };

test('the save from before is file 1: nothing to do, nothing written, nothing lost', () => {
  const d = dev({ save: data(5), t: 777 }), F = load(d); assert.deepEqual(Object.keys(F.f), ['one']); assert.equal(F.f.one.s, 1); assert.equal(F.f.one.u, 777); assert.equal(F.f.one.pt, 0, 'no invented play time'); assert.equal(d.files, null); assert.deepEqual(slots(d), { 1: 5 });
  assert.deepEqual(Object.keys(load(dev()).f), [], 'nobody starts with a file');
});

test('the first file of a new player goes to the old key, so an old page can play it; the others are embedded', () => {
  const d = dev(); const id = edit(d, F => { const id = GF.create(F, 1, 100, false, rnd); if (id === 'one') d.save = J(data(0)); return id; }); assert.equal(id, 'one');
  const id2 = edit(d, F => GF.create(F, 2, 200, true, rnd)); assert.notEqual(id2, 'one'); assert.deepEqual(slots(d), { 1: 0, 2: 0 }); assert.ok(!('d' in JSON.parse(d.files).f.one));
});

test('the same file on two devices: progress is joined field by field', () => {
  const a = dev({ save: data(1) }), id = edit(a, F => GF.create(F, 2, 10, true, rnd)); play(a, id, 20, data(2)); const b = clone(a);
  play(a, id, 30, data(2, { sh: { g1: 7 }, pts: 3, bt: { g1m1: 900 }, cn: 50 })); play(b, id, 40, data(2, { sh: { g1: 3, g2: 1 }, pts: 3, bt: { g1m1: 800 }, cn: 44 })); sync(a, b);
  const e = load(a).f[id]; assert.deepEqual(e.d.sh, { g1: 7, g2: 1 }); assert.equal(e.d.bt.g1m1, 800); assert.equal(e.d.cn, 50); assert.equal(e.u, 40); assert.equal(e.pt, 120, 'play time is the longer one, not the sum');
});

test('erased here, not touched there: it stays erased', () => {
  const a = dev({ save: data(1) }), id = edit(a, F => GF.create(F, 3, 10, true, rnd)); play(a, id, 20, data(4)); const b = clone(a);
  edit(a, F => GF.erase(F, id, 50)); sync(a, b); assert.deepEqual(slots(b), { 1: 1 }); sync(b, clone(a)); assert.deepEqual(slots(b), { 1: 1 });
});

test('erased here, played later there: the play wins, no progress is lost', () => {
  const a = dev({ save: data(1) }), id = edit(a, F => GF.create(F, 3, 10, true, rnd)); play(a, id, 20, data(4)); const b = clone(a);
  edit(a, F => GF.erase(F, id, 50)); play(b, id, 60, data(6)); sync(a, b); assert.deepEqual(slots(a), { 1: 1, 3: 6 });
  edit(a, F => GF.erase(F, id, 70)); sync(a, b); assert.deepEqual(slots(b), { 1: 1 }, 'and it can still be erased afterwards');
});

test('both devices make a file on planet 2: two different files are never mixed; both are kept', () => {
  const a = dev({ save: data(1) }), b = clone(a), ia = edit(a, F => GF.create(F, 2, 10, true, rnd)), ib = edit(b, F => GF.create(F, 2, 11, true, rnd)); assert.notEqual(ia, ib);
  play(a, ia, 20, data(3)); play(b, ib, 30, data(5)); sync(a, b); assert.deepEqual(slots(a), { 1: 1, 2: 5, 3: 3 }, 'the newer one keeps the planet, the other moves to a free one'); assert.deepEqual(slots(b), slots(a));
  play(a, ia, 40, data(4)); sync(a, b); assert.deepEqual(slots(b), { 1: 1, 2: 5, 3: 4 }, 'they do not trade places again');
});

test('an untouched new file on the same planet gives way', () => {
  const a = dev({ save: data(1) }), b = clone(a), ia = edit(a, F => GF.create(F, 2, 10, true, rnd)); edit(b, F => { const id = GF.create(F, 2, 11, true, rnd); F.f[id].d = data(2); }); sync(a, b); assert.deepEqual(slots(a), { 1: 1, 2: 2 }); assert.ok(!load(a).f[ia]);
});

test('no free planet: the file waits and comes back when there is room; progress is never dropped', () => {
  const a = dev({ save: data(1) }); for (let s = 2; s <= 5; s++) { const id = edit(a, F => GF.create(F, s, 10 + s, true, rnd)); play(a, id, 20 + s, data(s)); } const b = clone(a);
  const ia = edit(a, F => GF.create(F, 6, 30, true, rnd)), ib = edit(b, F => GF.create(F, 6, 31, true, rnd)); play(a, ia, 40, data(6)); play(b, ib, 41, data(7)); sync(a, b);
  assert.deepEqual(slots(a), { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 7 }); assert.deepEqual(GF.waiting(load(a)), [ia]); assert.equal(load(a).f[ia].d.pts, 6);
  const id3 = GF.taken(load(a))[3]; edit(a, F => GF.erase(F, id3, 99)); assert.equal(slots(a)[3], 6, 'it takes the free planet'); sync(a, b); assert.deepEqual(slots(b), slots(a));
});

test('copy makes another file: they go separate ways, and the best is not a sum', () => {
  const a = dev({ save: data(5) }); play(a, 'one', 5, data(5)); const id = edit(a, F => GF.copy(F, 'one', 4, 10, data(5), data(5), rnd)); assert.ok(id && id !== 'one'); assert.deepEqual(slots(a), { 1: 5, 4: 5 });
  play(a, id, 20, data(7)); assert.deepEqual(slots(a), { 1: 5, 4: 7 }); const top = JSON.parse(a.files).top; assert.equal(top.pts, 7); assert.equal(top.stats.plays, 8);
  const F = load(a); assert.equal(GF.copy(F, id, 4, 30, data(7), null, rnd), null, 'a file cannot be copied onto itself');
});

test('copy onto a used planet replaces that file on every device', () => {
  const a = dev({ save: data(1) }), i2 = edit(a, F => GF.create(F, 2, 10, true, rnd)); play(a, i2, 11, data(2)); const i3 = edit(a, F => GF.create(F, 3, 12, true, rnd)); play(a, i3, 13, data(3)); const b = clone(a);
  edit(a, F => GF.copy(F, i2, 3, 50, F.f[i2].d, null, rnd)); sync(a, b); assert.deepEqual(slots(b), { 1: 1, 2: 2, 3: 2 }); assert.ok(!load(b).f[i3]);
});

test('erasing file 1: the old key stays for old pages, the new page shows an empty planet, also after a merge', () => {
  const a = dev({ save: data(5), t: 5 }), b = clone(a); edit(a, F => GF.erase(F, 'one', 50, data(5))); assert.deepEqual(slots(a), {}); assert.ok(a.save, 'the old key is not deleted'); sync(a, b); assert.deepEqual(slots(b), {});
  const id = edit(a, F => GF.create(F, 1, 60, true, rnd)); assert.notEqual(id, 'one'); play(a, id, 61, data(2)); sync(a, b); assert.deepEqual(slots(b), { 1: 2 }, 'the new file does not mix with the erased one'); assert.equal(JSON.parse(a.save).pts, 5);
});

test('an old page plays on after file 1 was erased or replaced: that progress comes back as a file of its own', () => {
  const a = dev({ save: data(5), t: 5 }), b = clone(a); edit(a, F => GF.erase(F, 'one', 50, data(5))); oldPage(b, data(6), 90); sync(a, b); assert.deepEqual(slots(a), { 1: 6 }, 'planet 1 is free: back to it');
  const c = dev({ save: data(5), t: 5 }), d = clone(c), id = edit(c, F => { const i2 = GF.create(F, 2, 10, true, rnd); F.f[i2].d = data(3); return GF.copy(F, i2, 1, 50, data(3), data(5), rnd); }); assert.ok(id); assert.deepEqual(slots(c), { 1: 3, 2: 3 });
  oldPage(d, data(5, { set: { sens: 1.5 } }), 80); sync(c, d); assert.deepEqual(slots(c), { 1: 3, 2: 3 }, 'opening or changing settings on the old page is not progress');
  oldPage(d, data(8), 95); sync(c, d); assert.deepEqual(slots(c), { 1: 3, 2: 3, 3: 8 }, 'planet 1 belongs to the copy: a free one is used');
});

test('an old page writing file 1 while the new page plays another file: neither touches the other', () => {
  const a = dev({ save: data(5), t: 5 }), id = edit(a, F => GF.create(F, 2, 10, true, rnd)), b = clone(a); play(a, id, 20, data(2)); oldPage(b, data(9), 30); sync(a, b); assert.deepEqual(slots(a), { 1: 9, 2: 2 });
});

test('broken or strange data: no crash, readable files survive', () => {
  for (const raw of ['', '{', 'null', '[]', '7', '{"f":[]}', '{"f":{"one":3,"zz":{}}}', '{"f":{"__proto__":{"s":1}},"del":{"x":5}}']) { const F = GF.settle(GF.read(raw), null, 0); assert.deepEqual(GF.taken(F), {}, raw); const r = RULES[FILES].merge(raw, J({ v: 1, f: { abc123: { s: 2, u: 5, d: data(1) } }, del: {} }), {}); assert.equal(JSON.parse(r).f.abc123.d.pts, 1, raw); }
  const F = GF.read(J({ f: { abc123: { s: 99, u: 'x', pt: -4, ic: '<b>', d: data(2) }, 'BAD ID': { s: 2, d: data(1) } }, top: { pts: 'NaN', stats: { a: -1 } } })); assert.deepEqual(Object.keys(F.f), ['abc123']); assert.deepEqual([F.f.abc123.s, F.f.abc123.u, F.f.abc123.pt, F.f.abc123.ic, F.top.pts], [0, 0, 0, 'pip', 0]); GF.settle(F, 'xx', 0); assert.equal(F.f.abc123.s, 2);
});

test('any order of syncing three devices ends in the same files', () => {
  const base = dev({ save: data(1) }), i2 = edit(base, F => GF.create(F, 2, 10, true, rnd)); play(base, i2, 11, data(2));
  const mk = () => { const a = clone(base), b = clone(base), c = clone(base); seed = 5; edit(a, F => GF.erase(F, i2, 50)); const x = edit(a, F => GF.create(F, 2, 51, true, rnd)); play(a, x, 52, data(3)); const y = edit(b, F => GF.create(F, 3, 53, true, rnd)); play(b, y, 54, data(4)); const z = edit(c, F => GF.create(F, 3, 55, true, rnd)); play(c, z, 56, data(5)); play(c, i2, 57, data(6)); return [a, b, c]; };
  const out = [[0, 1, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1]].map(o => { const d = mk(); for (let k = 0; k < 4; k++) { sync(d[o[0]], d[o[1]]); sync(d[o[1]], d[o[2]]); } assert.equal(d[0].files, d[2].files); return Object.values(slots(d[0])).sort(); });
  for (const v of out) assert.deepEqual(v, [1, 3, 4, 5, 6], 'every file with progress is somewhere');
});

test('ranking, records and achievements read the best file; erasing never lowers them', () => {
  const g = 'galaxy', get = d => k => (k === SAVE ? d.save : k === FILES ? d.files : null);
  const a = dev({ save: data(5) }); assert.equal(P.rankValue(g, get(a)), 5); const id = edit(a, F => GF.create(F, 2, 10, true, rnd)); play(a, id, 20, data(9)); assert.equal(P.rankValue(g, get(a)), 9, 'the best, not 14'); assert.equal(P.recordValue(g, get(a)), 9);
  edit(a, F => GF.copy(F, id, 3, 21, data(9), null, rnd)); assert.equal(P.rankValue(g, get(a)), 9); edit(a, F => GF.erase(F, id, 30)); assert.equal(P.rankValue(g, get(a)), 9);
});

test('six full files fit the synced size with room to spare', () => {
  const LV = require(path.join(ROOT, 'galaxy/levels.js')), sh = {}, lm = {}, bt = {}, rk = {}, sn = { a: 0x3ffff, b: 0x3ff }, stats = {}; for (const g of LV.GALAXIES) { sh[g.id] = 255; lm[g.id] = 255; sn[g.id] = 0x3ffff; for (const m of LV.def(g.id).missions) { for (const r of ['', 'r2', 'r3']) bt[m.id + r] = 99999; rk[m.id] = 3; } } for (let i = 0; i < 40; i++) stats['counter_' + i] = 1e9;
  const d = data(116, { sh, lm, bt, rk, sn, stats }), f = {}; for (let i = 2; i <= 26; i++) f['abcdefg' + String.fromCharCode(96 + i - 1)] = { s: i <= 6 ? i : 0, mv: 9, c: 1.8e12, u: 1.8e12, pt: 1e7, ic: 'katatsu', d }; const n = RULES[FILES].merge(J({ v: 1, f, del: {} }), '{}', {}).length; assert.ok(n < 300000, String(n)); console.log('    6 full files and 20 waiting: ' + n + ' characters');
});
