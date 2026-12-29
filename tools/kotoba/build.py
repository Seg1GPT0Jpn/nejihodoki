#!/usr/bin/env python3
# ことばの ベクトル chiVe 1.3 mc90（Works Applications・Apache-2.0）→ common/kotoba.bin + kotoba.json（よく使う ことばだけ・40次元・1バイト）
#   python3 tools/kotoba/build.py <chive-1.3-mc90.txt>
import sys,re,json,glob,numpy as np
N=17000; D=48; BAD=re.compile(r'死|殺|セックス|エロ|ポルノ|強姦|売春|麻薬|ヌード|裸|性交|自慰|風俗')
KEEP=set()
for f in glob.glob('akin/data/*.js')+glob.glob('tools/wordwolf-src/*.js'): KEEP|=set(re.findall(r'[一-龠々]+[ぁ-ん]{0,2}|[ァ-ヶー]{2,}|[一-龠々]{1,4}|[ぁ-ん]{2,5}',open(f,encoding='utf8').read()))
W=[];V=[]
with open(sys.argv[1],encoding='utf8') as f:
    next(f)
    for n,l in enumerate(f):
        w,r=l.split(' ',1)
        if not re.fullmatch(r'[ぁ-んァ-ヶー一-龠々]{1,10}',w) or BAD.search(w) or (len(w)==1 and not re.match('[一-龠]',w)): continue
        if len(W)<N or (w in KEEP and n<260000): W.append(w); V.append(np.fromstring(r,sep=' ',dtype=np.float32))
X=np.array(V); X/=np.linalg.norm(X,axis=1,keepdims=True); X-=X[:N].mean(0); C=X[:N].T@X[:N]; e,U=np.linalg.eigh(C); U=U[:,::-1]; X=X@U[:,1:D+1] # いちばん 大きい 1つは みんなに 共通なので のぞく
X/=np.linalg.norm(X,axis=1,keepdims=True); Q=np.clip(np.round(X*127/np.abs(X).max()*1.0),-127,127).astype(np.int8)
open('common/kotoba.bin','wb').write(Q.tobytes()); json.dump({'d':D,'w':' '.join(W)},open('common/kotoba.json','w',encoding='utf8'),ensure_ascii=False); print(len(W),Q.nbytes)
ix={w:i for i,w in enumerate(W)}
for w in '甘い 冷たい 犬 食べる 空 速い 学校 魔法'.split():
    s=X@X[ix[w]]; print(w,[W[i] for i in np.argsort(-s)[1:8]])
