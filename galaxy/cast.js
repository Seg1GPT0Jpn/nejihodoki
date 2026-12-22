// ぐるぐる星わたり：ものがたりの 役者（ぜんぶオリジナル）と、うごく からだ（ほねぐみ）、場面の小道具。window.GalaxyCast
// ルール（engine.js）とは別の世界。ここにあるものは 見た目だけで、当たり判定も 記録（proofs）も 変えない。
//   KINDS[名前] = { h 高さ, piv 関節の位置, g:{ body, head, arm(b,s), foot(b,s), top } かたちを作る関数, eye 顔の位置 }
//   actor = { k, p 足もとの位置（世界）, up, fw, s 大きさ, anim, at 動きを始めた時刻, eye 表情, talk, flame, tint }
//   draw(objs, fx, a, t) が、1人ぶんの もの（GL の objs）と 光（fx.glow）を 足す。node でも読める（build だけ GL がいる）。
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, D = Math.PI / 180;
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const c = { cream: hex('#fff1c9'), cream2: hex('#ffe3a0'), ink: hex('#1d1a33'), pink: hex('#ff9ab5'), orange: hex('#ff8c3a'), scarf: hex('#ff5f7a'), gold: hex('#ffd24a'), gold2: hex('#fff0a0'), white: [1, 1, 1], wood: hex('#c98a4b'), wood2: hex('#8f5a2c'), brass: hex('#c79a45'), brass2: hex('#8a6426'), coat: hex('#1f5560'), coat2: hex('#2f7a80'), must: hex('#e0a52e'), red: hex('#e5484f'), leaf: hex('#58b85c'), leaf2: hex('#8fdc78'), stone: hex('#a9adc4'), stone2: hex('#7c819e'), sky: hex('#8fd0ff'), paper: hex('#fbf3dc') };

  // ---------- 行列（列優先 4x4） ----------
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o; };
  const T = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const S = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const RX = a => { const k = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, k, s, 0, 0, -s, k, 0, 0, 0, 0, 1]); };
  const RY = a => { const k = Math.cos(a), s = Math.sin(a); return new Float32Array([k, 0, -s, 0, 0, 1, 0, 0, s, 0, k, 0, 0, 0, 0, 1]); };
  const RZ = a => { const k = Math.cos(a), s = Math.sin(a); return new Float32Array([k, s, 0, 0, -s, k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // 足もとの位置・前・上・大きさ → 行列（前は +z）
  function frame(p, fw, up, s) { let r = crs(up, fw); if (Math.hypot(r[0], r[1], r[2]) < 1e-4) r = crs(up, Math.abs(up[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]); r = nrm(r); const f = nrm(crs(r, up)); return new Float32Array([r[0] * s, r[1] * s, r[2] * s, 0, up[0] * s, up[1] * s, up[2] * s, 0, f[0] * s, f[1] * s, f[2] * s, 0, p[0], p[1], p[2], 1]); }
  const at = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];

  // ---------- 役者のかたち ----------
  const arm = (col, hand, L) => (b, s) => { L = L || 0.34; b.ell(s * 0.03, -L * 0.45, 0, 0.075, L * 0.55, 0.075, col, 4, 8); b.ell(s * 0.04, -L, 0.02, 0.1, 0.1, 0.1, hand || col, 4, 8); };
  const foot = (col, r) => (b, s) => b.ell(0, 0.02, 0.05, (r || 1) * 0.13, (r || 1) * 0.08, (r || 1) * 0.18, col, 3, 8);
  const KINDS = {
    // ピップ（主人公）：ゲームの中の姿と同じ色と形を、手・足・アンテナに分けたもの
    pip: { h: 1.0, piv: { head: [0, 0.53, 0], armL: [-0.44, 0.52, 0.02], armR: [0.44, 0.52, 0.02], footL: [-0.17, 0.07, 0.04], footR: [0.17, 0.07, 0.04], top: [0, 0.34, 0] }, eye: { at: [0, 0, 0], s: 1 }, voice: 620,
      g: { head(b) { b.ell(0, -0.02, 0, 0.44, 0.46, 0.41, c.cream, 9, 16); b.ell(0, -0.12, 0.1, 0.3, 0.32, 0.3, c.cream2, 5, 10); b.ell(-0.27, 0, 0.31, 0.07, 0.045, 0.04, c.pink, 3, 6); b.ell(0.27, 0, 0.31, 0.07, 0.045, 0.04, c.pink, 3, 6); b.ell(0, -0.2, 0, 0.45, 0.08, 0.42, c.scarf, 4, 14); b.ell(0.1, -0.24, -0.4, 0.07, 0.07, 0.2, c.scarf, 3, 6); },
        top(b) { for (const x of [-1, 1]) { b.cone(x * 0.12, 0.04, -0.02, 0.025, 0.28, c.ink, 5, 0.015); b.ell(x * 0.13, 0.36, -0.02, 0.075, 0.075, 0.075, c.gold2, 4, 8); } },
        arm(b, s) { b.ell(s * 0.05, -0.1, 0, 0.1, 0.13, 0.1, c.cream2, 4, 8); }, foot(b) { b.ell(0, 0.01, 0.04, 0.15, 0.08, 0.2, c.orange, 4, 8); } } },
    // トモリ：あかりの頭をもつ、背の高い灯台守。火の大きさが 気持ちと 物語の進みぐあい
    tomori: { h: 2.0, piv: { head: [0, 1.34, 0], armL: [-0.3, 1.18, 0], armR: [0.3, 1.18, 0], footL: [-0.16, 0.06, 0], footR: [0.16, 0.06, 0] }, eye: { at: [0, 0.18, -0.02], s: 0.72 }, voice: 330, flame: [0, 0.3, 0],
      g: { body(b) { b.cone(0, 0.06, 0, 0.52, 1.18, c.coat, 14, 0.2); b.cone(0, 0.04, 0, 0.56, 0.12, c.coat2, 14, 0.53); b.ell(0, 1.24, 0, 0.3, 0.13, 0.28, c.must, 5, 12); b.ell(-0.16, 1.02, 0.22, 0.08, 0.26, 0.06, c.must, 4, 8); for (let i = 0; i < 3; i++) b.ell(0, 0.95 - i * 0.24, 0.27 + i * 0.075, 0.04, 0.04, 0.03, c.brass, 3, 6); },
        head(b) { b.cone(0, -0.06, 0, 0.3, 0.09, c.brass2, 12, 0.27); b.cone(0, 0.46, 0, 0.36, 0.05, c.brass, 12, 0.36); b.cone(0, 0.5, 0, 0.34, 0.24, c.brass2, 12, 0.07); b.ell(0, 0.79, 0, 0.07, 0.07, 0.07, c.brass, 4, 8); b.ring(0, 0.9, 0, 0.08, 0.02, c.brass, 12, 5); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * TAU / 4; b.box(Math.sin(a) * 0.29, 0.22, Math.cos(a) * 0.29, 0.035, 0.5, 0.035, c.brass); } },
        glass(b) { b.ell(0, 0.22, 0, 0.28, 0.27, 0.28, [1, 0.94, 0.78], 8, 14); }, arm: arm(c.coat2, c.cream, 0.5), foot: foot(c.wood2) } },
    // ポンポ：ちいさな気球の子。ほしみ台の 案内役。いつも ふわふわ
    ponpo: { h: 1.25, float: 0.55, piv: { head: [0, 0.78, 0], armL: [-0.24, 0.2, 0], armR: [0.24, 0.2, 0], footL: [-0.1, 0, 0], footR: [0.1, 0, 0] }, eye: { at: [0, 0.02, 0.04], s: 1.05 }, voice: 820,
      g: { head(b) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = (i + 0.5) / 8 * TAU; b.ell(Math.sin(q) * 0.1, 0, Math.cos(q) * 0.1, 0.4, 0.5, 0.4, i % 2 ? hex('#ff8f6b') : hex('#fff4de'), 6, 10); if (a > 99) break; } b.cone(0, -0.56, 0, 0.12, 0.14, c.wood, 8, 0.2); b.ell(-0.3, -0.08, 0.38, 0.07, 0.045, 0.04, c.pink, 3, 6); b.ell(0.3, -0.08, 0.38, 0.07, 0.045, 0.04, c.pink, 3, 6); },
        body(b) { b.box(0, 0.12, 0, 0.36, 0.26, 0.36, c.wood); b.box(0, 0.24, 0, 0.42, 0.06, 0.42, c.wood2); for (const x of [-1, 1]) for (const z of [-1, 1]) b.cone(x * 0.16, 0.24, z * 0.16, 0.012, 0.32, c.wood2, 4, 0.012); },
        arm(b, s) { b.ell(s * 0.06, -0.04, 0, 0.08, 0.06, 0.06, c.cream2, 4, 8); } } },
    // ヨム：まるい めがねの 本の虫。書庫の番人
    yomu: { h: 1.15, piv: { head: [0, 0.72, 0.1], armL: [-0.24, 0.5, 0.12], armR: [0.24, 0.5, 0.12] }, eye: { at: [0, 0.06, -0.06], s: 0.9 }, voice: 480,
      g: { body(b) { b.ell(0, 0.42, 0.04, 0.27, 0.27, 0.26, hex('#9bd07a'), 6, 12); b.ell(0, 0.22, -0.2, 0.28, 0.22, 0.28, hex('#83bd66'), 6, 12); b.ell(0, 0.2, -0.56, 0.24, 0.19, 0.25, hex('#9bd07a'), 6, 12); b.ell(0, 0.17, -0.88, 0.18, 0.15, 0.2, hex('#83bd66'), 5, 10); b.ell(0, 0.55, 0.1, 0.2, 0.06, 0.2, hex('#7a4fb0'), 4, 10); },
        head(b) { b.ell(0, 0.04, 0, 0.36, 0.34, 0.33, hex('#b4e292'), 8, 14); for (const x of [-1, 1]) b.ring(x * 0.15, 0.13, 0.33, 0.12, 0.02, c.brass2, 14, 5); b.box(0, 0.13, 0.34, 0.07, 0.025, 0.025, c.brass2); b.box(0, 0.4, 0, 0.5, 0.045, 0.5, hex('#4a2f78')); b.cone(0, 0.3, 0, 0.2, 0.1, hex('#4a2f78'), 10, 0.18); b.box(0.24, 0.33, 0.1, 0.02, 0.16, 0.02, c.gold); },
        arm: arm(hex('#83bd66'), hex('#b4e292'), 0.2) } },
    // カタツ：歯車の からを せおった かたつむりの 道具屋
    katatsu: { h: 1.15, piv: { head: [0, 0.55, 0.42], armL: [-0.24, 0.42, 0.34], armR: [0.24, 0.42, 0.34] }, eye: { at: [0, 0.14, -0.06], s: 0.78 }, voice: 230,
      g: { body(b) { b.ell(0, 0.16, 0.05, 0.3, 0.17, 0.72, hex('#e3b98a'), 5, 12); b.ell(0, 0.36, 0.38, 0.2, 0.26, 0.2, hex('#e3b98a'), 5, 10); b.ell(0, 0.62, -0.2, 0.26, 0.46, 0.48, c.brass, 7, 14); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(0, 0.62 + Math.sin(a) * 0.5, -0.2 + Math.cos(a) * 0.52, 0.2, 0.13, 0.13, c.brass2); } for (const s of [-1, 1]) { b.ell(s * 0.25, 0.62, -0.2, 0.05, 0.2, 0.2, c.gold2, 4, 10); b.ell(s * 0.29, 0.62, -0.2, 0.03, 0.08, 0.08, c.brass2, 3, 8); } },
        head(b) { b.ell(0, 0.12, 0, 0.29, 0.27, 0.27, hex('#f0cca0'), 7, 12); for (const x of [-1, 1]) { b.cone(x * 0.14, 0.32, 0, 0.03, 0.2, hex('#e3b98a'), 5, 0.025); b.ell(x * 0.14, 0.55, 0, 0.06, 0.06, 0.06, c.sky, 4, 8); } b.ell(0, 0.02, 0.24, 0.17, 0.06, 0.07, c.white, 4, 8); b.box(0, 0.31, 0.1, 0.44, 0.07, 0.36, hex('#6a4a30')); },
        arm: arm(hex('#e3b98a'), hex('#f0cca0'), 0.2) } },
    // ヒカ：星のたね。あたまに ふたば。ちいさくて あたたかい
    hika: { h: 0.72, piv: { head: [0, 0.32, 0], armL: [-0.25, 0.28, 0.04], armR: [0.25, 0.28, 0.04], footL: [-0.1, 0.03, 0.02], footR: [0.1, 0.03, 0.02], top: [0, 0.3, 0] }, eye: { at: [0, -0.02, -0.02], s: 0.72 }, voice: 980, glow: [1, 0.82, 0.4], glowS: 3.2,
      g: { head(b) { b.ell(0, 0, 0, 0.28, 0.3, 0.27, [1.25, 0.98, 0.45], 7, 12); b.cone(0, 0.2, 0, 0.17, 0.2, [1.2, 0.9, 0.4], 8, 0.02); b.ell(-0.18, -0.06, 0.2, 0.05, 0.035, 0.03, c.pink, 3, 6); b.ell(0.18, -0.06, 0.2, 0.05, 0.035, 0.03, c.pink, 3, 6); }, top(b) { b.cone(0, 0.02, 0, 0.02, 0.14, c.leaf, 5, 0.018); for (const x of [-1, 1]) b.ell(x * 0.12, 0.2, 0, 0.13, 0.05, 0.07, x < 0 ? c.leaf : c.leaf2, 4, 8); },
        arm(b, s) { b.ell(s * 0.04, -0.03, 0, 0.06, 0.07, 0.06, [1.1, 0.85, 0.35], 3, 6); }, foot(b) { b.ell(0, 0, 0.02, 0.07, 0.045, 0.09, [1, 0.72, 0.3], 3, 6); } } },
    // ほしの おうさま：大きくなった たね。ふたばは かたい 金の かんむりに、体は つめたい むらさきに
    king: { h: 3.1, piv: { head: [0, 1.5, 0], armL: [-1.12, 1.35, 0.1], armR: [1.12, 1.35, 0.1], footL: [-0.5, 0.18, 0.1], footR: [0.5, 0.18, 0.1], top: [0, 1.1, 0] }, eye: { at: [0, 0.08, -0.08], s: 3.0 }, voice: 130, glow: [0.65, 0.45, 1], glowS: 9,
      g: { head(b) { b.ell(0, 0, 0, 1.16, 1.22, 1.08, hex('#6b4ba8'), 11, 18); b.ell(0, -0.2, 0.2, 0.86, 0.86, 0.86, hex('#8d6bd0'), 8, 14); b.cone(0, 0.85, 0, 0.72, 0.6, hex('#6b4ba8'), 14, 0.2); b.ell(0, -0.78, 0, 1.12, 0.26, 1.06, hex('#3a2668'), 5, 16); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = -0.5 + i * 0.11; b.ell(Math.cos(a) * 1.02, y, Math.sin(a) * 0.95, 0.07, 0.07, 0.07, [1.9, 1.6, 0.8], 3, 6); } },
        top(b) { b.ring(0, 0, 0, 0.01, 0.005, c.gold, 6, 3); b.cone(0, -0.12, 0, 0.74, 0.22, c.gold, 14, 0.76); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + Math.PI / 2, x = Math.cos(a) * 0.72, z = Math.sin(a) * 0.72; b.cone(x, 0.05, z, 0.2, 0.75, c.gold, 6, 0.0); b.ell(x, 0.2, z, 0.21, 0.24, 0.12, c.gold, 4, 8); b.ell(x * 1.13, 0.0, z * 1.13, 0.07, 0.07, 0.07, i % 2 ? [1, 0.5, 0.6] : [0.5, 0.9, 1], 3, 6); } },
        arm(b, s) { b.ell(s * 0.05, -0.12, 0, 0.3, 0.34, 0.3, hex('#5a3d96'), 5, 10); }, foot(b) { b.ell(0, 0, 0.12, 0.42, 0.24, 0.52, hex('#4a3180'), 4, 10); } } },
    // トーチじい（絵本）：四角い ランプの 頭の おじいさん
    torch: { h: 1.75, piv: { head: [0, 1.08, 0], armL: [-0.34, 0.94, 0], armR: [0.34, 0.94, 0], footL: [-0.16, 0.06, 0], footR: [0.16, 0.06, 0] }, eye: { at: [0, 0.16, 0.03], s: 0.72 }, voice: 170, flame: [0, 0.26, 0],
      g: { body(b) { b.cone(0, 0.06, 0, 0.5, 0.94, hex('#6d4a34'), 14, 0.3); b.ell(0, 0.98, 0, 0.36, 0.14, 0.32, c.red, 5, 12); b.ell(0, 0.5, 0.36, 0.2, 0.26, 0.12, hex('#8a6248'), 5, 10); }, head(b) { b.box(0, -0.03, 0, 0.6, 0.08, 0.6, c.brass2); b.box(0, 0.5, 0, 0.66, 0.08, 0.66, c.brass); b.cone(0, 0.54, 0, 0.4, 0.2, c.brass2, 4, 0.1); for (const x of [-1, 1]) { for (const z of [-1, 1]) b.box(x * 0.27, 0.23, z * 0.27, 0.05, 0.5, 0.05, c.brass); b.ell(x * 0.1, 0.06, 0.3, 0.13, 0.06, 0.06, c.white, 4, 8); } }, glass(b) { b.box(0, 0.23, 0, 0.5, 0.46, 0.5, [1, 0.9, 0.7]); }, arm: arm(hex('#6d4a34'), c.cream, 0.42), foot: foot(c.ink) } },
    // ちいさなトモリ（絵本）
    littomo: { h: 1.15, piv: { head: [0, 0.6, 0], armL: [-0.22, 0.54, 0], armR: [0.22, 0.54, 0], footL: [-0.12, 0.05, 0], footR: [0.12, 0.05, 0] }, eye: { at: [0, 0.16, -0.02], s: 0.72 }, voice: 520, flame: [0, 0.26, 0],
      g: { body(b) { b.cone(0, 0.06, 0, 0.36, 0.5, c.coat2, 12, 0.18); b.ell(0, 0.56, 0, 0.25, 0.1, 0.23, c.must, 5, 12); }, head(b) { b.cone(0, -0.05, 0, 0.28, 0.08, c.brass2, 12, 0.26); b.cone(0, 0.42, 0, 0.32, 0.05, c.brass, 12, 0.32); b.cone(0, 0.46, 0, 0.3, 0.18, c.brass2, 12, 0.06); b.ring(0, 0.7, 0, 0.06, 0.018, c.brass, 10, 5); for (let i = 0; i < 4; i++) { const a = (i + 0.5) * TAU / 4; b.box(Math.sin(a) * 0.27, 0.2, Math.cos(a) * 0.27, 0.03, 0.44, 0.03, c.brass); } }, glass(b) { b.ell(0, 0.2, 0, 0.26, 0.24, 0.26, [1, 0.94, 0.78], 8, 14); }, arm: arm(c.coat2, c.cream, 0.24), foot: foot(c.wood2, 0.8) } },
    // ---- 銀河の 住人 ----
    potta: { h: 1.55, piv: { head: [0, 1.12, 0], armL: [-0.34, 0.5, 0], armR: [0.34, 0.5, 0], footL: [-0.15, 0.04, 0], footR: [0.15, 0.04, 0] }, eye: { at: [0, -0.1, -0.24], s: 0.8 }, voice: 560, // うえきばちの ポッタ（花が しおれたり さいたり）
      g: { body(b) { b.cone(0, 0.06, 0, 0.26, 0.5, hex('#c9673f'), 12, 0.38); b.cone(0, 0.52, 0, 0.44, 0.13, hex('#e07f52'), 12, 0.44); b.ell(0, 0.64, 0, 0.36, 0.05, 0.36, hex('#5a3a28'), 3, 12); b.cone(0, 0.6, 0, 0.06, 0.45, c.leaf, 6, 0.045); for (const x of [-1, 1]) b.ell(x * 0.2, 0.82, 0, 0.17, 0.05, 0.09, c.leaf2, 4, 8); }, head(b) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.ell(Math.cos(a) * 0.36, Math.sin(a) * 0.36, -0.02, 0.17, 0.17, 0.06, i % 2 ? hex('#ffc72e') : hex('#ffdd5c'), 4, 8); } b.ell(0, 0, 0.02, 0.29, 0.29, 0.13, hex('#8a5a34'), 6, 14); }, arm: arm(hex('#e07f52'), null, 0.2), foot: foot(hex('#8a4a2c')) } },
    kamakku: { h: 1.05, piv: { head: [0, 0.36, 0.34], armL: [-0.36, 0.3, 0.3], armR: [0.36, 0.3, 0.3], footL: [-0.22, 0.05, 0.26], footR: [0.22, 0.05, 0.26] }, eye: { at: [0, 0, -0.18], s: 0.72 }, voice: 300, // かまくらを せおった カマック
      g: { body(b) { b.ell(0, 0.42, -0.08, 0.6, 0.56, 0.58, hex('#e4f3ff'), 8, 14); for (let i = 0; i < 3; i++) b.ring(0, 0.42, -0.08, 0.605 - i * 0.02, 0.014, hex('#a9cfee'), 22, 4); b.cone(0, 0.92, -0.1, 0.12, 0.2, hex('#8fa9c4'), 8, 0.12); b.ell(0, 0.34, 0.42, 0.34, 0.32, 0.14, hex('#5a86b4'), 5, 12); }, head(b) { b.ell(0, 0, 0, 0.27, 0.26, 0.22, hex('#ffd9b8'), 7, 12); b.ell(0, 0.17, -0.02, 0.3, 0.13, 0.25, hex('#d8485a'), 5, 12); b.ell(0, 0.32, 0, 0.08, 0.08, 0.08, c.white, 4, 8); }, arm: arm(hex('#d8485a'), c.white, 0.2), foot: foot(hex('#5a3a28')) } },
    yakan: { h: 1.2, piv: { head: [0, 0.5, 0], armL: [-0.44, 0.5, 0], armR: [0.44, 0.5, 0], footL: [-0.17, 0.05, 0], footR: [0.17, 0.05, 0], top: [0, 0.38, 0] }, eye: { at: [0, 0, 0.02], s: 1.0 }, voice: 400, // やかんの シューおばさん（ゆげの ふえ）
      g: { head(b) { b.ell(0, 0, 0, 0.48, 0.42, 0.44, hex('#d9583f'), 8, 14); b.ell(0, -0.16, 0.06, 0.4, 0.22, 0.4, hex('#f0a05a'), 5, 12); b.cone(0.38, 0.02, 0, 0.12, 0.34, hex('#b8432e'), 8, 0.07); b.ell(0.38, 0.38, 0, 0.09, 0.05, 0.09, c.brass, 4, 8); b.ell(-0.24, -0.02, 0.36, 0.07, 0.045, 0.04, c.pink, 3, 6); b.ell(0.24, -0.02, 0.36, 0.07, 0.045, 0.04, c.pink, 3, 6); }, top(b) { b.ell(0, 0, 0, 0.26, 0.09, 0.26, c.brass, 4, 12); b.ell(0, 0.12, 0, 0.08, 0.08, 0.08, c.ink, 4, 8); }, arm: arm(hex('#b8432e'), c.cream, 0.22), foot: foot(c.ink) } },
    kurim: { h: 1.25, piv: { head: [0, 0.62, 0], armL: [-0.36, 0.48, 0], armR: [0.36, 0.48, 0], footL: [-0.15, 0.05, 0], footR: [0.15, 0.05, 0] }, eye: { at: [0, -0.16, -0.06], s: 0.95 }, voice: 700, // カップケーキの 菓子職人 クリム
      g: { body(b) { b.cone(0, 0.08, 0, 0.27, 0.42, hex('#8fd3c4'), 14, 0.38); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box(Math.cos(a) * 0.33, 0.29, Math.sin(a) * 0.33, 0.03, 0.4, 0.03, hex('#6fb8a8')); } }, head(b) { b.ell(0, -0.08, 0, 0.42, 0.22, 0.4, hex('#fff0d8'), 6, 14); b.ell(0, 0.12, 0, 0.36, 0.17, 0.35, hex('#ffb7d2'), 6, 14); b.ell(0, 0.28, 0, 0.25, 0.14, 0.24, hex('#ff9cc2'), 6, 12); b.ell(0, 0.42, 0, 0.13, 0.13, 0.13, hex('#e8374f'), 5, 10); for (let i = 0; i < 7; i++) { const a = i * 2.4; b.ell(Math.cos(a) * 0.32, 0.16 + (i % 3) * 0.05, Math.sin(a) * 0.3, 0.03, 0.05, 0.03, [c.gold, c.sky, c.white][i % 3], 3, 5); } }, arm: arm(hex('#ffb7d2'), c.white, 0.2), foot: foot(hex('#6fb8a8')) } },
    pukuri: { h: 1.15, float: 0.3, piv: { head: [0, 0.46, 0], armL: [-0.44, 0.44, 0], armR: [0.44, 0.44, 0], top: [0, 0.4, 0] }, eye: { at: [0, 0, 0.04], s: 1.05 }, voice: 760, // ふぐの 郵便屋 プクリ
      g: { head(b) { b.ell(0, 0, 0, 0.46, 0.43, 0.44, hex('#ffd873'), 9, 14); b.ell(0, -0.14, 0.08, 0.37, 0.3, 0.36, c.white, 6, 12); for (let i = 0; i < 14; i++) { const y = 0.75 - i / 13 * 1.1, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; if (Math.sin(a) > 0.55) continue; b.ell(Math.cos(a) * r * 0.46, y * 0.43, Math.sin(a) * r * 0.44, 0.04, 0.04, 0.04, hex('#e8a83a'), 3, 5); } b.ell(0, -0.02, -0.5, 0.05, 0.2, 0.16, hex('#e8a83a'), 4, 8); b.box(0.3, -0.24, 0.16, 0.26, 0.2, 0.12, hex('#3a6ea8')); b.box(0.3, -0.17, 0.225, 0.26, 0.05, 0.02, c.white); }, top(b) { b.cone(0, -0.03, 0, 0.27, 0.15, hex('#3a6ea8'), 12, 0.25); b.box(0, 0, 0.24, 0.3, 0.03, 0.2, hex('#2a4e80')); b.ell(0, 0.06, 0.27, 0.05, 0.05, 0.03, c.gold, 3, 6); }, arm(b, s) { b.ell(s * 0.08, -0.03, 0, 0.14, 0.05, 0.1, hex('#e8a83a'), 4, 8); } } },
    chiku: { h: 1.2, piv: { head: [0, 0.62, 0], armL: [-0.42, 0.5, 0], armR: [0.42, 0.5, 0], footL: [-0.16, 0.05, 0], footR: [0.16, 0.05, 0] }, eye: { at: [0, 0.02, -0.2], s: 0.95 }, voice: 880, // かいちゅう時計の チク
      g: { head(b) { b.ell(0, 0, 0, 0.46, 0.46, 0.17, c.brass, 8, 18); b.ell(0, 0, 0.05, 0.39, 0.39, 0.15, c.paper, 7, 16); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box(Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0.13, 0.03, 0.03, 0.03, c.ink); } b.cone(0, 0.44, 0, 0.07, 0.12, c.brass2, 8, 0.07); b.ring(0, 0.64, 0, 0.09, 0.022, c.brass, 12, 5); for (const x of [-1, 1]) b.ell(x * 0.5, 0, 0, 0.05, 0.08, 0.08, c.brass2, 3, 8); }, body(b) { b.cone(0, 0.1, 0, 0.2, 0.14, c.brass2, 10, 0.12); }, arm: arm(c.brass2, c.white, 0.22), foot: foot(c.brass2) } },
    mofu: { h: 0.95, float: 0.22, piv: { head: [0, 0.5, 0], armL: [-0.34, 0.4, 0.06], armR: [0.34, 0.4, 0.06] }, eye: { at: [0, 0, -0.02], s: 0.92 }, voice: 940, glow: [0.75, 0.7, 1], glowS: 2, // くらいのが こわい おばけの モフ（ねこの まくらカバー）
      g: { head(b) { b.ell(0, 0.02, 0, 0.38, 0.4, 0.35, hex('#efeaff'), 8, 14); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.ell(Math.cos(a) * 0.27, -0.33, Math.sin(a) * 0.25, 0.13, 0.13, 0.13, hex('#dcd3ff'), 4, 8); } for (const x of [-1, 1]) b.cone(x * 0.24, 0.3, 0, 0.13, 0.22, hex('#efeaff'), 5, 0); b.ell(-0.24, -0.05, 0.27, 0.06, 0.04, 0.04, c.pink, 3, 6); b.ell(0.24, -0.05, 0.27, 0.06, 0.04, 0.04, c.pink, 3, 6); b.box(-0.16, 0.28, 0.2, 0.12, 0.1, 0.03, hex('#ffb84d')); }, arm(b, s) { b.ell(s * 0.03, -0.04, 0, 0.08, 0.1, 0.08, hex('#efeaff'), 4, 8); } } },
    pola: { h: 1.25, float: 0.18, piv: { head: [0, 0.6, 0], armL: [-0.36, 0.5, 0], armR: [0.36, 0.5, 0], top: [0, 0.32, 0] }, eye: { at: [0, -0.02, -0.12], s: 0.92 }, voice: 420, // 北を わすれた 方位じしゃくの ポーラ（頭の はりが まわる）
      g: { head(b) { b.cone(0, -0.3, 0, 0.3, 0.12, hex('#2c4a86'), 14, 0.42); b.ell(0, 0, 0, 0.42, 0.32, 0.34, hex('#3f66b0'), 7, 14); b.cone(0, 0.2, 0, 0.44, 0.08, c.brass, 16, 0.44); b.ell(0, 0.28, 0, 0.36, 0.04, 0.36, c.paper, 3, 16); b.cone(0, -0.62, 0, 0.12, 0.32, hex('#2c4a86'), 10, 0.2); }, top(b) { b.cone(0, 0, 0, 0.03, 0.07, c.brass2, 6, 0.03); for (let i = 0; i < 5; i++) { const w = 0.05 - i * 0.009; b.box(0, 0.06, 0.04 + i * 0.065, w * 2, 0.03, 0.065, c.red); b.box(0, 0.06, -0.04 - i * 0.065, w * 2, 0.03, 0.065, c.white); } }, arm: arm(hex('#2c4a86'), c.brass, 0.2) } },
    fuuri: { h: 1.4, piv: { head: [0, 0.98, 0.05], armL: [-0.24, 0.52, 0], armR: [0.24, 0.52, 0], footL: [-0.12, 0.05, 0], footR: [0.12, 0.05, 0], top: [0, 0.98, -0.08] }, eye: { at: [0, 0, -0.18], s: 0.75 }, voice: 800, // かざぐるまの フウリ（はねが まわる）
      g: { body(b) { b.cone(0, 0.08, 0, 0.27, 0.6, hex('#6f8fe0'), 12, 0.13); b.cone(0, 0.64, 0, 0.04, 0.3, c.wood, 6, 0.04); b.ell(0, 0.68, 0, 0.17, 0.06, 0.16, hex('#ff9ad0'), 4, 10); }, head(b) { b.ell(0, 0, 0, 0.26, 0.26, 0.2, hex('#ffe2c4'), 7, 12); b.ell(-0.16, -0.06, 0.15, 0.05, 0.03, 0.03, c.pink, 3, 6); b.ell(0.16, -0.06, 0.15, 0.05, 0.03, 0.03, c.pink, 3, 6); }, top(b) { const col = [hex('#ff6f91'), hex('#ffc75f'), hex('#5fd3a0'), hex('#5fb4ff')]; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, q = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], A = q(0, 0), B = q(0.62, 0.06), C = q(0.5, 0.46), K = q(0.16, 0.34); for (const z of [0, 1]) { const P = [[A[0], A[1], 0], [B[0], B[1], 0.05], [C[0], C[1], 0.08], [K[0], K[1], 0]]; if (z) b.quad(P[0], P[1], P[2], P[3], col[i]); else b.quad(P[0], P[3], P[2], P[1], col[i].map(v => v * 0.8)); } } }, arm: arm(hex('#5577c8'), hex('#ffe2c4'), 0.2), foot: foot(c.wood2, 0.9) } },
    tsubo: { h: 1.3, piv: { head: [0, 0.5, 0], armL: [-0.46, 0.6, 0], armR: [0.46, 0.6, 0], footL: [-0.17, 0.05, 0], footR: [0.17, 0.05, 0], top: [0, 0.5, 0] }, eye: { at: [0, 0.02, 0.03], s: 1.0 }, voice: 190, // みずを さがす ツボじい
      g: { head(b) { b.ell(0, 0, 0, 0.48, 0.44, 0.46, hex('#b9764a'), 8, 16); b.cone(0, 0.34, 0, 0.26, 0.18, hex('#a5663e'), 14, 0.3); b.cone(0, 0.5, 0, 0.36, 0.08, hex('#c98a5a'), 14, 0.34); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.ell(Math.cos(a) * 0.44, 0.2, Math.sin(a) * 0.42, 0.05, 0.05, 0.05, i % 2 ? hex('#3fa0a8') : hex('#f0d9a0'), 3, 6); } b.ell(-0.11, -0.12, 0.43, 0.13, 0.06, 0.06, c.white, 4, 8); b.ell(0.11, -0.12, 0.43, 0.13, 0.06, 0.06, c.white, 4, 8); }, top(b) { b.ell(0, 0.08, 0, 0.27, 0.04, 0.27, hex('#3a2418'), 3, 12); }, arm: arm(hex('#a5663e'), null, 0.24), foot: foot(hex('#8a5230')) } },
    rinne: { h: 1.35, float: 0.15, piv: { head: [0, 0.72, 0], armL: [-0.36, 0.6, 0], armR: [0.36, 0.6, 0], top: [0, 0.2, 0] }, eye: { at: [0, 0.02, 0.0], s: 0.85 }, voice: 1050, glow: [0.6, 0.9, 1], glowS: 2.4, // こえを なくした すいしょうの すず リンネ
      g: { head(b) { b.cone(0, -0.42, 0, 0.44, 0.5, [0.72, 0.92, 1.1], 8, 0.33); b.cone(0, 0.08, 0, 0.33, 0.3, [0.85, 0.98, 1.15], 8, 0.12); b.cone(0, -0.46, 0, 0.47, 0.06, hex('#b79af0'), 8, 0.47); b.ring(0, 0.46, 0, 0.09, 0.03, hex('#b79af0'), 10, 5); }, top(b) { b.ell(0, -0.78, 0, 0.1, 0.1, 0.1, c.gold, 5, 10); b.cone(0, -0.7, 0, 0.015, 0.3, c.brass, 4, 0.015); }, arm: arm([0.8, 0.95, 1.1], hex('#b79af0'), 0.18) } },
    abuku: { h: 1.35, piv: { head: [0, 0.86, 0], armL: [-0.34, 0.6, 0], armR: [0.34, 0.6, 0], footL: [-0.17, 0.06, 0], footR: [0.17, 0.06, 0] }, eye: { at: [0, 0, -0.1], s: 0.85 }, voice: 210, // 潜水ヘルメットの アブク
      g: { body(b) { b.ell(0, 0.4, 0, 0.32, 0.36, 0.28, hex('#c86a3a'), 6, 12); b.box(0, 0.36, 0, 0.6, 0.07, 0.54, c.wood2); b.box(0, 0.36, 0.28, 0.12, 0.1, 0.04, c.brass); }, head(b) { b.ell(0, 0, 0, 0.42, 0.42, 0.4, c.brass, 9, 16); b.ring(0, 0, 0.32, 0.27, 0.055, c.brass2, 18, 6); b.ell(0, 0, 0.12, 0.29, 0.29, 0.24, hex('#bfe8f4'), 6, 12); b.cone(0, -0.42, 0, 0.36, 0.1, c.brass2, 14, 0.32); b.cone(0, 0.38, 0, 0.08, 0.12, c.brass2, 8, 0.08); for (const x of [-1, 1]) b.ell(x * 0.42, 0, 0, 0.05, 0.14, 0.14, c.brass2, 4, 10); }, arm: arm(hex('#a8542a'), c.brass, 0.24), foot: foot(c.ink, 1.15) } },
    komama: { h: 1.1, piv: { head: [0, 0.78, 0], armL: [-0.24, 0.5, 0], armR: [0.24, 0.5, 0], footL: [-0.14, 0.05, 0], footR: [0.14, 0.05, 0] }, eye: { at: [0, 0, -0.1], s: 0.85 }, voice: 660, // ゲームの コマの コマル
      g: { body(b) { b.cone(0, 0.1, 0, 0.36, 0.1, hex('#3a9ad8'), 14, 0.36); b.cone(0, 0.2, 0, 0.33, 0.36, hex('#4fb4f0'), 14, 0.15); b.ell(0, 0.56, 0, 0.21, 0.05, 0.21, hex('#3a9ad8'), 4, 12); }, head(b) { b.ell(0, 0, 0, 0.3, 0.3, 0.28, hex('#7fd0ff'), 8, 14); b.ell(-0.17, -0.06, 0.2, 0.05, 0.035, 0.03, c.pink, 3, 6); b.ell(0.17, -0.06, 0.2, 0.05, 0.035, 0.03, c.pink, 3, 6); }, arm: arm(hex('#3a9ad8'), c.white, 0.18), foot: foot(hex('#2a78b0')) } },
    // ---- 小道具（動かない） ----
    house: { prop: 1, h: 2, g: { body(b) { b.box(0, 0.6, 0, 1.7, 1.3, 1.5, hex('#fff0d0')); b.cone(0, 1.2, 0, 1.5, 1.1, c.red, 4, 0.05); b.box(0, 0.42, 0.76, 0.5, 0.85, 0.06, c.wood2); b.ell(0.16, 0.42, 0.82, 0.04, 0.04, 0.04, c.gold, 3, 6); b.box(-0.55, 0.75, 0.76, 0.34, 0.34, 0.04, [1.7, 1.4, 0.7]); b.box(0.55, 0.75, 0.76, 0.34, 0.34, 0.04, [1.7, 1.4, 0.7]); b.box(0.5, 1.75, -0.3, 0.24, 0.7, 0.24, hex('#b85a48')); } } },
    tree: { prop: 1, h: 3, g: { body(b) { b.cone(0, 0, 0, 0.26, 1.5, c.wood2, 8, 0.16); b.ell(0, 2.1, 0, 1.05, 0.9, 1.05, hex('#3fae52'), 6, 12); b.ell(0.45, 2.6, 0.2, 0.65, 0.55, 0.65, hex('#5cc860'), 5, 10); b.ell(-0.5, 2.45, -0.1, 0.6, 0.5, 0.6, hex('#4fbb58'), 5, 10); } } },
    tower: { prop: 1, h: 8, g: { body(b) { for (let i = 0; i < 6; i++) b.cone(0, i * 1.0, 0, 1.35 - i * 0.12, 1.0, i % 2 ? hex('#e0605a') : hex('#fff4e2'), 18, 1.35 - (i + 1) * 0.12); b.cone(0, 6.0, 0, 1.0, 0.18, c.stone2, 18, 1.0); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(Math.cos(a) * 0.92, 6.4, Math.sin(a) * 0.92, 0.04, 0.45, 0.04, c.brass2); } b.cone(0, 7.35, 0, 0.92, 0.7, c.red, 14, 0.06); b.ell(0, 8.1, 0, 0.1, 0.1, 0.1, c.gold, 4, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.box(Math.cos(a) * 0.62, 6.75, Math.sin(a) * 0.62, 0.05, 1.2, 0.05, c.brass); } b.box(0, 0.62, 1.32, 0.62, 1.25, 0.12, c.wood2); b.ell(0.18, 0.62, 1.4, 0.05, 0.05, 0.05, c.gold, 3, 6); for (let i = 0; i < 2; i++) b.box(0, 2.6 + i * 1.8, 1.06 - i * 0.2, 0.34, 0.5, 0.1, [1.5, 1.2, 0.6]); } } },
    towerlamp: { prop: 1, h: 1.4, emis: 0.9, g: { body(b) { b.ell(0, 0, 0, 0.45, 0.5, 0.45, [1.8, 1.45, 0.75], 7, 12); } } },
    lamp: { prop: 1, h: 2, g: { body(b) { b.cone(0, 0, 0, 0.16, 0.14, c.brass2, 10, 0.12); b.cone(0, 0.1, 0, 0.045, 1.5, c.ink, 6, 0.04); b.box(0, 1.76, 0, 0.3, 0.34, 0.3, [1.9, 1.5, 0.75]); b.cone(0, 1.93, 0, 0.26, 0.18, c.ink, 4, 0.03); } } },
    lampoff: { prop: 1, h: 2, g: { body(b) { b.cone(0, 0, 0, 0.16, 0.14, c.brass2, 10, 0.12); b.cone(0, 0.1, 0, 0.045, 1.5, c.ink, 6, 0.04); b.box(0, 1.76, 0, 0.3, 0.34, 0.3, hex('#4a4d6a')); b.cone(0, 1.93, 0, 0.26, 0.18, c.ink, 4, 0.03); } } },
    bigbook: { prop: 1, h: 2, g: { body(b) { b.cone(0, 0, 0, 0.7, 0.24, c.wood2, 10, 0.5); b.cone(0, 0.2, 0, 0.22, 0.75, c.wood, 8, 0.2); for (const s of [-1, 1]) { const y = 1.05; b.quad([0, y, 0.62], [s * 1.15, y + 0.22, 0.62], [s * 1.15, y + 0.62, -0.62], [0, y + 0.4, -0.62], s > 0 ? c.paper : c.paper); b.quad([0, y - 0.07, 0.66], [0, y + 0.33, -0.66], [s * 1.2, y + 0.55, -0.66], [s * 1.2, y + 0.15, 0.66], hex('#7a2f4a')); b.quad([s * 1.15, y + 0.22, 0.62], [0, y, 0.62], [0, y + 0.4, -0.62], [s * 1.15, y + 0.62, -0.62], c.paper); b.quad([0, y + 0.33, -0.66], [0, y - 0.07, 0.66], [s * 1.2, y + 0.15, 0.66], [s * 1.2, y + 0.55, -0.66], hex('#7a2f4a')); for (let i = 0; i < 5; i++) b.box(s * 0.58, y + 0.17 + i * 0.066, 0.36 - i * 0.2, 0.75, 0.02, 0.05, hex('#8a7a6a')); } } } },
    shelf: { prop: 1, h: 2, g: { body(b) { b.box(0, 1.0, 0, 1.7, 2.0, 0.42, c.wood2); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const h = 0.36 + ((i * 7 + r * 3) % 4) * 0.045; b.box(-0.68 + i * 0.17, 0.2 + r * 0.6 + h / 2, 0.16, 0.13, h, 0.26, [hex('#d85a5a'), hex('#5a8ad8'), hex('#e8b84a'), hex('#6ab87a'), hex('#a87ad0')][(i * 3 + r) % 5]); } } } },
    chair: { prop: 1, h: 1, g: { body(b) { b.box(0, 0.42, 0, 0.6, 0.08, 0.55, c.wood); b.box(0, 0.85, -0.26, 0.6, 0.8, 0.07, c.wood); for (const x of [-1, 1]) { b.box(x * 0.26, 0.22, 0.2, 0.06, 0.4, 0.06, c.wood2); b.box(x * 0.26, 0.22, -0.2, 0.06, 0.4, 0.06, c.wood2); b.box(x * 0.3, 0.05, 0, 0.06, 0.07, 0.8, c.wood2); } } } },
    table: { prop: 1, h: 0.8, g: { body(b) { b.cone(0, 0.62, 0, 0.6, 0.08, c.wood, 14, 0.6); b.cone(0, 0, 0, 0.12, 0.62, c.wood2, 8, 0.08); } } },
    letter: { prop: 1, h: 0.3, g: { body(b) { b.box(0, 0.16, 0, 0.42, 0.28, 0.04, c.paper); b.tri([-0.21, 0.3, 0.026], [0, 0.14, 0.026], [0.21, 0.3, 0.026], hex('#e8d8b0')); b.ell(0, 0.16, 0.03, 0.04, 0.04, 0.02, c.red, 3, 6); } } },
    ship: { prop: 1, h: 1.6, g: { body(b) { b.ell(0, 0.4, 0, 0.45, 0.32, 0.95, hex('#a8643a'), 6, 12); b.box(0, 0.62, 0, 0.7, 0.08, 1.4, c.wood); b.cone(0, 0.6, 0, 0.04, 1.4, c.wood2, 6, 0.03); for (const s of [0, 1]) { const q = [[0, 1.95, 0.02], [0, 0.85, 0.02], [0, 0.85, 0.85]]; if (s) b.tri(q[0], q[1], q[2], c.paper); else b.tri(q[0], q[2], q[1], c.paper); const p = [[0, 1.85, -0.04], [0, 0.85, -0.04], [0, 0.85, -0.7]]; if (s) b.tri(p[0], p[2], p[1], hex('#ffd0a0')); else b.tri(p[0], p[1], p[2], hex('#ffd0a0')); } b.ell(0, 0.8, 0.95, 0.1, 0.12, 0.1, [1.8, 1.4, 0.6], 4, 8); } } },
    shardp: { prop: 1, h: 1, emis: 0.55, spin: 1, g: { body(b) { b.star(0, 0.55, 0, 0.5, 0.24, 0.12, c.gold, c.gold2); } } },
    crownp: { prop: 1, h: 0.8, g: { body(b) { b.cone(0, 0, 0, 0.74, 0.22, c.gold, 14, 0.76); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.cone(Math.cos(a) * 0.72, 0.18, Math.sin(a) * 0.72, 0.2, 0.7, c.gold, 6, 0); } } } },
    bench: { prop: 1, h: 0.6, g: { body(b) { b.box(0, 0.4, 0, 1.5, 0.09, 0.42, c.wood); for (const x of [-1, 1]) b.box(x * 0.6, 0.2, 0, 0.1, 0.4, 0.36, c.brass2); } } },
    scope: { prop: 1, h: 1.4, g: { body(b) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; b.cone(Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 0.05, 0.4, c.wood2, 5, 0.04); } b.cone(0, 0.3, 0, 0.06, 0.6, c.wood2, 6, 0.06); for (let i = 0; i < 4; i++) b.ell(0, 0.92 + i * 0.12, -0.28 + i * 0.2, 0.13 + i * 0.02, 0.13 + i * 0.02, 0.16, i % 2 ? c.brass : c.brass2, 5, 10); } } },
    crate2: { prop: 1, h: 0.8, g: { body(b) { b.box(0, 0.36, 0, 0.8, 0.7, 0.8, c.wood); b.box(0, 0.36, 0, 0.84, 0.1, 0.84, c.wood2); b.box(0.5, 0.2, 0.34, 0.5, 0.4, 0.5, c.wood); } } },
    light: { light: 1, h: 0 },
  };
  const RIG = { body: null, head: 'head', glass: 'head', top: 'top' };

  function build(r) {
    const m = r.mesh;
    for (const k in KINDS) { const g = KINDS[k].g || {}; for (const p in g) { if (p === 'arm' || p === 'foot') { m('k_' + k + '_' + p + 'L', b => g[p](b, -1)); m('k_' + k + '_' + p + 'R', b => g[p](b, 1)); } else m('k_' + k + '_' + p, b => g[p](b)); } }
    const eye = (b, hh) => { for (const s of [-1, 1]) { b.ell(s * 0.16, 0.12, 0.34, 0.1, hh, 0.07, c.ink, 4, 8); if (hh > 0.06) b.ell(s * 0.16 + 0.03, 0.17, 0.4, 0.035, 0.04, 0.03, c.white, 3, 5); } };
    const q2 = (b, p, q, u, v, col) => { b.quad(p, q, u, v, col); b.quad(p, v, u, q, col); };
    const brow = (b, dy) => { for (const s of [-1, 1]) q2(b, [s * 0.07, 0.27 + dy, 0.42], [s * 0.27, 0.27 - dy, 0.38], [s * 0.27, 0.31 - dy, 0.38], [s * 0.07, 0.31 + dy, 0.42], c.ink); };
    m('eyes_s', b => { eye(b, 0.1); brow(b, 0.035); b.ell(0, -0.01, 0.4, 0.05, 0.018, 0.03, c.ink, 3, 6); }); // しょんぼり
    m('eyes_a', b => { eye(b, 0.1); brow(b, -0.04); b.ell(0, -0.02, 0.4, 0.07, 0.03, 0.03, c.ink, 3, 6); }); // きっ
    m('eyes_c', b => { for (const s of [-1, 1]) { q2(b, [s * 0.16 - 0.1, 0.12, 0.4], [s * 0.16, 0.07, 0.42], [s * 0.16, 0.1, 0.42], [s * 0.16 - 0.1, 0.15, 0.4], c.ink); q2(b, [s * 0.16, 0.07, 0.42], [s * 0.16 + 0.1, 0.12, 0.4], [s * 0.16 + 0.1, 0.15, 0.4], [s * 0.16, 0.1, 0.42], c.ink); } b.ell(0, -0.01, 0.4, 0.04, 0.02, 0.03, c.ink, 3, 6); }); // 目をとじる
    m('tear', b => { b.ell(0, 0, 0, 0.05, 0.07, 0.04, [0.7, 1.1, 1.6], 4, 8); });
  }

  // ---------- うごき（ほねぐみの かたむき） ----------
  // 返り値：y 上下、rx 前かがみ、rz よこ、ry まわる、sq たて伸び、hx/hy/hz 頭、al/ar 腕の [前後, 横]、fl/fr 足の前後、tz 頭の上のもの
  const ANIMS = {
    idle: (t, a) => ({ sq: 1 + Math.sin(t * 2.2) * 0.012, hz: Math.sin(t * 0.9) * 0.03, hx: Math.sin(t * 1.3) * 0.02, al: [0, -0.12], ar: [0, 0.12] }),
    walk: t => { const w = Math.sin(t * 11); return { y: Math.abs(w) * 0.06, rx: 0.08, rz: w * 0.05, fl: w * 0.8, fr: -w * 0.8, al: [-w * 0.8, -0.15], ar: [w * 0.8, 0.15], hz: -w * 0.03 }; },
    run: t => { const w = Math.sin(t * 17); return { y: Math.abs(w) * 0.1, rx: 0.22, rz: w * 0.06, fl: w * 1.2, fr: -w * 1.2, al: [-w * 1.2, -0.3], ar: [w * 1.2, 0.3], tx: -0.35 }; },
    wave: t => ({ ar: [-0.2, 2.5 + Math.sin(t * 10) * 0.4], al: [0, -0.15], hz: Math.sin(t * 5) * 0.08, rz: Math.sin(t * 5) * 0.03 }),
    cheer: t => { const j = Math.abs(Math.sin(t * 6)); return { y: j * 0.35, al: [0, -2.6 + j * 0.3], ar: [0, 2.6 - j * 0.3], hx: -0.15, sq: 0.94 + j * 0.12 }; },
    hop: t => { const j = Math.abs(Math.sin(t * 5.5)); return { y: j * 0.22, al: [0, -0.5 - j * 0.5], ar: [0, 0.5 + j * 0.5], sq: 0.95 + j * 0.08 }; },
    sad: t => ({ rx: 0.1, hx: 0.42 + Math.sin(t * 1.1) * 0.03, al: [0.1, 0.05], ar: [0.1, -0.05], sq: 0.96, tx: 0.5 }),
    cry: t => ({ rx: 0.14, hx: 0.5 + Math.sin(t * 9) * 0.03, al: [-1.7, 0.5], ar: [-1.7, -0.5], y: 0, sq: 0.95 + Math.sin(t * 9) * 0.012, tx: 0.5 }),
    shake: t => ({ hy: Math.sin(t * 9) * 0.35, al: [0, -0.2], ar: [0, 0.2] }),
    nod: t => ({ hx: 0.12 + Math.sin(t * 7) * 0.2, al: [0, -0.12], ar: [0, 0.12] }),
    point: t => ({ ar: [-1.5, 0.25 + Math.sin(t * 2) * 0.04], al: [0, -0.15], hz: 0.05 }),
    up: t => ({ ar: [-0.3, 2.7], al: [0, -0.15], hx: -0.3 + Math.sin(t * 1.5) * 0.02 }),
    look: t => ({ hx: -0.32 + Math.sin(t * 1.2) * 0.02, al: [0, -0.1], ar: [0, 0.1], rx: -0.05 }),
    offer: t => ({ al: [-1.35, 0.1], ar: [-1.35, -0.1], rx: 0.08, hx: 0.1, y: Math.sin(t * 2) * 0.01 }),
    hug: t => ({ al: [-1.4, 0.55], ar: [-1.4, -0.55], rx: 0.16, hx: 0.2, hz: Math.sin(t * 1.2) * 0.05 }),
    scared: t => ({ rz: Math.sin(t * 40) * 0.03, al: [-1.9, 0.3], ar: [-1.9, -0.3], sq: 0.92, hx: 0.1, tx: 0.4 }),
    angry: t => ({ al: [0.2, -0.7], ar: [0.2, 0.7], hx: 0.1, sq: 1 + Math.sin(t * 12) * 0.02, rx: 0.06 }),
    roar: t => ({ al: [-0.3, -1.5], ar: [-0.3, 1.5], hx: -0.25, sq: 1.08 + Math.sin(t * 30) * 0.02, y: 0.05 }),
    think: t => ({ ar: [-1.9, -0.35], al: [0, -0.1], hz: 0.14, hx: 0.05 + Math.sin(t * 1.4) * 0.03 }),
    bow: t => ({ rx: 0.42, hx: 0.25, al: [0.1, 0.05], ar: [0.1, -0.05] }),
    lie: () => ({ rx: -1.45, y: 0.16, al: [0, -0.9], ar: [0, 0.9] }),
    sleep: t => ({ rx: 0.12, hx: 0.42, hz: 0.12, sq: 0.95 + Math.sin(t * 1.6) * 0.025, al: [0, 0.05], ar: [0, -0.05], tx: 0.4 }),
    fall: t => ({ rx: t * 3.1, rz: Math.sin(t * 2) * 0.4, al: [-2.4, -0.8], ar: [-2.4, 0.8], fl: Math.sin(t * 9) * 0.7, fr: -Math.sin(t * 9) * 0.7 }),
    spin: t => ({ ry: t * 22, al: [0, -1.5], ar: [0, 1.5] }),
    fly: t => ({ rx: 0.75, al: [-2.8, -0.2], ar: [-2.8, 0.2], fl: 0.4, fr: 0.3, rz: Math.sin(t * 2) * 0.1 }),
    float: t => ({ y: 0.1 + Math.sin(t * 1.8) * 0.12, rz: Math.sin(t * 1.3) * 0.08, al: [0, -0.7], ar: [0, 0.7] }),
    dizzy: t => ({ hz: Math.sin(t * 4) * 0.25, hx: Math.cos(t * 4) * 0.15, rz: Math.sin(t * 4) * 0.08 }),
    sit: t => ({ y: -0.05, fl: -1.4, fr: -1.4, al: [-0.4, -0.05], ar: [-0.4, 0.05], sq: 0.97 + Math.sin(t * 2) * 0.01 }),
  };
  const EYE = { o: 'eyes_o', h: 'eyes_h', j: 'eyes_j', x: 'eyes_x', s: 'eyes_s', a: 'eyes_a', c: 'eyes_c', b: 'eyes_b' };
  const EYE_OF = { cheer: 'h', wave: 'h', hop: 'h', sad: 's', cry: 's', scared: 'j', roar: 'a', angry: 'a', lie: 'c', sleep: 'c', fall: 'j', dizzy: 'x', bow: 'c', hug: 'c' };
  const SPINTOP = { pola: 1, fuuri: 1 };
  const NOPROP = [];
  function pose(a, t) {
    const at0 = t - (a.at || 0), A = ANIMS[a.mv ? (a.mv > 5 ? 'run' : 'walk') : a.anim] || ANIMS.idle, P = A(at0, a);
    const o = { y: P.y || 0, rx: P.rx || 0, ry: P.ry || 0, rz: P.rz || 0, sq: P.sq || 1, hx: P.hx || 0, hy: P.hy || 0, hz: P.hz || 0, al: P.al || [0, 0], ar: P.ar || [0, 0], fl: P.fl || 0, fr: P.fr || 0, tx: P.tx || 0, tz: P.tz || 0 };
    // 動きのつなぎ目を なめらかに（前の形から 0.22 秒で うつる）
    if (a.pv && at0 < 0.22 && at0 >= 0) { const k = at0 / 0.22, e = k * k * (3 - 2 * k); for (const q in o) { if (q === 'ry') continue; if (q === 'al' || q === 'ar') o[q] = [a.pv[q][0] + (o[q][0] - a.pv[q][0]) * e, a.pv[q][1] + (o[q][1] - a.pv[q][1]) * e]; else o[q] = a.pv[q] + (o[q] - a.pv[q]) * e; } }
    if (a.talk) { const w = Math.sin(t * 13), v = Math.sin(t * 6.1); o.hx += w * 0.07; o.hz += v * 0.04; o.sq *= 1 + w * 0.012; if (!P.ar) { o.ar = [o.ar[0] - 0.5 - v * 0.35, o.ar[1] + 0.25]; } }
    a.pl = o; return o;
  }
  // 動きを変える（つなぎのために 今の形をおぼえる）
  function setAnim(a, name, t) { if (a.anim === name) return; a.pv = a.pl || null; a.anim = name; a.at = t; }

  function draw(objs, fx, a, t) {
    const K = KINDS[a.k]; if (!K || a.hide) return NOPROP; const s = a.s == null ? 1 : a.s, up = a.up || [0, 1, 0], fw = a.fw || [0, 0, 1];
    if (K.light) { if (a.a > 0.01 || a.a == null) fx.glow(a.p, a.col || [1, 0.85, 0.5], (a.size || 3) * s * (1 + Math.sin(t * 5 + a.p[0]) * 0.06), a.a == null ? 0.7 : a.a); return NOPROP; }
    const push = (name, M, o) => objs.push({ m: name, M, tint: (o && o.tint) || a.tint || null, emis: ((o && o.emis) || 0) + (a.emis || 0), rim: K.prop ? null : [0.4, 0.36, 0.3] });
    let R = frame(a.p, fw, up, s);
    if (K.prop) { if (K.spin) R = mul(R, RY(t * 1.8)); push('k_' + a.k + '_body', R, { emis: K.emis }); return NOPROP; }
    const P = pose(a, t), fl = K.float ? K.float + Math.sin(t * 1.7 + (a.ph || 0)) * 0.07 : 0, hh = K.h * 0.45;
    R = mul(R, T(0, P.y + fl, 0)); if (P.ry) R = mul(R, RY(P.ry)); if (P.rx || P.rz) R = mul(mul(mul(R, T(0, hh * 0.5, 0)), mul(RX(P.rx), RZ(P.rz))), T(0, -hh * 0.5, 0)); R = mul(R, S(1 / Math.sqrt(P.sq), P.sq, 1 / Math.sqrt(P.sq)));
    const g = K.g, v = K.piv || {}, H = mul(mul(R, T.apply(null, v.head || [0, 0, 0])), mul(RY(P.hy), mul(RX(P.hx), RZ(P.hz))));
    if (g.body) push('k_' + a.k + '_body', R); if (g.head) push('k_' + a.k + '_head', H, { emis: 0.05 });
    const fk = a.flame == null ? 1 : a.flame;
    if (g.glass) { const w = 1 + Math.sin(t * 11 + (a.ph || 0)) * 0.05 * fk; push('k_' + a.k + '_glass', H, { tint: [0.32 + 1.0 * fk * w, 0.34 + 0.74 * fk * w, 0.48 + 0.1 * fk], emis: 0.15 + 0.75 * fk }); if (fk > 0.03) { const q = at(H, 0, K.flame[1] - 0.02, 0); fx.glow(q, [1, 0.72, 0.32], (2.2 + 3.2 * fk) * s * w, 0.18 + 0.32 * fk); } }
    if (g.top) { const tv = v.top || [0, 0, 0], onHead = a.k !== 'fuuri'; let M = mul(onHead ? H : R, T.apply(null, tv)); if (a.k === 'pola') M = mul(M, RY(a.north ? Math.sin(t * 3) * 0.06 : t * 5 + Math.sin(t * 1.7) * 2)); else if (a.k === 'fuuri') M = mul(M, RZ(-(a.wind == null ? 1 : a.wind) * t * 4)); else M = mul(M, mul(RX(P.tx * 0.6 + Math.sin(t * 2.4) * 0.03), RZ(Math.sin(t * 1.9) * 0.05))); if (!(a.nocrown && a.k === 'king')) push('k_' + a.k + '_top', M, { emis: a.k === 'pip' ? 0.35 : 0.05 }); }
    for (const q of [['L', -1, P.al, P.fl], ['R', 1, P.ar, P.fr]]) {
      if (g.arm && v['arm' + q[0]]) push('k_' + a.k + '_arm' + q[0], mul(mul(R, T.apply(null, v['arm' + q[0]])), mul(RX(q[2][0]), RZ(q[2][1]))));
      if (g.foot && v['foot' + q[0]]) push('k_' + a.k + '_foot' + q[0], mul(mul(R, T.apply(null, v['foot' + q[0]])), mul(RX(q[3] * 0.6), T(0, Math.max(0, q[3]) * 0.09, q[3] * 0.12))));
    }
    // 顔：表情は eye で決め、なければ動きから。まばたきと 話す口は 自動
    let e = a.eye || EYE_OF[a.anim] || 'o'; const bl = Math.sin(t * 0.9 + (a.ph || 0) * 3.7) > 0.985; if (e === 'o' && a.talk && Math.sin(t * 16) > 0.1) e = 'j'; else if ((e === 'o' || e === 's') && bl) e = 'b';
    const ey = K.eye || { at: [0, 0, 0], s: 1 }, ME = mul(mul(H, T.apply(null, ey.at)), S(ey.s, ey.s, ey.s)); push(EYE[e] || 'eyes_o', ME, { tint: [1, 1, 1], emis: 0.03 });
    if (a.anim === 'cry' || a.tear) { const f = (t * 0.7) % 1; for (const x of [-1, 1]) push('tear', mul(ME, T(x * 0.22, 0.05 - f * 0.4, 0.42 - f * 0.05)), { tint: [1, 1, 1], emis: 0.5 }); }
    if (K.glow) fx.glow(at(H, 0, 0, 0), a.k === 'hika' && a.dim ? [0.5, 0.45, 0.6] : K.glow, K.glowS * s * (a.dim ? 0.5 : 1), 0.32);
    if (a.k === 'pip') for (const x of [-1, 1]) fx.glow(at(H, x * 0.13, 0.7, -0.02), [1, 0.85, 0.45], 0.9 * s, 0.3);
    if (a.gnd !== 0 && !(P.y > 1.5)) objs.push({ m: 'shadow', M: frame([a.p[0] - up[0] * (a.lift || 0) + up[0] * 0.04, a.p[1] - up[1] * (a.lift || 0) + up[1] * 0.04, a.p[2] - up[2] * (a.lift || 0) + up[2] * 0.04], fw, up, Math.min(1.3, K.h * 0.34) * s * Math.max(0.3, 1 - (a.lift || 0) * 0.12)), tint: null, emis: 0, rim: null });
    a.headP = at(H, 0, (K.eye ? K.eye.at[1] : 0) + 0.1, 0); return NOPROP;
  }
  // 灯台の 光のすじ：from から dir へ、粒を ならべる
  function beam(fx, from, dir, len, col, a, w) { const n = fx.rm ? 6 : 12; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; fx.glow([from[0] + dir[0] * len * k, from[1] + dir[1] * len * k, from[2] + dir[2] * len * k], col || [1, 0.85, 0.5], (w || 2.2) * (0.6 + k * 1.8), (a == null ? 0.3 : a) * (1 - k * 0.8)); } }

  const GalaxyCast = { KINDS, ANIMS, EYE, build, draw, pose, setAnim, frame, beam, C: c, deg: D, RIG, SPINTOP };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyCast; else root.GalaxyCast = GalaxyCast;
})(typeof window !== 'undefined' ? window : globalThis);
