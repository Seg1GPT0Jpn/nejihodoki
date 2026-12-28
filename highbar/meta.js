// あけぞらバー：あそんで ためるもの（コイン・きせかえ・ミッション・ログイン）。お金・広告はなし。純粋なデータ処理（DOM なし）。
// 保存は kusoge.highbar.meta（この端末だけ。同期しない）。
(function (root) {
  'use strict';
  const CFG = (typeof require === 'function' && typeof module !== 'undefined' && !root.HighbarConfig) ? require('./config.js') : root.HighbarConfig;
  // きせかえ（ふく・のこすあと・鉄棒）。cost 0 はさいしょから持っている。col は art.js が使う色
  const COS = {
    outfit: [
      { id: 'sun', ja: 'あさやけ', en: 'Sunrise', cost: 0, c: ['#ff8a4c', '#ffd27a'] },
      { id: 'sky', ja: 'そらいろ', en: 'Sky', cost: 60, c: ['#3fa0ff', '#a6e1ff'] },
      { id: 'mint', ja: 'ミント', en: 'Mint', cost: 90, c: ['#25c9a0', '#b4ffe6'] },
      { id: 'rose', ja: 'ローズ', en: 'Rose', cost: 120, c: ['#ff5f8f', '#ffc2d8'] },
      { id: 'violet', ja: 'ゆうぐれ', en: 'Dusk', cost: 160, c: ['#8f6bff', '#d9c9ff'] },
      { id: 'night', ja: 'よぞら', en: 'Night', cost: 220, c: ['#2b3a67', '#7e92d8'] },
      { id: 'gold', ja: 'こがね', en: 'Gold', cost: 400, c: ['#e0a416', '#fff0a0'] },
      { id: 'rainbow', ja: 'にじ', en: 'Rainbow', cost: 800, c: ['#ff5f6d', '#ffd36e'], rainbow: true },
    ],
    trail: [
      { id: 'white', ja: 'しろ', en: 'White', cost: 0, c: '#ffffff' },
      { id: 'cyan', ja: 'みずいろ', en: 'Cyan', cost: 50, c: '#6fe8ff' },
      { id: 'pink', ja: 'ももいろ', en: 'Pink', cost: 80, c: '#ff9bd0' },
      { id: 'lime', ja: 'わかくさ', en: 'Lime', cost: 100, c: '#b8ff6a' },
      { id: 'gold', ja: 'こがね', en: 'Gold', cost: 200, c: '#ffd34d' },
      { id: 'rainbow', ja: 'にじ', en: 'Rainbow', cost: 500, c: '#ffffff', rainbow: true },
    ],
    bar: [
      { id: 'steel', ja: 'はがね', en: 'Steel', cost: 0, c: ['#e9eef5', '#8a96a8'] },
      { id: 'copper', ja: 'あかがね', en: 'Copper', cost: 100, c: ['#ffc58e', '#b0602a'] },
      { id: 'neon', ja: 'ネオン', en: 'Neon', cost: 220, c: ['#9bfffa', '#14b8c8'] },
      { id: 'pearl', ja: 'しんじゅ', en: 'Pearl', cost: 350, c: ['#fff6fb', '#d7b6e8'] },
    ],
    place: [                                                            // 会場（絵は venues.js。id は 同じ）
      { id: 'dawn', ja: '夜明けの浮き島', en: 'Dawn isles', cost: 0, c: '#ff9f8a' },
      { id: 'park', ja: 'こうえん', en: 'Park', cost: 80, c: '#6fcf6a' },
      { id: 'arena', ja: 'たいいくかん', en: 'Arena', cost: 120, c: '#3d57c9' },
      { id: 'sea', ja: 'すなはま', en: 'Beach', cost: 150, c: '#37c2c6' },
      { id: 'matsuri', ja: 'なつまつり', en: 'Summer festival', cost: 260, c: '#d8405a' },
      { id: 'moon', ja: '月のひろば', en: 'Moon plaza', cost: 360, c: '#9aa4cc' },
    ],
  };
  // ミッションのひな形：key は 1回ぶんの記録（summary）の項目
  const TPL = [
    { id: 'giants', key: 'giants', n: [3, 5, 8], ja: n => '大車輪を合わせて ' + n + ' 回', en: n => 'Do ' + n + ' giant swings', coins: [20, 30, 45] },
    { id: 'catches', key: 'catches', n: [1, 2, 3], ja: n => 'はなして つかみなおしを ' + n + ' 回', en: n => 'Regrasp ' + n + ' times after a release', coins: [25, 40, 60] },
    { id: 'sticks', key: 'sticks', n: [1, 2, 3], ja: n => '着地をぴたりと決める ' + n + ' 回', en: n => 'Stick ' + n + ' landings', coins: [25, 45, 70] },
    { id: 'score', key: 'best', n: [8000, 14000, 20000], ja: n => '1回の演技で ' + n + ' 点', en: n => 'Score ' + n + ' in one routine', coins: [30, 55, 90] },
    { id: 'practice', key: 'practice', n: [3, 5, 8], ja: n => 'れんしゅうで技を ' + n + ' 回 成功', en: n => 'Succeed ' + n + ' drills', coins: [20, 30, 45] },
    { id: 'flips', key: 'flips', n: [2, 4, 7], ja: n => '宙返りを合わせて ' + n + ' 回', en: n => 'Do ' + n + ' flips in total', coins: [20, 35, 55] },
    { id: 'chains', key: 'chains', n: [1, 2, 3], ja: n => 'つなぎ（れんぞく技）を ' + n + ' 回', en: n => 'Connect ' + n + ' tricks in a chain', coins: [30, 50, 75] },
    { id: 'runs', key: 'runs', n: [1, 2, 3], ja: n => '演技を ' + n + ' 回おえる', en: n => 'Finish ' + n + ' routines', coins: [15, 25, 40] },
  ];
  const dayNum = d => { const y = Math.floor(d / 10000), m = Math.floor(d / 100) % 100, dd = d % 100; return Math.floor(Date.UTC(y, m - 1, dd) / 86400000); };
  function newMeta(seed) {
    return { v: 1, seed: seed || 1, coins: 0, earned: 0, own: { outfit: ['sun'], trail: ['white'], bar: ['steel'], place: ['dawn'] }, eq: { outfit: 'sun', trail: 'white', bar: 'steel', place: 'dawn' }, free: { g: 1, soft: 1, st: 'hang' }, login: { last: 0, streak: 0, day: 0 }, mis: { day: 0, prog: {}, got: {} }, routine: [] };
  }
  // じゆう練習の せってい：重力（倍）・棒の しなり（倍）・始めかた
  const FREE = { g: [1, 0.6, 0.3, 1.4], soft: [0, 1, 2, 3], st: ['hang', 'swing', 'top'] };
  const item = (kind, id) => (COS[kind] || []).find(x => x.id === id) || null;
  function fix(m) {
    const base = newMeta(1);
    m = m && typeof m === 'object' ? m : base;
    m.v = 1; m.coins = Math.max(0, Math.floor(+m.coins || 0)); m.earned = Math.max(0, Math.floor(+m.earned || 0));
    m.own = m.own || {}; m.eq = m.eq || {};
    for (const k of Object.keys(COS)) {
      m.own[k] = Array.isArray(m.own[k]) ? m.own[k].filter(id => item(k, id)) : [];
      if (!m.own[k].length) m.own[k] = [COS[k][0].id];
      if (!item(k, m.eq[k]) || m.own[k].indexOf(m.eq[k]) < 0) m.eq[k] = m.own[k][0];
    }
    m.login = m.login || { last: 0, streak: 0, day: 0 }; m.mis = m.mis || { day: 0, prog: {}, got: {} }; if (!Array.isArray(m.routine)) m.routine = [];
    const fr = m.free && typeof m.free === 'object' ? m.free : {}, pick = (v, l, d) => (l.indexOf(v) >= 0 ? v : d); m.free = { g: pick(+fr.g, FREE.g, 1), soft: pick(+fr.soft, FREE.soft, 1), st: pick(fr.st, FREE.st, 'hang') };
    return m;
  }
  function login(m, day) {
    const dn = dayNum(day), last = m.login.last ? dayNum(m.login.last) : 0;
    if (m.login.last === day) return null;
    m.login.streak = last && dn - last === 1 ? m.login.streak + 1 : 1; m.login.last = day; m.login.day = ((m.login.streak - 1) % 7) + 1;
    const coins = 20 + m.login.day * 5 + (m.login.day === 7 ? 40 : 0);
    m.coins += coins; m.earned += coins;
    return { coins, streak: m.login.streak, day: m.login.day };
  }
  // きょうの3つ（日付で決まる）
  function missions(m, day) {
    const out = [], dn = dayNum(day);
    for (let i = 0; i < 3; i++) {
      const t = TPL[(dn * 3 + i * 5 + (m.seed % 7)) % TPL.length], k = (dn + i) % 3;
      if (out.some(x => x.id === t.id)) { const alt = TPL[(TPL.indexOf(t) + 1) % TPL.length]; out.push({ id: alt.id, key: alt.key, n: alt.n[k], coins: alt.coins[k], ja: alt.ja(alt.n[k]), en: alt.en(alt.n[k]) }); continue; }
      out.push({ id: t.id, key: t.key, n: t.n[k], coins: t.coins[k], ja: t.ja(t.n[k]), en: t.en(t.n[k]) });
    }
    return out;
  }
  function rollDay(m, day) { if (m.mis.day !== day) m.mis = { day, prog: {}, got: {} }; }
  // 1回ぶんの記録を足す。summary のキーは TPL の key。best は最大、あとは足し算
  function record(m, day, sum) {
    rollDay(m, day);
    for (const k of Object.keys(sum || {})) { const v = +sum[k] || 0; if (k === 'best') m.mis.prog[k] = Math.max(m.mis.prog[k] || 0, v); else m.mis.prog[k] = (m.mis.prog[k] || 0) + v; }
  }
  const done = (m, ms) => (m.mis.prog[ms.key] || 0) >= ms.n;
  function claim(m, day, id) {
    rollDay(m, day); const ms = missions(m, day).find(x => x.id === id);
    if (!ms || m.mis.got[id] || !done(m, ms)) return 0;
    m.mis.got[id] = 1; m.coins += ms.coins; m.earned += ms.coins; return ms.coins;
  }
  // 演技のごほうび（コイン）。点数・着地・つなぎ
  function coinsFor(res, o) {
    if (!res || !res.total) return 0;
    let c = Math.floor(res.total / 1000) + (o && o.stick ? 4 : 0) + (o && o.chains ? 2 * o.chains : 0);
    return Math.min(60, c);
  }
  function buy(m, kind, id) {
    const it = item(kind, id); if (!it || m.own[kind].indexOf(id) >= 0 || m.coins < it.cost) return false;
    m.coins -= it.cost; m.own[kind].push(id); m.eq[kind] = id; return true;
  }
  function equip(m, kind, id) { if (m.own[kind] && m.own[kind].indexOf(id) >= 0) { m.eq[kind] = id; return true; } return false; }
  const API = { COS, TPL, newMeta, fix, login, missions, record, claim, done, coinsFor, buy, equip, item, dayNum };
  root.HighbarMeta = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
