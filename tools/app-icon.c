// ひまつぶし工房のアプリアイコン（歯車＋十字ボタン＋4色のボタン）を描く、小さなパストレーサー。
//   gcc -O3 -ffast-math -o app-icon app-icon.c -lm && ./app-icon 1024 96 0.80 > icon.ppm   （大きさ・サンプル数・印の大きさ）
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
typedef struct { float x, y, z; } V;
static V v(float x, float y, float z) { V r = { x, y, z }; return r; }
static V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V norm(V a) { return mul(a, 1 / sqrtf(dot(a, a))); }
static float cl(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static float mix(float a, float b, float t) { return a + (b - a) * t; }
static float smin(float a, float b, float k) { float h = cl(.5f + .5f * (b - a) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); }
static float ss(float a, float b, float x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
static uint32_t rs = 1;
static float rnd(void) { rs ^= rs << 13; rs ^= rs >> 17; rs ^= rs << 5; return (rs >> 8) * (1.f / 16777216); }
static float S = 1;
static const float ROT = -.17f;
static float extr(float d2, float z, float h, float r) { float a = d2 + r, b = fabsf(z) - h + r, A = a > 0 ? a : 0, B = b > 0 ? b : 0, m = a > b ? a : b; return sqrtf(A * A + B * B) + (m < 0 ? m : 0) - r; }
static float rbox(float x, float y, float a, float b, float r) { x = fabsf(x) - a + r; y = fabsf(y) - b + r; float X = x > 0 ? x : 0, Y = y > 0 ? y : 0, m = x > y ? x : y; return sqrtf(X * X + Y * Y) + (m < 0 ? m : 0) - r; }
static int M;
static float sdf(V p) {
  float best = p.z; M = 0; p = mul(p, 1 / S); float c = cosf(ROT), s = sinf(ROT), x = c * p.x + s * p.y, y = -s * p.x + c * p.y, z = p.z, d; best /= S;
  if (z - .75f > .1f && z - .5f > best) return best * S;
  float r = sqrtf(x * x + y * y), a = atan2f(y, x), n = 9, w = 6.2831853f / n; a = a - w * roundf(a / w);
  // 歯車（真ちゅう）
  float tx = r * cosf(a) - .80f, ty = r * sinf(a), g2 = smin(r - .76f, rbox(tx, ty, .17f, .135f - .13f * cl(tx, -.1f, .17f) , .055f), .07f);
  d = extr(g2, z - .20f, .17f, .055f);
  { float hole = .612f - r; float cut = z > .16f ? hole : hole; float k = .04f, h = cl(.5f - .5f * (d - cut) / k, 0, 1); float o = fmaxf(d, cut); d = o + k * h * (1 - h); }
  float groove = sqrtf((r - .700f) * (r - .700f) + (z - .385f) * (z - .385f)) - .028f; if (-groove > d) d = -groove;
  if (d < best) { best = d; M = 1; }
  // くぼみの底（こい藍のほうろう）
  d = extr(r - .63f, z - .07f, .09f, .02f); if (d < best) { best = d; M = 2; }
  // 十字ボタン（象牙色）
  { float q = fminf(rbox(x, y, .475f, .112f, .055f), rbox(x, y, .112f, .475f, .055f)); q = smin(rbox(x, y, .475f, .112f, .055f), rbox(x, y, .112f, .475f, .055f), .03f);
    d = extr(q, z - .26f, .15f, .05f); V e = v(x, y, z - .60f); float dim = sqrtf(dot(e, e)) - .215f, k = .02f, h = cl(.5f - .5f * (d + dim) / k, 0, 1); d = fmaxf(d, -dim) + k * h * (1 - h); if (d < best) { best = d; M = 3; } }
  // 4色の まるいボタン
  { float X = fabsf(x) - .302f, Y = fabsf(y) - .302f, Z = z - .19f; float k0 = sqrtf(X * X + Y * Y + Z * Z * .72f) ; d = (k0 - .170f) * .9f; if (d < best) { best = d; M = x < 0 ? (y > 0 ? 4 : 6) : (y > 0 ? 5 : 7); } }
  return best * S;
}
static V env(V d) { // 明かり：左上の 大きな面・右の 細い面・うしろの空
  V c = v(.20f, .27f, .42f); c = mul(c, .34f + .42f * d.y); if (d.y < 0) c = add(c, mul(v(.55f, .30f, .16f), -d.y * .5f));
  V L = norm(v(-.55f, .72f, .62f)); float k = dot(d, L); c = add(c, mul(v(1, .93f, .82f), 5.6f * ss(.87f, .93f, k)));
  L = norm(v(.88f, .05f, .5f)); k = dot(d, L); c = add(c, mul(v(.55f, .8f, 1), 2.6f * ss(.90f, .95f, k)));
  L = norm(v(.1f, -.8f, .55f)); k = dot(d, L); c = add(c, mul(v(1, .55f, .3f), .9f * ss(.8f, .95f, k)));
  c = add(c, mul(v(1, .98f, .95f), .42f * ss(.72f, .98f, d.z))); return c;
}
static V albedo(int m, V p) {
  switch (m) { case 1: return v(1.0f, .56f, .13f); case 2: return v(.012f, .022f, .06f); case 3: return v(.84f, .77f, .62f); case 4: return v(.90f, .055f, .06f); case 5: return v(1.0f, .48f, .01f); case 6: return v(.01f, .50f, .22f); case 7: return v(.02f, .22f, .90f); }
  float a = atan2f(p.y - .02f, p.x), r = sqrtf(p.x * p.x + p.y * p.y), k = cosf(a * 9 + 1.2f), t = ss(-.12f, .12f, k) * (1 - .25f * r); // うしろ：青緑に 光のすじ
  float u = cl(.5f + .42f * p.y, 0, 1); V A = v(mix(.012f, .02f, u), mix(.055f, .27f, u), mix(.17f, .40f, u)); return mul(A, 1 + .32f * t);
}
static V trace(V o, V d) {
  V T = v(1, 1, 1), L = v(0, 0, 0);
  for (int b = 0; b < 5; b++) {
    float t = 0; int hit = 0, m = 0; for (int i = 0; i < 140; i++) { V p = add(o, mul(d, t)); float h = sdf(p); if (h < .0004f) { hit = 1; m = M; break; } t += h * .85f; if (t > 9) break; }
    if (!hit) return add(L, had(T, env(d)));
    V p = add(o, mul(d, t)); float e = .0012f; V n = norm(v(sdf(add(p, v(e, 0, 0))) - sdf(add(p, v(-e, 0, 0))), sdf(add(p, v(0, e, 0))) - sdf(add(p, v(0, -e, 0))), sdf(add(p, v(0, 0, e))) - sdf(add(p, v(0, 0, -e)))));
    V al = albedo(m, p); float ct = cl(-dot(n, d), 0, 1), f5 = powf(1 - ct, 5); o = add(p, mul(n, .003f));
    V R; do { R = v(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); } while (dot(R, R) > 1 || dot(R, R) < 1e-4f); R = norm(R);
    float F = m == 0 ? .0f : .045f + .7f * f5; V refl = add(d, mul(n, -2 * dot(d, n)));
    if (m == 1) { T = had(T, v(mix(al.x, 1, f5), mix(al.y, 1, f5), mix(al.z, 1, f5))); d = norm(add(refl, mul(R, .20f))); if (dot(d, n) < 0) d = add(d, mul(n, -2 * dot(d, n))); }
    else if (rnd() < F) d = norm(add(refl, mul(R, .06f)));
    else { T = had(T, al); d = norm(add(n, mul(R, .999f))); }
    if (b > 1) { float q = fmaxf(T.x, fmaxf(T.y, T.z)); if (q < .02f || rnd() > q) return L; T = mul(T, 1 / q); }
  }
  return L;
}
static float tone(float x) { x *= .92f; x = x * (2.51f * x + .03f) / (x * (2.43f * x + .59f) + .14f); x = cl(x, 0, 1); return powf(x, 1 / 2.2f); }
int main(int c, char **a) {
  int N = c > 1 ? atoi(a[1]) : 256, spp = c > 2 ? atoi(a[2]) : 16; S = c > 3 ? atof(a[3]) : .8f;
  unsigned char *im = malloc(N * N * 3); V O = v(0, -1.15f, 5.2f), F = norm(mul(add(O, v(0, 0, -.12f)), -1)), Rt = v(1, 0, 0), U = v(0, F.z * -1, F.y); float fl = sqrtf(dot(O, O));
  for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) {
    V s = v(0, 0, 0); rs = (uint32_t)(y * 7919 + x * 104729 + 12345) | 1; for (int i = 0; i < 6; i++) rnd();
    for (int i = 0; i < spp; i++) { float px = (2 * (x + rnd()) / N - 1), py = (1 - 2 * (y + rnd()) / N); V d = norm(add(mul(F, fl), add(mul(Rt, px), mul(U, py)))); V q = trace(O, d); s = add(s, v(fminf(q.x, 9), fminf(q.y, 9), fminf(q.z, 9))); }
    s = mul(s, 1.f / spp); im[(y * N + x) * 3] = 255 * tone(s.x) + .5f; im[(y * N + x) * 3 + 1] = 255 * tone(s.y) + .5f; im[(y * N + x) * 3 + 2] = 255 * tone(s.z) + .5f;
  }
  printf("P6\n%d %d\n255\n", N, N); fwrite(im, 1, N * N * 3, stdout); return 0;
}
