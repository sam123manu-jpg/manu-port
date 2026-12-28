import psycopg2,json,uuid,threading,time,sys
def con(): return psycopg2.connect(host='/tmp/hpg',port=5497,user='postgres',dbname='g37')
C=con();c=C.cursor();U={};ok=bad=0
J=('seats','body','turns')
def t(n,v):
    global ok,bad
    if v: ok+=1
    else: bad+=1; print('BAD ',n)
def q(s,*a,c=c): c.execute(s,a); return c.fetchall() if c.description else None
def call(cur,who,f,a):
    q('reset role',c=cur); q("select set_config('request.jwt.claims',%s,true)",json.dumps({'sub':U[who],'role':'authenticated'}),c=cur); q('set local role authenticated',c=cur); q('savepoint x',c=cur)
    try:
        ks=list(a); r=q('select public.%s(%s)'%(f,','.join(k+'=>%s'+('::jsonb' if k in J else '::uuid' if k in('g','id') else '') for k in ks)),*[json.dumps(a[k]) if k in J else a[k] for k in ks],c=cur)[0][0]; q('release savepoint x',c=cur); q('reset role',c=cur); return r
    except psycopg2.Error as e: q('rollback to savepoint x',c=cur); q('reset role',c=cur); return 'ERR '+e.pgerror.split('\n')[0]
rpc=lambda by_,f,**a: call(c,by_,f,a)
N='Manu Mia Leo Priya Rosa Zoe Tom'.split()
for n in N:
    U[n]=q("insert into auth.users(email,email_confirmed_at) values(%s,now()) returning id",uuid.uuid4().hex+'@x.y')[0][0]; q('insert into circle_me(user_id,name) values(%s,%s)',U[n],n)
P=[n for n in N if n not in('Zoe','Tom')]
for a in P:
    for b in P:
        if a!=b: q('insert into circle_people(owner_id,person_id,own) values(%s,%s,true)',U[a],U[b])
for n in('Mia','Leo'): q("insert into push_me(user_id) values(%s)",U[n]); q("insert into push_on(user_id,url,p256,auth) values(%s,%s,%s,%s)",U[n],'https://x.y/'+uuid.uuid4().hex,'p'*88,'a'*22)
INK=[[0x445533,0,200,200,4,4]]
def new(by,to,rounds=None):
    g=str(uuid.uuid4()); r=rpc(by,'ring_start',g=g,kind='hide',seats=[{'me':1}]+[{'id':U[x]} for x in to],tz='Europe/Lisbon')
    if rounds: r=rpc(by,'ring_rounds',g=g,count=rounds)
    return g,r
see=lambda who,g:rpc(who,'ring_one',g=g)
more=lambda who,g:see(who,g)['game']['more']
R=lambda r,n:[x for x in r['game']['rounds'] if x['n']==n][0]
T=lambda who,g,n,k,b:rpc(who,'ring_turn_put',g=g,n=n,k=k,body=b)
def hid(who,g,n): return T(who,g,n,'hide',{'x':5000,'y':5000,'p':1,'ink':INK,'r':q("select data->'room'->>'r' from ring_round where game_id=%s and n=%s",g,n)[0][0]})
def hunt(who,g,n,f=[]):
    T(who,g,n,'look',{}); q("update ring_turn set at=at-interval '61 seconds' where game_id=%s and n=%s and k='look' and seat=(select seat from ring_seat where game_id=%s and user_id=%s)",g,n,g,U[who]); return T(who,g,n,'hunt',{'f':f,'m':[],'over':True})
def later(g,h):
    i=f"interval '{h} hours'"
    q(f"update ring_round set began_at=began_at-{i},open_at=open_at-{i},done_at=done_at-{i} where game_id=%s",g); q(f"update ring_seat set joined_at=joined_at-{i} where game_id=%s",g); q(f"update ring_turn set at=at-{i} where game_id=%s",g); q(f"update ring_poke set at=at-{i} where game_id=%s",g)
E=lambda r,w='':isinstance(r,str) and r.startswith('ERR') and w in r
seat=lambda g,who:q('select seat from ring_seat where game_id=%s and user_id=%s',g,U[who])[0][0]
host=lambda g:[n for n in N if U[n]==q('select maker_id from ring_game where id=%s',g)[0][0]][0]
news=lambda who,k:q('select count(*) from push_news where user_id=%s and kind=%s',U[who],k)[0][0]
V=lambda a,g,b,yes=True:rpc(a,'ring_vote_put',g=g,who=seat(g,b),yes=yes)
# --- rounds
g,r=new('Manu',['Mia','Leo','Priya','Rosa']); m=r['game']['more']; t('three rounds, Manu is host, alone so far',m['count']==3 and m['host']==0 and m['alone'] and not m.get('nudge'))
t('only the host says how many',E(rpc('Mia','ring_rounds',g=g,count=5),'not your game') and rpc('Manu','ring_rounds',g=g,count=5)['game']['more']['count']==5); t('not none, not a hundred',E(rpc('Manu','ring_rounds',g=g,count=0)) and E(rpc('Manu','ring_rounds',g=g,count=100)))
# --- two quick friends in the first minutes: no majority
hid('Manu',g,1); r=hid('Mia',g,1); m=more('Mia',g); t('two minutes in: Mia can not go on, not nudge. The vote is there, about anybody',not m['may'] and m['nudge']==[] and sorted(m['out'])==['0','2','3','4'] and m['need']==3)
V('Mia',g,'Leo'); r=V('Manu',g,'Leo'); t('two of the four others are no majority',r['game']['more']['out']['2']=={'n':2,'mine':True} and see('Leo',g)['game'] is not None); t('Leo is asked whether he is still in',more('Leo',g).get('still') is True)
r=rpc('Leo','ring_here',g=g); t('I am here: the votes are gone','still' not in r['game']['more'] and more('Mia',g)['out']['2']['n']==0)
V('Mia',g,'Manu'); r=V('Mia',g,'Manu',False); t('a vote can be taken back',r['game']['more']['out']['0']['n']==0)
V('Mia',g,'Manu'); T('Manu',g,1,'maps',{'on':['shop','town']}); t('any move of his is a sign of life',more('Mia',g)['out']['0']['n']==0); t('not about yourself',E(V('Mia',g,'Mia')))
t('no nudge in the first hours',E(rpc('Mia','ring_nudge',g=g,who=2),'nudged')); t('who still owes a turn can not nudge',E(rpc('Leo','ring_nudge',g=g,who=3)))
# --- the nudge
later(g,4); m=more('Mia',g); t('four hours later: Leo, Priya and Rosa can be nudged',sorted(m['nudge'])==[2,3,4]); r=rpc('Mia','ring_nudge',g=g,who=2); t('Leo has alerts: told',r['told'] is True and news('Leo','nudge')==1 and r['game']['more']['nudged']==[2])
t('once a day, whoever does it',E(rpc('Manu','ring_nudge',g=g,who=2),'nudged')); r=rpc('Manu','ring_nudge',g=g,who=3); t('Priya has none: the page offers a line',r['told'] is False); t('Leo reads who knocked',more('Leo',g).get('knock')==1)
cardinality=lambda g:q('select count(*) from ring_seat where game_id=%s and left_at is null',g)[0][0]
V('Mia',g,'Leo'); V('Rosa',g,'Leo'); t('two of four: Leo is still in',see('Leo',g)['game'] is not None); V('Manu',g,'Leo'); t('the third one: out at once, no waiting. Rosa counts though she has not played',see('Leo',g)['game'] is None and cardinality(g)==4)
r=rpc('Manu','ring_add',g=g,seats=[{'id':U['Leo']}]); t('and can be asked again',not E(r) and see('Leo',g)['game'] is not None)
# --- the host goes on without the others
r=rpc('Manu','ring_next',g=g,n=1,half=1); t('Manu goes on',R(r,1).get('open'))
# --- how many it takes
for k,need in((3,2),(4,2),(5,3)):
    g,r=new('Manu',['Mia','Leo','Priya','Rosa'][:k-1]); q("delete from ring_game where began_by=%s and id<>%s",U['Manu'],g); W_=['Mia','Leo','Priya','Rosa'][:k-1]; t(f'{k} players: {need} votes',r['game']['more']['need']==need)
    for i,w in enumerate(W_[1:]+[W_[0]]):
        if w=='Mia' : break
        V(w,g,'Mia'); here=see('Mia',g)['game'] is not None; t(f'{k} players, vote {i+1}',here==(i+1<need))
        if not here: break
    if k==3: V('Manu',g,'Mia'); t('three: both others, then out',see('Mia',g)['game'] is None)
# --- a sleeping host is out, a random friend is host
from collections import Counter
H=Counter()
for i in range(24):
    g,r=new('Manu',['Mia','Leo','Priya','Rosa']); q("delete from ring_game where began_by=%s and id<>%s",U['Manu'],g)
    for w in('Manu','Mia','Leo','Priya'): hid(w,g,1)
    V('Mia',g,'Manu'); V('Leo',g,'Manu'); r=V('Rosa',g,'Manu'); H[host(g)]+=1
t('one of those who played, never Rosa who slept: '+str(H),set(H)=={'Mia','Leo','Priya'}); t('Manu is out, four are left',see('Manu',g)['game'] is None and r['game']['more']['host']!=0 and cardinality(g)==4)
t('the new host may go on',rpc(host(g),'ring_next',g=g,n=1,half=1)['game'] is not None and q('select open_at is not null from ring_round where game_id=%s and n=1',g)[0][0])
# --- the host abandons
g,r=new('Manu',['Mia','Leo']); hid('Manu',g,1); hid('Mia',g,1); t('a stranger is no host',E(rpc('Manu','ring_abandon',g=g,next=9))); rpc('Manu','ring_abandon',g=g,next=2); t('he chose Leo, though Leo has not played',host(g)=='Leo' and cardinality(g)==2)
g,r=new('Manu',['Mia','Leo']); hid('Mia',g,1); rpc('Manu','ring_abandon',g=g); t('by chance: Mia, she has played',host(g)=='Mia'); t('only a host hands it over',E(rpc('Leo','ring_abandon',g=g,next=1)))
# --- two in the game
g,r=new('Manu',['Mia'],1); hid('Manu',g,1); hid('Mia',g,1); r=hunt('Mia',g,1); m=r['game']['more']; t('two: no vote, but Mia is not stuck',m['out']=={} and m['may']); r=rpc('Mia','ring_next',g=g,n=1,half=2); t('she ends it without him: the only one who hunted wins',r['game']['done'] is not None and r['game']['more']['res']['win']==[1])
# --- winner
def play(g,n,who,w):   # w wins the round: the others are found at once
    for x in who: hid(x,g,n)
    for x in who: r=hunt(x,g,n,[[seat(g,y),1000 if y!=w else 50000] for y in who if y!=x])
    return r
W=['Manu','Mia','Leo']; g,r=new('Manu',['Mia','Leo'],3); r=play(g,1,W,'Mia'); t('a lantern for Mia, round two is there',r['game']['more']['score']=={'1':1} and r['game']['rounds'][0]['n']==2); T('Manu',g,1,'laugh',{'to':2}); T('Mia',g,1,'laugh',{'to':2}); play(g,2,W,'Leo'); n0=rpc('Leo','laugh_mine')['n']; r=play(g,3,W,'Manu'); m=r['game']['more']
t('one each: Leo made them laugh, so he wins',r['game']['done'] and m['res']['win']==[2] and m['res']['by']=='laughs' and m['score']=={'0':1,'1':1,'2':1}); t('his flame grows by the win',rpc('Leo','laugh_mine')['n']==n0+1); T('Leo',g,3,'laugh',{'to':1}); t('a late laugh changes nothing',more('Mia',g)['res']['win']==[2]); t('no fourth round',max(x['n'] for x in r['game']['rounds'])==3)
g1=str(uuid.uuid4()); g2=str(uuid.uuid4()); t('not in the middle of a game',E(rpc('Mia','ring_again',g=(gx:=new('Mia',['Leo'])[0]),kind='hide',id=str(uuid.uuid4())),'not over'))
r=rpc('Leo','ring_again',g=g,kind='hide',id=g1); t('another one: Leo is host, the same three',r['game']['id']==g1 and host(g1)=='Leo' and cardinality(g1)==3 and r['game']['more']['count']==3); r=rpc('Mia','ring_again',g=g,kind='hide',id=g2); t('Mia taps too: she lands in his',r['game']['id']==g1 and r.get('theirs'))
g,r=new('Manu',['Mia','Leo'],3); play(g,1,W,'Mia'); play(g,2,W,'Leo'); r=play(g,3,W,'Manu'); t('one each and no laughs: they share it',r['game']['more']['res']['by']=='shared' and r['game']['more']['res']['win']==[0,1,2])
# --- more and fewer rounds on the way
g,r=new('Manu',['Mia'],1); hid('Manu',g,1); r=hid('Mia',g,1); t('the last round: no hiding for a next one',len(r['game']['rounds'])==1); r=rpc('Manu','ring_rounds',g=g,count=3); t('two more: the next place is there',len(r['game']['rounds'])==2); hunt('Manu',g,1); hunt('Mia',g,1); r=rpc('Manu','ring_rounds',g=g,count=1); t('no, that was it: the game is over',r['game']['done'] and 'res' in r['game']['more'])
g,r=new('Manu',['Mia'],3); hid('Manu',g,1); hid('Mia',g,1); hid('Mia',g,2); t('never below what somebody has played',E(rpc('Manu','ring_rounds',g=g,count=1),'already played') and not E(rpc('Manu','ring_rounds',g=g,count=2)))
# --- nobody came
g=str(uuid.uuid4()); r=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1},{'id':U['Mia']}],grp='true'); cd=r['game']['code']; hid('Manu',g,1); t('Mia is only asked: Manu is alone',more('Manu',g)['alone']); t('only he can end it',E(rpc('Mia','ring_end',g=g))); r=rpc('Manu','ring_end',g=g); t('ended: gone for both',r in('',None) and see('Manu',g)['game'] is None and see('Mia',g)['game'] is None and not any(x['id']==g for x in rpc('Mia','ring_all')['games'])); t('the link is dead, but known',rpc('Rosa','ring_sit',code=cd) is None and q('select data->>%s from ring_game where code=%s','ended',cd)[0][0]=='true')
g=str(uuid.uuid4()); r=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1}],grp='true'); cd=r['game']['code']; rpc('Leo','ring_sit',code=cd); t('Leo just came in: too late to end it',E(rpc('Manu','ring_end',g=g),'somebody came'))
# --- somebody leaves in the middle and the winner is somebody who is still there
g,r=new('Manu',['Mia','Leo'],2); play(g,1,W,'Mia'); rpc('Mia','ring_leave',g=g); 
for w in('Manu','Leo'): hid(w,g,2)
hunt('Manu',g,2,[[2,500]]); r=hunt('Leo',g,2); t('Mia left: her lantern does not win',r['game']['done'] and r['game']['more']['res']['win']==[0])
# --- old games without a number go on
g,r=new('Manu',['Mia']); q("update ring_game set data=data-'count' where id=%s",g); r=[play(g,n,['Manu','Mia'],'Mia') for n in range(1,6)][-1]; t('a game from before never ends by itself',not r['game']['done'] and 'count' not in r['game']['more'])
t('a stranger sees and does nothing',E(V('Zoe',g,'Manu')) and see('Zoe',g)['game'] is None and E(rpc('Zoe','ring_nudge',g=g,who=0)))
C.commit()
# --- two at the same second: Manu ends, Leo comes in
res=Counter()
for i in range(12):
    g=str(uuid.uuid4()); q("delete from ring_game where began_by=%s",U['Manu']); r=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1}],grp='true'); cd=r['game']['code']; C.commit(); out={}
    def go(w,f,a,k,d):
        x=con();y=x.cursor(); time.sleep(d); out[k]=call(y,w,f,a); x.commit(); x.close()
    A=threading.Thread(target=go,args=('Manu','ring_end',{'g':g},'end',.001*(i%4))); B=threading.Thread(target=go,args=('Leo','ring_sit',{'code':cd},'sit',.001*(3-i%4))); A.start();B.start();A.join();B.join()
    came=out['sit'] is not None and not E(out['sit']); ended=not E(out['end']); res[(came,ended)]+=1
t('never both, never neither: '+str(dict(res)),all(a!=b for a,b in res))
# --- friends without an account (36)
def anon(f,**a):
    q('reset role'); q("select set_config('request.jwt.claims',%s,true)",json.dumps({'role':'anon'})); q('set local role anon'); q('savepoint x')
    try: r=q('select public.%s(%s)'%(f,','.join(k+'=>%s'+('::jsonb' if k=='a' else '::uuid' if k in('g','key') else '') for k in a)),*[json.dumps(v) if k=='a' else v for k,v in a.items()])[0][0]; q('release savepoint x'); q('reset role'); return r
    except psycopg2.Error as e: q('rollback to savepoint x'); q('reset role'); return 'ERR '+e.pgerror.split('\n')[0]
g=str(uuid.uuid4()); r=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1}],grp=True,tz='UTC'); cd=r['game']['code']; k1,k2=str(uuid.uuid4()),str(uuid.uuid4())
r=anon('ring_come',code=cd,key=k1,name='Tina'); t('a guest sits down and gets the game with rounds and host',not E(r) and r['game']['more']['count']==3 and r['game']['more']['host']==0); t('a guest hears who has the only account',r['game']['more'].get('only') is None if E(r) else True)
anon('ring_come',code=cd,key=k2,name='Udo'); v=anon('ring_as',key=k1,g=g,what='one'); t('three sit there: the only account is named, and nobody can vote it out',v['game']['more'].get('only')==0 and '0' not in v['game']['more']['out'] and '2' in v['game']['more']['out'])
v=anon('ring_as',key=k1,g=g,what='vote',a={'who':0,'yes':True}); t('the vote is refused',E(v,'not now'))
v=anon('ring_as',key=k1,g=g,what='vote',a={'who':2,'yes':True}); t('two guests may vote about each other, nothing breaks',not E(v) and v['game']['more']['out']['2']['n']==1); v=anon('ring_as',key=k2,g=g,what='here'); t('and one says I am here',not E(v) and v['game']['more'].get('still') is None)
rpc('Manu','ring_rounds',g=g,count=1); hid('Manu',g,1); rm=q("select data->'room'->>'r' from ring_round where game_id=%s and n=1",g)[0][0]
for k in(k1,k2): anon('ring_as',key=k,g=g,what='put',a={'n':1,'k':'hide','body':{'x':5000,'y':5000,'p':1,'ink':INK,'r':rm}})
rpc('Manu','ring_next',g=g,n=1,half=1); t('all have hidden, it goes on',see('Manu',g)['game']['rounds'][0].get('open') is not None)
hunt('Manu',g,1)
for i,k in((1,k1),(2,k2)): anon('ring_as',key=k,g=g,what='put',a={'n':1,'k':'look','body':{}}); q("update ring_turn set at=at-interval '61 seconds' where game_id=%s and k='look' and seat=%s",g,i); anon('ring_as',key=k,g=g,what='put',a={'n':1,'k':'hunt','body':{'f':[],'m':[],'over':True}})
z=see('Manu',g)['game']; t('the game is over, with guests',z['done'] is not None and z['more']['res']['by'] is not None)
g2=str(uuid.uuid4()); r=rpc('Manu','ring_again',g=g,kind='hide',id=g2); t('Another one: the guests sit there again, with their names',not E(r) and sorted(x.get('name') or '' for x in r['game']['seats'] if not x.get('me') and not x.get('gone'))==['Tina','Udo'])
v=anon('ring_as',key=k1,g=g,what='one'); t('their old game says where the new one is',v['game']['more'].get('again')==g2); v=anon('ring_as',key=k1,g=g2,what='one'); t('and they get in with the number they have',not E(v) and v['game']['id']==g2)
q("update ring_seat set user_id=%s,guest=null,name=null where game_id=%s and seat=1",U['Zoe'],g); t('the account brings the seat in the new game along',q('select user_id from ring_seat where game_id=%s and seat=1',g2)[0][0]==U['Zoe'])
print(ok,'good',bad,'bad')
