// ずつきサッカーの「育てる・集める・のぼる」ところ（M3）の中身。画面は使わない（node でもブラウザでも動く：window.HeadkickMeta）。
// ぜんぶ「かせぐだけ」：お金で買うものも、広告を見るごほうびも ない。数字は config.js の META にある。
// 状態 m は、ただの数字・文字・配列・オブジェクト（そのまま JSON で保存できる）。時刻（now）・日（dayKey＝JSTの20261218）・週（weekKey）・乱数（rng）は、外から渡す（テストで決まった結果にするため）。
(function (root) {
  'use strict';
  const E = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.HeadkickEngine;
  const C = E.C, M = C.META, CH = C.CHARS, SUPERS = E.SUPERS;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  const HOUR = 3600e3;
  function mkRng(seed) { let s = (seed | 0) || 1; const f = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.int = (a, b) => a + Math.floor(f() * (b - a + 1)); return f; }
  const charIdx = id => CH.findIndex(c => c.id === id);
  const rarOf = id => (CH[charIdx(id)] || CH[0]).rar;

  // ---------------------------------------------------------------- 作る・読む
  function newMeta(now) {
    const m = { v: 1, coin: M.START.coin, gem: M.START.gem, emer: M.START.emer, tix: M.START.tix, tixAt: now || 0, fans: 0, lg: 0, br: 0, lp: 0, wk: { k: 0, lp: 0, got: 0 },
      own: {}, en: {}, sd: {}, cos: {}, eq: {}, sk: {}, ch: [], fp: 0, ms: { k: 0, l: [], b: 0 }, cal: { next: 0, last: 0 }, cr: { n: 0, ms: 0 }, ev: { k: 0, g: 0, got: 0 }, potm: { k: 0, used: 0 }, win: 0, st: { lm: 0, lw: 0, cm: 0, cw: 0, packs: 0, up: 0, potm: 0, best: 0 } };
    for (const id of M.START.chars) m.own[id] = { lv: 1, cards: 0 };
    for (const id of M.START.sups) m.sd[id] = { dup: 0, lv: 0 };
    return m;
  }
  function sanitize(o, now) {
    const m = newMeta(now); if (!o || typeof o !== 'object') return m;
    for (const k of ['coin', 'gem', 'emer', 'tix', 'fans', 'lp', 'fp', 'tixAt', 'win']) m[k] = Math.max(0, num(o[k], m[k]));
    m.coin = Math.min(m.coin, 1e9); m.gem = Math.min(m.gem, 1e6); m.tix = Math.min(m.tix, 999);
    m.lg = clamp(num(o.lg, 0) | 0, 0, M.LEAGUES.length - 1); m.br = clamp(num(o.br, 0) | 0, 0, M.BRACKETS - 1);
    if (o.wk) m.wk = { k: num(o.wk.k, 0), lp: Math.max(0, num(o.wk.lp, 0)), got: num(o.wk.got, 0) | 0 };
    if (o.own && typeof o.own === 'object') { m.own = {}; for (const id of Object.keys(o.own)) if (charIdx(id) >= 0) m.own[id] = { lv: clamp(num(o.own[id].lv, 1) | 0, 1, M.UP.max), cards: Math.max(0, num(o.own[id].cards, 0) | 0) }; }
    for (const id of M.START.chars) if (!m.own[id]) m.own[id] = { lv: 1, cards: 0 };
    if (o.en && typeof o.en === 'object') for (const id of Object.keys(o.en)) if (m.own[id]) m.en[id] = { e: clamp(num(o.en[id].e, M.ENERGY.max) | 0, 0, M.ENERGY.max), t: num(o.en[id].t, 0) };
    if (o.sd && typeof o.sd === 'object') { m.sd = {}; for (const id of Object.keys(o.sd)) if (E.SUP_IDX[id] != null) m.sd[id] = { dup: Math.max(0, num(o.sd[id].dup, 0) | 0), lv: clamp(num(o.sd[id].lv, 0) | 0, 0, M.SUPUP.max) }; }
    for (const id of M.START.sups) if (!m.sd[id]) m.sd[id] = { dup: 0, lv: 0 };
    const items = new Set(cosItems().map(x => x.id));
    if (o.cos && typeof o.cos === 'object') for (const id of Object.keys(o.cos)) if (items.has(id)) m.cos[id] = clamp(num(o.cos[id], 0) | 0, 0, 99);
    if (o.eq && typeof o.eq === 'object') for (const id of Object.keys(o.eq)) if (m.own[id] && o.eq[id] && typeof o.eq[id] === 'object') {
      const e = {}; for (const sl of M.COS.slots) if (items.has(o.eq[id][sl.id]) && m.cos[o.eq[id][sl.id]]) e[sl.id] = o.eq[id][sl.id];
      e.sk = Array.isArray(o.eq[id].sk) ? o.eq[id].sk.filter(x => /^[a-z]+[1-3]$/.test(String(x))).slice(0, 2) : []; m.eq[id] = e;
    }
    if (o.sk && typeof o.sk === 'object') for (const t of M.SKILL.types) if (Array.isArray(o.sk[t])) m.sk[t] = [0, 1, 2].map(i => Math.max(0, num(o.sk[t][i], 0) | 0));
    if (Array.isArray(o.ch)) m.ch = o.ch.filter(c => c && M.CHESTS[c.t] && c.t !== 'free').slice(0, M.CHEST_SLOTS).map(c => ({ t: c.t, at: num(c.at, 0) }));
    if (o.ms && typeof o.ms === 'object') m.ms = { k: num(o.ms.k, 0), b: o.ms.b ? 1 : 0, l: Array.isArray(o.ms.l) ? o.ms.l.slice(0, 3).filter(x => x && M.MISSIONS.some(q => q.id === x.id)).map(x => ({ id: x.id, n: Math.max(0, num(x.n, 0) | 0), got: x.got ? 1 : 0 })) : [] };
    if (o.cal) m.cal = { next: clamp(num(o.cal.next, 0) | 0, 0, M.CALENDAR.length - 1), last: num(o.cal.last, 0) };
    if (o.cr) m.cr = { n: clamp(num(o.cr.n, 0) | 0, 0, M.CAREER.stages), ms: num(o.cr.ms, 0) | 0 };
    if (o.ev) m.ev = { k: num(o.ev.k, 0), g: Math.max(0, num(o.ev.g, 0) | 0), got: num(o.ev.got, 0) | 0 };
    if (o.potm) m.potm = { k: num(o.potm.k, 0), used: Math.max(0, num(o.potm.used, 0) | 0) };
    if (o.st && typeof o.st === 'object') for (const k of Object.keys(m.st)) m.st[k] = Math.max(0, num(o.st[k], 0) | 0);
    return m;
  }

  // ---------------------------------------------------------------- コスチューム・スキルカード・ステータス
  function cosItems() { const out = []; M.COS.sets.forEach((s, si) => M.COS.slots.forEach(sl => out.push({ id: s.id + '_' + sl.id, set: s.id, si, slot: sl.id }))); return out; }
  const cosInfo = id => { const x = cosItems().find(q => q.id === id); return x || null; };
  function cosBonus(m, charId) {
    const b = [0, 0, 0, 0], e = m.eq[charId] || {}; let setN = {};
    for (const sl of M.COS.slots) {
      const id = e[sl.id]; if (!id || !m.cos[id]) continue; const it = cosInfo(id); if (!it) continue; const v = M.COS.sets[it.si].v;
      if (sl.st >= 0) b[sl.st] += v; else for (let i = 0; i < 4; i++) b[i] += Math.round(v / 2);
      setN[it.set] = (setN[it.set] || 0) + 1;
    }
    for (const k of Object.keys(setN)) if (setN[k] === M.COS.slots.length) for (let i = 0; i < 4; i++) b[i] += M.COS.setBonus;
    return b;
  }
  // 見た目用：5部位ごとの セットの番号（そうびしていなければ -1）
  function cosArray(m, charId) { const e = m.eq[charId] || {}; return M.COS.slots.map(sl => { const it = e[sl.id] && m.cos[e[sl.id]] ? cosInfo(e[sl.id]) : null; return it ? it.si : -1; }); }
  function botCos(n, maxSet, rng) { const a = [-1, -1, -1, -1, -1]; let k = 0; while (k < n) { const i = Math.floor(rng() * 5); if (a[i] < 0) { a[i] = Math.floor(rng() * (maxSet + 1)); k++; } } return a; }
  function skillList(m, charId) { return ((m.eq[charId] && m.eq[charId].sk) || []).map(x => { const t = /^([a-z]+)([1-3])$/.exec(x); return t ? [t[1], +t[2]] : null; }).filter(Boolean); }
  function skillBonus(m, charId) {
    const b = { st: [0, 0, 0, 0], coin: 0, fan: 0, dur: 0 }, S = M.SKILL, idx = { spd: 0, jmp: 1, sht: 2, siz: 3 };
    for (const [t, s] of skillList(m, charId)) { if (t in idx) b.st[idx[t]] += S.stat[s - 1]; else if (t === 'coin') b.coin += S.pct[s - 1]; else if (t === 'fan') b.fan += S.pct[s - 1]; else if (t === 'dur') b.dur += S.dur[s - 1]; }
    return b;
  }
  // ほんとうに使うステータス（はやさ・ジャンプ・シュート・おおきさ。1〜100）
  function charStats(m, id) {
    const c = CH[charIdx(id)] || CH[0], o = m.own[id], lv = o ? o.lv : 1, g = M.UP.gain[c.rar] * (lv - 1), cb = cosBonus(m, id), sb = skillBonus(m, id);
    return c.st.map((v, i) => clamp(Math.round(v + g + cb[i] + sb.st[i]), 1, 100));
  }
  const power = (m, id) => charStats(m, id).reduce((a, b) => a + b, 0);
  function teamPower(m) { const ids = Object.keys(m.own); return ids.length ? Math.round(ids.reduce((a, id) => a + power(m, id), 0) / ids.length) : 0; }

  // ---------------------------------------------------------------- げんき・しあい券（時間でもどる。ゆるめ）
  function energyNow(m, id, now) {
    const r = m.en[id]; if (!r) return M.ENERGY.max;
    const step = M.ENERGY.regenMin * 60000, add = Math.floor(Math.max(0, now - r.t) / step);
    return Math.min(M.ENERGY.max, r.e + add);
  }
  function energyIn(m, id, now) { const r = m.en[id]; if (!r || energyNow(m, id, now) >= M.ENERGY.max) return 0; const step = M.ENERGY.regenMin * 60000; return step - ((now - r.t) % step); }
  function spendEnergy(m, id, now) {
    const e = energyNow(m, id, now); if (e < M.ENERGY.cost) return false;
    const step = M.ENERGY.regenMin * 60000, r = m.en[id];
    m.en[id] = { e: e - M.ENERGY.cost, t: (r && e < M.ENERGY.max) ? r.t + Math.floor(Math.max(0, now - r.t) / step) * step : now }; return true;
  }
  function refillEnergy(m, id, now) { if (m.gem < M.ENERGY.gemRefill || energyNow(m, id, now) >= M.ENERGY.max) return false; m.gem -= M.ENERGY.gemRefill; m.en[id] = { e: M.ENERGY.max, t: now }; return true; }
  function tixNow(m, now) { const step = M.TICKET.regenMin * 60000; if (m.tix >= M.TICKET.max) { m.tixAt = now; return m.tix; } const add = Math.floor(Math.max(0, now - m.tixAt) / step); if (add > 0) { m.tix = Math.min(M.TICKET.max, m.tix + add); m.tixAt += add * step; if (m.tix >= M.TICKET.max) m.tixAt = now; } return m.tix; }
  function spendTix(m, now) { if (tixNow(m, now) < 1) return false; if (m.tix >= M.TICKET.max) m.tixAt = now; m.tix--; return true; }

  // ---------------------------------------------------------------- スタジアム・ひっさつ
  const stadiumsOpen = m => C.STAGES.filter(s => s.fans <= m.fans).length;
  const stageOpen = (m, i) => C.STAGES[i] && C.STAGES[i].fans <= m.fans;
  function slotsOf(m) { let n = C.SUP.slotsDefault; for (const i of M.SLOT_AT) if (stageOpen(m, i)) n++; return Math.min(n, C.SUP.slotsMax); }
  function supsOwned(m) {
    const set = new Set(Object.keys(m.sd)); for (const k of Object.keys(M.STAGE_SUP)) if (stageOpen(m, +k)) set.add(M.STAGE_SUP[k]);
    return SUPERS.map(s => s.id).filter(id => set.has(id));
  }
  function supLv(m, id, ch) { const s = m.sd[id]; return (s ? s.lv : 0) + (ch ? skillBonus(m, ch).dur : 0); }

  // ---------------------------------------------------------------- カード・パック
  function addCards(m, id, n) {
    if (!m.own[id]) { m.own[id] = { lv: 1, cards: Math.max(0, n - 1) }; return true; }
    m.own[id].cards += n; return false;
  }
  function addSkill(m, t, s) { if (!m.sk[t]) m.sk[t] = [0, 0, 0]; m.sk[t][s - 1]++; }
  function addCos(m, id) { m.cos[id] = (m.cos[id] || 0) + 1; }
  function addSup(m, id) { if (!m.sd[id] && !supsOwned(m).includes(id)) { m.sd[id] = { dup: 0, lv: 0 }; return true; } if (!m.sd[id]) m.sd[id] = { dup: 0, lv: 0 }; else m.sd[id].dup++; return false; }
  function rollRar(w, rng) { let t = 0; for (const x of w) t += x; let r = rng() * t; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; }
  function rollChar(w, rng) { const rar = rollRar(w, rng), pool = CH.filter(c => c.rar === rar); return (pool.length ? pool : CH.filter(c => c.rar === 0))[Math.floor(rng() * (pool.length || 1))].id; }
  // パックの中身をきめる（まだ もらわない）→ applyDrops でもらう
  function rollChest(type, rng) {
    const d = M.CHESTS[type], out = [];
    out.push({ k: 'coin', n: rng.int(d.coin[0], d.coin[1]) });
    for (let i = 0; i < d.cards; i++) { if (d.cardP != null && rng() >= d.cardP) continue; out.push({ k: 'card', id: rollChar(d.rar, rng) }); }
    if (rng() < d.skill) { const t = M.SKILL.types[Math.floor(rng() * M.SKILL.types.length)]; out.push({ k: 'skill', t, s: type === 'big' || type === 'mega' ? (rng() < 0.3 ? 2 : 1) : 1 }); if (type === 'mega' && rng() < 0.4) out.push({ k: 'skill', t: M.SKILL.types[Math.floor(rng() * M.SKILL.types.length)], s: 2 }); }
    if (rng() < d.cos) { const items = cosItems(); out.push({ k: 'cos', id: items[Math.floor(rng() * items.length)].id }); }
    if (rng() < d.sup) out.push({ k: 'sup', id: SUPERS[Math.floor(rng() * SUPERS.length)].id });
    if (d.gem && rng() < d.gem[2]) out.push({ k: 'gem', n: rng.int(d.gem[0], d.gem[1]) });
    return out;
  }
  function applyDrops(m, drops) {
    const notes = [];
    for (const d of drops) {
      if (d.k === 'coin') m.coin += d.n; else if (d.k === 'gem') m.gem += d.n; else if (d.k === 'tix') m.tix = Math.min(M.TICKET.max + 90, m.tix + d.n); else if (d.k === 'emer') m.emer += d.n;
      else if (d.k === 'card') { if (addCards(m, d.id, 1)) notes.push({ k: 'newchar', id: d.id }); }
      else if (d.k === 'skill') addSkill(m, d.t, d.s); else if (d.k === 'cos') addCos(m, d.id); else if (d.k === 'sup') { if (addSup(m, d.id)) notes.push({ k: 'newsup', id: d.id }); }
    }
    return notes;
  }
  function addChest(m, type, now) {
    if (m.ch.length >= M.CHEST_SLOTS) { m.coin += Math.round((M.CHESTS[type].coin[0] + M.CHESTS[type].coin[1]) / 2); return false; }
    m.ch.push({ t: type, at: now + M.CHESTS[type].h * HOUR }); return true;
  }
  const chestLeft = (c, now) => Math.max(0, c.at - now);
  const skipCost = (c, now) => Math.ceil(chestLeft(c, now) / HOUR) * M.SKIP_GEM_PER_H;
  function openChest(m, i, rng, now, skip) {
    const c = m.ch[i]; if (!c) return null;
    if (chestLeft(c, now) > 0) { const cost = skipCost(c, now); if (!skip || m.gem < cost) return null; m.gem -= cost; }
    m.ch.splice(i, 1); const drops = rollChest(c.t, rng), notes = applyDrops(m, drops); m.st.packs++; return { type: c.t, drops, notes };
  }
  const freePackReady = (m, now) => now - m.fp >= M.FREE_PACK_H * HOUR;
  const freePackIn = (m, now) => Math.max(0, m.fp + M.FREE_PACK_H * HOUR - now);
  function claimFreePack(m, rng, now) { if (!freePackReady(m, now)) return null; m.fp = now; const drops = rollChest('free', rng), notes = applyDrops(m, drops); m.st.packs++; return { type: 'free', drops, notes }; }
  function buyCosmetic(m, rng) { if (m.coin < M.COS.shopCoin) return null; m.coin -= M.COS.shopCoin; const items = cosItems(), it = items[Math.floor(rng() * items.length)]; addCos(m, it.id); return it.id; }

  // ---------------------------------------------------------------- 育てる
  function upgradeNeed(m, id) { const o = m.own[id]; if (!o || o.lv >= M.UP.max) return null; const c = CH[charIdx(id)]; return { cards: M.UP.cards[o.lv - 1], coin: Math.round(M.UP.coins[o.lv - 1] * M.UP.rarMul[c.rar]) }; }
  function upgradeChar(m, id) { const n = upgradeNeed(m, id); if (!n || m.own[id].cards < n.cards || m.coin < n.coin) return false; m.own[id].cards -= n.cards; m.coin -= n.coin; m.own[id].lv++; m.st.up++; return true; }
  function supUpNeed(m, id) { const s = m.sd[id]; if (!s || s.lv >= M.SUPUP.max) return null; return { dup: M.SUPUP.dup[s.lv], coin: M.SUPUP.coins[s.lv] }; }
  function upgradeSup(m, id) { const n = supUpNeed(m, id); if (!n || m.sd[id].dup < n.dup || m.coin < n.coin) return false; m.sd[id].dup -= n.dup; m.coin -= n.coin; m.sd[id].lv++; m.st.up++; return true; }
  function equipCos(m, charId, slot, itemId) {
    if (!m.own[charId] || !M.COS.slots.some(s => s.id === slot)) return false; const e = m.eq[charId] = m.eq[charId] || { sk: [] };
    if (!itemId) { delete e[slot]; return true; }
    const it = cosInfo(itemId); if (!it || it.slot !== slot || !m.cos[itemId]) return false;
    e[slot] = itemId; return true;
  }
  function skillFree(m, t, s) { let used = 0; for (const id of Object.keys(m.eq)) for (const [tt, ss] of skillList(m, id)) if (tt === t && ss === s) used++; return ((m.sk[t] || [0, 0, 0])[s - 1] | 0) - used; }
  function skillSlots(m, id) { const o = m.own[id]; if (!o || o.lv < M.SKILL.needLv) return 0; return o.lv >= M.SKILL.slot2Lv ? 2 : 1; }
  function equipSkill(m, charId, slotIdx, t, s) {
    if (slotIdx >= skillSlots(m, charId)) return false; const e = m.eq[charId] = m.eq[charId] || { sk: [] };
    if (!t) { e.sk.splice(slotIdx, 1); return true; }
    if (!M.SKILL.types.includes(t) || s < 1 || s > 3 || skillFree(m, t, s) < 1) return false;
    if (e.sk.some((x, i) => i !== slotIdx && x.replace(/\d/, '') === t)) return false;
    e.sk[slotIdx] = t + s; e.sk = e.sk.filter(Boolean); return true;
  }
  function mergeSkill(m, t, s) { const a = m.sk[t]; if (!a || s >= 3 || a[s - 1] - 0 < M.SKILL.mergeN || m.coin < M.SKILL.coins[s]) return false; if (skillFree(m, t, s) < M.SKILL.mergeN) return false; a[s - 1] -= M.SKILL.mergeN; a[s]++; m.coin -= M.SKILL.coins[s]; return true; }

  // ---------------------------------------------------------------- 試合のけっか：ファン・LP・ぽんコイン・パック
  const lpNeed = (lg, br) => M.LP.need[0] + M.LP.need[1] * lg + M.LP.need[2] * br;
  function fanFloor(m) { let f = 0; for (const s of C.STAGES) if (s.fans <= m.fans) f = s.fans; return f; }
  // r: { kind:'league'|'career'|'free'（ふつうの試合は使わない）, win, draw, gf, ga, oppLv, ch, stage, now }
  function applyMatch(m, r, rng) {
    const out = { fans: 0, lp: 0, coin: 0, promo: [], chests: [], opened: [], unlocked: [] };
    const win = !!r.win, draw = !!r.draw, sb = skillBonus(m, r.ch || ''), before = stadiumsOpen(m), beforeSlots = slotsOf(m);
    const league = r.kind === 'league';
    // ぽんコイン
    const base = M.MATCH_COIN.win[0] + M.MATCH_COIN.win[1] * (r.stage | 0) + M.MATCH_COIN.win[2] * (r.oppLv | 0), cm = win ? 1 : draw ? M.MATCH_COIN.draw : M.MATCH_COIN.loss;
    out.coin = Math.round(base * cm * (1 + sb.coin / 100)); m.coin += out.coin;
    if (league) {
      // ファン
      let f = win ? M.FANS.win + M.FANS.winLeague * m.lg + M.FANS.winOpp * (r.oppLv | 0) : draw ? M.FANS.draw : M.FANS.loss;
      if (f > 0) f = Math.round(f * (1 + sb.fan / 100)); f += M.FANS.goal * Math.max(0, r.gf | 0);
      const fl = fanFloor(m); const nf = Math.max(fl, m.fans + f); out.fans = nf - m.fans; m.fans = nf;
      // LP とブロック
      const d = win ? M.LP.win : draw ? M.LP.draw : M.LP.loss; out.lp = d; m.lp = Math.max(0, m.lp + d);
      let guard = 0;
      while (guard++ < 5 && m.lp >= lpNeed(m.lg, m.br)) {
        if (m.lg === M.LEAGUES.length - 1 && m.br === M.BRACKETS - 1) { m.lp = lpNeed(m.lg, m.br); break; }
        m.lp -= lpNeed(m.lg, m.br);
        if (m.br >= M.BRACKETS - 1) { m.lg++; m.br = 0; out.promo.push({ k: 'league', lg: m.lg }); } else { m.br++; out.promo.push({ k: 'bracket', lg: m.lg, br: m.br }); }
      }
      // ゆめリーグ（毎週）
      if (m.lg >= M.DREAM.unlockLeague || m.wk.lp > 0) m.wk.lp += Math.max(0, d);
      m.st.lm++; if (win) m.st.lw++;
    } else { if (r.kind === 'career') { m.st.cm++; if (win) m.st.cw++; } }
    // 連勝・パック
    if (win) m.win++; else m.win = 0; if (m.win > m.st.best) m.st.best = m.win;
    if (win && (league || r.kind === 'career')) {
      const D = M.CHEST_DROP.win; let t = null; const x = rng();
      if (x < D.mid) t = 'mid'; else if (x < D.mid + D.small) t = 'small';
      if (m.win > 0 && m.win % M.CHEST_DROP.streak === 0) t = M.CHEST_DROP.streakChest;
      if (out.promo.length) t = out.promo.some(q => q.k === 'league') ? M.CHEST_DROP.promoLeague : M.CHEST_DROP.promo;
      if (t) { addChest(m, t, r.now || 0); out.chests.push(t); }
    }
    for (let i = before; i < stadiumsOpen(m); i++) out.unlocked.push({ k: 'stage', i, sup: M.STAGE_SUP[i] || null });
    out.slots = slotsOf(m) - beforeSlots;
    return out;
  }

  // ---------------------------------------------------------------- リーグの相手・キャリアのボット・ゆめリーグ・イベント
  function leagueOpp(m, rng) {
    const lv = clamp(1 + m.lg * 2 + Math.floor(m.br / 8) + rng.int(-1, 1), 1, 10), pool = CH.filter(c => c.rar <= Math.min(4, 1 + m.lg)), c = pool[Math.floor(rng() * pool.length)], boost = Math.floor((m.lg * M.BRACKETS + m.br) / 6);
    return { lv, ch: c.id, st: c.st.map(v => clamp(v + boost, 1, 100)), stage: stageForMatch(m, rng), cos: botCos(clamp(Math.floor((m.lg * M.BRACKETS + m.br) / 12), 0, 5), Math.min(4, m.lg + 1), rng) };
  }
  function stageForMatch(m, rng) { const open = []; for (let i = 0; i < C.STAGES.length; i++) if (stageOpen(m, i)) open.push(i); return open[Math.floor(rng() * open.length)]; }
  function careerBot(i, rng) { const lv = clamp(Math.ceil((i + 1) / 3), 1, 10), pool = CH.filter(c => c.rar <= Math.min(4, 1 + Math.floor(i / 8))), c = pool[Math.floor(rng() * pool.length)], boost = Math.floor(i / 2); return { lv, ch: c.id, st: c.st.map(v => clamp(v + boost, 1, 100)), stage: i % C.STAGES.length, cos: botCos(clamp(Math.floor(i / 6), 0, 5), Math.min(4, Math.floor(i / 7)), rng) }; }
  function careerClear(m, i) {
    if (i !== m.cr.n || i >= M.CAREER.stages) return null; m.cr.n++;
    const d = [{ k: 'coin', n: M.CAREER.firstCoin[0] + M.CAREER.firstCoin[1] * i }]; if ((i + 1) % M.CAREER.gemEvery === 0) d.push({ k: 'gem', n: M.CAREER.gem }); if ((i + 1) % M.CAREER.emerEvery === 0) d.push({ k: 'emer', n: M.CAREER.emer }); applyDrops(m, d); return d;
  }
  function milestoneReady(m) { const tp = teamPower(m), out = []; M.CAREER.milestones.forEach((v, i) => { if (tp >= v && !((m.cr.ms >> i) & 1)) out.push(i); }); return out; }
  function rewardDrops(r) { const d = []; if (r.coin) d.push({ k: 'coin', n: r.coin }); if (r.gem) d.push({ k: 'gem', n: r.gem }); if (r.emer) d.push({ k: 'emer', n: r.emer }); if (r.tix) d.push({ k: 'tix', n: r.tix }); return d; }
  function claimMilestone(m, i, now) { if (!milestoneReady(m).includes(i)) return null; m.cr.ms |= 1 << i; const r = M.CAREER.msReward[i]; applyDrops(m, rewardDrops(r)); if (r.chest) addChest(m, r.chest, now || 0); return r; }
  function ensureWeek(m, wk) { if (m.wk.k !== wk) m.wk = { k: wk, lp: 0, got: 0 }; if (m.ev.k !== wk) m.ev = { k: wk, g: 0, got: 0 }; }
  function eventGoals(m, wk, g) { ensureWeek(m, wk); m.ev.g += clamp(g | 0, 0, M.EVENT.goalCapPerMatch); }
  function claimEvent(m, i, wk, now) { ensureWeek(m, wk); if (i < 0 || i >= M.EVENT.tiers.length || m.ev.g < M.EVENT.tiers[i] || ((m.ev.got >> i) & 1)) return null; m.ev.got |= 1 << i; const r = M.EVENT.rewards[i]; applyDrops(m, rewardDrops(r)); if (r.chest) addChest(m, r.chest, now || 0); return r; }
  function claimDream(m, i, wk, now) { ensureWeek(m, wk); if (m.lg < M.DREAM.unlockLeague || m.wk.lp < M.DREAM.tiers[i] || ((m.wk.got >> i) & 1)) return null; m.wk.got |= 1 << i; addChest(m, M.DREAM.chests[i], now || 0); return M.DREAM.chests[i]; }

  // ---------------------------------------------------------------- みどり石のおみせ（かせいだ通貨だけ）
  const shopItems = () => M.SHOP.items;
  const cosCost = id => { const it = cosInfo(id); return it ? M.SHOP.cosEmer[it.si] : null; };
  function buyCos(m, id) { const c = cosCost(id); if (c == null || m.emer < c) return false; m.emer -= c; addCos(m, id); return true; }
  function buyShop(m, id, now, rng) {
    const it = M.SHOP.items.find(x => x.id === id); if (!it) return null;
    if (it.emer && m.emer < it.emer) return null; if (it.coin && m.coin < it.coin) return null;
    if (it.emer) m.emer -= it.emer; if (it.coin) m.coin -= it.coin;
    if (id === 'drink') { for (const cid of Object.keys(m.own)) m.en[cid] = { e: M.ENERGY.max, t: now }; return { k: 'drink' }; }
    if (id === 'tix3') { m.tix = Math.min(M.TICKET.max + 90, m.tix + 3); return { k: 'tix' }; }
    if (id === 'coins') { m.coin += it.coinGet; return { k: 'coin' }; }
    const type = id === 'bigpack' ? 'big' : 'small', drops = rollChest(type, rng), notes = applyDrops(m, drops); m.st.packs++; return { k: 'pack', type, drops, notes };
  }

  // ---------------------------------------------------------------- まいにちミッション・ログインカレンダー
  function ensureMissions(m, dayKey) {
    if (m.ms.k === dayKey && m.ms.l.length === 3) return false;
    const rng = mkRng(dayKey * 7 + 3), pool = M.MISSIONS.slice(), out = [], evs = new Set();
    while (out.length < 3 && pool.length) { const q = pool.splice(Math.floor(rng() * pool.length), 1)[0]; if (evs.has(q.ev)) continue; evs.add(q.ev); out.push({ id: q.id, n: 0, got: 0 }); }
    m.ms = { k: dayKey, l: out, b: 0 }; return true;
  }
  const missionDef = id => M.MISSIONS.find(q => q.id === id);
  function missionEvent(m, ev, n) { for (const x of m.ms.l) { const q = missionDef(x.id); if (q && q.ev === ev && x.n < q.goal) x.n = Math.min(q.goal, x.n + (n == null ? 1 : n)); } }
  function claimMission(m, i, now) { const x = m.ms.l[i]; if (!x || x.got) return null; const q = missionDef(x.id); if (!q || x.n < q.goal) return null; x.got = 1; applyDrops(m, rewardDrops(q.r)); return q.r; }
  const missionsAllDone = m => m.ms.l.length === 3 && m.ms.l.every(x => x.got);
  function claimMissionBonus(m, now) { if (!missionsAllDone(m) || m.ms.b) return null; m.ms.b = 1; m.gem += M.MISSION_BONUS.gem; m.emer += M.MISSION_BONUS.emer || 0; addChest(m, M.MISSION_BONUS.chest, now || 0); return M.MISSION_BONUS; }
  const canLogin = (m, dayKey) => m.cal.last !== dayKey;
  function claimLogin(m, dayKey, now) {
    if (!canLogin(m, dayKey)) return null; const r = M.CALENDAR[m.cal.next]; applyDrops(m, rewardDrops(r)); if (r.chest) addChest(m, r.chest, now || 0); if (r.chest2) addChest(m, r.chest2, now || 0);
    const day = m.cal.next + 1; m.cal.last = dayKey; m.cal.next = (m.cal.next + 1) % M.CALENDAR.length; return { day, r };
  }

  // ---------------------------------------------------------------- 試合のMVP（カードえらび）
  const potmFree = (m, dayKey) => m.potm.k !== dayKey;
  function potmStart(m, dayKey, useGem) {
    if (potmFree(m, dayKey)) m.potm = { k: dayKey, used: 1 }; else if (useGem && m.gem >= M.POTM.extraGem) { m.gem -= M.POTM.extraGem; m.potm.used++; } else return null;
    m.st.potm++; return { round: 0, pot: [], noRed: false, saved: false, over: false, cards: null };
  }
  function potmPrize(r, rng) {
    const P = M.POTM;
    if (r > 0 && r % 10 === 0) return { k: 'emer', n: 1 };
    if (r > 0 && r % P.prizeCardEvery === 0) return { k: 'card', id: rollChar([40, 40, 16, 3.5, 0.5], rng) };
    if (r % P.prizeGemEvery === 0) return { k: 'gem', n: 1 + (r >> 3) };
    return { k: 'coin', n: P.prizeCoin[0] + P.prizeCoin[1] * r + rng.int(0, 30) };
  }
  // つぎのラウンドの4まい（あたり3＋赤1。ジャックポットは 赤なし。赤のつぎは 赤なし）
  function potmNext(P, rng) {
    if (P.over || P.round >= M.POTM.rounds) { P.over = true; return null; }
    P.round++; const jackpot = P.round % M.POTM.jackpotEvery === 0, red = !(jackpot || P.noRed);
    const cards = []; for (let i = 0; i < 4; i++) cards.push({ red: false, prize: potmPrize(P.round + (jackpot ? 2 : 0), rng), up: false });
    if (red) cards[Math.floor(rng() * 4)] = { red: true, prize: null, up: false };
    P.cards = cards; P.jackpot = jackpot; P.noRed = false; return P;
  }
  function potmPick(P, i) {
    if (!P.cards || P.over) return null; const c = P.cards[i]; if (!c || c.up) return null; c.up = true;
    if (c.red) { P.lost = P.pot.slice(); P.pot = []; P.redHit = true; P.noRed = true; P.cards.forEach(x => { x.up = true; }); return { red: true }; }
    P.pot.push(c.prize); P.cards.forEach(x => { x.up = true; }); return { red: false, prize: c.prize };
  }
  function potmSave(m, P) { if (!P.redHit || P.saved || m.gem < M.POTM.redSaveGem) return false; m.gem -= M.POTM.redSaveGem; P.saved = true; P.pot = P.lost || []; P.lost = []; P.redHit = false; return true; }
  function potmCash(m, P) { const notes = applyDrops(m, P.pot); const got = P.pot.slice(); P.pot = []; P.over = true; return { got, notes }; }

  const api = {
    cosArray, mkRng, newMeta, sanitize, cosItems, cosInfo, cosBonus, skillList, skillBonus, charStats, power, teamPower, energyNow, energyIn, spendEnergy, refillEnergy, tixNow, spendTix,
    stadiumsOpen, stageOpen, slotsOf, supsOwned, supLv, addCards, addSkill, addCos, addSup, rollChest, applyDrops, addChest, chestLeft, skipCost, openChest, freePackReady, freePackIn, claimFreePack, buyCosmetic,
    upgradeNeed, upgradeChar, supUpNeed, upgradeSup, equipCos, equipSkill, skillFree, skillSlots, mergeSkill, lpNeed, applyMatch, leagueOpp, stageForMatch, careerBot, careerClear, milestoneReady, claimMilestone,
    ensureWeek, eventGoals, claimEvent, claimDream, ensureMissions, missionDef, missionEvent, claimMission, missionsAllDone, claimMissionBonus, canLogin, claimLogin,
    shopItems, cosCost, buyCos, buyShop, potmFree, potmStart, potmNext, potmPick, potmSave, potmCash, rewardDrops, fanFloor, META: M,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeadkickMeta = api;
})(typeof window !== 'undefined' ? window : globalThis);
