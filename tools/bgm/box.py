# 「ねむりぼしの うた」：オルゴール ひとつの かなしい 子守唄。2まわり目の 途中から 弱い 弦と チェロが よりそう
import sys
full=open('main6.py').read(); pre=full.split("if 'clash' in sys.argv")[0]; post=full[full.index("exec(tools)"):full.index("FN={'Fin'")]
exec(pre)
XH=dict(A="Am Em/G F C/E Dm7 Am E7s E7 Am Em/G F C/E Dm7 E7 Am Am".split(),B="F G Em Am Dm7 G C E7 F Fm C/E A7 Dm7 E7 Am E7".split())
XM=dict(A=P("E5:1.5 D5:.5 C5:1 B4:1 | B4:1 G4:1 E5:2 | A4:1 C5:1 E5:1.5 D5:.5 | C5:1 G4:3 | F5:1.5 E5:.5 D5:1 C5:1 | E5:1 C5:1 A4:2 | B4:1 D5:1 E5:1 A4:1 | G#4:3 R:1 | E5:1.5 D5:.5 C5:1 E5:1 | G5:2 E5:1 B4:1 | C5:1 F5:1 A5:1.5 G5:.5 | E5:3 C5:1 | D5:1 F5:1 A5:1 F5:1 | E5:1 B4:1 D5:1 G#4:1 | A4:3 R:1 | R:4"),
 B=P("A5:1.5 G5:.5 F5:1 C5:1 | B4:1 D5:1 G5:2 | G5:1.5 F5:.5 E5:1 B4:1 | C5:1 E5:1 A5:2 | A5:1 F5:1 D5:1 F5:1 | G5:1.5 F5:.5 D5:2 | E5:3 G5:1 | G#5:2 B5:1 D5:1 | C6:2 A5:1 F5:1 | C6:1 Ab5:2 F5:1 | G5:2 E5:1 C5:1 | C#5:1 E5:1 G5:2 | F5:2 D5:1 A4:1 | B4:1 E5:1 G#5:1 B5:1 | A5:2 E5:1 C5:1 | B4:3 R:1"))
EM=XM; EH=XH
for n in XM: assert abs(sum(d for _,d in XM[n])-4*len(XH[n]))<1e-6,(n,sum(d for _,d in XM[n]))
def clash(KM,bt):
    for n,(mel,hs) in KM.items():
        t=0
        for m,d in mel:
            pc=H[hs[int(t//bt+1e-6)]][1]
            if m is not None and d>=1 and m%12 not in pc and any((m-p)%12==1 for p in pc): print(n,'b%.2f'%(t/bt+1),NM[m%12],hs[int(t//bt+1e-6)])
            t+=d
if 'clash' in sys.argv: clash({n:(XM[n],XH[n]) for n in XM},4); sys.exit()
exec(post)
BPM=72; b=60/BPM; bar=4*b; T=lambda x:T0+x*bar; SEAT.setdefault('choir',(0,.8,0)); SEAT['mbx']=(0,.18,0)
def tine(t0,m,v,pan=0): # オルゴールの 歯 1本（自作の 合成音）：はじく 音＋のびる 芯＋ずれた 倍音
    f=440*2**((m-69)/12); n=int(3.2*SR); t=np.arange(n)/SR; dc=1.15*(f/600)**.55; y=np.sin(2*np.pi*f*t)*np.exp(-t*dc)+.30*np.sin(2*np.pi*f*1.003*t)*np.exp(-t*dc*.8)+.20*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*dc*3.5)+.10*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*dc*9)+.05*np.sin(2*np.pi*f*8.93*t)*np.exp(-t*60)
    y*=np.minimum(1,t/.0012)*np.clip((3.2-t)/.4,0,1); g=v*(.6+.4*v)*.085; M.synth('mbx',t0,(np.stack([y*np.sqrt(.5-pan*.5),y*np.sqrt(.5+pan*.5)],1)*g*1.4).astype(np.float32))
def tune(s,mel,v,up=12):
    t=0
    for m,d in mel:
        if m is not None: tine(T(s)+t*b+hum(.008),m+up,v,.12); d>=1.5 and tine(T(s)+t*b+.012,m,v*.45,.1)
        t+=d
def comb(s,hs,v,thin=0): # 伴奏も オルゴールの 歯
    for i,h in enumerate(hs):
        c=near(H[h][1],57,79); r=root(h)+24
        for j,q in enumerate((None,1,2,3,2,4,3,1)):
            if thin and j in(5,7): continue
            tine(T(s+i)+j*b/2+hum(.008),r if q is None else c[min(q,len(c)-1)],v*(1 if j==0 else .72 if j==4 else .55),-.18+.05*j)
def xA(s,first=1): hs=XH['A']; tune(s,XM['A'],.78); comb(s,hs,.5,1); airy('air',s+8,hs[8:],.006)
def xB(s):
    hs=XH['B']; tune(s,XM['B'],.8); comb(s,hs,.5); pads('vla',s,hs,55,69,.30,3,gain=0); pads('vln',s+4,hs[4:],64,78,.26,3,gain=-1); line('vc',s,[((root(h)+12 if root(h)>=36 else root(h)+12),4) for h in hs],.36,gain=2); line('vc',s+8,P("A3:2 C4:2 | Ab3:2 C4:2 | G3:2 E4:2 | C#4:2 E4:2 | D4:2 F4:2 | E4:2 D4:2 | C4:4 | B3:4"),.55,thick=2,gain=5); choir(s+8,hs[8:14],.26); airy('air',s,hs,.008); line('fl',s+9,P("R:4 | R:2 G5:1 E5:1 | R:4 | R:2 F5:1 A5:1"),.4,gain=1) if 0 else None
FORM=[('A',16,xA),('B',16,xB)]; TOT=32; LOOPB=0
import time,wave,json
def render(name,FORM,LOOPB,k,again,g):
    global M,marks,LP,TOT
    t0=time.time(); TOT=sum(f[1] for f in FORM); M=Mix((TOT+8)*bar+4); marks={}; pos=0
    for n,l,f in FORM:
        if pos==LOOPB: st=rng.bit_generator.state
        marks[n]=T(pos); f(pos); print(n,pos,'%.0fs'%(time.time()-t0),flush=True); pos+=l
    rng.bit_generator.state=st; again(TOT); LP=(T(LOOPB+k),T(TOT+k)); [M.bus(q) for q in('tp','vln','ob')]
    tail=full[full.index("tail=open"):full.index("exec('if 1:'+tail)")].replace("main6",name); exec(tail,globals()); body=globals()['tail']; body=body[body.index("    ir=hall()"):]; G_.update(g); globals()['t0']=t0; exec('if 1:\n'+body,globals())
if __name__=='__main__' and 'lib' not in globals(): render('box',FORM,0,2,xA,dict(mbx=3,vla=-6,vln=-7,vc=-5,choir=-6))
