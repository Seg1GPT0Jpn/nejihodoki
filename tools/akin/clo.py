import json
from q import q
for n,w in {'instruments':'Q34379','dishes':'Q2095'}.items():
    try: r=q(f'SELECT DISTINCT ?k ?p{{?k wdt:P279* wd:{w}; wdt:P279 ?p.}}',80)
    except Exception as e: print(n,e); continue
    G={}
    for o in r: G.setdefault(o['k']['value'].split('/')[-1],set()).add(o['p']['value'].split('/')[-1])
    def up(x,s):
        for p in G.get(x,()):
            if p not in s and p!=w: s.add(p); up(p,s)
        return s
    out=[{'i':k,'ks':' '.join(x for x in up(k,{k}) if x in G)} for k in G]; json.dump(out,open(f'raw/_x_{n}.json','w')); print(n,len(out))
