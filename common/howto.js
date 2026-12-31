// はじめの せつめい：絵つきの 3枚カード ＋ 「くわしい説明」（たたんである もとの 文章）。
//   KoboHow('chess', $('howBody'))  … もとの 文章を 入れた あとに よぶ。カードを 上に 足して、見出しから下を <details> に まとめる。
// 文と絵は CARDS に まとめてある（[絵, 日本語, 小さい字, English, small]）。どのゲームも 3枚：動かし方・ねらい・こつ。
(() => {
  'use strict';
  const EN = () => !!(window.KoboI18n && window.KoboI18n.lang === 'en');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // ---- 絵の 部品（64×48）
  const C = (x, y, r, f, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o || ''}/>`;
  const R = (x, y, w, h, r, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o || ''}/>`;
  const P = (d, f, o) => `<path d="${d}" fill="${f || 'none'}" ${o || ''}/>`;
  const LN = (d, c, w, o) => P(d, 'none', `stroke="${c}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round" ${o || ''}`);
  const T = (x, y, s, t, f) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${f || '#fff'}" font-family="sans-serif">${t}</text>`;
  const AR = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), p = k => (x2 - 7 * Math.cos(a + k)).toFixed(1) + ' ' + (y2 - 7 * Math.sin(a + k)).toFixed(1); return LN(`M${x1} ${y1}L${x2} ${y2}M${p(0.6)}L${x2} ${y2}L${p(-0.6)}`, c || '#fff', w || 3); };
  const ST = (x, y, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return P(d + 'Z', f || '#ffc933'); };
  const TAP = (x, y) => C(x, y, 8, 'none', 'stroke="#fff" stroke-width="2" opacity=".7"') + C(x, y, 4, '#fff'); // ゆびで さわる 所
  const FL = (x, y, f) => LN(`M${x} ${y}V${y - 22}`, '#fff', 2.5) + P(`M${x} ${y - 22}l13 5l-13 5z`, f || '#ff6b5e');
  const DISC = (x, y, k, r) => C(x, y, r || 7, k ? '#f7f4ea' : '#20283a', `stroke="${k ? '#b9b3a2' : '#0c1220'}" stroke-width="1.2"`);
  const TILE = (x, y, t, f) => R(x, y, 13, 18, 2.5, '#fffdf4', 'stroke="#c9bf9f"') + T(x + 6.5, y + 13.5, 11, t, f || '#1d5c46');
  const BG = (f, s) => `<svg viewBox="0 0 64 48" aria-hidden="true">${R(0, 0, 64, 48, 8, f)}${s}</svg>`;
  const WOOD = '#d9ad66', GR = '#2f7d5b', NAVY = '#26335a', SKY = '#69b7ea', DIM = '#4b5666';
  const GRID = (x, y, n, s, c) => { let d = ''; for (let i = 0; i <= n; i++) d += `M${x} ${y + i * s}H${x + n * s}M${x + i * s} ${y}V${y + n * s}`; return LN(d, c, 1); };
  const CHK = (x, y, n, m, s) => { let o = ''; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) o += R(x + j * s, y + i * s, s, s, 0, (i + j) % 2 ? '#a9794a' : '#f0ddb8'); return o; };
  const CRATE = (x, y) => R(x, y, 13, 13, 2, '#c98338', 'stroke="#7d4b18" stroke-width="1.5"') + LN(`M${x + 3} ${y + 3}l7 7m0-7l-7 7`, '#7d4b18', 1.5);
  const EYES = (x, y) => C(x - 3, y, 1.4, '#222') + C(x + 3, y, 1.4, '#222');
  const PUFF = (x, y, r) => C(x, y, r, '#fff', 'stroke="#b8c6da"') + EYES(x + 1, y - 1) + C(x - 5, y + 3, 1.6, '#ffb3c0') + C(x + 7, y + 3, 1.6, '#ffb3c0');
  const BUN = (x, y) => P(`M${x - 4} ${y - 5}q-3-13 1-13q3 0 3 13M${x + 1} ${y - 5}q0-13 4-13q3 1-1 13`, '#fff', 'stroke="#c9b9a6"') + C(x, y, 7, '#fff', 'stroke="#c9b9a6"') + EYES(x + 1, y - 1);
  const FISH = (x, y, f) => P(`M${x - 9} ${y}q9-9 18 0q-9 9-18 0zM${x - 8} ${y}l-7-5v10z`, f) + C(x + 5, y - 1.5, 1.3, '#222');
  const INV = (x, y, f) => P(`M${x - 6} ${y}q0-7 6-7t6 7v4h-3v-2h-2v2h-2v-2h-2v2h-3z`, f) + C(x - 2.3, y - 2, 1.2, '#fff') + C(x + 2.3, y - 2, 1.2, '#fff');
  const PLANE = (x, y) => P(`M${x - 11} ${y - 7}L${x + 12} ${y}L${x - 11} ${y + 7}L${x - 6} ${y}z`, '#fff', 'stroke="#8fa9c4"');
  const HEAD = (x, y, f) => C(x, y, 9, '#ffd9b0') + P(`M${x - 9} ${y - 1}a9 9 0 0 1 18 0z`, f) + EYES(x, y + 2.5) + R(x - 4, y + 9, 8, 7, 2, f);
  const BALL = (x, y, r) => C(x, y, r || 5, '#fff', 'stroke="#333" stroke-width="1.2"') + P(`M${x - 2} ${y - 1}l2-1.6l2 1.6l-.8 2.4h-2.4z`, '#333');
  const SAY = (x, y, w, t, f) => R(x, y, w, 14, 5, f || '#fff') + P(`M${x + 6} ${y + 13}l1 6l6-6z`, f || '#fff') + T(x + w / 2, y + 10.5, 8.5, t, '#333');
  const CARD = (x, y, t, f) => R(x, y, 16, 22, 3, '#fff', 'stroke="#aaa"') + T(x + 8, y + 15, 11, t, f || '#333');
  // ---- ゲームごとの 3枚
  const CARDS = {
    chess: [
      [BG(WOOD, CHK(8, 0, 4, 4, 12) + T(26, 34, 18, '♞', '#222') + C(38, 6, 3, '#2f9e6d') + C(50, 18, 3, '#2f9e6d')), '駒をタップして、点の所をタップ', 'ドラッグでも動かせます。動ける所は点で出ます', 'Tap a piece, then tap a dot', 'Dragging works too. Dots show every legal move'],
      [BG('#7d3b3b', T(32, 34, 30, '♚', '#fff') + AR(6, 10, 20, 20, '#ffc933') + AR(58, 10, 44, 20, '#ffc933')), 'キングを追いつめたら勝ち', '次に取られるのに、にげられない形がチェックメイト', 'Trap the enemy king to win', 'Checkmate: attacked, with no way out'],
      [BG(NAVY, C(32, 20, 11, '#ffe27a') + R(27, 30, 10, 7, 2, '#cfd6e6') + LN('M12 20h5M47 20h5M32 3v3', '#ffe27a', 2.5)), 'こまったら「ヒント」', '理由つきで教えます。「もどす」も何回でも使えます', 'Stuck? Press Hint', 'It explains why. You can take moves back too'],
    ],
    gomoku: [
      [BG(WOOD, GRID(8, 0, 4, 12, '#8a6330') + DISC(32, 24, 0) + DISC(44, 12, 1) + TAP(20, 36)), '線の交わる所をタップして石を置く', '黒と白でかわりばんこ。置いた石は動きません', 'Tap a crossing to place a stone', 'Black and white take turns; stones never move'],
      [BG(WOOD, [0, 1, 2, 3, 4].map(i => DISC(10 + i * 11, 38 - i * 7, 0, 6)).join('') + LN('M10 38L54 10', '#ffc933', 2.5)), '先に5つ、まっすぐ並べたら勝ち', 'たて・よこ・ななめ、どの向きでもOK', 'First to line up five wins', 'Across, down or diagonal'],
      [BG(WOOD, [1, 2, 3].map(i => DISC(8 + i * 12, 24, 0)).join('') + DISC(8, 24, 1) + AR(56, 6, 56, 16, '#d23b3b')), '相手が3つ並べたら、はしを止める', '両はしがあいた4つは、もう止められません', 'Block a row of three at its end', 'An open four cannot be stopped'],
    ],
    reversi: [
      [BG(GR, GRID(8, 0, 4, 12, '#1c5a3f') + DISC(14, 24, 0, 5) + DISC(26, 24, 1, 5) + DISC(38, 24, 1, 5) + C(50, 24, 3, '#fff', 'opacity=".8"') + TAP(50, 24)), '小さな点の所をタップして石を置く', 'はさめる所にだけ置けます', 'Tap a dot to place a disc', 'You can only play where you trap discs'],
      [BG(GR, DISC(12, 24, 0, 7) + DISC(26, 24, 0, 7) + DISC(40, 24, 0, 7) + DISC(54, 24, 0, 7) + LN('M20 12q6-7 12 0M34 12q6-7 12 0', '#ffc933', 2.5)), 'はさんだ石が、ぜんぶ自分の色に', '最後に石が多いほうの勝ち', 'Trapped discs flip to your color', 'Most discs at the end wins'],
      [BG(GR, GRID(8, 0, 4, 12, '#1c5a3f') + [[8, 0], [44, 0], [8, 36], [44, 36]].map(p => R(p[0], p[1], 12, 12, 1, '#ffc933')).join('')), '四すみを取ると強い', 'すみの石は、ひっくり返されません', 'Corners are strong', 'A disc in the corner can never be flipped'],
    ],
    hop: [
      [BG(SKY, R(0, 40, 64, 8, 0, '#5cb85c') + BUN(12, 33) + LN('M18 24q9-18 18 0', '#fff', 2.5, 'stroke-dasharray="3 5"') + C(27, 9, 4, '#ffc933', 'stroke="#c98a00"') + FL(50, 40)), 'ジャンプで進み、旗まで行けばクリア', 'ボタンは長くおすほど高くとびます。メダルも集めよう', 'Jump your way to the flag', 'Hold longer to jump higher. Collect medals too'],
      [BG(SKY, R(0, 40, 64, 8, 0, '#5cb85c') + P('M22 40q0-10 10-10t10 10z', '#8a5ad0') + EYES(32, 36) + BUN(32, 20) + AR(50, 8, 50, 24, '#fff')), '敵は、上からふんでやっつける', '横からぶつかると、こちらがダメージ', 'Stomp enemies from above', 'Touching them from the side hurts you'],
      [BG(SKY, R(32, 0, 32, 48, 0, '#6f6da6') + R(0, 40, 32, 8, 0, '#5cb85c') + R(32, 40, 32, 8, 0, '#b48bd0') + R(22, 37, 20, 5, 2, '#ff8fa8') + BUN(14, 33) + BUN(50, 22) + LN('M50 38v-5', '#fff', 2.5, 'stroke-dasharray="2 3"')), '大きなボタンをふむと、世界がうらがえる', 'うらでは、コースごとにちがうふしぎが起きます', 'Big buttons turn the world over', 'Each course has its own surprise on the back'],
    ],
    puff: [
      [BG(SKY, R(0, 40, 64, 8, 0, '#7ccf6a') + PUFF(16, 22, 10) + LN('M30 17h12M30 23h16M30 29h12', '#fff', 2.5) + C(54, 23, 6, '#e8593b') + EYES(54, 22)), '敵をすいこんで、のみこむとコピー', 'その敵のわざが使えるようになります', 'Inhale an enemy and swallow to copy it', 'You can then use its power'],
      [BG(SKY, PUFF(32, 18, 11) + AR(14, 42, 14, 24, '#fff') + AR(50, 42, 50, 24, '#fff') + LN('M24 36q8 6 16 0', '#fff', 2.5)), '空中でジャンプすると、ふわふわ飛べる', '高い所や、あなもこわくない', 'Jump again in the air to float', 'High ledges and pits are no problem'],
      [BG(SKY, R(0, 40, 64, 8, 0, '#7ccf6a') + P('M38 40V18a9 9 0 0 1 18 0v22z', '#8a5a2b') + C(51, 29, 1.6, '#ffc933') + ST(14, 28, 7) + ST(28, 18, 5)), 'ゴールの扉へ行けばクリア', 'とちゅうの星とメダルもさがそう', 'Get to the door to clear', 'Look for stars and medals on the way'],
    ],
    fishing: [
      [BG('#2f6fa8', R(0, 0, 64, 18, 0, '#ffd2a0') + LN('M6 44L20 10', '#7d4b18', 3) + LN('M20 10Q44 6 46 26', '#fff', 1.5) + C(46, 27, 3.5, '#ff5a4c') + FISH(34, 37, '#14405f')), '魚の影をねらって、上へはじく', '近くに落とすと、その魚が寄ってきます', 'Flick up toward a fish shadow', 'Land near it and that fish swims over'],
      [BG('#2f6fa8', C(24, 22, 5, '#ff5a4c') + LN('M12 30q12 6 24 0', '#bfe4ff', 2) + T(48, 32, 26, '!', '#ffe27a')), 'ウキがしずんだら、すぐタップ', '早すぎても遅すぎても、にげられます', 'When the float sinks, tap at once', 'Too early or too late and it gets away'],
      [BG('#2f6fa8', FISH(22, 32, '#ffb347') + R(10, 8, 44, 8, 4, '#fff') + R(10, 8, 22, 8, 4, '#4cc38a') + R(44, 8, 10, 8, 4, '#ff5a4c')), 'おしつづけて巻く。走ったら、矢印のほうへすべらせる', '赤くなったら、はなせばだいじょうぶ', 'Hold to reel; slide toward the arrow when it runs', 'If the bar turns red, just let go'],
    ],
    crates: [
      [BG('#8d94a8', R(4, 14, 56, 20, 2, '#f1e6cf') + C(14, 24, 6, '#3f7fd6') + EYES(15, 23) + CRATE(24, 17.5) + AR(41, 24, 56, 24, '#d2741a')), '箱は、押すだけ。引けません', '矢印・十字ボタン・盤をなぞって歩きます', 'You can push crates, never pull', 'Walk with arrows, the D-pad or a swipe'],
      [BG('#8d94a8', R(4, 8, 56, 32, 2, '#f1e6cf') + R(12, 16, 16, 16, 2, '#ffe08a', 'stroke="#d2a01a" stroke-dasharray="3 2"') + CRATE(37, 17.5) + AR(37, 12, 24, 12, '#2f9e6d')), '黄色い印に、ぜんぶ乗せたらクリア', '少ない歩数ほど、星がふえます', 'Cover every yellow mark to clear', 'Fewer steps earn more stars'],
      [BG('#8d94a8', R(4, 8, 56, 32, 2, '#f1e6cf') + R(4, 8, 56, 7, 0, '#5a6178') + R(4, 8, 7, 32, 0, '#5a6178') + CRATE(12, 16) + T(44, 34, 20, '↶', '#d23b3b')), 'かべぎわの箱に気をつけて', 'つまっても「もどす」で何回でもやり直せます', 'Watch out for crates in corners', 'Undo as many times as you like'],
    ],
    maze: [
      [BG('#3b6b44', LN('M8 40V24H28V10H50', '#f1e2b4', 9) + TAP(8, 40) + AR(30, 10, 46, 10, '#d2741a')), '道をなぞるか、行きたい所をタップ', '矢印キーや十字ボタンでも歩けます', 'Swipe the path or tap a spot', 'Arrow keys and the D-pad work too'],
      [BG('#3b6b44', LN('M8 40V24H28V10H50', '#f1e2b4', 9) + FL(50, 22)), '旗まで行けばクリア', 'かならず行ける道があります', 'Reach the flag to clear', 'There is always a way'],
      [BG('#3b6b44', ST(14, 24, 8) + ST(32, 24, 8) + ST(50, 24, 8)), '近い道で行くほど、星がふえる', 'まよったら「ヒント」が道を少し光らせます', 'Shorter routes earn more stars', 'Lost? A hint lights up part of the way'],
    ],
    mahjong: [
      [BG(GR, TILE(5, 15, '三', '#b3261e') + TILE(18, 15, '四', '#b3261e') + TILE(31, 15, '五', '#b3261e') + T(54, 30, 13, '×4')), '3枚の組を4つ作る', '続きの数字か、同じ牌3つで1組です', 'Make four sets of three', 'A run of numbers, or three of a kind'],
      [BG(GR, TILE(18, 15, '東') + TILE(32, 15, '東') + T(54, 30, 13, '×1')), 'あとは、同じ牌を2枚', '4組＋この2枚で「あがり」です', 'Plus one matching pair', 'Four sets and a pair wins the hand'],
      [BG(GR, TILE(8, 24, '九', '#b3261e') + TILE(22, 24, '中', '#b3261e') + TILE(36, 24, '北') + AR(28.5, 21, 28.5, 5, '#ffc933')), '1枚ひいて、いらない牌を1枚すてる', '牌をタップして、もう一度タップで捨てます', 'Draw one, throw one away', 'Tap a tile, then tap again to discard'],
    ],
    shmup: [
      [BG(SKY, PLANE(26, 24) + AR(44, 24, 58, 24, '#fff') + LN('M12 40q8 5 16 0', '#fff', 2.5) + TAP(12, 38)), '画面をなぞると、機体が動く', '弾は自動で出ます', 'Drag anywhere to fly', 'Your plane fires by itself'],
      [BG(NAVY, PLANE(22, 24) + C(20, 24, 3, '#ff5a4c') + C(46, 10, 4, '#ff9ad0') + C(52, 30, 4, '#ff9ad0') + C(38, 40, 4, '#ff9ad0')), 'あたるのは、まん中の赤い芯だけ', 'つばさに弾がかすると、点がふえます', 'Only the red core can be hit', 'Letting shots graze your wings scores more'],
      [BG(NAVY, C(32, 24, 17, '#ffc933', 'opacity=".35"') + C(32, 24, 10, '#ffe27a') + T(32, 29, 14, 'B', '#7a4a00')), 'あぶない時は「ボム」', '画面の弾をまとめて消します', 'In trouble? Use a bomb', 'It wipes every shot off the screen'],
    ],
    fujisawa: [
      [BG('#cfeaf6', R(30, 6, 5, 40, 2, '#ffb347', 'opacity=".7"') + C(16, 22, 5, '#ff8a3c') + R(12, 27, 8, 12, 3, '#1fa39a') + LN('M14 39L12 46M18 39L20 46', '#2b3e5e', 3)), '光の柱へ、歩いてみる', 'お願いの行き先が、光の柱でわかります', 'Walk to the pillar of light', 'It marks where a request will take you'],
      [BG('#e6f1f7', R(10, 16, 44, 20, 4, '#1e64c8') + R(15, 20, 10, 8, 1, '#fff') + R(28, 20, 10, 8, 1, '#fff') + R(41, 20, 8, 8, 1, '#fff') + C(18, 38, 3, '#10283a') + C(46, 38, 3, '#10283a')), '電車は時刻表どおり', '止まっている電車のそばで「乗る」', 'Trains keep a timetable', 'Board one while it stands at the platform'],
      [BG('#fffaf0', C(22, 24, 13, '#c8452f') + C(22, 24, 10, '#fffdf6') + T(22, 28, 10, '駅', '#c8452f') + C(46, 26, 10, '#f0b323') + ST(46, 26, 6)), '自分で来ると、金のスタンプ', 'ワープでもおせます。あとから金にもできます', 'Get there yourself for a gold stamp', 'Warping counts too, and can turn gold later'],
    ],
    rail: [
      [BG('#dfe8cf', LN('M6 46Q24 20 58 24', '#a83a27', 4) + C(8, 45, 6, '#a83a27') + C(57, 24, 6, '#a83a27')), '駅にしたい所を順にさわる', '坂や川をよけて、道すじを引きます', 'Tap places for your stations', 'The route finds its way around hills and rivers'],
      [BG('#f0dfb8', R(14, 26, 28, 12, 4, '#23303a') + R(38, 18, 12, 20, 2, '#a83a27') + C(22, 41, 5, '#a83a27') + C(36, 41, 5, '#a83a27')), '人と荷物を運んで、会社を育てる', '町と町、荷物と港をつなぎます', 'Carry people and cargo to grow', 'Join towns to towns, and goods to the port'],
      [BG('#cfe0e6', R(8, 30, 12, 14, 1, '#6b7280') + R(24, 20, 12, 24, 1, '#4b5563') + R(40, 10, 14, 34, 1, '#a83a27')), '線路のそばの町が、史実より大きくなる', '1872年から2026年まで、5つの章があります', 'Towns on your line outgrow real history', 'Five chapters run from 1872 to 2026'],
    ],
    highbar: [
      [BG('#7a6fb0', LN('M4 14H60', '#e6ebf5', 3) + LN('M32 14L44 38', '#ff8a4c', 7) + LN('M46 28a18 18 0 0 1-22 12', '#fff', 2)), 'いちばん下で「まげる」と、いきおいがつく', 'ブランコをこぐのと同じです', 'Bend at the bottom to gain speed', 'Just like pumping a swing'],
      [BG('#7a6fb0', LN('M4 40H34', '#e6ebf5', 3) + LN('M30 38Q40 6 56 12', '#fff', 2, 'stroke-dasharray="3 5"') + C(54, 13, 5, '#ff8a4c')), '「はなす」で飛びだす', '空中でまげると速く回り、のばすとゆっくり', 'Let go to fly', 'Bend to spin fast, stretch to slow down'],
      [BG('#7a6fb0', R(0, 40, 64, 8, 0, '#4a4376') + LN('M32 38V20', '#ff8a4c', 7) + C(32, 13, 5, '#ffd9b0') + ST(12, 18, 6) + ST(52, 18, 6)), 'まっすぐ立って着地', '足から降りられたら、点がのびます', 'Land standing up straight', 'Feet first scores best'],
    ],
    invade: [
      [BG('#141b3c', P('M24 40h16v-6h-5v-5h-6v5h-5z', '#4cd6a0') + AR(20, 36, 6, 36) + AR(44, 36, 58, 36) + LN('M32 24V10', '#ffe27a', 3)), 'なぞるか、はじくと砲台が動く', '弾は自動で出ます', 'Drag or flick to move the cannon', 'It fires by itself'],
      [BG('#141b3c', INV(16, 16, '#4cd6a0') + INV(32, 16, '#ffc933') + INV(48, 16, '#ff7aa8') + AR(12, 32, 52, 32, '#fff') + LN('M4 44H60', '#ff5a4c', 2)), '下の線に着く前に、ぜんぶ撃つ', 'のこりが少ないほど、敵は速くなります', 'Shoot them all before they land', 'The fewer are left, the faster they go'],
      [BG('#141b3c', P('M20 34v-8q0-6 6-6h12q6 0 6 6v8h-7v-6h-10v6z', '#5fd35f') + C(32, 10, 2.5, '#ff7aa8') + LN('M32 4V1', '#ff7aa8', 2)), 'シールドのかげに、かくれられる', '弾があたると、すこしずつけずれます', 'Hide behind the shields', 'Every hit wears them down'],
    ],
    diamond: [
      [BG(GR, R(20, 6, 24, 30, 2, 'none', 'stroke="#fff" stroke-width="2"') + BALL(37, 16, 5) + C(37, 16, 9, 'none', 'stroke="#ffc933" stroke-width="2.5"')), '輪が重なったら「打つ！」', 'カーソルはボールへ寄っていきます。青い印は見のがそう', 'Swing when the rings meet', 'The cursor follows the ball. Let blue marks go by'],
      [BG(GR, C(32, 24, 16, 'none', 'stroke="#fff" stroke-width="2"') + C(32, 24, 7, '#4cc38a') + C(32, 24, 11, 'none', 'stroke="#ffc933" stroke-width="2.5"')), '球種とコースを選んで「なげる」', '輪が重なった時にもう一度押すと、いい球に', 'Pick a pitch and a spot, then throw', 'Press again as the rings meet for a better pitch'],
      [BG(GR, P('M32 8L50 26L32 44L14 26z', '#c98a4a') + [[32, 8], [50, 26], [32, 42], [14, 26]].map(p => R(p[0] - 3.5, p[1] - 3.5, 7, 7, 1, '#fff', `transform="rotate(45 ${p[0]} ${p[1]})"`)).join('') + AR(36, 38, 47, 28, '#ffc933')), 'ランナーを一周させると1点', '打ったあとの走塁と、守備は自動で進みます', 'Bring a runner home to score', 'Running and fielding are automatic'],
    ],
    headkick: [
      [BG(SKY, R(0, 40, 64, 8, 0, '#5cb85c') + HEAD(32, 22, '#e8593b') + AR(18, 26, 6, 26) + AR(46, 26, 58, 26)), '走って、とんで、頭ではじく', '◀ ▶ と ↑ だけで動けます', 'Run, jump and use your head', 'Just left, right and up'],
      [BG(SKY, R(0, 40, 64, 8, 0, '#5cb85c') + LN('M50 40V16h14', '#fff', 3) + BALL(20, 33, 6) + LN('M28 30q10-14 20-6', '#ffc933', 2.5) + LN('M28 35H46', '#fff', 2.5)), '2つのキックを使い分ける', 'ひくいキックは速く、高いキックは頭の上をこえる', 'Two kicks', 'Low is fast, high goes over their head'],
      [BG(NAVY, ST(32, 24, 20) + BALL(32, 25, 7)), 'ためて「ひっさつ」', 'ゲージがたまったら、光るボタンを押そう', 'Charge up a power shot', 'Press the glowing button when it is full'],
    ],
    wordwolf: [
      [BG('#7a5bb5', CARD(8, 13, '海', '#2f6fa8') + CARD(26, 13, '海', '#2f6fa8') + CARD(44, 13, '湖', '#d23b3b')), 'みんな同じことば。1人だけちがう', 'ちがう人が「ウルフ」。自分がどちらかは分かりません', 'Everyone has the same word but one', 'That one is the wolf, and may not know it'],
      [BG('#7a5bb5', SAY(5, 7, 34, '広い', '#fff') + SAY(24, 25, 34, '青い', '#ffe9b0')), 'ことばを言わずに、ヒントを出し合う', '話の合わない人をさがそう', 'Give hints without saying the word', 'Look for the one who does not fit'],
      [BG('#7a5bb5', C(32, 26, 13, '#8b8f9e') + P('M20 20l2-13l9 7zM44 20l-2-13l-9 7z', '#8b8f9e') + C(27, 24, 2, '#fff') + C(37, 24, 2, '#fff') + C(32, 26, 19, 'none', 'stroke="#ff5a4c" stroke-width="3"')), '投票でウルフを当てたら勝ち', 'つかまっても、みんなのことばを当てれば逆転', 'Vote out the wolf to win', 'A caught wolf can still guess the word'],
    ],
    sudoku: [
      [BG('#f3efe2', GRID(14, 6, 3, 12, '#3b4a6b') + T(20, 16, 10, '1', '#333') + T(32, 28, 10, '5', '#333') + R(38, 30, 12, 12, 0, '#a9d0ff') + T(44, 40, 10, '9', '#1d5fc4')), 'マスをえらんで、数字をタップ', 'まちがえたら「消す」か「戻す」', 'Pick a cell, tap a number', 'Erase or undo any mistake'],
      [BG('#f3efe2', R(4, 19, 56, 11, 2, '#ffd98a') + R(27, 3, 11, 42, 2, '#ffd98a', 'opacity=".75"') + T(12, 28, 9, '1', '#333') + T(32.5, 28, 9, '2', '#333') + T(52, 28, 9, '3', '#333') + T(32.5, 13, 9, '4', '#333') + T(32.5, 42, 9, '7', '#333')), '横・たて・太わくの中に、同じ数字は1つだけ', '1〜9を1回ずつ入れます', 'No repeats in a row, column or box', 'Each of 1 to 9 exactly once'],
      [BG(NAVY, C(32, 20, 11, '#ffe27a') + R(27, 30, 10, 7, 2, '#cfd6e6') + LN('M12 20h5M47 20h5M32 3v3', '#ffe27a', 2.5)), '当てずっぽうは、いりません', '「ヒント」が、理由つきで次の1マスを教えます', 'You never need to guess', 'Hint shows the next cell and why'],
    ],
  };
  const CSS = '.khow{list-style:none;margin:4px 0 10px;padding:0;display:grid;gap:8px;text-align:left}.khow li{display:flex;align-items:center;gap:12px;margin:0;padding:8px 10px;border-radius:14px;background:var(--kb-surface,#fff);border:1px solid var(--kb-line,#e6e0d2)}.khow svg{flex:none;width:72px;height:54px}.khow p{margin:0;font-size:14px;font-weight:800;line-height:1.4;color:var(--kb-ink,#2b2f38);overflow-wrap:anywhere;text-align:left}.khow small{display:block;margin-top:2px;font-weight:500;font-size:12px;color:var(--kb-dim,#5d6470)}.kmore{margin:2px 0 6px;text-align:left}.kmore>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:800;color:var(--kb-accent-text,#7a5200);list-style:none}.kmore>summary::-webkit-details-marker{display:none}.kmore>summary::before{content:"";width:8px;height:8px;border:solid currentColor;border-width:0 2.5px 2.5px 0;transform:rotate(-45deg);transition:transform .15s}.kmore[open]>summary::before{transform:rotate(45deg)}@media (prefers-reduced-motion:reduce){.kmore>summary::before{transition:none}}@media (max-height:480px) and (min-width:560px){.khow{grid-template-columns:1fr 1fr 1fr}.khow li{flex-direction:column;text-align:center;gap:4px;padding:6px}.khow p{font-size:12.5px;text-align:center}.khow small{font-size:11px}}';
  // 絵の 中の ことばも 英語に（麻雀の 牌の 字は そのまま）
  const WORDS = { '海': 'sea', '湖': 'lake', '広い': 'Big', '青い': 'Blue' }, pic = s => s.replace(/font-size="[\d.]+"([^>]*)>(海|湖|広い|青い)</g, (m, a, k) => `font-size="${k.length > 1 ? 7 : 7.5}"${a}>${WORDS[k]}<`);
  const how = (id, box) => {
    const set = CARDS[id]; if (!box || !set || box.querySelector('.khow')) return false;
    const h0 = box.querySelector('h3,h4,ul,ol'); if (h0) box = h0.parentNode; // 文章が もう1つの 箱に 入っている とき
    if (!document.getElementById('khowCss')) { const s = document.createElement('style'); s.id = 'khowCss'; s.textContent = CSS; document.head.appendChild(s); }
    const en = EN(), ol = document.createElement('ol'); ol.className = 'khow';
    ol.innerHTML = set.map(c => `<li>${en ? pic(c[0]) : c[0]}<p>${esc(en ? c[3] : c[1])}<small>${esc(en ? c[4] : c[2])}</small></p></li>`).join('');
    // 見出し・リストから下を たたむ（ことばの えらび・ボタンなど、さわる ものは 外に のこす）
    const more = document.createElement('details'); more.className = 'kmore'; const sum = document.createElement('summary'); sum.textContent = en ? 'Full rules and controls' : 'くわしい説明'; more.appendChild(sum);
    let on = false, at = null; for (const n of [...box.childNodes]) { if (!on) { if (n.nodeType !== 1 || !/^(H3|H4|UL|OL)$/.test(n.nodeName)) continue; on = true; at = document.createComment(''); box.insertBefore(at, n); } if (n.nodeType === 1 && (n.classList.contains('langrow') || /^(BUTTON|A|SELECT|INPUT|LABEL)$/.test(n.nodeName) || n.querySelector('select,input,button'))) continue; more.appendChild(n); }
    if (!at) { box.appendChild(ol); return true; }
    box.insertBefore(ol, at); if (more.childNodes.length > 1) box.insertBefore(more, at); at.remove(); return true;
  };
  how.CARDS = CARDS; window.KoboHow = how;
})();
