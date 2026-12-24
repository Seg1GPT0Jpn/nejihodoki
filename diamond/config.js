// ダイヤモンドデイズ：ぜんぶの「数字」をここに集めた設定ファイル（調整はここだけ）。engine.js / ai.js / season.js / art.js はここの数字を読む。
// 長さは「メートル」、時間は「秒」か「フレーム（1/60秒）」。node でもブラウザでも動く。
// 元になったゲームの数字は わからないので、ぜんぶ手ざわりで決めた（docs/research/baseball-mechanics.md、docs/research/diamond-tuning.md）。
(function (root) {
  'use strict';
  const CFG = {
    NETV: 1,
    // ---- 打球・ホームベースまわり
    C: {
      LAG: 6,                        // スイングを押してから ボールをたたくまでのフレーム
      ZH: 1.0,                       // ストライクゾーンのはんぶん（x,y とも -1〜1）
      G: 9.8, DRAG: 0.0042, REST: 0.40, FRIC: 0.78, ROLL: 4.2, LIFT: 0.55,   // 重力・空気ていこう・バウンド・ころがり
      SUB: 4,                        // 弾道の細分化（1フレームを何回に分けて計算するか）
      FENCE_MIN: 98, FENCE_MAX: 122, FENCE_H: 4, DEG_FOUL: 45,
      BASES: [[0, 0], [19.4, 19.4], [0, 38.8], [-19.4, 19.4], [0, 0]],
      MAX_PITCH_FRAMES: 200,
    },
    // ---- 打撃の判定（フレーム／ゾーン単位）
    BAT: {
      WIN_CONTACT: 6.4, WIN_POWER: 4.6, WIN_CON: 0.03,    // タイミングの はんい（±フレーム）＝ 基本 + ミート×係数
      R_CONTACT: 0.86, R_POWER: 0.66, R_CON: 0.004,       // カーソルの当たる半径（ゾーン単位）
      PC0: 0.34, PCQ: 0.72, PC_CON: 0.004, PC_STUFF: 0.4, PC_OUT: 0.35,   // ミートできる確率
      BUNT_WIN: 6.2, BUNT_R: 1.5,
    },
    // 打撃の てだすけ（打つ人だけ）：0 むずかしい（てだすけなし）/ 1 ふつう / 2 やさしい。CPU どうしは いつも 0
    // slow＝球が とどくまでの 時間の倍率、win＝タイミングの はんいの倍率、r＝カーソルの倍率、lag＝押してから 当たるまで、
    // lock＝ロックオン（カーソルが 着弾点に 自分で よっていく 強さ・毎フレーム）、mark＝着弾点が 見えはじめる ところ（0〜1）、sure＝合っていれば かならず 当たる
    ASSIST: [
      { slow: 1, win: 1, r: 1, lag: 6, lock: 0, mark: 0.5, sure: 0, floor: 0 },
      { slow: 1.25, win: 1.3, r: 1.2, lag: 4, lock: 0.045, mark: 0.2, sure: 1, floor: 0.1 },
      { slow: 1.5, win: 1.6, r: 1.45, lag: 3, lock: 0.14, mark: 0.06, sure: 1, floor: 0.2 },
    ],
    // カーソルの大きさ（せってい）：小・ふつう・大きい。当たり判定にも見た目にも かかる（打つ人だけ）
    CURSOR: { sizes: [0.8, 1.0, 1.25], def: 2 },
    // ---- 球種（dv＝球速の差 km/h、mx/my＝1レベルあたりの変化量）
    PITCH: {
      ff: { ja: 'ストレート', en: 'Fastball', dv: 0, mx: 0, my: 0, ab: 'ST' },
      sl: { ja: 'スライダー', en: 'Slider', dv: -13, mx: 0.15, my: -0.03, ab: 'SL' },
      cu: { ja: 'カーブ', en: 'Curve', dv: -30, mx: 0.09, my: -0.17, ab: 'CU' },
      ch: { ja: 'チェンジアップ', en: 'Changeup', dv: -19, mx: -0.07, my: -0.1, ab: 'CH' },
      fk: { ja: 'フォーク', en: 'Splitter', dv: -14, mx: 0, my: -0.21, ab: 'FK' },
      si: { ja: 'シンカー', en: 'Sinker', dv: -7, mx: -0.13, my: -0.06, ab: 'SI' },
      ct: { ja: 'カット', en: 'Cutter', dv: -5, mx: 0.07, my: -0.01, ab: 'CT' },
    },
    // ---- ピッチャー
    PITCHER: { SIG_BASE: 0.62, SIG_CTL: 0.0052, RING_BEST: 42, RING_LEN: 52, RING_TOL: 22, RING_MISS: [0.3, 0.55, 0.65], QUICK_SIG: 1.25, QUICK_STEAL: -0.13, STAMINA_BASE: 55, STAMINA_K: 0.85 },
    // ---- 守備・走塁
    FIELD: { VF0: 5.8, VF_K: 0.02, REACT0: 0.27, REACT_K: 0.0016, RA0: 1.05, RA_K: 0.008, RG0: 0.7, RG_K: 0.007, DIVE0: 0.3, DIVE_K: 0.004 },
    RUN: { FIRST0: 5.05, FIRST_K: 0.0125, SEG0: 3.65, SEG_K: 0.0085, ARM0: 31, ARM_K: 0.16 },
    // ---- 投げる先を自分でえらぶとき（ほかの塁へは この秒数ぶん ふべん）
    THROW: { PENALTY: 0.6, ASK_FRAMES: 150 },
    // ---- CPU レベル（1〜10）：t＝(レベル−1)/9 に かけて使う
    AI: { EYE0: 0.5, EYE_K: 0.4, TIMING0: 6.4, TIMING_K: 5.2, CHASE0: 0.1, CHASE_K: 0.08, CHASE2_0: 0.3, CHASE2_K: 0.2, Q0: 0.3, Q_K: 0.58, EDGE0: 0.95, EDGE_K: 0.4 },
    // ---- カード（ちからで あつめる。お金は つかわない：コインとチケットは あそんで ためる）
    CARDS: {
      PACK_SIZE: 5, PACK_COIN: 300, PACK_TICKET: 1,
      RATE: [0.6, 0.28, 0.1, 0.02],                         // N / R / SR / UR
      PITY_SR: 10, PITY_UR: 50,                             // 10パックに1回は SR いじょう、50パックに1回は UR
      HIT: [[36, 52], [50, 66], [64, 80], [78, 94]],        // 打者の能力のはば（レアリティ別）
      PIT_SPD: [[128, 139], [136, 146], [143, 154], [150, 163]], PIT_CTL: [[30, 50], [44, 62], [58, 78], [74, 94]], PIT_STA: [[30, 55], [45, 70], [60, 85], [75, 95]],
      ENH_MAX: 5, ENH_COST: 100, ENH_BONUS: 2, SELL: [20, 60, 200, 800],
      START_COINS: 600, START_TICKETS: 2,
    },
    // ---- ミッション・ログイン（あそんでもらえる。すべて ためるだけ）
    MISSION: { PER_DAY: 3 },
    LOGIN: { COINS: [100, 150, 200, 250, 300, 400, 700], TICKETS: [0, 0, 1, 0, 0, 1, 3] },
    GAME_COINS: { WIN: 60, LOSS: 25, DRAW: 40, HR: 10, SHUT: 20, LVL_K: 0.1, CAP: 400 },
    // ---- 育成
    CAREER: {
      TURNS: 12, SCHOOL_YEARS: 3, START_AGE: 15, RETIRE_AGE: 37, HOF_PTS: 150,
      GAIN: 1.5, COND_COST: 12, COND_REST: 30, COND_TEAM: 6, POT: [0.8, 1.3], EVENT_P: 0.34, INJ_P: 0.06, AGE_DECLINE_FROM: 30,
    },
    // ---- シーズン
    SEASON: { GAMES_PER_OPP: [2, 4, 6], GAMES_PER_OPP_12: [1, 2, 3], PLAYOFF: 3, SIM_LVL: 5, WIN_PT: 2,
      INJ_HIT: 0.012, INJ_PIT: 0.009, INJ_LEN: [1, 5], REST_STARTER: 3, REST_NP_STARTER: 60, REST_RELIEF: 1, REST_NP_RELIEF: 22 },   // ケガ・つかれ：1試合ごとの率、ケガの長さ（ラウンド）、ピッチャーの休み
  };
  root.DiamondConfig = CFG;
  if (typeof module !== 'undefined' && module.exports) module.exports = CFG;
})(typeof window !== 'undefined' ? window : globalThis);
