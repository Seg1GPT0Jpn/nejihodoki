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
      MAX_PITCH_FRAMES: 120,
    },
    // ---- 打撃の判定（フレーム／ゾーン単位）
    BAT: {
      WIN_CONTACT: 6.4, WIN_POWER: 4.6, WIN_CON: 0.03,    // タイミングの はんい（±フレーム）＝ 基本 + ミート×係数
      R_CONTACT: 0.86, R_POWER: 0.66, R_CON: 0.004,       // カーソルの当たる半径（ゾーン単位）
      PC0: 0.34, PCQ: 0.72, PC_CON: 0.004, PC_STUFF: 0.4, PC_OUT: 0.35,   // ミートできる確率
      BUNT_WIN: 6.2, BUNT_R: 1.5,
    },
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
    PITCHER: { SIG_BASE: 0.62, SIG_CTL: 0.0052, RING_BEST: 42, RING_LEN: 52, RING_TOL: 22, QUICK_SIG: 1.25, QUICK_STEAL: -0.13, STAMINA_BASE: 55, STAMINA_K: 0.85 },
    // ---- 守備・走塁
    FIELD: { VF0: 5.8, VF_K: 0.02, REACT0: 0.27, REACT_K: 0.0016, RA0: 1.05, RA_K: 0.008, RG0: 0.7, RG_K: 0.007, DIVE0: 0.3, DIVE_K: 0.004 },
    RUN: { FIRST0: 5.05, FIRST_K: 0.0125, SEG0: 3.65, SEG_K: 0.0085, ARM0: 31, ARM_K: 0.16 },
    // ---- 投げる先を自分でえらぶとき（ほかの塁へは この秒数ぶん ふべん）
    THROW: { PENALTY: 0.6, ASK_FRAMES: 150 },
    // ---- CPU レベル（1〜10）：t＝(レベル−1)/9 に かけて使う
    AI: { EYE0: 0.5, EYE_K: 0.4, TIMING0: 6.4, TIMING_K: 5.2, CHASE0: 0.1, CHASE_K: 0.08, CHASE2_0: 0.3, CHASE2_K: 0.2, Q0: 0.3, Q_K: 0.58, EDGE0: 0.95, EDGE_K: 0.4 },
    // ---- シーズン
    SEASON: { GAMES_PER_OPP: [2, 4, 6], PLAYOFF: 3, SIM_LVL: 5, WIN_PT: 2 },
  };
  root.DiamondConfig = CFG;
  if (typeof module !== 'undefined' && module.exports) module.exports = CFG;
})(typeof window !== 'undefined' ? window : globalThis);
