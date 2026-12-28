// ひまつぶし工房：いろいろな ゲームで 使う BGM の 一覧と、画面に 合わせて 流す しくみ（曲の 作り方は tools/bgm/README.md）
//   <script src="../common/tunes.js" data-tune="puzzle"></script>   これだけで、さいしょの 操作の あと ずっと その曲が 流れる（audio.js の あとに 書く）
//   KoboTunes.follow(() => ({ k: 'hop', g: 0.6 }))   いま 流したい曲と 大きさ（0..1）。null なら 静か。0.25秒ごとに 聞く
// 音が 出ない あいだ（さいしょの 操作の 前・ミュート・BGM 0）は、曲の ファイルを 取りに 行かない（common/audio.js の bgm）
(function (root) {
  'use strict';
  const TUNES = {
    hop: { f: 'hop-march.mp3', b: 1, loop: [6.1, 114.1], g: 0.5, ja: 'ピップの ぴょんぴょん こうしん', en: 'Pip\'s Hop Hop March' },
    starhop: { dir: 'galaxy/bgm/', f: 'meadow.mp3', b: 1, loop: [9.623684, 135.939474], g: 0.42, ja: 'はじまりの そうげん', en: 'Meadow of Beginnings' },
    // pack（tools/bgm/songs.py の 曲）
    cozy: { f: 'cozy.mp3', b: 1, loop: [10.150000, 110.150000], g: 0.42, ja: 'のんびり ひより', en: 'Easy Afternoon' },
    puzzle: { f: 'puzzle.mp3', b: 1, loop: [9.038889, 97.927778], g: 0.36, ja: 'つみきの じかん', en: 'Block Time' },
    think: { f: 'think.mp3', b: 1, loop: [12.781579, 113.834211], g: 0.36, ja: 'しずかな いって', en: 'A Quiet Move' },
    jazz: { f: 'jazz.mp3', b: 1, loop: [8.018852, 86.707377], g: 0.4, ja: 'カードの よる', en: 'Card Night' },
    drive: { f: 'drive.mp3', b: 1, loop: [6.550000, 70.550000], g: 0.42, ja: 'よぞらの はつげき', en: 'Night Sortie' },
    sport: { f: 'sport.mp3', b: 1, loop: [7.007143, 75.578571], g: 0.42, ja: 'きょうは しあい', en: 'Game Day' },
    dream: { f: 'dream.mp3', b: 1, loop: [8.721429, 94.435714], g: 0.42, ja: 'ふわふわ そら', en: 'Puffy Sky' },
    busy: { f: 'busy.mp3', b: 1, loop: [6.303846, 67.842308], g: 0.4, ja: 'どたばた こうば', en: 'Bustling Workshop' },
    mystery: { f: 'mystery.mp3', b: 1, loop: [11.578571, 103.007143], g: 0.4, ja: 'からくりの へや', en: 'The Clockwork Room' },
    train: { f: 'train.mp3', b: 1, loop: [7.871981, 85.291336], g: 0.42, ja: 'つぎの えきへ', en: 'Next Station' },
    invade: { f: 'invade.mp3', b: 1, loop: [12.150000, 92.150000], g: 0.42, ja: 'ほしぞらの まもり', en: 'Defend the Night Sky' },
    drop: { f: 'drop.mp3', b: 1, loop: [7.106522, 76.671739], g: 0.42, ja: 'くるくる おちて', en: 'Tumble Down Dance' },
    shogi: { f: 'shogi.mp3', b: 1, loop: [12.781579, 113.834211], g: 0.36, ja: 'いっての おもみ', en: 'Weight of a Move' },
    diamond: { f: 'diamond.mp3', b: 1, loop: [7.422727, 80.150000], g: 0.42, ja: 'かっとばせ ひまリーグ', en: 'Swing for the Fences' },
    fishing: { f: 'fishing.mp3', b: 1, loop: [11.059091, 98.331818], g: 0.36, ja: 'うきと ひるねと', en: 'Float and Nap' },
    unagi: { f: 'unagi.mp3', b: 1, loop: [7.769048, 83.959524], g: 0.42, ja: 'すみびの まつりばやし', en: 'Charcoal Festival' },
    neji: { f: 'neji.mp3', b: 1, loop: [8.425862, 91.184483], g: 0.42, ja: 'くるくる ねじまわし', en: 'Turn of the Screw' },
    raft: { f: 'raft.mp3', b: 1, loop: [9.380769, 101.688462], g: 0.42, ja: 'なみの うえの いえ', en: 'A House on the Waves' },
    triple: { f: 'triple.mp3', b: 1, loop: [5.367391, 88.845652], g: 0.42, ja: 'さんばい さんばい', en: 'Three by Three' },
    water: { f: 'water.mp3', b: 1, loop: [10.150000, 90.150000], g: 0.36, ja: 'いろの しずく', en: 'Drops of Color' },
    garage: { f: 'garage.mp3', b: 1, loop: [8.721429, 77.292857], g: 0.42, ja: 'あおしんごう すすめ', en: 'Green Light Go' },
    gulp: { f: 'gulp.mp3', b: 1, loop: [8.150000, 72.150000], g: 0.42, ja: 'ぜんぶ いただきます', en: 'I\'ll Eat It All' },
    seed: { f: 'seed.mp3', b: 1, loop: [12.150000, 108.150000], g: 0.36, ja: 'ほしの たね', en: 'Seed of a World' },
    clue: { f: 'clue.mp3', b: 1, loop: [8.415658, 74.622555], g: 0.42, ja: 'すいりの じかん', en: 'Time to Deduce' },
    watch: { f: 'watch.mp3', b: 1, loop: [8.285593, 89.641525], g: 0.42, ja: 'よまわり くぎうちたい', en: 'Night Watch Brigade' },
    yarn: { f: 'yarn.mp3', b: 1, loop: [6.725342, 72.478767], g: 0.42, ja: 'けいとだま ころころ', en: 'Rolling Yarn' },
    green: { f: 'green.mp3', b: 1, loop: [8.018852, 70.969672], g: 0.42, ja: 'つくえの うえの コース', en: 'Tabletop Links' },
    port: { f: 'port.mp3', b: 1, loop: [9.038889, 97.927778], g: 0.42, ja: 'せかいの みなとへ', en: 'Ports of the World' },
    threads: { f: 'threads.mp3', b: 1, loop: [7.769048, 83.959524], g: 0.42, ja: 'いとの カーニバル', en: 'Carnival of Threads' },
    flip: { f: 'flip.mp3', b: 1, loop: [8.425862, 74.632759], g: 0.42, ja: 'くろと しろの タンゴ', en: 'Black and White Tango' },
    stone: { f: 'stone.mp3', b: 1, loop: [11.059091, 98.331818], g: 0.36, ja: 'いし ひとつ', en: 'A Single Stone' },
    heave: { f: 'heave.mp3', b: 1, loop: [9.206604, 99.772642], g: 0.42, ja: 'よいしょの うた', en: 'The Heave-Ho Song' },
    corner: { f: 'corner.mp3', b: 1, loop: [9.380769, 83.226923], g: 0.42, ja: 'まがりかどの むこう', en: 'Around the Corner' },
    mangan: { f: 'mangan.mp3', b: 1, loop: [9.038889, 80.150000], g: 0.36, ja: 'まんがんの よる', en: 'Mangan Night' },
    guess: { f: 'guess.mp3', b: 1, loop: [9.380769, 83.226923], g: 0.42, ja: 'こころの とびら', en: 'Door to Your Thoughts' },
    regal: { f: 'regal.mp3', b: 1, loop: [9.750000, 86.550000], g: 0.36, ja: 'おうさまの まえで', en: 'Before the King' },
    whodunit: { f: 'whodunit.mp3', b: 1, loop: [7.891935, 69.827419], g: 0.42, ja: 'ウソつきは だれだ', en: 'Who Is the Liar' },
    goal: { f: 'goal.mp3', b: 1, loop: [6.465789, 69.623684], g: 0.42, ja: 'ゴール めがけて', en: 'Straight for Goal' },
    swing: { f: 'swing.mp3', b: 1, loop: [11.400000, 86.400000], g: 0.42, ja: 'あさやけに とぶ', en: 'Leap into Sunrise' },
    anthem: { f: 'anthem.mp3', b: 1, loop: [18.331818, 171.059091], g: 0.42, ja: 'ともしびは つづく', en: 'The Light We Carry' },
    brawl: { f: 'brawl.mp3', b: 1, loop: [17.541304, 101.019565], g: 0.42, ja: 'ともしびは つづく（あつまれ）', en: 'The Light We Carry: Gathering' },
    rumble: { f: 'rumble.mp3', b: 1, loop: [16.150000, 80.150000], g: 0.42, ja: 'ともしびは つづく（まっただなか）', en: 'The Light We Carry: In the Thick of It' },
    showdown: { f: 'showdown.mp3', b: 1, loop: [15.148639, 111.148639], g: 0.42, ja: 'ともしびは つづく（けっせん）', en: 'The Light We Carry: Showdown' },
    drill: { f: 'drill.mp3', b: 1, loop: [8.415658, 74.622555], g: 0.42, ja: 'ともしびは つづく（けいこば）', en: 'The Light We Carry: Practice Room' },
    after: { f: 'after.mp3', b: 1, loop: [10.584783, 94.063043], g: 0.42, ja: 'ともしびは つづく（よいん）', en: 'The Light We Carry: Afterglow' },
    snug: { f: 'snug.mp3', b: 1, loop: [19.504839, 127.891935], g: 0.42, ja: 'ぴたり、はまる', en: 'A Perfect Fit' },
    sparks: { f: 'sparks.mp3', b: 1, loop: [5.864286, 74.435714], g: 0.42, ja: 'ぶつかりあう ひばな', en: 'Sparks Fly' },
    toyfunk: { f: 'toyfunk.mp3', b: 1, loop: [9.080429, 111.937571], g: 0.42, ja: 'おもちゃばこ ファンク', en: 'Toy Box Funk' },
    skyduel: { f: 'skyduel.mp3', b: 1, loop: [6.725342, 85.629452], g: 0.42, ja: 'くもの うえの しょうぶ', en: 'Duel Above the Clouds' },
    gearfight: { f: 'gearfight.mp3', b: 1, loop: [7.314179, 93.284328], g: 0.42, ja: 'はぐるまの まんなか', en: 'Heart of the Gears' },
    ember: { f: 'ember.mp3', b: 1, loop: [7.007143, 89.292857], g: 0.42, ja: 'ぐつぐつ スキップ', en: 'Bubbling Skip' },
    skate: { f: 'skate.mp3', b: 1, loop: [4.765385, 87.842308], g: 0.42, ja: 'つるつる わらった', en: 'Slip, Slide, Smile' },
    thunderhop: { f: 'thunderhop.mp3', b: 1, loop: [6.550000, 83.350000], g: 0.42, ja: 'ゴロゴロ らっぱたい', en: 'Rumble Bugle Band' },
    sweetkeep: { f: 'sweetkeep.mp3', b: 1, loop: [7.769048, 99.197619], g: 0.42, ja: 'おやつの おしろ', en: 'The Teatime Castle' },
    lagoon: { f: 'lagoon.mp3', b: 1, loop: [10.584783, 135.802174], g: 0.42, ja: 'さんごの ゆめ', en: 'Coral Dreaming' },
    cogwalk: { f: 'cogwalk.mp3', b: 1, loop: [8.037500, 98.037500], g: 0.42, ja: 'ガタゴト おさんぽ', en: 'Rattle Walk' },
    hush: { f: 'hush.mp3', b: 1, loop: [9.206604, 117.885849], g: 0.42, ja: 'ひそひそ ろうか', en: 'Whispering Hall' },
    stardew: { f: 'stardew.mp3', b: 1, loop: [8.425862, 107.736207], g: 0.42, ja: 'ほしくずの にわ', en: 'Stardust Garden' },
    bigfoe: { f: 'bigfoe.mp3', b: 1, loop: [5.991159, 76.235061], g: 0.42, ja: 'でっかい やつが きた', en: 'Here Comes the Big One' },
    study: { f: 'study.mp3', b: 1, loop: [9.750000, 124.950000], g: 0.3, ja: 'まなびの こみち', en: 'The Learning Lane' },
    dogfight: { f: 'dogfight.mp3', b: 1, loop: [5.864286, 74.435714], g: 0.42, ja: 'てっぺきの かげ', en: 'Iron Shadow' },
    mother: { f: 'mother.mp3', b: 1, loop: [7.106522, 90.584783], g: 0.42, ja: 'ははぶねが くる', en: 'The Mothership Descends' },
    siege: { f: 'siege.mp3', b: 1, loop: [6.816667, 86.816667], g: 0.42, ja: 'もんばんの おおだいこ', en: 'The Gatekeepers Drum' },
    tug: { f: 'tug.mp3', b: 1, loop: [6.150000, 78.150000], g: 0.42, ja: 'ひいてる ひいてる！', en: 'Fish On!' },
    storm: { f: 'storm.mp3', b: 1, loop: [7.208824, 91.914706], g: 0.42, ja: 'あらしの よる', en: 'Night of the Storm' },
    chance: { f: 'chance.mp3', b: 1, loop: [6.550000, 83.350000], g: 0.42, ja: 'ここで いっぽん', en: 'One Swing Away' },
    resort: { f: 'resort.mp3', b: 1, loop: [9.038889, 115.705556], g: 0.42, ja: 'ぽかぽか みなと', en: 'Harbor in the Warm Sun' },
    breeze: { f: 'breeze.mp3', b: 1, loop: [6.636486, 84.474324], g: 0.42, ja: 'かぜを きって', en: 'Cutting the Wind' },
    lamplight: { f: 'lamplight.mp3', b: 1, loop: [11.857317, 152.345122], g: 0.42, ja: 'まどの あかり', en: 'Light in the Windows' },
    riichi: { f: 'riichi.mp3', b: 1, loop: [7.007143, 89.292857], g: 0.42, ja: 'リーチの こえ', en: 'Calling Riichi' },
    // /pack
  };
  const here = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '', base = here ? here.replace(/tunes\.js.*$/, 'bgm/') : '../common/bgm/';
  const url = k => (TUNES[k].dir ? base + '../../' + TUNES[k].dir : base) + TUNES[k].f + '?b=' + TUNES[k].b; // dir = ほかの ゲームの 曲を 借りる
  function follow(fn) {
    const b = root.KoboAudio && root.KoboAudio.bgm; if (!b || !b.play) return null; b.use(); let kk = '', gg = -1;
    const tick = () => {
      let w = null; try { w = fn(); } catch (e) {} const k = w && TUNES[w.k] ? w.k : '', g = w && w.g != null ? w.g : 1; if (k === kk && g === gg) return;
      if (!k) b.stop(0.8); else { if (k !== kk) b.play(url(k), { loop: TUNES[k].loop, gain: TUNES[k].g, fade: 0.2 }); b.duck(g, k === kk ? 0.4 : 0.02); } kk = k; gg = g;
    };
    tick(); return setInterval(tick, 250);
  }
  // KoboTunes.scene('boss night', () => 名まえ) ：場面で 曲を 替える（'' なら いつもの 曲、null なら 静か）。はじめの 引数は 使う 曲の 一覧（テストが 読む）
  let pick = null; const scene = (names, fn) => { pick = fn; };
  const tag = here && document.currentScript.getAttribute('data-tune'); // さわるまで 読みこまない（見ただけの 人の 通信を 使わない）
  if (tag && TUNES[tag]) { let on = false; const go = () => { if (on) return; on = true; EV.forEach(e => root.removeEventListener(e, go, true)); follow(() => { if (document.body && document.body.classList.contains('thumb')) return null; let k = tag; if (pick) { try { k = pick(); } catch (e) {} if (k === null) return null; if (!TUNES[k]) k = tag; } return { k }; }); }, EV = ['pointerdown', 'keydown', 'touchstart']; EV.forEach(e => root.addEventListener(e, go, { capture: true, passive: true })); if (root.KoboAudio && root.KoboAudio.bgm) root.KoboAudio.bgm.use(); }
  const api = { TUNES, url, follow, scene }; root.KoboTunes = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
