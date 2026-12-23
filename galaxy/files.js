// ぐるぐる星わたり：セーブデータ（6つ）の 出し入れ。window.GalaxyFiles。画面も localStorage も さわらない（渡された 文字列と 値だけを あつかう。node でも動く）
// データ1 は 前からのキー kusoge.galaxy.save（id = 'one'。形は 変えない：古い版の ページでも そのまま遊べる）。ほかは kusoge.galaxy.files の f に id ごとに入る。形は common/games.js の keys、まぜかたは common/platform.js の mergeSlots。
//
// データ1 を 消す・上書きするとき：前からのキーは のびるだけの まぜかたなので、空にしても 別の端末から もどってきてしまう。だから キーは 消さずに おき、
//   del.one = { t, b: そのときの 進み } を のこして「使っていない」ことにする。そのあと 古い版の ページで b より 先へ 進んだら、それは ほんとうの 新しい 進みなので、もう一度 データとして 出す（消さない）。
(function (root) {
  'use strict';
  const N = 6, ONE = 'one';
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v), num = v => { const n = Number(v); return isFinite(n) ? n : 0; }, clone = v => JSON.parse(JSON.stringify(v));
  const parse = raw => { if (raw == null) return null; try { const o = JSON.parse(raw); return isObj(o) ? o : null; } catch (e) { return null; } };
  const idOk = k => /^[a-z0-9]{3,16}$/.test(k);
  const SHARED = ['sens', 'ac', 'iy', 'ahp', 'anf', 'asl', 'rm', 'lp', 'gl', 'tc']; // 設定は みんな 共通（ふく sk だけ データごと）

  function read(raw) { // こわれていても 落ちない。読めた分だけ つかう
    const o = parse(raw) || {}, r = { v: 1, f: {}, del: {}, top: { pts: 0, cn: 0, cr: 0, stats: {} } };
    if (isObj(o.f)) for (const k in o.f) { const e = o.f[k]; if (!idOk(k) || !isObj(e) || (k !== ONE && !isObj(e.d))) continue; const s = num(e.s) | 0; r.f[k] = { s: s >= 1 && s <= N ? s : 0, mv: num(e.mv) | 0, c: num(e.c), u: num(e.u), pt: Math.max(0, num(e.pt) | 0), ic: typeof e.ic === 'string' && /^[a-z_]{2,12}$/.test(e.ic) ? e.ic : 'pip' }; if (k !== ONE) r.f[k].d = e.d; }
    if (isObj(o.del)) for (const k in o.del) if (idOk(k) && isObj(o.del[k]) && num(o.del[k].t) > 0) r.del[k] = o.del[k];
    if (isObj(o.set)) r.set = o.set;
    if (isObj(o.top)) { for (const k of ['pts', 'cn', 'cr']) r.top[k] = Math.max(0, num(o.top[k])); if (isObj(o.top.stats)) for (const k in o.top.stats) if (num(o.top.stats[k]) > 0) r.top.stats[k] = num(o.top.stats[k]); }
    return r;
  }
  // データ1 が どこまで 進んでいるか（消したときの しるし）と、そこから 先へ 進んだか
  const base = d => ({ sh: clone((d && isObj(d.sh) && d.sh) || {}), lm: clone((d && isObj(d.lm) && d.lm) || {}), n: num(d && isObj(d.stats) && d.stats.clears) });
  function beyond(b, d) {
    if (!isObj(d)) return false; if (!isObj(b)) return true; if (num(isObj(d.stats) && d.stats.clears) > num(b.n)) return true;
    for (const k of ['sh', 'lm']) if (isObj(d[k])) for (const g in d[k]) if ((d[k][g] | 0) & ~((isObj(b[k]) && b[k][g]) | 0)) return true; return false;
  }
  const taken = F => { const h = {}; for (const k in F.f) if (F.f[k].s) h[F.f[k].s] = k; return h; };
  const freeSlot = (F, from) => { const h = taken(F); for (let i = from || 1; i <= N; i++) if (!h[i]) return i; return 0; };
  // 読んだものを「いまの 6つ」に ととのえる：データ1 を 足す・場所の かさなりを 直す・空き待ちを 入れる
  function settle(F, oldRaw, oldT) {
    const old = parse(oldRaw), d1 = F.del[ONE];
    if (!F.f[ONE] && old && (!d1 || beyond(d1.b, old))) F.f[ONE] = { s: 1, mv: d1 ? 1 : 0, c: 0, u: d1 ? Math.max(num(oldT), num(d1.t) + 1) : num(oldT), pt: 0, ic: 'pip' };
    if (F.f[ONE] && !old) delete F.f[ONE]; // 中身が 無い
    const ids = Object.keys(F.f).sort((a, b) => (a === ONE) - (b === ONE) || F.f[b].u - F.f[a].u || (a < b ? -1 : 1)), h = {}, wait = [];
    for (const k of ids) { const s = F.f[k].s; if (s && !h[s]) h[s] = k; else { if (s) F.f[k].mv++; F.f[k].s = 0; wait.push(k); } }
    for (const k of wait) { const s = k === ONE && !h[1] ? 1 : freeSlot(F, 2) || freeSlot(F, 1); if (!s) break; F.f[k].s = s; }
    return F;
  }
  const waiting = F => Object.keys(F.f).filter(k => !F.f[k].s);
  function newId(F, rnd) { for (;;) { let s = 'f'; for (let i = 0; i < 9; i++) s += 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor((rnd || Math.random)() * 36)]; if (!F.f[s] && !F.del[s]) return s; } }
  const stamp = (F, e, now) => Math.max(now, e ? num(e.u) + 1 : 0); // 時計が もどっても、同じデータの 時刻は もどらない

  // さいしょの1つ（まだ 何も ない人の データ1）は 前からのキーに 書く。いちど 消したあとの データ1 は ふつうの id
  function create(F, slot, now, hasOld, rnd) {
    const id = slot === 1 && !hasOld && !F.del[ONE] && !F.f[ONE] ? ONE : newId(F, rnd), e = F.f[id] = { s: slot, mv: 0, c: now, u: now, pt: 0, ic: 'pip' };
    if (id !== ONE) e.d = { v: 1, pts: 0, sn: { a: 0, b: 0 } }; return id;
  }
  function erase(F, id, now, old) { const e = F.f[id]; if (!e) return false; delete F.f[id]; F.del[id] = { t: stamp(F, e, now) }; if (id === ONE) F.del[id].b = base(old); return true; }
  // d = うつす 中身。行き先に あった データは「消した」ことに する。うつした先は 新しい id（べつの データ）
  function copy(F, id, slot, now, d, old, rnd) {
    const e = F.f[id]; if (!e || e.s === slot) return null; const to = taken(F)[slot]; if (to) erase(F, to, now, old); const nid = newId(F, rnd); F.f[nid] = { s: slot, mv: 0, c: now, u: now, pt: e.pt, ic: e.ic, d: clone(d) }; return nid;
  }
  function raise(F, d) { if (!isObj(d)) return F; for (const k of ['pts', 'cn', 'cr']) F.top[k] = Math.max(F.top[k] || 0, num(d[k])); if (isObj(d.stats)) for (const k in d.stats) if (num(d.stats[k]) > (F.top.stats[k] || 0)) F.top.stats[k] = num(d.stats[k]); return F; }
  const shared = s => { const o = {}; for (const k of SHARED) if (s[k] !== undefined) o[k] = s[k]; return o; };
  const sameSet = (a, b) => SHARED.every(k => a[k] === b[k]);
  const GalaxyFiles = { N, ONE, SHARED, parse, read, settle, waiting, taken, freeSlot, create, erase, copy, raise, base, beyond, shared, sameSet, stamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyFiles; else root.GalaxyFiles = GalaxyFiles;
})(typeof window !== 'undefined' ? window : globalThis);
