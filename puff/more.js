// ふわふわぱふ: the second set of rules, installed into engine.js: eight more copy abilities with their creatures, giant one-minute versions of
// four abilities, food and the shining candy, the computer partner, and the rooms of the boss run. Plain data and fixed steps only, like the engine.
(function (root) {
  'use strict';
  const AB2 = ['hammer', 'whip', 'wheel', 'gale', 'brolly', 'fist', 'sing', 'nap'];
  const DEF2 = {
    tonto: { w: 13, h: 12, hp: 2, ab: 'hammer', inh: 1 }, shuru: { w: 12, h: 12, hp: 1, ab: 'whip', inh: 1, fly: 1 }, kuruma: { w: 13, h: 12, hp: 1, ab: 'wheel', inh: 1 }, kaze: { w: 12, h: 13, hp: 1, ab: 'gale', inh: 1, fly: 1 },
    kasako: { w: 12, h: 13, hp: 1, ab: 'brolly', inh: 1, fly: 1 }, ponchi: { w: 12, h: 12, hp: 2, ab: 'fist', inh: 1 }, utako: { w: 12, h: 12, hp: 1, ab: 'sing', inh: 1, fly: 1 }, nemu: { w: 13, h: 11, hp: 1, ab: 'nap', inh: 1 },
  };
  const MOVES2 = {
    hammer: { up: { n: 'uHammer', t: 26 }, air: { n: 'aHammer', t: 46, lock: 1 }, chg: { n: 'cHammer', t: 34, lock: 1 } }, whip: { up: { n: 'uWhip', t: 22 }, air: { n: 'aWhip', t: 24 }, chg: { n: 'cWhip', t: 10 } }, wheel: {}, gale: {},
    brolly: { up: { n: 'uBrolly', t: 30 }, air: { n: 'aBrolly', t: 40, lock: 1 } }, fist: { up: { n: 'uFist', t: 26 }, air: { n: 'aFist', t: 28, lock: 1 }, chg: { n: 'cFist', t: 12 } }, sing: {}, nap: {},
  };
  // which newcomers live in which world
  const POOL = { 1: ['kasako', 'tonto'], 2: ['shuru', 'ponchi'], 3: ['kuruma', 'utako'], 4: ['kaze', 'kasako'], 5: ['nemu', 'ponchi'], 6: ['tonto', 'kuruma'], 7: ['shuru', 'kasako'], 8: ['ponchi', 'kuruma'], 9: ['utako', 'nemu'], 10: ['kaze', 'shuru'] };
  const GIANT = ['kiriri', 'bobo', 'tonto', 'piri'], SUP_T = 1200, LOLLY_T = 600, SONGS = 3;

  function install(I) {
    const { TS, B, T, DEF, ABS, MOVES, SOLID, tl, cx, cy, ov, ev, area, strike, affect, sockets, addPr, spawnIt, hurtEnemy, solid, K_FIRE, K_CUT, K_STONE, K_ICE, moveX, moveY, sn, startMove, MAXHP } = I;
    Object.assign(DEF, DEF2); ABS.push(...AB2); Object.assign(MOVES, MOVES2);
    const NEW = {}; AB2.forEach(k => { NEW[k] = 1; });

    // newcomers take the place of every third plain creature; food, a shining candy and one giant creature are put on the road
    function dress(L) {
      const m = /^(\d+)-(\d+)$/.exec(L.id || ''); if (!m) return; const w = +m[1], s = +m[2], pool = POOL[w]; if (!pool || s === 5) return;
      let n = 0; const plain = L.ents.filter(e => e.k === 'mogu' || e.k === 'pyoko').filter(e => !L.multi || e.y < 13);
      for (const e of plain) { n++; if (n % 3 === 2) { let k = pool[((n / 3) | 0) % 2]; if (DEF[k].fly && e.y < 2) k = pool[0]; e.k = k; if (DEF[k].fly) e.y = Math.max(1, e.y - 1); } }
      if (s === 3 || s === 7) { const c = L.ents.filter(e => GIANT.indexOf(e.k) >= 0 && e.x > L.W * 0.3) [0] || plain.filter(e => !DEF[e.k].fly).filter((e, i, a) => i === (a.length / 2 | 0))[0]; if (c) { if (GIANT.indexOf(c.k) < 0) c.k = GIANT[w % 4]; c.sup = 1; } }
      const coins = []; for (let x = 0; x < L.W; x++) for (let y = 0; y < Math.min(13, L.H); y++) if (L.t[y * L.W + x] === T.COIN) coins.push([x, y]);
      L.its = []; const put = (f, k) => { const c = coins[(coins.length * f) | 0]; if (!c || L.t[c[1] * L.W + c[0]] !== T.COIN) return; L.t[c[1] * L.W + c[0]] = T.AIR; L.nCoin--; L.its.push([k, c[0], c[1]]); };
      if (coins.length > 8) { put(0.25, 'cake'); put(0.5, 'cake'); put(0.8, s === 4 ? 'melon' : 'cake'); if (s === 2 || s === 4) put(0.6, 'lolly'); }
    }
    function start(S) { for (const q of S.L.its || []) spawnIt(S, q[0], q[1] * TS + 3, q[2] * TS + 3, { fix: 1, vy: 0, ab: q[3] || null }); }

    // ---- items
    function pick(S, p, it) {
      if (it.k === 'cake' || it.k === 'melon') { if (p.hp >= MAXHP && S.np < 2 && it.keep) return true; it.gone = 1; const n = it.k === 'melon' ? MAXHP : 2; for (const q of S.ps) if (!q.dead) q.hp = Math.min(MAXHP, q.hp + n); ev(S, 'yum', it.x + 5, it.y + 5, it.k); return true; }
      if (it.k === 'lolly') { it.gone = 1; p.lol = LOLLY_T; ev(S, 'lolly', it.x + 5, it.y + 5); return true; }
      if (it.k === 'ess') { if (p.ab === it.ab) return true; p.ab = it.ab; p.sup = 0; p.mv = null; p.mt = 0; p.flash = 24; p.held = null; it.wait = it.t + 50; S.copies++; S.abGot |= 1 << ABS.indexOf(it.ab); ev(S, 'copy', cx(p), cy(p), it.ab); return true; }
      if (it.k === 'candy' && p.id === 1 && S.pal && it.ab) { it.gone = 1; p.ab = it.ab; p.flash = 24; ev(S, 'copy', cx(p), cy(p), it.ab); return true; }
      return false;
    }

    // ---- the hero: runs before the move of the frame. Returns nothing; bends vx / vy
    function lose(S, p) { p.ab = null; p.mv = null; p.mt = 0; p.roll = 0; p.gal = 0; p.sng = 0; ev(S, 'drop', cx(p), cy(p), 'nap'); }
    function pre(S, p, m, edge) {
      if (p.sup > 0 && --p.sup === 0) ev(S, 'supend', cx(p), cy(p));
      if (p.ab === 'fire') for (const q of S.pr) if (q.k === 'dragon' && q.t % 3 === 0) affect(S, q.x, q.y, q.x + q.w, q.y + q.h, K_FIRE, 'burn');
      if (p.lol > 0) { p.lol--; for (const e of S.en) if (!e.dead && e.k !== 'taiho' && e.k !== 'gia' && ov(p, e)) hurtEnemy(S, e, 3, 'body'); }
      if (p.ab !== 'wheel') p.roll = 0; if (p.ab !== 'gale') p.gal = 0;
      if (p.zzz > 0) { // the nap: helpless, then half the hearts are back
        p.zzz--; p.vx = 0; p.vy = Math.min(3, p.vy + 0.1); if (p.zzz % 40 === 20) { p.hp = Math.min(MAXHP, p.hp + 1); ev(S, 'heart', cx(p), p.y); }
        if (p.zzz === 0) { lose(S, p); p.inv = 60; } return;
      }
      if (p.roll > 0) { // the wheel: fast, turns with a skid, stops at walls
        p.roll++; const d = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0); if (d && d !== p.face) { p.face = d; p.vx *= 0.2; } p.vx += p.face * 0.3; if (Math.abs(p.vx) > 3.2) p.vx = p.face * 3.2; p.puff = 0;
        if (p.roll % 5 === 0) { area(S, p, p.x - 4, p.y - 2, p.w + 8, p.h + 3, 2, 'wheel'); if (p.on) ev(S, 'dust', cx(p), p.y + p.h); }
        strike(S, p.x + (p.face > 0 ? p.w : -5), p.y, p.x + (p.face > 0 ? p.w + 5 : 0), p.y + p.h - 2);
        if (p.roll > 8 && (edge(B.ACT) || tl(S, Math.floor((p.face > 0 ? p.x + p.w + 2 : p.x - 2) / TS), Math.floor(cy(p) / TS)) && SOLID[tl(S, Math.floor((p.face > 0 ? p.x + p.w + 2 : p.x - 2) / TS), Math.floor(cy(p) / TS))])) { p.roll = 0; p.cd = 10; p.vx = p.face * 0.6; ev(S, 'clang', cx(p), cy(p)); }
      }
      if (p.gal > 0) { // the whirlwind: steer it anywhere for a second and a half; nothing can touch it
        p.gal--; p.inv = Math.max(p.inv, 4); const d = ((m & B.R) ? 1 : 0) - ((m & B.L) ? 1 : 0); p.vx += (d * 2.5 - p.vx) * 0.14; p.vy = (m & B.J) || (m & B.U) ? Math.max(-1.9, p.vy - 0.6) : Math.min(1.4, p.vy); p.puff = 0;
        if (p.gal % 8 === 0) area(S, p, p.x - 9, p.y - 10, p.w + 18, p.h + 12, 1, 'gale', K_CUT, 'cut'); if (p.gal === 0) p.cd = 14;
      }
      if (p.ab === 'brolly' && !p.on && !p.stun && !p.mt && p.vy > 0.75 && !(m & B.D)) { p.vy = 0.75; p.fallT = 0; p.dive = 0; } // the open umbrella: a slow fall, and it shelters the head
      if (p.ab === 'brolly') for (const q of S.pr) if (q.own === 1 && q.vy > 0.5 && q.k !== 'bolt' && q.k !== 'pillar' && ov({ x: p.x - 5, y: p.y - 12, w: p.w + 10, h: 12 }, q)) { q.t = 0; ev(S, 'pop', cx(q), cy(q)); }
    }
    const safe = p => p.lol > 0 || p.roll > 0 || p.gal > 0;

    // ---- the plain press of the button
    function use(S, p, held, ae, mo) {
      const a = p.ab;
      if (p.zzz > 0 || p.roll > 0 || p.gal > 0) return true;
      if (p.sup > 0) { if (ae && p.cd <= 0) startMove(S, p, { n: 'S' + (a === 'fire' || a === 'hammer' || a === 'spark' ? a : 'blade'), t: a === 'fire' ? 40 : 46, lock: 1 }); return !NEW[a] || true; }
      if (ae && p.run && p.on && p.cd <= 0) { const d = { blade: ['dBlade', 18], hammer: ['dHammer', 34], fist: ['dFist', 20], fire: ['dFire', 24], brolly: ['dBrolly', 20] }[a]; if (d) { startMove(S, p, { n: d[0], t: d[1], lock: 1 }); return true; } }
      return false;
    }
    function use2(S, p, held, ae, mo) {
      if (!NEW[p.ab]) return false; if (!ae || p.cd > 0) return true;
      const go = (n, t, lock) => startMove(S, p, { n, t, lock });
      switch (p.ab) {
        case 'hammer': go('nHammer', 26, 1); break; case 'whip': go('nWhip', 20); break; case 'brolly': go('nBrolly', 17); break;
        case 'fist': p.cmb = (p.cmb | 0) + 1; go(p.cmb % 4 === 0 ? 'kFist' : 'nFist', p.cmb % 4 === 0 ? 16 : 8); p.cd = p.cmb % 4 === 0 ? 20 : 9; break;
        case 'wheel': p.roll = 1; p.vx = p.face * 1.6; ev(S, 'roll', cx(p), cy(p)); break; case 'gale': p.gal = 90; ev(S, 'gale', cx(p), cy(p)); break;
        case 'sing': go('nSing', 56, 1); break; case 'nap': p.zzz = 200; break;
      }
      return true;
    }
    function box(p, f, x0, x1, y, h) { const x = cx(p); return f > 0 ? [x + x0, p.y + y, x1 - x0, h] : [x - x1, p.y + y, x1 - x0, h]; }
    // one frame of a move. t counts from 0. Returns true when the move belongs to this file
    function move(S, p, n, t, x, y, f) {
      const hit = (b, d, ab, k, e) => area(S, p, b[0], b[1], b[2], b[3], d, ab, k, e);
      switch (n) {
        case 'nHammer': p.vx = 0; if (t >= 11 && t <= 15 && t % 2) hit(box(p, f, 0, 30, -10, 26), 3, 'hammer', K_STONE, 'crack'); if (t === 13) { ev(S, 'thud', x + f * 22, p.y + p.h); if (p.on) S.shake = Math.max(S.shake, 5); } break;
        case 'dHammer': p.vx = f * 2.3; if (t % 8 === 2) hit([x - 26, p.y - 4, 52, 18], 2, 'hammer', K_STONE, 'crack'); break;
        case 'uHammer': if (t === 3) p.vy = -3.1; if (t > 2 && t < 16 && t % 5 === 0) hit([x - 14, p.y - 22, 30, 34], 3, 'hammer', K_STONE, 'crack'); break;
        case 'aHammer': if (t < 10) { p.vy = -0.7; p.vx *= 0.8; } else p.vy = Math.min(5, p.vy + 0.5); if (t > 9 && t % 4 === 0) hit([x - 12, y - 6, 24, 26], 3, 'hammer', K_STONE, 'crack'); if (t > 10 && p.on) { hit([x - 34, p.y - 4, 68, 20], 3, 'hammer', K_STONE, 'crack'); ev(S, 'quake', x, p.y + p.h); S.shake = 9; p.mt = 0; } break;
        case 'cHammer': p.vx = 0; if (t === 18) { hit(box(p, f, -6, 44, -22, 40), 6, 'hammer', K_STONE, 'crack'); affect(S, x + (f > 0 ? 0 : -46), p.y - 18, x + (f > 0 ? 46 : 0), p.y + p.h, K_FIRE, 'burn'); ev(S, 'boom', x + f * 28, y); S.shake = 14; } break;
        case 'nWhip': { const a = -1.5 + t / 20 * 2.3, r = 16 + 12 * Math.sin(Math.min(1, t / 12) * 1.57); if (t % 4 === 1) for (let i = 1; i <= 3; i++) { const q = r * i / 3; hit([x + f * sn(a + 1.571) * q - 7, y + sn(a) * q - 7, 14, 14], 1, 'whip'); } if (t % 5 === 0) sockets(S, x + f * 22, y, 16); break; }
        case 'uWhip': if (t % 5 === 1) { hit([x - 9, p.y - 46, 18, 48], 1, 'whip'); sockets(S, x, p.y - 20, 18); sockets(S, x, p.y - 38, 14); } break;
        case 'aWhip': p.vy = Math.min(p.vy, 0.6); if (t % 6 === 1) { hit([x - 24, p.y + 4, 48, 34], 1, 'whip'); sockets(S, x, p.y + 24, 18); } break;
        case 'cWhip': if (t === 0) addPr(S, 'zball', { x: f > 0 ? p.x + p.w : p.x - 14, y: y - 7, w: 14, h: 14, vx: f * 2.6, t: 70, dmg: 3, who: p.id, ab: 'whip' }); break;
        case 'nBrolly': if (t === 3 || t === 9) hit(box(p, f, 2, 27, -6, 22), 2, 'brolly'); break;
        case 'dBrolly': p.vx = f * 2.6; p.inv = Math.max(p.inv, 3); if (t % 6 === 1) hit(box(p, f, 0, 24, -6, 20), 2, 'brolly'); break;
        case 'uBrolly': if (t === 0) p.vy = -3.7; if (t % 6 === 1) hit([x - 13, p.y - 17, 26, 24], 2, 'brolly'); break;
        case 'aBrolly': p.vy = 4.2; p.vx = 0; if (t % 5 === 1) hit([x - 8, y, 16, 24], 2, 'brolly'); if (p.on && t > 2) { p.mt = 0; ev(S, 'quake', x, p.y + p.h); } break;
        case 'nFist': if (t === 2) { hit(box(p, f, 2, 23, -3, 16), 1, 'fist'); p.vx += f * 0.4; } break;
        case 'kFist': if (t === 4) { hit(box(p, f, 2, 28, -8, 22), 3, 'fist', K_STONE, 'crack'); p.vx = f * 1.6; } break;
        case 'dFist': p.vx = f * 3; if (t % 6 === 1) hit(box(p, f, 0, 18, -4, 16), 2, 'fist'); break;
        case 'uFist': if (t === 2) p.vy = -4; if (t > 1 && t < 18 && t % 4 === 0) hit([x - 9 + f * 5, p.y - 16, 22, 30], 2, 'fist'); break;
        case 'aFist': p.vx = f * 2.7; p.vy = 2.5; if (t % 5 === 1) hit(box(p, f, -2, 17, 0, 18), 2, 'fist'); if (p.on && t > 2) p.mt = 0; break;
        case 'cFist': if (t === 2) addPr(S, 'wave', { x: f > 0 ? p.x + p.w : p.x - 18, y: y - 9, w: 18, h: 18, vx: f * 3.4, t: 60, dmg: 4, who: p.id, ab: 'fist' }); break;
        case 'dBlade': p.vx = f * 3.3; if (t % 5 === 1) hit(box(p, f, 0, 28, -2, 14), 2, 'blade', K_CUT, 'cut'); break;
        case 'dFire': p.vx = f * 2.9; p.inv = Math.max(p.inv, 3); if (t % 5 === 0) hit([x - 12, y - 11, 24, 22], 2, 'fire', K_FIRE, 'burn'); break;
        case 'nSing': p.vx = 0; p.vy = Math.min(p.vy, 0.3); p.inv = Math.max(p.inv, 4); if (t === 0) { p.sng = (p.sng | 0) + 1; ev(S, 'sing', x, p.y, p.sng); }
          if (t === 24) { S.shake = 10; for (const e of S.en) if (!e.dead && Math.abs(cx(e) - x) < 190) { e.inv = 0; hurtEnemy(S, e, 3 + p.sng, 'sing'); } for (const q of S.pr) if (q.own === 1) q.t = 0; } if (t === 55 && p.sng >= SONGS) { lose(S, p); p.mv = { n: 'nSing', lock: 1, t: 56 }; } break;
        // ---- the giant ones
        case 'Sblade': p.vx = 0; p.vy = Math.min(p.vy, 0.4); p.inv = Math.max(p.inv, 4); if (t === 14 || t === 17) { hit(box(p, f, -20, 170, -70, 96), 8, 'blade', K_CUT, 'cut'); affect(S, x + (f > 0 ? 0 : -170), p.y - 64, x + (f > 0 ? 170 : 0), p.y + p.h - 1, K_STONE, 'crack'); S.shake = 18; ev(S, 'supcut', x + f * 80, y); } break;
        case 'Sfire': p.vx = 0; p.vy = Math.min(p.vy, 0.4); p.inv = Math.max(p.inv, 4); if (t === 12) { addPr(S, 'dragon', { x: f > 0 ? p.x : p.x - 44, y: y - 26, w: 52, h: 42, vx: f * 3.1, t: 100, dmg: 5, who: p.id, ab: 'fire' }); S.shake = 10; ev(S, 'boom', x, y); } break;
        case 'Shammer': p.vx = 0; p.vy = t < 14 ? -1.2 : Math.min(5, p.vy + 0.8); p.inv = Math.max(p.inv, 4); if (t === 26) { hit([x - 170, p.y - 60, 340, 90], 8, 'hammer', K_STONE, 'crack'); S.shake = 24; ev(S, 'quake', x, p.y + p.h); ev(S, 'boom', x + f * 30, y); } break;
        case 'Sspark': p.vx = 0; p.vy = Math.min(p.vy, 0.2); p.inv = Math.max(p.inv, 4); if (t > 8 && t % 6 === 0) { const q = x + f * (18 + ((t / 6 | 0) - 2) * 22); sockets(S, x, y, 34); hit([q - 13, p.y - 140, 26, 160], 4, 'spark', K_FIRE, 'burn'); for (let i = 0; i < 5; i++) sockets(S, q, p.y - i * 24, 18); ev(S, 'zap', q, y); S.shake = 6; } break;
        default: return false;
      }
      return true;
    }

    // ---- creatures
    function enemy(S, e, p, t) {
      const k = e.k; if (!DEF2[k]) return false;
      const near = Math.abs(cx(p) - cx(e)), wall = () => solid(S, Math.floor((e.x + (e.dir > 0 ? e.w + 1 : -1)) / TS), Math.floor(cy(e) / TS));
      const edge = () => { const fx = e.dir > 0 ? e.x + e.w + 2 : e.x - 2, q = tl(S, Math.floor(fx / TS), Math.floor((e.y + e.h + 2) / TS)); return !SOLID[q] && q !== T.ONEWAY; };
      if (DEF2[k].fly) {
        if (k === 'shuru') { e.x += e.dir * 0.25; e.y = e.oy + sn(t * 0.04 + e.ph) * 9; if (near < 60 && t % 100 === 60) { e.s = 26; e.dir = cx(p) < cx(e) ? -1 : 1; } if (e.s > 0) { e.s--; if (e.s % 8 === 4) for (const q of S.ps) if (!q.dead && ov({ x: e.dir > 0 ? e.x + e.w : e.x - 26, y: e.y - 4, w: 26, h: 20 }, q)) I.hurtP(S, q, cx(e), 1); } }
        else if (k === 'kaze') { e.x += e.dir * (near < 90 ? 1.3 : 0.5); e.y = e.oy + sn(t * 0.09 + e.ph) * 7; }
        else if (k === 'kasako') { e.y = e.oy + ((t * 0.35) % 34) - 17; e.x += sn(t * 0.05) * 0.5; if ((t * 0.35) % 34 < 0.35) e.y = e.oy - 17; }
        else { e.x += e.dir * 0.3; e.y = e.oy + sn(t * 0.05 + e.ph) * 12; if (near < 120 && t % 170 === 90) { ev(S, 'chirp', cx(e), e.y); addPr(S, 'orb', { own: 1, inh: 1, x: cx(e) - 4, y: e.y, w: 8, h: 8, vx: cx(p) < cx(e) ? -0.7 : 0.7, vy: 0, t: 150 }); } }
        if (k !== 'kasako' && (t % 150 === 0 || wall() || Math.abs(e.x - e.ox) > 48 && (e.x > e.ox) === (e.dir > 0))) e.dir = -e.dir;
        return true;
      }
      e.vy = Math.min(e.vy + 0.22, 3.4);
      if (k === 'tonto') { if (e.s > 0) { e.vx = 0; e.s--; if (e.s === 10) { ev(S, 'thud', cx(e) + e.dir * 12, e.y + e.h); for (const q of S.ps) if (!q.dead && ov({ x: e.dir > 0 ? cx(e) : cx(e) - 24, y: e.y - 8, w: 24, h: 22 }, q)) I.hurtP(S, q, cx(e), 1); } } else { e.vx = e.dir * 0.35; if (near < 30 && t % 50 === 0) { e.dir = cx(p) < cx(e) ? -1 : 1; e.s = 30; } } }
      else if (k === 'kuruma') e.vx = e.dir * (near < 110 && (cx(p) > cx(e)) === (e.dir > 0) ? 1.7 : 0.7);
      else if (k === 'ponchi') { if (near < 90) e.dir = cx(p) < cx(e) ? -1 : 1; e.vx = e.dir * (near < 90 ? 0.6 : 0.3); if (e.on && near < 60 && t % 70 === 0) e.vy = -2.8; }
      else e.vx = 0;
      if (Math.abs(e.x - e.ox) > 52 && (e.x > e.ox) === (e.vx > 0)) { e.dir = -e.dir; e.vx = -e.vx; } if (e.on && e.vx && edge()) { e.dir = -e.dir; e.vx = 0; }
      if (moveX(S, e)) e.dir = -e.dir; moveY(S, e);
      return true;
    }

    // ---- the computer partner: stays near, fights what is close, carries what you throw to it, comes when you are down
    function pal(S) {
      const h = S.ps[0], p = S.ps[1]; if (!p || p.dead || p.zzz > 0) return 0; const f = S.f; let m = 0;
      const go = d => { m |= d > 0 ? B.R : B.L; const fx = d > 0 ? p.x + p.w + 5 : p.x - 5, a = Math.floor(fx / TS), b = Math.floor((p.y + p.h - 2) / TS); const block = SOLID[tl(S, a, b)], g = [0, 1, 2].some(i => { const q = tl(S, a, b + 1 + i); return SOLID[q] || q === T.ONEWAY; }), bad = tl(S, a, b + 1) === T.WATER || tl(S, a, b) === T.SPIKE; if ((block || !g || bad) && f % 14 < 7) m |= B.J; };
      const dx = cx(h) - cx(p), dy = h.y - p.y;
      if (h.dead) { if (Math.abs(dx) > 8) go(dx); if (dy < -20 && f % 16 < 8) m |= B.J; return m; }
      const foe = Math.abs(dx) < 110 && S.en.filter(e => !e.dead && e.k !== 'taiho' && e.k !== 'gia' && e.k !== 'togeko' && Math.abs(cx(e) - cx(p)) < 64 && Math.abs(cy(e) - cy(p)) < 26).sort((a, b) => Math.abs(cx(a) - cx(p)) - Math.abs(cx(b) - cx(p)))[0];
      if (p.held) { if (f % 20 < 3) m |= p.held.ab && p.held.ab !== 'nap' ? B.SW : B.ACT; return m; }
      if (foe) { const d = cx(foe) - cx(p), far = Math.abs(d); if (!p.puff && (d > 0) !== (p.face > 0)) { go(d); return m; } if (!p.ab) { if (far < 56) return B.ACT; go(d); return m; } if (far > (p.ab === 'bomb' ? 60 : 24)) go(d); if (f % 34 < 3) m |= B.ACT; return m; }
      const boss = p.ab && S.en.find(e => !e.dead && (e.k === 'boss' || e.mid) && e.s !== 5 && Math.abs(cx(e) - cx(p)) < 260);
      if (boss) { const d = cx(boss) - cx(p), v = cy(boss) - cy(p), far = Math.abs(d); if (far > 26) go(d); else if ((d > 0) !== (p.face > 0) && far > 6) go(d); if (v < -20 && f % 14 < 7) m |= B.J; if (far < 46 && v > -52 && v < 40 && f % 26 < 3) m |= B.ACT | (v < -16 && far < 20 ? B.U : 0); return m; }
      const it = S.it.find(q => q.k === 'candy' && q.ab && !p.ab && Math.abs(q.x - p.x) < 120); if (it) { go(it.x - p.x); return m; }
      if (Math.abs(dx) > 30) { go(dx); if (Math.abs(dx) > 90) m |= B.RUN; }
      if (dy < -26 && f % 16 < 8) m |= B.J; else if (dy > 20 && p.on && Math.abs(dx) < 40) m |= B.D | (f % 20 < 3 ? B.J : 0);
      return m;
    }

    // ---- the boss run: a rest room (food that never comes back, two abilities to pick) and one arena per boss
    const ORDER = ['mush', 'lava', 'snowk', 'cloud', 'moon', 'gum', 'oct', 'cog', 'spook', 'nova'], THEME = { mush: 'meadow', lava: 'volcano', snowk: 'ice', cloud: 'sky', moon: 'castle', gum: 'candy', oct: 'sea', cog: 'factory', spook: 'mansion', nova: 'garden' };
    function shuffle(seed) { let r = seed >>> 0 || 1; const rnd = n => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return (r >>> 8) % n; }; const a = ORDER.slice(0, 9); for (let i = 8; i > 0; i--) { const j = rnd(i + 1), q = a[i]; a[i] = a[j]; a[j] = q; } a.splice(4, 0, 'oni'); a.push('nova'); return { list: a, rnd }; }
    const N0 = { ja: 'かちぬき ボスラッシュ', en: 'Boss Run' }, blank = (w) => Array.from({ length: 13 }, (_, y) => y >= 11 ? '#'.repeat(w) : '#' + ' '.repeat(w - 2) + '#').map(r => r.split(''));
    function restRoom(food, abs, theme) {
      const r = blank(26); r[10][3] = 'P'; r[10][22] = 'G'; const its = food.map((k, i) => [k, 8 + i, 6]); abs.forEach((a, i) => its.push(['ess', 10 + i * 5, 10, a])); for (let x = 7; x < 15; x++) r[8][x] = '=';
      return { id: 'rest', theme: theme || 'meadow', name: N0, hint: N0, rows: r.map(q => q.join('')), route: [], its, startAt: [3, 10] };
    }
    function arenaRoom(bk, theme) {
      const w = 24, r = blank(w); for (let x = 4; x < 8; x++) r[8][x] = '='; for (let x = w - 8; x < w - 4; x++) r[8][x] = '='; r[10][w - 6] = bk === 'oni' ? 'E' : 'W'; r[10][w - 2] = 'G';
      return { id: 'run-' + bk, theme: theme || THEME[bk] || 'factory', name: N0, hint: N0, rows: r.map(q => q.join('')), route: [], boss: bk === 'oni' ? null : bk, arena: [TS * 2, TS * (w - 2) - 32], startAt: [3, 10], its: [] };
    }
    return { AB2, dress, start, pick, pre, safe, use, use2, move, enemy, pal, NEW, SUP_T, LOLLY_T, RUN: { ORDER, THEME, shuffle, restRoom, arenaRoom } };
  }
  const M = { install, AB2, DEF2, POOL };
  if (typeof module === 'object' && module && module.exports) module.exports = M;
  root.PuffMore = M;
})(typeof window !== 'undefined' ? window : globalThis);
