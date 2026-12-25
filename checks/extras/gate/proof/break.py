#!/usr/bin/env python3
"""break.py [numbers]   Tests the gate itself: puts one fault after the other into a copy of the live version and looks if the named check stops it. A gate that lets one through is not good enough. Nothing here goes near the live app."""
import os,re,shutil,subprocess,sys
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CL='/home/user/sam123manu-jpg/manu-port';W='/tmp/gate-break';os.makedirs(W,exist_ok=True)
PG=['index.html']+[l+'.html' for l in('hi','es','pt','br','de','fr','ar')]
def ed(d,f,a,b,n=1):
    p=f'{d}/{f}';s=open(p,encoding='utf8').read();assert a in s,(f,a);open(p,'w',encoding='utf8').write(s.replace(a,b) if n==0 else s.replace(a,b,n))
def every(d,a,b,n=1):
    for f in PG:ed(d,f,a,b,n)
def noblock(d):
    for f in PG:
        s=open(f'{d}/{f}',encoding='utf8').read();t=re.sub(r'<!-- ?KSF START.*?KSF END ?-->','',s,flags=re.S);assert s!=t;open(f'{d}/{f}','w',encoding='utf8').write(t)
def old(d):
    shutil.rmtree(d);os.makedirs(d+'x');subprocess.run(f'git -C {CL} archive 1bb6cea happy | tar -x -C {d}x && mv {d}x/happy {d} && rmdir {d}x',shell=True,check=True)
def oldblock(d):
    # somebody pastes the sheet for friends from two updates before over the live one
    B=re.compile(r'<!-- ?FRU START.*?FRU END ?-->',re.S);t=subprocess.run(['git','-C',CL,'show','6f149243~2:happy/index.html'],capture_output=True).stdout.decode();s=open(d+'/index.html',encoding='utf8').read();a,b=B.search(s),B.search(t);assert a and b and a.group()!=b.group();open(d+'/index.html','w',encoding='utf8').write(s[:a.start()]+b.group()+s[a.end():])
J='</body>';js=lambda c:f'<script>{c}</script></body>'
F=[('An old copy goes live, newer work is lost',old,'lost'),
('One whole part of the page is gone (the part that keeps your letters safe)',noblock,'lost'),
('A place on the phone gets a new name: everybody\'s Smile jar looks empty',lambda d:every(d,"'happy.jar'","'happy.jar2'",0),'lost'),
('The same, seen by a made-up person after the update',lambda d:every(d,"'happy.jar'","'happy.jar2'",0),'through the update'),
('English page changed, the seven languages forgotten',lambda d:ed(d,'index.html','</title>','!</title>'),'languages'),
('A comma too much: one script can not start (German only)',lambda d:ed(d,'de.html',J,js('let a=[1,,2;')),'whole'),
('A picture is missing',lambda d:os.remove(d+'/img/worlds/fnd-r-tell.webp'),'whole|lost'),
('A changed picture keeps its old name',lambda d:open(d+'/img/worlds/fnd-r-tell.webp','ab').write(b'x'),'lost'),
('A secret key in the public files',lambda d:ed(d,'index.html',J,js('var k="sb_secret_abcdefghijklmnop"')),'whole'),
('A new outside counter that nobody agreed to',lambda d:every(d,J,'<script src="https://cdn.tracker-example.com/t.js"></script></body>'),'whole'),
('The list of danger words is broken',lambda d:ed(d,'index.html','window.happyWords={hard:t=>','window.happyWords={hard:t=>false&&'),'danger'),
('Search is broken, as on 24 December',lambda d:every(d,J,js("addEventListener('input',e=>{if(e.target.id==='fndIn'){e.stopImmediatePropagation();undefinedThing()}},true)")),'^Find'),
('Work that never stops, as on 23 December',lambda d:every(d,J,js("new MutationObserver(()=>{document.documentElement.dataset.x=Math.random()}).observe(document.documentElement,{attributes:true});document.documentElement.dataset.x=1")),'rest, phone'),
('One page is too wide, only in German on a phone',lambda d:ed(d,'de.html',J,'<style>#habits::after{content:"";display:block;width:120vw;height:4px}</style></body>'),'Brazil to Arabic'),
('An error that only Safari has',lambda d:every(d,J,js('window.__m=navigator.userAgentData.mobile')),'engine, phone$'),
('The update signs everybody out',lambda d:every(d,'<head>',"<head><script>if(!localStorage.v9){localStorage.v9=1;Object.keys(localStorage).filter(k=>k.startsWith('sb-')).forEach(k=>localStorage.removeItem(k))}</script>"),'through the update'),
('Notes to friends are no longer sent',lambda d:every(d,"'leave_note'","'leave_notes'",0),'through the update'),
('Ember\'s page can not be closed with Back',lambda d:every(d,'<head>',"<head><script>addEventListener('popstate',e=>e.stopImmediatePropagation(),true)</script>"),'English to Portuguese'),
('One old block is pasted over the live one',oldblock,'fresh')]
pick=[int(x) for x in sys.argv[1:]] or range(1,len(F)+1);miss=0
subprocess.run(['git','-C',CL,'fetch','-q','origin','main'])
for i in pick:
    n,f,o=F[i-1];d=f'{W}/{i}/happy';shutil.rmtree(f'{W}/{i}',ignore_errors=True);os.makedirs(f'{W}/{i}/t');subprocess.run(f'git -C {CL} archive origin/main happy | tar -x -C {W}/{i}',shell=True,check=True);shutil.rmtree(f'{W}/{i}/t')
    if f is old:os.makedirs(d,exist_ok=True)
    r0=f(d);r=subprocess.run(['bash',G+'/gate.sh',d,'--mine',' '.join(set(re.findall(r'<!-- ?([A-Z0-9-]+) START',open(d+'/index.html',encoding='utf8').read())))+' REST','--only',{'fresh':'^Built on','lost':'^Nothing live','whole':'^Files','languages':'^All lang','danger':'^Words','whole|lost':'^Files|^Nothing'}.get(o,o)],capture_output=True,text=True)
    c=r.returncode==1 and 'FAIL' in r.stdout;miss+=not c;w=[x.strip() for x in r.stdout.splitlines() if ('BAD' in x or 'NO' in x) and 'fr phone feedfix' not in x][:1] or [r.stdout[-300:]+r.stderr[-300:]]
    print(('caught  ' if c else 'MISSED  ')+f'{i}. {n}\n          {w[0][:230]}',flush=True);shutil.rmtree(f'{W}/{i}',ignore_errors=True)
print(f'{miss} faults got through' if miss else f'the gate stops all {len(list(pick))} faults');sys.exit(1 if miss else 0)
