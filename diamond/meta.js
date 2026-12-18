// ダイヤモンドデイズ：コイン・チケット・毎日のミッション・ログインカレンダー（ぜんぶ あそんで ためるだけ。お金も広告もなし）。
//   newMeta(seed) / dayKey→日数 / login(meta, dateKey) / missionsFor(dateKey) / event(meta, dateKey, ev) / claim(meta, dateKey, id) / gameCoins(summary, lvl)
(function (root) {
  'use strict';
  const CFG = root.DiamondConfig || (typeof require === 'function' ? require('./config.js') : null);
  const CARDS = root.DiamondCards || (typeof require === 'function' ? require('./cards.js') : null);
  const days = k => { const y = Math.floor(k / 10000), m = Math.floor(k / 100) % 100, d = k % 100; return Math.floor(Date.UTC(y, m - 1, d) / 86400000); };
  function newMeta(seed) {
    const d = CARDS.starterDeck(seed || 1);
    const m = { v: 1, seed: seed || 1, coins: CFG.CARDS.START_COINS, tickets: CFG.CARDS.START_TICKETS, packs: 0, serial: d.serial, cards: d.cards, team: null, login: { last: 0, streak: 0, day: 0 }, mis: { day: 0, prog: {}, got: {} }, earned: 0 };
    CARDS.autoBuild(m); return m;
  }
  // ミッション：1日3つ（日づけで きまる）。ごほうびは コイン・チケット。
  const POOL = [
    { id: 'play3', key: 'games', goal: 3, coins: 150, tickets: 0, ja: '試合を3回あそぶ', en: 'Play 3 games' },
    { id: 'play1', key: 'games', goal: 1, coins: 60, tickets: 0, ja: '試合を1回あそぶ', en: 'Play a game' },
    { id: 'win1', key: 'wins', goal: 1, coins: 120, tickets: 0, ja: 'CPUに1回勝つ', en: 'Beat the CPU once' },
    { id: 'win3', key: 'wins', goal: 3, coins: 300, tickets: 1, ja: 'CPUに3回勝つ', en: 'Beat the CPU 3 times' },
    { id: 'hr2', key: 'hr', goal: 2, coins: 120, tickets: 0, ja: 'ホームランを2本打つ', en: 'Hit 2 home runs' },
    { id: 'hr5', key: 'hr', goal: 5, coins: 260, tickets: 1, ja: 'ホームランを5本打つ', en: 'Hit 5 home runs' },
    { id: 'k5', key: 'ks', goal: 5, coins: 120, tickets: 0, ja: '三振を5つうばう', en: 'Strike out 5 batters' },
    { id: 'k12', key: 'ks', goal: 12, coins: 260, tickets: 1, ja: '三振を12こうばう', en: 'Strike out 12 batters' },
    { id: 'hit6', key: 'hits', goal: 6, coins: 120, tickets: 0, ja: 'ヒットを6本打つ', en: 'Get 6 hits' },
    { id: 'run5', key: 'runs', goal: 5, coins: 100, tickets: 0, ja: '合わせて5点とる', en: 'Score 5 runs in total' },
    { id: 'steal1', key: 'steals', goal: 1, coins: 100, tickets: 0, ja: '盗塁を1回成功させる', en: 'Steal a base' },
    { id: 'pack1', key: 'packs', goal: 1, coins: 80, tickets: 0, ja: 'パックを1回ひらく', en: 'Open a pack' },
    { id: 'career1', key: 'career', goal: 1, coins: 140, tickets: 0, ja: '育成を3ターンすすめる', en: 'Advance Career 3 turns' },
    { id: 'season1', key: 'sgames', goal: 1, coins: 120, tickets: 0, ja: 'シーズンの試合をあそぶ', en: 'Play a season game' },
  ];
  function missionsFor(dateKey) { // 日づけだけで きまる（だれでも同じ）
    const r = CARDS.rng(dateKey * 31 + 7), idx = POOL.map((_, i) => i), out = [], used = new Set();
    while (out.length < CFG.MISSION.PER_DAY) { const m = POOL[idx.splice((r() * idx.length) | 0, 1)[0]]; if (used.has(m.key)) continue; used.add(m.key); out.push(m); }
    return out;
  }
  function rollDay(meta, dateKey) { if (meta.mis.day !== dateKey) meta.mis = { day: dateKey, prog: {}, got: {} }; }
  function event(meta, dateKey, ev) { rollDay(meta, dateKey); for (const k of Object.keys(ev)) meta.mis.prog[k] = (meta.mis.prog[k] || 0) + (ev[k] | 0); }
  function done(meta, m) { return (meta.mis.prog[m.key] || 0) >= m.goal; }
  function claim(meta, dateKey, id) {
    rollDay(meta, dateKey); const m = missionsFor(dateKey).find(x => x.id === id); if (!m || !done(meta, m) || meta.mis.got[id]) return null;
    meta.mis.got[id] = 1; meta.coins += m.coins; meta.tickets += m.tickets; meta.earned += m.coins; return { coins: m.coins, tickets: m.tickets };
  }
  // ログイン：7日でひとまわり。1日あけると 1日目からやりなおし。
  function login(meta, dateKey) {
    const L = meta.login; if (L.last === dateKey) return null;
    L.streak = (L.last && days(dateKey) - days(L.last) === 1) ? L.streak + 1 : 1; L.last = dateKey; L.day = (L.streak - 1) % 7;
    const coins = CFG.LOGIN.COINS[L.day], tickets = CFG.LOGIN.TICKETS[L.day]; meta.coins += coins; meta.tickets += tickets; meta.earned += coins;
    return { day: L.day + 1, streak: L.streak, coins, tickets };
  }
  function gameCoins(sm, lvl) {
    const G = CFG.GAME_COINS; let c = sm.win ? G.WIN : sm.draw ? G.DRAW : G.LOSS; c += (sm.hr || 0) * G.HR + (sm.shut ? G.SHUT : 0);
    return Math.min(G.CAP, Math.round(c * (1 + (lvl || 1) * G.LVL_K)));
  }
  const API = { newMeta, missionsFor, event, claim, done, login, gameCoins, days, POOL };
  root.DiamondMeta = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
