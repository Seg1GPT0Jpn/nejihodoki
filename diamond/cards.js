// ダイヤモンドデイズ：カード（選手）と、じぶんのチームづくり。ぜんぶオリジナルの選手。お金はつかわず、コインとチケットで あつめる（パックは あそんで ためた分だけ）。
//   starterDeck(seed) / pull(meta, useTicket) / enhance(meta, id) / sell(meta, id) / buildTeam(meta) / autoBuild(meta) / toPlayer(card)
(function (root) {
  'use strict';
  const CFG = root.DiamondConfig || (typeof require === 'function' ? require('./config.js') : null);
  const LG = root.DiamondLeague || (typeof require === 'function' ? require('./league.js') : null);
  const RN = ['N', 'R', 'SR', 'UR'];
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  function rng(seed) { let s = seed | 0; return () => { let t = (s = (s + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const range = (r, [a, b]) => Math.round(a + (b - a) * r());
  const NAMES_S = ['青柳', '朝倉', '市川', '岩崎', '内山', '遠藤', '大塚', '加賀', '川村', '神谷', '工藤', '小池', '斎藤', '佐久間', '白石', '関根', '多田', '土屋', '手塚', '永井', '丹羽', '野村', '羽田', '東', '古川', '星野', '堀内', '三浦', '武藤', '安田', '矢野', '山岸', '横山', '渡部'];
  const NAMES_E = ['Aoyagi', 'Asakura', 'Ichikawa', 'Iwasaki', 'Uchiyama', 'Endo', 'Otsuka', 'Kaga', 'Kawamura', 'Kamiya', 'Kudo', 'Koike', 'Saito', 'Sakuma', 'Shiraishi', 'Sekine', 'Tada', 'Tsuchiya', 'Tezuka', 'Nagai', 'Niwa', 'Nomura', 'Haneda', 'Azuma', 'Furukawa', 'Hoshino', 'Horiuchi', 'Miura', 'Muto', 'Yasuda', 'Yano', 'Yamagishi', 'Yokoyama', 'Watabe'];
  const NAMES_G = [['光希', 'Koki'], ['大樹', 'Daiki'], ['悠斗', 'Yuto'], ['陽太', 'Yota'], ['蒼', 'Ao'], ['樹', 'Itsuki'], ['隼', 'Jun'], ['稜', 'Ryo'], ['柊', 'Shu'], ['晴', 'Haru'], ['旭', 'Asahi'], ['雄大', 'Yudai'], ['彰', 'Akira'], ['新', 'Arata'], ['海', 'Kai'], ['廉', 'Ren'], ['怜', 'Rei'], ['和真', 'Kazuma'], ['颯太', 'Sota'], ['直樹', 'Naoki']];
  const POSS = ['C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'DH'];
  function genName(r) { const i = (r() * NAMES_S.length) | 0, g = NAMES_G[(r() * NAMES_G.length) | 0]; return { ja: NAMES_S[i] + ' ' + g[0], en: g[1] + ' ' + NAMES_E[i] }; }
  function genCard(r, rar, kind, pos, id) {
    const C = CFG.CARDS, c = { id, k: kind, r: rar, name: genName(r), hand: r() < 0.28 ? 'L' : 'R', lv: 0 };
    if (kind === 'h') {
      c.pos = pos || POSS[(r() * POSS.length) | 0]; const w = C.HIT[rar], b = () => range(r, w);
      const bias = { C: [0, 0, -4, 6, 4], '1B': [0, 8, -6, 0, -2], '2B': [4, -4, 4, 0, 4], '3B': [0, 6, -2, 4, 0], SS: [2, -4, 4, 2, 8], LF: [2, 4, 0, 0, 0], CF: [0, -2, 8, 2, 6], RF: [0, 4, 0, 6, 0], DH: [4, 10, -8, -6, -8] }[c.pos];
      c.con = cl(b() + bias[0], 20, 99); c.pow = cl(b() + bias[1], 15, 99); c.spd = cl(b() + bias[2], 20, 99); c.arm = cl(b() + bias[3], 20, 99); c.fld = cl(b() + bias[4], 20, 99);
    } else {
      c.pos = kind === 'p' ? (pos || 'SP') : pos; c.role = c.pos; const sp = c.role === 'SP';
      c.spd = range(r, C.PIT_SPD[rar]) + (sp ? -2 : 2); c.ctl = range(r, C.PIT_CTL[rar]); c.sta = sp ? range(r, C.PIT_STA[rar]) : cl(range(r, C.PIT_STA[rar]) - 30, 18, 55);
      const pool = ['sl', 'cu', 'ch', 'fk', 'si', 'ct'], n = (sp ? 2 : 1) + (rar >= 1 ? 1 : 0) + (rar >= 3 ? 1 : 0); c.pitches = [];
      for (let i = 0; i < n; i++) { const t = pool.splice((r() * pool.length) | 0, 1)[0]; c.pitches.push([t, cl(1 + rar * 1.5 + Math.round(r() * 2), 1, 7)]); }
    }
    return c;
  }
  const overall = c => (c.k === 'h' ? (c.con * 1.3 + c.pow * 1.1 + c.spd * 0.6 + c.arm * 0.5 + c.fld * 0.7) / 4.2 : (c.spd - 100) * 1.1 + c.ctl * 0.6 + c.sta * 0.3 + c.pitches.reduce((a, p) => a + p[1] * 3, 0) / 2);
  function bonus(c) { return c.lv * CFG.CARDS.ENH_BONUS; }
  function toPlayer(c) { // エンジンで使う選手のかたち（強化ぶんを足す）
    const b = bonus(c);
    if (c.k === 'h') { const h = { id: c.id, name: c.name, pos: c.pos, hand: c.hand, con: cl(c.con + b, 20, 99), pow: cl(c.pow + b, 15, 99), spd: cl(c.spd + b, 20, 99), arm: cl(c.arm + b, 20, 99), fld: cl(c.fld + b, 20, 99), traj: 1 }; h.traj = h.pow >= 78 ? 4 : h.pow >= 62 ? 3 : h.pow >= 45 ? 2 : 1; return h; }
    return { id: c.id, name: c.name, role: c.role, hand: c.hand, spd: c.spd + c.lv, ctl: cl(c.ctl + b, 25, 99), sta: cl(c.sta + b, 18, 99), fld: 50, arm: 55, pitches: c.pitches.map(p => [p[0], p[1]]) };
  }
  function starterDeck(seed) {
    const r = rng(seed || 1), out = []; let n = 0; const id = () => 'c' + (++n);
    for (const pos of POSS) out.push(genCard(r, r() < 0.25 ? 1 : 0, 'h', pos, id()));
    for (const pos of ['C', 'SS', 'CF']) out.push(genCard(r, 0, 'h', pos, id()));
    for (let i = 0; i < 5; i++) out.push(genCard(r, i === 0 ? 1 : 0, 'p', 'SP', id()));
    for (let i = 0; i < 4; i++) out.push(genCard(r, 0, 'p', 'RP', id()));
    return { cards: out, serial: n };
  }
  // パック1つ：5まい。さいごの1まいは R いじょうが かくじつ。10パックに1回 SR、50パックに1回 UR。
  function pull(meta, useTicket) {
    const C = CFG.CARDS;
    if (useTicket) { if (meta.tickets < C.PACK_TICKET) return null; meta.tickets -= C.PACK_TICKET; } else { if (meta.coins < C.PACK_COIN) return null; meta.coins -= C.PACK_COIN; }
    meta.packs++; const r = rng(meta.seed * 7919 + meta.packs * 104729), out = [];
    for (let i = 0; i < C.PACK_SIZE; i++) {
      let rar = 0, u = r(), a = 0; for (let k = 0; k < 4; k++) { a += C.RATE[k]; if (u < a) { rar = k; break; } }
      if (i === C.PACK_SIZE - 1) rar = Math.max(rar, 1);
      out.push(rar);
    }
    if (meta.packs % C.PITY_UR === 0) out[C.PACK_SIZE - 1] = 3; else if (meta.packs % C.PITY_SR === 0) out[C.PACK_SIZE - 1] = Math.max(out[C.PACK_SIZE - 1], 2);
    // 打者 62%、投手 38%（投手は先発 60%・リリーフ 40%）
    const res = [];
    for (const rar of out) { const isH = r() < 0.62; const c = isH ? genCard(r, rar, 'h', null, 'c' + (++meta.serial)) : genCard(r, rar, 'p', r() < 0.6 ? 'SP' : 'RP', 'c' + (++meta.serial)); meta.cards.push(c); res.push(c); }
    return res;
  }
  function enhance(meta, id) { const c = meta.cards.find(x => x.id === id), C = CFG.CARDS; if (!c || c.lv >= C.ENH_MAX) return false; const cost = C.ENH_COST * (c.lv + 1) * (c.r + 1); if (meta.coins < cost) return false; meta.coins -= cost; c.lv++; return cost; }
  const enhCost = c => CFG.CARDS.ENH_COST * (c.lv + 1) * (c.r + 1);
  function inTeam(meta, id) { const t = meta.team; return [].concat(t.lu, t.bn, t.sp, t.bp).includes(id); }
  function sell(meta, id) { const k = meta.cards.findIndex(x => x.id === id); if (k < 0 || inTeam(meta, id)) return false; const c = meta.cards[k]; meta.cards.splice(k, 1); meta.coins += CFG.CARDS.SELL[c.r] + c.lv * 40; return true; }
  // おまかせ編成：ポジションごとに いちばん強い人。足りないポジションは あまった人で うめる。
  function autoBuild(meta) {
    const hs = meta.cards.filter(c => c.k === 'h').sort((a, b) => overall(b) - overall(a)), ps = meta.cards.filter(c => c.k === 'p').sort((a, b) => overall(b) - overall(a));
    const lu = [], used = new Set();
    for (const pos of POSS) { const c = hs.find(x => x.pos === pos && !used.has(x.id)); if (c) { lu.push(c.id); used.add(c.id); } else lu.push(null); }
    for (let i = 0; i < lu.length; i++) if (!lu[i]) { const c = hs.find(x => !used.has(x.id)); if (c) { lu[i] = c.id; used.add(c.id); } }
    const bn = hs.filter(x => !used.has(x.id)).slice(0, 3).map(x => x.id);
    const sps = ps.filter(x => x.role === 'SP'), rps = ps.filter(x => x.role === 'RP'), su = new Set();
    const sp = sps.slice(0, 5).map(x => (su.add(x.id), x.id)); for (const x of rps.concat(ps)) { if (sp.length >= 5) break; if (!su.has(x.id)) { sp.push(x.id); su.add(x.id); } }
    const bp = rps.filter(x => !su.has(x.id)).slice(0, 4).map(x => x.id); for (const x of ps) { if (bp.length >= 4) break; if (!su.has(x.id) && !bp.includes(x.id)) bp.push(x.id); }
    meta.team = { lu: lu.filter(Boolean), bn, sp, bp }; return meta.team;
  }
  function teamOk(meta) { const t = meta.team; return !!t && t.lu.length === 9 && t.sp.length === 5 && t.bp.length === 4 && t.bn.length >= 1 && new Set([].concat(t.lu, t.bn, t.sp, t.bp)).size === t.lu.length + t.bn.length + t.sp.length + t.bp.length && [].concat(t.lu, t.bn, t.sp, t.bp).every(id => meta.cards.some(c => c.id === id)); }
  function buildTeam(meta) {
    if (!teamOk(meta)) autoBuild(meta);
    const t = meta.team, by = id => meta.cards.find(c => c.id === id);
    const lu = t.lu.map(id => toPlayer(by(id))), bench = t.bn.map(id => toPlayer(by(id)));
    // ポジションが かさなったら、あいているポジションへ（DH を さいごに）
    const seen = new Set(); for (const h of lu) { if (seen.has(h.pos)) { const free = POSS.find(p => !lu.some(x => x.pos === p) && !seen.has(p)); h.pos = free || 'DH'; } seen.add(h.pos); }
    return { id: 'my', idx: 99, name: { ja: 'マイチーム', en: 'My Club' }, short: { ja: 'マイチーム', en: 'My Club' }, abbr: 'MY', col: '#ffd34d', col2: '#4a3200', lu, bench, sp: t.sp.map(id => toPlayer(by(id))), bp: t.bp.map(id => toPlayer(by(id))), rating: 55 };
  }
  const API = { RN, genCard, overall, toPlayer, starterDeck, pull, enhance, enhCost, sell, autoBuild, buildTeam, teamOk, inTeam, rng, POSS };
  root.DiamondCards = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
