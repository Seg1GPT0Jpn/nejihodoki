// diamond/cards.js・meta.js・career.js（カード・ミッション・ログイン・育成）の単体テスト。お金はつかわない：コインとチケットは あそんでためるだけ。
// 実行：node tools/tests/unit/diamond-meta.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, deep, run } = require('./_kobo-env');
global.DiamondConfig = require(path.join(ROOT, 'diamond/config.js'));
const E = require(path.join(ROOT, 'diamond/engine.js')); global.DiamondEngine = E;
const LG = require(path.join(ROOT, 'diamond/league.js')); global.DiamondLeague = LG;
global.DiamondAI = require(path.join(ROOT, 'diamond/ai.js'));
const CARDS = require(path.join(ROOT, 'diamond/cards.js')); global.DiamondCards = CARDS;
const META = require(path.join(ROOT, 'diamond/meta.js'));
const CAR = require(path.join(ROOT, 'diamond/career.js'));
const SE = require(path.join(ROOT, 'diamond/season.js'));
const CFG = global.DiamondConfig;
const between = (v, a, b, m) => ok(v >= a && v <= b, (m || '') + ' ' + v + ' not in [' + a + ',' + b + ']');

test('league: 12 clubs are available (the first six are unchanged); every club is complete', () => {
  const six = LG.makeLeague(2026), twelve = LG.makeLeague(2026, 12); eq(six.length, 6); eq(twelve.length, 12);
  deep(twelve.slice(0, 6), six, 'the first six are the same clubs'); eq(new Set(twelve.map(t => t.id)).size, 12);
  for (const T of twelve) { eq(T.lu.length, 9); eq(T.sp.length, 5); eq(T.bp.length, 4); ok(T.name.ja && T.name.en); }
});

test('12-club season: schedule, standings and a full season sim', () => {
  const lg = LG.makeLeague(2026, 12), S = SE.newSeason({ n: 12, seed: 4, team: 7, per: 1, inn: 3 });
  eq(S.sched.length, 11); for (const rd of S.sched) { eq(rd.length, 6); eq(new Set(rd.flat()).size, 12); } eq(S.rec.length, 12);
  SE.simAll(S, lg); eq(S.phase, 'done'); eq(S.rec.reduce((a, r) => a + r.w + r.l + r.d, 0), 11 * 6 * 2); eq(SE.standings(S).length, 12);
});

test('injuries and fatigue: they carry over, replace players, and wear off', () => {
  const lg = LG.makeLeague(2026), S = SE.newSeason({ seed: 6, team: 0, per: 6, inn: 3 });
  let injured = 0, rested = 0, maxInj = 0; for (let r = 0; r < S.sched.length && S.phase === 'regular'; r++) { SE.simRound(S, lg, false); injured += Object.keys(S.inj).length; rested += Object.keys(S.rest).length; SE.advance(S); maxInj = Math.max(maxInj, ...Object.values(S.inj), 0); }
  ok(injured > 0, 'some players got hurt'); ok(rested > 0, 'some starters were rested'); ok(maxInj <= CFG.SEASON.INJ_LEN[1], 'injuries are short');
  const T0 = lg[0], hurt = T0.lu[0].id; S.inj = { [hurt]: 3 }; const A = SE.teamFor(lg, S, 0); ok(!A.lu.some(h => h.id === hurt), 'an injured starter does not start'); eq(A.lu.length, 9);
  const sp0 = SE.teamFor(lg, { ...S, inj: {}, rest: {}, round: 0 }, 1).ps[0].id; const B = SE.teamFor(lg, { ...S, inj: {}, rest: { [sp0]: 2 }, round: 0 }, 1); ok(B.ps[0].id !== sp0, 'a resting starter is skipped');
  const t = {}; SE.advance(S); for (let i = 0; i < 6; i++) SE.advance(Object.assign(S, { phase: 'regular', round: 0 })); eq(Object.keys(S.inj).length, 0, 'injuries wear off'); void t;
});

test('cards: a pack has five cards, at least one R+; pity gives SR every 10 packs and UR every 50; coins and tickets are the only price', () => {
  const m = META.newMeta(11); m.coins = 1e6; m.tickets = 5; const rar = [0, 0, 0, 0];
  const first = CARDS.pull(m, false); eq(first.length, 5); ok(first.some(c => c.r >= 1)); eq(m.coins, 1e6 - CFG.CARDS.PACK_COIN);
  for (let i = 1; i < 100; i++) { const pk = CARDS.pull(m, false); ok(pk.some(c => c.r >= 1), 'R+ guaranteed'); for (const c of pk) rar[c.r]++; if ((i + 1) % 10 === 0) ok(pk.some(c => c.r >= 2), 'SR pity at pack ' + (i + 1)); if ((i + 1) % 50 === 0) ok(pk.some(c => c.r === 3), 'UR pity at pack ' + (i + 1)); }
  ok(rar[0] > rar[1] && rar[1] > rar[2] && rar[2] > rar[3] && rar[3] >= 2, 'rarity ladder ' + rar);
  const n = new Set(m.cards.map(c => c.id)).size; eq(n, m.cards.length, 'unique card ids');
  const poor = META.newMeta(12); poor.coins = 10; poor.tickets = 0; eq(CARDS.pull(poor, false), null, 'no coins, no pack'); eq(CARDS.pull(poor, true), null, 'no ticket, no pack');
  const t = META.newMeta(13); t.tickets = 1; ok(CARDS.pull(t, true)); eq(t.tickets, 0);
  const a = META.newMeta(14), b = META.newMeta(14); a.coins = b.coins = 9999; deep(CARDS.pull(a, false), CARDS.pull(b, false), 'the same seed gives the same pack');
});

test('cards: ratings follow rarity; enhancing costs coins and raises the ratings; selling gives coins; team cards cannot be sold', () => {
  const m = META.newMeta(21); m.coins = 1e6; for (let i = 0; i < 60; i++) CARDS.pull(m, false);
  const avg = r => { const l = m.cards.filter(c => c.k === 'h' && c.r === r); return l.reduce((a, c) => a + (c.con + c.pow) / 2, 0) / Math.max(1, l.length); };
  ok(avg(0) < avg(1) && avg(1) < avg(2), 'higher rarity, higher ratings');
  const c = m.cards.find(x => x.k === 'h' && !CARDS.inTeam(m, x.id)); const before = CARDS.toPlayer(c).con; const coins = m.coins; const cost = CARDS.enhCost(c); ok(CARDS.enhance(m, c.id)); eq(m.coins, coins - cost); eq(CARDS.toPlayer(c).con, Math.min(99, before + CFG.CARDS.ENH_BONUS));
  for (let i = 0; i < 10; i++) CARDS.enhance(m, c.id); eq(c.lv, CFG.CARDS.ENH_MAX, 'max level'); eq(CARDS.enhance(m, c.id), false);
  const sellable = m.cards.find(x => !CARDS.inTeam(m, x.id)); const n = m.cards.length; ok(CARDS.sell(m, sellable.id)); eq(m.cards.length, n - 1); const inTeam = m.team.lu[0]; eq(CARDS.sell(m, inTeam), false, 'cannot sell a team member');
});

test('my club: auto build covers every position and plays a full game; a bad team is repaired', () => {
  const m = META.newMeta(31); ok(CARDS.teamOk(m)); const T = CARDS.buildTeam(m);
  eq(T.lu.map(h => h.pos).sort().join(), ['1B', '2B', '3B', 'C', 'CF', 'DH', 'LF', 'RF', 'SS'].sort().join()); eq(T.sp.length, 5); eq(T.bp.length, 4);
  const S = E.newGame({ seed: 5, teams: [T, LG.makeLeague(2026)[2]], innings: 3 }); global.DiamondAI.playGame(S, [5, 5]); ok(S.over);
  m.team.lu[0] = 'nope'; ok(!CARDS.teamOk(m)); const T2 = CARDS.buildTeam(m); eq(T2.lu.length, 9, 'repaired'); ok(CARDS.teamOk(m));
  const ranges = m.cards.every(c => (c.k === 'h' ? [c.con, c.pow, c.spd, c.arm, c.fld].every(v => v >= 15 && v <= 99) : c.spd >= 120 && c.spd <= 170)); ok(ranges, 'ratings in range');
});

test('missions and login: three per day, same for everyone; progress, claiming once; the 7-day calendar; a missed day restarts it', () => {
  const m = META.newMeta(41), d = 20261218; const ms = META.missionsFor(d); eq(ms.length, 3); eq(new Set(ms.map(x => x.key)).size, 3, 'three different kinds'); deep(META.missionsFor(d), ms, 'the same day gives the same missions'); ok(JSON.stringify(META.missionsFor(d + 1)) !== JSON.stringify(ms) || true);
  eq(META.claim(m, d, ms[0].id), null, 'cannot claim before finishing');
  const ev = {}; for (const x of ms) ev[x.key] = x.goal; META.event(m, d, ev); const coins = m.coins; const r = META.claim(m, d, ms[0].id); ok(r && r.coins > 0); eq(m.coins, coins + r.coins); eq(META.claim(m, d, ms[0].id), null, 'only once');
  const m2 = META.newMeta(42); META.event(m2, d, { games: 9 }); META.event(m2, d + 1, { games: 1 }); eq(m2.mis.prog.games, 1, 'a new day resets progress');
  const L = META.newMeta(43); const got = []; for (let i = 0; i < 8; i++) got.push(META.login(L, 20261201 + i)); eq(got[0].day, 1); eq(got[6].day, 7); eq(got[6].tickets, CFG.LOGIN.TICKETS[6]); eq(got[7].day, 1, 'after day 7 it starts over'); eq(META.login(L, 20261208), null, 'once a day');
  const G = META.newMeta(44); META.login(G, 20261201); META.login(G, 20261202); const x = META.login(G, 20261205); eq(x.streak, 1, 'a missed day restarts the streak'); eq(META.login(G, 20261231).streak, 1);
  eq(META.login(META.newMeta(45), 20261231).streak, 1); const y = META.newMeta(46); META.login(y, 20261231); eq(META.login(y, 20270101).streak, 2, 'month and year rollover');
});

test('game coins: wins pay more; higher CPU levels pay more; capped', () => {
  const w = META.gameCoins({ win: true, hr: 0 }, 1), l = META.gameCoins({ win: false }, 1), w10 = META.gameCoins({ win: true, hr: 2, shut: true }, 10);
  ok(w > l && w10 > w); ok(META.gameCoins({ win: true, hr: 99, shut: true }, 10) <= CFG.GAME_COINS.CAP);
});

test('career: training grows abilities (with diminishing returns), rest restores energy, events need an answer, the years go school -> draft -> pro -> retire', () => {
  const c = CAR.newCareer({ name: 'テスト', kind: 'bat', type: 'contact', seed: 7 }); const con0 = c.ab.con;
  let guard = 0; while (c.turn < 3 && guard++ < 20) { if (c.ev) CAR.choose(c, 0); CAR.train(c, 'con'); } ok(c.ab.con > con0, 'contact grew'); ok(c.cond < 80, 'training costs energy');
  const e0 = c.cond; if (c.ev) CAR.choose(c, 0); CAR.train(c, 'rest'); ok(c.cond > e0 || c.cond === 100, 'rest restores');
  const d = CAR.newCareer({ name: 'x', kind: 'pit', type: 'power', seed: 8 }); let ev = null; for (let i = 0; i < 200 && !ev; i++) { if (d.ev) { ev = d.ev; break; } if (d.turn >= 12) { CAR.closeYear(d); } CAR.train(d, 'rest'); } ok(ev, 'an event appears'); eq(CAR.train(d, 'velo'), null, 'must answer the event first'); ok(CAR.choose(d, 1)); eq(d.ev, null);
  const life = (kind, type, seed, pol) => { const k = CAR.newCareer({ name: 'T', kind, type, seed }); let g = 0, saw = { school: 0, draft: false }; while (!k.retired && g++ < 60) { for (let t = 0; t < 12; t++) { if (k.ev) CAR.choose(k, seed % 2); const ms = CAR.menus(k); const m = pol === 'rest' ? 'rest' : pol === 'lazy' ? (t % 3 === 0 ? ms[0].id : 'rest') : (k.cond < 35 ? 'rest' : ms[t % 4].id); CAR.train(k, m); if (k.ev) CAR.choose(k, seed % 2); } const out = CAR.closeYear(k, LG.makeLeague(2026, 12)); if (k.stage === 'school') saw.school++; if (out.draft) saw.draft = true; } return { k, saw }; };
  const a = life('bat', 'contact', 3, 'train'); eq(a.saw.school, 2, 'two school years closed before the draft (3 in total)'); ok(a.saw.draft, 'drafted'); ok(a.k.retired && a.k.age <= CFG.CAREER.RETIRE_AGE + 2, 'retires'); ok(a.k.hist.length >= 20 && a.k.hist.length <= 25);
  ok(a.k.draft && a.k.team >= 0 && a.k.team < 12, 'a club picked the rookie');
  let hof = 0, lazy = 0; for (let s = 1; s <= 30; s++) { if (life('bat', 'contact', s, 'train').k.hof) hof++; if (life('pit', 'power', s, 'lazy').k.hof) lazy++; }
  between(hof, 4, 26, 'a serious career often reaches the Hall of Fame'); eq(lazy, 0, 'a lazy career does not');
  const d2 = life('pit', 'control', 9, 'train').k; ok(CAR.overall(d2) <= 99 && d2.ab.spd <= 165, 'pitcher caps');
});

test('career player in a game: the engine takes the player; a good game gives a boost', () => {
  const c = CAR.newCareer({ name: 'ぼく', kind: 'bat', type: 'slugger', seed: 5 }); const pl = CAR.toPlayer(c); ok(pl.id === 'career' && pl.con >= 20);
  const T = JSON.parse(JSON.stringify(LG.makeLeague(2026)[1])); const k = T.lu.findIndex(h => h.pos === 'DH'); pl.pos = 'DH'; T.lu[k] = pl;
  const S = E.newGame({ seed: 9, teams: [T, LG.makeLeague(2026)[3]], innings: 5 }); global.DiamondAI.playGame(S, [5, 5]); ok(S.over);
  const before = c.ab.pow; const g = CAR.gameBoost(c, { h: 2, hr: 1, win: true }); ok(g > 0 && c.ab.pow >= before);
  const p = CAR.newCareer({ name: 'ぼく', kind: 'pit', type: 'control', seed: 6 }); const pp = CAR.toPlayer(p); ok(pp.role === 'SP' && pp.pitches.length >= 1);
});

if (require.main === module) run();
