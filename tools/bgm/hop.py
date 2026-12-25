# 「ぴょんぴょん こうしん」：ピップの スイング。木琴と クラリネット → 弦 → ぬき足の 間奏 → 金管の ひろがり → 全員
import sys
lib=1; exec(open('box.py').read().split("\nif 'clash' in sys.argv")[0]); src=open('box.py').read()
PH=dict(I="F Fm C/E G7s".split(),A="C Am7 Dm7 G7 C A7 Dm7 G7 F Fm C/E A7 Dm7 G7 C G7".split(),B="Am Am E7 E7 Am D7 Dm7 G7".split(),C="F G Em7 Am Dm7 G C C7 F G E7 Am D7 D7 G7 G7".split())
pa="G4:.5 C5:.5 E5:1 D5:.5 E5:1.5 | A5:1 G5:.5 E5:1.5 C5:1 | D5:.5 F5:.5 A5:1 G5:.5 A5:1.5 | B5:1 A5:.5 G5:1.5 R:1 | C6:1 G5:.5 E5:1.5 G5:1 | A5:.5 G5:.5 E5:1 C#5:2 | D5:.5 E5:.5 F5:1 A5:1 C6:1 | B5:1.5 D6:.5 G5:2 | A5:1 C6:1 A5:.5 F5:1.5 | Ab5:1 C6:1 Ab5:.5 F5:1.5 | G5:1 E5:.5 G5:.5 C6:2 | C#6:1 A5:1 G5:1 E5:1 | F5:.5 A5:1 F5:.5 D5:1 C5:1 | B4:.5 D5:1 F5:.5 A5:1 G5:1 | "
PM=dict(I=P("A5:1 C6:.5 A5:1.5 F5:1 | Ab5:1 C6:.5 Ab5:1.5 F5:1 | G5:.5 C6:.5 E6:1 C6:.5 G5:1.5 | F5:.5 G5:.5 A5:.5 C6:.5 D6:1 R:1"),A=P(pa+"C6:1.5 G5:.5 E5:1 C5:1 | D5:1 R:3"),
 B=P("A5:.5 R:.5 E5:.5 R:.5 C5:.5 B4:.5 A4:1 | C5:.5 E5:.5 A5:1 G5:.5 E5:1.5 | G#5:.5 R:.5 E5:.5 R:.5 D5:.5 C5:.5 B4:1 | D5:.5 E5:.5 G#5:1 B5:2 | C6:.5 B5:.5 A5:1 E5:1 C5:1 | F#5:1 A5:1 D6:1.5 C6:.5 | C6:1 A5:1 F5:1 D5:1 | B4:1 D5:1 G5:2"),
 C=P("A5:2 C6:1 A5:1 | B5:1.5 A5:.5 G5:2 | G5:1 B5:1 D6:1 B5:1 | C6:2 A5:2 | F5:1 A5:1 C6:1.5 A5:.5 | B5:1 G5:1 D5:2 | E5:1 G5:1 C6:2 | Bb5:2 G5:1 E5:1 | A5:2 C6:1 F6:1 | D6:1.5 B5:.5 G5:2 | G#5:1 B5:1 D6:1 E6:1 | C6:3 A5:1 | F#5:1 A5:1 C6:1 A5:1 | D6:2 C6:1 A5:1 | B5:4 | G5:1 A5:1 B5:1 R:1"))
CK=P("C4:2 F4:2 | D4:2 G4:2 | E4:2 B4:2 | A4:2 E4:2 | F4:2 A4:2 | G4:2 B4:2 | G4:2 E4:2 | G4:2 Bb4:2 | A4:2 C5:2 | B4:2 G4:2 | G#4:2 B4:2 | A4:2 C5:2 | A4:2 F#4:2 | C5:2 A4:2 | D5:2 B4:2 | F4:2 G4:2")
EM=PM; EH=PH
for n in PM: assert abs(sum(d for _,d in PM[n])-4*len(PH[n]))<1e-6,(n,sum(d for _,d in PM[n]))
assert sum(d for _,d in CK)==64
exec(src[src.index("def clash("):src.index("\nif 'clash' in sys.argv")])
if 'clash' in sys.argv: clash({**{n:(PM[n],PH[n]) for n in PM},'CK':(CK,PH['C'])},4); sys.exit()
exec(src[src.index("exec(post)"):src.index("def tine(")])
exec(src[src.index("import time,wave,json"):src.index("if __name__==")])
BPM=172; b=60/BPM; bar=4*b; T=lambda x:T0+x*bar; SEAT['perc']=SEAT.get('perc',(0,.5,0))
def swing(t):
    if t<T0-.02: return t
    x=(t-T0)/b; n=np.floor(x+.03); f=x-n; return T0+b*(n+(f*1.28 if f<.5 else .64+(f-.5)*.72))
class SwMix(Mix): # 2つめの 8分音符を うしろへ ずらす（はずみ）
    def note(s,k,t,m,dur,v,**kw): a=swing(t); return Mix_.note(s,k,a,m,max(.06,swing(t+dur)-a),v,**kw)
    def raw(s,k,t,x,g,**kw): f=((t-T0)/b)%1; return Mix_.raw(s,k,swing(t) if abs(f-.5)<.04 else t,x,g,**kw)
Mix_=Mix; Mix=SwMix
def stride(s,hs,v,g=0,walk=0): # はじく 低音：1・3拍（walk＝4つ 歩く）
    for i,h in enumerate(hs):
        r=root(h)+(12 if root(h)<31 else 0); pc=H[h][1]; f5=r-5 if (r-5)%12 in pc else r+3; nx=root(hs[(i+1)%len(hs)]); nx+=12 if nx<31 else 0; th=next((r+q for q in(4,3) if (r+q)%12 in pc),r)
        for q,m in(((0,r),(1,th),(2,f5),(3,nx+(1 if nx<f5 else -1))) if walk else ((0,r),(2,f5))): M.note('cbP',T(s+i)+q*b+hum(.004),m,b*.9,v,gain=g+3); M.note('vcP',T(s+i)+q*b+hum(.004),m+12,b*.7,v*.8,gain=g)
def chick(s,hs,v,g=0,ks=('vlaP','vlnP','mar')): # 2・4拍の 裏打ち
    for i,h in enumerate(hs):
        c=near(H[h][1],57,78)
        for q in(1,3): [M.note(k,T(s+i)+q*b+hum(.004),m,b*.35,v,gain=g+gg,rel=.12) for k,m,gg in((ks[0],c[0],1),(ks[0],c[1],1),(ks[1],c[2],1),(ks[1],c[-1],1),(ks[2],c[1],0),(ks[2],c[2],0))]
def drum(s,n,lv):
    for i in range(n):
        x=s+i; tri(x,[0,1,1.5,2,3,3.5] if lv>1 else [1,3],-33+lv); snare(x,'....2.......2.1.' if i%4<3 else '....2...1.2.2.3.',-27+lv*2.5); bdrum(x,0,1,-21+lv*1.5); lv>1 and bdrum(x,2,1,-22+lv*1.5)
def xyl(s,mel,v,g=0): # 木琴：旋律を かるく たたく
    t=0
    for m,d in mel:
        if m is not None: M.note('mar',T(s)+t*b,m,b*.5,v,gain=g+5,rel=.5); M.note('gl',T(s)+t*b,m+12,b*.5,v*.5,gain=g-8,rel=.5) if d>=1 else None
        t+=d
def hit(s,h,q,v,d=.35,g=0): # 全員の ひとうち
    c=near(H[h][1],55,82); [M.note(k,T(s)+q*b,m,b*d,v,gain=g) for k,m in(('tbS',c[0]),('tbS',c[1]),('hnS',c[2]),('tpS',c[-3]),('tpS',c[-2]),('tpS',c[-1]),('vlnS',c[-1]+12),('cbP',root(h)+12))]
def pI(s):
    hs=PH['I']; m=PM['I']; brass(s,m,hs,.82,0,0); line('fl',s,tr(m,0),.7,thick=2,gain=3); stride(s,hs,.8,0,1); chick(s,hs,.7); drum(s,4,2); crash(s,1,-17); hit(s+3,'G7',3,.95,.3,3); timp(s+3,3,N('G2'),-13,2); gliss(s+2,2,2,55,96,'C',.6)
def rep(s,x,txt,k='fl',v=.6,g=3): line(k,s+x,P(txt),v,leg=False,gain=g)
def pA(s): # 木琴と クラリネット
    hs=PH['A']; m=PM['A']; xyl(s,m,.8,1); line('cl',s,m,.72,leg=False,gain=6); line('fl',s+8,cut0(m,32,64),.6,leg=False,gain=3); stride(s,hs,.72); chick(s,hs,.55); drum(s,16,1); airy('air',s,hs,.005)
    rep(s,3,"R:3 D6:.5 B5:.5"); rep(s,7,"R:2 F6:.5 D6:.5 B5:1"); line('fg',s+8,P("F3:1 A3:1 C4:1 A3:1 | F3:1 Ab3:1 C4:1 Ab3:1 | E3:1 G3:1 C4:2 | A3:1 C#4:1 E4:2"),.6,leg=False,gain=4); hit(s+15,'G7',2,.8,.3,1); hit(s+15,'G7',2.5,.8,.3,1); rep(s,15,"R:1 G5:.5 A5:.5 R:1 B5:1",'cl')
def pA2(s): # 弦が 歌い、金管が 合いの手
    hs=PH['A']; m=PM['A']; strings(s,m,.78,False,2.5); line('ob',s,m,.55,leg=False,gain=2); stride(s,hs,.8,0,1); chick(s,hs,.6); drum(s,16,2)
    for x,h in((1,'Am7'),(3,'G7'),(5,'A7'),(7,'G7'),(9,'Fm'),(11,'A7'),(13,'G7')): hit(s+x,h,2.5 if x%4==1 else 3,.72,.3,-1)
    line('hn',s+8,P("C4:4 | C4:4 | G4:2 E4:2 | E4:2 G4:2 | F4:4 | F4:4"),.6,thick=2,gain=2); rep(s,15,"R:1 G4:.5 B4:.5 D5:.5 F5:.5 G5:1",'tp',.75,3); ups(s+15,'G7',2,.5) if 'ups' in globals() else None; crash(s,1,-18)
def pB(s): # ぬき足 さし足
    hs=PH['B']; m=PM['B']; line('cl',s,tr(m,-12),.72,leg=False,gain=7); xyl(s+4,cut0(m,16,32),.6,-1); line('fg',s,tr(m,-24),.6,leg=False,gain=4); stride(s,hs,.65); chick(s,hs,.45,-2)
    for i in range(8): tri(s+i,[1,3],-34); bdrum(s+i,0,0,-22)
    rep(s,1,"R:3 A5:.5 C6:.5",'fl',.55); rep(s,3,"R:2 E6:.5 D6:.5 B5:1",'fl',.55); [M.note('vlnP',T(s+x)+3.5*b,q,b*.4,.7,gain=2) for x,q in((0,81),(2,80),(4,81))]; strings(s+6,P("C5:4 | D5:2 B4:2"),.5,False,-1); troll(s+7,4,N('G2'),-20); ccre(s+8,'1.5',-18); snare(s+7,'........1.2.2.3.',-22)
def pC(s): # ひろがる 金管と 弦
    hs=PH['C']; m=PM['C']; line('hn',s,tr(cut0(m,0,32),0 if 0 else -12),.8,thick=3,gain=6); strings(s,cut0(m,0,32),.72,False,2); brass(s+8,cut0(m,32,64),hs[8:],.85,1); strings(s+8,cut0(m,32,64),.8,True,2); line('vc',s,CK,.6,thick=2,gain=3); line('fg',s,CK,.5,gain=1); stride(s,hs,.85,0,1); chick(s,hs,.6); drum(s,16,2); [crash(s+x,1,-16) for x in(0,8)]
    for x in(3,7,11): rep(s,x,"R:2 E6:.5 G6:.5 E6:1" if x!=11 else "R:2 A5:.5 C6:.5 E6:1",'fl',.6,3)
    gliss(s+14,0,4,50,98,'G7',.65); troll(s+14,8,N('G2'),-15); ccre(s+16,'1.5',-15); [hit(s+15,'G7',q,.85,.3,1) for q in(0,1,2)]
def pA3(s): # 全員
    hs=PH['A']; m=PM['A']; brass(s,m,hs,.88,1.5); strings(s,m,.85,True,3); line('fl',s,m,.7,thick=2,leg=False,gain=2); xyl(s,m,.8,1); stride(s,hs,.9,1,1); chick(s,hs,.7,1); drum(s,16,3); [crash(s+x,2,-15) for x in(0,4,8,12)]; [timp(s+x,q,root(hs[x])+12,-17,1) for x in range(16) for q in(0,2)]
    rep(s,3,"R:3 D6:.5 B5:.5",'fl',.8); rep(s,7,"R:2 F6:.5 D6:.5 B5:1",'fl',.8); snare(s+14,'2.2.2.2.33334444',-19); [hit(s+15,'G7',q,.9,.3,3) for q in(1,2,2.5,3)]; ccre(s+16,'1.5',-17)
FORM=[('I',4,pI),('A',16,pA),('A2',16,pA2),('B',8,pB),('C',16,pC),('A3',16,pA3)]
render('hop',FORM,4,2,pA,dict(fl=1,perc=2,mar=3,cbP=2))
