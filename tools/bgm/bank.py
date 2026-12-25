import os,re,glob,wave,numpy as np
SR=44100; L=os.environ.get('BGM_LIB','lib').rstrip('/')+'/'; V=L+'VSCO-2-CE/'; C=L+'VCSL/Idiophones/Struck Idiophones/'
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def load(f):
    w=wave.open(f); n=w.getnframes(); sw=w.getsampwidth(); ch=w.getnchannels(); b=w.readframes(n); sr=w.getframerate()
    if sw==2: x=np.frombuffer(b,'<i2').astype(np.float32)/32768
    elif sw==3:
        a=np.frombuffer(b,np.uint8).reshape(-1,3).astype(np.int32); x=((a[:,0]|(a[:,1]<<8)|(a[:,2]<<16))<<8>>8).astype(np.float32)/8388608
    else: x=np.frombuffer(b,'<i4').astype(np.float32)/2147483648
    x=x.reshape(-1,ch); x=np.repeat(x,2,1) if ch==1 else x[:,:2]
    if sr!=SR: t=np.arange(int(len(x)*SR/sr))*sr/SR; i=np.arange(len(x)); x=np.stack([np.interp(t,i,x[:,k]) for k in(0,1)],1).astype(np.float32)
    return x
# 名前: (フォルダ, ファイル名の型, 音域の下限, 上限, 伸ばす音か)
I={
 'vln':('Strings/Violin Section',r'susVib',1),'vlnS':('Strings/Violin Section',r'[Ss]pic',0),'vlnP':('Strings/Violin Section',r'[Pp]izz',0),
 'vla':('Strings/Viola Section',r'susvib|susVib',1),'vlaS':('Strings/Viola Section',r'[Ss]pic',0),'vlaP':('Strings/Viola Section',r'[Pp]izz',0),
 'vc':('Strings/Cello Section',r'susvib|susVib',1),'vcS':('Strings/Cello Section',r'[Ss]pic',0),'vcP':('Strings/Cello Section',r'[Pp]izz',0),
 'cb':('Strings/Solo Contrabass',r'[Ss]us|[Aa]rco',1),'cbP':('Strings/Solo Contrabass',r'[Pp]izz',0),
 'hn':('Brass/F Horn/sus','',1),'hnS':('Brass/F Horn/stac','',0),'tp':('Brass/Trumpet/sus$|Brass/Trumpet/susvib','',1),'tpS':('Brass/Trumpet/stac','',0),
 'tb':('Brass/Tenor Trombone/sus','',1),'tbS':('Brass/Tenor Trombone/stac','',0),'tu':('Brass/Tuba/sus','',1),
 'fl':('Woodwinds/Flute/susvib','',1),'flS':('Woodwinds/Flute/stac','',0),'ob':('Woodwinds/Oboe',r'[Ss]us',1),'cl':('Woodwinds/Clarinet',r'[Ss]us',1),'fg':('Woodwinds/Bassoon',r'[Ss]us',1),
 'pno':(L+'VCSL/Chordophones/Zithers/Grand Piano, Steinway B/Sus','',0),'harp':('Strings/Harp','',0),'gl':(C+'Glockenspiel',r'medium|soft|loud',0),'vib':(C+'Vibraphone',r'soft|hard',0),'bell':(C+'Tubular Bells 1','',0),'mar':(C+'Marimba',r'hit',0)}
def files(k):
    d,pat,_=I[k]; out=[]
    for dd in d.split('|'):
        ex=dd.endswith('$'); dd=dd.rstrip('$'); base=dd if dd.startswith('/') else V+dd
        out+=[f for f in glob.glob(base+'/**/*.wav',recursive=True) if re.search(pat,os.path.basename(f)) or (pat and re.search(pat,os.path.dirname(f)[len(base):]))]
    return sorted(set(out))
def f0(x,exp):  # 期待の音程の近く（±1.6半音）で、倍音のそろい方が いちばん良い所
    s=x.mean(1); e=np.abs(s); a=int(np.argmax(e>e.max()*.25))+int(.06*SR); s=s[a:a+SR]; 
    if len(s)<4000: return exp,0
    n=1<<18; sp=np.abs(np.fft.rfft(s*np.hanning(len(s)),n)); best=(-1,exp)
    c=np.arange(-1.6,1.61,.02); f=440*2**((exp+c-69)/12); sc=np.zeros(len(c))
    for h,w in((1,1),(2,.8),(3,.6),(4,.5)):
        i=np.minimum((f*h*n/SR).round().astype(int),len(sp)-1); sc+=w*sp[i]
    j=int(sc.argmax()); return exp+c[j],sc[j]
def note(f):
    m=re.search(r'(?:^|_)([A-G])(#?)(-?\d)(?=_|\.|-)',os.path.basename(f)); return None if not m else 12*(int(m[3])+2)+PC[m[1]]+(m[2]=='#')
_c={}
def bank(k,octv=None):
    if k in _c: return _c[k]
    fs=[(f,note(f)) for f in files(k)]; fs=[a for a in fs if a[1] is not None]
    if octv is None: # 命名のオクターブのずれを 全体で 1つ 決める
        sc={}
        for o in(-12,0,12):
            t=0
            for f,n in fs[::max(1,len(fs)//8)]:
                x=load(f); p,s=f0(x,n+o); q=f0(x,n+o-12)[1]; r=f0(x,n+o+12)[1]; t+=s/(max(s,q,r)+1e-9)
            sc[o]=t
        octv=max(sc,key=sc.get)
    S=[]
    for f,n in fs:
        x=load(f); e=np.abs(x).max(1); pk=e.max()
        if pk<1e-4: continue
        st=max(0,int(np.argmax(e>pk*.03))-int(.004*SR)); x=x[st:]; p,_=f0(x,n+octv); w=x[int(.05*SR):int(1.2*SR)] if I[k][2] else x[:int(.35*SR)]
        S.append(dict(n=n+octv,p=p,x=x,rms=float(np.sqrt((w**2).mean())+1e-9),f=os.path.basename(f)))
    by={}
    for s in S: by.setdefault(s['n'],[]).append(s)
    for n in by: by[n].sort(key=lambda s:s['rms'])
    _c[k]=(by,octv); return _c[k]
if __name__=='__main__':
    import sys
    for k in (sys.argv[1:] or I):
        by,o=bank(k); d=[s['p']-s['n'] for n in by for s in by[n]]; ln=[len(s['x'])/SR for n in by for s in by[n]]
        print('%-5s oct%+3d notes %2d (%s-%s) n=%3d tune med%+.2f max%.2f len %.1f-%.1f layers %s'%(k,o,len(by),min(by),max(by),len(d),np.median(d),max(map(abs,d)),min(ln),max(ln),sorted({len(v) for v in by.values()})),flush=True)
