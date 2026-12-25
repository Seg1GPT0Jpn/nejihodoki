# 「序曲」：タイトル画面の 曲。金管の 短い ファンファーレ → ピアノと ハープと 電子の しずく（星空）→ 弦と オーボエ → くり返し
import sys
full=open('main6.py').read(); pre=full.split("if 'clash' in sys.argv")[0]; post=full[full.index("exec(tools)"):full.index("FN={'Fin'")]
exec(pre); Q['9']=[0,2,4,7]
OI=P("%s Bb4:1 D5:1 F5:1 | G5:3 E5:1 | %s Gb5:1 Bb5:2 | C6:4"%(t3('F4'),t3('Db5'))); OHI="Bb C/Bb Gb Ab".split()
OA=P("D5:1.5 C5:.5 D5:1 F5:1 | E5:3 C5:1 | D5:1 F5:1 Bb5:2 | G5:3 E5:1 | Bb5:1.5 Ab5:.5 Bb5:1 Db6:1 | C6:3 Ab5:1 | Bb5:2 G5:1 Eb5:1 | F5:4"); OHA="Bb9 C/Bb Bb9 C/Bb Gb9 Ab/Gb F7s F".split()
OB=P("G5:1 Bb5:1 D6:2 | C6:2 A5:1 F5:1 | F5:1 A5:1 C6:2 | Bb5:3 A5:1 | G5:1 Eb5:1 Bb5:2 | C6:2 Bb5:2 | Bb5:2 Db6:2 | Eb6:2 Db6:2"); OHB="Eb9 F/Eb Dm7 Gm7 Cm7 F7s Gb9 Ab7s".split()
OC=tr(cut0(OA,0,24),3)+P("Db6:2 Bb5:1 Gb5:1 | C6:3 Ab5:1"); OHC=trh(OHA[:6],3)+['Gb9','Ab']
OAL=dict(Fan=(OI,OHI),A=(OA,OHA),B=(OB,OHB),C=(OC,OHC))
for n,(m,h) in OAL.items(): assert abs(sum(d for _,d in m)-4*len(h))<1e-6,n
if 'clash' in sys.argv:
    for n,(mel,hs) in OAL.items():
        t=0
        for m,d in mel:
            pc=H[hs[int(t//4+1e-6)]][1]
            if m is not None and d>=1 and m%12 not in pc and any((m-p)%12==1 for p in pc): print(n,'b%.1f'%(t/4+1),NM[m%12],hs[int(t//4+1e-6)])
            t+=d
    sys.exit()
exec(post)
F_B=138; S_B=72; T00=T0
def tempo(bpm,org): # 場面ごとに 速さを 変える
    global b,bar,T; b=60/bpm; bar=4*b; T=lambda x:org+x*bar
FEND=T00+4*240/F_B; SBAR=240/S_B
def fan():
    tempo(F_B,T00); hs=OHI; s=0; brass(s,OI,hs,.95,2.5); tri3('vlaS',s,hs[:3],.75,57,3,gain=2); tri3('vlnS',s,hs[:3],.7,67,2,gain=1); low(s,hs[:3],.85,2.5); perc3(s,hs[:3],2); crash(s,2,-11); crash(3,2,-11); sweep(1,'C',2); sweep(2,'Gb',3); gliss(1,2,2,50,98,'C',.7); troll(3,3.5,N('Ab2'),-11); strings(2,P("Db6:4 | Eb6:4"),.8,True,2); choir(2,hs[2:],.85); pads('cb',3,hs[3:],28,40,.7,1,gain=2); pads('vla',3,hs[3:],55,70,.6,3,gain=1); gliss(3,1,3,50,100,'Ab',.6); tree(3.4,'desc',-20)
def har(s,hs,v,g=0): # ハープの 分散和音（16分・星の またたき）
    pt=(0,2,4,5,7,5,4,2,1,3,5,6,8,6,5,3)
    for i,h in enumerate(hs):
        c=near(H[h][1],46,92)
        for j,q in enumerate(pt): M.note('harp',T(s+i)+j*b/4+hum(.005),c[min(q+(1 if i%2 else 0),len(c)-1)],b*1.6,v*(1 if j%8==0 else .72),gain=g+2,rel=1.2)
def pmel(s,mel,v,g=5):
    t=0
    for m,d in mel:
        if m is not None:
            M.note('pno',T(s)+t*b+hum(.006),m,d*b*1.1,v*(1 if t%2==0 else .88),gain=g,rel=.8)
            if d>=1.5: M.note('pno',T(s)+t*b+.012,m-12,d*b*1.1,v*.55,gain=g-3,rel=.8)
        t+=d
def pch(s,hs,v): # ピアノの 左手
    for i,h in enumerate(hs):
        r=root(h)+12; c=near(H[h][1],50,66); [M.note('pno',T(s+i)+k*b/2+hum(.006),n,b*3,v*w_,gain=1,rel=1.) for k,(n,w_) in enumerate(((r,.8),(r+7 if (r+7)%12 in H[h][1] else c[0],.55),(c[1],.6),(c[-1],.6)))]
def bed(s,hs,v,n=3,lo=58):
    pads('vla',s,hs,lo-3,lo+12,v,n,gain=-1); pads('vln',s,hs,lo+12,lo+26,v*.85,n,gain=-2); pads('vc',s,hs,41,53,v,1,gain=0); pads('cb',s,hs,28,40,v,1,gain=1)
def sl(s0,only=None):
    tempo(S_B,FEND+s0*SBAR)
    if only in(None,'A'):
        hs=OHA; pmel(0,OA,.62); pch(0,hs,.55); har(0,hs,.38,-3); drops(0,hs,.011); airy('air',0,hs,.012); pads('cb',0,hs,28,40,.32,1,gain=0); pads('vla',2,hs[2:],55,70,.28,3,gain=-3); pads('vln',4,hs[4:],70,84,.26,3,gain=-3); choir(4,hs[4:],.38); [tri(x,[0]) for x in(0,2,4)]
        line('hn',6,P("Bb3:2 C4:2 | A3:1 C4:1 F4:2"),.45,thick=2,gain=2); line('cl',3,P("R:2 G4:1 C5:1"),.4,gain=1); tree(7.4,'asc',-27)
    if only is None:
        hs=OHB; z=8; line('ob',z,cut0(OB,0,16),.7,gain=6); strings(z+4,cut0(OB,16,32),.62,False,2.5); line('ob',z+4,cut0(OB,16,32),.6,gain=2); line('fl',z,P("R:4 | R:2 C5:1 D5:1 | R:4 | R:2 D5:1 F5:1"),.5,gain=2); line('hn',z,P("Bb3:2 G3:2 | A3:2 C4:2 | D4:2 A3:2 | G3:2 D4:2 | Eb4:2 G4:2 | F4:2 C4:2 | Db4:2 Gb4:2 | Ab4:4"),.5,thick=3,gain=2)
        har(z,hs,.45,-1); bed(z,hs,.4); drops(z,hs[:4],.007); airy('air',z,hs,.007); choir(z+4,hs[4:],.5); gliss(z+7,2,2,50,98,'Ab7s',.5); ccre(z+8,'4',-20); troll(z+7,4,N('Ab2'),-19)
        hs=OHC; z=16; strings(z,cut0(OC,0,24),.72,True,3.5); line('fl',z,cut0(OC,0,16),.6,thick=2,gain=2); pmel(z,OC,.6,3); bed(z,hs,.45); har(z,hs,.5,0); choir(z,hs,.62); line('hn',z,P("Ab3:2 F4:2 | G4:4 | Ab4:2 F4:2 | G4:2 Bb4:2 | E4:2 C#4:2 | D#4:2 F#4:2"),.62,thick=3,gain=3); drops(z,hs,.010); airy('air',z,hs,.010); crash(z,0,-19); pads('tb',z+4,hs[4:6],43,58,.42,3,gain=0); line('ob',z+6,cut0(OC,24,32),.55,gain=3); [M.note('gl',T(z+x),n,b*2,.3,gain=-6) for x,n in((0,N('F6')),(4,N('E6')))]; tree(z+7.3,'desc',-25)
SEAT.setdefault('choir',(0,.8,0)); import time,wave,json
if __name__=='__main__':
    t0=time.time(); M=Mix(FEND+33*SBAR+6); fan(); st=rng.bit_generator.state; sl(0); rng.bit_generator.state=st; sl(24,'A')
    LP=(FEND+4*SBAR,FEND+28*SBAR); tail=full[full.index("tail=open"):full.index("exec('if 1:'+tail)")].replace("'main6.","'over.").replace("main6_st","over_st")
    exec(tail); body=tail[tail.index("    ir=hall()"):].replace("(LP[1]+3)","(LP[1]+3)").replace("10**(-17.5/20)","10**(-19.5/20)")
    G_.update(pno=2,choir=1); marks={'Fan':T00,'A':FEND,'B':FEND+8*SBAR,'C':FEND+16*SBAR}; BPM=S_B; exec('if 1:\n'+body)
