import re
exec(open('make.py').read().split("for n,s in zip")[0])
inner=re.search(r'stroke-linecap="round">(.*)</g><rect',B,re.S).group(1)
open('any.svg','w').write(B)
ext=inner.replace('M70 170V20C66-14 30-30 6-20','M190 300V10C120-6 50-34 6-20').replace('L10 170Z','L24 300Z')
m=wrap('#58b7a8',f'<g transform="translate(256 262) scale(.8) translate(-256 -262)">{ext}</g>')
open('mask.svg','w').write(m)
# tiny: fewer, bigger shapes
t=f'''<g stroke-width="8">{g(256,150,0,2.5,puff)}</g><path d="M70 300H442L420 490H92Z" fill="#d9964f"/><path d="M44 250H468V330H44Z" fill="#eeb36b"/><path d="M180 410Q200 380 220 410M292 410Q312 380 332 410" fill="none"/><path d="M226 440Q256 474 286 440" fill="none"/>'''
open('tiny.svg','w').write(wrap('#58b7a8',t).replace('stroke-width="11"','stroke-width="20"'))
