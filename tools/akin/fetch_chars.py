#!/usr/bin/env python3
# キャラクターを 広く とる（記事が なくても よい）→ raw/x_chars.json, x_cp_*.json（性質の 組）, x_works.json（出てくる 作品の 性質）
import json,os,time
from concurrent.futures import ThreadPoolExecutor
from q import q
C={'anime':'Q80447738','manga':'Q87576284','animated':'Q15711870','vg':'Q1569167','film':'Q15773347','poke':'Q3966183','voca':'Q125130106','comic':'Q1114461','tv':'Q15773317','lit':'Q3658341','fhuman':'Q15632617','mascot':'Q386208','kaiju':'Q4167410x'}
C.pop('kaiju')
def sv(n,sq,t=65):
    f=f'raw/x_{n}.json'
    if os.path.exists(f): return
    for a in range(4):
        try:
            r=q(sq,t); json.dump([[v['value'].replace('http://www.wikidata.org/entity/','') for k,v in sorted(o.items())] for o in r],open(f,'w'),ensure_ascii=False); print(n,len(r),flush=True); return
        except Exception as e: print(' ',n,str(e)[:50],flush=True); time.sleep(8+8*a)
J=[]
for n,k in C.items():
    T=f'?a wdt:P31 wd:{k}.' if n!='poke' else '?a wdt:P31/wdt:P279* wd:Q3966183.'
    lim='' if n not in('fhuman','lit','comic') else ' FILTER(?d>=2)'
    J.append((f'ci_{n}',f'SELECT ?a ?b ?d ?c{{{T} ?a wikibase:sitelinks ?d.{lim} ?a rdfs:label ?b. FILTER(LANG(?b)="ja") OPTIONAL{{?a rdfs:label ?c. FILTER(LANG(?c)="en")}}}}'))
    for p in 'P1441 P1080 P8345 P21 P106 P1884 P31'.split(): J.append((f'cp_{n}_{p}',f'SELECT DISTINCT ?a ?b{{{T} ?a wdt:{p} ?b; rdfs:label ?l. FILTER(LANG(?l)="ja")}}'))
    J.append((f'cp_{n}_P674',f'SELECT DISTINCT ?a ?b{{{T} ?b wdt:P674 ?a. ?a rdfs:label ?l. FILTER(LANG(?l)="ja")}}'))
if __name__=='__main__':
    with ThreadPoolExecutor(3) as ex: list(ex.map(lambda x:sv(*x),J))
    W=set()
    for f in os.listdir('raw'):
        if f.startswith('x_cp_') and f[:-5].split('_')[-1] in('P1441','P1080','P8345','P674'): W|={r[1] for r in json.load(open('raw/'+f)) if len(r)>1}
    W=sorted(x for x in W if x[0]=='Q'); print('works',len(W),flush=True)
    K=[]
    for p in 'P136 P1433 P495 P577 P580 P179 P8345 P144 P31'.split():
        for k in range(0,len(W),700): K.append((f'w_{p}_{k//700}','SELECT ?a ?b{VALUES ?a{'+' '.join('wd:'+x for x in W[k:k+700])+f'}}?a wdt:{p} ?b}}'))
    with ThreadPoolExecutor(3) as ex: list(ex.map(lambda x:sv(*x),K))
    print('END',flush=True)
