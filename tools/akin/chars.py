#!/usr/bin/env python3
# raw/x_*.json（fetch_chars.py）→ raw/chars.json：キャラクター 1人 1行。出てくる 作品は シリーズに まとめ、作品の ジャンル・雑誌・国・年も つける
import json,os,re,sys,collections
RAW=sys.argv[1]
L=lambda n:json.load(open(f'{RAW}/x_{n}.json')) if os.path.exists(f'{RAW}/x_{n}.json') else []
KIND='anime manga animated vg film poke voca comic tv lit fhuman mascot'.split()
ch={}; pr=collections.defaultdict(lambda:collections.defaultdict(set))
for k in KIND:
    for r in L('ci_'+k):
        i,ja=r[0],r[1]; en,l=(r[2],r[3]) if len(r)>3 else ('',r[2])
        o=ch.setdefault(i,{'i':i,'ja':ja,'en':en,'l':int(l)+1,'fl':set()}); o['fl'].add(k)
    for p in 'P1441 P1080 P8345 P674 P21 P106 P1884 P31'.split():
        for r in L(f'cp_{k}_{p}'):
            if len(r)>1: pr[p][r[0]].add(r[1])
wp=collections.defaultdict(lambda:collections.defaultdict(set))
for f in os.listdir(RAW):
    m=re.match(r'x_w_(P\d+)_\d+\.json',f)
    if m:
        for r in json.load(open(f'{RAW}/{f}')):
            if len(r)>1: wp[m[1]][r[0]].add(r[1])
LAB=json.load(open(f'{RAW}/_labels.json')); W=set().union(*[s for p in 'P1441 P1080 P8345 P674'.split() for s in pr[p].values()]); W|=set().union(*[wp[p].get(w,set()) for p in('P8345','P179') for w in W]); W={w for w in W if w[0]=='Q'}
def need(ids):
    from q import q
    from concurrent.futures import ThreadPoolExecutor
    ids=sorted(i for i in ids if i not in LAB); B=[ids[k:k+400] for k in range(0,len(ids),400)]
    def go(b):
        for a in range(3):
            try: return b,q('SELECT ?i ?l (LANG(?l) AS ?g){VALUES ?i{'+' '.join('wd:'+i for i in b)+'}?i rdfs:label ?l. FILTER(LANG(?l) IN("ja","en"))}')
            except Exception: pass
        return [],[]
    with ThreadPoolExecutor(3) as ex:
        for b,R in ex.map(go,B):
            for i in b: LAB[i]=['','']
            for r in R: LAB[r['i']['value'].split('/')[-1]][0 if r['g']['value']=='ja' else 1]=r['l']['value']
    json.dump(LAB,open(f'{RAW}/_labels.json','w'),ensure_ascii=False)
need(W)
cl=lambda s:re.sub(r'\s*[〜～~][^〜～~]{2,}[〜～~]$|(の)?(世界|物語世界)$','',cl0(s)).strip()
cl0=lambda s:re.sub(r'\s*[（(][^）)]*[）)]\s*$','',re.sub(r'(の)?(シリーズ|登場人物|ユニバース)$','',s)).strip()
use=collections.Counter(w for p in 'P1441 P1080 P8345 P674'.split() for s in pr[p].values() for w in s)
N={w:cl(LAB[w][0]) for w in W if LAB.get(w,['',''])[0]}
# 題名が「みじかい 題名＋つづき」なら、みじかい ほうに まとめる
names=collections.Counter(); [names.update({N[w]:use[w]+1}) for w in N]; key=sorted(names,key=len); root={}
heads={n for n in names if len(n)>=4 or (len(n)>=2 and re.search(r'[一-龠ァ-ヶ]',n) and names[n]>8)}
for n in names:
    r=n
    for k in range(2,len(n)):
        h=n[:k]
        if h in heads and (len(h)>=5 or re.match(r'[\s\-–―~～:：!！・「『〜]|[Ⅰ-Ⅻ0-9]',n[k:k+1])) and not re.match(r'[ー]',n[k:k+1]): r=h; break
    root[n]=r
rep={}
for w in sorted(N,key=lambda w:(-use[w],w)):
    if N[w] in heads or root[N[w]]==N[w]: rep.setdefault(N[w],w)
def series(w):
    o=set()
    for x in {w}|wp['P8345'].get(w,set())|wp['P179'].get(w,set()):
        if x in N and root[N[x]] in rep: o.add(rep[root[N[x]]])
    return o
need(set().union(*wp['P136'].values())); BADG=re.compile(r'hentai|porn|erotic|eroge|\badult\b|\bsex|ecchi|splatter|nudity|bishōjo|dating sim|yaoi|yuri\b|boys. love',re.I); badg={g for s in wp['P136'].values() for g in s if BADG.search(LAB.get(g,['',''])[1])} # 大人むけの 作品にしか 出ない キャラクターは のぞく
adult={w for w in W if wp['P136'].get(w,set())&badg}
S={w:series(w) for w in W}; yr=lambda s:[int(x[:4]) for x in s if re.match(r'\d{4}-',x)]
out=[]
for i,o in ch.items():
    ws=set().union(*[pr[p].get(i,set()) for p in('P1441','P1080','P8345','P674')]) if any(i in pr[p] for p in('P1441','P1080','P8345','P674')) else set()
    sr=set().union(*[S.get(w,set()) for w in ws]) if ws else set()
    ys=[y for w in ws for p in('P577','P580') for y in yr(wp[p].get(w,()))]
    if ws and len(ws&adult)*2>len(ws): continue
    al=ws|sr
    g=lambda p:set().union(*[wp[p].get(w,set()) for w in al]) if al else set()
    out.append({'i':i,'ja':o['ja'],'en':o['en'],'l':str(o['l']),'fl':' '.join(o['fl']),'ws':' '.join(sr),'xs':' '.join(pr['P21'].get(i,())),'os':' '.join(pr['P106'].get(i,())),'hs':' '.join(pr['P1884'].get(i,())),'ts':' '.join(pr['P31'].get(i,())),'gs':' '.join(g('P136')-badg),'ms':' '.join(g('P1433')),'cs':' '.join(g('P495')),'ys':str(min(ys)) if ys else ''})
if 1: out=[r for r in out if r['ws'] or int(r['l'])>4]
json.dump(out,open(f'{RAW}/chars.json','w'),ensure_ascii=False)
c=collections.Counter(w for r in out for w in r['ws'].split()); print(len(ch),len(out),'作品なし',sum(not r['ws'] for r in out),[(N[w],n) for w,n in c.most_common(25)],sum(n>=4 for n in c.values()))
