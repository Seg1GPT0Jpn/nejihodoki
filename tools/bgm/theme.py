import sys,numpy as np,bank as B,glob
from orch import *
BPM=138; b=60/BPM; bar=4*b
N=lambda s:12*(int(s[-1])+1)+{'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[s[0]]+s.count('#')-s[1:].count('b')
def P(txt): # "A3:1.5 D4:.5 | ..." （C4＝まん中のド）
    o=[]
    for w in txt.replace('|',' ').split(): a,d=w.split(':'); o.append((None if a=='R' else N(a),float(d)))
    return o
# ===== 作曲（ぜんぶ オリジナル）=====
A ="A3:1.5 D4:.5 F#4:2 | E4:1 F#4:1 A4:2 | G#4:3 F#4:1 | E4:3 B3:1 | D4:1 B4:2 A4:1 | A4:1.5 G4:.5 E4:2 | F#4:1 D4:1 F#4:1 B4:1 | C5:3 G4:1 | "
A+="A3:1.5 D4:.5 F#4:2 | E4:1 F#4:1 A4:1 D5:1 | C#5:1 B4:2 G#4:1 | Bb4:3 A4:1 | B4:2 D5:1 E5:1 | C#5:2 A4:2 | G4:1 A4:1 B4:1 D5:1 | E5:2 C#5:2"
Bm="C5:1.5 D5:.5 C5:1 F5:1 | E5:1.5 D5:.5 C5:2 | A4:1.5 C5:.5 D5:2 | D5:3 Bb4:1 | C5:1.5 D5:.5 C5:1 A5:1 | G5:1 F5:1 D5:2 | Bb4:1 C5:1 D5:1 F5:1 | G5:2 E5:1 C5:1 | "
Bm+="F5:1.5 Eb5:.5 Db5:2 | Eb5:1 C5:1 Ab4:2 | Db5:1.5 Eb5:.5 F5:2 | Db5:2 Bb4:1 C#5:1 | D5:2 F#5:1 E5:1 | G5:2 E5:1 D5:1 | E5:3 D5:1 | E5:4"
Cm="F4:1.5 Bb4:.5 D5:2 | G4:1.5 C5:.5 E5:2 | A4:1.5 D5:.5 F#5:2 | E5:1 D5:1 A4:2 | F5:2 D5:1 Bb4:1 | E5:2 C5:1 G4:1 | A4:1 D5:1 E5:1 G5:1 | E5:4"
Co="F5:1.5 D5:.5 Bb4:2 | G5:1.5 E5:.5 C5:2 | F#5:4 | R:4"
CA1="F#3:2 A3:2 | A3:2 F#3:2 | B3:4 | G#3:2 E3:2 | B3:2 D4:2 | C#4:2 A3:2 | B3:2 D4:2 | E4:2 C4:2 | F#4:2 D4:2 | A3:2 F#4:2 | E4:2 B3:2 | D4:2 G4:2 | G4:2 B3:2 | A3:2 F#4:2 | E4:2 G4:2 | C#4:2 E4:2"
#            和音（低音, 構成音）
H={'D':('D',[2,6,9]),'E/D':('D',[4,8,11]),'G':('G',[7,11,2]),'A':('A',[9,1,4]),'Bm':('B',[11,2,6]),'C':('C',[0,4,7]),'Gm/D':('D',[7,10,2]),'F#m':('F#',[6,9,1]),'Em7':('E',[4,7,11,2]),'Asus':('A',[9,2,4]),'A7':('A',[9,1,4,7]),
 'F':('F',[5,9,0]),'C/E':('E',[0,4,7]),'Dm':('D',[2,5,9]),'Bb':('Bb',[10,2,5]),'F/A':('A',[5,9,0]),'Gm7':('G',[7,10,2,5]),'C7':('C',[0,4,7,10]),'Db':('Db',[1,5,8]),'Ab/C':('C',[8,0,3]),'Bbm':('Bb',[10,1,5]),'Gb':('Gb',[6,10,1]),'Bm7':('B',[11,2,6,9]),'D/A':('A',[2,6,9])}
HA="D D E/D E/D G A Bm C D D E/D Gm/D G F#m Em7 A7".split(); HB="F C/E Dm Bb F/A Bb Gm7 C7 Db Ab/C Bbm Gb Bm7 Em7 Asus A7".split(); HC="Bb C D D Bb C Asus A7".split(); HCo="Bb C D D".split()
FORM=[('I',8,"D D E/D E/D G Gm/D D Asus".split()),('A',16,HA),('A2',16,HA),('B',16,HB),('C',8,HC),('A3',16,HA),('Co',4,HCo)]
LOOPB=8; TOT=sum(f[1] for f in FORM); LOOPLEN=TOT-LOOPB
M=Mix((TOT+LOOPLEN*0+6)*bar+1); T0=.15; T=lambda x:T0+x*bar
hum=lambda s=.007:float(np.clip(rng.normal(0,s),-.016,.016))
def line(k,start,mel,v,up=0,thick=1,leg=True,gain=0,arc=.12,**kw):
    t=0; prev=False; tot=sum(d for _,d in mel)
    for i,(m,d) in enumerate(mel):
        if m is not None:
            ph=(t%16)/16; vv=v*(1-arc+arc*2*np.sin(np.pi*min(1,ph*1.15)))+(.03 if t%4==0 else 0); h=hum()
            for c in range(thick): M.note(k,T(start)+t*b+h+c*.013,m+up,d*b*(1.02 if leg else .8),float(np.clip(vv,.05,1)),leg=prev and leg,det=(c*9-4 if thick>1 else 0),alt=c,gain=gain-(3.2 if thick>1 else 0),swell=.10 if d>=2 else 0,**kw)
        prev=m is not None; t+=d
def near(pc,lo,hi): return [m for m in range(lo,hi+1) if m%12 in pc]
def pads(k,start,hs,lo,hi,v,nv=3,gain=0,**kw): # 声部を なめらかに つなぐ
    cur=None
    for i,h in enumerate(hs):
        pc=H[h][1]; c=near(pc,lo,hi)
        if cur is None: ch=c[len(c)//2-nv//2:][:nv]
        else:
            ch=[]; 
            for m in cur: 
                o=sorted((x for x in c if x not in ch),key=lambda x:abs(x-m)); ch.append(o[0])
        ch=sorted(ch); same=cur is not None
        for j,m in enumerate(ch):
            M.note(k,T(start+i)+hum(),m,bar*1.03,v,leg=same,gain=gain,pan=None,swell=.08,**kw)
        cur=ch
def bass(start,hs,v,style,gain=0):
    for i,h in enumerate(hs):
        r=N(H[h][0]+'2'); r=r-12 if r>45 else r; nx=N(H[hs[(i+1)%len(hs)]][0]+'2')
        if style=='long':
            M.note('cb',T(start+i),r if r>=28 else r+12,bar*1.0,v,leg=i>0,gain=gain); M.note('vc',T(start+i)+hum(),r+12,bar*1.0,v*.8,leg=i>0,gain=gain-4)
        elif style=='pizz':
            for q,m in((0,r),(2,r+7 if (r+7)%12 in H[h][1] else r+12)): M.note('cbP',T(start+i)+q*b+hum(),m if m>=28 else m+12,b*1.2,v,gain=gain+1); M.note('vcP',T(start+i)+q*b+hum(),m+12,b,v*.8,gain=gain-3)
        else:
            for q,d,m,a in((0,1.4,r,1),(1.5,.5,r+12,.7),(2,.9,r,.85),(3,.5,r+7 if (r+7)%12 in H[h][1] else r,.7),(3.5,.5,r+12,.75)):
                M.note('vcS',T(start+i)+q*b+hum(),m+12,d*b,v*a,gain=gain); M.note('cb',T(start+i)+q*b+hum(),m if m>=28 else m+12,d*b*.9,v*a,gain=gain,rel=.12)
def ost(k,start,hs,v,lo,pat=(0,2,1,2,3,2,1,2),div=.5,gain=0,acc=.25,pan=None):
    for i,h in enumerate(hs):
        c=near(H[h][1],lo,lo+26); n=int(4/div)
        for s in range(n):
            m=c[pat[s%len(pat)]]; a=1 if s%(n//4)==0 else (1-acc)
            M.note(k,T(start+i)+s*div*b+hum(.004),m,div*b*.9,v*a,gain=gain,rel=.18,pan=pan)
def harp(start,hs,v,mode='up',gain=0):
    for i,h in enumerate(hs):
        c=near(H[h][1],43,88); seq=c[:8]+c[8:0:-1] if mode=='wave' else c[:9]
        n=16 if mode=='wave' else 8
        for s in range(min(n,len(seq)) if mode!='wave' else 16): M.note('harp',T(start+i)+s*(.25 if mode=='wave' else .25)*b+hum(.003),seq[s%len(seq)],b*1.5,v*(1 if s%4==0 else .7),gain=gain,rel=.8)
def tw(start,hs,v,gain=0,seed=1): # きらきら（鉄琴・ビブラフォン）
    r=np.random.default_rng(seed)
    for i,h in enumerate(hs):
        c=near(H[h][1],84,103)
        for s in (1,2.5,3.25) if i%2 else (.5,1.75,3): M.note('gl',T(start+i)+s*b,int(r.choice(c)),b,v*r.uniform(.7,1),gain=gain,rel=1.2,pan=float(r.uniform(-.7,.7)))
S=lambda p:B.load(sorted(glob.glob(p,recursive=True))[0])
Vp=B.V+'Percussion/'; Id=B.C; Me=B.L+'VCSL/Membranophones/Struck Membranophones/'
# ===== 打楽器 =====
def g1(p): return [B.load(f) for f in sorted(glob.glob(p,recursive=True))]
def pitch(x): # ティンパニの いちばん強い 低い音
    s=x[:,:].mean(1); a=int(np.abs(s).argmax())+int(.04*SR); s=s[a:a+SR]; n=1<<18; sp=np.abs(np.fft.rfft(s*np.hanning(len(s)),n)); lo,hi=int(60*n/SR),int(230*n/SR); return 69+12*np.log2((lo+sp[lo:hi].argmax())*SR/n/440)
TIM={i:[g1(Me+'Timpani 1/Hit/Timpani%d_Hit_v%d*'%(i,v)) for v in(2,3,4)] for i in range(1,6)}
TP={1:41.5,2:46.8,3:49.5,4:52.4,5:54.6} # 実測（基音。倍音の方が 強い太鼓が あるので 手で確かめた）
TR={i:g1(Me+'Timpani 1/Roll/Timpani%d_Roll_*'%i)[-1] for i in TIM}
SN=[g1(Me+'Snare Drum, Modern 1/Snare2_HitSN_v%d_*'%v) for v in(3,5,6,7,9)]; SR_=g1(Me+'Snare Drum, Modern 1/Snare2_rollSN_v4*')[0]
BD=[g1(Me+'Bass Drum 1/*v%d*'%v) for v in(2,3,5,7)]
CR=[g1(Id+'Clash Cymbals 1/*%s*'%d) for d in('mp','mf','ff')]; CC={s:g1(Id+'Suspended Cymbal 1/*cresc_%ss*'%s)[0] for s in('1.5','2','4')}; SC=g1(Id+'Suspended Cymbal 1/*hit_pp1*')[0]
MT={k:g1(Id+'Mark Trees/Legacy/windchimes_%s1.wav'%k)[0] for k in('asc','slowAsc','desc')}; TG=g1(Id+'Triangles/Triangle1_Hit_v2*'); TGm=g1(Id+'Triangles/Triangle1_HitM_v1*')
def timp(x,beat,m,g=-13,v=1): # m に近い太鼓を 少しだけ 張り替える
    m=min((m+12*k for k in(-1,0,1,2)),key=lambda q:min(abs(q-p) for p in TP.values())+abs(q-45)*.05); i=min(TP,key=lambda i:abs(TP[i]-m)); s=TIM[i][v]; s=s[int(rng.integers(len(s)))]
    M.raw('perc',T(x)+beat*b+hum(.003),interp(s,2**((m-TP[i])/12),int(3.2*SR)),g,pan=-.1,fi=.001,fo=1.2)
def troll(x,beats,m,g=-15):
    i=min(TP,key=lambda i:abs((TP[i]-m+6)%12-6)); d=(m-TP[i]+6)%12-6; y=interp(TR[i],2**(d/12),int(beats*b*SR)); e=np.linspace(.15,1,len(y))**1.6; M.raw('perc',T(x),y*e[:,None].astype(np.float32),g,pan=-.1,fo=.12)
def snare(x,pat,g=-19):
    for i,c in enumerate(pat):
        if c=='.': continue
        k=int(c); M.raw('perc',T(x)+i*b/4+hum(.003),SN[k][int(rng.integers(2))],g-(4-k)*4.2,pan=.12,fi=.001,fo=.1)
def bdrum(x,beat,k=2,g=-13): M.raw('perc',T(x)+beat*b,BD[k][int(rng.integers(2))],g-(3-k)*3,pan=.05,fi=.001)
def crash(x,k=1,g=-17,beat=0): M.raw('perc',T(x)+beat*b,CR[k][0],g,pan=.2,fi=.001,dur=4.5,fo=1.5)
def ccre(x,s='2',g=-19): # x 小節の頭に ちょうど 着く
    y=CC[s]; e=np.abs(y).max(1); e=np.convolve(e,np.ones(2000)/2000,'same'); pk=int(e.argmax()); M.raw('perc',T(x)-pk/SR,y[:pk+int(.5*SR)],g,pan=.15,fo=.45)
def tree(x,k='asc',g=-24): M.raw('perc',T(x),MT[k],g,pan=-.35,fo=1.2)
def tri(x,bs,g=-29):
    for q in bs: M.raw('perc',T(x)+q*b+hum(.003),TG[int(rng.integers(len(TG)))],g,pan=.35,fi=.001,dur=1.6,fo=.8)
root=lambda h:N(H[h][0]+'2')
def airy(k,start,hs,v): # 電子の うすい光：宇宙らしさ（オーケストラの奥に 小さく）
    for i,h in enumerate(hs):
        n=int((bar+1.2)*SR); t=np.arange(n)/SR; y=np.zeros((n,2)); e=np.minimum(1,t/.7)*np.minimum(1,(bar+1.2-t)/1.2)
        for m in near(H[h][1],62,80):
            f=440*2**((m-69)/12)
            for c,dt in((0,-.0016),(1,.0016)):
                ph=2*np.pi*f*(1+dt)*t; y[:,c]+=np.sin(ph+.5*np.sin(2*np.pi*.21*t+m))+.22*np.sin(2*ph)+.09*np.sin(3*ph)
        M.synth(k,T(start+i),(y*e[:,None]*v).astype(np.float32))
# ===== 編曲 =====
def secI(s):
    hs=FORM[0][2]; airy('air',s,hs,.0042); harp(s,hs,.5,'wave',gain=1); pads('vln',s,hs,69,84,.30,2,gain=-4); pads('vla',s+2,hs[2:],57,72,.34,2,gain=-2); bass(s+2,hs[2:],.35,'long',gain=-1)
    line('hn',s,P("R:4 | A3:1.5 D4:.5 F#4:2 | E4:4 | R:1 B3:1 E4:1 G#4:1 | B4:3 A4:1 | Bb4:3 G4:1"),.42); line('fl',s,P("R:2 A5:.5 D6:.5 F#6:1 | R:4 | R:2 B5:.5 E6:.5 G#6:1"),.45,gain=-2)
    line('hn',s+6,P("A4:4 | A4:4"),.6,thick=2); line('tp',s+6,P("R:2 D4:.5 E4:.5 F#4:1 | G4:2 E4:1 C#5:1"),.62); tw(s,hs[:6],.55,seed=3)
    ost('vlnS',s+6,hs[6:],.55,62); troll(s+6.5,6,N('A2')); snare(s+7,'..1.1.112.223344'[:16],-21); ccre(s+8,'4',-15); tree(s+3.5,'asc'); tri(s,[0]); tri(s+2,[0]); tri(s+4,[0]); timp(s+6,0,N('D3'),-14)
def rhythm(s,hs,lv,style='drive'):
    for i,h in enumerate(hs):
        r=root(h); x=s+i; timp(x,0,r,-19+lv*2,1+(lv>1)); 
        if i%2: timp(x,3.5,r,-23+lv*2,0)
        if lv>=1: snare(x,('3..12.1.3..1211.' if i%4<3 else '3..12.113.112233'),-27+lv*3); bdrum(x,0,2,-19+lv*2)
        if lv>=2: bdrum(x,2,1,-19+lv)
        if i%8==7: snare(x,'3..12.1122223344',-24+lv*2)
        if lv>=1: tri(x,[1,3] if i%2 else [1,2.5,3],-31)
def secA(s,second):
    hs=HA; mel=P(A); assert abs(sum(d for _,d in mel)-64)<1e-6,sum(d for _,d in mel)
    if not second:
        line('hn',s,mel,.66,thick=2,gain=2.5); line('vla',s,mel,.5,gain=-2); line('ob',s+8,P(' | '.join(A.split('|')[8:])),.5,up=0,gain=1); ost('vlnS',s,hs,.52,66,gain=1.5); ost('vlaS',s,hs,.4,57,(0,1,2,1,0,1,2,1),gain=-2); bass(s,hs,.55,'drive'); pads('cl',s,hs,57,71,.4,2,gain=-4); pads('fg',s,hs,48,60,.4,1,gain=-4)
        for i,(x,t) in enumerate(((3,"R:1 B5:.25 C#6:.25 D6:.25 E6:.25 F#6:.5 G#6:.5 B6:1"),(7,"R:1 G5:.25 A5:.25 B5:.25 C6:.25 D6:.5 E6:.5 G6:1"),(11,"R:1 G5:.25 A5:.25 Bb5:.25 C6:.25 D6:.5 E6:.5 G6:1"))): line('fl',s+x,P(t),.62,gain=0); line('gl',s+x,P(t),.4,up=0,gain=-2)
        rhythm(s,hs,0); crash(s,1,-18); ccre(s+8,'1.5',-24); tw(s,hs,.4,gain=-3,seed=5); line('tp',s+14,P("R:4 | R:1 E4:.5 E4:.5 G4:1 A4:1"),.55); ccre(s+16,'2',-18); snare(s+15,'1.1.1122',-22)
    else:
        line('vln',s,mel,.74,up=12,thick=2,gain=3.5); line('vln2',s,mel,.66,up=0,gain=0); line('fl',s,mel,.7,up=12,gain=-2); line('hn',s,P(CA1),.58,thick=2,gain=1); line('vc',s,P(CA1),.6,gain=0)
        ost('vlaS',s,hs,.55,57,gain=0); ost('harp',s,hs,.5,60,(0,1,2,3,4,3,2,1),gain=-1); bass(s,hs,.66,'drive',gain=1); pads('fg',s,hs,48,60,.5,1,gain=-3); pads('tb',s,hs,48,62,.34,2,gain=-4); rhythm(s,hs,1); crash(s,1,-16); crash(s+8,0,-20); ccre(s+8,'2',-22); tw(s,hs,.45,gain=-3,seed=9)
        for x,t in((3,"R:2 E4:.5 E4:.5 G#4:1"),(7,"R:1 C4:.5 E4:.5 G4:1 C5:1"),(11,"R:2 D4:.5 G4:.5 Bb4:1"),(15,"R:1 A4:.5 A4:.5 C#5:1 E5:1")): line('tp',s+x,P(t),.6,leg=False)
def secB(s):
    hs=HB; mel=P(Bm); assert abs(sum(d for _,d in mel)-64)<1e-6; m1=[]; t=0
    a=[];c=[]
    for m,d in mel: (a if t<32 else c).append((m,d)); t+=d
    line('ob',s,a,.62,gain=3); line('fl',s+4,P("R:4 | R:2 F5:.5 G5:.5 A5:1 | R:4 | R:1 E6:1 D6:1 C6:1"),.5,gain=-1); line('vc',s,P("R:4 | R:4 | F4:2 E4:2 | D4:4 | C4:4 | D4:2 F4:2 | Bb3:4 | C4:2 E4:2"),.45,gain=-1)
    harp(s,hs[:8],.55,'wave',gain=1.5); bass(s,hs[:8],.55,'pizz',gain=1); pads('vln',s,hs[:8],64,79,.28,3,gain=-4); pads('vla',s,hs[:8],55,69,.3,2,gain=-4); airy('air',s,hs[:12],.0035); tw(s,hs[:8],.6,gain=-1,seed=21)
    ost('mar',s,hs[:8],.45,64,(0,2,1,3,2,4,3,1),gain=-3)
    s2=s+8; line('vln',s2,c,.6,thick=2,gain=2.5); line('cl',s2,c,.55,gain=-1); line('vln',s2+4,[x for x in c if 0] or P("F6:2 F6:1 Bb5:1 | Bb5:2 Bb5:1 C#6:1 | D6:2 F#6:1 E6:1 | G6:2 E6:1 D6:1"),.5,gain=-3)
    line('hn',s2,P("F3:2 Ab3:2 | Ab3:2 Eb4:2 | F4:2 Db4:2 | Gb3:2 Bb3:2 | B3:2 F#4:2 | E4:2 G4:2 | D4:2 E4:2 | C#4:2 E4:2"),.5,thick=2,gain=.5); pads('vla',s2,hs[8:],55,70,.45,2,gain=-2); bass(s2,hs[8:],.55,'long',gain=1); harp(s2,hs[8:],.6,'wave',gain=1)
    ost('vlnS',s2+4,hs[12:],.5,64,gain=-2); troll(s2+7,4,N('A2'),-14); ccre(s2,'1.5',-24); ccre(s2+8,'2',-17); tree(s-.0,'desc',-27); tree(s2-1,'asc',-25); tri(s2,[0]); tri(s2+2,[0]); snare(s2+7,'........11223344',-22)
    for i,h in enumerate(hs[8:]): timp(s2+i,0,root(h),-20,0)
def secC(s):
    hs=HC; mel=P(Cm); assert abs(sum(d for _,d in mel)-32)<1e-6
    line('tp',s,mel,.72,thick=2,gain=2.5); line('vln',s,mel,.72,up=12,thick=2,gain=2); line('hn',s,P("D4:2 F4:2 | E4:2 G4:2 | F#4:2 A4:2 | A4:2 F#4:2 | D4:2 F4:2 | G4:2 E4:2 | D4:2 E4:2 | C#4:2 E4:2"),.68,thick=2,gain=1)
    ost('vlaS',s,hs,.62,57); ost('vlnS',s,hs,.6,67,gain=-1); bass(s,hs,.72,'drive',gain=1.5); pads('tb',s,hs,46,62,.52,3,gain=-2); pads('tu',s,hs,34,46,.5,1,gain=-2); rhythm(s,hs,2); crash(s,1,-16); crash(s+4,1,-17); ccre(s+8,'2',-15); troll(s+7,4,N('A2'),-12)
    line('fl',s+3,P("A5:.25 B5:.25 C#6:.25 D6:.25 E6:.25 F#6:.25 G6:.25 A6:.25 D7:2"),.6,gain=-1); tw(s,hs,.5,gain=-2,seed=31)
def secA3(s):
    hs=HA; mel=P(A); line('vln',s,mel,.86,up=12,thick=3,gain=4.5); line('tp',s,mel,.68,thick=1,gain=1); line('fl',s,mel,.8,up=12,gain=-1); line('ob',s,mel,.7,up=0,gain=-1); line('hn',s,P(CA1),.76,thick=2,gain=2.5); line('vc',s,P(CA1),.72,gain=1); line('tb',s,P(CA1),.5,gain=-2)
    ost('vlaS',s,hs,.68,57,gain=1); ost('vlnS',s,hs,.55,69,gain=-2); ost('harp',s,hs,.6,60,(0,1,2,3,4,3,2,1)); bass(s,hs,.8,'drive',gain=2); pads('tb',s,hs,46,60,.5,2,gain=-3); pads('tu',s,hs,34,46,.55,1,gain=-1); rhythm(s,hs,2); tw(s,hs,.6,gain=-1,seed=41)
    for x in(0,4,8,12): crash(s+x,2 if x in(0,8) else 1,-14 if x in(0,8) else -17)
    ccre(s+8,'2',-18); ccre(s+16,'2',-17); tree(s+7,'asc',-25); M.note('bell',T(s),N('D5'),3,.7); M.note('bell',T(s+8),N('D5'),3,.7)
def secCo(s):
    hs=HCo; line('vln',s,P(Co),.8,up=12,thick=2,gain=2.5); line('tp',s,P(Co),.72,thick=2,gain=2); line('hn',s,P("D4:2 F4:2 | E4:2 G4:2 | A4:4 | A4:2 F#4:1 E4:1"),.7,thick=2,gain=1.5); bass(s,hs,.75,'drive',gain=1.5); pads('tb',s,hs,46,62,.55,3,gain=-1); ost('vlaS',s,hs,.6,57); ost('vlnS',s+2,hs[2:],.5,66,gain=-1); rhythm(s,hs[:3],2); crash(s+2,2,-15); harp(s+2,hs[2:],.7,'wave',gain=2); tree(s+2.5,'asc',-24)
    line('fl',s+3,P("A5:.25 B5:.25 D6:.25 E6:.25 F#6:.25 A6:.25 B6:.25 D7:.25"),.55); snare(s+3,'1.112.1122223344',-21); timp(s+3,0,N('D3'),-15); timp(s+3,2,N('A2'),-15); ccre(s+4,'1.5',-18)
FN={'I':secI,'A':lambda s:secA(s,0),'A2':lambda s:secA(s,1),'B':secB,'C':secC,'A3':secA3,'Co':secCo}
if __name__=='__main__':
    import time,wave,json; t0=time.time(); pos=0; st=None; marks={}
    for n,l,_ in FORM:
        if n=='A': st=rng.bit_generator.state
        marks[n]=T(pos); FN[n](pos); print(n,pos,'%.0fs'%(time.time()-t0),flush=True); pos+=l
    # 継ぎ目：A の頭を もう一度 同じ乱数で 弾いて、そこへ 戻る（残響も そのまま つながる）
    rng.bit_generator.state=st; keep={k:v for k,v in M.st.items()}; lim=T(TOT+4)
    old=M.n; FN['A'](TOT); 
    LP=(T(LOOPB+2),T(TOT+2)); print('timpani',{i:round(float(p),2) for i,p in TP.items()})
    ir=hall(); dry=np.zeros((M.n,2),np.float32); wet=np.zeros_like(dry); stat={}
    DEP={'air':.5,'perc':.5}
    for k,x in M.st.items():
        d=DEP.get(k) or SEAT[k][1]; c=eq(x,[(20,-30),(45,-3),(80,0),(20000,0)]) if k not in('cb','cbP','vc','vcS','vcP','tu','perc','fg') else eq(x,[(20,-24),(32,-4),(50,0),(20000,0)])
        if k in('vln','vln2','vla','vc'): c=eq(c,[(20,0),(250,-1),(1500,0),(3200,-1),(6000,1),(12000,1.5),(20000,0)])
        dry+=c*(1-.45*d); wet+=c*(.30+.42*d); a=x[int(LP[0]*SR):int(LP[1]*SR)]; stat[k]=round(float(20*np.log10(np.sqrt((a**2).mean())+1e-9)),1)
    y=dry+conv(wet,ir)*.62; y=eq(y,[(20,-6),(35,0),(120,0),(300,-1.2),(1000,0),(4000,.8),(9000,1.8),(16000,1.5),(20000,0)])
    a=y[int(LP[0]*SR):int(LP[1]*SR)]; y*=10**(-17.5/20)/np.sqrt((a**2).mean()); y,gr=limit(np.tanh(y*1.0/1.25)*1.25)
    y=y[:int((LP[1]+3)*SR)]; print('levels',stat); print('limit max %.1f dB'%gr,'loop',LP,'len %.1f'%(len(y)/SR))
    w=wave.open('theme.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes()); w.close()
    json.dump(dict(loop=LP,marks=marks,bpm=BPM,t0=T0),open('theme.json','w')); print('done %.0fs'%(time.time()-t0))
