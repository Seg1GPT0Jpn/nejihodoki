// あてっこ — the page. akin/engine.js is the pure logic (number questions, theme inference, save helpers) and akin/data/*.js hold the themes;
// this file is the chrome: screens, answering, results, learning new items, the two-player "pass the phone" mode, saving and the platform events.
(() => {
'use strict';
const I = window.KoboI18n, EN = !!I && I.lang === 'en';
const L = (ja, en) => (EN ? en : ja);
const E = window.AkinEngine;
const PF = window.KoboPlatform || null, AU = window.KoboAudio || null, UI = window.KoboUI || null;
const KG = () => window.KoboGame || null;
const GAME = 'akin', SAVE_KEY = E.SAVE_KEY, CUSTOM_KEY = E.CUSTOM_KEY, RUN_KEY = 'kusoge.akin.run', HOWTO_KEY = 'kusoge.akin.howto';
const DEBUG = /[?&]debug\b/.test(location.search);
const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} },
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const emit = (type, p) => { const g = KG(); if (g) g.emit(type, p); };
const sfx = n => { if (AU) AU.sfx(n); };
const reduceMotion = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const fmt = E.fmt;

// ---------- save ----------
function readSave() { try { const r = store.get(SAVE_KEY); return E.normalizeSave(r ? JSON.parse(r) : null); } catch (e) { return E.normalizeSave(null); } }
function readCustom() { try { const r = store.get(CUSTOM_KEY); return E.readCustom(r ? JSON.parse(r) : null); } catch (e) { return E.readCustom(null); } }
let save = readSave(), custom = readCustom();
const writeSave = () => store.set(SAVE_KEY, JSON.stringify(save));
const writeCustom = () => { store.set(CUSTOM_KEY, JSON.stringify(custom)); cache = {}; };

// ---------- themes ----------
let cache = {};
const defs = () => E.THEMES;
const defOf = id => defs().find(d => d.id === id);
const compiled = id => cache[id] || (cache[id] = E.compileTheme(defOf(id), custom.t[id], EN ? 'en' : 'ja'));
// 大きな 図かん（akin/big/<id>.json）は えらんだ ときに 読みこむ
const bigReady = id => { const d = defOf(id); return !d || !d.bigN || !!d.big; };
function withTheme(id, fn, bad) {
  if (bigReady(id)) { fn(); return; }
  const d = defOf(id), box = document.querySelector(`[data-id="${id}"] small`); if (box) box.textContent = L('図かんを ひらいています…', 'Opening the book…');
  fetch('big/' + id + '.json').then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(b => { d.big = b; fn(); }).catch(() => { if (bad) return bad(); if (box) box.textContent = L('読みこめませんでした。つながる所で もういちど', 'Could not load. Try again online'); });
}
const ANY = E.anyTheme();                         // テーマを えらばない「おまかせ」
const defAny = id => (id === 'any' ? ANY : defOf(id));
const tname = d => (EN ? d.en : d.ja);
const iname = it => E.itemName(it, EN ? 'en' : 'ja');
const qtext = (th, a) => th.attrs[a].q[EN ? 'en' : 'ja'];
const CODE_LABEL = { y: L('はい', 'Yes'), p: L('たぶんそう', 'Probably'), q: L('たぶんちがう', 'Probably not'), n: L('いいえ', 'No'), u: L('わからない', "Don't know") };

// ---------- state ----------
let scr = 'title';           // title numSetup themePick duoSetup duoPass duoEnd play result stats
let G = null;                // the round being played
let duo = null;              // the two-player match
const setup = { numKey: 'r100', lo: 1, hi: 500, hard: !!save.set.hard, peek: save.set.peek !== 0, duoNames: ['', ''], duoRounds: 3, duoMode: 'r100' };
let learnSel = -1, learnText = '', openHist = false;
const NUM_PRESETS = { r100: { lo: 1, hi: 100 }, r1k: { lo: 1, hi: 1000 }, r1m: { lo: 1, hi: 1000000 } };
const NUM_LABEL = { r100: '1〜100', r1k: '1〜1,000', r1m: '1〜1,000,000', cust: L('じぶんで決める', 'Custom range') };
const playing = () => !!(G && !G.over);
let F = null;                // ぎゃくあてっこ { th, key, R, cards, q, mode, busy, t0 }
const flipping = () => !!(F && !F.R.over);

// ---------- art: the original mascot (a round little thinker with a light bulb) ----------
function mascot(mood, cls) {
  const eyes = {
    think: '<circle cx="38" cy="58" r="5" fill="#16202a"/><circle cx="62" cy="58" r="5" fill="#16202a"/><circle cx="39.6" cy="56.4" r="1.7" fill="#fff"/><circle cx="63.6" cy="56.4" r="1.7" fill="#fff"/>',
    guess: '<circle cx="38" cy="57" r="6.5" fill="#16202a"/><circle cx="62" cy="57" r="6.5" fill="#16202a"/><circle cx="40" cy="54.8" r="2.3" fill="#fff"/><circle cx="64" cy="54.8" r="2.3" fill="#fff"/>',
    happy: '<path d="M31 59q7-10 14 0M55 59q7-10 14 0" fill="none" stroke="#16202a" stroke-width="4" stroke-linecap="round"/>',
    sad: '<path d="M32 56q6 6 12 0M56 56q6 6 12 0" fill="none" stroke="#16202a" stroke-width="4" stroke-linecap="round"/>',
  }[mood] || '';
  const mouth = {
    think: '<path d="M43 74q7 4 14 0" fill="none" stroke="#16202a" stroke-width="3" stroke-linecap="round"/>',
    guess: '<path d="M42 72q8 9 16 0z" fill="#16202a"/>',
    happy: '<path d="M38 70q12 16 24 0z" fill="#16202a"/><path d="M44 76q6 5 12 0" fill="#ff8a8a"/>',
    sad: '<path d="M43 78q7-6 14 0" fill="none" stroke="#16202a" stroke-width="3" stroke-linecap="round"/><path d="M70 62q3 6 0 9q-3-3 0-9z" fill="#9fd8ff"/>',
  }[mood] || '';
  const glow = mood === 'guess' || mood === 'happy' ? '<path d="M50 -1v-5M36 3l-3-4M64 3l3-4M27 12l-5-2M73 12l5-2" stroke="#ffd45e" stroke-width="3" stroke-linecap="round"/>' : '';
  return `<svg class="mascot${mood === 'think' ? ' bob' : ''} ${cls || ''}" viewBox="0 -10 100 110" aria-hidden="true">${glow}<rect x="45" y="22" width="10" height="9" rx="2" fill="#8a96a3"/><circle cx="50" cy="14" r="10.5" fill="${mood === 'sad' ? '#c9c2a0' : '#ffd45e'}" stroke="#c99a1e" stroke-width="2"/><path d="M45 17l3-5 2 4 2-4 3 5" fill="none" stroke="#c99a1e" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="50" cy="96" rx="30" ry="4" fill="#000" opacity=".14"/><ellipse cx="50" cy="64" rx="38" ry="31" fill="#5aa9e6" stroke="#2f6fa8" stroke-width="2.5"/><path d="M14 72q6 20 36 21t36-21q-4 25-36 25T14 72z" fill="#2f6fa8" opacity=".28"/><ellipse cx="50" cy="73" rx="26" ry="19" fill="#b9e0fb" opacity=".6"/><path d="M22 52q6-13 20-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>${eyes}${mouth}<ellipse cx="29" cy="68" rx="5" ry="3.4" fill="#ff9aa8" opacity=".7"/><ellipse cx="71" cy="68" rx="5" ry="3.4" fill="#ff9aa8" opacity=".7"/><path d="M14 66q-8 2-9 11M86 66q8 2 9 11" fill="none" stroke="#2f6fa8" stroke-width="3" stroke-linecap="round"/></svg>`;
}

// タイトルの 絵：ひらいた 本の 上に マスコットと、いろいろな お題
const SCENE = '<svg class="scene" viewBox="0 0 360 170" aria-hidden="true"><defs><radialGradient id="akL" cx=".5" cy=".28" r=".62"><stop offset="0" stop-color="#ffe08a" stop-opacity=".85"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient><linearGradient id="akB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ecbff"/><stop offset="1" stop-color="#3f86c8"/></linearGradient><linearGradient id="akP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#ecdcb4"/></linearGradient></defs><ellipse cx="180" cy="80" rx="175" ry="88" fill="url(#akL)"/><path d="M58 142q60-24 122 0 62-24 122 0v14q-60-22-122 2-62-24-122-2z" fill="#a5482f"/><path d="M64 134q58-24 116 2 58-26 116-2v13q-58-22-116 3-58-25-116-3z" fill="url(#akP)" stroke="#c9ab6c" stroke-width="1.5"/><path d="M180 136v14M84 138q38-10 78 3M88 144q36-8 74 3M276 138q-38-10-78 3M272 144q-36-8-74 3" fill="none" stroke="#c9ab6c" stroke-width="1.5" stroke-linecap="round"/>@@<g class="flt"><g transform="translate(40 58) rotate(-12)"><path d="M0-15l4.5 9.5 10.5 1.3-7.7 7.2 2 10.400L0 8.300l-9.3 5.1 2-10.4-7.7-7.2 10.5-1.300z" fill="#ffc93d" stroke="#c98d12" stroke-width="1.6" stroke-linejoin="round"/></g><g transform="translate(92 34) rotate(10)"><path d="M-3-16v20" stroke="#7a4a22" stroke-width="3.5"/><ellipse cx="0" cy="11" rx="10" ry="8.5" fill="#e8963a" stroke="#8a4f16" stroke-width="1.6"/><ellipse cx="0" cy="1" rx="7" ry="6" fill="#e8963a" stroke="#8a4f16" stroke-width="1.6"/><circle cx="0" cy="6" r="2.6" fill="#5b3110"/></g><g transform="translate(270 34) rotate(-8)"><circle r="14" fill="#5ab0ea" stroke="#2b6ea3" stroke-width="1.8"/><path d="M-9-7q6-6 11-1 2 5-3 6-1 5-5 3-6-2-3-8zM4 3q7-2 7 2-2 6-7 6-3-4 0-8z" fill="#7ccf74"/><path d="M-6 19h12M0 14v5" stroke="#8a5a2c" stroke-width="3" stroke-linecap="round"/></g><g transform="translate(322 66) rotate(10)"><path d="M0 12C-16 2-12-11-4-11q3 0 4 3 1-3 4-3c8 0 12 13-4 23z" fill="#ff7f9f" stroke="#c34768" stroke-width="1.6"/></g><g transform="translate(46 108)"><path d="M-10 6q0-14 10-14t10 14z" fill="#5fbf83" stroke="#2c7a4b" stroke-width="1.6"/><circle cx="-4" cy="-1" r="1.6" fill="#16202a"/><circle cx="4" cy="-1" r="1.6" fill="#16202a"/></g><g transform="translate(316 112) rotate(6)"><path d="M-10-8q6-4 10 0 4-4 10 0v15q-6-4-10 0-4-4-10 0z" fill="#8f7ae0" stroke="#54419c" stroke-width="1.6"/><path d="M0-8v15" stroke="#54419c" stroke-width="1.6"/></g></g></svg>'.replace('@@', mascot('think').replace('<svg ', '<svg x="124" y="20" width="112" height="124" ').replace('class="mascot bob', 'class="mascot inner'));

// ---------- confetti ----------
const fx = $('fx'), fctx = fx.getContext('2d');
let parts = [], fxRaf = 0;
function burst(count) {
  if (reduceMotion.matches || !fctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  fx.width = Math.round(W * dpr); fx.height = Math.round(H * dpr); fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#f2b33d', '#4cc38a', '#6cb8ff', '#ff7aa8', '#ffe27a'];
  for (let i = 0; i < (count || 90); i++) parts.push({ x: W / 2 + (Math.random() - 0.5) * 100, y: H * 0.3, vx: (Math.random() - 0.5) * 9, vy: -4 - Math.random() * 8, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length], s: 5 + Math.random() * 5, t: 0 });
  if (!fxRaf) fxRaf = requestAnimationFrame(fxLoop);
}
function fxLoop() {
  fctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => (p.t += 1) < 110);
  for (const p of parts) { p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; fctx.save(); fctx.globalAlpha = Math.min(1, (110 - p.t) / 30); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c; fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fctx.restore(); }
  fxRaf = parts.length ? requestAnimationFrame(fxLoop) : 0;
  if (!fxRaf) fctx.clearRect(0, 0, innerWidth, innerHeight);
}

// ---------- small view helpers ----------
const btn = (id, cls, html, act, extra) => `<button type="button" id="${id}" class="kb-btn ${cls}" data-act="${act}"${extra || ''}>${html}</button>`;
const tally = () => { const w = save.stats.wins || 0, l = save.stats.losses || 0; return L(`コンピュータの成績：${w}勝 ${l}敗`, `Computer's record: ${w} won, ${l} lost`); };
const quest = n => L(`${n}問`, n === 1 ? '1 question' : `${n} questions`);

function setTitle(t) { $('ttl').textContent = t; document.title = L('あてっこ', "I'll Guess It") + (scr === 'title' ? '' : ' · ' + t); }
function renderChip() {
  const c = $('cntChip'), on = scr === 'play' && G && !G.over;
  c.hidden = !on; if (on) c.innerHTML = `${L('しつもん', 'Questions')} <b id="cnt">${total(G)}</b>`;
}
function renderSound() {
  const b = $('sndBtn'), on = !(AU && AU.muted);
  b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', L(on ? 'サウンド オン' : 'サウンド オフ', on ? 'Sound on' : 'Sound off'));
  b.innerHTML = on
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  if (!AU) b.hidden = true;
}

// ================================================================ screens
function render() {
  const el = $('screen'); const keep = el.scrollTop;
  renderChip();
  const fn = { title: vTitle, numSetup: vNumSetup, themePick: vThemePick, duoSetup: vDuoSetup, duoPass: vDuoPass, duoEnd: vDuoEnd, play: vPlay, result: vResult, stats: vStats, learn: vLearn, flipPick: vFlipPick, flip: vFlip, flipEnd: vFlipEnd, multi: vMulti, mAsk: vMAsk, mGuess: vMGuess, mEnd: vMEnd, crowd: vCrowd, crowdEnd: vCrowdEnd }[scr] || vTitle;
  el.innerHTML = fn(); if (scr !== 'play') el.scrollTop = scr === 'title' ? 0 : keep;
  if (scr === 'learn') fillLearn();
  if ((scr === 'flipPick' || scr === 'multi') && NET) NET.mount($('netBox'), EN ? 'en' : 'ja'); if ((scr === 'flipPick' || scr === 'multi') && DEV) DEV.mount($('devBox'), EN ? 'en' : 'ja');
  if (scr === 'flipPick' && window.KoboAI) KoboAI.mount($('aiBox'), EN ? 'en' : 'ja', L('AIに自由に質問する（カードにないことも聞ける）', 'Ask the AI anything (even what is not on a card)'));
  if (scr === 'flip') fillFlip();
}
function go(s) { scr = s; render(); $('screen').scrollTop = 0; }

function vTitle() {
  setTitle(L('あてっこ', "I'll Guess It"));
  const run = readRun(), th = defs().length;
  return `<div class="card hero">${SCENE}<div class="logo">${L('あてっこ', 'Guess It!')}</div>
    <p class="sub">${L('あなたが心にうかべた数やものを、コンピュータが質問して当てるよ。', 'Think of a number or a thing. The computer asks questions and guesses it.')}</p>
    <div class="menu">
      ${run ? btn('mResume', 'primary big col', `${L('つづきから', 'Continue')}<small>${esc(runLabel(run))}</small>`, 'resume') : ''}
      ${btn('mAny', run ? 'big col' : 'primary big col', `${L('おまかせあてっこ', 'Guess anything')}<small>${L('テーマはえらばなくてOK。人・もの・場所・作品、なんでも思いうかべてね', 'No theme needed: a person, thing, place, title… anything')}</small>`, 'startAny')}
      ${btn('mMulti', 'big col', `${L('いっぺんにあてっこ', 'All at once')}<small>${L('何人もの偉人を、少ない質問でまとめて当てる', 'Name several great people with just a few questions')}</small>`, 'multi')}
      ${btn('mNum', 'big col', `${L('数字あてっこ', 'Number guess')}<small>${L('1〜100・1〜1,000・100万まで', '1–100, 1–1,000, up to 1,000,000')}</small>`, 'numSetup')}
      ${btn('mTh', 'big col', `${L('いろんなあてっこ', 'Guess the thing')}<small>${L(`${th}つのテーマからえらぶ（ポケモン・アニメ・楽器・駅…）`, `Choose from ${th} themes (Pokémon, anime, instruments…)`)}</small>`, 'themePick')}
      ${btn('mFlip', 'big col', `${L('ぎゃくあてっこ', 'Your turn to guess')}<small>${L('コンピュータが決めたものを、あなたが質問して当てる', 'The computer picks a thing; you ask and guess')}</small>`, 'flipPick')}
      ${btn('mDuo', 'ghost big col', `${L('ふたりであてっこ', 'Two players')}<small>${L('スマホをまわして、どっちがよみにくい？', 'Pass the phone: who is harder to read?')}</small>`, 'duoSetup')}
      <div class="row">${btn('mStats', 'ghost', L('せいせき・おぼえたもの', 'Record & learned'), 'stats')}${btn('mHow', 'ghost', L('あそびかた', 'How to play'), 'howto')}</div>
    </div>
    <p class="note">${tally()}</p></div>`;
}

function vNumSetup() {
  setTitle(L('数字あてっこ', 'Number guess'));
  const opts = ['r100', 'r1k', 'r1m', 'cust'].map(k => `<button type="button" class="opt" data-act="numKey" data-k="${k}" aria-pressed="${setup.numKey === k}"><span class="ic">${k === 'r100' ? '🔢' : k === 'r1k' ? '🔟' : k === 'r1m' ? '🚀' : '✏️'}</span>${NUM_LABEL[k]}${save.num[k] && save.num[k].b ? `<small>${L(`さいこう ${save.num[k].b}問`, `best ${save.num[k].b}`)}</small>` : ''}</button>`).join('');
  const cust = setup.numKey === 'cust' ? `<div class="row"><div><label class="f" for="cLo">${L('いちばん小さい数', 'Smallest')}</label><input id="cLo" type="number" inputmode="numeric" min="1" max="999999" value="${setup.lo}"></div><div><label class="f" for="cHi">${L('いちばん大きい数（100万まで）', 'Largest (up to 1,000,000)')}</label><input id="cHi" type="number" inputmode="numeric" min="2" max="1000000" value="${setup.hi}"></div></div><p class="note" id="cNote"></p>` : '';
  return `<div class="card"><h2>${L('どの中から決める？', 'Pick your range')}</h2><div class="seg">${opts}</div>${cust}
    <label class="tog"><input type="checkbox" id="optHard"${setup.hard ? ' checked' : ''}> <span>${L('素数・平方数・けたの和などの「算数すきむけ」質問もOK', 'Allow maths-lover questions (primes, squares, digit sums…)')}</span></label>
    <label class="tog"><input type="checkbox" id="optPeek"${setup.peek ? ' checked' : ''}> <span>${L('コンピュータの考えをのぞく（のこりの数）', "Peek at the computer's thinking (how many are left)")}</span></label>
    <p class="note">${L('数をこころに決めて、「はい」「いいえ」で答えてね。わからない質問は「わからない」でOK。', 'Pick a number in your head and answer yes or no. Answer "Don\'t know" if you are unsure.')}</p>
    ${btn('bStart', 'primary big', L('決めたよ！ はじめる', "I've picked one — start!"), 'startNum')}
    ${btn('bBack', 'ghost', L('もどる', 'Back'), 'title')}</div>`;
}

function vThemePick() {
  setTitle(L('いろんなあてっこ', 'Guess the thing'));
  const cards = defs().map((d, di) => { const cnt = d.bigN || compiled(d.id).items.length, r = save.th[d.id], mine = (custom.t[d.id] || []).length;
    return `<button type="button" class="tcard" style="--h:${di * 47 % 360}" data-act="startTheme" data-id="${d.id}"><span class="ic" aria-hidden="true">${d.icon}</span>${esc(tname(d))}<small>${L(`${fmt(cnt)}こ`, `${fmt(cnt)} items`)}${mine ? L(`（おぼえた ${mine}）`, ` (+${mine} learned)`) : ''}${r && r.p ? ` · ${r.w}/${r.p}` : ''}</small></button>`; }).join('');
  return `<div class="card"><h2>${L('テーマをえらぶ', 'Choose a theme')}</h2><p class="note">${L('そのテーマの中のものを、こころに決めてね。コンピュータが「はい・たぶん・いいえ」で答えられる質問をするよ。', 'Think of one thing from the theme. The computer asks questions you can answer yes, probably, probably not, no or don\'t know.')}</p>
    <div class="themes">${cards}</div>${DATA_NOTE()}
    <label class="tog"><input type="checkbox" id="optPeek"${setup.peek ? ' checked' : ''}> <span>${L('コンピュータの考えをのぞく', "Peek at the computer's thinking")}</span></label>
    ${btn('bBack', 'ghost', L('もどる', 'Back'), 'title')}</div>`;
}

function roundTitle() {
  if (!G) return '';
  return G.kind === 'num' ? `${L('数字あてっこ', 'Number guess')} · ${G.key === 'cust' ? fmt(G.lo) + '〜' + fmt(G.hi) : NUM_LABEL[G.key]}` : tname(defAny(G.key));
}

function vPlay() {
  setTitle(roundTitle());
  const r = G.round, s = r.state();
  if (G.wait) return `<div class="stage">${mascot('think')}<div class="bubble" id="bubble" role="status">${G.any.tried.length ? L('うーん…。べつの図かんも見てみるね。', 'Hmm… let me check another book.') : L('なるほど！ 図かんをひらくね。', 'I see! Let me open a book.')}</div></div>`;
  if (s.phase === 'won') return '';
  if (s.phase === 'contra' || s.phase === 'giveup') return vStumped(s);
  const th = G.th, isN = G.kind === 'num';
  let bubble, answers, mood = 'think', meter = 0, peek = '';
  if (isN) {
    meter = Math.round(100 * (1 - Math.log(Math.max(1, s.left)) / Math.log(Math.max(2, r.size))));
    if (setup.peek || G.peek) peek = L(`のこり <b>${fmt(s.left)}</b>こ（${fmt(s.min)}〜${fmt(s.max)}）`, `<b>${fmt(s.left)}</b> left (${fmt(s.min)}–${fmt(s.max)})`);
  } else {
    meter = Math.round(100 * s.conf);
    if ((setup.peek || G.peek) && !th.any) { const top = r.top(r.w, 3); peek = top.map(t => `<span><b>${esc(iname(th.items[t.i]))}</b> ${Math.round(t.p * 100)}%</span>`).join(''); }
  }
  if (s.phase === 'guess') {
    mood = 'guess';
    const name = isN ? `<span class="big" id="guessName">${fmt(s.guess)}</span>` : `<span class="big" id="guessName" style="font-size:30px;font-family:var(--kb-font-body);font-weight:800">${esc(iname(th.items[s.guess]))}</span>`;
    bubble = `<span class="qn">${L('ひらめいた！', 'I think I know!')}</span>${L('それは…', 'Is it…')}${name}${L('ですか？', '?')}`;
    answers = `<div class="ans two">${btn('g-yes', 'ab y', `<span class="mk" aria-hidden="true">⭕</span>${L('そう！', "Yes, that's it!")}`, 'gYes')}${btn('g-no', 'ab n', `<span class="mk" aria-hidden="true">✖</span>${L('ちがう', 'No')}`, 'gNo')}</div>`;
  } else {
    const q = isN ? E.qText(s.q, EN ? 'en' : 'ja') : qtext(th, s.a);
    bubble = `<span class="qn">Q${total(G) + 1}</span>${esc(q)}`;
    answers = isN
      ? `<div class="ans three">${btn('a-y', 'ab y', `<span class="mk" aria-hidden="true">⭕</span>${CODE_LABEL.y}`, 'ans', ' data-c="y"')}${btn('a-n', 'ab n', `<span class="mk" aria-hidden="true">✖</span>${CODE_LABEL.n}`, 'ans', ' data-c="n"')}${btn('a-u', 'ab u', `<span class="mk" aria-hidden="true">？</span>${CODE_LABEL.u}`, 'ans', ' data-c="u" style="grid-column:span 2"')}</div>`
      : `<div class="ans five">${btn('a-y', 'ab y', `<span class="mk" aria-hidden="true">⭕</span>${CODE_LABEL.y}`, 'ans', ' data-c="y"')}${btn('a-n', 'ab n', `<span class="mk" aria-hidden="true">✖</span>${CODE_LABEL.n}`, 'ans', ' data-c="n"')}${btn('a-p', 'ab p', `<span class="mk" aria-hidden="true">△</span>${CODE_LABEL.p}`, 'ans', ' data-c="p"')}${btn('a-q', 'ab q', `<span class="mk" aria-hidden="true">▽</span>${CODE_LABEL.q}`, 'ans', ' data-c="q"')}${btn('a-u', 'ab u', `<span class="mk" aria-hidden="true">？</span>${CODE_LABEL.u}`, 'ans', ' data-c="u"')}</div>`;
  }
  const hist = histHtml();
  return `<div class="stage">${mascot(mood)}<div class="bubble" id="bubble" aria-live="polite">${bubble}</div></div>
    <div class="meter" role="img" aria-label="${L('ひらめきゲージ', 'Insight meter')} ${meter}%"><i id="meterFill" style="width:${Math.max(3, meter)}%"></i></div>
    <div class="peek" id="peek">${peek || '&nbsp;'}</div>${answers}
    <div class="foot">${btn('btnBack', 'ghost', `← ${L('ひとつ前にもどる', 'Undo last answer')}`, 'undo', r.hist ? (r.hist.length ? '' : ' disabled') : (r.log.length ? '' : ' disabled'))}</div>
    ${hist}`;
}

function histHtml() {
  const r = G.round, rows = [];
  if (G.kind === 'num') r.hist.forEach((h, i) => rows.push([i, h.t === 'q' ? E.qText(h.q, EN ? 'en' : 'ja') : L(`予想：${fmt(h.n)}`, `Guess: ${fmt(h.n)}`), h.t === 'q' ? (h.a === null ? 'u' : h.a ? 'y' : 'n') : (h.a ? 'y' : 'n'), h.t === 'g']));
  else r.log.forEach((e, i) => rows.push([i, e.t === 'q' ? qtext(G.th, e.a) : L(`予想：${iname(G.th.items[e.i])}`, `Guess: ${iname(G.th.items[e.i])}`), e.t === 'q' ? e.c : e.ok ? 'y' : 'n', e.t === 'g']));
  if (!rows.length) return '';
  const lab = (c, g) => (g ? (c === 'y' ? L('あたり', 'Right') : L('ちがった', 'Wrong')) : CODE_LABEL[c]);
  return `<details class="hist" id="hist"${openHist ? ' open' : ''}><summary>${L('これまでの質問', 'Questions so far')} (${rows.length})</summary><ol>${rows.map(([i, t, c, g]) => `<li><span class="q">${esc(t)}</span><span class="a ${c === 'y' ? 'y' : c === 'n' ? 'n' : ''}">${lab(c, g)}</span><button type="button" data-act="rewind" data-i="${i}" aria-label="${L('この質問からやりなおす', 'Redo from this question')}">${L('ここからやりなおす', 'Redo from here')}</button></li>`).join('')}</ol></details>`;
}

function vStumped(s) {
  const isN = G.kind === 'num';
  return `<div class="stage">${mascot('sad')}<div class="bubble" id="bubble">${isN ? L('あれ？ 当てはまる数がなくなっちゃった…。どこかの答えをまちがえたかな？', "Hmm? No number fits any more… Did I get an answer wrong?") : L('う〜ん、わからない！ こうさんです…。', "Hmm, I can't work it out. I give up…")}</div></div>
    <div class="menu">${btn('bReveal', 'primary big', isN ? L('答えの数を教える', 'Tell the number') : L('なにを考えていたか教える', 'Tell what it was'), 'reveal')}
    ${btn('btnBack', 'ghost', `← ${L('ひとつ前にもどる（答えをなおす）', 'Undo the last answer')}`, 'undo')}</div>
    ${histHtml()}`;
}

// ---- result of a round (computer won or was stumped)
function vResult() {
  const R = G.result; setTitle(R.won ? L('あてた！', 'Got it!') : L('まいった！', 'You win!'));
  const isN = G.kind === 'num', best = (isN ? save.num : save.th)[G.key];
  const pts = G.duo ? `<div class="kv"><span>${L('このラウンドの点（少ないほどあてやすい）', 'Round points (lower = easier to read)')}</span><b>${R.pts}</b></div>` : '';
  const name = R.won ? (isN ? fmt(R.answer) : esc(iname(G.th.items[R.answer]))) : '';
  let body;
  if (R.won) {
    const rank = isN ? E.numRank(R.count, G.round.par) : E.themeRank(R.count - (G.any ? 10 : G.th.big ? 6 : 0));
    body = `${mascot('happy')}<div class="what" id="resWhat">${L(`答えは「${name}」！`, `It was “${name}”!`)}</div><div class="num" id="resCount">${R.count}</div><div class="what">${L('問であてたよ！', R.count === 1 ? 'question' : 'questions')}</div>
      <div class="stars" aria-hidden="true">${'★'.repeat(rank + 1)}${'☆'.repeat(4 - rank)}</div><div class="what">${esc(E.RANK_TEXT[rank][EN ? 'en' : 'ja'])}</div>
      ${isN ? `<p class="note">${L(`ふつうの「半分に分ける」作戦だと ${G.round.par + 1}問くらい`, `Pure halving would take about ${G.round.par + 1}`)}</p>` : ''}`;
  } else {
    body = `${mascot('sad')}<div class="what" id="resWhat">${L('コンピュータの負け！ あなたのかち！', 'The computer is stumped — you win!')}</div>${R.msg ? `<p class="note">${R.msg}</p>` : ''}${R.learned ? `<p class="win">${L(`「${esc(R.learned)}」をおぼえたよ！ 次はあてるぞ。`, `Learned “${esc(R.learned)}”! I'll get it next time.`)}</p>` : ''}`;
  }
  const extra = R.mismatch ? `<details class="hist" open><summary>${L('答えがちがっていたかも', 'Answers that did not fit')} (${R.mismatch.length})</summary><ol>${R.mismatch.map(m => `<li><span class="q">${esc(m.q)}</span><span class="a">${esc(m.a)}</span><span class="note">${esc(m.hint)}</span></li>`).join('')}</ol></details>` : '';
  const kv = `<div class="kv"><span>${L('このモードの成績', 'This mode')}</span><b>${best ? L(`${best.w}勝 ${best.p - best.w}敗`, `${best.w} won, ${best.p - best.w} lost`) : '-'}</b></div>${best && best.b ? `<div class="kv"><span>${L('さいこうの記録', 'Best')}</span><b>${L(`${best.b}問`, `${best.b}`)}</b></div>` : ''}<div class="kv"><span>${L('全体', 'Overall')}</span><b>${tally().replace(/^[^：:]*[：:]\s*/, '')}</b></div>${pts}`;
  const btns = G.duo
    ? btn('bNext', 'primary big', duoNextLabel(), 'duoNext')
    : `${btn('bAgain', 'primary big', L('もういちど', 'Play again'), 'again')}${btn('bMenu', 'ghost', L('メニューへ', 'Menu'), 'title')}`;
  return `<div class="card res">${body}${extra}<div style="text-align:left;margin-top:8px">${kv}</div></div><div class="menu">${btns}</div>`;
}

// ---- record and learn
function vStats() {
  setTitle(L('せいせき', 'Record'));
  const rows = [];
  for (const k of E.NUM_KEYS) { const r = save.num[k]; if (r && r.p) rows.push([L('数字 ', 'Number ') + NUM_LABEL[k], r]); }
  for (const d of [ANY].concat(defs())) { const r = save.th[d.id]; if (r && r.p) rows.push([d.icon + ' ' + tname(d), r]); }
  const tb = rows.length ? `<table class="sc"><thead><tr><th>${L('モード', 'Mode')}</th><th>${L('あてた', 'Won')}</th><th>${L('負け', 'Lost')}</th><th>${L('最少', 'Best')}</th></tr></thead><tbody>${rows.map(([n, r]) => `<tr><td>${esc(n)}</td><td>${r.w}</td><td>${r.p - r.w}</td><td>${r.b || '-'}</td></tr>`).join('')}</tbody></table>` : `<p class="note">${L('まだ遊んでいません。', 'Nothing played yet.')}</p>`;
  const learned = defs().map(d => (custom.t[d.id] || []).map((c, i) => `<li><span class="q">${esc(d.icon)} ${esc(c.n)}</span><button type="button" data-act="forget" data-id="${d.id}" data-i="${i}">${L('わすれる', 'Forget')}</button></li>`).join('')).join('');
  const st = save.stats;
  return `<div class="card"><h2>${L('あてっこの成績', 'Overall record')}</h2>
    <div class="kv"><span>${L('コンピュータがあてた', 'Guessed by the computer')}</span><b id="stWins">${st.wins || 0}</b></div><div class="kv"><span>${L('あなたの勝ち（あてられなかった）', 'Stumped the computer')}</span><b id="stLoss">${st.losses || 0}</b></div>
    <div class="kv"><span>${L('遊んだ回数', 'Rounds played')}</span><b>${st.plays || 0}</b></div><div class="kv"><span>${L('おしえたもの', 'Things you taught')}</span><b>${st.learn || 0}</b></div><div class="kv"><span>${L('ふたりあそびを最後まで', 'Two-player matches')}</span><b>${st.duo || 0}</b></div></div>
    <div class="card"><h2>${L('モードごと', 'By mode')}</h2>${tb}</div>
    <div class="card"><h2>${L('おぼえたもの', 'Things I learned')}</h2>${learned ? `<div class="hist"><ol>${learned}</ol></div>` : `<p class="note">${L('コンピュータが当てられなかったとき、答えを教えるとここに入ります。この端末にだけ保存されます。', 'When the computer gives up, tell it the answer and it is saved here (on this device only).')}</p>`}</div>
    <div class="menu">${btn('bBack', 'ghost', L('もどる', 'Back'), 'title')}</div>`;
}

// ---- two players
function duoLabel(cfgKey) { return cfgKey.startsWith('th:') ? tname(defOf(cfgKey.slice(3))) : L('数字 ', 'Number ') + NUM_LABEL[cfgKey]; }
function vDuoSetup() {
  setTitle(L('ふたりであてっこ', 'Two players'));
  const modes = ['r100', 'r1k'].map(k => ['num:' + k, '🔢 ' + NUM_LABEL[k]]).concat(defs().map(d => ['th:' + d.id, d.icon + ' ' + tname(d)]));
  const cur = setup.duoMode.indexOf(':') < 0 ? (setup.duoMode.startsWith('r') ? 'num:' + setup.duoMode : setup.duoMode) : setup.duoMode;
  return `<div class="card"><h2>${L('スマホをまわして対決！', 'Pass the phone and compete')}</h2>
    <p class="note">${L('ふたりが交代で、こころに決めたものをコンピュータに当てさせます。コンピュータが多くの質問をしないと当てられなかった人（当てられなかったら大きなボーナス）が勝ち。', 'Take turns thinking of something for the computer to guess. Whoever makes the computer ask more questions wins (being stumped counts as a big penalty for the computer).')}</p>
    <label class="f" for="n0">${L('1人目の名前', 'Player 1')}</label><input id="n0" type="text" maxlength="12" value="${esc(setup.duoNames[0])}" placeholder="${L('1P', 'P1')}">
    <label class="f" for="n1">${L('2人目の名前', 'Player 2')}</label><input id="n1" type="text" maxlength="12" value="${esc(setup.duoNames[1])}" placeholder="${L('2P', 'P2')}">
    <label class="f">${L('なにを当てさせる？', 'What to guess?')}</label>
    <div class="seg">${modes.map(([k, n]) => `<button type="button" class="opt" data-act="duoMode" data-k="${k}" aria-pressed="${cur === k}">${esc(n)}</button>`).join('')}</div>
    <label class="f">${L('ひとり何回？', 'Rounds each')}</label>
    <div class="seg">${[1, 2, 3, 5].map(n => `<button type="button" class="opt" data-act="duoRounds" data-n="${n}" aria-pressed="${setup.duoRounds === n}">${L(`${n}回`, `${n}`)}</button>`).join('')}</div>
    ${btn('bStart', 'primary big', L('対決スタート', 'Start the match'), 'duoStart')}${btn('bBack', 'ghost', L('もどる', 'Back'), 'title')}</div>`;
}
const duoName = i => duo.names[i];
const duoNextLabel = () => (duo && duo.turn + 1 >= duo.rounds * 2 ? L('けっかを見る', 'See the result') : L('つぎの人へ', 'Next player'));
function vDuoPass() {
  setTitle(L('ふたりであてっこ', 'Two players'));
  const p = duo.turn % 2, rn = Math.floor(duo.turn / 2) + 1;
  return `<div class="card res">${mascot('think')}<div class="what" id="duoWho">${L(`${esc(duoName(p))}さんの番`, `${esc(duoName(p))}'s turn`)}</div><p class="note">${L(`ラウンド ${rn}/${duo.rounds}・お題：${esc(duoLabel(duo.cfg))}`, `Round ${rn}/${duo.rounds} · ${esc(duoLabel(duo.cfg))}`)}</p>
    <p>${L('スマホを持つのは、答える人だけ。ほかの人は画面を見ないでね。', 'Only the player answering should look at the screen.')}</p>
    <p class="note">${duo.pts[0].length + duo.pts[1].length ? L(`いまの点：${esc(duoName(0))} ${sum(duo.pts[0])} ー ${sum(duo.pts[1])} ${esc(duoName(1))}`, `Score: ${esc(duoName(0))} ${sum(duo.pts[0])} – ${sum(duo.pts[1])} ${esc(duoName(1))}`) : ''}</p>
    ${btn('bStart', 'primary big', L('こころに決めた！ はじめる', "I've picked one — start!"), 'duoGo')}</div>`;
}
const sum = a => a.reduce((x, y) => x + y, 0);
function vDuoEnd() {
  setTitle(L('ふたりであてっこ', 'Two players'));
  const a = sum(duo.pts[0]), b = sum(duo.pts[1]), w = a === b ? -1 : a > b ? 0 : 1;
  const row = i => `<tr><td>${esc(duoName(i))}${w === i ? ' 🏆' : ''}</td>${duo.pts[i].map(p => `<td>${p}</td>`).join('')}<td><b>${i ? b : a}</b></td></tr>`;
  const head = `<tr><th></th>${duo.pts[0].map((_, i) => `<th>${i + 1}</th>`).join('')}<th>${L('合計', 'Total')}</th></tr>`;
  return `<div class="card res">${mascot(w < 0 ? 'think' : 'happy')}<div class="what" id="duoRes">${w < 0 ? L('ひきわけ！', "It's a draw!") : L(`${esc(duoName(w))}さんの勝ち！`, `${esc(duoName(w))} wins!`)}</div>
    <p class="note">${L('点が大きいほど、コンピュータが苦労した（よみにくかった）ということ。', 'More points means the computer struggled more (you were harder to read).')}</p>
    <table class="sc"><thead>${head}</thead><tbody>${row(0)}${row(1)}</tbody></table></div>
    <div class="menu">${btn('bAgain', 'primary big', L('もういちど対決', 'Rematch'), 'duoAgain')}${btn('bMenu', 'ghost', L('メニューへ', 'Menu'), 'title')}</div>`;
}

// ================================================================ the "what was it?" screen (also used for numbers)
function showLearn() { scr = 'learn'; learnSel = -1; learnText = ''; render(); $('screen').scrollTop = 0; }
function vLearn() {
  const isN = G.kind === 'num';
  setTitle(L('なにを考えてた？', 'What was it?'));
  return isN
    ? `<div class="card"><div class="stage">${mascot('sad')}<div class="bubble">${L('まいった！ いくつを考えてたの？', 'I give up! Which number was it?')}</div></div>
        <label class="f" for="lnNum">${L(`答えの数（${fmt(G.lo)}〜${fmt(G.hi)}）`, `The number (${fmt(G.lo)}–${fmt(G.hi)})`)}</label><input id="lnNum" type="number" inputmode="numeric" min="${G.lo}" max="${G.hi}" placeholder="?">
        <p class="note bad" id="lnErr" hidden></p>${btn('bLearnGo', 'primary big', L('これだった！', 'That was it!'), 'learnNum')}${btn('bLearnSkip', 'ghost', L('教えない', "I won't tell"), 'learnSkip')}</div>`
    : `<div class="card"><div class="stage">${mascot('sad')}<div class="bubble">${L('まいった！ なにを考えてたの？ 下から選ぶか、新しく名前を入れて教えてね。', 'I give up! What was it? Pick it from the list, or type a new name to teach me.')}</div></div>
        <label class="f" for="lnText">${L('名前', 'Name')}</label><input id="lnText" type="search" maxlength="24" autocomplete="off" placeholder="${L('さがす・または新しい名前', 'Search or type a new name')}">
        <div class="list" id="lnList" role="listbox" aria-label="${L('このテーマのもの', 'Items in this theme')}"></div>
        <p class="note bad" id="lnErr" hidden></p>${btn('bLearnGo', 'primary big', L('これだった！', 'That was it!'), 'learnGo', ' disabled')}${btn('bLearnSkip', 'ghost', L('教えない', "I won't tell"), 'learnSkip')}</div>`;
}
function fillLearn() {
  const th = G.th, q = learnText.trim().toLowerCase(), list = $('lnList'); if (!list) return;
  const rows = th.items.map((it, i) => [it, i]).filter(([it]) => !q || it.ja.toLowerCase().includes(q) || it.en.toLowerCase().includes(q)).sort((a, b) => (th.big ? 0 : EN ? a[0].en.localeCompare(b[0].en) : a[0].ja.localeCompare(b[0].ja, 'ja'))).slice(0, 120);
  list.innerHTML = rows.map(([it, i]) => `<button type="button" role="option" data-act="pickItem" data-i="${i}" aria-pressed="${learnSel === i}">${esc(iname(it))}${it.custom ? `<span class="tagc">${L('おぼえた', 'learned')}</span>` : ''}</button>`).join('') || `<div class="note" style="padding:10px">${L('見つからないので、新しいものとして教えられるよ。', 'Not in the list — you can teach it as something new.')}</div>`;
  const go = $('bLearnGo'), exact = th.items.findIndex(it => it.ja.toLowerCase() === q || it.en.toLowerCase() === q);
  if (learnSel < 0 && exact >= 0 && q) learnSel = exact;
  go.disabled = !(learnSel >= 0 || q);
  go.innerHTML = learnSel >= 0 ? L('これだった！', 'That was it!') : q ? L(`新しく教える：「${esc(learnText.trim())}」`, `Teach me: “${esc(learnText.trim())}”`) : L('これだった！', 'That was it!');
}

// ================================================================ playing
function start(kind, cfg) {
  const rand = Math.random;
  if (kind === 'num') {
    G = { kind, key: cfg.key, lo: cfg.lo, hi: cfg.hi, hard: !!cfg.hard, round: new E.NumRound(cfg.lo, cfg.hi, { hard: cfg.hard, rand }) };
  } else if (cfg.key === 'any') G = { kind, key: 'any', any: { cat: anyRound(), tried: [] }, th: ANY, base: 0 }, G.round = G.any.cat;
  else { const th = compiled(cfg.key); G = { kind, key: cfg.key, th, round: new E.ThemeRound(th, { rand }) }; }
  Object.assign(G, { back: 0, idk: 0, wrongSeen: false, over: false, t0: Date.now(), duo: !!cfg.duo, result: null });
  learnSel = -1; openHist = false; scr = 'play'; render();
  emit('play_start', { mode: 'normal' }); persistRun();
}
// おまかせ：まず なかまを 聞き（cat）、合いそうな 図かんを ひらいて 当てる。だめなら つぎの 図かん（4さつまで）
const anyRound = () => new E.ThemeRound(ANY, { rand: Math.random, thr: 0.8, maxQ: 9, maxWrong: 9 });
const total = g => (g.base || 0) + g.round.count;
function anyOpen() {
  const me = G, id = G.any.tried.length < 4 ? E.anyNext(G.any.cat, G.any.tried) : null; if (!id) return false;
  G.wait = true; render();
  withTheme(id, () => { if (G !== me || G.over) return; me.base = total(me); me.any.tried.push(id); me.wait = false; me.th = compiled(id); me.round = new E.ThemeRound(me.th, me.th.big ? { rand: Math.random } : { rand: Math.random, maxQ: 20, maxWrong: 2 }); me.any.id = id; after(); }, () => { if (G === me) { me.any.tried.push(id); me.wait = false; if (!anyOpen()) after(); } });
  return true;
}
function startNum() {
  let lo, hi, key = setup.numKey;
  if (key === 'cust') {
    lo = Math.floor(Number($('cLo') ? $('cLo').value : setup.lo)); hi = Math.floor(Number($('cHi') ? $('cHi').value : setup.hi));
    const note = $('cNote'), bad = !(lo >= 1) || !(hi >= lo + 1) || hi > 1000000;
    if (bad) { if (note) { note.className = 'note bad'; note.textContent = L('1以上で、100万までの2つ以上の数のはんいにしてね。', 'Use a range of at least two numbers, from 1 up to 1,000,000.'); } return; }
    setup.lo = lo; setup.hi = hi;
  } else ({ lo, hi } = NUM_PRESETS[key]);
  setup.hard = $('optHard') ? $('optHard').checked : setup.hard; setup.peek = $('optPeek') ? $('optPeek').checked : setup.peek; saveSet();
  start('num', { key, lo, hi, hard: setup.hard });
}
function saveSet() { save.set.hard = setup.hard ? 1 : 0; save.set.peek = setup.peek ? 1 : 0; writeSave(); }

function answer(c) {
  if (!playing() || G.wait) return; const r = G.round, s = r.state(); if (s.phase !== 'ask') return;
  if (G.kind === 'num') { r.answer(c === 'y' ? true : c === 'n' ? false : null); } else r.answer(c);
  if (c === 'u') G.idk++; sfx(c === 'y' ? 'ok' : c === 'n' ? 'tap' : 'select');
  after();
}
function guessAnswer(ok) {
  if (!playing()) return; const r = G.round; if (r.state().phase !== 'guess') return;
  if (!ok) G.wrongSeen = true;
  r.guessResult(ok); sfx(ok ? 'win' : 'fail'); after();
}
function undo() { if (!playing() || G.wait) return; if (G.any && G.any.id && !G.round.log.length) { G.any.tried = []; G.any.id = ''; G.base = 0; G.th = ANY; G.round = G.any.cat; }
  if (G.round.back()) { G.back++; sfx('tap'); } after(); }
function after() {
  const s = G.round.state(); if (G.any && !G.wait && (G.any.id ? s.phase === 'giveup' : s.phase !== 'ask') && anyOpen()) return;
  persistRun();
  if (s.phase === 'won') { finish(true, {}); return; }
  render(); const f = $('screen'); if (f) f.scrollTop = 0;
}

// ---- finishing
function record(won, extra) {
  const r = G.round, rr = { kind: G.kind, key: G.key, won, count: total(G), par: G.kind === 'num' ? r.par : 0, back: G.back, idk: G.idk, learned: extra.learnedNew ? 1 : 0, recovered: G.wrongSeen };
  E.recordRound(save, rr); writeSave();
  const pts = won ? total(G) : total(G) + 10;
  G.over = true; clearRun();
  emit('play_end', { mode: 'normal', score: won ? Math.max(1, 30 - r.count) : 0, durationMs: Date.now() - G.t0, reason: won ? 'clear' : 'over', stats: { kind: G.kind, count: r.count } });
  return pts;
}
function finish(won, extra) {
  const r = G.round, pts = record(won, extra), R = { won, count: total(G), pts };
  if (won) {
    const s = r;
    if (G.kind === 'num') R.answer = s.hist[s.hist.length - 1].n;
    else {
      R.answer = s.log[s.log.length - 1].i; const it = G.th.items[R.answer];
      if (it.custom) { const c = custom.t[G.th.id][it.ci]; if (c) { E.learnItem(custom, G.th.id, c.n, r.learned()); writeCustom(); } }
    }
  } else Object.assign(R, extra);
  G.result = R;
  if (G.duo) duo.pts[duo.turn % 2].push(pts);
  scr = 'result'; render(); $('screen').scrollTop = 0;
  if (won) { burst(110); sfx('win'); } else sfx('coin');
  if (DEBUG) window.__lastResult = R;
}

// ---- reveal after being stumped
function reveal() { if (!playing()) return; showLearn(); }
function learnNum() {
  const v = Math.floor(Number($('lnNum').value)), err = $('lnErr');
  if (!(v >= G.lo && v <= G.hi)) { err.hidden = false; err.textContent = L(`${fmt(G.lo)}〜${fmt(G.hi)}の数を入れてね。`, `Enter a number from ${fmt(G.lo)} to ${fmt(G.hi)}.`); return; }
  const r = G.round, bad = r.mismatches(v), mm = bad.map(i => { const h = r.hist[i]; return { q: E.qText(h.q, EN ? 'en' : 'ja'), a: h.a ? CODE_LABEL.y : CODE_LABEL.n, hint: L(`${fmt(v)}なら「${E.evalQ(h.q, v) ? 'はい' : 'いいえ'}」`, `For ${fmt(v)} it is “${E.evalQ(h.q, v) ? 'yes' : 'no'}”`) }; });
  const rej = r.hist.find(h => h.t === 'g' && h.n === v && !h.a);
  const msg = rej ? L(`さっきの予想「${fmt(v)}」に「ちがう」と答えていたよ。`, `You said “no” to my guess of ${fmt(v)}.`) : mm.length ? L(`${mm.length}つの答えが、${fmt(v)}とくいちがっていたみたい。`, `${mm.length} of the answers do not fit ${fmt(v)}.`) : L('答えはぜんぶ合っていたのに、見つけられなかった…くやしい！', 'Every answer fit, yet I missed it. Annoying!');
  scr = 'play'; finish(false, { msg, mismatch: mm.length ? mm : null });
}
function learnItemGo() {
  const th = G.th, name = learnText.trim(), r = G.round; let sel = learnSel, learnedName = null, learnedNew = false, msg = '', mismatch = null;
  if (sel >= 0) {
    const it = th.items[sel], bad = r.mismatches(sel);
    if (it.custom) { const c = custom.t[G.th.id][it.ci]; if (c) { E.learnItem(custom, G.th.id, c.n, r.learned()); writeCustom(); } msg = L('おぼえていたものに、こたえをつけたしたよ。', 'I added more details to the thing I already knew.'); }
    else if (bad.length) { mismatch = bad.map(m => ({ q: qtext(th, m.a), a: CODE_LABEL[m.c], hint: L(`ふつうは「${m.v >= 0.99 ? 'はい' : 'いいえ'}」`, `Normally “${m.v >= 0.99 ? 'yes' : 'no'}”`) })); msg = L(`「${iname(it)}」は私の知っている答えとちがう答えが${bad.length}つあったよ。`, `${bad.length} of the answers differ from what I know about “${iname(it)}”.`); }
    else msg = L(`「${iname(it)}」の特ちょうと合っていたのに、決めきれなかった…。`, `The answers fit “${iname(it)}”, but I could not settle on it.`);
    learnedName = it.custom ? iname(it) : null;
  } else if (name) {
    const res = E.learnItem(custom, G.th.id, name, r.learned()); writeCustom();
    learnedName = name; learnedNew = !!(res && res.added); msg = L('はじめて知ったもの！ いまの答えから、特ちょうを覚えたよ。', 'Something new! I learned its features from your answers.');
  }
  scr = 'play'; finish(false, { msg: msg ? esc(msg) : '', learned: learnedName, learnedNew, mismatch });
}

// ---- two-player
function duoStart() {
  const n0 = ($('n0').value || '').trim() || L('1P', 'P1'), n1 = ($('n1').value || '').trim() || L('2P', 'P2');
  setup.duoNames = [$('n0').value, $('n1').value];
  duo = { names: [n0, n1], rounds: setup.duoRounds, turn: 0, cfg: setup.duoMode, pts: [[], []] }; scr = 'duoPass'; render();
}
function duoGo() {
  const c = duo.cfg;
  if (c.startsWith('th:')) withTheme(c.slice(3), () => start('th', { key: c.slice(3), duo: true }));
  else start('num', Object.assign({ key: c, duo: true, hard: false }, NUM_PRESETS[c]));
}
// ---- a round in progress survives leaving the page
function persistRun() {
  if (!playing() || G.duo) return;
  const r = G.round, o = { v: 1, kind: G.kind, key: G.key, back: G.back, idk: G.idk, t: Date.now() };
  if (G.kind === 'num') Object.assign(o, { lo: G.lo, hi: G.hi, hard: G.hard, hist: r.hist.map(h => (h.t === 'q' ? { t: 'q', q: h.q, a: h.a } : { t: 'g', n: h.n, a: h.a })) });
  else if (G.any) { o.log = G.any.cat.log; o.any = { tried: G.any.tried, id: G.any.id || '', log: G.any.id ? r.log : [], base: G.base || 0 }; }
  else o.log = r.log;
  store.set(RUN_KEY, JSON.stringify(o));
}
function clearRun() { store.del(RUN_KEY); }
function readRun() {
  try {
    const o = JSON.parse(store.get(RUN_KEY) || 'null'); if (!o || o.v !== 1) return null;
    if (o.kind === 'num' && (!(o.lo >= 1) || !(o.hi > o.lo) || o.hi > 1000000)) return null;
    if (o.kind === 'th' && !defAny(o.key)) return null; if (o.any && o.any.id && !defOf(o.any.id)) return null;
    if (o.kind !== 'num' && o.kind !== 'th') return null;
    const n = o.kind === 'num' ? (o.hist || []).length : (o.log || []).length; if (!n) return null; o.n = n; return o;
  } catch (e) { return null; }
}
const runLabel = o => (o.kind === 'num' ? L('数字あてっこ', 'Number guess') + ' · ' + (o.key === 'cust' ? fmt(o.lo) + '〜' + fmt(o.hi) : NUM_LABEL[o.key]) : tname(defAny(o.key))) + ' · ' + L(`${o.n}こ答えた`, `${o.n} answered`);
function resume() {
  const o = readRun(); if (!o) return;
  if (o.kind === 'num') G = { kind: 'num', key: o.key, lo: o.lo, hi: o.hi, hard: !!o.hard, round: new E.NumRound(o.lo, o.hi, { hard: o.hard, rand: Math.random }).restore(o.hist) };
  else if (o.key === 'any') { const cat = anyRound().restore(o.log), a = o.any || {}; G = { kind: 'th', key: 'any', any: { cat, tried: a.tried || [], id: a.id || '' }, th: ANY, base: 0, round: cat }; if (a.id) { G.th = compiled(a.id); G.base = a.base | 0; G.round = new E.ThemeRound(G.th, G.th.big ? { rand: Math.random } : { rand: Math.random, maxQ: 20, maxWrong: 2 }).restore(a.log); } }
  else { const th = compiled(o.key); G = { kind: 'th', key: o.key, th, round: new E.ThemeRound(th, { rand: Math.random }).restore(o.log) }; }
  Object.assign(G, { back: o.back | 0, idk: o.idk | 0, wrongSeen: false, over: false, t0: Date.now(), duo: false, result: null });
  scr = 'play'; emit('play_start', { mode: 'normal', resumed: true }); after();
}

// ================================================================ how to play / menu / events
function showHowto(first) {
  const ov = $('ov');
  ov.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${L('あそびかた', 'How to play')}"><h2>${L('あそびかた', 'How to play')}</h2>${mascot('think')}
    <ol>
      <li>${L('<b>こころに決める：</b>数や、ものを1つ思いうかべます（ゲームには入力しません）。', '<b>Think:</b> pick a number or a thing in your head (do not type it in).')}</li>
      <li>${L('<b>答える：</b>コンピュータが質問します。「はい」「いいえ」。ものあてでは「たぶんそう」「たぶんちがう」「わからない」も使えます。まちがえても大丈夫、コンピュータは多少のまちがいに強いよ。', '<b>Answer:</b> the computer asks questions. Yes or no; in thing mode you can also say probably, probably not or don\'t know. A wrong answer is not fatal — the computer copes with a few mistakes.')}</li>
      <li>${L('<b>当てる：</b>答えがしぼれたら「それは○○？」と聞きます。「そう！」で終わり。当たった問題の数がきろくになります。', '<b>Guess:</b> when it is sure it asks “Is it …?”. Say yes to finish. The number of questions it needed is your result.')}</li>
      <li>${L('<b>もどる：</b>まちがえたら「ひとつ前にもどる」。一覧からも好きなところまで戻れます。', '<b>Undo:</b> use “Undo last answer”, or jump back to any earlier question from the list.')}</li>
      <li>${L('<b>当てられなかったら：</b>答えを教えてね。ものあてなら、新しいものをおぼえて次から当てられるよ（この端末にだけ保存）。', '<b>If it gives up:</b> tell it the answer. In thing mode it learns new things for next time (saved on this device only).')}</li>
      <li>${L('<b>ふたりであてっこ：</b>スマホをまわして、コンピュータを困らせた人の勝ち。', '<b>Two players:</b> pass the phone; whoever makes the computer work harder wins.')}</li>
      <li>${L('<b>ぎゃくあてっこ：</b>こんどはコンピュータがものを決めます。20問までの質問で当ててね。パソコンの Chrome なら、AIに自由な文で質問もできます。', '<b>Your turn to guess:</b> the computer picks a thing and you have 20 questions. In Chrome on a computer you can also type any question for the AI.')}</li>
    </ol>${btn('bHowOk', 'primary big', first ? L('はじめる', "Let's go") : L('とじる', 'Close'), 'howClose')}</div>`;
  ov.hidden = false; const b = $('bHowOk'); if (b) b.focus();
}
function closeHowto() { $('ov').hidden = true; $('ov').innerHTML = ''; store.set(HOWTO_KEY, '1'); if (!save.tut) { save.tut = 1; writeSave(); } }

let pm = null;
function openMenu() {
  if (!UI) { go('title'); return; }
  if (pm && pm.isOpen) return;
  const extra = [{ label: L('あそびかた', 'How to play'), icon: 'help', onClick: () => { pm.close(); showHowto(false); } }, { label: L('せいせき・おぼえたもの', 'Record & learned'), icon: 'star', onClick: () => { pm.close(); go('stats'); } }];
  if (scr !== 'title') extra.push({ label: L('タイトルへ（今のゲームはやめる）', 'Title (quit this game)'), icon: 'menu', onClick: () => { pm.close(); quitToTitle(); } });
  pm = UI.pauseMenu({ title: L('メニュー', 'Menu'), home: '../', extra, onResume: () => { const g = KG(); if (g) g.menuClosed(); }, onOpen: () => { const g = KG(); if (g) g.menuOpened(); persistRun(); } });
  pm.open();
}
function quitToTitle() {
  if (playing()) { emit('play_end', { mode: 'normal', score: 0, durationMs: Date.now() - G.t0, reason: 'quit' }); if (!G.duo) persistRun(); G.over = true; }
  if (flipping()) { emit('play_end', { mode: 'normal', score: 0, durationMs: Date.now() - F.t0, reason: 'quit' }); F.R.over = true; }
  if (duo && scr !== 'duoEnd') duo = null; go('title');
}

// ---------- ぎゃくあてっこ（flip.js） ----------
const FL = window.AkinFlip, FLANG = EN ? 'en' : 'ja';
const FANS = { y: L('はい', 'Yes'), n: L('いいえ', 'No'), p: L('場合による', 'It depends'), u: L('うまく答えられない', 'Hard to say') };
const KW = window.KoboWords, FLIP_OK = d => !d.bigN || ['pokemon', 'characters', 'anime', 'instruments', 'people', 'world', 'nature', 'dishes', 'games', 'movies'].includes(d.id);
const needWords = () => { if (KW && !EN && !KW.ready()) KW.load('../common/').then(ok => { if (ok && scr === 'flip') fillFlip(); }); };
const DATA_NOTE = () => `<p class="note" style="font-size:12px">${L('図かんのデータ：Wikidata（CC0）。ことばのAI：chiVe（Works Applications、', 'Book data: Wikidata (CC0). Word model: chiVe (Works Applications, ')}<a href="../common/kotoba-LICENSE.txt">Apache License 2.0</a>${L('）を小さくして使用。打った文は端末の外へ送りません。', '), reduced. What you type never leaves your device.')}</p>`;
const NET = window.KoboNetAI, netOn = () => !!(NET && NET.on());
// 端末の 中の AI（common/devai.js）。両方 オンなら ネットを 先に、だめなら 端末の 中
const DEV = window.KoboDevAI, devOn = () => !!(DEV && DEV.on()), anyAI = () => netOn() || devOn();
const askAI = async b => (netOn() ? await NET.ask(b) : null) || (devOn() ? await DEV.ask(b) : null);
// AI に わたす「わかっていること」：この お題の 「はい」の 質問（名前の 字の ことは のぞく）
const factsOf = (th, it) => th.attrs.map((a, i) => (!a.name && it.v[i] >= 0.99 ? qtext(th, i).replace(/[？?]$/, '') : '')).filter(Boolean).slice(0, 10).join('・').slice(0, 380);
// ネットの AI が オフの とき、分からない 質問に 出す ボタン
const netAsk = () => (NET && !anyAI() ? `<div class="card netask" style="margin-top:10px"><p><b>${L('どんな質問にも答えられるようにする？', 'Want answers to any question?')}</b></p><p class="note" style="font-size:12px;text-align:left">${NET.NOTE[EN ? 'en' : 'ja']}</p>${btn('netGo', 'primary', L('ネットのAIを使う', 'Use the online AI'), 'netGo')}</div>` : '');
const flipAI = () => !!(window.KoboAI && KoboAI.wanted() && KoboAI.ready(FLANG));
function vFlipPick() {
  setTitle(L('ぎゃくあてっこ', 'Your turn to guess'));
  return `<div class="card"><h2>${L('テーマをえらぶ', 'Choose a theme')}</h2><p class="note">${L('コンピュータが、テーマの中のものを1つ、こころに決めるよ。20問までの質問で当ててね。', 'The computer secretly picks one thing from the theme. Find it within 20 questions.')}</p>
    ${btn('fAny', 'primary big col', `${L('おまかせ', 'Surprise me')}<small>${L('テーマもコンピュータがえらぶ', 'The computer picks the theme too')}</small>`, 'flipStart', ' data-id="any"')}
    <div class="themes" style="margin-top:10px">${defs().filter(d => FLIP_OK(d)).map((d, di) => `<button type="button" class="tcard" style="--h:${di * 47 % 360}" data-act="flipStart" data-id="${d.id}"><span class="ic" aria-hidden="true">${d.icon}</span>${esc(tname(d))}<small>${d.bigN ? L('有名な250この中から', 'one of 250 well-known') : L(`${d.items.length}この中から`, `one of ${d.items.length}`)}</small></button>`).join('')}</div>
    <div id="netBox"></div><div id="devBox"></div><div id="aiBox"></div>
    <div class="kv"><span>${L('あなたの成績', 'Your record')}</span><b>${L(`${save.stats.fw || 0}勝 ${(save.stats.fp || 0) - (save.stats.fw || 0)}敗`, `${save.stats.fw || 0} won, ${(save.stats.fp || 0) - (save.stats.fw || 0)} lost`)}</b></div>
    ${DATA_NOTE()}
    ${btn('bBack', 'ghost', L('もどる', 'Back'), 'title')}</div>`;
}
function flipStart(key, any) {
  if (key === 'any') { const L2 = defs().filter(d => FLIP_OK(d) && !(F && F.key === d.id)), d = L2[Math.floor(Math.random() * L2.length)]; withTheme(d.id, () => flipStart(d.id, true), () => flipStart('animals', true)); return; }
  if (!bigReady(key)) { withTheme(key, () => flipStart(key, any)); return; }
  needWords(); if (devOn()) DEV.warm();
  if (window.KoboAI && KoboAI.wanted()) KoboAI.prepare(FLANG);
  const th = E.compileTheme(defOf(key), [], EN ? 'en' : 'ja'), last = F && F.key === key ? F.R.ix : -1;
  F = { key, th, R: FL.newRound(th, Math.random, last), cards: [], q: '', mode: 'ask', any: !!any, say: any ? L(`「${tname(defOf(key))}」の中から決めたよ！ なんでも聞いてね。`, `I picked something from “${tname(defOf(key))}”! Ask me anything.`) : L('決めたよ！ なんでも聞いてね。', 'I have picked one! Ask me anything.'), busy: false, t0: Date.now() }; G = null;
  F.cards = FL.cards(th, F.R, Math.random, 6); emit('play_start', { mode: 'normal' }); sfx('ok'); go('flip');
}
const flipLog = () => F.R.log.map(l => `<li><span class="q">${esc(l.t === 'q' ? qtext(F.th, l.a) : l.t === 'f' ? l.text : L('それは「' + iname(F.th.items[l.i]) + '」？', 'Is it “' + iname(F.th.items[l.i]) + '”?'))}</span><span class="a ${l.t === 'g' ? 'n' : l.c}">${esc(l.t === 'g' ? L('ちがう', 'Wrong') : FANS[l.c])}</span></li>`).reverse().join('');
function vFlip() {
  setTitle(L('ぎゃくあてっこ', 'Your turn to guess') + ' · ' + tname(defOf(F.key))); const n = FL.left(F.R), g = F.mode === 'guess' || F.R.last;
  return `<div class="stage">${mascot(F.busy ? 'think' : 'happy')}<div class="bubble" id="fSay" role="status"><span class="qn">${F.R.last ? L('さいごの予想！', 'Last guess!') : L(`のこり ${n}問`, `${n} question${n === 1 ? '' : 's'} left`)}</span>${esc(F.say)}</div></div>
    <div class="row">${btn('fmAsk', g ? 'ghost' : 'primary', L('質問する', 'Ask'), 'flipMode', ` data-m="ask" aria-pressed="${!g}"${F.R.last || F.busy ? ' disabled' : ''}`)}${btn('fmGuess', g ? 'primary' : 'ghost', L('当てる', 'Guess'), 'flipMode', ` data-m="guess" aria-pressed="${g}"${F.busy ? ' disabled' : ''}`)}</div>
    <label class="f" for="fText">${g ? L('名前でさがす', 'Search by name') : L('自由に質問を打つか、カードをえらぶ', 'Type any question, or pick a card')}</label>
    <div class="askrow"><input type="search" id="fText" maxlength="60" autocomplete="off" value="${esc(F.q)}" placeholder="${g ? '' : L('例：空を飛べますか？ 名前は3文字？', 'e.g. can it fly?')}"${F.busy ? ' disabled' : ''}>${g ? '' : btn('fSend', 'primary', L('聞く', 'Ask'), 'flipSend', F.busy ? ' disabled' : '')}</div>${!g && F.ask ? netAsk() : ''}
    <div class="list" id="fList"></div>
    <details class="hist" id="fHist" open><summary>${L('聞いたこと', 'What you asked')} (${F.R.log.length})</summary><ol>${flipLog()}</ol></details>
    <div class="foot">${btn('bGive', 'ghost', L('こうさんする', 'Give up'), 'flipGive')}</div>`;
}
function fillFlip() {
  const el = $('fList'); if (!el || !F) return; const t = F.q.trim(), low = t.toLowerCase();
  if (F.busy) { el.innerHTML = `<p class="note" style="padding:8px 12px">${L('考え中…', 'Thinking...')}</p>`; return; }
  if (F.mode === 'guess' || F.R.last) {
    const no = new Set(F.R.log.filter(l => l.t === 'g').map(l => l.i));
    el.innerHTML = F.th.items.map((it, i) => ({ it, i })).filter(x => !no.has(x.i) && (!low || (x.it.ja + ' ' + x.it.en).toLowerCase().includes(low))).map(x => `<button type="button" data-act="flipGuess" data-i="${x.i}">${esc(iname(x.it))}</button>`).join('') || `<p class="note" style="padding:8px 12px">${L('見つかりません', 'Nothing found')}</p>`; return;
  }
  const asked = new Set(F.R.log.filter(l => l.t === 'q').map(l => l.a)), hit = t ? FL.near(F.th.attrs, t, FLANG, KW, 5).map(x => x.i).filter(i => !asked.has(i)) : F.cards;
  el.innerHTML = (t && flipAI() ? `<button type="button" id="fAI" data-act="flipFree" style="font-weight:800">${esc(L('AIに聞く：', 'Ask the AI: ') + t)}</button>` : '') + hit.map(i => `<button type="button" data-act="flipAsk" data-i="${i}">${esc(qtext(F.th, i))}</button>`).join('') +
    (t ? (hit.length || flipAI() ? '' : `<p class="note" style="padding:8px 12px">${L('「聞く」をおすと、答えられるかためせるよ', 'Press Ask to see if I can answer')}</p>`) : `<button type="button" id="fMore" data-act="flipMore" style="justify-content:center;color:var(--kb-accent-text)">${L('ほかのカード', 'Other cards')}</button>`);
}
const flipNext = () => { F.q = ''; F.cards = FL.cards(F.th, F.R, Math.random, 6); if (F.R.over) flipEnd(); else render(); };
// 自由な 質問：名前の ことは 計算で、ほかは 意味の 近い データで 答える。わからない ときは 正直に 言い、質問の 数は へらさない
async function flipSend() {
  const t = F.q.trim(), me = F; if (t.length < 2 || F.busy || F.R.over || F.R.last || F.mode === 'guess') return;
  if (KW && !EN && !KW.ready()) { F.busy = true; F.say = L('ことばの本をひらいています…', 'Getting ready…'); render(); await KW.load('../common/'); if (F !== me || scr !== 'flip') return; F.busy = false; }
  const u = FL.understand(F.th, F.R, t, FLANG, KW), q = i => qtext(F.th, i).replace(/（[^）]*）|\s*\([^)]*\)/g, '');
  if (u.item != null) return flipGuess(u.item);
  if (u.via === 'name') { FL.free(F.R, t, u.c); F.say = FANS[u.c] + (u.c === 'y' ? L('！', '!') : L('。', '.')); sfx(u.c === 'y' ? 'ok' : 'tap'); return flipNext(); }
  if (u.a != null) {
    if (anyAI() && u.s < 0.93 && await flipNet(t)) return; if (F !== me || scr !== 'flip') return;
    if (F.R.log.some(l => l.t === 'q' && l.a === u.a)) { F.say = L(`それは、さっきの「${q(u.a)}」と同じことだよ。`, `That is the same as “${q(u.a)}”.`); render(); return; }
    const c = FL.ask(F.th, F.R, u.a), yn = u.not ? { y: 'n', n: 'y' }[c] || c : c; F.say = FANS[yn] + (yn === 'y' ? L('！', '!') : L('。', '.')) + L(`（「${q(u.a)}」なら${u.not ? '「' + FANS[c] + '」' : 'ね'}）`, ` (I took it as “${q(u.a)}”${u.not ? ': ' + FANS[c] : ''})`); sfx(yn === 'y' ? 'ok' : 'tap'); return flipNext();
  }
  if (anyAI() && await flipNet(t)) return; if (F !== me || scr !== 'flip') return;
  if (flipAI()) return flipFree();
  F.ask = true; F.say = u.near.length ? L('ごめん、その聞き方だと自信がないな。下の質問のどれかかな？（質問の数はへっていないよ）', 'Sorry, I am not sure what you mean. Is it one of these? (Not counted.)') : L('ごめん、それはわからない！ べつの聞き方をしてみてね。（質問の数はへっていないよ）', 'Sorry, I do not know that one! Try asking another way. (Not counted.)'); sfx('error'); render();
}
// ネットの AI に 聞く。答えられたら true（つながらない・わからない ときは 端末の 中の しくみに まかせる）
async function flipNet(t) {
  const me = F, it = F.th.items[F.R.ix]; F.busy = true; F.say = L('うーん…', 'Hmm...'); render();
  const r = await askAI({ lang: FLANG, theme: tname(defOf(F.key)), q: t, items: [{ n: iname(it), f: factsOf(F.th, it) }] }); if (F !== me || scr !== 'flip') return true; F.busy = false; const c = r && { y: 'y', n: 'n', s: 'p' }[r[0]];
  if (!c) { if (!r) toastNet(); return false; } FL.free(F.R, t, c); F.say = FANS[c] + (c === 'y' ? L('！', '!') : L('。', '.')); sfx(c === 'y' ? 'ok' : 'tap'); flipNext(); return true;
}
const toastNet = () => { const el = $('fSay') || $('mSay'); if (el) el.dataset.off = '1'; };
function flipAsk(i) { F.ask = false; const c = FL.ask(F.th, F.R, i); if (!c) return; F.say = FANS[c] + (c === 'y' ? L('！', '!') : L('。', '.')); sfx(c === 'y' ? 'ok' : 'tap'); flipNext(); }
async function flipFree() {
  const t = F.q.trim(), me = F; if (t.length < 2 || F.busy || !flipAI()) return;
  const near = FL.find(F.th, t, FLANG, 1)[0]; if (near && near.s > 0.93 && !F.R.log.some(l => l.t === 'q' && l.a === near.i)) return flipAsk(near.i);   // 同じ 質問が カードに あれば、たしかな データで 答える
  F.busy = true; F.say = L('うーん…', 'Hmm...'); render();
  const pr = FL.promptFor(F.th, F.R, t, FLANG), c = FL.parse(await KoboAI.ask({ lang: FLANG, system: pr.system, user: pr.user, schema: pr.schema, ms: 20000 }));
  if (F !== me || F.R.over || scr !== 'flip') return; F.busy = false;
  if (!c || c === 'u') { F.say = L('ごめん、うまく答えられない。はい・いいえで答えられる聞き方にしてね（質問の数はへりません）。', 'Sorry, I cannot answer that well. Try a yes/no question (it was not counted).'); sfx('error'); render(); return; }
  FL.free(F.R, t, c); F.say = FANS[c] + (c === 'y' ? L('！', '!') : L('。', '.')); sfx(c === 'y' ? 'ok' : 'tap'); flipNext();
}
function flipGuess(i) { const ok = FL.guess(F.R, i); if (!ok) { F.say = L('「' + iname(F.th.items[i]) + '」じゃないよ。', 'It is not “' + iname(F.th.items[i]) + '”.'); sfx('error'); if (!F.R.last) F.mode = 'ask'; } flipNext(); }
function flipEnd() {
  FL.record(save, F.R); writeSave(); emit('play_end', { mode: 'normal', score: F.R.won ? 1 : 0, durationMs: Date.now() - F.t0, reason: 'clear' });
  sfx(F.R.won ? 'win' : 'fail'); if (F.R.won) burst(60); go('flipEnd');
}
function vFlipEnd() {
  const R = F.R, rank = E.themeRank(R.count); setTitle(R.won ? L('正解！', 'Correct!') : L('ざんねん', 'Not this time'));
  return `<div class="card res">${mascot(R.won ? 'sad' : 'happy')}<div class="what" id="resWhat">${esc(L(`答えは「${iname(F.th.items[R.ix])}」`, `It was “${iname(F.th.items[R.ix])}”`))}${R.won ? L('。正解！', '. Correct!') : ''}</div>
    ${R.won ? `<div class="num" id="resCount">${R.count}</div><div class="what">${L('問で当てたよ！', R.count === 1 ? 'question' : 'questions')}</div><div class="stars" aria-hidden="true">${'★'.repeat(rank + 1)}${'☆'.repeat(4 - rank)}</div>` : ''}
    <details class="hist" open style="text-align:left"><summary>${L('聞いたこと', 'What you asked')} (${R.log.length})</summary><ol>${flipLog()}</ol></details></div>
    <div class="menu">${btn('bAgain', 'primary big', L('もういちど', 'Play again'), 'flipStart', ` data-id="${F.any ? 'any' : F.key}"`)}${btn('bFPick', 'ghost', L('テーマをかえる', 'Other themes'), 'flipPick')}${btn('bMenu', 'ghost', L('メニューへ', 'Menu'), 'title')}</div>`;
}

// ---------- いっぺんにあてっこ（multi.js） ----------
const MU = window.AkinMulti, GR = window.AkinGreats, FACE = ['#e0664b', '#3f8fd0', '#3aa06a', '#b06ad0', '#d99a1e'];
let M = null; const mset = { n: 3, q: 3, who: 'me', th: 'people' };
const gname = g => (EN ? g.en : g.ja);
const face = i => `<span class="mface" style="--c:${FACE[i % 5]}" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="14" fill="#ffe3c4"/><path d="${['M5 21q1-17 15-17t15 17q-6-9-15-9T5 21z', 'M6 19q0-14 14-14t14 14q-4-3-6-7-8 4-22 7z', 'M4 25q-1-21 16-21t16 21q-3-3-4-10-12 1-24 0-1 7-4 10z', 'M7 17Q9 4 20 4t13 13L20 13z', 'M5 23q0-19 15-19t15 19l-4-8-6 2-5-4-6 4-5-2z'][i % 5]}" fill="${['#4a332a', '#6b4a2a', '#2c2c38', '#8a5a2c', '#3b2a4a'][i % 5]}"/><circle cx="15" cy="23" r="1.8" fill="#26303a"/><circle cx="25" cy="23" r="1.8" fill="#26303a"/><path d="M17 28.5q3 2.4 6 0" fill="none" stroke="#26303a" stroke-width="1.6" stroke-linecap="round"/></svg></span>`;
const seg = (k, cur, list) => `<div class="seg">${list.map(([v, t, s]) => `<button type="button" class="opt" data-act="mSet" data-k="${k}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</button>`).join('')}</div>`;
const CROWD_TH = ['people', 'characters', 'pokemon', 'animals', 'foods', 'instruments', 'world', 'anime'];
function vMulti() {
  setTitle(L('いっぺんにあてっこ', 'All at once')); const me = mset.who === 'me', b = save.stats;
  return `<div class="card"><h2>${L('だれが当てる？', 'Who guesses?')}</h2>${seg('who', mset.who, [['me', L('あなたが当てる', 'You guess'), L('みんなは偉人を思いうかべる', 'They each think of a great person')], ['cpu', L('コンピュータが当てる', 'The computer guesses'), L('友だちや家族と、べつべつに思いうかべる', 'You and your friends each think of one')]])}
    <label class="f">${L('いっぺんに当てる人数', 'How many at once')}</label>${seg('n', mset.n, [2, 3, 4, 5].map(n => [n, L(`${n}人`, `${n}`)]))}
    ${me ? `<label class="f">${L('質問できる回数', 'Questions allowed')}</label>${seg('q', mset.q, [[1, L('1回', '1'), L('名人', 'Master')], [2, L('2回', '2'), L('むずかしい', 'Hard')], [3, L('3回', '3'), L('ふつう', 'Normal')], [5, L('5回', '5'), L('かんたん', 'Easy')]])}` : `<label class="f">${L('なにを思いうかべる？', 'Think of what?')}</label>${seg('th', mset.th, CROWD_TH.map(defOf).filter(Boolean).map(d => [d.id, d.icon + ' ' + tname(d)]))}`}
    <p class="note" id="mNote">${me ? L(`${mset.n}人が、それぞれべつの偉人（ぜんぶで${GR.length}人）を思いうかべます。1回の質問に、みんなが同時に答えます。「何をした人？」のように、はい・いいえでなくても聞けるよ。「何をした人？」は1回だけ。`, `${mset.n} players each think of a different great person (out of ${GR.length}). Everyone answers each question at the same time, and it need not be yes/no. “What did you do?” works only once.`) : L(`${mset.n}人が同じテーマで1つずつ思いうかべて、画面の質問にいっぺんに答えます。質問は20回まで。`, `${mset.n} players each think of one thing from the theme and answer every question together. 20 questions at most.`)}</p>
    ${me ? '<div id="netBox"></div><div id="devBox"></div>' : ''}${btn('bStart', 'primary big', L('はじめる', 'Start'), me ? 'mStart' : 'cStart')}${btn('bBack', 'ghost', L('もどる', 'Back'), 'title')}
    ${b.mp ? `<div class="kv"><span>${L('全員を当てた回数', 'Everyone named')}</span><b>${b.mw || 0} / ${b.mp}</b></div>` : ''}</div>`;
}
const mCols = extra => `<div class="mgrid n${M.n}">${M.secret.map((s, i) => `<div class="mman" style="--c:${FACE[i % 5]}">${face(i)}<b>${'ABCDE'[i]}</b>${extra(i, s)}</div>`).join('')}</div>`;
const mLog = i => M.m.log.map(r => `<p><small>${esc(EN ? r.q.en : r.q.ja)}</small>${esc(r.a[i])}</p>`).join('');
function vMAsk() {
  setTitle(L('いっぺんにあてっこ', 'All at once')); const n = MU.left(M.m), used = new Set(M.m.log.map(r => r.q.ja));
  return `<div class="stage">${mascot('happy')}<div class="bubble" id="mSay" role="status"><span class="qn">${L(`のこり ${n}回`, `${n} left`)}</span>${esc(M.say)}</div></div>${mCols(i => mLog(i) || `<p class="wait">${L('…（思いうかべ中）', '… (thinking)')}</p>`)}
    <label class="f" for="mText">${L('みんなに聞く（自由に打ってOK）', 'Ask everyone (type anything)')}</label><div class="askrow"><input type="search" id="mText" maxlength="60" autocomplete="off" value="${esc(M.q)}" placeholder="${L('例：何時代の人？', 'e.g. where are you from?')}">${btn('mSendB', 'primary', L('聞く', 'Ask'), 'mSend')}</div>
    ${M.ask ? netAsk() : ''}<div class="chips">${MU.OPEN.map(o => `<button type="button" data-act="mOpen" data-k="${o.id}"${used.has(o.ja) ? ' disabled' : ''}>${esc(EN ? o.en : o.ja)}</button>`).join('')}</div><div class="list" id="mList" hidden></div>
    <div class="foot">${btn('mGo', 'ghost', L('もう当てる！', 'Guess now!'), 'mToGuess', M.m.log.length ? '' : ' disabled')}</div>`;
}
function fillMulti() {
  const el = $('mList'); if (!el) return; const t = M.q.trim();
  if (scr === 'mAsk') { const h = t ? FL.near(MU.YN.map(q => ({ q: { ja: q[0], en: q[1] } })), t, FLANG, KW, 4) : []; el.hidden = !h.length; el.innerHTML = h.map(x => `<button type="button" data-act="mYN" data-i="${x.i}">${esc(MU.YN[x.i][EN ? 1 : 0])}</button>`).join(''); return; }
  const low = t.toLowerCase(), used = new Set(M.m.guess.filter((x, i) => i !== M.at)); el.innerHTML = GR.map((g, i) => ({ g, i })).filter(x => !used.has(x.i) && (!low || (x.g.ja + ' ' + x.g.en + ' ' + x.g.d.ja).toLowerCase().includes(low))).map(x => `<button type="button" data-act="mPick" data-i="${x.i}" aria-pressed="${M.m.guess[M.at] === x.i}">${esc(gname(x.g))}</button>`).join('') || `<p class="note" style="padding:8px 12px">${L('見つかりません', 'Nothing found')}</p>`;
}
function vMGuess() {
  setTitle(L('だれかな？', 'Who are they?')); const all = M.m.guess.every(x => x >= 0);
  return `<p class="note">${L('人をえらんで、名前をさがしてね', 'Tap a person, then find the name')}</p><div class="mgrid n${M.n}">${M.secret.map((s, i) => `<button type="button" class="mman" style="--c:${FACE[i % 5]}" data-act="mWho" data-i="${i}" aria-pressed="${M.at === i}">${face(i)}<b>${'ABCDE'[i]}</b>${mLog(i)}<em>${M.m.guess[i] >= 0 ? esc(gname(GR[M.m.guess[i]])) : '？'}</em></button>`).join('')}</div>
    <label class="f" for="mText">${L(`${'ABCDE'[M.at]}さんはだれ？`, `Who is ${'ABCDE'[M.at]}?`)}</label><input type="search" id="mText" maxlength="40" autocomplete="off" value="${esc(M.q)}" placeholder="${L('名前でさがす', 'Search by name')}"><div class="list" id="mList"></div>
    ${btn('mFixB', 'primary big', L('これで答える！', 'Final answer!'), 'mFix', all ? '' : ' disabled')}`;
}
function vMEnd() {
  const ok = M.m.right; setTitle(L('答えあわせ', 'The answers'));
  return `<div class="card res">${mascot(ok === M.n ? 'happy' : ok ? 'guess' : 'sad')}<div class="num" id="mRight">${ok} / ${M.n}</div><div class="what">${ok === M.n ? L('全員せいかい！ すごい！', 'Everyone! Amazing!') : ok ? L('おしい！', 'So close!') : L('ざんねん！', 'Not this time!')}</div></div>
    ${mCols((i, s) => `<em class="${M.m.guess[i] === s ? 'ok' : 'ng'}">${M.m.guess[i] === s ? '⭕ ' : '✖ '}${esc(gname(GR[s]))}</em><p>${esc(EN ? 'I ' + GR[s].d.en + '.' : GR[s].d.ja + '。')}</p>${M.m.guess[i] === s ? '' : `<p><small>${L('あなたの答え', 'Your answer')}</small>${esc(gname(GR[M.m.guess[i]]))}</p>`}`)}
    <div class="menu">${btn('bAgain', 'primary big', L('もういちど', 'Play again'), 'mStart')}${btn('bFPick', 'ghost', L('人数や回数をかえる', 'Change the rules'), 'multi')}${btn('bMenu', 'ghost', L('メニューへ', 'Menu'), 'title')}</div>`;
}
function mAsked(r) { if (!r) return; M.q = ''; M.say = EN ? r.q.en : r.q.ja; sfx('ok'); if (!MU.left(M.m)) { M.at = 0; go('mGuess'); fillMulti(); } else { render(); fillMulti(); } }
async function multiSend() {
  if (scr !== 'mAsk' || M.busy) return; const t = M.q.trim(), me = M; if (t.length < 2) return; if (KW && !EN && !KW.ready()) { M.say = L('ことばの本をひらいています…', 'Getting ready…'); render(); await KW.load('../common/'); if (M !== me || scr !== 'mAsk') return; }
  const r = MU.read(t, (a, x) => FL.near(a, x, FLANG, KW, 3));
  if (r && r.open) { if (r.open === 'deed' && M.m.log.some(x => x.q.ja === '何をした人？')) { M.say = L('「何をした人？」は1回だけだよ。', 'You can ask that only once.'); render(); return; } return mAsked(MU.askOpen(GR, M.m, r.open, EN)); }
  if (r && !(anyAI() && r.s < 0.9)) return mAsked(MU.askYN(GR, M.m, r.yn, EN));
  if (anyAI()) {
    M.busy = true; M.say = L('みんな考えています…', 'Everyone is thinking...'); render(); const a = await askAI({ lang: FLANG, theme: L('歴史上の人物', 'a great person of the past'), q: t, items: M.secret.map(i => ({ n: gname(GR[i]), f: EN ? GR[i].d.en : GR[i].d.ja })) });
    if (M !== me || scr !== 'mAsk') return; M.busy = false; if (a && a.some(c => c !== 'u')) return mAsked(MU.askFree(M.m, t, a, EN));
  }
  if (r) return mAsked(MU.askYN(GR, M.m, r.yn, EN)); M.ask = true; M.say = L('ごめん、その質問には答えられない！ 言いかたをかえてみてね。（回数はへっていないよ）', 'Sorry, we cannot answer that! Try other words. (Not counted.)'); sfx('error'); render(); fillMulti();
}
// B：コンピュータが みんなの 心を いっぺんに 当てる
const CROWD_Q = 20;
function crowdNext() {
  const a = M.count < CROWD_Q ? MU.plan(M.rs, M.asked, Math.random) : null; M.codes = Array(M.n).fill('');
  if (a == null) { M.at = 0; M.res = Array(M.n).fill(null); M.no = M.rs.map(() => new Set()); go('crowdEnd'); return; } M.a = a; go('crowd');
}
function vCrowd() {
  setTitle(L('みんなの心をあてる', 'Reading everyone')); const C = [['y', '⭕', L('はい', 'Yes')], ['n', '✖', L('いいえ', 'No')], ['u', '？', L('わからない', 'Not sure')]];
  return `<div class="stage">${mascot('think')}<div class="bubble" id="bubble" aria-live="polite"><span class="qn">Q${M.count + 1} / ${CROWD_Q}</span>${esc(qtext(M.th, M.a))}</div></div>
    ${M.rs.map((r, i) => `<div class="crow" style="--c:${FACE[i % 5]}">${face(i)}<b>${'ABCDE'[i]}</b>${C.map(([c, k, t]) => `<button type="button" class="ab ${c}" data-act="cAns" data-i="${i}" data-c="${c}" aria-pressed="${M.codes[i] === c}" aria-label="${'ABCDE'[i]}: ${t}"><span class="mk" aria-hidden="true">${k}</span>${c === 'u' ? '' : t}</button>`).join('')}</div>`).join('')}
    ${btn('cGo', 'primary big', L('つぎの質問へ', 'Next question'), 'cNext', M.codes.every(Boolean) ? '' : ' disabled')}`;
}
function vCrowdEnd() {
  setTitle(L('みんなの心をあてる', 'Reading everyone')); const i = M.at;
  if (i >= M.n) { const ok = M.res.filter(Boolean).length; return `<div class="card res">${mascot(ok === M.n ? 'happy' : 'sad')}<div class="num" id="mRight">${ok} / ${M.n}</div><div class="what">${L(`${M.count}回の質問で、${ok}人の心を当てたよ！`, `Read ${ok} of ${M.n} with ${M.count} questions!`)}</div></div><div class="mgrid n${M.n}">${M.rs.map((r, k) => `<div class="mman" style="--c:${FACE[k % 5]}">${face(k)}<b>${'ABCDE'[k]}</b><em class="${M.res[k] ? 'ok' : 'ng'}">${M.res[k] ? '⭕ ' + esc(M.res[k]) : '✖'}</em></div>`).join('')}</div><div class="menu">${btn('bAgain', 'primary big', L('もういちど', 'Play again'), 'cStart')}${btn('bFPick', 'ghost', L('人数やテーマをかえる', 'Change the rules'), 'multi')}${btn('bMenu', 'ghost', L('メニューへ', 'Menu'), 'title')}</div>`; }
  const b = MU.bestOf(M.rs[i], M.no[i]); M.pick = b ? b.i : -1;
  return `<div class="stage">${mascot('guess')}<div class="bubble" id="bubble"><span class="qn">${L(`${'ABCDE'[i]}さんが思いうかべたのは…`, `${'ABCDE'[i]} is thinking of…`)}</span><span class="big" id="guessName" style="font-size:28px;font-family:var(--kb-font-body);font-weight:800">${b ? esc(iname(M.th.items[b.i])) : '？'}</span></div></div><div class="ans two">${btn('g-yes', 'ab y', `<span class="mk" aria-hidden="true">⭕</span>${L('そう！', 'Yes!')}`, 'cOk')}${btn('g-no', 'ab n', `<span class="mk" aria-hidden="true">✖</span>${L('ちがう', 'No')}`, 'cNo')}</div>`;
}
function crowdDone() { M.at++; if (M.at >= M.n) { const ok = M.res.filter(Boolean).length; save.stats.cp = (save.stats.cp || 0) + 1; writeSave(); emit('play_end', { mode: 'normal', score: ok, durationMs: Date.now() - M.t0, reason: 'clear' }); sfx(ok ? 'win' : 'fail'); if (ok === M.n) burst(100); M.over = true; } render(); }
function multiAct(name, el) {
  switch (name) {
    case 'multi': needWords(); M = null; go('multi'); break;
    case 'mSet': { const k = el.dataset.k, v = el.dataset.v; mset[k] = k === 'n' || k === 'q' ? +v : v; sfx('tap'); render(); break; }
    case 'mStart': { G = null; F = null; const m = MU.newMatch(GR, mset.n, mset.q, Math.random); M = { kind: 'me', n: m.n, m, secret: m.secret, q: '', at: 0, say: L('みんな決めたよ！ さあ、なにを聞く？', 'We have all picked one! What will you ask?'), t0: Date.now() }; needWords(); emit('play_start', { mode: 'normal' }); sfx('select'); go('mAsk'); break; }
    case 'mOpen': if (el.dataset.k) mAsked(MU.askOpen(GR, M.m, el.dataset.k, EN)); break;
    case 'mYN': mAsked(MU.askYN(GR, M.m, +el.dataset.i, EN)); break;
    case 'mSend': multiSend(); break;
    case 'mToGuess': M.at = 0; M.q = ''; sfx('select'); go('mGuess'); fillMulti(); break;
    case 'mWho': M.at = +el.dataset.i; M.q = ''; sfx('tap'); render(); fillMulti(); break;
    case 'mPick': { M.m.guess[M.at] = +el.dataset.i; M.q = ''; sfx('ok'); const nx = M.m.guess.findIndex(x => x < 0); if (nx >= 0) M.at = nx; render(); fillMulti(); break; }
    case 'mFix': { if (!M.m.guess.every(x => x >= 0)) break; const ok = MU.finish(M.m); save.stats.mp = (save.stats.mp || 0) + 1; if (ok === M.n) save.stats.mw = (save.stats.mw || 0) + 1; writeSave(); M.over = true; emit('play_end', { mode: 'normal', score: ok, durationMs: Date.now() - M.t0, reason: 'clear' }); sfx(ok ? 'win' : 'fail'); if (ok === M.n) burst(110); go('mEnd'); break; }
    case 'cStart': { const id = mset.th; withTheme(id, () => { G = null; F = null; const th = E.compileTheme(defOf(id), [], EN ? 'en' : 'ja'); M = { kind: 'cpu', n: mset.n, th, rs: Array.from({ length: mset.n }, () => new E.ThemeRound(th, { rand: Math.random })), asked: new Set(), count: 0, t0: Date.now() }; emit('play_start', { mode: 'normal' }); sfx('select'); crowdNext(); }, () => { const n = $('mNote'); if (n) { n.className = 'note bad'; n.textContent = L('読みこめませんでした。つながる所で もういちど', 'Could not load. Try again online'); } }); break; }
    case 'cAns': M.codes[+el.dataset.i] = el.dataset.c; sfx('tap'); render(); break;
    case 'cNext': if (!M.codes.every(Boolean)) break; MU.tell(M.rs, M.a, M.codes); M.asked.add(M.a); M.count++; crowdNext(); break;
    case 'cOk': M.res[M.at] = iname(M.th.items[M.pick]); sfx('ok'); crowdDone(); break;
    case 'cNo': M.no[M.at].add(M.pick); sfx('error'); if (M.no[M.at].size >= 2 || !MU.bestOf(M.rs[M.at], M.no[M.at])) crowdDone(); else render(); break;
  }
}

// ---------- clicks
function act(name, el) {
  switch (name) {
    case 'title': quitToTitle(); break;
    case 'numSetup': go('numSetup'); break;
    case 'themePick': go('themePick'); break;
    case 'flipPick': go('flipPick'); break;
    case 'flipStart': flipStart(el.dataset.id); break;
    case 'flipMode': F.mode = el.dataset.m; F.q = ''; sfx('tap'); render(); break;
    case 'flipMore': F.cards = FL.cards(F.th, F.R, Math.random, 6); sfx('tap'); fillFlip(); break;
    case 'flipAsk': flipAsk(+el.dataset.i); break;
    case 'flipFree': flipFree(); break;
    case 'flipSend': flipSend(); break;
    case 'netGo': NET.set(true); sfx('ok'); if (scr === 'flip') { F.ask = false; render(); flipSend(); } else if (scr === 'mAsk') { M.ask = false; render(); multiSend(); } break;
    case 'multi': case 'mSet': case 'mStart': case 'mOpen': case 'mYN': case 'mSend': case 'mToGuess': case 'mWho': case 'mPick': case 'mFix': case 'cStart': case 'cAns': case 'cNext': case 'cOk': case 'cNo': multiAct(name, el); break;
    case 'flipGuess': flipGuess(+el.dataset.i); break;
    case 'flipGive': F.R.over = true; flipEnd(); break;
    case 'duoSetup': go('duoSetup'); break;
    case 'stats': go('stats'); break;
    case 'howto': showHowto(false); break;
    case 'howClose': closeHowto(); break;
    case 'resume': { const o = readRun(); const id = o && o.kind === 'th' ? (o.key === 'any' ? o.any && o.any.id : o.key) : ''; if (id) withTheme(id, resume); else resume(); break; }
    case 'numKey': setup.numKey = el.dataset.k; setup.hard = $('optHard') ? $('optHard').checked : setup.hard; setup.peek = $('optPeek') ? $('optPeek').checked : setup.peek; render(); break;
    case 'startNum': startNum(); break;
    case 'startTheme': setup.peek = $('optPeek') ? $('optPeek').checked : setup.peek; saveSet(); withTheme(el.dataset.id, () => start('th', { key: el.dataset.id })); break;
    case 'ans': answer(el.dataset.c); break;
    case 'gYes': guessAnswer(true); break;
    case 'gNo': guessAnswer(false); break;
    case 'undo': undo(); break;
    case 'startAny': withTheme('animals', () => start('th', { key: 'any' })); break;
    case 'rewind': { if (G.wait) break; openHist = true; const i = +el.dataset.i; if (G.kind === 'num') G.round.rewind(i); else G.round.rewind(i); G.back++; after(); break; }
    case 'reveal': reveal(); break;
    case 'learnNum': learnNum(); break;
    case 'learnGo': learnItemGo(); break;
    case 'learnSkip': scr = 'play'; finish(false, { msg: '' }); break;
    case 'pickItem': { learnSel = +el.dataset.i; learnText = iname(G.th.items[learnSel]); $('lnText').value = learnText; fillLearn(); break; }
    case 'again': if (G.kind === 'num') start('num', { key: G.key, lo: G.lo, hi: G.hi, hard: G.hard }); else start('th', { key: G.key }); break;
    case 'forget': { const list = custom.t[el.dataset.id]; if (list) { list.splice(+el.dataset.i, 1); writeCustom(); render(); } break; }
    case 'duoMode': setup.duoMode = el.dataset.k.replace(/^num:/, ''); setup.duoNames = [$('n0').value, $('n1').value]; render(); break;
    case 'duoRounds': setup.duoRounds = +el.dataset.n; setup.duoNames = [$('n0').value, $('n1').value]; render(); break;
    case 'duoStart': duoStart(); break;
    case 'duoGo': duoGo(); break;
    case 'duoNext': {
      if (duo.turn + 1 >= duo.rounds * 2) { duo.turn++; save.stats.duo = (save.stats.duo || 0) + 1; writeSave(); scr = 'duoEnd'; render(); burst(60); } else { duo.turn++; scr = 'duoPass'; render(); }
      break;
    }
    case 'duoAgain': duo.turn = 0; duo.pts = [[], []]; scr = 'duoPass'; render(); break;
  }
}
const onClick = e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const hd = e.target.closest('details'); if (hd && hd.id === 'hist') openHist = true;
  act(el.dataset.act, el);
};
$('screen').addEventListener('click', onClick); $('ov').addEventListener('click', onClick);
$('screen').addEventListener('input', e => {
  if (e.target.id === 'fText') { F.q = e.target.value; fillFlip(); }
  else if (e.target.id === 'mText') { M.q = e.target.value; fillMulti(); }
  else if (e.target.id === 'lnText') { learnText = e.target.value; learnSel = -1; fillLearn(); }
  else if (e.target.id === 'cLo' || e.target.id === 'cHi') { const lo = Math.floor(Number($('cLo').value)), hi = Math.floor(Number($('cHi').value)); const n = $('cNote'); if (isFinite(lo)) setup.lo = lo; if (isFinite(hi)) setup.hi = hi; if (lo >= 1 && hi > lo && hi <= 1000000) { n.className = 'note'; n.textContent = L(`${fmt(hi - lo + 1)}この中から当てます。`, `The computer will search among ${fmt(hi - lo + 1)} numbers.`); } else { n.className = 'note bad'; n.textContent = L('1以上で、100万までの2つ以上の数のはんいにしてね。', 'Use a range of at least two numbers, from 1 up to 1,000,000.'); } }
});
$('screen').addEventListener('toggle', e => { if (e.target.id === 'hist') openHist = e.target.open; }, true);
$('screen').addEventListener('change', e => { if (e.target.id === 'optPeek') { setup.peek = e.target.checked; saveSet(); } else if (e.target.id === 'optHard') { setup.hard = e.target.checked; saveSet(); } });
document.addEventListener('keydown', e => {
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (e.key === 'Enter' && e.target.id === 'lnNum') learnNum(); else if (e.key === 'Enter' && !e.isComposing && e.target.id === 'fText') flipSend(); else if (e.key === 'Enter' && !e.isComposing && e.target.id === 'mText') multiSend(); return; }
  if (!$('ov').hidden) { if (e.key === 'Escape' || e.key === 'Enter') closeHowto(); return; }
  if (scr !== 'play' || !playing()) return;
  const s = G.round.state(), k = e.key.toLowerCase();
  if (k === 'backspace' || k === 'z') { undo(); e.preventDefault(); return; }
  if (s.phase === 'ask') { const m = { y: 'y', '1': 'y', n: 'n', '2': 'n', p: 'p', q: 'q', u: 'u', '?': 'u' }[k]; if (m && (G.kind === 'th' || m === 'y' || m === 'n' || m === 'u')) answer(m); }
  else if (s.phase === 'guess') { if (k === 'y' || k === '1' || k === 'enter') guessAnswer(true); else if (k === 'n' || k === '2') guessAnswer(false); }
});
$('menuBtn').addEventListener('click', openMenu);
$('sndBtn').addEventListener('click', () => { if (!AU) return; AU.toggleMute(); if (!AU.muted) sfx('ok'); });
if (AU && AU.onChange) AU.onChange(renderSound);
window.addEventListener('pagehide', persistRun);
document.addEventListener('visibilitychange', () => { if (document.hidden) persistRun(); });
window.addEventListener('storage', e => { if (e.key === SAVE_KEY && !playing() && !flipping()) { save = readSave(); if (scr === 'title' || scr === 'stats') render(); } });
if (window.KoboGame) KoboGame.register({ id: GAME, pause() {}, resume() {}, save() { persistRun(); }, isIdle: () => !playing() && !flipping() && !(M && !M.over), dispose() { cancelAnimationFrame(fxRaf); } });
{ const b = $('homeLink'); b.setAttribute('aria-label', L('ゲーム一覧へ戻る', 'Back to games')); $('menuBtn').setAttribute('aria-label', L('メニュー', 'Menu')); }

// ---------- boot ----------
let booted = false;
renderSound(); render();
if (store.get(HOWTO_KEY) == null && !save.tut) showHowto(true);
booted = true;

// ---------- test hooks (?debug) ----------
if (DEBUG) {
  const cur = () => {
    if (!G) return null; const s = G.round.state();
    return { phase: s.phase, count: G.round.count, key: G.key, kind: G.kind, q: s.q || null, a: s.a == null ? null : s.a, guess: s.guess == null ? null : s.guess, left: s.left == null ? null : s.left, text: ($('bubble') || {}).textContent || '' };
  };
  const api = { ready: () => booted, state: () => ({ scr, cur: cur(), over: G ? G.over : null, result: G && G.result ? { won: G.result.won, count: G.result.count } : null, duo: duo ? { turn: duo.turn, pts: duo.pts } : null, save: JSON.parse(JSON.stringify(save)) }) };
  window.__kb = Object.assign(window.__kb || {}, api);
  window.__akin = {
    E, api, get G() { return G; }, get save() { return save; }, get custom() { return custom; }, get duo() { return duo; }, get flip() { return F; }, get multi() { return M; }, total: () => (G ? total(G) : 0), cur, go, start, setSave(o) { save = E.normalizeSave(o); writeSave(); render(); },
    resetCustom() { custom = E.readCustom(null); writeCustom(); }, closeHowto,
    thumbScene() {
      store.set(HOWTO_KEY, '1'); $('ov').hidden = true; document.body.classList.add('thumb');
      setup.peek = true; start('th', { key: 'animals' }); const th = G.th, ix = id => th.attrs.findIndex(a => a.id === id);
      for (const [id, c] of [['mammal', 'y'], ['legs4', 'y'], ['big', 'y'], ['africa', 'y']]) { const r = G.round; if (r.pend && r.pend.kind === 'q') { r.log.push({ t: 'q', a: ix(id), c }); r.plan(); } }
      render(); clearRun(); return true;
    },
  };
}
})();
