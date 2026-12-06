// ほどきや ─ UNWIND ─ BGMエンジン（bgm.html の4曲をゲーム本編から使うための部品）
// 使い方：UnwindMusic.init(audioContext, 出力ノード) → UnwindMusic.play('title'|'shop'|'battle'|'boss') / stop() / setVolume(0〜1)
window.UnwindMusic = (function () {
'use strict';
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midiOf(n) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
  if (!m) throw new Error('音名が読めません: ' + n);
  return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
function chordOf(name) {
  const m = /^([A-G][#b]?)(m|dim7|dim)?$/.exec(name);
  if (!m) throw new Error('コード名が読めません: ' + name);
  const root = ((midiOf(m[1] + '1') % 12) + 12) % 12;
  const q = m[2] || '';
  return { name, root, ints: q === 'm' ? [0, 3, 7] : q === 'dim' ? [0, 3, 6] : q === 'dim7' ? [0, 3, 6, 9] : [0, 4, 7] };
}
// base 以上で いちばん近い 根音から 積む
function voicing(ch, base) { const r = base + ((((ch.root - base) % 12) + 12) % 12); return ch.ints.map((i) => r + i); }
// 1小節ぶんの旋律：音名 ／ - のばす ／ . 休み。トークン数で小節を等分する
function parseMel(str, steps) {
  const tk = str.trim().split(/\s+/);
  if (steps % tk.length) throw new Error(`小節の長さが合いません (${steps}/${tk.length}): ${str}`);
  const per = steps / tk.length, ev = new Array(steps).fill(null); let last = null;
  tk.forEach((t, i) => {
    if (t === '-') { if (last) last.dur += per; }
    else if (t === '.') last = null;
    else { last = { f: mf(midiOf(t)), dur: per }; ev[i * per] = last; }
  });
  return ev;
}
function build(sections) {
  const bars = [];
  for (const sec of sections) {
    sec.chords.forEach((c, i) => {
      const steps = sec.ts ? sec.ts[i] : 16;
      bars.push({ sec: sec.name, i, n: sec.chords.length, steps, ct: chordOf(c), chord: c, melEv: parseMel(sec.mel[i], steps), idx: bars.length });
    });
  }
  return bars;
}

// ============================================================
//  音のエンジン（Web Audio API：矩形波・三角波・ノコギリ波・サイン波・ノイズ）
// ============================================================
let ac = null, master, comp, rev, noiseBuf, fxBus; const waves = {};
const AUD = { vol: 0.7, muted: false };
function initAudio(ctx, dest) {
  if (ac) return;
  ac = ctx;
  comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.2;
  master = ac.createGain(); master.gain.value = AUD.muted ? 0 : AUD.vol; master.connect(comp); comp.connect(dest || ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  rev = ac.createConvolver(); rev.buffer = impulse(3.2, 2.6);
  const rg = ac.createGain(); rg.gain.value = 0.5; rev.connect(rg); rg.connect(master);
  for (const d of [0.125, 0.25, 0.5]) waves[d] = pulseWave(d);
  fxBus = ac.createGain(); fxBus.gain.value = 0.8; fxBus.connect(master);
  setInterval(tick, 25);
}
function impulse(sec, decay) {
  const len = (ac.sampleRate * sec) | 0, b = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}
// デューティ比つきの矩形波（12.5%・25%・50%）
function pulseWave(d) {
  const N = 48, re = new Float32Array(N), im = new Float32Array(N);
  for (let n = 1; n < N; n++) re[n] = (2 * Math.sin(Math.PI * n * d)) / (Math.PI * n);
  return ac.createPeriodicWave(re, im);
}
function noiseSrc(t, dur) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.start(t, Math.random() * 1.2); s.stop(t + dur + 0.05); return s; }

// 1音を鳴らす
function voice(out, type, f, t, dur, vol, o = {}) {
  dur = Math.max(0.03, dur);
  const g = ac.createGain(); g.connect(out);
  const oscs = [];
  const mk = (w, fr, det) => { const os = ac.createOscillator(); if (typeof w === 'string') os.type = w; else os.setPeriodicWave(w); os.frequency.setValueAtTime(fr, t); if (det) os.detune.value = det; oscs.push(os); return os; };
  let end;
  const gate = (att, rel) => {
    const a = Math.min(att, dur / 2), r = Math.min(rel, dur / 2);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol, t + dur - r); g.gain.linearRampToValueAtTime(0, t + dur);
    end = t + dur + 0.02;
  };
  const vibrato = (targets, rate, cents) => {
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = rate;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(cents, t + Math.min(0.25, dur));
    l.connect(lg); targets.forEach((os) => lg.connect(os.detune)); oscs.push(l);
  };
  if (type === 'piano') { // サイン＋倍音の「ピアノ風」
    const a = mk('sine', f), b = mk('triangle', f * 2, 4), bg = ac.createGain(); bg.gain.value = 0.16;
    a.connect(g); b.connect(bg); bg.connect(g);
    const tail = o.tail ?? 1.2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(vol * 0.4, t + 0.28); g.gain.setTargetAtTime(0, t + dur, tail / 4);
    end = t + dur + tail;
  } else if (type === 'sine') {
    mk('sine', f).connect(g);
    const tail = o.tail ?? 0.6;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.04); g.gain.setTargetAtTime(0, t + dur, tail / 4);
    end = t + dur + tail;
  } else if (type === 'pulse' || type === 'tri' || type === 'bassq') {
    const os = mk(type === 'tri' ? 'triangle' : waves[o.duty || 0.5], f);
    if (type === 'bassq') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.cut || 900; lp.Q.value = 3; os.connect(lp); lp.connect(g); }
    else os.connect(g);
    if (o.slide) os.frequency.exponentialRampToValueAtTime(f * o.slide, t + dur);
    if (o.vib) vibrato([os], o.vib, 22);
    gate(0.004, 0.03);
  } else if (type === 'saw') { // 2本のノコギリ波をずらして厚く
    const a = mk('sawtooth', f, -9), b = mk('sawtooth', f, 9);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.cut || 3200; lp.Q.value = 2.5;
    const half = ac.createGain(); half.gain.value = 0.6; a.connect(half); b.connect(half); half.connect(lp); lp.connect(g);
    if (o.vib) vibrato([a, b], o.vib, 28);
    gate(0.008, 0.05);
  }
  oscs.forEach((os) => { os.start(t); os.stop(end); });
}
// ドラム（ノイズとサイン波）
function kick(out, t, v = 1) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11);
  g.gain.setValueAtTime(v * 0.95, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.3);
}
function snare(out, t, v = 1) {
  const s = noiseSrc(t, 0.18), bp = ac.createBiquadFilter(), g = ac.createGain();
  bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 0.8;
  g.gain.setValueAtTime(v * 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  s.connect(bp); bp.connect(g); g.connect(out);
  const o = ac.createOscillator(), og = ac.createGain(); o.type = 'triangle';
  o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(130, t + 0.08);
  og.gain.setValueAtTime(v * 0.4, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.1);
}
function hat(out, t, v = 1, open = false) {
  const d = open ? 0.18 : 0.035, s = noiseSrc(t, d), hp = ac.createBiquadFilter(), g = ac.createGain();
  hp.type = 'highpass'; hp.frequency.value = 7500;
  g.gain.setValueAtTime(v * 0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(hp); hp.connect(g); g.connect(out);
}
function crash(out, t, v = 1) {
  const s = noiseSrc(t, 1.3), hp = ac.createBiquadFilter(), g = ac.createGain();
  hp.type = 'highpass'; hp.frequency.value = 3500;
  g.gain.setValueAtTime(v * 0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
  s.connect(hp); hp.connect(g); g.connect(out);
}
function tom(out, t, f, v = 1) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.18);
  g.gain.setValueAtTime(v * 0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.22);
}
function riser(out, t, dur) {
  const s = noiseSrc(t, dur), hp = ac.createBiquadFilter(), g = ac.createGain();
  s.loop = true; hp.type = 'bandpass'; hp.Q.value = 1.5;
  hp.frequency.setValueAtTime(300, t); hp.frequency.exponentialRampToValueAtTime(7000, t + dur);
  g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.28, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.03);
  s.connect(hp); hp.connect(g); g.connect(out);
}
function siren(out, t, dur) {
  const o = ac.createOscillator(), g = ac.createGain(), lp = ac.createBiquadFilter(); o.type = 'sawtooth'; lp.type = 'lowpass'; lp.frequency.value = 1800;
  o.frequency.setValueAtTime(mf(77), t); o.frequency.linearRampToValueAtTime(mf(78), t + dur * 0.5); o.frequency.linearRampToValueAtTime(mf(77), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + dur * 0.3); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}

// ============================================================
//  4曲（すべて小節単位で書いた譜面。最後の小節から 冒頭へ 途切れずにループ）
// ============================================================
const P = (pl, p) => pl.parts[p].g;

// 1. 『静寂の入り口』 Aマイナー BPM90 24小節
const SONG_TITLE = {
  id: 'title', title: '静寂の入り口', bpm: 90, key: 'Aマイナー', reverb: 0.55,
  mix: { lead: 1, harm: 1, bass: 1, drum: 0.6, fx: 1 },
  bars: build([
    { name: 'A', chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E'], mel: [
      'E5 - - - D5 C5 B4 C5', 'A4 - - - - - . .', 'G4 - C5 - E5 - D5 C5', 'D5 - - - B4 - . .',
      'E5 - - - D5 C5 B4 C5', 'A4 - C5 - F5 - E5 -', 'D5 - F5 - A5 - G5 F5', 'E5 - - - G#4 - B4 -'] },
    { name: 'B', chords: ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'E'], mel: [
      'C5 - - A4 - - F5 -', 'D5 - - B4 - - G5 -', 'E5 - G5 - B5 - A5 G5', 'A5 - - - E5 - . .',
      'F5 - E5 D5 - - A4 -', 'B4 - D5 G5 - - F5 E5', 'E5 - - - D5 - C5 -', 'B4 - - - - - . .'] },
    { name: 'C', chords: ['Am', 'F', 'C', 'G', 'Dm', 'E', 'Am', 'E'], mel: [
      'A4 . A4 B4 C5 - E5 -', 'F5 - E5 - C5 - A4 -', 'G4 - C5 - E5 - G5 -', 'F5 - E5 - D5 - B4 -',
      'D5 - - F5 A5 - - G5', 'G#5 - - - E5 - - -', 'C5 - B4 - A4 - - -', '. . . . G#4 - B4 -'] },
  ]),
  step(pl, b, s, t, sd) {
    const ev = b.melEv[s]; if (ev) voice(P(pl, 'lead'), 'piano', ev.f, t, ev.dur * sd, 0.24, { tail: 1.8 });
    if (s % 2 === 0) { // ゆっくりしたアルペジオ
      const v = voicing(b.ct, 57), ext = [v[0], v[1], v[2], v[0] + 12, v[1] + 12], pat = [0, 2, 3, 4, 3, 2, 1, 2];
      voice(P(pl, 'harm'), 'piano', mf(ext[pat[s / 2]]), t, sd * 2, 0.065, { tail: 1.0 });
    }
    const R = voicing(b.ct, 33)[0];
    if (s === 0) voice(P(pl, 'bass'), 'tri', mf(R), t, sd * 15.5, 0.3);
    if (s === 8 && b.i % 2 === 1) voice(P(pl, 'bass'), 'tri', mf(R + 7), t, sd * 7.5, 0.16);
    if (b.sec !== 'A' && (s === 0 || s === 3)) kick(P(pl, 'drum'), t, s === 0 ? 0.32 : 0.2); // 心音のような 低い鼓動
    if (s === 0 && b.idx % 4 === 0) voice(P(pl, 'fx'), 'sine', mf(voicing(b.ct, 84)[2]), t, 0.2, 0.035, { tail: 3 });
  },
  ambient(pl, t) { // 風のような ノイズ
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.8;
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 2);
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.07; lg.gain.value = 320; l.connect(lg); lg.connect(bp.frequency);
    s.connect(bp); bp.connect(g); g.connect(P(pl, 'fx')); s.start(t); l.start(t);
    return { stop(tt) { s.stop(tt); l.stop(tt); } };
  },
};

// 2. 『怪しい商人の誘惑』 Cマイナー BPM128 24小節
const SONG_SHOP = {
  id: 'shop', title: '怪しい商人の誘惑', bpm: 128, key: 'Cマイナー', reverb: 0.14,
  mix: { lead: 1, harm: 1, bass: 1, drum: 0.9, fx: 1 },
  bars: build([
    { name: 'いざない', chords: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Cm', 'Fm', 'G'], mel: [
      'C5 . Eb5 . G5 . F#5 G5', 'Eb5 . D5 . C5 . . .', 'C5 . Eb5 . Ab5 . G5 Ab5', 'B4 . D5 . F5 . Eb5 D5',
      'C5 . Eb5 . G5 . F#5 G5', 'C6 . Bb5 . G5 . Eb5 .', 'F5 . Ab5 . C6 . B5 C6', 'B5 . G5 . D5 . B4 .'] },
    { name: 'ささやき', chords: ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Fm', 'Ddim', 'G'], mel: [
      'Ab5 Ab5 . G5 . F5 . Eb5', 'D5 . Bb4 . D5 . F5 .', 'G5 G5 . F5 . Eb5 . D5', 'C5 . G4 . C5 . . .',
      'Eb5 . F5 . Ab5 . C6 .', 'Ab5 . F5 . C5 . Ab4 .', 'D5 . F5 . Ab5 . F5 D5', 'G5 F5 Eb5 D5 B4 . G4 .'] },
    { name: 'ガチャ', chords: ['Cm', 'Ab', 'Fm', 'G', 'Cm', 'Ab', 'G', 'G'], mel: [
      'G5 . . G5 Ab5 . G5 .', 'Eb5 . . Eb5 F5 . Eb5 .', 'C5 . Eb5 . F5 . Ab5 .', 'G5 . F5 . D5 . B4 .',
      'C6 . G5 . Eb5 . C5 .', 'C6 . Ab5 . Eb5 . C5 .', 'B5 . D6 . B5 . G5 .', 'F5 . D5 . B4 . G4 .'] },
  ]),
  step(pl, b, s, t, sd) {
    const ev = b.melEv[s]; if (ev) voice(P(pl, 'lead'), 'pulse', ev.f, t, Math.min(ev.dur * sd * 0.5, 0.14), 0.12, { duty: 0.125 });
    const R = voicing(b.ct, 36)[0];
    if (s % 2 === 0) { // 裏拍で はねるベース
      const k = s / 2, n = { 0: R, 1: R + 12, 3: R + 12, 5: R + 12, 6: R, 7: R + 7 }[k];
      if (n !== undefined) voice(P(pl, 'bass'), 'tri', mf(n), t, sd * (k % 2 ? 1.2 : 1.5), 0.38);
    }
    if (s % 4 === 2) voicing(b.ct, 60).forEach((m) => voice(P(pl, 'harm'), 'pulse', mf(m), t, sd * 0.7, 0.028, { duty: 0.25 }));
    const D = P(pl, 'drum');
    if (s === 0 || s === 8 || (s === 10 && b.i % 2)) kick(D, t, 0.85);
    if (s === 4 || s === 12) snare(D, t, 0.55);
    if (s % 4 === 2) hat(D, t, 0.55); else if (s % 2) hat(D, t, 0.16);
    if (b.sec === 'ガチャ' && s === 0 && b.i % 4 === 0) crash(D, t, 0.4);
    if (b.i % 4 === 3 && s >= 12) { // ピコピコ（コインの音のような 上昇フレーズ）
      const v = voicing(b.ct, 84);
      for (let h = 0; h < 2; h++) voice(P(pl, 'fx'), 'pulse', mf(v[(s * 2 + h) % 3] + (s >= 14 ? 12 : 0)), t + (h * sd) / 2, 0.035, 0.05, { duty: 0.5 });
    }
    if (b.sec === 'ささやき' && s === 14 && b.i % 2 === 0) voice(P(pl, 'fx'), 'pulse', mf(96), t, 0.12, 0.03, { duty: 0.25, slide: 0.5 });
  },
};

// 3. 『弾幕と選択』 Dマイナー BPM145 24小節（イントロ4・Aメロ8・サビ8・ブリッジ4）
const SONG_BATTLE = {
  id: 'battle', title: '弾幕と選択', bpm: 145, key: 'Dマイナー', reverb: 0.12,
  mix: { lead: 1, harm: 1, bass: 1, drum: 1, fx: 1 },
  bars: build([
    { name: 'イントロ', chords: ['Dm', 'Bb', 'C', 'A'], mel: [
      'D5 - A4 - D5 - F5 E5', 'D5 - - - . . . .', 'C5 - G4 - C5 - E5 D5', 'C#5 - - - E5 - A5 -'] },
    { name: 'Aメロ', chords: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'A'], mel: [
      'A5 - - - G5 F5 E5 F5', 'D5 - - - A4 - D5 -', 'F5 - - - E5 D5 C5 D5', 'E5 - - - G5 - - -',
      'A5 - - - G5 F5 E5 F5', 'D6 - - - C6 - A5 -', 'Bb5 - A5 - G5 - F5 G5', 'A5 - - - - - E5 -'] },
    { name: 'サビ', chords: ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'A', 'A'], mel: [
      'F5 - - F5 G5 - A5 -', 'G5 - - E5 - - C5 -', 'E5 - - E5 F5 - G5 -', 'A5 - - - D6 - - -',
      'D6 - - C6 Bb5 - A5 -', 'G5 - - A5 Bb5 - C6 -', 'C#6 - - - A5 - E5 -', 'A5 - - - - - . .'] },
    { name: 'ブリッジ', chords: ['Gm', 'Bb', 'C', 'A'], mel: [
      'G5 - Bb5 - D6 - Bb5 -', 'F5 - Bb5 - D6 - F6 -', 'E6 - - - D6 - C6 -', 'C#6 - A5 - E5 - C#5 -'] },
  ]),
  step(pl, b, s, t, sd) {
    const ev = b.melEv[s];
    if (ev) {
      voice(P(pl, 'lead'), 'pulse', ev.f, t, ev.dur * sd * 0.9, 0.11, { duty: 0.5, vib: ev.dur >= 4 ? 5.5 : 0 });
      if (b.sec === 'サビ' || b.sec === 'ブリッジ') voice(P(pl, 'lead'), 'pulse', ev.f / 2, t, ev.dur * sd * 0.9, 0.04, { duty: 0.25 });
    }
    const v = voicing(b.ct, 62), ext = [v[0], v[1], v[2], v[0] + 12], pat = [0, 1, 2, 3, 2, 1, 2, 3];
    voice(P(pl, 'harm'), 'pulse', mf(ext[pat[s % 8]] + (s >= 8 && b.sec === 'サビ' ? 12 : 0)), t, sd * 0.6, 0.035, { duty: 0.25 });
    if (s % 2 === 0) { const R = voicing(b.ct, 33)[0]; voice(P(pl, 'bass'), 'tri', mf((s / 2) % 2 ? R + 12 : R), t, sd * 1.7, 0.4); }
    const D = P(pl, 'drum'), sec = b.sec;
    if (sec === 'イントロ') {
      if (s === 0 || s === 8) kick(D, t); if (s === 4 || s === 12) snare(D, t, 0.7); if (s % 2 === 0) hat(D, t, 0.4);
      if (b.i === 3 && s >= 8) snare(D, t, 0.3 + (s - 8) * 0.08);
      if (b.i === 0 && s === 0) crash(D, t, 0.6);
    } else if (sec === 'Aメロ') {
      if ([0, 6, 8].includes(s)) kick(D, t); if (s === 4 || s === 12) snare(D, t, 0.75); if (s % 2 === 0) hat(D, t, s % 4 === 2 ? 0.5 : 0.3);
      if (b.i === 7 && s >= 12) snare(D, t, 0.5);
    } else if (sec === 'サビ') {
      if ([0, 3, 6, 8, 14].includes(s)) kick(D, t); if (s === 4 || s === 12) snare(D, t, 0.85); hat(D, t, s % 2 ? 0.18 : 0.4);
      if (s === 0 && b.i % 4 === 0) crash(D, t, 0.7);
    } else {
      if (s % 4 === 0) kick(D, t); if (s === 4 || s === 12) snare(D, t, 0.8); if (s % 4 === 2) hat(D, t, 0.4, true);
      if (b.i === 3 && s >= 8) { snare(D, t, 0.35 + (s - 8) * 0.07); if (s % 2 === 0) tom(D, t, 230 - (s - 8) * 14, 0.5); }
    }
    if (sec === 'ブリッジ' && b.i === 0 && s === 0) riser(P(pl, 'fx'), t, sd * 16 * 4);
  },
};

// 4. 『運命の引き金』 Fマイナー BPM175 32小節（イントロ8・Aメロ8・サビ12・ブリッジ4）
//    イントロは 7/8拍子（2+2+3）と 4/4 の 変拍子
const SONG_BOSS = {
  id: 'boss', title: '運命の引き金', bpm: 175, key: 'Fマイナー', reverb: 0.15,
  mix: { lead: 1, harm: 1, bass: 1, drum: 1, fx: 1 },
  bars: build([
    { name: 'イントロ', ts: [14, 14, 14, 16, 14, 14, 14, 16], chords: ['Fm', 'Fm', 'Gb', 'C', 'Fm', 'Fm', 'Gb', 'C'], mel: [
      'F5 . F5 . Ab5 G5 F5', 'E5 . E5 . G5 F5 E5', 'Eb5 . Eb5 . Gb5 F5 Eb5', 'E5 - - - G5 - Bb5 -',
      'C6 . C6 . Ab5 G5 F5', 'Db6 . Db6 . C6 Bb5 Ab5', 'Bb5 . Bb5 . Db6 C6 Bb5', 'G5 - Ab5 - B5 - C6 -'] },
    { name: 'Aメロ', chords: ['Fm', 'Db', 'Eb', 'C', 'Fm', 'Db', 'Bbm', 'C'], mel: [
      'F6 - - - Eb6 Db6 C6 -', 'Ab5 - - - F5 - Ab5 -', 'G5 - - - Bb5 - Eb6 -', 'E6 - - - G6 - E6 -',
      'F6 - - - G6 Ab6 G6 F6', 'Db6 - - - C6 - Ab5 -', 'Bb5 - Db6 - F6 - Db6 -', 'E6 - - - - - G5 -'] },
    { name: 'サビ', chords: ['Db', 'Eb', 'Fm', 'Fm', 'Db', 'Eb', 'C', 'C', 'Bbm', 'Gb', 'C', 'C'], mel: [
      'Ab6 - - - G6 - F6 -', 'G6 - - - F6 - Eb6 -', 'F6 - - - C6 - - -', 'Ab5 - C6 - F6 - Ab6 -',
      'Ab6 - - - G6 - F6 -', 'G6 - Ab6 - Bb6 - - -', 'G6 - - - E6 - C6 -', 'E6 - F6 - G6 - Bb6 -',
      'F6 - - - Db6 - Bb5 -', 'Bb5 - Db6 - Gb6 - F6 -', 'E6 - - - - - - -', 'G6 - F6 - E6 - Db6 -'] },
    { name: 'ブリッジ', chords: ['Db', 'Ddim', 'Eb', 'Edim7'], mel: [
      'Db6 Ab5 F5 Ab5 Db6 Ab5 F5 Ab5 Db6 Ab5 F5 Ab5 Eb6 Db6 C6 Ab5',
      'D6 Ab5 F5 Ab5 D6 Ab5 F5 Ab5 D6 Ab5 F5 Ab5 F6 D6 B5 Ab5',
      'Eb6 Bb5 G5 Bb5 Eb6 Bb5 G5 Bb5 Eb6 Bb5 G5 Bb5 G6 Eb6 Db6 Bb5',
      'E6 Bb5 G5 Bb5 E6 Bb5 G5 Bb5 E6 Db6 Bb5 G5 E5 G5 Bb5 C6'] },
  ]),
  step(pl, b, s, t, sd) {
    const ev = b.melEv[s]; if (ev) voice(P(pl, 'lead'), 'saw', ev.f, t, ev.dur * sd * 0.95, 0.095, { vib: ev.dur >= 4 ? 6 : 0, cut: 4200 });
    const sec = b.sec, n = b.steps, D = P(pl, 'drum');
    // 不協和音をまぜた スタブ（短く刻む和音）
    const stabs = n === 14 ? [0, 4, 8, 11] : sec === 'サビ' ? [0, 3, 6, 10, 12] : [0, 3, 6, 8, 11, 14];
    if (stabs.includes(s)) {
      const tn = voicing(b.ct, 53);
      const ten = sec === 'イントロ' || sec === 'ブリッジ' ? [tn[0] + 1] : sec === 'サビ' && b.i % 4 === 3 ? [tn[0] + 6] : [];
      [...tn, ...ten].forEach((m) => voice(P(pl, 'harm'), 'saw', mf(m), t, sd * 1.2, 0.02, { cut: 2200 }));
    }
    if (sec === 'イントロ' && s % 2 === 0) voice(P(pl, 'harm'), 'pulse', mf(voicing(b.ct, 65)[0] + ((s / 2) % 2)), t, sd * 1.5, 0.022, { duty: 0.25 }); // 半音でにじむ線
    // 16分で 連打する ベース
    const R = voicing(b.ct, 29)[0];
    voice(P(pl, 'bass'), 'bassq', mf(s % 4 === 2 ? R + 12 : R), t, sd * 0.8, 0.2, { duty: 0.5, cut: 1100 });
    if (sec === 'イントロ') {
      if (n === 14) { if (s === 0 || s === 8) kick(D, t); if (s === 4 || s === 11) snare(D, t, 0.8); if (s % 2 === 0) hat(D, t, 0.35); }
      else { if (s === 0 || s === 6) kick(D, t); if (s === 4) snare(D, t, 0.8); if (s >= 8) tom(D, t, [260, 260, 220, 220, 180, 180, 140, 140][s - 8], 0.6); }
      if (s === 0 && (b.i === 0 || b.i === 4)) { crash(D, t, 0.8); siren(P(pl, 'fx'), t, sd * 14); }
    } else if (sec === 'Aメロ') {
      if ([0, 2, 8, 10].includes(s)) kick(D, t); if (s === 4 || s === 12) snare(D, t, 0.85); if (s % 2 === 0) hat(D, t, 0.4);
      if (s === 0 && b.i === 0) crash(D, t, 0.8);
    } else if (sec === 'サビ') {
      kick(D, t, 0.55); if (s === 4 || s === 12) snare(D, t, 0.95); if (s % 2 === 0) hat(D, t, 0.35);
      if (s === 0 && b.i % 2 === 0) crash(D, t, 0.7);
    } else {
      kick(D, t, 0.55); if (s % 2 === 0) snare(D, t, 0.55); if (s === 0) crash(D, t, 0.55);
      if (b.i === 3 && s >= 12) snare(D, t + sd / 2, 0.7);
      if (b.i === 0 && s === 0) riser(P(pl, 'fx'), t, sd * 16 * 4);
    }
  },
};
const SONGS = { title: SONG_TITLE, shop: SONG_SHOP, battle: SONG_BATTLE, boss: SONG_BOSS };

// ============================================================
//  シーケンサー（先読みスケジューラ。小節カウンタをまわしつづけるので ループに つなぎ目がない）
// ============================================================
const PARTS = ['lead', 'harm', 'bass', 'drum', 'fx'];
let cur = null;
function makePlayer(song) {
  const bus = ac.createGain(); bus.gain.value = 0.0001; bus.connect(master);
  const send = ac.createGain(); send.gain.value = song.reverb; send.connect(rev);
  const parts = {};
  PARTS.forEach((p) => {
    const g = ac.createGain(); g.gain.value = song.mix[p];
    const an = ac.createAnalyser(); an.fftSize = 256;
    g.connect(an); g.connect(bus); if (p === 'lead' || p === 'harm' || p === 'fx') g.connect(send);
    parts[p] = { g, an, buf: new Float32Array(256), lvl: 0, peak: 0, pt: 0 };
  });
  return { song, bus, send, parts, bar: 0, step: 0, next: 0, marks: [], amb: null, active: true, loops: 0 };
}
function stopMusic() {
  if (!ac || !cur) return;
  const now = ac.currentTime;
  {
    const o = cur; cur = null; o.active = false;
    o.bus.gain.cancelScheduledValues(now); o.bus.gain.setValueAtTime(Math.max(0.0001, o.bus.gain.value), now); o.bus.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    o.send.gain.setTargetAtTime(0, now, 0.25);
    if (o.amb) o.amb.stop(now + 0.8);
    setTimeout(() => { o.bus.disconnect(); o.send.disconnect(); }, 5000);
  }
}
function playScene(id) {
  if (!ac) return;
  const song = SONGS[id]; if (cur && cur.song === song) return;
  const now = ac.currentTime;
  stopMusic();
  cur = makePlayer(song); cur.next = now + 0.06;
  cur.bus.gain.setValueAtTime(0.0001, now); cur.bus.gain.exponentialRampToValueAtTime(1, now + 0.45);
  if (song.ambient) cur.amb = song.ambient(cur, now);
}
function tick() {
  const pl = cur; if (!pl || !pl.active) return;
  const sd = 60 / pl.song.bpm / 4; // 16分音符の長さ
  if (pl.next < ac.currentTime - 0.2) pl.next = ac.currentTime + 0.05; // タブが裏にあった後の 追いつき
  while (pl.next < ac.currentTime + 0.12) {
    const b = pl.song.bars[pl.bar];
    pl.song.step(pl, b, pl.step, pl.next, sd);
    if (pl.step % 4 === 0) if (pl.marks.length > 64) pl.marks.shift();
      pl.marks.push({ t: pl.next, bar: pl.bar, beat: pl.step / 4, beats: Math.ceil(b.steps / 4), sec: b.sec, chord: b.chord, steps: b.steps });
    if (++pl.step >= b.steps) { pl.step = 0; pl.bar = (pl.bar + 1) % pl.song.bars.length; if (pl.bar === 0) pl.loops++; }
    pl.next += sd;
  }
}
function setVolume(v) { AUD.vol = v; if (master) master.gain.setTargetAtTime(v, ac.currentTime, 0.05); }
return { init: initAudio, play: playScene, stop: stopMusic, setVolume, SONGS, get current() { return cur ? cur.song.id : null; } };
})();
