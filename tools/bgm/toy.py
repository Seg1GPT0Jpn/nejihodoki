# 「おもちゃの ぴょんぴょん こうしん」：chip.py と 同じ 旋律を、木琴・鉄琴・はじく弦の おもちゃの 楽団 → 金管 → 全員で。電子音の 太鼓と きらきら
import sys
lib=1; exec(open('box.py').read().split("\nif 'clash' in sys.argv")[0]); src=open('box.py').read(); cs=open('chip.py').read()
H.update({'F#':('F#',[6,10,1,4]),'Em':('E',[4,7,11]),'F#m':('F#',[6,9,1])}); N_=N
X={'N':N,'SR':SR}; exec(cs[cs.index("def G(t)"):cs.index("\nfor k,(h,m) in SEC")],X); SEC={k:(h,[tuple(q) for q in m]) for k,(h,m) in X['SEC'].items()}
EM={k:m for k,(h,m) in SEC.items()}; EH={k:h for k,(h,m) in SEC.items()}
if 'clash' in sys.argv: sys.exit()
exec(src[src.index("exec(post)"):src.index("def tine(")]); exec(src[src.index("import time,wave,json"):src.index("if __name__==")])
BPM=132; b=60/BPM; bar=4*b; T=lambda x:T0+x*bar; SEAT.update(chp=(.2,.2,0),drm=(0,.08,0)); rq=np.random.default_rng(4)
def short(k,s,mel,v,g=0,up=0,mx=.8):
    t=0
    for m,d in mel:
        if m is not None: M.note(k,T(s)+t*b+hum(.003),m+up,min(d,mx)*b,v*(1 if t%2==0 else .9),gain=g,rel=.12)
        t+=d
def low3(mel,hs):
    o=[];t=0
    for m,d in mel: pc=H[hs[min(len(hs)-1,int(t//4+1e-6))]][1]; o.append((None if m is None else next(x for x in range(m-3,m-14,-1) if x%12 in pc),d)); t+=d
    return o
def syn(k,t0,y,v,p=0): M.synth(k,t0,(np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*1.4*v).astype(np.float32))
def pul(t0,m,d,v,p=0,duty=.25):
    f=440*2**((m-69)/12); x=np.arange(int(d*SR))/SR; y=sum(np.sin(np.pi*k*duty)*np.cos(2*np.pi*k*(f*x-duty/2))/k for k in range(1,int(min(30,9000/f))+1)); syn('chp',t0,y*np.minimum(1,x/.002)*np.minimum(1,(d-x)/.006)*np.exp(-x*3),v*.05,p)
def beat(s,n,lv,brk=0): # 電子の 太鼓
    for i in range(n):
        for q in range(4):
            if q in(0,2) or lv>2: x=np.arange(int(.16*SR))/SR; syn('drm',T(s+i)+q*b,np.sin(2*np.pi*np.cumsum(46+150*np.exp(-x*40))/SR)*np.exp(-x*17),.24)
            if q%2: x=np.arange(int(.14*SR))/SR; syn('drm',T(s+i)+q*b,rq.standard_normal(len(x))*np.exp(-x*30)*.5+np.sin(2*np.pi*190*x)*np.exp(-x*28)*.5,.12)
            for e in((0,.5) if lv<2 else (0,.25,.5,.75)): x=np.arange(int(.05*SR))/SR; syn('drm',T(s+i)+(q+e)*b,np.diff(rq.standard_normal(len(x)),prepend=0)*np.exp(-x*(90 if e!=.5 else 45)),.025*(1.5 if e==.5 else 1),.3)
        if lv>1: snare(s+i,'2...4.1.2.1.4.11' if i%4<3 else '2...4.1.2.2.4444',-25)
def oom(s,hs,v,lv=1): # チューバと 低い弦の ずん、はじく弦の ちゃ
    for i,h in enumerate(hs):
        r=root(h)+(12 if root(h)<31 else 0); f5=r+7 if r<38 else r-5; c=near(H[h][1],57,77)
        for q,m in((0,r),(2,f5)): [M.note(k,T(s+i)+q*b,m+u,b*.7,v,gain=g,rel=.12) for k,u,g in(('cbP',0,3),('vcP',12,1))]; lv>1 and M.note('tu',T(s+i)+q*b,m,b*.6,v*.8,gain=2,rel=.1)
        for q in(1,3): [M.note(k,T(s+i)+q*b,m,b*.4,v*.8,gain=1,rel=.1) for k,m in(('vlaP',c[0]),('vlaP',c[1]),('vlnP',c[2]),('mar',c[1]))]
def arp8(s,hs,v): # 電子の きらきら 分散和音
    for i,h in enumerate(hs):
        c=near(H[h][1],74,98)
        for j in range(16): pul(T(s+i)+j*b/4,c[(0,1,2,3,4,3,2,1)[j%8]%len(c)],b/4*.9,v*(1 if j%4==0 else .6),.5 if j%2 else -.5,.125)
def toy(s,m,v): short('mar',s,m,v,6); short('gl',s,m,v*.6,-6,12); t=0
def tI(s): # 記号の 1小節 → 休み → とびこむ
    m,h=SEC['I'][1],SEC['I'][0]; toy(s,m,.95); short('flS',s,m,.9,4); short('tpS',s,m,.8,1,0); short('hnS',s,m,.8,2,-12); [M.note('cbP',T(s)+q*b,N_('D3'),b*.5,.9,gain=2) for q in(0,1.5,2.5)]
    x=np.arange(int(.2*SR))/SR; syn('drm',T(s),np.sin(2*np.pi*np.cumsum(46+150*np.exp(-x*40))/SR)*np.exp(-x*14),.3); crash(s,0,-22); snare(s+1,'........2.3.4.44',-19); [pul(T(s+1)+q*b,m_,b*.4,.9,p) for q,m_,p in((2,93,-.4),(2.5,97,.4),(3,100,-.4),(3.5,105,.4))]
def tA(s,n=0,k='A',u=0):
    hs,m=SEC[k]; toy(s,m,.85); oom(s,hs,.75,1+(n>0)); beat(s,8,1+n)
    if n==0: line('fl',s,m,.6,leg=False,gain=3); short('mar',s,low3(m,hs),.55,1)
    if n==1: line('cl',s,m,.7,leg=False,gain=5); line('ob',s,low3(m,hs),.55,leg=False,gain=2); arp8(s,hs,.5); line('hn',s,P(' | '.join(q+':4' for q in 'D4 E4 C#4 D4 B3 C#4 D4 D4'.split())),.5,thick=2,gain=1)
    if n==2: brass(s,m,hs,.84,1,0); strings(s,m,.8,True,3); line('fl',s,m,.65,thick=2,gain=2); arp8(s,hs,.55); choir(s,hs,.5); crash(s,2,-16); crash(s+4,1,-18); [timp(s+x,q,root(hs[x])+12,-18,1) for x in range(8) for q in(0,2)]
def tB(s,n=0): # ひろがる 歌
    hs,m=SEC['B']; strings(s,m,.74+.06*n,True,3); line('fl',s,m,.6,thick=2,gain=3); line('hn',s,P("D4:4 | C#4:4 | B3:4 | A3:4 | G4:4 | E4:2 F#4:2 | G4:2 D4:2 | E4:4"),.65,thick=2,gain=3); oom(s,hs,.75,2); beat(s,8,2+n); arp8(s,hs,.5); short('gl',s,m,.5,-8,12); gliss(s+7,1,3,55,96,'A',.55); ccre(s+8,'1.5',-18)
    if n: line('tp',s,m,.75,thick=3,gain=3); choir(s,hs,.6); crash(s,2,-16)
def tC(s,n=0): # ぴょん：1オクターブ とぶ
    hs,m=SEC['C']; t=0
    for p,d in m:
        if p is not None: hi=p>=N_('F#5'); [M.note(k,T(s)+t*b,p,b*.4,.85,gain=g,rel=.15) for k,g in((('flS',4),('gl',-7),('mar',4)) if hi else (('fg',5),('vcP',4),('mar',3)))]; pul(T(s)+t*b,p+12,b*.3,.8,.3 if hi else -.3)
        t+=d
    oom(s,hs,.55); beat(s,8,1+n); [short('tpS',s+x,[(None,2.5),(N_(a),.5),(N_(b_),.5),(None,.5)],.7,1) for x,a,b_ in((1,'A4','F#4'),(3,'A4','B4'),(5,'D5','B4'))]; snare(s+7,'....2.2.33334444',-20); ccre(s+8,'1.5',-17)
FORM=[('I',2,tI),('A',8,tA),('E',8,lambda s:tA(s,1,'E')),('B',8,tB),('C',8,tC),('A2',8,lambda s:tA(s,2)),('B2',8,lambda s:tB(s,1)),('E2',8,lambda s:tA(s,2,'E')),('C2',8,lambda s:tC(s,1)),('E3',8,lambda s:tA(s,2,'E'))]
render('toy',FORM,2,2,tA,dict(mar=6,gl=7,chp=7,drm=3,perc=2,fl=2,flS=3,fg=4,cl=2,vlaP=2,vlnP=3,cbP=1,hn=-3,vln=-2,vln2=-2,vla=-2,tp=-2))
