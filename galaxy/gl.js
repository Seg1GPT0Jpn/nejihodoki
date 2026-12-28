// ぐるぐる星わたり：小さな WebGL の描画器（自作。外部ライブラリなし）。window.GalaxyGL
// 星（球・箱・筒・カプセル）は、当たり判定と同じ形の面に、焼いた もよう（shade.js）を 3方向から貼って描く。近い星ほど こまかい三角形。
// 1コマの順番：影の地図（高画質だけ）→ 星・飾り・もの → 空・星・天体 → 足もとの影 → 大気・雲 → すきとおるもの → 光る粒 → しあげ（にじみ・輪かく）
// 画質は 3段（st.q 0..2）で、重いと 自動でさがる。WebGL2 があれば MSAA、なければ FXAA。どれか作れない機械では、その効果だけを はずして動く。GL がなければ create() は null。
(function (root) {
  'use strict';
  const SH = root.GalaxyShade || (typeof require !== 'undefined' ? require('./shade.js') : null);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), TAU = Math.PI * 2;
  // ---------- 行列 ----------
  const M = {
    // oy：画面の中で 絵を 上へずらす量（せりふの箱に かくれないように）
    persp(f, a, n, fa, oy) { const t = 1 / Math.tan(f / 2), r = new Float32Array(16); r[0] = t / a; r[5] = t; r[9] = -(oy || 0); r[10] = (fa + n) / (n - fa); r[11] = -1; r[14] = 2 * fa * n / (n - fa); return r; },
    ortho(w, h, n, f) { const r = new Float32Array(16); r[0] = 1 / w; r[5] = 1 / h; r[10] = -2 / (f - n); r[14] = -(f + n) / (f - n); r[15] = 1; return r; },
    mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
    ident() { const r = new Float32Array(16); r[0] = r[5] = r[10] = r[15] = 1; return r; },
    // 位置 p・向き fw・上 up・大きさ（数 or [x,y,z]）→ モデル行列（前は +z、上は +y）
    basis(p, fw, up, s) {
      s = s == null ? 1 : s; const sx = s[0] != null ? s[0] : s, sy = s[1] != null ? s[1] : s, sz = s[2] != null ? s[2] : s;
      let f = fw, u = up; const r = norm(cross(u, f)); f = norm(cross(r, u)); const m = new Float32Array(16);
      m[0] = r[0] * sx; m[1] = r[1] * sx; m[2] = r[2] * sx; m[4] = u[0] * sy; m[5] = u[1] * sy; m[6] = u[2] * sy; m[8] = f[0] * sz; m[9] = f[1] * sz; m[10] = f[2] * sz; m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; m[15] = 1; return m;
    },
    fromRP(R, p) { const m = new Float32Array(16); m[0] = R[0]; m[1] = R[3]; m[2] = R[6]; m[4] = R[1]; m[5] = R[4]; m[6] = R[7]; m[8] = R[2]; m[9] = R[5]; m[10] = R[8]; m[12] = p[0]; m[13] = p[1]; m[14] = p[2]; m[15] = 1; return m; },
    look(p, f, u) { const r = norm(cross(f, u)), uu = cross(r, f), v = new Float32Array(16), d = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
      v[0] = r[0]; v[4] = r[1]; v[8] = r[2]; v[12] = -d(r, p); v[1] = uu[0]; v[5] = uu[1]; v[9] = uu[2]; v[13] = -d(uu, p); v[2] = -f[0]; v[6] = -f[1]; v[10] = -f[2]; v[14] = d(f, p); v[15] = 1; return { v, r, u: uu }; },
  };
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // ---------- メッシュ ----------
  // 点は 1回だけ書いて、番号 I で 三角形にする。q=1 は こまかい形（近く）、q=0 は かるい形（遠く・低画質）
  // 素材（つや・金属・やわらかさ・もよう）は 色から 引く（MB.mats）。b.mt を入れると それが勝つ
  function MB(q) { this.P = []; this.N = []; this.C = []; this.A = []; this.K = []; this.I = []; this.q = q == null ? 1 : q; this.mt = null; this.flat = false; this.eyes = []; }
  MB.mats = {}; MB.DEFMAT = [0.30, 0, 0.25, 0];
  const ckey = c => Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255);
  // 昔の形（三角形ごとに 3点）で 読む：試験と 飾りの 焼きこみ用
  const expand = k => function () { const o = [], S = this[k], I = this.I; for (let i = 0; i < I.length; i++) o.push(S[I[i] * 3], S[I[i] * 3 + 1], S[I[i] * 3 + 2]); if (this.props) for (const v of this.props[k.toLowerCase()]) o.push(v); return o; };
  for (const k of ['P', 'N', 'C']) Object.defineProperty(MB.prototype, k.toLowerCase(), { get: expand(k) });
  MB.prototype.matOf = function (col) { return this.mt || MB.mats[ckey(col)] || (Math.max(col[0], col[1], col[2]) > 1.3 ? [0.3, 0, 0.6, 0] : MB.DEFMAT); };
  MB.prototype.put = function (x, y, z, nx, ny, nz, col, mt, a) { const l = Math.hypot(nx, ny, nz) || 1; this.P.push(x, y, z); this.N.push(nx / l, ny / l, nz / l); this.C.push(col[0], col[1], col[2]); this.A.push(a == null ? 1 : a); this.K.push(mt[0], mt[1], mt[2], mt[3] / 8); return this.P.length / 3 - 1; };
  MB.prototype.vtx = function (p, n, c) { this.I.push(this.put(p[0], p[1], p[2], n[0], n[1], n[2], c, this.matOf(c))); };
  MB.prototype.tri = function (a, b, c, col) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], m = this.matOf(col);
    for (const q of [a, b, c]) this.I.push(this.put(q[0], q[1], q[2], n[0], n[1], n[2], col, m));
  };
  MB.prototype.quad = function (a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); };
  // 角の まるい箱：中心 (x,y,z)、大きさ w h d
  MB.prototype.box = function (x, y, z, w, h, d, col, r) {
    const X = w / 2, Y = h / 2, Z = d / 2, mn = Math.min(X, Y, Z);
    if (!this.q || mn < (this.q > 1 ? 0.02 : 0.15)) { const v = [[x - X, y - Y, z - Z], [x + X, y - Y, z - Z], [x + X, y + Y, z - Z], [x - X, y + Y, z - Z], [x - X, y - Y, z + Z], [x + X, y - Y, z + Z], [x + X, y + Y, z + Z], [x - X, y + Y, z + Z]];
      this.quad(v[4], v[5], v[6], v[7], col); this.quad(v[1], v[0], v[3], v[2], col); this.quad(v[0], v[4], v[7], v[3], col); this.quad(v[5], v[1], v[2], v[6], col); this.quad(v[3], v[7], v[6], v[2], col); this.quad(v[0], v[1], v[5], v[4], col); return; }
    const rr = r == null ? Math.min(0.07, mn * 0.34) : r, m = this.matOf(col), t = [-1, -0.5, 0.5, 1], ax = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], H = [X, Y, Z], C = [x, y, z];
    for (const [k, i, j] of ax) for (const s of [-1, 1]) { const g = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const q = [0, 0, 0], inn = [0, 0, 0], e = [0, 0, 0]; q[k] = s; e[k] = s; for (const [w2, v] of [[i, t[a]], [j, t[b]]]) { const sg = Math.sign(v); inn[w2] = sg * (H[w2] - rr); e[w2] = Math.abs(v) === 1 ? sg : 0; } inn[k] = s * (H[k] - rr); const l = Math.hypot(e[0], e[1], e[2]) || 1, n = [e[0] / l, e[1] / l, e[2] / l]; g.push(this.put(C[0] + inn[0] + n[0] * rr, C[1] + inn[1] + n[1] * rr, C[2] + inn[2] + n[2] * rr, n[0], n[1], n[2], col, m)); }
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const A = g[a * 4 + b], B = g[a * 4 + 4 + b], D = g[a * 4 + 5 + b], E2 = g[a * 4 + 1 + b]; if (s > 0) this.I.push(A, B, D, A, D, E2); else this.I.push(A, D, B, A, E2, D); } }
  };
  // 楕円体（なめらか）。近くでは 大きさに合わせて 自動で こまかくする
  MB.prototype.ell = function (x, y, z, rx, ry, rz, col, la, lo) {
    la = la || 6; lo = lo || 10; const R = Math.max(rx, ry, rz); if (this.q && !this.flat) { lo = Math.max(this.q > 1 ? lo : 8, Math.round((R < 0.045 ? 8 : R < 0.1 ? 12 : R < 0.22 ? 16 : R < 0.5 ? 24 : 34) * (this.q > 1 ? 1 : 0.62))); la = Math.max(this.q > 1 ? la : 4, Math.round(lo * 0.5)); }
    const m = this.matOf(col); if (this.flat) { const P = (i, j) => { const a = i / la * Math.PI, b = j / lo * TAU; return [x + Math.sin(a) * Math.cos(b) * rx, y + Math.cos(a) * ry, z + Math.sin(a) * Math.sin(b) * rz]; }; for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); if (i > 0) this.tri(a, d, c, col); if (i < la - 1) this.tri(a, c, b, col); } return; }
    const o = this.P.length / 3; for (let i = 0; i <= la; i++) for (let j = 0; j <= lo; j++) { const a = i / la * Math.PI, b = j / lo * TAU, nx = Math.sin(a) * Math.cos(b), ny = Math.cos(a), nz = Math.sin(a) * Math.sin(b); this.put(x + nx * rx, y + ny * ry, z + nz * rz, nx / Math.max(rx, 1e-4), ny / Math.max(ry, 1e-4), nz / Math.max(rz, 1e-4), col, m); }
    const w = lo + 1; for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) { const a = o + i * w + j, b = a + w, c = b + 1, d = a + 1; if (i > 0) this.I.push(a, d, c); if (i < la - 1) this.I.push(a, c, b); }
  };
  // ろくろ：pts=[[半径, 高さ, 色?]…]（下から上へ）。角は 点を 2つ重ねると とがる
  MB.prototype.lathe = function (x, y, z, pts, col, seg) {
    seg = seg || 24; if (this.q < 2) seg = Math.max(7, Math.round(seg * (this.q ? 0.66 : 0.4))); const n = pts.length, w = seg + 1, o = this.P.length / 3, sl = (a, b) => [b[1] - a[1], -(b[0] - a[0])];
    for (let i = 0; i < n; i++) { const p = pts[i], a = i ? sl(pts[i - 1], p) : null, b = i < n - 1 ? sl(p, pts[i + 1]) : null, u = v => { if (!v) return [0, 0]; const l = Math.hypot(v[0], v[1]); return l > 1e-9 ? [v[0] / l, v[1] / l] : [0, 0]; }, A = u(a), B = u(b); let nr = A[0] + B[0], ny = A[1] + B[1]; if (Math.hypot(nr, ny) < 1e-6) { nr = 0; ny = i ? 1 : -1; } const c = p[2] || col, m = this.matOf(c);
      for (let j = 0; j <= seg; j++) { const t = j / seg * TAU, cx = Math.cos(t), sz = Math.sin(t); this.put(x + cx * p[0], y + p[1], z + sz * p[0], cx * nr, ny, sz * nr, c, m); } }
    for (let i = 0; i < n - 1; i++) { if (Math.abs(pts[i][0] - pts[i + 1][0]) + Math.abs(pts[i][1] - pts[i + 1][1]) < 1e-6) continue; for (let j = 0; j < seg; j++) { const a = o + i * w + j, b = a + 1, c = a + w + 1, d = a + w; if (pts[i + 1][0] > 1e-6) this.I.push(a, d, c); if (pts[i][0] > 1e-6) this.I.push(a, c, b); } }
  };
  MB.prototype.cone = function (x, y, z, r, h, col, seg, r2) {
    seg = seg || 8; r2 = r2 || 0; const fl = this.flat || (seg <= 4 && Math.max(r, r2) > 0.16);
    if (fl) { for (let i = 0; i < seg; i++) { const a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU; const A = [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r], Bq = [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r], T0 = [x + Math.cos(a0) * r2, y + h, z + Math.sin(a0) * r2], T1 = [x + Math.cos(a1) * r2, y + h, z + Math.sin(a1) * r2];
      if (r2 > 0) { this.quad(Bq, A, T0, T1, col); this.tri([x, y + h, z], T1, T0, col); this.tri([x, y, z], A, Bq, col); } else { this.tri(Bq, A, [x, y + h, z], col); this.tri([x, y, z], A, Bq, col); } } return; }
    const R = Math.max(r, r2), sg = this.q ? Math.max(seg, R < 0.06 ? 8 : R < 0.2 ? 14 : R < 0.5 ? 22 : 32) : seg, q0 = this.q; const k = q0 ? Math.min(0.035, Math.min(r, h) * 0.2, (r2 || r) * 0.3) : 0, k2 = q0 && r2 > 0.05 ? Math.min(0.035, Math.min(r2, h) * 0.2) : 0, sl = (r2 - r) / (h || 1e-6), pr = [[0, 0], [Math.max(r - k, 0), 0], [Math.max(r - k, 0), 0]];
    if (k) pr.push([r + sl * k, k]); else pr.push([r, 0]); if (r2 > 0.004) { if (k2) pr.push([r2 - sl * k2, h - k2], [r2 - k2, h], [r2 - k2, h]); else pr.push([r2, h], [r2, h]); pr.push([0, h]); } else pr.push([0, h]);
    this.q = 2; this.lathe(x, y, z, pr, col, q0 === 1 ? Math.max(seg, Math.round(sg * 0.62)) : sg); this.q = q0;
  };
  // 星形：近くでは ふっくらした星、遠くでは 10枚の板
  MB.prototype.star = function (x, y, z, ro, ri, t, col, col2) {
    if (this.q) { const na = this.q > 1 ? 60 : 40, nr = this.q > 1 ? 7 : 4, m = this.matOf(col), F = (s, a) => { const k = 0.5 + 0.5 * Math.cos(5 * (a - Math.PI / 2)), R = ri * 1.02 + (ro * 1.05 - ri * 1.02) * Math.pow(k, 0.95), rr = R * s, th = t * 1.55 * Math.sqrt(Math.max(0, 1 - Math.pow(s, 2.6))) * (0.62 + 0.38 * (1 - s)); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr, th]; };
      for (const sg of [1, -1]) { const o = this.P.length / 3; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const s = Math.sin(i / nr * Math.PI / 2), a = j / na * TAU, e = 0.012, p = F(s, a), q = F(Math.min(1, s + e), a), q0 = F(Math.max(0, s - e), a), u = F(Math.max(s, 0.02), a + e), v = F(Math.max(s, 0.02), a - e), n = cross([q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]], [u[0] - v[0], u[1] - v[1], u[2] - v[2]]), c = col2 ? mix(col2, col, clamp(s * 1.5 - 0.2, 0, 1)) : col; if (i === nr) { n[0] = Math.cos(a) * 0.9 + n[0] * 9; n[1] = Math.sin(a) * 0.9 + n[1] * 9; n[2] = 0.05; } if (!i) { n[0] = n[1] = 0; n[2] = 1; } this.put(p[0], p[1], z + p[2] * sg, n[0], n[1], n[2] * sg, c, m); }
        const w = na + 1; for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = o + i * w + j, b = a + 1, c = a + w + 1, d = a + w; if (sg > 0) { this.I.push(a, d, c); if (i) this.I.push(a, c, b); } else { this.I.push(a, c, d); if (i) this.I.push(a, b, c); } } } return; }
    const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, r = i % 2 ? ri : ro; pts.push([x + Math.cos(a) * r, y - Math.sin(a) * r]); }
    for (let i = 0; i < 10; i++) { const a = pts[i], b = pts[(i + 1) % 10]; const cc = i % 2 ? col2 || col : col;
      this.tri([x, y, z + t], [b[0], b[1], z], [a[0], a[1], z], cc); this.tri([x, y, z - t], [a[0], a[1], z], [b[0], b[1], z], cc); }
  };
  MB.prototype.ring = function (x, y, z, R, r, col, seg, tube) { // 軸 z のわっか（太さ r）
    seg = seg || 20; tube = tube || 6; if (this.q) { const d = this.q > 1 ? 1 : R > 0.7 ? 0.85 : 0.62; seg = Math.max(d < 1 ? 12 : seg, Math.round((R < 0.2 ? 18 : R < 0.7 ? 32 : 52) * d)); tube = d < 1 ? 6 : Math.max(tube, r < 0.03 ? 6 : 10); } else tube = Math.min(tube, 5); const m = this.matOf(col), o = this.P.length / 3;
    for (let i = 0; i <= seg; i++) for (let j = 0; j <= tube; j++) { const a = i / seg * TAU, b = j / tube * TAU, cx = Math.cos(a), sy = Math.sin(a), k = R + Math.cos(b) * r; this.put(x + cx * k, y + sy * k, z + Math.sin(b) * r, cx * Math.cos(b), sy * Math.cos(b), Math.sin(b), col, m); }
    const w = tube + 1; for (let i = 0; i < seg; i++) for (let j = 0; j < tube; j++) { const a = o + i * w + j, b = a + w, c = b + 1, d = a + 1; this.I.push(a, b, c, a, c, d); }
  };
  // くだ：点の列 pts=[[x,y,z,太さ]…] を なめらかに つなぐ（しっぽ・つの・つる）
  MB.prototype.tube = function (pts, col, seg, fl) {
    seg = seg || 8; if (this.q) { const kk = this.q > 1 ? 4 : 2; seg = this.q > 1 ? Math.max(seg, 12) : Math.max(6, Math.round(Math.max(seg, 12) * 0.62)); const o2 = [], n0 = pts.length; for (let i = 0; i < n0 - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n0 - 1, i + 2)]; for (let k = 0; k < kk; k++) { const t = k / kk, t2 = t * t, t3 = t2 * t; o2.push([0, 1, 2, 3].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } o2.push(pts[n0 - 1]); pts = o2; }
    const m = this.matOf(col), n = pts.length, o = this.P.length / 3; let u = null; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); if (!u) u = norm(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); u = norm([u[0] - t[0] * dot(u, t), u[1] - t[1] * dot(u, t), u[2] - t[2] * dot(u, t)]); const v = cross(t, u), r = Math.max(0.001, pts[i][3]);
      for (let j = 0; j <= seg; j++) { const w = j / seg * TAU, c = Math.cos(w), s = Math.sin(w) * (fl || 1), d = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; this.put(pts[i][0] + d[0] * r, pts[i][1] + d[1] * r, pts[i][2] + d[2] * r, d[0], d[1], d[2], col, m); } }
    const w = seg + 1; for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = o + i * w + j, b = a + w, c = b + 1, d = a + 1; this.I.push(a, d, c, a, c, b); }
    for (const [i, s] of [[0, -1], [n - 1, 1]]) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], t = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), k = this.put(pts[i][0] + t[0] * s * pts[i][3] * 0.5, pts[i][1] + t[1] * s * pts[i][3] * 0.5, pts[i][2] + t[2] * s * pts[i][3] * 0.5, t[0] * s, t[1] * s, t[2] * s, col, m); for (let j = 0; j < seg; j++) { const q = o + i * w + j; if (s > 0) this.I.push(q, q + 1, k); else this.I.push(q, k, q + 1); } }
  };
  // 目の場所だけ おぼえる（近くでは 別の部品として描き、まばたきと 目線を つける）
  MB.prototype.eye = function (x, y, z, s) { this.eyes.push([x, y, z, s]); if (!this.q) { this.ell(x, y, z, 0.115 * s, 0.145 * s, 0.07 * s, [1, 1, 1], 4, 8); this.ell(x, y - 0.02 * s, z + 0.05 * s, 0.055 * s, 0.075 * s, 0.035 * s, [0.114, 0.102, 0.2], 3, 6); } };
  const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const hash3 = (x, y, z) => { let h = Math.imul(Math.floor(x) | 0, 374761393) ^ Math.imul(Math.floor(y) | 0, 668265263) ^ Math.imul(Math.floor(z) | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vnoise = (x, y, z) => { const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, s = t => t * t * (3 - 2 * t), u = s(fx), v = s(fy), w = s(fz), L = (a, b, t) => a + (b - a) * t, H = (a, b, c) => hash3(ix + a, iy + b, iz + c);
    return L(L(L(H(0, 0, 0), H(1, 0, 0), u), L(H(0, 1, 0), H(1, 1, 0), u), v), L(L(H(0, 0, 1), H(1, 0, 1), u), L(H(0, 1, 1), H(1, 1, 1), u), v), w); };
  // 星の表面の色（地面の種類ごと）：a ふつう・b くらい所・c 明るい所・d とくべつ（ひび・溝・あわ・溶岩）
  const PAL = {
    grass: { a: '#62b850', b: '#3a8f42', c: '#a6da62', d: '#fff2b0' }, moss: { a: '#3f9f7c', b: '#226a54', c: '#8fdca8', d: '#ffb8d4' },
    ice: { a: '#a9daf4', b: '#6db3e2', c: '#f2fbff', d: '#e6fbff' }, stone: { a: '#8f8da0', b: '#5c5a70', c: '#c4c2d0', d: '#44425a' },
    lava: { a: '#4a2a26', b: '#261414', c: '#7d4a3a', d: '#ff8a2a' }, metal: { a: '#8f9cb8', b: '#4c5874', c: '#dfe7f5', d: '#8af0ff' },
    shadow: { a: '#1c1f40', b: '#12142c', c: '#2a2e58', d: '#3a4070' }, dusk: { a: '#5d4c8e', b: '#35295e', c: '#8f79c6', d: '#e2b4ff' }, star: { a: '#e8c45c', b: '#a8742c', c: '#fff0b0', d: '#fffbe0' },
    crystal: { a: '#8f72dc', b: '#5442b0', c: '#d6c6ff', d: '#9ff4ff' },
    water: { a: '#2fa6d8', b: '#0f63a8', c: '#8fe6f4', d: '#f4ffff' }, ruin: { a: '#c2a878', b: '#8c7550', c: '#e6d2a2', d: '#54422c' }, gear: { a: '#b48f4a', b: '#66491f', c: '#eccb82', d: '#3e2c14' },
    chess: { a: '#efe4cc', b: '#38303f', c: '#fffaf0', d: '#8a6232' }, felt: { a: '#2f8f5a', b: '#1c5f3c', c: '#5cb880', d: '#f0c860' }, tile: { a: '#ece8d4', b: '#c9c6ac', c: '#fffdf2', d: '#2f8f62' },
    sand: { a: '#e2bf7e', b: '#b98d4e', c: '#fae6b4', d: '#ffffff' }, candy: { a: '#ff9ccb', b: '#fff2f6', c: '#ffc6e2', d: '#7fdcf6' },
    bark: { a: '#9a6a42', b: '#5a3a26', c: '#cfa070', d: '#7ab04a' }, stage: { a: '#a8683c', b: '#5c3322', c: '#dba064', d: '#3a1f16' }, spot: { a: '#ffe49a', b: '#d8a04a', c: '#fff8dc', d: '#fff2b8' },
    onsen: { a: '#63c6bc', b: '#2f93a0', c: '#c4f2e2', d: '#f6fff8' }, snow: { a: '#dfeaf6', b: '#a8c0de', c: '#ffffff', d: '#ffffff' }, wall: { a: '#a8d4c6', b: '#7fb4a8', c: '#f6f0dc', d: '#ee8f88' },
    quilt: { a: '#e88f7a', b: '#5f86b8', c: '#fbe7b4', d: '#ffffff' }, jelly: { a: '#ff8a7a', b: '#d8485a', c: '#ffd0b0', d: '#fff4e4' }, velvet: { a: '#a82c3c', b: '#4e101f', c: '#e05a5e', d: '#ffd27a' },
    paper: { a: '#ecdcb8', b: '#c9ae80', c: '#fdf6e2', d: '#e0906a' }, cardr: { a: '#c8343c', b: '#8f1c2c', c: '#e8605a', d: '#ffd890' }, cardb: { a: '#34549e', b: '#1c2c66', c: '#6088d0', d: '#e4ecff' },
    moonr: { a: '#b8b4c8', b: '#77728f', c: '#f2ecdc', d: '#ffe6a0' }, roof: { a: '#3f6c84', b: '#22384e', c: '#7eaabe', d: '#16222e' }, canal: { a: '#7f9a98', b: '#46605f', c: '#c0d2c8', d: '#5a8a4a' },
    brick: { a: '#c4714e', b: '#8a4434', c: '#f0d8b4', d: '#d8c2a0' }, tent: { a: '#e8505a', b: '#b82c44', c: '#fff4e0', d: '#ffd27a' }, board: { a: '#2f6a56', b: '#1c453a', c: '#6f9c88', d: '#f4f4e8' }, chalk: { a: '#f2ece0', b: '#cfc6bc', c: '#ffffff', d: '#ff9ab5' },
  };
  // 大きな むら：もようの 1まいより ずっと大きい 色のうつりかわり（同じ絵の くりかえしに 見えないように）。[r,g,b,陰]
  function macro(surf, p, n, b) {
    const k = 0.9 / Math.max(2.4, Math.sqrt(b.sz)), a = vnoise(p[0] * k + 3, p[1] * k + 9, p[2] * k), c = vnoise(p[0] * k * 2.7 + 40, p[1] * k * 2.7, p[2] * k * 2.7 + 11), s = clamp((a - 0.5) * 1.7 + 0.5, 0, 1); let o;
    switch (surf) {
      case 'grass': o = mix([0.80, 0.94, 0.86], [1.14, 1.06, 0.78], s); break; case 'moss': o = mix([0.82, 0.9, 1.02], [1.08, 1.08, 0.86], s); break;
      case 'ice': o = mix([0.86, 0.95, 1.05], [1.04, 1.03, 1.0], s); break; case 'stone': o = mix([0.88, 0.88, 1.02], [1.1, 1.04, 0.96], s); break;
      case 'dusk': o = mix([0.84, 0.86, 1.08], [1.16, 0.96, 1.06], s); break; case 'sand': o = mix([0.95, 0.88, 0.82], [1.06, 1.04, 1.0], s); break;
      case 'water': o = mix([0.78, 0.9, 0.98], [1.06, 1.1, 1.0], s); break; case 'crystal': o = mix([0.86, 0.94, 1.12], [1.14, 0.92, 1.04], s); break;
      case 'bark': o = mix([0.86, 0.92, 0.88], [1.12, 1.04, 0.92], s); break; case 'snow': o = mix([0.9, 0.96, 1.05], [1.04, 1.02, 1.0], s); break; case 'onsen': o = mix([0.84, 0.94, 1.0], [1.08, 1.06, 0.98], s); break; case 'stage': o = mix([0.88, 0.86, 0.9], [1.08, 1.02, 0.96], s); break;
      case 'ruin': o = mix([0.90, 0.94, 0.88], [1.08, 1.02, 0.96], s); break; case 'star': o = mix([0.98, 0.88, 0.84], [1.05, 1.05, 1.0], s); break;
      default: o = mix([0.93, 0.93, 0.96], [1.05, 1.04, 1.02], s);
    }
    const q = 0.94 + c * 0.12; let e = 1; if (b.k !== 's') { const m = Math.max(Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])); if (b.k === 'b' && m < 0.98) e = 1.12; if (b.k === 'y' && Math.abs(n[1]) > 0.05 && Math.abs(n[1]) < 0.98) e = 1.12; } // ふちは 少し 明るく（足場の はしが ひと目で わかる）
    return [o[0] * q * e, o[1] * q * e, o[2] * q * e, 0.9 + 0.1 * a];
  }
  // 星1つの メッシュ。lod：0 遠く 1 ふつう 2 すぐ近く
  function bodyMesh(E, b, L, lod) {
    lod = lod == null ? 1 : lod; const mb = new MB(lod ? 1 : 0), W = [1, 1, 1, 0], v = (x, y, z, n) => { const m = macro(b.surf, [x, y, z], n, b); return mb.put(x, y, z, n[0], n[1], n[2], m, W, m[3]); };
    if (b.k === 's' || b.k === 'b') {
      let N, T; if (b.k === 's') { N = clamp(Math.round(b.r * (lod === 2 ? 2.6 : lod ? 1.9 : 1.1)), lod === 2 ? 14 : lod ? 9 : 4, [8, 13, 26][lod]); T = []; for (let i = 0; i <= N; i++) T.push(Math.tan((i / N * 2 - 1) * Math.PI / 4)); }
      const h = b.h, thin = !lod && (b.surf === 'chalk' || b.lite), rr = thin ? 0 : b.rr || 0.0001, ar = thin ? 0 : lod === 2 ? 4 : lod && b.surf !== 'chalk' && !b.lite ? 2 : 1 /* 絵の ますは 100まい いじょう ならぶので 角を かるく */, ts = k => { const o = [], c = h[k] - rr, n = clamp(Math.round(h[k] * (lod ? 0.5 : 0.25)), 1, lod === 2 ? 8 : b.lite ? 1 : 4); for (let i = ar; i > 0; i--) o.push([-1, i / ar]); for (let i = 0; i <= n; i++) o.push([0, (i / n * 2 - 1) * c]); for (let i = 1; i <= ar; i++) o.push([1, i / ar]); return o; };
      for (const [k, i, j] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) { const U = b.k === 's' ? T : ts(i), Vv = b.k === 's' ? T : ts(j); for (const s of [-1, 1]) { const o = mb.P.length / 3; for (const u of U) for (const w of Vv) {
        if (b.k === 's') { const q = [0, 0, 0]; q[k] = s; q[i] = u; q[j] = w; const n = norm(q); v(n[0] * b.r, n[1] * b.r, n[2] * b.r, n); }
        else { const c = [0, 0, 0], e = [0, 0, 0]; c[k] = s * (h[k] - rr); e[k] = 1; e[k] = s; for (const [x, t] of [[i, u], [j, w]]) { if (t[0]) { c[x] = t[0] * (h[x] - rr); e[x] = t[0] * Math.tan(t[1] * Math.PI / 4); } else c[x] = t[1]; } const n = norm(e); v(c[0] + n[0] * rr, c[1] + n[1] * rr, c[2] + n[2] * rr, n); } }
        const w = Vv.length; for (let a = 0; a < U.length - 1; a++) for (let c = 0; c < w - 1; c++) { const A = o + a * w + c, B = A + w, D = B + 1, E2 = A + 1; if (s > 0) mb.I.push(A, B, D, A, D, E2); else mb.I.push(A, D, B, A, E2, D); } } }
    } else if (b.k === 'h') { // からっぽの 玉：そとの まる → ふち → 内がわ
      const seg = [16, 34, 56][lod], n = [8, 15, 24][lod], nr = [2, 5, 8][lod], pe = Math.PI - Math.atan2(b.sa, b.ca), pr = [], ro = b.r + b.th, ri = b.r - b.th; for (let i = 0; i <= n; i++) { const a = pe * i / n; pr.push([Math.sin(a) * ro, -Math.cos(a) * ro, Math.sin(a), -Math.cos(a)]); } for (let i = 1; i < nr; i++) { const q = i / nr * Math.PI, nx = Math.cos(q) * Math.sin(pe) + Math.sin(q) * Math.cos(pe), ny = -Math.cos(q) * Math.cos(pe) + Math.sin(q) * Math.sin(pe); pr.push([Math.sin(pe) * b.r + nx * b.th, -Math.cos(pe) * b.r + ny * b.th, nx, ny]); } for (let i = n; i >= 0; i--) { const a = pe * i / n; pr.push([Math.sin(a) * ri, -Math.cos(a) * ri, -Math.sin(a), Math.cos(a)]); }
      for (const q of pr) for (let j = 0; j <= seg; j++) { const t = j / seg * TAU, c = Math.cos(t), s = Math.sin(t); v(c * q[0], q[1], s * q[0], [c * q[2], q[3], s * q[2]]); } const w = seg + 1; for (let i = 0; i < pr.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * w + j, c = a + w + 1, d = a + w; if (pr[i + 1][0] > 1e-6) mb.I.push(a, d, c); if (pr[i][0] > 1e-6) mb.I.push(a, c, a + 1); }
    } else { // 筒・カプセル：横から見た形を ぐるっと まわす
      const pr = [], rr = b.k === 'y' ? b.rr || 0.0001 : b.r, seg = lod === 2 ? clamp(Math.round(b.r * 10), 28, 56) : lod ? clamp(Math.round(b.r * 6), 22, 32) : clamp(Math.round(b.r * 4), 9, 16), ar = b.k === 'y' ? (lod === 2 ? 5 : lod ? 3 : 1) : (lod === 2 ? 10 : lod ? 6 : 3), hh = b.k === 'y' ? b.hh - rr : b.hl, R0 = b.k === 'y' ? b.r - rr : 0, nr = lod === 2 ? 4 : lod ? 2 : 1, nh = clamp(Math.round(hh * (lod ? 0.6 : 0.3)), 1, lod === 2 ? 12 : 6);
      if (R0 > 0) for (let i = 0; i < nr; i++) pr.push([R0 * i / nr, -hh - rr, 0, -1]); for (let i = 0; i <= ar; i++) { const a = i / ar * Math.PI / 2; pr.push([R0 + Math.sin(a) * rr, -hh - Math.cos(a) * rr, Math.sin(a), -Math.cos(a)]); } for (let i = 1; i < nh; i++) pr.push([R0 + rr, -hh + 2 * hh * i / nh, 1, 0]); for (let i = ar; i >= 0; i--) { const a = i / ar * Math.PI / 2; pr.push([R0 + Math.sin(a) * rr, hh + Math.cos(a) * rr, Math.sin(a), Math.cos(a)]); } if (R0 > 0) for (let i = nr - 1; i >= 0; i--) pr.push([R0 * i / nr, hh + rr, 0, 1]);
      for (const q of pr) for (let j = 0; j <= seg; j++) { const t = j / seg * TAU, c = Math.cos(t), s = Math.sin(t); v(c * q[0], q[1], s * q[0], [c * q[2], q[3], s * q[2]]); }
      const w = seg + 1; for (let i = 0; i < pr.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * w + j, c = a + w + 1, d = a + w; if (pr[i + 1][0] > 1e-6) mb.I.push(a, d, c); if (pr[i][0] > 1e-6) mb.I.push(a, c, a + 1); }
    }
    const pm = new MB(lod === 2 ? 1 : 0); if (b.k === 's') addProps(pm, b, L, lod); else if (b.k === 'y' && b.r >= 2.8 && lod && !b.m && b.g !== 0) addRim(pm, b, L, lod); if (b.ring) addRing(pm, b); if (pm.I.length) mb.props = pm; return mb;
  }
  // 小さな飾り（木・草・キャンディ・氷の結晶・サンゴ・遺跡の柱）。ものの近くには置かない。sw：風にゆれる（高いところほど）
  function addTo(mb, fn, pos, u, seed, sw, sc) {
    const t = new MB(mb.q); fn(t, seed); const a = norm(cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), c = cross(u, a), ang = seed * 6.283, ca = Math.cos(ang) * sc, sa = Math.sin(ang) * sc;
    const X = [a[0] * ca + c[0] * sa, a[1] * ca + c[1] * sa, a[2] * ca + c[2] * sa], Z = [c[0] * ca - a[0] * sa, c[1] * ca - a[1] * sa, c[2] * ca - a[2] * sa], U = [u[0] * sc, u[1] * sc, u[2] * sc], o = mb.P.length / 3;
    for (let i = 0; i < t.P.length; i += 3) { const x = t.P[i], y = t.P[i + 1], z = t.P[i + 2], nx = t.N[i], ny = t.N[i + 1], nz = t.N[i + 2], k = i / 3; mb.put(pos[0] + X[0] * x + U[0] * y + Z[0] * z, pos[1] + X[1] * x + U[1] * y + Z[1] * z, pos[2] + X[2] * x + U[2] * y + Z[2] * z, X[0] * nx + U[0] * ny + Z[0] * nz, X[1] * nx + U[1] * ny + Z[1] * nz, X[2] * nx + U[2] * ny + Z[2] * nz, [t.C[i], t.C[i + 1], t.C[i + 2]], [t.K[k * 4], t.K[k * 4 + 1], t.K[k * 4 + 2], t.K[k * 4 + 3] * 8], 1 - clamp(y * sw, 0, 0.9)); }
    for (const i of t.I) mb.I.push(o + i);
  }
  const LEAF = [0.12, 0, 0.9, 4], BARK = [0.1, 0, 0.1, 2], ROCK = [0.18, 0, 0.05, 3], GLASSY = [0.9, 0.1, 0.4, 0], GLOSS = [0.75, 0, 0.5, 0], BRASS = [0.68, 0.9, 0, 5], SOFT = [0.1, 0, 0.8, 0];
  const mt = (t, m, f) => { t.mt = m; f(); t.mt = null; };
  // 草の ひとたば：先のほそい 葉を おうぎ形に
  const tuft = (n, h, c0, c1) => (t, sd) => mt(t, LEAF, () => { for (let i = 0; i < n; i++) { const a = i / n * TAU + sd * 5, hh = h * (0.7 + ((i * 7 + (sd * 13 | 0)) % 5) * 0.12), l = 0.10 + (i % 3) * 0.05, w = 0.035, cx = Math.cos(a), cz = Math.sin(a), px = -cz * w, pz = cx * w, B = [cx * 0.05, 0, cz * 0.05], Md = [cx * (0.05 + l * 0.35), hh * 0.6, cz * (0.05 + l * 0.35)], T = [cx * (0.05 + l * 1.4), hh, cz * (0.05 + l * 1.4)], m = t.matOf(c0), n2 = [cx * 0.4, 0.9, cz * 0.4];
    const q = (p, sx, c) => t.put(p[0] + px * sx, p[1], p[2] + pz * sx, n2[0], n2[1], n2[2], c, m), v = [q(B, 1, c0), q(B, -1, c0), q(Md, 0.8, mix(c0, c1, 0.6)), q(Md, -0.8, mix(c0, c1, 0.6)), q(T, 0, c1)]; t.I.push(v[0], v[1], v[2], v[1], v[3], v[2], v[2], v[3], v[4]); } });
  const petal = (c, y) => t => mt(t, SOFT, () => { t.cone(0, 0, 0, 0.018, y, hex('#3f9048'), 4, 0.014); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; t.ell(Math.cos(a) * 0.085, y + 0.02, Math.sin(a) * 0.085, 0.07, 0.022, 0.055, c, 3, 6); } t.ell(0, y + 0.035, 0, 0.045, 0.035, 0.045, hex('#ffd24a'), 3, 6); });
  const gem = (cols, n) => t => mt(t, GLASSY, () => { t.flat = true; for (let i = 0; i < n; i++) { const a = i * 2.1, r = i ? 0.2 : 0, h = i ? 0.45 + (i % 3) * 0.22 : 1.1; t.cone(Math.cos(a) * r, -0.05, Math.sin(a) * r, i ? 0.10 : 0.15, h * 0.75, cols[i % cols.length], 6, i ? 0.12 : 0.18); t.cone(Math.cos(a) * r, h * 0.75 - 0.05, Math.sin(a) * r, i ? 0.12 : 0.18, h * 0.3, cols[(i + 1) % cols.length], 6, 0); } t.flat = false; });
  // [形, ゆれ, 大きさ, かず（多く出したい割合）]
  const PROPS = {
    grass: [[tuft(9, 0.42, hex('#3f9040'), hex('#b4e86a')), 0.5, 1, 6], [petal(hex('#ffffff'), 0.34), 0.5, 1, 1], [petal(hex('#ff9ac0'), 0.3), 0.5, 1.1, 1], [t => { mt(t, BARK, () => { t.lathe(0, 0, 0, [[0.2, -0.05], [0.12, 0.12], [0.085, 0.5], [0.1, 0.9]], hex('#7a4e2c'), 10); }); mt(t, LEAF, () => { t.ell(0, 1.12, 0, 0.56, 0.48, 0.56, hex('#46a04c'), 4, 7); t.ell(0.26, 1.42, 0.1, 0.38, 0.34, 0.38, hex('#74c85c'), 4, 7); t.ell(-0.25, 1.36, -0.08, 0.34, 0.3, 0.34, hex('#58b450'), 4, 7); }); }, 0.04, 1, 1.4]],
    moss: [[tuft(8, 0.34, hex('#2c7a60'), hex('#a0ecc0')), 0.5, 1, 5], [t => { mt(t, BARK, () => t.cone(0, 0, 0, 0.1, 0.5, hex('#6a4a30'), 6, 0.07)); mt(t, LEAF, () => { for (let i = 0; i < 3; i++) t.lathe(0, 0.36 + i * 0.32, 0, [[0, 0.02], [0.5 - i * 0.13, 0], [0.52 - i * 0.13, 0.05], [0.14 - i * 0.03, 0.42], [0, 0.46]], mix(hex('#257a5c'), hex('#58c092'), i / 2), 14); }); }, 0.04, 1, 1.6], [t => { mt(t, SOFT, () => { t.cone(0, 0, 0, 0.06, 0.22, hex('#f4ead0'), 6, 0.05); t.ell(0, 0.25, 0, 0.19, 0.12, 0.19, hex('#f08aa8'), 5, 10); }); }, 0, 1, 1]],
    candy: [[t => { mt(t, GLOSS, () => { t.cone(0, 0, 0, 0.045, 1.0, hex('#ffffff'), 8, 0.045); t.ell(0, 1.15, 0, 0.38, 0.38, 0.1, hex('#ff5f9a'), 5, 12); for (const s of [-1, 1]) { t.ring(0, 1.15, s * 0.075, 0.25, 0.035, hex('#ffe0ee'), 16, 5); t.ring(0, 1.15, s * 0.095, 0.11, 0.03, hex('#ffe0ee'), 12, 5); } }); }, 0.03, 1, 1.5], [t => mt(t, GLOSS, () => { t.lathe(0, 0, 0, [[0, 0], [0.3, 0], [0.35, 0.1], [0.32, 0.36], [0.18, 0.52], [0, 0.56]], hex('#8fe0ff'), 20); t.ell(0, 0.6, 0, 0.11, 0.1, 0.11, hex('#ff6f91'), 4, 8); }), 0, 1, 1], [t => mt(t, GLOSS, () => { t.cone(0, 0, 0, 0.1, 0.28, hex('#fff0c0'), 8, 0.08); t.lathe(0, 0.24, 0, [[0, 0.03], [0.4, 0], [0.45, 0.06], [0.34, 0.24], [0, 0.32]], hex('#ff8fc0'), 20); for (let i = 0; i < 5; i++) t.ell(Math.cos(i * 1.26) * 0.26, 0.45, Math.sin(i * 1.26) * 0.26, 0.05, 0.03, 0.05, hex('#fff6f0'), 3, 6); }), 0, 1, 1]],
    ice: [[gem([hex('#c8ecff'), hex('#9ad8fa'), hex('#eafaff')], 5), 0, 1, 2], [t => mt(t, SOFT, () => { t.ell(0, 0.04, 0, 0.55, 0.16, 0.42, hex('#f4fbff'), 4, 9); t.ell(0.3, 0.05, 0.12, 0.3, 0.2, 0.3, hex('#ffffff'), 4, 8); }), 0, 1, 1.4]],
    stone: [[t => mt(t, ROCK, () => { t.ell(0, 0.1, 0, 0.36, 0.24, 0.3, hex('#8c8a9e'), 4, 7); t.ell(0.3, 0.06, 0.12, 0.2, 0.15, 0.18, hex('#a4a2b4'), 4, 7); t.ell(-0.22, 0.04, 0.22, 0.13, 0.1, 0.14, hex('#76748a'), 3, 6); }), 0, 1, 1]],
    water: [[t => mt(t, SOFT, () => { const c = hex('#ff8f7c'); t.tube([[0, 0, 0, 0.09], [0, 0.3, 0.02, 0.07], [0.02, 0.6, 0, 0.055]], c, 6); t.tube([[0, 0.25, 0, 0.06], [0.2, 0.45, 0, 0.05], [0.24, 0.72, 0.02, 0.04]], c, 6); t.tube([[0, 0.32, 0, 0.055], [-0.18, 0.5, 0.05, 0.05], [-0.2, 0.78, 0.04, 0.04]], c, 6); for (const q of [[0.02, 0.64, 0], [0.24, 0.75, 0.02], [-0.2, 0.81, 0.04]]) t.ell(q[0], q[1], q[2], 0.06, 0.06, 0.06, hex('#ffd0c4'), 4, 7); }), 0.06, 1, 1.4], [t => mt(t, LEAF, () => { for (let i = 0; i < 4; i++) { const a = i * 1.7, h = 0.6 + (i % 3) * 0.22; t.tube([[Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08, 0.05], [Math.cos(a) * 0.12, h * 0.4, Math.sin(a) * 0.16, 0.06], [Math.cos(a) * 0.02, h * 0.75, Math.sin(a) * 0.1, 0.045], [Math.cos(a) * 0.14, h, Math.sin(a) * 0.12, 0.01]], mix(hex('#2f9a86'), hex('#8fe8c0'), i / 4), 6, 0.35); } }), 0.35, 1, 1.6], [t => mt(t, GLOSS, () => { t.lathe(0, 0.02, 0, [[0, 0], [0.2, 0.02], [0.26, 0.12], [0.16, 0.26], [0, 0.3]], hex('#ffe2c0'), 16); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; t.ell(Math.cos(a) * 0.15, 0.2, Math.sin(a) * 0.15, 0.03, 0.03, 0.03, hex('#ff9a8a'), 3, 6); } }), 0, 1, 0.8]],
    ruin: [[t => mt(t, ROCK, () => { const c = hex('#d2bd8c'); t.box(0, 0.08, 0, 0.98, 0.2, 0.98, hex('#ab9566')); t.lathe(0, 0.16, 0, [[0.42, 0], [0.42, 0.1], [0.34, 0.16], [0.31, 1.5], [0.36, 1.56], [0.42, 1.64], [0.42, 1.64], [0, 1.64]], c, 18); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; t.cone(Math.cos(a) * 0.315, 0.34, Math.sin(a) * 0.315, 0.045, 1.28, c, 5, 0.04); } t.box(0, 1.88, 0, 0.98, 0.2, 0.98, hex('#ab9566')); }), 0, 1, 1], [t => mt(t, ROCK, () => { t.lathe(0, 0, 0, [[0.42, 0], [0.4, 0.12], [0.33, 0.16], [0.31, 0.62], [0.22, 0.74], [0, 0.7]], hex('#c4ae7e'), 18); t.box(0.52, 0.12, 0.2, 0.34, 0.24, 0.4, hex('#a89264')); }), 0, 1, 1], [t => { mt(t, ROCK, () => { t.box(0, 0.14, 0, 0.72, 0.3, 0.5, hex('#b09a6c')); t.box(0.08, 0.4, 0.02, 0.44, 0.24, 0.36, hex('#c2ac7c')); }); tuft(6, 0.3, hex('#6a7a34'), hex('#c8cc70'))(t, 0.3); }, 0, 1, 1]],
    dusk: [[t => mt(t, BARK, () => { const c = hex('#3c3160'); t.tube([[0, -0.05, 0, 0.12], [0.03, 0.4, 0.02, 0.08], [-0.04, 0.8, 0, 0.06], [0.05, 1.2, 0.04, 0.03]], c, 7); t.tube([[-0.02, 0.62, 0, 0.05], [0.24, 0.86, 0.04, 0.035], [0.32, 1.1, 0, 0.012]], c, 6); t.tube([[0, 0.74, 0, 0.045], [-0.26, 0.98, 0.06, 0.03], [-0.3, 1.2, 0.1, 0.012]], c, 6); }), 0.02, 1, 1.2], [t => { mt(t, SOFT, () => { t.cone(0, 0, 0, 0.05, 0.3, hex('#d8ccf4'), 6, 0.04); t.lathe(0, 0.24, 0, [[0, 0.02], [0.2, 0], [0.22, 0.05], [0.12, 0.17], [0, 0.2]], [1.3, 0.85, 1.75], 16); t.cone(0.18, 0, 0.1, 0.035, 0.18, hex('#d8ccf4'), 6, 0.03); t.lathe(0.18, 0.15, 0.1, [[0, 0.01], [0.12, 0], [0.13, 0.03], [0, 0.12]], [1.1, 0.8, 1.6], 12); }); }, 0, 1, 1.4], [tuft(7, 0.36, hex('#3a2c66'), hex('#a48ae0')), 0.5, 1, 3]],
    star: [[t => { mt(t, [0.6, 0.6, 0.2, 0], () => { t.star(0, 0.62, 0, 0.42, 0.2, 0.09, hex('#ffd85a'), hex('#fff6c8')); t.cone(0, 0, 0, 0.035, 0.45, hex('#c89a40'), 6, 0.03); }); }, 0.05, 1, 1], [gem([hex('#fff0b0'), hex('#ffd070'), hex('#fffbe4')], 4), 0, 0.8, 1]],
    crystal: [[gem([hex('#b49af4'), hex('#8fe8fa'), hex('#e0d2ff')], 6), 0, 1.15, 1.4], [gem([hex('#8fe8fa'), hex('#d8f8ff'), hex('#b49af4')], 3), 0, 0.8, 1]],
    gear: [[t => mt(t, BRASS, () => { t.cone(0, 0, 0, 0.1, 0.55, hex('#8c7340'), 8, 0.08); t.lathe(0, 0.5, 0, [[0, 0], [0.24, 0], [0.24, 0.12], [0, 0.12]], hex('#d8b060'), 20); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; t.box(Math.cos(a) * 0.27, 0.56, Math.sin(a) * 0.27, 0.09, 0.11, 0.09, hex('#b48f4a')); } t.ell(0, 0.64, 0, 0.08, 0.07, 0.08, hex('#fff0b8'), 4, 8); }), 0, 1, 1]],
    bark: [[tuft(8, 0.36, hex('#6a8a34'), hex('#d8d060')), 0.5, 1, 4], [t => { mt(t, SOFT, () => { t.cone(0, 0, 0, 0.07, 0.22, hex('#f4ead0'), 7, 0.055); t.lathe(0, 0.18, 0, [[0, 0.02], [0.22, 0], [0.24, 0.05], [0.13, 0.17], [0, 0.2]], hex('#d8542e'), 12); t.cone(0.22, 0, 0.1, 0.045, 0.13, hex('#f4ead0'), 6, 0.04); t.lathe(0.22, 0.11, 0.1, [[0, 0.01], [0.13, 0], [0.14, 0.03], [0, 0.12]], hex('#e8883a'), 10); }); }, 0, 1, 1.2], [t => mt(t, LEAF, () => { const c = ['#d8702a', '#e8a83a', '#b8482a']; for (let i = 0; i < 6; i++) { const a = i * 2.4, r = 0.12 + i * 0.05; t.ell(Math.cos(a) * r, 0.03 + (i % 3) * 0.02, Math.sin(a) * r, 0.11, 0.02, 0.07, hex(c[i % 3]), 3, 5); } }), 0.5, 1, 2]],
    snow: [[t => mt(t, SOFT, () => { t.ell(0, 0.02, 0, 0.5, 0.17, 0.4, hex('#f6fbff'), 4, 9); t.ell(0.3, 0.02, 0.14, 0.28, 0.2, 0.26, hex('#ffffff'), 4, 8); }), 0, 1, 1.2], [t => { mt(t, BARK, () => { t.tube([[0, -0.04, 0, 0.05], [0.05, 0.4, 0.02, 0.04], [-0.05, 0.75, 0, 0.025], [0.1, 1.05, 0.04, 0.01]], hex('#5a4038'), 6); t.tube([[0, 0.42, 0, 0.03], [0.26, 0.66, 0.06, 0.02], [0.36, 0.9, 0.02, 0.008]], hex('#5a4038'), 5); }); mt(t, SOFT, () => { for (const [x, y, z] of [[0.1, 1.06, 0.04], [0.36, 0.92, 0.02], [0.22, 0.64, 0.08], [-0.04, 0.78, 0.06], [0.0, 0.56, 0.06]]) t.ell(x, y, z, 0.065, 0.06, 0.065, hex('#e8486a'), 3, 6); }); }, 0.04, 1, 1]],
    metal: [[t => { mt(t, [0.7, 0.9, 0, 5], () => { t.lathe(0, 0, 0, [[0.14, 0], [0.14, 0.06], [0.05, 0.12], [0.03, 1.05], [0, 1.05]], hex('#b8c4dc'), 12); }); t.ell(0, 1.12, 0, 0.085, 0.085, 0.085, [0.5, 1.5, 1.9], 5, 8); }, 0, 1, 1]],
    sand: [[t => mt(t, ROCK, () => { t.ell(0, 0.06, 0, 0.34, 0.2, 0.28, hex('#c49a62'), 4, 7); t.ell(0.26, 0.03, 0.1, 0.18, 0.13, 0.17, hex('#d8b27a'), 4, 7); }), 0, 1, 1], [tuft(7, 0.42, hex('#8a7a3c'), hex('#e0d078')), 0.5, 1, 1.4], [t => mt(t, LEAF, () => { const c = hex('#4f9a58'); t.tube([[0, -0.05, 0, 0.13], [0, 0.4, 0, 0.15], [0, 0.82, 0, 0.13], [0, 0.94, 0, 0.05]], c, 9); t.tube([[0, 0.35, 0, 0.07], [0.27, 0.4, 0, 0.08], [0.3, 0.66, 0, 0.07], [0.3, 0.74, 0, 0.03]], c, 8); t.ell(0, 1.0, 0, 0.08, 0.07, 0.08, hex('#ff7f9f'), 4, 7); }), 0, 1, 0.8]],
    lava: [[t => { mt(t, ROCK, () => { t.lathe(0, -0.03, 0, [[0.36, 0], [0.26, 0.26], [0.15, 0.62], [0.09, 0.6], [0, 0.52]], hex('#3a2220'), 12); t.ell(0.28, 0.05, 0.14, 0.17, 0.15, 0.16, hex('#4a2c26'), 4, 7); }); t.ell(0, 0.56, 0, 0.09, 0.035, 0.09, [2.3, 1.0, 0.3], 3, 8); }, 0, 1, 1]],
  };
  function addProps(mb, b, L, lod) {
    const set = PROPS[b.surf]; if (!set || b.g <= 0) return; const kd = [0.07, 0.11, 0.30][lod], n = clamp(Math.round(b.r * b.r * kd), 2, [12, 24, 48][lod]); const near = []; if (L) for (const e of L.ents) if (e.bi === b.i) { const l = e.l0 || e.l; near.push(l); }
    let tot = 0; for (const s of set) tot += s[3]; const hard = b.surf === 'ruin' || b.surf === 'stone' || b.surf === 'lava' || b.surf === 'metal';
    for (let i = 0; i < n; i++) {
      const h1 = hash3(b.i * 13 + i, 7, 1), h2 = hash3(b.i * 13 + i, 3, 9), h3 = hash3(b.i * 13 + i, 5, 5), y = h1 * 2 - 1, a = h2 * TAU, s = Math.sqrt(1 - y * y), d = [Math.cos(a) * s, y, Math.sin(a) * s], pos = [d[0] * b.r, d[1] * b.r, d[2] * b.r];
      let k = 0, w = h3 * tot; while (k < set.length - 1 && w > set[k][3]) { w -= set[k][3]; k++; } const low = set[k][1] >= 0.4, dn = near.reduce((m, l) => Math.min(m, Math.hypot(l[0] - pos[0], l[1] - pos[1], l[2] - pos[2])), 99);
      if (dn < (low ? 0.9 : 2.2)) continue; if (!hard && !low && i % 3 === 0 && b.r > 5) continue; if (!lod && low && b.r > 4) continue;
      addTo(mb, set[k][0], pos, d, h3 * 7 % 1, set[k][1], set[k][2] * (0.8 + h1 * 0.4));
      if (low && lod === 2) for (let q = 0; q < 3; q++) { const g = hash3(i, q, b.i) * TAU, e = norm(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), f = cross(d, e), rr = 0.35 + hash3(q, i, b.i) * 0.7, p2 = norm([pos[0] + (e[0] * Math.cos(g) + f[0] * Math.sin(g)) * rr, pos[1] + (e[1] * Math.cos(g) + f[1] * Math.sin(g)) * rr, pos[2] + (e[2] * Math.cos(g) + f[2] * Math.sin(g)) * rr]); addTo(mb, set[k][0], [p2[0] * b.r, p2[1] * b.r, p2[2] * b.r], p2, (h3 + q * 0.31) % 1, set[k][1], 0.75 + q * 0.12); }
    }
  }
  // まるい 台の ふちにも 草や きのこ。まんなか（あるく所）は あけておく
  function addRim(mb, b, L, lod) {
    const set = b.surf === 'grass' || b.surf === 'bark' || b.surf === 'snow' || b.surf === 'moss' ? PROPS[b.surf] : null; if (!set) return; const near = L ? L.ents.filter(e => e.bi === b.i).map(e => e.l0 || e.l) : [], n = clamp(Math.round(b.r * (lod === 2 ? 3 : 1.6)), 4, lod === 2 ? 40 : 14); let tot = 0; for (const s of set) tot += s[3];
    for (let i = 0; i < n; i++) { const h1 = hash3(b.i * 17 + i, 2, 4), h2 = hash3(b.i * 17 + i, 8, 3), h3 = hash3(b.i * 17 + i, 1, 7), a = (i + h2 * 0.8) / n * TAU, r = b.r - 0.35 - h1 * h1 * b.r * 0.22, p = [Math.cos(a) * r, b.hh, Math.sin(a) * r]; let k = 0, w = h3 * tot; while (k < set.length - 1 && w > set[k][3]) { w -= set[k][3]; k++; }
      if (near.reduce((m, l) => Math.min(m, Math.hypot(l[0] - p[0], l[1] - p[1], l[2] - p[2])), 99) < (set[k][1] >= 0.4 ? 0.9 : 1.8)) continue; addTo(mb, set[k][0], p, [0, 1, 0], h3 * 7 % 1, set[k][1], set[k][2] * (0.65 + h1 * 0.35)); }
  }
  function addRing(mb, b) { const tilt = 0.45, ct = Math.cos(tilt), st2 = Math.sin(tilt), rc = mix(hex(PAL[b.surf] ? PAL[b.surf].c : '#ffffff'), [1, 1, 1], 0.3), rc2 = mix(rc, [0.4, 0.4, 0.5], 0.5), N = mb.q ? 96 : 48, bands = mb.q ? 7 : 2; mb.mt = [0.3, 0, 0.6, 3];
    const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r * st2, Math.sin(a) * r * ct]; for (let k = 0; k < bands; k++) { if (bands > 2 && k === 4) continue; const ri = b.r * (1.5 + 0.6 * k / bands), ro = b.r * (1.5 + 0.6 * (k + 0.9) / bands), cc = k % 2 ? rc2 : mix(rc, rc2, (k * 0.37) % 0.6); for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, q = [P(a0, ri), P(a1, ri), P(a1, ro), P(a0, ro)]; mb.quad(q[0], q[1], q[2], q[3], cc); mb.quad(q[0], q[3], q[2], q[1], cc); } } mb.mt = null; }
  // 画面にはいる星だけをえがく（ビュー射影行列から6つの面をとりだして、球で調べる）
  function frustum(m) { const P = []; const row = k => [m[k], m[4 + k], m[8 + k], m[12 + k]]; const a = row(0), b = row(1), c = row(2), w = row(3);
    for (const [x, s] of [[a, 1], [a, -1], [b, 1], [b, -1], [c, 1], [c, -1]]) { const p = [w[0] + s * x[0], w[1] + s * x[1], w[2] + s * x[2], w[3] + s * x[3]], l = Math.hypot(p[0], p[1], p[2]) || 1; P.push([p[0] / l, p[1] / l, p[2] / l, p[3] / l]); } return P; }
  function inFrustum(P, c, r) { for (const p of P) if (p[0] * c[0] + p[1] * c[1] + p[2] * c[2] + p[3] < -r) return false; return true; }
  const LAZY_R = 160;
  // 銀河ごとの 光：key 太陽の強さ・amb まわりの明るさ・rim ふち光・exp 明るさ・gr しあげの 色味・vg 四すみの暗さ。書いていない分は 空の色から
  const LOOK = {
    hub: { key: 2.5, amb: 1.05, rim: 1.1, gr: [1.0, 0.99, 1.06], neb: 0.55, exp: 1.45 }, g1: { key: 2.7, amb: 1.25, rim: 0.7, gr: [1.03, 1.02, 0.97], day: 1 }, g2: { key: 2.2, amb: 1.1, rim: 1.1, gr: [0.95, 1.01, 1.08] },
    g3: { key: 2.0, amb: 0.9, rim: 1.5, rc: [1.0, 0.42, 0.16], lo: [0.42, 0.13, 0.05], gr: [1.08, 0.98, 0.92] }, g4: { key: 2.3, amb: 1.35, rim: 0.9, gr: [1.04, 0.99, 1.04], day: 0.75 }, g5: { key: 2.4, amb: 1.1, rim: 0.9, lo: [0.03, 0.20, 0.27], gr: [0.95, 1.03, 1.04] },
    g6: { key: 2.8, amb: 0.85, rim: 0.9, rc: [1.0, 0.75, 0.4], gr: [1.07, 1.01, 0.92] }, g7: { key: 1.15, amb: 0.85, rim: 1.5, rc: [0.6, 0.45, 1.0], gr: [0.98, 0.95, 1.10], vg: 0.42, pl: [1.6, 1.15, 0.62] }, g8: { key: 2.6, amb: 0.95, rim: 1.1, rc: [1.0, 0.85, 0.55], gr: [1.05, 1.01, 0.97] },
    g9: { key: 2.7, amb: 1.2, rim: 0.8, gr: [0.99, 1.02, 1.04], day: 0.6 }, g10: { key: 3.0, amb: 0.9, rim: 1.0, rc: [1.0, 0.62, 0.3], lo: [0.34, 0.16, 0.07], gr: [1.08, 1.01, 0.91] }, g11: { key: 1.35, amb: 0.95, rim: 1.6, rc: [0.45, 0.9, 1.0], gr: [0.97, 0.98, 1.10], vg: 0.4, pl: [0.75, 1.0, 1.5] },
    g12: { key: 1.25, amb: 0.9, rim: 1.4, rc: [0.25, 0.75, 1.0], lo: [0.01, 0.07, 0.13], gr: [0.92, 1.02, 1.09], vg: 0.45, pl: [0.7, 1.35, 1.35] }, g13: { key: 2.5, amb: 1.1, rim: 1.0, gr: [1.04, 1.0, 1.02] },
    // 夕がたの くだものえん／まっくらな 劇場に あかりだけ／雪の よあけの 湯けむり／あさの 子どもべや
    g14: { key: 2.7, amb: 1.05, rim: 1.2, rc: [1.0, 0.66, 0.3], lo: [0.3, 0.16, 0.08], gr: [1.08, 1.0, 0.9], day: 0.9 }, g15: { key: 0.95, amb: 0.62, rim: 1.7, rc: [1.0, 0.72, 0.42], lo: [0.1, 0.03, 0.07], gr: [1.05, 0.97, 1.0], vg: 0.55, pl: [2.3, 1.7, 0.95], neb: 0.35 },
    g16: { key: 1.9, amb: 1.2, rim: 1.3, rc: [1.0, 0.7, 0.62], lo: [0.14, 0.16, 0.3], gr: [1.02, 0.99, 1.05], day: 0.55 }, g17: { key: 2.4, amb: 1.3, rim: 0.8, gr: [1.04, 1.01, 0.96], day: 1 },
    // うるしと 金の 夕ぐれ／月あかりの 夜／雨あがりの 朝の 運河／ちょうちんの ともる 遊園地／雨の日の 教室／よあけまえ
    g18: { key: 2.5, amb: 1.05, rim: 1.1, rc: [1.0, 0.72, 0.4], lo: [0.3, 0.12, 0.1], gr: [1.06, 1.0, 0.95], day: 0.35 }, g19: { key: 1.75, amb: 1.05, rim: 1.6, rc: [0.7, 0.8, 1.0], lo: [0.08, 0.1, 0.22], gr: [0.96, 0.99, 1.08], pl: [1.2, 1.0, 0.7] },
    g20: { key: 2.6, amb: 1.2, rim: 0.9, rc: [0.8, 0.95, 1.0], lo: [0.06, 0.2, 0.24], gr: [0.99, 1.02, 1.03], day: 0.95 }, g21: { key: 2.1, amb: 1.1, rim: 1.4, rc: [1.0, 0.7, 0.5], lo: [0.26, 0.1, 0.16], gr: [1.06, 0.99, 1.0] },
    g22: { key: 2.2, amb: 1.35, rim: 0.8, gr: [1.0, 1.02, 0.98], day: 0.85 }, g23: { key: 2.4, amb: 1.0, rim: 1.5, rc: [1.0, 0.66, 0.5], lo: [0.24, 0.12, 0.2], gr: [1.06, 0.99, 1.02], day: 0.3 },
  };
  function create(canvas, E, opt) {
    opt = opt || {}; let gl = null, two = false; const attr = { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.preserve };
    try { gl = opt.gl1 ? null : canvas.getContext('webgl2', attr); two = !!gl; if (!gl) gl = canvas.getContext('webgl', attr) || canvas.getContext('experimental-webgl', attr); } catch (e) { gl = null; }
    if (!gl) return null;
    const mkSh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const prog = (v, f) => { const p = gl.createProgram(), a = mkSh(gl.VERTEX_SHADER, v), b = mkSh(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.deleteShader(a); gl.deleteShader(b); const u = {}, at = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const q = gl.getActiveUniform(p, i); u[q.name] = gl.getUniformLocation(p, q.name); } const m = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < m; i++) { const q = gl.getActiveAttrib(p, i); at[q.name] = gl.getAttribLocation(p, q.name); } return { p, u, a: at }; };
    // シェーダーは 使うときに はじめて作る。作れなければ null（その効果なし）。大事な2つ（星・もの）は 1段かるいものへ おりる
    const PG = {}, warn = e => { if (root.console) console.warn('GalaxyGL', String(e && e.message || e).slice(0, 300)); };
    const get = (k, v, f) => { if (PG[k] === undefined) { try { PG[k] = prog(v, f); } catch (e) { warn(e); PG[k] = null; } } return PG[k]; };
    const main = (k, v, f) => { for (let q = Math.min(st.q, st.qok); q >= 0; q--) { const d = SH.HP + SH.DEF(q), o = get(k + q, d + v, d + f); if (o) { o.q = q; return o; } st.qok = Math.min(st.qok, q - 1); } return null; };
    const HI = !!gl.getExtension && (() => { const p = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); return !!(p && p.precision > 0); })();
    const ANI = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic'), MS = two ? Math.min(4, gl.getParameter(gl.MAX_SAMPLES) | 0) : 0;
    const meshes = {}, st = { w: 300, h: 200, cw: 300, ch: 200, scale: 1, q: opt.quality != null ? opt.quality : 2, qok: 2, fixed: !!opt.fixed, ema: 16, cool: 0, tris: 0, t: 0, vp: M.ident(), aspect: 1, ms: 0, atmo: true, draws: 0, passes: 0, post: false, blur: 0, glowMode: 0, pn: 0, pe: 0, pban: false, coarse: !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches), gl2: two, culled: 0, texBytes: 0 };
    if (!main('body', SH.BVS, SH.BFS) || !main('obj', SH.OVS, SH.OFS) || !get('sky', SH.QVS, SH.SKYF)) return null;
    // ---- 三角形を GPU へ：1点 24バイト（場所 12・向き 4・色 4・素材 4）。色は 2.56倍まで（光る色）
    const enc = v => Math.round(Math.sqrt(clamp(v, 0, 2.56) / 2.56) * 255);
    function upload(mb) {
      const n = mb.P.length / 3, ab = new ArrayBuffer(n * 24), F = new Float32Array(ab), B = new Uint8Array(ab), Sg = new Int8Array(ab); let R = 0;
      for (let i = 0; i < n; i++) { const o = i * 24, x = mb.P[i * 3], y = mb.P[i * 3 + 1], z = mb.P[i * 3 + 2]; F[i * 6] = x; F[i * 6 + 1] = y; F[i * 6 + 2] = z; R = Math.max(R, x * x + y * y + z * z); for (let k = 0; k < 3; k++) { Sg[o + 12 + k] = Math.round(clamp(mb.N[i * 3 + k], -1, 1) * 127); B[o + 16 + k] = enc(mb.C[i * 3 + k]); } B[o + 19] = Math.round(clamp(mb.A[i], 0, 1) * 255); for (let k = 0; k < 4; k++) B[o + 20 + k] = Math.round(clamp(mb.K[i * 4 + k], 0, 1) * 255); }
      const m = { n: mb.I.length, r: Math.sqrt(R), vb: gl.createBuffer(), ib: gl.createBuffer(), eyes: mb.eyes }; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mb.I), gl.STATIC_DRAW); return m;
    }
    const drop = m => { if (m) { gl.deleteBuffer(m.vb); gl.deleteBuffer(m.ib); } };
    const qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    const PMAX = 640, pbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, PMAX * 32, gl.DYNAMIC_DRAW);
    const DMAX = 48, DV = 25, dbuf = gl.createBuffer(), dib = gl.createBuffer(), darr = new Float32Array(DMAX * DV * 4); gl.bindBuffer(gl.ARRAY_BUFFER, dbuf); gl.bufferData(gl.ARRAY_BUFFER, darr.byteLength, gl.DYNAMIC_DRAW);
    { const I = []; for (let k = 0; k < DMAX; k++) for (let j = 0; j < 12; j++) { const o = k * DV, a = o + 1 + j, b = o + 1 + (j + 1) % 12, c = a + 12, d = b + 12; I.push(o, a, b, a, c, d, a, d, b); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); }
    // ---- 属性の ON/OFF は ここだけで 覚えておく
    let onA = 0; const attrs = (P, list) => { let m = 0; for (const [k, n, ty, nz, sd, of] of list) { const l = P.a[k]; if (l == null || l < 0) continue; m |= 1 << l; gl.vertexAttribPointer(l, n, ty, nz, sd, of); } for (let i = 0; i < 8; i++) { const b = 1 << i; if ((m & b) && !(onA & b)) gl.enableVertexAttribArray(i); else if (!(m & b) && (onA & b)) gl.disableVertexAttribArray(i); } onA = m; };
    const LAY = [['aPos', 3, gl.FLOAT, false, 24, 0], ['aNor', 3, gl.BYTE, true, 24, 12], ['aCol', 4, gl.UNSIGNED_BYTE, true, 24, 16], ['aMat', 4, gl.UNSIGNED_BYTE, true, 24, 20]];
    const drawM = (P, m) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); attrs(P, LAY); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); st.draws++; st.tris += m.n / 3; };
    const quad = P => { gl.bindBuffer(gl.ARRAY_BUFFER, qb); attrs(P, [['aP', 2, gl.FLOAT, false, 0, 0]]); gl.drawArrays(gl.TRIANGLES, 0, 6); st.draws++; };
    // ---- テクスチャ（ぜんぶ その場で 計算して作る）
    function mkTex(w, h, o) { o = o || {}; const t = gl.createTexture(), T = gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); gl.texImage2D(T, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, o.px || null); const f = o.near ? gl.NEAREST : gl.LINEAR, c = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(T, gl.TEXTURE_WRAP_S, c); gl.texParameteri(T, gl.TEXTURE_WRAP_T, c); return t; }
    const mkF = (tex, w, h, dep, tg) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tg || gl.TEXTURE_2D, tex, 0); let d = null; if (dep) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); } return { f, d, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE }; };
    const flatState = () => { gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(false); };
    const use = P => { gl.useProgram(P.p); return P.u; }, bindT = (n, t, cube) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(cube ? gl.TEXTURE_CUBE_MAP : gl.TEXTURE_2D, t); };
    let tex = {}, blank = mkTex(1, 1, { px: new Uint8Array([128, 128, 128, 0]), rep: 1 }), blankS = mkTex(1, 1, { px: new Uint8Array([255, 255, 255, 255]) });
    const texSize = () => (st.q === 2 ? 512 : st.q === 1 ? 256 : 128);
    // 地面の もよう 1まい：①高さ・こさ を 描き ②かたむきを 出して ③小さい絵（ミップ）を 作る
    function surfTex(s) {
      const N = texSize(), k = s + N; if (tex[k]) return tex[k]; const P1 = HI ? (SH.SURF[s] > 26 ? get('bakex', SH.QVS, SH.BAKEX) : get('bake', SH.QVS, SH.BAKE)) : null, P2 = P1 && get('bake2', SH.QVS, SH.BAKE2); if (!P1 || !P2) return (tex[k] = blank);
      for (const q in tex) if (!q.endsWith(String(N)) && tex[q] !== blank) { gl.deleteTexture(tex[q]); delete tex[q]; }
      const a = mkTex(N, N, { near: 1, rep: 1 }), b = mkTex(N, N, { rep: 1 }), fa = mkF(a, N, N), fb = mkF(b, N, N); flatState(); gl.viewport(0, 0, N, N);
      if (!fa.ok || !fb.ok) { gl.deleteTexture(a); gl.deleteTexture(b); tex[k] = blank; } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, fa.f); let u = use(P1); gl.uniform1f(u.uS, SH.SURF[s] || 4); quad(P1); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); u = use(P2); bindT(0, a); gl.uniform1i(u.uS, 0); gl.uniform1f(u.uN, N); quad(P2);
        bindT(0, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (ANI && st.q > 0) gl.texParameterf(gl.TEXTURE_2D, ANI.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(st.q === 2 ? 4 : 2, gl.getParameter(ANI.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); tex[k] = b; gl.deleteTexture(a); }
      gl.deleteFramebuffer(fa.f); gl.deleteFramebuffer(fb.f); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return tex[k];
    }
    // 空の箱：6面を 1回だけ 描く。うつりこみにも 使う（ぼかしは ミップ）
    let env = null, envK = '';
    const FACES = [[[1, 0, 0], [0, 0, -1], [0, -1, 0]], [[-1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]], [[0, 0, 1], [1, 0, 0], [0, -1, 0]], [[0, 0, -1], [-1, 0, 0], [0, -1, 0]]];
    function skyBox(L) {
      const N = st.q === 0 ? 256 : 512, k = N + (st.q > 1 ? 'h' : '') + JSON.stringify(L.sky || 0) + (L.id || ''); if (env && k === envK) return env; if (env) gl.deleteTexture(env); envK = k; const s = sk, T = gl.TEXTURE_CUBE_MAP; env = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, env);
      for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(T, p, v);
      const P = get('skyb', SH.QVS, SH.SKYB), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); flatState(); gl.viewport(0, 0, N, N);
      for (let i = 0; i < 6; i++) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, env, 0); if (!P || gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { const c = s.n1; gl.clearColor(c[0] * 0.4, c[1] * 0.4, c[2] * 0.4, 1); gl.clear(gl.COLOR_BUFFER_BIT); continue; }
        const u = use(P), F = FACES[i]; gl.uniform3fv(u.uF, F[0]); gl.uniform3fv(u.uR, F[1]); gl.uniform3fv(u.uU, F[2]); gl.uniform3fv(u.uSun, s.sun); const nb = Math.sqrt(s.look.neb || 1); gl.uniform3fv(u.uN1, s.n1.map(x => x * nb)); gl.uniform3fv(u.uN2, s.n2.map(x => x * nb)); gl.uniform3fv(u.uBand, s.band); gl.uniform3fv(u.uSunC, s.sunc); gl.uniform1f(u.uStar, s.stars); gl.uniform1f(u.uDay, s.look.day || 0); quad(P); }
      gl.deleteFramebuffer(f); gl.bindFramebuffer(gl.FRAMEBUFFER, null); bindT(0, env, 1); gl.generateMipmap(T); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, st.q > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST); return env;
    }
    // 近い星の 点々
    const NST = 900, stbuf = gl.createBuffer(); { let s = 77; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, a = new Float32Array(NST * 8); for (let i = 0; i < NST; i++) { const y = r() * 2 - 1, t = r() * TAU, q = Math.sqrt(1 - y * y), k = r(), c = r(); a.set([Math.cos(t) * q, y, Math.sin(t) * q, k > 0.985 ? 7 + r() * 5 : k > 0.9 ? 2.4 + r() : 1.1 + r() * 1.1, c < 0.5 ? 0.78 + c * 0.4 : 1, 0.88 + r() * 0.1, c < 0.5 ? 1 : 1.25 - c * 0.5, r()], i * 8); } gl.bindBuffer(gl.ARRAY_BUFFER, stbuf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); }

    let lastOn = null, lvl = null, bodyM = [], snap = null, sk = null, atm = null, budget = 0;
    const applyQ = () => { if (!st.q) postFree(); st.scale = [0.55, 0.72, 1][st.q]; resize(st.cw, st.ch); };
    function resize(cw, ch) { st.cw = cw; st.ch = ch; const dpr = Math.min(root.devicePixelRatio || 1, st.q === 2 ? 1.75 : st.q === 1 ? 1.4 : 1.25) * st.scale; st.w = Math.max(96, Math.round(cw * dpr)); st.h = Math.max(96, Math.round(ch * dpr)); if (canvas.width !== st.w || canvas.height !== st.h) { canvas.width = st.w; canvas.height = st.h; } gl.viewport(0, 0, st.w, st.h); st.aspect = st.w / st.h; }
    function setQuality(q, fixed) { st.q = clamp(q | 0, 0, 2); if (fixed != null) st.fixed = !!fixed; applyQ(); }
    // 形は 名前だけ 登録しておき、はじめて見えたときに 作る（はじまりが はやい）
    function mesh(name, fn, o) { if (!meshes[name]) meshes[name] = { fn, l: [null, null, null], o: o || {} }; return meshes[name]; }
    function geo(name, l) { const e = meshes[name]; if (!e) return null; if (!e.l[l]) { const mb = new MB(l); if (e.o.mt) mb.mt = e.o.mt; e.fn(mb); e.l[l] = upload(mb); } return e.l[l]; }
    const info = name => { const e = meshes[name]; return e ? geo(name, 1) : null; };
    // 空と光の きほん
    function lights(L) {
      const s = L.sky || {}, n1 = s.n1 || [0.1, 0.2, 0.5], n2 = s.n2 || [0.5, 0.4, 0.7], sun = norm(s.sun || [0.5, 0.6, -0.5]), sc = s.sunc || [1, 0.95, 0.85], lk = LOOK[L.id] || { key: 2.2, amb: 1.05, rim: 1 }, sq = v => v.map(x => x * x), br = v => { const m = Math.max(v[0], v[1], v[2], 0.05); return v.map(x => x / m); }, kd = s.dark ? 0.62 : 1;
      const a = lk.amb * kd, hi = mix(sq(br(n1)), [0.75, 0.8, 0.95], 0.45).map(x => x * 0.36 * a), lo = (lk.lo ? lk.lo.map(x => x * 0.9) : mix(sq(br(n2)), [0.4, 0.4, 0.5], 0.4).map(x => x * 0.15 * a)), rc = lk.rc || mix(br(n2), [0.8, 0.9, 1], 0.5);
      return { sun, sunc: sc, n1, n2, band: norm(s.band || [0.3, 0.9, 0.3]), stars: s.stars == null ? 1 : s.stars, look: lk, dark: !!s.dark, key: sq(sc).map(x => x * lk.key * 0.66), hi, lo, ax: norm([sun[0] * 0.55, 1, sun[2] * 0.55]), rim: rc.map(x => x * lk.rim * 0.8), fog: sq(n1).map((x, i) => x * 0.10 + n2[i] * n2[i] * 0.03), fogK: s.dark ? 0.0075 : 0.0016, exp: lk.exp || 1.35, atm: mix(sq(br(n1)), sq(br(n2)), 0.35) };
    }
    function load(L, on) { free(); lvl = L; lastOn = on || null; bodyM = L.bodies.map(() => null); sk = lights(L); if (!atm) { const mb = new MB(0); mb.ell(0, 0, 0, 1, 1, 1, [1, 1, 1], 20, 32); atm = upload(mb); } }
    // 近くの星だけメッシュを作る（遠くなったら捨てる）。画面での 大きさで 3段：小さい→かるい、すぐ近く→こまかい。1コマに 作る数を おさえて カクつかせない
    function wantLod(b, d) { const a = b.br / Math.max(0.5, d); return st.fine ? (st.q ? 2 : 1) : st.q === 0 ? (a > 0.5 ? 1 : 0) : a > (b.br < 3.2 ? 0.16 : 0.62) ? 2 : a > 0.12 || !b.br ? 1 : 0; }
    function ensureBodies(cam) {
      if (!lvl) return; budget = 3; for (let i = 0; i < lvl.bodies.length; i++) { if ((lastOn && !lastOn[i]) || lvl.bodies[i].hid) continue; const b = lvl.bodies[i], p = (st.xfNow && st.xfNow[i] ? st.xfNow[i].p : b.p), d = Math.hypot(p[0] - cam.p[0], p[1] - cam.p[1], p[2] - cam.p[2]); let o = bodyM[i];
        if (d < (st.wide ? 900 : LAZY_R)) { if (!o) { o = bodyM[i] = { l: [null, null, null], cur: -1, atm: b.k === 's' && b.g > 0 && b.r > 2.5 ? atmCol(b.surf) : null }; } const w = o.cur < 0 ? Math.min(1, wantLod(b, d)) : wantLod(b, d); o.d = d; if (w !== o.cur) { if (!o.l[w] && (o.cur < 0 || budget > 0)) { if (o.cur >= 0) budget--; const mb = bodyMesh(E, b, lvl, w), g = upload(mb); g.pr = mb.props ? upload(mb.props) : null; o.l[w] = g; } if (o.l[w]) { o.cur = w; if (w !== 2 && o.l[2] && d > b.br * 4 + 20) { drop(o.l[2].pr); drop(o.l[2]); o.l[2] = null; } } } }
        else if (o && !st.wide && d > LAZY_R * 1.6) { dropBody(o); bodyM[i] = null; } } }
    const dropBody = o => { if (o) for (const g of o.l) if (g) { drop(g.pr); drop(g); } };
    const atmCol = s => (s === 'ice' || s === 'crystal' ? [0.45, 0.8, 1] : s === 'lava' ? [1, 0.32, 0.1] : s === 'metal' || s === 'gear' ? [0.5, 0.6, 0.95] : s === 'stone' ? [0.6, 0.62, 0.95] : s === 'moss' ? [0.35, 0.95, 0.7] : s === 'dusk' ? [0.6, 0.4, 1] : s === 'sand' || s === 'ruin' ? [1, 0.72, 0.42] : s === 'candy' ? [1, 0.6, 0.85] : s === 'star' || s === 'bark' ? [1, 0.85, 0.45] : s === 'velvet' || s === 'stage' || s === 'tent' || s === 'brick' ? [1, 0.6, 0.4] : s === 'paper' || s === 'moonr' ? [1, 0.88, 0.62] : s === 'snow' || s === 'onsen' ? [0.8, 0.86, 1] : [0.4, 0.8, 1]);
    function free() { bodyM.forEach(dropBody); bodyM = []; }
    const ID = M.ident(), WHITE = [1, 1, 1], NODF = [0, 0, 0, 0], ORIGIN = [0, 0, 0];
    const inR = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
    const lin = {}; const palLin = s => lin[s] || (lin[s] = ['a', 'b', 'c', 'd'].map(k => hex((PAL[s] || PAL.grass)[k]).map(x => x * x)));
    function common(P, fr, sh) { const u = use(P), s = sk; gl.uniformMatrix4fv(u.uVP, false, st.vp); gl.uniform3fv(u.uSunC, s.key); gl.uniform3fv(u.uHi, s.hi); gl.uniform3fv(u.uLo, s.lo); gl.uniform3fv(u.uRimC, s.rim); gl.uniform3fv(u.uFogC, s.fog); gl.uniform1f(u.uFogK, s.fogK); gl.uniform1f(u.uExp, s.exp); gl.uniform1f(u.uT, st.t); if (u.uEnv) { gl.uniform1i(u.uEnv, 1); gl.uniform1f(u.uEnvK, 1.5); bindT(1, env, 1); } if (u.uSh) { gl.uniform1i(u.uSh, 2); bindT(2, sh ? SD.t : blankS); gl.uniform1f(u.uShK, sh ? 0.9 : 0); gl.uniformMatrix4fv(u.uSM, false, SD.m); } const pl = fr.pl || null; if (u.uPLC) gl.uniform3fv(u.uPLC, pl ? pl.c : ORIGIN); return u; }
    const setPL = (u, fr, R, p) => { if (!u.uPL) return; const pl = fr.pl; if (!pl) { gl.uniform4f(u.uPL, 0, 0, 0, 1); return; } let q = pl.p; if (R) q = inR(R, [q[0] - p[0], q[1] - p[1], q[2] - p[2]]); gl.uniform4f(u.uPL, q[0], q[1], q[2], 1 / (pl.r * pl.r)); };
    // ---- 影の地図：主人公（または 話している人）の まわりだけ、太陽から見た 奥行き
    const SD = { t: null, f: null, n: 0, m: M.ident(), bad: false };
    function shadowPass(fr, objs, xf, on) {
      const P = HI && !SD.bad ? get('sh', SH.SVS2, SH.SFS2) : null; if (!P || !fr.focus) return false; if (!SD.f) { const N = 1024; SD.t = mkTex(N, N, { near: 1 }); const f = mkF(SD.t, N, N, 1); SD.f = f.f; SD.n = N; if (!f.ok) { SD.bad = true; return false; } }
      const R = fr.focus.r || 11, c = fr.focus.p, s = sk.sun, up = Math.abs(s[1]) > 0.94 ? [1, 0, 0] : [0, 1, 0], v = M.look([c[0] + s[0] * 40, c[1] + s[1] * 40, c[2] + s[2] * 40], [-s[0], -s[1], -s[2]], up).v, tx = 2 * R / SD.n; v[12] = Math.round(v[12] / tx) * tx; v[13] = Math.round(v[13] / tx) * tx; SD.m = M.mul(M.ortho(R, R, 8, 66), v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, SD.f); gl.viewport(0, 0, SD.n, SD.n); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const u = use(P); gl.uniformMatrix4fv(u.uSM, false, SD.m); st.passes++; const near = (p, r) => { const x = v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12], y = v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13], z = v[2] * p[0] + v[6] * p[1] + v[10] * p[2] + v[14]; return Math.abs(x) < R + r && Math.abs(y) < R + r && -z > 8 - r && -z < 66 + r; };
      // 星は うら面を書く（日なた側に しま模様が 出ない）
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniform4fv(u.uDf, NODF); for (let i = 0; i < bodyM.length; i++) { const o = bodyM[i]; if (!o || o.cur < 0 || (on && on[i] === false)) continue; const b = lvl.bodies[i]; if (!near(xf[i].p, b.br * 1.2)) continue; const m = M.fromRP(xf[i].R, xf[i].p); gl.uniformMatrix4fv(u.uModel, false, m); drawM(P, o.l[Math.min(o.cur, 1)] || o.l[o.cur]); if (o.l[o.cur].pr) { gl.disable(gl.CULL_FACE); drawM(P, o.l[o.cur].pr); gl.enable(gl.CULL_FACE); } }
      gl.disable(gl.CULL_FACE); for (const o of objs) { if (o.ns || o.a != null || !near([o.M[12], o.M[13], o.M[14]], o.R)) continue; gl.uniformMatrix4fv(u.uModel, false, o.M); gl.uniform4fv(u.uDf, o.df || NODF); drawM(P, o.gs); } gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); return true;
    }
    // てきの 目：白目と ひとみを 別に描いて、まばたき（つぶす）と 目線（ずらす）を つける。o.ey = [ひらき, 横, 縦]
    function eyesOf(o, op, lv) { const e = o.ey || [1, 0, 0], gw = geo('_eyeW', Math.min(lv, 1)), gp = geo('_eyeP', Math.min(lv, 1)), d = o.df || NODF; if (!gw || !gp) return; for (const [x0, y, z0, s] of o.g.eyes) { const x = x0 + Math.sin(z0 * 3.2 + d[1]) * d[2] * (0.7 - z0), z = z0 + d[3] * y * y; for (const [g, dx, dy, dz, k] of [[gw, 0, 0, 0, 1], [gp, e[1] * 0.036 * s, (e[2] * 0.045 - 0.008) * s, 0.047 * s, 1]]) { const m = o.M, X = x + dx, Y = y + dy * e[0], Z = z + dz, M2 = new Float32Array(16); for (let i = 0; i < 3; i++) { M2[i] = m[i] * s * k; M2[4 + i] = m[4 + i] * s * k * e[0]; M2[8 + i] = m[8 + i] * s * k; M2[12 + i] = m[i] * X + m[4 + i] * Y + m[8 + i] * Z + m[12 + i]; } M2[15] = 1; op.push({ m: '_eyeW', M: M2, g, s: o.s, d: o.d }); } } }
    function drawObj(P, u, o) { gl.uniformMatrix4fv(u.uModel, false, o.M); gl.uniform3fv(u.uTint, o.tint || WHITE); gl.uniform1f(u.uEmis, o.emis || 0); gl.uniform4fv(u.uDf, o.df || NODF); gl.uniform1f(u.uAlpha, o.a == null ? 1 : o.a); if (u.uOs) gl.uniform1f(u.uOs, o.s); drawM(P, o.g); }
    // 足もとの影：地面の丸みに そわせた やわらかい円を まとめて 1回で
    function decals(list) {
      const P = get('dec', SH.DCVS, SH.DCFS); if (!P || !list.length) return; let n = 0; for (const d of list) { if (n >= DMAX) break; const m = d.M, r = Math.hypot(m[0], m[1], m[2]), X = [m[0], m[1], m[2]], Y = norm([m[4], m[5], m[6]]), Z = [m[8], m[9], m[10]], cv = d.cv || 0; let o = n * DV * 4; const v = (x, z, a) => { const h = -(x * x + z * z) * r * r * cv * 0.5; darr[o] = m[12] + X[0] * x + Z[0] * z + Y[0] * h; darr[o + 1] = m[13] + X[1] * x + Z[1] * z + Y[1] * h; darr[o + 2] = m[14] + X[2] * x + Z[2] * z + Y[2] * h; darr[o + 3] = a; o += 4; }, A = d.a == null ? 0.62 : d.a; v(0, 0, A); for (let j = 0; j < 12; j++) v(Math.cos(j / 12 * TAU) * 0.55, Math.sin(j / 12 * TAU) * 0.55, A * 0.68); for (let j = 0; j < 12; j++) v(Math.cos(j / 12 * TAU) * 1.12, Math.sin(j / 12 * TAU) * 1.12, 0); n++; }
      const u = use(P); gl.uniformMatrix4fv(u.uVP, false, st.vp); gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.bindBuffer(gl.ARRAY_BUFFER, dbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, darr.subarray(0, n * DV * 4)); attrs(P, [['aPos', 3, gl.FLOAT, false, 16, 0], ['aA', 1, gl.FLOAT, false, 16, 12]]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, dib); gl.drawElements(gl.TRIANGLES, n * 108, gl.UNSIGNED_SHORT, 0); st.draws++; st.tris += n * 36; gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
    }
    // 1フレーム：fr = { cam:{p,f,u,fov,oy}, t, xf, objs:[{m,M,tint,emis,a すきとおり,df 動き,ns 影なし}], parts:{n}, on, focus:{p,r} 影の中心, pl:{p,c,r} 手もとの あかり }
    function render(fr) {
      if (!lvl) return; const t0 = root.performance ? performance.now() : 0, cam = fr.cam; st.t = fr.t || 0; st.tris = 0; st.draws = 0; st.passes = 0; const q = st.q, fov = cam.fov || 1.05, oy = cam.oy || 0, vw = M.look(cam.p, cam.f, cam.u), proj = M.persp(fov, st.aspect, 0.15, 700, oy); st.vp = M.mul(proj, vw.v); st.fov = fov; st.cam = cam; const s = sk, tn = Math.tan(fov / 2);
      if (s.dark && fr.focus && !fr.pl && s.look.pl) fr.pl = { p: [fr.focus.p[0] + cam.u[0] * 1.6, fr.focus.p[1] + cam.u[1] * 1.6, fr.focus.p[2] + cam.u[2] * 1.6], c: s.look.pl, r: 9 };
      skyBox(lvl); const xf = fr.xf; st.xfNow = xf; ensureBodies(cam); const pl = frustum(st.vp); st.culled = 0;
      // ものを えらぶ：画面の外は 描かない・小さく見えるものは かるい形・影・すきとおるもの を わける
      const op = [], al = [], dc = [], all = []; for (const o of fr.objs || []) { if (o.m === 'shadow') { dc.push(o); continue; } const e = meshes[o.m]; if (!e) continue; const m = o.M, sc = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])), P = [m[12], m[13], m[14]], d = Math.hypot(P[0] - cam.p[0], P[1] - cam.p[1], P[2] - cam.p[2]), g0 = e.l[0] || e.l[1] || e.l[2], r0 = g0 ? g0.r : 1.2, px = r0 * sc / Math.max(0.1, d) / tn * st.h * 0.5; o.s = sc; o.d = d; const lv = q > 0 ? (px > (e.o.big || 1) * (q === 2 ? 42 : 100) ? 2 : px > Math.min(3, e.o.big || 1) * (q === 2 ? 10 : 28) ? 1 : 0) : px > 40 ? 1 : 0; o.g = geo(o.m, lv); o.gs = e.o.big ? geo(o.m, 0) : lv > 1 ? geo(o.m, 1) : o.g; o.R = o.g.r * sc; if (o.a == null && e.o.a != null) o.a = e.o.a; if (e.o.ns) o.ns = 1; all.push(o); if (!inFrustum(pl, P, o.R + 0.3)) { st.culled++; continue; } (o.a != null && o.a < 0.99 ? al : op).push(o); if (lv && o.g.eyes.length) eyesOf(o, op, lv); }
      const vis = []; for (let i = 0; i < bodyM.length; i++) { const o = bodyM[i]; vis[i] = !!o && !lvl.bodies[i].nv /* こうし（すきまから 見える）：絵は ものの ほうで 描く */ && o.cur >= 0 && !(fr.on && fr.on[i] === false) && inFrustum(pl, xf[i].p, lvl.bodies[i].br * (lvl.bodies[i].ring ? 2.2 : 1.18) + 0.8); if (o && !vis[i]) st.culled++; if (vis[i]) surfTex(lvl.bodies[i].surf); }
      const P1 = main('body', SH.BVS, SH.BFS), P2 = main('obj', SH.OVS, SH.OFS), sh = q === 2 && P1.q === 2 && shadowPass(fr, all, xf, fr.on), post = q > 0 && postBegin(); if (!post) gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, st.w, st.h); st.passes++;
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // 星（地面）：計算は 星の座標で
      let u = common(P1, fr, sh); gl.uniform1i(u.uTx, 0); const ord = []; for (let i = 0; i < bodyM.length; i++) if (vis[i]) ord.push(i); ord.sort((a, b) => bodyM[a].d - lvl.bodies[a].br - (bodyM[b].d - lvl.bodies[b].br)); let cs = ''; const ghs = fr.gh ? ord.filter(i => fr.gh[i] < 0.99) : [], isG = i => ghs.length > 0 && fr.gh[i] < 0.99;
      const drawB = i => { const b = lvl.bodies[i], f = xf[i], R = f.R, o = bodyM[i], mt = SH.MAT[b.surf] || SH.MAT.stone; if (cs !== b.surf) { cs = b.surf; bindT(0, tex[b.surf + texSize()] || blank); const L4 = palLin(b.surf); gl.uniform3fv(u.uPa, L4[0]); gl.uniform3fv(u.uPb, L4[1]); gl.uniform3fv(u.uPc, L4[2]); gl.uniform3fv(u.uPd, L4[3]); gl.uniform4f(u.uMp, mt.gl, mt.gv, mt.em, mt.bp); gl.uniform4f(u.uMq, mt.sf, mt.mt, 0, 0); gl.uniform1f(u.uFx, mt.fx || 0); gl.uniform1f(u.uSc, mt.sc); }
        gl.uniformMatrix4fv(u.uModel, false, M.fromRP(R, f.p)); if (u.uRw) gl.uniformMatrix3fv(u.uRw, false, [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]); gl.uniform3fv(u.uCam, inR(R, [cam.p[0] - f.p[0], cam.p[1] - f.p[1], cam.p[2] - f.p[2]])); gl.uniform3fv(u.uSun, inR(R, s.sun)); gl.uniform3fv(u.uAx, inR(R, s.ax)); setPL(u, fr, R, f.p);
        const far = o.d / b.br, af = o.atm ? clamp((far - 1.7) / 2.2, 0, 1) * 0.85 : clamp((far - 2.5) / 6, 0, 1) * 0.3; gl.uniform1f(u.uAf, af); gl.uniform3fv(u.uAtm, (o.atm || s.atm).map(x => Math.sqrt(x) * 0.8)); drawM(P1, o.l[o.cur]); }; for (const i of ord) if (!isG(i)) drawB(i);
      // 飾り・もの・役者
      u = common(P2, fr, sh); gl.uniform3fv(u.uCam, cam.p); gl.uniform3fv(u.uSun, s.sun); gl.uniform3fv(u.uAx, s.ax); setPL(u, fr); gl.disable(gl.CULL_FACE); for (const i of ord) { const g = bodyM[i].l[bodyM[i].cur].pr; if (!g || isG(i)) continue; drawObj(P2, u, { M: M.fromRP(xf[i].R, xf[i].p), g, s: 1 }); } gl.enable(gl.CULL_FACE);
      for (const o of op) { if (meshes[o.m].o.two) gl.disable(gl.CULL_FACE); drawObj(P2, u, o); if (meshes[o.m].o.two) gl.enable(gl.CULL_FACE); }
      // 空（まだ 何も 描いていない所だけ）→ 星 → 天体
      { const lens = !!s0().lens && q > 0, aur = !!s0().aur && q > 0, P = get('sky' + (lens ? 'L' : '') + (aur ? 'A' : ''), SH.QVS, (lens ? '#define LENS\n' : '') + (aur ? '#define AUR\n' : '') + SH.SKYF) || get('sky', SH.QVS, SH.SKYF), v = use(P); gl.disable(gl.CULL_FACE); gl.depthMask(false); bindT(0, env, 1); gl.uniform1i(v.uEnv, 0); gl.uniform3fv(v.uF, cam.f); gl.uniform3fv(v.uR, vw.r); gl.uniform3fv(v.uU, vw.u); gl.uniform3fv(v.uSun, s.sun); gl.uniform3fv(v.uSunC, s.sunc); gl.uniform1f(v.uTan, tn); gl.uniform1f(v.uAsp, st.aspect); gl.uniform1f(v.uT, st.t); gl.uniform1f(v.uOy, oy); gl.uniform1f(v.uExp, 1); if (v.uAur) gl.uniform3fv(v.uAur, s0().aur); if (v.uLens) { const l = s0().lens; gl.uniform4fv(v.uLens, [].concat(norm(l.slice(0, 3)), l[3])); } quad(P); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      if (s.stars > 0.05) { const P = get('star', SH.STVS, SH.STFS); if (P) { const v = use(P); gl.uniformMatrix4fv(v.uVP, false, st.vp); gl.uniform3fv(v.uCam, cam.p); gl.uniform1f(v.uT, st.t); gl.uniform1f(v.uPx, Math.max(1, st.h / 620)); gl.uniform1f(v.uA, Math.min(1, 0.35 + s.stars * 0.6)); gl.bindBuffer(gl.ARRAY_BUFFER, stbuf); attrs(P, [['aS', 4, gl.FLOAT, false, 32, 0], ['aK', 4, gl.FLOAT, false, 32, 16]]); gl.drawArrays(gl.POINTS, 0, Math.round(NST * Math.min(1, s.stars * (q === 0 ? 0.4 : 0.8)))); st.draws++; } }
      if (lvl.deco && lvl.deco.length) deco(cam, vw, tn, q, oy);
      gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); decals(dc);
      // 大気：うしろがわの 皮だけ → 手前のものに かぶらない。中に入ったら 消える
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
      if (q > 0 && st.atmo && atm) { const P = get('atm', SH.AVS, SH.AFS); if (P) { const v = use(P); gl.uniformMatrix4fv(v.uVP, false, st.vp); gl.uniform3fv(v.uCam, cam.p); gl.uniform3fv(v.uSun, s.sun); gl.cullFace(gl.FRONT); for (const i of ord) { const o = bodyM[i]; if (!o.atm) continue; const b = lvl.bodies[i], k = clamp((o.d / b.r - 1.35) / 0.9, 0, 1); if (k <= 0.01) continue; const c = xf[i].p; gl.uniformMatrix4fv(v.uModel, false, M.basis(c, [0, 0, 1], [0, 1, 0], b.r * 1.24)); gl.uniform3fv(v.uCt, c); gl.uniform1f(v.uR, b.r); gl.uniform1f(v.uRo, b.r * 1.2); gl.uniform3fv(v.uCol, o.atm); gl.uniform1f(v.uA, 0.62 * k); drawM(P, atm); } gl.cullFace(gl.BACK); }
        if (q > 1 && !st.lowFx) { const Pc = get('cloud', SH.CVS, SH.CFS); if (Pc) { let v = null; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const i of ord) { const b = lvl.bodies[i]; if (!bodyM[i].atm || !(b.surf === 'grass' || b.surf === 'moss' || b.surf === 'water' || b.surf === 'ice' || b.surf === 'candy')) continue; const cd = bodyM[i].d - b.r, fd = clamp((cd - b.r * 0.9) / (b.r * 1.8), 0, 1); if (fd <= 0) continue; if (!v) { v = use(Pc); gl.uniformMatrix4fv(v.uVP, false, st.vp); gl.uniform3fv(v.uCam, cam.p); gl.uniform3fv(v.uSun, s.sun); gl.uniform1f(v.uT, st.t); } gl.uniform1f(v.uFd, fd); gl.uniformMatrix4fv(v.uModel, false, M.basis(xf[i].p, [0, 0, 1], [0, 1, 0], b.r * 1.06)); drawM(Pc, atm); } } } }
      // 主人公の 手まえに ある 柱など：うすく すかす（アルファの 光の 強さは さわらない）
      if (ghs.length) { gl.blendFuncSeparate(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA, gl.ZERO, gl.ONE); u = common(P1, fr, sh); gl.uniform1i(u.uTx, 0); cs = ''; for (const i of ghs) { gl.blendColor(0, 0, 0, fr.gh[i]); drawB(i); } }
      // すきとおるもの（遠い順）
      if (al.length) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); u = common(P2, fr, sh); gl.uniform3fv(u.uCam, cam.p); gl.uniform3fv(u.uSun, s.sun); gl.uniform3fv(u.uAx, s.ax); setPL(u, fr); al.sort((a, b) => b.d - a.d); for (const o of al) { gl.colorMask(false, false, false, false); gl.depthMask(true); drawObj(P2, u, o); gl.colorMask(true, true, true, true); gl.depthMask(false); drawObj(P2, u, o); } } // 先に奥行きだけ：体の うらがわや 中の部品が すけて 重ならない
      // 光る粒
      const np = Math.min(fr.parts ? fr.parts.n : 0, PMAX), PP = np > 0 ? get('part', SH.PVS, SH.PFS) : null; if (PP) { gl.blendFunc(gl.ONE, gl.ONE); const v = use(PP); gl.uniformMatrix4fv(v.uVP, false, st.vp); gl.uniform1f(v.uScale, st.h * 0.6); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fr.parts.a.subarray(0, np * 8)); attrs(PP, [['aPos', 3, gl.FLOAT, false, 32, 0], ['aSize', 1, gl.FLOAT, false, 32, 12], ['aCol', 4, gl.FLOAT, false, 32, 16]]); gl.drawArrays(gl.POINTS, 0, np); st.draws++; }
      gl.depthMask(true); gl.disable(gl.BLEND); if (post) postEnd();
      if (snap) { const cb = snap; snap = null; try { cb(canvas); } catch (e) { /* ignore */ } }
      st.ms = root.performance ? performance.now() - t0 : 0;
    }
    const s0 = () => lvl.sky || {};
    // 大きな天体：画面に入るぶんだけ、まわりの四角にだけ描く
    function deco(cam, vw, tn, q, oy) {
      const P = get('deco', SH.DVS, SH.DFS); if (!P) return; gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const u = use(P), fvd = Math.atan(Math.hypot(tn * (1 + Math.abs(oy)), tn * st.aspect)); gl.uniform3fv(u.uF, cam.f); gl.uniform3fv(u.uR, vw.r); gl.uniform3fv(u.uU, vw.u); gl.uniform3fv(u.uSun, sk.sun); gl.uniform3fv(u.uSunC, sk.sunc); gl.uniform1f(u.uTan, tn); gl.uniform1f(u.uAsp, st.aspect); gl.uniform1f(u.uQ, q === 0 ? 0.4 : q); gl.uniform1f(u.uOy, oy);
      for (let k = 0; k < 3 && k < lvl.deco.length; k++) { const d = lvl.deco[k], dr = norm(d.dir), D = 300, par = 0.012, pp = norm([dr[0] * D - cam.p[0] * par, dr[1] * D - cam.p[1] * par, dr[2] * D - cam.p[2] * par]), sn = Math.min(0.5, d.r * 1.6 / D), ang = Math.asin(sn), ext = ang * (d.ring ? 2.6 : 2.2), x = dot(pp, vw.r), y = dot(pp, vw.u), z = dot(pp, cam.f), a0 = Math.acos(clamp(z, -1, 1)); if (a0 > fvd + ext) continue;
        let cx = 0, cy = 0, sx = 1, sy = 1 + Math.abs(oy); if (z > 0.35) { const te = Math.tan(Math.min(1.45, ext)); cx = x / (z * tn * st.aspect); cy = y / (z * tn); const g = 1 + Math.hypot(cx * tn * st.aspect, cy * tn) * 0.9; sx = Math.min(4, (te / tn) / st.aspect * g + 0.02); sy = Math.min(4, (te / tn) * g + 0.02); }
        gl.uniform2f(u.uCt, cx, cy); gl.uniform2f(u.uSz, sx, sy); gl.uniform4f(u.uB, pp[0], pp[1], pp[2], sn); gl.uniform3fv(u.uBC, d.col); gl.uniform1f(u.uBR, d.ring ? 1 : 0); quad(P); }
    }
    // ---- しあげ：1まいの絵に描いてから、輪かく・にじむ光・四すみ・（レーンの）放射ブラー。にじむのは「光るもの」だけ（アルファに 光の強さが 入っている）
    const PO = { w: 0, h: 0, ms: null, tex: null, f: null, b: [], bad: false };
    function postFree() { const d = o => { if (!o) return; if (o.f) gl.deleteFramebuffer(o.f); if (o.d) gl.deleteRenderbuffer(o.d); if (o.t) gl.deleteTexture(o.t); if (o.c) gl.deleteRenderbuffer(o.c); }; d(PO.ms); d(PO.f); PO.b.forEach(d); PO.ms = PO.f = null; PO.b = []; PO.w = 0; }
    function postBegin() {
      if (PO.bad) return false; if (PO.w !== st.w || PO.h !== st.h || !PO.f) { postFree(); const w = st.w, h = st.h, t = mkTex(w, h), f = mkF(t, w, h, !MS); PO.f = { f: f.f, d: f.d, t }; let ok = f.ok;
        if (ok && MS > 1) { const m = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() }; gl.bindRenderbuffer(gl.RENDERBUFFER, m.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, MS, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, m.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, MS, gl.DEPTH_COMPONENT16, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, m.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, m.d); ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; PO.ms = m; }
        if (!ok) { postFree(); PO.bad = true; return false; } PO.w = w; PO.h = h; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, PO.ms ? PO.ms.f : PO.f.f); return true;
    }
    function postEnd() {
      const bloom = st.post && st.q === 2, w = st.w, h = st.h; if (PO.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, PO.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, PO.f.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); st.passes++; }
      flatState(); const pass = (P, dst, W, H, src, o) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst); gl.viewport(0, 0, W, H); const u = use(P); bindT(0, src); gl.uniform1i(u.uS, 0); if (o) o(u); quad(P); st.passes++; };
      if (bloom && !PO.b.length) for (const k of [4, 4, 12, 12]) { const W = Math.max(16, Math.round(w / k)), H = Math.max(16, Math.round(h / k)), t = mkTex(W, H), f = mkF(t, W, H); PO.b.push({ f: f.f, t, W, H }); }
      const Bp = bloom && get('bright', SH.QVS, SH.BRFS), Bl = bloom && get('blur', SH.QVS, SH.BLFS), ok = !!(Bp && Bl), [a, b, c, d] = PO.b; if (ok) { pass(Bp, a.f, a.W, a.H, PO.f.t); const bl = (s, e, x, y) => pass(Bl, e.f, e.W, e.H, s.t, u => gl.uniform2f(u.uD, x / s.W, y / s.H)); bl(a, b, 1, 0); bl(b, a, 0, 1); bl(a, d, 1.6, 0); bl(d, c, 0, 1.2); bl(c, d, 1.4, 0); bl(d, c, 0, 1.4); }
      const Pc = get('comp' + (ok ? 'B' : '') + (PO.ms ? '' : 'F'), SH.QVS, (ok ? '#define BLOOM\n' : '') + (PO.ms ? '' : '#define FXAA\n') + SH.COFS); if (!Pc) { PO.bad = true; return; }
      pass(Pc, null, w, h, PO.f.t, u => { if (ok) { bindT(3, a.t); bindT(4, c.t); gl.uniform1i(u.uBl, 3); gl.uniform1i(u.uBl2, 4); gl.uniform1f(u.uBk, 0.9); } gl.uniform1f(u.uBs, st.blur || 0); gl.uniform1f(u.uVg, sk.look.vg == null ? 0.26 : sk.look.vg); if (u.uPx) gl.uniform2f(u.uPx, 1 / w, 1 / h); gl.uniform3fv(u.uGr, sk.look.gr || WHITE); }); gl.activeTexture(gl.TEXTURE0); gl.depthMask(true);
    }
    function setGlow(m) { st.glowMode = m | 0; st.post = st.glowMode === 1; if (st.glowMode === 0) { st.pn = 0; st.pe = 0; } }
    // にじむ光の 自動：はじめの数秒のフレーム時間が元気なときだけオン。オンにしたあとに遅くなったらそのセッションは二度とオンにしない
    function glowAuto(ms) {
      if (st.glowMode !== 0 || st.pban || st.q < 2) { if (st.glowMode === 0 && st.q < 2) st.post = false; return; }
      st.pn++; st.pe = st.pn === 1 ? ms : st.pe * 0.9 + ms * 0.1;
      if (!st.post) { if (st.pn >= (st.coarse ? 240 : 90) && st.pe < 18) { st.post = true; st.pn = 0; } }
      else if (st.pn > 90 && st.pe > 24) { st.post = false; st.pban = true; }
    }
    function adapt(frameMs) { glowAuto(frameMs); if (st.fixed) return; st.ema = st.ema * 0.93 + frameMs * 0.07; st.cool++; if (st.cool < 50) return; if (st.ema > 29 && st.q > 0) { st.q--; st.cool = 0; applyQ(); } else if (st.ema < 18 && st.q < 2 && st.cool > 300) { st.q++; st.cool = 0; applyQ(); } }
    function project(x, y, z) { const m = st.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w <= 0.1) return null; const nx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, ny = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; return { x: (nx * 0.5 + 0.5) * st.cw, y: (1 - (ny * 0.5 + 0.5)) * st.ch, w, in: Math.abs(nx) < 1 && Math.abs(ny) < 1 }; }
    function dispose() { try { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } catch (x) { /* ignore */ } }
    applyQ();
    return { render, resize, load, mesh, info, setQuality, adapt, project, dispose, free, postFree, setGlow, state: st, gl, M, MB, hex, mix, canvas, snap(cb) { snap = cb; } };
  }
  const GalaxyGL = { create, M, MB, hex, mix, PAL, LOOK, PROPS, PH: { mt, SOFT, GLOSS, ROCK, LEAF, BARK, BRASS }, bodyMesh, frustum, inFrustum, LAZY_R };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyGL; else root.GalaxyGL = GalaxyGL;
})(typeof window !== 'undefined' ? window : globalThis);
