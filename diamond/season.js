// ダイヤモンドデイズ：シーズン（ひまリーグの総あたり戦と、さいごの決勝）。純粋なデータと関数だけ（node でもブラウザでも動く）。
//   newSeason(o) → season（ただの JSON。端末に保存する）
//   teamFor(league, season, idx) → そのシーズンの顔ぶれ（じぶんのチームは並べ・先発じゅんをかえてある）
//   roundGames(season) → いまのラウンドの [away, home] の一覧（レギュラー）／決勝の1試合
//   simRound(season, league, skip) → じぶんの試合いがい（または全部）をCPUでおわらせる
//   applyGame(season, S, a, b) → 試合の結果（順位・成績）を書きこむ
//   standings(season) / leaders(season, league, cat, n) / advance(season)
(function (root) {
  'use strict';
  const E = root.DiamondEngine || (typeof require === 'function' ? require('./engine.js') : null);
  const AI = root.DiamondAI || (typeof require === 'function' ? require('./ai.js') : null);
  const CFG = root.DiamondConfig || (typeof require === 'function' ? require('./config.js') : null);
  function circle(n) { // 総あたりの組みあわせ（n-1 ラウンド × n/2 試合）
    const t = []; for (let i = 0; i < n; i++) t.push(i); const out = [];
    for (let r = 0; r < n - 1; r++) { const g = []; for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; g.push((r + i) % 2 ? [a, b] : [b, a]); } out.push(g); t.splice(1, 0, t.pop()); }
    return out;
  }
  function newSeason(o) {
    const N = o.n || 6, per = o.per || 4, base = circle(N), sched = [];
    for (let k = 0; k < per; k++) for (const rd of base) sched.push(rd.map(g => (k % 2 ? [g[1], g[0]] : [g[0], g[1]])));
    const rec = []; for (let i = 0; i < N; i++) rec.push({ w: 0, l: 0, d: 0, rs: 0, ra: 0 });
    return { v: 1, n: N, inj: {}, rest: {}, seed: o.seed || 1, team: o.team | 0, per, inn: o.inn || 9, lvl: o.lvl || 5, dh: o.dh !== false, mercy: !!o.mercy, sched, round: 0, rec, st: {}, my: { lu: null, bench: null, pos: {} }, rot: 0, phase: 'regular', po: null, champ: -1, hist: [], done: 0 };
  }
  const rotated = (T, k) => { const sp = T.sp.slice(); const r = ((k % 5) + 5) % 5; return sp.slice(r).concat(sp.slice(0, r)); };
  function teamFor(league, S0, idx) {
    const T = JSON.parse(JSON.stringify(league[idx]));
    const k = idx === S0.team ? S0.rot : S0.round + idx;
    T.ps = rotated(T, k).concat(T.bp);
    if (idx === S0.team && S0.my.lu) {
      const all = {}; for (const h of T.lu.concat(T.bench)) all[h.id] = h;
      const lu = S0.my.lu.map(id => all[id]).filter(Boolean), bench = S0.my.bench.map(id => all[id]).filter(Boolean);
      if (lu.length === 9) { for (const h of lu) if (S0.my.pos[h.id]) h.pos = S0.my.pos[h.id]; T.lu = lu; T.bench = bench; }
    }
    applyHealth(S0, T);
    return T;
  }
  // ケガ人は出られない（ベンチの いちばんよい選手が かわりに入る）／つかれた先発はとばされ、つかれたリリーフははじめから球数がふえている
  function applyHealth(S0, T) {
    const inj = S0.inj || {}, rest = S0.rest || {};
    for (let i = 0; i < T.lu.length; i++) {
      const h = T.lu[i]; if (!inj[h.id] || h.isP) continue;
      let k = -1, best = -1; T.bench.forEach((q, j) => { if (!inj[q.id] && q.con + q.pow > best) { best = q.con + q.pow; k = j; } });
      if (k < 0) continue; const nw = T.bench.splice(k, 1)[0]; nw.pos = h.pos; T.lu[i] = nw; T.bench.push(h);
    }
    const sp = T.ps.slice(0, 5), bp = T.ps.slice(5), ok = sp.filter(p => !inj[p.id] && !rest[p.id]);
    const first = ok.length ? ok[0] : sp.filter(p => !inj[p.id])[0] || sp[0];
    T.ps = [first].concat(sp.filter(p => p !== first), bp);
    for (const p of bp) if (rest[p.id] || inj[p.id]) p.cnt = Math.max(p.cnt || 0, inj[p.id] ? 999 : 28);
    for (const p of sp) if (p !== first && (inj[p.id])) p.cnt = 999;
    return T;
  }
  function roundGames(S0) {
    if (S0.phase === 'regular') return S0.sched[S0.round] || [];
    if (S0.phase === 'playoff' && S0.po) { const g = S0.po.games; const [a, b] = S0.po.teams; return [g % 2 ? [b, a] : [a, b]]; }
    return [];
  }
  function gameSeed(S0, k) { return ((S0.seed * 7919 + S0.round * 131 + (S0.po ? S0.po.games * 17 : 0) + k * 7 + 1) >>> 0) % 2000000000 + 1; }
  function playSim(S0, league, a, b, k) {
    const S = E.newGame({ seed: gameSeed(S0, k), teams: [teamFor(league, S0, a), teamFor(league, S0, b)], innings: S0.inn, dh: S0.dh, mercy: S0.mercy });
    AI.playGame(S, [CFG.SEASON.SIM_LVL, CFG.SEASON.SIM_LVL]); return S;
  }
  function afterGameHealth(S0, S, ids) {
    const Q = CFG.SEASON; S0.inj = S0.inj || {}; S0.rest = S0.rest || {};
    const R = { rs: (S0.seed * 31 + S0.round * 977 + ids[0] * 13 + ids[1] * 7 + 5) | 0 };
    for (let t = 0; t < 2; t++) {
      const T = S.teams[t];
      for (const h of T.lu.concat(T.gone || [])) { if (h.isP) continue; if (!S0.inj[h.id] && E.rnd(R) < Q.INJ_HIT) S0.inj[h.id] = Q.INJ_LEN[0] + ((E.rnd(R) * (Q.INJ_LEN[1] - Q.INJ_LEN[0] + 1)) | 0); }
      T.ps.forEach((p, i) => {
        if (!p.cnt) return;
        if (!S0.inj[p.id] && E.rnd(R) < Q.INJ_PIT) S0.inj[p.id] = Q.INJ_LEN[0] + ((E.rnd(R) * (Q.INJ_LEN[1] - Q.INJ_LEN[0] + 1)) | 0);
        if (i === 0 && p.cnt >= Q.REST_NP_STARTER) S0.rest[p.id] = Q.REST_STARTER; else if (i > 0 && p.cnt >= Q.REST_NP_RELIEF) S0.rest[p.id] = Q.REST_RELIEF;
      });
    }
  }
  function tickHealth(S0) { for (const o of [S0.inj, S0.rest]) { if (!o) continue; for (const k of Object.keys(o)) { if (--o[k] <= 0) delete o[k]; } } }
  function addStat(S0, id, k, n) { const o = S0.st[id] || (S0.st[id] = {}); o[k] = (o[k] || 0) + n; }
  function applyGame(S0, S, a, b) {
    const ids = [a, b], r = S.result; if (!r) return false;
    for (let t = 0; t < 2; t++) {
      const idx = ids[t], T = S.teams[t];
      for (const h of T.lu.concat(T.bench, T.gone || [])) { if (h.isP) continue; const s = h.st; if (s.ab + s.bb + s.r + s.sb === 0) continue; for (const k of ['ab', 'h', 'd2', 'd3', 'hr', 'rbi', 'bb', 'k', 'r', 'sb']) if (s[k]) addStat(S0, h.id, k, s[k]); addStat(S0, h.id, 'g', 1); }
      for (const p of T.ps) { const s = p.st; if (!s.o && !s.np) continue; for (const k of ['o', 'h', 'r', 'er', 'bb', 'k', 'hr', 'np']) if (s[k]) addStat(S0, p.id, 'p' + k, s[k]); addStat(S0, p.id, 'pg', 1); }
    }
    afterGameHealth(S0, S, ids);
    if (S0.phase === 'regular') {
      const A = S0.rec[a], B = S0.rec[b]; A.rs += r.runs[0]; A.ra += r.runs[1]; B.rs += r.runs[1]; B.ra += r.runs[0];
      if (r.winner < 0) { A.d++; B.d++; } else if (r.winner === 0) { A.w++; B.l++; } else { B.w++; A.l++; }
    } else if (S0.phase === 'playoff' && S0.po) {
      const po = S0.po, wi = r.winner < 0 ? -1 : ids[r.winner]; po.games++; if (wi >= 0) po.w[po.teams.indexOf(wi)]++;
    }
    return true;
  }
  // じぶんのチームの試合いがいを CPU で進める（skipMine=false なら じぶんの試合も）。返り値：このラウンドの結果
  function simRound(S0, league, skipMine) {
    const gs = roundGames(S0), res = [];
    gs.forEach((g, k) => {
      const mine = g[0] === S0.team || g[1] === S0.team;
      if (mine && skipMine) return;
      const S = playSim(S0, league, g[0], g[1], k); applyGame(S0, S, g[0], g[1]); res.push({ a: g[0], b: g[1], ra: S.runs[0], rb: S.runs[1], mine });
    });
    return res;
  }
  function standings(S0) {
    const pct = r => (r.w + r.d * 0.5) / Math.max(1, r.w + r.l + r.d);
    return S0.rec.map((r, i) => Object.assign({ i }, r)).sort((x, y) => pct(y) - pct(x) || (y.rs - y.ra) - (x.rs - x.ra) || y.rs - x.rs || x.i - y.i).map((r, k) => Object.assign(r, { rank: k + 1, pct: pct(r) }));
  }
  // ラウンドがおわったあと：次のラウンドへ／決勝へ／おわり
  function advance(S0) {
    tickHealth(S0);
    if (S0.phase === 'regular') {
      S0.round++;
      if (S0.round >= S0.sched.length) { const st = standings(S0); S0.phase = 'playoff'; S0.po = { teams: [st[0].i, st[1].i], w: [0, 0], games: 0, need: Math.ceil(CFG.SEASON.PLAYOFF / 2) }; S0.reg = st.map(r => r.i); }
      S0.rot = (S0.rot + 1) % 5; return S0.phase;
    }
    if (S0.phase === 'playoff') {
      const po = S0.po, need = po.need;
      if (po.w[0] >= need || po.w[1] >= need || po.games >= CFG.SEASON.PLAYOFF + 2) {
        S0.champ = po.w[0] === po.w[1] ? po.teams[0] : (po.w[0] > po.w[1] ? po.teams[0] : po.teams[1]); S0.phase = 'done';
      } else S0.rot = (S0.rot + 1) % 5;
    }
    return S0.phase;
  }
  // 決勝にじぶんが出ないとき／最後まで自動で
  function simAll(S0, league) { let g = 0; while (S0.phase !== 'done' && g++ < 200) { simRound(S0, league, false); if (S0.phase === 'playoff') { /* simRound が1試合ぶん */ } advance(S0); } return S0; }
  function playoffMine(S0) { return S0.phase === 'playoff' && S0.po && S0.po.teams.includes(S0.team); }
  function leaders(S0, league, cat, n) {
    const rows = [], byId = {};
    for (const T of league) for (const h of T.lu.concat(T.bench, T.sp, T.bp)) byId[h.id] = { p: h, t: T.idx };
    for (const id in S0.st) {
      const s = S0.st[id], ref = byId[id]; if (!ref) continue;
      let v = null;
      if (cat === 'hr') v = s.hr || 0; else if (cat === 'rbi') v = s.rbi || 0; else if (cat === 'h') v = s.h || 0; else if (cat === 'sb') v = s.sb || 0;
      else if (cat === 'avg') { if ((s.ab || 0) >= 10 + (S0.round || 0) * 2) v = Math.round((s.h || 0) / s.ab * 1000) / 1000; }
      else if (cat === 'k') v = s.pk || 0;
      else if (cat === 'era') { if ((s.po || 0) >= 9) v = Math.round((s.per || 0) * 27 / s.po * 100) / 100; }
      if (v == null || (v === 0 && cat !== 'era' && cat !== 'avg')) continue;
      rows.push({ id, name: ref.p.name, team: ref.t, v });
    }
    rows.sort((a, b) => cat === 'era' ? a.v - b.v : b.v - a.v); return rows.slice(0, n || 5);
  }
  const API = { applyHealth, newSeason, teamFor, roundGames, simRound, applyGame, standings, advance, simAll, leaders, playoffMine, playSim, circle, gameSeed };
  root.DiamondSeason = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
