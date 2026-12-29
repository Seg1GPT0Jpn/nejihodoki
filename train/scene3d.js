// でんしゃでいこう：前の けしきの 3D（WebGL）。線路・駅・町・田んぼ・海・山・トンネル・鉄橋・すれちがう 電車。ぜんぶ コードで 作る 自作の 形。
// 点の うつし方は art.js の proj() と まったく 同じ 式（カーブは 頂点シェーダーで まげる）なので、信号・標識・停止位置は 2D で ぴったり 重なる。
// WebGL が 使えない・とても おそい 端末では、art.js が いままでの 2D の けしきを かく。
(function (root) {
  'use strict';
  const CH = 100, STR = 28, NSH = 42, SSTEP = 20, FAR = 1100, NEAR = 0.7, T2 = 4.6; // T2＝となりの 線路の まん中
  const M = { PLAIN: 0, GRASS: 1, BALLAST: 2, WATER: 3, WALL: 4, GLOW: 5, ROOF: 6, LEAF: 7, ROAD: 8, METAL: 9 };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  const HEX = {}; const col = h => HEX[h] || (HEX[h] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
  const VS = 'precision highp float;attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;attribute vec2 aU;uniform float uX,uX0,uSw,uCam,uS[' + (NSH + 1) + '];uniform vec4 uF;uniform vec2 uD;varying vec3 vN,vC;varying vec2 vU;varying vec4 vP;varying float vM;' +
    'void main(){float z=aP.z+uX;float f=clamp(z/' + SSTEP + '.,0.,' + (NSH - 1) + '.99);int i=int(f);float sh=mix(uS[i],uS[i+1],fract(f));gl_Position=vec4((aP.x-sh+uSw)*uF.x+uF.z*z,(aP.y-uCam)*uF.y+uF.w*z,z*uD.x+uD.y,z);gl_PointSize=2.;vN=aN;vC=aC.rgb;vM=floor(aC.a*255.+.5);vU=aU;vP=vec4(aP.x,aP.y,z,z+uX0);}';
  const FS = 'precision highp float;varying vec3 vN,vC;varying vec2 vU;varying vec4 vP;varying float vM;uniform sampler2D uT;uniform vec3 uL,uSun,uAmb,uGnd,uFogC,uSkyC;uniform float uFog,uSnow,uNight,uHead,uTime,uWet;uniform vec2 uTn;' +
    'float h2(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}' +
    'void main(){vec3 N=normalize(vN),b=vC;float z=vP.z,near=1.-smoothstep(25.,120.,z),glow=0.;vec2 g=vec2(vP.x,vP.w);' +
    'if(vM==1.){float n=texture2D(uT,g*.011).r,m=texture2D(uT,g*.09).g,d=texture2D(uT,g*vec2(.5,.13)).b;b*=.72+.34*n+.2*m;b*=1.+(d-.5)*.55*near;b=mix(b,b*vec3(1.16,1.05,.7),smoothstep(.55,.8,n)*.5);}' +
    'else if(vM==2.){float d=texture2D(uT,g*vec2(.8,.24)).b,e=texture2D(uT,g*vec2(.23,.1)).g;b*=.62+.5*d+.25*e;float a=abs(vU.x);float s=smoothstep(.12,.17,abs(fract(vP.w/.66)-.5)),f=1.-smoothstep(40.,90.,z);float tie=step(a,1.32)*mix(.46,1.-s,f);b=mix(b,mix(vec3(.47,.45,.42),vec3(.36,.3,.25),step(3.,abs(vU.y)))*(.8+.35*e),tie*.9);b*=1.-.32*smoothstep(.5,.0,abs(a-.72))*(1.-tie*.5);}' +
    'else if(vM==3.){vec2 q=g*vec2(.05,.035);float n=texture2D(uT,q+uTime*vec2(.006,-.011)).g+texture2D(uT,q*2.3-uTime*vec2(.009,.007)).b-1.;float fr=clamp(.25+z/260.,0.,.86);b=mix(b*(1.-.55*uNight),uSkyC,clamp(fr+n*.22,0.,1.));b+=uSun*pow(clamp(.5+n*.95,0.,1.),7.)*.75*(1.-uNight);N=vec3(0.,1.,0.);}' +
    'else if(vM==4.){vec2 c=vU/vec2(2.1,2.9),i=floor(c),f=fract(c);float w=step(.22,f.x)*step(f.x,.8)*step(.3,f.y)*step(f.y,.78);float r=h2(i+floor(vP.w/40.));float far=smoothstep(90.,260.,z);w=mix(w,.28,far);vec3 gl=mix(vec3(.2,.27,.34),uSkyC*.8,.35+.4*f.y);b*=.94+.1*texture2D(uT,vU*.06).g;b*=1.-.16*step(f.y,.05)*(1.-far);b=mix(b,gl,w);glow=w*uNight*step(.42,r);vec3 lc=mix(vec3(1.,.78,.42),vec3(.86,.93,1.),step(.82,r));b=mix(b,lc,glow);}' +
    'else if(vM==6.){float k=.5+.5*cos(vU.y*14.);b*=1.-.3*k*near*step(.0,1.)+.08*texture2D(uT,vU*.2).g;b*=.93+.14*step(.5,fract(vU.x*1.6))*near;}' +
    'else if(vM==7.){float n=texture2D(uT,vec2(vP.x+vP.y*.7,vP.w+vP.y*.4)*.22).b,m=texture2D(uT,vec2(vP.x-vP.y,vP.w+vP.y)*.07).g;b*=.62+.55*n+.28*m;}' +
    'else if(vM==8.){b*=.82+.3*texture2D(uT,g*.5).b;}' +
    'else if(vM==9.){b*=.85+.3*texture2D(uT,g*.3).g;}' +
    'if(vM==5.)glow=1.;b=mix(b,vec3(.93,.95,1.),uSnow*smoothstep(.3,.75,N.y)*(vM==5.||vM==3.?0.:vM==2.?.62:vM==9.?.3:.95));' +
    'float inT=step(uTn.x,z)*step(z,uTn.y)*step(abs(vP.x-2.3),7.1)*step(vP.y,7.6);' +
    'float d=max(dot(N,uL),0.);vec3 li=mix(uGnd,uAmb,N.y*.5+.5)+uSun*(vM==7.?d*.75+.25:d);' +
    'float lamp=.5+.5*cos((vP.w)*.4488);li=mix(li,vec3(.13,.12,.12)+vec3(.55,.42,.24)*lamp*(.3+.14*vP.y),inT);' +
    'float hw=2.2+z*.13;li+=vec3(1.,.95,.78)*max(uHead,inT*.8)*exp(-vP.x*vP.x/(hw*hw))*smoothstep(130.,6.,z)*(.5+.5*smoothstep(7.,1.,vP.y));' +
    'vec3 c=mix(b*li,b,glow);if(vM==9.){c+=uSkyC*.28*smoothstep(.4,1.,N.y)*(1.-inT*.8);}if(uWet>0.&&(vM==8.||vM==2.))c=mix(c,uSkyC,.16*uWet);' +
    'float k=1.-exp(-pow(z/uFog,1.7));k*=1.-inT*.75;c=mix(c,uFogC,clamp(k*(glow>.5?.72:1.),0.,1.));gl_FragColor=vec4(c,1.);}';
  const DV = 'precision highp float;attribute vec3 aP;attribute vec4 aC;uniform float uX,uSw,uCam,uS[' + (NSH + 1) + '];uniform vec4 uF;uniform vec2 uD;varying vec4 vC;varying float vZ;void main(){float z=aP.z+uX;float f=clamp(z/' + SSTEP + '.,0.,' + (NSH - 1) + '.99);int i=int(f);float sh=mix(uS[i],uS[i+1],fract(f));gl_Position=vec4((aP.x-sh+uSw)*uF.x+uF.z*z,(aP.y-uCam)*uF.y+uF.w*z,z*uD.x+uD.y,z);vC=aC;vZ=z;}';
  const DF = 'precision highp float;varying vec4 vC;varying float vZ;uniform float uK,uFog;void main(){gl_FragColor=vec4(vC.rgb,vC.a*uK*exp(-pow(vZ/uFog,1.7)));}';
  const SV = 'attribute vec2 aP;varying vec2 v;void main(){v=aP;gl_Position=vec4(aP,.99999,1.);}';
  const SF = 'precision highp float;varying vec2 v;uniform sampler2D uT;uniform vec4 uF;uniform vec3 uTop,uMid,uFogC,uCl,uM1,uSunC;uniform vec2 uSunP;uniform float uYaw,uTime,uNight,uCloud,uFogK,uSeaR,uMt,uStar;' +
    'float h2(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}' +
    'void main(){float ax=v.x/uF.x,el=(v.y-uF.w)/uF.y,yw=ax+uYaw;float e=max(el,0.);vec3 c=mix(uFogC,uMid,smoothstep(0.,.16,e));c=mix(c,uTop,smoothstep(.1,.62,e));' +
    'vec2 sd=vec2(ax-uSunP.x+uYaw,el-uSunP.y);float r=length(sd);if(uNight<.5){c+=uSunC*(exp(-r*r*900.)*1.3+exp(-r*5.5)*.42);}else{float mo=smoothstep(.042,.039,r)*uStar;float cr=smoothstep(.04,.044,length(sd-vec2(.016,.008)));c+=vec3(.95,.93,.8)*mo*(.25+.75*cr)+vec3(.35,.4,.6)*exp(-r*7.)*.35*uStar;vec2 q=vec2(yw,el)*70.,i=floor(q);float s=h2(i);vec2 f=fract(q)-.5-.35*(vec2(h2(i+7.),h2(i+3.))-.5);c+=vec3(1.,.96,.88)*step(.86,s)*smoothstep(.10+.07*fract(s*91.),.0,length(f))*uStar*smoothstep(.02,.2,el)*(.65+.35*sin(uTime*(1.+s*3.)+s*40.));}' +
    'if(el>.005){vec2 p=vec2(yw,1.)/(el+.09)*vec2(.16,.055)+vec2(uTime*.0009,uTime*.0004);float n=texture2D(uT,p).r*.62+texture2D(uT,p*2.7+.3).g*.27+texture2D(uT,p*6.1).b*.13;float k=smoothstep(1.-uCloud,1.18-uCloud*.6,n)*smoothstep(.01,.1,el);float sh=texture2D(uT,p+vec2(.012,.03)).r;c=mix(c,uCl*(.8+.3*smoothstep(.75,.25,sh)),k*.92);}' +
    'for(int i=0;i<3;i++){float fi=float(i),s=.55+fi*.75;float a=texture2D(uT,vec2(yw*s*.22+fi*.31,.13+fi*.27)).r*.75+texture2D(uT,vec2(yw*s*.9+fi*.17,.5)).g*.2+texture2D(uT,vec2(yw*s*3.1,.77)).b*.05;float h=(a-.22)*(.21-.045*fi)*uMt*mix(1.,smoothstep(.05,-.3,ax),uSeaR);float m=smoothstep(-.0015,.0015,h-el);c=mix(c,mix(uFogC,uM1,(.28+.2*fi)*uFogK+.1*smoothstep(0.,.1,el)*uFogK),m);}' +
    'gl_FragColor=vec4(c,1.);}';

  // ------------------------------------------------------------------ 形を ためる 入れもの
  let CAP = 180000, AB = null, FV = null, BV = null, IV = null, n = 0;
  function room(k) { if (AB && n + k < CAP) return; if (AB) CAP *= 2; const o = BV; AB = new ArrayBuffer(CAP * STR); FV = new Float32Array(AB); BV = new Uint8Array(AB); IV = new Int8Array(AB); if (o) BV.set(o); }
  function v(x, y, z, nx, ny, nz, c, k, m, u, w) { const f = n * 7, b = n * STR; FV[f] = x; FV[f + 1] = y; FV[f + 2] = z; IV[b + 12] = nx * 127; IV[b + 13] = ny * 127; IV[b + 14] = nz * 127; BV[b + 16] = Math.min(255, c[0] * k); BV[b + 17] = Math.min(255, c[1] * k); BV[b + 18] = Math.min(255, c[2] * k); BV[b + 19] = m; FV[f + 5] = u; FV[f + 6] = w; n++; }
  // 四角：p は 4点（まわる 順）、N は 向き、uv は 4つ（なければ 0）
  function quad(p, N, c, m, uv, k) { room(6); k = k || 1; for (const i of [0, 1, 2, 0, 2, 3]) v(p[i][0], p[i][1], p[i][2], N[0], N[1], N[2], c, Array.isArray(k) ? k[i] : k, m, uv ? uv[i][0] : 0, uv ? uv[i][1] : 0); }
  // 箱：x0..x1（よこ）y0..y1（高さ）z0..z1（前後）。面ごとに 明るさは 光で つく。skip の 'b' は 下を はぶく
  function box(x0, x1, y0, y1, z0, z1, c, m, o) {
    m = m || 0; o = o || {}; const w = x1 - x0, h = y1 - y0, d = z1 - z0, top = o.top || c, mt = o.mt == null ? (m === M.WALL ? 0 : m) : o.mt, a = m === M.WALL ? .82 : 1;
    quad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], c, m, [[0, 0], [w, 0], [w, h], [0, h]], [a, a, 1, 1]);
    if (!o.noBack) quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], c, m, [[0, 0], [w, 0], [w, h], [0, h]], [a, a, 1, 1]);
    quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], c, m, [[0, 0], [d, 0], [d, h], [0, h]], [a, a, 1, 1]); quad([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0], c, m, [[0, 0], [d, 0], [d, h], [0, h]], [a, a, 1, 1]);
    quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], top, mt, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]); if (o.bot) quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], o.bot, 0);
  }
  // まるい かたまり（20面 と、それを わった 80面）
  const ICO = (() => { const t = (1 + Math.sqrt(5)) / 2, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], F = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
    const nm = p => { const l = Math.hypot(p[0], p[1], p[2]); return p.map(q => q / l); }, a = F.map(i => nm(P[i])), b = []; for (let i = 0; i < a.length; i += 3) { const [A, B, C] = [a[i], a[i + 1], a[i + 2]], md = (p, q) => nm([p[0] + q[0], p[1] + q[1], p[2] + q[2]]), x = md(A, B), y = md(B, C), z = md(C, A); b.push(A, x, z, x, B, y, z, y, C, x, y, z); } return [a, b]; })();
  function blob(x, y, z, rx, ry, rz, c, m, fine, sd) { const L = ICO[fine ? 1 : 0]; room(L.length); for (const p of L) { const j = 1 + (sd ? (vnoise(p[0] * 1.7 + sd * 9.1, p[1] * 1.7 + p[2] * 2.3 + sd) - .5) * .5 : 0); v(x + p[0] * rx * j, y + p[1] * ry * j, z + p[2] * rz * j, p[0], p[1], p[2], c, m === M.LEAF ? .66 + .42 * (p[1] * .5 + .5) : 1, m, 0, 0); } }
  function cone(x, y, z, r, h, c, m, k) { room(k * 3); for (let i = 0; i < k; i++) { const a = i / k * 6.2832, b = (i + 1) / k * 6.2832, e = (a + b) / 2, q = [[a, r, 0, .62], [b, r, 0, .62], [e, 0, h, 1.12]]; for (const w of q) v(x + Math.cos(w[0]) * w[1], y + w[2], z + Math.sin(w[0]) * w[1], Math.cos(w[0]) * .86, .5, Math.sin(w[0]) * .86, c, w[3], m, 0, 0); } }
  function pole(x, y0, y1, z, r, c, m) { room(24); for (const q of [[-1, -1, 1, -1, 0, -1], [1, -1, 1, 1, 1, 0], [1, 1, -1, 1, 0, 1], [-1, 1, -1, -1, -1, 0]]) quad([[x + q[0] * r, y0, z + q[1] * r], [x + q[2] * r, y0, z + q[3] * r], [x + q[2] * r, y1, z + q[3] * r], [x + q[0] * r, y1, z + q[1] * r]], [q[4], 0, q[5]], c, m || 0); }

  // ------------------------------------------------------------------ 線路の まわりの 地形
  let E = null, RT = null, SH = [], GL_ = [], LN = [];
  const inL = (L, x, pad) => { for (const z of L) if (x >= z.a - pad && x < z.b + pad) return z; return null; };
  const theme = x => { const s = E.SECTIONS || null; return E.themeAt(x); };
  function wts(x) { const a = E.themeAt(x - 45), b = E.themeAt(x + 45); if (a === b) return { [a]: 1 }; let e = x; for (let q = x - 45; q <= x + 45; q += 5) if (E.themeAt(q) !== a) { e = q; break; } const k = ss(-45, 45, x - e); return { [a]: 1 - k, [b]: k }; }
  const near = x => { let d = 1e9, S = null; for (const s of E.STATIONS) { const q = Math.abs(s.x - 50 - x); if (q < d) { d = q; S = s; } } return [d, S]; };
  function T(x, l) { // 地面の 高さ
    const w = wts(x), al = l < 0 ? -l : l - 3, nz = vnoise(x * .02 + 7, l * .02 + 3); let h = 0;
    if (w.meadow) h += w.meadow * (-.8 + (al > 95 ? (al - 95) * .13 * (.3 + nz) : 0));
    if (w.sea) h += w.sea * (l > 11 ? lerp(-.8, -3.4, ss(11, 19, l)) : -.8 + (al > 24 && l < 0 ? (al - 24) * .16 * (.5 + nz * .8) : 0));
    if (w.mountain) h += w.mountain * (-.8 + (al > 9 ? Math.min(46, (al - 9) * .5 * (.45 + nz)) : 0));
    const [d] = near(x); if (d < 150 && l > -48 && l < 30) h = lerp(h, l > 14 && w.sea ? h : -.8, 1 - ss(95, 150, d));
    const br = inL(E.BRIDGES, x, 0); if (br) h = lerp(h, -7.5, ss(0, 14, Math.min(x - br.a, br.b - x)));
    const tn = inL(E.TUNNELS, x, 0); if (tn && al > 8) h = Math.max(h, 17 * ss(0, 6, Math.min(x - tn.a, tn.b - x)) + (al - 8) * .1);
    return h;
  }
  const LATS = [-420, -260, -170, -120, -90, -65, -45, -32, -22, -14, -9, -5, 0, 5, 9.8, 13, 16, 19, 26, 36, 50, 70, 95, 130, 180, 270, 420];
  function shadow(x, z, rx, rz, h, a) { const L = SH, k = 9, y = h + .06, sx = rx * .7, sz = rz * .25; for (let i = 0; i < k; i++) { const p = i / k * 6.2832, q = (i + 1) / k * 6.2832; L.push([x + sx, y, z + sz, 14, 18, 34, a], [x + sx + Math.cos(p) * rx * 1.25, y, z + sz + Math.sin(p) * rz, 14, 18, 34, 0], [x + sx + Math.cos(q) * rx * 1.25, y, z + sz + Math.sin(q) * rz, 14, 18, 34, 0]); } }
  function shq(x0, x1, z0, z1, h, len, a) { const y = h + .05, p = [[x0, z0], [x1, z0], [x1 + len, z0 + len * .35], [x1 + len, z1 + len * .35], [x0, z1]]; for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) SH.push([q[0], y, q[1], 14, 18, 34, a]); }
  function pool(x, z, r, h, c) { for (let i = 0; i < 9; i++) { const p = i / 9 * 6.2832, q = (i + 1) / 9 * 6.2832; GL_.push([x, h + .07, z, c[0], c[1], c[2], 110], [x + Math.cos(p) * r, h + .07, z + Math.sin(p) * r, c[0], c[1], c[2], 0], [x + Math.cos(q) * r, h + .07, z + Math.sin(q) * r, c[0], c[1], c[2], 0]); } }

  const LEAFS = ['#5f9a3c', '#6fae45', '#4f8a3a', '#83b04a'], PINKS = ['#f3b6cc', '#f7c9d8'], AUT = ['#c98a3a', '#b9603a'];
  function tree(x, z, o, sz, sd, kind) {
    const h = T(o + z, x), fine = Math.abs(x) < 34;
    if (kind === 'pine') { const r = 1.5 * sz; pole(x, h, h + 1.6 * sz, z, .16 * sz, col('#5d4632')); const c = col(sd < .5 ? '#2f5f42' : '#3a6b45'); for (let i = 0; i < 4; i++) cone(x, h + (1.1 + i * 1.35) * sz, z, r * (1.15 - i * .24), 2.3 * sz, c, M.LEAF, fine ? 9 : 6); shadow(x, z, r * 1.1, r * .8, h, 105); return; }
    const c = col(kind === 'sakura' ? PINKS[sd * 2 | 0] : kind === 'aut' ? AUT[sd * 2 | 0] : LEAFS[sd * 4 | 0]), r = 1.55 * sz; pole(x, h, h + 2.1 * sz, z, .17 * sz, col('#6a4f38'));
    blob(x, h + 3.1 * sz, z, r, r * .92, r, c, M.LEAF, fine, sd + .1); if (fine) { blob(x + r * .62, h + 2.6 * sz, z - r * .35, r * .68, r * .6, r * .68, c, M.LEAF, true, sd + .4); blob(x - r * .6, h + 2.75 * sz, z + r * .3, r * .7, r * .62, r * .7, c, M.LEAF, true, sd + .7); } shadow(x, z, r * 1.2, r * .95, h, 110);
  }
  const ROOFS = ['#4a5a70', '#7d4a3c', '#5a4a44', '#3f5f5a', '#8a5a3a', '#566a8a'], WALLS = ['#efe6d6', '#e4d8c2', '#d9dfe2', '#f2ede4', '#cfc2ae', '#dcc8b8'];
  function house(x, z, o, sd, sd2) {
    const w = 7 + sd * 3, d = 7.5 + sd2 * 3, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, h = Math.min(T(o + z, x0), T(o + z, x1), T(o + z0, x), T(o + z1, x)) - .1, fl = sd2 > .45 ? 5.6 : 3.1, rh = 2.1, wc = col(WALLS[sd * 6 | 0]), rc = col(ROOFS[sd2 * 6 | 0]), e = .7;
    box(x0, x1, h, h + fl, z0, z1, wc, M.WALL); const y = h + fl, t = y + rh; // 切妻の 屋根：棟は 線路と 平行か 直角
    if (sd > .5) { quad([[x0 - e, y - .25, z0 - e], [x0 - e, y - .25, z1 + e], [x, t, z1 + e], [x, t, z0 - e]], [-.5, .86, 0], rc, M.ROOF, [[0, 0], [d, 0], [d, 4], [0, 4]]); quad([[x1 + e, y - .25, z0 - e], [x1 + e, y - .25, z1 + e], [x, t, z1 + e], [x, t, z0 - e]], [.5, .86, 0], rc, M.ROOF, [[0, 0], [d, 0], [d, 4], [0, 4]]); quad([[x0, y, z0], [x1, y, z0], [x, t, z0], [x, t, z0]], [0, 0, -1], wc, 0); }
    else { quad([[x0 - e, y - .25, z0 - e], [x1 + e, y - .25, z0 - e], [x1 + e, t, z], [x0 - e, t, z]], [0, .86, -.5], rc, M.ROOF, [[0, 0], [w, 0], [w, 4], [0, 4]]); quad([[x0 - e, y - .25, z1 + e], [x1 + e, y - .25, z1 + e], [x1 + e, t, z], [x0 - e, t, z]], [0, .86, .5], rc, M.ROOF, [[0, 0], [w, 0], [w, 4], [0, 4]]); for (const q of [[x0, -1], [x1, 1]]) quad([[q[0], y, z0], [q[0], y, z1], [q[0], t, z], [q[0], t, z]], [q[1], 0, 0], wc, 0); }
    shq(x0, x1, z0, z1, h + .12, fl * .8, 80); if (sd2 > .7) box(x0 - 2.4, x0 - 2.2, h, h + 1.2, z0 - 1, z1 + 1, col('#b8b0a2'), 0);
  }
  const TWR = ['#c9c4ba', '#b9a894', '#a9b4bd', '#d8d0c0', '#c4a58e', '#e2ddd2', '#93a3ad'], SIGNC = ['#d9483b', '#2f7fd0', '#e3a321', '#3a9a62', '#8a55b8'];
  function block(x, z, o, fl, sd, sd2) {
    const w = 8 + sd * 5, d = 9 + sd2 * 5, h = T(o + z, x) - .1, H = fl * 2.9 + .8, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, c = col(TWR[sd2 * 7 | 0]); box(x0, x1, h, h + H, z0, z1, c, M.WALL, { top: col('#8d9095') });
    box(x0 - .15, x1 + .15, h + H, h + H + .6, z0 - .15, z1 + .15, c, 0, { top: col('#7d8288') }); box(x - 1.4, x + 1.2, h + H + .6, h + H + 2.6, z - 1, z + 1.5, col('#a5a9ad'), 0); const s = col(SIGNC[sd * 5 | 0]), side = x < 0 ? x1 : x0, q = x < 0 ? .9 : -.9;
    if (sd2 > .35) box(Math.min(side, side + q), Math.max(side, side + q), h + H * .35, h + H * .9, z0 + .4, z0 + .7, s, M.GLOW); box(Math.min(side, side + q), Math.max(side, side + q), h + 2.9, h + 3.2, z0, z1, s, 0); shq(x0, x1, z0, z1, h + .12, Math.min(16, H * .7), 90);
  }
  const FC = { paddy: '#6f9c62', green: '#7dae4a', gold: '#d8b548', soil: '#a07f5a', rape: '#f0d44a' };
  function field(x0, x1, z0, z1, o, kind) { // 田んぼ・畑
    const h = Math.max(T(o + z0, x0), T(o + z1, x1)) + .1, g = col('#8a9a58'); if (kind === 'paddy') { quad([[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], [0, 1, 0], col('#4a7f86'), M.WATER); const c = col('#79b04c'); for (let z = z0 + .8; z < z1 - .4; z += 1.5) quad([[x0 + .5, h, z], [x1 - .5, h, z], [x1 - .5, h + .42, z + .12], [x0 + .5, h + .42, z + .12]], [0, .8, -.6], c, M.LEAF); }
    else { const c = col(FC[kind]); quad([[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], [0, 1, 0], col(FC.soil), M.GRASS); for (let z = z0 + .7; z < z1 - .5; z += 1.7) { quad([[x0 + .4, h, z - .45], [x1 - .4, h, z - .45], [x1 - .4, h + .62, z], [x0 + .4, h + .62, z]], [0, .75, -.66], c, M.LEAF); quad([[x0 + .4, h, z + .45], [x1 - .4, h, z + .45], [x1 - .4, h + .62, z], [x0 + .4, h + .62, z]], [0, .75, .66], c, M.LEAF); } }
    for (const z of [z0, z1]) box(x0 - .3, x1 + .3, h - .5, h + .22, z - .3, z + .3, g, M.GRASS);
  }
  function person(x, y, z, i) { const c = col(['#e0603a', '#3a7ac8', '#4aa86a', '#d9b43a', '#8a5ac8', '#3b4660', '#d98aa8'][i % 7]), s = .88 + hash(i, 5) * .16; for (const k of [-.09, .09]) pole(x + k, y, y + .8 * s, z, .075, col(i % 3 ? '#2e3342' : '#6b5a48')); blob(x, y + 1.08 * s, z, .24, .4 * s, .18, c, 0, false); for (const k of [-.27, .27]) pole(x + k, y + .75 * s, y + 1.35 * s, z, .055, c); blob(x, y + 1.6 * s, z, .16, .18, .16, col('#f0c9a2'), 0, false); blob(x, y + 1.67 * s, z + .04, .175, .15, .17, col(i % 4 ? '#2b211c' : '#8a5a34'), 0, false); }
  function station(S, o) { // いつも 左が 乗る ホーム、右が 向かいの ホーム
    const z1 = S.x + 6 - o, z0 = S.x - 110 - o, stop = RT.stops.indexOf(E.STATIONS.indexOf(S)) >= 0, rf = col(stop ? '#c9523f' : '#8794a0'), pf = col('#c9c3b6'), sd = col('#8c9096');
    for (const [a, b, e] of [[-6, -1.9, 1], [7, 10.4, -1]]) { box(a, b, -.8, 1.05, z0, z1, sd, M.METAL, { top: pf, mt: M.ROAD }); const l = e > 0 ? [b - 1, b - .6] : [a + .6, a + 1], w = e > 0 ? [b - .16, b] : [a, a + .16]; quad([[l[0], 1.07, z0], [l[1], 1.07, z0], [l[1], 1.07, z1], [l[0], 1.07, z1]], [0, 1, 0], col('#f0c42e'), 0); quad([[w[0], 1.075, z0], [w[1], 1.075, z0], [w[1], 1.075, z1], [w[0], 1.075, z1]], [0, 1, 0], col('#f4f2ec'), 0); }
    const r0 = z0 + 14, r1 = z1 - 14; for (const [a, b, p] of [[-6.3, -2.3, -5.2], [7.3, 10.6, 9.6]]) { box(a, b, 4.35, 4.6, r0, r1, col('#e9e4da'), 0, { top: rf, bot: col('#ded8cc') }); box(a - .05, b + .05, 4.25, 4.42, r0 - .1, r1 + .1, rf, 0); box((a + b) / 2 - .12, (a + b) / 2 + .12, 4.18, 4.3, r0 + 3, r1 - 3, col('#fff3d0'), M.GLOW, { bot: col('#fff3d0'), mt: M.GLOW }); for (let z = r0 + 2; z < r1; z += 9) { pole(p, 1.05, 4.35, z, .13, col('#5f7f86')); box(Math.min(p, (a + b) / 2), Math.max(p, (a + b) / 2), 4.0, 4.14, z - .07, z + .07, col('#5f7f86'), 0); pool((a + b) / 2, z + 4, 3.2, 1.05, [255, 226, 160]); } }
    box(-6.35, -6.15, 1.05, 2.25, z0, z1, col('#dcd6c8'), 0); box(10.4, 10.55, 1.05, 2.2, z0, z1, col('#dcd6c8'), 0); // さく
    for (let i = 0; i < 4; i++) { const z = r0 + 8 + i * 19; box(-5.9, -5.35, 1.35, 1.5, z, z + 3.2, col('#3f79a8'), 0); box(-5.95, -5.85, 1.5, 2.1, z, z + 3.2, col('#3f79a8'), 0); box(-5.95, -5.25, 1.05, 2.95, z + 4.4, z + 5.6, col(i % 2 ? '#d23c34' : '#eef2f4'), 0); quad([[-5.24, 1.75, z + 4.5], [-5.24, 1.75, z + 5.5], [-5.24, 2.8, z + 5.5], [-5.24, 2.8, z + 4.5]], [1, 0, 0], col('#dff2ff'), M.GLOW); }
    for (let i = 0; i < (stop ? 15 : 7); i++) person(-2.9 - hash(S.x, i + 20) * 2, 1.05, S.x - 5 - i * 6.6 - hash(S.x, i) * 4 - o, i + (S.x | 0)); for (let i = 0; i < 6; i++) person(8.3 + hash(S.x, i + 60) * 1.4, 1.05, S.x - 14 - i * 15 - o, i + 3);
    // 駅の たてもの と 広場
    const zc = S.x - 52 - o, sx = -13; box(sx - 11, sx + 3.5, -.8, 5.4, zc - 15, zc + 15, col('#efe7d8'), M.WALL, { top: rf }); box(sx - 11.6, sx + 4.1, 5.4, 6, zc - 15.6, zc + 15.6, rf, 0); box(sx - 7, sx + .5, 6, 9.2, zc - 5, zc + 5, col('#f4eddf'), 0, { top: rf }); quad([[sx + .55, 6.6, zc - 1.1], [sx + .55, 6.6, zc + 1.1], [sx + .55, 8.8, zc + 1.1], [sx + .55, 8.8, zc - 1.1]], [1, 0, 0], col('#fdfbf2'), M.GLOW); box(sx + .55, sx + .62, 7.65, 8.55, zc - .06, zc + .06, col('#333333'), 0); box(sx + .55, sx + .62, 7.63, 7.75, zc - .6, zc, col('#333333'), 0); shq(sx - 11, sx + 3.5, zc - 15, zc + 15, -.7, 6, 80);
    for (let i = 0; i < 6; i++) tree(-19 - (i % 2) * 3, z0 + (i < 3 ? i * 9 - 4 : 72 + i * 8), o, 1, hash(S.x, i), 'sakura');
  }
  function gate(x, z, o, side, l0) { const y = -.35; pole(x, y, y + 3.4, z, .09, col('#e8c22e')); for (let k = 0; k < 6; k++) { const a = l0 < 0 ? x + k * 0 : x, z2 = z + side * (.3 + k * .55); box(a - .06, a + .06, y + .95, y + 1.07, Math.min(z2, z2 + side * .55), Math.max(z2, z2 + side * .55), col(k % 2 ? '#1d1f24' : '#f2c62c'), 0); } box(x - .35, x + .35, y + 2.75, y + 2.95, z - .12, z + .12, col('#1d1f24'), 0); for (const q of [-.24, .24]) box(x + q - .12, x + q + .12, y + 2.3, y + 2.6, z - .1, z + .1, col('#ff4a3a'), M.GLOW); }
  function car(x, z, y, c, dir) { const cc = col(c), g = col('#26323c'); box(x - 2, x + 2, y + .3, y + .95, z - .85, z + .85, cc, 0); box(x - 1.15, x + 1.05, y + .95, y + 1.5, z - .75, z + .75, g, 0, { top: cc }); for (const q of [-1.25, 1.25]) box(x + q - .32, x + q + .32, y, y + .55, z - .9, z + .9, col('#17191c'), 0); const f = x + dir * 2.01; for (const q of [-.6, .6]) box(Math.min(f, f + dir * .04), Math.max(f, f + dir * .04), y + .55, y + .75, z + q - .15, z + q + .15, col('#fff2c8'), M.GLOW); shq(x - 2, x + 2, z - .9, z + .9, y, .7, 90); }
  const CROSS = () => { const L = []; for (let i = 0; i + 1 < E.STATIONS.length; i++) { const x = Math.round((E.STATIONS[i].x + E.STATIONS[i + 1].x) / 2 + 31); if (!inL(E.TUNNELS, x, 30) && !inL(E.BRIDGES, x, 30)) L.push(x); } return L; };

  // ------------------------------------------------------------------ 100m ぶんを 作る
  let XR = [];
  function build(gl, ci) {
    const o = ci * CH; n = 0; SH = []; GL_ = []; LN = []; room(6);
    const grass = { meadow: col('#6da544'), sea: col('#83ad55'), mountain: col('#5c8a48') }, sand = col('#e6d5a4'), rock = col('#8d8473');
    // 地面
    for (let r = 0; r < 10; r++) for (let j = 0; j + 1 < LATS.length; j++) {
      const z0 = r * 10, z1 = z0 + 10, l0 = LATS[j], l1 = LATS[j + 1], P = [[l0, z0], [l1, z0], [l1, z1], [l0, z1]], w = wts(o + z0 + 5), p = P.map(q => [q[0], T(o + q[1], q[0]), q[1]]), g = [0, 1, 2].map(i => { let s = 0; for (const k in w) s += w[k] * grass[k][i]; return s; });
      const c = w.sea > .5 && l0 >= 13 ? sand : g; const nx = p[0][1] - p[1][1], nz = p[0][1] - p[3][1], a = l1 - l0, N = [nx / a, 1, nz / 10], q = Math.hypot(N[0], N[1], N[2]); quad(p, [N[0] / q, N[1] / q, N[2] / q], q > 1.9 ? rock : c, M.GRASS);
    }
    const wc = col('#2f86b5'); if (theme(o + 50) === 'sea' || theme(o) === 'sea' || theme(o + 99) === 'sea') quad([[14, -2.1, 0], [900, -2.1, 0], [900, -2.1, CH], [14, -2.1, CH]], [0, 1, 0], wc, M.WATER);
    // 道床と レール
    const bal = col('#9a9186'), rail = col('#b9c2ca'), rs = col('#6d5a4c');
    for (let r = 0; r < 10; r++) { const z0 = r * 10, z1 = z0 + 10, br = inL(E.BRIDGES, o + z0 + 5, 0);
      for (const t of [0, T2]) { quad([[t - 2.3, 0, z0], [t + 2.3, 0, z0], [t + 2.3, 0, z1], [t - 2.3, 0, z1]], [0, 1, 0], bal, M.BALLAST, [[-2.3, 0], [2.3, 0], [2.3, 0], [-2.3, 0]]);
        for (const s of [-.72, .72]) { const a = t + s; quad([[a - .05, .17, z0], [a + .05, .17, z0], [a + .05, .17, z1], [a - .05, .17, z1]], [0, 1, 0], rail, M.METAL, null, 1.25); for (const e of [-1, 1]) quad([[a + e * .06, 0, z0], [a + e * .06, 0, z1], [a + e * .05, .17, z1], [a + e * .05, .17, z0]], [e, 0, 0], rs, 0); } }
      if (br) { for (const l of [-2.9, 7.3]) { box(l - .12, l + .12, -1.6, .55, z0, z1, col('#b5493c'), 0); for (const k of [0, 5]) { pole(l, .5, 1.7, z0 + k, .06, col('#b5493c')); } box(l - .05, l + .05, 1.62, 1.74, z0, z1, col('#b5493c'), 0); } box(-2.9, 7.3, -1.4, -.05, z0, z1, col('#7b7f85'), 0); if (r % 3 === 1) for (const l of [-1, 5.4]) box(l - .9, l + .9, -9, -1.4, z0 + 4, z0 + 6, col('#a5a39c'), 0); quad([[-420, -5.9, z0], [420, -5.9, z0], [420, -5.9, z1], [-420, -5.9, z1]], [0, 1, 0], wc, M.WATER); }
      else for (const [a, b, c2] of [[-2.3, -3.7, -1], [6.9, 8.3, 1]]) quad([[a, 0, z0], [b, -.95, z0], [b, -.95, z1], [a, 0, z1]], [c2 * .55, .83, 0], bal, M.ROAD, null, .8);
    }
    const stn = E.STATIONS.filter(S => S.x + 6 >= o && S.x - 110 < o + CH), stHere = x => E.STATIONS.some(S => x > S.x - 128 && x < S.x + 22), cut = x => inL(E.TUNNELS, x, 14) || inL(E.BRIDGES, x, 8);
    for (const S of stn) if (Math.floor((S.x + 5) / CH) === ci) station(S, o); // 駅は まるごと 1つの 区画に 入れる（手前へ のびる）
    // 踏切
    for (const x of XR) if (x >= o && x < o + CH) { const z = x - o, rc = col('#6b6e73'); for (let j = 0; j + 1 < LATS.length; j++) { const l0 = LATS[j], l1 = LATS[j + 1]; if (l1 > 95 || l0 < -95 || (l0 >= 13 && theme(x) === 'sea')) continue; const hh = l => l > -9 && l < 13 ? (l > -5 && l < 9.8 ? .03 : -.3) : T(x, l) + .12; quad([[l0, hh(l0), z - 3], [l1, hh(l1), z - 3], [l1, hh(l1), z + 3], [l0, hh(l0), z + 3]], [0, 1, 0], rc, M.ROAD); if (l0 < -9 || l1 > 13) quad([[l0, hh(l0) + .03, z - .1], [l1, hh(l1) + .03, z - .1], [l1, hh(l1) + .03, z + .1], [l0, hh(l0) + .03, z + .1]], [0, 1, 0], col('#f2f2ee'), 0); }
      gate(-4.3, z - 3.3, o, 1, -1); gate(9, z + 3.3, o, -1, 1); car(-9.5, z + 1.5, T(x, -12) + .15, '#d8443a', 1); car(-15.5, z + 1.5, T(x, -14) + .15, '#e8e8ea', 1); if (theme(x) !== 'sea') car(15.5, z - 1.5, T(x, 15) + .15, '#3a78c0', -1); person(-7.2, T(x, -7) + .2, z - 2.2, 4); }
    const clearX = x => !cut(x) && !XR.some(c => Math.abs(c - x) < 9);
    // 架線柱
    const steel = col('#8b959e'); for (let k = Math.ceil(o / 44); k * 44 < o + CH; k++) { const x = k * 44, z = x - o; if (inL(E.TUNNELS, x, 3)) continue; const s = stHere(x), a = s ? -6.55 : -3.15, b = s ? 10.9 : 7.75, y0 = inL(E.BRIDGES, x, 0) ? -1 : -.6; for (const l of [a, b]) pole(l, y0, 7, z, .13, steel, M.METAL); box(a, b, 6.7, 6.86, z - .09, z + .09, steel, M.METAL); box(a, b, 6.2, 6.28, z - .05, z + .05, steel, 0); for (const t of [0, T2]) { pole(t, 5.4, 6.7, z, .035, steel); box(t - .13, t + .13, 5.95, 6.2, z - .05, z + .05, col('#d9ddd8'), 0); } }
    for (let k = Math.floor(o / 44); k * 44 < o + CH; k++) for (const t of [0, T2]) for (let i = 0; i < 6; i++) { const a = Math.max(0, Math.min(CH, k * 44 + i * 44 / 6 - o)), b = Math.max(0, Math.min(CH, k * 44 + (i + 1) * 44 / 6 - o)); if (b <= a) continue; const f = z => { const u = ((z + o) / 44 - k) * 2 - 1; return 5.62 + .55 * u * u; }; LN.push([t, 5.4, a], [t, 5.4, b], [t, f(a), a], [t, f(b), b], [t, 5.4, a], [t, f(a), a]); }
    // トンネル
    for (const t of E.TUNNELS) { const a = Math.max(t.a, o) - o, b = Math.min(t.b, o + CH) - o, R = []; for (let i = 0; i <= 12; i++) { const g = Math.PI * i / 12; R.push([2.3 - Math.cos(g) * 6.6, i === 0 || i === 12 ? -.9 : 2.2 + Math.sin(g) * 5]); }
      if (b > a) for (let z = a; z < b - .01; z = Math.min(b, z + 10)) { const e = Math.min(b, z + 10); for (let i = 0; i < 12; i++) { const m = [(R[i][0] + R[i + 1][0]) / 2 - 2.3, (R[i][1] + R[i + 1][1]) / 2 - 2.2], q = Math.hypot(m[0], m[1]); quad([[R[i][0], R[i][1], z], [R[i + 1][0], R[i + 1][1], z], [R[i + 1][0], R[i + 1][1], e], [R[i][0], R[i][1], e]], [-m[0] / q, -m[1] / q, 0], col('#a09a90'), M.ROAD); } }
      for (let z = Math.ceil((o + a) / 14) * 14 - o; z < b; z += 14) for (const l of [-3.9, 8.5]) box(l - .12, l + .12, 4.1, 4.35, z - .7, z + .7, col('#ffd58a'), M.GLOW, { bot: col('#ffd58a') });
      for (const [e, s] of [[t.a, -1], [t.b, 1]]) if (e >= o && e < o + CH) { const z = e - o, ring = R.map(p => [2.3 + (p[0] - 2.3) * 1.17, p[1] < 0 ? p[1] : 2.2 + (p[1] - 2.2) * 1.22]), out = R.map((p, i) => { const g = Math.PI * i / 12; return [2.3 - Math.cos(g) * 60, i === 0 || i === 12 ? -1 : 2.2 + Math.sin(g) * 22 * (.85 + .3 * hash(i, e))]; }); for (let i = 0; i < 12; i++) { quad([[...R[i], z], [...R[i + 1], z], [...ring[i + 1], z], [...ring[i], z]].map(p => [p[0], p[1], z + s * .25]), [0, 0, s], col('#c3bdb0'), M.ROAD); quad([[...ring[i]], [...ring[i + 1]], [...out[i + 1]], [...out[i]]].map((p, k) => [p[0], p[1], z + (k > 1 ? -s * 9 : 0)]), [0, .45, s * .89], col('#5c8a48'), M.GRASS); } for (let i = 0; i < 14; i++) { const l = -26 + i * 4.4; if (Math.abs(l - 2.3) > 10) { const y = 6 + hash(i, e) * 6; blob(l, y, z - s * 2, 2.4, 2, 2, col('#4f7f42'), M.LEAF, false, .3 + hash(i, 3)); } } }
    }
    // 町・田んぼ・木
    for (let k = 0; k < 7; k++) for (const side of [-1, 1]) for (let row = 0; row < 5; row++) {
      const z = k * 14.3 + 7, x = o + z, id = ci * 7 + k, r = hash(id, side * 31 + row * 7), r2 = hash(id, side * 17 + row * 13 + 5), r3 = hash(id, side * 5 + row * 3 + 9), th = theme(x), l = side * (19 + row * 15.5) + (side > 0 ? 3 : 0), [d] = near(x), town = th === 'mountain' ? .16 * ss(260, 60, d) : ss(330, 90, d);
      if (cut(x) || !clearX(x) || (th === 'sea' && side > 0) || (side < 0 && row === 0 && d < 74)) continue;
      if (th !== 'mountain' && r < town * .95) { if (r2 < .55 * town + .1 && row < 3) block(l, z, o, 2 + Math.floor(r3 * 6 * town), r2, r3); else house(l, z, o, r2, r3); continue; }
      if (th === 'mountain' && r < town) { house(l, z, o, r2, r3); continue; }
      if (th === 'meadow' && r2 < .82) { const fk = ['paddy', 'paddy', 'green', 'gold', 'rape'][hash(Math.floor(id / 2), row + side * 3) * 5 | 0]; field(l - 7.2, l + 7.2, z - 6.7, z + 6.7, o, fk); if (r3 > .85) house(l + side * 5, z, o, r, r3); continue; }
      if (th === 'sea' && r < .26 && row > 0) { house(l, z, o, r2, r3); continue; }
      const m = th === 'mountain' ? 5 : 2; for (let i = 0; i < m; i++) { const a = hash(id * 5 + i, row * 11 + side), b = hash(id * 7 + i, row * 3 + side + 40); tree(l + (a - .5) * 14, z + (b - .5) * 13, o, .95 + a * .8 + (th === 'mountain' ? .45 : 0), b, th === 'mountain' ? (a < .8 ? 'pine' : 'aut') : th === 'sea' && a < .5 ? 'pine' : a > .82 ? 'sakura' : ''); }
    }
    for (let k = 0; k < 12; k++) { const z = k * 8.3 + 3, x = o + z, th = theme(x), a = hash(ci * 12 + k, 71); if (cut(x) || !clearX(x) || stHere(x)) continue; if (a < .3) tree(-10.6 - a * 3, z, o, .75 + a, a * 3, th === 'mountain' ? 'pine' : a < .1 ? 'sakura' : ''); else if (a < .75) blob(-6.2 - a, -.5, z, 1 + a * .5, .7, 1.1, col('#5c933c'), M.LEAF, true, a); if (a > .6 && th !== 'sea') blob(11.5 + a, -.4, z, 1.1, .75, 1.2, col('#649a40'), M.LEAF, true, a); }
    for (let k = 0; k < 3; k++) { const z = k * 33.3 + 16, x = o + z; if (cut(x) || stHere(x)) continue; const l = -8.4, h = T(x, l); pole(l, h, h + 5.2, z, .07, col('#5d666e')); box(l, l + 1.3, h + 5.1, h + 5.2, z - .06, z + .06, col('#5d666e'), 0); box(l + .7, l + 1.4, h + 4.98, h + 5.1, z - .16, z + .16, col('#ffe2a0'), M.GLOW, { bot: col('#ffe2a0') }); pool(l + 1, z, 4.6, h, [255, 214, 140]); }
    if (theme(o + 50) === 'sea') { const a = hash(ci, 91), b = hash(ci, 92); if (a < .5) { const x = 60 + a * 200, z = b * 90, c = col('#f4f4f0'); box(x - 1.6, x + 1.6, -2.1, -.9, z - 4.5, z + 4.5, c, 0, { top: col('#caa878') }); box(x - 1.1, x + 1.1, -.9, 1, z - 1.5, z + 1.8, c, 0, { top: col('#3a78c0') }); pole(x, 1, 4.5, z, .07, c); } if (b > .72) { const x = 330 + a * 200, w = 40 + a * 50; blob(x, -4, 50, w, 17 + a * 14, w * .8, col('#4f7f4a'), M.LEAF, true, a + .2); } if (ci % 9 === 4) { const x = 34, z = 40; blob(x, -2.4, z, 11, 3.4, 11, col('#8d8473'), M.GRASS, true, .5); for (let i = 0; i < 5; i++) pole(x, i * 2.6, i * 2.6 + 2.6, z, 1.5 - i * .13, col(i % 2 ? '#d8443a' : '#f6f4ee')); box(x - .8, x + .8, 13, 14.6, z - .8, z + .8, col('#ffe9a8'), M.GLOW, { top: col('#d8443a'), mt: 0 }); cone(x, 14.6, z, 1.2, 1.3, col('#d8443a'), 0, 8); } for (let k = 0; k < 10; k++) if (!stHere(o + k * 10)) box(12.6, 12.8, -.9, .1, k * 10, k * 10 + 7, col('#dfe3e4'), 0); }
    return upload(gl);
  }
  function upload(gl) {
    const mk = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }, dec = L => { const a = new ArrayBuffer(L.length * 16), f = new Float32Array(a), u = new Uint8Array(a); L.forEach((q, i) => { f[i * 4] = q[0]; f[i * 4 + 1] = q[1]; f[i * 4 + 2] = q[2]; u[i * 16 + 12] = q[3] == null ? 40 : q[3]; u[i * 16 + 13] = q[4] == null ? 44 : q[4]; u[i * 16 + 14] = q[5] == null ? 50 : q[5]; u[i * 16 + 15] = q[6] == null ? 215 : q[6]; }); return { b: mk(a), n: L.length }; };
    return { b: mk(new Uint8Array(AB, 0, n * STR)), n, sh: dec(SH), gw: dec(GL_), ln: dec(LN) };
  }
  // すれちがう 電車（4両）。先頭は こちら向き
  function train(gl) {
    n = 0; SH = []; GL_ = []; LN = []; const L = 19.4, body = col('#eef1ee'), st = col('#e2703a'), gl2 = col('#26333d');
    for (let k = 0; k < 4; k++) { const z0 = k * 20, z1 = z0 + L, a = T2 - 1.42, b = T2 + 1.42; box(a + .1, b - .1, .35, 1, z0 + .3, z1 - .3, col('#3a3f45'), 0); box(a, b, 1, 3.45, z0, z1, body, 0); quad([[a, 3.45, z0], [a + .4, 3.85, z0], [a + .4, 3.85, z1], [a, 3.45, z1]], [-.7, .7, 0], col('#c3cacb'), M.METAL); quad([[b, 3.45, z0], [b - .4, 3.85, z0], [b - .4, 3.85, z1], [b, 3.45, z1]], [.7, .7, 0], col('#c3cacb'), M.METAL); quad([[a + .4, 3.85, z0], [b - .4, 3.85, z0], [b - .4, 3.85, z1], [a + .4, 3.85, z1]], [0, 1, 0], col('#aab2b4'), M.METAL); quad([[a, 3.45, z0], [b, 3.45, z0], [b - .4, 3.85, z0], [a + .4, 3.85, z0]], [0, 0, -1], body, 0);
      for (const [x, s] of [[a - .012, -1], [b + .012, 1]]) { quad([[x, 1.35, z0], [x, 1.35, z1], [x, 1.7, z1], [x, 1.7, z0]], [s, 0, 0], st, 0); for (let i = 0; i < 6; i++) { const w = z0 + .8 + i * 3.1; quad([[x + s * .01, 2.05, w], [x + s * .01, 2.05, w + 2.2], [x + s * .01, 3, w + 2.2], [x + s * .01, 3, w]], [s, 0, 0], col('#ffeec0'), i % 2 ? M.GLOW : 0); } } for (const q of [2.6, 16.6]) box(a + .15, b - .15, .17, .75, z0 + q - 1, z0 + q + 1, col('#22262a'), 0); if (k % 2) { box(T2 - .8, T2 + .8, 3.85, 4.15, z0 + 5, z0 + 9, col('#9aa3a6'), 0); box(T2 - .7, T2 + .7, 5.2, 5.3, z0 + 12, z0 + 12.3, col('#4a5056'), 0); pole(T2, 3.85, 5.2, z0 + 12.6, .06, col('#4a5056')); } }
    const a = T2 - 1.42, b = T2 + 1.42, z = -.02; quad([[a, 1, z], [b, 1, z], [b, 1.75, z], [a, 1.75, z]], [0, 0, -1], st, 0); quad([[a + .18, 2, z], [b - .18, 2, z], [b - .28, 3.2, z], [a + .28, 3.2, z]], [0, 0, -1], gl2, M.METAL); quad([[T2 - .55, 3.28, z], [T2 + .55, 3.28, z], [T2 + .55, 3.6, z], [T2 - .55, 3.6, z]], [0, 0, -1], col('#ffb03a'), M.GLOW); for (const q of [a + .35, b - .35]) box(q - .17, q + .17, 1.42, 1.66, -.08, 0, col('#fffbe6'), M.GLOW);
    shq(T2 - 1.4, T2 + 1.4, 0, 79, .02, 1.4, 120); return upload(gl);
  }

  // ------------------------------------------------------------------ 光と 空の 色
  const f3 = h => col(h).map(q => q / 255), mx = (a, b, k) => a.map((q, i) => lerp(q, b[i], k)), mul = (a, k) => a.map(q => q * k);
  function look(rt) {
    const t = rt.tod, w = rt.weather, night = t === 'night', dusk = t === 'dusk', dull = w === 'rain' || w === 'snow' || w === 'fog' ? 1 : w === 'cloud' ? .55 : 0;
    const L = night ? { top: '#050a22', mid: '#13214c', fog: '#263a68', sun: [.2, .25, .4], amb: [.22, .27, .45], gnd: [.1, .11, .18], cl: '#22305a', mt: '#0a1230', sc: '#9fb4e8', sp: [-.3, .2], l: [-.5, .7, .3] }
      : dusk ? { top: '#3f4f98', mid: '#e58a6e', fog: '#ffc68c', sun: [1.15, .62, .32], amb: [.56, .46, .56], gnd: [.36, .28, .3], cl: '#ffb28c', mt: '#6a4a72', sc: '#ffd9a0', sp: [.24, .055], l: [.55, .42, .25] }
      : { top: '#2f86d8', mid: '#8fcaf2', fog: '#d6ebf5', sun: [.82, .77, .66], amb: [.56, .63, .72], gnd: [.36, .36, .32], cl: '#ffffff', mt: '#4f7fa6', sc: '#fff3cc', sp: [.3, .36], l: [-.55, .72, -.42] };
    const g = night ? '#2a3450' : w === 'fog' ? '#c9d2d8' : '#b7c1c9'; const o = { top: mx(f3(L.top), mul(f3(g), night ? .45 : .82), dull * .85), mid: mx(f3(L.mid), mul(f3(g), night ? .8 : 1), dull * .85), fog: mx(f3(L.fog), f3(g), dull * .85), cl: mx(f3(L.cl), f3(night ? '#2e3856' : w === 'rain' ? '#8d98a3' : '#dfe5ea'), dull), mt: f3(L.mt), sc: mul(f3(L.sc), 1 - dull), sp: L.sp, l: L.l, sun: mul(L.sun, 1 - dull * .72), amb: L.amb.map(q => q * (1 + dull * .22)), gnd: L.gnd };
    o.sky = mx(o.mid, o.fog, .5); o.night = night ? 1 : dusk ? .55 : dull > .6 ? .25 : 0; o.nk = night ? 1 : 0; o.head = night ? (w === 'snow' ? .45 : 1.05) : dusk ? .3 : w === 'fog' || w === 'rain' ? .3 : 0; o.cloud = w === 'clear' ? .42 : w === 'fog' ? 0 : .8; o.fogD = w === 'fog' ? 135 : w === 'snow' ? 250 : w === 'rain' ? 330 : night ? 620 : 720; o.star = night && !dull ? 1 : 0; o.sh = night ? .35 : 1 - dull * .75; o.snow = w === 'snow' ? 1 : 0; o.wet = w === 'rain' ? 1 : 0; o.fk = w === 'fog' ? .1 : 1; return o;
  }

  // ------------------------------------------------------------------ 描く
  let cv = null, gl = null, P = {}, tex = null, qb = null, tr = null, dead = false, CHK = new Map(), key = '', LO = null, scale = 1, ema = 16, slow = 0, last = 0, YAW = null, force = false;
  function prog(vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } ['aP', 'aN', 'aC', 'aU'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('train shader: ' + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' ')); const u = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < c; i++) { const q = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[q] = gl.getUniformLocation(p, q); } return { p, u }; }
  function setup() {
    P = { m: prog(VS, FS), d: prog(DV, DF), s: prog(SV, SF) }; qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const Z = 256, d = new Uint8Array(Z * Z * 4), per = (x, y, f, s) => { let v = 0, a = .5, t = 0; for (let o = 0; o < 4; o++) { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y), u = ss(0, 1, X - i), w = ss(0, 1, Y - j), h = (p, q) => hash((p % f + f) % f + s * 97 + o * 31, (q % f + f) % f + s * 13); v += a * lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), w); t += a; a *= .5; f *= 2; } return v / t; };
    for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) { const i = (y * Z + x) * 4; d[i] = 255 * clamp((per(x / Z, y / Z, 5, 1) - .5) * 1.7 + .5, 0, 1); d[i + 1] = 255 * clamp((per(x / Z, y / Z, 14, 2) - .5) * 1.7 + .5, 0, 1); d[i + 2] = 255 * clamp((per(x / Z, y / Z, 48, 3) - .5) * 1.8 + .5, 0, 1); d[i + 3] = 255; }
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, Z, Z, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    CHK.clear(); tr = train(gl);
  }
  function start(o) {
    E = o.E; XR = CROSS(); if (typeof document === 'undefined') return false; try { cv = document.createElement('canvas'); gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false; setup(); } catch (e) { gl = null; if (root.console) console.warn(String(e && e.message || e)); return false; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; }); cv.addEventListener('webglcontextrestored', () => { try { setup(); dead = false; } catch (e) { gl = null; } });
    YAW = [0]; for (let x = 0; x < E.NET_END + 400; x += 10) YAW.push(YAW[YAW.length - 1] + E.curveAt(x + 5) * .00028 * 10); return true;
  }
  const drop = c => { for (const q of [c.b, c.sh.b, c.gw.b, c.ln.b]) gl.deleteBuffer(q); };
  // v：{ rt, x, t, W, H, dpr, hy, f, cx, camH, sway, shift(z), time } → 描けたら canvas、だめなら null
  function render(q) {
    if (!gl || dead) return null; const now = performance.now(), dt = now - last; last = now;
    if (dt < 400 && !(root.KoboGame && root.KoboGame.calm())) { ema += (dt - ema) * .06; if (ema > 27) { if (++slow > 50) { slow = 0; if (scale > .5) { scale = Math.max(.5, scale * .8); ema = 16; } else if (ema > 60 && !force) { gl = null; return null; } } } else slow = 0; } // 重い 端末では 細かさを 下げ、それでも だめなら 2D へ
    RT = q.rt; const k = q.rt.id; if (k !== key) { key = k; for (const c of CHK.values()) drop(c); CHK.clear(); LO = look(q.rt); }
    const w = Math.max(2, Math.round(q.W * q.dpr * scale)), h = Math.max(2, Math.round(q.H * q.dpr * scale)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const view = Math.min(900, LO.fogD * 1.9), c0 = Math.floor((q.x - 2) / CH), c1 = Math.floor((q.x + view) / CH); let made = 0; for (let c = c0; c <= c1; c++) if (!CHK.has(c) && (made < 1 || c < c0 + 3)) { CHK.set(c, build(gl, c)); made++; } const st1 = c1 + 1; if (!made && !CHK.has(st1)) CHK.set(st1, build(gl, st1)); for (const [c, b] of CHK) if (c < c0 - 1 || c > c1 + 2) { drop(b); CHK.delete(c); }
    const F = [2 * q.f / q.W, 2 * q.f / q.H, 2 * q.cx / q.W - 1, 1 - 2 * q.hy / q.H], D = [(FAR + NEAR) / (FAR - NEAR), -2 * FAR * NEAR / (FAR - NEAR)], S = new Float32Array(NSH + 1); for (let i = 0; i <= NSH; i++) S[i] = q.shift(i * SSTEP);
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    // 空は 地面の あとに かくと 速い（見える ところ だけ）
    const u = P.m.u; gl.useProgram(P.m.p); gl.uniform4fv(u.uF, F); gl.uniform2fv(u.uD, D); gl.uniform1fv(u.uS, S); gl.uniform1f(u.uSw, q.sway); gl.uniform1f(u.uCam, q.camH); gl.uniform1i(u.uT, 0); const ll = Math.hypot(LO.l[0], LO.l[1], LO.l[2]); gl.uniform3fv(u.uL, LO.l.map(z => z / ll)); gl.uniform3fv(u.uSun, LO.sun); gl.uniform3fv(u.uAmb, LO.amb); gl.uniform3fv(u.uGnd, LO.gnd); gl.uniform3fv(u.uFogC, LO.fog); gl.uniform3fv(u.uSkyC, LO.sky); gl.uniform1f(u.uFog, LO.fogD); gl.uniform1f(u.uSnow, LO.snow); gl.uniform1f(u.uNight, LO.night); gl.uniform1f(u.uHead, LO.head); gl.uniform1f(u.uTime, q.time % 4000); gl.uniform1f(u.uWet, LO.wet); let tn = [1e5, 1e5]; for (const t of E.TUNNELS) if (t.b > q.x) { tn = [t.a - q.x, t.b - q.x]; break; } gl.uniform2fv(u.uTn, tn);
    const L = []; for (let c = c1; c >= c0 - 0; c--) { const b = CHK.get(c); if (b) L.push([b, c * CH]); } const nx = E.STATIONS.find(s => s.x + 6 > q.x && Math.floor((s.x + 5) / CH) > c1); void nx;
    const per = 1500, rel = (((520 - 21 * (q.t || 0) - q.x) % per) + per) % per - 90; if (rel < view) L.push([tr, q.x + rel]);
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i); for (const [b, x] of L.slice().reverse()) { gl.uniform1f(u.uX, x - q.x + .0137); /* 点が ちょうど カメラの 真横（z=0）に くると 三角形が ぬけるので、すこし ずらす */ gl.uniform1f(u.uX0, q.x); gl.bindBuffer(gl.ARRAY_BUFFER, b.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STR, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, STR, 12); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, STR, 16); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, STR, 20); gl.drawArrays(gl.TRIANGLES, 0, b.n); }
    gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
    const s = P.s.u; gl.useProgram(P.s.p); gl.uniform1i(s.uT, 0); gl.uniform4fv(s.uF, F); gl.uniform3fv(s.uTop, LO.top); gl.uniform3fv(s.uMid, LO.mid); gl.uniform3fv(s.uFogC, LO.fog); gl.uniform3fv(s.uCl, LO.cl); gl.uniform3fv(s.uM1, LO.mt); gl.uniform3fv(s.uSunC, LO.sc); gl.uniform2fv(s.uSunP, LO.sp); const yi = clamp(q.x / 10, 0, YAW.length - 1.01), yf = Math.floor(yi); gl.uniform1f(s.uYaw, lerp(YAW[yf], YAW[yf + 1], yi - yf)); gl.uniform1f(s.uTime, q.time % 4000); gl.uniform1f(s.uNight, LO.nk); gl.uniform1f(s.uCloud, LO.cloud); gl.uniform1f(s.uFogK, LO.fk); const wt = wts(q.x + 120); gl.uniform1f(s.uSeaR, wt.sea || 0); gl.uniform1f(s.uMt, .75 + .7 * (wt.mountain || 0)); gl.uniform1f(s.uStar, LO.star); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // かげ・あかりの 輪・架線
    const e = P.d.u; gl.useProgram(P.d.p); gl.uniform4fv(e.uF, F); gl.uniform2fv(e.uD, D); gl.uniform1fv(e.uS, S); gl.uniform1f(e.uSw, q.sway); gl.uniform1f(e.uCam, q.camH); gl.uniform1f(e.uFog, LO.fogD); gl.enable(gl.BLEND); gl.depthMask(false); gl.enableVertexAttribArray(2); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2);
    const pass = (key, k) => { if (k <= 0) return; gl.uniform1f(e.uK, k); for (const [b, x] of L) { const d = b[key]; if (!d.n) continue; gl.uniform1f(e.uX, x - q.x + .0137); gl.bindBuffer(gl.ARRAY_BUFFER, d.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, 12); gl.drawArrays(key === 'ln' ? gl.LINES : gl.TRIANGLES, 0, d.n); } };
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); pass('sh', LO.sh); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); pass('gw', LO.nk ? .85 : LO.night * .4); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); pass('ln', 1); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disableVertexAttribArray(2);
    return cv;
  }
  root.TrainScene = { start, render, get on() { return !!gl && !dead; }, get info() { return { scale, ema: Math.round(ema), chunks: CHK.size, verts: [...CHK.values()].reduce((a, c) => a + c.n, 0) }; }, set force(v) { force = v; }, off() { gl = null; } };
})(typeof window !== 'undefined' ? window : globalThis);
