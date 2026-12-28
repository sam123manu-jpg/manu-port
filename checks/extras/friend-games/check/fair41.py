"""Fair endings (migrate-41): tries every known way to win a friends' game without playing it. Needs the test kit with migrate-40 and 41 in database g37. Run: python3 -I fair41.py"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sql37.py')).read().split('# --- rounds')[0])
from collections import Counter
def anon(key,f,**a):
    a={'key':key,**a}; q('reset role'); q("select set_config('request.jwt.claims',%s,true)",json.dumps({'role':'anon'})); q('set local role anon'); q('savepoint x')
    try: r=q('select public.%s(%s)'%(f,','.join(k+'=>%s'+('::jsonb' if k=='a' else '::uuid' if k in('g','key') else '') for k in a)),*[json.dumps(v) if k=='a' else v for k,v in a.items()])[0][0]; q('release savepoint x'); q('reset role'); return r
    except psycopg2.Error as e: q('rollback to savepoint x'); q('reset role'); return 'ERR '+e.pgerror.split('\n')[0]
clean=lambda:q("delete from ring_game")
def res(g): d,r=q("select done_at is not null,data->'res' from ring_game where id=%s",g)[0]; return (r or {}) if d else None
def ro(g,n): return (q('select open_at is not null,done_at is not null,data from ring_round where game_id=%s and n=%s',g,n) or [(None,None,None)])[0]
here=lambda who,g:not E(see(who,g)) and see(who,g).get('game') is not None
def fire(by,to,rounds=1):
    g=str(uuid.uuid4()); rpc(by,'ring_start',g=g,kind='fire',seats=[{'me':1}]+[{'id':U[x]} for x in to],tz='UTC'); rpc(by,'ring_rounds',g=g,count=rounds); return g
def ans(who,g,n):
    rpc(who,'ring_seen',g=g); k=R(see(who,g),n)['k']; return T(who,g,n,'answer',{'v':7} if k=='num' else {'ink':INK} if k=='ink' else {'t':'an answer'})
def imp(g,n,i): q("update ring_round set data=data||jsonb_build_object('imp',%s::int,'had',true) where game_id=%s and n=%s",i,g,n)
def point(who,g,n,at): T(who,g,n,'point',{'s':at}); return T(who,g,n,'ready',{})
F=[[0,9000]]
# --- two people: what happened to Manu
for count in(1,3):
    clean(); g,_=new('Manu',['Mia'],count); hid('Manu',g,1); hid('Mia',g,1); hunt('Mia',g,1,F)
    t('two: Mia has hunted, no button to go on',more('Mia',g)['may'] is False and not R(see('Mia',g),1)['can']); t('two: and the server says no',E(rpc('Mia','ring_next',g=g,n=1,half=2)) and E(rpc('Manu','ring_next',g=g,n=1,half=2)))
    later(g,500); t('two: weeks later it still waits for Manu',E(rpc('Mia','ring_next',g=g,n=1,half=2)) and E(V('Mia',g,'Manu')) and res(g) is None); t('two: nobody can end it',E(rpc('Mia','ring_end',g=g)) and E(rpc('Manu','ring_end',g=g)))
    hunt('Manu',g,1,[[1,2000]]); t('two: Manu hunts, and the one who hid better wins the round',ro(g,1)[1] and ro(g,1)[2]['win']=={'0':1})
for who,other in(('Mia','Manu'),('Manu','Mia')):
    clean(); g,_=new('Manu',['Mia'],3); hid('Manu',g,1); hid('Mia',g,1); hunt(who,g,1,[[seat(g,other),500]]); rpc(who,'ring_abandon',g=g); z=res(g)
    t(f'two: {who} hunts and leaves: closed, nobody wins',z is not None and z['win']==[] and z['by']=='short'); t('the other one can still see it, no spark was given',here(other,g) and 'fed' not in z)
clean(); g,_=new('Manu',['Mia'],3); hid('Manu',g,1); hid('Mia',g,1); hunt('Manu',g,1,[[1,9000]]); hunt('Mia',g,1); rpc('Mia','ring_abandon',g=g); z=res(g); t('two: the loser leaves later: no winner, the lanterns so far are there',z['win']==[] and z['score']=={'0':1} and [x['n'] for x in see('Manu',g)['game']['rounds']]==[1])
clean(); g,_=new('Manu',['Mia'],3); hid('Manu',g,1); rpc('Mia','ring_seen',g=g); rpc('Mia','ring_abandon',g=g); t('two: left before the first round has opened: it waits for one more',res(g) is None and see('Manu',g)['game']['pause'])
# --- three and six, the host and the others
for W in(['Manu','Mia','Leo'],['Manu','Mia','Leo','Priya','Rosa']):
    clean(); k=len(W); g,_=new('Manu',W[1:],3); [rpc(w,'ring_seen',g=g) for w in W]; [hid(w,g,1) for w in W[:-1]]
    t(f'{k}: the last one has opened the game but not hidden: nobody can start the hunt',E(rpc('Manu','ring_next',g=g,n=1,half=1),'too few') and not ro(g,1)[0])
    hid(W[-1],g,1); t(f'{k}: all have hidden, it opens by itself',ro(g,1)[0])
    [hunt(w,g,1) for w in W[:-1]]; t(f'{k}: nobody can end it before the last one has hunted',all(E(rpc(w,'ring_next',g=g,n=1,half=2)) for w in W) and not ro(g,1)[1])
    t(f'{k}: the number of rounds stands',all(E(rpc('Manu','ring_rounds',g=g,count=n),'fixed') for n in(1,2,5)))
    t(f'{k}: no vote in the first hours, about nobody',all(E(V(a,g,b),'not now') for a in W for b in W if a!=b) and more('Manu',g)['out']=={}); later(g,2.9); t(f'{k}: not after 2 h 54',E(V('Manu',g,W[-1])))
    later(g,.2); need=max(2,(k-1)//2+1); t(f'{k}: after three hours, only about the one who is missing. {need} votes',list(more('Manu',g)['out'])==[str(k-1)] and more('Manu',g)['need']==need and all(E(V('Manu',g,b)) for b in W[1:-1])); t('who is missing can not vote',E(V(W[-1],g,'Manu')))
    V('Manu',g,W[-1]); t('one vote is not enough',here(W[-1],g)); rpc(W[-1],'ring_here',g=g); t('"I am here" changes nothing',more('Manu',g)['out'][str(k-1)]['n']==1)
    T(W[-1],g,1,'look',{}); t('the hunt runs: nobody can vote now',E(V('Mia',g,W[-1]))); q("update ring_turn set at=at-interval '61 seconds' where game_id=%s and k='look' and seat=%s",g,k-1); T(W[-1],g,1,'hunt',{'f':[],'m':[],'over':True}); t('who has played is safe, and round one ends',ro(g,1)[1] and more('Manu',g)['out']=={} and here(W[-1],g))
clean(); W=['Manu','Mia','Leo','Priya','Rosa']; g,_=new('Manu',W[1:],1); [hid(w,g,1) for w in W]; [hunt(w,g,1) for w in W[1:]]; later(g,4)
V('Mia',g,'Manu'); V('Leo',g,'Manu'); t('the host sleeps: two of four are not enough',here('Manu',g)); V('Rosa',g,'Manu'); t('the third one: the host is out, the round is over, somebody of the four has won',not here('Manu',g) and res(g) and res(g)['by']!='short' and 0 not in res(g)['win'])
clean(); g,_=new('Manu',['Mia','Leo'],3); [hid(w,g,1) for w in W[:3]]; hunt('Manu',g,1); hunt('Mia',g,1); later(g,4); V('Manu',g,'Leo'); V('Mia',g,'Leo'); t('three: Leo is voted out, the two play on and round one counts',not here('Leo',g) and res(g) is None and ro(g,1)[1])
t('voted out is out: not by name, not by a link',E(rpc('Manu','ring_add',g=g,seats=[{'id':U['Leo']}])) and not here('Leo',g))
# --- one of three slept: nobody can vote alone
clean(); g,_=new('Manu',['Mia','Leo'],3); [hid(w,g,1) for w in W[:3]]; hunt('Mia',g,1,F); later(g,9); t('one alone has hunted: no vote, no button',more('Mia',g)['out']=={} and E(V('Mia',g,'Manu')) and E(rpc('Mia','ring_next',g=g,n=1,half=2)))
# --- round one starts without friends who never came
clean(); g,_=new('Manu',['Mia','Leo','Priya'],3); hid('Manu',g,1); t('one has hidden: too few to start',E(rpc('Manu','ring_next',g=g,n=1,half=1),'too few')); hid('Mia',g,1); t('Leo and Priya never opened it: the host may start, Mia not',R(see('Manu',g),1)['can'] and more('Manu',g)['may'] and not more('Mia',g)['may']); later(g,3.1); t('the host sleeps: after three hours Mia may',more('Mia',g)['may'])
r=rpc('Mia','ring_next',g=g,n=1,half=1); t('it opens',ro(g,1)[0]); rpc('Leo','ring_seen',g=g); t('Leo comes now: he plays from round two',R(see('Mia',g),1)['need']==[0,1]); hunt('Manu',g,1); hunt('Mia',g,1); t('round two waits for Leo too',ro(g,1)[1] and 2 in R(see('Manu',g),2)['need'] and 3 not in R(see('Manu',g),2)['need'])
hid('Manu',g,2); hid('Mia',g,2); t('and nobody can start round two without him',E(rpc('Manu','ring_next',g=g,n=2,half=1)))
# --- leaving is for good
clean(); g=str(uuid.uuid4()); cd=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1}],grp='true')['game']['code']; rpc('Leo','ring_sit',code=cd); rpc('Mia','ring_sit',code=cd); [hid(w,g,1) for w in W[:3]]; rpc('Manu','ring_next',g=g,n=1,half=1); hunt('Leo',g,1); rpc('Leo','ring_leave',g=g)
t('Leo left in the hunt: the link and the host do not bring him back',rpc('Leo','ring_sit',code=cd) is None and E(rpc('Manu','ring_add',g=g,seats=[{'id':U['Leo']}]),'has left') and not here('Leo',g)); t('the two others go on',res(g) is None)
clean(); g,_=new('Manu',['Mia','Leo'],3); [hid(w,g,1) for w in W[:3]]; rpc('Manu','ring_abandon',g=g,next=2); t('the host hands over and goes, the two go on',host(g)=='Leo' and res(g) is None and not here('Manu',g)); rpc('Leo','ring_leave',g=g); t('and the next one: closed without a winner',res(g)['win']==[] and here('Mia',g))
# --- removing or blocking a friend
for a,b in(('Manu','Mia'),('Mia','Manu')):
    for how in('remove','block'):
        clean(); g,_=new('Manu',['Mia','Leo'],3); [hid(w,g,1) for w in W[:3]]; q('savepoint f'); q("select set_config('request.jwt.claims',%s,true)",json.dumps({'sub':U[a],'role':'authenticated'}))
        if how=='remove': q('delete from circle_people where owner_id=%s and person_id=%s',U[a],U[b])
        else: q('insert into circle_blocks(owner_id,person_id) values(%s,%s)',U[a],U[b])
        t(f'{a} {how}s {b}: {a} is out, {b} plays on',not here(a,g) and here(b,g) and here('Leo',g) and res(g) is None); q('rollback to savepoint f')
# --- Imposter
W4=['Manu','Mia','Leo','Priya']
clean(); g=fire('Manu',W4[1:]); [ans(w,g,1) for w in W4]; imp(g,1,0); point('Manu',g,1,1); point('Mia',g,1,2); t('the host is the imposter and wants to end it: no',E(rpc('Manu','ring_next',g=g,n=1,half=2)) and not ro(g,1)[1]); point('Leo',g,1,0); point('Priya',g,1,0); t('all have pointed: caught',ro(g,1)[2]['how']=='caught' and sorted(res(g)['win'])==[2,3])
clean(); g=fire('Manu',W4[1:],3); [ans(w,g,1) for w in W4]; imp(g,1,1); rpc('Mia','ring_leave',g=g); [point(w,g,1,None) for w in('Manu','Leo','Priya')]; t('the imposter leaves: the round does not count, for nobody',ro(g,1)[1] and ro(g,1)[2]['how']=='left' and ro(g,1)[2]['win']=={} and ro(g,1)[2]['miss']==1 and ro(g,1)[2]['sus']==[] and res(g) is None)
clean(); g=fire('Manu',W4[1:3],3); [ans(w,g,1) for w in W4[:3]]; imp(g,1,1); rpc('Mia','ring_leave',g=g); t('three, the imposter leaves: closed, no winner',res(g)['win']==[] and res(g)['by']=='short')
clean(); g=fire('Manu',W4[1:],1); [ans(w,g,1) for w in W4]; imp(g,1,3); [point(w,g,1,3) for w in W4[:3]]; later(g,3.1); V('Manu',g,'Priya'); V('Mia',g,'Priya'); t('the imposter never plays and is voted out: no lantern',ro(g,1)[2]['how']=='left' and res(g)['score']=={} and res(g)['by']=='nobody')
clean(); g=fire('Manu',W4[1:],3); [rpc(w,'ring_seen',g=g) for w in W4]; [ans(w,g,1) for w in W4[:3]]; t('Priya has read the question: nobody goes on without her',E(rpc('Manu','ring_next',g=g,n=1,half=1)))
clean(); g=fire('Manu',W4[1:],3); [ans(w,g,1) for w in W4[:3]]; r=rpc('Manu','ring_next',g=g,n=1,half=1); t('Priya never came: the host starts',not E(r) and ro(g,1)[0])
# a question that a friend wrote: that friend does not point, and still counts as done
clean(); g=fire('Manu',W4[1:],3); [ans(w,g,1) for w in W4]; imp(g,1,2); q("update ring_round set data=data||'{\"by\":0}' where game_id=%s and n=1",g); point('Mia',g,1,2); point('Leo',g,1,1); later(g,3.1); t('who wrote the question may vote too',more('Manu',g)['out']=={'3':{'n':0,'mine':False}} and more('Manu',g)['need']==2); rpc('Leo','ring_leave',g=g); V('Manu',g,'Priya'); t('three left, one writes, one sleeps: two votes, and then too few',res(g) is None); V('Mia',g,'Priya'); t('closed',res(g)['by']=='short')
clean(); g=fire('Manu',W4[1:],3); [rpc(w,'ring_seen',g=g) for w in W4]; q("update ring_round set data=data||'{\"by\":0}' where game_id=%s and n=1",g); [ans(w,g,1) for w in W4[:3]]; rpc('Priya','ring_leave',g=g); t('three left and one of them wrote the question: it opens, it is not stuck',ro(g,1)[0])
# --- friends without an account
clean(); g=str(uuid.uuid4()); cd=rpc('Manu','ring_start',g=g,kind='hide',seats=[{'me':1}],grp=True,tz='UTC')['game']['code']; K_=[str(uuid.uuid4()) for _ in 'ab']
for k,n in zip(K_,('Tina','Udo')): anon(k,'ring_come',code=cd,name=n)
rm=q("select data->'room'->>'r' from ring_round where game_id=%s and n=1",g)[0][0]; hid('Manu',g,1)
for k in K_: anon(k,'ring_as',g=g,what='put',a={'n':1,'k':'hide','body':{'x':5000,'y':5000,'p':1,'ink':INK,'r':rm}})
t('a guest can not start it for the host',E(anon(K_[0],'ring_as',g=g,what='next',a={'n':1,'half':1}))); rpc('Manu','ring_next',g=g,n=1,half=1); hunt('Manu',g,1); anon(K_[0],'ring_as',g=g,what='put',a={'n':1,'k':'look','body':{}}); q("update ring_turn set at=at-interval '61 seconds' where game_id=%s and k='look' and seat=1",g); anon(K_[0],'ring_as',g=g,what='put',a={'n':1,'k':'hunt','body':{'f':[],'m':[],'over':True}})
t('a guest can not end it before the other one',E(anon(K_[0],'ring_as',g=g,what='next',a={'n':1,'half':2}))); later(g,3.1); V('Manu',g,'Manu') ; r=rpc('Manu','ring_vote_put',g=g,who=2,yes=True); t('one of two votes',not E(r) and r['game']['more']['out']['2']['n']==1); r=anon(K_[0],'ring_as',g=g,what='vote',a={'who':2,'yes':True}); t('the guest votes too: Udo is out and round one is over',not E(r) and ro(g,1)[1] and res(g) is None)
anon(K_[0],'ring_as',g=g,what='leave'); t('the guest leaves: closed, no winner',res(g)['win']==[] and res(g)['by']=='short')
# --- before the start all is open
clean(); g,_=new('Manu',['Mia','Leo'],3); t('before the first round has opened the host may still choose the rounds',not E(rpc('Manu','ring_rounds',g=g,count=5)) and not E(rpc('Manu','ring_rounds',g=g,count=1)))
print(ok,'good',bad,'bad'); sys.exit(bad>0)
