import sys,json,urllib.request,urllib.parse,time
def q(s,t=70):
    r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':s,'format':'json'}).encode(),headers={'User-Agent':'quiz-data-builder/1.0 (generic client)','Accept':'application/sparql-results+json'})
    return json.load(urllib.request.urlopen(r,timeout=t))['results']['bindings']
if __name__=='__main__':
    for n,s in {'anime':'SELECT (COUNT(DISTINCT ?i) AS ?c){VALUES ?k{wd:Q63952888 wd:Q20650540 wd:Q21198342 wd:Q1107}?i wdt:P31 ?k;wikibase:sitelinks ?l. FILTER(?l>=5) ?a schema:about ?i;schema:isPartOf <https://ja.wikipedia.org/>.}','instr':'SELECT (COUNT(DISTINCT ?i) AS ?c){?i wdt:P279* wd:Q34379;wikibase:sitelinks ?l. FILTER(?l>=8) ?a schema:about ?i;schema:isPartOf <https://ja.wikipedia.org/>.}','person80':'SELECT (COUNT(*) AS ?c){?i wikibase:sitelinks ?l. FILTER(?l>=100) ?i wdt:P31 wd:Q5.}'}.items():
        t=time.time()
        try: print(n,q(s)[0]['c']['value'],round(time.time()-t,1))
        except Exception as e: print(n,type(e).__name__,str(e)[:150])
