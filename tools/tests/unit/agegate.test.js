// 学年の自己申告（kobo.age：クイズのむずかしさだけ）とテスト期間（kobo.sg.tp：期間の中と前の何日かは、勉強ガードがオフにできない）の単体テスト（純粋な部分）。
// ブラウザでの確認は tools/tests/agegate-play.js
// 実行：node tools/tests/unit/agegate.test.js
'use strict';
const path = require('path');
const { execFileSync } = require('child_process');
const { ROOT, test, eq, ok, deep, run, readText, fresh, FakeStorage } = require('./_kobo-env');
const C = require(path.join(ROOT, 'common/studyguard.js')).core;
const H = 3600000, D = 24 * H, T0 = Date.UTC(2026, 11, 6, 3, 0, 0);
const mkStore = init => { const m = new Map(Object.entries(init || {}).map(([k, v]) => [k, JSON.stringify(v)])); return { m, get: k => (m.has(k) ? JSON.parse(m.get(k)) : null), set: (k, v) => { m.set(k, JSON.stringify(v)); } }; };
const P = (s, e, o) => Object.assign({ id: 'a', n: '', s, e, lead: 7, wk: true, we: false }, o || {});
const EX = P(20260225, 20260303); // 2/25〜3/3（水〜火）、土日はテストなし、7日前から
const eng = (settings, tpList, ms, stage) => C.createEngine({ store: mkStore(settings ? { 'kobo.sg': settings } : {}), now: () => ms, age: () => stage || '', tp: () => C.normTP({ list: tpList || [] }) });
const at = (y, m, d, h) => new Date(y, m - 1, d, h || 12).getTime(); // 端末の時刻（暦の日）

test('the user example: 2026-02-25..2026-03-03, weekdays only, lead 7 → mandatory from 2026-02-18 through 2026-03-03', () => {
  for (const k of [20260218, 20260219, 20260220, 20260221, 20260222, 20260224, 20260225, 20260227, 20260228, 20260301, 20260302, 20260303]) eq(C.isMandatory(k, [EX]), true, String(k));
  for (const k of [20260101, 20260217, 20260304, 20260305, 20260401, 20251225]) eq(C.isMandatory(k, [EX]), false, String(k));
  eq(C.dayKind(EX, C.dayNumOf(20260225)), 'exam'); eq(C.dayKind(EX, C.dayNumOf(20260228)), 'prep', 'Saturday inside the range is not a test day'); eq(C.dayKind(EX, C.dayNumOf(20260221)), 'prep');
  eq(C.dayKind(P(20260225, 20260303, { wk: false }), C.dayNumOf(20260228)), 'exam', 'with weekends counted as test days');
});

test('weekends: "しゅうまつはお休み" (we) frees Saturdays/Sundays of the lead-in and the gap; test days stay mandatory', () => {
  const we = P(20260225, 20260303, { we: true });
  for (const k of [20260221, 20260222, 20260228, 20260301]) eq(C.isMandatory(k, [we]), false, k + ' weekend off');
  for (const k of [20260218, 20260220, 20260223, 20260225, 20260227, 20260302, 20260303]) eq(C.isMandatory(k, [we]), true, k + ' weekday');
  const wkoff = P(20260228, 20260301, { we: true, wk: false }); // 土日がテスト日：お休み設定でも外せない
  eq(C.isMandatory(20260228, [wkoff]), true); eq(C.isMandatory(20260301, [wkoff]), true); eq(C.isMandatory(20260221, [wkoff]), false, 'the lead-in Saturday is off');
});

test('lead days 0..21 (default 7); single-day periods; month-end and year-end ranges; leap day', () => {
  eq(C.normPeriod({ s: 20260225, e: 20260303 }, 0).lead, 7, 'default'); eq(C.normPeriod({ s: 20260225, e: 20260303, lead: 99 }, 0).lead, 21); eq(C.normPeriod({ s: 20260225, e: 20260303, lead: -3 }, 0).lead, 0);
  const z = P(20260225, 20260225, { lead: 0 }); eq(C.isMandatory(20260225, [z]), true); eq(C.isMandatory(20260224, [z]), false); eq(C.isMandatory(20260226, [z]), false);
  const ye = P(20261228, 20270105, { lead: 7, wk: false }); // 年またぎ
  for (const k of [20261221, 20261231, 20270101, 20270105]) eq(C.isMandatory(k, [ye]), true, String(k)); eq(C.isMandatory(20261220, [ye]), false); eq(C.isMandatory(20270106, [ye]), false);
  eq(C.addDays(20261231, 1), 20270101); eq(C.addDays(20270101, -1), 20261231); eq(C.addDays(20240228, 1), 20240229); eq(C.addDays(20260228, 1), 20260301);
  const lp = P(20240301, 20240302, { lead: 3 }); eq(C.isMandatory(20240228, [lp]), true); eq(C.isMandatory(20240229, [lp]), true); eq(C.isMandatory(20240226, [lp]), false);
});

test('several periods and overlap: mandatory if any covers the day; mandatoryBy names one', () => {
  const a = P(20260225, 20260303, { id: 'a', n: '期末' }), b = P(20260301, 20260310, { id: 'b', n: '実力' });
  for (const k of [20260218, 20260304, 20260310, 20260311 - 0]) ok(typeof C.isMandatory(k, [a, b]) === 'boolean');
  eq(C.isMandatory(20260309, [a, b]), true); eq(C.isMandatory(20260318, [a, b]), false); eq(C.isMandatory(20260225 - 7, [a, b]), true);
  eq(C.mandatoryBy(20260309, [a, b]).p.n, '実力'); eq(C.mandatoryBy(20260401, [a, b]), null);
});

test('invalid input never makes the guard mandatory by accident (and never throws)', () => {
  for (const bad of [null, undefined, 'x', 5, [], {}, { s: 20260230, e: 20260303 }, { s: 20260303, e: 20260225 }, { s: 20260101, e: 20261231 }, { s: 'a', e: 'b' }, [null, 3, 'x']])
    eq(C.isMandatory(20260225, [bad].concat(Array.isArray(bad) ? bad : [])), false, JSON.stringify(bad));
  for (const k of [0, null, undefined, 'x', 20261301, 20260230]) eq(C.isMandatory(k, [EX]), false, String(k));
  eq(C.isMandatory(20260225, null), false); eq(C.normTP('zzz').list.length, 0); eq(C.normTP({ list: [EX, { s: 1, e: 2 }, 5] }).list.length, 1);
  eq(C.normTP({ list: Array.from({ length: 30 }, (_, i) => P(20260225, 20260226, { id: 'p' + i })) }).list.length, C.MAX_PERIODS);
  eq(C.normPeriod({ s: 20260225, e: 20260303, n: 'あ'.repeat(40) }, 0).n.length, 16);
});

test('local-time dates and DST: day math is by calendar day, not by 24 h; the local day key uses the device calendar (checked in New York and Auckland time)', () => {
  const run1 = (tz, expr) => execFileSync(process.execPath, ['-e', 'const C=require(' + JSON.stringify(path.join(ROOT, 'common/studyguard.js')) + ').core;' + expr], { env: Object.assign({}, process.env, { TZ: tz }) }).toString().trim();
  eq(run1('America/New_York', 'console.log(C.localDayKey(new Date(2026,2,8,0,30).getTime()),C.localDayKey(new Date(2026,2,8,23,59).getTime()),C.localDayKey(new Date(2026,2,9,0,0).getTime()))'), '20260308 20260308 20260309', 'US spring-forward day');
  eq(run1('America/New_York', 'console.log(C.localDayKey(new Date(2026,10,1,1,30).getTime()),C.localDayKey(new Date(2026,10,1,23,30).getTime()))'), '20261101 20261101', 'US fall-back day (25 hours)');
  eq(run1('Pacific/Auckland', 'console.log(C.localDayKey(new Date(2026,8,27,12).getTime()),C.addDays(20260926,2))'), '20260927 20260928');
  // 夏時間をまたぐ期間：日数の数え方は変わらない
  eq(run1('America/New_York', 'const p={s:20260310,e:20260312,lead:7,wk:false,we:false};console.log([20260303,20260302,20260312,20260313].map(k=>C.isMandatory(k,[p])).join())'), 'true,false,true,false');
  eq(run1('Europe/London', 'const p={s:20260330,e:20260401,lead:2,wk:false,we:false};console.log(C.isMandatory(C.localDayKey(new Date(2026,2,28,12).getTime()),[p]),C.isMandatory(C.localDayKey(new Date(2026,2,27,12).getTime()),[p]))'), 'true false');
  eq(C.dayNumOf(20260309) - C.dayNumOf(20260308), 1); eq(C.dayNumOf(20261102) - C.dayNumOf(20261101), 1);
  eq(C.localDayKey(at(2026, 2, 18, 0)), 20260218); eq(C.localDayKey(at(2026, 3, 3, 23)), 20260303);
});

test('the mandatory window locks the guard on (the saved "off" and the old test-period date are overridden) and limits the settings to the strict side', () => {
  const inWin = at(2026, 2, 20), out = at(2026, 3, 10);
  const e1 = eng({ v: 1, on: false, min: 30, q: 1, thr: 0, until: 20260201 }, [EX], inWin);
  const s = e1.settings(); eq(s.on, true); eq(s.min, 15); eq(s.q, 2); eq(s.thr, 5); eq(s.until, 0); eq(e1.forced(), true);
  eq(eng(null, [EX], inWin).settings().min, 10, 'nothing saved → 10 min'); eq(eng({ v: 1, min: 3 }, [EX], inWin).settings().min, 3, 'stricter is kept');
  e1.patch({ on: false }); eq(e1.settings().on, true, 'patch cannot turn it off during the window');
  const e2 = eng({ v: 1, on: false, min: 30, q: 1, thr: 0 }, [EX], out); eq(e2.forced(), false); eq(e2.settings().on, false); eq(e2.settings().min, 30); eq(e2.settings().q, 1); eq(e2.settings().thr, 0);
  eq(eng({ v: 1, on: true }, [EX], out).settings().on, true, 'outside the window it stays as the user set it');
  eq(eng({ v: 1, on: false }, [], inWin).settings().on, false, 'no periods → opt-in as ever');
  for (const st of ['e', 'j', 'h', 'n', 'a', '']) eq(eng({ v: 1, on: false }, [], inWin, st).settings().on, false, 'the stage ' + st + ' forces nothing');
  eq(eng({ v: 1, on: true, until: 20261231 }, [EX], at(2027, 1, 5)).tick().on, false, 'the old auto-off date still works outside a test period'); eq(eng({ v: 1, on: true, until: 20260101 }, [EX], inWin).tick().on, true, 'but not inside one');
  deep(C.MIN_MAND, [3, 5, 10, 15]); deep(C.THR_MAND, [3, 5, 8, 10]);
  const sav = eng({ v: 1, on: false }, [EX], inWin); sav.saveSettings(sav.settings()); // 保存しても、ウィンドウが終われば、ふつうの設定にもどるわけではない（保存された on は上書きされていない）
});

test('stage: only the quiz level; changing it is free; old "pending adult request" data is dropped', () => {
  eq(C.changeStage(null, 'j', T0).status, 'set'); let a = C.changeStage(null, 'h', T0).age; eq(C.changeStage(a, 'a', T0 + 1).status, 'set'); eq(C.changeStage(a, 'h', T0 + 1).status, 'same'); eq(C.changeStage(a, 'z', T0).status, 'bad');
  eq(C.normAge({ v: 1, s: 'j', t: 1, p: { to: 'a', at: 5, w: 1 } }).p, undefined, 'the old forced-guard request is gone');
  for (const bad of [null, 'x', 5, [], {}, { s: 'z' }]) eq(C.normAge(bad).s, '', JSON.stringify(bad));
  ok(C.AGE_POLICY.e.maxDf < C.AGE_POLICY.j.maxDf && C.AGE_POLICY.j.maxDf < C.AGE_POLICY.h.maxDf, 'quiz gets harder with the stage');
  deep(C.AGE_POLICY.h.lv, ['JH', 'HS']); deep(C.AGE_POLICY.j.lv, ['JH']); eq(C.AGE_POLICY.a, undefined, 'adults are not narrowed');
});

test('tightening is instant; loosening needs the gate (24 h wait + 2-digit×2-digit check, 3 misses restart the wait)', () => {
  const today = 20260210, now = at(2026, 2, 10);
  const tp0 = C.normTP({ list: [EX] });
  // きびしく：追加・早める・のばす・日数を増やす
  for (const next of [[EX, P(20260401, 20260403, { id: 'b' })], [P(20260224, 20260303)], [P(20260225, 20260305)], [P(20260225, 20260303, { lead: 10 })], [P(20260225, 20260303, { n: '名前だけ' })]]) {
    eq(C.isLoosening([EX], next, today), false, JSON.stringify(next)); const r = C.editPeriods(tp0, next, now, today); eq(r.status, 'set'); eq(r.tp.req, null); eq(r.tp.list.length, next.length);
  }
  // ゆるく：消す・あとへずらす・みじかく・日数をへらす・土日お休みにする
  for (const next of [[], [P(20260227, 20260303)], [P(20260225, 20260302)], [P(20260225, 20260303, { lead: 3 })], [P(20260225, 20260303, { we: true })], [P(20260301, 20260303)]]) {
    eq(C.isLoosening([EX], next, today), true, JSON.stringify(next));
  }
  let r = C.editPeriods(tp0, [], now, today); eq(r.status, 'requested'); eq(r.tp.list.length, 1, 'nothing changed yet'); eq(r.tp.req.at, now);
  eq(C.confirmLoosen(r.tp, now + 23 * H).status, 'wait');
  let c = C.confirmLoosen(r.tp, now + 25 * H); eq(c.status, 'check'); const ck = C.parentCheck(now); eq(c.q, ck.q); ok(ck.a >= 156 && ck.a <= 841, 'two-digit product');
  let w = C.confirmLoosen(c.tp, now + 25 * H, ck.a + 1); eq(w.status, 'wrong'); eq(w.tries, 2);
  w = C.confirmLoosen(w.tp, now + 25 * H, 0); eq(w.tries, 1); w = C.confirmLoosen(w.tp, now + 25 * H, 'x'); eq(w.status, 'reset'); eq(w.tp.req.at, now + 25 * H, 'the wait starts over'); eq(w.tp.list.length, 1);
  eq(C.confirmLoosen(w.tp, now + 25 * H + 1).status, 'wait');
  const done = C.confirmLoosen(r.tp, now + 25 * H, ' ' + ck.a + ' '); eq(done.status, 'set'); eq(done.tp.list.length, 0); eq(done.tp.req, null);
  eq(C.confirmLoosen(r.tp, now + 20 * D).status, 'none', 'an old request expires');
  eq(C.confirmLoosen(tp0, now).status, 'none');
  // ゆるい変更を出し直すと、まち時間は最初から
  const r2 = C.editPeriods(r.tp, [P(20260227, 20260303)], now + 10 * H, today); eq(r2.tp.req.at, now + 10 * H);
  // きびしい変更は、待っているねがいを消す
  eq(C.editPeriods(r.tp, [EX, P(20260401, 20260403, { id: 'b' })], now + 2 * H, today).tp.req, null);
  eq(C.cancelRequest(r.tp).req, null);
});

test('periods that are already in the past are free to change; past days are never "loosened"', () => {
  const old = P(20260101, 20260110), today = 20260220;
  eq(C.isLoosening([old], [], today), false); eq(C.editPeriods({ list: [old] }, [], at(2026, 2, 20), today).status, 'set');
  eq(C.isLoosening([P(20260215, 20260225)], [P(20260215, 20260221)], today), true, 'a running period shortened over the future days');
  eq(C.isLoosening([P(20260215, 20260225)], [P(20260215, 20260225, { lead: 0 })], today), false, 'only past lead days removed');
});

test('past periods are archived (history keeps 30 days after the end), never counted as mandatory', () => {
  const tp = { list: [EX, P(20260210, 20260215, { id: 'old' })], hist: [] };
  let r = C.rollTP(tp, 20260220); eq(r.changed, true); eq(r.tp.list.length, 1); eq(r.tp.hist.length, 1); eq(r.tp.hist[0].id, 'old'); eq(r.tp.hist[0].a, 20260220);
  r = C.rollTP(r.tp, 20260220); eq(r.changed, false);
  r = C.rollTP(r.tp, 20260309); eq(r.tp.list.length, 0); eq(r.tp.hist.length, 2, 'the example just ended');
  r = C.rollTP(r.tp, 20260320); eq(r.tp.hist.length, 1, 'the earlier one is more than 30 days old');
  r = C.rollTP(r.tp, 20260410); eq(r.tp.hist.length, 0);
});

test('countdown: days until the guard starts and the start date; "now" inside', () => {
  let n = C.nextPeriod([EX], 20260210); eq(n.days, 8); eq(n.from, 20260218); eq(n.now, false);
  n = C.nextPeriod([EX], 20260218); eq(n.days, 0); eq(n.now, true); n = C.nextPeriod([EX], 20260303); eq(n.now, true); eq(C.nextPeriod([EX], 20260304), null); eq(C.nextPeriod([], 20260210), null);
  eq(C.nextPeriod([EX, P(20260301, 20260305, { id: 'b' })], 20260210).from, 20260218, 'the nearest one');
});

test('platform.js: the guard script loads when periods exist or the stage is unanswered; the guard reports its own enabled state', () => {
  const P1 = fresh({ storage: new FakeStorage({ 'kobo.age': { v: 1, s: 'j', t: 1 }, 'kobo.sg.tp': { v: 1, list: [EX], hist: [] } }) }).platform;
  eq(P1.age.stage(), 'j'); eq(P1.age.hasPeriods(), true); eq(P1.age.missing(), false);
  const P2 = fresh({ storage: new FakeStorage({ 'kobo.age': { v: 1, s: 'a', t: 1 } }) }).platform; eq(P2.age.hasPeriods(), false); eq(P2.studyGuard.enabled(), false, 'a minor stage no longer enables the guard');
  eq(fresh({ storage: new FakeStorage({ 'kobo.age': { v: 1, s: 'j', t: 1 } }) }).platform.studyGuard.enabled(), false);
  eq(fresh({ storage: new FakeStorage({}) }).platform.age.missing(), true);
  ok(/hasPeriods\(\) \|\| \(!ageStage\(\) && sgTop\)/.test(readText('common/platform.js')), 'loader condition');
});

test('keys: kobo.age and kobo.sg.tp are documented for every game and as platform keys; never synced or sent', () => {
  const { games: R } = fresh();
  for (const k of ['kobo.age', 'kobo.sg.tp', 'kobo.sg']) { ok(R.platformKeys[k], k); for (const g of R.games) { ok(g.keys[k], g.id + ' documents ' + k); ok(!(k in g.sync), g.id + ' does not sync ' + k); } }
  for (const f of ['common/cloud.js', 'common/account.js']) { const t = readText(f); ok(!/kobo\.age|kobo\.sg\.tp/.test(t), f + ' never touches them'); }
  ok(/kobo\.sg\.tp[\s\S]{0,400}studyguard\.js/.test(readText('trade/index.html')), 'trade loader'); ok(readText('sw.js').includes("'./common/studyguard.js'"), 'sw CORE');
});

run('agegate');
