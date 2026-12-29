#!/usr/bin/env python3
# ポケモン（図かん番号・タイプ・色・形・大きさ）と 楽器（広く）を とる → raw/y_*.json
import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from q import q
from concurrent.futures import ThreadPoolExecutor as T
S={
'pk_no':'SELECT ?a ?b ?c ?d ?q{?a p:P1685 ?s. ?s ps:P1685 ?b. OPTIONAL{?s pq:P972 ?q} ?a rdfs:label ?c. FILTER(LANG(?c)="ja") OPTIONAL{?a rdfs:label ?d. FILTER(LANG(?d)="en")}}',
'pk_t':'SELECT DISTINCT ?a ?b ?c{?a wdt:P1685 ?n; wdt:P31 ?b. ?b rdfs:label ?c. FILTER(LANG(?c)="en")}',
'pk_p':'SELECT DISTINCT ?p (COUNT(?a) AS ?n){?a wdt:P1685 ?z; ?p ?v. FILTER(STRSTARTS(STR(?p),"http://www.wikidata.org/prop/direct/"))}GROUP BY ?p ORDER BY DESC(?n) LIMIT 40',
'in_i':'SELECT ?a ?b ?c ?d{?a wdt:P279* wd:Q34379; wikibase:sitelinks ?d; rdfs:label ?b. FILTER(LANG(?b)="ja") OPTIONAL{?a rdfs:label ?c. FILTER(LANG(?c)="en")}}',
'in_i2':'SELECT ?a ?b ?c ?d{?a wdt:P31 ?k. ?k wdt:P279* wd:Q1254773. ?a wikibase:sitelinks ?d; rdfs:label ?b. FILTER(LANG(?b)="ja") OPTIONAL{?a rdfs:label ?c. FILTER(LANG(?c)="en")}}',
'in_hs':'SELECT ?a ?b{?a wdt:P279* wd:Q34379; wdt:P1762 ?b}',
}
def go(k):
    try: r=[{x:v['value'].replace('http://www.wikidata.org/entity/','').replace('http://www.wikidata.org/prop/direct/','') for x,v in o.items()} for o in q(S[k],70)]; json.dump(r,open(f'raw/y_{k}.json','w'),ensure_ascii=False); return k,len(r)
    except Exception as e: return k,str(e)[:60]
print(list(T(3).map(go,S)))
def go2(p):
    try:
        L='' if p in('P2048','P2067') else '?b rdfs:label ?c. FILTER(LANG(?c)="ja")'
        r=[[v['value'].split('/')[-1] for k,v in sorted(o.items())] for o in q('SELECT DISTINCT ?a ?b ?c{?a wdt:P1685 ?n; wdt:%s ?b. %s}'%(p,L),70)]; json.dump(r,open(f'raw/y_pkp_{p}.json','w'),ensure_ascii=False); return p,len(r),r[5:11]
    except Exception as e: return p,str(e)[:60]
for x in T(3).map(go2,'P462 P2048 P2067 P1419 P361 P279'.split()): print(x)
