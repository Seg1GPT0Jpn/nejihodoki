# 曲づくりの 共通の 道具：python3 pack.py <曲の名>（songs.py の 1曲を 鳴らす） / python3 pack.py clash（全曲の 音の ぶつかり）
import sys,re
from songs import S as SONGS
lib=1; exec(open('box.py').read().split("\nif 'clash' in sys.argv")[0]); src=open('box.py').read()
PCN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}; Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'dim':(0,3,6,9)}
def chord(n):
    m=re.fullmatch(r'([A-G][#b]?)(maj7|m7|dim|m|7)?(?:/([A-G][#b]?))?',n); pc=lambda x:(PCN[x[0]]+x.count('#')-x.count('b'))%12; r=pc(m[1]); return (m[3] or m[1],[(r+i)%12 for i in Q[m[2] or '']])
def G(t,bb):
    o=[];n=None
    for q in t.split('|'):
        c=q.split(); assert n in(None,len(c)),q; n=len(c)
        for x in c:
            if x=='.': o[-1][1]+=bb/n
            else: o.append([None if x=='-' else N(x),bb/n])
    return [tuple(x) for x in o]
def load(k):
    q=SONGS[k]; out={}
    for n,(h,m) in q['sec'].items():
        hs=h.split(); mel=G(m,q['bb']); H.update({c:chord(c) for c in hs}); assert abs(sum(d for _,d in mel)-q['bb']*len(hs))<1e-6,(k,n,sum(d for _,d in mel)/q['bb'],len(hs)); out[n]=(hs,mel)
    return q,out
if 'clash' in sys.argv:
    for k in SONGS:
        q,sc=load(k)
        for n,(hs,mel) in sc.items():
            t=0
            for m,d in mel:
                pc=H[hs[int(t//q['bb']+1e-6)]][1]
                if m is not None and d*60/q['bpm']>=.33 and m%12 not in pc and any((m-p)%12==1 for p in pc): print(k,n,int(t//q['bb'])+1,NM[m%12],hs[int(t//q['bb']+1e-6)])
                t+=d
    sys.exit()
NAME=sys.argv[1]; SG,SC=load(NAME); EM={k:m for k,(h,m) in SC.items()}; EH={k:h for k,(h,m) in SC.items()}
exec(src[src.index("exec(post)"):src.index("def tine(")]); exec(src[src.index("import time,wave,json"):src.index("if __name__==")])
BPM=SG['bpm']; BB=SG['bb']; b=60/BPM; bar=BB*b; T=lambda x:T0+x*bar
for k,q in SG['sec'].items(): H.update({c:chord(c) for c in q[0].split()})
SEAT.update(syn=(.05,.25,0),drm=(0,.1,0),soft=(-.1,.45,0),kot=(-.25,.3,0)); rq=np.random.default_rng(11); hz=lambda m:440*2**((m-69)/12)
if SG['sw']:
    def swing(t):
        if t<T0-.02: return t
        x=(t-T0)/b; n=np.floor(x+.03); f=x-n; return T0+b*(n+(f*1.24 if f<.5 else .62+(f-.5)*.76))
    class SwMix(Mix):
        def note(s,k,t,m,dur,v,**kw): a=swing(t); return Mix_.note(s,k,a,m,max(.06,swing(t+dur)-a),v,**kw)
        def synth(s,k,t,y): return Mix_.synth(s,k,swing(t) if abs(((t-T0)/b)%1-.5)<.06 else t,y)
    Mix_=Mix; Mix=SwMix
def st2(k,t0,y,v,p=0): M.synth(k,t0,(np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*1.4*v).astype(np.float32))
def syn(kind,t0,m,d,v,p=0): # 自作の 合成音
    f=hz(m); tail={'gls':1.6,'sof':.25,'kot':1.1,'sit':.7,'stl':.5}.get(kind,.03); L=d+tail if kind not in('gls','kot','sit') else max(d,.1)+tail; x=np.arange(int(L*SR))/SR; vb=1+.004*np.sin(2*np.pi*5.4*x)*np.clip((x-.2)/.2,0,1); ph=np.cumsum(f*vb)/SR; s=lambda r:np.sin(2*np.pi*ph*r); E=lambda a:np.exp(-x*a); rel=np.clip((L-x)/max(tail,.012),0,1)
    if kind=='gls': y=s(1)*E(2.2)+.35*s(2.0)*E(3)+.3*s(4.02)*E(5)+.14*s(6.8)*E(9); g=.055; bus='soft'
    elif kind=='sof': y=(s(1)+.28*s(2)+.12*s(3))*np.minimum(1,x/.03)*(.6+.4*E(2)); g=.075; bus='soft'
    elif kind=='kot': y=sum(s(k)*E(2.4+k*1.5)*(np.sin(np.pi*k*.17))/k**.8 for k in range(1,11)); g=.12; bus='kot'
    elif kind=='sit': y=sum(np.sin(2*np.pi*ph*k+3*E(9)*k**.5)*E(2.2+k*.45)*(np.sin(np.pi*k*.11))/k**.55 for k in range(1,15)); g=.075; bus='kot'
    elif kind=='stl': y=s(1)*E(5)+.62*s(2)*E(6.5)+.26*s(3.01)*E(11)+.16*s(4.02)*E(15); g=.085; bus='syn'
    elif kind in('pul','sqw'): du=.25 if kind=='pul' else .5; y=sum(np.sin(np.pi*k*du)*np.cos(2*np.pi*k*(ph-du/2))/k for k in range(1,int(min(30,9000/f))+1))*(.55+.45*E(4)); g=.055; bus='syn'
    y=y*np.minimum(1,x/.002)*rel; st2(bus,t0,y,g*v,p)
SYN=('gls','sof','kot','sit','stl','pul','sqw'); GN=dict(fl=7,ob=6,cl=6,fg=5,hn=4,tp=2.5,tb=3.5,tu=3,vln=4,vla=5,vc=5,cel=6,mar=6,gl=-4,vib=6,pno=4,harp=3); STAC=dict(fl='flS',hn='hnS',tp='tpS',tb='tbS',vln='vlnS')
def low3(mel,hs):
    o=[];t=0
    for m,d in mel: pc=H[hs[min(len(hs)-1,int(t//BB+1e-6))]][1]; o.append((None if m is None else next(x for x in range(m-3,m-14,-1) if x%12 in pc),d)); t+=d
    return o
def under(mel,hs,k): a=low3(mel,hs); return a if k==0 else low3(a,hs)
def brs(s,mel,hs,v): line('tp',s,mel,v,thick=3,gain=3.5); line('tp',s,low3(mel,hs),v*.9,gain=.5,pan=.3); line('hn',s,tr(mel,-12),v*.9,thick=3,gain=3); line('hn',s,low3(tr(mel,-12),hs),v*.8,thick=2,gain=0); line('tb',s,tr(low3(mel,hs),-12),v*.8,thick=2,gain=1); pads('tb',s,hs,43,57,v*.6,2,gain=-1); pads('tu',s,hs,31,43,v*.7,1,gain=1)
RNG=dict(stl=(64,88),harp=(55,88),pno=(52,81),mar=(57,81),gl=(74,96),vib=(60,84),gls=(74,98),sof=(60,84),kot=(55,81),sit=(50,74),pul=(64,88),sqw=(64,88),vlaP=(55,72),vlnP=(62,83),vlaS=(55,74),vcS=(45,64),cl=(55,74),hnS=(52,69))
def lead(tok,s,hs,mel):
    m=re.fullmatch(r'([a-z]+?)(2)?([+-]\d+)?(@lo)?(!)?(?:\*([\d.]+))?',tok); assert m,tok; k,th,up,lo,sh,v=m[1],m[2],int(m[3] or 0),m[4],m[5],float(m[6] or 1); v0=.74*(.55+.45*v); g=20*np.log10(max(.1,v))*.8
    if lo: mel=low3(mel,hs)
    mel=tr(mel,up)
    if k=='str': return strings(s,mel,v0,not sh,3+g)
    if k=='brs': return brs(s,mel,hs,v0+.06)
    if k=='xyl': k='mar'
    t=0
    if k in SYN or sh or k in('mar','gl','vib','pno','harp'):
        for x,d in mel:
            if x is not None:
                dd=min(d,.5)*b*.85 if sh else d*b*.96
                if k in SYN: syn(k,T(s)+t*b+hum(.002),x,dd,v*(1 if t%1<.01 else .9),.1 if not lo else -.25)
                else: kk=STAC.get(k,k) if sh else k; M.note({'cel':'vc'}.get(kk,kk),T(s)+t*b+hum(.004),x-(12 if k=='cel' else 0),dd,v0*(1 if t%1<.01 else .92),gain=GN.get(k,2)+g+(2 if kk!=k else 0),rel=.5 if k in('vib','pno','harp') else .12)
            t+=d
        return
    if k=='cel': k='vc'; mel=tr(mel,-12)
    if k=='fg': th='2' if th else th
    line(k,s,mel,v0,thick=3 if k in('vln','vla') else 2 if th or k in('hn','vc') else 1,gain=GN.get(k,3)+g+(1.5 if k in('vln','vla') else 0))
def layer(tok,s,hs,mel):
    if tok[1]!=':': return lead(tok,s,hs,mel)
    v=1.
    if '*' in tok: tok,v=tok.split('*'); v=float(v)
    p=tok.split(':'); n=len(hs); g=20*np.log10(max(.1,v))*.8
    if p[0]=='P':
        k=re.sub(r'[-+]\d+','',p[1]); lo,hi={'vla':(55,71),'hn':(50,65),'tb':(41,57),'cho':(57,74)}[k]
        return choir(s,hs,v) if k=='cho' else pads(k,s,hs,lo,hi,.3+v*.35,3,gain=g+3)
    if p[0]=='A':
        k=p[1]; lo,hi=RNG[k]; pat=p[2]; L=len(pat); L2=L if L>=(6 if BB==3 else 8) else L*(2 if BB==4 and L==4 else 1); pat=(pat*2)[:L2]; st=BB*b/L2
        for i,h in enumerate(hs):
            c=near(H[h][1],lo,hi)
            for j,q in enumerate(pat):
                if q=='-': continue
                m=c[min(int(q),len(c)-1)]; t0=T(s+i)+j*st+hum(.003); a=v*(1 if j%(L2//2)==0 else .8)
                if k in SYN: syn(k,t0,m,st*.95,a*.75,.4*(-1)**j)
                elif L2<=8 and k in('cl','hnS','vlaP','vlnP') or (k=='pno' and pat[0]=='-'): [M.note(k,t0,mm,st*.7,.55*a,gain=g+1,rel=.1) for mm in c[int(q):int(q)+(2 if k!='pno' else 3)]]
                else: M.note(k,t0,m,st*(2.5 if k in('harp','pno') else .9),.52*a,gain=g+{'harp':2,'pno':1,'mar':2,'gl':-6,'vib':3}.get(k,1),rel=.6 if k in('harp','pno') else .12)
        return
    if p[0]=='B':
        k=p[1]; pat=p[2]; L=len(pat); L2=L if BB==3 or L>4 else L; st=BB*b/L2
        for i,h in enumerate(hs):
            r=root(h)+(12 if root(h)<31 else 0); pc=H[h][1]; f5=r+7 if (r+7)%12 in pc else r+(next((x for x in(7,6,8,5,9,4,3,2) if (r+x)%12 in pc),12)); th=next((r+x for x in(3,4,5,2,6,7,8,9) if (r+x)%12 in pc),r+12)
            for j,q in enumerate(pat):
                if q=='.': continue
                nx=1
                while j+nx<L2 and pat[j+nx]=='.': nx+=1
                m={'R':r,'F':f5,'O':r+12,'T':th if j%4<3 or 1 else th}[q]; up={'vc':12,'vcP':12,'fg':0,'tu':0}.get(k,0); d=min(nx*st,(BB*b if k in('vc','cb') else .9*b*1.5))
                if k=='syb': x=np.arange(int((d*.85+.02)*SR))/SR; f=hz(m); y=sum(np.sin(2*np.pi*f*z*x)/z*np.exp(-x*z*1.6) for z in range(1,12))*np.minimum(1,x/.003)*np.clip((d*.85+.02-x)/.02,0,1); st2('syn',T(s+i)+j*st,y,.12*v)
                else: M.note(k,T(s+i)+j*st+hum(.003),m+up,d*.92,(.72 if j==0 else .62)*(.6+.4*v),gain=g+{'cb':3,'cbP':3.5,'vcP':4,'vc':3.5,'tu':2.5,'fg':3}.get(k,2),rel=.2)
        return
    if p[0]=='D':
        k,pat=p[1],p[2]; L=len(pat); st=BB*b/L
        for i in range(n):
            for j,q in enumerate(pat):
                if q!='x': continue
                t0=T(s+i)+j*st+hum(.002); a=v*(1 if j%(L//(BB if L%BB==0 else 1) or 1)==0 else .72); x=None
                if k=='tri': tri(s+i,[j*BB/L],-31+g)
                elif k=='tim': timp(s+i,j*BB/L,root(hs[i])+12,-16+g,2)
                elif k=='kick': bdrum(s+i,j*BB/L,1+(a>.9),-17+g)
                elif k=='snr': M.raw('perc',t0,SN[2 if a>.7 else 1][int(rng.integers(2))],-23+g+(0 if a>.9 else -2.5),pan=.12,fi=.001,fo=.1)
                elif k=='tom': timp(s+i,j*BB/L,root(hs[0])+(12 if j%3 else 7),-17+g+(0 if a>.9 else -3),1); bdrum(s+i,j*BB/L,0,-21+g)
                elif k in('hat','shk','brs'): d,dc,vv=dict(hat=(.05,85,.055),shk=(.07,55,.05),brs=(.16,24,.03))[k]; x=np.arange(int(d*SR))/SR; y=np.diff(rq.standard_normal(len(x)),prepend=0); y=y*np.exp(-x*dc)*(np.minimum(1,x/.012) if k!='hat' else 1); st2('drm',t0,y,vv*a,.35)
                elif k=='rim': x=np.arange(int(.06*SR))/SR; st2('drm',t0,(np.sin(2*np.pi*1180*x)+.6*np.sin(2*np.pi*1770*x))*np.exp(-x*75),.07*a,-.3)
                elif k=='ekk': x=np.arange(int(.16*SR))/SR; st2('drm',t0,np.sin(2*np.pi*np.cumsum(46+150*np.exp(-x*40))/SR)*np.exp(-x*17),.24*a)
                elif k=='esn': x=np.arange(int(.14*SR))/SR; st2('drm',t0,rq.standard_normal(len(x))*np.exp(-x*30)*.5+np.sin(2*np.pi*190*x)*np.exp(-x*28)*.5,.13*a)
        return
    x=p[1]
    if x=='air': airy('air',s,hs,.007)
    elif x=='crash': crash(s,1,-17)
    elif x=='roll': troll(s+n-1,BB,root(hs[-1])+12,-17); ccre(s+n,'1.5',-18)
    elif x=='up': gliss(s+n-1,BB-2,2,55,96,hs[-1],.5)
    elif x=='cho': choir(s,hs,.55)
def sec(name,lay): return lambda s:[layer(t,s,SC[name][0],SC[name][1]) for t in lay.split()]
TWICE=NAME if sum(len(SC[n][0]) for n,_ in SG['form'])*bar<62 else ''
fm=SG['form']; fm=fm+[fm[1],fm[3],fm[2]] if TWICE else fm
FORM=[('%s%d'%(n,i),len(SC[n][0]),sec(n,l)) for i,(n,l) in enumerate(fm)]
render(NAME,FORM,FORM[0][1],2,FORM[1][2],dict(dict(perc=9,drm=12,syn=3,soft=4,kot=3,cbP=6,vcP=5,cb=7,vc=3,tu=5,mar=3,harp=2,vib=6,gl=10,fg=4,pno=4,vln=-2,vla=-3),**SG['vol']))
