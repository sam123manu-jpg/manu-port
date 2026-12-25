#!/usr/bin/env python3
"""Runs all checks, several at a time, and says PASS or FAIL. Started by gate.sh. The list of checks is CHECKS below: to add one, add a line. A check is any command that ends with exit code 0 when all is well."""
import hashlib,os,re,subprocess,sys,threading,time,datetime
G=os.path.dirname(os.path.abspath(__file__));X=os.path.dirname(G) if os.path.isdir(os.path.dirname(G)+'/steady') else '/mnt/project-files/happy-web/extras';T=os.environ.get('GATE_T','/tmp/gate');os.makedirs(T+'/log',exist_ok=True)
a=sys.argv[1:]
def opt(n,d=''):
    if n in a:
        i=a.index(n);v=a[i+1];del a[i:i+2];return v
    return d
mine,less,hosts,clone,only,live=opt('--mine'),opt('--less'),opt('--hosts'),opt('--clone','/home/user/sam123manu-jpg/manu-port'),opt('--only'),opt('--live')
slip='--slip' in a
if slip:a.remove('--slip')
if len(a)!=1 or not os.path.exists(a[0]+'/index.html'):sys.exit('gate.sh <new happy folder> --mine "BLOCKS"')
N=os.path.realpath(a[0]);sh=lambda *c,**k:subprocess.run(c,capture_output=True,text=True,**k)
def print_of(r):
    h=hashlib.sha256()
    for d,ds,fs in sorted(os.walk(r)):
        ds.sort()
        for f in sorted(fs):
            if f!='.DS_Store':p=os.path.join(d,f);h.update(os.path.relpath(p,r).encode()+b'\0'+hashlib.sha256(open(p,'rb').read()).digest())
    return h.hexdigest()[:16]
# what is live right now
if not os.path.isdir(clone+'/.git'):sys.exit(f'no clone of manu-port in {clone}: clone it, or say --clone <folder>')
if not os.environ.get('GATE_OFFLINE') and sh('git','-C',clone,'fetch','-q','origin','main').returncode:sys.exit('BAD  could not ask GitHub what is live now')
C=sh('git','-C',clone,'rev-parse','--short=8','origin/main').stdout.strip();ID=print_of(N);SL=f'{G}/passes/{ID}.txt'
if slip:
    if not os.path.exists(SL):sys.exit('FAIL  this version has no pass: files were changed after the gate, or the gate never ran on it')
    if f'live {C}' not in open(SL).read():sys.exit(f'FAIL  somebody pushed in the meantime (live is {C} now). Take fresh live, put your work in again, run the gate again')
    print(f'PASS  tested on top of {C}, and nothing has changed since. Push now');sys.exit(0)
L=os.path.realpath(live) if live else f'{T}/livecopy/happy'
if not live:subprocess.run(f'rm -rf {T}/livecopy && mkdir -p {T}/livecopy && git -C "{clone}" archive origin/main happy | tar -x -C {T}/livecopy',shell=True,check=True)
print(f'     new version {ID}, compared with live {C}',flush=True)
kit=f'[ -x /home/user/qa/up.sh ] && [ -f /tmp/hpg/d/postmaster.pid ] || bash {X}/launch-qa/testkit/setup.sh {clone} >{T}/log/kit.log 2>&1; bash {G}/kitfix.sh >>{T}/log/kit.log 2>&1 || exit 1; mkdir -p {T}/site; ln -sfn {N} {T}/site/happy; echo {L} >{T}/live; echo {N} >{T}/new; SITE={T}/site bash /home/user/qa/up.sh gate 9 >>{T}/log/kit.log 2>&1; '
OLD='4cfdbe8012b8d9f9449429d71c366de2709da786'  # live on 23 December 22:20, the first version in seven languages
ppl=lambda f:f'r=$(qa gate < {G}/checks/people/{f}.js); echo "$r"; echo "$r" | grep -q "^ok" && ! echo "$r" | grep -qE "^(BAD|STOPPED)"'
saf=lambda d,l:f"timeout 260 xvfb-run -n {dict(en=91,pt=92).get(l[:2],93) if d=='phone' else 94} -s '-screen 0 1400x900x24' /usr/bin/python3.12 -I {G}/checks/safari.py {N} {d} {l} 2>/dev/null"
nd=lambda f,*w:' '.join(['timeout 280 node',f'{X}/{f}',N,*w])
xmas=datetime.date.today()<datetime.date(2027,1,2)
os.makedirs(T+'/n',exist_ok=True);subprocess.run(['ln','-sfn',N,T+'/n/happy'])
# faults that the live version has itself and that wait for their repair: known.txt, one line each. They are shown, but they do not stop your update
KNOWN=[l.split('|')[0].strip() for l in open(G+'/known.txt',encoding='utf8') if l.strip() and l[0]!='#'] if os.path.exists(G+'/known.txt') else []
# (what it protects, command, how heavy it is; 4 fit side by side)
FIRST=[('Built on the newest live version',f"python3 -I {G}/checks/fresh.py {N} {L} {clone} --less '{less}'",1),
 ('Nothing live is lost',f"python3 -I {G}/checks/lost.py {N} {L} --mine '{mine}' --less '{less}'",1),
 ('Files are whole, no secrets',f"node {G}/checks/files.js {N} {L} --hosts '{hosts}'",1),
 ('All languages made from this page',f'bash {G}/checks/langs.sh {N}',1),
 ('Words of danger bring help',f'node {X}/safe-words/tests/words.js {N}/index.html',1)]
MAIN=[('Every page opens: phones, English to Portuguese',f'node {G}/checks/open.js {N} "" en,hi,es,pt',2),
 ('Every page opens: phones, Brazil to Arabic',f'node {G}/checks/open.js {N} "" br,de,fr,ar',2),
 ("Safari's engine, phone",saf('phone','en,ar,hi,es'),1),("Safari's engine, phone, other languages",saf('phone','pt,br,de,fr'),1),("Safari's engine, laptop",saf('laptop','en,ar'),1),
 ('Saved things live through the update, and back',f'({kit}); '+ppl('1-update')+' && '+ppl('2-account')+' && '+ppl('3-friends')+f' && mkdir -p {T}/old && {{ [ -d {T}/old/happy ] || git -C "{clone}" archive {OLD} happy | tar -x -C {T}/old; }} && echo {T}/old/happy >{T}/live && echo "from 23 December:" && '+ppl('1-update')+f'; r=$?; echo {L} >{T}/live; exit $r',1),
 # somebody who last opened the app on 23 December, with things saved by that version (Gemini's point, 25 Dec). It uses the same test person as the check above, so both stand in one line there and one after the other in time
 ('Calm at rest, phone',nd('steady/tests/steady.js','phone'),1),('Calm at rest, laptop',nd('steady/tests/steady.js','lap'),1),
 ('First opening and links',nd('opening/tests/opening.js'),1),('Find, eight languages',nd('find/tests/search.js'),1),

 ('Doors to the privacy page',nd('launch-day/tests/doors.js'),1),('The Back button',nd('about-back/tests/back-fast.js'),1),
 ('Films in every language',nd('last-hunt/run2/w.js'),1),
 ('Letters to Manu',f'mkdir -p {T}/tm; ln -sfn {N} {T}/tm/happy; SITE={T}/tm timeout 280 node {X}/to-manu/tests/look.js {T}/tm-out',1)]
# these look at single moments of a movement: they run last, two at a time
QUIET=[('Inviting a friend',nd('human-words/friends/test.js'),1),
 ('Coming back, iPhone',nd('feed-back/tests/comeback.js','iphone'),1),
 ('Coming back, Android',nd('feed-back/tests/comeback.js','android'),1),
 ('Menu on a laptop',nd('home-hover/tests/hover.js'),1),
 # three browsers at a time by itself, so it gets the computer alone; about 4 minutes
 ('Sign-in and notices over days',f'bash {G}/checks/over.sh {T}/n/happy',2,250)]
if xmas:MAIN.append(('The Christmas postcard',nd('xmas-card/tests/look.js'),1))
# checks that other threads bring: one line each in more.txt:  name | command with {N} for the new folder and {X} for extras
if os.path.exists(G+'/more.txt'):
    for l in open(G+'/more.txt',encoding='utf8'):
        if '|' in l and l[0]!='#':n,c=l.split('|',1);MAIN.append((n.strip(),c.strip().replace('{N}',T+'/n/happy').replace('{X}',X),1))
# these only warn: they look at single moments of a movement and fail by chance on a slow computer (GitHub, 25 Dec: a good version failed twice), or they end on a date. Read the line, look at the page, then decide
WARN=[l.strip() for l in open(G+'/warn.txt',encoding='utf8') if l.strip() and l[0]!='#']
soft=lambda n:any(n.startswith(w) for w in WARN)
if only:FIRST=[c for c in FIRST if re.search(only,c[0],re.I)];MAIN=[c for c in MAIN if re.search(only,c[0],re.I)];QUIET=[c for c in QUIET if re.search(only,c[0],re.I)]
res={};lock=threading.Lock();t0=time.time()
DONE=f'{T}/done/{ID}-{C}';os.makedirs(DONE,exist_ok=True);END=float(os.environ.get('GATE_MINUTES','9'))*60
key=lambda c:DONE+'/'+hashlib.md5((c[0]+c[1]).encode()).hexdigest()[:12]
def one(c,again=False):
    s=time.time();r=subprocess.run(['bash','-c',c[1]],capture_output=True,text=True,stdin=subprocess.DEVNULL,cwd=T);o=r.stdout+(r.stderr if r.returncode else '');open(f"{T}/log/{re.sub('[^a-z]+','-',c[0].lower())}{'-2' if again else ''}.txt",'w').write(o)
    b=[x.strip() for x in o.splitlines() if x.strip().startswith('BAD')];k=[x for x in b if any(w in x for w in KNOWN)]
    if r.returncode and b and len(k)==len(b):print('     known, waits for its repair: '+'; '.join(k)[:300],flush=True);return True,o,time.time()-s
    return r.returncode==0,o,time.time()-s
def tell(c,ok,o,s,note=''):
    print(('PASS ' if ok else 'LOOK ' if soft(c[0]) else 'FAIL ')+f'{c[0]}  ({s:.0f} s){note}',flush=True)
    if not ok:
        b=[x for x in o.splitlines() if re.match(r'\s*(BAD|STOP|Error)',x) or 'BAD' in x] or o.splitlines()[-6:]
        for x in b[:14]:print('        '+x.strip()[:260],flush=True)
late=[]
def run(cs,room=4):
    q=[]
    for c in cs:
        if os.path.exists(key(c)):res[c[0]]=1;print(f'PASS {c[0]}  (already, same files)',flush=True)
        else:q.append(c)
    free=[room];cv=threading.Condition();second=[]
    def go(c):
        ok,o,s=one(c)
        if ok:
            with lock:res[c[0]]=1;open(key(c),'w').close();tell(c,ok,o,s)
        else:second.append((c,o,s))
        with cv:free[0]+=c[2];cv.notify_all()
    th=[]
    for c in sorted(q,key=lambda c:-c[2]):
        with cv:
            while free[0]<c[2]:cv.wait()
            if time.time()-t0>END-max(150,sum(c[3:])):late.append(c);continue
            free[0]-=c[2]
        t=threading.Thread(target=go,args=(c,));t.start();th.append(t)
    for t in th:t.join()
    # a fault counts only when it is there again with the computer to itself. A second try that passes is said aloud, not hidden
    for c,o,s in second:
        if c in FIRST:res[c[0]]=0;tell(c,False,o,s);continue
        if time.time()-t0>END-max(110,sum(c[3:])):late.append(c);continue
        ok,o2,s2=one(c,True);res[c[0]]=ok;ok and open(key(c),'w').close();tell(c,ok,o2,s2,'  second try, alone; first try: '+(next((x.strip() for x in o.splitlines() if 'BAD' in x),'stopped'))[:150] if ok else '  twice')
run(FIRST)
if all(res.values()):run(MAIN);run(QUIET,2)
else:print('     the long checks wait until these are right')
bad=[k for k,v in res.items() if not v and not soft(k)];look=[k for k,v in res.items() if not v and soft(k)];m=(time.time()-t0)/60
if look:print('\nLOOK  '+'; '.join(look)+': this does not stop the update. Open the page and see if it is real, and say it in your report')
if bad:print(f'\nFAIL  {len(bad)} of {len(res)} checks: '+'; '.join(bad)+f'. Do not push. ({m:.1f} min, details in {T}/log/)');sys.exit(1)
if late:print(f'\nNOT FINISHED  {len(late)} checks are left ({m:.1f} min). Start the same command again: it goes on where it stopped');sys.exit(3)
if print_of(N)!=ID:sys.exit('\nFAIL  the files changed while the checks ran. Run it again')
if only:print(f'\n{len(res)} chosen checks pass ({m:.1f} min). This is not a pass for a push');sys.exit(0)
os.makedirs(G+'/passes',exist_ok=True);open(SL,'w').write(f'{datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d %H:%M} UTC, live {C}, version {ID}, blocks: {mine}\n'+(f'on purpose: {less}\n' if less else '')+''.join(f'{"pass" if v else "look"} {k}\n' for k,v in res.items()))
print(f'\nPASS  all {len(res)} checks ({m:.1f} min). Right before the push: bash gate.sh <happy folder> --slip . After it: bash after.sh')
