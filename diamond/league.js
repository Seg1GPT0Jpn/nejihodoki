// ダイヤモンドデイズ：架空リーグ「ひまリーグ」の6チームと選手（ぜんぶオリジナル。じっさいの球団・選手とは関係ありません）。
// seed で毎回おなじ顔ぶれになる（node でもブラウザでも動く）。
(function (root) {
  'use strict';
  const TEAMS = [
    { id: 'sun', name: { ja: 'ひまわりサンバーズ', en: 'Sunflower Sunbirds' }, short: { ja: 'ひまわり', en: 'Sunbirds' }, abbr: 'SUN', col: '#f2b01e', col2: '#6b3a00', r: 56 },
    { id: 'wind', name: { ja: 'みどりヶ丘ウィンドミルズ', en: 'Greenhill Windmills' }, short: { ja: 'ウィンドミルズ', en: 'Windmills' }, abbr: 'WND', col: '#3bb273', col2: '#0b3d24', r: 54 },
    { id: 'sail', name: { ja: 'しおかぜセイルズ', en: 'Saltbreeze Sails' }, short: { ja: 'セイルズ', en: 'Sails' }, abbr: 'SAL', col: '#2f8fe0', col2: '#0a2a52', r: 52 },
    { id: 'gem', name: { ja: 'こうざんジュエルズ', en: 'Minehill Jewels' }, short: { ja: 'ジュエルズ', en: 'Jewels' }, abbr: 'JWL', col: '#b05cd6', col2: '#341046', r: 50 },
    { id: 'sprout', name: { ja: 'もりのスプラウツ', en: 'Forest Sprouts' }, short: { ja: 'スプラウツ', en: 'Sprouts' }, abbr: 'SPR', col: '#d9534f', col2: '#4a0f0e', r: 48 },
    { id: 'fox', name: { ja: 'ゆきぐにフォクシーズ', en: 'Snowland Foxes' }, short: { ja: 'フォクシーズ', en: 'Foxes' }, abbr: 'FOX', col: '#e8eef4', col2: '#35506b', r: 46 },
    { id: 'tide', name: { ja: 'みなとタイズ', en: 'Harbor Tides' }, short: { ja: 'タイズ', en: 'Tides' }, abbr: 'TID', col: '#19b5c4', col2: '#063c44', r: 53 },
    { id: 'peak', name: { ja: 'たかねピークス', en: 'Highpeak Peaks' }, short: { ja: 'ピークス', en: 'Peaks' }, abbr: 'PEK', col: '#b08d57', col2: '#3b2a12', r: 51 },
    { id: 'comet', name: { ja: 'ほしぞらコメッツ', en: 'Starfield Comets' }, short: { ja: 'コメッツ', en: 'Comets' }, abbr: 'CMT', col: '#6c5ce7', col2: '#1d1650', r: 49 },
    { id: 'lotus', name: { ja: 'はすいけロータス', en: 'Lotus Pond Blooms' }, short: { ja: 'ロータス', en: 'Blooms' }, abbr: 'LTS', col: '#e84393', col2: '#4d0b2a', r: 47 },
    { id: 'iron', name: { ja: 'てつおかアイアンズ', en: 'Ironhill Irons' }, short: { ja: 'アイアンズ', en: 'Irons' }, abbr: 'IRN', col: '#95a5a6', col2: '#2d3436', r: 45 },
    { id: 'mint', name: { ja: 'そよかぜミンツ', en: 'Breezy Mints' }, short: { ja: 'ミンツ', en: 'Mints' }, abbr: 'MNT', col: '#55efc4', col2: '#0c4a3a', r: 44 },
  ];
  const SUR = [['青山', 'Aoyama'], ['石川', 'Ishikawa'], ['上野', 'Ueno'], ['大森', 'Omori'], ['小田', 'Oda'], ['河合', 'Kawai'], ['木下', 'Kinoshita'], ['久保田', 'Kubota'], ['小松', 'Komatsu'], ['榊原', 'Sakakibara'], ['島田', 'Shimada'], ['須藤', 'Sudo'], ['関口', 'Sekiguchi'], ['高梨', 'Takanashi'], ['千葉', 'Chiba'], ['辻', 'Tsuji'], ['寺内', 'Terauchi'], ['富永', 'Tominaga'], ['中谷', 'Nakatani'], ['西村', 'Nishimura'], ['野口', 'Noguchi'], ['橋本', 'Hashimoto'], ['平野', 'Hirano'], ['福田', 'Fukuda'], ['堀', 'Hori'], ['前田', 'Maeda'], ['水野', 'Mizuno'], ['宮崎', 'Miyazaki'], ['森川', 'Morikawa'], ['八木', 'Yagi'], ['山添', 'Yamazoe'], ['吉岡', 'Yoshioka'], ['若林', 'Wakabayashi'], ['浅野', 'Asano'], ['今井', 'Imai'], ['江口', 'Eguchi'], ['岡本', 'Okamoto'], ['梶', 'Kaji'], ['菊地', 'Kikuchi'], ['黒田', 'Kuroda'], ['坂井', 'Sakai'], ['柴崎', 'Shibasaki'], ['杉山', 'Sugiyama'], ['田代', 'Tashiro'], ['内藤', 'Naito'], ['長瀬', 'Nagase'], ['原田', 'Harada'], ['日高', 'Hidaka'], ['松井', 'Matsui'], ['村上', 'Murakami']];
  const GIV = [['海斗', 'Kaito'], ['蓮', 'Ren'], ['陽向', 'Hinata'], ['颯', 'Sou'], ['大和', 'Yamato'], ['健太', 'Kenta'], ['翔', 'Sho'], ['隼人', 'Hayato'], ['悠真', 'Yuma'], ['湊', 'Minato'], ['拓海', 'Takumi'], ['涼', 'Ryo'], ['誠', 'Makoto'], ['光', 'Hikaru'], ['優', 'Yu'], ['凛', 'Rin'], ['朔', 'Saku'], ['岳', 'Gaku'], ['駿', 'Shun'], ['楓', 'Kaede'], ['慎', 'Shin'], ['匠', 'Takumi'], ['琉', 'Ryu'], ['律', 'Ritsu'], ['奏', 'Kanade'], ['剛', 'Go'], ['瑛太', 'Eita'], ['智', 'Satoru'], ['零', 'Rei'], ['修', 'Osamu']];
  const HPOS = ['C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF', 'DH'];
  const ARCH = { // [con, pow, spd, arm, fld] のかたより
    slugger: [-3, 16, -10, 2, -6], contact: [14, -8, 4, 0, 2], speed: [4, -12, 18, 2, 6], glove: [-6, -6, 4, 8, 16], balanced: [3, 3, 2, 3, 3], power2: [-8, 20, -14, 4, -4],
  };
  const POSARCH = { C: ['glove', 'balanced'], '1B': ['slugger', 'power2', 'contact'], '2B': ['contact', 'speed', 'glove'], '3B': ['slugger', 'balanced', 'glove'], SS: ['glove', 'speed', 'contact'], LF: ['slugger', 'contact', 'balanced'], CF: ['speed', 'glove', 'contact'], RF: ['slugger', 'balanced', 'contact'], DH: ['power2', 'slugger', 'contact'] };
  function mk(seed) { let s = seed | 0; return function () { let t = (s = (s + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  function name(r) { const s = SUR[(r() * SUR.length) | 0], g = GIV[(r() * GIV.length) | 0]; return { ja: s[0] + ' ' + g[0], en: g[1] + ' ' + s[1] }; }
  function hitter(r, pos, base, id) {
    const a = ARCH[POSARCH[pos][(r() * POSARCH[pos].length) | 0]], j = () => (r() - 0.5) * 16;
    const h = { id, name: name(r), pos, hand: r() < 0.28 ? 'L' : (r() < 0.12 ? 'S' : 'R'), con: cl(Math.round(base + a[0] + j()), 20, 98), pow: cl(Math.round(base + a[1] + j()), 15, 98), spd: cl(Math.round(base + a[2] + j()), 20, 98), arm: cl(Math.round(base + a[3] + j()), 20, 98), fld: cl(Math.round(base + a[4] + j()), 20, 98), traj: 1 };
    h.traj = h.pow >= 78 ? 4 : h.pow >= 62 ? 3 : h.pow >= 45 ? 2 : 1;
    return h;
  }
  function pitcher(r, role, base, id) {
    const sp = role === 'SP', cl2 = role === 'CL';
    const spd = cl(Math.round((sp ? 138 : 143) + (base - 50) * 0.55 + (r() - 0.5) * 12 + (cl2 ? 5 : 0)), 124, 164);
    const p = { id, name: name(r), role, hand: r() < 0.3 ? 'L' : 'R', spd, ctl: cl(Math.round(base + 4 + (r() - 0.5) * 24), 25, 98), sta: sp ? cl(Math.round(base + 14 + (r() - 0.5) * 22), 45, 98) : cl(Math.round(base - 14 + (r() - 0.5) * 16), 18, 55), fld: 50, arm: 55, pitches: [] };
    const pool = ['sl', 'cu', 'ch', 'fk', 'si', 'ct']; const n = sp ? 3 + (r() < 0.5 ? 1 : 0) : 2 + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) { const k = (r() * pool.length) | 0; const t = pool.splice(k, 1)[0]; p.pitches.push([t, cl(Math.round(2 + (base - 40) / 14 + r() * 3), 1, 7)]); }
    return p;
  }
  function makeTeam(idx, seed) {
    const T = TEAMS[idx], r = mk((seed || 2026) * 131 + idx * 977 + 7), base = T.r;
    const lu = HPOS.map((pos, i) => hitter(r, pos, base + (r() - 0.5) * 8, T.id + '-h' + i));
    const bench = ['C', 'SS', 'CF'].map((pos, i) => hitter(r, pos, base - 8, T.id + '-b' + i));
    const sps = [0, 1, 2, 3, 4].map(i => pitcher(r, 'SP', base + (r() - 0.5) * 6, T.id + '-s' + i));
    const rps = [0, 1, 2].map(i => pitcher(r, 'RP', base - 2, T.id + '-r' + i)).concat([pitcher(r, 'CL', base + 3, T.id + '-c0')]);
    // 打順：1番はあしの速い人、3〜5番は強打者、9番は守備の人
    const byV = (f) => lu.slice().sort((a, b) => f(b) - f(a));
    const order = []; const left = lu.slice(); const take = (f) => { left.sort((a, b) => f(b) - f(a)); order.push(left.shift()); };
    take(h => h.con + h.spd); take(h => h.con + h.eye || h.con); take(h => h.con + h.pow); take(h => h.pow * 1.2 + h.con * 0.5); take(h => h.pow + h.con * 0.6);
    take(h => h.con + h.pow * 0.5); take(h => h.con + h.spd * 0.5); take(h => h.fld + h.con * 0.3); take(h => 0);
    void byV;
    return { id: T.id, idx, name: T.name, short: T.short, abbr: T.abbr, col: T.col, col2: T.col2, lu: order, bench, sp: sps, bp: rps, rating: base };
  }
  function makeLeague(seed, n) { return TEAMS.slice(0, n || 6).map((_, i) => makeTeam(i, seed)); }
  root.DiamondLeague = { TEAMS, makeTeam, makeLeague, HPOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.DiamondLeague;
})(typeof window !== 'undefined' ? window : globalThis);
