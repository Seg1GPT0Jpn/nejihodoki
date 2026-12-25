# 「ほしみ台の ワルツ」：灯が もどるほど 楽器が ふえる 3だんがい。python3 walz.py 1|2|3
import sys
lib=1; exec(open('box.py').read().split("\nif 'clash' in sys.argv")[0]); src=open('box.py').read()
WH=dict(I="G Am7 G Am7 C D7 G D7".split(),A="G GM7 C C Am7 D7 Bm7 Em Am7 B7 Em A7 C Cm G/D D7".split(),B="Em B7/D# G/D A/C# C G/B Am7 B7 Eb Bb/D Cm7 F7 Bb Gm Am7 D7".split())
WH['Z']=WH['A'][:14]+['D7','G']
wa="G4:1 B4:1 D5:1 | F#5:1.5 E5:.5 D5:1 | E5:2 C5:1 | G4:3 | A4:1 C5:1 E5:1 | A5:1.5 G5:.5 F#5:1 | D5:3 | B4:2 D5:1 | C5:1 E5:1 A5:1 | B5:1.5 A5:.5 F#5:1 | G5:2 E5:1 | C#5:2 E5:1 | G5:2 E5:1 | Eb5:2 C5:1 | "
WM=dict(I=P("R:3 | C6:.5 B5:.5 A5:2 | R:3 | E6:.5 D6:.5 C6:2 | G5:1 E5:1 C5:1 | F#5:1 A5:1 C6:1 | B5:3 | A5:1 F#5:1 D5:1"),A=P(wa+"B4:2 D5:1 | A4:2 F#4:1"),Z=P(wa+"A4:1 C5:1 F#5:1 | G5:3"),
 B=P("E5:2 B4:1 | D#5:2 F#5:1 | D5:2 G5:1 | C#5:1.5 D5:.5 E5:1 | E5:1 G5:1 C6:1 | B5:2 G5:1 | A5:1.5 G5:.5 E5:1 | F#5:3 | G5:2 Bb5:1 | F5:2 D5:1 | Eb5:1 G5:1 Bb5:1 | A5:2 C6:1 | D6:2 Bb5:1 | G5:2 D5:1 | C5:1 E5:1 G5:1 | F#5:2 A5:1"))
WK=P("B3:3 | D4:3 | E4:3 | C4:2 D4:1 | C4:3 | F#4:3 | D4:3 | B3:3 | E4:3 | D#4:3 | E4:3 | G4:3 | E4:3 | Eb4:3 | D4:3 | C4:3") # 対旋律（ホルン・チェロ）
WD=P("D6:3 | B5:3 | C6:3 | E6:3 | C6:3 | C6:3 | B5:3 | B5:3 | E6:3 | D#6:3 | B5:3 | E6:3 | G6:3 | G6:3 | F#6:3 | G6:3") # 高い 弦
EM=WM; EH=WH; WKB=P("G4:3 | F#4:3 | G4:3 | E4:3 | E4:3 | D4:3 | C4:3 | D#4:3 | Eb4:3 | D4:3 | G4:3 | F4:3 | F4:3 | D4:3 | E4:3 | C4:3")
for n in WM: assert abs(sum(d for _,d in WM[n])-3*len(WH[n]))<1e-6,(n,sum(d for _,d in WM[n]))
for q in(WK,WD,WKB): assert sum(d for _,d in q)==48
exec(src[src.index("def clash("):src.index("\nif 'clash' in sys.argv")])
if 'clash' in sys.argv: clash({**{n:(WM[n],WH[n]) for n in WM},'K':(WK,WH['A']),'D':(WD,WH['Z']),'KB':(WKB,WH['B'])},3); sys.exit()
exec(src[src.index("exec(post)"):src.index("def tine(")])
exec(src[src.index("import time,wave,json"):src.index("if __name__==")])
BPM=168; b=60/BPM; bar=3*b; T=lambda x:T0+x*bar; LV=int(sys.argv[1])
def under(mel,hs,k):
    o=[];t=0
    for m,d in mel:
        if m is None: o.append((None,d))
        else: pc=H[hs[min(len(hs)-1,int(t/3+1e-6))]][1]; c=[x for x in range(m-3,m-17,-1) if x%12 in pc]; o.append((c[k],d))
        t+=d
    return o
def rt(h): r=root(h); return r if r>=31 else r+12
def om(s,hs,v,g=0): # ハープの ワルツ：低い1拍目と 上がる 分散和音
    for i,h in enumerate(hs):
        c=near(H[h][1],55,86); M.note('harp',T(s+i)+hum(.004),rt(h)+12,b*3,v,gain=g+3,rel=1)
        for j,q in enumerate((1,2,3,5,4)): M.note('harp',T(s+i)+(j+1)*b/2+hum(.005),c[q+(i%2)],b*1.6,v*(.72 if j%2 else .6),gain=g+1,rel=.9)
def cel(s,hs,v,g=0,mv=0): # チェロの 低音（mv=歩く 低音）
    for i,h in enumerate(hs):
        r=rt(h)+12; r=r-12 if r>50 else r; f5=r+7 if (r+7)%12 in H[h][1] else r+12
        if mv: nx=rt(hs[(i+1)%len(hs)])+12; nx=nx-12 if nx>50 else nx; q=[(r,2),(nx+(-2 if nx>r else 2) if (nx-r)%12 not in(0,) else f5,1)] if 0 else [(r,1),(f5,1),(r+12 if f5!=r+12 else f5,1)]; line('vc',s+i,q,v,leg=False,gain=g); M.note('cb',T(s+i),rt(h),b*1.6,v,gain=g+1,rel=.2)
        else: M.note('vc',T(s+i),r,b*2.9,v,leg=i>0,gain=g,rel=.25); M.note('vcP',T(s+i),r,b*1.5,v*.9,gain=g+1)
def pah(s,hs,v,g=0,ks=('vlaP','vlnP'),lo=57,hi=76): # 2・3拍目の 裏打ち
    for i,h in enumerate(hs):
        c=near(H[h][1],lo,hi)
        for q in(1,2):
            for k,m in((ks[0],c[0]),(ks[0],c[1]),(ks[1],c[2]),(ks[1],c[-1])): M.note(k,T(s+i)+q*b+hum(.005),m,b*.5,v*(1 if q==1 else .85),gain=g,rel=.2)
def spk(s,hs,v,g=0): # きらきら
    for i,h in enumerate(hs):
        if i%2: c=near(H[h][1],81,103); [M.note(k,T(s+i)+(1+j/2)*b,c[(j*2+i)%len(c)],b,v,gain=g+gg,rel=1) for j in range(4) for k,gg in(('gl',-4),('vib',3))]
def perc(s,hs,lv):
    for i,h in enumerate(hs):
        x=s+i; tri(x,[0] if lv<2 else [0,1,2],-33+lv*2); timp(x,0,rt(h),-24+lv*2.5,min(2,lv-1)) if lv>1 or i%2==0 else None
        if lv>1: snare(x,'1...2.2.1.12'[:12] if i%4==3 else '....2...1...',-29+lv*2); bdrum(x,0,1,-22+lv*1.5)
def tuneF(s,m,v,g=0): line('fl',s,m,v,thick=1 if LV==1 else 2,gain=g+7)
def wI(s):
    hs=WH['I']; m=WM['I']; om(s,hs,.55,2); cel(s,hs,.5,2); airy('air',s,hs,.008)
    if LV<3: tuneF(s,m,.66)
    if LV>=2: pah(s,hs,.5); pads('vln',s,hs,66,81,.32,3,gain=-1); spk(s,hs,.45)
    if LV==3: brass(s,P("G5:2 D5:1 | E5:3 | G5:2 B5:1 | A5:3 | C6:2 G5:1 | A5:1 F#5:1 D5:1 | G5:3 | F#5:1 A5:1 C6:1"),hs,.86,0); tuneF(s,m,.7,0); perc(s,hs,2); crash(s,2,-15); crash(s+4,2,-16); troll(s+6,6,N('D3'),-14); ccre(s+8,'1.5',-16); gliss(s+7,0,3,50,98,'D7',.65)
    else: gliss(s+7,1,2,57,93,'D7',.42)
def wA(s,n): # n=0,1,2：1回目・2回目・さいご
    hs=WH['Z'] if n==2 else WH['A']; m=WM['Z'] if n==2 else WM['A']; om(s,hs,.52,2 if LV==1 else 0); airy('air',s,hs,.007)
    if LV==1: # フルート ひとつと ハープと チェロ
        tuneF(s,m,.68+.04*n); cel(s,hs,.48,2)
        if n: line('vc',s,WK,.5,gain=4); 
    if LV==2: # 弦が 主題、2回目は オクターブ。木管が こたえる
        if n==0: line('vln',s,m,.7,thick=3,gain=5); line('vla',s,m,.55,thick=2,gain=1)
        else: strings(s,m,.74+.05*(n-1),True,2.5); line('hn',s,WK,.6,thick=2,gain=3); line('fl',s,m,.55,gain=1)
        cel(s,hs,.55,2,1); pah(s,hs,.55,1); n and spk(s,hs,.5); perc(s,hs,1); [line('cl' if x%8==3 else 'fl',s+x,[(None,.5)]+[(near(H[hs[x]][1],72,95)[j],.5) for j in(1,2,3,4,3)],.55,leg=False,gain=3) for x in(3,6,11)]
    if LV==3:
        if n==0: line('ob',s,m,.75,gain=7); line('fl',s,tr(m,12),.55,gain=2); line('vln',s,tr(WD,-12),.5,thick=3,gain=1); line('vc',s,WK,.55,thick=2,gain=3); perc(s,hs,1)
        if n==1: strings(s,m,.8,True,3); line('hn',s,WK,.75,thick=3,gain=4.5); line('ob',s,m,.6,gain=2); perc(s,hs,2); line('tp',s+12,P("R:1 G4:1 C5:1 | R:1 G4:1 C5:1 | D5:3 | C5:1 A4:1 F#4:1"),.65,thick=2,leg=False,gain=1); choir(s+8,hs[8:],.45)
        if n==2: brass(s,m,hs,.88,1); strings(s,WD,.82,True,3); line('fl',s,WD,.7,thick=2,gain=2); line('ob',s,m,.6,gain=1); perc(s,hs,3); choir(s,hs,.65); [crash(s+x,2,-14) for x in(0,4,8,12)]; ccre(s+8,'1.5',-17); chug('vlaS',s,hs,.55,57,2,'4.2.3.2.3.2.',gain=-1)
        cel(s,hs,.65,2,1); pah(s,hs,.6,1); pah(s,hs,.45,0,('hnS','hnS'),55,67) if n else None; spk(s,hs,.55)
    if LV>=2: troll(s+15,3,N('D3') if n<2 else N('G3'),-18+LV*1.5)
def wB(s):
    hs=WH['B']; m=WM['B']; om(s,hs,.54,2 if LV==1 else 0); airy('air',s,hs,.008)
    if LV==1: tuneF(s,cut0(m,0,24),.7); line('vc',s+8,tr(cut0(m,24,48),-12),.68,gain=8); line('fl',s+8,cut0(m,24,48),.42,gain=1); cel(s,hs,.45,1)
    if LV==2: line('fl',s,cut0(m,0,24),.72,thick=2,gain=6); line('ob',s,cut0(m,0,24),.6,gain=2); strings(s+8,cut0(m,24,48),.78,True,3); line('hn',s,WKB,.6,thick=2,gain=3); cel(s,hs,.55,2,1); pah(s,hs,.5,1); perc(s,hs,1); spk(s+8,hs[8:],.5)
    if LV==3: line('hn',s,cut0(m,0,24),.82,thick=3,gain=6); line('cl',s,cut0(m,0,24),.6,gain=2); strings(s+8,cut0(m,24,48),.86,True,3); line('tp',s+8,cut0(m,24,48),.78,thick=3,gain=3); line('vla',s,WKB,.6,thick=2,gain=2); line('hn',s+8,cut0(WKB,24,48),.75,thick=3,gain=3); cel(s,hs,.65,2,1); pah(s,hs,.6,1); perc(s,hs,2); spk(s,hs,.55); choir(s+8,hs[8:],.55); crash(s+8,2,-14); pads('tb',s+8,hs[8:],45,58,.5,3,gain=-1)
    if LV>=2: timp(s+15,0,N('D3'),-15,1); gliss(s+15,0,3,50,98,'D7',.6); ccre(s+16,'1.5',-20+LV); troll(s+14,6,N('D3'),-19+LV*1.5)
    else: gliss(s+15,1,2,57,93,'D7',.42)
FORM=[('I',8,wI),('A',16,lambda s:wA(s,0)),('A2',16,lambda s:wA(s,1)),('B',16,wB),('A3',16,lambda s:wA(s,2))]
def wind_down(s): wA(s,0)
render('walz%d'%LV,FORM,8,4,wind_down,dict(fl=1,vib=1,perc=1,cb=1))
