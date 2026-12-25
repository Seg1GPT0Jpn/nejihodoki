# 「星わたりの テーマ」：金管ファンファーレ → 弦の 主題 → オーボエの 間奏 → ファンファーレ再び → 弦の 主題を 木管と 金管で 広げる
import sys,re,math
m2=open('wind.py').read(); tools=m2[m2.index('# ---- 音の 道具'):m2.index('def runs(')]
src=open('theme.py').read().split('# ===== 編曲 =====')[0].replace('BPM=138','BPM=138').replace('LOOPB=8','LOOPB=8')
FORM_=[('I',8),('A',16),('B',16),('C',8),('A3',16),('W',8),('Co',8),('Fin',14)]
src=re.sub(r'FORM=\[.*?\]\n',"FORM=[(n,l,[]) for n,l in %r]\n"%FORM_,src,flags=re.S); exec(src)
exec(m2[m2.index('Q={'):m2.index('HI="G A/G')])
Q['s2']=[0,2,4,7]
from fractions import Fraction
def P(txt):
    o=[]
    for w in txt.replace('|',' ').split(): a,d=w.split(':'); o.append((None if a=='R' else N(a),float(Fraction(d))))
    return o
def cut0(mel,a,e):
    t=0;o=[]
    for m,d in mel:
        if a-1e-6<=t<e-1e-6: o.append((m,d))
        t+=d
    return o
t3=lambda n:' '.join([n+':1/3']*3)
HS="Gbs2 Ab/Gb Gbs2 Ab/Gb As2 Bs2 F7s F7".split()
HI="Bb C/Bb Ab Bb Gb Ab F7s F7".split()
HA="Bb C/Bb Bb/D F/A Eb Dm7 Cm7 F Bb C/Bb Gm7 F/A Gb Ab Bb F7s".split()
HB="D A/C# Bm F#m G D/F# Em7 A7s D E/D Gm/D D Bb C F7s F7".split()
HC="Gm F/A Bb C Db Eb F G7s".split()
HW='C G/B Am Em F C/E Dm7 G7s'.split()
HA3=trh(HA[:15]+['Bb'],2); HCo="Ab Bb C C Ab Bb F7s F7".split()
MI=P("%s Bb4:1 D5:1 F5:1 | G5:3 E5:1 | %s Ab5:2 Eb5:1 | F5:2 D5:1 F5:1 | Bb5:2 Gb5:1 Db5:1 | C6:3 Ab5:1 | Bb5:2 C6:2 | A5:4"%(t3("F4"),t3("Eb5")))
MS=P("Bb5:1.5 Ab5:.5 Bb5:1 Db6:1 | C6:3 Ab5:1 | Bb5:1.5 Ab5:.5 Bb5:1 Gb6:1 | Eb6:3 C6:1 | C#6:1.5 B5:.5 C#6:1 E6:1 | D#6:3 B5:1 | Eb6:2 C6:1 Bb5:1 | A5:4")
MA=P("D5:1.5 C5:.5 D5:1 F5:1 | E5:3 C5:1 | D5:1 F5:1 Bb5:2 | A5:1.5 G5:.5 F5:2 | G5:3 F5:.5 Eb5:.5 | F5:2 D5:1 A4:1 | Eb5:1 D5:.5 C5:.5 G5:2 | F5:3 F5:1 | D5:1.5 C5:.5 D5:1 F5:1 | G5:3 E5:1 | Bb5:2 A5:1 G5:1 | C6:3 A5:1 | Bb5:1 Db6:2 Bb5:1 | C6:1 Eb6:3 | D6:3 C6:1 | C6:2 Bb5:1 F5:1")
MB=P("A4:1 D5:1 F#5:2 | E5:1.5 C#5:.5 A4:2 | D5:1 C#5:.5 D5:.5 B4:2 | C#5:3 A4:1 | B4:1 D5:1 G5:2 | F#5:1.5 E5:.5 D5:2 | E5:1 G5:1 F#5:1 E5:1 | D5:2 E5:2 | F#5:1 A5:3 | G#5:1.5 F#5:.5 E5:2 | G5:1 Bb5:2 A5:.5 G5:.5 | F#5:3 D5:1 | D5:1 F5:1 Bb5:2 | G5:1 C6:2 G5:1 | Bb5:2 C6:1 Eb6:1 | C6:3 A5:1")
MC=P("G4:1 Bb4:1 D5:2 | C5:1.5 D5:.5 C5:1 A4:1 | Bb4:1 D5:1 F5:2 | G5:1.5 F5:.5 E5:2 | F5:1 Ab5:1.5 F5:.5 Db5:1 | G5:1 Bb5:2 G5:1 | A5:1 C6:2 A5:1 | C6:3 %s"%t3("G5"))
MCo=P("%s Eb5:1 Ab5:2 | F5:1 Bb5:3 | G5:1.5 F5:.5 G5:1 C6:1 | E5:4 | C6:1 Bb5:.5 Ab5:.5 Eb5:2 | D5:1 F5:1 Bb5:2 | C6:2 Bb5:2 | A5:4"%t3("C5"))
MW=tr(cut0(MB,0,32),10)
HF='Bb Bb/D C/Bb C/Bb Eb F/A Gb Ab Bb Bb Gb Ab Bb Bb'.split()
MF=P("D5:3 C5:1 | D5:2 F5:2 | E5:4 | G5:3 E5:1 | Bb5:3 G5:1 | A5:2 C6:2 | Bb5:2 Db6:2 | C6:2 Eb6:2 | D6:8 | Bb5:1 Db6:3 | C6:1 Eb6:3 | D6:4 | %s Bb5:1 R:2"%t3('F5'))
CA=P("F4:2 D4:2 | G4:2 E4:2 | F4:2 D4:1 F4:1 | C5:2 A4:2 | Bb4:2 G4:2 | A4:2 F4:2 | G4:2 Bb4:2 | A4:1 F4:1 C5:2 | F4:2 D4:2 | G4:2 C5:2 | D5:2 F4:2 | C5:2 F4:2 | Db5:2 Bb4:2 | Eb5:2 C5:2 | D5:1 F5:1 D5:2 | Bb4:2 C5:1 Eb5:1")
MA3=tr(P('D5:1.5 C5:.5 D5:1 F5:1 | E5:3 C5:1 | D5:1 F5:1 Bb5:1 D6:1 | C6:3 A5:1 | Bb5:2 G5:1 Bb5:1 | A5:1.5 G5:.5 F5:1 D5:1 | G5:1 F5:.5 G5:.5 Bb5:2 | A5:3 F5:1')+cut0(MA,32,64)[:-3]+P('F5:1 Bb5:3'),2) # 主題の おわりを のばす
ALL=dict(I=(MI,HI),S=(MS,HS),A=(MA,HA),B=(MB,HB),C=(MC,HC),A3=(MA3,HA3),Co=(MCo,HCo),W=(MW,HW),Fin=(MF,HF),CA=(CA,HA))
for n,(m,h) in ALL.items(): assert abs(sum(d for _,d in m)-4*len(h))<1e-6,(n,sum(d for _,d in m),4*len(h))
if 'clash' in sys.argv:
    nm=lambda m:NM[m%12]+str(m//12-1)
    def ev(mel):
        t=0
        for m,d in mel:
            if m is not None: yield t,t+d,m
            t+=d
    for name,(mel,hs) in ALL.items():
        for t,e,m in ev(mel):
            pc=H[hs[int(t//4+1e-6)]][1]
            if e-t>=1 and any((m-p)%12==1 for p in pc) and m%12 not in pc: print(name,'b%d.%g'%(t//4+1,t%4+1),nm(m),hs[int(t//4+1e-6)],e-t)
    for a,b_,m in ev(MA):
        for c,d,n in ev(CA):
            if min(b_,d)-max(a,c)>=1 and (m-n)%12 in(1,11): print('CLASH b%d'%(max(a,c)//4+1),nm(m),nm(n))
    sys.exit()
exec(tools)
def cut(mel,a,e):
    t=0;o=[]
    for m,d in mel:
        if a-1e-6<=t<e-1e-6: o.append((m,d))
        t+=d
    return o
def under(mel,hs,k): # 旋律の 下に 和音の音を そえる（金管の 合奏）
    o=[];t=0
    for m,d in mel:
        if m is None: o.append((None,d))
        else:
            pc=H[hs[min(len(hs)-1,int(t/4+1e-6))]][1]; c=[x for x in range(m-3,m-17,-1) if x%12 in pc]; o.append((c[k],d))
        t+=d
    return o
def brass(s,mel,hs,v,g=0,full=1): # トランペット3声＋ホルン＋トロンボーン3声＋チューバ
    line('tp',s,mel,v,thick=3,gain=g+4.5); line('tp',s,under(mel,hs,0),v*.92,thick=1,gain=g+1,pan=.34); line('tp',s,under(mel,hs,1),v*.88,thick=1,gain=g,pan=.05)
    line('hn',s,tr(mel,-12),v*.95,thick=3,gain=g+3); line('hn',s,under(tr(mel,-12),hs,0),v*.85,thick=2,gain=g)
    if full: line('tb',s,tr(mel,-12),v*.85,thick=2,gain=g+2); line('tb',s,under(tr(mel,-12),hs,1),v*.85,thick=2,gain=g+1); pads('tb',s,hs,41,55,v*.75,2,gain=g+1); pads('tu',s,hs,31,43,v*.8,1,gain=g+2.5)
    t=0
    for m,d in mel: # 三連・短い音は 舌で はっきり
        if m is not None and d<=.5: M.note('tpS',T(s)+t*b,m,d*b*.8,v,gain=g-1); M.note('hnS',T(s)+t*b,m-12,d*b*.8,v,gain=g-1)
        elif m is not None: M.note('tpS',T(s)+t*b,m,.25,v*.9,gain=g-6)
        t+=d
def tri3(k,s,hs,v,lo,nv=2,pat='423323423323',gain=0): # 弦の 三連の 刻み
    for i,h in enumerate(hs):
        c=near(H[h][1],lo,lo+15)[:nv]
        for j,q in enumerate(pat):
            if q=='.': continue
            for m in c: M.note(k,T(s+i)+j*b/3+hum(.004),m,b*.3,v*(.5+.5*int(q)/4),gain=gain,rel=.16)
def arps(s,hs,v,g=0): # 星の しずく：ハープ・ビブラフォン・鉄琴
    for i,h in enumerate(hs):
        c=near(H[h][1],58,96)
        for j,q in enumerate((0,2,4,6,5,3,1,3,5,7,6,4)): M.note('harp',T(s+i)+j*b/3+hum(.003),c[q],b*1.4,v*(1 if j%3==0 else .7),gain=g+2,rel=.9); j%2==0 and M.note('vib',T(s+i)+j*b/3,c[q]+12 if c[q]<76 else c[q],b,v*.6,gain=g-2,rel=.9)
def perc3(s,hs,lv): # 行進：三連の 小太鼓と ティンパニ
    for i,h in enumerate(hs):
        r=root(h); x=s+i
        for j,vv in ((0,2),(6,1),(9,0),(10,0),(11,1)) if lv>1 else ((0,1),(9,0)): timp(x,j/3,r if j<9 else r+7,-17+lv*1.5,min(2,vv))
        if lv: 
            for j,q in enumerate('3..1123..112' if i%4<3 else '3.1123123234'):
                if q!='.': k=int(q); M.raw('perc',T(x)+j*b/3+hum(.003),SN[k][int(rng.integers(2))],-24+lv*2-(4-k)*4,pan=.12,fi=.001,fo=.1)
            bdrum(x,0,2,-17+lv); bdrum(x,2,1,-20+lv)
def desc(s,mel,v,g=0): strings(s,mel,v,True,g)
def sweep(x,h,beats=2,lo=62,hi=93,v=.7): # 弦と フルートの かけ上がり
    pc=H[h][1]; sc=sorted({(p+q)%12 for p in pc for q in(0,2)}); c=[m for m in range(lo,hi+1) if m%12 in sc][-int(beats*4):]
    for j,m in enumerate(c):
        for k,g in(('vlnS',1),('flS',2)): M.note(k,T(x)+(4-beats)*b+j*b/4,m,b*.24,v*(.6+.4*j/len(c)),gain=g,rel=.15)
def sI(s):
    hs=HI; brass(s,MI,hs,.95,2); tri3('vlaS',s,hs,.75,57,3,gain=2); tri3('vlnS',s,hs,.7,67,2,gain=1); desc(s+2,P("Eb6:4 | D6:4 | Db6:4 | Eb6:4 | F6:2 Eb6:2 | F6:4"),.75,-1); low(s,hs); perc3(s,hs,2); crash(s,2,-11); crash(s+4,2,-12); [gliss(s+x,2,2,50,98,hs[x],.7) for x in(1,3,5)]; sweep(s+1,'C',2); sweep(s+3,'Bb',2); sweep(s+5,'Ab',2); choir(s+2,hs[2:],.8); troll(s+6,8,N('F2'),-12); ccre(s+8,'4',-15); crash(s+7,1,-15)
def piano(s,mel,hs,v):
    t=0
    for m,d in mel:
        if m is not None: M.note('pno',T(s)+t*b+hum(.004),m,d*b*1.05,v,gain=5,rel=.5); d>=2 and M.note('pno',T(s)+t*b,m-12,d*b,v*.6,gain=2,rel=.5)
        t+=d
    for i,h in enumerate(hs):
        c=near(H[h][1],48,75)
        for j,q in enumerate((0,2,3,4,3,2,4,3)): M.note('pno',T(s+i)+j*b/2+hum(.004),c[min(q,len(c)-1)],b*1.6,v*(.62 if j%4==0 else .45),gain=1,rel=.7)
def drops(s,hs,v): # 電子音の しずく（跳ね返り つき）
    for i,h in enumerate(hs):
        c=near(H[h][1],79,101)
        for j,q in enumerate((0,3,1,4,2,5,3,1)):
            f=440*2**((c[q%len(c)]-69)/12); n=int(.55*SR); t=np.arange(n)/SR; y=np.sin(2*np.pi*f*t+1.6*np.exp(-t*16)*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*9)*np.minimum(1,t/.003)
            for e in range(4): p=.5+.4*(-1)**(j+e); M.synth('air',T(s+i)+(j/2+e*.75)*b,np.stack([y*np.sqrt(1-p),y*np.sqrt(p)],1)*v*.45**e)
def sS(s):
    hs=HS; piano(s,MS,hs,.62); arps(s,hs[:6],.42,-1); drops(s,hs[:7],.011); airy('air',s,hs,.011); pads('vln',s,hs[:6],70,86,.30,3,gain=-2); pads('vla',s+2,hs[2:],55,70,.36,3,gain=-1); pads('cb',s,hs,28,40,.4,1,gain=1); pads('vc',s,hs,41,53,.4,1,gain=0); choir(s+2,hs[2:],.42); line('hn',s+4,P("A3:2 E4:2 | B3:2 F#4:2 | Bb3:1 C4:1 Eb4:2 | F4:4"),.6,thick=3,gain=3); line('fl',s+2,P("R:4 | R:2 Ab5:1/3 C6:1/3 Eb6:1/3 Gb6:1"),.5)
    tri3('vlaS',s+6,hs[6:],.62,57,3,'222222323334',gain=1); perc3(s+7,hs[7:],1); troll(s+6,8,N('F2'),-11); ccre(s+8,'4',-11); sweep(s+7,'F7',3); gliss(s+7,1,3,48,98,'F7',.75); tree(s,'desc',-23); tri(s,[0]); tri(s+2,[0]); line('tp',s+7,P("%s A4:1 C5:1 F5:1"%t3('F4')),.8,thick=3,gain=3)
def low(s,hs,v=.75,g=2):
    for i,h in enumerate(hs):
        r=root(h)
        for q,d in((0,1.6),(2,.9),(3,.33),(3+1/3,.33),(3+2/3,.33)): M.note('vcS',T(s+i)+q*b+hum(),r+12,d*b,v*(1 if q==0 else .75),gain=g); M.note('cb',T(s+i)+q*b+hum(),r if r>=28 else r+12,d*b*.9,v*(1 if q==0 else .75),gain=g,rel=.12)
def answer(s,bars,hs,v,g=0): # 弦が のばす あいだに 金管が 三連で こたえる
    for x in bars:
        h=hs[x]; c=near(H[h][1],58,74); q=[(c[-3],1/3)]*3+[(c[-2],1),(None,1)]
        for k,z,gg in(('tp',0,3),('tp',-1,0),('hn',-2,3)):
            m=[(None if n is None else c[max(0,c.index(n)+z)],d) for n,d in q]; line(k,s+x,[(None,1)]+m,v,thick=2,gain=g+gg)
            for j in range(3): M.note(k+'S',T(s+x)+(1+j/3)*b,m[j][0],b*.25,v,gain=g-1)
def runs(s,hs,bars,v): # 木管の かざり
    for x in bars:
        c=near(H[hs[x]][1],74,98); [M.note('fl' if j==6 else 'flS',T(s+x)+(2+j/3)*b,c[min(j,len(c)-1)],b*(.3 if j<5 else .4),v,gain=2,rel=.15) for j in range(6)]
def sA(s): # 弦が 主題を 歌う
    hs=HA; m1,m2=cut0(MA,0,32),cut0(MA,32,64)
    strings(s,m1,.74,False,3.5); strings(s+8,m2,.86,True,3.5); line('vc',s,cut0(CA,0,32),.6,thick=2,gain=1); line('hn',s+8,cut0(CA,32,64),.68,thick=3,gain=2.5)
    tri3('vlaS',s,hs[:4],.46,55,2,'3..2..3..2.2',gain=0); tri3('vlaS',s+4,hs[4:8],.5,55,2,gain=0); tri3('vlaS',s+8,hs[8:12],.54,55,3,'4.23.24.2323',gain=1); tri3('vlaS',s+12,hs[12:],.6,57,3,'423423434434',gain=1); bass(s,hs[:4],.5,'pizz',gain=2); low(s+4,hs[4:],.62,1); perc3(s+4,hs[4:8],1); perc3(s+8,hs[8:],1); pads('hn',s,hs[:8],50,64,.42,3,gain=-1); pads('tb',s+8,hs[8:],44,58,.5,3,gain=0); pads('tu',s+8,hs[8:],31,43,.55,1,gain=1)
    answer(s,(1,7),hs,.55,-1); answer(s,(9,13),hs,.72,0); line('cl',s,P('R:4 | R:4 | R:2 F4:1 D4:1 | C4:2 F4:2 | R:4 | R:2 F4:1 A4:1'),.5,gain=2); line('fl',s+8,m2,.62,gain=2); line('ob',s+8,m2,.6,gain=1); runs(s,hs,(3,7,11),.5)
    crash(s,1,-15); crash(s+8,2,-14); ccre(s+8,'2',-17); gliss(s+7,2,2,50,96,'F',.65); choir(s+12,hs[12:],.6); harp(s,hs,.45,'wave',gain=0); troll(s+13,6,N('Bb2'),-15)
    line('tp',s+14,P("R:1 F4:1 Bb4:1 D5:1 | C5:2 Bb4:1 A4:1"),.6,thick=2,gain=1)
CA8=tr(CA,12)
def sB(s): # オーボエの 間奏
    hs=HB; line('ob',s,cut0(MB,0,32),.72,gain=8); line('ob',s+8,cut0(MB,32,48),.78,gain=8); arps(s,hs[:12],.38,-3); airy('air',s,hs[:12],.004)
    pads('vln',s+4,hs[4:12],69,81,.28,2,gain=-4); pads('vla',s,hs[:12],54,66,.34,3,gain=-3); pads('vc',s,hs[:12],43,55,.34,1,gain=-2); bass(s,hs[:12],.45,'pizz',gain=1)
    line('fl',s,P("R:4 | R:2 E5:1 G5:1 | R:4 | R:2 C#5:1 E5:1 | R:4 | R:2 A5:1 F#5:1 | R:4 | R:1 C#5:1 E5:1 G5:1"),.55,gain=2); line('fl',s+8,P("A5:4 | B5:2 G#5:2 | D6:2 Bb5:2 | F#5:2 A5:2"),.55,gain=1); line('hn',s+8,P("F#4:2 A4:2 | G#4:4 | G4:2 D4:2 | F#4:4"),.42,thick=2,gain=1); [tri(s+x,[0]) for x in(0,4,8)]
    line('cl',s+4,P("D4:2 E4:1 F#4:1 | A4:4 | G4:2 F#4:2 | E4:2 G4:2"),.5,gain=1)
    z=s+12; strings(z,cut0(MB,48,64),.7,False,2); line('ob',z,cut0(MB,48,64),.85,gain=5); line('fl',z,cut0(MB,48,64),.7,gain=2); pads('hn',z,hs[12:],53,67,.55,3,gain=1); pads('tb',z,hs[12:],43,58,.5,3,gain=0); pads('tu',z,hs[12:],31,43,.55,1,gain=1); bass(z,hs[12:],.6,'long',gain=2); tri3('vlaS',z,hs[12:],.55,55,2,'222223323334',gain=0); perc3(s+14,hs[14:],1); troll(s+14,8,N('F2'),-11); ccre(s+16,'4',-13); line('tp',s+14,P("R:2 %s F5:1 | %s C5:1 %s F5:1"%(t3('F4'),t3('F4'),t3('A4'))),.75,thick=2,gain=2); gliss(s+15,2,2,48,96,'F7',.65)
def sC(s):
    hs=HC; line('tb',s,tr(cut(MC,0,16),-12),.88,thick=3,gain=5); line('hn',s,cut(MC,0,16),.9,thick=4,gain=4); line('tu',s,tr(cut(MC,0,16),-24),.7,gain=2); brass(s+4,cut(MC,16,32),hs[4:],.92,.5); tri3('vlaS',s,hs,.72,55,3,'4.44.44.4434',gain=2); tri3('vlnS',s,hs,.68,62,2,'4.44.44.4434',gain=1); low(s,hs,.8,2.5); perc3(s,hs,2); crash(s,2,-13); crash(s+4,2,-13); choir(s,hs,.7)
    tp='R:3 %s | R:3 %s | R:3 %s | R:2 %s C5:1'%(t3('D5'),t3('C5'),t3('F5'),t3('G4')); line('tp',s,P(tp),.85,thick=3,gain=3); [sweep(s+x,hs[x],2) for x in(1,3,5)]; sweep(s+7,'G',3); troll(s+6.5,6,N('G2'),-10); ccre(s+8,'2',-12); gliss(s+7,1,3,50,100,'G7s',.75); snare(s+7,'....1122223344'+'44',-16)
def wide(s,hs,v,g): # ひろい 和音の 土台
    [tri3('vlaS',s+x,hs[x:x+4],.68,57,3,('423323423323','4.34.34.3434')[x//4%2],gain=1) for x in range(0,len(hs),4)]; low(s,hs,.85,3); pads('hn',s,hs,53,67,v*.8,3,gain=g); pads('tb',s,hs,43,58,v*.8,3,gain=g+1); pads('tu',s,hs,31,43,v*.85,1,gain=g+2.5); harp(s,hs,.65,'wave',gain=2)
def sA3(s): # 弦の 主題を 全員で 広げる
    hs=HA3; strings(s,tr(MA3,12) if 0 else MA3,.95,True,5.5); line('vln',s+8,cut0(MA3,32,64),.85,thick=3,gain=2); wide(s,hs,.8,0); line('fl',s,tr(cut0(MA3,0,8),12)+cut0(MA3,8,64),.8,thick=2,gain=3); line('ob',s,MA3,.8,thick=2,gain=2); line('hn',s,tr(CA,2),.85,thick=4,gain=4.5); line('tb',s+8,tr(cut0(CA,32,64),-10),.8,thick=2,gain=2)
    answer(s,(1,3,7,9,13),hs,.92,4); line('tp',s+4,tr(P('R:2 Bb4:1 G4:1 | A4:3 F4:1'),2),.8,thick=3,gain=3); line('tp',s+8,tr(cut0(MA3,32,64),-12),.92,thick=3,gain=4); perc3(s,hs[:8],2); perc3(s+8,hs[8:],3); choir(s,hs,.9); runs(s,hs,(1,3,5,9,11,13),.75)
    for x in(0,4,8,12,14): crash(s+x,2,-11 if x in(0,8,14) else -14)
    for x in(7,11,15): sweep(s+x,hs[x],2)
    M.note('bell',T(s),N('C5'),3,.8); M.note('bell',T(s+8),N('C5'),3,.8); ccre(s+8,'2',-15); ccre(s+16,'2',-14); troll(s+15,4,N('C3'),-13)
def sW(s): # 間奏の 歌を 弦と 木管の 全員で
    hs=HW; strings(s,MW,.9,True,5); line('fl',s,MW,.8,thick=2,gain=3); line('ob',s,tr(MW,-12),.8,thick=2,gain=2); line('vc',s,tr(MW,-24),.8,thick=2,gain=2); wide(s,hs,.72,-.5); answer(s,(3,),hs,.9,4); line('tp',s,P('R:4 | R:2 G4:1 B4:1 | R:4 | R:4 | F4:1 A4:1 C5:2 | G4:1 C5:1 E5:2'),.85,thick=3,gain=3); perc3(s,hs,2); crash(s,2,-12); crash(s+4,2,-14); choir(s,hs,.85); runs(s,hs,(1,3,5),.75); arps(s,hs,.45,0); ccre(s+8,'4',-13); troll(s+7,4,N('G2'),-12); sweep(s+7,'G',2)
    line('tp',s+6,P("R:2 %s A4:1 | %s B4:1 D5:1 F5:1"%(t3('F4'),t3('G4'))),.9,thick=3,gain=4)
def sCo(s):
    hs=HCo; brass(s,MCo,hs,.95,1.5); desc(s,P("Eb6:4 | F6:4 | G6:4 | E6:4 | Eb6:4 | F6:4 | Eb6:2 F6:2 | F6:4"),.8,1); tri3('vlaS',s,hs,.72,57,3,gain=2); low(s,hs,.8,2.5); perc3(s,hs,2); crash(s,2,-13); crash(s+2,2,-12); crash(s+4,1,-14); choir(s,hs,.85); [gliss(s+x,2,2,50,98,hs[x],.7) for x in(1,3,5)]; sweep(s+3,'C',3); sweep(s+7,'F7',3); arps(s+3,['C'],.6,2); troll(s+6,8,N('F2'),-11); ccre(s+8,'2',-13)
def sFin(s): # フィナーレ：主題を 倍の 長さで 歌いあげ、ファンファーレで しめる
    hs=HF; strings(s,cut0(MF,0,52),.95,True,5.5); line('fl',s,cut0(MF,0,52),.85,thick=2,gain=3); line('ob',s,tr(cut0(MF,0,52),-12),.8,thick=2,gain=1); line('hn',s,tr(cut0(MF,0,16),-12),.92,thick=4,gain=5.5); line('tb',s,tr(cut0(MF,0,16),-12),.85,thick=3,gain=3)
    brass(s+4,cut0(MF,16,32),hs[4:8],.95,2.5); brass(s+10,cut0(MF,40,56),hs[10:],1.0,3); h1=hs[:10]
    tri3('vlaS',s,hs[:12],.72,57,3,gain=2); tri3('vlnS',s+4,hs[4:8],.68,67,2,gain=1); low(s,hs[:12],.88,3); pads('tb',s,h1,43,58,.72,3,gain=1); pads('tu',s,h1,31,43,.8,1,gain=2.5); pads('hn',s+8,hs[8:10],53,69,.9,4,gain=3); choir(s,hs[:13],1.0); harp(s,hs[:10],.65,'wave',gain=2)
    line('tp',s,P("R:4 | R:4 | R:1 %s E5:1 G5:1 | R:4"%t3('C5')),.9,thick=3,gain=4); line('tp',s+8,P("R:1 %s Bb4:1 D5:1 | %s D5:1 F5:2"%(t3('F4'),t3('Bb4'))),.98,thick=4,gain=5.5); line('tp',s+8,P("R:1 %s F4:1 Bb4:1 | %s Bb4:1 D5:2"%(t3('D4'),t3('F4'))),.95,thick=3,gain=3)
    perc3(s,hs[:4],2); perc3(s+4,hs[4:8],3); perc3(s+8,hs[8:12],3)
    for x in(0,4,8,10,11,12): crash(s+x,2,-10 if x in(0,8,12) else -13)
    for x,z in((2,2),(3,2),(5,2),(7,3),(9,3)): sweep(s+x,hs[x],z)
    [gliss(s+x,2,2,48,98,hs[x],.75) for x in(1,3,9)]; [M.note('bell',T(s+x),N('Bb4'),3,.9) for x in(0,4,8,12)]; ccre(s+4,'2',-15); ccre(s+8,'4',-12); ccre(s+10,'2',-13); ccre(s+13,'4',-11)
    troll(s+7,4,N('F2'),-11); troll(s+12.02,3.9,N('Bb2'),-9); tri3('vlnS',s+12,['Bb'],.8,65,3,gain=2); tri3('vlaS',s+12,['Bb'],.8,57,3,gain=2); M.note('cb',T(s+12),N('Bb1'),4*b,.9,gain=4); M.note('vcS',T(s+12),N('Bb2'),b,.9,gain=4)
    z=s+13; [timp(z,j/3,N('F2'),-11,2) for j in range(3)]; timp(z,1,N('Bb2'),-7,2); bdrum(z,1,3,-9); crash(z,2,-9,1); snare(z,'4444',-13) if 0 else None
    for j in range(3):
        for k,ms in(('vlnS',('F5','D5')),('vlaS',('Bb4','F4')),('vcS',('F3','F2')),('tbS',('F3','D4'))): [M.note(k,T(z)+j*b/3,N(q),b*.3,.9,gain=3) for q in ms]
    for k,ms in(('vlnS',('Bb5','F5','D5')),('vlaS',('Bb4','D4')),('vcS',('Bb2','F3')),('cb',('Bb1',)),('tbS',('Bb2','F3','D4')),('tpS',('D5','F5','Bb5')),('hnS',('Bb3','D4','F4')),('tu',('Bb1',)),('flS',('Bb6','F6'))): [M.note(k,T(z)+b,N(q),b*.9,1.0,gain=4) for q in ms]
FN={'Fin':sFin,'I':sI,'S':sS,'A':sA,'B':sB,'C':sC,'A3':sA3,'W':sW,'Co':sCo}; SEAT['choir']=(0,.8,0)
tail=open('theme.py').read().split("if __name__=='__main__':")[1].replace("'theme.","'main6.").replace("DEP={'air':.5,'perc':.5}","DEP={'air':.5,'perc':.55,'choir':.8}")
for a_,c_ in (("    old=M.n; FN['A'](TOT); ","    old=M.n"),("LP=(T(LOOPB+2),T(TOT+2))","LP=(T(0),T(TOT))"),("(LP[1]+3)","(LP[1]+2.5)")):
    assert a_ in tail,a_; tail=tail.replace(a_,c_)
G_={'pno':1,'perc':3,'cb':3,'vcS':2.5,'tu':3,'tb':2,'tbS':2,'choir':0,'vln':-1,'vln2':-1,'vla':-1}
for a_,c_ in (("    y=dry+conv(","    np.savez('main6_st.npz',vln=M.st['vln'].mean(1)[::4],ob=M.st['ob'].mean(1)[::4],tp=M.st['tp'].mean(1)[::4])\n    y=dry+conv("),("        dry+=c*(1-.45*d)","        c=c*np.float32(10**(G_.get(k,0)/20))\n        if k in('tp','tb','hn','tu'): c=np.tanh(c*1.6)/1.6; c=eq(c,[(20,0),(1200,0),(2600,4),(6000,5),(12000,3),(20000,0)])\n        dry+=c*(1-.45*d)")):
    assert a_ in tail; tail=tail.replace(a_,c_)
exec('if 1:'+tail)
