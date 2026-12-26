#!/usr/bin/env python3
"""lost.py <new happy folder> <live happy folder> [--mine "FVS EMB"] [--less "KSF: reason; img/x.webp: reason"]
Compares the new version with the LIVE one, so no old list of numbers is needed. Stops when something that is live is gone.
--mine  the blocks this update may change (the names from <!-- NAME START -->; REST = everything outside the blocks). Any other changed block is named in a line "look:". It does not stop: fresh.py finds old copies better.
--less  things that go away on purpose, each with its reason. The reason is printed, so nothing disappears in silence."""
import hashlib,json,os,re,sys
from collections import Counter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
a=sys.argv[1:]
def opt(n):
    if n in a:
        i=a.index(n);v=a[i+1];del a[i:i+2];return v
    return ''
mine=set(opt('--mine').replace(',',' ').split());less={}
for x in re.split(r';(?=[^;]*:)',opt('--less')):  # a ; inside a reason belongs to the reason (26 Dec: it stopped the big cabin room for nothing)
    if x.strip():
        k,_,why=x.partition(':')
        if len(why.strip())<8:sys.exit(f'BAD  --less "{k.strip()}" needs a reason in words, for example "{k.strip()}: the old card is replaced by the new one"')
        less[k.strip()]=why.strip()
N,L=[x.rstrip('/') for x in a[:2]];bad=[];used=set()
rd=lambda p:open(p,encoding='utf8',errors='replace').read()
def stop(key,msg):
    if key in less:used.add(key);print(f'ok   on purpose: {msg}  ({less[key]})')
    else:bad.append(msg)
def files(r):return {os.path.relpath(os.path.join(d,f),r) for d,_,fs in os.walk(r) for f in fs if f!='.DS_Store'}
fn,fl=files(N),files(L)
# 1. files that are live and gone
gone=sorted(fl-fn)
for f in gone:stop(f,f'file is gone: {f}')
# 2. a picture or sound with the old name but new inside: phones keep the old one for a day
md=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()
chg=[f for f in sorted(fn&fl) if md(f'{N}/{f}')!=md(f'{L}/{f}')]
for f in chg:
    if re.match(r'(img|audio|fonts|vendor)/',f):stop(f,f'changed file with the same name: {f} (phones keep the old one for a day: give it a new name)')
# 3. blocks and marks in every page of the app
BL=re.compile(r'<!-- ?([A-Z0-9][A-Z0-9-]{1,11}) START')
def parts(s):
    o={};rest=[];p=0
    for m in BL.finditer(s):
        if m.start()<p:continue
        n=m.group(1);e=re.compile(r'<!-- ?'+re.escape(n)+r' END ?-->').search(s,m.end())
        if not e:o[n]='NO END';continue
        rest.append(s[p:m.start()]);o[n]=o.get(n,'')+s[m.start():e.end()];p=e.end()
    rest.append(s[p:]);o['REST']=''.join(rest);return o
marks=lambda s:Counter(re.findall(r'/\*([A-Z][A-Z0-9]{1,4})\*/',s))
KEY=lambda s:set(re.findall(r"""['"`]((?:happy|fru|ld)[.\-][A-Za-z0-9._\-]{1,30})['"`]""",s))
STO=lambda s:{k for k in KEY(s) if k.startswith('happy') or k in('fru-drafts','fru-draft','fru-us-draft','ld-last')}
API=lambda s:set(re.findall(r'window\.(happy[A-Z]\w*)\s*=(?!=)',s))
ids=lambda s:set(re.findall(r'''\sid=["']([A-Za-z][\w-]*)["']''',s))
ln,ll=rd(N+'/index.html'),rd(L+'/index.html');pn,pl=parts(ln),parts(ll)
changed=[b for b in pn if b in pl and pn[b]!=pl[b]];new=[b for b in pn if b not in pl]
for b in pl:
    if b not in pn:stop(b,f'block is gone: {b}')
for b in pn:
    if pn[b]=='NO END':bad.append(f'block {b} has no END mark')
mn,ml=marks(ln),marks(ll)
for m in sorted(ml):
    # a part that is written again has fewer marks: that stopped 10 good updates of 148 and never a bad one, so only a mark that is gone completely counts
    if not mn[m]:stop(m,f'all {ml[m]} repairs with the mark /*{m}*/ are gone')
    elif mn[m]<ml[m]:print(f'     look: fewer repairs with the mark /*{m}*/: {ml[m]} live, {mn[m]} new')
for k in sorted(STO(ll)-STO(ln)):stop(k,f'the place on the phone "{k}" is no longer used: what people saved there would be lost')
# a function set that is gone and still called without a look if it is there (happyX.do() and not happyX&&, happyX?. ) = an error for people
for k in sorted(API(ll)-API(ln)):
    if any(not re.search(re.escape(k)+r'\s*(&&|\?)',l) for l in ln.split('\n') if re.search(r'\b'+re.escape(k)+r'\.\w',l)):stop(k,f'function set is gone and still called: {k}')
    else:print(f'     look: function set is gone: {k}')
for k in sorted(ids(ll)-ids(ln)):
    if re.search(r"""['"#]"""+re.escape(k)+r"""\b""",ln):print(f'     look: part #{k} is gone, code still names it')
print(f'     changed blocks: {", ".join(changed) or "none"}'+(f'; new blocks: {", ".join(new)}' if new else '')+f'; files changed {len(chg)}, new {len(fn-fl)}, gone {len(gone)}')
if mine:
    for b in changed+new:
        if b not in mine:print(f'     look: block {b} {"is new" if b in new else "changed"}, you did not name it in --mine')
# 4. the same content in all eight languages
LG=['hi','es','pt','br','de','fr','ar'];pe=list(pn)
for l in LG:
    p=f'{N}/{l}.html'
    if not os.path.exists(p):continue
    s=rd(p);q=parts(s)
    d=[b for b in pe if b not in q]
    if d:bad.append(f'{l}.html misses blocks: {", ".join(d)}')
    d=ids(ln)-ids(s)
    if d:bad.append(f'{l}.html misses parts: {", ".join(sorted(d))[:200]}')
# 5. other places that hold code
for f in ['calm/index.html','ember/cabin.js']:
    if f in fn and f in fl:
        x,y=rd(f'{N}/{f}'),rd(f'{L}/{f}');u,v=marks(x),marks(y)
        for k in v:
            if not u[k]:stop(k,f'{f}: all {v[k]} repairs with the mark /*{k}*/ are gone')
for k in less:
    if k not in used:print(f'     note: --less "{k}" was not needed')
for b in bad[:40]:print('BAD ',b)
if len(bad)>40:print(f'BAD  and {len(bad)-40} more')
print(f'{len(bad)} BAD: something that is live would be lost' if bad else 'nothing is lost');sys.exit(1 if bad else 0)
