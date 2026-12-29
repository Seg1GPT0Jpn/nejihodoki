// ひまつぶし工房：更新を 取りこむ あいだの 画面（進みぐあい ＋ 待ち時間の ミニゲーム「ネジ キャッチ」）
// KoboUpdatePlay.run(worker, done)：待機中の 新しい sw.js に PREPARE を たのみ、終わったら done()。1.2秒 以内に 終われば 画面は 出さない。
// KoboUpdatePlay.boot()：はじめての 起動で 1.2秒 以上 かかる ときの 同じ 画面（index.html の はじめで よぶ）。ハブと 部品が そろったら ボタンで 閉じる
// ミニゲーム：箱を 左右に うごかして、落ちてくる ネジと ほしを とる。さびた くぎは よける。負けは なし（れんぞくが 0 に もどるだけ）。
(function (root) {
  'use strict';
  const ja = () => !(root.KoboI18n && root.KoboI18n.lang && root.KoboI18n.lang !== 'ja'), L = (a, b) => (ja() ? a : b);
  const CSS = '.kup{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:10px;padding:calc(14px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));background:#16324a;color:#fff;font-family:var(--kb-font-body,system-ui,sans-serif);touch-action:none;user-select:none;-webkit-user-select:none}'
    + '.kup h2{margin:0;font-size:19px;font-weight:800}.kup .b{width:min(420px,100%);height:12px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden}.kup .b i{display:block;height:100%;width:0;border-radius:9px;background:#ffd24d;transition:width .25s}'
    + '.kup p{margin:0;font-size:14px;min-height:20px}.kup canvas{flex:1;min-height:0;width:min(520px,100%);border-radius:18px;background:#23506f;touch-action:none}.kup button{min-height:48px;padding:0 30px;border:0;border-radius:99px;background:#ffd24d;color:#16324a;font:800 17px inherit;font-family:inherit}.kup button[hidden]{display:none}';
  // ---------- ミニゲームの 中身（絵と べつ。試験も これを 使う） ----------
  function newGame(seed) { return { w: 100, h: 130, x: 50, tx: 50, t: 0, next: 0.5, items: [], got: 0, combo: 0, best: 0, r: (seed || 1) >>> 0, fx: [] }; }
  const rnd = g => { g.r = (Math.imul(g.r, 1664525) + 1013904223) >>> 0; return g.r / 4294967296; };
  function step(g, dt) {
    g.t += dt; g.x += (g.tx - g.x) * Math.min(1, dt * 16); g.next -= dt;
    if (g.next <= 0) { const q = rnd(g), lv = Math.min(1, g.t / 60); g.items.push({ k: q < 0.1 ? 'star' : q < 0.28 + lv * 0.1 && g.t > 4 ? 'rust' : 'screw', x: 9 + rnd(g) * 82, y: -8, v: 34 + rnd(g) * 14 + lv * 26, a: rnd(g) * 6 }); g.next = 0.85 - lv * 0.4; }
    for (const i of g.items) {
      i.y += i.v * dt; i.a += dt * 3;
      if (!i.dead && i.y > g.h - 20 && i.y < g.h - 9 && Math.abs(i.x - g.x) < 14) { i.dead = 1; if (i.k === 'rust') { g.combo = 0; g.fx.push({ x: i.x, y: g.h - 22, t: 0, s: L('あいた！', 'Ouch!'), c: '#ff9a8a' }); } else { g.combo++; g.best = Math.max(g.best, g.combo); const p = (i.k === 'star' ? 5 : 1) + (g.combo >= 10 ? 1 : 0); g.got += p; g.fx.push({ x: i.x, y: g.h - 22, t: 0, s: '+' + p, c: '#ffe58a' }); } }
      else if (!i.dead && i.y > g.h + 6) { i.dead = 1; if (i.k !== 'rust') g.combo = 0; }
    }
    g.items = g.items.filter(i => !i.dead); for (const f of g.fx) f.t += dt; g.fx = g.fx.filter(f => f.t < 0.8);
  }
  function draw(c, g, W, H) {
    const s = Math.min(W / g.w, H / g.h), ox = (W - g.w * s) / 2; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(s, 0, 0, s, ox, H - g.h * s); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#17283a';
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(12 + i * 16, 18 + (i * 37) % 80, 2 + i % 3, 0, 7); c.fill(); }
    for (const i of g.items) {
      c.save(); c.translate(i.x, i.y); c.rotate(i.k === 'star' ? i.a * 0.5 : Math.sin(i.a) * 0.35); c.lineWidth = 1;
      if (i.k === 'star') { c.fillStyle = '#ffd24d'; c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 2.8 : 6, a = k * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
      else if (i.k === 'rust') { c.fillStyle = '#b4532e'; c.beginPath(); c.moveTo(-1.6, -4); c.lineTo(1.6, -4); c.lineTo(0.3, 7); c.lineTo(-0.3, 7); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.rect(-4.5, -6.4, 9, 2.6); c.fill(); c.stroke(); }
      else { c.fillStyle = '#c9d6e2'; c.beginPath(); c.rect(-1.9, -2, 3.8, 9); c.fill(); c.stroke(); c.lineWidth = 0.7; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-1.9, 1 + k * 2.2); c.lineTo(1.9, 2 + k * 2.2); c.stroke(); } c.lineWidth = 1; c.fillStyle = '#eef4fa'; c.beginPath(); c.ellipse(0, -3.4, 5, 2.8, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-2, -3.4); c.lineTo(2, -3.4); c.stroke(); }
      c.restore();
    }
    c.save(); c.translate(g.x, g.h - 13); c.lineWidth = 1.2; c.fillStyle = '#e8743b'; c.beginPath(); c.moveTo(-15, -5); c.lineTo(15, -5); c.lineTo(12, 9); c.lineTo(-12, 9); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff9a5c'; c.beginPath(); c.rect(-16, -7, 32, 4); c.fill(); c.stroke();
    c.fillStyle = '#17283a'; for (const k of [-4, 4]) { c.beginPath(); c.arc(k, 1.4, 1.1, 0, 7); c.fill(); } c.beginPath(); c.arc(0, 2.6, 1.8, 0.2, Math.PI - 0.2); c.stroke(); c.restore();
    c.textAlign = 'center'; for (const f of g.fx) { c.globalAlpha = 1 - f.t; c.fillStyle = f.c; c.font = '800 7px sans-serif'; c.fillText(f.s, f.x, f.y - f.t * 14); } c.globalAlpha = 1;
    c.fillStyle = '#fff'; c.font = '800 8px sans-serif'; c.textAlign = 'left'; c.fillText(String(g.got), 4, 10); if (g.combo > 2) { c.font = '800 5px sans-serif'; c.fillStyle = '#ffe58a'; c.fillText(g.combo + L('れんぞく', ' in a row'), 4, 17); }
  }
  // ---------- 画面 ----------
  function screen(go, t) {
    t = t || { a: L('新しい版を とりこみ中', 'Getting the new version'), b: L('新しい版で はじめる', 'Start the new version') };
    const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const d = document.createElement('div'); d.className = 'kup'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    const h = document.createElement('h2'), b = document.createElement('div'), i = document.createElement('i'), p = document.createElement('p'), cv = document.createElement('canvas'), btn = document.createElement('button'); h.textContent = t.a; h.id = 'kupT'; d.setAttribute('aria-labelledby', 'kupT'); b.className = 'b'; b.append(i); p.setAttribute('aria-live', 'polite'); p.textContent = L('待つあいだ、箱を うごかして ネジを あつめよう！', 'While you wait, slide the box to catch the screws!'); btn.type = 'button'; btn.textContent = t.b; btn.hidden = true; d.append(h, b, p, cv, btn); (document.body || document.documentElement).append(d);
    const g = newGame(Date.now()), c = cv.getContext('2d'); let raf = 0, last = 0, touched = -1e9, ready = 0, gone = false, W = 0, H = 0;
    const fit = () => { const r = cv.getBoundingClientRect(), q = Math.min(2, root.devicePixelRatio || 1); W = cv.width = Math.max(2, Math.round(r.width * q)); H = cv.height = Math.max(2, Math.round(r.height * q)); g.h = Math.max(100, Math.min(220, 100 * H / W)); };
    const move = e => { const r = cv.getBoundingClientRect(), s = Math.min(r.width / g.w, r.height / g.h); g.tx = Math.max(14, Math.min(86, (e.clientX - r.left - (r.width - g.w * s) / 2) / s)); touched = performance.now(); };
    const keys = e => { const k = e.key; if (k === 'ArrowLeft' || k === 'a') g.tx = Math.max(14, g.tx - 12); else if (k === 'ArrowRight' || k === 'd') g.tx = Math.min(86, g.tx + 12); else return; touched = performance.now(); e.preventDefault(); e.stopPropagation(); };
    d.addEventListener('pointerdown', move); d.addEventListener('pointermove', move); root.addEventListener('keydown', keys, true); root.addEventListener('resize', fit); fit();
    const leave = () => { if (gone) return; gone = true; cancelAnimationFrame(raf); root.removeEventListener('keydown', keys, true); btn.disabled = true; btn.textContent = L('ひらいています…', 'Opening…'); go(); };
    btn.onclick = leave;
    const loop = n => { if (gone) return; raf = requestAnimationFrame(loop); step(g, Math.min(0.05, (n - (last || n)) / 1000)); last = n; draw(c, g, W, H); if (ready && n - ready > 1200 && performance.now() - touched > 4000) leave(); /* 遊んでいなければ 自分で ひらく */ };
    raf = requestAnimationFrame(loop);
    return { game: g, close() { d.remove(); st.remove(); }, progress(n, all) { i.style.width = (all ? n / all * 100 : 100) + '%'; }, ready() { if (ready) return; ready = performance.now(); i.style.width = '100%'; h.textContent = L('じゅんびが できました！', 'Ready!'); p.textContent = L('いつでも はじめられます。もうすこし 遊んでも だいじょうぶ', 'Start any time, or keep playing a little'); btn.hidden = false; fit(); } };
  }
  function run(worker, done) {
    let scr = null, fin = false, last = [0, 0], idle = 0; const ch = new MessageChannel();
    const end = () => { if (fin) return; fin = true; clearTimeout(late); clearTimeout(idle); if (scr) scr.ready(); else done(); };
    const beat = () => { clearTimeout(idle); idle = setTimeout(end, 20000); }; // 20秒 なにも 進まない：あきらめて はじめる（のこりは 使うときに 取る）
    const late = setTimeout(() => { if (fin) return; scr = screen(done); scr.progress(last[0], last[1]); api.screen = scr; }, 1200);
    ch.port1.onmessage = e => { const m = e.data || {}; beat(); if (m.done) end(); else { last = [m.n, m.all]; if (scr) scr.progress(m.n, m.all); } };
    beat(); worker.postMessage({ type: 'PREPARE' }, [ch.port2]);
  }
  function boot() {
    let k = 0; const scr = screen(() => scr.close(), { a: L('はじめての じゅんび中', 'Getting things ready'), b: L('はじめる', 'Start') }); api.screen = scr;
    const tick = setInterval(() => { const n = performance.getEntriesByType('resource').length; k = Math.max(k, Math.min(0.92, n / 60)); scr.progress(k, 1); }, 250);
    const loaded = new Promise(r => { if (document.readyState === 'complete') r(); else root.addEventListener('load', r); }), sw = navigator.serviceWorker, wait = ms => new Promise(r => setTimeout(r, ms));
    loaded.then(() => Promise.race([sw ? sw.ready : null, wait(15000)])).then(() => { clearInterval(tick); scr.ready(); });
  }
  const api = { run, boot, screen, newGame, step, draw }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KoboUpdatePlay = api;
})(typeof window !== 'undefined' ? window : globalThis);
