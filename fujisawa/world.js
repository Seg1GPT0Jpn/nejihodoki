// ふじさわ散歩：町と 電車（もとは「ふじさわ散歩 3D」の src/。手帳・お願いは walk.js、画面は app.js）
import * as THREE from './three.js';
import * as GFX from './gfx.js';
import TTFIX from './timetable.js';
// 大きな データ（約50MB）は GitHub Pages に だけ 置く（Firebase の 1日の 通信の わくを 使わない）
const DATA=/^(localhost|127\.|\[::1\])|github\.io$/.test(location.hostname)?'data/':'https://seg1gpt0jpn.github.io/nejihodoki/fujisawa/data/';const EN=()=>document.documentElement.lang==='en';const TR=s=>window.FujiTR?window.FujiTR(s):s;

const $ = id => document.getElementById(id);
const setLoad = t => { $('loading').querySelector('.msg').textContent = TR(t); };
const tick = () => new Promise(r => setTimeout(r, 0));

/* ================= utils ================= */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rand = mulberry32(251104);
const rr=(a,b)=>a+(b-a)*rand();
const pick=a=>a[Math.floor(rand()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0),0,1);return t*t*(3-2*t)};
const hashf=(n)=>{let h=Math.imul(n|0,2654435761);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return(h>>>0)/4294967296;};
const isTouch = matchMedia('(pointer:coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints>0);
const LITE=!!window.__LITE;
/* 画質: phones start light (no shadows, shorter detail range); the button switches and remembers */
const QHIGH=(()=>{try{const v=localStorage.getItem('kusoge.fujisawa.gfx');if(v)return v==='h';}catch(e){}return !isTouch;})();
const LAT0=35.3389,LON0=139.4874,MX=90807,MZ=110940;
const L=(lat,lon)=>[(lon-LON0)*MX,-(lat-LAT0)*MZ];
const LL=a=>a.map(p=>L(p[0],p[1]));

function segNear(g,x,z){let t=((x-g.x)*g.dx+(z-g.z)*g.dz)/(g.len*g.len);t=t<0?0:t>1?1:t;const px=g.x+g.dx*t-x,pz=g.z+g.dz*t-z;return{d2:px*px+pz*pz,s:g.s+t*g.len};}
class Path{
  constructor(pts){this.pts=pts;this.segs=[];let s=0;
    for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1e-6;this.segs.push({x:a[0],z:a[1],dx,dz,len,s,tx:dx/len,tz:dz/len});s+=len;}
    this.L=s;}
  seg(s){let lo=0,hi=this.segs.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(this.segs[m].s<=s)lo=m;else hi=m-1;}return this.segs[lo];}
  at(s,off=0){s=clamp(s,0,this.L);const g=this.seg(s),t=s-g.s;return{x:g.x+g.tx*t-g.tz*off,z:g.z+g.tz*t+g.tx*off,tx:g.tx,tz:g.tz};}
  near(x,z){let b=1e18,bs=0;for(const g of this.segs){const r=segNear(g,x,z);if(r.d2<b){b=r.d2;bs=r.s;}}return{d:Math.sqrt(b),s:bs};}
  py(s){if(!this.prof)return 0;const f=clamp(s/this.pstep,0,this.prof.length-1);const i=Math.floor(f);return lerp(this.prof[i],this.prof[Math.min(i+1,this.prof.length-1)],f-i);}
  laneOff(s,side){const o=this.offs;if(!o)return 0;const f=clamp(s/10,0,o.length-1.001);const i=f|0,t=f-i;let a=lerp(o[i][0],o[i+1][0],t),b=lerp(o[i][1],o[i+1][1],t);if(b-a<3.8){const m=(a+b)/2;a=m-1.9;b=m+1.9;}return side>0?b:a;} // 線路の間隔は最低 3.8 m
  flagAt(s){if(!this.flags)return 0;return this.flags[clamp(Math.round(s/10),0,this.flags.length-1)];}
}
class SegIndex{
  constructor(cell){this.cell=cell;this.m=new Map();}
  add(path,margin,data){const c=this.cell;for(const g of path.segs){const x0=Math.min(g.x,g.x+g.dx)-margin,x1=Math.max(g.x,g.x+g.dx)+margin,z0=Math.min(g.z,g.z+g.dz)-margin,z1=Math.max(g.z,g.z+g.dz)+margin;
    for(let i=Math.floor(x0/c);i<=Math.floor(x1/c);i++)for(let j=Math.floor(z0/c);j<=Math.floor(z1/c);j++){const k=i*65536+j;let a=this.m.get(k);if(!a)this.m.set(k,a=[]);a.push({g,data});}}}
  nearest(x,z){const a=this.m.get(Math.floor(x/this.cell)*65536+Math.floor(z/this.cell));if(!a)return null;const best=new Map();for(const e of a){const r=segNear(e.g,x,z);const b=best.get(e.data);if(!b||r.d2<b.d2)best.set(e.data,{d2:r.d2,s:r.s,data:e.data});}return best;}
}

/* ================= real data (OSM + GSI, baked) ================= */
let META,X0,Z0,X1,Z1,GS,N1,CH,CNX,CNZ,CIDX,DEMC,LCC8,COARSE,CNXg,CNZg,CG,COASTA,BOFFS,BLDS,LODC,LODH;let ROADS=[],PLATS=[],TRACKS=[];let WORLD;
async function loadData(){
  const res=await fetch(DATA+'fujisawa-data2.wasm');if(!res.ok)throw new Error('データを読み込めませんでした ('+res.status+')');
  const total=+res.headers.get('content-length')||12e6;let got=0;const rd=res.body.getReader();
  const prog=new ReadableStream({async pull(c){const {done,value}=await rd.read();if(done){c.close();return;}got+=value.length;setLoad(`地図データを受信中… ${Math.min(99,Math.round(got/total*100))}%`);c.enqueue(value);}});
  const buf=await new Response(prog.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const dv=new DataView(buf);const mlen=dv.getUint32(4,true);META=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,mlen)));let hdr=8+mlen;while(hdr%4)hdr++;
  const S=n=>{const [o,l]=META.sections[n];return new Uint8Array(buf,hdr+o,l);};
  const cp=(u,T)=>new T(u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength));
  [X0,Z0,X1,Z1]=META.world;[GS,N1]=META.grid;[CH,CNX,CNZ]=META.chunk;[CNXg,CNZg,CG]=META.coarse;
  WORLD={x0:X0,z0:Z0,x1:X1,z1:Z1};
  CIDX=cp(S('cidx'),Int32Array);
  const nd=META.ndetail,per=N1*N1;const d=S('dem');DEMC=new Int16Array(nd*per);const half=nd*per;
  for(let c=0;c<nd;c++){const base=c*per;for(let j=0;j<N1;j++)for(let i=0;i<N1;i++){const k=base+j*N1+i;const r=(d[k]|(d[half+k]<<8))<<16>>16;let p=0;
    if(j>0&&i>0)p=DEMC[k-1]+DEMC[k-N1]-DEMC[k-N1-1];else if(j===0&&i>0)p=DEMC[k-1];else if(i===0&&j>0)p=DEMC[k-N1];DEMC[k]=p+r;}}
  LCC8=S('lc');
  {const c=S('coarse');const n=CNXg*CNZg;COARSE=new Int16Array(n);for(let j=0;j<CNZg;j++)for(let i=0;i<CNXg;i++){const k=j*CNXg+i;const r=(c[k]|(c[n+k]<<8))<<16>>16;let p=0;if(j>0&&i>0)p=COARSE[k-1]+COARSE[k-CNXg]-COARSE[k-CNXg-1];else if(j===0&&i>0)p=COARSE[k-1];else if(i===0&&j>0)p=COARSE[k-CNXg];COARSE[k]=p+r;}}
  LODC=S('lodc');LODH=S('lodh');COASTA=cp(S('coast'),Float32Array);BOFFS=cp(S('boffs'),Uint32Array);BLDS=S('blds');
  const [RX,RZ]=META.roadOrigin;
  {const rb=S('roads');const rv=new DataView(rb.buffer,rb.byteOffset,rb.byteLength);let o=0;
    for(let k=0;k<META.nroads;k++){const c=rv.getUint8(o),fl=rv.getUint8(o+1),layer=rv.getInt8(o+2),w=rv.getUint8(o+3)/5,ni=rv.getUint16(o+4,true),np=rv.getUint16(o+6,true);o+=8;
      const pts=new Float32Array(np*2);for(let i=0;i<np;i++){pts[i*2]=rv.getInt16(o,true)/2+RX;pts[i*2+1]=rv.getInt16(o+2,true)/2+RZ;o+=4;}ROADS.push({c,fl,layer,w,name:META.names[ni]||'',pts});}}
  {const pb=S('plats');const pv=new DataView(pb.buffer,pb.byteOffset,pb.byteLength);let q=0;for(let k=0;k<META.nplats;k++){const n=pv.getUint16(q,true);q+=2;const a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=pv.getInt16(q,true)/2+RX;a[i*2+1]=pv.getInt16(q+2,true)/2+RZ;q+=4;}PLATS.push(a);}}
  {const tb=S('tracks');const tv=new DataView(tb.buffer,tb.byteOffset,tb.byteLength);let q=0;for(let k=0;k<META.ntracks;k++){const fl=tv.getUint8(q),n=tv.getUint16(q+1,true);q+=3;const a=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*2]=tv.getInt16(q,true)/2+RX;a[i*2+1]=tv.getInt16(q+2,true)/2+RZ;q+=4;}TRACKS.push({fl,pts:a});}}
}
const SEA=0;
function chunkIndex(x,z){const ci=Math.floor((x-X0)/CH),cj=Math.floor((z-Z0)/CH);if(ci<0||cj<0||ci>=CNX||cj>=CNZ)return -1;return CIDX[cj*CNX+ci];}
function coarseH(x,z){if(REG.started&&(x<X0||x>X1||z<Z0||z>Z1))return regionH(x,z);let fx=(x-X0)/CG,fz=(z-Z0)/CG;fx=clamp(fx,0,CNXg-1.001);fz=clamp(fz,0,CNZg-1.001);const i=fx|0,j=fz|0,ax=fx-i,az=fz-j,k=j*CNXg+i;
  return ((COARSE[k]*(1-ax)+COARSE[k+1]*ax)*(1-az)+(COARSE[k+CNXg]*(1-ax)+COARSE[k+CNXg+1]*ax)*az)*0.2;}
function cornerH(b,k){const h=DEMC[b+k]*0.2;return LCC8[b+k]===1&&h>0?h-2.2:h;}
function demH(x,z){
  const ci=Math.floor((x-X0)/CH),cj=Math.floor((z-Z0)/CH);if(ci<0||cj<0||ci>=CNX||cj>=CNZ)return coarseH(x,z);const c=CIDX[cj*CNX+ci];if(c<0)return coarseH(x,z);
  const fx=clamp((x-(X0+ci*CH))/GS,0,N1-1.001),fz=clamp((z-(Z0+cj*CH))/GS,0,N1-1.001);const i=fx|0,j=fz|0,ax=fx-i,az=fz-j,b=c*N1*N1,k=j*N1+i;
  return (cornerH(b,k)*(1-ax)+cornerH(b,k+1)*ax)*(1-az)+(cornerH(b,k+N1)*(1-ax)+cornerH(b,k+N1+1)*ax)*az;}
function cellK(x,z){const ci=Math.floor((x-X0)/CH),cj=Math.floor((z-Z0)/CH);if(ci<0||cj<0||ci>=CNX||cj>=CNZ)return -1;const c=CIDX[cj*CNX+ci];if(c<0)return -1;
  const i=clamp(Math.round((x-(X0+ci*CH))/GS),0,N1-1),j=clamp(Math.round((z-(Z0+cj*CH))/GS),0,N1-1);return c*N1*N1+j*N1+i;}
function rawH(x,z){const k=cellK(x,z);return k<0?coarseH(x,z):DEMC[k]*0.2;}
function lcAt(x,z){const k=cellK(x,z);return k<0?(coarseH(x,z)<0?1:0):LCC8[k];}
function coastZ(x){const f=clamp((x-X0)/10,0,COASTA.length-1.001);const i=f|0;return lerp(COASTA[i],COASTA[i+1],f-i);}
const isDetail=(x,z)=>chunkIndex(x,z)>=0;

/* ================= lines & trains ================= */
const LINES={
  jr:{name:'JR東海道線',short:'東海道線',color:'#f68b1e',plat:300,car:{len:20,n:10,body:'#e6e9ec',stripes:[['#f68b1e',0.95,0.38],['#1d8a4a',1.33,0.16]],w:2.95,h:3.0,cab:{face:'#23272c'}},vmax:33},
  odn:{name:'小田急江ノ島線',short:'小田急線',color:'#1a5fb4',plat:200,car:{len:20,n:6,body:'#e6e9ec',stripes:[['#1a5fb4',1.0,0.42]],w:2.9,h:3.0,cab:{face:'#eef0f2',mask:'#2a2e33'}},vmax:28},
  ods:{name:'小田急江ノ島線',short:'小田急線',color:'#1a5fb4',plat:200,car:{len:20,n:6,body:'#e6e9ec',stripes:[['#1a5fb4',1.0,0.42]],w:2.9,h:3.0,cab:{face:'#eef0f2',mask:'#2a2e33'}},vmax:20},
  sot:{name:'相鉄本線',short:'相鉄線',color:'#1d3c8f',plat:200,car:{len:20,n:10,body:'#17295e',stripes:[['#e8742f',1.0,0.12],['#3d64b8',1.25,0.08]],w:2.95,h:3.0,cab:{face:'#13214a',mask:'#0b1022'}},vmax:28},
  izm:{name:'相鉄いずみ野線',short:'相鉄線',color:'#1d3c8f',plat:200,car:{len:20,n:10,body:'#17295e',stripes:[['#e8742f',1.0,0.12],['#3d64b8',1.25,0.08]],w:2.95,h:3.0,cab:{face:'#13214a',mask:'#0b1022'}},vmax:28},
  blu:{name:'横浜市営地下鉄ブルーライン',short:'ブルーライン',color:'#0072bc',plat:120,car:{len:18,n:6,body:'#dfe3e8',stripes:[['#0072bc',0.95,0.45]],w:2.76,h:3.0,cab:{face:'#cfd4d9',mask:'#2a2e33'}},vmax:22},
  eno:{name:'江ノ島電鉄線',short:'江ノ電',color:'#2f8f4e',plat:56,car:{len:12.5,n:4,two:['#2f8f4e','#f2e6c4'],w:2.5,h:2.9,roof:'#6f7780',cab:{kind:'round',face:'#2f8f4e'}},vmax:11,single:true},
  mono:{name:'湘南モノレール',short:'湘南モノレール',color:'#d6392f',plat:45,car:{len:15,n:3,body:'#f4f4f2',stripes:[['#d6392f',0.6,0.4]],w:2.6,h:3.1,cab:{kind:'round',face:'#f4f4f2'}},vmax:16,mono:true,single:true},
};
const ROMANCE={len:20,n:7,body:'#c2463d',stripes:[['#e9e2d6',1.0,0.18],['#3a3a3a',0.2,0.15]],w:2.9,h:3.1,roof:'#c2463d',cab:{kind:'nose',face:'#c2463d'}};
function initLines(){
  for(const k in LINES){const l=LINES[k];const D=extendLineData(k,META.lines[k]);l.key=k;l.path=new Path(D.pts);l.path.flags=D.flags;l.path.offs=D.offs;l.cgap=l.mono?0.6:0.8;l.halfT=(l.car.n*l.car.len+(l.car.n-1)*l.cgap)/2;
    l.st=META.stations[k].map(s=>{const a=[s[0],s[1]];a.x=s[2];a.z=s[3];return a;});
    if(k==='eno'){for(const [n,e,x,z] of [['稲村ヶ崎','Inamuragasaki',3132.8,3831.5],['極楽寺','Gokurakuji',3747.8,3293.6],['長谷','Hase',4401.1,3062.8]]){if(l.st.some(q=>q[0]===n))continue;const q=l.path.near(x,z);if(q.d<40&&q.s<l.path.L-40){const a=[n,e];a.x=x;a.z=z;l.st.push(a);}}}
    for(const st of l.st){st.s=ST_S[k+'|'+st[0]]??l.path.near(st.x,st.z).s;}
    applyLaneAdj(l);
    l.stByName=new Map(l.st.map(s=>[s[0],s]));}
}

/* ================= height model with rail beds ================= */
const FIDX=new SegIndex(64);
function heightAt(x,z){
  let h=demH(x,z);
  const m=FIDX.nearest(x,z);
  if(m){for(const v of m.values()){const f=v.data;const d=Math.sqrt(v.d2);if(d>f.half+f.blend)continue;if(f.path.flagAt(v.s)!==0)continue;const w=1-smooth(f.half,f.half+f.blend,d);h=lerp(h,f.path.py(v.s)-f.sink,w);}}
  return h;
}
function waterAt(x,z){const k=cellK(x,z);if(k>=0){if(LCC8[k]===1)return DEMC[k]*0.2>0?DEMC[k]*0.2:SEA;return DEMC[k]*0.2<SEA?SEA:null;}return coarseH(x,z)<SEA?SEA:null;}
const BIDX=new SegIndex(40);
function deckAt(x,z){
  const m=BIDX.nearest(x,z);if(m){let best=null;for(const v of m.values()){const r=v.data;if(Math.sqrt(v.d2)<r.w/2+0.3){const y=r.path.py(v.s);if(best===null||y>best)best=y;}}if(best!==null)return best;}
  const f=FIDX.nearest(x,z);if(f){for(const v of f.values()){const d=v.data;if(Math.sqrt(v.d2)>d.half)continue;if(d.path.flagAt(v.s)===1)return d.path.py(v.s)+0.2;}}
  return null;
}
function groundAt(x,z){let h=heightAt(x,z);const d=deckAt(x,z);if(d!==null&&d>h)h=d;return h;}
/* rail profile: smoothed terrain; bridges stay up, tunnels go under (subways run ~10 m deep) */
function railProfile(l){
  const p=l.path,F=p.flags,n=F.length,step=10;const raw=new Float32Array(n);
  for(let i=0;i<n;i++){const q=p.at(i*step);raw[i]=Math.max(demH(q.x,q.z),0.6);}
  const sm=new Float32Array(n);for(let i=0;i<n;i++){let a=0,c=0;for(let k=-5;k<=5;k++){const j=clamp(i+k,0,n-1);if(F[j]===0||l.mono){a+=raw[j];c++;}}sm[i]=c?a/c:raw[i];}
  const big=new Float32Array(n);for(let i=0;i<n;i++){let a=0,c=0;for(let k=-15;k<=15;k++){a+=raw[clamp(i+k,0,n-1)];c++;}big[i]=a/c;}
  const out=new Float32Array(n);for(let i=0;i<n;i++)out[i]=l.mono?sm[i]+10.5:sm[i];
  for(let i=0;i<n;i++){if(F[i]===0)continue;let j=i;while(j<n&&F[j]===F[i])j++;const a=out[Math.max(0,i-1)],b=out[Math.min(n-1,j)];const runL=(j-i)*step;const st=i===0,en=j>=n;
    for(let k=i;k<j;k++){let y=lerp(st?(F[i]===2?big[k]-11:a):a,en?(F[i]===2?big[k]-11:b):b,(k-i+1)/(j-i+1));
      if(F[i]===1&&!l.mono)y=Math.max(y,sm[k]+(runL>=100?6.5:1.2));
      if(F[i]===2&&!l.mono){if(runL>=150)y=Math.min(y,big[k]-11);}
      out[k]=y;}i=j-1;}
  applyProfAdj(l,out,step);
  const o2=new Float32Array(n);for(let i=0;i<n;i++){let a=0,c=0;for(let k=-4;k<=4;k++){a+=out[clamp(i+k,0,n-1)];c++;}o2[i]=a/c;}
  p.prof=o2;p.pstep=step;
}
/* ================= three setup ================= */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!isTouch,powerPreference:'high-performance',logarithmicDepthBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,QHIGH?(isTouch?1.5:1.75):1.2));
renderer.setSize(innerWidth,innerHeight);renderer.autoClear=false;
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();const l=document.getElementById('loading');if(l){l.hidden=false;l.querySelector('.msg').textContent='画面の描画が止まりました（端末のメモリ不足）。ページを再読み込みしてください';}});
renderer.shadowMap.enabled=!LITE&&QHIGH;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene(),farScene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,0.3,9000);
const farCam=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,60,400000);
scene.fog=new THREE.Fog(0xcfe4f2,700,7000);farScene.fog=new THREE.Fog(0xcfe4f2,4000,120000);
const hemi=new THREE.HemisphereLight(0xcfe8ff,0x9a958a,1.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff4e0,2.6);sun.castShadow=true;
sun.shadow.mapSize.set(isTouch?1024:4096,isTouch?1024:4096);
const SC=sun.shadow.camera;SC.left=SC.bottom=isTouch?-60:-130;SC.right=SC.top=isTouch?60:130;SC.near=1;SC.far=700;sun.shadow.bias=-0.0005;sun.shadow.normalBias=0.08;
scene.add(sun);scene.add(sun.target);
const farHemi=new THREE.HemisphereLight(0xcfe8ff,0x8a9a6a,1.2);farScene.add(farHemi);const farSun=new THREE.DirectionalLight(0xfff4e0,2.0);farScene.add(farSun);

const MC={};
function M(c,o){const k=c+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new THREE.MeshLambertMaterial({color:c,...(o||{})}));}
const BOX=new THREE.BoxGeometry(1,1,1).translate(0,0.5,0);
const CYL=new THREE.CylinderGeometry(0.5,0.5,1,16).translate(0,0.5,0);
const PYR=new THREE.ConeGeometry(0.7071,1,4,1).rotateY(Math.PI/4).translate(0,0.5,0);
const SPH=new THREE.SphereGeometry(0.5,20,14);
function mergeGeos(list){let tot=0;const ps=[],ns=[];for(let g of list){g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();ps.push(g.attributes.position.array);ns.push(g.attributes.normal.array);tot+=g.attributes.position.array.length;}
  const P=new Float32Array(tot),N=new Float32Array(tot);let o=0;for(let i=0;i<ps.length;i++){P.set(ps[i],o);N.set(ns[i],o);o+=ps[i].length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g;}
const BATCH=new Map();
function bmesh(geo,mat,x,y,z,sx,sy,sz,ang,cast){const o=new THREE.Object3D();o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=-ang;const k=mat.uuid+(cast?'c':'n');let b=BATCH.get(k);if(!b)BATCH.set(k,b={mat,cast,items:[]});b.items.push({o,geo});return o;}
function flushBatches(){for(const b of BATCH.values()){const gs=b.items.map(({o,geo})=>{o.updateMatrix();return geo.clone().applyMatrix4(o.matrix);});const m=new THREE.Mesh(mergeGeos(gs),b.mat);m.castShadow=b.cast;m.receiveShadow=true;scene.add(m);}BATCH.clear();}

/* ================= colliders: oriented boxes and real building polygons ================= */
const COLL=new Map();const CELL=20;
function regColl(b,x0,x1,z0,z1){const keys=[];for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=i*65536+j;let a=COLL.get(k);if(!a)COLL.set(k,a=[]);a.push(b);keys.push(k);}b.keys=keys;return b;}
function addOBB(cx,cz,hw,hd,ang,y0,y1,tag=0){const c=Math.cos(ang),s=Math.sin(ang);const b={t:0,cx,cz,hw,hd,c,s,y0,y1,tag};const r=Math.hypot(hw,hd);return regColl(b,cx-r,cx+r,cz-r,cz+r);}
function addPoly(pts,y0,y1){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<pts.length;i+=2){x0=Math.min(x0,pts[i]);x1=Math.max(x1,pts[i]);z0=Math.min(z0,pts[i+1]);z1=Math.max(z1,pts[i+1]);}
  return regColl({t:1,pts,y0,y1,tag:1,x0,x1,z0,z1},x0,x1,z0,z1);}
function removeColl(list){for(const b of list)for(const k of b.keys){const a=COLL.get(k);if(a){const i=a.indexOf(b);if(i>=0)a.splice(i,1);}}}
const collNear=(x,z)=>COLL.get(Math.floor(x/CELL)*65536+Math.floor(z/CELL))||[];
function inPolyF(x,z,p){let c=false;const n=p.length/2;for(let i=0,j=n-1;i<n;j=i++){const ax=p[i*2],az=p[i*2+1],bx=p[j*2],bz=p[j*2+1];if(((az>z)!==(bz>z))&&(x<(bx-ax)*(z-az)/(bz-az)+ax))c=!c;}return c;}
function insideColl(b,x,z,m=0.05){if(b.t===0){const dx=x-b.cx,dz=z-b.cz;const lx=dx*b.c+dz*b.s,lz=-dx*b.s+dz*b.c;return Math.abs(lx)<b.hw+m&&Math.abs(lz)<b.hd+m;}if(x<b.x0-m||x>b.x1+m||z<b.z0-m||z>b.z1+m)return false;return inPolyF(x,z,b.pts);}
function mesh(geo,mat,x,y,z,sx=1,sy=1,sz=1,ang=0,cast=true,parent=scene){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=-ang;m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;}
function box(w,h,d,c,x,y,z,o={}){const r=bmesh(BOX,o.mat||M(c),x,y,z,w,h,d,o.ang||0,o.cast!==false);if(o.col!==false)addOBB(x,z,w/2,d/2,o.ang||0,y,y+h);return r;}
function cyl(r,h,c,x,y,z,o={}){const m=bmesh(o.geo||CYL,o.mat||M(c),x,y,z,r*2,h,r*2,0,o.cast!==false);if(o.col)addOBB(x,z,r*0.8,r*0.8,0,y,y+h);return m;}
function roof(w,h,d,c,x,y,z,ang=0){return bmesh(PYR,M(c),x,y,z,w,h,d,ang,true);}
const gy=(x,z)=>heightAt(x,z);
function stairsDown(x,z,ang,top,g0,w){const n=Math.ceil((top-g0)/0.28);const c=Math.cos(ang),s=Math.sin(ang);for(let i=0;i<n;i++){const d=(i+0.5)*0.42+0.2;const h=top-(i+1)*0.28;if(h<g0-0.2)break;box(0.44,Math.max(0.2,h-g0+0.6),w,'#c9c3b6',x+c*d,g0-0.6,z+s*d,{ang,cast:false});}}

/* ================= labels ================= */
const LABELS=[];
function makeLabel(text,sub,kind,color){
  const cv=document.createElement('canvas');const ctx=cv.getContext('2d');const F=`"M PLUS Rounded 1c","Hiragino Maru Gothic ProN",sans-serif`;
  ctx.font=`800 52px ${F}`;const tw=ctx.measureText(text).width;ctx.font=`500 22px ${F}`;const sw=sub?ctx.measureText(sub).width:0;
  const W=Math.ceil(Math.max(tw,sw)+64),H=sub?118:84;cv.width=W;cv.height=H+(kind==='lm'?22:0);
  const r=kind==='st'?10:H/2;
  ctx.fillStyle=kind==='st'?'#ffffff':'#10283a';ctx.strokeStyle=kind==='st'?'#10283a':'#ffffff';ctx.lineWidth=5;
  ctx.beginPath();ctx.roundRect(4,4,W-8,H-8,r);ctx.fill();ctx.stroke();
  if(kind==='st'){ctx.fillStyle=color;ctx.fillRect(10,H-24,W-20,10);}
  if(kind==='lm'){ctx.fillStyle='#10283a';ctx.beginPath();ctx.moveTo(W/2-14,H-6);ctx.lineTo(W/2+14,H-6);ctx.lineTo(W/2,H+18);ctx.fill();}
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=kind==='st'?'#10283a':'#ffffff';ctx.font=`800 52px ${F}`;ctx.fillText(text,W/2,sub?(kind==='st'?42:44):H/2+2);
  if(sub){ctx.font=`500 22px ${F}`;ctx.fillStyle=kind==='st'?'#4b6475':'#ffd79a';ctx.fillText(sub,W/2,kind==='st'?78:86);}
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,fog:false,transparent:true}));
  sp.userData.ar=cv.width/cv.height;sp.center.set(0.5,kind==='lm'?0:0.5);sp.renderOrder=5;return sp;
}
function addLabel(text,sub,x,y,z,kind='lm',color='#ff9a3c',maxD=1500,size=1){if(LABELS.some(l=>l.text===text&&Math.hypot(l.sp.position.x-x,l.sp.position.z-z)<120))return null;const sp=makeLabel(text,sub,kind,color);sp.position.set(x,y,z);scene.add(sp);LABELS.push({sp,maxD,size,text});return sp;}
const LM=[];
function landmark(name,en,x,z,r,opt={}){LM.push({name,en,x,z,r,...opt});}

/* ================= textures / materials ================= */
function windowTex(cols,rows,lit,glass='#2f4a63'){
  const S=256,a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=S;a.height=b.height=S;
  const x=a.getContext('2d'),y=b.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,S,S);y.fillStyle='#000';y.fillRect(0,0,S,S);
  const cw=S/cols,ch=S/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const px=i*cw+cw*.16,py=j*ch+ch*.24,w=cw*.68,h=ch*.5;
    x.fillStyle=glass;x.fillRect(px,py,w,h);x.fillStyle='rgba(255,255,255,.22)';x.fillRect(px,py,w*.35,h);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i*cw,j*ch+ch*.9,cw,ch*.1);
    if(rand()<lit){y.fillStyle=pick(['#ffd889','#ffe7b0','#fff2d6','#ffc76a']);y.fillRect(px,py,w,h);}}
  const m=new THREE.CanvasTexture(a),e=new THREE.CanvasTexture(b);m.colorSpace=e.colorSpace=THREE.SRGBColorSpace;
  m.wrapS=m.wrapT=e.wrapS=e.wrapT=THREE.RepeatWrapping;m.anisotropy=e.anisotropy=4;return{m,e};
}
const WINMATS=[];
/* walls carry their own metre-based UVs (u = distance along the outline, v = height) */
function wallMat(lit,cols,rows){const t=windowTex(cols,rows,lit);const m=new THREE.MeshLambertMaterial({color:0xffffff,map:t.m,emissiveMap:t.e,emissive:0xffffff,emissiveIntensity:0,vertexColors:true});WINMATS.push(m);return m;}
/* boxes for hand-built landmarks: UVs from world-scaled position */
function boxWallMat(cellW,cellH,lit,cols=8,rows=8){const t=windowTex(cols,rows,lit);
  const m=new THREE.MeshLambertMaterial({color:0xffffff,map:t.m,emissiveMap:t.e,emissive:0xffffff,emissiveIntensity:0});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    {vec3 sc=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
    vec2 wu=abs(normal.x)>0.5?vec2(position.z*sc.z,position.y*sc.y):vec2(position.x*sc.x,position.y*sc.y);
    wu/=vec2(${(cellW*cols).toFixed(2)},${(cellH*rows).toFixed(2)});vMapUv=wu;
    #ifdef USE_EMISSIVEMAP
    vEmissiveMapUv=wu;
    #endif
    }`);};m.customProgramCacheKey=()=>'bw'+cellW;WINMATS.push(m);return m;}
const MAT={};
const CELLH={w:2.7,h:2.9,cols:6,rows:6},CELLO={w:3.4,h:3.2,cols:8,rows:8};
function initMats(){
  MAT.top=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});
  MAT.wallH=wallMat(0.5,CELLH.cols,CELLH.rows);MAT.wallO=wallMat(0.5,CELLO.cols,CELLO.rows);
  MAT.green=new THREE.MeshLambertMaterial({color:0xeef4f2,transparent:true,opacity:0.8,side:THREE.DoubleSide});
  MAT.crown=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});GFX.leafy(MAT.crown,'F',false);MAT.crownV=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});GFX.leafy(MAT.crownV,'V',true);MAT.crownC=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true});GFX.leafy(MAT.crownC,'C',false);MAT.trunk=M('#6b4f36');
  MAT.road=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});MAT.road.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+GFX.GROUND_FN);detailPatch(sh,0.045,0.33,0.85);};MAT.road.customProgramCacheKey=()=>'roadDet';
  MAT.water=new THREE.MeshStandardMaterial({color:'#4b97c4',roughness:0.25,metalness:0.05,transparent:true,opacity:0.88,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});MAT.water.onBeforeCompile=sh=>GFX.water(sh,{calm:1});MAT.water.customProgramCacheKey=()=>'riverW';
  MAT.mid=boxWallMat(3.4,3.0,0.55);
}
const winTrainMat=new THREE.MeshLambertMaterial({color:'#2a3a48',emissive:'#ffe2a0',emissiveIntensity:0});

/* ================= city boundary & areas ================= */
const CITY=LL([[35.3170,139.4350],[35.3400,139.4380],[35.3500,139.4280],[35.3600,139.4150],[35.3720,139.3930],[35.3850,139.3850],[35.4000,139.3880],[35.4080,139.4050],[35.4100,139.4300],[35.4200,139.4500],[35.4310,139.4680],[35.4200,139.4790],[35.4000,139.4880],[35.3800,139.4945],[35.3600,139.4960],[35.3560,139.5050],[35.3540,139.5200],[35.3450,139.5230],[35.3350,139.5150],[35.3250,139.5050],[35.3150,139.4960],[35.3080,139.4900],[35.3050,139.4895],[35.2950,139.4900],[35.2950,139.4700],[35.3080,139.4650],[35.3150,139.4500]]);
function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(((a[1]>z)!==(b[1]>z))&&(x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]))c=!c;}return c;}
const AREAS=[['藤沢','Fujisawa',35.3430,139.4890],['鵠沼','Kugenuma',35.3220,139.4780],['片瀬','Katase',35.3120,139.4870],['辻堂','Tsujidō',35.3300,139.4500],['村岡','Muraoka',35.3430,139.5050],['明治','Meiji',35.3390,139.4620],['善行','Zengyō',35.3620,139.4790],['湘南大庭','Shōnan-Ōba',35.3570,139.4480],['湘南台','Shōnandai',35.3950,139.4690],['六会','Mutsuai',35.3780,139.4680],['長後','Chōgo',35.4120,139.4660],['遠藤','Endō',35.3880,139.4300],['御所見','Goshomi',35.3850,139.4000]].map(a=>{const p=L(a[2],a[3]);return{name:a[0],en:a[1],x:p[0],z:p[1]};});
function nearestArea(x,z){let b=1e18,a=AREAS[0];for(const r of AREAS){const d=(x-r.x)**2+(z-r.z)**2;if(d<b){b=d;a=r;}}return a;}
function areaAt(x,z){
  const h=rawH(x,z);
  if(z>coastZ(x)+20){if(h>0.1&&z<coastZ(x)+1400)return{city:'藤沢市',name:'江の島',en:'Enoshima'};return{city:'',name:'相模湾',en:'Sagami Bay'};}
  if(!inPoly(x,z,CITY)){
    if(x>0&&z>-1800)return{city:'鎌倉市',name:x<1600&&z>2800?'腰越':'鎌倉市',en:'Kamakura'};
    if(x>0)return{city:'横浜市',name:'横浜市',en:'Yokohama'};
    if(z<-9000)return{city:'大和市',name:'大和市',en:'Yamato'};
    if(z>-1500)return{city:'茅ヶ崎市',name:'茅ヶ崎市',en:'Chigasaki'};
    if(z>-5500)return{city:'寒川町',name:'寒川町',en:'Samukawa'};
    return{city:'綾瀬市',name:'綾瀬市',en:'Ayase'};
  }
  const a=nearestArea(x,z);return{city:'藤沢市',name:a.name,en:a.en};
}

/* ================= landmarks: positions from OSM names; only a few hand-made models ================= */
const NIGHT={};
function torii(x,z,ang,c,s=1,yb){const y=yb??gy(x,z);const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=-ang;scene.add(g);
  const add=(geo,w,h,d,px,py,pz)=>{const m=new THREE.Mesh(geo,M(c));m.scale.set(w*s,h*s,d*s);m.position.set(px*s,py*s,pz*s);m.castShadow=true;g.add(m);};
  add(CYL,0.5,5,0.5,-1.8,0,0);add(CYL,0.5,5,0.5,1.8,0,0);add(BOX,5.6,0.5,0.6,0,4.6,0);add(BOX,4.4,0.35,0.4,0,3.8,0);add(BOX,6.4,0.35,0.8,0,5.1,0);
  const c0=Math.cos(ang),s0=Math.sin(ang);for(const sd of [-1,1])addOBB(x+c0*1.8*s*sd,z+s0*1.8*s*sd,0.3*s,0.3*s,0,y,y+5*s);return g;}
function boat(x,z,kind,yb,dyn=true){const y0=yb??SEA;const rot=rand()*0.4-0.2+(kind==='fish'?rand()*3:Math.PI/2);
  if(!dyn){bmesh(BOX,M('#ffffff'),x,y0-0.4,z,2.8,1.2,kind==='fish'?11:9,rot,true);
    if(kind==='yacht')bmesh(CYL,M('#dfe3e6'),x,y0+0.8,z,0.22,13,0.22,0,true);else bmesh(BOX,M('#3d6fa8'),x,y0+0.8,z,2.2,2,3,rot,true);return null;}
  const g=new THREE.Group();g.position.set(x,y0,z);g.rotation.y=rot;scene.add(g);
  const hull=new THREE.Mesh(BOX,M('#ffffff'));hull.scale.set(2.8,1.2,kind==='fish'?11:9);hull.position.y=-0.4;hull.castShadow=true;g.add(hull);
  if(kind==='yacht'){const m=new THREE.Mesh(CYL,M('#dfe3e6'));m.scale.set(0.22,13,0.22);m.position.y=0.8;g.add(m);}
  else{const c=new THREE.Mesh(BOX,M('#3d6fa8'));c.scale.set(2.2,2,3);c.position.set(0,0.8,-1.5);g.add(c);}
  const ph=rand()*6;DYN.push(t=>{g.rotation.z=Math.sin(t*1.1+ph)*0.04;g.position.y=y0+Math.sin(t*0.9+ph)*0.12;});return g;}
const PALMS=[];
function LMP(key,lat,lon){const p=META.landmarks[key];return p?p:L(lat,lon);}
function buildLandmarks(){
  /* Enoshima Sea Candle (≈60 m tower on the ≈60 m summit) */
  {const [sx,sz]=LMP('seacandle',35.2998,139.4797);const sy=gy(sx,sz);EXCL.push([sx,sz,16]);
    cyl(11,4,'#e8e2d2',sx,sy-0.5,sz,{col:true});
    cyl(2.2,50,'#f4f4f2',sx,sy,sz,{geo:new THREE.CylinderGeometry(0.5,0.85,1,16).translate(0,0.5,0),col:true});
    const legG=new THREE.CylinderGeometry(0.22,0.35,44,6).translate(0,22,0);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const leg=bmesh(legG,M('#e3e6e8'),sx+Math.cos(a)*6,sy,sz+Math.sin(a)*6,1,1,1,0,true);leg.rotation.z=Math.cos(a)*0.09;leg.rotation.x=-Math.sin(a)*0.09;}
    for(let k=0;k<7;k++)cyl(6.2-k*0.35,0.4,'#d7dbde',sx,sy+5+k*5.5,sz);
    const dmat=new THREE.MeshLambertMaterial({color:'#9fd8ec',emissive:'#ffd98a',emissiveIntensity:0});WINMATS.push(dmat);cyl(8,4.5,'#9fd8ec',sx,sy+40,sz,{mat:dmat});
    cyl(9,0.8,'#ffffff',sx,sy+44.5,sz);
    const lampMat=new THREE.MeshLambertMaterial({color:'#fff6d8',emissive:'#ffe28a',emissiveIntensity:0.2});cyl(2.8,4.5,'#fff',sx,sy+45.3,sz,{mat:lampMat});
    cyl(3.3,0.6,'#ffffff',sx,sy+49.8,sz);bmesh(new THREE.ConeGeometry(0.6,9,8).translate(0,4.5,0),M('#e9ecee'),sx,sy+50.4,sz,1,1,1,0,true);
    const beam=new THREE.Group();beam.position.set(sx,sy+47.5,sz);scene.add(beam);
    const bm=new THREE.MeshBasicMaterial({color:'#fff2c0',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
    for(const s of [1,-1]){const c=new THREE.Mesh(new THREE.ConeGeometry(60,2400,24,1,true).translate(0,-1200,0).rotateZ(s*Math.PI/2),bm);beam.add(c);}
    DYN.push((t,dt)=>{beam.rotation.y+=dt*0.5;});NIGHT.beam=bm;NIGHT.lamp=lampMat;
    landmark('江の島シーキャンドル','Enoshima Sea Candle',sx,sz,40,{y:sy+62,travel:true});}
  {const [x,z]=LMP('torii',35.3020,139.4822);torii(x,z,0.6,'#5d9483',1.2);landmark('江の島 青銅の鳥居','Seidō Torii',x,z,12,{noLabel:true});}
  {const [x,z]=LMP('ryuren',35.2979,139.4776);const y=gy(x,z);cyl(0.15,3.2,'#8a6a3a',x-1.4,y,z);cyl(0.15,3.2,'#8a6a3a',x+1.4,y,z);box(3.4,0.3,0.4,'#8a6a3a',x,y+3.2,z,{col:false});
    bmesh(new THREE.CylinderGeometry(0.4,0.6,1.0,14),M('#d9b44a'),x,y+2.6,z,1,1,1,0,true);landmark('龍恋の鐘','Ryuren Bell',x,z,14,{y:y+7});}
  const lm=(key,lat,lon,name,en,r,opt={})=>{const [x,z]=LMP(key,lat,lon);landmark(name,en,x,z,r,{y:(opt.dy??14)+gy(x,z),...opt});return [x,z];};
  lm('hetsu',35.3008,139.4810,'江島神社 辺津宮','Hetsunomiya',20);lm('nakatsu',35.3003,139.4800,'中津宮','Nakatsunomiya',16);lm('okutsu',35.2985,139.4768,'奥津宮','Okutsunomiya',18);
  lm('zuishin',35.3013,139.4817,'瑞心門','Zuishin-mon',14,{noLabel:true});
  lm('iwaya',35.2978,139.4745,'江の島岩屋','Iwaya Caves',40,{travel:true});lm('chigo',35.2971,139.4752,'稚児ヶ淵','Chigogafuchi',60,{travel:true,dy:8});
  {const [hx,hz]=lm('harbor',35.2995,139.4855,'江の島ヨットハーバー','Enoshima Yacht Harbor',140,{travel:true,dy:22});
    let n=0;for(let k=0;k<4000&&n<60;k++){const x=hx+rr(-260,260),z=hz+rr(-200,220);if(rawH(x,z)<-0.8&&rawH(x,z)>-5&&lcAt(x,z)===1){let ok=true;for(let a=0;a<6;a++){if(rawH(x+Math.cos(a)*8,z+Math.sin(a)*8)>0){ok=false;break;}}if(ok){boat(x,z,'yacht',SEA,false);n++;}}}}
  lm('katase_st',35.3091,139.4829,'片瀬江ノ島駅（竜宮城）','Katase-Enoshima Sta.',30,{travel:true,dy:24});
  lm('aquarium',35.3088,139.4790,'新江ノ島水族館','Enoshima Aquarium',70,{travel:true,dy:24});
  lm('ryukoji',35.3095,139.4905,'龍口寺','Ryūkō-ji',40,{travel:true,dy:24});
  lm('koshigoeport',35.3045,139.4935,'腰越漁港','Koshigoe Port',60,{dy:10});
  lm('cityhall',35.3420,139.4905,'藤沢市役所','Fujisawa City Hall',50,{dy:56});
  lm('yugyoji',35.3462,139.4936,'遊行寺（清浄光寺）','Yugyō-ji',60,{travel:true,dy:34});
  lm('shirahata',35.3515,139.4786,'白旗神社','Shirahata Shrine',30,{dy:14});
  lm('terrace',35.3393,139.4476,'テラスモール湘南','Terrace Mall Shōnan',140,{travel:true,dy:40});
  lm('tsujidopark',35.3218,139.4545,'辻堂海浜公園','Tsujidō Seaside Park',200,{travel:true,dy:20});
  lm('sst',35.3405,139.4620,'Fujisawa SST','Sustainable Smart Town',240,{travel:true,dy:20});
  lm('shonandai_bc',35.3955,139.4685,'湘南台文化センター','Shōnandai Culture Center',50,{travel:true,dy:40});
  lm('akibadai',35.3887,139.4608,'秋葉台文化体育館','Akibadai Gym',70,{travel:true,dy:24});
  lm('sfc',35.3884,139.4273,'慶應義塾大学 SFC','Keio Univ. SFC',280,{travel:true,dy:40});
  lm('nichidai',35.3790,139.4660,'日本大学 生物資源科学部','Nihon Univ.',200,{dy:30});
  lm('oba',35.3560,139.4520,'大庭城址公園','Ōba Castle Ruins Park',160,{travel:true,dy:24});
  lm('hikiji_park',35.3500,139.4590,'引地川親水公園','Hikiji River Park',100,{dy:16});
  lm('ipark',35.3470,139.5040,'湘南アイパーク','Shōnan iPark',180,{travel:true,dy:60});
  {const [x,z]=lm('ofunakannon',35.3523,139.5285,'大船観音（鎌倉市）','Ōfuna Kannon',50,{dy:36});const y=gy(x,z);EXCL.push([x,z,14]);bmesh(SPH,M('#f6f5f1'),x,y+8,z,22,22,16,0,true);bmesh(SPH,M('#f6f5f1'),x,y+20,z,13,14,13,0,true);bmesh(SPH,M('#ecebe6'),x,y+28,z-1,6,5.5,6,0,true);addOBB(x,z,10,8,0,y,y+26);}
  lm('kamakurakoko',35.3066,139.5004,'鎌倉高校前 踏切','Kamakura-kōkōmae Crossing',40,{dy:12});
  landmark('鵠沼海岸','Kugenuma Beach',-1500,coastZ(-1500)-45,300,{y:8,travel:true});
  landmark('片瀬西浜','Katase Nishihama',-600,coastZ(-600)-40,200,{y:8});
  landmark('片瀬東浜','Katase Higashihama',120,coastZ(120)-30,150,{y:8});
  landmark('辻堂海岸','Tsujidō Beach',-3400,coastZ(-3400)-45,400,{y:8});
  // lifeguard towers on the sand
  for(let x=-4400;x<=1600;x+=380){let z=coastZ(x)-12;for(let k=0;k<20&&lcAt(x,z)!==5;k++)z-=5;if(lcAt(x,z)!==5)continue;const y=gy(x,z);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])cyl(0.08,3.4,'#f4f4f4',x+a,y,z+b);box(2.6,1.6,2.6,'#e0453a',x,y+3.4,z,{col:false});}
  // palms along the coastal road (国道134号), on its sea side
  for(const r of ROADS){if(r.name!=='国道134号'||(r.fl&3))continue;const p=r.path;for(let s=0;s<p.L;s+=26){const q=p.at(s);for(const sd of [1,-1]){const x=q.x-q.tz*sd*(r.w/2+3),z=q.z+q.tx*sd*(r.w/2+3);if(z>q.z&&x<500&&x>-4400&&(lcAt(x,z)===5||lcAt(x,z)===3)){PALMS.push([x,heightAt(x,z),z]);}}}}
}


/* ================= world build ================= */
const DYN=[];
let maskTex=null,maskData=null;
const NEAR_R=LITE?450:QHIGH?(isTouch?650:900):500,FAR_KEEP=NEAR_R+380;
const EXCL=[];
const ZONES=[];   // underground station volumes (terrain ignored inside)
const INDOOR=[];  // rooms where the camera is kept inside
async function build(){
  initMats();initLines();
  setLoad('線路の高さを測っています…');await tick();
  for(const k in LINES){const l=LINES[k];railProfile(l);if(!l.mono)FIDX.add(l.path,(l.single?4:7)+14,{path:l.path,half:l.single?4:7,blend:8,sink:0.35});}
  prepareRoads();
  setLoad('空と遠景をつくっています…');await tick();
  buildSky();buildFarScenery();
  setLoad('地形をつくっています…');await tick();
  buildFarTerrain();buildWater();earlyView();
  await tick();setLoad('線路を敷いています…');
  buildRails();
  await tick();setLoad('名所と駅を建てています…');
  buildLandmarks();buildStations();flushBatches();earlyView();
  await tick();setLoad('遠くの街並みを並べています…');
  buildLOD();
  await tick();setLoad('時刻表を組んでいます…');
  buildTimetable();buildCars();buildLife();
  await tick();setLoad('地図を描いています…');
  bakeMap();
}
const ROADCH=new Map();
const RCOL={1:'#54585e',2:'#5a5e65',3:'#61656b',4:'#686b71',5:'#76797d',6:'#808386',7:'#b9b3a6',8:'#c4bba8'};
const chKey=(x,z)=>Math.floor((z-Z0)/CH)*CNX+Math.floor((x-X0)/CH);
const JUNC=new Map();const jkey=(x,z)=>Math.round(x/1.5)+','+Math.round(z/1.5);
function prepareRoads(){
  for(let ri=0;ri<ROADS.length;ri++){const r=ROADS[ri];if(r.c>6||(r.fl&3))continue;const p=r.pts,n=p.length/2;for(const e of [0,n-1]){const k=jkey(p[e*2],p[e*2+1]);let a=JUNC.get(k);if(!a)JUNC.set(k,a=[]);a.push(ri);}}
  for(let ri=0;ri<ROADS.length;ri++){const r=ROADS[ri];const p=r.pts;const n=p.length/2;
    const arr=[];for(let i=0;i<n;i++)arr.push([p[i*2],p[i*2+1]]);r.path=new Path(arr);
    if(r.fl&1){const a=demH(arr[0][0],arr[0][1]),b=demH(arr[n-1][0],arr[n-1][1]);r.path.prof=new Float32Array([a+0.25,b+0.25]);r.path.pstep=Math.max(r.path.L,0.01);BIDX.add(r.path,r.w,r);}
    const seen=new Set();for(let i=0;i<n;i++){const k=chKey(p[i*2],p[i*2+1]);if(!seen.has(k)){seen.add(k);let a=ROADCH.get(k);if(!a)ROADCH.set(k,a=[]);a.push(ri);}
      if(i<n-1){const k2=chKey((p[i*2]+p[i*2+2])/2,(p[i*2+1]+p[i*2+3])/2);if(!seen.has(k2)){seen.add(k2);let a=ROADCH.get(k2);if(!a)ROADCH.set(k2,a=[]);a.push(ri);}}}}
}
let skyMat,stars,sunGlow;
function buildSky(){
  skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{top:{value:new THREE.Color('#4f9fe6')},hor:{value:new THREE.Color('#d4ebf7')},bot:{value:new THREE.Color('#9cc7e0')},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color('#fff1c9')},glow:{value:1},cl:{value:1},ct:GFX.G.uTime},
    vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:GFX.SKY_FRAG});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(300000,32,16),skyMat);sky.renderOrder=-10;farScene.add(sky);DYN.push(()=>sky.position.copy(camera.position));
  const g=new THREE.BufferGeometry();const p=[];for(let i=0;i<1400;i++){const u=rand()*Math.PI*2,v=rand()*0.9+0.05;const r=280000;p.push(Math.cos(u)*Math.cos(Math.asin(v))*r,v*r,Math.sin(u)*Math.cos(Math.asin(v))*r);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  stars=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,fog:false,transparent:true,opacity:0,depthWrite:false}));farScene.add(stars);
  DYN.push(()=>stars.position.copy(camera.position));
  sunGlow=new THREE.Mesh(new THREE.SphereGeometry(2600,16,10),new THREE.MeshBasicMaterial({color:'#fff3c0',fog:false}));farScene.add(sunGlow);
}
const FARMATS=[];
function farMat(){const m=new THREE.MeshLambertMaterial({color:'#ffffff',vertexColors:true,fog:false});FARMATS.push(m);return m;}
function buildFarScenery(){
  const fp=L(35.3606,138.7274);
  const prof=[];const R=17000,Hh=3776;for(let i=0;i<=48;i++){const t=i/48;const r=R*(1-t);const y=Hh*Math.pow(t,1.6)*0.985;prof.push(new THREE.Vector2(Math.max(r,420),y));}prof.push(new THREE.Vector2(0,Hh-40));
  const fg=new THREE.LatheGeometry(prof,72);const fc=[];const pp=fg.attributes.position;
  for(let i=0;i<pp.count;i++){const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i);const a=Math.atan2(z,x);const lim=Hh*(0.62+0.06*Math.sin(a*9)+0.04*Math.sin(a*23));const c=y>lim?new THREE.Color('#f7fbff'):new THREE.Color('#6f7fa8');fc.push(c.r,c.g,c.b);}
  fg.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));fg.computeVertexNormals();
  const fuji=new THREE.Mesh(fg,farMat());fuji.position.set(fp[0],-20,fp[1]);farScene.add(fuji);
  const R2=[[35.233,139.021,1438,9000],[35.20,139.05,1200,8000],[35.30,139.06,1100,7000],[35.475,139.14,1673,12000],[35.441,139.231,1252,8000],[35.50,139.05,1500,12000],[34.86,138.95,1405,16000],[35.05,139.05,900,12000],[34.73,139.39,758,6500],[35.25,139.62,240,6000],[35.20,139.65,200,6000],[35.10,139.85,350,9000],[35.47,138.90,1700,14000]];
  for(const h of R2){if(h[0]>=KANA.lat0-0.02&&h[0]<=KANA.lat1+0.02&&h[1]>=KANA.lon0-0.02&&h[1]<=KANA.lon1+0.02)continue; // real relief from the GSI tiles there
    const p=L(h[0],h[1]);const g=new THREE.SphereGeometry(1,32,10,0,Math.PI*2,0,Math.PI/2);const c=[];const d=Math.hypot(p[0],p[1]);for(let i=0;i<g.attributes.position.count;i++){const cc=new THREE.Color(d>30000?'#8696b8':'#87a08a');c.push(cc.r,cc.g,cc.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    const m=new THREE.Mesh(g,farMat());m.scale.set(h[3],h[2],h[3]*0.75);m.position.set(p[0],-15,p[1]);farScene.add(m);}
  const shp=(pts)=>{const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));return sh;};
  const cW=coastZ(WORLD.x0),cE=coastZ(WORLD.x1);
  const land=[[-120000,-120000],[-60000,cW+55000],[-30000,cW+7600],[-20000,cW+600],[WORLD.x0,cW]];
  for(let x=WORLD.x0;x<=WORLD.x1;x+=200)land.push([x,coastZ(x)]);
  land.push([WORLD.x1,cE],[WORLD.x1+3000,cE+9000],[WORLD.x1+6000,24000],[WORLD.x1+9000,6000],[WORLD.x1+12000,-2000],[120000,-2000],[120000,-120000]);
  const og=new THREE.ShapeGeometry(shp(land),1);og.rotateX(-Math.PI/2);
  const outer=new THREE.Mesh(og,new THREE.MeshLambertMaterial({color:'#93b07a',side:THREE.DoubleSide}));outer.position.y=-5;farScene.add(outer);
  const fsea=new THREE.Mesh(new THREE.PlaneGeometry(800000,800000).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:'#3a9ad3'}));fsea.position.y=-6;farScene.add(fsea);FARMATS.sea=fsea.material;
  const cg=[];for(let k=0;k<6;k++){const g=new THREE.IcosahedronGeometry(1,1);g.scale(rr(1,1.6),rr(0.5,0.8),rr(1,1.4));g.translate(rr(-1.6,1.6),rr(-0.2,0.3),rr(-1,1));cg.push(g);}
  const cm=new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:0.3,flatShading:true});
  const N=60;const clouds=new THREE.InstancedMesh(mergeGeos(cg),cm,N);const dm=new THREE.Object3D();const cl=[];
  for(let i=0;i<N;i++)cl.push({x:rr(X0-3000,X1+3000),z:rr(Z0-3000,Z1+3000),y:rr(1400,2300),s:rr(220,480),sp:rr(3,7)});
  clouds.frustumCulled=false;clouds.visible=false;
  DYN.push((t,dt)=>{for(let i=0;i<N;i++){const c=cl[i];c.x+=c.sp*dt;if(c.x>X1+3000)c.x=X0-3000;dm.position.set(c.x,c.y,c.z);dm.scale.set(c.s,c.s*0.6,c.s);dm.updateMatrix();clouds.setMatrixAt(i,dm.matrix);}clouds.instanceMatrix.needsUpdate=true;});
  FARMATS.cloud=cm;
}
const LCCH={0:'#c2c4ae',1:'#3f86b3',2:'#4e8a44',3:'#8cc56a',4:'#aebf64',5:'#ead7a2',6:'#c3c2ba',7:'#cfba92',8:'#aeaca5',10:'#93b066',11:'#a9b597',13:'#79bb55'};
const LCCOL=[];for(let i=0;i<16;i++)LCCOL.push(new THREE.Color(LCCH[i]||LCCH[0]));
const DEEP=new THREE.Color('#2b6f93'),SAND=new THREE.Color('#e2d0a0'),ROCK=new THREE.Color('#9b8f7c'),BANK=new THREE.Color('#3d7598'),RURAL=new THREE.Color('#a3b986');
const _tc=new THREE.Color(),_c3=new THREE.Color();
function groundColorAt(k,x,z,h,slope){
  if(h<SEA+0.05){_tc.copy(SAND).lerp(DEEP,clamp((SEA+0.05-h)/7,0,1));return _tc;}
  if(k<0){_tc.copy(RURAL);if(slope>0.3)_tc.lerp(LCCOL[2],0.5);_tc.offsetHSL(0,0,(Math.sin(x*0.011+z*0.007))*0.04);return _tc;}
  const c=LCC8[k];_tc.copy(LCCOL[c]);
  if(c===1)_tc.copy(BANK);else if(c===0&&slope>0.35)_tc.lerp(LCCOL[2],0.45);
  if(slope>1.1&&c!==1)_tc.lerp(ROCK,0.5);
  if(c===4){const v=hashf((Math.floor(x/22)*73856093)^(Math.floor(z/30)*19349663));_tc.offsetHSL(v*0.04-0.02,0,v*0.08-0.04);}
  _tc.offsetHSL(0,0,(Math.sin(x*0.037+z*0.011)*Math.cos(z*0.029-x*0.007))*0.03);return _tc;
}
let farTerrain,terrainInfo;
function buildFarTerrain(){
  const W=WORLD.x1-WORLD.x0,D=WORLD.z1-WORLD.z0,step=isTouch?90:60,nx=Math.round(W/step),nz=Math.round(D/step);
  const geo=new THREE.PlaneGeometry(W,D,nx,nz);geo.rotateX(-Math.PI/2);geo.translate(WORLD.x0+W/2,0,WORLD.z0+D/2);
  const pos=geo.attributes.position,n=pos.count,col=new Float32Array(n*3);const mapCols=new Uint8ClampedArray(n*4);
  const H=new Float32Array(n);for(let i=0;i<n;i++){H[i]=demH(pos.getX(i),pos.getZ(i));pos.setY(i,H[i]-0.8);}
  for(let i=0;i<n;i++){const x=pos.getX(i),z=pos.getZ(i),h=H[i];const ix=i%(nx+1),iz=Math.floor(i/(nx+1));
    const hr=H[i+(ix<nx?1:0)],hd=H[i+(iz<nz?nx+1:0)];const slope=Math.max(Math.abs(hr-h),Math.abs(hd-h))/step;
    const k=cellK(x,z);const c=groundColorAt(k,x,z,h,slope);
    const li=clamp(Math.floor((x-X0)/40),0,META.lod[0]-1),lj=clamp(Math.floor((z-Z0)/40),0,META.lod[1]-1);const cov=LODC[lj*META.lod[0]+li]/255;
    if(cov>0)c.lerp(_c3.set('#a9a8a2'),Math.min(0.6,cov*0.8));
    if(k>=0&&LCC8[k]===1)c.copy(LCCOL[1]);
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
    const sr=c.clone().convertLinearToSRGB();mapCols[i*4]=sr.r*255;mapCols[i*4+1]=sr.g*255;mapCols[i*4+2]=sr.b*255;mapCols[i*4+3]=255;
    if(h<SEA){const dd=clamp((SEA-h)/6,0,1);mapCols[i*4]=lerp(120,40,dd);mapCols[i*4+1]=lerp(190,120,dd);mapCols[i*4+2]=lerp(225,190,dd);}}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  maskData=new Uint8Array(CNX*CNZ);maskTex=new THREE.DataTexture(maskData,CNX,CNZ,THREE.RedFormat,THREE.UnsignedByteType);maskTex.magFilter=maskTex.minFilter=THREE.NearestFilter;maskTex.needsUpdate=true;
  const mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=sh=>{sh.uniforms.uMask={value:maskTex};sh.uniforms.uOv=OVERVIEW.u;sh.uniforms.uOvR=OVERVIEW.r;sh.uniforms.uRegOn=REGON;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWP;uniform sampler2D uMask,uOv;uniform vec4 uOvR;uniform float uRegOn;').replace('#include <color_fragment>',`#include <color_fragment>
      {float cov=0.0;if(uOvR.z>0.0){vec2 ou=(vWP-uOvR.xy)/uOvR.zw;if(ou.x>0.0&&ou.y>0.0&&ou.x<1.0&&ou.y<1.0){vec3 oc=texture2D(uOv,vec2(ou.x,1.0-ou.y)).rgb;cov=smoothstep(0.015,0.05,oc.r+oc.g+oc.b);diffuseColor.rgb=mix(diffuseColor.rgb,oc*0.86,cov);}}
       if(uRegOn>0.5&&(cov<0.5||distance(cameraPosition.xz,vWP)>6500.0))discard;}`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      vec2 mu=(vWP-vec2(${X0.toFixed(1)},${Z0.toFixed(1)}))/vec2(${(CNX*CH).toFixed(1)},${(CNZ*CH).toFixed(1)});
      if(texture2D(uMask,mu).r>0.5)discard;`);};
  farTerrain=new THREE.Mesh(geo,mat);scene.add(farTerrain);
  terrainInfo={nx,nz,step,mapCols};
}
function ribbonGeo(path,width,yFn,step=5,off=0,s0=0,s1=null){
  s1=s1??path.L;const n=Math.max(2,Math.ceil((s1-s0)/step)+1);const P=[],I=[];
  for(let i=0;i<n;i++){const s=s0+i/(n-1)*(s1-s0);const o=typeof off==='function'?off(s):off;const p=path.at(s,o);const nx=-p.tz,nz=p.tx;
    for(const sd of [-1,1]){const x=p.x+nx*width/2*sd,z=p.z+nz*width/2*sd;P.push(x,yFn(x,z,s),z);}
    if(i<n-1){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;}
let seaMat,foam;
function buildWater(){
  seaMat=new THREE.MeshStandardMaterial({color:'#3a9ad3',roughness:0.22,metalness:0,transparent:true,opacity:0.9});
  /* land mask from the coarse DEM: the sea plane is only drawn over water inside the hand-made world; outside it the GSI tiles show the real coast */
  {const N=CNXg*CNZg,md=new Uint8Array(N);for(let k=0;k<N;k++)md[k]=COARSE[k]*0.2>1.5?255:0;const mt=new THREE.DataTexture(md,CNXg,CNZg,THREE.RedFormat,THREE.UnsignedByteType);mt.magFilter=mt.minFilter=THREE.LinearFilter;mt.needsUpdate=true;
    seaMat.onBeforeCompile=sh=>{sh.uniforms.uLand={value:mt};sh.uniforms.uRegOn=REGON;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vSW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSW=(modelMatrix*vec4(transformed,1.0)).xz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vSW;uniform sampler2D uLand;uniform float uRegOn;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
        if(uRegOn>0.5){vec2 lu=(vSW-vec2(${X0.toFixed(1)},${Z0.toFixed(1)}))/vec2(${(CNXg*CG).toFixed(1)},${(CNZg*CG).toFixed(1)});if(lu.x<0.0||lu.x>1.0||lu.y<0.0)discard;if(lu.y<1.0&&texture2D(uLand,lu).r>0.5)discard;}`);GFX.water(sh,{has:1,land:[X0.toFixed(1)+','+Z0.toFixed(1),(CNXg*CG).toFixed(1)+','+(CNZg*CG).toFixed(1)]});};seaMat.customProgramCacheKey=()=>'seamask';}
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(26000,26000).rotateX(-Math.PI/2),seaMat);sea.position.y=SEA;sea.receiveShadow=true;scene.add(sea);
  DYN.push(()=>{sea.position.x=Math.round(camera.position.x/100)*100;sea.position.z=Math.round(camera.position.z/100)*100;});
  const fp=[];for(let x=WORLD.x0;x<=WORLD.x1;x+=10){const z=coastZ(x);if(z<WORLD.z1-50)fp.push([x,z+3]);}
  if(fp.length>2){foam=new THREE.Mesh(ribbonGeo(new Path(fp),5,()=>SEA+0.06,10),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.55,depthWrite:false}));scene.add(foam);
    DYN.push((t)=>{foam.position.z=Math.sin(t*0.6)*3-1;foam.material.opacity=0.3+0.3*(0.5+0.5*Math.sin(t*0.6+1.2));});}
}
function polyMat(c){return new THREE.MeshLambertMaterial({color:c,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6});}
/* rails: OSM tracks are drawn in detailed chunks; between station areas the line's own two tracks are drawn here */
function buildRails(){
  const gb=new GB();const bal=new THREE.Color('#8a8177'),sl=new THREE.Color('#5f5650'),rc=new THREE.Color('#cfd2d6');const poles=[];
  for(const k in LINES){const l=LINES[k];
    if(l.mono){buildMonoBeam(l);continue;}
    const P=l.path,n=Math.ceil(P.L/5);
    for(const side of (l.single?[0]:[-1,1])){
      for(let i=0;i<n;i++){const s0=i*5,s1=Math.min(P.L,s0+5);const sm=(s0+s1)/2;const pm=P.at(sm);if(isDetail(pm.x,pm.z)||P.flagAt(sm)===2)continue;
        const o0=side?P.laneOff(s0,side):0,o1=side?P.laneOff(s1,side):0;const a=P.at(s0,o0),b=P.at(s1,o1);const ya=P.py(s0),yb=P.py(s1);const nx=-a.tz,nz=a.tx;
        const quad=(w0,w1,dy,c)=>{gb.tri([a.x+nx*w0,ya+dy,a.z+nz*w0],[b.x+nx*w0,yb+dy,b.z+nz*w0],[b.x+nx*w1,yb+dy,b.z+nz*w1],0,1,0,c);gb.tri([a.x+nx*w0,ya+dy,a.z+nz*w0],[b.x+nx*w1,yb+dy,b.z+nz*w1],[a.x+nx*w1,ya+dy,a.z+nz*w1],0,1,0,c);};
        quad(-1.7,1.7,-0.02,bal);quad(-1.25,1.25,0.04,sl);quad(-0.62,-0.5,0.18,rc);quad(0.5,0.62,0.18,rc);}}
    const F=P.flags;for(let i=0;i<F.length;i++){if(F[i]!==1)continue;let j=i;while(j<F.length&&F[j]===1)j++;const s0=Math.max(0,i*10-5),s1=Math.min(P.L,j*10+5);
      let w=4;for(let q=i;q<j;q++){const o=P.offs[q];w=Math.max(w,Math.max(Math.abs(o[0]),Math.abs(o[1]))*2+4.2);}
      scene.add(Object.assign(new THREE.Mesh(ribbonGeo(P,w+1.2,(x,z,s)=>P.py(s)-1.0,4,0,s0,s1),M('#b3aea4',{side:THREE.DoubleSide})),{castShadow:true}));
      for(const sd of [-1,1])scene.add(new THREE.Mesh(ribbonGeo(P,0.3,(x,z,s)=>P.py(s)+0.9,4,sd*(w/2+0.4),s0,s1),M('#d9d6cf',{side:THREE.DoubleSide})));
      for(let s=s0+6;s<s1-3;s+=16){const p=P.at(s);const y=P.py(s),g=demH(p.x,p.z);if(y-g>1.5)cyl(0.8,y-g,'#c9c5bb',p.x,g-0.5,p.z,{col:true});}
      i=j-1;}
    for(let s=20;s<P.L;s+=50){if(P.flagAt(s)===2)continue;const p=P.at(s,Math.max(Math.abs(P.laneOff(s,1)),Math.abs(P.laneOff(s,-1)))+2.6);poles.push([p.x,P.py(s),p.z,Math.atan2(p.tz,p.tx)]);}
  }
  if(!gb.empty){const m=new THREE.Mesh(gb.geo(),MAT.road);m.receiveShadow=true;scene.add(m);}
  prepareTracks();
  const pg=mergeGeos([new THREE.CylinderGeometry(0.15,0.18,7,6).translate(0,3.5,0),new THREE.BoxGeometry(0.15,0.15,5).translate(0,6.6,-2.3)]);const pm=new THREE.InstancedMesh(pg,M('#7d858c'),poles.length);
  const dm=new THREE.Object3D();poles.forEach((p,i)=>{dm.position.set(p[0],p[1],p[2]);dm.rotation.y=-p[3];dm.updateMatrix();pm.setMatrixAt(i,dm.matrix);});pm.frustumCulled=false;pm.castShadow=true;scene.add(pm);
}
function buildMonoBeam(l){
  l.beamY=s=>l.path.py(s);
  const nn=Math.ceil(l.path.L/4);const P=[],I=[];
  for(let i=0;i<=nn;i++){const s=i/nn*l.path.L;const p=l.path.at(s);const y=l.beamY(s);const nx=-p.tz,nz=p.tx;
    for(const [a,b] of [[-1,0.4],[1,0.4],[1,-1.6],[-1,-1.6]])P.push(p.x+nx*a*0.9,y+b,p.z+nz*a*0.9);
    if(i<nn){const o=i*4;for(let f=0;f<4;f++){const a=o+f,b=o+(f+1)%4,c=a+4,d=b+4;I.push(a,c,b,b,c,d);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,M('#9ea6ad',{side:THREE.DoubleSide}));m.castShadow=true;scene.add(m);
  for(let s=15;s<l.path.L;s+=30){if(l.path.flagAt(s)===2)continue;const p=l.path.at(s);const y=l.beamY(s);const px=p.x-p.tz*4.2,pz=p.z+p.tx*4.2;const g0=demH(px,pz);if(y-g0<3)continue;
    cyl(0.75,y-g0+0.6,'#c9ced3',px,g0-0.5,pz,{col:true});
    box(1.2,1.2,5.2,'#c9ced3',p.x-p.tz*2.2,y+0.2,p.z+p.tx*2.2,{ang:Math.atan2(p.tz,p.tx),col:false});}
}
const TRACKCH=new Map();
function lineYAt(x,z,r=12){const m=FIDX.nearest(x,z);if(!m)return null;let best=null;for(const v of m.values()){const d=Math.sqrt(v.d2);if(d<r&&(!best||d<best.d))best={d,y:v.data.path.py(v.s),fl:v.data.path.flagAt(v.s)};}return best;}
function prepareTracks(){
  for(let ti=0;ti<TRACKS.length;ti++){const t=TRACKS[ti];const p=t.pts,n=p.length/2;const ys=new Float32Array(n);
    let L0=0;const cum=[0];for(let i=1;i<n;i++){L0+=Math.hypot(p[i*2]-p[i*2-2],p[i*2+1]-p[i*2-1]);cum.push(L0);}
    const a=demH(p[0],p[1]),b=demH(p[n*2-2],p[n*2-1]);
    for(let i=0;i<n;i++){const x=p[i*2],z=p[i*2+1];const ly=lineYAt(x,z);if(ly)ys[i]=ly.y;else if(t.fl&1)ys[i]=Math.max(lerp(a,b,cum[i]/(L0||1)),demH(x,z)+(L0>150?8:1.5));else ys[i]=Math.max(demH(x,z),0.3)+0.1;}
    t.ys=ys;const seen=new Set();for(let i=0;i<n;i++){const k=chKey(p[i*2],p[i*2+1]);if(!seen.has(k)){seen.add(k);let arr=TRACKCH.get(k);if(!arr)TRACKCH.set(k,arr=[]);arr.push(ti);}
      if(i<n-1){const k2=chKey((p[i*2]+p[i*2+2])/2,(p[i*2+1]+p[i*2+3])/2);if(!seen.has(k2)){seen.add(k2);let arr=TRACKCH.get(k2);if(!arr)TRACKCH.set(k2,arr=[]);arr.push(ti);}}}}
}
function buildTracksInto(gb,ci,cj){const cx0=X0+ci*CH,cz0=Z0+cj*CH;const bal=new THREE.Color('#8a8177'),sl=new THREE.Color('#5f5650'),rc=new THREE.Color('#cfd2d6');
  for(const ti of TRACKCH.get(cj*CNX+ci)||[]){const t=TRACKS[ti];const p=t.pts,n=p.length/2;
    for(let i=0;i<n-1;i++){const ax=p[i*2],az=p[i*2+1],bx=p[i*2+2],bz=p[i*2+3];const mx=(ax+bx)/2,mz=(az+bz)/2;if(mx<cx0||mx>=cx0+CH||mz<cz0||mz>=cz0+CH)continue;
      const ly=lineYAt(mx,mz,6);if(ly&&ly.fl===2)continue;
      const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<0.01)continue;const nx=-dz/l,nz=dx/l;const ya=t.ys[i],yb=t.ys[i+1];
      const quad=(o0,o1,dy,c)=>{const A=[ax+nx*o0,ya+dy,az+nz*o0],B=[bx+nx*o0,yb+dy,bz+nz*o0],C=[bx+nx*o1,yb+dy,bz+nz*o1],D=[ax+nx*o1,ya+dy,az+nz*o1];gb.tri(A,B,C,0,1,0,c);gb.tri(A,C,D,0,1,0,c);};
      quad(-1.7,1.7,-0.02,bal);quad(-1.25,1.25,0.04,sl);quad(-0.62,-0.5,0.18,rc);quad(0.5,0.62,0.18,rc);}}}

/* ================= facades: one canvas atlas, 8 styles × (ground floor, upper floors) =================
   Walls carry uv = (bays along the wall + style*1000, storeys up the wall). The shader picks the atlas tile
   (ground floor row for the first storey, the repeating upper tile above) and lights windows per cell at night. */
const FAC={HOUSE_A:0,HOUSE_B:1,MANSION:2,MANSION_B:3,OFFICE_GLASS:4,OFFICE:5,SHOP:6,WAREHOUSE:7};
const FAC_BAY=[3.6,3.6,3.4,3.4,3.2,3.2,4.0,6.0];
function facadeAtlas(){
  const T=256,S=T*4;const a=document.createElement('canvas'),e=document.createElement('canvas');a.width=a.height=e.width=e.height=S;
  const x=a.getContext('2d'),y=e.getContext('2d');y.fillStyle='#000';y.fillRect(0,0,S,S);
  const R=mulberry32(77);
  const tile=(style,ground,fn)=>{const cx=(style%4)*T,cy=(3-(Math.floor(style/4)*2+(ground?0:1)))*T;x.save();y.save();x.translate(cx,cy);y.translate(cx,cy);x.beginPath();x.rect(0,0,T,T);x.clip();y.beginPath();y.rect(0,0,T,T);y.clip();fn(x,y);x.restore();y.restore();};
  const noise=(c,a0,n=900)=>{for(let i=0;i<n;i++){c.fillStyle=`rgba(${R()<0.5?0:255},${R()<0.5?0:255},${R()<0.5?0:255},${a0*R()})`;c.fillRect(R()*T,R()*T,1+R()*2,1+R()*2);}};
  const glass=(c,px,py,w,h,tone='#3b5266')=>{const g=c.createLinearGradient(px,py,px+w,py+h);g.addColorStop(0,tone);g.addColorStop(0.55,'#6f8aa0');g.addColorStop(1,tone);c.fillStyle=g;c.fillRect(px,py,w,h);c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.moveTo(px,py+h*0.7);c.lineTo(px+w*0.35,py);c.lineTo(px+w*0.5,py);c.lineTo(px,py+h);c.fill();};
  const lit=(c,px,py,w,h)=>{c.fillStyle='#fff';c.fillRect(px,py,w,h);};
  const wallBase=(c,col)=>{c.fillStyle=col;c.fillRect(0,0,T,T);noise(c,0.05);};
  // 0: house, light siding, sash window with frame; ground: door + small window
  tile(0,false,(c,l)=>{wallBase(c,'#f3efe6');c.strokeStyle='rgba(0,0,0,.06)';c.lineWidth=2;for(let k=8;k<T;k+=14){c.beginPath();c.moveTo(0,k);c.lineTo(T,k);c.stroke();}
    c.fillStyle='#d8d4cc';c.fillRect(52,58,152,112);glass(c,60,66,136,96,'#44586a');c.fillStyle='#e9e6df';c.fillRect(126,66,5,96);c.fillStyle='#9aa0a6';c.fillRect(48,170,160,8);lit(l,60,66,136,96);});
  tile(0,true,(c,l)=>{wallBase(c,'#ece7dc');c.fillStyle='#7b5a3e';c.fillRect(40,70,70,186);c.fillStyle='#c9a36a';c.fillRect(98,160,6,10);c.fillStyle='#d8d4cc';c.fillRect(140,90,84,80);glass(c,146,96,72,68);c.fillStyle='#b8b2a6';c.fillRect(0,236,T,20);lit(l,146,96,72,68);});
  // 1: house, warm tile-look siding with two small windows
  tile(1,false,(c,l)=>{wallBase(c,'#e6dccb');for(let k=0;k<T;k+=22)for(let j=0;j<T;j+=44){c.fillStyle=`rgba(120,90,60,${0.05+R()*0.05})`;c.fillRect(j+(k/22%2)*22,k,42,20);}
    for(const px of [30,150]){c.fillStyle='#cfc8bb';c.fillRect(px-4,70,84,100);glass(c,px,76,76,88,'#3e5262');lit(l,px,76,76,88);c.fillStyle='#8f8f8f';c.fillRect(px-6,170,88,6);}});
  tile(1,true,(c,l)=>{wallBase(c,'#ddd2bf');c.fillStyle='#5c4a3a';c.fillRect(150,64,72,192);c.fillStyle='#cfc8bb';c.fillRect(26,96,86,74);glass(c,30,100,78,66);lit(l,30,100,78,66);c.fillStyle='#a9a293';c.fillRect(0,240,T,16);});
  // 2: mansion balcony: slab edge, frosted railing, sliding glass door, partition
  tile(2,false,(c,l)=>{wallBase(c,'#ebe7df');glass(c,18,26,220,206,'#2f4252');c.fillStyle='rgba(240,230,210,.55)';c.fillRect(24,32,60,196);lit(l,18,26,220,206);
    c.fillStyle='#d9d6cf';c.fillRect(0,0,T,20);c.fillStyle='rgba(255,255,255,.82)';c.fillRect(0,140,T,96);c.fillStyle='rgba(120,130,140,.35)';for(let k=0;k<T;k+=64)c.fillRect(k,140,3,96);c.fillStyle='#c2c0bb';c.fillRect(0,136,T,6);c.fillStyle='#cfccc5';c.fillRect(0,236,T,20);
    c.fillStyle='#d4d1ca';c.fillRect(250,20,6,236);y.fillStyle='#000';y.fillRect(0,140,T,96);});
  tile(2,true,(c,l)=>{wallBase(c,'#d9d5cc');c.fillStyle='#b9b5ac';for(let k=0;k<T;k+=32)c.fillRect(0,k,T,2);glass(c,30,60,190,196,'#2c3b47');c.fillStyle='#8c8f92';c.fillRect(122,60,6,196);lit(l,30,60,190,196);c.fillStyle='#e9e6df';c.fillRect(20,40,210,20);});
  // 3: mansion, brown tiles, metal-bar railing
  tile(3,false,(c,l)=>{wallBase(c,'#b89a7e');for(let k=0;k<T;k+=10){c.fillStyle='rgba(60,40,20,.08)';c.fillRect(0,k,T,1);}glass(c,30,30,196,200,'#334656');lit(l,30,30,196,200);
    c.fillStyle='#e3dfd7';c.fillRect(0,0,T,18);c.fillStyle='#5d5a55';c.fillRect(0,150,T,6);for(let k=4;k<T;k+=12)c.fillRect(k,150,3,86);c.fillRect(0,232,T,4);c.fillStyle='#e3dfd7';c.fillRect(0,236,T,20);});
  tile(3,true,(c,l)=>{wallBase(c,'#a88b70');c.fillStyle='#7a6553';c.fillRect(0,0,T,10);glass(c,40,70,176,186,'#2c3b47');lit(l,40,70,176,186);c.fillStyle='#5e5a55';c.fillRect(126,70,4,186);});
  // 4: office glass ribbon: spandrel band + glass with mullions
  tile(4,false,(c,l)=>{wallBase(c,'#c9cfd4');glass(c,0,60,T,170,'#2e4a63');for(let k=0;k<T;k+=64){c.fillStyle='#9aa4ac';c.fillRect(k,60,5,170);}lit(l,0,60,T,170);for(let k=0;k<T;k+=64)l.fillStyle='#000',l.fillRect(k,60,5,170);
    c.fillStyle='#b9c0c6';c.fillRect(0,0,T,60);c.fillRect(0,230,T,26);c.fillStyle='rgba(0,0,0,.08)';c.fillRect(0,56,T,4);});
  tile(4,true,(c,l)=>{wallBase(c,'#aab3ba');glass(c,0,30,T,226,'#2a3e50');for(let k=0;k<T;k+=86){c.fillStyle='#7d8890';c.fillRect(k,30,6,226);}c.fillStyle='#d5dade';c.fillRect(0,0,T,30);lit(l,0,30,T,226);});
  // 5: office / public building, punched windows in concrete
  tile(5,false,(c,l)=>{wallBase(c,'#dedbd3');c.fillStyle='rgba(0,0,0,.05)';c.fillRect(0,0,T,4);c.fillStyle='#c7c4bc';c.fillRect(34,54,188,138);glass(c,40,60,176,126,'#3a5468');c.fillStyle='#d8d6d0';c.fillRect(126,60,4,126);lit(l,40,60,176,126);c.fillStyle='#bcb8b0';c.fillRect(30,192,196,6);});
  tile(5,true,(c,l)=>{wallBase(c,'#cfccc3');glass(c,20,50,216,206,'#2f4558');c.fillStyle='#8c949a';for(const k of [20,128,236])c.fillRect(k-3,50,6,206);lit(l,20,50,216,206);c.fillStyle='#e9e6df';c.fillRect(0,30,T,20);});
  // 6: commercial: signboards upstairs, shopfront + awning downstairs
  tile(6,false,(c,l)=>{wallBase(c,'#e4ded2');glass(c,28,40,200,120,'#3c5062');lit(l,28,40,200,120);const sc=['#d6392f','#1d6fb8','#f2b632','#2f8f4e','#7a3e9d'];c.fillStyle=sc[Math.floor(R()*sc.length)];c.fillRect(20,176,216,56);
    c.fillStyle='#fff';for(let k=0;k<5;k++)c.fillRect(40+k*38,192,24,24);lit(l,20,176,216,56);});
  tile(6,true,(c,l)=>{wallBase(c,'#d2ccc0');glass(c,10,96,236,160,'#2b3a46');{const q=c.createLinearGradient(0,96,0,256);q.addColorStop(0,'#c9b48c');q.addColorStop(.5,'#8d7a5c');q.addColorStop(1,'#4b4238');c.fillStyle=q;c.fillRect(10,96,236,160);for(let k=0;k<4;k++)for(let j=0;j<3;j++){c.fillStyle='rgba(40,32,26,.5)';c.fillRect(22+k*56,146+j*32,46,4);for(let n=0;n<6;n++){c.fillStyle=['#b5563f','#d8b25a','#5e8a78','#e6ddcb','#6f7fa0','#8a5a7a'][Math.floor(R()*6)];c.fillRect(24+k*56+n*7.4,146+j*32-8-R()*10,6,8+R()*8);}}c.fillStyle='#d9d5cb';for(const k of [10,86,165,242])c.fillRect(k,96,5,160);const h=c.createLinearGradient(0,96,236,256);h.addColorStop(.2,'rgba(200,225,245,0)');h.addColorStop(.35,'rgba(200,225,245,.34)');h.addColorStop(.5,'rgba(200,225,245,.05)');h.addColorStop(.7,'rgba(200,225,245,.25)');h.addColorStop(.8,'rgba(200,225,245,0)');c.fillStyle=h;c.fillRect(10,96,236,160);}lit(l,10,96,236,160);
    const g=c.createLinearGradient(0,40,0,96);g.addColorStop(0,'#c8432f');g.addColorStop(1,'#9c2f22');c.fillStyle=g;c.fillRect(0,40,T,56);c.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<T;k+=32)c.fillRect(k,40,14,56);c.fillStyle='#fff';c.font='bold 30px sans-serif';});
  // 7: warehouse / factory: corrugated panels, high strip windows, shutter
  tile(7,false,(c,l)=>{wallBase(c,'#cdd1d2');for(let k=0;k<T;k+=8){c.fillStyle='rgba(0,0,0,.07)';c.fillRect(k,0,3,T);}c.fillStyle='#e8eaea';c.fillRect(0,0,T,10);glass(c,20,40,216,40,'#506878');lit(l,20,40,216,40);});
  tile(7,true,(c,l)=>{wallBase(c,'#c3c7c8');for(let k=0;k<T;k+=8){c.fillStyle='rgba(0,0,0,.07)';c.fillRect(k,0,3,T);}c.fillStyle='#9ca3a8';c.fillRect(40,50,176,206);for(let k=50;k<T;k+=10){c.fillStyle='rgba(0,0,0,.12)';c.fillRect(40,k,176,2);}});
  const m=new THREE.CanvasTexture(a),em=new THREE.CanvasTexture(e);m.colorSpace=em.colorSpace=THREE.SRGBColorSpace;m.anisotropy=em.anisotropy=8;m.generateMipmaps=em.generateMipmaps=true;
  return {m,em};
}
let FACMAT=null;
function facadeMat(){if(FACMAT)return FACMAT;const t=facadeAtlas();
  const m=new THREE.MeshLambertMaterial({color:0xffffff,map:t.m,emissiveMap:t.em,emissive:0xffd9a0,emissiveIntensity:0,vertexColors:true});
  m.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`
      float fSty=floor(vMapUv.x/1000.0);vec2 fq=vec2(vMapUv.x-fSty*1000.0,vMapUv.y);float fFl=floor(fq.y+0.0001);vec2 ff=fract(fq);
      vec2 fCell=vec2(mod(fSty,4.0),floor(fSty/4.0)*2.0+(fFl<0.5?0.0:1.0));vec2 fAuv=(fCell+ff*0.996+0.002)/4.0;
      vec2 fdx=dFdx(fq)/4.0,fdy=dFdy(fq)/4.0;
      diffuseColor*=textureGrad(map,fAuv,fdx,fdy);
      diffuseColor.rgb*=mix(0.6,1.0,smoothstep(0.0,0.5,fq.y)); // darker where the wall meets the ground
      {float bh=fract(dot(floor(vColor.rgb*97.0),vec3(.137,.291,.713)));float sat=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));if(abs(fSty-6.0)<.5){float id=fract(bh+floor(fq.x/3.0)*.381);vec3 sc=id<.17?vec3(.62,.10,.07):id<.34?vec3(.05,.16,.36):id<.5?vec3(.07,.30,.17):id<.67?vec3(.80,.36,.07):id<.84?vec3(.27,.14,.08):vec3(.06,.33,.38);diffuseColor.rgb=mix(diffuseColor.rgb,sc*(.55+.6*diffuseColor.r),smoothstep(.22,.45,sat)*smoothstep(.0,.1,diffuseColor.r-diffuseColor.b));}
      float st=gn2(vec2(fq.x*5.0,fq.y*.5)),gn=gn2(fq*vec2(60.0,60.0));diffuseColor.rgb*=.90+.10*st+.07*gn;}`)
    .replace('#include <emissivemap_fragment>',`{vec2 cid=floor(fq+0.0001)+vec2(fSty*13.0,0.0)+floor(vColor.rg*97.0);float hh=fract(sin(dot(cid,vec2(12.9898,78.233)))*43758.5453);
      totalEmissiveRadiance*=textureGrad(emissiveMap,fAuv,fdx,fdy).rgb*step(0.42,hh)*(0.7+0.6*fract(hh*7.0));}`);GFX.glass(sh);};
  m.customProgramCacheKey=()=>'facade';WINMATS.push(m);FACMAT=m;return m;}
/* choose a facade style for a building */
function facadeStyle(use,h,area,r,kind){
  if(use===411||use===413||(use===0&&h<9&&area<260)){return r<0.6?FAC.HOUSE_A:FAC.HOUSE_B;}
  if(use===412||use===414){return r<0.65?FAC.MANSION:FAC.MANSION_B;}
  if(use===402||use===404||use===403){if(h<=9)return FAC.SHOP;if(use===404&&r<0.45)return FAC.MANSION;return h>25&&r<0.6?FAC.OFFICE_GLASS:r<0.25?FAC.SHOP:FAC.OFFICE;}
  if(use===431||use===441||use===453||kind===3)return FAC.WAREHOUSE;
  if(use===401){return h>20||r<0.4?FAC.OFFICE_GLASS:FAC.OFFICE;}
  if(use===421||use===422||kind===4||kind===10)return FAC.OFFICE;
  if(h>=10.5)return r<0.5?FAC.MANSION:r<0.75?FAC.OFFICE:r<0.9?FAC.OFFICE_GLASS:FAC.SHOP;
  return r<0.5?FAC.HOUSE_A:FAC.HOUSE_B;}
/* extrude a footprint with facade uvs */
function facadeWalls(gb,f,y0,y1,col,style,storeyH){const n=f.length/2;let per=0;const bay=FAC_BAY[style];const off=style*1000;
  for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],bx=f[j*2],bz=f[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)continue;
    const nx=dz/len,nz=-dx/len;const nb=Math.max(1,Math.round(len/bay));const u0=off+0.0,u1=off+nb;const v1=(y1-y0)/storeyH;per+=len;
    gb.tri([ax,y0,az],[bx,y0,bz],[bx,y1,bz],nx,0,nz,col,[u0,0],[u1,0],[u1,v1]);gb.tri([ax,y0,az],[bx,y1,bz],[ax,y1,az],nx,0,nz,col,[u0,0],[u1,v1],[u0,v1]);}}

/* ================= stations ================= */
class GB{ // geometry builder with position, normal, color, uv
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];}
  tri(a,b,c,nx,ny,nz,col,ua,ub,uc){const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],fx=c[0]-a[0],fy=c[1]-a[1],fz=c[2]-a[2];
    const cx=ey*fz-ez*fy,cy=ez*fx-ex*fz,cz=ex*fy-ey*fx;if(cx*nx+cy*ny+cz*nz<0){const t=b;b=c;c=t;const tu=ub;ub=uc;uc=tu;}
    this.p.push(...a,...b,...c);for(let i=0;i<3;i++){this.n.push(nx,ny,nz);this.c.push(col.r,col.g,col.b);}if(ua)this.u.push(...ua,...ub,...uc);else this.u.push(0,0,0,0,0,0);}
  quad(a,b,c,d,nx,ny,nz,col,uv){this.tri(a,b,c,nx,ny,nz,col,uv&&uv[0],uv&&uv[1],uv&&uv[2]);this.tri(a,c,d,nx,ny,nz,col,uv&&uv[0],uv&&uv[2],uv&&uv[3]);}
  /* oriented box in a local frame: centre (cx,cz), axis angle via (ux,uz), extents along u/v, y0..y1 */
  obox(cx,cz,ux,uz,hu,hv,y0,y1,col,faces=63){const vx=-uz,vz=ux;const P=(a,b,y)=>[cx+ux*a+vx*b,y,cz+uz*a+vz*b];
    const A=P(-hu,-hv,y0),B=P(hu,-hv,y0),C=P(hu,hv,y0),D=P(-hu,hv,y0),E=P(-hu,-hv,y1),F=P(hu,-hv,y1),G2=P(hu,hv,y1),H=P(-hu,hv,y1);
    if(faces&1)this.quad(E,F,G2,H,0,1,0,col);if(faces&2)this.quad(A,B,C,D,0,-1,0,col);
    if(faces&4)this.quad(A,B,F,E,-vx,0,-vz,col);if(faces&8)this.quad(D,C,G2,H,vx,0,vz,col);
    if(faces&16)this.quad(A,D,H,E,-ux,0,-uz,col);if(faces&32)this.quad(B,C,G2,F,ux,0,uz,col);}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.computeBoundingSphere();return g;}
  get empty(){return this.p.length===0;}
}
const _col=new THREE.Color(),_col2=new THREE.Color();
const C_=s=>new THREE.Color(s);
const COL={floor:C_('#cfc9bd'),tile:C_('#d8d3c8'),wallIn:C_('#efebe2'),gate:C_('#5d6670'),gateTop:C_('#2f8fd0'),machine:C_('#2d5f9a'),yellow:C_('#f2d33c'),ceiling:C_('#f4f2ec'),dark:C_('#3a3f45'),wood:C_('#c9a77c'),desk:C_('#c49a6c'),board:C_('#2f5a43'),locker:C_('#9aa3ab'),court:C_('#d8b07a'),line:C_('#ffffff'),tunnel:C_('#8e8f8c'),stair:C_('#c9c3b6')};
/* stairs: steps as boxes + OBB colliders, in a local frame */
function stairsGB(gb,colls,x,z,ang,yTop,yBot,w,col=COL.stair){const n=Math.max(1,Math.ceil((yTop-yBot)/0.28));const c=Math.cos(ang),s=Math.sin(ang);
  for(let i=0;i<n;i++){const d=(i+0.5)*0.42;const h=yTop-i*0.28;const cx=x+c*d,cz=z+s*d;gb.obox(cx,cz,c,s,0.22,w/2,yBot-0.2,h,col);colls&&colls.push(addOBB(cx,cz,0.22,w/2,ang,yBot-0.2,h));}
  return n*0.42;}
const PLATBUILT=[];
function lineAtPlat(cx,cz){
  let best=null;for(const k in LINES){const l=LINES[k];const r=l.path.near(cx,cz);const lim=l.mono?16:45;if(r.d<lim&&(!best||r.d<best.d))best={d:r.d,s:r.s,l};}return best;}
function platTop(l,s){if(l.mono){return l.beamY(s)-1.6-l.car.h-0.95-0.3+0.95+0.2;}return l.path.py(s)+1.1;}
function buildRealPlatforms(){
  const gb=new GB();const col=new THREE.Color('#d6d0c2'),edge=new THREE.Color('#bdb6a8');
  for(const p of PLATS){const n=p.length/2;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=p[i*2];cz+=p[i*2+1];}cx/=n;cz/=n;if(inClear(cx,cz,PLAT_CLEAR))continue;
    const b0=lineAtPlat(cx,cz);if(!b0)continue;const line=b0.l;if(line.mono){let bs=null;for(const st of line.st){if(Math.abs(st.s-b0.s)<90&&(!bs||Math.abs(st.s-b0.s)<Math.abs(bs-b0.s)))bs=st.s;}if(bs!==null)b0.s=clamp(bs,line.halfT+2,line.path.L-line.halfT-2);}const top=platTop(line,b0.s);
    let gmin=1e9;for(let i=0;i<n;i++)gmin=Math.min(gmin,demH(p[i*2],p[i*2+1]));const under=top<gmin-3;const y0=under?top-1.2:Math.min(gmin-0.3,top-1.2);
    for(let i=0;i<n;i++){const j=(i+1)%n;const ax=p[i*2],az=p[i*2+1],bx=p[j*2],bz=p[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)continue;const nx=dz/len,nz=-dx/len;
      gb.quad([ax,y0,az],[bx,y0,bz],[bx,top,bz],[ax,top,az],nx,0,nz,edge);
      const ix=-nx*0.6,iz=-nz*0.6;gb.quad([ax+ix*0.5,top+0.015,az+iz*0.5],[bx+ix*0.5,top+0.015,bz+iz*0.5],[bx+ix,top+0.015,bz+iz],[ax+ix,top+0.015,az+iz],0,1,0,COL.yellow);}
    const contour=[];for(let i=0;i<n;i++)contour.push(new THREE.Vector2(p[i*2],p[i*2+1]));let tris=[];try{tris=THREE.ShapeUtils.triangulateShape(contour,[]);}catch(e){}
    for(const t of tris)gb.tri([p[t[0]*2],top,p[t[0]*2+1]],[p[t[1]*2],top,p[t[1]*2+1]],[p[t[2]*2],top,p[t[2]*2+1]],0,1,0,col);
    const b=addPoly(p,y0,top);b.tag=0;b.plat=true;
    // platform axis
    let bi=0,bl=0;for(let i=0;i<n;i++){const j=(i+1)%n;const l=Math.hypot(p[j*2]-p[i*2],p[j*2+1]-p[i*2+1]);if(l>bl){bl=l;bi=i;}}
    const j=(bi+1)%n;let ux=p[j*2]-p[bi*2],uz=p[j*2+1]-p[bi*2+1];const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;let a0=1e9,a1=-1e9,w0=1e9,w1=-1e9;for(let i=0;i<n;i++){const a=(p[i*2]-cx)*ux+(p[i*2+1]-cz)*uz,w=-(p[i*2]-cx)*uz+(p[i*2+1]-cz)*ux;a0=Math.min(a0,a);a1=Math.max(a1,a);w0=Math.min(w0,w);w1=Math.max(w1,w);}
    PLATBUILT.push({x:cx,z:cz,line,top,b,ux,uz,a0,a1,w0,w1,under,gmin,stairs:0});
  }
  if(!gb.empty){const m=new THREE.Mesh(gb.geo(),MAT.top);m.receiveShadow=true;m.castShadow=true;scene.add(m);}
}
/* ticket gates & machines */
function gatesGB(gb,colls,cx,cz,ux,uz,len,y){const n=Math.max(3,Math.floor(len/1.5));const vx=-uz,vz=ux;
  for(let i=0;i<=n;i++){const a=-len/2+i*len/n;const x=cx+ux*a,z=cz+uz*a;gb.obox(x,z,ux,uz,0.15,0.75,y,y+1.0,COL.gate);gb.obox(x,z,ux,uz,0.16,0.2,y+1.0,y+1.05,COL.gateTop);colls&&colls.push(addOBB(x,z,0.15,0.75,Math.atan2(uz,ux),y,y+1.0));}}
function machinesGB(gb,colls,cx,cz,ux,uz,n,y){for(let i=0;i<n;i++){const a=(i-(n-1)/2)*1.1;const x=cx+ux*a,z=cz+uz*a;gb.obox(x,z,ux,uz,0.5,0.35,y,y+1.8,COL.machine);colls&&colls.push(addOBB(x,z,0.5,0.35,Math.atan2(uz,ux),y,y+1.8));}}
const STATIONS=[];
function buildStations(){
  buildRealPlatforms();
  const done=[];const sgb=new GB();
  for(const k in LINES){const l=LINES[k];
    for(const st of l.st){
      const s=clamp(st.s,l.halfT+2,l.path.L-l.halfT-2);st.s=s;const p=l.path.at(s);
      const grp=k==='odn'||k==='ods'?'od':k==='sot'||k==='izm'?'so':k;
      const dup=done.find(d=>d.name===st[0]&&d.grp===grp&&Math.hypot(d.x-p.x,d.z-p.z)<300);
      const realHere=PLATBUILT.filter(q=>q.line===l&&!q.gen&&Math.hypot(q.x-p.x,q.z-p.z)<l.plat/2+60);const under=!l.mono&&(realHere.length?realHere.every(q=>q.under):(l.path.flagAt(s)===2||[-60,0,60].every(o=>{const q=l.path.at(s+o);return l.path.py(s+o)<demH(q.x,q.z)-4.5;})));
      const hasReal=PLATBUILT.some(q=>q.line===l&&Math.hypot(q.x-p.x,q.z-p.z)<l.plat/2+60);
      if(!dup){
        const lbY=l.mono?l.beamY(s)+7:(under?demH(p.x,p.z)+9:l.path.py(s)+8);
        addLabel(st[0],st[1],p.x,lbY,p.z,'st',l.color,900);done.push({name:st[0],x:p.x,z:p.z,grp});
        const nm=(l.mono?'湘南モノレール ':'')+st[0]+'駅';if(!LM.find(m=>m.name===nm&&Math.hypot(m.x-p.x,m.z-p.z)<400))LM.push({name:nm,en:st[1]+' Sta.',x:p.x,z:p.z,r:60,noLabel:true,station:true,travel:true,line:l.short,mono:l.mono,under});
      }
      STATIONS.push({l,st,s,under,p});
      if(ST_CUSTOM[st[0]]&&ST_CUSTOM[st[0]].lines.has(k))continue;
      if(under){buildUnderground(l,st,s,hasReal);continue;}
      if(hasReal||dup)continue;
      generatedPlatforms(l,st,s);
    }}
  for(const n in ST_CUSTOM){try{ST_CUSTOM[n].build();}catch(e){console.error('station',n,e);}}
  // simple gate lines at the street end of ground-level platforms that are not under a concourse
  if(!sgb.empty){const m=new THREE.Mesh(sgb.geo(),MAT.top);scene.add(m);}
}
function generatedPlatforms(l,st,s){
  if(l.mono){const y=l.beamY(s);const fl=platTop(l,s);const p=l.path.at(s);const ang=Math.atan2(p.tz,p.tx);
    for(const sd of [-1,1]){const cx=p.x-p.tz*sd*3.0,cz=p.z+p.tx*sd*3.0;box(l.plat,0.6,2.4,'#d9dde1',cx,fl-0.6,cz,{ang});}
    box(l.plat+4,0.5,11,'#c8434a',p.x,y+2.0,p.z,{ang,col:false});const c=Math.cos(ang),sn=Math.sin(ang);
    for(const sd of [-1,1]){const ex=p.x+c*(l.plat/2)-p.tz*sd*3.0,ez=p.z+sn*(l.plat/2)+p.tx*sd*3.0;stairsDown(ex,ez,ang,fl,demH(ex+c*10,ez+sn*10),2.2);}return;}
  const pw=l.single?3:4.2;const offF=(ss,sd)=>l.path.laneOff(ss,sd)+sd*(l.car.w/2+0.1+pw/2);
  for(const sd of [-1,1]){
    for(let q=-l.plat/2;q<l.plat/2;q+=6){const a=l.path.at(s+q+3,offF(s+q+3,sd));const y=l.path.py(s+q+3);const ang=Math.atan2(a.tz,a.tx);
      const b=box(6.05,1.1,pw,'#d8d2c4',a.x,y,a.z,{ang});const ex=a.x+a.tz*sd*(pw/2-0.5),ez=a.z-a.tx*sd*(pw/2-0.5);box(6.05,0.04,0.35,'#f2d33c',ex,y+1.1,ez,{ang,col:false,cast:false});
      if(Math.abs(q)<l.plat*0.32){box(6.05,0.25,pw+0.6,'#8fa0ae',a.x,y+4.3,a.z,{ang,col:false,cast:false});}}
    for(let q=-l.plat*0.32;q<=l.plat*0.32;q+=12){const a=l.path.at(s+q,offF(s+q,sd));cyl(0.12,3.2,'#8fa0ae',a.x,l.path.py(s+q)+1.1,a.z,{cast:false});}
    for(const e of [-1,1]){const se=s+e*l.plat/2;const a=l.path.at(se,offF(se,sd));const ang=Math.atan2(a.tz,a.tx)+(e>0?0:Math.PI);const top=l.path.py(se)+1.1;const g0=demH(a.x+Math.cos(ang)*12,a.z+Math.sin(ang)*12);
      if(top-g0>0.3)stairsDown(a.x,a.z,ang,top,Math.min(g0,top-0.3),pw*0.9);}
  }
  // generated platforms are registered as platforms so the alighting search finds them
  for(const sd of [-1,1]){const a=l.path.at(s,offF(s,sd));PLATBUILT.push({x:a.x,z:a.z,line:l,top:l.path.py(s)+1.1,gen:true,ux:a.tx,uz:a.tz,a0:-l.plat/2,a1:l.plat/2,w0:-pw/2,w1:pw/2});}
}
/* underground station: platform hall + concourse, gates, stairs and street entrances */
const ENTRANCES=[];
function buildUnderground(l,st,s,hasReal){
  const p=l.path.at(s);const ux=p.tx,uz=p.tz,vx=-uz,vz=ux;const ang=Math.atan2(uz,ux);
  const py=l.path.py(s),top=py+1.1;const ground=demH(p.x,p.z);
  const lo=l.path.laneOff(s,-1),hi=l.path.laneOff(s,1);const half=l.plat/2+12;
  const reals=PLATBUILT.filter(q=>q.line===l&&Math.hypot(q.x-p.x,q.z-p.z)<l.plat/2+60);
  let wl=Math.min(lo,hi)-l.car.w/2-0.6,wr=Math.max(lo,hi)+l.car.w/2+0.6;
  for(const q of reals){if(q.b){const pp=q.b.pts;for(let i=0;i<pp.length;i+=2){const qs=(pp[i]-p.x)*vx+(pp[i+1]-p.z)*vz;wl=Math.min(wl,qs-1);wr=Math.max(wr,qs+1);}}else{const qs=(q.x-p.x)*vx+(q.z-p.z)*vz;wl=Math.min(wl,qs-3);wr=Math.max(wr,qs+3);}}
  const island=!reals.length&&Math.abs(hi-lo)>5;
  if(!reals.length){ // generate platforms
    if(island){const w=Math.abs(hi-lo)-l.car.w-0.3;const cx=p.x+vx*(lo+hi)/2,cz=p.z+vz*(lo+hi)/2;const P2=[];for(const [a,b] of [[-l.plat/2,-w/2],[l.plat/2,-w/2],[l.plat/2,w/2],[-l.plat/2,w/2]])P2.push(cx+ux*a+vx*b,cz+uz*a+vz*b);PLATS_EXTRA(P2,l,s,top);}
    else for(const sd of [-1,1]){const o=(sd>0?Math.max(lo,hi):Math.min(lo,hi))+sd*(l.car.w/2+0.1+2);const cx=p.x+vx*o,cz=p.z+vz*o;const P2=[];for(const [a,b] of [[-l.plat/2,-2],[l.plat/2,-2],[l.plat/2,2],[-l.plat/2,2]])P2.push(cx+ux*a+vx*b,cz+uz*a+vz*b);PLATS_EXTRA(P2,l,s,top);wl=Math.min(wl,o-2.6);wr=Math.max(wr,o+2.6);}
  }
  const ccx=p.x+vx*(wl+wr)/2,ccz=p.z+vz*(wl+wr)/2,hw=(wr-wl)/2;
  const y0=py-0.5,yPlatCeil=top+4.2,yc=yPlatCeil+0.4,yCeil=yc+3.6;
  const gb=new GB();const colls=[];
  // platform hall shell (inner faces) and tunnel continuing both ways
  gb.obox(ccx,ccz,ux,uz,half,hw,y0,yPlatCeil,COL.tunnel,2|4|8|16|32);
  for(const sd of [-1,1]){const tcx=ccx+ux*sd*(half+60),tcz=ccz+uz*sd*(half+60);gb.obox(tcx,tcz,ux,uz,60,hw,y0,yPlatCeil,COL.dark,2|4|8);}
  // concourse floor with stair openings
  const stairsAt=[];
  const plats=PLATBUILT.filter(q=>q.line===l&&Math.hypot(q.x-p.x,q.z-p.z)<l.plat/2+60);
  for(const q of plats){const qa=(q.x-ccx)*ux+(q.z-ccz)*uz,qv=(q.x-ccx)*vx+(q.z-ccz)*vz;stairsAt.push({a:qa-8,v:qv,w:Math.min(2.6,(q.w1-q.w0)-0.8),top:q.top});}
  const conc=new GB();
  // floor pieces: split around stair openings (openings are 3.6 m long)
  const holes=stairsAt.map(h=>({a0:h.a+8-4.2,a1:h.a+8+0.4,v0:h.v-h.w/2-0.2,v1:h.v+h.w/2+0.2}));
  const fl=[[-half,half]];
  const slab=(a0,a1,v0,v1)=>{if(a1-a0<0.2||v1-v0<0.2)return;const cx=ccx+ux*(a0+a1)/2+vx*(v0+v1)/2,cz=ccz+uz*(a0+a1)/2+vz*(v0+v1)/2;conc.obox(cx,cz,ux,uz,(a1-a0)/2,(v1-v0)/2,yc-0.4,yc,COL.tile,1|2);colls.push(addOBB(cx,cz,(a1-a0)/2,(v1-v0)/2,ang,yc-0.4,yc));};
  // simple strip decomposition across v
  const vcuts=[-hw];for(const h of holes){vcuts.push(h.v0,h.v1);}vcuts.push(hw);vcuts.sort((a,b)=>a-b);
  for(let i=0;i<vcuts.length-1;i++){const v0=vcuts[i],v1=vcuts[i+1];if(v1-v0<0.05)continue;const vm=(v0+v1)/2;const hs=holes.filter(h=>vm>h.v0&&vm<h.v1).sort((a,b)=>a.a0-b.a0);let a=-half;for(const h of hs){slab(a,h.a0,v0,v1);a=h.a1;}slab(a,half,v0,v1);}
  conc.obox(ccx,ccz,ux,uz,half,hw,yc,yCeil,COL.ceiling,1|4|8|16|32);
  // stairs platform -> concourse
  for(const h of stairsAt){const x=ccx+ux*h.a+vx*h.v,z=ccz+uz*h.a+vz*h.v;stairsGB(conc,colls,x,z,ang,yc,h.top,h.w);}
  // gates across the concourse, machines, walls
  const ga=-half+14;gatesGB(conc,colls,ccx+ux*ga,ccz+uz*ga,vx,vz,hw*2-1,yc);machinesGB(conc,colls,ccx+ux*(-half+3)+vx*(hw-0.6),ccz+uz*(-half+3)+vz*(hw-0.6),ux,uz,4,yc);
  for(const sd of [-1,1]){colls.push(addOBB(ccx+vx*sd*(hw+0.2),ccz+vz*sd*(hw+0.2),half,0.2,ang,y0,yCeil));}
  for(const sd of [-1,1]){colls.push(addOBB(ccx+ux*sd*(half+0.2),ccz+uz*sd*(half+0.2),0.2,hw,ang,yc,yCeil));}
  const m1=new THREE.Mesh(gb.geo(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));scene.add(m1);
  const m2=new THREE.Mesh(conc.geo(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));scene.add(m2);
  // lights strip
  const lg=new GB();for(let a=-half+4;a<half;a+=8){lg.obox(ccx+ux*a,ccz+uz*a,ux,uz,1.6,0.15,yCeil-0.08,yCeil-0.02,C_('#ffffff'),2);lg.obox(ccx+ux*a,ccz+uz*a,ux,uz,1.6,0.15,yPlatCeil-0.08,yPlatCeil-0.02,C_('#ffffff'),2);}
  scene.add(new THREE.Mesh(lg.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));
  const zone={cx:ccx,cz:ccz,c:Math.cos(ang),s:Math.sin(ang),hl:half+120,hw:hw+0.3,y0:y0-1,y1:yCeil+0.5,name:st[0],line:l,floorC:yc,conc:{cx:ccx+ux*(-half+5),cz:ccz+uz*(-half+5)}};
  ZONES.push(zone);INDOOR.push({cx:ccx,cz:ccz,c:zone.c,s:zone.s,hl:half,hw,y0:y0,y1:yCeil,zone:true});
  addLabel(st[0],st[1],ccx,yc+2.6,ccz,'st',l.color,120,0.5);
  // street entrances (OSM subway entrances near the station, else one above the concourse end)
  let ents=(META.entrances||[]).filter(e=>Math.hypot(e[0]-p.x,e[1]-p.z)<320);
  if(!ents.length)ents=[[ccx+ux*(-half+5)+vx*(hw+6),ccz+uz*(-half+5)+vz*(hw+6),'']];
  for(const e of ents.slice(0,6)){const g=demH(e[0],e[1]);const ea=Math.atan2(uz,ux);
    box(3.4,3,4.6,'#d8dde2',e[0],g,e[1],{ang:ea,col:false});box(3.8,0.3,5,l.color,e[0],g+3,e[1],{ang:ea,col:false});
    for(const sd of [-1,1])box(0.25,3,4.6,'#b9c0c8',e[0]+Math.cos(ea+Math.PI/2)*sd*1.6,g,e[1]+Math.sin(ea+Math.PI/2)*sd*1.6,{ang:ea});
    ENTRANCES.push({x:e[0],z:e[1],y:g,zone,name:st[0],line:l});addLabel(l.short==='ブルーライン'?'Ⓑ '+st[0]:st[0],'入口',e[0],g+5,e[1],'st',l.color,250,0.6);}
}
function PLATS_EXTRA(p,l,s,top){const n=p.length/2;const gb=new GB();const col=new THREE.Color('#d6d0c2');const y0=top-1.2;
  for(let i=0;i<n;i++){const j=(i+1)%n;const ax=p[i*2],az=p[i*2+1],bx=p[j*2],bz=p[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);const nx=dz/len,nz=-dx/len;gb.quad([ax,y0,az],[bx,y0,bz],[bx,top,bz],[ax,top,az],nx,0,nz,col);}
  gb.quad([p[0],top,p[1]],[p[2],top,p[3]],[p[4],top,p[5]],[p[6],top,p[7]],0,1,0,col);scene.add(new THREE.Mesh(gb.geo(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  const b=addPoly(p,y0,top);b.tag=0;b.plat=true;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=p[i*2];cz+=p[i*2+1];}cx/=n;cz/=n;
  const ux=(p[2]-p[0]),uz=(p[3]-p[1]);const ul=Math.hypot(ux,uz);PLATBUILT.push({x:cx,z:cz,line:l,top,b,ux:ux/ul,uz:uz/ul,a0:-ul/2,a1:ul/2,w0:-Math.hypot(p[6]-p[0],p[7]-p[1])/2,w1:Math.hypot(p[6]-p[0],p[7]-p[1])/2,under:true});}
function zoneAt(x,z,y){for(const Z of ZONES){const dx=x-Z.cx,dz=z-Z.cz;const lx=dx*Z.c+dz*Z.s,lz=-dx*Z.s+dz*Z.c;if(Math.abs(lx)<Z.hl&&Math.abs(lz)<Z.hw&&y>Z.y0-0.5&&y<Z.y1)return Z;}return null;}

/* ================= LOD ================= */
function maskPatch(mat){mat.onBeforeCompile=sh=>{sh.uniforms.uMask={value:maskTex};sh.uniforms.uRegOn=REGON;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform sampler2D uMask;uniform float uRegOn;').replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 ic=modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0);vec2 mu=(ic.xz-vec2(${X0.toFixed(1)},${Z0.toFixed(1)}))/vec2(${(CNX*CH).toFixed(1)},${(CNZ*CH).toFixed(1)});
  if(texture2D(uMask,mu).r>0.5||(uRegOn>0.5&&distance(cameraPosition.xz,ic.xz)>6500.0))gl_Position=vec4(2.0,2.0,2.0,1.0);}`);};mat.customProgramCacheKey=()=>'lodmask';return mat;}
function buildLOD(){
  const [LNX,LNZ,LG0]=META.lod;const LG=LG0*2;const items=[];
  for(let j=0;j<LNZ-1;j+=2)for(let i=0;i<LNX-1;i+=2){let a=0,ah=0;for(const [di,dj] of [[0,0],[1,0],[0,1],[1,1]]){const k=(j+dj)*LNX+i+di;const c=(LODC[k]/255)**2;a+=c;ah+=c*LODH[k];}
    if(a/4<0.06)continue;items.push([i,j,Math.sqrt(a/4),ah/a]);}
  const m=new THREE.InstancedMesh(BOX,maskPatch(new THREE.MeshLambertMaterial({color:0xffffff})),Math.max(1,items.length));const dm=new THREE.Object3D(),cc=new THREE.Color();let n=0;
  const cols=['#d9d6cc','#cfcbc0','#c7cbcf','#d6cfc4','#bdb7ae'];
  for(const [i,j,cv,hh] of items){const x=X0+(i+1)*LG0,z=Z0+(j+1)*LG0;const s=LG*cv*0.95;const h=Math.max(4,hh);
    dm.position.set(x,demH(x,z)-0.5,z);dm.scale.set(s,h,s);dm.updateMatrix();m.setMatrixAt(n,dm.matrix);m.setColorAt(n,cc.set(cols[(i*7+j*13)%cols.length]));n++;}
  m.count=n;m.frustumCulled=false;scene.add(m);LODINST.m=m;LODINST.items=items;
}

/* ================= detailed chunks ================= */
const CHUNKS=new Map();
const chunkKey=(i,j)=>i*1000+j;
const WALLH=['#f4ede0','#efe6d2','#f8f5ee','#e8dcc5','#dfe6e8','#f1e1cf','#e6ebda','#f5f0e7','#d9cbb5','#efd9ca','#dde2ee','#ebe6df'];
const WALLO=['#e6e3db','#d6dce1','#efe9de','#cfd5d5','#e2d6c5','#c2cad1','#eee5da','#dcd7cc','#b9c3cb'];
const ROOFG=['#545c68','#6f4a3a','#3f5776','#848a94','#8f5641','#4b6658','#664a37','#434c58','#2f3d52','#69707a'];
const ROOFF=['#9aa1a8','#a7a49e','#8f969c','#b2b0aa','#959089'];
const TRUNK=new THREE.CylinderGeometry(0.14,0.2,1,5).translate(0,0.5,0);
const CROWN=new THREE.IcosahedronGeometry(1,0);
/* tree crowns: clusters of leaf blobs, darker underneath and inside (cheap ambient occlusion in vertex colours) */
function blobTree(blobs,seed){const R=mulberry32(seed);const P=[],N=[],C=[];let y0=1e9,y1=-1e9;const gs=[];
  for(const [x,y,z,r] of blobs){const g=new THREE.IcosahedronGeometry(r,isTouch?1:2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+0.10*Math.sin(a*7/r+seed)*Math.sin(b*6/r+z)*Math.sin(c*8/r+x);const n=g.attributes.normal;n.setXYZ(i,a/r,b/r,c/r);p.setXYZ(i,a*k+x,b*k+y,c*k+z);}gs.push(g);for(let i=0;i<p.count;i++){y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i));}}
  for(const g of gs){const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));const h=(p.getY(i)-y0)/(y1-y0);const out=Math.max(0,n.getX(i)*p.getX(i)+n.getY(i)*p.getY(i)+n.getZ(i)*p.getZ(i))/1.2;const v=clamp(0.5+0.45*h+0.18*Math.min(1,out),0.4,1.15);C.push(v,v*1.02,v*0.95);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g;}
const BROADG=blobTree([[0,0,0,0.75],[0.55,0.15,0.2,0.55],[-0.5,0.1,-0.25,0.55],[0.1,0.45,-0.45,0.5],[-0.2,0.5,0.45,0.5],[0.05,0.75,0,0.42],[0.35,-0.25,-0.4,0.42]],11);
const KEYAKIG=blobTree([[0,-0.3,0,0.45],[0.55,0.25,0,0.5],[-0.55,0.25,0.1,0.5],[0.1,0.3,0.6,0.48],[-0.1,0.3,-0.6,0.48],[0,0.65,0,0.55],[0.45,0.65,0.4,0.38],[-0.45,0.6,-0.35,0.38]],23);
const CONIFERG=(()=>{const gs=[];for(let k=0;k<4;k++){const g=new THREE.ConeGeometry(0.95-k*0.2,0.9,9,1).translate(0,-0.6+k*0.5,0);gs.push(g);}const m=mergeGeos(gs);const p=m.attributes.position;const c=[];let y0=1e9,y1=-1e9;for(let i=0;i<p.count;i++){y0=Math.min(y0,p.getY(i));y1=Math.max(y1,p.getY(i));}for(let i=0;i<p.count;i++){const v=0.55+0.5*(p.getY(i)-y0)/(y1-y0);c.push(v,v,v);}m.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return m;})();
const PINEC=mergeGeos([new THREE.IcosahedronGeometry(1,0).scale(1.6,0.45,1.6),new THREE.IcosahedronGeometry(1,0).scale(1.1,0.4,1.1).translate(0.7,0.7,0.3),new THREE.IcosahedronGeometry(1,0).scale(0.9,0.35,0.9).translate(-0.6,1.1,-0.2)]);
const PALMC=(()=>{const l=[];for(let k=0;k<9;k++){const g=new THREE.BoxGeometry(3.8,0.08,0.8).translate(1.9,0,0);g.rotateZ(-0.5);g.rotateY(k/9*Math.PI*2);l.push(g);}return mergeGeos(l);})();
const DESKG=mergeGeos([new THREE.BoxGeometry(0.62,0.04,0.45).translate(0,0.72,0),new THREE.BoxGeometry(0.05,0.7,0.05).translate(-0.27,0.35,-0.19),new THREE.BoxGeometry(0.05,0.7,0.05).translate(0.27,0.35,-0.19),new THREE.BoxGeometry(0.05,0.7,0.05).translate(-0.27,0.35,0.19),new THREE.BoxGeometry(0.05,0.7,0.05).translate(0.27,0.35,0.19),new THREE.BoxGeometry(0.4,0.04,0.38).translate(0,0.44,0.5),new THREE.BoxGeometry(0.4,0.42,0.04).translate(0,0.65,0.7)]);
/* street furniture: 電柱 with wires on the side streets, street lights on the main roads */
const PROPS={pole:[],light:[]};
const POLEG=mergeGeos([new THREE.CylinderGeometry(0.13,0.19,10.5,7).translate(0,5.25,0),new THREE.BoxGeometry(0.12,0.12,1.9).translate(0,9.6,0),new THREE.BoxGeometry(0.12,0.12,1.4).translate(0,8.7,0),new THREE.CylinderGeometry(0.28,0.28,0.9,8).translate(0.35,7.6,0)]);
const LIGHTG=mergeGeos([new THREE.CylinderGeometry(0.08,0.12,8,6).translate(0,4,0),new THREE.BoxGeometry(1.8,0.1,0.1).translate(0.9,7.9,0)]);
const LAMPG=new THREE.BoxGeometry(0.7,0.18,0.32).translate(1.75,7.78,0);
const LAMPMAT=new THREE.MeshLambertMaterial({color:'#f4f1e6',emissive:'#ffe7b0',emissiveIntensity:0});WINMATS.push(LAMPMAT);
const WIREMAT=new THREE.MeshBasicMaterial({color:'#2b2f33'});
function buildProps(grp,PR){const dm=new THREE.Object3D();
  if(PR.pole.length){const im=new THREE.InstancedMesh(POLEG,M('#a7a59f'),PR.pole.length);const wg=new GB();
    PR.pole.forEach((p,i)=>{dm.position.set(p[0],p[1]-0.2,p[2]);dm.rotation.set(0,-p[3],0);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);
      const q=PR.pole[i+1];if(q&&q[4]===p[4]&&Math.hypot(q[0]-p[0],q[2]-p[2])<45){for(const [h,o] of [[9.55,-0.8],[9.55,0.8],[8.65,0]]){const c=Math.cos(p[3]),s=Math.sin(p[3]);const ax=p[0]-s*o,az=p[2]+c*o,bx=q[0]-s*o,bz=q[2]+c*o;const ya=p[1]+h,yb=q[1]+h;const mx=(ax+bx)/2,mz=(az+bz)/2,my=(ya+yb)/2-0.35;
        for(const [A,B,ay,by] of [[[ax,az],[mx,mz],ya,my],[[mx,mz],[bx,bz],my,yb]])wg.quad([A[0],ay,A[1]],[B[0],by,B[1]],[B[0],by-0.035,B[1]],[A[0],ay-0.035,A[1]],0,0,1,_col.set('#2b2f33'));}}});
    im.castShadow=true;im.computeBoundingSphere();grp.add(im);if(!wg.empty){const m=new THREE.Mesh(wg.geo(),new THREE.MeshBasicMaterial({color:'#2b2f33',side:THREE.DoubleSide}));grp.add(m);}}
  if(PR.light.length){const im=new THREE.InstancedMesh(LIGHTG,M('#8e979e'),PR.light.length),il=new THREE.InstancedMesh(LAMPG,LAMPMAT,PR.light.length);
    PR.light.forEach((p,i)=>{dm.position.set(p[0],p[1]-0.1,p[2]);dm.rotation.set(0,-p[3],0);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);il.setMatrixAt(i,dm.matrix);});
    im.castShadow=true;im.computeBoundingSphere();il.computeBoundingSphere();grp.add(im);grp.add(il);}}
const SHARED=new Set([TRUNK,CROWN,PINEC,PALMC,DESKG,POLEG,LIGHTG,LAMPG,BROADG,KEYAKIG,CONIFERG]);
function nearLineY(x,z,r){const b=lineYAt(x,z,r);return b?b.y:null;}
const TERRAINMAT=new THREE.MeshLambertMaterial({vertexColors:true});
const INMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
INMAT.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*0.45;');};INMAT.customProgramCacheKey=()=>'inmat';
function buildChunk(ci,cj){
  const cx0=X0+ci*CH,cz0=Z0+cj*CH;const grp=new THREE.Group();const colls=[];const indoor=[];const ci2=CIDX[cj*CNX+ci];
  rand=mulberry32(ci*7919+cj*104729+11);
  const step=isTouch?10:5,n=Math.round(CH/step);
  const geo=new THREE.PlaneGeometry(CH,CH,n,n);geo.rotateX(-Math.PI/2);geo.translate(cx0+CH/2,0,cz0+CH/2);
  const pos=geo.attributes.position,cnt=pos.count,col=new Float32Array(cnt*3),H=new Float32Array(cnt);
  for(let i=0;i<cnt;i++){H[i]=heightAt(pos.getX(i),pos.getZ(i));pos.setY(i,H[i]);}
  for(let i=0;i<cnt;i++){const x=pos.getX(i),z=pos.getZ(i),h=H[i];const ix=i%(n+1),iz=Math.floor(i/(n+1));
    const hr=H[i+(ix<n?1:-1)],hd=H[i+(iz<n?n+1:-(n+1))];const slope=Math.max(Math.abs(hr-h),Math.abs(hd-h))/step;
    const k=ci2*N1*N1+Math.round((z-cz0)/GS)*N1+Math.round((x-cx0)/GS);const c=groundColorAt(k,x,z,h,slope);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
  const pls=placesNearRect(cx0,cz0,cx0+CH,cz0+CH);const blk=cityBlock(ci,cj);const cityB=CITY_IDX.size?cityChunkBuildings(ci,cj):[];CUR_OCC=buildOcc(ci,cj,cityB);
  const tm=new THREE.Mesh(geo,(pls.length||blk)?photoMat(pls,'ground',blk):TERRAINMAT);tm.receiveShadow=true;grp.add(tm);
  {const wb=new GB();const base=ci2*N1*N1;
    for(let j=0;j<N1-1;j++)for(let i=0;i<N1-1;i++){const k=base+j*N1+i;if(!(LCC8[k]===1&&DEMC[k]>0))continue;const y=DEMC[k]*0.2;const x=cx0+i*GS-GS/2,z=cz0+j*GS-GS/2;wb.quad([x,y,z],[x+GS,y,z],[x+GS,y,z+GS],[x,y,z+GS],0,1,0,_col.set('#ffffff'));}
    if(!wb.empty){const wm=new THREE.Mesh(wb.geo(),MAT.water);wm.receiveShadow=true;grp.add(wm);}}
  {const rb=new GB();const rl=ROADCH.get(cj*CNX+ci)||[];
    for(const ri of rl){const r=ROADS[ri];if(r.fl&2)continue;const P=r.path;const cc=_col2.set(RCOL[r.c]);const yoff=0.22-r.c*0.015;const hw=r.w/2;const segs=P.segs;
      for(let si=0;si<segs.length;si++){const g=segs[si];const mx=g.x+g.dx/2,mz=g.z+g.dz/2;if(mx<cx0||mx>=cx0+CH||mz<cz0||mz>=cz0+CH)continue;if(HOLES.length&&inHole(mx,mz,1))continue;
        const nseg=Math.max(1,Math.ceil(g.len/5));const prev=segs[si-1],next=segs[si+1];
        const nrm=(a,b)=>{if(!a)return[-b.tz,b.tx];if(!b)return[-a.tz,a.tx];let nx=-(a.tz+b.tz),nz=a.tx+b.tx;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const dot=nx*(-b.tz)+nz*b.tx;const k=1/Math.max(0.5,dot);return[nx*k,nz*k];};
        const n0=nrm(prev,g),n1=nrm(g,next);let lastL=null,lastR=null;
        for(let t=0;t<=nseg;t++){const f=t/nseg;const s=g.s+g.len*f;const x=g.x+g.dx*f,z=g.z+g.dz*f;const nx=lerp(n0[0],n1[0],f),nz=lerp(n0[1],n1[1],f);
          const lx=x+nx*hw,lz=z+nz*hw,rx=x-nx*hw,rz=z-nz*hw;let yl,yr;
          if(r.fl&1){yl=yr=r.path.py(s);}else{yl=demH(lx,lz)+yoff;yr=demH(rx,rz)+yoff;const yc=demH(x,z)+yoff;yl=Math.max(yl,yc-0.4);yr=Math.max(yr,yc-0.4);}
          const Lp=[lx,yl,lz],Rp=[rx,yr,rz];if(lastL){rb.tri(lastL,lastR,Rp,0,1,0,cc);rb.tri(lastL,Rp,Lp,0,1,0,cc);}lastL=Lp;lastR=Rp;}
        if(r.c>=2&&r.c<=6&&!(r.fl&1)){ // sidewalks with a curb on the busier streets, and poles along them
          const sw=r.c<=3?2.6:r.c<=4?1.8:0;const ycf=(x,z)=>demH(x,z)+yoff;
          if(sw>0)for(const sd of [1,-1]){const a0=[g.x+n0[0]*hw*sd,g.z+n0[1]*hw*sd],a1=[g.x+g.dx+n1[0]*hw*sd,g.z+g.dz+n1[1]*hw*sd],b0=[g.x+n0[0]*(hw+sw)*sd,g.z+n0[1]*(hw+sw)*sd],b1=[g.x+g.dx+n1[0]*(hw+sw)*sd,g.z+g.dz+n1[1]*(hw+sw)*sd];
            const ya0=ycf(a0[0],a0[1]),ya1=ycf(a1[0],a1[1]);const yb0=Math.max(ycf(b0[0],b0[1]),ya0)+0.15,yb1=Math.max(ycf(b1[0],b1[1]),ya1)+0.15;
            rb.quad([a0[0],ya0+0.15,a0[1]],[a1[0],ya1+0.15,a1[1]],[b1[0],yb1,b1[1]],[b0[0],yb0,b0[1]],0,1,0,_col.set('#b8b3a8'));
            rb.quad([a0[0],ya0-0.05,a0[1]],[a1[0],ya1-0.05,a1[1]],[a1[0],ya1+0.15,a1[1]],[a0[0],ya0+0.15,a0[1]],-g.tz*sd,0,g.tx*sd,_col.set('#d9d6cf'));}
          const k0=hashf(ri*31+7);const every=r.c>=5?32:28;
          for(let s=Math.ceil((g.s+every*k0)/every)*every-every*k0;s<g.s+g.len;s+=every){if(s<g.s)continue;const q=P.at(s);
            if(r.c>=5){const sd=k0<0.5?1:-1;const x=q.x-q.tz*sd*(hw+0.5),z=q.z+q.tx*sd*(hw+0.5);if(HOLES.length&&inHole(x,z))continue;PROPS.pole.push([x,demH(x,z),z,Math.atan2(q.tz,q.tx),ri]);}
            else for(const sd of [1,-1]){const x=q.x-q.tz*sd*(hw+sw*0.8+0.3),z=q.z+q.tx*sd*(hw+sw*0.8+0.3);if(HOLES.length&&inHole(x,z))continue;PROPS.light.push([x,demH(x,z),z,Math.atan2(q.tz,q.tx)+(sd>0?Math.PI/2:-Math.PI/2)]);}}}
        // zebra crossings and stop lines where this street meets two or more others
        if(r.c<=5&&!(r.fl&3)&&(si===0||si===segs.length-1)){const n2=r.pts.length/2;for(const [e,pi] of [[0,0],[1,n2-1]]){if((e===0)!==(si===0))continue;if(segs.length===1&&e===1&&si!==0)continue;
          const jk=JUNC.get(jkey(r.pts[pi*2],r.pts[pi*2+1]));if(!jk||jk.length<3)continue;let maxw=0;for(const o of jk)if(o!==ri)maxw=Math.max(maxw,ROADS[o].w);
          const dir=e===0?[g.tx,g.tz]:[-g.tx,-g.tz];const ox=r.pts[pi*2],oz=r.pts[pi*2+1];const d0=maxw/2+1.2;if(g.len<d0+6)continue;const nx=-dir[1],nz=dir[0];const zc=_col.set('#f1eee6');
          for(let k=-hw+0.3;k<hw-0.3;k+=0.9){const a0=k,a1=Math.min(k+0.45,hw-0.3);const P4=[[a0,d0],[a1,d0],[a1,d0+3],[a0,d0+3]].map(([u,v])=>{const x=ox+nx*u+dir[0]*v,z=oz+nz*u+dir[1]*v;return[x,demH(x,z)+yoff+0.03,z];});rb.quad(P4[0],P4[1],P4[2],P4[3],0,1,0,zc);}
          const sl=[[0,d0+4.2],[hw-0.3,d0+4.2],[hw-0.3,d0+4.65],[0,d0+4.65]].map(([u,v])=>{const x=ox+nx*u*(e===0?-1:-1)+dir[0]*v,z=oz+nz*u*(e===0?-1:-1)+dir[1]*v;return[x,demH(x,z)+yoff+0.03,z];});rb.quad(sl[0],sl[1],sl[2],sl[3],0,1,0,zc);}}
        if(r.c<=3&&!(r.fl&1)){const wc=_col.set('#eeeadc');for(let s=g.s;s<g.s+g.len-3;s+=8){const p0=P.at(s),p1=P.at(Math.min(s+4,g.s+g.len));const nx=-g.tz*0.12,nz=g.tx*0.12;const y0=demH(p0.x,p0.z)+yoff+0.02,y1=demH(p1.x,p1.z)+yoff+0.02;
            rb.tri([p0.x+nx,y0,p0.z+nz],[p1.x+nx,y1,p1.z+nz],[p1.x-nx,y1,p1.z-nz],0,1,0,wc);rb.tri([p0.x+nx,y0,p0.z+nz],[p1.x-nx,y1,p1.z-nz],[p0.x-nx,y0,p0.z-nz],0,1,0,wc);}}
        if(r.fl&1&&r.c<=7){const rc=_col.set('#d8d4ca');for(const sd of [1,-1]){const ax=g.x+n0[0]*hw*sd,az=g.z+n0[1]*hw*sd,bx=g.x+g.dx+n1[0]*hw*sd,bz=g.z+g.dz+n1[1]*hw*sd;const ya=r.path.py(g.s),yb=r.path.py(g.s+g.len);
            rb.quad([ax,ya-0.9,az],[bx,yb-0.9,bz],[bx,yb+1.0,bz],[ax,ya+1.0,az],-g.tz*sd,0,g.tx*sd,rc);rb.quad([ax,ya-0.9,az],[ax,ya+1.0,az],[bx,yb+1.0,bz],[bx,yb-0.9,bz],g.tz*sd,0,-g.tx*sd,rc);}}}}
    buildTracksInto(rb,ci,cj);
    buildProps(grp,PROPS);PROPS.pole.length=0;PROPS.light.length=0;
    if(!rb.empty){const m=new THREE.Mesh(rb.geo(),MAT.road);m.receiveShadow=true;grp.add(m);}}
  const wH=new GB(),wO=new GB(),tops=new GB(),gh=new GB(),inn=new GB(),proof=new GB(),fac=new GB(),glass=new GB();const desks=[];
  {const v=new DataView(BLDS.buffer,BLDS.byteOffset,BLDS.byteLength);let o=BOFFS[ci2];const end=BOFFS[ci2+1];let bi=0;
    while(o<end){const nn=v.getUint8(o),fl=v.getUint8(o+1),h=v.getUint16(o+2,true)/10,minh=v.getUint8(o+4);let x=v.getInt16(o+5,true),z=v.getInt16(o+7,true);const sk=v.getInt16(o+9,true),kind=v.getUint8(o+11);o+=12;
      const pts=new Float32Array(nn*2);pts[0]=cx0+x/4;pts[1]=cz0+z/4;for(let i=1;i<nn;i++){x+=v.getInt8(o);z+=v.getInt8(o+1);o+=2;pts[i*2]=cx0+x/4;pts[i*2+1]=cz0+z/4;}
      bi++;addBuilding(pts,h,minh,fl&3,kind,hashf(ci2*100003+bi),sk,{wH,wO,tops,gh,inn,desks,colls,indoor,fac});}
    for(const b of PLB.get(cj*CNX+ci)||[])addPlateau(b,{wH,wO,tops,gh,inn,desks,colls,indoor,proof,fac,glass});
    for(const b of cityB)addPlateau(b,{wH,wO,tops,gh,inn,desks,colls,indoor,proof,fac,glass});CUR_OCC=null;}
  if(!wH.empty){const m=new THREE.Mesh(wH.geo(),MAT.wallH);m.castShadow=true;m.receiveShadow=true;grp.add(m);}
  if(!wO.empty){const m=new THREE.Mesh(wO.geo(),MAT.wallO);m.castShadow=true;m.receiveShadow=true;grp.add(m);}
  if(!tops.empty){const m=new THREE.Mesh(tops.geo(),MAT.top);m.castShadow=true;m.receiveShadow=true;grp.add(m);}
  if(!glass.empty){const m=new THREE.Mesh(glass.geo(),GLASSMAT);m.renderOrder=3;grp.add(m);}
  if(!fac.empty){const m=new THREE.Mesh(fac.geo(),facadeMat());m.castShadow=true;m.receiveShadow=true;grp.add(m);}
  if(!proof.empty){const m=new THREE.Mesh(proof.geo(),(pls.length||blk)?photoMat(pls,'roof',blk):MAT.top);m.castShadow=true;m.receiveShadow=true;grp.add(m);}
  if(!gh.empty){const m=new THREE.Mesh(gh.geo(),MAT.green);grp.add(m);}
  if(!inn.empty){const m=new THREE.Mesh(inn.geo(),INMAT);m.receiveShadow=true;grp.add(m);}
  if(desks.length){const dm=new THREE.Object3D();const im=new THREE.InstancedMesh(DESKG,M('#c49a6c'),desks.length);desks.forEach((d,i)=>{dm.position.set(d[0],d[1],d[2]);dm.rotation.set(0,-d[3],0);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});im.computeBoundingSphere();grp.add(im);}
  const L2={round:[],autumn:[],pine:[],palm:[]};
  if(CITY_POI.size)buildCityFurniture(grp,ci,cj,cityB.concat(PLB.get(cj*CNX+ci)||[]),L2);
  for(let z=cz0+3;z<cz0+CH;z+=8)for(let x=cx0+3;x<cx0+CH;x+=8){const px=x+rr(-3,3),pz=z+rr(-3,3);const c=lcAt(px,pz);let p=0;
    if(c===2)p=0.8;else if(c===3)p=0.12;else if(c===10)p=0.3;else if(c===11)p=0.06;else if(c===0)p=0.035;else if(c===7)p=0.04;
    if(pls.length&&photoAt(px,pz)>0.5)p*=0.5;if(HOLES.length&&inHole(px,pz,2))continue;if(rand()>=p)continue;const h=heightAt(px,pz);if(h<0.4)continue;
    let blocked=false;for(const b of collNear(px,pz)){if(insideColl(b,px,pz,1.2)){blocked=true;break;}}if(blocked)continue;
    const fn=FIDX.nearest(px,pz);if(fn){let nr=false;for(const v of fn.values())if(Math.sqrt(v.d2)<v.data.half+2)nr=true;if(nr)continue;}
    const coastD=coastZ(px)-pz;const kind=(c===2&&coastD<900&&coastD>0)?'pine':(rand()<0.02?'autumn':'round');L2[kind].push({x:px,y:h,z:pz,s:rr(0.8,1.3)*(c===0?0.8:1)});}
  for(const p of PALMS){if(p[0]>=cx0&&p[0]<cx0+CH&&p[2]>=cz0&&p[2]<cz0+CH)L2.palm.push({x:p[0],y:p[1],z:p[2],s:1});}
  buildTreesInto(grp,L2);
  for(const z of indoor)INDOOR.push(z);
  scene.add(grp);
  return{grp,colls,ci,cj,indoor};
}
const KIND_WALL={5:'#c8432f',3:'#c8d0d6',4:'#ece4d2',8:'#eef4f2',11:'#e7e2d6'};
function rectOf(pts){const n=pts.length/2;let bi=0,bl=0;for(let i=0;i<n;i++){const j=(i+1)%n;const l=Math.hypot(pts[j*2]-pts[i*2],pts[j*2+1]-pts[i*2+1]);if(l>bl){bl=l;bi=i;}}
  const j=(bi+1)%n;let ux=pts[j*2]-pts[bi*2],uz=pts[j*2+1]-pts[bi*2+1];const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=pts[i*2];cz+=pts[i*2+1];}cx/=n;cz/=n;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let i=0;i<n;i++){const a=(pts[i*2]-cx)*ux+(pts[i*2+1]-cz)*uz,b=-(pts[i*2]-cx)*uz+(pts[i*2+1]-cz)*ux;a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);}
  const mx=(a0+a1)/2,mb=(b0+b1)/2;return{cx:cx+ux*mx-uz*mb,cz:cz+uz*mx+ux*mb,ux,uz,hu:(a1-a0)/2,hv:(b1-b0)/2};}
function addBuilding(pts,h,minh,roofT,kind,r,sk,G){
  const n=pts.length/2;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=pts[i*2];cz+=pts[i*2+1];}cx/=n;cz/=n;
  for(const e of EXCL){if(e[2]>0&&Math.hypot(cx-e[0],cz-e[1])<e[2])return;}if(BLD_CLEAR.length&&inClear(cx,cz))return;
  let gmin=1e9,gmax=-1e9;for(let i=0;i<n;i++){const g=demH(pts[i*2],pts[i*2+1]);gmin=Math.min(gmin,g);gmax=Math.max(gmax,g);}
  if(gmin<-0.5)return;
  let y0=gmin-0.3,y1=gmin+h;
  let ly=null;for(let i=0;i<n&&ly===null;i++)ly=nearLineY(pts[i*2],pts[i*2+1],5);if(ly===null)ly=nearLineY(cx,cz,5);
  const lyB=lineYAt(cx,cz,40);if(ly!==null&&lyB&&lyB.fl===2)ly=null; // tracks underground: building stays on the street
  if(CUR_OCC&&ly===null&&occAt(CUR_OCC,cx,cz))return; // PLATEAU has this building (station buildings over the tracks stay OSM: they carry the stairs)
  if(minh>0)y0=gmin+minh;
  if(ly!==null){if(kind===7||roofT===2){y0=ly+4.6;y1=y0+0.5;}else{const area=Math.abs(polyArea(pts));if(area>120){buildConcourse(pts,ly,gmin,h,r,G);return;}y0=Math.max(y0,ly+6.8);y1=Math.max(y1,y0+5);}}
  if(roofT===2||kind===7){y0=Math.max(y0,y1-0.6);}
  if(sk>=0&&(kind===4||kind===11)){const R=rectOf(pts);if(R.hv>=4&&R.hu>=8&&R.hu*R.hv*4<6000){if(kind===11||(R.hu<26&&R.hv>11&&h<16&&R.hu/R.hv<2.2&&r<0.35)){buildGym(R,gmin,h,G);return;}buildSchool(R,gmin,h,G,sk);return;}}
  const office=h>=10.5||kind===2||kind===3||kind===4||kind===10;
  if(kind!==8){const area=Math.abs(polyArea(pts));const sty=facadeStyle(0,y1-y0,area,r,kind);const sh0=office?3.4:2.9;const nst=Math.max(1,Math.round((y1-y0)/sh0));
    const pal=office?WALLO:WALLH;const wc=_col.set(KIND_WALL[kind]||pal[Math.floor(r*pal.length)]).lerp(_col2.set('#ffffff'),0.45).clone();facadeWalls(G.fac,pts,y0,y1,wc,sty,(y1-y0)/nst);}
  else{const wall=_col.set('#eef4f2');const U=CELLH.w*CELLH.cols,V=CELLH.h*CELLH.rows;let per=0;
  for(let i=0;i<n;i++){const j=(i+1)%n;const ax=pts[i*2],az=pts[i*2+1],bx=pts[j*2],bz=pts[j*2+1];const dx=bx-ax,dz=bz-az;const len=Math.hypot(dx,dz);if(len<0.05)continue;
    const nx=dz/len,nz=-dx/len;const u0=per/U,u1=(per+len)/U;const v1=(y1-y0)/V;per+=len;
    G.gh.tri([ax,y0,az],[bx,y0,bz],[bx,y1,bz],nx,0,nz,wall,[u0,0],[u1,0],[u1,v1]);G.gh.tri([ax,y0,az],[bx,y1,bz],[ax,y1,az],nx,0,nz,wall,[u0,0],[u1,v1],[u0,v1]);}}
  if(roofT===1){roofOn(pts,cx,cz,y1,kind,r,G.tops);}
  else{const tris=tri2(pts);const tc=_col2.set(kind===8?'#eef4f2':ROOFF[Math.floor(r*991)%ROOFF.length]);
    for(const t of tris){const a=t[0],b=t[1],c=t[2];(kind===8?G.gh:G.tops).tri([pts[a*2],y1,pts[a*2+1]],[pts[b*2],y1,pts[b*2+1]],[pts[c*2],y1,pts[c*2+1]],0,1,0,tc);}
    if(roofT===2||kind===7){for(const t of tris){const a=t[0],b=t[1],c=t[2];G.tops.tri([pts[a*2],y0,pts[a*2+1]],[pts[b*2],y0,pts[b*2+1]],[pts[c*2],y0,pts[c*2+1]],0,-1,0,tc);}}}
  G.colls.push(addPoly(pts,y0,y1+(roofT===1?0.6:0)));
}
function polyArea(p){let a=0;const n=p.length/2;for(let i=0;i<n;i++){const j=(i+1)%n;a+=p[i*2]*p[j*2+1]-p[j*2]*p[i*2+1];}return a/2;}
function tri2(pts,holes=[]){const contour=[];const n=pts.length/2;for(let i=0;i<n;i++)contour.push(new THREE.Vector2(pts[i*2],pts[i*2+1]));const hs=holes.map(h=>h.map(q=>new THREE.Vector2(q[0],q[1])));
  try{const t=THREE.ShapeUtils.triangulateShape(contour,hs);if(!hs.length)return t;const all=[...contour,...hs.flat()];return t.map(tr=>tr.map(i=>i)).map(tr=>({all,tr}));}catch(e){return[];}}
function roofOn(pts,cx,cz,y1,kind,r,tops){const n=pts.length/2;
  let bi=0,bl=0;for(let i=0;i<n;i++){const j=(i+1)%n;const l=Math.hypot(pts[j*2]-pts[i*2],pts[j*2+1]-pts[i*2+1]);if(l>bl){bl=l;bi=i;}}
  const j=(bi+1)%n;let ux=pts[j*2]-pts[bi*2],uz=pts[j*2+1]-pts[bi*2+1];const ul=Math.hypot(ux,uz);ux/=ul;uz/=ul;const vx=-uz,vz=ux;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let i=0;i<n;i++){const px=pts[i*2]-cx,pz=pts[i*2+1]-cz;const a=px*ux+pz*uz,b=px*vx+pz*vz;a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);}
  const la=a1-a0,lb=b1-b0;const ov=0.35;a0-=ov;a1+=ov;b0-=ov;b1+=ov;const ac=(a0+a1)/2,bc=(b0+b1)/2;const rh=Math.min(Math.min(la,lb)*0.38,3.6);
  const W=(a,b,y)=>[cx+ux*a+vx*b,y,cz+uz*a+vz*b];const rc=_col2.set(kind===5?'#3c4a44':ROOFG[Math.floor(r*997)%ROOFG.length]);const hip=r>0.55;
  if(la>=lb){const ra0=hip?a0+Math.min(lb/2,la/3):a0,ra1=hip?a1-Math.min(lb/2,la/3):a1;const A=W(a0,b0,y1),B=W(a1,b0,y1),C=W(a1,b1,y1),D=W(a0,b1,y1),E=W(ra0,bc,y1+rh),F=W(ra1,bc,y1+rh);
    tops.tri(A,B,F,0,1,0,rc);tops.tri(A,F,E,0,1,0,rc);tops.tri(D,E,F,0,1,0,rc);tops.tri(D,F,C,0,1,0,rc);tops.tri(A,E,D,0,1,0,rc);tops.tri(B,C,F,0,1,0,rc);}
  else{const rb0=hip?b0+Math.min(la/2,lb/3):b0,rb1=hip?b1-Math.min(la/2,lb/3):b1;const A=W(a0,b0,y1),B=W(a1,b0,y1),C=W(a1,b1,y1),D=W(a0,b1,y1),E=W(ac,rb0,y1+rh),F=W(ac,rb1,y1+rh);
    tops.tri(A,D,F,0,1,0,rc);tops.tri(A,F,E,0,1,0,rc);tops.tri(B,E,F,0,1,0,rc);tops.tri(B,F,C,0,1,0,rc);tops.tri(A,E,B,0,1,0,rc);tops.tri(D,C,F,0,1,0,rc);}}
/* wall segment with a window texture outside and plain inside, gaps given as [from,to] along the edge */
function wallSeg(G,ax,az,bx,bz,y0,y1,gaps,office,colOut,colIn,colls,thick=0.25){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)return;const tx=dx/len,tz=dz/len,nx=tz,nz=-tx;const cw=office?CELLO:CELLH;const U=cw.w*cw.cols,V=cw.h*cw.rows;
  const pieces=[];let a=0;for(const g of (gaps||[]).slice().sort((p,q)=>p[0]-q[0])){if(g[0]>a)pieces.push([a,Math.min(g[0],len),0]);pieces.push([Math.max(0,g[0]),Math.min(len,g[1]),g[2]||2.4]);a=g[1];}if(a<len)pieces.push([a,len,0]);
  for(const [s0,s1,gh] of pieces){if(s1-s0<0.02)continue;const P0=[ax+tx*s0,az+tz*s0],P1=[ax+tx*s1,az+tz*s1];const yb=gh>0?y0+gh:y0;if(yb>=y1)continue;
    const wb=office?G.wO:G.wH;wb.tri([P0[0],yb,P0[1]],[P1[0],yb,P1[1]],[P1[0],y1,P1[1]],nx,0,nz,colOut,[s0/U,yb/V],[s1/U,yb/V],[s1/U,y1/V]);wb.tri([P0[0],yb,P0[1]],[P1[0],y1,P1[1]],[P0[0],y1,P0[1]],nx,0,nz,colOut,[s0/U,yb/V],[s1/U,y1/V],[s0/U,y1/V]);
    const ix=-nx*thick,iz=-nz*thick;G.inn.quad([P0[0]+ix,yb,P0[1]+iz],[P1[0]+ix,yb,P1[1]+iz],[P1[0]+ix,y1,P1[1]+iz],[P0[0]+ix,y1,P0[1]+iz],-nx,0,-nz,colIn);
    if(colls){const mx=(P0[0]+P1[0])/2+ix/2,mz=(P0[1]+P1[1])/2+iz/2;colls.push(addOBB(mx,mz,(s1-s0)/2,thick/2+0.05,Math.atan2(tz,tx),yb,y1));}}
}
/* over-track concourse (橋上駅舎): hollow hall with gates, stairs down to each platform and to the street */
function buildConcourse(pts,ly,gmin,h,r,G){
  const n=pts.length/2;let cx=0,cz=0;for(let i=0;i<n;i++){cx+=pts[i*2];cz+=pts[i*2+1];}cx/=n;cz/=n;
  const fy=ly+6.8,ft=fy+0.4,yTop=ft+Math.max(4.0,Math.min(h-6.8,8));
  const lb=lineYAt(cx,cz,60);let line=null,ls=0,bd=1e9;for(const k in LINES){const l=LINES[k];if(l.mono)continue;const q=l.path.near(cx,cz);if(q.d<bd){bd=q.d;line=l;ls=q.s;}}
  const lp=line.path.at(ls);const tx=lp.tx,tz=lp.tz;
  // platforms under this concourse → stair openings
  const holes=[];const stairs=[];
  for(const q of PLATBUILT){if(q.under)continue;if(Math.abs(q.top-(ly+1.1))>3)continue;
    const pa=(cx-q.x)*q.ux+(cz-q.z)*q.uz;if(pa<q.a0-2||pa>q.a1+2)continue;const pw=(-(cx-q.x)*q.uz+(cz-q.z)*q.ux);
    // is the platform centre line inside the concourse footprint near this point?
    const px=q.x+q.ux*pa+(-q.uz)*((q.w0+q.w1)/2),pz=q.z+q.uz*pa+q.ux*((q.w0+q.w1)/2);if(!inPolyF(px,pz,pts))continue;
    const w=Math.min(2.6,(q.w1-q.w0)-1.2);if(w<1.2)continue;const runL=Math.ceil((ft-q.top)/0.28)*0.42;
    // stair climbs along the platform towards the concourse point (px,pz)
    const sx=px-q.ux*runL,sz=pz-q.uz*runL;stairs.push({x:sx,z:sz,ang:Math.atan2(q.uz,q.ux),bot:q.top,w,q});
    const hx0=px-q.ux*3.6,hz0=pz-q.uz*3.6;const vx=-q.uz,vz=q.ux;
    holes.push([[hx0+vx*(w/2+0.2),hz0+vz*(w/2+0.2)],[px+q.ux*0.3+vx*(w/2+0.2),pz+q.uz*0.3+vz*(w/2+0.2)],[px+q.ux*0.3-vx*(w/2+0.2),pz+q.uz*0.3-vz*(w/2+0.2)],[hx0-vx*(w/2+0.2),hz0-vz*(w/2+0.2)]]);}
  // floor with holes
  {const contour=[];for(let i=0;i<n;i++)contour.push(new THREE.Vector2(pts[i*2],pts[i*2+1]));const hs=holes.map(h=>h.map(q=>new THREE.Vector2(q[0],q[1])));let tris=[];try{tris=THREE.ShapeUtils.triangulateShape(contour,hs);}catch(e){}
    const all=[...contour,...hs.flat()];for(const t of tris){const A=all[t[0]],B=all[t[1]],C=all[t[2]];G.inn.tri([A.x,ft,A.y],[B.x,ft,B.y],[C.x,ft,C.y],0,1,0,COL.tile);G.tops.tri([A.x,fy,A.y],[B.x,fy,B.y],[C.x,fy,C.y],0,-1,0,COL.floor);}
    const b=addPoly(pts,fy,ft);b.holes=holes;G.colls.push(b);}
  // walls with doors on edges facing away from the tracks
  const edges=[];for(let i=0;i<n;i++){const j=(i+1)%n;const ax=pts[i*2],az=pts[i*2+1],bx=pts[j*2],bz=pts[j*2+1];const mx=(ax+bx)/2,mz=(az+bz)/2;const d=Math.abs((mx-lp.x)*(-tz)+(mz-lp.z)*tx);edges.push({i,j,ax,az,bx,bz,len:Math.hypot(bx-ax,bz-az),d,side:Math.sign((mx-lp.x)*(-tz)+(mz-lp.z)*tx)});}
  const doorE=new Set();for(const sd of [-1,1]){const c=edges.filter(e=>e.side===sd&&e.len>4).sort((a,b)=>b.d-a.d)[0];if(c)doorE.add(c.i);}
  const wcol=_col.set(WALLO[Math.floor(r*WALLO.length)]).clone();
  for(const e of edges){const gaps=doorE.has(e.i)?[[e.len/2-1.6,e.len/2+1.6,2.6]]:[];wallSeg(G,e.ax,e.az,e.bx,e.bz,ft,yTop,gaps,true,wcol,COL.wallIn,G.colls);
    if(doorE.has(e.i)){const mx=(e.ax+e.bx)/2,mz=(e.az+e.bz)/2;const nx=(e.bz-e.az)/e.len,nz=-(e.bx-e.ax)/e.len;const g0=demH(mx+nx*8,mz+nz*8);
      const run=stairsGB(G.inn,G.colls,mx+nx*0.3,mz+nz*0.3,Math.atan2(nz,nx),ft,Math.min(g0,ft-0.3),3.0);G.tops.obox(mx+nx*(run/2+0.3),mz+nz*(run/2+0.3),nx,nz,run/2+0.3,1.8,ft+2.9,ft+3.1,COL.floor);}}
  // roof
  {const tris=tri2(pts);const tc=_col2.set(ROOFF[Math.floor(r*991)%ROOFF.length]);for(const t of tris){const a=t[0],b=t[1],c=t[2];G.tops.tri([pts[a*2],yTop,pts[a*2+1]],[pts[b*2],yTop,pts[b*2+1]],[pts[c*2],yTop,pts[c*2+1]],0,1,0,tc);G.inn.tri([pts[a*2],yTop-0.02,pts[a*2+1]],[pts[b*2],yTop-0.02,pts[b*2+1]],[pts[c*2],yTop-0.02,pts[c*2+1]],0,-1,0,COL.ceiling);}}
  // stairs to the platforms
  for(const s of stairs){stairsGB(G.inn,G.colls,s.x,s.z,s.ang,s.bot+0.01+(Math.ceil((ft-s.bot)/0.28))*0.28,s.bot,s.w);s.q.stairs++;}
  // ticket gates parallel to the tracks between the free passage and the platform stairs
  const R=rectOf(pts);const along=Math.abs(R.ux*tx+R.uz*tz)>0.7;
  const gl=(along?R.hu:R.hv)*2-2;let off=0;let mx=0;for(const s of stairs){const d=(s.x-lp.x)*(-tz)+(s.z-lp.z)*tx;mx=Math.max(mx,Math.abs(d));}
  const sideFar=Math.sign(((R.cx-lp.x)*(-tz)+(R.cz-lp.z)*tx))||1;const gd=(mx+4)*sideFar;
  const gx=lp.x+(-tz)*gd,gz=lp.z+tx*gd;if(inPolyF(gx,gz,pts))gatesGB(G.inn,G.colls,gx,gz,tx,tz,Math.min(gl,24),ft);
  const mxp=gx+(-tz)*sideFar*3,mzp=gz+tx*sideFar*3;if(inPolyF(mxp,mzp,pts))machinesGB(G.inn,G.colls,mxp,mzp,tx,tz,4,ft);
  G.indoor.push({cx:R.cx,cz:R.cz,c:R.ux,s:R.uz,hl:R.hu,hw:R.hv,y0:ft,y1:yTop});
}
/* school building: floors of classrooms along a corridor, stairs at alternating ends, entrance on the corridor side */
function buildSchool(R,gmin,h,G,sk){
  const nF=clamp(Math.round(h/3.7),1,5);const FH=3.7;const y0=gmin-0.1;const {cx,cz,ux,uz}=R;const hu=R.hu,hv=R.hv;const vx=-uz,vz=ux;const ang=Math.atan2(uz,ux);
  const W=(a,b)=>[cx+ux*a+vx*b,cz+uz*a+vz*b];const cor=Math.min(2.8,hv*0.35);const vb=-hv,vc=-hv+cor; // corridor strip v∈[vb,vc]
  const st=5.6; // stair length
  const outC=_col.set('#ece4d2').clone();
  // exterior walls (entrance in the middle of the corridor-side wall on the ground floor)
  const corners=[W(-hu,-hv),W(hu,-hv),W(hu,hv),W(-hu,hv)];
  for(let f=0;f<nF;f++){const ya=y0+f*FH,yb=ya+FH;
    for(let e=0;e<4;e++){const A=corners[e],B=corners[(e+1)%4];const len=Math.hypot(B[0]-A[0],B[1]-A[1]);const gaps=(f===0&&e===0)?[[len/2-1.8,len/2+1.8,2.6]]:[];wallSeg(G,A[0],A[1],B[0],B[1],ya,yb,gaps,false,outC,COL.wallIn,G.colls);}}
  // floors & ceilings with stair openings
  for(let f=0;f<=nF;f++){const y=y0+f*FH;const top=f===nF;
    // stair from floor f-1 arrives at floor f: opening at the end (alternating)
    const endA=(f%2===1)?1:-1;const hole=(f>0&&!top)?[endA>0?hu-st-0.3:-hu,endA>0?hu:-hu+st+0.3]:null;
    const pieces=[];if(hole){pieces.push([-hu,hu,vc,hv]);if(hole[0]>-hu)pieces.push([-hu,hole[0],vb,vc]);if(hole[1]<hu)pieces.push([hole[1],hu,vb,vc]);}else pieces.push([-hu,hu,vb,hv]);
    for(const [a0,a1,b0,b1] of pieces){const m=W((a0+a1)/2,(b0+b1)/2);const hu2=(a1-a0)/2,hv2=(b1-b0)/2;
      if(f===0){G.inn.obox(m[0],m[1],ux,uz,hu2,hv2,y,y+0.12,(b0>=vc-0.01?COL.wood:COL.tile),1);G.colls.push(addOBB(m[0],m[1],hu2,hv2,ang,y-0.5,y+0.12));}
      else{G.inn.obox(m[0],m[1],ux,uz,hu2,hv2,y-0.3,y+0.12,(b0>=vc-0.01?COL.wood:COL.tile),top?2:3);if(top)G.tops.obox(m[0],m[1],ux,uz,hu2,hv2,y-0.3,y+0.3,_col2.set('#a9a69f'),1);if(!top)G.colls.push(addOBB(m[0],m[1],hu2,hv2,ang,y-0.3,y+0.12));}}
    if(top){G.colls.push(addOBB(cx,cz,hu,hv,ang,y-0.3,y+0.3));}}
  // stairs in the corridor ends
  for(let f=0;f<nF-1;f++){const endA=((f+1)%2===1)?1:-1;const ya=y0+f*FH+0.12,yb=y0+(f+1)*FH+0.12;const sw=cor-0.4;
    const startA=endA>0?hu-st-0.2:-hu+st+0.2;const p0=W(startA,(vb+vc)/2);stairsGB(G.inn,G.colls,p0[0],p0[1],endA>0?ang:ang+Math.PI,yb,ya,sw);}
  // classrooms
  const cl0=-hu+st+0.6,cl1=hu-st-0.6;const nC=Math.max(1,Math.floor((cl1-cl0)/8));const cw=(cl1-cl0)/nC;
  for(let f=0;f<nF;f++){const ya=y0+f*FH+0.12,yb=y0+(f+1)*FH-0.3;
    // corridor wall with two doors per classroom
    const A=W(cl0,vc),B=W(cl1,vc);const gaps=[];for(let c=0;c<nC;c++){gaps.push([c*cw+0.8,c*cw+1.9,2.1],[c*cw+cw-1.9,c*cw+cw-0.8,2.1]);}
    wallSegIn(G,A[0],A[1],B[0],B[1],ya,yb,gaps,G.colls);
    for(let c=0;c<=nC;c++){const a=cl0+c*cw;const P1=W(a,vc),P2=W(a,hv);wallSegIn(G,P1[0],P1[1],P2[0],P2[1],ya,yb,[],G.colls);}
    // stair-hall partitions
    for(const a of [cl0,cl1]){const P1=W(a,vb+0.01),P2=W(a,vc);}
    for(let c=0;c<nC;c++){const a0=cl0+c*cw,a1=a0+cw;const depth=hv-vc;
      // blackboard on the front partition (a0 side)
      const bb=W(a0+0.08,(vc+hv)/2);G.inn.obox(bb[0],bb[1],ux,uz,0.04,Math.min(2.2,depth/2-0.6),ya+0.9,ya+2.1,COL.board);
      const td=W(a0+1.3,(vc+hv)/2);G.inn.obox(td[0],td[1],ux,uz,0.35,0.7,ya,ya+0.75,COL.desk);
      const rows=Math.max(1,Math.floor((cw-2.6)/1.05)),colsN=Math.max(1,Math.floor((depth-1.0)/1.0));
      for(let i=0;i<rows;i++)for(let j=0;j<colsN;j++){const p=W(a0+2.4+i*1.05,vc+0.8+j*1.0);G.desks.push([p[0],ya,p[1],ang+Math.PI/2]);}
      const lk=W(a1-0.3,(vc+hv)/2);G.inn.obox(lk[0],lk[1],ux,uz,0.25,Math.min(2.5,depth/2-0.4),ya,ya+1.0,COL.locker);}
  }
  G.indoor.push({cx,cz,c:ux,s:uz,hl:hu,hw:hv,y0:y0,y1:y0+nF*FH,floors:FH,school:true});
}
function wallSegIn(G,ax,az,bx,bz,y0,y1,gaps,colls){const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)return;const tx=dx/len,tz=dz/len,nx=tz,nz=-tx;
  const pieces=[];let a=0;for(const g of gaps.slice().sort((p,q)=>p[0]-q[0])){if(g[0]>a)pieces.push([a,g[0],0]);pieces.push([g[0],g[1],g[2]]);a=g[1];}if(a<len)pieces.push([a,len,0]);
  for(const [s0,s1,gh] of pieces){const yb=gh>0?y0+gh:y0;if(yb>=y1||s1-s0<0.02)continue;const cxp=ax+tx*(s0+s1)/2,czp=az+tz*(s0+s1)/2;G.inn.obox(cxp,czp,tx,tz,(s1-s0)/2,0.06,yb,y1,COL.wallIn,4|8|16|32);
    if(gh===0&&colls)colls.push(addOBB(cxp,czp,(s1-s0)/2,0.08,Math.atan2(tz,tx),yb,y1));}}
function buildGym(R,gmin,h,G){
  const {cx,cz,ux,uz,hu,hv}=R;const y0=gmin-0.1,y1=y0+Math.max(8,Math.min(h,14));const vx=-uz,vz=ux;const ang=Math.atan2(uz,ux);const W=(a,b)=>[cx+ux*a+vx*b,cz+uz*a+vz*b];
  const corners=[W(-hu,-hv),W(hu,-hv),W(hu,hv),W(-hu,hv)];const outC=_col.set('#e7e2d6').clone();
  for(let e=0;e<4;e++){const A=corners[e],B=corners[(e+1)%4];const len=Math.hypot(B[0]-A[0],B[1]-A[1]);const gaps=(e===0||e===2)?[[len/2-1.8,len/2+1.8,2.8]]:[];wallSeg(G,A[0],A[1],B[0],B[1],y0,y1,gaps,true,outC,COL.wallIn,G.colls);}
  G.inn.obox(cx,cz,ux,uz,hu,hv,y0,y0+0.15,COL.court,1);G.colls.push(addOBB(cx,cz,hu,hv,ang,y0-0.5,y0+0.15));
  // court lines & hoops
  const lw=0.06;for(const [a,b,l,w] of [[0,0,hu*0.85,lw],[0,0,lw,hv*0.8]]){G.inn.obox(cx,cz,ux,uz,l,w,y0+0.16,y0+0.17,COL.line,1);}
  for(const sd of [-1,1]){const e1=W(sd*(hu*0.85),0);G.inn.obox(e1[0],e1[1],ux,uz,lw,hv*0.8,y0+0.16,y0+0.17,COL.line,1);const hp=W(sd*(hu-0.6),0);G.inn.obox(hp[0],hp[1],ux,uz,0.05,0.9,y0+2.9,y0+3.95,C_('#ffffff'));const rim=W(sd*(hu-1.1),0);G.inn.obox(rim[0],rim[1],ux,uz,0.25,0.25,y0+3.05,y0+3.1,C_('#e0453a'));}
  const rf=new THREE.Color('#8f9aa5');G.tops.obox(cx,cz,ux,uz,hu+0.3,hv+0.3,y1,y1+0.4,rf,1);G.inn.obox(cx,cz,ux,uz,hu,hv,y1-0.02,y1,COL.ceiling,2);G.colls.push(addOBB(cx,cz,hu,hv,ang,y1,y1+0.4));
  G.indoor.push({cx,cz,c:ux,s:uz,hl:hu,hw:hv,y0,y1});
}
function buildTreesInto(grp,L2){
  const dm=new THREE.Object3D(),cc=new THREE.Color();
  const rounds=[...L2.round.map(t=>({...t,k:'r'})),...L2.autumn.map(t=>({...t,k:'a'}))];const pines=L2.pine,palms=L2.palm;
  const tot=rounds.length+pines.length+palms.length;if(!tot)return;
  const trunks=new THREE.InstancedMesh(TRUNK,MAT.trunk,tot);let ti=0;
  const greens=['#4f9a45','#5aa84c','#468c3f','#62b052','#3f8a4a'],aut=['#f2c230','#e8902f','#d9622b','#f0b13a'];
  if(rounds.length){const groups=[[],[],[]];for(const t of rounds){const h=hashf(Math.round(t.x*3+t.z*7));groups[t.k==='a'?0:h<0.45?0:h<0.85?1:2].push(t);}
    [[BROADG,groups[0]],[KEYAKIG,groups[1]],[CONIFERG,groups[2]]].forEach(([geo,list],gi)=>{if(!list.length)return;const rm=new THREE.InstancedMesh(geo,gi===2?MAT.crownC:MAT.crownV,list.length);
      list.forEach((t,i)=>{const s=t.s*rr(0.85,1.2);dm.rotation.set(0,rand()*6.3,0);const th=gi===2?2.2:gi===1?4.6:3.6;dm.position.set(t.x,t.y-0.3,t.z);dm.scale.set(s*1.8,th*s,s*1.8);dm.updateMatrix();trunks.setMatrixAt(ti++,dm.matrix);
        const w=gi===2?2.3:gi===1?4.4:3.8,hh=gi===2?5.5:gi===1?3.6:3.4;dm.position.set(t.x,t.y+th*s+hh*s*(gi===2?0.5:0.55),t.z);dm.scale.set(w*s,hh*s*rr(0.9,1.15),w*s);dm.updateMatrix();rm.setMatrixAt(i,dm.matrix);
        rm.setColorAt(i,cc.set(pick(t.k==='a'?aut:gi===2?['#3b6e46','#2f6640','#40774a']:greens)));});
      rm.castShadow=true;rm.receiveShadow=true;rm.computeBoundingSphere();grp.add(rm);});}
  if(pines.length){const pm=new THREE.InstancedMesh(PINEC,MAT.crown,pines.length);
    pines.forEach((t,i)=>{const s=t.s;dm.rotation.set(rr(-0.12,0.12),rand()*3,rr(-0.12,0.12));dm.position.set(t.x,t.y-0.3,t.z);dm.scale.set(s*2.2,10*s,s*2.2);dm.updateMatrix();trunks.setMatrixAt(ti++,dm.matrix);
      dm.rotation.set(0,rand()*3,0);dm.position.set(t.x,t.y+10*s,t.z);dm.scale.set(3*s,2.6*s,3*s);dm.updateMatrix();pm.setMatrixAt(i,dm.matrix);pm.setColorAt(i,cc.set(pick(['#2f6b3f','#356f43','#2a5f3a'])));});
    pm.castShadow=true;pm.computeBoundingSphere();grp.add(pm);}
  if(palms.length){const pa=new THREE.InstancedMesh(PALMC,M('#3f9a4f'),palms.length);
    palms.forEach((t,i)=>{dm.rotation.set(0,rand()*3,0);dm.position.set(t.x,t.y,t.z);dm.scale.set(2.4,11,2.4);dm.updateMatrix();trunks.setMatrixAt(ti++,dm.matrix);dm.position.set(t.x,t.y+11,t.z);dm.scale.set(1,1,1);dm.updateMatrix();pa.setMatrixAt(i,dm.matrix);});
    pa.castShadow=true;pa.computeBoundingSphere();grp.add(pa);}
  trunks.castShadow=true;trunks.computeBoundingSphere();grp.add(trunks);
}
function disposeChunk(ch){removeColl(ch.colls);for(const z of ch.indoor){const i=INDOOR.indexOf(z);if(i>=0)INDOOR.splice(i,1);}scene.remove(ch.grp);ch.grp.traverse(o=>{if(o.userData.ownTex)o.userData.ownTex.dispose();if(o.isMesh&&!SHARED.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose();});}
function updateChunks(px,pz,budget=1){
  const ci0=Math.floor((px-X0)/CH),cj0=Math.floor((pz-Z0)/CH);const R=Math.ceil(NEAR_R/CH)+1;const want=[];
  for(let i=ci0-R;i<=ci0+R;i++)for(let j=cj0-R;j<=cj0+R;j++){if(i<0||j<0||i>=CNX||j>=CNZ)continue;if(CIDX[j*CNX+i]<0)continue;const cx=X0+(i+0.5)*CH,cz=Z0+(j+0.5)*CH;const d=Math.hypot(cx-px,cz-pz);if(d<NEAR_R&&!CHUNKS.has(chunkKey(i,j)))want.push([d,i,j]);}
  want.sort((a,b)=>a[0]-b[0]);let changed=false;
  for(let k=0;k<Math.min(budget,want.length);k++){const [,i,j]=want[k];CHUNKS.set(chunkKey(i,j),buildChunk(i,j));maskData[j*CNX+i]=255;changed=true;}
  for(const [key,ch] of CHUNKS){const cx=X0+(ch.ci+0.5)*CH,cz=Z0+(ch.cj+0.5)*CH;if(Math.hypot(cx-px,cz-pz)>FAR_KEEP){disposeChunk(ch);CHUNKS.delete(key);maskData[ch.cj*CNX+ch.ci]=0;changed=true;}}
  if(changed)maskTex.needsUpdate=true;return want.length;
}

/* ================= detailed places: PLATEAU buildings + GSI aerial photo =================
   fujisawa-places.wasm (gzip): 'FPL1', meta JSON, then per place a run of building records.
   Inside each place circle the OSM buildings are replaced by PLATEAU ones (real footprints and measured
   heights, LOD2 roofs/walls where the city published them), and the ground and roofs carry the aerial photo. */
const PLACES=[];const PLB=new Map();let PLACES_ON=false;
async function loadPlaces(){
  try{
    const res=await fetch(DATA+'fujisawa-places.wasm');if(!res.ok)throw new Error(res.status);
    const buf=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const dv=new DataView(buf);
    const ml=dv.getUint32(4,true);const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,ml)));let o=8+ml;while(o%4)o++;
    for(const P of meta.places){const end=o+P.bytes;P.b=[];
      while(o<end){const nf=dv.getUint16(o,true),st=dv.getUint8(o+2),use=dv.getUint16(o+3,true),h=dv.getUint16(o+5,true)/10,z0=dv.getInt16(o+7,true)/10;o+=9;
        const foot=new Float32Array(nf*2);let cx=0,cz=0;for(let i=0;i<nf;i++){foot[i*2]=dv.getInt16(o,true)/10+P.cx;foot[i*2+1]=dv.getInt16(o+2,true)/10+P.cz;o+=4;cx+=foot[i*2];cz+=foot[i*2+1];}
        const rd=()=>{const n=dv.getUint32(o,true);o+=4;const a=new Int16Array(buf.slice(o,o+n*18));o+=n*18;return a;};
        const roof=rd(),wall=rd();const b={foot,st,use,h,z0,roof,wall,cx:cx/nf,cz:cz/nf,P};P.b.push(b);
        const k=chKey(b.cx,b.cz);let a=PLB.get(k);if(!a)PLB.set(k,a=[]);a.push(b);}
      o=end;P.tex=null;PLACES.push(P);
      if(P.nb>0)EXCL.push([P.cx,P.cz,P.r]);}
    PLACES_ON=true;console.log('LOG places',PLACES.length,PLACES.reduce((a,p)=>a+p.nb,0));
  }catch(e){console.warn('places not loaded',e);}
}
const placeW=(x,z,P,pad=25)=>1-smooth(P.r-pad,P.r+45,Math.hypot(x-P.cx,z-P.cz));
function photoAt(x,z){let w=0;for(const P of PLACES){const d=Math.hypot(x-P.cx,z-P.cz);if(d<P.r+50)w=Math.max(w,placeW(x,z,P));}return w;}
function placesNearRect(x0,z0,x1,z1){return PLACES.filter(P=>{const dx=Math.max(x0-P.cx,0,P.cx-x1),dz=Math.max(z0-P.cz,0,P.cz-z1);return Math.hypot(dx,dz)<P.r+50;}).slice(0,2);}
function placeTex(P){if(!P.tex){P.tex=new THREE.TextureLoader().load(DATA+P.photo.file,t=>{if(isTouch&&t.image&&t.image.width>1024){const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(t.image,0,0,1024,1024);t.image=c;t.needsUpdate=true;} // phones: 1024² keeps the GPU memory down
    P.texReady=1;for(const m of PHOTOMATS.values())m.userData.sync&&m.userData.sync();});P.tex.colorSpace=THREE.SRGBColorSpace;P.tex.anisotropy=8;P.tex.wrapS=P.tex.wrapT=THREE.ClampToEdgeWrapping;}return P.tex;}
/* Lambert material whose diffuse colour is replaced by the aerial photo inside the place circles (world-xz projection) */
const PHOTOMATS=new Map();
function photoMat(list,kind,blk=null){const key=kind+list.map(p=>p.key).join('+')+(blk?'|'+blk.name:'');let m=PHOTOMATS.get(key);if(m)return m;
  m=new THREE.MeshLambertMaterial({vertexColors:true});
  const U={};for(let i=0;i<2;i++){const P=list[i];U['ph'+i]={value:P?placeTex(P):null};U['pr'+i]={value:new THREE.Vector4(P?P.photo.x0:0,P?P.photo.z0:0,P?P.photo.size:1,0)};U['pc'+i]={value:new THREE.Vector3(P?P.cx:0,P?P.cz:0,P?P.r:0)};}
  U.ph2={value:blk?blockTex(blk):null};U.pr2={value:new THREE.Vector4(blk?blk.x0:0,blk?blk.z0:0,blk?blk.size:1,0)};
  m.userData.sync=()=>{for(let i=0;i<2;i++){const P=list[i];U['pr'+i].value.w=P&&P.texReady?1:0;}U.pr2.value.w=blk&&blk.ready?1:0;};m.userData.sync();
  const full=kind==='roof'?1:0;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPW=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vPW;${kind==='ground'?GFX.GROUND_FN:''}uniform sampler2D ph0,ph1,ph2;uniform vec4 pr0,pr1,pr2;uniform vec3 pc0,pc1;
      vec4 photoS(sampler2D t,vec4 r,vec3 c){if(r.w<0.5)return vec4(0.0);vec2 uv=(vPW.xz-r.xy)/r.z;if(uv.x<0.0||uv.y<0.0||uv.x>1.0||uv.y>1.0)return vec4(0.0);
        float w=${full?'1.0-smoothstep(c.z+20.0,c.z+50.0,distance(vPW.xz,c.xy))':'1.0-smoothstep(c.z-25.0,c.z+45.0,distance(vPW.xz,c.xy))'};vec2 tv=vec2(uv.x,1.0-uv.y);vec3 tc=texture2D(t,tv).rgb;${kind==='ground'?'tc=gSoft(t,tv,tc,distance(cameraPosition,vPW));':''}return vec4(tc,w);}
      vec4 blockS(){if(pr2.w<0.5)return vec4(0.0);vec2 uv=(vPW.xz-pr2.xy)/pr2.z;if(uv.x<0.0||uv.y<0.0||uv.x>1.0||uv.y>1.0)return vec4(0.0);vec2 tv=vec2(uv.x,1.0-uv.y);vec3 c=texture2D(ph2,tv).rgb;float cw=smoothstep(0.015,0.05,c.r+c.g+c.b);${kind==='ground'?'c=gSoft(ph2,tv,c,distance(cameraPosition,vPW));':''}
        return vec4(c,cw);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      {vec4 q=blockS();diffuseColor.rgb=mix(diffuseColor.rgb,q.rgb*${kind==='roof'?'0.92':'0.86'},q.w);
       vec4 a=photoS(ph0,pr0,pc0);vec4 b=photoS(ph1,pr1,pc1);vec4 p=a.w>=b.w?a:b;diffuseColor.rgb=mix(diffuseColor.rgb,p.rgb*${kind==='roof'?'0.92':'0.86'},p.w);}`);};
  if(kind==='ground'){const ob=m.onBeforeCompile;m.onBeforeCompile=sh=>{ob(sh);holePatch(sh);detailPatch(sh,0.03,0.21,0.6);};}
  m.customProgramCacheKey=()=>'photo'+kind;PHOTOMATS.set(key,m);return m;}
/* wall colours by PLATEAU usage code */
const USE_WALL={401:['#d9dde0','#c9d0d6','#e6e2da','#b9c3cb'],402:['#ece6da','#d8d2c6','#f0ebe2','#c7c2b8'],403:['#e9e2d4','#d7d0c2'],404:['#e3ddd2','#d1d4d6','#ede8df'],
  411:['#f4ede0','#efe6d2','#f8f5ee','#e8dcc5','#ece4d8','#dfe2e0','#e9e0d0','#d9cbb5'],412:['#efe9de','#e6e1d6','#dcd7cc','#f2ede4','#d7d4cc'],413:['#ece4d8','#e3dccf'],414:['#e8e2d6','#dedad0'],
  421:['#e6e3db','#d9d6cd'],422:['#ece4d2','#efe9dc','#e2dccb'],431:['#d0d3d4','#c4c8cb'],441:['#d6d8d4','#c9ccc8'],461:['#e6e2da']};
const OFFICE_USE=new Set([401,402,403,404,421,422,431,441,453]);
function addPlateau(b,G){
  const f=b.foot,n=f.length/2;if(n<3)return;if(BLD_CLEAR.length&&inClear(b.cx,b.cz))return;
  for(const q of PLATBUILT){if(q.b&&q.b.pts&&Math.abs(q.x-b.cx)<160&&Math.abs(q.z-b.cz)<160&&inPolyF(b.cx,b.cz,q.b.pts))return;} // kiosks and stair housings on a platform are drawn by the station
  let gmin=1e9;for(let i=0;i<n;i++)gmin=Math.min(gmin,demH(f[i*2],f[i*2+1]));if(gmin<-0.5)return;
  let H=b.h>0.5?b.h:(b.st?b.st*3:6);const base=gmin-0.15;const r=hashf(Math.round(b.cx*7+b.cz*13));
  const office=OFFICE_USE.has(b.use)||H>=12;const pal=USE_WALL[b.use]||(office?WALLO:WALLH);const wall=_col.set(pal[Math.floor(r*pal.length)]).clone();
  const area=Math.abs(polyArea(f));const sty=facadeStyle(b.use,H,area,r,0);const nst=b.st>0?b.st:Math.max(1,Math.round(H/(office?3.4:2.9)));const storeyH=clamp(H/nst,2.5,6);const bay=FAC_BAY[sty];
  const wallT=wall.clone().lerp(_col2.set('#ffffff'),0.45);
  // a building with a station floor inside (江ノ電藤沢 in ODAKYU 湘南 GATE): solid below and above, a glazed band for the station level
  const sp=BLD_SPLIT.find(q=>Math.hypot(q.x-b.cx,q.z-b.cz)<5);
  if(sp){const y1=base+H;facadeWalls(G.fac,f,base,sp.lo,wallT,sty,clamp((sp.lo-base)/Math.max(1,Math.round((sp.lo-base)/4)),2.8,5));facadeWalls(G.fac,f,sp.hi,y1,wallT,sty,storeyH);
    if(G.glass){for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],bx=f[j*2],bz=f[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)continue;G.glass.quad([ax,sp.lo,az],[bx,sp.lo,bz],[bx,sp.hi,bz],[ax,sp.hi,az],dz/len,0,-dx/len,_col.set('#9fc0d2'));}}
    if(b.roof.length){const R=b.roof;const P3=(a,i)=>[a[i]/10+b.P.cx,a[i+1]/10+base,a[i+2]/10+b.P.cz];for(let i=0;i<R.length;i+=9){const A=P3(R,i),B=P3(R,i+3),C=P3(R,i+6);G.proof.tri(A,B,C,0,1,0,_col.set('#ffffff'));}}
    else{const tris=tri2(f);for(const t of tris)G.proof.tri([f[t[0]*2],y1,f[t[0]*2+1]],[f[t[1]*2],y1,f[t[1]*2+1]],[f[t[2]*2],y1,f[t[2]*2+1]],0,1,0,_col.set('#ffffff'));}
    {const tris=tri2(f);const cc=_col2.set('#e9e6df');for(const t of tris){for(const y of [sp.lo,sp.hi])(y===sp.hi?G.inn:G.tops).tri([f[t[0]*2],y,f[t[0]*2+1]],[f[t[1]*2],y,f[t[1]*2+1]],[f[t[2]*2],y,f[t[2]*2+1]],0,y===sp.lo?1:-1,0,cc);}}
    G.colls.push(addPoly(f,base-0.3,sp.lo));G.colls.push(addPoly(f,sp.hi,y1));return;}
  // structures standing over a railway at track level (platform roofs, station buildings straddling the line) become canopies
  let ly=null;for(let i=0;i<n&&ly===null;i++){const q=lineYAt(f[i*2],f[i*2+1],5);if(q&&q.fl!==2)ly=q.y;}
  if(ly===null){const q=lineYAt(b.cx,b.cz,5);if(q&&q.fl!==2)ly=q.y;}
  if(ly!==null&&b.P&&b.P.city&&!inClear(b.cx,b.cz,STATION_ZONE))return; // over the tracks outside the hand-built stations: the OSM station building does it
  if(ly!==null&&base+H>ly+3.5){const top=Math.max(base+H,ly+5.2);const y0=Math.max(top-0.6,ly+4.6);const tris=tri2(f);const tc=_col2.set('#b5b8bb');
    for(const t of tris){const A=[f[t[0]*2],top,f[t[0]*2+1]],B=[f[t[1]*2],top,f[t[1]*2+1]],C=[f[t[2]*2],top,f[t[2]*2+1]];G.proof.tri(A,B,C,0,1,0,_col.set('#ffffff'));G.tops.tri([A[0],y0,A[2]],[B[0],y0,B[2]],[C[0],y0,C[2]],0,-1,0,tc);}
    for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],bx=f[j*2],bz=f[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)continue;G.tops.quad([ax,y0,az],[bx,y0,bz],[bx,top,bz],[ax,top,az],dz/len,0,-dx/len,tc);}
    G.colls.push(addPoly(f,y0,top));return;}
  if(b.roof.length){
    const R=b.roof,W=b.wall;const P3=(a,i)=>[a[i]/10+b.P.cx,a[i+1]/10+base,a[i+2]/10+b.P.cz];
    for(let i=0;i<R.length;i+=9){const A=P3(R,i),B=P3(R,i+3),C=P3(R,i+6);let nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),ny=(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),nz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
      const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(ny<0){nx=-nx;ny=-ny;nz=-nz;}G.proof.tri(A,B,C,nx,ny,nz,_col.set('#ffffff'));}
    for(let i=0;i<W.length;i+=9){const A=P3(W,i),B=P3(W,i+3),C=P3(W,i+6);let nx=(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),nz=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
      const l=Math.hypot(nx,nz);if(l<1e-6)continue;nx/=l;nz/=l;const mx=(A[0]+B[0]+C[0])/3-b.cx,mz=(A[2]+B[2]+C[2])/3-b.cz;if(nx*mx+nz*mz<0){nx=-nx;nz=-nz;}
      const tx=nz,tz=-nx;const uv=p=>[sty*1000+(((p[0]*tx+p[2]*tz)/bay)%500+500)%500,(p[1]-base)/storeyH];G.fac.tri(A,B,C,nx,0,nz,wallT,uv(A),uv(B),uv(C));}
    if(!W.length)facadeWalls(G.fac,f,base,base+H,wallT,sty,storeyH);
  }else{
    const house=(sty===FAC.HOUSE_A||sty===FAC.HOUSE_B)&&area<320&&H<13;
    if(house){const rh=Math.min(2.4,H*0.3);const y1=base+H-rh;facadeWalls(G.fac,f,base,y1,wallT,sty,clamp((H-rh)/Math.max(1,Math.round((H-rh)/2.8)),2.5,3.4));roofOn(f,b.cx,b.cz,y1,0,r,G.proof);G.colls.push(addPoly(f,base-0.3,base+H));return;}
    const y1=base+H;facadeWalls(G.fac,f,base,y1,wallT,sty,storeyH);
    const tris=tri2(f);for(const t of tris)G.proof.tri([f[t[0]*2],y1,f[t[0]*2+1]],[f[t[1]*2],y1,f[t[1]*2+1]],[f[t[2]*2],y1,f[t[2]*2+1]],0,1,0,_col.set('#ffffff'));
    if(H>=9&&area>120)roofKit(G.tops,f,y1,r,H);
    // parapet on taller flat roofs
    if(H>=7){for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],bx=f[j*2],bz=f[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.3)continue;const nx=dz/len,nz=-dx/len;
      G.tops.quad([ax,y1,az],[bx,y1,bz],[bx,y1+0.9,bz],[ax,y1+0.9,az],nx,0,nz,wall);G.tops.quad([ax-nx*0.2,y1+0.9,az-nz*0.2],[bx-nx*0.2,y1+0.9,bz-nz*0.2],[bx-nx*0.2,y1,bz-nz*0.2],[ax-nx*0.2,y1,az-nz*0.2],-nx,0,-nz,wall);
      G.tops.quad([ax,y1+0.9,az],[bx,y1+0.9,bz],[bx-nx*0.2,y1+0.9,bz-nz*0.2],[ax-nx*0.2,y1+0.9,az-nz*0.2],0,1,0,_col2.set('#c9c6bf'));}}
  }
  G.colls.push(addPoly(f,base-0.3,base+H));
}
function extrudeWalls(f,y0,y1,wb,wall,U,V){const n=f.length/2;let per=0;
  for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],bx=f[j*2],bz=f[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)continue;
    const nx=dz/len,nz=-dx/len;const u0=per/U,u1=(per+len)/U;const v1=(y1-y0)/V;per+=len;
    wb.tri([ax,y0,az],[bx,y0,bz],[bx,y1,bz],nx,0,nz,wall,[u0,0],[u1,0],[u1,v1]);wb.tri([ax,y0,az],[bx,y1,bz],[ax,y1,az],nx,0,nz,wall,[u0,0],[u1,v1],[u0,v1]);}}

/* rooftop plant: lift machine room, air-conditioning condensers, a water tank — what makes a Japanese roof read as a roof */
function roofKit(gb,f,y,r,H){const R=rectOf(f);if(R.hu<4||R.hv<3)return;const P=(a,b)=>[R.cx+R.ux*a-R.uz*b,R.cz+R.uz*a+R.ux*b];const rnd=mulberry32(Math.floor(r*1e6)+7);
  const put=(a,b,hu,hv,h,c)=>{const p=P(a,b);if(!inPolyF(p[0],p[1],f))return;gb.obox(p[0],p[1],R.ux,R.uz,hu,hv,y,y+h,_col.set(c));};
  if(H>15){const a=(rnd()-0.5)*R.hu,b=(rnd()-0.5)*R.hv*0.6;put(a,b,1.8,2.2,3.0,'#d9d6cf');put(a,b,1.9,2.3,0.25,'#bcb8b0');if(rnd()<0.6)put(a+2.8,b,0.9,0.9,1.9,'#a9b4bd');}
  const n=Math.min(9,Math.floor(R.hu*R.hv/40));for(let i=0;i<n;i++){const a=(rnd()*2-1)*(R.hu-1.2),b=(rnd()*2-1)*(R.hv-1.0);put(a,b,0.45,0.35,0.75,rnd()<0.5?'#e6e6e2':'#cfd1cf');}
  if(rnd()<0.35){const a=(rnd()*2-1)*(R.hu-2),b=(rnd()*2-1)*(R.hv-2);put(a,b,0.9,0.9,1.6,'#c9d2c8');}}

/* ================= 藤沢市全域: PLATEAU buildings everywhere, aerial photo blocks, real street furniture =================
   fujisawa-city.wasm: 'FCT1', meta {chunks:[[key,offset,bytes,n]], blocks:[[bi,bj,file]], pois:[[type,x,z,name,brand,kind]]}, building blob.
   A chunk that has PLATEAU buildings drops the OSM buildings standing on them (2 m occupancy grid), so the rest of OSM stays. */
const CITY_IDX=new Map(),CITY_BLK=new Map(),CITY_POI=new Map();let CITY_BUF=null,CITY_DV=null,CITY_OFF=0;
async function loadCity(){
  try{const res=await fetch(DATA+'fujisawa-city.wasm');if(!res.ok)throw new Error(res.status);
    const buf=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const dv=new DataView(buf);
    const ml=dv.getUint32(4,true);const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,ml)));let o=8+ml;while(o%4)o++;
    CITY_BUF=buf;CITY_DV=dv;CITY_OFF=o;for(const [k,off,len,n] of meta.chunks)CITY_IDX.set(k,[off,len,n]);
    for(const [bi,bj,file] of meta.blocks)CITY_BLK.set(bj*1000+bi,{name:file,file,x0:X0+bi*4*CH,z0:Z0+bj*4*CH,size:4*CH,tex:null,ready:false});
    for(const p of meta.pois){const k=chKey(p[1],p[2]);let a=CITY_POI.get(k);if(!a)CITY_POI.set(k,a=[]);a.push(p);}
    console.log('LOG city chunks',CITY_IDX.size,'blocks',CITY_BLK.size,'pois',meta.pois.length);
  }catch(e){console.warn('city data not loaded',e);}
}
function cityBlock(ci,cj){return CITY_BLK.get(Math.floor(cj/4)*1000+Math.floor(ci/4))||null;}
function blockTex(b){if(!b.tex){b.tex=new THREE.TextureLoader().load(DATA+b.file,t=>{if(isTouch&&t.image&&t.image.width>1024){const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(t.image,0,0,1024,1024);t.image=c;t.needsUpdate=true;}
    b.ready=true;for(const m of PHOTOMATS.values())m.userData.sync&&m.userData.sync();});b.tex.colorSpace=THREE.SRGBColorSpace;b.tex.anisotropy=8;b.tex.wrapS=b.tex.wrapT=THREE.ClampToEdgeWrapping;}return b.tex;}
/* decode one chunk's buildings (same record layout as the place file, coordinates relative to the chunk centre) */
function cityChunkBuildings(ci,cj){const e=CITY_IDX.get(cj*CNX+ci);if(!e)return [];const dv=CITY_DV,buf=CITY_BUF;let o=CITY_OFF+e[0];const end=o+e[1];
  const P={cx:X0+(ci+0.5)*CH,cz:Z0+(cj+0.5)*CH,city:true};const out=[];
  while(o<end){const nf=dv.getUint16(o,true),st=dv.getUint8(o+2),use=dv.getUint16(o+3,true),h=dv.getUint16(o+5,true)/10,z0=dv.getInt16(o+7,true)/10;o+=9;
    const foot=new Float32Array(nf*2);let cx=0,cz=0;for(let i=0;i<nf;i++){foot[i*2]=dv.getInt16(o,true)/10+P.cx;foot[i*2+1]=dv.getInt16(o+2,true)/10+P.cz;o+=4;cx+=foot[i*2];cz+=foot[i*2+1];}
    const rd=()=>{const n=dv.getUint32(o,true);o+=4;const a=new Int16Array(buf.slice(o,o+n*18));o+=n*18;return a;};const roof=rd(),wall=rd();
    out.push({foot,st,use,h,z0,roof,wall,cx:cx/nf,cz:cz/nf,P});}
  return out;}
/* 2 m occupancy of PLATEAU footprints in a chunk */
let CUR_OCC=null;
function buildOcc(ci,cj,list){if(!list.length)return null;const N=CH/2,g=new Uint8Array(N*N),x0=X0+ci*CH,z0=Z0+cj*CH;
  for(const b of list){const f=b.foot;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let i=0;i<f.length;i+=2){a0=Math.min(a0,f[i]);a1=Math.max(a1,f[i]);b0=Math.min(b0,f[i+1]);b1=Math.max(b1,f[i+1]);}
    for(let j=Math.max(0,Math.floor((b0-z0)/2));j<=Math.min(N-1,Math.floor((b1-z0)/2));j++)for(let i=Math.max(0,Math.floor((a0-x0)/2));i<=Math.min(N-1,Math.floor((a1-x0)/2));i++){if(inPolyF(x0+i*2+1,z0+j*2+1,f))g[j*N+i]=1;}}
  return{g,x0,z0,N};}
function occAt(o,x,z){const i=Math.floor((x-o.x0)/2),j=Math.floor((z-o.z0)/2);if(i<0||j<0||i>=o.N||j>=o.N)return false;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(a>=0&&b>=0&&a<o.N&&b<o.N&&o.g[b*o.N+a])return true;}return false;}
/* ---------- signs: brand colours of the chains you actually see in Fujisawa ---------- */
const BRANDS=[[/7-?ELEVEN|セブン/i,'#ffffff','#1b7a3f','7-ELEVEN','#f58220'],[/LAWSON|ローソン/i,'#0068b7','#ffffff','LAWSON'],[/Family ?Mart|ファミリーマート/i,'#ffffff','#00a23c','FamilyMart','#0d63ae'],
  [/マクドナルド|McDonald/i,'#d52b1e','#ffc72c','M マクドナルド'],[/スターバックス|STARBUCKS/i,'#006241','#ffffff','STARBUCKS'],[/TULLY/i,'#1d2a44','#ffffff',"TULLY'S COFFEE"],[/ドトール|DOUTOR/i,'#ffe100','#1d2a44','DOUTOR'],
  [/吉野家/,'#f39800','#4a2a00','吉野家'],[/松屋/,'#ffd900','#0a3c8c','松屋'],[/すき家/,'#d7000f','#ffffff','すき家'],[/ガスト/,'#e60012','#ffffff','ガスト'],[/ケンタッキー|KFC/i,'#c8102e','#ffffff','KFC'],
  [/横浜銀行/,'#004098','#ffffff','横浜銀行'],[/三井住友/,'#004b37','#a5c63b','三井住友銀行'],[/みずほ/,'#001f87','#ffffff','みずほ銀行'],[/三菱UFJ/,'#e60012','#ffffff','三菱UFJ銀行'],[/スルガ/,'#00479d','#ffffff','スルガ銀行'],
  [/ビックカメラ/,'#e60012','#ffffff','ビックカメラ'],[/ABC/,'#d7000f','#ffffff','ABC-MART'],[/マツモトキヨシ/,'#ffe600','#1a3c8f','マツモトキヨシ'],[/ツルハ/,'#e4007f','#ffffff','ツルハドラッグ'],[/HARD/,'#ffd700','#d7000f','HARD OFF'],
  [/郵便局/,'#e60012','#ffffff','〒 郵便局'],[/ENEOS/,'#ff6600','#ffffff','ENEOS'],[/au/,'#eb5505','#ffffff','au'],[/docomo/i,'#cc0033','#ffffff','docomo'],[/ソフトバンク|SoftBank/i,'#bbbbbb','#111111','SoftBank']];
const KIND_STYLE={convenience:['#ffffff','#2b2b2b'],restaurant:['#7a2e1f','#ffe8c8'],cafe:['#5a3b2a','#fff3dd'],fast_food:['#d7000f','#ffffff'],bank:['#0b3c7a','#ffffff'],pharmacy:['#1f8a5a','#ffffff'],clothes:['#222222','#ffffff'],books:['#2a4a7a','#ffffff'],supermarket:['#e86a12','#ffffff'],hairdresser:['#3a3a3a','#ffd6e0']};
function signStyle(name,brand,kind){const s=(brand||'')+' '+(name||'');for(const b of BRANDS)if(b[0].test(s))return{bg:b[1],fg:b[2],text:b[3],band:b[4]};const k=KIND_STYLE[kind]||['#1d2a3a','#ffffff'];return{bg:k[0],fg:k[1],text:name||brand};}
/* one sign atlas per chunk: 4 × 16 slots of 256 × 64 px */
function signAtlas(){const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;return{cv,x:cv.getContext('2d'),n:0};}
function atlasSlot(A,st){if(A.n>=64)return null;const i=A.n++;const sx=(i%4)*256,sy=Math.floor(i/4)*64;const x=A.x;x.fillStyle=st.bg;x.fillRect(sx,sy,256,64);
  if(st.band){x.fillStyle=st.band;x.fillRect(sx,sy+50,256,8);x.fillStyle='#e60012';x.fillRect(sx,sy+58,256,6);}
  x.fillStyle=st.fg;x.textAlign='center';x.textBaseline='middle';let fs=36;x.font=`800 ${fs}px "M PLUS Rounded 1c",sans-serif`;while(x.measureText(st.text).width>236&&fs>14){fs-=2;x.font=`800 ${fs}px "M PLUS Rounded 1c",sans-serif`;}
  x.fillText(st.text,sx+128,sy+(st.band?26:32));return[(sx+2)/1024,1-(sy+62)/1024,(sx+254)/1024,1-(sy+2)/1024];}
/* ---------- street furniture of one chunk ---------- */
function buildCityFurniture(grp,ci,cj,cityB,L2){
  const list=CITY_POI.get(cj*CNX+ci);if(!list)return;const fur=new GB(),zb=new GB(),lit=new GB();const A=signAtlas();const sg=new GB();
  const nearRoad=(x,z,lim=25)=>{let best=null;for(const ri of ROADCH.get(chKey(x,z))||[]){const r=ROADS[ri];if(r.fl&3||r.c>7)continue;const q=r.path.near(x,z);if(q.d<lim&&(!best||q.d<best.d))best={d:q.d,r,p:r.path.at(q.s),s:q.s};}return best;};
  const g=(x,z)=>demH(x,z);
  for(const [t,x,z,name,brand,kind] of list){
    if(t==='tree'){L2.round.push({x,y:heightAt(x,z),z,s:rr(0.9,1.25),k:'r'});continue;}
    if(t==='cross'){const n=nearRoad(x,z,8);if(!n||n.r.c>6)continue;const hw=n.r.w/2,tx=n.p.tx,tz=n.p.tz,nx=-tz,nz=tx;const zc=_col.set('#f1eee6');
      for(let k=-hw+0.3;k<hw-0.3;k+=0.9){const a0=k,a1=Math.min(k+0.45,hw-0.3);const P4=[[a0,-1.6],[a1,-1.6],[a1,1.6],[a0,1.6]].map(([u,v])=>{const X=n.p.x+nx*u+tx*v,Z=n.p.z+nz*u+tz*v;return[X,g(X,Z)+0.25,Z];});zb.quad(P4[0],P4[1],P4[2],P4[3],0,1,0,zc);}continue;}
    if(t==='sig'){const n=nearRoad(x,z,15);if(!n)continue;const tx=n.p.tx,tz=n.p.tz,nx=-tz,nz=tx;const hw=n.r.w/2+1.1;
      for(const sd of [1,-1]){const px=x+nx*hw*sd+tx*sd*4,pz=z+nz*hw*sd+tz*sd*4;const y=g(px,pz);fur.obox(px,pz,1,0,0.12,0.12,y,y+5.6,_col.set('#8e979e'));
        const ax=px-nx*sd*2.6,az=pz-nz*sd*2.6;fur.obox(ax,az,nx,nz,2.6,0.06,y+5.5,y+5.62,_col.set('#8e979e'));
        const hx=px-nx*sd*4.6,hz=pz-nz*sd*4.6;fur.obox(hx,hz,nx,nz,0.62,0.18,y+5.2,y+5.65,_col.set('#3a3e44'));
        for(const [k,c] of [[-0.4,'#2bd16a'],[0,'#3d3a30'],[0.4,'#3d2626']]){const lx=hx+nx*k,lz=hz+nz*k;lit.obox(lx+tx*sd*0.19,lz+tz*sd*0.19,nx,nz,0.14,0.02,y+5.3,y+5.56,_col.set(c));}
        fur.obox(px+tx*sd*0.2,pz+tz*sd*0.2,tx,tz,0.15,0.2,y+2.4,y+3.1,_col.set('#3a3e44'));lit.obox(px+tx*sd*0.36,pz+tz*sd*0.36,tx,tz,0.01,0.12,y+2.5,y+2.75,_col.set('#2bd16a'));}continue;}
    if(t==='bus'){const n=nearRoad(x,z,20);let px=x,pz=z,tx=1,tz=0;if(n){const nx=-n.p.tz,nz=n.p.tx;const side=((x-n.p.x)*nx+(z-n.p.z)*nz)>=0?1:-1;px=n.p.x+nx*side*(n.r.w/2+0.9);pz=n.p.z+nz*side*(n.r.w/2+0.9);tx=n.p.tx;tz=n.p.tz;}
      const y=g(px,pz);fur.obox(px,pz,1,0,0.05,0.05,y,y+2.6,_col.set('#c9ced3'));fur.obox(px,pz,tx,tz,0.3,0.04,y+2.3,y+2.9,_col.set('#1f4fa0'));fur.obox(px,pz,1,0,0.25,0.25,y,y+0.15,_col.set('#7d858c'));
      const uv=atlasSlot(A,{bg:'#ffffff',fg:'#1f2a44',text:(name||'バス停')});if(uv)addSign(sg,px+tz*0.05,y+1.95,pz-tx*0.05,tx,tz,1.1,0.28,uv,true);continue;}
    if(t==='vend'){const y=g(x,z);const c=['#d52b1e','#1d5fb0','#f4f4f2','#2a8a4a'][Math.floor(hashf(x*13+z)*4)];fur.obox(x,z,1,0,0.5,0.38,y,y+1.83,_col.set(c));lit.obox(x+0.01,z-0.39,1,0,0.42,0.01,y+0.95,y+1.6,_col.set('#e9f1f7'));continue;}
    if(t==='post'){const y=g(x,z);fur.obox(x,z,1,0,0.22,0.2,y,y+1.15,_col.set('#d52b1e'));fur.obox(x,z,1,0,0.24,0.22,y+1.15,y+1.3,_col.set('#b8241a'));continue;}
    if(t==='tel'){const y=g(x,z);fur.obox(x,z,1,0,0.45,0.45,y,y+2.2,_col.set('#bfe0d0'));fur.obox(x,z,1,0,0.5,0.5,y+2.2,y+2.35,_col.set('#3a8a5a'));continue;}
    if(t==='bike'){const y=g(x,z);for(let k=-2;k<=2;k++)fur.obox(x+k*0.7,z,1,0,0.03,0.5,y,y+0.8,_col.set('#8e979e'));continue;}
    if(t==='shop'){const st=signStyle(name,brand,kind);if(!st.text)continue;
      // the facade nearest to the shop point
      let best=null;for(const b of cityB){if(Math.abs(b.cx-x)>40||Math.abs(b.cz-z)>40)continue;const f=b.foot,n=f.length/2;
        for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],dx=f[j*2]-ax,dz=f[j*2+1]-az,l2=dx*dx+dz*dz;if(l2<4)continue;const u=clamp(((x-ax)*dx+(z-az)*dz)/l2,0.15,0.85);const qx=ax+dx*u,qz=az+dz*u;const d=Math.hypot(qx-x,qz-z);
          if(d<18&&(!best||d<best.d)){const L=Math.sqrt(l2);let nx=dz/L,nz=-dx/L;if((qx-b.cx)*nx+(qz-b.cz)*nz<0){nx=-nx;nz=-nz;}best={d,qx,qz,nx,nz,len:L,b};}}}
      const uv=atlasSlot(A,st);if(!uv)continue;
      if(best){const y=demH(best.qx,best.qz)+3.3;const w=Math.min(4.2,best.len*0.8);addSign(sg,best.qx+best.nx*0.12,y,best.qz+best.nz*0.12,best.nz,-best.nx,w,w/4,uv,false);
        if(st.band){fur.obox(best.qx+best.nx*0.25,best.qz+best.nz*0.25,-best.nz,best.nx,Math.min(6,best.len*0.45),0.22,y-0.95,y-0.62,_col.set(st.band));}}
      else{const y=g(x,z);fur.obox(x,z,1,0,0.06,0.06,y,y+3,_col.set('#8e979e'));addSign(sg,x,y+3.4,z,1,0,2.2,0.55,uv,true);}}
  }
  if(!fur.empty){const m=new THREE.Mesh(fur.geo(),MAT.top);m.castShadow=true;m.receiveShadow=true;grp.add(m);}
  if(!zb.empty){grp.add(new THREE.Mesh(zb.geo(),MAT.road));}
  if(!lit.empty){grp.add(new THREE.Mesh(lit.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));}
  if(!sg.empty){const tex=new THREE.CanvasTexture(A.cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;const m=new THREE.Mesh(sg.geo(),new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.25}));m.userData.ownTex=tex;grp.add(m);}
}
/* a flat sign quad facing (−uz, ux) with atlas uv [u0,v0,u1,v1] */
function addSign(gb,cx,cy,cz,ux,uz,w,h,uv,both){const nx=-uz,nz=ux;const A=[cx-ux*w/2,cy-h/2,cz-uz*w/2],B=[cx+ux*w/2,cy-h/2,cz+uz*w/2],C=[cx+ux*w/2,cy+h/2,cz+uz*w/2],D=[cx-ux*w/2,cy+h/2,cz-uz*w/2];
  gb.tri(A,B,C,nx,0,nz,_col.set('#ffffff'),[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]]);gb.tri(A,C,D,nx,0,nz,_col.set('#ffffff'),[uv[0],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]);}

/* whole-city overview photo (6 m/px) for the far terrain and the colours of the distant building blocks */
const OVERVIEW={u:{value:null},r:{value:new THREE.Vector4(-10440,-10740,0,0)},W:14080,H:16640};const LODINST={m:null,items:null};
function loadOverview(){new THREE.TextureLoader().load(DATA+'city/overview.jpg',t=>{t.colorSpace=THREE.SRGBColorSpace;OVERVIEW.u.value=t;OVERVIEW.r.value.set(-10440,-10740,OVERVIEW.W,OVERVIEW.H);
  try{const c=document.createElement('canvas');c.width=t.image.width;c.height=t.image.height;const x=c.getContext('2d');x.drawImage(t.image,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
    if(LODINST.m){const [LNX,LNZ,LG0]=META.lod;const cc=new THREE.Color(),c2=new THREE.Color();let n=0;for(const [i,j] of LODINST.items){const X=X0+(i+1)*LG0,Z=Z0+(j+1)*LG0;const u=Math.floor((X+10440)/OVERVIEW.W*c.width),v=Math.floor((Z+10740)/OVERVIEW.H*c.height);
      if(u>=0&&v>=0&&u<c.width&&v<c.height){const k=(v*c.width+u)*4;if(d[k]+d[k+1]+d[k+2]>20){LODINST.m.getColorAt(n,cc);c2.setRGB(d[k]/255,d[k+1]/255,d[k+2]/255,THREE.SRGBColorSpace);cc.lerp(c2,0.55);LODINST.m.setColorAt(n,cc);}}n++;}LODINST.m.instanceColor.needsUpdate=true;}}catch(e){}});}

/* ================= 神奈川県全域: streamed straight from the GSI tile servers (CORS-enabled) =================
   Outside the hand-made Fujisawa world the ground is built on the fly:
   - far layer : zoom-11 tiles over all of Kanagawa, relief from dem_png z11, aerial photo from z13 (≈15 m/px) — loaded once
   - near layer: zoom-14 tiles (≈2 km) around the player, relief from dem_png z14, photo from z16 (≈2 m/px),
                 and the buildings of the 電子国土基本図 vector tiles (z16) extruded by kind (普通 / 堅ろう / 高層)
   Data: 地理院タイル（国土地理院） — 標高タイル, シームレス空中写真, 地理院地図Vector. */
const KANA={lat0:35.12,lat1:35.69,lon0:138.90,lon1:139.82};
const KB={x0:(KANA.lon0-LON0)*MX,x1:(KANA.lon1-LON0)*MX,z0:-(KANA.lat1-LAT0)*MZ,z1:-(KANA.lat0-LAT0)*MZ};
const GSI='https://cyberjapandata.gsi.go.jp/xyz/';
const t2lon=(x,z)=>x/2**z*360-180,t2lat=(y,z)=>{const n=Math.PI-2*Math.PI*y/2**z;return 180/Math.PI*Math.atan(0.5*(Math.exp(n)-Math.exp(-n)));};
const lon2t=(lon,z)=>(lon+180)/360*2**z,lat2t=(lat,z)=>{const r=lat*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z;};
const g2ll=(x,z)=>[LAT0-z/MZ,LON0+x/MX];
function loadImg(url){return new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=()=>res(null);im.src=url;});}
async function demTile(z,x,y){const im=await loadImg(`${GSI}dem_png/${z}/${x}/${y}.png`);const H=new Float32Array(256*256);if(!im)return H;
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,256,256).data;
  for(let i=0;i<65536;i++){const r=d[i*4],gg=d[i*4+1],b=d[i*4+2];if(r===128&&gg===0&&b===0){H[i]=-2;continue;}let v=r*65536+gg*256+b;if(v>=8388608)v-=16777216;H[i]=v*0.01;}return H;}
async function photoMosaic(z,x0,y0,n,px=256){const c=document.createElement('canvas');c.width=c.height=n*px;const g=c.getContext('2d');g.fillStyle='#2c5a74';g.fillRect(0,0,c.width,c.height); // open sea has no photo tiles
  await Promise.all([...Array(n*n)].map(async(_,k)=>{const i=k%n,j=Math.floor(k/n);const im=await loadImg(`${GSI}seamlessphoto/${z}/${x0+i}/${y0+j}.jpg`);if(im)g.drawImage(im,i*px,j*px,px,px);}));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
/* material: the photo is laid on by the tile's own (lon,lat) → uv; the hand-made world rectangle is cut out */
function regionMat(tex,far){const m=new THREE.MeshLambertMaterial({map:tex,fog:true});
  m.onBeforeCompile=sh=>{sh.uniforms.uW={value:new THREE.Vector4(WORLD.x0+60,WORLD.z0+60,WORLD.x1-60,WORLD.z1-60)};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRW=(modelMatrix*vec4(transformed,1.0)).xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRW;uniform vec4 uW;').replace('#include <clipping_planes_fragment>',far?'#include <clipping_planes_fragment>':'#include <clipping_planes_fragment>\nif(vRW.x>uW.x&&vRW.x<uW.z&&vRW.y>uW.y&&vRW.y<uW.w)discard;')
      .replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=0.88;');};
  m.customProgramCacheKey=()=>'region'+(far?'f':'n');return m;}
/* grid mesh of one slippy tile: vertices at exact lat/lon, heights from the DEM, uv = position in the tile */
function tileMesh(z,x,y,H,N,tex,far){const P=[],U=[],I=[];
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const lon=t2lon(x+i/N,z),lat=t2lat(y+j/N,z);const gx=(lon-LON0)*MX,gz=-(lat-LAT0)*MZ;
    const hi=Math.min(255,Math.round(i/N*255)),hj=Math.min(255,Math.round(j/N*255));const h=H[hj*256+hi];P.push(gx,(h<-1?-3:h)-(far?6:0.6),gz);U.push(i/N,1-j/N);}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;I.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,regionMat(tex,far));m.receiveShadow=!far;return m;}
/* ---------- minimal Mapbox Vector Tile reader (only what the building layer needs) ---------- */
function mvtBuildings(buf){const u8=new Uint8Array(buf);let p=0;const out=[];
  const varint=()=>{let r=0,s=0,b;do{b=u8[p++];r+=(b&0x7f)*2**s;s+=7;}while(b&0x80);return r;};
  const skip=w=>{if(w===0)varint();else if(w===1)p+=8;else if(w===2){const l=varint();p+=l;}else if(w===5)p+=4;};
  while(p<u8.length){const tag=varint();const f=tag>>>3,w=tag&7;if(f!==3||w!==2){skip(w);continue;}const len=varint();const end=p+len;
    let name='',extent=4096;const keys=[],vals=[],feats=[];
    while(p<end){const t2=varint();const f2=t2>>>3,w2=t2&7;
      if(f2===1&&w2===2){const l=varint();name=new TextDecoder().decode(u8.subarray(p,p+l));p+=l;}
      else if(f2===3&&w2===2){const l=varint();keys.push(new TextDecoder().decode(u8.subarray(p,p+l)));p+=l;}
      else if(f2===4&&w2===2){const l=varint();const e2=p+l;let v=null;while(p<e2){const t3=varint();const f3=t3>>>3,w3=t3&7;if(f3===1&&w3===2){const l3=varint();v=new TextDecoder().decode(u8.subarray(p,p+l3));p+=l3;}else if((f3===4||f3===5||f3===6)&&w3===0){v=varint();}else skip(w3);}vals.push(v);}
      else if(f2===5&&w2===0)extent=varint();
      else if(f2===2&&w2===2){const l=varint();feats.push([p,p+l]);p+=l;}
      else skip(w2);}
    p=end;if(name!=='building')continue;
    for(const [a,b] of feats){let q=p;p=a;let type=0,tags=[],geom=[];
      while(p<b){const t3=varint();const f3=t3>>>3,w3=t3&7;
        if(f3===2&&w3===2){const l=varint();const e=p+l;while(p<e)tags.push(varint());}
        else if(f3===3&&w3===0)type=varint();
        else if(f3===4&&w3===2){const l=varint();const e=p+l;while(p<e)geom.push(varint());}
        else skip(w3);}
      p=q;if(type!==3)continue;let code=0;for(let i=0;i<tags.length;i+=2)if(keys[tags[i]]==='ftCode')code=+vals[tags[i+1]];
      const rings=[];let cx=0,cy=0,ring=null;for(let i=0;i<geom.length;){const cmd=geom[i]&7,cnt=geom[i]>>3;i++;
        if(cmd===7){if(ring&&ring.length>2)rings.push(ring);ring=null;continue;}
        for(let k=0;k<cnt;k++){const dx=geom[i++],dy=geom[i++];cx+=(dx>>>1)^-(dx&1);cy+=(dy>>>1)^-(dy&1);if(cmd===1){ring=[[cx,cy]];}else ring.push([cx,cy]);}}
      let got=false;for(const r of rings){let s2=0;for(let i=0;i<r.length;i++){const j=(i+1)%r.length;s2+=r[i][0]*r[j][1]-r[j][0]*r[i][1];}if(s2>0){out.push({code,ring:r,extent});got=true;}}  // exterior rings (clockwise on screen)
      if(!got&&rings.length)out.push({code,ring:rings[0],extent});}
    break;}
  return out;}
/* ---------- the two layers ---------- */
const REGON={value:0};const REG={far:new Map(),near:new Map(),dem:new Map(),busy:0,started:false};
function regionH(x,z){const [lat,lon]=g2ll(x,z);
  for(const zz of [14,11]){const fx=lon2t(lon,zz),fy=lat2t(lat,zz);const key=zz+'/'+Math.floor(fx)+'/'+Math.floor(fy);const H=REG.dem.get(key);if(!H)continue;
    const u=(fx-Math.floor(fx))*255,v=(fy-Math.floor(fy))*255;const i=Math.min(254,u|0),j=Math.min(254,v|0),a=u-i,b=v-j;
    const h=(H[j*256+i]*(1-a)+H[j*256+i+1]*a)*(1-b)+(H[(j+1)*256+i]*(1-a)+H[(j+1)*256+i+1]*a)*b;return h<-1?-3:h;}
  return -3;}
const inWorld=(x,z,m=0)=>x>WORLD.x0+m&&x<WORLD.x1-m&&z>WORLD.z0+m&&z<WORLD.z1-m;
async function loadFarTile(x,y){const key=x+'/'+y;if(REG.far.has(key))return;REG.far.set(key,null);
  const H=await demTile(11,x,y);REG.dem.set('11/'+key,H);const tex=await photoMosaic(13,x*4,y*4,4);const m=tileMesh(11,x,y,H,48,tex,true);m.position.y=5.5;m.renderOrder=-5;farScene.add(m);REG.far.set(key,m);}
function startRegion(){if(REG.started)return;REG.started=true;
  const x0=Math.floor(lon2t(KANA.lon0,11)),x1=Math.floor(lon2t(KANA.lon1,11)),y0=Math.floor(lat2t(KANA.lat1,11)),y1=Math.floor(lat2t(KANA.lat0,11));
  (async()=>{const jobs=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)jobs.push([x,y]);const px=P.x,pz=P.z;jobs.sort((a,b)=>{const c=t=>{const lo=t2lon(t[0]+0.5,11),la=t2lat(t[1]+0.5,11);return Math.hypot((lo-LON0)*MX-px,-(la-LAT0)*MZ-pz);};return c(a)-c(b);});
    let n=0;for(const [x,y] of jobs){await loadFarTile(x,y);if(++n===6)REGON.value=1;}REGON.value=1;console.log('LOG region far tiles',REG.far.size);})();}
const BLD_H={3101:[5.5,8],3102:[9,22],3103:[30,60],3111:[3,4.5],3112:[4,7]};
async function loadNearTile(x,y,withB){const key=x+'/'+y;const ex=REG.near.get(key);if(ex&&(ex.b||!withB))return;if(ex&&ex.loading)return;
  const rec=ex||{loading:true,grp:null,b:false};REG.near.set(key,rec);rec.loading=true;
  if(!rec.grp){const H=await demTile(14,x,y);REG.dem.set('14/'+key,H);const tex=await photoMosaic(16,x*4,y*4,4);rec.tex=tex;rec.grp=new THREE.Group();rec.grp.add(tileMesh(14,x,y,H,isTouch?40:64,tex,false));scene.add(rec.grp);}
  if(withB&&!rec.b){rec.b=true;const fac=new GB(),roof=new GB(),cols=[];
    await Promise.all([...Array(16)].map(async(_,k)=>{const bx=x*4+k%4,by=y*4+Math.floor(k/4);let buf=null;try{const r=await fetch(`${GSI}experimental_bvmap/16/${bx}/${by}.pbf`);if(r.ok)buf=await r.arrayBuffer();}catch(e){}
      if(!buf)return;for(const b of mvtBuildings(buf)){const f=new Float32Array(b.ring.length*2);let cx=0,cz=0;
        for(let i=0;i<b.ring.length;i++){const lon=t2lon(bx+b.ring[i][0]/b.extent,16),lat=t2lat(by+b.ring[i][1]/b.extent,16);f[i*2]=(lon-LON0)*MX;f[i*2+1]=-(lat-LAT0)*MZ;cx+=f[i*2];cz+=f[i*2+1];}
        cx/=b.ring.length;cz/=b.ring.length;if(inWorld(cx,cz,40))continue;const hr=BLD_H[b.code]||[5,8];const r0=hashf(Math.round(cx*3+cz*7));const area=Math.abs(polyArea(f));
        let Hh=hr[0]+(hr[1]-hr[0])*r0;if(b.code===3102&&area>1500)Hh*=1.4;let gmin=1e9;for(let i=0;i<f.length;i+=2)gmin=Math.min(gmin,regionH(f[i],f[i+1]));if(gmin<-1)continue;
        const sty=b.code===3101?(r0<0.6?FAC.HOUSE_A:FAC.HOUSE_B):b.code===3103?FAC.OFFICE_GLASS:b.code===3102?(r0<0.5?FAC.MANSION:r0<0.8?FAC.OFFICE:FAC.SHOP):FAC.WAREHOUSE;
        const y0=gmin-0.3,y1=gmin+Hh;const wc=_col.set(b.code===3101?WALLH[Math.floor(r0*WALLH.length)]:WALLO[Math.floor(r0*WALLO.length)]).lerp(_col2.set('#ffffff'),0.45).clone();
        if(b.code===3101&&area<300){const rh=Math.min(2.4,Hh*0.3);facadeWalls(fac,f,y0,y1-rh,wc,sty,2.8);roofOn(f,cx,cz,y1-rh,0,r0,roof);}
        else{facadeWalls(fac,f,y0,y1,wc,sty,Hh/Math.max(1,Math.round(Hh/3.2)));const tris=tri2(f);for(const t of tris)roof.tri([f[t[0]*2],y1,f[t[0]*2+1]],[f[t[1]*2],y1,f[t[1]*2+1]],[f[t[2]*2],y1,f[t[2]*2+1]],0,1,0,_col.set('#ffffff'));}
        cols.push(addPoly(f,y0,y1));}}));
    if(!fac.empty){const m=new THREE.Mesh(fac.geo(),facadeMat());m.castShadow=true;m.receiveShadow=true;rec.grp.add(m);}
    if(!roof.empty){const m=new THREE.Mesh(roof.geo(),regionRoofMat(rec.tex,x,y));m.castShadow=true;rec.grp.add(m);}
    rec.cols=cols;}
  rec.loading=false;}
/* roof photo: same tile texture, projected from (lon,lat) of each fragment */
function regionRoofMat(tex,x,y){const lon0=t2lon(x,14),lon1=t2lon(x+1,14),lat0=t2lat(y,14),lat1=t2lat(y+1,14);
  const m=new THREE.MeshLambertMaterial({map:tex});m.onBeforeCompile=sh=>{sh.uniforms.uR={value:new THREE.Vector4((lon0-LON0)*MX,-(lat0-LAT0)*MZ,(lon1-LON0)*MX,-(lat1-LAT0)*MZ)};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRW2;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRW2=(modelMatrix*vec4(transformed,1.0)).xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRW2;uniform vec4 uR;').replace('#include <map_fragment>','vec2 ruv=vec2((vRW2.x-uR.x)/(uR.z-uR.x),1.0-(vRW2.y-uR.y)/(uR.w-uR.y));diffuseColor*=texture2D(map,ruv);diffuseColor.rgb*=0.9;');};
  m.customProgramCacheKey=()=>'regionroof';return m;}
let regT=0;
function updateRegion(dt,px,pz){if(!REG.started)return;regT-=dt;if(regT>0)return;regT=0.6;
  const [lat,lon]=g2ll(px,pz);const fx=lon2t(lon,14),fy=lat2t(lat,14);const cx=Math.floor(fx),cy=Math.floor(fy);const R=1;const want=new Set();
  for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const x=cx+i,y=cy+j;const lo0=t2lon(x,14),lo1=t2lon(x+1,14),la0=t2lat(y+1,14),la1=t2lat(y,14);
    const gx0=(lo0-LON0)*MX,gx1=(lo1-LON0)*MX,gz0=-(la1-LAT0)*MZ,gz1=-(la0-LAT0)*MZ;if(gx0>WORLD.x0+60&&gx1<WORLD.x1-60&&gz0>WORLD.z0+60&&gz1<WORLD.z1-60)continue;
    if(lo1<KANA.lon0||lo0>KANA.lon1||la1<KANA.lat0||la0>KANA.lat1)continue;
    const d=Math.hypot(clamp(px,gx0,gx1)-px,clamp(pz,gz0,gz1)-pz);want.add(x+'/'+y);loadNearTile(x,y,d<(isTouch?700:1300));}
  for(const [k,rec] of REG.near){if(want.has(k)||rec.loading)continue;if(rec.grp){scene.remove(rec.grp);rec.grp.traverse(o=>{if(o.isMesh){o.geometry.dispose();}});}if(rec.tex)rec.tex.dispose();if(rec.cols)removeColl(rec.cols);REG.near.delete(k);REG.dem.delete('14/'+k);}}
/* place names outside the hand-made world */
const KANA_TOWNS=[['横浜市','Yokohama',35.4437,139.6380],['川崎市','Kawasaki',35.5308,139.7030],['相模原市','Sagamihara',35.5713,139.3732],['横須賀市','Yokosuka',35.2813,139.6722],['平塚市','Hiratsuka',35.3354,139.3496],['鎌倉市','Kamakura',35.3192,139.5467],
  ['藤沢市','Fujisawa',35.3389,139.4874],['小田原市','Odawara',35.2645,139.1522],['茅ヶ崎市','Chigasaki',35.3341,139.4040],['逗子市','Zushi',35.2955,139.5806],['三浦市','Miura',35.1440,139.6206],['秦野市','Hadano',35.3747,139.2203],['厚木市','Atsugi',35.4430,139.3619],
  ['大和市','Yamato',35.4876,139.4580],['伊勢原市','Isehara',35.4027,139.3147],['海老名市','Ebina',35.4466,139.3909],['座間市','Zama',35.4884,139.4078],['南足柄市','Minamiashigara',35.3209,139.0995],['綾瀬市','Ayase',35.4370,139.4269],
  ['葉山町','Hayama',35.2723,139.5862],['寒川町','Samukawa',35.3727,139.3846],['大磯町','Ōiso',35.3066,139.3110],['二宮町','Ninomiya',35.2992,139.2556],['箱根町','Hakone',35.2325,139.1069],['真鶴町','Manazuru',35.1586,139.1381],['湯河原町','Yugawara',35.1478,139.1084],
  ['愛川町','Aikawa',35.5289,139.3236],['清川村','Kiyokawa',35.4825,139.2753],['山北町','Yamakita',35.3602,139.0839],['開成町','Kaisei',35.3348,139.1236],['松田町','Matsuda',35.3434,139.1394],['大井町','Ōi',35.3263,139.1567],['中井町','Nakai',35.3311,139.2189]];
function kanaArea(x,z){const [lat,lon]=g2ll(x,z);let best=null;for(const t of KANA_TOWNS){const d=Math.hypot((t[2]-lat)*111,(t[3]-lon)*90.8);if(!best||d<best.d)best={d,t};}return best&&best.d<12?{city:'神奈川県',name:best.t[0],en:best.t[1]}:{city:'',name:'神奈川県',en:'Kanagawa'};}

/* ================= hand-built stations: shared toolkit =================
   A station file registers ST_CUSTOM[name] = {lines:Set(lineKeys), build()} and may ask for
   - LINE_EXT[key]=metres      : extend a line before its first point (tunnel tails beyond a terminal)
   - PROF_ADJ.push({key,s0,s1,y,blend}) : force the rail level (platform depth) over a stretch
   - LANE_ADJ.push({key,s0,s1,lo,hi,blend}) : force the two track offsets (island platforms)
   - ST_S[key+'|'+name]=s      : where trains of that line stop
   - BLD_CLEAR.push([cx,cz,ang,hu,hv]) : no city building may stand here
   - HOLES (via terrainHole)   : the ground is cut open (stair wells to the street)
   The builders use the same GB / collider / zone machinery as the generic stations. */
const NO_LOOP=new Set(),BLD_SPLIT=[],ST_TRACKS={},STATION_ZONE=[];const ST_CUSTOM={},LINE_EXT={},PROF_ADJ=[],LANE_ADJ=[],ST_S={},BLD_CLEAR=[],PLAT_CLEAR=[],HOLES=[];
/* hole list lives in a small float texture, not in uniforms: phones only allow a few hundred uniform vectors per shader */
const HOLE_MAX=64,HOLE_DATA=new Float32Array(HOLE_MAX*2*4);const HOLE_TEX=new THREE.DataTexture(HOLE_DATA,HOLE_MAX*2,1,THREE.RGBAFormat,THREE.FloatType);HOLE_TEX.magFilter=HOLE_TEX.minFilter=THREE.NearestFilter;HOLE_TEX.needsUpdate=true;
const HOLE_U={value:HOLE_TEX},HOLE_N={value:0};
function terrainHole(cx,cz,ang,hu,hv){const i=HOLES.length;if(i>=HOLE_MAX)return;HOLES.push([cx,cz,ang,hu,hv]);HOLE_DATA.set([cx,cz,Math.cos(ang),Math.sin(ang),hu,hv,0,0],i*8);HOLE_TEX.needsUpdate=true;HOLE_N.value=HOLES.length;}
function inHole(x,z,m=0){for(const h of HOLES){const dx=x-h[0],dz=z-h[1],c=Math.cos(h[2]),s=Math.sin(h[2]);if(Math.abs(dx*c+dz*s)<h[3]+m&&Math.abs(-dx*s+dz*c)<h[4]+m)return true;}return false;}
/* patch a terrain material so fragments inside a hole are dropped */
function holePatch(sh){sh.uniforms.uHoleTex=HOLE_U;sh.uniforms.uHoleN=HOLE_N;
  if(!sh.vertexShader.includes('varying vec3 vPW'))sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPW=(modelMatrix*vec4(transformed,1.0)).xyz;');
  if(!sh.fragmentShader.includes('varying vec3 vPW'))sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform highp sampler2D uHoleTex;uniform int uHoleN;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    for(int i=0;i<64;i++){if(i>=uHoleN)break;vec4 a=texelFetch(uHoleTex,ivec2(i*2,0),0);vec4 b=texelFetch(uHoleTex,ivec2(i*2+1,0),0);vec2 d=vPW.xz-a.xy;if(abs(d.x*a.z+d.y*a.w)<b.x&&abs(-d.x*a.w+d.y*a.z)<b.y)discard;}`);}
/* fine ground detail (grain of asphalt, soil, grass) that fades in near the camera so close-up ground is not a smooth smear */
const DETAILTEX=(()=>{const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const img=x.createImageData(S,S);const R=mulberry32(5);
  const oct=[[8,0.5],[32,0.3],[128,0.2]];const grids=oct.map(([n])=>{const g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=R();return g;});
  for(let y=0;y<S;y++)for(let X=0;X<S;X++){let v=0,w=0;oct.forEach(([n,a],k)=>{const fx=X/S*n,fy=y/S*n,i=Math.floor(fx),j=Math.floor(fy),tx=fx-i,ty=fy-j;const g=grids[k];const q=(a2,b2)=>g[((b2%n+n)%n)*n+((a2%n+n)%n)];
      const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);v+=a*((q(i,j)*(1-sx)+q(i+1,j)*sx)*(1-sy)+(q(i,j+1)*(1-sx)+q(i+1,j+1)*sx)*sy);w+=a;});
    const o=(y*S+X)*4;const fine=R();img.data[o]=Math.round(v/w*255);img.data[o+1]=Math.round(fine*255);img.data[o+2]=Math.round((v/w*0.6+fine*0.4)*255);img.data[o+3]=255;}
  x.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;})();
function detailPatch(sh,big,fine,amt){sh.uniforms.uDet={value:DETAILTEX};
  if(!sh.vertexShader.includes('varying vec3 vPW'))sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPW=(modelMatrix*vec4(transformed,1.0)).xyz;');
  if(!sh.fragmentShader.includes('varying vec3 vPW'))sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPW;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uDet;').replace('#include <alphamap_fragment>',`#include <alphamap_fragment>
    {float dist=distance(cameraPosition,vPW);float f=(1.0-smoothstep(30.0,260.0,dist))*${amt.toFixed(2)};
     float a=texture2D(uDet,vPW.xz*${big.toFixed(4)}).r,b=texture2D(uDet,vPW.xz*${fine.toFixed(4)}).r,c=texture2D(uDet,vPW.xz*${(fine*4.3).toFixed(4)}).b;diffuseColor.rgb*=mix(1.0,0.72+0.2*a+0.2*b+0.16*c,f);}${sh.fragmentShader.includes('float gn2(')?GFX.GROUND_DET:''}`);}
TERRAINMAT.onBeforeCompile=sh=>{holePatch(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+GFX.GROUND_FN);detailPatch(sh,0.03,0.21,1.0);};TERRAINMAT.customProgramCacheKey=()=>'terrainHolesDet';
MAT.road&&0;
function inClear(x,z,L=BLD_CLEAR){for(const b of L){const dx=x-b[0],dz=z-b[1],c=Math.cos(b[2]),s=Math.sin(b[2]);if(Math.abs(dx*c+dz*s)<b[3]&&Math.abs(-dx*s+dz*c)<b[4])return true;}return false;}
/* apply line tweaks: called from initLines / railProfile */
function extendLineData(k,D){const e=LINE_EXT[k];if(!e)return D;const p=D.pts;const a=p[0],b=p[1];const dx=a[0]-b[0],dz=a[1]-b[1],l=Math.hypot(dx,dz)||1;const n=Math.round(e/10);const ext=n*10;
  const pts=[[a[0]+dx/l*ext,a[1]+dz/l*ext],...p];const flags=D.flags?[...Array(n).fill(D.flags[0]),...D.flags]:D.flags;const offs=D.offs?[...Array(n).fill(D.offs[0]),...D.offs]:D.offs;
  for(const q of ST_SHIFT)if(q.key===k)q.by=ext;return {...D,pts,flags,offs};}
const ST_SHIFT=[];
function applyLaneAdj(l){for(const a of LANE_ADJ){if(a.key!==l.key)continue;const o=l.path.offs;if(!o)continue;
    if(a.follow){const sc=(a.s0+a.s1)/2,h=(a.s1-a.s0)/2+a.blend;const fl=passProfile(l,sc,a.lo,h),fh=passProfile(l,sc,a.hi,h);for(let i=0;i<o.length;i++){const s=i*10;if(s<sc-h||s>sc+h)continue;const w=1-smooth(h-40,h,Math.abs(s-sc));o[i]=[lerp(o[i][0],fl(s),w),lerp(o[i][1],fh(s),w)];}continue;}
  for(let i=0;i<o.length;i++){const s=i*10;let w=0;if(s>=a.s0&&s<=a.s1)w=1;else if(s<a.s0)w=1-smooth(0,a.blend,a.s0-s);else w=1-smooth(0,a.blend,s-a.s1);if(w<=0)continue;o[i]=[lerp(o[i][0],a.lo,w),lerp(o[i][1],a.hi,w)];}}}
function applyProfAdj(l,out,step){for(const a of PROF_ADJ){if(a.key!==l.key)continue;for(let i=0;i<out.length;i++){const s=i*step;let w=0;if(s>=a.s0&&s<=a.s1)w=1;else if(s<a.s0)w=1-smooth(0,a.blend,a.s0-s);else w=1-smooth(0,a.blend,s-a.s1);if(w>0)out[i]=lerp(out[i],a.y,w);}}}
/* ---------- builder helpers ---------- */
/* frame: origin (ox,oz), unit axis (ux,uz); local (a,b) → world */
function stFrame(ox,oz,ang){const ux=Math.cos(ang),uz=Math.sin(ang),vx=-uz,vz=ux;return{ox,oz,ang,ux,uz,vx,vz,W:(a,b)=>[ox+ux*a+vx*b,oz+uz*a+vz*b]};}
/* hollow room (inner faces), with optional face mask; registers a zone + indoor box so terrain is ignored and the camera stays inside */
function roomShell(gb,F,a0,a1,b0,b1,y0,y1,colWall,colFloor,colCeil,opt={}){const c=F.W((a0+a1)/2,(b0+b1)/2);const hu=(a1-a0)/2,hv=(b1-b0)/2;
  if(opt.walls!==false)gb.obox(c[0],c[1],F.ux,F.uz,hu,hv,y0,y1,colWall,(opt.wallMask??(4|8|16|32)));
  if(colFloor)gb.obox(c[0],c[1],F.ux,F.uz,hu,hv,y0-0.3,y0,colFloor,1);if(colCeil)gb.obox(c[0],c[1],F.ux,F.uz,hu,hv,y1,y1+0.3,colCeil,2);return{c,hu,hv};}
function regZone(F,a0,a1,b0,b1,y0,y1,name,line,floorC,conc,indoor=true){const c=F.W((a0+a1)/2,(b0+b1)/2);const z={cx:c[0],cz:c[1],c:Math.cos(F.ang),s:Math.sin(F.ang),hl:(a1-a0)/2,hw:(b1-b0)/2,y0,y1,name,line,floorC,conc:conc||{cx:c[0],cz:c[1]}};ZONES.push(z);
  if(indoor)INDOOR.push({cx:c[0],cz:c[1],c:z.c,s:z.s,hl:z.hl,hw:z.hw,y0:y0,y1:y1,zone:true});return z;}
/* walls as colliders along the outline of a local rectangle (with gaps [[side,from,to],...]; sides 0:b0 1:b1 2:a0 3:a1) */
function rectWalls(colls,F,a0,a1,b0,b1,y0,y1,gaps=[]){const seg=(side,p0,p1)=>{const g=gaps.filter(q=>q[0]===side).sort((x,y)=>x[1]-y[1]);let a=p0;const out=[];for(const q of g){if(q[1]>a)out.push([a,q[1]]);a=Math.max(a,q[2]);}if(a<p1)out.push([a,p1]);return out;};
  for(const [s0,s1] of seg(0,a0,a1)){const c=F.W((s0+s1)/2,b0-0.15);colls.push(addOBB(c[0],c[1],(s1-s0)/2,0.15,F.ang,y0,y1));}
  for(const [s0,s1] of seg(1,a0,a1)){const c=F.W((s0+s1)/2,b1+0.15);colls.push(addOBB(c[0],c[1],(s1-s0)/2,0.15,F.ang,y0,y1));}
  for(const [s0,s1] of seg(2,b0,b1)){const c=F.W(a0-0.15,(s0+s1)/2);colls.push(addOBB(c[0],c[1],0.15,(s1-s0)/2,F.ang,y0,y1));}
  for(const [s0,s1] of seg(3,b0,b1)){const c=F.W(a1+0.15,(s0+s1)/2);colls.push(addOBB(c[0],c[1],0.15,(s1-s0)/2,F.ang,y0,y1));}}
/* floor slab with rectangular openings (local coords), as geometry + collider strips */
function slabWithHoles(gb,colls,F,a0,a1,b0,b1,y,th,holes,colTop,colBot){const vc=[b0,b1];for(const h of holes){vc.push(clamp(h[2],b0,b1),clamp(h[3],b0,b1));}vc.sort((p,q)=>p-q);
  for(let i=0;i<vc.length-1;i++){const v0=vc[i],v1=vc[i+1];if(v1-v0<0.05)continue;const vm=(v0+v1)/2;const hs=holes.filter(h=>vm>h[2]&&vm<h[3]).sort((p,q)=>p[0]-q[0]);let a=a0;
    const put=(p0,p1)=>{if(p1-p0<0.05)return;const c=F.W((p0+p1)/2,(v0+v1)/2);gb.obox(c[0],c[1],F.ux,F.uz,(p1-p0)/2,(v1-v0)/2,y-th,y,colTop,1);if(colBot)gb.obox(c[0],c[1],F.ux,F.uz,(p1-p0)/2,(v1-v0)/2,y-th,y,colBot,2);colls.push(addOBB(c[0],c[1],(p1-p0)/2,(v1-v0)/2,F.ang,y-th,y));};
    for(const h of hs){put(a,h[0]);a=Math.max(a,h[1]);}put(a,a1);}}
/* straight stair flight in a frame: from local (a,b) going +a (dir=1) or -a (dir=-1), top at yTop down to yBot; railings */
function flight(gb,colls,F,a,b,dir,yTop,yBot,w,col=COL.stair){const ang=F.ang+(dir>0?0:Math.PI);const p=F.W(a,b);const run=stairsGB(gb,colls,p[0],p[1],ang,yTop,yBot,w,col);
  for(const sd of [-1,1]){const q=F.W(a+dir*run/2,b+sd*(w/2+0.06));const len=Math.hypot(run,yTop-yBot);gb.obox(q[0],q[1],F.ux,F.uz,run/2,0.04,(yTop+yBot)/2+0.4,(yTop+yBot)/2+1.0,C_('#9aa3aa'),63);}
  return run;}
/* escalator look-alike beside a flight (visual only) */
function escalatorVis(gb,F,a,b,dir,yTop,yBot,w=1.2){const n=Math.ceil((yTop-yBot)/0.2);const run=(yTop-yBot)/Math.tan(30*Math.PI/180);
  for(let i=0;i<n;i++){const t=(i+0.5)/n;const q=F.W(a+dir*run*t,b);gb.obox(q[0],q[1],F.ux,F.uz,run/n/2+0.02,w/2,yBot+(yTop-yBot)*(1-t)-0.25,yBot+(yTop-yBot)*(1-t)-0.05,C_('#5a6168'),1|4|8);}
  for(const sd of [-1,1]){const q=F.W(a+dir*run/2,b+sd*(w/2+0.12));gb.obox(q[0],q[1],F.ux,F.uz,run/2,0.1,(yTop+yBot)/2,(yTop+yBot)/2+1.0,C_('#c9ced3'),63);}
  return run;}
/* hanging station sign (white board, line-colour band, name); returns sprite */
const SIGNC=new Map();
function signTex(text,sub,color,dark){const key=text+'|'+sub+'|'+color+dark;let t=SIGNC.get(key);if(t)return t;const cv=document.createElement('canvas');cv.width=512;cv.height=128;const x=cv.getContext('2d');
  x.fillStyle=dark?'#27323b':'#ffffff';x.fillRect(0,0,512,128);x.fillStyle=color;x.fillRect(0,104,512,24);x.fillStyle=dark?'#ffffff':'#1b1f24';x.textAlign='center';x.textBaseline='middle';
  x.font='800 56px "M PLUS Rounded 1c",sans-serif';x.fillText(text,256,sub?42:56);if(sub){x.font='500 22px "M PLUS Rounded 1c",sans-serif';x.fillStyle=dark?'#cfd8de':'#4b5a66';x.fillText(sub,256,86);}
  t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;SIGNC.set(key,t);return t;}
function signBoard(x,y,z,ang,w,h,text,sub,color,dark=false,twoSided=true){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:signTex(text,sub,color,dark),side:twoSided?THREE.DoubleSide:THREE.FrontSide}));
  m.position.set(x,y,z);m.rotation.y=-ang;scene.add(m);return m;}
/* register a platform polygon for boarding/alighting + collider */
function regPlatform(pts,top,line,under,coll=true){let b=null;if(coll){b=addPoly(pts,top-1.2,top);b.tag=0;b.plat=true;}let cx=0,cz=0;const n=pts.length/2;for(let i=0;i<n;i++){cx+=pts[i*2];cz+=pts[i*2+1];}cx/=n;cz/=n;
  const ux=pts[2]-pts[0],uz=pts[3]-pts[1],ul=Math.hypot(ux,uz);PLATBUILT.push({x:cx,z:cz,line,top,b:b||undefined,ux:ux/ul,uz:uz/ul,a0:-ul/2,a1:ul/2,w0:-Math.hypot(pts[6]-pts[0],pts[7]-pts[1])/2,w1:Math.hypot(pts[6]-pts[0],pts[7]-pts[1])/2,under:!!under,custom:true});return b;}
/* platform slab along a line with an outline in local frame (a along line); returns polygon */
function platformAlong(gb,colls,l,s0,s1,offIn,offOut,top,opt={}){const P=[];const N=Math.max(2,Math.ceil((s1-s0)/10));const L1=[],L2=[];
  for(let i=0;i<=N;i++){const s=s0+(s1-s0)*i/N;const a=l.path.at(s,offIn),b=l.path.at(s,offOut);L1.push([a.x,a.z]);L2.push([b.x,b.z]);}
  const poly=[...L1,...L2.reverse()];const flat=[];for(const p of poly)flat.push(p[0],p[1]);
  const y0=opt.y0??top-1.25;const edge=C_('#bdb6a8'),deck=C_(opt.deck||'#d6d0c2');
  for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz);if(len<0.05)continue;gb.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],top,q[1]],[p[0],top,p[1]],dz/len,0,-dx/len,edge);}
  const holes=opt.holes||[];const tris=tri2(flat);for(const t of tris){const A=[flat[t[0]*2],top,flat[t[0]*2+1]],B=[flat[t[1]*2],top,flat[t[1]*2+1]],C=[flat[t[2]*2],top,flat[t[2]*2+1]];gb.tri(A,B,C,0,1,0,deck);}
  // tactile strip and white edge line along the track side
  for(let i=0;i<N;i++){const sa=s0+(s1-s0)*i/N,sb=s0+(s1-s0)*(i+1)/N;const dir=Math.sign(offOut-offIn);for(const [o0,o1,c] of [[offIn+dir*0.08,offIn+dir*0.22,'#f4f4f2'],[offIn+dir*0.85,offIn+dir*1.15,'#f2d33c']]){const A=l.path.at(sa,o0),B=l.path.at(sb,o0),C2=l.path.at(sb,o1),D2=l.path.at(sa,o1);gb.quad([A.x,top+0.012,A.z],[B.x,top+0.012,B.z],[C2.x,top+0.012,C2.z],[D2.x,top+0.012,D2.z],0,1,0,C_(c));}}
  return flat;}
/* simple bench / vending / pillar dressing on a platform */
function platformDressing(gb,colls,l,s0,s1,offMid,top,opt={}){const every=opt.every||24;
  for(let s=s0+10;s<s1-8;s+=every){const p=l.path.at(s,offMid);const ang=Math.atan2(p.tz,p.tx);
    if(opt.pillars!==false){gb.obox(p.x,p.z,p.tx,p.tz,0.22,0.22,top,top+(opt.ph||3.6),C_(opt.pc||'#cfd4d8'));colls.push(addOBB(p.x,p.z,0.22,0.22,ang,top,top+3.6));}
    const q=l.path.at(s+5,offMid);gb.obox(q.x,q.z,q.tx,q.tz,0.9,0.22,top+0.42,top+0.48,C_('#2f6fb3'));gb.obox(q.x,q.z,q.tx,q.tz,0.9,0.03,top+0.48,top+0.85,C_('#2f6fb3'));gb.obox(q.x,q.z,q.tx,q.tz,0.05,0.05,top,top+0.42,C_('#8a949c'));}}

/* stair flight along any local axis direction (da,db) ∈ {(±1,0),(0,±1)} */
function stairDir(gb,colls,F,a,b,da,db,yTop,yBot,w,rail=true){const ang=F.ang+Math.atan2(db,da);const p=F.W(a,b);const run=stairsGB(gb,colls,p[0],p[1],ang,yTop,yBot,w);
  if(rail){const c=Math.cos(ang),s=Math.sin(ang);for(const sd of [-1,1]){const x=p[0]+c*run/2-s*sd*(w/2+0.05),z=p[1]+s*run/2+c*sd*(w/2+0.05);const yb=Math.min(yTop,yBot);
    gb.obox(x,z,c,s,run/2,0.03,(yTop+yBot)/2+0.85,(yTop+yBot)/2+0.95,C_('#a9b1b8'));}}return run;}
function flatPolyRect(F,a0,a1,b0,b1){const p=[F.W(a0,b0),F.W(a1,b0),F.W(a1,b1),F.W(a0,b1)];return [p[0][0],p[0][1],p[1][0],p[1][1],p[2][0],p[2][1],p[3][0],p[3][1]];}
/* glass partition with a collider */
function partition(gb,colls,F,a0,b0,a1,b1,y0,h=2.3,col='#bfd3df'){if(gb.glass)gb=gb.glass;const c=F.W((a0+a1)/2,(b0+b1)/2);const la=Math.abs(a1-a0)/2,lb=Math.abs(b1-b0)/2;gb.obox(c[0],c[1],F.ux,F.uz,Math.max(la,0.05),Math.max(lb,0.05),y0,y0+h,C_(col));colls.push(addOBB(c[0],c[1],Math.max(la,0.06),Math.max(lb,0.06),F.ang,y0,y0+h));}

/* interiors are lit by their own lamps: lambert + a self-lit share so ceilings are not tinted by the sky light */
const UGMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
UGMAT.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*0.62;');};UGMAT.customProgramCacheKey=()=>'ugmat';
const GLASSMAT=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:0.32,side:THREE.DoubleSide,depthWrite:false});

/* ================= 藤沢駅 (JR東日本・小田急・江ノ電) =================
   From the station descriptions and the aerial photo:
   - JR: two island platforms (1・2 on the freight line to the north, 3・4 on the passenger line), a bridge-level
     station building (橋上駅舎) over the tracks with the north–south free passage, decks to the north (サンパール広場)
     and to the south over the bus terminal towards ODAKYU 湘南 GATE.
   - 小田急: terminal south of JR, 2 island platforms / 3 tracks; concourse at ground beyond the buffer stops,
     the new 2F gate into the JR concourse, and the transfer overpass at the west end of the platforms.
   - 江ノ電: one track with an alighting and a boarding platform on the 2nd floor of ODAKYU 湘南 GATE.
   Frame F: origin on the JR line under the concourse, +a east along the tracks, +b south. */
(()=>{
const NAME='藤沢';
LINE_EXT.odn=50;LINE_EXT.ods=50;LINE_EXT.eno=30;              // tracks run on to the buffer stops
ST_S['odn|藤沢']=0;ST_S['ods|藤沢']=0;ST_S['eno|藤沢']=28.5;     // trains pull up to the buffers
NO_LOOP.add('eno|藤沢');
ST_TRACKS['odn|藤沢']=[8.7,0,-5.5];ST_TRACKS['ods|藤沢']=[8.7,0,-5.5]; // 1・2・3 tracks measured on the OSM rails at the platform middle; followed from there                                       // one track between the two platforms
BLD_CLEAR.push([-7,21,0,4,4],[-100,27,0,4,4]);              // the PLATEAU station blocks are rebuilt by hand
BLD_SPLIT.push({x:25,z:150,lo:17.6,hi:26.6},{x:-27,z:223,lo:17.6,hi:23.6});
const FL=20.2,ROOF=25.8;
function canopyAlong(gb,colls,l,s0,s1,off,w,top,h=4.2){for(let s=s0;s<s1;s+=5){const a=l.path.at(s,off);const ang=Math.atan2(a.tz,a.tx);gb.obox(a.x,a.z,a.tx,a.tz,2.55,w/2,top+h,top+h+0.25,C_('#c3c8cc'));(gb.inn||gb).obox(a.x,a.z,a.tx,a.tz,2.55,w/2-0.4,top+h-0.25,top+h,C_('#c5cacd'),2);}
  for(let s=s0+4;s<s1;s+=15){const a=l.path.at(s,off);gb.obox(a.x,a.z,a.tx,a.tz,0.2,0.2,top,top+h,C_('#7a858e'));colls.push(addOBB(a.x,a.z,0.2,0.2,0,top,top+h));
    gb.obox(a.x,a.z,-a.tz,a.tx,0.12,w/2-0.3,top+h-0.6,top+h-0.25,C_('#7a858e'));}}
function lightStrips(F,a0,a1,b0,b1,y,step=6){const lg=new GB();for(let a=a0+3;a<a1;a+=step)for(let b=b0+3;b<b1;b+=8){const c=F.W(a,b);lg.obox(c[0],c[1],F.ux,F.uz,1.4,0.16,y-0.06,y-0.01,C_('#ffffff'),2);}scene.add(new THREE.Mesh(lg.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));}
/* a roofed, glazed box at bridge level (concourse, overpass, decks) */
function hallBox(gb,colls,F,a0,a1,b0,b1,fl,roof,open=[]){const c=F.W((a0+a1)/2,(b0+b1)/2);const hu=(a1-a0)/2,hv=(b1-b0)/2;
  gb.obox(c[0],c[1],F.ux,F.uz,hu,hv,roof,roof+0.5,C_('#b9bfc4'));(gb.inn||gb).obox(c[0],c[1],F.ux,F.uz,hu,hv,roof-0.02,roof,C_('#f3f2ee'),2);
  gb.obox(c[0],c[1],F.ux,F.uz,hu,hv,fl-0.6,fl-0.4,C_('#9aa1a7'),2);
  gb.glass&&[[a0,a1,b0,b0],[a0,a1,b1,b1],[a0,a0,b0,b1],[a1,a1,b0,b1]].forEach(([p0,p1,q0,q1],i)=>{if(open.includes(i))return;const cc=F.W((p0+p1)/2,(q0+q1)/2);gb.glass.obox(cc[0],cc[1],F.ux,F.uz,Math.max(0.05,(p1-p0)/2),Math.max(0.05,(q1-q0)/2),fl+1.1,roof,C_('#a9c8d8'));gb.obox(cc[0],cc[1],F.ux,F.uz,Math.max(0.06,(p1-p0)/2),Math.max(0.06,(q1-q0)/2),fl,fl+1.1,C_('#d9dcd8'));});
  for(const [p,q] of [[a0,b0],[a1,b0],[a0,b1],[a1,b1]]){const cc=F.W(p,q);gb.obox(cc[0],cc[1],F.ux,F.uz,0.3,0.3,fl,roof,C_('#8e979e'));}
  INDOOR.push({cx:c[0],cz:c[1],c:F.ux,s:F.uz,hl:hu,hw:hv,y0:fl-0.5,y1:roof});}
function build(){
  const jr=LINES.jr,odn=LINES.odn,eno=LINES.eno;const sK=jr.path.near(20,3).s;const p0=jr.path.at(sK);const ANG=Math.atan2(p0.tz,p0.tx);const F=stFrame(p0.x,p0.z,ANG);const W0=stFrame(0,0,0);
  const gb=new GB(),colls=[],inn=new GB();gb.glass=new GB();inn.glass=gb.glass;gb.inn=inn;
  const TILE=C_('#d7d2c7'),WALL=C_('#eeebe4'),JRG=C_('#2e8b3d');const jrTop=jr.path.py(sK)+1.1;
  /* ---------- 橋上駅舎 concourse ---------- */
  const CA0=-14,CA1=14,CB0=-26,CB1=63;
  const isl=[{b:-9.6,e:-7.3,name:'1・2'},{b:5.4,e:8.4,name:'3・4'}];const run=Math.ceil((FL-jrTop)/0.28)*0.42;
  const holes=isl.map(i=>[-1.5-run-0.5,-1.2,Math.min(i.b,i.e)-1.6,Math.max(i.b,i.e)+1.2]);
  const odRun=Math.ceil((FL-13.9)/0.28)*0.42;holes.push([-3-odRun-0.5,-2.7,43.4,46.6]);
  slabWithHoles(inn,colls,F,CA0,CA1,CB0,CB1,FL,0.5,holes,TILE,C_('#a6abaf'));
  hallBox(gb,colls,F,CA0,CA1,CB0,CB1,FL,ROOF,[0,1]);rectWalls(colls,F,CA0,CA1,CB0,CB1,FL,ROOF,[[0,-1e9,1e9],[1,-1e9,1e9]]);lightStrips(F,CA0,CA1,CB0,CB1,ROOF);
  {const c=F.W(8,(CB0+CB1)/2);inn.obox(c[0],c[1],F.ux,F.uz,6,(CB1-CB0)/2,FL,FL+0.012,C_('#e6e1d6'),1);}
  // JR paid area, gates facing the free passage, ticket machines, みどりの窓口
  partition(inn,colls,F,1.5,-20,1.5,-4.5,FL);partition(inn,colls,F,1.5,12.5,1.5,24,FL);partition(inn,colls,F,CA0,-20,1.5,-20,FL);partition(inn,colls,F,CA0,24,1.5,24,FL);
  {const g=F.W(1.5,4);gatesGB(inn,colls,g[0],g[1],-F.uz*0+F.vx,F.vz,16,FL);const m=F.W(9,-14);machinesGB(inn,colls,m[0],m[1],F.vx,F.vz,6,FL);
    const mw=F.W(11.5,-22);inn.obox(mw[0],mw[1],F.ux,F.uz,2.4,3,FL,FL+2.8,C_('#2e8b3d'));colls.push(addOBB(mw[0],mw[1],2.4,3,ANG,FL,FL+2.8));
    const sb=F.W(1.7,4);signBoard(sb[0],FL+3.3,sb[1],ANG+Math.PI/2,5,0.9,'JR線','東海道線  JR Tōkaidō Line','#2e8b3d',true);
    const so=F.W(11.6,-22);signBoard(so[0]-F.vx*3.05,FL+3.2,so[1]-F.vz*3.05,ANG,3.6,0.6,'みどりの窓口','Ticket Office','#2e8b3d',true);}
  for(const i of isl){stairDir(inn,colls,F,-1.5,i.b,-1,0,FL,jrTop,2.8);escalatorVis(inn,stFrame(...F.W(-1.5,i.e),ANG+Math.PI),0,0,1,FL,jrTop,1.0);
    const s=F.W(-6,i.b+1.6);signBoard(s[0],FL+2.6,s[1],ANG,2.6,0.5,i.name+'番線','東海道線','#2e8b3d',true);
    // shaft sides between concourse and platform
    const c=F.W(-1.5-run/2,(i.b+i.e)/2);inn.obox(c[0],c[1],F.ux,F.uz,run/2+0.3,Math.abs(i.e-i.b)/2+1.4,jrTop+2.3,FL-0.5,WALL,4|8);}
  // 小田急 2F gate (opened 2026) and its stairs to the ground concourse
  partition(inn,colls,F,1.5,38,1.5,39.5,FL);partition(inn,colls,F,1.5,50.5,1.5,52,FL);partition(inn,colls,F,CA0,38,1.5,38,FL);partition(inn,colls,F,CA0,52,1.5,52,FL);
  {const g=F.W(1.5,45);gatesGB(inn,colls,g[0],g[1],F.vx,F.vz,11,FL);const sb=F.W(1.7,45);signBoard(sb[0],FL+3.3,sb[1],ANG+Math.PI/2,5,0.9,'小田急線','江ノ島線  Odakyu Line','#1a5fb4',true);
    stairDir(inn,colls,F,-3,45,-1,0,FL,13.9,2.8);}
  // free-passage signs
  for(const [b,t] of [[-20,'北口  North Exit ↑'],[30,'南口・江ノ電 ↓'],[58,'南口  South Exit ↓']]){const c=F.W(8,b);signBoard(c[0],FL+3.3,c[1],ANG,4.2,0.65,t,'','#f2d33c',true);}
  for(const [a,b,w,col,t] of [[10,-6,5,'#d6392f','NewDays'],[10,18,4,'#8a5a3c','ベーカリー']]){const c=F.W(a+2,b);inn.obox(c[0],c[1],F.ux,F.uz,2,w/2,FL,FL+2.7,C_('#f2eee6'));inn.obox(c[0],c[1],F.ux,F.uz,2.1,w/2+0.1,FL+2.7,FL+3.1,C_(col));colls.push(addOBB(c[0],c[1],2,w/2,ANG,FL,FL+2.7));}
  /* ---------- 小田急 ground concourse beyond the buffer stops ---------- */
  {const fl=13.9,a0=-14,a1=8,b0=18,b1=48;const c=F.W((a0+a1)/2,(b0+b1)/2);inn.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2,(b1-b0)/2,demH(c[0],c[1])-0.3,fl,TILE,1|4|8|16|32);colls.push(addOBB(c[0],c[1],(a1-a0)/2,(b1-b0)/2,ANG,fl-1.4,fl));
    const g=F.W(-6,33);gatesGB(inn,colls,g[0],g[1],F.vx,F.vz,22,fl);partition(inn,colls,F,-6,b0,-6,22,fl);partition(inn,colls,F,-6,44,-6,b1,fl);
    const sb=F.W(-5.8,33);signBoard(sb[0],fl+3.0,sb[1],ANG+Math.PI/2,4.4,0.8,'小田急線 のりば','1・2・3・4番ホーム','#1a5fb4',true);
    const st=F.W(8,33);stairDir(inn,colls,F,8,33,1,0,fl,demH(st[0],st[1])+0.05,8);
    for(const [b,n] of [[24,'1'],[30.5,'2'],[36.5,'3'],[42,'4']]){const q=F.W(-13.6,b);signBoard(q[0],fl+2.6,q[1],ANG+Math.PI/2,1.0,0.6,n,'','#1a5fb4',true);}}
  // Odakyu buffer stops
  for(const o of [12.1,0,-8]){const p=odn.path.at(0.5,o);gb.obox(p.x,p.z,p.tx,p.tz,0.4,1.4,12.9,14.0,C_('#c8432f'));colls.push(addOBB(p.x,p.z,0.4,1.4,0,12.9,14));}
  /* ---------- platform roofs, name boards, the 80系 kiosk ---------- */
  {const sA=jr.path.near(-175,10).s,sB=jr.path.near(-4,6).s;canopyAlong(gb,colls,jr,sA,sB,-8.9,6.0,jrTop);canopyAlong(gb,colls,jr,sA,sB+60,6.85,9.4,jrTop);
    for(const s of [sA+20,sA+80,sB-30])for(const o of [-8.9,6.85]){const q=jr.path.at(s,o);signBoard(q.x,jrTop+2.7,q.z,Math.atan2(q.tz,q.tx),2.0,0.5,'藤沢','ふじさわ  Fujisawa  JT 08','#2e8b3d');}
    platformDressing(gb,colls,jr,sA,sB,6.85,jrTop,{every:30,pillars:false});
    // 湘南電車キオスク: NewDays dressed as a 国鉄80系 car, Tsujidō end of the 3・4 platform
    const q=jr.path.at(sA+8,6.85);const ang=Math.atan2(q.tz,q.tx);const kg=new THREE.Group();kg.position.set(q.x,jrTop,q.z);kg.rotation.y=-ang;scene.add(kg);
    const add=(c,w,h,d,x,y,z)=>{const m=new THREE.Mesh(BOX,M(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;kg.add(m);};
    add('#2f6b3f',8,1.2,2.6,0,0,0);add('#f08a24',8,1.1,2.62,0,1.2,0);add('#2f6b3f',8,0.5,2.64,0,2.3,0);add('#2f6b3f',8.2,0.25,2.4,0,2.8,0);add('#2a3a48',6.4,0.55,2.66,0.4,1.45,0);
    add('#f08a24',0.4,2.2,2.62,-4.1,0.5,0);add('#2a3a48',0.2,0.6,1.8,-4.31,1.6,0);colls.push(addOBB(q.x,q.z,4.2,1.35,ang,jrTop,jrTop+3));
    const op=odn.path;for(const [o,w] of [[6.05,9],[-4,5.2]])canopyAlong(gb,colls,odn,2,190,o,w+0.8,13.9,4.0);
    for(const s of [20,90,160])for(const o of [6.05,-4]){const q2=op.at(s,o);signBoard(q2.x,13.9+2.6,q2.z,Math.atan2(q2.tz,q2.tx),1.9,0.48,'藤沢','ふじさわ  Fujisawa  OE 13','#1a5fb4');}}
  /* ---------- 小田急・JR transfer overpass at the west end ---------- */
  {const ax0=-104,ax1=-96,bz0=-2,bz1=49;const c=W0.W((ax0+ax1)/2,(bz0+bz1)/2);
    const fingers=[{z:1.3,top:jrTop},{z:17.0,top:jrTop},{z:34.7,top:13.9},{z:44.7,top:13.9}];
    const hz=fingers.map(f=>[ax0-0.3-Math.ceil((FL-f.top)/0.28)*0.42,ax0+0.2,f.z-1.6,f.z+1.6]);
    slabWithHoles(inn,colls,W0,ax0,ax1,bz0,bz1,FL,0.5,[],TILE,C_('#a6abaf'));hallBox(gb,colls,W0,ax0,ax1,bz0,bz1,FL,FL+4.2);
    rectWalls(colls,W0,ax0,ax1,bz0,bz1,FL,FL+4.2,fingers.map(f=>[2,f.z-1.5,f.z+1.5]));
    for(const f of fingers){const r=stairDir(inn,colls,W0,ax0,f.z,-1,0,FL,f.top,2.8);const cc=W0.W(ax0-r/2,f.z);gb.obox(cc[0],cc[1],1,0,r/2,1.7,FL+2.6,FL+2.9,C_('#b9bfc4'));
      for(const sd of [-1,1]){const w=W0.W(ax0-r/2,f.z+sd*1.65);gb.glass.obox(w[0],w[1],1,0,r/2,0.04,f.top+1,FL+2.6,C_('#a9c8d8'));}}
    const g=W0.W(-100,26);gatesGB(inn,colls,g[0],g[1],1,0,8,FL);signBoard(-100,FL+3.3,26.2,0,6,0.8,'小田急線・JR線 のりかえ口','Odakyu ⇄ JR Transfer','#1a5fb4',true);lightStrips(W0,ax0,ax1,bz0,bz1,FL+4.2,5);}
  /* ---------- north deck (サンパール広場) ---------- */
  {const a0=-26,a1=46,b0=-60,b1=CB0;slabWithHoles(gb,colls,F,a0,a1,b0,b1,FL,0.6,[],C_('#d8cfbf'),C_('#9aa1a7'));
    for(let a=a0+4;a<a1;a+=12)for(let b=b0+4;b<b1;b+=11){const c=F.W(a,b);const g=demH(c[0],c[1]);gb.obox(c[0],c[1],F.ux,F.uz,0.45,0.45,g,FL-0.6,C_('#c9c5bb'));colls.push(addOBB(c[0],c[1],0.45,0.45,ANG,g,FL-0.6));}
    rectWalls(colls,F,a0,a1,b0,b1,FL,FL+1.15,[[1,CA0,CA1],[0,-19,-11],[0,31,39]]);
    for(const [p0,p1,q0,q1] of [[a0,a1,b0,b0],[a0,a0,b0,b1],[a1,a1,b0,b1],[a0,CA0,b1,b1],[CA1,a1,b1,b1]]){const c=F.W((p0+p1)/2,(q0+q1)/2);gb.obox(c[0],c[1],F.ux,F.uz,Math.max(0.06,(p1-p0)/2),Math.max(0.06,(q1-q0)/2),FL,FL+1.1,C_('#c0c6cb'));}
    for(const a of [-15,35]){const t=F.W(a,b0);stairDir(gb,colls,F,a,b0,0,-1,FL,demH(t[0],t[1]-12)+0.05,7);}
    const c=F.W(10,-44);signBoard(c[0],FL+3.6,c[1],ANG,5,0.95,'藤沢駅 北口','サンパール広場','#2e8b3d');
    for(const [a,b] of [[-6,-40],[26,-50],[40,-34]]){const t=F.W(a,b);gb.obox(t[0],t[1],F.ux,F.uz,1.2,1.2,FL,FL+0.6,C_('#a89b86'));const tr=new THREE.Mesh(CROWN,M('#4f9a45'));tr.position.set(t[0],FL+3.2,t[1]);tr.scale.set(2.4,2.2,2.4);scene.add(tr);const tk=new THREE.Mesh(TRUNK,MAT.trunk);tk.position.set(t[0],FL+0.6,t[1]);tk.scale.set(1.4,2,1.4);scene.add(tk);}}
  /* ---------- south deck over the bus terminal to ODAKYU 湘南 GATE ---------- */
  {const a0=12,a1=28,b0=CB1,b1=119;slabWithHoles(gb,colls,F,a0,a1,b0,b1,FL,0.6,[],C_('#d8cfbf'),C_('#9aa1a7'));
    for(let b=b0+6;b<b1;b+=12)for(const a of [a0+1.5,a1-1.5]){const c=F.W(a,b);const g=demH(c[0],c[1]);gb.obox(c[0],c[1],F.ux,F.uz,0.4,0.4,g,FL-0.6,C_('#c9c5bb'));colls.push(addOBB(c[0],c[1],0.4,0.4,ANG,g,FL-0.6));}
    rectWalls(colls,F,a0,a1,b0,b1,FL,FL+1.15,[[0,-1e9,1e9],[1,-1e9,1e9],[3,84,92]]);
    for(const a of [a0,a1]){const c=F.W(a,(b0+b1)/2);gb.obox(c[0],c[1],F.ux,F.uz,0.08,(b1-b0)/2,FL,FL+1.1,C_('#c0c6cb'));}
    // roof over the deck
    for(let b=b0;b<b1;b+=5){const c=F.W((a0+a1)/2,b+2.5);gb.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2-1,2.5,FL+3.6,FL+3.8,C_('#d2d6d9'));}
    const t=F.W(a1,88);stairDir(gb,colls,F,a1,88,1,0,FL,demH(t[0]+12,t[1])+0.05,3.2);
    const s=F.W(20,72);signBoard(s[0],FL+3.0,s[1],ANG,4.6,0.7,'江ノ電のりば ↓','ODAKYU 湘南 GATE 2F','#2f8f4e',true);}
  /* ---------- 江ノ電 藤沢駅 on the 2nd floor of ODAKYU 湘南 GATE ---------- */
  {const a0=-40,a1=10,b0=120,b1=171;slabWithHoles(inn,colls,F,a0,a1,b0,b1,FL,0.5,[],TILE,null);const c=F.W((a0+a1)/2,(b0+b1)/2);
    inn.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2,(b1-b0)/2,26.4,26.5,C_('#f2f1ec'),2);INDOOR.push({cx:c[0],cz:c[1],c:F.ux,s:F.uz,hl:(a1-a0)/2,hw:(b1-b0)/2,y0:FL-0.5,y1:26.4});lightStrips(F,a0,a1,b0,b1,26.4);
    // corridor from the deck into the building
    slabWithHoles(inn,colls,F,10,28,112,124,FL,0.5,[],TILE,null);
    // shops along the north side
    for(const [a,col,tx] of [[-30,'#2f8f4e','江ノ電グッズ'],[-16,'#8a5a3c','喫茶'],[0,'#e8902f','パン']]){const q=F.W(a,123);inn.obox(q[0],q[1],F.ux,F.uz,5,2.5,FL,FL+3,C_('#f4efe6'));inn.obox(q[0],q[1],F.ux,F.uz,5.1,2.6,FL+3,FL+3.5,C_(col));colls.push(addOBB(q[0],q[1],5,2.5,ANG,FL,FL+3));const s=F.W(a,125.7);signBoard(s[0],FL+3.25,s[1],ANG,3.6,0.45,tx,'',col,true,false);}
    // gates at the head of the two platforms, then steps down to platform level
    const ep=eno.path.at(0,0);const et=[eno.path.at(0,0).tx,eno.path.at(0,0).tz];const g=[ep.x-et[0]*3.5,ep.z-et[1]*3.5];
    gatesGB(inn,colls,g[0],g[1],-et[1],et[0],14,FL);signBoard(g[0],FL+3.1,g[1],Math.atan2(et[1],et[0])+Math.PI/2,4.4,0.85,'江ノ電','江ノ島・鎌倉方面  Enoden','#2f8f4e',true);
    {const st=[ep.x-et[0]*1.0,ep.z-et[1]*1.0];const ang=Math.atan2(et[1],et[0]);stairsGB(inn,colls,st[0],st[1],ang,FL,19.1,13);}
    for(const s of [10,30])for(const o of [-3.4,3.4]){const q=eno.path.at(s,o);signBoard(q.x,19.1+2.5,q.z,Math.atan2(q.tz,q.tx),1.7,0.45,'藤沢','ふじさわ  Fujisawa  EN 01','#2f8f4e');}
    {const q=eno.path.at(8,-3.4);signBoard(q.x,19.1+2.9,q.z,Math.atan2(q.tz,q.tx)+Math.PI/2,1.6,0.42,'のりば','Boarding','#2f8f4e',true);const q2=eno.path.at(8,3.4);signBoard(q2.x,19.1+2.9,q2.z,Math.atan2(q2.tz,q2.tx)+Math.PI/2,1.6,0.42,'おりば','Alighting','#7a858e',true);}
    {const p=eno.path.at(0.3,0);gb.obox(p.x,p.z,p.tx,p.tz,0.35,1.3,18.2,19.2,C_('#c8432f'));}}
  for(const [g,mat] of [[gb,MAT.top]])if(!g.empty){const m=new THREE.Mesh(g.geo(),mat);m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  if(!inn.empty){const m=new THREE.Mesh(inn.geo(),UGMAT);m.receiveShadow=true;scene.add(m);}
  if(!gb.glass.empty){const m=new THREE.Mesh(gb.glass.geo(),GLASSMAT);m.renderOrder=3;scene.add(m);}
  addLabel('藤沢駅','JR・小田急・江ノ電',...(()=>{const c=F.W(0,18);return [c[0],ROOF+6,c[1]];})(),'st','#2e8b3d',600,0.8);
}
ST_CUSTOM[NAME]={lines:new Set(['jr','odn','ods','eno']),build};
LANE_ADJ.push({key:'jr',s0:7140,s1:7460,lo:0.1,hi:13.6,blend:140,follow:true}); // follow the real 3・4番線 rails out to where they rejoin
})();
/* ================= 藤沢本町駅 (小田急江ノ島線) =================
   相対式ホーム2面2線, ground level. The only station building and ticket gate stand on the 1番線 (east, 片瀬江ノ島・藤沢方面)
   side at the south end of the platform, next to 藤沢本町1号踏切; 2番線 is reached over a footbridge (跨線橋). */
(()=>{
const NAME='藤沢本町';
function build(){
  const l=LINES.odn;const sC=l.stByName.get(NAME).s;const top=l.path.py(sC)+1.1;const gb=new GB(),colls=[];gb.glass=new GB();
  const s0=sC-64,s1=sC+60;const pw=4.2;
  for(const sd of [-1,1]){const inner=sd*3.5,outer=sd*(3.5+pw);
    const poly=platformAlong(gb,colls,l,s0,s1,inner,outer,top);const b=addPoly(poly,top-1.2,top);b.tag=0;b.plat=true;
    const rp=[];for(const [s,o] of [[s0,inner],[s1,inner],[s1,outer],[s0,outer]]){const p=l.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,top,l,false,false);
    // roof over the southern half, fence on the outer edge, benches, name boards
    for(let s=s0;s<sC+12;s+=5){const a=l.path.at(s+2.5,sd*(3.5+pw/2));gb.obox(a.x,a.z,a.tx,a.tz,2.55,pw/2+0.3,top+3.5,top+3.7,C_('#c7ccd0'));}
    for(let s=s0+4;s<sC+12;s+=12){const a=l.path.at(s,sd*(3.5+pw*0.62));gb.obox(a.x,a.z,a.tx,a.tz,0.15,0.15,top,top+3.5,C_('#7a858e'));colls.push(addOBB(a.x,a.z,0.16,0.16,0,top,top+3.5));}
    for(let s=s0;s<s1;s+=10){const a=l.path.at(s+5,outer-sd*0.08);gb.obox(a.x,a.z,a.tx,a.tz,5,0.05,top,top+1.2,C_('#8e979e'));colls.push(addOBB(a.x,a.z,5,0.06,Math.atan2(a.tz,a.tx),top,top+1.2));}
    platformDressing(gb,colls,l,s0+8,s1-6,sd*(3.5+pw*0.62),top,{every:26,pillars:false});
    for(const s of [s0+30,sC+5,s1-15]){const q=l.path.at(s,sd*(3.5+pw*0.6));signBoard(q.x,top+2.4,q.z,Math.atan2(q.tz,q.tx),1.8,0.46,'藤沢本町','ふじさわほんまち  Fujisawa-honmachi  OE 12','#1a5fb4');}
    const q=l.path.at(s0+14,sd*(3.5+pw*0.6));signBoard(q.x,top+2.9,q.z,Math.atan2(q.tz,q.tx)+Math.PI/2,1.4,0.5,sd>0?'1番線':'2番線',sd>0?'藤沢・片瀬江ノ島方面':'湘南台・大和・新宿方面','#1a5fb4',true);}
  // station building on the east side at the south end, gate opening onto the 1番線 platform
  {const p=l.path.at(s0+6,3.5+pw+5);const F=stFrame(p.x,p.z,Math.atan2(p.tz,p.tx));const g=demH(p.x,p.z);
    const fac=new GB();const f=[];for(const [a,b] of [[-9,-5],[9,-5],[9,5],[-9,5]]){const w=F.W(a,b);f.push(w[0],w[1]);}
    facadeWalls(fac,f,g-0.2,g+4.2,_col.set('#efe9de'),FAC.OFFICE,4.4);scene.add(Object.assign(new THREE.Mesh(fac.geo(),facadeMat()),{castShadow:true,receiveShadow:true}));
    gb.obox(p.x,p.z,F.ux,F.uz,9.6,5.6,g+4.2,g+4.6,C_('#5e6a74'));gb.obox(p.x,p.z,F.ux,F.uz,9.8,5.8,g+4.6,g+4.9,C_('#1a5fb4'));
    colls.push(addOBB(F.W(0,1)[0],F.W(0,1)[1],9,3.8,F.ang,g-0.2,g+4.2));
    const gc=F.W(0,-4.6);gatesGB(gb,colls,gc[0],gc[1],F.ux,F.uz,7,top);const ent=F.W(0,-5.8);
    const sb=F.W(-10.2,0);signBoard(sb[0],g+3.4,sb[1],F.ang+Math.PI/2,4.6,1.0,'藤沢本町駅','Fujisawa-honmachi Sta.','#1a5fb4');
    const mc=F.W(6.5,-4.4);machinesGB(gb,colls,mc[0],mc[1],F.ux,F.uz,3,top);
    // small forecourt slab between platform and building (platform level), step down to the street at the south
    const fc=F.W(0,-4.4);gb.obox(fc[0],fc[1],F.ux,F.uz,9,1.2,g-0.3,top,C_('#d6d0c2'),1|4|8|16|32);colls.push(addOBB(fc[0],fc[1],9,1.2,F.ang,g-0.3,top));
    const st=F.W(-9,-4.4);stairDir(gb,colls,F,-9,-4.4,-1,0,top,g+0.05,2.2);}
  // footbridge over the tracks at the south end
  {const sb=s0+10;const fl=top+6.4;const a=l.path.at(sb,0);const F=stFrame(a.x,a.z,Math.atan2(a.tz,a.tx));
    gb.obox(a.x,a.z,F.ux,F.uz,1.6,8,fl-0.4,fl,C_('#c9ced3'));colls.push(addOBB(a.x,a.z,1.6,8,F.ang,fl-0.4,fl));gb.obox(a.x,a.z,F.ux,F.uz,1.8,8.2,fl+2.6,fl+2.9,C_('#5e6a74'));
    for(const sd of [-1,1]){const w=F.W(0,sd*1.62);gb.glass.obox(w[0],w[1],F.ux,F.uz,0.04,8,fl,fl+2.6,C_('#a9c8d8'));colls.push(addOBB(F.W(sd*1.62,0)[0],F.W(sd*1.62,0)[1],0.06,8,F.ang,fl,fl+2.6));
      // stairs down onto each platform, running north along it
      const b=sd*7.6;const sw=F.W(1.6,b);const r=stairsGB(gb,colls,sw[0],sw[1],F.ang,fl,top,1.9);
      const mid=F.W(1.6+r/2,b);gb.obox(mid[0],mid[1],F.ux,F.uz,r/2,1.05,fl+2.3,fl+2.6,C_('#5e6a74'));
      for(const e of [-1,1]){const w2=F.W(1.6+r/2,b+e*1.0);gb.glass.obox(w2[0],w2[1],F.ux,F.uz,r/2,0.04,top+1,fl+2.3,C_('#a9c8d8'));}}
    INDOOR.push({cx:a.x,cz:a.z,c:F.ux,s:F.uz,hl:1.6,hw:8,y0:fl-0.5,y1:fl+2.6});}
  if(!gb.empty){const m=new THREE.Mesh(gb.geo(),MAT.top);m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  if(!gb.glass.empty){const m=new THREE.Mesh(gb.glass.geo(),GLASSMAT);m.renderOrder=3;scene.add(m);}
}
ST_CUSTOM[NAME]={lines:new Set(['odn']),build};
})();
/* ================= 上大岡駅 (横浜市営地下鉄ブルーライン・京急本線) =================
   From Wikipedia (駅構造), the Yokohama subway floor map (構内図) and OSM:
   - ブルーライン (B11): underground, B1 concourse / B2 island platform (島式1面2線). Two gates on B1:
     the north 京急方面改札口 and the south バスターミナル改札口, each with stairs + escalator to the platform.
     A long free passage runs along the east side of the station under 鎌倉街道 from 出口1 (north) to 出口6・7 (south),
     with links to カミオ (A: north-west, B: the covered PASSAGE KAMIOOKA) and to ゆめおおおか / 京急 (出口2).
   - 京急本線 (KK44, scenery, not a game line): elevated, 2 island platforms / 4 tracks (1・2 east, 3・4 west,
     main lines 2・3 in the middle, passing loops 1・4 outside), inside the ゆめおおおか building (PLATEAU, split
     into a solid base, a glazed station band and the floors above); the north end runs out on a viaduct.
   Frame FK on the subway at the stop: +a north along the line, +b east. */
(()=>{
const NAME='上大岡';
const SK=13874;
ST_S['blu|上大岡']=SK;
LANE_ADJ.push({key:'blu',s0:13806,s1:13942,lo:-4.0,hi:6.0,blend:130});
PROF_ADJ.push({key:'blu',s0:13800,s1:13948,y:-3.1,blend:320});
const RK=17.4,RKH=24.6;                                   // 京急 rail deck level / ceiling of the platform floor
BLD_SPLIT.push({x:9897.5,z:-7717.2,lo:RK,hi:RKH});          // ゆめおおおか: solid base, station band, store above
// OSM 京急 tracks (1 = up loop east … 4 = down loop west) and platforms
const KT=[
  [[9923.6,-7630.5],[9927.4,-7668.4],[9927.9,-7673.8],[9933.2,-7743.7],[9932.2,-7790.7],[9932.0,-7800.7],[9929.4,-7859.3],[9925.9,-7900.0],[9921.3,-7949.8],[9916.7,-7986.0]],
  [[9924.9,-7566.3],[9923.6,-7630.5],[9921.8,-7712.9],[9920.2,-7790.6],[9916.7,-7986.0]],
  [[9921.8,-7566.6],[9920.8,-7593.6],[9920.4,-7613.5],[9919.1,-7670.0],[9917.0,-7790.6],[9914.5,-7937.3],[9913.4,-7990.4]],
  [[9920.4,-7613.5],[9911.5,-7689.4],[9907.9,-7731.1],[9906.9,-7775.5],[9906.3,-7790.5],[9905.7,-7879.3],[9906.6,-7904.4],[9910.6,-7950.5],[9913.4,-7990.4]]];
const KP=[[9923.7,-7681.9,9927.2,-7681.9,9929.9,-7721.6,9931.3,-7745.6,9931.0,-7771.6,9930.1,-7808.1,9921.4,-7935.5,9918.7,-7935.4,9919.4,-7907.2,9920.2,-7874.0,9921.1,-7849.2,9921.4,-7822.2,9921.9,-7788.4,9922.6,-7756.9,9923.2,-7712.8],
  [9914.0,-7681.6,9917.8,-7681.5,9913.4,-7935.3,9910.4,-7935.5,9908.7,-7914.7,9907.6,-7901.6,9907.1,-7879.7,9907.1,-7862.6,9907.4,-7838.0,9907.7,-7813.5,9908.2,-7789.6,9908.5,-7772.7,9908.9,-7751.1,9909.7,-7730.8,9913.2,-7688.0]];
/* ---------- small kit ---------- */
const FONT='"Hiragino Sans","Noto Sans JP","M PLUS Rounded 1c",sans-serif';
const TEXC=new Map(),MATC=new Map();
function canvasTex(key,w,h,draw){let t=TEXC.get(key);if(t)return t;const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;TEXC.set(key,t);return t;}
function texMat(t){let m=MATC.get(t);if(!m){m=new THREE.MeshBasicMaterial({map:t});MATC.set(t,m);}return m;}
const B=(gb,F,a0,a1,b0,b1,y0,y1,col,faces=63)=>{const c=F.W((a0+a1)/2,(b0+b1)/2);gb.obox(c[0],c[1],F.ux,F.uz,Math.abs(a1-a0)/2,Math.abs(b1-b0)/2,y0,y1,col,faces);};
const K=(colls,F,a0,a1,b0,b1,y0,y1)=>{const c=F.W((a0+a1)/2,(b0+b1)/2);const o=addOBB(c[0],c[1],Math.max(0.05,Math.abs(a1-a0)/2),Math.max(0.05,Math.abs(b1-b0)/2),F.ang,y0,y1);colls.push(o);return o;};
const BK=(gb,colls,F,a0,a1,b0,b1,y0,y1,col,faces)=>{B(gb,F,a0,a1,b0,b1,y0,y1,col,faces);K(colls,F,a0,a1,b0,b1,y0,y1);};
function badge(x,cx,cy,s,code,num,col){x.fillStyle='#ffffff';x.strokeStyle=col;x.lineWidth=s*0.11;const r=s*0.16;x.beginPath();x.roundRect?x.roundRect(cx-s/2,cy-s/2,s,s,r):x.rect(cx-s/2,cy-s/2,s,s);x.fill();x.stroke();
  x.fillStyle='#1b1f24';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${s*0.3}px ${FONT}`;x.fillText(code,cx,cy-s*0.2);x.font=`800 ${s*0.42}px ${FONT}`;x.fillText(num,cx,cy+s*0.16);}
/* operator-style station name board: st={name,kana,roma,code,num,col,band}, L/R = neighbour shown on the left / right {name,num} */
const nameDraw=(st,L,R)=>(x,w,h)=>{
  x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle=st.band;x.fillRect(0,h-62,w,62);if(st.top){x.fillStyle=st.top;x.fillRect(0,0,w,10);}
  badge(x,92,92,118,st.code,st.num,st.col);
  x.fillStyle='#1b1f24';x.textAlign='center';x.textBaseline='middle';x.font=`800 104px ${FONT}`;x.fillText(st.name,w/2+30,78);
  x.font=`600 30px ${FONT}`;x.fillStyle='#3d4852';x.fillText(st.kana+'　'+st.roma,w/2+30,154);
  x.font=`700 30px ${FONT}`;x.fillStyle='#ffffff';x.textBaseline='middle';
  if(L){x.textAlign='left';x.fillText('◀ '+L.name+'  '+(L.num||''),24,h-31);}if(R){x.textAlign='right';x.fillText((R.num||'')+'  '+R.name+' ▶',w-24,h-31);}};
const textDraw=(t1,t2,bg,fg,acc)=>(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(acc){x.fillStyle=acc;x.fillRect(0,0,14,h);}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  x.font=`800 ${t2?50:58}px ${FONT}`;x.fillText(t1,w/2+6,t2?44:64,w-30);if(t2){x.font=`500 24px ${FONT}`;x.globalAlpha=0.85;x.fillText(t2,w/2+6,96,w-30);x.globalAlpha=1;}};
/* every sign of the station is drawn into one 2048² canvas (4×16 cells of 512×128) and merged into one mesh */
const ATL={cv:null,ctx:null,used:new Set(),cells:new Map(),gb:null};
function atlasCell(key,wc,hc,draw){let r=ATL.cells.get(key);if(r)return r;if(!ATL.cv){ATL.cv=document.createElement('canvas');ATL.cv.width=2048;ATL.cv.height=2048;ATL.ctx=ATL.cv.getContext('2d');ATL.gb=new GB();}
  for(let row=0;row<=16-hc;row++)for(let col=0;col<=4-wc;col++){let ok=true;for(let i=0;i<wc&&ok;i++)for(let j=0;j<hc&&ok;j++)if(ATL.used.has((row+j)*4+col+i))ok=false;if(!ok)continue;
    for(let i=0;i<wc;i++)for(let j=0;j<hc;j++)ATL.used.add((row+j)*4+col+i);const x=ATL.ctx,W=wc*512,H=hc*128;x.save();x.translate(col*512,row*128);x.beginPath();x.rect(0,0,W,H);x.clip();draw(x,W,H);x.restore();
    r=[(col*512+2)/2048,1-(row*128+H-2)/2048,(col*512+W-2)/2048,1-(row*128+2)/2048];ATL.cells.set(key,r);return r;}
  return null;}
function atlasQuad(x,y,z,nx,nz,w,h,uv){const rx=nz,rz=-nx,hw=w/2,hh=h/2;const BL=[x-rx*hw,y-hh,z-rz*hw],BR=[x+rx*hw,y-hh,z+rz*hw],TR=[x+rx*hw,y+hh,z+rz*hw],TL=[x-rx*hw,y+hh,z-rz*hw];const wc=C_('#ffffff');
  ATL.gb.tri(BL,BR,TR,nx,0,nz,wc,[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]]);ATL.gb.tri(BL,TR,TL,nx,0,nz,wc,[uv[0],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]);}
function flushAtlas(){if(!ATL.gb||ATL.gb.empty)return;const t=new THREE.CanvasTexture(ATL.cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;scene.add(new THREE.Mesh(ATL.gb.geo(),new THREE.MeshBasicMaterial({map:t})));}
/* one face of a sign: an atlas cell while there is room, else its own small texture */
function signFace(key,wc,hc,draw,x,y,z,nx,nz,w,h){const uv=atlasCell(key,wc,hc,draw);if(uv){atlasQuad(x,y,z,nx,nz,w,h,uv);return;}
  const t=canvasTex(key,wc*512,hc*128,draw);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),texMat(t));m.position.set(x,y,z);m.rotation.y=Math.atan2(nx,nz);scene.add(m);}
/* a board seen from both sides with the right text on each: centre (x,y,z), long axis t=(tx,tz); nbT = neighbour in +t */
function nameBoard(fr,x,y,z,tx,tz,w,h,sideSpec){const l=Math.hypot(tx,tz);tx/=l;tz/=l;
  for(const sd of [1,-1]){const sp=sideSpec(sd);if(!sp)continue;const nx=-tz*sd,nz=tx*sd;const rx=nz,rz=-nx;const rightIsT=rx*tx+rz*tz>0;
    const L=rightIsT?sp.nbB:sp.nbT,R=rightIsT?sp.nbT:sp.nbB;const st=sp.st;
    signFace('nb|'+st.name+st.code+st.num+(L&&L.name)+(R&&R.name),2,2,nameDraw(st,L,R),x+nx*0.035,y,z+nz*0.035,nx,nz,w,h);}
  fr.obox(x,z,tx,tz,w/2+0.06,0.03,y-h/2-0.06,y+h/2+0.06,C_('#59626b'));}
/* flat sign readable from both sides (normal n) */
function sign(x,y,z,nx,nz,w,h,t1,t2,bg='#27323b',fg='#ffffff',acc=null,both=true){const l=Math.hypot(nx,nz);nx/=l;nz/=l;
  for(const sd of both?[1,-1]:[1])signFace('tx|'+t1+t2+bg+fg+acc,1,1,textDraw(t1,t2,bg,fg,acc),x+nx*sd*0.03,y,z+nz*sd*0.03,nx*sd,nz*sd,w,h);}
/* offset of a world polyline from line l at s (along the normal); null if it does not cross */
function offOf(l,poly,s){const p=l.path.at(s);const nx=-p.tz,nz=p.tx;let best=null;
  for(let i=0;i<poly.length-1;i++){const A=poly[i],Bq=poly[i+1];const dx=Bq[0]-A[0],dz=Bq[1]-A[1];const det=-nx*dz+dx*nz;if(Math.abs(det)<1e-9)continue;
    const ex=A[0]-p.x,ez=A[1]-p.z;const t=(-ex*dz+dx*ez)/det,u=(nx*ez-nz*ex)/det;if(u<-0.01||u>1.01)continue;if(best===null||Math.abs(t)<Math.abs(best))best=t;}return best;}
/* platform deck between two offset functions, in strips; holes [s0,s1,b0,b1]; both long edges get the white line + tactile strip */
function deckAlong(gb,colls,l,s0,s1,fA,fB,holes=[],opt={}){const step=opt.step||5;const deck=C_(opt.deck||'#d6d0c2'),edge=C_('#bdb6a8'),yel=C_('#f2d33c'),wht=C_('#f4f4f2');
  const P=(s,o,y)=>{const q=l.path.at(s,o);return [q.x,y,q.z];};
  const cuts=[];for(let s=s0;s<s1-0.01;s+=step)cuts.push(s);for(const h of holes)for(const v of [h[0],h[1]])if(v>s0+0.01&&v<s1-0.01)cuts.push(v);cuts.push(s1);cuts.sort((x,y)=>x-y);
  for(let ci=0;ci<cuts.length-1;ci++){const sa=cuts[ci],sb=cuts[ci+1];if(sb-sa<0.01)continue;const sm=(sa+sb)/2;let lo=fA(sm),hi=fB(sm);if(lo>hi){const t=lo;lo=hi;hi=t;}if(hi-lo<0.6)continue;
    const top=(opt.top!==undefined?opt.top:l.path.py(sm)+1.1);const y0=top-1.25;
    let ivs=[[lo,hi]];for(const h of holes){if(sb<=h[0]+0.001||sa>=h[1]-0.001)continue;const nv=[];for(const [p,q] of ivs){if(h[3]<=p||h[2]>=q){nv.push([p,q]);continue;}if(h[2]>p)nv.push([p,h[2]]);if(h[3]<q)nv.push([h[3],q]);}ivs=nv;}
    for(const [p,q] of ivs){if(q-p<0.05)continue;const A=P(sa,p,top),Bp=P(sb,p,top),Cp=P(sb,q,top),D=P(sa,q,top);gb.quad(A,Bp,Cp,D,0,1,0,deck);
      for(const [E,G,o] of [[A,Bp,p],[Cp,D,q]]){const dx=G[0]-E[0],dz=G[2]-E[2],ln=Math.hypot(dx,dz)||1;const n=o===p?-1:1;const pp=l.path.at(sm,o),nx=-pp.tz*n,nz=pp.tx*n;gb.quad([E[0],y0,E[2]],[G[0],y0,G[2]],[G[0],top,G[2]],[E[0],top,E[2]],nx,0,nz,edge);}
      if(sa<=s0+0.01)gb.quad([A[0],y0,A[2]],[D[0],y0,D[2]],D,A,-l.path.at(sm).tx,0,-l.path.at(sm).tz,edge);
      if(sb>=s1-0.01)gb.quad([Bp[0],y0,Bp[2]],[Cp[0],y0,Cp[2]],Cp,Bp,l.path.at(sm).tx,0,l.path.at(sm).tz,edge);
      const b=addPoly([A[0],A[2],Bp[0],Bp[2],Cp[0],Cp[2],D[0],D[2]],top-1.2,top);b.tag=0;b.plat=true;colls.push(b);}
    // edge markings only along the full-width long edges (track sides)
    for(const [o,dir] of [[lo,1],[hi,-1]]){for(const [o0,o1,c] of [[o+dir*0.08,o+dir*0.22,wht],[o+dir*0.85,o+dir*1.15,yel]]){const A=P(sa,o0,top+0.012),Bp=P(sb,o0,top+0.012),Cp=P(sb,o1,top+0.012),D=P(sa,o1,top+0.012);gb.quad(A,Bp,Cp,D,0,1,0,c);}}}}
/* platform roof between two offset functions: slab + underside + centre columns */
function canopyAlong(gb,inn,colls,l,s0,s1,fA,fB,h=4.2,skip=[]){for(let s=s0;s<s1-0.01;s+=5){const sb=Math.min(s1,s+5),sm=(s+sb)/2;if(skip.some(k=>sm>k[0]&&sm<k[1]))continue;const a=fA(sm),b=fB(sm);const c=l.path.at(sm,(a+b)/2);const top=l.path.py(sm)+1.1;const hv=Math.abs(b-a)/2+0.45;
    gb.obox(c.x,c.z,c.tx,c.tz,(sb-s)/2+0.02,hv,top+h,top+h+0.22,C_('#c4c9cd'),1|4|8|16|32);inn.obox(c.x,c.z,c.tx,c.tz,(sb-s)/2+0.02,hv-0.05,top+h-0.12,top+h,C_('#d9dcdc'),2);}
  for(let s=s0+6;s<s1-3;s+=15){if(skip.some(k=>s>k[0]-3&&s<k[1]+3))continue;const a=fA(s),b=fB(s);const c=l.path.at(s,(a+b)/2);const top=l.path.py(s)+1.1;
    gb.obox(c.x,c.z,c.tx,c.tz,0.18,0.18,top,top+h,C_('#7f8a93'));colls.push(addOBB(c.x,c.z,0.18,0.18,Math.atan2(c.tz,c.tx),top,top+h));
    gb.obox(c.x,c.z,c.tx,c.tz,0.1,Math.abs(b-a)/2+0.3,top+h-0.55,top+h-0.12,C_('#7f8a93'));}}
/* rails + ballast along a world polyline at a given height (scenery tracks) */
function railsAlong(gb,poly,yAt){const bal=C_('#8a8177'),sl=C_('#5f5650'),rc=C_('#cfd2d6');
  for(let i=0;i<poly.length-1;i++){const [ax,az]=poly[i],[bx,bz]=poly[i+1];const dx=bx-ax,dz=bz-az,L0=Math.hypot(dx,dz);const n=Math.max(1,Math.ceil(L0/8));const nx=-dz/L0,nz=dx/L0;
    for(let k=0;k<n;k++){const x0=ax+dx*k/n,z0=az+dz*k/n,x1=ax+dx*(k+1)/n,z1=az+dz*(k+1)/n;const y0=yAt(x0,z0),y1=yAt(x1,z1);
      const q=(o0,o1,dy,c)=>gb.quad([x0+nx*o0,y0+dy,z0+nz*o0],[x1+nx*o0,y1+dy,z1+nz*o0],[x1+nx*o1,y1+dy,z1+nz*o1],[x0+nx*o1,y0+dy,z0+nz*o1],0,1,0,c);
      q(-1.7,1.7,0.0,bal);q(-1.25,1.25,0.06,sl);q(-0.62,-0.5,0.2,rc);q(0.5,0.62,0.2,rc);}}}
const LG={gb:null};
function lights(F,a0,a1,b0,b1,y,da=6,db=6){const lg=LG.gb||(LG.gb=new GB());for(let a=a0+da/2;a<a1;a+=da)for(let b=b0+db/2;b<b1;b+=db){const c=F.W(a,b);lg.obox(c[0],c[1],F.ux,F.uz,1.4,0.16,y-0.06,y-0.01,C_('#ffffff'),2);}}
function flushLights(){if(LG.gb&&!LG.gb.empty)scene.add(new THREE.Mesh(LG.gb.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));}
/* inner wall faces of a rectangle with openings (same gap convention as rectWalls: sides 0:b0 1:b1 2:a0 3:a1) */
function wallsV(g,F,a0,a1,b0,b1,y0,y1,col,gaps=[]){const seg=(side,p0,p1)=>{const gg=gaps.filter(q=>q[0]===side).sort((x,y)=>x[1]-y[1]);let a=p0;const o=[];for(const q of gg){if(q[1]>a)o.push([a,q[1]]);a=Math.max(a,q[2]);}if(a<p1)o.push([a,p1]);return o;};
  for(const [s0,s1] of seg(0,a0,a1))B(g,F,s0,s1,b0,b0+0.02,y0,y1,col,8);for(const [s0,s1] of seg(1,a0,a1))B(g,F,s0,s1,b1-0.02,b1,y0,y1,col,4);
  for(const [s0,s1] of seg(2,b0,b1))B(g,F,a0,a0+0.02,s0,s1,y0,y1,col,32);for(const [s0,s1] of seg(3,b0,b1))B(g,F,a1-0.02,a1,s0,s1,y0,y1,col,16);}
/* deck slab between world points p→q (width w) at height y: slab, underside, parapets (sides given), pillars */
function deck(gb,colls,p,q,w,y,par=[1,1],pillars=true,caps=[0,0]){const dx=q[0]-p[0],dz=q[1]-p[1],L0=Math.hypot(dx,dz);const ux=dx/L0,uz=dz/L0;const F=stFrame(p[0],p[1],Math.atan2(uz,ux));
  BK(gb,colls,F,0,L0,-w/2,w/2,y-0.6,y,C_('#cfc6b6'));
  for(const [sd,on] of [[-1,par[0]],[1,par[1]]]){if(!on)continue;const gp=Array.isArray(on)?on.slice().sort((a,b)=>a[0]-b[0]):[];let u=0;const segs=[];for(const g of gp){if(g[0]>u)segs.push([u,g[0]]);u=Math.max(u,g[1]);}if(u<L0)segs.push([u,L0]);
    const b0=sd*(w/2-0.12);for(const [u0,u1] of segs){if(u1-u0<0.1)continue;B(gb,F,u0,u1,b0-0.12,b0+0.12,y,y+1.15,C_('#c0c6cb'));K(colls,F,u0,u1,b0-0.12,b0+0.12,y,y+1.15);}}
  for(const [u,on] of [[0,caps[0]],[L0,caps[1]]]){if(!on)continue;B(gb,F,u-0.12,u+0.12,-w/2,w/2,y,y+1.15,C_('#c0c6cb'));K(colls,F,u-0.12,u+0.12,-w/2,w/2,y,y+1.15);}
  if(pillars)for(let a=4;a<L0-2;a+=11){const c=F.W(a,0);const g=demH(c[0],c[1]);B(gb,F,a-0.45,a+0.45,-0.45,0.45,g-0.5,y-0.6,C_('#c9c5bb'));K(colls,F,a-0.45,a+0.45,-0.45,0.45,g-0.5,y-0.6);}
  return F;}
/* stair from a deck edge point down to the street, along world direction d, with side walls */
function deckStair(gb,colls,x,z,dx,dz,yTop,w=3){const l=Math.hypot(dx,dz);dx/=l;dz/=l;let g=heightAt(x+dx*12,z+dz*12);for(let k=0;k<3;k++){const run=Math.ceil((yTop-g)/0.28)*0.42;g=heightAt(x+dx*run,z+dz*run);}
  const F=stFrame(x,z,Math.atan2(dz,dx));const run=stairDir(gb,colls,F,0,0,1,0,yTop,g+0.05,w,true);
  for(const sd of [-1,1]){K(colls,F,0,run,sd*(w/2+0.1)-0.08,sd*(w/2+0.1)+0.08,g,yTop+1.1);B(gb,F,0,run,sd*(w/2+0.1)-0.08,sd*(w/2+0.1)+0.08,yTop-0.6,yTop+1.05,C_('#c0c6cb'));}
  return run;}
/* street entrance of an underground exit: parapets, roof, sign (stairs go down along (dx,dz) from (x,z)) */
function exitHood(out,x,z,dx,dz,gy,run,label,sub){const l=Math.hypot(dx,dz);dx/=l;dz/=l;const L=Math.min(run,7);const c=dx,s=dz;
  for(const sd of [-1,1]){const xx=x+c*L/2-s*sd*1.7,zz=z+s*L/2+c*sd*1.7;out.obox(xx,zz,c,s,L/2+0.2,0.15,gy-0.4,gy+1.1,C_('#c9ced3'));}
  {const xx=x+c*L*0.55,zz=z+s*L*0.55;out.obox(xx,zz,c,s,L*0.55+0.4,2.0,gy+2.75,gy+2.95,C_('#dfe3e6'));out.obox(xx,zz,c,s,L*0.55+0.4,2.03,gy+2.6,gy+2.75,C_('#0072bc'));
    for(const sd of [-1,1])for(const f2 of [0.05,1.05]){out.obox(x+c*L*f2-s*sd*1.75,z+s*L*f2+c*sd*1.75,c,s,0.06,0.06,gy,gy+2.75,C_('#8e979e'));}}
  sign(x-c*0.45,gy+3.5,z-s*0.45,c,s,3.0,0.75,label,sub,'#ffffff','#1b1f24','#0072bc');}

/* polyline clipped to a z range (the 京急 tracks run north–south) */
function clipZ(poly,z0,z1){const o=[];for(let i=0;i<poly.length-1;i++){const A=poly[i],Bq=poly[i+1];let t0=0,t1=1;const dz=Bq[1]-A[1];
  if(Math.abs(dz)<1e-9){if(A[1]<z0||A[1]>z1)continue;}else{let ta=(z0-A[1])/dz,tb=(z1-A[1])/dz;if(ta>tb){const t=ta;ta=tb;tb=t;}t0=Math.max(0,ta);t1=Math.min(1,tb);if(t0>=t1)continue;}
  const P=t=>[A[0]+(Bq[0]-A[0])*t,A[1]+dz*t];const p0=P(t0);if(!o.length||Math.hypot(o[o.length-1][0]-p0[0],o[o.length-1][1]-p0[1])>0.01)o.push(p0);o.push(P(t1));}return o;}
const xAtZ=(poly,z)=>{for(let i=0;i<poly.length-1;i++){const [ax,az]=poly[i],[bx,bz]=poly[i+1];if((z-az)*(z-bz)<=0&&az!==bz)return ax+(bx-ax)*(z-az)/(bz-az);}return poly[0][0];};

function build(){
  const blu=LINES.blu;if(!blu)return;
  const gb=new GB(),colls=[],inn=new GB(),out=new GB(),fr=new GB();const glass=new GB();inn.glass=glass;
  const TILE=C_('#d9d4c9'),WALL=C_('#eeebe4'),CEIL=C_('#f2f1ec'),PAIDC=C_('#e5e1d6'),BLUC=C_('#0072bc'),DARK=C_('#3a3f45'),KQR=C_('#e5171f');
  const q0=blu.path.at(SK);const F=stFrame(q0.x,q0.z,Math.atan2(q0.tz,q0.tx));
  const DBG=window.__WDEBUG?((window.__ST_DBG=window.__ST_DBG||{})[NAME]=[]):null;const dbgR=(Fr,a0,a1,b0,b1,c)=>DBG&&DBG.push({c,p:[Fr.W(a0,b0),Fr.W(a1,b0),Fr.W(a1,b1),Fr.W(a0,b1),Fr.W(a0,b0)]});
  /* ---------- levels ---------- */
  const B2T=blu.path.py(SK)+1.1;          // platform
  const B1Y=4.2,B1C=7.6;                  // concourse
  const lo=blu.path.laneOff(SK,-1),hi=blu.path.laneOff(SK,1);const pc=(lo+hi)/2,pe=(hi-lo)/2-1.48;
  /* =================== B1 =================== */
  const PA=[-142,42],PB=[5,14];            // free passage along the east side
  const NC=[38,54,-16,14];                 // north concourse (free)
  const NP=[12,38,-10,5],SP=[-95,-48,-10,5];// paid areas
  const stN=16,stS=-58;                    // tops of the B1→B2 stairs (both go down northwards)
  const runP=Math.ceil((B1Y-B2T)/0.28)*0.42,escP=(B1Y-B2T)/Math.tan(Math.PI/6);
  const sb=pc-1.0,eb=pc+1.75;              // stair / escalator centre lines on the island
  const holeP=a=>[a-0.3,a+escP+0.3,sb-1.5,eb+0.75];
  // floors & ceilings
  slabWithHoles(inn,colls,F,PA[0],PA[1],PB[0],PB[1],B1Y,0.4,[],TILE,null);slabWithHoles(inn,colls,F,PA[0],PA[1],PB[0],PB[1],B1C+0.3,0.3,[],CEIL,CEIL);
  slabWithHoles(inn,colls,F,NC[0],NC[1],NC[2],NC[3],B1Y,0.4,[],TILE,null);slabWithHoles(inn,colls,F,NC[0],NC[1],NC[2],NC[3],B1C+0.3,0.3,[],CEIL,CEIL);
  for(const [R,st] of [[NP,stN],[SP,stS]]){slabWithHoles(inn,colls,F,R[0],R[1],R[2],R[3],B1Y,0.4,[holeP(st)],TILE,null);slabWithHoles(inn,colls,F,R[0],R[1],R[2],R[3],B1C+0.3,0.3,[],CEIL,CEIL);
    B(inn,F,R[0],R[1],R[2],R[3],B1Y,B1Y+0.012,PAIDC,1);}
  B(inn,F,PA[0],PA[1],9.0,10.0,B1Y,B1Y+0.012,C_('#f2d33c'),1);
  dbgR(F,PA[0],PA[1],PB[0],PB[1],[255,255,0]);dbgR(F,NC[0],NC[1],NC[2],NC[3],[255,255,0]);dbgR(F,NP[0],NP[1],NP[2],NP[3],[0,255,0]);dbgR(F,SP[0],SP[1],SP[2],SP[3],[0,255,0]);
  /* ---------- exits ---------- */
  const runEx=g=>Math.ceil((g-B1Y)/0.28)*0.42;
  // perpendicular: from a hall side straight out; parallel: beside the passage (east side), rising along ±a from a landing
  const EXITS=[
    {k:'perp',R:NC,side:3,u:-8,name:'出口1',sub:'上大岡駅前・カミオ'},
    {k:'par',a:30,da:1,name:'出口2',sub:'京急線・ゆめおおおか'},
    {k:'par',a:-14,da:-1,name:'出口4',sub:'京急線・バスターミナル'},
    {k:'perp',R:[PA[0],PA[1],PB[0],PB[1]],side:2,u:9.0,name:'出口6',sub:'港南区役所方面'},
    {k:'perp',R:[-142,-100,-10,PB[0]],side:0,u:-136,name:'出口7',sub:'上大岡西'},
    {k:'perp',R:[-40,-30,-17,PB[0]],side:0,u:-36,name:'カミオ連絡口B',sub:'PASSAGE KAMIOOKA'}];
  const gapsPA=[],gapsNC=[],extraRooms=[];
  for(const e of EXITS){let g=9.4,run=0;
    if(e.k==='perp'){const R=e.R;// side: 0 b0 (west), 1 b1 (east), 2 a0 (south), 3 a1 (north)
      const dA=e.side===2?-1:e.side===3?1:0,dB=e.side===0?-1:e.side===1?1:0;const ea=dA?(dA>0?R[1]:R[0]):e.u,eb2=dB?(dB>0?R[3]:R[2]):e.u;
      for(let k=0;k<4;k++){run=runEx(g);const tp=F.W(ea+dA*run,eb2+dB*run);g=heightAt(tp[0],tp[1]);}run=runEx(g+0.05);
      const ta=ea+dA*run,tb=eb2+dB*run;stairDir(inn,colls,F,ta,tb,-dA,-dB,g+0.05,B1Y,2.9);
      const sa0=Math.min(ta,ea)-(dA?0:1.65),sa1=Math.max(ta,ea)+(dA?0:1.65),sb0=Math.min(tb,eb2)-(dB?0:1.65),sb1=Math.max(tb,eb2)+(dB?0:1.65);
      const topSide=dA<0?2:dA>0?3:dB<0?0:1,hallSide=dA<0?3:dA>0?2:dB<0?1:0;
      e.well=[sa0,sa1,sb0,sb1,topSide,hallSide,g,ta,tb,-dA,-dB,run];
      const gp=dA?[e.side,eb2-1.65,eb2+1.65]:[e.side,ea-1.65,ea+1.65];
      if(R===NC)gapsNC.push(gp);else if(R[0]===PA[0]&&R[1]===PA[1])gapsPA.push(gp);else{extraRooms.push({R,gp});gapsPA.push([0,R[0],R[1]]);}}
    else{// parallel well east of the passage, landing 2.6 m long at the foot
      const bC=PB[1]+0.15+1.55;for(let k=0;k<4;k++){run=runEx(g);const tp=F.W(e.a+e.da*run,bC);g=heightAt(tp[0],tp[1]);}run=runEx(g+0.05);
      const ta=e.a+e.da*run;stairDir(inn,colls,F,ta,bC,-e.da,0,g+0.05,B1Y,2.9);
      const la0=e.da>0?e.a-2.6:e.a,la1=e.da>0?e.a:e.a+2.6;const sa0=Math.min(la0,ta),sa1=Math.max(la1,ta),sb0=PB[1],sb1=bC+1.55+0.05;
      const topSide=e.da>0?3:2;e.well=[sa0,sa1,sb0,sb1,topSide,null,g,ta,bC,-e.da,0,run,[0,la0,la1]];gapsPA.push([1,la0,la1]);}
    const [sa0,sa1,sb0,sb1,topSide,hallSide,gg,ta,tb,dda,ddb,rr,land]=e.well;
    const wg=[[topSide,-1e9,1e9]];if(hallSide!==null)wg.push([hallSide,-1e9,1e9]);if(land)wg.push(land);
    wallsV(inn,F,sa0,sa1,sb0,sb1,B1Y,gg-0.05,WALL,wg);if(hallSide!==null)wallsV(inn,F,sa0,sa1,sb0,sb1,B1C,gg-0.05,WALL,[0,1,2,3].filter(k=>k!==hallSide).map(k=>[k,-1e9,1e9]));
    rectWalls(colls,F,sa0,sa1,sb0,sb1,B1Y,gg+1.1,wg);
    terrainHole(...F.W((sa0+sa1)/2,(sb0+sb1)/2),F.ang,(sa1-sa0)/2+0.15,(sb1-sb0)/2+0.15);
    regZone(F,sa0-0.2,sa1+0.2,sb0-0.2,sb1+0.2,B1Y-0.5,gg+5,NAME,blu,B1Y,null);dbgR(F,sa0,sa1,sb0,sb1,[255,0,255]);
    {const fb=addPoly(flatPolyRect(F,sa0,sa1,sb0,sb1),B1Y-0.4,B1Y);fb.tag=0;B(inn,F,sa0,sa1,sb0,sb1,B1Y-0.05,B1Y,TILE,1);}
    if(land)slabWithHoles(inn,colls,F,land[1],land[2],sb0,sb1,B1C+0.3,0.3,[],CEIL,CEIL);
    const tw=F.W(ta,tb);const dw=[F.ux*dda+F.vx*ddb,F.uz*dda+F.vz*ddb];exitHood(out,tw[0],tw[1],dw[0],dw[1],gg+0.05,rr,'上大岡駅 '+e.name,e.sub);}
  // small corridors that lead to exits off the west side (出口7, カミオ連絡口B)
  for(const x of extraRooms){const R=x.R;slabWithHoles(inn,colls,F,R[0],R[1],R[2],R[3],B1Y,0.4,[],TILE,null);slabWithHoles(inn,colls,F,R[0],R[1],R[2],R[3],B1C+0.3,0.3,[],CEIL,CEIL);
    const gg=[[1,-1e9,1e9],x.gp];wallsV(inn,F,R[0],R[1],R[2],R[3],B1Y,B1C,WALL,gg);rectWalls(colls,F,R[0],R[1],R[2],R[3],B1Y,B1C,gg);regZone(F,R[0],R[1],R[2],R[3],B1Y-1,B1C+0.4,NAME,blu,B1Y,null);dbgR(F,R[0],R[1],R[2],R[3],[0,200,255]);lights(F,R[0],R[1],R[2],R[3],B1C,6,6);}
  // passage + north concourse walls (NC opens to the passage; paid areas open to the passage through their gates)
  const gapNP=[0,NP[0],NP[1]],gapSP=[0,SP[0],SP[1]];
  wallsV(inn,F,PA[0],PA[1],PB[0],PB[1],B1Y,B1C,WALL,gapsPA.concat([gapNP,gapSP,[0,NC[0],NC[1]+1],[3,-1e9,1e9]]));rectWalls(colls,F,PA[0],PA[1],PB[0],PB[1],B1Y,B1C,gapsPA.concat([gapNP,gapSP,[0,NC[0],NC[1]+1],[3,-1e9,1e9]]));
  wallsV(inn,F,NC[0],NC[1],NC[2],NC[3],B1Y,B1C,WALL,gapsNC.concat([[2,NP[2],PB[1]]]));rectWalls(colls,F,NC[0],NC[1],NC[2],NC[3],B1Y,B1C,gapsNC.concat([[2,NP[2],PB[1]]]));
  // paid areas: walls on three sides, gate lines on the open side
  {// north 京急方面改札口: gates on its north side (a=38) facing the north concourse
    const R=NP;wallsV(inn,F,R[0],R[1],R[2],R[3],B1Y,B1C,WALL,[[3,-1e9,1e9],[1,-1e9,1e9]]);rectWalls(colls,F,R[0],R[1],R[2],R[3],B1Y,B1C,[[3,-1e9,1e9],[1,-1e9,1e9]]);
    partition(inn,colls,F,R[0],R[3],R[1],R[3],B1Y);// glass to the passage
    const g0=-7,g1=3;partition(inn,colls,F,R[1],R[2],R[1],g0-0.3,B1Y);partition(inn,colls,F,R[1],g1+0.3,R[1],R[3],B1Y);const g=F.W(R[1],(g0+g1)/2);gatesGB(inn,colls,g[0],g[1],F.vx,F.vz,g1-g0,B1Y);
    B(inn,F,R[1]-0.1,R[1]+0.1,g0-0.6,g1+0.6,B1Y+2.45,B1Y+2.75,BLUC);const s=F.W(R[1]+0.15,(g0+g1)/2);sign(s[0],B1Y+3.0,s[1],F.ux,F.uz,4.6,0.8,'京急方面改札口','ブルーライン  Blue Line  B11','#27323b','#ffffff','#0072bc');
    const m=F.W(NC[0]+4,NC[2]+0.7);machinesGB(inn,colls,m[0],m[1],F.ux,F.uz,5,B1Y);
    BK(inn,colls,F,R[0],R[0]+7,R[2],R[2]+3,B1Y,B1C,C_('#dfe6ec'));const t=F.W(R[0]+3.5,R[2]+3.05);sign(t[0],B1Y+2.6,t[1],F.vx,F.vz,2.4,0.45,'トイレ','Toilets','#0072bc','#ffffff',null,false);}
  {// south バスターミナル改札口: gates on its east side (b=5) facing the passage
    const R=SP;wallsV(inn,F,R[0],R[1],R[2],R[3],B1Y,B1C,WALL,[[1,-1e9,1e9]]);rectWalls(colls,F,R[0],R[1],R[2],R[3],B1Y,B1C,[[1,-1e9,1e9]]);
    const g0=-84,g1=-72;partition(inn,colls,F,R[0],R[3],g0-0.3,R[3],B1Y);partition(inn,colls,F,g1+0.3,R[3],R[1],R[3],B1Y);const g=F.W((g0+g1)/2,R[3]);gatesGB(inn,colls,g[0],g[1],F.ux,F.uz,g1-g0,B1Y);
    B(inn,F,g0-0.6,g1+0.6,R[3]-0.1,R[3]+0.1,B1Y+2.45,B1Y+2.75,BLUC);const s=F.W((g0+g1)/2,R[3]+0.15);sign(s[0],B1Y+3.0,s[1],F.vx,F.vz,4.6,0.8,'バスターミナル改札口','ブルーライン  Blue Line  B11','#27323b','#ffffff','#0072bc');
    const m=F.W(g0-6,PB[1]-0.7);machinesGB(inn,colls,m[0],m[1],F.ux,F.uz,5,B1Y);
    BK(inn,colls,F,R[0],R[0]+8,R[2],R[2]+3,B1Y,B1C,C_('#dfe6ec'));const t=F.W(R[0]+4,R[2]+3.05);sign(t[0],B1Y+2.6,t[1],F.vx,F.vz,2.4,0.45,'トイレ','Toilets','#0072bc','#ffffff',null,false);
    // the silver sea-turtle monument near the bus-terminal gate
    {const c=F.W(-66,PB[1]-2.2);out.obox(c[0],c[1],F.ux,F.uz,1.0,0.7,B1Y,B1Y+0.5,C_('#8e979e'));const m2=new THREE.Mesh(new THREE.SphereGeometry(0.8,16,10),new THREE.MeshStandardMaterial({color:'#d9dde2',metalness:0.8,roughness:0.25}));m2.scale.set(1.3,0.45,1.0);m2.position.set(c[0],B1Y+0.85,c[1]);scene.add(m2);}}
  // shops / signs in the passage
  for(const [a0,a1,col,t] of [[44,50,'#00a040','ファミリーマート']]){BK(inn,colls,F,a0,a1,NC[2],NC[2]+2.6,B1Y,B1Y+2.7,C_('#f4efe6'));B(inn,F,a0-0.1,a1+0.1,NC[2]-0.05,NC[2]+2.65,B1Y+2.7,B1Y+3.1,C_(col));const s=F.W((a0+a1)/2,NC[2]+2.66);sign(s[0],B1Y+2.9,s[1],F.vx,F.vz,4.4,0.4,t,'',col,'#ffffff',null,false);}
  {const s=F.W(NC[1]-0.03,-12);sign(s[0],B1Y+2.2,s[1],-F.ux,-F.uz,3.0,0.5,'カミオ連絡口A','Camio  (10:00–21:00)','#ffffff','#1b1f24','#e8902f',false);B(glass,F,NC[1]-0.05,NC[1],-14.5,-9.5,B1Y,B1Y+2.4,C_('#9fb7c6'));}
  for(const [a,t] of [[30,'出口1・2・3  京急線 →'],[-20,'← 出口6・7　出口1・2 →'],[-70,'↓ バスターミナル改札口'],[-118,'出口6・7 →']]){const c=F.W(a,9.5);sign(c[0],B1Y+3.05,c[1],F.ux,F.uz,4.4,0.6,t,'','#f2d33c','#1b1f24');}
  lights(F,PA[0],PA[1],PB[0],PB[1],B1C,6,9);lights(F,NC[0],NC[1],NC[2],NC[3],B1C,6,6);lights(F,NP[0],NP[1],NP[2],NP[3],B1C,6,6);lights(F,SP[0],SP[1],SP[2],SP[3],B1C,6,6);
  /* ---------- B1 → B2 stairs + escalators ---------- */
  for(const st of [stN,stS]){stairDir(inn,colls,F,st,sb,1,0,B1Y,B2T,2.6);escalatorVis(inn,stFrame(...F.W(st,eb),F.ang),0,0,1,B1Y,B2T,1.0);
    const h=holeP(st);for(const [p0,p1,q0,q1] of [[h[0],h[1],h[2]-0.06,h[2]],[h[0],h[1],h[3],h[3]+0.06],[h[1],h[1]+0.06,h[2],h[3]]]){B(inn,F,p0,p1,q0,q1,B1Y,B1Y+1.1,C_('#b8c0c6'));K(colls,F,p0,p1,q0,q1,B1Y,B1Y+1.1);}
    wallsV(inn,F,h[0],h[1],h[2],h[3],B2T+4.3,B1Y-0.4,WALL);}
  /* =================== B2 island platform =================== */
  {const s0=SK-60,s1=SK+60;const fl=blu.path.py(SK)-0.3;const HB0=pc-9,HB1=pc+9;
    roomShell(inn,F,-66,66,HB0,HB1,fl,B2T+4.3,C_('#dfe6ec'),null,null);slabWithHoles(inn,[],F,-66,66,HB0,HB1,B2T+4.6,0.3,[holeP(stN),holeP(stS)],CEIL,CEIL);
    inn.obox(...F.W(0,pc),F.ux,F.uz,66,9,fl-0.3,fl,C_('#6f6a63'),1);{const f=addPoly(flatPolyRect(F,-66,66,HB0,HB1),fl-0.4,fl);f.tag=0;}
    deckAlong(inn,colls,blu,s0,s1,()=>pc-pe,()=>pc+pe,[],{top:B2T,deck:'#d9d5cc'});
    const rp=[];for(const [s,o] of [[s0,pc-pe],[s1,pc-pe],[s1,pc+pe],[s0,pc+pe]]){const p=blu.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,B2T,blu,true,false);
    for(const sd of [-1,1])for(let s=s0+1;s<s1-1;s+=3){if(((s-s0)%6)>=2.9)continue;const p=blu.path.at(s+1.5,pc+sd*(pe-0.25));const ang=Math.atan2(p.tz,p.tx);inn.obox(p.x,p.z,p.tx,p.tz,1.0,0.12,B2T,B2T+1.3,C_('#cfd6dc'));inn.obox(p.x,p.z,p.tx,p.tz,1.0,0.13,B2T+1.0,B2T+1.12,BLUC);colls.push(addOBB(p.x,p.z,1.0,0.12,ang,B2T,B2T+1.3));}
    for(let s=s0+6;s<s1-4;s+=12){if([stN,stS].some(a=>s>SK+a-1.5&&s<SK+a+escP+1.5))continue;for(const o of [pc-2.0,pc+2.0]){const p=blu.path.at(s,o);inn.obox(p.x,p.z,p.tx,p.tz,0.25,0.25,B2T,B2T+4.3,C_('#e6ebef'));colls.push(addOBB(p.x,p.z,0.25,0.25,Math.atan2(p.tz,p.tx),B2T,B2T+4.3));}}
    const ST_B={name:'上大岡',kana:'かみおおおか',roma:'Kami-ōoka',code:'B',num:'11',col:'#0072bc',band:'#0072bc'};
    for(const s of [s0+9,SK+4,s1-12]){const q=blu.path.at(s,pc);nameBoard(fr,q.x,B2T+2.75,q.z,q.tx,q.tz,2.3,0.58,()=>({st:ST_B,nbT:{name:'弘明寺',num:'B12'},nbB:{name:'港南中央',num:'B10'}}));}
    for(const [sd,t1,t2] of [[1,'1番線','湘南台方面  for Shonandai'],[-1,'2番線','あざみ野方面  for Azamino']]){const q=blu.path.at(SK-24,pc+sd*1.4);sign(q.x,B2T+3.1,q.z,q.tx,q.tz,2.4,0.5,t1,t2,'#27323b','#ffffff','#0072bc',true);}
    rectWalls(colls,F,-66,66,HB0,HB1,fl,B2T+4.3);
    for(const sd of [-1,1]){const c=F.W(sd*(66+60),pc);inn.obox(c[0],c[1],F.ux,F.uz,60,9,fl-0.3,B2T+4.3,DARK,2|4|8);}
    lights(F,-66,66,pc-6,pc+6,B2T+4.3,6,6);}
  /* =================== zones =================== */
  {const Z=regZone(F,-146,58,-18,16,B2T-1.1-0.9,B1C+0.4,NAME,blu,B1Y,null);Z.floorC=B1Y;}
  /* =================== 京急 上大岡駅 (scenery) =================== */
  {const kg=new GB(),ki=new GB();const Z0=-7995,ZB=-7853.5,ZS=-7690;   // north end of the viaduct, north face of ゆめおおおか, south end of the station
    const ys=z=>z>ZS?lerp(RK,15.2,clamp((z-ZS)/(-7612-ZS),0,1)):RK;
    for(const t of KT)railsAlong(kg,clipZ(t,Z0,-7612),(x,z)=>ys(z)+0.04);
    // platforms (OSM polygons) with edge strips, canopies on the open part north of the building
    for(const P of KP){const n=P.length/2;const top=RK+1.1;const tris=tri2(P);for(const t of tris)kg.tri([P[t[0]*2],top,P[t[0]*2+1]],[P[t[1]*2],top,P[t[1]*2+1]],[P[t[2]*2],top,P[t[2]*2+1]],0,1,0,C_('#d6d0c2'));
      for(let i=0;i<n;i++){const j=(i+1)%n;const ax=P[i*2],az=P[i*2+1],bx=P[j*2],bz=P[j*2+1];const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<0.05)continue;const nx=dz/l,nz=-dx/l;
        kg.quad([ax,RK,az],[bx,RK,bz],[bx,top,bz],[ax,top,az],nx,0,nz,C_('#bdb6a8'));const ix=-nx*0.6,iz=-nz*0.6;kg.quad([ax+ix*0.5,top+0.012,az+iz*0.5],[bx+ix*0.5,top+0.012,bz+iz*0.5],[bx+ix,top+0.012,bz+iz],[ax+ix,top+0.012,az+iz],0,1,0,C_('#f2d33c'));}
      const b=addPoly(P,RK,top);b.tag=0;}
    const pcx=(i,z)=>{const P=KP[i];let xs=[];const n=P.length/2;for(let k=0;k<n;k++){const j=(k+1)%n;const az=P[k*2+1],bz=P[j*2+1];if((z-az)*(z-bz)<=0&&az!==bz)xs.push(P[k*2]+(P[j*2]-P[k*2])*(z-az)/(bz-az));}if(xs.length<2)return null;return [Math.min(...xs),Math.max(...xs)];};
    for(let i=0;i<2;i++){for(let z=ZB;z>-7932;z-=5){const r=pcx(i,z-2.5);if(!r)continue;const cx=(r[0]+r[1])/2,hw=(r[1]-r[0])/2+0.5;kg.obox(cx,z-2.5,0,1,2.55,hw,RK+5.3,RK+5.55,C_('#c4c9cd'),1|4|8|16|32);ki.obox(cx,z-2.5,0,1,2.55,hw-0.05,RK+5.15,RK+5.3,C_('#d9dcdc'),2);}
      for(let z=-7700;z>-7930;z-=16){const r=pcx(i,z);if(!r)continue;const cx=(r[0]+r[1])/2;kg.obox(cx,z,0,1,0.22,0.22,RK+1.1,z<ZB?RK+5.3:RKH,C_('#7f8a93'));addOBB(cx,z,0.22,0.22,0,RK+1.1,RKH);}
      // name boards (京急 style: white, KK number, red band) and track numbers
      const ST_K={name:'上大岡',kana:'かみおおおか',roma:'Kami-ōoka',code:'KK',num:'44',col:'#e5171f',band:'#1d50a2',top:'#e5171f'};
      for(const z of [-7720,-7790,-7850,-7905]){const r=pcx(i,z);if(!r)continue;nameBoard(fr,(r[0]+r[1])/2,RK+1.1+2.8,z,0,-1,2.3,0.58,()=>({st:ST_K,nbT:{name:'弘明寺',num:'KK43'},nbB:{name:'屏風浦',num:'KK45'}}));}
      const r=pcx(i,-7760);if(r){const cx=(r[0]+r[1])/2;const L=i===0?[['1','上り 横浜・品川方面'],['2','上り 横浜・品川方面']]:[['3','下り 横須賀中央・三崎口方面'],['4','下り 横須賀中央・三崎口方面']];
        sign(cx+(i===0?1.6:-1.6),RK+1.1+3.2,-7760,0,-1,2.2,0.5,L[i===0?0:1][0]+'番線',L[i===0?0:1][1],'#27323b','#ffffff','#e5171f',true);sign(cx+(i===0?-1.6:1.6),RK+1.1+3.2,-7760,0,-1,2.2,0.5,L[i===0?1:0][0]+'番線',L[i===0?1:0][1],'#27323b','#ffffff','#1d50a2',true);}}
    // station hall walls inside ゆめおおおか (between the station and the store floor) and ceiling lights
    const wx=[KT[3],KT[0]];const wallAt=(t,z,sd)=>xAtZ(t,z)+sd*4.6;
    for(const [t,sd] of [[KT[3],-1],[KT[0],1]]){for(let z=-7712;z>ZB+0.5;z-=6){const z1=Math.max(ZB,z-6);const xa=wallAt(t,z,sd),xb=wallAt(t,z1,sd);const dx=xb-xa,dz=z1-z,l=Math.hypot(dx,dz);
      ki.quad([xa,RK,z],[xb,RK,z1],[xb,RKH,z1],[xa,RKH,z],-dz/l*sd,0,dx/l*sd,C_('#e9e6df'));addOBB((xa+xb)/2,(z+z1)/2,l/2,0.15,Math.atan2(dz,dx),RK,RKH);}}
    // own floor and ceiling for the hall (the building's footprint is too ragged to rely on its slabs)
    for(let z=-7690;z>ZB+0.01;z-=6){const z1=Math.max(ZB,z-6);const xa0=wallAt(KT[3],z,-1),xb0=wallAt(KT[3],z1,-1),xa1=wallAt(KT[0],z,1),xb1=wallAt(KT[0],z1,1);
      ki.quad([xa0,RKH-0.02,z],[xa1,RKH-0.02,z],[xb1,RKH-0.02,z1],[xb0,RKH-0.02,z1],0,-1,0,C_('#e8e6e0'));kg.quad([xa0,RK+0.01,z],[xa1,RK+0.01,z],[xb1,RK+0.01,z1],[xb0,RK+0.01,z1],0,1,0,C_('#9a948a'));}
    {const lg=new GB();for(let z=-7712;z>ZB;z-=5)for(const x of [xAtZ(KT[3],z)+1.5,(xAtZ(KT[2],z)+xAtZ(KT[1],z))/2,xAtZ(KT[0],z)-1.5])lg.obox(x,z,0,1,1.2,0.12,RKH-0.06,RKH-0.01,C_('#ffffff'),2);scene.add(new THREE.Mesh(lg.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));}
    INDOOR.push({cx:9920,cz:-7782,c:1,s:0,hl:19,hw:70,y0:RK,y1:RKH});
    // viaduct north of the building: deck, parapets, and the space below closed in (shops under the tracks)
    {const zA=ZB,zB2=Z0;let vi=0;for(let z=zA;z>zB2;z-=6){vi++;const z1=Math.max(zB2,z-6);const zm=(z+z1)/2;const x0=xAtZ(KT[3],zm)-4.2,x1=xAtZ(KT[0],zm)+4.2;const c=[(x0+x1)/2,zm];const g=Math.min(demH(x0,zm),demH(x1,zm));
      kg.obox(c[0],c[1],1,0,(x1-x0)/2,(z-z1)/2+0.02,g-0.5,RK,C_('#cfc8bb'),1|4|8|16|32);addOBB(c[0],c[1],(x1-x0)/2,(z-z1)/2,0,g-0.5,RK);
      for(const x of [x0+0.15,x1-0.15]){kg.obox(x,zm,1,0,0.15,(z-z1)/2+0.02,RK,RK+1.3,C_('#c0c6cb'));addOBB(x,zm,0.15,(z-z1)/2,0,RK,RK+1.3);}
      if(vi%2===0)for(const x of [x0-0.02,x1+0.02])kg.obox(x,zm,1,0,0.03,2.0,g+0.4,g+2.9,C_('#3d4a55'),16|32);}}
    // south approach (tracks climb down to the ground south of the station)
    {for(let z=ZS+2;z<-7612;z+=6){const z1=Math.min(-7612,z+6);const zm=(z+z1)/2;const x0=xAtZ(KT[3],zm)-2.6,x1=Math.max(xAtZ(KT[1],zm),xAtZ(KT[0],zm))+2.6;const g=Math.min(demH(x0,zm),demH(x1,zm));const y=ys(zm);if(y-g<0.5)continue;
      kg.obox((x0+x1)/2,zm,1,0,(x1-x0)/2,(z1-z)/2+0.02,g-0.5,y-0.02,C_('#cfc8bb'),4|8|16|32|1);}}
    // 京急 signs at the street-level gates on the west face of ゆめおおおか
    for(const [x,z] of [[9879.7,-7800.5],[9877.3,-7762]])sign(x-0.25,9.4+4.2,z,-1,0,5.2,1.1,'京急線 上大岡駅','KEIKYU  Kami-ōoka  KK44  1F改札','#ffffff','#1b1f24','#e5171f',false);
    for(const [g,mat] of [[kg,MAT.top]])if(!g.empty){const m=new THREE.Mesh(g.geo(),mat);m.castShadow=true;m.receiveShadow=true;scene.add(m);}
    if(!ki.empty){const m=new THREE.Mesh(ki.geo(),UGMAT);scene.add(m);}
    addLabel('京急 上大岡駅','京浜急行本線 KK44',9920,RKH+40,-7790,'st','#e5171f',600,0.7);}
  for(const [g,mat] of [[gb,MAT.top],[out,MAT.top],[fr,MAT.top]])if(!g.empty){const m=new THREE.Mesh(g.geo(),mat);m.castShadow=g!==fr;m.receiveShadow=true;scene.add(m);}
  if(!inn.empty){const m=new THREE.Mesh(inn.geo(),UGMAT);scene.add(m);}
  flushAtlas();flushLights();
  if(!glass.empty){const m=new THREE.Mesh(glass.geo(),GLASSMAT);m.renderOrder=3;scene.add(m);}
  {const c=F.W(0,9);addLabel('上大岡','ブルーライン B11・京急線',c[0],B1Y+2.9,c[1],'st','#0072bc',140,0.5);}
}
ST_CUSTOM[NAME]={lines:new Set(['blu']),build};
})();
/* ================= 学校: 六会小・湘南台中・六会中・湘南台小・湘南台高・湘南高・秋葉台小・秋葉台中 =================
   Each school is rebuilt by hand from the GSI aerial photo (already on the ground and roofs), the PLATEAU
   footprints / measured heights and the OSM school outline. The data block below (SCH) is baked offline:
   - blds  : school blocks on their PLATEAU footprints (storeys, height, solid parts = footprint minus hollow wing)
   - wings : one hollow wing per school with corridor, classrooms (desks, 黒板, ロッカー), 昇降口 and stairs
   - gyms  : 体育館 with arched / gabled roof, court lines, stage, walkable inside
   - pools : basin with water, deck, lane ropes, start blocks and fence
   - site  : outline fence with gates (正門 with 校名板), trees where the photo shows them along the fence
   - props : soccer goals, backstops, 鉄棒, 朝礼台, 砂場, basketball goals, flag poles, ball-stop nets
   The PLATEAU boxes of those buildings are removed with BLD_CLEAR (centroid rects). */
(()=>{
const SCH=/*DATA*/[{"place":"mutsuai_es","name":"藤沢市立六会小学校","en":"Mutsuai Elementary School","kind":"es","r":130,"site":[-2011.4,-5682.9,-1940.2,-5627.3,-1942.0,-5622.6,-1929.7,-5612.3,-1926.9,-5612.3,-1880.9,-5571.0,-1894.3,-5545.2,-1897.5,-5540.5,-1901.4,-5538.1,-1906.6,-5536.1,-1919.1,-5536.6,-1923.5,-5536.2,-1928.2,-5534.8,-1933.0,-5531.3,-1936.2,-5527.7,-1939.4,-5523.0,-1944.9,-5512.7,-1955.6,-5480.9,-1964.3,-5459.7,-2105.8,-5459.4,-2115.1,-5459.4,-2114.0,-5468.5,-2121.6,-5485.4,-2123.3,-5494.4,-2134.4,-5497.1,-2132.3,-5516.5,-2123.6,-5516.8,-2095.3,-5560.3,-2076.2,-5587.6,-2034.7,-5648.0],"c":[-2010.8,-5551.4],"blds":[{"f":[-1977.6,-5604.6,-1979.4,-5619.7,-1978.5,-5619.8,-1978.9,-5622.8,-1978.3,-5623.5,-1977.0,-5622.5,-1964.4,-5638.8,-1986.1,-5656.0,-1998.7,-5640.0,-1998.4,-5638.9,-2001.6,-5638.6,-2002.3,-5644.8,-2008.9,-5644.0,-2010.5,-5645.1,-2013.7,-5646.0,-2017.0,-5645.8,-2020.1,-5644.6,-2022.7,-5642.5,-2025.2,-5642.2,-2029.0,-5641.8,-2028.3,-5635.3,-2032.3,-5634.9,-2033.1,-5634.0,-2035.7,-5633.6,-2038.2,-5630.5,-2036.7,-5618.0,-2035.4,-5606.3,-2048.1,-5604.8,-2047.2,-5597.9,-2062.3,-5596.2,-2068.0,-5583.1,-2057.7,-5579.2,-2049.7,-5576.8,-2041.3,-5575.2,-2032.2,-5574.0,-2015.6,-5573.4,-2008.1,-5572.5,-1999.7,-5570.6,-1992.5,-5568.2,-1984.7,-5564.4,-1978.7,-5560.2,-1973.3,-5555.2,-1970.0,-5551.1,-1967.5,-5547.6,-1958.6,-5558.7,-1958.4,-5559.4,-1953.2,-5565.8,-1954.5,-5566.8,-1953.8,-5567.6,-1945.5,-5578.4,-1949.1,-5581.2,-1953.8,-5575.1,-1965.2,-5583.9,-1960.4,-5590.1,-1968.7,-5596.6,-1969.7,-5605.6],"holes":[[[-1999.0,-5624.0],[-1989.0,-5615.0],[-1989.0,-5601.0],[-1996.0,-5596.0],[-2015.0,-5596.0],[-2032.0,-5600.0],[-2032.0,-5623.0]]],"H":12.3,"nF":3,"FH":3.75,"doors":[[-2024.67,-5573.73,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"clock":[-2020,-5573.0,1.6507963267948966,11.6,0.3],"solid":[[-1978.5,-5619.8,-1978.9,-5622.8,-1978.3,-5623.5,-1977.0,-5622.5,-1964.4,-5638.8,-1986.1,-5656.0,-1998.7,-5640.0,-1998.4,-5638.9,-2001.6,-5638.6,-2002.3,-5644.8,-2008.9,-5644.0,-2010.5,-5645.1,-2011.39,-5645.35,-2011.39,-5623.62,-1999.0,-5624.0,-1989.0,-5615.0,-1989.0,-5601.0,-1996.0,-5596.0,-2011.39,-5596.0,-2011.39,-5586.46,-2003.6,-5585.83,-2004.65,-5572.83,-2011.39,-5573.38,-2011.39,-5572.89,-2008.1,-5572.5,-1999.7,-5570.6,-1992.5,-5568.2,-1984.7,-5564.4,-1978.7,-5560.2,-1973.3,-5555.2,-1970.0,-5551.1,-1967.5,-5547.6,-1958.6,-5558.7,-1958.4,-5559.4,-1953.2,-5565.8,-1954.5,-5566.8,-1953.8,-5567.6,-1945.5,-5578.4,-1949.1,-5581.2,-1953.8,-5575.1,-1965.2,-5583.9,-1960.4,-5590.1,-1968.7,-5596.6,-1969.7,-5605.6,-1977.6,-5604.6,-1979.4,-5619.7],[-2011.39,-5645.35,-2013.7,-5646.0,-2017.0,-5645.8,-2020.1,-5644.6,-2022.7,-5642.5,-2029.0,-5641.8,-2028.3,-5635.3,-2032.3,-5634.9,-2033.1,-5634.0,-2035.7,-5633.6,-2038.2,-5630.5,-2036.7,-5618.0,-2035.4,-5606.3,-2048.1,-5604.8,-2047.2,-5597.9,-2062.3,-5596.2,-2068.0,-5583.1,-2057.7,-5579.2,-2049.7,-5576.8,-2041.3,-5575.2,-2032.2,-5574.0,-2026.47,-5573.79,-2026.4,-5574.6,-2044.56,-5576.07,-2043.51,-5589.07,-2011.39,-5586.46,-2011.39,-5596.0,-2015.0,-5596.0,-2032.0,-5600.0,-2032.0,-5623.0,-2011.39,-5623.62],[-2011.39,-5573.38,-2022.81,-5574.3,-2022.87,-5573.66,-2015.6,-5573.4,-2011.39,-5572.89]]},{"f":[-2047.0,-5626.0,-2039.2,-5620.7,-2051.6,-5602.3,-2059.4,-5607.6],"holes":[],"H":7.5,"nF":2,"FH":3.225,"doors":[],"fence":true,"bal":true,"solid":[[-2047.0,-5626.0,-2039.2,-5620.7,-2051.6,-5602.3,-2059.4,-5607.6]]},{"f":[-1979.4,-5619.7,-1967.0,-5621.2,-1965.6,-5618.8,-1964.7,-5615.8,-1964.2,-5612.3,-1964.4,-5608.8,-1965.2,-5606.2,-1977.6,-5604.6],"holes":[],"H":10.1,"nF":2,"FH":4.3,"doors":[],"fence":true,"bal":true,"solid":[[-1979.4,-5619.7,-1967.0,-5621.2,-1965.6,-5618.8,-1964.7,-5615.8,-1964.2,-5612.3,-1964.4,-5608.8,-1965.2,-5606.2,-1977.6,-5604.6]]},{"f":[-1965.2,-5583.9,-1957.2,-5594.2,-1955.9,-5593.9,-1954.2,-5593.3,-1953.0,-5592.8,-1951.7,-5592.1,-1950.5,-5591.2,-1949.3,-5590.2,-1948.3,-5589.2,-1947.3,-5588.0,-1946.5,-5586.7,-1945.9,-5585.3,-1953.8,-5575.1],"holes":[],"H":10.1,"nF":2,"FH":4.3,"doors":[],"fence":true,"bal":true,"solid":[[-1965.2,-5583.9,-1957.2,-5594.2,-1955.9,-5593.9,-1953.0,-5592.8,-1951.7,-5592.1,-1950.5,-5591.2,-1949.3,-5590.2,-1948.3,-5589.2,-1947.3,-5588.0,-1946.5,-5586.7,-1945.9,-5585.3,-1953.8,-5575.1]]},{"f":[-2014.9,-5654.5,-2025.1,-5661.6,-2012.1,-5680.6,-1995.8,-5669.4,-2008.8,-5650.4,-2009.5,-5650.9,-2014.1,-5654.0],"holes":[],"H":8.2,"nF":2,"FH":3.575,"doors":[],"fence":true,"bal":true,"solid":[[-2014.9,-5654.5,-2025.1,-5661.6,-2012.1,-5680.6,-1995.8,-5669.4,-2008.8,-5650.4]]},{"f":[-1949.5,-5573.2,-1939.7,-5565.5,-1940.0,-5565.1,-1941.6,-5563.2,-1944.9,-5559.1,-1953.2,-5565.8,-1954.5,-5566.8,-1953.8,-5567.6],"holes":[],"H":9.9,"nF":2,"FH":4.3,"doors":[],"fence":false,"bal":true,"solid":[[-1949.5,-5573.2,-1939.7,-5565.5,-1944.9,-5559.1,-1954.5,-5566.8,-1953.8,-5567.6]]},{"f":[-1941.6,-5563.2,-1940.0,-5565.1,-1923.9,-5552.2,-1925.4,-5550.2],"holes":[],"H":7.8,"nF":2,"FH":3.375,"doors":[],"fence":false,"bal":true,"solid":[[-1941.6,-5563.2,-1940.0,-5565.1,-1923.9,-5552.2,-1925.4,-5550.2]]},{"f":[-2021.6,-5643.4,-2022.7,-5642.5,-2025.2,-5642.2,-2025.5,-5645.5,-2017.9,-5656.6,-2014.9,-5654.5,-2021.7,-5644.5],"holes":[],"H":4.1,"nF":1,"FH":3.2,"doors":[],"fence":false,"bal":false,"solid":[[-2021.6,-5643.4,-2022.7,-5642.5,-2025.2,-5642.2,-2025.5,-5645.5,-2017.9,-5656.6,-2014.9,-5654.5,-2021.7,-5644.5]]},{"f":[-2002.2,-5658.6,-1998.3,-5663.4,-1995.8,-5661.4,-1999.6,-5656.6],"holes":[],"H":3.8,"nF":1,"FH":3.2,"doors":[],"fence":false,"bal":false,"solid":[[-2002.2,-5658.6,-1998.3,-5663.4,-1995.8,-5661.4,-1999.6,-5656.6]]}],"wings":[{"b":0,"c":[-2024.08,-5580.95],"ang":0.081,"hu":20.0,"hv":6.5,"corr":-1,"door":[1,0,1.8]}],"gyms":[{"c":[-1920.52,-5561.81],"ang":0.6747,"hu":18,"hv":13.5,"eave":9.0,"rise":3.6,"roof":"arch","stage":1,"label":"体育館"}],"pools":[{"c":[-1944.3,-5537.65],"ang":-0.9028,"hu":12.69,"hv":6.8,"raise":1.2,"m":2.2,"hut":false}],"props":[["goal",-2082,-5499,0],["goal",-2000,-5499,3.141592653589793],["chorei",-2042,-5541,1.5707963267948966],["jungle",-2072,-5542,0],["sand",-2021,-5541,0,6,4],["bars",-2006,-5541,0,5],["backstop",-2082,-5469,-0.7853981633974483,12,6],["climb",-2089,-5528,1.5707963267948966],["tire",-2060,-5539,0,8],["hyaku",-2008,-5552,0],["hoop",-1998,-5470,2.356194490192345]],"gates":[{"p":[-1935.8,-5617.6],"w":6,"main":true},{"p":[-2000,-5459.5],"w":5},{"p":[-2118.0,-5476],"w":4}],"trees":[[-2038.4,-5638.0,1.14,1],[-2060.3,-5606.2,1.07,1],[-2063.4,-5601.6,1.2,1],[-2088.5,-5565.4,0.95,1],[-2091.7,-5560.9,1.07,1],[-2094.8,-5556.4,1.2,1],[-2100.8,-5547.1,1.14,1],[-2106.8,-5537.9,1.07,1],[-2109.8,-5533.3,1.2,1],[-2112.8,-5528.7,1.01,1],[-2115.8,-5524.0,1.14,1],[-2118.8,-5519.4,0.95,1],[-2121.9,-5514.9,1.07,1],[-2127.2,-5514.1,1.2,1],[-2130.3,-5511.2,1.01,1],[-2130.8,-5505.7,1.14,1],[-2127.4,-5498.1,1.07,1],[-2119.1,-5486.3,1.14,1],[-2116.9,-5481.3,0.95,1],[-2114.6,-5476.3,1.07,1],[-2112.4,-5471.2,1.2,1],[-2111.7,-5465.9,1.01,1],[-2105.1,-5462.0,0.95,1],[-2099.6,-5462.0,1.07,1],[-2088.6,-5462.0,1.01,1],[-2083.1,-5462.0,1.14,1],[-2077.6,-5462.1,0.95,1],[-2072.1,-5462.1,1.07,1],[-2066.5,-5462.1,1.2,1],[-2061.0,-5462.1,1.01,1],[-2050.0,-5462.1,0.95,1],[-2044.5,-5462.1,1.07,1],[-2039.0,-5462.1,1.2,1],[-2033.5,-5462.2,1.01,1],[-2028.0,-5462.2,1.14,1],[-2022.5,-5462.2,0.95,1],[-2017.0,-5462.2,1.07,1],[-2011.5,-5462.2,1.2,1],[-2005.9,-5462.2,1.01,1],[-2000.4,-5462.2,1.14,1],[-1994.9,-5462.2,0.95,1],[-1989.4,-5462.2,1.07,1],[-1983.9,-5462.3,1.2,1],[-1978.4,-5462.3,1.01,1],[-1972.9,-5462.3,1.14,1],[-1964.5,-5466.2,1.07,1],[-1962.4,-5471.3,1.2,1],[-1960.3,-5476.3,1.01,1],[-1958.2,-5481.4,1.14,1],[-1956.4,-5486.7,0.95,1],[-1954.6,-5491.9,1.07,1],[-1947.6,-5512.8,0.95,1],[-1922.0,-5538.9,1.2,1],[-1888.0,-5573.8,1.01,1],[-1929.3,-5609.7,1.01,1],[-1993.4,-5665.6,1.14,1],[-2116.8,-5511.5,1.1,0],[-2116.8,-5505.0,1.1,0],[-2116.8,-5498.5,1.1,0],[-2116.8,-5492.0,1.1,0],[-2110.3,-5518.0,1.1,0],[-2110.3,-5511.5,1.1,0],[-2110.3,-5485.5,1.1,0],[-2110.3,-5479.0,1.1,0],[-2103.8,-5518.0,1.1,0],[-2103.8,-5511.5,1.1,0],[-2103.8,-5479.0,1.1,0],[-2103.8,-5472.5,1.1,0],[-2097.3,-5511.5,1.1,0],[-2097.3,-5472.5,1.1,0],[-2090.8,-5524.5,1.1,0],[-2090.8,-5518.0,1.1,0],[-2090.8,-5505.0,1.1,0],[-2090.8,-5498.5,1.1,0],[-2084.3,-5557.0,1.1,0],[-2084.3,-5550.5,1.1,0],[-2084.3,-5544.0,1.1,0],[-2084.3,-5531.0,1.1,0],[-2084.3,-5505.0,1.1,0],[-2084.3,-5498.5,1.1,0],[-2084.3,-5492.0,1.1,0],[-1997.0,-5550.5,1.1,0],[-1997.0,-5544.0,1.1,0],[-1990.5,-5550.5,1.1,0],[-1990.5,-5544.0,1.1,0],[-1990.5,-5485.5,1.1,0],[-1990.5,-5472.5,1.1,0],[-1984.0,-5544.0,1.1,0],[-1984.0,-5531.0,1.1,0],[-1984.0,-5524.5,1.1,0],[-1984.0,-5511.5,1.1,0],[-1984.0,-5505.0,1.1,0],[-1984.0,-5498.5,1.1,0],[-1984.0,-5492.0,1.1,0],[-1984.0,-5485.5,1.1,0],[-1984.0,-5479.0,1.1,0],[-1984.0,-5472.5,1.1,0],[-1977.5,-5537.5,1.1,0],[-1977.5,-5531.0,1.1,0],[-1977.5,-5524.5,1.1,0],[-1977.5,-5498.5,1.1,0],[-1977.5,-5492.0,1.1,0],[-1977.5,-5485.5,1.1,0],[-1971.0,-5537.5,1.1,0],[-1971.0,-5531.0,1.1,0],[-1971.0,-5498.5,1.1,0],[-1971.0,-5485.5,1.1,0],[-1971.0,-5479.0,1.1,0],[-1964.5,-5531.0,1.1,0],[-1964.5,-5511.5,1.1,0],[-1964.5,-5505.0,1.1,0],[-1964.5,-5498.5,1.1,0],[-1964.5,-5485.5,1.1,0],[-1958.0,-5498.5,1.1,0],[-1951.5,-5518.0,1.1,0],[-1951.5,-5498.5,1.1,0]],"clear":[[-1953.32,-5526.53],[-2000.82,-5604.08],[-2012.28,-5659.75],[-2046.55,-5616.07],[-1952.55,-5588.48],[-1969.63,-5613.28],[-1947.15,-5565.79],[-1932.72,-5557.68],[-1998.98,-5660.0],[-1921.52,-5561.7],[-2021.53,-5646.46]]},{"place":"shonandai_jhs","name":"藤沢市立湘南台中学校","en":"Shonandai Junior High School","kind":"jhs","r":130,"site":[-1417.5,-6222.2,-1420.3,-6222.5,-1421.6,-6223.6,-1461.1,-6371.2,-1460.9,-6372.3,-1458.8,-6374.9,-1304.7,-6416.5,-1294.0,-6410.2,-1281.7,-6340.5,-1339.3,-6324.9,-1331.8,-6246.0],"c":[-1375.2,-6326.7],"blds":[{"f":[-1375.8,-6341.0,-1379.6,-6340.0,-1400.0,-6334.4,-1399.7,-6333.1,-1428.0,-6325.3,-1432.5,-6341.3,-1405.7,-6348.7,-1406.6,-6352.2,-1391.1,-6356.5,-1390.9,-6355.8,-1387.2,-6356.9,-1387.8,-6358.8,-1375.9,-6362.1,-1357.0,-6367.2,-1356.9,-6366.9,-1339.5,-6371.5,-1339.3,-6370.6,-1334.3,-6371.9,-1333.3,-6368.9,-1325.9,-6370.9,-1326.8,-6374.0,-1317.7,-6376.6,-1315.7,-6369.6,-1315.1,-6369.8,-1312.0,-6358.8,-1312.5,-6358.6,-1350.8,-6348.0],"holes":[],"H":15.3,"nF":4,"FH":3.562,"doors":[[-1344.16,-6349.84,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"clock":[-1390,-6337.2,1.3019963267948966,14.6,0.3],"solid":[[-1345.9,-6349.36,-1345.96,-6349.6,-1373.17,-6342.1,-1376.63,-6354.67,-1318.75,-6370.62,-1315.29,-6358.05,-1342.49,-6350.55,-1342.43,-6350.32,-1312.5,-6358.6,-1312.0,-6358.8,-1315.1,-6369.8,-1315.7,-6369.6,-1317.7,-6376.6,-1326.8,-6374.0,-1325.9,-6370.9,-1333.3,-6368.9,-1334.3,-6371.9,-1339.3,-6370.6,-1339.5,-6371.5,-1356.9,-6366.9,-1357.0,-6367.2,-1375.9,-6362.1,-1387.8,-6358.8,-1387.2,-6356.9,-1390.9,-6355.8,-1391.1,-6356.5,-1406.6,-6352.2,-1405.7,-6348.7,-1432.5,-6341.3,-1428.0,-6325.3,-1399.7,-6333.1,-1400.0,-6334.4,-1375.8,-6341.0]]}],"wings":[{"b":0,"c":[-1345.96,-6356.36],"ang":-0.2688,"hu":30.0,"hv":6.5,"corr":-1,"door":[1,0,1.8]}],"gyms":[{"c":[-1396.36,-6374.93],"ang":-0.2658,"hu":17.41,"hv":11.98,"eave":7.6,"rise":2.2,"roof":"arch","stage":-1,"label":"体育館"}],"pools":[{"c":[-1441.68,-6367.79],"ang":2.8746,"hu":12.7,"hv":6.7,"raise":0.9,"m":2.2}],"props":[["goal",-1424.5,-6280.8,-0.2688],["goal",-1343.5,-6303.2,2.872792653589793],["chorei",-1380,-6328,1.3019963267948966],["bars",-1437,-6318,1.3019963267948966,3],["backstop",-1424,-6238,-0.8,14,8],["net",-1416,-6225,-1333,-6248,8],["net",-1423,-6229,-1443,-6303,6],["tnet",-1338,-6400,1.3019963267948966,5.5],["tnet",-1312,-6407,1.3019963267948966,5.5],["hoop",-1300,-6345,3.141592653589793],["shed",-1435,-6335,-0.2688,6,3]],"gates":[{"p":[-1285.6,-6362.5],"w":6,"main":true},{"p":[-1374,-6234.3],"w":5},{"p":[-1335.4,-6285],"w":4}],"trees":[[-1449.8,-6339.2,1.07,1],[-1448.4,-6333.8,1.2,1],[-1447.0,-6328.5,1.01,1],[-1445.5,-6323.1,1.14,1],[-1444.1,-6317.8,0.95,1],[-1442.7,-6312.5,1.07,1],[-1441.3,-6307.1,1.2,1],[-1439.8,-6301.8,1.01,1],[-1434.1,-6280.4,1.2,1],[-1432.7,-6275.1,1.01,1],[-1431.2,-6269.7,1.14,1],[-1429.8,-6264.4,0.95,1],[-1428.4,-6259.0,1.07,1],[-1425.5,-6248.3,1.01,1],[-1424.1,-6243.0,1.14,1],[-1422.7,-6237.6,0.95,1],[-1421.2,-6232.3,1.07,1],[-1419.8,-6227.0,1.2,1],[-1415.8,-6225.4,1.01,1],[-1394.5,-6231.3,1.2,1],[-1389.2,-6232.8,1.01,1],[-1383.9,-6234.2,1.14,1],[-1378.5,-6235.7,0.95,1],[-1373.2,-6237.2,1.07,1],[-1367.9,-6238.7,1.2,1],[-1357.2,-6241.6,1.14,1],[-1351.9,-6243.1,0.95,1],[-1346.6,-6244.6,1.07,1],[-1335.5,-6257.6,0.95,1],[-1285.4,-6346.8,1.14,1],[-1287.4,-6357.7,1.07,1],[-1290.3,-6374.0,1.14,1],[-1291.2,-6379.5,0.95,1],[-1292.2,-6384.9,1.07,1],[-1437.1,-6346.9,1.1,0],[-1437.1,-6327.4,1.1,0],[-1437.1,-6288.4,1.1,0],[-1424.1,-6372.9,1.1,0],[-1417.6,-6379.4,1.1,0],[-1411.1,-6327.4,1.1,0],[-1391.6,-6333.9,1.1,0],[-1385.1,-6333.9,1.1,0],[-1378.6,-6333.9,1.1,0],[-1352.6,-6398.9,1.1,0],[-1346.1,-6346.9,1.1,0],[-1326.6,-6405.4,1.1,0],[-1313.6,-6411.9,1.1,0],[-1313.6,-6353.4,1.1,0],[-1307.1,-6398.9,1.1,0],[-1307.1,-6353.4,1.1,0],[-1307.1,-6346.9,1.1,0],[-1300.6,-6411.9,1.1,0],[-1294.1,-6359.9,1.1,0]],"clear":[[-1397.66,-6374.18],[-1361.16,-6357.8]]},{"place":"mutsuai_jhs","name":"藤沢市立六会中学校","en":"Mutsuai Junior High School","kind":"jhs","r":140,"site":[-1957,-5078,-1906,-5102,-1880,-5096,-1845,-5092,-1750,-5090,-1748,-4980,-1840,-4966,-1932,-4953,-1946,-4972,-1963,-4990,-1966,-5040],"c":[-1857.8,-5029.1],"blds":[{"f":[-1908.1,-4999.2,-1907.6,-4996.9,-1851.4,-5007.8,-1851.9,-5010.4,-1848.7,-5010.9,-1850.1,-5019.7,-1848.8,-5019.9,-1858.6,-5079.9,-1880.1,-5076.4,-1878.8,-5068.3,-1876.5,-5068.7,-1875.5,-5062.7,-1903.4,-5058.2,-1903.1,-5056.7,-1914.6,-5054.8,-1932.7,-5046.1,-1916.8,-5013.0,-1918.5,-5012.6,-1915.7,-4997.7],"holes":[[[-1871.0,-5047.0],[-1871.0,-5019.0],[-1898.0,-5018.0],[-1898.0,-5046.0]]],"H":12.4,"nF":3,"FH":3.783,"doors":[[-1853.63,-5049.49,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"sdir":0.6,"clock":[-1849.5,-5030,-0.15,11.8,0.3],"solid":[[-1851.4,-5007.8,-1851.9,-5010.4,-1848.7,-5010.9,-1850.1,-5019.7,-1848.8,-5019.9,-1853.34,-5047.72,-1853.57,-5047.68,-1849.5,-5022.79,-1862.37,-5020.68,-1871.1,-5074.01,-1858.23,-5076.12,-1854.16,-5051.23,-1853.92,-5051.27,-1858.6,-5079.9,-1880.1,-5076.4,-1878.8,-5068.3,-1876.5,-5068.7,-1875.5,-5062.7,-1884.5,-5061.25,-1884.5,-5046.5,-1871.0,-5047.0,-1871.0,-5019.0,-1884.5,-5018.5,-1884.5,-5001.38],[-1884.5,-5061.25,-1903.4,-5058.2,-1903.1,-5056.7,-1914.6,-5054.8,-1932.7,-5046.1,-1916.8,-5013.0,-1918.5,-5012.6,-1915.7,-4997.7,-1908.1,-4999.2,-1907.6,-4996.9,-1884.5,-5001.38,-1884.5,-5018.5,-1898.0,-5018.0,-1898.0,-5046.0,-1884.5,-5046.5]]}],"wings":[{"b":0,"c":[-1860.3,-5048.4],"ang":1.408480706359424,"hu":27.0,"hv":6.5,"corr":1,"door":[0,0,1.8]}],"gyms":[{"c":[-1922.15,-5073.65],"ang":-0.4131,"hu":25.71,"hv":17.94,"eave":11.0,"rise":2.6,"roof":"arch","stage":-1,"label":"体育館"}],"pools":[{"c":[-1942.5,-5005.4],"ang":1.25,"hu":12.5,"hv":6.5,"raise":0.9,"m":2.2}],"props":[["goal",-1798,-5082,1.5707963267948966],["goal",-1798,-4990,-1.5707963267948966],["backstop",-1757,-5083,2.356194490192345,14,8],["chorei",-1838,-5040,0],["bars",-1842,-5003,1.5707963267948966,3],["tnet",-1915,-4976,1.5707963267948966,5.5],["tnet",-1888,-4979,1.5707963267948966,5.5],["tnet",-1861,-4982,1.5707963267948966,5.5],["net",-1750,-5088,-1749,-4982,8],["hoop",-1845,-5085,1.5707963267948966]],"gates":[{"p":[-1900,-4957.4],"w":6,"main":true},{"p":[-1870,-5094.6],"w":5},{"p":[-1749.5,-5060],"w":4}],"trees":[[-1962.4,-5044.0,1.07,1],[-1963.3,-5038.6,1.2,1],[-1963.0,-5033.1,1.01,1],[-1962.7,-5027.6,1.14,1],[-1962.3,-5022.1,0.95,1],[-1962.0,-5016.6,1.07,1],[-1961.3,-5005.6,1.01,1],[-1961.0,-5000.1,1.14,1],[-1960.7,-4994.6,0.95,1],[-1959.1,-4989.7,1.07,1],[-1955.3,-4985.7,1.2,1],[-1887.3,-4961.9,1.2,1],[-1865.5,-4965.0,1.07,1],[-1849.2,-4967.3,1.14,1],[-1751.1,-4982.2,1.2,1],[-1750.8,-4992.8,1.14,1],[-1750.9,-4998.3,0.95,1],[-1751.0,-5003.8,1.07,1],[-1751.1,-5009.3,1.2,1],[-1751.3,-5020.3,1.14,1],[-1751.5,-5031.3,1.07,1],[-1751.6,-5036.8,1.2,1],[-1751.7,-5042.3,1.01,1],[-1751.8,-5047.8,1.14,1],[-1751.9,-5053.4,0.95,1],[-1752.1,-5064.4,1.2,1],[-1752.2,-5069.9,1.01,1],[-1752.3,-5075.4,1.14,1],[-1752.4,-5080.9,0.95,1],[-1752.5,-5086.4,1.07,1],[-1757.0,-5087.5,1.2,1],[-1762.5,-5087.7,1.01,1],[-1768.0,-5087.8,1.14,1],[-1773.5,-5087.9,0.95,1],[-1779.0,-5088.0,1.07,1],[-1795.6,-5088.4,1.14,1],[-1801.1,-5088.5,0.95,1],[-1888.8,-5095.4,1.07,1],[-1955.0,-5045.4,1.1,0],[-1955.0,-5038.9,1.1,0],[-1955.0,-5032.4,1.1,0],[-1955.0,-5025.9,1.1,0],[-1955.0,-5019.4,1.1,0],[-1948.5,-5064.9,1.1,0],[-1948.5,-5058.4,1.1,0],[-1948.5,-5051.9,1.1,0],[-1948.5,-5045.4,1.1,0],[-1948.5,-5038.9,1.1,0],[-1948.5,-5032.4,1.1,0],[-1948.5,-5025.9,1.1,0],[-1942.0,-5038.9,1.1,0],[-1942.0,-5032.4,1.1,0],[-1942.0,-4980.4,1.1,0],[-1935.5,-4986.9,1.1,0],[-1929.0,-5032.4,1.1,0],[-1929.0,-5025.9,1.1,0],[-1929.0,-4986.9,1.1,0],[-1929.0,-4960.9,1.1,0],[-1922.5,-5019.4,1.1,0],[-1922.5,-4999.9,1.1,0],[-1922.5,-4993.4,1.1,0],[-1883.5,-5090.9,1.1,0],[-1883.5,-5084.4,1.1,0],[-1870.5,-5090.9,1.1,0],[-1857.5,-4967.4,1.1,0],[-1838.0,-5012.9,1.1,0],[-1838.0,-4999.9,1.1,0],[-1838.0,-4993.4,1.1,0],[-1818.5,-5077.9,1.1,0],[-1812.0,-5084.4,1.1,0],[-1805.5,-5084.4,1.1,0],[-1792.5,-5084.4,1.1,0],[-1786.0,-5084.4,1.1,0],[-1760.0,-5012.9,1.1,0],[-1760.0,-5006.4,1.1,0],[-1753.5,-5058.4,1.1,0],[-1753.5,-4986.9,1.1,0]],"clear":[[-1886.36,-5034.73],[-1920.17,-5079.5]]},{"place":"shonandai_es","name":"藤沢市立湘南台小学校","en":"Shonandai Elementary School","kind":"es","r":120,"site":[-1901.6,-6973.4,-1901.0,-6977.2,-1768.7,-7006.2,-1764.9,-7004.6,-1736.4,-6869.6,-1737.7,-6867.3,-1869.1,-6838.8,-1882.7,-6849.0],"c":[-1820.7,-6921.6],"blds":[{"f":[-1765.3,-6969.2,-1769.7,-6968.2,-1768.3,-6961.2,-1769.3,-6961.0,-1803.2,-6953.2,-1796.6,-6924.2,-1788.0,-6926.0,-1788.9,-6930.1,-1789.2,-6930.1,-1789.9,-6933.1,-1777.9,-6935.5,-1771.1,-6936.9,-1769.6,-6930.2,-1756.9,-6932.4,-1754.0,-6919.8,-1759.6,-6918.5,-1759.9,-6919.9,-1773.4,-6917.0,-1777.8,-6916.1,-1815.3,-6908.1,-1819.0,-6925.3,-1805.3,-6928.1,-1804.0,-6922.4,-1800.4,-6923.2,-1807.2,-6952.8,-1808.6,-6952.5,-1808.2,-6951.0,-1824.4,-6947.6,-1824.6,-6948.8,-1825.8,-6948.5,-1827.8,-6959.5,-1815.5,-6962.1,-1817.0,-6969.0,-1812.0,-6970.0,-1810.2,-6962.7,-1809.8,-6962.8,-1810.3,-6965.1,-1805.6,-6966.2,-1805.4,-6965.5,-1796.2,-6967.4,-1797.0,-6970.6,-1794.3,-6971.1,-1793.7,-6967.8,-1785.0,-6969.3,-1786.5,-6975.4,-1778.1,-6977.0,-1767.6,-6979.1],"holes":[],"H":14.7,"nF":4,"FH":3.412,"doors":[[-1784.9,-6914.59,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"clock":[-1803.2,-6935,2.935592653589793,14.1,0.3],"solid":[[-1767.6,-6979.1,-1786.5,-6975.4,-1785.0,-6969.3,-1793.7,-6967.8,-1794.3,-6971.1,-1797.0,-6970.6,-1796.2,-6967.4,-1805.4,-6965.5,-1805.6,-6966.2,-1810.3,-6965.1,-1809.8,-6962.8,-1810.2,-6962.7,-1812.0,-6970.0,-1817.0,-6969.0,-1815.5,-6962.1,-1827.8,-6959.5,-1825.8,-6948.5,-1824.6,-6948.8,-1824.4,-6947.6,-1808.2,-6951.0,-1808.6,-6952.5,-1807.2,-6952.8,-1800.4,-6923.2,-1804.0,-6922.4,-1805.3,-6928.1,-1819.0,-6925.3,-1815.3,-6908.1,-1786.66,-6914.21,-1786.73,-6914.56,-1812.87,-6909.01,-1815.08,-6919.42,-1759.28,-6931.26,-1757.07,-6920.85,-1783.21,-6915.3,-1783.14,-6914.96,-1759.9,-6919.9,-1759.6,-6918.5,-1754.0,-6919.8,-1756.9,-6932.4,-1769.6,-6930.2,-1771.1,-6936.9,-1789.9,-6933.1,-1789.2,-6930.1,-1788.9,-6930.1,-1788.0,-6926.0,-1796.6,-6924.2,-1803.2,-6953.2,-1768.3,-6961.2,-1769.7,-6968.2,-1765.3,-6969.2]]},{"f":[-1778.1,-6991.1,-1781.3,-6990.4,-1779.6,-6982.6,-1775.0,-6983.5,-1774.0,-6978.6,-1790.5,-6975.0,-1791.3,-6978.8,-1797.1,-6977.5,-1798.2,-6982.5,-1800.9,-6995.2,-1778.4,-6999.8,-1776.6,-6991.5],"holes":[],"H":4.9,"nF":1,"FH":3.85,"doors":[],"fence":false,"bal":true,"solid":[[-1776.6,-6991.5,-1781.3,-6990.4,-1779.6,-6982.6,-1775.0,-6983.5,-1774.0,-6978.6,-1790.5,-6975.0,-1791.3,-6978.8,-1797.1,-6977.5,-1800.9,-6995.2,-1778.4,-6999.8]]}],"wings":[{"b":0,"c":[-1786.08,-6920.13],"ang":-0.209,"hu":28.5,"hv":5.3,"corr":-1,"door":[1,0,1.8]}],"gyms":[{"c":[-1783.35,-6872.0],"ang":2.9206,"hu":16.2,"hv":9.79,"eave":7.0,"rise":1.8,"roof":"gable","stage":-1,"label":"体育館"}],"pools":[{"c":[-1750.49,-6882.25],"ang":-1.7908,"hu":12.6,"hv":7.11,"raise":0.9,"m":2.2}],"props":[["goal",-1868.8,-6962.9,1.3647963267948966],["goal",-1847.2,-6861.1,-1.7767963267948965],["chorei",-1822,-6915,2.935592653589793],["bars",-1828,-6946,1.3647963267948966,5],["sand",-1829,-6962,-0.206,6,4],["jungle",-1830,-6888,-0.206],["backstop",-1884,-6857,-0.9,12,6],["tire",-1828,-6875,1.3647963267948966,8],["climb",-1890,-6935,1.3647963267948966],["hyaku",-1826,-6900,0]],"gates":[{"p":[-1815,-6850.5],"w":6,"main":true},{"p":[-1876,-6843.6],"w":4},{"p":[-1749.15,-6930],"w":5}],"trees":[[-1899.0,-6973.4,0.95,1],[-1898.1,-6967.9,1.07,1],[-1897.3,-6962.4,1.2,1],[-1895.6,-6951.4,1.14,1],[-1894.8,-6946.0,0.95,1],[-1894.0,-6940.5,1.07,1],[-1893.1,-6935.0,1.2,1],[-1892.3,-6929.5,1.01,1],[-1868.8,-6841.8,0.95,1],[-1858.0,-6843.9,1.2,1],[-1852.6,-6845.0,1.01,1],[-1847.2,-6846.2,1.14,1],[-1841.8,-6847.4,0.95,1],[-1836.3,-6848.6,1.07,1],[-1830.9,-6849.7,1.2,1],[-1803.8,-6855.6,1.2,1],[-1798.4,-6856.8,1.01,1],[-1793.0,-6858.0,1.14,1],[-1787.5,-6859.2,0.95,1],[-1782.1,-6860.3,1.07,1],[-1776.7,-6861.5,1.2,1],[-1771.3,-6862.7,1.01,1],[-1765.8,-6863.9,1.14,1],[-1760.4,-6865.0,0.95,1],[-1748.4,-6913.6,1.2,1],[-1750.6,-6924.5,1.14,1],[-1759.8,-6967.9,1.2,1],[-1770.3,-7003.2,1.14,1],[-1802.8,-6996.1,0.95,1],[-1808.2,-6994.9,1.07,1],[-1819.0,-6992.5,1.01,1],[-1824.5,-6991.3,1.14,1],[-1846.1,-6986.6,1.01,1],[-1851.6,-6985.4,1.14,1],[-1867.8,-6981.8,1.2,1],[-1889.5,-6977.1,1.07,1],[-1894.9,-6975.9,1.2,1],[-1890.6,-6969.1,1.1,0],[-1890.6,-6956.1,1.1,0],[-1890.6,-6923.6,1.1,0],[-1884.1,-6969.1,1.1,0],[-1884.1,-6962.6,1.1,0],[-1884.1,-6956.1,1.1,0],[-1884.1,-6936.6,1.1,0],[-1884.1,-6930.1,1.1,0],[-1884.1,-6917.1,1.1,0],[-1884.1,-6904.1,1.1,0],[-1884.1,-6897.6,1.1,0],[-1877.6,-6904.1,1.1,0],[-1877.6,-6897.6,1.1,0],[-1877.6,-6891.1,1.1,0],[-1877.6,-6878.1,1.1,0],[-1877.6,-6871.6,1.1,0],[-1877.6,-6865.1,1.1,0],[-1871.1,-6871.6,1.1,0],[-1864.6,-6975.6,1.1,0],[-1864.6,-6969.1,1.1,0],[-1864.6,-6956.1,1.1,0],[-1858.1,-6969.1,1.1,0],[-1851.6,-6969.1,1.1,0],[-1851.6,-6858.6,1.1,0],[-1845.1,-6858.6,1.1,0],[-1838.6,-6982.1,1.1,0],[-1825.6,-6943.1,1.1,0],[-1819.1,-6943.1,1.1,0],[-1819.1,-6936.6,1.1,0],[-1819.1,-6930.1,1.1,0],[-1819.1,-6910.6,1.1,0],[-1812.6,-6943.1,1.1,0],[-1812.6,-6936.6,1.1,0],[-1812.6,-6858.6,1.1,0],[-1806.1,-6904.1,1.1,0],[-1806.1,-6891.1,1.1,0],[-1799.6,-6891.1,1.1,0],[-1793.1,-6910.6,1.1,0],[-1793.1,-6891.1,1.1,0],[-1786.6,-6949.6,1.1,0],[-1786.6,-6910.6,1.1,0],[-1786.6,-6904.1,1.1,0],[-1786.6,-6897.6,1.1,0],[-1786.6,-6891.1,1.1,0],[-1780.1,-6956.1,1.1,0],[-1780.1,-6949.6,1.1,0],[-1780.1,-6910.6,1.1,0],[-1773.6,-6956.1,1.1,0],[-1773.6,-6949.6,1.1,0],[-1773.6,-6904.1,1.1,0],[-1767.1,-6956.1,1.1,0],[-1767.1,-6910.6,1.1,0],[-1767.1,-6904.1,1.1,0],[-1760.6,-6962.6,1.1,0],[-1760.6,-6917.1,1.1,0],[-1760.6,-6871.6,1.1,0],[-1754.1,-6910.6,1.1,0]],"clear":[[-1792.95,-6948.14],[-1783.13,-6985.51],[-1783.35,-6872.0]]},{"place":"shonandai_hs","name":"神奈川県立湘南台高等学校","en":"Shonandai High School","kind":"hs","r":150,"site":[-2511.1,-6773.2,-2506.9,-6773.6,-2458.6,-6760.1,-2414.6,-6748.5,-2413.8,-6745.4,-2418.4,-6727.3,-2421.4,-6709.9,-2424.9,-6671.1,-2425.4,-6651.0,-2419.3,-6541.1,-2418.0,-6492.5,-2523.2,-6488.7,-2538.8,-6536.8,-2547.9,-6558.1,-2562.4,-6583.9,-2565.4,-6590.8,-2566.3,-6597.8,-2564.1,-6605.7,-2558.5,-6615.9,-2549.9,-6633.6,-2547.1,-6642.1,-2543.9,-6654.1,-2535.2,-6684.4,-2522.5,-6729.9],"c":[-2482.1,-6622.4],"blds":[{"f":[-2431.9,-6569.9,-2432.8,-6571.2,-2432.9,-6572.2,-2433.5,-6572.1,-2433.9,-6585.3,-2438.4,-6585.2,-2438.5,-6585.8,-2439.5,-6585.8,-2439.5,-6585.2,-2448.0,-6585.0,-2448.0,-6585.6,-2449.0,-6585.6,-2449.0,-6584.9,-2472.0,-6584.4,-2472.0,-6584.9,-2473.0,-6584.8,-2473.0,-6584.3,-2481.7,-6584.0,-2481.7,-6584.5,-2482.5,-6584.5,-2482.5,-6583.9,-2487.1,-6583.8,-2486.8,-6573.8,-2490.9,-6573.7,-2491.2,-6582.5,-2492.6,-6582.5,-2492.6,-6583.5,-2493.8,-6584.3,-2493.9,-6586.0,-2498.1,-6585.9,-2504.6,-6584.0,-2507.2,-6583.91,-2507.2,-6551.0,-2506.6,-6551.0,-2506.4,-6550.7,-2505.6,-6550.7,-2505.4,-6550.3,-2504.6,-6550.3,-2504.4,-6550.0,-2494.7,-6550.3,-2494.7,-6551.7,-2492.9,-6551.8,-2491.6,-6553.6,-2490.3,-6553.7,-2490.5,-6562.8,-2486.5,-6562.9,-2486.3,-6555.4,-2481.7,-6555.4,-2481.7,-6554.9,-2480.9,-6554.9,-2480.9,-6555.4,-2479.7,-6555.4,-2479.4,-6533.6,-2482.3,-6533.5,-2482.2,-6527.9,-2486.9,-6527.8,-2486.8,-6524.8,-2495.4,-6524.6,-2495.5,-6525.3,-2496.5,-6525.3,-2496.4,-6519.8,-2500.2,-6519.6,-2500.2,-6520.9,-2501.1,-6520.9,-2501.1,-6520.4,-2505.1,-6520.3,-2505.1,-6520.7,-2505.9,-6520.7,-2505.9,-6519.6,-2509.9,-6519.5,-2510.0,-6524.7,-2510.8,-6524.8,-2510.8,-6524.3,-2519.4,-6524.1,-2519.5,-6524.5,-2520.1,-6524.5,-2520.1,-6524.0,-2520.4,-6524.0,-2520.2,-6519.1,-2520.9,-6519.1,-2521.4,-6517.5,-2520.9,-6515.9,-2520.2,-6515.9,-2520.0,-6508.8,-2519.8,-6508.8,-2519.7,-6508.1,-2519.0,-6508.1,-2519.0,-6508.9,-2510.2,-6509.1,-2510.2,-6508.5,-2509.5,-6508.5,-2509.5,-6509.2,-2500.9,-6509.3,-2500.9,-6508.8,-2500.1,-6508.8,-2500.1,-6509.4,-2491.1,-6509.5,-2491.1,-6509.0,-2490.4,-6509.0,-2490.4,-6509.6,-2481.4,-6509.8,-2481.4,-6509.1,-2480.7,-6509.2,-2480.9,-6516.8,-2476.0,-6516.9,-2475.9,-6511.7,-2475.0,-6511.7,-2475.1,-6512.4,-2466.2,-6512.6,-2466.2,-6512.0,-2465.4,-6512.0,-2465.4,-6512.6,-2456.4,-6512.8,-2456.4,-6512.3,-2455.6,-6512.3,-2455.6,-6512.8,-2442.3,-6513.2,-2442.3,-6512.6,-2441.5,-6512.6,-2441.5,-6513.2,-2432.7,-6513.5,-2432.6,-6512.8,-2432.0,-6512.8,-2432.5,-6534.1,-2433.3,-6534.1,-2433.3,-6533.2,-2438.6,-6533.1,-2439.2,-6556.8,-2438.7,-6556.8,-2438.7,-6555.7,-2437.7,-6555.7,-2437.7,-6556.8,-2433.2,-6556.9,-2433.5,-6567.5,-2433.0,-6567.4,-2433.0,-6568.3],"holes":[[[-2472.0,-6564.0],[-2472.0,-6573.0],[-2449.0,-6573.0],[-2449.0,-6564.0]],[[-2442.0,-6530.0],[-2477.0,-6530.0],[-2477.0,-6555.0],[-2442.0,-6555.0]]],"H":14.1,"nF":4,"FH":3.262,"doors":[[-2500.63,-6520.9,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"sdir":1.5707963267948966,"clock":[-2462,-6585.2,-1.5707963267948966,13.6,0.3],"solid":[[-2432.9,-6572.2,-2433.5,-6572.1,-2433.9,-6585.3,-2438.4,-6585.2,-2438.5,-6585.8,-2439.5,-6585.8,-2439.5,-6585.2,-2448.0,-6585.0,-2448.0,-6585.6,-2449.0,-6585.6,-2449.0,-6584.9,-2460.5,-6584.65,-2460.5,-6573.0,-2449.0,-6573.0,-2449.0,-6564.0,-2460.5,-6564.0,-2460.5,-6555.0,-2442.0,-6555.0,-2442.0,-6530.0,-2460.5,-6530.0,-2460.5,-6512.71,-2456.4,-6512.8,-2456.4,-6512.3,-2455.6,-6512.3,-2455.6,-6512.8,-2442.3,-6513.2,-2442.3,-6512.6,-2441.5,-6512.6,-2441.5,-6513.2,-2432.7,-6513.5,-2432.6,-6512.8,-2432.0,-6512.8,-2432.5,-6534.1,-2433.3,-6534.1,-2433.3,-6533.2,-2438.6,-6533.1,-2439.2,-6556.8,-2438.7,-6556.8,-2438.7,-6555.7,-2437.7,-6555.7,-2437.7,-6556.8,-2433.2,-6556.9,-2433.5,-6567.5,-2433.0,-6567.4,-2433.0,-6568.3,-2431.9,-6569.9,-2432.8,-6571.2],[-2460.5,-6584.65,-2472.0,-6584.4,-2472.0,-6584.9,-2473.0,-6584.8,-2473.0,-6584.3,-2481.7,-6584.0,-2481.7,-6584.5,-2482.5,-6584.5,-2482.5,-6583.9,-2487.1,-6583.8,-2486.8,-6573.8,-2490.9,-6573.7,-2491.2,-6582.5,-2492.6,-6582.5,-2492.6,-6583.5,-2493.8,-6584.3,-2493.9,-6586.0,-2498.1,-6585.9,-2504.6,-6584.0,-2507.2,-6583.91,-2507.2,-6551.0,-2506.6,-6551.0,-2506.4,-6550.7,-2505.6,-6550.7,-2505.4,-6550.3,-2504.6,-6550.3,-2504.4,-6550.0,-2494.7,-6550.3,-2494.7,-6551.7,-2492.9,-6551.8,-2491.6,-6553.6,-2490.3,-6553.7,-2490.5,-6562.8,-2486.5,-6562.9,-2486.3,-6555.4,-2481.7,-6555.4,-2481.7,-6554.9,-2480.9,-6554.9,-2480.9,-6555.4,-2479.7,-6555.4,-2479.4,-6533.6,-2482.3,-6533.5,-2482.2,-6527.9,-2486.9,-6527.8,-2486.8,-6524.8,-2495.4,-6524.6,-2495.5,-6525.3,-2496.5,-6525.3,-2496.4,-6519.8,-2498.8,-6519.67,-2498.79,-6519.31,-2483.07,-6519.65,-2482.86,-6510.02,-2517.89,-6509.25,-2518.11,-6518.88,-2502.39,-6519.23,-2502.41,-6520.37,-2505.1,-6520.3,-2505.1,-6520.7,-2505.9,-6520.7,-2505.9,-6519.6,-2509.9,-6519.5,-2510.0,-6524.7,-2510.8,-6524.8,-2510.8,-6524.3,-2519.4,-6524.1,-2519.5,-6524.5,-2520.1,-6524.5,-2520.1,-6524.0,-2520.4,-6524.0,-2520.2,-6519.1,-2520.9,-6519.1,-2521.4,-6517.5,-2520.9,-6515.9,-2520.2,-6515.9,-2520.0,-6508.8,-2519.8,-6508.8,-2519.7,-6508.1,-2519.0,-6508.1,-2519.0,-6508.9,-2510.2,-6509.1,-2510.2,-6508.5,-2509.5,-6508.5,-2509.5,-6509.2,-2500.9,-6509.3,-2500.9,-6508.8,-2500.1,-6508.8,-2500.1,-6509.4,-2491.1,-6509.5,-2491.1,-6509.0,-2490.4,-6509.0,-2490.4,-6509.6,-2481.4,-6509.8,-2481.4,-6509.1,-2480.7,-6509.2,-2480.9,-6516.8,-2476.0,-6516.9,-2475.9,-6511.7,-2475.0,-6511.7,-2475.1,-6512.4,-2466.2,-6512.6,-2466.2,-6512.0,-2465.4,-6512.0,-2465.4,-6512.6,-2460.5,-6512.71,-2460.5,-6530.0,-2477.0,-6530.0,-2477.0,-6555.0,-2460.5,-6555.0,-2460.5,-6564.0,-2472.0,-6564.0,-2472.0,-6573.0,-2460.5,-6573.0]]},{"f":[-2541.5,-6581.8,-2541.5,-6581.1,-2542.7,-6581.0,-2542.0,-6552.5,-2540.9,-6552.5,-2540.9,-6551.8,-2540.8,-6551.66,-2540.8,-6582.58],"holes":[],"H":14.1,"nF":4,"FH":3.262,"doors":[],"fence":true,"bal":true,"sdir":1.5707963267948966,"solid":[[-2541.5,-6581.8,-2541.5,-6581.1,-2542.7,-6581.0,-2542.0,-6552.5,-2540.9,-6552.5,-2540.9,-6551.8,-2540.8,-6551.66,-2540.8,-6582.58]]}],"wings":[{"b":0,"c":[-2500.48,-6514.45],"ang":-0.022,"hu":17.5,"hv":4.8,"corr":-1,"door":[0,0,1.8]}],"gyms":[{"c":[-2524,-6567.5],"ang":1.5708,"hu":16.8,"hv":16.5,"eave":10.5,"rise":3.0,"roof":"gable","stage":-1,"label":"体育館","rcol":"#9a8f84"}],"pools":[],"props":[["goal",-2478,-6712,1.5707963267948966],["goal",-2478,-6612,-1.5707963267948966],["backstop",-2522,-6714,0.7853981633974483,16,9],["tnet",-2503,-6747,1.5707963267948966,5.5],["tnet",-2489,-6747,1.5707963267948966,5.5],["tnet",-2473,-6747,1.5707963267948966,5.5],["tnet",-2459,-6747,1.5707963267948966,5.5],["net",-2512,-6770,-2448,-6770,4],["net",-2448,-6770,-2448,-6725,4],["net",-2448,-6725,-2512,-6725,4],["net",-2512,-6725,-2512,-6770,4],["net",-2535,-6684,-2549,-6633,8],["hoop",-2440,-6640,3.141592653589793],["hoop",-2440,-6660,3.141592653589793]],"gates":[{"p":[-2462,-6491.0],"w":7,"main":true},{"p":[-2553,-6621],"w":4},{"p":[-2420,-6600],"w":4}],"trees":[[-2509.0,-6770.8,0.95,1],[-2514.7,-6749.4,1.14,1],[-2516.1,-6744.1,0.95,1],[-2520.3,-6728.0,1.01,1],[-2521.8,-6722.7,1.14,1],[-2523.3,-6717.4,0.95,1],[-2524.8,-6712.1,1.07,1],[-2526.3,-6706.8,1.2,1],[-2530.7,-6690.8,0.95,1],[-2532.2,-6685.5,1.07,1],[-2533.7,-6680.1,1.2,1],[-2535.2,-6674.8,1.01,1],[-2536.8,-6669.5,1.14,1],[-2538.3,-6664.2,0.95,1],[-2539.8,-6658.9,1.07,1],[-2541.3,-6653.6,1.2,1],[-2544.2,-6642.9,1.14,1],[-2545.8,-6637.6,0.95,1],[-2547.6,-6632.4,1.07,1],[-2550.0,-6627.4,1.2,1],[-2552.4,-6622.5,1.01,1],[-2554.8,-6617.5,1.14,1],[-2557.4,-6612.6,0.95,1],[-2560.0,-6607.7,1.07,1],[-2562.2,-6602.7,1.2,1],[-2563.6,-6597.4,1.01,1],[-2562.9,-6591.9,1.14,1],[-2560.8,-6586.8,0.95,1],[-2558.3,-6581.9,1.07,1],[-2550.2,-6567.5,1.14,1],[-2547.5,-6562.6,0.95,1],[-2532.9,-6526.9,1.2,1],[-2529.4,-6516.4,1.14,1],[-2527.7,-6511.1,0.95,1],[-2526.0,-6505.9,1.07,1],[-2520.0,-6491.4,1.14,1],[-2514.5,-6491.6,0.95,1],[-2509.0,-6491.8,1.07,1],[-2497.9,-6492.2,1.01,1],[-2492.4,-6492.4,1.14,1],[-2475.8,-6493.0,1.2,1],[-2470.3,-6493.2,1.01,1],[-2453.7,-6493.8,1.07,1],[-2437.2,-6494.4,1.14,1],[-2420.7,-6495.1,1.2,1],[-2421.1,-6511.6,0.95,1],[-2421.3,-6517.2,1.07,1],[-2421.4,-6522.7,1.2,1],[-2425.8,-6611.0,1.01,1],[-2426.1,-6616.5,1.14,1],[-2426.4,-6622.0,0.95,1],[-2426.7,-6627.5,1.07,1],[-2427.0,-6633.1,1.2,1],[-2427.3,-6638.6,1.01,1],[-2427.6,-6644.1,1.14,1],[-2427.9,-6649.6,0.95,1],[-2427.9,-6655.1,1.07,1],[-2427.8,-6660.6,1.2,1],[-2427.6,-6666.2,1.01,1],[-2427.5,-6671.7,1.14,1],[-2427.0,-6677.2,0.95,1],[-2426.5,-6682.7,1.07,1],[-2426.0,-6688.2,1.2,1],[-2423.0,-6715.7,1.2,1],[-2422.1,-6721.1,1.01,1],[-2421.2,-6726.6,1.14,1],[-2419.9,-6731.9,0.95,1],[-2418.5,-6737.3,1.07,1],[-2417.2,-6742.6,1.2,1],[-2418.4,-6746.8,1.01,1],[-2423.7,-6748.2,1.14,1],[-2429.0,-6749.6,0.95,1],[-2434.4,-6751.0,1.07,1],[-2439.7,-6752.4,1.2,1],[-2445.1,-6753.8,1.01,1],[-2450.4,-6755.3,1.14,1],[-2455.8,-6756.7,0.95,1],[-2461.1,-6758.1,1.07,1],[-2466.4,-6759.6,1.2,1],[-2471.7,-6761.1,1.01,1],[-2477.1,-6762.6,1.14,1],[-2482.4,-6764.0,0.95,1],[-2487.7,-6765.5,1.07,1],[-2493.0,-6767.0,1.2,1],[-2498.3,-6768.5,1.01,1],[-2557.0,-6597.0,1.1,0],[-2550.5,-6590.5,1.1,0],[-2537.5,-6590.5,1.1,0],[-2524.5,-6499.5,1.1,0],[-2518.0,-6545.0,1.1,0],[-2518.0,-6532.0,1.1,0],[-2511.5,-6538.5,1.1,0],[-2505.0,-6545.0,1.1,0],[-2485.5,-6551.5,1.1,0],[-2479.0,-6512.5,1.1,0],[-2472.5,-6499.5,1.1,0],[-2459.5,-6493.0,1.1,0],[-2453.0,-6499.5,1.1,0],[-2446.5,-6499.5,1.1,0],[-2427.0,-6512.5,1.1,0],[-2420.5,-6506.0,1.1,0]],"clear":[[-2487.72,-6543.21]]},{"place":"shonan_hs","name":"神奈川県立湘南高等学校","en":"Shonan High School","kind":"hs","r":170,"site":[-1458.1,-610.6,-1430.9,-582.6,-1421.9,-590.4,-1376.9,-563.8,-1354.0,-546.8,-1309.2,-515.8,-1274.7,-490.2,-1251.7,-476.8,-1197.8,-442.0,-1120.6,-549.0,-1120.7,-552.3,-1175.3,-615.8,-1351.4,-735.9,-1364.4,-719.2,-1378.3,-701.3,-1401.2,-672.0,-1453.3,-616.2],"c":[-1281.6,-589.5],"blds":[{"f":[-1319.7,-560.7,-1315.1,-566.2,-1312.8,-568.9,-1311.5,-570.5,-1317.0,-574.9,-1314.1,-578.7,-1319.6,-582.8,-1327.8,-589.0,-1330.7,-584.7,-1333.9,-587.1,-1331.5,-590.4,-1335.4,-592.9,-1338.0,-588.9,-1341.3,-591.0,-1322.5,-617.8,-1325.2,-619.6,-1323.8,-621.3,-1327.7,-624.1,-1315.3,-642.1,-1313.7,-637.0,-1308.1,-644.7,-1314.2,-645.2,-1312.7,-647.5,-1316.1,-650.1,-1315.4,-650.8,-1312.0,-651.1,-1310.2,-653.0,-1310.4,-656.8,-1312.7,-658.6,-1316.5,-658.3,-1314.0,-661.9,-1326.7,-671.0,-1360.2,-695.2,-1368.8,-683.6,-1369.6,-684.1,-1378.5,-672.0,-1376.8,-670.8,-1377.7,-669.5,-1378.7,-670.0,-1385.7,-660.1,-1386.7,-660.7,-1395.3,-648.8,-1394.4,-648.1,-1399.7,-640.7,-1400.6,-641.3,-1409.3,-629.5,-1408.4,-628.7,-1410.8,-625.5,-1412.9,-626.9,-1425.0,-610.7,-1416.4,-604.7,-1412.2,-610.0,-1410.6,-608.8,-1414.8,-603.0,-1408.8,-598.8,-1409.3,-597.9,-1370.2,-569.4,-1369.7,-570.1,-1362.6,-564.7,-1362.4,-565.1,-1361.5,-564.5,-1357.8,-569.6,-1358.0,-569.7,-1356.0,-572.4,-1355.0,-571.9,-1347.0,-582.9,-1340.9,-579.1,-1357.2,-557.7,-1337.4,-543.9,-1323.5,-563.5],"holes":[[[-1331.61,-656.9],[-1348.04,-635.47],[-1372.25,-654.02],[-1355.82,-675.45]],[[-1381.58,-641.02],[-1349.03,-616.08],[-1369.71,-589.09],[-1402.26,-614.03]]],"H":16.5,"nF":4,"FH":3.862,"doors":[[-1389.61,-656.67,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"sdir":0.62,"clock":[-1332.5,-603.6,0.613,16.0,0.3],"solid":[[-1319.7,-560.7,-1311.5,-570.5,-1317.0,-574.9,-1314.1,-578.7,-1327.8,-589.0,-1330.7,-584.7,-1333.9,-587.1,-1331.5,-590.4,-1335.4,-592.9,-1338.0,-588.9,-1341.3,-591.0,-1322.5,-617.8,-1325.2,-619.6,-1323.8,-621.3,-1327.7,-624.1,-1315.3,-642.1,-1313.7,-637.0,-1308.1,-644.7,-1314.2,-645.2,-1312.7,-647.5,-1316.1,-650.1,-1315.4,-650.8,-1312.0,-651.1,-1310.2,-653.0,-1310.4,-656.8,-1312.7,-658.6,-1316.5,-658.3,-1314.0,-661.9,-1351.93,-689.23,-1351.93,-672.47,-1331.61,-656.9,-1348.04,-635.47,-1351.93,-638.45,-1351.93,-618.3,-1349.03,-616.08,-1351.93,-612.3,-1351.93,-576.12,-1347.0,-582.9,-1340.9,-579.1,-1351.93,-564.62,-1351.93,-554.03,-1337.4,-543.9,-1323.5,-563.5],[-1351.93,-689.23,-1360.2,-695.2,-1368.8,-683.6,-1369.6,-684.1,-1378.5,-672.0,-1376.8,-670.8,-1377.7,-669.5,-1378.7,-670.0,-1385.7,-660.1,-1386.7,-660.7,-1388.56,-658.13,-1386.84,-656.81,-1369.68,-679.21,-1359.8,-671.65,-1396.32,-623.99,-1406.2,-631.55,-1389.03,-653.95,-1390.67,-655.21,-1395.3,-648.8,-1394.4,-648.1,-1399.7,-640.7,-1400.6,-641.3,-1409.3,-629.5,-1408.4,-628.7,-1410.8,-625.5,-1412.9,-626.9,-1425.0,-610.7,-1416.4,-604.7,-1412.2,-610.0,-1410.6,-608.8,-1414.8,-603.0,-1408.8,-598.8,-1409.3,-597.9,-1370.2,-569.4,-1369.7,-570.1,-1362.6,-564.7,-1362.4,-565.1,-1361.5,-564.5,-1357.8,-569.6,-1358.0,-569.7,-1356.0,-572.4,-1355.0,-571.9,-1351.93,-576.12,-1351.93,-612.3,-1369.71,-589.09,-1402.26,-614.03,-1381.58,-641.02,-1351.93,-618.3,-1351.93,-638.45,-1372.25,-654.02,-1355.82,-675.45,-1351.93,-672.47],[-1351.93,-564.62,-1357.2,-557.7,-1351.93,-554.03]]},{"f":[-1371.6,-585.0,-1374.6,-587.2,-1373.5,-588.8,-1377.7,-592.0,-1378.9,-590.1,-1383.8,-593.9,-1382.5,-595.5,-1382.0,-595.1,-1378.6,-599.3,-1383.4,-603.1,-1379.9,-607.4,-1379.5,-607.0,-1377.2,-609.9,-1377.7,-610.3,-1375.3,-613.4,-1374.9,-613.1,-1373.0,-615.5,-1373.9,-616.2,-1370.1,-621.0,-1366.2,-617.8,-1366.5,-617.3,-1363.6,-614.9,-1363.0,-615.5,-1359.8,-612.9,-1360.1,-612.6,-1357.7,-610.7,-1357.1,-611.5,-1352.4,-607.7,-1355.9,-603.4,-1356.3,-603.8,-1356.5,-603.6,-1353.3,-601.0,-1362.6,-589.6,-1365.3,-591.8,-1369.4,-586.7,-1369.9,-587.1],"holes":[],"H":7.8,"nF":2,"FH":3.375,"doors":[],"fence":false,"bal":false,"solid":[[-1371.6,-585.0,-1374.6,-587.2,-1373.5,-588.8,-1377.7,-592.0,-1378.9,-590.1,-1383.8,-593.9,-1382.5,-595.5,-1382.0,-595.1,-1378.6,-599.3,-1383.4,-603.1,-1379.9,-607.4,-1379.5,-607.0,-1377.2,-609.9,-1377.7,-610.3,-1375.3,-613.4,-1374.9,-613.1,-1373.0,-615.5,-1373.9,-616.2,-1370.1,-621.0,-1366.2,-617.8,-1366.5,-617.3,-1363.6,-614.9,-1363.0,-615.5,-1359.8,-612.9,-1360.1,-612.6,-1357.7,-610.7,-1357.1,-611.5,-1352.4,-607.7,-1355.9,-603.4,-1356.3,-603.8,-1356.5,-603.6,-1353.3,-601.0,-1362.6,-589.6,-1365.3,-591.8,-1369.4,-586.7,-1369.9,-587.1]]},{"f":[-1321.5,-678.2,-1329.5,-684.1,-1335.6,-688.9,-1333.5,-691.6,-1334.4,-692.2,-1327.4,-701.5,-1326.6,-700.9,-1323.3,-705.8,-1318.6,-702.5,-1319.1,-702.0,-1316.6,-700.1,-1317.7,-698.7,-1298.8,-684.2,-1285.0,-673.7,-1283.2,-676.3,-1276.3,-671.0,-1277.4,-669.4,-1278.4,-667.7,-1278.8,-665.3,-1285.8,-655.7,-1291.1,-659.6,-1298.8,-664.9,-1301.2,-662.2],"holes":[],"H":8.9,"nF":2,"FH":3.925,"doors":[],"fence":true,"bal":true,"solid":[[-1321.5,-678.2,-1329.5,-684.1,-1335.6,-688.9,-1333.5,-691.6,-1334.4,-692.2,-1327.4,-701.5,-1326.6,-700.9,-1323.3,-705.8,-1318.6,-702.5,-1319.1,-702.0,-1316.6,-700.1,-1317.7,-698.7,-1285.0,-673.7,-1283.2,-676.3,-1276.3,-671.0,-1277.4,-669.4,-1278.4,-667.7,-1278.8,-665.3,-1285.8,-655.7,-1291.1,-659.6,-1298.8,-664.9,-1301.2,-662.2]]}],"wings":[{"b":0,"c":[-1383.0,-651.6],"ang":-0.917,"hu":30.0,"hv":6.2,"corr":-1,"door":[0,0,1.8]}],"gyms":[{"c":[-1301.35,-536.95],"ang":0.6398,"hu":26.83,"hv":15.29,"eave":10.0,"rise":2.4,"roof":"gable","stage":-1,"label":"第一体育館"},{"c":[-1255.7,-504.2],"ang":-2.5011,"hu":23.33,"hv":15.39,"eave":9.5,"rise":2.4,"roof":"gable","stage":1,"label":"第二体育館"}],"pools":[{"c":[-1343.8,-705.9],"ang":0.6267,"hu":12.57,"hv":6.51,"raise":1.0,"m":2.2}],"props":[["goal",-1181.8,-515.7,3.7695926535897932],["goal",-1298.2,-600.3,0.628],["backstop",-1150,-555,3.21,18,10],["net",-1122,-551,-1173,-613,10],["tnet",-1221.9,-484.6,-0.963,5.5],["tnet",-1202.2,-470.9,-0.963,5.5],["bars",-1290,-628,0.628,3],["hoop",-1270,-620,0.628]],"gates":[{"p":[-1390,-686.6],"w":7,"main":true},{"p":[-1331,-531],"w":5},{"p":[-1150,-584],"w":5}],"trees":[[-1446.9,-602.8,1.2,1],[-1439.3,-594.9,1.14,1],[-1435.4,-591.0,0.95,1],[-1431.6,-587.0,1.07,1],[-1423.3,-592.6,1.01,1],[-1418.3,-591.3,1.14,1],[-1413.6,-588.5,0.95,1],[-1408.9,-585.7,1.07,1],[-1404.1,-582.9,1.2,1],[-1399.4,-580.1,1.01,1],[-1394.7,-577.3,1.14,1],[-1389.9,-574.5,0.95,1],[-1385.2,-571.7,1.07,1],[-1380.5,-568.9,1.2,1],[-1375.7,-566.1,1.01,1],[-1366.9,-559.6,0.95,1],[-1362.5,-556.3,1.07,1],[-1353.6,-549.8,1.01,1],[-1349.1,-546.6,1.14,1],[-1344.6,-543.5,0.95,1],[-1340.1,-540.3,1.07,1],[-1335.6,-537.2,1.2,1],[-1312.9,-521.6,1.2,1],[-1304.0,-515.2,1.14,1],[-1286.3,-502.1,1.01,1],[-1281.9,-498.8,1.14,1],[-1254.0,-481.2,0.95,1],[-1249.3,-478.4,1.07,1],[-1244.7,-475.4,1.2,1],[-1203.1,-448.5,1.07,1],[-1182.4,-467.8,1.2,1],[-1179.2,-472.3,1.01,1],[-1172.7,-481.2,0.95,1],[-1169.5,-485.6,1.07,1],[-1166.3,-490.1,1.2,1],[-1163.1,-494.6,1.01,1],[-1159.9,-499.0,1.14,1],[-1156.6,-503.5,0.95,1],[-1147.0,-516.9,1.01,1],[-1143.8,-521.3,1.14,1],[-1140.6,-525.8,0.95,1],[-1124.5,-548.1,0.95,1],[-1124.5,-552.7,1.07,1],[-1128.1,-556.9,1.2,1],[-1131.7,-561.1,1.01,1],[-1135.3,-565.2,1.14,1],[-1138.8,-569.4,0.95,1],[-1142.4,-573.6,1.07,1],[-1163.9,-598.6,1.2,1],[-1167.5,-602.8,1.01,1],[-1171.1,-606.9,1.14,1],[-1174.7,-611.1,0.95,1],[-1178.6,-614.9,1.07,1],[-1183.2,-618.0,1.2,1],[-1187.7,-621.1,1.01,1],[-1192.2,-624.2,1.14,1],[-1196.8,-627.3,0.95,1],[-1201.3,-630.4,1.07,1],[-1228.6,-649.0,1.2,1],[-1233.1,-652.1,1.01,1],[-1237.7,-655.2,1.14,1],[-1242.2,-658.3,0.95,1],[-1246.8,-661.4,1.07,1],[-1251.3,-664.5,1.2,1],[-1274.0,-680.0,1.2,1],[-1278.6,-683.1,1.01,1],[-1283.1,-686.2,1.14,1],[-1287.7,-689.3,0.95,1],[-1292.2,-692.4,1.07,1],[-1351.2,-732.0,1.14,1],[-1354.6,-727.6,0.95,1],[-1357.9,-723.3,1.07,1],[-1361.3,-718.9,1.2,1],[-1364.7,-714.6,1.01,1],[-1368.1,-710.2,1.14,1],[-1371.4,-705.9,0.95,1],[-1374.8,-701.6,1.07,1],[-1381.6,-692.9,1.01,1],[-1385.0,-688.6,1.14,1],[-1388.3,-684.2,0.95,1],[-1398.5,-671.2,1.01,1],[-1402.2,-667.1,1.14,1],[-1417.2,-651.1,1.01,1],[-1421.0,-647.0,1.14,1],[-1424.7,-643.0,0.95,1],[-1432.2,-635.0,1.2,1],[-1436.0,-631.0,1.01,1],[-1439.7,-626.9,1.14,1],[-1443.5,-622.9,0.95,1],[-1440.1,-606.4,1.1,0],[-1433.6,-625.9,1.1,0],[-1433.6,-619.4,1.1,0],[-1433.6,-606.4,1.1,0],[-1433.6,-599.9,1.1,0],[-1427.1,-625.9,1.1,0],[-1427.1,-612.9,1.1,0],[-1420.6,-638.9,1.1,0],[-1420.6,-632.4,1.1,0],[-1414.1,-645.4,1.1,0],[-1394.6,-677.9,1.1,0],[-1233.6,-481.0,1.1,0],[-1227.1,-500.5,1.1,0],[-1227.1,-487.5,1.1,0],[-1207.6,-500.5,1.1,0],[-1201.1,-624.0,1.1,0],[-1201.1,-494.0,1.1,0],[-1201.1,-455.0,1.1,0],[-1194.6,-487.5,1.1,0],[-1188.1,-487.5,1.1,0],[-1181.6,-481.0,1.1,0],[-1175.1,-598.0,1.1,0],[-1168.6,-500.5,1.1,0],[-1162.1,-585.0,1.1,0],[-1162.1,-578.5,1.1,0],[-1162.1,-572.0,1.1,0],[-1155.6,-585.0,1.1,0],[-1155.6,-578.5,1.1,0],[-1149.1,-533.0,1.1,0],[-1142.6,-565.5,1.1,0],[-1136.1,-552.5,1.1,0],[-1136.1,-546.0,1.1,0]],"clear":[[-1273.98,-537.25],[-1352.3,-614.94],[-1281.15,-525.06],[-1306.9,-682.46],[-1369.55,-603.66]]},{"place":"akibadai_es","name":"藤沢市立秋葉台小学校","en":"Akibadai Elementary School","kind":"es","r":110,"site":[-4088.0,-5499.5,-4102.2,-5541.1,-4107.0,-5560.7,-4112.8,-5582.2,-4116.1,-5584.6,-4141.1,-5597.5,-4168.6,-5609.7,-4189.8,-5619.8,-4196.1,-5622.7,-4223.6,-5628.9,-4227.8,-5607.3,-4231.3,-5590.9,-4232.8,-5584.5,-4233.5,-5557.1,-4231.9,-5500.3,-4230.0,-5494.3,-4227.2,-5489.7,-4224.9,-5487.9,-4184.5,-5493.3,-4177.1,-5494.4,-4170.2,-5492.3,-4152.6,-5493.6,-4145.2,-5495.0,-4089.8,-5497.0],"c":[-4171.8,-5549.8],"blds":[{"f":[-4170.6,-5559.3,-4196.7,-5558.5,-4197.0,-5566.0,-4198.2,-5566.0,-4197.8,-5552.0,-4205.2,-5551.7,-4205.9,-5573.1,-4200.4,-5573.2,-4196.9,-5573.3,-4194.0,-5573.4,-4193.4,-5573.5,-4188.4,-5573.7,-4188.2,-5568.7,-4179.6,-5569.0,-4179.6,-5569.9,-4178.5,-5570.0,-4178.5,-5569.6,-4177.5,-5569.6,-4177.5,-5569.1,-4166.4,-5569.3,-4166.5,-5571.0,-4163.1,-5571.0,-4163.1,-5569.3,-4162.5,-5569.3,-4162.5,-5573.9,-4163.0,-5573.9,-4163.0,-5575.4,-4153.8,-5575.4,-4153.8,-5570.2,-4127.9,-5570.3,-4128.0,-5574.7,-4118.8,-5574.7,-4118.8,-5570.3,-4118.1,-5570.3,-4118.1,-5560.8,-4127.3,-5560.8,-4127.3,-5559.5,-4140.4,-5559.5,-4140.4,-5559.9,-4153.4,-5559.8,-4153.4,-5558.3,-4161.8,-5558.3,-4161.9,-5559.5,-4166.4,-5559.5,-4166.4,-5558.0,-4170.6,-5558.0],"holes":[],"H":11.8,"nF":3,"FH":3.583,"doors":[[-4156.5,-5558.3,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"clock":[-4157,-5558.2,1.5707963267948966,11.2,0.3],"solid":[[-4166.4,-5558.0,-4166.4,-5559.5,-4161.9,-5559.5,-4161.8,-5558.3,-4158.3,-5558.3,-4158.3,-5560.18,-4179.45,-5560.18,-4179.45,-5568.92,-4133.55,-5568.92,-4133.55,-5560.18,-4154.7,-5560.18,-4154.7,-5558.3,-4153.4,-5558.3,-4153.4,-5559.8,-4140.4,-5559.9,-4140.4,-5559.5,-4127.3,-5559.5,-4127.3,-5560.8,-4118.1,-5560.8,-4118.1,-5570.3,-4118.8,-5570.3,-4118.8,-5574.7,-4128.0,-5574.7,-4127.9,-5570.3,-4153.8,-5570.2,-4153.8,-5575.4,-4163.0,-5575.4,-4163.0,-5573.9,-4162.5,-5573.9,-4162.5,-5569.3,-4163.1,-5569.3,-4163.1,-5571.0,-4166.5,-5571.0,-4166.4,-5569.3,-4177.5,-5569.1,-4177.5,-5569.6,-4178.5,-5569.6,-4178.5,-5570.0,-4179.6,-5569.9,-4179.6,-5569.0,-4188.2,-5568.7,-4188.4,-5573.7,-4196.9,-5573.3,-4205.9,-5573.1,-4205.2,-5551.7,-4197.8,-5552.0,-4198.2,-5566.0,-4197.0,-5566.0,-4196.7,-5558.5,-4170.6,-5559.3,-4170.6,-5558.0]]},{"f":[-4200.4,-5573.2,-4205.7,-5573.1,-4206.2,-5585.2,-4197.8,-5585.5,-4198.0,-5589.5,-4225.1,-5588.8,-4225.4,-5599.9,-4215.3,-5600.1,-4215.3,-5601.3,-4212.0,-5612.7,-4223.7,-5616.2,-4221.2,-5625.0,-4188.1,-5615.2,-4190.6,-5606.4,-4194.1,-5607.4,-4193.9,-5600.8,-4191.3,-5600.9,-4189.9,-5600.9,-4185.3,-5601.0,-4185.4,-5605.7,-4171.5,-5606.0,-4171.4,-5604.8,-4171.2,-5598.6,-4169.8,-5598.6,-4169.5,-5588.1,-4171.7,-5588.0,-4188.2,-5587.6,-4188.5,-5594.0,-4189.2,-5594.8,-4188.6,-5580.0,-4193.6,-5579.8,-4193.4,-5573.5,-4194.0,-5573.4,-4196.9,-5573.3,-4197.2,-5579.3,-4200.6,-5579.1],"holes":[],"H":7.5,"nF":2,"FH":3.225,"doors":[],"fence":true,"bal":true,"solid":[[-4200.4,-5573.2,-4205.7,-5573.1,-4206.2,-5585.2,-4197.8,-5585.5,-4198.0,-5589.5,-4225.1,-5588.8,-4225.4,-5599.9,-4215.3,-5600.1,-4215.3,-5601.3,-4212.0,-5612.7,-4223.7,-5616.2,-4221.2,-5625.0,-4188.1,-5615.2,-4190.6,-5606.4,-4194.1,-5607.4,-4193.9,-5600.8,-4185.3,-5601.0,-4185.4,-5605.7,-4171.5,-5606.0,-4171.4,-5604.8,-4171.2,-5598.6,-4169.8,-5598.6,-4169.5,-5588.1,-4188.2,-5587.6,-4188.5,-5594.0,-4189.2,-5594.8,-4188.6,-5580.0,-4193.6,-5579.8,-4193.4,-5573.5,-4194.0,-5573.4,-4196.9,-5573.3,-4197.2,-5579.3,-4200.6,-5579.1]]},{"f":[-4165.4,-5595.5,-4159.9,-5595.6,-4159.9,-5594.7,-4141.3,-5595.1,-4140.9,-5580.1,-4142.4,-5580.0,-4167.3,-5579.3,-4167.7,-5595.4,-4166.8,-5595.5],"holes":[],"H":4.8,"nF":1,"FH":3.75,"doors":[],"fence":false,"bal":false,"solid":[[-4166.8,-5595.5,-4159.9,-5595.6,-4159.9,-5594.7,-4141.3,-5595.1,-4140.9,-5580.1,-4142.4,-5580.0,-4167.3,-5579.3,-4167.7,-5595.4]]}],"wings":[{"b":0,"c":[-4156.5,-5564.55],"ang":0.0,"hu":22.93,"hv":4.35,"corr":-1,"door":[1,0,1.8]}],"gyms":[{"c":[-4216.58,-5562.69],"ang":-1.5923,"hu":16.78,"hv":10.23,"eave":6.0,"rise":2.0,"roof":"gable","stage":-1,"label":"体育館","rcol":"#8a6f5a"}],"pools":[{"c":[-4216.15,-5516.9],"ang":1.5547,"hu":12.4,"hv":6.25,"raise":0.9,"m":2.2}],"props":[["goal",-4195,-5525,0],["goal",-4108,-5525,3.141592653589793],["chorei",-4150,-5553,1.5707963267948966],["bars",-4200,-5552,0,5],["sand",-4210,-5540,1.5707963267948966,6,4],["jungle",-4112,-5552,0],["backstop",-4103,-5502,-2.356,12,6],["tire",-4130,-5554,0,8],["climb",-4225,-5520,1.5707963267948966],["hyaku",-4222,-5545,0]],"gates":[{"p":[-4165,-5492.6],"w":6,"main":true},{"p":[-4233.2,-5585],"w":4},{"p":[-4103.5,-5545],"w":5}],"trees":[[-4096.3,-5515.7,1.01,1],[-4098.1,-5521.0,1.14,1],[-4099.9,-5526.2,0.95,1],[-4101.7,-5531.5,1.07,1],[-4103.5,-5536.8,1.2,1],[-4105.1,-5542.1,1.01,1],[-4106.4,-5547.5,1.14,1],[-4107.8,-5552.9,0.95,1],[-4109.1,-5558.3,1.07,1],[-4110.5,-5563.6,1.2,1],[-4111.9,-5569.0,1.01,1],[-4164.0,-5604.8,0.95,1],[-4224.7,-5609.8,1.14,1],[-4229.3,-5588.1,1.01,1],[-4230.2,-5582.6,1.14,1],[-4230.4,-5577.1,0.95,1],[-4230.5,-5571.5,1.07,1],[-4230.5,-5543.7,1.07,1],[-4230.4,-5538.2,1.2,1],[-4229.4,-5504.9,1.01,1],[-4228.9,-5499.4,1.14,1],[-4226.9,-5494.2,0.95,1],[-4223.2,-5490.8,1.07,1],[-4179.1,-5496.7,1.14,1],[-4173.7,-5496.1,0.95,1],[-4168.3,-5495.0,1.07,1],[-4162.8,-5495.5,1.2,1],[-4151.7,-5496.4,1.14,1],[-4146.2,-5497.4,0.95,1],[-4140.7,-5497.8,1.07,1],[-4112.9,-5498.8,1.07,1],[-4107.4,-5499.0,1.2,1],[-4101.8,-5499.2,1.01,1],[-4227.7,-5530.9,1.1,0],[-4227.7,-5524.4,1.1,0],[-4221.2,-5543.9,1.1,0],[-4214.7,-5543.9,1.1,0],[-4208.2,-5543.9,1.1,0],[-4201.7,-5524.4,1.1,0],[-4201.7,-5511.4,1.1,0],[-4195.2,-5511.4,1.1,0],[-4195.2,-5504.9,1.1,0],[-4110.7,-5511.4,1.1,0]],"clear":[[-4214.94,-5566.62],[-4193.79,-5594.26],[-4166.88,-5566.81],[-4156.83,-5588.22]]},{"place":"akibadai_jhs","name":"藤沢市立秋葉台中学校","en":"Akibadai Junior High School","kind":"jhs","r":130,"site":[-3972.5,-5261.9,-3879.7,-5295.1,-3885.0,-5309.6,-3888.0,-5308.1,-3894.6,-5328.3,-3890.8,-5329.5,-3903.8,-5366.0,-3906.1,-5367.1,-3908.5,-5369.4,-3910.2,-5372.4,-3910.8,-5375.1,-3911.5,-5378.7,-3910.5,-5381.7,-3910.2,-5384.1,-3937.6,-5461.4,-4026.8,-5430.6,-3976.4,-5262.8],"c":[-3954.9,-5361.0],"blds":[{"f":[-3943.8,-5300.5,-3942.9,-5300.9,-3942.6,-5301.0,-3942.8,-5301.7,-3939.1,-5303.1,-3938.6,-5301.6,-3938.1,-5301.8,-3938.7,-5303.6,-3938.6,-5303.7,-3938.0,-5303.9,-3935.1,-5305.0,-3934.7,-5305.1,-3934.5,-5304.8,-3931.9,-5305.7,-3931.8,-5305.8,-3927.2,-5307.5,-3929.0,-5312.8,-3928.9,-5312.9,-3925.7,-5314.0,-3924.1,-5314.6,-3921.9,-5308.4,-3909.8,-5312.7,-3905.9,-5301.8,-3922.3,-5296.0,-3921.5,-5293.7,-3933.8,-5289.3,-3934.8,-5292.0,-3939.0,-5290.5,-3938.9,-5290.1,-3942.2,-5288.9,-3942.4,-5289.4,-3946.6,-5287.9,-3946.5,-5287.3,-3959.0,-5282.7,-3959.1,-5283.0,-3963.9,-5281.2,-3967.7,-5292.0,-3963.1,-5293.6,-3965.2,-5299.8,-3956.7,-5302.9,-3956.9,-5303.5,-3947.9,-5306.7,-3947.5,-5305.6,-3945.7,-5306.2],"holes":[],"H":15.6,"nF":4,"FH":3.637,"doors":[[-3955.79,-5303.9,1.8,2.7,"昇降口"]],"fence":true,"bal":true,"sdir":1.2217963267948966,"clock":[-3940,-5303.5,-1.9197963267948965,15.0,0.3],"solid":[[-3947.5,-5305.6,-3947.9,-5306.7,-3954.09,-5304.5,-3951.39,-5297.06,-3938.96,-5301.58,-3935.53,-5292.15,-3963.76,-5281.88,-3967.19,-5291.31,-3954.77,-5295.83,-3957.27,-5302.69,-3965.2,-5299.8,-3963.1,-5293.6,-3967.7,-5292.0,-3963.9,-5281.2,-3959.1,-5283.0,-3959.0,-5282.7,-3946.5,-5287.3,-3946.6,-5287.9,-3942.4,-5289.4,-3942.2,-5288.9,-3938.9,-5290.1,-3939.0,-5290.5,-3934.8,-5292.0,-3933.8,-5289.3,-3921.5,-5293.7,-3922.3,-5296.0,-3905.9,-5301.8,-3909.8,-5312.7,-3921.9,-5308.4,-3924.1,-5314.6,-3928.9,-5312.9,-3929.0,-5312.8,-3927.2,-5307.5,-3931.8,-5305.8,-3931.9,-5305.7,-3934.5,-5304.8,-3934.7,-5305.1,-3935.1,-5305.0,-3938.6,-5303.7,-3938.7,-5303.6,-3938.1,-5301.8,-3938.6,-5301.6,-3939.1,-5303.1,-3942.8,-5301.7,-3942.6,-5301.0,-3943.8,-5300.5,-3945.7,-5306.2]]},{"f":[-3905.9,-5301.8,-3909.5,-5311.9,-3908.9,-5312.1,-3911.5,-5319.4,-3907.4,-5320.9,-3902.0,-5323.0,-3901.3,-5323.2,-3898.8,-5316.3,-3896.1,-5317.3,-3896.3,-5318.2,-3895.9,-5318.3,-3895.5,-5318.5,-3889.5,-5302.2,-3899.2,-5298.6,-3901.0,-5303.5],"holes":[],"H":16.0,"nF":4,"FH":3.737,"doors":[],"fence":true,"bal":true,"sdir":1.2217963267948966,"solid":[[-3905.9,-5301.8,-3909.5,-5311.9,-3908.9,-5312.1,-3911.5,-5319.4,-3907.4,-5320.9,-3902.0,-5323.0,-3901.3,-5323.2,-3898.8,-5316.3,-3896.1,-5317.3,-3896.3,-5318.2,-3895.5,-5318.5,-3889.5,-5302.2,-3899.2,-5298.6,-3901.0,-5303.5]]},{"f":[-3981.4,-5288.6,-3983.5,-5294.8,-3970.9,-5299.0,-3964.7,-5280.2,-3962.9,-5280.8,-3961.3,-5276.0,-3963.0,-5275.4,-3962.7,-5274.7,-3975.4,-5270.5,-3977.8,-5277.6],"holes":[],"H":9.9,"nF":2,"FH":4.3,"doors":[],"fence":true,"bal":true,"sdir":1.2217963267948966,"solid":[[-3975.4,-5270.5,-3983.5,-5294.8,-3970.9,-5299.0,-3964.7,-5280.2,-3962.9,-5280.8,-3961.3,-5276.0,-3963.0,-5275.4,-3962.7,-5274.7]]},{"f":[-3911.5,-5319.4,-3908.9,-5312.1,-3909.5,-5311.9,-3909.8,-5312.7,-3921.9,-5308.4,-3924.1,-5314.6,-3924.6,-5314.4,-3924.6,-5314.7,-3912.8,-5319.0,-3912.5,-5319.0],"holes":[],"H":7.8,"nF":2,"FH":3.375,"doors":[],"fence":false,"bal":true,"solid":[[-3911.5,-5319.4,-3908.9,-5312.1,-3909.5,-5311.9,-3909.8,-5312.7,-3921.9,-5308.4,-3924.1,-5314.6,-3924.6,-5314.4,-3924.6,-5314.7,-3912.8,-5319.0,-3912.5,-5319.0]]},{"f":[-3914.5,-5324.2,-3916.8,-5323.3,-3918.0,-5326.4,-3915.8,-5327.4,-3916.4,-5329.1,-3916.2,-5329.2,-3905.7,-5333.1,-3902.9,-5324.9,-3903.1,-5324.0,-3904.3,-5323.1,-3905.1,-5322.7,-3907.7,-5321.8,-3907.4,-5320.9,-3911.5,-5319.4,-3912.5,-5319.0,-3912.8,-5319.0],"holes":[],"H":5.1,"nF":1,"FH":4.05,"doors":[],"fence":false,"bal":false,"solid":[[-3914.5,-5324.2,-3916.8,-5323.3,-3918.0,-5326.4,-3915.8,-5327.4,-3916.4,-5329.1,-3905.7,-5333.1,-3902.9,-5324.9,-3903.1,-5324.0,-3904.3,-5323.1,-3905.1,-5322.7,-3907.7,-5321.8,-3907.4,-5320.9,-3912.5,-5319.0,-3912.8,-5319.0]]}],"wings":[{"b":0,"c":[-3951.36,-5291.73],"ang":-0.349,"hu":15.0,"hv":5.0,"corr":-1,"door":[0,0,1.8]}],"gyms":[{"c":[-3916.68,-5347.12],"ang":-1.9223,"hu":17.08,"hv":10.16,"eave":6.4,"rise":2.2,"roof":"arch","stage":1,"label":"体育館"}],"pools":[{"c":[-3930.7,-5397.45],"ang":-1.8913,"hu":12.56,"hv":6.89,"raise":0.9,"m":2.2}],"props":[["goal",-3955.4,-5347.2,4.415592653589793],["goal",-3984.6,-5442.8,1.274],["backstop",-4012,-5428,0.7,14,8],["chorei",-3962,-5333,-1.87],["bars",-3995,-5338,-0.349,3],["net",-4026,-5428,-3977,-5266,8],["hoop",-3915,-5395,3.141592653589793]],"gates":[{"p":[-3930,-5277.1],"w":6,"main":true},{"p":[-4015,-5393],"w":5},{"p":[-3920,-5410],"w":4}],"trees":[[-3967.5,-5266.5,1.07,1],[-3946.7,-5273.9,0.95,1],[-3941.5,-5275.8,1.07,1],[-3936.3,-5277.6,1.2,1],[-3931.1,-5279.5,1.01,1],[-3925.9,-5281.3,1.14,1],[-3920.7,-5283.2,0.95,1],[-3915.5,-5285.1,1.07,1],[-3894.7,-5292.5,0.95,1],[-3884.3,-5296.2,1.2,1],[-3884.5,-5300.6,1.01,1],[-3886.4,-5305.8,1.14,1],[-3897.2,-5328.7,1.14,1],[-3898.3,-5342.9,1.2,1],[-3916.1,-5393.0,1.2,1],[-3918.0,-5398.2,1.01,1],[-3921.7,-5408.6,0.95,1],[-3923.5,-5413.8,1.07,1],[-3925.3,-5419.0,1.2,1],[-3930.9,-5434.7,0.95,1],[-3932.7,-5439.9,1.07,1],[-3938.3,-5455.5,1.14,1],[-3941.8,-5457.2,0.95,1],[-3947.0,-5455.4,1.07,1],[-3962.6,-5450.0,1.14,1],[-3973.1,-5446.4,1.07,1],[-3978.3,-5444.6,1.2,1],[-3983.5,-5442.8,1.01,1],[-3994.0,-5439.2,0.95,1],[-3999.2,-5437.4,1.07,1],[-4023.1,-5427.3,1.07,1],[-4021.5,-5422.0,1.2,1],[-4019.9,-5416.7,1.01,1],[-4018.3,-5411.4,1.14,1],[-4016.7,-5406.1,0.95,1],[-4015.1,-5400.8,1.07,1],[-4013.6,-5395.5,1.2,1],[-4012.0,-5390.2,1.01,1],[-4010.4,-5385.0,1.14,1],[-4008.8,-5379.7,0.95,1],[-4007.2,-5374.4,1.07,1],[-4005.6,-5369.1,1.2,1],[-4004.0,-5363.8,1.01,1],[-4002.4,-5358.5,1.14,1],[-4000.8,-5353.2,0.95,1],[-3999.3,-5347.9,1.07,1],[-3997.7,-5342.7,1.2,1],[-3996.1,-5337.4,1.01,1],[-3994.5,-5332.1,1.14,1],[-3989.7,-5316.2,1.2,1],[-3985.0,-5300.4,0.95,1],[-3975.4,-5268.6,1.07,1],[-4008.9,-5424.0,1.1,0],[-4002.4,-5417.5,1.1,0],[-3995.9,-5372.0,1.1,0],[-3995.9,-5365.5,1.1,0],[-3989.4,-5352.5,1.1,0],[-3989.4,-5346.0,1.1,0],[-3989.4,-5333.0,1.1,0],[-3982.9,-5346.0,1.1,0],[-3982.9,-5333.0,1.1,0],[-3976.4,-5346.0,1.1,0],[-3976.4,-5326.5,1.1,0],[-3969.9,-5346.0,1.1,0],[-3956.9,-5352.5,1.1,0],[-3956.9,-5274.5,1.1,0],[-3950.4,-5352.5,1.1,0],[-3943.9,-5443.5,1.1,0],[-3943.9,-5437.0,1.1,0],[-3943.9,-5359.0,1.1,0],[-3943.9,-5281.0,1.1,0],[-3937.4,-5443.5,1.1,0],[-3937.4,-5437.0,1.1,0],[-3937.4,-5378.5,1.1,0],[-3937.4,-5372.0,1.1,0],[-3937.4,-5287.5,1.1,0],[-3917.9,-5294.0,1.1,0],[-3911.4,-5294.0,1.1,0]],"clear":[[-3938.32,-5300.9],[-3916.02,-5314.62],[-3901.66,-5313.92],[-3909.85,-5324.2],[-3916.42,-5340.39],[-3970.36,-5281.76]]}]/*END*/;
window.__SCH=SCH;for(const S of SCH)for(const c of S.clear)BLD_CLEAR.push([c[0],c[1],0,0.8,0.8]);
const NEAR=420; // interiors and small props are drawn only within this distance of the camera
const TIERS=[];
/* ---------- materials ---------- */
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function ctex(c,rep){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
let MT=null;
function mats(){if(MT)return MT;MT={};
  // facade tile = one bay (3.6 m) x one storey; v=0 at the floor. A: classroom side (tall window band), B: corridor side
  const fac=(corr)=>{const c=cvs(256,256),x=c.getContext('2d'),e=cvs(64,64);x.fillStyle='#ffffff';x.fillRect(0,0,256,256);
    for(let i=0;i<500;i++){x.fillStyle=`rgba(0,0,0,${Math.random()*0.03})`;x.fillRect(Math.random()*256,Math.random()*256,2,2);}
    x.fillStyle='rgba(0,0,0,.08)';x.fillRect(0,250,256,6);x.fillStyle='rgba(0,0,0,.05)';x.fillRect(0,0,256,3);
    const win=(px,py,w,h,n)=>{x.fillStyle='#a9b0b6';x.fillRect(px-4,py-4,w+8,h+8);
      const g=x.createLinearGradient(px,py,px+w,py+h);g.addColorStop(0,'#3e5b70');g.addColorStop(0.5,'#86a8bd');g.addColorStop(1,'#4a667a');x.fillStyle=g;x.fillRect(px,py,w,h);
      x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(px,py+h*0.8);x.lineTo(px+w*0.3,py);x.lineTo(px+w*0.42,py);x.lineTo(px,py+h);x.fill();
      x.fillStyle='#c9cfd4';x.fillRect(px,py+h*0.26,w,4);for(let k=1;k<n;k++)x.fillRect(px+w*k/n-2,py,4,h);
      x.fillStyle='rgba(240,240,235,.55)';x.fillRect(px,py+h*0.3,w,h*0.06);// curtain rail glint
      x.fillStyle='#8d949a';x.fillRect(px-6,py+h+4,w+12,5);};
    if(!corr)win(10,52,236,144,3);else{win(18,74,98,104,2);win(140,74,98,104,2);}
    return ctex(c,true);};
  const fm=(t)=>new THREE.MeshLambertMaterial({map:t,vertexColors:true});
  MT.facA=fm(fac(false));MT.facB=fm(fac(true));
  const net=(col,cell)=>{const c=cvs(64,64),x=c.getContext('2d');x.strokeStyle='#ffffff';x.lineWidth=3;
    for(let i=0;i<=64;i+=64/cell){x.beginPath();x.moveTo(i,0);x.lineTo(i,64);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(64,i);x.stroke();}
    const t=ctex(c,true);return new THREE.MeshLambertMaterial({color:col,map:t,alphaTest:0.35,side:THREE.DoubleSide,transparent:false});};
  MT.netG=net('#3f6b4f',4);MT.netK=net('#2b2f33',6);MT.netW=net('#f2f2ee',6);
  MT.water=new THREE.MeshLambertMaterial({color:'#4fb0d6',transparent:true,opacity:0.82,side:THREE.DoubleSide,depthWrite:false});
  // class plates: atlas 8 cols x 16 rows of 128x64 ("3年2組", "職員室" ...)
  {const c=cvs(1024,1024),x=c.getContext('2d');MT.plateList=[];
    const L=[];for(let g=1;g<=6;g++)for(let k=1;k<=6;k++)L.push(g+'年'+k+'組');L.push('昇降口','職員室','図書室','音楽室','理科室','保健室','校長室','トイレ','会議室','図工室','家庭科室','美術室','視聴覚室','放送室','事務室','多目的室','パソコン室','進路指導室','技術室','相談室');
    L.forEach((s,i)=>{const px=(i%8)*128,py=Math.floor(i/8)*64;x.fillStyle='#fdfbf4';x.fillRect(px+2,py+4,124,56);x.strokeStyle='#5a4a3a';x.lineWidth=4;x.strokeRect(px+4,py+6,120,52);
      x.fillStyle='#1d1d1d';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${s.length>5?22:30}px "M PLUS Rounded 1c",sans-serif`;x.fillText(s,px+64,py+33);});
    MT.plateL=L;MT.plate=new THREE.MeshBasicMaterial({map:ctex(c,false)});}
  return MT;}
/* vertical 校名板 (wooden plate, black brush-like text) */
function plateTex(text){const n=[...text].length;const c=cvs(128,96*n+64),x=c.getContext('2d');x.fillStyle='#ece5d2';x.fillRect(0,0,c.width,c.height);
  x.strokeStyle='#6b5a44';x.lineWidth=8;x.strokeRect(6,6,c.width-12,c.height-12);x.fillStyle='#161616';x.textAlign='center';x.textBaseline='middle';x.font='700 82px "Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif';
  [...text].forEach((ch,i)=>x.fillText(ch,64,32+48+i*96));return ctex(c,false);}
function clockTex(){const c=cvs(128,128),x=c.getContext('2d');x.fillStyle='#ffffff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.lineWidth=6;x.strokeStyle='#2a2a2a';x.stroke();
  x.fillStyle='#222';for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.save();x.translate(64+Math.sin(a)*50,64-Math.cos(a)*50);x.rotate(a);x.fillRect(-2,-6,4,i%3?8:12);x.restore();}
  const hand=(a,l,w)=>{x.save();x.translate(64,64);x.rotate(a);x.fillRect(-w/2,-l,w,l+6);x.restore();};hand(Math.PI*2*(10/12+10/720),30,6);hand(Math.PI*2*(10/60),46,4);return ctex(c,false);}
function hbTex(text,sub){const c=cvs(1024,192),x=c.getContext('2d');x.fillStyle='#f6f3ea';x.fillRect(0,0,1024,192);x.fillStyle='#24476b';x.fillRect(0,150,1024,42);
  x.fillStyle='#14202b';x.textAlign='center';x.textBaseline='middle';x.font='800 86px "M PLUS Rounded 1c",sans-serif';x.fillText(text,512,72);
  if(sub){x.fillStyle='#ffffff';x.font='600 28px "M PLUS Rounded 1c",sans-serif';x.fillText(sub,512,171);}return ctex(c,false);}
/* ---------- geometry helpers ---------- */
const C=s=>_col.set(s).clone();
const CW={wall:'#f1ece0',wall2:'#e9e2d2',sill:'#d9d3c6',conc:'#c9c4b8',roof:'#a8a7a1',par:'#e2dccd',floorW:'#c9a675',floorT:'#d7d3c9',ceil:'#f4f2ec',inW:'#f2efe6',board:'#2f5a43',locker:'#a3a9ae',court:'#d6b07c',deck:'#d9d4c8',pool:'#7fc6e2',white:'#f4f4f0',steel:'#8e979e',green:'#3f6b4f'};
function edges(f,fn,flip=1){const n=f.length/2;const sg=(polyArea(f)>0?1:-1)*flip;for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],bx=f[j*2],bz=f[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.05)continue;fn(ax,az,bx,bz,dx/len,dz/len,len,sg*dz/len,-sg*dx/len,i);}}
function wallQ(gb,ax,az,ux,uz,s0,s1,y0,y1,nx,nz,col,base,FH,bay=3.6){const p0=[ax+ux*s0,az+uz*s0],p1=[ax+ux*s1,az+uz*s1];
  gb.quad([p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y1,p1[1]],[p0[0],y1,p0[1]],nx,0,nz,col,[[s0/bay,(y0-base)/FH],[s1/bay,(y0-base)/FH],[s1/bay,(y1-base)/FH],[s0/bay,(y1-base)/FH]]);}
function pushMesh(gb,mat,list,shadow=true,ro){if(gb.empty)return null;const m=new THREE.Mesh(gb.geo(),mat);m.castShadow=shadow;m.receiveShadow=true;if(ro)m.renderOrder=ro;scene.add(m);list&&list.push(m);return m;}
/* ---------- school block on a PLATEAU footprint ---------- */
function block(G,B){
  const f=B.f,n=f.length/2;let gmin=1e9;const hs=[];for(let i=0;i<n;i++){const h=demH(f[i*2],f[i*2+1]);hs.push(h);gmin=Math.min(gmin,h);}hs.sort((p,q)=>p-q);
  // floor level: the highest ground under the hollow wing (so the terrain never shows inside), else the median of the outline
  let base=B.y!=null?B.y:hs[Math.floor(hs.length/2)]-0.15;
  if(B.y==null&&B.wing){const W=B.wing;const F=stFrame(W.c[0],W.c[1],W.ang);let mx=-1e9;for(let a=-W.hu;a<=W.hu+0.01;a+=W.hu/6)for(let b=-W.hv;b<=W.hv+0.01;b+=W.hv/3){const p=F.W(a,b);mx=Math.max(mx,demH(p[0],p[1]));}base=mx-0.05;}
  B.base=base;const foot=Math.min(gmin,base)-0.3;
  const nF=B.nF,FH=B.FH;const wt=base+0.15+nF*FH;const top=Math.max(base+B.H,wt+0.7);B.wt=wt;
  const wall=C(B.col||CW.wall),par=C(CW.par);
  const sdir=B.sdir!=null?[Math.cos(B.sdir),Math.sin(B.sdir)]:[0,1];
  const edgeFn=(ax,az,bx,bz,ux,uz,len,nx,nz)=>{
    const cls=(nx*sdir[0]+nz*sdir[1])>0.35;const gb=cls?G.facA:G.facB;
    // door openings on this edge
    const gaps=[];for(const d of B.doors||[]){const t=(d[0]-ax)*ux+(d[1]-az)*uz,o=Math.abs((d[0]-ax)*nx+(d[1]-az)*nz);if(o<1.3&&t>d[2]-0.2&&t<len-d[2]+0.2)gaps.push([t-d[2],t+d[2],d[3]||2.7,d]);}
    gaps.sort((p,q)=>p[0]-q[0]);let s=0;
    for(const g of gaps){if(g[0]>s)wallQ(gb,ax,az,ux,uz,s,g[0],foot,wt,nx,nz,wall,base,FH);if(base-foot>0.35)wallQ(G.facB,ax,az,ux,uz,g[0],g[1],foot,base+0.05,nx,nz,C(CW.conc),base,FH);wallQ(G.facB,ax,az,ux,uz,g[0],g[1],base+0.15+g[2],wt,nx,nz,wall,base,FH);s=g[1];
      // canopy, door frame
      const m=[ax+ux*(g[0]+g[1])/2+nx*1.4,az+uz*(g[0]+g[1])/2+nz*1.4];const hw=(g[1]-g[0])/2+0.9;G.tops.obox(m[0],m[1],ux,uz,hw,1.6,base+0.15+g[2]+0.35,base+0.15+g[2]+0.6,C('#d8d4ca'));
      for(const sd of [-1,1]){const q=[m[0]+ux*sd*(hw-0.25)+nx*1.2,m[1]+uz*sd*(hw-0.25)+nz*1.2];G.tops.obox(q[0],q[1],ux,uz,0.12,0.12,base,base+0.15+g[2]+0.35,C('#bfc4c8'));}
      const fr=[ax+ux*(g[0]+g[1])/2,az+uz*(g[0]+g[1])/2];G.tops.obox(fr[0],fr[1],ux,uz,(g[1]-g[0])/2+0.08,0.12,base+0.15+g[2],base+0.15+g[2]+0.12,C('#6f767c'));
      {const dx0=ax+ux*(g[0]+g[1])/2+nx*0.3,dz0=az+uz*(g[0]+g[1])/2+nz*0.3;const gy0=demH(dx0+nx*3,dz0+nz*3);if(base+0.15-gy0>0.3)stairsGB(G.tops,[],dx0,dz0,Math.atan2(nz,nx),base+0.15,gy0,(g[1]-g[0])+0.4,C('#cfc8b8'));
        else{const pc=[dx0+nx*0.9,dz0+nz*0.9];G.tops.obox(pc[0],pc[1],ux,uz,(g[1]-g[0])/2+0.4,1.2,Math.min(gy0,base)-0.3,base+0.15,C('#cfc8b8'));addOBB(pc[0],pc[1],(g[1]-g[0])/2+0.4,1.2,Math.atan2(uz,ux),Math.min(gy0,base)-0.3,base+0.15);}}
      if(g[3][4]){const sp=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(5,(g[1]-g[0])+1.6),0.62),new THREE.MeshBasicMaterial({map:hbTex(g[3][4]),side:THREE.DoubleSide}));
        sp.position.set(m[0]+nx*1.62,base+0.15+g[2]+0.9,m[1]+nz*1.62);sp.rotation.y=Math.atan2(nx,nz);scene.add(sp);}}
    if(s<len)wallQ(gb,ax,az,ux,uz,s,len,foot,wt,nx,nz,wall,base,FH);
    // parapet
    G.tops.quad([ax,wt,az],[bx,wt,bz],[bx,top,bz],[ax,top,az],nx,0,nz,par);G.tops.quad([ax-nx*0.25,top,az-nz*0.25],[bx-nx*0.25,top,bz-nz*0.25],[bx-nx*0.25,wt,bz-nz*0.25],[ax-nx*0.25,wt,az-nz*0.25],-nx,0,-nz,par);
    G.tops.quad([ax,top,az],[bx,top,bz],[bx-nx*0.25,top,bz-nz*0.25],[ax-nx*0.25,top,az-nz*0.25],0,1,0,C('#cfc9bb'));
    // floor bands / balconies on the classroom side
    if(cls&&B.bal!==false&&len>5){for(let k=1;k<=nF;k++){const y=base+0.15+k*FH;const m=[ax+ux*len/2,az+uz*len/2];
        const dep=k===nF?0.7:1.25;const c=[m[0]+nx*dep/2,m[1]+nz*dep/2];G.tops.obox(c[0],c[1],ux,uz,len/2+0.02,dep/2,y-0.22,y,C(CW.sill));
        if(k<nF){const r=[m[0]+nx*(dep-0.06),m[1]+nz*(dep-0.06)];G.tops.obox(r[0],r[1],ux,uz,len/2+0.02,0.07,y,y+1.05,wall);G.tops.obox(r[0],r[1],ux,uz,len/2+0.03,0.1,y+1.05,y+1.12,C(CW.sill));}}}
    else if(len>3){for(let k=1;k<nF;k++){const y=base+0.15+k*FH;const m=[ax+ux*len/2+nx*0.05,az+uz*len/2+nz*0.05];G.tops.obox(m[0],m[1],ux,uz,len/2,0.06,y-0.25,y+0.05,C(CW.wall2));}}
    // roof fence on the main blocks
    if(B.fence&&len>2.5){const y0=top,y1=top+1.4;const nP=Math.max(1,Math.round(len/2.5));
      for(let k=0;k<=nP;k++){const t=len*k/nP;const p=[ax+ux*t-nx*0.35,az+uz*t-nz*0.35];G.tops.obox(p[0],p[1],ux,uz,0.035,0.035,y0-0.2,y1,C(CW.steel));}
      const a=[ax-nx*0.35,az-nz*0.35];const m=[a[0]+ux*len/2,a[1]+uz*len/2];G.tops.obox(m[0],m[1],ux,uz,len/2,0.03,y1-0.05,y1,C(CW.steel));
      G.netG.quad([a[0],y0,a[1]],[a[0]+ux*len,y0,a[1]+uz*len],[a[0]+ux*len,y1,a[1]+uz*len],[a[0],y1,a[1]],nx,0,nz,C('#ffffff'),[[0,0],[len/1.6,0],[len/1.6,(y1-y0)/1.6],[0,(y1-y0)/1.6]]);}
  };
  edges(f,edgeFn);const HL=B.holes||[];for(const h of HL)edges(h.flat(),edgeFn,-1);
  // roof (aerial photo) and colliders
  const tris=tri2(f,HL);const wr=C('#ffffff');for(const t of tris){if(t.all){const [p,q,r]=t.tr.map(i=>t.all[i]);G.proof.tri([p.x,wt+0.05,p.y],[q.x,wt+0.05,q.y],[r.x,wt+0.05,r.y],0,1,0,wr);}
    else G.proof.tri([f[t[0]*2],wt+0.05,f[t[0]*2+1]],[f[t[1]*2],wt+0.05,f[t[1]*2+1]],[f[t[2]*2],wt+0.05,f[t[2]*2+1]],0,1,0,wr);}
  for(const s of B.solid)addPoly(s,foot,top);
  if(B.clock){const k=B.clock;const m=new THREE.Mesh(new THREE.CircleGeometry(1.2,28),new THREE.MeshBasicMaterial({map:clockTex()}));const y=k[3]!=null?base+k[3]:wt-1.6;const o=k[4]||0.1;const cx=k[0]+Math.cos(k[2])*o,cz=k[1]+Math.sin(k[2])*o;
    m.position.set(cx+Math.cos(k[2])*0.08,y,cz+Math.sin(k[2])*0.08);m.rotation.y=Math.PI/2-k[2];scene.add(m);G.tops.obox(cx,cz,Math.cos(k[2]+Math.PI/2),Math.sin(k[2]+Math.PI/2),1.4,0.07,y-1.4,y+1.4,C('#d6d0c0'));G.tops.obox(cx-Math.cos(k[2])*(o/2),cz-Math.sin(k[2])*(o/2),Math.cos(k[2]),Math.sin(k[2]),o/2,0.3,y-1.4,y-1.2,C('#d6d0c0'));}
}
/* ---------- hollow wing: corridor + classrooms + stairs ---------- */
function wing(G,W,B,S){
  const F=stFrame(W.c[0],W.c[1],W.ang);const hu=W.hu,hv=W.hv,nF=B.nF,FH=B.FH;const y0=B.base+0.15;const inn=G.inn,colls=[];
  const cs=W.corr,CWd=Math.min(3.0,hv*0.4);const cb0=cs<0?-hv:hv-CWd,cb1=cs<0?-hv+CWd:hv;const rb0=cs<0?cb1:-hv,rb1=cs<0?hv:cb0;const cwall=cs<0?cb1:cb0;
  const run=Math.ceil(FH/0.28)*0.42;const SL=run+2.4;const fb0=cs<0?hv-2.25:-hv+0.25,fb1=fb0+2.0,fbm=(fb0+fb1)/2;
  const flight=k=>{const e=(k%2===1)?1:-1;const ab=e>0?hu-SL+0.6:-hu+SL-0.6;const at=ab+e*run;return{e,ab,at};}; // stair from floor k-1 up to k
  const wcol=C(CW.inW),fW=C(CW.floorW),fT=C(CW.floorT),ce=C(CW.ceil);
  // slabs
  for(let k=0;k<=nF;k++){const y=y0+k*FH;const holes=[];
    if(k>0&&k<nF){const q=flight(k);holes.push([Math.min(q.ab,q.at)-0.05,Math.max(q.ab,q.at)+0.05,fb0-0.05,fb1+0.05]);}
    slabWithHoles(inn,colls,F,-hu,hu,-hv,hv,y,k===0?0.4:0.3,holes,k===nF?ce:fW,k>0?ce:null);
    if(k<nF){const c=F.W(0,(cb0+cb1)/2);inn.obox(c[0],c[1],F.ux,F.uz,hu,(cb1-cb0)/2,y,y+0.012,fT,1);
      const sh=F.W(0,(rb0+rb1)/2);/* ceiling lights */for(let a=-hu+3;a<hu-2;a+=4.2){const l=F.W(a,(rb0+rb1)/2);inn.obox(l[0],l[1],F.ux,F.uz,0.6,0.12,y+FH-0.34,y+FH-0.3,C('#ffffff'),2);}}
    if(holes.length){const h=holes[0];const rb=fb0-0.12;const m=F.W((h[0]+h[1])/2,rb);inn.obox(m[0],m[1],F.ux,F.uz,(h[1]-h[0])/2,0.04,y,y+1.0,C(CW.steel));colls.push(addOBB(m[0],m[1],(h[1]-h[0])/2,0.06,F.ang,y,y+1.0));
      const q=flight(k);const ea=q.ab-q.e*0.12;const m2=F.W(ea,fbm);inn.obox(m2[0],m2[1],F.ux,F.uz,0.04,1.05,y,y+1.0,C(CW.steel));colls.push(addOBB(m2[0],m2[1],0.06,1.05,F.ang,y,y+1.0));}}
  for(let k=1;k<nF;k++){const q=flight(k);const top=F.W(q.at,fbm);stairsGB(inn,colls,top[0],top[1],q.e>0?F.ang+Math.PI:F.ang,y0+k*FH,y0+(k-1)*FH,2.0,C('#cfc8b8'));}
  // top floor has no hole: its stair arrives from k=nF-1
  if(nF>1){const q=flight(nF);/* the last flight (nF-1 → nF) would go to the roof: none */}
  // exterior walls (inner faces) with the entrance on the ground floor
  const door=W.door||[cs<0?0:1,0,1.8];
  for(let k=0;k<nF;k++){const ya=y0+k*FH,yb=ya+FH-0.3;const gaps=k===0?[[door[0],door[1]-door[2],door[1]+door[2]]]:[];
    rectWalls(colls,F,-hu,hu,-hv,hv,ya-0.3,yb+0.3,gaps);
    for(const sd of [0,1,2,3]){const along=sd<2?[-hu,hu]:[-hv,hv];const g=gaps.filter(q=>q[0]===sd);let a=along[0];const segs=[];for(const q of g){segs.push([a,q[1],0]);segs.push([q[1],q[2],2.6]);a=q[2];}segs.push([a,along[1],0]);
      for(const [s0,s1,gh] of segs){if(s1-s0<0.05)continue;const yb0=ya+gh;const m=sd<2?F.W((s0+s1)/2,sd===0?-hv+0.1:hv-0.1):F.W(sd===2?-hu+0.1:hu-0.1,(s0+s1)/2);
        const hu2=sd<2?(s1-s0)/2:0.1,hv2=sd<2?0.1:(s1-s0)/2;inn.obox(m[0],m[1],F.ux,F.uz,hu2,hv2,yb0,yb,wcol,4|8|16|32);
        // window glow on the long sides
        if(sd<2&&gh===0){const w=sd<2?F.W((s0+s1)/2,sd===0?-hv+0.22:hv-0.22):null;inn.obox(w[0],w[1],F.ux,F.uz,(s1-s0)/2-0.1,0.01,ya+(sd===(cs<0?0:1)?1.2:0.95),ya+2.85,C('#dcefff'),4|8);}}}}
  // classrooms
  const cl0=-hu+SL,cl1=hu-SL;const nC=Math.max(1,Math.round((cl1-cl0)/8.6));const cwid=(cl1-cl0)/nC;
  const dA=door[0]<2?door[1]:(door[0]===2?-hu:hu);const entC=door[0]<2?clamp(Math.floor((dA-cl0)/cwid),0,nC-1):-1;
  const P=mats();const plates=G.plates;const plate=(name,a,b,y,face)=>{const i=P.plateL.indexOf(name);if(i<0)return;const u0=(i%8)/8,v1=1-Math.floor(i/8)/16,u1=u0+1/8,v0=v1-1/16;
    const nrm=[F.vx*face,F.vz*face];const p0=F.W(a-0.45*face,b),p1=F.W(a+0.45*face,b);plates.quad([p0[0],y,p0[1]],[p1[0],y,p1[1]],[p1[0],y+0.3,p1[1]],[p0[0],y+0.3,p0[1]],nrm[0],0,nrm[1],C('#ffffff'),[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);};
  const nGr=S.kind==='es'?6:3;let room=0;const total=nF*nC;const specials=S.kind==='es'?['職員室','図書室','音楽室','理科室','図工室','家庭科室','視聴覚室','パソコン室']:['職員室','図書室','音楽室','理科室','美術室','技術室','視聴覚室','パソコン室'];
  const names=[];{const nClassRooms=Math.max(1,total-1-Math.min(3,Math.floor(total/4)));const per=Math.max(1,Math.floor(nClassRooms/nGr));let g=1,k=1;
    for(let i=0;i<total;i++)names.push(null);let si=0;
    // ground floor: 昇降口 + staff rooms, the rest classes (upper grades higher up for 小学校, 1年 on top for 中・高)
    const order=[];for(let k2=0;k2<nF;k2++)for(let c=0;c<nC;c++)order.push([k2,c]);
    for(const [k2,c] of order){const i=k2*nC+c;if(k2===0&&c===entC){names[i]='昇降口';continue;}if(k2===0&&si<2){names[i]=specials[si++];continue;}}
    const cls=order.filter(([k2,c])=>!names[k2*nC+c]);const nc=cls.length;const perG=Math.max(1,Math.ceil(nc/nGr));
    cls.forEach(([k2,c],j)=>{let gr=Math.floor(j/perG)+1;if(gr>nGr){names[k2*nC+c]=specials[(si++)%specials.length];return;}if(S.kind!=='es')gr=nGr+1-gr;names[k2*nC+c]=gr+'年'+(j%perG+1)+'組';});}
  for(let k=0;k<nF;k++){const ya=y0+k*FH,yb=ya+FH-0.3;
    // corridor wall with two doors per room
    const gaps=[];for(let c=0;c<nC;c++){if(names[k*nC+c]==='昇降口'){gaps.push([c*cwid+0.2,c*cwid+cwid-0.2]);continue;}gaps.push([c*cwid+0.7,c*cwid+1.8],[c*cwid+cwid-1.8,c*cwid+cwid-0.7]);}
    {let a=0;const segs=[];for(const g of gaps){if(g[0]>a)segs.push([a,g[0],0]);segs.push([g[0],g[1],2.1]);a=g[1];}if(a<cl1-cl0)segs.push([a,cl1-cl0,0]);
      for(const [s0,s1,gh] of segs){const m=F.W(cl0+(s0+s1)/2,cwall);if(gh<yb-ya)inn.obox(m[0],m[1],F.ux,F.uz,(s1-s0)/2,0.07,ya+gh,yb,wcol);if(gh===0)colls.push(addOBB(m[0],m[1],(s1-s0)/2,0.09,F.ang,ya,yb));
        else{/* glass above the door */}}}
    for(let c=0;c<=nC;c++){const a=cl0+c*cwid;const m=F.W(a,(rb0+rb1)/2);inn.obox(m[0],m[1],F.ux,F.uz,0.07,(rb1-rb0)/2,ya,yb,wcol);colls.push(addOBB(m[0],m[1],0.09,(rb1-rb0)/2,F.ang,ya,yb));}
    for(let c=0;c<nC;c++){const a0=cl0+c*cwid,a1=a0+cwid;const nm=names[k*nC+c];const dep=rb1-rb0;
      plate(nm,a0+1.25,cwall+(cs<0?-0.09:0.09),ya+2.25,cs<0?-1:1);
      if(nm==='昇降口'){for(let r=0;r<3;r++){const p=F.W(a0+2+r*((cwid-3)/2),(rb0+rb1)/2);inn.obox(p[0],p[1],F.ux,F.uz,0.3,Math.min(3.2,dep/2-1.2),ya,ya+1.8,C('#b89b74'));colls.push(addOBB(p[0],p[1],0.3,Math.min(3.2,dep/2-1.2),F.ang,ya,ya+1.8));}
        const sn=F.W(a0+0.5,(rb0+rb1)/2);inn.obox(sn[0],sn[1],F.ux,F.uz,0.4,dep/2-0.3,ya,ya+0.06,C('#7d8a77'),1);continue;}
      const bb=F.W(a0+0.1,(rb0+rb1)/2);inn.obox(bb[0],bb[1],F.ux,F.uz,0.03,Math.min(2.4,dep/2-0.7),ya+0.85,ya+2.05,C(CW.board));inn.obox(bb[0],bb[1],F.ux,F.uz,0.06,Math.min(2.5,dep/2-0.6),ya+0.8,ya+0.85,C('#9a8f80'));
      const td=F.W(a0+1.25,(rb0+rb1)/2);inn.obox(td[0],td[1],F.ux,F.uz,0.32,0.6,ya,ya+0.95,C('#b08a5c'));colls.push(addOBB(td[0],td[1],0.32,0.6,F.ang,ya,ya+0.95));
      const lk=F.W(a1-0.3,(rb0+rb1)/2);inn.obox(lk[0],lk[1],F.ux,F.uz,0.25,Math.min(3,dep/2-0.5),ya,ya+1.1,C(CW.locker));colls.push(addOBB(lk[0],lk[1],0.25,Math.min(3,dep/2-0.5),F.ang,ya,ya+1.1));
      const kb=F.W(a1-0.12,(rb0+rb1)/2);inn.obox(kb[0],kb[1],F.ux,F.uz,0.03,Math.min(2.2,dep/2-0.8),ya+1.4,ya+2.3,C('#c9a87a'));
      if(specials.includes(nm)){const t=F.W((a0+a1)/2,(rb0+rb1)/2);inn.obox(t[0],t[1],F.ux,F.uz,Math.min(2,cwid/2-1.6),Math.min(1.4,dep/2-1),ya,ya+0.74,C('#c49a6c'));colls.push(addOBB(t[0],t[1],Math.min(2,cwid/2-1.6),Math.min(1.4,dep/2-1),F.ang,ya,ya+0.74));continue;}
      const rows=Math.max(1,Math.floor((cwid-3.2)/1.0)),cols=Math.max(1,Math.floor((dep-1.4)/0.95));
      for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const p=F.W(a0+2.5+i*1.0,rb0+0.95+j*0.95+((dep-1.4)-(cols-1)*0.95-0.95)/2);G.desks.push([p[0],ya,p[1],F.ang-Math.PI/2]);}}
    // stair-hall partitions on the room side are the c=0 / c=nC walls above; hall signs
  }
  INDOOR.push({cx:W.c[0],cz:W.c[1],c:F.ux,s:F.uz,hl:hu,hw:hv,y0:y0-0.2,y1:y0+nF*FH,name:S.name});
}
/* ---------- gym ---------- */
function gym(G,Y,S){
  const F=stFrame(Y.c[0],Y.c[1],Y.ang);const hu=Y.hu,hv=Y.hv;let g=1e9,gx=-1e9;for(let a=-hu;a<=hu+0.01;a+=hu/4)for(let b=-hv;b<=hv+0.01;b+=hv/2){const p=F.W(a,b);const h=demH(p[0],p[1]);g=Math.min(g,h);gx=Math.max(gx,h);}
  const y0=gx+(Y.fl||0.15),eave=y0+Y.eave,rise=Y.rise;Y.y0=y0;const out=C(Y.col||'#ece6d8'),low=C('#d3cdbf'),inC=C('#e8e1d1'),tops=G.tops,inn=G.inn,colls=[];
  const st=Y.stage||1; // stage at a=+hu*st end
  // doors: two per long side + one at the end opposite the stage
  const dg=[[0,-hu*0.55,1.3],[0,hu*0.3,1.3],[1,-hu*0.55,1.3],[1,hu*0.3,1.3],[st>0?2:3,0,1.6]];
  rectWalls(colls,F,-hu,hu,-hv,hv,y0-0.5,eave,dg.map(d=>[d[0],d[1]-d[2],d[1]+d[2]]));
  for(const d of dg){const o=d[0]<2?[d[1],d[0]===0?-hv-1.2:hv+1.2]:[d[0]===2?-hu-1.2:hu+1.2,d[1]];const p=F.W(o[0],o[1]);const gy=demH(p[0],p[1]);if(y0-gy<0.25)continue;
    const n=d[0]===0?[-F.vx,-F.vz]:d[0]===1?[F.vx,F.vz]:d[0]===2?[-F.ux,-F.uz]:[F.ux,F.uz];const q=F.W(d[0]<2?d[1]:(d[0]===2?-hu:hu),d[0]<2?(d[0]===0?-hv:hv):d[1]);stairsGB(tops,[],q[0],q[1],Math.atan2(n[1],n[0]),y0,gy,d[2]*2+0.6,C('#cfc8b8'));}
  for(const sd of [0,1,2,3]){const L=sd<2?hu:hv;const g2=dg.filter(d=>d[0]===sd).sort((p,q)=>p[1]-q[1]);let a=-L;const segs=[];for(const d of g2){segs.push([a,d[1]-d[2],0]);segs.push([d[1]-d[2],d[1]+d[2],2.7]);a=d[1]+d[2];}segs.push([a,L,0]);
    for(const [s0,s1,gh] of segs){if(s1-s0<0.05)continue;const off=0.15;const m=sd<2?F.W((s0+s1)/2,sd===0?-hv+off:hv-off):F.W(sd===2?-hu+off:hu-off,(s0+s1)/2);const hu2=sd<2?(s1-s0)/2:off,hv2=sd<2?off:(s1-s0)/2;
      tops.obox(m[0],m[1],F.ux,F.uz,hu2,hv2,gh?y0-0.3+gh:g-0.4,Math.min(y0+1.2,eave),low,4|8|16|32|1);if(y0+1.2<eave)tops.obox(m[0],m[1],F.ux,F.uz,hu2,hv2,Math.max(y0+1.2,y0-0.3+gh),eave,out,4|8|16|32);
      inn.obox(m[0],m[1],F.ux,F.uz,sd<2?hu2:off+0.02,sd<2?off+0.02:hv2,y0+gh,eave,inC,sd<2?(sd===0?8:4):(sd===2?32:16));}
    // high window band and lower vents on the long sides
    if(sd<2){const n=Math.floor(2*hu/4.2);for(let i=0;i<n;i++){const a=-hu+(i+0.5)*2*hu/n;for(const [ya,yb] of [[eave-3.1,eave-0.9]]){const w=F.W(a,sd===0?-hv-0.02:hv+0.02);G.glass.obox(w[0],w[1],F.ux,F.uz,1.5,0.04,ya,yb,C('#5d7d93'));const wi=F.W(a,sd===0?-hv+0.33:hv-0.33);inn.obox(wi[0],wi[1],F.ux,F.uz,1.5,0.01,ya,yb,C('#dcefff'),sd===0?8:4);}}
      const gal=F.W(0,sd===0?-hv+1.1:hv-1.1);inn.obox(gal[0],gal[1],F.ux,F.uz,hu-0.3,0.8,eave-3.6,eave-3.4,C('#b9a88f'));inn.obox(F.W(0,sd===0?-hv+1.9:hv-1.9)[0],F.W(0,sd===0?-hv+1.9:hv-1.9)[1],F.ux,F.uz,hu-0.3,0.03,eave-3.4,eave-2.4,C(CW.steel));}}
  // roof
  const N=Y.roof==='arch'?12:2;const yr=b=>Y.roof==='arch'?eave+rise*(1-(b/(hv+0.6))**2):eave+rise*(1-Math.abs(b)/(hv+0.6));const rc=C(Y.rcol||'#8d9aa6');
  for(let i=0;i<N;i++){const b0=-hv-0.6+(2*hv+1.2)*i/N,b1=-hv-0.6+(2*hv+1.2)*(i+1)/N;const y0r=yr(b0),y1r=yr(b1);const A=F.W(-hu-0.6,b0),B2=F.W(hu+0.6,b0),C2=F.W(hu+0.6,b1),D=F.W(-hu-0.6,b1);
    const db=b1-b0,dy=y1r-y0r,l=Math.hypot(db,dy);const nb=-dy/l,ny=db/l;const nx=F.vx*nb,nz=F.vz*nb;
    G.proof.quad([A[0],y0r,A[1]],[B2[0],y0r,B2[1]],[C2[0],y1r,C2[1]],[D[0],y1r,D[1]],nx,ny,nz,rc);
    G.proof.quad([A[0],y0r-0.25,A[1]],[D[0],y1r-0.25,D[1]],[C2[0],y1r-0.25,C2[1]],[B2[0],y0r-0.25,B2[1]],-nx,-ny,-nz,C('#d9d6cf'));
    // gable / arch end walls
    for(const e of [-1,1]){const a=e*hu;const P0=F.W(a,b0),P1=F.W(a,b1);if(Math.abs(b0)>hv+0.01&&Math.abs(b1)>hv+0.01)continue;const bb0=clamp(b0,-hv,hv),bb1=clamp(b1,-hv,hv);const Q0=F.W(a,bb0),Q1=F.W(a,bb1);
      tops.quad([Q0[0],eave,Q0[1]],[Q1[0],eave,Q1[1]],[Q1[0],yr(bb1)-0.2,Q1[1]],[Q0[0],yr(bb0)-0.2,Q0[1]],F.ux*e,0,F.uz*e,out);inn.quad([Q0[0],eave,Q0[1]],[Q1[0],eave,Q1[1]],[Q1[0],yr(bb1)-0.2,Q1[1]],[Q0[0],yr(bb0)-0.2,Q0[1]],-F.ux*e,0,-F.uz*e,inC);}}
  colls.push(addOBB(Y.c[0],Y.c[1],hu,hv,F.ang,eave+0.2,eave+rise));
  // floor, court lines, stage, hoops
  const fl=F.W(0,0);inn.obox(fl[0],fl[1],F.ux,F.uz,hu,hv,y0-0.4,y0,C(CW.court),1);addOBB(fl[0],fl[1],hu,hv,F.ang,y0-1.2,y0);
  const sd=Math.min(6,hu*0.22);const ca=-st*0+(-sd/2)*st;const cl=hu-sd-1.2; // court spans a in [-hu+1, hu-sd-1]
  const cA=(-hu+1+(hu-sd-1))/2,cL=Math.min(14,((hu-sd-1)-(-hu+1))/2),cWd=Math.min(7.5,hv-1);const line=(a,b,la,lb,col)=>{const p=F.W(st>0?cA+a:-cA-a,b);inn.obox(p[0],p[1],F.ux,F.uz,la,lb,y0+0.003,y0+0.012,C(col),1);};
  line(0,-cWd,cL,0.03,'#ffffff');line(0,cWd,cL,0.03,'#ffffff');line(-cL,0,0.03,cWd,'#ffffff');line(cL,0,0.03,cWd,'#ffffff');line(0,0,0.03,cWd,'#ffffff');
  for(const e of [-1,1]){line(e*(cL-2.9),0,0.03,2.45,'#ffffff');line(e*(cL-1.45),-2.45,1.45,0.03,'#ffffff');line(e*(cL-1.45),2.45,1.45,0.03,'#ffffff');}
  line(0,-4.5,9,0.03,'#f2d33c');line(0,4.5,9,0.03,'#f2d33c');line(-9,0,0.03,4.5,'#f2d33c');line(9,0,0.03,4.5,'#f2d33c');line(-3,0,0.03,4.5,'#f2d33c');line(3,0,0.03,4.5,'#f2d33c');
  for(const e of [-1,1]){const a=st>0?cA+e*(cL-1.2):-cA-e*(cL-1.2);const p=F.W(a,0);inn.obox(p[0],p[1],F.ux,F.uz,0.04,0.9,y0+2.9,y0+3.95,C('#ffffff'));const r=F.W(a-e*0.45*(st>0?1:-1),0);inn.obox(r[0],r[1],F.ux,F.uz,0.23,0.23,y0+3.05,y0+3.1,C('#e0453a'));
    const arm=F.W(a+e*0.6*(st>0?1:-1),0);inn.obox(arm[0],arm[1],F.ux,F.uz,0.6,0.05,y0+3.9,y0+4.0,C(CW.steel));}
  {const a0=st>0?hu-sd:-hu,a1=st>0?hu:-hu+sd;const m=F.W((a0+a1)/2,0);inn.obox(m[0],m[1],F.ux,F.uz,(a1-a0)/2,hv-0.3,y0,y0+1.05,C('#b48a5a'),1|4|8|16|32);addOBB(m[0],m[1],(a1-a0)/2,hv-0.3,F.ang,y0,y0+1.05);
    const fa=st>0?a0:a1;const pr=F.W(fa,0);inn.obox(pr[0],pr[1],F.ux,F.uz,0.15,hv-0.3,y0+5.2,eave,C('#e8e1d1'));
    const cu=F.W(fa+st*0.35,0);inn.obox(cu[0],cu[1],F.ux,F.uz,0.06,hv-0.6,y0+1.05,y0+5.2,C('#9b2a2f'),st>0?16:32);
    const bk=F.W(st>0?hu-0.35:-hu+0.35,0);inn.obox(bk[0],bk[1],F.ux,F.uz,0.02,Math.min(4,hv-2),y0+1.6,y0+4.2,C('#c64a3a'),st>0?16:32);
    for(const e of [-1,1]){const s2=F.W(fa-st*0.6,e*(hv-1.4));stairsGB(inn,colls,F.W(fa-st*0.05,e*(hv-1.4))[0],F.W(fa-st*0.05,e*(hv-1.4))[1],st>0?F.ang+Math.PI:F.ang,y0+1.05,y0,1.2,C('#a07a4e'));}
    const flag=F.W(fa+st*0.2,0);}
  const sgn=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(12,2*hu*0.4),1.4),new THREE.MeshBasicMaterial({map:hbTex(Y.label||'体育館',S.name),side:THREE.DoubleSide}));
  const sp=F.W(st>0?-hu-0.2:hu+0.2,0);sgn.position.set(sp[0],eave-1.2,sp[1]);sgn.rotation.y=Math.atan2(-F.ux*st,-F.uz*st);scene.add(sgn);
  INDOOR.push({cx:Y.c[0],cz:Y.c[1],c:F.ux,s:F.uz,hl:hu,hw:hv,y0:y0-0.5,y1:eave+rise*0.8,name:S.name+' '+(Y.label||'体育館')});
}
/* ---------- pool ---------- */
function pool(G,Q,S){
  const F=stFrame(Q.c[0],Q.c[1],Q.ang);const hu=Q.hu,hv=Q.hv,m=Q.m||2.2;let g=1e9;for(const [a,b] of [[-hu-m,-hv-m],[hu+m,-hv-m],[hu+m,hv+m],[-hu-m,hv+m]]){const p=F.W(a,b);g=Math.min(g,demH(p[0],p[1]));}
  const dk=g+(Q.raise??0.9),wl=dk-0.25,bot=dk-1.25;Q.dk=dk;const tops=G.tops,deck=C(CW.deck),side=C('#c8c2b4'),blue=C(CW.pool);
  for(const [a0,a1,b0,b1] of [[-hu-m,hu+m,-hv-m,-hv],[-hu-m,hu+m,hv,hv+m],[-hu-m,-hu,-hv,hv],[hu,hu+m,-hv,hv]]){const c=F.W((a0+a1)/2,(b0+b1)/2);tops.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2,(b1-b0)/2,g-0.3,dk,deck,1|4|8|16|32);addOBB(c[0],c[1],(a1-a0)/2,(b1-b0)/2,F.ang,g-0.5,dk);}
  // outer skirt
  const o=F.W(0,0);tops.obox(o[0],o[1],F.ux,F.uz,hu+m+0.01,hv+m+0.01,g-0.3,dk-0.02,side,4|8|16|32);
  // basin: inner walls, floor with lane lines, water
  tops.obox(o[0],o[1],F.ux,F.uz,hu,hv,bot,dk,blue,2|4|8|16|32);tops.obox(o[0],o[1],F.ux,F.uz,hu,hv,bot-0.1,bot,blue,1);addOBB(o[0],o[1],hu,hv,F.ang,bot-0.6,bot);
  const nl=Q.lanes||Math.max(4,Math.round(2*hv/2));const lw=2*hv/nl;
  for(let i=0;i<nl;i++){const b=-hv+(i+0.5)*lw;const p=F.W(0,b);tops.obox(p[0],p[1],F.ux,F.uz,hu-1.5,0.12,bot,bot+0.012,C('#1f4f86'),1);
    const s=F.W(-hu-0.45,b);tops.obox(s[0],s[1],F.ux,F.uz,0.3,0.25,dk,dk+0.45,C('#f0f0ec'));const s2=F.W(-hu-0.1,b);tops.obox(s2[0],s2[1],F.ux,F.uz,0.07,0.06,dk+0.45,dk+0.6,C('#2e5f9e'));}
  for(let i=1;i<nl;i++){const b=-hv+i*lw;const nseg=Math.round(hu);for(let k=0;k<nseg;k++){const a=-hu+(k+0.5)*2*hu/nseg;const p=F.W(a,b);tops.obox(p[0],p[1],F.ux,F.uz,hu/nseg-0.02,0.05,wl-0.03,wl+0.06,C(k<2||k>=nseg-2?'#e04a3c':(k%2?'#f2f2ee':'#2f6fb8')));}}
  const wg=new GB();const A=F.W(-hu,-hv),B2=F.W(hu,-hv),C2=F.W(hu,hv),D=F.W(-hu,hv);wg.quad([A[0],wl,A[1]],[B2[0],wl,B2[1]],[C2[0],wl,C2[1]],[D[0],wl,D[1]],0,1,0,C('#ffffff'));pushMesh(wg,mats().water,G.far,false,2);
  // fence on the deck edge, steps up at the a0 side
  const fc=(a0,b0,a1,b1)=>{const p=F.W(a0,b0),q=F.W(a1,b1);netWall(G,p[0],p[1],q[0],q[1],dk,dk+1.8,'G');};
  const e=m-0.1;fc(-hu-e,-hv-e,hu+e,-hv-e);fc(-hu-e,hv+e,hu+e,hv+e);fc(hu+e,-hv-e,hu+e,hv+e);fc(-hu-e,-hv-e,-hu-e,-1.3);fc(-hu-e,1.3,-hu-e,hv+e);
  if(Q.raise!==0){const sp=F.W(-hu-m,0);stairsGB(tops,[],sp[0],sp[1],F.ang+Math.PI,dk,g,2.4,C('#cfc8b8'));}
  // changing room hut
  if(Q.hut!==false){const h=F.W(-hu-m-3.8-(Q.raise!==0?Math.ceil((dk-g)/0.28)*0.42:0),hv*0.55);tops.obox(h[0],h[1],F.ux,F.uz,2.5,hv*0.45,g-0.2,g+3,C('#e9e3d5'));tops.obox(h[0],h[1],F.ux,F.uz,2.7,hv*0.45+0.2,g+3,g+3.25,C('#8e9aa4'));addOBB(h[0],h[1],2.5,hv*0.45,F.ang,g-0.2,g+3);}
}
/* ---------- fences, nets ---------- */
function netWall(G,ax,az,bx,bz,y0,y1,kind='G',posts=2.6,coll=true){const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.1)return;const ux=dx/len,uz=dz/len;
  const gb=kind==='K'?G.netK:kind==='W'?G.netW:G.netG;gb.quad([ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az],uz,0,-ux,C('#ffffff'),[[0,0],[len/1.6,0],[len/1.6,(y1-y0)/1.6],[0,(y1-y0)/1.6]]);
  const pc=C(kind==='G'?'#3c5a46':'#7d868d');const n=Math.max(1,Math.round(len/posts));for(let i=0;i<=n;i++){const t=len*i/n;G.props.obox(ax+ux*t,az+uz*t,ux,uz,0.04,0.04,y0-0.1,y1+0.05,pc);}
  const m=[(ax+bx)/2,(az+bz)/2];G.props.obox(m[0],m[1],ux,uz,len/2,0.025,y1-0.04,y1+0.02,pc);if(kind==='G')G.props.obox(m[0],m[1],ux,uz,len/2,0.03,y0,y0+0.2,C('#b8b2a6'));
  if(coll)addOBB(m[0],m[1],len/2,0.08,Math.atan2(uz,ux),y0-0.2,y1);}
function siteFence(G,S){
  const f=S.site;const n=f.length/2;const gates=S.gates||[];const sg=polyArea(f)>0?1:-1;
  for(let i=0;i<n;i++){const j=(i+1)%n;const ax=f[i*2],az=f[i*2+1],bx=f[j*2],bz=f[j*2+1];const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);if(len<0.2)continue;const ux=dx/len,uz=dz/len;
    const cut=[];for(const q of gates){const t=(q.p[0]-ax)*ux+(q.p[1]-az)*uz,o=Math.abs(-(q.p[0]-ax)*uz+(q.p[1]-az)*ux);if(o<2.5&&t>-1&&t<len+1)cut.push([t-q.w/2,t+q.w/2,q]);}
    cut.sort((p,q)=>p[0]-q[0]);let s=0;const segs=[];for(const c of cut){if(c[0]>s)segs.push([s,c[0]]);s=Math.max(s,c[1]);}if(s<len)segs.push([s,len]);
    for(const [s0,s1] of segs){if(s1-s0<0.3)continue;const L=s1-s0;const k=Math.max(1,Math.ceil(L/12));for(let q=0;q<k;q++){const t0=s0+L*q/k,t1=s0+L*(q+1)/k;const p=[ax+ux*t0,az+uz*t0],r=[ax+ux*t1,az+uz*t1];
      const y=Math.min(demH(p[0],p[1]),demH(r[0],r[1]));netWall(G,p[0],p[1],r[0],r[1],y,y+(S.fenceH||1.8),'G');}}
    for(const c of cut)gate(G,S,c[2],ax+ux*(c[0]+c[1])/2,az+uz*(c[0]+c[1])/2,ux,uz,(c[1]-c[0])/2,sg);}
}
function gate(G,S,q,x,z,ux,uz,hw,sg){const y=demH(x,z);const pc=C(q.main?'#cfc6b4':'#b9b4aa');
  for(const sd of [-1,1]){const p=[x+ux*sd*(hw+0.35),z+uz*sd*(hw+0.35)];G.props.obox(p[0],p[1],ux,uz,0.35,0.35,y-0.1,y+(q.main?2.0:1.8),pc);G.props.obox(p[0],p[1],ux,uz,0.4,0.4,y+(q.main?2.0:1.8),y+(q.main?2.12:1.9),C('#a69e8f'));addOBB(p[0],p[1],0.35,0.35,Math.atan2(uz,ux),y-0.1,y+2);}
  // sliding grille parked beside the opening (inside)
  const nx=-uz*sg,nz=ux*sg;const gp=[x+ux*(hw+0.35+hw*0.9)+nx*0.6,z+uz*(hw+0.35+hw*0.9)+nz*0.6];G.props.obox(gp[0],gp[1],ux,uz,hw*0.9,0.05,y+0.08,y+1.45,C('#6c757c'));
  for(let k=-4;k<=4;k++){const t=k/4*hw*0.85;G.props.obox(gp[0]+ux*t,gp[1]+uz*t,ux,uz,0.02,0.06,y+0.08,y+1.45,C('#59626a'));}
  G.props.obox(x,z,ux,uz,hw+0.7,0.08,y-0.05,y+0.02,C('#8a8f93'));
  if(q.main){const nm=q.name||S.name;const t=plateTex(nm);const H=Math.min(1.75,0.2*[...nm].length);const pm=new THREE.Mesh(new THREE.PlaneGeometry(0.42,H),new THREE.MeshLambertMaterial({map:t}));
    const sd=q.side||-1;const o=-sg;const p=[x+ux*sd*(hw+0.35)+(-uz)*o*0.37,z+uz*sd*(hw+0.35)+ux*o*0.37];pm.position.set(p[0],y+0.15+H/2+0.05,p[1]);pm.rotation.y=Math.atan2(-uz*o,ux*o);scene.add(pm);
    G.props.obox(p[0]-(-uz)*o*0.01,p[1]-ux*o*0.01,ux,uz,0.25,0.012,y+0.1,y+0.25+H,C('#5a4a38'));}
}
/* ---------- field props ---------- */
function props(G,S){const P=G.props,W=C(CW.white),St=C(CW.steel);
  for(const p of S.props){const [t,x,z,ang]=p;const ux=Math.cos(ang||0),uz=Math.sin(ang||0),vx=-uz,vz=ux;const y=demH(x,z);const L=(a,b)=>[x+ux*a+vx*b,z+uz*a+vz*b];
    if(t==='goal'){const w=(p[4]||(S.kind==='es'?5:7.32))/2,h=p[5]||(S.kind==='es'?2.15:2.44),d=1.8;// opens toward +u
      for(const sd of [-1,1]){const q=L(0,sd*w);P.obox(q[0],q[1],ux,uz,0.06,0.06,y,y+h,W);const r=L(-d,sd*w);P.obox(r[0],r[1],ux,uz,0.04,0.04,y,y+h*0.45,W);const s=L(-d/2,sd*w);P.obox(s[0],s[1],ux,uz,d/2,0.03,y,y+0.05,W);
        G.netW.quad([...[q[0],y+h,q[1]].slice(0)],[r[0],y+h*0.45,r[1]],[r[0],y,r[1]],[q[0],y,q[1]],vx*sd,0,vz*sd,C('#ffffff'),[[0,h/1.6],[d/1.6,h*0.45/1.6],[d/1.6,0],[0,0]]);}
      const c=L(0,0);P.obox(c[0],c[1],ux,uz,0.06,w+0.06,y+h-0.06,y+h+0.06,W);const b=L(-d,0);P.obox(b[0],b[1],ux,uz,0.03,w,y,y+0.05,W);
      const A=L(0,-w),B=L(0,w),Cc=L(-d,w),D=L(-d,-w);G.netW.quad([A[0],y+h,A[1]],[B[0],y+h,B[1]],[Cc[0],y+h*0.45,Cc[1]],[D[0],y+h*0.45,D[1]],0,1,0,C('#ffffff'),[[0,0],[2*w/1.6,0],[2*w/1.6,1.2],[0,1.2]]);
      G.netW.quad([D[0],y+h*0.45,D[1]],[Cc[0],y+h*0.45,Cc[1]],[Cc[0],y,Cc[1]],[D[0],y,D[1]],-ux,0,-uz,C('#ffffff'),[[0,0],[2*w/1.6,0],[2*w/1.6,0.6],[0,0.6]]);
      for(const sd of [-1,1]){const q=L(-0.9,sd*w);addOBB(q[0],q[1],0.9,0.08,ang,y,y+h);}}
    else if(t==='backstop'){const w=p[4]||10,h=p[5]||6;const segs=6;// shallow arc, concave toward +u
      for(let i=0;i<segs;i++){const t0=-1+2*i/segs,t1=-1+2*(i+1)/segs;const a0=L(-w*0.18*(t0*t0),t0*w/2),a1=L(-w*0.18*(t1*t1),t1*w/2);netWall(G,a0[0],a0[1],a1[0],a1[1],y,y+h,'K',2.5);}}
    else if(t==='net'){const [,x0,z0,x1,z1,h]=p;const yy=Math.min(demH(x0,z0),demH(x1,z1));const len=Math.hypot(x1-x0,z1-z0);const k=Math.max(1,Math.ceil(len/10));for(let i=0;i<k;i++){const a=i/k,b=(i+1)/k;netWall(G,x0+(x1-x0)*a,z0+(z1-z0)*a,x0+(x1-x0)*b,z0+(z1-z0)*b,yy,yy+(h||8),'K',5,false);}}
    else if(t==='bars'){const n=p[4]||4;const hs=S.kind==='es'?[0.9,1.1,1.3,1.5,1.7]:[1.6,2.0,2.4];for(let i=0;i<=n;i++){const q=L(i*1.6-n*0.8,0);const hh=hs[Math.min(hs.length-1,Math.max(i-1,0))];P.obox(q[0],q[1],ux,uz,0.05,0.05,y,y+Math.max(hh,hs[Math.min(hs.length-1,i)])+0.1,St);}
      for(let i=0;i<n;i++){const q=L(i*1.6-n*0.8+0.8,0);const hh=hs[Math.min(hs.length-1,i)];P.obox(q[0],q[1],ux,uz,0.8,0.018,y+hh-0.02,y+hh+0.02,C('#c8ccd0'));}}
    else if(t==='chorei'){const q=L(0,0);P.obox(q[0],q[1],ux,uz,1.2,1.8,y+1.1,y+1.25,C('#d9d4c8'));for(const [a,b] of [[-1,-1.6],[1,-1.6],[-1,1.6],[1,1.6]]){const r=L(a,b);P.obox(r[0],r[1],ux,uz,0.06,0.06,y,y+1.1,St);}
      const s=L(-1.6,1.2);stairsGB(P,[],s[0],s[1],ang+Math.PI,y+1.25,y,0.9,C('#cfc8b8'));addOBB(q[0],q[1],1.2,1.8,ang,y+0.9,y+1.25);
      for(let k=-1;k<=1;k++){const f2=L(-4,k*1.6);P.obox(f2[0],f2[1],ux,uz,0.05,0.05,y,y+(k?8:10),C('#e6e6e2'));P.obox(f2[0],f2[1],ux,uz,0.25,0.25,y,y+0.3,C('#bfb9ad'));}}
    else if(t==='sand'){const w=(p[4]||6)/2,d=(p[5]||4)/2;const q=L(0,0);P.obox(q[0],q[1],ux,uz,w,d,y-0.05,y+0.06,C('#d9c49a'),1);for(const [a,b,la,lb] of [[0,-d,w+0.12,0.12],[0,d,w+0.12,0.12],[-w,0,0.12,d],[w,0,0.12,d]]){const r=L(a,b);P.obox(r[0],r[1],ux,uz,la,lb,y-0.05,y+0.25,C('#9b8160'));}}
    else if(t==='hoop'){const q=L(0,0);P.obox(q[0],q[1],ux,uz,0.08,0.08,y,y+3.2,St);const bb=L(0.9,0);P.obox(bb[0],bb[1],ux,uz,0.03,0.9,y+2.8,y+3.85,W);const r=L(1.15,0);P.obox(r[0],r[1],ux,uz,0.23,0.23,y+3.03,y+3.07,C('#e0453a'));const a=L(0.45,0);P.obox(a[0],a[1],ux,uz,0.45,0.05,y+3.1,y+3.18,St);addOBB(q[0],q[1],0.12,0.12,ang,y,y+3);}
    else if(t==='jungle'){const n=4,s=0.9;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const q=L(i*s-n*s/2,j*s-n*s/2);P.obox(q[0],q[1],ux,uz,0.025,0.025,y,y+n*s,C(['#d9453a','#2f7fd0','#f0c430','#3fa35a'][(i+j)%4]));}
      for(let k=1;k<=n;k++)for(let i=0;i<=n;i++){const q=L(0,i*s-n*s/2);P.obox(q[0],q[1],ux,uz,n*s/2,0.02,y+k*s-0.02,y+k*s+0.02,C('#d9453a'));const r=L(i*s-n*s/2,0);P.obox(r[0],r[1],ux,uz,0.02,n*s/2,y+k*s-0.02,y+k*s+0.02,C('#2f7fd0'));}addOBB(L(0,0)[0],L(0,0)[1],n*s/2,n*s/2,ang,y,y+n*s);}
    else if(t==='climb'){for(let i=0;i<6;i++){const q=L(i*0.7-1.75,0);P.obox(q[0],q[1],ux,uz,0.025,0.025,y,y+4.5,C('#c9cdd1'));}const q=L(0,0);P.obox(q[0],q[1],ux,uz,2.0,0.05,y+4.5,y+4.6,St);}
    else if(t==='tire'){for(let i=0;i<(p[4]||8);i++){const q=L(i*0.85,0);P.obox(q[0],q[1],ux,uz,0.35,0.35,y-0.2,y+0.35,C(['#2d2d2d','#d94a3a','#2f7fd0','#f0c430'][i%4]));}}
    else if(t==='tnet'){const w=p[4]||6.4;const A=L(0,-w),B=L(0,w);netWall(G,A[0],A[1],B[0],B[1],y,y+1.07,'W',w,false);for(const sd of [-1,1]){const q=L(0,sd*w);P.obox(q[0],q[1],ux,uz,0.05,0.05,y,y+1.07,St);}}
    else if(t==='bench'){const q=L(0,0);P.obox(q[0],q[1],ux,uz,1.0,0.2,y+0.4,y+0.45,C('#8a6a48'));for(const a of [-0.85,0.85]){const r=L(a,0);P.obox(r[0],r[1],ux,uz,0.04,0.18,y,y+0.4,St);}}
    else if(t==='shed'){const w=(p[4]||4)/2,d=(p[5]||2.5)/2;const q=L(0,0);P.obox(q[0],q[1],ux,uz,w,d,y,y+2.3,C('#d6d2c6'));P.obox(q[0],q[1],ux,uz,w+0.15,d+0.15,y+2.3,y+2.45,C('#5f6b78'));addOBB(q[0],q[1],w,d,ang,y,y+2.4);}
    else if(t==='hyaku'){const q=L(0,0);for(const [a,b] of [[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]]){const r=L(a,b);P.obox(r[0],r[1],ux,uz,0.03,0.03,y,y+1.2,W);}P.obox(q[0],q[1],ux,uz,0.35,0.3,y+1.2,y+1.85,W);P.obox(q[0],q[1],ux,uz,0.42,0.36,y+1.85,y+1.95,W);}
  }}
/* ---------- trees ---------- */
function trees(G,S){if(!S.trees||!S.trees.length)return;
  const inR=(x,z,R,m)=>{const dx=x-R.c[0],dz=z-R.c[1],c=Math.cos(R.ang),s=Math.sin(R.ang);return Math.abs(dx*c+dz*s)<R.hu+m&&Math.abs(-dx*s+dz*c)<R.hv+m;};
  S.trees=S.trees.filter(t=>!(S.gyms||[]).some(R=>inR(t[0],t[1],R,2))&&!(S.pools||[]).some(R=>inR(t[0],t[1],R,(R.m||2.2)+1.5))&&!S.blds.some(B=>inPolyF(t[0],t[1],B.f))&&!(S.gates||[]).some(q=>Math.hypot(t[0]-q.p[0],t[1]-q.p[1])<q.w/2+3.5));if(!S.trees.length)return;const dm=new THREE.Object3D(),cc=new THREE.Color();const n=S.trees.length;
  const tk=new THREE.InstancedMesh(TRUNK,MAT.trunk,n),cr=new THREE.InstancedMesh(CROWN,MAT.crown,n);
  S.trees.forEach((t,i)=>{const [x,z,s,k]=t;const y=demH(x,z);const sakura=k===1;dm.rotation.set(0,(i*1.7)%6.28,0);dm.position.set(x,y-0.2,z);dm.scale.set(s*2.2,s*(sakura?2.6:3.6),s*2.2);dm.updateMatrix();tk.setMatrixAt(i,dm.matrix);
    dm.position.set(x,y+s*(sakura?4.2:5.4),z);dm.scale.set(s*(sakura?4.4:3.2),s*(sakura?2.4:3.6),s*(sakura?4.4:3.2));dm.updateMatrix();cr.setMatrixAt(i,dm.matrix);cr.setColorAt(i,cc.set(sakura?['#5f8f45','#6a9a4c','#58873f'][i%3]:['#3f7f3c','#4a8a42','#38703a'][i%3]));
    addOBB(x,z,0.3,0.3,0,y,y+2.5);});
  tk.castShadow=cr.castShadow=true;cr.receiveShadow=true;tk.computeBoundingSphere();cr.computeBoundingSphere();scene.add(tk);scene.add(cr);G.far.push(tk,cr);}
/* ---------- build one school ---------- */
function buildSchoolSite(S){
  const P=PLACES.find(p=>p.key===S.place);const roofMat=P?photoMat([P],'roof'):MAT.top;
  const G={facA:new GB(),facB:new GB(),tops:new GB(),proof:new GB(),inn:new GB(),glass:new GB(),netG:new GB(),netK:new GB(),netW:new GB(),props:new GB(),plates:new GB(),desks:[],far:[],near:[]};
  for(const W of S.wings||[])S.blds[W.b].wing=W;
  for(const B of S.blds)block(G,B);
  for(const W of S.wings||[])wing(G,W,S.blds[W.b],S);
  for(const Y of S.gyms||[])gym(G,Y,S);
  for(const Q of S.pools||[])pool(G,Q,S);
  if(S.site)siteFence(G,S);props(G,S);trees(G,S);
  const M_=mats();
  pushMesh(G.facA,M_.facA,G.far);pushMesh(G.facB,M_.facB,G.far);pushMesh(G.tops,MAT.top,G.far);pushMesh(G.proof,roofMat,G.far);
  pushMesh(G.glass,GLASSMAT,G.far,false,3);pushMesh(G.netG,M_.netG,G.near,false);pushMesh(G.netK,M_.netK,G.near,false);pushMesh(G.netW,M_.netW,G.near,false);
  pushMesh(G.props,MAT.top,G.near);pushMesh(G.inn,UGMAT,G.near,false);pushMesh(G.plates,M_.plate,G.near,false);
  if(G.desks.length){const dm=new THREE.Object3D();const im=new THREE.InstancedMesh(DESKG,M('#c49a6c'),G.desks.length);G.desks.forEach((d,i)=>{dm.position.set(d[0],d[1],d[2]);dm.rotation.set(0,-d[3],0);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});im.computeBoundingSphere();scene.add(im);G.near.push(im);}
  TIERS.push({x:S.c[0],z:S.c[1],near:G.near,on:true});S._near=G.near;S._far=G.far;
  landmark(S.name,S.en,S.c[0],S.c[1],S.r||120,{travel:true,y:demH(S.c[0],S.c[1])+28});
}
function tierUpdate(){const p=camera.position;for(const t of TIERS){const on=Math.hypot(p.x-t.x,p.z-t.z)<NEAR;if(on!==t.on){t.on=on;for(const m of t.near)m.visible=on;}}}
function build(){mats();for(const S of SCH){try{buildSchoolSite(S);}catch(e){console.error('school',S.name,e);}}
  // an invisible, never-culled helper whose onBeforeRender runs every frame: it switches interiors/props by distance
  const hook=new THREE.Mesh(new THREE.PlaneGeometry(0.01,0.01),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));hook.frustumCulled=false;hook.renderOrder=-10;hook.onBeforeRender=tierUpdate;scene.add(hook);}
ST_CUSTOM['学校8校']={lines:new Set(),build};
})();

/* ================= 湘南台駅 (小田急・相鉄・ブルーライン) =================
   Ground: 小田急 2 side platforms (2面2線) under one long glass roof, as in the aerial photo.
   B1: one east–west concourse under the whole station (free passage on the north side, the three paid areas
       side by side: 相鉄 west, 小田急 under its tracks, ブルーライン east), eight street exits at the OSM entrance points.
   B2: ブルーライン island platform. B3: 相鉄いずみ野線 island platform (OSM puts it one level below the subway).
   Frame F: origin on the 小田急 centre line at the station, +a ≈ east along the 相鉄/地下鉄 axis, +b ≈ south. */
(()=>{
const NAME='湘南台';const O=[-1895.2,-6385.1],ANG=Math.atan2(-0.261,0.965);
LINE_EXT.izm=170;                       // tunnel tail west of the 相鉄 terminal
ST_S['izm|湘南台']=166.7;ST_S['blu|湘南台']=58;
PROF_ADJ.push({key:'izm',s0:0,s1:290,y:11.9,blend:420},{key:'blu',s0:0,s1:175,y:18.3,blend:320});
ST_TRACKS['izm|湘南台']=[-5.8,5.8];ST_TRACKS['blu|湘南台']=[-5.4,5.4];ST_TRACKS['izm|湘南台|fixed']=1;ST_TRACKS['blu|湘南台|fixed']=1;
LANE_ADJ.push({key:'izm',s0:0,s1:285,lo:-5.8,hi:5.8,blend:140},{key:'blu',s0:0,s1:172,lo:-5.4,hi:5.4,blend:120});
{const F=stFrame(O[0],O[1],ANG);BLD_CLEAR.push([O[0],O[1],ANG,11.5,104]);const c=F.W(-6,7);PLAT_CLEAR.push([c[0],c[1],ANG,135,16],[O[0],O[1],ANG,12,110]);
  for(const [x,z,r] of [[-1623.2,-6585.0,19],[-1609.2,-6547.5,13]])BLD_CLEAR.push([x,z,0,r,r]);}
const ENTS=[ // top of the stairs at street level (OSM railway=subway_entrance), direction the stairs go down, exit name
  {a:-53.2,b:-13.9,da:-1,db:0,name:'西口',n:'W1'},{a:-42.2,b:46.1,da:0,db:-1,name:'西口',n:'W2'},{a:-159.3,b:4.3,da:1,db:0,name:'西口',n:'W3'},{a:-158.3,b:19.6,da:1,db:0,name:'西口',n:'W4'},
  {a:35.2,b:-33.2,da:0,db:1,name:'東口',n:'E1'},{a:155.7,b:0.8,da:-1,db:0,name:'東口',n:'E2'},{a:45.0,b:64.6,da:0,db:-1,name:'東口',n:'E3'},{a:85.5,b:57.4,da:0,db:-1,name:'東口',n:'E4'}];
const H_A0=-145,H_A1=140,H_B0=-10,H_B1=22; // B1 hall
function build(){
  const F=stFrame(O[0],O[1],ANG);const odn=LINES.odn,izm=LINES.izm,blu=LINES.blu;
  // east of the station the two tunnels run side by side for ~800 m: keep at least 8.2 m between the double tracks
  {const o=blu.path.offs;for(let i=0;i<o.length;i++){const ss=i*10;if(ss<170||ss>1000)continue;const p=blu.path.at(ss);const q=izm.path.near(p.x,p.z);const zp=izm.path.at(q.s);
    const sg=(zp.x-p.x)*(-p.tz)+(zp.z-p.z)*p.tx;const need=Math.max(0,8.2+Math.min(0,sg))*smooth(170,230,ss);if(sg<0&&need>0)o[i]=[o[i][0]+need,o[i][1]+need];}}
  const g0=demH(O[0],O[1]);const B1=g0-6.6,B1c=B1+3.9;const B2t=blu.path.py(58)+1.1,B3t=izm.path.py(166.7)+1.1;
  const gb=new GB(),colls=[],inn=new GB(),out=new GB();inn.glass=new GB();
  const TILE=C_('#d9d4c9'),TILE2=C_('#c9c3b6'),WALL=C_('#eeebe4'),CEIL=C_('#f2f1ec'),DARK=C_('#3a3f45'),PAID=C_('#e3e8ec'),ODA=C_('#1a5fb4'),SOT=C_('#1d3c8f'),BLU=C_('#0072bc');
  /* ---------- ground: 小田急 platforms + glass roof ---------- */
  const sC=odn.stByName.get(NAME).s;const sA=sC-100,sB=sC+100;const top=odn.path.py(sC)+1.1;
  const stairTop=sC-2+0.0,stairRun=Math.ceil((top-B1)/0.28)*0.42;const h0=sC-2-stairRun-0.4,h1=sC-1.6; // opening in s
  const pf=[];
  for(const sd of [-1,1]){const inner=sd*3.8,outer=sd*9.4;
    const pieces=[[sA,h0,inner,outer],[h1,sB,inner,outer],[h0,h1,inner,inner+sd*1.05]];
    for(const [s0,s1,o0,o1] of pieces){const poly=platformAlong(gb,colls,odn,s0,s1,o0,o1,top);const b=addPoly(poly,top-1.2,top);b.tag=0;b.plat=true;}
    const rp=[];for(const [s,o] of [[sA,inner],[sB,inner],[sB,outer],[sA,outer]]){const p=odn.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,top,odn,false,false);
    // stair down to B1 (descending towards smaller s = south) + escalator, in the opening
    const p=odn.path.at(stairTop,sd*6.4);const ang=Math.atan2(-p.tz,-p.tx);const run=stairsGB(inn,colls,p.x,p.z,ang,top,B1,2.6);
    {const q=odn.path.at(stairTop,sd*8.55);const Fe=stFrame(q.x,q.z,ang);escalatorVis(inn,Fe,0,0,1,top,B1,1.0);}
    // shaft walls (inner faces) from B1 up to the platform deck, railing on the deck around the opening
    const sm=(h0+h1)/2,pm=odn.path.at(sm,sd*7.2);const Fs=stFrame(pm.x,pm.z,Math.atan2(pm.tz,pm.tx));const hl=(h1-h0)/2;
    roomShell(inn,Fs,-hl,hl,-2.2,2.2,B1,top-0.02,WALL,null,null,{wallMask:4|8|16|32});
    regZone(Fs,-hl,hl,-2.2,2.2,B1-0.5,top+4,NAME,odn,B1,null,false);terrainHole(pm.x,pm.z,Fs.ang,hl,2.2);
    for(const [a0,a1,b0,b1] of [[-hl,hl,-sd*2.2-0.05*sd,-sd*2.2],[-hl,-hl+0.06,-2.2,2.2]]){const c=Fs.W((a0+a1)/2,(b0+b1)/2);inn.obox(c[0],c[1],Fs.ux,Fs.uz,Math.abs(a1-a0)/2+0.03,Math.abs(b1-b0)/2+0.03,top,top+1.1,C_('#b8c0c6'));colls.push(addOBB(c[0],c[1],Math.abs(a1-a0)/2+0.03,Math.abs(b1-b0)/2+0.03,Fs.ang,top,top+1.1));}
    // outer fence, benches, signs
    for(let s=sA;s<sB;s+=10){const a=odn.path.at(s+5,outer-sd*0.1);gb.obox(a.x,a.z,a.tx,a.tz,5,0.05,top,top+1.2,C_('#8e979e'));colls.push(addOBB(a.x,a.z,5,0.06,Math.atan2(a.tz,a.tx),top,top+1.2));}
    platformDressing(gb,colls,odn,sA,sB,sd*7.6,top,{every:30,ph:4.4,pc:'#d8dde1'});
    for(const s of [sA+30,sA+90,sC+40,sB-25]){const q=odn.path.at(s,sd*7.0);signBoard(q.x,top+2.6,q.z,Math.atan2(q.tz,q.tx),1.9,0.48,'湘南台','しょうなんだい  Shōnandai  OE 09','#1a5fb4');}
  }
  // one long glass roof over both platforms and tracks, steel frame
  {const roofY=top+5.2;const glassM=new THREE.MeshLambertMaterial({color:'#9fc3d6',transparent:true,opacity:0.45,side:THREE.DoubleSide,depthWrite:false});const rg=new GB();
    for(let s=sA-4;s<sB+4;s+=4){const a=odn.path.at(s,-10.6),b=odn.path.at(s,10.6),c=odn.path.at(s+4,10.6),d=odn.path.at(s+4,-10.6);const bow=0.9;
      const mid=(p,q,y)=>[(p.x+q.x)/2,y,(p.z+q.z)/2];rg.quad([a.x,roofY,a.z],[d.x,roofY,d.z],mid(d,c,roofY+bow),mid(a,b,roofY+bow),0,1,0,C_('#ffffff'));rg.quad(mid(a,b,roofY+bow),mid(d,c,roofY+bow),[c.x,roofY,c.z],[b.x,roofY,b.z],0,1,0,C_('#ffffff'));}
    const gm=new THREE.Mesh(rg.geo(),glassM);gm.renderOrder=2;scene.add(gm);
    for(let s=sA-4;s<=sB+4;s+=8){const a=odn.path.at(s,0);gb.obox(a.x,a.z,-a.tz,a.tx,10.8,0.12,roofY-0.1,roofY+0.95,C_('#6f7a84'));}
    for(const o of [-10.6,0,10.6]){for(let s=sA-4;s<sB+4;s+=10){const a=odn.path.at(s+5,o);gb.obox(a.x,a.z,a.tx,a.tz,5,0.12,roofY-0.15+(o===0?0.9:0),roofY+(o===0?1.0:0.1),C_('#6f7a84'));}}
    for(const sd of [-1,1])for(let s=sA+6;s<sB;s+=16){if(Math.abs(s-(h0+h1)/2)<10)continue;const a=odn.path.at(s,sd*8.9);gb.obox(a.x,a.z,a.tx,a.tz,0.22,0.22,top,roofY,C_('#7c8790'));colls.push(addOBB(a.x,a.z,0.22,0.22,0,top,roofY));}}
  /* ---------- B1 concourse ---------- */
  roomShell(inn,F,H_A0,H_A1,H_B0,H_B1,B1,B1c,WALL,null,CEIL);
  const holes=[];const SOT_A=-40,BLU_A=108;const sotRun=Math.ceil((B1-B3t)/0.28)*0.42,bluRun=Math.ceil((B1-B2t)/0.28)*0.42;
  holes.push([SOT_A-sotRun-0.6,SOT_A+0.2,7.1-1.7,7.1+3.6],[BLU_A-0.2,BLU_A+bluRun+0.6,12.6-1.6,12.6+3.4]);
  slabWithHoles(inn,colls,F,H_A0,H_A1,H_B0,H_B1,B1,0.4,holes,TILE,null);
  // floor pattern: darker guide band along the free passage
  {const c=F.W((H_A0+H_A1)/2,-6);inn.obox(c[0],c[1],F.ux,F.uz,(H_A1-H_A0)/2,0.4,B1,B1+0.01,C_('#f2d33c'),1);}
  const EG=ENTS.map(e=>{const tw=F.W(e.a,e.b);e.gy=demH(tw[0],tw[1])+0.05;e.run=Math.ceil((e.gy-B1)/0.28)*0.42;e.ba=e.a+e.da*e.run;e.bb=e.b+e.db*e.run;
    if(e.bb<H_B0){e.cor='b';e.side=0;}else if(e.bb>H_B1){e.cor='b';e.side=1;}else if(e.ba<H_A0){e.cor='a';e.side=2;}else{e.cor='a';e.side=3;}
    return e.cor==='b'?[e.side,e.ba-2,e.ba+2]:[e.side,e.bb-2,e.bb+2];});
  rectWalls(colls,F,H_A0,H_A1,H_B0,H_B1,B1,B1c,EG);
  // pillars in the free areas
  for(let a=H_A0+10;a<H_A1-5;a+=12)for(const b of [-6,18]){const c=F.W(a,b);if(holes.some(h=>a>h[0]-1&&a<h[1]+1&&b>h[2]-1&&b<h[3]+1))continue;inn.obox(c[0],c[1],F.ux,F.uz,0.45,0.45,B1,B1c,C_('#e1ddd4'));colls.push(addOBB(c[0],c[1],0.45,0.45,F.ang,B1,B1c));}
  // ceiling lights
  {const lg=new GB();for(let a=H_A0+4;a<H_A1;a+=6)for(const b of [-6,6,18]){const c=F.W(a,b);lg.obox(c[0],c[1],F.ux,F.uz,1.5,0.18,B1c-0.06,B1c-0.01,C_('#ffffff'),2);}scene.add(new THREE.Mesh(lg.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));}
  // paid areas: [a0,a1, gate a0, gate a1, colour, label, sub]
  const PAIDS=[[-110,-20,-72,-52,'#1d3c8f','相鉄線','いずみ野線  Sotetsu Line'],[-14,14,-9,9,'#1a5fb4','小田急線','江ノ島線  Odakyu Line'],[95,135,100,120,'#0072bc','ブルーライン','横浜市営地下鉄  Blue Line']];
  for(const [a0,a1,g0a,g1a,col,lbl,sub] of PAIDS){
    const c=F.W((a0+a1)/2,6);inn.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2,8,B1,B1+0.012,C_('#e7e2d8'),1);
    partition(inn,colls,F,a0,-2,g0a-0.4,-2,B1);partition(inn,colls,F,g1a+0.4,-2,a1,-2,B1);partition(inn,colls,F,a0,14,a1,14,B1);partition(inn,colls,F,a0,-2,a0,14,B1);partition(inn,colls,F,a1,-2,a1,14,B1);
    const gc=F.W((g0a+g1a)/2,-2);gatesGB(inn,colls,gc[0],gc[1],F.ux,F.uz,g1a-g0a,B1);
    const mc=F.W(g0a-4,-8.6);machinesGB(inn,colls,mc[0],mc[1],F.ux,F.uz,4,B1);
    const sb=F.W((g0a+g1a)/2,-2.2);signBoard(sb[0],B1+3.2,sb[1],ANG,4.2,1.0,lbl,sub,col,true);
    // coloured band over the gates
    const bc=F.W((g0a+g1a)/2,-2.05);inn.obox(bc[0],bc[1],F.ux,F.uz,(g1a-g0a)/2+0.6,0.08,B1+2.65,B1+2.95,C_(col));}
  // exit signs over the free passage
  for(const [a,t] of [[-120,'← 西口  West'],[-30,'← 西口　東口 →'],[30,'← 西口　東口 →'],[125,'東口  East →']]){const c=F.W(a,-6);signBoard(c[0],B1+3.25,c[1],ANG,3.4,0.6,t,'','#f2d33c',true);}
  // a few kiosks / shops along the south wall
  for(const [a,w,c1,t] of [[-128,8,'#c8432f','ベーカリー'],[-2,6,'#2f8f4e','コンビニ'],[30,9,'#e8902f','カフェ'],[70,7,'#7a3e9d','花屋']]){const c=F.W(a,H_B1-2.2);inn.obox(c[0],c[1],F.ux,F.uz,w/2,2.0,B1,B1+2.8,C_('#f4efe6'));inn.obox(c[0],c[1],F.ux,F.uz,w/2+0.1,2.1,B1+2.8,B1+3.3,C_(c1));colls.push(addOBB(c[0],c[1],w/2,2.0,ANG,B1,B1+2.8));const s2=F.W(a,H_B1-4.25);signBoard(s2[0],B1+3.05,s2[1],ANG,Math.min(w-1,4),0.42,t,'',c1,true,false);}
  /* ---------- 相鉄 stairs B1 → B3, ブルーライン stairs B1 → B2 ---------- */
  stairDir(inn,colls,F,SOT_A,7.1,-1,0,B1,B3t,2.8);escalatorVis(inn,stFrame(...F.W(SOT_A,9.6),ANG+Math.PI),0,0,1,B1,B3t,1.0);
  {const s0=SOT_A-sotRun-0.6,s1=SOT_A+0.2;roomShell(inn,F,s0,s1,7.1-1.7,7.1+3.6,B3t+4.3,B1-0.4,WALL,null,null);}
  stairDir(inn,colls,F,BLU_A,12.6,1,0,B1,B2t,2.6);escalatorVis(inn,stFrame(...F.W(BLU_A,15.0),ANG),0,0,1,B1,B2t,1.0);
  /* ---------- B2 ブルーライン ---------- */
  {const s0=4,s1=112;const pt=B2t;const fl=blu.path.py(58)-0.3;
    roomShell(inn,F,52,178,4,24,fl,B2t+4.3,C_('#dfe6ec'),null,CEIL);
    const f2=flatPolyRect(F,52,178,4,24);const fb=addPoly(f2,fl-0.4,fl);fb.tag=0;inn.obox(...F.W(115,14),F.ux,F.uz,63,10,fl-0.3,fl,C_('#6f6a63'),1);
    for(const sd of [-1,1]){const poly=platformAlong(inn,colls,blu,s0,s1,sd*3.85,0,pt);const b=addPoly(poly,pt-1.2,pt);b.tag=0;b.plat=true;}
    const rp=[];for(const [s,o] of [[s0,-3.85],[s1,-3.85],[s1,3.85],[s0,3.85]]){const p=blu.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,pt,blu,true,false);
    platformDressing(inn,colls,blu,s0,s1,0,pt,{every:18,ph:4.2,pc:'#e6ebef'});
    for(const s of [20,60,95]){const q=blu.path.at(s,0);signBoard(q.x,pt+2.7,q.z,Math.atan2(q.tz,q.tx),2.2,0.55,'湘南台','しょうなんだい  Shōnandai  B 01','#0072bc');}
    rectWalls(colls,F,52,178,4,24,fl,B2t+4.3);
    for(const sd of [-1,1]){const c=F.W(sd>0?178+60:52-30,14);inn.obox(c[0],c[1],F.ux,F.uz,sd>0?60:30,10,fl-0.3,B2t+4.3,DARK,2|4|8);}}
  /* ---------- B3 相鉄 ---------- */
  {const s0=166.7-113,s1=166.7+113;const pt=B3t;const fl=izm.path.py(166.7)-0.3;
    roomShell(inn,F,-133,121,-1,15.2,fl,B3t+4.3,C_('#e4e6ea'),null,CEIL);inn.obox(...F.W(-6,7.1),F.ux,F.uz,127,8.1,fl-0.3,fl,C_('#6f6a63'),1);
    for(const sd of [-1,1]){const poly=platformAlong(inn,colls,izm,s0,s1,sd*4.25,0,pt);const b=addPoly(poly,pt-1.2,pt);b.tag=0;b.plat=true;}
    const rp=[];for(const [s,o] of [[s0,-4.25],[s1,-4.25],[s1,4.25],[s0,4.25]]){const p=izm.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,pt,izm,true,false);
    platformDressing(inn,colls,izm,s0,s1,0,pt,{every:20,ph:4.2,pc:'#e2e5ea'});
    for(const s of [s0+25,166.7+30,s1-25]){const q=izm.path.at(s,0);signBoard(q.x,pt+2.7,q.z,Math.atan2(q.tz,q.tx),2.2,0.55,'湘南台','しょうなんだい  Shōnandai  SO 37','#1d3c8f');}
    rectWalls(colls,F,-133,121,-1,15.2,fl,B3t+4.3);
    const c=F.W(121+80,7.1);inn.obox(c[0],c[1],F.ux,F.uz,80,8.1,fl-0.3,B3t+4.3,DARK,2|4|8);const c2=F.W(-133-25,7.1);inn.obox(c2[0],c2[1],F.ux,F.uz,25,8.1,fl-0.3,B3t+4.3,DARK,2|4|8);}
  /* ---------- the one zone that holds all three levels ---------- */
  const Z=regZone(F,-150,182,-12,26,B3t-1.1-0.7,B1c+0.4,NAME,izm,B1,null);Z.floorC=B1;
  /* ---------- street exits ---------- */
  for(const e of ENTS){const tw=F.W(e.a,e.b);const gy0=e.gy,run=e.run,ba=e.ba,bb=e.bb;
    stairDir(inn,colls,F,e.a,e.b,e.da,e.db,gy0,B1,2.8);
    const sa0=Math.min(e.a,ba)-(e.da?0:1.6),sa1=Math.max(e.a,ba)+(e.da?0:1.6),sb0=Math.min(e.b,bb)-(e.db?0:1.6),sb1=Math.max(e.b,bb)+(e.db?0:1.6);
    roomShell(inn,F,sa0,sa1,sb0,sb1,B1,gy0-0.05,WALL,null,null);terrainHole(...F.W((sa0+sa1)/2,(sb0+sb1)/2),ANG,(sa1-sa0)/2+0.15,(sb1-sb0)/2+0.15);
    regZone(F,sa0-0.2,sa1+0.2,sb0-0.2,sb1+0.2,B1-0.5,gy0+5,NAME,izm,B1,null);
    {const fb=addPoly(flatPolyRect(F,sa0,sa1,sb0,sb1),B1-0.4,B1);fb.tag=0;const c=F.W((sa0+sa1)/2,(sb0+sb1)/2);inn.obox(c[0],c[1],F.ux,F.uz,(sa1-sa0)/2,(sb1-sb0)/2,B1-0.05,B1,TILE,1);}
    // corridor from the foot of the stairs to the hall
    let c0a,c1a,c0b,c1b,wsGap;
    if(e.cor==='b'){c0a=ba-2;c1a=ba+2;if(e.side===0){c0b=sb1;c1b=H_B0;wsGap=[1,ba-2,ba+2];}else{c0b=H_B1;c1b=sb0;wsGap=[0,ba-2,ba+2];}}
    else{c0b=bb-2;c1b=bb+2;if(e.side===2){c0a=sa1;c1a=H_A0;wsGap=[3,bb-2,bb+2];}else{c0a=H_A1;c1a=sa0;wsGap=[2,bb-2,bb+2];}}
    if(c1a-c0a>0.2&&c1b-c0b>0.2){roomShell(inn,F,c0a,c1a,c0b,c1b,B1,B1c,WALL,TILE,CEIL);regZone(F,c0a,c1a,c0b,c1b,B1-0.5,B1c+0.4,NAME,izm,B1,null);
      const fb=addPoly(flatPolyRect(F,c0a,c1a,c0b,c1b),B1-0.4,B1);fb.tag=0;
      rectWalls(colls,F,c0a,c1a,c0b,c1b,B1,B1c,e.cor==='b'?[[0,-1e9,1e9],[1,-1e9,1e9]]:[[2,-1e9,1e9],[3,-1e9,1e9]]);}
    // well walls: the street end is open, and the side the corridor leaves from
    const topSide=e.da<0?3:e.da>0?2:e.db>0?0:1;
    rectWalls(colls,F,sa0,sa1,sb0,sb1,B1,gy0+1.1,[[topSide,-1e9,1e9],wsGap]);
    // street-level entrance: parapet walls, roof, sign
    const ang=ANG+Math.atan2(e.db,e.da);const c=Math.cos(ang),s=Math.sin(ang);const L=Math.min(run,6.5);
    for(const sd of [-1,1]){const x=tw[0]+c*L/2-s*sd*1.65,z=tw[1]+s*L/2+c*sd*1.65;out.obox(x,z,c,s,L/2+0.2,0.15,gy0-0.4,gy0+1.1,C_('#c9ced3'));}
    {const x=tw[0]+c*L*0.55,z=tw[1]+s*L*0.55;out.obox(x,z,c,s,L*0.55+0.4,1.95,gy0+2.75,gy0+2.95,C_('#dfe3e6'));out.obox(x,z,c,s,L*0.55+0.4,1.98,gy0+2.6,gy0+2.75,C_('#1a5fb4'));
      for(const sd of [-1,1])for(const f2 of [0.05,1.05]){const xx=tw[0]+c*L*f2-s*sd*1.7,zz=tw[1]+s*L*f2+c*sd*1.7;out.obox(xx,zz,c,s,0.06,0.06,gy0,gy0+2.75,C_('#8e979e'));}
      signBoard(tw[0]-c*0.5,gy0+3.55,tw[1]-s*0.5,ang+Math.PI/2,3.0,0.75,'湘南台駅 '+e.name,'小田急線・相鉄線・ブルーライン','#1a5fb4');}
  }
  for(let i=LM.length-1;i>=0;i--)if(LM[i].name==='湘南台文化センター')LM.splice(i,1);
  /* ---------- 湘南台文化センター: the two spheres (planetarium & theatre), positions from the aerial photo ---------- */
  {const sm=new THREE.MeshStandardMaterial({color:'#e9edf0',metalness:0.55,roughness:0.32});
    for(const [x,z,r,k] of [[-1623.2,-6585.0,17.5,0.62],[-1609.2,-6547.5,11.0,0.55]]){const y=demH(x,z);const m=new THREE.Mesh(new THREE.SphereGeometry(r,48,32,0,Math.PI*2,0,Math.PI*(0.5+k*0.5)),sm);m.position.set(x,y+r*k,z);m.castShadow=m.receiveShadow=true;scene.add(m);
      addOBB(x,z,r*0.75,r*0.75,0,y,y+r*(1+k));const rim=new THREE.Mesh(new THREE.CylinderGeometry(r*0.82,r*0.86,1.2,40),M('#b9bec2'));rim.position.set(x,y+0.6,z);scene.add(rim);}
    landmark('湘南台文化センター','Shōnandai Cultural Center',-1617,-6568,45,{travel:true,y:demH(-1617,-6568)+40});}
  for(const [g,mat] of [[gb,MAT.top],[out,MAT.top]])if(!g.empty){const m=new THREE.Mesh(g.geo(),mat);m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  if(!inn.empty){const m=new THREE.Mesh(inn.geo(),UGMAT);m.receiveShadow=true;scene.add(m);}
  if(!inn.glass.empty){const m=new THREE.Mesh(inn.glass.geo(),GLASSMAT);m.renderOrder=3;scene.add(m);}
  addLabel('湘南台','小田急・相鉄・ブルーライン',O[0],B1+2.9,O[1]-8,'st','#1a5fb4',140,0.5);
}
ST_CUSTOM[NAME]={lines:new Set(['odn','izm','blu']),build};
})();
/* ================= 戸塚駅 (JR東日本・横浜市営地下鉄ブルーライン) =================
   From Wikipedia (駅構造), the Yokohama subway floor map (構内図) and OSM:
   - JR: ground station, 2 island platforms / 4 tracks, directional pairing (方向別) so the
     東海道線 and 横須賀線 share each island: 1 横須賀線上り | 2 東海道線上り ‖ 3 東海道線下り | 4 横須賀線下り.
     The 東海道貨物線 runs past the west side. Two gates: the 橋上改札 (bridge-level station building with the
     east–west free passage and the pedestrian decks to トツカーナ (west) and the 東口 bus terminal / ラピス (east)),
     and the 地下改札 on the B1 free passage under the tracks.
   - ブルーライン (B06): B1 地下自由通路 (east–west, under the JR tracks, JR 地下改札 on its south side, exits 1–6 and
     the west connection), B2 gate concourse, B3 island platform under the 東口 bus terminal / ラピス戸塚2.
   Frames: FJ on the JR line at the station (+a north along the tracks, +b east = lane offset);
           FB on the subway at the stop (+a east, +b south). */
(()=>{
const NAME='戸塚';
const SJ=17500,SB=7466;
ST_S['jr|戸塚']=SJ;ST_S['blu|戸塚']=SB;
LANE_ADJ.push({key:'jr',s0:17330,s1:17665,lo:-1.35,hi:3.1,blend:150},{key:'blu',s0:7396,s1:7536,lo:-5.8,hi:5.8,blend:150});
PROF_ADJ.push({key:'blu',s0:7392,s1:7540,y:-5.5,blend:400});
BLD_CLEAR.push([4245.5,-6852.2,0,3,3],[4276.2,-6884.6,0,2,2],[4198.9,-6904.5,0,2,2]);   // PLATEAU: the old station-building block over the tracks, a stair hood (rebuilt by hand)
PLAT_CLEAR.push([4253,-6860,0,16,16]);                               // OSM JR platforms (rebuilt along the real tracks)
// OSM tracks that are not game lines (横須賀線 1・4番線), world coordinates
const T1=[[4328.3,-6538.9],[4315.8,-6586.8],[4301.6,-6637.9],[4287.3,-6683.8],[4269.9,-6742.0],[4248.6,-6814.5],[4242.1,-6838.6],[4234.2,-6868.3],[4220.0,-6937.2],[4206.4,-7017.0]];
const T4=[[4325.7,-6598.6],[4305.0,-6708.2],[4291.6,-6772.4],[4283.7,-6808.9],[4273.5,-6846.9],[4257.3,-6906.8],[4233.6,-6983.2],[4223.9,-7022.0],[4219.3,-7048.1]];
/* ---------- small kit ---------- */
const FONT='"Hiragino Sans","Noto Sans JP","M PLUS Rounded 1c",sans-serif';
const TEXC=new Map(),MATC=new Map();
function canvasTex(key,w,h,draw){let t=TEXC.get(key);if(t)return t;const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;TEXC.set(key,t);return t;}
function texMat(t){let m=MATC.get(t);if(!m){m=new THREE.MeshBasicMaterial({map:t});MATC.set(t,m);}return m;}
const B=(gb,F,a0,a1,b0,b1,y0,y1,col,faces=63)=>{const c=F.W((a0+a1)/2,(b0+b1)/2);gb.obox(c[0],c[1],F.ux,F.uz,Math.abs(a1-a0)/2,Math.abs(b1-b0)/2,y0,y1,col,faces);};
const K=(colls,F,a0,a1,b0,b1,y0,y1)=>{const c=F.W((a0+a1)/2,(b0+b1)/2);const o=addOBB(c[0],c[1],Math.max(0.05,Math.abs(a1-a0)/2),Math.max(0.05,Math.abs(b1-b0)/2),F.ang,y0,y1);colls.push(o);return o;};
const BK=(gb,colls,F,a0,a1,b0,b1,y0,y1,col,faces)=>{B(gb,F,a0,a1,b0,b1,y0,y1,col,faces);K(colls,F,a0,a1,b0,b1,y0,y1);};
function badge(x,cx,cy,s,code,num,col){x.fillStyle='#ffffff';x.strokeStyle=col;x.lineWidth=s*0.11;const r=s*0.16;x.beginPath();x.roundRect?x.roundRect(cx-s/2,cy-s/2,s,s,r):x.rect(cx-s/2,cy-s/2,s,s);x.fill();x.stroke();
  x.fillStyle='#1b1f24';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${s*0.3}px ${FONT}`;x.fillText(code,cx,cy-s*0.2);x.font=`800 ${s*0.42}px ${FONT}`;x.fillText(num,cx,cy+s*0.16);}
/* operator-style station name board: st={name,kana,roma,code,num,col,band}, L/R = neighbour shown on the left / right {name,num} */
const nameDraw=(st,L,R)=>(x,w,h)=>{
  x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle=st.band;x.fillRect(0,h-62,w,62);if(st.top){x.fillStyle=st.top;x.fillRect(0,0,w,10);}
  badge(x,92,92,118,st.code,st.num,st.col);
  x.fillStyle='#1b1f24';x.textAlign='center';x.textBaseline='middle';x.font=`800 104px ${FONT}`;x.fillText(st.name,w/2+30,78);
  x.font=`600 30px ${FONT}`;x.fillStyle='#3d4852';x.fillText(st.kana+'　'+st.roma,w/2+30,154);
  x.font=`700 30px ${FONT}`;x.fillStyle='#ffffff';x.textBaseline='middle';
  if(L){x.textAlign='left';x.fillText('◀ '+L.name+'  '+(L.num||''),24,h-31);}if(R){x.textAlign='right';x.fillText((R.num||'')+'  '+R.name+' ▶',w-24,h-31);}};
const textDraw=(t1,t2,bg,fg,acc)=>(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(acc){x.fillStyle=acc;x.fillRect(0,0,14,h);}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
  x.font=`800 ${t2?50:58}px ${FONT}`;x.fillText(t1,w/2+6,t2?44:64,w-30);if(t2){x.font=`500 24px ${FONT}`;x.globalAlpha=0.85;x.fillText(t2,w/2+6,96,w-30);x.globalAlpha=1;}};
/* every sign of the station is drawn into one 2048² canvas (4×16 cells of 512×128) and merged into one mesh */
const ATL={cv:null,ctx:null,used:new Set(),cells:new Map(),gb:null};
function atlasCell(key,wc,hc,draw){let r=ATL.cells.get(key);if(r)return r;if(!ATL.cv){ATL.cv=document.createElement('canvas');ATL.cv.width=2048;ATL.cv.height=2048;ATL.ctx=ATL.cv.getContext('2d');ATL.gb=new GB();}
  for(let row=0;row<=16-hc;row++)for(let col=0;col<=4-wc;col++){let ok=true;for(let i=0;i<wc&&ok;i++)for(let j=0;j<hc&&ok;j++)if(ATL.used.has((row+j)*4+col+i))ok=false;if(!ok)continue;
    for(let i=0;i<wc;i++)for(let j=0;j<hc;j++)ATL.used.add((row+j)*4+col+i);const x=ATL.ctx,W=wc*512,H=hc*128;x.save();x.translate(col*512,row*128);x.beginPath();x.rect(0,0,W,H);x.clip();draw(x,W,H);x.restore();
    r=[(col*512+2)/2048,1-(row*128+H-2)/2048,(col*512+W-2)/2048,1-(row*128+2)/2048];ATL.cells.set(key,r);return r;}
  return null;}
function atlasQuad(x,y,z,nx,nz,w,h,uv){const rx=nz,rz=-nx,hw=w/2,hh=h/2;const BL=[x-rx*hw,y-hh,z-rz*hw],BR=[x+rx*hw,y-hh,z+rz*hw],TR=[x+rx*hw,y+hh,z+rz*hw],TL=[x-rx*hw,y+hh,z-rz*hw];const wc=C_('#ffffff');
  ATL.gb.tri(BL,BR,TR,nx,0,nz,wc,[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]]);ATL.gb.tri(BL,TR,TL,nx,0,nz,wc,[uv[0],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]);}
function flushAtlas(){if(!ATL.gb||ATL.gb.empty)return;const t=new THREE.CanvasTexture(ATL.cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;scene.add(new THREE.Mesh(ATL.gb.geo(),new THREE.MeshBasicMaterial({map:t})));}
/* one face of a sign: an atlas cell while there is room, else its own small texture */
function signFace(key,wc,hc,draw,x,y,z,nx,nz,w,h){const uv=atlasCell(key,wc,hc,draw);if(uv){atlasQuad(x,y,z,nx,nz,w,h,uv);return;}
  const t=canvasTex(key,wc*512,hc*128,draw);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),texMat(t));m.position.set(x,y,z);m.rotation.y=Math.atan2(nx,nz);scene.add(m);}
/* a board seen from both sides with the right text on each: centre (x,y,z), long axis t=(tx,tz); nbT = neighbour in +t */
function nameBoard(fr,x,y,z,tx,tz,w,h,sideSpec){const l=Math.hypot(tx,tz);tx/=l;tz/=l;
  for(const sd of [1,-1]){const sp=sideSpec(sd);if(!sp)continue;const nx=-tz*sd,nz=tx*sd;const rx=nz,rz=-nx;const rightIsT=rx*tx+rz*tz>0;
    const L=rightIsT?sp.nbB:sp.nbT,R=rightIsT?sp.nbT:sp.nbB;const st=sp.st;
    signFace('nb|'+st.name+st.code+st.num+(L&&L.name)+(R&&R.name),2,2,nameDraw(st,L,R),x+nx*0.035,y,z+nz*0.035,nx,nz,w,h);}
  fr.obox(x,z,tx,tz,w/2+0.06,0.03,y-h/2-0.06,y+h/2+0.06,C_('#59626b'));}
/* flat sign readable from both sides (normal n) */
function sign(x,y,z,nx,nz,w,h,t1,t2,bg='#27323b',fg='#ffffff',acc=null,both=true){const l=Math.hypot(nx,nz);nx/=l;nz/=l;
  for(const sd of both?[1,-1]:[1])signFace('tx|'+t1+t2+bg+fg+acc,1,1,textDraw(t1,t2,bg,fg,acc),x+nx*sd*0.03,y,z+nz*sd*0.03,nx*sd,nz*sd,w,h);}
/* offset of a world polyline from line l at s (along the normal); null if it does not cross */
function offOf(l,poly,s){const p=l.path.at(s);const nx=-p.tz,nz=p.tx;let best=null;
  for(let i=0;i<poly.length-1;i++){const A=poly[i],Bq=poly[i+1];const dx=Bq[0]-A[0],dz=Bq[1]-A[1];const det=-nx*dz+dx*nz;if(Math.abs(det)<1e-9)continue;
    const ex=A[0]-p.x,ez=A[1]-p.z;const t=(-ex*dz+dx*ez)/det,u=(nx*ez-nz*ex)/det;if(u<-0.01||u>1.01)continue;if(best===null||Math.abs(t)<Math.abs(best))best=t;}return best;}
/* platform deck between two offset functions, in strips; holes [s0,s1,b0,b1]; both long edges get the white line + tactile strip */
function deckAlong(gb,colls,l,s0,s1,fA,fB,holes=[],opt={}){const step=opt.step||5;const deck=C_(opt.deck||'#d6d0c2'),edge=C_('#bdb6a8'),yel=C_('#f2d33c'),wht=C_('#f4f4f2');
  const P=(s,o,y)=>{const q=l.path.at(s,o);return [q.x,y,q.z];};
  const cuts=[];for(let s=s0;s<s1-0.01;s+=step)cuts.push(s);for(const h of holes)for(const v of [h[0],h[1]])if(v>s0+0.01&&v<s1-0.01)cuts.push(v);cuts.push(s1);cuts.sort((x,y)=>x-y);
  for(let ci=0;ci<cuts.length-1;ci++){const sa=cuts[ci],sb=cuts[ci+1];if(sb-sa<0.01)continue;const sm=(sa+sb)/2;let lo=fA(sm),hi=fB(sm);if(lo>hi){const t=lo;lo=hi;hi=t;}if(hi-lo<0.6)continue;
    const top=(opt.top!==undefined?opt.top:l.path.py(sm)+1.1);const y0=top-1.25;
    let ivs=[[lo,hi]];for(const h of holes){if(sb<=h[0]+0.001||sa>=h[1]-0.001)continue;const nv=[];for(const [p,q] of ivs){if(h[3]<=p||h[2]>=q){nv.push([p,q]);continue;}if(h[2]>p)nv.push([p,h[2]]);if(h[3]<q)nv.push([h[3],q]);}ivs=nv;}
    for(const [p,q] of ivs){if(q-p<0.05)continue;const A=P(sa,p,top),Bp=P(sb,p,top),Cp=P(sb,q,top),D=P(sa,q,top);gb.quad(A,Bp,Cp,D,0,1,0,deck);
      for(const [E,G,o] of [[A,Bp,p],[Cp,D,q]]){const dx=G[0]-E[0],dz=G[2]-E[2],ln=Math.hypot(dx,dz)||1;const n=o===p?-1:1;const pp=l.path.at(sm,o),nx=-pp.tz*n,nz=pp.tx*n;gb.quad([E[0],y0,E[2]],[G[0],y0,G[2]],[G[0],top,G[2]],[E[0],top,E[2]],nx,0,nz,edge);}
      if(sa<=s0+0.01)gb.quad([A[0],y0,A[2]],[D[0],y0,D[2]],D,A,-l.path.at(sm).tx,0,-l.path.at(sm).tz,edge);
      if(sb>=s1-0.01)gb.quad([Bp[0],y0,Bp[2]],[Cp[0],y0,Cp[2]],Cp,Bp,l.path.at(sm).tx,0,l.path.at(sm).tz,edge);
      const b=addPoly([A[0],A[2],Bp[0],Bp[2],Cp[0],Cp[2],D[0],D[2]],top-1.2,top);b.tag=0;b.plat=true;colls.push(b);}
    // edge markings only along the full-width long edges (track sides)
    for(const [o,dir] of [[lo,1],[hi,-1]]){for(const [o0,o1,c] of [[o+dir*0.08,o+dir*0.22,wht],[o+dir*0.85,o+dir*1.15,yel]]){const A=P(sa,o0,top+0.012),Bp=P(sb,o0,top+0.012),Cp=P(sb,o1,top+0.012),D=P(sa,o1,top+0.012);gb.quad(A,Bp,Cp,D,0,1,0,c);}}}}
/* platform roof between two offset functions: slab + underside + centre columns */
function canopyAlong(gb,inn,colls,l,s0,s1,fA,fB,h=4.2,skip=[],skipCol=[]){for(let s=s0;s<s1-0.01;s+=5){const sb=Math.min(s1,s+5),sm=(s+sb)/2;if(skip.some(k=>sm>k[0]&&sm<k[1]))continue;const a=fA(sm),b=fB(sm);const c=l.path.at(sm,(a+b)/2);const top=l.path.py(sm)+1.1;const hv=Math.abs(b-a)/2+0.45;
    gb.obox(c.x,c.z,c.tx,c.tz,(sb-s)/2+0.02,hv,top+h,top+h+0.22,C_('#c4c9cd'),1|4|8|16|32);inn.obox(c.x,c.z,c.tx,c.tz,(sb-s)/2+0.02,hv-0.05,top+h-0.12,top+h,C_('#d9dcdc'),2);}
  for(let s=s0+6;s<s1-3;s+=15){if(skip.concat(skipCol).some(k=>s>k[0]-3&&s<k[1]+3))continue;const a=fA(s),b=fB(s);const c=l.path.at(s,(a+b)/2);const top=l.path.py(s)+1.1;
    gb.obox(c.x,c.z,c.tx,c.tz,0.18,0.18,top,top+h,C_('#7f8a93'));colls.push(addOBB(c.x,c.z,0.18,0.18,Math.atan2(c.tz,c.tx),top,top+h));
    gb.obox(c.x,c.z,c.tx,c.tz,0.1,Math.abs(b-a)/2+0.3,top+h-0.55,top+h-0.12,C_('#7f8a93'));}}
/* rails + ballast along a world polyline at a given height (scenery tracks) */
function railsAlong(gb,poly,yAt){const bal=C_('#8a8177'),sl=C_('#5f5650'),rc=C_('#cfd2d6');
  for(let i=0;i<poly.length-1;i++){const [ax,az]=poly[i],[bx,bz]=poly[i+1];const dx=bx-ax,dz=bz-az,L0=Math.hypot(dx,dz);const n=Math.max(1,Math.ceil(L0/8));const nx=-dz/L0,nz=dx/L0;
    for(let k=0;k<n;k++){const x0=ax+dx*k/n,z0=az+dz*k/n,x1=ax+dx*(k+1)/n,z1=az+dz*(k+1)/n;const y0=yAt(x0,z0),y1=yAt(x1,z1);
      const q=(o0,o1,dy,c)=>gb.quad([x0+nx*o0,y0+dy,z0+nz*o0],[x1+nx*o0,y1+dy,z1+nz*o0],[x1+nx*o1,y1+dy,z1+nz*o1],[x0+nx*o1,y0+dy,z0+nz*o1],0,1,0,c);
      q(-1.7,1.7,0.0,bal);q(-1.25,1.25,0.06,sl);q(-0.62,-0.5,0.2,rc);q(0.5,0.62,0.2,rc);}}}
const LG={gb:null};
function lights(F,a0,a1,b0,b1,y,da=6,db=6){const lg=LG.gb||(LG.gb=new GB());for(let a=a0+da/2;a<a1;a+=da)for(let b=b0+db/2;b<b1;b+=db){const c=F.W(a,b);lg.obox(c[0],c[1],F.ux,F.uz,1.4,0.16,y-0.06,y-0.01,C_('#ffffff'),2);}}
function flushLights(){if(LG.gb&&!LG.gb.empty)scene.add(new THREE.Mesh(LG.gb.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));}
/* inner wall faces of a rectangle with openings (same gap convention as rectWalls: sides 0:b0 1:b1 2:a0 3:a1) */
function wallsV(g,F,a0,a1,b0,b1,y0,y1,col,gaps=[]){const seg=(side,p0,p1)=>{const gg=gaps.filter(q=>q[0]===side).sort((x,y)=>x[1]-y[1]);let a=p0;const o=[];for(const q of gg){if(q[1]>a)o.push([a,q[1]]);a=Math.max(a,q[2]);}if(a<p1)o.push([a,p1]);return o;};
  for(const [s0,s1] of seg(0,a0,a1))B(g,F,s0,s1,b0,b0+0.02,y0,y1,col,8);for(const [s0,s1] of seg(1,a0,a1))B(g,F,s0,s1,b1-0.02,b1,y0,y1,col,4);
  for(const [s0,s1] of seg(2,b0,b1))B(g,F,a0,a0+0.02,s0,s1,y0,y1,col,32);for(const [s0,s1] of seg(3,b0,b1))B(g,F,a1-0.02,a1,s0,s1,y0,y1,col,16);}
/* deck slab between world points p→q (width w) at height y: slab, underside, parapets (sides given), pillars */
function deck(gb,colls,p,q,w,y,par=[1,1],pillars=true,caps=[0,0]){const dx=q[0]-p[0],dz=q[1]-p[1],L0=Math.hypot(dx,dz);const ux=dx/L0,uz=dz/L0;const F=stFrame(p[0],p[1],Math.atan2(uz,ux));
  BK(gb,colls,F,0,L0,-w/2,w/2,y-0.6,y,C_('#cfc6b6'));
  for(const [sd,on] of [[-1,par[0]],[1,par[1]]]){if(!on)continue;const gp=Array.isArray(on)?on.slice().sort((a,b)=>a[0]-b[0]):[];let u=0;const segs=[];for(const g of gp){if(g[0]>u)segs.push([u,g[0]]);u=Math.max(u,g[1]);}if(u<L0)segs.push([u,L0]);
    const b0=sd*(w/2-0.12);for(const [u0,u1] of segs){if(u1-u0<0.1)continue;B(gb,F,u0,u1,b0-0.12,b0+0.12,y,y+1.15,C_('#c0c6cb'));K(colls,F,u0,u1,b0-0.12,b0+0.12,y,y+1.15);}}
  for(const [u,on] of [[0,caps[0]],[L0,caps[1]]]){if(!on)continue;B(gb,F,u-0.12,u+0.12,-w/2,w/2,y,y+1.15,C_('#c0c6cb'));K(colls,F,u-0.12,u+0.12,-w/2,w/2,y,y+1.15);}
  if(pillars)for(let a=4;a<L0-2;a+=11){const c=F.W(a,0);const g=demH(c[0],c[1]);B(gb,F,a-0.45,a+0.45,-0.45,0.45,g-0.5,y-0.6,C_('#c9c5bb'));K(colls,F,a-0.45,a+0.45,-0.45,0.45,g-0.5,y-0.6);}
  return F;}
/* stair from a deck edge point down to the street, along world direction d, with side walls */
function deckStair(gb,colls,x,z,dx,dz,yTop,w=3){const l=Math.hypot(dx,dz);dx/=l;dz/=l;let g=heightAt(x+dx*12,z+dz*12);for(let k=0;k<3;k++){const run=Math.ceil((yTop-g)/0.28)*0.42;g=heightAt(x+dx*run,z+dz*run);}
  const F=stFrame(x,z,Math.atan2(dz,dx));const run=stairDir(gb,colls,F,0,0,1,0,yTop,g+0.05,w,true);
  for(const sd of [-1,1]){K(colls,F,0,run,sd*(w/2+0.1)-0.08,sd*(w/2+0.1)+0.08,g,yTop+1.1);B(gb,F,0,run,sd*(w/2+0.1)-0.08,sd*(w/2+0.1)+0.08,yTop-0.6,yTop+1.05,C_('#c0c6cb'));}
  return run;}
/* street entrance of an underground exit: parapets, roof, sign (stairs go down along (dx,dz) from (x,z)) */
function exitHood(out,x,z,dx,dz,gy,run,label,sub){const l=Math.hypot(dx,dz);dx/=l;dz/=l;const L=Math.min(run,7);const c=dx,s=dz;
  for(const sd of [-1,1]){const xx=x+c*L/2-s*sd*1.7,zz=z+s*L/2+c*sd*1.7;out.obox(xx,zz,c,s,L/2+0.2,0.15,gy-0.4,gy+1.1,C_('#c9ced3'));}
  {const xx=x+c*L*0.55,zz=z+s*L*0.55;out.obox(xx,zz,c,s,L*0.55+0.4,2.0,gy+2.75,gy+2.95,C_('#dfe3e6'));out.obox(xx,zz,c,s,L*0.55+0.4,2.03,gy+2.6,gy+2.75,C_('#0072bc'));
    for(const sd of [-1,1])for(const f2 of [0.05,1.05]){out.obox(x+c*L*f2-s*sd*1.75,z+s*L*f2+c*sd*1.75,c,s,0.06,0.06,gy,gy+2.75,C_('#8e979e'));}}
  sign(x-c*0.45,gy+3.5,z-s*0.45,c,s,3.0,0.75,label,sub,'#ffffff','#1b1f24','#0072bc');}

function build(){
  const jr=LINES.jr,blu=LINES.blu;if(!jr||!blu)return;
  const gb=new GB(),colls=[],inn=new GB(),out=new GB(),fr=new GB();const glass=new GB();inn.glass=glass;
  const TILE=C_('#d9d4c9'),WALL=C_('#eeebe4'),CEIL=C_('#f2f1ec'),PAIDC=C_('#e5e1d6'),JRG=C_('#2e8b3d'),BLUC=C_('#0072bc'),DARK=C_('#3a3f45');
  const p0=jr.path.at(SJ);const FJ=stFrame(p0.x,p0.z,Math.atan2(p0.tz,p0.tx));
  const q0=blu.path.at(SB);const FB=stFrame(q0.x,q0.z,Math.atan2(q0.tz,q0.tx));
  const lo=s=>jr.path.laneOff(s,-1),hi=s=>jr.path.laneOff(s,1);
  const o1=s=>{const v=offOf(jr,T1,s);return v===null?lo(s)-12:v;},o4=s=>{const v=offOf(jr,T4,s);return v===null?hi(s)+15:v;};
  const sS=jr.path.near(4292,-6680).s,sN=jr.path.near(4222,-6988).s;
  const jrTop=s=>jr.path.py(s)+1.1;
  // island outlines (offsets from the jr centre line): 1・2 between 横須賀上り and 東海道上り, 3・4 between 東海道下り and 横須賀下り
  const I12=[s=>o1(s)+1.575,s=>lo(s)-1.575],I34=[s=>hi(s)+1.575,s=>o4(s)-1.575];
  const c12=s=>(I12[0](s)+I12[1](s))/2,c34=s=>(I34[0](s)+I34[1](s))/2;
  /* ---------- levels ---------- */
  const FL=20.8,ROOF=25.4;                    // 橋上 concourse and decks
  const B1Y=7.2,B1C=10.7;                     // 地下自由通路
  const B2Y=1.6,B2C=5.4;                      // ブルーライン改札階
  const B3T=blu.path.py(SB)+1.1;              // ブルーライン platform
  const DBG=window.__WDEBUG?((window.__ST_DBG=window.__ST_DBG||{})[NAME]=[]):null;const dbgR=(F,a0,a1,b0,b1,c)=>DBG&&DBG.push({c,p:[F.W(a0,b0),F.W(a1,b0),F.W(a1,b1),F.W(a0,b1),F.W(a0,b0)]});
  /* =================== JR platforms =================== */
  const B1S0=SJ+35.3;                          // head of the B1 stairs on the islands (they go down northwards)
  const runB1=Math.ceil((jrTop(B1S0)-B1Y)/0.28)*0.42;
  // shaft through each island: stair (centre cb-1.6) + escalator (cb+0.6); rectangle in FJ (a,b)
  const SH=[{cf:c12,sw:2.8,isl:'1・2'},{cf:c34,sw:3.0,isl:'3・4'}].map(q=>{const cb=q.cf(B1S0+6);return {...q,cb,a0:B1S0-SJ-0.2,a1:B1S0-SJ+runB1+0.3,b0:cb-1.6-q.sw/2-0.25,b1:cb+1.35,top:jrTop(B1S0)};});
  const holes12=[[SH[0].a0+SJ,SH[0].a1+SJ,SH[0].b0,SH[0].b1]],holes34=[[SH[1].a0+SJ,SH[1].a1+SJ,SH[1].b0,SH[1].b1]];
  deckAlong(gb,colls,jr,sS,sN,I12[0],I12[1],holes12);deckAlong(gb,colls,jr,sS,sN,I34[0],I34[1],holes34);
  for(const I of [I12,I34]){const rp=[];for(const [s,f] of [[sS,I[0]],[sN,I[0]],[sN,I[1]],[sS,I[1]]]){const p=jr.path.at(s,f(s));rp.push(p.x,p.z);}regPlatform(rp,jrTop(SJ),jr,false,false);}
  const CA0=-28,CA1=38,CB0=-36,CB1=22.5;         // concourse rectangle in FJ
  canopyAlong(gb,inn,colls,jr,sS+2,sN-2,I12[0],I12[1],4.2,[[SJ+CA0+1,SJ+CA1-1]],[[SH[0].a0+SJ,SH[0].a1+SJ]]);canopyAlong(gb,inn,colls,jr,sS+2,sN-2,I34[0],I34[1],4.2,[[SJ+CA0+1,SJ+CA1-1]],[[SH[1].a0+SJ,SH[1].a1+SJ]]);
  // 横須賀線下り (4番線) drawn here: the shared track renderer dips it to the subway level where it passes over the tunnel
  railsAlong(gb,[[4283.7,-6808.9],[4273.5,-6846.9],[4257.3,-6906.8],[4233.6,-6983.2]],(x,z)=>jr.path.py(jr.path.near(x,z).s)+0.02);
  // name boards: 東海道線 side shows JT 06, 横須賀線 side shows JO 10
  const ST_JT={name:'戸塚',kana:'とつか',roma:'Totsuka',code:'JT',num:'06',col:'#f68b1e',band:'#2e8b3d'},ST_JO={name:'戸塚',kana:'とつか',roma:'Totsuka',code:'JO',num:'10',col:'#0067c0',band:'#2e8b3d'};
  const NB={JTn:{name:'横浜',num:'JT 05'},JTs:{name:'大船',num:'JT 07'},JOn:{name:'東戸塚',num:'JO 11'},JOs:{name:'大船',num:'JO 09'}};
  for(const s of [sS+30,sS+85,SJ-55,SJ+60,SJ+110,sN-30]){
    {const c=jr.path.at(s,c12(s));nameBoard(fr,c.x,jrTop(s)+2.75,c.z,c.tx,c.tz,2.3,0.58,sd=>sd>0?{st:ST_JT,nbT:NB.JTn,nbB:NB.JTs}:{st:ST_JO,nbT:NB.JOn,nbB:NB.JOs});}
    {const c=jr.path.at(s,c34(s));nameBoard(fr,c.x,jrTop(s)+2.75,c.z,c.tx,c.tz,2.3,0.58,sd=>sd<0?{st:ST_JT,nbT:NB.JTn,nbB:NB.JTs}:{st:ST_JO,nbT:NB.JOn,nbB:NB.JOs});}}
  // track-number boards and platform furniture
  for(const [cf,wfn,lab] of [[c12,s=>I12[1](s)-I12[0](s),[['1','横須賀線 上り 横浜・東京方面'],['2','東海道線 上り 横浜・東京方面']]],[c34,s=>I34[1](s)-I34[0](s),[['3','東海道線 下り 大船・小田原方面'],['4','横須賀線 下り 大船・鎌倉方面']]]]){
    for(const s of [SJ-30,SJ+48]){const c=jr.path.at(s,cf(s));const nx=-c.tz,nz=c.tx;const hw=wfn(s)/2-1.6;
      for(const [k,sd] of [[0,-1],[1,1]]){const x=c.x+nx*sd*hw*0.5,z=c.z+nz*sd*hw*0.5;sign(x,jrTop(s)+3.05,z,c.tx,c.tz,2.0,0.5,lab[k][0]+'番線',lab[k][1],'#27323b','#ffffff',lab[k][1].includes('横須賀')?'#0067c0':'#f68b1e',true);}}
    for(let s=sS+20;s<sN-15;s+=34){if(s>SJ+CA0-4&&s<SJ+CA1+4)continue;if(s>B1S0-3&&s<B1S0+runB1+3)continue;const c=jr.path.at(s,cf(s));const ang=Math.atan2(c.tz,c.tx);
      gb.obox(c.x,c.z,c.tx,c.tz,0.9,0.22,jrTop(s)+0.42,jrTop(s)+0.48,C_('#2f6fb3'));gb.obox(c.x,c.z,c.tx,c.tz,0.9,0.03,jrTop(s)+0.48,jrTop(s)+0.85,C_('#2f6fb3'));colls.push(addOBB(c.x,c.z,0.9,0.25,ang,jrTop(s),jrTop(s)+0.85));}}
  /* =================== 2F: 橋上駅舎 (concourse, JR gate, free passage) =================== */
  const PA0=16,PA1=32;                         // free passage band (a) across the concourse
  // stair (sb = centre offset from the island centre) + one or two escalators (eb) per island
  const st2=[{c:c12(SJ),sw:2.8,sb:-1.2,eb:[2.0],isl:'1・2'},{c:c34(SJ),sw:3.2,sb:-1.8,eb:[1.0,2.3],isl:'3・4'}];
  const run2=Math.ceil((FL-jrTop(SJ))/0.28)*0.42,esc2=(FL-jrTop(SJ))/Math.tan(Math.PI/6);
  for(const q of st2){q.b0=q.c+q.sb-q.sw/2-0.2;q.b1=q.c+q.eb[q.eb.length-1]+0.7;}
  const h2=st2.map(q=>[4-esc2-0.3,4.05,q.b0,q.b1]);
  slabWithHoles(inn,colls,FJ,CA0,CA1,CB0,CB1,FL,0.5,h2,TILE,C_('#a6abaf'));
  {B(gb,FJ,CA0,CA1,CB0,CB1,ROOF,ROOF+0.6,C_('#b9bfc4'));K(colls,FJ,CA0,CA1,CB0,CB1,ROOF,ROOF+0.6);B(inn,FJ,CA0,CA1,CB0,CB1,ROOF-0.02,ROOF,CEIL,2);B(gb,FJ,CA0,CA1,CB0,CB1,FL-0.62,FL-0.5,C_('#9aa1a7'),2);
    for(const [a0,a1,b0,b1,gap] of [[CA0,CA1,CB0,CB0,1],[CA0,CA1,CB1,CB1,1],[CA0,CA0,CB0,CB1,0],[CA1,CA1,CB0,CB1,0]]){
      const segs=gap?[[a0,PA0],[PA1,a1]]:[[b0,b1]];for(const [u0,u1] of segs){const A0=gap?u0:a0,A1=gap?u1:a1,Bb0=gap?b0:u0,Bb1=gap?b1:u1;
        B(glass,FJ,A0-0.05,A1+0.05,Bb0-0.05,Bb1+0.05,FL+1.1,ROOF,C_('#a9c8d8'));B(gb,FJ,A0-0.06,A1+0.06,Bb0-0.06,Bb1+0.06,FL,FL+1.1,C_('#d9dcd8'));K(colls,FJ,A0-0.1,A1+0.1,Bb0-0.1,Bb1+0.1,FL,ROOF);}}
    for(const [a,b] of [[CA0,CB0],[CA1,CB0],[CA0,CB1],[CA1,CB1],[PA0,CB0],[PA1,CB0],[PA0,CB1],[PA1,CB1]])B(gb,FJ,a-0.35,a+0.35,b-0.35,b+0.35,FL-0.5,ROOF,C_('#8e979e'));
    // columns down to the ground between the tracks / outside them
    for(const a of [CA0+6,10,30])for(const b of [CB0+2,c12(SJ),c34(SJ),CB1-0.7]){const c=FJ.W(a,b);const g=demH(c[0],c[1]);B(gb,FJ,a-0.5,a+0.5,b-0.5,b+0.5,Math.min(g,jrTop(SJ))-0.3,FL-0.5,C_('#c9c5bb'));K(colls,FJ,a-0.5,a+0.5,b-0.5,b+0.5,Math.min(g,jrTop(SJ))-0.3,FL-0.5);}
    // facade band with the station name
    for(const [b,n] of [[CB0-0.08,-1],[CB1+0.08,1]]){const c=FJ.W((CA0+PA0)/2,b);sign(c[0],ROOF-1.0,c[1],FJ.vx*n,FJ.vz*n,9,1.6,'戸塚駅',n<0?'TOTSUKA STATION  西口':'TOTSUKA STATION  東口','#ffffff','#2e8b3d','#2e8b3d',false);}
    INDOOR.push({cx:FJ.W((CA0+CA1)/2,(CB0+CB1)/2)[0],cz:FJ.W((CA0+CA1)/2,(CB0+CB1)/2)[1],c:FJ.ux,s:FJ.uz,hl:(CA1-CA0)/2,hw:(CB1-CB0)/2,y0:FL-0.5,y1:ROOF});
    lights(FJ,CA0,CA1,CB0,CB1,ROOF,6,7);
    B(inn,FJ,PA0,PA1,CB0,CB1,FL,FL+0.012,C_('#cfc7b8'),1);}
  // paid area: gates on the passage side, partitions
  {const g0=-7,g1=9;partition(inn,colls,FJ,PA0,CB0+6,PA0,g0-0.4,FL);partition(inn,colls,FJ,PA0,g1+0.4,PA0,CB1-2,FL);partition(inn,colls,FJ,CA0,CB0+6,PA0,CB0+6,FL);partition(inn,colls,FJ,CA0,CB1-2,PA0,CB1-2,FL);
    const g=FJ.W(PA0,(g0+g1)/2);gatesGB(inn,colls,g[0],g[1],FJ.vx,FJ.vz,g1-g0,FL);B(inn,FJ,CA0,PA0,CB0+6,CB1-2,FL,FL+0.012,PAIDC,1);
    const sb=FJ.W(PA0+0.15,(g0+g1)/2);sign(sb[0],FL+3.2,sb[1],FJ.ux,FJ.uz,5.6,1.0,'JR線 のりば','東海道線・横須賀線・湘南新宿ライン','#27323b','#ffffff','#2e8b3d');
    B(inn,FJ,PA0-0.1,PA0+0.1,g0-0.6,g1+0.6,FL+2.6,FL+2.9,JRG);
    const m=FJ.W(PA0+2.2,CB1-5.5);machinesGB(inn,colls,m[0],m[1],FJ.vx,FJ.vz,5,FL);
    // みどりの窓口 and shops along the north side of the passage
    for(const [b0,b1,col,t] of [[CB0+1,CB0+9,'#2e8b3d','みどりの窓口'],[CB0+11,CB0+18,'#d6392f','NewDays'],[CB0+20,CB0+26,'#c8432f','崎陽軒'],[CB0+28,CB0+34,'#5a3a24','BECK\'S COFFEE'],[CB0+36,CB0+43,'#3f6f4f','いろり庵きらく']]){
      BK(inn,colls,FJ,PA1+0.6,CA1-0.3,b0,b1,FL,FL+2.8,C_('#f4efe6'));B(inn,FJ,PA1+0.5,CA1-0.2,b0-0.1,b1+0.1,FL+2.8,FL+3.3,C_(col));const s=FJ.W(PA1+0.45,(b0+b1)/2);sign(s[0],FL+3.05,s[1],-FJ.ux,-FJ.uz,Math.min(b1-b0-1,4),0.44,t,'',col,'#ffffff',null,false);}
    for(const [b,t] of [[CB0+3,'← 西口  West Exit・トツカーナ'],[CB1-3,'東口  East Exit・バスターミナル →']]){const c=FJ.W((PA0+PA1)/2,b);sign(c[0],FL+3.4,c[1],FJ.ux,FJ.uz,4.6,0.62,t,'','#f2d33c','#1b1f24');}}
  // stairs + escalators concourse ↔ islands
  for(const q of st2){stairDir(inn,colls,FJ,4,q.c+q.sb,-1,0,FL,jrTop(SJ),q.sw);
    for(const e of q.eb)escalatorVis(inn,stFrame(...FJ.W(4,q.c+e),FJ.ang+Math.PI),0,0,1,FL,jrTop(SJ),1.0);
    const a0=4-esc2-0.3,b0=q.b0,b1=q.b1;
    for(const [p0,p1,r0,r1] of [[a0,4,b0-0.06,b0],[a0,4,b1,b1+0.06],[a0-0.06,a0,b0,b1]]){B(inn,FJ,p0,p1,r0,r1,FL,FL+1.1,C_('#b8c0c6'));K(colls,FJ,p0,p1,r0,r1,FL,FL+1.1);}
    // enclosure around the stair well on the platform (glass sides, roof is the concourse floor)
    for(const b of [b0-0.1,b1+0.1]){B(glass,FJ,a0,4,b-0.04,b+0.04,jrTop(SJ)+1.0,FL-0.5,C_('#a9c8d8'));B(gb,FJ,a0,4,b-0.05,b+0.05,jrTop(SJ),jrTop(SJ)+1.0,C_('#c9ced3'));K(colls,FJ,a0,4,b-0.08,b+0.08,jrTop(SJ),FL-0.5);}
    B(gb,FJ,4-0.1,4.1,b0-0.1,b1+0.1,jrTop(SJ),FL-0.5,C_('#c9ced3'));K(colls,FJ,4-0.1,4.2,b0-0.1,b1+0.1,jrTop(SJ),FL-0.5);
    const s=FJ.W(-1,q.c);sign(s[0],FL+2.7,s[1],FJ.ux,FJ.uz,2.8,0.55,q.isl+'番線',q.isl==='1・2'?'上り 横浜・東京・新宿方面':'下り 大船・小田原・鎌倉方面','#27323b','#ffffff','#2e8b3d');}
  /* =================== decks =================== */
  {// west: to トツカーナ (OSM 265049537/266254486), stairs down to the 西口 street
    deck(gb,colls,FJ.W(24,CB0),FJ.W(24,CB0-24),12,FL,[[[9,15]],[[4.4,7.6]]],true,[0,1]);
    deck(gb,colls,FJ.W(18.3,CB0-12),FJ.W(6,CB0-12),6,FL,[1,1],true,[0,0]);
    {const t=FJ.W(6,CB0-12);deckStair(gb,colls,t[0],t[1],-FJ.ux,-FJ.uz,FL,3.2);}
    {const t=FJ.W(29.7,CB0-6);deckStair(gb,colls,t[0],t[1],FJ.ux,FJ.uz,FL,3.0);}
    const s=FJ.W(24,CB0-23.7);sign(s[0],FL+3.0,s[1],FJ.vx,FJ.vz,4.4,0.7,'トツカーナ','TOTSUKANA  西口','#ffffff','#1b1f24','#e8902f');
    for(let a=19;a<30;a+=5){const c=FJ.W(a,CB0-12);B(gb,FJ,a,a+4.6,CB0-24,CB0,FL+3.6,FL+3.8,C_('#d2d6d9'));}}
  {// east: ペデストリアンデッキ over the 東口 bus terminal (OSM 218698525 / 218698527)
    const e0=FJ.W(24,CB1),e1=[4348,-6884.5];const x0=[4292.0,-6874.6];const u1=Math.hypot(x0[0]-e0[0],x0[1]-e0[1]);
    const FE=deck(gb,colls,e0,e1,7,FL,[[[u1-3.5,u1+3.5]],[[u1-3.5,u1+3.5],[2.4,6.0]]],true,[0,0]);
    const n0=[4306.3,-6821.2],n1=[4290.8,-6890];const u2=Math.hypot(x0[0]-n0[0],x0[1]-n0[1]);deck(gb,colls,n0,n1,6,FL,[[[u2-3.6,u2+3.6]],[[u2-3.6,u2+3.6]]],true,[0,1]);
    {const L=Math.hypot(e1[0]-e0[0],e1[1]-e0[1]);deckStair(gb,colls,e1[0],e1[1],(e1[0]-e0[0])/L,(e1[1]-e0[1])/L,FL,3.0);}
    {const L=Math.hypot(n0[0]-n1[0],n0[1]-n1[1]);deckStair(gb,colls,n0[0],n0[1],(n0[0]-n1[0])/L,(n0[1]-n1[1])/L,FL,3.2);}
    {const t=FE.W(4.2,3.5);deckStair(gb,colls,t[0],t[1],FE.vx,FE.vz,FL,2.8);}
    for(let u=3;u<u1+30;u+=5)B(gb,FE,u,u+4.6,-3.5,3.5,FL+3.6,FL+3.8,C_('#d2d6d9'));
    sign(4320,FL+3.3,-6880.6,0.18,1,4.6,0.7,'← JR戸塚駅 東口','バスターミナル・ラピス','#ffffff','#1b1f24','#2e8b3d');}
  /* =================== B1: 地下自由通路 + JR 地下改札 =================== */
  const H_A0=-132,H_A1=64,H_B0=-7,H_B1=7;      // passage in FB
  const ALC=[-94,-57.5];                       // alcove in front of the JR gate (south side)
  const b1b2=[-42,-31.6];                      // B1→B2 stair opening (a), in the passage
  const escB12=(B1Y-B2Y)/Math.tan(Math.PI/6);
  const holeB1=[b1b2[0]-0.3,b1b2[0]+escB12+0.3,-6.6,-0.4];
  slabWithHoles(inn,colls,FB,H_A0,H_A1,H_B0,H_B1,B1C+0.3,0.3,[],CEIL,CEIL);
  slabWithHoles(inn,colls,FB,H_A0,H_A1,H_B0,H_B1,B1Y,0.4,[holeB1],TILE,null);
  B(inn,FB,H_A0,H_A1,-0.5,0.5,B1Y,B1Y+0.01,C_('#f2d33c'),1);
  // alcove floor / ceiling (its south side opens into the JR paid area)
  slabWithHoles(inn,colls,FB,ALC[0],ALC[1],H_B1,H_B1+7,B1Y,0.4,[],TILE,null);slabWithHoles(inn,colls,FB,ALC[0],ALC[1],H_B1,H_B1+7,B1C+0.3,0.3,[],CEIL,CEIL);
  B(inn,FB,ALC[0],ALC[0]+0.02,H_B1,H_B1+7,B1Y,B1C,WALL,32);K(colls,FB,ALC[0]-0.3,ALC[0],H_B1,H_B1+7,B1Y,B1C);
  dbgR(FB,H_A0,H_A1,H_B0,H_B1,[255,255,0]);dbgR(FB,ALC[0],ALC[1],H_B1,H_B1+7,[255,255,0]);
  // JR paid area under the islands (FJ)
  const JA0=26,JA1=50,JB0=-16,JB1=20;
  {const hz=SH.map(h=>[h.a0,h.a1,h.b0,h.b1]);
    wallsV(inn,FJ,JA0,JA1,JB0,JB1,B1Y,B1C,WALL,[[3,-1e9,1e9]]);
    slabWithHoles(inn,colls,FJ,JA0,JA1,JB0,JB1,B1Y,0.4,[],TILE,null);slabWithHoles(inn,[],FJ,JA0,JA1,JB0,JB1,B1C+0.3,0.3,hz,CEIL,CEIL);
    B(inn,FJ,JA0,JA1,JB0,JB1,B1Y,B1Y+0.012,PAIDC,1);
    rectWalls(colls,FJ,JA0,JA1,JB0,JB1,B1Y,B1C,[[3,-1e9,1e9]]);
    regZone(FJ,JA0,JA1,JB0,JB1,B1Y-1,B1C+0.4,NAME,blu,B1Y,null);dbgR(FJ,JA0,JA1,JB0,JB1,[0,255,0]);
    // gate line facing the passage
    const g0=-4,g1=12;partition(inn,colls,FJ,JA1,JB0,JA1,g0-0.4,B1Y);partition(inn,colls,FJ,JA1,g1+0.4,JA1,JB1,B1Y);
    const g=FJ.W(JA1,(g0+g1)/2);gatesGB(inn,colls,g[0],g[1],FJ.vx,FJ.vz,g1-g0,B1Y);B(inn,FJ,JA1-0.1,JA1+0.1,g0-0.6,g1+0.6,B1Y+2.55,B1Y+2.85,JRG);
    const sb=FJ.W(JA1+0.15,(g0+g1)/2);sign(sb[0],B1Y+3.0,sb[1],FJ.ux,FJ.uz,4.4,0.8,'JR線 地下改札','東海道線・横須賀線  JR Lines','#27323b','#ffffff','#2e8b3d');
    {const m=FJ.W(JA1+1.2,JB0+4);machinesGB(inn,colls,m[0],m[1],FJ.vx,FJ.vz,4,B1Y);}
    // stairs from the islands down to B1 (north-going), escalator beside; shafts through the embankment
    for(const h of SH){const top=h.top;
      stairDir(inn,colls,FJ,h.a0+0.2,h.cb-1.6,1,0,top,B1Y,h.sw);escalatorVis(inn,stFrame(...FJ.W(h.a0+0.2,h.cb+0.6),FJ.ang),0,0,1,top,B1Y,1.0);
      wallsV(inn,FJ,h.a0,h.a1,h.b0,h.b1,B1C,top-0.02,WALL);terrainHole(...FJ.W((h.a0+h.a1)/2,(h.b0+h.b1)/2),FJ.ang,(h.a1-h.a0)/2,(h.b1-h.b0)/2);
      regZone(FJ,h.a0,h.a1,h.b0,h.b1,B1Y-0.5,top+4,NAME,blu,B1Y,null,false);
      // railing round the opening on the platform (open at the stair head, a0)
      for(const [p0,p1,q0,q1] of [[h.a0,h.a1,h.b0-0.06,h.b0],[h.a0,h.a1,h.b1,h.b1+0.06],[h.a1,h.a1+0.06,h.b0,h.b1]]){B(gb,FJ,p0,p1,q0,q1,top,top+1.1,C_('#b8c0c6'));K(colls,FJ,p0,p1,q0,q1,top,top+1.1);}
      const s=FJ.W(h.a0+2,h.b1+0.1);sign(s[0],top+2.4,s[1],FJ.ux,FJ.uz,2.6,0.5,'地下改札・ブルーライン','B1  Underground Gate','#27323b','#ffffff','#0072bc');}}
  // B1 shops, mural, signs
  for(const [a0,a1,side,col,t] of [[-24,-16,1,'#00a040','ファミリーマート'],[4,14,1,'#1e5aa8','有隣堂'],[-54,-50,-1,'#c8432f','崎陽軒'],[22,30,-1,'#2a7fbf','QB HOUSE']]){
    const b0=side>0?H_B1-2.4:H_B0,b1=side>0?H_B1:H_B0+2.4;BK(inn,colls,FB,a0,a1,b0,b1,B1Y,B1Y+2.7,C_('#f4efe6'));B(inn,FB,a0-0.1,a1+0.1,b0-0.05,b1+0.05,B1Y+2.7,B1Y+3.1,C_(col));
    const s=FB.W((a0+a1)/2,side>0?b0-0.05:b1+0.05);sign(s[0],B1Y+2.9,s[1],FB.vx*-side,FB.vz*-side,Math.min(a1-a0-1,4.5),0.4,t,'',col,'#ffffff',null,false);}
  {const t=canvasTex('mural_totsuka',1024,384,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c8dce8');g.addColorStop(0.55,'#f1e8d2');g.addColorStop(1,'#d9c79e');x.fillStyle=g;x.fillRect(0,0,w,h);
      x.fillStyle='#e9eef0';x.beginPath();x.moveTo(560,190);x.lineTo(700,70);x.lineTo(840,190);x.fill();x.fillStyle='#5f7c8a';x.beginPath();x.moveTo(640,122);x.lineTo(700,70);x.lineTo(760,122);x.fill();
      x.fillStyle='#4f6f45';for(let i=0;i<9;i++){x.beginPath();x.arc(80+i*55,250-((i*37)%40),38,0,Math.PI*2);x.fill();}x.strokeStyle='#7a5a3a';x.lineWidth=10;x.beginPath();x.moveTo(300,300);x.quadraticCurveTo(520,230,760,300);x.stroke();
      x.fillStyle='#2b3a55';x.font=`700 34px ${FONT}`;x.textAlign='right';x.fillText('東海道五拾三次之内 戸塚 元町別道',w-30,h-26);x.fillStyle='#8a2a1e';x.fillRect(w-64,24,40,120);});
    const c=FB.W(-6,H_B0+0.03);const m=new THREE.Mesh(new THREE.PlaneGeometry(12,4.5*0.94*0.75),texMat(t));m.position.set(c[0],B1Y+1.95,c[1]);m.rotation.y=Math.atan2(FB.vx,FB.vz);scene.add(m);}
  {const s=FB.W(H_A0+0.03,0);sign(s[0],B1Y+2.3,s[1],FB.ux,FB.uz,3.2,0.55,'トツカーナ連絡口','TOTSUKANA  B1','#ffffff','#1b1f24','#e8902f',false);B(glass,FB,H_A0,H_A0+0.05,-3,3,B1Y,B1Y+2.4,C_('#9fb7c6'));}
  for(const [a,t] of [[-110,'西口 ↓  トツカーナ ←'],[-75,'JR線 地下改札 ↓  出口6 →'],[-36,'↓ ブルーライン  Blue Line'],[10,'← 西口・JR線　出口1・2・3 →'],[52,'出口1・東口 →']]){const c=FB.W(a,0);sign(c[0],B1Y+3.05,c[1],FB.ux,FB.uz,4.6,0.6,t,'','#f2d33c','#1b1f24');}
  /* =================== B2: ブルーライン改札階 =================== */
  const C2A0=-48,C2A1=58,C2B0=-9,C2B1=9,GA=-20;
  const runB23=Math.ceil((B2Y-B3T)/0.28)*0.42,escB23=(B2Y-B3T)/Math.tan(Math.PI/6);
  const st3=[-8,34];const holes2=st3.map(a=>[a-0.3,a+escB23+0.3,-3.3,2.1]);
  roomShell(inn,FB,C2A0,C2A1,C2B0,C2B1,B2Y,B2C,C_('#e8ecef'),null,null);slabWithHoles(inn,colls,FB,C2A0,C2A1,C2B0,C2B1,B2Y,0.4,holes2,TILE,null);
  slabWithHoles(inn,[],FB,C2A0,C2A1,C2B0,C2B1,B2C+0.3,0.3,[holeB1],CEIL,CEIL);
  rectWalls(colls,FB,C2A0,C2A1,C2B0,C2B1,B2Y,B2C);B(inn,FB,GA,C2A1,C2B0,C2B1,B2Y,B2Y+0.012,PAIDC,1);
  {const g0=-7,g1=7;partition(inn,colls,FB,GA,C2B0,GA,g0-0.3,B2Y);partition(inn,colls,FB,GA,g1+0.3,GA,C2B1,B2Y);const g=FB.W(GA,0);gatesGB(inn,colls,g[0],g[1],FB.vx,FB.vz,g1-g0,B2Y);
    B(inn,FB,GA-0.1,GA+0.1,g0-0.6,g1+0.6,B2Y+2.45,B2Y+2.75,BLUC);const s=FB.W(GA-0.15,0);sign(s[0],B2Y+3.05,s[1],-FB.ux,-FB.uz,4.6,0.85,'ブルーライン','横浜市営地下鉄  Blue Line  B06','#27323b','#ffffff','#0072bc');
    const m=FB.W(GA-6,C2B0+0.8);machinesGB(inn,colls,m[0],m[1],FB.ux,FB.uz,5,B2Y);const o=FB.W(GA-3,C2B1-1.4);BK(inn,colls,FB,GA-6,GA-1,C2B1-2.4,C2B1,B2Y,B2Y+2.5,C_('#dfe6ec'));sign(o[0],B2Y+2.85,o[1]-1.25*FB.vz,FB.vx,FB.vz,3.2,0.4,'定期券発売所','','#0072bc','#ffffff',null,false);
    BK(inn,colls,FB,C2A1-8,C2A1,C2B1-3,C2B1,B2Y,B2C,C_('#dfe6ec'));const tt=FB.W(C2A1-4,C2B1-3.05);sign(tt[0],B2Y+2.6,tt[1],FB.vx,FB.vz,2.4,0.45,'トイレ','Toilets','#0072bc','#ffffff',null,false);}
  lights(FB,C2A0,C2A1,C2B0,C2B1,B2C,6,6);lights(FB,H_A0,H_A1,H_B0,H_B1,B1C,6,7);lights(FJ,JA0,JA1,JB0,JB1,B1C,6,7);
  // B1 → B2 stairs + escalators (free side)
  stairDir(inn,colls,FB,b1b2[0],-5.0,1,0,B1Y,B2Y,3.0);escalatorVis(inn,stFrame(...FB.W(b1b2[0],-2.6),FB.ang),0,0,1,B1Y,B2Y,1.0);escalatorVis(inn,stFrame(...FB.W(b1b2[0],-1.3),FB.ang),0,0,1,B1Y,B2Y,1.0);
  {const a0=holeB1[0],a1=holeB1[1];roomShell(inn,FB,a0,a1,holeB1[2],holeB1[3],B2C,B1Y-0.4,WALL,null,null);
    for(const [p0,p1,q0,q1] of [[a0,a1,holeB1[2]-0.06,holeB1[2]],[a0,a1,holeB1[3],holeB1[3]+0.06],[a1,a1+0.06,holeB1[2],holeB1[3]]]){B(inn,FB,p0,p1,q0,q1,B1Y,B1Y+1.1,C_('#b8c0c6'));K(colls,FB,p0,p1,q0,q1,B1Y,B1Y+1.1);}}
  // B2 → B3 stairs + escalators (paid side)
  for(const a of st3){stairDir(inn,colls,FB,a,-1.5,1,0,B2Y,B3T,2.8);escalatorVis(inn,stFrame(...FB.W(a,1.3),FB.ang),0,0,1,B2Y,B3T,1.0);
    const a1=a+escB23+0.3;for(const [p0,p1,q0,q1] of [[a-0.3,a1,-3.36,-3.3],[a-0.3,a1,2.1,2.16],[a1,a1+0.06,-3.3,2.1]]){B(inn,FB,p0,p1,q0,q1,B2Y,B2Y+1.1,C_('#b8c0c6'));K(colls,FB,p0,p1,q0,q1,B2Y,B2Y+1.1);}
    roomShell(inn,FB,a-0.3,a1,-3.3,2.1,B3T+4.3,B2Y-0.4,WALL,null,null);}
  /* =================== B3: ブルーライン island platform =================== */
  {const s0=SB-60,s1=SB+60;const fl=blu.path.py(SB)-0.3;const pe=blu.path.laneOff(SB,1)-1.48;
    roomShell(inn,FB,-66,66,-10,10,fl,B3T+4.3,C_('#dfe6ec'),null,null);slabWithHoles(inn,[],FB,-66,66,-10,10,B3T+4.6,0.3,holes2,CEIL,CEIL);inn.obox(...FB.W(0,0),FB.ux,FB.uz,66,10,fl-0.3,fl,C_('#6f6a63'),1);{const f=addPoly(flatPolyRect(FB,-66,66,-10,10),fl-0.4,fl);f.tag=0;}
    deckAlong(inn,colls,blu,s0,s1,()=>-pe,()=>pe,[],{top:B3T,deck:'#d9d5cc'});
    const rp=[];for(const [s,o] of [[s0,-pe],[s1,-pe],[s1,pe],[s0,pe]]){const p=blu.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,B3T,blu,true,false);
    // platform doors (ホームドア) along both edges, with gaps at the car doors
    for(const sd of [-1,1])for(let s=s0+1;s<s1-1;s+=3){const p=blu.path.at(s+1.5,sd*(pe-0.25));const ang=Math.atan2(p.tz,p.tx);if(((s-s0)%6)<2.9){inn.obox(p.x,p.z,p.tx,p.tz,1.0,0.12,B3T,B3T+1.3,C_('#cfd6dc'));inn.obox(p.x,p.z,p.tx,p.tz,1.0,0.13,B3T+1.0,B3T+1.12,BLUC);colls.push(addOBB(p.x,p.z,1.0,0.12,ang,B3T,B3T+1.3));}}
    for(let s=s0+8;s<s1-4;s+=12){const p=blu.path.at(s,2.8);if(st3.some(a=>s>SB+a-1&&s<SB+a+escB23+1))continue;inn.obox(p.x,p.z,p.tx,p.tz,0.25,0.25,B3T,B3T+4.3,C_('#e6ebef'));colls.push(addOBB(p.x,p.z,0.25,0.25,Math.atan2(p.tz,p.tx),B3T,B3T+4.3));
      const q=blu.path.at(s,-2.8);inn.obox(q.x,q.z,q.tx,q.tz,0.25,0.25,B3T,B3T+4.3,C_('#e6ebef'));colls.push(addOBB(q.x,q.z,0.25,0.25,Math.atan2(q.tz,q.tx),B3T,B3T+4.3));}
    const ST_B={name:'戸塚',kana:'とつか',roma:'Totsuka',code:'B',num:'06',col:'#0072bc',band:'#0072bc'};
    for(const s of [s0+12,SB+22,s1-14]){const q=blu.path.at(s,0);nameBoard(fr,q.x,B3T+2.75,q.z,q.tx,q.tz,2.3,0.58,()=>({st:ST_B,nbT:{name:'舞岡',num:'B07'},nbB:{name:'踊場',num:'B05'}}));}
    for(const [sd,t1,t2] of [[1,'1番線','湘南台方面  for Shonandai'],[-1,'2番線','あざみ野方面  for Azamino']]){const q=blu.path.at(SB-30,sd*1.5);sign(q.x,B3T+3.1,q.z,q.tx,q.tz,2.4,0.5,t1,t2,'#27323b','#ffffff','#0072bc',true);}
    rectWalls(colls,FB,-66,66,-10,10,fl,B3T+4.3);
    for(const sd of [-1,1]){const c=FB.W(sd*(66+60),0);inn.obox(c[0],c[1],FB.ux,FB.uz,60,10,fl-0.3,B3T+4.3,DARK,2|4|8);}
    lights(FB,-66,66,-6,6,B3T+4.3,6,6);}
  /* =================== street exits from B1 =================== */
  const runEx=g=>Math.ceil((g-B1Y)/0.28)*0.42;
  const EXITS=[{a:-125,side:1,name:'西口',sub:'トツカーナ・西口バスターミナル'},{a:-46,side:1,name:'出口6',sub:'東口  JR線'},{a:-12,side:1,name:'出口5',sub:'東口バスターミナル'},{a:18,side:1,name:'出口3',sub:'ラピス戸塚'},{a:61.5,side:0,name:'出口1',sub:'柏尾川・ラピス'}];
  const gaps=[];
  for(const e of EXITS){// side 0: north (b0), 1: south (b1), 2: west end (a0)
    let ax,bx,da,db;if(e.side===2){bx=0;da=-1;db=0;}else{ax=e.a;da=0;db=e.side===0?-1:1;}
    // ground height at the far end (iterate run)
    let g=13.5,run=0;for(let k=0;k<4;k++){run=runEx(g);const tp=e.side===2?FB.W(H_A0-run,0):FB.W(e.a,(e.side===0?H_B0:H_B1)+db*run);g=heightAt(tp[0],tp[1]);}
    run=runEx(g+0.05);const ta=e.side===2?H_A0-run:e.a,tb=e.side===2?0:(e.side===0?H_B0:H_B1)+db*run;
    stairDir(inn,colls,FB,ta,tb,-da,-db,g+0.05,B1Y,2.9);
    const sa0=Math.min(ta,ta-da*run)-(da?0:1.65),sa1=Math.max(ta,ta-da*run)+(da?0:1.65),sb0=Math.min(tb,tb-db*run)-(db?0:1.65),sb1=Math.max(tb,tb-db*run)+(db?0:1.65);
    const topSide=da<0?2:da>0?3:db<0?0:1;const hallSide=e.side===2?3:e.side===0?1:0;
    wallsV(inn,FB,sa0,sa1,sb0,sb1,B1Y,g-0.05,WALL,[[hallSide,-1e9,1e9]]);wallsV(inn,FB,sa0,sa1,sb0,sb1,B1C,g-0.05,WALL,[0,1,2,3].filter(k=>k!==hallSide).map(k=>[k,-1e9,1e9]));terrainHole(...FB.W((sa0+sa1)/2,(sb0+sb1)/2),FB.ang,(sa1-sa0)/2+0.15,(sb1-sb0)/2+0.15);
    regZone(FB,sa0-0.2,sa1+0.2,sb0-0.2,sb1+0.2,B1Y-0.5,g+5,NAME,blu,B1Y,null);dbgR(FB,sa0,sa1,sb0,sb1,[255,0,255]);
    {const fb=addPoly(flatPolyRect(FB,sa0,sa1,sb0,sb1),B1Y-0.4,B1Y);fb.tag=0;B(inn,FB,sa0,sa1,sb0,sb1,B1Y-0.05,B1Y,TILE,1);}
    rectWalls(colls,FB,sa0,sa1,sb0,sb1,B1Y,g+1.1,[[topSide,-1e9,1e9],[hallSide,-1e9,1e9]]);
    gaps.push(e.side===2?[2,-1.65,1.65]:[e.side,e.a-1.65,e.a+1.65]);
    const tw=FB.W(ta,tb);const dw=[FB.ux*-da+FB.vx*-db,FB.uz*-da+FB.vz*-db];exitHood(out,tw[0],tw[1],dw[0],dw[1],g+0.05,run,'戸塚駅 '+e.name,e.sub);
  }
  rectWalls(colls,FB,H_A0,H_A1,H_B0,H_B1,B1Y,B1C,gaps.concat([[1,ALC[0],ALC[1]]]));wallsV(inn,FB,H_A0,H_A1,H_B0,H_B1,B1Y,B1C,WALL,gaps.concat([[1,ALC[0],ALC[1]]]));
  /* =================== zones =================== */
  {const Z=regZone(FB,-150,82,-14,34,B3T-1.1-0.9,B1C+0.4,NAME,blu,B1Y,null);Z.floorC=B1Y;dbgR(FB,-150,82,-14,34,[0,255,255]);}
  dbgR(FJ,CA0,CA1,CB0,CB1,[255,128,0]);
  for(const [g,mat] of [[gb,MAT.top],[out,MAT.top],[fr,MAT.top]])if(!g.empty){const m=new THREE.Mesh(g.geo(),mat);m.castShadow=g!==fr;m.receiveShadow=true;scene.add(m);}
  if(!inn.empty){const m=new THREE.Mesh(inn.geo(),UGMAT);scene.add(m);}
  flushAtlas();flushLights();
  if(!glass.empty){const m=new THREE.Mesh(glass.geo(),GLASSMAT);m.renderOrder=3;scene.add(m);}
  {const c=FJ.W(4,-8);addLabel('戸塚駅','JR東海道線・横須賀線・ブルーライン',c[0],ROOF+7,c[1],'st','#2e8b3d',700,0.8);}
}
ST_CUSTOM[NAME]={lines:new Set(['jr','blu']),build};
})();
/* ================= 大和駅 (小田急江ノ島線・相鉄本線) =================
   From the station descriptions (Wikipedia, 小田急「駅立体図」, 相鉄「駅構内マップ」), OSM and the aerial photo:
   - 小田急: 高架駅, two island platforms / four tracks (2面4線). From east to west: 1 (下り待避), 2 (下り本線), 3 (上り本線),
     4 (上り待避); 1・2 = 藤沢・片瀬江ノ島方面, 3・4 = 相模大野・新宿方面. Fast trains overtake locals here.
   - 相鉄: 地下駅 (B1), one island platform (1面2線) under the old surface right of way (now the プロムナード).
     1番線 (south) 海老名方面 / orange wall band, 2番線 (north) 横浜方面 / light-blue wall band.
   - 1F: one concourse under the 小田急 viaduct, all inside the gates: 相鉄口 at the north end, 小田急口 at the south end
     (two steps down to the street), the 乗換改札 between them. From the 小田急 part four stairs go up (A/C towards
     藤沢, B/D with escalators towards 相模大野), from the 相鉄 part two stairs go down to B1 (west one westwards,
     east one eastwards) with escalators, and lifts on all three platforms.
   - 駅ビル「プロス」 stands against the east side of the viaduct (OSM building, left to the city layer).
   Frame F: origin on the 小田急 centre line at the station, +a towards 相模大野 (NNW), +b east.
   Frame G: origin on the 相鉄 island centre line, +a towards 海老名 (west), +b north. */
(()=>{
const NAME='大和';
const PY=70.5,PYS=55.3,FL=62.95;            // 小田急 rail level (viaduct), 相鉄 rail level (B1), 1F concourse floor
const S_OD=15541.3,S_SO=17319.0,SOFF=7.8;   // station s on each line; the 相鉄 island centre lies 7.8 m north of the line
PROF_ADJ.push({key:'odn',s0:S_OD-130,s1:S_OD+118,y:PY,blend:150},
              {key:'sot',s0:S_SO-140,s1:S_SO+440,y:PYS,blend:300});   // the 相鉄 tunnel runs on to its real portal near x=-2877
LANE_ADJ.push({key:'sot',s0:S_SO-112,s1:S_SO+112,lo:SOFF-7.2,hi:SOFF+7.2,blend:150});
{const O=[-2353.8,-14519.9],A=Math.atan2(-0.922,-0.387);
  BLD_CLEAR.push([O[0],O[1],A,128,18.6]);                         // the OSM station building is the viaduct itself
  PLAT_CLEAR.push([O[0],O[1],A,130,22]);}                         // OSM platforms (both lines) are rebuilt by hand
const ZN=-14555.5,ZS=-14502.0,ZFN=-14558.5,ZFS=-14499.6;          // building / forecourt edges (E–W lines, OSM)
const ZGN=-14552.0,ZGS=-14502.6,ZGT=-14532.5;                     // 相鉄口, 小田急口, 乗換改札 gate lines
const BW=-17.3,BE=17.9;                                           // concourse side walls (F b): the flats on the west and プロス on the east stand right against them
const XSW=-2366,XSE=-2349;                                        // tops of the two 相鉄 stairs (world x on the island axis)
/* ---------- small helpers ---------- */
function seg(gb,colls,x0,z0,x1,z1,y0,y1,th,col,faces=63){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<0.05)return;const ux=dx/L,uz=dz/L;
  gb.obox((x0+x1)/2,(z0+z1)/2,ux,uz,L/2,th/2,y0,y1,col,faces);if(colls)colls.push(addOBB((x0+x1)/2,(z0+z1)/2,L/2,th/2,Math.atan2(uz,ux),y0,y1));}
/* polygon slab with polygon holes: top (and bottom) faces, edges, one collider that knows its holes */
function polySlab(gb,outline,holes,y,th,colTop,colBot,colEdge,colls){const v2=a=>a.map(p=>new THREE.Vector2(p[0],p[1]));
  const tris=THREE.ShapeUtils.triangulateShape(v2(outline),holes.map(v2));const all=[...outline,...holes.flat()];
  for(const t of tris){const A=all[t[0]],B=all[t[1]],C=all[t[2]];if(colTop)gb.tri([A[0],y,A[1]],[B[0],y,B[1]],[C[0],y,C[1]],0,1,0,colTop);if(colBot)gb.tri([A[0],y-th,A[1]],[B[0],y-th,B[1]],[C[0],y-th,C[1]],0,-1,0,colBot);}
  if(colEdge)for(const ring of [outline,...holes])for(let i=0;i<ring.length;i++){const p=ring[i],q=ring[(i+1)%ring.length];const dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<0.01)continue;
    gb.quad([p[0],y-th,p[1]],[q[0],y-th,q[1]],[q[0],y,q[1]],[p[0],y,p[1]],dz/l,0,-dx/l,colEdge);gb.quad([p[0],y-th,p[1]],[q[0],y-th,q[1]],[q[0],y,q[1]],[p[0],y,p[1]],-dz/l,0,dx/l,colEdge);}
  if(colls){const f=[];for(const p of outline)f.push(p[0],p[1]);const b=addPoly(f,y-th,y);b.tag=0;if(holes.length)b.holes=holes;colls.push(b);return b;}}
/* one band of a platform along a line (path offsets o0→o1), with a bottom face; tactile strips on the o0 side if it is a track edge */
function platPiece(gb,colls,l,s0,s1,o0,o1,top,tactile){if(s1-s0<0.2)return;const N=Math.max(1,Math.ceil((s1-s0)/10));const A=[],B=[];const y0=top-1.45;
  for(let i=0;i<=N;i++){const s=s0+(s1-s0)*i/N;const a=l.path.at(s,o0),b=l.path.at(s,o1);A.push([a.x,a.z]);B.push([b.x,b.z]);}
  const deck=C_('#d6d0c2'),edge=C_('#bdb6a8'),bot=C_('#a9a49a');
  for(let i=0;i<N;i++){const a=A[i],b=A[i+1],c=B[i+1],d=B[i];gb.quad([a[0],top,a[1]],[b[0],top,b[1]],[c[0],top,c[1]],[d[0],top,d[1]],0,1,0,deck);gb.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y0,c[1]],[d[0],y0,d[1]],0,-1,0,bot);}
  const side=(P,Q,sg)=>{const dx=Q[0]-P[0],dz=Q[1]-P[1],l=Math.hypot(dx,dz)||1;gb.quad([P[0],y0,P[1]],[Q[0],y0,Q[1]],[Q[0],top,Q[1]],[P[0],top,P[1]],sg*dz/l,0,-sg*dx/l,edge);};
  const sg=Math.sign(o1-o0)||1;for(let i=0;i<N;i++){side(A[i],A[i+1],sg);side(B[i],B[i+1],-sg);}side(A[0],B[0],-sg);side(A[N],B[N],sg);
  if(tactile){const dir=sg;for(let i=0;i<N;i++){const sa=s0+(s1-s0)*i/N,sb=s0+(s1-s0)*(i+1)/N;for(const [q0,q1,c] of [[o0+dir*0.08,o0+dir*0.22,'#f4f4f2'],[o0+dir*0.85,o0+dir*1.15,'#f2d33c']]){const P=l.path.at(sa,q0),Q=l.path.at(sb,q0),R=l.path.at(sb,q1),S=l.path.at(sa,q1);gb.quad([P.x,top+0.012,P.z],[Q.x,top+0.012,Q.z],[R.x,top+0.012,R.z],[S.x,top+0.012,S.z],0,1,0,C_(c));}}}
  const f=[];for(const p of A)f.push(p[0],p[1]);for(const p of B.slice().reverse())f.push(p[0],p[1]);const b=addPoly(f,top-1.2,top);b.tag=0;b.plat=true;}
/* path interval [s0,s1] minus holes */
function minus(s0,s1,holes){let out=[[s0,s1]];for(const [h0,h1] of holes){const n=[];for(const [a,b] of out){if(h1<=a||h0>=b){n.push([a,b]);continue;}if(h0>a)n.push([a,h0]);if(h1<b)n.push([h1,b]);}out=n;}return out;}
/* stair flight with sloped glass balustrades and side colliders: top at (a,b) of frame Fr, descending along +a (da=1) or -a (da=-1) */
function flightR(gb,glass,colls,Fr,a,b,da,yTop,yBot,w){const ang=Fr.ang+(da>0?0:Math.PI);const p=Fr.W(a,b);const run=stairsGB(gb,colls,p[0],p[1],ang,yTop,yBot,w);
  const rc=C_('#8d969d'),gc=C_('#bfd3df');
  for(const sd of [-1,1]){const bb=b+sd*(w/2+0.06);const P0=Fr.W(a,bb),P1=Fr.W(a+da*run,bb);const nx=Fr.vx*sd,nz=Fr.vz*sd;
    glass.quad([P0[0],yTop+0.05,P0[1]],[P1[0],yBot+0.05,P1[1]],[P1[0],yBot+1.0,P1[1]],[P0[0],yTop+1.0,P0[1]],nx,0,nz,gc);
    gb.quad([P0[0],yTop+1.0,P0[1]],[P1[0],yBot+1.0,P1[1]],[P1[0],yBot+1.07,P1[1]],[P0[0],yTop+1.07,P0[1]],nx,0,nz,rc);gb.quad([P0[0],yTop+1.0,P0[1]],[P1[0],yBot+1.0,P1[1]],[P1[0],yBot+1.07,P1[1]],[P0[0],yTop+1.07,P0[1]],-nx,0,-nz,rc);
    for(let d=0;d<run-0.3;d+=1.26){const c=Fr.W(a+da*(d+0.63),bb);const h=yTop-(d+0.63)*(yTop-yBot)/run;colls.push(addOBB(c[0],c[1],0.63,0.06,Fr.ang,h-1.0,h+1.1));}}
  return run;}
/* a rail (glass panel + handrail + collider) between two world points at floor y */
function railSeg(gb,glass,colls,x0,z0,x1,z1,y){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<0.05)return;const ux=dx/L,uz=dz/L;const cx=(x0+x1)/2,cz=(z0+z1)/2;
  glass.obox(cx,cz,ux,uz,L/2,0.03,y,y+1.05,C_('#bfd3df'));gb.obox(cx,cz,ux,uz,L/2,0.05,y+1.05,y+1.12,C_('#8d969d'));colls.push(addOBB(cx,cz,L/2,0.08,Math.atan2(uz,ux),y,y+1.12));}
function rectRails(gb,glass,colls,Fr,a0,a1,b0,b1,y,open){const P=[Fr.W(a0,b0),Fr.W(a1,b0),Fr.W(a1,b1),Fr.W(a0,b1)];for(let i=0;i<4;i++){if(open===i)continue;const p=P[i],q=P[(i+1)%4];railSeg(gb,glass,colls,p[0],p[1],q[0],q[1],y);}}
/* ---------- sign atlas: operator-style boards drawn once into one texture, all signs in one mesh ---------- */
const AW=2048,AH=1024,SW=512,SH=128;let atlas=null,actx=null,slotN=0;const SLOT=new Map();
function slot(key,draw){if(SLOT.has(key))return SLOT.get(key);const i=slotN++;const x0=(i%4)*SW,y0=Math.floor(i/4)*SH;actx.save();actx.translate(x0,y0);actx.beginPath();actx.rect(0,0,SW,SH);actx.clip();draw(actx);actx.restore();
  const r=[x0/AW,1-(y0+SH)/AH,(x0+SW)/AW,1-y0/AH];SLOT.set(key,r);return r;}
const FONT='"M PLUS Rounded 1c","Hiragino Sans","Noto Sans JP",sans-serif';
function txt(x,s,px,cx,cy,col,w=800,align='center',maxW=480){x.fillStyle=col;x.font=`${w} ${px}px ${FONT}`;x.textAlign=align;x.textBaseline='middle';x.fillText(s,cx,cy,maxW);}
function rrect(x,x0,y0,w,h,r){x.beginPath();x.moveTo(x0+r,y0);x.arcTo(x0+w,y0,x0+w,y0+h,r);x.arcTo(x0+w,y0+h,x0,y0+h,r);x.arcTo(x0,y0+h,x0,y0,r);x.arcTo(x0,y0,x0+w,y0,r);x.closePath();}
const ODC='#2288cc',SOC='#0c1e56',SON='#0072c2',SOO='#f08300';
function odBadge(x,cx,cy,s){x.lineWidth=4*s;x.strokeStyle=ODC;x.fillStyle='#fff';rrect(x,cx-24*s,cy-24*s,48*s,48*s,6*s);x.fill();x.stroke();txt(x,'OE',13*s,cx,cy-11*s,ODC,800);txt(x,'05',22*s,cx,cy+8*s,ODC,800);}
function soBadge(x,cx,cy,s){x.fillStyle='#fff';rrect(x,cx-24*s,cy-24*s,48*s,48*s,7*s);x.fill();x.fillStyle=SON;rrect(x,cx-20*s,cy-20*s,40*s,40*s,5*s);x.fill();txt(x,'SO',13*s,cx,cy-9*s,'#fff',800);x.fillStyle=SOO;x.fillRect(cx-14*s,cy-0.5*s,28*s,2*s);txt(x,'14',19*s,cx,cy+10*s,'#fff',800);}
function odName(x,left,right){x.fillStyle='#fff';x.fillRect(0,0,SW,SH);txt(x,'大和',62,256,44,'#1b1f24',800);txt(x,'やまと   Yamato',19,256,84,'#4b5a66',600);odBadge(x,52,48,1.15);
  x.fillStyle=ODC;x.fillRect(0,100,SW,28);txt(x,left,17,10,114,'#fff',700,'left',240);txt(x,right,17,502,114,'#fff',700,'right',240);}
function soName(x,left,right){x.fillStyle=SOC;x.fillRect(0,0,SW,SH);x.fillStyle=SOO;x.fillRect(0,97,SW,3);txt(x,'大和',62,256,44,'#fff',800);txt(x,'やまと   Yamato',19,256,84,'#cfd8e6',600);soBadge(x,52,48,1.2);
  txt(x,left,17,10,114,'#fff',700,'left',240);txt(x,right,17,502,114,'#fff',700,'right',240);}
function infoSign(x,bg,num,main,sub,fg='#fff'){x.fillStyle=bg;x.fillRect(0,0,SW,SH);let tx=256;if(num){x.fillStyle='#fff';rrect(x,14,18,num.length>2?150:92,92,10);x.fill();txt(x,num,num.length>2?44:62,14+(num.length>2?75:46),66,bg,800);tx=num.length>2?336:292;}
  txt(x,main,sub?40:48,tx,sub?50:64,fg,800,'center',num?(num.length>2?320:400):480);if(sub)txt(x,sub,20,tx,96,fg==='#fff'?'#dfe8f2':'#33404a',600,'center',num?(num.length>2?320:400):480);}
function mkAtlas(){const cv=document.createElement('canvas');cv.width=AW;cv.height=AH;actx=cv.getContext('2d');actx.fillStyle='#888';actx.fillRect(0,0,AW,AH);
  slot('odE',x=>odName(x,'← 桜ヶ丘 OE 06','鶴間 OE 04 →'));slot('odW',x=>odName(x,'← 鶴間 OE 04','桜ヶ丘 OE 06 →'));
  slot('soN',x=>soName(x,'← 瀬谷 SO 13','相模大塚 SO 15 →'));slot('soS',x=>soName(x,'← 相模大塚 SO 15','瀬谷 SO 13 →'));
  slot('od12',x=>infoSign(x,ODC,'1・2','藤沢・片瀬江ノ島方面','for Fujisawa / Katase-Enoshima'));slot('od34',x=>infoSign(x,ODC,'3・4','相模大野・新宿方面','for Sagami-Ōno / Shinjuku / 千代田線'));
  slot('od1',x=>infoSign(x,ODC,'1','藤沢・片瀬江ノ島方面','for Fujisawa / Katase-Enoshima'));slot('od2',x=>infoSign(x,ODC,'2','藤沢・片瀬江ノ島方面','for Fujisawa / Katase-Enoshima'));
  slot('od3',x=>infoSign(x,ODC,'3','相模大野・新宿方面','for Sagami-Ōno / Shinjuku'));slot('od4',x=>infoSign(x,ODC,'4','相模大野・新宿方面','for Sagami-Ōno / Shinjuku'));
  slot('so1',x=>infoSign(x,SOC,'1','海老名方面','for Ebina'));slot('so2',x=>infoSign(x,SOC,'2','横浜・湘南台・羽沢横浜国大方面','for Yokohama / Shōnandai / Hazawa'));
  slot('gSO',x=>infoSign(x,SOC,'','相鉄線','Sotetsu Line  SO 14'));slot('gOD',x=>infoSign(x,ODC,'','小田急線','Odakyu Line  OE 05'));
  slot('xSO',x=>infoSign(x,SOC,'','相鉄線 のりかえ','Transfer to Sotetsu Line'));slot('xOD',x=>infoSign(x,ODC,'','小田急線 のりかえ','Transfer to Odakyu Line'));
  slot('eSO',x=>{x.fillStyle=SOC;x.fillRect(0,0,SW,SH);soBadge(x,62,64,1.6);txt(x,'大和駅  相鉄口',52,300,52,'#fff',800,'center',380);txt(x,'Yamato Sta.  Sotetsu Line ・ 小田急線',20,300,100,'#dfe8f2',600,'center',380);});
  slot('eOD',x=>{x.fillStyle='#fff';x.fillRect(0,0,SW,SH);odBadge(x,62,60,1.6);txt(x,'大和駅  小田急口',52,300,50,'#1b1f24',800,'center',380);x.fillStyle=ODC;x.fillRect(0,92,SW,36);txt(x,'Yamato Sta.  Odakyu Line ・ 相鉄線',20,300,110,'#fff',600,'center',380);});
  slot('pros',x=>{x.fillStyle='#f4efe4';x.fillRect(0,0,SW,SH);txt(x,'PROS',64,170,62,'#c0392b',800);txt(x,'大和駅ビル プロス',30,370,62,'#3a3f45',800,'center',250);});
  slot('hOD12',x=>infoSign(x,'#ffffff','1・2','番ホーム  藤沢・片瀬江ノ島','Platforms 1・2  for Fujisawa','#1b1f24'));slot('hOD34',x=>infoSign(x,'#ffffff','3・4','番ホーム  相模大野・新宿','Platforms 3・4  for Shinjuku','#1b1f24'));
  slot('hSO',x=>infoSign(x,SOC,'B1','相鉄線ホーム','海老名・横浜方面  Sotetsu Platform'));
  slot('exN',x=>infoSign(x,'#f2d33c','','出口  相鉄口 ↑','Exit  Sotetsu Gate (North)','#1b1f24'));slot('exS',x=>infoSign(x,'#f2d33c','','出口  小田急口 ↓','Exit  Odakyu Gate (South)','#1b1f24'));
  slot('shop',x=>infoSign(x,'#2a7ab8','','ODAKYU SHOP','','#fff'));slot('ist',x=>infoSign(x,'#d0021b','','station IST','','#fff'));slot('wc',x=>infoSign(x,'#5a6670','','トイレ','Toilets','#fff'));
  atlas=new THREE.CanvasTexture(cv);atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=4;}
/* a board in the sign mesh: centre (x,y,z), right vector (rx,rz) as seen from the front, width/height, front slot, back slot (or null) */
function board(sg,x,y,z,rx,rz,w,h,front,back){const P=(sx,sy,d)=>[x+rx*sx*w/2+(-rz)*d,y+sy*h/2,z+rz*sx*w/2+rx*d];const nx=-rz,nz=rx; // front normal (toward the viewer)
  const put=(r,sgn)=>{const d=sgn*0.035;const A=sgn>0?P(-1,-1,d):P(1,-1,d),B=sgn>0?P(1,-1,d):P(-1,-1,d),C=sgn>0?P(1,1,d):P(-1,1,d),D=sgn>0?P(-1,1,d):P(1,1,d);
    sg.quad(A,B,C,D,nx*sgn,0,nz*sgn,_col.set('#fff'),[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]);};
  put(SLOT.get(front),1);put(SLOT.get(back||front),-1);}
/* ---------- build ---------- */
function build(){
  const odn=LINES.odn,sot=LINES.sot;const sC=odn.stByName.get(NAME).s,sS=sot.stByName.get(NAME).s;
  if(Math.abs(sC-S_OD)>2||Math.abs(sS-S_SO)>2)console.warn('大和: station s moved',sC,sS);
  const p0=odn.path.at(sC);const ANG=Math.atan2(p0.tz,p0.tx);const F=stFrame(p0.x,p0.z,ANG);
  const toF=(x,z)=>{const dx=x-F.ox,dz=z-F.oz;return [dx*F.ux+dz*F.uz,dx*F.vx+dz*F.vz];};
  const aAtZ=(z,b)=>(z-F.oz-b*F.vz)/F.uz;const WZ=(z,b)=>F.W(aAtZ(z,b),b);
  const q0=sot.path.at(sS,SOFF);const G=stFrame(q0.x,q0.z,Math.atan2(q0.tz,q0.tx));const W0=stFrame(0,0,0);
  const TOP=odn.path.py(sC)+1.1,TOPS=sot.path.py(sS)+1.1,CEILS=TOPS+3.6,DECK0=TOP-2.8,DECK1=TOP-1.4,CCEIL=FL+4.2;
  const gb=new GB(),colls=[],inn=new GB(),glass=new GB(),sg=new GB(),lg=new GB();inn.glass=glass;mkAtlas();
  const WALL=C_('#eeebe4'),TILE=C_('#d9d4c9'),CEIL=C_('#f2f1ec'),CONC=C_('#c9c5bb'),DARK=C_('#3a3f45'),ODB=C_(ODC),SON_=C_(SOC);
  /* --- line data the generic pass got wrong here: the whole station is on the viaduct, the 相鉄 tunnel is longer --- */
  {const f=odn.path.flags;for(let i=Math.round((sC+10)/10);i<=Math.round((sC+220)/10)&&i<f.length;i++)if(f[i]===0)f[i]=1;
   const g=sot.path.flags;for(let i=Math.round((S_SO+130)/10);i<=Math.round((S_SO+512)/10)&&i<g.length;i++)g[i]=2;}
  // generic bridge piers on the centre line inside the station are replaced by the viaduct's own bents
  {let n=0;for(const bt of BATCH.values()){const keep=[];for(const it of bt.items){if(it.geo===CYL&&Math.abs(it.o.position.x-p0.x)<320&&Math.abs(it.o.position.z-p0.z)<320){const r=odn.path.near(it.o.position.x,it.o.position.z);if(r.d<2&&r.s>sC-230&&r.s<sC+240){n++;
      const k=Math.floor(it.o.position.x/CELL)*65536+Math.floor(it.o.position.z/CELL);const a=COLL.get(k)||[];const hit=a.filter(b=>b.t===0&&Math.abs(b.cx-it.o.position.x)<0.01&&Math.abs(b.cz-it.o.position.z)<0.01);if(hit.length)removeColl(hit);continue;}}keep.push(it);}bt.items=keep;}
   console.log('LOG 大和: generic piers removed',n);}
  // OSM tracks on the viaduct take the 小田急 rail level (the passing tracks were picking up the 相鉄 tunnel below)
  for(const t of TRACKS){const a=t.pts;if(!t.ys)continue;let near=false;for(let i=0;i<a.length;i+=2)if(Math.abs(a[i]-p0.x)<300&&Math.abs(a[i+1]-p0.z)<300){near=true;break;}if(!near)continue;
    for(let i=0;i<a.length;i+=2){const r=odn.path.near(a[i],a[i+1]);if(r.d<18&&Math.abs(r.s-sC)<260)t.ys[i/2]=odn.path.py(r.s);}}
  /* =============== 2F: 小田急 viaduct, two island platforms =============== */
  const RUN_O=Math.ceil((TOP-FL)/0.28)*0.42,RUN_E=(TOP-FL)/Math.tan(30*Math.PI/180);
  const aF_AC=-1.0,aT_AC=aF_AC-RUN_O,aF_BD=5.0,aT_BD=aF_BD+RUN_O,aTE=aF_BD+RUN_E;  // stair feet / tops (F a)
  const BS0=6.75,BS1=9.65,BE1=11.0,BIN=3.45,BOUT=12.9,BC=8.2,BESC=10.35;            // island bands (|b|)
  const sA=sC-110,sB=sC+99;const EL=2.25;                                           // platform ends, lifts at a=EL
  // the two 相鉄 stair wells (G frame), their tops on the island axis; rooms of the concourse (F frame)
  const aW=(XSW-G.ox)/G.ux,aE=(XSE-G.ox)/G.ux;const RUN_S=Math.ceil((FL-TOPS)/0.28)*0.42,RUN_SE=(FL-TOPS)/Math.tan(30*Math.PI/180);
  const WELL=[{a0:aW,a1:aW+4.4,b0:-2.7,b1:2.7,da:1,top:aW},{a0:aE-4.4,a1:aE,b0:-2.2,b1:2.4,da:-1,top:aE}];
  const gRect=(a0,a1,b0,b1)=>[G.W(a0,b0),G.W(a1,b0),G.W(a1,b1),G.W(a0,b1)];
  const fRect=(a0,a1,b0,b1)=>[F.W(a0,b0),F.W(a1,b0),F.W(a1,b1),F.W(a0,b1)];
  const flat=r=>{const f=[];for(const p of r)f.push(p[0],p[1]);return f;};
  const ROOMS={odToilet:[7,15.5,BW,-13.2],odShop:[-11,-7.5,-1.6,1.6],odOffice:[-21,-14.5,12.8,BE],soOffice:[31,40,BW,-13.2],soShop:[22.5,27,13.5,BE]};
  const KEEPOUT=[];for(const w of WELL)KEEPOUT.push(flat(gRect(w.a0-1,w.a1+1,w.b0-1,w.b1+1)));
  for(const k in ROOMS){const r=ROOMS[k];KEEPOUT.push(flat(fRect(r[0]-0.8,r[1]+0.8,r[2]-0.8,r[3]+0.8)));}
  for(const sd of [-1,1])KEEPOUT.push(flat(fRect(aT_AC-0.5,aT_BD+0.5,Math.min(sd*(BS0-0.5),sd*(BE1+0.5)),Math.max(sd*(BS0-0.5),sd*(BE1+0.5)))));
  KEEPOUT.push(flat(gRect((aW+aE)/2-1.8,(aW+aE)/2+1.8,-1.8,1.8)));
  for(const sd of [-1,1]){
    const bands=[[BIN,BS0,[],true],[BS0,BS1,[[sC+aT_AC,sC+aT_AC+5.0],[sC+aT_BD-5.0,sC+aT_BD]],false],[BS1,BE1,[[sC+aTE-5.0,sC+aTE]],false],[BE1,BOUT,[],false]];
    for(const [b0,b1,holes,tac] of bands)for(const [s0,s1] of minus(sA,sB,holes)){
      if(b1===BOUT)platPiece(gb,colls,odn,s0,s1,sd*BOUT,sd*b0,TOP,true);else platPiece(gb,colls,odn,s0,s1,sd*b0,sd*b1,TOP,tac);}
    const rp=[];for(const [s,o] of [[sA,sd*BIN],[sB,sd*BIN],[sB,sd*BOUT],[sA,sd*BOUT]]){const p=odn.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,TOP,odn,false,false);
    // stairs and escalator from the concourse (A/C go up towards 藤沢, B/D towards 相模大野)
    flightR(inn,glass,colls,F,aT_AC,sd*BC,1,TOP,FL,2.6);flightR(inn,glass,colls,F,aT_BD,sd*BC,-1,TOP,FL,2.6);
    escalatorVis(inn,F,aTE,sd*BESC,-1,TOP,FL,1.0);{const c=F.W(aF_BD+1.6,sd*BESC);colls.push(addOBB(c[0],c[1],1.6,0.6,ANG,FL,FL+1.2));}
    // railings round the openings on the platform
    {const y=TOP;const o=(a,b)=>F.W(a,sd*b);const R=(a0,b0,a1,b1)=>{const p=o(a0,b0),q=o(a1,b1);railSeg(gb,glass,colls,p[0],p[1],q[0],q[1],y);};
      R(aT_AC,BS0,aT_AC+5,BS0);R(aT_AC,BS1,aT_AC+5,BS1);R(aT_AC+5,BS0,aT_AC+5,BS1);
      R(aT_BD-5,BS0,aT_BD,BS0);R(aT_BD-5,BS0,aT_BD-5,BS1);R(aT_BD-5,BS1,aTE-5,BS1);R(aT_BD,BS1,aTE,BS1);R(aTE-5,BS1,aTE-5,BE1);R(aTE-5,BE1,aTE,BE1);}
    // lift between the stair feet (① on 3・4, ② on 1・2)
    {const c=F.W(EL,sd*BC);glass.obox(c[0],c[1],F.ux,F.uz,1.0,1.0,FL,TOP+2.6,C_('#a9c8d8'));for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=F.W(EL+u*1.0,sd*BC+v*1.0);gb.obox(q[0],q[1],F.ux,F.uz,0.07,0.07,FL,TOP+2.6,C_('#7d868d'));}
      gb.obox(c[0],c[1],F.ux,F.uz,1.1,1.1,TOP+2.6,TOP+2.9,C_('#7d868d'));colls.push(addOBB(c[0],c[1],1.05,1.05,ANG,FL,TOP+2.9));}
    // canopy over the island: roof in 5 m panels, darker roof lights, columns on the island axis
    {const cA=-104,cB=93,h=3.7;for(let a=cA;a<cB;a+=5){const p=odn.path.at(sC+a+2.5,sd*8.15);gb.obox(p.x,p.z,p.tx,p.tz,2.55,5.25,TOP+h,TOP+h+0.22,C_('#b9bfc4'),1|4|8|16|32);inn.obox(p.x,p.z,p.tx,p.tz,2.55,5.1,TOP+h-0.06,TOP+h,C_('#b9bcba'),2);
        if(((a-cA)/5)%2===0){const q=odn.path.at(sC+a+2.5,sd*8.15);gb.obox(q.x,q.z,q.tx,q.tz,1.4,2.2,TOP+h+0.22,TOP+h+0.26,C_('#5d6870'),1);}}
      for(let a=cA+4;a<cB;a+=15){if((a>aT_AC-1&&a<aT_AC+6)||(a>aT_BD-6&&a<aTE+1)||Math.abs(a-EL)<2)continue;const p=odn.path.at(sC+a,sd*BC);gb.obox(p.x,p.z,p.tx,p.tz,0.2,0.2,TOP,TOP+h,C_('#7a858e'));colls.push(addOBB(p.x,p.z,0.2,0.2,0,TOP,TOP+h));
        gb.obox(p.x,p.z,-p.tz,p.tx,0.12,4.9,TOP+h-0.55,TOP+h,C_('#7a858e'));}
      for(let a=cA+11;a<cB-6;a+=30){if((a>aT_AC-4&&a<aT_AC+8)||(a>aT_BD-8&&a<aTE+3)||Math.abs(a-EL)<4)continue;const q=odn.path.at(sC+a,sd*BC);gb.obox(q.x,q.z,q.tx,q.tz,0.9,0.22,TOP+0.42,TOP+0.48,C_('#2f6fb3'));gb.obox(q.x,q.z,q.tx,q.tz,0.9,0.03,TOP+0.48,TOP+0.85,C_('#2f6fb3'));gb.obox(q.x,q.z,q.tx,q.tz,0.05,0.2,TOP,TOP+0.42,C_('#8a949c'));colls.push(addOBB(q.x,q.z,0.9,0.25,ANG,TOP,TOP+0.85));}}
    // station name boards along both platform edges, 番線 signs across the island
    for(const a of [-82,-40,38,78])for(const bb of [BIN+1.9,BOUT-1.9]){const p=odn.path.at(sC+a,sd*bb);board(sg,p.x,TOP+2.75,p.z,p.tx,p.tz,2.3,0.575,'odE','odW');
      gb.obox(p.x,p.z,p.tx,p.tz,0.03,0.03,TOP+3.06,TOP+3.7,C_('#7a858e'));}
    for(const a of [-60,58]){const p=odn.path.at(sC+a,sd*BC);const r=[-p.tz,p.tx];board(sg,p.x,TOP+2.9,p.z,r[0],r[1],2.6,0.65,sd>0?'od12':'od34');gb.obox(p.x,p.z,p.tx,p.tz,0.03,0.03,TOP+3.22,TOP+3.7,C_('#7a858e'));
      for(const [bb,k] of [[BIN+1.2,sd>0?'od2':'od3'],[BOUT-1.2,sd>0?'od1':'od4']]){const q=odn.path.at(sC+a+6,sd*bb);board(sg,q.x,TOP+2.9,q.z,r[0],r[1],1.6,0.4,k);}}
  }
  // deck slab (the viaduct) with the stair openings, parapets, bents
  {const wAt=a=>a<-176||a>164?6.0:a<-130?lerp(6.0,17.4,(a+176)/46):a>118?lerp(17.4,6.0,(a-118)/46):17.4;
    const sD0=sC-200,sD1=sC+222;const L1=[],L2=[];for(let s=sD0;s<=sD1+0.01;s+=6){const w=wAt(s-sC);const a=odn.path.at(s,w),b=odn.path.at(s,-w);L1.push([a.x,a.z]);L2.push([b.x,b.z]);}
    const outline=[...L1,...L2.reverse()];const holes=[];
    const hp=(s0,s1,o0,o1)=>{const r=[];for(const [s,o] of [[s0,o0],[s1,o0],[s1,o1],[s0,o1]]){const p=odn.path.at(s,o);r.push([p.x,p.z]);}return r;};
    for(const sd of [-1,1]){holes.push(hp(sC+aT_AC-0.2,sC+aT_AC+7.4,sd*6.6,sd*9.8));holes.push(hp(sC+aT_BD-7.4,sC+aTE+0.2,sd*6.6,sd*11.1));}
    polySlab(gb,outline,holes,DECK1,DECK1-DECK0,C_('#8a8177'),null,C_('#c4bfb5'),colls);polySlab(inn,outline,holes,DECK1,DECK1-DECK0,null,C_('#9d998f'),null,null);
    for(const L of [L1,L2.slice().reverse()])for(let i=0;i<L.length-1;i++){const p=L[i],q=L[i+1];seg(gb,colls,p[0],p[1],q[0],q[1],DECK0,TOP+0.1,0.35,C_('#cfcabf'));}
    // bents: three columns where the deck is wide, one where it is narrow; none in roads or where the concourse needs the room
    const keep=[];const roadHit=(x,z)=>{for(const r of ROADS){const p=r.pts;if(Math.abs(p[0]-x)>400&&Math.abs(p[p.length-2]-x)>400)continue;for(let i=0;i+3<p.length;i+=2){const ax=p[i],az=p[i+1],bx=p[i+2],bz=p[i+3];const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1;let t=((x-ax)*dx+(z-az)*dz)/l2;t=clamp(t,0,1);if(Math.hypot(ax+dx*t-x,az+dz*t-z)<r.w/2+1.2)return true;}}return false;};
    for(let a=-194;a<=216;a+=12){const w=wAt(a);const bs=w>12?[-(w-1.8),0,w-1.8]:[0];const p=odn.path.at(sC+a);
      for(const b of bs){const q=odn.path.at(sC+a,b);const inC=q.z>ZN-1&&q.z<ZS+1&&b>BW-1&&b<BE+1;
        if(!inC&&roadHit(q.x,q.z))continue;if(KEEPOUT.some(k=>inPolyF(q.x,q.z,k)))continue;if(inC&&[ZGN,ZGS,ZGT].some(z=>Math.abs(q.z-z)<1.6))continue;
        const g=inC?FL:demH(q.x,q.z)-0.3;(inC?inn:gb).obox(q.x,q.z,p.tx,p.tz,0.5,0.5,g,DECK0,C_('#c9c5bb'));colls.push(addOBB(q.x,q.z,0.5,0.5,ANG,g,DECK0));}
      gb.obox(p.x,p.z,p.tx,p.tz,0.45,w-0.5,DECK0-0.6,DECK0,C_('#bdb8ad'),2|4|8|16|32);}}
  /* =============== 1F concourse =============== */
  // floor (with the forecourts) and its holes; one terrain hole per well
  {const outline=[WZ(ZFS,BW),WZ(ZFS,BE),WZ(ZFN,BE),WZ(ZFN,BW)];const holes=WELL.map(w=>gRect(w.a0,w.a1,w.b0,w.b1));
    polySlab(inn,outline,holes,FL,0.4,TILE,C_('#c4c0b6'),C_('#bdb6a8'),colls);
    for(const w of WELL){const c=G.W((w.a0+w.a1)/2,(w.b0+w.b1)/2);terrainHole(c[0],c[1],G.ang,(w.a1-w.a0)/2+0.1,(w.b1-w.b0)/2+0.1);}
    // guide band along the axis of the paid area, darker forecourt paving
    {const c=F.W(10,0);inn.obox(c[0],c[1],F.ux,F.uz,24,0.35,FL,FL+0.01,C_('#f2d33c'),1);}
    for(const [z0,z1] of [[ZFN,ZGN],[ZGS,ZFS]]){const r=[WZ(z1,BW),WZ(z1,BE),WZ(z0,BE),WZ(z0,BW)];const v2=r.map(p=>new THREE.Vector2(p[0],p[1]));for(const t of THREE.ShapeUtils.triangulateShape(v2,[])){const A=r[t[0]],B=r[t[1]],C=r[t[2]];inn.tri([A[0],FL+0.008,A[1]],[B[0],FL+0.008,B[1]],[C[0],FL+0.008,C[1]],0,1,0,C_('#c8c1b2'));}}
    // two steps down from the 小田急口 forecourt to the street, a kerb at the 相鉄口 side
    {const gS=Math.min(demH(...WZ(ZFS+1.5,-10)),demH(...WZ(ZFS+1.5,10)));const n=clamp(Math.round((FL-gS)/0.2),0,3);
      for(let i=0;i<n;i++){const h=FL-(i+1)*(FL-gS)/(n+1);const z0=ZFS+i*0.42,z1=z0+0.42;const r=[WZ(z1,BW),WZ(z1,BE),WZ(z0,BE),WZ(z0,BW)];const c=[(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2];
        const len=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]);inn.obox(c[0],c[1],1,0,len/2,0.21,gS-0.4,h,C_('#c9c3b6'));colls.push(addOBB(c[0],c[1],len/2,0.21,0,gS-0.4,h));}}}
  // side walls (with outside faces), fascias over the open ends, suspended ceiling with the stair openings
  {for(const b of [BW,BE]){const p=WZ(ZS,b),q=WZ(ZN,b);seg(inn,colls,p[0],p[1],q[0],q[1],FL,DECK0,0.3,WALL);if(b>0)continue;
      const s=b<0?-1:1;const p2=WZ(ZS,b+s*0.2),q2=WZ(ZN,b+s*0.2);seg(gb,null,p2[0],p2[1],q2[0],q2[1],FL-0.3,DECK0,0.12,C_('#d9d3c6'));
      for(let a=0;a<1;a+=0.125){const x0=lerp(p2[0],q2[0],a+0.02),z0=lerp(p2[1],q2[1],a+0.02),x1=lerp(p2[0],q2[0],a+0.105),z1=lerp(p2[1],q2[1],a+0.105);seg(gb,null,x0+s*F.vx*0.08,z0+s*F.vz*0.08,x1+s*F.vx*0.08,z1+s*F.vz*0.08,FL+2.6,FL+4.6,0.05,C_('#7f97a6'));}}
    for(const z of [ZN,ZS]){const p=WZ(z,BW),q=WZ(z,BE);seg(gb,null,p[0],p[1],q[0],q[1],FL+3.6,DECK1,0.4,C_('#d9d3c6'));seg(gb,null,p[0],p[1],q[0],q[1],FL+3.45,FL+3.6,0.5,ODB);}
    const ceil=[WZ(ZS,BW),WZ(ZS,BE),WZ(ZN,BE),WZ(ZN,BW)];const ch=[];for(const sd of [-1,1]){ch.push(fRect(aT_AC,aT_AC+10,sd>0?6.6:-9.8,sd>0?9.8:-6.6));ch.push(fRect(aT_BD-10,aTE+0.3,sd>0?6.6:-11.1,sd>0?11.1:-6.6));}
    polySlab(inn,ceil,ch,CCEIL+0.1,0.1,null,CEIL,null,null);
    for(const h of ch)for(let i=0;i<4;i++){const p=h[i],q=h[(i+1)%4];seg(inn,null,p[0],p[1],q[0],q[1],CCEIL,DECK0,0.12,WALL);}
    // light strips (skip the openings)
    for(let a=-24;a<46;a+=4.5)for(let b=-15.5;b<16;b+=5.2){const c=F.W(a,b);if(!inPolyF(c[0],c[1],flat(ceil)))continue;if(ch.some(h=>inPolyF(c[0],c[1],flat(h))))continue;lg.obox(c[0],c[1],F.ux,F.uz,1.4,0.16,CCEIL-0.04,CCEIL+0.05,C_('#ffffff'),2);}}
  // gate lines (E–W, as the station's own ends): partitions with the gate groups, machines on the free side
  const xAt=(z,b)=>WZ(z,b)[0];
  const gateLine=(z,gates,skip,face)=>{const xw=xAt(z,BW),xe=xAt(z,BE);const cut=[...gates.map(g=>[g[0]-g[1]/2-0.3,g[0]+g[1]/2+0.3]),...skip].sort((p,q)=>p[0]-q[0]);let x=xw;
    for(const [c0,c1] of cut){if(c0>x)partition(inn,colls,W0,x,z,c0,z,FL);x=Math.max(x,c1);}if(x<xe)partition(inn,colls,W0,x,z,xe,z,FL);
    for(const [cx,len] of gates){gatesGB(inn,colls,cx,z,1,0,len,FL);}};
  const wedgeX=(z,sd)=>{const x0=xAt(z,sd*(BS0-0.1)),x1=xAt(z,sd*(BS1+0.1));return [Math.min(x0,x1),Math.max(x0,x1)];};
  {const xg=xAt(ZGT,0);gateLine(ZGT,[[xg,9]],[wedgeX(ZGT,-1),wedgeX(ZGT,1)]);
    board(sg,xg,FL+3.15,ZGT,-1,0,4.2,1.05,'xOD','xSO');inn.obox(xg,ZGT,1,0,5.2,0.12,FL+2.55,FL+2.75,C_('#2f3940'));}
  {const xg=xAt(ZGN,-2.5);gateLine(ZGN,[[xg,11]],[]);board(sg,xg,FL+3.1,ZGN,-1,0,4.4,1.1,'gSO','exN');inn.obox(xg,ZGN,1,0,6.0,0.1,FL+2.45,FL+2.62,SON_);
    machinesGB(inn,colls,xAt(ZGN-1.0,8),ZGN-1.0,1,0,5,FL);machinesGB(inn,colls,xAt(ZGN-1.0,-12.5),ZGN-1.0,1,0,3,FL);}
  {const xg=xAt(ZGS,-3.0);gateLine(ZGS,[[xg,11]],[]);board(sg,xg,FL+3.1,ZGS,1,0,4.4,1.1,'gOD','exS');inn.obox(xg,ZGS,1,0,6.0,0.1,FL+2.45,FL+2.62,ODB);
    machinesGB(inn,colls,xAt(ZGS+0.9,-14),ZGS+0.9,1,0,4,FL);machinesGB(inn,colls,xAt(ZGS+0.9,9.5),ZGS+0.9,1,0,3,FL);}
  // rooms: toilets, offices, kiosks
  {const room=(r,col,band,key)=>{const [a0,a1,b0,b1]=r;const c=F.W((a0+a1)/2,(b0+b1)/2);inn.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2,(b1-b0)/2,FL,FL+3.0,C_('#f3efe6'));inn.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2+0.05,(b1-b0)/2+0.05,FL+3.0,FL+3.4,C_(band));colls.push(addOBB(c[0],c[1],(a1-a0)/2,(b1-b0)/2,ANG,FL,FL+3.4));
      if(key){const bb=b0>-1&&b1<1?b1:(b0<0?b1:b0);const s=F.W((a0+a1)/2,bb+(b0<0?0.06:-0.06));board(sg,s[0],FL+3.2,s[1],b0<0?F.ux:-F.ux,b0<0?F.uz:-F.uz,Math.min(a1-a0-0.6,3.2),0.6,key);}};
    room(ROOMS.odToilet,'#5a6670',null,'wc');room(ROOMS.odShop,'#2a7ab8',null,'shop');room(ROOMS.odOffice,ODC,null,null);room(ROOMS.soOffice,SOC,null,null);room(ROOMS.soShop,'#d0021b',null,'ist');}
  // signs over the stair feet
  for(const sd of [-1,1]){const k=sd>0?'hOD12':'hOD34';const p=F.W(aF_AC+1.2,sd*BC),q=F.W(aF_BD-1.2,sd*BC);board(sg,p[0],FL+3.3,p[1],-F.vx,-F.vz,3.0,0.75,k);board(sg,q[0],FL+3.3,q[1],F.vx,F.vz,3.0,0.75,k);
    inn.obox(p[0],p[1],F.ux,F.uz,0.03,0.03,FL+3.7,CCEIL,C_('#7a858e'));inn.obox(q[0],q[1],F.ux,F.uz,0.03,0.03,FL+3.7,CCEIL,C_('#7a858e'));}
  // exterior signs on the fascias, the station-building sign on プロス
  {const n=WZ(ZN-0.25,-1);board(sg,n[0],FL+4.7,n[1],-1,0,6.4,1.6,'eSO','eSO');const n2=WZ(ZN-0.25,12);board(sg,n2[0],FL+4.7,n2[1],-1,0,4.4,1.1,'gOD','gOD');
    const s=WZ(ZS+0.25,-2);board(sg,s[0],FL+4.7,s[1],1,0,6.4,1.6,'eOD','eOD');const s2=WZ(ZS+0.25,-14);board(sg,s2[0],FL+4.7,s2[1],1,0,4.4,1.1,'gSO','gSO');
    board(sg,-2334,FL+9.5,-14555.4,-1,0,7.2,1.8,'pros','pros');}
  /* =============== B1: 相鉄 island platform =============== */
  {const s0=sS-108,s1=sS+108;const hb=9.8;const a0=-114,a1=114;
    roomShell(inn,G,a0,a1,-hb,hb,PYS-0.3,CEILS,C_('#e4e6ea'),C_('#6f6a63'),null);{const f=addPoly(flat(gRect(a0,a1,-hb,hb)),PYS-1.0,PYS-0.3);f.tag=0;}
    const holes=[...WELL.map(w=>[Math.min(w.top,w.top+w.da*7.8),Math.max(w.top,w.top+w.da*7.8),w.b0,w.b1]),[(aW+aE)/2-1.1,(aW+aE)/2+1.1,-1.1,1.1]];
    slabWithHoles(inn,colls,G,a0,a1,-hb,hb,CEILS+0.3,0.3,holes,CEIL,CEIL);
    // wall colour bands (1番線 orange on the south wall, 2番線 light blue on the north wall), name boards on the walls
    for(const [b,c] of [[-hb+0.02,'#f08300'],[hb-0.02,'#58b7e8']]){const p=G.W(0,b);inn.obox(p[0],p[1],G.ux,G.uz,a1,0.03,PYS+1.6,PYS+2.3,C_(c));}
    for(let a=-90;a<=90;a+=30){for(const b of [-hb+0.05,hb-0.05]){const p=G.W(a,b);const r=b<0?[G.ux,G.uz]:[-G.ux,-G.uz];board(sg,p[0],PYS+3.1,p[1],r[0],r[1],2.8,0.7,b<0?'soN':'soS',b<0?'soN':'soS');}}
    for(const sd of [-1,1])platPiece(inn,colls,sot,s0,s1,SOFF+sd*(7.2-1.575),SOFF,TOPS,true);
    const rp=[];for(const [s,o] of [[s0,SOFF-5.625],[s1,SOFF-5.625],[s1,SOFF+5.625],[s0,SOFF+5.625]]){const p=sot.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,TOPS,sot,true,false);
    // columns, benches, hanging name boards and 番線 signs
    const busy=a=>WELL.some(w=>a>Math.min(w.top,w.top+w.da*RUN_SE)-1.5&&a<Math.max(w.top,w.top+w.da*RUN_SE)+1.5)||Math.abs(a-(aW+aE)/2)<2.2;
    for(let a=-100;a<=100;a+=10)for(const b of [-3.4,3.4]){const p=G.W(a,b);inn.obox(p[0],p[1],G.ux,G.uz,0.35,0.35,TOPS,CEILS,C_('#dfe3e8'));colls.push(addOBB(p[0],p[1],0.35,0.35,G.ang,TOPS,CEILS));}
    for(let a=-95;a<=95;a+=20){if(busy(a))continue;const p=G.W(a,0);inn.obox(p[0],p[1],G.ux,G.uz,1.0,0.25,TOPS+0.42,TOPS+0.48,C_('#2c4a8a'));inn.obox(p[0],p[1],G.ux,G.uz,0.06,0.2,TOPS,TOPS+0.42,C_('#8a949c'));colls.push(addOBB(p[0],p[1],1.0,0.28,G.ang,TOPS,TOPS+0.5));}
    for(const a of [-70,-35,40,75]){if(busy(a))continue;const p=G.W(a,0);board(sg,p[0],TOPS+2.75,p[1],G.ux,G.uz,2.4,0.6,'soN','soS');}
    for(const a of [-55,58]){const p=G.W(a,0);for(const [b,k] of [[-2.2,'so1'],[2.2,'so2']]){const q=G.W(a,b);board(sg,q[0],TOPS+2.95,q[1],G.vx,G.vz,2.0,0.5,k);}}
    // stairs + escalators up to the concourse, the shafts around them, railings at the top
    flightR(inn,glass,colls,G,aW,0,1,FL,TOPS,2.6);escalatorVis(inn,G,aW,-2.0,1,FL,TOPS,1.0);escalatorVis(inn,G,aW,2.0,1,FL,TOPS,1.0);
    flightR(inn,glass,colls,G,aE,-0.4,-1,FL,TOPS,2.6);escalatorVis(inn,G,aE,1.75,-1,FL,TOPS,1.0);
    for(const w of WELL){const e0=Math.min(w.top,w.top+w.da*7.8),e1=Math.max(w.top,w.top+w.da*7.8);roomShell(inn,G,e0,e1,w.b0,w.b1,CEILS,FL-0.4,WALL,null,null);
      rectRails(inn,glass,colls,G,w.a0,w.a1,w.b0,w.b1,FL,w.da>0?3:1);   // open at the stair top
      const q=G.W(w.top-w.da*1.4,(w.b0+w.b1)/2);board(sg,q[0],FL+3.25,q[1],G.vx*w.da,G.vz*w.da,3.0,0.75,'hSO');}
    // lift from B1 to the concourse
    {const am=(aW+aE)/2;const c=G.W(am,0);glass.obox(c[0],c[1],G.ux,G.uz,1.0,1.0,TOPS,FL+2.6,C_('#a9c8d8'));gb.obox(c[0],c[1],G.ux,G.uz,1.1,1.1,FL+2.6,FL+2.9,C_('#7d868d'));
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const q=G.W(am+u,v);inn.obox(q[0],q[1],G.ux,G.uz,0.07,0.07,TOPS,FL+2.6,C_('#7d868d'));}colls.push(addOBB(c[0],c[1],1.05,1.05,G.ang,TOPS,FL+2.9));}
    // tunnels on beyond the hall
    for(const sd of [-1,1]){const c=G.W(sd*(a1+60),0);inn.obox(c[0],c[1],G.ux,G.uz,60,hb,PYS-0.3,CEILS,DARK,2|4|8);}
    for(let a=a0+4;a<a1;a+=6)for(const b of [-5.8,0,5.8]){const c=G.W(a,b);if(holes.some(h=>a>h[0]-1.6&&a<h[1]+1.6&&b>h[2]-0.3&&b<h[3]+0.3))continue;lg.obox(c[0],c[1],G.ux,G.uz,1.4,0.15,CEILS-0.05,CEILS+0.02,C_('#ffffff'),2);}
    // zones: the wells first (they win where volumes overlap), then the hall, then the concourse strips
    for(const w of WELL){const lo=Math.min(w.top-w.da*1.0,w.top+w.da*(RUN_S+1.5)),hi=Math.max(w.top-w.da*1.0,w.top+w.da*(RUN_S+1.5));const up0=Math.min(w.top-w.da*1.0,w.top+w.da*5.5),up1=Math.max(w.top-w.da*1.0,w.top+w.da*5.5);
      regZone(G,up0,up1,w.b0-0.6,w.b1+0.6,FL-4.5,FL+2.5,NAME,sot,FL,null,true);regZone(G,lo,hi,w.b0-0.6,w.b1+0.6,PYS-1.3,FL-3.0,NAME,sot,FL,null,true);}
    regZone(G,a0,a1,-hb,hb,PYS-1.3,CEILS+0.6,NAME,sot,FL,null,true);}
  {const N=6;for(let i=0;i<N;i++){const b0=lerp(BW,BE,i/N),b1=lerp(BW,BE,(i+1)/N);const aS=Math.max(aAtZ(ZFS-0.25,b0),aAtZ(ZFS-0.25,b1)),aN=Math.min(aAtZ(ZFN+0.25,b0),aAtZ(ZFN+0.25,b1));
      regZone(F,aS,aN,b0,b1,FL-1.0,FL+5.5,NAME,odn,FL,null,true);}}
  /* --- meshes: outdoor, indoor (self-lit), glass, lights, signs --- */
  if(!gb.empty){const m=new THREE.Mesh(gb.geo(),MAT.top);m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  if(!inn.empty){const m=new THREE.Mesh(inn.geo(),UGMAT);m.receiveShadow=true;scene.add(m);}
  if(!glass.empty){const m=new THREE.Mesh(glass.geo(),GLASSMAT);m.renderOrder=3;scene.add(m);}
  if(!lg.empty)scene.add(new THREE.Mesh(lg.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));
  if(!sg.empty)scene.add(new THREE.Mesh(sg.geo(),new THREE.MeshBasicMaterial({map:atlas})));
  console.log('LOG 大和: built, top',TOP.toFixed(2),'B1 top',TOPS.toFixed(2),'wells a',aW.toFixed(1),aE.toFixed(1));
}
ST_CUSTOM[NAME]={lines:new Set(['odn','sot']),build};
})();
/* ================= 横浜駅 (JR東日本・相鉄・横浜市営地下鉄ブルーライン) =================
   Sources: ja.wikipedia「横浜駅」駅構造, OSM (tracks, platforms ref 3;4–9;10, corridors level -1/-2, entrances),
   PLATEAU LOD2 (新相鉄ビル, JR横浜タワー), GSI aerial photo.
   - JR: ground station, 4 island platforms / 8 tracks numbered 3–10 from the 京急 side (east):
     3・4 京浜東北・根岸, 5・6 東海道 下り, 7・8 東海道 上り, 9・10 横須賀・湘南新宿. The game's 東海道線 runs on 6 (down)
     and 7 (up); 5 and 8 are the passing tracks. Free passages on B1 cross under the tracks: きた通路, 中央通路, みなみ通路.
     Gates: 中央北改札 / 中央南改札 on 中央通路, 北改札 on きた通路, 南改札 on みなみ通路; stairs from each paid concourse
     up to every island.
   - 相鉄: terminal on the 2nd floor of 新相鉄ビル (相鉄ジョイナス), 4 platforms / 3 tracks (頭端式4面3線): side platform,
     island (1・2番 降車), island (2番 乗車・3番), side platform. Gates at the 2F head end and on the 1F under the middle
     of the platforms (みなみ西口 side); the 2F gate area is linked to the JR みなみ通路 by stairs down to B1.
   - ブルーライン: island platform on B3, gates on B2, linked to みなみ通路 (B1) and to street exit 5.
   Frames: J = JR (origin on the 東海道 line at the stop, +a NE along the tracks, +b ESE), S = 相鉄 (origin at the
   buffer end of the line, +a SSW along the tracks, +b WNW), U = ブルーライン (origin at the stop, +a NNW). */
(()=>{
const NAME='横浜';
/* ---------- line tweaks ---------- */
LINE_EXT.sot=10;ST_S['sot|横浜']=0;                                     // the 相鉄 trains pull up to the buffer stops
/* NB: lanes and rail levels are stored per path point and read at index s/10, while the points are ~10.13 m apart, so
   at the far end of a line (JR and ブルーライン end here) they are clamped to the last samples: one constant value each. */
PROF_ADJ.push({key:'sot',s0:0,s1:215,y:8.6,blend:260},                    // 相鉄: 2F platforms inside 新相鉄ビル
  {key:'blu',s0:22060,s1:22700,y:-13.6,blend:250});                       // ブルーライン: B3 platform
LANE_ADJ.push({key:'jr',s0:29000,s1:29700,lo:-2.3,hi:2.3,blend:150},      // 東海道線 on tracks 7 (up) and 6 (down)
  {key:'blu',s0:21900,s1:22700,lo:-5.2,hi:5.2,blend:200});                // ブルーライン island platform
const JLANE=2.3;
// OSM platforms that are rebuilt here (JR 3;4 – 9;10, 相鉄, a stray みなとみらい線 outline at ground level)
for(const [x,z] of [[12077.3,-13923.7],[12212.8,-14073.4],[12186.3,-14013.9],[12230.0,-14044.6],[12267.8,-14067.4],[12233.3,-14127.8]])PLAT_CLEAR.push([x,z,0,3,3]);
BLD_CLEAR.push([12070.1,-13934.0,0,3,3],[12334.1,-14020.4,0,3,3]);  // + the small 東口 entrance block (its stairs are rebuilt)                                 // 新相鉄ビル: rebuilt with the station inside
/* ---------- frames ---------- */
const nrm=(x,z)=>{const l=Math.hypot(x,z);return[x/l,z/l];};
const JT=nrm(0.606,-0.795),ST=nrm(-0.471,0.882);
const J=stFrame(12179.1,-13989.2,Math.atan2(JT[1],JT[0])),S=stFrame(12125.0,-13998.1,Math.atan2(ST[1],ST[0]));
const loc=(F,x,z)=>{const dx=x-F.ox,dz=z-F.oz;return[dx*F.ux+dz*F.uz,dx*F.vx+dz*F.vz];};
/* JR track centre lines in frame J (OSM): a, T10, T9, T8, T7, T6, T5, T4, T3 */
const TT=[[-120,-17.35,-13.35,-9.17,-2.33,1.72,8.9,20,34],[-110,-18.56,-14.27,-10.09,-2.32,1.68,9.72,20,34],[-100,-19.77,-15.19,-10.97,-2.31,1.69,10.47,20,34],[-90,-20.98,-16.1,-11.82,-2.31,1.76,11.17,20,34],
  [-80,-22.26,-16.81,-12.67,-2.3,1.83,11.88,20,34],[-70,-23.59,-17.36,-13.05,-2.29,1.9,12.4,20,34],[-60,-24.89,-17.91,-13.4,-2.29,1.97,12.38,20,34],[-50,-26.07,-18.35,-13.74,-2.28,2.04,12.35,20,34],
  [-40,-27.26,-18.3,-14.03,-2.27,2.11,12.33,20,34],[-30,-28.44,-18.25,-13.9,-2.27,2.18,12.31,20,34],[-20,-29.62,-18.2,-13.78,-2.26,2.25,12.29,20,34],[-10,-30.76,-18.15,-13.65,-2.25,2.32,12.26,20.1,34.5],
  [0,-31.55,-18.1,-13.53,-2.25,2.39,12.24,20.1,34.1],[10,-32.34,-18.05,-13.41,-2.24,2.46,12.22,20.09,33.69],[20,-33.13,-18,-13.28,-2.23,2.53,12.19,18.5,32.37],[30,-33.92,-17.95,-13.16,-2.22,2.6,12.17,18.3,31.62],
  [40,-34.71,-17.9,-13.03,-2.22,2.67,12.15,18.11,30.86],[50,-34.84,-17.85,-12.91,-2.21,2.74,12.12,17.93,30.52],[60,-34.77,-17.77,-12.82,-2.27,2.76,12.1,17.81,30.27],[70,-34.71,-17.6,-12.85,-2.47,2.65,12.08,17.88,30.03],
  [80,-35.07,-17.42,-12.88,-2.68,2.54,12.05,17.94,29.78],[90,-35.44,-17.24,-12.91,-2.89,2.43,12.03,18.01,29.53],[100,-35.8,-17.06,-12.94,-3.1,2.33,12.01,18.07,29.29],[110,-36.17,-16.89,-12.97,-3.2,2.22,11.98,18.14,29.04],
  [120,-36.08,-16.98,-13,-3.25,2.11,11.96,18.02,28.89],[130,-35.89,-17.17,-13.03,-3.3,2.06,11.94,17.83,28.78],[140,-35.7,-17.37,-13.06,-3.34,2.01,11.92,17.64,28.67],[150,-35.51,-17.56,-13.09,-3.39,1.96,11.89,17.44,28.56],
  [160,-35.32,-17.75,-13.12,-3.44,1.92,11.87,17.25,28.46],[170,-35.14,-17.95,-13.15,-3.49,1.87,11.85,17.06,28.35],[180,-34.89,-18.14,-13.17,-3.54,1.83,11.82,16.86,28.24],[190,-33.9,-17.78,-12.79,-3.59,1.62,11.44,16.38,27.28],
  [200,-32.9,-17.28,-12.29,-3.64,1.37,10.95,15.8,26.08],[210,-31.91,-16.78,-11.79,-3.69,1.12,10.46,15.22,24.88],[220,-30.91,-16.28,-11.29,-3.74,0.87,9.97,14.65,23.68],[230,-29.91,-15.78,-10.79,-3.79,0.62,9.48,14.07,22.48],
  [240,-28.92,-15.28,-10.29,-3.84,0.37,8.99,13.13,21.27],[250,-27.92,-14.43,-9.57,-3.89,0.35,8.04,12.17,19.85],[260,-26.93,-13.54,-8.84,-3.94,0.33,7.07,11.22,18.39],[270,-25.93,-12.65,-8.1,-4,0.31,6.1,10.26,16.94],
  [280,-24.94,-11.9,-7.37,-4.05,0.29,5.14,9.3,15.54],[290,-23.94,-11.18,-6.64,-4.1,0.27,4.17,8.35,14.14],[300,-22.95,-10.7,-5.9,-4.16,0.25,3.2,7.39,12.74]];
const TK={10:1,9:2,8:3,7:4,6:5,5:6,4:7,3:8};
const T=(n,a)=>{const k=TK[n];const f=clamp((a+120)/10,0,TT.length-1.001);const i=f|0;return lerp(TT[i][k],TT[i+1][k],f-i);};
const EDGE=1.575;                                                         // track centre → platform edge (half car + 0.1 m)
/* 相鉄: OSM track offsets from the line at the terminal; the JR 9番線 track nearby must not be used as a terminal track */
const SOT_TR=[0.05,6.89,13.59];
/* ---------- levels ---------- */
const B1=-3.0,B1C=0.9,B2=-7.6,B2C=-4.2;
/* ---------- builder state ---------- */
let gb,inn,colls,lights,fac,roofG,glass;const PLAN=[];
const TILE=C_('#d9d4c9'),TILE2=C_('#cfc9bc'),WALL=C_('#eeebe4'),CEIL=C_('#f2f1ec'),EDGEC=C_('#bdb6a8'),DECK=C_('#d3cdbf'),GRAV=C_('#7d756c');
const JRC='#f68b1e',JRG='#2e8b3d',YSK='#0067c0',KTC='#00b2e5',SOTC='#1d3c8f',BLUC='#0072bc';
const plan=(F,a0,a1,b0,b1,k)=>{const p=[F.W(a0,b0),F.W(a1,b0),F.W(a1,b1),F.W(a0,b1)];PLAN.push({k,p:p.flat()});};
/* visual-only slab with rectangular holes (local coords [a0,a1,b0,b1]) */
function vslab(g,F,a0,a1,b0,b1,y,holes,col,faces){const vc=[b0,b1];for(const h of holes)vc.push(clamp(h[2],b0,b1),clamp(h[3],b0,b1));vc.sort((p,q)=>p-q);
  for(let i=0;i<vc.length-1;i++){const v0=vc[i],v1=vc[i+1];if(v1-v0<0.05)continue;const vm=(v0+v1)/2;const hs=holes.filter(h=>vm>h[2]&&vm<h[3]).sort((p,q)=>p[0]-q[0]);let a=a0;
    const put=(p0,p1)=>{if(p1-p0<0.05)return;const c=F.W((p0+p1)/2,(v0+v1)/2);g.obox(c[0],c[1],F.ux,F.uz,(p1-p0)/2,(v1-v0)/2,y-0.02,y,col,faces);};
    for(const h of hs){put(a,h[0]);a=Math.max(a,h[1]);}put(a,a1);}}
/* walls of a local rectangle with gaps [side,from,to] (sides 0:b0 1:b1 2:a0 3:a1), visual (both faces) + colliders */
function walls(g,F,a0,a1,b0,b1,y0,y1,gaps,col,coll=true){
  const seg=(side,p0,p1)=>{const gg=gaps.filter(q=>q[0]===side).sort((x,y)=>x[1]-y[1]);let a=p0;const out=[];for(const q of gg){if(q[1]>a)out.push([a,q[1]]);a=Math.max(a,q[2]);}if(a<p1)out.push([a,p1]);return out;};
  for(const [s0,s1] of seg(0,a0,a1)){const c=F.W((s0+s1)/2,b0-0.1);g.obox(c[0],c[1],F.ux,F.uz,(s1-s0)/2,0.1,y0,y1,col,4|8|16|32);}
  for(const [s0,s1] of seg(1,a0,a1)){const c=F.W((s0+s1)/2,b1+0.1);g.obox(c[0],c[1],F.ux,F.uz,(s1-s0)/2,0.1,y0,y1,col,4|8|16|32);}
  for(const [s0,s1] of seg(2,b0,b1)){const c=F.W(a0-0.1,(s0+s1)/2);g.obox(c[0],c[1],F.ux,F.uz,0.1,(s1-s0)/2,y0,y1,col,4|8|16|32);}
  for(const [s0,s1] of seg(3,b0,b1)){const c=F.W(a1+0.1,(s0+s1)/2);g.obox(c[0],c[1],F.ux,F.uz,0.1,(s1-s0)/2,y0,y1,col,4|8|16|32);}
  if(coll)rectWalls(colls,F,a0,a1,b0,b1,y0,y1,gaps);}
function lightGrid(F,a0,a1,b0,b1,y,da=6,db=7){for(let a=a0+da/2;a<a1;a+=da)for(let b=b0+db/2;b<b1;b+=db){const c=F.W(a,b);lights.obox(c[0],c[1],F.ux,F.uz,1.4,0.16,y-0.06,y-0.01,C_('#ffffff'),2);}}
/* an interior hall: floor (holes), ceiling (holes), walls (gaps), lights, zone */
function hall(F,a0,a1,b0,b1,y0,y1,o={}){
  const fh=o.fh||[];slabWithHoles(inn,colls,F,a0,a1,b0,b1,y0,0.4,fh,o.fc||TILE,null);
  vslab(inn,F,a0,a1,b0,b1,y1,o.ch||[],o.cc||CEIL,2);
  if(o.top)vslab(gb,F,a0,a1,b0,b1,o.top,o.ch||[],GRAV,1);
  walls(inn,F,a0,a1,b0,b1,y0,y1,o.gaps||[],o.wc||WALL);
  if(o.lights!==false)lightGrid(F,a0,a1,b0,b1,y1,o.ld||6,o.lb||7);
  regZone(F,a0,a1,b0,b1,y0-0.6,y1+0.3,NAME,o.line||LINES.jr,y0,null,o.indoor!==false);plan(F,a0,a1,b0,b1,o.k||'hall');}
/* stair shaft between a lower ceiling and an upper deck (inner faces), opening rect in local coords */
function shaft(F,a0,a1,b0,b1,y0,y1,col=WALL,mask=4|8|16|32){const c=F.W((a0+a1)/2,(b0+b1)/2);inn.obox(c[0],c[1],F.ux,F.uz,(a1-a0)/2,(b1-b0)/2,y0,y1,col,mask);}
/* railing around a stair opening on a deck: open towards the stair's top end */
function rail(F,a0,a1,b0,b1,y,openSide){const r=C_('#b8c0c6');const sides=[[a0,a1,b0,b0],[a0,a1,b1,b1],[a0,a0,b0,b1],[a1,a1,b0,b1]];
  sides.forEach(([p0,p1,q0,q1],i)=>{if(i===openSide)return;const c=F.W((p0+p1)/2,(q0+q1)/2);const hu=Math.max(0.04,(p1-p0)/2),hv=Math.max(0.04,(q1-q0)/2);inn.obox(c[0],c[1],F.ux,F.uz,hu,hv,y,y+1.1,r);colls.push(addOBB(c[0],c[1],hu,hv,F.ang,y,y+1.1));});}
/* platform deck in a frame: a0..a1 between fL(a)<fR(a); rectangular openings; tactile lines on track edges */
function deck(F,a0,a1,fL,fR,top,holes,opt={}){const y0=top-1.25;const cuts=new Set([a0,a1]);for(let a=Math.ceil(a0/5)*5;a<a1;a+=5)cuts.add(a);for(const h of holes){if(h[0]>a0&&h[0]<a1)cuts.add(h[0]);if(h[1]>a0&&h[1]<a1)cuts.add(h[1]);}
  const A=[...cuts].sort((p,q)=>p-q);const g=opt.g||gb;const P=(a,b,y)=>{const w=F.W(a,b);return[w[0],y,w[1]];};
  const side=(p,q,bp,bq,dir)=>{const A1=P(p,bp,y0),B1=P(q,bq,y0),C1=P(q,bq,top),D1=P(p,bp,top);const nx=F.vx*dir,nz=F.vz*dir;g.quad(A1,B1,C1,D1,nx,0,nz,EDGEC);};
  const endF=(a,b0,b1,dir)=>{g.quad(P(a,b0,y0),P(a,b1,y0),P(a,b1,top),P(a,b0,top),F.ux*dir,0,F.uz*dir,EDGEC);};
  for(let i=0;i<A.length-1;i++){const p=A[i],q=A[i+1];const m=(p+q)/2;const h=holes.find(h=>m>h[0]&&m<h[1]);
    const pieces=h?[[fL,()=>h[2],1,0],[()=>h[3],fR,0,1]]:[[fL,fR,1,1]];
    for(const [L,R,eL,eR] of pieces){const lp=L(p),lq=L(q),rp=R(p),rq=R(q);if(rp-lp<0.05&&rq-lq<0.05)continue;
      g.quad(P(p,lp,top),P(q,lq,top),P(q,rq,top),P(p,rp,top),0,1,0,opt.col||DECK);
      side(p,q,lp,lq,-1);side(p,q,rp,rq,1);
      const pts=[...F.W(p,lp),...F.W(q,lq),...F.W(q,rq),...F.W(p,rp)];const b=addPoly(pts,top-1.2,top);b.tag=0;b.plat=true;
      }
    // tactile + white edge lines along track edges
    const lines=[];if(opt.trackL!==false)lines.push([fL,1]);if(opt.trackR!==false)lines.push([fR,-1]);
    for(const [E,dir] of lines)for(const [o0,o1,c] of [[0.08,0.22,'#f4f4f2'],[0.85,1.15,'#f2d33c']]){const e0=E(p),e1=E(q);g.quad(P(p,e0+dir*o0,top+0.012),P(q,e1+dir*o0,top+0.012),P(q,e1+dir*o1,top+0.012),P(p,e0+dir*o1,top+0.012),0,1,0,C_(c));}}
  endF(a0,fL(a0),fR(a0),-1);endF(a1,fL(a1),fR(a1),1);
  const pl=[];for(const a of A)pl.push(F.W(a,fL(a)));for(const a of A.slice().reverse())pl.push(F.W(a,fR(a)));PLAN.push({k:'plat',p:pl.flat()});}
/* platform roof along a deck */
function canopy(F,a0,a1,fL,fR,top,h=4.4,col='#c3c8cc'){for(let a=a0;a<a1;a+=5){const q=Math.min(a1,a+5);const m=(a+q)/2;const l=fL(m)+0.35,r=fR(m)-0.35;const c=F.W(m,(l+r)/2);
    gb.obox(c[0],c[1],F.ux,F.uz,(q-a)/2+0.02,(r-l)/2,top+h,top+h+0.25,C_(col));}
  for(let a=a0+6;a<a1-3;a+=16){const m=(fL(a)+fR(a))/2;const c=F.W(a,m);gb.obox(c[0],c[1],F.ux,F.uz,0.2,0.2,top,top+h,C_('#7a858e'));colls.push(addOBB(c[0],c[1],0.2,0.2,F.ang,top,top+h));
    gb.obox(c[0],c[1],F.ux,F.uz,0.12,(fR(a)-fL(a))/2-0.5,top+h-0.55,top+h,C_('#7a858e'));}}
/* street entrance: stairs from street level at local (a,b) going (da,db) down to yBot; returns the foot */
function exitAt(F,aF,bF,da,db,yBot,w,title,sub,col,line,o={}){let run=6;for(let i=0;i<4;i++){const t=F.W(aF-da*run,bF-db*run);run=Math.ceil((Math.max(o.minG??-9,demH(t[0],t[1]))+0.05-yBot)/0.28)*0.42;}
  return exitWell(F,aF-da*run,bF-db*run,da,db,yBot,w,title,sub,col,line,o);}
function exitWell(F,a,b,da,db,yBot,w,title,sub,col,line,o={}){const tw=F.W(a,b);const gy=Math.max(o.minG??-9,demH(tw[0],tw[1]))+0.05;const run=Math.ceil((gy-yBot)/0.28)*0.42;
  stairDir(inn,colls,F,a,b,da,db,gy,yBot,w);const ba=a+da*run,bb=b+db*run;
  const sa0=Math.min(a,ba)-(da?0:w/2+0.25),sa1=Math.max(a,ba)+(da?0:w/2+0.25),sb0=Math.min(b,bb)-(db?0:w/2+0.25),sb1=Math.max(b,bb)+(db?0:w/2+0.25);
  const topSide=da<0?3:da>0?2:db>0?0:1,botSide=da<0?2:da>0?3:db>0?1:0;shaft(F,sa0,sa1,sb0,sb1,yBot,gy-0.05,WALL,(4|8|16|32)&~[4,8,16,32][botSide]);terrainHole(...F.W((sa0+sa1)/2,(sb0+sb1)/2),F.ang,(sa1-sa0)/2+0.15,(sb1-sb0)/2+0.15);
  regZone(F,sa0-0.2,sa1+0.2,sb0-0.2,sb1+0.2,yBot-0.5,gy+5,NAME,line,yBot,null);plan(F,sa0,sa1,sb0,sb1,'exit');
  {const fb=addPoly(flatPolyRect(F,sa0,sa1,sb0,sb1),yBot-0.4,yBot);fb.tag=0;}
  rectWalls(colls,F,sa0,sa1,sb0,sb1,yBot,gy+1.1,[[topSide,-1e9,1e9],[botSide,-1e9,1e9]]);
  const ang=F.ang+Math.atan2(db,da);const c=Math.cos(ang),s=Math.sin(ang);const Ln=Math.min(run,7);const hw=w/2+0.25;
  for(const sd of [-1,1]){const x=tw[0]+c*Ln/2-s*sd*hw,z=tw[1]+s*Ln/2+c*sd*hw;gb.obox(x,z,c,s,Ln/2+0.2,0.15,gy-0.4,gy+1.1,C_('#c9ced3'));}
  {const x=tw[0]+c*Ln*0.55,z=tw[1]+s*Ln*0.55;gb.obox(x,z,c,s,Ln*0.55+0.4,hw+0.3,gy+2.75,gy+2.95,C_('#dfe3e6'));gb.obox(x,z,c,s,Ln*0.55+0.4,hw+0.33,gy+2.6,gy+2.75,C_(col));
    for(const sd of [-1,1])for(const f2 of [0.05,1.05]){const xx=tw[0]+c*Ln*f2-s*sd*(hw+0.05),zz=tw[1]+s*Ln*f2+c*sd*(hw+0.05);gb.obox(xx,zz,c,s,0.06,0.06,gy,gy+2.75,C_('#8e979e'));}
    signBoard(tw[0]-c*0.5,gy+3.6,tw[1]-s*0.5,ang+Math.PI/2,Math.min(w+1.2,6),0.8,title,sub,col);}
  return{ba,bb,sa0,sa1,sb0,sb1};}
function gateLine(F,a,b0,b1,g0,g1,y,lbl,sub,col,facing){ // gates across a line a=const between b0..b1, gate section g0..g1
  partition(inn,colls,F,a,b0,a,g0-0.3,y);partition(inn,colls,F,a,g1+0.3,a,b1,y);const gc=F.W(a,(g0+g1)/2);gatesGB(inn,colls,gc[0],gc[1],F.vx,F.vz,g1-g0,y);
  const sb=F.W(a+facing*0.15,(g0+g1)/2);signBoard(sb[0],y+3.0,sb[1],F.ang+Math.PI/2,Math.min(6,g1-g0+1),0.9,lbl,sub,col,true);
  const bc=F.W(a,(g0+g1)/2);inn.obox(bc[0],bc[1],F.ux,F.uz,0.08,(g1-g0)/2+0.6,y+2.5,y+2.75,C_(col));
  const mc=F.W(a+facing*3,g0-3);machinesGB(inn,colls,mc[0],mc[1],F.vx,F.vz,4,y);}
function nameBoards(F,a0,a1,step,bf,top,text,sub,col){for(let a=a0;a<=a1;a+=step){const c=F.W(a,bf(a));signBoard(c[0],top+2.7,c[1],F.ang,2.2,0.55,text,sub,col);}}
/* rails (ballast, sleepers, rails) along a list of world points [x,y,z] */
function railsAlong(g,P){const bal=C_('#8a8177'),sl=C_('#5f5650'),rc=C_('#cfd2d6');
  for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);if(l<0.01)continue;const nx=-dz/l,nz=dx/l;
    const q=(o0,o1,dy,c)=>{g.quad([a[0]+nx*o0,a[1]+dy,a[2]+nz*o0],[b[0]+nx*o0,b[1]+dy,b[2]+nz*o0],[b[0]+nx*o1,b[1]+dy,b[2]+nz*o1],[a[0]+nx*o1,a[1]+dy,a[2]+nz*o1],0,1,0,c);};
    q(-1.7,1.7,-0.02,bal);q(-1.25,1.25,0.04,sl);q(-0.62,-0.5,0.18,rc);q(0.5,0.62,0.18,rc);}}
/* half-plane clip of a local polygon [[a,b],...] keeping k*coord >= v */
function clipP(P,ax,k,v){const out=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];const fp=k*p[ax]-v,fq=k*q[ax]-v;if(fp>=0)out.push(p);if((fp>=0)!==(fq>=0)){const t=fp/(fp-fq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}return out;}
function build(){
  const jr=LINES.jr,sot=LINES.sot,blu=LINES.blu;
  gb=new GB();inn=new GB();colls=[];lights=new GB();fac=new GB();roofG=new GB();inn.glass=new GB();gb.glass=inn.glass;
  const sJ=jr.stByName.get(NAME).s,sS=sot.stByName.get(NAME).s,sB=blu.stByName.get(NAME).s;
  const jTop=jr.path.py(sJ)+1.1,sTop=sot.path.py(sS)+1.1,bTop=blu.path.py(sB)+1.1;
  /* the 相鉄 terminal uses its three own tracks only */
  {const st0=stationTracks;stationTracks=function(l,s){const r=st0(l,s);if(l===sot&&Math.abs(s-sS)<60)return r.filter(o=>o>-8);return r;};}
  /* =============== JR: where the 東海道線 trains really run =============== */
  // the game's line bends ~3 m west of the OSM tracks towards its end, and the lanes are constant here:
  // tracks 6/7 are redrawn along the trains' path and the two islands follow them
  const LS={6:[],7:[]};for(let s=sJ-240;s<=jr.path.L;s+=2)for(const n of [6,7]){const q=jr.path.at(s,n===6?JLANE:-JLANE);LS[n].push(loc(J,q.x,q.z));}
  const aEnd=LS[7][LS[7].length-1][0];
  const LB=(n,a)=>{const A=LS[n];if(a>=aEnd){const e=A[A.length-1];const t=clamp((a-aEnd)/(130-aEnd),0,1);const w=t*t*(3-2*t);return lerp(e[1],T(n,a),w);}
    let lo=0,hi=A.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(A[m][0]<a)lo=m;else hi=m;}const p=A[lo],q=A[hi];return lerp(p[1],q[1],clamp((a-p[0])/((q[0]-p[0])||1),0,1));};
  const TB=(n,a)=>(n===6||n===7)&&a>-150&&a<131?LB(n,a):T(n,a);
  {const rg=new GB();
    // remove the OSM pieces of tracks 6/7 along the platforms
    const cutTr=[];for(let ti=0;ti<TRACKS.length;ti++){const t=TRACKS[ti];const p=t.pts;let near=false;for(let i=0;i<p.length;i+=2)if(Math.abs(p[i]-J.ox)<500&&Math.abs(p[i+1]-J.oz)<500){near=true;break;}if(!near)continue;
      const S2=[];for(let i=0;i<p.length/2-1;i++){const ax=p[i*2],az=p[i*2+1],bx=p[i*2+2],bz=p[i*2+3];const L0=Math.hypot(bx-ax,bz-az);const n=Math.max(1,Math.ceil(L0/2));
        for(let k=(i?1:0);k<=n;k++){const f=k/n;const x=lerp(ax,bx,f),z=lerp(az,bz,f);const y=lerp(t.ys[i],t.ys[i+1],f);const l=loc(J,x,z);
          const cut=l[0]>-150&&l[0]<131&&(Math.abs(l[1]-T(6,l[0]))<0.9||Math.abs(l[1]-T(7,l[0]))<0.9);S2.push({x,z,y,cut});}}
      if(!S2.some(q=>q.cut))continue;const runs=[];let cur=[];for(const q of S2){if(q.cut){if(cur.length>1)runs.push(cur);cur=[];}else cur.push(q);}if(cur.length>1)runs.push(cur);
      const mk=r=>{const pts=new Float32Array(r.length*2),ys=new Float32Array(r.length);r.forEach((q,i)=>{pts[i*2]=q.x;pts[i*2+1]=q.z;ys[i]=q.y;});return{fl:t.fl,pts,ys};};
      if(runs.length){Object.assign(t,mk(runs[0]));cutTr.push(ti);for(const r of runs.slice(1)){TRACKS.push(mk(r));cutTr.push(TRACKS.length-1);}}else{t.pts=new Float32Array(0);t.ys=new Float32Array(0);}}
    for(const ti of cutTr){const p=TRACKS[ti].pts;for(let i=0;i<p.length/2;i++){const k=chKey(p[i*2],p[i*2+1]);let arr=TRACKCH.get(k);if(!arr)TRACKCH.set(k,arr=[]);if(!arr.includes(ti))arr.push(ti);}}
    for(const n of [6,7]){const P=[];for(let a=-150;a<=131;a+=2){const w=J.W(a,TB(n,a));P.push([w[0],jr.path.py(sJ),w[1]]);}railsAlong(rg,P);}
    if(!rg.empty){const m=new THREE.Mesh(rg.geo(),MAT.road);m.receiveShadow=true;scene.add(m);}}
  /* =============== JR: platforms =============== */
  const isl=[ // name, left track, right track, a0, a1, colour, numbering
    {n:'9・10',L:10,R:9,a0:-60,a1:295,col:YSK,num:'JO 13',sub:'横須賀線・湘南新宿ライン'},
    {n:'7・8',L:8,R:7,a0:-106,a1:240,col:JRC,num:'JT 05',sub:'東海道線 上り'},
    {n:'5・6',L:6,R:5,a0:-105,a1:240,col:JRC,num:'JT 05',sub:'東海道線 下り'},
    {n:'3・4',L:4,R:3,a0:10,a1:241,col:KTC,num:'JK 12',sub:'京浜東北・根岸線'}];
  const run=Math.ceil((jTop-B1)/0.28)*0.42;
  // stair tops (a) and the direction they descend; one stair per island from each paid concourse
  const STAIRS=[{a:104.5,d:1,g:'cs'},{a:146.3,d:-1,g:'cn'},{a:-19.8,d:-1,g:'ms'},{a:195.8,d:1,g:'kn'}];
  for(const I of isl){const fL=a=>TB(I.L,a)+EDGE,fR=a=>TB(I.R,a)-EDGE;const holes=[];
    for(const st of STAIRS){if(st.a<I.a0+3||st.a>I.a1-3)continue;const am=st.a+st.d*run/2;const bc=(fL(am)+fR(am))/2;const h0=Math.min(st.a,st.a+st.d*run)-0.3,h1=Math.max(st.a,st.a+st.d*run)+0.3;
      holes.push([h0,h1,bc-1.7,bc+1.7]);st[I.n]=bc;
      stairDir(inn,colls,J,st.a,bc,st.d,0,jTop,B1,2.8);shaft(J,h0,h1,bc-1.7,bc+1.7,B1C,jTop-0.05);rail(J,h0,h1,bc-1.7,bc+1.7,jTop,st.d>0?2:3);
      regZone(J,h0,h1,bc-1.7,bc+1.7,B1-0.6,jTop+3,NAME,jr,B1,null,false);}
    I.holes=holes;deck(J,I.a0,I.a1,fL,fR,jTop,holes.sort((p,q)=>p[0]-q[0]));
    canopy(J,Math.max(I.a0,-90),Math.min(I.a1,225),fL,fR,jTop,I.n==='9・10'||I.n==='3・4'?5.2:4.4,I.n==='9・10'||I.n==='3・4'?'#e8eaeb':'#c3c8cc');
    nameBoards(J,Math.max(I.a0,-80)+10,Math.min(I.a1,220)-10,60,a=>(fL(a)+fR(a))/2,jTop,'横浜','よこはま  Yokohama  '+I.num,I.col);
    for(const a of [-40,60,170]){if(a<I.a0||a>I.a1)continue;const m=(fL(a)+fR(a))/2;const c=J.W(a+3,m);signBoard(c[0],jTop+2.9,c[1],J.ang+Math.PI/2,1.9,0.5,I.n+'番線',I.sub,I.col,true);}
    platformBench(J,I,fL,fR,jTop);}
  // the game's 東海道線 boards at 5・6 and 7・8
  regPlatform(flatPolyRect(J,-60,100,-11.2,-7.0),jTop,jr,false,false);regPlatform(flatPolyRect(J,-60,100,3.8,10.4),jTop,jr,false,false);
  /* =============== JR: B1 passages and paid concourses =============== */
  const holeFor=g=>isl.flatMap(I=>I.holes.filter(h=>STAIRS.find(s=>s.g===g&&Math.abs(Math.min(s.a,s.a+s.d*run)-0.3-h[0])<0.01)));
  const shH=g=>holeFor(g);
  // 中央通路
  hall(J,118,132,-90,100,B1,B1C,{gaps:[[2,-38,31],[2,33,40],[3,-38,31],[3,-88.2,-81.8],[1,121,129]],fc:TILE2,k:'中央通路'});
  {const c=J.W(125,10);inn.obox(c[0],c[1],J.ux,J.uz,1.2,90,B1,B1+0.012,C_('#f2d33c'),1);}
  hall(J,100,118,-38,31,B1,B1C,{ch:shH('cs'),gaps:[[3,-38,31]],top:1.72,k:'中央南'});
  hall(J,132,152,-38,31,B1,B1C,{ch:shH('cn'),gaps:[[2,-38,31]],top:1.72,k:'中央北'});
  gateLine(J,118,-38,31,-8,8,B1,'中央南改札','JR線  JR Lines',JRG,1);gateLine(J,132,-38,31,-8,8,B1,'中央北改札','JR線  JR Lines',JRG,-1);
  {const mw=J.W(127,-60);inn.obox(mw[0],mw[1],J.ux,J.uz,3.8,4,B1,B1+2.8,C_(JRG));colls.push(addOBB(mw[0],mw[1],3.8,4,J.ang,B1,B1+2.8));
    signBoard(mw[0]-J.vx*4.05,B1+3.3,mw[1]-J.vz*4.05,J.ang,3.6,0.6,'みどりの窓口','Ticket Office',JRG,true);}
  for(const [b,t] of [[-70,'中央西口  West Exit ↑'],[90,'中央東口  East Exit ↑'],[-25,'← 西口　東口 →'],[45,'みなみ通路 ↘  South Passage']]){const c=J.W(125,b);signBoard(c[0],B1+3.3,c[1],J.ang,4.4,0.62,t,'','#f2d33c',true);}
  // shops along 中央通路 (崎陽軒 etc.)
  for(const [b,col,t] of [[-50,'#c8432f','崎陽軒'],[55,'#2f8f4e','NewDays'],[70,'#8a5a3c','カフェ']]){const c=J.W(131,b);inn.obox(c[0],c[1],J.ux,J.uz,1,3,B1,B1+2.6,C_('#f4efe6'));inn.obox(c[0],c[1],J.ux,J.uz,1.05,3.05,B1+2.6,B1+3.1,C_(col));colls.push(addOBB(c[0],c[1],1,3,J.ang,B1,B1+2.6));const s2=J.W(129.9,b);signBoard(s2[0],B1+2.85,s2[1],J.ang+Math.PI/2,3.6,0.4,t,'',col,true,false);}
  // 中央西口 comes up in the gap the PLATEAU block at the west plaza leaves for it
  exitAt(J,132,-85,-1,0,B1,6,'横浜駅 中央西口','JR線・相鉄線・地下鉄',JRG,jr);
  exitAt(J,125,100,0,-1,B1,6,'横浜駅 中央東口','JR線・京急線',JRG,jr);
  // みなみ通路 (+ the みなみ東口通路 up to 中央通路, the 相鉄 link corridor, the stairs to the 相鉄 1F and the ブルーライン B2)
  hall(J,-60,-46,-95,40,B1,B1C,{gaps:[[3,-32,16],[3,-43,-35],[3,33,40],[2,-69,-62]],fc:TILE2,fh:[[-54.8,-51.2,-95,-86]],k:'みなみ通路'});
  hall(J,-46,-19,-32,16,B1,B1C,{ch:shH('ms'),gaps:[[2,-32,16]],top:1.72,k:'南改札内'});
  gateLine(J,-46,-32,16,-14,0,B1,'南改札','JR線  JR Lines',JRG,-1);
  hall(J,-46,118,33,40,B1,B1C,{gaps:[[2,33,40],[3,33,40]],lb:7,k:'みなみ東口通路'});
  for(const [a,b,t] of [[-53,-30,'← 相鉄線・地下鉄  Sōtetsu / Subway'],[-53,25,'中央通路 →  Central Passage']]){const c=J.W(a,b);signBoard(c[0],B1+3.3,c[1],J.ang+Math.PI/2,4.6,0.62,t,'','#f2d33c',true);}
  // きた通路 and its paid concourse
  hall(J,288,300,-60,40,B1,B1C,{gaps:[[2,-34,26],[0,290,298]],fc:TILE2,k:'きた通路'});
  hall(J,195,288,-34,26,B1,B1C,{ch:shH('kn'),gaps:[[3,-34,26],[2,-34,26]],top:1.72,k:'北改札内'});
  gateLine(J,288,-34,26,-10,4,B1,'北改札','JR線  JR Lines',JRG,1);
  exitAt(J,294,-60,0,1,B1,5,'横浜駅 きた西口','JR線',JRG,jr);
  // ground above the paid concourses where the stair wells cut the terrain
  for(const [g,a0,a1] of [['cs',103.8,115.0],['cn',135.7,146.9],['ms',-30.5,-19.2],['kn',195.2,206.4]]){const hs=holeFor(g);const b0=Math.min(...hs.map(h=>h[2]))-0.4,b1=Math.max(...hs.map(h=>h[3]))+0.4;terrainHole(...J.W((a0+a1)/2,(b0+b1)/2),J.ang,(a1-a0)/2,(b1-b0)/2);plan(J,a0,a1,b0,b1,'hole');}
  /* =============== 相鉄: 2F platforms inside 新相鉄ビル =============== */
  const sp=a=>{const p=sot.path.at(a+10);return loc(S,p.x,p.z)[1];};             // line centre (S b) at S a
  const tr=k=>a=>sp(a)+SOT_TR[k];
  // east wall of the building (footprint, S frame): b=-11.2 up to a≈101, then towards -3.9 at a≈186
  const eastW=a=>a<101?-11.0:lerp(-11.0,-3.7,clamp((a-101)/85,0,1)),westW=a=>a<106?21.0:lerp(21,21.5,clamp((a-106)/80,0,1));
  const SA0=-11,SA1=200;
  const y1F=demH(...S.W(50,30))+0.05;const run1=Math.ceil((sTop-y1F)/0.28)*0.42;
  const sotPl=[ // fL, fR, label
    {fL:a=>eastW(a)+0.2,fR:a=>tr(0)(a)-EDGE,tl:false,n:'1番線 のりば',c:-1},
    {fL:a=>tr(0)(a)+EDGE,fR:a=>tr(1)(a)-EDGE,n:'1・2番線 おりば'},
    {fL:a=>tr(1)(a)+EDGE,fR:a=>tr(2)(a)-EDGE,n:'2番線のりば・3番線'},
    {fL:a=>tr(2)(a)+EDGE,fR:a=>westW(a)-0.2,tr:false,n:'3番線 おりば'}];
  const sHoles=[];
  for(const P of sotPl){const bc=(P.fL(58)+P.fR(58))/2;const w=Math.min(2.6,P.fR(58)-P.fL(58)-1.6);P.w=w;P.bc=bc;const h=[51.7,52+run1+0.3,bc-w/2-0.25,bc+w/2+0.25];P.h=h;sHoles.push(h);
    deck(S,SA0,P===sotPl[0]?Math.min(SA1,190):SA1,P.fL,P.fR,sTop,[h],{trackL:P.tl!==false,trackR:P.tr!==false});
    stairDir(inn,colls,S,52,bc,1,0,sTop,y1F,w);shaft(S,h[0],h[1],h[2],h[3],y1F+5.6,sTop-0.05);rail(S,h[0],h[1],h[2],h[3],sTop,2);
    for(const a of [20,90,160]){const c=S.W(a,bc);signBoard(c[0],sTop+2.7,c[1],S.ang,2.2,0.55,'横浜','よこはま  Yokohama  SO 01',SOTC);}
    {const c=S.W(30,bc);signBoard(c[0],sTop+2.95,c[1],S.ang+Math.PI/2,Math.min(2.8,P.fR(30)-P.fL(30)),0.5,P.n,'相鉄本線  海老名・湘南台方面',SOTC,true);}
    for(let a=12;a<SA1-10;a+=24){const c=S.W(a,bc);gb.obox(c[0],c[1],S.ux,S.uz,0.22,0.22,sTop,sTop+6.6,C_('#d5d9dc'));colls.push(addOBB(c[0],c[1],0.22,0.22,S.ang,sTop,sTop+6.6));}}
  for(let k=0;k<3;k++)regPlatform(flatPolyRect(S,-5,195,tr(k)(90)-EDGE-2.2,tr(k)(90)-EDGE-0.3),sTop,sot,false,false),regPlatform(flatPolyRect(S,-5,195,tr(k)(90)+EDGE+0.3,tr(k)(90)+EDGE+2.0),sTop,sot,false,false);
  // buffer stops and platform doors at the track ends
  for(let k=0;k<3;k++){const b=tr(k)(-10);const c=S.W(-12.2,b);gb.obox(c[0],c[1],S.ux,S.uz,0.4,1.4,sTop-1.0,sTop+0.1,C_('#c8432f'));colls.push(addOBB(c[0],c[1],0.4,1.4,S.ang,sTop-1.0,sTop+0.1));}
  // 2F head concourse: free side a<-19, gates, paid side up to the platform ends
  {const a0=-30,a1=-11;const b0=eastW(-20)+0.2,b1=21;const holeS=[-26.6,-18.6,-8.4,-4.6];
    slabWithHoles(inn,colls,S,a0,a1,b0,b1,sTop,1.25,[holeS],TILE,C_('#a6abaf'));plan(S,a0,a1,b0,b1,'相鉄2F改札');
    gateLine(S,-19,b0,b1,2,14,sTop,'相鉄線 2F改札','Sōtetsu Line  SO 01',SOTC,-1);
    rail(S,holeS[0],holeS[1],holeS[2],holeS[3],sTop,2);
    for(const [b,t] of [[0,'← JR線 みなみ改札・地下鉄'],[17,'相鉄ジョイナス・髙島屋 →']]){const c=S.W(-25,b);signBoard(c[0],sTop+3.2,c[1],S.ang,4.6,0.6,t,'','#f2d33c',true);}
    for(const [b,col,t] of [[17,'#e8902f','パン'],[8,'#2f8f4e','コンビニ']]){const c=S.W(-28,b);inn.obox(c[0],c[1],S.ux,S.uz,1.8,3,sTop,sTop+2.7,C_('#f4efe6'));inn.obox(c[0],c[1],S.ux,S.uz,1.85,3.05,sTop+2.7,sTop+3.2,C_(col));colls.push(addOBB(c[0],c[1],1.8,3,S.ang,sTop,sTop+2.7));}}
  // the 2F hall: walls follow the building, ceiling, lights; the line leaves through the south end
  {const H=sTop+7.6;const segs=[];for(let a=-30;a<SA1+6;a+=6)segs.push(a);
    for(let i=0;i<segs.length-1;i++){const p=segs[i],q=segs[i+1];for(const [f,dir] of [[eastW,-1],[westW,1]]){const A1=S.W(p,f(p)),B1_=S.W(q,f(q));const dx=B1_[0]-A1[0],dz=B1_[1]-A1[1],l=Math.hypot(dx,dz);const cx=(A1[0]+B1_[0])/2,cz=(A1[1]+B1_[1])/2;
      inn.obox(cx,cz,dx/l,dz/l,l/2+0.05,0.12,sTop-1.3,H,WALL,4|8|16|32);colls.push(addOBB(cx,cz,l/2+0.05,0.15,Math.atan2(dz,dx),sTop-1.3,H));}}
    {const c=S.W(-30.1,5);inn.obox(c[0],c[1],S.ux,S.uz,0.12,16.5,sTop-1.3,H,WALL);colls.push(addOBB(c[0],c[1],0.12,16.5,S.ang,sTop-1.3,H));}
    lightGrid(S,-30,SA1,-8,19,H,6,6);
    INDOOR.push({cx:S.W(85,5)[0],cz:S.W(85,5)[1],c:S.ux,s:S.uz,hl:116,hw:16.5,y0:sTop-1.4,y1:H});}
  /* 1F: gate concourse under the middle of the platforms, みなみ西口 */
  {const a0=30,a1=92,b0=-10.5,b1=24;const C1=y1F+5.6;
    const fh=[[30,35.8,21.0,24.0]];
    hall(S,a0,a1,b0,b1,y1F,C1,{fh,ch:sHoles,gaps:[[1,44,56],[2,21,24]],line:sot,k:'相鉄1F'});
    hall(S,44,56,24,28.4,y1F,C1-1.5,{gaps:[[0,44,56],[1,45,55]],line:sot,k:'みなみ西口'});
    terrainHole(...S.W(61,8.5),S.ang,32.5,21);
    gateLine({...S,W:(a,b)=>S.W(b,a),ux:S.vx,uz:S.vz,vx:S.ux,vz:S.uz,ang:S.ang+Math.PI/2},19,a0+0.2,a1-0.2,46,58,y1F,'相鉄線 1F改札','Sōtetsu Line  SO 01',SOTC,1);
    {const c=S.W(50,28.6);gb.obox(c[0],c[1],S.ux,S.uz,6.2,0.12,y1F,y1F+3.2,C_('#33414c'));gb.obox(c[0],c[1],S.ux,S.uz,6.4,0.2,y1F+3.2,y1F+3.6,C_(SOTC));
      signBoard(c[0]+S.vx*0.35,y1F+4.3,c[1]+S.vz*0.35,S.ang,6,0.9,'横浜駅 みなみ西口','相鉄線・JR線・地下鉄  相鉄口',SOTC,false);}
    // stairs between the 1F free area and みなみ通路 (B1)
    stairDir(inn,colls,S,35.5,22.5,-1,0,y1F,B1,2.8);regZone(S,27.4,36,20.8,24.2,B1-0.6,y1F+3,NAME,sot,B1,null);
    {const c=S.W(70,-4);signBoard(c[0],y1F+3.4,c[1],S.ang,4.4,0.6,'相鉄線 のりば  2F ↑','1・2・3番線',SOTC,true);}}
  /* B1 link from みなみ通路 north under the station to the stairs up to the 2F gate */
  {hall(S,-8,25,-9,-4,B1+0.004,B1C,{gaps:[[3,-9,-4],[0,21,25],[1,21,25],[2,-8.2,-4.8]],line:sot,k:'相鉄連絡通路'});
    stairDir(inn,colls,S,-26.4,-6.5,1,0,sTop,B1,2.8);escalatorVis(inn,stFrame(...S.W(-26.4,-5.35),S.ang),0,0,1,sTop,B1,0.9);
    shaft(S,-26.6,-7.6,-8.4,-4.6,B1,sTop-1.3);regZone(S,-26.8,-7.4,-8.6,-4.4,B1-0.6,sTop+3,NAME,sot,B1,null);terrainHole(...S.W(-17,-6.5),S.ang,9.8,2.3);plan(S,-26.6,-7.6,-8.4,-4.6,'stair');
    const c=S.W(5,-6.5);signBoard(c[0],B1+3.2,c[1],S.ang+Math.PI/2,4.2,0.6,'相鉄線 2F改札 ↑','JR線 みなみ改札 ↓',SOTC,true);}
  /* =============== 新相鉄ビル (相鉄ジョイナス・髙島屋): the PLATEAU footprint, station strip opened up =============== */
  {let Bd=null;for(const Pl of PLACES)for(const b of Pl.b)if(Math.abs(b.cx-12070.1)<4&&Math.abs(b.cz+13934.0)<4)Bd=b;
    if(Bd){const f=Bd.foot;const Lp=[];for(let i=0;i<f.length;i+=2)Lp.push(loc(S,f[i],f[i+1]));
      let base=1e9;for(let i=0;i<f.length;i+=2)base=Math.min(base,demH(f[i],f[i+1]));base-=0.15;
      const north=clipP(Lp,0,-1,30),westmid=clipP(clipP(clipP(Lp,1,1,21.5),0,1,-30),0,-1,-30);
      const strip1=clipP(clipP(clipP(Lp,1,-1,-21.5),0,1,-30),0,-1,-30),strip2=clipP(Lp,0,1,30);
      const toW=P=>{const o=[];for(const p of P){const w=S.W(p[0],p[1]);o.push(w[0],w[1]);}return o;};
      const tall=Bd.roof&&Bd.roof.length?34.8:30;const wallC=_col.set('#e4ded2').clone();
      const pls=placesNearRect(12000,-14130,12210,-13820);const rmat=pls.length?photoMat(pls,'roof'):MAT.top;
      const block=(P,y1,cutWall)=>{if(P.length<3)return;const w=toW(P);const n=w.length/2;
        for(let i=0;i<n;i++){const j=(i+1)%n;const p=P[i],q=P[j];const cut=cutWall(p,q);if(cut==='skip')continue;const yA=cut==='upper'?base+20:base;
          const dx=w[j*2]-w[i*2],dz=w[j*2+1]-w[i*2+1],len=Math.hypot(dx,dz);if(len<0.05)continue;facadeWalls(fac,[w[i*2],w[i*2+1],w[j*2],w[j*2+1]],yA,y1,wallC,FAC.SHOP,4.2);}
        for(const t of tri2(w))roofG.tri([w[t[0]*2],y1,w[t[0]*2+1]],[w[t[1]*2],y1,w[t[1]*2+1]],[w[t[2]*2],y1,w[t[2]*2+1]],0,1,0,_col.set('#ffffff'));};
      const on=(p,q,ax,v)=>Math.abs(p[ax]-v)<0.05&&Math.abs(q[ax]-v)<0.05;
      // the tall part: 髙島屋 / ジョイナス north of the platforms and west of the head concourse
      block(north,base+tall,(p,q)=>on(p,q,0,-30)?'upper':'full');block(westmid,base+tall,(p,q)=>(on(p,q,1,21.5)||on(p,q,0,30))?'upper':on(p,q,0,-30)?'skip':'full');
      for(const P of [north,westmid])if(P.length>=3){const c=addPoly(toW(P),base-0.3,base+tall);}
      // the station strip: 20 m, the platform level open at the south end where the line leaves
      const stripWall=(p,q)=>{if(on(p,q,0,-30)||on(p,q,0,30)||on(p,q,1,21.5))return'skip';return'full';};
      for(const P of [strip1,strip2]){if(P.length<3)continue;const w=toW(P);const n=w.length/2;const y1=base+20;
        for(let i=0;i<n;i++){const j=(i+1)%n;const p=P[i],q=P[j];if(stripWall(p,q)==='skip')continue;const seg=[w[i*2],w[i*2+1],w[j*2],w[j*2+1]];
          const south=p[0]>186&&q[0]>186;
          if(south){facadeWalls(fac,seg,base,sTop-1.4,wallC,FAC.SHOP,4.2);facadeWalls(fac,seg,sTop+7.8,y1,wallC,FAC.SHOP,4.2);}
          else facadeWalls(fac,seg,base,y1,wallC,FAC.SHOP,4.2);
          const dx=seg[2]-seg[0],dz=seg[3]-seg[1],len=Math.hypot(dx,dz);if(len<0.05)continue;
          if(!south){const np=Math.max(1,Math.ceil(len/2));for(let k=0;k<np;k++){const t0=k/np,t1=(k+1)/np;const mx=lerp(p[0],q[0],(t0+t1)/2),mb=lerp(p[1],q[1],(t0+t1)/2);if(mx>44.5&&mx<55.5&&mb>20)continue;
            colls.push(addOBB(lerp(seg[0],seg[2],(t0+t1)/2),lerp(seg[1],seg[3],(t0+t1)/2),len/np/2+0.05,0.2,Math.atan2(dz,dx),base,y1));}}}
        for(const t of tri2(w))roofG.tri([w[t[0]*2],y1,w[t[0]*2+1]],[w[t[1]*2],y1,w[t[1]*2+1]],[w[t[2]*2],y1,w[t[2]*2+1]],0,1,0,_col.set('#ffffff'));
        {const H=sTop+7.6;for(const t of tri2(w))inn.tri([w[t[0]*2],H,w[t[0]*2+1]],[w[t[1]*2],H,w[t[1]*2+1]],[w[t[2]*2],H,w[t[2]*2+1]],0,-1,0,CEIL);}}
      const rm=new THREE.Mesh(roofG.geo(),rmat);rm.castShadow=rm.receiveShadow=true;scene.add(rm);}}
  /* =============== ブルーライン: B3 platform, B2 concourse =============== */
  {const pc=blu.path.at(sB);const U=stFrame(pc.x,pc.z,Math.atan2(pc.tz,pc.tx));const ua=s=>s-sB;
    const s0=22398,s1=blu.path.L-0.5;const pt=bTop;const fl=blu.path.py(sB)-0.35;
    let bmin=1e9,bmax=-1e9;for(let s=s0-20;s<=s1;s+=4){const p=blu.path.at(s);const l=loc(U,p.x,p.z)[1];bmin=Math.min(bmin,l);bmax=Math.max(bmax,l);}
    const ha0=ua(s0)-14,ha1=ua(s1)+40,hb0=bmin-9.5,hb1=bmax+9.5;
    // the platform hall (the line runs on past the game's end of the line, so the tunnel continues)
    slabWithHoles(inn,colls,U,ha0,ha1,hb0,hb1,fl,0.4,[],C_('#6f6a63'),null);vslab(inn,U,ha0,ha1,hb0,hb1,B2-0.55,[],CEIL,2);walls(inn,U,ha0,ha1,hb0,hb1,fl,B2-0.55,[[2,bmin-7,bmax+7],[3,bmin-7,bmax+7]],C_('#dfe6ec'));
    for(const sd of [-1,1]){const c=U.W(sd>0?ha1+40:ha0-40,(hb0+hb1)/2);inn.obox(c[0],c[1],U.ux,U.uz,40,(bmax-bmin)/2+7,fl,pt+3.2,C_('#3a3f45'),2|4|8|(sd>0?32:16));}
    for(const sd of [-1,1]){const poly=platformAlong(inn,colls,blu,s0,s1,sd*(5.2-1.48),0,pt);const b=addPoly(poly,pt-1.2,pt);b.tag=0;b.plat=true;}
    {const rp=[];for(const [s,o] of [[s0,-3.72],[s1,-3.72],[s1,3.72],[s0,3.72]]){const p=blu.path.at(s,o);rp.push(p.x,p.z);}regPlatform(rp,pt,blu,true,false);}
    {const rg=new GB();for(const sd of [-1,1]){const P=[];for(let s=s0-30;s<=blu.path.L;s+=3){const q=blu.path.at(s,sd*5.2);P.push([q.x,blu.path.py(s),q.z]);}railsAlong(rg,P);}scene.add(new THREE.Mesh(rg.geo(),UGMAT));}
    platformDressing(inn,colls,blu,s0,s1,0,pt,{every:20,ph:B2-0.55-pt,pc:'#e6ebef'});
    for(const s of [s0+15,sB,s1-18]){const q=blu.path.at(s,0);signBoard(q.x,pt+2.7,q.z,Math.atan2(q.tz,q.tx),2.2,0.55,'横浜','よこはま  Yokohama  B 20',BLUC);}
    {const q=blu.path.at(sB-30,0);signBoard(q.x,pt+3.0,q.z,Math.atan2(q.tz,q.tx)+Math.PI/2,2.6,0.5,'1番線 湘南台方面','2番線 あざみ野方面',BLUC,true);}
    lightGrid(U,ha0,ha1,hb0+3,hb1-3,B2-0.55,8,6);
    regZone(U,ha0,ha1,hb0,hb1,fl-1.2,B2C+0.3,NAME,blu,B2,null);plan(U,ha0,ha1,hb0,hb1,'blu B3');
    // B2 concourse: paid half to the south (stairs to the platform), free half to the north
    const runB=Math.ceil((B2-pt)/0.28)*0.42;const bh=[];
    for(const sa of [sB-8,sB-34]){const q=blu.path.at(sa,0);const l=loc(U,q.x,q.z);const top=[l[0],l[1]];const ang=Math.atan2(q.tz,q.tx)+Math.PI;
      stairsGB(inn,colls,...U.W(top[0],top[1]),ang,B2,pt,2.6);const h=[top[0]-runB-0.3,top[0]+0.3,top[1]-1.6,top[1]+1.6];bh.push(h);
      rail(U,h[0],h[1],h[2],h[3],B2,3);escalatorVis(inn,stFrame(...U.W(top[0],top[1]+2.3),ang),0,0,1,B2,pt,0.9);}
    // where the stairs from みなみ通路 come down
    const mf=J.W(-53,-86-Math.ceil((B1-B2)/0.28)*0.42);const ml=loc(U,mf[0],mf[1]);
    const ca0=-48,ca1=Math.max(62,ml[0]+6),cb0=-10,cb1=Math.max(20,ml[1]+4);
    const e5=loc(U,12066.9,-13979.3);const ch2=[[e5[0]-0.5,e5[0]+15,e5[1]-2.0,e5[1]+2.0]];
    {let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [a,b] of [[-54.8,-95],[-51.2,-95],[-54.8,-86],[-51.2,-86]]){const w=J.W(a,b);const l=loc(U,w[0],w[1]);x0=Math.min(x0,l[0]);x1=Math.max(x1,l[0]);y0=Math.min(y0,l[1]);y1=Math.max(y1,l[1]);}ch2.push([x0,x1,y0,y1]);}
    hall(U,ca0,ca1,cb0,cb1,B2,B2C,{fh:bh,ch:ch2,line:blu,k:'blu B2'});
    gateLine(U,0,cb0,cb1,-1,11,B2,'ブルーライン 改札','横浜市営地下鉄  Blue Line  B20',BLUC,1);
    stairDir(inn,colls,J,-53,-86,0,-1,B1,B2,2.8);shaft(J,-54.8,-51.2,-95,-86,B2C,B1-0.05);
    {const c=U.W(30,5);signBoard(c[0],B2+3.0,c[1],U.ang,4.6,0.6,'JR線・相鉄線  みなみ通路 ↑','出口 5  みなみ西口 ↑','#f2d33c',true);}
    // street exit 5 (OSM 2291214042), stairs down towards the free concourse
    {const e=e5;exitWell(U,e[0],e[1],1,0,B2,3.2,'市営地下鉄 横浜駅 5','ブルーライン  Blue Line',BLUC,blu);}}
  /* =============== meshes =============== */
  for(const g of [gb])if(!g.empty){const m=new THREE.Mesh(g.geo(),MAT.top);m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  if(!inn.empty){const m=new THREE.Mesh(inn.geo(),UGMAT);m.receiveShadow=true;scene.add(m);}
  if(!inn.glass.empty){const m=new THREE.Mesh(inn.glass.geo(),GLASSMAT);m.renderOrder=3;scene.add(m);}
  if(!lights.empty)scene.add(new THREE.Mesh(lights.geo(),new THREE.MeshBasicMaterial({vertexColors:true})));
  if(!fac.empty){const m=new THREE.Mesh(fac.geo(),facadeMat());m.castShadow=true;m.receiveShadow=true;scene.add(m);}
  addLabel('横浜駅','JR・相鉄・ブルーライン',...(()=>{const c=J.W(125,-10);return[c[0],jTop+16,c[1]];})(),'st',JRC,900,0.9);
  if(window.__WDEBUG)window.__YKPLAN=PLAN;
}
/* benches and a 崎陽軒 kiosk on the JR islands */
function platformBench(F,I,fL,fR,top){for(let a=Math.max(I.a0,-90)+14;a<Math.min(I.a1,225)-10;a+=32){if(I.holes.some(h=>a>h[0]-6&&a<h[1]+6))continue;const m=(fL(a)+fR(a))/2;const c=F.W(a,m);
    gb.obox(c[0],c[1],F.ux,F.uz,0.9,0.22,top+0.42,top+0.48,C_('#2f6fb3'));gb.obox(c[0],c[1],F.ux,F.uz,0.9,0.03,top+0.48,top+0.85,C_('#2f6fb3'));gb.obox(c[0],c[1],F.ux,F.uz,0.05,0.05,top,top+0.42,C_('#8a949c'));}
  if(I.n==='5・6'){const a=40,m=(fL(a)+fR(a))/2;const c=F.W(a,m);gb.obox(c[0],c[1],F.ux,F.uz,2.2,1.1,top,top+2.5,C_('#f4efe6'));gb.obox(c[0],c[1],F.ux,F.uz,2.25,1.15,top+2.5,top+2.9,C_('#c8432f'));colls.push(addOBB(c[0],c[1],2.2,1.1,F.ang,top,top+2.5));
    signBoard(c[0]-F.vx*1.2,top+2.7,c[1]-F.vz*1.2,F.ang,2.0,0.35,'崎陽軒 シウマイ','','#c8432f',true);}}
ST_CUSTOM[NAME]={lines:new Set(['jr','sot','blu']),build};
})();

/* ================= road traffic (simple shuttles) ================= */
const CARS=[];
const WHEELG=new THREE.CylinderGeometry(1,1,0.24,12).rotateX(Math.PI/2);
/* car cabin: a tapered block (windscreen and rear window raked) and its glass */
const CABG=(()=>{const g=new THREE.BoxGeometry(2.5,0.62,1.62,1,1,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)>0){p.setX(i,p.getX(i)*0.74-(p.getX(i)>0?0.1:0));p.setZ(i,p.getZ(i)*0.9);}}g.translate(0,0.31,0);g.computeVertexNormals();return g;})();
const CABWG=(()=>{const g=CABG.clone();g.scale(1.01,0.62,1.012);g.translate(0,0.1,0);return g;})();
class Mover{
  constructor(path,o){Object.assign(this,{off:0,n:1,carLen:5,gap:0.6,vmax:16,acc:0.9,dec:1.0,dwellT:20},o);this.path=path;
    this.half=(this.n*this.carLen+(this.n-1)*this.gap)/2;const lo=this.half+2,hi=path.L-this.half-2;this.lo=lo;this.hi=Math.max(lo+1,hi);
    this.stops=[lo,this.hi];this.s=lo;this.dir=1;this.v=0;this.dwell=0;this.cars=[];}
  step(dt){if(this.dwell>0){this.dwell-=dt;return;}const tgt=this.dir>0?this.hi:this.lo;const dist=Math.abs(tgt-this.s);const vt=Math.min(this.vmax,Math.sqrt(2*this.dec*dist)+0.3);
    this.v=this.v<vt?Math.min(vt,this.v+this.acc*dt):Math.max(vt,this.v-this.dec*2*dt);const ds=this.v*dt;if(ds>=dist){this.s=tgt;this.v=0;this.dwell=this.dwellT;this.dir*=-1;}else this.s+=ds*this.dir;}
  update(dt){let t=dt;while(t>1e-6){const h=Math.min(t,0.25);this.step(h);t-=h;}this.place();}
  place(){const off=this.off*this.dir;for(let i=0;i<this.cars.length;i++){const sc=this.s;const f=this.path.at(sc+this.carLen/2-1,-off),b=this.path.at(sc-this.carLen/2+1,-off);const x=(f.x+b.x)/2,z=(f.z+b.z)/2;
      const car=this.cars[i];car.position.set(x,this.yFn(x,z,sc),z);car.rotation.y=Math.atan2(-(f.z-b.z),f.x-b.x);}}
}
function buildCars(){
  const cols=['#e0453a','#f4f4f2','#2c3e50','#3d6fa8','#f2c230','#9aa3ab','#4f9a45','#ffffff','#1b1f24','#e8902f','#c9ced3'];
  const cand=ROADS.filter(r=>r.c<=3&&!(r.fl&3)&&r.path.L>250).sort((a,b)=>b.path.L-a.path.L).slice(0,90);
  for(const r of cand){const cnt=Math.max(1,Math.round(r.path.L/350));
    for(let i=0;i<cnt;i++){const bus=rand()<0.15;const m=new Mover(r.path,{off:Math.min(r.w/4,2.2),n:1,carLen:bus?11:4.5,vmax:bus?10:rr(11,15),acc:2,dec:3,dwellT:0.5});
      m.dir=rand()<0.5?1:-1;m.s=rr(m.lo,m.hi);m.yFn=(x,z)=>demH(x,z)+0.2;
      const g=new THREE.Group();const c=bus?'#f2efe6':pick(cols);
      const add=(mat,sx,sy,sz,x,y)=>{const b=new THREE.Mesh(BOX,mat);b.scale.set(sx,sy,sz);b.position.set(x,y,0);b.castShadow=true;g.add(b);};
      const wheels=(xs,r,zw)=>{for(const x of xs)for(const z of [-zw,zw]){const w=new THREE.Mesh(WHEELG,M('#1d1f22'));w.position.set(x,r,z);w.scale.set(r,r,1);g.add(w);}};
      if(bus){add(M(c),11,2.6,2.5,0,0.45);add(M('#d9622b'),11.05,0.45,2.55,0,1.0);add(winTrainMat,9.6,1.0,2.56,-0.4,1.75);add(winTrainMat,0.05,1.3,2.2,5.51,1.45);add(M('#3a3e44'),11.05,0.25,2.52,0,0.2);
        add(M('#fff6d8'),0.05,0.2,0.4,5.52,0.75);wheels([-3.3,3.2],0.5,1.1);}
      else{const kind=rand();const L=kind<0.25?3.4:4.5;add(M(c),L,0.62,1.72,0,0.32);const cg=new THREE.Mesh(CABG,M(rand()<0.6?c:'#2a3a48'));cg.scale.set(L/4.5,1,1);cg.position.set(-0.2,0.94,0);cg.castShadow=true;g.add(cg);
        const wg=new THREE.Mesh(CABWG,winTrainMat);wg.scale.set(L/4.5,1,1);wg.position.set(-0.2,0.94,0);g.add(wg);
        add(M('#fff6d8'),0.04,0.12,0.35,L/2+0.01,0.68);add(M('#c92a2a'),0.04,0.12,0.35,-L/2-0.01,0.7);add(M('#3a3e44'),L+0.04,0.12,1.74,0,0.28);wheels([-L*0.32,L*0.32],0.33,0.8);}
      scene.add(g);m.cars.push(g);m.place();CARS.push(m);}}
}

/* ================= timetable: services, stop patterns, left-hand running ================= */
let CLOCK=0; // seconds since midnight (game time)
{const d=new Date();CLOCK=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();if(CLOCK<5*3600)CLOCK=6*3600;}
const fmt=t=>{t=((t%86400)+86400)%86400;const h=Math.floor(t/3600),m=Math.floor(t%3600/60);return `${h}:${String(m).padStart(2,'0')}`;};
const SPEC={
  jr:LINES.jr.car,od10:{...LINES.odn.car,n:10},od6:{...LINES.odn.car,n:6},rc:{...ROMANCE,n:7},so10:{...LINES.sot.car,n:10},so8:{...LINES.sot.car,n:8},blu:LINES.blu.car,eno:LINES.eno.car,mono:{...LINES.mono.car,mono:true}};
const TYPECOL={'各停':'#cfd6de','普通':'#cfd6de','急行':'#ff6b5e','快速急行':'#ffa14a','快速':'#6fb3ff','特急':'#ff8a3c','ロマンスカー':'#ff6f9c'};
const UPDIR={jr:1,odn:1,ods:-1,sot:-1,izm:1}; // which travel direction along the path is 上り
const RUNS=[];
const ACC=0.75,DEC=0.9;
function runTime(D,v){const da=v*v/(2*ACC),dd=v*v/(2*DEC);if(D>=da+dd)return v/ACC+v/DEC+(D-da-dd)/v;const vp=Math.sqrt(2*D*ACC*DEC/(ACC+DEC));return vp/ACC+vp/DEC;}
function distAt(tau,D,T,v){const da=v*v/(2*ACC),dd=v*v/(2*DEC);let vp=v,t1,t3;if(D>=da+dd){t1=v/ACC;t3=v/DEC;}else{vp=Math.sqrt(2*D*ACC*DEC/(ACC+DEC));t1=vp/ACC;t3=vp/DEC;}
  if(tau<=0)return 0;if(tau>=T)return D;if(tau<t1)return 0.5*ACC*tau*tau;if(tau<T-t3)return 0.5*ACC*t1*t1+vp*(tau-t1);const r=T-tau;return D-0.5*DEC*r*r;}
/* legs: [lineKey, fromStation|'<'|'>', toStation|'<'|'>', [stopping stations]] ('<' path start, '>' path end) */
function addRun(type,dest,spec,legs,t0,vmax,opt={}){
  const tl=[];let t=t0;let first=true;
  for(let li=0;li<legs.length;li++){const [lk,fromN,toN,stops]=legs[li];const l=LINES[lk];if(!l)return;const half=(spec.n*spec.len+(spec.n-1)*(l.mono?0.6:0.8))/2;
    const sOf=n=>n==='<'?half+2:n==='>'?l.path.L-half-2:(l.stByName.get(n)?clamp(l.stByName.get(n).s,half+2,l.path.L-half-2):null);
    const sA=sOf(fromN),sB=sOf(toN);if(sA===null||sB===null)return;const d=Math.sign(sB-sA)||1;
    const endName=(n,s0)=>{if(n!=='<'&&n!=='>')return n;for(const q of stops){const st=l.stByName.get(q);if(st&&Math.abs(clamp(st.s,half+2,l.path.L-half-2)-s0)<40)return q;}return null;};
    const nA=endName(fromN,sA),nB=endName(toN,sB);
    let pos=[{s:sA,name:nA}];
    for(const n of stops){if(n===fromN||n===toN||n===nA||n===nB)continue;const s=sOf(n);if(s===null)continue;if((s-sA)*d>0&&(sB-s)*d>0)pos.push({s,name:n});}
    pos.push({s:sB,name:nB});pos.sort((a,b)=>(a.s-b.s)*d);
    if(first){if(pos[0].name){const T0=VIRTUAL_END.has(lk+'|'+pos[0].name)||l.single?30:75;tl.push({k:'dwell',l,d,s:pos[0].s,t0:t-T0,T:T0,name:pos[0].name,origin:true});}first=false;}
    for(let i=0;i<pos.length-1;i++){const D=Math.abs(pos[i+1].s-pos[i].s);let v=Math.min(vmax,l.vmax);
      if(lk==='eno'&&((pos[i].name==='江ノ島'&&pos[i+1].name==='腰越')||(pos[i].name==='腰越'&&pos[i+1].name==='江ノ島')))v=4.5;
      const T=runTime(D,v);tl.push({k:'move',l,d,sA:pos[i].s,sB:pos[i+1].s,D,T,v,t0:t});t+=T;
      const last=i===pos.length-2;const nm=pos[i+1].name;
      if(nm){const dw=last?(li<legs.length-1?(opt.revDwell||240):90):(opt.dwell||(lk==='jr'?40:30));tl.push({k:'dwell',l,d,s:pos[i+1].s,t0:t,T:dw,name:nm,last:last&&li===legs.length-1});t+=dw;}}
  }
  if(!tl.length)return;
  const allStops=new Set();for(const e of tl)if(e.k==='dwell')allStops.add(e.name);
  RUNS.push({type,dest,spec,tl,tStart:tl[0].t0,tEnd:tl[tl.length-1].t0+tl[tl.length-1].T,stops:allStops,cars:[],id:RUNS.length});
}
function everyHour(mins,f){for(let h=5;h<=24;h++)for(const m of mins){const t=h*3600+m*60;if(t>24*3600+40*60)continue;f(t,h);}}
const OD_ALL=['藤沢','藤沢本町','善行','六会日大前','湘南台','長後','高座渋谷','桜ヶ丘','大和','鶴間','南林間','中央林間','東林間','相模大野'];
const ODS_ALL=['片瀬江ノ島','鵠沼海岸','本鵠沼','藤沢'];
const SO_ALL=['横浜','平沼橋','西横浜','天王町','星川','和田町','上星川','西谷','鶴ヶ峰','二俣川','希望ヶ丘','三ツ境','瀬谷','大和','相模大塚','さがみ野','かしわ台','海老名'];
const IZ_ALL=['二俣川','南万騎が原','緑園都市','弥生台','いずみ野','いずみ中央','ゆめが丘','湘南台'];
const BL_ALL=['湘南台','下飯田','立場','中田','踊場','戸塚','舞岡','下永谷','上永谷','港南中央','上大岡','弘明寺','蒔田','吉野町','阪東橋','伊勢佐木長者町','関内','桜木町','高島町','横浜'];
function buildTimetable(){
  /* 小田急江ノ島線 (daytime pattern) */
  const KQ=['藤沢','湘南台','大和','中央林間','相模大野'];          // 快速急行
  const EX=['藤沢','湘南台','長後','大和','中央林間','南林間','相模大野'];// 急行
  const RC=['片瀬江ノ島','藤沢','大和','相模大野'];                  // ロマンスカー
  everyHour([2,12,22,32,42,52],t=>addRun('各停','相模大野',SPEC.od6,[['odn','藤沢','相模大野',OD_ALL]],t,24));
  everyHour([6,16,26,36,46,56],t=>addRun('各停','藤沢',SPEC.od6,[['odn','相模大野','藤沢',OD_ALL]],t,24));
  everyHour([7,47],t=>addRun('快速急行','新宿',SPEC.od10,[['odn','藤沢','相模大野',KQ]],t,30));
  everyHour([15],t=>addRun('快速急行','新宿',SPEC.od10,[['ods','片瀬江ノ島','藤沢',ODS_ALL],['odn','藤沢','相模大野',KQ]],t,30));
  everyHour([11,51],t=>addRun('快速急行','藤沢',SPEC.od10,[['odn','相模大野','藤沢',KQ]],t,30));
  everyHour([31],t=>addRun('快速急行','片瀬江ノ島',SPEC.od10,[['odn','相模大野','藤沢',KQ],['ods','藤沢','片瀬江ノ島',ODS_ALL]],t,30));
  everyHour([17,37],t=>addRun('急行','新宿',SPEC.od10,[['odn','藤沢','相模大野',EX]],t,30));
  everyHour([21,41],t=>addRun('急行','藤沢',SPEC.od10,[['odn','相模大野','藤沢',EX]],t,30));
  everyHour([35],(t,h)=>{if(h%2===0&&h>=8&&h<=20)addRun('ロマンスカー','新宿',SPEC.rc,[['ods','片瀬江ノ島','藤沢',RC],['odn','藤沢','相模大野',RC]],t,30,{revDwell:180});});
  everyHour([5],(t,h)=>{if(h%2===1&&h>=9&&h<=21)addRun('ロマンスカー','片瀬江ノ島',SPEC.rc,[['odn','相模大野','藤沢',RC],['ods','藤沢','片瀬江ノ島',RC]],t,30,{revDwell:180});});
  everyHour([0,15,30,45],t=>addRun('各停','片瀬江ノ島',SPEC.od6,[['ods','藤沢','片瀬江ノ島',ODS_ALL]],t,20));
  everyHour([8,23,38,53],t=>addRun('各停','藤沢',SPEC.od6,[['ods','片瀬江ノ島','藤沢',ODS_ALL]],t,20));
  /* JR東海道線 */
  const JRS=['茅ヶ崎','辻堂','藤沢','大船','戸塚','横浜'];
  everyHour([3,13,23,33,43,53],(t,h)=>addRun('普通',h%2?'東京':'上野',SPEC.jr,[['jr','<','>',JRS]],t,33,{dwell:40}));
  everyHour([1,11,21,31,41,51],(t,h)=>addRun('普通',(h+Math.floor(t/600))%3===0?'熱海':'小田原',SPEC.jr,[['jr','>','<',JRS]],t,33,{dwell:40}));
  /* 相鉄本線・いずみ野線 */
  const SO_RAP=['横浜','星川','西谷','鶴ヶ峰','二俣川','希望ヶ丘','三ツ境','瀬谷','大和','相模大塚','さがみ野','かしわ台','海老名'];
  const SO_LTD=['横浜','西谷','二俣川','大和','海老名'];
  everyHour([0,20,40],t=>addRun('各停','海老名',SPEC.so8,[['sot','横浜','海老名',SO_ALL]],t,28));
  everyHour([10,50],t=>addRun('快速','海老名',SPEC.so10,[['sot','横浜','海老名',SO_RAP]],t,28));
  everyHour([30],t=>addRun('特急','海老名',SPEC.so10,[['sot','横浜','海老名',SO_LTD]],t,30));
  everyHour([5,25,45],t=>addRun('各停','湘南台',SPEC.so8,[['sot','横浜','二俣川',SO_ALL],['izm','二俣川','湘南台',IZ_ALL]],t,28,{revDwell:30}));
  everyHour([15,55],t=>addRun('快速','湘南台',SPEC.so10,[['sot','横浜','二俣川',SO_RAP],['izm','二俣川','湘南台',IZ_ALL]],t,28,{revDwell:30}));
  everyHour([35],t=>addRun('特急','湘南台',SPEC.so10,[['sot','横浜','二俣川',SO_LTD],['izm','二俣川','湘南台',['二俣川','いずみ野','湘南台']]],t,30,{revDwell:30}));
  everyHour([3,23,43],t=>addRun('各停','横浜',SPEC.so8,[['sot','海老名','横浜',SO_ALL]],t,28));
  everyHour([13,53],t=>addRun('快速','横浜',SPEC.so10,[['sot','海老名','横浜',SO_RAP]],t,28));
  everyHour([33],t=>addRun('特急','横浜',SPEC.so10,[['sot','海老名','横浜',SO_LTD]],t,30));
  everyHour([8,28,48],t=>addRun('各停','横浜',SPEC.so8,[['izm','湘南台','二俣川',IZ_ALL],['sot','二俣川','横浜',SO_ALL]],t,28,{revDwell:30}));
  everyHour([18,58],t=>addRun('快速','横浜',SPEC.so10,[['izm','湘南台','二俣川',IZ_ALL],['sot','二俣川','横浜',SO_RAP]],t,28,{revDwell:30}));
  everyHour([38],t=>addRun('特急','横浜',SPEC.so10,[['izm','湘南台','二俣川',['湘南台','いずみ野','二俣川']],['sot','二俣川','横浜',SO_LTD]],t,30,{revDwell:30}));
  /* ブルーライン */
  everyHour([0,7.5,15,22.5,30,37.5,45,52.5],t=>addRun('各停','あざみ野',SPEC.blu,[['blu','湘南台','>',BL_ALL]],t,22));
  everyHour([3,10.5,18,25.5,33,40.5,48,55.5],t=>addRun('各停','湘南台',SPEC.blu,[['blu','>','湘南台',BL_ALL]],t,22));
  /* 江ノ電・湘南モノレール */
  const EN=LINES.eno.st.map(s=>s[0]);const MO=LINES.mono.st.map(s=>s[0]);
  everyHour([0,12,24,36,48],t=>addRun('各停','鎌倉',SPEC.eno,[['eno','藤沢','>',EN]],t,11,{dwell:25}));
  everyHour([5,17,29,41,53],t=>addRun('各停','藤沢',SPEC.eno,[['eno','>','藤沢',EN]],t,11,{dwell:25}));
  everyHour([0,7.5,15,22.5,30,37.5,45,52.5],t=>addRun('各停','大船',SPEC.mono,[['mono','湘南江の島','大船',MO]],t,16,{dwell:25}));
  everyHour([3,10.5,18,25.5,33,40.5,48,55.5],t=>addRun('各停','湘南江の島',SPEC.mono,[['mono','大船','湘南江の島',MO]],t,16,{dwell:25}));
  RUNS.sort((a,b)=>a.tStart-b.tStart);
  scheduleSingleTrack();
  settleTimetable();
  buildTrainMeshes();
}
/* state of a run at clock t */
function runState(r,t){
  const tl=r.tl;let lo=0,hi=tl.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(tl[m].t0<=t)lo=m;else hi=m-1;}const e=tl[lo];
  if(e.k==='dwell')return{l:e.l,d:e.d,s:e.s,v:0,dwell:true,name:e.name,left:e.t0+e.T-t,last:!!e.last,e,idx:lo};
  const tau=t-e.t0;const D=e.D;const x=distAt(Math.min(tau,e.T),D,e.T,e.v);const v=tau<e.T?Math.max(0,(distAt(Math.min(tau+0.5,e.T),D,e.T,e.v)-x)/0.5):0;
  return{l:e.l,d:e.d,s:e.sA+e.d*x,v,dwell:false,e,idx:lo};
}
function nextStopOf(r,idx){for(let i=idx+1;i<r.tl.length;i++)if(r.tl[i].k==='dwell')return r.tl[i];return null;}
/* instanced train cars */
const CARPOOL=new Map();
function poolFor(spec){const key=JSON.stringify(spec);let p=CARPOOL.get(key);if(p)return p;
  const w=spec.w,h=spec.h,len=spec.len;const body=[],win=[];
  const add=(c,sx,sy,sz,y,x=0,isWin=false)=>{const g=new THREE.BoxGeometry(sx,sy,sz).translate(x,y+sy/2,0).toNonIndexed();if(isWin){win.push(g);return;}const cc=new THREE.Color(c);const n=g.attributes.position.count;const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=cc.r;a[i*3+1]=cc.g;a[i*3+2]=cc.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));body.push(g);};
  add('#2c2f33',len*0.86,0.75,w*0.8,0.2);
  for(const k of [-1,1])add('#24272b',2.4,0.55,w*0.86,0.25,k*len*0.34); // bogies
  for(let k=-2;k<=2;k++)add('#3a3e44',1.6,0.5,w*0.7,0.55,k*len*0.15); // under-floor equipment
  if(spec.two){add(spec.two[0],len,h*0.45,w,0.95);add(spec.two[1],len,h*0.55,w,0.95+h*0.45);}else add(spec.body,len,h,w,0.95);
  add(null,len*0.9,h*0.3,w+0.04,0.95+h*0.42,0,true);
  // window pillars over the glass band
  for(let k=-4;k<=4;k++)add(spec.two?spec.two[1]:spec.body,0.28,h*0.3,w+0.06,0.95+h*0.42,k*len*0.1);
  const nd=spec.len>=19?4:spec.len>=15?3:2;for(let k=0;k<nd;k++){const x=(k-(nd-1)/2)*len/nd;add('#9aa3aa',1.3,h*0.72,w+0.07,0.95+h*0.04,x);add('#2a3a48',0.5,h*0.28,w+0.08,0.95+h*0.42,x-0.32);add('#2a3a48',0.5,h*0.28,w+0.08,0.95+h*0.42,x+0.32);}
  for(const st of spec.stripes||[])add(st[0],len+0.04,st[2],w+0.06,0.95+st[1]);
  add(spec.roof||'#a7adb3',len*0.97,0.25,w*0.88,0.95+h);
  if(!spec.mono){for(const k of [-1,1])add('#c9ced3',2.6,0.32,w*0.6,0.95+h+0.25,k*len*0.22); // roof air conditioners
    add('#5a6168',1.4,0.08,1.6,0.95+h+0.5,len*0.36);add('#5a6168',0.08,0.5,1.0,0.95+h+0.25,len*0.36);}
  if(spec.mono)add('#8a949c',1.2,1.9,0.8,h+0.95);
  /* driving cab at the +x end of the car (the last car gets it turned around) */
  const cab=[];const cadd=(c,sx,sy,sz,y,x,z=0)=>{const g=new THREE.BoxGeometry(sx,sy,sz).translate(x,y+sy/2,z).toNonIndexed();const cc=new THREE.Color(c);const a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=cc.r;a[i+1]=cc.g;a[i+2]=cc.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));cab.push(g);};
  const hexa=(pts,c)=>{const idx=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]];const P=[];for(const q of idx){P.push(...pts[q[0]],...pts[q[1]],...pts[q[2]],...pts[q[0]],...pts[q[2]],...pts[q[3]]);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();const cc=new THREE.Color(c);const a=new Float32Array(P.length);for(let i=0;i<a.length;i+=3){a[i]=cc.r;a[i+1]=cc.g;a[i+2]=cc.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));cab.push(g);};
  const cb=spec.cab||{face:'#2b3036'};const X=len/2,y0=0.95;
  if(cb.kind==='nose'){const L=3.4;// streamlined nose with a raked windscreen
    hexa([[X,y0,-w/2],[X,y0,w/2],[X,y0+h,w/2],[X,y0+h,-w/2],[X+L,y0+0.15,-w*0.36],[X+L,y0+0.15,w*0.36],[X+L-0.4,y0+1.1,w*0.3],[X+L-0.4,y0+1.1,-w*0.3]],cb.face);
    hexa([[X+0.05,y0+h*0.62,-w*0.46],[X+0.05,y0+h*0.62,w*0.46],[X+0.05,y0+h*1.005,w*0.44],[X+0.05,y0+h*1.005,-w*0.44],[X+L-0.5,y0+1.12,-w*0.28],[X+L-0.5,y0+1.12,w*0.28],[X+L-0.55,y0+1.2,w*0.26],[X+L-0.55,y0+1.2,-w*0.26]],'#1d242b');
    for(const z of [-1,1])cadd('#fff6d8',0.4,0.14,0.5,y0+0.45,X+L-0.6,z*w*0.24);cadd('#e9e2d6',L*0.9,0.18,w*0.9,y0+0.75,X+L*0.42);}
  else if(cb.kind==='round'){cadd(cb.face,0.45,h*0.98,w*0.94,y0,X+0.2);cadd('#1d242b',0.06,h*0.34,w*0.36,y0+h*0.44,X+0.45,-w*0.22);cadd('#1d242b',0.06,h*0.34,w*0.36,y0+h*0.44,X+0.45,w*0.22);
    cadd('#fff6d8',0.06,0.22,0.22,y0+h*0.2,X+0.45,0);cadd(spec.roof||'#a7adb3',0.5,0.3,w*0.8,y0+h,X+0.15);if(spec.two)cadd(spec.two[1],0.47,h*0.55,w*0.95,y0+h*0.45,X+0.2);}
  else{cadd(cb.face,0.3,h*0.97,w*0.985,y0,X+0.15);cadd(cb.mask||'#1d242b',0.06,h*0.42,w*0.92,y0+h*0.4,X+0.31);cadd('#1d242b',0.07,h*0.32,w*0.78,y0+h*0.45,X+0.33);
    cadd('#f39a2b',0.07,0.26,w*0.46,y0+h*0.84,X+0.31);for(const z of [-1,1]){cadd('#fffbe8',0.07,0.16,0.36,y0+h*0.26,X+0.32,z*w*0.33);cadd('#d22b2b',0.07,0.1,0.2,y0+h*0.34,X+0.32,z*w*0.41);}
    for(const st of spec.stripes||[])cadd(st[0],0.32,st[2],w*0.99,y0+st[1],X+0.16);cadd('#3a3e44',0.7,0.45,1.1,0.25,X+0.3);}
  const mg=(list,colr)=>{let tot=0;for(const g of list)tot+=g.attributes.position.count;const P=new Float32Array(tot*3),N=new Float32Array(tot*3),C=colr?new Float32Array(tot*3):null;let o=0;for(const g of list){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);if(C)C.set(g.attributes.color.array,o);o+=g.attributes.position.array.length;}const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));if(C)r.setAttribute('color',new THREE.BufferAttribute(C,3));return r;};
  const cap=500;const mb=new THREE.InstancedMesh(mg(body,true),CARMAT,cap),mw=new THREE.InstancedMesh(mg(win,false),winTrainMat,cap);const mc=new THREE.InstancedMesh(mg(cab,true),CARMAT,200);mc.count=0;mc.frustumCulled=false;mc.castShadow=true;scene.add(mc);
  for(const m of [mb,mw]){m.count=0;m.frustumCulled=false;m.castShadow=m===mb;scene.add(m);}
  p={mb,mw,mc,n:0,nc:0};CARPOOL.set(key,p);return p;}
const CARMAT=new THREE.MeshLambertMaterial({vertexColors:true});
function buildTrainMeshes(){for(const r of RUNS)r.pool=poolFor(r.spec);}
const ACTIVE=[];const _dm=new THREE.Object3D();
function carPose(r,st,i){const sp=r.spec;const l=st.l;const gap=l.mono?0.6:0.8;const n=sp.n;const sc=st.s+st.d*((n-1)/2-i)*(sp.len+gap);
  const sf=sc+st.d*(sp.len/2-1),sb=sc-st.d*(sp.len/2-1);const side=-st.d;
  let pe=null;const tl=r.tl,ix=st.idx;for(const k of [ix,ix+1,ix-1]){const e=tl[k];if(e&&e.k==='dwell'&&e.pass!==undefined&&e.l===l){pe=e;break;}}
  const lo=(ss)=>{const m=l.single?loopOff(l,ss,side):l.path.laneOff(ss,side);if(!pe)return m;const hp=Math.min(l.plat/2,110);const w=1-smooth(hp+4,hp+130,Math.abs(ss-pe.s));return lerp(m,pe.passProf?pe.passProf(ss):pe.pass,w);};
  const f=l.path.at(sf,lo(sf)),b=l.path.at(sb,lo(sb));
  const x=(f.x+b.x)/2,z=(f.z+b.z)/2;const y=l.mono?l.beamY(sc)-1.6-sp.h-0.95-0.3:l.path.py(sc)+0.2;return{x,y,z,ry:Math.atan2(-(f.z-b.z),f.x-b.x),sc,lane:lo(sc)};}
function updateTrains(){
  for(const p of CARPOOL.values()){p.n=0;p.nc=0;}ACTIVE.length=0;
  const t=CLOCK<4*3600?CLOCK+86400:CLOCK;
  for(const r of RUNS){if(r.tStart>t)break;if(r.tEnd<t)continue;const st=runState(r,t);r.st=st;ACTIVE.push(r);
    const far=Math.abs(st.l.path.at(st.s).x-camera.position.x)+Math.abs(st.l.path.at(st.s).z-camera.position.z)>4500;r.poses=[];
    for(let i=0;i<r.spec.n;i++){const ps=carPose(r,st,i);r.poses.push(ps);if(far)continue;const p=r.pool;if(p.n>=500)continue;
      _dm.position.set(ps.x,ps.y,ps.z);_dm.rotation.set(0,ps.ry,0);_dm.updateMatrix();p.mb.setMatrixAt(p.n,_dm.matrix);p.mw.setMatrixAt(p.n,_dm.matrix);p.n++;
      if((i===0||i===r.spec.n-1)&&p.nc<200){if(i!==0){_dm.rotation.set(0,ps.ry+Math.PI,0);_dm.updateMatrix();}p.mc.setMatrixAt(p.nc++,_dm.matrix);}}}
  for(const p of CARPOOL.values()){p.mb.count=p.mw.count=p.n;p.mc.count=p.nc;p.mb.instanceMatrix.needsUpdate=p.mw.instanceMatrix.needsUpdate=p.mc.instanceMatrix.needsUpdate=true;}
}

/* ===== train separation: followers wait, slower trains step aside onto real passing tracks ===== */
const PASSC=new Map();
function passOff(l,s,side){const key=l.key+'|'+Math.round(s)+'|'+side;if(PASSC.has(key))return PASSC.get(key);
  const p=l.path.at(s);const vx=-p.tz,vz=p.tx;const lane=l.path.laneOff(s,side);const half=Math.min(l.plat/2,90);const offs=[];
  for(const t of TRACKS){const a=t.pts;let near=false;for(let i=0;i<a.length;i+=2){if(Math.abs(a[i]-p.x)<half+40&&Math.abs(a[i+1]-p.z)<half+40){near=true;break;}}if(!near)continue;
    for(let i=0;i+3<a.length;i+=2){const ax=a[i],az=a[i+1],bx=a[i+2],bz=a[i+3];const dx=bx-ax,dz=bz-az,L0=Math.hypot(dx,dz);if(L0<0.5)continue;if(Math.abs((dx*p.tx+dz*p.tz)/L0)<0.97)continue;
      for(let k=0;k<=L0;k+=4){const x=ax+dx*k/L0,z=az+dz*k/L0;const al=(x-p.x)*p.tx+(z-p.z)*p.tz;if(Math.abs(al)>half*0.6)continue;const o=(x-p.x)*vx+(z-p.z)*vz;if((o-lane)*side>2.8&&(o-lane)*side<16.5)offs.push(o);}}}
  let r=null;if(offs.length>=6){offs.sort((a,b)=>(a-b)*side);r=offs[Math.floor(offs.length*0.3)];}
  PASSC.set(key,r);return r;}
const LANEID=new Map();
function sampleRun(r){const t0=Math.ceil(r.tStart/10)*10;const n=Math.max(1,Math.floor((r.tEnd-t0)/10)+1);r.sT0=t0;r.sN=n;r.sL=new Int16Array(n);r.sS=new Float32Array(n);r.sI=new Int16Array(n);
  for(let i=0;i<n;i++){const st=runState(r,t0+i*10);let id=LANEID.get(st.l.key+st.d);if(id===undefined){id=LANEID.size;LANEID.set(st.l.key+st.d,id);}r.sL[i]=(st.l.single||(st.dwell&&st.e.pass!==undefined))?-1:id;r.sS[i]=st.s;r.sI[i]=st.idx;}r.half=(r.spec.n*r.spec.len)/2;}
function shiftRun(r,from,delta){for(let i=from;i<r.tl.length;i++)r.tl[i].t0+=delta;r.tEnd+=delta;if(from===0)r.tStart+=delta;}
function stationTracks(l,s){const fx=ST_TRACKS[l.key+'|'+(l.st.find(q=>Math.abs(q.s-s)<120)||[''])[0]];if(fx)return fx.slice();const p=l.path.at(s);const vx=-p.tz,vz=p.tx;const half=Math.min(l.plat/2,90);const offs=[];
  for(const t of TRACKS){const a=t.pts;let near=false;for(let i=0;i<a.length;i+=2){if(Math.abs(a[i]-p.x)<half+40&&Math.abs(a[i+1]-p.z)<half+40){near=true;break;}}if(!near)continue;
    for(let i=0;i+3<a.length;i+=2){const ax=a[i],az=a[i+1],bx=a[i+2],bz=a[i+3];const dx=bx-ax,dz=bz-az,L0=Math.hypot(dx,dz);if(L0<0.5)continue;if(Math.abs((dx*p.tx+dz*p.tz)/L0)<0.97)continue;
      for(let k=0;k<=L0;k+=4){const x=ax+dx*k/L0,z=az+dz*k/L0;const al=(x-p.x)*p.tx+(z-p.z)*p.tz;if(Math.abs(al)>half*0.5)continue;const o=(x-p.x)*vx+(z-p.z)*vz;if(Math.abs(o)<16)offs.push(o);}}}
  offs.sort((a,b)=>a-b);const cl=[];let cur=[];for(const o of offs){if(cur.length&&o-cur[cur.length-1]>2.5){cl.push(cur);cur=[];}cur.push(o);}if(cur.length)cl.push(cur);
  return cl.filter(c=>c.length>=4).map(c=>c[Math.floor(c.length/2)]);}
/* stations where the game's line simply ends but real trains run on (no terminal track juggling there) */
const VIRTUAL_END=new Set(['odn|相模大野','jr|茅ヶ崎','jr|横浜','blu|横浜','eno|七里ヶ浜','sot|海老名']);
const STGRP=k=>k==='odn'||k==='ods'?'od':k;
function isReversal(r,i){const e=r.tl[i];const n=r.tl[i+1];if(!n||n.k!=='move')return false;if(n.l===e.l)return n.d!==e.d;
  const a=e.l.path.at(e.s),b=n.l.path.at(n.sA);return (a.tx*e.d)*(b.tx*n.d)+(a.tz*e.d)*(b.tz*n.d)<0;}
function assignTerminalTracks(){
  const ev=new Map();
  for(const r of RUNS)for(let i=0;i<r.tl.length;i++){const e=r.tl[i];if(e.k!=='dwell'||e.l.single)continue;
    const term=e.origin||e.last||(i<r.tl.length-1&&r.tl[i+1].k==='move'&&r.tl[i+1].l!==e.l&&isReversal(r,i));if(!term)continue;
    if(VIRTUAL_END.has(e.l.key+'|'+e.name))continue;
    const key=STGRP(e.l.key)+'|'+e.name;if(!ev.has(key))ev.set(key,[]);ev.get(key).push({r,e,t0:e.t0,t1:e.t0+e.T});}
  let n=0;
  for(const [key,list] of ev){const e0=list[0].e;const tr=stationTracks(e0.l,e0.s);if(tr.length<2)continue;list.sort((a,b)=>a.t0-b.t0);const busy=tr.map(()=>-1e9);
    const ref=e0.l.path.at(e0.s);
    for(const it of list){let best=-1;for(let k=0;k<tr.length;k++){if(busy[k]<it.t0-20&&(best<0||busy[k]<busy[best]))best=k;}if(best<0){best=0;for(let k=1;k<tr.length;k++)if(busy[k]<busy[best])best=k;}
      const p=it.e.l.path.at(it.e.s);const flip=p.tx*ref.tx+p.tz*ref.tz<0?-1:1;
      // offset of the chosen track measured in this run's own line frame
      const wx=ref.x-ref.tz*tr[best],wz=ref.z+ref.tx*tr[best];it.e.pass=(wx-p.x)*(-p.tz)+(wz-p.z)*p.tx;it.e.passProf=passProfile(it.e.l,it.e.s,it.e.pass);busy[best]=it.t1;n++;}}
  console.log('LOG terminal tracks',n);
}
/* single-track lines: trains keep to the line centre, but step onto the passing loop at stations */
/* a terminal/passing track followed along the real OSM rails (tracks converge and bend towards the throat) */
const PPC=new Map();
function passProfile(l,sC,o0,half=160){const key=l.key+'|'+Math.round(sC)+'|'+o0.toFixed(1)+'|'+half;if(PPC.has(key))return PPC.get(key);if(ST_TRACKS[l.key+'|'+(l.st.find(q=>Math.abs(q.s-sC)<120)||[''])[0]+'|fixed']){PPC.set(key,null);return null;}
  const step=5,N=Math.round(half*2/step),s0=sC-N/2*step;const out=new Float32Array(N+1);const near=[];const c=l.path.at(sC);
  for(const t of TRACKS){const a=t.pts;for(let i=0;i<a.length;i+=2)if(Math.abs(a[i]-c.x)<200&&Math.abs(a[i+1]-c.z)<200){near.push(t);break;}}
  const at=(s,prev)=>{const p=l.path.at(s);let best=null;for(const t of near){const a=t.pts;for(let i=0;i+3<a.length;i+=2){const ax=a[i],az=a[i+1],dx=a[i+2]-ax,dz=a[i+3]-az,L0=dx*dx+dz*dz;if(L0<0.1)continue;
      const u=((p.x-ax)*dx+(p.z-az)*dz)/L0;if(u<-0.05||u>1.05)continue;if(Math.abs((dx*p.tx+dz*p.tz)/Math.sqrt(L0))<0.9)continue;
      const k=clamp(u,0,1);const o=(ax+dx*k-p.x)*(-p.tz)+(az+dz*k-p.z)*p.tx;const along=(ax+dx*k-p.x)*p.tx+(az+dz*k-p.z)*p.tz;if(Math.abs(along)>3)continue;if(Math.abs(o-prev)<1.6&&(!best||Math.abs(o-prev)<Math.abs(best-prev)))best=o;}}return best;};
  const mid=N/2;out[mid]=o0;for(let i=mid+1;i<=N;i++){const v=at(s0+i*step,out[i-1]);out[i]=v===null?out[i-1]:v;}for(let i=mid-1;i>=0;i--){const v=at(s0+i*step,out[i+1]);out[i]=v===null?out[i+1]:v;}
  const f=s=>{const x=clamp((s-s0)/step,0,N-0.001),i=x|0;return lerp(out[i],out[i+1],x-i);};PPC.set(key,f);return f;}
const LOOPC=new Map();
function loopOff(l,s,side){let a=LOOPC.get(l);if(!a){a=new Float32Array(Math.ceil(l.path.L/5)+2);for(const st of l.st){if(NO_LOOP.has(l.key+'|'+st[0]))continue;const r=l.plat/2+20;for(let i=Math.max(0,Math.floor((st.s-r-60)/5));i<a.length&&i*5<st.s+r+60;i++){const d=Math.abs(i*5-st.s);a[i]=Math.max(a[i],1-smooth(r,r+55,d));}}LOOPC.set(l,a);}
  const f=clamp(s/5,0,a.length-1.001),i=f|0;return lerp(a[i],a[i+1],f-i)*side*1.7;}
/* single-track lines (江ノ電・モノレール): every section between two stations is a block.
   Trains are taken in departure order; a train only leaves a station when the next section is clear of
   oncoming trains (and of a same-direction train still in it or standing at the far station). Meets happen in the loops. */
function scheduleSingleTrack(){
  for(const k in LINES){const l=LINES[k];if(!l.single)continue;
    const runs=RUNS.filter(r=>r.tl.every(e=>e.l===l)).sort((a,b)=>a.tStart-b.tStart);const occ=[];let held=0,maxRun=0;for(const r of runs)r.plan0=r.tStart;
    const sec=(a,b)=>{const i=l.st.findIndex(q=>Math.abs(clamp(q.s,0,l.path.L)-a)<l.plat);const j=l.st.findIndex(q=>Math.abs(clamp(q.s,0,l.path.L)-b)<l.plat);return [Math.min(a,b),Math.max(a,b)];};
    for(const r of runs){let lastOcc=null;
      for(let i=0;i<r.tl.length;i++){const e=r.tl[i];if(e.k!=='move')continue;const [a,b]=sec(e.sA,e.sB);
        const nx=r.tl[i+1];const tEnd=()=>e.t0+e.T+(nx&&nx.k==='dwell'?nx.T:0);
        let maxH=0;
        for(let guard=0;guard<200;guard++){let wait=0;const t0=e.t0,t1=e.t0+e.T,te=tEnd();
          for(const o of occ){if(o.b<=a+1||o.a>=b-1)continue;
            if(o.d===e.d){if(t0<o.tEndDw+8&&te>o.t0-8)wait=Math.max(wait,o.tEndDw+8-t0);}
            else if(t0<o.t1+6&&t1>o.t0-6)wait=Math.max(wait,o.t1+6-t0);}
          if(wait<=0)break;wait=Math.ceil(wait);const pd=r.tl[i-1];
          if(pd&&pd.k==='dwell'){pd.T+=wait;shiftRun(r,i,wait);if(lastOcc)lastOcc.tEndDw+=wait;}else shiftRun(r,0,wait);held+=wait;}
        lastOcc={a,b,d:e.d,t0:e.t0,t1:e.t0+e.T,tEndDw:tEnd()};occ.push(lastOcc);}
      maxRun=Math.max(maxRun,r.tStart-r.plan0);}
    console.log('LOG single-track',k,runs.length,'held s',Math.round(held),'max start shift',maxRun);}
}
/* 時刻の 調整（電車どうしが ぶつからない ように する）は 2秒ほど かかり、答えは いつも 同じ。timetable.js に 答えを 持っておき、もとの 時刻表が 同じ ときだけ 使う。
   ちがう ときと window.__TTCALC の ときは、その場で 計算する。作りなおし：node tools/fujisawa-timetable.js */
function ttSig(){let n=0,t=0,p=0;for(const r of RUNS){n+=r.tl.length;for(const e of r.tl){t+=e.t0+e.T*7;if(e.pass!==undefined)p+=e.pass;}}return [RUNS.length,n,Math.round(t),Math.round(p)].join(',');}
function settleTimetable(){
  assignTerminalTracks();const sig=ttSig();
  if(!window.__TTCALC&&TTFIX.sig===sig){
    const src=RUNS.slice();RUNS.length=0;
    for(const [i,d0,ch] of TTFIX.runs){const r=src[i];RUNS.push(r);r.lines=new Set(r.tl.map(e=>e.l));const m=new Map(ch.map(c=>[c[0],c]));let d=d0;r.tStart+=d0;
      r.tl.forEach((e,k)=>{e.t0+=d;const c=m.get(k);if(!c)return;if(c[1]){e.T+=c[1];d+=c[1];}if(c.length>2){e.pass=c[2];if(c[3])e.passProf=passProfile(e.l,e.s,c[2]);else delete e.passProf;}});r.tEnd+=d;}
    return;}
  const was=new Map(RUNS.map((r,i)=>[r,[i,r.tStart,r.tl.map(e=>[e.T,e.pass,!!e.passProf])]]));
  resolveOvertakes();
  if(window.__TTCALC){const q=v=>Math.round(v*1e6)/1e6;window.__TT={sig,runs:RUNS.map(r=>{const [i,s0,a]=was.get(r),ch=[];r.tl.forEach((e,k)=>{const [T,ps,pf]=a[k],dT=q(e.T-T);if(e.pass!==ps||!!e.passProf!==pf)ch.push([k,dT,Math.round(e.pass*1e4)/1e4,e.passProf?1:0]);else if(dT)ch.push([k,dT]);});return [i,q(r.tStart-s0),ch];})};}
}
const UNRES=[];function resolveOvertakes(){
  for(const r of RUNS){r.lines=new Set(r.tl.map(e=>e.l));sampleRun(r);}
  const dirOf=id=>{for(const [k,v] of LANEID)if(v===id)return k.endsWith('-1')?-1:1;return 1;};
  const DIR=[];for(const [k,v] of LANEID)DIR[v]=k.endsWith('-1')?-1:1;
  let waits=0,passes=0,left=0;
  for(let pass=0;pass<60;pass++){let changed=0;const dirty=new Set();
    RUNS.sort((a,b)=>a.tStart-b.tStart);
    for(let ai=0;ai<RUNS.length;ai++){const A=RUNS[ai];if(dirty.has(A))continue;
      for(let bi=ai+1;bi<RUNS.length;bi++){const B=RUNS[bi];if(B.tStart>A.tEnd)break;if(dirty.has(B))continue;
        let share=false;for(const l of B.lines)if(A.lines.has(l)){share=true;break;}if(!share)continue;
        const t0=Math.max(A.sT0,B.sT0),t1=Math.min(A.sT0+(A.sN-1)*10,B.sT0+(B.sN-1)*10);if(t1<t0)continue;
        let prevRel=null,viol=null;
        for(let t=t0;t<=t1;t+=10){const ia=(t-A.sT0)/10,ib=(t-B.sT0)/10;const la=A.sL[ia],lb=B.sL[ib];if(la<0||lb<0||la!==lb){prevRel=null;continue;}
          const d=DIR[la];const rel=(B.sS[ib]-A.sS[ia])*d;const gap=Math.abs(rel)-(A.half+B.half);
          if(gap<12){const relSign=prevRel!==null?Math.sign(prevRel):Math.sign(rel);viol={t,d,lane:la,ia,ib,follower:relSign>0?A:B,leader:relSign>0?B:A};break;}prevRel=rel;}
        if(!viol)continue;
        const X=viol.follower,Y=viol.leader;
        // try: faster follower passes the slower leader at a station with a passing track
        let done=false;
        if(X.stops.size<Y.stops.size){
          const iy=(viol.t-Y.sT0)/10;const curIdx=Y.sI[Math.max(0,iy)];
          for(let k=curIdx;k>=0&&!done;k--){const e=Y.tl[k];if(e.k!=='dwell')continue;if(viol.t-(e.t0+e.T)>900)break;if(e.pass!==undefined||e.origin)continue;
            const side=-e.d;const po=passOff(e.l,e.s,side);if(po===null)continue;
            // time when X's tail has cleared the station
            let tp=null;for(let t=Math.max(e.t0,X.sT0);t<X.sT0+X.sN*10;t+=10){const ix=(t-X.sT0)/10;const st=runState(X,t);if(st.l===e.l&&st.d===e.d&&(st.s-e.s)*e.d>X.half+Y.half+20){tp=t;break;}}
            if(tp===null)continue;const need=tp+15-(e.t0+e.T);e.pass=po;if(need>0){e.T+=need;shiftRun(Y,k+1,need);}passes++;done=true;dirty.add(Y);}
        }
        if(!done){// follower waits longer at its last stop before the conflict
          const ix=(viol.t-X.sT0)/10;let k=X.sI[Math.max(0,ix)];while(k>0&&!(X.tl[k].k==='dwell'&&X.tl[k].t0+X.tl[k].T<=viol.t-5))k--;
          if(k<0)k=0;const e=X.tl[k];if((e.wait||0)>900){left++;UNRES.push([...LANEID].find(q=>q[1]===viol.lane)[0]+' '+X.type+'/'+Y.type);continue;}const dl=40;
          if(e.k==='dwell'){e.T+=dl;e.wait=(e.wait||0)+dl;shiftRun(X,k+1,dl);}else shiftRun(X,0,dl);waits++;dirty.add(X);}
        changed++;break;}
    }
    for(const r of dirty)sampleRun(r);
    if(!changed)break;}
  RUNS.sort((a,b)=>a.tStart-b.tStart);
  console.log('LOG separation: passes',passes,'waits',waits,'unresolved',left);if(window.__WDEBUG){const c={};for(const u of UNRES)c[u]=(c[u]||0)+1;console.log('LOG unres',JSON.stringify(c));}
  resolveWorldConflicts();
}
/* ===== world-space check: no two trains may share the same piece of track at the same moment =====
   catches what the per-lane check cannot: single-track meets, the 藤沢 switchback (two line keys, one station),
   terminal throats and junctions. The train that entered later is held at its previous stop. */
const WSTEP=4;
function wSample(r){const t0=Math.ceil(r.tStart/WSTEP)*WSTEP;const n=Math.max(1,Math.floor((r.tEnd-t0)/WSTEP)+1);r.wT0=t0;r.wN=n;r.wX=new Float32Array(n);r.wZ=new Float32Array(n);
  for(let i=0;i<n;i++){const st=runState(r,t0+i*WSTEP);const p=st.l.path.at(st.s);r.wX[i]=p.x;r.wZ[i]=p.z;}r.wHalf=(r.spec.n*r.spec.len+(r.spec.n-1)*0.8)/2;}
function trainBoxes(r,t){const st=runState(r,t);const out=[];const tl=r.tl;
  const fake={...r,st};for(let i=0;i<r.spec.n;i++){out.push(carPose(fake,st,i));}return {st,cars:out};}
function carsClash(A,B,lenA,lenB){for(const a of A){const c=Math.cos(a.ry),s=Math.sin(a.ry);for(const b of B){if(Math.abs(a.y-b.y)>3)continue;const dx=b.x-a.x,dz=b.z-a.z;
  const al=dx*c-dz*s,lat=dx*s+dz*c;if(Math.abs(al)<(lenA+lenB)/2-0.5&&Math.abs(lat)<2.6)return true;}}return false;}
function lastStopBefore(r,t){let k=-1;for(let i=0;i<r.tl.length;i++){const e=r.tl[i];if(e.t0>t)break;if(e.k==='dwell'&&e.t0+e.T<=t-2)k=i;}return k;}
const TGRP={odn:'od',ods:'od',sot:'so',izm:'so',jr:'jr',blu:'blu',eno:'eno',mono:'mono'};
function touch(A,B){if(!A.grp)A.grp=new Set([...A.lines].map(l=>TGRP[l.key]));if(!B.grp)B.grp=new Set([...B.lines].map(l=>TGRP[l.key]));for(const g of A.grp)if(B.grp.has(g))return true;return false;}
/* greedy dispatcher: runs are fixed one at a time in departure order. Each new run is checked against the ones
   already fixed, leg by leg, with the real car positions. If it would touch another train it is held at the stop
   before that leg (10 s at a time). Earlier runs never move, so this always settles. */
function resolveWorldConflicts(){
  const T0=performance.now();const BK=60;const buckets=new Map();let holds=0,stuck=0,retrack=0;
  const addIdx=r=>{wSample(r);for(let b=Math.floor(r.tStart/BK);b<=Math.floor(r.tEnd/BK);b++){let a=buckets.get(b);if(!a)buckets.set(b,a=[]);a.push(r);}};
  const clashAt=(Y,t)=>{const a=buckets.get(Math.floor(t/BK));if(!a)return false;const sy=runState(Y,t);const py=sy.l.path.at(sy.s);let yb=null;
    for(const X of a){if(X.tStart>t||X.tEnd<t||!touch(X,Y))continue;const i=Math.round((t-X.wT0)/WSTEP);if(i<0||i>=X.wN)continue;const lim=X.wHalf+Y.wHalf+8;const dx=X.wX[i]-py.x,dz=X.wZ[i]-py.z;if(dx*dx+dz*dz>lim*lim)continue;
      if(!yb)yb=trainBoxes(Y,t).cars;const xb=trainBoxes(X,t).cars;if(carsClash(yb,xb,Y.spec.len,X.spec.len))return true;}return false;};
  const firstClash=(Y,ta,tb)=>{for(let t=Math.ceil(ta/WSTEP)*WSTEP;t<=tb;t+=WSTEP)if(clashAt(Y,t))return t;return null;};
  const order=RUNS.slice().sort((a,b)=>a.tStart-b.tStart);
  for(const Y of order){Y.wHalf=(Y.spec.n*Y.spec.len+(Y.spec.n-1)*0.8)/2;
    let restart=false;
    for(let i=0;i<Y.tl.length;i++){if(restart){restart=false;i=-1;continue;}const e=Y.tl[i];if(e.k!=='move')continue;const pd=i>0&&Y.tl[i-1].k==='dwell'?Y.tl[i-1]:null;const nd=Y.tl[i+1]&&Y.tl[i+1].k==='dwell'?Y.tl[i+1]:null;
      let g=0;for(;g<100;g++){const ta=pd?pd.t0:e.t0,tb=e.t0+e.T+(nd?nd.T:0);const tc=firstClash(Y,ta,tb);if(tc===null)break;
        if(nd&&nd.pass===undefined&&tc>=nd.t0-2&&!nd.tried&&!nd.l.single&&!nd.last){const po=passOff(nd.l,nd.s,-nd.d);if(po!==null){nd.tried=1;nd.pass=po;nd.passProf=passProfile(nd.l,nd.s,po);if(firstClash(Y,nd.t0-30,nd.t0+nd.T)===null){retrack++;continue;}delete nd.pass;delete nd.passProf;}}
        if(nd&&nd.pass!==undefined&&tc>=nd.t0-2&&!nd.tried){nd.tried=1;const tr=stationTracks(nd.l,nd.s);const keep=nd.pass,keepP=nd.passProf;let ok=false;
          for(const o of tr){if(Math.abs(o-keep)<1)continue;nd.pass=o;nd.passProf=passProfile(nd.l,nd.s,o);if(firstClash(Y,nd.t0-30,nd.t0+nd.T)===null){ok=true;break;}}if(ok){retrack++;continue;}nd.pass=keep;nd.passProf=keepP;}
        if(tc<e.t0-1){ // hit while standing at the station
          if(pd.origin){shiftRun(Y,0,10);holds++;continue;}
          if(pd.pass===undefined&&!pd.tried&&!pd.l.single){const po=passOff(pd.l,pd.s,-pd.d);if(po!==null){pd.tried=1;pd.pass=po;pd.passProf=passProfile(pd.l,pd.s,po);if(firstClash(Y,pd.t0-30,e.t0+2)===null){retrack++;continue;}delete pd.pass;delete pd.passProf;}}
          if(pd.pass!==undefined&&!pd.tried){pd.tried=1;const tr=stationTracks(pd.l,pd.s);const keep=pd.pass,keepP=pd.passProf;let ok=false;for(const o of tr){if(Math.abs(o-keep)<1)continue;pd.pass=o;pd.passProf=passProfile(pd.l,pd.s,o);if(firstClash(Y,pd.t0-30,e.t0+e.T)===null){ok=true;break;}}if(ok){retrack++;continue;}pd.pass=keep;pd.passProf=keepP;}
          if((Y.restarts||0)<24){Y.restarts=(Y.restarts||0)+1;shiftRun(Y,0,15);holds++;restart=true;break;}stuck++;break;}
        if(pd){pd.T+=10;shiftRun(Y,i,10);}else shiftRun(Y,0,10);holds++;}
      if(g>=100&&(Y.restarts||0)<24){Y.restarts=(Y.restarts||0)+1;for(const q of Y.tl)if(q.k==='dwell')q.tried=0;shiftRun(Y,0,30);restart=true;}}
    addIdx(Y);}
  RUNS.sort((a,b)=>a.tStart-b.tStart);
  console.log('LOG dispatcher: holds',holds,'retracked',retrack,'stuck',stuck,'ms',Math.round(performance.now()-T0));
}
function buildLife(){
  for(let i=0;i<60;i++){const x=rr(-4200,900);if(x>-420&&x<-60)continue;const z=coastZ(x)+rr(40,200);if(rawH(x,z)>-0.5)continue;const g=new THREE.Group();scene.add(g);
    const bd=new THREE.Mesh(BOX,M(pick(['#ffffff','#f2c230','#e0453a','#4fb3e6'])));bd.scale.set(0.55,0.1,2.1);g.add(bd);
    const p=new THREE.Mesh(new THREE.CapsuleGeometry(0.2,0.6,3,6),M('#1b1f24'));p.position.y=rand()<0.4?0.75:0.25;if(p.position.y<0.5)p.rotation.x=Math.PI/2;g.add(p);
    const ph=rand()*9;g.rotation.y=rand()*0.5-0.25;DYN.push(t=>{g.position.set(x+Math.sin(t*0.05+ph)*6,SEA+0.05+Math.sin(t*1.4+ph)*0.22,z+Math.sin(t*0.2+ph)*4);g.rotation.z=Math.sin(t*1.1+ph)*0.08;});}
  for(let i=0;i<12;i++){const sx=rr(-1500,1200),sz=rr(4500,5600);const b=boat(0,0,'yacht');const sail=new THREE.Mesh(new THREE.ConeGeometry(3.6,12,3).translate(0,7,0),M(pick(['#ffffff','#ffffff','#f6d5d5','#d5e6f6'])));sail.scale.z=0.12;b.add(sail);
    const ph=rand()*6,rad=rr(150,500),sp=rr(0.004,0.01);DYN.push(t=>{const a=t*sp+ph;b.position.x=sx+Math.cos(a)*rad;b.position.z=sz+Math.sin(a)*rad*0.5;b.rotation.y=-a;});}
  const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-0.25,0,0,0.4,-0.8,0,-0.05, 0,0,-0.25,0.8,0,-0.05,0,0,0.4, 0,0,-0.25,-0.18,0,-0.6,0.18,0,-0.6],3));wg.computeVertexNormals();
  const km=M('#5b4636',{side:THREE.DoubleSide});const [ex,ez]=LMP('seacandle',35.2998,139.4797);
  for(let i=0;i<16;i++){const cx=ex+rr(-400,800),cz=rr(3300,4400),rad=rr(30,90),hgt=rr(25,90),sp=rr(0.12,0.25)*(rand()<0.5?1:-1),ph=rand()*6;
    const b=new THREE.Mesh(wg,km);scene.add(b);
    DYN.push(t=>{const a=t*sp+ph;b.position.set(cx+Math.cos(a)*rad,hgt+Math.sin(t*0.5+ph)*4,cz+Math.sin(a)*rad);b.rotation.set(0,-a+(sp>0?0:Math.PI),(sp>0?-0.3:0.3));});}
}
function buildLabels(){for(const m of LM){if(m.noLabel)continue;addLabel(m.name,m.en,m.x,m.y??(heightAt(m.x,m.z)+12),m.z,'lm','#ff9a3c',m.r>150?3000:1600);}}

/* ================= player (1.7 m tall) ================= */
const player=new THREE.Group();scene.add(player);
const limbs={};
(function makePlayer(){
  const skin=M('#f1c9a5'),shirt=new THREE.MeshStandardMaterial({color:'#1fa39a',roughness:0.85}),pants=M('#2b3e5e'),capM=new THREE.MeshStandardMaterial({color:'#ff8a3c',roughness:0.85}),dark=M('#1b1f24');
  const add=(geo,mat,x,y,z,sx=1,sy=1,sz=1,parent=player)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m;};
  add(new THREE.CapsuleGeometry(0.18,0.42,4,12),shirt,0,1.2,0,1.15,1,0.8);
  add(SPH,skin,0,1.6,0,0.24,0.27,0.25);
  add(new THREE.SphereGeometry(0.5,16,8,0,Math.PI*2,0,Math.PI/2),capM,0,1.66,0,0.26,0.2,0.27);
  add(new THREE.CylinderGeometry(0.5,0.5,0.03,16),capM,0,1.67,0.08,0.22,1,0.2);
  add(SPH,dark,-0.05,1.62,0.115,0.03,0.035,0.02);add(SPH,dark,0.05,1.62,0.115,0.03,0.035,0.02);
  for(const s of [-1,1]){const lg=new THREE.Group();lg.position.set(0.1*s,0.88,0);player.add(lg);add(new THREE.CapsuleGeometry(0.075,0.7,3,8),pants,0,-0.42,0,1,1,1,lg);add(BOX,M('#ffffff'),0,-0.88,0.04,0.12,0.08,0.26,lg);limbs['l'+s]=lg;
    const ar=new THREE.Group();ar.position.set(0.26*s,1.42,0);player.add(ar);add(new THREE.CapsuleGeometry(0.055,0.5,3,8),shirt,0,-0.3,0,1,1,1,ar);add(SPH,skin,0,-0.62,0,0.1,0.1,0.1,ar);limbs['a'+s]=ar;}
  Object.defineProperties(limbs,{shirt:{value:shirt},cap:{value:capM}});
  const sh=add(new THREE.CircleGeometry(0.4,16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.18,depthWrite:false}),0,0.04,0);sh.castShadow=false;
})();
const P={x:0,y:5,z:0,vy:0,face:-0.1,onGround:false,fly:false,walk:0,swim:false,ride:null,view:0,bike:false};
const cam={yaw:Math.PI-0.1,pitch:0.12,dist:4.6,tx:0,ty:0,tz:0};
let ff=1;

const H=window.FujiHooks=window.FujiHooks||{}; // app.js が 受けとる できごと
/* ---------- the bicycle ---------- */
const BK=new THREE.Group();BK.visible=false;player.add(BK);const BW=[];const FRAME=new THREE.MeshStandardMaterial({color:'#ff8a3c',roughness:0.4});
{const dk=M('#22282e'),sv=M('#c9d2d8');const bar=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),m);q.position.copy(A).add(B).multiplyScalar(0.5);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());q.castShadow=true;BK.add(q);return q;};
  for(const z of [-0.52,0.54]){const w=new THREE.Group();w.position.set(0,0.33,z);const t=new THREE.Mesh(new THREE.TorusGeometry(0.31,0.025,8,28).rotateY(Math.PI/2),dk);t.castShadow=true;w.add(t);for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.6,0.008),sv);s.rotation.x=i*Math.PI/6;w.add(s);}BK.add(w);BW.push(w);}
  bar([0,0.33,-0.52],[0,0.36,-0.05],0.016,FRAME);bar([0,0.33,-0.52],[0,0.82,-0.2],0.014,FRAME);bar([0,0.36,-0.05],[0,0.88,-0.22],0.02,FRAME);bar([0,0.36,-0.05],[0,0.82,0.36],0.022,FRAME);bar([0,0.33,0.54],[0,1.02,0.34],0.018,FRAME);bar([0,0.72,-0.16],[0,0.84,0.35],0.018,FRAME);
  bar([-0.26,1.05,0.28],[0.26,1.05,0.28],0.014,sv);bar([0,1.0,0.35],[0,1.05,0.28],0.014,sv);const st=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.05,0.26),dk);st.position.set(0,0.91,-0.23);BK.add(st);const bk=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.2,0.24),M('#b98a52'));bk.position.set(0,0.95,0.55);bk.castShadow=true;BK.add(bk);}
function bikePose(dt,onB,moving,dash){BK.visible=P.bike&&!P.fly&&!P.swim;if(!BK.visible)return;BK.position.x=onB?0:0.5;if(moving)for(const w of BW)w.rotation.x+=dt*(onB?(dash?35:19):6);if(!onB)return;
  const c=P.walk*0.9;for(const s of [1,-1]){limbs['l'+s].rotation.x=-0.75+Math.sin(c+(s>0?0:Math.PI))*0.42;limbs['a'+s].rotation.x=-0.95;limbs['a'+s].rotation.z=0.04*s;}player.rotation.x=0;}
function toggleBike(v){if(P.ride||P.fly)return P.bike;P.bike=v===undefined?!P.bike:!!v;return P.bike;}
/* ---------- the light that marks where to go ---------- */
const BEAM=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,20,1,true),new THREE.MeshBasicMaterial({color:'#ffb347',transparent:true,opacity:0.32,side:THREE.DoubleSide,depthWrite:false,fog:false}));BEAM.visible=false;BEAM.renderOrder=5;scene.add(BEAM);

/* ================= input ================= */
const keys={};
addEventListener('keydown',e=>{if(H.hold&&H.hold())return;keys[e.code]=true;if(e.repeat)return;if(H.key&&H.key(e))return;
  if(e.code==='KeyF')toggleFly();if(e.code==='KeyT')cycleTime();if(e.code==='KeyM')toggleMap();
  if(e.code==='KeyE')doAct();if(e.code==='KeyV')toggleView();if(e.code==='KeyX')toggleFF();
  if(e.code==='Escape'&&!$('mapOv').hidden)toggleMap();
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
let drag=null;const joy={id:null,x:0,y:0,dx:0,dy:0};const pts=new Map();let pinch0=0,pinchDist=7;let touchDash=false,touchJump=false,touchDown=false;
canvas.addEventListener('pointerdown',e=>{canvas.focus();canvas.setPointerCapture(e.pointerId);
  if(e.pointerType==='touch'&&e.clientX<innerWidth*0.45&&joy.id===null&&!P.ride){joy.id=e.pointerId;joy.x=e.clientX;joy.y=e.clientY;joy.dx=joy.dy=0;const j=$('joy');j.hidden=false;j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.firstChild.style.transform='';return;}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const a=[...pts.values()];pinch0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);pinchDist=cam.dist;drag=null;}
  else if(pts.size===1)drag={id:e.pointerId,x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const L0=Math.hypot(dx,dy),R=50;if(L0>R){dx*=R/L0;dy*=R/L0;}joy.dx=dx/R;joy.dy=dy/R;$('joy').firstChild.style.transform=`translate(${dx}px,${dy}px)`;return;}
  if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2&&pinch0){const a=[...pts.values()];const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);cam.dist=clamp(pinchDist*pinch0/Math.max(d,1),1.5,600);return;}
  if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;cam.yaw-=dx*0.006;cam.pitch=clamp(cam.pitch+dy*0.005,-0.3,1.5);}});
const endPtr=e=>{if(e.pointerId===joy.id){joy.id=null;joy.dx=joy.dy=0;$('joy').hidden=true;}pts.delete(e.pointerId);if(pts.size<2)pinch0=0;if(drag&&drag.id===e.pointerId)drag=null;};
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
canvas.addEventListener('wheel',e=>{e.preventDefault();cam.dist=clamp(cam.dist*(1+Math.sign(e.deltaY)*0.12),1.5,600);},{passive:false});
const hold=(id,set)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();set(true);});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,()=>set(false));};
hold('tJump',v=>touchJump=v);hold('tDown',v=>touchDown=v);
$('tDash').addEventListener('click',()=>{touchDash=!touchDash;$('tDash').classList.toggle('on',touchDash);});
$('bFly').addEventListener('click',toggleFly);$('bMap').addEventListener('click',toggleMap);$('bClose').addEventListener('click',toggleMap);
$('act').addEventListener('click',doAct);$('bView').addEventListener('click',toggleView);$('bFF').addEventListener('click',toggleFF);
function flipQ(){if(H.save)H.save();try{localStorage.setItem('kusoge.fujisawa.gfx',QHIGH?'l':'h');}catch(e){}location.reload();}
if(isTouch){document.body.classList.add('touch');$('touchBtns').hidden=false;}

function toggleFly(){if(P.ride)return;P.fly=!P.fly;$('bFly').classList.toggle('on',P.fly);$('tDown').hidden=!P.fly;$('tJump').textContent=TR(P.fly?'上昇':'ジャンプ');toast(P.fly?'飛行モード<small>SPACE 上昇 / C 下降 / SHIFT 高速</small>':'歩きモード',1.6);if(P.fly){P.vy=0;P.y+=3;cam.dist=Math.max(cam.dist,30);}else cam.dist=Math.min(cam.dist,6);}
let toastT=0;function toast(html,sec=2){const t=$('toast');t.innerHTML=TR(html);t.style.opacity=1;toastT=sec;}
function toggleView(){if(!P.ride)return;P.view=(P.view+1)%2;$('bView').classList.toggle('on',P.view===1);}
function toggleFF(){if(!P.ride)return;ff=ff===1?6:1;$('bFF').classList.toggle('on',ff>1);}

/* ================= stations / boarding ================= */
const typeName=r=>r.type==='ロマンスカー'?'特急ロマンスカー':r.type;
const lineShort=r=>{const k=r.tl[0].l.key;return k==='odn'||k==='ods'?'小田急線':k==='sot'||k==='izm'?'相鉄線':r.tl[0].l.short;};
function enName(l,n){const s=l.stByName.get(n);return s?s[1]:'';}
function nearestPlatPoint(x,z,y,maxD){let best=null;
  for(const q of PLATBUILT){if(Math.abs(q.top-y)>4)continue;if(Math.hypot(q.x-x,q.z-z)>Math.max(q.a1-q.a0,40)/2+maxD+40)continue;
    if(q.b){const b=q.b;const p=b.pts,n=p.length/2;
      if(inPolyF(x,z,p))return{x,z,y:q.top,d:0};
      for(let i=0,j=n-1;i<n;j=i++){const ax=p[j*2],az=p[j*2+1],dx=p[i*2]-ax,dz=p[i*2+1]-az;const l2=dx*dx+dz*dz||1e-9;let t=((x-ax)*dx+(z-az)*dz)/l2;t=clamp(t,0,1);const qx=ax+dx*t,qz=az+dz*t;const d=Math.hypot(x-qx,z-qz);
        if(d<maxD&&(!best||d<best.d)){const vx=q.x-qx,vz=q.z-qz,vl=Math.hypot(vx,vz)||1;let ix=qx+vx/vl*1.2,iz=qz+vz/vl*1.2;if(!inPolyF(ix,iz,p)){ix=qx+vx/vl*0.4;iz=qz+vz/vl*0.4;}best={x:ix,z:iz,y:q.top,d};}}}
    else{const dx=x-q.x,dz=z-q.z;const a=dx*q.ux+dz*q.uz,w=-dx*q.uz+dz*q.ux;const ca=clamp(a,q.a0+1,q.a1-1),cw=clamp(w,q.w0+0.6,q.w1-0.6);const d=Math.hypot(a-ca,w-cw);
      if(d<maxD&&(!best||d<best.d))best={x:q.x+q.ux*ca-q.uz*cw,z:q.z+q.uz*ca+q.ux*cw,y:q.top,d};}}
  return best;}
function onPlatform(){for(const b of collNear(P.x,P.z)){if(b.plat&&Math.abs(P.y-b.y1)<0.35&&insideColl(b,P.x,P.z))return true;}
  for(const q of PLATBUILT){if(q.b||Math.abs(P.y-q.top)>0.4)continue;const dx=P.x-q.x,dz=P.z-q.z;const a=dx*q.ux+dz*q.uz,w=-dx*q.uz+dz*q.ux;if(a>q.a0&&a<q.a1&&w>q.w0-0.5&&w<q.w1+0.5)return true;}return false;}
let actTarget=null,entTarget=null;
function findBoardable(){
  if(P.fly)return null;let best=null,bd=1e9;const onPl=onPlatform();
  for(const r of ACTIVE){const st=r.st;if(!st.dwell||st.left<=2||st.last||!r.poses)continue;
    for(let i=0;i<r.poses.length;i++){const ps=r.poses[i];const dx=P.x-ps.x,dz=P.z-ps.z;const c=Math.cos(-ps.ry),s=Math.sin(-ps.ry);
      const along=dx*c+dz*s,lat=-dx*s+dz*c;if(Math.abs(along)<r.spec.len/2+2&&Math.abs(lat)<(onPl||Math.abs(P.y-(ps.y+1.0))<0.8?16:7)&&Math.abs(P.y-(ps.y+1.0))<4.5){const d=Math.abs(lat);if(d<bd){bd=d;best={r,i};}}}}
  return best;}
function findEntrance(){if(P.fly)return null;
  for(const e of ENTRANCES){if(Math.hypot(P.x-e.x,P.z-e.z)<5&&Math.abs(P.y-e.y)<3)return{e,down:true};}
  const Z=zoneAt(P.x,P.z,P.y);if(Z&&Math.abs(P.y-Z.floorC)<0.6&&Math.hypot(P.x-Z.conc.cx,P.z-Z.conc.cz)<6){const e=ENTRANCES.find(q=>q.zone===Z);if(e)return{e,down:false};}
  return null;}
function stopWait(){if(!waiting)return;waiting=false;ff=1;$('bWait').classList.remove('on');$('bWait').textContent='次の電車まで時間を進める';}
function doAct(){
  stopWait();
  if(P.ride){const r=P.ride.r;const st=r.st;if(!st||!st.dwell){toast('走行中は降りられません',1.2);return;}alight();return;}
  if(actTarget){board(actTarget.r,actTarget.i);return;}
  if(entTarget){const {e,down}=entTarget;if(down){const Z=e.zone;P.x=Z.conc.cx;P.z=Z.conc.cz;P.y=Z.floorC+0.05;toast(Z.name+'駅 地下コンコース',1.6);}else{P.x=e.x;P.z=e.z;P.y=standY(e.x,e.z,e.y+2)+0.05;toast(e.name+'駅 地上出口',1.6);}P.vy=0;cam.dist=Math.min(cam.dist,5);for(let k=0;k<3;k++)updateChunks(P.x,P.z,2);}
}
function board(r,i){if(H.board)H.board(r);$('stBox').hidden=true;$('waitBar').hidden=true;P.ride={r,i};player.visible=false;P.fly=false;$('bFly').classList.remove('on');cam.dist=Math.max(cam.dist,30);cam.pitch=0.25;$('rideBar').hidden=false;$('trainBox').hidden=false;
  toast(`${typeName(r)} ${r.dest}行に乗車${isTouch?'':'<small>V 前面展望 / X 早送り / 停車中に E で降車</small>'}`,2.6);}
function alight(){const r=P.ride.r,ps=r.poses[P.ride.i];const c=Math.cos(-ps.ry),s=Math.sin(-ps.ry);let best=null;
  for(const sd of [-1,1])for(let d=1.8;d<=8;d+=0.4){const x=ps.x-s*sd*d,z=ps.z+c*sd*d;const g=standY(x,z,ps.y+3);const ok=g>ps.y+0.5&&g<ps.y+2.2;const sc=(ok?100:0)-Math.abs(g-(ps.y+1.1))*8-d*0.3;if(!best||sc>best.sc)best={x,z,g,sc,ok};}
  if(!best.ok){const np=nearestPlatPoint(ps.x,ps.z,ps.y+1.2,30);if(np)best={x:np.x,z:np.z,g:np.y};}
  const name=r.st&&r.st.name;exitRide();P.x=best.x;P.z=best.z;P.y=best.g+0.05;P.vy=0;toast((name?name+'で':'')+'降車しました',1.4);return best;}
function exitRide(){P.ride=null;ff=1;$('bFF').classList.remove('on');P.view=0;$('bView').classList.remove('on');player.visible=true;cam.dist=4.6;$('rideBar').hidden=true;$('trainBox').hidden=true;}
function updateRideHUD(){
  const r=P.ride.r,st=r.st;const l=st.l;$('tBand').style.background=TYPECOL[r.type]||l.color;$('tLine').textContent=TR(`${lineShort(r)}　${typeName(r)}`);$('tDest').textContent=TR(r.dest+' 行');
  if(st.dwell){$('tLbl').textContent=TR(st.last?'終点':'ただいま');$('tNext').textContent=TR(st.name);$('tNextEn').textContent=enName(l,st.name);}
  else{const n=nextStopOf(r,st.idx);$('tLbl').textContent=TR('次は');$('tNext').textContent=TR(n?n.name:'—');$('tNextEn').textContent=n?enName(n.l,n.name):'';}
  const stops=[...r.stops];$('tSpd').textContent=TR(`${Math.round(st.v*3.6)} km/h　${fmt(CLOCK)}`+(ff>1?'　早送り ×'+ff:'')+(st.dwell?(st.last?(isTouch?'':'　E で降車'):(isTouch?'　停車中':'　停車中 — E で降車')):'')+`\n停車駅：${stops.join('・')}`);
}

/* station departure board (from the timetable) */
let stTimer=0,waiting=false;
function nearbyStation(){let best=null;for(const S of STATIONS){const d=Math.hypot(P.x-S.p.x,P.z-S.p.z);if(d<160&&(!best||d<best.d))best={d,name:S.st[0]};}return best;}
function departures(name,from,max=6){const out=[];const t0=from;
  for(const r of RUNS){if(r.tEnd<t0||r.tStart>t0+3600*2)continue;if(!r.stops.has(name))continue;
    for(const e of r.tl){if(e.k!=='dwell'||e.name!==name||e.last)continue;const dep=e.t0+e.T;if(dep<t0)continue;
      const dirN=nextStopOf(r,r.tl.indexOf(e));out.push({r,dep,arr:e.t0,e,line:lineShort(r),type:r.type,dest:r.dest,via:dirN?dirN.name:''});break;}}
  out.sort((a,b)=>a.dep-b.dep);return out.slice(0,max);}
const nowT=()=>{const t=CLOCK%86400;return t<4*3600?t+86400:t;};
function updateStationBoard(dt){
  stTimer-=dt;if(stTimer>0)return;stTimer=0.5;
  const box=$('stBox'),wb=$('waitBar');
  if(P.ride||P.fly){box.hidden=true;wb.hidden=true;return;}
  const ns=nearbyStation();if(!ns){box.hidden=true;wb.hidden=true;stopWait();return;}
  const rows=departures(ns.name,nowT(),6);
  $('sName').textContent=TR(ns.name+'駅　'+fmt(CLOCK));$('sBand').style.background=rows[0]?(rows[0].e.l.color):'#888';
  $('sRows').innerHTML=TR(rows.map(o=>`<div><span><b style="color:${TYPECOL[o.type]||'#fff'}">${o.type==='ロマンスカー'?'特急RC':o.type}</b>　${o.dest}　<small style="opacity:.6">${o.line}・次 ${o.via}</small></span><i>${fmt(o.dep)}${o.arr<=nowT()?' 停車中':''}</i></div>`).join('')||'<div><span>本日の運転は終了しました</span></div>');
  box.hidden=false;wb.hidden=!!actTarget||!rows.length;
}
$('bWait').addEventListener('click',()=>{const ns=nearbyStation();if(!ns)return;const t=nowT();const rows=departures(ns.name,t+1,3).filter(o=>o.arr>t+5);if(!rows.length){toast('この先の電車はありません',1.5);return;}
  const o=rows[0];const jump=Math.max(0,o.arr-40-t);CLOCK+=jump;toast(`${fmt(o.arr)} 着　${o.type} ${o.dest}行<small>${o.line}・ホームでお待ちください</small>`,2.6);stTimer=0;});

/* ================= time of day ================= */
const TIMES=[
  {label:'☀ 昼',top:'#3f93e0',hor:'#d4ebf7',bot:'#9cc7e0',fog:'#cfe4f2',sun:'#ffefd2',si:3.5,hs:'#bcd8ff',hg:'#b8a88c',hi:1.55,dir:[0.5,0.62,0.6],glow:0.6,win:0,beam:0,stars:0,far:'#ffffff',sea:'#3a9ad3',exp:0.92,cloud:0.3,fogN:500,fogF:26000},
  {label:'🌇 夕',top:'#3d4f8f',hor:'#ffb069',bot:'#d98a60',fog:'#eaa57a',sun:'#ffb070',si:3.0,hs:'#d9b6c8',hg:'#8a6a5c',hi:1.05,dir:[-0.97,0.17,0.12],glow:1.6,win:0.55,beam:0.05,stars:0.1,far:'#d8a0a8',sea:'#5a7fb0',exp:1.0,cloud:0.5,fogN:300,fogF:18000},
  {label:'🌙 夜',top:'#050a1c',hor:'#18264a',bot:'#0c1630',fog:'#121d38',sun:'#9fb4ff',si:0.5,hs:'#4a5e9c',hg:'#1c2436',hi:0.62,dir:[0.4,0.7,0.4],glow:0.1,win:1.3,beam:0.16,stars:1,far:'#3a4060',sea:'#16304f',exp:1.15,cloud:0.05,fogN:300,fogF:16000},
];
let timeIdx=0,timeT=1,fromT=null;const curT={};
{const h=CLOCK/3600;timeIdx=h>=6&&h<16.5?0:h>=16.5&&h<18?1:2;}
const skyIdx=()=>{const h=CLOCK%86400/3600;return h>=6&&h<16.5?0:h>=16.5&&h<18.5?1:2;};
function skyFollow(){const i=skyIdx();if(i===timeIdx)return;fromT={...curT};timeIdx=i;timeT=0;}
function cycleTime(){if(P.ride){toast('電車をおりてから、時間を進められます',1.6);return;}CLOCK=[17,19.5,9][skyIdx()]*3600;stTimer=0;toast(['昼','夕暮れ','夜'][skyIdx()]+'<small>'+fmt(CLOCK)+' まで時間を進めました</small>',1.8);}
const _c1=new THREE.Color(),_c2=new THREE.Color(),_sd=new THREE.Vector3(0,1,0);
function applyTime(dt){
  const to=TIMES[timeIdx];timeT=Math.min(1,timeT+dt/2.2);const f=fromT||to;const k=smooth(0,1,timeT);
  const C=(n)=>{_c1.set(f[n]);_c2.set(to[n]);return _c1.clone().lerp(_c2,k);};const N=(n)=>lerp(f[n],to[n],k);
  for(const n of ['top','hor','bot','fog','sun','hs','hg','far','sea'])curT[n]='#'+C(n).getHexString();
  for(const n of ['si','hi','glow','win','beam','stars','exp','cloud','fogN','fogF'])curT[n]=N(n);
  curT.dir=[0,1,2].map(i=>lerp(f.dir[i],to.dir[i],k));if(timeT>=1)fromT=null;
  skyMat.uniforms.top.value.set(curT.top);skyMat.uniforms.hor.value.set(curT.hor);skyMat.uniforms.bot.value.set(curT.bot);skyMat.uniforms.sunCol.value.set(curT.sun);skyMat.uniforms.glow.value=curT.glow;
  scene.fog.color.set(curT.fog);scene.fog.near=curT.fogN;scene.fog.far=curT.fogF;farScene.fog.color.set(curT.fog);farScene.fog.near=curT.fogN*1.2;farScene.fog.far=curT.fogF*1.5;
  sun.color.set(curT.sun);sun.intensity=curT.si;hemi.color.set(curT.hs);hemi.groundColor.set(curT.hg);hemi.intensity=curT.hi;farSun.color.set(curT.sun);farSun.intensity=curT.si*0.8;farHemi.color.set(curT.hs);farHemi.groundColor.set(curT.hg);farHemi.intensity=curT.hi;
  _sd.set(...curT.dir).normalize();skyMat.uniforms.sunDir.value.copy(_sd);sunGlow.position.copy(camera.position).addScaledVector(_sd,250000);sunGlow.material.color.set(curT.sun);sunGlow.visible=timeIdx!==2||timeT<1;farSun.position.copy(_sd).multiplyScalar(1000);
  for(const m of WINMATS)m.emissiveIntensity=curT.win;winTrainMat.emissiveIntensity=curT.win*0.9;
  if(NIGHT.beam)NIGHT.beam.opacity=curT.beam;if(NIGHT.lamp)NIGHT.lamp.emissiveIntensity=0.2+curT.win*1.5;stars.material.opacity=curT.stars;
  for(const m of FARMATS)m.color.set(curT.far);FARMATS.sea.color.set(curT.sea).lerp(_c1.set(curT.hor),0.55);seaMat.color.set(curT.sea);renderer.toneMappingExposure=curT.exp;
  GFX.G.uTime.value=elapsed;GFX.G.uSunD.value.copy(_sd);GFX.G.uSunC.value.set(curT.sun);GFX.G.uTop.value.set(curT.top);GFX.G.uHor.value.set(curT.hor);GFX.G.uLitA.value=Math.min(1,curT.si/3);skyMat.uniforms.cl.value=1-curT.stars*0.75;
  FARMATS.cloud.emissiveIntensity=curT.cloud;FARMATS.cloud.color.set(timeIdx===1?'#ffd6c0':'#ffffff');
}

/* ================= physics ================= */
const PR=0.35;
function inHoles(b,x,z){if(!b.holes)return false;for(const h of b.holes){const f=[];for(const q of h)f.push(q[0],q[1]);if(inPolyF(x,z,f))return true;}return false;}
function baseGround(x,z,feet){const Z=zoneAt(x,z,feet);if(Z)return Z.y0+0.5;const g=groundAt(x,z);if(feet<g-2.5){const ly=lineYAt(x,z,30);return ly?Math.min(feet,ly.y+0.2):-1e4;}return g;}
const SAFE={x:0,y:0,z:0};
function standY(x,z,feet){let g=baseGround(x,z,feet);for(const b of collNear(x,z)){if(feet>=b.y1-(b.plat?1.3:0.5)&&b.y1>g&&insideColl(b,x,z)&&!inHoles(b,x,z))g=b.y1;}return g;}
function pushPoly(b){const p=b.pts,n=p.length/2;let best=1e9,bx=0,bz=0;
  for(let i=0,j=n-1;i<n;j=i++){const ax=p[j*2],az=p[j*2+1],cx=p[i*2],cz=p[i*2+1];const dx=cx-ax,dz=cz-az;const l2=dx*dx+dz*dz||1e-9;let t=((P.x-ax)*dx+(P.z-az)*dz)/l2;t=t<0?0:t>1?1:t;const qx=ax+dx*t,qz=az+dz*t;const d=Math.hypot(P.x-qx,P.z-qz);if(d<best){best=d;bx=qx;bz=qz;}}
  const inside=inPolyF(P.x,P.z,p);
  if(inside){const dx=bx-P.x,dz=bz-P.z,l=Math.hypot(dx,dz)||1e-6;P.x=bx+dx/l*PR;P.z=bz+dz/l*PR;}
  else if(best<PR){const dx=P.x-bx,dz=P.z-bz,l=Math.hypot(dx,dz)||1e-6;P.x=bx+dx/l*PR;P.z=bz+dz/l*PR;}}
function collide(){
  for(let it=0;it<2;it++)for(const b of collNear(P.x,P.z)){
    if(P.y>=b.y1-(b.plat?1.3:0.45)||P.y+1.7<b.y0)continue;
    if(b.holes)continue; // floor slabs with stair openings never push sideways
    if(b.t===1){if(P.x<b.x0-PR||P.x>b.x1+PR||P.z<b.z0-PR||P.z>b.z1+PR)continue;pushPoly(b);continue;}
    const dx=P.x-b.cx,dz=P.z-b.cz;let lx=dx*b.c+dz*b.s,lz=-dx*b.s+dz*b.c;const ex=b.hw+PR,ez=b.hd+PR;
    if(Math.abs(lx)<ex&&Math.abs(lz)<ez){if(ex-Math.abs(lx)<ez-Math.abs(lz))lx=Math.sign(lx||1)*ex;else lz=Math.sign(lz||1)*ez;
      P.x=b.cx+lx*b.c-lz*b.s;P.z=b.cz+lx*b.s+lz*b.c;}}
}
/* ceiling above the player's head (indoor floors, slabs) */
function ceilAbove(x,z,y){let c=1e9;for(const b of collNear(x,z)){if(b.y0>y+1.2&&b.y0<c&&insideColl(b,x,z)&&!inHoles(b,x,z))c=b.y0;}return c;}
function indoorAt(x,z,y){for(const R of INDOOR){const dx=x-R.cx,dz=z-R.cz;const lx=dx*R.c+dz*R.s,lz=-dx*R.s+dz*R.c;if(Math.abs(lx)<R.hl&&Math.abs(lz)<R.hw&&y>R.y0-0.3&&y<R.y1)return R;}return null;}
function update(dt){
  if(P.ride){rideUpdate(dt);return;}
  let ix=0,iz=0;
  if(keys.KeyW||keys.ArrowUp)iz+=1;if(keys.KeyS||keys.ArrowDown)iz-=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;
  if(joy.id!==null){ix+=joy.dx;iz-=joy.dy;}
  const il=Math.hypot(ix,iz);if(il>1){ix/=il;iz/=il;}
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw),rx=Math.cos(cam.yaw),rz=-Math.sin(cam.yaw);
  const mx=fx*iz+rx*ix,mz=fz*iz+rz*ix;const dash=keys.ShiftLeft||keys.ShiftRight||touchDash;
  P.pushB=P.bike&&!P.fly&&(P.swim||onPlatform()||!!indoorAt(P.x,P.z,P.y+0.5)||!!zoneAt(P.x,P.z,P.y));const onB=P.bike&&!P.fly&&!P.pushB;let sp=P.fly?(dash?260:55):onB?(dash?11:6):(dash?6.5:2.0); // walk ≈ 7 km/h, run ≈ 23 km/h, bicycle ≈ 22 / 40 km/h: the town at its real size
  if(P.swim)sp*=0.4;const ox=P.x,oz=P.z;
  P.x+=mx*sp*dt;P.z+=mz*sp*dt;
  P.x=clamp(P.x,KB.x0,KB.x1);P.z=clamp(P.z,KB.z0,KB.z1); // the whole prefecture is walkable
  const moving=Math.hypot(mx,mz)>0.05;
  if(moving){const target=Math.atan2(mx,mz);let d=target-P.face;d=Math.atan2(Math.sin(d),Math.cos(d));P.face+=d*Math.min(1,dt*12);}
  if(!P.fly)collide();
  if(H.moved)H.moved(Math.hypot(P.x-ox,P.z-oz),onB);
  const g=standY(P.x,P.z,P.y);
  if(P.fly){const up=(keys.Space||touchJump)?1:0,dn=(keys.KeyC||keys.ControlLeft||keys.KeyQ||touchDown)?1:0;P.y+=(up-dn)*(dash?150:30)*dt;P.y=clamp(P.y,g,2500);P.swim=false;P.onGround=P.y<=g+0.01;}
  else{
    P.vy-=22*dt;P.y+=P.vy*dt;const ce=ceilAbove(P.x,P.z,P.y);if(P.y+1.75>ce&&P.vy>0){P.y=ce-1.75;P.vy=0;}
    const inZ=zoneAt(P.x,P.z,P.y);const wa=inZ?null:waterAt(P.x,P.z);const deck=deckAt(P.x,P.z);
    if(wa!==null&&g<wa-1.2&&P.y<=wa-1.25+0.02&&(deck===null||P.y<deck-0.5)){P.swim=true;P.y=wa-1.25;P.vy=Math.max(P.vy,0);P.onGround=true;}
    else if(P.y<=g){P.y=g;P.vy=0;P.onGround=true;P.swim=false;}
    else{P.onGround=P.y-g<0.05;if(wa===null||g>=wa-1.2)P.swim=false;}
    if((keys.Space||touchJump)&&P.onGround){P.vy=P.swim?4.5:7.4;P.onGround=false;}
    if(P.onGround){SAFE.x=P.x;SAFE.y=P.y;SAFE.z=P.z;}
    if(P.y<-300){P.x=SAFE.x;P.y=SAFE.y+0.5;P.z=SAFE.z;P.vy=0;toast('元の場所に戻りました',1.2);}
  }
  player.position.set(P.x,P.y,P.z);player.rotation.y=P.face;
  P.walk+=dt*(moving?(dash?14:8.5):0);const sw=moving&&!P.fly?Math.sin(P.walk)*(dash?0.85:0.55):0;
  limbs['l1'].rotation.x=sw;limbs['l-1'].rotation.x=-sw;limbs['a1'].rotation.x=-sw*0.8;limbs['a-1'].rotation.x=sw*0.8;
  limbs['a1'].rotation.z=P.fly?-1.2:0.05;limbs['a-1'].rotation.z=P.fly?1.2:-0.05;
  player.rotation.x=P.fly&&moving?0.5:P.swim?1.2:0;bikePose(dt,onB,moving,dash);
  orbitCamera(dt,P.x,P.y+1.45,P.z,8);
  actTarget=findBoardable();entTarget=actTarget?null:findEntrance();const a=$('act');
  if(actTarget){a.hidden=false;const r=actTarget.r;a.textContent=TR(`${isTouch?'':'E  '}${typeName(r)} ${r.dest}行に乗る`);}
  else if(entTarget){a.hidden=false;a.textContent=TR(entTarget.down?`${isTouch?'':'E  '}${entTarget.e.name}駅（地下）へ降りる`:`${isTouch?'':'E  '}地上の出口へ`);}
  else a.hidden=true;
}
function orbitCamera(dt,tx,ty,tz,k){
  cam.tx=lerp(cam.tx,tx,Math.min(1,dt*k));cam.ty=lerp(cam.ty,ty,Math.min(1,dt*k*0.8));cam.tz=lerp(cam.tz,tz,Math.min(1,dt*k));
  const R=P.ride?null:indoorAt(P.x,P.z,P.y+0.5);const dist=R?Math.min(cam.dist,4.2):cam.dist;
  let cx=cam.tx+Math.sin(cam.yaw)*Math.cos(cam.pitch)*dist,cy=cam.ty+Math.sin(cam.pitch)*dist,cz=cam.tz+Math.cos(cam.yaw)*Math.cos(cam.pitch)*dist;
  if(R){const ce=Math.min(ceilAbove(P.x,P.z,P.y),R.y1);cy=Math.min(cy,ce-0.25);
    const dx=cx-R.cx,dz=cz-R.cz;let lx=dx*R.c+dz*R.s,lz=-dx*R.s+dz*R.c;lx=clamp(lx,-R.hl+0.3,R.hl-0.3);lz=clamp(lz,-R.hw+0.3,R.hw-0.3);cx=R.cx+lx*R.c-lz*R.s;cz=R.cz+lx*R.s+lz*R.c;
    cy=Math.max(cy,P.y+0.6);}
  else{const Z=zoneAt(P.x,P.z,P.y);const deep=!P.ride&&P.y<groundAt(P.x,P.z)-2.5&&ceilAbove(P.x,P.z,P.y)<1e8;if(deep&&!Z){const ce=ceilAbove(P.x,P.z,P.y);cy=Math.min(cy,P.y+4,ce-0.25);}else if(!Z)cy=Math.max(cy,groundAt(cx,cz)+0.6,SEA+0.5);}
  camera.position.set(cx,cy,cz);camera.lookAt(cam.tx,cam.ty,cam.tz);
}
function rideUpdate(dt){
  const r=P.ride.r;if(!r.st||nowT()>r.tEnd||!r.poses){const b=alight();toast('終点です。ご乗車ありがとうございました',2);return;}
  const ps=r.poses[P.ride.i];P.x=ps.x;P.z=ps.z;P.y=ps.y+1.1;player.position.set(P.x,P.y,P.z);
  const st=r.st;const l=st.l;
  if(P.view===1){const lead=r.poses[0];const sc=lead.sc;const d=st.d;const s1=sc+d*(r.spec.len/2+0.4),s2=sc+d*90;const side=-d;const f=l.path.at(s1,l.path.laneOff(s1,side)),ah=l.path.at(s2,l.path.laneOff(s2,side));
    const yb=l.mono?lead.y:l.path.py(s1);const yb2=l.mono?lead.y:l.path.py(s2);camera.position.set(f.x,yb+(l.mono?2.4:2.6)+0.2,f.z);camera.lookAt(ah.x,yb2+2.2,ah.z);}
  else{orbitCamera(dt,P.x,P.y+1.5,P.z,6);}
  const a=$('act');a.hidden=!st.dwell;a.textContent=TR((isTouch?'':'E  ')+'降りる');
  updateRideHUD();
}

/* ================= HUD ================= */
const STCITY={};
for(const n of ['横浜','平沼橋','西横浜','天王町','星川','和田町','上星川','西谷','鶴ヶ峰','二俣川','希望ヶ丘','三ツ境','瀬谷','南万騎が原','緑園都市','弥生台','いずみ野','いずみ中央','ゆめが丘','下飯田','立場','中田','踊場','戸塚','舞岡','下永谷','上永谷','港南中央','上大岡','弘明寺','蒔田','吉野町','阪東橋','伊勢佐木長者町','関内','桜木町','高島町'])STCITY[n]='横浜市';
for(const n of ['大和','鶴間','南林間','中央林間','相模大塚','高座渋谷','桜ヶ丘'])STCITY[n]='大和市';
for(const n of ['東林間','相模大野'])STCITY[n]='相模原市';for(const n of ['さがみ野','かしわ台','海老名'])STCITY[n]='海老名市';
for(const n of ['大船','西鎌倉','湘南深沢','湘南町屋','富士見町','腰越','鎌倉高校前','七里ヶ浜','片瀬山'])STCITY[n]='鎌倉市';STCITY['茅ヶ崎']='茅ヶ崎市';
function areaAt2(x,z){
  if(!inWorld(x,z))return kanaArea(x,z);
  if(inPoly(x,z,CITY)||(z>coastZ(x)-50&&x>-6000&&x<3000&&z>-2000))return areaAt(x,z);
  let best=null;for(const S of STATIONS){const d=Math.hypot(x-S.p.x,z-S.p.z);if(!best||d<best.d)best={d,S};}
  if(best&&best.d<2500){const n=best.S.st[0];return{city:STCITY[n]||'',name:n+(best.d<400?'駅前':'駅周辺'),en:best.S.st[1]};}
  return areaAt(x,z);
}
let lastArea='',lastNear='',areaTimer=0,started=false;
function updateArea(dt){
  areaTimer-=dt;if(areaTimer>0)return;areaTimer=0.4;
  const a=areaAt2(P.x,P.z);const key=a.city+a.name;
  if(key!==lastArea){lastArea=key;$('aCity').textContent=TR(a.city||'海上');$('aName').textContent=EN()?a.en||TR(a.name):a.name;$('aEn').textContent=a.en;if(started&&!P.ride)toast(EN()?a.en||a.name:a.name+'<small>'+String(a.en).toUpperCase()+'</small>',2.2);}
  let near=null,bd=1e9;for(const m of LM){const d=Math.hypot(P.x-m.x,P.z-m.z);if(d<m.r+20&&d<bd){bd=d;near=m;}}
  if(!near){const R=indoorAt(P.x,P.z,P.y+0.5);if(R&&R.name)near={name:R.name};}
  if(!near){const Z=zoneAt(P.x,P.z,P.y);if(Z)near={name:Z.name+'駅（地下）'};}
  if(!near){for(const ri of ROADCH.get(chKey(P.x,P.z))||[]){const r=ROADS[ri];if(r.name&&r.path.near(P.x,P.z).d<r.w/2+4){near={name:r.name};break;}}}
  if(!near&&waterAt(P.x,P.z)!==null&&rawH(P.x,P.z)>0)near={name:'川・池'};
  const nn=near?near.name:'';if(nn!==lastNear){lastNear=nn;const el=$('aNear');el.hidden=!nn;el.textContent=TR(nn);}
  $('aScale').textContent=TR(`${fmt(CLOCK)}　標高 ${P.y.toFixed(0)} m`);
}

/* ================= map ================= */
let mapImg=null;const MS=0.06;
function bakeMap(){
  const {nx,nz,mapCols}=terrainInfo;const base=document.createElement('canvas');base.width=nx+1;base.height=nz+1;base.getContext('2d').putImageData(new ImageData(mapCols,nx+1,nz+1),0,0);
  const W=Math.round((WORLD.x1-WORLD.x0)*MS),H=Math.round((WORLD.z1-WORLD.z0)*MS);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.imageSmoothingEnabled=true;x.drawImage(base,0,0,W,H);
  const T=(px,pz)=>[(px-WORLD.x0)*MS,(pz-WORLD.z0)*MS];
  const stroke=(path,w,col,dash)=>{x.beginPath();path.pts.forEach((p,i)=>{const [a,b]=T(p[0],p[1]);i?x.lineTo(a,b):x.moveTo(a,b);});x.lineWidth=Math.max(1,w*MS);x.strokeStyle=col;x.setLineDash(dash||[]);x.lineCap='round';x.lineJoin='round';x.stroke();x.setLineDash([]);};
  for(const c of [4,3,2,1])for(const r of ROADS){if(r.c!==c||(r.fl&2))continue;stroke(r.path,c<=2?30:20,c<=2?'#ffe9a8':'#fbfaf6');}
  for(const k in LINES){const l=LINES[k];stroke(l.path,44,'#1b1f24');stroke(l.path,26,l.color,l.mono?[5,4]:null);}
  x.beginPath();CITY.forEach((p,i)=>{const [a,b]=T(p[0],p[1]);i?x.lineTo(a,b):x.moveTo(a,b);});x.closePath();x.lineWidth=2;x.strokeStyle='rgba(214,57,47,.75)';x.setLineDash([8,5]);x.stroke();x.setLineDash([]);
  for(const S of STATIONS){const [a,b]=T(S.p.x,S.p.z);x.beginPath();x.arc(a,b,3.5,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=1.6;x.strokeStyle='#1b1f24';x.stroke();}
  mapImg=c;buildMapOverlay();
}
const miniCtx=$('miniCv').getContext('2d');
/* ---------- map tiles from 地理院地図 (標準地図), drawn under the game's own overlays ---------- */
const GTILE=new Map();let gtileDirty=0;
function gtile(z,x,y){const k=z+'/'+x+'/'+y;let im=GTILE.get(k);if(!im){im=new Image();im.crossOrigin='anonymous';im.onload=()=>{im.ok=1;gtileDirty=1;};im.src=`${GSI}std/${z}/${x}/${y}.png`;GTILE.set(k,im);
    if(GTILE.size>900){for(const kk of GTILE.keys()){GTILE.delete(kk);if(GTILE.size<700)break;}}}return im.ok?im:null;}
/* draw the tiles covering the game rectangle [gx0,gx1]×[gz0,gz1] with toPx:(x,z)->[u,v] at a zoom suited to mpp (metres per pixel) */
function drawGsi(c,gx0,gz0,gx1,gz1,toPx,mpp){const [la1,lo0]=g2ll(gx0,gz0),[la0,lo1]=g2ll(gx1,gz1);const z=clamp(Math.round(Math.log2(40075016*Math.cos(LAT0*Math.PI/180)/256/mpp)),6,17);
  const tx0=Math.floor(lon2t(lo0,z)),tx1=Math.floor(lon2t(lo1,z)),ty0=Math.floor(lat2t(la1,z)),ty1=Math.floor(lat2t(la0,z));if((tx1-tx0+1)*(ty1-ty0+1)>160)return;
  for(let y=ty0;y<=ty1;y++)for(let x=tx0;x<=tx1;x++){const im=gtile(z,x,y);const a=toPx((t2lon(x,z)-LON0)*MX,-(t2lat(y,z)-LAT0)*MZ),b=toPx((t2lon(x+1,z)-LON0)*MX,-(t2lat(y+1,z)-LAT0)*MZ);
    if(im)c.drawImage(im,a[0],a[1],b[0]-a[0]+0.6,b[1]-a[1]+0.6);else{const p=z>6?gtile(z-1,x>>1,y>>1):null;if(p){const sx=(x&1)*128,sy=(y&1)*128;c.drawImage(p,sx,sy,128,128,a[0],a[1],b[0]-a[0]+0.6,b[1]-a[1]+0.6);}}}}
function drawLinesOn(c,toPx,w){c.lineCap='round';c.lineJoin='round';for(const kk in LINES){const l=LINES[kk];c.beginPath();l.path.pts.forEach((p,i)=>{const q=toPx(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.lineWidth=w+2.5;c.strokeStyle='rgba(255,255,255,.9)';c.setLineDash([]);c.stroke();c.lineWidth=w;c.strokeStyle=l.color;c.setLineDash(l.mono?[6,4]:[]);c.stroke();c.setLineDash([]);}}
function drawMini(){
  const c=miniCtx,S=340,span=P.fly?Math.max(4000,(P.y-standY(P.x,P.z,P.y))*6):P.ride?2600:900;const sc=S/span;const toPx=(x,z)=>[S/2+(x-P.x)*sc,S/2+(z-P.z)*sc];
  c.save();c.fillStyle='#bfe0f2';c.fillRect(0,0,S,S);c.imageSmoothingEnabled=true;
  drawGsi(c,P.x-span*0.75,P.z-span*0.75,P.x+span*0.75,P.z+span*0.75,toPx,span/S);
  drawLinesOn(c,toPx,Math.max(3,Math.min(7,6*sc*4)));
  for(const r of ACTIVE){if(!r.poses)continue;const ps=r.poses[(r.poses.length/2)|0];const q=toPx(ps.x,ps.z);if(q[0]>0&&q[0]<S&&q[1]>0&&q[1]<S){c.beginPath();c.arc(q[0],q[1],6,0,7);c.fillStyle=TYPECOL[r.type]&&r.type!=='各停'&&r.type!=='普通'?TYPECOL[r.type]:r.tl[0].l.color;c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();}}
  c.restore();
  c.save();c.translate(S/2,S/2);c.rotate(-cam.yaw+Math.PI);c.beginPath();c.moveTo(0,0);c.arc(0,0,70,-Math.PI/2-0.45,-Math.PI/2+0.45);c.closePath();c.fillStyle='rgba(255,154,60,.18)';c.fill();c.restore();
  c.save();c.translate(S/2,S/2);c.rotate(-P.face+Math.PI);c.beginPath();c.moveTo(0,-15);c.lineTo(10,11);c.lineTo(0,5);c.lineTo(-10,11);c.closePath();c.fillStyle='#ff9a3c';c.fill();c.lineWidth=3;c.strokeStyle='#fff';c.stroke();c.restore();
  const sl=span>8000?5000:span>2000?1000:100;const ml=sl*sc;c.fillStyle='rgba(16,40,58,.8)';c.fillRect(S/2-ml/2,S-40,ml,7);c.font='800 20px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='rgba(16,40,58,.8)';c.lineWidth=4;const tl=sl>=1000?sl/1000+' km':sl+' m';c.strokeText(tl,S/2,S-48);c.fillText(tl,S/2,S-48);
}
/* ---------- the big map: all of Kanagawa, drag to pan, wheel / pinch / buttons to zoom, tap to warp ---------- */
const MAPV={cx:(KB.x0+KB.x1)/2,cz:(KB.z0+KB.z1)/2,span:KB.x1-KB.x0};
function buildMapOverlay(){
  const chips=$('chips');chips.innerHTML='';
  const view=(n,f)=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=TR(n);b.addEventListener('click',()=>{f();drawBigMap();});chips.appendChild(b);};
  view('神奈川県全体',()=>{MAPV.cx=(KB.x0+KB.x1)/2;MAPV.cz=(KB.z0+KB.z1)/2;MAPV.span=KB.x1-KB.x0;});view('藤沢市',()=>{MAPV.cx=-600;MAPV.cz=-3000;MAPV.span=16000;});view('現在地',()=>{MAPV.cx=P.x;MAPV.cz=P.z;MAPV.span=3000;});
  view('＋',()=>{MAPV.span=Math.max(400,MAPV.span/1.6);});view('－',()=>{MAPV.span=Math.min(KB.x1-KB.x0,MAPV.span*1.6);});
  const list=[...LM.filter(m=>m.travel&&!m.station&&!/学校$/.test(m.name)),...LM.filter(m=>m.travel&&m.station)];
  for(const d of list){const b=document.createElement('button');b.className='btn'+(d.station?' st':'');b.type='button';b.textContent=TR(d.name);b.addEventListener('click',()=>{warp(d.x,d.z,d.station);toggleMap();});chips.appendChild(b);}
  for(const t of KANA_TOWNS){if(t[0]==='藤沢市')continue;const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=TR(t[0]);b.addEventListener('click',()=>{const p=L(t[2],t[3]);warp(p[0],p[1]);toggleMap();});chips.appendChild(b);}
  const cv=$('mapCv');let drag=null,moved=0;const pts=new Map();let pinch=0,span0=0;
  const toWorld=(e)=>{const r=cv.getBoundingClientRect();const k=MAPV.span/r.width;return[MAPV.cx+(e.clientX-r.left-r.width/2)*k,MAPV.cz+(e.clientY-r.top-r.height/2)*k];};
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const a=[...pts.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);span0=MAPV.span;drag=null;}else{drag=[e.clientX,e.clientY];moved=0;}});
  cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2&&pinch){const a=[...pts.values()];const d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);MAPV.span=clamp(span0*pinch/Math.max(d,1),400,KB.x1-KB.x0);moved=99;drawBigMap();return;}
    if(drag){const r=cv.getBoundingClientRect();const k=MAPV.span/r.width;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved+=Math.abs(dx)+Math.abs(dy);MAPV.cx-=dx*k;MAPV.cz-=dy*k;drag=[e.clientX,e.clientY];drawBigMap();}});
  const up=e=>{const was=pts.size;pts.delete(e.pointerId);if(pts.size<2)pinch=0;if(drag&&was===1&&moved<6){const [wx,wz]=toWorld(e);warp(wx,wz);toggleMap();}drag=null;};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{pts.clear();drag=null;});
  cv.addEventListener('wheel',e=>{e.preventDefault();const [wx,wz]=toWorld(e);const f=e.deltaY>0?1.25:0.8;const ns=clamp(MAPV.span*f,400,KB.x1-KB.x0);MAPV.cx=wx+(MAPV.cx-wx)*ns/MAPV.span;MAPV.cz=wz+(MAPV.cz-wz)*ns/MAPV.span;MAPV.span=ns;drawBigMap();},{passive:false});
  setInterval(()=>{if(gtileDirty&&!$('mapOv').hidden){gtileDirty=0;drawBigMap();}},400);
}
function drawBigMap(){
  const cv=$('mapCv');const w=Math.min(innerWidth-40,1100),h=Math.min(innerHeight*0.62,w*0.75);const dpr=Math.min(devicePixelRatio,2);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=w*dpr;cv.height=h*dpr;}cv.style.width=w+'px';cv.style.height=h+'px';
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const k=w/MAPV.span;const T=(px,pz)=>[w/2+(px-MAPV.cx)*k,h/2+(pz-MAPV.cz)*k];
  x.fillStyle='#bfe0f2';x.fillRect(0,0,w,h);const hw=MAPV.span/2,hh=hw*h/w;drawGsi(x,MAPV.cx-hw,MAPV.cz-hh,MAPV.cx+hw,MAPV.cz+hh,T,MAPV.span/w);
  drawLinesOn(x,T,Math.max(2.5,Math.min(6,k*40)));
  x.textAlign='center';x.textBaseline='middle';
  if(k>0.02){x.font=`700 ${clamp(k*200,10,14)}px "M PLUS Rounded 1c",sans-serif`;const seen=new Set();for(const S of STATIONS){const n=S.st[0];if(seen.has(n))continue;seen.add(n);const [u,v]=T(S.p.x,S.p.z);if(u<-20||v<-20||u>w+20||v>h+20)continue;
    x.beginPath();x.arc(u,v,4,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=2;x.strokeStyle='#10283a';x.stroke();x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.95)';x.strokeText(n,u,v-12);x.fillStyle='#10283a';x.fillText(n,u,v-12);}}
  else{x.font='800 13px "M PLUS Rounded 1c",sans-serif';for(const t of KANA_TOWNS){const p=L(t[2],t[3]);const [u,v]=T(p[0],p[1]);x.lineWidth=4;x.strokeStyle='rgba(16,40,58,.55)';x.strokeText(t[0],u,v);x.fillStyle='#fff';x.fillText(t[0],u,v);}}
  const sl=MAPV.span>40000?10000:MAPV.span>8000?2000:MAPV.span>2000?500:100;const km=sl*k;x.fillStyle='rgba(16,40,58,.85)';x.fillRect(12,h-18,km,5);x.font='800 11px sans-serif';x.textAlign='left';x.fillText(sl>=1000?sl/1000+' km':sl+' m',12,h-26);
  x.font='500 10px sans-serif';x.textAlign='right';x.fillStyle='rgba(16,40,58,.8)';x.fillText('地理院地図（国土地理院）',w-8,h-8);
  const [u,v]=T(P.x,P.z);x.save();x.translate(u,v);x.rotate(-P.face+Math.PI);x.beginPath();x.moveTo(0,-11);x.lineTo(8,9);x.lineTo(0,4);x.lineTo(-8,9);x.closePath();x.fillStyle='#ff3c6a';x.fill();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();x.restore();
}
function toggleMap(){const o=$('mapOv');o.hidden=!o.hidden;if(!o.hidden)drawBigMap();else canvas.focus();}
function warp(x,z,station){if(P.ride)exitRide();if(H.warp)H.warp();P.x=clamp(x,KB.x0,KB.x1);P.z=clamp(z,KB.z0,KB.z1);let y=null;
  if(station){let best=null;for(const q of PLATBUILT){const d=Math.hypot(q.x-P.x,q.z-P.z);if(d<350&&(!best||d<best.d))best={d,q};}
    if(best){const q=best.q;P.x=q.x;P.z=q.z;y=q.top+0.05;cam.yaw=Math.atan2(q.uz,-q.ux)+Math.PI/2;}}
  for(let k=0;k<4;k++)updateChunks(P.x,P.z,1);P.y=y??(standY(P.x,P.z,999)+(P.fly?30:0.1));for(let k=0;k<6;k++)collide();P.vy=0;cam.tx=P.x;cam.ty=P.y;cam.tz=P.z;}

/* ================= loop ================= */
const drawRaw=()=>{renderer.clear();renderer.render(farScene,farCam);renderer.clearDepth();renderer.render(scene,camera);};
const POST=QHIGH&&!isTouch&&!LITE?GFX.post(renderer,camera):null;
/* 重い 端末では、仕上げを 自動で 休む（はじめの 4秒は 読みこみ中なので はからない） */
let slowT=0,postOn=!!POST;
function watchSpeed(raw){if(!postOn||elapsed<4||raw>0.5)return;slowT=raw>0.034?slowT+raw:Math.max(0,slowT-raw*2);if(slowT>3)postOn=false;}
function drawAll(){if(postOn)POST(drawRaw);else drawRaw();}
let last=performance.now(),elapsed=0,miniT=0;
function frame(now){
  watchSpeed((now-last)/1000);const dt=Math.min(0.05,(now-last)/1000);last=now;if(document.hidden||(H.hold&&H.hold())){if(!document.hidden&&H.scene&&H.scene(now/1000))titleView(now/1000);requestAnimationFrame(frame);return;}elapsed+=dt;
  CLOCK+=dt*ff;if(CLOCK>=86400+4*3600)CLOCK-=86400;
  skyFollow();applyTime(dt);
  updateTrains();for(const c of CARS)c.update(dt*ff);if(started)PEOPLE.update(dt);
  update(dt);
  for(const f of DYN)f(elapsed,dt);
  updateChunks(P.x,P.z,1);updateRegion(dt,P.x,P.z);
  sun.position.set(P.x+_sd.x*300,P.y+Math.max(_sd.y,0.12)*300,P.z+_sd.z*300);sun.target.position.set(P.x,P.y,P.z);
  for(const Lb of LABELS){const dd=camera.position.distanceTo(Lb.sp.position);const near=Lb.maxD>=500?smooth(35,90,dd):1;const vis=dd<Lb.maxD&&near>0.01;Lb.sp.visible=vis;if(vis){const s=clamp(dd*0.05,1.4,220)*Lb.size;Lb.sp.scale.set(s*Lb.sp.userData.ar,s,1);Lb.sp.material.opacity=(1-smooth(Lb.maxD*0.75,Lb.maxD,dd))*near;}} // big area/station names step aside when you are right there
  if(H.frame)H.frame(dt);
  updateStationBoard(dt);
  updateArea(dt);miniT-=dt;if(miniT<=0){miniT=0.12;drawMini();}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}
  farCam.position.copy(camera.position);farCam.quaternion.copy(camera.quaternion);
  drawAll();
  requestAnimationFrame(frame);
}
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);for(const c of [camera,farCam]){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();}if(!$('mapOv').hidden)drawBigMap();});

(async()=>{
  setLoad('地図データを受信中…');const plP=loadPlaces.bind(null);await loadData();await plP();await loadCity();loadOverview();
  try{await Promise.race([document.fonts.load('800 52px "M PLUS Rounded 1c"'),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
  await build();buildLabels();
  {const [sx,sz]=LMP('katase_st',35.3091,139.4829);const [tx,tz]=LMP('torii',35.3020,139.4822);let gx=sx+(tx-sx)*0.12,gz=sz+(tz-sz)*0.12;let best=null;
    for(const r of ROADS){if(r.c<5||(r.fl&3))continue;if(Math.abs(r.pts[0]-gx)>600||Math.abs(r.pts[1]-gz)>600)continue;const q=r.path.near(gx,gz);if(q.d<160&&(!best||q.d<best.d))best={d:q.d,p:r.path.at(q.s)};}
    if(best){gx=best.p.x;gz=best.p.z;}const sv=H.start&&H.start();if(sv&&Number.isFinite(sv.x)){gx=clamp(sv.x,KB.x0,KB.x1);gz=clamp(sv.z,KB.z0,KB.z1);}CLOCK=sv&&Number.isFinite(sv.clock)?sv.clock:9*3600;if(!sv){gx=-560;gz=3440;let b=null;for(const r of ROADS){if(r.c<4||(r.fl&3)||Math.abs(r.pts[0]-gx)>500||Math.abs(r.pts[1]-gz)>500)continue;const q=r.path.near(gx,gz);if(!b||q.d<b.d){const p=r.path.at(q.s);if(waterAt(p.x,p.z)===null)b={d:q.d,x:p.x,z:p.z};}}if(b){gx=b.x;gz=b.z;}}P.x=gx;P.z=gz;cam.yaw=sv?Math.atan2(sx-tx,sz-tz):Math.atan2(gx+382,gz-3293);P.face=cam.yaw+Math.PI;}
  setLoad('街を建てています…');await tick();
  while(updateChunks(P.x,P.z,4)>0){await tick();}
  warp(P.x,P.z);skyFollow();timeT=1;fromT=null;applyTime(1);
  $('loading').hidden=true;started=true;window.FUJI=API();startRegion();lastArea='';canvas.focus();
  if(H.ready)H.ready(window.FUJI);
  requestAnimationFrame(t=>{last=t;frame(t);});
})().catch(err=>{console.error(err);if(H.fail)H.fail(err);setLoad('読み込みに失敗しました: '+err.message);});
/* ================= people: walkers on the pavements and passengers waiting on platforms near you ================= */
const PEOPLE=(()=>{const N=isTouch?28:72;
  const G=GFX.people(THREE,mergeGeos),sw=new THREE.InstancedBufferAttribute(new Float32Array(N),1);G.cloth.setAttribute('aSw',sw);G.body.setAttribute('aSw',sw);
  const im=new THREE.InstancedMesh(G.cloth,G.mCloth,N),ib=new THREE.InstancedMesh(G.body,G.mBody,N);ib.frustumCulled=false;ib.castShadow=true;ib.instanceMatrix=im.instanceMatrix;scene.add(ib);im.frustumCulled=false;im.castShadow=true;const dm=new THREE.Object3D(),cc=new THREE.Color();
  const cols=['#2b3e5e','#e6e2d8','#8a3b3b','#3d6b4f','#d9c7a6','#1f1f22','#6a7f9a','#c96f3a','#efe9e0','#4a4a52'];
  const P=[];for(let i=0;i<N;i++){P.push({on:false});im.setColorAt(i,cc.set(cols[i%cols.length]));}im.instanceColor.needsUpdate=true;scene.add(im);
  function spawn(p,px,pz){
    if(Math.random()<0.25){const pl=PLATBUILT.filter(q=>q.b&&Math.hypot(q.x-px,q.z-pz)<220);if(pl.length){const q=pl[Math.floor(Math.random()*pl.length)];
      for(let k=0;k<6;k++){const a=q.a0+(q.a1-q.a0)*(0.1+0.8*Math.random()),w=q.w0+(q.w1-q.w0)*(0.25+0.5*Math.random());const x=q.x+q.ux*a-q.uz*w,z=q.z+q.uz*a+q.ux*w;if(inPolyF(x,z,q.b.pts)){Object.assign(p,{on:true,stand:true,x,z,y:q.top,face:Math.random()*6.3,path:null});return;}}}}
    const ci=Math.floor((px-X0)/CH),cj=Math.floor((pz-Z0)/CH);const cand=[];for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++)for(const ri of ROADCH.get(j*CNX+i)||[]){const r=ROADS[ri];if(r.c>=2&&r.c<=7&&!(r.fl&3))cand.push(r);}
    if(!cand.length)return;const r=cand[Math.floor(Math.random()*cand.length)];const q=r.path.near(px+(Math.random()-0.5)*160,pz+(Math.random()-0.5)*160);if(q.d>140)return;
    const side=Math.random()<0.5?1:-1;const off=r.c>=7?(Math.random()-0.5)*r.w*0.6:side*(r.w/2+(r.c<=4?1.1:0.6));
    Object.assign(p,{on:true,stand:false,path:r.path,s:q.s,off,dir:Math.random()<0.5?1:-1,v:1.1+Math.random()*0.5,ph:Math.random()*6,raise:r.c>=2&&r.c<=4?0.15:0});}
  let t=0;
  return{update(dt){t+=dt;const px=P0().x,pz=P0().z;
    for(let i=0;i<N;i++){const p=P[i];if(!p.on||Math.hypot((p.x??1e9)-px,(p.z??1e9)-pz)>200){p.x=undefined;spawn(p,px,pz);if(!p.on){dm.position.set(0,-999,0);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);continue;}}
      if(!p.stand){p.s+=p.dir*p.v*dt;if(p.s<1||p.s>p.path.L-1){p.dir*=-1;p.s=clamp(p.s,1,p.path.L-1);}const a=p.path.at(p.s,p.off);p.x=a.x;p.z=a.z;p.y=demH(a.x,a.z)+p.raise;p.face=Math.atan2(a.tx*p.dir,a.tz*p.dir);}
      const bob=p.stand?0:0.012;sw.array[i]=p.stand?0:0.1+(p.ph||0);dm.position.set(p.x,p.y+bob,p.z);dm.rotation.set(0,p.face,0);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);}
    im.instanceMatrix.needsUpdate=true;sw.needsUpdate=true;}};})();
function P0(){return P;}

/* ================= app.js から さわる ところ ================= */
function snap(){const w=[BEAM.visible,LABELS.map(l=>l.sp.visible)];BEAM.visible=false;for(const l of LABELS)l.sp.visible=false;
  drawAll();const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;c.getContext('2d').drawImage(canvas,0,0);BEAM.visible=w[0];LABELS.forEach((l,i)=>{l.sp.visible=w[1][i];});return c;}
// 題の 画面：片瀬の 海の 上から 江の島を ゆっくり 見わたす
/* 読みこみの とちゅうで 先に 海と 空の けしきを 見せる（町は できた 分だけ） */
function earlyView(){timeIdx=skyIdx();timeT=1;fromT=null;applyTime(1);camera.position.set(-560,15,3670);camera.lookAt(-760,48,4260);sun.position.set(-560+_sd.x*300,Math.max(_sd.y,0.12)*300,3650+_sd.z*300);sun.target.position.set(-560,0,3650);farCam.position.copy(camera.position);farCam.quaternion.copy(camera.quaternion);player.visible=false;drawRaw();if(H.early)H.early();}
function titleView(t){const x=-560,z=3650,a=Math.sin(t*0.05)*0.35;skyFollow();applyTime(0.02);camera.position.set(x-60*Math.sin(t*0.03),15,z+20);camera.lookAt(-760+Math.sin(a)*200,48,4260);
  updateChunks(-560,3560,1);sun.position.set(x+_sd.x*300,Math.max(_sd.y,0.12)*300,z+_sd.z*300);sun.target.position.set(x,0,z);player.visible=false;for(const l of LABELS)l.sp.visible=false;for(const f of DYN)f(t,0.016);
  farCam.position.copy(camera.position);farCam.quaternion.copy(camera.quaternion);drawAll();}
function API(){const seen=new Set(),PL=[];
  for(const S of STATIONS){const n=S.st[0];let a=PL.find(q=>q.id===n&&q.st);if(!a){a={id:n,en:S.st[1],st:1,ln:[],at:[],r:110};PL.push(a);}a.ln.push(S.l.key);a.at.push([S.p.x,S.p.z]);}
  for(const m of LM){if(m.station||/^湘南モノレール|学校$/.test(m.name)||seen.has(m.name)||PL.some(q=>q.id+'駅'===m.name))continue;seen.add(m.name);PL.push({id:m.name,en:m.en,st:0,at:[[m.x,m.z]],r:m.r+12,y:m.y});}
  const wear=(a,b)=>{limbs.shirt.color.set(a);limbs.cap.color.set(b);FRAME.color.set(b);};
  return{P,cam,PL,labels:LABELS,LINES,STATIONS,RUNS,LM,keys,warp,toggleMap,toggleFly,toggleBike,cycleTime,flipQ,toast,doAct,board,alight,snap,wear,fmt,high:QHIGH,touch:isTouch,camera,canvas,renderer,departures,nowT,update,updateTrains,updateChunks,frame,inside:()=>!!zoneAt(P.x,P.z,P.y)||!!indoorAt(P.x,P.z,P.y+0.5),
    get clock(){return CLOCK;},set clock(v){CLOCK=v;},onPlatform,look(x,z){MAPV.cx=x;MAPV.cz=z;MAPV.span=1600;},shoot(on){player.visible=!on&&!P.ride;},
    mark(p){BEAM.visible=!!p;if(!p)return;const d=Math.hypot(P.x-p[0],P.z-p[1]),w=clamp(d*0.006,1.2,60),h=clamp(d*0.5,60,2500);BEAM.scale.set(w,h,w);BEAM.position.set(p[0],heightAt(p[0],p[1])+h/2,p[1]);BEAM.material.opacity=d<25?0.12:0.34;}};}
