# ぐるぐる星わたりの 曲の 作り方

`galaxy/bgm/*.mp3` は、ここの 譜面（Python の 中に 音符で 書いてある）から 作った、ひまつぶし工房の オリジナル曲です。

| 譜面 | できる曲 | 使う場所 | くり返し（秒） |
|---|---|---|---|
| `over.py` | `overture.mp3` 序曲 | タイトル・データえらび | 20.440 → 100.440 |
| `main6.py` | `main-theme.mp3` メインテーマ | エンディングの スタッフロール | なし（166秒で おわる） |
| `egg.py` | `meadow.mp3` はじまりの そうげん | g1 | 9.624 → 135.939 |
| `rock.py` | `fortress.mp3` いわの とりで | g6 | 10.150 → 130.150 |
| `box.py` | `music-box.mp3` ねむりぼしの うた | 絵本・かなしい 場面（`show.js` の `SAD`） | 6.817 → 113.483 |
| `walz.py 1` `2` `3` | `station-1〜3.mp3` ほしみ台の ワルツ | ほしみ台（すくった 銀河が 5・12 で 楽器が ふえる） | 13.007 → 81.579 |
| `boss.py 1` `2` | `boss-1.mp3` `boss-2.mp3` あばれる ちからもち | ボス戦（2 = たいりょくが 半分：半音 上・速い） | 9.264 → 70.023／8.332 → 62.877 |
| `chip.py`（電子音だけ。音の 素材は いらない） | `common/bgm/hop-march.mp3` ピップの ぴょんぴょん こうしん | ぴょんぴょん冒険（`common/tunes.js`） | 6.100 → 114.100 |
| `toy.py` | `toy-march.mp3` おもちゃの ぴょんぴょん こうしん（`chip.py` と 同じ 旋律） | g13 | 7.423 → 138.332 |
| `wind.py` | `wind-garden.mp3` かぜの にわ | g9 | 16.150 → 163.350 |
| `pack.py <曲の名>`＋`songs.py` | `galaxy/bgm/<名>.mp3`（ice lava candy sea ghost crown dune crystal trench orchard shadow onsen doll karuta moon canal fair chalk dawn）と `common/bgm/<名>.mp3`（cozy puzzle think jazz drive sport dream busy mystery） | のこりの 銀河（`songs.py` の `g=`）と ほかの ゲーム（各 `index.html` の `data-tune`） | `show.js`・`common/tunes.js` に 書いてある |

`songs.py` = 旋律・和音・編成だけの 短い 譜面（書き方は ファイルの はじめ）、`pack.py` = それを 鳴らす 共通の 道具（合成音 gls sof kot sit stl pul sqw も ここ）。`orch.py` = 席の ならび・ひびき・ミックス、`bank.py` = 楽器の 音の 一覧、`theme.py` = 共通の 道具（ほかの 譜面が 読む）。

- 楽器の音：VSCO 2 Community Edition（https://github.com/sgossner/VSCO-2-CE）と Versilian Community Sample Library（https://github.com/sgossner/VCSL）。どちらも Versilian Studios、CC0 1.0。音の 元データは この リポジトリに 入れていない。
- 作り直す：2つを `lib/VSCO-2-CE` と `lib/VCSL` に 置き、`BGM_LIB=<lib の 場所> python3 egg.py`（numpy が いる）→ wav → `ffmpeg -i egg.wav -c:a libmp3lame -b:a 128k meadow.mp3`。
- 曲を 差しかえたら `galaxy/show.js` の `TUNES` の `b` を 1つ 増やす（`sw.js` が 写しを ずっと 使うため）。`python3 egg.py clash` は 音の ぶつかりだけを 調べる。
- ほかの ゲームで 使う曲は `common/bgm/` に 置き、`common/tunes.js` の `TUNES` に 足す。ページでは `<script src="../common/tunes.js" data-tune="puzzle"></script>` の 1行（場面で 変えるときは `KoboTunes.follow(...)`）。
- 星わたりに 曲を 足す：`show.js` の `TUNES` と `GAL_TUNE`。
- 「もうひとつの首都圏」の 14曲は `songs4.py`（メインテーマ `capital` の 旋律を、序曲 `firstrail`・車窓 `window`・終電のあと `lamps`・号外 `extra` が 引用する）。どの 場面で 流れるかは `rail/app.js` の `mood()`。曲を 足すだけなら `python3 add.py <名> … --write`（検査 → mp3 → `common/tunes.js`）。
