// ことばの 小さな AI（端末の 中だけで 動く・文は どこにも 送らない）。ことばを 48この 数の 向きで あらわし、意味の 近さを はかる。
// データ：common/kotoba.bin・kotoba.json（chiVe 1.3 mc90・Works Applications・Apache License 2.0 から 作った。tools/kotoba/build.py）
//   KoboWords.load('../common/') → Promise(true/false)   KoboWords.ready()   KoboWords.tokens(文)   KoboWords.vec(文) → Float32Array | null   KoboWords.sim(a, b) → -1..1
(function (root) {
  'use strict';
  var D = 0, W = [], ix = null, B = null, byHead = null, job = null;
  var STOP = {}; 'これ それ あれ どれ この その あの どの ここ そこ もの こと ため よう とき ところ あなた わたし みんな だれ なに いつ どこ どう する いる ある なる です ます ない できる いう 言う 思う 事 物 人 時 言葉 ことば 質問 本当 感じ 何 誰 とても すごく よく 少し ちょっと たくさん たぶん やっぱり 例えば たとえば という って ような みたい です か はい いいえ くれる もらう しまう ください 一つ ひとつ 普通 ふつう 自分 使う 方 中 上 下 前 後 名前 聞く 教える 当てはまる'.split(' ').forEach(function (w) { STOP[w] = 1; });
  function init(meta, buf) {
    D = meta.d; W = meta.w.split(' '); B = new Int8Array(buf); ix = new Map(); byHead = new Map();
    W.forEach(function (w, i) { if (!ix.has(w)) ix.set(w, i); var m = /^([一-龠々]+)[ぁ-ん]+$/.exec(w); if (m) { if (!byHead.has(m[1])) byHead.set(m[1], []); byHead.get(m[1]).push(i); } });
    return true;
  }
  function load(base) {
    if (ix) return Promise.resolve(true); if (job) return job; if (!root.fetch) return Promise.resolve(false);
    var ok = function (r) { if (!r.ok) throw new Error('http'); return r; };
    return (job = Promise.all([root.fetch(base + 'kotoba.json').then(ok).then(function (r) { return r.json(); }), root.fetch(base + 'kotoba.bin').then(ok).then(function (r) { return r.arrayBuffer(); })]).then(function (x) { return init(x[0], x[1]); }).catch(function () { job = null; return false; }));
  }
  // 文 → ことばの 番号。ながい ことばから 合わせる。「冷たくて」→ 冷たい、「食べます」→ 食べる の ように、漢字の ことばは おくりがなが かわっても 合わせる
  function tokens(text) {
    var s = String(text || '').normalize('NFKC').replace(/[a-z]/gi, ' '), out = [], i = 0; if (!ix) return out;
    while (i < s.length) {
      var hit = -1, len = 0, c = s[i], kana = /[ぁ-ん]/.test(c);
      for (var l = Math.min(10, s.length - i); l >= (kana ? 3 : 1); l--) { var w = s.substr(i, l), k = ix.get(w); if (k != null && !(/[ァ-ヶー]/.test(c) && /[ァ-ヶー]/.test(s[i + l] || ''))) { hit = k; len = l; break; } }
      var m = /^([一-龠々]+)([ぁ-ん]*)/.exec(s.slice(i, i + 12));
      if (m && len <= m[1].length) for (var h = m[1].length; h > Math.max(0, len - 1); h--) {
        var L = byHead.get(m[1].slice(0, h)); if (!L || h < m[1].length) continue; var best = -1, bl = 0;
        L.forEach(function (q) { var o = W[q].slice(h), n = 0; while (n < o.length && n < m[2].length && o[n] === m[2][n]) n++; var row = n ? 0 : '|かきくけこ|がぎぐげご|さしすせそ|たちつてとっ|なにぬねの|ばびぶべぼ|まみむめもん|らりるれろっ|わいうえおっ|'.split('|').some(function (r) { return r && o.length === 1 && r.indexOf(o[0]) >= 0 && r.indexOf(m[2][0]) >= 0; }) ? 0.5 : 0; if (n + row > bl) { bl = n + row; best = q; } });
        if (best >= 0) { hit = best; len = h + Math.ceil(bl); } break;
      }
      if (hit >= 0) { if (!STOP[W[hit]]) out.push(hit); i += len; } else i++;
    }
    return out;
  }
  function add(v, i, k) { for (var j = 0; j < D; j++) v[j] += B[i * D + j] * k; }
  function unit(v) { var s = 0, j; for (j = 0; j < v.length; j++) s += v[j] * v[j]; if (!s) return null; s = Math.sqrt(s); for (j = 0; j < v.length; j++) v[j] /= s; return v; }
  function vec(text) { var t = typeof text === 'string' ? tokens(text) : text; if (!t.length) return null; var v = new Float32Array(D); t.forEach(function (i) { add(v, i, 1 / Math.sqrt(1 + 3000 / (i + 300))); }); return unit(v); }
  function sim(a, b) { if (!a || !b) return 0; var s = 0; for (var j = 0; j < D; j++) s += a[j] * b[j]; return s; }
  var API = { load: load, init: init, ready: function () { return !!ix; }, tokens: tokens, words: function (t) { return tokens(t).map(function (i) { return W[i]; }); }, vec: vec, sim: sim };
  if (typeof module === 'object' && module.exports) module.exports = API; root.KoboWords = API;
})(typeof self !== 'undefined' ? self : this);
