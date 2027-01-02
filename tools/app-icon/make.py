O='#4a2b1c'
def wrap(bg,body):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>
<filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .18  0 0 0 0 .1  0 0 0 .55 -.2"/></filter></defs>
<rect width="512" height="512" fill="{bg}"/><g filter="url(#w)" stroke="{O}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">{body}</g><rect width="512" height="512" filter="url(#p)" opacity=".35"/></svg>'''
def g(x,y,r,s,b): return f'<g transform="translate({x} {y}) rotate({r}) scale({s})">{b}</g>'
shogi='<path d="M0-62 46-40 58 60H-58L-46-40Z" fill="#f3cf8e"/><path d="M-26-20H26M-22 10H22M-32 40H32M0-20V40" fill="none" stroke-width="10"/>'
block=lambda c:f'<rect x="-45" y="-45" width="90" height="90" rx="16" fill="{c}"/><path d="M-26-26H10" stroke="#fff" stroke-width="9" opacity=".7"/>'
ball='<circle r="50" fill="#fff"/><path d="M0-20 19-6 12 16H-12L-19-6Z" fill="'+O+'"/><path d="M0-20V-46M19-6 44-16M12 16 28 38M-12 16-28 38M-19-6-44-16" fill="none" stroke-width="8"/>'
screw='<circle r="40" fill="#f2b233"/><path d="M-19 0H19M0-19V19" stroke-width="13"/>'
puff='<path d="M-50 28C-72 8-62-24-40-26-36-56-4-62 6-44 32-60 58-36 48-12 70 6 60 44 30 46H-26C-38 46-46 40-50 28Z" fill="#fff6f4"/><circle cx="-17" cy="0" r="6" fill="'+O+'" stroke="none"/><circle cx="19" cy="0" r="6" fill="'+O+'" stroke="none"/><path d="M-8 13Q1 23 10 13" fill="none" stroke-width="7"/><g fill="#ff9fa5" stroke="none"><circle cx="-34" cy="15" r="9"/><circle cx="36" cy="15" r="9"/></g>'
pad='<rect x="-82" y="-46" width="164" height="92" rx="44" fill="#fffaf0"/><path d="M-62 0H-18M-40-22V22" stroke-width="15"/><circle cx="28" cy="10" r="13" fill="#e9503f" stroke-width="7"/><circle cx="56" cy="-12" r="13" fill="#3f8fd6" stroke-width="7"/>'
SK='#f6c49c'
def face(y): return f'''<g transform="translate(256 {y})">
<path d="M-112-20C-136 40-112 62-100 70L100 70C112 62 136 40 112-20Z" fill="#6b3f26"/>
<circle cx="-108" cy="18" r="23" fill="{SK}"/><circle cx="108" cy="18" r="23" fill="{SK}"/>
<path d="M-104-40C-112 70-60 108 0 108S112 70 104-40Z" fill="{SK}"/>
<path d="M-104-22C-60-8-30-22-14-40 20-10 70-10 104-24V-60H-104Z" fill="#6b3f26"/>
<path d="M-52 24Q-38 4-24 24M24 24Q38 4 52 24" fill="none" stroke-width="12"/>
<path d="M-34 50Q0 100 34 50Z" fill="#b5392f" stroke-width="9"/>
<g fill="#f58f7c" stroke="none"><circle cx="-70" cy="50" r="17"/><circle cx="70" cy="50" r="17"/></g>
<path d="M-112-42C-116-136-60-164 0-164S116-136 112-42Q0-76-112-42Z" fill="#2f9c95"/>
<path d="M-124-34Q0-84 124-34L118-12Q0-56-118-12Z" fill="#237a75"/>{g(0,-106,20,.95,screw)}</g>'''
A=wrap('#ffd166',f'''<path d="M70 530C74 400 150 366 256 366S438 400 442 530Z" fill="#fff3dc"/>
<path d="M168 372V530H344V372Q256 410 168 372Z" fill="#e9633f"/><path d="M212 310V378Q256 412 300 378V310Z" fill="{SK}"/>{face(244)}
{g(108,408,-12,1.12,shogi)}{g(398,418,10,1,pad)}
<path d="M62 470C50 440 74 424 96 436L140 444C164 450 160 476 138 480 120 498 76 500 62 470Z" fill="{SK}"/>
<path d="M352 480C338 462 352 440 376 446L426 452C450 458 446 484 426 488 404 500 366 498 352 480Z" fill="{SK}"/>''')
def hand(m): return f'''<g transform="translate({256+m*186} 372) scale({m} 1)"><path d="M70 170V20C66-14 30-30 6-20L-44-16C-66-12-64 14-44 16-70 18-68 46-46 48-68 52-64 80-42 80-58 86-52 108-34 108H0L10 170Z" fill="{SK}"/><path d="M-44 16H-12M-46 48H-14M-42 80H-12" fill="none" stroke-width="8"/></g>'''
B=wrap('#58b7a8',f'''{g(140,176,-18,1.35,shogi)}{g(374,172,14,1.3,ball)}{g(256,128,4,1.45,puff)}{g(196,262,-10,1.15,block('#e9503f'))}{g(318,262,12,1.15,block('#3f8fd6'))}{g(256,246,0,1.05,screw)}
<path d="M76 290H436L414 470H98Z" fill="#d9964f"/><path d="M60 282H452V330H60Z" fill="#eeb36b"/><path d="M84 400H428" fill="none" stroke-width="7" opacity=".5"/>
<path d="M198 366Q212 346 226 366M286 366Q300 346 314 366M228 394Q256 432 284 394" fill="none" stroke-width="12"/>{hand(1)}{hand(-1)}''')
def fb(x,y,c,r=0,s=1.0,mouth='M-16 16Q0 34 16 16'): return g(x,y,r,s,f'<rect x="-62" y="-62" width="124" height="124" rx="24" fill="{c}"/><circle cx="-22" cy="-6" r="8" fill="{O}" stroke="none"/><circle cx="22" cy="-6" r="8" fill="{O}" stroke="none"/><path d="{mouth}" fill="none" stroke-width="9"/>')
C=wrap('#ffe3b0',f'''<path d="M-20 446H532V540H-20Z" fill="#c98549"/>
{fb(128,384,'#3f8fd6')}{fb(256,384,'#f2b233')}{fb(384,384,'#4bab63')}{fb(150,258,'#f58aa0',-3)}
<path d="M540 20 440 60 C400 74 372 82 352 110L330 150 420 200 C452 190 470 168 480 150L540 130Z" fill="{SK}"/>
<path d="M540 6 452 42 488 150 540 138Z" fill="#2f9c95"/>
{fb(312,212,'#e9503f',9,1.04,'M-20 12Q0 46 20 12Z')}
<path d="M352 96C318 96 282 104 262 122 244 140 262 162 284 152L340 142Z" fill="{SK}"/>
<path d="M420 120C424 160 412 200 394 236 380 258 352 246 358 224L372 160Z" fill="{SK}"/>
<path d="M206 130 190 108M178 168 152 160" fill="none"/>''')
for n,s in zip('ABC',(A,B,C)): open(n+'.svg','w').write(s)
cell=lambda n,z,r:f'<img src="{n}.svg" style="width:{z}px;height:{z}px;border-radius:{z*.22}px;margin:10px;vertical-align:bottom">'
open('sheet.html','w').write('<meta charset=utf-8><body style="margin:20px;background:#fff;font:bold 30px sans-serif;width:1110px">'+''.join(f'<div style="display:inline-block;width:360px;text-align:center">{n}<br>{cell(n,320,0)}<br>{cell(n,96,0)}{cell(n,60,0)}{cell(n,32,0)}</div>' for n in 'ABC'))
