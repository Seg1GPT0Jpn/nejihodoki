// ひまつぶし ミュージックの 曲の 一覧：ぐるぐる星わたり（galaxy/show.js の TUNES）と ほかの ゲーム（common/tunes.js の TUNES）を まとめる
// 曲を 足した ときは もとの 表に ja・en を 書けば ここにも 出る。どの ゲームで 流れるかは GAMES（tools/tests/unit/music-room.test.js が ページと くらべる）
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, S = node ? require('../galaxy/show.js') : root.GalaxyShow, C = node ? require('../common/tunes.js') : root.KoboTunes;
  const LIVE = 23; // 公開ずみの 銀河の 数（公開する ときに ふやす）
  const PLACE = { over: 'タイトル', main: 'オープニング', box: '絵本と、かなしい場面', deck1: 'ほしみ台', deck2: 'ほしみ台（銀河をすくうと楽器がふえる）', deck3: 'ほしみ台（銀河をすくうと楽器がふえる）', map: '星の地図', fest: '物語：星まつりの夜', fall: '物語：星がきえるとき', raid: '物語：大きなかげ', wish: '物語：灯台の火', home: '物語：エンディング', voyage: '物語：いってきます',
    boss1: 'ボス', boss2: 'ボスが怒ったとき', boss3: '深い所のボス', boss3b: '深い所のボスが怒ったとき', boss4: '大きなボス', boss4b: '大きなボスが怒ったとき', final: '最後の決戦', hunt: 'かくれルミさがし', race: 'かわった姿の銀河', trial: 'すい星の試練', cave: 'ひみつの星', skylark: 'あかるい銀河の、2つめ・4つめのしごと', engine: 'きかいの銀河の、2つめ・4つめのしごと', drift: 'しずかな銀河の、2つめ・4つめのしごと', dashlight: 'いそがしい銀河の、2つめ・4つめのしごと' };
  const HEAD = 'over main deck1 deck2 deck3 map box fest fall raid wish home voyage'.split(' '), TAIL = 'boss1 boss2 boss3 boss3b boss4 boss4b final hunt race trial cave skylark engine drift dashlight'.split(' ');
  const PIC = { deck1: 'deck', deck2: 'deck', deck3: 'deck', map: 'deck', box: 'deck', fest: 'deck', fall: 'shadow', raid: 'shadow', wish: 'deck', home: 'egg', voyage: 'deck', boss3: 'trench', boss3b: 'trench', boss4: 'boss2', boss4b: 'boss2', final: 'crown', hunt: 'egg', race: 'wind', trial: 'crystal', cave: 'ghost', skylark: 'egg', engine: 'toy', drift: 'crystal', dashlight: 'wind' };
  // どの ゲームの 曲か（1ゲーム 1曲）
  const GAMES = { // 場面で かわる 曲（KoboTunes.scene）
    b_starhop: ['brawl'], b_hop: ['brawl'], b_puzzle: ['brawl'], b_snug: ['brawl'], b_think: ['brawl'], b_jazz: ['brawl'], b_drive: ['brawl'], b_sport: ['brawl'], b_dream: ['brawl'], b_busy: ['brawl'], b_mystery: ['brawl'], b_train: ['brawl'], b_invade: ['brawl'], b_drop: ['brawl'], b_shogi: ['brawl'], b_diamond: ['brawl'], b_fishing: ['brawl'], b_unagi: ['brawl'], b_neji: ['brawl'], b_raft: ['brawl'], b_triple: ['brawl'], b_water: ['brawl'], b_garage: ['brawl'], b_gulp: ['brawl'], b_seed: ['brawl'], b_clue: ['brawl'], b_watch: ['brawl'], b_yarn: ['brawl'], b_green: ['brawl'], b_port: ['brawl'], b_threads: ['brawl'], b_flip: ['brawl'], b_stone: ['brawl'], b_heave: ['brawl'], b_corner: ['brawl'], b_mangan: ['brawl'], b_guess: ['brawl'], b_regal: ['brawl'], b_whodunit: ['brawl'], b_goal: ['brawl'], b_swing: ['brawl'], b_cozy: ['brawl'], b_study: ['brawl'], sparks: ['brawl'], toyfunk: ['brawl'], skyduel: ['brawl'], gearfight: ['brawl'], ember: ['puff'], skate: ['puff'], thunderhop: ['puff'], sweetkeep: ['puff'], lagoon: ['puff'], cogwalk: ['puff'], hush: ['puff'], stardew: ['puff'], bigfoe: ['puff'], study: ['manabi'], dogfight: ['shmup'], mother: ['invade'], siege: ['td'], tug: ['fishing'], storm: ['raft'], chance: ['diamond'], resort: ['sports'], breeze: ['sports'], lamplight: ['town'], riichi: ['mahjong'],
    hop: ['hop'], cozy: ['town'], puzzle: ['blocks'], snug: ['fit'], think: ['sudoku'], jazz: ['cards'], drive: ['shmup'], sport: ['sports'], dream: ['puff'], busy: ['gates'], mystery: ['escape'], train: ['train'], invade: ['invade'], brawl: ['brawl'], rumble: ['brawl'], anthem: ['brawl'], showdown: ['brawl'], drill: ['brawl'], after: ['brawl'], drop: ['drop'], shogi: ['shogi'], diamond: ['diamond'], fishing: ['fishing'], unagi: ['hitsumabushi'],
    neji: ['neji'], raft: ['raft'], triple: ['n59049'], water: ['water'], garage: ['parking'], gulp: ['hole'], seed: ['planet'], clue: ['hitblow'], watch: ['td'], yarn: ['physics'], green: ['minigolf'], port: ['trade'], threads: ['colorcards'], flip: ['reversi'], stone: ['gomoku'], heave: ['crates'], corner: ['maze'], mangan: ['mahjong'], guess: ['akin'], regal: ['chess'], whodunit: ['wordwolf'], goal: ['headkick'], swing: ['highbar'] };
  const BORROW = {}; // 星わたりの 曲を 借りている ゲーム
  const PIECE = { over: 'over', main: 'main6', box: 'box', boss1: 'boss1', deck3: 'walz3' }; // 指揮者ゲームの 曲（ほかは kobo-<名前>。まだ 無い 曲は NOPIECE）
  const NOPIECE = 'deck1 deck2 boss2 hop map fest fall raid wish home voyage boss3 boss3b boss4 boss4b final hunt race trial cave train invade snug brawl anthem rumble showdown drill after drop shogi diamond fishing unagi neji raft triple water garage gulp seed clue watch yarn green port threads flip stone heave corner mangan guess regal whodunit goal swing sparks toyfunk skyduel gearfight ember skate thunderhop sweetkeep lagoon cogwalk hush stardew bigfoe study dogfight mother siege tug storm chance resort breeze lamplight riichi skylark engine drift dashlight b_starhop b_hop b_puzzle b_snug b_think b_jazz b_drive b_sport b_dream b_busy b_mystery b_train b_invade b_drop b_shogi b_diamond b_fishing b_unagi b_neji b_raft b_triple b_water b_garage b_gulp b_seed b_clue b_watch b_yarn b_green b_port b_threads b_flip b_stone b_heave b_corner b_mangan b_guess b_regal b_whodunit b_goal b_swing b_cozy b_study'.split(' ');
  // 気分・場面の プレイリスト（曲は id で。G = galaxy/、C = common/）
  const G = a => a.split(' ').map(k => 'galaxy/' + k), K = a => a.split(' ').map(k => 'common/' + k);
  const THEMES = [
    { id: 'relax', ja: 'ほっと ひといき', en: 'Take a breather', sub: { ja: 'のんびり、やさしい曲', en: 'Slow and gentle' }, t: K('cozy after fishing').concat(G('box deck1 wish onsen canal egg'), K('dream water seed'), G('dawn map')).concat(K('resort lamplight lagoon stardew'), G('drift skylark')) },
    { id: 'focus', ja: 'しゅうちゅうしたいときに', en: 'Time to focus', sub: { ja: '勉強や作業のおともに', en: 'For study and work' }, t: K('think snug puzzle stone shogi').concat(G('crystal wind ice map'), K('triple drill jazz neji clue mystery'), G('deck2')).concat(K('study lamplight')) },
    { id: 'trip', ja: 'ぼうけんに出かけよう', en: 'Off on an adventure', sub: { ja: '胸がはずむ曲', en: 'Tunes that lift you up' }, t: G('voyage main over egg wind dune moon toy').concat(K('anthem hop port train raft swing')).concat(K('breeze ember cogwalk resort'), G('skylark')) },
    { id: 'happy', ja: 'げんきが出る曲', en: 'Cheer up', sub: { ja: '足どりが軽くなる', en: 'A spring in your step' }, t: K('hop goal diamond gulp yarn heave threads busy sport unagi').concat(G('orchard candy fair chalk karuta hunt')).concat(K('toyfunk skate thunderhop sweetkeep tug')) },
    { id: 'battle', ja: 'たたかいの曲', en: 'Battle music', sub: { ja: '手に汗にぎる場面で', en: 'For the tense moments' }, t: G('final boss1 boss2 boss3 boss3b boss4 boss4b raid crown rock lava trial').concat(K('showdown rumble brawl anthem invade drive watch')).concat(K('sparks skyduel gearfight bigfoe dogfight mother siege riichi chance')) },
    { id: 'rush', ja: 'おおあばれ メドレー', en: 'Brawl Mix medley', sub: { ja: 'みんなの曲が、たたかいの曲に', en: 'Every game\'s tune, ready to rumble' }, t: K('b_starhop b_hop b_puzzle b_snug b_think b_jazz b_drive b_sport b_dream b_busy b_mystery b_train b_invade b_drop b_shogi b_diamond b_fishing b_unagi b_neji b_raft b_triple b_water b_garage b_gulp b_seed b_clue b_watch b_yarn b_green b_port b_threads b_flip b_stone b_heave b_corner b_mangan b_guess b_regal b_whodunit b_goal b_swing b_cozy b_study') },
    { id: 'speed', ja: 'かけぬける曲', en: 'Full speed', sub: { ja: '速い曲をあつめました', en: 'The fast ones' }, t: G('race hunt trial final chalk').concat(K('goal rumble yarn drop swing drive')).concat(K('sparks dogfight tug breeze'), G('dashlight')) },
    { id: 'story', ja: '星わたりの物語', en: 'The story of Pip', sub: { ja: '場面の順に聴く', en: 'In story order' }, t: G('fest fall box deck1 wish raid final home voyage main') },
    { id: 'odd', ja: 'ちょっとふしぎ', en: 'A little mysterious', sub: { ja: '夜にひっそり聴きたい', en: 'Best heard at night' }, t: G('ghost shadow doll trench cave crystal fall').concat(K('mystery whodunit guess corner clue')).concat(K('hush'), G('engine drift')) },
    { id: 'water', ja: 'うみと水', en: 'Sea and water', sub: { ja: 'なみの音が聞こえそう', en: 'You can almost hear the waves' }, t: G('sea canal onsen trench ice boss3').concat(K('raft water fishing')).concat(K('lagoon storm tug')) },
    { id: 'wa', ja: '和のひびき', en: 'Sounds of Japan', sub: { ja: '琴と笛と太鼓', en: 'Koto, flute and drums' }, t: K('shogi unagi stone mangan').concat(G('karuta doll onsen')).concat(K('riichi')) },
    { id: 'cards', ja: 'テーブルをかこんで', en: 'Around the table', sub: { ja: 'カードと盤のゲームの曲', en: 'From the card and board games' }, t: K('jazz threads flip regal shogi stone mangan clue whodunit guess garage green').concat(K('riichi')) },
    { id: 'waltz', ja: '3びょうしで', en: 'In three', sub: { ja: 'くるくる回るワルツ', en: 'Waltzes to spin to' }, t: G('deck1 deck2 deck3 ghost').concat(K('triple')).concat(K('skate')) },
  ];
  // いまの 時間の BGM（日本でも 海外でも、その人の 時計で）
  const HOURS = [
    { from: 5, id: 'morning', ja: '朝のBGM', en: 'Morning music', t: K('swing cozy').concat(G('dawn egg wind orchard'), K('neji')) }, { from: 10, id: 'day', ja: '昼のBGM', en: 'Daytime music', t: K('puzzle train').concat(G('sea main'), K('hop heave gulp green')) },
    { from: 16, id: 'evening', ja: '夕方のBGM', en: 'Evening music', t: K('unagi fishing').concat(G('dune canal onsen'), K('sport flip')) }, { from: 19, id: 'night', ja: '夜のBGM', en: 'Night music', t: K('jazz mangan invade').concat(G('deck2 moon crystal map'), K('dream')) }, { from: 23, id: 'late', ja: '真夜中のBGM', en: 'Late-night music', t: G('box deck1 ghost wish').concat(K('mystery stone water seed')) },
  ];
  const hourOf = h => HOURS.slice().reverse().find(x => h >= x.from) || HOURS[HOURS.length - 1];
  function list() {
    const out = [], num = {}; for (const g in S.GAL_TUNE) num[S.GAL_TUNE[g]] = +g.slice(1);
    const lent = {}; for (const k in BORROW) lent[C.TUNES[k].f] = BORROW[k];
    const keys = HEAD.concat(Object.keys(num).sort((a, b) => num[a] - num[b]), TAIL);
    const piece = k => NOPIECE.includes(k) ? '' : 'kobo-' + (PIECE[k] || k);
    keys.forEach(k => { const t = S.TUNES[k], n = num[k] || 0, live = n <= LIVE; out.push({ id: 'galaxy/' + k, src: 'galaxy', url: 'galaxy/' + S.url(k), ja: t.ja, en: t.en, n, live, loop: t.loop, piece: piece(k), where: PLACE[k] || (live ? '{n}番目の銀河' : 'これから登場する銀河'),
      games: ['galaxy'].concat(lent[t.f] || []), pic: k === 'over' || k === 'main' || !live ? '' : 'img/music/' + (PIC[k] || k) + '.webp' }); });
    Object.keys(C.TUNES).forEach(k => { const t = C.TUNES[k]; if (!GAMES[k]) return; out.push({ id: 'common/' + k, src: 'common', url: 'common/bgm/' + t.f + '?b=' + t.b, ja: t.ja, en: t.en, live: true, loop: t.loop, piece: piece(k), games: GAMES[k], pic: '', quiet: k === 'hop' ? 0.78 : 1 }); });
    return out;
  }
  // ながさチェンジ：前奏 → くり返しの 所を なんども → さいごは FADE 秒で 消える。標本の 数で 数える（つなぎ目に すきまが できない）
  // plan(曲の 長さ, はじめ, おわり, ほしい 長さ, FADE) → { intro, body, n, tail }：intro + body*n + tail = ほしい 長さ、tail は かならず FADE より 長い
  function plan(a, b, total, fade) { const L = b - a; if (!(a >= 0) || !(L > 0) || total <= a + fade) return null; const n = Math.floor((total - a - fade) / L); return { intro: a, body: L, n, tail: total - a - n * L }; }
  const api = { list, LIVE, GAMES, BORROW, PLACE, THEMES, HOURS, hourOf, plan }; root.KoboMusic = api; if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
