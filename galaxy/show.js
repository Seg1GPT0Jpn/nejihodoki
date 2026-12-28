// ぐるぐる星わたり：タイトル画面の 景色・スタッフロール・どの曲を いつ 流すか。window.GalaxyShow
// 場面は story.js と 同じ 形（cine.js が 動かす）。スタッフロールは 曲（メインテーマ 2分46秒）の 小節に あわせてあり、['until', 秒] で 曲の その時まで 待つ。
// 曲は すべて ひまつぶし工房の オリジナル（譜面と 作り方：tools/bgm/）。楽器の音は CC0 の VSCO 2 CE と VCSL。
(function (root) {
  'use strict';
  const BAR = 240 / 138, M = b => 0.15 + b * BAR; // メインテーマの b 小節目の 頭（秒）
  // ---------- 曲 ----------
  // f ファイル, b 中身の 番号（sw.js が 写しを ずっと 使えるように）, loop くり返す ところ（秒）, g 大きさ
  const TUNES = {
    over: { f: 'overture.mp3', b: 1, loop: [20.439855, 100.439855], g: 0.85, ja: 'じょきょく「ほしの あいだへ」', en: 'Overture: Among the Stars' },
    main: { f: 'main-theme.mp3', b: 1, loop: null, g: 1, ja: 'メインテーマ', en: 'Main Theme' },
    egg: { f: 'meadow.mp3', b: 1, loop: [9.623684, 135.939474], g: 0.55, ja: 'はじまりの そうげん', en: 'First Meadow' },
    box: { f: 'music-box.mp3', b: 1, loop: [6.816667, 113.483333], g: 0.6, ja: 'ねむりぼしの うた', en: 'Song of the Sleeping Star' },
    deck1: { f: 'station-1.mp3', b: 1, loop: [13.007143, 81.578571], g: 0.55, ja: 'ほしみ台の ワルツ 1', en: 'Station Waltz I' },
    deck2: { f: 'station-2.mp3', b: 1, loop: [13.007143, 81.578571], g: 0.55, ja: 'ほしみ台の ワルツ 2', en: 'Station Waltz II' },
    deck3: { f: 'station-3.mp3', b: 1, loop: [13.007143, 81.578571], g: 0.55, ja: 'ほしみ台の ワルツ 3', en: 'Station Waltz III' },
    boss1: { f: 'boss-1.mp3', b: 1, loop: [9.263924, 70.023418], g: 0.6, ja: 'あばれる ちからもち', en: 'Rampage' },
    boss2: { f: 'boss-2.mp3', b: 1, loop: [8.331818, 62.877273], g: 0.6, ja: 'あばれる ちからもち・いかり', en: 'Rampage, Enraged' },
    toy: { f: 'toy-march.mp3', b: 1, loop: [7.422727, 138.331818], g: 0.55, ja: 'おもちゃの ぴょんぴょん こうしん', en: 'Toy Hop March' },
    rock: { f: 'fortress.mp3', b: 1, loop: [10.150000, 130.150000], g: 0.55, ja: 'いわの とりで', en: 'Fortress of Stone' },
    wind: { f: 'wind-garden.mp3', b: 1, loop: [16.15, 163.35], g: 0.55, ja: 'かぜの にわ', en: 'Garden of Wind' },
    // pack（tools/bgm/songs.py の 曲）
    ice: { f: 'ice.mp3', b: 1, loop: [8.721429, 94.435714], g: 0.5, ja: 'こおりの すず', en: 'Ice Bells' },
    lava: { f: 'lava.mp3', b: 1, loop: [7.106522, 76.671739], g: 0.5, ja: 'ぐつぐつ ドラム', en: 'Boiling Drums' },
    candy: { f: 'candy.mp3', b: 1, loop: [7.422727, 80.150000], g: 0.5, ja: 'あまい あしおと', en: 'Sugar Steps' },
    sea: { f: 'sea.mp3', b: 1, loop: [9.038889, 97.927778], g: 0.5, ja: 'ひなたの みなと', en: 'Sunny Harbor' },
    ghost: { f: 'ghost.mp3', b: 1, loop: [5.604545, 81.968182], g: 0.5, ja: 'おばけの ワルツ', en: 'Ghostly Waltz' },
    crown: { f: 'crown.mp3', b: 1, loop: [8.721429, 94.435714], g: 0.5, ja: 'おうかんの とりで', en: 'The Crown Keep' },
    dune: { f: 'dune.mp3', b: 1, loop: [8.425862, 91.184483], g: 0.5, ja: 'すなの キャラバン', en: 'Sand Caravan' },
    crystal: { f: 'crystal.mp3', b: 1, loop: [11.578571, 125.864286], g: 0.5, ja: 'すいしょうの こだま', en: 'Crystal Echoes' },
    trench: { f: 'trench.mp3', b: 1, loop: [14.695455, 131.059091], g: 0.5, ja: 'みぞの そこ', en: 'Down in the Trench' },
    orchard: { f: 'orchard.mp3', b: 1, loop: [7.106522, 83.628261], g: 0.5, ja: 'くだもの ブギ', en: 'Orchard Boogie' },
    shadow: { f: 'shadow.mp3', b: 1, loop: [9.038889, 97.927778], g: 0.5, ja: 'かげえの ぬきあし', en: 'Shadow Tiptoe' },
    onsen: { f: 'onsen.mp3', b: 1, loop: [11.059091, 120.150000], g: 0.5, ja: 'ゆけむり さんぽ', en: 'Steam Stroll' },
    doll: { f: 'doll.mp3', b: 1, loop: [6.150000, 78.150000], g: 0.5, ja: 'さかさまの オルゴール', en: 'Upside-Down Music Box' },
    karuta: { f: 'karuta.mp3', b: 1, loop: [7.769048, 83.959524], g: 0.5, ja: 'かるた おどり', en: 'Karuta Dance' },
    moon: { f: 'moon.mp3', b: 1, loop: [5.864286, 74.435714], g: 0.5, ja: 'みかづきの ロープ', en: 'Crescent Line' },
    canal: { f: 'canal.mp3', b: 1, loop: [9.038889, 97.927778], g: 0.5, ja: 'みちひきの ふなうた', en: 'Tide Song' },
    fair: { f: 'fair.mp3', b: 1, loop: [6.465789, 69.623684], g: 0.5, ja: 'ゆうえんちの ファンファーレ', en: 'Fairground Parade' },
    chalk: { f: 'chalk.mp3', b: 1, loop: [5.864286, 74.435714], g: 0.5, ja: 'ひとふで アスレチック', en: 'One-Stroke Dash' },
    dawn: { f: 'dawn.mp3', b: 1, loop: [11.059091, 120.150000], g: 0.5, ja: 'あさやけの みち', en: 'Road to Daybreak' },
    fest: { f: 'fest.mp3', b: 1, loop: [8.150000, 104.150000], g: 0.5, ja: 'ほしまつりの よる', en: 'Night of the Star Festival' },
    fall: { f: 'fall.mp3', b: 1, loop: [9.380769, 101.688462], g: 0.5, ja: 'ゆらぐ そら', en: 'The Sky Gives Way' },
    raid: { f: 'raid.mp3', b: 1, loop: [7.422727, 80.150000], g: 0.5, ja: 'くろい ふねの むれ', en: 'The Black Fleet' },
    wish: { f: 'wish.mp3', b: 1, loop: [12.781579, 139.097368], g: 0.5, ja: 'ほしの ねがい', en: 'A Star\'s Wish' },
    voyage: { f: 'voyage.mp3', b: 1, loop: [6.816667, 73.483333], g: 0.5, ja: 'はじめての とびたち', en: 'First Flight' },
    home: { f: 'home.mp3', b: 1, loop: [10.584783, 114.932609], g: 0.5, ja: 'あかりが かえる', en: 'The Lights Come Home' },
    map: { f: 'map.mp3', b: 1, loop: [9.750000, 86.550000], g: 0.5, ja: 'ほしの ちず', en: 'Star Map' },
    boss3: { f: 'boss3.mp3', b: 1, loop: [8.845652, 95.802174], g: 0.5, ja: 'ふかみの ぬし', en: 'Lord of the Depths' },
    boss4: { f: 'boss4.mp3', b: 1, loop: [10.584783, 114.932609], g: 0.5, ja: 'やまが うごく', en: 'The Mountain Moves' },
    final: { f: 'final.mp3', b: 1, loop: [9.623684, 72.781579], g: 0.5, ja: 'ぎんがの まんなかで', en: 'At the Heart of the Galaxy' },
    hunt: { f: 'hunt.mp3', b: 1, loop: [5.864286, 97.292857], g: 0.5, ja: 'まてまて！', en: 'Wait Up!' },
    race: { f: 'race.mp3', b: 1, loop: [6.148639, 66.148639], g: 0.5, ja: 'かぜより はやく', en: 'Faster than the Wind' },
    cave: { f: 'cave.mp3', b: 1, loop: [10.150000, 90.150000], g: 0.5, ja: 'ほしの おくそこ', en: 'Deep Inside the Star' },
    trial: { f: 'trial.mp3', b: 1, loop: [6.550000, 70.550000], g: 0.5, ja: 'あかい すいせい', en: 'Red Comet' },
    boss3b: { f: 'boss3b.mp3', b: 1, loop: [8.044737, 86.992105], g: 0.5, ja: 'ふかみの ぬし・いかり', en: 'Lord of the Depths, Enraged' },
    boss4b: { f: 'boss4b.mp3', b: 1, loop: [9.121963, 98.841589], g: 0.5, ja: 'やまが うごく・いかり', en: 'The Mountain Moves, Enraged' },
    skylark: { f: 'skylark.mp3', b: 1, loop: [7.769048, 99.197619], g: 0.5, ja: 'あおぞら さんぽ', en: 'Blue Sky Stroll' },
    engine: { f: 'engine.mp3', b: 1, loop: [7.314179, 93.284328], g: 0.5, ja: 'ほしの きかいしつ', en: 'Engine Room of the Stars' },
    drift: { f: 'drift.mp3', b: 1, loop: [11.578571, 148.721429], g: 0.5, ja: 'まいごの ほしくず', en: 'Lost Stardust' },
    dashlight: { f: 'dashlight.mp3', b: 1, loop: [6.225949, 79.137342], g: 0.5, ja: 'ひかりの おいかけっこ', en: 'Chasing the Light' },
    // /pack
  };
  const url = k => 'bgm/' + TUNES[k].f + '?b=' + TUNES[k].b;
  const GAL_TUNE = { g1: 'egg', g2: 'ice', g3: 'lava', g4: 'candy', g5: 'sea', g6: 'rock', g7: 'ghost', g8: 'crown', g9: 'wind', g10: 'dune', g11: 'crystal', g12: 'trench', g13: 'toy', g14: 'orchard', g15: 'shadow', g16: 'onsen', g17: 'doll', g18: 'karuta', g19: 'moon', g20: 'canal', g21: 'fair', g22: 'chalk', g23: 'dawn' };
  // ほしみ台の ワルツは、すくった 銀河（さいごの しごとを おえた 銀河）が ふえるほど 楽器が ふえる
  const DECK = [5, 12], deckOf = n => n >= DECK[1] ? 'deck3' : n >= DECK[0] ? 'deck2' : 'deck1';
  // オルゴールの 曲「ねむりぼしの うた」：絵本と、かなしい 場面
  const SAD = ['flicker', 'truth', 'climax', 'nightmare', 'room6', 'dawn'];
  // ボスの 曲：[ふつう, おこった]。深い所・ふしぎな もの＝boss3、山の ように 大きい もの＝boss4、王さまと さいごの 銀河＝final、ほかは boss1
  const DEEP = ['tide', 'queen', 'levi', 'puppeteer', 'eel', 'moth'], HUGE = ['magma', 'golem', 'gale', 'cat', 'horse'];
  const bossOf = (gid, look) => gid === 'g8' || gid === 'g23' ? ['final', 'final'] : DEEP.indexOf(look) >= 0 ? ['boss3', 'boss3b'] : HUGE.indexOf(look) >= 0 || gid === 'g3' ? ['boss4', 'boss4b'] : ['boss1', 'boss2'];
  // しごとの 種類の 曲：すいせい・かくれルミ・ひみつの 星・へんしん
  // 同じ 銀河でも、2つめと 4つめの しごとでは 別の 曲（さんぽ・きかい・まいご・おいかけっこ）
  const ALT = { g1: 'skylark', g9: 'skylark', g14: 'skylark', g21: 'dashlight', g2: 'dashlight', g10: 'dashlight', g18: 'dashlight', g13: 'engine', g20: 'engine', g6: 'engine', g11: 'drift', g12: 'drift', g15: 'drift', g19: 'drift' };
  const KIND = { comet: 'trial', hunt: 'hunt', secret: 'cave', variant: 'race' };
  // お話の 曲。とちゅうで かわる 所は story.js の ['music', 曲]
  const STORY = { prologue: 'fest', first: 'wish', shadow: '', ending: 'home', epilogue: 'voyage', road: 'wish' };
  const isStory = k => k === 'fest' || k === 'fall' || k === 'raid' || k === 'wish' || k === 'home' || k === 'voyage';
  // いま 流す曲。q = { cue 場面の とちゅうの 曲, kind しごとの 種類, look ボスの 見た目, scene 場面の music, sid 場面の id, book 絵本か, saved すくった 銀河の 数, opened タイトルを さわったか, mode, gid, boss 0 なし 1 たたかい 2 おこった }
  function tuneFor(q) {
    if (q.scene) return { k: q.scene, g: 1, fade: 0 };
    if (q.cue != null) return q.cue ? { k: q.cue, g: 1 } : null;
    if (q.book || SAD.indexOf(q.sid) >= 0) return { k: 'box', g: 1 };
    if (STORY[q.sid]) return { k: STORY[q.sid], g: 1 };
    if (q.mode === 'title' || q.mode === 'files') return q.opened ? { k: 'over', g: 1 } : null;
    if (q.mode === 'sky') return { k: 'map', g: 0.9 };
    if (q.gid === 'hub') return { k: deckOf(q.saved | 0), g: 0.8 };
    if (q.boss) return { k: bossOf(q.gid, q.look)[q.boss > 1 ? 1 : 0], g: 1 }; // 2 = おこった（のこりの たいりょくが 半分）：半音 上がって 速くなる
    if (KIND[q.kind]) return { k: KIND[q.kind], g: 1 };
    if (ALT[q.gid] && /m[24]$/.test(q.mid || '')) return { k: ALT[q.gid], g: 1 };
    return GAL_TUNE[q.gid] ? { k: GAL_TUNE[q.gid], g: 1 } : null;
  }

  // ---------- タイトルの 景色 ----------
  const OPENING = { id: 'opening', stage: 'home', steps: [
    ['stars', 'on', { n: 64, a: 1 }], ['cast', { pip: { at: [0.1, 0.5], yaw: 172, anim: 'sit', back: 1 }, ponpo: { at: [-1.3, 0.2], yaw: 160, back: 1 }, tomori: { at: [1.6, -0.2], yaw: 200, flame: 1, back: 1 }, house: { at: [-4.2, -2.4], yaw: 25 }, tree: { at: [4.3, -2.6] } }],
    ['cam', { p: [2.6, 1.5, 7.4], l: [0, 3.1, -6] }, 0], ['cam', { p: [-2.8, 1.9, 7.6], l: [0.4, 3.4, -6] }, 26], ['wait', 12], ['anim', 'ponpo', 'point'], ['wait', 5], ['anim', 'ponpo', 'idle'], ['wait', 9],
    ['cam', { p: [0, 3.4, 9.4], l: [0, 3.0, -6] }, 22], ['wait', 8], ['anim', 'pip', 'point'], ['wait', 4], ['anim', 'pip', 'sit'], ['wait', 10], ['cam', { p: [2.6, 1.5, 7.4], l: [0, 3.1, -6] }, 22], ['wait', 22] ] };

  // ---------- スタッフロール ----------
  const cut = (b, stage) => [['until', M(b) - 0.32], ['fade', 1, 0.28], ['stage', stage]], on = () => ['fade', 0, 0.35];
  const U = b => ['until', M(b)];
  const ROLL = { id: 'staffroll', music: 'main', sync: 1, stage: 'homedawn', steps: [].concat(
    // ファンファーレ：そらに あかりが もどる
    [['fade', 1, 0], ['stars', 'on', { n: 60, a: 0 }], ['cast', { pip: { at: [0, 0.8], yaw: 180 }, ponpo: { at: [-1.5, 0.4], yaw: 170 }, tomori: { at: [1.5, 0.2], yaw: 190, flame: 1 }, hika: { at: [2.4, 0.8], yaw: 185 }, house: { at: [-3.6, -2.4], yaw: 25 }, tree: { at: [4, -2.8] } }], ['cam', { p: [0, 2.2, 9], l: [0, 7.5, -12] }, 0], ['stars', 'back', { d: 7 }], ['fade', 0, 0.5], ['cam', { p: [0, 1.9, 7.6], l: [0, 2.6, -8] }, 6.5],
      U(2), ['fx', 'burst', [-5, 8, -10], 'gold', 40], U(3), ['fx', 'burst', [5, 9, -10], 'cyan', 40], U(4), ['set', 'pip', { yaw: 10 }], ['set', 'ponpo', { yaw: 15 }], ['set', 'tomori', { yaw: -8 }], ['set', 'hika', { yaw: -15 }], ['anim', 'pip', 'cheer', 'h'], ['anim', 'ponpo', 'hop', 'h'], ['cam', { p: [3.4, 1.4, 5.8], l: [0.4, 1.3, 0] }, 0], ['cam', { p: [-1.6, 1.5, 5.4], l: [0.5, 1.1, 0] }, 6.6], ['anim', 'hika', 'hop', 'h'], ['anim', 'tomori', 'nod', 'h'], U(6), ['anim', 'pip', 'wave', 'h'], ['anim', 'ponpo', 'wave', 'h'], ['fx', 'burst', [0, 5, -6], 'pink', 40]],
    // 弦の 主題：はじまりの 草原を かける
    cut(8, 'mission:g1:g1m1'), [['cast', { pip: { at: [-6, 0.6], yaw: 90 }, ponpo: { at: [-7.6, 0.2], yaw: 90 }, potta: { at: [1.2, -1.2], yaw: 0 } }], ['cam', { p: [-3.4, 1.7, 7], l: [-3.2, 1, 0] }, 0], ['go', 'pip', [4.6, 0.6], 6.6, { run: 1 }], ['go', 'ponpo', [3.2, 0.2], 6.8, { run: 1 }], ['cam', { p: [3.2, 1.7, 7], l: [3, 1, 0] }, 6.8, { ease: 'l' }], ['anim', 'potta', 'wave', 'h'], on(),
      U(12), ['cam', 'two:pip,potta', 0, { az: 24 }], ['face', 'pip', 'potta'], ['face', 'potta', 'pip'], ['anim', 'pip', 'hop', 'h'], U(14), ['anim', 'potta', 'cheer', 'h'], ['fx', 'burst', 'potta', 'pink', 24]],
    cut(16, 'mission:g2:g2m1'), [['cast', { pip: { at: [4.5, 0.8], yaw: -90 }, ponpo: { at: [6, 0.2], yaw: -90 }, kamakku: { at: [-1.6, -0.6], yaw: 20 } }], ['cam', { p: [1, 0.9, 6.2], l: [0.6, 1.3, 0] }, 0], ['anim', 'pip', 'spin'], ['go', 'pip', [-0.2, 0.8], 5.4, { slide: 1 }], ['go', 'ponpo', [1.6, 0.5], 6, { slide: 1 }], ['anim', 'ponpo', 'dizzy'], ['cam', { p: [-0.6, 2.1, 6.8], l: [-0.4, 1, 0] }, 6.4], on(),
      U(20), ['cam', 'two:kamakku,pip', 0, { az: -20 }], ['face', 'pip', 'kamakku'], ['face', 'kamakku', 'pip'], ['anim', 'pip', 'cheer', 'h'], ['anim', 'ponpo', 'idle'], ['anim', 'kamakku', 'nod', 'h'], U(22), ['fx', 'burst', 'pip', 'white', 24], ['anim', 'kamakku', 'wave', 'h']],
    // オーボエ：しずかな 夜
    cut(24, 'old'), [['stars', 'on', { n: 34, a: 0.9 }], ['cast', { tomori: { at: [-0.9, 0], face: 'hika', flame: 1 }, hika: { at: [0.7, 0.4], face: 'tomori' }, tree: { at: [-3.8, -2.4] }, lamp: { at: [2.6, -0.9] }, lt: { k: 'light', at: [0.7, 0.4], h: 1.1, col: 'gold', size: 1.8, a: 0.8 } }], ['cam', { p: [3.6, 1.5, 6.6], l: [0, 1.3, -1] }, 0], ['cam', { p: [-2.4, 1.7, 6], l: [0, 1.2, -1] }, 13.4], on(), U(26), ['anim', 'hika', 'offer', 'h'], U(28), ['anim', 'tomori', 'hug', 'c'], U(30), ['anim', 'hika', 'look', 'h']],
    cut(32, 'mission:g5:g5m1'), [['cast', { pip: { at: [0.9, 0.6], face: 'pukuri' }, pukuri: { at: [-0.9, 0.2], face: 'pip' }, ponpo: { at: [2.4, -0.4], yaw: -30 } }], ['cam', { p: [0, 3.2, 8.4], l: [0, 1.2, 0] }, 0], ['cam', { p: [1.8, 1.5, 5.4], l: [0, 1.0, 0] }, 11], on(), U(34), ['anim', 'pukuri', 'spin', 'h'], ['fx', 'burst', 'pukuri', 'cyan', 24], U(36), ['anim', 'pip', 'float', 'h'], ['go', 'pip', [0.9, 0.6], 5, { arc: 1.1, slide: 1 }], U(38), ['anim', 'ponpo', 'wave', 'h'], ['anim', 'pukuri', 'cheer', 'h']],
    // 金管：あつい 星、まわる 歯車
    cut(40, 'mission:g3:g3m2'), [['cast', { pip: { at: [-0.8, 0.7], yaw: 10 }, yakan: { at: [0.8, 0.4], yaw: -10 } }], ['cam', { p: [-1.8, 3.4, 4.6], l: [0.1, 0.8, 0] }, 0], ['cam', { p: [2.0, 3.2, 4.8], l: [0.1, 0.8, 0] }, 6.6], on(), ['anim', 'yakan', 'roar'], ['fx', 'burst', 'yakan', 'orange', 40], U(42), ['anim', 'pip', 'cheer', 'a'], ['anim', 'yakan', 'cheer', 'h'], ['fx', 'burst', [0, 4, -3], 'red', 40]],
    cut(44, 'mission:g6:g6m1'), [['cast', { pip: { at: [1.3, 0.6], yaw: -20 }, chiku: { at: [-0.8, 0.2], yaw: 20 }, ponpo: { at: [3, -0.4], yaw: -30 } }], ['cam', { p: [3, 1, 5.6], l: [0.2, 1.3, 0] }, 0], ['cam', { p: [-2.6, 1.5, 5.8], l: [0.2, 1.1, 0] }, 6.6], on(), ['anim', 'chiku', 'spin', 'h'], U(46), ['anim', 'pip', 'hop', 'h'], ['anim', 'ponpo', 'hop', 'h'], ['anim', 'chiku', 'cheer', 'h'], ['fx', 'burst', 'chiku', 'gold', 30]],
    // 全員の 主題
    cut(48, 'mission:g4:g4m1'), [['cast', { pip: { at: [-6, 0.8], yaw: 90 }, kurim: { at: [-7.4, 0.2], yaw: 90 }, ponpo: { at: [-8.8, 0.6], yaw: 90 } }], ['cam', { p: [-2, 2.2, 8], l: [-2.6, 1, 0] }, 0], ['go', 'pip', [3.6, 0.8], 6.4, { run: 1 }], ['go', 'kurim', [2.2, 0.2], 6.4, { run: 1 }], ['go', 'ponpo', [0.8, 0.6], 6.4, { run: 1 }], ['cam', { p: [2.6, 1.6, 7], l: [2.2, 1, 0] }, 6.8, { ease: 'l' }], on(), U(52), ['cam', { p: [2.2, 1.1, 6], l: [2.2, 1.3, 0] }, 0], ['face', 'pip', 0], ['face', 'kurim', 0], ['face', 'ponpo', 0], ['anim', 'pip', 'cheer', 'h'], ['anim', 'kurim', 'cheer', 'h'], ['anim', 'ponpo', 'cheer', 'h'], ['fx', 'burst', [2.2, 4, -2], 'pink', 50], U(54), ['fx', 'burst', [0.6, 4.6, -2], 'cyan', 50]],
    cut(56, 'mission:g7:g7m1'), [['cast', { mofu: { at: [0.2, -0.4], yaw: 0 }, pip: { at: [-1.8, 0.6], face: 'mofu' }, ponpo: { at: [2.2, 0.6], face: 'mofu' } }], ['cam', { p: [-4.4, 1.6, 5.4], l: [0, 1.2, 0] }, 0], ['cam', { p: [4.2, 1.6, 5.6], l: [0, 1.2, 0] }, 13.4], on(), ['anim', 'mofu', 'float', 'h'], U(58), ['anim', 'ponpo', 'scared'], U(60), ['anim', 'pip', 'spin', 'h'], ['anim', 'ponpo', 'spin', 'h'], ['fx', 'burst', 'mofu', 'violet', 40], U(62), ['anim', 'pip', 'cheer', 'h'], ['anim', 'ponpo', 'cheer', 'h']],
    // おうさまと なかなおり
    cut(64, 'crowndawn'), [['stars', 'on', { n: 40, a: 0.8 }], ['cast', { king: { at: [0, -1.2], yaw: 0 }, hika: { at: [-1.8, 0.6], face: 'king' }, pip: { at: [1.8, 0.8], face: 'king' }, pola: { at: [3.2, 0], yaw: -20 } }], ['cam', { p: [-1, 1.4, 9.6], l: [-1.5, 2.2, -2] }, 0], ['cam', { p: [-1.6, 2.6, 7.8], l: [-1.5, 1.5, -1] }, 9], on(), U(66), ['anim', 'king', 'bow'], U(67), ['anim', 'pip', 'bow'], U(68), ['anim', 'king', 'hug', 'h'], ['go', 'hika', [-0.9, 0.2], 1.6, { face: 'king' }], U(70), ['anim', 'hika', 'hop', 'h'], ['anim', 'pip', 'cheer', 'h'], ['anim', 'pola', 'cheer', 'h'], ['fx', 'burst', 'king', 'gold', 60]],
    // ほしみ台：みんな
    cut(72, 'deckdawn'), [['stars', 'on', { n: 40, a: 0.8 }], ['cast', { tomori: { at: [-1.2, -0.8], yaw: 10, flame: 1 }, hika: { at: [-0.3, -0.2], yaw: 5 }, ponpo: { at: [-2.5, 0.4], yaw: 15 }, yomu: { at: [2.8, -0.5], yaw: -15 }, katatsu: { at: [3.6, 0.6], yaw: -20 }, pip: { at: [0.6, 0.9], yaw: 0 } }], ['cam', { p: [-5, 2.2, 6.4], l: [0.4, 1.4, 0] }, 0], ['cam', { p: [4.4, 2.6, 7.4], l: [0.4, 1.6, 0] }, 13.4], on(), U(74), ['anim', 'pip', 'wave', 'h'], ['anim', 'ponpo', 'wave', 'h'], ['anim', 'yomu', 'wave', 'h'], U(76), ['anim', 'katatsu', 'wave', 'h'], ['anim', 'tomori', 'wave', 'h'], ['anim', 'hika', 'hop', 'h'], U(78), ['anim', 'pip', 'cheer', 'h'], ['anim', 'ponpo', 'cheer', 'h'], ['fx', 'burst', [-3, 6, -4], 'gold', 50], ['fx', 'burst', [4, 6, -4], 'pink', 50]],
    // フィナーレ：おうちの 星から、そらへ
    cut(80, 'home'), [['stars', 'on', { n: 70, a: 1 }], ['cast', { pip: { at: [0, 0.8], yaw: 180, back: 1 }, ponpo: { at: [-1.4, 0.5], yaw: 175, back: 1 }, tomori: { at: [1.4, 0.3], yaw: 185, flame: 1, back: 1 }, hika: { at: [2.5, 0.8], yaw: 190, back: 1 }, king: { at: [-4.8, -2.4], yaw: 165, back: 1 }, house: { at: [5.4, -3.6], yaw: -25 }, tree: { at: [4.4, -2.8] } }], ['cam', { p: [0, 1.5, 5.6], l: [0, 2.0, -6] }, 0], ['cam', { p: [0, 2.8, 11], l: [0, 5.0, -12] }, 13], on(),
      U(84), ['fx', 'fire', [-6, 6, -12], 'gold', 60], U(85), ['fx', 'fire', [6, 7, -12], 'cyan', 60], U(86), ['fx', 'fire', [-2, 9, -12], 'pink', 60], U(87), ['fx', 'fire', [3, 5, -12], 'violet', 60], U(88), ['anim', 'pip', 'cheer'], ['anim', 'ponpo', 'cheer'], ['anim', 'hika', 'hop'], ['fx', 'fire', [0, 8, -12], 'gold', 90], ['cam', { p: [0, 3.2, 13], l: [0, 6.8, -14] }, 9], U(90), ['fx', 'fire', [-7, 7, -12], 'orange', 70], U(91), ['fx', 'fire', [7, 8, -12], 'green', 70], U(92), ['fx', 'fire', [0, 10, -12], 'white', 90],
      ['until', M(93) + 60 / 138], ['flash', 0.7], ['fx', 'fire', [-5, 8, -12], 'gold', 90], ['fx', 'fire', [5, 8, -12], 'pink', 90], ['fx', 'fire', [0, 6, -12], 'cyan', 90], ['until', 167.6], ['fade', 1, 1.4]]) };

  // 名前の カード：[出る 小節, 消える 小節, 見出し, 行, とくべつな 形]。x = { L(ja,en), name(だれ), stats:[行], title }
  function cards(x) {
    const L = x.L, us = L('ひまつぶし工房', 'Himatsubushi Kobo'), met = a => a.map(x.name);
    return [
      [0.6, 3.8, x.title, [L('スタッフロール', 'Staff Roll')], 'logo'],
      [8.4, 15.4, L('ゲームデザイン・プログラム', 'Game Design & Programming'), [us]],
      [16.4, 23.4, L('星・しかけ・キャラクター', 'Planets, Gadgets & Characters'), [us]],
      [24.4, 31.4, L('おはなし・絵・光', 'Story, Art & Light'), [us]],
      [32.4, 39.4, L('音楽', 'Music'), [L('さっきょく・へんきょく　', 'Composed & arranged by ') + us, L('「メインテーマ」「序曲」', '"Main Theme", "Overture"'), L('「はじまりの そうげん」「かぜの にわ」', '"First Meadow", "Garden of Wind"'), L('「いわの とりで」「ほしみ台の ワルツ」', '"Fortress of Stone", "Station Waltz"'), L('「ねむりぼしの うた」「あばれる ちからもち」', '"Song of the Sleeping Star", "Rampage"'), L('「おもちゃの ぴょんぴょん こうしん」 ほか、銀河の 曲', '"Toy Hop March" and the galaxy tunes')]],
      [40.4, 47.4, L('オーケストラの 音', 'Orchestra Samples'), ['VSCO 2 Community Edition', 'Versilian Community Sample Library', 'Versilian Studios (CC0)']],
      [48.4, 55.4, L('ほしみ台の なかま', 'Friends of the Station'), met(['pip', 'ponpo', 'tomori', 'yomu', 'katatsu', 'hika'])],
      [56.4, 63.4, L('銀河の みんな', 'People of the Galaxies'), met(['potta', 'kamakku', 'yakan', 'kurim', 'pukuri', 'chiku', 'mofu', 'pola'])],
      [64.4, 71.4, L('きみの ぼうけん', 'Your Adventure'), x.stats],
      [72.4, 79.4, L('スペシャルサンクス', 'Special Thanks'), [L('さいごまで 星を わたってくれた きみ', 'You, who crossed the stars to the very end')]],
      [80.6, 87.4, L('あかりは みんなの ところへ', 'The Lights Went Home'), [L('わけた火は、だれかの 中で つづきます。', 'A flame you share lives on in someone else.')]],
      [93.25, 999, L('おしまい', 'The End'), [L('あそんでくれて ありがとう！', 'Thank you for playing!')], 'logo'],
    ].map(c => ({ a: M(c[0]), b: M(c[1]), h: c[2], p: c[3], k: c[4] || '' }));
  }
  const GalaxyShow = { TUNES, GAL_TUNE, url, tuneFor, isStory, deckOf, SAD, OPENING, ROLL, cards, M, LEN: 169 };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyShow; else root.GalaxyShow = GalaxyShow;
})(typeof window !== 'undefined' ? window : globalThis);
