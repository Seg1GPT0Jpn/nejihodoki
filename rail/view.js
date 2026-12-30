// もうひとつの首都圏：3Dの 地図（three.js r128）。window.RailView
//   1つの 地図を 首都圏ぜんたい → 町 → 線路ぎわ → 列車の うしろ まで 切れ目なく。単位は km（高さは VX 倍）。地面の 色は ぜんぶ シェーダー（画像の 素材は 使わない）
(function (root) {
  'use strict';
  const T3 = root.THREE, VX = 1.9, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const h2 = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(h2(i, j), h2(i + 1, j), a), mix(h2(i, j + 1), h2(i + 1, j + 1), a), b); };

  const GLSL_LAND = `
uniform sampler2D tA,tB,tC,tN; uniform vec2 uKm; uniform float uYear,uTime,uDist,uNight,uSeason,uThr,uPaper; uniform vec3 uSun,uSunC,uSky,uGnd,uFog,uCam; uniform vec2 uFogR; uniform vec2 uGrid;
varying vec3 vW;
vec4 N(vec2 p){return texture2D(tN,p);}
void main(){
  vec2 uv=vW.xz/uKm; vec4 a=texture2D(tA,uv),b=texture2D(tB,uv); float dens=texture2D(tC,uv).r; vec2 p=vW.xz;
  mat2 rt=mat2(.8,-.6,.6,.8); vec3 n1=mix(N(rt*p*.043).rgb,N(p*.19).rgb,.42)*1.25-.125,n2=N(p*1.7+.3).rgb,n3=N(p*11.).rgb; float near=smoothstep(9.,1.2,uDist),mid=smoothstep(60.,14.,uDist);
  float hm=a.b*a.b*1750.; vec3 n=normalize(vec3((a.r-.5)*2.,.55,(a.g-.5)*2.)); float slope=1.-n.y;
  float L=b.a+((n2.r-.5)*.10*mid+(n3.g-.5)*.10*near)*smoothstep(.999,.96,b.a); float e=max(fwidth(b.a)*1.2,.02); float land=smoothstep(uThr-e,uThr+e,L);
  float made=b.g*255.; float rv=(made<.5||made+1800.<=uYear)?b.r:0.; rv+=(n3.r-.5)*.16*near*step(.12,rv); float re=max(fwidth(b.r),.05); float riv=smoothstep(.42-re,.42+re,rv);
  // --- 陸
  float sp=max(0.,1.-abs(uSeason-.22)*5.),au=max(0.,1.-abs(uSeason-.80)*5.5),wi=max(0.,1.-min(abs(uSeason-1.02),abs(uSeason+.02))*4.6),su=max(0.,1.-sp-au-wi);
  vec3 grass=mix(vec3(.44,.55,.27),vec3(.60,.57,.36),wi*.8); grass=mix(grass,vec3(.52,.62,.30),sp*.6);
  vec3 forest=mix(vec3(.17,.31,.17),vec3(.23,.37,.17),n2.g); forest=mix(forest,mix(vec3(.62,.34,.14),vec3(.42,.36,.16),n2.r),au*.62*smoothstep(.35,.6,n1.g)); forest=mix(forest,vec3(.37,.33,.24),wi*.5*n2.b); forest=mix(forest,vec3(.80,.62,.64),sp*.55*smoothstep(.70,.76,n2.r));
  // 田と 畑：向きの ちがう つぎはぎ
  vec2 fc=floor(p*2.3+n1.rg*1.5); float an=fract(sin(dot(fc,vec2(12.9,78.2)))*437.5)*3.14; vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*p*9.; vec2 fq=floor(q*vec2(1.,1.7)); float hr=fract(sin(dot(fq,vec2(41.3,289.1)))*9135.); vec2 fe=abs(fract(q*vec2(1.,1.7))-.5); float ridge=smoothstep(.42,.49,max(fe.x,fe.y));
  vec3 paddy=mix(vec3(.47,.60,.27),vec3(.55,.63,.28),hr); paddy=mix(paddy,mix(vec3(.45,.55,.40),vec3(.55,.62,.36),smoothstep(.25,.6,hr)),sp*.8); paddy=mix(paddy,mix(vec3(.86,.70,.26),vec3(.74,.62,.28),hr),au*.9); paddy=mix(paddy,mix(vec3(.62,.54,.38),vec3(.55,.52,.34),hr),wi*.9); paddy=mix(paddy,vec3(.40,.44,.24),ridge*.7*mid);
  float flat_=smoothstep(.10,.02,slope)*smoothstep(130.,60.,hm); float fo=clamp(smoothstep(.045,.13,slope+(n1.r-.5)*.09)+smoothstep(140.,320.,hm+n1.b*120.)+smoothstep(.60,.66,n1.g)*.8*smoothstep(8.,20.,hm),0.,1.);
  vec3 c=mix(grass,paddy,flat_*smoothstep(.30,.50,n1.b+.2)); c=mix(c,forest,fo); c=mix(c,vec3(.52,.47,.38),smoothstep(900.,1500.,hm+n1.r*300.)*.75); c=mix(c,vec3(.93,.94,.96),wi*smoothstep(800.,1500.,hm+n2.r*260.)*.7);
  vec3 n4=N(p*63.).rgb; float vn_=smoothstep(3.,.8,uDist); c*=.90+.22*n3.b*near+.12*n2.b; c*=1.+(n4.r-.5)*.42*vn_; c=mix(c,c*vec3(1.12,1.04,.72),vn_*smoothstep(.55,.75,n4.g)*.5);
  // 町：むかしは 瓦と 土、あとは コンクリート
  float mod_=smoothstep(1925.,1975.,uYear); float ur=smoothstep(.36,.74,dens+(n2.r-.5)*.16)*(1.-smoothstep(.20,.40,slope)); vec3 roof=mix(mix(vec3(.45,.43,.42),vec3(.60,.53,.43),n3.r),mix(vec3(.66,.65,.63),vec3(.78,.76,.72),n3.g),mod_);
  vec2 gq=mat2(.92,-.39,.39,.92)*p*7.; vec2 ge=abs(fract(gq)-.5); float st=smoothstep(.43,.47,max(ge.x,ge.y))*mid; roof=mix(roof,mix(vec3(.72,.65,.52),vec3(.50,.51,.53),mod_),st*.8); c=mix(c,roof,ur*mix(.88,.62,near*(1.-mod_)));
  // 砂浜
  float b2=texture2D(tB,uv,3.2).a,b4=texture2D(tB,uv,1.5).a; float sand=smoothstep(uThr+.045,uThr-.06,min(b2,b4+.02)+(n2.g-.5)*.05)*smoothstep(9.,3.,hm)*(1.-ur*.8)*mix(1.,.35,mod_); c=mix(c,vec3(.83,.75,.57),sand*.85); c=mix(c,vec3(.76,.72,.60),smoothstep(.18,.40,rv)*.55*(1.-ur));
  c=pow(c,vec3(2.0));
  // 光
  float sh=getShadowMask(); float dl=max(0.,dot(n,uSun)); vec3 li=uSunC*dl*sh+mix(uGnd,uSky,n.y*.5+.5); vec3 col=c*li;
  // --- 水
  float sea=max(1.-land,riv); if(sea>.002){ vec3 v=normalize(uCam-vW); vec2 w=p*mix(.7,5.,near); vec2 r1=N(w+uTime*vec2(.012,.007)).rg-.5,r2=N(w*2.3-uTime*vec2(.010,.014)).gb-.5; vec3 wn=normalize(vec3((r1.x+r2.x)*.35,1.,(r1.y+r2.y)*.35));
    float dep=riv>1.-land?.25:smoothstep(uThr*.95,uThr*.12,texture2D(tB,uv,5.5).a*.6+texture2D(tB,uv,7.).a*.4); vec3 wc=mix(vec3(.13,.36,.37),vec3(.018,.085,.17),dep); float fr=pow(1.-max(0.,dot(v,wn)),4.); vec3 hf=normalize(uSun+v); float gl=pow(max(0.,dot(wn,hf)),180.)*1.6;
    vec3 wl=wc*(uSunC*.75*max(.15,uSun.y)+uSky*.8)*(.75+.25*sh); wl=mix(wl,uFog*.95,fr*.55)+uSunC*gl; float fo2=smoothstep(uThr-.07,uThr-.015,b.a+(n3.r-.5)*.06+sin(uTime*.8+n2.r*18.)*.012)*(1.-riv)*near; wl=mix(wl,vec3(.85,.9,.9)*(uSunC*.5+uSky*.5),fo2*.34); col=mix(col,wl,sea); }
  // 夜の 明かり
  float lit=ur*uNight*(1.-sea); col+=lit*mix(vec3(.55,.30,.10),vec3(.95,.70,.38),mod_)*(.10+.75*smoothstep(.58,.80,n3.g*.6+n2.b*.5)*mix(.5,1.,mod_))*mix(.35,1.1,smoothstep(1880.,1935.,uYear));
  // 紙の 地図：遠い ほど 等高線と 生成りの 紙
  float ct=hm/100.; float cw=fwidth(ct); float line=(1.-smoothstep(0.,1.1,abs(fract(ct+.5)-.5)/max(cw,1e-4)))*smoothstep(.9,.25,cw)*(1.-sea)*smoothstep(60.,160.,hm);
  float pm=uPaper; vec3 pap=mix(col,dot(col,vec3(.33,.5,.17))*vec3(1.13,1.03,.84)+.03,.34); col=mix(col,pap,pm); col=mix(col,col*vec3(.70,.60,.48),line*.55*max(pm,.25*mid)); float cl=(1.-smoothstep(0.,1.4,abs(b.a-uThr)/max(fwidth(b.a),1e-4)*.5)); col=mix(col,vec3(.24,.27,.27),cl*.55*pm);
  float fd=length(vW-uCam); col=mix(col,uFog,smoothstep(uFogR.x,uFogR.y,fd)*.85);
  gl_FragColor=vec4(pow(max(col,0.),vec3(.4545)),1.);
}`;
  const LAND_V = `#include <common>
#include <shadowmap_pars_vertex>
varying vec3 vW;
void main(){
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
vW=(modelMatrix*vec4(position,1.)).xyz; }`;
  const LAND_F = '#include <common>\n#include <packing>\n#include <bsdfs>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n' + GLSL_LAND;
  // 線路：遠くでは 地図の 記号、近くでは 枕木と レール
  const RAIL_V = `attribute vec2 aDir; attribute vec4 aI; attribute vec3 aC; uniform float uYear,uDist,uW; varying vec3 vC,vW; varying vec4 vI; varying float vA;
void main(){ vec3 q=position; float s=aI.x,o=abs(s)>1.5?1.:0.; float w=uW*(aI.w>5.5?1.25:1.); float up=uDist*.0022+.0012; float br=(aI.z>2.5&&aI.z<4.5)?1.:0.;
  float sx=o>.5?sign(s)*w*(br>.5?1.02:mix(2.1,1.,smoothstep(8.,22.,uDist))):s*w; q.x+=aDir.x*sx; q.z+=aDir.y*sx; q.y+=up; if(o>.5) q.y=br>.5?q.y-w*.55:min(q.y-.0002,mix(q.y,aI.y+up*.3,.95));
  vI=vec4(s,aI.z,aI.w,0.); vC=aC; vA=uv.x; if(uv.y>uYear) q.y=-90.; vW=q; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`;
  const RAIL_F = `uniform float uDist,uW,uTime,uGhost; uniform vec3 uSunC,uSky,uFog,uCam; uniform vec2 uFogR; varying vec3 vC,vW; varying vec4 vI; varying float vA;
void main(){ float x=vI.x,ax=abs(x); float near=smoothstep(4.2,1.6,uDist); vec3 li=uSunC*.72+uSky*.85; vec3 c;
  if(ax>1.02){ c=vI.y>2.5&&vI.y<4.5?vec3(.50,.27,.20):(vI.y>5.5?vec3(.55,.52,.48):vec3(.42,.47,.26)); c*=li*.85; }
  else { float t=vA/(uW*.9); vec3 bal=vec3(.50,.45,.40)*(.85+.3*fract(sin(dot(floor(vec2(x*14.,vA/uW*14.)),vec2(12.9,78.2)))*4375.)); float sl=step(ax,.62)*step(fract(t),.42); bal=mix(bal,vec3(.27,.19,.14),sl); float rl=smoothstep(.055,.03,abs(ax-.40)); bal=mix(bal,vec3(.80,.80,.82),rl);
    vec3 far; if(vI.z<.5){ float d=step(.5,fract(vA/(uW*9.))); far=ax>.66?vec3(.13,.13,.15):mix(vec3(.97),vec3(.13,.13,.15),d); } else far=ax>.74?vC*.45:vC; c=mix(far*(li*.55+.35),bal*li,near); if(vI.z>5.5) c=mix(c,vC*(li*.5+.4),step(.80,ax)*.9); }
  float al=1.; if(uGhost>.5){ al=.62+.25*sin(uTime*4.-vA*9.); c=mix(c,vC,.75); }
  float fd=length(vW-uCam); c=mix(c,uFog,smoothstep(uFogR.x,uFogR.y,fd)*.8); gl_FragColor=vec4(pow(max(c,0.),vec3(.4545)),al); }`;

  // ---- 形を つくる 小さな 道具（頂点の 色つき。glow＝夜に 光る 窓）
  function kit() {
    const P = [], N = [], C = [], G = [], tri = (a, b, c, col, g) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; for (const p of [a, b, c]) { P.push(...p); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(col.r, col.g, col.b); G.push(g || 0); } };
    const quad = (a, b, c, d, col, g) => { tri(a, b, c, col, g); tri(a, c, d, col, g); }, K = c => new T3.Color(c).convertSRGBToLinear();
    const box = (x, y, z, w, h, d, c, g, tw) => { const col = K(c), t = tw === undefined ? 1 : tw, X = w / 2, Z = d / 2, A = [[x - X, y, z - Z], [x + X, y, z - Z], [x + X, y, z + Z], [x - X, y, z + Z]], B = [[x - X * t, y + h, z - Z * t], [x + X * t, y + h, z - Z * t], [x + X * t, y + h, z + Z * t], [x - X * t, y + h, z + Z * t]]; quad(A[1], A[0], B[0], B[1], col, g); quad(A[3], A[2], B[2], B[3], col, g); quad(A[2], A[1], B[1], B[2], col, g); quad(A[0], A[3], B[3], B[0], col, g); quad(B[3], B[2], B[1], B[0], col, 0); };
    const gable = (x, y, z, w, h, d, c, c2, hip) => { const col = K(c), e = K(c2 || c), X = w / 2, Z = d / 2, r = X * (1 - (hip || 0)); const a = [x - X, y, z - Z], b = [x + X, y, z - Z], f = [x + X, y, z + Z], g = [x - X, y, z + Z], p = [x - r, y + h, z], q = [x + r, y + h, z]; quad(g, f, q, p, col); quad(b, a, p, q, col); tri(a, g, p, hip ? col : e); tri(f, b, q, hip ? col : e); };
    const cyl = (x, y, z, r, h, c, n, r2, ax) => { const col = K(c); n = n || 8; r2 = r2 === undefined ? r : r2; const pt = (a, R, t) => { const u = Math.cos(a) * R, v = Math.sin(a) * R; return ax === 'x' ? [x + t, y + u, z + v] : ax === 'z' ? [x + v, y + u, z + t] : [x + v, y + t, z + u]; }; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; quad(pt(a, r, 0), pt(b, r, 0), pt(b, r2, h), pt(a, r2, h), col); if (r2 > 0) tri(pt(a, r2, h), pt(b, r2, h), ax === 'x' ? [x + h, y, z] : ax === 'z' ? [x, y, z + h] : [x, y + h, z], col); if (ax) tri(pt(b, r, 0), pt(a, r, 0), [x, y, z], col); } };
    const ball = (x, y, z, r, ry, c, c2, n, m) => { const a = K(c), b = K(c2), pt = (i, j) => { const t = j / m * Math.PI, f = i / n * 6.2832 + j * .4; return [Math.sin(t) * Math.cos(f), -Math.cos(t), Math.sin(t) * Math.sin(f)]; }, v = q => { const u = clamp(q[1] * .5 + .5, 0, 1), l = Math.hypot(q[0], q[1] + .35, q[2]) || 1; P.push(x + q[0] * r, y + q[1] * ry, z + q[2] * r); N.push(q[0] / l, (q[1] + .35) / l, q[2] / l); C.push(mix(a.r, b.r, u), mix(a.g, b.g, u), mix(a.b, b.b, u)); G.push(0); }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = pt(i, j), B = pt(i + 1, j), D = pt(i, j + 1), E = pt(i + 1, j + 1); if (j) { v(A); v(D); v(B); } if (j < m - 1) { v(B); v(D); v(E); } } };
    const geo = () => { const g = new T3.BufferGeometry(), f = (a, n) => new T3.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('color', f(C, 3)); g.setAttribute('aGlow', f(G, 1)); return g; };
    return { box, gable, cyl, ball, geo };
  }
  // 家なみ（1＝家の はば）。むき：x が 棟の 方向
  const HOUSE = {
    farm: k => { k.box(0, 0, 0, .86, .26, .56, '#b79a72'); k.box(0, .02, .285, .5, .18, .01, '#f1e2bd', 1); k.gable(0, .22, 0, 1.06, .52, .84, '#a98a55', '#8c7040', .34); k.box(0, .72, 0, .62, .05, .10, '#6f5a36'); k.box(.62, 0, .32, .26, .2, .22, '#8d7452'); k.gable(.62, .2, .32, .34, .14, .32, '#8b7750'); },
    town: k => { for (let i = 0; i < 3; i++) { const x = -.33 + i * .33, h = .34 + (i % 2) * .1; k.box(x, 0, 0, .31, h, .72, ['#e9dfc9', '#a98660', '#d8c7a6'][i]); k.box(x, .04, .365, .24, .14, .01, '#ffdf9c', 1); k.box(x, h - .13, .365, .2, .08, .01, '#ffe2a8', 1); k.gable(x, h, 0, .34, .16, .86, ['#4e5661', '#5b626b', '#474f59'][i], '#e6dcc4'); k.box(x, .2, .42, .32, .025, .14, '#59606a'); } },
    kura: k => { k.box(0, 0, 0, .5, .44, .6, '#f3efe4'); k.box(0, 0, 0, .52, .12, .62, '#3d4248'); k.gable(0, .44, 0, .6, .2, .74, '#3f464f', '#f3efe4'); k.box(0, .28, .305, .1, .1, .01, '#5b4a35', 1); },
    brick: k => { k.box(0, 0, 0, .8, .56, .56, '#a5533c'); k.box(0, .27, 0, .82, .03, .58, '#e8dcc6'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) k.box(-.29 + i * .19, .08 + j * .25, .283, .09, .13, .01, '#ffe3a6', 1); k.gable(0, .56, 0, .86, .2, .64, '#4b5660', '#a5533c', .25); k.box(-.26, .6, 0, .07, .24, .07, '#8a4431'); },
    mill: k => { for (let i = 0; i < 3; i++) { k.box(0, 0, -.3 + i * .3, .98, .3, .28, '#9b5a45'); k.gable(0, .3, -.3 + i * .3, 1, .15, .3, '#59636c', '#9b5a45'); } k.box(0, .1, .447, .8, .1, .01, '#ffe0a0', 1); k.cyl(.62, 0, -.2, .07, 1.25, '#96513c', 8, .045); },
    shop: k => { for (let i = 0; i < 2; i++) { const x = -.24 + i * .48; k.box(x, 0, 0, .44, .5 + i * .14, .6, ['#cfc3a8', '#9fb0a4'][i]); k.box(x, .05, .305, .34, .15, .01, '#ffe7b0', 1); k.box(x, .3, .305, .3, .1, .01, '#fff0c8', 1); k.box(x, .5 + i * .14, .28, .44, .1, .04, '#8b7f6b'); } },
    home: k => { k.box(0, 0, 0, .62, .34, .5, '#ddd3c0'); k.box(0, .08, .255, .4, .13, .01, '#ffeab8', 1); k.gable(0, .34, 0, .76, .2, .64, '#8a4d3d', '#efe9dc', .15); },
    block: k => { k.box(0, 0, 0, .95, .74, .36, '#cbc5b8'); for (let j = 0; j < 5; j++) k.box(0, .07 + j * .135, .183, .88, .07, .01, '#ffeebf', 1); k.box(.3, .74, 0, .14, .08, .14, '#b9b6ae'); },
    tower: k => { k.box(0, 0, 0, .74, .16, .74, '#b8bcc0'); k.box(0, .16, 0, .52, 1.9, .52, '#a9bcc9'); for (let j = 0; j < 11; j++) { k.box(0, .24 + j * .165, 0, .535, .07, .535, '#dfeaf0', .8); } k.box(0, 2.06, 0, .3, .1, .3, '#8d979e'); },
    pine: k => { k.cyl(0, 0, 0, .045, .3, '#6a4d33', 5); k.cyl(0, .20, 0, .36, .42, '#27502e', 8, .10); k.cyl(0, .44, 0, .28, .40, '#316038', 8, .07); k.cyl(0, .68, 0, .20, .42, '#3f7343', 8, 0); },
    leaf: k => { k.cyl(0, 0, 0, .05, .34, '#71543a', 5); k.ball(-.05, .52, .03, .33, .29, '#35602c', '#7aa850', 8, 5); k.ball(.17, .44, -.08, .22, .2, '#3a672f', '#719f4a', 7, 4); k.ball(.02, .72, -.05, .21, .19, '#4c7a38', '#8ab65c', 7, 4); },
    sta: k => { k.box(0, 0, 0, 3.4, .14, .5, '#b9ae9b'); k.box(0, .14, -.02, 3.4, .012, .52, '#d9cfba'); for (let i = 0; i < 6; i++) k.box(-1.25 + i * .5, .14, -.08, .035, .42, .035, '#6b4a34'); k.gable(0, .56, -.05, 2.9, .13, .56, '#56606b', '#efe6d2'); k.box(0, 0, -.62, 1.3, .46, .5, '#efe6d2'); k.box(0, 0, -.62, 1.32, .1, .52, '#8a6a4c'); for (let i = 0; i < 5; i++) k.box(-.48 + i * .24, .17, -.875, .12, .16, .01, '#ffe2a2', 1); k.gable(0, .46, -.62, 1.46, .26, .68, '#4a535e', '#efe6d2', .2); k.box(0, .5, -.9, .36, .2, .1, '#efe6d2'); k.cyl(0, .6, -.955, .07, .012, '#fffbe8', 12, .07, 'z'); },
    pier: k => { k.box(0, -1, 0, .34, 1, .9, '#a8765f', 0, .82); k.box(0, -.06, 0, .5, .08, 1.02, '#d8ccb6'); },
    truss: k => { const c = '#8c3f34'; for (const z of [-.5, .5]) { k.box(0, .5, z, .78, .045, .045, c); k.box(0, 0, z, 1, .05, .05, c); for (let i = 0; i < 5; i++) k.box(-.4 + i * .2, .02, z, .03, .5, .035, c); } for (let i = 0; i < 4; i++) k.box(-.3 + i * .2, .52, 0, .03, .03, 1, c); },
    portal: k => { k.box(0, -.2, 0, .5, 1.25, 2.3, '#9a6d58'); k.box(-.255, -.1, 0, .02, .86, 1.15, '#15151a'); k.box(0, 1.05, 0, .56, .12, 2.42, '#d6cab4'); }
  };
  // 車両（1＝車体の 長さ。前＝+x）。白い 車体は 会社の 色で そめる
  const CAR = {
    loco: k => { const g = '#23392f', b = '#15181a', br = '#c79a3e'; k.box(0, .10, 0, .78, .05, .17, '#7c2a22'); k.cyl(-.10, .235, 0, .078, .44, g, 12, .078, 'x'); k.cyl(.34, .235, 0, .082, .05, b, 12, .082, 'x'); k.cyl(.02, .235, 0, .0815, .012, br, 12, .0815, 'x'); k.cyl(.20, .235, 0, .0815, .012, br, 12, .0815, 'x'); k.cyl(.29, .30, 0, .026, .13, b, 8, .034); k.cyl(.29, .43, 0, .038, .016, br, 8, .038); k.cyl(.10, .30, 0, .034, .07, br, 8, .02); k.box(-.23, .13, 0, .22, .24, .19, g); k.box(-.23, .28, 0, .225, .06, .15, '#d9e6e6', .6); k.box(-.24, .37, 0, .29, .02, .22, b); k.box(.12, .15, .085, .36, .08, .03, g); k.box(.12, .15, -.085, .36, .08, .03, g); k.box(.41, .09, 0, .02, .06, .2, '#a33025'); k.cyl(.40, .33, 0, .02, .03, '#fff2c0', 8, .024, 'x'); for (const z of [-.08, .068]) { for (let i = 0; i < 3; i++) k.cyl(-.12 + i * .15, .062, z, .06, .014, '#7c2a22', 10, .06, 'z'); k.cyl(.34, .04, z, .036, .014, b, 8, .036, 'z'); k.box(.04, .055, z + (z > 0 ? .018 : -.004), .34, .014, .008, '#c9ccd0'); } },
    coach: k => { k.box(0, .075, 0, .96, .03, .16, '#2b2623'); k.box(0, .10, 0, .94, .085, .185, '#ffffff'); k.box(0, .185, 0, .94, .085, .183, '#e9d9b4'); for (let i = 0; i < 9; i++) k.box(-.4 + i * .1, .195, 0, .062, .06, .188, '#3a4348', .9); k.box(0, .165, 0, .945, .010, .19, '#d9b25c'); k.box(0, .27, 0, .98, .022, .21, '#6d675f'); k.box(0, .292, 0, .7, .028, .10, '#7d766c'); for (const x of [-.32, .32]) for (const z of [-.075, .06]) for (const e of [-.06, .06]) k.cyl(x + e, .038, z, .036, .014, '#1c1a19', 8, .036, 'z'); },
    emu: k => { k.box(0, .05, 0, .9, .05, .15, '#2c2e30'); k.box(0, .10, 0, .98, .20, .19, '#ffffff'); k.box(0, .19, 0, .90, .065, .194, '#27323a', .9); k.box(0, .30, 0, .96, .025, .17, '#9a9fa3'); k.box(.2, .325, 0, .2, .03, .10, '#777c80'); k.box(.4925, .19, 0, .01, .07, .15, '#27323a', .5); k.box(-.4925, .19, 0, .01, .07, .15, '#27323a', .5); for (const x of [-.32, .32]) for (const z of [-.075, .06]) k.cyl(x, .035, z, .034, .014, '#1c1c1c', 8, .034, 'z'); },
    shin: k => { k.box(0, .04, 0, 1, .06, .19, '#d9dde2'); k.box(0, .10, 0, 1, .19, .21, '#f7f8fa'); k.box(0, .20, 0, .94, .045, .214, '#22303c', .9); k.box(0, .145, 0, 1.002, .025, .213, '#ffffff'); k.box(0, .29, 0, .98, .025, .17, '#e6e9ed'); }
  };

  function create(o) {
    const { canvas, T, K, E, P } = o, low = !!o.low, gl = new T3.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' }); gl.outputEncoding = T3.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T3.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
    const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(36, 1, .01, 600), KM = K.km, V = { x: 60, y: 42, d: 70, dT: 70, yaw: 0, yawT: 0, tilt: 0, tiltT: 0, gy: 0, vx: 0, vy: 0, ride: null };
    const st = { year: 1872.8, day: .42, dayT: 0, always: false, t: 0, dirty: true }; let w = null;
    // ---- 絵の もと
    const tex = (data, W, H, fmt, lin) => { const t = new T3.DataTexture(data, W, H, fmt, T3.UnsignedByteType); t.magFilter = T3.LinearFilter; t.minFilter = lin ? T3.LinearFilter : T3.LinearMipmapLinearFilter; t.generateMipmaps = !lin; t.needsUpdate = true; return t; };
    const A = new Uint8Array(T.W * T.H * 4), hy = (x, y) => T.h[clamp(y, 0, T.H - 1) * T.W + clamp(x, 0, T.W - 1)];
    for (let y = 0; y < T.H; y++) for (let x = 0; x < T.W; x++) { const i = (y * T.W + x) * 4, nx = (hy(x - 1, y) - hy(x + 1, y)) / (2000 * T.KX) * VX, nz = (hy(x, y - 1) - hy(x, y + 1)) / (2000 * T.KY) * VX, l = Math.hypot(nx, 1, nz); A[i] = clamp(127.5 + nx / l * .55 * l * 127, 0, 255); A[i + 1] = clamp(127.5 + nz / l * .55 * l * 127, 0, 255); A[i + 2] = Math.sqrt(T.h[y * T.W + x] / 1750) * 255; A[i + 3] = 255; }
    const B = new Uint8Array(1600 * 1336 * 4), lc = new Float32Array(T.W * T.H); for (let i = 0; i < lc.length; i++) { const l = T.land[i]; lc[i] = l === 0 ? 0 : l === 1 ? 1 : .92 - (l - 1905) / 70 * .62; }
    { const g = (x, y) => lc[clamp(y, 0, T.H - 1) * T.W + clamp(x, 0, T.W - 1)]; for (let y = 0; y < 1336; y++) for (let x = 0; x < 1600; x++) { const u = x / 2 - .25, v = y / 2 - .25, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = (y * 1600 + x) * 4; B[k] = T.wat[k]; B[k + 1] = T.wat[k + 1]; B[k + 3] = 255 * ((g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b); } }
    const DW = 400, DH = 334, Dn = new Uint8Array(DW * DH * 4), dens = new Float32Array(DW * DH), tC = tex(Dn, DW, DH, T3.RGBAFormat, true);
    const NN = new Uint8Array(256 * 256 * 4); for (let c = 0; c < 4; c++) for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let s = 0, a = .5; for (let f = 8; f <= 128; f *= 2) { const u = x / 256 * f, v = y / 256 * f, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, e = p * p * (3 - 2 * p), g = q * q * (3 - 2 * q), H = (m, n) => h2((m % f) + c * 977 + f * 31, (n % f) + c * 131); s += a * mix(mix(H(i, j), H(i + 1, j), e), mix(H(i, j + 1), H(i + 1, j + 1), e), g); a *= .55; } NN[(y * 256 + x) * 4 + c] = clamp((s / 1.06 - .5) * 1.7 + .5, 0, 1) * 255; }
    const tN = tex(NN, 256, 256, T3.RGBAFormat); tN.wrapS = tN.wrapT = T3.RepeatWrapping; tN.anisotropy = 4;
    const U = T3.UniformsUtils.merge([T3.UniformsLib.lights, { uKm: { value: new T3.Vector2(...KM) }, uYear: { value: 0 }, uTime: { value: 0 }, uDist: { value: 1 }, uNight: { value: 0 }, uSeason: { value: 0 }, uThr: { value: .95 }, uPaper: { value: 0 }, uSun: { value: new T3.Vector3() }, uSunC: { value: new T3.Color() }, uSky: { value: new T3.Color() }, uGnd: { value: new T3.Color() }, uFog: { value: new T3.Color() }, uCam: { value: new T3.Vector3() }, uFogR: { value: new T3.Vector2() }, uW: { value: 1 } }]);
    Object.assign(U, { tA: { value: tex(A, T.W, T.H, T3.RGBAFormat) }, tB: { value: tex(B, 1600, 1336, T3.RGBAFormat) }, tC: { value: tC }, tN: { value: tN } });
    const landM = new T3.ShaderMaterial({ uniforms: U, vertexShader: LAND_V, fragmentShader: LAND_F, lights: true, extensions: { derivatives: true } });
    // ---- 光・空・机
    const sun = new T3.DirectionalLight(0xffffff, 1), hemi = new T3.HemisphereLight(0xffffff, 0x888888, 1); sun.castShadow = true; sun.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048); sun.shadow.bias = -.0006; scene.add(sun, sun.target, hemi);
    const skyU = { a: { value: new T3.Color() }, b: { value: new T3.Color() } }, sky = new T3.Mesh(new T3.SphereGeometry(1, 24, 12), new T3.ShaderMaterial({ side: T3.BackSide, depthWrite: false, depthTest: false, uniforms: skyU, vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(position*100.+cameraPosition,1.);}', fragmentShader: 'uniform vec3 a,b;varying float y;void main(){gl_FragColor=vec4(pow(mix(b,a,smoothstep(-.02,.45,y)),vec3(.4545)),1.);}' })); sky.renderOrder = -9; sky.frustumCulled = false; scene.add(sky);
    { const p = [], c = [], id = [], n = 200, R = [[0, 0, KM[0], 0], [KM[0], 0, KM[0], KM[1]], [KM[0], KM[1], 0, KM[1]], [0, KM[1], 0, 0]], cl = ['#6f7f4a', '#8a6a48', '#6f5138', '#54402f', '#3d3129'].map(q => new T3.Color(q).convertSRGBToLinear()), lv = [0, -.12, -.5, -1.1, -1.9];
      for (const r of R) { const o0 = p.length / 3; for (let i = 0; i <= n; i++) { const x = mix(r[0], r[2], i / n), y = mix(r[1], r[3], i / n), h = T.elev(x, y) / 1000 * VX; for (let j = 0; j < 5; j++) { p.push(x, h * (j ? 1 - j * .22 : 1) + lv[j], y); const q = cl[j]; c.push(q.r, q.g, q.b); } } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = o0 + i * 5 + j; id.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(c, 3)); g.setIndex(id); g.computeVertexNormals(); scene.add(new T3.Mesh(g, new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide })));
      const desk = new T3.Mesh(new T3.PlaneGeometry(900, 900), new T3.MeshLambertMaterial({ color: new T3.Color('#c9b48f').convertSRGBToLinear() })); desk.rotation.x = -Math.PI / 2; desk.position.set(KM[0] / 2, -1.95, KM[1] / 2); scene.add(desk); }
    // ---- 地面（4段の こまかさ）
    const CH = 32, chunks = [], idx = {}; for (const s of [1, 2, 4, 8]) { const n = CH / s, a = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; a.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); } const b0 = (n + 1) * (n + 1), ring = []; for (let i = 0; i <= n; i++) ring.push(i); for (let i = 1; i <= n; i++) ring.push(i * (n + 1) + n); for (let i = n - 1; i >= 0; i--) ring.push(n * (n + 1) + i); for (let i = n - 1; i > 0; i--) ring.push(i * (n + 1)); ring.forEach((r, i) => { const q = (i + 1) % ring.length; a.push(r, ring[q], b0 + i, ring[q], b0 + q, b0 + i); }); idx[s] = { ring, ix: new T3.BufferAttribute(new Uint16Array(a), 1) }; }
    const cG = (cx, cy, s) => { const n = CH / s, p = [], ex = i => (i <= 0 ? 0 : i >= T.W ? KM[0] : (i + .5) * T.KX), ey = j => (j <= 0 ? 0 : j >= T.H ? KM[1] : (j + .5) * T.KY), put = (i, j, dn) => { const x = ex(cx * CH + i * s), y = ey(cy * CH + j * s); p.push(x, T.elev(x, y) / 1000 * VX - dn, y); }; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) put(i, j, 0); for (const r of idx[s].ring) put(r % (n + 1), Math.floor(r / (n + 1)), .02 + s * .02); const g = new T3.BufferGeometry(), nn = new Float32Array(p.length); for (let i = 1; i < nn.length; i += 3) nn[i] = 1; g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T3.BufferAttribute(nn, 3)); g.setIndex(idx[s].ix); g.computeBoundingSphere(); return g; };
    for (let cy = 0; cy * CH < T.H; cy++) for (let cx = 0; cx * CH < T.W; cx++) { const m = new T3.Mesh(cG(cx, cy, 8), landM); m.receiveShadow = true; m.userData = { cx, cy, s: 8, g: { 8: m.geometry } }; chunks.push(m); scene.add(m); }
    function lod() { const c = cam.position; let made = 0; for (const m of chunks) { const u = m.userData, w2 = CH * T.KX / 2; u.d = Math.hypot(Math.max(0, Math.abs((u.cx + .5) * CH * T.KX - c.x) - w2), c.y, Math.max(0, Math.abs((u.cy + .5) * CH * T.KY - c.z) - w2)); } chunks.sort((a, b) => a.userData.d - b.userData.d); for (const m of chunks) { const u = m.userData, d = u.d, q = low ? 1.5 : 1, s = d < 7 / q ? 1 : d < 20 / q ? 2 : d < 60 / q ? 4 : 8; if (s !== u.s) { if (!u.g[s]) { if (made++ > 12) { st.dirty = true; continue; } u.g[s] = cG(u.cx, u.cy, s); } m.geometry = u.g[s]; u.s = s; } } }

    // ---- 線路
    const railU = {}; for (const k of ['uYear', 'uTime', 'uDist', 'uW', 'uSunC', 'uSky', 'uFog', 'uCam', 'uFogR']) railU[k] = U[k];
    const railM = g => new T3.ShaderMaterial({ uniforms: Object.assign({ uGhost: { value: g ? 1 : 0 } }, railU), vertexShader: RAIL_V, fragmentShader: RAIL_F, side: T3.DoubleSide, transparent: !!g });
    const occ = new Uint8Array(1600 * 1336), mark = (x, y, r) => { const i = Math.round(x / KM[0] * 1600), j = Math.round(y / KM[1] * 1336); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (i + a >= 0 && j + b >= 0 && i + a < 1600 && j + b < 1336) occ[(j + b) * 1600 + i + a] = 1; };
    // S＝[{pts, z, kind, year, cls, col}]。cls：0＝官（白黒の 記号）1＝私鉄 6＝じぶんの 会社。トンネルの 中は 描かない（ghost の ときは 描く）
    function ribbon(S, ghost) {
      let n = 0; for (const s of S) n += s.pts.length; const p = new Float32Array(n * 12), dir = new Float32Array(n * 8), I = new Float32Array(n * 16), C = new Float32Array(n * 12), uv = new Float32Array(n * 8), id = []; let v = 0;
      for (const s of S) {
        const Q = s.pts, m = Q.length; let a = s.s0 || 0; s.v0 = v;
        for (let i = 0; i < m; i++) {
          const q = Q[i], b = Q[Math.max(0, i - 1)], f = Q[Math.min(m - 1, i + 1)], l = Math.hypot(f.x - b.x, f.y - b.y) || 1, nx = -(f.y - b.y) / l, ny = (f.x - b.x) / l; if (i) a += Math.hypot(q.x - b.x, q.y - b.y); const g = T.elev(q.x, q.y), kd = s.kind[i], z = (kd === 2 ? Math.max(s.z[i], g) : kd === 5 && ghost ? g + 6 : s.z[i]) / 1000 * VX;
          for (let k = 0; k < 4; k++) { const u = v + k; p[u * 3] = q.x; p[u * 3 + 1] = z; p[u * 3 + 2] = q.y; dir[u * 2] = nx; dir[u * 2 + 1] = ny; I[u * 4] = [-2, -1, 1, 2][k]; I[u * 4 + 1] = g / 1000 * VX; I[u * 4 + 2] = kd; I[u * 4 + 3] = s.cls; const c = ghost ? KC[kd] : s.col; C[u * 3] = c.r; C[u * 3 + 1] = c.g; C[u * 3 + 2] = c.b; uv[u * 2] = a; uv[u * 2 + 1] = s.year; }
          if (i < m - 1 && (ghost || kd !== 5 || s.kind[i + 1] !== 5)) for (let k = 0; k < 3; k++) id.push(v + k, v + k + 1, v + k + 4, v + k + 1, v + k + 5, v + k + 4); v += 4;
        }
      }
      const g = new T3.BufferGeometry(), f = (d, k) => new T3.BufferAttribute(d, k); g.setAttribute('position', f(p, 3)); g.setAttribute('aDir', f(dir, 2)); g.setAttribute('aI', f(I, 4)); g.setAttribute('aC', f(C, 3)); g.setAttribute('uv', f(uv, 2)); g.setIndex(id); const M = new T3.Mesh(g, railM(ghost)); M.frustumCulled = false; if (ghost) M.renderOrder = 5; return M;
    }
    const lc3 = c => new T3.Color(c).convertSRGBToLinear(), KC = ['#ffd34d', '#c98b4a', '#b07a3c', '#4fa8ff', '#7fd0e8', '#8d6bff', '#3fc7b0'].map(lc3), PAL = ['#c0563f', '#3f7fa8', '#4d9058', '#a8733a', '#7a5f9c', '#3f8f8f', '#b0506e', '#6b7d36'].map(lc3), lineCol = l => PAL[Math.floor(h2(l.i * 7 + 3, 19) * PAL.length)];
    let hist = null, histM = null, mine = [], mineM = null, ghostM = null, stops = [];
    function buildHist() {
      hist = []; for (const l of K.lines) l.e.forEach((e, k) => { const q = []; let x = e.p[0], y = e.p[1]; q.push({ x: x / 100, y: y / 100 }); for (let i = 2; i < e.p.length; i += 2) { x += e.p[i]; y += e.p[i + 1]; q.push({ x: x / 100, y: y / 100 }); } if (q.length < 2) return; const pts = P.smooth(q, .09, 1), v = P.survey(T, pts, { year: Math.max(1905, e.y), g: l.kind === 'cable' ? 400 : 36 }); hist.push({ pts, z: v.z, kind: v.kind, km: v.km, year: e.y, cls: /東日本|国鉄|東海旅客/.test(l.co) ? 0 : 1, col: lineCol(l), l, k, a: e.a, b: e.b }); });
      histM = ribbon(hist); scene.add(histM);
    }
    function fates(world) { // 史実と ちがう 年に なった 区間を 書きなおす
      if (!histM) return; const at = histM.geometry.attributes.uv; let ch = false; for (const h of hist) { const f = world && world.fate[h.l.i + ':' + h.k], y = f === undefined ? h.l.e[h.k].y : f > 0 ? f : f < 0 ? -f : 9999; if (y !== h.year) { h.year = y; ch = true; for (let u = h.v0; u < h.v0 + h.pts.length * 4; u++) at.array[u * 2 + 1] = y; } } if (ch) at.needsUpdate = true;
    }
    function setMine(L) { if (mineM) { scene.remove(mineM); mineM.geometry.dispose(); } mine = L; mineM = null; if (L.length) { L.forEach(m => { m.cls = 6; m.col = lc3(m.color || '#c8452f'); }); mineM = ribbon(L); scene.add(mineM); } world(w, true); }
    function setGhost(v) { if (ghostM) { scene.remove(ghostM); ghostM.geometry.dispose(); ghostM = null; } if (v) { ghostM = ribbon([{ pts: v.pts, z: v.z, kind: v.kind, year: 0, cls: 6, col: KC[0] }], true); ghostM.material.depthTest = false; scene.add(ghostM); } st.dirty = true; }

    // ---- 町の こさ（人/km²）：駅と 町の 中心の まわりに あつまる
    function density(pop, year) {
      const nt = K.nt, wt = new Float32Array(DW * DH), sum = new Float32Array(nt), cx = KM[0] / DW, cy = KM[1] / DH, tw = new Int16Array(DW * DH), stamp = (x, y, r, a) => { const R = Math.ceil(r * 2.6 / cx), i0 = Math.round(x / cx - .5), j0 = Math.round(y / cy - .5); for (let j = Math.max(0, j0 - R); j <= Math.min(DH - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(DW - 1, i0 + R); i++) { const d = ((i + .5) * cx - x) ** 2 + ((j + .5) * cy - y) ** 2; wt[j * DW + i] += a * Math.exp(-d / (r * r)); } };
      const gr = ss(1890, 1990, year); K.tw.forEach((t, i) => stamp(t.x, t.y, mix(.75, 2.2, gr) * Math.pow(clamp(pop[i] / 60, .3, 3), .3), 1)); for (const s of stops) if (s.year <= year) stamp(s.x, s.y, mix(.5, 1.15, gr), .5 + clamp((year - s.year) / 60, 0, 1) * .6);
      for (let j = 0; j < DH; j++) for (let i = 0; i < DW; i++) { const k = j * DW + i, x = (i + .5) * cx, y = (j + .5) * cy, h = T.elev(x, y), hx = T.elev(x + .25, y) - T.elev(x - .25, y), hz = T.elev(x, y + .25) - T.elev(x, y - .25), sl = Math.hypot(hx, hz) / 500; const t = tw[k] = T.townAt(x, y); if (t < 0 || T.sea(x, y, year)) { wt[k] = 0; tw[k] = -1; continue; } wt[k] = (wt[k] + mix(.012, .09, gr) * (.4 + vn(x * 1.3, y * 1.3) * 1.2)) * Math.exp(-sl * 9) * (h > 300 ? .15 : 1); sum[t] += wt[k]; }
      const ar = cx * cy; for (let k = 0; k < wt.length; k++) { const t = tw[k], d = t < 0 ? 0 : pop[t] * 1000 * wt[k] / (sum[t] || 1) / ar; dens[k] = d; const v = clamp(Math.log(d / 120 + 1) / Math.log(170), 0, 1) * 255; Dn[k * 4] = v; Dn[k * 4 + 3] = 255; } tC.needsUpdate = true;
    }
    const densAt = (x, y) => dens[clamp(Math.floor(y / KM[1] * DH), 0, DH - 1) * DW + clamp(Math.floor(x / KM[0] * DW), 0, DW - 1)];

    // ---- 家・木・駅・橋の 足
    const glowU = { value: 0 }, objM = new T3.MeshLambertMaterial({ vertexColors: true }); objM.onBeforeCompile = s => { s.uniforms.uNight = glowU; s.vertexShader = 'attribute float aGlow;varying float vGl;varying float vRn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGl=aGlow;\n#ifdef USE_INSTANCING\n#ifdef USE_INSTANCING_COLOR\nvRn=.77;\n#else\nvRn=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5);\n#endif\n#endif'); s.fragmentShader = 'uniform float uNight;varying float vGl;varying float vRn;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(.66,.64,.62),vec3(1.06,1.04,1.),vRn);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.66,.30)*vGl*uNight*(vRn>.3?1.15:.12);'); };
    const inst = {}, mk = (n, f, cap, tint) => { const k = kit(); f(k); const m = new T3.InstancedMesh(k.geo(), objM, cap); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (tint) { m.instanceColor = new T3.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3); } inst[n] = m; scene.add(m); };
    const cap = low ? .5 : 1; for (const n of ['farm', 'town', 'kura', 'brick', 'mill', 'shop', 'home', 'block', 'tower']) mk(n, HOUSE[n], 2600 * cap); mk('pine', HOUSE.pine, 5200 * cap); mk('leaf', HOUSE.leaf, 5200 * cap); mk('sta', HOUSE.sta, 420); for (const n of ['pier', 'truss', 'portal']) mk(n, HOUSE[n], 900); for (const n in CAR) mk(n, CAR[n], 420, true);
    const M4 = new T3.Matrix4(), put = (m, x, y, z, s, yaw, sy) => { if (m.count >= m.instanceMatrix.count) return; const c = Math.cos(yaw) * s, q = Math.sin(yaw) * s, a = m.instanceMatrix.array, i = m.count++ * 16; a[i] = c; a[i + 1] = 0; a[i + 2] = -q; a[i + 3] = 0; a[i + 4] = 0; a[i + 5] = s * (sy || 1); a[i + 6] = 0; a[i + 7] = 0; a[i + 8] = q; a[i + 9] = 0; a[i + 10] = c; a[i + 11] = 0; a[i + 12] = x; a[i + 13] = y; a[i + 14] = z; a[i + 15] = 1; };
    const leafM = objM.clone(); leafM.onBeforeCompile = objM.onBeforeCompile; inst.leaf.material = leafM;
    let sc = { x: -99, y: 0, l: -9, yr: 0 };
    function scatter(force) {
      const d = V.d, on = d < 13, l = V.ride || d < .7 ? -.8 : d < 1.5 ? 0 : d < 3.2 ? 1 : d < 6.5 ? 2 : 3, c = .055 * Math.pow(2, l), R = V.ride ? 1.25 : clamp(d * 1.15, 1.05, 10.5) * (low ? .8 : 1); if (!on) { if (sc.l !== -9) { for (const n in HOUSE) if (!/sta|pier|truss|portal/.test(n)) inst[n].count = 0; sc.l = -9; } return; }
      if (!force && l === sc.l && Math.hypot(V.x - sc.x, V.y - sc.y) < R * .22) return; sc = { x: V.x, y: V.y, l, yr: st.year }; const y = st.year, mod = ss(1945, 1985, y), mid = ss(1905, 1935, y);
      for (const n in HOUSE) if (!/sta|pier|truss|portal/.test(n)) inst[n].count = 0;
      const n = Math.ceil(R / c), ci = Math.floor(V.x / c), cj = Math.floor(V.y / c);
      for (let r = 0; r <= n; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : 2 * r || 1) {
        if (i * i + j * j > n * n) continue; const a = ci + i, b = cj + j, h1 = h2(a, b), h3 = h2(a + 991, b - 77), h4 = h2(a - 313, b + 555), x = (a + .5 + (h3 - .5) * .5) * c, z = (b + .5 + (h4 - .5) * .5) * c; if (x < .05 || z < .05 || x > KM[0] - .05 || z > KM[1] - .05) continue;
        if (T.sea(x, z, y) || T.river(x, z, y) || occ[Math.floor(z / KM[1] * 1336) * 1600 + Math.floor(x / KM[0] * 1600)]) continue; const e = T.elev(x, z), D = densAt(x, z), sl = Math.hypot(T.elev(x + .12, z) - e, T.elev(x, z + .12) - e) / 120, gy = e / 1000 * VX;
        const vil = vn(x * 1.9 + 7, z * 1.9), pr = D > 1500 ? clamp(Math.pow(D / 9000, .55), 0, .93) : (vil > .66 ? .42 : .02) * clamp(D / 260, .2, 1.5); const yaw = Math.floor(h2(Math.floor(x / .8), Math.floor(z / .8)) * 4) * .39 + (h3 > .5 ? 1.5708 : 0) + (D < 1500 ? h4 * .8 : 0), s = c * (.86 + h4 * .22);
        if (sl < .3 && h1 < pr) { const core = D / 9000; let t; if (h3 < mod * clamp(core * .9, .05, 1)) t = core > 2 && h4 > 1 - .3 * ss(1968, 2010, y) ? 'tower' : core > .5 || h4 > .8 ? 'block' : 'home'; else if (h4 < mod * .8) t = 'home'; else if (core > .8 && h3 > 1 - .07 * ss(1882, 1915, y)) t = 'mill'; else if (core > .7 && h4 > 1 - .17 * ss(1868, 1912, y)) t = 'brick'; else if (h3 < mid * .5 && core > .3) t = 'shop'; else if (core > .16) t = h4 > .90 ? 'kura' : 'town'; else t = h4 > .88 ? 'kura' : 'farm'; put(inst[t], x, gy, z, s, yaw, t === 'tower' ? .7 + h1 : 1); }
        else { const fr = ss(.045, .14, sl + (vn(x * .21 * 8, z * .21 * 8) - .5) * .09) + ss(140, 320, e) + (vn(x * 1.4 + 31, z * 1.4) > .62 && e > 8 ? .7 : 0); if (e < 1250 && h3 < Math.min(.9, fr * .9) + .02 && D < 12000) put(h4 < .5 ? inst.pine : inst.leaf, x, gy - .001, z, c * (.62 + h1 * .5) * (V.ride ? .62 : 1), h1 * 6, .85 + h3 * .4); }
      }
      for (const q in HOUSE) inst[q].instanceMatrix.needsUpdate = true; gl.shadowMap.needsUpdate = true;
    }
    // 駅の 建物・橋げた・トンネルの 口：見える 大きさに あわせて のばす
    let fix = { d: 0, yr: 0, x: 0, y: 0 };
    function fixed(force) {
      const w0 = U.uW.value; if (!force && Math.abs(Math.log(V.d / (fix.d || 1e-3))) < .06 && Math.hypot(V.x - fix.x, V.y - fix.y) < V.d * .3) return; fix = { d: V.d, x: V.x, y: V.y }; for (const n of ['sta', 'pier', 'truss', 'portal']) inst[n].count = 0; const up = V.d * .0022 + .0012, R = V.d * 1.9 + 1.5;
      if (V.d < 26) { for (const s of stops) if (s.year <= st.year && Math.hypot(s.x - V.x, s.y - V.y) < R) { const k = w0 * 4.4; put(inst.sta, s.x - Math.sin(-s.yaw) * w0 * -2.1, s.h + up * .6, s.y + Math.cos(s.yaw) * w0 * -2.1, k * .92, -s.yaw); }
        const seg = h => { if (h.year > st.year) return; const m = h.pts[h.pts.length >> 1]; if (Math.hypot(m.x - V.x, m.y - V.y) > R + h.km) return; let last = -9; for (let i = 1, a = 0; i < h.pts.length - 1; i++) { const p = h.pts[i], q = h.pts[i + 1], yaw = -Math.atan2(q.y - p.y, q.x - p.x), z = h.z[i] / 1000 * VX + up; a += Math.hypot(q.x - p.x, q.y - p.y); const kd = h.kind[i]; if ((kd === 3 || kd === 4) && a - last > w0 * 5) { last = a; const g = (T.elev(p.x, p.y)) / 1000 * VX; put(inst.pier, p.x, z - w0 * .3, p.y, w0 * 1.9, yaw, Math.max(.3, (z - g + .004) / (w0 * 1.9))); if (kd === 3) put(inst.truss, p.x, z - w0 * .1, p.y, w0 * 5, yaw, .62); } if (kd === 5 && (h.kind[i - 1] !== 5 || h.kind[i + 1] !== 5)) put(inst.portal, p.x, Math.max(z, T.elev(p.x, p.y) / 1000 * VX - w0 * .8), p.y, w0 * 1.6, h.kind[i - 1] !== 5 ? yaw : yaw + Math.PI); } };
        if (hist) hist.forEach(seg); mine.forEach(seg); }
      for (const n of ['sta', 'pier', 'truss', 'portal']) inst[n].instanceMatrix.needsUpdate = true; gl.shadowMap.needsUpdate = true;
    }

    // ---- 列車
    const trains = []; let chains = [];
    const pos = (c, s, o2) => { let a = 0, b = c.s.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (c.s[m] <= s) a = m; else b = m; } const u = clamp((s - c.s[a]) / (c.s[b] - c.s[a] || 1), 0, 1), p = c.p[a], q = c.p[b]; o2.x = mix(p.x, q.x, u); o2.y = mix(p.y, q.y, u); o2.z = mix(p.z, q.z, u); o2.k = p.k; return o2; };
    const chainOf = (segs, st0) => { const p = [], s = [], stop = [0]; let a = 0; for (const [h, rev] of segs) { const n = h.pts.length; for (let j = 0; j < n; j++) { const i = rev ? n - 1 - j : j, q = h.pts[i], g = h.kind[i] === 2 ? Math.max(h.z[i], T.elev(q.x, q.y)) : h.z[i]; if (p.length && j === 0) continue; if (p.length) a += Math.hypot(q.x - p[p.length - 1].x, q.y - p[p.length - 1].y); p.push({ x: q.x, y: q.y, z: g / 1000 * VX, k: h.kind[i] }); s.push(a); } stop.push(a); } return { p, s, len: a, stop: st0 ? st0.map(i => s[i]) : stop }; };
    function makeChains() {
      const y = st.year, open = {}; chains = []; if (hist) for (const h of hist) if (h.year <= y) (open[h.l.i] = open[h.l.i] || []).push(h);
      for (const li in open) { const E2 = open[li], adj = {}; for (const h of E2) { (adj[h.a] = adj[h.a] || []).push([h.b, h, false]); (adj[h.b] = adj[h.b] || []).push([h.a, h, true]); } const far = s => { const pv = { [s]: null }, D = { [s]: 0 }, q = [s]; let b = s; while (q.length) { const u = q.shift(); if (D[u] > D[b]) b = u; for (const [v, h, r] of adj[u]) if (D[v] === undefined) { D[v] = D[u] + h.km; pv[v] = [u, h, r]; q.push(v); } } return [b, pv]; }; const a = far(E2[0].a)[0], [b, pv] = far(a), segs = []; for (let v = b; pv[v]; v = pv[v][0]) segs.push([pv[v][1], pv[v][2]]); segs.reverse(); if (!segs.length) continue; const c = chainOf(segs); c.l = E2[0].l; c.col = c.l.kind === 'shin' ? lc3('#ffffff') : E2[0].col; c.from = Math.min(...E2.map(h => h.year)); chains.push(c); }
      for (const m of mine) if (m.year <= y) { const c = chainOf([[m, false]], m.stop); c.mine = m; c.col = m.col; c.from = m.year; chains.push(c); }
      const old = trains.splice(0); for (const c of chains) { const key = c.mine ? 'm' + c.mine.id : 'l' + c.l.i, n = c.mine ? clamp(Math.round(c.len * 2 / Math.max(6, 34 / Math.sqrt(c.mine.freq || 2))), 1, 12) : clamp(Math.round(c.len / mix(17, 7, ss(1890, 1970, y))), 1, 14); for (let i = 0; i < n; i++) { const o1 = old.find(t => t.key === key && t.i === i); trains.push({ key, i, c, s: o1 ? Math.min(o1.s, c.len) : c.len * ((i + .37) / n % 1), dir: o1 ? o1.dir : i % 2 ? -1 : 1, v: 0, wait: 0, y0: c.from }); } }
      for (const t of trains) { const k = t.c.l ? t.c.l.kind : 'rail', el = t.c.mine ? t.c.mine.elec : k === 'tram' || k === 'cable' || (y > (t.c.l && t.c.l.co && /東日本|東海/.test(t.c.l.co) ? 1914 : 1907) && h2(t.c.l.i, 5) < ss(1900, 1955, y) * 1.3); t.type = k === 'shin' ? 'shin' : el ? 'emu' : 'loco'; t.n = k === 'shin' ? 12 : k === 'tram' || k === 'cable' ? 1 : t.type === 'loco' ? 6 : Math.round(mix(2, 9, ss(1920, 1985, y))); }
    }
    const pa = {}, pb = {}, SM = low ? 160 : 320, smP = new Float32Array(SM * 3), smA = new Float32Array(SM * 2), smoke = []; const smG = new T3.BufferGeometry(); smG.setAttribute('position', new T3.BufferAttribute(smP, 3)); smG.setAttribute('uv', new T3.BufferAttribute(smA, 2));
    const smM = new T3.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uH: { value: 800 }, uL: { value: new T3.Color(1, 1, 1) } }, vertexShader: 'uniform float uH;varying float a;void main(){a=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=uv.x*uH/-m.z;}', fragmentShader: 'uniform vec3 uL;varying float a;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);if(d>.5)discard;float s=smoothstep(.5,.12,d);vec3 c=mix(vec3(.62),vec3(.97),smoothstep(.35,-.3,p.y))*uL;gl_FragColor=vec4(pow(c,vec3(.4545)),s*a);}' }), smO = new T3.Points(smG, smM); smO.frustumCulled = false; smO.renderOrder = 6; scene.add(smO);
    const puff = (x, y, z, k) => { if (smoke.length < SM) smoke.push({ x, y, z, k, t: 0 }); };
    function runTrains(dt) {
      const sc2 = V.ride ? 1.35 : clamp(V.d * 1.25, 1.35, 15), L = .021 * sc2, R = V.ride ? 9 : V.d * 1.7 + 1, w0 = U.uW.value, up = V.d * .0022 + .0014; for (const n in CAR) inst[n].count = 0;
      for (const t of trains) {
        const c = t.c, ty = t.type, vm = (ty === 'shin' ? .062 : ty === 'emu' ? .020 : .0125) * Math.pow(sc2, .72);
        if (t.wait > 0) { t.wait -= dt; t.v = 0; } else { let nx = t.dir > 0 ? c.len : 0; for (const s of c.stop) if (t.dir > 0 ? s > t.s + 1e-4 && s < nx : s < t.s - 1e-4 && s > nx) nx = s; const left = Math.abs(nx - t.s); t.v = Math.min(vm, t.v + vm * dt * .4, Math.max(vm * .06, Math.sqrt(left * vm * .9))); const ds = Math.min(left, t.v * dt); t.s += ds * t.dir; if (left - ds < 1e-4) { t.s = nx; t.wait = 2.2; if (nx <= 0) t.dir = 1; if (nx >= c.len) t.dir = -1; } }
        pos(c, t.s, pa); t.x = pa.x; t.y = pa.y; t.z = pa.z; if (Math.hypot(pa.x - V.x, pa.y - V.y) > R + t.n * L || V.d > 34 && !c.mine) continue; const n = V.d > 12 ? Math.min(t.n, 4) : t.n;
        for (let i = 0; i < n; i++) { const m = t.s - t.dir * (i + .5) * L * 1.02, a = m + t.dir * L * .36, b = m - t.dir * L * .36; if (m < 0 || m > c.len) continue; pos(c, clamp(a, 0, c.len), pa); pos(c, clamp(b, 0, c.len), pb); if (pa.k === 5 && pb.k === 5) continue; const cn = ty === 'loco' ? (i ? 'coach' : 'loco') : ty, I = inst[cn]; if (I.count >= 420) continue; const dx = pa.x - pb.x, dz = pa.y - pb.y, dy = pa.z - pb.z, l = Math.hypot(dx, dz) || 1, yaw = -Math.atan2(dz, dx); const k = I.count; put(I, (pa.x + pb.x) / 2, (pa.z + pb.z) / 2 + up + .0004 * sc2, (pa.y + pb.y) / 2, L, yaw); const ar = I.instanceMatrix.array, j = k * 16, pt = clamp(dy / l, -.2, .2); ar[j + 1] = pt * L; ar[j + 4] = -pt * Math.cos(yaw) * L; ar[j + 6] = pt * Math.sin(yaw) * L; const q = c.col, w1 = cn === 'loco' ? 1 : 0, ic = I.instanceColor.array; ic[k * 3] = mix(q.r, 1, w1); ic[k * 3 + 1] = mix(q.g, 1, w1); ic[k * 3 + 2] = mix(q.b, 1, w1);
          if (cn === 'loco' && V.d < 14 && t.v > 0) { t.sm = (t.sm || 0) + dt * (1.5 + t.v / vm * 5); if (t.sm > 1) { t.sm = 0; puff((pa.x + pb.x) / 2 + dx / l * L * .28, (pa.z + pb.z) / 2 + up + L * .47, (pa.y + pb.y) / 2 + dz / l * L * .28, L); } } }
      }
      for (const n in CAR) { inst[n].instanceMatrix.needsUpdate = true; inst[n].instanceColor.needsUpdate = true; }
      let k = 0; for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt / 3.2; if (s.t >= 1) { smoke.splice(i, 1); continue; } s.y += dt * s.k * .30 * (1 - s.t * .5); s.x += dt * s.k * .10; } for (const s of smoke) { smP[k * 3] = s.x; smP[k * 3 + 1] = s.y; smP[k * 3 + 2] = s.z; smA[k * 2] = s.k * (.13 + s.t * .75); smA[k * 2 + 1] = Math.pow(1 - s.t, 1.3) * .8; k++; } smG.setDrawRange(0, k); smG.attributes.position.needsUpdate = smG.attributes.uv.needsUpdate = true;
    }

    // ---- 年が かわった とき
    function world(ww, force) {
      w = ww; const y = st.year; if (!w) return; fates(w); stops = []; const sd = {}; if (hist) for (const h of hist) for (const [s, i] of [[h.a, 0], [h.b, h.pts.length - 1]]) { const q = K.st[s], yy = Math.max(q.d, h.year); if (sd[s]) { sd[s].year = Math.min(sd[s].year, yy); continue; } const j = i ? i - 1 : 1, p = h.pts[i], r = h.pts[j], a = i ? Math.atan2(p.y - r.y, p.x - r.x) : Math.atan2(r.y - p.y, r.x - p.x); stops.push(sd[s] = { s, n: q.n, x: q.x, y: q.y, h: h.z[i] / 1000 * VX, yaw: a, year: yy }); }
      for (const m of mine) m.stop.forEach((i, k) => { const p = m.pts[i], r = m.pts[Math.min(m.pts.length - 1, i + 2)], b = m.pts[Math.max(0, i - 2)]; if (stops.some(s => s.year <= y && Math.hypot(s.x - p.x, s.y - p.y) < .3)) return; stops.push({ n: m.names && m.names[k] || '', x: p.x, y: p.y, h: m.z[i] / 1000 * VX, yaw: Math.atan2(r.y - b.y, r.x - b.x), year: m.year, mine: true }); });
      occ.fill(0); if (hist) for (const h of hist) if (h.year <= y) h.pts.forEach((p, i) => h.kind[i] !== 5 && mark(p.x, p.y, 0)); for (const m of mine) m.pts.forEach((p, i) => m.kind[i] !== 5 && mark(p.x, p.y, 0)); for (const s of stops) if (s.year <= y) mark(s.x, s.y, 1);
      density(w.pop, y); makeChains(); scatter(true); fixed(true); st.dirty = true;
    }

    // ---- 光と 時こく
    const c1 = new T3.Color(), c2 = new T3.Color(), KEY = [[0, '#0c1636', '#1b2850', '#31406e', .10, '#8fa6e8'], [.21, '#1d2a55', '#54476b', '#4a5480', .16, '#a8a6d8'], [.26, '#6f8fc4', '#f0b78e', '#8a93ad', 1.5, '#ffb27a'], [.34, '#5f9bd6', '#dbe6ea', '#a9c3dc', 2.35, '#ffe6c4'], [.5, '#4f93d6', '#d9e8ef', '#b3cde4', 2.65, '#fff5e2'], [.68, '#5a98d2', '#e8e2d0', '#adc3d6', 2.4, '#ffe9c2'], [.755, '#5a6fae', '#f3a26b', '#95889e', 1.55, '#ff9d5c'], [.81, '#1f2c58', '#5b4668', '#4d5179', .2, '#a89ad0'], [1, '#0c1636', '#1b2850', '#31406e', .10, '#8fa6e8']];
    function light() {
      const t = st.day; let i = 0; while (i < KEY.length - 2 && t > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], u = (t - a[0]) / (b[0] - a[0]), C = (k, o) => o.set(a[k]).convertSRGBToLinear().lerp(c2.set(b[k]).convertSRGBToLinear(), u); C(1, skyU.a.value); C(2, skyU.b.value); C(3, U.uSky.value); C(5, c1); const I = mix(a[4], b[4], u), ng = 1 - ss(.24, .31, t) * (1 - ss(.72, .79, t));
      U.uNight.value = glowU.value = ng; const day = t > .22 && t < .79, an = day ? (t - .22) / .57 * Math.PI : (t < .22 ? (t + .21) / .43 : (t - .79) / .43) * Math.PI, el = Math.max(.22, Math.sin(an) * .86), sd = new T3.Vector3(Math.cos(an) * .9, el, .42).normalize(); U.uSun.value.copy(sd); U.uSunC.value.copy(c1).multiplyScalar(I * .62); U.uGnd.value.copy(U.uSky.value).multiply(c2.set('#b9a27c')).multiplyScalar(.55); U.uSky.value.multiplyScalar(.95); U.uFog.value.copy(skyU.b.value).lerp(skyU.a.value, .22);
      sun.color.copy(c1); sun.intensity = I * .62; hemi.color.copy(U.uSky.value); hemi.groundColor.copy(U.uGnd.value); hemi.intensity = 1.05; smM.uniforms.uL.value.copy(U.uSunC.value).multiplyScalar(.5).add(U.uSky.value);
      const r = clamp(V.ride ? 1.6 : V.d * .9, .5, 9); const s = sun.shadow.camera; if (Math.abs(s.right - r) > r * .12) { s.left = s.bottom = -r; s.right = s.top = r; s.near = .1; s.far = r * 6; s.updateProjectionMatrix(); sun.shadow.normalBias = r * .004; } sun.castShadow = V.d < 13; const q = r / 256; sun.target.position.set(Math.round(V.x / q) * q, V.gy, Math.round(V.y / q) * q); sun.position.copy(sun.target.position).addScaledVector(sd, r * 3);
    }
    let sz = [0, 0], pr = 1;
    function resize() { const W = canvas.clientWidth, H = canvas.clientHeight; if (W === sz[0] && H === sz[1]) return; sz = [W, H]; gl.setPixelRatio(Math.min(root.devicePixelRatio || 1, low ? 1.3 : 2) * pr); gl.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 46 : 34; cam.updateProjectionMatrix(); smM.uniforms.uH.value = gl.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)); st.dirty = true; }
    const pitch = () => clamp(mix(27, 66, ss(.3, 70, Math.pow(V.d, .62) * 5)) + V.tilt, 9, 88) * Math.PI / 180, look = new T3.Vector3();
    function camera(dt) {
      const k = 1 - Math.exp(-dt * 9); V.d *= Math.pow(V.dT / V.d, k); V.yaw += (V.yawT - V.yaw) * k; V.tilt += (V.tiltT - V.tilt) * k; if (Math.abs(V.vx) + Math.abs(V.vy) > V.d * 1e-4) { V.x += V.vx * dt; V.y += V.vy * dt; const f = Math.exp(-dt * 4.5); V.vx *= f; V.vy *= f; } if (V.go) { const g = V.go; g.t = Math.min(1, g.t + dt / g.T); const e = ss(0, 1, g.t); V.x = mix(g.x0, g.x, e); V.y = mix(g.y0, g.y, e); V.d = V.dT = Math.exp(mix(Math.log(g.d0), Math.log(g.d), e)) * (1 + Math.sin(e * Math.PI) * g.hop); if (g.t >= 1) V.go = null; }
      V.x = clamp(V.x, 0, KM[0]); V.y = clamp(V.y, 0, KM[1]);
      if (V.ride) { const t = V.ride, c = t.c, L = .021 * 1.35; if (t.x === undefined) return; V.x = t.x; V.y = t.y; V.d = V.dT = .32; pos(c, clamp(t.s + t.dir * .02, 0, c.len), pa); pos(c, clamp(t.s - t.dir * .10, 0, c.len), pb); const yaw = Math.atan2(pa.y - pb.y, pa.x - pb.x); V.ry = V.ry === undefined ? yaw : V.ry + Math.atan2(Math.sin(yaw - V.ry), Math.cos(yaw - V.ry)) * Math.min(1, dt * 1.6); const a = V.ry + V.yaw, B2 = .19 * (V.rz || 1); V.gy = t.z; const cx = t.x - Math.cos(a) * B2 - Math.cos(V.ry) * L * 1.5, cz = t.y - Math.sin(a) * B2 - Math.sin(V.ry) * L * 1.5; let cy = t.z + B2 * Math.tan(clamp(17 + V.tilt, 5, 70) * Math.PI / 180) + .016; cy = Math.max(cy, T.elev(cx, cz) / 1000 * VX + .02); cam.position.set(cx, cy, cz); look.set(t.x + Math.cos(V.ry) * .03, t.z + .012, t.y + Math.sin(V.ry) * .03); }
      else { const g = T.elev(V.x, V.y) / 1000 * VX; V.gy += (g - V.gy) * Math.min(1, dt * 6); const p = pitch(), r = V.d * Math.cos(p); cam.position.set(V.x - Math.sin(V.yaw) * r, V.gy + V.d * Math.sin(p), V.y + Math.cos(V.yaw) * r); const f = T.elev(cam.position.x, cam.position.z) / 1000 * VX + V.d * .06; if (cam.position.y < f) cam.position.y = f; look.set(V.x, V.gy, V.y); }
      cam.near = V.d * .03; cam.far = V.d * 8 + 170; cam.updateProjectionMatrix(); cam.lookAt(look); cam.updateMatrixWorld();
      U.uDist.value = V.d; U.uCam.value.copy(cam.position); U.uW.value = V.ride ? .0052 : Math.max(.0046, V.d * mix(.0056, .0034, ss(6, 50, V.d))); U.uPaper.value = ss(16, 55, V.d); U.uFogR.value.set(V.d * 1.6 + 5, V.d * 5 + 34);
    }
    function frame(dt) {
      resize(); st.t += dt; U.uTime.value = st.t; if (st.dayT && !st.always) st.day = (st.day + dt / st.dayT) % 1; U.uYear.value = st.year; { const q = U.uSeason.value = st.year % 1, a = Math.max(0, 1 - Math.abs(q - .82) * 6), b = Math.max(0, 1 - Math.min(Math.abs(q - 1.02), Math.abs(q + .02)) * 5); leafM.color.setRGB(1 + a * 1.9 + b * .7, 1 - a * .12 + b * .1, 1 - a * .35 + b * .5); } U.uThr.value = st.year < 1905 ? .95 : st.year >= 1975 ? .15 : .95 - (st.year - 1905) / 70 * .65; camera(dt); light(); lod(); scatter(); fixed(); runTrains(dt); if (V.d < 13) { st.sf = (st.sf || 0) + 1; if (st.sf % (low ? 3 : 1) === 0) gl.shadowMap.needsUpdate = true; } gl.render(scene, cam);
    }
    const v3 = new T3.Vector3(), ray = new T3.Raycaster();
    function pick(px, py) { v3.set(px / sz[0] * 2 - 1, 1 - py / sz[1] * 2, .5).unproject(cam).sub(cam.position).normalize(); const o3 = cam.position; let t = 0, step = V.d * .02; for (let i = 0; i < 900; i++) { const x = o3.x + v3.x * t, y = o3.y + v3.y * t, z = o3.z + v3.z * t; if (y <= T.elev(x, z) / 1000 * VX) { let a = t - step, b = t; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (o3.y + v3.y * m <= T.elev(o3.x + v3.x * m, o3.z + v3.z * m) / 1000 * VX) b = m; else a = m; } const X = o3.x + v3.x * b, Z = o3.z + v3.z * b; return X > 0 && Z > 0 && X < KM[0] && Z < KM[1] ? { x: X, y: Z } : null; } t += step; step *= 1.012; } return null; }
    const proj = (x, y, h) => { v3.set(x, (h === undefined ? T.elev(x, y) / 1000 * VX : h), y).project(cam); return v3.z < 1 ? [(v3.x + 1) / 2 * sz[0], (1 - v3.y) / 2 * sz[1], v3.z] : null; };
    const fly = (x, y, d, T0) => { V.ride = null; V.vx = V.vy = 0; V.go = { x0: V.x, y0: V.y, d0: V.d, x, y, d: d || V.d, t: 0, T: T0 || 1.4, hop: clamp(Math.hypot(x - V.x, y - V.y) / Math.max(V.d, d || 1) * .12, 0, 1.2) }; };
    buildHist();
    const hv = new T3.Vector3(), meshY = (x, y) => { ray.set(hv.set(x, 50, y).clone(), new T3.Vector3(0, -1, 0)); const h = ray.intersectObjects(chunks)[0]; return h ? [h.point.y / VX * 1000, h.object.userData.s] : null; };
    return { meshY, V, st, gl, cam, scene, frame, world, setMine, setGhost, pick, proj, fly, densAt, trains, inst, get stops() { return stops; }, quality(q) { pr = q; sz = [0, 0]; }, info: () => gl.info.render };
  }
  root.RailView = { create, VX };
})(typeof self !== 'undefined' ? self : globalThis);
