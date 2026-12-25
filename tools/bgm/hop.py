# 「ピップの ぴょんぴょん こうしん」：3つの 声（旋律・下の声・低音）と、三連で はねる ハット。旋律は はねない → 前に すすむ
import sys
lib=1; exec(open('box.py').read().split("\nif 'clash' in sys.argv")[0]); src=open('box.py').read()
def G(txt): # 1文字あけの 8分の ます目。'.' は のばす・休み
    o=[]
    for bar_ in txt.split('|'):
        q=bar_.split(); assert len(q)==8,bar_
        for c in q:
            if c=='.': o[-1][1]+=.5 if o else 0
            elif c=='-': o.append([None,.5])
            else: o.append([N(c),.5])
    return [tuple(x) for x in o]
SH=dict(I="F F".split(),A="F Gm7 C7 F F Bb Bbm F".split(),E="F Gm7 C7 F F Bb C7 F".split(),B="Dm A7 Dm G7 Bb F Gm7 C7".split(),C="Db Eb F F Db Eb G7 C7".split())
a1="F5 . A5 C6 . A5 . F5 | G5 . Bb5 D6 . . - . | E5 . G5 Bb5 . A5 G5 . | A5 . C6 . A5 . - . | F5 . A5 C6 . A5 . F5 | Bb5 . D6 F6 . . - . | "
SM=dict(I=G("C6 . - A5 - C6 D6 . | F6 . . - C5 . C5 ."),A=G(a1+"Db6 . Bb5 Db6 . Bb5 . F5 | C6 . A5 . F5 . - ."),E=G(a1+"E6 . C6 G5 . Bb5 . E5 | F5 - F5 F5 . - . ."),
 B=G("A5 A5 - A5 - F5 A5 . | G5 G5 - G5 - E5 C#5 . | F5 F5 - F5 - D5 F5 . | B5 . . G5 . . D6 . | Bb5 Bb5 - Bb5 - D6 F6 . | A5 A5 - A5 - C6 F6 . | G5 . A5 Bb5 . D6 . F6 | E6 . - . C6 - C6 ."),
 C=P("Ab5:1.5 F5:1.5 Ab5:1 | Bb5:1.5 G5:1.5 Bb5:1 | C6:3 A5:.5 C6:.5 | F6:1 R:3 | Ab5:1.5 Db6:1.5 F6:1 | Eb6:1.5 Bb5:1.5 G5:1 | B5:1.5 D6:1.5 F6:1 | E6:1 R:.5 C6:.5 R:.5 C6:.5 R:1"))
EM=SM; EH=SH
for n in SM: assert abs(sum(d for _,d in SM[n])-4*len(SH[n]))<1e-6,(n,sum(d for _,d in SM[n]))
exec(src[src.index("def clash("):src.index("\nif 'clash' in sys.argv")])
if 'clash' in sys.argv: clash({n:(SM[n],SH[n]) for n in SM},4); sys.exit()
exec(src[src.index("exec(post)"):src.index("def tine(")])
exec(src[src.index("import time,wave,json"):src.index("if __name__==")])
BPM=200; b=60/BPM; bar=4*b; T=lambda x:T0+x*bar; SEAT.update(pan=(.12,.22,0),bas=(0,.08,0),hat=(.25,.12,0))
def tone_(k,t0,f,d,parts,dec,v,pan=0,att=.002,bend=0):
    n=int((d+.35)*SR); t=np.arange(n)/SR; ph=f*t+(bend*f*(1-np.exp(-t*60))/60 if bend else 0); y=sum(a*np.sin(2*np.pi*ph*r)*np.exp(-t*dec*q) for r,a,q in parts); y*=np.minimum(1,t/att)*np.clip((d+.35-t)/.3,0,1); M.synth(k,t0,(np.stack([y*np.sqrt(.5-pan*.5),y*np.sqrt(.5+pan*.5)],1)*v*1.4).astype(np.float32))
STEEL=((1,1,1),(2.0,.62,1.25),(3.01,.26,2.2),(4.02,.16,3),(5.9,.05,6)); hz=lambda m:440*2**((m-69)/12)
def pan(s,mel,v,up=0,p=0): # 自作の スチールドラム（丸くて 明るい）
    t=0
    for m,d in mel:
        if m is not None: tone_('pan',T(s)+t*b+hum(.002),hz(m+up),min(d*b,.5),STEEL,5.2,v*(.9+.2*(t%2==0))*.075,p,bend=.05)
        t+=d
def short(k,s,mel,v,g=0,up=0,mx=.8):
    t=0
    for m,d in mel:
        if m is not None: M.note(k,T(s)+t*b+hum(.002),m+up,min(d,mx)*b,v*(1 if t%2==0 else .9),gain=g,rel=.1)
        t+=d
def low3(mel,hs): # 下の声：旋律の すぐ下の 和音の 音
    o=[];t=0
    for m,d in mel:
        pc=H[hs[min(len(hs)-1,int(t//4+1e-6))]][1]; o.append((None if m is None else next(x for x in range(m-3,m-14,-1) if x%12 in pc),d)); t+=d
    return o
def bs(s,hs,v,fill=1): # 3+3+2 で はずむ 低音
    for i,h in enumerate(hs):
        r=root(h)+(12 if root(h)<33 else 0); pc=H[h][1]; f5=r+7 if (r+7)%12 in pc else r+12; pat=((0,r,1.2),(1.5,f5,1.2),(3,r+12,.7)) if i%4<3 or not fill else ((0,r,.8),(1,f5,.8),(2,r+12,.8),(3,f5,.8))
        for q,m,d in pat: tone_('bas',T(s+i)+q*b,hz(m),d*b*.8,((1,1,1),(2,.45,1.6),(3,.2,2.4),(4,.08,4)),3.2,v*.15); M.note('cbP',T(s+i)+q*b,m,d*b,v,gain=2,rel=.12)
rh=np.random.default_rng(5)
def hh(t0,v,o=0): n=int((.16 if o else .045)*SR); y=rh.standard_normal(n); y=np.diff(y,prepend=0); y=np.diff(y,prepend=0)*.25; y*=np.exp(-np.arange(n)/SR*(18 if o else 95)); M.synth('hat',t0,(np.stack([y*.8,y],1)*v*.05).astype(np.float32))
def hats(s,n,v,lv=1): # チッ・チ・チッ・チ：三連で はねる
    for i in range(n):
        for q,a in((0,1),(4/3,.6),(2,.95),(10/3,.6)): hh(T(s+i)+q*b,v*a,q==2 and i%4==3)
        if lv>1: snare(s+i,'........3.......' if i%4<3 else '........3..2..3.',-25); bdrum(s+i,0,1,-20); i%2 and bdrum(s+i,3,1,-22)
def tick(s,hs,v,g=0): # ギターの かわりに 弦を はじく 裏
    for i,h in enumerate(hs):
        c=near(H[h][1],58,75); [M.note('vlaP',T(s+i)+q*b,m,b*.4,v,gain=g+2,rel=.08) for q in(1,3) for m in c[:3]]
def lead(s,m,hs,v,k='cl',lo='mar',g=0): pan(s,m,v,0,.08); short(k,s,m,v*.85,g+4); short(lo,s,low3(m,hs),v*.75,g+1); pan(s,low3(m,hs),v*.42,0,-.2)
def sI(s):
    m=SM['I']; hs=SH['I']; pan(s,m,1); [short(k,s,m,.9,g,u,.45) for k,g,u in(('tpS',1,-12),('flS',4,0),('mar',4,0),('vlnS',1,0),('hnS',2,-24+12))]; pan(s,low3(m,hs),.5)
    for q,x in((0,s),(1.5,s),(2.5,s),(3,s),(0,s+1),(2,s+1),(3,s+1)): tone_('bas',T(x)+q*b,hz(N('F2') if (x==s or q==0) else N('C3')),.12,((1,1,1),(2,.5,1.5),(3,.2,2)),4,.16); M.note('cbP',T(x)+q*b,N('F2') if (x==s or q==0) else N('C3'),b*.5,.9,gain=2)
    hats(s,2,1); bdrum(s,0,2,-16); snare(s+1,'........3.2.4.4.',-21); crash(s,0,-20)
def sA(s,n=0,end=0):
    k='E' if end else 'A'; m=SM[k]; hs=SH[k]; bs(s,hs,.85); hats(s,8,1,1+(n>0)); tick(s,hs,.55)
    if n==0: lead(s,m,hs,.95,'cl')
    if n==1: lead(s,m,hs,.95,'fl'); short('gl',s,m,.4,-9,12); line('hn',s+1,P("R:2 D4:1 F4:1"),.6,gain=2); line('hn',s+5,P("R:2 F4:1 Bb4:1"),.6,gain=2)
    if n==2: lead(s,m,hs,.95,'tpS','hnS',-1); strings(s,m,.7,False,0); short('gl',s,m,.4,-9,12); pads('vla',s,hs,55,69,.45,3,gain=-1); crash(s,1,-19); [timp(s+x,q,root(hs[x])+12,-19,1) for x in range(8) for q in(0,)]
    if end: [short(q,s+7,G("F5 - F5 F5 . - . ."),.95,g,u,.45) for q,g,u in(('tpS',1,0),('tbS',1,-24),('hnS',1,-12))]
def sB(s,n=0): # こんこん と たたいて、低い 声が こたえる
    m=SM['B']; hs=SH['B']; lead(s,m,hs,.9,'ob' if n else 'cl'); hats(s,8,.9,1+n); bs(s,hs,.8); tick(s,hs,.5)
    for x,q in((0,"- - F3 - D3 - A2 ."),(1,"- - E3 - C#3 - A2 ."),(2,"- - D3 - F3 - D3 ."),(4,"- - D3 - F3 - Bb3 ."),(5,"- - C3 - F3 - A3 .")): short('fg',s+x,G(q.replace('. |','|')),.7,5)
    short('tbS',s+7,G("C4 - - - C4 - C4 ."),.85,2); short('tpS',s+7,G("E5 - - - G5 - G5 ."),.8,1); snare(s+7,'3.....2.3.3.3.4.',-22)
def sC(s): # ふわっと とぶ：のびる 旋律
    m=SM['C']; hs=SH['C']; strings(s,m,.72,True,2); pan(s,m,.8); line('fl',s,m,.6,gain=2); line('hn',s,low3(tr(m,-12),hs),.6,thick=2,gain=2); bs(s,hs,.85); hats(s,8,1,2); tick(s,hs,.5); short('mar',s+3,G("- - C6 A5 . C6 . A5"),.8,5); pan(s+3,G("- - C6 A5 . C6 . A5"),.8); short('tpS',s+7,G("E5 . - G5 - G5 - ."),.85,1); short('tbS',s+7,G("C4 . - C4 - C4 - ."),.85,1); [gliss(s+x,2,2,60,96,hs[x],.4) for x in(1,5)]
FORM=[('I',2,sI),('A',8,sA),('A1',8,lambda s:sA(s,1,1)),('B',8,sB),('A2',8,lambda s:sA(s,1)),('C',8,sC),('A3',8,lambda s:sA(s,2,1)),('B2',8,lambda s:sB(s,1)),('C2',8,sC),('A4',8,lambda s:sA(s,2,1))]
render('hop2',FORM,2,2,sA,dict(pan=7,bas=-1,hat=13,perc=4,mar=5,cl=4,fl=2,ob=4,cbP=-4,vlaP=-3,vln=-2,vln2=-2,vla=-2,hn=-1,fg=3,tpS=2))
