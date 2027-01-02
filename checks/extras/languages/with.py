#!/usr/bin/env python3
"""python3 -I with.py <happy folder> <make.py work folder> <languages...>   the things friends give (with/*.js) in other languages (2 Jan 2027). make.py calls it.
   Writes with/<l>/<name>.js from with/<name>.js and gives <l>.html a new V, so that no phone keeps old words.
   The words stand in all/*.txt as +|withJs::English|hi|es|pt|br|de|fr|ar . Only those are translated; a sentence without a line stops the build.
   Titles and writers of the stories stay English: every text inside BOOK = [[...]] of evening.js."""
import hashlib,json,os,re,subprocess,sys,glob
H=os.path.dirname(os.path.abspath(__file__));W,X,*LS=sys.argv[1:]
def run(*c):
    r=subprocess.run(c,capture_output=True,text=True,cwd=X,env={**os.environ,'PATCH':'patch-with.json'})
    if r.returncode:sys.exit(' '.join(c)+'\n'+(r.stdout+r.stderr)[-3000:])
A='<!doctype html><html lang="en"><head><style>\n</style></head><body><script id="withJs">';Z='</script></body></html>';bad=set()
open(X+'/patch-with.json','w').write('{"pre":[]}')
KEYS={l.split('|')[1][8:] for f in glob.glob(H+'/all/*.txt') for l in open(f,encoding='utf8') if l.startswith('+|withJs::')}
FS=sorted(os.path.basename(f)[:-3] for f in glob.glob(W+'/with/*.js'));SRC={f:open(f'{W}/with/{f}.js',encoding='utf8').read() for f in FS}
OWN=set()
for m in re.finditer(r'\bBOOK\s*=\s*\[\[.*?\]\]',SRC.get('evening',''),re.S):OWN|={x.encode().decode('unicode_escape') if '\\u' in x else x for x in re.findall(r"'((?:[^'\\]|\\.)*)'",m[0])}
U={}
for f in FS:
    assert '</script' not in SRC[f];open(f'{X}/with-{f}.html','w',encoding='utf8').write(A+SRC[f]+Z);run('node','lang.js','list',f'{X}/with-{f}.html',f'{X}/with-{f}.json');U[f]=json.load(open(f'{X}/with-{f}.json',encoding='utf8'))
for l in LS:
    D=json.load(open(f'{X}/{l}.json',encoding='utf8'));out={}
    for f in FS:
        d={}
        for u in U[f]:
            k=u['k'];v=D.get('withJs::'+k)
            if k in KEYS:
                if v is None:bad.add(f'MISSING {l} withJs::{k}')
                else:d['withJs::'+k]=v
            elif u['q']==2 and k not in OWN:bad.add(f'MISSING {l} withJs::{k}')
        json.dump(d,open(f'{X}/with-{l}.json','w',encoding='utf8'),ensure_ascii=False)
        run('node','lang.js','build',f'{X}/with-{f}.html',X+'/with-out.html',f'{X}/with-{l}.json',l,f'{X}/missw-{l}.json')
        t=open(X+'/with-out.html',encoding='utf8').read();m='<script id="withJs">';t=t[t.index(m)+len(m):t.rindex(Z)]
        if f=='base':
            # the other files come from the same language
            n=t.count("s.src = 'with/' +");assert n==1,('with/base.js: how it loads the other files',n);t=t.replace("s.src = 'with/' +",f"s.src = 'with/{l}/' +")
        out[f]=t
    os.makedirs(f'{W}/with/{l}',exist_ok=True)
    for f,t in out.items():open(f'{W}/with/{l}/{f}.js','w',encoding='utf8').write(t)
    p=f'{W}/{l}.html';s=open(p,encoding='utf8').read();v=re.search(r"window\.happyWith=\(\(\)=>\{'use strict';const V='(\w+)'",s);assert v,(l,'V of happyWith')
    assert f"'with/{l}/base.js?v='" in s,(l,'the address of with/base.js')
    s=s[:v.start(1)]+hashlib.md5((v[1]+''.join(out[f] for f in FS)).encode()).hexdigest()[:8]+s[v.end(1):];open(p,'w',encoding='utf8').write(s)
    print(l,'things with friends',sum(len(t) for t in out.values())//1000,'KB')
print('\n'.join(sorted(bad)))
if bad:sys.exit(1)
