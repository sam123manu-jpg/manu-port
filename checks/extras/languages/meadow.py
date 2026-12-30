#!/usr/bin/env python3
"""python3 -I meadow.py <happy folder> <make.py work folder> <languages...>   the meadow Home in other languages (30 Dec 2026). make.py calls it.
   Writes mdw/meadow-<l>.js from mdw/meadow.js and points <l>.html at it, with the map and button pictures of that language
   (mdw/map-<l>.webp ..., drawn once by ../meadow-lang/pictures.py). The sign words inside the films stay English (Manu, 30 Dec).
   The words stand in all/meadow.txt as +|mdwJs::English|hi|es|pt|br|de|fr|ar . Only those are translated: everything else in the script is code."""
import hashlib,json,os,re,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));W,X,*LS=sys.argv[1:]
def run(*c,env=None):
    r=subprocess.run(c,capture_output=True,text=True,cwd=X,env={**os.environ,**(env or {})})
    if r.returncode:sys.exit(' '.join(c)+'\n'+(r.stdout+r.stderr)[-3000:])
    return r.stdout.strip()
MJ=open(W+'/mdw/meadow.js',encoding='utf8').read();assert '</script' not in MJ
A='<!doctype html><html lang="en"><head><style>\n</style></head><body><script id="mdwJs">';Z='</script></body></html>'
open(X+'/meadow.html','w',encoding='utf8').write(A+MJ+Z);open(X+'/patch-mdw.json','w').write('{"pre":[]}')
E={'PATCH':'patch-mdw.json'};run('node','lang.js','list',X+'/meadow.html',X+'/meadow.json',env=E)
KEYS=[l.split('|')[1].split('::',1)[1] for l in open(H+'/all/meadow.txt',encoding='utf8') if l.startswith('+|mdwJs::')]
U=json.load(open(X+'/meadow.json',encoding='utf8'));bad=[]
# a new sentence in the script without a line in all/meadow.txt. Code also looks like text sometimes: those are named here
CODE=re.compile(r'^(color-mix\(|"Schibsted|url\(|transform |happ$|ember$)')
# the stories for a board without a Feed are the Feed's own: their words come from the Feed
for u in U:
    if u['q']==2 and u['k'] not in KEYS and not CODE.match(u['k']):KEYS.append(u['k'])
FEED=('Feast','Trees','Berries','Otters','Sloths');KEYS+=[k for k in FEED if k not in KEYS]
H_HTML='if(!MEADOW||(R.lang||\'en\').slice(0,2)!==\'en\')return\'\''
for l in LS:
    D=json.load(open(f'{X}/{l}.json',encoding='utf8'));d={}
    for k in KEYS:
        v=D.get('mdwJs::'+k,D.get(k,D.get(k.replace('’',"'"),D.get(k.replace("'",'’')))))
        if v is None:bad.append(f'MISSING {l} mdwJs::{k}')
        else:d['mdwJs::'+k]=v
    json.dump(d,open(f'{X}/mdw-{l}.json','w',encoding='utf8'),ensure_ascii=False)
    run('node','lang.js','build',X+'/meadow.html',X+'/meadow-out.html',f'{X}/mdw-{l}.json',l,f'{X}/missm-{l}.json',env=E)
    t=open(X+'/meadow-out.html',encoding='utf8').read();m='<script id="mdwJs">';t=t[t.index(m)+len(m):t.rindex(Z)]
    for a,b in(("DIR+'history.webp'",f"DIR+'history-{l}.webp'"),('${DIR}menu.webp',f'${{DIR}}menu-{l}.webp'),('${DIR}menu-0.webp',f'${{DIR}}menu-0-{l}.webp'),('${DIR}close.webp',f'${{DIR}}close-{l}.webp'),("pre('menu-0.webp')",f"pre('menu-0-{l}.webp')"),("['map','close']",f"['map-{l}','close-{l}']")):
        assert t.count(a)==1,('meadow.js changed, look at meadow.py',a,t.count(a));t=t.replace(a,b)
    for f in(f'history-{l}',f'menu-{l}',f'menu-0-{l}',f'close-{l}',f'map-{l}'):
        if not os.path.exists(f'{W}/mdw/{f}.webp'):bad.append(f'MISSING the picture mdw/{f}.webp: run meadow-lang/pictures.py')
    if l=='ar':  # Back stands at the right there (rtl.js turns the bar around), so its arrow points right
        a='M9 2 2 9l7 7';assert t.count(a)==1,('the Back arrow of the meadow changed',t.count(a));t=t.replace(a,'M2 2l7 7-7 7')
    name=f'meadow-{l}.js';open(f'{W}/mdw/{name}','w',encoding='utf8').write(t)
    p=f'{W}/{l}.html';s=open(p,encoding='utf8').read()
    assert s.count(H_HTML)==1,(l,'the language gate of the meadow');s=s.replace(H_HTML,"if(!MEADOW)return''")
    assert s.count('url(mdw/map.webp)')>=1,(l,'map');s=s.replace('url(mdw/map.webp)',f'url(mdw/map-{l}.webp)')
    s,n=re.subn(r"'mdw/meadow\.js\?v=[0-9a-f]+'",f"'mdw/{name}?v={hashlib.md5(t.encode()).hexdigest()[:8]}'",s);assert n==1,(l,'meadow.js address',n)
    open(p,'w',encoding='utf8').write(s)
    print(l,'meadow',len(d),'texts')
print('\n'.join(sorted(set(bad))))
if bad:sys.exit(1)
