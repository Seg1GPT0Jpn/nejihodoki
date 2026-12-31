// ふじさわ散歩の 絵づくり：木の葉・水面・雲・窓の 照りかえし・地面の きめ・仕上げ（かげ と 光の にじみ）
import * as THREE from './three.js';
export const G = { uTime: { value: 0 }, uSunD: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color('#fff') }, uTop: { value: new THREE.Color('#4f9fe6') }, uHor: { value: new THREE.Color('#d4ebf7') }, uLitA: { value: 1 } };
const NOISE = `
float gh2(vec2 p){p=mod(p,251.0);p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(gh2(i),gh2(i+vec2(1,0)),f.x),mix(gh2(i+vec2(0,1)),gh2(i+vec2(1,1)),f.x),f.y);}
float gh3(vec3 p){p=mod(p,251.0);p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float gn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(gh3(i),gh3(i+vec3(1,0,0)),f.x),mix(gh3(i+vec3(0,1,0)),gh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh3(i+vec3(0,0,1)),gh3(i+vec3(1,0,1)),f.x),mix(gh3(i+vec3(0,1,1)),gh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const SKYF = `uniform vec3 uTop,uHor,uSunC,uSunD;uniform float uTime,uLitA;
vec3 gSky(vec3 d){return mix(uHor,uTop,pow(clamp(d.y*1.6,0.0,1.0),0.7));}`;
const use = sh => { for (const k in G) sh.uniforms[k] = G[k]; };
const fr = (sh, a, b) => { sh.fragmentShader = sh.fragmentShader.replace(a, b); }, vr = (sh, a, b) => { sh.vertexShader = sh.vertexShader.replace(a, b); };

/* 木：なめらかな 面に 葉の つぶを のせ、ふちを かけさせる。風で すこし ゆれる */
export function leafy(m, key, cut) {
  m.onBeforeCompile = sh => {
    use(sh);
    vr(sh, '#include <common>', '#include <common>\nvarying vec3 vLf;uniform float uTime;');
    vr(sh, '#include <begin_vertex>', `#include <begin_vertex>
vLf=position*5.5;
#ifdef USE_INSTANCING
{vec3 ip=instanceMatrix[3].xyz;vLf+=fract(ip*.37)*40.0;float w=sin(uTime*1.3+ip.x*.21+ip.z*.17)+.5*sin(uTime*2.9+ip.z*.4+position.y*2.0);transformed.xz+=vec2(w,w*.6)*.018*(position.y+1.0);}
#endif`);
    fr(sh, '#include <common>', '#include <common>\nvarying vec3 vLf;' + SKYF + NOISE);
    fr(sh, '#include <color_fragment>', `#include <color_fragment>
float lfA=gn3(vLf*1.9),lfB=gn3(vLf*4.6);float lfD=smoothstep(140.0,25.0,length(vViewPosition));float lf=mix(.5,lfA*.55+lfB*.45,.35+.65*lfD);
float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(lum)*vec3(1.05,1.08,.62),diffuseColor.rgb,.62)*(vec3(.34,.40,.36)+vec3(1.25,1.12,.62)*lf*lf*1.9);`);
    fr(sh, '#include <normal_fragment_begin>', `#include <normal_fragment_begin>
{float nv=abs(dot(normal,normalize(vViewPosition)));${cut ? 'if(nv<.62*lfD&&lfA*.6+lfB*.4>.30+nv*1.05)discard;' : ''}
normal=normalize(normal+(vec3(gn3(vLf*2.4+7.0),gn3(vLf*2.4+19.0),gn3(vLf*2.4+31.0))-.5)*1.5*lfD);}`);
    // 日に すけた 葉の 明るさ
    fr(sh, '#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition);vec3 L=normalize((viewMatrix*vec4(uSunD,0.0)).xyz);outgoingLight+=diffuseColor.rgb*uSunC*vec3(.9,1.0,.35)*pow(max(dot(-V,L),0.0),4.0)*.55*uLitA;}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'leaf' + key;
}

/* 水面：さざなみ・空の うつりこみ・日の きらめき・浅瀬の 色 */
export function water(sh, o) {
  use(sh);
  if (!o.has) { vr(sh, '#include <common>', '#include <common>\nvarying vec2 vSW;'); vr(sh, '#include <begin_vertex>', '#include <begin_vertex>\nvSW=(modelMatrix*vec4(transformed,1.0)).xz;'); fr(sh, '#include <common>', '#include <common>\nvarying vec2 vSW;'); }
  fr(sh, '#include <common>', '#include <common>\n' + SKYF + NOISE + `
float gWave(vec2 p){float t=uTime;return gn2(p*.16+vec2(t*.22,t*.11))*1.5+gn2(p*vec2(.42,.6)+vec2(-t*.35,t*.5))*.62+gn2(p*1.5+vec2(t*.9,-t*.5))*.26+gn2(p*4.0-vec2(t*1.1,t*.7))*.10+gn2(p*9.0+vec2(t*1.7,t*1.2))*.035;}`);
  fr(sh, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float wD=length(vViewPosition);vec3 wN;{float e=.05+wD*.003;float a=gWave(vSW),b=gWave(vSW+vec2(e,0.0)),c=gWave(vSW+vec2(0.0,e));float k=${o.calm ? '.22' : '.46'}/(1.0+wD*.004);wN=normalize(vec3(-(b-a)/e*k,1.0,-(c-a)/e*k));normal=normalize((viewMatrix*vec4(wN,0.0)).xyz);}`);
  fr(sh, '#include <opaque_fragment>', `{vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);float f=.03+.97*pow(1.0-max(dot(V,wN),0.0),5.0);vec3 R=reflect(-V,wN);R.y=abs(R.y);diffuseColor.rgb*=vec3(.62,.92,.86);
float hs=pow(max(dot(normalize(R),uSunD),0.0),700.0);vec3 deep=diffuseColor.rgb;${o.land ? 'float sh0=smoothstep(.0,.42,texture2D(uLand,(vSW-vec2(' + o.land[0] + '))/vec2(' + o.land[1] + ')).r);deep=mix(deep,deep*vec3(1.5,1.55,1.15)+vec3(.02,.05,.04),sh0);' : ''}
outgoingLight=mix(outgoingLight*.62+deep*.10*uLitA,gSky(normalize(R)),f*.85)+uSunC*hs*6.0*uLitA;diffuseColor.a=mix(diffuseColor.a,1.0,f);}
#include <opaque_fragment>`);
}

/* 空：もくもくした 雲（日に 当たる 側が 明るい） */
export const SKY_FRAG = NOISE + `uniform vec3 top,hor,bot,sunCol,sunDir;uniform float glow,cl,ct;varying vec3 vD;
float fb(vec2 p){float a=.5,v=0.0;for(int i=0;i<5;i++){v+=a*gn2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=h>0.0?mix(hor,top,pow(clamp(h*1.6,0.0,1.0),0.7)):mix(hor,bot,clamp(-h*6.0,0.0,1.0));
vec3 sd=normalize(sunDir);float s=max(dot(d,sd),0.0);c+=sunCol*(pow(s,900.0)*2.5+pow(s,40.0)*0.25*glow+pow(s,6.0)*0.12*glow);
if(h>0.015){vec2 p=d.xz/(h+.16)*1.15+vec2(ct*.004,ct*.0015);float n=fb(p);float k=smoothstep(.50,.74,n)*smoothstep(.015,.13,h);
float q=fb(p+sd.xz*.16);float lit=clamp(.62+(n-q)*3.2,0.0,1.0);vec3 cc=mix(mix(top,hor,.55)*.86,vec3(1.0)*mix(hor,sunCol,.6)*1.12,lit);c=mix(c,cc+sunCol*pow(s,12.0)*.25*glow,k*cl);
float ci=smoothstep(.45,.9,fb(p*vec2(.7,2.6)+9.0))*.28*smoothstep(.1,.4,h);c=mix(c,mix(hor,vec3(1.0),.4),ci*cl);}
gl_FragColor=vec4(c,1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

/* 窓：空を うつす */
export function glass(sh) {
  use(sh);
  fr(sh, '#include <common>', '#include <common>\n' + SKYF + NOISE);
  fr(sh, '#include <opaque_fragment>', `{vec3 a=diffuseColor.rgb;float g=smoothstep(.004,.03,a.b-a.r*1.12)*smoothstep(.32,.12,a.g);if(g>0.0){vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix),N=inverseTransformDirection(normal,viewMatrix);vec3 R=reflect(-V,N);float f=.16+.84*pow(1.0-max(dot(V,N),0.0),4.0);
float sk=smoothstep(.0,.22,R.y-.10*gn2(vec2(atan(R.x,R.z)*9.0,1.0)));vec3 r=mix(uHor*.22,gSky(normalize(R)),sk)+uSunC*pow(max(dot(normalize(R),uSunD),0.0),260.0)*3.0*uLitA;outgoingLight=mix(outgoingLight,r,g*f*.85);}}
#include <opaque_fragment>`);
}

/* 地面：近くでは 航空写真の ぼやけた かげを ならして、舗装・草・土の きめを のせる */
export const GROUND_FN = NOISE + `
vec3 gSoft(sampler2D t,vec2 uv,vec3 c,float d){float n=1.0-smoothstep(25.0,170.0,d);if(n<=0.0)return c;vec3 b=texture2D(t,uv,5.5).rgb;float l=dot(b,vec3(.3,.59,.11))+1e-3;float gr=smoothstep(.0,.04,b.g-max(b.r,b.b)*1.03);float sa=smoothstep(1.06,1.25,b.r/(b.b+.01))*smoothstep(.10,.22,l);vec3 s=mix(mix(vec3(l),b,.35+.65*gr)*(mix(l,.27,.72)/l),vec3(.52,.44,.32)*(.8+l*.6),sa*(1.0-gr)*.75);return mix(c,s,n*.92);}`;
export const GROUND_DET = `{float gd=distance(cameraPosition,vPW);float nr=1.0-smoothstep(18.0,75.0,gd);if(nr>0.0){vec3 q=diffuseColor.rgb;float gr=smoothstep(.0,.05,q.g-max(q.r,q.b)*1.02);vec2 w=vPW.xz;
float a=texture2D(uDet,w*.37).g,b=texture2D(uDet,w*.061).r,c=texture2D(uDet,w*1.7).g;float blade=gn2(w*19.0+gn2(w*5.0)*3.0)*.6+gn2(w*47.0)*.4;float pt=gn2(w*.9)*.6+gn2(w*.23)*.4;
float asp=.86+.17*gn2(w*37.0)+.10*(gn2(w*9.0)-.5)+.16*(pt-.5)-.10*smoothstep(.62,.7,b);float cr=smoothstep(.010,.0,abs(gn2(w*.45+gn2(w*2.6)*.35)-.5))*smoothstep(.62,.75,gn2(w*.06+7.0));asp*=1.0-.16*cr;
vec3 gs=(.42+.95*blade+.25*b)*mix(vec3(.80,.92,.62),vec3(1.12,1.04,.72),pt);diffuseColor.rgb*=mix(vec3(1.0),mix(vec3(asp),gs,gr),nr);}}`;

/* 町の人：手足のある すがた。歩く 人は 足と うでを ふる */
export function people(T, merge) {
  const cap = (r, l, x, y, z, rz) => { const g = new T.CapsuleGeometry(r, l, 3, 8); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
  const cloth = merge([new T.CapsuleGeometry(.17, .34, 4, 10).scale(1.12, 1, .74).translate(0, 1.16, 0), cap(.055, .40, -.235, 1.15, 0, -.08), cap(.055, .40, .235, 1.15, 0, .08)]);
  const parts = [[cap(.078, .62, -.09, .47, 0), '#2a3142'], [cap(.078, .62, .09, .47, 0), '#2a3142'], [new T.BoxGeometry(.11, .08, .25).translate(-.09, .05, .04), '#ece8e0'], [new T.BoxGeometry(.11, .08, .25).translate(.09, .05, .04), '#ece8e0'],
    [new T.SphereGeometry(.05, 8, 6).translate(-.262, .88, 0), '#e6b48f'], [new T.SphereGeometry(.05, 8, 6).translate(.262, .88, 0), '#e6b48f'], [new T.CylinderGeometry(.05, .055, .1, 8).translate(0, 1.46, 0), '#dba884'], [new T.SphereGeometry(.118, 14, 10).scale(.94, 1.12, 1).translate(0, 1.60, 0), '#e9ba96'],
    [new T.SphereGeometry(.130, 14, 10, 0, 6.2832, 0, 1.62).scale(.97, 1.06, 1).rotateX(-.5).translate(0, 1.625, -.012), '#2a211d']];
  const body = merge(parts.map(p => p[0])), c = [], k = new T.Color(); for (const [g, h] of parts) { k.set(h); const n = g.index ? g.index.count : g.attributes.position.count; for (let i = 0; i < n; i++) c.push(k.r, k.g, k.b); }
  body.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const mk = v => { const m = new T.MeshLambertMaterial({ color: '#ffffff', vertexColors: v }); m.onBeforeCompile = sh => { use(sh); vr(sh, '#include <common>', '#include <common>\nattribute float aSw;uniform float uTime;'); vr(sh, '#include <begin_vertex>', `#include <begin_vertex>
{float s=sin(uTime*6.6+aSw*9.0)*step(.01,aSw)*sign(position.x);if(position.y<.86&&abs(position.x)<.2)transformed.z+=s*(.86-position.y)*.42;else if(abs(position.x)>.17&&position.y<1.4)transformed.z-=s*(1.4-position.y)*.45;}`); }; m.customProgramCacheKey = () => 'ppl' + v; return m; };
  return { cloth, body, mCloth: mk(false), mBody: mk(true) };
}

/* 仕上げ：すみの かげ（AO）と 光の にじみ。「きれい」の ときだけ */
export function post(renderer, camera) {
  const V = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
  const mk = (samples, depth) => { const t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples, depthBuffer: !!depth }); if (depth) { t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); } return t; };
  const main = mk(4, true), ao = mk(0), b1 = mk(0), b2 = mk(0);
  const mat = (f, u, tm) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: !!tm });
  const px = { value: new THREE.Vector2() }, nf = { value: new THREE.Vector2(camera.near, camera.far) }, pj = { value: new THREE.Vector2(1, 1) };
  const mAO = mat(`varying vec2 v;uniform sampler2D d;uniform vec2 nf,pj;
float z(vec2 u){float q=texture2D(d,u).r;return exp2(q*log2(nf.y+1.0))-1.0;}
vec3 P(vec2 u){float k=z(u);return vec3((u*2.0-1.0)*pj*k,-k);}
void main(){float k=z(v);if(k>160.0){gl_FragColor=vec4(1.0);return;}vec3 p=P(v);vec3 n=normalize(cross(dFdx(p),dFdy(p)));float a=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float R=1.1,o=0.0;
for(int i=0;i<10;i++){float r=(float(i)+.6)/10.0;float t=a+float(i)*2.39996;vec2 u=v+vec2(cos(t),sin(t))*r*R/(k*pj*2.0);vec3 q=P(u)-p;float l=length(q)+1e-4;o+=max(dot(n,q)/l-.12,0.0)*smoothstep(R*1.6,.2,l);}
gl_FragColor=vec4(mix(clamp(1.0-o/10.0*2.4,0.0,1.0),1.0,smoothstep(90.0,160.0,k)));}`, { d: { value: main.depthTexture }, nf, pj });
  const mB = mat('varying vec2 v;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,v).rgb,vec3(6.0));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.0);}', { t: { value: main.texture } });
  const blur = { t: { value: null }, s: { value: new THREE.Vector2() } };
  const mG = mat('varying vec2 v;uniform sampler2D t;uniform vec2 s;void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<5;i++){float w=.2*exp(-float(i*i)*.11);c+=(texture2D(t,v+s*float(i)*1.6).rgb+texture2D(t,v-s*float(i)*1.6).rgb)*w*.72;}gl_FragColor=vec4(c,1.0);}', blur);
  const mF = mat(`varying vec2 v;uniform sampler2D t,o,b;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb;float a=0.0;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=texture2D(o,v+vec2(float(i),float(j))*px*2.0).r;a/=9.0;
c*=mix(vec3(.30,.33,.42),vec3(1.0),a);c+=texture2D(b,v).rgb*.55;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);vec2 q=v-.5;c*=1.0-dot(q,q)*.28;gl_FragColor=vec4(max(c,0.0),1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`, { t: { value: main.texture }, o: { value: ao.texture }, b: { value: b1.texture }, px }, true);
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mF); q.frustumCulled = false; sc.add(q);
  const S = new THREE.Vector2(); let W = 0, H = 0;
  const pass = (m, t) => { q.material = m; renderer.setRenderTarget(t); renderer.render(sc, cam); };
  return draw => {
    renderer.getDrawingBufferSize(S);
    if (S.x !== W || S.y !== H) { W = S.x; H = S.y; main.setSize(W, H); ao.setSize(W >> 1, H >> 1); b1.setSize(W >> 2, H >> 2); b2.setSize(W >> 2, H >> 2); px.value.set(1 / W, 1 / H); }
    nf.value.set(camera.near, camera.far); const ty = Math.tan(camera.fov * Math.PI / 360); pj.value.set(ty * camera.aspect, ty);
    renderer.setRenderTarget(main); draw();
    pass(mAO, ao); pass(mB, b1); blur.t.value = b1.texture; blur.s.value.set(4 / W, 0); pass(mG, b2); blur.t.value = b2.texture; blur.s.value.set(0, 4 / H); pass(mG, b1); pass(mF, null);
  };
}
