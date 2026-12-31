# ゲームごとの アイコンの 場面（tools/game-icons.c で 描く）
import math,os,sys,subprocess
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
D=os.path.dirname(os.path.abspath(__file__)); W=os.environ.get('GI_OUT',D+'/out'); os.makedirs(W,exist_ok=True); pi=math.pi
def lin(h): h=h.lstrip('#'); return [((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(0,2,4)]
def rot(x=0,y=0,z=0):
    x,y,z=[math.radians(a) for a in(x,y,z)]; X=np.array([[1,0,0],[0,math.cos(x),-math.sin(x)],[0,math.sin(x),math.cos(x)]]); Y=np.array([[math.cos(y),0,math.sin(y)],[0,1,0],[-math.sin(y),0,math.cos(y)]]); Z=np.array([[math.cos(z),-math.sin(z),0],[math.sin(z),math.cos(z),0],[0,0,1]]); return Z@Y@X
class Sc:
    def __init__(s,n): s.n=n; s.mats=[];s.mk={};s.tex=[];s.tk={};s.g=[];s.cur=None;s.st=[(np.eye(3),np.zeros(3),1.0)];s._bg=('#0e4a66','#3fc4d8',1,0,0)
    def bg(s,a,b,p=1,x=0,y=0): s._bg=(a,b,p,x,y)
    def mat(s,m): # '#rrggbb' つや / 'metal:#..' / 'glass:#..' / 'glow:#..' / 'matte:#..'
        if m not in s.mk: s.mk[m]=len(s.mats); s.mats.append(m)
        return s.mk[m]
    def glyph(s,t,bold=0,font=None,sz=200):
        k=(t,bold)
        if k not in s.tk:
            im=Image.new('L',(256,256)); d=ImageDraw.Draw(im); jp=any(ord(c)>0x2fff for c in t); f=ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf' if jp else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',sz); sw=bold or (7 if jp else 3)
            b=d.textbbox((0,0),t,font=f,stroke_width=sw); w,h=b[2]-b[0],b[3]-b[1]; big=Image.new('L',(w,h)); ImageDraw.Draw(big).text((-b[0],-b[1]),t,font=f,fill=255,stroke_width=sw,stroke_fill=255); q=min(250/w,250/h); big=big.resize((max(1,int(w*q)),max(1,int(h*q)))); im.paste(big,((256-big.width)//2,(256-big.height)//2)); s.tk[k]=len(s.tex); s.tex.append(im)
        return s.tk[k]
    def draw(s,key,fn): # 自分で 描く 模様
        if key not in s.tk: im=Image.new('L',(256,256)); fn(ImageDraw.Draw(im)); s.tk[key]=len(s.tex); s.tex.append(im)
        return s.tk[key]
    class _T:
        def __init__(t,s): t.s=s
        def __enter__(t): return t
        def __exit__(t,*a): t.s.st.pop()
    def at(s,x=0,y=0,z=0,rx=0,ry=0,rz=0,sc=1): R,T,S=s.st[-1]; s.st.append((R@rot(rx,ry,rz),T+R@(np.array([x,y,z])*S),S*sc)); return Sc._T(s)
    class _G:
        def __init__(g,s): g.s=s
        def __enter__(g): g.s.cur=[]; return g
        def __exit__(g,*a): g.s.g.append(g.s.cur); g.s.cur=None
    def group(s): return Sc._G(s)
    def p(s,ty,a,pos,mat,r=(0,0,0),op=0,k=0,tex=None,tm='#111111',ts=(1,1),zc=0,pts=None,br=1,R0=None):
        R,T,S=s.st[-1]; Rm=R@(R0 if R0 is not None else rot(*r)); t=T+R@(np.array(pos,float)*S); a=[v*S for v in a]
        if ty==8 and len(a)>5: a[5]=a[5]/S/S
        q=dict(ty=ty,a=(a+[0]*6)[:6],R=Rm,t=t,m=s.mat(mat) if mat else 0,op=op,k=k*S,tex=-1 if tex is None else tex,tm=s.mat(tm),ts=(ts[0]*S,ts[1]*S),zc=zc*S,pts=[(x*S,y*S) for x,y in pts] if pts else [],br=br*S)
        if s.cur is None: s.g.append([q])
        else: s.cur.append(q)
    def ball(s,x,y,z,r,m,**k): s.p(0,[r],(x,y,z),m,br=r,**k)
    def box(s,x,y,z,a,b,c,r,m,rt=(0,0,0),**k): s.p(1,[a,b,c,r],(x,y,z),m,r=rt,br=math.sqrt(a*a+b*b+c*c),**k)
    def cyl(s,x,y,z,r,h,e,m,rt=(0,0,0),**k): s.p(2,[r,h,e],(x,y,z),m,r=rt,br=math.hypot(r,h),**k)
    def tor(s,x,y,z,R,r,m,rt=(0,0,0),**k): s.p(4,[R,r],(x,y,z),m,r=rt,br=R+r,**k)
    def ell(s,x,y,z,a,b,c,m,rt=(0,0,0),**k): s.p(5,[a,b,c],(x,y,z),m,r=rt,br=max(a,b,c),**k)
    def cone(s,x,y,z,r1,r2,h,e,m,rt=(0,0,0),**k): s.p(7,[r1,r2,h,e],(x,y,z),m,r=rt,br=math.hypot(max(r1,r2),h),**k)
    def poly(s,x,y,z,pts,h,e,m,rt=(0,0,0),**k): s.p(6,[h,e],(x,y,z),m,r=rt,pts=pts,br=math.hypot(max(math.hypot(*q) for q in pts),h),**k)
    def wave(s,x,y,z,a,b,c,r,am,fr,m,rt=(0,0,0),**k): s.p(8,[a,b,c,r,am,fr],(x,y,z),m,r=rt,br=math.sqrt(a*a+(b+am)**2+c*c),**k)
    def cap(s,p,q,r1,m,r2=None,**k):
        p,q=np.array(p,float),np.array(q,float); d=q-p; L=np.linalg.norm(d)+1e-6; y=d/L; x=np.cross(y,[0,0,1.]); x=x/np.linalg.norm(x) if np.linalg.norm(x)>1e-3 else np.array([1.,0,0]); z=np.cross(x,y); r2=r1 if r2 is None else r2; s.p(3,[L,r1,r2],p,m,R0=np.stack([x,y,z],1),br=L+max(r1,r2),**k)
    def tube(s,ps,r,m,r2=None):
        o=s.cur is None
        if o: s.cur=[]
        n=len(ps)-1; r2=r if r2 is None else r2
        for i in range(n): s.cap(ps[i],ps[i+1],r+(r2-r)*i/n,m,r+(r2-r)*(i+1)/n,k=.004)
        if o: s.g.append(s.cur); s.cur=None
    def write(s):
        L=[]; a,b,p,x,y=s._bg; L.append('bg '+' '.join('%.5f'%v for v in lin(a)+lin(b))+' %d %f %f'%(p,x,y))
        for i,im in enumerate(s.tex): f='%s/%s.%d.raw'%(W,s.n,i); open(f,'wb').write(im.tobytes()); L.append('tex %d %d %d %s'%(i,im.width,im.height,f))
        for i,m in enumerate(s.mats):
            kd,_,c=m.rpartition(':'); c,_,v=c.partition('@'); ty,ro={'':(0,.06),'metal':(1,.16),'glass':(2,0),'glow':(3,2.2),'matte':(4,.5)}[kd]; L.append('mat %d %.5f %.5f %.5f %d %f'%(i,*lin(c),ty,float(v) if v else ro))
        for g in s.g:
            ad=[q for q in g if not q['op']]; c=sum(q['t'] for q in ad)/len(ad); r=max(np.linalg.norm(q['t']-c)+q['br'] for q in ad)*1.0+.012; L.append('grp %d %f %f %f %f'%(len(g),*c,r))
            for q in g: L.append('p %d %d %d %f '%(q['ty'],q['op'],q['m'],q['k'])+' '.join('%.5f'%v for v in list(q['a'])+list(q['R'].reshape(-1))+list(q['t']))+' %d %d %.5f %.5f %.5f %d '%(q['tex'],q['tm'],*q['ts'],q['zc'],len(q['pts']))+' '.join('%.5f %.5f'%t for t in q['pts']))
        f='%s/%s.txt'%(W,s.n); open(f,'w').write('\n'.join(L)); return f
# ===== 形の 部品 =====
GOLD='metal:#ffc65a'; STEEL='metal:#d5dde6'; IV='#f3ead6'; INK='#1a1c2c'; RED='#e8323c'; YEL='#ffb81c'; GRN='#1fae5a'; BLU='#2478ee'; WOOD='matte:#b9783f'; WOODD='matte:#7a4722'; WOODL='matte:#dba566'; WH='#f5f5f2'; PNK='#ff6f9f'; PUR='#8a4fe0'; CY='#2cc6e6'; ORG='#ff7a1f'
def star(R,r,n=5,a0=90): return [((R if i%2==0 else r)*math.cos(math.radians(a0)+i*pi/n),(R if i%2==0 else r)*math.sin(math.radians(a0)+i*pi/n)) for i in range(2*n)]
def circ(R,n=40,x=0,y=0): return [(x+R*math.cos(2*pi*i/n),y+R*math.sin(2*pi*i/n)) for i in range(n)]
def gearp(R,n=9,t=.16,w=.5):
    o=[]
    for i in range(n):
        a=2*pi*i/n; b=pi/n
        for da,rr in((-b*w*1.15,R-t),(-b*w*.75,R),(b*w*.75,R),(b*w*1.15,R-t)): o.append((rr*math.cos(a+da),rr*math.sin(a+da)))
    return o
def bez(ps,n=14): # 折れ線を なめらかな 輪郭に（Catmull-Rom, 閉じた形）
    o=[]; N=len(ps); m=max(3,n)
    for i in range(N):
        a,b,c,d=[np.array(ps[(i+j-1)%N],float) for j in range(4)]
        for t in np.linspace(0,1,m,endpoint=False): o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o
def gear(s,x,y,z,R,m,n=9,h=.1,hole=.35,rz=0):
    with s.group(): s.poly(x,y,z,gearp(R,n,R*.2),h,.03,m,rt=(0,0,rz)); s.cyl(x,y,z,R*hole,h*2,.01,m,op=1,k=.02)
def gstar(s,x,y,z,R,m=GOLD,rz=0,h=.09): s.poly(x,y,z,star(R,R*.5),h,min(.07,R*.2),m,rt=(0,0,rz))
def eye(s,x,y,z,r,c=INK): s.ell(x,y,z,r*.8,r,r*.5,c); s.ball(x-r*.22,y+r*.35,z+r*.42,r*.26,'glow:#ffffff@1.2')
def cloud(s,x,y,z,r,m=WH):
    with s.group(): s.ball(x,y,z,r,m); s.ball(x-r*.95,y-r*.25,z,r*.68,m,k=r*.2); s.ball(x+r*.95,y-r*.2,z,r*.74,m,k=r*.2); s.ell(x,y-r*.45,z,r*1.7,r*.48,r*.6,m,k=r*.2)
def palm(s,x,y,z,h):
    s.tube([(x+.22*h*t*t,y+h*t,z) for t in np.linspace(0,1,8)],.055,'matte:#a9713c',.035)
    X,Y=x+.22*h,y+h
    for a in(-20,25,70,115,160,205): s.tube([(X+.42*h*t*math.cos(math.radians(a)),Y+.42*h*(t*math.sin(math.radians(a))-.62*t*t),z+.05+.05*math.sin(a)) for t in np.linspace(0,1,6)],.052,'#2fa84c',.012)
    s.ball(X-.05,Y-.06,z+.07,.05,'#7b4a22'); s.ball(X+.05,Y-.07,z+.08,.05,'#7b4a22')
S={}
def scene(f): S[f.__name__]=f; return f
@scene
def neji(s):
    s.bg('#3a2414','#a86a35',1); s.box(0,0,.12,.80,.80,.13,.10,WOODL); s.box(0,.0,.16,.80,.012,.13,.01,WOODD)
    with s.group(): s.box(.34,-.36,.30,.56,.17,.05,.045,'metal:#7fb4e8',rt=(0,0,38)); s.cyl(.62,-.14,.30,.07,.2,.01,STEEL,op=1)
    with s.at(-.08,.10,.42,rz=-14):
        with s.group():
            s.ell(0,0,.02,.56,.56,.23,GOLD); s.cyl(0,0,-.03,.56,.06,.05,GOLD,k=.02); s.box(0,0,.26,.36,.085,.17,.03,'metal:#e09a2c',op=1,k=.02); s.box(0,0,.26,.085,.36,.17,.03,'metal:#e09a2c',op=1,k=.02)
    s.cyl(-.62,-.60,.27,.10,.035,.03,STEEL); s.cyl(.62,.62,.27,.10,.035,.03,STEEL)
def cell(s,x,y,z,m,r=.165,h=.15): s.box(x,y,z,r,r,h,.05,m); s.box(x,y,z+h*.62,r*.62,r*.62,h*.5,.045,m)
@scene
def blocks(s):
    s.bg('#2a1238','#b0417a',1); s.box(0,0,.08,.82,.82,.09,.10,'#2a2036')
    for i in range(4):
        for j in range(4): s.box(-.54+i*.36,-.54+j*.36,.175,.155,.155,.012,.01,'#3d3050')
    for x,y,m in((0,0,BLU),(1,0,BLU),(2,0,BLU),(0,1,YEL),(1,1,YEL),(3,0,GRN),(3,1,GRN),(0,2,YEL)): cell(s,-.54+x*.36,-.54+y*.36,.31,m)
    with s.at(.22,.36,.72,rz=-12,rx=-10):
        for x,y in((0,0),(1,0),(1,1)): cell(s,-.18+x*.36,-.18+y*.36,0,RED,.175,.16)
@scene
def drop(s):
    s.bg('#160c3a','#5a34c8',3)
    for x,y,m in((-2,0,CY),(-1,0,CY),(0,0,PNK),(2,0,YEL),(-2,1,CY),(-1,1,CY),(0,1,PNK),(2,1,YEL),(1,0,PNK)): cell(s,x*.35,-.68+y*.35,.2,m,.168,.17)
    for x,y in((0,0),(1,0),(2,0),(1,-1)): cell(s,-.0+x*.35-.0,.52+y*.35+.0,.26,PUR,.168,.17)
    for x,l in((0,.13),(.35,.18),(.70,.13)): s.cap((x,.80,.2),(x,.80+l,.2),.022,'glow:#d9c6ff@1.4')
@scene
def raft(s):
    s.bg('#0a6f8c','#8fe3ee',1,.45,.5); s.ball(.56,.60,.02,.20,'glow:#ffd36b@1.5')
    for i in range(6): x=-.60+i*.24; s.cyl(x,-.42,.42,.122,.42,.03,WOOD if i%2 else '#a86a34'); s.cyl(x,-.42,.835,.090,.012,.005,WOODL); s.tor(x,-.42,.848,.045,.008,WOOD)
    s.box(0,-.27,.60,.78,.035,.06,.03,'#f1deb0')
    s.cap((-.05,-.35,.36),(-.05,.76,.36),.035,WOODD)
    s.poly(-.01,-.18,.40,[(0,0),(.60,.06),(.34,.42),(0,.88)],.035,.03,'#fff3dd'); s.poly(-.10,-.12,.38,[(0,0),(-.36,.04),(0,.62)],.03,.025,'#ff8a4c'); s.poly(-.05,.80,.36,[(0,-.08),(.24,0),(0,.08)],.02,.015,RED)
    s.wave(0,-.92,.42,1.2,.34,.40,.05,.035,9,'#1aa3c4'); s.wave(0,-1.02,.86,1.2,.32,.1,.05,.035,8,'#0f86b0')
@scene
def gates(s):
    s.bg('#1d4d9e','#8fd0ff',1); s.poly(0,0,.06,[(-.95,-1.1),(.95,-1.1),(.52,.95),(-.52,.95)],.07,.02,'#56637a')
    for y in(-.75,-.25,.25,.7): s.box(0,y,.14,.022,.12,.012,.01,WH)
    for sx,m,t in((-1,'#18b36a','×2'),(1,'#ee3b4d','−5')):
        X=sx*.44; s.cap((X-.36,.0,.20),(X-.36,.62,.20),.045,IV); s.cap((X+.36,.0,.20),(X+.36,.62,.20),.045,IV); s.box(X,.38,.22,.34,.27,.05,.045,m,tex=s.glyph(t),tm='#ffffff',ts=(.24,.24),zc=.02)
    for x,y in((-.52,-.42),(-.26,-.36),(-.64,-.68),(-.38,-.66),(-.12,-.62),(-.50,-.92),(-.24,-.90)):
        with s.group(): s.ell(x,y,.28,.105,.13,.105,BLU); s.ball(x,y+.17,.30,.085,'#6db3ff',k=.03)
@scene
def n59049(s):
    s.bg('#1c1550','#7f5be8',1)
    def t(x,y,z,r,m,g,rz): s.box(x,y,z,r,r,.17,.085,m,rt=(0,0,rz),tex=s.glyph(g,sz=130),tm='#ffffff',ts=(r*.80,r*.80),zc=.1)
    t(-.10,.20,.34,.56,'#7a3ff0','243',-6); t(.50,-.50,.44,.34,'#ff5f8f','81',9); t(-.52,-.62,.36,.27,'#ff9d2e','27',-12); t(.02,-.76,.30,.19,'#23c3d8','9',5)
@scene
def water(s):
    s.bg('#123a5c','#58b9e0',1)
    for x,cs in((-.56,(PNK,'#23b9d6',YEL)),(0,('#23b9d6','#23b9d6')),(.56,(YEL,PNK,PNK))):
        for i,c in enumerate(cs):
            y=-.56+i*.36
            if i==0: 
                with s.group(): s.ball(x,-.52,.32,.165,c); s.cyl(x,-.42,.32,.165,.16,.01,c,rt=(90,0,0))
            else: s.cyl(x,y,.32,.165,.178,.01,c,rt=(90,0,0))
        with s.group(): s.ball(x,-.52,.32,.225,'glass:#e4f6fb'); s.cyl(x,.08,.32,.225,.62,.02,'glass:#e4f6fb',rt=(90,0,0))
        s.tor(x,.70,.32,.225,.035,'#dff4fa',rt=(90,0,0))
def car(s,x,y,z,m,rz=0,sc=1,L=.52):
    with s.at(x,y,z,rz=rz,sc=sc):
        s.box(0,0,.13,.25,L,.11,.09,m)
        with s.group(): s.box(0,-.06,.27,.205,L*.56,.10,.085,INK)
        s.box(0,-.08,.36,.175,L*.36,.035,.03,m)
        for a in(-1,1): s.ell(a*.15,L-.03,.17,.06,.04,.05,'glow:#fff0b8@1.6'); s.ell(a*.16,-L+.03,.17,.06,.035,.045,'#ff2b2b'); s.box(a*.25,L*.55,.07,.03,.11,.07,.03,INK); s.box(a*.25,-L*.55,.07,.03,.11,.07,.03,INK)
@scene
def parking(s):
    s.bg('#39455a','#6e7f99',0)
    for x in(-.62,-.02,.58): s.box(x,.42,.0,.022,.46,.02,.01,WH)
    car(s,-.32,.40,0,BLU,0,.92); car(s,.80,.42,0,YEL,0,.86); car(s,-.86,.36,0,GRN,0,.86); car(s,.14,-.34,.02,RED,-62,1.22)
@scene
def hole(s):
    s.bg('#2d8f3e','#8fdc6a',2)
    with s.group(): s.box(0,0,.10,1.5,1.5,.12,.01,'#62bf55'); s.cyl(0,-.16,.2,.62,.3,.01,INK,op=1)
    s.cyl(0,-.16,.0,.63,.012,.005,'matte:#050409'); s.tor(0,-.16,.225,.64,.06,GOLD)
    with s.at(.05,.10,.36,rz=-24,rx=14): s.box(0,0,0,.21,.20,.16,.02,'#fff0d8'); s.poly(0,.27,0,[(-.30,-.09),(.30,-.09),(0,.20)],.20,.02,RED); s.box(0,-.10,.16,.06,.10,.02,.01,WOODD); s.box(-.12,.05,.16,.045,.045,.02,.01,'#4db6ff'); s.box(.12,.05,.16,.045,.045,.02,.01,'#4db6ff')
    car(s,-.36,-.36,.24,YEL,58,.52)
    for x,y,r in((-.74,.66,.20),(.76,.58,.17),(.74,-.74,.18)): s.cap((x,y-.1,.2),(x,y,.36),.05,WOODD); s.ball(x,y,.46,r,'#1f9147'); s.ball(x+.08,y+.08,.56,r*.6,'#33b35c')
@scene
def hitsumabushi(s):
    s.bg('#3a130c','#c2502a',1)
    with s.group(): s.cyl(0,-.02,.18,.80,.17,.03,WOOD); s.cyl(0,-.02,.32,.68,.2,.02,WOODL,op=1,k=.02)
    s.tor(0,-.02,.16,.805,.035,'metal:#c98a3c'); s.ell(0,-.02,.14,.67,.67,.19,'#fbf7ea')
    rng=np.random.default_rng(4)
    for i in range(70): a,r=rng.uniform(0,2*pi),.64*math.sqrt(rng.uniform(.02,1)); s.ell(r*math.cos(a),r*math.sin(a)-.02,.33-.16*(r/.66)**2,.055,.026,.024,'#fffdf4',rt=(0,0,rng.uniform(0,180)))
    for x,y,a in((-.30,.26,18),(.06,.34,-8),(.36,.16,24),(-.36,-.08,-14),(.0,-.02,12),(.34,-.24,-20),(-.14,-.36,10)):
        s.box(x,y,.40,.19,.125,.055,.05,'#a4440f',rt=(0,0,a)); 
        for k in(-.09,0,.09): c,t=math.cos(math.radians(a)),math.sin(math.radians(a)); s.box(x+k*c,y+k*t,.452,.014,.10,.012,.01,'#5c1f06',rt=(0,0,a+8))
    for i in range(16): a,r=rng.uniform(0,2*pi),.42*math.sqrt(rng.uniform(0,1)); s.tor(r*math.cos(a),r*math.sin(a),.475,.034,.014,'#5fd04a',rt=(rng.uniform(-30,30),rng.uniform(-30,30),0))
@scene
def planet(s):
    s.bg('#050a24','#1e3f96',3); s.ball(-.06,-.04,.35,.64,'#1a6fe0')
    rng=np.random.default_rng(12); 
    def blob(lat,lon,r,m,h=.0,c=1):
        a,b=math.radians(lat),math.radians(lon); n=np.array([math.cos(a)*math.sin(b),math.sin(a),math.cos(a)*math.cos(b)]); R=.64-.02+h; z=n; x=np.cross([0,1,.01],z); x/=np.linalg.norm(x); y=np.cross(z,x); s.p(5,[r*c,r,.045],(-.06+R*n[0],-.04+R*n[1],.35+R*n[2]),m,R0=np.stack([x,y,z],1),br=r*max(c,1)+.05,k=.06)
    with s.group():
        for a,b,r in((34,-34,.22),(22,-18,.20),(8,-26,.15),(48,-10,.17),(-12,-22,.13),(-24,-14,.15),(-36,-10,.10)): blob(a,b,r,'#3fb653')
    with s.group():
        for a,b,r in((18,36,.18),(34,48,.16),(4,50,.14)): blob(a,b,r,'#7cc24b')
    blob(80,0,.24,WH); 
    for a,b,r in((46,20,.11),(-14,22,.12),(-34,34,.12),(2,-52,.10)):
        with s.group(): blob(a,b,r,WH,.05,2.0); blob(a+7,b+8,r*.8,WH,.05,1.6)
    s.ball(.66,.62,.30,.155,'matte:#e8dcc0')
    s.p(4,[.90,.016],(-.06,-.04,.35),'glow:#7fd0ff@1.2',r=(68,0,-20),br=.93)
@scene
def hitblow(s):
    s.bg('#0e1838','#3b62c4',1)
    for i,(d,m) in enumerate((('4',RED),('1',YEL),('2',GRN),('3',BLU))): s.box(-.61+i*.407,.34,.24,.185,.235,.12,.06,m,tex=s.glyph(d),tm='#ffffff',ts=(.125,.155),zc=.07)
    s.box(0,.34,.07,.86,.32,.08,.08,INK)
    for x,g,m in((-.40,'H',GOLD),(.40,'B','metal:#dfe7f2')): s.cyl(x,-.40,.18,.33,.10,.05,m); s.cyl(x,-.40,.28,.255,.02,.01,'#152046',tex=s.glyph(g),tm='#ffffff',ts=(.15,.15),zc=.0)
@scene
def shogi(s):
    s.bg('#4a2a10','#d9a254',1); s.box(0,0,.05,.86,.86,.06,.04,'#e0ad5c')
    for i in range(-2,3): s.box(i*.34,0,.112,.011,.86,.004,.002,INK); s.box(0,i*.34,.112,.86,.011,.004,.002,INK)
    K=[(-.50,-.62),(.50,-.62),(.40,.38),(0,.66),(-.40,.38)]
    with s.at(0,.0,.42,rx=-14,rz=5): s.poly(0,0,0,K,.13,.05,'#f3cf86',tex=s.glyph('王',bold=9),tm='#17100a',ts=(.31,.34),zc=.08)
@scene
def escape(s):
    s.bg('#24120a','#8a4a22',1); s.box(-.16,-.10,.10,.58,.90,.10,.05,'matte:#6f4a35')
    arch=[(-.42,-.85),(.42,-.85)]+[(.42*math.cos(a),.24+.42*math.sin(a)) for a in np.linspace(0,pi,18)]
    s.poly(-.16,0,.18,[(x*1.16,y*1.06) for x,y in arch],.09,.03,GOLD); s.poly(-.16,0,.26,arch,.05,.03,'#a4582a')
    for x in(-.14,.14): s.box(-.16+x,-.15,.305,.010,.66,.012,.008,WOODD)
    s.box(-.16,.30,.32,.36,.035,.02,.015,GOLD); s.box(-.16,-.58,.32,.40,.035,.02,.015,GOLD); s.cyl(-.30,-.16,.33,.095,.03,.02,GOLD); s.cyl(-.30,-.14,.365,.032,.012,.005,INK); s.box(-.30,-.20,.365,.016,.05,.01,.005,INK)
    with s.at(.38,-.26,.62,rz=-32,ry=-12,sc=.95):
        s.tor(0,.44,0,.20,.062,GOLD); s.ball(0,.44,0,.07,RED); s.cap((0,.22,0),(0,-.46,0),.058,GOLD); s.box(.13,-.40,0,.12,.05,.04,.025,GOLD); s.box(.11,-.25,0,.10,.045,.04,.025,GOLD); s.tor(0,.18,0,.07,.03,GOLD,rt=(90,0,0))
@scene
def td(s):
    s.bg('#3f8f3a','#a9dd6a',2); s.poly(0,0,.03,[(-1.2,-.72),(.2,-.72),(.2,-.95),(.72,-.95),(.72,-.30),(-1.2,-.30)],.04,.03,'#e2bf86')
    with s.at(-.10,.16,0):
        s.cyl(0,0,.20,.52,.20,.04,'#9aa4b8')
        for i in range(10): a=2*pi*i/10; s.box(.45*math.cos(a),.45*math.sin(a),.44,.085,.075,.07,.025,'#b9c2d2',rt=(0,0,math.degrees(a)))
        s.cyl(0,0,.42,.32,.04,.02,'#5c6880'); s.ball(0,0,.52,.22,BLU)
        with s.group(): s.cap((.02,-.02,.60),(.50,-.36,.70),.135,GOLD,.115); s.cap((.52,-.37,.71),(.68,-.49,.74),.07,INK,op=1)
        s.tor(.50,-.36,.70,.125,.04,'metal:#e09a2c',rt=(0,90,0) and (78,0,54))
    s.ball(.66,-.62,.24,.13,INK); s.ball(.80,-.70,.24,.05,'glow:#ffb03a@3'); gstar(s,.62,.60,.22,.24)
@scene
def physics(s):
    s.bg('#7a4a22','#f0cf90',1)
    for x in range(-2,3):
        for y in range(-2,3): s.cyl(x*.40,y*.40,.0,.035,.012,.004,WOODD)
    with s.at(-.16,.14,.24,rz=-20): s.box(0,0,0,.66,.065,.14,.04,WOOD); s.cyl(-.50,0,.15,.05,.03,.02,GOLD); s.cyl(.50,0,.15,.05,.03,.02,GOLD)
    s.ball(-.36,.49,.30,.24,PNK); s.p(4,[.243,.022],(-.36,.49,.30),WH,r=(70,20,0),br=.27)
    gear(s,.58,.50,.20,.30,GOLD,8,.09,.3,10); s.cyl(.58,.50,.2,.07,.12,.03,STEEL)
    with s.group(): s.cone(.42,-.56,.28,.0,.0,.01,.0,WOOD); s.cyl(.42,-.56,.28,.27,.24,.03,RED,rt=(90,0,0)); s.cyl(.42,-.30,.28,.21,.14,.01,INK,rt=(90,0,0),op=1)
    s.tor(.42,-.32,.28,.27,.035,WH,rt=(90,0,0)); s.ball(-.40,-.50,.22,.15,CY); s.ball(-.66,-.62,.20,.11,YEL)
@scene
def minigolf(s):
    s.bg('#6e4322','#c98f52',0); s.box(0,0,.12,.88,.88,.14,.12,WOOD)
    with s.group(): s.box(0,0,.20,.74,.74,.08,.09,'matte:#35b04e'); s.cyl(.22,.20,.3,.17,.2,.01,INK,op=1)
    s.cyl(.22,.20,.10,.18,.02,.005,'matte:#07140a'); s.tor(.22,.20,.285,.175,.018,WH); s.cap((.22,.20,.2),(.22,.80,.62),.026,IV); s.poly(.23,.70,.60,[(0,-.17),(.46,0),(0,.17)],.022,.018,RED)
    s.ball(-.34,-.40,.46,.19,WH)
    for i in range(3): s.ball(-.16+i*.12,-.20+i*.12,.30,.026,'glow:#ffffff@1.0')
    s.ell(-.44,.40,.29,.20,.15,.05,'#2aa7e0'); s.box(.50,-.42,.40,.15,.15,.13,.03,GOLD,rt=(0,0,20))
@scene
def trade(s):
    s.bg('#0a2450','#4f9be0',1,.4,.5); s.poly(0,0,.42,[(-.62,-.44),(.50,-.44),(.78,-.06),(-.74,-.06)],.15,.04,'#d23a34'); s.box(0,-.02,.42,.74,.035,.16,.02,WH)
    for i,(x,y,m) in enumerate(((-.12,.10,BLU),(.16,.10,YEL),(.44,.10,GRN),(-.12,.31,ORG),(.16,.31,CY),(-.12,.52,PUR))): s.box(x,y,.42,.13,.095,.14,.015,m); [s.box(x+k,y,.565,.008,.075,.006,.004,m) for k in(-.07,0,.07)]
    s.box(-.50,.22,.42,.13,.24,.13,.03,WH); s.box(-.50,.34,.55,.10,.045,.02,.01,INK); s.cyl(-.50,.54,.42,.06,.10,.02,'#d23a34',rt=(90,0,0))
    s.wave(0,-.78,.52,1.2,.38,.28,.05,.03,9,'#1576c8'); s.wave(0,-.90,.84,1.2,.34,.06,.04,.03,8,'#0e5fae')
    s.cyl(.52,.54,.50,.25,.05,.03,GOLD); s.poly(.52,.54,.56,star(.15,.075),.02,.01,'metal:#fff0b0')
def suit(k):
    if k=='heart': return bez([(0,-.95),(.55,-.35),(.95,.25),(.70,.80),(.25,.78),(0,.45),(-.25,.78),(-.70,.80),(-.95,.25),(-.55,-.35)],8)
    if k=='spade': return bez([(0,1),(.45,.45),(.92,-.05),(.72,-.55),(.25,-.45),(0,-.32),(-.25,-.45),(-.72,-.55),(-.92,-.05),(-.45,.45)],8)
def scl(p,k,x=0,y=0): return [(x+a*k,y+b*k) for a,b in p]
def card(s,m,x,y,z,rz,sc=1,ry=0):
    return s.at(x,y,z,rz=rz,ry=ry,sc=sc)
@scene
def cards(s):
    s.bg('#0b4a34','#35b078',1)
    with card(s,0,-.30,-.02,.16,16): s.box(0,0,0,.40,.58,.035,.03,'#2a55c8'); s.box(0,0,.03,.33,.51,.01,.008,WH); s.box(0,0,.036,.31,.49,.01,.008,'#2a55c8'); gstar(s,0,0,.05,.2,GOLD,0,.02)
    with card(s,0,.06,.0,.30,2): s.box(0,0,0,.40,.58,.035,.03,WH); s.poly(0,0,.04,scl(suit('heart'),.24),.03,.02,RED)
    with card(s,0,.38,-.10,.46,-15): 
        s.box(0,0,0,.40,.58,.035,.03,WH); s.poly(0,.03,.045,scl(suit('spade'),.26),.035,.025,INK); s.poly(0,-.19,.045,[(-.02,.14),(.02,.14),(.09,-.06),(-.09,-.06)],.03,.01,INK); s.box(-.27,.44,.036,.09,.09,.004,.002,WH,tex=s.glyph('A'),tm=INK,ts=(.085,.085),zc=-1)
@scene
def fit(s):
    s.bg('#4d2a12','#d99a55',1)
    with s.group(): s.box(-.06,-.06,.10,.80,.80,.12,.10,WOODD); s.box(-.06,-.06,.22,.68,.68,.10,.05,WOODD,op=1)
    def pc(cs,m,z,dx=0,dy=0):
        with s.group():
            for x,y in cs: s.box(-.57+dx+x*.34,-.57+dy+y*.34,z,.168,.168,.10,.035,m,k=.0)
            st=set(cs)
            for x,y in cs:
                if (x+1,y) in st: s.box(-.57+dx+x*.34+.17,-.57+dy+y*.34,z,.1,.166,.099,.035,m)
                if (x,y+1) in st: s.box(-.57+dx+x*.34,-.57+dy+y*.34+.17,z,.166,.1,.099,.035,m)
    pc([(0,0),(0,1),(1,0)],'#2aa198',.24); pc([(0,2),(0,3),(1,3),(1,2)],'#e9a13b',.24); pc([(1,1),(2,1),(2,0),(3,0)],'#5b7fd8',.24)
    with s.at(.24,.22,.50,rz=-13): pc([(0,0),(0,1),(1,1),(1,0)][:3],'#e2506b',0,.44,.40)
def house(s,x,y,z,w,m,rf,sc=1):
    with s.at(x,y,z,sc=sc):
        s.box(0,0,0,w,.24,.22,.02,m); s.poly(0,.32,0,[(-w-.09,-.10),(w+.09,-.10),(0,.26)],.27,.03,rf); s.box(0,-.12,.225,.065,.12,.015,.01,WOODD); [s.box(k*w*.62,.02,.225,.055,.06,.015,.01,'glow:#ffdf8a@1.3') for k in(-1,1)]; s.box(w*.55,.48,-.05,.05,.12,.05,.01,'#c96b4a')
@scene
def town(s):
    s.bg('#2f7fd0','#b8e6ff',1,.5,.5); s.ball(.62,.66,.02,.17,'glow:#ffe08a@1.5'); cloud(s,-.55,.68,.12,.13)
    s.ell(0,-.78,.30,1.05,.44,.62,'matte:#5cb84c'); house(s,-.36,-.18,.40,.28,'#fff1d6',RED,1.05); house(s,.34,-.24,.52,.25,'#ffd9b0',BLU,.95)
    s.cap((.02,-.44,.86),(.02,-.24,.86),.035,WOODD); s.ball(.02,-.14,.86,.15,'#2a9a48'); s.ball(-.70,-.36,.62,.13,'#2a9a48'); s.ball(.74,-.40,.66,.12,'#37b35a')
    s.poly(0,-.70,.86,[(-.12,-.3),(.16,-.3),(.08,.18),(-.06,.18)],.05,.03,'#ead0a0',rt=(-30,0,0))
@scene
def colorcards(s):
    s.bg('#12305e','#4aa7e8',1)
    sh=(suit('heart'),star(1,.5),circ(.9),[(-.8,-.8),(.8,-.8),(.8,.8),(-.8,.8)])
    for i,m in enumerate(('#19b39a','#ff9f2e','#7a57e8','#ff5470')):
        with s.at(-.02,-.98,.10+i*.11,rz=(33-i*22)*.86):
            with s.at(0,1.0,0,sc=.92 if i<3 else 1.0): s.box(0,0,0,.33,.50,.035,.07,m); s.box(0,0,.03,.27,.44,.015,.05,'#fff6e6'); s.poly(0,.02,.055,scl(sh[i] if i else star(1,.62,4,45),.20),.035,.025,m); [s.ball(x,y,.045,.032,m) for x,y in((-.19,.36),(.19,-.36))]
@scene
def brawl(s):
    s.bg('#3b1670','#d8499a',1); s.poly(.30,.26,.06,star(.72,.44,11,8),.05,.03,YEL); s.poly(.30,.26,.12,star(.54,.34,11,20),.04,.02,'#fff4c8')
    with s.at(.24,.22,.44,rz=-42):
        with s.group(): s.ell(.03,.12,0,.37,.30,.28,RED); s.box(.02,-.10,0,.27,.20,.22,.14,RED,k=.08)
        s.ell(-.31,-.02,.16,.125,.25,.15,'#ff4a50',rt=(0,0,-16)); s.box(.02,-.34,0,.27,.10,.235,.08,WH); s.box(.02,-.34,.20,.10,.035,.05,.02,GOLD)
        for k in(-.13,.05,.22): s.cap((k,.24,.235),(k,.33,.16),.014,'#a3141f')
        s.tube([(.17*math.cos(t),-.46-t*.017,.17*math.sin(t)) for t in np.linspace(0,8*pi,72)],.032,STEEL)
    with s.at(-.60,-.62,.34,rz=-42): s.box(0,0,0,.28,.17,.24,.06,BLU); s.cyl(0,-.02,.25,.07,.03,.02,GOLD)
@scene
def train(s):
    s.bg('#2a6fc0','#c4ecff',1)
    s.poly(0,-.92,.10,[(-.62,-.3),(.62,-.3),(.34,.45),(-.34,.45)],.03,.01,'#8f7a66')
    with s.group(): s.box(0,.04,.42,.56,.68,.30,.20,'#fff4e0')
    s.box(0,-.30,.60,.565,.17,.14,.08,RED); s.box(0,.70,.40,.44,.05,.26,.04,'#7f8ba0')
    s.box(0,.26,.70,.45,.22,.03,.06,INK); s.box(0,.26,.73,.012,.22,.012,.01,'#fff4e0'); s.box(-.24,.32,.735,.08,.10,.004,.003,'glow:#bfe9ff@.7',rt=(0,0,-20))
    s.box(0,.585,.715,.20,.06,.02,.015,'glow:#ffb23a@1.6')
    for a in(-1,1): s.cyl(a*.36,-.28,.76,.10,.03,.02,GOLD); s.cyl(a*.36,-.28,.79,.07,.02,.01,'glow:#fff3c0@2.2')
    s.box(0,-.56,.70,.30,.07,.08,.03,'#3c465a'); s.cyl(0,-.28,.75,.08,.02,.01,GOLD)
    for a in(-1,1): s.cap((a*.34,-1.1,.24),(a*.25,-.60,.24),.03,STEEL)
@scene
def reversi(s):
    s.bg('#0c4a30','#2fae6a',0)
    for i in range(-1,3): s.box(i*.56-.28,0,.0,.014,1.4,.012,.004,'#06281a'); s.box(0,i*.56-.28,.0,1.4,.014,.012,.004,'#06281a')
    def disc(x,y,a,b,z=.12,rt=(0,0,0)):
        with s.at(x,y,z,*rt): s.cyl(0,0,.045,.235,.045,.035,a); s.cyl(0,0,-.045,.235,.045,.035,b)
    for x,y,k in((-1,1,0),(-1,0,1),(0,-1,1),(1,-1,0),(-1,-1,0),(1,1,1),(0,1,0)): disc(x*.56,y*.56,*((INK,WH) if k else (WH,INK)))
    disc(.18,.02,WH,INK,.52,(0,52,18))
@scene
def manabi(s):
    s.bg('#1455a8','#6ec6ff',1)
    with s.at(0,-.16,.16,rx=-8):
        s.box(0,0,0,.86,.56,.05,.04,'#e0483c')
        for a in(-1,1):
            s.box(a*.40,.02,.09,.40,.50,.045,.04,'#fffaf0',rt=(0,-a*7,0))
            for i in range(4): s.box(a*.42,.30-i*.18,.155,.26 if i<3 else .16,.018,.012,.006,'#a9bdd8',rt=(0,-a*7,0))
    with s.at(.20,.10,.62,rz=-38):
        s.cyl(0,.10,0,.105,.46,.01,YEL,rt=(90,0,0)); s.cone(0,-.48,0,.105,.03,.12,.005,'#f7d9a8',rt=(90,0,0)); s.cone(0,-.62,0,.036,.004,.045,.002,INK,rt=(90,0,0)); s.cyl(0,.60,0,.112,.055,.01,STEEL,rt=(90,0,0)); s.cyl(0,.70,0,.10,.07,.04,PNK,rt=(90,0,0))
    gstar(s,-.50,.60,.30,.27,GOLD,10)
@scene
def orchestra(s):
    s.bg('#4a0a1c','#d23a4a',1)
    with s.group(): s.ell(-.34,-.44,.30,.22,.165,.12,GOLD,rt=(0,0,22)); s.cap((-.15,-.38,.30),(-.15,.50,.30),.045,GOLD,k=.02)
    with s.group(): s.ell(.36,-.30,.30,.22,.165,.12,GOLD,rt=(0,0,22)); s.cap((.55,-.24,.30),(.55,.64,.30),.045,GOLD,k=.02)
    s.poly(.20,.50,.30,[(-.395,-.10),(.395,.04),(.395,.24),(-.395,.10)],.06,.03,GOLD)
    s.cap((-.78,-.78,.66),(.52,.22,.60),.034,WH,.016); s.ell(-.80,-.80,.66,.17,.11,.11,WOODD,rt=(0,0,38)); 
    for x,y,r in((.66,.40,.045),(.74,.22,.03),(.60,.08,.03)): s.ball(x,y,.60,r,'glow:#fff0b0@2.4')
@scene
def gomoku(s):
    s.bg('#a8702f','#edc27a',0)
    for i in range(-2,3): s.box(i*.36,0,.0,.012,1.4,.008,.003,INK); s.box(0,i*.36,.0,1.4,.012,.008,.003,INK)
    for i in range(-2,3): s.ell(i*.36,i*.36,.11,.168,.168,.11,'#15161f')
    for x,y in((-1,1),(0,1),(1,0),(1,-1),(-1,0),(2,0),(-2,1)): s.ell(x*.36,y*.36,.11,.168,.168,.11,WH)
@scene
def sudoku(s):
    s.bg('#1a3f8c','#6fb0ff',1); s.box(0,0,.08,.84,.84,.10,.10,'#26407c')
    for i,d in enumerate('53 7 1 48'):
        x,y=(i%3-1)*.52,(1-i//3)*.52
        if d==' ': s.box(x,y,.17,.235,.235,.03,.03,'#dfe9ff')
        elif d=='7': s.box(x,y,.42,.26,.26,.13,.06,YEL,rt=(0,0,-9),tex=s.glyph(d),tm=INK,ts=(.17,.17),zc=.08)
        else: s.box(x,y,.21,.235,.235,.09,.05,WH,tex=s.glyph(d),tm='#1d57c0',ts=(.145,.145),zc=.05)
@scene
def crates(s):
    s.bg('#8a5a2a','#f0c987',2)
    def cr(x,y,z,r,rz,m,m2):
        with s.at(x,y,z,rz=rz): 
            s.box(0,0,0,r*.92,r*.92,r*.5,.03,m)
            for a in(0,90): 
                with s.at(0,0,0,rz=a): s.box(0,r*.84,0,r,r*.16,r*.56,.03,m2); s.box(0,-r*.84,0,r,r*.16,r*.56,.03,m2)
            s.box(0,0,r*.12,r*1.10,r*.13,r*.40,.025,m2,rt=(0,0,45)); [s.cyl(a*r*.84,b*r*.84,r*.57,r*.055,.02,.01,GOLD) for a in(-1,1) for b in(-1,1)]
    cr(-.10,.10,.34,.60,-7,WOOD,WOODL); s.cyl(.58,-.58,.05,.30,.03,.02,GRN); s.cyl(.58,-.58,.09,.21,.02,.01,'#c9ffd8')
    s.poly(-.62,-.70,.08,[(-.10,-.05),(.30,-.05),(.30,-.16),(.56,.04),(.30,.24),(.30,.13),(-.10,.13)],.05,.03,WH)
@scene
def hop(s):
    s.bg('#2f8fe0','#bfeaff',1); s.ell(0,-1.02,.16,1.3,.42,.30,'matte:#58c04e'); cloud(s,-.62,.52,.08,.14)
    with s.at(-.12,-.06,.42,rz=-8):
        for a in(-1,1): s.ell(a*.17,.62,0,.10,.34,.08,WH,rt=(0,0,-a*10)); s.ell(a*.17,.62,.055,.055,.25,.04,'#ff9db5',rt=(0,0,-a*10))
        with s.group(): s.ell(0,.10,.02,.40,.36,.33,WH); s.ell(0,-.38,0,.29,.27,.25,WH,k=.08)
        eye(s,-.15,.14,.33,.062); eye(s,.15,.14,.33,.062); s.ell(0,.04,.36,.04,.028,.03,PNK); [s.ell(a*.25,.03,.28,.065,.04,.03,'#ffa9bf') for a in(-1,1)]
        s.tor(0,-.17,.02,.27,.06,RED,rt=(82,0,0)); s.cap((.22,-.20,.14),(.44,-.04,.02),.055,RED,.03)
        for a in(-1,1): s.ell(a*.20,-.66,.10,.14,.09,.17,WH); s.cap((a*.25,-.30,.10),(a*.42,-.18-.0,.18),.085,WH)
    s.cyl(.64,.34,.34,.20,.05,.03,GOLD); s.box(.64,.34,.395,.035,.10,.01,.01,'metal:#fff0b0')
@scene
def maze(s):
    s.bg('#caa868','#f1dfae',0); rows=["#########","#...#...#","###.#.#.#","#...#.#.#","#.###.#.#","#.....#.#","#.#####.#","#.......#","#########"]; c=.215
    for j,r in enumerate(rows):
        i=0
        while i<9:
            if r[i]=='#':
                k=i
                while k<9 and r[k]=='#': k+=1
                if k-i>1: s.box((i+k-1)/2*c-4*c,(4-j)*c,.14,(k-i)/2*c,c/2,.15,.045,'#2f9e44')
                i=k
            else: i+=1
    for i in range(9):
        j=0
        while j<9:
            if rows[j][i]=='#':
                k=j
                while k<9 and rows[k][i]=='#': k+=1
                if k-j>1: s.box((i-4)*c,(4-(j+k-1)/2)*c,.139,c/2,(k-j)/2*c,.15,.045,'#2f9e44')
                j=k
            else: j+=1
    s.cap((3*c,3*c,.1),(3*c,3*c+.10,.62),.022,IV); s.poly(3*c,3*c+.06,.60,[(0,-.10),(-.30,.02),(0,.14)],.02,.015,RED)
    [s.cyl(x*c,y*c,.10,.075,.03,.02,GOLD) for x,y in((-1,-1),(1,-3),(3,-1),(-3,1))]
    with s.group(): s.ell(-3*c,-3*c,.26,.13,.13,.17,YEL); s.ball(-3*c,-3*c+.05,.46,.105,'#fff0d0',k=.03)
    s.cyl(-3*c,-3*c+.09,.55,.14,.02,.015,BLU)
@scene
def shmup(s):
    s.bg('#1f7ad8','#b6e6ff',1); cloud(s,-.62,-.62,.06,.17); cloud(s,.60,.66,.06,.13)
    with s.at(-.14,-.06,.46,rz=-38):
        s.poly(0,0,0,[(0,.74),(-.56,-.50),(-.10,-.34)],.018,.012,WH,rt=(0,14,0)); s.poly(0,0,0,[(0,.74),(.10,-.34),(.56,-.50)],.018,.012,'#eaf2ff',rt=(0,-14,0)); s.poly(0,.0,-.04,[(0,.74),(-.10,-.36),(0,-.52),(.10,-.36)],.05,.02,'#ff5a4e')
        for k in(-1,1): s.cap((k*.30,-.62,-.05),(k*.30,-.86,-.05),.028,'glow:#ffffff@1.3',.01)
        for i in range(2): s.ell(0,.90+i*.20,.0,.05,.085,.05,'glow:#ffd24a@2.4')
    gear(s,.60,-.52,.24,.27,'metal:#e0824a',8,.09,.36); eye(s,.60,-.52,.33,.08)
@scene
def fishing(s):
    s.bg('#0b5f9e','#7fdcf2',1)
    s.cap((.30,1.1,.30),(.30,.52,.30),.010,WH)
    with s.group(): s.ball(.30,.40,.32,.155,RED)
    s.cyl(.30,.40,.32,.160,.022,.01,WH,rt=(90,0,0)); s.ell(.30,.32,.32,.145,.10,.145,WH); s.cap((.30,.55,.32),(.30,.62,.32),.028,YEL)
    s.wave(0,.24,.10,1.2,.05,.06,.03,.03,9,'#d8f6ff')
    with s.at(-.08,-.30,.36,rz=10):
        with s.group(): s.ell(0,0,0,.50,.29,.18,ORG); s.poly(-.56,0,0,bez([(.14,0),(-.10,.30),(-.26,.32),(-.16,0),(-.26,-.32),(-.10,-.30)],6),.045,.04,'#ff9d3a',k=.05); s.poly(.02,.30,0,bez([(-.24,-.06),(-.16,.16),(.10,.12),(.22,-.10)],6),.04,.03,'#ff9d3a',k=.04)
        s.ell(.08,-.10,.165,.12,.075,.03,'#ff9d3a',rt=(0,0,-24)); [s.tor(-.06-k*.15,0,.06,.20,.016,'#ffc27a',rt=(0,20,0)) for k in()]; s.ball(.31,.07,.135,.075,WH); s.ell(.325,.07,.20,.040,.046,.025,INK)
        for k in(0,1,2): s.ell(-.10-k*.14,.03,.165-.02*k,.022,.13-.02*k,.02,'#ffd08a')
    for x,y,r in((.62,.0,.06),(.70,.16,.04),(.60,-.52,.05)): s.ball(x,y,.3,r,'glass:#e8fbff'); s.ball(x-r*.3,y+r*.3,.3+r*.7,r*.22,'glow:#ffffff@1.2')
@scene
def mahjong(s):
    s.bg('#0b4d3a','#2fa67a',1)
    def pai(x,y,z,rz,f,sc=1):
        with s.at(x,y,z,rz=rz,sc=sc): s.box(0,0,-.10,.37,.50,.07,.05,'#1fa35e'); s.box(0,0,.03,.37,.50,.10,.06,'#fdf8ea'); f()
    def man(): s.box(0,.20,.131,.2,.2,.004,.002,'#fdf8ea',tex=s.glyph('五',bold=8),tm=INK,ts=(.17,.17),zc=-1); s.box(0,-.22,.131,.2,.2,.004,.002,'#fdf8ea',tex=s.glyph('萬',bold=6),tm=RED,ts=(.19,.19),zc=-1)
    def pin():
        for x,y,c in((0,.25,'#1f7a4a'),(-.0,0,RED),(0,-.25,'#1f4fae')): s.tor(x,y,.128,.095,.024,c); s.cyl(x,y,.13,.042,.012,.006,c)
    pai(.36,-.06,.20,-13,pin,1.02); pai(-.28,.06,.42,9,man,1.12)
@scene
def akin(s):
    s.bg('#1a1450','#6f56e0',3)
    with s.group(): s.ball(0,.14,.36,.52,'#ffd45e'); s.cone(0,-.36,.36,.30,.20,.18,.05,'#ffd45e',rt=(90,0,0),k=.16)
    for i in range(3): s.cyl(0,-.56-i*.105,.36,.215-.02*i,.05,.04,STEEL if i%2 else GOLD,rt=(90,0,0))
    s.ell(0,-.86,.36,.10,.05,.10,INK)
    eye(s,-.19,.14,.84,.085); eye(s,.19,.14,.84,.085); s.ell(0,-.07,.85,.075,.06,.03,'#a8323a'); [s.ell(a*.33,-.01,.74,.07,.045,.03,'#ff8f7a') for a in(-1,1)]; s.cap((-.27,.30,.83),(-.13,.33,.84),.018,INK); s.cap((.27,.34,.81),(.13,.31,.85),.018,INK)
    for a in(62,90,118): s.cap((.60*math.cos(math.radians(a)),.14+.60*math.sin(math.radians(a)),.30),(.72*math.cos(math.radians(a)),.14+.72*math.sin(math.radians(a)),.30),.028,'glow:#fff0a0@2')
    for x,y,z,r,a,m in((-.68,.42,.30,.21,14,CY),(.68,.30,.34,.24,-12,PNK)): s.box(x,y,z,r,r,.05,.045,m,rt=(0,0,a),tex=s.glyph('?'),tm='#ffffff',ts=(r*.68,r*.68),zc=.0)
KN=bez([(-.40,-.55),(.42,-.55),(.40,-.30),(.30,.02),(.32,.34),(.16,.60),(-.02,.72),(-.06,.86),(-.16,.68),(-.36,.48),(-.60,.20),(-.62,.04),(-.44,-.04),(-.28,.08),(-.06,.08),(-.20,-.14),(-.34,-.36)],7)
@scene
def chess(s):
    s.bg('#3a2418','#a87a4c',0)
    for i in range(-2,3):
        for j in range(-2,3): s.box(i*.48,j*.48,.0,.238,.238,.03,.012,'#e8cfa0' if (i+j)%2 else '#7a4526')
    with s.at(.04,-.02,.40):
        with s.group(): s.poly(0,.06,0,KN,.16,.09,IV); s.cyl(-.20,.42,.17,.04,.03,.01,INK,op=1,k=.02)
        s.ball(-.20,.40,.145,.045,INK); s.box(0,-.60,0,.50,.09,.24,.07,IV); s.box(0,-.46,0,.42,.05,.20,.045,GOLD)
        for k in range(5): s.cap((.20-.0*k,.52-k*.20,.13),(.36-.02*k,.44-k*.20,.05),.05,'#c79a55')
        s.cap((-.52,.10,.13),(-.46,.12,.15),.018,INK)
@scene
def wordwolf(s):
    s.bg('#140f3c','#5a45b8',3); s.ball(-.60,.62,.04,.20,'glow:#ffe9a0@1.5')
    with s.at(.0,.02,.34):
        for a in(-1,1): s.poly(a*.36,.46,-.02,[(-.20,-.20),(.20,-.20),(a*.08,.36)],.10,.05,'#7d86b8'); s.poly(a*.36,.44,.08,[(-.10,-.12),(.10,-.12),(a*.05,.20)],.03,.02,PNK)
        with s.group(): s.ell(0,0,0,.56,.50,.34,'#8f99cc'); s.ell(0,-.20,.24,.25,.20,.20,'#f1f2fb',k=.05)
        for a in(-1,1): s.ell(a*.22,.12,.31,.10,.075,.05,'glow:#ffd640@1.5',rt=(0,0,a*18)); s.ell(a*.22,.12,.35,.024,.06,.03,INK); s.poly(a*.42,-.18,.12,[(-.10,.14),(.10,.10),(a*.24,-.10),(0,-.16)],.06,.04,'#8f99cc'); s.cone(a*.08,-.36,.40,.03,.002,.05,.002,WH,rt=(90,0,0))
        s.ell(0,-.11,.44,.075,.055,.05,INK)
    with s.at(.48,-.62,.76,rz=4):
        with s.group(): s.box(0,0,0,.36,.20,.05,.045,WH,tex=s.glyph('???'),tm=PUR,ts=(.25,.25),zc=.02); s.poly(-.20,.22,0,[(-.08,-.06),(.10,-.06),(-.10,.14)],.045,.03,WH)
@scene
def puff(s):
    s.bg('#3f9cf0','#d4f1ff',1); s.ell(0,-1.04,.10,1.3,.40,.30,'matte:#62c755'); W2='#fffafc'
    with s.group():
        s.ball(0,-.06,.40,.46,W2)
        for a in range(9): t=2*pi*a/9+.2; s.ball(.36*math.cos(t),-.04+.36*math.sin(t),.36,.21,W2,k=.05)
        s.ball(0,.44,.38,.16,W2,k=.05); s.ball(.12,.60,.38,.09,W2,k=.04)
    eye(s,-.17,.04,.84,.075); eye(s,.17,.04,.84,.075); s.ell(0,-.14,.86,.05,.04,.03,'#d8415f'); [s.ell(a*.32,-.10,.78,.085,.055,.03,'#ff9dbd') for a in(-1,1)]
    for a in(-1,1): s.ell(a*.24,-.62,.52,.17,.10,.20,ORG)
    gstar(s,.66,.56,.34,.24,GOLD,-12); gstar(s,-.70,.42,.28,.15,GOLD,14)
@scene
def sports(s):
    s.bg('#1590d8','#bdeeff',1,.5,.55); s.ball(.60,.64,.0,.20,'glow:#ffdf7a@1.6'); s.wave(0,-.86,.20,1.3,.40,.20,.05,.03,9,'#19b3d0'); s.ell(-.06,-.60,.34,.82,.22,.34,'matte:#f7dfa4'); s.ell(-.22,-.46,.30,.50,.16,.24,'matte:#5fc257'); palm(s,-.42,-.42,.40,.95)
    with s.at(.36,-.30,.72):
        s.ball(0,0,0,.34,WH)
        for rt in((0,0,0),(0,0,60),(0,0,120)): s.p(4,[.30,.05],(0,0,.06),BLU if rt[2]==0 else (YEL if rt[2]==60 else RED),r=(62,0,rt[2]),br=.36)
@scene
def galaxy(s):
    s.bg('#0c0638','#5a2ab8',3); s.ell(0,-.92,.22,.78,.62,.60,'matte:#4cc65a'); [s.ell(x,y,z,r,r*.8,.05,'matte:#2f9e48') for x,y,z,r in((-.30,-.52,.70,.13),(.34,-.62,.66,.15))]
    with s.at(-.04,.06,.46,rz=6):
        with s.group(): s.ell(0,.10,0,.40,.37,.34,'#fff6e2')
        with s.group(): s.ell(0,-.32,0,.23,.22,.20,'#fff6e2')
        eye(s,-.14,.10,.33,.075); eye(s,.14,.10,.33,.075); [s.ell(a*.25,-.03,.27,.065,.042,.03,'#ff9ab0') for a in(-1,1)]; s.tube([(.06*math.cos(a),-.02+.05*math.sin(a),.355) for a in np.linspace(pi*1.1,pi*1.9,6)],.014,INK)
        for a in(-1,1): s.tube([(a*(.12+.12*t),.42+.26*t-.05*t*t,.02) for t in np.linspace(0,1,5)],.022,INK); s.ball(a*.25,.66,.02,.075,YEL); s.cap((a*.18,-.26,.06),(a*.40,-.10,.12),.075,'#fff6e2'); s.ell(a*.14,-.54,.06,.12,.08,.14,ORG)
        s.tor(0,-.19,.0,.23,.065,RED,rt=(82,0,0)); s.poly(.30,-.24,-.04,bez([(-.12,.06),(.20,.12),(.36,-.02),(.16,-.08),(-.10,-.06)],6),.03,.025,RED)
    gstar(s,.64,.48,.34,.27,GOLD,-14); s.ball(-.68,.56,.10,.13,'#ff8f5a'); s.p(4,[.21,.022],(-.68,.56,.10),'#ffd9a0',r=(68,0,20),br=.24)
@scene
def invade(s):
    s.bg('#060a2a','#27408f',3); A=["X.......X",".X.XXX.X.",".XXXXXXX.","XXwwwwwXX","XXwkkwwXX","XXwkkwwXX","XXwwwwwXX",".XXXXXXX.","X..X.X..X"]; c=.128; C={'X':'#ff5fa8','w':WH,'k':'#2b1a5e'}
    for j,r in enumerate(A):
        for i,k in enumerate(r):
            if k!='.': s.box((i-4)*c,.82-j*c,.26 if k=='X' else .30,c*.485,c*.485,.10,.022,C[k])
    with s.group(): s.box(0,-.82,.26,.34,.08,.14,.05,CY); s.ell(0,-.74,.28,.17,.13,.14,YEL); s.cap((0,-.68,.26),(0,-.57,.26),.05,CY)
    s.cap((0,-.47,.28),(0,-.40,.28),.026,'glow:#ffe070@2.6')
    for x,y in((-.66,-.36),(.62,-.30)): s.cap((x,y,.28),(x,y-.12,.28),.024,'glow:#ff6a8a@2.4')
@scene
def headkick(s):
    s.bg('#1d6fd8','#a8ddff',1); s.box(0,-1.0,.10,1.4,.34,.12,.02,'#3fae4a')
    with s.at(-.22,.14,.40,rz=8):
        with s.group(): s.ell(0,0,0,.52,.50,.42,'#ffcf9f'); [s.ball(a*.52,-.04,0,.10,'#ffcf9f',k=.02) for a in(-1,1)]
        with s.group(): s.ell(0,.17,-.07,.55,.43,.44,'#4a2513'); s.box(0,-.22,.40,.7,.35,.55,.12,'#4a2513',op=1,k=.05)
        s.poly(.02,.24,.34,bez([(-.38,.02),(-.10,.18),(.34,.10),(.22,-.05),(.02,.04),(-.16,-.06)],6),.09,.05,'#4a2513')
        eye(s,-.17,-.02,.41,.085); eye(s,.19,-.02,.41,.085); s.cap((-.29,.13,.40),(-.09,.10,.44),.026,'#4a2513'); s.cap((.31,.13,.40),(.11,.10,.44),.026,'#4a2513'); s.tube([(.02+.13*math.cos(a),-.20+.08*math.sin(a),.40) for a in np.linspace(pi*1.05,pi*1.95,7)],.024,'#a8323a')
    with s.group(): s.ell(-.16,-.56,.34,.27,.22,.20,RED)
    s.cap((.02,-.70,.40),(.24,-.72,.50),.085,'#ffcf9f'); s.ell(.32,-.72,.52,.13,.09,.10,YEL)
    with s.at(.58,-.40,.60,rx=20,ry=-16):
        s.ball(0,0,0,.29,WH)
        ph=(1+5**.5)/2
        for a in(-1,1):
            for b in(-ph,ph):
                for q in((0,a,b),(a,b,0),(b,0,a)):
                    n=np.array(q)/math.hypot(1,ph); 
                    if n[2]<-.3: continue
                    x=np.cross([.3,1,.1],n); x/=np.linalg.norm(x); s.p(6,[.03,.012],tuple(n*.268),INK,R0=np.stack([x,np.cross(n,x),n],1),pts=circ(.105,5),br=.12)
@scene
def diamond(s):
    s.bg('#0f5a30','#58c06a',1); s.box(0,-.0,.03,.62,.62,.05,.05,'matte:#c98a52',rt=(0,0,45)); s.box(0,0,.07,.42,.42,.04,.04,'matte:#46ad56',rt=(0,0,45))
    for x,y in((0,.76),(.76,0),(-.76,0)): s.box(x,y,.12,.095,.095,.04,.02,WH,rt=(0,0,45))
    s.cap((-.62,-.66,.40),(.10,.06,.46),.058,WOODL,.13); s.cap((.10,.06,.46),(.42,.38,.48),.13,WOODL,.145); s.cap((-.70,-.74,.40),(-.38,-.42,.42),.066,INK); s.ball(-.74,-.78,.40,.095,WOODD)
    with s.at(.36,-.36,.62):
        s.ball(0,0,0,.33,WH)
        for a in(-1,1):
            c=[(a*(.40-.26*math.cos(t)),.30*math.sin(t)) for t in np.linspace(-1.0,1.0,11)]; P=[(x,y,math.sqrt(max(0,.331**2-x*x-y*y))) for x,y in c if x*x+y*y<.105]; s.tube(P,.013,RED)
            for x,y,z in P[1:-1:1]: s.cap((x-.035,y+.02*a,z),(x+.035,y-.02*a,z),.010,RED)
@scene
def highbar(s):
    s.bg('#ff7a4a','#3a2178',1,.0,-.25); s.ball(0,-.30,.02,.44,'glow:#ffc860@1.35')
    for a in(-1,1): s.cap((a*.76,-1.1,.24),(a*.76,.46,.24),.042,STEEL); s.ball(a*.76,.46,.24,.062,GOLD)
    s.cap((-.76,.46,.24),(.76,.46,.24),.034,STEEL)
    SK='#ffcf9f'
    with s.at(.0,.46,.34,rz=50,sc=.80):
        for a in(-1,1): s.cap((a*.075,.0,.03),(a*.10,-.34,.02),.045,SK)
        s.ball(0,-.36,.06,.125,SK); s.ell(0,-.32,.0,.13,.13,.12,'#3a2010'); s.cap((0,-.52,.02),(0,-.80,.02),.125,RED,.105); s.box(0,-.70,.02,.12,.02,.12,.01,WH)
        for a in(-1,1): s.cap((a*.05,-.88,.02),(a*.045,-1.24,.03),.066,WH,.05); s.ell(a*.045,-1.31,.03,.05,.085,.05,WH)
    s.tube([(.92*math.cos(a),.46+.92*math.sin(a),.10) for a in np.linspace(math.radians(222),math.radians(300),12)],.004,'glow:#fff0c0@1.4',.030)
@scene
def rail(s):
    s.bg('#f6c983','#5f8f8a',1,.0,-.2); BK='#26323c'; RD='#b83a26'
    s.box(0,-.80,.0,1.5,.05,.34,.02,'#8a6a48')
    for i in range(-4,5): s.box(i*.27,-.73,.02,.055,.035,.30,.01,'#6b4a30')
    for z in(-.17,.22): s.cap((-1.4,-.67,z),(1.4,-.67,z),.022,STEEL)
    s.cap((-.62,-.10,.05),(.34,-.10,.05),.27,BK); s.ball(-.86,-.10,.05,.10,GOLD)
    for x in(-.50,-.10): s.cap((x,-.10,.05),(x+.02,-.10,.05),.283,GOLD)
    s.cap((-.55,.10,.05),(-.55,.44,.05),.085,BK,.12); s.cap((-.55,.44,.05),(-.55,.50,.05),.15,GOLD); s.ball(-.12,.20,.05,.12,GOLD)
    s.box(.60,.10,.05,.27,.42,.30,.04,RD); s.box(.60,.56,.05,.34,.04,.36,.03,BK); s.box(.60,.24,.36,.14,.12,.012,.01,'glow:#ffe2a0@1.2')
    s.box(.02,-.42,.05,.86,.07,.24,.03,RD)
    for x in(-.52,-.06,.42,.74): s.cap((x,-.48,.27),(x,-.48,.33),.185,RD); s.cap((x,-.48,.33),(x,-.48,.35),.07,GOLD)
    for x,y,r in((-.44,.74,.17),(-.18,.90,.21),(.14,.98,.19)): s.ball(x,y,-.05,r,WH)
@scene
def fujisawa(s):
    s.bg('#7fcdf0','#2f8fcf',1,.3,.5); WT='#ffffff'; OR='#ff8a3c'; BK='#26323c'
    s.box(0,-1.02,.3,1.6,.22,.9,.05,'#1f8fc4')
    s.ball(.42,-1.02,-.02,.60,'#4fa564'); 
    for x,y,r in((.02,-.52,.17),(.82,-.56,.19),(.22,-.42,.14)): s.ball(x,y,.12,r,'#3c8f50')
    s.cap((.46,-.45,.02),(.46,.42,.02),.115,WT); s.box(.46,.50,.02,.20,.035,.20,.02,BK); s.cap((.46,.56,.02),(.46,.72,.02),.13,'glow:#fff0b8@1.3'); s.ball(.46,.86,.02,.15,OR)
    for y in(-.18,.14): s.cap((.46,y,.02),(.46,y+.07,.02),.122,OR)
    a,b,c,d,e=(-.58,-.52,.62),(.14,-.52,.62),(-.37,-.06,.62),(-.25,-.52,.62),(.02,-.04,.62)
    for x,y,_ in(a,b): s.tube([(x+.25*math.cos(t),y+.25*math.sin(t),.62) for t in np.linspace(0,2*pi,30)],.042,BK); s.ball(x,y,.62,.05,STEEL)
    for p,q in((a,c),(a,d),(c,d),(c,e),(d,e),(e,b)): s.cap(p,q,.034,OR)
    s.cap(c,(-.40,.06,.62),.026,STEEL); s.cap((-.49,.09,.62),(-.32,.09,.62),.045,BK); s.cap(e,(-.02,.14,.62),.026,STEEL); s.cap((-.02,.14,.50),(-.02,.14,.74),.030,BK); s.box(.17,.04,.62,.12,.09,.12,.02,'#c08a4e')
def render(n,N,spp):
    s=Sc(n); S[n](s); f=s.write(); o='%s/%s.ppm'%(W,n); r=subprocess.run(['nice','-n','19',D+'/game-icons',f,str(N),str(spp)],stdout=open(o,'wb')); 
    if r.returncode: raise SystemExit('%s failed %d'%(n,r.returncode))
    return Image.open(o).convert('RGB')
if __name__=='__main__':
    import time; N,spp=int(sys.argv[1]),int(sys.argv[2]); ids=sys.argv[3:] or list(S)
    for n in ids: t=time.time(); render(n,N,spp).save('%s/%s.png'%(W,n)); print(n,'%.1fs'%(time.time()-t),flush=True)
