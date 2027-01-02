#!/usr/bin/env python3
"""python3 -I make.py <happy folder> [hi es pt br de fr ar]   makes every language that has a lantern in index.html (or only the named ones) from the English files in that folder. Run it last, right before a push.
   Writes <l>.html, calm/<l>.html, books/<l>/, ember/<l>/ (week.json and cabin.js, the games in the cabin), s/<l>/ (the pages behind shared links), fonts/noto-deva.woff2. English files are only read. Stops when an English text has no translation (--force goes on)."""
import hashlib,json,os,re,shutil,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__));a=[x for x in sys.argv[1:] if x[0]!='-'];W=a[0].rstrip('/');ALL=['hi','es','pt','br','de','fr','ar'];LS=a[1:] or [l for l in re.findall(r"^ ([a-z][a-z]):\['",open(W+'/index.html',encoding='utf8').read(),re.M) if l in ALL];X='/tmp/happy-lang';os.makedirs(X,exist_ok=True)
def run(*c,env=None):
    r=subprocess.run(c,capture_output=True,text=True,cwd=X,env={**os.environ,**(env or {})})
    if r.returncode:sys.exit(' '.join(c)+'\n'+(r.stdout+r.stderr)[-3000:])
    return r.stdout.strip()
if not os.path.isdir(X+'/node_modules/parse5'):run('npm','init','-y');run('npm','i','--ignore-scripts','acorn@8','acorn-walk@8','parse5@7')
for f in('lang.js','rtl.js','rtl.json','patch.json','patch-calm.json','patch-cab.json'):shutil.copy(f'{H}/{f}',X)
C={'PATCH':'patch-calm.json'};G={'PATCH':'patch-cab.json'};bad=[]
# the games are a script of their own: put into a small page so that lang.js can read it
G0='<!doctype html><html lang="en"><head><style>\n</style></head><body><script id="cabJs">';G1='</script></body></html>';CJ=open(W+'/ember/cabin.js',encoding='utf8').read();assert '</script' not in CJ;open(X+'/games.html','w',encoding='utf8').write(G0+CJ+G1)
# a story you kept is found by its English address, also when its headline is translated
PJ=CJ.index('PICS=/*@pics*/')+14;SL='|'.join(p[0]+':'+re.sub('^-|-$','',re.sub('[^a-z0-9]+','-',p[2].replace('*','').strip().lower())) for p in json.JSONDecoder().raw_decode(CJ[PJ:])[0]);PC=json.load(open(X+'/patch-cab.json',encoding='utf8'));PC['pre'].append(['slug(p[2]).startsWith(',"'"+SL+"'.split('|').find(z=>z.startsWith(p[0]+':')).slice(p[0].length+1).startsWith(",1]);json.dump(PC,open(X+'/patch-cab.json','w',encoding='utf8'),ensure_ascii=False)
CV=re.findall(r"'(ember/cabin\.js\?v=\w+)'",open(W+'/index.html',encoding='utf8').read());assert len(CV)==1,CV
# browsers keep the games for four hours under this address. A new cabin.js needs a new one (27 Dec 2026: two updates went out with the old one)
ch=hashlib.md5(CJ.encode()).hexdigest()[:8]
if not CV[0].endswith('='+ch):sys.exit(f'index.html still asks for {CV[0]}. The English games have changed: write ember/cabin.js?v={ch} there, then build again')
print('main page',run('node','lang.js','list',W+'/index.html',X+'/units.json'));print('First Light',run('node','lang.js','list',W+'/calm/index.html',X+'/calm.json',env=C));print('games',run('node','lang.js','list',X+'/games.html',X+'/games.json',env=G))
shutil.copy(X+'/units.json',H+'/tr/units-now.json');o=run('python3',H+'/compile.py',X,*LS);print(o.splitlines()[-1]);bad+=[l for l in o.splitlines() if l.startswith('MISSING')]
D={l:json.load(open(f'{X}/{l}.json',encoding='utf8')) for l in LS}
def tr(l,t,where):
    v=D[l].get(t,D[l].get(t.replace('’',"'")))
    if v is None:bad.append(f'MISSING {l} {where}::{t}');return t
    return v
for l in LS:
    print(l,run('node','lang.js','build',W+'/index.html',f'{W}/{l}.html',f'{X}/{l}.json',l,f'{X}/miss-{l}.json').splitlines()[-1])
    print(l,'First Light',run('node','lang.js','build',W+'/calm/index.html',f'{W}/calm/{l}.html',f'{X}/{l}.json',l,f'{X}/missc-{l}.json',env=C).splitlines()[-1])
    bad+=[f'MISSING {l} calm::{t}' for t in json.load(open(f'{X}/missc-{l}.json'))]
    print(l,'games',run('node','lang.js','build',X+'/games.html',X+'/games-out.html',f'{X}/{l}.json',l,f'{X}/missg-{l}.json',env=G).splitlines()[-1])
    bad+=[f'MISSING {l} games::{t}' for t in json.load(open(f'{X}/missg-{l}.json')) if t not in('cabJs::B{1}f{2}','cabJs::{1}In')]  # these two are code
    t=open(X+'/games-out.html',encoding='utf8').read();m='<script id="cabJs">';t=t[t.index(m)+len(m):t.rindex(G1)];os.makedirs(f'{W}/ember/{l}',exist_ok=True);open(f'{W}/ember/{l}/cabin.js','w',encoding='utf8').write(t)
    t2=open(f'{W}/{l}.html',encoding='utf8').read();assert t2.count(CV[0])==1;open(f'{W}/{l}.html','w',encoding='utf8').write(t2.replace(CV[0],f'ember/{l}/cabin.js?v='+hashlib.md5(t.encode()).hexdigest()[:8]))
    print(run('python3',H+'/lessons.py','build',W,l,X).replace('\n',', '))
    w=json.load(open(W+'/ember/week.json',encoding='utf8'))
    for p in w['packs']:
        for k in('now','lines'):
            for s in p.get(k,{}):p[k][s]=[tr(l,t,'week') for t in p[k][s]]
    os.makedirs(f'{W}/ember/{l}',exist_ok=True);json.dump(w,open(f'{W}/ember/{l}/week.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
# what a chat app shows when somebody sends the address of a language page, and the pages behind shared links
SH=[x.rstrip('\n').split('|') for x in open(H+'/share.txt',encoding='utf8') if x.startswith(('Only happy things','Happember: What if','Happember is a calm place'))]
for l in LS:
    p=f'{W}/{l}.html';s=open(p,encoding='utf8').read();i=s.index('</title>');h=s[:i+6000];c=ALL.index(l)+1;n=0
    for x in SH:n+=h.count(x[0]);h=h.replace(x[0],x[c].replace('"','&quot;'))
    u='<meta property="og:url" content="https://happember.com/';assert n==3 and h.count(u+'">')==1,(l,n);h=h.replace('img/share-internet.jpg',f'img/share-internet-{l}.jpg').replace(u+'">',u+l+'">\n<meta property="og:locale" content="'+dict(hi='hi_IN',es='es_ES',pt='pt_PT',br='pt_BR',de='de_DE',fr='fr_FR',ar='ar_AR')[l]+'">');open(p,'w',encoding='utf8').write(h+s[i+6000:])
# the meadow Home (mdw/meadow.js) speaks the other languages too, once it carries the mark /*MDL*/
if os.path.exists(W+'/mdw/meadow.js') and '/*MDL*/' in open(W+'/mdw/meadow.js',encoding='utf8').read():
    r=subprocess.run(['python3','-I',H+'/meadow.py',W,X,*LS],capture_output=True,text=True);print(r.stdout.strip().replace('\n',', '));bad+=[x for x in r.stdout.splitlines() if x.startswith('MISSING')]
    if r.returncode and not any(x.startswith('MISSING') and ('mdw' in x) for x in bad):bad.append('MISSING the meadow was not built: '+r.stderr.strip()[-600:])
# the things friends give each other (with/*.js, 2 Jan 2027)
if os.path.exists(W+'/with/base.js'):
    r=subprocess.run(['python3','-I',H+'/with.py',W,X,*LS],capture_output=True,text=True);print(r.stdout.strip().replace('\n',', '));bad+=[x for x in r.stdout.splitlines() if x.startswith('MISSING')]
    if r.returncode and not any('withJs::' in x for x in bad):bad.append('MISSING the things with friends were not built: '+r.stderr.strip()[-600:])
print(run('python3','-I',H+'/reset.py',W,*LS))
if 'hi' in LS:shutil.copy(H+'/fonts/noto-deva.woff2',W+'/fonts/')
if 'ar' in LS:shutil.copy(H+'/fonts/rubik-arab.woff2',W+'/fonts/')
r=subprocess.run(['python3','-I',H+'/share.py',W,X,*LS],capture_output=True,text=True);print(r.stdout.replace('\n',', ') if not r.returncode else r.stderr[-1500:]);bad+=[x for x in r.stdout.splitlines() if x.startswith('MISSING')]
if r.returncode and not any(' share::' in x for x in bad):bad.append('MISSING the pages behind shared links were not made')
print('\n'.join(sorted(set(bad))) or 'every text has a translation')
if bad and '--force' not in sys.argv:sys.exit(1)
