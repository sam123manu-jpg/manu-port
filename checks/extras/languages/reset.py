#!/usr/bin/env python3
"""python3 -I reset.py <happy folder> [hi es ...]   puts the languages into happy/reset/index.html (one page for all of them). Safe to repeat: a new reset.txt replaces the old words. The language comes from ?l=pt in the link of the email, else from this phone's choice."""
import json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__));p=sys.argv[1].rstrip('/')+'/reset/index.html';s=open(p,encoding='utf8').read();ALL=['hi','es','pt','br','de','fr','ar'];LS=sys.argv[2:] or ALL[:5];T={l:{} for l in ALL if l in LS}
for line in open(H+'/reset.txt',encoding='utf8'):
    if line[0]!='#' and line.strip():
        a=line.rstrip('\n').split('|');assert len(a)==8,line
        for l,t in zip(ALL,a[1:]):
            if l in T:T[l][a[0]]=t
block='''<script>/*LAN START: the words of this page in every language, made by happy-web/extras/languages/reset.py*/
var LAN=(function(){var l=new URLSearchParams(location.search).get('l')||'',T=%s,own=Object.prototype.hasOwnProperty;
if(!l)try{l=localStorage.getItem('happy.lang')||localStorage.getItem('happy.lang.auto')||''}catch(e){}
var W=own.call(T,l)?T[l]:null,t=function(s){return W&&own.call(W,s)?W[s]:s};
if(W){document.documentElement.lang={pt:'pt-PT',br:'pt-BR'}[l]||l;if(l==='ar')document.documentElement.dir='rtl';document.title=t(document.title);
 var w=document.createTreeWalker(document.querySelector('.wrap'),4),n;while(n=w.nextNode()){var a=n.nodeValue.trim();if(a&&t(a)!==a)n.nodeValue=n.nodeValue.replace(a,t(a))}
 [].forEach.call(document.querySelectorAll('.wrap a'),function(a){a.setAttribute('href',a.getAttribute('href').replace(/^\\.\\.\\//,'../'+l))})}
return{t:t,q:W?'?l='+l:''}})();/*LAN END*/</script>
'''%json.dumps(T,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
if '/*LAN START' in s:s=re.sub(r'<script>/\*LAN START[\s\S]*?/\*LAN END\*/</script>\n',lambda m:block,s)
else:
    a='<script src="../vendor/';assert s.count(a)==1;s=s.replace(a,block+a)
    n=s.count("history.replaceState(null,'',location.pathname)");assert n==3,n;s=s.replace("history.replaceState(null,'',location.pathname)","history.replaceState(null,'',location.pathname+LAN.q)")
    for x,y in [("'For '+user.email+'.'","LAN.t('For {1}.').replace('{1}',function(){return user.email})"),("m.textContent='Use at least 6 characters.';f","m.textContent=LAN.t('Use at least 6 characters.');f"),
        ("m.textContent=c==='same_password'?","m.textContent=LAN.t(c==='same_password'?"),("'That didn\\u2019t work. Ask for a new link in Kept.'})","'That didn\\u2019t work. Ask for a new link in Kept.')})"),
        ("<style>\n","<style>\n@font-face{font-family:'Noto Deva';font-weight:400 900;font-display:swap;src:url(../fonts/noto-deva.woff2) format('woff2');unicode-range:U+0900-097F,U+200C-200D,U+25CC}\n"),("'Schibsted Grotesk',system-ui","'Schibsted Grotesk','Noto Deva',system-ui")]:
        assert s.count(x)==1,(s.count(x),x);s=s.replace(x,y)
A="@font-face{font-family:'Rubik Arab';font-weight:300 900;font-display:swap;src:url(../fonts/rubik-arab.woff2) format('woff2');unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}\n"
if 'ar' in T and A not in s:s=s.replace('<style>\n','<style>\n'+A,1).replace("'Noto Deva',system-ui","'Noto Deva','Rubik Arab',system-ui")
open(p,'w',encoding='utf8').write(s);print('reset page in',len(T)+1,'languages')
