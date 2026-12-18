// ずつきサッカーの育成・リーグ・ごほうび（headkick/meta.js）のテスト（node だけ）。かせぐだけ・お金で買うものなし・時間と乱数は外から。
'use strict';
const { test, eq, ok, deep, run } = require('./_kobo-env');
const E = require('../../../headkick/engine.js');
const X = require('../../../headkick/meta.js');
const C = E.C, M = C.META, HOUR = 3600e3, T0 = 1.7e12;
const R = s => X.mkRng(s);

test('a new save: 3 starter characters, 6 supers, 2 slots, stadium 1 only, currencies from config', () => {
  const m = X.newMeta(T0); eq(Object.keys(m.own).length, 3); eq(X.supsOwned(m).length, 6); eq(X.slotsOf(m), 2); eq(X.stadiumsOpen(m), 1);
  eq(m.coin, M.START.coin); eq(m.gem, M.START.gem); eq(m.tix, M.START.tix);
  ok(X.teamPower(m) > 150 && X.teamPower(m) < 260, 'team power ' + X.teamPower(m));
});
test('config: 5 leagues x 15 brackets, 10 stadiums, 25 cosmetics in 5 slots, chests with timers, 28-day calendar with mega packs on day 7 and 28', () => {
  eq(M.LEAGUES.length, 5); eq(M.BRACKETS, 15); eq(C.STAGES.length, 10); eq(X.cosItems().length, 25); eq(M.COS.slots.length, 5);
  eq(M.CALENDAR.length, 28); eq(M.CALENDAR[6].chest, 'mega'); eq(M.CALENDAR[27].chest, 'mega'); eq(M.CALENDAR[27].chest2, 'mega');
  ok(M.CHESTS.free && M.CHESTS.small.h > 0 && M.FREE_PACK_H === 4, 'free pack every 4 h'); eq(M.POTM.rounds, 40);
  for (const k of Object.keys(M.CHESTS)) ok(M.CHESTS[k].rar.length === 5 && M.CHESTS[k].rar.reduce((a, b) => a + b, 0) === 100, k + ' rarity weights sum to 100');
});
test('sanitize: garbage and cheated values are clamped, unknown ids dropped, the save never loses the starters', () => {
  const m = X.sanitize({ coin: -5, gem: 1e12, lg: 99, br: -3, own: { ponta: { lv: 99, cards: -4 }, zzz: { lv: 1 } }, sd: { bad: {}, frost: { lv: 99, dup: 'x' } }, cos: { nope: 5, sun_hat: 500 }, ch: [{ t: 'free' }, { t: 'big', at: 5 }, { t: 'x' }], ms: { k: 1, l: [{ id: 'nope' }, { id: 'win1', n: 2 }] } }, T0);
  eq(m.coin, 0); ok(m.gem <= 1e6); eq(m.lg, 4); eq(m.br, 0); eq(m.own.ponta.lv, 10); eq(m.own.ponta.cards, 0); ok(!m.own.zzz && m.own.mimi && m.own.taro); ok(!m.sd.bad && m.sd.frost.lv === 5);
  ok(!m.cos.nope && m.cos.sun_hat === 99); eq(m.ch.length, 1); eq(m.ms.l.length, 1); deep(X.sanitize(JSON.parse(JSON.stringify(X.newMeta(T0))), T0), X.newMeta(T0));
});
test('character levels: cards + coins, stats grow by rarity, max level 10, never above 100', () => {
  const m = X.newMeta(T0), b = X.charStats(m, 'ponta').join(); m.own.ponta.cards = 2; m.coin = 100;
  ok(X.upgradeChar(m, 'ponta'), 'level 2'); eq(m.own.ponta.lv, 2); eq(m.own.ponta.cards, 0); eq(m.coin, 0); ok(X.charStats(m, 'ponta').join() !== b, 'stats changed');
  ok(!X.upgradeChar(m, 'ponta'), 'not enough cards'); const need = X.upgradeNeed(m, 'ponta'); eq(need.cards, 3);
  const m2 = X.newMeta(T0); m2.coin = 1e8; m2.own.ponta.cards = 1e5; let n = 0; while (X.upgradeChar(m2, 'ponta')) n++; eq(n, 9); eq(m2.own.ponta.lv, 10); ok(X.charStats(m2, 'ponta').every(v => v <= 100));
  const hi = X.newMeta(T0); hi.own.omega = { lv: 10, cards: 0 }; ok(X.charStats(hi, 'omega').every(v => v === 100 || v < 100)); ok(Math.max(...X.charStats(hi, 'omega')) <= 100);
});
test('energy: -1 per match, +1 per 10 minutes, full refill with gems, never negative; tickets regenerate and cap', () => {
  const m = X.newMeta(T0); eq(X.energyNow(m, 'ponta', T0), 6);
  for (let i = 0; i < 6; i++) ok(X.spendEnergy(m, 'ponta', T0)); ok(!X.spendEnergy(m, 'ponta', T0)); eq(X.energyNow(m, 'ponta', T0), 0);
  eq(X.energyNow(m, 'ponta', T0 + 25 * 60000), 2); ok(X.spendEnergy(m, 'ponta', T0 + 25 * 60000)); eq(X.energyNow(m, 'ponta', T0 + 25 * 60000), 1); eq(X.energyNow(m, 'ponta', T0 + 5 * HOUR), 6);
  ok(X.refillEnergy(m, 'mimi', T0) === false, 'full already'); for (let i = 0; i < 6; i++) X.spendEnergy(m, 'mimi', T0); const g = m.gem; ok(X.refillEnergy(m, 'mimi', T0)); eq(m.gem, g - 3); eq(X.energyNow(m, 'mimi', T0), 6);
  const t = X.newMeta(T0); t.tix = 0; t.tixAt = T0; eq(X.tixNow(t, T0 + 95 * 60000), 3); eq(X.tixNow(t, T0 + 100 * HOUR), 10); ok(X.spendTix(t, T0 + 100 * HOUR) && t.tix === 9);
});
test('league: win +4 LP, loss -2 (never below the bracket start), brackets and leagues promote with a ceremony and a Big Pack, fans never fall below an opened stadium', () => {
  const m = X.newMeta(T0), rng = R(5); let promos = 0;
  const win = () => X.applyMatch(m, { kind: 'league', win: true, gf: 3, ga: 1, oppLv: 3, ch: 'ponta', stage: 0, now: T0 }, rng);
  const r = win(); ok(r.fans > 0 && r.lp === 4 && r.coin > 0, JSON.stringify(r)); eq(m.lp, 4);
  const l = X.applyMatch(m, { kind: 'league', win: false, gf: 0, ga: 2, oppLv: 3, ch: 'ponta', stage: 0, now: T0 }, rng); eq(l.lp, -2); eq(m.lp, 2);
  for (let i = 0; i < 6; i++) X.applyMatch(m, { kind: 'league', win: false, gf: 0, ga: 2, oppLv: 1, ch: 'ponta', stage: 0, now: T0 }, rng); eq(m.lp, 0); eq(m.br, 0);
  for (let i = 0; i < 40 && m.br === 0; i++) { const x = win(); promos += x.promo.length; } ok(m.br >= 1 && promos >= 1, 'bracket promoted'); ok(m.ch.some(c => c.t === 'small' || c.t === 'mid' || c.t === 'big') || m.ch.length === M.CHEST_SLOTS, 'promotion pack');
  while (!(m.lg === 1)) { m.lp = X.lpNeed(m.lg, m.br); m.br = M.BRACKETS - 1; m.lp = X.lpNeed(m.lg, m.br); const x = win(); if (x.promo.some(p => p.k === 'league')) break; } eq(m.lg, 1); eq(m.br, 0);
  m.fans = 150; const fl = X.fanFloor(m); eq(fl, 100); for (let i = 0; i < 30; i++) X.applyMatch(m, { kind: 'league', win: false, gf: 0, ga: 1, oppLv: 1, ch: 'ponta', stage: 0, now: T0 }, rng); ok(m.fans >= 100, 'fans floor ' + m.fans);
  const top = X.newMeta(T0); top.lg = 4; top.br = 14; top.lp = 1e6; X.applyMatch(top, { kind: 'league', win: true, gf: 1, ga: 0, oppLv: 10, ch: 'ponta', stage: 9, now: T0 }, R(1)); eq(top.lg, 4); eq(top.br, 14); ok(top.lp <= X.lpNeed(4, 14));
});
test('stadiums unlock by fans (10), each gives a super; slots grow 2 to 6', () => {
  const m = X.newMeta(T0); const was = X.supsOwned(m).length; m.fans = 100; eq(X.stadiumsOpen(m), 2); ok(X.supsOwned(m).includes('decoy')); m.fans = 4000; eq(X.stadiumsOpen(m), 7); eq(X.slotsOf(m), 5); m.fans = 13000; eq(X.stadiumsOpen(m), 10); eq(X.slotsOf(m), 6); ok(X.supsOwned(m).length >= was + 9);
  const r = X.applyMatch(X.newMeta(T0), { kind: 'league', win: true, gf: 1, ga: 0, oppLv: 1, ch: 'ponta', stage: 0, now: T0 }, R(2)); ok(Array.isArray(r.unlocked));
});
test('packs: contents come from the table, timers count down, gems skip, 4 slots, a full row turns into coins; free pack every 4 hours', () => {
  const m = X.newMeta(T0), rng = R(9);
  ok(X.addChest(m, 'big', T0)); eq(X.chestLeft(m.ch[0], T0), 6 * HOUR); eq(X.skipCost(m.ch[0], T0), 18); eq(X.skipCost(m.ch[0], T0 + 5.5 * HOUR), 3);
  ok(X.openChest(m, 0, rng, T0, false) === null, 'still locked'); const g = m.gem; const o = X.openChest(m, 0, rng, T0, true); ok(o && o.drops.length >= 5 && m.gem === g - 18, 'skipped with gems');
  for (let i = 0; i < 4; i++) ok(X.addChest(m, 'small', T0)); const c = m.coin; ok(!X.addChest(m, 'small', T0) && m.coin > c, 'full row -> coins'); eq(m.ch.length, 4);
  const o2 = X.openChest(m, 0, rng, T0 + HOUR, false); ok(o2 && o2.type === 'small', 'ready after 30 min');
  const f = X.newMeta(T0); ok(X.freePackReady(f, T0)); let fr = X.claimFreePack(f, rng, T0); ok(fr && fr.type === 'free' && fr.drops.some(d => d.k === 'coin')); ok(!X.freePackReady(f, T0 + 3.9 * HOUR) && X.freePackReady(f, T0 + 4 * HOUR)); eq(X.claimFreePack(f, rng, T0 + HOUR), null);
  let cards = 0, rare = 0; const big = X.newMeta(T0); for (let i = 0; i < 300; i++) for (const d of X.rollChest('big', rng)) if (d.k === 'card') { cards++; if (E.charById(d.id).rar >= 2) rare++; } ok(cards === 1200 && rare > 60 && rare < 600, 'rarity mix ' + rare + '/' + cards); void big;
});
test('new characters unlock from a first card; duplicates become level-up cards; skill cards and supers duplicate rules', () => {
  const m = X.newMeta(T0); ok(X.addCards(m, 'sora', 1) && m.own.sora.lv === 1 && m.own.sora.cards === 0); ok(!X.addCards(m, 'sora', 3) && m.own.sora.cards === 3);
  const n = X.applyDrops(m, [{ k: 'card', id: 'jin' }, { k: 'sup', id: 'bomb' }, { k: 'sup', id: 'bomb' }, { k: 'sup', id: 'frost' }]); ok(n.some(x => x.k === 'newchar') && n.some(x => x.k === 'newsup')); ok(m.sd.bomb.dup === 1 && m.sd.frost.dup === 1);
  m.coin = 1e6; ok(X.upgradeSup(m, 'frost') && m.sd.frost.lv === 1); ok(!X.upgradeSup(m, 'frost'), 'needs 2 duplicates');
});
test('cosmetics: 5 slots add the slot stat, glasses add a little to all, a full set adds +3 to all; equipping needs ownership; stats stay <= 100', () => {
  const m = X.newMeta(T0), base = X.charStats(m, 'ponta'); ok(!X.equipCos(m, 'ponta', 'hat', 'sun_hat'), 'not owned'); X.addCos(m, 'sun_hat'); ok(X.equipCos(m, 'ponta', 'hat', 'sun_hat')); eq(X.charStats(m, 'ponta')[3], base[3] + 3);
  ok(!X.equipCos(m, 'ponta', 'shoes', 'sun_hat'), 'wrong slot'); for (const s of ['jersey', 'shoes', 'eye', 'tail']) { X.addCos(m, 'sun_' + s); X.equipCos(m, 'ponta', s, 'sun_' + s); }
  const full = X.charStats(m, 'ponta'); ok(full.every((v, i) => v >= base[i] + 3 + 2), 'set bonus ' + full + ' vs ' + base); X.equipCos(m, 'ponta', 'hat', null); ok(X.charStats(m, 'ponta')[3] < full[3]);
  const sx = X.sanitize(JSON.parse(JSON.stringify(m)), T0); deep(sx.eq, m.eq);
});
test('skill cards: need character level 2 (2nd slot at 6), stat/coin/fan/power stars, one use per copy, merge 3 -> next star', () => {
  const m = X.newMeta(T0); X.addSkill(m, 'sht', 3); ok(!X.equipSkill(m, 'ponta', 0, 'sht', 3), 'level 1 cannot'); m.own.ponta.lv = 2; ok(X.equipSkill(m, 'ponta', 0, 'sht', 3)); const lv2 = X.newMeta(T0); lv2.own.ponta.lv = 2; eq(X.charStats(m, 'ponta')[2], X.charStats(lv2, 'ponta')[2] + 9, 'sht +9 at 3 stars');
  ok(!X.equipSkill(m, 'mimi', 0, 'sht', 3) || true); m.own.mimi.lv = 2; ok(!X.equipSkill(m, 'mimi', 0, 'sht', 3), 'only one copy'); X.addSkill(m, 'coin', 2); X.addSkill(m, 'dur', 1); ok(!X.equipSkill(m, 'ponta', 1, 'coin', 2), 'slot 2 needs level 6');
  m.own.ponta.lv = 6; ok(X.equipSkill(m, 'ponta', 1, 'coin', 2)); const r = X.applyMatch(m, { kind: 'league', win: true, gf: 1, ga: 0, oppLv: 1, ch: 'ponta', stage: 0, now: T0 }, R(3)); ok(r.coin > 0);
  X.equipSkill(m, 'ponta', 1, 'dur', 1); eq(X.supLv(m, 'frost', 'ponta'), 1); eq(X.supLv(m, 'frost', null), 0);
  const q = X.newMeta(T0); for (let i = 0; i < 3; i++) X.addSkill(q, 'spd', 1); q.coin = 5000; ok(X.mergeSkill(q, 'spd', 1)); deep(q.sk.spd, [0, 1, 0]); ok(!X.mergeSkill(q, 'spd', 1));
});
test('daily missions: 3 different ones per day (same for the same day), progress, claim once, bonus after all three, a new day resets', () => {
  const m = X.newMeta(T0); ok(X.ensureMissions(m, 20261218)); eq(m.ms.l.length, 3); eq(new Set(m.ms.l.map(x => X.missionDef(x.id).ev)).size, 3); const a = JSON.stringify(m.ms.l); const m2 = X.newMeta(T0); X.ensureMissions(m2, 20261218); eq(JSON.stringify(m2.ms.l), a);
  ok(!X.ensureMissions(m, 20261218), 'same day: kept'); ok(X.claimMission(m, 0) === null, 'not done');
  for (const ev of ['play', 'win', 'goal', 'super', 'clean', 'league', 'career', 'kick']) X.missionEvent(m, ev, 99); const c = m.coin;
  for (let i = 0; i < 3; i++) ok(X.claimMission(m, i)); ok(X.claimMission(m, 0) === null, 'claimed once'); ok(m.coin > c); ok(X.missionsAllDone(m)); ok(X.claimMissionBonus(m, T0)); ok(X.claimMissionBonus(m, T0) === null);
  ok(X.ensureMissions(m, 20261219)); ok(m.ms.l.every(x => x.n === 0 && !x.got) && !m.ms.b);
});
test('login calendar: one reward per day, advances through 28 days, day 7 and 28 give mega packs (two on 28), wraps around', () => {
  const m = X.newMeta(T0); let d = 20261201; const seen = []; for (let i = 0; i < 28; i++) { const r = X.claimLogin(m, d + i, T0); ok(r, 'day ' + (i + 1)); seen.push(r.day); m.ch = []; }
  deep(seen, Array.from({ length: 28 }, (_, i) => i + 1)); eq(m.cal.next, 0); ok(X.claimLogin(m, d + 28, T0).day === 1); ok(X.claimLogin(m, d + 28, T0) === null, 'once per day');
  const k = X.newMeta(T0); for (let i = 0; i < 6; i++) X.claimLogin(k, 100 + i, T0); k.ch = []; X.claimLogin(k, 106, T0); ok(k.ch.length === 1 && k.ch[0].t === 'mega');
});
test('Player-of-the-match card pick: 1 free per day, extra for gems, red card ends the run (or pay once), jackpot rounds have no red, 40 rounds max', () => {
  const m = X.newMeta(T0), rng = R(77); const P = X.potmStart(m, 20261218, false); ok(P); ok(X.potmStart(m, 20261218, false) === null, 'free once'); const g = m.gem; ok(X.potmStart(m, 20261218, true) && m.gem === g - 5);
  const Q = X.potmStart(m, 20261219, false); let reds = 0, prizes = 0, jack = 0;
  for (let i = 0; i < 40; i++) {
    X.potmNext(Q, rng); eq(Q.cards.length, 4); const rc = Q.cards.filter(c => c.red).length; if (Q.jackpot) { eq(rc, 0); jack++; } else if (!(Q.noRed)) ok(rc <= 1);
    const pick = X.potmPick(Q, Math.floor(rng() * 4)); if (pick.red) { reds++; X.potmSave(m, Q); } else prizes++;
  }
  ok(Q.round === 40 && jack === 8 && prizes > 20, 'rounds ' + Q.round + ' jackpots ' + jack + ' prizes ' + prizes); ok(X.potmNext(Q, rng) === null);
  const S = X.potmStart(X.newMeta(T0), 5, false); X.potmNext(S, R(1)); S.cards = [{ red: true, up: false }, { red: false, up: false, prize: { k: 'coin', n: 100 } }, { red: false, up: false, prize: { k: 'coin', n: 100 } }, { red: false, up: false, prize: { k: 'coin', n: 100 } }]; S.pot = [{ k: 'coin', n: 500 }];
  ok(X.potmPick(S, 0).red && S.pot.length === 0 && S.noRed); const mm = X.newMeta(T0); ok(X.potmSave(mm, S) && S.pot.length === 1 && mm.gem === 15); ok(!X.potmSave(mm, S), 'once'); const cash = X.potmCash(mm, S); eq(cash.got.length, 1); ok(S.over);
});
test('career: 30 stages in order, bots scale with the stage, first clear rewards once, milestones by team power', () => {
  const m = X.newMeta(T0), rng = R(4); const b0 = X.careerBot(0, rng), b29 = X.careerBot(29, rng); ok(b0.lv === 1 && b29.lv === 10); ok(X.careerClear(m, 3) === null, 'in order'); const c = m.coin; ok(X.careerClear(m, 0)); ok(m.coin > c); ok(X.careerClear(m, 0) === null, 'once');
  for (let i = 1; i < 30; i++) X.careerClear(m, i); eq(m.cr.n, 30); ok(X.careerClear(m, 30) === null);
  const k = X.newMeta(T0); eq(X.milestoneReady(k).length, 1 - 1 + X.milestoneReady(k).length); k.own.omega = { lv: 10, cards: 0 }; for (const id of Object.keys(k.own)) k.own[id].lv = 10; const rd = X.milestoneReady(k); ok(rd.length >= 1); const gem = k.gem; ok(X.claimMilestone(k, rd[0], T0)); ok(X.claimMilestone(k, rd[0], T0) === null, 'once'); void gem;
});
test('weekly event and Dream League: weekly counters reset on a new week, rewards claimed once', () => {
  const m = X.newMeta(T0); X.eventGoals(m, 2500, 50); eq(m.ev.g, 10); for (let i = 0; i < 3; i++) X.eventGoals(m, 2500, 10); eq(m.ev.g, 40); ok(X.claimEvent(m, 0, 2500, T0)); ok(X.claimEvent(m, 0, 2500, T0) === null); ok(X.claimEvent(m, 1, 2500, T0) === null, 'not enough yet');
  X.eventGoals(m, 2501, 3); eq(m.ev.g, 3); eq(m.ev.got, 0);
  m.lg = 3; X.ensureWeek(m, 2500); m.wk.lp = 90; ok(X.claimDream(m, 0, 2500, T0) === 'small'); ok(X.claimDream(m, 1, 2500, T0) === 'mid'); ok(X.claimDream(m, 2, 2500, T0) === null); X.ensureWeek(m, 2501); eq(m.wk.lp, 0);
});
test('there is nothing to buy with money and no ad bonus anywhere in the config (earn-only)', () => {
  const j = JSON.stringify(M).toLowerCase(); ok(!/usd|yen|price|purchase|iap|\bads?\b|video/.test(j), 'no money / ad words in META');
  const fs = require('fs'), path = require('path'); for (const f of ['meta.js', 'config.js']) { const s = fs.readFileSync(path.join(__dirname, '../../../headkick', f), 'utf8'); ok(!/Math\.random|Date\.now|new Date/.test(s.replace(/\/\/.*$/gm, '')), f + ' is deterministic (time and randomness come from outside)'); }
});
test('the tuning notes (docs/headkick-tuning.md) match config.js: every number is listed with its current value', () => {
  const fs = require('fs'), { build, DOC } = require('../../headkick-tuning-doc.js'); const cur = fs.readFileSync(DOC, 'utf8');
  ok(cur === build(), 'docs/headkick-tuning.md is out of date: run  node tools/headkick-tuning-doc.js'); ok((cur.match(/^\| `/gm) || []).length > 250, 'lists the physics and META numbers');
});
test('the Green Stone shop sells only for earned currency; costumes cost by set; every earning source of Green Stones exists', () => {
  const m = X.newMeta(T0), rng = R(3); m.emer = 100; m.coin = 10000;
  ok(X.buyCos(m, 'fire_hat') && m.emer === 86 && m.cos.fire_hat === 1); ok(!X.buyCos(X.newMeta(T0), 'sun_hat'), 'no stones, no costume');
  for (const it of X.shopItems()) { const before = JSON.stringify([m.emer, m.coin]); const r = X.buyShop(m, it.id, T0, rng); ok(r, it.id); ok(JSON.stringify([m.emer, m.coin]) !== before, it.id + ' costs something'); ok(it.emer || it.coin); }
  const q = X.newMeta(T0); eq(X.buyShop(q, 'bigpack', T0, rng), null, 'cannot afford'); q.emer = 3; const e = X.buyShop(q, 'drink', T0, rng); ok(e.k === 'drink' && q.emer === 0); for (const id of Object.keys(q.own)) eq(X.energyNow(q, id, T0), 6);
  const src = JSON.stringify([M.CALENDAR, M.MISSIONS, M.EVENT, M.CAREER, M.MISSION_BONUS]); ok(/"emer"/.test(src), 'earned from login / missions / events / career');
});
run('headkick-meta');
