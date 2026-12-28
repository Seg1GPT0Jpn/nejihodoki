// ふわふわぱふ: all drawing. Everything is drawn with canvas paths (no image files): the cloud-creature "ぱふ", its helper "もこ", the creatures, bosses and ten worlds.
//   PuffArt.draw(ctx, S, { w, h, sc, dpr, t, theme, fx })   one frame of the stage (world pixels * sc)
//   PuffArt.Fx / PuffArt.feed(fx, S, snd)                    particles and the sound hooks for S.ev
(function (root) {
  'use strict';
  const E = root.PuffEngine || require('./engine.js'), SC = root.PuffScene || require('./scene.js');
  const T = E.T, TS = E.TS, MA = root.PuffMoreArt || require('./more-art.js');
  const TAU = Math.PI * 2;
  const THEMES = {
    meadow: { sky: ['#8fd3ff', '#eaf8ff'], far: '#c8ebb0', far2: '#a9dc95', top: '#6fcf7a', top2: '#58b25f', body: '#c98b57', dark: '#a56d3e', cloud: '#ffffff', water: '#4aa8ff', water2: '#9fd6ff', brick: '#d99a6a', snow: '#f6f6ff' },
    volcano: { sky: ['#3a1c33', '#e0663a'], far: '#5a2a30', far2: '#7a3a2c', top: '#8a5a48', top2: '#b0705a', body: '#5e3532', dark: '#3f2224', cloud: '#7a4a4a', water: '#ff7a1c', water2: '#ffd24a', brick: '#7a4440', snow: '#6b6260' },
    ice: { sky: ['#a9ddff', '#f4fcff'], far: '#d8f0ff', far2: '#bfe3f7', top: '#f4fbff', top2: '#cfe8f6', body: '#8dbfdc', dark: '#6a9ebd', cloud: '#ffffff', water: '#5aa8d8', water2: '#c8ecff', brick: '#9fcbe0', snow: '#ffffff' },
    sky: { sky: ['#5f9cff', '#dcedff'], far: '#e8f2ff', far2: '#cfe2ff', top: '#ffffff', top2: '#e3edff', body: '#c9d9f5', dark: '#a7bfe6', cloud: '#ffffff', water: '#8fb4ff', water2: '#dce8ff', brick: '#b6c8ee', snow: '#f4f6ff' },
    candy: { sky: ['#ffc2e2', '#fff4fa'], far: '#ffc9e4', far2: '#ffb0d6', top: '#ff9ccf', top2: '#ff7fbd', body: '#b9774a', dark: '#8d5632', cloud: '#ffffff', water: '#6b3a2a', water2: '#a8664a', brick: '#f0b6d6', snow: '#fff7fb' },
    sea: { sky: ['#0a3563', '#35aacd'], far: '#0f5683', far2: '#157ba5', top: '#3fcfa5', top2: '#26a888', body: '#2d5d7a', dark: '#1f4259', cloud: '#8fe2f4', water: '#1f84d6', water2: '#86d4ff', brick: '#3f7d9b', snow: '#dcf6ff' },
    factory: { sky: ['#413c4b', '#c4a56e'], far: '#5b5463', far2: '#756b6c', top: '#dcb55a', top2: '#b8923c', body: '#69646f', dark: '#46414e', cloud: '#a39da3', water: '#c45a1c', water2: '#ffb347', brick: '#8b8088', snow: '#c3bdc4' },
    mansion: { sky: ['#1a1030', '#51407a'], far: '#2b2147', far2: '#3b2d5e', top: '#93405a', top2: '#722e46', body: '#4b3652', dark: '#2f2139', cloud: '#6f5f93', water: '#3b7a63', water2: '#93e8b8', brick: '#5c4669', snow: '#d3cce6' },
    garden: { sky: ['#0f1538', '#3e3d8f'], far: '#232a66', far2: '#303c84', top: '#62e3a5', top2: '#40c28a', body: '#2f5070', dark: '#22394f', cloud: '#8e9eff', water: '#5b7cff', water2: '#cad6ff', brick: '#4b6c8c', snow: '#e9f1ff' },
    castle: { sky: ['#1d1646', '#6a4aa5'], far: '#3a2c70', far2: '#4c3a8c', top: '#cdaaff', top2: '#a98be0', body: '#4a3680', dark: '#33255e', cloud: '#7a64b8', water: '#8a5cff', water2: '#d8c2ff', brick: '#5c46a0', snow: '#d9d0f5' },
  };
  const OUT = '#5a3a4e';
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const circ = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  function starPath(c, x, y, R, r, n) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rad = i % 2 ? r : R; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); }
  const sn = E.sn;

  // ---------------- particles ----------------
  class Fx {
    constructor() { this.p = []; this.t = 0; }
    add(o) { if (this.p.length < 260) this.p.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 24, max: 24, col: '#fff', r: 2, k: 'dot' }, o, { max: o.life || 24 })); }
    burst(x, y, n, col, o) { o = o || {}; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + (i % 3) * 0.7, s = (o.sp || 1.4) * (0.5 + (i * 37 % 10) / 10); this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 0), g: o.g || 0.04, life: o.life || 26, col, r: o.r || 2, k: o.k || 'dot' }); } }
    update() { this.t++; const out = []; for (const q of this.p) { q.x += q.vx; q.y += q.vy; q.vy += q.g; q.life--; if (q.life > 0) out.push(q); } this.p = out; }
    draw(c) {
      for (const q of this.p) {
        const a = Math.max(0, q.life / q.max); c.globalAlpha = a; c.fillStyle = q.col;
        if (q.k === 'star') { starPath(c, q.x, q.y, q.r * 1.6, q.r * 0.7, 5); c.fill(); }
        else if (q.k === 'ring') { c.strokeStyle = q.col; c.lineWidth = 1.2; circ(c, q.x, q.y, q.r + (1 - a) * 14); c.stroke(); }
        else if (q.k === 'puff') { circ(c, q.x, q.y, q.r * (1.6 - a * 0.6)); c.fill(); }
        else { circ(c, q.x, q.y, q.r * (0.5 + a * 0.5)); c.fill(); }
      }
      c.globalAlpha = 1;
    }
  }
  const ABCOL = { fire: '#ff7a2a', spark: '#ffe03a', ice: '#7fd8ff', blade: '#cfd8e6', stone: '#9a9aa8', leaf: '#6fcf5a', bubble: '#7fe0ff', bomb: '#444a5a' }; Object.assign(ABCOL, MA.COL);
  function feed(fx, S, snd) {
    const sf = (n) => { if (snd) snd(n); };
    for (const e of S.ev) {
      const t = e[0], x = e[1], y = e[2], a = e[3];
      switch (t) {
        case 'jump': sf('jump'); fx.burst(x, y, 4, '#ffffff', { sp: 0.8, life: 14, k: 'puff', r: 2 }); break;
        case 'flap': sf('flap'); fx.burst(x, y + 4, 3, '#ffffff', { sp: 0.7, life: 12, k: 'puff', r: 2 }); break;
        case 'swim': sf('swim'); break;
        case 'inhale': sf('inhale'); break;
        case 'gulp': sf('gulp'); fx.burst(x, y, 6, '#ffe27a', { k: 'star', life: 20, sp: 1.2 }); break;
        case 'spit': sf('spit'); break;
        case 'copy': sf('copy'); fx.burst(x, y, 16, ABCOL[a] || '#fff', { k: 'star', life: 34, sp: 2, r: 2.4 }); fx.add({ x, y, life: 26, col: ABCOL[a] || '#fff', k: 'ring', r: 4 }); break;
        case 'drop': sf('drop'); fx.burst(x, y, 6, ABCOL[a] || '#fff', { k: 'star', life: 22 }); break;
        case 'fire': sf('fire'); break;
        case 'ice': sf('ice'); break;
        case 'zap': sf('zap'); fx.add({ x, y, life: 18, col: '#ffe03a', k: 'ring', r: 8 }); break;
        case 'slash': sf('slash'); break;
        case 'star!': sf('pop'); fx.burst(x, y, 6, '#ffe07a', { k: 'star', life: 22, sp: 1.6 }); break;
        case 'switch': sf('sock'); fx.add({ x, y, life: 22, col: a ? '#4a8df0' : '#f0566a', k: 'ring', r: 6 }); break;
        case 'arm': case 'fuse': sf('fuse'); break;
        case 'cannon': sf('boom'); fx.burst(x, y - 14, 16, '#fff', { sp: 2.2, life: 26, k: 'puff', r: 3.2 }); fx.burst(x, y - 12, 8, '#ffb347', { sp: 2.4, life: 18 }); break;
        case 'load': sf('gulp'); break; case 'enter': sf('enter'); fx.burst(x, y, 12, '#b9e6ff', { k: 'star', life: 28 }); break;
        case 'shaky': sf('shaky'); fx.burst(x, y + 10, 3, '#d9c6a0', { sp: 0.7, life: 16, g: 0.1, r: 1.6 }); break; case 'crumble': sf('crack'); fx.burst(x, y, 7, '#d9c6a0', { sp: 1.1, life: 28, g: 0.14, r: 2.2 }); break;
        case 'key': sf('medal'); fx.burst(x, y, 12, '#ffd84a', { k: 'star', life: 34, sp: 1.8 }); break; case 'unlock': sf('door'); fx.burst(x, y, 14, '#ffd84a', { k: 'star', life: 30, sp: 2 }); break;
        case 'middown': sf('bossdown'); fx.burst(x, y, 26, '#ffe27a', { k: 'star', life: 46, sp: 2.6, r: 2.8 }); break;
        case 'slide': sf('slide'); fx.burst(x, y, 6, '#fff', { sp: 1, life: 16, k: 'puff', r: 2.2 }); break;
        case 'guard': sf('guard'); fx.add({ x, y, life: 14, col: '#8fd8ff', k: 'ring', r: 7 }); break;
        case 'dive': sf('dive'); break;
        case 'charged': sf('charged'); fx.add({ x, y, life: 20, col: '#fff', k: 'ring', r: 6 }); break;
        case 'inhale2': sf('inhale2'); fx.add({ x, y, life: 18, col: '#fff', k: 'ring', r: 5 }); break;
        case 'move': if (/Hammer|Whip|Brolly|Fist|Sing|^S|^d/.test(a)) { sf(/Sing/.test(a) ? '' : /^S/.test(a) ? 'super2' : /Hammer/.test(a) ? 'swing' : /Whip/.test(a) ? 'whip' : /Fist/.test(a) ? 'punch' : 'slash'); break; } sf({ F: 'fire', I: 'ice', S: 'zap', B: 'slash', L: 'leaf' }[a[1]] && !/Stone|Bubble|Bomb/.test(a) ? { F: 'fire', I: 'ice', S: 'zap', B: 'slash', L: 'leaf' }[a[1]] : /Stone/.test(a) ? 'stone' : /Bubble/.test(a) ? 'bub' : 'bombset'); break;
        case 'dash': sf('dash'); fx.burst(x, y, 5, '#fff', { sp: 0.9, life: 16, k: 'puff', r: 2.2 }); break; case 'dust': fx.add({ x, y, life: 14, col: '#fff', k: 'puff', r: 2.4, vy: -0.3 }); break;
        case 'thud': sf('thud'); fx.burst(x, y, 7, '#ffe27a', { k: 'star', life: 18, sp: 1.8 }); fx.burst(x, y, 4, '#d9c6a0', { k: 'puff', life: 20, sp: 1 }); break; case 'roll': sf('roll'); break; case 'gale': sf('gale'); break; case 'sing': sf('sing'); break; case 'chirp': sf('chirp'); break;
        case 'yum': sf(a === 'melon' ? 'medal' : 'heart'); fx.burst(x, y, a === 'melon' ? 18 : 8, '#ff9ac0', { k: 'star', life: 30, sp: 1.6 }); break; case 'lolly': sf('lolly'); fx.burst(x, y, 22, '#ffe27a', { k: 'star', life: 40, sp: 2.4 }); break;
        case 'super': sf('super'); for (let i = 0; i < 3; i++) fx.add({ x, y, life: 30 + i * 10, col: ['#fff', '#ffe27a', '#ff9ad8'][i], k: 'ring', r: 10 + i * 12 }); fx.burst(x, y, 30, '#ffe27a', { k: 'star', life: 50, sp: 3, r: 3 }); break; case 'supend': sf('drop'); fx.burst(x, y, 10, '#fff', { k: 'puff', life: 24 }); break; case 'supcut': sf('slash'); sf('boom'); fx.burst(x, y, 16, '#cfe6ff', { k: 'star', life: 30, sp: 3 }); break;
        case 'stone': sf('stone'); break;
        case 'leaf': sf('leaf'); break;
        case 'bub': sf('bub'); break;
        case 'bombset': sf('bombset'); break;
        case 'boom': sf('boom'); fx.burst(x, y, 18, '#ffb347', { sp: 2.6, life: 26, r: 3 }); fx.burst(x, y, 10, '#555', { sp: 1.6, life: 30, k: 'puff', r: 3 }); break;
        case 'burn': fx.burst(x, y, 6, '#ff9a3a', { sp: 1.4, life: 22, up: 0.6, r: 2.4 }); sf('burn'); break;
        case 'cut': fx.burst(x, y, 6, '#6fcf5a', { sp: 1.6, life: 22, r: 2 }); sf('cut'); break;
        case 'crack': fx.burst(x, y, 8, '#b8b8c8', { sp: 1.8, life: 26, r: 2.4, g: 0.12 }); sf('crack'); break;
        case 'ice_': break;
        case 'freeze': sf('freeze'); fx.burst(x, y, 6, '#bfefff', { k: 'star', life: 22 }); break;
        case 'sock': sf('sock'); fx.burst(x, y, 10, '#ffe03a', { k: 'star', life: 24, sp: 1.8 }); break;
        case 'door': sf('door'); break;
        case 'hit': sf('hit'); fx.burst(x, y, 5, '#fff', { k: 'star', life: 14 }); break;
        case 'kill': sf('kill'); fx.burst(x, y, 9, '#ffe27a', { k: 'star', life: 28, sp: 1.8, r: 2.4 }); fx.burst(x, y, 6, '#fff', { k: 'puff', life: 24, sp: 0.8, r: 2.6 }); break;
        case 'hurt': sf('hurt'); fx.burst(x, y, 8, '#ff8fa8', { life: 22, sp: 1.6 }); break;
        case 'die': sf('die'); break;
        case 'splash': sf('splash'); fx.burst(x, y, 8, '#9fd6ff', { life: 24, up: 1.4, g: 0.1 }); break;
        case 'fall': sf('fall'); break;
        case 'star': sf('star'); fx.burst(x, y, 4, '#ffe27a', { k: 'star', life: 16, sp: 1 }); break;
        case 'candy': sf('candy'); fx.burst(x, y, 5, '#ff9ad0', { k: 'star', life: 18 }); break;
        case 'medal': sf('medal'); fx.burst(x, y, 14, '#ffd23f', { k: 'star', life: 40, sp: 2, r: 2.6 }); break;
        case 'heart': sf('heart'); fx.burst(x, y, 7, '#ff6b8a', { life: 28, up: 0.8, g: -0.01 }); break;
        case 'cp': sf('cp'); fx.burst(x, y, 10, '#8ff0b0', { k: 'star', life: 30 }); break;
        case 'goal': sf('goal'); fx.burst(x, y, 24, '#ffe27a', { k: 'star', life: 50, sp: 2.4, r: 2.6 }); break;
        case 'bosshit': sf(a ? 'bosshit2' : 'bosshit'); fx.burst(x, y, a ? 14 : 6, a ? '#ffd23f' : '#fff', { k: 'star', life: 24, sp: 2 }); break;
        case 'bossdown': sf('bossdown'); fx.burst(x, y, 40, '#ffe27a', { k: 'star', life: 60, sp: 3.2, r: 3 }); fx.burst(x, y, 20, '#fff', { k: 'puff', life: 50, sp: 1.6, r: 3.4 }); break;
        case 'phase': sf('phase'); break;
        case 'quake': sf('quake'); fx.burst(x, y, 8, '#d9c6a0', { k: 'puff', life: 24, sp: 1.6 }); break;
        case 'bolt': sf('bolt'); break;
        case 'shoot': sf('shoot'); break;
        case 'clang': sf('clang'); break;
        case 'puffout': sf('puffout'); break;
        case 'pop': sf('pop'); fx.burst(x, y, 6, '#bfefff', { life: 16 }); break;
        case 'warp': case 'revive': sf('revive'); fx.burst(x, y, 10, '#fff', { k: 'star', life: 28 }); break;
        case 'blink': fx.burst(x, y, 10, '#d8c2ff', { k: 'puff', life: 22 }); break;
        case 'restore': sf('restore'); break;
        case 'chase': sf('quake'); break;
        default: break;
      }
    }
  }

  // ---------------- background ----------------
  function sky(c, th, w, h, camx, t, top) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  const backdrop = SC.backdrop;

  // ---------------- tiles ----------------
  // a rounded block with a light top edge and a darker foot
  function ART3(c, x, y, a, b) { c.fillStyle = b; rr(c, x + 0.4, y + 0.4, TS - 0.8, TS - 0.8, 3); c.fill(); c.fillStyle = SC.lin(c, 0, y, 0, y + TS, SC.lt(a, 0.25), a); rr(c, x + 1.2, y + 1, TS - 2.4, TS - 4, 2.4); c.fill(); c.strokeStyle = SC.dk(b, 0.4); c.lineWidth = 0.9; rr(c, x + 0.5, y + 0.5, TS - 1, TS - 1, 3); c.stroke(); }
  function drawTile(c, S, th, name, tx, ty, t, tt) {
    const x = tx * TS, y = ty * TS, S_ = (a, b) => E.tl(S, a, b);
    const up = S_(tx, ty - 1), solidUp = E.SOLID[up] === 1;
    switch (tt) {
      case T.GROUND: {
        // neighbours decide the shape; the row decides how dark it is (the same across a whole row, so steps leave no stripes)
        const open = (a, b) => { const q = b >= S.L.H ? T.GROUND : a < 0 || a >= S.L.W ? T.GROUND : S_(a, b); return q !== T.GROUND && q !== T.SLIP && q !== T.BELTR && q !== T.BELTL; };
        const m = (solidUp ? 0 : 1) | (open(tx + 1, ty) ? 2 : 0) | (open(tx, ty + 1) ? 4 : 0) | (open(tx - 1, ty) ? 8 : 0); const dp = Math.max(0, Math.min(4, ty - 8));
        SC.ground(c, th, name, x, y, m, dp, (Math.imul(tx * 73 + ty * 151, 2654435761) >>> 28) % 4, c.__k || 2);
        break;
      }
      case T.SLIP: c.fillStyle = th.body; c.fillRect(x, y, TS, TS); c.fillStyle = th.top; c.fillRect(x, y, TS, 6); c.fillStyle = th.top2; c.fillRect(x, y + 5, TS, 1.5); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x + 2, y + 1.4, 5, 1.6); c.fillRect(x + 10, y + 3.4, 4, 1.4); break;
      case T.BELTR: case T.BELTL: { const r = tt === T.BELTR, off = ((t * 0.5) % 8) * (r ? 1 : -1); c.fillStyle = '#4a4650'; c.fillRect(x, y, TS, TS); c.fillStyle = '#6c6874'; c.fillRect(x, y, TS, 6); c.save(); c.beginPath(); c.rect(x, y, TS, 6); c.clip(); c.fillStyle = '#ffd23f'; for (let i = -1; i < 3; i++) { const bx = x + i * 8 + off; c.beginPath(); if (r) { c.moveTo(bx, y + 1); c.lineTo(bx + 4, y + 3); c.lineTo(bx, y + 5); } else { c.moveTo(bx + 4, y + 1); c.lineTo(bx, y + 3); c.lineTo(bx + 4, y + 5); } c.fill(); } c.restore(); c.fillStyle = '#2e2b35'; circ(c, x + 4, y + 11, 2.2); c.fill(); circ(c, x + 12, y + 11, 2.2); c.fill(); break; }
      case T.BRICK: c.fillStyle = th.brick; c.fillRect(x, y, TS, TS); c.strokeStyle = th.dark; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, TS - 1, TS - 1); c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x + TS, y + 8); c.moveTo(x + 8, y); c.lineTo(x + 8, y + 8); c.moveTo(x + 4, y + 8); c.lineTo(x + 4, y + TS); c.moveTo(x + 12, y + 8); c.lineTo(x + 12, y + TS); c.stroke(); break;
      case T.ONEWAY: c.fillStyle = th.brick; rr(c, x, y, TS, 5, 2); c.fill(); c.strokeStyle = th.dark; c.lineWidth = 1; c.stroke(); c.fillStyle = th.top; c.fillRect(x + 1, y + 1, TS - 2, 1.6); break;
      case T.CRACK: c.fillStyle = '#b6b0c4'; c.fillRect(x, y, TS, TS); c.fillStyle = '#d4cfdf'; c.fillRect(x + 1, y + 1, TS - 2, 3); c.strokeStyle = '#6a6479'; c.lineWidth = 1.2; c.strokeRect(x + 0.6, y + 0.6, TS - 1.2, TS - 1.2); c.beginPath(); c.moveTo(x + 8, y + 1); c.lineTo(x + 6, y + 6); c.lineTo(x + 10, y + 9); c.lineTo(x + 7, y + 15); c.moveTo(x + 6, y + 6); c.lineTo(x + 2, y + 8); c.stroke(); break;
      case T.ROPE: { c.fillStyle = 'rgba(60,40,20,.25)'; c.fillRect(x, y, TS, TS); c.strokeStyle = '#b8793a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + TS, y + TS); c.moveTo(x + TS, y); c.lineTo(x, y + TS); c.moveTo(x + 8, y); c.lineTo(x + 8, y + TS); c.moveTo(x, y + 8); c.lineTo(x + TS, y + 8); c.stroke(); c.strokeStyle = '#e0b070'; c.lineWidth = 0.8; c.stroke(); break; }
      case T.VINE: { c.strokeStyle = '#3f9a3a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + 4, y); c.quadraticCurveTo(x + 11, y + 5, x + 5, y + 10); c.quadraticCurveTo(x + 2, y + 13, x + 6, y + TS); c.moveTo(x + 12, y); c.quadraticCurveTo(x + 6, y + 6, x + 12, y + 11); c.quadraticCurveTo(x + 14, y + 14, x + 10, y + TS); c.stroke(); c.fillStyle = '#6fcf5a'; circ(c, x + 9, y + 5, 2.4); c.fill(); circ(c, x + 4, y + 11, 2.4); c.fill(); circ(c, x + 12, y + 12, 2); c.fill(); break; }
      case T.SNOW: { c.fillStyle = name === 'volcano' ? '#6b6260' : '#f6fbff'; c.beginPath(); c.moveTo(x, y + TS); c.quadraticCurveTo(x + 2, y + 1, x + 8, y + 2); c.quadraticCurveTo(x + 14, y + 1, x + TS, y + TS); c.closePath(); c.fill(); c.fillStyle = name === 'volcano' ? '#8a807d' : '#d6e8f7'; circ(c, x + 5, y + 8, 2); c.fill(); circ(c, x + 11, y + 10, 2.4); c.fill(); c.strokeStyle = OUT; c.globalAlpha = 0.35; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1; break; }
      case T.WATER: {
        const lava = name === 'volcano' || name === 'factory', top = S_(tx, ty - 1) !== T.WATER;
        c.fillStyle = th.water; c.fillRect(x, y, TS, TS);
        if (top) { c.fillStyle = th.water2; c.beginPath(); c.moveTo(x, y + 4); for (let i = 0; i <= 8; i++) c.lineTo(x + i * 2, y + 3 + Math.sin(t * 0.08 + (x + i * 2) * 0.35) * 1.6); c.lineTo(x + TS, y); c.lineTo(x, y); c.closePath(); c.fill(); }
        c.fillStyle = lava ? 'rgba(255,230,120,.55)' : 'rgba(255,255,255,.28)'; c.fillRect(x + 3 + (t * 0.3 + y) % 8, y + 8, 4, 1.4); c.fillRect(x + 9 - (t * 0.2) % 5, y + 12, 3, 1.2);
        break;
      }
      case T.STARB: { ART3(c, x, y, '#ffe07a', '#e8a22c'); starPath(c, x + 8, y + 8.4, 5.4, 2.5, 5); c.fillStyle = '#fff8d8'; c.fill(); c.strokeStyle = '#c47d10'; c.lineWidth = 0.9; c.stroke(); break; }
      case T.BOMBB: { const hot = S.tm.some(q => q.k === 'b' && q.i === ty * S.L.W + tx); ART3(c, x, y, hot ? '#ff9a7a' : '#d85a4a', hot ? '#ff5a3a' : '#8f2f3a'); c.fillStyle = '#2c2838'; circ(c, x + 7.6, y + 9, 4); c.fill(); c.strokeStyle = '#ffe2a0'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + 10, y + 6); c.quadraticCurveTo(x + 11.6, y + 3, x + 13, y + 4); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; circ(c, x + 6.2, y + 7.6, 1.1); c.fill(); break; }
      case T.CRUMB: { const q = S.tm.find(z => z.k === 'c' && z.i === ty * S.L.W + tx), sh = q ? Math.sin(t * 2.2) * 0.9 : 0; c.save(); c.translate(sh, q ? (30 - q.t) * 0.05 : 0); c.fillStyle = SC.lt(th.brick, 0.12); c.strokeStyle = th.dark; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 0.5, y + 1); c.lineTo(x + 15.5, y + 1); c.lineTo(x + 14.6, y + 8); c.lineTo(x + 11, y + 10); c.lineTo(x + 8, y + 7.6); c.lineTo(x + 4.6, y + 11); c.lineTo(x + 1, y + 7); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x + 5, y + 1); c.lineTo(x + 6.4, y + 5); c.lineTo(x + 4.4, y + 8); c.moveTo(x + 11, y + 1); c.lineTo(x + 10, y + 4.6); c.stroke(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 1, y + 1.4, 14, 1); c.restore(); break; }
      case T.FUSE: { const h = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => { const q = S_(tx + a, ty + b); return q === T.FUSE || q === T.CANNON || q === T.BOMBB; }); c.lineCap = 'round'; for (const [w, col] of [[3.6, '#5d4030'], [2, '#d8b98a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); if (!h.length) { c.moveTo(x + 4, y + 8); c.lineTo(x + 12, y + 8); } for (const [a, b] of h) { c.moveTo(x + 8, y + 8); c.lineTo(x + 8 + a * 8, y + 8 + b * 8); } c.stroke(); } if (h.length === 1) { c.fillStyle = '#ff8a3a'; circ(c, x + 8, y + 8, 2.6 + Math.sin(t * 0.15) * 0.5); c.fill(); } break; }
      case T.CANNON: { const L = S.L, i = ty * L.W + tx, v = L.can[i] ? L.can[i].v : [0, -1], full = S.ps.some(p => p.can === i + 1); c.save(); c.translate(x + 8, y + 10); c.fillStyle = '#7a4a2c'; c.strokeStyle = OUT; c.lineWidth = 1.1; circ(c, -5, 4, 3.6); c.fill(); c.stroke(); circ(c, 5, 4, 3.6); c.fill(); c.stroke(); c.rotate(Math.atan2(v[1], v[0]) + Math.PI / 2); if (full) c.scale(1 + Math.sin(t * 0.5) * 0.06, 1); c.fillStyle = SC.lin(c, -7, 0, 7, 0, '#8a93ad', '#59607a', '#363b50'); c.beginPath(); c.moveTo(-6, 5); c.quadraticCurveTo(-7.5, -4, -7, -11); c.lineTo(7, -11); c.quadraticCurveTo(7.5, -4, 6, 5); c.quadraticCurveTo(0, 9, -6, 5); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.fillRect(-7.4, -12, 14.8, 3); c.strokeRect(-7.4, -12, 14.8, 3); c.fillStyle = '#ffe9a0'; starPath(c, 0, -2, 3.4, 1.6, 5); c.fill(); c.restore(); break; }
      case T.LADDER: { c.fillStyle = '#c48b52'; c.fillRect(x + 2, y, 2.4, TS); c.fillRect(x + 11.6, y, 2.4, TS); c.fillStyle = '#8f5f34'; c.fillRect(x + 3.6, y, 0.8, TS); c.fillRect(x + 13.2, y, 0.8, TS); for (const dy of [2, 10]) { c.fillStyle = '#e2b178'; c.fillRect(x + 3, y + dy, 10, 2.4); c.fillStyle = '#8f5f34'; c.fillRect(x + 3, y + dy + 2.4, 10, 0.8); } break; }
      case T.KEY: { const by = Math.sin(t * 0.08) * 1.6; c.save(); c.translate(x + 8, y + 8 + by); c.fillStyle = 'rgba(255,240,150,.35)'; circ(c, 0, 0, 9 + Math.sin(t * 0.12)); c.fill(); c.strokeStyle = '#8a5a00'; c.lineWidth = 4; for (const [w, col] of [[4, '#8a5a00'], [2.2, '#ffd84a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(-3, 0, 3, 0, TAU); c.moveTo(0, 0); c.lineTo(7, 0); c.moveTo(4, 0); c.lineTo(4, 3); c.moveTo(6.6, 0); c.lineTo(6.6, 2.6); c.stroke(); } c.restore(); break; }
      case T.LOCK: { ART3(c, x, y, '#f0c45a', '#b9822a'); c.fillStyle = '#5a3a10'; circ(c, x + 8, y + 7, 2.4); c.fill(); c.beginPath(); c.moveTo(x + 7, y + 8); c.lineTo(x + 6, y + 12.4); c.lineTo(x + 10, y + 12.4); c.lineTo(x + 9, y + 8); c.fill(); break; }
      case T.SWITCH: { const on = S.sw; ART3(c, x, y, '#e6e9f4', '#8f98b5'); c.fillStyle = on ? '#4a8df0' : '#f0566a'; circ(c, x + 8, y + 8, 4.6); c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.9; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x + 6.8, y + 6.2, 1.7, 1, -0.5, 0, TAU); c.fill(); break; }
      case T.RED: ART3(c, x, y, '#ff8f9c', '#d63a52'); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 4, y + 4, 8, 8); break;
      case T.BLUE: ART3(c, x, y, '#8fbcff', '#3a6ed6'); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(x + 8, y + 3.4); c.lineTo(x + 12.6, y + 8); c.lineTo(x + 8, y + 12.6); c.lineTo(x + 3.4, y + 8); c.fill(); break;
      case T.REDX: case T.BLUEX: c.strokeStyle = tt === T.REDX ? 'rgba(240,86,106,.75)' : 'rgba(74,141,240,.75)'; c.lineWidth = 1.2; c.setLineDash([3, 2.6]); rr(c, x + 1.6, y + 1.6, TS - 3.2, TS - 3.2, 3); c.stroke(); c.setLineDash([]); break;
      case T.WARP: { if (S_(tx, ty + 1) === T.WARP) break; c.save(); c.translate(x + 8, y + 16); const near = S.ps.some(p => !p.dead && Math.abs(p.x + 5 - x - 8) < 9 && Math.abs(p.y + 12 - y - 16) < 4); c.fillStyle = '#7a5238'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-10, -16); c.arc(0, -16, 10, Math.PI, 0); c.lineTo(10, 0); c.closePath(); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.2; c.stroke(); const g = c.createRadialGradient(0, -11, 1, 0, -11, 14); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#b9e6ff'); g.addColorStop(1, '#5a7fe0'); c.fillStyle = g; c.beginPath(); c.moveTo(-7.4, 0); c.lineTo(-7.4, -16); c.arc(0, -16, 7.4, Math.PI, 0); c.lineTo(7.4, 0); c.closePath(); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -11, ((t * 0.12 + i * 4) % 12) + 1, t * 0.05 + i, t * 0.05 + i + 4); c.stroke(); } c.restore(); starPath(c, 0, -28, 4, 1.9, 5); c.fillStyle = '#ffd84a'; c.fill(); c.stroke(); if (near) { c.fillStyle = '#fff'; c.strokeStyle = OUT; c.lineWidth = 2.4; c.font = '800 11px sans-serif'; c.textAlign = 'center'; const yy = -36 + Math.sin(t * 0.14) * 2; c.strokeText('▲', 0, yy); c.fillText('▲', 0, yy); } c.restore(); break; }
      case T.GATE: c.fillStyle = '#4a4560'; c.fillRect(x + 1, y, TS - 2, TS); for (const a of [2, 6.6, 11.2]) { c.fillStyle = SC.lin(c, x + a, 0, x + a + 3, 0, '#c9cfe2', '#6f7693'); c.fillRect(x + a, y, 2.8, TS); } c.fillStyle = '#8a91ad'; c.fillRect(x, y + 6, TS, 3); break;
      case T.SPIKE: c.fillStyle = '#cfd4de'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + i * 5.4, y + TS); c.lineTo(x + i * 5.4 + 2.7, y + 4); c.lineTo(x + i * 5.4 + 5.4, y + TS); c.closePath(); c.fill(); c.strokeStyle = '#6a7080'; c.lineWidth = 0.8; c.stroke(); } break;
      case T.SOCKET: case T.SOCKON: { const on = tt === T.SOCKON; c.fillStyle = on ? '#fff3a0' : '#5a5f78'; rr(c, x + 1, y + 1, TS - 2, TS - 2, 3); c.fill(); c.strokeStyle = on ? '#e0a800' : '#2c3045'; c.lineWidth = 1.3; c.stroke(); c.fillStyle = on ? '#e0a800' : '#9aa0c0'; c.beginPath(); c.moveTo(x + 9, y + 3); c.lineTo(x + 5, y + 9); c.lineTo(x + 8, y + 9); c.lineTo(x + 7, y + 14); c.lineTo(x + 11, y + 7); c.lineTo(x + 8, y + 7); c.closePath(); c.fill(); if (on) { c.globalAlpha = 0.35 + 0.2 * Math.sin(t * 0.2); c.fillStyle = '#ffe03a'; circ(c, x + 8, y + 8, 11); c.fill(); c.globalAlpha = 1; } break; }
      case T.DOOR: c.fillStyle = '#3c4260'; c.fillRect(x + 2, y, TS - 4, TS); c.strokeStyle = '#9aa0c0'; c.lineWidth = 1.4; c.strokeRect(x + 2.5, y + 0.5, TS - 5, TS - 1); c.fillStyle = '#ffe03a'; if ((t >> 3) % 3 === 0) { c.fillRect(x + 6, y + 3, 4, 1.6); c.fillRect(x + 5, y + 10, 5, 1.6); } break;
      case T.ICEB: c.fillStyle = 'rgba(160,225,255,.92)'; rr(c, x, y, TS, TS, 3); c.fill(); c.strokeStyle = '#6fb6dc'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x + 3, y + 3, 5, 1.6); c.fillRect(x + 3, y + 3, 1.6, 6); break;
      case T.COIN: { const w = Math.abs(Math.cos(t * 0.06 + tx * 0.7)); c.save(); c.translate(x + 8, y + 8 + Math.sin(t * 0.08 + tx) * 1.2); c.scale(0.4 + 0.6 * w, 1); starPath(c, 0, 0, 5.6, 2.6, 5); c.fillStyle = '#ffe27a'; c.fill(); c.strokeStyle = '#b07a00'; c.lineWidth = 1; c.stroke(); c.restore(); break; }
      case T.MEDAL: { c.save(); c.translate(x + 8, y + 8 + Math.sin(t * 0.07) * 1.5); c.fillStyle = '#e24b6a'; c.fillRect(-4, -9, 3, 7); c.fillStyle = '#4b8ee2'; c.fillRect(1, -9, 3, 7); circ(c, 0, 1, 6.2); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = '#9a6a00'; c.lineWidth = 1.2; c.stroke(); starPath(c, 0, 1, 3.6, 1.6, 5); c.fillStyle = '#fff3b0'; c.fill(); c.restore(); break; }
      case T.HEART: heart(c, x + 8, y + 8 + Math.sin(t * 0.09 + tx) * 1.2, 6, '#ff5f82'); break;
      case T.CP: { const on = S.cpIdx >= 0 && S.L.cps[S.cpIdx] && S.L.cps[S.cpIdx].x === tx && S.L.cps[S.cpIdx].y === ty, past = S.L.cps.findIndex(q => q.x === tx && q.y === ty) <= S.cpIdx; c.strokeStyle = '#7a6a60'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 4, y + TS); c.lineTo(x + 4, y - 6); c.stroke(); c.fillStyle = past ? '#7be0a0' : '#ffd23f'; c.beginPath(); c.moveTo(x + 4, y - 6); c.lineTo(x + 14 + Math.sin(t * 0.15) * 1, y - 3); c.lineTo(x + 4, y); c.closePath(); c.fill(); c.strokeStyle = OUT; c.lineWidth = 0.9; c.stroke(); void on; break; }
      case T.GOAL: { const open = !S.L.boss || S.bossDead; c.save(); c.translate(x + 8, y + 8); c.fillStyle = open ? '#ffe9a8' : '#9a9aa8'; rr(c, -9, -16, 18, 32, 9); c.fill(); c.strokeStyle = open ? '#d79a00' : '#5a5a68'; c.lineWidth = 1.6; c.stroke(); if (open) { starPath(c, 0, -3, 6, 2.8, 5); c.fillStyle = '#ff9a3a'; c.fill(); c.globalAlpha = 0.3 + 0.2 * Math.sin(t * 0.1); c.fillStyle = '#fff'; circ(c, 0, -2, 15); c.fill(); c.globalAlpha = 1; } else { c.strokeStyle = '#4a4a58'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, -6); c.lineTo(9, 4); c.moveTo(9, -6); c.lineTo(-9, 4); c.stroke(); } c.restore(); break; }
      default: break;
    }
  }
  function heart(c, x, y, r, col) { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.1, 0, -r * 0.35); c.bezierCurveTo(r * 0.8, -r * 1.1, r * 1.5, -r * 0.1, 0, r * 0.9); c.fillStyle = col; c.fill(); c.strokeStyle = OUT; c.lineWidth = Math.max(0.8, r / 6); c.stroke(); c.restore(); }

  // ---------------- characters ----------------
  function eyes(c, x, y, face, blink, big) {
    const ex = 2.6 * face;
    for (const o of [-2.2, 2.6]) { const px = x + o * 1 + ex * 0.3; if (blink) { c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.moveTo(px - 1, y); c.lineTo(px + 1, y); c.stroke(); } else { c.fillStyle = '#2a1c2a'; c.beginPath(); c.ellipse(px, y, 1.1, big ? 2.4 : 1.9, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; circ(c, px + 0.3, y - 0.8, 0.55); c.fill(); } }
  }
  function drawHero(c, S, p, t, o) {
    o = o || {};
    if (p.dead) { c.save(); c.globalAlpha = 0.7; c.translate(p.x + 5, p.y + 6); c.rotate(p.dead * 0.1); c.scale(1, 1); drawHeroBody(c, p, t, o, true); c.restore(); return; }
    if (p.inv > 0 && (p.inv >> 2) % 2 === 0) c.globalAlpha = 0.45;
    c.save(); c.translate(p.x + 5, p.y + 6); c.save();
    const mv = p.mv && p.mv.n, k = mv ? p.mv.t - p.mt : 0, f = p.face || 1;
    if (p.slide > 0) { c.translate(0, 2.4); c.rotate(-0.5 * f); c.scale(1.14, 0.84); }
    else if (p.guard > 0) { c.translate(0, 3); c.scale(1.18, 0.66); }
    else if (p.dive > 0) c.rotate(t * 0.35 * f);
    else if (mv === 'aFire' || mv === 'aBlade' || mv === 'uLeaf') c.rotate(k * 0.42 * f);
    MA.heroUnder(c, p, t, f, HH); if (p.sup > 0) c.scale(1.18, 1.18); if (MA.heroSwap(c, p, t, f, HH)) { /* a wheel or a whirlwind */ }
    else if (o.lit) lit(c, 0, 0, 24, o.lit, g => drawHeroBody(g, p, t, o, false)); else drawHeroBody(c, p, t, o, false); c.restore();
    if (p.guard > 0) { c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 0.2); c.strokeStyle = '#8fd8ff'; c.lineWidth = 1.6; circ(c, 0, 1, 13); c.stroke(); c.globalAlpha = 0.14; c.fillStyle = '#bfeaff'; c.fill(); c.globalAlpha = 1; }
    if (p.chg > 12) { const q = Math.min(1, p.chg / 42), col = p.ab === 'spark' ? '#ffe03a' : '#bcd8ff'; c.strokeStyle = col; c.lineWidth = 1.4; c.globalAlpha = 0.4 + 0.5 * q; circ(c, 0, 0, 22 - 10 * q + (q === 1 ? Math.sin(t * 0.6) * 1.6 : 0)); c.stroke(); c.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * 1.257 + t * 0.12, r = 20 - ((t * 0.7 + i * 5) % 12); circ(c, Math.cos(a) * r, Math.sin(a) * r, 1.2); c.fill(); } c.globalAlpha = 1; }
    if (mv && !MA.moveArt(c, mv, k, p, t, f, HH)) moveArt(c, mv, k, p, t, f);
    MA.heroOver(c, p, t);
    c.restore(); c.globalAlpha = 1;
  }
  // what each copy move looks like around the hero (origin = the hero's middle, k = frames since it began)
  function moveArt(c, n, k, p, t, f) {
    const q = k / p.mv.t, arc = (r, a0, a1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, r, a0, a1); c.stroke(); };
    if (n === 'aFire') { for (let i = 0; i < 9; i++) { const a = i * 0.7 + k * 0.5; c.fillStyle = i % 3 ? 'rgba(255,130,40,.75)' : 'rgba(255,220,90,.9)'; circ(c, Math.cos(a) * 9 - f * (i % 3) * 4, Math.sin(a) * 9, 4 - (i % 3)); c.fill(); } }
    else if (n === 'uIce') { for (let i = 0; i < 12; i++) { const a = i * 0.524 + k * 0.17, r = 8 + ((k * 1.1 + i * 7) % 22); c.globalAlpha = 1 - r / 34; c.fillStyle = i % 2 ? '#fff' : '#a8e6ff'; starPath(c, Math.cos(a) * r * 1.25, -4 + Math.sin(a) * r * 0.62, 3.4, 1.4, 6); c.fill(); } }
    else if (n === 'uSpark') { for (let j = 0; j < 2; j++) { c.strokeStyle = j ? '#fff' : '#ffd21f'; c.lineWidth = j ? 1.4 : 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -6); for (let i = 1; i < 9; i++) c.lineTo(Math.sin(i * 2.4 + k * 1.3) * 6, -6 - i * 7); c.stroke(); } }
    else if (n === 'aSpark') { c.fillStyle = 'rgba(255,224,58,.45)'; c.beginPath(); c.moveTo(-10, -26); c.lineTo(10, -26); c.lineTo(14, 6); c.lineTo(0, 16); c.lineTo(-14, 6); c.closePath(); c.fill(); arc(12, 0.2, Math.PI - 0.2, 2.4, '#fff8c0'); }
    else if (n === 'uBlade') { if (k < 16) { const a = -0.3 - q * 2.8; c.save(); c.scale(f, 1); arc(18, a, a + 1.3, 4.4, 'rgba(150,195,255,.6)'); arc(18, a, a + 1.1, 1.8, '#fff'); c.restore(); } }
    else if (n === 'aBlade') { for (const o of [0, Math.PI]) { arc(18, k * 0.5 + o, k * 0.5 + o + 1.7, 4, 'rgba(150,195,255,.55)'); arc(18, k * 0.5 + o + 0.4, k * 0.5 + o + 1.6, 1.7, '#fff'); } }
    else if (n === 'uStone') { if (k < 18) { c.fillStyle = '#b3b0c0'; c.strokeStyle = '#4a4a58'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(-8, -20, 16, 13, 4); c.fill(); c.stroke(); c.strokeStyle = '#7d7a8c'; c.beginPath(); for (const x of [-3.6, 0.4, 4.4]) { c.moveTo(x, -19); c.lineTo(x, -14); } c.stroke(); } }
    else if (n === 'uLeaf') { for (let i = 0; i < 9; i++) { const a = i * 0.7 + k * 0.22, r = 15 + Math.sin(k * 0.2 + i) * 6; c.save(); c.translate(Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.85); c.rotate(a + k * 0.3); c.fillStyle = i % 2 ? '#7fdc66' : '#4fae48'; c.beginPath(); c.ellipse(0, 0, 4.6, 2, 0, 0, TAU); c.fill(); c.restore(); } }
    else if (n === 'aLeaf') { c.fillStyle = 'rgba(140,220,110,.55)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 9, -9 + Math.sin(k * 0.9) * 2, 8, 2.8, s * 0.3, 0, TAU); c.fill(); } }
    else if (n === 'aBubble') { const g = c.createLinearGradient(0, 6, 0, 46); g.addColorStop(0, 'rgba(170,235,255,.95)'); g.addColorStop(1, 'rgba(120,205,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-3, 6); c.lineTo(3, 6); c.lineTo(8 + Math.sin(k) * 1.4, 46); c.lineTo(-8 + Math.sin(k) * 1.4, 46); c.closePath(); c.fill(); }
  }
  function drawHeroBody(c, p, t, o, dead) {
    const f = p.face || 1, two = o.id === 1, ab = p.ab;
    const body = two ? '#d8f0e4' : '#fff4f8', cheek = two ? '#8fd6b8' : '#ffb0c8', foot = two ? '#5cb88e' : '#ff9a7a';
    const puff = p.puff ? 1 : 0, held = !!p.held, stone = p.stone > 0;
    const sq = p.on ? 1 + Math.sin(t * 0.3) * (Math.abs(p.vx) > 0.3 ? 0.04 : 0.015) : 1;
    let r = 7.4 + (puff ? 2.2 : 0) + (held ? 1.4 : 0);
    c.scale(f, 1);
    // feet
    if (!puff) { c.fillStyle = foot; c.strokeStyle = OUT; c.lineWidth = 1; const sw = p.on && Math.abs(p.vx) > 0.3 ? Math.sin(t * 0.4) * 1.6 : 0; c.beginPath(); c.ellipse(-3 + sw, 5.6, 2.8, 1.8, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(3.4 - sw, 5.6, 2.8, 1.8, 0, 0, TAU); c.fill(); c.stroke(); }
    else { c.fillStyle = foot; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.ellipse(-3, 8.4, 2.4, 1.6, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(3, 8.4, 2.4, 1.6, 0, 0, TAU); c.fill(); c.stroke(); }
    if (stone) { c.fillStyle = '#9a9aa8'; c.strokeStyle = '#4a4a58'; c.lineWidth = 1.2; rr(c, -7, -6, 14, 13, 3); c.fill(); c.stroke(); c.fillStyle = '#c4c4d0'; c.fillRect(-5, -4, 5, 2); return; }
    // cloud body
    c.save(); c.scale(1 / sq, sq); c.fillStyle = body; c.strokeStyle = OUT; c.lineWidth = 1.3;
    c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
    for (const [bx, by, br] of [[-4.5, -r + 1.2, 3.4], [0.5, -r - 0.6, 3.8], [5, -r + 1.6, 3]]) { circ(c, bx, by, br); c.fill(); c.stroke(); }
    c.fillStyle = body; circ(c, 0, 0, r - 0.6); c.fill();
    c.restore();
    // ability crest
    if (ab) crest(c, ab, t, r);
    // cheeks / face
    c.fillStyle = cheek; c.beginPath(); c.ellipse(-4.6 + 2, 2.3, 1.7, 1.1, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(5.6, 2.3, 1.7, 1.1, 0, 0, TAU); c.fill();
    eyes(c, 0.6, -1, 1, p.zzz > 0 || !p.on && !puff && 0 || (Math.floor(t / 3) % 70 === 0), puff);
    // mouth
    c.strokeStyle = OUT; c.fillStyle = '#7a2f47'; c.lineWidth = 0.9;
    if (p.inh > 0 && !held) { c.beginPath(); c.ellipse(5.4, 2.6, 3.2, 3.6, 0, 0, TAU); c.fill(); c.stroke(); }
    else if (held) { c.fillStyle = cheek; circ(c, 3.4, 3.6, 3.4); c.fill(); c.stroke(); }
    else if (puff) { circ(c, 4, 3.6, 1.2); c.fill(); }
    else if (p.stun > 0) { c.beginPath(); c.moveTo(2, 4); c.lineTo(6, 4); c.stroke(); }
    else { c.beginPath(); c.arc(4, 2.2, 1.6, 0.2, Math.PI - 0.2); c.stroke(); }
    // arms when puffed
    if (puff) { c.fillStyle = body; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.ellipse(-r + 0.5, -3 + Math.sin(t * 0.5) * 1.5, 2.2, 3.2, -0.5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(r - 0.5, -3 - Math.sin(t * 0.5) * 1.5, 2.2, 3.2, 0.5, 0, TAU); c.fill(); c.stroke(); }
    // ability effects on the body
    if (p.zap > 0) { c.strokeStyle = '#ffe03a'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.4; c.beginPath(); c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(Math.cos(a + 0.3) * 15, Math.sin(a + 0.3) * 15); c.stroke(); } }
    if (p.slash > 0) { c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; c.beginPath(); c.arc(4, 0, 15, -1.1 + (14 - p.slash) * 0.15, -0.2 + (14 - p.slash) * 0.15); c.stroke(); c.strokeStyle = '#8fb8ff'; c.lineWidth = 1; c.stroke(); }
    if (p.flash > 0) { c.globalAlpha = p.flash / 24; c.fillStyle = '#fff'; circ(c, 0, 0, r + 2); c.fill(); c.globalAlpha = 1; }
  }
  function crest(c, ab, t, r) {
    c.save(); c.lineWidth = 1; c.strokeStyle = OUT;
    if (MA.crest(c, ab, t, r)) { c.restore(); return; }
    if (ab === 'fire') { c.fillStyle = '#ff7a2a'; for (const [dx, h] of [[-3, 5], [0, 7.5], [3, 5]]) { c.beginPath(); c.moveTo(dx - 2, -r - 1); c.quadraticCurveTo(dx - 1, -r - h * 0.5, dx + Math.sin(t * 0.3 + dx) * 1, -r - h - 2); c.quadraticCurveTo(dx + 1.5, -r - h * 0.4, dx + 2, -r - 1); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#ffe27a'; circ(c, 0, -r - 1.5, 1.6); c.fill(); }
    else if (ab === 'spark') { c.strokeStyle = '#c99a00'; c.lineWidth = 1.2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 2, -r); c.lineTo(s * 5, -r - 3); c.lineTo(s * 3, -r - 4); c.lineTo(s * 6.5, -r - 8); c.stroke(); } c.fillStyle = '#ffe03a'; circ(c, 6.5, -r - 8, 1.5); c.fill(); circ(c, -6.5, -r - 8, 1.5); c.fill(); }
    else if (ab === 'ice') { c.fillStyle = '#bfefff'; for (const [dx, h] of [[-4, 4], [0, 7], [4, 4]]) { c.beginPath(); c.moveTo(dx - 2, -r + 1); c.lineTo(dx, -r - h); c.lineTo(dx + 2, -r + 1); c.closePath(); c.fill(); c.stroke(); } }
    else if (ab === 'blade') { c.fillStyle = '#d34a5a'; c.beginPath(); c.moveTo(-r + 1, -4); c.lineTo(r - 1, -5); c.lineTo(r - 1, -2.6); c.lineTo(-r + 1, -1.6); c.closePath(); c.fill(); c.stroke(); c.fillRect(-r - 1, -3, 3, 2); c.fillStyle = '#cfd8e6'; c.beginPath(); c.moveTo(-6, -r + 1); c.lineTo(-6, -r - 8); c.lineTo(-4.4, -r - 8); c.lineTo(-4.4, -r + 1); c.closePath(); c.fill(); c.stroke(); }
    else if (ab === 'stone') { c.fillStyle = '#9a9aa8'; c.beginPath(); c.moveTo(-6, -r + 2); c.lineTo(-3, -r - 3); c.lineTo(1, -r - 1); c.lineTo(4, -r - 4); c.lineTo(6, -r + 2); c.closePath(); c.fill(); c.stroke(); }
    else if (ab === 'leaf') { c.fillStyle = '#6fcf5a'; c.beginPath(); c.ellipse(-2, -r - 2.4, 2.2, 5.5, -0.6, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(3, -r - 2, 2, 4.6, 0.7, 0, TAU); c.fill(); c.stroke(); }
    else if (ab === 'bubble') { c.fillStyle = 'rgba(160,230,255,.35)'; circ(c, 0, 0, r + 2.4); c.fill(); c.strokeStyle = 'rgba(80,190,240,.9)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, -4, -5, 1.6); c.fill(); }
    else if (ab === 'bomb') { c.fillStyle = '#3a4050'; circ(c, 0, -r - 1, 4.2); c.fill(); c.stroke(); c.strokeStyle = '#a07a40'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(1, -r - 5); c.quadraticCurveTo(4, -r - 8, 6, -r - 6); c.stroke(); c.fillStyle = (t >> 2) % 2 ? '#ffe03a' : '#ff7a2a'; circ(c, 6.2, -r - 6.4, 1.5); c.fill(); }
    c.restore();
  }

  // ---------------- creatures ----------------
  function body(c, w, h, col, o) { o = o || {}; c.fillStyle = col; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); c.fill(); c.stroke(); }
  function faceE(c, x, y, ang) { c.fillStyle = '#2a1c2a'; circ(c, x - 2, y, 1.2); c.fill(); circ(c, x + 2.4, y, 1.2); c.fill(); if (ang) { c.strokeStyle = '#2a1c2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 4, y - 3); c.lineTo(x - 0.6, y - 1.8); c.moveTo(x + 4.6, y - 3); c.lineTo(x + 1, y - 1.8); c.stroke(); } }
  function drawEnemy(c, e, th, t, S) {
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2, k = e.k;
    c.save(); c.translate(cx, cy);
    if (e.hit > 0 && (e.hit & 2)) c.globalAlpha = 0.6;
    const f = e.dir >= 0 ? 1 : -1;
    if (e.fr > 0) { c.fillStyle = 'rgba(180,235,255,.8)'; rr(c, -8, -8, 16, 16, 3); c.fill(); c.strokeStyle = '#6fb6dc'; c.lineWidth = 1.2; c.stroke(); c.globalAlpha *= 0.7; }
    c.scale(f, 1);
    const bob = Math.sin(t * 0.2 + (e.ph || 0)) * 0.6;
    if (MA.enemy(c, e, t, HH)) { c.restore(); return; }
    switch (k) {
      case 'mogu': c.translate(0, bob * 0.5); body(c, 13, 12, '#f3c58a'); c.fillStyle = '#e0a060'; circ(c, -3, -5, 2); c.fill(); circ(c, 3, -5.4, 2); c.fill(); faceE(c, 0.5, -1, 0); c.fillStyle = '#e07a7a'; c.fillRect(-1, 2, 3, 1.4); break;
      case 'bobo': body(c, 13, 12, '#ff9a5a'); c.fillStyle = '#ff5a2a'; c.beginPath(); c.moveTo(-3, -5); c.quadraticCurveTo(0, -12 + Math.sin(t * 0.3) * 1.5, 3, -5); c.fill(); c.stroke(); faceE(c, 0.5, -0.5, 1); c.fillStyle = '#7a2f47'; circ(c, 1, 3, 1.4); c.fill(); break;
      case 'piri': c.translate(0, bob); body(c, 12, 12, '#fff08a'); c.strokeStyle = '#c99a00'; c.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.12; c.beginPath(); c.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5); c.lineTo(Math.cos(a + 0.2) * 9.5, Math.sin(a + 0.2) * 9.5); c.stroke(); } faceE(c, 0.5, 0, 0); break;
      case 'kogori': body(c, 13, 12, '#bfeaff'); c.fillStyle = '#fff'; c.fillRect(-4, -4, 3, 1.4); c.beginPath(); c.moveTo(-4, -6); c.lineTo(-2, -10); c.lineTo(0, -6); c.moveTo(1, -6); c.lineTo(3, -9); c.lineTo(5, -6); c.fillStyle = '#9fdcff'; c.fill(); c.stroke(); faceE(c, 0.5, 0, 0); break;
      case 'kiriri': { const air = !e.on; c.translate(0, air ? -1 : 0); body(c, 12, 12, '#a8e0c0'); c.fillStyle = '#d34a5a'; c.fillRect(-6, -4.4, 12, 2.4); c.strokeStyle = '#cfd8e6'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3, 6); c.lineTo(-6, 11); c.moveTo(3, 6); c.lineTo(6, 11); c.stroke(); faceE(c, 0.5, 0.4, 1); break; }
      case 'goro': { c.rotate(Math.sign(e.vx || 1) * t * 0.14); body(c, 13, 13, '#a4a2b0'); c.fillStyle = '#8a8898'; circ(c, -3, -2, 2.4); c.fill(); circ(c, 3, 3, 2); c.fill(); c.strokeStyle = '#5a5868'; c.lineWidth = 1; c.beginPath(); c.moveTo(-1, -6); c.lineTo(2, 0); c.stroke(); c.rotate(-Math.sign(e.vx || 1) * t * 0.14); c.scale(1, 1); c.fillStyle = '#2a1c2a'; circ(c, -1.6, -0.4, 1.1); c.fill(); circ(c, 2.4, -0.4, 1.1); c.fill(); break; }
      case 'hirari': c.translate(0, bob); c.fillStyle = '#6fcf5a'; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, 6.5, 4.4, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-3, -5 + Math.sin(t * 0.4) * 2, 2.4, 5, -0.5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(3, -5 - Math.sin(t * 0.4) * 2, 2.4, 5, 0.5, 0, TAU); c.fill(); c.stroke(); faceE(c, 1, 0, 0); c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(5, 0); c.lineTo(8, 0.8); c.lineTo(5, 2); c.fill(); break;
      case 'puka': c.translate(0, bob); c.fillStyle = 'rgba(150,225,255,.75)'; c.strokeStyle = '#3ea0d0'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -1, 6.5, 6, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#6fc4e8'; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 3, 4); c.quadraticCurveTo(i * 3 + Math.sin(t * 0.2 + i) * 2, 7, i * 3, 9); c.stroke(); } faceE(c, 0.5, -1, 0); c.fillStyle = 'rgba(255,255,255,.7)'; circ(c, -3, -4, 1.4); c.fill(); break;
      case 'bakuda': { const lit = e.s === 1 && (e.n >> 2) % 2 === 0; body(c, 13, 13, lit ? '#d84a3a' : '#4a5064'); c.strokeStyle = '#a07a40'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(1, -6); c.quadraticCurveTo(4, -9, 6, -7); c.stroke(); c.fillStyle = (t >> 1) % 2 ? '#ffe03a' : '#ff7a2a'; circ(c, 6.4, -7.6, 1.8); c.fill(); faceE(c, 0.5, 0.2, 1); c.fillStyle = '#fff'; c.fillRect(-1, 3, 3, 1.4); break; }
      case 'tobi': c.translate(0, bob); body(c, 11, 9, '#8a6aa8'); c.fillStyle = '#6a4a88'; c.beginPath(); c.moveTo(-5, -1); c.lineTo(-11, -4 + Math.sin(t * 0.5) * 3); c.lineTo(-7, 2); c.moveTo(5, -1); c.lineTo(11, -4 + Math.sin(t * 0.5) * 3); c.lineTo(7, 2); c.fill(); c.stroke(); faceE(c, 0.5, -0.4, 1); break;
      case 'togeko': body(c, 13, 12, '#d98a5a'); c.fillStyle = '#7a4a30'; c.strokeStyle = OUT; c.lineWidth = 1; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 2.6 - 1.4, -4.4 + Math.abs(i) * 0.8); c.lineTo(i * 2.6, -10 + Math.abs(i)); c.lineTo(i * 2.6 + 1.4, -4.4 + Math.abs(i) * 0.8); c.fill(); c.stroke(); } faceE(c, 0.5, 0, 1); break;
      case 'taiho': { c.scale(f, 1); c.fillStyle = '#6a6e82'; c.strokeStyle = OUT; c.lineWidth = 1.3; rr(c, -7, -4, 14, 12, 3); c.fill(); c.stroke(); c.fillStyle = '#4a4e62'; rr(c, 0, -3, 11, 6, 2); c.fill(); c.stroke(); c.fillStyle = '#9aa0b8'; circ(c, -2, 2, 2); c.fill(); break; }
      case 'pyoko': { c.translate(0, e.on ? 1 : 0); c.scale(e.on ? 1.15 : 0.92, e.on ? 0.85 : 1.1); body(c, 13, 12, '#ff9ccf'); c.fillStyle = '#fff'; c.fillRect(-3.5, -4.4, 2.4, 1.2); c.fillStyle = '#7ad0ff'; c.fillRect(2, -2.6, 2.4, 1.2); c.fillStyle = '#ffe27a'; c.fillRect(-1, 3, 2.4, 1.2); faceE(c, 0.5, -0.5, 0); break; }
      case 'kurage': { c.translate(0, bob); c.fillStyle = 'rgba(255,238,140,.88)'; c.strokeStyle = '#c99a00'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, -1, 6.5, 5.6, 0, Math.PI, 0); c.lineTo(6.5, 1); c.lineTo(-6.5, 1); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#ffd23f'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 2.6, 1); c.quadraticCurveTo(i * 2.6 + Math.sin(t * 0.2 + i) * 2.2, 5, i * 2.6, 8); c.stroke(); } c.strokeStyle = '#fff6b0'; c.beginPath(); c.moveTo(-2, -4); c.lineTo(0, -1.5); c.lineTo(-1, -1.5); c.lineTo(1.4, 1); c.stroke(); faceE(c, 0.5, -0.8, 0); break; }
      case 'gia': { c.rotate(t * 0.16 * f); c.fillStyle = '#aeb4c4'; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 6.4 : 8.6; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6a6e82'; circ(c, 0, 0, 3.2); c.fill(); c.fillStyle = '#e8ecf6'; circ(c, 0, 0, 1.2); c.fill(); break; }
      case 'obake': { const shy = e.shy; c.globalAlpha *= shy ? 0.5 : 0.92; c.translate(0, bob); c.fillStyle = '#f2eefc'; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 5); c.lineTo(-6, -1); c.arc(0, -1, 6, Math.PI, 0); c.lineTo(6, 5); for (let i = 0; i < 3; i++) c.quadraticCurveTo(4 - i * 4, 8 + Math.sin(t * 0.2 + i) * 1.5, 2 - i * 4, 5); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#2a1c2a'; if (shy) { c.fillRect(-3.4, -1.4, 2.4, 1); c.fillRect(1.2, -1.4, 2.4, 1); } else { circ(c, -2.2, -1.2, 1.3); c.fill(); circ(c, 2.4, -1.2, 1.3); c.fill(); c.beginPath(); c.ellipse(0.2, 2.2, 1.2, 1.6, 0, 0, TAU); c.fill(); } break; }
      case 'hoshi': { c.translate(0, bob); c.rotate(Math.sin(t * 0.05) * 0.25); starPath(c, 0, 0, 8.4, 4, 5); c.fillStyle = '#ffe27a'; c.fill(); c.strokeStyle = '#b07a00'; c.lineWidth = 1.2; c.stroke(); c.rotate(-Math.sin(t * 0.05) * 0.25); faceE(c, 0.5, 0.5, 0); break; }
      case 'oni': { // a big round drummer with a horn and a sash
        const sit = e.s === 5, wind = e.s === 1 ? Math.min(1, e.n / 26) : 0, low = e.hp / (e.max || 9) < 0.5; c.scale(f, 1); if (sit) c.rotate(Math.sin(t * 0.12) * 0.12); c.translate(0, wind * 3); c.scale(1 + wind * 0.12, 1 - wind * 0.16);
        c.strokeStyle = OUT; c.lineWidth = 1.5; c.fillStyle = '#6a4a88'; for (const s of [-6, 6]) { c.beginPath(); c.ellipse(s, 10.4, 5, 2.8, 0, 0, TAU); c.fill(); c.stroke(); }
        c.fillStyle = low ? '#e8785a' : '#f0a24a'; c.beginPath(); c.ellipse(0, 0, 14, 12, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffe6bd'; c.beginPath(); c.ellipse(2, 4.6, 8.6, 6, 0, 0, TAU); c.fill();
        c.fillStyle = '#fff6d8'; c.beginPath(); c.moveTo(-3, -11); c.quadraticCurveTo(0, -20, 4.4, -19); c.quadraticCurveTo(2.4, -15, 4, -11); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#6a4a88'; for (const s of [-8, 8]) { c.beginPath(); c.ellipse(s, -8.6, 3.4, 4, s * 0.06, 0, TAU); c.fill(); c.stroke(); }
        const arm = e.s === 2 ? -Math.min(1, e.n / 24) * 9 : Math.sin(t * 0.15) * 1.6; c.fillStyle = low ? '#e8785a' : '#f0a24a'; for (const s of [-13, 13]) { c.beginPath(); c.ellipse(s, 1 + arm, 4, 4.6, 0, 0, TAU); c.fill(); c.stroke(); }
        c.fillStyle = '#2a1c2a'; if (sit) { c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.4; for (const s of [-2.4, 6]) { c.beginPath(); c.arc(s, -2, 2, 0.4, 5.6); c.stroke(); } c.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = t * 0.14 + i * 2.1; starPath(c, Math.cos(a) * 12, -19 + Math.sin(a) * 3, 3.4, 1.6, 5); c.fill(); } } else { for (const s of [-2.4, 6]) { c.beginPath(); c.ellipse(s, -2, 1.7, 2.6, 0, 0, TAU); c.fill(); } c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-6, -7); c.lineTo(0, -4.8); c.moveTo(10, -7); c.lineTo(4, -4.8); c.stroke(); }
        c.fillStyle = '#7a2f47'; c.beginPath(); c.ellipse(2, 5, 4, sit ? 1.2 : 2.4, 0, 0, TAU); c.fill(); if (!sit) { c.fillStyle = '#fff'; c.fillRect(-0.6, 3.2, 1.8, 1.8); c.fillRect(3, 3.2, 1.8, 1.8); } break; }
      default: body(c, 12, 12, '#ccc');
    }
    c.restore();
  }
  function drawBoss(c, b, th, t, S) {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, f = b.dir >= 0 ? 1 : -1, bk = b.bk;
    c.save(); c.translate(cx, cy);
    if (b.inv > 0 && (b.inv >> 1) % 2 === 0) c.globalAlpha = 0.55;
    if (b.s === 1 && (bk === 'moon' || bk === 'spook')) c.globalAlpha = 0.25;
    c.strokeStyle = OUT; c.lineWidth = 1.6;
    if (bk === 'mush') {
      const hop = b.s === 1 ? -2 : Math.sin(t * 0.2) * 0.8; c.translate(0, hop);
      c.fillStyle = '#f2e3c8'; rr(c, -9, -1, 18, 14, 5); c.fill(); c.stroke();                       // stem
      c.fillStyle = b.ph === 3 ? '#e04a4a' : '#d05a6a'; c.beginPath(); c.ellipse(0, -5, 15, 10, 0, Math.PI, 0); c.lineTo(15, -3); c.lineTo(-15, -3); c.closePath(); c.fill(); c.stroke();   // cap
      c.fillStyle = '#fff'; circ(c, -6, -9, 2.8); c.fill(); circ(c, 4, -11, 2.4); c.fill(); circ(c, 9, -6, 2); c.fill();
      c.scale(f, 1); c.fillStyle = '#2a1c2a'; circ(c, -3.5, 3, 1.5); c.fill(); circ(c, 4.5, 3, 1.5); c.fill(); c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-2, 1.6); c.moveTo(7, 0); c.lineTo(3, 1.6); c.stroke();
      c.fillStyle = '#e07a7a'; c.fillRect(-1, 7, 5, 1.6);
    } else if (bk === 'lava') {
      const shell = b.s === 0; c.scale(f, 1);
      c.fillStyle = '#7a4a3a'; c.beginPath(); c.ellipse(0, -1, 15, 11, 0, Math.PI, 0); c.lineTo(15, 8); c.lineTo(-15, 8); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ff7a2a'; for (const [dx, dy] of [[-7, -5], [0, -8], [7, -5]]) { c.beginPath(); c.moveTo(dx - 3, dy + 3); c.lineTo(dx, dy - 3); c.lineTo(dx + 3, dy + 3); c.fill(); c.stroke(); }
      if (!shell) { c.fillStyle = '#e8a870'; circ(c, 13, 3, 6); c.fill(); c.stroke(); c.fillStyle = '#2a1c2a'; circ(c, 15, 1, 1.3); c.fill(); c.fillStyle = '#e8a870'; rr(c, -9, 6, 6, 5, 2); c.fill(); c.stroke(); rr(c, 3, 6, 6, 5, 2); c.fill(); c.stroke(); }
      else { c.fillStyle = '#e8a870'; rr(c, -9, 7, 18, 4, 2); c.fill(); }
      if (b.ph >= 2) { c.strokeStyle = '#ffd24a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-8, -2); c.lineTo(-3, -6); c.lineTo(2, -3); c.stroke(); }
    } else if (bk === 'snowk') {
      c.fillStyle = '#fff'; c.strokeStyle = OUT; circ(c, 0, 8, 11); c.fill(); c.stroke(); circ(c, 0, -6, 8.5); c.fill(); c.stroke();
      c.fillStyle = '#4b8ee2'; c.beginPath(); c.moveTo(-7, -12); c.lineTo(-6, -19); c.lineTo(-2, -15); c.lineTo(0, -21); c.lineTo(2, -15); c.lineTo(6, -19); c.lineTo(7, -12); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.stroke();
      c.scale(f, 1); c.fillStyle = '#2a1c2a'; circ(c, -3, -6, 1.4); c.fill(); circ(c, 3, -6, 1.4); c.fill(); c.fillStyle = '#ff9a3a'; c.beginPath(); c.moveTo(1, -4); c.lineTo(8, -3); c.lineTo(1, -2); c.fill();
      c.fillStyle = '#2a1c2a'; circ(c, 0, 4, 1.3); c.fill(); circ(c, 0, 9, 1.3); c.fill();
      c.strokeStyle = '#7a4a30'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-17, -2 + Math.sin(t * 0.2) * 2); c.moveTo(10, 4); c.lineTo(17, -2 - Math.sin(t * 0.2) * 2); c.stroke();
    } else if (bk === 'cloud') {
      const dark = b.ph >= 2; c.fillStyle = dark ? '#6a6f8f' : '#a8aecb';
      for (const [dx, dy, r] of [[-10, 2, 8], [0, -4, 10], [10, 2, 8], [-4, 5, 7], [5, 5, 7]]) { circ(c, dx, dy + Math.sin(t * 0.1 + dx) * 0.8, r); c.fill(); }
      c.strokeStyle = OUT; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -4, 10, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      c.scale(f, 1); c.fillStyle = '#2a1c2a'; circ(c, -4, 0, 1.6); c.fill(); circ(c, 4, 0, 1.6); c.fill(); c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-7, -3); c.lineTo(-2, -1.4); c.moveTo(7, -3); c.lineTo(2, -1.4); c.stroke();
      c.fillStyle = '#ffe03a'; c.beginPath(); c.moveTo(0, 5); c.lineTo(-3, 9); c.lineTo(-0.4, 9); c.lineTo(-1.6, 13); c.lineTo(3, 8); c.lineTo(0.4, 8); c.closePath(); c.fill();
    } else if (bk === 'moon') {
      c.fillStyle = '#f6efc8'; circ(c, 0, 0, 11); c.fill(); c.stroke(); c.fillStyle = '#e6dca0'; circ(c, -4, -3, 2.6); c.fill(); circ(c, 4, 4, 2); c.fill();
      c.fillStyle = '#2a1c2a'; c.scale(f, 1); circ(c, -3, -1, 1.5); c.fill(); circ(c, 4, -1, 1.5); c.fill(); c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, -4); c.lineTo(-1, -2); c.moveTo(7, -4); c.lineTo(2, -2); c.stroke(); c.beginPath(); c.arc(1, 4, 3, 0.2, Math.PI - 0.2); c.stroke();
      c.fillStyle = '#8a5cff'; c.beginPath(); c.moveTo(-9, -8); c.lineTo(-7, -17); c.lineTo(-3, -11); c.lineTo(0, -18); c.lineTo(3, -11); c.lineTo(7, -17); c.lineTo(9, -8); c.closePath(); c.fill(); c.stroke();
      if (b.ph >= 2) { c.globalAlpha = 0.5; c.strokeStyle = '#d8c2ff'; c.lineWidth = 1; circ(c, 0, 0, 14 + Math.sin(t * 0.2) * 1.5); c.stroke(); }
    } else if (bk === 'gum') {
      const roll = b.s === 1, wob = b.s === 0 ? Math.sin(t * 0.45) * 1.6 : 0; c.scale(f, 1); c.translate(0, 1); if (roll) c.rotate(t * 0.24);
      c.fillStyle = b.ph === 3 ? '#ff5a8a' : b.ph === 2 ? '#ff7ab0' : '#ff9ccf'; c.beginPath(); c.ellipse(0, 1, 15 + wob, 11.5 - wob * 0.6, 0, Math.PI, 0); c.lineTo(15 + wob, 10); c.lineTo(-15 - wob, 10); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.85)'; for (const [dx, dy] of [[-8, -4], [-2, -8], [6, -5], [10, 1], [-11, 3], [3, 3]]) c.fillRect(dx, dy, 2.4, 1.4);
      if (roll) c.rotate(-t * 0.24);
      c.fillStyle = '#2a1c2a'; circ(c, -4, 1, 1.7); c.fill(); circ(c, 5, 1, 1.7); c.fill(); c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-8, -2); c.lineTo(-2, 0); c.moveTo(9, -2); c.lineTo(3, 0); c.stroke(); c.beginPath(); c.arc(0.5, 7, 2.6, Math.PI, 0); c.stroke();
    } else if (bk === 'oct') {
      c.fillStyle = b.ph >= 3 ? '#d0508e' : '#a860d8'; c.strokeStyle = OUT;
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 4.4, 4); c.quadraticCurveTo(i * 6 + Math.sin(t * 0.12 + i) * 5, 14, i * 5 + Math.sin(t * 0.1 + i * 2) * 4, 22 + Math.abs(i)); c.lineWidth = 3.4; c.strokeStyle = c.fillStyle; c.stroke(); }
      c.strokeStyle = OUT; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, -3, 14, 12, 0, 0, TAU); c.fillStyle = b.ph >= 3 ? '#d0508e' : '#a860d8'; c.fill(); c.stroke();
      c.fillStyle = '#fff'; circ(c, -5, -4, 3.6); c.fill(); circ(c, 5, -4, 3.6); c.fill(); c.fillStyle = '#2a1c2a'; circ(c, -5 + f, -4, 1.7); c.fill(); circ(c, 5 + f, -4, 1.7); c.fill(); c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-9, -9); c.lineTo(-2, -7); c.moveTo(9, -9); c.lineTo(2, -7); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; circ(c, -7, -10, 2.4); c.fill();
    } else if (bk === 'cog') {
      const wind = b.s === 1, dizzy = b.s === 3; c.scale(f, 1); if (wind) c.translate(Math.sin(t * 1.4) * 1.2, 0);
      c.save(); c.rotate(b.s === 2 ? t * 0.3 * f : t * 0.02); c.fillStyle = b.ph === 3 ? '#c0603a' : '#b69a5a'; c.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, r = i % 2 ? 11.5 : 15; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.restore();
      c.fillStyle = '#6c7088'; rr(c, -9, -8, 18, 16, 4); c.fill(); c.stroke(); c.fillStyle = dizzy ? '#cfd4e6' : '#ffe03a'; circ(c, -3.4, -2, 2.2); c.fill(); circ(c, 3.8, -2, 2.2); c.fill();
      c.fillStyle = '#2a1c2a'; if (dizzy) { c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-5, -4); c.lineTo(-2, -0.4); c.moveTo(-2, -4); c.lineTo(-5, -0.4); c.moveTo(2, -4); c.lineTo(5.6, -0.4); c.moveTo(5.6, -4); c.lineTo(2, -0.4); c.stroke(); } else { circ(c, -3, -2, 1); c.fill(); circ(c, 4, -2, 1); c.fill(); }
      c.fillStyle = '#2a1c2a'; c.fillRect(-4, 3, 8, 1.6);
      if (dizzy) { c.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const a = t * 0.15 + i * 2.1; starPath(c, Math.cos(a) * 9, -18 + Math.sin(a) * 2, 3, 1.4, 5); c.fill(); } }
    } else if (bk === 'spook') {
      c.fillStyle = '#efeaff'; c.beginPath(); c.moveTo(-11, 12); c.lineTo(-11, -2); c.arc(0, -2, 11, Math.PI, 0); c.lineTo(11, 12); for (let i = 0; i < 4; i++) c.quadraticCurveTo(8 - i * 5.5, 16 + Math.sin(t * 0.15 + i) * 2, 5.5 - i * 5.5, 12); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2b2147'; rr(c, -8, -17, 16, 7, 2); c.fill(); c.stroke(); c.fillRect(-12, -11, 24, 2.4); c.fillStyle = '#8a5cff'; c.fillRect(-8, -13, 16, 1.6);
      c.scale(f, 1); c.fillStyle = '#2a1c2a'; circ(c, -3.5, -1, 1.7); c.fill(); circ(c, 4, -1, 1.7); c.fill(); c.strokeStyle = '#c99a00'; c.lineWidth = 1; circ(c, 4, -1, 3.4); c.stroke(); c.strokeStyle = '#2a1c2a'; c.beginPath(); c.moveTo(-7, -4); c.lineTo(-2, -2.4); c.stroke(); c.beginPath(); c.ellipse(0.5, 5, 2, 2.6, 0, 0, TAU); c.fillStyle = '#7a2f47'; c.fill();
    } else if (bk === 'nova') {
      c.rotate(Math.sin(t * 0.04) * 0.12); starPath(c, 0, 0, 16, 8, 5); c.fillStyle = b.ph === 3 ? '#ffd23f' : '#ffe98a'; c.fill(); c.stroke();
      c.rotate(-Math.sin(t * 0.04) * 0.12); c.scale(f, 1); c.fillStyle = '#2a1c2a'; circ(c, -3, 0, 1.5); c.fill(); circ(c, 4, 0, 1.5); c.fill(); c.strokeStyle = '#2a1c2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6, -3); c.lineTo(-1, -1.2); c.moveTo(7, -3); c.lineTo(2, -1.2); c.stroke(); c.beginPath(); c.arc(0.6, 4, 2.6, 0.2, Math.PI - 0.2); c.stroke();
      c.fillStyle = '#7a5cff'; c.beginPath(); c.moveTo(-8, -10); c.lineTo(-6, -19); c.lineTo(-2, -13); c.lineTo(0, -21); c.lineTo(2, -13); c.lineTo(6, -19); c.lineTo(8, -10); c.closePath(); c.fill(); c.stroke();
      if (b.ph >= 2) { c.globalAlpha = 0.45; c.strokeStyle = '#fff'; c.lineWidth = 1; circ(c, 0, 0, 19 + Math.sin(t * 0.2) * 2); c.stroke(); }
    }
    c.restore();
  }
  function drawProj(c, q, th, t, S) {
    const cx = q.x + q.w / 2, cy = q.y + q.h / 2, k = q.k;
    c.save(); c.translate(cx, cy);
    if (MA.proj(c, q, t, HH)) { c.restore(); return; }
    switch (k) {
      case 'star': if (q.big) { c.globalAlpha = 0.35; c.fillStyle = '#fff3a0'; circ(c, -Math.sign(q.vx) * 7, 0, 8); c.fill(); circ(c, -Math.sign(q.vx) * 14, 0, 5); c.fill(); c.globalAlpha = 1; } c.rotate(t * 0.3); starPath(c, 0, 0, q.big ? 12 : 6, q.big ? 5.6 : 2.8, 5); c.fillStyle = '#ffe27a'; c.fill(); c.strokeStyle = '#b07a00'; c.lineWidth = 1; c.stroke(); break;
      case 'air': c.fillStyle = 'rgba(255,255,255,.8)'; circ(c, 0, 0, 4 + (14 - q.t) * 0.3); c.fill(); break;
      case 'flame': { const a = q.t / 24; c.fillStyle = a > 0.5 ? '#ffd24a' : '#ff7a2a'; c.globalAlpha = 0.5 + a * 0.5; circ(c, 0, 0, 3 + (1 - a) * 4); c.fill(); c.fillStyle = '#ff4a1a'; circ(c, 1, 0, 1.6 + (1 - a) * 2); c.fill(); break; }
      case 'icebr': { const a = q.t / 20; c.globalAlpha = 0.5 + a * 0.5; c.fillStyle = '#c8f0ff'; c.rotate(t * 0.2); starPath(c, 0, 0, 4 + (1 - a) * 3, 1.8, 6); c.fill(); break; }
      case 'leaf': c.rotate(t * 0.5); c.fillStyle = '#6fcf5a'; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 8, 3.6, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#3f9a3a'; c.beginPath(); c.moveTo(-7, 0); c.lineTo(7, 0); c.stroke(); break;
      case 'bub': c.fillStyle = 'rgba(160,230,255,.4)'; c.strokeStyle = 'rgba(70,180,240,.95)'; c.lineWidth = 1.2; circ(c, 0, 0, 6.2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; circ(c, -2, -2, 1.4); c.fill(); break;
      case 'bomb': c.fillStyle = (q.t < 20 && (q.t >> 2) % 2) ? '#d84a3a' : '#3a4050'; c.strokeStyle = OUT; c.lineWidth = 1; circ(c, 0, 0, 4.6); c.fill(); c.stroke(); c.strokeStyle = '#a07a40'; c.beginPath(); c.moveTo(1, -4); c.quadraticCurveTo(3, -7, 5, -5); c.stroke(); c.fillStyle = '#ffe03a'; circ(c, 5, -5.4, 1.3); c.fill(); break;
      case 'zball': { const g = c.createRadialGradient(0, 0, 1, 0, 0, 14); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#ffe95a'); g.addColorStop(1, 'rgba(255,190,40,0)'); c.fillStyle = g; circ(c, 0, 0, 14); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * 0.6; c.beginPath(); c.moveTo(Math.cos(a) * 4, Math.sin(a) * 4); c.lineTo(Math.cos(a + 0.35) * 8, Math.sin(a + 0.35) * 8); c.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); c.stroke(); } break; }
      case 'beam': { const d = Math.sign(q.vx) || 1; c.scale(d, 1); c.globalAlpha = Math.min(1, q.t / 12); c.fillStyle = 'rgba(150,200,255,.45)'; c.beginPath(); c.moveTo(-10, -15); c.quadraticCurveTo(15, 0, -10, 15); c.quadraticCurveTo(2, 0, -10, -15); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-6, -12); c.quadraticCurveTo(11, 0, -6, 12); c.quadraticCurveTo(4, 0, -6, -12); c.fill(); break; }
      case 'spore': c.fillStyle = '#e8c8f0'; c.strokeStyle = OUT; c.lineWidth = 1; circ(c, 0, 0, 4.2); c.fill(); c.stroke(); c.fillStyle = '#c88ad8'; circ(c, -1, -1, 1.4); c.fill(); break;
      case 'orb': c.fillStyle = 'rgba(190,150,255,.38)'; circ(c, 0, 0, 6.4 + Math.sin(t * 0.3) * 0.8); c.fill(); c.fillStyle = '#c9a8ff'; circ(c, 0, 0, 4); c.fill(); c.fillStyle = '#fff'; circ(c, -1, -1, 1.5); c.fill(); break;
      case 'fb': c.fillStyle = '#ff7a2a'; circ(c, 0, 0, 4); c.fill(); c.fillStyle = '#ffe27a'; circ(c, 0, 0, 2); c.fill(); break;
      case 'ball': c.fillStyle = q.roll ? '#fff' : '#6a6e82'; c.strokeStyle = OUT; c.lineWidth = 1.2; circ(c, 0, 0, q.w / 2); c.fill(); c.stroke(); if (q.roll) { c.fillStyle = '#d6e8f7'; circ(c, -2, -2, 2); c.fill(); } break;
      case 'pellet': c.fillStyle = '#d8c2ff'; c.strokeStyle = '#6a4aa5'; c.lineWidth = 1; starPath(c, 0, 0, 4.4, 2, 4); c.fill(); c.stroke(); break;
      case 'drop': c.fillStyle = '#8fb4ff'; c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(4, 1, 0, 4); c.quadraticCurveTo(-4, 1, 0, -5); c.fill(); break;
      case 'spike': c.fillStyle = '#bfefff'; c.strokeStyle = '#6fb6dc'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5, -7); c.lineTo(5, -7); c.lineTo(0, 8); c.closePath(); c.fill(); c.stroke(); break;
      case 'bolt': case 'pillar': {
        const warn = q.t > q.warn; c.translate(-cx, -cy);
        if (warn) { c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 0.5); c.fillStyle = k === 'bolt' ? '#ffe03a' : '#ff7a2a'; c.fillRect(q.x, q.y, q.w, q.h); c.globalAlpha = 1; c.fillStyle = k === 'bolt' ? '#ffe03a' : '#ff7a2a'; c.fillRect(q.x + q.w / 2 - 1, q.y + q.h - 5, 2, 4); }
        else { c.fillStyle = k === 'bolt' ? '#fff7a8' : '#ffb347'; c.fillRect(q.x, q.y, q.w, q.h); c.fillStyle = k === 'bolt' ? '#ffe03a' : '#ff5a2a'; c.fillRect(q.x + 3, q.y, q.w - 6, q.h); }
        break;
      }
      default: break;
    }
    c.restore();
  }
  function drawItem(c, it, th, t) {
 if (MA.item(c, it, t, HH)) return;
    const cx = it.x + it.w / 2, cy = it.y + it.h / 2;
    if (it.k === 'candy') { c.save(); c.translate(cx, cy + Math.sin(t * 0.1) * 1); c.rotate(Math.sin(t * 0.05) * 0.3); c.fillStyle = ABCOL[it.ab] || '#ff9ad0'; c.strokeStyle = OUT; c.lineWidth = 1; circ(c, 0, 0, 4.4); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-4.4, 0); c.lineTo(-8, -3); c.lineTo(-8, 3); c.closePath(); c.fill(); c.beginPath(); c.moveTo(4.4, 0); c.lineTo(8, -3); c.lineTo(8, 3); c.closePath(); c.fill(); c.restore(); }
    else if (it.k === 'heart') heart(c, cx, cy + Math.sin(t * 0.1) * 1.2, 6, '#ff5f82');
  }

  // the wall that sweeps along in the "auto scroll" stages
  function chaseWall(c, x, camx, WH, t, th) {
    const g = c.createLinearGradient(x - 150, 0, x, 0); g.addColorStop(0, 'rgba(25,10,35,0)'); g.addColorStop(1, 'rgba(25,10,35,.92)');
    c.fillStyle = g; c.fillRect(Math.max(camx - 4, x - 150), 0, x - Math.max(camx - 4, x - 150), WH);
    c.fillStyle = '#2a1030'; c.fillRect(x - 6, 0, 6, WH); c.fillStyle = '#f6ecff'; c.strokeStyle = OUT; c.lineWidth = 1;
    for (let y = 4; y < WH; y += 16) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 11 + Math.sin(t * 0.2 + y) * 2, y + 8); c.lineTo(x, y + 16); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#ff5a6a'; for (const y of [WH * 0.3, WH * 0.62]) { circ(c, x - 18, y, 3.2); c.fill(); }
  }
  // dark rooms: the stage goes dark; only a halo around the heroes (and any flames) shows
  let DK = null;
  function darkness(c, S, o, camx, oy, sc, dpr) {
    const zs = S.L.meta.dark; if (!zs || typeof document === 'undefined') return;
    const alive = S.ps.filter(p => !p.dead); if (!alive.length) return;
    if (alive.every(p => p.y > S.L.bh)) return;
    let a = 0; const hx = alive.reduce((m, p) => m + p.x + p.w / 2, 0) / alive.length;
    for (const z of zs) { const x0 = z[0] * TS, x1 = (z[1] + 1) * TS, d = hx < x0 ? x0 - hx : hx > x1 ? hx - x1 : 0; a = Math.max(a, Math.max(0, 1 - d / 70)); }
    if (a <= 0.02) return;
    const W = Math.round(o.w * dpr), Hh = Math.round(o.h * dpr);
    if (!DK) DK = document.createElement('canvas'); if (DK.width !== W || DK.height !== Hh) { DK.width = W; DK.height = Hh; }
    const k = DK.getContext('2d'); k.setTransform(dpr, 0, 0, dpr, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, o.w, o.h); k.fillStyle = 'rgba(6,4,18,' + (0.9 * a).toFixed(3) + ')'; k.fillRect(0, 0, o.w, o.h);
    k.globalCompositeOperation = 'destination-out';
    const lamp = (x, y, r) => { const sx = (x - camx) * sc, sy = oy + y * sc, rr_ = r * sc, g = k.createRadialGradient(sx, sy, rr_ * 0.15, sx, sy, rr_); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); k.fillStyle = g; k.fillRect(sx - rr_, sy - rr_, rr_ * 2, rr_ * 2); };
    for (const p of alive) lamp(p.x + p.w / 2, p.y + p.h / 2, 74);
    for (const q of S.pr) if (q.k === 'flame' || q.k === 'fb' || q.k === 'bolt') lamp(q.x + q.w / 2, q.y + q.h / 2, 38);
    for (const e of S.en) if (!e.dead && (e.k === 'bobo' || e.k === 'piri' || e.k === 'kurage' || e.k === 'boss' && e.bk === 'spook')) lamp(e.x + e.w / 2, e.y + e.h / 2, 30);
    c.drawImage(DK, 0, 0, o.w, o.h); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---------------- the stage ----------------
  // every character is painted on a small side canvas first, then lit from the upper left and shaded underneath, then stamped into the world
  // 大きさごとに 小さい 紙を いくつか 持ち、じゅんばんに 使う（1まいを 使い回すと、かくたびに 紙ぜんぶの コピーが おきて おそい）
  const sides = {}, SIDE_N = 8;
  function sideOf(n) { const q = sides[n] || (sides[n] = { i: 0, a: [] }); q.i = (q.i + 1) % SIDE_N; if (!q.a[q.i]) { const el = document.createElement('canvas'); el.width = el.height = n; q.a[q.i] = el; } return q.a[q.i]; }
  function lit(c, x, y, half, k, paint) {
    if (typeof document === 'undefined') { paint(c); return; }
    k = Math.min(4, Math.max(1, k)); const n = Math.ceil(half * 2 * k), side = sideOf(n), g = side.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, n + 1, n + 1); g.setTransform(k, 0, 0, k, (half - x) * k, (half - y) * k); g.save(); paint(g); g.restore();
    g.setTransform(k, 0, 0, k, half * k, half * k); g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; const r = half * 0.42;
    let q = g.createRadialGradient(-r * 0.35, -r * 0.55, 0, -r * 0.35, -r * 0.55, r * 1.1); q.addColorStop(0, 'rgba(255,255,255,.42)'); q.addColorStop(0.55, 'rgba(255,255,255,.08)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(-half, -half, half * 2, half * 2);
    q = g.createLinearGradient(-r * 0.2, -r * 0.1, r * 0.25, r); q.addColorStop(0, 'rgba(50,14,80,0)'); q.addColorStop(1, 'rgba(60,20,90,.20)'); g.fillStyle = q; g.fillRect(-half, -half, half * 2, half * 2);
    c.drawImage(side, 0, 0, n, n, x - half, y - half, n / k, n / k);
  }
  // a soft shadow on the floor below a character (fades with height)
  function shadow(c, S, x, y, w) {
    const tx = Math.floor(x / TS); let ty = Math.floor((y - 1) / TS); for (let i = 0; i < 5 && ty < S.L.H; i++, ty++) { const q = E.tl(S, tx, ty); if (E.SOLID[q] || q === T.ONEWAY) { const d = ty * TS - y; if (d < -6) return; c.fillStyle = 'rgba(20,10,45,' + (0.26 * (1 - Math.min(1, Math.max(0, d) / 70))).toFixed(3) + ')'; c.beginPath(); c.ellipse(x, ty * TS + 1.2, w * (0.62 - Math.max(0, d) * 0.003), 2, 0, 0, TAU); c.fill(); return; } }
  }
  function draw(c, S, o) {
    const th = THEMES[o.theme] || THEMES.meadow, sc = o.sc, dpr = o.dpr || 1, t = o.t || S.f;
    const L = S.L, W = L.W * TS, WH = 208, tall = L.H > 13;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    SC.skyLayer(c, th, o.theme, o.w, o.h, t, S.cam.x); c.__k = sc * dpr;
    const vw = o.w / sc;
    const camx = L.multi ? S.cam.x : Math.max(0, Math.min(W - vw, S.cam.x)), oy = Math.max(0, (o.h - WH * sc) / 2), camy = tall ? S.cam.y || 0 : 0;
    S.vw = vw;
    c.save(); c.translate(0, oy); c.scale(sc, sc);
    backdrop(c, th, o.theme, camx, t, vw, WH, sc * dpr);
    if (L.multi) { c.beginPath(); c.rect(0, 0, vw, WH); c.clip(); }
    c.translate(-Math.round(camx * sc) / sc, -Math.round(camy * sc) / sc);
    const room = L.multi ? E.roomAt(S, S.ps[0].x + 5, S.ps[0].y + 6) : null; if (room && room[4]) { c.fillStyle = 'rgba(14,8,34,.42)'; c.fillRect(camx, camy, vw, WH); }
    if (S.shake > 0) c.translate((S.f % 2 ? 1 : -1) * Math.min(2, S.shake * 0.3), 0);
    const tx0 = Math.max(0, Math.floor(camx / TS)), tx1 = Math.min(L.W - 1, Math.floor((camx + vw) / TS) + 1);
    const ty0 = Math.max(0, Math.floor(camy / TS)), ty1 = Math.min(L.H - 1, Math.floor((camy + WH) / TS));
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) { const tt = E.tl(S, tx, ty); if (tt) drawTile(c, S, th, o.theme, tx, ty, t, tt); }
    // the ground below the world (pits show the dark)
    if (room) { c.fillStyle = SC.dk(th.dark, 0.55); const a = room[0] * TS, b = (room[2] + 1) * TS, u = room[1] * TS, d = (room[3] + 1) * TS; if (a > camx) c.fillRect(camx, camy, a - camx, WH); if (b < camx + vw) c.fillRect(b, camy, camx + vw - b, WH); if (u > camy) c.fillRect(camx, camy, vw, u - camy); if (d < camy + WH) c.fillRect(camx, d, vw, camy + WH - d); }
    for (const it of S.it) drawItem(c, it, th, t);
    for (const e of S.en) { if (e.dead) continue; if (e.sup) MA.aura(c, e, t, HH); if (e.x + 40 < camx || e.x - 40 > camx + vw || e.y + 60 < camy || e.y - 60 > camy + WH) continue; const ex = e.x + e.w / 2, ey = e.y + e.h / 2, K = sc * dpr; shadow(c, S, ex, e.y + e.h, e.w); if (e.k === 'boss') lit(c, ex, ey, 40, K, g => drawBoss(g, e, th, t, S)); else lit(c, ex, ey, e.mid ? 34 : 18, K, g => drawEnemy(g, e, th, t, S)); }
    for (const q of S.pr) drawProj(c, q, th, t, S);
    for (let i = S.ps.length - 1; i >= 0; i--) { const p = S.ps[i]; if (!p.dead) shadow(c, S, p.x + p.w / 2, p.y + p.h, p.w); if (p.can) continue; drawHero(c, S, p, t, { id: i, lit: sc * dpr }); }
    if (o.fx) o.fx.draw(c);
    if (S.ch) chaseWall(c, S.ch.x, camx, WH, t, th);
    if (S.tm.length) for (const q of S.tm) if (q.k === 'f') { const x = (q.i % L.W) * TS + 8, y = ((q.i / L.W) | 0) * TS + 8, g = c.createRadialGradient(x, y, 0, x, y, 15); g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#ffe06a'); g.addColorStop(1, 'rgba(255,110,20,0)'); c.fillStyle = g; circ(c, x, y, 15); c.fill(); c.strokeStyle = '#fff3a8'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.7; c.beginPath(); c.moveTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); c.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.stroke(); } }
    c.restore();
    darkness(c, S, o, camx, oy - camy * sc, sc, dpr);
    // fill below / above the world when the screen is taller than the level
    if (oy > 0) { c.fillStyle = th.dark; c.fillRect(0, oy + WH * sc, o.w, o.h); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const HH = { starPath, crest, faceE, drawHeroBody, drawEnemy, THEMES, SC };
  const PA = { H: HH, MORE: MA, THEMES, ABCOL, Fx, feed, draw, drawHero, drawHeroBody, drawEnemy, drawBoss, drawTile, drawItem, heart, starPath, rr, circ, crest, sky, backdrop, OUT };
  if (typeof module === 'object' && module && module.exports) module.exports = PA;
  root.PuffArt = PA;
})(typeof window !== 'undefined' ? window : globalThis);
