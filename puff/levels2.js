// ふわふわぱふ: the second half of the stages. Every world has 7 stages: 1-4 the road, 5 the boss, 6 the copy dojo (every gate of the world in a row), 7 the secret stage (a remix with
// its own twist: gusts, a chasing wall, dark rooms, slippery icing, belts, a climbing shaft, a vault full of stars). The dojos and secrets of worlds 1-5 come first, then worlds 6-10.
// Same Builder as levels.js (tiles and creatures are described at the top of that file). Zones: b.zone('wind', fn, px/frame) / b.zone('chase', fn, speed) / b.zone('dark', fn).
(function (root) {
  'use strict';
  const LV = root.PuffLevels || require('./levels.js');
  const S = LV.stage, N = LV.N;

  LV.WORLDS.push(
    { id: 6, theme: 'candy', name: { ja: 'キャンディの森', en: 'Candy Grove' }, boss: 'gum', abs: ['stone', 'bomb', 'ice', 'leaf'] },
    { id: 7, theme: 'sea', name: { ja: 'しんかいの洞くつ', en: 'Deep Sea Cave' }, boss: 'oct', abs: ['bubble', 'spark', 'ice', 'blade'] },
    { id: 8, theme: 'factory', name: { ja: 'ガタゴト歯車工場', en: 'Clatter Gear Works' }, boss: 'cog', abs: ['bomb', 'spark', 'stone', 'fire'] },
    { id: 9, theme: 'mansion', name: { ja: 'ひそひそお化け屋敷', en: 'Whisper Manor' }, boss: 'spook', abs: ['ice', 'blade', 'leaf', 'fire'] },
    { id: 10, theme: 'garden', name: { ja: 'ほしぞらの庭園', en: 'Starlight Garden' }, boss: 'nova', abs: ['ice', 'spark', 'bomb', 'blade'] },
  );

  // ================= the copy dojos (x-6) and secret stages (x-7) of worlds 1-5 =================
  S('1-6', 'meadow', N('ぱふの どうじょう', 'Puff Dojo'), N('ほのお・きりさき・いし・あわ。ならった わざを ぜんぶ つかおう', 'Fire, blade, stone and bubble: use everything you learned'), b => {
    b.start(9); b.run(12, '   M   F   c', ' c c'); b.gate('r', 'fire', { app: 12 }); b.run(8, '  M  c'); b.gate('v', 'blade', { app: 12 }); b.cp();
    b.gate('k', 'stone', { app: 12 }); b.tower(16, ' M'); b.water('bubble'); b.nook('k', 'stone'); b.pit(12, 5, '  c', true); b.goal(10);
  });
  S('1-7', 'meadow', N('ひみつの かぜの丘', 'Secret Windy Hill'), N('強い風がふく。むかい風にまけずに すすもう', 'A strong wind blows. Push on through the gusts'), b => {
    b.start(9); b.run(12, '   J   M   c', ' c c'); b.zone('wind', () => { b.hill(14, '00122332210000', '  J  M   Y  '); b.pit(12, 5, '  c'); b.plat(14, [[2, 8, 4, ' c c'], [8, 6, 4, ' c  c']], '   J   c'); }, -0.25); b.cp();
    b.gate('v', 'blade', { app: 12 }); b.zone('wind', () => { b.tower(16, '  J'); }, 0.4); b.nook('k', 'stone', { rich: true }); b.run(10, '  M   J  c'); b.sky(12); b.goal(10);
  });
  S('2-6', 'volcano', N('ぐつぐつの どうじょう', 'Simmer Dojo'), N('ばくだん・ほのお・こおり・でんき。ぜんぶのしかけが ならぶ', 'Bomb, fire, ice and spark: every puzzle in a row'), b => {
    b.start(9); b.run(12, '   F   X   c', ' c c'); b.gate('n', 'fire', { app: 12 }); b.gate('r', 'bomb', { app: 11 }); b.cp(); b.water('ice'); b.sock(); b.tower(16, '  F');
    b.nook('k', 'bomb'); b.pit(12, 5, '  X  c', true); b.goal(10);
  });
  S('2-7', 'volcano', N('ひみつの ふんか口', 'Secret Crater'), N('うしろから 熱いかべが せまってくる！ 止まらずに はしろう', 'A hot wall chases you. Keep running!'), b => {
    b.start(9); b.run(10, '   F   c', ' c c'); b.gate('k', 'bomb', { app: 12 }); b.cp();
    b.zone('chase', () => { b.hill(14, '00122332210000', '  F  X  M   '); b.pit(12, 5, '  c', true); b.run(10, '  X  c', ' c c'); b.plat(14, [[2, 8, 4, ' c c'], [8, 6, 4, ' c  c']], '   F   c'); b.hill(12, '001222211000', '  F   M  '); }, 0.55);
    b.cp(); b.nook('n', 'fire', { rich: true }); b.sky(12); b.water('ice', { len: 18 }); b.goal(10);
  });
  S('3-6', 'ice', N('つるつるの どうじょう', 'Slippery Dojo'), N('すべる床で こおり・ほのお・きりさき・でんきを つかおう', 'Ice, fire, blade and spark on slippery floors'), b => {
    b.start(9); b.slip(14, '   I   M   c', ' c c'); b.gate('v', 'blade', { app: 12 }); b.sock(); b.cp(); b.water('ice'); b.slip(12, '  S  I', '  c c');
    b.gate('n', 'fire', { app: 11 }); b.tower(16, '  I'); b.nook('k', 'stone'); b.pit(12, 5, '  c', true); b.goal(10);
  });
  S('3-7', 'ice', N('ひみつの ふぶき谷', 'Secret Blizzard Gorge'), N('ふぶきが むかい風。すべる床でも あわてない', 'A headwind blizzard and slippery floors'), b => {
    b.start(9); b.zone('wind', () => { b.slip(14, '   I   M   c', ' c c'); b.hill(14, '00122332210000', '  I  M   Y  '); b.pit(12, 5, '  c', true); }, -0.3); b.cp();
    b.gate('n', 'fire', { app: 12 }); b.zone('wind', () => { b.slip(12, '  S  M  c', '  c c'); b.plat(14, [[2, 8, 4, ' c c'], [8, 6, 4, ' c  c']], '   I   c'); }, -0.3);
    b.nook('v', 'blade', { rich: true }); b.water('ice', { len: 18 }); b.sky(12); b.goal(10);
  });
  S('4-6', 'sky', N('かみなりの どうじょう', 'Thunder Dojo'), N('はっぱ・ビリビリ・ばくだん・あわ。雲の上の しかけを ぜんぶ', 'Leaf, spark, bomb and bubble: all the sky puzzles'), b => {
    b.start(9); b.plat(14, [[2, 8, 4, ' c c'], [8, 6, 4, ' c  c']], '    L   c'); b.gate('v', 'leaf', { app: 12 }); b.sock({ two: true }); b.cp();
    b.gate('r', 'bomb', { app: 12 }); b.water('bubble'); b.tower(16, '  T'); b.nook('v', 'leaf'); b.pit(14, 6, '  T  L', true); b.goal(10);
  });
  S('4-7', 'sky', N('ひみつの 空の塔', 'Secret Sky Spire'), N('風にのって たかい塔を のぼろう', 'Ride the wind up the spire'), b => {
    b.start(9); b.run(12, '   Q   T   c', ' c c'); b.sock(); b.zone('wind', () => { b.tower(16, '  T'); b.plat(14, [[2, 8, 4, ' c c'], [8, 6, 4, ' c  c']], '   T   c'); }, 0.45); b.cp();
    b.gate('r', 'bomb', { app: 12 }); b.zone('wind', () => { b.plat(14, [[2, 8, 4, ' c c'], [8, 6, 4, ' c  c']], '  T  T  c'); b.pit(14, 5, '  T'); }, -0.25); b.nook('v', 'leaf', { rich: true }); b.sky(12); b.goal(10);
  });
  S('5-6', 'castle', N('ムーンの どうじょう', 'Moon Dojo'), N('お城の しかけを ひとつずつ おさらい', 'Every castle puzzle, one by one'), b => {
    b.start(9); b.run(12, '   Y   S   c', ' c c'); b.gate('v', 'blade', { app: 12 }); b.gate('r', 'bomb', { app: 11 }); b.cp(); b.gate('k', 'stone', { app: 12 }); b.sock({ two: true });
    b.water('bubble'); b.tower(16, '  S'); b.nook('n', 'bomb'); b.pit(14, 6, '  S  Z', true); b.goal(10);
  });
  S('5-7', 'castle', N('ひみつの ほしぞら回廊', 'Secret Starlit Hall'), N('まっくらな 回廊で、せまるかべから にげよう', 'A dark hall with a wall closing in'), b => {
    b.start(9); b.run(10, '   Y   c', ' c c'); b.zone('dark', () => { b.run(12, '  S  M  c', ' c c'); b.gate('v', 'blade', { app: 12 }); b.sock(); }, 0); b.cp();
    b.zone('chase', () => { b.zone('dark', () => { b.hill(14, '00122332210000', '  S  X  M   '); b.pit(12, 5, '  c', true); b.run(10, '  S  c', ' c c'); b.hill(12, '001222211000', '  Y   S  '); }, 0); }, 0.5);
    b.cp(); b.nook('k', 'stone', { rich: true }); b.sky(12); b.gate('r', 'bomb', { app: 11 }); b.goal(10);
  });

  // ================= World 6: Candy Grove (icing floors that slide, bouncy pyoko beans) =================
  const PL = [[2, 8, 4, ' c c'], [8, 6, 4, ' c  c']];       // two floating ledges
  S('6-1', 'candy', N('あまいあまい入口', 'Sugar Gate'), N('つるつるの砂糖の床。ぴょんぴょん豆に ぶつからないで', 'Slippery sugar floors and bouncing beans'), b => {
    b.start(9); b.slip(14, '   J   M   c', ' c c'); b.run(10, '  c  M  c'); b.gate('k', 'stone', { app: 12 }); b.hill(14, '00112332211000', '  J  M   J  '); b.cp();
    b.nook('v', 'leaf'); b.slip(12, '  J   M', ' c c c'); b.pit(12, 5, '  c', true); b.sky(12); b.goal(10);
  });
  S('6-2', 'candy', N('ビスケットの橋', 'Biscuit Bridge'), N('空にうかぶ ビスケットの足場と ばくだん', 'Floating biscuit ledges and bombs'), b => {
    b.start(9); b.plat(14, PL, '   J   J'); b.gate('r', 'bomb', { app: 12 }); b.slip(14, '  J  M   J  ', ' c c'); b.nook('k', 'bomb'); b.cp();
    b.pit(14, 6, '  J   M', true); b.gate('v', 'leaf', { app: 11 }); b.plat(14, [[3, 8, 5, ' c c c']], '  J  X'); b.sky(12); b.goal(10);
  });
  S('6-3', 'candy', N('チョコレートの川', 'Chocolate River'), N('とろとろチョコの川を こおらせて わたろう', 'Freeze the chocolate river to cross'), b => {
    b.start(9); b.run(12, '   I   M   c', ' c c c'); b.water('ice'); b.slip(12, '  J  M  c', ' c c'); b.cp(); b.gate('n', 'bomb', { app: 12 }); b.hill(12, '001222211000', '  J   I  M ');
    b.water('ice', { len: 18 }); b.nook('v', 'leaf'); b.gate('k', 'stone', { app: 10 }); b.pit(12, 5, '  c', true); b.sky(12); b.goal(10);
  });
  S('6-4', 'candy', N('クッキーの迷路', 'Cookie Maze'), N('ソケットと われたクッキー。たかい塔のてっぺんに メダル', 'Sockets, cracked cookies and a tall tower'), b => {
    b.start(9); b.run(12, '   Z   J   c', ' c c'); b.sock({ two: true }); b.hill(14, '00122332210000', '  J  R  M  J  '); b.cp(); b.gate('k', 'stone', { app: 12 }); b.tower(16, '  J'); b.gate('v', 'leaf', { app: 11 }); b.slip(10, '  J  c');
    b.gate('r', 'bomb', { app: 11 }); b.nook('k', 'bomb'); b.pit(12, 5, '  c', true); b.goal(10);
  });
  S('6-5', 'candy', N('ガムドロップ大王', 'King Gumdrop'), N('ころがる大王。いしの ドスンが よくきく', 'He rolls wall to wall. Stone slams work best'), b => {
    b.start(9); b.run(10, '    c c c'); b.slip(12, '  J c', ' c c c'); b.pit(12, 4, '  c', true); b.sky(12); b.run(10, '  R  c'); b.boss('gum', ['stone', 'bomb']);
  }, { boss: 'gum' });
  S('6-6', 'candy', N('おかしの どうじょう', 'Sweets Dojo'), N('いし・ばくだん・こおり・はっぱ。あまい しかけを ぜんぶ', 'Stone, bomb, ice and leaf: every sweet puzzle'), b => {
    b.start(9); b.slip(12, '   J   R   c', ' c c'); b.gate('k', 'stone', { app: 12 }); b.gate('r', 'bomb', { app: 11 }); b.cp(); b.water('ice'); b.gate('v', 'leaf', { app: 12 });
    b.tower(16, '  J'); b.nook('n', 'bomb'); b.pit(12, 5, '  c', true); b.goal(10);
  });
  S('6-7', 'candy', N('ひみつの おかしの家', 'Secret Candy House'), N('あまい チョコの波が おいかけてくる！', 'A wave of melted chocolate chases you!'), b => {
    b.start(9); b.run(10, '   X   c', ' c c'); b.gate('k', 'stone', { app: 12 }); b.cp();
    b.zone('chase', () => { b.slip(14, '  J  M  J', ' c c'); b.hill(14, '00122332210000', '  J  X  M   '); b.pit(12, 5, '  c', true); b.plat(14, PL, '   J   c'); b.slip(12, '  J  c'); }, 0.55);
    b.cp(); b.nook('v', 'leaf', { rich: true }); b.tower(16, '  J'); b.goal(10);
  });

  // ================= World 7: Deep Sea Cave (water, dark caves, currents, kurage that give sparks) =================
  S('7-1', 'sea', N('さんごの入口', 'Coral Gate'), N('あわで およいで 海流にのろう', 'Swim with bubbles and ride the current'), b => {
    b.start(9); b.run(12, '   U   M   c', ' c c c'); b.water('bubble'); b.zone('wind', () => { b.hill(14, '00122332210000', '  M  Q  M   '); b.pit(12, 5, '  c', true); }, 0.3); b.cp();
    b.nook('v', 'blade'); b.gate('r', 'fire', { app: 11 }); b.water('bubble', { len: 18 }); b.sky(12); b.goal(10);
  });
  S('7-2', 'sea', N('くらやみの洞くつ', 'Black Cave'), N('まっくらな洞くつ。ぱふのまわりだけ あかるい', 'It is pitch dark. Only a halo around Puff'), b => {
    b.start(9); b.run(12, '   Q   M   c', ' c c');
    b.zone('dark', () => { b.hill(14, '00122332210000', '  M  Q  M  Y  '); b.sock({ alt: true }); b.run(10, '  M  c  c'); b.pit(12, 5, '  c', true); }, 0); b.cp();
    b.zone('dark', () => { b.gate('v', 'blade', { app: 12 }); b.nook('k', 'stone'); b.hill(12, '001222211000', '  Y   M  '); }, 0); b.sky(12); b.goal(10);
  });
  S('7-3', 'sea', N('しずんだ船', 'Sunken Ship'), N('くらげで ソケットを ビリビリ。ふねの中へ', 'Zap the sockets with a jellyfish and enter the wreck'), b => {
    b.start(9); b.run(12, '   Q   M   c', ' c c'); b.sock({ two: true, alt: true }); b.hill(14, '00122332210000', '  M  Q  U  '); b.cp(); b.gate('v', 'blade', { app: 12 });
    b.water('bubble', { len: 18 }); b.gate('k', 'stone', { app: 11 }); b.nook('r', 'bomb'); b.pit(12, 5, '  Q c', true); b.sky(12); b.goal(10);
  });
  S('7-4', 'sea', N('うずまく海流', 'Whirl Current'), N('おしもどす 海流。たかい塔の上に メダル', 'A current pushes you back. A medal tops the tower'), b => {
    b.start(9); b.run(12, '   U   Q   c', ' c c c'); b.zone('wind', () => { b.water('bubble', { len: 18 }); b.run(10, '  Q  M  c'); }, -0.3); b.cp();
    b.zone('wind', () => { b.tower(16, '  Q'); b.hill(12, '001222211000', '  M   Q  '); }, 0.4); b.gate('v', 'blade', { app: 12 }); b.sock({ alt: true }); b.nook('n', 'bomb'); b.pit(14, 6, '  Q', true); b.goal(10);
  });
  S('7-5', 'sea', N('タコ入道', 'Octopus Lord'), N('ビリビリが きく。足もとの うでに ちゅうい', 'Sparks work best. Watch out for the tentacles below'), b => {
    b.start(9); b.run(10, '    c c c'); b.water('bubble'); b.pit(12, 4, '  c', true); b.sky(12); b.run(10, '  Q  c'); b.boss('oct', ['spark', 'ice'], { alt: { spark: 1 } });
  }, { boss: 'oct' });
  S('7-6', 'sea', N('うみの どうじょう', 'Sea Dojo'), N('およぐ・ビリビリ・きる・こおらせる', 'Swim, zap, cut and freeze'), b => {
    b.start(9); b.run(12, '   Q   U   c', ' c c'); b.water('bubble'); b.sock({ alt: true }); b.cp(); b.gate('v', 'blade', { app: 12 }); b.water('ice', { len: 18 }); b.tower(16, '  Q'); b.nook('n', 'fire');
    b.pit(12, 5, '  c', true); b.goal(10);
  });
  S('7-7', 'sea', N('ひみつの 真珠のほら', 'Secret Pearl Grotto'), N('暗い海流の中。真珠のへやを めざそう', 'Dark currents lead to the pearl room'), b => {
    b.start(9); b.run(12, '   Q   U   c', ' c c');
    b.zone('wind', () => { b.zone('dark', () => { b.hill(14, '00122332210000', '  M  Q  M   '); b.pit(12, 5, '  c', true); b.plat(14, PL, '   Q   c'); }, 0); }, -0.38); b.cp();
    b.gate('v', 'blade', { app: 12 }); b.zone('dark', () => { b.tower(16, '  Q'); }, 0); b.nook('r', 'bomb', { rich: true }); b.water('bubble', { len: 18 }); b.goal(10);
  });

  // ================= World 8: Clatter Gear Works (conveyor belts, armoured saw gears, a wall that crushes from behind) =================
  S('8-1', 'factory', N('ベルトの入口', 'Belt Gate'), N('ベルトコンベアに のって すすもう', 'Hop on the conveyor belts'), b => {
    b.start(9); b.run(10, '   M   c', ' c c'); b.belt(14, 1, '  M  A  c', ' c c'); b.gate('r', 'bomb', { app: 12 }); b.belt(12, -1, '  M   c', ' c c c'); b.cp(); b.hill(12, '001222211000', '  A   M ');
    b.nook('k', 'bomb'); b.gate('k', 'stone', { app: 11 }); b.pit(12, 5, '  c', true); b.sky(12); b.goal(10);
  });
  S('8-2', 'factory', N('ギザギザ歯車ロード', 'Cog Road'), N('とまらない ノコギリ歯車。ジャンプで よけよう', 'Unstoppable saw gears. Jump over them'), b => {
    b.start(9); b.run(12, '   Z   A   c', ' c c'); b.sock(); b.belt(14, 1, '  A   M  A', ' c c'); b.cp(); b.pit(14, 6, '  A  M', true); b.gate('k', 'stone', { app: 12 });
    b.plat(14, PL, '   A   c'); b.gate('r', 'bomb', { app: 11 }); b.nook('n', 'bomb'); b.sky(12); b.goal(10);
  });
  S('8-3', 'factory', N('でんき配線室', 'Wiring Room'), N('ソケットが いっぱい。電気のとびらを ぜんぶひらこう', 'Lots of sockets. Open every electric door'), b => {
    b.start(9); b.run(12, '   Z   M   c', ' c c'); b.sock({ two: true }); b.belt(12, -1, '  A  M  c'); b.cp(); b.gate('r', 'bomb', { app: 12 }); b.sock(); b.tower(16, '  A'); b.water('bubble'); b.nook('v', 'blade');
    b.pit(12, 5, '  c', true); b.goal(10);
  });
  S('8-4', 'factory', N('おしつぶし通路', 'Crusher Run'), N('うしろから プレスの壁が せまる。ベルトで 加速', 'A crusher wall closes in. The belts speed you up'), b => {
    b.start(9); b.run(10, '   M   c', ' c c'); b.gate('n', 'fire', { app: 12 }); b.gate('v', 'blade', { app: 11 }); b.cp();
    b.zone('chase', () => { b.belt(14, 1, '  A  M  c', ' c c'); b.hill(14, '00122332210000', '  M  A  M   '); b.pit(12, 5, '  c', true); b.belt(12, 1, '  A  c'); b.plat(14, PL, '   M   c'); b.run(10, '  A  c'); }, 0.6);
    b.cp(); b.nook('k', 'stone'); b.sky(12); b.goal(10);
  });
  S('8-5', 'factory', N('ハグルマ将軍', 'General Cog'), N('かたい よろい。ばくだんなら いつでも きく', 'Armoured! Bombs always get through'), b => {
    b.start(9); b.run(10, '    c c c'); b.belt(12, 1, '  A c'); b.pit(12, 4, '  c', true); b.sky(12); b.run(10, '  X  c'); b.boss('cog', ['bomb', 'stone']);
  }, { boss: 'cog' });
  S('8-6', 'factory', N('こうじょうの どうじょう', 'Factory Dojo'), N('ばくだん・ほのお・ビリビリ。工場のしかけを ぜんぶ', 'Bomb, fire and spark: all the factory puzzles'), b => {
    b.start(9); b.belt(12, 1, '   X   A   c', ' c c'); b.gate('k', 'bomb', { app: 12 }); b.sock({ two: true }); b.cp(); b.gate('n', 'fire', { app: 11 }); b.gate('r', 'bomb', { app: 11 }); b.tower(16, '  A');
    b.nook('k', 'stone'); b.pit(12, 5, '  A  c', true); b.goal(10);
  });
  S('8-7', 'factory', N('ひみつの 地下ライン', 'Secret Undercroft'), N('暗い ベルトの工場。おくに 星のへや', 'A dark belt line, and a vault of stars at the end'), b => {
    b.start(9); b.run(10, '   A   c', ' c c');
    b.zone('dark', () => { b.belt(14, -1, '  M  A  c', ' c c'); b.sock({ two: true }); b.belt(12, 1, '  A  M  c'); b.hill(14, '00122332210000', '  M  A  M   '); }, 0); b.cp(); b.gate('k', 'stone', { app: 12 });
    b.zone('chase', () => { b.belt(14, 1, '  A  M  c', ' c c'); b.pit(12, 5, '  c', true); b.plat(14, PL, '   A   c'); }, 0.55); b.cp(); b.nook('r', 'bomb', { rich: true }); b.tower(16, '  A'); b.goal(10);
  });

  // ================= World 9: Whisper Manor (shy obake ghosts that give ice, dark halls, candles, locked libraries) =================
  S('9-1', 'mansion', N('きしむ玄関', 'Creaky Hall'), N('おばけは こっちを見ると かたまる。ふり向いて！', 'Ghosts freeze when you look at them. Turn around!'), b => {
    b.start(9); b.run(12, '   M   B   c', ' c c'); b.gate('v', 'blade', { app: 12 }); b.hill(14, '00112332211000', '  M  B  M  '); b.cp(); b.nook('r', 'fire'); b.gate('r', 'fire', { app: 11 }); b.run(10, '  B  M  c'); b.pit(12, 5, '  c', true); b.sky(12); b.goal(10);
  });
  S('9-2', 'mansion', N('ろうそくの廊下', 'Candle Corridor'), N('暗い廊下を ほのおで てらして すすもう', 'Light the dark corridor with fire'), b => {
    b.start(9); b.run(12, '   F   M   c', ' c c');
    b.zone('dark', () => { b.gate('r', 'fire', { app: 12 }); b.hill(14, '00122332210000', '  M  B  F  '); b.gate('n', 'fire', { app: 11 }); b.run(10, '  B  M  c'); }, 0); b.cp(); b.nook('v', 'leaf'); b.water('ice', { alt: true });
    b.zone('dark', () => { b.pit(12, 5, '  B c', true); b.plat(14, PL, '   B   c'); }, 0); b.sky(12); b.goal(10);
  });
  S('9-3', 'mansion', N('とびらの書斎', 'Locked Library'), N('本だなの ツタを切って、でんきの とびらを ひらく', 'Cut the bookcase vines and open the electric door'), b => {
    b.start(9); b.run(12, '   Z   B   c', ' c c'); b.sock({ two: true }); b.gate('v', 'leaf', { app: 12 }); b.cp(); b.hill(14, '00122332210000', '  M  B  Y  '); b.gate('v', 'blade', { app: 11 }); b.nook('k', 'stone'); b.gate('k', 'stone', { app: 11 });
    b.tower(16, '  B'); b.pit(12, 5, '  c', true); b.goal(10);
  });
  S('9-4', 'mansion', N('まっくらの地下室', 'Pitch Cellar'), N('ぜんぶ まっくら。水もこおらせて すすもう', 'Totally dark. Freeze the water on the way'), b => {
    b.start(9); b.run(10, '   I   c', ' c c');
    b.zone('dark', () => { b.water('ice', { alt: true }); b.hill(14, '00122332210000', '  B  M  B  '); b.gate('n', 'fire', { app: 12 }); b.nook('r', 'fire'); b.run(10, '  B  c'); b.gate('v', 'blade', { app: 11 }); b.water('ice', { len: 18, alt: true }); b.pit(12, 5, '  c', true); }, 0);
    b.cp(); b.sock(); b.sky(12); b.goal(10);
  });
  S('9-5', 'mansion', N('ゆうれい伯爵', 'Count Spook'), N('すがたを消して あらわれる。きりさきが きく', 'He fades in and out. Blades work best'), b => {
    b.start(9); b.run(10, '    c c c'); b.pit(12, 4, '  c', true); b.sky(12); b.run(10, '  Y  c'); b.zone('dark', () => { b.boss('spook', ['blade', 'leaf']); }, 0);
  }, { boss: 'spook' });
  S('9-6', 'mansion', N('やしきの どうじょう', 'Manor Dojo'), N('きりさき・はっぱ・ほのお・こおり。おやしきの しかけを ぜんぶ', 'Blade, leaf, fire and ice: every manor puzzle'), b => {
    b.start(9); b.run(12, '   Y   B   c', ' c c'); b.gate('v', 'blade', { app: 12 }); b.gate('v', 'leaf', { app: 12 }); b.cp(); b.gate('r', 'fire', { app: 11 }); b.water('ice', { alt: true }); b.tower(16, '  B');
    b.nook('v', 'fire'); b.pit(12, 5, '  B  c', true); b.goal(10);
  });
  S('9-7', 'mansion', N('ひみつの 屋根裏', 'Secret Attic'), N('おばけの行列が おいかけてくる！ 暗い屋根裏を にげきれ', 'A ghostly crowd chases you through the dark attic'), b => {
    b.start(9); b.run(10, '   B   c', ' c c'); b.zone('dark', () => { b.gate('v', 'blade', { app: 12 }); b.nook('r', 'fire', { rich: true }); }, 0); b.cp();
    b.zone('chase', () => { b.zone('dark', () => { b.hill(14, '00122332210000', '  B  M  B   '); b.pit(12, 5, '  c', true); b.plat(14, PL, '   B   c'); b.run(10, '  B  c'); }, 0); }, 0.5);
    b.cp(); b.tower(16, '  B'); b.goal(10);
  });

  // ================= World 10: Starlight Garden (star-shooting hoshi that give blades, gusts, spiral towers, everything at once) =================
  S('10-1', 'garden', N('ほたるの小道', 'Firefly Path'), N('ほしを うつ ホシに ちゅうい。暗い道は ぱふが てらす', 'Watch the star shooters. Puff lights the dark path'), b => {
    b.start(9); b.run(12, '   M   M   c', ' c c');
    b.zone('dark', () => { b.hill(14, '00122332210000', '  M     M  Y  '); b.gate('v', 'blade', { app: 12, alt: true }); b.run(10, '  M  c  c'); }, 0); b.cp(); b.nook('r', 'bomb'); b.gate('k', 'stone', { app: 11 }); b.water('bubble'); b.pit(12, 5, '  H c', true); b.sky(12); b.goal(10);
  });
  S('10-2', 'garden', N('ふきぬける風の花だん', 'Windy Flower Beds'), N('行きは追い風、帰りは むかい風。風を よんで ジャンプ', 'Tailwind forward, headwind back. Read the wind'), b => {
    b.start(9); b.run(12, '   H   M   c', ' c c'); b.gate('n', 'bomb', { app: 12 });
    b.zone('wind', () => { b.plat(14, PL, '   H   M'); b.pit(14, 6, '  H', true); b.hill(14, '00122332210000', '  M  H  M   '); }, 0.45); b.cp();
    b.zone('wind', () => { b.tower(16, '  H'); b.run(10, '  M  c'); }, -0.4); b.sock({ alt: true }); b.nook('v', 'blade'); b.goal(10);
  });
  S('10-3', 'garden', N('つるのらせん塔', 'Vine Spiral'), N('ツタをのぼって、でんきのとびらへ', 'Climb the vines to the electric door'), b => {
    b.start(9); b.run(12, '   H   M   c', ' c c'); b.gate('v', 'blade', { app: 12, alt: true }); b.tower(16, '  H'); b.cp(); b.sock({ two: true, alt: true }); b.gate('v', 'leaf', { app: 11 });
    b.plat(14, PL, '   H   M'); b.water('ice', { alt: true }); b.gate('k', 'bomb', { app: 11 }); b.nook('v', 'leaf'); b.pit(14, 6, '  H', true); b.goal(10);
  });
  S('10-4', 'garden', N('ながれぼしの丘', 'Shooting Star Hill'), N('流れ星の かべが おいかけてくる。風がうしろから おす', 'A shooting-star wall chases you, with the wind at your back'), b => {
    b.start(9); b.run(10, '   H   c', ' c c'); b.gate('n', 'bomb', { app: 12 }); b.cp();
    b.zone('chase', () => { b.zone('wind', () => { b.hill(14, '00122332210000', '  M  H  M   '); b.pit(12, 5, '  c', true); b.plat(14, PL, '   H   c'); b.slip(12, '  H  c'); }, 0.3); }, 0.6);
    b.cp(); b.nook('k', 'stone'); b.gate('v', 'leaf', { app: 11 }); b.sock({ alt: true }); b.water('ice', { len: 18 }); b.sky(12); b.goal(10);
  });
  S('10-5', 'garden', N('ほしぞらの女王', 'Star Queen'), N('星のわっか・かみなり・たいあたり。こおりが よくきく', 'Star rings, bolts and dives. Ice works best'), b => {
    b.start(9); b.run(10, '    c c c'); b.pit(12, 4, '  c', true); b.sky(12); b.run(10, '  I  c'); b.boss('nova', ['ice', 'bomb', 'blade']);
  }, { boss: 'nova' });
  S('10-6', 'garden', N('ほしの どうじょう', 'Star Dojo'), N('旅の しあげ。ぜんぶの しかけが ならぶ', 'The final exam: every puzzle of the journey'), b => {
    b.start(9); b.run(12, '   H   M   c', ' c c'); b.gate('v', 'blade', { app: 12, alt: true }); b.gate('r', 'fire', { app: 11 }); b.gate('k', 'stone', { app: 11 }); b.cp(); b.sock({ two: true, alt: true });
    b.water('bubble'); b.gate('n', 'bomb', { app: 11 }); b.tower(16, '  H'); b.nook('v', 'leaf'); b.pit(12, 5, '  H c', true); b.goal(10);
  });
  S('10-7', 'garden', N('ひみつの 天の川', 'Secret Milky Way'), N('暗やみ・風・おいかけるかべ。ぜんぶ いっぺんに！', 'Darkness, wind and a chasing wall, all at once!'), b => {
    b.start(9); b.run(10, '   H   c', ' c c'); b.gate('r', 'bomb', { app: 12 }); b.cp();
    b.zone('chase', () => { b.zone('wind', () => { b.zone('dark', () => { b.hill(14, '00122332210000', '  M  M  M   '); b.pit(12, 5, '  c', true); b.plat(14, PL, '   M   c'); b.slip(12, '  M  c'); b.hill(12, '001222211000', '  M   H  '); }, 0); }, -0.22); }, 0.55);
    b.cp(); b.nook('k', 'stone', { rich: true }); b.tower(16, '  H'); b.goal(10);
  });

  LV.sortLevels();
})(typeof window !== 'undefined' ? window : globalThis);
