import numpy as np, bank as B
SR=44100
OCT={'tb':0,'bell':0,'harp':-12}
# 席（左右 -1..1、奥行 0..1）と 基本の音量(dB)
SEAT={'vln':(-.55,.25,0),'vlnS':(-.5,.25,-3),'vlnP':(-.5,.25,-3),'vln2':(-.2,.35,-2),'vla':(.25,.35,-2),'vlaS':(.2,.35,-4),'vlaP':(.2,.35,-3),'vc':(.5,.3,0),'vcS':(.5,.3,-3),'vcP':(.5,.3,-2),'cb':(.7,.45,-1),'cbP':(.7,.45,0),
 'hn':(-.35,.7,0),'hnS':(-.35,.7,-2),'tp':(.2,.75,-3),'tpS':(.2,.75,-5),'tb':(.4,.75,-3),'tbS':(.4,.75,-4),'tu':(.55,.75,-3),'fl':(-.12,.5,-3),'flS':(-.12,.5,-6),'ob':(.12,.5,-4),'cl':(-.18,.55,-4),'fg':(.18,.55,-4),
 'pno':(-.1,.35,-2),'harp':(-.65,.4,-5),'gl':(-.3,.6,-13),'vib':(.3,.5,-11),'bell':(-.4,.7,-11),'mar':(.35,.55,-7)}
rng=np.random.default_rng(7)
def interp(x,ratio,n,off=0):
    t=off+np.arange(n)*ratio; t=t[t<len(x)-3]; i=t.astype(np.int64); f=(t-i).astype(np.float32)[:,None]; i=np.maximum(i,1)
    a,b,c,d=x[i-1],x[i],x[i+1],x[i+2]  # 3次（エルミート）補間：高い音が こもらない
    return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
def prep(s): # 伸ばす音の 立ち上がりと 強さの うねりを 測る（つなぎ目を なめらかに するため）
    if 'on' in s: return
    x=s['x'].mean(1); h=int(.02*SR); n=len(x)//h; e=np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12); e=np.convolve(np.pad(e,2,'edge'),np.ones(5)/5,'valid'); st=np.median(e[min(12,n//3):min(125,n)]); s['on']=min(.45,float(np.argmax(e>.8*st))*.02); s['fl']=np.clip((st/e)**.8,.5,2.0).astype(np.float32)
class Mix:
    def __init__(s,sec): s.n=int(sec*SR); s.st={}
    def bus(s,k): 
        if k not in s.st: s.st[k]=np.zeros((s.n,2),np.float32)
        return s.st[k]
    def note(s,k,t,m,dur,v,leg=False,det=0,alt=0,pan=None,gain=0,swell=.0,rel=None,seat=None):
        ins='vln' if k=='vln2' else k; by,_=B.bank(ins,OCT.get(ins)); sus=B.I[ins][2]
        ks=sorted(by,key=lambda q:abs(q-m)+(.1 if q>m else 0)); q=ks[min(alt,len(ks)-1)] if alt and len(ks)>1 and abs(ks[1]-m)<=5 else ks[0]
        ls=by[q]; L=len(ls); z=v*(L-1)
        if sus: j=int(round(z))
        else: j=int(np.clip(round(z+rng.uniform(-.45,.45)),0,L-1))
        smp=ls[j]; cor=smp['p']-smp['n']; cor=0 if abs(cor)>.6 else cor
        ratio=2**((m-q-cor+det/100)/12); off=0
        if sus: prep(smp); off=int((smp['on']+.03)*SR) if leg else int(min(smp['on']*.45,.10)*SR)
        t=t-.04 if leg and sus else t; dur=dur+.04 if leg and sus else dur; rel=rel if rel is not None else (.22 if sus else .5); n=int((dur+rel)*SR); y=interp(smp['x'],ratio,n,off).astype(np.float32)
        if len(y)<64: return
        n=len(y); e=np.interp((off+np.arange(n)*ratio)/SR/.02,np.arange(len(smp['fl'])),smp['fl']).astype(np.float32) if sus else np.ones(n,np.float32); a=int((.08 if leg and sus else (.025 if sus else .002))*SR); a=min(a,n//2); e[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2 if leg else np.linspace(0,1,a)
        r=min(int(rel*SR),n//2); d0=max(0,min(int(dur*SR),n-r)); e[d0:d0+r]*=np.cos(np.linspace(0,np.pi/2,r))**2; e[d0+r:]=0
        if sus and dur>.5: # 1音の中の 抑揚
            u=np.linspace(0,1,n); e*=(1-.18*(1-np.sin(np.pi*np.minimum(u*1.25,1)**.8)))*(1+swell*u)
        g=10**((SEAT[k][2]+gain)/20)*(.12/smp['rms'])*(.16+.84*v**1.25)
        p=SEAT[k][0] if pan is None else pan; l=np.cos((p*.8+1)*np.pi/4)*1.2; rr=np.sin((p*.8+1)*np.pi/4)*1.2
        mono=y.mean(1,keepdims=True); y=mono*.72+y*.28; y*=(e*g)[:,None]; y*=np.array([l,rr],np.float32)
        i=int(t*SR); 
        if i<0: y=y[-i:]; i=0
        bu=s.bus(k); y=y[:max(0,s.n-i)]; bu[i:i+len(y)]+=y
    def raw(s,k,t,x,g,pan=0,rev=False,dur=None,fi=.005,fo=.3):
        y=x.copy(); 
        if dur: y=y[:int(dur*SR)]
        if rev: y=y[::-1]
        a=int(fi*SR); y[:a]*=np.linspace(0,1,a)[:,None]; r=min(int(fo*SR),len(y)); y[-r:]*=np.linspace(1,0,r)[:,None]
        y=y/np.abs(y).max()*10**(g/20); y=y*np.array([min(1,1-pan),min(1,1+pan)],np.float32); i=int(t*SR); bu=s.bus(k); y=y[:max(0,s.n-i)]; bu[i:i+len(y)]+=y
    def synth(s,k,t,y): i=int(t*SR); bu=s.bus(k); y=y[:max(0,s.n-i)]; bu[i:i+len(y)]+=y
def hall(sec=2.3,seed=3,pre=.024):
    r=np.random.default_rng(seed); n=int((sec*1.35)*SR); t=np.arange(n)/SR; out=np.zeros((n,2),np.float32); fr=np.fft.rfftfreq(n,1/SR)
    for lo,hi,rt,g in((90,250,1.05,.8),(250,800,1.0,1),(800,2500,.9,.95),(2500,6000,.62,.75),(6000,13000,.36,.5)):
        for c in(0,1):
            sp=np.fft.rfft(r.standard_normal(n)); w=1/(1+(lo/np.maximum(fr,1))**6)/(1+(fr/hi)**6); out[:,c]+=np.fft.irfft(sp*w,n)*np.exp(-6.91*t/(sec*rt))*g
    out*=np.minimum(1,t/.035)[:,None]**.7; out/=np.sqrt((out**2).sum(0)).mean(); ir=np.zeros((n+int(pre*SR),2),np.float32); ir[int(pre*SR):]=out
    for ms,g in((11,.30),(17,.24),(23,.27),(31,.2),(38,.17),(47,.14),(59,.11)): # はやい反射
        for c in(0,1): ir[int((ms+c*r.uniform(1,4))*SR/1000),c]+=g*.55
    return ir
def conv(x,ir):
    n=len(x)+len(ir); N=1<<int(np.ceil(np.log2(n))); return np.stack([np.fft.irfft(np.fft.rfft(x[:,c],N)*np.fft.rfft(ir[:,c],N),N)[:len(x)] for c in(0,1)],1).astype(np.float32)
def eq(x,curve): # curve: [(Hz,dB)...] なめらかな 音質の調整
    m=len(x); n=1<<int(np.ceil(np.log2(m+2048))); f=np.fft.rfftfreq(n,1/SR); lf=np.log2(np.maximum(f,10)); g=10**(np.interp(lf,[np.log2(a) for a,_ in curve],[b for _,b in curve])/20); return np.stack([np.fft.irfft(np.fft.rfft(x[:,c],n)*g,n)[:m] for c in(0,1)],1).astype(np.float32)
def limit(x,ceil=.84):
    p=np.abs(x).max(1); w=int(.004*SR); m=len(p)//w+1; pk=np.array([p[i*w:(i+1)*w].max() if i*w<len(p) else 0 for i in range(m)]); g=np.minimum(1,ceil/np.maximum(pk,1e-9))
    g=np.minimum.reduce([np.roll(g,k) for k in range(-2,3)]); o=g.copy()
    for i in range(1,m): o[i]=min(g[i],o[i-1]+.012)
    gg=np.interp(np.arange(len(p)),(np.arange(m)+.5)*w,o); return x*gg[:,None].astype(np.float32),float(20*np.log10(o.min()))
