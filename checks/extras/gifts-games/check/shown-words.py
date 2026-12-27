"""python3 -I shown-words.py <happy folder> : finds code that compares a word a person reads, such as a==='Play'.
make.py translates the word on the button. When the comparison keeps the English word, the button does nothing (or the wrong thing) in seven languages: on 26 Dec 2026
"Play" on a puzzle invitation threw the friend out everywhere but in English. Looks at the finished language files: a comparison there with an English word that is
shown translated in the same file. Must say "no code compares a shown word". 5 seconds, no browser. Repair: compare with the list (A[0]) or with a key, never with the word."""
import re,sys,os
F=sys.argv[1];L=r"(['\"])((?:(?!\{q})[^\\\n]){2,60})\{q}"
E=re.compile(r"[!=]==?\s*"+L.replace('{q}','1')+"|"+L.replace('{q}','3')+r"\s*[!=]==?")
# on purpose: what Ember keeps in her memory is English in every language, the button gives her the English word (mem in cabin.js)
OK={'Bread','Just a spoon','With a slurp','Very neatly','English','Any','World','Ember'}
KEY=re.compile(r'^(Escape|Enter|Tab|Space|Delete|Backspace|Home|End|Arrow\w+|Page\w+|Shift|\w+Error|MacIntel|TikTok|YouTube|Instagram|rgba?\(.*)$')
def words(s):
    for m in E.finditer(s):
        w=m.group(2) or m.group(4)
        if w and (re.match(r'[A-Z][a-z]',w) or ' ' in w.strip()) and w not in OK and not KEY.match(w):yield w,m
# how often does the word stand somewhere as a text of its own, not in a comparison
def shown(s,w):
    q=re.escape(w);return len(re.findall(r"(?<![=!]=)(?<![=!]= )['\">]"+q+r"['\"<](?!\s*[!=]==?)",s))
bad=0;seen=0
for en,to in [('index.html','%s.html'),('ember/cabin.js','ember/%s/cabin.js'),('calm/index.html','calm/%s.html')]:
    e=open(os.path.join(F,en),encoding='utf-8').read()
    for l in('de','fr','es','pt','br','hi','ar'):
        p=os.path.join(F,to%l)
        if not os.path.exists(p):continue
        s=open(p,encoding='utf-8').read();seen+=1;done=set()
        for w,m in words(s):
            if w in done:continue
            done.add(w);a,b=shown(e,w),shown(s,w)
            if a and b<a:
                bad+=1;print(f"BAD  {to%l}: the code asks for {w!r}, but the person reads a translated word: ...{re.sub(chr(10),' ',s[max(0,m.start()-70):m.end()+30])}...")
if not seen:print('no language files here, nothing to test');sys.exit(0)
print(f'code compares a shown word: {bad} WRONG' if bad else f'no code compares a shown word ({seen} files looked at)');sys.exit(1 if bad else 0)
