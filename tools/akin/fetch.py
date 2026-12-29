#!/usr/bin/env python3
# あてっこの 大きな 図かんの もとを Wikidata（CC0）から とる → raw/*.json（リポジトリには 入れない）。つぎに clo.py（楽器・料理の 分類）→ build.py
import json,os,time,sys
from concurrent.futures import ThreadPoolExecutor
from q import q
# 名前: (しぼりこみ, 最低の 言語数, とる 性質)
P='GROUP_CONCAT'
def sparql(where,minl,props,ja=True,lim=9000):
    sel=' '.join(f'(GROUP_CONCAT(DISTINCT ?{k};separator=" ") AS ?{k}s)' for k in props)
    opt=' '.join(f'OPTIONAL{{?i wdt:{v} ?{k}0. BIND({"YEAR(?"+k+"0)" if k[0]=="y" else "STRAFTER(STR(?"+k+"0),\"entity/\")" if k[0]!="n" else "?"+k+"0"} AS ?{k})}}' for k,v in props.items())
    return f'''SELECT ?i ?l (SAMPLE(?ja0) AS ?ja) (SAMPLE(?en0) AS ?en) {sel} WHERE {{ {{SELECT DISTINCT ?i ?l ?ja0 WHERE {{ {where} ?i wikibase:sitelinks ?l. FILTER(?l>={minl}) ?i rdfs:label ?ja0. FILTER(LANG(?ja0)="ja") ?a schema:about ?i; schema:isPartOf <https://ja.wikipedia.org/>. }} ORDER BY DESC(?l) LIMIT {lim}}} OPTIONAL{{?i rdfs:label ?en0. FILTER(LANG(?en0)="en")}} {opt} }} GROUP BY ?i ?l'''
J={}
def add(n,w,m,pr,**k): J[n]=(w,m,pr,k)
W={'t':'P31','g':'P136','c':'P495','y':'P577','yb':'P580','b':'P144','ne':'P1113'}
for n,k in {'anime_tv':'Q63952888','anime_film':'Q20650540','manga':'Q21198342','manga2':'Q8274'}.items(): add(n,f'?i wdt:P31 wd:{k}.',2 if n!='manga2' else 3,W)
add('film','?i wdt:P31 wd:Q11424.',22,{'g':'P136','c':'P495','y':'P577','b':'P144'})
add('game','?i wdt:P31 wd:Q7889.',7,{'g':'P136','c':'P495','y':'P577','m':'P404'})
add('book','VALUES ?k{wd:Q7725634 wd:Q8261 wd:Q47461344 wd:Q25379 wd:Q699 wd:Q482994x}?i wdt:P31 ?k.'.replace(' wd:Q482994x',''),7,{'t':'P31','g':'P136','c':'P495','y':'P577','l':'P407'})
add('instr','?i wdt:P279* wd:Q34379.',4,{'t':'P279','c':'P495'})
OCC='Q82955 Q36180 Q49757 Q36834 Q486748 Q177220 Q1028181 Q1281618 Q33999 Q2526255 Q937857 Q169470 Q593644 Q864503 Q170790 Q11063 Q39631 Q4964182 Q11900058 Q205375 Q116 Q189290 Q42973 Q1930187 Q158852 Q639669 Q201788 Q10871364 Q11338576 Q13381863 Q11631 Q2306091 Q372436 Q901 Q81096 Q193391 Q38142 Q191633 Q39018 Q715301'.split()
for o in OCC: add('p_'+o,f'?i wdt:P106 wd:{o}; wdt:P570 ?dd.',30 if o in('Q82955','Q36180','Q33999') else 18,{'o':'P106','c':'P27','x':'P21','y':'P569'},lim=4000)
add('p_jp','?i wdt:P27 wd:Q17; wdt:P31 wd:Q5; wdt:P570 ?dd.',12,{'o':'P106','c':'P27','x':'P21','y':'P569'},lim=6000)
add('p_jp2','VALUES ?c{wd:Q12544x wd:Q184963x}?i wdt:P31 wd:Q5.'.replace('VALUES ?c{wd:Q12544x wd:Q184963x}','VALUES ?h{wd:Q38142 wd:Q193344 wd:Q1097498}?i wdt:P106 ?h.'),4,{'o':'P106','c':'P27','x':'P21','y':'P569'})
for n,k,m in [('city','Q515',45),('bigcity','Q1549591',30),('capital','Q5119',20),('mount','Q8502',14),('river','Q4022',22),('lake','Q23397',18),('island','Q23442',18),('castle','Q23413',12),('temple','Q5393308',5),('shrine','Q845945',5),('museum','Q33506',14),('bridge','Q12280',16),('tower','Q12518',14),('sky','Q11303',14),('volcano','Q8072',14),('palace','Q16560',14),('church','Q16970',18),('ancient','Q839954',18),('stadium','Q483110',18),('airport','Q1248784',18),('waterfall','Q34038',8),('desert','Q8514',14),('natpark','Q46169',12),('zoo','Q43501',8),('themepark','Q2416723',7),('univ','Q3918',35)]: add('g_'+n,f'?i wdt:P31{"/wdt:P279?" if n in("mount","castle","museum","bridge","stadium","airport") else ""} wd:{k}.',m,{'c':'P17','t':'P31'},lim=3000)
add('jpcity','VALUES ?k{wd:Q494721 wd:Q1059478 wd:Q4174776 wd:Q17221353x}?i wdt:P31 ?k.'.replace(' wd:Q17221353x',''),4,{'t':'P31','a':'P131'})
add('station','?i wdt:P31/wdt:P279? wd:Q55488; wdt:P17 wd:Q17.',3,{'a':'P131','r':'P81'},lim=12000)
for n,k,m in [('mammal','Q7377',22),('bird','Q5113',26),('fish','Q127282',18),('reptile','Q10811',20),('amph','Q10908',20),('insect','Q1390',18),('plant','Q25314',28),('dino','Q430',18),('mollusk','Q25326',18),('crust','Q25364',16)]: add('t_'+n,f'?i wdt:P171* wd:{k}.',m,{'r':'P105','s':'P141'},lim=2500)
for n,k,m in [('dog','Q39367',10),('elem','Q11344',40),('lang','Q34770',45),('star','Q523',14),('planetoid','Q634',30),('moon','Q2537',20),('const','Q8928',30)]: add('s_'+n,f'?i wdt:P31{"/wdt:P279*" if n in("star","planetoid","moon") else ""} wd:{k}.',m,{'t':'P31'},lim=2000)
add('food','?i wdt:P31?/wdt:P279* wd:Q2095.'.replace('P31?/wdt:','P279/wdt:').replace('wdt:P279/wdt:P279*','wdt:P279*'),14,{'t':'P279','c':'P495'},lim=4000)
add('dish','?i wdt:P31 wd:Q746549.',8,{'t':'P279','c':'P495'})
add('sport','?i wdt:P31 wd:Q31629.',14,{'t':'P279'})
add('myth','VALUES ?k{wd:Q22989102 wd:Q178885 wd:Q95074x wd:Q24336466 wd:Q2239243 wd:Q16686448x}?i wdt:P31/wdt:P279? ?k.'.replace(' wd:Q95074x','').replace(' wd:Q16686448x',''),12,{'t':'P31','x':'P21','c':'P2925'})
add('song','VALUES ?k{wd:Q7366 wd:Q105543609 wd:Q134556}?i wdt:P31 ?k; wdt:P407 ?z.',7,{'g':'P136','c':'P495','y':'P577','l':'P407'},lim=4000)
add('classical','?i wdt:P31/wdt:P279? wd:Q105543609; wdt:P86 ?cm. ?cm wdt:P570 ?dd.',7,{'t':'P7937','m':'P86','y':'P571'},lim=3000)
add('tvdrama','?i wdt:P31 wd:Q5398426; wdt:P495 wd:Q17.',2,{'g':'P136','y':'P580'},lim=3000)
add('paint','?i wdt:P31 wd:Q3305213.',12,{'m':'P170','y':'P571'},lim=2000)
for n in('t_insect','myth'): J.pop(n,None)
add('s_star','?i wdt:P31 wd:Q523.',10,{'t':'P31'},lim=1500)
add('s_moon','?i wdt:P31 wd:Q2537.',10,{'t':'P31'},lim=500)
add('s_planetoid','VALUES ?k{wd:Q3504248 wd:Q121750 wd:Q30014 wd:Q2199 wd:Q128207 wd:Q44559}?i wdt:P31 ?k.',15,{'t':'P31'},lim=500)
for n,k in [('god','Q22989102'),('god2','Q178885'),('leg','Q24336466'),('gr','Q22988604'),('mc','Q2239243'),('mb','Q1370598'),('yokai','Q193327')]: add('m_'+n,f'?i wdt:P31 wd:{k}.',4,{'t':'P31','x':'P21'},lim=1500)
for n,k in [('lep','Q28319'),('col','Q22671'),('hym','Q22651'),('hem','Q27584'),('odo','Q25313'),('ort','Q17137317')]: add('t_i_'+n,f'?i wdt:P171+ wd:{k}.',9,{'r':'P105','s':'P141'},lim=600)
for n,k,m in [('anime','Q80447738',2),('manga','Q87576284',2),('animated','Q15711870',4),('vg','Q1569167',5),('film','Q15773347',9)]: add('c_'+n,f'?i wdt:P31 wd:{k}.',m,{'w':'P1441','x':'P21','o':'P106','t':'P31','h':'P1884'},lim=5000) # ja の 記事が なくても よい
def run(n):
    f=f'raw/{n}.json'
    if os.path.exists(f): return
    w,m,pr,k=J[n]
    for a in range(4):
        t=time.time()
        try:
            sq=sparql(w,m+[0,0,6,14][a],pr,**k)
            if n[:2]=='c_': sq=sq.replace('?a schema:about ?i; schema:isPartOf <https://ja.wikipedia.org/>.','')
            r=q(sq,65); rows=[{x:v['value'].replace('http://www.wikidata.org/entity/','') for x,v in o.items()} for o in r]
            json.dump(rows,open(f,'w'),ensure_ascii=False); print(n,len(rows),round(time.time()-t),flush=True); return
        except Exception as e: print(' ',n,type(e).__name__,str(e)[:60],round(time.time()-t),flush=True); time.sleep(6+a*10)
with ThreadPoolExecutor(3) as ex: list(ex.map(run,list(J)))
print('END',flush=True)
