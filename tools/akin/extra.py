#!/usr/bin/env python3
# raw/y_*.json（fetch_extra.py）と instr-extra.txt → raw/pokemon.json・raw/instr_all.json（fl＝しるし）
import json,os,re,sys,collections
RAW=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); L=lambda n:json.load(open(f'{RAW}/y_{n}.json'))
# --- ポケモン：図かん番号 1〜1025 を 1ぴきずつ
no=collections.defaultdict(set); nm={}
for r in L('pk_no'):
    if r.get('q')=='Q20005020' and r['b'].isdigit() and 1<=int(r['b'])<=1025: no[int(r['b'])].add(r['a'])
    nm[r['a']]=(r['c'],r.get('d',''))
own={}; left=dict(no)
while left:
    n=min(left,key=lambda k:len(left[k]-set(own.values()))); c=sorted(left.pop(n)-set(own.values())); own[n]=c[0] if c else None
P={}
for a,b,c in [(r['a'],r['b'],r['c']) for r in L('pk_t')]: P.setdefault(a,set()).add(c)
def pm(p):
    d=collections.defaultdict(list)
    for r in L('pkp_'+p): d[r[0]].append(r[1] if len(r)<3 else r[2])
    return d
col,ht,wt,sh=pm('P462'),pm('P2048'),pm('P2067'),pm('P1419'); GEN=[1,152,252,387,494,650,722,810,906]
out=[]
for n in range(1,1026):
    a=own[n]
    if not a: print('番号なし',n); continue
    f=set('ty:'+t.split('-type')[0] for t in P.get(a,()) if '-type' in t)|{'k:'+t for t in P.get(a,()) if t in('Legendary Pokémon','Mythical Pokémon','starter Pokémon','paradox Pokémon','Ultra Beast','fossil Pokémon')}
    if len([x for x in f if x[:3]=='ty:'])>1: f.add('two')
    f|={'gen%d'%(i+1) for i,g in enumerate(GEN) if n>=g}|{'col:'+c for c in col[a]}|{'sh:'+c for c in sh[a]}
    h=[float(x) for x in ht[a] if float(x)>=10]; w=[float(x) for x in wt[a]]
    if h: f|={'h%d'%t for t in(50,100,150,200) if max(h)>=t}
    if w: f|={'w%d'%t for t in(10,30,100) if max(w)>=t}
    out.append({'i':a,'ja':nm[a][0],'en':nm[a][1],'l':str(60 if n<=151 else 40 if n<494 else 30),'no':n,'fl2':sorted(f)})
json.dump(out,open(f'{RAW}/pokemon.json','w'),ensure_ascii=False); print('pokemon',len(out),len({o['ja'] for o in out}),[o['ja'] for o in out[:3]+out[-3:]])
# --- 楽器
LAB=json.load(open(f'{RAW}/_labels.json')); hs=collections.defaultdict(set); [hs[r['a']].add(r['b']) for r in L('in_hs')]
clo={r['i']:set(r['ks'].split()) for r in json.load(open(f'{RAW}/_x_instruments.json'))}
KEY={'b':'Q180744','w':'Q181247'}; bylab={'金管楽器':'b','木管楽器':'w','打楽器':'p','弦楽器':'s','弦鳴楽器':'s','膜鳴楽器':'p','体鳴楽器':'p','鍵盤楽器':'k','電子楽器':'e','電気楽器':'e','電鳴楽器':'e'}
I={}; norm=lambda s:re.sub(r'[\s・･＝=ー-]','',re.sub(r'\s*[（(][^）)]*[）)]\s*$','',s)).replace('ヴァ','バ').replace('ヴィ','ビ').replace('ヴ','ブ').lower(); names={}; ens={}
old={r['i']:r for r in json.load(open(f'{RAW}/instr.json'))}
for r in L('in_i')+L('in_i2'):
    if r['a'] in I or r['a']=='Q34379': continue
    f={bylab[LAB[x][0]] for x in clo.get(r['a'],()) if LAB.get(x,[''])[0] in bylab}
    o=I[r['a']]={'i':r['a'],'ja':r['b'],'en':r.get('c',''),'l':str(int(r['d'])+1),'ts':' '.join(clo.get(r['a'],())),'cs':old.get(r['a'],{}).get('cs',''),'fl2':f}; names.setdefault(norm(r['b']),o)
    if r.get('c'): ens.setdefault(norm(r['c']),o)
new=0
for l in open(H+'/instr-extra.txt',encoding='utf8'):
    if l[0]=='#' or not l.strip(): continue
    j,e,f=l.strip().split('|'); o=names.get(norm(j)) or ens.get(norm(e))
    if not o: new+=1; o={'i':'X'+j,'l':'12','ts':'','cs':''}; I['X'+j]=o
    o['ja']=j; o['en']=e; o['fl2']=set(f.split()); o['l']=str(max(int(o['l']),14)); names[norm(j)]=o
for o in I.values(): o['fl2']=sorted('i:'+x for x in o['fl2'])
G=re.compile(r'(楽器|鳴)$|種類|分類|の一種'); out=[o for o in I.values() if not (G.search(o['ja']) and o['i'][0]=='Q')]
json.dump(out,open(f'{RAW}/instr_all.json','w'),ensure_ascii=False); print('楽器',len(out),'手書きで 足した',new)
