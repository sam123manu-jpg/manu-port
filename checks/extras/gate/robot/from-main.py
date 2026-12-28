#!/usr/bin/env python3
"""python3 -I from-main.py <manu-port clone>   main changed from outside: which files of its checks/ does the shared folder not have yet? It only looks, it copies nothing.
MISSING / REPO NEWER = copy it from origin/main (git show origin/main:checks/extras/FILE).   SHARED CHANGED = the shared file was never on main: do not overwrite it, ask the thread that made it.
Not in checks/, look by hand: launch-day/privacy.txt (python3 -I launch-day/privacy.py <empty folder>, compare with happy/privacy/)."""
import os,subprocess,sys
G=sys.argv[1];S='/mnt/project-files/happy-web/extras/';P='checks/extras/'
def git(*a,**k):return subprocess.run(['git','-C',G,*a],capture_output=True,text=True,check=True,**k).stdout
git('fetch','-q','origin','main');n=0
main={l.split('\t')[1][len(P):]:l.split()[2] for l in git('ls-tree','-r','origin/main',P).splitlines() if '/testkit/kit/' not in l}
have=[f for f in main if os.path.exists(S+f)]
now=dict(zip(have,git('hash-object','--stdin-paths',input='\n'.join(S+f for f in have)).split()))
for f,h in sorted(main.items()):
    if now.get(f)==h:n+=1;continue
    if f not in now:print('MISSING        ',f);continue
    old=git('log','--format=','--raw','--no-abbrev','origin/main','--',P+f)
    print('REPO NEWER     ' if now[f] in old else 'SHARED CHANGED ',f)
print(n,'of',len(main),'the same')
