// あけぞらバーの処理時間の予算（node だけ）：1刻み・「ここではなす」の計算・1演技ぶんの再生。しきい値はゆるめ（遅い CI でも落ちない）で、桁ちがいに遅くなったときだけ気づく。
// 120Hz の画面でも 60Hz の物理は補間するので、1刻み（物理）は 1ms を大きく下回る必要がある。
// 実行：node tools/tests/unit/highbar-perf.test.js
'use strict';
const path = require('path');
const { ROOT, test, ok, run } = require('./_kobo-env');
const CFG = global.HighbarConfig = require(path.join(ROOT, 'highbar/config.js'));
const E = require(path.join(ROOT, 'highbar/engine.js'));
const time = f => { const t0 = process.hrtime.bigint(); const r = f(); return { ms: Number(process.hrtime.bigint() - t0) / 1e6, r }; };

test('physics step: a hang step and an air step cost well under 0.1 ms each (the frame budget at 120 Hz is 8.3 ms)', () => {
  const S = E.newRun({ mode: 'dr', speed: 6.2 }); const a = time(() => { for (let i = 0; i < 20000; i++) { E.step(S, { hold: i % 50 < 20 ? 1 : 0 }); if (S.over) break; } });
  ok(a.ms / Math.max(1, S.t) < 0.1, 'hang step ' + (a.ms / S.t).toFixed(4) + ' ms');
  const A = E.newRun({ mode: 'dr', speed: 6.25 }); let rel = false, n = 0; const b = time(() => { for (let i = 0; i < 400 && !A.over; i++) { E.step(A, { hold: 1, tap: !rel && A.th > 1.2 ? 1 : 0 }); if (A.phase === 'air') { rel = true; n++; } } });
  ok(n > 10 && b.ms / 400 < 0.2, 'air step ' + (b.ms / 400).toFixed(4) + ' ms');
});

test('zone job: a whole "release here" search for a hard trick finishes in about a second; one slice is small enough for a frame', () => {
  const t = CFG.trick('c_b2t'), S = E.newRun({ mode: 'dr', speed: t.speed, dir: 1, assist: 1.15 });
  const job = E.zoneJob(S, t, { horizon: 110, stride: 2 }); let worst = 0, slices = 0; const all = time(() => { for (;;) { const s0 = process.hrtime.bigint(); const r = job.next(); worst = Math.max(worst, Number(process.hrtime.bigint() - s0) / 1e6); slices++; if (r.done) break; } });
  ok(all.ms < 4000, 'whole job ' + all.ms.toFixed(0) + ' ms'); ok(worst < 40, 'worst slice ' + worst.toFixed(1) + ' ms'); ok(job.out.length > 0, 'zone found'); ok(slices > 20);
});

test('autoPlan (the bot / the guide) answers in a few ms; a full 100 s routine of plain swinging replays in well under a second', () => {
  const t = CFG.trick('d_b2t'), S = E.newRun({ mode: 'dr', speed: t.speed, dir: 1, assist: 1.15 }); const a = time(() => E.autoPlan(S, t, 1.15)); ok(a.ms < 400, 'autoPlan ' + a.ms.toFixed(0) + ' ms');
  const R = E.newRun({ mode: 'ro', lim: 6000 }); const r = time(() => { for (let i = 0; i < 7000 && !R.over; i++) E.step(R, { hold: E.pumpHint(R, 1) }); }); ok(r.ms < 1500, 'routine ' + r.ms.toFixed(0) + ' ms');
});

test('state is small: a snapshot of the running state is a few KB (cheap to clone for the guide and for replays)', () => {
  const S = E.newRun({ mode: 'dr', speed: 6 }); for (let i = 0; i < 300 && !S.over; i++) E.step(S, { hold: i % 40 < 15 ? 1 : 0 }); ok(JSON.stringify(S).length < 8000, 'size ' + JSON.stringify(S).length);
});

if (require.main === module) run();
