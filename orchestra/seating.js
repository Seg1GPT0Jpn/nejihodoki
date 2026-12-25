// 指揮者ゲーム：座席表（単位 m。指揮台が 原点、x 右、z 奥、h ひな壇の 高さ）と 遠近の 計算。window.OrchSeating
// 弦：左から 第1・第2バイオリン、ビオラ、チェロ、右後ろに コントラバス（ストコフスキー・シフト）。2人で 1つの 譜面台（プルト）、指揮者を かこむ 扇。
// 木管：弦の 後ろに 2列（前 フルート・オーボエ、後ろ クラリネット・ファゴット）。金管：その 後ろ、左から ホルン 2列・トランペット・トロンボーン・チューバ。打楽器：いちばん 後ろか 左奥。ハープ：第1バイオリンの 後ろ。
(function (root) {
  'use strict';
  const RAD = Math.PI / 180;
  // プルト [半径, 角度（正面 0、左 −）]：前の 列から
  const DESKS = {
    vln1: [[2.35, -67], [3.7, -79], [3.7, -55], [5.0, -76], [5.0, -58], [6.3, -72], [6.3, -57]],
    vln2: [[2.35, -23], [3.7, -32], [3.7, -10.5], [5.0, -40], [5.0, -23], [6.3, -43]],
    vla: [[2.35, 23], [3.7, 10.5], [3.7, 32], [5.0, 23], [5.0, 40]],
    vc: [[2.35, 67], [3.7, 55], [3.7, 79], [5.0, 58], [5.0, 76]],
  };
  // ひとりずつ [x, z, 段]
  const SEATS = {
    cb: [[4.75, 4.45], [5.7, 3.45], [6.35, 2.3], [5.85, 5.4], [6.8, 4.4], [7.45, 3.25]],
    fl: [[-0.55, 6.0, 1], [-1.55, 6.0, 1], [-2.55, 6.0, 1]], ob: [[0.55, 6.0, 1], [1.55, 6.0, 1], [2.55, 6.0, 1]], cl: [[-0.55, 7.25, 2], [-1.55, 7.25, 2], [-2.55, 7.25, 2]], fg: [[0.55, 7.25, 2], [1.55, 7.25, 2], [2.55, 7.25, 2]],
    hn: [[-3.75, 7.25, 2], [-4.75, 7.25, 2], [-3.75, 8.6, 3], [-4.75, 8.6, 3], [-5.75, 7.25, 2], [-5.75, 8.6, 3]], tp: [[-0.9, 8.6, 3], [-1.9, 8.6, 3], [0.1, 8.6, 3]], tb: [[1.3, 8.6, 3], [2.35, 8.6, 3], [3.4, 8.6, 3]], tu: [[4.65, 8.6, 3]],
    timp: [[0.3, 10.2, 4]], perc: [[-3.1, 10.2, 4]], cym: [[-4.9, 10.2, 4]], sn: [[-1.75, 10.2, 4]], harp: [[-6.9, 4.7, 0]], gl: [[-6.6, 9.3, 0]], vib: [[-7.1, 7.9, 0]], mar: [[-7.6, 6.4, 0]],
  };
  const SMALL = { vln1: 8, vln2: 6, vla: 6, vc: 4, cb: 3 }, BIG = { vln1: 14, vln2: 12, vla: 10, vc: 8, cb: 6 };
  const RISE = [0, 0.18, 0.4, 0.68, 0.95], STEPS = [[5.35, 6.65, 3.3], [6.65, 7.95, 6.5], [7.95, 9.4, 6.5], [9.4, 11.3, 6.5]]; // 段 1..4：[前の ふち z, 後ろの ふち z, はば の 半分]
  // 吹奏楽：木管が 弦の 場所に 扇で すわる
  const arc = (r, a0, a1, n, d) => [...Array(n)].map((_, i) => { const a = (n > 1 ? a0 + (a1 - a0) * i / (n - 1) : (a0 + a1) / 2) * RAD; return [Math.sin(a) * r, Math.cos(a) * r, d || 0]; });
  const BAND = { fl: arc(2.6, -72, -28, 3), ob: arc(2.6, -8, 12, 2), cl: arc(3.9, -70, 6, 8), fg: arc(3.9, 24, 70, 4), hn: arc(5.2, 30, 58, 4), tp: [[-2.6, 7.25, 2], [-1.6, 7.25, 2], [-0.6, 7.25, 2]], tb: [[1.0, 7.25, 2], [2.05, 7.25, 2], [3.1, 7.25, 2]], tu: [[4.6, 7.25, 2]] };
  const NARROW = 0.75;
  // → [{ x, z, h, desk 相手と 分ける 譜面台の 位置 or null }]。band=吹奏楽、big=広い 画面
  function seats(id, n0, big, band, narrow) { // narrow=たてに 長い 画面：はしの 楽器を 内がわへ、弦と 木管の あいだを つめる
    const out = [], n = (big ? BIG : SMALL)[id] || n0, put = (x, z, d) => out.push({ x, z, h: RISE[d || 0], step: d || 0, stand: null });
    if (band && BAND[id]) BAND[id].slice(0, n).forEach(q => { put(q[0], q[1], q[2]); });
    else if (DESKS[id]) DESKS[id].slice(0, Math.ceil(n / 2)).forEach(q => { const a = q[1] * RAD, X = Math.sin(a) * q[0], Z = Math.cos(a) * q[0], tx = Math.cos(a) * 0.4, tz = -Math.sin(a) * 0.4; put(X - tx, Z - tz, 0); put(X + tx, Z + tz, 0); out[out.length - 1].stand = [X - Math.sin(a) * 0.72, Z - Math.cos(a) * 0.72]; });
    else { const q = SEATS[id] || [[0, 6, 0]]; for (let i = 0; i < n; i++) { const p = q[Math.min(i, q.length - 1)], k = Math.max(0, i - q.length + 1); put(p[0] + k * 1.0, p[1], p[2]); } }
    const own = !DESKS[id] || (band && BAND[id]); if (own && !/^(cb|timp|perc|cym|sn|harp|gl|vib|mar)$/.test(id)) out.forEach(s => { const r = Math.hypot(s.x, s.z); s.stand = s.step ? [s.x, s.z - 0.6] : [s.x * (1 - 0.65 / r), s.z * (1 - 0.65 / r)]; });
    if (narrow) out.forEach(s => { const m = id === 'cb' || id === 'harp' ? 0.74 : /^(gl|vib|mar)$/.test(id) ? 0.66 : 1; [s, s.stand].forEach(q => { if (!q) return; if (q === s) { s.x *= m; if (s.step) s.z -= NARROW; } else { q[0] *= m; if (s.step) q[1] -= NARROW; } }); });
    return out.slice(0, n);
  }
  // 客席の いちばん 前の 少し 上から 見る。たてに 長い 画面では もっと 上から
  const EYE = 9; // 指揮台の うしろ m
  function camera(W, H) {
    const f = Math.min(H * 1.95, W * 1.7), sq = Math.max(0.55, Math.min(1.22, 0.735 * W / f)), a = f / (EYE + 1.6), b = f / (EYE + 11.3), top = H * 0.3, bot = H * (W < H ? 0.8 : 0.85), h = (bot - top - b * RISE[4]) / (a - b), hy = bot - a * h;
    const p = (x, z, y) => { const s = f / (z + EYE); return [W / 2 + x * s * sq, hy + s * (h - (y || 0)), s]; }; return { f, sq, h, hy, p, head: 0.235 };
  }
  root.OrchSeating = { seats, camera, STEPS, RISE, DESKS, SEATS, BAND, BIG, SMALL, EYE, NARROW };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.OrchSeating;
})(typeof window !== 'undefined' ? window : globalThis);
