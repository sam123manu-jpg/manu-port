#!/usr/bin/env python3
"""parts.py   Tests the rules of the short check (parts.txt): one function after the other stops working ("return" on its first line), in different parts of the app. At GitHub all checks of more.txt run on each broken copy; then we look if every check that found the fault is one that the short check would have chosen.
  parts.py break <happy folder> <number>       puts fault <number> in
  parts.py ask <clone> <number>                which checks does touch.py choose for it?
How it is sent: gate/README.md, "Short check". 27 Dec 2026"""
import os,re,shutil,subprocess,sys,tempfile
G=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,G);import touch
F=[('page','GDT','hush'),('page','NWS','close'),('page','EMB','heavyOver'),('page','FRU','openJoin'),('page','STS','claim'),('page','DRAW','send'),('page','YRD','reap'),('page','JAR','close'),('page','HLD','layer'),('page','ACC','jarSync'),('cabin','GIFT','showSent'),('cabin','TWO','showGames'),('cabin','PEN','save'),('cabin','PUZZLE','save')]
def broken(t,where,u,n):
    L=t.split('\n');W=where(t)
    for i,l in enumerate(L):
        if W[i]!=u:continue
        m=re.search(r'(?<![\w.])(?:function '+n+r'\([^)]*\)\{|'+n+r'=(?:async ?)?\([^()]*\)=>\{)',l)
        if m:L[i]=l[:m.end()]+'return;'+l[m.end():];return '\n'.join(L)
    raise SystemExit(f'BAD  no function {n} in {u}')
def put(d,k):
    f,u,n=F[k-1];p=f'{d}/'+('index.html' if f=='page' else 'ember/cabin.js');t=open(p,encoding='utf8').read();open(p,'w',encoding='utf8').write(broken(t,touch.where_page if f=='page' else touch.where_cabin,u,n));print(f'fault {k}: {n} in {u} does nothing')
if __name__=='__main__':
    if sys.argv[1]=='break':put(sys.argv[2],int(sys.argv[3]))
    else:
        c=sys.argv[2];w=tempfile.mkdtemp();subprocess.run(['git','-C',c,'worktree','add','-q','--detach',w+'/w','origin/main'],check=True);put(w+'/w/happy',int(sys.argv[3]))
        subprocess.run(['git','-C',w+'/w','-c','user.name=x','-c','user.email=x@x.x','commit','-qam','a fault'],check=True);u=touch.Update(w+'/w','origin/main','HEAD').look();print('SHORT' if u.short else 'FULL '+'; '.join(u.why));print('\n'.join(u.chosen))
        subprocess.run(['git','-C',c,'worktree','remove','--force',w+'/w']);shutil.rmtree(w)
