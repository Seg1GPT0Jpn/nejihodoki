#!/usr/bin/env python3
# あてっこの 大きな 図かん：raw/*.json（tools/akin/fetch.py が Wikidata＝CC0 から とった もの）→ akin/big/<id>.json と akin/big/list.js
#   python3 tools/akin/build.py <raw の フォルダ>
import json,os,re,sys,collections
RAW=sys.argv[1]; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from q import q
def load(n):
    f=f'{RAW}/{n}.json'; return json.load(open(f,encoding='utf8')) if os.path.exists(f) else []
ALL=[f[:-5] for f in sorted(os.listdir(RAW)) if f.endswith('.json') and f[0]!='_']
G=('g','ジャンルに「{}」が入る？','Is “{}” one of its genres?'); Y='{}年以降に世に出た？'; YE='Did it come out in {} or later?'
C=('c','{}の作品？','Is it from {}?'); PC=('c','{}にある？','Is it in {}?')
def F(n,ja,en): return (n,ja,en)
T=[
 ('anime','まんが・アニメ','Manga & anime','📺',['anime_tv','anime_film','manga'],[G,C],('y','yb'),Y,YE,[F('anime_tv','テレビアニメ（のシリーズ）？','Is it a TV anime series?'),F('anime_film','アニメ映画？','Is it an anime film?'),F('manga','まんが？','Is it a manga?')]),
 ('characters','アニメ・ゲームのキャラクター','Anime & game characters','🦸',['chars'],[('w','「{}」に出てくる？','Do they appear in “{}”?'),('g','出てくる作品のジャンルに「{}」が入る？','Is “{}” a genre of their story?'),('m','その作品は「{}」にのっていた？','Did their story run in “{}”?'),('c','{}の作品に出てくる？','Are they from a story made in {}?'),('x','性別は{}？','Are they {}?'),('h','髪の毛は「{}」？','Is their hair “{}”?'),('o','していることのひとつが「{}」？','Is one of their roles “{}”?')],('y',),'出てくる作品は{}年以降に始まった？','Did their story start in {} or later?',[F('manga','まんがのキャラクター？','Are they a manga character?'),F('anime','日本のアニメのキャラクター？','Are they a Japanese anime character?'),F('animated','動く絵（海外アニメなど）のキャラクター？','Are they from a cartoon (often outside Japan)?'),F('vg','ゲームのキャラクター？','Are they a video game character?'),F('film','映画のキャラクター？','Are they a film character?'),F('comic','アメコミのキャラクター？','Are they an American comics character?'),F('lit','小説や物語のキャラクター？','Are they from a novel or tale?'),F('tv','テレビドラマのキャラクター？','Are they a TV series character?'),F('poke','ポケモン？','Is it a Pokémon?'),F('fhuman','人間（のすがた）？','Are they human?')]),
 ('pokemon','ポケモン','Pokémon','⚡',['pokemon'],[],(),'','',[F('ty:water','みずタイプが入っている？','Is it a Water type?'),F('ty:normal','ノーマルタイプが入っている？','Is it a Normal type?'),F('ty:grass','くさタイプが入っている？','Is it a Grass type?'),F('ty:flying','ひこうタイプが入っている？','Is it a Flying type?'),F('ty:psychic','エスパータイプが入っている？','Is it a Psychic type?'),F('ty:bug','むしタイプが入っている？','Is it a Bug type?'),F('ty:fire','ほのおタイプが入っている？','Is it a Fire type?'),F('ty:poison','どくタイプが入っている？','Is it a Poison type?'),F('ty:ground','じめんタイプが入っている？','Is it a Ground type?'),F('ty:fighting','かくとうタイプが入っている？','Is it a Fighting type?'),F('ty:rock','いわタイプが入っている？','Is it a Rock type?'),F('ty:dark','あくタイプが入っている？','Is it a Dark type?'),F('ty:electric','でんきタイプが入っている？','Is it a Electric type?'),F('ty:dragon','ドラゴンタイプが入っている？','Is it a Dragon type?'),F('ty:ghost','ゴーストタイプが入っている？','Is it a Ghost type?'),F('ty:steel','はがねタイプが入っている？','Is it a Steel type?'),F('ty:fairy','フェアリータイプが入っている？','Is it a Fairy type?'),F('ty:ice','こおりタイプが入っている？','Is it a Ice type?'),F('two','タイプは2つある？','Does it have two types?'),F('gen2','金・銀（図かん番号152番）から後に出てきた？','Did it first appear in generation 2 or later?'),F('gen3','ルビー・サファイア（図かん番号252番）から後に出てきた？','Did it first appear in generation 3 or later?'),F('gen4','ダイヤモンド・パール（図かん番号387番）から後に出てきた？','Did it first appear in generation 4 or later?'),F('gen5','ブラック・ホワイト（図かん番号494番）から後に出てきた？','Did it first appear in generation 5 or later?'),F('gen6','X・Y（図かん番号650番）から後に出てきた？','Did it first appear in generation 6 or later?'),F('gen7','サン・ムーン（図かん番号722番）から後に出てきた？','Did it first appear in generation 7 or later?'),F('gen8','ソード・シールド（図かん番号810番）から後に出てきた？','Did it first appear in generation 8 or later?'),F('gen9','スカーレット・バイオレット（図かん番号906番）から後に出てきた？','Did it first appear in generation 9 or later?'),F('k:Legendary Pokémon','伝説のポケモン？','Is it a Legendary Pokémon?'),F('k:Mythical Pokémon','まぼろしのポケモン？','Is it a Mythical Pokémon?'),F('k:starter Pokémon','旅のはじめにもらえる最初のポケモン？','Is it a starter Pokémon?'),F('k:paradox Pokémon','パラドックスポケモン？','Is it a Paradox Pokémon?'),F('k:Ultra Beast','ウルトラビースト？','Is it an Ultra Beast?'),F('h50','高さは50センチ以上？','Is it at least 50 cm tall?'),F('h100','高さは100センチ以上？','Is it at least 100 cm tall?'),F('h150','高さは150センチ以上？','Is it at least 150 cm tall?'),F('h200','高さは200センチ以上？','Is it at least 200 cm tall?'),F('w10','重さは10キロ以上？','Does it weigh 10 kg or more?'),F('w30','重さは30キロ以上？','Does it weigh 30 kg or more?'),F('w100','重さは100キロ以上？','Does it weigh 100 kg or more?'),F('col:黄色','おもな色は黄色？','Is its main colour yellow?'),F('col:赤','おもな色は赤？','Is its main colour red?'),F('col:青','おもな色は青？','Is its main colour blue?'),F('col:緑','おもな色は緑？','Is its main colour green?'),F('col:緑色','おもな色は緑色？','Is its main colour green?'),F('col:茶色','おもな色は茶色？','Is its main colour brown?'),F('col:褐色','おもな色は褐色？','Is its main colour brown?'),F('col:灰色','おもな色は灰色？','Is its main colour grey?'),F('col:白','おもな色は白？','Is its main colour white?'),F('col:白色','おもな色は白色？','Is its main colour white?'),F('col:黒','おもな色は黒？','Is its main colour black?'),F('col:黒色','おもな色は黒色？','Is its main colour black?'),F('col:紫','おもな色は紫？','Is its main colour purple?'),F('col:紫色','おもな色は紫色？','Is its main colour purple?'),F('col:ピンク','おもな色はピンク？','Is its main colour pink?'),F('col:ピンク色','おもな色はピンク色？','Is its main colour pink?'),F('col:桃色','おもな色は桃色？','Is its main colour pink?'),F('col:青色','おもな色は青色？','Is its main colour blue?'),F('col:赤色','おもな色は赤色？','Is its main colour red?')]),
 ('movies','映画・ドラマ','Movies & drama','🎬',['film','tvdrama'],[G,C],('y',),Y,YE,[F('tvdrama','日本のテレビドラマ？','Is it a Japanese TV drama?')]),
 ('games','テレビゲーム','Video games','🎮',['game'],[G,C],('y',),Y,YE,[]),
 ('music','歌・名曲','Songs & music','🎵',['song','classical'],[G,C,('l','歌詞に{}が使われている？','Are the lyrics in {}?'),('t','曲の形は「{}」？','Is it a {}?'),('m','作曲したのは{}？','Was it composed by {}?')],('y',),'{}年以降の曲？','Is it from {} or later?',[F('classical','クラシック音楽の曲？','Is it classical music?')]),
 ('instruments','楽器','Instruments','🎻',['instr_all'],[('t','「{}」のなかま？','Is it a kind of {}?'),('c','{}で生まれた？','Is it from {}?')],(),'','',[F('i:b','金管楽器？（くちびるをふるわせて吹く）','Is it a brass instrument?'),F('i:w','木管楽器？','Is it a woodwind instrument?'),F('i:p','打楽器？（たたいたりふったりする）','Is it a percussion instrument?'),F('i:s','弦楽器？（弦がある）','Is it a string instrument (does it have strings)?'),F('i:k','けんばんがある？','Does it have a keyboard?'),F('i:e','電気や電子で音を出す？','Is it electric or electronic?'),F('i:m','口で吹く？','Do you blow into it with your mouth?'),F('i:o','オーケストラでよく使う？','Is it often used in orchestras?'),F('i:u','吹奏楽でよく使う？','Is it often used in wind bands?'),F('i:r','ロックやジャズでよく使う？','Is it often used in rock or jazz?'),F('i:j','日本のむかしからの楽器？','Is it a traditional Japanese instrument?'),F('i:a','古楽器？（むかしのヨーロッパの音楽で使う）','Is it an early-music instrument?'),F('i:f','どこかの国や地域の民族楽器？','Is it a folk or traditional instrument of some region?')]),
 ('people','れきしの人・有名人','People of the past','👑',[n for n in ALL if n[:2]=='p_'],[('o','仕事や活動のひとつが「{}」？','Was one of their roles “{}”?'),('c','{}の人？','Were they from {}?'),('x','性別は{}？','Were they {}?')],('y',),'{}年以降に生まれた？','Were they born in {} or later?',[]),
 ('books','本・ものがたり','Books & stories','📚',['book'],[G,C,('t','種類は「{}」？','Is it a {}?'),('l','もとは{}で書かれた？','Was it first written in {}?')],('y',),Y,YE,[]),
 ('world','世界の場所・たてもの','Places of the world','🗺️',[n for n in ALL if n[:2]=='g_'],[('t','種類のひとつが「{}」？','Is it a {}?'),PC],(),'','',[F('g_city','都市？','Is it a city?'),F('g_capital','国の首都になっている？','Is it a capital city?'),F('g_mount','山？','Is it a mountain?'),F('g_river','川？','Is it a river?'),F('g_lake','湖？','Is it a lake?'),F('g_island','島？','Is it an island?'),F('g_castle','お城？','Is it a castle?'),F('g_museum','美術館や博物館？','Is it a museum?'),F('g_bridge','橋？','Is it a bridge?'),F('g_stadium','スタジアム（競技場）？','Is it a stadium?'),F('g_airport','空港？','Is it an airport?')]),
 ('japan','日本の市・町・村','Towns of Japan','🗾',['jpcity'],[('t','種類は「{}」？','Is it a {}?'),('P','{}にある？','Is it in {}?')],(),'','',[]),
 ('stations','日本の駅','Stations of Japan','🚉',['station'],[('P','{}にある？','Is it in {}?'),('r','「{}」の駅？','Is it on the {}?')],(),'','',[]),
 ('nature','いきもの大図かん','Living things','🦋',[n for n in ALL if n[:2]=='t_'],[('r','分類の位は「{}」？（1種類の生きものなら「種」）','Is its rank “{}”? (one single kind = species)'),('s','絶滅の心配は「{}」とされている？','Is its conservation status “{}”?')],(),'','',[F('t_mammal','ほにゅう類？','Is it a mammal?'),F('t_bird','鳥？','Is it a bird?'),F('t_fish','魚？','Is it a fish?'),F('t_reptile','は虫類か、鳥・恐竜のなかま？','Is it a reptile (birds and dinosaurs count)?'),F('t_amph','両生類？','Is it an amphibian?'),F('t_insect','昆虫？','Is it an insect?'),F('t_plant','植物？','Is it a plant?'),F('t_dino','恐竜（鳥もふくむ）？','Is it a dinosaur (birds count)?'),F('t_mollusk','貝・イカ・タコのなかま？','Is it a mollusc?'),F('t_crust','エビ・カニのなかま？','Is it a crustacean?')]),
 ('dishes','世界のたべもの','Foods of the world','🍽️',['food','dish'],[('t','「{}」のなかま？','Is it a kind of {}?'),('c','{}のたべもの？','Is it from {}?')],(),'','',[]),
 ('myths','神話・ようかい・星座','Myths & legends','🐉',[n for n in ALL if n[:2]=='m_']+['s_const'],[('t','種類のひとつが「{}」？','Is it a {}?'),('x','性別は{}？','Is it {}?')],(),'','',[F('s_const','星座？','Is it a constellation?')]),
 ('art','名画','Famous paintings','🖼️',['paint'],[('m','かいたのは{}？','Was it painted by {}?')],('y',),'{}年以降にかかれた？','Was it painted in {} or later?',[]),
 ('science','宇宙・元素・ことば・犬','Space, elements & more','🔭',['s_elem','s_lang','s_star','s_planetoid','s_moon','s_dog'],[('t','種類のひとつが「{}」？','Is it a {}?')],(),'','',[F('s_elem','元素？','Is it a chemical element?'),F('s_lang','ことば（言語）？','Is it a language?'),F('s_star','夜空の星（恒星）？','Is it a star?'),F('s_planetoid','惑星？','Is it a planet?'),F('s_moon','どこかの惑星のまわりを回る衛星？','Is it a moon?'),F('s_dog','犬の種類？','Is it a dog breed?')]),
]
BAD=re.compile(r'hentai|porn|erotic|eroge|\badult\b|\bsex|ecchi|serial killer|\bnazi|war criminal|murderer|terrorist|prostitut|courtesan|holocaust|splatter|exploitation film|nudity|\bnude|slave trader|genocide|suicide|dating sim|bishōjo|strip club|concentration camp|massacre',re.I)
BADJ=re.compile(r'乳(?!業|牛)|おっぱい|パンツ|ぱんつ|お色気|調教|奴隷|人妻|エッチ|ハーレム|媚|グランド・セフト|吸血姫|女体|不倫|愛人|風俗|遊女|花魁|ヒトラー|ゲッベルス|ヒムラー|ハイドリヒ|アイヒマン|メンゲレ|ポル・ポト|ビン・ラー?ディン|ムハンマド|マホメット|裸|ヌード|強姦|強制収容所|虐殺|自殺|売春|エロ|セックス|セクシー|性的|ポルノ|変態|淫|麻原|慰安')
SKIPQ=re.compile(r'スピーカー|ヴォーカル|(弦|気|電|膜|体)鳴|人間の食物|栄養分|^食物$|^食品$|飲食物|赤外線|放射源|X線|電波源|行政区画|一覧|ウィキ|Wikimedia|曖昧|作品$|^作品|単なる|ボーイズラブ|百合|やおい|性的|LGBT|ナチ|軍国',re.I)
labf=f'{RAW}/_labels.json'; LAB=json.load(open(labf)) if os.path.exists(labf) else {}
def labels(ids):
    ids=[i for i in ids if i not in LAB]
    for k in range(0,len(ids),400):
        for a in range(3):
            try:
                R=q('SELECT ?i ?l (LANG(?l) AS ?g){VALUES ?i{'+' '.join('wd:'+i for i in ids[k:k+400])+'}?i rdfs:label ?l. FILTER(LANG(?l) IN("ja","en"))}'); break
            except Exception: R=[]
        for i in ids[k:k+400]: LAB[i]=['','']
        for r in R: LAB[r['i']['value'].split('/')[-1]][0 if r['g']['value']=='ja' else 1]=r['l']['value']
    json.dump(LAB,open(labf,'w'),ensure_ascii=False)
def prefmap():
    f=f'{RAW}/_pref.json'
    if not os.path.exists(f):
        G={}; P={r['p']['value'].split('/')[-1] for r in q('SELECT ?p{?p wdt:P31 wd:Q50337}')}|{'Q1490'}
        for r in q('SELECT ?m{?m wdt:P131 wd:Q1490}'): G.setdefault(r['m']['value'].split('/')[-1],[]).append('Q1490')
        for k in 'Q494721 Q1059478 Q4174776 Q1122846 Q137773 Q5327704 Q1145012 Q18663566 Q13220204x'.replace(' Q13220204x','').split():
            for r in q('SELECT ?m ?p{?m wdt:P31 wd:%s; wdt:P131 ?p}'%k): G.setdefault(r['m']['value'].split('/')[-1],[]).append(r['p']['value'].split('/')[-1])
        def up(x,d=0):
            if x in P: return x
            return next((y for y in (up(z,d+1) for z in G.get(x,[]))if y),None) if d<5 else None
        miss=sorted({a for n in('station','jpcity') for r in load(n) for a in r.get('as','').split() if a not in P and not up(a)}); V=' '.join('wd:'+x for x in P) # 町名など 細かい 所
        for k in range(0,len(miss),150):
            for r in q('SELECT DISTINCT ?m ?p{VALUES ?m{'+' '.join('wd:'+x for x in miss[k:k+150])+'}?m wdt:P131+ ?p. VALUES ?p{'+V+'}}'): G.setdefault(r['m']['value'].split('/')[-1],[]).append(r['p']['value'].split('/')[-1])
        json.dump({**{x:up(x) for x in G if up(x)},**{x:x for x in P}},open(f,'w'))
    M=json.load(open(f)); M['Q1490']='Q1490'; return M
REG=[('東日本（中部地方より東）にある？','Is it in eastern Japan (Chubu or further east)?','北海 青森 岩手 宮城 秋田 山形 福島 茨城 栃木 群馬 埼玉 千葉 東京 神奈 新潟 富山 石川 福井 山梨 長野 岐阜 静岡 愛知'),('東北地方か北海道にある？','Is it in Hokkaido or Tohoku?','北海 青森 岩手 宮城 秋田 山形 福島'),('関東地方にある？','Is it in the Kanto region?','茨城 栃木 群馬 埼玉 千葉 東京 神奈'),('中部地方（新潟から愛知まで）にある？','Is it in the Chubu region?','新潟 富山 石川 福井 山梨 長野 岐阜 静岡 愛知'),('近畿地方（三重もふくむ）にある？','Is it in the Kinki region (with Mie)?','三重 滋賀 京都 大阪 兵庫 奈良 和歌'),('中国地方か四国にある？','Is it in Chugoku or Shikoku?','鳥取 島根 岡山 広島 山口 徳島 香川 愛媛 高知'),('九州か沖縄にある？','Is it in Kyushu or Okinawa?','福岡 佐賀 長崎 熊本 大分 宮崎 鹿児 沖縄'),('海に面していない県にある？','Is its prefecture landlocked?','栃木 群馬 埼玉 山梨 長野 岐阜 滋賀 奈良')]
CC={}
for to,fr in {'Q145':'Q21 Q22 Q174193 Q161885 Q179876 Q230791','Q159':'Q34266 Q15180 Q186096 Q2305208 Q2184','Q148':'Q9683 Q7462 Q9903 Q8733 Q7313 Q13426199 Q7209 Q29520 Q8740','Q17':'Q188712 Q184963 Q184753 Q205662','Q183':'Q43287 Q7318 Q713750 Q27306 Q41304 Q16957 Q1206012 Q151624','Q142':'Q70972 Q71084 Q58326 Q70802 Q58296 Q142x','Q38':'Q172579 Q4948','Q36':'Q172107 Q207272','Q28':'Q171150','Q31':'','Q29':'Q80702','Q43':'Q12560','Q55':'Q29999 Q170072','Q40':'Q28513 Q131964 Q268970','Q35':'Q756617'}.items():
    for x in fr.split(): CC[x]=to
OVR={'Q148':('中国','China'),'Q30':('アメリカ','the United States'),'Q55':('オランダ','the Netherlands'),'Q145':('イギリス','the UK'),'Q159':('ロシア（ソ連・帝国の時代も）','Russia (or the USSR)'),'Q28':('ハンガリー','Hungary')}
SAME={'サイエンス':'SF','アドベンチャー':'冒険','ディテクティブ':'推理・探偵','探偵小説':'推理・探偵','推理小説':'推理・探偵','ロマンティック':'恋愛','ロマンス':'恋愛','歴史劇':'歴史','コンピュータRPG':'ロールプレイング','ロールプレイングゲーム':'ロールプレイング','アクションアドベンチャーゲーム':'アクションアドベンチャー'}
def norm(k,x):
    j,e=OVR.get(x) or LAB.get(x,['','']); j=clean(j); e=clean(e)
    if k=='w': j=re.sub(r'\s*[〜～~][^〜～~]{2,}[〜～~]$|(の)?(世界|シリーズ|登場人物|ユニバース)$','',j)
    if k=='g':
        j=re.sub(r'(アニメ及びSF漫画|アニメ・漫画|漫画|コンピュータゲーム|コンピュータ|・フィクション|フィクション|映画|もの|系)$','',j) or j; e=re.sub(r' (anime and manga|films?|fiction|video games?)$','',e) or e
        if len(j)>4: j=re.sub(r'(ドラマ|ゲーム|小説)$','',j)
        j=SAME.get(j,j)
    return j,e
clean=lambda s:re.sub(r'\s*[（(][^）)]*[）)]\s*$','',s).replace('|','／').replace('\n',' ').strip()
b36=lambda n:'0123456789abcdefghijklmnopqrstuvwxyz'[n//36]+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36]
os.makedirs('akin/big',exist_ok=True); LIST=[]; tot=0
for id,ja,en,icon,files,props,yk,yq,yqe,flags in T:
    if len(sys.argv)>2 and id not in sys.argv[2].split(','): continue
    I={}; clo={}
    if id in('japan','stations'): flags=[F('R'+str(i),q[0],q[1]) for i,q in enumerate(REG)]
    if id=='dishes':
        for r in load('_x_'+id): clo[r['i']]=set(r['ks'].split())
    for f in files:
        for r in load(f):
            o=I.setdefault(r['i'],{'ja':clean(r['ja']),'en':clean(r.get('en','')),'l':int(r['l']),'v':collections.defaultdict(set),'y':None,'f':set()}); o['f']|={'t_insect' if f[:4]=='t_i_' else f}|set(r.get('fl','').split())|set(r.get('fl2',()))
            for k,_,_ in props: o['v'][k]|={x for x in r.get(k+'s','').split() if re.match(r'Q\d+$',x)}
            for k in yk:
                ys=[int(float(x)) for x in r.get(k+'s','').split() if re.match(r'-?\d+$',x)]
                if ys and o['y'] is None: o['y']=min(ys)
            o['a']=r.get('as','').split()
    for i,o in I.items():
        if i in clo: o['v']['t']|=clo[i]-{i}
        if 'c' in o['v']: o['v']['c']={CC.get(x,x) for x in o['v']['c']}
    if id in('japan','stations'):
        M=prefmap(); labels(set(M.values()))
        for o in I.values():
            for a in o['a']:
                p=a if a in M.values() else M.get(a)
                if p:
                    o['v']['P'].add(p); nm=LAB.get(p,[''])[0]
                    for i,q in enumerate(REG):
                        if nm[:2] in q[2].split(): o['f'].add('R'+str(i))
    cnt={k:collections.Counter(x for o in I.values() for x in o['v'][k]) for k,_,_ in props}
    labels({x for c in cnt.values() for x in c if c[x]>=2} if id not in('people',) else {x for c in cnt.values() for x in c if c[x]>=3})
    def bad(o): return BADJ.search(o['ja']) or BAD.search(o['en']) or any(id!='characters' and BAD.search(LAB.get(x,['',''])[1]) for s in o['v'].values() for x in s) or not re.search(r'[ぁ-んァ-ヶ一-龠々]',o['ja']) and not re.search(r'[A-Za-z0-9]',o['ja']) or len(o['ja'])>26 or not o['ja'] or re.search(r'一覧|^Category|^Q\d+$',o['ja'])
    its=sorted((o for o in I.values() if not bad(o)),key=lambda o:-o['l']); seen=set(); seenE=set(); R=[]
    for o in its:
        if o['ja'] in seen: continue
        e=o['en'] if o['en'] and not re.search(r'[ぁ-んァ-ヶ一-龠]',o['en']) else ''
        if e.lower() in seenE: e=''
        seen.add(o['ja']); 
        if e: seenE.add(e.lower())
        o['en']=e; R.append(o)
    n=len(R); at=[]; ix={}; assert len(R)<60000
    if n<40: print('skip',id,n); continue
    for f,qj,qe in flags:
        c=sum(f in o['f'] for o in R)
        if n*(.003 if id in('pokemon','instruments') else .012)<c<n*.988: ix['f',f]=len(at); at.append([qj,qe])
    canon={}; usedq=set(q0[0] for q0 in at)
    for k,qj,qe in props:
        c=collections.Counter(x for o in R for x in o['v'][k]); lim=820 if k=='w' else 45 if k=='m' else 60 if k in('c','o','P','r') else 34; m=0
        for x,y in c.most_common(1500):
            if y<max(5,n*(.00014 if k=='w' else .001 if k=='m' else .004 if k in('P','r','c','o') else .009)) or y>n*.97 or m>=lim: continue
            lj,le=norm(k,x)
            if not lj or not le or SKIPQ.search(lj) or re.search(r'[ぁ-んァ-ヶ一-龠]',le) or (k=='x' and x!='Q6581072'): continue
            if k=='x': lj,le='女性','female'
            qq=qj.format(clean(lj))
            if (k,lj) in canon: ix[k,x]=canon[k,lj]; continue
            if qq in usedq: continue
            canon[k,lj]=len(at); usedq.add(qq); ix[k,x]=len(at); at.append([qq,qe.format(le),0]); m+=1
    ys=sorted(o['y'] for o in R if o['y'] is not None); yr=[]
    if len(ys)>n*.3:
        for p in range(1,16):
            v=ys[int(len(ys)*p/16)]; s=1 if v>1960 and id!='people' else 10 if v>1500 else 50 if v>0 else 100; v=round(v/s)*s
            if v and v not in [a[2] for a in yr]:
                f=lambda t,bc:t.format(v) if v>0 else t.replace('{}年','紀元前{}年').replace('{}',str(-v)+bc)
                yr.append([f(yq,''),f(yqe,' BC'),v])
    # 質問の しるし（3つめ）：0＝しっかり、1〜＝データの 性質の 番号。その 性質が ひとつも ない ものは「わからない」
    ps=[k for k,_,_ in props]; rows=[]
    for (k,x),j in ix.items():
        if k=='f' and x[0]=='R' and x[1:].isdigit(): at[j]=at[j][:2]+[ps.index('P')+1,0]
        if k!='f': at[j]=at[j][:2]+[ps.index(k)+1,1 if k in 'gtowm' else 0]
    for o in R:
        t=[ix['f',f] for f in o['f'] if ('f',f) in ix]+[ix[k,x] for k in o['v'] for x in o['v'][k] if (k,x) in ix]
        rows.append('|'.join([o['ja'],o['en'],str(o['l']),'' if o['y'] is None else str(o['y']),''.join(b36(x) for x in sorted(set(t)))]))
    json.dump({'attrs':at,'years':yr,'items':'\n'.join(rows)},open(f'akin/big/{id}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    LIST.append({'id':id,'ja':ja,'en':en,'icon':icon,'n':n}); tot+=n; print(id,n,'質問',len(at),'+',len(yr),os.path.getsize(f'akin/big/{id}.json')//1024,'KB',flush=True)
if len(sys.argv)<=2:
    open('akin/big/list.js','w',encoding='utf8').write('// 大きな 図かんの 一覧（tools/akin/build.py が 作る。データは Wikidata＝CC0）\n(function (root) {\n'+''.join('  root.AkinEngine.addTheme('+json.dumps({**{k:v for k,v in x.items() if k!='n'},'bigN':x['n']},ensure_ascii=False)+');\n' for x in LIST)+"})(typeof window !== 'undefined' ? window : globalThis);\n")
print('合計',tot)
