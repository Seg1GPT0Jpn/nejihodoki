# ぐるぐる星わたりの 曲の 作り方

`galaxy/bgm/*.mp3` は、ここの 譜面（Python の 中に 音符で 書いてある）から 作った、ひまつぶし工房の オリジナル曲です。

| 譜面 | できる曲 | 使う場所 | くり返し（秒） |
|---|---|---|---|
| `over.py` | `overture.mp3` 序曲 | タイトル・データえらび・ほしみ台 | 20.440 → 100.440 |
| `main6.py` | `main-theme.mp3` メインテーマ | エンディングの スタッフロール | なし（166秒で おわる） |
| `egg.py` | `meadow.mp3` はじまりの そうげん | g1 | 9.624 → 135.939 |
| `rock.py` | `fortress.mp3` いわの とりで | g6 | 10.150 → 130.150 |
| `wind.py` | `wind-garden.mp3` かぜの にわ | g9 | 16.150 → 163.350 |

`orch.py` = 席の ならび・ひびき・ミックス、`bank.py` = 楽器の 音の 一覧、`theme.py` = 共通の 道具（ほかの 譜面が 読む）。

- 楽器の音：VSCO 2 Community Edition（https://github.com/sgossner/VSCO-2-CE）と Versilian Community Sample Library（https://github.com/sgossner/VCSL）。どちらも Versilian Studios、CC0 1.0。音の 元データは この リポジトリに 入れていない。
- 作り直す：2つを `lib/VSCO-2-CE` と `lib/VCSL` に 置き、`BGM_LIB=<lib の 場所> python3 egg.py`（numpy が いる）→ wav → `ffmpeg -i egg.wav -c:a libmp3lame -b:a 128k meadow.mp3`。
- 曲を 差しかえたら `galaxy/show.js` の `TUNES` の `b` を 1つ 増やす（`sw.js` が 写しを ずっと 使うため）。`python3 egg.py clash` は 音の ぶつかりだけを 調べる。
- 曲を 足す：`show.js` の `TUNES` と `GAL_TUNE`。
