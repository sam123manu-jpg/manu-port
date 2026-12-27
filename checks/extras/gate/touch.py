#!/usr/bin/env python3
"""touch.py <clone> [base commit]   which checks does this update need? A small update runs the base and the checks of the parts it touches, a big or unclear one runs everything (Manu, 27 Dec 2026: "if the thing that you're changing has no dependency on anything else, I don't understand the full check").
Rules: parts.txt. Times: times.txt. Prints what it found in plain words; --plan prints what plan.sh gives to GitHub.
Everything runs when: a block, file or test tool changed that parts.txt does not know, or that the whole app stands on ("full"); the database, the gate or the workflow changed; more than 80 places changed; the chosen checks are most of the work anyway; the ten updates before were all short; or a message of the update says "Full: reason"."""
import difflib,json,os,re,subprocess,sys
G=os.path.dirname(os.path.abspath(__file__));LANG=r'(hi|es|pt|br|de|fr|ar)'
rd=lambda p:open(p,encoding='utf8').read() if os.path.exists(p) else ''
rows=lambda p:[[x.strip() for x in l.split('|')] for l in rd(p).splitlines() if '|' in l and l[0]!='#']
BASE=('to-manu','human-words','over-time','feed-back','home-hover','xmas-card','last-hunt')  # test folders of the base that only hold one test: a change in them does not need everything
MOST=80;ROW=10;COMPUTERS=7;LONG=170

def rules(t):
    R={'part':{},'block':{},'cabin':{},'word':[],'file':[]}
    for l in t.splitlines():
        if not l.strip() or l[0]=='#':continue
        a,b=l.rsplit(' | ',1);k,v=a.split(' ',1);v=v.strip();b=[x.strip() for x in re.split(';' if k=='part' else ',',b)]
        if k=='part':R[k][v]=b
        elif k=='word':R[k].append((*v.split(' ',1),b))
        elif k=='file':R[k].append((v,b))
        else:
            for n in v.split():R[k].setdefault(n,[]).extend(b)
    for x in [p for k in('block','cabin') for v in R[k].values() for p in v]+[p for v in R['word'] for p in v[2]]+[p for v in R['file'] for p in v[1]]:
        if x!='full' and x not in R['part']:raise SystemExit(f'BAD  parts.txt names a part that is not there: {x}')
    return R

def where_page(t):
    """the block of every line of index.html"""
    out=[];st=[]
    for l in t.split('\n'):
        m=re.findall(r'<!-- ?([A-Z0-9][A-Z0-9-]{1,11}) (START|END)\b',l)
        for n,w in m:
            if w=='START':st.append(n)
        out.append(st[-1] if st else 'outside of all blocks')
        for n,w in m:
            if w=='END' and n in st:del st[len(st)-1-st[::-1].index(n)]
    return out
def where_cabin(t):
    out=[];c='its first lines';own=set(re.findall(r'^/\* ([A-Z]{3,}(?: LINES)?) END \*/',t,re.M))|set(re.findall(r'^/\* ([A-Z]{3,}(?: LINES)?) \(',t,re.M))
    for l in t.split('\n'):
        m=re.match(r'/\* (?:=+ )?([A-Z]{3,}(?: LINES)?)(?: START)?(?: \(|: )',l)
        if m and m[1] in own:c=m[1].replace(' ','-')  # other headings in capitals stand inside a part
        out.append(c)
    return out

def changed(a,b,near=90):
    """what is different between two pieces of code, with a little of what stands around it (a line of the page can be 20,000 letters long)"""
    w=lambda t:re.findall(r'[\w-]+|\s+|.',t);x,y=w(a),w(b);out=[]
    for k,i,j,m,n in difflib.SequenceMatcher(None,x,y,autojunk=len(x)+len(y)>20000).get_opcodes():
        if k!='equal':
            for t,p,q in((x,i,j),(y,m,n)):out.append(''.join(t[max(0,p-near//3):q+near//3]))
    return '\n'.join(out)

class Update:
    def __init__(s,clone,base='origin/main',head='HEAD'):
        s.c=clone;s.b=s.git('merge-base',base,head).strip() or base;s.h=head;s.why=[];s.parts={};s.tests=set();s.places=0;s.words=set()
    def git(s,*a):return subprocess.run(['git','-C',s.c,*a],capture_output=True,text=True,errors='replace').stdout
    def full(s,why):s.why.append(why)
    def add(s,ps,what):
        for p in ps:
            if p=='full':s.full(f'{what}: the whole app stands on it')
            else:s.parts.setdefault(p,[]).append(what)
    def code(s,f,where,table,R):
        a,b=(s.git('show',f'{x}:{f}') for x in(s.b,s.h));wa,wb=where(a),where(b);la,lb=a.split('\n'),b.split('\n')
        for m in re.finditer(r'^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@',s.git('diff','-U0',s.b,s.h,'--',f),re.M):
            o,p,n,q=int(m[1]),int(m[2] or 1),int(m[3]),int(m[4] or 1);s.places+=1
            old,new=la[o-1:o-1+p] if p else [],lb[n-1:n-1+q] if q else []
            t=changed('\n'.join(old),'\n'.join(new));s.words|=set(re.findall(r'\bhappy[A-Z]\w+',t))|set(re.findall(r'(?<![\w-])([a-z][a-z0-9]{1,4})-[a-z0-9]',t))
            for u in dict.fromkeys((wa[o-1:o-1+p] if p else [])+(wb[n-1:n-1+q] if q else [])):
                if u not in table:s.full(f'{u} in {os.path.basename(f)}: parts.txt does not know it');continue
                s.add(table[u],u)
                for k,r,ps in R['word']:
                    if k==u and re.search(r,t):s.add(ps,f'{u} ({r.split("|")[0]})')
    def look(s):
        R=rules(s.git('show',f'{s.h}:checks/extras/gate/parts.txt') or rd(G+'/parts.txt'));T=[(r[0],r[1]) for r in rows(G+'/more.txt')]
        fs=s.git('diff','--name-only','--no-renames',s.b,s.h,'--','happy','checks','.github').split('\n')[:-1];page=False
        ownlang=[]
        if os.environ.get('TOUCH_ALL'):s.full('asked for')
        for f in fs:
            p=f[6:]
            if f in('happy/index.html','happy/ember/cabin.js'):
                page=True;s.code(f,*((where_page,R['block']) if 'index' in f else (where_cabin,R['cabin'])),R)
            elif re.match(rf'happy/({LANG}\.html|(ember|calm|books|s|reset|privacy)/{LANG}(\.html|/.*)|calm/.*\.{LANG}\.\w+)$',f):ownlang.append(p)
            elif f.startswith('happy/'):
                ps=next((b for r,b in R['file'] if re.search(r,p)),None)
                s.add(ps,p.split('/')[0]+'/') if ps else s.full(f'{p}: parts.txt does not know this file')
            elif f.startswith('.github/'):s.full('the workflow of the robot changed')
            elif re.match(r'checks/extras/(languages|learn)/',f):pass
            elif f.endswith('.sql') or f.endswith('/kitfix.sh'):s.full('the database changed')
            elif re.search(r'/gate/(README\.md|stops\.tsv|times\.txt|why\.txt|known\.txt)$',f):pass
            elif f.endswith('/gate/more.txt') or f.endswith('/gate/parts.txt'):
                d=s.git('diff','-U0',s.b,s.h,'--',f);gone=[l for l in re.findall(r'^-(?!--)(.*)$',d,re.M) if l.strip() and l[0]!='#'];new=[l for l in re.findall(r'^\+(?!\+\+)(.*)$',d,re.M) if '|' in l and l[0]!='#']
                if f.endswith('parts.txt'):
                    if gone and s.git('show',f'{s.b}:{f}'):s.full('a line of parts.txt changed')
                else:
                    # a line that only got its "50 runs" is the same test
                    cmd=lambda l:tuple(x.strip() for x in l.split('|')[:2]);s.tests|={cmd(l)[0] for l in new if cmd(l) not in {cmd(g) for g in gone if '|' in g}}
            elif '/gate/' in f:s.full('the gate itself changed: '+f.split('/gate/')[1])
            else:
                d=f.split('/')[2];hit={n for n,c in T if '{X}/'+d+'/' in c or f'/{d}/' in folder(c)}
                if not hit and d not in BASE:s.full(f'a test tool of the base changed: {d}')
                s.tests|=hit|{n for x,n in(('to-manu','Letters to Manu'),('feed-back','Coming back'),('home-hover','Menu on'),('xmas-card','The Christmas postcard'),('last-hunt','Films')) if x==d}
        if ownlang and not page:s.add(['always'],'words of the languages')
        if s.places>MOST:s.full(f'{s.places} places changed, that is a big update')
        m=re.search(r'^Full: *(.*)$',s.git('log','--format=%B',f'{s.b}..{s.h}'),re.M)
        if m:s.full('asked for: '+m[1])
        n=0
        for l in s.git('log','--first-parent','-40','--format=%B%x01',s.b).split('\x01'):
            w=re.search(r'^Checked: (\w+)',l,re.M)
            if w:
                if w[1]!='short':break
                n+=1
        if n>=ROW:s.full(f'the {n} updates before were all checked short')
        s.pick(R,T);return s
    def pick(s,R,T):
        names=[n for n,c in T if '/gate/checks/tap.js' not in c];U={n:float(t) for n,t in rows(G+'/times.txt')};sec=lambda n:U.get(n,120)
        alone={r[0] for r in rows(G+'/more.txt') if len(r)>2 and 'alone' in r[2]}
        cost=lambda ns:sum(sec(n)*(1 if n in alone else .5) for n in ns)
        want=set(s.tests)|{x for p in ['always',*s.parts] for x in R['part'][p]}
        inpart=[x for v in R['part'].values() for x in v];hit=lambda n:any(n.startswith(w) for w in want)
        chosen={n for n in names if hit(n) or not any(n.startswith(x) for x in inpart)}
        # a word of the change that only a few tests know: those tests look at it
        src={n:folder(c,True) for n,c in T};s.extra=set()
        for w in s.words:
            k=[n for n in names if re.search(r'(?<![\w-])'+re.escape(w)+(r'\b' if w.startswith('happy') else '-'),src[n])]
            if 0<len(k)<=8:s.extra|=set(k)-chosen
        chosen|=s.extra
        s.names=names;s.cost=cost
        if not s.why and cost(chosen)>.7*cost(names):s.full('it touches most parts of the app')
        s.short=not s.why;s.chosen=[n for n in names if n in chosen] if s.short else names
        k=min(COMPUTERS,max(1,round(cost(s.chosen)/LONG+.49))) if s.chosen else 0
        box=[[0,[]] for _ in range(k)]
        for n in sorted(s.chosen,key=lambda n:-cost([n])):
            b=min(box,key=lambda b:b[0]);b[0]+=cost([n]);b[1].append(n)
        s.box=[b[1] for b in box]
        s.look_at='movement' if not s.short or any(hit(x) for x in('Coming back, iPhone','Menu on a laptop','The Christmas postcard')) else ''
        return s
def GROUPS():return {r[0]:'|'.join(r[1:]) for r in rows(G+'/robot/groups.txt')}
SRC={}
def folder(c,all=False):
    """the text of a test (and the paths it takes tools from)"""
    m=re.search(r'\{X\}/(\S+)',c)
    if not m:return ''
    p=os.path.join(os.path.dirname(G),m[1]);SRC.setdefault(p,rd(p));return SRC[p]
def rx(ns):return '^('+'|'.join(re.sub(r'([][().*+?{}^$|\\])',r'\\\1',n) for n in ns)+')$'
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if x!='--plan'];u=Update(*a[:3]).look()
    say=[]
    if u.short:
        say+=['SHORT CHECK. Touched: '+'; '.join(f'{p} ({", ".join(dict.fromkeys(w))})' for p,w in u.parts.items()) if u.parts else 'SHORT CHECK. Only tests or words changed']
        say+=[f'runs: the base and {len(u.chosen)} of {len(u.names)} checks of single parts: '+'; '.join(u.chosen)]
        if u.extra:say+=['     of these because the change uses their words: '+'; '.join(sorted(u.extra))]
        say+=['left out, nothing of theirs is touched: '+'; '.join([n for n in u.names if n not in u.chosen])]
    else:say+=['FULL CHECK, because: '+'; '.join(dict.fromkeys(u.why))[:600]]
    if '--plan' not in sys.argv:print('\n'.join(say));print('computers for them:',len(u.box),[round(u.cost(b)) for b in u.box]);sys.exit(0)
    print('\n'.join(say),file=sys.stderr)
    gs=[g for g in GROUPS() if g!='movement' and not g.startswith('more')];l={f'more-{i+1}':rx(b) for i,b in enumerate(u.box)}
    print('groups='+json.dumps(gs+list(l),separators=(',',':')));print('looks='+json.dumps([u.look_at] if u.look_at else []));print('lists='+json.dumps(l,ensure_ascii=False,separators=(',',':')));print('kind='+('short' if u.short else 'all'))
