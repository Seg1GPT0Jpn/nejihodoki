// ぐるぐる星わたり：光と 素材のシェーダー（自作）。window.GalaxyShade
// 画像ファイルは 1枚も 使わない。地面の もようは はじめに GPU で 1回だけ 焼いて（BAKE）、あとは それを 貼る。空も 6面の箱に 焼く（SKYB）。
// 画質 Q（0..2）ごとに 同じ文から 3とおりの シェーダーを作る：
//   Q0 … もよう・やわらかい光だけ（影は 足もとの 丸い影）   Q1 … ＋でこぼこ・空のうつりこみ・大気   Q2 … ＋太陽の影（影の地図）・水の細かい波
// 色は「見たままの色」で書き、計算の前に 2乗（明るさ）になおして、さいごに 平方根で もどす。
(function (root) {
  'use strict';
  const HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const DEF = q => '#define Q ' + q + '\n';

  // ---------- 光（星・もの 共通） ----------
  const LIGHT = 'uniform vec3 uSun,uSunC,uHi,uLo,uAx,uRimC,uFogC,uPLC;uniform vec4 uPL;uniform float uFogK,uExp;uniform samplerCube uEnv;uniform float uEnvK;\n'
    + '#if Q>1\nuniform sampler2D uSh;uniform float uShK;varying vec3 vS;\n'
    + 'float dz(vec2 u,float z){float d=dot(texture2D(uSh,u),vec4(1.0,0.00392157,0.0000153787,0.0));return smoothstep(-0.0035,-0.0005,d-z);}\n'
    + 'float shadow(float nl){vec3 s=vS;if(s.x<0.01||s.x>0.99||s.y<0.01||s.y>0.99||s.z>0.995||uShK<0.01)return 1.0;float k=0.0014;vec2 r=vec2(0.6,1.0)*k;float a=dz(s.xy+r.xy,s.z)+dz(s.xy+vec2(-r.y,r.x),s.z)+dz(s.xy-r.xy,s.z)+dz(s.xy+vec2(r.y,-r.x),s.z)+dz(s.xy,s.z);a*=0.2;vec2 e=abs(s.xy-0.5)*2.0;float ed=smoothstep(0.8,0.98,max(e.x,e.y));return mix(1.0,a,uShK*(1.0-ed));}\n'
    + '#else\nfloat shadow(float nl){return 1.0;}\n#endif\n'
    + 'vec3 envAt(vec3 r,float g){vec3 e=textureCube(uEnv,r,(1.0-g)*5.0).rgb;return e*e*uEnvK;}\n'
    // alb 明るさになおした色 / gl つや 0..1 / mt 金属 / sf やわらかさ（布・草・あめ） / em 光る分
    + 'vec4 light(vec3 alb,vec3 N,vec3 V,vec3 Rw,vec3 P,float d,float gl,float mt,float sf,float sh,vec3 em){'
    + 'float nl=dot(N,uSun);float wr=0.12+sf*0.45;float df=clamp((nl+wr)/(1.0+wr),0.0,1.0);df*=df*(1.0+wr*0.6);float nv=clamp(dot(N,V),0.0,1.0);float f1=1.0-nv;'
    + 'float ha=dot(N,uAx)*0.5+0.5;vec3 amb=mix(uLo,uHi,ha*ha*(3.0-2.0*ha));vec3 dif=alb*(1.0-mt*0.8);vec3 c=dif*(amb+uSunC*df*sh);'
    + 'c+=dif*sf*f1*f1*(amb*1.1+uSunC*0.35*max(nl+0.4,0.0));'
    + 'vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.0);float pw=exp2(2.5+gl*7.0);vec3 F0=mix(vec3(0.04),alb,mt);float fr=f1*f1;fr*=fr;'
    + 'c+=uSunC*sh*step(0.0,nl)*pow(nh,pw)*(0.02+gl*gl*2.6)*mix(vec3(1.0),alb*1.4,mt);'
    + '\n#if Q>1\nvec3 F=F0+(max(vec3(gl*0.75),F0)-F0)*fr;c+=envAt(Rw,gl)*F*(0.25+gl*1.3);\n#elif Q>0\n' // 中画質：うつりこみを 引くのは つやの あるもの・金属だけ。ざらざらは 空の 上下の 色で まにあわせる（いちばん 重い 1回を へらす）
    + 'vec3 F=F0+(max(vec3(gl*0.75),F0)-F0)*fr;vec3 ev;if(gl>0.45||mt>0.3)ev=envAt(Rw,gl);else{float ra=(2.0*nv*dot(N,uAx)-dot(V,uAx))*0.5+0.5;ev=mix(uLo,uHi,ra*ra)*0.55;}c+=ev*F*(0.25+gl*1.3);\n#else\nc+=(uHi*0.9)*F0*(0.4+gl)*2.0*(mt+fr);\n#endif\n'
    + 'c+=uRimC*f1*f1*f1*(0.22+0.78*smoothstep(-0.35,0.55,nl))*(dif*1.6+0.06);'
    + '\n#if Q>0\nvec3 lp=uPL.xyz-P;float l2=dot(lp,lp);float at=clamp(1.0-l2*uPL.w,0.0,1.0);if(at>0.0)c+=dif*uPLC*at*at*(0.35+0.65*max(dot(N,lp)/sqrt(l2+0.01),0.0));\n#endif\n'
    + 'c+=em;float gw=max(max(em.r,em.g),em.b)*0.55+max(max(c.r,max(c.g,c.b))-1.9,0.0)*0.5;float fg=1.0-exp(-d*uFogK);c=mix(c,uFogC,clamp(fg,0.0,0.88));'
    + 'c=1.0-exp(-c*uExp);return vec4(sqrt(c),clamp(gw*(1.0-fg*0.6),0.0,1.0));}\n';

  // ---------- 星（地面） ----------
  // 頂点の色は「大きな むら」（かける数）。細かい もようは 焼いた 1枚を 3方向から 貼る。計算は 星といっしょに まわる 座標で
  const BVS = 'attribute vec3 aPos,aNor;attribute vec4 aCol;uniform mat4 uVP,uModel;varying vec3 vO,vN;varying vec4 vC;\n#if Q>1\nuniform mat4 uSM;varying vec3 vS;\n#endif\n'
    + 'void main(){vec4 w=uModel*vec4(aPos,1.0);vO=aPos;vN=aNor;vC=vec4(aCol.rgb*aCol.rgb*2.56,aCol.a);\n#if Q>1\nvS=(uSM*w).xyz*0.5+0.5;\n#endif\ngl_Position=uVP*w;}';
  const BFS = 'varying vec3 vO,vN;varying vec4 vC;uniform vec3 uCam,uPa,uPb,uPc,uPd,uAtm;uniform mat3 uRw;uniform vec4 uMp,uMq;uniform float uT,uFx,uSc,uAf;uniform sampler2D uTx;\n' + LIGHT
    + 'void main(){vec3 n=normalize(vN);vec3 vv=uCam-vO;float d=length(vv);vec3 V=vv/d;vec3 w=n*n;w*=w;w/=(w.x+w.y+w.z);w=max(w-0.025,0.0);w/=(w.x+w.y+w.z);vec3 q=vO*uSc;' // うすい むきは ちょうど 0 に して（つぎ目なし）、つぎの 行で 貼らずに すませる
    + '\n#if Q>0\nfloat flow=uFx>0.5?uT*(uFx>1.5?0.006:0.022):0.0;q+=flow*vec3(1.0,0.7,-0.8);\n#endif\n'
    + 'vec4 tx=vec4(0.5),ty=tx,tz=tx;if(w.x>0.0)tx=texture2D(uTx,q.zy);if(w.y>0.0)ty=texture2D(uTx,q.xz);if(w.z>0.0)tz=texture2D(uTx,q.xy);vec4 t=tx*w.x+ty*w.y+tz*w.z;vec3 N=n;'
    + '\n#if Q>0\nvec3 g=w.x*vec3(0.0,tx.b-0.5,tx.g-0.5)+w.y*vec3(ty.g-0.5,0.0,ty.b-0.5)+w.z*vec3(tz.g-0.5,tz.b-0.5,0.0);'
    + '\n#if Q>1\nif(uFx>0.5&&uFx<1.5){vec3 q2=vO*uSc*2.3-flow*vec3(1.6,-1.1,0.9);vec4 a=texture2D(uTx,q2.zy),b=texture2D(uTx,q2.xz),c2=texture2D(uTx,q2.xy);g=(g+0.6*(w.x*vec3(0.0,a.b-0.5,a.g-0.5)+w.y*vec3(b.g-0.5,0.0,b.b-0.5)+w.z*vec3(c2.g-0.5,c2.b-0.5,0.0)));t=mix(t,a*w.x+b*w.y+c2*w.z,0.35);}\n#endif\n'
    + 'N=normalize(n-(g-n*dot(g,n))*uMp.w*(1.0-0.55*smoothstep(18.0,70.0,d)));\n#endif\n'
    + 'float h=t.r;vec3 a0=h<0.5?mix(uPb,uPa,h*2.0):mix(uPa,uPc,h*2.0-1.0);float mk=t.a;a0=mix(a0,uPd,mk*(1.0-uMp.z*0.35));vec3 mc=vC.rgb;a0*=mc*mc;'
    + 'float gl=clamp(uMp.x+uMp.y*(h-0.4),0.02,1.0);vec3 em=uPd*mk*uMp.z;'
    + 'if(uFx>1.5){em*=0.75+0.35*sin(uT*1.3+vO.x*0.7+vO.y*0.9-vO.z*0.6);}'
    + 'float nl=dot(n,uSun);float sh=shadow(nl);float ao=vC.a*(0.72+0.42*h);'
    + 'vec3 Rw=uRw*reflect(-V,N);vec4 c=light(a0*ao,N,V,Rw,vO,d,gl,uMq.y,uMq.x,sh,em);'
    // 地平線の 大気（はなれて見る ときだけ。足もとの けしきには かぶせない）
    + 'float f=1.0-max(dot(n,V),0.0);f=f*f*f*uAf*(0.25+0.75*smoothstep(-0.3,0.5,nl));c.rgb=mix(c.rgb,uAtm,f);gl_FragColor=c;}';

  // ---------- もの・役者 ----------
  // aMat = つや・金属・やわらかさ・もようの種類/8（1 布 2 木 3 つぶつぶ 4 葉 5 こすれた金属）。aCol.a の のこり = 風にゆれる分
  // uDf = 羽ばたき・くねりの位相・くねりの大きさ・まがり（1つの形のまま 動きを つける）
  const OVS = 'attribute vec3 aPos,aNor;attribute vec4 aCol,aMat;uniform mat4 uVP,uModel;uniform vec4 uDf;uniform float uT;varying vec3 vO,vN,vW;varying vec4 vC,vM;\n#if Q>1\nuniform mat4 uSM;varying vec3 vS;\n#endif\n'
    + 'void main(){vec3 p=aPos;float ax=abs(p.x);p.y+=max(ax-0.28,0.0)*uDf.x;p.x+=sin(p.z*3.2+uDf.y)*uDf.z*(0.7-p.z);p.z+=uDf.w*p.y*p.y;float sw=1.0-aCol.a;p+=vec3(sin(uT*1.7+p.y*0.9+p.x),0.0,cos(uT*1.3+p.z))*sw*0.22;'
    + 'vec4 w=uModel*vec4(p,1.0);vO=aPos;vW=w.xyz;vN=mat3(uModel)*aNor;vC=vec4(aCol.rgb*aCol.rgb*2.56,1.0);vM=aMat;\n#if Q>1\nvS=(uSM*w).xyz*0.5+0.5;\n#endif\ngl_Position=uVP*w;}';
  const OFS = 'varying vec3 vO,vN,vW;varying vec4 vC,vM;uniform vec3 uCam,uTint;uniform float uEmis,uAlpha,uOs;\n' + LIGHT
    + 'void main(){vec3 N=normalize(vN);vec3 vv=uCam-vW;float d=length(vv);vec3 V=vv/d;vec3 c0=vC.rgb*uTint;vec3 b0=min(c0,vec3(1.0));vec3 ex=c0-b0;vec3 alb=b0*b0;float gl=vM.x,mt=vM.y,sf=vM.z;float kd=vM.w*8.0;'
    // 近くで見たときだけ 出てくる 織り目・木目・つぶ（位置から 計算するので 継ぎ目が ない）
    + '\n#if Q>0\nfloat nr=clamp(1.35-d*0.1/max(uOs,0.2),0.0,1.0);if(nr>0.0&&kd>0.5){vec3 g=vec3(0.0);float s=0.0;if(kd<1.5){vec3 q=vO*62.0;vec3 a=sin(q),b=cos(q);s=a.x*a.y+a.y*a.z+a.z*a.x;g=vec3(b.x*(a.y+a.z),b.y*(a.x+a.z),b.z*(a.x+a.y))*0.10;}'
    + 'else if(kd<2.5){float r=length(vO.xz+vec2(0.31,0.17))*30.0+sin(vO.y*5.0+vO.x*9.0)*1.6;s=sin(r)*0.8+sin(vO.y*70.0+r*3.0)*0.25;g=vec3(0.0,cos(vO.y*70.0+r*3.0)*0.05,0.0);}'
    + 'else if(kd<3.5){vec3 q=vO*23.0+sin(vO.zxy*17.0)*1.4;vec3 a=sin(q),b=cos(q);s=a.x*a.y*a.z*2.0+sin(vO.x*41.0+vO.z*37.0)*sin(vO.y*43.0)*0.5;g=vec3(b.x*a.y*a.z,a.x*b.y*a.z,a.x*a.y*b.z)*0.13;}'
    + 'else if(kd<4.5){s=sin(vO.x*24.0+sin(vO.y*19.0)*1.5)*sin(vO.z*21.0+vO.y*13.0)*1.3;g=vec3(cos(vO.x*24.0),0.0,cos(vO.z*21.0))*0.10;}'
    + 'else{s=sin(vO.y*110.0+sin(vO.x*7.0))*0.35;g=vec3(0.0,cos(vO.y*110.0)*0.045,0.0);}'
    + 'alb*=1.0+s*0.085*nr;gl=clamp(gl*(1.0+s*0.12*nr),0.0,1.0);N=normalize(N-g*nr);}\n#endif\n'
    + 'if(!gl_FrontFacing&&(kd<3.5||kd>4.5))N=-N;vec3 em=ex*ex*1.6+alb*uEmis*1.5+ex*0.6;float nl=dot(N,uSun);vec4 c=light(alb,N,V,reflect(-V,N),vW,d,gl,mt,sf,shadow(nl),em);'
    + 'if(uAlpha<0.99){float f=1.0-max(dot(N,V),0.0);float a=mix(uAlpha,1.0,f*f*0.8);gl_FragColor=vec4(c.rgb*a,a*max(c.a,0.12));}else gl_FragColor=c;}';

  // 影の地図：太陽から見た 奥行きを 3つの色に わけて書く
  const SVS2 = 'attribute vec3 aPos;uniform mat4 uSM,uModel;uniform vec4 uDf;varying float vZ;void main(){vec3 p=aPos;p.y+=max(abs(p.x)-0.28,0.0)*uDf.x;p.x+=sin(p.z*3.2+uDf.y)*uDf.z*(0.7-p.z);p.z+=uDf.w*p.y*p.y;vec4 w=uSM*(uModel*vec4(p,1.0));vZ=w.z*0.5+0.5;gl_Position=w;}';
  const SFS2 = HP + 'varying float vZ;void main(){vec3 e=fract(clamp(vZ,0.0,0.9999)*vec3(1.0,255.0,65025.0));e-=e.yzz*vec3(0.00392157,0.00392157,0.0);gl_FragColor=vec4(e,1.0);}';

  // ---------- 大気の輪：星の「うしろがわ」の 皮だけを描く。だから 手前の人や 塔には けっして かぶらない ----------
  const AVS = 'attribute vec3 aPos;uniform mat4 uVP,uModel;varying vec3 vW;void main(){vec4 w=uModel*vec4(aPos,1.0);vW=w.xyz;gl_Position=uVP*w;}';
  const AFS = HP + 'varying vec3 vW;uniform vec3 uCam,uCol,uSun,uCt;uniform float uA,uR,uRo;void main(){vec3 d=normalize(vW-uCam);vec3 c=uCt-uCam;float b=dot(c,d);vec3 m=d*b-c;float h=length(m);float k=clamp((uRo-h)/(uRo-uR),0.0,1.0);float lit=0.12+0.88*smoothstep(-0.55,0.5,dot(m/max(h,0.001),uSun));float tw=exp(-pow((dot(m/max(h,0.001),uSun)+0.12)*3.0,2.0));vec3 ac=mix(uCol,vec3(1.0,0.55,0.32),tw*0.45);float a=k*k*lit*uA;gl_FragColor=vec4(ac*a,a*0.25);}';
  const NOI = 'float h31(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
  const CFS = HP + 'varying vec3 vN,vW;uniform vec3 uCam,uSun;uniform float uT,uFd;' + NOI
    + 'void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);vec3 q=N*3.2+vec3(uT*0.01,0.0,0.0);float c=vn(q)*0.55+vn(q*2.1+4.0)*0.3+vn(q*4.7+1.0)*0.15;float a=smoothstep(0.5,0.74,c);float lit=smoothstep(-0.25,0.45,dot(N,uSun));float e=0.45+0.55*max(dot(N,V),0.0);gl_FragColor=vec4(vec3(1.0,0.98,0.97)*(0.25+0.75*lit)*a*0.7*e*uFd,a*0.7*e*uFd);}';
  const CVS = 'attribute vec3 aPos,aNor;uniform mat4 uVP,uModel;varying vec3 vN,vW;void main(){vec4 w=uModel*vec4(aPos,1.0);vW=w.xyz;vN=mat3(uModel)*aNor;gl_Position=uVP*w;}';

  // ---------- 空 ----------
  const QVS = 'attribute vec2 aP;varying vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,1.0,1.0);}';
  // 空を 箱の 6面に 焼く（銀河を ひらいたとき 1回だけ）。星雲・天の川・ちりの帯・遠い星の砂・太陽のにじみ
  const SKYB = HP + 'varying vec2 vP;uniform vec3 uF,uR,uU,uSun,uN1,uN2,uBand,uSunC;uniform float uStar,uDay;' + NOI
    + 'float fb(vec3 p){float a=0.5,s=0.0;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=0.5;}return s;}'
    + 'void main(){vec3 d=normalize(uF+uR*vP.x+uU*vP.y);vec3 wv=vec3(fb(d*1.7+3.1),fb(d*1.7+7.7),fb(d*1.7+1.3))-0.5;vec3 e=d+wv*0.75;float bx=dot(d,uBand)+wv.x*0.28;float band=exp(-bx*bx*13.0);float n=fb(e*2.3);float m=fb(e*4.9+7.0);float r=1.0-abs(2.0*fb(e*3.3+13.0)-1.0);r=r*r*r;'
    + 'vec3 n1=uN1*uN1,n2=uN2*uN2;vec3 mid=mix(uN1,uN2,0.5);mid*=mid;vec3 c=vec3(0.0016,0.002,0.006)+n1*(0.035+0.03*d.y);'
    + 'float cl=smoothstep(0.34,0.78,n);c+=n1*cl*0.34;c+=mid*cl*r*0.36;float sp=smoothstep(0.36,0.8,m);c+=n2*band*(0.10+0.62*sp*sp+0.25*r*m);'
    + 'vec3 k=normalize(uBand.zxy+vec3(0.2));float kd=max(dot(d,k),0.0);c+=n2*(pow(kd,26.0)*0.34+pow(kd,240.0)*0.7)*(0.5+n);'
    + 'float dust=smoothstep(0.45,0.72,fb(e*6.1+21.0))*band;c*=1.0-dust*0.72;'
    // 昼の銀河：地平に 明るい もや、もくもくの 光る雲
    + 'float pf=smoothstep(0.44,0.66,fb(e*3.1+vec3(4.0,1.0,8.0)));c+=uDay*(n1*(0.30-0.12*d.y)+mix(n1,vec3(0.9,0.92,1.0),0.45)*pf*(0.34+0.4*r)*smoothstep(-0.75,0.1,d.y+wv.y));'
    + 'vec3 g=floor(d*170.0);float s=h31(g);vec3 f=fract(d*170.0)-0.5;c+=step(0.984-0.012*band*uStar,s)*smoothstep(0.5,0.1,length(f))*(0.10+0.30*h31(g+5.0))*uStar*mix(vec3(0.75,0.85,1.0),vec3(1.0,0.86,0.72),h31(g+9.0))*(1.0-dust);'
    + 'float sd=max(dot(d,uSun),0.0);c+=uSunC*uSunC*(pow(sd,5.0)*0.07+pow(sd,22.0)*0.16+pow(sd,90.0)*0.4);gl_FragColor=vec4(sqrt(clamp(c,0.0,1.0)),1.0);}';
  // 画面の空：焼いた箱を 引くだけ（＋オーロラ・重力レンズ・太陽）
  const SKYF = HP + 'varying vec2 vP;uniform samplerCube uEnv;uniform vec3 uF,uR,uU,uSun,uSunC,uAur;uniform float uTan,uAsp,uT,uOy,uExp;uniform vec4 uLens;' + NOI
    + 'void main(){vec3 d=normalize(uF+uR*vP.x*uTan*uAsp+uU*(vP.y-uOy)*uTan);float lm=0.0,lr2=0.0;'
    + '\n#ifdef LENS\nvec3 lc=uLens.xyz;float lr=uLens.w;float cb=clamp(dot(d,lc),-1.0,1.0);float ang=acos(cb);vec3 pp=d-lc*cb;float k=lr*lr/(dot(pp,pp)+0.004);d=normalize(d+pp*k*0.9);lm=1.0-smoothstep(lr*0.30,lr*0.36,ang);float an=atan(dot(pp,cross(lc,vec3(0.0,1.0,0.0))),pp.y);lr2=exp(-pow((ang-lr*0.43)/(lr*0.07),2.0))*(0.75+0.35*sin(an*3.0-uT*0.7))+0.35*exp(-pow((ang-lr*0.62)/(lr*0.16),2.0));\n#endif\n'
    + 'vec3 e=textureCube(uEnv,d).rgb;vec3 c=e*e;'
    + '\n#ifdef AUR\nfloat hh=smoothstep(0.0,0.26,d.y)*(1.0-smoothstep(0.45,0.95,d.y));if(hh>0.01){float az=atan(d.z,d.x);float w=vn(vec3(d.x*2.0,d.z*2.0,uT*0.05))*6.0;float cu=0.5+0.5*sin(az*5.0+w+uT*0.10);cu*=cu;float ry=0.55+0.45*sin(az*70.0+w*5.0);c+=uAur*uAur*cu*hh*(0.16+0.3*ry*(1.0-d.y))*(1.0+0.4*sin(uT*0.4+az*2.0));c+=vec3(uAur.b,uAur.r,uAur.g)*cu*hh*d.y*0.10;}\n#endif\n'
    + '\n#ifdef LENS\nc=mix(c,vec3(0.0),lm);c+=vec3(1.0,0.55,0.2)*lr2*0.9;\n#endif\n'
    + 'float sd=max(dot(d,uSun),0.0);float cr=pow(sd,2600.0)*5.0+pow(sd,420.0)*0.7;c+=uSunC*uSunC*cr;c=1.0-exp(-c*uExp*1.35);c=sqrt(c);float dt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(dt-0.5)/160.0,clamp(cr*0.35,0.0,1.0));}';
  // 近い星（点）：またたき と 十字の光
  const STVS = 'attribute vec4 aS;attribute vec4 aK;uniform mat4 uVP;uniform vec3 uCam;uniform float uT,uPx,uA;varying vec4 vK;varying float vB;void main(){vec4 p=uVP*vec4(uCam+aS.xyz*400.0,1.0);gl_Position=vec4(p.xy,p.w*0.9998,p.w);float tw=0.72+0.28*sin(uT*(1.2+aK.a*2.6)+aS.w*40.0+aK.a*30.0);vK=vec4(aK.rgb,uA*tw);vB=step(3.4,aS.w);gl_PointSize=max(1.0,aS.w*uPx*(0.85+0.15*tw));}';
  const STFS = 'precision mediump float;varying vec4 vK;varying float vB;void main(){vec2 q=gl_PointCoord*2.0-1.0;float d=length(q);float a=exp(-d*d*(vB>0.5?22.0:5.0));if(vB>0.5)a+=(exp(-abs(q.x)*30.0)+exp(-abs(q.y)*30.0))*0.55*max(0.0,1.0-d);a*=vK.a;gl_FragColor=vec4(vK.rgb*a,a*0.35*vB);}';

  // 空に うかぶ 大きな天体（小さな四角の中だけで 計算する）
  const DVS = 'attribute vec2 aP;varying vec2 vP,vQ;uniform vec2 uCt,uSz;uniform float uOy;void main(){vQ=aP;vec2 q=uCt+aP*uSz;vP=q;gl_Position=vec4(q.x,q.y+uOy,1.0,1.0);}';
  const DFS = HP + 'varying vec2 vP,vQ;uniform vec3 uF,uR,uU,uSun,uSunC,uBC;uniform vec4 uB;uniform float uTan,uAsp,uQ,uBR,uT;' + NOI
    + 'void main(){vec3 d=normalize(uF+uR*vP.x*uTan*uAsp+uU*vP.y*uTan);vec3 c=uB.xyz;float s=uB.w;float b=dot(d,c);if(b<0.0){gl_FragColor=vec4(0.0);return;}float q2=1.0-b*b;vec3 K=uBC*uBC;'
    + 'vec3 rn=normalize(vec3(0.22,1.0,0.3));float dr=dot(d,rn);float tr=1e9;float ra=0.0;vec3 rc=vec3(0.0);'
    + 'if(uBR>0.5&&abs(dr)>0.001){float t=dot(c,rn)/dr;if(t>0.0){vec3 p=d*t-c;float rr=length(p)/s;if(rr>1.3&&rr<2.35){float bd=0.5+0.3*sin(rr*46.0)+0.35*vn(vec3(rr*30.0,1.0,2.0));float gap=smoothstep(1.75,1.8,rr)*(1.0-smoothstep(1.86,1.92,rr));ra=(0.22+0.4*bd)*(1.0-gap*0.9)*smoothstep(1.3,1.38,rr)*(1.0-smoothstep(2.25,2.35,rr))*smoothstep(0.35,0.72,t);tr=t;'
    + 'float sb=dot(p,uSun);float sl=length(p-uSun*sb)/s;float shd=sb<0.0?smoothstep(0.92,1.04,sl):1.0;rc=mix(K,vec3(0.7,0.66,0.6),0.35)*(0.35+0.75*bd)*uSunC*(0.12+0.88*shd);}}}'
    + 'float disc=s*s-q2;float ts=1e9;vec4 sp=vec4(0.0);'
    + 'if(disc>0.0){ts=b-sqrt(disc);vec3 n=(d*ts-c)/s;float nd=dot(n,uSun);float lit=smoothstep(-0.10,0.55,nd);float bands=0.5;if(uQ>0.5){vec3 q=vec3(n.x*1.6,n.y*6.5,n.z*1.6)+uBC*5.0;float wv=vn(q+3.0)*1.4;bands=vn(q+vec3(wv,wv*0.4,0.0))*0.6+0.4*vn(q*3.1+wv);}'
    + 'vec3 sc=mix(K*0.35,mix(K,vec3(1.0),0.25),bands);vec3 body=sc*(0.035+1.15*lit*uSunC);'
    + 'float rim=pow(1.0-clamp(dot(n,-d),0.0,1.0),3.0);body+=mix(vec3(0.25,0.4,0.85),K,0.45)*rim*(0.06+0.9*lit);float edge=smoothstep(0.0,0.03*s*s,disc);sp=vec4(body,edge);}'
    + 'vec3 col=vec3(0.0);float al=0.0;bool fr=tr<ts;if(!fr){col=rc*ra;al=ra;}col=sp.rgb*sp.a+col*(1.0-sp.a);al=sp.a+al*(1.0-sp.a);if(fr){col=rc*ra+col*(1.0-ra);al=ra+al*(1.0-ra);}'
    + 'float atm=exp(-max(q2-s*s,0.0)/(s*s*0.3))*0.10*step(0.0,-disc);col+=K*atm;vec3 o=al>0.001?sqrt(1.0-exp(-col/max(al,0.05)*1.2))*al:sqrt(max(col,0.0))*0.5;vec2 eq=abs(vQ);float ef=1.0-smoothstep(0.72,1.0,max(eq.x,eq.y));gl_FragColor=vec4(o,al)*(sp.a>0.5?1.0:ef);}';

  // ---------- 足もとの影（やわらかい丸）・光る粒 ----------
  const DCVS = 'attribute vec3 aPos;attribute float aA;uniform mat4 uVP;varying float vA;void main(){vA=aA;gl_Position=uVP*vec4(aPos,1.0);gl_Position.z-=0.0006*gl_Position.w;}';
  const DCFS = 'precision mediump float;varying float vA;void main(){float a=vA*vA*(3.0-2.0*vA);gl_FragColor=vec4(0.0,0.0,0.0,a);}';
  const PVS = 'attribute vec3 aPos;attribute float aSize;attribute vec4 aCol;uniform mat4 uVP;uniform float uScale;varying vec4 vCol;void main(){vCol=aCol;vec4 p=uVP*vec4(aPos,1.0);gl_Position=p;gl_PointSize=clamp(aSize*uScale/max(p.w,0.5),1.0,uMax);}'.replace('uMax', '128.0');
  const PFS = 'precision mediump float;varying vec4 vCol;void main(){vec2 q=gl_PointCoord-0.5;float d=length(q)*2.0;float a=clamp(1.0-d,0.0,1.0);float g=a*a*(0.55+0.45*a);gl_FragColor=vec4(vCol.rgb*g*vCol.a*0.8,g*vCol.a*0.55);}';

  // ---------- しあげ ----------
  const BRFS = 'precision mediump float;varying vec2 vP;uniform sampler2D uS;void main(){vec4 c=texture2D(uS,vP*0.5+0.5);gl_FragColor=vec4(c.rgb*c.rgb*c.a,1.0);}';
  const BLFS = 'precision mediump float;varying vec2 vP;uniform sampler2D uS;uniform vec2 uD;void main(){vec2 u=vP*0.5+0.5;vec3 c=texture2D(uS,u).rgb*0.2270270+(texture2D(uS,u+uD*1.3846).rgb+texture2D(uS,u-uD*1.3846).rgb)*0.3162162+(texture2D(uS,u+uD*3.2308).rgb+texture2D(uS,u-uD*3.2308).rgb)*0.0702703;gl_FragColor=vec4(c,1.0);}';
  const COFS = HP + 'varying vec2 vP;uniform sampler2D uS,uBl,uBl2;uniform float uBk,uBs,uVg;uniform vec2 uPx;uniform vec3 uGr;void main(){vec2 u=vP*0.5+0.5;vec3 c;'
    + 'if(uBs>0.002){vec2 q=u-vec2(0.5,0.47);vec2 dv=q*uBs*0.034*smoothstep(0.10,0.42,length(q));float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c=vec3(0.0);for(int i=0;i<8;i++)c+=texture2D(uS,u-dv*(float(i)+j)).rgb;c*=0.125;}else{c=texture2D(uS,u).rgb;'
    // MSAA が ない古い機械だけ：輪かくの ギザギザを ならす
    + '\n#ifdef FXAA\nvec3 lw=vec3(0.3,0.59,0.11);float m=dot(c,lw);float a=dot(texture2D(uS,u+vec2(-1.0,-1.0)*uPx).rgb,lw),b=dot(texture2D(uS,u+vec2(1.0,-1.0)*uPx).rgb,lw),e=dot(texture2D(uS,u+vec2(-1.0,1.0)*uPx).rgb,lw),f=dot(texture2D(uS,u+uPx).rgb,lw);float mn=min(m,min(min(a,b),min(e,f))),mx=max(m,max(max(a,b),max(e,f)));if(mx-mn>max(0.04,mx*0.1)){vec2 dr=vec2(-((a+b)-(e+f)),(a+e)-(b+f));float rd=max((a+b+e+f)*0.03,0.0078);dr=clamp(dr/(min(abs(dr.x),abs(dr.y))+rd),-8.0,8.0)*uPx;vec3 A=0.5*(texture2D(uS,u-dr*0.1667).rgb+texture2D(uS,u+dr*0.1667).rgb);vec3 Bq=A*0.5+0.25*(texture2D(uS,u-dr*0.5).rgb+texture2D(uS,u+dr*0.5).rgb);float lb=dot(Bq,lw);c=(lb<mn||lb>mx)?A:Bq;}\n#endif\n'
    + '}\n#ifdef BLOOM\nvec3 bl=texture2D(uBl,u).rgb*0.65+texture2D(uBl2,u).rgb*0.75;c=sqrt(c*c+bl*uBk*(1.0-0.55*c));\n#endif\n'
    + 'float l=dot(c,vec3(0.3,0.59,0.11));c=mix(vec3(l),c,1.07);c=mix(c,c*c*(3.0-2.0*c),0.22);c*=mix(vec3(1.0),uGr,0.5);float v=dot(vP,vP)*0.5;c*=1.0-uVg*v*v;gl_FragColor=vec4(c,1.0);}';

  // ---------- 地面の もようを 焼く（くりかえしても つながる 1まい）。r こさの段・g/b でこぼこの向き・a とくべつな ところ ----------
  const SURF = { grass: 1, moss: 2, ice: 3, stone: 4, lava: 5, metal: 6, dusk: 7, star: 8, crystal: 9, water: 10, ruin: 11, gear: 12, chess: 13, felt: 14, tile: 15, sand: 16, candy: 17, bark: 18, stage: 19, spot: 20, onsen: 21, snow: 22, wall: 23, quilt: 24, jelly: 25, velvet: 26, paper: 27, cardr: 28, cardb: 29, moonr: 30, roof: 31, canal: 32, brick: 33, tent: 34, board: 35, chalk: 36 };
  const BAKEH = HP + 'varying vec2 vP;uniform float uS,uN;'
    + 'float h2(vec2 p){p=fract(p*vec2(0.1031,0.1030)+0.07);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.71);}'
    + 'float vn(vec2 x,float P){vec2 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);vec2 a=mod(i,P),b=mod(i+1.0,P);return mix(mix(h2(a),h2(vec2(b.x,a.y)),f.x),mix(h2(vec2(a.x,b.y)),h2(b),f.x),f.y);}'
    + 'float fb(vec2 u,float P){float a=0.5,s=0.0;for(int i=0;i<5;i++){s+=a*vn(u*P+float(i)*3.0,P);P*=2.0;a*=0.5;}return s/0.97;}'
    // いちばん近い点・2番目・番号（ひび割れ・石ころ・結晶）
    + 'vec4 wo(vec2 u,float P){vec2 x=u*P,i=floor(x),f=fract(x);float a=9.0,b=9.0;vec2 id=vec2(0.0);vec2 r0=vec2(0.0);for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec2 g=vec2(float(z),float(y)),c=mod(i+g,P);vec2 o=vec2(h2(c+0.3),h2(c+17.7));vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=c;r0=r;}else if(d<b)b=d;}return vec4(sqrt(a),sqrt(b),h2(id+5.1),r0.x);}'
    + 'float bx(vec2 f,float r,float s){vec2 e=min(f,1.0-f);float m=min(e.x,e.y);return smoothstep(r,r+s,m);}'
  const BAKEF = 'void main(){vec3 a=su(vP*0.5+0.5);float h=clamp(a.x*0.5+0.2,0.0,0.999);float k=floor(h*255.0)/255.0;gl_FragColor=vec4(k,(h-k)*255.0,clamp(a.y,0.0,1.0),clamp(a.z,0.0,1.0));}';
    // 返り値：高さ・こさ・とくべつ
  const BAKE = BAKEH + 'vec3 su(vec2 u){float n=fb(u,4.0);\n'
    + 'if(uS<1.5){vec2 w=vec2(fb(u+0.3,8.0),fb(u+0.7,8.0))-0.5;float a=vn(vec2(128.0*u.x+16.0*u.y,-16.0*u.x+32.0*u.y)+w*5.0,16.0),b=vn(vec2(32.0*u.x-16.0*u.y,112.0*u.y+16.0*u.x)+w*5.0+3.0,16.0),c=vn(vec2(96.0*u.x-96.0*u.y,16.0*u.x+32.0*u.y)+w*5.0+5.0,16.0);float h=max(a,max(b*0.95,c*0.9));h=smoothstep(0.3,1.0,h);vec4 k=wo(u+w*0.05,5.0);float cl=1.0-k.x;h=h*0.55+cl*0.30+(n-0.5)*0.3;return vec3(h,0.24+h*0.42+(n-0.5)*0.75,0.0);}\n'
    + 'if(uS<2.5){vec4 k=wo(u,9.0),j=wo(u+0.37,18.0);float h=(1.0-k.x*k.x)*0.6+(1.0-j.x*j.x)*0.3+fb(u,32.0)*0.25;return vec3(h,h*0.75+(n-0.5)*0.5-0.05,step(0.93,j.z)*smoothstep(0.2,0.1,j.x));}\n'
    + 'if(uS<3.5){vec2 w=u+(vec2(n,fb(u+0.5,4.0))-0.5)*0.12;vec4 k=wo(w,3.0),j=wo(w+0.41,7.0);float cr=smoothstep(0.045,0.0,k.y-k.x),c2=smoothstep(0.03,0.0,j.y-j.x)*0.5*step(0.4,j.z);float sn=smoothstep(0.52,0.72,fb(u+0.2,5.0));return vec3(sn*0.55-cr*0.35-c2*0.1+n*0.2+fb(u,24.0)*sn*0.25,0.38+(k.z-0.5)*0.35+sn*0.45+(n-0.5)*0.3,cr*0.8+c2*0.5);}\n'
    + 'if(uS<4.5){vec2 w=u+(vec2(n,fb(u+0.5,4.0))-0.5)*0.10;vec4 k=wo(w,4.0),j=wo(u+0.2,11.0);float r=1.0-abs(2.0*fb(u+0.6,6.0)-1.0);float cr=smoothstep(0.07,0.0,k.y-k.x)*smoothstep(0.3,0.6,n);float pt=smoothstep(0.24,0.1,j.x)*step(0.72,j.z);float h=n*0.7+r*0.35+fb(u,20.0)*0.35-cr*0.35-pt*0.28;return vec3(h,h*0.72-0.02+(k.z-0.5)*0.16,cr*0.7+pt*0.25);}\n'
    + 'if(uS<5.5){vec2 w=u+(vec2(n,fb(u+0.5,4.0))-0.5)*0.14;vec4 k=wo(w,4.0),j=wo(w+0.3,9.0);float e=k.y-k.x,e2=j.y-j.x;float ck=1.0-smoothstep(0.02,0.13,e);float c2=(1.0-smoothstep(0.01,0.08,e2))*smoothstep(0.55,0.2,e)*0.7;float h=smoothstep(0.0,0.35,e)*0.7+fb(u,16.0)*0.5;return vec3(h-ck*0.2,h*0.6,clamp(ck+c2*smoothstep(0.4,0.6,n),0.0,1.0));}\n'
    + 'if(uS<6.5){vec2 g=u*4.0;g.x+=0.5*mod(floor(g.y),2.0);vec2 i=mod(floor(g),4.0),f=fract(g);float big=step(0.6,h2(i+3.0));vec2 f2=big>0.5?f:fract(f*vec2(2.0,1.0));float p=bx(f2,0.018,0.02);vec2 c=min(f,1.0-f)-0.09;float bo=smoothstep(0.034,0.02,length(c));float sc=fb(vec2(u.x*1.0,u.y),4.0);float ln=vn(vec2(u.x*8.0,u.y*256.0),256.0);float lamp=step(0.86,h2(i+9.0))*smoothstep(0.06,0.04,max(abs(f.x-0.5)*0.35,abs(f.y-0.5)));return vec3(p*0.55+bo*0.3+ln*0.03+lamp*0.1,0.12+p*(0.34+(h2(i)-0.5)*0.24)+bo*0.35+(ln-0.5)*0.13+(sc-0.5)*0.22,lamp);}\n'
    + 'if(uS<7.5){vec4 k=wo(u+(n-0.5)*0.1,5.0),j=wo(u+0.4,14.0);float e=k.y-k.x;float h=smoothstep(0.0,0.25,e)*0.4+n*0.5+fb(u,20.0)*0.3;return vec3(h,h*0.7+(k.z-0.5)*0.25,step(0.9,j.z)*smoothstep(0.17,0.05,j.x));}\n'
    + 'if(uS<8.5){vec4 k=wo(u,7.0),j=wo(u+0.3,16.0);float h=(1.0-k.x)*0.6+(h2(vec2(k.z,1.0))-0.5)*k.w*1.2+fb(u,18.0)*0.25;return vec3(h,0.32+(k.z-0.5)*0.6+(1.0-k.x)*0.2,step(0.86,j.z)*smoothstep(0.22,0.06,j.x));}\n'
    + 'if(uS<9.5){vec4 k=wo(u,5.0),j=wo(u+0.21,5.0);float e=k.y-k.x;float a=k.z*6.283;vec2 f=vec2(k.w,k.x);float h=(sin(a)*f.x+cos(a)*f.y)*0.75+(sin(j.z*6.283)*j.w)*0.3;return vec3(h+0.5,0.25+k.z*0.55+(1.0-smoothstep(0.0,0.05,e))*0.4,(1.0-smoothstep(0.0,0.035,e))*0.7);}\n'
    + 'if(uS<10.5){vec2 w=vec2(fb(u+0.1,4.0),fb(u+0.6,4.0))-0.5;float a=fb(u+w*0.25,5.0),b=1.0-abs(2.0*fb(u*1.0+w*0.2+0.5,7.0)-1.0);vec4 k=wo(u+w*0.22,5.0);float fo=(1.0-smoothstep(0.0,0.10,k.y-k.x))*smoothstep(0.42,0.62,a);return vec3(a*0.8+b*b*0.45,0.12+a*0.55+b*b*0.16,fo*0.62);}\n'
    + 'if(uS<11.5){vec2 g=u*vec2(3.0,6.0);float ro=floor(g.y);g.x+=0.5*mod(ro,2.0);vec2 i=vec2(mod(floor(g.x),3.0),mod(ro,6.0)),f=fract(g);vec2 fw=f+(vec2(fb(u,16.0),fb(u+0.4,16.0))-0.5)*0.05;vec2 e=min(fw,1.0-fw)*vec2(1.0,0.5);float m=min(e.x,e.y);float bk=smoothstep(0.012,0.06,m);float pt=smoothstep(0.62,0.72,fb(u+0.3,14.0));float ch=step(0.8,h2(i+4.0));vec2 q=abs(fw-0.5);float cv=ch*smoothstep(0.02,0.0,abs(max(q.x*1.6,q.y*1.4)-0.36));float h=bk*(0.7+(h2(i)-0.5)*0.16)+fb(u,22.0)*0.28-pt*0.14-cv*0.12;return vec3(h,h*0.62+(h2(i+1.0)-0.5)*0.26+(n-0.5)*0.35,(1.0-bk)*0.85+cv*0.35);}\n'
    + 'if(uS<12.5){vec2 g=u*3.0;vec2 i=mod(floor(g),3.0),f=fract(g)-0.5;float r=length(f),a=atan(f.y,f.x);float co=0.36+0.045*smoothstep(-0.35,0.35,cos(a*10.0+h2(i)*6.0));float cg=smoothstep(co,co-0.02,r)*smoothstep(0.075,0.095,r);float gr=smoothstep(0.02,0.0,abs(r-0.24))+smoothstep(0.018,0.0,abs(r-0.13));float pl=bx(f+0.5,0.012,0.02);vec2 c=min(f+0.5,0.5-f)-0.07;float bo=smoothstep(0.036,0.022,length(c));float br=vn(vec2(r*90.0,1.0),256.0);return vec3(pl*0.2+cg*0.4-gr*0.12+bo*0.25,0.16+pl*0.1+cg*0.34-gr*0.2+bo*0.35+(br-0.5)*0.1+(n-0.5)*0.3,0.0);}\n'
    + 'if(uS<13.5){vec2 g=u*4.0,i=floor(g),f=fract(g);float ck=mod(i.x+i.y,2.0);float p=bx(f,0.012,0.022);float vv=1.0-abs(2.0*fb(u+vec2(n*0.2),6.0)-1.0);float v=pow(vv,9.0);return vec3(p*0.35+0.3,mix(0.5+(n-0.5)*0.25,0.03+n*0.06,ck)+(ck>0.5?v*0.22:-v*0.16),(1.0-p)*0.9);}\n'
    + 'if(uS<14.5){vec2 q=u*64.0;float wv=sin(q.x*6.283)*sin(q.y*6.283);vec2 g=vec2(u.x+u.y,u.x-u.y)*3.0;vec2 f=abs(fract(g)-0.5);float ln=smoothstep(0.022,0.008,min(f.x,f.y));vec2 i=mod(floor(g),2.0);float al=mod(i.x+i.y,2.0);return vec3(0.4+wv*0.10+fb(u,32.0)*0.2+ln*0.14,0.16+al*0.26+wv*0.06+(n-0.5)*0.25,ln*0.8);}\n'
    + 'if(uS<15.5){vec2 g=u*4.0;vec2 i=mod(floor(g),4.0),f=fract(g);float p=bx(f,0.035,0.05);vec2 c=f-0.5;float t=h2(i+2.0);float m=0.0;if(t>0.62){vec2 q=abs(c);float a=length(q-vec2(0.17));m=smoothstep(0.085,0.07,a);if(t>0.8)m=max(m,smoothstep(0.085,0.07,length(c)));}else if(t>0.38){m=smoothstep(0.035,0.02,abs(length(c)-0.2))+smoothstep(0.075,0.06,length(c));}return vec3(p*0.6-m*0.14,0.18+p*0.5+(t-0.5)*0.1+(n-0.5)*0.14,clamp((1.0-p)+m*0.9,0.0,1.0));}\n'
    + 'if(uS<16.5){vec2 w=vec2(fb(u+0.1,3.0),fb(u+0.6,3.0))-0.5;float r=0.5+0.5*sin((u.y*9.0+u.x*2.0)*6.283+w.x*9.0);r=pow(r,1.6);float gr=vn(u*256.0,256.0);return vec3(r*0.5+n*0.25+gr*0.10,0.26+r*0.32+(n-0.5)*0.4+(gr-0.5)*0.18,0.0);}\n'
    + 'if(uS>17.5){'
    + 'if(uS<18.5){vec2 q=vec2(u.x*1.0,u.y);float w=fb(u+0.2,4.0)-0.5;float r=1.0-abs(2.0*vn(vec2(u.x*20.0+w*5.0,u.y*5.0+w*2.0),20.0)-1.0);float r2=1.0-abs(2.0*vn(vec2(u.x*40.0+w*6.0+3.0,u.y*10.0),40.0)-1.0);vec4 k=wo(u+w*0.06,3.0);float kn=step(0.6,k.z)*smoothstep(0.2,0.12,k.x);float rg=kn*(0.5+0.5*sin(k.x*90.0));float h=(1.0-r*r)*0.6+(1.0-r2)*0.25+fb(u,24.0)*0.2;h=mix(h,0.35+rg*0.3,kn);return vec3(h,h*0.72+(n-0.5)*0.4,0.0);}\n'
    + 'if(uS<19.5){vec2 g=vec2(u.x*8.0,u.y*2.0);float c=mod(floor(g.x),8.0);g.y+=h2(vec2(c,3.0))*2.0;vec2 i=vec2(c,mod(floor(g.y),2.0)),f=fract(g);float p=smoothstep(0.02,0.07,min(f.x,1.0-f.x))*smoothstep(0.004,0.014,min(f.y,1.0-f.y));float w=vn(vec2(u.x*64.0+vn(vec2(u.x*8.0,u.y*4.0),4.0)*3.0,u.y*4.0),64.0);float gr=0.5+0.5*sin(w*18.0+h2(i)*6.0);float nl=smoothstep(0.05,0.03,length((f-vec2(0.5,0.04))*vec2(1.0,4.0)));return vec3(p*0.5+gr*0.05-nl*0.1,0.12+p*(0.3+(h2(i+1.0)-0.5)*0.34)+gr*0.14+(n-0.5)*0.2,0.0);}\n'
    + 'if(uS<20.5){vec2 g=u*3.0,f=fract(g)-0.5;float r=length(f);float ri=smoothstep(0.03,0.01,abs(r-0.36))+smoothstep(0.02,0.006,abs(r-0.2))*0.7;float st=smoothstep(0.03,0.0,min(abs(f.x),abs(f.y)))*step(r,0.2);return vec3(0.4+ri*0.2,0.5+n*0.2+(0.5-r)*0.3,clamp(ri+st,0.0,1.0)*0.9);}\n'
    + 'if(uS<21.5){vec2 w=vec2(fb(u+0.1,4.0),fb(u+0.6,4.0))-0.5;float a=fb(u+w*0.3,4.0),b=1.0-abs(2.0*fb(u+w*0.3+0.5,5.0)-1.0);vec4 k=wo(u+w*0.1,9.0);float bu=step(0.72,k.z)*smoothstep(0.16,0.12,k.x)*smoothstep(0.05,0.09,k.x);return vec3(a*0.6+b*b*0.4,0.22+a*0.5+b*b*0.2,bu*0.8+pow(b,6.0)*0.3);}\n'
    + 'if(uS<22.5){float a=fb(u+0.3,3.0),f=fb(u,40.0);vec4 j=wo(u,40.0);return vec3(a*0.7+f*0.18,0.35+(a-0.5)*1.0+(f-0.5)*0.12,step(0.95,j.z)*smoothstep(0.3,0.1,j.x)*0.7);}\n'
    + 'if(uS<23.5){vec2 g=vec2(u.x*6.0,u.y*6.0);float st=step(0.5,fract(g.x*0.5));vec2 i=mod(floor(g),6.0),f=fract(g)-0.5;float od=mod(i.x+i.y,2.0);float a=atan(f.y,f.x),r=length(f);float fl=od*smoothstep(0.03,0.0,r-(0.16+0.06*cos(a*5.0)));float ce=od*smoothstep(0.07,0.05,r);float ln=smoothstep(0.04,0.02,abs(fract(g.x*0.5+0.25)-0.5));return vec3(0.3+fl*0.08+fb(u,40.0)*0.1,0.3+st*0.26+ce*0.3+(n-0.5)*0.1,clamp(fl*0.85-ce+ln*0.4,0.0,1.0));}\n'
    + 'if(uS<24.5){vec2 g=u*4.0;vec2 i=mod(floor(g),4.0),f=fract(g);float t=h2(i+1.0);float e=min(min(f.x,1.0-f.x),min(f.y,1.0-f.y));float pu=smoothstep(0.0,0.3,e);float sl=abs(e-0.09);float da=step(0.5,fract((abs(f.x-0.5)>abs(f.y-0.5)?f.y:f.x)*9.0));float sw=smoothstep(0.02,0.01,sl)*da;float pa=t>0.66?step(0.5,fract(f.x*5.0)):t>0.33?smoothstep(0.17,0.13,length(fract(f*4.0)-0.5)):step(0.5,fract(f.x*4.0))*0.5+step(0.5,fract(f.y*4.0))*0.5;return vec3(pu*0.7-sw*0.1+fb(u,48.0)*0.12,0.1+t*0.62+pa*0.22,sw);}\n'
    + 'if(uS<25.5){vec4 k=wo(u,6.0);float bu=step(0.5,k.z)*smoothstep(0.24,0.2,k.x);float hi=smoothstep(0.1,0.02,length(vec2(k.w-0.06,k.x-0.1)));return vec3(n*0.5+bu*0.15,0.35+n*0.35+bu*0.16,bu*hi*0.8);}\n'
    + 'float q=u.x*8.0+0.12*sin(u.y*6.283);float fo=0.5+0.5*sin(q*6.283);fo=pow(fo,0.8);return vec3(fo*1.0+fb(u,40.0)*0.08,0.06+fo*0.62+(n-0.5)*0.12,0.0);}\n'
    + 'vec2 w=vec2(n-0.5,fb(u+0.4,4.0)-0.5);float s=0.5+0.5*sin((u.x*3.0+u.y*3.0)*6.283+w.x*5.0);s=smoothstep(0.40,0.60,s);vec4 k=wo(u+0.1,11.0);float sp=step(0.84,k.z)*smoothstep(0.26,0.18,k.x+abs(k.w)*0.5);return vec3(s*0.25+sp*0.35+n*0.12,mix(0.42,0.08,s)+(n-0.5)*0.1+(s>0.5?0.0:0.05),sp);}'
    + BAKEF;
  // 27 から 先の もよう（べつの シェーダーに わけて、ほかの 銀河では 作らない）
  const BAKEX = BAKEH + 'vec3 su(vec2 u){float n=fb(u,4.0);\n'
    + 'if(uS<27.5){float a=vn(vec2(u.x*96.0+n*6.0,u.y*8.0),96.0),b=vn(vec2(u.x*8.0+4.0,u.y*96.0+n*6.0),96.0);float fi=smoothstep(0.78,0.95,max(a,b));vec2 g=vec2(u.x+u.y,u.x-u.y)*2.0;vec2 f=abs(fract(g)-0.5);vec2 i=mod(floor(g),2.0);float cr=smoothstep(0.012,0.0,min(f.x,f.y));float pl=mod(i.x+i.y,2.0);return vec3(0.4+pl*0.22*(f.x+f.y)+fb(u,48.0)*0.14-cr*0.12,0.42+pl*0.16+(n-0.5)*0.22+(a-0.5)*0.08,clamp(cr*0.55+fi*0.5,0.0,1.0));}\n'
    + 'if(uS<29.5){vec2 g=u*3.0;vec2 f=fract(g)-0.5;float e=0.5-max(abs(f.x),abs(f.y));float bd=smoothstep(0.012,0.0,abs(e-0.05))+smoothstep(0.008,0.0,abs(e-0.075));float ins=step(0.085,e),m=0.0,r=length(f),a=atan(f.y,f.x);'
    + 'if(uS<28.5){vec2 q=abs(fract(vec2(f.x+f.y,f.x-f.y)*7.0)-0.5);m=smoothstep(0.07,0.02,min(q.x,q.y))*0.55*step(0.2,r);float pe=0.13+0.05*cos(a*5.0);m=max(m,smoothstep(0.012,0.0,r-pe)*step(0.055,r));m=max(m,smoothstep(0.03,0.02,r));}'
    + 'else{vec2 w=f*vec2(9.0,14.0);float ro=floor(w.y);w.x+=0.5*mod(ro,2.0);vec2 c=vec2(fract(w.x)-0.5,fract(w.y));float d=length(c*vec2(1.0,0.72));m=(smoothstep(0.07,0.02,abs(d-0.46))+smoothstep(0.07,0.02,abs(d-0.26)))*0.5*step(0.2,r);float mo=smoothstep(0.012,0.0,r-0.15)*smoothstep(0.0,0.012,length(f-vec2(0.055,0.03))-0.12);m=max(m,mo);}'
    + 'return vec3(smoothstep(0.0,0.03,e)*0.6+fb(u,40.0)*0.08,0.36+(n-0.5)*0.2+ins*0.08,clamp(bd+m*ins,0.0,1.0));}\n'
    + 'if(uS<30.5){vec4 k=wo(u,4.0),j=wo(u+0.3,11.0);float R=0.22+k.z*0.2,c1=smoothstep(R,R*0.55,k.x),ri=smoothstep(0.1,0.0,abs(k.x-R)),c2=step(0.5,j.z)*smoothstep(0.3,0.16,j.x),r2=step(0.5,j.z)*smoothstep(0.09,0.0,abs(j.x-0.3));float ek=smoothstep(0.02,0.16,k.y-k.x),ej=smoothstep(0.02,0.16,j.y-j.x);c1*=ek;ri*=ek;c2*=ej;r2*=ej;float h=0.6+ri*0.4-c1*0.5-c2*0.3+r2*0.2+fb(u,24.0)*0.3;return vec3(h,0.44+ri*0.25-c1*0.26-c2*0.15+r2*0.12+(n-0.5)*0.55,step(0.93,j.z)*smoothstep(0.1,0.02,j.x));}\n'
    + 'if(uS<31.5){vec2 g=u*vec2(5.0,6.0);float ro=floor(g.y);vec2 i=vec2(mod(floor(g.x),5.0),mod(ro,6.0)),f=fract(g);float wv=0.5+0.5*cos((f.x-0.5)*6.283);float st=1.0-f.y;float lip=smoothstep(0.13,0.03,f.y);float jo=smoothstep(0.03,0.0,min(f.x,1.0-f.x));return vec3(wv*0.45+st*0.35+lip*0.2-jo*0.2+fb(u,24.0)*0.12,0.16+wv*0.34+st*0.14+(h2(i)-0.5)*0.24+(n-0.5)*0.2,jo*0.5+smoothstep(0.02,0.0,f.y)*0.7);}\n'
    + 'if(uS<32.5){vec2 g=u*vec2(3.0,5.0);float ro=floor(g.y);g.x+=0.5*mod(ro,2.0);vec2 i=vec2(mod(floor(g.x),3.0),mod(ro,5.0)),f=fract(g);vec2 fw=f+(vec2(fb(u,14.0),fb(u+0.4,14.0))-0.5)*0.07;float m=min(min(fw.x,1.0-fw.x),min(fw.y,1.0-fw.y)*0.6);float bk=smoothstep(0.01,0.07,m);float ms=smoothstep(0.5,0.68,fb(u+0.2,7.0));vec4 j=wo(u+0.1,22.0);return vec3(bk*0.7+ms*0.2*(1.0-j.x)+fb(u,24.0)*0.25,bk*0.4+0.1+(h2(i)-0.5)*0.28+(n-0.5)*0.2,clamp(ms*0.8*(0.6+0.4*(1.0-j.x))+(1.0-bk)*0.35,0.0,1.0));}\n'
    + 'if(uS<33.5){vec2 g=u*vec2(4.0,8.0);float ro=floor(g.y);g.x+=0.5*mod(ro,2.0);vec2 i=vec2(mod(floor(g.x),4.0),mod(ro,8.0)),f=fract(g);vec2 fw=f+(vec2(fb(u,16.0),fb(u+0.4,16.0))-0.5)*0.04;float m=min(min(fw.x,1.0-fw.x),min(fw.y,1.0-fw.y)*0.5);float bk=smoothstep(0.012,0.045,m);float ps=smoothstep(0.55,0.6,fb(u+0.35,5.0));return vec3(mix(bk*0.6+(h2(i)-0.5)*0.12,0.85,ps)+fb(u,30.0)*0.2,mix(0.2+bk*0.18+(h2(i+1.0)-0.5)*0.4,0.92+(n-0.5)*0.3,ps),(1.0-bk)*(1.0-ps)*0.8);}\n'
    + 'if(uS<34.5){float s=u.x*6.0;float st=step(0.5,fract(s*0.5)),e=min(fract(s),1.0-fract(s));float sm=smoothstep(0.05,0.02,abs(e-0.07))*step(0.5,fract(u.y*28.0));float fo=0.5+0.5*sin(u.y*6.283*2.0+sin(u.x*6.283)*1.5);return vec3(smoothstep(0.0,0.06,e)*0.4+fo*0.35+fb(u,48.0)*0.1,(st>0.5?0.88:0.3)+(fo-0.5)*0.14+(n-0.5)*0.12,sm*0.6);}\n'
    + 'if(uS<35.5){vec2 w=vec2(fb(u+0.1,3.0),fb(u+0.6,3.0))-0.5;float sm=fb(u+w*0.5,3.0);float st=vn(vec2((u.x+u.y)*48.0+w.x*4.0,(u.x-u.y)*8.0),16.0);float du=smoothstep(0.45,0.8,sm)*(0.5+st*0.5);vec4 k=wo(u,3.0);float li=smoothstep(0.018,0.004,abs(k.x-0.27))*step(0.45,k.z)*step(0.35,vn(u*64.0,64.0));return vec3(0.4+fb(u,40.0)*0.1,0.22+du*0.42+(n-0.5)*0.12,li*0.55);}\n'
    + 'float g=fb(u,36.0);vec4 k=wo(u,13.0);return vec3(0.4+g*0.4-smoothstep(0.2,0.05,k.x)*step(0.6,k.z)*0.3,0.55+(g-0.5)*0.4+(n-0.5)*0.3,step(0.9,k.z)*0.3);}'
    + BAKEF;
  // 2回目：高さ（2つの色に わけて書いた）から かたむきを 出す
  const BAKE2 = HP + 'varying vec2 vP;uniform sampler2D uS;uniform float uN;float H(vec2 u){vec2 a=texture2D(uS,fract(u)).rg;return a.x+a.y/255.0;}void main(){vec2 u=vP*0.5+0.5;float e=1.0/uN;vec4 a=texture2D(uS,u);float dx=H(u+vec2(e,0.0))-H(u-vec2(e,0.0)),dy=H(u+vec2(0.0,e))-H(u-vec2(0.0,e));float k=uN/512.0*7.0;gl_FragColor=vec4(a.b,clamp(0.5+dx*k,0.0,1.0),clamp(0.5+dy*k,0.0,1.0),a.a);}';

  // 地面ごとの 素材：sc もようの細かさ（1/まい）・gl つや・gv こさで変わる つや・em とくべつな所が 光る強さ・bp でこぼこ・sf やわらかさ・mt 金属・fx 1水 2溶岩
  const MAT = {
    grass: { sc: 0.24, gl: 0.08, gv: 0.14, em: 0, bp: 0.85, sf: 0.85, mt: 0 }, moss: { sc: 0.22, gl: 0.08, gv: 0.12, em: 0, bp: 1.3, sf: 0.95, mt: 0 },
    ice: { sc: 0.13, gl: 0.86, gv: -0.55, em: 0.05, bp: 1.1, sf: 0.35, mt: 0 }, stone: { sc: 0.17, gl: 0.16, gv: 0.25, em: 0, bp: 2.7, sf: 0.05, mt: 0 },
    lava: { sc: 0.15, gl: 0.30, gv: 0.3, em: 2.6, bp: 2.6, sf: 0, mt: 0, fx: 2 }, metal: { sc: 0.16, gl: 0.58, gv: 0.35, em: 1.5, bp: 1.6, sf: 0, mt: 0.45 },
    dusk: { sc: 0.17, gl: 0.14, gv: 0.2, em: 1.5, bp: 2.4, sf: 0.2, mt: 0 }, star: { sc: 0.18, gl: 0.42, gv: 0.4, em: 0.9, bp: 2.0, sf: 0.3, mt: 0.15 },
    crystal: { sc: 0.13, gl: 0.88, gv: 0.1, em: 0.25, bp: 2.4, sf: 0.3, mt: 0.1 }, water: { sc: 0.12, gl: 0.92, gv: -0.3, em: 0.12, bp: 1.5, sf: 0.3, mt: 0, fx: 1 },
    ruin: { sc: 0.14, gl: 0.16, gv: 0.2, em: 0, bp: 2.6, sf: 0.08, mt: 0 }, gear: { sc: 0.17, gl: 0.58, gv: 0.4, em: 0, bp: 1.7, sf: 0, mt: 0.55 },
    chess: { sc: 1 / 6, gl: 0.72, gv: 0.05, em: 0, bp: 1.2, sf: 0.1, mt: 0 }, felt: { sc: 0.18, gl: 0.05, gv: 0.05, em: 0, bp: 1.2, sf: 0.95, mt: 0 }, tile: { sc: 1 / 4.8, gl: 0.66, gv: 0.25, em: 0, bp: 1.6, sf: 0.15, mt: 0 },
    sand: { sc: 0.16, gl: 0.12, gv: 0.1, em: 0, bp: 2.2, sf: 0.3, mt: 0 }, candy: { sc: 0.15, gl: 0.74, gv: 0.0, em: 0, bp: 1.6, sf: 0.55, mt: 0 },
    bark: { sc: 0.16, gl: 0.12, gv: 0.15, em: 0, bp: 2.8, sf: 0.15, mt: 0 }, stage: { sc: 0.15, gl: 0.5, gv: 0.2, em: 0, bp: 1.3, sf: 0.1, mt: 0 }, spot: { sc: 0.25, gl: 0.6, gv: 0, em: 1.6, bp: 0.8, sf: 0.3, mt: 0 },
    onsen: { sc: 0.12, gl: 0.8, gv: -0.25, em: 0.18, bp: 1.2, sf: 0.6, mt: 0, fx: 1 }, snow: { sc: 0.14, gl: 0.22, gv: 0.1, em: 0.5, bp: 1.7, sf: 0.95, mt: 0 }, wall: { sc: 0.16, gl: 0.12, gv: 0, em: 0, bp: 0.8, sf: 0.4, mt: 0 },
    quilt: { sc: 0.15, gl: 0.06, gv: 0, em: 0, bp: 2.2, sf: 1, mt: 0 }, jelly: { sc: 0.16, gl: 0.92, gv: 0, em: 0.4, bp: 1.0, sf: 0.95, mt: 0 }, velvet: { sc: 0.2, gl: 0.1, gv: 0.1, em: 0, bp: 2.6, sf: 1, mt: 0 },
    paper: { sc: 0.16, gl: 0.07, gv: 0, em: 0, bp: 1.7, sf: 0.6, mt: 0 }, cardr: { sc: 0.14, gl: 0.46, gv: 0, em: 0.22, bp: 1.0, sf: 0.3, mt: 0 }, cardb: { sc: 0.14, gl: 0.46, gv: 0, em: 0.22, bp: 1.0, sf: 0.3, mt: 0 },
    moonr: { sc: 0.13, gl: 0.12, gv: 0.1, em: 0.9, bp: 3.0, sf: 0.25, mt: 0 }, roof: { sc: 0.2, gl: 0.4, gv: 0.2, em: 0, bp: 2.6, sf: 0.05, mt: 0 }, canal: { sc: 0.15, gl: 0.42, gv: 0.2, em: 0, bp: 2.5, sf: 0.2, mt: 0 },
    brick: { sc: 0.15, gl: 0.12, gv: 0.1, em: 0, bp: 2.2, sf: 0.1, mt: 0 }, tent: { sc: 0.14, gl: 0.16, gv: 0, em: 0, bp: 1.5, sf: 0.95, mt: 0 }, board: { sc: 0.11, gl: 0.14, gv: -0.05, em: 0.15, bp: 0.6, sf: 0.2, mt: 0 }, chalk: { sc: 0.24, gl: 0.04, gv: 0, em: 0, bp: 2.0, sf: 0.7, mt: 0 },
  };
  const GalaxyShade = { HP, DEF, SURF, MAT, BVS, BFS, OVS, OFS, SVS2, SFS2, AVS, AFS, CVS, CFS, QVS, SKYB, SKYF, STVS, STFS, DVS, DFS, DCVS, DCFS, PVS, PFS, BRFS, BLFS, COFS, BAKE, BAKEX, BAKE2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = GalaxyShade; else root.GalaxyShade = GalaxyShade;
})(typeof window !== 'undefined' ? window : globalThis);
