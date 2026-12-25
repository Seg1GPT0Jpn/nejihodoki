'use strict';
// デバッグモードの「全クリア」：common/clear-saves.json が いまの エンジン・登録簿と 合っているか、実績の条件を みたしているか、保存場所が 分かれているか
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '../../..'), B = require('../../build-clear-saves.js');
const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'common/clear-saves.json'), 'utf8'));

test('the file is what the generator makes today (rebuild it after adding stages or achievements)', () => {
  const d = B.build(); assert.strictEqual(J.v, B.stamp(d), 'run: node tools/build-clear-saves.js'); assert.deepStrictEqual(J.data, d);
});
test('every game has a save and every achievement that reads the saves is met', () => {
  const mem = Object.assign({}, J.data); delete mem['kobo.ach'];
  globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  const A = globalThis.KoboAchievements || require('../../../common/achievements.js'), bad = []; let n = 0;
  for (const g of B.GAMES) assert.ok(Object.keys(J.data).some(k => k.startsWith('kusoge.' + g.id + '.') || (g.id === 'neji' && k.startsWith('nejihodoki3d.'))), g.id);
  const reads = w => !!(w && (w.rec || [].concat(w.all || [], w.any || []).some(reads)));
  for (const d of A.all()) { if (!reads(d.when)) continue; n++; const p = A.progress(d.id); if (!p || !(p.value >= p.goal)) bad.push(d.id + ' ' + JSON.stringify(p) + ' ' + JSON.stringify(d.when)); }
  delete globalThis.localStorage; assert.ok(n > 100, 'checked ' + n); assert.deepStrictEqual(bad, []);
  const got = JSON.parse(J.data['kobo.ach']); for (const d of A.all()) assert.ok(got[d.id] > 0, d.id);
});
// ---- 保存場所：i18n.js を ブラウザの まねの中で うごかす
function page(data) {
  class Storage { constructor() { Object.defineProperty(this, 'd', { value: data }); } get length() { return Object.keys(this.d).length; } key(i) { const k = Object.keys(this.d); return i < k.length ? k[i] : null; } getItem(k) { return k in this.d ? this.d[k] : null; } setItem(k, v) { this.d[k] = String(v); } removeItem(k) { delete this.d[k]; } }
  const st = new Storage(), w = { Storage, navigator: { language: 'ja' }, console, fetch: async () => ({ ok: true, json: async () => J }), document: { documentElement: {}, currentScript: { src: 'https://x/common/i18n.js' }, readyState: 'loading', addEventListener() {}, querySelectorAll: () => [] } };
  w.window = w; Object.defineProperty(w, 'localStorage', { configurable: true, get: () => st }); vm.createContext(w); vm.runInContext(fs.readFileSync(path.join(ROOT, 'common/i18n.js'), 'utf8'), w); return w;
}
test('debug mode writes only its own keys; the normal data stays; study guard and age are the real ones', async () => {
  const real = { 'kusoge.hop.save': '{"mine":1}', 'kobo.sg': '{"on":1}', 'kobo.age': 'a', 'kobo.xp': 'x', other: 'o' }, before = JSON.stringify(real);
  let w = page(real); assert.strictEqual(w.KoboDebugMode.on, false); assert.strictEqual(w.localStorage.getItem('kusoge.hop.save'), '{"mine":1}');
  await w.KoboDebugMode.enter(); w = page(real); const L = w.localStorage; assert.strictEqual(w.KoboDebugMode.on, true);
  assert.strictEqual(L.getItem('kusoge.hop.save'), J.data['kusoge.hop.save']); assert.strictEqual(L.getItem('kobo.sg'), '{"on":1}'); assert.strictEqual(L.getItem('kobo.age'), 'a');
  L.setItem('kusoge.hop.save', 'dbg'); L.removeItem('kobo.xp'); assert.strictEqual(L.getItem('kobo.xp'), null); assert.ok([...Array(L.length).keys()].every(i => L.key(i) !== 'other' && !/kobodbg/.test(L.key(i))));
  await w.KoboDebugMode.enter(); assert.strictEqual(page(real).localStorage.getItem('kusoge.hop.save'), 'dbg', 'the debug play goes on where it was');
  await w.KoboDebugMode.refill(); assert.strictEqual(page(real).localStorage.getItem('kusoge.hop.save'), J.data['kusoge.hop.save']);
  page(real).localStorage.clear(); w.KoboDebugMode.leave(); w = page(real); assert.strictEqual(w.KoboDebugMode.on, false);
  const left = Object.assign({}, real); delete left['kobo.dbgv']; assert.strictEqual(JSON.stringify(left), before);
});
test('only the owner mark is accepted, and no address is in the shared files', () => {
  const M = page({}).KoboDebugMode; for (const m of ['', null, 'a@example.com', 'someone@gmail.com']) assert.strictEqual(M.isOwner(m), false);
  for (const f of ['common/i18n.js', 'common/cloud.js', 'profile/index.html']) assert.ok(!/[\w.]+@gmail\.com/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f);
});
