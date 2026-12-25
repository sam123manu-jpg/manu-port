#!/usr/bin/env python3
"""The pages behind shared links, in every language.
   share.py <happy folder> <folder with hi.json, es.json ...> <l> [<l> ...]
   Reads the English pages happy/s/<slug>/ (they stay the master) and writes happy/s/<l>/<slug>/index.html, and a preview picture happy/s/<l>/img/<slug>.jpg where the English picture has words on it.
   Texts: the words of the app itself, and share.txt for the words that only stand on these pages. A missing text is printed as MISSING and the program ends with 1.
   A picture is drawn again only when its words change (share-made.json). Without Chromium the English picture stays in use. Never delete a page: links in old chats must keep working."""
import ast,glob,hashlib,html,json,os,re,shutil,subprocess,sys,tempfile
H=os.path.dirname(os.path.abspath(__file__));W=os.path.abspath(sys.argv[1]);X=sys.argv[2];LS=sys.argv[3:];ALL=['hi','es','pt','br','de','fr','ar'];SITE='https://happember.com/'
LRN=next(p for p in(H+'/../learn/share',H+'/../../learn/share','/mnt/project-files/happy-web/extras/learn/share') if os.path.isdir(p))
TAG={'pt':'pt-PT','br':'pt-BR'};WORDS=re.compile(r'^(quiz|gold|laugh|number|simple|learn)-');VER='1'
norm=lambda t:re.sub(r'\s+',' ',re.sub(r'</?(?:em|i)\b[^>]*>','',html.unescape(t)).replace('*','').replace('’',"'")).strip()
esc=lambda t:html.escape(t,quote=True)
S={}
for line in open(H+'/share.txt',encoding='utf8'):
    if line[0]!='#' and line.strip():p=line.rstrip('\n').split('|');assert len(p)==8,line;S[norm(p[0])]=dict(zip(ALL,p[1:]))
PAT=[(re.compile('^'+re.sub(r'\\\{\d\\\}','(.+?)',re.escape(k))+'$'),k) for k in S if re.search(r'\{\d\}',k)]
KEEP=re.compile(r'^(→|·|happ|ember|Happember|\d[\d,.]*|Photo: .*|[^A-Za-z]*)$')
def number(n,l):
    n=int(n.replace(',',''))
    if l=='hi':
        s=str(n);a,b=s[:-3],s[-3:];return (re.sub(r'(?<=\d)(?=(\d\d)+$)',',',a)+',' if a else '')+b
    return f'{n:,}'.replace(',','\u00a0' if l in('pt','fr') else ',' if l=='ar' else '.')
class T:
    def __init__(s,l):
        s.l=l;s.miss=set();s.d={}
        for k,v in json.load(open(f'{X}/{l}.json',encoding='utf8')).items():
            b=re.match(r'^[A-Za-z0-9]+::',k);k2=norm(k[b.end():] if b else k)
            if not b or k2 not in s.d:s.d[k2]=v
    def raw(s,t):
        """English text -> text with its *stars*, or None"""
        k=norm(t);l=s.l
        if k in S:return S[k][l]
        if k in s.d:return s.d[k]
        m=re.match(r'^Photo: (.*)$',k)
        if m:return s.d['Photo: {1}'].replace('{1}',m[1])
        m=re.match(r'^Made simple · (.*)$',k)
        if m:return S['Made simple'][l]+' · '+s.t(m[1])
        m=re.match(r'^Video · (.*)$',k)
        if m:return S['Video'][l]+' · '+m[1]
        m=re.match(r'^(\d[\d,]{4,}) (.*)$',k)
        if m and m[2] in s.d:return number(m[1],l)+' '+s.d[m[2]]
        m=re.match(r'^[“"](.*)[”"]$',k)
        if m and m[1] in s.d:return {'de':'„%s“','fr':'«\u00a0%s\u00a0»','ar':'«%s»'}.get(l,'“%s”')%s.d[m[1]]
        m=re.match(r'^(.*) · Happember$',k)
        if m:return s.t(m[1])+' · Happember'
        m=re.match(r'^A card with three lines: (.*)$',k)
        if m:
            for a in s.cards:
                if norm(' '.join(a))==m[1]:return S['A card with three lines: {1}'][l].replace('{1}',' '.join(s.t(x) for x in a))
        for r,key in PAT:
            m=r.match(k)
            if m:
                o=S[key][l]
                for i,g in enumerate(m.groups()):o=o.replace('{%d}'%(i+1),s.t(g) if s.has(g) else g)
                return o
        if re.match(r'^\d[\d,]{4,}$',k):return number(k,l)
        return None
    def has(s,t):return norm(t) in s.d or norm(t) in S
    def t(s,t):
        r=s.raw(t)
        if r is None:
            if not KEEP.match(norm(t)):s.miss.add(norm(t))
            return html.unescape(t)
        return re.sub(r'\*','',r)
    def em(s,t):
        r=s.raw(t)
        if r is None:s.t(t);return t
        return re.sub(r'\*(.+?)\*',r'<em>\1</em>',esc(r)) if '<em>' in t else esc(re.sub(r'\*','',r))
def js(s,tr):
    """the few words inside the script of a page. {1} = the name of the sender"""
    J=lambda t:json.dumps(t,ensure_ascii=False).replace('</','<\\/');f=lambda t:J(tr.t(t))
    n=lambda t:'('+J(S[norm(t)][tr.l])+").replace('{1}',n)"
    for a,b in [("'From Saved'",f('From Saved')),("'Back to Saved '",J(tr.t('Back to Saved')+' ')),("n+' sent you this on Happember'",n('{1} sent you this on Happember')),("'Tap to flip back'",f('Tap to flip back')),
        ("w?'From '+n:n+' sent you this'",'w?'+n('From {1}')+':'+n('{1} sent you this')),("'It is free and needs no account. No need to reply, and '+n+' can\\u2019t see if you read it.'",n("It is free and needs no account. No need to reply, and {1} can't see if you read it.")),
        ("'From somebody who thought of you'",f('From somebody who thought of you')),("n||'They'",'n||'+f('They'))]:s=s.replace(a,b)
    m=re.search(r'W=(\[.*?\]),w=',s)
    if m:s=s.replace(m[1],J([tr.t(x) for x in json.loads(m[1])]))
    if tr.l=='de':s=s.replace("'\\u201c'+w+'\\u201d'","'\\u201e'+w+'\\u201c'")
    if tr.l in('fr','ar'):s=s.replace("'\\u201c'+w+'\\u201d'","'\u00ab\u00a0'+w+'\u00a0\u00bb'" if tr.l=='fr' else "'\u00ab'+w+'\u00bb'")
    left=re.findall(r"'[A-Z][a-z]+ [a-z][^']*'",s)
    if left:tr.miss.update('JS '+x for x in left)
    return s
DEVA="@font-face{font-family:'Noto Deva';font-weight:400 900;font-display:swap;src:url(../../../fonts/noto-deva.woff2) format('woff2');unicode-range:U+0900-097F,U+200C-200D,U+20B9,U+25CC,U+A8E0-A8FF}"
ARAB="@font-face{font-family:'Rubik Arab';font-weight:300 900;font-display:swap;src:url(../../../fonts/rubik-arab.woff2) format('woff2');unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}"
BIG='<div class="big" style="font-size:clamp(36px,12.4vw,76px)">'   # a long number stays on its card
def page(s,slug,tr,pic):
    l=tr.l;s0=s
    s=s.replace('<html lang="en">',f'<html lang="{TAG.get(l,l)}"'+(' dir="rtl"' if l=='ar' else '')+'>',1)
    parts=re.split(r'(<style.*?</style>|<script.*?</script>|<svg.*?</svg>)',s,flags=re.S);o=[]
    for p in parts:
        if p.startswith('<script'):p=js(p,tr)
        elif not p.startswith(('<style','<svg')):
            p=re.sub(r'(<b id="who"></b>)([^<]+)',lambda m:m[1]+' '+esc(tr.t(m[2])),p)
            p=re.sub(r'(<meta (?:name="description"|property="og:(?:title|description|image:alt)") content=")([^"]*)(")',lambda m:m[1]+esc(tr.t(m[2]))+m[3],p)
            p=re.sub(r'( (?:aria-label|data-hint|alt)=")([^"]+)(")',lambda m:m[1]+esc(tr.t(m[2]))+m[3],p)
            head,body=(p.split('<body>',1)+[None])[:2] if '<body>' in p else (None,p) if o else (p,None)
            def text(b):
                def f(m):
                    t=m[2]
                    return m[1]+t if not norm(t) or '<b id="who">' in m[0] else m[1]+re.match(r'\s*',t)[0]+tr.em(t.strip())+re.search(r'\s*$',t)[0]
                return re.sub(r'(>)((?:[^<]|</?em>)+)(?=<)',f,b)
            if head is not None:head=re.sub(r'(<title>)(.*?)(</title>)',lambda m:m[1]+esc(tr.t(m[2]))+m[3],head)
            who=re.compile(r'(<b id="who"></b>[^<]*)')
            if body is not None:body=''.join(x if who.fullmatch(x) else text(x) for x in who.split(body))
            p=(head or '')+('<body>' if head is not None and body is not None else '')+(body or '')
        o.append(p)
    s=''.join(o)
    if l=='de':s=re.sub(r'(<span>)“([^<”]*)”(</span>)',r'\1„\2“\3',s)
    if l in('fr','ar'):s=re.sub(r'(<span>)“([^<”]*)”(</span>)','\\1«\u00a0\\2\u00a0»\\3' if l=='fr' else r'\1«\2»\3',s)
    if l=='ar':s=s.replace('→','←')   # forward points to the left
    s=re.sub(r'<div class="big">(?=[^<]{9})',BIG,s)
    s=s.replace(f'{SITE}s/{slug}/',f'{SITE}s/{l}/{slug}/')
    if pic:s=s.replace(f'{SITE}s/img/{slug}.jpg',f'{SITE}s/{l}/img/{slug}.jpg')
    # one folder deeper, and "home" is the page in this language
    s=re.sub(r'(["\'(])\.\./\.\./(img|fonts)/',r'\1../../../\2/',s);s=s.replace('../img/','../../img/').replace('../../../../img/','../../../img/').replace('../../../../../img/','../../../img/') if '"../img/' in s0 else s
    s=re.sub(r'(["\'])\.\./\.\./(?=["\'?#])',rf'\1../../../{l}',s)
    s=s.replace('<meta property="og:type"',f'<meta property="og:locale" content="{dict(hi="hi_IN",es="es_ES",pt="pt_PT",br="pt_BR",de="de_DE",fr="fr_FR",ar="ar_AR")[l]}">\n<meta property="og:type"',1)
    if l=='hi':s=s.replace('<style>','<style>'+DEVA,1).replace("'Schibsted Grotesk',system-ui","'Schibsted Grotesk','Noto Deva',system-ui").replace('letter-spacing:-.05em','letter-spacing:0').replace('letter-spacing:-.03em;font-weight:800','letter-spacing:0;font-weight:800').replace('line-height:.95','line-height:1.15').replace('line-height:1.08','line-height:1.25').replace('text-transform:uppercase','text-transform:none').replace('.big{font-size:clamp(54px,16vw,76px)','.big{font-size:clamp(40px,12.6vw,64px)')
    if l=='ar':s=re.sub(r'letter-spacing:-?[\d.]+em','letter-spacing:0',s).replace('<style>','<style>'+ARAB,1).replace("'Schibsted Grotesk',system-ui","'Schibsted Grotesk','Rubik Arab',system-ui").replace('line-height:.95','line-height:1.2').replace('line-height:1.08','line-height:1.25').replace('line-height:1.15','line-height:1.3').replace('</style>','@media(min-width:760px){.pic{transform:scaleX(-1)}}</style>',1)
    return s
# ---------- pictures ----------
FONTS=lambda:f"@font-face{{font-family:SG;font-weight:400 900;src:url(file://{W}/fonts/sg-latin.woff2);unicode-range:U+0-24F,U+2000-206F,U+20AC}}@font-face{{font-family:ND;font-weight:400 900;src:url(file://{W}/fonts/noto-deva.woff2)}}"
RA=lambda:f"@font-face{{font-family:ND;font-weight:300 900;src:url(file://{W}/fonts/rubik-arab.woff2);unicode-range:U+600-6FF,U+FB50-FDFF,U+FE70-FEFF}}"   # Arabic letters stand in for ND
FIT="<script>document.fonts.ready.then(()=>{%s;document.title='ok'})</script>"
def word_card(s,tr,slug):
    g=lambda r:(re.search(r,s,re.S) or [None,None])[1]
    big=g(r'<div class="big"[^>]*>([^<]*)');q=g(r'<span class="q">(.*?)</span>') or g(r'<h1[^>]*>(.*?)</h1>');lab=None if big else re.split(' · ',html.unescape(g(r'class="lab"[^>]*>([^<]*)')))[0]
    bg=g(r'style="--c:(#[0-9A-Fa-f]{6})');bg='#9FF3FF' if slug.startswith('simple') else bg;h=tr.l=='hi'
    return f'''<!DOCTYPE html><meta charset="utf-8"><style>{FONTS().replace('ND;','NX;')+RA() if tr.l=='ar' else FONTS()}*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;background:{bg};color:#18181B;font-family:SG,ND;text-align:center;{'direction:rtl;' if tr.l=='ar' else ''}position:relative;overflow:hidden}}
#a{{position:absolute;left:100px;right:100px;top:60px;height:440px;display:flex;flex-direction:column;align-items:center;justify-content:center}}small{{font-size:{30 if h else 26}px;font-weight:700;{'' if h else 'text-transform:uppercase;'}margin-bottom:26px;opacity:.8}}
i{{font-style:normal;font-size:150px;font-weight:850;line-height:1.05;letter-spacing:-.01em;margin-bottom:14px}}b{{display:block;max-width:960px;font-size:{44 if big else 80}px;line-height:{1.3 if h or tr.l=='ar' else 1.12};font-weight:{700 if big else 800};text-wrap:balance;overflow-wrap:break-word}}
u{{position:absolute;left:50%;bottom:34px;transform:translateX(-50%);height:73px;padding:0 28px;border-radius:40px;background:#FFFCF6;box-shadow:0 7px 20px rgba(0,0,0,.27);text-decoration:none;font:800 43px/73px SG;display:flex;gap:13px}}s{{width:33px;height:16px;margin-top:30px;border-radius:33px 33px 0 0;background:linear-gradient(#ffd27a,#ff8a3d);position:relative}}s::after{{content:"";position:absolute;left:-5px;right:-5px;bottom:-5px;height:2px;background:#18181B}}</style>
<div id="a">{f'<i>{big}</i>' if big else f'<small>{esc(lab)}</small>'}<b id="b">{re.sub('</?em>','',q)}</b></div><u><s></s><span>happ<q style="quotes:none;color:#C2470F">ember</q></span></u>'''+FIT%"let b=document.getElementById('b'),z=parseInt(getComputedStyle(b).fontSize);while(z>34&&(b.offsetHeight>330||b.scrollWidth>b.offsetWidth))b.style.fontSize=(z-=2)+'px'"
def lesson_card(s,en,tr,slug,L):
    k=slug[6:];g=lambda r,x=s:re.search(r,x,re.S)[1];sh,y,z,w=L.get(k,(60,-60,1200,690));o=open(LRN+'/og.html',encoding='utf8').read()
    for a,b in {'%FONT%':f'file://{W}/fonts/sg-latin.woff2','%PIC%':f"file://{W}/img/learn/{g(r'img/learn/([a-z0-9-]+)[.]webp',en)}-f.webp",'%SH%':str(sh),'%OY%':str(y),'%OZ%':str(z),'%INK%':g(r'--lni:([^;}]+)'),'%T%':g(r'<h1 id="say">(.*?)</h1>'),'%W%':str(w),'%L%':''.join(f'<b>{x}</b>' for x in re.findall(r'<li><b>(.*?)</b>',s))}.items():o=o.replace(a,b)
    x={'hi':1,'ar':2}.get(tr.l,0);hi='b{letter-spacing:0;line-height:1.3;padding:8px 0}small{letter-spacing:0}' if x else ''
    if x==2:hi+='div{direction:rtl}'
    return o.replace('<style>','<style>'+('@'+FONTS().split('}@')[1] if x==1 else RA() if x else ''),1).replace('font-family:SG;-webkit','font-family:SG,ND;-webkit').replace('</style>',hi+'</style>',1)+FIT%"let d=document.querySelector('div'),B=[...d.querySelectorAll('b')],z=57,m=()=>B.some(b=>b.scrollWidth>b.clientWidth);while(z>38&&m())B.forEach(b=>b.style.fontSize=z+'px',z-=1);if(m())B.forEach(b=>{b.style.cssText+=';white-space:normal;text-wrap:balance'})"
def draw(jobs):
    """jobs: [(html, picture path)]"""
    with tempfile.TemporaryDirectory() as D:
        for i,(h,_) in enumerate(jobs):open(f'{D}/{i}.html','w',encoding='utf8').write(h)
        open(D+'/r.js','w').write("const {chromium}=require('playwright');(async()=>{const J=%s;const b=await chromium.launch({args:['--mute-audio','--allow-file-access-from-files']});await Promise.all([0,1,2].map(async k=>{const p=await b.newPage({viewport:{width:1200,height:630}});for(let i=k;i<J.length;i+=3){await p.goto('file://%s/'+i+'.html');await p.waitForFunction(()=>document.title==='ok');await p.screenshot({path:J[i],type:'jpeg',quality:80})}}));await b.close()})().catch(e=>{console.error(e);process.exit(1)})"%(json.dumps([p for _,p in jobs]),D))
        r=subprocess.run(['node',D+'/r.js'],capture_output=True,text=True);return r.returncode==0 or print('pictures not drawn: '+r.stderr[-400:])
def main():
    b=open(LRN+'/build.py').read();L=ast.literal_eval(re.search(r'^OG = (\{.*?\})$',b,re.M)[1])
    MF=H+'/share-made.json';made=json.load(open(MF)) if os.path.exists(MF) else {};slugs=sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(W+'/s/*/index.html'));bad=0
    for l in LS:
        tr=T(l);tr.cards=[[html.unescape(x) for x in re.findall(r'<li><b>(.*?)</b>',open(f'{W}/s/{k}/index.html',encoding='utf8').read())] for k in slugs if k.startswith('learn-')];os.makedirs(f'{W}/s/{l}/img',exist_ok=True);jobs=[];mk=made.setdefault(l,{});P={}
        for k in slugs:
            en=open(f'{W}/s/{k}/index.html',encoding='utf8').read();P[k]=[en,None]
            if WORDS.match(k):
                s=page(en,k,tr,1);h=lesson_card(s,en,tr,k,L) if k.startswith('learn-') else word_card(s,tr,k);f=f'{W}/s/{l}/img/{k}.jpg';v=hashlib.md5(h.replace(W,'').encode()).hexdigest()[:10];P[k][1]=f
                if mk.get(k)!=v or not os.path.exists(f):jobs.append((h,f));mk[k]=v
        if jobs and not draw(jobs):
            for _,f in jobs:mk.pop(os.path.basename(f)[:-4],None)
        for k,(en,f) in P.items():
            os.makedirs(f'{W}/s/{l}/{k}',exist_ok=True);open(f'{W}/s/{l}/{k}/index.html','w',encoding='utf8').write(page(en,k,tr,bool(f and os.path.exists(f))))
        if l=='ar':subprocess.run(['node',H+'/rtl.js']+[f'{W}/s/{l}/{k}/index.html' for k in P],check=True)
        print(l,len(slugs),'shared pages,',len(jobs),'pictures drawn')
        for m in sorted(tr.miss):print(f'MISSING {l} share::{m}');bad=1
    json.dump(made,open(MF,'w'),indent=0,sort_keys=True);sys.exit(bad)
if __name__=='__main__':main()
