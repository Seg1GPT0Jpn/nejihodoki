// ひまつぶし ミュージックの 曲の 一覧：ぐるぐる星わたり（galaxy/show.js の TUNES）と ほかの ゲーム（common/tunes.js の TUNES）を まとめる
// 曲を 足した ときは もとの 表に ja・en を 書けば ここにも 出る。どの ゲームで 流れるかは GAMES（tools/tests/unit/music-room.test.js が ページと くらべる）
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports, S = node ? require('../galaxy/show.js') : root.GalaxyShow, C = node ? require('../common/tunes.js') : root.KoboTunes;
  const LIVE = 15; // 公開ずみの 銀河の 数（公開する ときに ふやす）
  const PLACE = { over: 'タイトル', main: 'オープニング', box: '絵本と、かなしい場面', deck1: 'ほしみ台', deck2: 'ほしみ台（銀河をすくうと楽器がふえる）', deck3: 'ほしみ台（銀河をすくうと楽器がふえる）', boss1: 'ボス', boss2: 'ボスが怒ったとき' };
  const GAMES = {
    hop: ['hop'], cozy: ['fishing', 'hitsumabushi', 'raft', 'town', 'trade', 'train'], puzzle: ['blocks', 'crates', 'drop', 'fit', 'hitblow', 'maze', 'n59049', 'neji', 'parking', 'physics', 'water'],
    think: ['chess', 'gomoku', 'reversi', 'shogi', 'sudoku'], jazz: ['akin', 'cards', 'colorcards', 'mahjong', 'wordwolf'], drive: ['invade', 'shmup'], sport: ['diamond', 'headkick', 'highbar', 'sports'],
    dream: ['puff'], busy: ['brawl', 'gates', 'hole', 'td'], mystery: ['escape'],
  };
  const BORROW = { planet: ['planet'], golf: ['minigolf'] }; // 星わたりの 曲を 借りている ゲーム
  const PIECE = { over: 'over', main: 'main6', box: 'box', boss1: 'boss1', deck3: 'walz3' }; // 指揮者ゲームの 曲（ほかは kobo-<名前>。まだ 無い 曲は NOPIECE）
  const NOPIECE = ['deck1', 'deck2', 'boss2', 'hop'];
  // 気分・場面の プレイリスト（曲は id で。G = galaxy/、C = common/）
  const G = a => a.split(' ').map(k => 'galaxy/' + k), K = a => a.split(' ').map(k => 'common/' + k);
  const THEMES = [
    { id: 'relax', ja: 'ほっと ひといき', en: 'Take a breather', sub: { ja: 'のんびり、やさしい曲', en: 'Slow and gentle' }, t: K('cozy').concat(G('box deck1 onsen canal egg'), K('dream'), G('dawn')) },
    { id: 'focus', ja: 'しゅうちゅうしたいときに', en: 'Time to focus', sub: { ja: '勉強や作業のおともに', en: 'For study and work' }, t: K('think puzzle').concat(G('crystal wind ice'), K('jazz mystery'), G('deck2')) },
    { id: 'trip', ja: 'ぼうけんに出かけよう', en: 'Off on an adventure', sub: { ja: '胸がはずむ曲', en: 'Tunes that lift you up' }, t: G('main over egg wind dune moon toy').concat(K('hop')) },
    { id: 'happy', ja: 'げんきが出る曲', en: 'Cheer up', sub: { ja: '足どりが軽くなる', en: 'A spring in your step' }, t: K('hop busy sport').concat(G('orchard candy fair chalk karuta')) },
    { id: 'battle', ja: 'たたかいの曲', en: 'Battle music', sub: { ja: '手に汗にぎる場面で', en: 'For the tense moments' }, t: G('boss1 boss2 crown rock lava').concat(K('drive sport')) },
    { id: 'odd', ja: 'ちょっとふしぎ', en: 'A little mysterious', sub: { ja: '夜にひっそり聴きたい', en: 'Best heard at night' }, t: G('ghost shadow doll trench crystal').concat(K('mystery')) },
    { id: 'water', ja: 'うみと水', en: 'Sea and water', sub: { ja: 'なみの音が聞こえそう', en: 'You can almost hear the waves' }, t: G('sea canal onsen trench ice') },
    { id: 'waltz', ja: '3びょうしで', en: 'In three', sub: { ja: 'くるくる回るワルツ', en: 'Waltzes to spin to' }, t: G('deck1 deck2 deck3 ghost') },
  ];
  // いまの 時間の BGM（日本でも 海外でも、その人の 時計で）
  const HOURS = [
    { from: 5, id: 'morning', ja: '朝のBGM', en: 'Morning music', t: G('dawn egg').concat(K('cozy'), G('wind orchard')) }, { from: 10, id: 'day', ja: '昼のBGM', en: 'Daytime music', t: K('puzzle').concat(G('sea main'), K('hop busy')) },
    { from: 16, id: 'evening', ja: '夕方のBGM', en: 'Evening music', t: G('dune canal onsen').concat(K('sport cozy')) }, { from: 19, id: 'night', ja: '夜のBGM', en: 'Night music', t: K('jazz').concat(G('deck2 moon crystal'), K('dream')) }, { from: 23, id: 'late', ja: '真夜中のBGM', en: 'Late-night music', t: G('box deck1 ghost').concat(K('mystery think')) },
  ];
  const hourOf = h => HOURS.slice().reverse().find(x => h >= x.from) || HOURS[HOURS.length - 1];
  function list() {
    const out = [], num = {}; for (const g in S.GAL_TUNE) num[S.GAL_TUNE[g]] = +g.slice(1);
    const lent = {}; for (const k in BORROW) lent[C.TUNES[k].f] = BORROW[k];
    const keys = ['over', 'main', 'deck1', 'deck2', 'deck3', 'box'].concat(Object.keys(num).sort((a, b) => num[a] - num[b]), ['boss1', 'boss2']);
    const piece = k => NOPIECE.includes(k) ? '' : 'kobo-' + (PIECE[k] || k);
    keys.forEach(k => { const t = S.TUNES[k], n = num[k] || 0, live = n <= LIVE; out.push({ id: 'galaxy/' + k, src: 'galaxy', url: 'galaxy/' + S.url(k), ja: t.ja, en: t.en, n, live, loop: t.loop, piece: piece(k), where: PLACE[k] || (live ? '{n}番目の銀河' : 'これから登場する銀河'),
      games: ['galaxy'].concat(lent[t.f] || []), pic: k === 'over' || k === 'main' || !live ? '' : k.indexOf('deck') === 0 || k === 'box' ? 'img/music/deck.webp' : 'img/music/' + k + '.webp' }); });
    Object.keys(C.TUNES).forEach(k => { const t = C.TUNES[k]; if (!GAMES[k]) return; out.push({ id: 'common/' + k, src: 'common', url: 'common/bgm/' + t.f + '?b=' + t.b, ja: t.ja, en: t.en, live: true, loop: t.loop, piece: piece(k), games: GAMES[k], pic: '', quiet: k === 'hop' ? 0.78 : 1 }); });
    return out;
  }
  // ながさチェンジ：前奏 → くり返しの 所を なんども → さいごは FADE 秒で 消える。標本の 数で 数える（つなぎ目に すきまが できない）
  // plan(曲の 長さ, はじめ, おわり, ほしい 長さ, FADE) → { intro, body, n, tail }：intro + body*n + tail = ほしい 長さ、tail は かならず FADE より 長い
  function plan(a, b, total, fade) { const L = b - a; if (!(a >= 0) || !(L > 0) || total <= a + fade) return null; const n = Math.floor((total - a - fade) / L); return { intro: a, body: L, n, tail: total - a - n * L }; }
  const api = { list, LIVE, GAMES, BORROW, PLACE, THEMES, HOURS, hourOf, plan }; root.KoboMusic = api; if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
