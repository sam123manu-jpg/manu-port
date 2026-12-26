#!/usr/bin/env python3
"""Notices when the app is closed (NTC). python3 -I splice.py <happy folder> [--check]. Runs after send-receive/src/splice.py.
env PUB=<public VAPID key>. Copies sw.js, app.webmanifest and two icons into the folder."""
import os,sys,shutil
H=os.path.dirname(os.path.abspath(__file__));A=[a for a in sys.argv[1:] if a!='--check'];D=os.path.abspath(A[0]);CHECK='--check' in sys.argv;P=D+'/index.html'
s=open(P,encoding='utf-8').read();o=s;n=bad=0
def r(a,b):
    global s,n,bad
    n+=1
    if b in s:return
    if CHECK or s.count(a)!=1:bad+=1;print('  missing:' if CHECK else '  NOT FOUND ONCE (%d):'%s.count(a),a[:90]);return
    s=s.replace(a,b)
PUB=os.environ.get('PUB','')
B=open(H+'/ntc.html',encoding='utf-8').read()
if PUB:B=B.replace('__PUB__',PUB)
elif not CHECK:sys.exit('PUB is missing: the public key of the sender')
if '<!-- NTC START' in s and not CHECK:i=s.index('<!-- NTC START');j=s.index('<!-- NTC END -->')+len('<!-- NTC END -->\n');s=s[:i]+B+s[j:]
elif not CHECK:
    k=[x for x in ('<!-- HLD START',) if s.count(x)==1];assert k,'HLD START';s=s.replace(k[0],B+k[0])
n+=1;bad+='<!-- NTC START' not in s
r('<link rel="apple-touch-icon" href="img/icon-180.png">','<link rel="apple-touch-icon" href="img/icon-180.png">\n<link rel="manifest" href="app.webmanifest">')
# on the seat, after it was sent
r("done:close,keep:()=>first()","done:()=>{/*NTC*/if(!(w.sent&&window.happyNotice&&happyNotice.seat(w.name,w.items,put,close,N)))close()},keep:()=>first()")
r("window.happyAcc?happyAcc.leave():null})","window.happyAcc?happyAcc.leave():null}).then(function(){/*NTC*/return window.happyNotice?happyNotice.leave():null})")
r('data-x="may">What Manu may see</button></div>\':\'\'}','data-x="may">What Manu may see</button></div>\':\'\'}${/*NTC*/window.happyNotice?\'<div class="acc-lk"><button type="button" data-x="ntc">When the app is closed</button></div>\':\'\'}')
r("turn++;happyMay.view(S)}}}S.querySelector('[data-x=del]')","turn++;happyMay.view(S)}}}/*NTC*/{const m=S.querySelector('[data-x=ntc]');if(m)m.onclick=()=>{turn++;happyNotice.view(S)}}S.querySelector('[data-x=del]')")
# the iPhone page scrolls on small phones, the page behind it stands still (HLD): .fru-sh is in its first list already, .ntc-p scrolls
r("const SC='.xpc,.mpc,.nws,","const SC='.xpc,.mpc,.nws,.ntc-p,")
if s!=o and not CHECK and not bad:open(P,'w',encoding='utf-8').write(s)
if not CHECK and not bad:
    for f in ('sw.js','app.webmanifest','img/icon-192.png','img/icon-512.png'):shutil.copyfile(H+'/../files/'+f,D+'/'+f)
print('notices:',n-bad,'of',n,'there');sys.exit(1 if bad else 0)
