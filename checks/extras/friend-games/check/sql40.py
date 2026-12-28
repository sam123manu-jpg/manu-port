"""python3 sql40.py : after round one nobody new comes in (migrate-40), tried on the rules themselves. Needs the test database g37 with everything up to 40: createdb -T tpl g37. Must say "0 wrong". A few seconds. Nothing is kept: it never commits."""
src=open(__file__.replace('sql40','sql37'),encoding='utf8').read(); exec(src[:src.index('# --- rounds')])
H=lambda k:str(uuid.UUID(int=k+0x40000000000000000000000000000000))
G_={}
def anon(f,**a):
    q('reset role'); q("select set_config('request.jwt.claims','',true)"); q('set local role anon'); q('savepoint x')
    try: r=q('select public.%s(%s)'%(f,','.join('"%s"=>%%s%s'%(k,'::uuid' if k in('g','key') else '::jsonb' if k=='body' else '') for k in a)),*[json.dumps(v) if k=='body' else v for k,v in a.items()])[0][0]; q('release savepoint x'); q('reset role'); q("select set_config('ring.guest','',true)"); return r
    except psycopg2.Error as e: q('rollback to savepoint x'); q('reset role'); return 'ERR '+e.pgerror.split('\n')[0]
free=lambda g:q('select free from ring_game where id=%s',g)[0][0]
done=lambda g,n:q('select done_at is not null from ring_round where game_id=%s and n=%s',g,n)[0][0]
in_=lambda g:q('select count(*) from ring_seat where game_id=%s and left_at is null',g)[0][0]
g=str(uuid.uuid4()); r=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1},{'id':U['Mia']},{'id':U['Leo']},{'name':'Eva'}],tz='UTC',grp=False); t('a game with a link for Eva',not E(r))
eva=q("select code from ring_seat where game_id=%s and name='Eva'",g)[0][0]
r=rpc('Manu','ring_add',g=g,seats=[{'id':U['Priya']}]); t('in round one somebody can still be asked',not E(r) and in_(g)==5)
t('the link of Eva is open',anon('ring_peek',code=eva)['state']=='open')
for n in('Manu','Mia','Priya'): hid(n,g,1)
rpc('Manu','ring_next',g=g,n=1,half=1); t('the hunt is on, and Eva may still come',anon('ring_peek',code=eva)['state']=='open')
for n in('Manu','Mia','Priya'): hunt(n,g,1)
if not done(g,1): rpc('Manu','ring_next',g=g,n=1,half=2)
t('round one is over',done(g,1)); t('the chair of Eva is gone, Leo keeps his though he never looked',in_(g)==4 and see('Leo',g)['game'] is not None)
p=anon('ring_peek',code=eva); t('her link says that the game has begun, and whose it is',p['state']=='begun' and p['from']=='Manu' and p['id']==g)
t('she gets no seat',not anon('ring_come',code=eva,key=H(1),name='Eva')); t('nobody else can be asked',E(rpc('Manu','ring_add',g=g,seats=[{'id':U['Rosa']}]),'begun') and in_(g)==4)
r=see('Leo',g)['game']; t('Leo plays on in round two',any(x['n']==2 for x in r['rounds']) and not E(hid('Leo',g,2)))
rpc('Mia','ring_leave',g=g); t('who left stays out',E(rpc('Manu','ring_add',g=g,seats=[{'id':U['Mia']}]),'begun')); t('and leaving opens no place',free(g)==0)
# an open link, and people with only a first name
g=str(uuid.uuid4()); r=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1}],tz='UTC',grp=True); rpc('Manu','ring_rounds',g=g,count=1); code=q('select code from ring_game where id=%s',g)[0][0]; t('an open link',free(g)==5)
a=anon('ring_come',code=code,key=H(2),name='Sam'); b=anon('ring_come',code=code,key=H(3),name='Uma'); t('two come by it',bool(a and b) and in_(g)==3 and free(g)==3)
hid('Manu',g,1); rm=q("select data->'room'->>'r' from ring_round where game_id=%s and n=1",g)[0][0]
gt=lambda g,k_,n,k,body:anon('ring_guest',code=code,key=k_,what=k,body=body) if q("select 1 from pg_proc where proname='ring_guest'") else None
rpc('Manu','ring_next',g=g,n=1,half=1); q("update ring_round set done_at=now() where game_id=%s and n=1",g); t('the end of round one closes the link, whoever ends it',free(g)==0 and anon('ring_peek',code=code)['state']=='begun')
c2=anon('ring_come',code=code,key=H(2),name='Sam'); t('Sam opens the link again and has his own chair',bool(c2) and in_(g)==3); t('Tom finds no chair',not anon('ring_come',code=code,key=H(4),name='Tom') and in_(g)==3)
q("update ring_game set free=2 where id=%s",g); t('no other rule can open it again',free(g)==0)
# the same three once more: two of them have no account
q("update ring_game set done_at=now() where id=%s",g); n=str(uuid.uuid4()); r=rpc('Manu','ring_again',g=g,kind='fire',id=n); t('another one with the same three',not E(r) and in_(n)==3); t('and it does not say that one more is needed',not E(r) and r['game']['pause'] is False)
r=rpc('Manu','ring_add',g=n,seats=[{'id':U['Rosa']}]); t('before round one is over somebody new can come',not E(r) and in_(n)==4)
print(ok,'right,',bad,'wrong'); sys.exit(bad>0)
