# テスト（tools/tests）

Playwright（`require('playwright')`、入っているものを使う。`playwright install` はしない）で、全ページを手元のサーバーで開いて確かめます。npm のパッケージは足していません（`package.json` もありません）。

## 実行のしかた（リポジトリの一番上で）

```sh
node tools/tests/run.js                         # 全部（smoke, viewport, i18n, save, sync）。4並列で約3〜4分
node tools/tests/run.js --vp quick              # 画面サイズを se1・ip12・p8 だけにする（作業のたびに）
node tools/tests/run.js --game blocks           # 1つのページだけ（hub, ranking, 各ゲームの id。カンマで複数）
node tools/tests/run.js --suite smoke,save      # スイートを選ぶ（layout は viewport の別名）
node tools/tests/run.js --vp all --lang en      # 画面サイズ（quick|core|all|se1,land|320x568）と言語（ja,en）
node tools/tests/run.js --list                  # 実行するタスクの一覧だけ出す
node tools/tests/hitsumabushi-play.js          # ひつまぶし工房の通しプレイ（チュートリアル・1営業日・採点・厳しさ・保存・デイリー・英語・特別営業10日（一覧・★と次が開く・キー・タッチ・こわれた保存・英語））
node tools/tests/blocks-play.js                # ブロックはめの通し（本物のドラッグ・キー・CDP のタッチ・モード選び・ステージをクリア・星の保存と次が開く・もどす/入れかえ/ヒント・タイムアタック・古い保存・英語・全画面サイズ×明るい暗い）
node tools/tests/drop-play.js                  # おちものタワーの通し（本物のキー・CDP のタッチ・保存とつづき・スタート画面のキー・ステージ一覧・ステージをクリア・★の保存と次が開く・ピースぎれ・岩・そろい消しのステージ・スプリント・古い保存・英語・全画面サイズ×明るい暗い）
node tools/tests/raft-play.js                  # いかだ暮らしの通し（ふつうのいかだ・キーボード（1〜4・Space・矢印・Esc・V）・航海メニューと説明・ふつうのいかだは脇によけて戻る・ボットで航海1をクリア／施設を建てて航海2・★の保存と次が開く・8つの始まり方・日数ぎれと力尽き・CDP のタッチ・古い保存・英語・全画面サイズ×明るい暗い）
node tools/tests/gates-play.js                 # ゲートランナーの通し（ふつうの出撃・コンボ・キーボード（Enter・M・矢印・Esc・R）・ミッション一覧と鍵・ボットが全12ミッションをクリア・★の保存（kusoge.gates.x）・practice 報告・失敗とやり直し・タッチ・古い／こわれた保存・英語・画面サイズ）
node tools/tests/unit/gates-engine.test.js     # ゲートランナーのミッションの中身（12ミッションの部隊とねらい・★の計算・コイン・kusoge.gates.x の読み込みと記録）
node tools/tests/water-play.js                # いろみず分けの通し（ふつう・キーボード（矢印・Enter・数字・U・H・X・R 2回・M・C・Esc）・モード選び・チャレンジ一覧と鍵・ボットが全12ステージを★3でクリア・★の保存（kusoge.water.x）・practice 報告・ヒントなし／追加なし／道具なし・手数の上限と戻す・スプリント5問とベスト・色の目印・タッチ・古い／こわれた保存・英語・画面サイズ×明るい暗い）
node tools/tests/unit/water-engine.test.js     # いろみず分けの中身（1〜300が前と同じ・ルール・デイリー・チャレンジ12ステージの★と上限・スプリント・kusoge.water.x の読み込みと記録）
node tools/tests/parking-play.js              # くるま出しの通し（ふつう・出庫コンボ・キーボード（矢印・Enter・N・U・H・R 2回・M・L・Esc・数字）・モード選び・ミッション一覧と鍵・ボットが全12ミッションを★3でクリア・★の保存（kusoge.parking.x）・practice 報告・ヒントなし／戻すなし／道具なし・手数の上限と戻す・ラッシュ（時間・ボーナス・時間切れ・ベスト x.r）・タッチ・古い／こわれた保存・英語・画面サイズ×明るい暗い）
node tools/tests/unit/parking-engine.test.js   # くるま出しの中身（1〜200と対戦ロットが前と同じ・ミッション12の★と上限・ラッシュ・kusoge.parking.x の読み込みと記録）
node tools/tests/hole-play.js                 # あなぼこシティの通し（ふつうの対戦が今までどおり・キーボード（タイトルの 1〜6・S・Esc・結果の Enter／R／N／T・WASD）・コンボ・ミッション一覧と鍵・ボットが全12ミッションをクリア・★の保存（kusoge.hole.x）・次が開く・practice 報告・ランキングの値が変わらない・ミッション中は強化が効かない・fast／kills・本物のタッチ・こわれた x・英語・全画面サイズ）
node tools/tests/unit/hole-feast.test.js       # ごちそうステージ80面の ならべ方・ルール・ボットでの クリア・保存（時間は node tools/hole-feast.js が きめる）
node tools/tests/unit/hole-engine.test.js      # あなぼこシティのミッションの中身（12ミッションの街と★の基準・★の計算・コンボ・kusoge.hole.x の読み込みと記録）
node tools/tests/n59049-play.js               # 59049の通し（ふつう・キーボード（M・矢印・1〜4・H・R・U・N）・モード選びとステージ一覧・ボットが全12ステージをクリア・★の保存（kusoge.n59049.x）・practice 報告・いし・もどすと種つきの出る数字・ヒントの数・ラッシュ60手とベスト・タッチ（CDP のスワイプ）・古い／こわれた保存・英語・画面サイズ×明るい暗い）
node tools/tests/unit/n59049-engine.test.js    # 59049の中身（合体の決まり・いし・種つき乱数・12ステージを探索で全部★3まで解く・ラッシュ・kusoge.n59049.x の読み込みと記録）
node tools/tests/unit/raft-engine.test.js      # いかだ暮らしの航海の中身（8航海のねらい・上限・★・進み具合・kusoge.raft.x の読み込みと開く条件）
node tools/tests/unit/drop-engine.test.js      # おちものタワーの中身（形と順番が変わらない・ライン判定・12ステージ・Sim・ボットが全ステージを解く・進み具合の読み込み）
node tools/tests/unit/blocks-engine.test.js    # ブロックはめの中身（形と順番が変わらない・15ステージ・決まった結果・ボットが全ステージを解く・進み具合の読み込み）
node tools/tests/unit/hitsumabushi-engine.test.js  # ひつまぶし工房の中身（特別営業10日の条件・ねらいの数え方・★・れんぞく・保存 kusoge.hitsumabushi.x の読み込みと記録・engine.js が使われていること）
node tools/tests/hitblow-play.js               # ヒットアンドブローの通し（勝ち・負け・デイリーの答えが全員同じ・CPU対戦を最後まで・保存と再読み込み・英語・オンライン練習・ミッション12（一覧と鍵・ヒットだけ／ブローだけ・はじめのヒント・ひらめき・ボットが全部クリア・★と次が開く・practice 報告・ランキングの値が変わらない・キー／タッチ・こわれた保存・連勝・全画面サイズ））。引数で一部だけ：missions,keysAndTouch,compat,missionsEnglish
node tools/tests/unit/hitblow-engine.test.js     # ヒットアンドブローの中身（判定・ヒットだけ／ブローだけの見え方・点数が前と同じ・12ミッションの条件と★・強いボットが全部解ける・kusoge.hitblow.x の読み込みと記録・連勝・engine.js が使われていること）
node tools/tests/planet-play.js                # わくせいシミュレーターの通し（はじめてのコーチ・彫刻・降りて歩く（キーとタッチ）・一周・発見・時代・危機・8お題の勝ち負け・手で雪玉と図書館・保存と再開・銀河・共有URL・古い保存・ふしぎな星・まなぶと3問チェック・なぜ？・英語・fps・オンライン対戦の練習（同じ seed → 同じ星・Go の前は触れない・本物の操作で山と雨と降りて見つける・点の式・保存しない・閉じるともとの状態に戻る・時間切れ・英語と小さい画面））
node tools/tests/shogi-play.js                 # 将棋の通し（CPU に詰みまで・待った・成り・打つ・棋譜・ふたりで・続きから・詰将棋（手数ごとの一覧・ヒント2段階・手順表示）・ヒント・キーボード・棋譜の見返し・四枚落ち・英語・オンライン（エミュレーター）。--no-online で省く）
node tools/tests/unit/shogi-engine.test.js     # 将棋の中身（perft・駒の動き・反則・千日手・入玉宣言・表記・CPU・詰将棋32問を毎回解き直す（一意・最短）・駒落ち7種・ヒント）
node tools/tests/escape-play.js                # からくり工房からの脱出の通し（5部屋＋おまけの部屋6を正解の手順で本物のクリック・日本語と英語・ヒント・自動保存と再開・採点・全画面サイズ）
node tools/tests/unit/escape-engine.test.js     # からくり工房の中身（点数が前と同じ・保存の読み込みとおまけは合計に入らないこと・荷運びの床をボットが解く・びんの数の錠・全6部屋の正解の手順をボットが通す・全画面が描ける・engine.js と sw.js）
node tools/tests/td-play.js                    # 工房まもりの通し（チュートリアル・本物のタップで建てる／強化／売る・勝ち・負け・エンドレス・デイリー・保存と再開・一時停止・英語・全画面サイズ・200体の性能）
node tools/tests/td-balance.js                 # 工房まもりのバランス（自動プレイで全マップに勝てる・1種類だけの台では★3にならず、マップ4から負ける）
node tools/tests/physics-levels.js             # ころころ工房の全48レベルを保存した答えで解く（ゴール・星3つ・2回流して同じ結果・何もしないと解けない）
node tools/tests/physics-levels.js --adversary # さらに難しさの下限（工房3は部品2つ・工房4は3つ・3-12/4-12 は4つ）より少ない部品で星3つが取れないことを総当たりで（4コアで約20分）
node tools/tests/physics-play.js               # ころころ工房の通し（チュートリアル・本物のドラッグで置く／まわす／動かす・2本指・答えで解く・星・保存と再開・一時停止・英語・全画面サイズ・性能）
node tools/tests/physics-editor-play.js        # ころころ工房「つくる」の通し（本物のドラッグでレベルを作る・ためしてクリア・共有コードと URL・新しいページで開いて解く・壊れたコード・自分のレベル・タッチ・全画面サイズ）
node tools/tests/minigolf-levels.js            # ころがし工房ゴルフの全ホールを保存した答えで流す（パー以内・決まった結果・はさまない・似たホールがない）と、人のまね（minigolf-human.js）の段ごとの成功率（段ごとに6ホール、1〜2分）。--full で全ホール、--solve <id> で答えさがし
node tools/minigolf-gen.js --course 13 --cand 20 # コース4から先のホールを部品から作って、人のまねでえらぶ（1候補およそ1分、4コア）
node tools/tests/minigolf-play.js              # ころがし工房ゴルフの通し（遊び方・チュートリアル・本物のドラッグで打つ・スコアカード・9ホール・保存と再開・練習・今日のホール・一時停止・オンライン対戦の練習（同じ seed → 同じホールの並び・点の式・保存しない・終了後に元へ戻る）・英語・全画面サイズ）
node tools/tests/pwa-offline.js                # PWA の通し：/ と /nejihodoki/ の両方で、はじめに保存するのはハブと common/ だけ（はじめての転送量を測る）、開いたことのないゲームはオフラインで offline.html、全ゲームを1回開くとそのページと ENGINES が保存されて通信なしで開けること、オフラインのページ（日本語・英語）、マニフェストとインストールの条件（Chrome の判定 CDP Page.getInstallabilityErrors ＋ アイコン・shortcuts・screenshots の大きさ）、更新のトースト（遊んでいる最中は出ない・押したときだけ読み込み直す・古い保存の片付け）。--base /nejihodoki で片方だけ、--game blocks で選ぶ
node tools/tests/update-boot-play.js             # 更新の直後：前の版のページと新しい .js が まざっても 起動する（自動で1回だけ 開き直す・おそい通信・保存した写し）
node tools/tests/load/run.js                   # 負荷テスト（エミュレーターだけ。本番にはつながない）：Firestore 200人（本物の common/*.js）＋ RTDB 50組（本物の Firebase SDK）。約5分。--quick で約2分。結果は tools/tests/load/out/results.json、まとめは docs/LOAD_TEST.md
node tools/tests/colorcards-play.js            # いろあわせカード工房の通し（本物のクリックで1ゲーム・れんしゅうとヒント・ドラッグ・ラスト！とつかまえた！・10ラウンドマッチ・ふたりで・チュートリアル・保存と再開・英語・全画面サイズ・オンライン対戦（エミュレーターで本物のブラウザ3ページ：ロビー・部屋のコード・最後まで・もう一度・再読み込みで戻る・ホストの再読み込み・ページが消えるとCPUに交代・ホストが出る・英語と320px）。`--no-online` で省く、`online` だけも可）
node tools/tests/unit/colorcards-engine.test.js # いろあわせカード工房の中身（デッキ・CPU 同士の多数の対局・反則の手なし・つよい ＞ よわい）
node tools/tests/unit/colorcards-online.test.js # いろあわせカードのオンライン用アダプター（colorcards/online.js：公開される pub・priv・出来事に他の人の手札と山札が入らない・できない手や形のおかしい手を断る・見かけの状態の手札の枚数と伏せ札の番号・保存して続ける・ホストがいなくなったときの順位・ページと sw.js と登録簿の配線）
node tools/tests/reversi-play.js              # リバーシ工房の通し（本物のクリック・キーボード・タッチで CPU と1ゲーム・ヒント・もどす・棋譜・ふたりで1台・今日のパズル・途中保存・英語・全画面サイズ×ライト/ダーク・ロビー・`online` はエミュレーターで本物のブラウザ2ページ：コードの部屋・クイックマッチ・もう一度で色が入れかわる・ページが消えると CPU・ホストが出る。`--no-online` で省く）
node tools/tests/unit/reversi-engine.test.js  # リバーシ工房の中身（置ける場所の数 perft・ひっくり返し・パス・おわり・CPU が反則の手を出さない・毎回同じ結果・読み切りが別のしくみの全探索と一致・今日のパズル120問の最善手の証明・強さの順。約40秒）
node tools/tests/unit/reversi-online.test.js  # リバーシのオンライン用アダプター（reversi/online.js：形のおかしい手・順番でない席・公開する状態が database.rules.json の形に収まる・パスと終わり・画面側の view・ホストがいなくなったときの順位）
node tools/reversi-puzzle-gen.js              # 今日のパズルの問題集 reversi/puzzles.js を作り直す（公開したあとは作り直さない。同じ seed なら同じ問題集。約30秒）
node tools/tests/gomoku-play.js               # 五目ならべ工房の通し（本物のクリック・キーボード（矢印・Enter・H・U・L・N・Z・Esc）・タッチ（目印→おく／もう一度タップ・拡大）・連珠ふうの禁じ手の×と理由・勝った5つの光り・ふたりで1台・今日のパズル（連続四を手順どおり・まちがい・保存・れんしゅう）・途中保存・英語・全画面サイズ×ライト/ダーク・ロビー・`online` はエミュレーターで本物のブラウザ2ページ：ホストの盤の大きさとルールにゲストが従う・もう一度で色が入れかわる・ページが消える・ホストが出る）
node tools/tests/unit/gomoku-engine.test.js    # 五目ならべ工房の中身（3つのルールの勝ち・黒の禁じ手・CPU が反則しない・毎回同じ手・強さの順・時間の上限・連続四の探索が別のしくみの全探索と一致・今日のパズル120問の最短と最初の手が1つの証明。約40秒）
node tools/tests/unit/gomoku-online.test.js    # 五目ならべのオンライン用アダプター（gomoku/online.js：形のおかしい手・公開する状態が database.rules.json の形（行ごとの文字列）に収まる・盤と手順の文字列の往復・画面側の view・ホストがいなくなったときの順位）
node tools/gomoku-puzzle-gen.js                # 今日のパズルの問題集 gomoku/puzzles.js を作り直す（公開したあとは作り直さない。同じ seed なら同じ問題集。約2分）
node tools/tests/sudoku-play.js               # ナンバー工房の通し（本物のクリック・キーボード・メモ・戻す・ヒントの「なぜ？」・今日の1問・コード・Xとこども・途中保存・英語・画面サイズ×ライト/ダーク）
node tools/tests/unit/sudoku-engine.test.js   # ナンバー工房の中身（解の数・むずかしさごとの採点・Xとこども盤・毎回同じ問題・コード・ヒントが全部正しい・戻す/やり直し・snapshot・Worker 用に純粋）
node tools/tests/crates-play.js               # はこはこ運送の通し（本物のキー・タップで歩く/押す・戻す・ステージの選択・しかけ・きょうのステージ・合言葉・エディタ・途中保存・英語・画面サイズ×ライト/ダーク）
node tools/tests/unit/crates-engine.test.js   # はこはこ運送の中身（ルール・すべる床・一方通行・ワープ台・戻す/やり直し・ソルバー・行き止まり検出・generator・合言葉・エディタの形・★）
node tools/tests/unit/crates-levels.test.js   # はこはこ運送の80ステージ（全部解ける・最短の数が合う・別の幅優先探索と一致・しかけの出方・難しさの上がり方）
node tools/tests/hop-play.js                  # ぴょんぴょん冒険の通し（本物のキー・タッチ・ゲームパッドで走る・ジャンプの高さ・保存した証明の入力を全ステージ再生してクリア・ふむ/コイン/チェックポイント/やられて復活・一時停止・メダルの保存・英語・ライト/ダーク・画面サイズ×ja/en・速さ）
node tools/tests/unit/hop-engine.test.js     # ぴょんぴょん冒険の中身（毎回同じ・ジャンプの高さ・コヨーテ/先行入力・当たり・敵ごとの動き・ブロック・ばね/氷/ベルト/水/上昇風・とげと穴・復活・かくしあな・足場・どうぐ・ボス・入力の記録）
node tools/tests/unit/hop-levels.test.js     # ぴょんぴょん冒険のステージ（形・チャンク・全ステージの検査と物理の届く範囲・壊れたステージを見つける・**全ステージの証明の入力を再生してゴールにつく**）
node tools/hop-solve.js --all --write         # 証明（hop/proofs.js）を作り直す（ステージやエンジンを変えたとき。約3分。`--show 1-2` で地図を表示）
node tools/tests/unit/hop-gen.test.js        # ぴょんぴょん冒険のきょうのステージ（部品の証明を再生・日付で同じステージ・物理の届く範囲・合言葉の符号化）。`HOP_SLOW=1` で本物のソルバーを6日分
node tools/tests/maze-play.js                 # めいろ探検の通し（本物のキー・タップで歩く・5つの型・もどる・ヒント・きょうのめいろ・どこまでも下へ・合言葉・ずかん・保存）
node tools/tests/unit/maze-engine.test.js    # めいろ探検の中身（めいろの生成・全部解ける・最短の数・型ごとのルール・★の計算）
node tools/tests/unit/maze-entries.test.js   # めいろ探検の登録の貼り付け原稿と common/games.js が合っているか
node tools/tests/shmup-play.js                # ペーパーウイングの通し（本物のキー・タッチで飛ぶ・撃つ・ボム・ポーズ・ステージ・ボス・きょうのチャレンジ・リプレイ・保存）
node tools/tests/unit/shmup-engine.test.js    # ペーパーウイングの中身（毎回同じ結果・当たり・グレイズと連鎖・ボスのフェーズ・リプレイの再生・点の上限）
node tools/tests/unit/shmup-bot.test.js       # ペーパーウイングの自動プレイのボット（ステージが最後まで進む・決まった結果）
node tools/tests/fishing-play.js              # のんびり釣りの通し（本物のクリック・キーで投げる・合わせる・巻く・ずかん・お店・オーダー・大会・水そう・保存）
node tools/tests/unit/fishing-engine.test.js  # のんびり釣りの中身（毎回同じ結果・魚の出かた・ファイト・ずかんのビット列・るすの間の釣り・大会）
node tools/tests/unit/fishing-entries.test.js # のんびり釣りの登録の貼り付け原稿と common/games.js が合っているか
node tools/tests/mahjong-play.js              # 麻雀工房の通し（本物のクリック・タップで、入門・本格麻雀・鳴き・リーチ・あがり・流局・れんしゅう・棋譜・保存・オンライン2ページ）
node tools/tests/unit/mahjong-shanten.test.js # 麻雀工房のシャンテン数（全探索との照合・待ち牌）
node tools/tests/unit/mahjong-engine.test.js  # 麻雀工房の中身（牌山・役・符と点数・フリテン・流局・ウマ/オカ・毎回同じ結果）
node tools/tests/unit/mahjong-ai.test.js      # 麻雀工房のCPU（3段階の強さの差・ヒント・1手の時間）
node tools/tests/chess-play.js                # チェス工房の通し（本物のクリック・キー・ドラッグ・タッチで、CPUと1局・キャスリング・アンパッサン・プロモーション・ヒント・もどす・ふたりで1台・今日のパズル・検討・つづきから・持ち時間・オンライン2ページ）
node tools/tests/unit/chess-engine.test.js   # チェス工房の中身（perft・全探索との照合・FEN/SAN/PGN・特別な手と引き分け・持ち時間）
node tools/tests/unit/chess-ai.test.js       # チェス工房のCPU（メイト探索・6段階の強さの差・ヒントの説明・時間の上限・定跡）
node tools/tests/unit/chess-puzzles.test.js  # チェス工房の問題集120問（答えが1つだけ・メイトの長さ・毎日の5問）。作り直すのは `node chess/tools/gen-puzzles.js`（公開後は作り直さない）
node tools/tests/unit/chess-online.test.js   # チェス工房のオンライン（ホストのアダプター：pd/act が rules の形に収まる・投了/引き分け/待った・時計・CPU の席・database.rules.json の許可の数）
node tools/tests/puff-play.js                  # ふわふわぱふの通し（本物のキー・タッチ・ゲームパッドで走る・ふわっと6回・すいこむ→のむ→コピー→わざ→すてる・保存した証明の入力を全70ステージ再生してメダル3つ＋ゴール・ふたりプレイ・一時停止・保存と再読み込み・英語・画面のむき（強制よこ）・画面サイズ320px〜タブレット×ja/en）
node tools/tests/unit/puff-engine.test.js     # ふわふわぱふの中身（毎回同じ・ふわっ・すいこみ→コピーの状態遷移・8つのわざとしかけ・敵ごとの動き・体力/やられない/穴/水・チェックポイント・ボスの弱点とフェーズ・ふたりプレイ・すべる床/ベルト/風/おいかけるかべ・新しい5種の敵と5体のボス）
node tools/tests/unit/puff-levels.test.js     # ふわふわぱふのステージ（70ステージ＝10ワールド×7の形・セーブの位置と開く順（1-1〜5-5 は昔の位置のまま）・8つのわざが全部必要・どのステージも似ていない・ただ飛ぶだけでは通れない・ボスの弱点の敵・**全ステージの証明の入力を再生してメダル3つ＋ゴール**・証明が最新か・うっかりプレイヤーでも詰まない）
node tools/tests/sports-play.js              # ぽかぽか島スポーツの通し（島・種目いちらん・カード・あそびかた・11種目を本物のマウス・タッチ・キーで・ふたりプレイ・遊覧飛行・英語・320px・横向き・タブレット・保存）
node tools/tests/unit/sports-engine.test.js  # ぽかぽか島スポーツの中身（★のしきい値・保存・デイリー・ボウリング／卓球／テニスの得点・11種目の物理と、ボットで★3に届く／でたらめでは届かないこと）
node tools/tests/unit/sports-world.test.js   # 3Dの島の中身（種つきの高さの地図・ランドマーク・飛行機・リング）
node tools/tests/unit/sports-island.test.js  # 島の暮らし（NPC・生き物・ものがたり・スタンプ帳・解放ルール）
node tools/tests/unit/sports-air.test.js  # 空のイベント（グライダー・フォーメーション降下・風船バトル）のボット検証
node tools/tests/galaxy-play.js [first,story,volume,boss,hub,rooms,keys,proofs,touch,jumps,pause,save,files,gamepad,english,orient,layouts,perf,nogl,settings]  # ぐるぐる星わたりの通し（プロローグ・とばす・話す・絵本・であい・おわり・前の版のセーブ・ほしみ台・ゲート・本物のキー／タッチ／ゲームパッド・全10ミッションの証明の再生・保存・英語・画面のむき・320px〜タブレット・FPS・WebGL なしの案内・たすけ・ボスの かまえが 画面に 入って いるか（よこ・たて））
node tools/tests/unit/galaxy-engine.test.js  # 星の表面にとどまる・局所重力のジャンプ・かべキック・重力ゾーン・はっしゃの軌道・すり抜けない・動く足場・決まった刻みと複製・体力とふっかつ
node tools/tests/unit/galaxy-jumps.test.js   # 3だんジャンプ・幅とび・後ろ宙返り・横宙返り・しゃがむ（うけつけの はし、切れる条件、高さの じゅん、球・うらがわ・うごく床・小さな星、決まった刻み）
node tools/tests/unit/galaxy-files.test.js   # 6つの セーブデータの ルール（作る・けす・写す・端末どうしの まぜかた・データ1の うつりかわり）
node tools/tests/unit/galaxy-rooms.test.js   # ほしみ台の へや（銀河の わりあて・むかしの データでも 行けること・歩いて とどく・はまらない・空の ならび・三角形の 予算）
node tools/tests/unit/galaxy-places.test.js  # 作りなおした 場所と しかけ（1つずつの きまり・場所が 覚える・まっすぐ 歩いても 出られない・設計と あっている・絵が 全部 ある・ヒント・ボスせんで ボスが 見えて いる 時間）
node tools/tests/unit/galaxy-levels.test.js  # 銀河データの検証（置き場所・シャード・ロック）と、ボットが本物のエンジンで全ミッションをクリア・証明（proofs.js）の再生
node tools/tests/unit/galaxy-worlds.test.js  # g14 からの 銀河の しかけ（なげる・あかりの床・こおりの足場・部屋の重力）と ボス、かくし星・挑戦、始まりの むき、絵の形が つぶれていないこと
node tools/tests/unit/galaxy-show.test.js    # タイトル・スタッフロール・曲（場面の 切りかわりが 曲の 小節に あう・カメラが 星に めりこまない・カードの 順番・曲の ファイルと くり返し・どこで どの曲か）
node tools/tests/unit/galaxy-story.test.js   # おはなしのデータ（両言語・長さ・全場面と全章に行ける・話す人が映る・話す人が カメラを向き だれにも かくれない・顔が 体に うまらない・ボスごとの体・三角形の 予算・カメラが星にめりこまない・前の版のセーブ・ルールと分かれている）
node tools/galaxy-proofs.js                   # ボットの入力の記録を galaxy/proofs.js に作り直す（ミッションを変えたら実行）
node tools/puff-solve.js --all --write        # 証明（puff/proofs.js）を作り直す（ステージやエンジンを変えたとき。約3秒。`--show 1-2` で地図を表示）
node tools/tests/wordwolf-play.js             # ワードウルフの通し（本物のクリックで、ひとり・1台をまわす4人・ウルフ2人＋知っている・英語・画面サイズ・オンライン（エミュレーターで2ページ＋CPU）。--no-online で省く）
node tools/tests/unit/wordwolf-words.test.js  # ワードウルフのことば（300組以上・1語15個以上のヒント・ヒントにことばが漏れない・むずかしさ3段）
node tools/tests/unit/wordwolf-engine.test.js # ワードウルフの中身（ウルフ1〜2人・投票と決選・点数・CPU の性格とヒント・うたがい度）
node tools/tests/unit/wordwolf-online.test.js # ワードウルフのオンライン（ホストのアダプター：pd/priv が rules の形に収まる・ウルフが結果まで出ない・手の検査）
node tools/tests/unit/mahjong-online.test.js  # 麻雀工房のオンライン（ホストのアダプター：pd/priv が rules の形に収まる・他家の手牌が出ない・局の進行）
node tools/tests/akin-play.js [first,number,undo,idk,custom,theme,noise,learn,contra,resume,duo,keys,english,layouts]  # あてっこの通し（本物のクリック・キーで数字あてっこ（1〜100・100万・自分の範囲）・ものあてっこ6テーマ・もどる・わからない・まちがい・こうさん→教える→次は当たる・つづきから・ふたり・英語・320px）
node tools/tests/unit/akin-engine.test.js     # あてっこの中身（質問が半分に分かれる・何問で当たるか・もどる・わからない・まちがい耐性・おぼえる・保存の読み込み）と、6テーマのデータの検査（全タグが正しい・同じベクトルがない・全ものが当たる）
node tools/tests/manabi-play.js               # まなびの工房の通し（本物のクリック・入力で、ホーム・レッスン・問題の型・復習・再読み込み・模試・キー・数式・画面サイズ・ダーク。KaTeX は `manabi/vendor/katex/` に同梱（`katex:false` のときだけ読み込みを止めて、TeX のまま表示する側を確かめる）。`node tools/tests/manabi-play.js home,lesson` のように絞れる）
node tools/tests/unit/manabi-engine.test.js   # まなびの工房の中身（答え合わせ・日本語の正規化・ライトナー・レッスンの決まった結果・保存とストリーク・getQuiz）
node tools/tests/unit/manabi-gen.test.js      # 自動でつくる問題と特別コース（答えはコードで計算し直して確かめる）
node tools/tests/unit/manabi-build.test.js    # manabi/data の検査（全問に答え・型ごとの形・図の SVG が安全・index と chunk が合う・容量。`MANABI_SRC` があれば同じ入力から同じ出力）
node tools/tests/studyguard-play.js           # 勉強ガードの通し（本物のクリック・入力で：オフでは何も読まない・ハブの「使いますか？」・設定・クイズ・お休み・PIN・テスト期間・隠れているあいだは数えない・画面サイズ・キー）
node tools/tests/unit/studyguard.test.js      # 勉強ガードの純粋な部分（時計・二重に数えない・問題が増える・お休み・テスト期間・PIN・壊れた保存・platform.js のオプトイン）
node tools/tests/agegate-play.js              # 学年の申告（はじめに1回・閉じられない・何も強制しない）とテスト期間（学生に「おしえてね」・期間の中はガードが外せない・カウントダウン・ゆるめる変更は24時間＋計算・きびしくする変更はすぐ・対戦中はお休みを出さない・前の版の保存・ja/en・320px）
node tools/tests/unit/agegate.test.js         # 学年と、テスト期間の外せない日の判定（例 2/25〜3/3・7日前から＝2/18〜3/3・土日・年またぎ・夏時間・複数期間・不正な入力）・ゆるめ/きびしいの判定・24時間の変更ゲート・履歴・登録簿
node tools/tests/manabi-answers-play.js       # まなび：型×教科の問題を開いて、ヒントと「わからない」→ 答えが見える・TeX の $ や [object Object] が残らない・KaTeX・XP の規則・320/390px・ja/en
node tools/tests/unit/manabi-answers.test.js  # まなび：全13,810問＋自動でつくる問題の答え・選択肢・数式（KaTeX で全部読む）・欠けた資料の検査
node tools/tests/unit/manabi-hints.test.js    # まなび：ヒントのカバー率・答えを言っていないこと・自動でつくった問題の途中の数の計算し直し・手書きヒント
node tools/tests/orchestra-play.js [first,audio,conduct,cues,finish,keyboard,touch,pause,english,themes,saves,layouts]  # 指揮者ゲームの通し（12の節。本物のマウス・タッチ・キーでバトンとキュー・mp3 を本物のエンジンで書き出して音を数字で・一時停止・英語・ライト／ダーク・古い／こわれた保存・320px まで）。長いので2回に分けて流す（例：`first,audio,conduct,cues,finish,keyboard` と `touch,pause,english,themes,saves,layouts`）
node tools/tests/unit/orchestra-midi.test.js     # 自作の標準 MIDI 読み取り（orchestra/midi.js）。手で作ったファイルと本物の Mutopia のファイル
node tools/tests/unit/orchestra-engine.test.js   # 指揮者ゲームの中身（拍の検出・音楽の時計・先読みスケジューラー・ふつう／たのしむの動き・採点とキューの窓）
node tools/tests/unit/orchestra-sampler.test.js  # サンプラーと音の束（音程の計算・強弱・ホールの残響・bank.json とファイルと全曲の音の対応・声部とループ）
node tools/tests/unit/orchestra-scores.test.js   # 8曲の楽譜（パブリックドメインの出典と CREDITS.md・形・作り直しても同じ・ページの配線と英語）
node tools/build-orchestra-scores.js            # MIDI（tools/orchestra-midi/）から orchestra/scores/*.json と index.json を作り直す（同じ入力なら同じバイト。ビルド番号 `build` が変わる）
node tools/build-orchestra-samples.js --src <VSCO-2-CE の checkout>  # 音の束 orchestra/samples/ を作り直す（ffmpeg が要る。VSCO 2 CE は CC0。checkout の取り方は orchestra/samples/LICENSES.txt。同じ ffmpeg なら同じバイト）。出典：音は VSCO 2 Community Edition（CC0）、曲は Mutopia Project（パブリックドメイン）。orchestra/CREDITS.md
node tools/tests/rules/turnroom-bots.js         # common/turnroom.js を本物の Firebase SDK ＋ エミュレーターの本物のルールで、2〜4人のボットが動かす（コードで4人・クイックマッチ（CPUでうめる／4人ぴったり）・切れて戻る／切れたまま・時間切れ・ホストが出る／消える・ゲストが出る。他人の手札が読めない・書けないことの確認つき）。`node tools/tests/rules/run.js --only bots` でも流せる（`rules/run.js` は全部で約13分なので `--only spec,rest`・`clients`・`bots` に分けて流すとよい）。シナリオ名を引数に（例：room4 quick）
node tools/tests/train-play.js               # でんしゃでいこうの通し（本物のキーとタッチでノッチを操作・駅に止める・出発・ATS・結果と保存・ルートの開き方・一時停止・英語・全画面サイズ）
node tools/tests/unit/train-engine.test.js    # でんしゃでいこうの中身（決まった結果・ブレーキの遅れと天気・停車位置の点数・信号と ATS・ダイヤ・自動運転が全ルートをクリア）
node tools/tests/brawl-play.js               # おもちゃ大乱闘の通し（本物のキーとマルチタッチで試合・KO・ふたりで1台・ラダー8戦と開く内容・コンティニュー・れんしゅう（フレーム表示）・一時停止・保存と再開・英語・全画面サイズ・はじき／ダッシュ／ジャスト／つかみ／ふち／うけ身（キーボード）・にせのゲームパッド（navigator.getGamepads）でアナログ操作とメニュー・18人のえらぶ画面（320px の ja/en・矢印キー・2勝ごとに開く）・操作ページ（キー変更）・タッチのはじき。`node tools/tests/brawl-play.js controls,gamepad` のように選べる）
node tools/tests/unit/brawl-engine.test.js    # おもちゃ大乱闘の中身（決まった結果・ふっとばしの計算・ブラストゾーン・全部の技が当たる・はじき／ダッシュ／ふりむき／しゃがみ／ジャンプ／空中よけ／オートキャンセル／ジャストガード／つかみ／れんぞくジャブ／うけ身／ふち／ワープ・はね返し・3000試合の CPU 対戦・つよい＞ふつう＞かんたん・18人の総当たり（ふつう・つよいは各人 25〜75%、かんたんは12〜90%））。BRAWL_MATCHES=400 BRAWL_ROUNDS=1 で短く。全部で3〜5分（単独で実行）
node tools/tests/unit/brawl-netcode.test.js   # おもちゃ大乱闘のオンラインの土台（engine.js が決まった結果であること＝使ってはいけない関数がない・正解の指紋 `fixtures/brawl-golden-hashes.json`・もどして撃ち直しが通しと同じ／netcode.js を仮想の回線で：遅れ・ゆれ・取りこぼし・順番ちがい・重複・4人・切断・desync）。sim の動きを変えたら `NETV` を上げ、`BRAWL_RECORD=1 node tools/tests/unit/brawl-netcode.test.js` で正解の指紋を録りなおす
node tools/tests/brawl-online-play.js [lobby,quick,room,devices,forfeit,desync,perf]  # おもちゃ大乱闘のオンライン1対1の通し（本物のブラウザ2ページ＋Firebase エミュレーター＋ bw/ のルール。ロビー・クイックマッチ・部屋のコード・キー／タッチ／パッド・切断の不戦勝・desync・遅れと取りこぼしでの重さ。約4分。Java とエミュレーターが要る。`?debug&netlat=…&netjit=…&netloss=…`）
FIRESTORE_RULES=<ファイル> OLD_RULES=1 node tools/tests/rules/run.js --only rest   # 前の版の firestore.rules でも 新しい ページの 書きこみが 通るか（公開の じゅんばんを きめる とき。`git show HEAD:firestore.rules` を 別の ファイルに して わたす）
node tools/tests/rules/brawl-rules.js        # bw/ のルールの許可と拒否（エミュレーター。`node tools/tests/rules/run.js --only bw` でも同じ）
node tools/tests/town-play.js                 # ひまつぶしタウンの通し（本物のタップで建てる・そだてる・旅人・るす番（?debug の時計）・町をひらきなおす・保存と再開・英語・全画面サイズ）
node tools/tests/town-balance.js              # ひまつぶしタウンの経済のバランス（ボットが最適に近く遊ぶ：最初の目標・最初のひらきなおしの時間・行きづまらないこと）
node tools/tests/fit-play.js                  # ぴったりパズル工房の通し（本物のドラッグとタップでステージを解く・ヒント・やり直し・今日のパズル・タイムアタック・オンライン対戦の練習（同じ seed → 同じ問題・点の式・保存しない・終了後に元へ戻る）・保存と再開・英語・全画面サイズ）
node tools/tests/cards-play.js                 # トランプ広場の通し（7ゲームを本物のクリックで最後まで・ドラッグ・れんしゅうとヒント・保存と再開・英語・全画面サイズ・ソリティア6種（クリック・ドラッグ・キーボード・戻す・ヒント・オート・勝ちの記録・再開・今日の配り・320pxとダーク）・ジジ抜き）
node tools/tests/unit/cards-solitaire.test.js # ソリティアの中身（配りが決まった結果・全カード1枚ずつ・全手が合法・何度でも戻す・ヒントは必ず合法・勝ち判定・FreeCell/Spider の決まり・FreeCell の番号つきの配りが解ける・記録のマージ）
node tools/tests/trade-play.js                 # 貿易ゲームの通し（はじめる画面・本物のクリックで売る・ふつうは値下がりが前と同じ／かんたん／むずかしい・ミッション一覧と鍵・ボットが全8ミッションをクリア・★の保存（kusoge.trade.x）と次が開く・best に入らない・キーボード・5つのできごと・輸送費・ライト／ダーク・英語・古い保存）
node tools/tests/unit/trade-engine.test.js     # 貿易ゲームの中身（値段の見直しがふつうなら前と同じ・できごとの計画・8ミッションの条件と★・kusoge.trade.x の読み込みと記録・英語の辞書が全部そろう・engine.js と sw.js）
node tools/tests/shots.js                       # サムネイルを tools/tests/out/thumbs/ に試し撮り
node tools/tests/shots.js --write               # サムネイルを img/thumbs/ に書く（<id>.webp 360×240、<id>@2x.webp 720×480）
node tools/tests/invade-play.js [first,keys,touch,pad,modes,campaign,settings,layouts,orient,english,perf]  # ほしぞら守備隊の通し（本物のキー・ドラッグ・ボタン・ゲームパッド、全モード、キャンペーンの★保存、CRT設定、320px〜タブレットの縦横、日英、向きの強制）
node tools/tests/unit/invade-engine.test.js  # ほしぞら守備隊の中身（行進のスピードアップの式・移動・撃つ・当たり・シールドの削れ・連鎖と上限・おつきバスとアイテム・ボス・交代と協力・ウェーブ生成と日替わりの決定性）
node tools/tests/unit/invade-levels.test.js  # 45ステージの作り（形がぜんぶちがう・5面ごとにボス・敵の紹介）と、ボットが全ステージ・クラシック・サバイバル・のんびり・デイリー・協力を通れること
node tools/tests/headkick-play.js [first,keys,cpu,twop,practice,pause,settings,touch,layouts,orient,english,perf]  # ずつきサッカーの通し（本物のキー・CDPのタッチ・CPU戦を最後まで・ふたりで・れんしゅうとチュートリアル・ポーズ・せってい・画面サイズ×日英・向き・英語・1フレームの重さ）
node tools/tests/unit/headkick-engine.test.js  # ずつきサッカーの中身（キック・ゴール・時間と引きわけ・ひっさつ18種・同じ入力なら同じ結果・clone/rollback・正解の指紋 fixtures/headkick-golden.json・CPUレベルの強さの順番）
node tools/tests/unit/headkick-balance.test.js  # ずつきサッカーの序盤のバランス（ボットが7日・30日あそぶ：初昇格までの試合数・パック/日・コイン/日・キャラ・スタジアム・レベルアップ。HK_SIM=1 で数字を出す）
node tools/tests/unit/headkick-meta.test.js  # ずつきサッカーの育成・リーグ・ごほうび（meta.js：げんき・リーグとブロックの昇格・ファンとスタジアム・パックと時間・キャラのレベル・コスチューム・スキルカード・ミッション・ログイン・MVPカード・キャリア・イベント・保存の読み直し・お金/広告の言葉がないこと）
node tools/tests/headkick-online-play.js [lobby,room,quick,link,cpu,forfeit,desync,keys]  # ずつきサッカーのオンライン通し（本物のブラウザ2ページ＋エミュレーター＋hk/のルール：コードと招待リンク・クイックマッチ・ホストの設定・じゅんびOK・もう一度（左右いれかえ）・指紋の一致・切断の不戦勝・desync・CPUで遊ぶ・キー）
node tools/tests/unit/headkick-netcode.test.js  # ずつきサッカーのロールバック（仮想の回線：遅れ・ゆれ・取りこぼし・順番ちがい・重複・時計のずれ・切断・desync。両方の最後の指紋＝ロールバックなしの結果）
node tools/tests/rules/headkick-rules.js  # hk/ のルールの許可・拒否だけ（エミュレーターが要る。run.js --only hk と同じ）
node tools/tests/rail-play.js [open,build,ride,phone,chapter,save,english]  # もうひとつの首都圏の通しプレイ
node tools/tests/unit/rail-engine.test.js  # 人口・路線網／rail-plan.test.js＝道すじ／rail-company.test.js＝会社（自動で第1章を遊ぶ）
node tools/tests/highbar-play.js [first,drill,giant,run,pause,touch,screens,layouts,english,quality]  # あけぞらバーの通しプレイ（本物のキー・タッチでの練習の技・大車輪・ここではなすの目印・チャレンジとルーティン・ポーズ・きせかえ・レイアウト・英語・画面の更新と品質）
node tools/tests/unit/highbar-engine.test.js  # あけぞらバーの中身（同じ入力＝同じ結果・保存則・全部の技がおてほんの入力で決まる／ダメな入力では決まらない・得点表・コイン/ミッション）
node tools/tests/unit/highbar-perf.test.js  # あけぞらバーの処理時間の予算（物理1刻み・ここではなすの計算・おてほん・1演技の再生）
node tools/tests/diamond-play.js [first,setup,bat,pitch,steal,full,pause,layouts,orient,english,season,subs,meta,polish]  # ダイヤモンドデイズの通し（本物のキー・ドラッグ・ボタンでの打撃と投球、CPUレベル、最後までの1試合、保存、レイアウト320px〜タブレット、画面のむき、English）
node tools/tests/unit/diamond-engine.test.js  # ダイヤモンドデイズの中身（同じ種＝同じ結果・状態のコピー・カウント/アウト/イニング/サヨナラ/延長/コールド/DH・スイングのタイミング・成績が野球らしい範囲・CPUレベルのはしご・ぜんぶの設定で最後まで進むボット）
node tools/tests/unit/diamond-season.test.js  # ダイヤモンドデイズのシーズン（総あたりの組みあわせ・順位・決勝・成績リーダー・オーダー編集・同じ種＝同じシーズン）
node tools/tests/unit/diamond-meta.test.js  # ダイヤモンドデイズのカード・ミッション・ログイン・育成（12チーム・ケガと疲労・パックの確率とピティ・強化と売却・マイチーム・7日カレンダー・育成の一生と殿堂入りの率）
node tools/tests/unit/diamond-online.test.js  # ダイヤモンドデイズのオンライン対戦のアダプター（ネットなし。ホストと再生側が1球ごとに同じ状態・できない手はことわる・pd がデータベースのルールの形・ホストの再起動・CPUの席・席のいれかえ・ログの上限）
node tools/tests/unit/diamond-perf.test.js  # ダイヤモンドデイズの処理時間の予算（弾道・1球・1試合・シーズン・オンラインのログ再生）
node tools/tests/diamond-online-play.js [lobby,room,quick,real,cpu,layout]  # オンライン対戦の通し（Playwright 2ページ＋エミュレーター。コードで入る・クイックマッチ・最後に同じ試合・もう一度で席とクラブのいれかえ・本物のキーで1球・CPUでうめる・320px〜）
```

ほかのオプション：`--jobs N`（並列の数。既定は CPU の数か4の小さいほう）、`--dpr 1`（速くしたいとき）、`--timeout 秒`、`--headed`、`--out <dir>`。
1つでも不合格があると終了コードは 1 です。

## 結果
- `tools/tests/out/report.md`：スイート × ページの表、不合格の一覧（既知の不具合には「既知：R3」のように AUDIT.md の番号）、注意の一覧
- `tools/tests/out/results.json`：全部の結果
- `tools/tests/out/shots/viewport/<page>/<size>-<lang>.png`：画面サイズのスクリーンショット
- `out/`・`load/out/` と `.cache/`（three.js r128・負荷テストの Firebase SDK 10.12.2。初回に curl で取る。KaTeX は同梱なので写しは要らない）は git に入れません

## スイート
| 名前 | 中身 |
| --- | --- |
| smoke | 全ページを空の localStorage で開く：pageerror・console.error・失敗した通信が0件、主な要素（ハブのカードの数＝ゲームの数、ゲームは canvas と ← ホーム）、3D は5秒以内に最初の描画、← ホームで `/` に戻る。3D のゲームは WebGL なしで開いて、案内が出て例外が出ないこと |
| viewport | 全ページ × 画面サイズ（既定 core＝320×568, 360×560, 375×667, 390×844, 414×736）× ja/en。ノッチは CDP の `Emulation.setSafeAreaInsetsOverride` で再現（使えなければ CSS の置き換え）。横スクロールなし、見えている操作は画面内かスクロールできる入れ物の中、開いているオーバーレイの主なボタンが見えていて押せて44px以上、英語で見えている日本語がない。44px 未満の操作は「注意」 |
| i18n | 英語で、隠れた要素や属性も含めて日本語が残っていないか（表示するときに JS が書き直すことが多いので「注意」） |
| save | `fixtures/saves/*.json` の保存を入れて開き、ベストや到達ステージが下がらないこと、表示、再読み込み後も同じこと（古い形：gates の2D版、camp のない hole、maxLevel だけの neji、level だけの water） |
| sync | `https://neji-5913a.web.app` を手元のファイルに差し替え、Firebase の SDK を偽物（`lib/fakes.js`）にして、cloud.js のマージ（`fixtures/cloud/*.json`）と送信のまとめを確かめる。ネットにはつながない。R2・R3・R4 の回帰テストを含む（直るまでは不合格） |

TEST_PLAN.md の game-flow・pause・perf・webgl-lost・sw・platform・live は、必要なもの（`__kb` のフック、`common/platform.js` など）ができてから足します。`--suite` で指定すると「まだない」と出ます。

## 環境のこと
- 外への通信は止めています：three.js は `.cache/` から返し、Google Fonts は空の CSS を返し、そのほか（Firebase など）は遮断します（遮断による console のエラーは数えません）。
- Chromium は `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` で起動します。ページごとに新しい context で、Service Worker は止めています。
- fixtures を足すとき：`fixtures/saves/<名前>.json` に `{ page, desc, storage, expect: [{ key, path, min|eq } | { text: "#id", eq|match }] }`、`fixtures/cloud/` は `{ page, desc, syncedUid, local, mtime, remote: { key: { v, t } }, expect: [{ local|remote: key, path, min|eq|includes|absent }], known }`。
