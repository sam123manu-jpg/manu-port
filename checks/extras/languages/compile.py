#!/usr/bin/env python3
"""tr/*.txt (i|hindi|spanish) + units-v1.json -> hi.json, es.json for lang.js. Says what is missing or does not fit.
   i|=            keep the English in both        i|hi|=  keep it in Spanish      a-b|=  a whole range
   i@|hi|es       only in the block of that text  +|English|hi|es  one more text  +|BLOCK::English|hi|es
   >|BLOCK::first words|hi|es   search words: the English words stay, these are added behind them
   A line break inside a bubble is written as ¦ (the page uses | there).
   Portuguese (pt = Portugal, br = Brazil) and German (de) stand in tr3/ : number|pt|br|de, the numbers are those of tr3/units-v2.json. Same signs: = and +| and >|
   tr/units-now.json = "node lang.js list" of the newest live page: every text there without a translation is "missing".
   French (fr) and Arabic (ar) stand in tr4/ : number|fr|ar, the numbers are those of tr4/units-v4.json.
   compile.py <out dir> [hi es ...]   says what is missing in these languages only"""
import json,re,sys,glob,os
H=os.path.dirname(os.path.abspath(__file__));T=os.path.join(H,'tr');out=sys.argv[1] if len(sys.argv)>1 else H;ASK=sys.argv[2:]
N=json.load(open(T+'/units-now.json',encoding='utf8'))
U={u['i']:u for u in json.load(open(T+'/units-v1.json',encoding='utf8'))}
D={'hi':{},'es':{}};seen=set();bad=[]
def q(s):
    s=s.replace('¦','|');n=[0]
    def f(m):n[0]+=1;return '“' if n[0]%2 else '”'
    return re.sub(r'(?<!=)"',f,s) if '="' not in s else s
def check(w,en,t,l):
    a=sorted(set(re.findall(r'\{(\d+)\}',en)));b=sorted(set(re.findall(r'\{-?(\d+)\}',t)))
    if a!=b:bad.append((w,l,'code pieces',en,t))
    g=lambda s:sorted(re.findall(r'</?\w+(?:#\d+)?>',s))
    if g(en)!=g(t):bad.append((w,l,'tags',en,t))
    if en.count('*')%2==0 and en.count('*')!=t.count('*'):bad.append((w,l,'stars',en,t))
    if en.count('|')!=t.count('|'):bad.append((w,l,'bubbles',en,t))
    if l=='hi' and not re.search('[\u0900-\u097f]',t) and re.search('[a-z]{3}',t):bad.append((w,l,'no Hindi letters',en,t))
def put(w,en,k,vals):
    for l,v in zip(('hi','es'),vals):
        v=v.strip() if not en.startswith(' ') else v
        if v=='=':D[l][k]=en;continue
        v=q(v);check(w,en,v,l);D[l][k]=v
for f in sorted(glob.glob(T+'/[0-9]*.txt')):
    for n,line in enumerate(open(f,encoding='utf8'),1):
        line=line.rstrip('\n')
        if not line.strip() or line.startswith('#'):continue
        p=line.split('|');w=os.path.basename(f)+':'+str(n)
        if p[0]=='>':
            b,_,a=p[1].partition('::');m={u['k'] for u in N if u['b']==b and u['k'].startswith(a)}
            if len(m)!=1 or len(p)!=4:bad.append((w,'','search words: '+str(len(m))+' texts fit',line,''));continue
            en=m.pop();D['hi'][b+'::'+en]=en+' '+p[2].strip();D['es'][b+'::'+en]=en+' '+p[3].strip();continue
        if p[0]=='+':
            if len(p)!=4:bad.append((w,'','parts',line,''));continue
            p[1]=p[1].replace('¦','|');put(w,p[1].split('::')[-1],p[1],p[2:]);continue
        if p[1:]==['='] or p[1:]==['=','=']:
            a,_,b=p[0].partition('-')
            for i in range(int(a),int(b or a)+1):
                seen.add(i);D['hi'][U[i]['k']]=U[i]['k'];D['es'][U[i]['k']]=U[i]['k']
            continue
        if len(p)!=3:bad.append((w,'','parts',line,''));continue
        only=p[0].endswith('@');i=int(p[0].rstrip('@'));u=U[i];seen.add(i)
        put(w,u['k'],(u['b']+'::' if only else '')+u['k'],p[1:])
# ---------- three more languages, tr3/ ----------
T3=os.path.join(H,'tr3');L3=('pt','br','de');U2=json.load(open(T3+'/units-v2.json',encoding='utf8'));V={u['i']:u['k'] for u in U2['texts']}
for l in L3:D[l]={k:k.split('::',1)[-1] if re.match(r'\w+::',k) else k for k in U2['keep']}
def q3(s,l):
    s=s.replace('¦','|');n=[0];a,b=('„','“') if l=='de' else ('“','”')
    def f(m):n[0]+=1;return a if n[0]%2 else b
    if '="' not in s:s=re.sub('"',f,s)
    if l=='pt':s=re.sub(r'(?<=\d) (?=\d{3}(?!\d))','\u00a0',s)
    return re.sub(r'(?<=[\d}]) (?=[%$](?!\w))','\u00a0',s)
def put3(w,k,vals):
    en=k.split('::')[-1]
    for l,v in zip(L3,vals):
        v=v.strip() if not en.startswith(' ') else v
        if v=='=':D[l][k]=en;continue
        if not v.strip():bad.append((w,l,'empty',en,v));continue
        v=q3(v,l);check(w,en,v,l);D[l][k]=v
got=set()
for f in sorted(glob.glob(T3+'/[0-9]*.txt'))+sorted(glob.glob(T3+'/extra*.txt'))+[T3+'/search.txt']:
    if not os.path.exists(f):continue
    for n,line in enumerate(open(f,encoding='utf8'),1):
        line=line.rstrip('\n')
        if not line.strip() or line[0]=='#':continue
        p=line.split('|');w='tr3/'+os.path.basename(f)+':'+str(n)
        if p[0]=='>':
            b,_,a=p[1].partition('::');m={u['k'] for u in N if u['b']==b and u['k'].startswith(a)}
            if len(m)!=1 or len(p)!=5:bad.append((w,'','search words: '+str(len(m))+' texts fit',line,''));continue
            en=m.pop()
            for l,v in zip(L3,p[2:]):D[l][b+'::'+en]=en+' '+v.strip()
            continue
        if p[0]=='+':
            if len(p)!=5:bad.append((w,'','parts',line,''));continue
            put3(w,p[1].replace('¦','|'),p[2:]);continue
        if len(p)!=4 or not p[0].isdigit():bad.append((w,'','parts',line,''));continue
        i=int(p[0]);got.add(i);put3(w,V[i],p[1:])
for i in sorted(set(V)-got):bad.append(('tr3','','no line for number '+str(i),V[i],''))
# ---------- French (fr) and Arabic (ar), tr4/ : number|fr|ar, same signs. Only read when one of them is asked for ----------
T4=os.path.join(H,'tr4');L4=('fr','ar')
def q4(s,l):
    s=s.replace('¦','|');n=[0]
    if '="' not in s:
        def f(m):n[0]+=1;return '« ' if n[0]%2 and l=='fr' else '«' if n[0]%2 else ' »' if l=='fr' else '»'
        s=re.sub('"',f,s)
    if l=='fr':   # the spaces that may not break
        s=re.sub(r' (?=[?!;:»](?!\w))','\u00a0',s);s=re.sub(r'« ?','«\u00a0',s);s=re.sub(r'(?<=\d) (?=\d{3}(?!\d))','\u00a0',s)
        s=re.sub(r'(?<=\w)-(?=(?:t-)?(?:ils?|elles?|on|je|tu|vous|nous|moi|toi|lui|leur|les?|la|ce|ci|là|y|en)(?!\w))','-\u2060',s)   # "as-tu" stays on one line
        return re.sub(r'(?<=[\d}]) (?=(?:%|\$|€|M|Md)(?!\w))','\u00a0',s)
    s=s.translate(str.maketrans('→←','←→'));return s.replace('&rarr;','&R;').replace('&larr;','&rarr;').replace('&R;','&larr;')   # forward points to the left
if set(ASK)&set(L4):
    U4=json.load(open(T4+'/units-v4.json',encoding='utf8'));V4={u['i']:u['k'] for u in U4['texts']};got=set()
    for l in L4:D[l]={k:k.split('::',1)[-1] if re.match(r'\w+::',k) else k for k in U4['keep']}
    def put4(w,k,vals):
        en=k.split('::')[-1]
        for l,v in zip(L4,vals):
            v=v.strip() if not en.startswith(' ') else v
            if v=='=':D[l][k]=en;continue
            if not v.strip():bad.append((w,l,'empty',en,v));continue
            v=q4(v,l);check(w,en,v,l)
            if l=='ar' and re.search('[a-z]{3}',re.sub(r'<[^>]*>|&\w+;|\b(Happember|happ|ember|Ember|Manu|Instagram|TikTok|YouTube|Google|Spotify|Safari|Chrome|Netflix)\b','',v)) and not re.search('[\u0600-\u06ff]',v):bad.append((w,l,'no Arabic letters',en,v))
            D[l][k]=v
    for f in sorted(glob.glob(T4+'/[0-9]*.txt'))+[T4+'/keep.txt']+sorted(glob.glob(T4+'/extra*.txt'))+[T4+'/search.txt']:
        for n,line in enumerate(open(f,encoding='utf8'),1):
            line=line.rstrip('\n')
            if not line.strip() or line[0]=='#':continue
            p=line.split('|');w='tr4/'+os.path.basename(f)+':'+str(n)
            if len(p)!=(4 if p[0] in('>','+') else 3):bad.append((w,'','parts',line,''));continue
            if p[0]=='>':
                b,_,a=p[1].partition('::');m={u['k'] for u in N if u['b']==b and u['k'].startswith(a)}
                if len(m)!=1:bad.append((w,'','search words: '+str(len(m))+' texts fit',line,''));continue
                en=m.pop()
                for l,v in zip(L4,p[2:]):D[l][b+'::'+en]=en+' '+v.strip()
            elif p[0]=='+':put4(w,p[1].replace('¦','|'),p[2:])
            else:i=int(p[0]);got.add(i);put4(w,V4[i],p[1:])
    for i in sorted(set(V4)-got):bad.append(('tr4','','no line for number '+str(i),V4[i],''))
# ---------- all/*.txt : new texts with all seven languages in one line: +|English|hi|es|pt|br|de|fr|ar , >|BLOCK::first words|... for search words ----------
for f in sorted(glob.glob(H+'/all/*.txt')):
    for n,line in enumerate(open(f,encoding='utf8'),1):
        line=line.rstrip('\n')
        if not line.strip() or line[0]=='#':continue
        p=line.split('|');w='all/'+os.path.basename(f)+':'+str(n)
        if len(p)!=9 or p[0] not in('+','>'):bad.append((w,'','parts',line,''));continue
        if p[0]=='>':
            b,_,a=p[1].partition('::');m={u['k'] for u in N if u['b']==b and u['k'].startswith(a)}
            if len(m)!=1:bad.append((w,'','search words: '+str(len(m))+' texts fit',line,''));continue
            en=m.pop()
            for l,v in zip(('hi','es','pt','br','de','fr','ar'),p[2:]):
                if l in D:D[l][b+'::'+en]=en+' '+v.strip()
            continue
        k=p[1].replace('¦','|');put(w,k.split('::')[-1],k,p[2:4]);put3(w,k,p[4:7])
        if set(ASK)&set(L4):put4(w,k,p[7:9])
miss=sorted({l+' '+u['b']+'::'+u['k'] for u in N if u['q']==2 for l in (ASK or D) if u['k'] not in D[l] and u['b']+'::'+u['k'] not in D[l]})
for b in bad:print(*b,sep=' | ')
for m in miss:print('MISSING',m)
print(', '.join(l+' '+str(len(D[l])) for l in D),'texts,',len(miss),'missing,',len(bad),'do not fit')
for l in D:json.dump(D[l],open(f'{out}/{l}.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
