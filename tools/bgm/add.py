# できた曲を 検査して common/bgm/ の mp3 にし、common/tunes.js に 足す（ほかの 曲は さわらない）。python3 add.py <名> <名> … [--write]
import json,re,subprocess,sys,wave,numpy as np
from songs import S
W='--write' in sys.argv; K=[k for k in sys.argv[1:] if k[0]!='-']; bad=0; out=''; R='../../common/'; q=lambda s:s.replace("'","\\'")
for k in K:
    j=json.load(open(k+'.json')); w=wave.open(k+'.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,w.getnchannels())/32768.; a,b=[int(t*sr) for t in j['loop']]
    pk=20*np.log10(np.abs(x).max()); rms=20*np.log10(np.sqrt((x[a:b]**2).mean())); n=int(.4*sr); r1,r2=[np.sqrt((x[i:i+n]**2).mean()) for i in(a,b)]; jump=np.abs(x[a]-x[b]).max(); secs=[np.sqrt((x[i:i+4*sr]**2).mean()) for i in range(a,b-4*sr,4*sr)]; d=0
    while jump>=.05 and d<400: d+=1; jump=np.abs(x[a-d]-x[b-d]).max() # つなぎ目の 飛びは 数ms 前へ
    L=[j['loop'][0]-d/sr,j['loop'][1]-d/sr]; flag=[] if pk<-.5 and jump<.08 and abs(np.log10(r1/r2))<.12 and -27<rms<-12 and min(secs)>max(secs)*.06 else ['CHECK']; bad+=len(flag)
    print(f"{k:10} peak {pk:5.1f} rms {rms:5.1f} loop {L[0]:.1f}-{L[1]:.1f} seam {20*np.log10(r1/r2):+.1f}dB jump {jump:.3f} quiet/loud {min(secs)/max(secs):.2f}",*flag)
    if W: subprocess.run(['ffmpeg','-y','-v','error','-i',k+'.wav','-t',str(L[1]+1.6),'-c:a','libmp3lame','-b:a','96k','-joint_stereo','1','-map_metadata','-1',R+f'bgm/{k}.mp3'],check=True,stdin=subprocess.DEVNULL)
    out+=f"    {k}: {{ f: '{k}.mp3', b: 1, loop: [{L[0]:.6f}, {L[1]:.6f}], g: 0.42, ja: '{q(S[k]['ja'])}', en: '{q(S[k]['en'])}' }},\n"
print(len(K),'songs',bad,'to check')
if W and not bad: s=open(R+'tunes.js').read(); s=''.join(l for l in s.splitlines(1) if not any(l.startswith(f'    {k}: {{') for k in K)); i=s.index('    // /pack'); open(R+'tunes.js','w').write(s[:i]+out+s[i:])
