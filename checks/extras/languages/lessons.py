#!/usr/bin/env python3
"""The six short lessons in other languages. English master: <happy>/books/<k>.json. Texts: tr/les-<k>.txt, one line each: number|hindi|spanish, and tr3/les-<k>.txt: number|portugal|brazil|german, and tr4/les-<k>.txt: number|french|arabic
   lessons.py list <happy>            shows the numbered English texts of every lesson
   lessons.py build <happy> <lang> <dir of hi.json, es.json>   writes <happy>/books/<lang>/<k>.json ; stops when a text is missing or the English has changed (tr/les-en.json)"""
import json,re,sys,os
H=os.path.dirname(os.path.abspath(__file__));L=['hard-talk','small-habit','money','speak','start','switch-off'];COL={'hi':('tr',1,3),'es':('tr',2,3),'pt':('tr3',1,4),'br':('tr3',2,4),'de':('tr3',3,4),'fr':('tr4',1,3),'ar':('tr4',2,3)}
KEEP={'by'}
def walk(d,f):
    """f(text) -> text, for every text a person reads, always in the same order"""
    o=dict(d)
    for k in('title','author','src'):o[k]=f(d[k])
    o['card']=[[f(x) for x in c] for c in d['card']];o['try_']=f(d['try_']);ch=[]
    for c in d['ch']:
        n=dict(c)
        for k in('t','lb'):
            if c[k]:n[k]=f(c[k])
        n['h']=re.sub(r'(>\s*)([^<>]*[A-Za-z][^<>]*?)(\s*<)',lambda m:m[1]+f(m[2])+m[3],c['h']);ch.append(n)
    o['ch']=ch;return o
def texts(d):
    l=[]
    def f(t):
        if t not in l:l.append(t)
        return t
    walk(d,f);return l
def q(s,l):
    n=[0];a,b=('„','“') if l=='de' else ('“','”')
    def f(m):n[0]+=1;return a if n[0]%2 else b
    s=re.sub('"',f,s).replace("'",'’')
    if l=='fr':s=re.sub(r'« ?','«\u00a0',re.sub(r' (?=[?!;:»](?!\w))','\u00a0',s));s=re.sub(r'(?<=\d) (?=\d{3}(?!\d))','\u00a0',s)
    if l=='pt':s=re.sub(r'(?<=\d) (?=\d{3}(?!\d))','\u00a0',s)
    return re.sub(r'(?<=\d) (?=[%$](?!\w))','\u00a0',s) if l in('pt','br','de') else s
if __name__=='__main__':
    M,W=sys.argv[1:3];E=json.load(open(H+'/tr/les-en.json')) if os.path.exists(H+'/tr/les-en.json') else {}
    for k in L:
        d=json.load(open(f'{W}/books/{k}.json',encoding='utf8'));T=texts(d)
        if M=='list':
            print('=====',k);[print(i,t,sep='|') for i,t in enumerate(T)];E[k]=T;continue
        if E.get(k)!=T:sys.exit(f'{k}: the English has changed, run list and look at tr/les-{k}.txt')
        lang=sys.argv[3];DIR,C,NP=COL[lang];B=json.load(open(f'{sys.argv[4]}/{lang}.json',encoding='utf8'));D={}
        for line in open(f'{H}/{DIR}/les-{k}.txt',encoding='utf8'):
            p=line.rstrip('\n').split('|')
            if not p[0].isdigit():continue
            if len(p)!=NP:sys.exit(f'{k} {p[0]}: parts')
            v=p[C].strip();v=' '+v[1:] if v[:1]=='_' else v;D[T[int(p[0])]]=T[int(p[0])] if v=='=' else q(v,lang)
        for t in T:
            b=B.get(t,B.get(t.replace('’',"'")))   # a text that also stands in the main page is the same in both
            if b:D[t]=b
        miss=[i for i,t in enumerate(T) if t not in D]
        if miss:sys.exit(f'{k}: missing {miss}')
        o=walk(d,lambda t:D[t]);o['words']=d['words'];o['v']=d['v'];os.makedirs(f'{W}/books/{lang}',exist_ok=True)
        json.dump(o,open(f'{W}/books/{lang}/{k}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(k,lang,len(T),'texts')
    if M=='list':json.dump(E,open(H+'/tr/les-en.json','w',encoding='utf8'),ensure_ascii=False)
