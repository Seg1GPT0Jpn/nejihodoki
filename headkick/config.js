// ずつきサッカー（headkick）：ぜんぶの「数字」をここに集めた設定ファイル。あそんでみて、感じをかえたいときはここだけ直す。
// 長さは「ピクセル」（フィールドは 960×540）、時間は「秒」か「フレーム（1/60秒）」。engine.js はここの数字しか使わない（node でもブラウザでも動く）。
// 元になったゲームの「ルール・数字」はわかるところだけそろえ、わからないところ（ぶつかり方・重さ・ばね）は、手ざわりで決めた（docs/research/headball2-mechanics.md、HANDOFF.md に一覧）。
(function (root) {
  'use strict';
  const CFG = {
    NETV: 3,                       // オンラインの版。engine のふるまいが変わったら上げる（ちがう版どうしは対戦できない）
    W: 960, H: 540, GROUND: 470,   // 画面の大きさ・地面の高さ（y は下向き）
    // ---- 試合
    MATCH_SECS: 90,                // 1試合の長さ（秒）。元のゲームと同じ 90 秒
    MATCH_OPTIONS: [60, 90, 120, 180],
    KICKOFF_FRAMES: 54,            // はじまり／ゴールのあとの「よーい」（ボールは空中で止まっている。プレイヤーは動ける）
    GOAL_FRAMES: 96,               // ゴール後のお祝い（ボールはそのまま転がる）
    CAMP: { X: 190, F: 300, FZ: 120, WARN: 120 },   // 自分のゴール前（はしから X まで）に つづけて F フレーム（5秒）いると FZ フレーム（2秒）こおる。外に出ると 2ばいの速さで へる。WARN から 目もりを出す
    START_FRAMES: 60,              // 試合のはじめの「よーい」
    CAP_EXTRA: 7200,               // 時間切れのほかの安全弁（フレーム）
    // ---- ボール
    BALL: { R: 20, GRAV: 1250, DRAG: 0.10, REST_GROUND: 0.74, REST_WALL: 0.82, REST_BAR: 0.70, REST_NET: 0.22, MAXV: 1450, ROLL: 1.5, STOP_VY: 55, CEIL: -520, MU: 0.35, MUW: 0.2, INERT: 0.4, MAG: 0.006, WDRAG: 0.05, WMAX: 140 },
    // ---- ゴール（左右の壁ぎわ。クロスバーの下で、ゴールラインをボール全体がこえたら得点）
    GOAL: { DEPTH: 84, BAR_Y: 282, BAR_T: 9, WIDE_UP: 78 },    // BAR_Y＝クロスバーの高さ（y）。GROUND-BAR_Y ≒ 208 の高さ
    // ---- プレイヤー（サイズ 1.0 のとき）
    PL: {
      SPEED: 330, ACC: 3400, AIRACC: 2600, GRAV: 2500, JUMP: 800,
      HEAD_R: 37, HEAD_Y: 88, TORSO_R: 27, TORSO_Y: 36, FOOT_R: 23,
      MINX: 36, SEP: 0.8,          // 左右のはしの余白・プレイヤーどうしの押しあい
      HEAD_REST: 0.88, HEAD_BOOST: 40, TORSO_REST: 0.55,
      HEAD_PUSH: 1.0,              // 動いている頭・からだの速さを、そのままボールとの相対速度に入れる（運動量がうつる。1.0＝ぜんぶ）
    },
    // ---- キック
    KICK: {
      LOW: { dir: [0.9397, -0.3420], power: 1020, wind: 3, hit0: 3, hit1: 9, total: 19 },
      HIGH: { dir: [0.6428, -0.7660], power: 1010, wind: 4, hit0: 4, hit1: 11, total: 22 },
      CARRY: 0.40,                 // キックのとき、プレイヤーの動きをボールに足す割合
      AIM: 0.34, SPIN: 0.5,        // SPIN＝キックでつくボールの回り（足がボールのどこにあたったかで決まる）
                        // ボールが足の上か下かで、角度が変わる強さ
      REACH: 1.0,
      BALL_CD: 6,                  // 同じ人のキックがつづけて当たらないまでのフレーム
    },
    // ---- ステータス（1〜100 → 倍率）。50で1.0
    STAT: { spd: [0.80, 1.22], jmp: [0.86, 1.16], sht: [0.80, 1.26], siz: [0.86, 1.26] },
    // ---- ひっさつ（スーパーパワー）
    SUP: {
      GCD: 150,                    // どれかを使ってから、次を使えるまで（フレーム）
      LV_DUR: 0.08,                // レベル1ごとにふえる時間の割合
      slotsDefault: 2, slotsMax: 6,
    },
    // ---- ステージ（スタジアム）。fans は M3 で使う（ファンの数でひらく）
    STAGES: [
      { id: 'park', ja: 'ひろばスタジアム', en: 'Plaza Stadium', fans: 0, sky: ['#7ec8ff', '#d6f0ff'], far: '#8fd18f', near: '#5fb860', turf: ['#4ea84a', '#58b654'], line: '#ffffffcc', crowd: ['#ffd36b', '#ff8d6b', '#6bc7ff'], deco: 'hills' },
      { id: 'beach', ja: 'なぎさスタジアム', en: 'Shore Stadium', fans: 100, sky: ['#5fd0ff', '#fff3c4'], far: '#3aa6d8', near: '#f2d28a', turf: ['#e6c47a', '#efd08a'], line: '#ffffffd0', crowd: ['#ff7b9c', '#ffd36b', '#7bffd0'], deco: 'sea' },
      { id: 'city', ja: 'まちかどスタジアム', en: 'Downtown Stadium', fans: 300, sky: ['#2c3e7a', '#ff9d6b'], far: '#2b2f55', near: '#393f6b', turf: ['#3f9a4a', '#49a653'], line: '#ffffffcc', crowd: ['#ffd36b', '#ff8d6b', '#c8a0ff'], deco: 'city' },
      { id: 'snow', ja: 'ゆきやまスタジアム', en: 'Snowfield Stadium', fans: 700, sky: ['#9fd0ff', '#f0f8ff'], far: '#c9dff2', near: '#e8f2fb', turf: ['#c9e6f5', '#d6eefb'], line: '#5a86b0cc', crowd: ['#ff7b7b', '#7bb5ff', '#ffffff'], deco: 'mountain' },
      { id: 'desert', ja: 'さばくスタジアム', en: 'Dune Stadium', fans: 1400, sky: ['#ffb36b', '#ffe9b0'], far: '#d99a5a', near: '#e8b575', turf: ['#d6b06a', '#e0ba72'], line: '#fff4d6cc', crowd: ['#7b3fa0', '#ffd36b', '#3fa0a0'], deco: 'pyramid' },
      { id: 'night', ja: 'ナイトスタジアム', en: 'Night Stadium', fans: 2500, sky: ['#0b1030', '#2a2f6b'], far: '#171c4a', near: '#222966', turf: ['#2f8a4a', '#379553'], line: '#ffffffd9', crowd: ['#ffd36b', '#ff6bd6', '#6bffe0'], deco: 'lights' },
      { id: 'castle', ja: 'おしろスタジアム', en: 'Castle Stadium', fans: 4000, sky: ['#b6a0ff', '#ffe0f0'], far: '#9a85c8', near: '#7a68a8', turf: ['#58a860', '#62b46a'], line: '#ffffffcc', crowd: ['#ffd36b', '#ff7b9c', '#7bd0ff'], deco: 'castle' },
      { id: 'candy', ja: 'おかしスタジアム', en: 'Candy Stadium', fans: 6000, sky: ['#ffc8f0', '#fff0fa'], far: '#ff9ad0', near: '#ffb0dd', turf: ['#8fe0a8', '#9aeab2'], line: '#ffffffe0', crowd: ['#ff6bb0', '#6bd0ff', '#ffe36b'], deco: 'candy' },
      { id: 'volcano', ja: 'かざんスタジアム', en: 'Volcano Stadium', fans: 9000, sky: ['#3a0f20', '#ff6b3a'], far: '#4a1a1a', near: '#6a2a1a', turf: ['#5a7a3a', '#648640'], line: '#ffe0b0cc', crowd: ['#ff9a3a', '#ffd36b', '#ff5a5a'], deco: 'volcano' },
      { id: 'space', ja: 'うちゅうスタジアム', en: 'Orbit Stadium', fans: 13000, sky: ['#05051a', '#1a0f3a'], far: '#2a1a5a', near: '#3a2a7a', turf: ['#3a4a8a', '#44559a'], line: '#9ae0ffd0', crowd: ['#9ae0ff', '#ff9ae0', '#e0ff9a'], deco: 'space' },
    ],
    // ---- キャラクター（24人）。rar: 0=ふつう 1=レア 2=でんせつ 3=げんてい 4=ちょうてん。st=[はやさ, ジャンプ, シュート, おおきさ]（1〜100）
    // look: [はだ, かみがた, かみいろ, め, くち, ふくA, ふくB, かざり]（art.js の部品の番号）
    CHARS: [
      { id: 'ponta', ja: 'ぽんた', en: 'Ponta', rar: 0, st: [50, 48, 50, 50], look: [1, 0, 1, 0, 0, 0, 5, 0] },
      { id: 'mimi', ja: 'ミミ', en: 'Mimi', rar: 0, st: [58, 52, 42, 44], look: [0, 1, 6, 1, 1, 1, 6, 1] },
      { id: 'taro', ja: 'タロー', en: 'Taro', rar: 0, st: [46, 44, 58, 54], look: [2, 2, 0, 2, 2, 2, 7, 0] },
      { id: 'hana', ja: 'ハナ', en: 'Hana', rar: 0, st: [52, 60, 44, 42], look: [0, 3, 2, 0, 1, 3, 8, 2] },
      { id: 'goro', ja: 'ごろう', en: 'Goro', rar: 0, st: [40, 42, 62, 66], look: [3, 4, 0, 3, 3, 4, 9, 0] },
      { id: 'ruru', ja: 'ルル', en: 'Ruru', rar: 0, st: [60, 56, 40, 40], look: [1, 5, 4, 1, 0, 5, 0, 3] },
      { id: 'ken', ja: 'ケン', en: 'Ken', rar: 0, st: [54, 46, 54, 48], look: [2, 6, 3, 2, 2, 6, 1, 0] },
      { id: 'yuki', ja: 'ユキ', en: 'Yuki', rar: 0, st: [48, 58, 46, 52], look: [0, 7, 7, 4, 1, 7, 2, 4] },
      { id: 'sora', ja: 'ソラ', en: 'Sora', rar: 1, st: [64, 62, 48, 46], look: [1, 8, 5, 0, 0, 8, 3, 1] },
      { id: 'dai', ja: 'ダイ', en: 'Dai', rar: 1, st: [52, 50, 70, 64], look: [3, 9, 0, 3, 3, 9, 4, 0] },
      { id: 'riko', ja: 'リコ', en: 'Riko', rar: 1, st: [66, 54, 56, 44], look: [0, 3, 6, 1, 1, 0, 5, 5] },
      { id: 'jin', ja: 'ジン', en: 'Jin', rar: 1, st: [56, 66, 58, 52], look: [2, 4, 1, 2, 2, 1, 6, 2] },
      { id: 'nana', ja: 'ナナ', en: 'Nana', rar: 1, st: [62, 58, 52, 50], look: [1, 1, 3, 4, 0, 2, 7, 3] },
      { id: 'bobu', ja: 'ボブ', en: 'Bobu', rar: 1, st: [44, 46, 74, 74], look: [3, 6, 0, 3, 3, 3, 8, 4] },
      { id: 'moka', ja: 'モカ', en: 'Moka', rar: 1, st: [60, 64, 54, 50], look: [2, 5, 2, 0, 1, 4, 9, 1] },
      { id: 'raika', ja: 'ライカ', en: 'Raika', rar: 2, st: [70, 64, 66, 54], look: [1, 2, 8, 2, 2, 5, 0, 6] },
      { id: 'genbu', ja: 'ゲンブ', en: 'Genbu', rar: 2, st: [48, 56, 80, 80], look: [3, 0, 0, 3, 3, 6, 1, 7] },
      { id: 'mirai', ja: 'ミライ', en: 'Mirai', rar: 2, st: [76, 70, 58, 48], look: [0, 7, 9, 1, 0, 7, 2, 5] },
      { id: 'atora', ja: 'アトラ', en: 'Atora', rar: 2, st: [62, 60, 74, 66], look: [2, 8, 3, 4, 2, 8, 3, 8] },
      { id: 'fuga', ja: 'フウガ', en: 'Fuga', rar: 2, st: [72, 74, 60, 52], look: [1, 9, 7, 2, 1, 9, 4, 6] },
      { id: 'neo', ja: 'ネオ', en: 'Neo', rar: 3, st: [74, 72, 70, 56], look: [0, 4, 8, 4, 0, 0, 5, 9] },
      { id: 'runa', ja: 'ルナ', en: 'Runa', rar: 3, st: [70, 78, 66, 58], look: [1, 5, 9, 1, 1, 1, 6, 9] },
      { id: 'omega', ja: 'オメガ', en: 'Omega', rar: 4, st: [80, 76, 80, 64], look: [3, 2, 5, 3, 3, 2, 7, 10] },
      { id: 'kuro', ja: 'クロ', en: 'Kuro', rar: 1, st: [58, 52, 66, 60], look: [2, 3, 0, 2, 2, 3, 8, 3] },
    ],
    RARITY: [{ ja: 'ふつう', en: 'Common' }, { ja: 'レア', en: 'Rare' }, { ja: 'でんせつ', en: 'Legendary' }, { ja: 'げんてい', en: 'Exclusive' }, { ja: 'ちょうてん', en: 'Mythic' }],
    // ================================================================ M3：育成・リーグ・ごほうび（ぜんぶ「かせぐだけ」。お金で買うものは ない。広告もない）
    // 通貨の名前（ひとつずつ別の名前）：coin＝ぽんコイン（ふつうの）/ gem＝キラ石（とくべつ：スピードアップ・おかわり・げんき回復）/ emer＝みどり石（景品の交換）/ tix＝しあい券（キャリア）/ げんき（キャラごと）
    META: {
      CUR: { coin: { ja: 'ぽんコイン', en: 'Pon Coins', ic: '🪙' }, gem: { ja: 'キラ石', en: 'Sparkle Gems', ic: '💎' }, emer: { ja: 'みどり石', en: 'Green Stones', ic: '🟢' }, tix: { ja: 'しあい券', en: 'Match Tickets', ic: '🎫' }, eng: { ja: 'げんき', en: 'Pep', ic: '⚡' } },
      START: { coin: 1500, gem: 20, emer: 0, tix: 5, chars: ['ponta', 'mimi', 'taro'], sups: ['frost', 'giant', 'power', 'keeper', 'wide', 'warp'] },
      ENERGY: { max: 6, regenMin: 10, cost: 1, gemRefill: 3 },               // げんき：1しあいで1へる・10分で1もどる（ゆるめ）・キラ石で まんたん
      TICKET: { max: 10, regenMin: 30 },                                       // しあい券（キャリア）：30分で1
      // ---- リーグ（5つ×15ブロック＋毎週リセットの「ゆめリーグ」）。ブロックのすすみ＝リーグポイント(LP)
      LEAGUES: [{ id: 'egg', ja: 'たまごリーグ', en: 'Egg League' }, { id: 'chick', ja: 'ひよこリーグ', en: 'Chick League' }, { id: 'bird', ja: 'ことりリーグ', en: 'Songbird League' }, { id: 'hawk', ja: 'たかリーグ', en: 'Hawk League' }, { id: 'star', ja: 'ほしリーグ', en: 'Star League' }],
      BRACKETS: 15,
      LP: { win: 4, draw: 1, loss: -2, need: [12, 5, 2] },                      // LP：かち+4・ひきわけ+1・まけ-2（ブロックの はじめより下がらない）。つぎのブロックまで need[0]+need[1]*リーグ+need[2]*ブロック
      FANS: { win: 20, winLeague: 10, winOpp: 3, draw: 4, loss: -12, goal: 1 }, // ファン：かち 20＋リーグ×10＋あいてのレベル×3・ゴール1つ+1・まけ -12（ひらいたスタジアムのしきい値より下がらない）
      DREAM: { unlockLeague: 3, tiers: [30, 80, 150], chests: ['small', 'mid', 'big'] },   // ゆめリーグ：たかリーグから。週のLPで ごほうび。毎週リセット
      MATCH_COIN: { win: [60, 30, 10], draw: 0.4, loss: 0.25 },                 // かち：60＋スタジアム番号×30＋あいてのレベル×10 ／ ひきわけ・まけは その割合
      // ---- キャラの育成：カードの数＋ぽんコインで レベル1→10
      UP: { max: 10, cards: [2, 3, 5, 8, 12, 18, 26, 36, 50], coins: [100, 250, 500, 1000, 2000, 4000, 8000, 16000, 32000], rarMul: [1, 1.5, 2.5, 4, 6], gain: [2, 2.5, 3, 3.5, 4] },   // gain＝レベル1ごとに ぜんぶのステータスにふえる量（レア度ごと）
      // ---- ひっさつ：重なり（コピー）でレベル（0〜5）。スロットは スタジアムをひらくたびにふえる
      SUPUP: { max: 5, dup: [1, 2, 3, 5, 8], coins: [200, 500, 1000, 2000, 4000] },
      SLOT_AT: [2, 4, 6, 8],                                                    // この番号のスタジアムをひらくと スロット+1（2〜6）
      STAGE_SUP: { 1: 'decoy', 2: 'bomb', 3: 'mini', 4: 'rocket', 5: 'moon', 6: 'wall', 7: 'mud', 8: 'magnet', 9: 'gale' },   // スタジアムをひらくと もらえるひっさつ（のこりの feather / reverse / legs は パックとごほうび）
      // ---- コスチューム：5つの部位（ユニフォーム→ジャンプ ／ くつ→シュート ／ ぼうし→おおきさ ／ めがね→ぜんぶ少し ／ しっぽ→はやさ）。5セット×5部位。セットがそろうと ぜんぶ+3
      COS: {
        slots: [{ id: 'jersey', ja: 'ユニフォーム', en: 'Jersey', ic: '👕', st: 1 }, { id: 'shoes', ja: 'くつ', en: 'Boots', ic: '👟', st: 2 }, { id: 'hat', ja: 'ぼうし', en: 'Hat', ic: '🧢', st: 3 }, { id: 'eye', ja: 'めがね', en: 'Glasses', ic: '🕶', st: -1 }, { id: 'tail', ja: 'しっぽ', en: 'Tail', ic: '🐾', st: 0 }],
        sets: [{ id: 'sun', ja: 'ひだまり', en: 'Sunny', v: 3 }, { id: 'star', ja: 'ほしぞら', en: 'Starry', v: 4 }, { id: 'candy', ja: 'おかし', en: 'Sweets', v: 5 }, { id: 'snow', ja: 'ゆきぐに', en: 'Snowy', v: 6 }, { id: 'fire', ja: 'ほのお', en: 'Blaze', v: 7 }],
        setBonus: 3, shopCoin: 3500,
      },
      // ---- スキルカード（★1〜3）：キャラ レベル2から。種類＝ステータス4つ・ぽんコイン・ファン・ひっさつの時間。★ごとの強さ
      SKILL: { types: ['spd', 'jmp', 'sht', 'siz', 'coin', 'fan', 'dur'], stat: [2, 5, 9], pct: [5, 10, 20], dur: [1, 2, 3], needLv: 2, slot2Lv: 6, mergeN: 3, coins: [0, 600, 2400],
        names: { spd: ['はやさ', 'Speed'], jmp: ['ジャンプ', 'Jump'], sht: ['シュート', 'Shot'], siz: ['おおきさ', 'Size'], coin: ['コインふえる', 'Coin+'], fan: ['ファンふえる', 'Fans+'], dur: ['ひっさつ長持ち', 'Power+'] } },
      // ---- パック（チェスト）：しあいで もらえる。時間でひらく（4つまで同時）。キラ石で すぐひらく。「4時間ごとの むりょうパック」もある
      CHEST_SLOTS: 4, FREE_PACK_H: 4, SKIP_GEM_PER_H: 3,
      CHESTS: {
        free: { ja: 'むりょうパック', en: 'Free Pack', h: 0, coin: [100, 300], cards: 1, cardP: 0.6, rar: [70, 25, 5, 0, 0], skill: 0.1, cos: 0, sup: 0, gem: 0 },
        small: { ja: 'ちいさなパック', en: 'Small Pack', h: 0.5, coin: [60, 140], cards: 1, cardP: 0.6, rar: [78, 20, 2, 0, 0], skill: 0.25, cos: 0.1, sup: 0, gem: 0 },
        mid: { ja: 'ふつうのパック', en: 'Plain Pack', h: 2, coin: [200, 450], cards: 2, rar: [60, 32, 7, 1, 0], skill: 0.35, cos: 0.25, sup: 0.2, gem: [2, 5, 0.1] },
        big: { ja: 'おおきなパック', en: 'Big Pack', h: 6, coin: [500, 1000], cards: 4, rar: [40, 40, 16, 3.5, 0.5], skill: 0.6, cos: 0.45, sup: 0.4, gem: [5, 10, 0.25] },
        mega: { ja: 'だいパック', en: 'Mega Pack', h: 0, coin: [1500, 2500], cards: 8, rar: [25, 40, 26, 7, 2], skill: 1, cos: 0.9, sup: 0.8, gem: [10, 20, 0.6] },
      },
      CHEST_DROP: { win: { small: 0.18, mid: 0.03 }, streak: 5, streakChest: 'mid', promo: 'small', promoLeague: 'big' },   // かちで ちいさい18%・ふつう3%。5連勝で ふつう。ブロックが上がると ちいさい・リーグが上がると おおきい
      // ---- まいにちミッション（JST 0時でかわる・3つ＋ぜんぶで ボーナス）
      MISSIONS: [
        { id: 'play2', ev: 'play', goal: 2, ja: 'しあいを2回する', en: 'Play 2 matches', r: { coin: 200 } },
        { id: 'play5', ev: 'play', goal: 5, ja: 'しあいを5回する', en: 'Play 5 matches', r: { coin: 450, gem: 2 } },
        { id: 'win1', ev: 'win', goal: 1, ja: '1回かつ', en: 'Win once', r: { coin: 250 } },
        { id: 'win3', ev: 'win', goal: 3, ja: '3回かつ', en: 'Win 3 times', r: { coin: 500, tix: 1 } },
        { id: 'goal5', ev: 'goal', goal: 5, ja: 'ゴールを5こ入れる', en: 'Score 5 goals', r: { coin: 300 } },
        { id: 'goal12', ev: 'goal', goal: 12, ja: 'ゴールを12こ入れる', en: 'Score 12 goals', r: { coin: 600, gem: 3 } },
        { id: 'sup3', ev: 'super', goal: 3, ja: 'ひっさつを3回つかう', en: 'Use 3 supers', r: { coin: 300 } },
        { id: 'clean1', ev: 'clean', goal: 1, ja: '0点でおさえて かつ', en: 'Win without conceding', r: { coin: 400, gem: 2, emer: 1 } },
        { id: 'league2', ev: 'league', goal: 2, ja: 'リーグ戦を2回する', en: 'Play 2 league matches', r: { coin: 350 } },
        { id: 'career1', ev: 'career', goal: 1, ja: 'キャリアを1回あそぶ', en: 'Play a career match', r: { coin: 300, tix: 1 } },
        { id: 'kick30', ev: 'kick', goal: 30, ja: 'キックを30回する', en: 'Kick 30 times', r: { coin: 250 } },
      ],
      MISSION_BONUS: { gem: 5, emer: 1, chest: 'small' },
      // ---- ログインカレンダー（28日・つづけて出なくても すすむ。7日目は だいパック・28日目は だいパック2つ）
      CALENDAR: [
        { coin: 300 }, { coin: 400 }, { gem: 3 }, { coin: 600 }, { tix: 2 }, { gem: 5 }, { chest: 'mega' },
        { coin: 700 }, { coin: 800 }, { gem: 5 }, { coin: 900 }, { tix: 3 }, { gem: 8 }, { chest: 'big' },
        { coin: 1000 }, { coin: 1100 }, { gem: 8 }, { coin: 1200 }, { tix: 3 }, { gem: 10, emer: 3 }, { chest: 'big' },
        { coin: 1500 }, { coin: 1600 }, { gem: 10 }, { coin: 1800 }, { tix: 5 }, { gem: 15, emer: 3 }, { chest: 'mega', chest2: 'mega', emer: 6 },
      ],
      // ---- キャリア：チームパワー（もっているキャラの平均）で ごほうび／ボットチームと30ステージ
      CAREER: { stages: 30, firstCoin: [300, 50], gemEvery: 5, gem: 4, emerEvery: 5, emer: 1, milestones: [160, 175, 190, 205, 220, 235, 250, 265], msReward: [{ coin: 500 }, { gem: 5 }, { coin: 1000, tix: 2 }, { chest: 'mid' }, { gem: 10 }, { chest: 'big' }, { gem: 15, coin: 3000 }, { chest: 'mega' }] },
      // ---- 試合のMVP（カードえらび）：1日1回むりょう。1回ごとに4まいから1まい。3まいが あたり・1まいが赤。ぜんぶで40ラウンド・5ラウンドごとは ジャックポット（赤なし）
      POTM: { rounds: 40, jackpotEvery: 5, redSaveGem: 5, extraGem: 5, prizeCoin: [60, 35], prizeGemEvery: 4, prizeCardEvery: 7 },
      // ---- 毎週のイベント：週のゴールの数で ごほうび
      EVENT: { goalCapPerMatch: 10, tiers: [20, 60, 120], rewards: [{ chest: 'small' }, { chest: 'mid', gem: 10, emer: 3 }, { chest: 'big', gem: 20, emer: 6 }] },
      // ---- みどり石のおみせ（みどり石・ぽんコインだけで買える。お金で買うものは ない）。みどり石は ログイン・ミッション・キャリア・MVP・イベントでもらえる
      SHOP: {
        cosEmer: [6, 8, 10, 12, 14],           // コスチューム1つ（セットごと。えらべる）
        items: [
          { id: 'drink', ja: 'げんきドリンク', en: 'Pep Drink', ic: '🥤', d: { ja: 'ぜんいんの げんきが まんたん', en: 'Refills pep for every character' }, emer: 3 },
          { id: 'tix3', ja: 'しあい券 3まい', en: '3 Match Tickets', ic: '🎫', d: { ja: 'キャリアの しあい券 +3', en: '+3 career tickets' }, emer: 4 },
          { id: 'smallpack', ja: 'ちいさなパック', en: 'Small Pack', ic: '🎁', d: { ja: 'すぐひらける', en: 'Opens at once' }, coin: 600 },
          { id: 'bigpack', ja: 'おおきなパック', en: 'Big Pack', ic: '🎁', d: { ja: 'すぐひらける', en: 'Opens at once' }, emer: 12 },
          { id: 'coins', ja: 'ぽんコインの ふくろ', en: 'Coin Bag', ic: '👛', d: { ja: 'ぽんコイン 4000', en: '4,000 Pon Coins' }, emer: 5, coinGet: 4000 },
        ],
      },
    },
    CPU_NAMES: ['ミニ', 'ポコ', 'ロコ', 'シュート', 'ウィング', 'エース', 'キャプテン', 'マスター', 'レジェンド', 'キング'],
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = CFG; else root.HeadkickConfig = CFG;
})(typeof window !== 'undefined' ? window : globalThis);
