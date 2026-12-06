// 学年の自己申告（kobo.age）と、勉強ガードの「未成年はオン固定」のルールの単体テスト（純粋な部分。ブラウザの確認は tools/tests/agegate-play.js）
// 実行：node tools/tests/unit/agegate.test.js
'use strict';
const path = require('path');
const { ROOT, test, eq, ok, deep, run, readText, fresh, FakeStorage } = require('./_kobo-env');
const C = require(path.join(ROOT, 'common/studyguard.js')).core;
const H = 3600000, D = 24 * H, T0 = Date.UTC(2026, 11, 6, 3, 0, 0);
const mkStore = init => { const m = new Map(Object.entries(init || {}).map(([k, v]) => [k, JSON.stringify(v)])); return { m, get: k => (m.has(k) ? JSON.parse(m.get(k)) : null), set: (k, v) => { m.set(k, JSON.stringify(v)); } }; };
const eng = (settings, stage, now) => C.createEngine({ store: mkStore(settings ? { 'kobo.sg': settings } : {}), now: () => now || T0, age: () => stage });

test('normAge: broken values mean "not answered"; only the five stage letters count', () => {
  for (const bad of [null, undefined, 'x', 5, [], {}, { s: 'z' }, { s: 'JH' }, { s: 1 }]) eq(C.normAge(bad).s, '', JSON.stringify(bad));
  for (const k of ['e', 'j', 'h', 'a', 'n']) eq(C.normAge({ v: 1, s: k, t: 5 }).s, k);
  eq(C.normAge({ s: 'a', p: { to: 'a', at: 5 } }).p, null, 'an adult has no pending request');
  deep(C.normAge({ s: 'j', p: { to: 'a', at: 5, w: 9 } }).p, { to: 'a', at: 5, w: 3 });
  eq(C.normAge({ s: 'j', p: { to: 'x', at: 5 } }).p, null);
});

test('stages: e j h n are minors (guard forced), a is the opt-in adult', () => {
  for (const k of ['e', 'j', 'h', 'n']) ok(C.isMinorStage(k), k);
  eq(C.isMinorStage('a'), false); eq(C.isMinorStage(''), false);
});

test('first answer is accepted at once, whatever it is', () => {
  for (const k of ['e', 'j', 'h', 'a', 'n']) { const r = C.changeStage(null, k, T0); eq(r.status, 'set'); eq(r.age.s, k); eq(r.age.t, T0); }
  eq(C.changeStage(null, 'x', T0).status, 'bad');
});

test('minor guard is forced on, cannot be switched off by the saved setting, the test period or editing localStorage', () => {
  for (const st of ['e', 'j', 'h', 'n']) {
    const e = eng({ v: 1, on: false, min: 5, until: 20200101 }, st);
    eq(e.settings().on, true, st + ' on'); eq(e.settings().until, 0, st + ' until ignored');
    eq(eng(null, st).settings().on, true, st + ' with nothing saved');
    const e2 = eng({ v: 1, on: true, until: 20261206 }, st, Date.UTC(2027, 0, 1)); eq(e2.tick().on, true, st + ' still ticking after the test period date');
  }
  eq(eng({ v: 1, on: false }, 'a').settings().on, false, 'adult stays opt-in');
  eq(eng({ v: 1, on: true }, 'a').settings().on, true);
  eq(eng(null, '').settings().on, false, 'no answer yet: the old default (off)');
  const e = eng({ v: 1, on: true }, 'j'); e.patch({ on: false }); eq(e.settings().on, true, 'patch cannot turn it off');
});

test('minor limits: interval 3-15 min (10 by default), at least 2 questions, the rest-after-misses cannot be turned off, level range by stage', () => {
  eq(eng(null, 'j').settings().min, 10, 'default 10 min for minors');
  eq(eng({ v: 1, min: 30 }, 'j').settings().min, 15, '30 min is clamped');
  eq(eng({ v: 1, min: 3 }, 'j').settings().min, 3, 'stricter is allowed');
  eq(eng({ v: 1, q: 1 }, 'h').settings().q, 2);
  eq(eng({ v: 1, thr: 0 }, 'h').settings().thr, 5, 'cannot disable the rest');
  eq(eng({ v: 1, thr: 3 }, 'h').settings().thr, 3);
  deep(eng({ v: 1, lv: ['HS'] }, 'j').settings().lv, ['JH'], 'junior high only for a junior-high student');
  deep(eng({ v: 1, lv: ['HS'] }, 'h').settings().lv, ['HS']);
  deep(eng(null, 'e').settings().lv, ['JH']);
  eq(C.AGE_POLICY.e.maxDf, 2); eq(C.AGE_POLICY.j.maxDf, 3); eq(C.AGE_POLICY.h.maxDf, 4);
  ok(C.AGE_POLICY.e.maxDf < C.AGE_POLICY.j.maxDf && C.AGE_POLICY.j.maxDf < C.AGE_POLICY.h.maxDf, 'quiz gets harder with the stage');
  eq(eng({ v: 1, on: true, min: 30, thr: 0, q: 1 }, 'a').settings().min, 30, 'adults keep every old choice');
});

test('switching between minor stages, or to a minor stage from adult, is free; "n" is a minor', () => {
  let r = C.changeStage({ v: 1, s: 'j', t: 1 }, 'h', T0); eq(r.status, 'set'); eq(r.age.s, 'h');
  r = C.changeStage({ v: 1, s: 'h', t: 1 }, 'n', T0); eq(r.status, 'set');
  r = C.changeStage({ v: 1, s: 'a', t: 1 }, 'e', T0); eq(r.status, 'set'); eq(r.age.s, 'e');
  eq(C.changeStage({ v: 1, s: 'j', t: 1 }, 'j', T0).status, 'same');
});

test('minor -> adult: request, 24 h wait, parent check (3 tries), then it is set', () => {
  const a0 = { v: 1, s: 'h', t: 1 };
  let r = C.changeStage(a0, 'a', T0); eq(r.status, 'requested'); eq(r.age.s, 'h', 'still a minor'); eq(r.age.p.at, T0);
  r = C.changeStage(r.age, 'a', T0 + 23 * H); eq(r.status, 'wait'); ok(r.left > 0 && r.left <= H, 'about 1 hour left');
  r = C.changeStage(r.age, 'a', T0 + 24 * H + 1); eq(r.status, 'check'); ok(/^\d+ × \d+$/.test(r.q), r.q);
  const ck = C.parentCheck(T0); eq(r.q, ck.q); ok(ck.a >= 13 * 12 && ck.a <= 29 * 29, 'two-digit product');
  deep(C.parentCheck(T0), ck, 'the same request gives the same question');
  let w = C.changeStage(r.age, 'a', T0 + 25 * H, ck.a + 1); eq(w.status, 'wrong'); eq(w.tries, 2); eq(w.age.s, 'h');
  w = C.changeStage(w.age, 'a', T0 + 25 * H, 0); eq(w.status, 'wrong'); eq(w.tries, 1);
  w = C.changeStage(w.age, 'a', T0 + 25 * H, 1); eq(w.status, 'reset', 'three wrong answers start the 24 h wait over'); eq(w.age.p.at, T0 + 25 * H); eq(w.age.s, 'h');
  const ok1 = C.changeStage(r.age, 'a', T0 + 25 * H, String(ck.a)); eq(ok1.status, 'set'); eq(ok1.age.s, 'a'); eq(ok1.age.p, null); eq(ok1.age.c, 1);
  eq(C.changeStage(r.age, 'a', T0 + 25 * H, ' ' + ck.a + ' ').status, 'set', 'spaces are fine');
  eq(C.changeStage(r.age, 'a', T0 + 25 * H, '').status, 'check');
});

test('a request that is too old starts over; a request from the future (clock change) starts over; cancelling clears it', () => {
  const a = { v: 1, s: 'j', t: 1, p: { to: 'a', at: T0, w: 0 } };
  eq(C.changeStage(a, 'a', T0 + 15 * D).status, 'requested');
  eq(C.changeStage(a, 'a', T0 - D).status, 'requested');
  eq(C.cancelRequest(a).p, null);
  eq(C.changeStage(a, 'e', T0 + 5 * H).status, 'set', 'going to another minor stage is free and clears the request'); eq(C.changeStage(a, 'e', T0).age.p, null);
});

test('adult -> minor is immediate (stricter), and does not need the check', () => {
  const r = C.changeStage({ v: 1, s: 'a', t: 1 }, 'j', T0); eq(r.status, 'set'); eq(r.age.s, 'j');
});

test('platform.js: kobo.age is read without a network, loads the guard for minors and when unanswered, and the guard reports enabled for minors', () => {
  const st = new FakeStorage({ 'kobo.age': { v: 1, s: 'j', t: 1 } });
  const { platform: P } = fresh({ storage: st });
  eq(P.age.stage(), 'j'); eq(P.age.isMinor(), true); eq(P.age.missing(), false);
  const st2 = new FakeStorage({ 'kobo.age': { v: 1, s: 'a', t: 1 } });
  const P2 = fresh({ storage: st2 }).platform; eq(P2.age.isMinor(), false);
  const P3 = fresh({ storage: new FakeStorage({}) }).platform; eq(P3.age.missing(), true); eq(P3.age.stage(), '');
  const P4 = fresh({ storage: new FakeStorage({ 'kobo.age': 'zzz' }) }).platform; eq(P4.age.missing(), true);
  const src = readText('common/platform.js'); ok(/ageMinor\(\) \|\| \(!ageStage\(\) && sgTop\)/.test(src));
});

test('the key is documented for every game and as a platform key; it is never synced', () => {
  const { games: R } = fresh();
  ok(R.platformKeys['kobo.age'] && R.platformKeys['kobo.sg'], 'platform keys');
  for (const g of R.games) { ok(g.keys['kobo.age'], g.id + ' documents kobo.age'); ok(!('kobo.age' in g.sync), g.id + ' does not sync it'); }
  ok(!/kobo\.age/.test(readText('common/cloud.js')), 'cloud.js never touches it');
  ok(!/kobo\.age/.test(readText('common/account.js')), 'account.js never touches it');
});

test('trade (no platform.js) has its own tiny loader; the sw keeps studyguard.js in CORE', () => {
  ok(/kobo\.age[\s\S]{0,300}studyguard\.js/.test(readText('trade/index.html')), 'trade loader');
  ok(readText('sw.js').includes("'./common/studyguard.js'"), 'sw CORE');
});

run('agegate');
