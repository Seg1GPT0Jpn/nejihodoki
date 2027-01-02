// ひまつぶし工房：オフラインでも遊べるようにするための Service Worker（全ゲーム共通）
// はじめに保存するのはハブとその部品（CORE：ハブ・common/・アイコン・offline.html）だけ（Firebase Hosting の転送は1日360MB）。
// ゲームのページ・エンジン・データ（ENGINES。hole の街のデータも）・画像・three.js は、はじめて使ったときに保存する
// （ゲームのページを開いたら、そのゲームの ENGINES を裏でまとめて保存する）。一度開いたゲームは、通信なしでも遊べる。
// 開いたことのないゲームは、オフラインでは offline.html。ゲームを足すときは games.js に足すだけでよい。ページの中身を変えたら BUILD を上げる。
//
// 速さの きまり（BUILD 200 から）：sw-files.js に、この版の ファイルの 中身の しるし（hash）が ある。
//   ・保存してある 写しは この版の ものと 決まっているので、通信で 確かめずに すぐ 返す（はじめての ファイルだけ 取りに行く）
//   ・更新の とき：前の版の 写しは、しるしが 同じなら そのまま 使い、変わった ファイルだけ 取り直す。画面を 待たせる しごと（activate）は しない
//   ・サーバーが もう 次の版に なっていたら（しるしが 合わない）、更新される まで「通信を 先に」に もどす（版が まざらない ように）
const BUILD = 224;
importScripts('common/games.js?b=' + BUILD, 'sw-files.js?b=' + BUILD); // 番号つき：ブラウザに 残った 古い 写しを 使わせない
const REG = self.KOBO_REGISTRY || { version: 0, games: [] };
const FILES = self.KOBO_FILES || {};
const PREFIX = 'kobo-v';
const VERSION = PREFIX + BUILD + '.' + REG.version;
const OFFLINE = './offline.html';
const NAV_TIMEOUT = 4000;
const CORE = ['./common/update-play.js', './common/orient.js', './common/orient-shell.html', './', './index.html', OFFLINE, './firebase-config.js', './manifest.webmanifest',
  './apple-touch-icon.png', './favicon-32.png', // (the manifest icons are fetched by the browser itself when it installs; not needed offline)
  './common/cloud.js', './common/i18n.js', './common/clear-saves.json', './common/versus.js', './common/turnroom.js', './common/games.js', './common/platform.js', './common/achievements.js', './common/rank.js',
  './common/game.js', './common/audio.js', './common/tunes.js', './common/ui.js', './common/howto.js', './common/theme.css', './common/ui.css',
  './common/studyguard.js', './common/friends.js', './common/account.js', './common/news.js', './common/news.json'];
// ゲームのページが読み込む、登録簿にないファイル（エンジン・データ）
const ENGINES = ['./galaxy/places/daybreak.js', './galaxy/daybreak.js', './galaxy/daybreakart.js', './galaxy/places/doodle.js', './galaxy/doodle.js', './galaxy/doodleart.js', './common/table.js', './galaxy/places/karuta.js', './galaxy/karuta.js', './galaxy/karutaart.js', './galaxy/places/ropeway.js', './galaxy/ropeway.js', './galaxy/ropewayart.js', './music/list.js', './music/app.js', './neji/look.js', './neji/models.js', './neji/toys.webp', './puff/more.js', './puff/more-art.js', './puff/engine.js', './puff/rooms.js', './puff/levels.js', './puff/levels2.js', './puff/scene.js', './puff/art.js', './puff/overworld.js', './minigolf/holes-tour.js', './sports/core.js', './sports/island.js', './sports/sim1.js', './sports/sim2.js', './sports/art.js', './sports/venues1.js', './sports/venues2.js', './sports/venues3.js', './sports/golf-holes.js', './sports/golf.js', './sports/venue-golf.js', './sports/world.js', './sports/air.js', './sports/gl.js', './sports/fly.js', './sports/stage.js', './sports/sim-bow.js', './sports/v3-bow.js', './sports/sim-sword.js', './sports/v3-sword.js', './sports/v3-golf.js', './sports/sim-thumb.js', './sports/v3-thumb.js', './sports/sim-skate.js', './sports/v3-skate.js', './sports/v3-court.js', './sports/v3-out.js', './sports/isle.js', './sports/sim-box.js', './sports/v3-box.js', './sports/sim-volley.js', './sports/v3-volley.js', './galaxy/frost.js', './galaxy/magma.js', './galaxy/candy.js', './galaxy/bubble.js', './galaxy/gear.js', './galaxy/dusk.js', './galaxy/crown.js', './galaxy/gust.js', './galaxy/dune.js', './galaxy/places/crown.js', './galaxy/places/gust.js', './galaxy/places/dune.js', './galaxy/places/prism.js', './galaxy/places/abyss.js', './galaxy/places/pastime.js', './galaxy/places/orchard.js', './galaxy/places/stagecraft.js', './galaxy/crownart.js', './galaxy/gustart.js', './galaxy/duneart.js', './galaxy/prism.js', './galaxy/abyss.js', './galaxy/pastime.js', './galaxy/orchard.js', './galaxy/stagecraft.js', './galaxy/prismart.js', './galaxy/abyssart.js', './galaxy/pastimeart.js', './galaxy/orchardart.js', './galaxy/stagecraftart.js', './galaxy/gimmicks.js', './galaxy/engine.js', './galaxy/worlds.js', './galaxy/worlds2.js', './galaxy/rooms.js', './galaxy/places/meadow.js', './galaxy/places/ice.js', './galaxy/places/lava.js', './galaxy/places/candy.js', './galaxy/places/bubble.js', './galaxy/places/gear.js', './galaxy/places/dusk.js', './galaxy/levels.js', './galaxy/shade.js', './galaxy/gl.js', './galaxy/art2.js', './galaxy/frostart.js', './galaxy/magmaart.js', './galaxy/candyart.js', './galaxy/bubbleart.js', './galaxy/gearart.js', './galaxy/duskart.js', './galaxy/gimart.js', './galaxy/art.js', './galaxy/cast.js', './galaxy/roomart.js', './galaxy/cine.js', './galaxy/show.js', './galaxy/story.js', './galaxy/files.js', './galaxy/places/bathhouse.js', './galaxy/bathhouse.js', './galaxy/bathhouseart.js', './wordwolf/engine.js', './wordwolf/words.js', './wordwolf/talk.js', './akin/flip.js', './common/localai.js', './common/kotoba.js', './common/netai.js', './common/devai.js', './wordwolf/online.js', './trade/engine.js', './trade/art.js', './trade/en.js', './blocks/engine.js', './drop/engine.js', './raft/engine.js', './raft/art.js', './gates/engine.js', './n59049/engine.js', './train/engine.js', './train/scene3d.js', './train/art.js', './orchestra/midi.js', './orchestra/joycon.js', './orchestra/engine.js', './orchestra/concert.js', './orchestra/contest.js', './orchestra/sampler.js', './orchestra/expr.js', './orchestra/players.js', './orchestra/rig.js', './orchestra/play2d.js', './orchestra/seating.js', './orchestra/hands.js', './orchestra/art.js', './brawl/kits.js', './brawl/items.js', './brawl/scene.js', './brawl/story.js', './brawl/engine.js', './brawl/art.js', './brawl/netcode.js', './brawl/online.js', './colorcards/engine.js', './colorcards/art.js', './colorcards/online.js', './reversi/engine.js', './reversi/art.js', './reversi/puzzles.js', './reversi/online.js', './gomoku/engine.js', './gomoku/art.js', './gomoku/puzzles.js', './gomoku/online.js', './sudoku/engine.js', './hop/engine.js', './hop/levels.js', './hop/scene.js', './hop/art.js', './hop/gen.js', './hop/overworld.js', './hop/validate.js', './hop/editor.js', './maze/engine.js', './maze/art.js', './shmup/stages.js', './shmup/engine.js', './shmup/bot.js', './shmup/art.js', './invade/levels.js', './invade/engine.js', './invade/bot.js', './invade/art.js', './headkick/config.js', './headkick/engine.js', './headkick/ai.js', './headkick/meta.js', './headkick/art.js', './headkick/netcode.js', './headkick/online.js', './diamond/config.js', './diamond/league.js', './diamond/engine.js', './diamond/ai.js', './diamond/season.js', './diamond/cards.js', './diamond/meta.js', './diamond/career.js', './diamond/online.js', './diamond/art.js', './rail/rail.css', './rail/en.js', './rail/data/old.js', './rail/data/data.json', './rail/data/en.json', './rail/data/terrain.png', './rail/data/water.png', './rail/engine.js', './rail/plan.js', './rail/names.js', './rail/ch2.js', './rail/ch3.js', './rail/ch4.js', './rail/ch5.js', './rail/ch6.js', './rail/more.js', './rail/lanes.js', './rail/hero.js', './rail/future.js', './rail/stats.js', './rail/titles.js', './rail/learn.js', './rail/company.js', './rail/city.js', './rail/cars.js', './rail/big.js', './rail/view.js', './rail/people.js', './rail/worker.js', './rail/app.js', './fujisawa/fujisawa.css', './fujisawa/en.js', './fujisawa/walk.js', './fujisawa/app.js', './fujisawa/world.js', './fujisawa/gfx.js', './fujisawa/timetable.js', './fujisawa/three.js', './highbar/config.js', './highbar/engine.js', './highbar/meta.js', './highbar/venues.js', './highbar/art.js', './fishing/fish.js', './fishing/engine.js', './fishing/art.js', './fishing/scene.js', './mahjong/engine.js', './mahjong/ai.js', './mahjong/art.js', './mahjong/text.js', './mahjong/online.js', './mahjong/app.js', './akin/engine.js', './akin/data/animals.js', './akin/data/foods.js', './akin/data/sports.js', './akin/data/countries.js', './akin/data/jobs.js', './akin/data/things.js', './akin/big/list.js', './akin/data/greats.js', './akin/multi.js', './akin/app.js', './chess/engine.js', './chess/ai.js', './chess/art.js', './chess/puzzles.js', './chess/online.js', './crates/engine.js', './crates/art.js', './crates/levels.js', './crates/editor.js', './manabi/en.js', './manabi/engine.js', './manabi/gen.js', './manabi/gen2.js', './manabi/gen3.js', './manabi/hints.js', './manabi/content/hints.json', './manabi/dialogue.js', './manabi/fx.js', './manabi/app.js', './manabi/vendor/katex/katex.min.js', './manabi/vendor/katex/katex.min.css', './manabi/vendor/katex/fonts/KaTeX_Main-Regular.woff2', './manabi/vendor/katex/fonts/KaTeX_Math-Italic.woff2', './manabi/vendor/katex/fonts/KaTeX_Main-Bold.woff2', './manabi/vendor/katex/fonts/KaTeX_Main-Italic.woff2', './manabi/vendor/katex/fonts/KaTeX_Size1-Regular.woff2', './manabi/vendor/katex/fonts/KaTeX_Size2-Regular.woff2', './manabi/vendor/katex/fonts/KaTeX_AMS-Regular.woff2', './town/engine.js', './town/art.js', './fit/engine.js', './cards/engine.js', './cards/solitaire.js', './cards/art.js', './parking/engine.js', './planet/sim.js', './planet/world.js', './planet/explorer.js', './planet/learn.js', './water/engine.js', './shogi/engine.js', './shogi/puzzles.js', './escape/art.js', './escape/room1.js', './escape/room2.js', './escape/room3.js', './escape/room4.js', './escape/room5.js', './escape/room6.js', './escape/room7.js', './escape/room8.js', './escape/room9.js', './escape/room10.js', './escape/engine.js', './td/engine.js', './td/art.js', './physics/engine.js', './physics/levels.js', './physics/art.js', './physics/codec.js', './physics/editor.js', './minigolf/engine.js', './minigolf/holes-gen.js', './minigolf/holes.js', './minigolf/art.js', './hole/cities.js', './hole/realcity.js', './hole/engine.js', './hole/feast-core.js', './hole/feast.js', './hitsumabushi/engine.js', './hitblow/engine.js', './galaxy/places/dollhouse.js', './galaxy/dollhouse.js', './galaxy/dollhouseart.js', './galaxy/places/canal.js', './galaxy/places/fair.js', './galaxy/canal.js', './galaxy/fair.js', './galaxy/canalart.js', './galaxy/fairart.js',
  './hole/cities/fujisawa.json', './hole/cities/shonandai.json', './hole/cities/kamiooka.json', './hole/cities/shonanhs.json',
  './hole/cities/shibuya.json', './hole/cities/asakusa.json', './hole/cities/shinjuku.json', './hole/cities/yokohama.json', './hole/cities/dotonbori.json', './hole/cities/osakajo.json', './hole/cities/kyoto.json', './hole/cities/nagoya.json', './hole/cities/sapporo.json', './hole/cities/fukuoka.json'];
// ページ（オフラインで開けるのは、一度開いたものだけ）
const PAGES = REG.games.map(g => './' + g.path).concat(['./ranking/', './about/', './profile/', './music/']);
const CACHE_FIRST_HOSTS = ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const SCOPE = self.registration.scope;
// まなびの工房の問題（data/ 約16MB と content/）は、はじめに保存しない。使った分だけ、保存した写しを先に返して、裏で確かめ直す
const STALE_OK = ['manabi/data/', 'manabi/content/'];
// 指揮者ゲームの音（samples/ 約11MB）と曲（scores/*.json）は、はじめに保存しない。URL に ?b=<ビルド番号> が付くので、中身が変わると URL も変わる＝保存した写しを先に返してよい（使った分だけ端末に残る）。
// samples/bank.json と scores/index.json（?b= なし）は、いつもの「通信を先に、だめなら写し」（番号はこの2つが決める）
const IMMUTABLE = ['orchestra/samples/', 'orchestra/scores/', 'galaxy/bgm/', 'common/bgm/'];
const isImmutable = url => url.searchParams.has('b') && !/\/(bank|index)\.json$/.test(url.pathname) && IMMUTABLE.some(p => url.pathname.startsWith(new URL(p, SCOPE).pathname));

// 'no-cache'：HTTP キャッシュの写しを、サーバーに確かめてから使う（変わっていなければ 304 で、ほとんど転送しない）
const fresh = u => new Request(u, { cache: 'no-cache' });
const pageKey = url => url.origin + url.pathname; // ページは検索部分（?daily・?code=…）を除いて1件だけ保存する
// リダイレクトのあとの応答は、そのままではナビゲーションに返せない（redirected のしるしを外して保存する）
async function clean(r) {
  if (!r.redirected) return r;
  return new Response(await r.blob(), { status: r.status, statusText: r.statusText, headers: r.headers });
}

// ゲームのフォルダ（'hole/' など）→ そのゲームが使う ENGINES
const GAME_DIRS = REG.games.map(g => g.path);
// 島スポーツの 立体の会場は、ぐるぐる星わたりの 描画器を いっしょに 使う
const SHARED = { 'reversi/': ['./common/table.js'], 'chess/': ['./common/table.js'], 'shogi/': ['./common/table.js'], 'blocks/': ['./common/table.js'], 'music/': ['./galaxy/show.js'], 'sports/': ['./galaxy/gl.js', './galaxy/shade.js'] };
const enginesOf = dir => ENGINES.filter(u => u.startsWith('./' + dir) || (SHARED[dir] || []).includes(u));
const sameSite = u => u.startsWith(SCOPE);

// ---------- この版の ファイル ----------
const FKEY = './__files', NKEY = './__newer'; // 保存の 中の めじるし：この版の 一覧／「サーバーは もう 次の版」
// 住所 → 一覧の 名前（一覧に ないなら null）
const relOf = u => { if (!u.startsWith(SCOPE)) return null; const k = decodeURI(u.slice(SCOPE.length).split(/[?#]/)[0]).replace(/(^|\/)index\.html$/, '$1'); return FILES[k] ? k : null; };
const keyOf = rel => SCOPE + encodeURI(rel);
async function hashOf(buf) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf)); let t = ''; for (let i = 0; i < 6; i++) t += String.fromCharCode(d[i]); return btoa(t); }
let newer = null; // Promise<bool>
const isNewer = () => newer || (newer = caches.open(VERSION).then(c => c.match(NKEY)).then(r => !!r, () => false));
async function setNewer() { newer = Promise.resolve(true); const c = await caches.open(VERSION); await c.put(NKEY, new Response('1')).catch(() => {}); if (self.registration.active) self.registration.update().catch(() => {}); }
// 前の版の 保存：[{ c, files（その版の 一覧。ないときや まざったかも しれない ときは null） }]
let olds = null;
const oldCaches = () => olds || (olds = (async () => {
  const o = []; for (const k of (await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== VERSION)) { const c = await caches.open(k), f = await c.match(FKEY), n = await c.match(NKEY); o.push({ k, c, files: f && !n ? await f.json().catch(() => null) : null }); }
  return o;
})());
// 前の版の 写しが この版と 同じ 中身なら、この版の 保存へ うつして 返す
async function adopt(c, rel) {
  for (const o of await oldCaches()) {
    const r = await o.c.match(keyOf(rel), { ignoreSearch: true }); if (!r || !r.ok) continue;
    if (o.files ? o.files[rel] === FILES[rel] : await hashOf(await r.clone().arrayBuffer()) === FILES[rel]) { await c.put(keyOf(rel), r.clone()).catch(() => {}); return r; }
  }
  return null;
}
// 通信が なくて 取れない ときの さいごの 手：前の版の 写し
async function anyOld(rel) { for (const o of await oldCaches()) { const r = await o.c.match(keyOf(rel), { ignoreSearch: true }); if (r) return r; } return null; }
async function local(c, rel) { return (await c.match(keyOf(rel))) || adopt(c, rel); }
// 取りに行く。中身が この版の しるしと 合えば 保存。合わなければ「次の版が 出ている」
async function download(c, rel) {
  const r = await clean(await fetch(keyOf(rel), { cache: 'no-cache', credentials: 'same-origin' })); if (!r.ok) return r;
  const buf = await r.clone().arrayBuffer(); if (await hashOf(buf) !== FILES[rel]) await setNewer();
  await c.put(keyOf(rel), r.clone()).catch(() => {}); return r;
}
async function pool(list, n, f) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await f(list[i++]); })); }

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.put(FKEY, new Response(JSON.stringify(FILES), { headers: { 'Content-Type': 'application/json' } }));
    await pool(CORE, 8, async u => { const rel = relOf(new URL(u, SCOPE).href); let r = rel == null ? null : await local(c, rel); if (!r) { r = rel == null ? await fetch(fresh(u)) : await download(c, rel); if (!r.ok) throw new Error(u + ' ' + r.status); } if (rel == null || keyOf(rel) !== new URL(u, SCOPE).href) await c.put(new URL(u, SCOPE).href, r.clone()); });
    // the first install takes over right away. An update waits until a page asks for it (the update toast)
    if (!self.registration.active) await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  // ここが 終わるまで ページの 通信は 待たされるので、すぐ 終わる ことだけ を する（前の版の 写しの 引っこしは carry が 裏で）
  e.waitUntil((async () => {
    if (self.registration.navigationPreload) { try { await self.registration.navigationPreload.disable(); } catch (err) {} } // ページも 保存した 写しから 開くので いらない
    await self.clients.claim();
  })());
});
// 前の版から 持って いく もの：いままで 開いた ゲームの うち、中身の 変わった ファイル
async function changed(c) {
  const list = new Set();
  for (const o of await oldCaches()) for (const req of await o.c.keys()) { const rel = relOf(req.url); if (rel == null || await c.match(keyOf(rel))) continue; if (o.files ? o.files[rel] !== FILES[rel] : !(await adopt(c, rel))) list.add(rel); }
  return [...list];
}
// 更新の じゅんび（「更新」を 押したとき、まだ 待機中の 新しい 版が する）：変わった ファイルを 先に 取っておく。tell(済み, 全部)
let preparing = null;
const listeners = new Set();
function prepare() {
  return preparing || (preparing = (async () => {
    const c = await caches.open(VERSION), list = await changed(c); let n = 0; const say = () => listeners.forEach(f => f(n, list.length)); say();
    await pool(list, 6, async rel => { try { await download(c, rel); } catch (err) {} n++; say(); });
    return list.length;
  })().finally(() => { preparing = null; }));
}
// 使いはじめた あとの 引っこし（裏で 1回）：前の版の 残りを うつして、前の版を 消す。とちゅうで 止められても、つぎの 起動で つづきから
let carrying = null;
function carry() {
  return carrying || (carrying = (async () => {
    if (!(await oldCaches()).length) return;
    await new Promise(r => setTimeout(r, 4000)); // ページの 通信を 先に
    await prepare(); const c = await caches.open(VERSION); let missing = false;
    for (const o of await oldCaches()) {
      for (const req of await o.c.keys()) {
        if (/\/__(files|newer)$/.test(req.url) || await c.match(req)) continue; const rel = relOf(req.url);
        if (rel != null) { if (!(await local(c, rel))) missing = true; continue; } // 通信が なくて 取れなかった：前の写しを のこして、つぎの 起動で また
        const r = await o.c.match(req); if (r) await c.put(req, r).catch(() => {}); // 番号つきの 音・文字の 形・three.js・一覧に ない もの：写しを そのまま
      }
      if (!missing) await caches.delete(o.k);
    }
    if (!missing) olds = Promise.resolve([]);
  })().catch(() => { carrying = null; }));
}
// the first time a game page opens: save all of that game's ENGINES (hole: every city, so any room works offline)
async function warmGame(dir) {
  await new Promise(r => setTimeout(r, 3000)); // after the page's own requests (no file is downloaded twice)
  const c = await caches.open(VERSION), old = await isNewer();
  await pool(enginesOf(dir), 8, async u => { const rel = old ? null : relOf(new URL(u, SCOPE).href); try { if (rel != null) { if (!(await local(c, rel))) await download(c, rel); } else if (!(await c.match(u))) await c.add(fresh(u)); } catch (err) {} });
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  else if (d.type === 'PREPARE' && e.ports[0]) { const port = e.ports[0], f = (n, all) => port.postMessage({ n, all }); listeners.add(f); e.waitUntil(prepare().then(() => port.postMessage({ done: true }), () => port.postMessage({ done: true })).finally(() => listeners.delete(f))); }
  else if (d.type === 'VERSION' && e.source) e.source.postMessage({ type: 'VERSION', version: VERSION });
});

async function offlinePage(c) {
  const r = await c.match(OFFLINE);
  if (!r) return new Response('offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  // links on the offline page point at this site's top (the page is shown under any URL)
  const html = (await r.text()).split('%SCOPE%').join(SCOPE);
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
const OLD_PAGES = new Set(); // pages (client ids) opened from the saved copy
async function navigate(e, url) {
  const c = await caches.open(VERSION);
  const key = pageKey(url);
  const dir = GAME_DIRS.find(d => key === SCOPE + d || key === SCOPE + d + 'index.html');
  const rel = await isNewer() ? null : relOf(key);
  if (rel != null) { // この版の ページ：保存した 写しを すぐ（ない ときだけ 通信）
    let r = await local(c, rel); if (!r) { try { r = await download(c, rel); } catch (err) { return (await anyOld(rel)) || offlinePage(c); } }
    if (r.ok && dir && enginesOf(dir).length) e.waitUntil(warmGame(dir));
    return r;
  }
  const net = (async () => {
    const pre = e.preloadResponse ? await e.preloadResponse.catch(() => null) : null;
    const r = pre || await fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' });
    if (r.ok) {
      const k = await clean(r.clone()); await c.put(key, k);
      if (dir && enginesOf(dir).length) e.waitUntil(warmGame(dir));
    }
    return r;
  })();
  e.waitUntil(net.catch(() => {}));
  const saved = await c.match(key, { ignoreSearch: true });
  try {
    if (!saved) return await net;
    // slow network ("lie-fi"): the saved copy after a few seconds; the network copy still updates the cache
    // …and then this page also gets the saved scripts: an old page with new scripts does not start
    return await Promise.race([net, new Promise(res => setTimeout(() => { if (e.resultingClientId) OLD_PAGES.add(e.resultingClientId); res(saved); }, NAV_TIMEOUT))]);
  } catch (err) {
    return saved || offlinePage(c);
  }
}
async function sameOrigin(req) {
  const c = await caches.open(VERSION), rel = await isNewer() ? null : relOf(req.url);
  if (rel != null) { const hit = await local(c, rel); if (hit) return hit; }
  try {
    // bypass the browser's HTTP cache without a check, so a new version shows up on the next open
    if (rel != null) return await download(c, rel);
    const r = await fetch(req, { cache: 'no-cache' });
    if (r.ok) c.put(req, r.clone());
    return r;
  } catch (err) {
    const hit = (await c.match(req, { ignoreSearch: true })) || (rel != null && await anyOld(rel));
    if (hit) return hit;
    // offline, an image never shown online (a thumbnail further down the hub): an empty picture instead of a broken one
    if (req.destination === 'image') return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>', { headers: { 'Content-Type': 'image/svg+xml' } });
    return Response.error();
  }
}
// saved copy first, checked again in the background (the next open gets the new one); the first time (or after the saved copy is gone) it is the network
async function staleWhileRevalidate(e, req) {
  const c = await caches.open(VERSION);
  if (!(await c.match(req, { ignoreSearch: true }))) for (const o of await oldCaches()) { const r = await o.c.match(req, { ignoreSearch: true }); if (r) { await c.put(req, r).catch(() => {}); break; } } // 引っこしの まえ
  const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
  const hit = await c.match(req, { ignoreSearch: true });
  if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
  return net.catch(() => Response.error());
}
async function cacheFirst(req) {
  const c = await caches.open(VERSION);
  const hit = await c.match(req);
  if (hit) return hit;
  for (const o of await oldCaches()) { const r = await o.c.match(req); if (r) { c.put(req, r.clone()); return r; } } // 引っこしの まえ
  try {
    const r = await fetch(req);
    if (r.ok || r.type === 'opaque') c.put(req, r.clone());
    return r;
  } catch (err) {
    // offline and this page's font was never saved: no web font (the system font is used), not a failed stylesheet
    if (new URL(req.url).hostname === 'fonts.googleapis.com') return new Response('/* offline */', { headers: { 'Content-Type': 'text/css' } });
    throw err;
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (!carrying && self.registration.active) e.waitUntil(carry());
  if (url.origin === location.origin) {
    // outside this site's folder, and Firebase Hosting's reserved URLs (/__/auth/…): the network, never the cache
    if (!req.url.startsWith(SCOPE) || url.pathname.includes('/__/')) return;
    if (req.mode !== 'navigate' && isImmutable(url)) { e.respondWith(cacheFirst(req)); return; }
    if (req.mode !== 'navigate' && STALE_OK.some(p => url.pathname.startsWith(new URL(p, SCOPE).pathname))) e.respondWith(staleWhileRevalidate(e, req));
    else e.respondWith(req.mode === 'navigate' ? navigate(e, url) : OLD_PAGES.has(e.clientId) ? staleWhileRevalidate(e, req) : sameOrigin(req));
  } else if (CACHE_FIRST_HOSTS.includes(url.hostname)) {
    // versioned libraries and fonts never change: saved copy first
    e.respondWith(cacheFirst(req));
  }
  // everything else (Google sign-in, Firestore, Realtime Database, identitytoolkit) goes straight to the network
});
