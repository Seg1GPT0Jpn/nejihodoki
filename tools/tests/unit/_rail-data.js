// もうひとつの首都圏の テストの 下ごしらえ：data を 読む（PNG は 自分で ほどく）
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), D = path.join(__dirname, '../../../rail/data/');
function png(f) { // 8bit RGB・フィルターあり・とびこし なし だけ
  const b = fs.readFileSync(D + f), W = b.readUInt32BE(16), H = b.readUInt32BE(20), parts = []; if (b[24] !== 8 || b[25] !== 2 || b[28]) throw new Error('png type'); let i = 8; while (i < b.length) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8); if (t === 'IDAT') parts.push(b.subarray(i + 8, i + 8 + n)); i += 12 + n; }
  const r = zlib.inflateSync(Buffer.concat(parts)), o = new Uint8Array(W * H * 4), L = W * 3; let prev = new Uint8Array(L);
  for (let y = 0; y < H; y++) { const f = r[y * (L + 1)], c = new Uint8Array(L); for (let x = 0; x < L; x++) { const v = r[y * (L + 1) + 1 + x], a = x > 2 ? c[x - 3] : 0, u = prev[x], q = x > 2 ? prev[x - 3] : 0; let p = 0; if (f === 1) p = a; else if (f === 2) p = u; else if (f === 3) p = (a + u) >> 1; else if (f === 4) { const e = a + u - q, A = Math.abs(e - a), B = Math.abs(e - u), C = Math.abs(e - q); p = A <= B && A <= C ? a : B <= C ? u : q; } c[x] = v + p; } for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; o[k] = c[x * 3]; o[k + 1] = c[x * 3 + 1]; o[k + 2] = c[x * 3 + 2]; o[k + 3] = 255; } prev = c; }
  return o;
}
const P = require('../../../rail/plan.js'), E = require('../../../rail/engine.js'), K = E.load(JSON.parse(fs.readFileSync(D + 'data.json')));
module.exports = { P, E, K, T: P.terrain(png('terrain.png'), png('water.png'), K.km) };
