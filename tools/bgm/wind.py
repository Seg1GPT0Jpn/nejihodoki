# 「星わたりの テーマ」（華やかな メインテーマ）
import sys,re
src=open('theme.py').read().split('# ===== 編曲 =====')[0].replace('BPM=138','BPM=150')
FORM_=[('I',8),('A',16),('A2',16),('B',16),('C',16),('Br',8),('C2',16),('T',4)]
src=re.sub(r'FORM=\[.*?\]\n',"FORM=[(n,l,[]) for n,l in %r]\n"%FORM_,src,flags=re.S); exec(src)
Q={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'M7':[0,4,7,11],'sus':[0,5,7],'7s':[0,5,7,10]}
class HD(dict):
    def __missing__(s,k):
        a,_,b=k.partition('/'); m=re.match(r'([A-G][#b]?)(.*)',a); r0=N(m[1]+'2')%12; s[k]=(b or m[1],[(r0+q)%12 for q in Q[m[2]]]); return s[k]
H=HD()
def tr(p,k): return [(None if m is None else m+k,d) for m,d in p]
NM='C C# D Eb E F F# G Ab A Bb B'.split()
def trh(hs,k):
    o=[]
    for h in hs:
        a,_,b=h.partition('/'); m=re.match(r'([A-G][#b]?)(.*)',a); f=lambda x:NM[(N(x+'2')+k)%12]; o.append(f(m[1])+m[2]+('/'+f(b) if b else ''))
    return o
HI="G A/G Eb F G A/G Eb D7s".split()
HA="G D/F# F C/E Eb G/D A7/C# D G D/F# F C/E Eb F G D7s".split()
HB="Em Em/D C B7 Em F C D Am Bm C D Eb F D7s D7".split()
HC="C D/C Bm7 Em7 Am7 D7 G G7/F C D/C B7/D# Em Eb F G D7s".split()
HBr="Eb F/Eb Dm7 Gm Cm7 F E7s E7".split()
HC2=trh(HC[:15]+['G'],2); HT="Bb C D7s D7".split()
MA=P("D5:1.5 G5:1.5 F#5:.5 G5:.5 | A5:3 D5:1 | C5:1.5 A5:1.5 G5:.5 A5:.5 | G5:3 E5:1 | Bb5:1.5 G5:1.5 Eb5:1 | D5:1.5 B5:1.5 A5:.5 G5:.5 | E5:1 G5:1 A5:1 C#6:1 | D6:3 A5:1 | D5:1.5 G5:1.5 F#5:.5 G5:.5 | A5:2 B5:1 D6:1 | C6:1.5 A5:1.5 F5:.5 A5:.5 | G5:2 C6:2 | Bb5:1.5 C6:.5 Bb5:1 G5:1 | A5:1.5 Bb5:.5 C6:1 D6:1 | B5:4 | A5:2 G5:1 F#5:1")
MB=P("E4:1.5 G4:.5 B4:2 | A4:1 G4:1 F#4:1 D4:1 | E4:1.5 G4:.5 C5:2 | B4:3 F#4:1 | E4:1.5 G4:.5 B4:1 E5:1 | F5:2 C5:2 | E5:1 D5:1 C5:1 G4:1 | A4:3 D4:1 | C5:1.5 B4:.5 A4:1 E5:1 | D5:3 F#4:1 | E5:1.5 D5:.5 C5:1 G5:1 | F#5:3 A4:1 | G5:1.5 Eb5:1.5 Bb4:1 | A5:1.5 F5:1.5 C5:1 | G5:2 E5:1 D5:1 | F#5:2 A5:1 C6:1")
MC=P("B5:3 G5:.5 A5:.5 | B5:1 A5:2 D5:1 | F#5:1 D6:2 B5:1 | B5:1.5 A5:.5 G5:2 | C6:1.5 B5:.5 A5:1 E5:1 | F#5:1 A5:1 C6:1 E6:1 | D6:3 B5:1 | D6:1.5 B5:.5 G5:1 A5:1 | B5:3 G5:.5 A5:.5 | B5:1 A5:2 D6:1 | D#6:1.5 F#6:.5 D#6:1 B5:1 | E6:3 B5:1 | G5:1 Bb5:1 Eb6:2 | F6:2 C6:1 A5:1 | G6:4 | G6:2 R:2")
MBr=P("D5:3 Bb4:.5 C5:.5 | D5:1 C5:2 F4:1 | A4:1 F5:2 D5:1 | D5:1.5 C5:.5 Bb4:2 | Eb5:1.5 D5:.5 C5:1 G4:1 | A4:1 C5:1 Eb5:1 F5:1 | A5:2 F#5:1 E5:1 | G#5:2 B5:1 D6:1")
CA=P("B3:2 D4:2 | D4:2 F#4:1 E4:1 | C4:2 F4:2 | E4:2 C4:2 | G4:2 Eb4:2 | D4:2 G4:2 | C#4:2 E4:2 | F#4:2 D4:2 | B3:2 D4:2 | F#4:2 D4:2 | A4:2 F4:2 | E4:2 G4:2 | G4:2 Bb4:2 | A4:2 F4:2 | D4:1 G4:1 B4:2 | C5:2 A4:2")
CC_=P("G4:2 E4:1 G4:1 | A4:2 F#4:2 | D4:1 F#4:1 A4:2 | G4:2 E4:2 | E4:2 G4:2 | A4:2 F#4:2 | B4:2 G4:1 A4:1 | B4:2 F4:2 | G4:2 E4:1 G4:1 | A4:2 F#4:2 | F#4:2 A4:2 | G4:1 B4:1 E5:2 | Eb4:2 G4:2 | F4:2 A4:2 | B4:1 D5:1 G4:2 | A4:2 C5:2")
for n,m,k in(('MA',MA,64),('MB',MB,64),('MC',MC,64),('MBr',MBr,32),('CA',CA,64),('CC',CC_,64)): assert abs(sum(d for _,d in m)-k)<1e-6,(n,sum(d for _,d in m))
if __name__=='__main__' and 'clash' in sys.argv:
    nm=lambda m:NM[m%12]+str(m//12-1)
    def ev(mel):
        t=0
        for m,d in mel:
            if m is not None: yield t,t+d,m
            t+=d
    for name,mel,hs,ct in(('A',MA,HA,CA),('B',MB,HB,None),('C',MC,HC,CC_),('Br',MBr,HBr,None),('CA',CA,HA,None),('CC',CC_,HC,None)):
        for t,e,m in ev(mel):
            pc=H[hs[int(t//4)]][1]; 
            if e-t>=1 and any((m-p)%12==1 for p in pc) and m%12 not in pc: print(name,'b%d.%g'%(t//4+1,t%4+1),nm(m),hs[int(t//4)],e-t)
        for a,b_,m in ev(mel):
            for c,d,n in ev(ct or []):
                if min(b_,d)-max(a,c)>=1 and (m-n)%12 in(1,11): print(name,'CLASH b%d'%(max(a,c)//4+1),nm(m),nm(n))
    sys.exit()
# ---- 音の 道具 ----
_ks={}
def pluck(m,v): # ギターの 弦（自作の 合成音）
    k=(m,round(v*4))
    if k not in _ks:
        f=440*2**((m-69)/12); L=SR/f-.5; n=int(L); r=np.random.default_rng(m*7+k[1]); x=r.uniform(-1,1,n); c=.30+.5*(1-v)
        for _ in range(2): x=x*(1-c)+np.roll(x,1)*c
        p=int(n*.18); x=x-np.roll(x,p); fr=L-n; out=[]; g=.9965 if m>55 else .998
        for _ in range(int(1.1*f)): out.append(x); y=np.roll(x,1); y[0]=x[-1]; x=g*(.5*x+.5*y)
        y=np.concatenate(out); t=np.arange(int(len(y)*n/(SR/f)))*1.0; y=np.interp(t*(n+.5)/(SR/f)*1.0,np.arange(len(y)),y); y-=y.mean(); _ks[k]=(y/np.abs(y).max()).astype(np.float32)
    return _ks[k]
def strum(start,hs,v,pat='D.duD.uuD.duDudu',gain=-19): # 16分の ストローク
    for i,h in enumerate(hs):
        r=N(H[h][0]+'3'); r=r-12 if r>52 else r; c=[r]+near(H[h][1],r+5,69)[:5]
        for s_,q in enumerate(pat):
            if q=='.': continue
            cs=c if q in 'D' else (c[2:] if q=='d' else c[:1:-1]); a={'D':1,'d':.62,'u':.5}[q]; e=v*a*float(rng.uniform(.9,1.08)); nx=1
            while s_+nx<16 and pat[s_+nx]=='.': nx+=1
            for j,m in enumerate(cs):
                y=pluck(m,min(1,e+.15))[:int((nx*b/4+.09)*SR)].copy(); f=min(len(y),int(.08*SR)); y[-f:]*=np.linspace(1,0,f); g=10**(gain/20)*e
                M.synth('gtr',T(start+i)+s_*b/4+j*.006+hum(.003),np.stack([y*g*(.55+.1*(j%2)),y*g*(.95-.1*(j%2))],1))
def chug(k,start,hs,v,lo,nv=2,pat='4.2.3.2.4.2.3.32',gain=0,seat=None): # 弦の 16分の 刻み（和音のまま）
    for i,h in enumerate(hs):
        c=near(H[h][1],lo,lo+15)[:nv]
        for s_,q in enumerate(pat):
            if q=='.': continue
            for m in c: M.note(k,T(start+i)+s_*b/4+hum(.004),m,b*.24,v*(.55+.45*int(q)/4),gain=gain,rel=.14)
def stab(start,hs,v,pat=((0,.6),(1.5,.6),(3,.8)),gain=0,tb=True): # 金管の 3-3-2
    for i,h in enumerate(hs):
        c=near(H[h][1],55,70)[:3]
        for x,d in pat:
            for m in c: M.note('hnS',T(start+i)+x*b+hum(),m,d*b*.8,v,gain=gain,rel=.2)
            if tb:
                for m in near(H[h][1],46,60)[:2]: M.note('tbS',T(start+i)+x*b+hum(),m,d*b*.8,v*.9,gain=gain-2,rel=.2)
def choir(start,hs,v,lo=60,hi=79,gain=-29):
    n0=near
    for i,h in enumerate(hs):
        n=int((bar+.5)*SR); t=np.arange(n)/SR; e=np.minimum(1,t/.16)*np.clip((bar+.5-t)/.45,0,1); y=np.zeros((n,2))
        for m in near(H[h][1],lo,hi)[-4:]:
            for vv in range(5):
                f=440*2**((m-69+rng.normal(0,.07))/12); vb=.0045*np.sin(2*np.pi*float(rng.uniform(4.8,6))*t+float(rng.uniform(0,6)))*np.minimum(1,t/.5); ph=2*np.pi*np.cumsum(f*(1+vb))/SR+float(rng.uniform(0,6)); z=0
                for k_ in range(1,int(min(18,7000/f))+1):
                    F=f*k_; a=sum(g/(1+((F-c)/w)**2) for c,w,g in((750,110,1),(1180,130,.65),(2700,220,.28),(3400,300,.16)))/k_**.35; z=z+a*np.sin(k_*ph)
                p=.5+.42*math_sin(vv*2.4+m); y[:,0]+=z*np.sqrt(1-p); y[:,1]+=z*np.sqrt(p)
        M.synth('choir',T(start+i),(y*e[:,None]*v*10**(gain/20)).astype(np.float32))
import math; math_sin=math.sin
def gliss(x,b0,beats,lo,hi,h,v=.6,up=True,gain=1):
    pc=set(H[h][1])|{(H[h][1][0]+2)%12,(H[h][1][0]+9)%12}; c=[m for m in range(lo,hi+1) if m%12 in pc]; c=c if up else c[::-1]
    for i,m in enumerate(c): M.note('harp',T(x)+(b0+beats*i/len(c))*b,m,b*1.2,v*(.6+.4*i/len(c)),gain=gain,rel=.8)
def strings(start,mel,v,up8=True,gain=0): # 歌う弦：第1・第2・ビオラを 重ね、頭に 短い弓を 足す
    line('vln',start,mel,v,thick=3,gain=gain+3); line('vln2',start,tr(mel,-12) if up8 else mel,v*.95,thick=2,gain=gain+2); line('vla',start,tr(mel,-12),v*.9,thick=2,gain=gain+1)
    t=0
    for m,d in mel:
        if m is not None: M.note('vlnS',T(start)+t*b,m,min(d*b,.3),v*.8,gain=gain-7)
        t+=d
_line=line
def line(k,start,mel,v,up=0,thick=1,leg=True,gain=0,arc=.12,**kw): # つぎの音へ 重ねて 渡す
    t=0; pv=None; L=len(mel)
    for i,(m,d) in enumerate(mel):
        if m is not None:
            ph=(t%16)/16; vv=v*(1-arc+arc*2*np.sin(np.pi*min(1,ph*1.15)))+(.04 if t%4==0 else 0); h=hum(.005); nx=mel[i+1][0] if i+1<L else None; on=leg and pv is not None and pv!=m; tie=leg and nx is not None and nx!=m
            for c in range(thick): M.note(k,T(start)+t*b+h+c*.009,m+up,d*b*(1. if tie else (.93 if leg else .72)),float(np.clip(vv,.05,1)),leg=on,det=(c*8-4*(thick-1)),alt=c%2,gain=gain-4.0*math.log2(thick)*.75,swell=.10 if d>=2 else 0,rel=.085 if tie else (.20 if leg else .15),**kw)
        pv=m; t+=d
def kit(s,hs,lv,fill=True):
    for i,h in enumerate(hs):
        r=root(h); x=s+i
        for q,vv in((0,1),(1.5,0),(3,1)) if lv else ((0,1),(3,0)): timp(x,q,r if q!=3 else r+7,-19+lv*1.5,vv+(lv>1))
        if lv>=1: snare(x,'3.1.2.133.1.2.12' if i%4<3 else '3.1.2.1331223344',-26+lv*2.5)
        if lv>=1: bdrum(x,0,2,-20+lv*2); bdrum(x,2,1,-21+lv*2)
        for q in range(8): M.raw('perc',T(x)+q*b/2+hum(.004),TB[q%2],-34+lv*1.5-(q%2)*4,pan=.4,fi=.001,dur=.35,fo=.1)
TB=g1(Vp+'Tamb1-Hit_v1*')[:2]
assert len(TB)==2
def runs(s,items,ks=('fl',),v=.6,g=0):
    for x,t in items:
        for k in ks: line(k,s+x,P(t),v,gain=g)
def low(s,hs,v,g=0): bass(s,hs,v,'drive',gain=g)
def sI(s):
    hs=HI; F=P("D4:.75 G4:.75 D5:2.5 | C#5:.75 A4:.75 E5:2.5 | Bb4:.75 Eb5:.75 G5:2.5 | A5:1 G5:1 F5:1 C5:1 | D5:.75 G5:.75 B5:2.5 | A5:.75 E5:.75 C#5:2.5 | G5:1 Bb5:1 Eb5:1 G5:1 | A5:4")
    line('tp',s,F,.86,thick=3,gain=4,leg=False); line('hn',s,tr(F,-12),.85,thick=3,gain=3); line('tb',s,tr(F,-12),.7,thick=2,gain=0); strings(s+4,P("D6:4 | E6:4 | Eb6:2 G6:2 | F#6:2 E6:1 D6:1"),.75)
    chug('vlaS',s,hs,.7,57,3,'4.234.234.234.33',gain=1); chug('vlnS',s,hs,.65,67,2,'4.234.234.234.33',gain=0); pads('tb',s,hs,46,62,.6,3,gain=-1); pads('tu',s,hs,34,46,.6,1); low(s,hs,.75,1); kit(s+4,hs[4:],2); [timp(s+i,q,root(h),-14,2) for i,h in enumerate(hs[:4]) for q in(0,.75,1.5)]
    crash(s,2,-13); crash(s+4,2,-14); ccre(s+4,'2',-17); ccre(s+8,'2',-14); troll(s+7,4,N('D3'),-13); gliss(s+3,2,2,50,98,'F'); gliss(s+7,1,3,50,100,'D7s'); choir(s+4,hs[4:],.8); tree(s+7,'asc',-22); line('fl',s+4,P("D6:4 | E6:4 | G6:4 | F#6:4"),.7,gain=1)
def sA(s,full):
    hs=HA; strum(s,hs,.8 if full else .72); chug('vlaS',s,hs,.5+.12*full,57,2,'4.234.234.234.23',gain=0); low(s,hs,.6+.12*full,.5+full)
    if not full:
        strings(s,MA,.66,up8=True,gain=.5); line('ob',s,MA,.6,gain=0); pads('hn',s,hs,55,67,.42,3,gain=-2); pads('fg',s,hs,46,58,.45,1,gain=-2); harp(s,hs,.5,'wave',gain=0); kit(s,hs,0); kit(s+8,hs[8:],1); crash(s,1,-17); stab(s+8,hs[8:],.55,gain=-1,tb=False); choir(s+12,hs[12:],.4)
        runs(s,((1,"R:2 D6:.25 E6:.25 F#6:.25 G6:.25 A6:1"),(3,"R:2 C6:.25 D6:.25 E6:.25 G6:.25 C7:1"),(7,"R:1 A5:.25 B5:.25 C#6:.25 D6:.25 E6:.25 F#6:.25 G6:.25 A6:.25 D6:1")),('fl','cl'),.6,1)
    else:
        strings(s,MA,.82,gain=2); line('fl',s,tr(MA,12) if 0 else MA,.8,gain=1); line('ob',s,MA,.75,gain=0); line('tp',s+8,tr(MA[len(MA)-0:] or [],0) or P("R:4"),.5); line('hn',s,CA,.72,thick=3,gain=3); line('vc',s,CA,.7,thick=2,gain=1.5); chug('vlnS',s,hs,.55,64,2,'4.234.234.234.23',gain=-2); stab(s,hs,.7,gain=0); pads('tu',s,hs,34,46,.5,1,gain=-1); harp(s,hs,.55,'wave'); kit(s,hs,1); kit
        crash(s,2,-15); crash(s+8,1,-16); choir(s+8,hs[8:],.55); runs(s,((3,"R:2 E4:.5 G4:.5 C5:1"),(7,"R:1 A4:.5 A4:.5 D5:1 F#5:1"),(11,"R:2 G4:.5 C5:.5 E5:1"),(14,"G4:.75 B4:.75 D5:2.5")),('tp',),.75,2); tw(s,hs,.35,gain=-9,seed=5)
    ccre(s+16,'2',-17); gliss(s+15,1,3,48,98,'D7s'); troll(s+15,4,N('D3'),-15); snare(s+15,'..11112222333344',-19)
def sB(s):
    hs=HB; line('hn',s,MB[:0]+cut(MB,0,32),.8,thick=3,gain=3.5); line('tb',s,tr(cut(MB,0,32),-12),.7,thick=2,gain=1); line('tp',s+8,cut(MB,32,64),.84,thick=3,gain=3.5); line('hn',s+8,tr(cut(MB,32,64),-12),.8,thick=3,gain=3); line('vln',s+8,cut(MB,32,64),.75,thick=3,gain=1.5)
    chug('vlaS',s,hs,.62,55,2,'4.334.334.334.33',gain=1); chug('vlnS',s,hs,.55,64,2,'4.334.334.334.33',gain=0); strum(s,hs,.75,'D..uD..uD.duD.uu'); low(s,hs,.74,1.5); pads('fg',s,hs,43,57,.5,2,gain=-1); pads('cl',s,hs,60,74,.45,2,gain=-3); kit(s,hs,1); stab(s+8,hs[8:],.68,gain=-1); pads('tu',s+8,hs[8:],34,46,.55,1,gain=-1)
    crash(s,1,-16); crash(s+8,1,-16); ccre(s+8,'1.5',-20); ccre(s+16,'4',-13); troll(s+14,8,N('D3'),-12); choir(s+12,hs[12:],.7); gliss(s+15,0,4,48,100,'D7')
    ans=((1,"R:2 B5:.25 A5:.25 G5:.25 F#5:.25 E5:1"),(3,"R:1 F#5:.25 A5:.25 B5:.25 D#6:.25 F#6:2"),(5,"R:2 A5:.25 C6:.25 F6:.25 A6:.25 C7:1"),(7,"R:1 D5:.25 E5:.25 F#5:.25 A5:.25 D6:.5 F#6:.5 A6:1"),(9,"R:1 F#5:.25 A5:.25 B5:.25 D6:.25 F#6:2"),(11,"R:1 D5:.25 F#5:.25 A5:.25 C6:.25 D6:.5 E6:.5 F#6:1"))
    runs(s,ans,('fl','ob'),.7,1); [line('vln',s+x,P(t),.62,gain=0) for x,t in ans[:4]]
def cut(mel,a,e):
    t=0;o=[]
    for m,d in mel:
        if a<=t<e: o.append((m,d))
        t+=d
    return o
def sC(s,hs,k,big):
    mel=tr(MC,k); cc=tr(CC_,k); strings(s,mel,.86+.08*big,gain=3+big*.8); line('fl',s,mel,.85,thick=2,gain=2.5); line('ob',s,tr(mel,-12),.75,gain=0); line('tp',s,tr(mel,-12),.74+.1*big,thick=2+big,gain=1.5+big); line('hn',s,cc,.78+.08*big,thick=3,gain=3.5); line('vc',s,cc,.76,thick=2,gain=2); line('tb',s,cc,.6,thick=2,gain=-1)
    strum(s,hs,.85); chug('vlaS',s,hs,.66,57,3,'4.234.234.234.33',gain=1); chug('vlnS',s,hs,.55,67,2,'4.234.234.234.33',gain=-2); low(s,hs,.8,2); stab(s,hs,.72,gain=-1); pads('tu',s,hs,34,46,.6,1); choir(s,hs,.85+.25*big); harp(s,hs,.6,'wave',gain=1); kit(s,hs,2); tw(s,hs,.4,gain=-8,seed=11)
    for x in(0,4,8,12,14): crash(s+x,2 if x in(0,8,14) else 1,-13 if x in(0,14) else -16)
    M.note('bell',T(s),N('G4')+k,3,.7); M.note('bell',T(s+8),N('G4')+k,3,.7); M.note('bell',T(s+14),N('G4')+k,3,.8)
    ccre(s+8,'2',-18); ccre(s+14,'2',-16); line('tp',s+14,tr(P("D4:.75 G4:.75 B4:.5 D5:2 | G5:2 R:2"),k),.9,thick=3,gain=3,leg=False); runs(s,((14,"R:1 D6:.25 E6:.25 F#6:.25 G6:.25 A6:.25 B6:.25 A6:.25 G6:.25 D6:1"),) if not k else ((14,"R:1 E6:.25 F#6:.25 G#6:.25 A6:.25 B6:.25 C#7:.25 B6:.25 A6:.25 E6:1"),),('fl',),.8,2)
def sBr(s):
    hs=HBr; line('ob',s,cut(MBr,0,16),.62,gain=4); line('fl',s,tr(cut(MBr,0,16),12),.5,gain=0); line('vib',s,tr(cut(MBr,0,16),12),.5,gain=-1,leg=False); strings(s+4,cut(MBr,16,32),.6,up8=True,gain=1); line('hn',s+4,P("G4:2 Eb4:2 | F4:2 A4:2 | B4:2 A4:2 | G#4:2 B4:2"),.6,thick=3,gain=1)
    harp(s,hs,.62,'wave',gain=3); pads('vln',s,hs[:4],67,82,.34,3,gain=-2); pads('vla',s,hs,55,70,.38,3,gain=-1); bass(s,hs[:4],.5,'pizz',gain=2); bass(s+4,hs[4:],.6,'long',gain=1.5); airy('air',s,hs,.006); choir(s,hs[:6],.35); tw(s,hs[:4],.45,gain=-6,seed=8)
    strum(s+4,hs[4:],.6); chug('vlaS',s+6,hs[6:],.6,57,3,'2.112.112.223.33',gain=0); troll(s+6,8,N('E3'),-12); ccre(s+8,'4',-12); snare(s+7,'1111222233334444',-17); snare(s+6,'1.1.1.1.1.1.2.2.',-21); gliss(s,0,2.5,60,98,'Eb',.6,False); gliss(s+7,0,4,52,100,'E7',.75); tree(s,'desc',-24); tree(s+7,'asc',-22); tri(s,[0]); tri(s+2,[0])
def sT(s):
    hs=HT; F=P("F5:.75 D5:.75 Bb4:.5 F5:1 D5:1 | G5:.75 E5:.75 C5:.5 G5:1 E5:1 | A5:3 G5:1 | F#5:2 E5:1 D5:1"); line('tp',s,F,.88,thick=3,gain=4,leg=False); line('hn',s,tr(F,-12),.85,thick=3,gain=3); strings(s,P("D6:2 F6:2 | E6:2 G6:2 | A6:3 G6:1 | F#6:2 E6:1 D6:1"),.8,gain=2); pads('tb',s,hs,46,62,.65,3); pads('tu',s,hs,34,46,.6,1); chug('vlaS',s,hs,.7,57,3,'4.234.234.234.33',gain=1); strum(s,hs,.85); low(s,hs,.8,2); kit(s,hs,2); crash(s,2,-14); ccre(s+4,'2',-15); troll(s+2,8,N('D3'),-14); gliss(s+3,1,3,48,98,'D7'); choir(s,hs,.9)
SEAT['gtr']=(0,.15,0); SEAT['choir']=(0,.8,0)
FN={'I':sI,'A':lambda s:sA(s,0),'A2':lambda s:sA(s,1),'B':sB,'C':lambda s:sC(s,HC,0,0),'Br':sBr,'C2':lambda s:sC(s,HC2,2,1),'T':sT}
tail=open('theme.py').read().split("if __name__=='__main__':")[1].replace("'theme.","'main2.").replace("DEP={'air':.5,'perc':.5}","DEP={'air':.5,'perc':.5,'gtr':.15,'choir':.8}")
tail=tail.replace("    y=dry+conv(","    np.savez('main2_vln.npz',x=M.st['vln'].mean(1)[::4])\n    y=dry+conv(")
G_={'perc':3,'gtr':4,'cb':3.5,'vcS':3,'vc':1,'tu':3,'tbS':2,'hn':-1,'choir':1,'gl':3}
a_='        dry+=c*(1-.45*d)'; assert a_ in tail; tail=tail.replace(a_,'        c=c*np.float32(10**(G_.get(k,0)/20))\n'+a_)
exec('if 1:'+tail)
