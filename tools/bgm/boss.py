# 「あばれる ちからもち」：ボスの 曲。python3 boss.py 1（ふつう）| 2（おこった：半音 上・速い・前奏ちがい）
import sys
LV=int(next((a for a in sys.argv[1:] if a in '12'),1))
lib=1; exec(open('box.py').read().split("\nif 'clash' in sys.argv")[0]); src=open('box.py').read()
BH=dict(I="Dm Dm Bb A7".split(),A="Dm A7 Dm A7 Gm Dm E7 A7".split(),B="Bb C Am Dm Gm C F A7".split(),C="Dm Eb Dm Eb Gm Ab Bb A7".split())
BM=dict(I=P("D4:1 R:1 F4:1 R:1 | G#4:.5 A4:1.5 R:2 | D5:.5 Bb4:.5 F4:1 D4:1 F4:1 | E4:1 G4:1 C#5:2"),
 A=P("D4:1 F4:.5 D4:.5 G#4:.5 A4:.5 F4:1 | E4:.5 F4:.5 E4:.5 C#4:.5 A3:2 | D4:1 F4:.5 D4:.5 A4:.5 Bb4:.5 A4:1 | C#5:1 A4:.5 E4:.5 G4:2 | Bb4:1 G4:.5 Bb4:.5 D5:1.5 C5:.5 | A4:1 F4:.5 A4:.5 D5:2 | G#4:1 B4:.5 G#4:.5 E5:1 D5:1 | C#5:1 A4:1 E4:1 R:1"),
 B=P("D5:1.5 F5:.5 Bb5:2 | G5:1.5 E5:.5 C5:2 | E5:1 A5:1 C6:1.5 A5:.5 | F5:3 D5:1 | Bb5:1 G5:1 D5:1 G5:1 | E5:1 G5:1 C6:2 | A5:1.5 G5:.5 F5:2 | E5:1 A5:1 C#6:2"),
 C=P("D5:.5 R:.5 A4:.5 R:.5 F4:.5 A4:.5 D5:1 | Eb5:.5 R:.5 Bb4:.5 R:.5 G4:.5 Bb4:.5 Eb5:1 | F5:.5 R:.5 D5:.5 R:.5 A4:.5 D5:.5 F5:1 | G5:1.5 Eb5:.5 Bb4:2 | G5:.5 R:.5 D5:.5 R:.5 Bb4:.5 D5:.5 G5:1 | Ab5:.5 R:.5 Eb5:.5 R:.5 C5:.5 Eb5:.5 Ab5:1 | Bb5:1 F5:1 D5:1 F5:1 | A5:1 G5:1 E5:1 C#5:1"))
EM=BM; EH=BH
for n in BM: assert abs(sum(d for _,d in BM[n])-4*len(BH[n]))<1e-6,(n,sum(d for _,d in BM[n]))
exec(src[src.index("def clash("):src.index("\nif 'clash' in sys.argv")])
if 'clash' in sys.argv: clash({n:(BM[n],BH[n]) for n in BM},4); sys.exit()
exec(src[src.index("exec(post)"):src.index("def tine(")])
exec(src[src.index("import time,wave,json"):src.index("if __name__==")])
BPM=[0,158,176][LV]; UP=LV-1; b=60/BPM; bar=4*b; T=lambda x:T0+x*bar
class UpMix(Mix):
    def note(s,k,t,m,dur,v,**kw): return Mix_.note(s,k,t,m+UP,dur,v,**kw)
Mix_=Mix; Mix=UpMix; timp_=timp
def timp(x,beat,m,g=-13,v=1): timp_(x,beat,m+UP,g,v)
def eng(s,hs,v,g=0): # 走る 低音：8分の 足ふみ
    for i,h in enumerate(hs):
        r=root(h)+(12 if root(h)<31 else 0); f5=r+7 if (r+7)%12 in H[h][1] else r+12
        for j,q in enumerate((r,r,r+12,r,f5,r,r+12,f5)): [M.note(k,T(s+i)+j*b/2+hum(.003),m,b*.42,v*(1 if j%4==0 else .78),gain=g+gg,rel=.12) for k,m,gg in(('vcS',q+12 if q+12<56 else q,2),('cbP',q,3))]
def dr(s,n,lv):
    for i in range(n):
        x=s+i; snare(x,('....3..1.1..3.1.' if i%4<3 else '....3..1.33.3333'),-24+lv*2.3); bdrum(x,0,2,-19+lv*1.6); bdrum(x,2.5 if i%2 else 2,2,-20+lv*1.6); lv>1 and tri(x,[0,1,2,3],-32)
def stabs(s,hs,qs,v,g=0):
    for i,h in enumerate(hs):
        c=near(H[h][1],55,80)
        for q in qs: [M.note(k,T(s+i)+q*b,m,b*.35,v,gain=g) for k,m in(('hnS',c[0]),('hnS',c[1]),('tpS',c[-3]),('tpS',c[-2]),('tpS',c[-1]),('tbS',c[0]-12))]
def lowth(s,m,v,g=0): line('tb',s,m,v,thick=3,leg=False,gain=g+5); line('hn',s,m,v*.9,thick=3,leg=False,gain=g+3); line('tu',s,tr(m,-12),v*.8,leg=False,gain=g+2); line('fg',s,tr(m,-12),v*.7,leg=False,gain=g)
def bI(s):
    hs=BH['I']; m=BM['I']
    if LV==1: lowth(s,m,.85); eng(s+2,hs[2:],.8); stabs(s,hs[:2],(1,3),.8); stabs(s+3,hs[3:],(2,2.5,3),.9,2)
    else: # おこった 前奏：かけ上がりと うなり
        brass(s,tr(m,12),hs,.95,1); eng(s,hs,.9,1); [gliss(s+x,0,2,50,98,hs[x],.6) for x in(0,2)]; chug('vlnS',s,hs,.7,64,2,'4.2.3.2.4.2.3.3.',gain=1)
    dr(s,4,1+LV*.5); crash(s,2,-15); troll(s+3,4,N('A2')+UP,-13); ccre(s+4,'1.5',-15); [timp(s+x,q,N('D3'),-13,2) for x in(0,1) for q in(0,2)]
def bA(s,n=0):
    hs=BH['A']; m=BM['A']; eng(s,hs,.8+.05*n); lowth(s,m,.82+.04*n); dr(s,8,1.4+n*.4); chug('vlaS',s,hs,.55+.05*n,57,2,'3..23..23.2.23..',gain=0)
    if n==0: stabs(s,hs,(1.5,),.6,-1); line('cl',s+1,P("R:2 E5:.5 G5:.5 C#6:1 | R:4 | R:2 C#6:.5 A5:.5 G5:1"),.65,leg=False,gain=4)
    if n>=1: strings(s,tr(m,12),.8,False,2); line('fl',s+1,P("R:2 A5:.25 B5:.25 C#6:.25 D6:.25 E6:1 | R:4 | R:2 E6:.25 D6:.25 C#6:.25 B5:.25 A5:1"),.7,leg=False,gain=4)
    if n==2: brass(s,tr(m,12),hs,.92,1,0); choir(s,hs,.8); [crash(s+x,2,-15) for x in(0,4)]; [timp(s+x,q,root(hs[x])+12,-15,2) for x in range(8) for q in(0,1.5,3)]
    crash(s,1,-17); gliss(s+7,2,2,50,96,'A7',.6); ccre(s+8,'1.5',-17)
def bB(s): # 弦が 高く にげる
    hs=BH['B']; m=BM['B']; strings(s,m,.84,True,3.5); line('fl',s,m,.65,thick=2,gain=2); eng(s,hs,.8); dr(s,8,1.8); pads('hn',s,hs,53,67,.6,3,gain=2); line('tb',s,P("Bb3:4 | C4:4 | C4:4 | A3:4 | Bb3:4 | C4:4 | C4:4 | C#4:4"),.7,thick=2,gain=2); stabs(s+3,hs[3:4],(1,1.5,2),.8); stabs(s+7,hs[7:],(2,2.5,3,3.5),.9,1); choir(s+4,hs[4:],.5); crash(s,2,-15); troll(s+7,4,N('A2')+UP,-15)
def bC(s): # しのびよる
    hs=BH['C']; m=BM['C']; line('cl',s,m,.75,leg=False,gain=6); line('mar',s,m,.7,leg=False,gain=5) ; line('fg',s,tr(m,-24),.7,leg=False,gain=4); pads('vla',s,hs,55,69,.4,3,gain=-2); [timp(s+x,q,root(hs[x])+12,-18,1) for x in range(8) for q in(0,.5)]
    [M.note(k,T(s+x)+q*b,root(hs[x])+u,b*.4,.75,gain=2) for x in range(8) for q in(0,2) for k,u in(('cbP',12),('vcP',24))]; line('tp',s+4,tr(cut0(m,16,32),0),.6,leg=False,gain=1); chug('vlaS',s+4,hs[4:],.6,57,2,'2.2.2.2.3.3.3.3.',gain=0); dr(s+6,2,1.5); troll(s+6,8,N('A2')+UP,-15); ccre(s+8,'1.5',-15); snare(s+7,'2.2.3.3.33334444',-19)
FORM=[('I',4,bI),('A',8,bA),('A2',8,lambda s:bA(s,1)),('B',8,bB),('C',8,bC),('A3',8,lambda s:bA(s,2))]
render('boss%d'%LV,FORM,4,2,bA,dict(perc=3,cl=1,choir=1))
