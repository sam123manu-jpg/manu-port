# The rules of "Can you find her?" (migrate-70) on a local test database with every earlier file. Never against the real one.
# python3 dare70.py   (server: port 5497, socket /tmp/hpg, database tpl; it is rolled back at the end)
import psycopg2, json, uuid, sys
C = psycopg2.connect(host='/tmp/hpg', port=5497, user='postgres', dbname='tpl'); c = C.cursor(); U = {}; ok = bad = 0
def t(n, v):
    global ok, bad
    if v: ok += 1
    else: bad += 1; print('BAD ', n)
def q(s, *a): c.execute(s, a or None); return c.fetchall() if c.description else None
TY = {'g': '::uuid', 'try': '::uuid', 'keys': '::uuid[]', 'seats': '::jsonb', 'body': '::jsonb', 'key': '::uuid'}
def R(who, f, **a):
    q('reset role'); q("select set_config('request.jwt.claims',%s,true)", json.dumps({'sub': U[who], 'role': 'authenticated'}) if who else ''); q('set local role ' + ('authenticated' if who else 'anon')); q('savepoint x')
    try:
        r = q('select public.%s(%s)' % (f, ','.join('"%s"=>%%s%s' % (k, TY.get(k, '')) for k in a)), *[json.dumps(v) if TY.get(k) == '::jsonb' else v for k, v in a.items()])[0][0]
        q('release savepoint x'); q('reset role'); q("select set_config('ring.guest','',true)"); return r
    except psycopg2.Error as e: q('rollback to savepoint x'); q('reset role'); return 'ERR ' + e.pgerror.split('\n')[0]
E_ = lambda r, w='': isinstance(r, str) and r.startswith('ERR') and w in r
N = 'Manu Mia Leo Zoe'.split()
for n in N:
    U[n] = q("insert into auth.users(email,email_confirmed_at) values(%s,now()) returning id", uuid.uuid4().hex + '@x.y')[0][0]; q('insert into circle_me(user_id,name) values(%s,%s)', U[n], n)
for a in N[:3]:
    for b in N[:3]:
        if a != b: q('insert into circle_people(owner_id,person_id,own) values(%s,%s,true)', U[a], U[b])
for n in ('Manu',): q("insert into push_me(user_id) values(%s)", U[n]); q("insert into push_on(user_id,url,p256,auth) values(%s,%s,%s,%s)", U[n], 'https://x.y/' + uuid.uuid4().hex, 'p' * 88, 'a' * 22)
INK = [[0x445533, 0, 200, 200, 4, 4]]
seat = lambda g, who: q('select seat from ring_seat where game_id=%s and user_id=%s', g, U[who])[0][0]
room = lambda g, n: q("select data->'room'->>'r' from ring_round where game_id=%s and n=%s", g, n)[0][0]
T = lambda who, g, n, k, body: R(who, 'ring_turn_put', g=g, n=n, k=k, body=body)
def hid(who, g, x=5000): return T(who, g, 1, 'hide', {'x': x, 'y': 5000, 'p': 1, 'ink': INK, 'r': room(g, 1), 'say': 'I was the lamp.'})
def look(who, g):
    T(who, g, 1, 'look', {}); q("update ring_turn set at=at-interval '20 seconds' where game_id=%s and n=1 and k='look' and seat=%s", g, seat(g, who))
def game(*friends):
    g = str(uuid.uuid4()); R('Manu', 'ring_start', g=g, kind='hide', seats=[{'me': 1}] + [{'id': U[x]} for x in friends], tz='Europe/Lisbon'); hid('Manu', g, 3000)
    for f in friends: r = hid(f, g)
    return g
done_at = lambda g: q('select done_at from ring_round where game_id=%s and n=1', g)[0][0]
age = lambda tr, s: q("update art_try set at=at-make_interval(secs=>%s) where id=%s", s, tr)
news = lambda: q("select count(*), max(due - now()) from push_news where user_id=%s and kind='dare'", U['Manu'])[0]

# two hiders: Mia finds Manu's after 12 s, then the round is over
g = game('Mia'); R('Manu', 'ring_next', g=g, n=1, half=1)
t('no dare while the hunt runs', E_(R('Manu', 'hide_dare', g=g, n=1), 'not yet'))
look('Mia', g); look('Manu', g)
T('Mia', g, 1, 'hunt', {'f': [[seat(g, 'Manu'), 12000]], 'm': [], 'over': True}); T('Manu', g, 1, 'hunt', {'f': [], 'm': [], 'over': True})
t('the round is over', done_at(g) is not None)
t('only who sits there', E_(R('Zoe', 'hide_dare', g=g, n=1), 'no seat'))
t('not without an account', E_(R(None, 'hide_dare', g=g, n=1), 'permission'))
r = R('Manu', 'hide_dare', g=g, n=1); t('Manu gets a link', not E_(r) and r.get('code')); code = r['code']
t('the same link again', R('Manu', 'hide_dare', g=g, n=1)['code'] == code)
p = R(None, 'hide_dare_peek', code=code); J = json.dumps(p)
t('peek: who, the room, the time to beat', p['from'] == 'Manu' and p['room']['r'] and p['all'] >= 60000 and p['best'] == 12000 and p['n'] == 0)
t('peek: never where she is, no names', 'e' not in p and 'top' not in p and '3000' not in json.dumps(p.get('room')) and 'ink' not in J)
t('a name first', E_(R(None, 'hide_dare_begin', code=code, name='  '), 'no name'))
b = R(None, 'hide_dare_begin', code=code, name='  Leo   B '); t('then her place comes', b['e']['x'] == 3000 and b['try'] and b['counted'])
b2 = R(None, 'hide_dare_begin', code=code, **{'try': b['try']}); t('a reload goes on with the same clock', b2['try'] == b['try'] and b2['past'] >= 0 and not b2['over'])
age(b['try'], 20)
d = R(None, 'hide_dare_done', **{'try': b['try']}, code=code, hit=True, ms=18000, misses=1)
t('the time is the phone\'s, plus 3 s for the wrong tap', d['res'] == 21000 and d['hit'] and d['found'] == 1 and d['top'][0]['name'] == 'Leo B' and d['top'][0]['you'] and d['you']['place'] == 1)
t('time to beat stays the quickest', d['best'] == 12000)
t('one word on the phone, soon', news()[0] == 1 and news()[1].total_seconds() <= 45)
t('said once: the same hunt again changes nothing', R(None, 'hide_dare_done', **{'try': b['try']}, code=code, hit=True, ms=2000)['res'] == 21000)
b3 = R(None, 'hide_dare_begin', code=code, name='Ana'); age(b3['try'], 30)
d = R(None, 'hide_dare_done', **{'try': b3['try']}, code=code, hit=True, ms=2000, misses=0)
t('a phone can not claim far less than the clock of the server', d['res'] >= 24900)
t('no second alert at once', news()[0] == 1)
b4 = R(None, 'hide_dare_begin', code=code, name='Bo'); age(b4['try'], 20)
d = R(None, 'hide_dare_done', **{'try': b4['try']}, code=code, hit=True, ms=19000, misses=20)
t('too many wrong taps: not found', not d['hit'] and 'res' not in d and d['n'] == 3 and d['found'] == 2)
q('delete from push_news'); b5 = R(None, 'hide_dare_begin', code=code, name='Cy'); age(b5['try'], 5); R(None, 'hide_dare_done', **{'try': b5['try']}, code=code, hit=True, ms=5000)
t('after the first alert was sent, the next waits three hours', news()[0] == 1 and news()[1].total_seconds() > 3600)
p = R(None, 'hide_dare_peek', code=code, **{'try': b['try']}); t('after my own try: names and times, and her place', p['done'] and p['e']['x'] == 3000 and [x['name'] for x in p['top']][0] == 'Cy' and p['you']['ms'] == 21000 and p['best'] == 5000)
s = R('Manu', 'hide_dare_begin', code=code); t('the sender may look, and does not stand in the list', s['counted'] is False)
m = R('Mia', 'hide_dare_begin', code=code); t('who was in that round may look, not counted', m['counted'] is False)
R('Mia', 'hide_dare_done', **{'try': m['try']}, code=code, hit=True, ms=100)
t('not counted: not in the list', R(None, 'hide_dare_peek', code=code)['n'] == 4)
z = R('Zoe', 'hide_dare_begin', code=code); t('an account needs no typed name', z['counted'] and q('select name from art_try where id=%s', z['try'])[0][0] == 'Zoe')
age(z['try'], 400)
L = R('Manu', 'hide_dares'); t('the sender reads every try, also a hunt left in the middle', len(L) == 1 and L[0]['n'] == 5 and len(L[0]['tries']) == 5 and any(x['name'] == 'Zoe' and not x['hit'] for x in L[0]['tries']))
t('nobody else reads my list', R('Leo', 'hide_dares') == [] and E_(R(None, 'hide_dares'), 'permission'))
q('delete from auth.users where id=%s', U['Zoe']); t('a name goes with the account', q('select name from art_try where id=%s', z['try'])[0][0] is None)
# ten and more through one link: everybody is kept, five are shown
for i in range(12):
    x = R(None, 'hide_dare_begin', code=code, name='F%d' % i); age(x['try'], 10 + i); R(None, 'hide_dare_done', **{'try': x['try']}, code=code, hit=True, ms=(10 + i) * 1000)
L = R('Manu', 'hide_dares'); p = R(None, 'hide_dare_peek', code=code, **{'try': x['try']})
t('seventeen tries: all for the sender, five and me for a friend', L[0]['n'] == 17 and len(L[0]['tries']) == 17 and len(p['top']) == 5 and p['you']['place'] > 5)
# the game is gone: the dare stays
q('delete from ring_game where id=%s', g); t('the dare stays when the game is gone', R(None, 'hide_dare_peek', code=code)['from'] == 'Manu' and R(None, 'hide_dare_begin', code=code, name='Late')['e']['x'] == 3000)
t('a stranger can not close it', R('Leo', 'hide_dare_close', code=code) is False)
t('the sender closes it', R('Manu', 'hide_dare_close', code=code) is True and R(None, 'hide_dare_peek', code=code) is None and R(None, 'hide_dare_begin', code=code, name='x') is None and R('Manu', 'hide_dares') == [])
# three hiders: times in the round do not compare, so nothing to beat yet; and the wall of drawings does not take a dare
g = game('Mia', 'Leo'); R('Manu', 'ring_next', g=g, n=1, half=1)
for w in ('Manu', 'Mia', 'Leo'):
    look(w, g); T(w, g, 1, 'hunt', {'f': [], 'm': [], 'over': True})
r = R('Mia', 'hide_dare', g=g, n=1); p = R(None, 'hide_dare_peek', code=r['code']); t('three hiders: no time to beat yet', 'best' not in p and p['from'] == 'Mia')
t('the drawing pages see nothing secret', 'ink' not in json.dumps(R(None, 'art_peek', code=r['code'])))
k = str(uuid.uuid4()); st = seat(g, 'Leo'); q('update ring_seat set user_id=null where game_id=%s and seat=%s', g, st); q('update ring_seat set guest=public.ring_hash(%s), name=%s where game_id=%s and seat=%s', k, 'Leo', g, st)
x = R(None, 'hide_dare_begin', code=r['code'], name='Leo', keys=[k]); t('a guest of that round is known by the key of the phone', x['counted'] is False)
print(ok, 'right,', bad, 'BAD'); C.rollback(); sys.exit(1 if bad else 0)
