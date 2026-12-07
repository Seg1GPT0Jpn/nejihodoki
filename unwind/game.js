// ほどきや ─ UNWIND ─  一人称探索（レイキャスト）× ターン制RPG × 照準と弾よけのバトル
(() => {
  'use strict';
  const D = window.UNW_DATA;
  const W = 640, H = 400, RW = 320, RH = 200, TS = 64;
  const FONT = '"DotGothic16","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif';
  const f = (px) => `${px}px ${FONT}`;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rint = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);

  // ---------- 画面 ----------
  const cv = $('cv'), ctx = cv.getContext('2d');
  const view = document.createElement('canvas'); view.width = RW; view.height = RH;
  const vctx = view.getContext('2d'); const vimg = vctx.createImageData(RW, RH);
  const vbuf = new Uint32Array(vimg.data.buffer); const zbuf = new Float32Array(RW);
  let SC = 1;
  function resize() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px';
    SC = clamp(s * (devicePixelRatio || 1), 1, 3);
    cv.width = Math.round(W * SC); cv.height = Math.round(H * SC);
    ctx.setTransform(SC, 0, 0, SC, 0, 0);
  }
  addEventListener('resize', resize); resize();

  // ---------- 設定・購入・セーブ ----------
  const SAVE_KEY = 'unwind_save_v1', SET_KEY = 'unwind_settings_v1', BUY_KEY = 'unwind_purchases_v1';
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 保存できない環境 */ } } };
  const SET = Object.assign({ sound: true, sens: 1, assist: false, skin: 'default' }, JSON.parse(LS.get(SET_KEY) || '{}'));
  const saveSet = () => LS.set(SET_KEY, JSON.stringify(SET));
  // 版：test＝テスト購入（開発用） / demo＝itch.io のブラウザ体験版 / full＝itch.io の有料ダウンロード版（edition.js で切りかえ）
  const ED = Object.assign({ mode: 'test', itchUrl: '', price: '¥480' }, window.UNWIND_EDITION || {});
  let OWNED = ED.mode === 'full' ? new Set(D.PRODUCTS.map((p) => p.id)) : ED.mode === 'demo' ? new Set() : new Set(JSON.parse(LS.get(BUY_KEY) || '[]'));
  const owns = (id) => OWNED.has(id);
  const SKINS = {
    default: { name: 'ふつう', cross: '#f4efe2', soul: '#ff8a3d', need: null },
    gold: { name: 'ゴールド', cross: '#ffd84a', soul: '#ffcc22', need: 'skin_gold' },
    neon: { name: 'ネオン', cross: '#3dfcff', soul: '#ff3df0', need: 'skin_neon' },
  };
  const skin = () => SKINS[SET.skin] && (!SKINS[SET.skin].need || owns(SKINS[SET.skin].need)) ? SKINS[SET.skin] : SKINS.default;

  // 決済アダプター。demo 版は itch.io の購入ページを ひらく（購入は itch.io が あつかう）。
  function openItch() {
    if (!ED.itchUrl) { ask('購入ページの URL が まだ 設定されていません（edition.js の itchUrl）。', true); return; }
    let w = null; try { w = window.open(ED.itchUrl, '_blank'); if (w) w.opener = null; } catch (e) { /* ブロック */ }
    if (!w) ask('購入ページ：\n' + ED.itchUrl, true);
  }
  const Billing = {
    mode: ED.mode,
    buy(p) {
      if (ED.mode === 'demo') { openItch(); return Promise.resolve(false); }
      if (ED.mode === 'full') return Promise.resolve(true);
      return new Promise((res) => {
        ask(`【テスト購入】\n${p.name}（${p.price}）\n\nいまはテストモードです。実際の お金は かかりません。\n購入したことに しますか？`).then(res);
      });
    },
  };
  function grant(p) {
    OWNED.add(p.id); (p.grants || []).forEach((g) => OWNED.add(g));
    if (ED.mode === 'test') LS.set(BUY_KEY, JSON.stringify([...OWNED]));
  }

  // ページの中の 確認ダイアログ（confirm/alert が使えない環境でも動くように）
  function ask(msg, okOnly) {
    return new Promise((res) => {
      const ov = $('ov-ask'); $('ask-msg').textContent = msg;
      $('ask-no').style.display = okOnly ? 'none' : '';
      ov.classList.add('on');
      const done = (v) => { ov.classList.remove('on'); $('ask-yes').onclick = $('ask-no').onclick = null; res(v); };
      $('ask-yes').onclick = () => done(true); $('ask-no').onclick = () => done(false);
    });
  }
  const NEW_STATE = () => ({
    floor: 0, x: 1.5, y: 1.5, a: 0, hp: 20, mhp: 20, lv: 1, exp: 0, atk: 4, def: 0, bolts: 0,
    kizuna: 0, kills: 0, freed: 0, items: [], weapon: 'rusty', armor: null, weapons: ['rusty'], armors: [],
    res: {}, flags: {}, time: 0,
  });
  let S = NEW_STATE();
  const EXP = [0, 8, 20, 40, 70, 110, 160, 230, 320, 450, 600];
  const atkTotal = () => S.atk + D.WEAPONS[S.weapon].atk;
  const defTotal = () => S.def + (S.armor ? D.ARMORS[S.armor].def : 0);
  const hasSave = () => !!LS.get(SAVE_KEY);
  function saveGame() { try { LS.set(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 容量いっぱい */ } }
  function loadGame() {
    try {
      const s = JSON.parse(LS.get(SAVE_KEY)); if (!s) return false;
      if (!(s.floor < D.FLOORS.length)) return false; // 体験版に 入っていない フロアの きろく
      S = Object.assign(NEW_STATE(), s); CUR = buildFloor(S.floor); return true;
    } catch (e) { return false; }
  }

  // ---------- 音 ----------
  const AU = { ctx: null, master: null, cur: null, step: 0, next: 0, want: null };
  // 4曲（タイトル・ショップ・通常戦闘・ボス戦）は music.js のエンジンで 鳴らす。フロアの曲と エンディングは ここの 簡単な シーケンサー
  const MUS = window.UnwindMusic || null, MUS_VOL = 0.8;
  const MUS_MAP = { title: 'title', shop: 'shop', battle: 'battle', boss: 'boss', final: 'boss' };
  function auInit() {
    if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
    try {
      AU.ctx = new (window.AudioContext || window.webkitAudioContext)();
      AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.5; AU.master.connect(AU.ctx.destination);
      AU.next = AU.ctx.currentTime + 0.05;
      if (MUS) { MUS.init(AU.ctx, AU.ctx.destination); MUS.setVolume(SET.sound ? MUS_VOL : 0); }
      const want = AU.want; AU.want = undefined; playSong(want);
    } catch (e) { AU.ctx = null; }
  }
  // タイトルなどで 最初に どこかを 押したら 音を はじめる
  addEventListener('pointerdown', () => auInit(), true);
  function tone(freq, dur, type = 'square', vol = 0.12, slide = 0, when = 0) {
    if (!AU.ctx || !SET.sound) return;
    const t = AU.ctx.currentTime + Math.max(0, when);
    const o = AU.ctx.createOscillator(), g = AU.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + dur + 0.02);
  }
  let noiseBuf = null;
  function noise(dur, vol = 0.2) {
    if (!AU.ctx || !SET.sound) return;
    if (!noiseBuf) { noiseBuf = AU.ctx.createBuffer(1, AU.ctx.sampleRate, AU.ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = AU.ctx.createBufferSource(), g = AU.ctx.createGain(); s.buffer = noiseBuf;
    const t = AU.ctx.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(g); g.connect(AU.master); s.start(t); s.stop(t + dur);
  }
  const SFX = {
    shoot() { noise(0.07, 0.22); tone(260, 0.08, 'square', 0.1, -180); },
    hit() { tone(140, 0.14, 'sawtooth', 0.18, -90); },
    crit() { tone(900, 0.06, 'square', 0.1); tone(160, 0.2, 'sawtooth', 0.2, -110, 0.03); },
    unscrew() { tone(500, 0.06, 'square', 0.09, 500); tone(1000, 0.1, 'triangle', 0.1, 400, 0.07); },
    deny() { tone(1200, 0.04, 'square', 0.07); tone(700, 0.06, 'square', 0.06, 0, 0.04); },
    blip() { tone(660, 0.03, 'square', 0.04); },
    text(v) { tone(v || 440, 0.025, 'square', 0.03); },
    hurt() { tone(180, 0.22, 'square', 0.18, -130); noise(0.12, 0.15); },
    heal() { [523, 659, 784].forEach((x, i) => tone(x, 0.12, 'triangle', 0.12, 0, i * 0.08)); },
    lvl() { [523, 659, 784, 1046].forEach((x, i) => tone(x, 0.16, 'square', 0.08, 0, i * 0.1)); },
    free() { [392, 523, 659, 784, 1046, 1318].forEach((x, i) => tone(x, 0.25, 'triangle', 0.11, 0, i * 0.09)); },
    brk() { noise(0.5, 0.3); tone(110, 0.5, 'sawtooth', 0.2, -70); },
    enc() { [880, 0, 880, 1175].forEach((x, i) => x && tone(x, 0.07, 'square', 0.08, 0, i * 0.06)); },
    door() { tone(80, 0.6, 'sawtooth', 0.12, 40); noise(0.3, 0.08); },
  };
  // 曲：8分音符の ならび（. は休み）
  function parseSeq(str) {
    const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    return str.trim().split(/\s+/).map((s) => {
      if (s === '.') return 0;
      const m = /^([A-G])(#?)(\d)$/.exec(s); if (!m) return 0;
      const midi = 12 * (+m[3] + 1) + N[m[1]] + (m[2] ? 1 : 0);
      return 440 * Math.pow(2, (midi - 69) / 12);
    });
  }
  const SONGS = {
    title: { bpm: 84, mel: parseSeq('E4 . G4 A4 B4 . A4 G4 E4 . D4 E4 G4 . . . E4 . G4 A4 B4 . D5 B4 A4 . G4 A4 E4 . . .'), bass: parseSeq('A2 . . . E3 . . . F2 . . . C3 . . . A2 . . . E3 . . . F2 . . . E2 . . .') },
    b1: { bpm: 96, mel: parseSeq('A4 . C5 . B4 A4 . . E4 . G4 . A4 . . . A4 . C5 . D5 C5 B4 . G4 . E4 . A4 . . .'), bass: parseSeq('A2 . A2 . E2 . E2 . F2 . F2 . E2 . G#2 .'), vol: 0.025 },
    b2: { bpm: 108, mel: parseSeq('D4 F4 A4 . G4 F4 E4 . D4 F4 A4 . C5 A4 G4 . D4 F4 A4 . G4 F4 E4 . C4 E4 D4 . . . . .'), bass: parseSeq('D2 . D3 . C2 . C3 . A#1 . A#2 . A1 . A2 .'), vol: 0.025 },
    b3: { bpm: 72, mel: parseSeq('B4 . . F#4 . . G4 . A4 . . E4 . . F#4 . G4 . . D4 . . E4 . F#4 . . . . . . .'), bass: parseSeq('B1 . . . . . . . E2 . . . . . . . G1 . . . . . . . F#1 . . . . . . .'), vol: 0.025 },
    battle: { bpm: 150, mel: parseSeq('E5 . E5 D5 E5 . G5 . E5 D5 C5 . D5 . . . E5 . E5 D5 E5 . A5 . G5 E5 D5 . E5 . . .'), bass: parseSeq('A2 A3 A2 A3 G2 G3 G2 G3 F2 F3 F2 F3 G2 G3 G2 G3') },
    boss: { bpm: 160, mel: parseSeq('D5 . D5 . F5 . D5 . A5 . G5 F5 E5 . C5 . D5 . D5 . F5 . A5 . C6 . A#5 A5 G5 . A5 .'), bass: parseSeq('D2 D3 D2 D3 A#1 A#2 A#1 A#2 C2 C3 C2 C3 A1 A2 A1 A2') },
    final: { bpm: 140, mel: parseSeq('B4 . D5 . F#5 . E5 D5 C#5 . A4 . B4 . . . G5 . F#5 E5 D5 . C#5 . D5 . E5 . F#5 . . .'), bass: parseSeq('B1 B2 B1 B2 G1 G2 G1 G2 A1 A2 A1 A2 F#1 F#2 F#1 F#2') },
    end: { bpm: 76, mel: parseSeq('C5 . E5 . G5 . E5 . F5 . A5 . G5 . . . E5 . D5 . C5 . D5 . E5 . . . . . . .'), bass: parseSeq('C3 . . . G2 . . . F2 . . . C3 . . . A2 . . . G2 . . . C3 . . . . . . .') },
  };
  function playSong(id) {
    if (AU.want === id) return; AU.want = id;
    if (!AU.ctx) return;
    if (MUS && MUS_MAP[id]) { AU.cur = null; MUS.play(MUS_MAP[id]); return; }
    if (MUS) MUS.stop();
    AU.cur = id; AU.step = 0; AU.next = AU.ctx.currentTime + 0.1;
  }
  let songBefore = null;
  function musicOverlay(on) { if (on) { if (songBefore === null) { songBefore = AU.want; playSong('shop'); } } else if (songBefore !== null) { const b = songBefore; songBefore = null; playSong(b); } }
  setInterval(() => {
    if (!AU.ctx || !SET.sound || !AU.cur) return;
    const s = SONGS[AU.cur]; if (!s) return;
    const st = 60 / s.bpm / 2, now = AU.ctx.currentTime;
    if (AU.next < now - 0.3) AU.next = now + 0.05;
    while (AU.next < now + 0.2) {
      const m = s.mel[AU.step % s.mel.length], b = s.bass[AU.step % s.bass.length];
      if (m) tone(m, st * 0.85, 'square', s.vol || 0.03, 0, AU.next - now);
      if (b) tone(b, st * 0.95, 'triangle', 0.08, 0, AU.next - now);
      AU.step++; AU.next += st;
    }
  }, 50);

  // ---------- テクスチャ・スプライト ----------
  const packRGB = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  function makeTex(fn) {
    const c = document.createElement('canvas'); c.width = c.height = TS; const g = c.getContext('2d'); fn(g);
    return new Uint32Array(g.getImageData(0, 0, TS, TS).data.buffer.slice(0));
  }
  function speckle(g, n, cols) { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.fillRect(rint(0, 63), rint(0, 63), rint(1, 2), rint(1, 2)); } }
  const TEX = {
    '#': makeTex((g) => {
      g.fillStyle = '#2a1a14'; g.fillRect(0, 0, 64, 64);
      for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
        const x = c * 32 + (r % 2 ? 16 : 0), y = r * 16;
        g.fillStyle = pick(['#6a4030', '#74462f', '#5e3a2a', '#7a4c34']); g.fillRect(x + 1, y + 1, 30, 14);
        g.fillStyle = 'rgba(255,200,150,.12)'; g.fillRect(x + 1, y + 1, 30, 2);
      }
      speckle(g, 140, ['#a0602e', '#8a4a22', '#3a2418', '#c07a3a']);
    }),
    '=': makeTex((g) => {
      g.fillStyle = '#2e3238'; g.fillRect(0, 0, 64, 64);
      for (const x of [4, 24, 44]) {
        const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#4a5058'); gr.addColorStop(0.35, '#a8b0bc'); gr.addColorStop(1, '#3a4048');
        g.fillStyle = gr; g.fillRect(x, 0, 16, 64);
        g.fillStyle = '#6a7280'; g.fillRect(x - 2, 18, 20, 6); g.fillRect(x - 2, 50, 20, 6);
        g.fillStyle = '#c0c8d0'; g.fillRect(x, 19, 16, 1); g.fillRect(x, 51, 16, 1);
      }
      speckle(g, 60, ['#1e2024', '#8a9098', '#5a6068']);
    }),
    '&': makeTex((g) => {
      g.fillStyle = '#241c36'; g.fillRect(0, 0, 64, 64);
      const gear = (cx, cy, r, col) => {
        g.fillStyle = col; g.beginPath();
        for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, rr = i % 2 ? r : r + 4; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
        g.fill(); g.fillStyle = '#241c36'; g.beginPath(); g.arc(cx, cy, r * 0.35, 0, 7); g.fill();
      };
      gear(18, 20, 13, '#a8853a'); gear(46, 44, 15, '#8a6c2e'); gear(52, 10, 7, '#c09a48'); gear(12, 54, 8, '#7a6028');
      speckle(g, 50, ['#1a1428', '#3a2e54']);
    }),
    '>': makeTex((g) => {
      g.fillStyle = '#5a606a'; g.fillRect(0, 0, 64, 64);
      for (let i = -8; i < 64; i += 8) { g.fillStyle = (i / 8) % 2 ? '#e8c030' : '#1a1a1a'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 8, 0); g.lineTo(i + 4, 7); g.lineTo(i - 4, 7); g.fill(); }
      g.fillStyle = '#1a1a1a'; g.fillRect(31, 8, 2, 56);
      g.fillStyle = '#7a808a'; g.fillRect(6, 12, 22, 48); g.fillRect(36, 12, 22, 48);
      g.fillStyle = '#3aff8a'; g.beginPath(); g.moveTo(26, 22); g.lineTo(38, 22); g.lineTo(32, 30); g.fill();
      speckle(g, 40, ['#3a3e44', '#9aa0aa']);
    }),
  };

  // スプライト（128×128 に描く）
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); }
  function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
  function ln(g, x1, y1, x2, y2) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  function eye(g, x, y, r, angry) {
    g.fillStyle = '#fff'; circ(g, x, y, r); g.fillStyle = '#111'; circ(g, x, y + 1, r * 0.5);
    if (angry) { g.strokeStyle = '#111'; g.lineWidth = 3; ln(g, x - r - 2, y - r - 3, x + r, y - r + 1); }
  }
  const ART = {
    gishi(g) {
      g.strokeStyle = '#3a2416'; g.lineWidth = 6; ln(g, 40, 98, 32, 120); ln(g, 88, 98, 96, 120);
      g.fillStyle = '#6e4228'; rr(g, 18, 26, 40, 74, 6); rr(g, 70, 26, 40, 74, 6);
      g.fillStyle = '#a86a3e'; rr(g, 22, 30, 32, 66, 4); rr(g, 74, 30, 32, 66, 4);
      g.fillStyle = '#c88a50'; for (const [x, y] of [[28, 36], [80, 70], [36, 82]]) circ(g, x, y, 3);
      g.fillStyle = '#4c4c58'; rr(g, 55, 20, 18, 86, 7);
      g.fillStyle = '#9a9aaa'; for (let i = 0; i < 4; i++) rr(g, 55, 26 + i * 21, 18, 8, 3);
      eye(g, 64, 62, 11, true);
    },
    bee(g) {
      g.fillStyle = 'rgba(200,230,255,.55)'; ell(g, 34, 42, 24, 14); ell(g, 94, 42, 24, 14);
      g.fillStyle = '#b8b8c4'; g.beginPath(); g.moveTo(56, 98); g.lineTo(72, 98); g.lineTo(64, 124); g.fill();
      g.strokeStyle = '#6a6a78'; g.lineWidth = 2; for (let i = 0; i < 4; i++) ln(g, 58, 102 + i * 5, 70, 100 + i * 5);
      g.fillStyle = '#f0c020'; ell(g, 64, 78, 24, 26);
      g.fillStyle = '#2a2018'; rr(g, 41, 68, 46, 7, 3); rr(g, 42, 84, 44, 7, 3);
      g.fillStyle = '#f0c020'; circ(g, 64, 46, 17);
      eye(g, 57, 44, 6, true); eye(g, 71, 44, 6, true);
      g.strokeStyle = '#2a2018'; g.lineWidth = 3; ln(g, 56, 30, 48, 16); ln(g, 72, 30, 80, 16);
    },
    guard(g) {
      g.strokeStyle = '#8a8a96'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(20 - i * 2 + (i % 2) * 8, 66 - i * 6); g.stroke();
      g.fillStyle = '#5a5e6a'; rr(g, 30, 96, 12, 24, 3); rr(g, 78, 96, 12, 24, 3);
      g.fillStyle = '#7a7e8c'; rr(g, 20, 58, 76, 44, 8);
      g.fillStyle = '#9a9eac'; rr(g, 26, 62, 64, 8, 4);
      g.fillStyle = '#7a7e8c'; rr(g, 66, 20, 50, 44, 8);
      g.fillStyle = '#5a5e6a'; g.beginPath(); g.moveTo(70, 22); g.lineTo(76, 4); g.lineTo(84, 22); g.fill(); g.beginPath(); g.moveTo(100, 22); g.lineTo(108, 4); g.lineTo(114, 22); g.fill();
      g.fillStyle = '#3a3c44'; rr(g, 72, 46, 44, 14, 4); g.fillStyle = '#e8e8e8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(76 + i * 10, 46); g.lineTo(80 + i * 10, 53); g.lineTo(84 + i * 10, 46); g.fill(); }
      g.fillStyle = '#ffcc33'; circ(g, 82, 34, 6); circ(g, 102, 34, 6); g.fillStyle = '#111'; circ(g, 82, 34, 3); circ(g, 102, 34, 3);
      g.strokeStyle = '#c0a060'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 5; i++) { g.arc(96 + i * 6, 64 + i * 7, 3, 0, Math.PI * 2); } g.stroke();
    },
    kettle(g) {
      g.fillStyle = 'rgba(255,255,255,.35)'; circ(g, 104, 22, 10); circ(g, 112, 10, 7); circ(g, 96, 8, 6);
      g.strokeStyle = '#6a3a20'; g.lineWidth = 7; g.beginPath(); g.arc(64, 44, 32, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.fillStyle = '#b06a3a'; g.beginPath(); g.moveTo(92, 72); g.lineTo(118, 40); g.lineTo(124, 46); g.lineTo(100, 90); g.fill();
      const gr = g.createRadialGradient(52, 66, 6, 64, 80, 44); gr.addColorStop(0, '#f0a868'); gr.addColorStop(1, '#8a4a24');
      g.fillStyle = gr; ell(g, 64, 82, 42, 36);
      g.fillStyle = '#6a3a20'; ell(g, 64, 50, 26, 8); g.fillStyle = '#3a2010'; circ(g, 64, 42, 6);
      eye(g, 50, 78, 8, true); eye(g, 78, 78, 8, true);
      g.fillStyle = '#3a1a0a'; ell(g, 64, 98, 8, 5);
    },
    belt(g) {
      const segs = [[22, 100], [40, 108], [60, 106], [76, 92], [80, 72], [72, 54], [78, 36]];
      for (let i = 0; i < segs.length; i++) { const [x, y] = segs[i]; g.fillStyle = i % 2 ? '#2e3036' : '#3c3f46'; circ(g, x, y, 14); g.fillStyle = '#8a8e98'; circ(g, x, y, 5); }
      g.fillStyle = '#3c3f46'; rr(g, 70, 8, 46, 34, 8);
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1a1a1a' : '#e8c030'; g.fillRect(72 + i * 7, 34, 7, 6); }
      eye(g, 84, 22, 7, true); eye(g, 104, 22, 7, true);
      g.fillStyle = '#ff4a3a'; g.beginPath(); g.moveTo(116, 26); g.lineTo(126, 22); g.lineTo(126, 30); g.fill();
    },
    knight(g) {
      g.fillStyle = 'rgba(255,255,255,.4)'; circ(g, 44, 10, 8); circ(g, 84, 8, 9); circ(g, 64, 4, 6);
      g.fillStyle = '#4a4e5a'; rr(g, 34, 96, 20, 30, 4); rr(g, 74, 96, 20, 30, 4);
      g.fillStyle = '#8a92a2'; rr(g, 26, 52, 76, 52, 10);
      g.fillStyle = '#6a7282'; rr(g, 8, 52, 24, 40, 8); rr(g, 96, 52, 24, 40, 8);
      g.fillStyle = '#b8a050'; rr(g, 30, 58, 68, 8, 3);
      g.fillStyle = '#9aa2b2'; circ(g, 64, 34, 24);
      g.fillStyle = '#e8e4d0'; circ(g, 64, 34, 15); g.strokeStyle = '#a03030'; g.lineWidth = 3; ln(g, 64, 34, 74, 26);
      g.strokeStyle = '#333'; g.lineWidth = 1.5; for (let i = 0; i < 8; i++) { const a = Math.PI * 0.8 + i * 0.2; ln(g, 64 + Math.cos(a) * 12, 34 + Math.sin(a) * 12, 64 + Math.cos(a) * 15, 34 + Math.sin(a) * 15); }
      g.fillStyle = '#c0c8d4'; rr(g, 14, 40, 10, 16, 3); rr(g, 104, 40, 10, 16, 3);
    },
    furiko(g) {
      g.fillStyle = 'rgba(220,215,255,.85)'; g.beginPath(); g.moveTo(28, 60);
      g.quadraticCurveTo(28, 10, 64, 10); g.quadraticCurveTo(100, 10, 100, 60); g.lineTo(100, 108);
      for (let i = 0; i < 5; i++) g.quadraticCurveTo(93 - i * 14, 122, 86 - i * 14, 108); g.lineTo(28, 108); g.fill();
      g.strokeStyle = '#b08a3a'; g.lineWidth = 3; ln(g, 64, 50, 52, 96); g.fillStyle = '#d0a848'; circ(g, 52, 98, 9);
      for (const x of [50, 78]) { g.fillStyle = '#fff'; circ(g, x, 40, 9); g.strokeStyle = '#333'; g.lineWidth = 2; ln(g, x, 40, x, 33); ln(g, x, 40, x + 5, 42); }
    },
    wolf(g) {
      g.fillStyle = '#6a4a2a'; g.beginPath(); g.moveTo(30, 40); g.lineTo(36, 4); g.lineTo(54, 30); g.fill(); g.beginPath(); g.moveTo(98, 40); g.lineTo(92, 4); g.lineTo(74, 30); g.fill();
      g.fillStyle = '#a8753a'; g.beginPath();
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 44 : 52; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); }
      g.fill(); g.fillStyle = '#c89a52'; circ(g, 64, 64, 36);
      g.fillStyle = '#8a5a2a'; ell(g, 64, 84, 20, 16); g.fillStyle = '#222'; ell(g, 64, 76, 7, 5);
      g.fillStyle = '#eee'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(52 + i * 7, 92); g.lineTo(55 + i * 7, 100); g.lineTo(58 + i * 7, 92); g.fill(); }
      eye(g, 50, 56, 8, true); eye(g, 78, 56, 8, true);
    },
    gurim(g) {
      g.fillStyle = '#4a1a4a'; g.beginPath(); g.moveTo(20, 50); g.lineTo(108, 50); g.lineTo(122, 126); g.lineTo(6, 126); g.fill();
      g.fillStyle = '#d8c070'; circ(g, 64, 74, 30); g.fillStyle = '#f4ecd4'; circ(g, 64, 74, 25);
      g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ln(g, 64 + Math.cos(a) * 20, 74 + Math.sin(a) * 20, 64 + Math.cos(a) * 24, 74 + Math.sin(a) * 24); }
      g.lineWidth = 3; ln(g, 64, 74, 64, 58); ln(g, 64, 74, 76, 80);
      g.fillStyle = '#6a2a5a'; circ(g, 64, 34, 18);
      g.fillStyle = '#ff3a5a'; circ(g, 57, 34, 4); circ(g, 71, 34, 4);
      g.fillStyle = '#e8c030'; g.beginPath(); g.moveTo(42, 20); g.lineTo(46, 4); g.lineTo(55, 14); g.lineTo(64, 0); g.lineTo(73, 14); g.lineTo(82, 4); g.lineTo(86, 20); g.fill();
      g.fillStyle = '#b8b8c4'; rr(g, 60, -2, 8, 22, 2); g.fillStyle = '#d8d8e4'; rr(g, 54, -4, 20, 7, 3);
    },
    lamp(g) {
      const gr = g.createRadialGradient(64, 56, 4, 64, 56, 50); gr.addColorStop(0, 'rgba(255,220,120,.7)'); gr.addColorStop(1, 'rgba(255,200,80,0)');
      g.fillStyle = gr; circ(g, 64, 56, 50);
      g.fillStyle = '#8a6a3a'; rr(g, 40, 92, 48, 26, 6); rr(g, 50, 18, 28, 8, 3);
      g.fillStyle = 'rgba(255,240,190,.9)'; ell(g, 64, 58, 24, 32);
      g.fillStyle = '#ff9a2a'; ell(g, 64, 42, 6, 10); g.fillStyle = '#fff0b0'; ell(g, 64, 45, 3, 5);
      g.fillStyle = '#5a3a1a'; circ(g, 55, 64, 3.5); circ(g, 73, 64, 3.5);
      g.strokeStyle = '#5a3a1a'; g.lineWidth = 2.5; g.beginPath(); g.arc(64, 70, 6, 0.3, Math.PI - 0.3); g.stroke();
      g.fillStyle = 'rgba(255,140,120,.5)'; circ(g, 49, 72, 4); circ(g, 79, 72, 4);
    },
    sabi(g) {
      g.fillStyle = '#7a5a40'; rr(g, 30, 60, 68, 54, 10);
      g.fillStyle = '#8a6a50'; rr(g, 38, 20, 52, 44, 10);
      g.fillStyle = '#c0a080'; rr(g, 44, 50, 40, 22, 6);
      g.fillStyle = '#222'; rr(g, 46, 34, 12, 4, 2); rr(g, 70, 34, 12, 4, 2);
      g.fillStyle = '#a06a3a'; for (let i = 0; i < 12; i++) circ(g, rint(34, 94), rint(24, 110), rint(2, 4));
    },
    pump(g) {
      g.fillStyle = 'rgba(255,255,255,.35)'; circ(g, 92, 14, 8); circ(g, 100, 6, 5);
      g.fillStyle = '#5a6a7a'; rr(g, 34, 56, 60, 60, 10);
      g.fillStyle = '#7a8a9a'; rr(g, 40, 18, 48, 42, 12);
      g.strokeStyle = '#b8c0c8'; g.lineWidth = 4; for (let i = 0; i < 5; i++) ln(g, 48 + i * 8, 52, 46 + i * 9, 76);
      g.fillStyle = '#222'; circ(g, 54, 36, 4); circ(g, 74, 36, 4);
      g.fillStyle = '#8a9aaa'; rr(g, 86, 20, 8, 30, 3);
    },
    chikuta(g) {
      g.fillStyle = '#c8a848'; circ(g, 64, 58, 34); g.fillStyle = '#f8f0dc'; circ(g, 64, 58, 28);
      g.strokeStyle = '#333'; g.lineWidth = 3; ln(g, 64, 58, 64, 38); ln(g, 64, 58, 78, 62);
      g.fillStyle = '#222'; circ(g, 52, 54, 3); circ(g, 76, 54, 3);
      g.fillStyle = '#6a5a3a'; rr(g, 52, 92, 8, 26, 3); rr(g, 68, 92, 8, 26, 3);
      g.fillStyle = '#e88'; circ(g, 48, 64, 4); circ(g, 80, 64, 4);
    },
    maki(g) {
      g.fillStyle = '#d06a3a'; rr(g, 26, 8, 76, 20, 8);
      g.fillStyle = '#8aa0b0'; circ(g, 64, 46, 28);
      g.fillStyle = '#d06a3a'; g.beginPath(); g.arc(64, 42, 30, Math.PI, 0); g.fill();
      g.fillStyle = '#fff'; circ(g, 54, 48, 6); circ(g, 74, 48, 6); g.fillStyle = '#222'; circ(g, 54, 49, 3); circ(g, 74, 49, 3);
      g.fillStyle = '#5a6a7a'; rr(g, 38, 72, 52, 46, 10); g.fillStyle = '#e8d8b0'; rr(g, 46, 78, 36, 36, 4);
      g.strokeStyle = '#c0c8d0'; g.lineWidth = 6; ln(g, 98, 70, 116, 112); g.fillStyle = '#c0c8d0'; circ(g, 98, 68, 8);
    },
    save(g) {
      g.fillStyle = '#2a6a4a'; rr(g, 36, 20, 56, 98, 8);
      g.fillStyle = '#3a8a5a'; rr(g, 42, 26, 44, 40, 4);
      const gr = g.createRadialGradient(64, 46, 2, 64, 46, 16); gr.addColorStop(0, '#d0ffd8'); gr.addColorStop(1, '#3aff8a');
      g.fillStyle = gr; circ(g, 64, 46, 12);
      g.strokeStyle = '#1a1a1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(92, 60); g.quadraticCurveTo(118, 70, 108, 100); g.stroke();
      g.fillStyle = '#c0c0c0'; rr(g, 102, 96, 12, 14, 2);
      g.fillStyle = '#e8c030'; rr(g, 44, 76, 40, 8, 2);
    },
  };
  const SPR = {};
  function buildSprite(id) {
    const big = document.createElement('canvas'); big.width = big.height = 128; ART[id](big.getContext('2d'));
    const white = document.createElement('canvas'); white.width = white.height = 128;
    const wg = white.getContext('2d'); wg.drawImage(big, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#fff'; wg.fillRect(0, 0, 128, 128);
    const small = document.createElement('canvas'); small.width = small.height = TS;
    const sg = small.getContext('2d'); sg.drawImage(big, 0, 0, TS, TS);
    const px = new Uint32Array(sg.getImageData(0, 0, TS, TS).data.buffer.slice(0));
    SPR[id] = { big, white, px };
  }
  Object.keys(ART).forEach(buildSprite);

  // ---------- フロア ----------
  let CUR = null;
  const WALLS = '#=&>';
  function buildFloor(fi) {
    const F = D.FLOORS[fi];
    const map = F.map.map((r) => r.split(''));
    const ents = []; let start = { x: 1.5, y: 1.5 };
    for (let y = 0; y < map.length; y++) for (let x = 0; x < map[y].length; x++) {
      const ch = map[y][x];
      if (ch === 'P') { start = { x: x + 0.5, y: y + 0.5 }; map[y][x] = '.'; }
      else if (F.ents[ch]) {
        const def = F.ents[ch];
        ents.push(Object.assign({}, def, { x: x + 0.5, y: y + 0.5, sx: x + 0.5, sy: y + 0.5, key: `${F.id}:${x},${y}`, stun: 0, cool: 0, ch, pre: false, ph: Math.random() * 6 }));
        map[y][x] = '.';
      }
    }
    return { F, map, ents, start, w: map[0].length, h: map.length, seen: new Uint8Array(map[0].length * map.length) };
  }
  const isWall = (x, y) => { const r = CUR.map[y | 0]; const c = r && r[x | 0]; return c === undefined || WALLS.includes(c); };
  const sprOf = (e) => e.t === 'enemy' ? e.id : e.t === 'npc' ? e.id : e.t === 'shop' ? 'maki' : 'save';
  const entState = (e) => S.res[e.key];
  function losClear(x1, y1, x2, y2) {
    const d = dist(x1, y1, x2, y2), n = Math.ceil(d / 0.1);
    for (let i = 1; i < n; i++) { const t = i / n; if (isWall(lerp(x1, x2, t), lerp(y1, y2, t))) return false; }
    return true;
  }

  // ---------- 入力 ----------
  const keys = {}; const pressed = new Set();
  const tap = (...codes) => { for (const c of codes) if (pressed.has(c)) { pressed.delete(c); return true; } return false; };
  const CONFIRM = ['Enter', 'Space', 'KeyZ'], CANCEL = ['Escape', 'KeyX', 'Backspace'];
  addEventListener('keydown', (e) => {
    if (overlayOpen()) {
      if (e.code === 'Escape') {
        if ($('ov-store').classList.contains('on')) $('store-close').click();
        else if ($('ov-menu').classList.contains('on')) closeMenu();
        else if ($('ov-shop').classList.contains('on')) $('shop-close').click();
        else if ($('ov-help').classList.contains('on')) show('ov-help', false);
      }
      return;
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
    if (!keys[e.code]) pressed.add(e.code);
    keys[e.code] = true; auInit();
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const mouse = { x: 320, y: 200, moved: false };
  let clicks = []; let lookDX = 0; let isTouch = false;
  const locked = () => document.pointerLockElement === cv;
  function toCanvas(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  // タッチ
  const joy = { id: null, ox: 0, oy: 0, dx: 0, dy: 0 }, look = { id: null, lx: 0 }, drag = { id: null, lx: 0, ly: 0 };
  const TBTN = { shoot: { x: 580, y: 318, r: 36, label: '撃つ' }, use: { x: 500, y: 352, r: 28, label: 'しらべる' }, menu: { x: 604, y: 30, r: 20, label: '≡' } };
  let touchAim = null;
  cv.addEventListener('pointerdown', (e) => {
    auInit(); const p = toCanvas(e);
    if (e.pointerType === 'touch') {
      isTouch = true; e.preventDefault();
      if (mode === 'explore' && !dlgActive()) {
        for (const k in TBTN) { const b = TBTN[k]; if (dist(p.x, p.y, b.x, b.y) < b.r + 8) { touchBtn(k); return; } }
        if (p.x < W * 0.45 && joy.id === null) { joy.id = e.pointerId; joy.ox = p.x; joy.oy = p.y; joy.dx = joy.dy = 0; return; }
        if (look.id === null) { look.id = e.pointerId; look.lx = p.x; return; }
        return;
      }
      if (mode === 'battle' && B && !dlgActive()) {
        if (B.state === 'aim') { touchAim = { id: e.pointerId }; B.aim.x = p.x; B.aim.y = p.y - 46; return; }
        if (B.state === 'dodge') { drag.id = e.pointerId; drag.lx = p.x; drag.ly = p.y; return; }
      }
      clicks.push({ x: p.x, y: p.y }); return;
    }
    if (mode === 'explore' && !dlgActive()) {
      if (!locked()) { try { cv.requestPointerLock(); } catch (err) { /* 未対応 */ } return; }
      clicks.push({ x: 320, y: 200, shoot: true }); return;
    }
    clicks.push({ x: p.x, y: p.y });
  }, { passive: false });
  cv.addEventListener('pointermove', (e) => {
    const p = toCanvas(e);
    if (e.pointerType === 'touch') {
      e.preventDefault();
      if (e.pointerId === joy.id) { joy.dx = clamp((p.x - joy.ox) / 50, -1, 1); joy.dy = clamp((p.y - joy.oy) / 50, -1, 1); }
      else if (e.pointerId === look.id) { lookDX += (p.x - look.lx) * 2.4; look.lx = p.x; }
      else if (touchAim && e.pointerId === touchAim.id && B && B.state === 'aim') { B.aim.x = p.x; B.aim.y = p.y - 46; }
      else if (e.pointerId === drag.id && B && B.state === 'dodge') { B.soul.x += (p.x - drag.lx) * 1.15; B.soul.y += (p.y - drag.ly) * 1.15; drag.lx = p.x; drag.ly = p.y; }
      return;
    }
    if (locked()) { lookDX += e.movementX; return; }
    mouse.x = p.x; mouse.y = p.y; mouse.moved = true;
  }, { passive: false });
  function pointerEnd(e) {
    if (e.pointerId === joy.id) { joy.id = null; joy.dx = joy.dy = 0; }
    if (e.pointerId === look.id) look.id = null;
    if (e.pointerId === drag.id) drag.id = null;
    if (touchAim && e.pointerId === touchAim.id) { touchAim = null; if (mode === 'battle' && B && B.state === 'aim') B.aim.fireReq = true; }
  }
  cv.addEventListener('pointerup', pointerEnd); cv.addEventListener('pointercancel', pointerEnd);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  function touchBtn(k) {
    if (k === 'shoot') clicks.push({ x: 320, y: 200, shoot: true });
    if (k === 'use') pressed.add('KeyE');
    if (k === 'menu') openMenu();
  }

  // ---------- 会話 ----------
  const DLG = { q: [], cur: null, n: 0, tick: 0 };
  const dlgActive = () => !!DLG.cur;
  function say(lines, sp, cb) {
    if (!lines.length) { if (cb) cb(); return; }
    const items = lines.map((l) => (typeof l === 'string' ? { sp, text: l } : Object.assign({}, l)));
    if (cb) items[items.length - 1].cb = cb;
    DLG.q.push(...items); if (!DLG.cur) nextLine();
  }
  function nextLine() { const prev = DLG.cur; DLG.cur = DLG.q.shift() || null; DLG.n = 0; if (!DLG.cur) talkCool = 0.3; if (prev && prev.cb) prev.cb(); }
  function updateDLG(dt) {
    const c = DLG.cur; const len = c.text.length;
    const before = DLG.n | 0; DLG.n = Math.min(len, DLG.n + dt * 42);
    if ((DLG.n | 0) !== before && (DLG.n | 0) % 2 === 0 && c.text[DLG.n | 0] !== ' ') SFX.text(c.sp ? 520 : 380);
    let adv = tap(...CONFIRM, 'KeyE');
    if (clicks.length) { clicks = []; adv = true; }
    if (adv) { if (DLG.n < len) DLG.n = len; else nextLine(); }
  }
  function wrap(text, maxW) {
    const out = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (const ch of para) { if (ctx.measureText(line + ch).width > maxW && line) { out.push(line); line = ch; } else line += ch; }
      out.push(line);
    }
    return out;
  }
  function drawDLG() {
    const c = DLG.cur; if (!c) return;
    const x = 16, y = 290, w = 608, h = 102;
    ctx.fillStyle = 'rgba(0,0,0,.92)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
    let ty = y + 26; ctx.font = f(17); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    if (c.sp) { ctx.fillStyle = '#ffd84a'; ctx.fillText(c.sp, x + 16, ty); ty += 24; }
    ctx.fillStyle = '#f4efe2';
    const lines = wrap(c.text.slice(0, DLG.n | 0), w - 40);
    lines.slice(0, c.sp ? 3 : 4).forEach((l, i) => ctx.fillText(l, x + 16, ty + i * 22));
    if (DLG.n >= c.text.length && (performance.now() / 300 | 0) % 2) { ctx.fillStyle = '#f4efe2'; ctx.fillText('▼', x + w - 28, y + h - 12); }
  }

  // ---------- 探索 ----------
  let mode = 'title'; let talkCool = 0;
  let banner = 0, bobT = 0, moveAmt = 0, recoil = 0, flash = 0, titleT = 0, hint = 0;
  function enterFloor(fi, fresh) {
    S.floor = fi; CUR = buildFloor(fi);
    if (fresh) { S.x = CUR.start.x; S.y = CUR.start.y; S.a = CUR.F.startA || 0; }
    banner = 3.2; playSong(CUR.F.bgm); saveGame();
  }
  function tryMove(mx, my) {
    const r = 0.22;
    const solid = (x, y) => isWall(x - r, y - r) || isWall(x + r, y - r) || isWall(x - r, y + r) || isWall(x + r, y + r) || blockedByEnt(x, y);
    if (!solid(S.x + mx, S.y)) S.x += mx;
    if (!solid(S.x, S.y + my)) S.y += my;
  }
  function blockedByEnt(x, y) {
    for (const e of CUR.ents) {
      const st = entState(e); if (st) continue;
      if (e.t === 'enemy' && !D.ENEMIES[e.id].boss) continue;
      if (dist(x, y, e.x, e.y) < 0.45 && dist(x, y, e.x, e.y) < dist(S.x, S.y, e.x, e.y)) return true;
    }
    return false;
  }
  function facingEnt(maxD) {
    let best = null, bd = 1e9;
    for (const e of CUR.ents) {
      if (entState(e) === 'killed') continue;
      const d = dist(S.x, S.y, e.x, e.y); if (d > maxD) continue;
      let da = Math.atan2(e.y - S.y, e.x - S.x) - S.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) < 0.6 && d < bd && losClear(S.x, S.y, e.x, e.y)) { best = e; bd = d; }
    }
    return best;
  }
  function tileAhead() { const tx = Math.floor(S.x + Math.cos(S.a) * 0.9), ty = Math.floor(S.y + Math.sin(S.a) * 0.9); return CUR.map[ty] && CUR.map[ty][tx]; }
  function interact() {
    const e = facingEnt(1.5);
    if (e) {
      if (e.t === 'npc') { const n = D.NPCS[e.id](S); say(n.lines, n.name); return; }
      if (e.t === 'shop') { openShop(e.id); return; }
      if (e.t === 'save') {
        S.hp = S.mhp; saveGame(); SFX.heal();
        say(['オイルスタンドだ。', 'あたたかい 油が からだに しみわたる……', 'HPが ぜんぶ かいふくした。きろく しました。']); return;
      }
      if (e.t === 'enemy') {
        const E = D.ENEMIES[e.id];
        if (entState(e) === 'freed') { say(E.friendLine, null); return; }
        if (E.boss) { say(E.introTalk, E.name, () => startBattle(e)); return; }
        startBattle(e); return;
      }
    }
    if (tileAhead() === '>') useElevator();
  }
  function useElevator() {
    const F = CUR.F; const g = CUR.ents.find((e) => e.ch === F.gate);
    if (g && !S.res[g.key]) { say(F.gateMsg); return; }
    if (S.floor === 0 && !owns('full')) { showPaywall(); return; }
    SFX.door();
    say(['エレベーターに のった。', 'ガタン……ゴウン……ゴウン……'], null, () => {
      enterFloor(S.floor + 1, true);
      if (CUR.F.enterLines) say(CUR.F.enterLines);
    });
  }
  function shootExplore() {
    SFX.shoot(); recoil = 1; flash = 0.08;
    const c = RW / 2;
    let hit = null;
    for (const e of CUR.ents) {
      if (e._v && e._l <= c && c <= e._r && e._ty < zbuf[c] && (!hit || e._ty < hit._ty) && entState(e) !== 'killed') hit = e;
    }
    if (!hit) return;
    if (hit.t === 'enemy' && !entState(hit)) {
      const E = D.ENEMIES[hit.id];
      if (E.boss) { say([`${E.name}は びくとも しない。`]); return; }
      hit.stun = 2.6; hit.pre = true; SFX.hit();
    } else if (hit.t === 'npc' || hit.t === 'shop' || (hit.t === 'enemy' && entState(hit) === 'freed')) {
      say(['いたっ！ ……それ、ほどき銃でしょ？ くすぐったいよ。']);
    }
  }
  function updateExplore(dt) {
    S.time += dt; titleT += dt;
    S.a += lookDX * 0.0026 * SET.sens; lookDX = 0;
    if (keys.ArrowLeft || keys.KeyQ) S.a -= 2.4 * dt;
    if (keys.ArrowRight) S.a += 2.4 * dt;
    let fw = 0, st = 0;
    if (keys.KeyW || keys.ArrowUp) fw += 1; if (keys.KeyS || keys.ArrowDown) fw -= 1;
    if (keys.KeyA) st -= 1; if (keys.KeyD) st += 1;
    fw -= joy.dy; st += joy.dx;
    const len = Math.hypot(fw, st); if (len > 1) { fw /= len; st /= len; }
    const sp = keys.ShiftLeft || keys.ShiftRight ? 3.6 : 2.5;
    const ca = Math.cos(S.a), sa = Math.sin(S.a);
    tryMove((ca * fw - sa * st) * sp * dt, (sa * fw + ca * st) * sp * dt);
    moveAmt = lerp(moveAmt, Math.min(1, Math.hypot(fw, st)), dt * 8); bobT += dt * 9 * moveAmt;
    const tx = S.x | 0, ty = S.y | 0;
    for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) if (x >= 0 && y >= 0 && x < CUR.w && y < CUR.h) CUR.seen[y * CUR.w + x] = 1;
    recoil = Math.max(0, recoil - dt * 6); flash = Math.max(0, flash - dt); banner = Math.max(0, banner - dt);
    talkCool = Math.max(0, talkCool - dt);
    if (tap('KeyE', ...CONFIRM) && talkCool <= 0) { interact(); return; }
    const sh = clicks.find((c) => c.shoot); clicks = [];
    if (sh || tap('KeyF', 'KeyJ')) shootExplore();
    if (tap('Escape', 'Tab', 'KeyM')) { openMenu(); return; }
    for (const e of CUR.ents) {
      if (e.t !== 'enemy' || entState(e)) continue;
      const E = D.ENEMIES[e.id]; e.ph += dt;
      e.stun = Math.max(0, e.stun - dt); e.cool = Math.max(0, e.cool - dt);
      const d = dist(S.x, S.y, e.x, e.y);
      if (!E.boss && e.stun <= 0 && e.cool <= 0 && d < 5 && losClear(e.x, e.y, S.x, S.y)) {
        const sp2 = 1.15 * dt; const ax = (S.x - e.x) / d * sp2, ay = (S.y - e.y) / d * sp2;
        if (!isWall(e.x + ax * 3, e.y)) e.x += ax; if (!isWall(e.x, e.y + ay * 3)) e.y += ay;
      }
      if (!E.boss && d < 0.55 && e.cool <= 0) { startBattle(e); return; }
    }
  }

  // ---------- レイキャスト描画 ----------
  function mixc(c, fc, t, m) {
    const it = (1 - t) * m;
    const r = (c & 255) * it + (fc & 255) * t, g = ((c >> 8) & 255) * it + ((fc >> 8) & 255) * t, b = ((c >> 16) & 255) * it + ((fc >> 16) & 255) * t;
    return (0xff000000 | ((b | 0) << 16) | ((g | 0) << 8) | (r | 0)) >>> 0;
  }
  function render3D(px, py, pa) {
    const F = CUR.F;
    const fogc = packRGB(...F.fog), fA = packRGB(...F.floorA), fB = packRGB(...F.floorB), fL = packRGB(...F.floorLine), cC = packRGB(...F.ceil), cL = packRGB(...F.ceilLine);
    const dx = Math.cos(pa), dy = Math.sin(pa), plx = -dy * 0.66, ply = dx * 0.66;
    const half = RH / 2;
    const r0x = dx - plx, r0y = dy - ply, r1x = dx + plx, r1y = dy + ply;
    for (let y = half; y < RH; y++) {
      const p = y - half + 0.5; const rowD = half / p;
      let fx = px + rowD * r0x, fy = py + rowD * r0y; const sx = rowD * (r1x - r0x) / RW, sy = rowD * (r1y - r0y) / RW;
      const t = Math.min(1, rowD / F.fogDist); const yc = RH - 1 - y;
      for (let x = 0; x < RW; x++) {
        const cx = Math.floor(fx), cy = Math.floor(fy), ux = fx - cx, uy = fy - cy;
        const fc = (ux < 0.04 || uy < 0.04) ? fL : ((cx + cy) & 1) ? fA : fB;
        const cc = (ux < 0.06 || uy < 0.06) ? cL : cC;
        vbuf[y * RW + x] = mixc(fc, fogc, t, 1); vbuf[yc * RW + x] = mixc(cc, fogc, t, 1);
        fx += sx; fy += sy;
      }
    }
    for (let x = 0; x < RW; x++) {
      const camX = 2 * x / RW - 1, rdx = dx + plx * camX, rdy = dy + ply * camX;
      let mx = px | 0, my = py | 0;
      const ddx = Math.abs(1 / rdx), ddy = Math.abs(1 / rdy);
      let stx, sty, sdx, sdy;
      if (rdx < 0) { stx = -1; sdx = (px - mx) * ddx; } else { stx = 1; sdx = (mx + 1 - px) * ddx; }
      if (rdy < 0) { sty = -1; sdy = (py - my) * ddy; } else { sty = 1; sdy = (my + 1 - py) * ddy; }
      let side = 0, ch = '#', n = 0;
      while (n++ < 64) {
        if (sdx < sdy) { sdx += ddx; mx += stx; side = 0; } else { sdy += ddy; my += sty; side = 1; }
        const row = CUR.map[my]; ch = row ? row[mx] : undefined;
        if (ch === undefined) { ch = '#'; break; }
        if (WALLS.includes(ch)) break;
      }
      const perp = Math.max(0.05, side === 0 ? sdx - ddx : sdy - ddy);
      zbuf[x] = perp;
      const lh = RH / perp; const top = half - lh / 2;
      let wx = side === 0 ? py + perp * rdy : px + perp * rdx; wx -= Math.floor(wx);
      let tx = (wx * TS) | 0; if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) tx = TS - 1 - tx;
      const tex = TEX[ch] || TEX['#'];
      const t = Math.min(1, perp / F.fogDist), m = side ? 0.78 : 1;
      const y0 = Math.max(0, top | 0), y1 = Math.min(RH, (top + lh) | 0);
      const step = TS / lh;
      for (let y = y0; y < y1; y++) {
        const ty = ((y - top) * step) & (TS - 1);
        vbuf[y * RW + x] = mixc(tex[ty * TS + tx], fogc, t, m);
      }
    }
    // スプライト
    const inv = 1 / (plx * dy - dx * ply);
    const list = [];
    for (const e of CUR.ents) {
      e._v = false;
      const st = entState(e); if (st === 'killed') continue;
      const rx = e.x - px, ry = e.y - py;
      const tX = inv * (dy * rx - dx * ry), tY = inv * (-ply * rx + plx * ry);
      if (tY < 0.15) continue;
      e._ty = tY; e._tX = tX; list.push(e);
    }
    list.sort((a, b) => b._ty - a._ty);
    const now = performance.now() / 1000;
    for (const e of list) {
      const id = sprOf(e); const sp = SPR[id]; if (!sp) continue;
      const E = e.t === 'enemy' ? D.ENEMIES[e.id] : null;
      const tY = e._ty, scx = (RW / 2) * (1 + e._tX / tY), full = RH / tY;
      const sc = E ? (E.boss ? 0.95 : 0.72) : e.t === 'save' ? 0.75 : 0.7;
      const h = full * sc; let bottom = half + full / 2;
      if (E && E.fly) bottom -= full * (0.28 + Math.sin(now * 3 + e.ph) * 0.05);
      const top = bottom - h, left = scx - h / 2;
      e._v = true; e._l = left; e._r = left + h;
      const t = Math.min(1, tY / F.fogDist);
      const stun = e.stun > 0 && ((now * 10) | 0) % 2;
      const freed = entState(e) === 'freed';
      const x0 = Math.max(0, left | 0), x1 = Math.min(RW, (left + h) | 0);
      const y0 = Math.max(0, top | 0), y1 = Math.min(RH, bottom | 0);
      for (let x = x0; x < x1; x++) {
        if (tY >= zbuf[x]) continue;
        const sxp = (((x - left) / h) * TS) | 0;
        for (let y = y0; y < y1; y++) {
          const syp = (((y - top) / h) * TS) | 0;
          const c = sp.px[syp * TS + sxp];
          if ((c >>> 24) < 128) continue;
          vbuf[y * RW + x] = stun ? 0xffffffff : mixc(c, fogc, t * (freed ? 0.6 : 1), 1);
        }
      }
    }
    vctx.putImageData(vimg, 0, 0);
  }
  function drawGun() {
    const bob = Math.sin(bobT) * 5 * moveAmt;
    ctx.save(); ctx.translate(438 + Math.cos(bobT * 0.5) * 4 * moveAmt, 330 + Math.abs(bob) + recoil * 16); ctx.rotate(-0.32 - recoil * 0.08);
    if (flash > 0) { ctx.fillStyle = 'rgba(255,230,140,.9)'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 10 : 24; ctx.lineTo(Math.cos(a) * r, -118 + Math.sin(a) * r); } ctx.fill(); }
    ctx.fillStyle = '#9aa0aa'; ctx.fillRect(-7, -112, 14, 70);
    ctx.strokeStyle = '#5a606a'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-7, -104 + i * 10); ctx.lineTo(7, -98 + i * 10); ctx.stroke(); }
    ctx.fillStyle = '#c8ccd4'; ctx.beginPath(); ctx.moveTo(-7, -112); ctx.lineTo(7, -112); ctx.lineTo(2, -124); ctx.lineTo(-2, -124); ctx.fill();
    ctx.fillStyle = '#b0843a'; rr(ctx, -26, -50, 52, 46, 8);
    ctx.fillStyle = '#d8a850'; rr(ctx, -22, -46, 44, 8, 4);
    ctx.fillStyle = '#6a4a2a'; rr(ctx, -16, -8, 32, 80, 8);
    ctx.fillStyle = skin().soul; circ(ctx, 0, -27, 6);
    ctx.restore();
  }
  function drawCross(x, y, s = 1, col) {
    ctx.strokeStyle = col || skin().cross; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 12 * s, y); ctx.lineTo(x - 4 * s, y); ctx.moveTo(x + 4 * s, y); ctx.lineTo(x + 12 * s, y);
    ctx.moveTo(x, y - 12 * s); ctx.lineTo(x, y - 4 * s); ctx.moveTo(x, y + 4 * s); ctx.lineTo(x, y + 12 * s); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 8 * s, 0, Math.PI * 2); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
  }
  function drawHUD() {
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(8, 8, 196, 50);
    ctx.font = f(15); ctx.fillStyle = '#f4efe2'; ctx.textAlign = 'left';
    ctx.fillText(`LV ${S.lv}`, 16, 28); ctx.fillText(`ボルト ${S.bolts}`, 104, 28);
    hpBar(16, 36, 180, 14);
    // ミニマップ
    const cs = 5, mw = CUR.w * cs, mh = CUR.h * cs, mx = W - mw - 10 - (isTouch ? 34 : 0), my = 10;
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(mx - 3, my - 3, mw + 6, mh + 6);
    for (let y = 0; y < CUR.h; y++) for (let x = 0; x < CUR.w; x++) {
      if (!CUR.seen[y * CUR.w + x]) continue;
      const c = CUR.map[y][x]; ctx.fillStyle = c === '>' ? '#3aff8a' : WALLS.includes(c) ? '#8a7a6a' : '#2a2420';
      ctx.fillRect(mx + x * cs, my + y * cs, cs, cs);
    }
    for (const e of CUR.ents) {
      if (!CUR.seen[(e.y | 0) * CUR.w + (e.x | 0)] || entState(e) === 'killed') continue;
      ctx.fillStyle = e.t === 'enemy' ? (entState(e) ? '#8affb0' : '#ff5a5a') : e.t === 'save' ? '#3aff8a' : '#ffd84a';
      ctx.fillRect(mx + e.x * cs - 1.5, my + e.y * cs - 1.5, 3, 3);
    }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx + S.x * cs, my + S.y * cs, 2.2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx + S.x * cs, my + S.y * cs); ctx.lineTo(mx + (S.x + Math.cos(S.a) * 1.4) * cs, my + (S.y + Math.sin(S.a) * 1.4) * cs); ctx.stroke();
    if (banner > 0) {
      ctx.globalAlpha = Math.min(1, banner); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(170, 80, 300, 44);
      ctx.font = f(24); ctx.textAlign = 'center'; ctx.fillStyle = '#ffd84a'; ctx.fillText(CUR.F.name, 320, 110); ctx.globalAlpha = 1;
    }
    if (!dlgActive()) {
      const e = facingEnt(1.5); let label = null;
      if (e) label = e.t === 'npc' ? 'はなす' : e.t === 'shop' ? 'おみせ' : e.t === 'save' ? 'やすむ・きろく' : entState(e) === 'freed' ? 'はなす' : 'たたかう';
      else if (tileAhead() === '>') label = 'エレベーター';
      if (label) {
        ctx.font = f(16); ctx.textAlign = 'center'; const tw = ctx.measureText(label).width + 56;
        ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(320 - tw / 2, 236, tw, 28);
        ctx.fillStyle = '#f4efe2'; ctx.fillText((isTouch ? '' : '[E] ') + label, 320, 256);
      }
      if (!isTouch && !locked() && mode === 'explore') {
        ctx.font = f(13); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(244,239,226,.8)';
        ctx.fillText('クリックで 視点操作 ／ WASD いどう ／ クリック・F 撃つ ／ E しらべる ／ Esc メニュー', 320, 388);
      }
    }
    ctx.textAlign = 'left';
  }
  function hpBar(x, y, w, h) {
    ctx.fillStyle = '#3a1010'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = S.hp / S.mhp < 0.3 ? '#ff4a3a' : '#ffd84a'; ctx.fillRect(x, y, w * clamp(S.hp / S.mhp, 0, 1), h);
    ctx.font = f(12); ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.fillText(`HP ${S.hp} / ${S.mhp}`, x + w / 2, y + h - 2); ctx.textAlign = 'left';
  }
  function drawTouch() {
    if (!isTouch) return;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const k in TBTN) {
      const b = TBTN[k]; ctx.fillStyle = 'rgba(255,255,255,.14)'; circ(ctx, b.x, b.y, b.r);
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = f(k === 'use' ? 12 : 15); ctx.fillText(b.label, b.x, b.y);
    }
    if (joy.id !== null) {
      ctx.fillStyle = 'rgba(255,255,255,.12)'; circ(ctx, joy.ox, joy.oy, 50);
      ctx.fillStyle = 'rgba(255,255,255,.4)'; circ(ctx, joy.ox + joy.dx * 50, joy.oy + joy.dy * 50, 20);
    }
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  }

  // ---------- バトル ----------
  let B = null;
  const AX = 196, AY = 158, AW = 248, AH = 122;
  function startBattle(ent) {
    const E = D.ENEMIES[ent.id];
    if (document.exitPointerLock && locked()) document.exitPointerLock();
    joy.id = null; joy.dx = joy.dy = 0; look.id = null;
    B = {
      ent, E, hp: E.hp, maxhp: E.hp, tension: E.tension, screws: E.screws.map((p) => ({ x: p[0], y: p[1], on: true })),
      state: 'text', menuI: 0, t: 0, turn: 0, bullets: [], parts: [], fx: [], soul: { x: 320, y: AY + AH / 2 }, inv: 0,
      done: {}, shake: 0, pshake: 0, flash: 0, dead: false, calm: false, skipNext: false, over: false, ex: 320, ey: 130, bubble: null, list: null, half: false,
    };
    mode = 'battle'; playSong(E.final ? 'final' : E.boss ? 'boss' : 'battle'); SFX.enc();
    const lines = [`${E.name}が あらわれた！`];
    if (ent.pre) { lines.push('せんせい！ あいては ひるんでいる。\n（いらいら -1・あいては 1回 うごけない）'); B.tension = Math.max(0, B.tension - 1); B.skipNext = true; B.skipText = `${E.name}は まだ ひるんでいる！`; ent.pre = false; }
    if (E.final) lines.push(...finalIntro());
    if (!S.flags.tut && !E.boss) { S.flags.tut = 1; lines.push('【撃つ】照準で コアを ねらって こわす。\n【ほどく】ネジを ねらって はずす。ぜんぶ はずすと「解放」できる。', 'あいての こうげきは、照準わくの なかの「心ネジ」を うごかして よけよう。\n着弾する 場所には、さきに 影が うつる！'); }
    say(lines, null, () => { B.state = 'menu'; });
  }
  function finalIntro() {
    if (S.freed > 0) return [{ sp: 'ギリム', text: '……きたか、ほどきや。わしの ネジを ひとつ、またひとつと ほどいてきたな。' }, { sp: 'ギリム', text: 'ネジが ゆるめば 時計は とまる。時計が とまれば、町は わしらを わすれる。' }, { sp: 'ギリム', text: 'わすれられるくらいなら……いたいほうが ましだ！' }];
    return [{ sp: 'ギリム', text: '……しずかだ。おまえが とおってきた みちには、もう だれの 音も しない。' }, { sp: 'ギリム', text: 'わしと おなじだな、ほどきや。さあ、さいごの ネジを まわそう。' }];
  }
  const enemyR = () => (B.E.boss ? 94 : 78);
  function enemyTarget() {
    const st = B.state;
    if (st === 'aim') { const amp = 30 + B.tension * 9; return { x: 320 + Math.sin(B.t * (0.9 + B.tension * 0.12)) * amp, y: 128 + Math.sin(B.t * 1.7) * (8 + B.tension * 2) }; }
    if (st === 'dodge') return { x: 320, y: 92 };
    return { x: 320, y: 128 + Math.sin(B.t * 1.6) * 4 };
  }
  function screwPos(s, i) {
    const R = enemyR(); const k = B.tension;
    return { x: B.ex + s.x * R + Math.cos(B.t * (1.4 + k * 0.6) + i * 2.1) * k * 3, y: B.ey + s.y * R + Math.sin(B.t * (1.7 + k * 0.5) + i * 1.3) * k * 2.5 };
  }
  const corePos = () => { const R = enemyR(); return { x: B.ex + B.E.core[0] * R, y: B.ey + B.E.core[1] * R, r: B.E.coreR * R }; };
  const allOff = () => B.screws.every((s) => !s.on);
  function menuItems() {
    const free = allOff();
    return [{ id: 'shoot', label: '撃つ' }, { id: 'unscrew', label: 'ほどく' }, { id: 'talk', label: 'はなす' }, { id: 'item', label: 'アイテム' }, free ? { id: 'free', label: '解放', glow: true } : { id: 'flee', label: 'にげる' }];
  }
  const btnRect = (i) => ({ x: 20 + i * 122, y: 350, w: 112, h: 38 });
  function bSay(lines, cb) { B.state = 'text'; say(lines, null, cb); }
  function toMenu() { if (!B.over) B.state = 'menu'; }
  function availableActs() {
    return B.E.acts.filter((a) => (!a.once || !B.done[a.name]) && (!a.req || B.done[a.req]) && (!a.cond || a.cond(S, B)));
  }
  function chooseMenu(id) {
    SFX.blip();
    if (id === 'shoot' || id === 'unscrew') {
      B.state = 'aim'; B.aim = { kind: id, shots: 3, t: 4, x: B.ex, y: B.ey, dmg: 0, un: 0, blocked: 0, end: 0, angered: false, fireReq: false };
      mouse.moved = false; return;
    }
    if (id === 'talk') {
      const acts = availableActs();
      B.list = { kind: 'talk', i: 0, rows: [...acts.map((a) => ({ label: a.name, act: a })), { label: 'しらべる', check: true }, { label: 'もどる', back: true }] };
      B.state = 'list'; return;
    }
    if (id === 'item') {
      if (!S.items.length) { bSay(['アイテムを もっていない。'], toMenu); return; }
      B.list = { kind: 'item', i: 0, rows: [...S.items.map((it, idx) => ({ label: `${D.ITEMS[it].name}（${D.ITEMS[it].desc}）`, item: idx })), { label: 'もどる', back: true }] };
      B.state = 'list'; return;
    }
    if (id === 'free') return doFree();
    if (id === 'flee') return doFlee();
  }
  function chooseRow(r) {
    SFX.blip();
    if (r.back) { B.state = 'menu'; return; }
    if (r.check) {
      const E = B.E;
      bSay([`${E.name}　ATK ${E.atk}　DEF ${E.def}\n${E.desc}`, `いらいら ${B.tension}（${E.shield} より 下げると ネジが ほどける）\nのこりの ネジ ${B.screws.filter((s) => s.on).length}本`], enemyTurn);
      return;
    }
    if (r.act) return doAct(r.act);
    if (r.item !== undefined) {
      const id = S.items[r.item]; const it = D.ITEMS[id]; S.items.splice(r.item, 1);
      const before = S.hp; S.hp = Math.min(S.mhp, S.hp + it.heal); SFX.heal();
      bSay([`${it.name}を つかった。\nHPが ${S.hp - before} かいふく した！`], enemyTurn);
    }
  }
  function doAct(a) {
    B.done[a.name] = (B.done[a.name] || 0) + 1;
    let text = a.text, d = a.tension || 0, skip = !!a.calmTurn, skipText = a.skipText;
    if (a.fn) { const r = a.fn(S, B); text = r.text; d = r.t; if (r.skip) { skip = true; skipText = r.skipText; } }
    if (a.max && B.done[a.name] > a.max) { d = 0; text = a.maxText || 'もう その ことばは とどかない。'; skip = false; }
    const wasShield = B.tension >= B.E.shield;
    B.tension = Math.max(0, B.tension + d);
    const lines = [text];
    if (d < 0) lines.push(`いらいらが さがった。（いらいら ${B.tension}）`);
    if (d > 0) lines.push(`いらいらが あがった！（いらいら ${B.tension}）`);
    if (wasShield && B.tension < B.E.shield && !allOff()) lines.push('ネジの ふるえが おさまった！\nいまなら「ほどく」で ネジを はずせる！');
    if (skip) { B.skipNext = true; B.skipText = skipText || `${B.E.name}は おとなしく している。`; }
    bSay(lines, enemyTurn);
  }
  function doFree() {
    const E = B.E; SFX.free(); B.freeing = 1;
    S.freed++; S.kizuna++; S.mhp += 2; S.hp = Math.min(S.mhp, S.hp + 2); S.bolts += E.bolts; S.res[B.ent.key] = 'freed';
    B.over = true;
    const lines = [{ sp: E.name, text: E.freeLine }, `${E.name}を 解放した！`];
    if (E.bolts) lines.push(`ボルト ${E.bolts} を もらった。`);
    lines.push('きずなが ふかまった。（さいだいHP +2）');
    bSay(lines, () => endBattle('freed'));
  }
  function doFlee() {
    if (B.E.boss) { bSay(['にげられない！'], enemyTurn); return; }
    if (Math.random() < 0.65) {
      bSay(['あなたは にげだした……'], () => { B.ent.x = B.ent.sx; B.ent.y = B.ent.sy; B.ent.cool = 4; endBattle('fled'); });
    } else bSay(['にげようとしたが、まわりこまれた！'], enemyTurn);
  }
  function destroyEnemy() {
    const E = B.E; B.dead = true; B.over = true; SFX.brk();
    for (let i = 0; i < 60; i++) B.parts.push({ x: B.ex + rnd(-50, 50), y: B.ey + rnd(-50, 50), vx: rnd(-160, 160), vy: rnd(-220, 60), l: rnd(0.8, 1.6), c: pick([E.col, '#8a8a96', '#5a4a3a', '#ffd84a']), s: rnd(2, 6) });
    S.kills++; S.res[B.ent.key] = 'killed'; S.exp += E.exp; S.bolts += E.bolts;
    const lines = [`${E.name}は こなごなに くだけた。`];
    if (E.exp || E.bolts) lines.push(`EXP ${E.exp} と ボルト ${E.bolts} を 手に入れた。`);
    let up = false;
    while (S.lv < EXP.length && S.exp >= EXP[S.lv]) { S.lv++; S.mhp += 4; S.hp += 4; S.atk += 1; if (S.lv % 2 === 0) S.def += 1; up = true; }
    if (up) { SFX.lvl(); lines.push(`LVが ${S.lv} に あがった！\n（さいだいHP・ATK・DEFが あがった）`); }
    bSay(lines, () => endBattle('killed'));
  }
  function endBattle(result) {
    const E = B.E, ent = B.ent; ent.cool = Math.max(ent.cool, 1.5);
    B = null; mode = 'explore'; playSong(CUR.F.bgm);
    if (E.final && result !== 'fled') { saveGame(); showEnding(result); return; }
    saveGame();
    if (result === 'freed' && E.afterFree) say(E.afterFree);
    if (result === 'killed' && E.afterKill) say(E.afterKill);
  }
  function enemyLine() {
    const L = B.E.lines; return pick(B.tension < B.E.shield ? L.lo : L.hi);
  }
  function enemyTurn() {
    if (B.over) return;
    if (B.calm) { bSay([`${B.E.name}は もう こうげきして こない。\n（「解放」できる）`], toMenu); return; }
    if (B.skipNext) { B.skipNext = false; bSay([B.skipText || `${B.E.name}は うごけない！`], toMenu); return; }
    const E = B.E;
    if (E.final && !B.half && B.hp < B.maxhp * 0.5) { B.half = true; bSay([{ sp: 'ギリム', text: 'まだだ……まだ、とまるわけには いかぬ……！' }], startDodge); return; }
    startDodge();
  }
  function startDodge() {
    const E = B.E;
    B.state = 'dodge'; B.pt = 0; B.pa = {}; B.bullets = []; B.dur = E.boss ? 7 : 5.5; B.soul = { x: 320, y: AY + AH / 2 }; B.inv = 0;
    B.bubble = { text: enemyLine(), t: 2.4 };
    const P = E.patterns; const p1 = P[B.turn % P.length];
    B.pats = [p1];
    if (E.boss && (B.hp < B.maxhp * 0.6 || E.final) && B.turn > 0) B.pats.push(P[(B.turn + 2) % P.length]);
    if (B.pats[1] === B.pats[0]) B.pats.pop();
    B.k = E.power * (0.72 + 0.07 * B.tension) * (B.pats.length > 1 ? 0.72 : 1);
    mouse.moved = false;
  }
  // 弾
  const rx = () => rnd(AX + 14, AX + AW - 14), ry = () => rnd(AY + 14, AY + AH - 14);
  function fly(tx, ty, T, r, opt) {
    B.bullets.push(Object.assign({ k: 'fly', sx: B.ex + rnd(-30, 30), sy: B.ey + rnd(-20, 20), tx: clamp(tx, AX + 4, AX + AW - 4), ty: clamp(ty, AY + 4, AY + AH - 4), T, t: 0, r, col: B.E.col }, opt || {}));
  }
  function flat(x, y, vx, vy, r, opt) { B.bullets.push(Object.assign({ k: 'flat', x, y, vx, vy, r, life: 6, col: B.E.col }, opt || {})); }
  function every(key, iv, fn) { B.pa[key] = (B.pa[key] || 0) + B.dt; while (B.pa[key] >= iv) { B.pa[key] -= iv; fn(); } }
  const PAT = {
    rain(k) { every('rain', 0.5 / k, () => fly(rx(), ry(), 1.15, 10)); },
    aimed(k) { every('aim', 0.72 / k, () => fly(B.soul.x + rnd(-6, 6), B.soul.y + rnd(-6, 6), 0.95, 11)); },
    ring(k) {
      every('ring', 1.7 / k, () => { const a0 = rnd(0, 6.28); for (let i = 0; i < 6; i++) { const a = a0 + i / 6 * Math.PI * 2; fly(B.soul.x + Math.cos(a) * 46, B.soul.y + Math.sin(a) * 34, 1.25, 12); } });
      every('ringc', 2.6 / k, () => fly(B.soul.x, B.soul.y, 1.5, 9));
    },
    roll(k) {
      every('roll', 0.75 / k, () => { const L = Math.random() < 0.5; fly(L ? AX + 10 : AX + AW - 10, ry(), 1.0, 9, { after: 'roll', avx: (L ? 1 : -1) * 150 * k, avy: 0 }); });
    },
    sweep(k) {
      every('sweep', 1.6 / k, () => {
        const h = Math.random() < 0.5, gw = h ? 64 : 48;
        if (h) B.bullets.push({ k: 'bar', axis: 'v', pos: AX, v: 120 * k, gap: rnd(AY + gw / 2, AY + AH - gw / 2), gw, warn: 0.6, th: 8 });
        else B.bullets.push({ k: 'bar', axis: 'h', pos: AY, v: 75 * k, gap: rnd(AX + gw / 2 + 10, AX + AW - gw / 2 - 10), gw: gw + 16, warn: 0.6, th: 8 });
      });
    },
    bounce(k) {
      if (!B.pa.b) { B.pa.b = 1; const n = 2 + Math.round(k); for (let i = 0; i < n; i++) flat(rx(), AY + 12, rnd(-130, 130), rnd(70, 130), 9, { bounce: true, life: B.dur - 0.8, gear: true }); }
      every('brain', 1.2 / k, () => fly(rx(), ry(), 1.2, 9));
    },
    steam(k) {
      every('steam', 0.42 / k, () => fly(rx(), AY + AH - 6, 0.85, 8, { after: 'rise', col: '#e8f4ff' }));
    },
    pendulum(k) {
      if (!B.pa.p) { B.pa.p = 1; B.bullets.push({ k: 'pend', len: 150, r: 18, life: B.dur - 0.8, sp: 1.6 * k, ph: rnd(0, 6) }); }
      every('prain', 0.9 / k, () => fly(rx(), ry(), 1.2, 8));
    },
    spiral(k) {
      every('spiral', 0.13 / k, () => { B.pa.ang = (B.pa.ang || 0) + 0.62; const r = 18 + ((B.pt * 30) % 50); fly(320 + Math.cos(B.pa.ang) * r * 2.1, AY + AH / 2 + Math.sin(B.pa.ang) * r, 1.05, 7); });
    },
    bark(k) { every('bark', 1.05 / k, () => fly(B.soul.x + rnd(-10, 10), B.soul.y + rnd(-8, 8), 1.0, 12, { after: 'split' })); },
  };
  function hurt() {
    if (B.inv > 0 || B.over) return;
    const dmg = Math.max(1, B.E.atk - defTotal());
    S.hp = Math.max(0, S.hp - dmg); B.inv = 0.9; B.pshake = 7; SFX.hurt();
    B.fx.push({ x: B.soul.x, y: B.soul.y - 14, text: `-${dmg}`, col: '#ff5a5a', t: 0.9 });
    if (S.hp <= 0) { B.over = true; B.state = 'down'; setTimeout(gameOver, 900); }
  }
  function updateBullets(dt) {
    const s = B.soul, sr = 5;
    for (const b of B.bullets) {
      if (b.k === 'fly') {
        b.t += dt;
        if (b.t >= b.T) {
          b.dead = true;
          if (dist(s.x, s.y, b.tx, b.ty) < b.r + sr) hurt();
          if (b.after === 'roll') flat(b.tx, b.ty, b.avx, b.avy, b.r * 0.9, { col: b.col, gear: true });
          if (b.after === 'split') for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; flat(b.tx, b.ty, Math.cos(a) * 120, Math.sin(a) * 120, 6, { col: b.col }); }
          if (b.after === 'rise') flat(b.tx, b.ty, 0, -230, 7, { col: b.col, life: 1.2 });
          for (let i = 0; i < 6; i++) B.parts.push({ x: b.tx, y: b.ty, vx: rnd(-80, 80), vy: rnd(-80, 80), l: 0.3, c: b.col, s: 2 });
        }
      } else if (b.k === 'flat') {
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.bounce) {
          if (b.x < AX + b.r || b.x > AX + AW - b.r) { b.vx *= -1; b.x = clamp(b.x, AX + b.r, AX + AW - b.r); }
          if (b.y < AY + b.r || b.y > AY + AH - b.r) { b.vy *= -1; b.y = clamp(b.y, AY + b.r, AY + AH - b.r); }
        }
        if (b.life <= 0 || b.x < AX - 20 || b.x > AX + AW + 20 || b.y < AY - 20 || b.y > AY + AH + 20) b.dead = true;
        else if (dist(s.x, s.y, b.x, b.y) < b.r + sr - 1) hurt();
      } else if (b.k === 'bar') {
        if (b.warn > 0) { b.warn -= dt; continue; }
        b.pos += b.v * dt;
        const end = b.axis === 'v' ? AX + AW : AY + AH; if (b.pos > end + 6) { b.dead = true; continue; }
        const near = b.axis === 'v' ? Math.abs(s.x - b.pos) < b.th / 2 + sr : Math.abs(s.y - b.pos) < b.th / 2 + sr;
        const inGap = b.axis === 'v' ? Math.abs(s.y - b.gap) < b.gw / 2 - sr : Math.abs(s.x - b.gap) < b.gw / 2 - sr;
        if (near && !inGap) hurt();
      } else if (b.k === 'pend') {
        b.life -= dt; if (b.life <= 0) { b.dead = true; continue; }
        const a = Math.sin(B.pt * b.sp + b.ph) * 1.0; b.x = 320 + Math.sin(a) * b.len; b.y = AY - 40 + Math.cos(a) * b.len;
        if (dist(s.x, s.y, b.x, b.y) < b.r + sr - 2) hurt();
      }
    }
    B.bullets = B.bullets.filter((b) => !b.dead);
  }
  function updateBattle(dt) {
    B.t += dt; B.dt = dt;
    const tg = enemyTarget(); B.ex = lerp(B.ex, tg.x, Math.min(1, dt * (B.state === 'aim' ? 12 : 5))); B.ey = lerp(B.ey, tg.y, Math.min(1, dt * 6));
    B.shake = Math.max(0, B.shake - dt * 30); B.pshake = Math.max(0, B.pshake - dt * 30); B.flash = Math.max(0, B.flash - dt);
    B.inv = Math.max(0, B.inv - dt);
    for (const p of B.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.l -= dt; }
    B.parts = B.parts.filter((p) => p.l > 0);
    for (const x of B.fx) { x.t -= dt; x.y -= 30 * dt; }
    B.fx = B.fx.filter((x) => x.t > 0);
    if (B.bubble) { B.bubble.t -= dt; if (B.bubble.t <= 0) B.bubble = null; }
    if (B.freeing) B.freeing += dt;
    if (dlgActive()) return;
    const st = B.state;
    if (st === 'menu') {
      const items = menuItems();
      if (tap('ArrowLeft', 'KeyA')) { B.menuI = (B.menuI + items.length - 1) % items.length; SFX.blip(); }
      if (tap('ArrowRight', 'KeyD')) { B.menuI = (B.menuI + 1) % items.length; SFX.blip(); }
      if (mouse.moved) items.forEach((_, i) => { const r = btnRect(i); if (mouse.x > r.x && mouse.x < r.x + r.w && mouse.y > r.y && mouse.y < r.y + r.h) B.menuI = i; });
      const c = clicks.shift(); clicks = [];
      if (c) { items.forEach((it, i) => { const r = btnRect(i); if (c.x > r.x && c.x < r.x + r.w && c.y > r.y && c.y < r.y + r.h) { B.menuI = i; chooseMenu(it.id); } }); return; }
      if (tap(...CONFIRM)) chooseMenu(items[B.menuI].id);
    } else if (st === 'list') {
      const L = B.list, n = L.rows.length;
      if (tap('ArrowUp', 'KeyW')) { L.i = (L.i + n - 1) % n; SFX.blip(); }
      if (tap('ArrowDown', 'KeyS')) { L.i = (L.i + 1) % n; SFX.blip(); }
      if (tap(...CANCEL)) { B.state = 'menu'; return; }
      const top = listTop(L);
      if (mouse.moved) { const i = Math.floor((mouse.y - 172) / 26) + top; if (mouse.x > 30 && mouse.x < 610 && i >= top && i < Math.min(n, top + 6)) L.i = i; }
      const c = clicks.shift(); clicks = [];
      if (c) { const i = Math.floor((c.y - 172) / 26) + top; if (c.x > 30 && c.x < 610 && i >= top && i < Math.min(n, top + 6)) { L.i = i; chooseRow(L.rows[i]); } return; }
      if (tap(...CONFIRM)) chooseRow(L.rows[L.i]);
    } else if (st === 'aim') updateAim(dt);
    else if (st === 'dodge') updateDodge(dt);
    else clicks = [];
    mouse.moved = false;
  }
  const listTop = (L) => Math.max(0, Math.min(L.i - 2, L.rows.length - 6));
  function updateAim(dt) {
    const A = B.aim;
    const sp = 300 * dt;
    if (keys.ArrowLeft || keys.KeyA) A.x -= sp; if (keys.ArrowRight || keys.KeyD) A.x += sp;
    if (keys.ArrowUp || keys.KeyW) A.y -= sp; if (keys.ArrowDown || keys.KeyS) A.y += sp;
    if (mouse.moved && !isTouch) { A.x = mouse.x; A.y = mouse.y; }
    A.x = clamp(A.x, 10, W - 10); A.y = clamp(A.y, 10, 340);
    if (A.end > 0) { A.end -= dt; if (A.end <= 0) finishAim(); clicks = []; return; }
    A.t -= dt;
    let fire = tap(...CONFIRM, 'KeyF'); if (A.fireReq) { fire = true; A.fireReq = false; }
    const c = clicks.shift(); clicks = []; if (c) { if (!isTouch) { A.x = c.x; A.y = c.y; } fire = true; }
    if (fire && A.shots > 0) fireShot(A);
    if (A.shots <= 0 || A.t <= 0 || (A.kind === 'unscrew' && allOff())) A.end = 0.55;
  }
  function fireShot(A) {
    A.shots--; SFX.shoot(); B.tracer = { x: A.x, y: A.y, t: 0.12 };
    if (A.kind === 'shoot') {
      const c = corePos(); const atk = atkTotal(); let dmg = 0, crit = false;
      if (dist(A.x, A.y, c.x, c.y) < c.r * (SET.assist ? 1.5 : 1) + 4) { dmg = atk * 2 + rint(0, atk); crit = true; }
      else if (dist(A.x, A.y, B.ex, B.ey) < enemyR() * 0.72) dmg = Math.ceil(atk * 0.8);
      if (dmg > 0) {
        dmg = Math.max(1, dmg - B.E.def); B.hp = Math.max(0, B.hp - dmg); A.dmg += dmg; B.flash = 0.12; B.shake = crit ? 9 : 4;
        B.fx.push({ x: A.x, y: A.y - 10, text: crit ? `${dmg}!!` : `${dmg}`, col: crit ? '#ffd84a' : '#fff', t: 0.9 });
        crit ? SFX.crit() : SFX.hit();
        if (!A.angered && !B.calm) { A.angered = true; B.tension = Math.min(B.E.tension + 2, B.tension + 1); }
        if (B.hp <= 0) A.shots = 0;
      } else B.fx.push({ x: A.x, y: A.y - 10, text: 'MISS', col: '#999', t: 0.7 });
    } else {
      const R = 11 + D.WEAPONS[S.weapon].screw + (SET.assist ? 6 : 0);
      let done = false;
      B.screws.forEach((s, i) => {
        if (done || !s.on) return; const p = screwPos(s, i);
        if (dist(A.x, A.y, p.x, p.y) < R) {
          done = true;
          if (B.tension >= B.E.shield) { A.blocked++; SFX.deny(); B.fx.push({ x: p.x, y: p.y - 12, text: 'カキン！', col: '#8ad0ff', t: 0.8 }); for (let j = 0; j < 8; j++) B.parts.push({ x: p.x, y: p.y, vx: rnd(-120, 120), vy: rnd(-120, 40), l: 0.35, c: '#bff', s: 2 }); }
          else { s.on = false; A.un++; SFX.unscrew(); B.fx.push({ x: p.x, y: p.y - 12, text: 'ほどけた！', col: '#8affb0', t: 1 }); B.parts.push({ x: p.x, y: p.y, vx: rnd(-40, 40), vy: -160, l: 1.2, c: '#c8ccd4', s: 5, screw: true }); }
        }
      });
      if (!done) B.fx.push({ x: A.x, y: A.y - 10, text: 'MISS', col: '#999', t: 0.7 });
    }
  }
  function finishAim() {
    const A = B.aim, E = B.E; const lines = [];
    if (A.kind === 'shoot') {
      if (B.hp <= 0) { destroyEnemy(); return; }
      lines.push(A.dmg > 0 ? `${E.name}に ${A.dmg}の ダメージ！` : 'こうげきは あたらなかった……');
      if (A.dmg > 0 && B.calm) lines.push(`${E.name}は ていこう しなかった……。`);
    } else {
      if (A.un) lines.push(`ネジを ${A.un}本 ほどいた！`);
      if (A.blocked) lines.push('ネジが はげしく ふるえて、ほどき弾を はじいた！\n（「はなす」で いらいらを さげよう）');
      if (!A.un && !A.blocked) lines.push('ネジに あたらなかった……');
      if (allOff() && !B.calm) { B.calm = true; lines.push(`${E.name}の ネジが ぜんぶ ほどけた！`, `${E.name}は もう たたかう気が ないようだ。\n「解放」を えらぼう！`); B.menuI = 4; }
    }
    bSay(lines, enemyTurn);
  }
  function updateDodge(dt) {
    B.pt += dt;
    const s = B.soul, sp = 165 * dt;
    if (keys.ArrowLeft || keys.KeyA) s.x -= sp; if (keys.ArrowRight || keys.KeyD) s.x += sp;
    if (keys.ArrowUp || keys.KeyW) s.y -= sp; if (keys.ArrowDown || keys.KeyS) s.y += sp;
    if (mouse.moved && !isTouch) B.mt = { x: mouse.x, y: mouse.y };
    if (B.mt && !isTouch) { const d = dist(s.x, s.y, B.mt.x, B.mt.y), m = 240 * dt; if (d > 0.5) { const k = Math.min(1, m / d); s.x += (B.mt.x - s.x) * k; s.y += (B.mt.y - s.y) * k; } }
    s.x = clamp(s.x, AX + 6, AX + AW - 6); s.y = clamp(s.y, AY + 6, AY + AH - 6);
    if (B.pt < B.dur - 1.3) for (const p of B.pats) PAT[p](B.k);
    updateBullets(dt); clicks = [];
    if (B.over) return;
    if (B.pt >= B.dur && (!B.bullets.length || B.pt > B.dur + 1.5)) { B.bullets = []; B.turn++; B.mt = null; B.state = 'menu'; }
  }
  function drawGear(x, y, r, col, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr2 = i % 2 ? r : r * 1.35; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
    ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0, 7); ctx.fill(); ctx.restore();
  }
  function drawScrew(x, y, r, rot, shield) {
    if (shield) { ctx.strokeStyle = `rgba(140,220,255,${0.5 + Math.sin(B.t * 20) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#d8dce4'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4a4e58'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(rot) * r * 0.7, y + Math.sin(rot) * r * 0.7); ctx.lineTo(x - Math.cos(rot) * r * 0.7, y - Math.sin(rot) * r * 0.7);
    ctx.moveTo(x + Math.cos(rot + 1.57) * r * 0.7, y + Math.sin(rot + 1.57) * r * 0.7); ctx.lineTo(x - Math.cos(rot + 1.57) * r * 0.7, y - Math.sin(rot + 1.57) * r * 0.7); ctx.stroke();
  }
  function drawBattle() {
    const E = B.E; const ps = B.pshake ? rnd(-B.pshake, B.pshake) : 0;
    ctx.save(); ctx.translate(ps, ps * 0.5);
    const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0812'); gr.addColorStop(0.45, '#16101e'); gr.addColorStop(1, '#05040a');
    ctx.fillStyle = gr; ctx.fillRect(-10, -10, W + 20, H + 20);
    // 床のグリッド（一人称の奥行き）
    const hy = 176; ctx.strokeStyle = 'rgba(255,138,61,.18)'; ctx.lineWidth = 1;
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(320 + i * 8, hy); ctx.lineTo(320 + i * 90, H); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const t = ((i + (B.t * 0.6) % 1) / 8); const y = hy + (H - hy) * t * t; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // 敵
    const R = enemyR(); const sx = B.shake ? rnd(-B.shake, B.shake) : 0;
    const ex = B.ex + sx, ey = B.ey;
    if (!B.dead) {
      ctx.globalAlpha = B.state === 'dodge' ? 0.55 : B.freeing ? Math.max(0, 1 - B.freeing * 0.25) : 1;
      if (B.freeing) { ctx.fillStyle = 'rgba(138,255,176,.15)'; circ(ctx, ex, ey, R * (1 + B.freeing * 0.3)); }
      ctx.drawImage(SPR[B.ent.id].big, ex - R, ey - R, R * 2, R * 2);
      if (B.flash > 0) { ctx.globalAlpha = 0.8; ctx.drawImage(SPR[B.ent.id].white, ex - R, ey - R, R * 2, R * 2); }
      ctx.globalAlpha = B.state === 'dodge' ? 0.5 : 1;
      if (!B.calm) {
        const c = corePos(); const pul = 0.5 + Math.sin(B.t * 6) * 0.3;
        ctx.strokeStyle = `rgba(255,70,70,${B.state === 'aim' && B.aim.kind === 'shoot' ? 0.95 : pul * 0.6})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(c.x + sx, c.y, c.r, 0, 7); ctx.stroke();
      }
      B.screws.forEach((s, i) => { if (!s.on) return; const p = screwPos(s, i); drawScrew(p.x + sx, p.y, 7, B.t * (1 + B.tension), B.tension >= E.shield); });
      ctx.globalAlpha = 1;
    }
    for (const p of B.parts) {
      ctx.globalAlpha = clamp(p.l * 2, 0, 1);
      if (p.screw) drawScrew(p.x, p.y, 6, B.t * 10, false); else { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); }
    }
    ctx.globalAlpha = 1;
    // 上：名前・HP・いらいら・ネジ
    ctx.textBaseline = 'alphabetic'; ctx.font = f(17); ctx.textAlign = 'left'; ctx.fillStyle = '#f4efe2'; ctx.fillText(E.name, 18, 28);
    ctx.fillStyle = '#3a1010'; ctx.fillRect(18, 36, 150, 8); ctx.fillStyle = '#ff6a5a'; ctx.fillRect(18, 36, 150 * B.hp / B.maxhp, 8);
    ctx.font = f(13); ctx.fillStyle = '#ffb07a'; ctx.fillText('いらいら', 18, 62);
    for (let i = 0; i < Math.max(B.tension, E.shield); i++) { ctx.fillStyle = i < B.tension ? (B.tension >= E.shield ? '#ff6a3a' : '#ffd84a') : '#333'; ctx.fillRect(78 + i * 12, 53, 9, 9); }
    ctx.strokeStyle = '#8ad0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(78 + E.shield * 12 - 2, 50); ctx.lineTo(78 + E.shield * 12 - 2, 65); ctx.stroke();
    ctx.fillStyle = '#c8ccd4'; ctx.fillText('ネジ', 18, 82);
    B.screws.forEach((s, i) => { ctx.globalAlpha = s.on ? 1 : 0.25; drawScrew(66 + i * 16, 78, 5, 0, false); }); ctx.globalAlpha = 1;
    if (B.calm && !B.over) { ctx.fillStyle = '#8affb0'; ctx.font = f(15); ctx.fillText('✿ 解放できる', 18, 104); }
    // ふきだし
    if (B.bubble && B.state === 'dodge') {
      ctx.font = f(15); const tw = ctx.measureText(B.bubble.text).width + 20; const bx = Math.min(W - tw - 8, B.ex + R * 0.7), by = 26;
      ctx.fillStyle = '#f4efe2'; rr(ctx, bx, by, tw, 30, 6); ctx.beginPath(); ctx.moveTo(bx + 10, by + 30); ctx.lineTo(bx + 4, by + 42); ctx.lineTo(bx + 22, by + 30); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillText(B.bubble.text, bx + 10, by + 21);
    }
    // 弾よけ
    if (B.state === 'dodge' || B.state === 'down') {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(AX, AY, AW, AH);
      ctx.strokeStyle = skin().cross; ctx.lineWidth = 3; const cl = 16;
      for (const [x, y, sx2, sy2] of [[AX, AY, 1, 1], [AX + AW, AY, -1, 1], [AX, AY + AH, 1, -1], [AX + AW, AY + AH, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x + sx2 * cl, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy2 * cl); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(244,239,226,.25)'; ctx.lineWidth = 1; ctx.strokeRect(AX, AY, AW, AH);
      for (const b of B.bullets) {
        if (b.k === 'fly') {
          const p = b.t / b.T, e2 = p * p;
          ctx.strokeStyle = `rgba(255,80,80,${0.2 + p * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.tx, b.ty, b.r * (1.6 - p * 0.6), 0, 7); ctx.stroke();
          ctx.fillStyle = `rgba(255,80,80,${p * 0.25})`; ctx.beginPath(); ctx.arc(b.tx, b.ty, b.r, 0, 7); ctx.fill();
          const x = lerp(b.sx, b.tx, e2), y = lerp(b.sy, b.ty, e2), r = b.r * (0.2 + 0.8 * e2);
          ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, 7); ctx.fill();
        } else if (b.k === 'flat') {
          if (b.gear) drawGear(b.x, b.y, b.r * 0.8, b.col, B.t * 6); else { ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); }
        } else if (b.k === 'bar') {
          ctx.fillStyle = b.warn > 0 ? `rgba(255,80,80,${0.25 + Math.sin(B.t * 30) * 0.15})` : '#ffb07a';
          if (b.axis === 'v') { const x = b.warn > 0 ? AX + 2 : b.pos - b.th / 2; ctx.fillRect(x, AY, b.th, b.gap - b.gw / 2 - AY); ctx.fillRect(x, b.gap + b.gw / 2, b.th, AY + AH - b.gap - b.gw / 2); }
          else { const y = b.warn > 0 ? AY + 2 : b.pos - b.th / 2; ctx.fillRect(AX, y, b.gap - b.gw / 2 - AX, b.th); ctx.fillRect(b.gap + b.gw / 2, y, AX + AW - b.gap - b.gw / 2, b.th); }
        } else if (b.k === 'pend' && b.x !== undefined) {
          ctx.strokeStyle = 'rgba(208,168,72,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(320, AY - 40); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.fillStyle = '#d0a848'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.fillStyle = '#8a6a28'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.5, 0, 7); ctx.fill();
        }
      }
      if (!(B.inv > 0 && ((B.t * 16) | 0) % 2)) drawGear(B.soul.x, B.soul.y, 5, skin().soul, B.t * 4);
      ctx.fillStyle = 'rgba(244,239,226,.75)'; ctx.font = f(12); ctx.textAlign = 'center';
      ctx.fillText(isTouch ? 'ドラッグで 心ネジを うごかして よけよう' : 'WASD／矢印／マウスで 心ネジを うごかして よけよう', 320, AY + AH + 18);
      ctx.fillStyle = '#ffd84a'; ctx.fillRect(AX, AY + AH + 24, AW * clamp(1 - B.pt / B.dur, 0, 1), 3);
    }
    // 照準
    if (B.state === 'aim') {
      const A = B.aim;
      ctx.textAlign = 'center'; ctx.font = f(15); ctx.fillStyle = '#f4efe2';
      ctx.fillText(A.kind === 'shoot' ? '赤い コアを ねらって 撃て！' : 'ネジを ねらって ほどけ！', 320, 300);
      ctx.font = f(13); ctx.fillText(isTouch ? '指を はなすと 発射' : 'マウス／矢印で ねらって クリック・スペースで 発射', 320, 320);
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < A.shots ? '#ffd84a' : '#333'; ctx.fillRect(296 + i * 18, 328, 12, 6); }
      ctx.fillStyle = '#ff8a3d'; ctx.fillRect(220, 338, 200 * clamp(A.t / 4, 0, 1), 3);
      drawCross(A.x, A.y, 1.4, A.kind === 'unscrew' ? '#8affb0' : skin().cross);
      if (B.tracer && B.tracer.t > 0) { B.tracer.t -= 1 / 60; ctx.strokeStyle = 'rgba(255,230,140,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(470, 400); ctx.lineTo(B.tracer.x, B.tracer.y); ctx.stroke(); }
    }
    for (const x of B.fx) { ctx.globalAlpha = clamp(x.t * 2, 0, 1); ctx.font = f(18); ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(x.text, x.x + 1, x.y + 1); ctx.fillStyle = x.col; ctx.fillText(x.text, x.x, x.y); }
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
    // 下：プレイヤー
    ctx.font = f(15); ctx.fillStyle = '#f4efe2'; ctx.fillText(`ほどきや  LV ${S.lv}`, 20, 342 - (B.state === 'menu' ? 0 : -1000));
    if (B.state === 'menu') hpBar(170, 330, 160, 14);
    else if (B.state !== 'text') hpBar(20, 380, 160, 12);
    if (B.state === 'menu') {
      menuItems().forEach((it, i) => {
        const r = btnRect(i), sel = i === B.menuI;
        ctx.fillStyle = sel ? 'rgba(255,138,61,.25)' : 'rgba(0,0,0,.6)'; ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = it.glow ? '#8affb0' : sel ? '#ffd84a' : '#ff8a3d'; ctx.lineWidth = sel ? 3 : 2; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
        ctx.font = f(17); ctx.textAlign = 'center'; ctx.fillStyle = it.glow ? '#8affb0' : sel ? '#ffd84a' : '#ff8a3d'; ctx.fillText(it.label, r.x + r.w / 2, r.y + 25);
        if (sel) drawGear(r.x + 14, r.y + 19, 4, skin().soul, B.t * 3);
      });
      ctx.textAlign = 'left';
    }
    if (B.state === 'list') {
      const L = B.list, top = listTop(L);
      ctx.fillStyle = 'rgba(0,0,0,.9)'; ctx.fillRect(24, 160, 592, 172); ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 2; ctx.strokeRect(25, 161, 590, 170);
      ctx.font = f(16);
      L.rows.slice(top, top + 6).forEach((r, j) => {
        const i = top + j, y = 172 + j * 26; if (i === L.i) { ctx.fillStyle = 'rgba(255,216,74,.15)'; ctx.fillRect(30, y, 580, 24); drawGear(44, y + 12, 4, skin().soul, B.t * 3); }
        ctx.fillStyle = i === L.i ? '#ffd84a' : '#f4efe2'; ctx.fillText(r.label, 60, y + 18);
      });
      ctx.font = f(12); ctx.fillStyle = '#999'; ctx.fillText('Esc／X で もどる', 500, 326);
    }
    ctx.restore();
  }

  // ---------- オーバーレイ（DOM） ----------
  const ovs = ['ov-ask', 'ov-title', 'ov-menu', 'ov-shop', 'ov-store', 'ov-pay', 'ov-over', 'ov-end', 'ov-help'];
  function overlayOpen() { return ovs.some((id) => $(id).classList.contains('on')); }
  function show(id, on = true) { $(id).classList.toggle('on', on); if (on && locked()) document.exitPointerLock(); for (const k in keys) keys[k] = false; pressed.clear(); clicks = []; }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function showTitle() {
    mode = 'title'; B = null; DLG.q = []; DLG.cur = null;
    CUR = buildFloor(0); songBefore = null; playSong('title');
    $('btn-continue').disabled = !hasSave();
    ovs.forEach((id) => show(id, false)); show('ov-title');
  }
  function newGame() {
    S = NEW_STATE(); enterFloor(0, true); show('ov-title', false); mode = 'explore';
    say(D.INTRO, null, () => { banner = 3; });
  }
  $('btn-new').onclick = async () => { auInit(); if (hasSave() && !(await ask('きろくを けして はじめから あそびますか？'))) return; newGame(); };
  $('btn-continue').onclick = () => { auInit(); if (!loadGame()) return; show('ov-title', false); mode = 'explore'; banner = 3; playSong(CUR.F.bgm); };
  $('btn-store').onclick = () => openStore();
  $('btn-help').onclick = () => show('ov-help');
  $('help-close').onclick = () => show('ov-help', false);

  // ポーズメニュー
  function openMenu() {
    if (mode !== 'explore') return;
    mode = 'menu'; renderMenu(); show('ov-menu');
  }
  function closeMenu() { show('ov-menu', false); mode = 'explore'; }
  function renderMenu() {
    const W2 = D.WEAPONS[S.weapon], A2 = S.armor ? D.ARMORS[S.armor] : null;
    const nextExp = S.lv < EXP.length ? EXP[S.lv] - S.exp : '-';
    let h = `<h2>ほどきや</h2><div class="stats">
      <div>LV <b>${S.lv}</b>（つぎまで ${nextExp}）</div><div>HP <b>${S.hp} / ${S.mhp}</b></div>
      <div>ATK <b>${atkTotal()}</b>　DEF <b>${defTotal()}</b></div><div>ボルト <b>${S.bolts}</b></div>
      <div>解放した ${S.freed}　こわした ${S.kills}</div><div>きずな ${S.kizuna}</div></div>`;
    h += `<h3>アイテム（${S.items.length}/8）</h3>`;
    h += S.items.length ? S.items.map((it, i) => `<div class="row"><span>${esc(D.ITEMS[it].name)} <small>${esc(D.ITEMS[it].desc)}</small></span><button data-use="${i}">つかう</button></div>`).join('') : '<p class="dim">なにも もっていない</p>';
    h += `<h3>そうび</h3><div class="row"><span>ぶき：</span><select id="sel-w">${S.weapons.map((w) => `<option value="${w}" ${w === S.weapon ? 'selected' : ''}>${esc(D.WEAPONS[w].name)}（${esc(D.WEAPONS[w].desc)}）</option>`).join('')}</select></div>`;
    h += `<div class="row"><span>ふく：</span><select id="sel-a"><option value="">なし</option>${S.armors.map((a) => `<option value="${a}" ${a === S.armor ? 'selected' : ''}>${esc(D.ARMORS[a].name)}（${esc(D.ARMORS[a].desc)}）</option>`).join('')}</select></div>`;
    h += `<h3>せってい</h3>
      <div class="row"><span>サウンド</span><button id="tg-sound">${SET.sound ? 'ON' : 'OFF'}</button></div>
      <div class="row"><span>視点の はやさ</span><input id="rg-sens" type="range" min="0.3" max="2.5" step="0.1" value="${SET.sens}"></div>
      <div class="row"><span>ねらい アシスト（当たりやすく）</span><button id="tg-assist">${SET.assist ? 'ON' : 'OFF'}</button></div>
      <div class="row"><span>照準の 見た目</span><select id="sel-skin">${Object.entries(SKINS).map(([k, s]) => `<option value="${k}" ${k === SET.skin ? 'selected' : ''} ${s.need && !owns(s.need) ? 'disabled' : ''}>${s.name}${s.need && !owns(s.need) ? '（ストア）' : ''}</option>`).join('')}</select></div>`;
    h += `<div class="btns"><button id="m-close" class="main">ゲームに もどる</button><button id="m-store">ストア</button><button id="m-title">タイトルへ</button></div>`;
    $('menu-body').innerHTML = h;
    $('menu-body').querySelectorAll('[data-use]').forEach((b) => b.onclick = () => {
      const i = +b.dataset.use, it = D.ITEMS[S.items[i]]; if (S.hp >= S.mhp) return;
      S.items.splice(i, 1); S.hp = Math.min(S.mhp, S.hp + it.heal); SFX.heal(); renderMenu();
    });
    $('sel-w').onchange = (e) => { S.weapon = e.target.value; renderMenu(); };
    $('sel-a').onchange = (e) => { S.armor = e.target.value || null; renderMenu(); };
    $('tg-sound').onclick = () => { SET.sound = !SET.sound; saveSet(); if (MUS && AU.ctx) MUS.setVolume(SET.sound ? MUS_VOL : 0); renderMenu(); };
    $('tg-assist').onclick = () => { SET.assist = !SET.assist; saveSet(); renderMenu(); };
    $('rg-sens').oninput = (e) => { SET.sens = +e.target.value; saveSet(); };
    $('sel-skin').onchange = (e) => { SET.skin = e.target.value; saveSet(); };
    $('m-close').onclick = closeMenu;
    $('m-store').onclick = () => openStore();
    $('m-title').onclick = async () => { if (await ask('タイトルに もどりますか？\n（さいごに きろくした ところから つづけられます）')) showTitle(); };
  }

  // ショップ（ゲーム内のボルト）
  let shopId = null;
  function openShop(id) { shopId = id; mode = 'menu'; renderShop(); show('ov-shop'); musicOverlay(true); }
  function renderShop(msg) {
    const sh = D.SHOPS[shopId];
    let h = `<h2>${esc(sh.name)}</h2><p class="talk">「${esc(msg || sh.hello)}」</p><p>もっている ボルト：<b>${S.bolts}</b></p>`;
    const row = (kind, id, it, owned) => `<div class="row"><span>${esc(it.name)} <small>${esc(it.desc)}</small></span><button data-k="${kind}" data-id="${id}" ${owned ? 'disabled' : ''}>${owned ? 'もってる' : it.price + ' ボルト'}</button></div>`;
    h += '<h3>どうぐ</h3>' + sh.items.map((id) => row('item', id, D.ITEMS[id], false)).join('');
    h += '<h3>そうび</h3>' + sh.weapons.map((id) => row('w', id, D.WEAPONS[id], S.weapons.includes(id))).join('') + sh.armors.map((id) => row('a', id, D.ARMORS[id], S.armors.includes(id))).join('');
    h += '<div class="btns"><button id="shop-close" class="main">おみせを でる</button></div>';
    $('shop-body').innerHTML = h;
    $('shop-body').querySelectorAll('[data-k]').forEach((b) => b.onclick = () => {
      const k = b.dataset.k, id = b.dataset.id; const it = k === 'item' ? D.ITEMS[id] : k === 'w' ? D.WEAPONS[id] : D.ARMORS[id];
      if (S.bolts < it.price) { SFX.deny(); renderShop('ボルトが たりないよ〜。'); return; }
      if (k === 'item' && S.items.length >= 8) { SFX.deny(); renderShop('もう もちきれないよ！'); return; }
      S.bolts -= it.price; SFX.heal();
      if (k === 'item') S.items.push(id);
      if (k === 'w') { S.weapons.push(id); S.weapon = id; }
      if (k === 'a') { S.armors.push(id); S.armor = id; }
      saveGame(); renderShop(k === 'item' ? 'まいど！' : 'まいど！ そうび しておいたよ！');
    });
    $('shop-close').onclick = () => { show('ov-shop', false); mode = 'explore'; musicOverlay(false); };
  }

  // ストア（課金）
  let storeReturn = null;
  function openStore() { storeReturn = ovs.find((id) => id !== 'ov-store' && $(id).classList.contains('on')) || null; renderStore(); show('ov-store'); musicOverlay(true); }
  function renderStore() {
    if (ED.mode !== 'test') { renderItchStore(); return; }
    let h = `<h2>ストア</h2><p class="note">テスト購入モード：いまは 実際の お金は かかりません。<br>ガチャ・ランダム報酬は ありません。強さを お金で 買う商品も ありません。</p>`;
    h += D.PRODUCTS.map((p) => {
      const have = owns(p.id) || (p.grants && p.grants.every(owns));
      return `<div class="prod ${p.main ? 'main' : ''}"><div><b>${esc(p.name)}</b> <span class="price">${esc(p.price)}</span><br><small>${esc(p.desc)}</small></div><button data-buy="${p.id}" ${have ? 'disabled' : ''}>${have ? '購入ずみ' : '購入'}</button></div>`;
    }).join('');
    h += '<div class="btns"><button id="store-restore">購入を 復元</button><button id="store-close" class="main">とじる</button></div>';
    $('store-body').innerHTML = h;
    $('store-body').querySelectorAll('[data-buy]').forEach((b) => b.onclick = async () => {
      const p = D.PRODUCTS.find((x) => x.id === b.dataset.buy);
      if (await Billing.buy(p)) { grant(p); SFX.free(); renderStore(); if (mode === 'menu' && $('ov-menu').classList.contains('on')) renderMenu(); }
    });
    $('store-restore').onclick = () => { OWNED = new Set(JSON.parse(LS.get(BUY_KEY) || '[]')); renderStore(); ask('この端末の 購入を 復元しました。\n（本番では 決済サービスの 購入きろくから 復元します）', true); };
    $('store-close').onclick = () => { show('ov-store', false); if (storeReturn) show(storeReturn); if (storeReturn === 'ov-pay') renderPay(); if (!['ov-pay', 'ov-shop'].includes(storeReturn)) musicOverlay(false); };
  }
  function storeCloseBtn() {
    $('store-close').onclick = () => { show('ov-store', false); if (storeReturn) show(storeReturn); if (storeReturn === 'ov-pay') renderPay(); if (!['ov-pay', 'ov-shop'].includes(storeReturn)) musicOverlay(false); };
  }
  function renderItchStore() {
    let h;
    if (ED.mode === 'full') {
      h = `<h2>完全版</h2><p>ご購入 ありがとうございます！ この版には すべてが 入っています。</p>
        <ul><li>B1〜B3 の 全フロアと 3つの エンディング</li><li>ゴールド照準・ネオン照準（メニューで えらべます）</li><li>エンディング後の「開発室」メッセージ</li></ul>
        <p class="note">ガチャ・ランダム報酬・追加課金は ありません。</p>`;
      if (ED.itchUrl) h += `<p class="dim">気に入ったら、itch.io での レビューや 応援が はげみに なります。</p>`;
      h += '<div class="btns">' + (ED.itchUrl ? '<button id="store-itch">itch.io の ページ</button>' : '') + '<button id="store-close" class="main">とじる</button></div>';
    } else {
      h = `<h2>完全版（itch.io）</h2><p>この ブラウザ版は 体験版（B1 まで）です。完全版は itch.io で 買い切りの ダウンロード版として 販売しています。</p>
        <div class="prod main"><div><b>ほどきや 完全版</b> <span class="price">${esc(ED.price)}</span><br><small>B2・B3・3つの エンディング・照準セット2種・開発室メッセージ。買い切り・広告なし・追加の請求なし。</small></div><button id="store-itch">itch.io で 購入</button></div>
        <p class="note">購入は itch.io の ページで おこないます（このゲームの 中では お金の やりとりは しません）。<br>ダウンロードした フォルダの index.html を ひらくと 遊べます。</p>
        <div class="btns"><button id="store-close" class="main">とじる</button></div>`;
    }
    $('store-body').innerHTML = h;
    if ($('store-itch')) $('store-itch').onclick = openItch;
    storeCloseBtn();
  }
  function showPaywall() { mode = 'menu'; renderPay(); show('ov-pay'); musicOverlay(true); }
  function renderPay() {
    const ok = owns('full');
    $('pay-body').innerHTML = ok
      ? `<h2>本編アンロック ずみ！</h2><p>ありがとうございます！ エレベーターで B2 へ すすめます。</p><div class="btns"><button id="pay-go" class="main">B2へ</button></div>`
      : `<h2>体験版は ここまで！</h2><p>ガラクタ丸の むこうには、まだ ふたつの フロアと 3つの けつまつが まっています。</p>
        <ul><li>B2 じょうき工場（新しい敵3種・騎士ボス）</li><li>B3 時計の心臓（王との さいごの たたかい）</li><li>あなたの えらび方で かわる 3つの エンディング</li></ul>
        <div class="prod main"><div><b>${ED.mode === 'demo' ? 'ほどきや 完全版' : '本編アンロック'}</b> <span class="price">${esc(ED.mode === 'demo' ? ED.price : '¥480')}</span><br><small>買い切り・広告なし・追加の請求なし${ED.mode === 'demo' ? '<br>itch.io で ダウンロード版を 購入できます' : ''}</small></div><button id="pay-buy">${ED.mode === 'demo' ? 'itch.io で 購入' : '購入'}</button></div>
        <div class="btns"><button id="pay-store">ストアを 見る</button><button id="pay-later">あとで</button></div>`;
    if (ok) { $('pay-go').onclick = () => { show('ov-pay', false); mode = 'explore'; musicOverlay(false); useElevator(); }; return; }
    $('pay-buy').onclick = async () => { const p = D.PRODUCTS.find((x) => x.id === 'full'); if (await Billing.buy(p)) { grant(p); SFX.free(); renderPay(); } };
    $('pay-store').onclick = () => openStore();
    $('pay-later').onclick = () => { show('ov-pay', false); mode = 'explore'; musicOverlay(false); };
  }

  function gameOver() {
    mode = 'over'; B = null; DLG.q = []; DLG.cur = null; songBefore = null; playSong(null);
    $('over-body').innerHTML = `<h2>ネジが ゆるみきって しまった……</h2><p>でも、ほどきやは あきらめない。</p><div class="btns"><button id="ov-retry" class="main">さいごの きろくから</button><button id="ov-ttl">タイトルへ</button></div>`;
    show('ov-over');
    $('ov-retry').onclick = () => { if (!loadGame()) { newGame(); show('ov-over', false); return; } show('ov-over', false); mode = 'explore'; playSong(CUR.F.bgm); };
    $('ov-ttl').onclick = () => showTitle();
  }
  function showEnding(result) {
    const kind = result === 'freed' ? (S.kills === 0 ? 'unwind' : 'loose') : 'broken';
    const EN = D.ENDINGS[kind]; S.flags['end_' + kind] = 1; saveGame();
    mode = 'ending'; playSong('end');
    const mins = Math.round(S.time / 60);
    let h = `<h2>${esc(EN.title)}</h2>` + EN.lines.map((l) => `<p>${esc(l)}</p>`).join('');
    h += `<div class="stats"><div>解放した：${S.freed}</div><div>こわした：${S.kills}</div><div>LV：${S.lv}</div><div>プレイ時間：${mins}分</div></div>`;
    if (owns('supporter')) h += `<div class="dev"><b>開発室より</b><p>${ED.mode === 'full' ? '完全版を' : 'サポーターパックを'} ありがとうございます！ あなたの おかげで、つぎの ほどきやの 物語を つくれます。</p></div>`;
    else if (ED.mode === 'test') h += `<p class="dim">この ゲームが すきだったら、ストアの サポーターパックで 開発を 応援できます。</p>`;
    h += `<div class="btns"><button id="end-title" class="main">タイトルへ</button><button id="end-store">ストア</button></div>`;
    $('end-body').innerHTML = h; show('ov-end');
    $('end-title').onclick = () => showTitle();
    $('end-store').onclick = () => openStore();
  }

  // ---------- メインループ ----------
  let last = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    if (dlgActive() && mode !== 'menu') updateDLG(dt);
    else if (mode === 'explore') updateExplore(dt);
    if (mode === 'battle' && B) updateBattle(dt);
    if (mode === 'title') { titleT += dt; }
    draw();
    pressed.clear();
    requestAnimationFrame(frame);
  }
  function draw() {
    ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.imageSmoothingEnabled = false;
    if (mode === 'battle' && B) { drawBattle(); drawDLG(); return; }
    if (!CUR) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
    if (mode === 'title') render3D(CUR.start.x + 0.2, CUR.start.y + 3.6, -Math.PI / 2 + Math.sin(titleT * 0.25) * 0.9);
    else render3D(S.x, S.y, S.a);
    ctx.drawImage(view, 0, 0, W, H);
    if (mode === 'title' || mode === 'ending') { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 0, W, H); return; }
    drawGun(); drawCross(320, 200); drawHUD(); drawTouch(); drawDLG();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'explore' && !dlgActive()) openMenu(); });

  // テスト用（コンソールから状態を見る）
  window.__UNW = { get dlg() { return dlgActive(); }, get S() { return S; }, get B() { return B; }, get mode() { return mode; }, get CUR() { return CUR; }, startBattle, D, gotoFloor: (i) => enterFloor(i, true), owns, ED, showPaywall };

  showTitle();
  requestAnimationFrame(frame);
})();
