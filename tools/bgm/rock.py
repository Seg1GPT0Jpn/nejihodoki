# 「いわの とりで」：とりでの 銀河の 行進。低い弦の 足音と 小太鼓 → 低い金管の 主題（ミの フリジア属） → 弦が ひらける（ハ長調） → うかぶ 高み（イの リディア） → しのび足 → 全員の 主題
import sys
eg=open('egg.py').read()
full=open('main6.py').read(); pre=full.split("if 'clash' in sys.argv")[0]; post=full[full.index("exec(tools)"):full.index("FN={'Fin'")]
exec(pre)
RH=dict(A="E F/E E Dm/E F G/F E E E F/E E G Am F Bb E".split(),B="C F/C C Bb F C/E Dm7 E".split(),C="A B/A A B/A F G Am B7".split(),D="E E F E Dm Am Bb B7".split())
RM=dict(A=P("E4:1.5 F4:.5 G#4:1 B4:1 | C5:1.5 B4:.5 A4:1 F4:1 | G#4:3 R:.5 B4:.5 | A4:1 F4:1 D4:2 | C5:1.5 D5:.5 C5:1 A4:1 | B4:1 D5:1.5 C5:.5 B4:1 | G#4:1 B4:1 E5:2 | E4:.5 E4:.5 F4:.5 G#4:.5 B4:2 | E4:1.5 F4:.5 G#4:1 B4:1 | C5:1.5 D5:.5 F5:2 | E5:1 D5:.5 C5:.5 B4:2 | D5:1.5 B4:.5 G4:1 D5:1 | C5:1 E5:2 D5:.5 C5:.5 | A4:1 C5:1 F5:2 | D5:1 F5:1.5 E5:.5 D5:1 | E5:3 B4:1"),
 B=P("G4:1 C5:1 E5:2 | F5:1.5 E5:.5 C5:2 | E5:1 G5:2 E5:1 | F5:1 D5:1 Bb4:2 | A4:1 C5:1 F5:1 A5:1 | G5:3 E5:1 | F5:1.5 E5:.5 D5:1 A5:1 | G#5:2 B5:1 E5:1"),
 C=P("E5:1.5 D#5:.5 C#5:1 E5:1 | F#5:3 D#5:1 | E5:1 A5:1 C#6:2 | B5:1.5 A5:.5 F#5:2 | A5:1 C6:2 A5:1 | B5:1 D6:2 B5:1 | C6:1 B5:.5 A5:.5 E5:2 | D#5:1 F#5:1 B5:2"),
 D=P("B4:.5 R:.5 G#4:.5 R:.5 E4:1 F4:.5 G#4:.5 | B4:2 R:2 | C5:.5 R:.5 A4:.5 R:.5 F4:1 A4:.5 C5:.5 | B4:2 G#4:2 | A4:1 D5:1.5 C5:.5 A4:1 | C5:2 E5:1 A4:1 | Bb4:1 D5:1 F5:2 | F#5:1 D#5:1 B4:2"))
AK=P("G#5:2 B5:2 | A5:2 C6:2 | B5:4 | A5:2 F5:2 | A5:2 C6:2 | B5:2 D6:2 | B5:2 G#5:2 | B5:2 E6:2 | G#5:2 B5:2 | C6:2 A5:2 | G#5:2 B5:2 | B5:2 D6:2 | C6:2 A5:2 | A5:2 C6:2 | Bb5:2 D6:2 | B5:2 E6:1 G#5:1")
BK=P("E4:2 G4:2 | A4:2 F4:2 | G4:2 C5:2 | Bb4:2 D5:2 | C5:2 A4:2 | C5:2 G4:2 | A4:2 F4:2 | E4:2 G#4:2")
EM=RM
for n in RM: assert abs(sum(d for _,d in RM[n])-4*len(RH[n]))<1e-6,(n,sum(d for _,d in RM[n]))
assert sum(d for _,d in AK)==64 and sum(d for _,d in BK)==32
if 'clash' in sys.argv:
    for n,(mel,hs) in {**{n:(RM[n],RH[n]) for n in RM},'AK':(AK,RH['A']),'BK':(BK,RH['B'])}.items():
        t=0
        for m,d in mel:
            pc=H[hs[int(t//4+1e-6)]][1]
            if m is not None and d>=1 and m%12 not in pc and any((m-p)%12==1 for p in pc): print(n,'b%.2f'%(t/4+1),NM[m%12],hs[int(t//4+1e-6)])
            t+=d
    a=[];t=0
    for m,d in RM['A']: a.append((t,t+d,m)); t+=d
    t=0
    for m,d in AK:
        for x,y,q in a:
            if q is not None and min(y,t+d)-max(x,t)>=1 and (m-q)%12 in(1,11): print('A/AK b%.2f'%(max(x,t)/4+1),NM[q%12],NM[m%12])
        t+=d
    sys.exit()
exec(post)
BPM=144; b=60/BPM; bar=4*b; T=lambda x:T0+x*bar
exec(eg[eg.index("SEAT['sb']"):eg.index("def eI(s)")])
def feet(s,hs,v,g=0,lv=1): # 足音：低い弦と ファゴットの 重い 刻み（自作の 型。4小節目だけ 半音で すべりこむ）
    for i,h in enumerate(hs):
        r=root(h); r=r+12 if r<28 else r; pt=((0,1.3,0,1),(1.5,.4,0,.7),(2,.8,0,.9),(3,.4,1 if (r+1)%12 in (5,) or i%4==3 else 0,.75),(3.5,.4,0,.8))
        for q,d,o,a in pt:
            for k,m,gg in(('cb',r+o,2),('vcS',r+12+o,3),*((('tbS',r+12+o,-2),) if lv>1 else ())): M.note(k,T(s+i)+q*b+hum(.004),m,d*b,v*a,gain=g+gg,rel=.12)
def march(s,hs,lv): # 小太鼓の 行進と ティンパニ
    for i,h in enumerate(hs):
        x=s+i; r=root(h); snare(x,('3.112.1.3.112.12','3.112.1.3.2.1122')[i%2] if i%4<3 else '3.112.1.22223344',-25+lv*2.5); timp(x,0,r,-18+lv*1.5,min(2,lv)); timp(x,2,r+7 if (r+7)%12 in H[h][1] else r,-20+lv*1.5,1)
        if lv>1: timp(x,3.5,r,-20,1); bdrum(x,0,2,-17); bdrum(x,2,1,-19)
        elif lv: bdrum(x,0,1,-19)
def anvil(s,bars,g=-24): # 鉄を うつ 音（管鐘と 鉄琴の 短い 重ね）
    for x,q in bars: M.note('bell',T(s+x)+q*b,64,b*.35,.8,gain=g+20,rel=.25); M.note('gl',T(s+x)+q*b,88,b*.2,.8,gain=g+13,rel=.2)
def rI(s):
    hs=['E','E','E','F/E']; feet(s,hs,.8,1); [timp(s+x,0,N('E3'),-16,1) for x in range(4)]; snare(s,'................',-24); snare(s+1,'............2.12',-23); snare(s+2,'3.112.1.3.112.12',-24); snare(s+3,'3.112.1.22223344',-21); line('fg',s+2,P("E2:1.5 F2:.5 G#2:2 | F2:1 E2:3"),.7,leg=False,gain=4) if 0 else None
    chug('vlaS',s+2,hs[2:],.55,52,2,'4..23..24..23.23',gain=0); line('hn',s+2,P("R:2 B3:.5 B3:.5 C4:.5 E4:.5 | F4:3 R:1"),.7,thick=2,leg=False,gain=2); troll(s+3,4,N('E3'),-14); ccre(s+4,'1.5',-17); anvil(s,((1,2),(3,0)))
def rA(s): # 低い 金管と ファゴットの 主題
    hs=RH['A']; m=RM['A']; feet(s,hs,.78,1); march(s,hs[:8],1); march(s+8,hs[8:],1)
    a=tr(cut0(m,0,32),-12); line('tb',s,a,.82,thick=3,leg=False,gain=7); line('fg',s,a,.75,leg=False,gain=4); line('hn',s,a,.7,thick=2,leg=False,gain=3); line('cl',s,a,.6,gain=1)
    c=cut0(m,32,64); line('hn',s+8,c,.86,thick=3,leg=False,gain=7); line('vla',s+8,c,.75,thick=2,gain=3); line('tb',s+8,tr(c,-12),.75,thick=2,leg=False,gain=3); line('ob',s+8,c,.6,gain=1)
    chug('vlaS',s,hs[:8],.52,52,2,'4..23..24..23.23',gain=0); chug('vlnS',s+8,hs[8:],.55,64,2,'4..23..24..23.23',gain=0); chug('vlaS',s+8,hs[8:],.55,55,2,'4..23..24..23.23',gain=0); sbass(s+8,hs[8:],.6,'R.....R.R.....F.')
    for x in(2,6): M.note('flS',T(s+x)+2*b,83,b*.3,.7,gain=3); line('ob',s+x,P("R:2 B5:.5 C6:.5 B5:.5 G#5:.5"),.62,leg=False,gain=3); line('fl',s+x,P("R:2 B5:.5 C6:.5 B5:.5 G#5:.5"),.7,leg=False,gain=4)
    line('tp',s+7,P("R:2 B4:.5 B4:.5 C5:.5 E5:.5"),.72,thick=2,leg=False,gain=2); line('tp',s+10,P("R:2 G#4:.5 B4:.5 E5:1 | R:4 | R:1 A4:.5 C5:.5 E5:2 | R:4 | R:2 Bb4:.5 D5:.5 F5:1 | G#4:.5 G#4:.5 B4:.5 E5:.5 G#5:2"),.78,thick=3,leg=False,gain=4)
    crash(s,1,-16); crash(s+8,2,-15); anvil(s,((0,2),(2,2),(4,2),(6,2))); ccre(s+8,'1.5',-18); troll(s+15,4,N('E3'),-14); gliss(s+15,2,2,50,98,'E',.6); ccre(s+16,'2',-15)
def rB(s,big=0): # ひらける：弦と ホルン
    hs=RH['B']; m=RM['B']; strings(s,m,.84+.1*big,True,3.5+big); line('fl',s,tr(m,12) if big else m,.65,thick=2,gain=1); line('hn',s,BK,.8+.1*big,thick=3,gain=4+big); feet(s,hs,.72,0,1+big); march(s,hs,1+big); chug('vlaS',s,hs,.6,55,3,'4.23.23.4.23.232',gain=0); pads('tb',s,hs,44,58,.55+.15*big,3,gain=0); pads('tu',s,hs,31,43,.6,1,gain=1); harp(s,hs,.5,'wave',gain=1); sbass(s,hs,.7,'R...R...R...R.F.'); choir(s+(0 if big else 4),hs[0 if big else 4:],.6+.15*big)
    line('tp',s+1,P("R:2 A4:.5 C5:.5 F5:1 | R:4 | R:2 D5:.5 F5:.5 Bb5:1 | R:4 | R:2 C5:.5 E5:.5 G5:1 | R:4 | E5:.5 E5:.5 G#5:.5 B5:.5 E5:2"),.8,thick=3,leg=False,gain=3+big); [crash(s+x,2,-14) for x in((0,4) if not big else (0,2,4,6))]; ups(s+3,'Bb',1.5,.6); ups(s+7,'E',2,.7); ccre(s+8,'1.5',-17); troll(s+7,4,N('E3'),-15)
def rC(s,big=0): # うかぶ 高み：リディアの 光
    hs=RH['C']; m=RM['C']; line('fl',s,m,.8,thick=2,gain=5); strings(s,m,.72+.16*big,True,1.5+2*big); line('ob',s,tr(m,-12),.6,gain=2); arps_=near; chug('vlnS',s,hs,.5+.1*big,69,3,'3.2.3.2.3.2.3.22',gain=-1); harp(s,hs,.55,'wave',gain=2); airy('air',s,hs,.010); pads('vla',s,hs,57,71,.45,3,gain=0); bass(s,hs,.65,'long',gain=2); pads('tb',s+4,hs[4:],45,59,.6+.1*big,3,gain=1); pads('tu',s+4,hs[4:],31,43,.6,1,gain=1); choir(s,hs,.6+.15*big); tri(s,[0]); [tri(s+x,[0,2]) for x in(1,2,3)]
    line('hn',s,P("C#4:2 E4:2 | D#4:2 F#4:2 | E4:4 | F#4:2 B4:2 | C5:4 | D5:4 | C5:2 A4:2 | A4:2 F#4:2"),.7+.12*big,thick=3,gain=3); [timp(s+x,0,root(hs[x]),-19,1) for x in range(8)]
    if big: march(s,hs,2); sbass(s,hs,.7,'R...R...R...R...'); brass(s+4,tr(cut0(m,16,32),0),hs[4:],.86,0,full=0); [crash(s+x,2,-14) for x in(0,4,6)]
    else: [snare(s+x,'2..1..2.2..12.12',-27) for x in range(4,7)]; crash(s,1,-18)
    line('tp',s+7,P("B4:.5 B4:.5 D#5:.5 F#5:.5 B5:2"),.82,thick=3,leg=False,gain=4); ups(s+3,'B',1.5,.6); snare(s+7,'2.2.2.2.22333344',-21); troll(s+7,4,N('B2'),-13); ccre(s+8,'2',-15); gliss(s+7,2,2,50,98,'B7',.65)
def rD(s): # しのび足
    hs=RH['D']; m=RM['D']; line('cl',s,cut0(m,0,16),.74,gain=8); line('ob',s+4,cut0(m,16,32),.7,gain=6); line('fg',s,P("E3:.5 R:1.5 F3:.5 R:.5 E3:1 | R:2 G#3:.5 F3:.5 E3:1 | F3:.5 R:1.5 C3:.5 R:.5 F3:1 | E3:1 F3:.5 G#3:.5 B3:2"),.65,leg=False,gain=5); bass(s,hs,.58,'pizz',gain=3); pz(s,hs,.5,'....x.......x...',-1); drops(s,hs,.010); anvil(s,((1,2),(3,3),(5,2)),-27); [snare(s+x,'1..1..1.1..1..11',-27) for x in range(6)]; [timp(s+x,0,root(hs[x]),-21,0) for x in range(8)]
    pads('vla',s+4,hs[4:],55,69,.38,3,gain=0); pads('vln',s+6,hs[6:],67,81,.45,3,gain=0); line('hn',s+6,P("D4:2 F4:2 | F#4:2 A4:2"),.6,thick=2,gain=3); line('tp',s+7,P("R:1 B4:.5 B4:.5 D#5:.5 F#5:.5 A5:1"),.78,thick=3,leg=False,gain=3); snare(s+6,'1.1.1.1.2.2.2.2.',-24); snare(s+7,'2.2.2.2.33334444',-20); troll(s+6,8,N('B2'),-12); ccre(s+8,'2',-13); ups(s+7,'B',2,.75)
def rA2(s): # 全員の 主題
    hs=RH['A']; m=RM['A']; brass(s,m,hs,.92,2); feet(s,hs,.85,1,2); march(s,hs,2); strings(s,AK,.82,True,2.5); line('fl',s,AK,.7,thick=2,gain=2); chug('vlaS',s,hs,.65,52,3,'4..23..24..23.23',gain=1); chug('vlnS',s+8,hs[8:],.6,64,2,'4.234.234.234.23',gain=0); sbass(s,hs,.8,'R..R..R.R..R..F.'); choir(s+8,hs[8:],.75); anvil(s,[(x,2) for x in range(0,16,2)],-22); [crash(s+x,2,-13) for x in(0,4,8,12)]; [ups(s+x,hs[x],1.5,.7) for x in(3,7,11)]
    stab(s+14,hs[14:15],.8,gain=2); gliss(s+15,2,2,50,98,'E',.7); troll(s+15,4,N('E3'),-13); ccre(s+8,'1.5',-16); ccre(s+16,'1.5',-15)
FORM=[('I',4,rI),('A',16,rA),('B',8,rB),('C',8,rC),('D',8,rD),('A2',16,rA2),('B2',8,lambda s:rB(s,1)),('C2',8,lambda s:rC(s,1))]; TOT=sum(f[1] for f in FORM); LOOPB=4
import time,wave,json
if __name__=='__main__':
    t0=time.time(); M=Mix((TOT+8)*bar+4); marks={}; pos=0
    for n,l,f in FORM:
        if n=='A': st=rng.bit_generator.state
        marks[n]=T(pos); f(pos); print(n,pos,'%.0fs'%(time.time()-t0),flush=True); pos+=l
    rng.bit_generator.state=st; rA(TOT); LP=(T(LOOPB+2),T(TOT+2))
    tail=full[full.index("tail=open"):full.index("exec('if 1:'+tail)")].replace("main6","rock"); exec(tail); body=tail[tail.index("    ir=hall()"):]; G_.update(sb=-1,fl=1,perc=2); exec('if 1:\n'+body)
