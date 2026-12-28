import re,sys
src=open('sql.py').read().replace("dbname='tpl'","dbname='rg'"); exec(src[:src.index("q('savepoint first')")])
def R(w_,f,**a):
    su(); q("select set_config('request.jwt.claims',%s,true)",json.dumps({'sub':U[w_],'role':'authenticated'}) if w_ else ''); q('set local role '+('authenticated' if w_ else 'anon')); q('savepoint x')
    ty={'g':'::uuid','key':'::uuid','seats':'::jsonb','body':'::jsonb','a':'::jsonb'}
    try: r=q('select public.%s(%s)'%(f,','.join('"%s"=>%%s%s'%(k,ty.get(k,'')) for k in a)),*[json.dumps(v) if ty.get(k)=='::jsonb' else v for k,v in a.items()])[0][0]; q('release savepoint x'); su(); q("select set_config('ring.guest','',true)"); return r
    except psycopg2.Error as e: q('rollback to savepoint x'); su(); return 'ERR '+e.pgerror.split('\n')[0]
E_=lambda r,w='':isinstance(r,str) and r.startswith('ERR') and w in r
G=lambda r:r if E_(r) or not r else r['game']
NEW='Sam Tom Uma Vic Wes Xia'.split()
for n in NEW: U[n]=q("insert into auth.users(email,email_confirmed_at) values(%s,now()) returning id",uuid.uuid4().hex+'@x.y')[0][0]; q('insert into circle_me(user_id,name) values(%s,%s)',U[n],n)
def friends(a,b):
    for x,y in((a,b),(b,a)): q('insert into circle_people(owner_id,person_id) values(%s,%s) on conflict do nothing',U[x],U[y])
key=lambda:str(uuid.uuid4())
def new(by='Mia',seats=(),grp=True,kind='fire'):
    g=key(); r=R(by,'ring_start',g=g,kind=kind,seats=[{'me':1},*seats],grp=grp); return g,G(r)
come=lambda c,k,n:R(None,'ring_come',code=c,key=k,name=n)
as_=lambda k,g,what='one',a={}:(what=='put' and R(None,'ring_as',key=k,g=g,what='seen',a={}),R(None,'ring_as',key=k,g=g,what=what,a=a))[1]
peek=lambda c:R(None,'ring_peek',code=c)
one=lambda w,g:G(R(w,'ring_one',g=g))
def ans(g,n=1): # an answer that fits the kind of question
    k=q("select data->>'k' from ring_round where game_id=%s and n=%s",g,n)[0][0]; return {'who':{'s':0},'num':{'v':7},'word':{'t':'soup'},'ink':{'ink':[[1,1,[10,10,20,20]]]}}[k]
q('savepoint z')
# one by one through one link
g,m=new(); cc=m['code']; p=peek(cc); t('peek open',p['state']=='open' and p['grp'] and p['from']=='Mia' and p['people']==1)
t('no name no seat',E_(come(cc,key(),'  '),'no name')); K=[key() for _ in range(6)]; nm=['Lily','Leo','Ana','Bo','Cy','Dee']; res=[come(cc,k,n) for k,n in zip(K,nm)]
t('five sit, the seventh not',[bool(x) for x in res]==[True]*5+[False]); t('peek full',peek(cc)['state']=='full'); t('six people',peek(cc)['people']==6)
x=G(res[0]); me=[s for s in x['seats'] if s.get('me')][0]; t('guest sees its seat',me['name']=='Lily' and x['rounds'][0]['ph']=='ask' and 'code' not in x or x.get('code') is None)
t('same window same chair',len(G(come(cc,K[0],'Lily'))['seats'])==6)
m=one('Mia',g); t('host sees names',[s['name'] for s in m['seats']][1:]==nm[:5] and all(s.get('guest') and not s.get('code') and not s.get('gone') for s in m['seats'][1:])); J=json.dumps(m); t('no secrets',not any(k in J for k in K) and str(q("select guest from ring_seat where game_id=%s and seat=1",g)[0][0]) not in J)
t('seven looks as the seventh',E_(as_(K[5],g),'no seat')); t('guests can not use the doors of accounts',E_(R(None,'ring_one',g=g),'permission') and E_(R(None,'ring_turn_put',g=g,n=1,k='answer',body={}),'permission'))
t('somebody else\'s user id as a number',E_(as_(str(U['Mia']),g),'no seat'))
r=as_(K[0],g,'put',{'n':1,'k':'answer','body':ans(g)}); t('a guest answers',not E_(r) and r['game']['rounds'][0]['mine'] is not None or print(r)); t('the others do not see it',G(as_(K[1],g))['rounds'][0]['mine'] is None)
as_(K[0],g,'seen'); t('seen',G(as_(K[0],g))['seen'] is not None); t('no strange acts',E_(as_(K[0],g,'drop'),'account'))
t('name brings the question',[(w['s'],w['n']) for w in R(None,'ring_was',code=cc,name=' lily')]==[(1,1)]); t('anon can not list',R(None,'ring_was',code=cc)==[]); friends('Mia','Sam'); t('an account can',len(R('Sam','ring_was',code=cc))==5)
# full, and Sam was Lily in a private window
t('no place',R('Sam','ring_sit',code=cc) is None); t('stranger can not claim',E_(R('Vic','ring_claim',code=cc,s=1),'not free')); t('host can not',E_(R('Mia','ring_claim',code=cc,s=1),'not free')); t('anon can not',E_(R(None,'ring_claim',code=cc,s=1),'permission'))
r=G(R('Sam','ring_claim',code=cc,s=1)); t('claimed with the answer',r['rounds'][0]['mine'] is not None and [s for s in r['seats'] if s.get('me')][0]['s']==1); t('old window is out',E_(as_(K[0],g),'no seat')); t('not twice',E_(R('Sam','ring_claim',code=cc,s=1),'not free'))
m=one('Mia',g); t('host sees Sam',[s for s in m['seats'] if s['s']==1][0]['name']=='Sam' and len([s for s in m['seats'] if not s.get('gone')])==6)
# same window signs in
friends('Mia','Tom'); r=G(R('Tom','ring_sit',code=cc,key=K[1])); t('same window',[s for s in r['seats'] if s.get('me')][0]['s']==2 and len(r['seats'])==6); t('again',G(R('Tom','ring_sit',code=cc,key=K[1]))['id']==g); t('stranger with a number',R('Vic','ring_sit',code=cc,key=K[2]) is None)
# leaves
as_(K[3],g,'leave'); t('gone',[s for s in one('Mia',g)['seats'] if s['s']==4][0].get('gone') and E_(as_(K[3],g),'no seat'))
# the host leaves: guests stay, a new host has an account
R('Mia','ring_leave',g=g); m=one('Sam',g); t('host moves on, guests stay',m['mine'] and len([s for s in m['seats'] if not s.get('gone')])==4 and not m['done']); friends('Mia','Uma'); t('the link still works for a friend of who sent it',G(R('Uma','ring_sit',code=cc,key=K[2]))['id']==g)
R('Sam','ring_leave',g=g); R('Tom','ring_leave',g=g); R('Uma','ring_leave',g=g); t('only guests: the game goes',q('select count(*) from ring_game where id=%s',g)[0][0]==0 and E_(as_(K[4],g),'no seat'))
q('rollback to savepoint z')
# a link of one friend
g,m=new(seats=[{'name':'Nina'},{'name':'Ola'},{'name':'Pit'}],grp=False); cc=[s for s in m['seats'] if s.get('code')][0]['code']; p=peek(cc); t('peek of one',p['state']=='open' and not p['grp'] and p['to']=='Nina')
k=key(); r=G(come(cc,k,'Nina K')); t('sits on her chair',[s for s in r['seats'] if s.get('me')][0]=={'s':1,'me':True,'guest':True,'name':'Nina K','here':True,'now':True} or print(r['seats'])); t('taken',peek(cc)['state']=='taken' and come(cc,key(),'Nina') is None); m=one('Mia',g); t('host: two links owed',len([s for s in m['seats'] if s.get('code')])==2)
R('Mia','ring_all'); q("update circle_invites set ended_at=now() where code=%s",cc); R('Mia','ring_all'); t('a link that ended leaves the guest',not E_(as_(k,g)))
q('rollback to savepoint z')
# account sat down by the app, guessed as a guest before
friends('Mia','Sam'); g,m=new(seats=[{'id':str(U['Sam'])}]); cc=m['code']; k=key(); come(cc,k,'Sam'); as_(k,g,'put',{'n':1,'k':'answer','body':ans(g)}); r=G(R('Sam','ring_claim',code=cc,s=2)); t('empty chair goes',len(r['seats'])==2 and r['rounds'][0]['mine'] is not None)
k=key(); come(cc,k,'Sam'); as_(k,g,'put',{'n':1,'k':'answer','body':ans(g)}); s=R('Sam','ring_was',code=cc)[0]['s']; r=G(R('Sam','ring_claim',code=cc,s=s)); t('both used: mine stays',[x for x in r['seats'] if x.get('me')][0]['s']==2 and [x for x in r['seats'] if x['s']==s][0].get('gone'))
q('rollback to savepoint z')
# took a new chair first, then says it was me: the place comes back
g,m=new(); cc=m['code']; k=key(); come(cc,k,'Lily'); friends('Mia','Sam'); friends('Mia','Tom'); R('Sam','ring_sit',code=cc); r=G(R('Sam','ring_claim',code=cc,s=1)); t('one person, one place',one('Mia',g)['free']==4 and len([x for x in r['seats'] if not x.get('gone')])==2)
for x in 'Bo Cy Dee Eli'.split(): come(cc,key(),x)
t('full',peek(cc)['state']=='full' and one('Mia',g)['free']==0); q("update ring_seat set left_at=now() where game_id=%s and name='Eli'",g); R('Tom','ring_sit',code=cc); t('nobody else in',R('Tom','ring_sit',code=cc) is None); r=R('Sam','ring_claim',code=cc,s=[s for s in one('Mia',g)['seats'] if s.get('name')=='Bo'][0]['s']); t('a full link opens again for one',peek(cc)['state']=='open' and one('Mia',g)['free']==1 and one('Mia',g)['code']==cc)
q('rollback to savepoint z')
# over
g,m=new(); cc=m['code']; k=key(); come(cc,k,'Lily'); q('update ring_game set done_at=now() where id=%s',g); t('over',peek(cc)['state']=='ended' and come(cc,key(),'Bo') is None and G(as_(k,g))['done'])
q('rollback to savepoint z')
# laughs that waited: fire
g,m=new(); cc=m['code']; k=key(); come(cc,k,'Lily'); q("update ring_round set open_at=now()-interval '1 hour',done_at=now(),data=data||'{\"imp\":0,\"how\":\"away\"}' where game_id=%s",g); q("insert into ring_turn(game_id,n,seat,k,body) values(%s,1,1,'line','[{\"t\":\"it was the soup\"}]'),(%s,1,0,'laugh','{\"s\":1,\"i\":0}')",g,g); friends('Mia','Sam'); r=R('Sam','ring_sit',code=cc,key=k); t('laugh comes along',not E_(r) and q('select body from laugh where to_user=%s and by_user is not null',U['Sam'])==[('it was the soup',)] or print(r,q('select * from laugh where to_user=%s',U['Sam'])))
q('rollback to savepoint z')
# hide ember
r=new(kind='hide'); 
if not E_(r[1]):
    g,m=r; cc=m['code']; k=key(); r=come(cc,k,'Lily'); t('hide: sits',not E_(r) and G(r)['kind']=='hide' or print(r))
else: print('hide',r[1])
q('rollback to savepoint z')
# the moves of 37, by a guest
if q("select 1 from pg_proc where proname='ring_vote_put'"):
    g,m=new(); cc=m['code']; k=[key(),key()]; [come(cc,x,n) for x,n in zip(k,['Lily','Leo'])]; R('Mia','ring_seen',g=g); [as_(x,g,'put',{'n':1,'k':'answer','body':ans(g)}) for x in k]
    r=as_(k[0],g,'vote',{'who':0,'yes':True}); t('a guest votes about the host',not E_(r) and r['game']['more'] is not None or print(r)); r=as_(k[0],g,'here'); t('a guest is here',not E_(r) or print(r)); r=as_(k[0],g,'nudge',{'who':0}); t('a nudge is answered in words, not with an error of ours',not E_(r) or not ('function' in r or 'type' in r) or print(r)); as_(k[1],g,'vote',{'who':0,'yes':True}); r=as_(k[1],g); t('two guests can not end a game by voting its only account out',not E_(r))
q('rollback to savepoint z')
# junk
g,m=new(kind='fire'); cc=m['code']; k=[key(),key()]; [come(cc,x,n) for x,n in zip(k,['Lily','Leo'])]; w=[json.loads(json.dumps(ans(g)))]; R('Mia','ring_seen',g=g); R('Mia','ring_turn_put',g=g,n=1,k='answer',body=ans(g)); [as_(x,g,'put',{'n':1,'k':'answer','body':ans(g)}) for x in k]; r=R('Mia','ring_next',g=g,n=1,half=1); t('host opens with two guests',not E_(r) and r['game']['rounds'][0]['ph']=='argue' or print(r)); [(as_(x,g,'put',{'n':1,'k':'point','body':{'s':0}}),as_(x,g,'put',{'n':1,'k':'ready','body':{}})) for x in k]; R('Mia','ring_turn_put',g=g,n=1,k='point',body={'s':1}); r=R('Mia','ring_turn_put',g=g,n=1,k='ready',body={}); t('it ends by itself when all three pointed',r['game']['rounds'][-1]['ph']=='done' and len(r['game']['rounds'])==2 or print(r['game']['rounds'][0]))
r=G(as_(k[0],g)); t('the guest sees who it was, and the next question',r['rounds'][-1]['ph']=='done' and r['rounds'][0]['ph']=='ask' and r['rounds'][-1].get('win') is not None or print(r['rounds'][-1])); t('a guest gets no button of the host',E_(as_(k[0],g,'next',{'n':2,'half':1})))
as_(k[0],g,'put',{'n':1,'k':'laugh','body':{'s':2,'i':-1}}); as_(k[1],g,'put',{'n':1,'k':'laugh','body':{'s':1,'i':-1}}); friends('Mia','Sam'); friends('Mia','Tom'); R('Sam','ring_sit',code=cc,key=k[0]); R('Tom','ring_sit',code=cc,key=k[1]); t('two guests, two accounts: both laughs count, once',q("select count(*) from laugh where ref in (select id from ring_round where game_id=%s) and by_user is not null",g)[0][0]==2); R('Tom','ring_sit',code=cc,key=k[1]); t('not twice',q("select count(*) from laugh where ref in (select id from ring_round where game_id=%s) and by_user is not null",g)[0][0]==2)
t('one waiting page for all',one('Mia',g)['least']==3 and not one('Mia',g)['pause'])
q('rollback to savepoint z')
t('dead link',peek('nope')=={'state':'ended'} and come('nope',key(),'Bo') is None and R(None,'ring_was',code='nope',name='x')==[])
print(ok,'ok',bad,'bad'); C.rollback()
