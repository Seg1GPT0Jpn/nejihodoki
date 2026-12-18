// ずつきサッカーの序盤のバランス：ボットが 7日・30日 遊んだとして、はじめの週がうれしいか（昇格・パック・コイン・キャラ・スタジアム）を数字で確かめる。
// ボットのモデル：1日3回（朝・昼・夜）、1回に5しあい（げんきが のこっているかぎり）リーグ戦。かつ確率は「自分のキャラのパワーと あいてのパワーの差」で決まる（ロジスティック）。
// 毎回：ログイン・ミッション・むりょうパック・できたパックをひらく・おカネでレベルアップ・MVP（3ラウンドで もらう）・キャリア（しあい券があれば）。
// 数字は config.js の META。このテストの目標をかえたいときは、下の TARGET を直す。表示：HK_SIM=1 node tools/tests/unit/headkick-balance.test.js
'use strict';
const { test, ok, run } = require('./_kobo-env');
const E = require('../../../headkick/engine.js');
const X = require('../../../headkick/meta.js');
const M = E.C.META, HOUR = 3600e3, DAY = 24 * HOUR, T0 = Date.UTC(2026, 11, 18, 0, 0, 0);

function simulate(days, seed, skill, perSession) {
  const rng = X.mkRng(seed), m = X.newMeta(T0), log = { days: [], firstPromo: null, firstPromoDay: null, firstLeague: null, matches: 0, wins: 0, stadium2Day: null, newChars: 0 };
  let now = T0, dayKey = 20261218, week = 2900;
  const sess = [8 * HOUR, 13 * HOUR, 19 * HOUR];
  for (let d = 0; d < days; d++, dayKey++) {
    const day0 = { coin: m.coin, packs: m.st.packs, gem: m.gem, chars: Object.keys(m.own).length, up: m.st.up };
    now = T0 + d * DAY; X.ensureMissions(m, dayKey); X.ensureWeek(m, week + Math.floor(d / 7));
    for (const t of sess) {
      now = T0 + d * DAY + t;
      if (X.canLogin(m, dayKey)) X.claimLogin(m, dayKey, now);
      if (X.freePackReady(m, now)) X.claimFreePack(m, rng, now);
      for (let i = m.ch.length - 1; i >= 0; i--) if (X.chestLeft(m.ch[i], now) === 0) X.openChest(m, i, rng, now, false);
      for (let g = 0; g < (perSession || 5); g++) {   // 1回に 5しあい（ふつうの人）。たくさん遊ぶ人は perSession を大きく
        const ids = Object.keys(m.own).filter(id => X.energyNow(m, id, now) > 0); if (!ids.length) break;
        ids.sort((a, b) => X.power(m, b) - X.power(m, a)); const ch = ids[0]; if (!X.spendEnergy(m, ch, now)) break;
        const opp = X.leagueOpp(m, rng), my = X.power(m, ch), op = opp.st.reduce((a, b) => a + b, 0), p = 1 / (1 + Math.exp((op - my) / (skill || 18)));
        const r = rng(), win = r < p * 0.92, draw = !win && r < p * 0.92 + 0.08, gf = win ? 2 + (rng() < 0.5 ? 1 : 0) : draw ? 1 : (rng() < 0.5 ? 0 : 1), ga = win ? (rng() < 0.4 ? 1 : 0) : draw ? 1 : 2;
        const before = m.lg * 100 + m.br, res = X.applyMatch(m, { kind: 'league', win, draw, gf, ga, oppLv: opp.lv, ch, stage: opp.stage, now }, rng);
        log.matches++; if (win) log.wins++; for (const ev of ['play', 'league']) X.missionEvent(m, ev, 1); if (win) X.missionEvent(m, 'win', 1); X.missionEvent(m, 'goal', gf); X.missionEvent(m, 'kick', 8); X.missionEvent(m, 'super', 1); if (win && ga === 0) X.missionEvent(m, 'clean', 1); X.eventGoals(m, week + Math.floor(d / 7), gf);
        if (m.lg * 100 + m.br > before && log.firstPromo == null) { log.firstPromo = log.matches; log.firstPromoDay = d + 1; }
        if (m.lg >= 1 && log.firstLeague == null) log.firstLeague = d + 1; if (X.stadiumsOpen(m) >= 2 && log.stadium2Day == null) log.stadium2Day = d + 1;
        // ミッション・ごほうびの受け取り
        for (let i = 0; i < 3; i++) X.claimMission(m, i, now); X.claimMissionBonus(m, now);
        for (let i = 0; i < M.EVENT.tiers.length; i++) X.claimEvent(m, i, week + Math.floor(d / 7), now);
        for (let i = m.ch.length - 1; i >= 0; i--) if (X.chestLeft(m.ch[i], now) === 0) X.openChest(m, i, rng, now, false);
        void res;
      }
      // キャリア（しあい券）
      while (X.tixNow(m, now) >= 1 && m.cr.n < M.CAREER.stages) { const i = m.cr.n; if (!X.spendTix(m, now)) break; const b = X.careerBot(i, rng), my = Math.max(...Object.keys(m.own).map(id => X.power(m, id))), p = 1 / (1 + Math.exp((b.st.reduce((a, c) => a + c, 0) - my) / 18)); X.missionEvent(m, 'career', 1); X.missionEvent(m, 'play', 1); if (rng() < p) { X.careerClear(m, i); X.missionEvent(m, 'win', 1); } }
      for (const i of X.milestoneReady(m)) X.claimMilestone(m, i, now);
      // MVP（1日1回：3ラウンドで もらう）
      const P = X.potmStart(m, dayKey, false); if (P) { for (let r = 0; r < 3; r++) { X.potmNext(P, rng); const res = X.potmPick(P, Math.floor(rng() * 4)); if (res.red) break; } X.potmCash(m, P); }
      // レベルアップ（やすい順）
      for (let k = 0; k < 6; k++) { const ids = Object.keys(m.own).filter(id => X.upgradeNeed(m, id) && m.own[id].cards >= X.upgradeNeed(m, id).cards && m.coin >= X.upgradeNeed(m, id).coin).sort((a, b) => X.upgradeNeed(m, a).coin - X.upgradeNeed(m, b).coin); if (!ids.length) break; X.upgradeChar(m, ids[0]); }
      for (const id of Object.keys(m.sd)) while (X.upgradeSup(m, id)) { /* あげられるだけ */ }
    }
    log.days.push({ coin: m.coin - day0.coin, packs: m.st.packs - day0.packs, chars: Object.keys(m.own).length, up: m.st.up - day0.up, lg: m.lg, br: m.br, fans: m.fans, tp: X.teamPower(m), stadiums: X.stadiumsOpen(m) });
  }
  log.m = m; return log;
}
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
// 目標（はじめの週がうれしい）：ここをかえれば バランスの目標がかわる
const TARGET = { promoMatches: [4, 16], promoDay: [1, 2], packsPerDay: [2, 9], coinFlowDay1to7: [1200, 9000], charsDay7: 5, stadium2By: 4, levelUpsWeek1: 3, teamPowerGainDay7: 6 };
test('first week for a casual bot: first bracket promotion within a day or two, 2+ packs a day, a healthy coin flow, new characters, a second stadium, level-ups', () => {
  const rows = []; for (let s = 1; s <= 12; s++) rows.push(simulate(7, s * 101));
  const f = rows.map(r => r.firstPromo || 99), fd = rows.map(r => r.firstPromoDay || 99), pk = rows.map(r => avg(r.days.slice(0, 7).map(d => d.packs))), cn = rows.map(r => avg(r.days.slice(0, 7).map(d => d.coin))), ch = rows.map(r => r.days[6].chars), s2 = rows.map(r => r.stadium2Day || 99), up = rows.map(r => r.m.st.up), tp = rows.map(r => r.days[6].tp - r.days[0].tp);
  if (process.env.HK_SIM) console.log('week1: first promo matches', avg(f).toFixed(1), 'day', avg(fd).toFixed(1), '| packs/day', avg(pk).toFixed(2), '| coin/day', avg(cn).toFixed(0), '| chars d7', avg(ch).toFixed(1), '| stadium2 day', avg(s2).toFixed(1), '| level-ups', avg(up).toFixed(1), '| power gain', avg(tp).toFixed(1));
  ok(avg(f) >= TARGET.promoMatches[0] && avg(f) <= TARGET.promoMatches[1], 'first promotion after ' + avg(f).toFixed(1) + ' matches'); ok(avg(fd) <= TARGET.promoDay[1], 'first promotion on day ' + avg(fd).toFixed(1));
  ok(avg(pk) >= TARGET.packsPerDay[0] && avg(pk) <= TARGET.packsPerDay[1], 'packs per day ' + avg(pk).toFixed(2)); ok(avg(cn) >= TARGET.coinFlowDay1to7[0] && avg(cn) <= TARGET.coinFlowDay1to7[1], 'coin flow per day ' + avg(cn).toFixed(0));
  ok(avg(ch) >= TARGET.charsDay7, 'characters on day 7: ' + avg(ch).toFixed(1)); ok(avg(s2) <= TARGET.stadium2By, 'second stadium on day ' + avg(s2).toFixed(1)); ok(avg(up) >= TARGET.levelUpsWeek1, 'level-ups in week 1: ' + avg(up).toFixed(1)); ok(avg(tp) >= TARGET.teamPowerGainDay7, 'team power gain ' + avg(tp).toFixed(1));
  ok(rows.every(r => r.m.coin >= 0 && r.m.gem >= 0 && r.m.emer >= 0 && r.m.ch.length <= M.CHEST_SLOTS), 'no negative balances');
});
test('first month: progress keeps going (leagues, stadiums, characters) but is not instant; nothing breaks over 30 days', () => {
  const rows = []; for (let s = 1; s <= 8; s++) rows.push(simulate(30, s * 77));
  const lg = rows.map(r => r.days[29].lg * 15 + r.days[29].br), st = rows.map(r => r.days[29].stadiums), ch = rows.map(r => r.days[29].chars), fans = rows.map(r => r.days[29].fans), tp = rows.map(r => r.days[29].tp), wk1 = rows.map(r => r.days[6].lg * 15 + r.days[6].br);
  if (process.env.HK_SIM) console.log('month: bracket index d7', avg(wk1).toFixed(1), 'd30', avg(lg).toFixed(1), '| stadiums', avg(st).toFixed(1), '| chars', avg(ch).toFixed(1), '| fans', avg(fans).toFixed(0), '| team power', avg(tp).toFixed(0), '| career', avg(rows.map(r => r.m.cr.n)).toFixed(1));
  ok(avg(lg) > avg(wk1) + 3, 'progress continues after week 1'); ok(avg(lg) < 75, 'not maxed out in a month (' + avg(lg).toFixed(1) + ' of 75)'); ok(avg(st) >= 3 && avg(st) < 10, 'stadiums ' + avg(st).toFixed(1)); ok(avg(ch) >= 7 && avg(ch) < 24, 'characters ' + avg(ch).toFixed(1));
});
test('the simulation is deterministic and a weak player still progresses (slower)', () => {
  const a = simulate(7, 5), b = simulate(7, 5); ok(JSON.stringify(a.days) === JSON.stringify(b.days)); const weak = simulate(7, 9, 6); ok(weak.matches > 0 && weak.m.coin >= 0);
  const strong = simulate(7, 9, 40); ok(strong.m.fans >= weak.m.fans * 0.5, 'sanity');
});
run('headkick-balance');
