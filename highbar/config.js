// あけぞらバー：ぜんぶの「数字」をここに集めた設定ファイル（調整はここだけ）。engine.js / meta.js / art.js はここの数字を読む。
// 長さは「メートル」、角度は「ラジアン」、時間は「秒」か「フレーム（1/60秒）」。node でもブラウザでも動く。
// 元になったゲームの数字はわからないので、ぜんぶ手ざわりで決めた（仮説。docs/research/highbar-mechanics.md、docs/highbar-tuning.md）。
(function (root) {
  'use strict';
  const PI = Math.PI;
  const CFG = {
    NETV: 1,
    DT: 1 / 60,            // 物理の刻み（固定 60Hz。画面の更新とは別。画面は前後2つの状態のあいだを補間して描く）
    SUB: 4,                // ぶら下がり中の積分の細かさ（1刻みを4つに割る）
    // ---- 世界
    WORLD: { g: 11.5, barY: 3.0, groundY: 0, barR: 0.04 },
    // ---- からだ（2リンク：うで＋どうたい／あし。握りの点から こしまでが Lu、こしから つま先までが Ll）
    BODY: { M: 60, Lu: 1.25, Ll: 0.9, f1: 0.62, d1: 0.8, d2: 0.42 },
    // ---- ぶら下がり（二重ふりこ）
    HANG: {
      phiRest: -0.05,      // のばしているときの腰の角度（マイナス＝そる）
      phiMax: 1.6,         // 「曲げる」の とどく角度（くの字）
      phiMin: -0.4,
      rate: 10,            // 腰の動くはやさの上限（rad/s）
      accel: 140,          // 腰の動きだしの強さ（rad/s^2）
      kp: 20,              // 目標へ近づく強さ
      damp: 0.006,         // 握りのまさつ（1秒あたりの角運動量の減り）
      gripG: 9.2,          // 握りの限界（からだの重さの何倍まで耐えるか。こえると手がはなれる）
      gripSoft: 7.0,       // これをこえると警告
      pull: 0.38,          // 「曲げる」のとき、うでを縮めて からだを引き上げる長さ（m）
      pullRate: 5, pullAccel: 90, pullKp: 14,
    },
    // ---- ふりのヒント（ふりこの位相 ph = atan2(角速度/w0, 角度)。start から len の間「曲げる」と、その向きに勢いがつく）
    HINT: { w0: 3.0, '1': { start: 1.1, len: 1.5 }, '-1': { start: 1.1, len: 4.3 }, startTh: 0.4 },
    // ---- 空中
    AIR: {
      phiTuck: 2.2,        // 「かかえこみ」の腰の角度（ひざを胸へ）
      phiExt: -0.02,
      rate: 13, accel: 220, kp: 24,
      twistAccel: 34,      // ひねりをかけたときの角加速度（rad/s^2）
      twistMax: 12.5,      // ひねりのはやさの上限（rad/s）
      twistBrake: 60,      // ひねりをやめたときのブレーキ
      twistPhiMax: 0.7,    // これより曲げていると ひねれない
      twistSnap: 0.75,     // ひねりが とまりそうなとき、いちばん近い半ひねりへ そろえる範囲（rad）
      drag: 0.0,           // 空気ていこう
    },
    // ---- つかむ・離す・着地の判定
    CATCH: {
      radius: 0.8,         // 手が鉄棒から これ以内ならつかめる
      angle: 1.5,          // つかんだときの上半身の角度（まっすぐ下から）の許容
      speedMax: 11.5,      // 手の速さの上限（これよりはやいと すべる）
      grabBuffer: 9,       // つかむボタンを 早めに押してもよいフレーム
      lateFrames: 5,       // 通りすぎたあとに押しても まにあうフレーム（時間を少しもどす）
      grace: 10,           // はなしたあと、ぶつかり判定をしないフレーム
      hitR: 0.17,          // 体が鉄棒に ぶつかる距離
      loss: 0.0,           // つかんだときに失う勢い（0〜1）
    },
    LAND: {
      perfect: 0.2, good: 0.4, ok: 0.65, sit: 1.05,  // 立ったときの体のかたむき（rad）：ぴたり／一歩／大きく一歩／しりもち
      omegaOk: 7.0, vxOk: 3.0,                       // 回転・よこの速さ。こえると1つ悪くなる
      twistTol: 0.5,                                 // ひねりの そろい（rad）
    },
    ROT_ROUND: 0.35,       // 回転数の数えかた：floor(回転 + これ)
    // ---- 入力のやさしさ
    INPUT: { holdMin: 0 },
    // ---- 得点（1000倍して点数にする）
    SCORE: {
      mult: 1000, cap: 99999, eStart: 10,
      repeat: 0.5,           // おなじ技の2回目からの倍率
      maxElems: 9, maxGiants: 3,
      chainFrames: 240,      // つかんでから つぎの離すまで（この中なら つなぎ）
      chainBonus: 0.3, chainGiant: 0.4, // つなぎのボーナス（D点）
      declared: 1.15, undeclared: 0.7,  // ルーティンの申告
      landStick: 0.0, landStep: 0.2, landBig: 0.6, landSit: 2.0, landFall: 5.0,
      landBonus: { stick: 0.6, step: 0.3, big: 0.1, sit: 0, fall: 0 },
      noDismount: 2.0,       // ちゃんと降りなかった（落ちた）ときの E 減点（着地の減点とは別）
      heightBonus: 0.4,      // 高く飛んだときの E 加点の上限
      swingMin: 1.4,         // これ未満のふれはばで離すと「ふれはば不足」
    },
    // ---- ステージ（制限時間つきのモード）
    MODE: { challengeFrames: 60 * 80, routineFrames: 60 * 100 },
  };

  // ---------------------------------------------------------------- 技のデータ
  // kind: 'grip'（ぶら下がり中に数える）| 'catch'（はなす→宙返り→つかみなおす）| 'dismount'（はなす→着地）
  // dir: +1＝うしろ回り（足がまえへ上がる回転）、-1＝まえ回り。rot: 回転数、shape: 'tuck'|'pike'|'lay'、tw: 半ひねりの数
  // diff: 難度点（D）。lv: かいほうレベル。tip: コツ。
  const SHAPE = { tuck: { ja: 'かかえこみ', en: 'Tuck', mul: 1.0 }, pike: { ja: 'くの字', en: 'Pike', mul: 1.25 }, lay: { ja: 'のばし', en: 'Layout', mul: 1.6 } };
  const DIR = { 1: { ja: 'うしろ', en: 'Back' }, '-1': { ja: 'まえ', en: 'Front' } };
  const TRICKS = [];
  function add(t) { t.i = TRICKS.length; TRICKS.push(t); return t; }
  add({ id: 'kip', kind: 'grip', ja: 'けあがり', en: 'Kip-up', diff: 0.5, lv: 1, tip: { ja: '小さくふれて、まえに出るとき曲げて、いきおいよくのばす', en: 'From a small swing, pike as you go forward, then snap straight' } });
  add({ id: 'giantB', kind: 'grip', ja: 'うしろ大車輪', en: 'Back giant swing', dir: 1, diff: 1.0, lv: 1, tip: { ja: 'リズムよく曲げてのばして、ふれはばを大きくしよう', en: 'Pump in rhythm to build a bigger swing' } });
  add({ id: 'giantF', kind: 'grip', ja: 'まえ大車輪', en: 'Front giant swing', dir: -1, diff: 1.4, lv: 3, tip: { ja: 'さかさまの向きに大きくふる', en: 'Swing around the other way' } });
  const REL = [
    // [id末, ja, en, dir, rot, shape, tw, diff, lv]
    ['hop', 'ホップ', 'Hop regrasp', 1, 0, 'lay', 0, 0.6, 1],
    ['b1t', 'うしろ宙返りキャッチ（かかえこみ）', 'Back flip catch (tuck)', 1, 1, 'tuck', 0, 1.6, 2],
    ['f1t', 'まえ宙返りキャッチ（かかえこみ）', 'Front flip catch (tuck)', -1, 1, 'tuck', 0, 2.0, 4],
    ['b1p', 'うしろ宙返りキャッチ（くの字）', 'Back flip catch (pike)', 1, 1, 'pike', 0, 2.0, 5],
    ['f1p', 'まえ宙返りキャッチ（くの字）', 'Front flip catch (pike)', -1, 1, 'pike', 0, 2.4, 7],
    ['b1l', 'うしろ宙返りキャッチ（のばし）', 'Back flip catch (layout)', 1, 1, 'lay', 0, 2.6, 8],
    ['b1t1', 'うしろ宙返りひねりキャッチ', 'Back flip full twist catch', 1, 1, 'lay', 2, 3.2, 10],
    ['b2t', 'うしろ2回宙返りキャッチ', 'Double back catch', 1, 2, 'tuck', 0, 3.6, 12],
    ['f2t', 'まえ2回宙返りキャッチ', 'Double front catch', -1, 2, 'tuck', 0, 4.2, 14],
  ];
  for (const r of REL) add({ id: 'c_' + r[0], kind: 'catch', ja: r[1], en: r[2], dir: r[3], rot: r[4], shape: r[5], tw: r[6], diff: r[7], lv: r[8], tip: { ja: 'はなす位置と、かかえるタイミングがカギ', en: 'Release position and tuck timing are the key' } });
  // バーごえ：鉄棒の 真上近くで はなし、足を開いて とびこえ、むこうがわで つかむ
  add({ id: 'c_over', kind: 'catch', ja: 'うしろバーごえ', en: 'Back over-the-bar', dir: 1, rot: 0, shape: 'lay', tw: 0, over: 1, diff: 2.8, lv: 6, tip: { ja: 'さか立ちの すこし手前で はなすと、鉄棒の上を とびこえる', en: 'Let go just before the handstand and sail over the bar' } });
  add({ id: 'c_overf', kind: 'catch', ja: 'まえバーごえ', en: 'Front over-the-bar', dir: -1, rot: 0, shape: 'lay', tw: 0, over: 1, diff: 3.2, lv: 9, tip: { ja: 'まえ大車輪から、さか立ちの手前で はなす', en: 'From a front giant, let go just before the handstand' } });
  const DIS = [
    ['b1t', 'うしろ宙返りおり（かかえこみ）', 'Back flip dismount (tuck)', 1, 1, 'tuck', 0, 1.0, 1],
    ['f1t', 'まえ宙返りおり（かかえこみ）', 'Front flip dismount (tuck)', -1, 1, 'tuck', 0, 1.4, 3],
    ['b1l', 'うしろ宙返りおり（のばし）', 'Back flip dismount (layout)', 1, 1, 'lay', 0, 2.0, 5],
    ['b2t', 'うしろ2回宙返りおり（かかえこみ）', 'Double back dismount (tuck)', 1, 2, 'tuck', 0, 2.4, 6],
    ['b1t1', 'うしろ宙返りひねりおり', 'Back flip twist dismount', 1, 1, 'lay', 2, 2.2, 7],
    ['b2p', 'うしろ2回宙返りおり（くの字）', 'Double back dismount (pike)', 1, 2, 'pike', 0, 3.0, 9],
    ['b2t1', 'うしろ2回宙返りひねりおり', 'Double back twist dismount', 1, 2, 'tuck', 2, 3.8, 11],
    ['f2t', 'まえ2回宙返りおり', 'Double front dismount', -1, 2, 'tuck', 0, 3.6, 13],
    ['b3t', 'うしろ3回宙返りおり', 'Triple back dismount', 1, 3, 'tuck', 0, 5.0, 15],
  ];
  for (const r of DIS) add({ id: 'd_' + r[0], kind: 'dismount', ja: r[1], en: r[2], dir: r[3], rot: r[4], shape: r[5], tw: r[6], diff: r[7], lv: r[8], tip: { ja: '着地の前にのばして、立つ向きをそろえる', en: 'Extend before landing and square up' } });
  // 「そのほか」：どれにも当てはまらない はなして つかんだ／降りたとき
  const OTHER = { catch: { id: 'c_other', ja: 'とびなおし', en: 'Release regrasp', diff: 0.3 }, dismount: { id: 'd_other', ja: 'とびおり', en: 'Jump-off', diff: 0.3 } };

  // れんしゅう・おてほんで使う「ふりの いきおい」（いちばん下を通るときの角速度 rad/s）。tools の探索（zone）で、はなせる幅が いちばん広かった値
  const SPEED = { kip: 2.5, giantB: 6.4, giantF: 6.4, c_hop: 6.0, c_over: 6.5, c_overf: 6.5, c_b1t: 6.25, c_f1t: 6.25, c_b1p: 6.25, c_f1p: 6.25, c_b1l: 6.5, c_b1t1: 6.5, c_b2t: 7.0, c_f2t: 7.0,
    d_b1t: 5.25, d_f1t: 6.5, d_b1l: 5.75, d_b2t: 6.5, d_b1t1: 5.75, d_b2p: 7.5, d_b2t1: 8.5, d_f2t: 6.75, d_b3t: 7.75 };
  for (const t of TRICKS) { t.speed = SPEED[t.id] || 6.4; t.pow = [Math.max(2, t.speed - 0.5), t.speed + 0.5]; }
  CFG.SHAPE = SHAPE; CFG.DIR = DIR; CFG.TRICKS = TRICKS; CFG.OTHER = OTHER;
  CFG.trick = id => TRICKS.find(t => t.id === id) || null;

  // ---------------------------------------------------------------- レベル（かいほう）
  // xp から レベルを決める。1技ごとに lv があり、lv 以上で使える。
  CFG.LEVELS = { xpPer: [0, 40, 110, 200, 320, 470, 650, 860, 1100, 1380, 1700, 2060, 2460, 2900, 3400, 4000] };
  CFG.levelFor = xp => { let l = 1; for (let i = 1; i < CFG.LEVELS.xpPer.length; i++) if (xp >= CFG.LEVELS.xpPer[i]) l = i + 1; return l; };

  // ---------------------------------------------------------------- 入力（ホールド）の読みかた
  CFG.KEYS = { hold: ['Space', 'KeyZ', 'KeyJ'], tap: ['KeyX', 'KeyK', 'Enter', 'ShiftLeft', 'ShiftRight'], twL: ['ArrowLeft', 'KeyA'], twR: ['ArrowRight', 'KeyD'] };

  root.HighbarConfig = CFG;
  if (typeof module !== 'undefined' && module.exports) module.exports = CFG;
})(typeof window !== 'undefined' ? window : globalThis);
