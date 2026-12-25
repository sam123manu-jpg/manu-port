#!/usr/bin/env python3
"""fresh.py <new happy folder> <live happy folder> <clone> [--less "OLD: reason"]   Finds files that are exactly an OLDER live version: then somebody pushed after you took your copy, and your push would take their work out again. Then the same inside the page: a block that is exactly an older one, or three and more old lines that come back.
Measured on the last 148 real updates (25 Dec): stops none of the good ones, and sees every whole old block. A wanted way back: --less "OLD: way back of 1234abc"."""
import hashlib,os,re,subprocess,sys
a=sys.argv[1:];less=a[a.index('--less')+1] if '--less' in a else '';N,L,C=a[:3]
b=lambda p:(lambda d:hashlib.sha1(b'blob %d\0'%len(d)+d).hexdigest())(open(p,'rb').read())
new={}
for d,_,fs in os.walk(N):
    for f in fs:
        p=os.path.join(d,f);r=os.path.relpath(p,N);q=os.path.join(L,r)
        if f!='.DS_Store':
            h=b(p)
            if not os.path.exists(q) or b(q)!=h:new[h]=r
old={};c=''
for l in subprocess.run(['git','-C',C,'log','-60','--format=C%h %s','--raw','--no-abbrev','--no-renames','origin/main','--','happy'],capture_output=True,text=True).stdout.splitlines():
    if l.startswith('C'):c=l[1:90]
    elif l.startswith(':'):
        h,f=l.split()[2],l.split('\t')[1][6:]
        if new.get(h)==f and f not in old:old[f]=c
# inside the page
BL=re.compile(r'<!-- ?([A-Z0-9][A-Z0-9-]{1,11}) START')
def parts(s):
    o={};p=0
    for m in BL.finditer(s):
        if m.start()<p:continue
        n=m.group(1);e=re.compile(r'<!-- ?'+re.escape(n)+r' END ?-->').search(s,m.end())
        if e:o[n]=s[m.start():e.end()];p=e.end()
    return o
lines=lambda s:{x.strip() for x in s.split('\n') if len(x.strip())>=30}
rd=lambda p:open(p,encoding='utf8',errors='replace').read()
sn,sl=rd(N+'/index.html'),rd(L+'/index.html');inside=[]
if sn!=sl:
    pn,pl=parts(sn),parts(sl);come=lines(sn)-lines(sl);chg={b:pn[b] for b in pn if b in pl and pn[b]!=pl[b]};back={};whole={}
    top=subprocess.run(['git','-C',C,'log','-60','--format=%h %s','origin/main','--','happy/index.html'],capture_output=True,text=True).stdout.splitlines()
    for i,l in enumerate(top[1:]):
        t=subprocess.run(['git','-C',C,'show',l.split()[0]+':happy/index.html'],capture_output=True).stdout.decode('utf8','replace');po=parts(t)
        for b in chg:
            if b not in whole and po.get(b)==chg[b]:whole[b]=top[i]
        for x in come&lines(t):back.setdefault(x,top[i])
    inside=[f'block {b} is the one from before "{c[:80]}": your push would undo that' for b,c in whole.items()]
    if len(back)>2 and not whole:inside.append(f'{len(back)} old lines come back that "{sorted(back.values())[0][:80]}" and others took away, for example: {sorted(back)[0][:90]}')
if not old and not inside:print('ok   built on the newest live version');sys.exit(0)
w={}
for f,c in old.items():w.setdefault(c,[]).append(f)
if any(x.strip().startswith('OLD:') and len(x.strip())>12 for x in less.split(';')):print(f'ok   on purpose, {len(old)} files and {len(inside)} places in the page go back: {less}');sys.exit(0)
for c,f in w.items():print(f'BAD  {len(f)} files are from before "{c}": your push would undo it ({", ".join(sorted(f)[:4])})')
for x in inside:print('BAD ',x)
print('Take fresh live and put only your own work in again.');sys.exit(1)
