# できた曲（packlog/*.ok）を 検査して mp3 にし、show.js / tunes.js に 登録する。python3 install.py [--write]
import json,os,re,subprocess,sys,wave,numpy as np
from songs import S
R=os.environ.get('SITE','../showw')+'/'; # 書きこむ サイトの フォルダ
OWN=dict(cozy=.42,puzzle=.36,think=.36,jazz=.4,drive=.42,sport=.42,dream=.42,busy=.4,mystery=.4); OWN.update({k:.36 if k in('shogi','stone','regal','water','seed','mangan','fishing') else .42 for k in S if (S[k]['use'] or '').startswith('@')}); OWN['study']=.3; done=[]; bad=0
for k in S:
    if not os.path.exists(f'packlog/{k}.ok'): continue
    j=json.load(open(k+'.json')); w=wave.open(k+'.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels())/32768.; a,b=[int(t*sr) for t in j['loop']]
    pk=20*np.log10(np.abs(x).max()); rms=20*np.log10(np.sqrt((x[a:b]**2).mean())); n=int(.4*sr); r1,r2=[np.sqrt((x[i:i+n]**2).mean()) for i in(a,b)] if b+n<len(x) else (1,1); jump=np.abs(x[a]-x[b]).max(); secs=[np.sqrt((x[i:i+4*sr]**2).mean()) for i in range(a,b-4*sr,4*sr)]
    flag=[] if pk<-.5 and jump<.08 and abs(np.log10(r1/r2))<.12 and -27<rms<-12 and min(secs)>max(secs)*.06 else ['CHECK']; bad+=len(flag)
    print(f"{k:8} peak {pk:5.1f} rms {rms:5.1f} loop {j['loop'][0]:.1f}-{j['loop'][1]:.1f} seam {20*np.log10(r1/r2):+.1f}dB jump {jump:.3f} quiet/loud {min(secs)/max(secs):.2f}",*flag); done.append(k)
    out=R+('common' if k in OWN else 'galaxy')+f'/bgm/{k}.mp3'
    if '--write' in sys.argv and (not os.path.exists(out) or k in sys.argv): subprocess.run(['ffmpeg','-y','-v','error','-i',k+'.wav','-t',str(j['loop'][1]+1.6),'-c:a','libmp3lame','-b:a','96k' if k in OWN else '128k','-joint_stereo','1','-map_metadata','-1',out],check=True,stdin=subprocess.DEVNULL)
print(len(done),'done',bad,'to check')
if bad and '--write' in sys.argv: sys.exit('fix first')
if '--write' in sys.argv: # ゲームの ページの 曲
    for k in done:
        u=S[k]['use'] or ''
        if u[:1]=='@' and not S[k].get('scene'):
            p=R+u[1:]+'/index.html'; t0=t=open(p).read(); t=t.replace("{ k: 'cozy' }",f"{{ k: '{k}' }}") if u=='@trade' else t; n=re.sub(r'data-tune="\w+"',f'data-tune="{k}"',t); print('tune',u,k,'' if n!=t0 else 'NO CHANGE'); open(p,'w').write(n)
if '--write' in sys.argv:
    q=lambda s:s.replace("'","\\'"); f=lambda k:json.load(open(k+'.json'))['loop']
    p=R+'common/tunes.js'; s=open(p).read(); s=re.sub(r"    // pack.*?    // /pack\n",'',s,flags=re.S); own=''.join(f"    {k}: {{ f: '{k}.mp3', b: 1, loop: [{f(k)[0]:.6f}, {f(k)[1]:.6f}], g: {OWN[k]}, ja: '{q(S[k]['ja'])}', en: '{q(S[k]['en'])}' }},\n" for k in done if k in OWN)
    for n,k in ():
        if k in done: own+=f"    {n}: {{ dir: 'galaxy/bgm/', f: '{k}.mp3', b: 1, loop: [{f(k)[0]:.6f}, {f(k)[1]:.6f}], g: 0.4, ja: '{q(S[k]['ja'])}', en: '{q(S[k]['en'])}' }},\n"
    i=s.index('  };\n',s.index('const TUNES')); open(p,'w').write(s[:i]+'    // pack（tools/bgm/songs.py の 曲）\n'+own+'    // /pack\n'+s[i:])
    p=R+'galaxy/show.js'; s=open(p).read(); s=re.sub(r"    // pack.*?    // /pack\n",'',s,flags=re.S); g=[k for k in done if k not in OWN]
    i=s.index('  };\n',s.index('const TUNES')); s=s[:i]+'    // pack（tools/bgm/songs.py の 曲）\n'+''.join(f"    {k}: {{ f: '{k}.mp3', b: 1, loop: [{f(k)[0]:.6f}, {f(k)[1]:.6f}], g: 0.5, ja: '{q(S[k]['ja'])}', en: '{q(S[k]['en'])}' }},\n" for k in g)+'    // /pack\n'+s[i:]
    m={'g1':'egg','g6':'rock','g9':'wind','g13':'toy'}; m.update({S[k]['use']:k for k in g if S[k]['use']}); s=re.sub(r"const GAL_TUNE = \{.*?\};.*","const GAL_TUNE = { "+', '.join(f"{a}: '{m[a]}'" for a in sorted(m,key=lambda a:int(a[1:])))+" };",s); open(p,'w').write(s)
