// 世界線の 称号（最後の 新聞に 3つ、図鑑に のこる）と、条件つきの 新しい 歴史
// 称号：f(q)＝0なら つかない。大きいほど その 歴史の「らしさ」が 強い。1 が「はっきり そう 言える」
(function (root) {
  'use strict';
  const T = [
    ['city', '🌆', '大都市をつくった会社', '1つの町を、史実より150万人以上大きくする', q => q.top / 1500],
    ['moved', '🗺️', '首都圏の重心を動かした会社', '史実では100位より下の町を、50位より上にする', q => q.jump / 50],
    ['west', '⛰️', '多摩の時代', '東京の市と町を、合わせて史実より300万人大きくする', q => q.tama / 3000],
    ['shonan', '🌊', '湘南と三浦の時代', '海ぞいの町を、合わせて史実より200万人大きくする', q => q.sea / 2000],
    ['chiba', '🌉', '海の向こうへ', '千葉の町を、合わせて史実より50万人大きくする', q => q.chiba / 500],
    ['calm', '🌳', '東京をすいた町に', '東京23区の人口を、史実より100万人以上へらす', q => -q.ku / 1000],
    ['erase', '✂️', '歴史を書きかえた会社', '史実の路線を40本以上、生まれなくする', q => q.doom / 40],
    ['keep', '📜', '歴史といっしょに走った会社', '300km以上敷いて、生まれなくなった史実の路線を3本までにする', q => (q.km >= 300 && q.doom <= 3 ? 1.6 : 0)],
    ['slim', '🎯', '少ない線路の名人', '300km以下の線路で、1日に500万人を運ぶ', q => (q.km > 0 && q.km <= 300 ? q.riders / 5000 : 0)],
    ['wide', '🕸️', '線路の海', '1,500km以上の線路を敷く', q => q.km / 1500],
    ['crowd', '🏃', '1日に4,000万人', '1日に4,000万人を運ぶ', q => q.riders / 40000],
    ['thru', '🔀', '乗りかえのいらない首都圏', '直通運転を100組にする', q => q.thr / 100],
    ['fast', '⚡', '急行の王国', '急行の線を1,000kmにする', q => q.exp / 1000],
    ['name', '🌟', '特急の図鑑', '名前のある特急を8本走らせる', q => q.ltd / 8],
    ['auto', '🤖', '未来の運転士', '自動運転の線を700kmにする', q => q.auto / 700],
    ['safe', '🚪', '安心のホーム', 'うちの線の9割にホームドアをつける（300km以上）', q => (q.km >= 300 ? q.door / q.km / .9 : 0)],
    ['cargo', '📦', '荷物を忘れない会社', '10種類の荷物と観光客を、ぜんぶ運ぶ', q => (q.cargo >= 10 ? 1.1 : 0)],
    ['shop', '🏬', '町づくりの会社', '町の事業を250にする', q => q.works / 250],
    ['big', '🗼', '夢をぜんぶ建てた会社', '大事業を18すべて完成させる', q => (q.proj >= 18 ? 1.3 : 0)],
    ['kind', '🕊️', '人のための大事業', 'もうけの出ない大事業を、ぜんぶ完成させる', q => (q.kind ? 1.05 : 0)],
    ['landlord', '🤝', '線路をまとめた会社', '史実の路線を50本買い取る', q => q.hl / 50],
    ['clean', '🏦', '借りない経営', '一度も助けられず、借金0で2026年をむかえる', q => (!q.bad && !q.debt && q.km > 50 ? .85 : 0)],
    ['fall', '🌅', '何度でも立ち上がった会社', '3回以上助けられて、それでも2026年に着く', q => (q.bad >= 3 ? 1.5 : 0)],
    ['small', '🚋', '小さな町の鉄道', '100km以下の線路のまま、2026年をむかえる', q => (q.km > 0 && q.km <= 100 ? 1.4 : 0)],
    ['none', '🍃', '何もしなかった歴史', '1本も線路を敷かずに、2026年をむかえる', q => (q.km === 0 ? 9 : 0)]
  ].map(a => ({ id: a[0], ic: a[1], n: a[2], h: a[3], f: a[4] }));
  const SEA = ['横須賀市', '三浦市', '逗子市', '葉山町', '鎌倉市', '藤沢市', '茅ヶ崎市', '平塚市', '大磯町', '二宮町', '小田原市', '寒川町'];
  function facts(c, W, K, E, C, r) {
    const y = W.y, d = K.tw.map((q, i) => W.pop[i] - E.popAt(K, i, y)), S = f => K.tw.reduce((a, q, i) => a + (f(q) ? d[i] : 0), 0), L = C.own(c, W, y), km = f => L.reduce((a, m) => a + (f(c.L[m.id], m) ? m.km.reduce((p, q) => p + q, 0) : 0), 0);
    const h = K.tw.map((q, i) => E.popAt(K, i, y)), rk = (A, i) => A.reduce((a, v) => a + (v > A[i] ? 1 : 0), 1); let jump = 0; K.tw.forEach((q, i) => { const a = rk(h, i), b = rk(W.pop, i); if (a > 100 && b <= 50) jump = Math.max(jump, a - b); });
    return { top: Math.max(...d), jump, tama: S(q => /^13/.test(q.code) && !/区$/.test(q.n)), sea: S(q => SEA.includes(q.n)), chiba: S(q => /^12/.test(q.code)), ku: S(q => /^13/.test(q.code) && /区$/.test(q.n)), doom: r.doomed.length, km: km(() => 1), riders: r.riders, thr: r.thr, exp: km(l => l.q), ltd: L.filter(m => c.L[m.id].ex).length, auto: km(l => l.au), door: km(l => l.dr), cargo: r.cargo, works: r.works, proj: r.proj, kind: C.PROJ.filter(p => !p.r).every(p => c.pj[p.id] && c.pj[p.id].d), hl: r.hl || 0, bad: c.bad || 0, debt: c.debt > 1 ? 1 : 0, best: d.indexOf(Math.max(...d)) };
  }
  // つく 称号を 強い 順に。1 に とどかない ときも、いちばん 近い ものを 出す（図鑑には 入らない）
  const judge = q => T.map(t => ({ t, v: Math.min(9, t.f(q) || 0) })).filter(a => a.v > 0).sort((a, b) => b.v - a.v).map(a => ({ id: a.t.id, ok: a.v >= 1, v: a.v, t: a.t }));
  // ---- 条件：ok(c,W,K,E,C)＝いま まもれているか、end＝さいごに 見る もの
  const own = (c, W, C) => C.own(c, W, 9999).reduce((a, m) => a + m.km.reduce((p, q) => p + q, 0), 0);
  const R = [
    { id: 'km300', ic: '🎯', n: '線路は300kmまで', h: '敷ける線路は、合わせて300kmまで。どこに敷くかが、すべてです。', cap: 300, st: (c, W, K, E, C) => [own(c, W, C), 300, 'km'], ok: (c, W, K, E, C) => own(c, W, C) <= 300.5 && own(c, W, C) > 0 },
    { id: 'keep', ic: '📜', n: '史実の路線を守る', h: '線路を200km以上敷き、生まれなくなる史実の路線を3本までにして、2026年へ行きます。', st: (c, W, K, E, C) => [C.review(c, W, K).doomed.length, 3, '本'], ok: (c, W, K, E, C) => own(c, W, C) >= 200 && C.review(c, W, K).doomed.length <= 3 },
    { id: 'poor', ic: '👛', n: '株も借金も使わない', h: '運賃と事業でかせいだお金だけで、会社を大きくします。', nofund: 1, st: () => null, ok: c => !c.debt },
    { id: 'plain', ic: '🌾', n: '大事業を建てない', h: '線路と町の事業だけで、首都圏を変えます。', nopj: 1, st: () => null, ok: c => !Object.keys(c.pj || {}).length },
    { id: 'mil', ic: '🌆', n: '小さな町を100万都市に', h: '選んだ町を、2026年までに人口100万人にします。', town: ['小田原市', '厚木市', '平塚市', '秦野市', '青梅市', '木更津市'], st: (c, W, K) => { const i = K.tw.findIndex(q => q.n === c.rt); return i < 0 ? null : [W.pop[i], 1000, '千人']; }, ok: (c, W, K) => { const i = K.tw.findIndex(q => q.n === c.rt); return i >= 0 && W.pop[i] >= 1000; } }
  ];
  const api = { T, R, facts, judge, rule: c => R.find(r => r.id === c.rule), own };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RailTitles = api;
})(typeof self !== 'undefined' ? self : globalThis);
