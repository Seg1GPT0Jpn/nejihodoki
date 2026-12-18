// ダイヤモンドデイズ：育成モード。じぶんだけの新人（オリジナル）を、学校の3年とプロの年月で育てて、引退のあと殿堂入りをめざす。
// 1年＝12ターン。ターンごとに練習メニューをえらぶ（体力と相談）。ときどきイベントが起きる。年の終わりに その年の成績が決まる。
//   newCareer(o) / menus(c) / train(c, id) / choose(c, i) / closeYear(c, league) / overall(c) / toPlayer(c) / gameBoost(c, res) / hof(c)
(function (root) {
  'use strict';
  const CFG = root.DiamondConfig || (typeof require === 'function' ? require('./config.js') : null);
  const Q = CFG.CAREER;
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  function rng(c) { let t = (c.rs = (c.rs + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const TYPES = { // 新人のタイプ（さいしょの得意）
    slugger: { ja: '強打タイプ', en: 'Slugger', d: { con: -2, pow: 8, spd: -4, arm: 2, fld: -2 } }, contact: { ja: '巧打タイプ', en: 'Contact', d: { con: 8, pow: -3, spd: 2, arm: 0, fld: 0 } },
    speed: { ja: '俊足タイプ', en: 'Speedster', d: { con: 2, pow: -4, spd: 9, arm: 0, fld: 3 } }, glove: { ja: '守備タイプ', en: 'Glove', d: { con: -2, pow: -3, spd: 2, arm: 6, fld: 9 } },
    power: { ja: '速球タイプ', en: 'Fireballer', d: { spd: 8, ctl: -6, sta: 0 } }, control: { ja: '制球タイプ', en: 'Control', d: { spd: -4, ctl: 10, sta: 2 } }, stamina: { ja: 'スタミナタイプ', en: 'Workhorse', d: { spd: -2, ctl: 0, sta: 12 } },
  };
  function newCareer(o) {
    const kind = o.kind === 'pit' ? 'pit' : 'bat', t = TYPES[o.type] || TYPES[kind === 'bat' ? 'contact' : 'control'];
    const c = { v: 1, rs: (o.seed | 0) || 1, name: String(o.name || 'ルーキー').slice(0, 8), kind, type: o.type, hand: o.hand === 'L' ? 'L' : 'R', pos: kind === 'pit' ? 'SP' : (o.pos || 'CF'), age: Q.START_AGE, year: 1, turn: 0, stage: 'school', team: -1, cond: 80, injured: 0, ev: null, log: [], hist: [], pts: 0, retired: false, hof: false, awards: 0, draft: null, trained: 0, pot: 1 };
    c.pot = Q.POT[0] + (Q.POT[1] - Q.POT[0]) * rng(c);
    if (kind === 'bat') c.ab = { con: 30 + t.d.con, pow: 28 + t.d.pow, spd: 32 + t.d.spd, arm: 30 + t.d.arm, fld: 30 + t.d.fld };
    else c.ab = { spd: 116 + t.d.spd, ctl: 28 + t.d.ctl, sta: 40 + t.d.sta, pit: [['sl', 1]] };
    return c;
  }
  function menus(c) {
    if (c.kind === 'bat') return [{ id: 'con', ja: 'ミート練習', en: 'Contact drills' }, { id: 'pow', ja: 'パワー練習', en: 'Power training' }, { id: 'spd', ja: '走塁練習', en: 'Speed work' }, { id: 'def', ja: '守備練習', en: 'Fielding drills' }, { id: 'team', ja: 'チーム練習', en: 'Team practice' }, { id: 'rest', ja: '休む', en: 'Rest' }];
    return [{ id: 'velo', ja: '球速トレーニング', en: 'Velocity work' }, { id: 'ctl', ja: 'コントロール練習', en: 'Control drills' }, { id: 'sta', ja: '走りこみ', en: 'Stamina running' }, { id: 'brk', ja: '変化球の練習', en: 'Breaking balls' }, { id: 'team', ja: 'チーム練習', en: 'Team practice' }, { id: 'rest', ja: '休む', en: 'Rest' }];
  }
  const cap = (k) => (k === 'spd' && true ? 165 : 99);
  function overall(c) { const a = c.ab; return Math.round(c.kind === 'bat' ? (a.con * 1.3 + a.pow * 1.1 + a.spd * 0.6 + a.arm * 0.5 + a.fld * 0.7) / 4.2 : cl((a.spd - 100) * 0.55 + a.ctl * 0.3 + a.sta * 0.1 + a.pit.reduce((s, p) => s + p[1], 0) * 1.5, 0, 99)); }
  const ageF = c => (c.age <= 22 ? 1.1 : c.age <= 27 ? 1.0 : c.age <= Q.AGE_DECLINE_FROM ? 0.7 : 0.4);
  function grow(c, key, n) {
    const a = c.ab; if (key === 'spd' && c.kind === 'pit') { a.spd = Math.min(165, a.spd + n * 1.0); return; }
    if (a[key] == null) return; a[key] = Math.min(99, a[key] + n);
  }
  function logt(c, ja, en) { c.log.push({ ja, en, y: c.year, t: c.turn }); if (c.log.length > 60) c.log.shift(); }
  // ターンをすすめる。返り値：{ gain, injured }
  function train(c, id) {
    if (c.retired || c.ev) return null;
    const cond = c.cond, res = { gain: 0, id, injured: false };
    if (c.injured > 0) { c.injured--; c.cond = Math.min(100, c.cond + 15); logt(c, 'ケガの治療に専念した', 'Focused on recovery'); res.rest = true; endTurn(c); return res; }
    if (id === 'rest') { c.cond = Math.min(100, c.cond + Q.COND_REST); res.rest = true; logt(c, '体を休めた', 'Rested'); endTurn(c); return res; }
    const f = (cond >= 50 ? 1 : 0.6) * c.pot * ageF(c) * (0.85 + rng(c) * 0.4);
    const room = k => Math.max(0.25, 1 - (c.ab[k] - (k === 'spd' && c.kind === 'pit' ? 100 : 0)) / (k === 'spd' && c.kind === 'pit' ? 70 : 130));
    const map = { con: ['con'], pow: ['pow'], spd: ['spd'], def: ['fld', 'arm'], velo: ['spd'], ctl: ['ctl'], sta: ['sta'], team: c.kind === 'bat' ? ['con', 'pow', 'spd', 'fld'] : ['ctl', 'sta', 'spd'] }[id] || [];
    const hard = id !== 'team';
    for (const k of map) { const n = Q.GAIN * (hard ? 1 : 0.45) * f * room(k) * (map.length > 1 && hard ? 0.7 : 1); grow(c, k, c.kind === 'pit' && k === 'spd' ? n : Math.round(n * 10) / 10); res.gain += n; }
    if (id === 'brk') { const p = c.ab.pit, r = rng(c); if (p.length < 4 && r < 0.18 * f) { const pool = ['cu', 'ch', 'fk', 'si', 'ct', 'sl'].filter(t => !p.some(x => x[0] === t)); if (pool.length) { p.push([pool[(rng(c) * pool.length) | 0], 1]); logt(c, '新しい変化球をおぼえた！', 'Learned a new pitch!'); res.gain += 2; } } else { const q = p[(rng(c) * p.length) | 0]; if (q && q[1] < 7 && r < 0.5 * f + 0.15) { q[1]++; res.gain += 1.5; } } }
    c.cond = Math.max(0, c.cond - (id === 'team' ? Q.COND_TEAM : Q.COND_COST)); c.trained++;
    if (c.cond < 25 && rng(c) < Q.INJ_P * 3) { c.injured = 2; res.injured = true; logt(c, 'ケガをしてしまった…', 'Got injured...'); }
    logt(c, menus(c).find(m => m.id === id).ja + '（+' + res.gain.toFixed(1) + '）', menus(c).find(m => m.id === id).en + ' (+' + res.gain.toFixed(1) + ')');
    endTurn(c); return res;
  }
  const EVENTS = [
    { id: 'mentor', ja: '先輩がコツを教えてくれる', en: 'A senior offers tips', ch: [{ ja: '教わる（全体にちょっと成長）', en: 'Listen (small all-round gain)', f: c => { for (const k of statKeys(c)) grow(c, k, 1); } }, { ja: 'ひとりで考える（体力かいふく）', en: 'Think alone (recover)', f: c => { c.cond = Math.min(100, c.cond + 20); } }] },
    { id: 'rival', ja: 'ライバルが現れた！', en: 'A rival appears!', ch: [{ ja: '負けない！（成長+2・体力−15）', en: 'Match them (+2, -15 energy)', f: c => { grow(c, mainKey(c), 2); c.cond = Math.max(0, c.cond - 15); } }, { ja: 'じぶんのペース（体力+10）', en: 'Own pace (+10 energy)', f: c => { c.cond = Math.min(100, c.cond + 10); } }] },
    { id: 'slump', ja: 'スランプに入った', en: 'A slump hits', ch: [{ ja: 'しっかり休む（体力+25）', en: 'Rest up (+25 energy)', f: c => { c.cond = Math.min(100, c.cond + 25); } }, { ja: 'ふんばる（+3 か −2）', en: 'Push through (+3 or -2)', f: c => { grow(c, mainKey(c), rng(c) < 0.5 ? 3 : -2); } }] },
    { id: 'clinic', ja: 'コーチの特別レッスン', en: 'A coach gives a clinic', ch: [{ ja: 'いちばん低い能力をきたえる（+3）', en: 'Work on the weakest (+3)', f: c => { const ks = statKeys(c).filter(k => k !== 'spd' || c.kind === 'bat'); ks.sort((a, b) => c.ab[a] - c.ab[b]); grow(c, ks[0], 3); } }, { ja: 'とくいをのばす（+2）', en: 'Sharpen the strength (+2)', f: c => { grow(c, mainKey(c), 2); } }] },
    { id: 'fans', ja: 'ファンからの手紙がとどいた', en: 'A letter from a fan', ch: [{ ja: 'よろこぶ（体力+15）', en: 'Smile (+15 energy)', f: c => { c.cond = Math.min(100, c.cond + 15); } }, { ja: 'やる気にかえる（のびしろ+）', en: 'Get motivated (more potential)', f: c => { c.pot = Math.min(1.4, c.pot + 0.04); } }] },
    { id: 'film', ja: 'ビデオで研究', en: 'Film study', ch: [{ ja: 'フォームをなおす（+2）', en: 'Fix the form (+2)', f: c => { grow(c, c.kind === 'bat' ? 'con' : 'ctl', 2); } }, { ja: 'あいてをしらべる（体力+10）', en: 'Scout (+10 energy)', f: c => { c.cond = Math.min(100, c.cond + 10); } }] },
    { id: 'weights', ja: 'ウエイト合宿', en: 'A weights camp', ch: [{ ja: '参加（パワー・球速+2・体力−20）', en: 'Join (+2 power/velocity, -20 energy)', f: c => { grow(c, c.kind === 'bat' ? 'pow' : 'spd', 2); c.cond = Math.max(0, c.cond - 20); } }, { ja: 'ことわる', en: 'Skip', f: () => {} }] },
    { id: 'scare', ja: 'ひざに ちょっと違和感…', en: 'A twinge in the knee...', ch: [{ ja: '病院へ（2ターン休み）', en: 'See a doctor (2 turns off)', f: c => { c.injured = 2; } }, { ja: 'がまんして練習（10%でケガ）', en: 'Play through (10% injury)', f: c => { if (rng(c) < 0.1) c.injured = 3; } }] },
  ];
  const statKeys = c => (c.kind === 'bat' ? ['con', 'pow', 'spd', 'arm', 'fld'] : ['spd', 'ctl', 'sta']);
  const mainKey = c => { const ks = statKeys(c).filter(k => !(k === 'spd' && c.kind === 'pit')); ks.sort((a, b) => c.ab[b] - c.ab[a]); return ks[0] || (c.kind === 'pit' ? 'ctl' : 'con'); };
  function endTurn(c) {
    c.turn++;
    if (!c.ev && c.turn < Q.TURNS && rng(c) < Q.EVENT_P) { const e = EVENTS[(rng(c) * EVENTS.length) | 0]; c.ev = e.id; }
  }
  function eventOf(c) { return c.ev ? EVENTS.find(e => e.id === c.ev) : null; }
  function choose(c, i) { const e = eventOf(c); if (!e || !e.ch[i]) return false; e.ch[i].f(c); logt(c, e.ja + '：' + e.ch[i].ja, e.en + ': ' + e.ch[i].en); c.ev = null; for (const k of statKeys(c)) c.ab[k] = cl(c.ab[k], k === 'spd' && c.kind === 'pit' ? 100 : 10, k === 'spd' && c.kind === 'pit' ? 165 : 99); return true; }
  // ---- 年の終わり：成績・ドラフト・引退
  function seasonLine(c, level) { // level：まわりの強さ（学校 40・プロ 55くらい）
    const o = overall(c), edge = (o - level) / 30;
    if (c.kind === 'bat') { const avg = cl(0.24 + edge * 0.09 + (rng(c) - 0.5) * 0.04, 0.15, 0.42), hr = Math.max(0, Math.round((c.ab.pow - 20) / 5 * (0.8 + edge * 0.5) * (0.6 + rng(c) * 0.8))); return { avg: Math.round(avg * 1000) / 1000, hr, sb: Math.max(0, Math.round((c.ab.spd - 35) / 6 * (0.5 + rng(c)))), rbi: Math.round(hr * 3 + avg * 120) }; }
    const era = cl(4.2 - edge * 2.2 + (rng(c) - 0.5) * 0.8, 0.8, 8), w = Math.max(0, Math.round(8 + edge * 8 + (rng(c) - 0.5) * 5)), k = Math.max(0, Math.round((c.ab.spd - 100) * 3.5 * (0.7 + 0.5 * rng(c)) * (0.6 + edge * 0.4 + 0.4)));
    return { era: Math.round(era * 100) / 100, w, k };
  }
  function pointsOf(c, line, level) { const edge = (overall(c) - level); const v = 1.5 + edge * 0.22 + (c.kind === 'bat' ? line.hr * 0.12 + (line.avg - 0.25) * 25 : line.w * 0.18 + (4 - line.era) * 0.7); return Math.max(0, Math.round(c.kind === 'bat' ? v : v * 0.6)); }
  function closeYear(c, league) {
    if (c.retired) return null;
    const school = c.stage === 'school', level = school ? 38 : 52 + (c.team >= 0 && league && league[c.team] ? (league[c.team].rating - 50) * 0.4 : 0);
    // 年齢による変化（30才から おとろえる）
    if (c.age >= Q.AGE_DECLINE_FROM) for (const k of statKeys(c)) { const phys = k === 'spd' || k === 'fld' || k === 'sta'; grow(c, k, c.kind === 'pit' && k === 'spd' ? -(0.8 + (c.age - 29) * 0.3) : -(phys ? 1 + (c.age - 29) * 0.4 : 0.4 + (c.age - 29) * 0.15)); }
    const line = seasonLine(c, level), pts = pointsOf(c, line, level); c.pts += pts;
    const award = (c.kind === 'bat' ? (line.avg >= 0.33 || line.hr >= 35) : (line.era <= 2.0 || line.k >= 200)) && !school; if (award) c.awards++;
    const rec = { y: c.year, age: c.age, stage: c.stage, team: c.team, ovr: overall(c), line, pts, award };
    c.hist.push(rec); logt(c, c.age + '才のシーズン終了', 'Season over (age ' + c.age + ')');
    const out = { rec, draft: null, retired: false };
    c.turn = 0; c.year++; c.age++; c.cond = Math.min(100, c.cond + 30); c.injured = 0; c.ev = null;
    if (school && c.age - Q.START_AGE >= Q.SCHOOL_YEARS) { // ドラフト：能力がたかいほど上位指名（チームは あいてを えらべない）
      const o = overall(c), nteams = league ? league.length : 6, r = rng(c); const tier = o >= 62 ? 1 : o >= 52 ? 2 : o >= 44 ? 3 : 0;
      if (tier === 0) { c.stage = 'pro'; c.team = Math.floor(r * nteams); c.draft = { round: 0, team: c.team }; } else { c.stage = 'pro'; c.team = Math.floor(r * nteams); c.draft = { round: tier, team: c.team }; }
      c.pts += tier ? (4 - tier) * 6 : 0; out.draft = c.draft; logt(c, 'ドラフト' + (tier ? tier + '位' : '育成') + 'で入団', 'Drafted' + (tier ? ' (round ' + tier + ')' : ' as a developmental player'));
    }
    if (!school && (c.age > Q.RETIRE_AGE || (c.age >= 33 && overall(c) < 42))) { c.retired = true; c.hof = c.pts >= Q.HOF_PTS; out.retired = true; logt(c, '引退' + (c.hof ? '・殿堂入り！' : ''), 'Retired' + (c.hof ? ' - Hall of Fame!' : '')); }
    return out;
  }
  function hof(c) { return { pts: c.pts, need: Q.HOF_PTS, in: !!c.hof, awards: c.awards }; }
  // エンジンで使う選手（試合に出せる）
  function toPlayer(c) {
    const a = c.ab;
    if (c.kind === 'bat') { const h = { id: 'career', name: { ja: c.name, en: c.name }, pos: c.pos, hand: c.hand, con: Math.round(cl(a.con, 20, 99)), pow: Math.round(cl(a.pow, 15, 99)), spd: Math.round(cl(a.spd, 20, 99)), arm: Math.round(cl(a.arm, 20, 99)), fld: Math.round(cl(a.fld, 20, 99)), traj: 1 }; h.traj = h.pow >= 78 ? 4 : h.pow >= 62 ? 3 : h.pow >= 45 ? 2 : 1; return h; }
    return { id: 'career', name: { ja: c.name, en: c.name }, role: 'SP', hand: c.hand, spd: Math.round(a.spd), ctl: Math.round(cl(a.ctl, 25, 99)), sta: Math.round(cl(a.sta, 30, 99)), fld: 50, arm: 55, pitches: a.pit.map(p => [p[0], p[1]]) };
  }
  // 育成選手で試合に出たごほうび（ヒット・ホームラン・三振で、すこし成長）
  function gameBoost(c, sm) {
    const n = c.kind === 'bat' ? Math.min(3, (sm.h || 0) + (sm.hr || 0)) : Math.min(3, Math.floor((sm.k || 0) / 3) + (sm.win ? 1 : 0)); let g = 0;
    if (n > 0) { grow(c, mainKey(c), n * 0.5 * c.pot); g = n * 0.5; }
    c.cond = Math.max(0, c.cond - 8); return g;
  }
  const API = { TYPES, newCareer, menus, train, eventOf, choose, closeYear, overall, toPlayer, gameBoost, hof, statKeys, EVENTS };
  root.DiamondCareer = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
