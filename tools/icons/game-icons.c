// ゲームごとのアイコンを描く、小さなパストレーサー（場面は tools/game-icons.py が書き出す）
//   gcc -O3 -march=native -ffast-math -o game-icons game-icons.c -lm && ./game-icons scene.txt 512 48 > icon.ppm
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
#include <string.h>
typedef struct { int mat, type, op, tex, tmat, np, p0; float k, a[6], R[9], t[3], sx, sy, zc, br; } P;
typedef struct { int p0, n; V c; float r; int glass; } G;
typedef struct { V c; int type; float rough; } Mt;
static P pr[4000]; static int np; static G gr[2000]; static int ng; static Mt mt[64]; static float pts[40000][2]; static int npt; static unsigned char *tx[32]; static int tw[32], th[32]; static V bg0, bg1; static int bgp; static float bgx, bgy;
static int act[2000], na; static int M, MP;
static float rb3(V p, float a, float b, float c, float r) { float x = fabsf(p.x) - a + r, y = fabsf(p.y) - b + r, z = fabsf(p.z) - c + r, X = fmaxf(x, 0), Y = fmaxf(y, 0), Z = fmaxf(z, 0); return sqrtf(X * X + Y * Y + Z * Z) + fminf(fmaxf(x, fmaxf(y, z)), 0) - r; }
static float ext(float d2, float z, float h, float r) { float a = d2 + r, b = fabsf(z) - h + r, A = fmaxf(a, 0), B = fmaxf(b, 0); return sqrtf(A * A + B * B) + fminf(fmaxf(a, b), 0) - r; }
static V loc(const P *q, V p) { p.x -= q->t[0]; p.y -= q->t[1]; p.z -= q->t[2]; const float *R = q->R; return v(R[0] * p.x + R[3] * p.y + R[6] * p.z, R[1] * p.x + R[4] * p.y + R[7] * p.z, R[2] * p.x + R[5] * p.y + R[8] * p.z); }
static float ev(const P *q, V w) {
  V p = loc(q, w); const float *a = q->a;
  switch (q->type) {
    case 0: return sqrtf(dot(p, p)) - a[0];
    case 1: return rb3(p, a[0], a[1], a[2], a[3]);
    case 2: return ext(sqrtf(p.x * p.x + p.y * p.y) - a[0], p.z, a[1], a[2]);
    case 3: { float t = cl(p.y / a[0], 0, 1), y = p.y - a[0] * t; return (sqrtf(p.x * p.x + y * y + p.z * p.z) - mix(a[1], a[2], t)) * .95f; }
    case 4: { float x = sqrtf(p.x * p.x + p.y * p.y) - a[0]; return sqrtf(x * x + p.z * p.z) - a[1]; }
    case 5: { V b = v(p.x / a[0], p.y / a[1], p.z / a[2]), c = v(b.x / a[0], b.y / a[1], b.z / a[2]); float k0 = sqrtf(dot(b, b)), k1 = sqrtf(dot(c, c)); return k1 < 1e-5f ? -fminf(a[0], fminf(a[1], a[2])) : fmaxf(k0 * (k0 - 1) / k1, (k0 - 1) * fminf(a[0], fminf(a[1], a[2]))) * .9f; }
    case 6: { float bz = fabsf(p.z) - a[0], bb = sqrtf(p.x * p.x + p.y * p.y) - q->br; if (bb > .3f || bz > .5f) return fmaxf(bb, bz) - a[1] * 0; float d = 1e9f, s = 1; int n = q->np; float (*c)[2] = pts + q->p0; for (int i = 0, j = n - 1; i < n; j = i++) { float ex = c[j][0] - c[i][0], ey = c[j][1] - c[i][1], wx = p.x - c[i][0], wy = p.y - c[i][1], h = cl((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-12f), 0, 1), bx = wx - ex * h, by = wy - ey * h; d = fminf(d, bx * bx + by * by); int A = p.y >= c[i][1], B = p.y < c[j][1], C = ex * wy > ey * wx; if ((A && B && C) || (!A && !B && !C)) s = -s; } return ext(s * sqrtf(d), p.z, a[0], a[1]); }
    case 7: { float h = cl(p.z / a[2] * .5f + .5f, 0, 1), r = mix(a[0], a[1], h), sl = (a[0] - a[1]) / (2 * a[2]); return ext(sqrtf(p.x * p.x + p.y * p.y) - r, p.z, a[2], a[3]) / sqrtf(1 + sl * sl); }
    case 8: { float w = a[4] * sinf(p.x * a[5] + p.z * 5) ; p.y -= w * ss(-a[1], a[1], p.y); return rb3(p, a[0], a[1], a[2], a[3]) * .8f; }
  }
  return 1e9f;
}
static float gev(const G *g, V p, int *mp) {
  float d = 1e9f; int m = g->p0; for (int i = g->p0; i < g->p0 + g->n; i++) { const P *q = pr + i; float e = ev(q, p);
    if (q->op) { float k = q->k > .001f ? q->k : .001f, c = -e, h = cl(.5f - .5f * (d - c) / k, 0, 1); if (c > d - .001f && q->mat >= 0) m = i; d = fmaxf(d, c) + k * h * (1 - h); }
    else { if (e < d) m = i; d = q->k > .001f && d < 1e8f ? smin(d, e, q->k) : fminf(d, e); } }
  *mp = m; return d;
}
static float sdf(V p) {
  float best = p.z; MP = -1; for (int j = 0; j < na; j++) { const G *g = gr + act[j]; V q = add(p, mul(g->c, -1)); float b = sqrtf(dot(q, q)) - g->r; if (b > best) continue; if (b > .25f) { best = fminf(best, b + .02f); MP = -2; continue; } int m; float d = gev(g, p, &m); if (d < best) { best = d; MP = m; } } return best;
}
static void cull(V o, V d, int skip) { na = 0; for (int j = 0; j < ng; j++) { if (j == skip) continue; V q = add(gr[j].c, mul(o, -1)); float t = dot(q, d), l = dot(q, q) - (t > 0 ? t * t : 0); if (l < (gr[j].r + .01f) * (gr[j].r + .01f)) act[na++] = j; } }
static V env(V d) { // 明かり：左上の 大きな面・右の 細い面・うしろの空
  V c = v(.20f, .27f, .42f); c = mul(c, .34f + .42f * d.y); if (d.y < 0) c = add(c, mul(v(.55f, .30f, .16f), -d.y * .5f));
  V L = norm(v(-.55f, .72f, .62f)); float k = dot(d, L); c = add(c, mul(v(1, .93f, .82f), 5.6f * ss(.87f, .93f, k)));
  L = norm(v(.88f, .05f, .5f)); k = dot(d, L); c = add(c, mul(v(.55f, .8f, 1), 2.6f * ss(.90f, .95f, k)));
  L = norm(v(.1f, -.8f, .55f)); k = dot(d, L); c = add(c, mul(v(1, .55f, .3f), .9f * ss(.8f, .95f, k)));
  c = add(c, mul(v(1, .98f, .95f), .42f * ss(.72f, .98f, d.z))); return c;
}

static V bg(V p) { float x = p.x - bgx, y = p.y - bgy, r = sqrtf(p.x * p.x + p.y * p.y), t = 0; if (bgp == 1) t = .30f * ss(-.12f, .12f, cosf(atan2f(y, x) * 9 + 1.2f)) * (1 - .25f * r); if (bgp == 2) { int c = ((int)floorf(p.x * 2.5f + 10) + (int)floorf(p.y * 2.5f + 10)) & 1; t = c ? .14f : 0; }
  if (bgp == 3) { float gx = p.x * 7, gy = p.y * 7; int ix = floorf(gx), iy = floorf(gy); uint32_t h = (ix * 73856093u) ^ (iy * 19349663u); h ^= h >> 13; h *= 1274126177u; h ^= h >> 16; float fx = gx - ix - .5f - ((h & 255) / 255.f - .5f) * .6f, fy = gy - iy - .5f - ((h >> 8 & 255) / 255.f - .5f) * .6f; if ((h >> 16 & 7) < 3) { float s = .05f + (h >> 20 & 15) / 15.f * .11f, q = sqrtf(fx * fx + fy * fy); if (q < s) return v(1.f, .93f, .75f); } }
  float u = cl(.5f + .42f * p.y, 0, 1); return mul(v(mix(bg0.x, bg1.x, u), mix(bg0.y, bg1.y, u), mix(bg0.z, bg1.z, u)), 1 + t); }
static V trace(V o, V d) {
  V T = v(1, 1, 1), L = v(0, 0, 0); int skip = -1, thru = 0;
  for (int b = 0; b < 7; b++) {
    cull(o, d, skip); float t = 0; int hit = 0, mp = -1; for (int i = 0; i < 130; i++) { V p = add(o, mul(d, t)); if (p.z > 1.7f && d.z > 0) break; float h = sdf(p); if (h < .0005f && MP > -2) { hit = 1; mp = MP; break; } t += h * .88f; if (t > 9) break; }
    if (!hit) return add(L, had(T, env(d)));
    V p = add(o, mul(d, t)), n; if (mp < 0) n = v(0, 0, 1); else { float e = .0012f; n = norm(v(sdf(add(p, v(e, 0, 0))) - sdf(add(p, v(-e, 0, 0))), sdf(add(p, v(0, e, 0))) - sdf(add(p, v(0, -e, 0))), sdf(add(p, v(0, 0, e))) - sdf(add(p, v(0, 0, -e))))); }
    V al; int ty = 9; float ro = .06f; if (mp < 0) al = bg(p); else { const P *q = pr + mp; Mt *m = mt + q->mat; if (q->tex >= 0) { V l = loc(q, p); if (l.z > q->zc) { float u = l.x / q->sx * .5f + .5f, w = .5f - l.y / q->sy * .5f; int k = q->tex; if (u > 0 && u < 1 && w > 0 && w < 1 && tx[k][(int)(w * th[k]) * tw[k] + (int)(u * tw[k])] > 127) m = mt + q->tmat; } } al = m->c; ty = m->type; ro = m->rough; }
    float ct = cl(-dot(n, d), 0, 1), f5 = powf(1 - ct, 5); V R; do { R = v(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); } while (dot(R, R) > 1 || dot(R, R) < 1e-4f); R = norm(R);
    if (ty == 3) { L = add(L, had(T, mul(al, ro))); return L; }
    float F = ty == 9 ? 0 : ty == 4 ? .015f : .045f + .7f * f5; V refl = add(d, mul(n, -2 * dot(d, n)));
    if (ty == 2) { int gi = 0; for (int j = 0; j < ng; j++) if (mp >= gr[j].p0 && mp < gr[j].p0 + gr[j].n) gi = j; if (dot(n, d) > 0) { o = p; skip = gi; if (thru++ < 6) b--; continue; } if (rnd() < .05f + .8f * f5) { o = add(p, mul(n, .003f)); d = refl; skip = -1; } else { T = had(T, al); o = p; skip = gi; if (thru++ < 6) b--; } continue; }
    skip = -1; o = add(p, mul(n, .003f));
    if (ty == 1) { T = had(T, v(mix(al.x, 1, f5), mix(al.y, 1, f5), mix(al.z, 1, f5))); d = norm(add(refl, mul(R, ro))); if (dot(d, n) < 0) d = add(d, mul(n, -2 * dot(d, n))); }
    else if (rnd() < F) d = norm(add(refl, mul(R, ro)));
    else { T = had(T, al); d = norm(add(n, mul(R, .999f))); }
    if (b > 1) { float q = fmaxf(T.x, fmaxf(T.y, T.z)); if (q < .02f || rnd() > q) return L; T = mul(T, 1 / q); }
  }
  return L;
}
static float tone(float x) { x *= .92f; x = x * (2.51f * x + .03f) / (x * (2.43f * x + .59f) + .14f); x = cl(x, 0, 1); return powf(x, 1 / 2.2f); }

int main(int c, char **a) {
  FILE *f = fopen(a[1], "r"); int N = atoi(a[2]), spp = atoi(a[3]); char s[16]; if (!f) return 1;
  while (fscanf(f, "%15s", s) == 1) {
    if (!strcmp(s, "bg")) { if (fscanf(f, "%f%f%f%f%f%f%d%f%f", &bg0.x, &bg0.y, &bg0.z, &bg1.x, &bg1.y, &bg1.z, &bgp, &bgx, &bgy) != 9) return 2; }
    else if (!strcmp(s, "mat")) { int i; if (fscanf(f, "%d", &i) != 1) return 2; Mt *m = mt + i; if (fscanf(f, "%f%f%f%d%f", &m->c.x, &m->c.y, &m->c.z, &m->type, &m->rough) != 5) return 2; }
    else if (!strcmp(s, "tex")) { int i, w, h; char n[300]; if (fscanf(f, "%d%d%d%299s", &i, &w, &h, n) != 4) return 2; tw[i] = w; th[i] = h; tx[i] = malloc(tw[i] * th[i]); FILE *g = fopen(n, "rb"); if (!g || fread(tx[i], 1, tw[i] * th[i], g) != (size_t)(tw[i] * th[i])) return 3; fclose(g); }
    else if (!strcmp(s, "grp")) { G *g = gr + ng++; g->p0 = np; if (fscanf(f, "%d%f%f%f%f", &g->n, &g->c.x, &g->c.y, &g->c.z, &g->r) != 5) return 2; }
    else if (!strcmp(s, "p")) { P *q = pr + np++; int n = 0; n += fscanf(f, "%d%d%d%f", &q->type, &q->op, &q->mat, &q->k); for (int i = 0; i < 6; i++) n += fscanf(f, "%f", q->a + i); for (int i = 0; i < 9; i++) n += fscanf(f, "%f", q->R + i); for (int i = 0; i < 3; i++) n += fscanf(f, "%f", q->t + i); n += fscanf(f, "%d%d%f%f%f%d", &q->tex, &q->tmat, &q->sx, &q->sy, &q->zc, &q->np); if (n != 28) return 4; q->p0 = npt; q->br = 0; for (int i = 0; i < q->np; i++, npt++) { if (fscanf(f, "%f%f", pts[npt], pts[npt] + 1) != 2) return 5; q->br = fmaxf(q->br, hypotf(pts[npt][0], pts[npt][1])); } }
  }
  unsigned char *im = malloc(N * N * 3); V O = v(0, -1.15f, 5.2f), F = norm(mul(add(O, v(0, 0, -.12f)), -1)), Rt = v(1, 0, 0), U = v(0, F.z * -1, F.y); float fl = sqrtf(dot(O, O));
  for (int y = 0; y < N; y++) for (int x = 0; x < N; x++) {
    V s = v(0, 0, 0); rs = (uint32_t)(y * 7919 + x * 104729 + 12345) | 1; for (int i = 0; i < 6; i++) rnd();
    for (int i = 0; i < spp; i++) { float px = (2 * (x + rnd()) / N - 1), py = (1 - 2 * (y + rnd()) / N); V d = norm(add(mul(F, fl), add(mul(Rt, px), mul(U, py)))); V q = trace(O, d); s = add(s, v(fminf(q.x, 5), fminf(q.y, 5), fminf(q.z, 5))); }
    s = mul(s, 1.f / spp); im[(y * N + x) * 3] = 255 * tone(s.x) + .5f; im[(y * N + x) * 3 + 1] = 255 * tone(s.y) + .5f; im[(y * N + x) * 3 + 2] = 255 * tone(s.z) + .5f;
  }
  printf("P6\n%d %d\n255\n", N, N); fwrite(im, 1, N * N * 3, stdout); return 0;
}
