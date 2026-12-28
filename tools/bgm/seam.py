# つなぎ目の 段差を へらす：頭と 終わりを 同じだけ ずらす（20ms まで）
import wave,json,sys,numpy as np
for k in sys.argv[1:]:
    w=wave.open(k+'.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768.;j=json.load(open(k+'.json'));a,b=[int(t*sr) for t in j['loop']]
    if np.abs(x[a]-x[b]).max()<.06: continue
    m=min((np.abs(x[a+s-20:a+s+20]-x[b+s-20:b+s+20]).max(),s) for s in range(-900,0,10)); print(k,m)
    if m[0]<.03: j['loop']=[t+m[1]/sr for t in j['loop']]; json.dump(j,open(k+'.json','w'))
