# 曲の 譜面を 指揮者ゲーム用の MIDI に する：python3 tomidi.py <曲> <出力先>。音は 作らず、鳴らすはずの 音符を 書きとめる。さいごに しめの 和音を つける
import sys,re,struct
SONG,OUT=sys.argv[1],sys.argv[2]
from songs import S as SS
OLD=dict(egg=('egg.py',[],'G'),rock=('rock.py',[],''),box=('box.py',[],''),walz3=('walz.py',['3'],''),boss1=('boss.py',['1'],''),toy=('toy.py',[],''),main6=('ok/main6.py',[],''),wind=('ok/wind.py',[],''),over=('ok/over.py',[],''))
EV=[] # (秒, 楽器, 高さ, 秒, 強さ)
REC='''
class Mix:
    def __init__(s,sec=0): s.st={}; s.n=1
    def bus(s,k): return None
    def note(s,k,t,m,dur,v,**kw): EV.append((t,k,m,dur,v))
    def raw(s,k,t,x,g,**kw):
        for a,l in SMP:
            if any(q is x for q in l()): EV.append((t,a,38 if a=='sn' else 36,.2,min(1,max(.25,(g+32)/18)))); return
    def synth(s,k,t,y): pass
'''
def flat(o):
    if isinstance(o,(list,tuple)): return [z for q in o for z in flat(q)]
    return [o]
g=globals(); SMP=[('sn',lambda:flat(g['SN'])),('bd',lambda:flat(g['BD'])),('cy',lambda:flat(g['CR']))]
def over():
    def timp(x,beat,m,g=-13,v=1): EV.append((T(x)+beat*b,'timp',36+(m-36)%12 if (m-36)%12<=12 else m,.6,[.45,.65,.9][v]))
    def troll(x,beats,m,g=-15): [EV.append((T(x)+i*b/4,'timp',36+(m-36)%12,.2,.3+.55*i/(beats*4))) for i in range(int(beats*4))]
    def ccre(x,s='2',g=-19): EV.append((T(x),'cy',36,1,.6))
    globals().update(timp=timp,troll=troll,ccre=ccre)
if SONG in SS:
    q=SS[SONG]; q['form']=[(n,l.replace('D:ekk','D:kick').replace('D:esn','D:snr').replace('B:syb','B:cb')) for n,l in q['form']]
    PS_=open('pack.py').read(); sys.argv=['pack.py',SONG]; PA_=PS_.index("if SG['sw']:"); PE_=PS_.rindex('TWICE=NAME')
    exec(PS_[:PA_]); exec(REC); exec(PS_[PA_:PE_]); over(); fm=SG['form']; FORM=[(n,len(SC[n][0]),sec(n,l)) for n,l in fm]; BP,BB_=SG['bpm'],SG['bb']
    def syn(kind,t0,m,d,v,p=0): EV.append((t0,kind,m,d,.62*(.5+.5*v)))
    ton=chord(SC['A'][0][0])[1] if SONG!='jazz' else [0,4,7]
else:
    f,av,_=OLD[SONG]; PS_=open(f).read(); sys.argv=[f]+av; i=PS_.find("\ntail=open('theme.py')") if SONG in('main6','wind') else PS_.rfind("\nif __name__=='__main__'"); j=PS_.rfind('\nrender('); PS_=PS_[:max(i,j)] if max(i,j)>0 else PS_
    if 'class UpMix' in PS_: PA_=PS_.index('class UpMix'); exec(PS_[:PA_]); exec(REC); exec(PS_[PA_:])
    else: exec(PS_); exec(REC)
    def tine(t0,m,v,pan=0): EV.append((t0,'mbx',m,.5,.85*v if v<1 else .8))
    over(); BP,BB_=BPM,round(bar/b)
    ton=dict(egg=[5,9,0],rock=[4,8,11],box=[9,0,4],walz3=[7,11,2],boss1=[2,5,9],toy=[2,6,9],wind=[7,11,2],over=[10,2,5],main6=[10,2,5]).get(SONG); 
    if SONG in('main6','wind'): FORM=[(n,l,FN[n]) for n,l in FORM_]
    if SONG=='over': FORM=[('Fan',4,lambda p:fan()),('S',24,lambda p:sl(0))]; BB_=4
    print('H',list(H.items())[:3],'BPM',BP,BB_,[f_[:2] for f_ in FORM])
M=Mix(9e9); T00_=T(0); pos=0
for n,l,f_ in FORM: f_(pos); pos+=l
SEG_=[(T00_,BP,0)] # (秒, 速さ, 拍)
if SONG=='over': SEG_=[(T00_,F_B,0),(FEND,S_B,16)]; tempo(S_B,FEND-4*SBAR); BP=F_B
def beat_(t): z=[q for q in SEG_ if q[0]<=t+.03] or SEG_[:1]; return max(0,z[-1][2]+(t-z[-1][0])*z[-1][1]/60)
if ton is None:
    import collections; first=[e for e in EV if e[1] in('cb','cbP','vc','tu','sb')]; c=collections.Counter(int(e[2])%12 for e in EV if e[0]>T(FORM[0][1]) and e[0]<T(FORM[0][1]+1)); print('first bar',c.most_common(4)); ton=[x for x,_ in c.most_common(3)]
EV[:]=[e for e in EV if e[0]<T(pos)-.02]
r=ton[0]; soft=SONG in('box','think','crystal','trench','onsen','doll','mystery','moon','ghost')
near_=lambda pc,c:min((m for m in range(c-6,c+7) if m%12==pc),key=lambda m:abs(m-c))
NOEND=SONG=='main6'
for k,m in [] if NOEND else [('cb',near_(r,36)),('vc',near_(r,48)),('vc',near_(ton[2],54)),('vla',near_(ton[1],60)),('vln2',near_(ton[2],68)),('vln',near_(r,76))]+([('harp',near_(ton[i%3],60+i*5)) for i in range(6)] if soft else [('hn',near_(ton[1],58)),('hn',near_(ton[2],62)),('tp',near_(r,72)),('tb',near_(r,50)),('timp',36+r%12),('bd',36),('cy',36),('fl',near_(ton[2],82)),('ob',near_(ton[1],78))]): EV.append((T(pos),k,m,(BB_-.25)*b if k not in('bd','cy','timp') else .5,.42 if soft else .85))
# 楽器 → 指揮者ゲームの 席
MAP={'fl':'fl','flS':'fl','pic':'fl','ob':'ob','cl':'cl','fg':'fg','hn':'hn','hnS':'hn','tp':'tp','tpS':'tp','tb':'tb','tbS':'tb','tu':'tu','vln':'vln1','vlnS':'vln1','vlnP':'vln1','vln2':'vln2','vla':'vla','vlaS':'vla','vlaP':'vla','vc':'vc','vcS':'vc','vcP':'vc','cb':'cb','cbP':'cb','cbS':'cb','sb':'cb','harp':'harp','pno':'harp','kot':'harp','sit':'harp','mbx':'gl' if SONG=='box' else 'harp','gl':'gl','gls':'gl','bell':'gl','cel':'gl','vib':'vib','mar':'mar','stl':'mar','sof':'cl','pul':'ob','sqw':'cl','chp':'mar','timp':'timp','bd':'perc','cy':'cym','sn':'sn','choir':None}
RNG_={'fl':(60,96),'ob':(58,88),'cl':(50,91),'fg':(34,72),'hn':(41,77),'tp':(54,82),'tb':(40,70),'tu':(28,58),'vln1':(55,100),'vln2':(55,96),'vla':(48,84),'vc':(36,74),'cb':(28,55),'harp':(28,96),'gl':(72,103),'vib':(53,89),'mar':(45,93),'timp':(36,52),'perc':(36,36),'cym':(36,36),'sn':(38,38)}
PZ={'vlnP','vlaP','vcP','cbP','vlnS','vlaS','vcS','cbS','flS','tpS','hnS','tbS'}
PPQ_=480; tr={}; drop={}
for t,k,m,d,v in EV:
    s=MAP.get(k,'?')
    if not s: drop[k]=drop.get(k,0)+1; continue
    if s=='?': raise SystemExit('unknown '+k)
    lo,hi=RNG_[s]; m=int(round(m))
    if lo==hi: m=lo
    while m<lo: m+=12
    while m>hi: m-=12
    bt=beat_(t); q=round(bt*24)/24 
    if abs(q*2-round(q*2))<.09: q=round(q*2)/2
    d=d/b; d=min(d,.22) if k in PZ else max(.12,d); tr.setdefault(s,{}); key=(int(q*PPQ_),m); o=tr[s].get(key); vv=int(max(18,min(120,24+96*v))); tr[s][key]=(max(int(d*PPQ_),o[0] if o else 0),max(vv,o[1] if o else 0))
ORD=['fl','ob','cl','fg','hn','tp','tb','tu','timp','perc','cym','sn','gl','vib','mar','harp','vln1','vln2','vla','vc','cb']
def vl(n):
    o=[n&127]; n>>=7
    while n: o.insert(0,n&127|128); n>>=7
    return bytes(o)
def chunk(ev):
    ev.sort(key=lambda e:(e[0],e[1])); o=b''; p=0
    for t,_,d in ev: o+=vl(t-p)+d; p=t
    o+=b'\x00\xff\x2f\x00'; return b'MTrk'+struct.pack('>I',len(o))+o
ENDT=(pos+(0 if NOEND else 1))*BB_*PPQ_; us=int(6e7/BP); trk=[chunk([*[(q[2]*PPQ_,0,b'\xff\x51\x03'+int(6e7/q[1]).to_bytes(3,'big')) for q in SEG_],(0,0,b'\xff\x58\x04'+bytes([BB_,2,24,8])),(ENDT,9,b'\xff\x06\x01.')])]; names=[]
for s in ORD:
    if s not in tr or len(tr[s])<3: continue
    ns=sorted(tr[s].items()); byp={}; ev=[(0,0,b'\xff\x03'+vl(len(s))+s.encode())]
    for (t,p),(d,v) in ns: byp.setdefault(p,[]).append([t,d,v])
    for p,l in byp.items():
        for i,(t,d,v) in enumerate(l):
            e=min(t+d,ENDT,l[i+1][0] if i+1<len(l) else ENDT); 
            if e<=t: continue
            ev+=[(t,2,bytes([0x90,p,v])),(e,1,bytes([0x80,p,0]))]
    trk.append(chunk(ev)); names.append((s,len(ns)))
open(OUT,'wb').write(b'MThd'+struct.pack('>IHHH',6,1,len(trk),PPQ_)+b''.join(trk)); print(SONG,'bars',pos+1,'sec',round((pos+1)*bar),names,'dropped',drop)
