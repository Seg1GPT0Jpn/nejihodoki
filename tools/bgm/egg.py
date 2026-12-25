# 「はじまりの そうげん」：最初の 銀河の 明るい 冒険の 曲。前奏 → はずむ 低音と 低い 金管の リフ → フルートの 主題 → 弦 → 金管 → ないしょの 間奏 → 全員の 主題 → 弦
import sys
full=open('main6.py').read(); pre=full.split("if 'clash' in sys.argv")[0]; post=full[full.index("exec(tools)"):full.index("FN={'Fin'")]
exec(pre)
HI_="Db Eb C7s C7s".split(); HG="F Eb/F Bb/F F F Eb/F Db Eb".split()
EH=dict(G=HG,A="F G/F F G/F Dm7 Am7 Bb C7s F G/F A7 Dm Bb Bbm F/C C7s".split(),B="Db Eb Fm7 Bb7 Db Eb F F7s Bb Am7 Gm7 C7s".split(),C="Ab Bb F F/A Bb C Db Eb".split(),D="Am Am/G F E Am Am/G Dm7 C7s".split())
EM=dict(G=P("F3:.5 R:.5 F3:.5 A3:.5 C4:1 A3:.5 C4:.5 | Eb4:1.5 D4:.5 Bb3:1 G3:1 | Bb3:.5 R:.5 Bb3:.5 D4:.5 F4:1 D4:.5 F4:.5 | C4:.5 Eb4:.5 C4:.5 A3:.5 F3:1 R:1 | F3:.5 R:.5 F3:.5 A3:.5 C4:1 F4:1 | Eb4:1 G4:1.5 F4:.5 Eb4:1 | Db4:.5 F4:.5 Ab4:2 F4:1 | G4:1.5 F4:.5 Eb4:1 C4:1"),
 A=P("C5:.5 F5:1 A5:.5 C6:1 A5:1 | B5:1.5 A5:.5 G5:2 | A5:.5 C6:1 A5:.5 F5:1 C5:1 | D5:3 R:1 | D5:.5 F5:1 A5:.5 C6:1 D6:1 | C6:1.5 G5:.5 E5:2 | F5:1 D5:.5 F5:.5 Bb5:1 A5:1 | G5:3 C5:1 | C5:.5 F5:1 A5:.5 C6:1 F6:1 | D6:1.5 B5:.5 G5:2 | C#6:1 A5:.5 C#6:.5 E6:1 C#6:1 | D6:2 A5:1 F5:1 | D6:1.5 C6:.5 Bb5:1 F5:1 | Db6:1.5 C6:.5 Bb5:1 F5:1 | C6:1 A5:.5 F5:.5 G5:1 A5:1 | Bb5:1 G5:1 C6:2"),
 B=P("Ab5:3 F5:1 | G5:1.5 F5:.5 Eb5:1 Bb5:1 | C6:3 Ab5:1 | Bb5:2 Ab5:1 F5:1 | Ab5:2 Db6:2 | Eb6:1.5 Db6:.5 Bb5:2 | C6:2 A5:2 | Eb6:2 C6:1 Bb5:1 | D6:3 Bb5:1 | C6:1 E6:1 C6:1 G5:1 | Bb5:1.5 C6:.5 D6:1 F6:1 | F6:1 C6:1 G5:1 Bb5:1"),
 C=P("C5:.5 Eb5:.5 Ab5:2 G5:.5 Ab5:.5 | Bb5:1 F5:1 D5:2 | C5:.5 F5:.5 A5:2 G5:.5 A5:.5 | C6:2 A5:1 F5:1 | D6:1.5 C6:.5 Bb5:1 D6:1 | C6:1.5 G5:.5 E5:1 G5:1 | F5:1 Ab5:1 Db6:2 | Bb5:1 Eb6:3"),
 D=P("E5:.5 R:.5 C5:.5 R:.5 A4:1 B4:.5 C5:.5 | E5:2 C5:1 A4:1 | A4:.5 C5:.5 F5:1 E5:1 C5:1 | B4:3 G#4:1 | A4:.5 R:.5 C5:.5 R:.5 E5:1 D5:.5 C5:.5 | G5:2 E5:1 C5:1 | F5:1 D5:1 A5:2 | G5:2 Bb5:1 C6:1"))
EK=P("A3:2 C4:2 | B3:2 D4:2 | C4:2 A3:2 | B3:2 G3:2 | A3:2 D4:2 | C4:2 E4:2 | D4:2 F4:2 | C4:1 F4:1 G4:2 | A4:2 F4:2 | G4:2 D4:2 | E4:2 C#4:2 | D4:2 F4:2 | F4:2 D4:2 | F4:2 Db4:2 | C4:2 F4:2 | G4:2 F4:2")
BK=P("F4:2 Ab4:2 | G4:2 Bb4:2 | Ab4:2 C5:2 | D5:2 Bb4:2 | F4:2 Ab4:2 | G4:2 Bb4:2 | A4:2 F4:2 | Bb4:2 C5:2 | D5:2 F4:2 | G4:2 E4:2 | D4:2 G4:2 | F4:2 C5:2")
for n in EM: assert abs(sum(d for _,d in EM[n])-4*len(EH[n]))<1e-6,(n,sum(d for _,d in EM[n]))
assert sum(d for _,d in EK)==64 and sum(d for _,d in BK)==48
if 'clash' in sys.argv:
    for n,(mel,hs) in {**{n:(EM[n],EH[n]) for n in EM},'K':(EK,EH['A']),'BK':(BK,EH['B'])}.items():
        t=0
        for m,d in mel:
            pc=H[hs[int(t//4+1e-6)]][1]
            if m is not None and d>=1 and m%12 not in pc and any((m-p)%12==1 for p in pc): print(n,'b%.2f'%(t/4+1),NM[m%12],hs[int(t//4+1e-6)])
            t+=d
    sys.exit()
exec(post)
BPM=152; b=60/BPM; bar=4*b; T=lambda x:T0+x*bar
SEAT['sb']=(0,.12,0); SEAT.setdefault('choir',(0,.8,0))
def sbass(s,hs,v,pat='R..R..O.R..F..O.',g=0): # はずむ 電子の 低音
    for i,h in enumerate(hs):
        r=root(h)+ (12 if root(h)<29 else 0); f5=r+7 if (r+7)%12 in H[h][1] else r+12
        for j,q in enumerate(pat):
            if q=='.': continue
            nx=1
            while j+nx<16 and pat[j+nx]=='.': nx+=1
            m={'R':r,'O':r+12,'F':f5}[q]; f=440*2**((m-69)/12); d=min(nx,2.6)*b/4*.82; n=int((d+.05)*SR); t=np.arange(n)/SR; e=np.minimum(1,t/.004)*np.clip((d+.05-t)/.05,0,1)*np.exp(-t*2.2)
            y=1.1*np.sin(2*np.pi*f*t)
            for k in range(2,15): y=y+np.sin(2*np.pi*f*k*t+k)*.62/k*np.exp(-t*(2.5+k*1.5))*(1.5 if k in(2,3) else 1)
            M.synth('sb',T(s+i)+j*b/4+hum(.002),np.stack([y*e]*2,1)*v*.10*10**(g/20)*(1 if j%8==0 else .82))
def pz(s,hs,v,pat='..x...x...x...x.',g=0): # 弦を はじく 裏打ち
    for i,h in enumerate(hs):
        c=near(H[h][1],57,79)
        for j,q in enumerate(pat):
            if q=='x': [M.note(k,T(s+i)+j*b/4+hum(.004),m,b*.5,v*(1 if j%8==2 else .85),gain=g+2) for k,m in(('vlaP',c[0]),('vlaP',c[1]),('vlnP',c[2]),('vlnP',c[-1]))]
def twk(s,mel,v,g=0): # 主題の 頭の 音に 鉄琴を ひとつぶ（小さく）
    t=0
    for m,d in mel:
        if m is not None and d>=1.5: M.note('gl',T(s)+t*b,m+12,b,v,gain=g-7,rel=.8); M.note('vib',T(s)+t*b,m,d*b,v,gain=g+2,rel=.6)
        t+=d
def ups(s,h,beats=1,v=.6,lo=72,hi=98): sweep(s,h,beats,lo,hi,v)
def eI(s): # ころがりこむ 前奏（3つずつの アクセント）
    F=P("Ab4:.5 Db5:.5 F5:.5 Bb4:.5 Eb5:.5 G5:.5 Db5:.5 F5:.5 | Ab5:.5 Eb5:.5 G5:.5 Bb5:1.5 Eb5:.5 G5:.5 | C6:1.5 Bb5:.5 G5:.5 F5:.5 G5:1 | C5:.5 F5:.5 G5:.5 Bb5:.5 C6:2"); line('tp',s,F,.9,thick=3,leg=False,gain=5); line('hn',s,tr(F,-12),.88,thick=3,leg=False,gain=4); line('tb',s+2,P("C3:.5 F3:.5 G3:.5 Bb3:.5 C4:2 | C3:1 G3:1 C4:2"),.85,thick=3,gain=4); strings(s+2,P("C6:4 | F5:.5 G5:.5 Bb5:.5 C6:.5 G6:2"),.8,True,3)
    [M.note(k,T(s)+j*b*1.5,m,b*.7,.85,gain=3) for j in range(5) for k,m in(('vlaS',N('F4') if j<3 else N('Eb4')),('vcS',N('Db3') if j<3 else N('Eb3')),('cb',N('Db2') if j<3 else N('Eb2')),('tbS',N('Ab3') if j<3 else N('G3')))]
    chug('vlaS',s+2,HI_[2:],.7,57,3,'4.234.234.234.33',gain=1); low_(s+2,HI_[2:],.8); crash(s,2,-12); crash(s+2,2,-13); [timp(s,j*1.5,N('Db3') if j<3 else N('Eb3'),-14,2) for j in range(5)]; troll(s+3,4,N('C3'),-13); gliss(s+1,2,2,50,98,'Eb',.7); ups(s+3,'C',2); snare(s+3,'2.2.2.2.33334444',-20); ccre(s+4,'1.5',-15)
def low_(s,hs,v,g=1): bass(s,hs,v,'drive',gain=g)
def eG(s): # リフ
    hs=EH['G']; m=EM['G']; line('tb',s,m,.82,thick=3,leg=False,gain=6); line('hn',s,m,.72,thick=2,leg=False,gain=3); line('fg',s,m,.7,leg=False,gain=2); line('tu',s+4,tr(cut0(m,16,32),-12),.6,leg=False,gain=2)
    sbass(s,hs,.95); pz(s,hs,.62); kit(s,hs,1); [ups(s+x,hs[x],1,.55) for x in(3,)]; line('fl',s+1,P("R:2 G5:.5 Bb5:.5 Eb6:1 | R:4 | R:2 C6:.5 A5:.5 F5:1"),.6,leg=False,gain=3); line('ob',s+1,P("R:2 G5:.5 Bb5:.5 Eb6:1 | R:4 | R:2 C6:.5 A5:.5 F5:1"),.5,leg=False,gain=1)
    chug('vlaS',s+4,hs[4:],.5,57,2,'3..23..23..2.323',gain=0); strings(s+6,P("F5:4 | G5:2 Bb5:2"),.6,False,1); line('tp',s+6,P("R:2 Ab4:.5 Db5:.5 F5:1 | R:2 Bb4:.5 Eb5:.5 G5:1"),.75,thick=2,leg=False,gain=3); gliss(s+7,2,2,50,98,'Eb',.6); crash(s,1,-16); ccre(s+8,'1.5',-19); tri(s+8,[0])
def eA(s): # フルートの 主題
    hs=EH['A']; m=EM['A']; line('fl',s,m,.78,thick=2,gain=7.5); line('ob',s+8,cut0(m,32,64),.6,gain=2); twk(s,m,.55); sbass(s,hs[:8],.85,'R.....O.R..F....'); sbass(s+8,hs[8:],.9); pz(s,hs[:8],.6); pz(s+8,hs[8:],.6,'..x..x....x..x..'); kit(s,hs[:8],1); kit(s+8,hs[8:],1)
    line('cl',s+1,P("R:2 D5:.5 B4:.5 G4:1 | R:4 | R:1 G4:.5 B4:.5 D5:.5 G5:.5 B5:1 | R:4 | R:2 E4:.5 G4:.5 C5:1 | R:4 | R:1 F4:.5 G4:.5 Bb4:1 R:1"),.6,leg=False,gain=3)
    pads('vla',s+4,hs[4:],55,69,.36,3,gain=-1); pads('vln',s+8,hs[8:],64,78,.36,3,gain=-2); line('hn',s+8,cut0(EK,32,64),.6,thick=2,gain=3); line('vc',s+4,cut0(EK,16,32),.55,gain=2); [M.note('harp',T(s+x)+(2+j/4)*b,near(H[hs[x]][1],60,96)[j],b,.6,gain=2) for x in(1,3,7,9,11) for j in range(8)]
    crash(s,1,-17); tri(s+4,[0,2]); ups(s+7,'C',1.5,.6); stab(s+12,hs[12:14],.6,((0,.6),(1.5,.6)),gain=1); snare(s+15,'....2.2.22333344',-21); ccre(s+16,'1.5',-17); gliss(s+15,2,2,50,98,'C7s',.65)
def eB(s,big=0): # 弦が 空へ ひろがる
    hs=EH['B']; m=EM['B']; strings(s,m,.8+.12*big,True,3+1.5*big); line('fl',s,m,.65,thick=1+big,gain=1+big); line('hn',s,BK,.72+.12*big,thick=3,gain=3+big); sbass(s,hs,.95,'R..R..O.R..R..O.' if not big else 'R.ORR.O.R.ORF.O.'); chug('vlaS',s,hs,.6+.08*big,55,3,'4.23.23.4.23.232',gain=0+big); kit(s,hs,1+big); harp(s,hs,.55,'wave',gain=1); pads('tb',s,hs,44,58,.5+.15*big,3,gain=-1+big); pads('tu',s,hs,31,43,.5+.15*big,1,gain=1)
    crash(s,2,-14); crash(s+8,2,-14); choir(s+(0 if big else 8),hs[0 if big else 8:],.6+.2*big); [ups(s+x,hs[x],1.5,.6) for x in(2,7)]; line('tp',s+6,P("R:1 A4:.5 C5:.5 F5:1 A5:1 | Bb5:1 C5:.5 Eb5:.5 F5:2"),.75,thick=2,leg=False,gain=3)
    if big:
        line('tp',s,P("R:1 F4:.5 Ab4:.5 Db5:1 F5:1 | Eb5:1 Bb4:.5 Eb5:.5 G5:2 | R:2 C5:.5 Eb5:.5 Ab5:1 | F5:2 D5:2"),.88,thick=3,leg=False,gain=5); line('tp',s+8,P("F5:1 D5:.5 F5:.5 Bb5:2 | G5:1 E5:.5 G5:.5 C6:1 E5:1 | D5:1 G5:1 Bb5:2 | F5:.5 F5:.5 G5:.5 Bb5:.5 C6:2"),.9,thick=3,leg=False,gain=5); [crash(s+x,2,-14) for x in(4,6)]; ccre(s+8,'2',-15)
    troll(s+11,4,N('C3'),-14); snare(s+11,'2.2.2.2.23233344',-20+big*2); gliss(s+11,2,2,50,98,'C7s',.65); ccre(s+12,'1.5',-16)
def eC(s): # 金管の 行進
    hs=EH['C']; m=EM['C']; brass(s,m,hs,.92,2.5); chug('vlaS',s,hs,.7,57,3,'4.23.24.4.23.244',gain=1); chug('vlnS',s,hs,.62,67,2,'4.23.24.4.23.244',gain=0); low_(s,hs,.78,2); sbass(s,hs,.7,'R...R...R...R...'); kit(s,hs,2); strings(s+4,P("F6:4 | E6:2 G6:2 | F6:4 | G6:4"),.75,True,1); [crash(s+x,2,-13) for x in(0,2,4,6)]; [ups(s+x,hs[x],2,.7) for x in(1,3,5)]; choir(s+4,hs[4:],.7); gliss(s+7,1,3,50,98,'Eb',.7); troll(s+6,8,N('Eb3'),-13)
def eD(s): # ないしょの 間奏
    hs=EH['D']; m=EM['D']; line('cl',s,cut0(m,0,16),.72,gain=8); line('ob',s+4,cut0(m,16,32),.7,gain=6); bass(s,hs,.55,'pizz',gain=3); pz(s,hs,.5,'..x...x...x...x.',-1); drops(s,hs[:7],.010); line('fg',s,P("A2:.5 R:.5 E3:.5 R:.5 A3:1 R:1 | R:4 | F2:.5 R:.5 C3:.5 R:.5 F3:1 R:1 | E3:1 B2:1 E2:2"),.6,leg=False,gain=3); line('vib',s+1,P("R:2 E5:.5 A5:.5 C6:1 | R:4 | R:1 G#5:.5 B5:.5 E6:2"),.5,leg=False,gain=2) if 0 else None
    [M.note('vib',T(s+x)+(2+j/2)*b,near(H[hs[x]][1],72,96)[j+1],b*1.5,.6,gain=4) for x in(1,3,5) for j in range(4)]; [tri(s+x,[1,3]) for x in range(0,6)]; pads('vla',s+4,hs[4:],55,69,.34,3,gain=-1); pads('vln',s+6,hs[6:],67,81,.45,3,gain=0); timp(s,0,N('A2'),-20,0); line('fl',s+5,P("R:1 C6:.5 E6:.5 G6:1 E6:1 | A6:2 F6:2 | F6:1 G6:1 Bb6:2"),.55,gain=1); snare(s+7,'1.1.1.1.22223344',-21); troll(s+7,4,N('C3'),-14); ccre(s+8,'2',-14); line('tp',s+7,P("C4:.5 F4:.5 G4:.5 Bb4:.5 C5:1 A4:1"),.75,thick=2,leg=False,gain=3); ups(s+7,'D',2,.7)
def eA2(s): # 全員の 主題（1つ 上の 調）
    hs=trh(EH['A'],2); m=tr(EM['A'],2); strings(s,m,.86,True,3.5); line('fl',s,cut0(m,0,32),.75,thick=2,gain=3); line('ob',s,cut0(m,0,32),.65,gain=1); line('hn',s,tr(EK,2),.82,thick=3,gain=4.5); brass(s+8,tr(cut0(m,32,64),-12),hs[8:],.85,0,full=0); sbass(s,hs[:8],.95); sbass(s+8,hs[8:],.95,'R.ORR.O.R.ORF.O.'); chug('vlaS',s,hs,.58,57,2,'4.2.3.2.4.2.3.23',gain=0); kit(s,hs[:8],2); kit(s+8,hs[8:],2); pads('tb',s,hs,45,59,.58,3,gain=0); pads('tu',s,hs,31,43,.6,1,gain=2); harp(s,hs,.5,'wave',gain=1); twk(s,m,.5,-1); choir(s+8,hs[8:],.75)
    line('tp',s+1,P("R:2 D5:.5 E5:.5 A5:1 | R:4 | R:1 C#5:.5 E5:.5 A5:2 | R:4 | R:2 B4:.5 D5:.5 F#5:1 | R:4 | R:1 A4:.5 D5:.5 E5:1 G5:1"),.82,thick=3,leg=False,gain=4); [crash(s+x,2,-13) for x in(0,8,12)]; [ups(s+x,hs[x],1.5,.7) for x in(3,7,11)]; ccre(s+8,'1.5',-17); snare(s+15,'....2.2.33334444',-19); gliss(s+15,2,2,50,98,'D7s',.7); troll(s+15,4,N('D3'),-14)
FORM=[('I',4,eI),('G',8,eG),('A',16,eA),('B',12,eB),('C',8,eC),('D',8,eD),('A2',16,eA2),('B2',12,lambda s:eB(s,1))]; TOT=sum(f[1] for f in FORM); LOOPB=4
import time,wave,json
if __name__=='__main__':
    t0=time.time(); M=Mix((TOT+8)*bar+4); marks={}; pos=0
    for n,l,f in FORM:
        if n=='G': st=rng.bit_generator.state
        marks[n]=T(pos); f(pos); print(n,pos,'%.0fs'%(time.time()-t0),flush=True); pos+=l
    rng.bit_generator.state=st; eG(TOT); LP=(T(LOOPB+2),T(TOT+2))
    tail=full[full.index("tail=open"):full.index("exec('if 1:'+tail)")].replace("main6","egg"); exec(tail); body=tail[tail.index("    ir=hall()"):]; G_.update(sb=0,fl=1,perc=2); exec('if 1:\n'+body)
