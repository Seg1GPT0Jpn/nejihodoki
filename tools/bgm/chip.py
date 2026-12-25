# 「ピップの ぴょんぴょん こうしん」：電子音だけの 曲（矩形波 3つ・三角波の 低音・ノイズの 太鼓）。numpy だけで 数秒で できる
import numpy as np,wave,json,sys
SR=44100; BPM=160; b=60/BPM; bar=4*b; T0=.1; T=lambda x:T0+x*bar; rng=np.random.default_rng(3)
def N(s): i=2 if s[1:2] in('#','b') else 1; return {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[s[0]]+{'#':1,'b':-1}.get(s[1:2],0)+12*(int(s[i:])+1)
CH={'D':(2,6,9),'G':(7,11,2),'A':(9,1,4),'Bm':(11,2,6),'F#m':(6,9,1),'Em':(4,7,11),'F#':(6,10,1)}
def G(t): # 8分の ます目：'.' のばす、'-' 休み
    o=[]
    for q in t.split('|'):
        c=q.split(); assert len(c)==8,q
        for x in c:
            if x=='.': o[-1][1]+=.5
            else: o.append([None if x=='-' else N(x),.5])
    return o
SEC=dict(
 I=("D A",   "D6 . A5 D6 . E6 . F#6 | . . . - A5 - A5 -"),
 A=("G A F#m Bm Em A D D","B5 . B5 A5 . B5 D6 . | C#6 . . A5 . . E5 . | A5 . A5 F#5 . A5 C#6 . | B5 . . F#5 . . - . | G5 . G5 F#5 . G5 B5 . | A5 . C#6 E6 . . C#6 . | D6 . A5 F#5 . A5 D6 . | E6 . . . D6 . - ."),
 E=("G A F#m Bm Em A D D","B5 . B5 A5 . B5 D6 . | C#6 . . A5 . . E5 . | A5 . A5 F#5 . A5 C#6 . | B5 . . D6 . . - . | G5 . G5 F#5 . G5 B5 . | A5 . C#6 E6 . . G6 . | F#6 . E6 D6 . A5 D6 . | D6 - D6 D6 . - - ."),
 B=("Bm A G D Em F# G A","F#5 . . . B5 . . . | A5 . . E5 . . A5 . | G5 . . . B5 . . . | A5 . . F#5 . . D5 . | G5 . A5 . B5 . D6 . | C#6 . . A#5 . . F#5 . | B5 . D6 . G6 . F#6 . | E6 . . . C#6 . E6 ."),
 C=("Bm Bm G G Em Em A A","B4 . B5 . F#5 . B5 . | B4 . B5 . A5 F#5 . - | G4 . G5 . D5 . G5 . | G4 . G5 . A5 B5 . - | E5 . E6 . B5 . E6 . | E5 . E6 . D6 B5 . - | A5 C#6 - E6 - A5 C#6 - | E6 . . - - A5 B5 C#6"))
SEC={k:(h.split(),G(m)) for k,(h,m) in SEC.items()}
for k,(h,m) in SEC.items():
    assert abs(sum(d for _,d in m)-4*len(h))<1e-6,k; t=0
    for p,d in m:
        if p is not None and d>=1.5 and p%12 not in CH[h[int(t//4)]] and any((p-q)%12==1 for q in CH[h[int(t//4)]]): print('clash',k,t/4+1,p)
        t+=d
if 'clash' in sys.argv: sys.exit()
FORM=[('I',0,0),('A',0,0),('E',0,1),('B',0,1),('C',0,2),('A',0,3),('B',0,3),('E',2,3),('C',0,2),('E',0,3)]
TOT=sum(len(SEC[k][0]) for k,_,_ in FORM); n=int((T(TOT+4)+2)*SR); L={k:np.zeros(n) for k in('lead','echo','har','arp','bas','drm','spk')}
hz=lambda m:440*2**((m-69)/12)
def pulse(ph,f,duty): # 折り返しの 出ない 矩形波
    y=np.zeros_like(ph); K=min(48,int(16000/f))
    for k in range(1,K+1): y+=np.sin(np.pi*k*duty)*np.cos(2*np.pi*k*(ph-duty/2))*4/(np.pi*k)*(1 if k<K*.6 else .5)
    return y*.5
def put(k,t,y): i=int(round(t*SR)); L[k][i:i+len(y)]+=y[:max(0,n-i)]
def note(k,t,m,d,v,duty=.25,dec=1.6,vib=1,hop=0):
    q=int(d*SR); x=np.arange(q)/SR; f=hz(m)*(1+vib*.006*np.sin(2*np.pi*5.8*x)*np.clip((x-.16)/.15,0,1)); f=f*2**(-hop*np.exp(-x/.012)/12) if hop else f
    ph=np.cumsum(f)/SR; e=np.minimum(1,x/.002)*np.minimum(1,(d-x)/.006)*(.55+.45*np.exp(-x*dec*4)); put(k,t,pulse(ph,hz(m),duty)*e*v)
def tri(t,m,d,v):
    q=int(d*SR); x=np.arange(q)/SR; ph=(hz(m)*x)%1; y=2*np.abs(2*ph-1)-1; y=np.round(y*7.5)/7.5; put('bas',t,y*np.minimum(1,x/.002)*np.minimum(1,(d-x)/.008)*v)
def kick(t,v): x=np.arange(int(.13*SR))/SR; put('drm',t,np.sin(2*np.pi*np.cumsum(48+190*np.exp(-x*45))/SR)*np.exp(-x*22)*v)
def noi(t,d,v,hold,dec): # ファミコンの ノイズ：同じ 値を 少し 保つ
    q=int(d*SR); y=np.repeat(rng.choice([-1.,1.],q//hold+1),hold)[:q]; x=np.arange(q)/SR; put('drm',t,y*np.exp(-x*dec)*np.minimum(1,(d-x)/.004)*v)
def below(m,h): return next(x for x in range(m-3,m-13,-1) if x%12 in CH[h])
def section(s,k,up,lv):
    hs,mel=SEC[k]; t=0; hopk=k=='C'
    for m,d in mel:
        if m is not None:
            h=hs[int(t//4)]; dd=d*b*(.62 if hopk and d<=1 else .92 if d<=1 else .96); a=T(s)+t*b; du=.5 if k=='B' else .25
            note('lead',a,m+up,dd,.95,du,hop=5 if hopk and m>=N('F#5') else 0); note('echo',a+b*.75,m+up,dd,.24,du); lv>0 and note('har',a,below(m,h)+up,dd,.5 if k!='B' else .42,.125 if not hopk else .25)
            if lv==3 and d>=1 and k!='C': note('spk',a,m+12+up,.09,.22,.5,5,0)
        t+=d
    for i,h in enumerate(hs):
        r=N('E2')+(CH[h][0]-4)%12+up; x=T(s+i); last=i%4==3; c=sorted((q-9)%12+69 for q in CH[h])
        if hopk: pat=((0,r,.35),(1,r+12,.3),(2,r,.35),(3,r+12,.3))
        elif k=='B': pat=tuple((j*.5,r+(12 if j%2 else 0),.42) for j in range(8))
        elif k=='I': pat=((0,r,.45),(1.5,r,.45),(2.5,r,.4),(3,r+12,.4),) if i==0 else ((0,r,.45),(2,r,.4),(3,r,.4))
        else: pat=((0,r,.85),(1,r+12,.4),(1.5,r,.4),(2.5,r+7,.42),(3,r+12,.4),(3.5,r+(7 if not last else 10),.4))
        for q,m,d in pat: tri(x+q*b,m,d*b,.95)
        if lv>0 or k=='I': # きらきら 分散和音（1/30秒ごとに 和音の 音を 切りかえ）
            st=1/30; seq=[c[0],c[1],c[2],c[0]+12]; 
            for q in ((0,1.5,3) if k!='B' else (0,1,2,3)):
                for j in range(int((.7 if k!='B' else .95)*b/st)): note('arp',x+q*b+j*st,seq[j%4]+up,st*.98,.20*(1-j*st/b*.6),.125,0,0)
        fill=last and k!='I' and i==len(hs)-1
        for q in range(4):
            kick(x+q*b,.95) if (q in(0,2) or (lv>=2 and not hopk)) else None
            if q%2 and not(hopk and i%2==0 and q==1): noi(x+q*b,.12,.38,5,26)
            for e in(0,.5): noi(x+(q+e)*b,.03 if e==0 else .05,.13 if e else .09,1,70)
            if lv>=3: noi(x+(q+.25)*b,.02,.05,1,110); noi(x+(q+.75)*b,.02,.06,1,110)
        if not hopk: kick(x+2.5*b,.7)
        if fill: [noi(x+(2+j*.25)*b,.07,.2+.03*j,4-j//3,34) for j in range(8)]
    if lv>=1 and k!='C': noi(T(s),.5,.16,2,7)
s=0; marks=[]
for k,u,l in FORM: marks.append((k,round(T(s),3))); section(s,k,u,l); s+=len(SEC[k][0])
section(s,'A',0,0)
def lp(x,fc): # なめらかに 高音を 落とす
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X/(1+(f/fc)**4)**.5,len(x))
P=dict(lead=(.36,0),echo=(.42,.7),har=(.34,-.35),arp=(.75,.4),bas=(.19,0),drm=(.40,0),spk=(.5,-.5)); O=np.zeros((n,2))
for k,(g,p) in P.items(): y=lp(L[k],9500 if k!='drm' else 13000)*g; O+=np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*1.414
e=np.abs(O).max(1); O=np.tanh(O*1.05)/1.05; O*=.86/np.abs(O).max(); O=O[:int((T(TOT+4))*SR)]
loop=(T(2+2),T(TOT+2)); a,z=(int(round(q*SR)) for q in loop); print('len %.1f'%(len(O)/SR),'loop',loop,'rms %.1f'%(20*np.log10(O.std())),'peak %.2f'%np.abs(O).max(),'seam',np.abs(O[a:a+SR]-O[z:z+SR]).max(),marks)
for k in P: print(k,'%.1f'%(20*np.log10((lp(L[k],9500)*P[k][0]).std())),end=' ')
w=wave.open('chip.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((O*32767).astype('<i2').tobytes()); w.close(); json.dump(dict(loop=loop,marks=marks,bpm=BPM),open('chip.json','w'))
