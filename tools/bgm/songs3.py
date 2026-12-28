# 大乱闘の「おおあばれ」：ほかの ゲームの 主題を、たたかいの 曲に 編みなおす（ぜんぶ 自作の 主題から）
# 長調の 主題は いちど 短調に かげらせ（dark）、さいごの 2つ（Y・X）で もとの 明るい調へ もどす。短調の 主題は さいごに 2半音 上がる。長い音は きざむ（chop）
F_='C C# D Eb E F F# G Ab A Bb B'.split(); PC_=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11); pc_=lambda x:(PC_[x[0]]+x.count('#')-x.count('b'))%12
QC={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'dim':(0,3,6,9)}
def cpar(c): m=_re.fullmatch(r'([A-G][#b]?)(maj7|m7|dim|m|7)?(?:/([A-G][#b]?))?',c); return pc_(m[1]),m[2] or '',(pc_(m[3]) if m[3] else None)
def key(q): # 主題の 調（主音, 長調か）：和音の 音が いちばん よく はまる 調
    best=None
    for t in range(12):
        for maj,sc in((1,(0,2,4,5,7,9,11)),(0,(0,2,3,5,7,8,10,11))):
            s=0
            for i,c in enumerate(q[0].split()):
                r,k,_=cpar(c); s+=sum(1 if (r+x-t)%12 in sc else -2 for x in QC[k])
                if r==t and (k[:1]!='m' or k=='maj7')==bool(maj): s+=5 if i==0 else 2
            if best is None or s>best[0]: best=(s,t,maj)
    return best[1],best[2]
DK={(0,''):'m',(0,'maj7'):'m7',(0,'7'):'m7',(2,'m'):None,(2,'m7'):None,(4,'m'):(3,''),(4,'m7'):(3,'maj7'),(5,''):(5,'m'),(5,'maj7'):(5,'m7'),(9,'m'):(8,''),(9,'m7'):(8,'maj7'),(7,''):(7,''),(7,'7'):(7,'7')}
def dark(q,t): # 長調 → 同じ 主音の 短調
    out=[];ch=[]; bars=q[1].split(' | '); mp={4:3,9:8,11:10}
    for c,b in zip(q[0].split(),bars):
        r,k,bs=cpar(c); d=(r-t)%12; m=dict(mp); nc=c
        if (d,k) not in DK: ch.append(c); out.append(b); continue
        if d==0: nc=F_[r]+DK[(d,k)]
        elif d==2: nc=F_[(t+5)%12]+('m' if k=='m' else 'm7') # ii → iv
        else: x=DK[(d,k)]; nc=F_[(t+x[0])%12]+x[1]
        if d==7: m={} # 属和音の 小節は もとの まま（緊張を のこす）
        if bs is not None and d!=2: e=(bs-t)%12; e=m.get(e,e); nc+='/'+F_[(t+e)%12]
        ch.append(nc); out.append(_re.sub(r'([A-G][#b]?)(\d)',lambda z:(lambda p,o:(lambda n:F_[n%12]+str(n//12))(o*12+p-((p-t)%12)+m.get((p-t)%12,(p-t)%12)))(pc_(z[1]),int(z[2])),b))
    return (' '.join(ch),' | '.join(out))
def grid8(q): # 12ます・6ます（3拍子）の 小節を 8ますに：はずむ 主題を、まっすぐ 打つ
    o=[]
    for b in q[1].split(' | '):
        c=b.split(); n=len(c)
        if n==8: o.append(b); continue
        if n==6: o.append(' '.join(c[:5]+[c[5] if c[5]!='.' else '.']+(['.','.']))); continue
        z=['.']*8
        for i,x in enumerate(c):
            if x!='.':
                p=int(i*8/n)
                if z[p]=='.': z[p]=x
        o.append(' '.join(z))
    return (q[0],' | '.join(o))
def chop(q): # のばす 音を きざむ：4ます いじょうは「タ・タタ」
    o=[]
    for b in q[1].split(' | '):
        c=b.split(); i=0
        while i<len(c):
            n=1
            while i+n<len(c) and c[i+n]=='.': n+=1
            if n>=4 and c[i] not in '.-': c[i+2]=c[i]; c[i+3]=c[i]
            i+=n
        o.append(' '.join(c))
    return (q[0],' | '.join(o))
S['starhop_']=dict(sec=dict(A=("F G/F F G/F Dm7 Am7 Bb C7","C5 F5 . A5 C6 . A5 . | B5 . . A5 G5 . . . | A5 C6 . A5 F5 . C5 . | D5 . . . . . - . | D5 F5 . A5 C6 . D6 . | C6 . . G5 E5 . . . | F5 . D5 F5 Bb5 . A5 . | G5 . . . . . C5 ."),B=("Ab Bb F F/A Bb C Db Eb","C5 Eb5 Ab5 . . . G5 Ab5 | Bb5 . F5 . D5 . . . | C5 F5 A5 . . . G5 A5 | C6 . . . A5 . F5 . | D6 . . C6 Bb5 . D6 . | C6 . . G5 E5 . G5 . | F5 . Ab5 . Db6 . . . | Bb5 . Eb6 . . . . .")),bpm=132,ja='はじまりの そうげん',en='Meadow of Beginnings')
S['hop_']=dict(sec=dict(A=("G A F#m Bm Em A D D","B5 . B5 A5 . B5 D6 . | C#6 . . A5 . . E5 . | A5 . A5 F#5 . A5 C#6 . | B5 . . F#5 . . - . | G5 . G5 F#5 . G5 B5 . | A5 . C#6 E6 . . C#6 . | D6 . A5 F#5 . A5 D6 . | E6 . . . D6 . - ."),B=("Bm A G D Em F# G A","F#5 . . . B5 . . . | A5 . . E5 . . A5 . | G5 . . . B5 . . . | A5 . . F#5 . . D5 . | G5 . A5 . B5 . D6 . | C#6 . . A#5 . . F#5 . | B5 . D6 . G6 . F#6 . | E6 . . . C#6 . E6 .")),bpm=160,ja='ピップの ぴょんぴょん こうしん',en="Pip's Hop Hop March")
ST.update(
 metal=["tb!*.9 fg!*.7 B:syb:RRRRRRRR B:cb:R.R.R.R. D:kick:x.xxx.xxx.xxx.xx*.8 D:snr:....x.......x.xx X:roll","{l} A:pul:0101*.35 B:syb:RRRRRRFO B:cb:R...R... D:kick:x.xx..x.x.xx..x. D:snr:....x.......x... D:hat:x.x.x.x. X:crash","{l} brs!*.55 A:sqw:01230123*.3 B:syb:RRRRFFOF B:cb:R.R.F.F. D:kick:x.xxx.xxx.xxx.xx*.8 D:snr:....x..x....x..x D:hat:xxxxxxxx*.7 X:crash","str {m}@lo*.6 A:vlaS:01210121 B:syb:RRRRFFFF B:cb:R...F... D:kick:x...x.x.x...x.x. D:snr:....x.......x... D:hat:x.x.x.x. X:cho","{m} tb-12!*.5 B:cb:R...R... D:tim:x..x..x.x..x.xxx D:tom:x..x..x.x..x..x.*.7 X:air X:roll","brs str+12*.6 A:vlaS:01210121 B:syb:RRORFFOF B:cb:R.RRF.FF D:kick:x.xx..x.x.xx..x. D:snr:....x..x....x.xx D:hat:xxxxxxxx*.7 X:crash X:cho","{l} brs*.75 str+12*.55 A:pul:0123*.35 B:syb:RRRRFFOO B:cb:R.RRF.FF D:kick:x.xxx.xxx.xxx.xx*.8 D:snr:....x..x....xxxx D:hat:xxxxxxxx*.7 X:crash X:cho X:roll"],
 taiko=["D:tom:x..x..x.x.xxx.x. D:tim:x.......x..x.... B:cb:R..R..R. A:kot:0-1-0-2-*.6 X:roll","{l} A:kot:0121-121*.5 B:cb:R..R..F. D:tom:x..x..x.x..x..x. D:rim:....x.......x.x. D:kick:x.......x.......","{l} hn-12*.6 A:kot:01210121*.5 B:syb:R.RRF.FF*.8 B:cb:R...F... D:tom:x.xx.xx.x.xx.xx. D:snr:....x.......x..x D:kick:x...x...x...x... X:crash","str {m}@lo*.6 A:vlaS:0121-121 B:cb:R.RRF.FF D:tom:x..x..x.x..x..x. D:kick:x..x..x.x..x..x. D:hat:x.x.x.x. X:cho","{m} A:kot:0---1---*.6 B:cb:R....... D:tim:x.....x.x...x... D:rim:x..x..x...x.x...*.6 X:air X:roll","brs {m}!*.6 A:kot:01230123*.5 B:syb:R.RRF.FF B:cb:R...F... D:tom:x.xx.xx.x.xx.xxx D:kick:x...x...x...x... D:snr:....x..x....x.xx X:crash X:cho","{l} str+12*.6 brs*.65 A:vlaS:01210121 B:syb:RRORFFOF B:cb:R.RRF.FF D:tom:x.xxx.xxx.xxx.xx D:kick:x...x...x...x... D:snr:....x.......xxxx D:hat:xxxxxxxx*.6 X:crash X:cho X:roll"],
 dnb=["B:syb:R.....R. A:gls:0213*.5 D:ekk:x.........x..... D:hat:x.xxx.xx*.6 X:roll","{l} A:stl:0-1-2-1-*.4 B:syb:R..R..OR D:ekk:x.x.......x..... D:esn:....x..x.x..x... D:hat:xxxxxxxx*.6","{l} {m}@lo*.5 A:sqw:01230123*.3 B:syb:R..R..OF B:cb:R...F... D:ekk:x.x.......xx.... D:esn:....x..x.x..x..x D:hat:xxxxxxxxxxxxxxxx*.5 X:crash","str*.9 A:pul:0121*.3 B:syb:RRRRFFFF D:ekk:x.x.......x..... D:esn:....x..x.x..x... D:hat:x.xxx.xx*.7 X:cho X:up","{m} A:gls:01320132*.5 P:vla*.4 B:syb:R...F...*.7 D:ekk:x.........x..... X:air X:roll","sqw brs!*.6 str+0*.5 A:stl:01230123*.4 B:syb:RRORFFOF D:ekk:x.x...x...xx.... D:esn:....x..x.x..x.xx D:hat:xxxxxxxxxxxxxxxx*.5 X:crash","{l} pul*.6 str+12*.5 A:sqw:01230123*.3 B:syb:RRORFFOF B:cb:R...F... D:ekk:x.x...x...xx..x. D:esn:....x..x.x..xxxx D:hat:xxxxxxxxxxxxxxxx*.5 X:crash X:cho X:up"],
 bigband=["D:tom:x..x..x.x..x..x. D:hat:x..xx..x B:cbP:RTFORTFO tb-12!*.6 X:roll","{l}! A:pno:--1--1-1*.6 B:cbP:RTFORTFO B:syb:R.R.F.F.*.6 D:hat:x..xx..x*.8 D:kick:x..x..x.x.....x. D:snr:....x.......x..x","{l} brs!*.5 A:pno:--1--1-1*.6 B:cbP:RTFORTFO B:syb:R.RRF.FF*.7 D:hat:x.xxx.xx D:kick:x..x..x.x..x..x. D:snr:....x..x....x.xx X:crash","tp! tb-12!*.8 {m}@lo*.4 A:pno:-1--1--1*.6 B:syb:R.RRF.FF B:cbP:R.F.O.F. D:kick:x...x...x...x... D:snr:....x..x....x..x D:hat:x..xx..x X:crash","{m} A:vib:0-1--2-1*.6 B:cbP:RTFORTFO D:tom:x..x..x.x..x..x.*.6 D:rim:..x...x. X:roll","brs! {l}*.6 A:pno:--1--1-1*.7 B:syb:RRORFFOF B:cbP:RTFORTFO D:kick:x..x..x.x..xx.x. D:snr:....x..x....x.xx D:hat:xxxxxxxx*.7 X:crash","{l} brs*.7 str+12*.45 A:pno:-1-1-1-1*.6 B:syb:RRORFFOF B:cbP:R.F.O.F. D:kick:x..xx..xx..xx.x. D:snr:....x..x....xxxx D:hat:xxxxxxxx*.7 X:crash X:roll"])
RUSH={}
def rush(k,src,bpm,st,l,m,secs='AB',sw=0): # k＝できる曲の名
    o=S[src]; a,z=[grid8(o['sec'][x]) for x in secs]; a,z=[(' '.join(x[0].split()[:8]),' | '.join(x[1].split(' | ')[:8])) for x in(a,z)]; t,maj=key(a); da,dz=(dark(a,t),dark(z,t)) if maj else (a,z); ya,yz=(a,z) if maj else (shift(a,2),shift(z,2))
    I=(' '.join(da[0].split()[:2]*2),' | '.join(chop(da)[1].split(' | ')[:2]*2)); C=tie(back(dz))
    song(k,o['ja']+'（おおあばれ）',o['en']+': Brawl Mix',bpm,dict(I=I,A=da,E=chop(da),B=dz,C=C,Y=yz,X=chop(ya)),[(q,x.replace('{l}',l).replace('{m}',m)) for q,x in zip('I A E B C Y X'.split(),ST[st])],sw=sw,g='@brawl'); S[k]['scene']=1; RUSH[k]=(src,F_[t]+('' if maj else 'm'))
for r in '''starhop_ 166 metal str hn|hop_ 176 dnb sqw fl|puzzle 158 chip pul mar|snug 164 dnb mar cl UB|think 146 taiko sit vib|jazz 168 bigband tp vib|drive 170 metal pul sqw|sport 166 march tp hn|dream 164 dnb gls fl|busy 172 rock xyl cl
mystery 150 metal cl vib|train 168 rock hn cl|invade 156 dnb sqw stl|drop 168 chip sqw pul|shogi 148 taiko kot fl|diamond 164 bigband tp tb|fishing 150 funk stl ob|unagi 162 taiko fl kot|neji 160 funk mar cl|raft 154 march ob hn
triple 166 chip gls sqw|water 156 dnb vib fl|garage 162 rock pul tp|gulp 158 funk tb cl|seed 148 metal fl cel|clue 160 bigband cl pno|watch 162 march hn ob|yarn 172 rock cl fl|green 158 bigband fl mar|port 156 tribe ob vln
threads 168 metal vln cl|flip 156 tribe vln pno|stone 144 taiko kot vla|heave 152 tribe tb mar|corner 160 dnb stl cl|mangan 156 funk kot tp|guess 154 metal vib ob|regal 150 march str hn|whodunit 166 bigband cl vib|goal 176 metal tp pul
swing 170 rock str tp|cozy 156 rock acc fl|study 154 chip pno gls|busyx 0 x x x'''.replace('\n','|').split('|'):
    p=r.split(); p[1]!='0' and rush('b_'+p[0].strip('_'),p[0],int(p[1]),p[2],p[3].replace('acc','ob'),p[4],p[5] if len(p)>5 else 'AB')
del S['starhop_'],S['hop_']
