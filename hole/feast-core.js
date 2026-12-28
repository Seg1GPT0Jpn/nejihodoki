// あなぼこシティ「ごちそうステージ」の中身（node でも動く）：8つの世界×10ステージ。品物の形・ならべ方・ルール・ボット。
// 小さな世界に ぎっしり ならんだ品物を のみこみ、時間内に「あつめるもの」を そろえる。穴は のみこむほど 大きくなり、大きいものも 入るようになる。
//   F.WORLDS / F.ITEMS / F.stage(i) → ステージの設計（同じ番号なら いつも同じ）/ F.create(i) → 状態 / F.step(S, dt, x, z) → 進める（S.ev に できごと）
//   F.bot(S) → [x, z]（ためし用の あそび手）。保存は kusoge.hole.feast（F.readSave）。描画は hole/feast.js。
(function (root) {
'use strict';
// 大きさの段：半径と もらえる 成長
const RAD = [0, 0.4, 0.58, 0.88, 1.3, 1.9, 2.65, 3.4], XP = [0, 1, 2, 5, 12, 30, 70, 0];
const HOLE = [0.82, 1.08, 1.4, 1.8, 2.25, 2.85, 3.65], TH = [24, 75, 170, 360, 760, 1500];
// 品物。parts: [形, 色, x, y, z, 幅, 高さ, 奥行, rx, ry, rz]　形：s 玉 / b かど丸の箱 / c 円柱 / k 円すい / t 輪（XZ に寝る）/ h 半球 / f 切り口の細い円すい台
const g = '#4f9b3a', br = '#7a4b2a', wh = '#fffaf0', rd = '#e5383b', yl = '#ffcf33', or = '#ff8c2b', pk = '#ff9ebb', bl = '#3a86ff', dk = '#33302e', cr = '#fff0c9', wd = '#c98d50', gy = '#b9c0c8', mt = '#dfe6ec';
const ring = (n, r, f) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return f(Math.cos(a) * r, Math.sin(a) * r, a); });
const I = {
  // 1 ピクニック
  berry: ['いちご', 'Strawberry', 1, [['k', rd, 0, .45, 0, 1, 1.05, 1, Math.PI], ['s', rd, 0, .85, 0, 1, .55, 1], ...ring(5, .28, (x, z, a) => ['k', g, x, 1.12, z, .22, .5, .12, 0, -a, 1.25]), ...ring(6, .43, (x, z) => ['s', '#ffd9a0', x, .7, z, .07, .11, .07])]],
  cherry: ['さくらんぼ', 'Cherry', 1, [['s', '#c1121f', -.4, .4, 0, .8, .8, .8], ['s', '#d62839', .42, .4, .1, .8, .8, .8], ['c', g, -.2, 1.05, 0, .07, .85, .07, 0, 0, -.45], ['c', g, .2, 1.05, .05, .07, .85, .07, 0, 0, .45], ['s', g, .22, 1.45, 0, .55, .08, .3, 0, .4, .2]]],
  apple: ['りんご', 'Apple', 2, [['s', rd, 0, .5, 0, 1.1, 1, 1.1], ['c', br, 0, 1.05, 0, .08, .3, .08, .1], ['s', g, .2, 1.1, 0, .42, .07, .22, 0, 0, .4]]],
  sand: ['サンドイッチ', 'Sandwich', 2, [['b', cr, 0, .13, 0, 1.4, .24, 1], ['b', g, 0, .29, 0, 1.46, .09, 1.06], ['b', rd, 0, .37, 0, 1.36, .09, .98], ['b', yl, 0, .45, 0, 1.44, .08, 1.04], ['b', cr, 0, .6, 0, 1.4, .24, 1]]],
  juice: ['ジュース', 'Juice', 2, [['f', or, 0, .55, 0, .8, 1.1, .8], ['t', wh, 0, 1.12, 0, .84, .5, .84], ['c', pk, .15, 1.35, 0, .09, 1, .09, 0, 0, -.2], ['t', yl, -.38, 1.12, 0, .4, .5, .4, Math.PI / 2]]],
  donut: ['ドーナツ', 'Doughnut', 3, [['t', '#d9964f', 0, .24, 0, 1.3, 1.1, 1.3], ['t', '#ff7aa8', 0, .33, 0, 1.24, 1, 1.24], ...ring(10, .42, (x, z, a) => ['b', [wh, yl, '#7bdff2', '#b8f2a0'][Math.round(a * 1.6) % 4], x * (1 + .2 * Math.sin(a * 5)), .5, z, .16, .05, .06, 0, a * 3])]],
  pot: ['すいとう', 'Flask', 3, [['c', bl, 0, .7, 0, .9, 1.4, .9], ['c', wh, 0, .7, 0, .93, .22, .93], ['c', mt, 0, 1.55, 0, .62, .35, .62], ['t', dk, .5, .8, 0, .7, 1, .7, Math.PI / 2]]],
  melon: ['すいか', 'Watermelon', 4, [['s', '#2f8f3a', 0, .72, 0, 1.5, 1.44, 1.5], ...ring(8, .5, (x, z, a) => ['s', '#16502a', x * .62, .72, z * .62, .3, 1.33, .9, 0, -a + Math.PI / 2]), ['c', br, 0, 1.48, 0, .08, .25, .08, .3]]],
  cake: ['ケーキ', 'Cake', 5, [['c', '#f6d58f', 0, .35, 0, 2, .6, 2], ['c', wh, 0, .75, 0, 2.06, .3, 2.06], ...ring(10, .8, (x, z) => ['s', wh, x, .95, z, .36, .3, .36]), ...ring(10, .8, (x, z) => ['k', rd, x, 1.17, z, .24, .32, .24]), ['c', pk, 0, 1.2, 0, .1, .6, .1], ['s', yl, 0, 1.55, 0, .12, .22, .12]]],
  basket: ['バスケット', 'Hamper', 6, [['f', wd, 0, .6, 0, 2, 1.2, 1.5], ['t', '#a86e38', 0, 1.2, 0, 2.05, .8, 1.55], ['t', '#a86e38', 0, 1.15, 0, 1.7, 1, 2.2, Math.PI / 2], ['b', rd, -.3, 1.2, .3, .95, .1, .9, .1, .4], ['b', wh, .35, 1.23, -.1, .9, .1, .8, -.1, -.3], ['s', '#d9964f', .1, 1.28, -.2, .9, .5, .5]]],
  // 2 おかしの国
  candy: ['あめ玉', 'Candy', 1, [['s', '#ff5d8f', 0, .4, 0, .8, .8, .8], ['k', '#ffc2d6', .6, .4, 0, .5, .5, .5, 0, 0, Math.PI / 2], ['k', '#ffc2d6', -.6, .4, 0, .5, .5, .5, 0, 0, -Math.PI / 2], ['t', wh, 0, .4, 0, .82, .4, .82, .5]]],
  maca: ['マカロン', 'Macaron', 1, [['h', '#9bdeac', 0, .42, 0, 1, .7, 1], ['c', wh, 0, .36, 0, .92, .16, .92], ['c', '#9bdeac', 0, .15, 0, 1, .28, 1]]],
  cookie: ['クッキー', 'Cookie', 2, [['c', '#d99a55', 0, .14, 0, 1.3, .28, 1.3], ...ring(6, .38, (x, z, a) => ['s', '#5a3620', x * (.7 + .3 * Math.sin(a * 4)), .28, z, .22, .14, .22]), ['s', '#5a3620', 0, .28, 0, .2, .14, .2]]],
  choco: ['板チョコ', 'Chocolate', 2, [['b', '#5b3420', 0, .14, 0, 1.1, .24, 1.6], ...[-.26, .26].flatMap(x => [-.5, 0, .5].map(z => ['b', '#7a4a2e', x, .28, z, .42, .12, .4])), ['b', rd, 0, .16, .58, 1.16, .3, .55]]],
  lolly: ['ペロペロ', 'Lollipop', 2, [['c', '#ff70a6', 0, 1.15, 0, 1.2, .24, 1.2, Math.PI / 2], ['t', wh, 0, 1.15, .02, 1, .8, 1, Math.PI / 2], ['t', wh, 0, 1.15, .02, .5, .8, .5, Math.PI / 2], ['c', wh, 0, .35, 0, .1, .9, .1]]],
  cup: ['カップケーキ', 'Cupcake', 3, [['f', '#6fb7e9', 0, .4, 0, 1, .8, 1], ['s', '#ffd1e0', 0, .95, 0, 1.2, .55, 1.2], ['s', '#ffd1e0', 0, 1.25, 0, .85, .45, .85], ['s', '#ffd1e0', 0, 1.5, 0, .45, .35, .45], ['s', rd, 0, 1.75, 0, .28, .28, .28]]],
  ice: ['アイス', 'Ice cream', 3, [['f', '#e0a458', 0, .4, 0, .9, .8, .9], ['s', '#fff3d6', -.24, 1.05, 0, .85, .8, .85], ['s', '#ff9ebb', .28, 1.05, .05, .82, .78, .82], ['s', '#9b6a4a', 0, 1.6, 0, .8, .75, .8], ['c', '#d99a55', .3, 2, 0, .12, .7, .12, 0, 0, -.4]]],
  pudd: ['プリン', 'Pudding', 4, [['c', wh, 0, .06, 0, 1.9, .12, 1.9], ['f', '#ffd166', 0, .6, 0, -1.4, 1, 1.4], ['c', '#8a4b20', 0, 1.12, 0, 1.06, .12, 1.06], ['s', wh, 0, 1.3, 0, .55, .4, .55], ['s', rd, 0, 1.55, 0, .3, .3, .3]]],
  roll: ['ロールケーキ', 'Swiss roll', 5, [['c', '#c98d50', 0, .75, 0, 1.5, 2, 1.5, 0, 0, Math.PI / 2], ['c', wh, .98, .75, 0, 1.25, .08, 1.25, 0, 0, Math.PI / 2], ['t', '#c98d50', 1.02, .75, 0, .8, 1, .8, 0, 0, Math.PI / 2], ['s', '#ff9ebb', 0, 1.5, 0, .5, .4, .5], ['s', '#ff9ebb', -.55, 1.5, 0, .5, .4, .5], ['s', '#ff9ebb', .55, 1.5, 0, .5, .4, .5]]],
  house: ['おかしの家', 'Candy house', 6, [['b', '#c98d50', 0, .7, 0, 1.8, 1.4, 1.6], ['b', '#7a4a2e', -.55, 1.72, 0, 1.5, .18, 2, 0, 0, .75], ['b', '#7a4a2e', .55, 1.72, 0, 1.5, .18, 2, 0, 0, -.75], ['b', '#ff70a6', 0, .5, .82, .5, 1, .1], ['b', wh, -.58, .8, .82, .36, .4, .08], ['b', wh, .58, .8, .82, .36, .4, .08], ...[-.8, -.4, 0, .4, .8].map((z, i) => ['s', [rd, yl, '#7bdff2'][i % 3], 0, 2.25, z, .3, .3, .3])]],
  // 3 おすしの台所
  tama: ['たまご', 'Egg sushi', 1, [['b', wh, 0, .2, 0, 1.1, .4, .6], ['b', yl, 0, .5, 0, 1.2, .24, .64], ['b', '#1f3b2c', 0, .38, 0, .2, .62, .7]]],
  tuna: ['まぐろ', 'Tuna sushi', 1, [['b', wh, 0, .2, 0, 1.1, .4, .6], ['s', '#d8344a', 0, .46, 0, 1.35, .32, .72], ['b', '#f7a6ae', -.25, .61, 0, .05, .03, .5, 0, .4], ['b', '#f7a6ae', .1, .62, 0, .05, .03, .5, 0, .4]]],
  maki: ['のりまき', 'Sushi roll', 2, [['c', '#1f3b2c', 0, .4, 0, 1, .8, 1], ['c', wh, 0, .42, 0, .88, .8, .88], ['b', '#79c267', -.14, .8, 0, .2, .1, .2], ['b', yl, .14, .8, .08, .2, .1, .2], ['b', rd, 0, .8, -.17, .2, .1, .2]]],
  onig: ['おにぎり', 'Rice ball', 2, [['f', wh, 0, .55, 0, 1.3, 1.1, .7, Math.PI], ['s', wh, 0, 1, 0, .6, .5, .6], ['s', wh, -.45, .25, 0, .6, .5, .66], ['s', wh, .45, .25, 0, .6, .5, .66], ['b', '#1f3b2c', 0, .3, 0, .62, .6, .76]]],
  ebi: ['えび', 'Shrimp sushi', 2, [['b', wh, 0, .2, 0, 1.2, .4, .6], ['s', '#ff9b71', 0, .5, 0, 1.4, .34, .7], ['b', wh, -.2, .64, 0, .1, .05, .55], ['b', wh, .15, .64, 0, .1, .05, .5], ['k', rd, .82, .5, 0, .5, .4, .2, 0, 0, Math.PI / 2]]],
  shoyu: ['しょうゆ', 'Soy sauce', 3, [['c', '#3b2116', 0, .5, 0, .85, 1, .85], ['f', '#3b2116', 0, 1.12, 0, .4, .3, .4, Math.PI], ['c', rd, 0, 1.38, 0, .42, .3, .42], ['c', wh, 0, .5, 0, .88, .45, .88]]],
  tea: ['ゆのみ', 'Tea cup', 3, [['f', '#6b8f9c', 0, .5, 0, 1, 1, 1], ['c', '#9bbf5a', 0, .97, 0, .92, .08, .92], ['t', wh, 0, .7, 0, 1, .5, 1]]],
  pan: ['フライパン', 'Frying pan', 4, [['c', dk, 0, .14, 0, 1.7, .28, 1.7], ['t', '#4a4644', 0, .32, 0, 1.7, .7, 1.7], ['b', '#8a4b20', 1.35, .35, 0, 1.2, .14, .24], ['s', wh, 0, .32, 0, 1, .12, .9], ['s', yl, .05, .42, 0, .42, .3, .42]]],
  kettle: ['やかん', 'Kettle', 5, [['s', '#f2c14e', 0, .7, 0, 1.7, 1.35, 1.7], ['c', '#f2c14e', 0, 1.36, 0, .8, .16, .8], ['s', dk, 0, 1.52, 0, .24, .24, .24], ['f', '#f2c14e', .95, .95, 0, .3, .9, .3, 0, 0, -.9], ['t', dk, 0, 1.45, 0, 1.4, .8, 1.4, Math.PI / 2]]],
  boat: ['ふなもり', 'Sushi boat', 6, [['f', wd, 0, .4, 0, 2.6, .7, 1.2], ['k', wd, 1.45, .62, 0, .8, 1, .6, 0, 0, -1.2], ['b', '#e8c48c', 0, .75, 0, 2.2, .06, .95], ...[-.8, -.35, .1, .55].flatMap((x, i) => [-.24, .24].map(z => ['b', [rd, yl, '#ff9b71', wh][(i + (z > 0 ? 1 : 0)) % 4], x, .92, z, .36, .26, .36])), ['c', wd, -1, 1.3, 0, .08, 1.3, .08], ['b', rd, -.75, 1.65, 0, .5, .36, .04]]],
  // 4 つくえの上
  clip: ['クリップ', 'Paper clip', 1, [['t', '#5fa8ff', 0, .1, 0, .6, .7, 1.2], ['t', '#5fa8ff', 0, .16, .1, .36, .7, .8]]],
  eras: ['けしゴム', 'Eraser', 1, [['b', wh, 0, .25, 0, 1.2, .5, .62], ['b', bl, .2, .25, 0, .85, .54, .66], ['b', wh, .2, .25, 0, .2, .56, .68]]],
  dice: ['サイコロ', 'Dice', 2, [['b', wh, 0, .5, 0, 1, 1, 1], ['s', rd, 0, 1, 0, .3, .1, .3], ...[[-.25, -.25], [.25, .25]].map(([x, y]) => ['s', dk, x, .5 + y, .5, .18, .18, .08]), ...[[-.25, -.25], [.25, .25], [0, 0]].map(([z, y]) => ['s', dk, .5, .5 + y, z, .08, .18, .18])]],
  pencil: ['えんぴつ', 'Pencil', 2, [['c', g, 0, .2, 0, .36, 1.6, .36, 0, 0, Math.PI / 2], ['k', cr, 1, .2, 0, .36, .42, .36, 0, 0, -Math.PI / 2], ['k', dk, 1.13, .2, 0, .15, .17, .15, 0, 0, -Math.PI / 2], ['c', yl, -.85, .2, 0, .38, .14, .38, 0, 0, Math.PI / 2]]],
  stamp: ['はんこ', 'Stamp', 2, [['c', rd, 0, .1, 0, .9, .2, .9], ['c', wd, 0, .4, 0, .8, .5, .8], ['f', wd, 0, .8, 0, .35, .4, .35], ['s', wd, 0, 1.15, 0, .6, .55, .6]]],
  tape: ['セロテープ', 'Sticky tape', 3, [['t', '#58c4dd', 0, .62, 0, 1.1, 2.6, 1.1, Math.PI / 2], ['b', '#22577a', 0, .22, 0, 1.6, .44, .5], ['b', gy, .8, .46, 0, .1, .2, .46]]],
  mug: ['マグカップ', 'Mug', 3, [['c', '#ff6b6b', 0, .5, 0, 1, 1, 1], ['c', '#5a3620', 0, 1, 0, .84, .04, .84], ['t', '#ff6b6b', .58, .5, 0, .62, 1, .62, Math.PI / 2]]],
  book: ['ほん', 'Book', 4, [['b', '#22577a', 0, .1, 0, 1.6, .1, 1.2], ['b', cr, .03, .28, 0, 1.5, .28, 1.1], ['b', '#22577a', 0, .46, 0, 1.6, .1, 1.2], ['b', '#22577a', -.78, .28, 0, .1, .42, 1.2], ['b', yl, .1, .52, 0, .7, .03, .3]]],
  globe: ['ちきゅうぎ', 'Globe', 5, [['c', wd, 0, .1, 0, 1.2, .2, 1.2], ['c', gy, 0, .4, 0, .16, .5, .16], ['s', '#3fa7d6', 0, 1.3, 0, 1.5, 1.5, 1.5], ['s', '#7bc950', .3, 1.5, .42, .8, .7, .6], ['s', '#7bc950', -.45, 1.1, .3, .6, .8, .6], ['s', '#7bc950', 0, 1.3, -.5, .9, .8, .55], ['t', gy, 0, 1.3, 0, 1.8, .5, 1.8, Math.PI / 2, 0, .4]]],
  lamp: ['スタンド', 'Desk lamp', 6, [['c', dk, 0, .1, 0, 1.5, .2, 1.5], ['c', gy, -.2, .95, 0, .14, 1.8, .14, 0, 0, .3], ['c', gy, .05, 2.1, 0, .14, 1.3, .14, 0, 0, -1], ['f', '#ffb703', .75, 2.15, 0, -1.3, .7, 1.3, 0, 0, .3], ['s', '#fff8d6', .85, 1.9, 0, .55, .5, .55], ['s', dk, -.45, 1.8, 0, .28, .28, .28]]],
  // 5 おもちゃばこ
  block: ['ブロック', 'Block', 1, [['b', bl, 0, .32, 0, 1, .6, 1], ...[-.24, .24].flatMap(x => [-.24, .24].map(z => ['c', '#6aa6ff', x, .68, z, .3, .16, .3]))]],
  marb: ['ビー玉', 'Marble', 1, [['s', '#7bdff2', 0, .5, 0, 1, 1, 1], ['s', '#ef476f', 0, .5, 0, .5, 1.02, .24, 0, .5, .4]]],
  duck: ['アヒル', 'Rubber duck', 2, [['s', yl, 0, .42, 0, 1.2, .8, .9], ['s', yl, .35, 1, 0, .7, .68, .7], ['s', or, .74, .95, 0, .34, .16, .36], ['s', dk, .56, 1.12, .24, .11, .13, .11], ['s', dk, .56, 1.12, -.24, .11, .13, .11], ['k', yl, -.6, .62, 0, .4, .5, .4, 0, 0, 1]]],
  top: ['こま', 'Spinning top', 2, [['k', rd, 0, .35, 0, 1.2, .7, 1.2, Math.PI], ['c', yl, 0, .76, 0, 1.22, .14, 1.22], ['c', rd, 0, .88, 0, .8, .12, .8], ['c', wd, 0, 1.12, 0, .16, .5, .16]]],
  mini: ['ミニカー', 'Toy car', 2, [['b', rd, 0, .38, 0, 1.6, .4, .8], ['b', '#bfe6ff', -.08, .7, 0, .85, .36, .68], ['b', rd, -.08, .88, 0, .8, .08, .66], ...[-.5, .5].flatMap(x => [-.4, .4].map(z => ['c', dk, x, .2, z, .4, .16, .4, Math.PI / 2])), ['s', yl, .8, .42, .25, .1, .14, .16], ['s', yl, .8, .42, -.25, .1, .14, .16]]],
  robot: ['ロボット', 'Robot', 3, [['b', gy, 0, .85, 0, .9, .8, .6], ['b', '#7fb7d9', 0, 1.52, 0, .7, .5, .55], ['s', yl, -.17, 1.56, .28, .18, .18, .1], ['s', yl, .17, 1.56, .28, .18, .18, .1], ['b', dk, -.25, .24, 0, .3, .48, .42], ['b', dk, .25, .24, 0, .3, .48, .42], ['c', rd, -.6, .85, 0, .2, .75, .2], ['c', rd, .6, .85, 0, .2, .75, .2], ['s', rd, 0, 1.95, 0, .18, .18, .18], ['c', gy, 0, 1.82, 0, .06, .2, .06]]],
  drum: ['たいこ', 'Drum', 3, [['c', '#e5383b', 0, .4, 0, 1.3, .75, 1.3], ['t', yl, 0, .78, 0, 1.34, .7, 1.34], ['t', yl, 0, .06, 0, 1.34, .7, 1.34], ['c', wh, 0, .8, 0, 1.22, .06, 1.22], ['c', wd, .1, .95, .2, .1, 1, .1, Math.PI / 2, .3], ['c', wd, -.2, .95, .1, .1, 1, .1, Math.PI / 2, -.4]]],
  train: ['きかんしゃ', 'Steam engine', 4, [['b', dk, 0, .3, 0, 2, .26, .8], ['c', '#2a9d8f', .3, .75, 0, .75, 1.2, .75, 0, 0, Math.PI / 2], ['b', '#e76f51', -.6, .95, 0, .75, 1.1, .85], ['b', dk, -.6, 1.55, 0, .95, .12, 1], ['f', dk, .65, 1.3, 0, .3, .5, .3], ...[-.65, 0, .65].flatMap(x => [-.42, .42].map(z => ['c', rd, x, .24, z, .48, .12, .48, Math.PI / 2])), ['s', yl, .95, .78, 0, .16, .28, .28]]],
  rocket: ['ロケット', 'Rocket', 5, [['c', wh, 0, 1.2, 0, .9, 1.6, .9], ['k', rd, 0, 2.4, 0, .9, .85, .9], ['s', '#7bdff2', 0, 1.5, .4, .42, .42, .2], ['t', gy, 0, 1.5, .43, .46, .6, .46, Math.PI / 2], ...ring(3, .55, (x, z, a) => ['b', rd, x, .5, z, .7, .9, .12, 0, -a]), ['f', dk, 0, .3, 0, -.7, .3, .7]]],
  castle: ['おしろ', 'Toy castle', 6, [['b', '#cdb4db', 0, .7, 0, 1.7, 1.4, 1.3], ...[-.85, .85].flatMap(x => [-.6, .6].map(z => ['c', '#e2cfea', x, .95, z, .55, 1.9, .55])), ...[-.85, .85].flatMap(x => [-.6, .6].map(z => ['k', bl, x, 2.2, z, .7, .75, .7])), ['c', '#e2cfea', 0, 1.8, 0, .7, 1.2, .7], ['k', '#ff70a6', 0, 2.8, 0, .9, 1, .9], ['b', br, 0, .45, .67, .5, .9, .08], ['s', yl, 0, 3.35, 0, .16, .16, .16]]],
  // 6 うみべ
  shell: ['かいがら', 'Seashell', 1, [['h', '#ffd6c2', 0, .1, 0, 1, .7, .9], ...[-.3, -.1, .1, .3].map(x => ['s', '#ff9e80', x, .24, .02, .07, .42, .82]), ['s', '#ffb59a', 0, .12, -.42, .4, .22, .2]]],
  star: ['ひとで', 'Starfish', 1, [...ring(5, .36, (x, z, a) => ['s', or, x, .16, z, .8, .28, .36, 0, -a]), ['s', '#ffb45e', 0, .24, 0, .4, .22, .4]]],
  crab: ['かに', 'Crab', 2, [['s', '#e63946', 0, .38, 0, 1.2, .56, .85], ['s', wh, -.2, .76, .25, .22, .28, .2], ['s', wh, .2, .76, .25, .22, .28, .2], ['s', dk, -.2, .8, .34, .1, .13, .08], ['s', dk, .2, .8, .34, .1, .13, .08], ['s', '#e63946', -.75, .55, .4, .42, .36, .4], ['s', '#e63946', .75, .55, .4, .42, .36, .4], ...[-.55, .55].flatMap(x => [-.35, -.05, .22].map(z => ['c', '#c22f3b', x * 1.15, .2, z, .1, .5, .1, 0, 0, x > 0 ? .9 : -.9]))]],
  coco: ['ココナツ', 'Coconut', 2, [['s', '#6b4226', 0, .5, 0, 1, 1, 1], ['c', wh, .05, .95, 0, .5, .08, .5], ['c', pk, .16, 1.2, 0, .08, .7, .08, 0, 0, -.3], ['k', bl, -.16, 1.2, 0, .5, .24, .5, 0, 0, .3]]],
  bucket: ['バケツ', 'Bucket', 3, [['f', '#ff5d8f', 0, .5, 0, 1, 1, 1], ['c', '#ecd29a', 0, .98, 0, .9, .12, .9], ['t', yl, 0, 1, 0, 1.04, .5, 1.04], ['t', wh, 0, 1.05, 0, 1, .5, 1, Math.PI / 2], ['b', bl, .22, 1.3, 0, .12, .8, .1, 0, 0, -.3]]],
  ball: ['ビーチボール', 'Beach ball', 3, [['s', wh, 0, .75, 0, 1.5, 1.5, 1.5], ...[[rd, 0], [yl, 1.05], [bl, 2.1]].map(([c, a]) => ['s', c, 0, .75, 0, .72, 1.52, 1.52, 0, a])]],
  float: ['うきわ', 'Swim ring', 4, [['t', '#ff6b6b', 0, .3, 0, 1.6, 1.35, 1.6], ...ring(6, .65, (x, z, a) => ['s', wh, x, .32, z, .42, .5, .34, 0, -a + Math.PI / 2])]],
  yacht: ['ヨット', 'Sail boat', 5, [['f', wh, 0, .35, 0, 2, .6, .9], ['b', bl, 0, .64, 0, 1.9, .08, .86], ['c', wd, 0, 1.6, 0, .1, 2.1, .1], ['k', '#ff9ebb', .42, 1.65, 0, .85, 1.8, .06], ['k', wh, -.36, 1.5, 0, .7, 1.4, .06]]],
  paras: ['パラソル', 'Parasol', 6, [['c', wh, 0, 1.2, 0, .12, 2.4, .12], ['h', '#ffb703', 0, 2.1, 0, 2.5, 1.3, 2.5], ...ring(4, .62, (x, z, a) => ['s', wh, x, 2.4, z, 1.15, .66, .5, 0, -a]), ['s', rd, 0, 2.85, 0, .22, .22, .22], ['b', '#58c4dd', .4, .1, .2, 1.6, .14, .8]]],
  // 7 はたけ
  tomato: ['トマト', 'Tomato', 1, [['s', '#ef3e36', 0, .42, 0, 1, .84, 1], ...ring(5, .16, (x, z, a) => ['s', g, x, .84, z, .36, .07, .12, 0, -a])]],
  carrot: ['にんじん', 'Carrot', 1, [['k', or, 0, .28, 0, .55, 1.3, .55, 0, 0, -Math.PI / 2], ...[-.25, 0, .25].map(z => ['s', g, -.95, .34, z * .8, .7, .16, .16, 0, z * 1.6])]],
  nasu: ['なす', 'Aubergine', 2, [['s', '#5a2a82', .15, .36, 0, 1.2, .7, .7], ['s', '#5a2a82', -.3, .36, 0, .8, .52, .52], ['k', g, -.72, .38, 0, .5, .4, .5, 0, 0, -Math.PI / 2], ['c', g, -.95, .4, 0, .1, .3, .1, 0, 0, Math.PI / 2]]],
  corn: ['とうもろこし', 'Sweetcorn', 2, [['s', yl, 0, .75, 0, .62, 1.5, .62], ...ring(8, .27, (x, z) => ['s', '#ffe27a', x, .85, z, .12, 1, .12]), ['k', g, -.22, .5, 0, .5, 1, .45, 0, 0, .2], ['k', g, .22, .5, 0, .5, 1, .45, 0, 0, -.2]]],
  chick: ['ひよこ', 'Chick', 2, [['s', '#ffe15a', 0, .42, 0, .95, .84, .9], ['s', '#ffe15a', .16, .95, 0, .7, .66, .66], ['k', or, .55, .92, 0, .16, .26, .16, 0, 0, -Math.PI / 2], ['s', dk, .4, 1.05, .2, .1, .12, .1], ['s', dk, .4, 1.05, -.2, .1, .12, .1], ['s', '#ffd02e', -.1, .5, .44, .5, .34, .14], ['s', '#ffd02e', -.1, .5, -.44, .5, .34, .14]]],
  pump: ['かぼちゃ', 'Pumpkin', 3, [...ring(8, .32, (x, z, a) => ['s', a % 1.5 < .8 ? '#f28322' : '#e87414', x, .55, z, .85, 1.02, .5, 0, -a]), ['c', g, 0, 1.1, 0, .16, .34, .16, .2]]],
  hen: ['にわとり', 'Hen', 3, [['s', wh, 0, .62, 0, 1.3, .95, .95], ['s', wh, .5, 1.2, 0, .6, .75, .55], ['s', rd, .52, 1.62, 0, .4, .3, .12], ['k', yl, .88, 1.2, 0, .18, .3, .18, 0, 0, -Math.PI / 2], ['s', dk, .72, 1.3, .2, .1, .12, .08], ['s', dk, .72, 1.3, -.2, .1, .12, .08], ['s', '#e9ded0', -.7, 1, 0, .5, .8, .4, 0, 0, .5], ['c', or, .1, .1, .2, .08, .24, .08], ['c', or, .1, .1, -.2, .08, .24, .08]]],
  hay: ['ほしくさ', 'Hay bale', 4, [['c', '#e6b84d', 0, .75, 0, 1.5, 1.3, 1.5, Math.PI / 2], ['t', '#b9862c', 0, .75, .66, 1, .5, 1, Math.PI / 2], ['t', '#b9862c', 0, .75, .66, .5, .5, .5, Math.PI / 2], ['t', wh, 0, .75, 0, 1.53, .35, 1.53, Math.PI / 2]]],
  cart: ['にぐるま', 'Farm cart', 5, [['b', wd, 0, .75, 0, 2, .14, 1.2], ['b', '#a86e38', 0, 1, .6, 2, .4, .1], ['b', '#a86e38', 0, 1, -.6, 2, .4, .1], ['c', br, .2, .5, .72, 1, .1, 1, Math.PI / 2], ['c', br, .2, .5, -.72, 1, .1, 1, Math.PI / 2], ...ring(6, .4, (x, z, a) => ['s', [g, or, rd][Math.round(a) % 3], x * 1.4, 1.05, z * .8, .6, .55, .6])]],
  tract: ['トラクター', 'Tractor', 6, [['b', rd, .5, .95, 0, 1.3, .7, .8], ['b', rd, -.5, .8, 0, .9, .5, .9], ['b', '#bfe6ff', -.5, 1.55, 0, .8, .9, .85], ['b', rd, -.5, 2.05, 0, 1, .12, 1.05], ['c', dk, -.55, .6, .68, 1.2, .36, 1.2, Math.PI / 2], ['c', dk, -.55, .6, -.68, 1.2, .36, 1.2, Math.PI / 2], ['c', dk, .8, .36, .55, .72, .28, .72, Math.PI / 2], ['c', dk, .8, .36, -.55, .72, .28, .72, Math.PI / 2], ...[-.88, .88].map(z => ['c', yl, -.55, .6, z, .5, .06, .5, Math.PI / 2]), ['c', gy, .75, 1.6, 0, .12, .7, .12]]],
  // 8 夏まつり
  yoyo: ['ヨーヨー', 'Water yo-yo', 1, [['s', '#ff5d8f', 0, .45, 0, .9, .9, .9], ['t', wh, 0, .5, 0, .92, .4, .92, .3], ['t', yl, 0, .35, 0, .86, .4, .86, -.2], ['c', wh, 0, 1.02, 0, .07, .3, .07]]],
  tako: ['たこやき', 'Takoyaki', 1, [['s', '#c97b36', 0, .42, 0, .95, .86, .95], ['s', '#5a2d14', 0, .64, 0, .8, .5, .8], ['b', wh, 0, .88, 0, .6, .06, .1, 0, .5], ['s', g, .15, .88, .1, .1, .06, .1], ['s', g, -.15, .88, -.1, .1, .06, .1]]],
  fan: ['うちわ', 'Paper fan', 2, [['c', '#3a86ff', 0, 1.05, 0, 1.2, .1, 1.1, Math.PI / 2], ['s', wh, 0, 1.05, .06, .5, .5, .08], ['b', wd, 0, .3, 0, .14, .7, .1]]],
  fish: ['きんぎょ', 'Goldfish bag', 2, [['s', '#bdeaff', 0, .5, 0, 1, 1, .9], ['s', '#ff6b35', 0, .52, .32, .55, .34, .34], ['k', '#ff6b35', -.32, .52, .36, .36, .36, .1, 0, 0, -Math.PI / 2], ['k', '#e4f7ff', 0, 1.12, 0, .45, .5, .45, Math.PI], ['t', rd, 0, 1, 0, .26, .7, .26]]],
  apam: ['りんごあめ', 'Candy apple', 2, [['s', '#d90429', 0, .45, 0, 1, .9, 1], ['s', '#ff8fa3', .2, .68, .25, .22, .18, .12], ['c', wd, 0, 1.2, 0, .1, .9, .1]]],
  kaki: ['かきごおり', 'Shaved ice', 3, [['f', '#58c4dd', 0, .4, 0, 1, .8, 1], ['s', wh, 0, 1.05, 0, 1.2, 1, 1.2], ['s', '#ff5d8f', 0, 1.3, 0, .92, .68, .92], ['b', '#7bdff2', .4, 1.5, 0, .1, .8, .1, 0, 0, -.4]]],
  chochin: ['ちょうちん', 'Paper lantern', 3, [['s', '#ff4d3d', 0, .8, 0, 1.15, 1.35, 1.15], ['c', dk, 0, .14, 0, .6, .2, .6], ['c', dk, 0, 1.46, 0, .6, .2, .6], ...[.45, .8, 1.15].map(y => ['t', '#ffb3a3', 0, y, 0, y === .8 ? 1.16 : 1, .3, y === .8 ? 1.16 : 1])], 1],
  taiko: ['わだいこ', 'Festival drum', 4, [['s', '#a4161a', 0, .95, 0, 1.6, 1.5, 1.3, 0, 0, 0], ['c', cr, 0, .95, .58, 1.2, .16, 1.2, Math.PI / 2], ['t', dk, 0, .95, .6, 1.24, .6, 1.24, Math.PI / 2], ['b', br, -.55, .25, 0, .18, .5, 1.2], ['b', br, .55, .25, 0, .18, .5, 1.2]]],
  mikoshi: ['みこし', 'Portable shrine', 5, [['b', br, 0, .45, .45, 2.4, .14, .14], ['b', br, 0, .45, -.45, 2.4, .14, .14], ['b', '#ffd166', 0, .75, 0, 1.1, .5, 1.1], ['b', rd, 0, 1.2, 0, .8, .5, .8], ['f', dk, 0, 1.68, 0, 1.6, .45, 1.6, Math.PI], ['s', '#ffd166', 0, 2.1, 0, .36, .44, .36], ...[-.7, .7].flatMap(x => [-.7, .7].map(z => ['s', '#ffd166', x, 1.5, z, .2, .2, .2]))]],
  yatai: ['やたい', 'Food stall', 6, [['b', wd, 0, .5, 0, 2, 1, 1.3], ...[-.92, .92].flatMap(x => [-.55, .55].map(z => ['c', br, x, 1.4, z, .1, 1.8, .1])), ['b', rd, 0, 2.3, 0, 2.3, .16, 1.7], ...[-.75, -.25, .25, .75].map((x, i) => ['b', i % 2 ? wh : rd, x, 2.05, .8, .5, .4, .06]), ['s', '#ff4d3d', 1, 1.8, .85, .36, .46, .36], ['s', '#ff4d3d', -1, 1.8, .85, .36, .46, .36], ...[-.6, -.2, .2, .6].map(x => ['s', '#c97b36', x, 1.08, .3, .3, .28, .3])], 1],
  // どの世界にも出るもの
  bomb: ['ばくだん', 'Bomb', 2, [['s', '#2b2d42', 0, .5, 0, 1, 1, 1], ['c', gy, 0, 1.02, 0, .3, .16, .3], ['c', wd, .08, 1.2, 0, .07, .3, .07, 0, 0, -.4], ['s', '#ffd166', .16, 1.38, 0, .2, .2, .2], ['s', rd, 0, .5, .46, .46, .46, .14]]],
  lid: ['ガラスのふた', 'Glass cover', 4, [['h', '#d9f3ff', 0, .1, 0, 2, 2.2, 2], ['t', '#ffd166', 0, .1, 0, 2.04, .5, 2.04], ['s', '#ffd166', 0, 1.28, 0, .26, .26, .26]], 2],
};
const ITEMS = {}; Object.keys(I).forEach(k => { const [ja, en, c, parts, fx] = I[k]; ITEMS[k] = { k, ja, en, c, r: RAD[c], parts, glow: fx === 1, glass: fx === 2, run: /^(crab|chick|hen|mini)$/.test(k) }; });
// 世界。t：小さい順に 10種（ごほうびの 大物が さいご）。pic：9ステージ目の 絵（1文字 = 1こ）
const WORLDS = [
  { id: 'picnic', ja: 'ピクニック', en: 'Picnic', t: ['berry', 'cherry', 'apple', 'sand', 'juice', 'donut', 'pot', 'melon', 'cake', 'basket'], pic: ['..222.222..', '...2222....', '.111111111.', '11101110111', '11111111111', '11011101110', '.111111111.', '.110111011.', '..1111111..', '...11011...', '....111....', '.....1.....'] },
  { id: 'sweets', ja: 'おかしの国', en: 'Land of Sweets', t: ['candy', 'maca', 'cookie', 'choco', 'lolly', 'cup', 'ice', 'pudd', 'roll', 'house'], pic: ['..00...00..', '.0110.0110.', '01111011110', '01111111110', '01111111110', '01111111110', '.011111110.', '..0111110..', '...01110...', '....010....', '.....0.....'] },
  { id: 'sushi', ja: 'おすしの台所', en: 'Sushi Kitchen', t: ['tama', 'tuna', 'maki', 'onig', 'ebi', 'shoyu', 'tea', 'pan', 'kettle', 'boat'], pic: ['...........', '0....11111.', '00..1111111', '000111112.1', '00011111111', '00011111111', '000111111.1', '00..1111111', '0....11111.', '......0....'] },
  { id: 'desk', ja: 'つくえの上', en: 'On the Desk', t: ['clip', 'eras', 'dice', 'pencil', 'stamp', 'tape', 'mug', 'book', 'globe', 'lamp'], pic: ['........00.', '.......0110', '......01110', '.....01110.', '....01110..', '...01110...', '..01110....', '.01110.....', '01110......', '0110.......', '220........'] },
  { id: 'toys', ja: 'おもちゃばこ', en: 'Toy Box', t: ['block', 'marb', 'duck', 'top', 'mini', 'robot', 'drum', 'train', 'rocket', 'castle'], pic: ['.....0.....', '....000....', '....010....', '00001110000', '.011111110.', '..0111110..', '..0111110..', '.011101110.', '.0110.0110.', '010.....010', '0.........0'] },
  { id: 'beach', ja: 'うみべ', en: 'Seaside', t: ['shell', 'star', 'crab', 'coco', 'bucket', 'ball', 'float', 'yacht', 'paras', 'paras'], pic: ['11.......11', '1.1.....1.1', '111.....111', '.1..2.2..1.', '.1.11111.1.', '..1111111..', '11111111111', '..1111111..', '11.11111.11', '..1.....1..', '.1.......1.'] },
  { id: 'farm', ja: 'はたけ', en: 'Farm', t: ['tomato', 'carrot', 'nasu', 'corn', 'chick', 'pump', 'hen', 'hay', 'cart', 'tract'], pic: ['..2.222.2..', '..2222222..', '...22222...', '..1111111..', '..1111111..', '..1100111..', '...11111...', '...11001...', '...11111...', '....111....', '....111....', '.....1.....'] },
  { id: 'fest', ja: '夏まつり', en: 'Summer Festival', t: ['yoyo', 'tako', 'fan', 'fish', 'apam', 'kaki', 'chochin', 'taiko', 'mikoshi', 'yatai'], pic: ['....222....', '...00000...', '..0111110..', '.000000000.', '.011111110.', '.000000000.', '.011111110.', '.000000000.', '..0111110..', '...00000...', '....222....', '.....2.....'] },
];
WORLDS[5].t[8] = 'yacht'; WORLDS[5].t[7] = 'float'; WORLDS[5].t[6] = 'bucket'; WORLDS[5].t[4] = 'coco'; WORLDS[5].t[3] = 'crab'; WORLDS[5].t[2] = 'star';
WORLDS[5].t = ['shell', 'star', 'crab', 'coco', 'coco', 'bucket', 'ball', 'float', 'yacht', 'paras'];
const N = 80, KIND = ['patch', 'rings', 'spiral', 'tower', 'lid', 'move', 'big', 'bomb', 'pic', 'giant'];
const KNAME = { patch: ['ずらりと ならぶ', 'In Neat Rows'], rings: ['ぐるりと 輪', 'Round and Round'], spiral: ['うずまきの 道', 'The Spiral Path'], tower: ['つみあげ タワー', 'Stacked High'], lid: ['ガラスの ふた', 'Under Glass'], move: ['うごく ごちそう', 'On the Move'], big: ['大物を ねらえ', 'Go for the Big Ones'], bomb: ['ばくだんに 注意', 'Mind the Bombs'], pic: ['ならべた 絵', 'A Picture to Eat'], giant: ['いちばん 大きいもの', 'The Biggest of All'] };
function rng(s) { let a = (s * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function stage(i) {
  const w = Math.floor(i / 10), k = i % 10, W = WORLDS[w], T = W.t, q = rng(i + 101), kind = KIND[k];
  const X = 13.5 + w * 0.4 + (k > 5 ? 1 : 0), Z = 18.5 + w * 0.6 + (k > 5 ? 1.5 : 0), its = [], goals = [];
  const start = [0, Z - 2.2];
  const free = (x, z, r, pad) => Math.abs(x) <= X - r && Math.abs(z) <= Z - r && Math.hypot(x - start[0], z - start[1]) > r + 1.1 && its.every(o => o.on != null || Math.hypot(o.x - x, o.z - z) > (o.r + r) * (pad || 0.96));
  const put = (t, x, z, o) => { its.push(Object.assign({ t, r: ITEMS[t].r, x, z, y: 0, a: (o && o.a != null) ? o.a : q() * 6.28 }, o)); return its.length - 1; };
  const tryPut = (t, x, z, o) => free(x, z, ITEMS[t].r, o && o.pad) ? put(t, x, z, o) : -1;
  const fill = (t, n, o) => { let c = 0; for (let j = 0; j < n * 60 && c < n; j++) { const r = ITEMS[t].r; if (tryPut(t, (q() * 2 - 1) * (X - r), (q() * 2 - 1) * (Z - r), o) >= 0) c++; } return c; };
  const stack = (t, x, z, n, mix) => { if (!free(x, z, ITEMS[t].r)) return; let p = put(t, x, z), y = hOf(t); for (let j = 1; j < n; j++) { const u = mix ? mix[j % mix.length] : t; p = put(u, x + (q() - .5) * .12, z + (q() - .5) * .12, { y, on: p }); y += hOf(u); } };
  const grid = (t, cx, cz, nx, nz, o) => { const d = ITEMS[t].r * 2.12; for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) tryPut(t, cx + (a - (nx - 1) / 2) * d, cz + (b - (nz - 1) / 2) * d, Object.assign({ a: o && o.turn ? (a + b) * .5 : 0 }, o)); };
  const goal = (t, n) => { const have = its.filter(o => o.t === t).length; n = Math.min(n, have); const g = goals.find(g => g[0] === t); if (g) g[1] = Math.max(g[1], n); else if (n > 0) goals.push([t, n]); };
  // どのステージも：手もとには 小さいもの、奥に 大きいもの
  const h = (w >> 1); // 世界が 進むほど 多く
  if (kind === 'patch') {
    const c = [[-.5, .6], [.5, .6], [0, .34], [-.55, .12], [.55, .12], [0, -.08], [-.55, -.36], [.55, -.36], [0, -.52], [-.6, -.8], [.6, -.8]].map(p => [p[0] * X, p[1] * Z]);
    const seq = [[0, 9, 7], [1, 9, 7], [0, 9, 5], [2, 7, 6], [3, 7, 6], [1, 9, 5], [4, 6, 5], [5, 5, 4], [2, 7, 4], [6, 4, 4], [5, 4, 3]]; if (w % 2) seq.splice(3, 6, seq[4], seq[3], seq[8], seq[7], seq[6], seq[5]);
    seq.forEach(([t, a, b], j) => grid(T[t], ...c[j], a, b, { turn: w > 2 })); fill(T[7], 3 + h); fill(T[8], 1); fill(T[0], 40); fill(T[1], 20);
    goal(T[0], 70 + w * 3); goal(T[2], 40 + w * 2); goal(T[5], 16 + w); goal(T[6], 8 + h); if (w > 2) goal(T[7], 3);
  } else if (kind === 'rings') {
    put(T[8], 0, -1); let R = 2.6; [[T[6], 0], [T[1], 1], [T[4], 0], [T[7], 2], [T[2], 0], [T[0], 0], [T[5], 1], [T[3], 0], [T[1], 0], [T[0], 0]].forEach(([t, gap], ri) => { const r = ITEMS[t].r; R += r; const n = Math.floor(6.283 * R / (r * 2.2)) - gap * 3; for (let j = 0; j < n; j++) { const a = j / n * 6.283 + ri, o = w > 1 && ri % 2 && R < X - r ? { mv: { cx: 0, cz: -1, rx: R, rz: R, sp: (ri % 4 === 1 ? 1 : -1) * (.1 + w * .012), ph: a } } : {}; tryPut(t, Math.cos(a) * R, -1 + Math.sin(a) * R, Object.assign({ a: -a }, o)); } R += r + .14; });
    fill(T[0], 60); fill(T[1], 40); fill(T[5], 5); goal(T[1], 60); goal(T[3], 30); goal(T[4], 14); goal(T[5], 12 + w); if (w > 1) goal(T[7], 3);
  } else if (kind === 'spiral') {
    const seq = [0, 0, 1, 1, 2, 0, 3, 2, 1, 4, 3, 5, 4, 5, 6, 6, 7]; let a = Math.PI / 2, R = Z - 3; const dir = w % 2 ? 1 : -1;
    for (let j = 0; j < 6000 && R > 3; j++) { const f = 1 - (R - 3) / (Z - 6), t = T[seq[Math.min(seq.length - 1, Math.floor(f * seq.length))]]; for (const e of [0, 1]) { const Q = R - e * ITEMS[t].r * 2.1; if (e && ITEMS[t].c > 2) break; const x = Math.cos(a) * Q * (X - 1.2) / (Z - 2), z = Math.sin(a) * Q; tryPut(t, x, z, { a: -a, pad: 1 }); } a += dir * .02; R -= .0165 * (Z / 18); }
    if (free(0, 0, RAD[5])) put(T[8], 0, 0); fill(T[8], 1); fill(T[0], 50); fill(T[7], 2); goal(T[1], 50); goal(T[3], 20); goal(T[4], 14); goal(T[6], 5 + h); goal(T[8], w > 3 ? 2 : 1);
  } else if (kind === 'tower') {
    grid(T[0], -X * .5, Z * .55, 9, 6); grid(T[1], X * .5, Z * .55, 9, 6); const n = 26 + w * 2; for (let j = 0; j < n; j++) { const x = (q() * 2 - 1) * (X - 1.5), z = -Z * .93 + q() * Z * 1.35, big = j % 3 === 2; stack(T[big ? 5 : j % 3 ? 2 : 3], x, z, big ? 3 + (w > 2 ? 1 : 0) : 4 + (j % 4), big ? [T[5], T[6]] : [T[2], T[3], T[4]]); }
    for (let j = 0; j < 2 + h; j++) { const x = (q() * 2 - 1) * (X - 3), z = -Z * .8 + q() * Z; stack(T[7], x, z, 2, [T[7], T[6]]); } fill(T[1], 60); fill(T[0], 50); fill(T[4], 12); goal(T[2], 34 + w); goal(T[3], 30 + w); goal(T[5], 14 + w); goal(T[6], 6 + h); goal(T[7], 2);
  } else if (kind === 'lid') {
    const n = 8 + w, spots = []; for (let j = 0; j < 900 && spots.length < n; j++) { const x = (q() * 2 - 1) * (X - 2), z = -Z * .9 + q() * Z * 1.35; if (free(x, z, 1.7) && spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 4.2)) { spots.push([x, z]); const L = put('lid', x, z, { a: 0 }), o = spots.length % 2; ring(6, .78, (a, b, an) => put(T[o ? 1 : 0], x + a, z + b, { lid: L, a: an })); put(T[o ? 3 : 2], x, z, { lid: L }); } }
    [[-.5, .62], [.5, .62], [0, .3]].forEach((c, j) => grid(T[[2, 3, 4][j]], c[0] * X, c[1] * Z, 7, 5)); fill(T[2], 50); fill(T[3], 40); fill(T[4], 34); fill(T[5], 22); fill(T[6], 12); fill(T[7], 3); goal(T[0], 6 * (n >> 1) - 4); goal(T[1], 6 * (n >> 1)); goal('lid', n - 1); goal(T[4], 24); goal(T[6], 6);
  } else if (kind === 'move') {
    const run = T.find(t => ITEMS[t].run); [[X * .85, Z * .82, T[1], .12, 60], [X * .7, Z * .68, T[2], -.15, 38], [X * .52, Z * .5, T[4], .18, 26], [X * .33, Z * .32, T[5], -.24, 12]].forEach(([rx, rz, t, sp, m]) => { for (let j = 0; j < m; j++) { const ph = j / m * 6.283; put(t, Math.cos(ph) * rx, -1 + Math.sin(ph) * rz, { mv: { cx: 0, cz: -1, rx, rz, sp: sp * (1 + w * .06), ph } }); } });
    if (run) fill(run, 16); put(T[7], 0, -1); fill(T[7], 2); fill(T[5], 6); fill(T[6], 9); fill(T[3], 24); fill(T[0], 110); goal(T[1], 40); goal(T[2], 30); goal(T[4], 20); if (run && run !== T[2] && run !== T[4]) goal(run, 10); goal(T[5], 10); goal(T[6], 5);
  } else if (kind === 'big') {
    fill(T[8], 4 + h); fill(T[7], 9); fill(T[6], 18); fill(T[5], 18); for (let j = 0; j < 9; j++) grid(T[j % 2], (q() * 2 - 1) * X * .75, (q() * 2 - 1) * Z * .8, 5, 5); fill(T[2], 50); fill(T[3], 50); fill(T[4], 34); fill(T[0], 60); goal(T[6], 14 + w); goal(T[7], 7); goal(T[8], 3 + h);
  } else if (kind === 'bomb') {
    const n = 14 + w * 2; for (let j = 0; j < 900 && its.length < n; j++) { const x = (q() * 2 - 1) * (X - 2.4), z = -Z + 2.4 + q() * (Z * 2 - 7); if (free(x, z, .58) && its.every(o => Math.hypot(o.x - x, o.z - z) > 4.6)) put('bomb', x, z, w > 2 && j % 2 ? { mv: { cx: x, cz: z, rx: 1, rz: 1, sp: .8, ph: 0 } } : {}); }
    its.slice(0, n).forEach((b, j) => { ring(9, 2.15, (a, c, an) => tryPut(T[j % 3], b.x + a, b.z + c, { a: an })); }); fill(T[7], 4); fill(T[5], 18); fill(T[6], 13); fill(T[4], 34); fill(T[3], 34); fill(T[2], 30); fill(T[0], 80); fill(T[1], 40); goal(T[0], 60); goal(T[1], 40); goal(T[4], 22); goal(T[6], 8 + h); goal(T[7], 2);
  } else if (kind === 'pic') {
    const P = W.pic, d = 1.02, m = { 0: T[0], 1: T[1], 2: T[2] }, half = d / 2; P.forEach((row, b) => [...row].forEach((ch, a) => { if (m[ch]) { const px = (a - 5) * d * 2, pz = (b - (P.length - 1) / 2) * d * 2 - 1; if (ch === '2') put(m[ch], px, pz, { a: 0 }); for (const e of ch === '2' ? [] : [-half, half]) for (const f of [-half, half]) put(m[ch], px + e, pz + f, { a: 0 }); } }));
    const c0 = its.filter(o => o.t === T[0]).length, c1 = its.filter(o => o.t === T[1]).length; fill(T[5], 14); fill(T[6], 8); fill(T[7], 2); fill(T[3], 26); fill(T[4], 20); goal(T[0], Math.round(c0 * .95)); goal(T[1], Math.round(c1 * .95)); goal(T[5], 10); goal(T[6], 4 + h);
  } else {
    put(T[9], 0, -Z * .45, { r: RAD[7], a: 0, giant: 1 }); for (let a = 0; a < 14; a++) tryPut(T[4], Math.cos(a / 14 * 6.283) * 5, -Z * .45 + Math.sin(a / 14 * 6.283) * 5); fill(T[8], 8 + h); fill(T[7], 14 + h); fill(T[6], 26); fill(T[5], 26); fill(T[4], 40); fill(T[3], 46); fill(T[2], 46); if (w > 2) fill('bomb', 4 + h, { pad: 1.2 }); fill(T[1], 60); fill(T[0], 90); goal(T[9], 1); goal(T[7], 8);
  }
  const TT = TIMES[i] || 150;
  // いちばん大きい ねらいが 入る大きさまで、ならんでいる品物の 7割で とどくように
  const top = Math.max(...goals.map(([t]) => (kind === 'giant' && t === T[9] ? RAD[7] : ITEMS[t].r))), need = HOLE.findIndex(R => top <= R * 0.96), sum = its.reduce((v, o) => v + (o.giant || o.t === 'bomb' || o.r > HOLE[Math.max(0, need - 1)] * .96 ? 0 : XP[ITEMS[o.t].c]), 0), f = need > 0 ? Math.min(1, sum * (kind === 'giant' ? .95 : .7) / TH[need - 1]) : 1;
  return { i, th: TH.map(v => Math.max(6, Math.round(v * f))), w, k, kind, X, Z, start, its, goals, time: TT, name: { ja: KNAME[kind][0], en: KNAME[kind][1] } };
}
// 積むときの高さ（1段ぶん）：部品の いちばん上 × 半径の 縮尺
const _h = {};
function scaleOf(t) { const P = ITEMS[t]; if (P.sc) return P.sc; let m = 0; P.parts.forEach(p => { const b = p[0] === 'k' || p[0] === 'c' || p[0] === 'f' ? Math.abs(Math.sin(p[10] || 0)) * p[6] / 2 : 0; m = Math.max(m, Math.hypot(p[2], p[4]) * .9 + Math.max(Math.abs(p[5]), p[8] ? 0 : p[7]) / 2 * (b ? .3 : 1) + b * .6); }); P.sc = P.r / m; return P.sc; }
function hOf(t) { if (_h[t]) return _h[t]; let y = 0; ITEMS[t].parts.forEach(p => { y = Math.max(y, p[3] + p[6] / 2 * Math.abs(Math.cos(p[8] || 0)) * Math.abs(Math.cos(p[10] || 0))); }); return (_h[t] = Math.min(y * scaleOf(t), RAD[ITEMS[t].c] * 1.7)); }
let TIMES = []; // 秒。tools/hole-feast.js が ボットの 時間から きめる（下の行）
/*TIMES*/ TIMES = [70, 70, 70, 110, 70, 70, 70, 90, 90, 110, 70, 70, 70, 130, 70, 80, 100, 110, 100, 110, 70, 70, 70, 120, 70, 90, 85, 135, 90, 130, 70, 70, 70, 95, 70, 90, 85, 125, 95, 170, 80, 70, 70, 145, 70, 80, 115, 170, 100, 185, 85, 70, 75, 155, 70, 100, 105, 120, 105, 180, 100, 70, 90, 155, 75, 85, 125, 195, 80, 190, 80, 70, 80, 145, 70, 105, 110, 160, 95, 195];
function create(i, opt) {
  const D = stage(i), S = { D, i, t: 0, left: D.time, x: D.start[0], z: D.start[1], vx: 0, vz: 0, lv: 0, xp: 0, R: HOLE[0], Rv: HOLE[0], its: D.its.map(o => Object.assign({ st: 0, vy: 0, wob: 0, ft: 0 }, o)), goals: D.goals.map(g => ({ t: g[0], n: g[1], c: 0 })), ev: [], over: false, won: false, eaten: 0, combo: 0, comboT: 0, best: 0, mag: 0, big: 0, stun: 0, boost: { mag: 0, big: 0, clock: 0 } };
  S.kids = S.its.map(() => []); S.its.forEach((o, j) => { if (o.on != null) S.kids[o.on].push(j); if (o.lid != null) S.kids[o.lid].push(j); if (o.giant) o.giantR = o.r; }); return S;
}
const fits = (o, R) => o.r <= R * 0.96;
function eat(S, o, j) {
  o.st = 1; o.ft = 0; S.eaten++; const c = ITEMS[o.t].c; S.combo = S.t - S.comboT < 1.1 ? S.combo + 1 : 1; S.comboT = S.t; S.best = Math.max(S.best, S.combo);
  if (o.t === 'bomb') { S.left = Math.max(0.1, S.left - 6); S.stun = 1.6; S.combo = 0; S.ev.push(['bomb', j]); return; }
  S.xp += o.giant ? 200 : XP[c]; const G = S.goals.find(g => g.t === o.t && g.c < g.n); if (G) { G.c++; S.ev.push(['goal', j, S.goals.indexOf(G)]); } else S.ev.push(['eat', j]);
  while (S.lv < TH.length && S.xp >= S.D.th[S.lv]) { S.lv++; S.ev.push(['up', S.lv]); }
  S.kids[j].forEach(c => { const k = S.its[c]; if (k.on === j) { k.on = null; k.st = 2; } if (k.lid === j) k.lid = null; });
  if (S.goals.every(g => g.c >= g.n)) { S.won = true; S.over = true; S.ev.push(['win']); }
}
function step(S, dt, ix, iz) {
  if (S.over) { fall(S, dt); return; }
  S.t += dt; S.left -= dt; if (S.left <= 0) { S.left = 0; S.over = true; S.ev.push(['lose']); return; }
  S.mag = Math.max(0, S.mag - dt); S.big = Math.max(0, S.big - dt); S.stun = Math.max(0, S.stun - dt);
  const lv = Math.min(HOLE.length - 1, S.lv + (S.big ? 1 : 0)), tr = HOLE[lv] * (S.stun ? .78 : 1); S.R = tr; S.Rv += (tr - S.Rv) * Math.min(1, dt * 9);
  const sp = (5 + S.R * 1.05) * (S.stun ? .5 : 1), m = Math.hypot(ix, iz), f = m > 1 ? 1 / m : 1; S.vx += (ix * f * sp - S.vx) * Math.min(1, dt * 14); S.vz += (iz * f * sp - S.vz) * Math.min(1, dt * 14);
  const B = S.D, lim = S.R * .55; S.x = Math.max(-B.X + lim, Math.min(B.X - lim, S.x + S.vx * dt)); S.z = Math.max(-B.Z + lim, Math.min(B.Z - lim, S.z + S.vz * dt));
  for (let j = 0; j < S.its.length; j++) {
    const o = S.its[j]; if (o.st === 1 || o.st === 3) continue;
    if (o.st === 2) { o.vy -= 26 * dt; o.y += o.vy * dt; let floor = 0; if (o.y <= floor) { o.y = floor; o.vy = 0; o.st = 0; S.ev.push(['land', j]); } S.kids[j].forEach(c => { const k = S.its[c]; if (k.on === j) lift(S, c, o.y + hOf(o.t)); }); continue; }
    if (o.mv) { const v = o.mv, a = v.ph + S.t * v.sp; o.x = v.cx + Math.cos(a) * v.rx; o.z = v.cz + Math.sin(a) * v.rz; o.a = -a; }
    if (o.on != null || o.lid != null) continue;
    let dx = S.x - o.x, dz = S.z - o.z, d = Math.hypot(dx, dz) || .001;
    if (ITEMS[o.t].run && !o.mv && d < S.R + 3.4) { const v = 2.1 * dt; o.x = Math.max(-B.X + .7, Math.min(B.X - .7, o.x - dx / d * v)); o.z = Math.max(-B.Z + .7, Math.min(B.Z - .7, o.z - dz / d * v)); o.a = Math.atan2(dz, -dx); o.hop = (o.hop || 0) + dt; }
    if (S.mag && fits(o, S.R) && o.t !== 'bomb' && d < S.R + 4.6) { const v = Math.min(d, 9 * dt); o.mv = null; o.x += dx / d * v; o.z += dz / d * v; dx = S.x - o.x; dz = S.z - o.z; d = Math.hypot(dx, dz) || .001; }
    const ok = fits(o, S.R);
    if (ok && d < Math.max(S.R * .42, S.R - o.r * .42)) eat(S, o, j); else o.wob = !ok && d < S.R + o.r * .45 ? Math.min(1, o.wob + dt * 5) : Math.max(0, o.wob - dt * 4);
    if (S.over) break;
  }
  fall(S, dt);
}
function lift(S, c, y) { const k = S.its[c]; k.y = y; S.kids[c].forEach(e => { if (S.its[e].on === c) lift(S, e, y + hOf(k.t)); }); }
function fall(S, dt) { for (const o of S.its) if (o.st === 1) { o.ft += dt; o.vy -= 24 * dt; o.y += o.vy * dt; const p = Math.min(1, dt * 7); o.x += (S.x - o.x) * p; o.z += (S.z - o.z) * p; if (o.y < -9) o.st = 3; } }
function boost(S, k) { if (S.over) return false; if (k === 'mag') S.mag = 7; else if (k === 'big') S.big = 9; else S.left += 12; return true; }
// ためし用の あそび手：入る物のうち「近くて、あつめるもの・まとまり」を ねらう。k：うまさ（1 = じょうず）
function bot(S) {
  let best = null, bs = -1; const need = {}; S.goals.forEach(g => { if (g.c < g.n) need[g.t] = g.n - g.c; }); const hid = S.its.some(o => o.lid != null && need[o.t]);
  for (const o of S.its) { if (o.st === 1 || o.st === 3 || o.lid != null || o.on != null || o.t === 'bomb' || !fits(o, S.R)) continue; const d = Math.hypot(o.x - S.x, o.z - S.z), c = ITEMS[o.t].c; let v = (XP[c] * (S.lv < 6 ? 1 : .3) + (need[o.t] ? 5 + c * 2 : 0) + (o.t === 'lid' && hid ? 12 : 0) + (S.its.some(k => k.on != null && S.its[k.on] === o && need[k.t]) ? 4 : 0)) / (d + 1.2); if (v > bs) { bs = v; best = o; } }
  if (!best) return [Math.sin(S.t), Math.cos(S.t)]; let dx = best.x - S.x, dz = best.z - S.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
  for (const o of S.its) if (o.t === 'bomb' && !o.st) { const ex = S.x - o.x, ez = S.z - o.z, e = Math.hypot(ex, ez), m = S.R + .55; if (e < m) { const f = (m - e) * 5 / (e || 1); dx += ex * f; dz += ez * f; } }
  return [dx, dz];
}
const stars = (S) => !S.won ? 0 : S.left >= S.D.time * .4 ? 3 : S.left >= S.D.time * .2 ? 2 : 1;
function readSave(raw) { let d = null; try { d = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { d = null; } d = d && typeof d === 'object' && !Array.isArray(d) ? d : {}; const n = (v, a, b) => { v = Math.floor(Number(v)); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }, a = Array.isArray(d.s) ? d.s : [], b = d.b && typeof d.b === 'object' ? d.b : {}; return { v: 1, s: Array.from({ length: N }, (_, i) => n(a[i], 0, 3)), b: { mag: b.mag == null ? 2 : n(b.mag, 0, 99), big: b.big == null ? 2 : n(b.big, 0, 99), clock: b.clock == null ? 2 : n(b.clock, 0, 99) } }; }
const open = (sv, i) => i === 0 || (i > 0 && i < N && (sv.s[i - 1] > 0 || sv.s[i] > 0 || (i % 10 === 0 && sv.s.slice(i - 10, i).filter(Boolean).length >= 7)));
const F = { ITEMS, WORLDS, KIND, N, HOLE, TH, RAD, XP, stage, create, step, boost, bot, stars, fits, readSave, open, scaleOf, hOf, setTimes: a => { TIMES = a; }, get TIMES() { return TIMES; } };
if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.HoleFeast = F;
})(this);
