// ふじさわ散歩：手帳の きまり（スタンプ・お願い・点・ごほうび）。画面も 3D も 知らない（試験 tools/tests/unit/fujisawa-walk.test.js）
(function (root) {
  'use strict';
  // k: go=そこへ行く / shot=その近くで写真 / ride=その電車に乗る（ln 路線・ty 種別）/ bike=自転車で m メートル。 tm=[何時から, 何時まで]
  const go = (p, x) => Object.assign({ k: 'go', p }, x), shot = (p, x) => Object.assign({ k: 'shot', p }, x), ride = x => Object.assign({ k: 'ride' }, x), bike = m => ({ k: 'bike', m });
  const REQ = [
    ['r1', '🧢', 'はじめての散歩', '片瀬江ノ島駅の駅舎は、竜宮城のかたちです。まずは見に行ってみましょう。', [go('片瀬江ノ島駅（竜宮城）')], 5],
    ['r2', '🚲', '自転車の受け取り', '自転車を用意しました。400メートル、乗りごこちをためしてください。', [bike(400)], 5],
    ['r3', '📷', '島を一枚', '江の島のてっぺんに立つ、シーキャンドルを写真にとってきてください。', [shot('江の島シーキャンドル')], 6],
    ['r4', '🐟', '港の朝', '朝の腰越漁港が好きなんです。9時より前に、行ってみてくれませんか。', [go('腰越漁港', { tm: [4, 9] })], 6],
    ['r5', '🌇', '夕日の約束', '鵠沼海岸の夕方を、写真でとどけてほしいです。', [shot('鵠沼海岸', { tm: [16, 19] })], 7],
    ['r6', '🚃', '海が見える電車', '江ノ電に乗って、鎌倉高校前駅まで行ってください。', [ride({ ln: 'eno' }), go('鎌倉高校前')], 7],
    ['r7', '🛕', 'お寺めぐり', '龍口寺と遊行寺を、続けておまいりしたいのです。', [go('龍口寺'), go('遊行寺（清浄光寺）')], 7],
    ['r8', '🔔', '鐘の音をさがして', '江の島の奥にある「龍恋の鐘」まで、歩いて行ってみてください。', [go('龍恋の鐘')], 7],
    ['r9', '🌊', '岩屋のむこう', '稚児ヶ淵で海を写真にとって、そのまま江の島岩屋へ。', [shot('稚児ヶ淵'), go('江の島岩屋')], 8],
    ['r10', '🚝', 'ぶらさがる電車', '湘南モノレールに乗って、大船駅まで行ってください。', [ride({ ln: 'mono' }), go('大船')], 8],
    ['r11', '🌐', '球のある建物', '湘南台文化センターには、大きな球があります。写真をお願いします。', [shot('湘南台文化センター')], 6],
    ['r12', '🏯', '城あとの木かげ', '大庭城址公園で、ひと休みしてきてください。', [go('大庭城址公園')], 6],
    ['r13', '💨', '急いで、いちばん速く', '快速急行に乗って、湘南台駅でおりてください。', [ride({ ty: '快速急行' }), go('湘南台')], 8],
    ['r14', '🚄', 'あこがれの特急', 'ロマンスカーに一度乗ってみたかったんです。かわりに乗ってきてください。', [ride({ ty: 'ロマンスカー' })], 8],
    ['r15', '🌙', '夜のあかり', '夜のシーキャンドルを、写真にとってきてください。', [shot('江の島シーキャンドル', { tm: [18, 28] })], 8],
    ['r16', '🛍️', '辻堂でお買いもの', '辻堂駅でおりて、テラスモール湘南までお使いをお願いします。', [go('辻堂'), go('テラスモール湘南')], 6],
    ['r17', '⛵', 'ヨットの写真', '江の島ヨットハーバーで一枚。帆の見える所がいいです。', [shot('江の島ヨットハーバー')], 7],
    ['r18', '🏠', 'これからの町', 'Fujisawa SST を、自転車で見て回りたい気分です。まず町へ、それから500メートル。', [go('Fujisawa SST'), bike(500)], 8],
    ['r19', '🎓', '大学のある丘', '慶應義塾大学 SFC まで行って、門のあたりの写真をお願いします。', [shot('慶應義塾大学 SFC')], 7],
    ['r20', '🚇', '地下から地下へ', 'ブルーラインに乗って、戸塚駅まで行ってください。', [ride({ ln: 'blu' }), go('戸塚')], 8],
    ['r21', '🌳', '川ぞいの風', '引地川親水公園まで行って、自転車で800メートル走りましょう。', [go('引地川親水公園'), bike(800)], 8],
    ['r22', '👀', '大きな観音さま', '大船観音を、写真にとってきてください。', [shot('大船観音（鎌倉市）')], 7],
    ['r23', '🏙️', '横浜まで', '相鉄線に乗って、横浜駅まで。町のけしきが変わっていきます。', [ride({ ln: 'sot' }), go('横浜')], 9],
    ['r24', '🌅', '湘南の一日', '朝の辻堂海岸、夕方の片瀬西浜。一日のはじまりと終わりを、写真に残してください。', [shot('辻堂海岸', { tm: [4, 10] }), shot('片瀬西浜', { tm: [16, 19] })], 12]
  ].map(a => ({ id: a[0], ic: a[1], n: a[2], tx: a[3], st: a[4], pt: a[5] }));
  const RANK = [[0, 'はじめての散歩'], [20, 'ご近所さん'], [50, '寄り道の名人'], [90, '沿線の旅人'], [140, '湘南の案内役'], [200, '歩く地図帳'], [270, 'ふじさわ博士']];
  // 服の色：点が たまると 選べる [点, 名まえ, 服, 帽子]
  const WEAR = [[0, '海の青緑', '#1fa39a', '#ff8a3c'], [10, '夕やけ', '#ff7a59', '#ffd166'], [30, '江ノ電の緑', '#2f7d4f', '#f2e3b3'], [60, 'さくら貝', '#f29bb2', '#fff4f6'], [100, '夜の海', '#26386b', '#8fd3ff'], [150, '竜宮の朱', '#c8452f', '#2f8f7a'], [220, '金のかもめ', '#fdfaf0', '#e0b13a']];
  const FAR = 300; // ワープのあと これだけ 歩けば「足で来た」
  const fresh = () => ({ v: 1, s: {}, r: {}, cur: null, way: FAR, dist: 0, bk: 0, tr: 0, ph: 0, fit: 0 });
  function load(o) { const b = fresh(); if (!o || typeof o !== 'object') return b; for (const k in b) if (typeof o[k] === typeof b[k] || (k === 'cur' && o[k])) b[k] = o[k]; for (const k of ['x', 'z', 'clock']) if (Number.isFinite(o[k])) b[k] = o[k]; if (!b.s || Array.isArray(b.s)) b.s = {}; if (!b.r || Array.isArray(b.r)) b.r = {}; const c = b.cur, q = c && REQ.find(a => a.id === c.id); if (!q || !(c.i >= 0 && c.i < q.st.length)) b.cur = null; else c.m = +c.m || 0; return b; }
  const points = d => { let n = 0; for (const k in d.s) n += d.s[k] === 2 ? 3 : 1; for (const q of REQ) if (d.r[q.id]) n += q.pt; return n; };
  const rank = n => RANK.filter(a => n >= a[0]).pop(), next = n => RANK.find(a => n < a[0]) || null;
  // スタンプ：2＝足や電車で来た（金）、1＝ワープで来た。あとから 金に できる。返す値：0 なし・1 はじめて・2 金に なった
  function stamp(d, id) { const v = d.way >= FAR ? 2 : 1, o = d.s[id] || 0; if (v <= o) return 0; d.s[id] = v; return o ? 2 : 1; }
  const warp = d => { d.way = 0; }, walk = (d, m, on) => { if (!(m > 0) || m > 60) return; d.way = Math.min(FAR, d.way + m); d.dist += m; if (on) d.bk += m; };
  const inTime = (s, h) => !s.tm || (h >= s.tm[0] && h < s.tm[1]) || (h + 24 >= s.tm[0] && h + 24 < s.tm[1]);
  const step = d => { const q = d.cur && REQ.find(a => a.id === d.cur.id); return q ? q.st[d.cur.i] : null; };
  const take = (d, id) => { if (!REQ.some(a => a.id === id)) return false; d.cur = { id, i: 0, m: 0 }; return true; };
  // できごとを 知らせる：{ k:'go'|'shot', at:[近くの場所], h } / { k:'ride', ln, ty } / { k:'bike', m }。返す値：null・'step'・'done'
  function tell(d, e) {
    const s = step(d); if (!s || s.k !== e.k) return null;
    if (s.k === 'bike') { d.cur.m += e.m; if (d.cur.m < s.m) return null; }
    else if (s.k === 'ride') { if ((s.ln && s.ln !== e.ln) || (s.ty && s.ty !== e.ty)) return null; }
    else if (!e.at.includes(s.p) || !inTime(s, e.h)) return null;
    const q = REQ.find(a => a.id === d.cur.id); if (++d.cur.i < q.st.length) { d.cur.m = 0; return 'step'; }
    d.cur = null; const first = !d.r[q.id]; d.r[q.id] = 1; return first ? 'done' : 'again';
  }
  const open = d => REQ.filter(q => !d.r[q.id]);
  root.FujiWalk = { REQ, RANK, WEAR, FAR, fresh, load, points, rank, next, stamp, warp, walk, inTime, step, take, tell, open };
  if (typeof module !== 'undefined') module.exports = root.FujiWalk;
})(typeof window !== 'undefined' ? window : globalThis);
