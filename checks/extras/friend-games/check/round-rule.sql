-- The round rule (migrate-35), tried in a test database that has everything up to 35: psql -q -At -f round-rule.sql. Every line must say "ok", none "BAD". People come one after the other, leave, come late, sleep Since migrate-41 (28 Dec) this file only describes the rules up to 35: the rules of today are tried by sql37.py, sql40.py and fair41.py
\set ON_ERROR_STOP 1
create or replace function pg_temp.me(i int) returns void language sql as $$ select set_config('request.jwt.claims', json_build_object('sub', ('00000000-0000-4000-8000-00000000000'||i))::text, false), set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000'||i,false) $$;
create or replace function pg_temp.id(i int) returns uuid language sql as $$ select ('00000000-0000-4000-8000-00000000000'||i)::uuid $$;
create or replace function pg_temp.ok(n text, b boolean) returns void language plpgsql as $$ begin if b is not true then raise warning 'BAD %', n; else raise info 'ok  %', n; end if; end $$;
insert into auth.users(id, email) select pg_temp.id(i), 'u'||i||'@t' from generate_series(1,8) i on conflict do nothing;
insert into circle_me(user_id, name) select pg_temp.id(i), (array['Manu','Mia','Leo','Tom','Ana','Ben','Cleo','Dan'])[i] from generate_series(1,8) i on conflict do nothing;
insert into circle_people(owner_id, person_id) select pg_temp.id(a), pg_temp.id(b) from generate_series(1,8) a, generate_series(1,8) b where a<>b on conflict do nothing;
create or replace function pg_temp.act(i int, g uuid, n int, k text, b jsonb) returns jsonb language plpgsql as $$ declare j jsonb; begin perform pg_temp.me(i); j := public.ring_turn_put(g,n,k,b); return j->'game'; end $$;
create or replace function pg_temp.look(i int, g uuid) returns jsonb language plpgsql as $$ begin perform pg_temp.me(i); perform public.ring_seen(g); return public.ring_one(g)->'game'; end $$;
create or replace function pg_temp.err(q text) returns text language plpgsql as $$ begin execute q; return ''; exception when others then return sqlerrm; end $$;
create or replace function pg_temp.ans(j jsonb, n int) returns jsonb language sql as $$ select case r->>'k' when 'num' then '{"v":7}'::jsonb when 'ink' then '{"ink":[[1,1,100,100,20,20]]}'::jsonb else jsonb_build_object('t','an answer') end from jsonb_array_elements(j->'rounds') r where (r->>'n')::int=n $$;
create or replace function pg_temp.r(j jsonb, n int) returns jsonb language sql as $$ select r from jsonb_array_elements(j->'rounds') r where (r->>'n')::int=n $$;
do $$ declare g uuid := gen_random_uuid(); j jsonb; q jsonb; x int; e text; imp int; begin
  -- three friends in the app, one after the other
  perform pg_temp.me(1); j := public.ring_start(g,'fire',jsonb_build_array('{"me":1}'::jsonb, jsonb_build_object('id',pg_temp.id(2)), jsonb_build_object('id',pg_temp.id(3))))->'game';
  perform pg_temp.ok('host has a question', pg_temp.r(j,1)->>'my' is not null); perform pg_temp.ok('need all three', pg_temp.r(j,1)->'need'='[0,1,2]');
  perform pg_temp.me(2); j := public.ring_one(g)->'game'; perform pg_temp.ok('Mia has no question before she opens it', pg_temp.r(j,1)->>'my' is null and not (pg_temp.r(j,1) ? 'q'));
  perform pg_temp.ok('and can not answer', pg_temp.err(format('select public.ring_turn_put(%L,1,''answer'',''{"t":"x y"}'')',g))='look first');
  j := pg_temp.look(1,g); j := pg_temp.act(1,g,1,'answer',pg_temp.ans(j,1)); perform pg_temp.ok('one answer', pg_temp.r(j,1)->'in'='[0]');
  perform pg_temp.ok('too few', pg_temp.err(format('select public.ring_next(%L,1,1)',g))='too few');
  j := pg_temp.look(2,g); perform pg_temp.ok('Mia has one now', pg_temp.r(j,1)->>'my' is not null); perform pg_temp.ok('Mia is in the middle', pg_temp.r(j,1)->'busy'='[1]');
  j := pg_temp.act(2,g,1,'answer',pg_temp.ans(j,1)); perform pg_temp.ok('still asks', pg_temp.r(j,1)->>'ph'='ask');
  j := pg_temp.look(3,g); j := pg_temp.act(3,g,1,'answer',pg_temp.ans(j,1)); perform pg_temp.ok('opens by itself', pg_temp.r(j,1)->>'ph'='argue' and pg_temp.r(j,1)->'need'='[0,1,2]' and pg_temp.r(j,1)->'in'='[]');
  perform pg_temp.ok('point first', pg_temp.err(format('select public.ring_turn_put(%L,1,''ready'',''{}'')',g))='point first');
  j := pg_temp.act(3,g,1,'point','{"s":0}'); j := pg_temp.act(3,g,1,'ready','{}'); j := pg_temp.act(2,g,1,'point','{"s":0}'); j := pg_temp.act(2,g,1,'ready','{}');
  perform pg_temp.ok('not the host', pg_temp.err(format('select public.ring_next(%L,1,2)',g))='not your game');
  perform pg_temp.me(1); perform pg_temp.ok('a tap that was meant for the first half', pg_temp.err(format('select public.ring_next(%L,1,1)',g))='too late');
  j := public.ring_next(g,1,2)->'game'; perform pg_temp.ok('the host ends it', pg_temp.r(j,1)->>'ph'='done' and pg_temp.r(j,2)->>'ph'='ask'); q := pg_temp.r(j,1); raise info 'round one: % win %', q->>'how', q->'win';
  imp := (q->>'imp')::int; perform pg_temp.ok('stars', case q->>'how' when 'caught' then q->'win'='{"1":1,"2":1}' when 'away' then q->'win'=jsonb_build_object(imp::text,2) else false end);
  -- round two: Leo sleeps. Need is all three, because all did something
  perform pg_temp.ok('need of round two', pg_temp.r(j,2)->'need'='[0,1,2]');
  -- Tom comes later
  perform pg_temp.me(1); j := public.ring_add(g, jsonb_build_array(jsonb_build_object('id',pg_temp.id(4))))->'game'; perform pg_temp.ok('Tom is not waited for before he looks', pg_temp.r(j,2)->'need'='[0,1,2]');
  j := pg_temp.look(4,g); perform pg_temp.ok('now he is', pg_temp.r(j,2)->'need'='[0,1,2,3]' and pg_temp.r(j,2)->>'my' is not null);
  j := pg_temp.look(1,g); j := pg_temp.act(1,g,2,'answer',pg_temp.ans(j,2)); j := pg_temp.look(2,g); j := pg_temp.act(2,g,2,'answer',pg_temp.ans(j,2)); j := pg_temp.act(4,g,2,'answer',pg_temp.ans(j,2));
  perform pg_temp.ok('waits for Leo', pg_temp.r(j,2)->>'ph'='ask');
  perform pg_temp.me(1); j := public.ring_next(g,2,1)->'game'; perform pg_temp.ok('host goes on without Leo', pg_temp.r(j,2)->>'ph'='argue' and pg_temp.r(j,2)->'need'='[0,1,3]');
  perform pg_temp.me(3); perform pg_temp.ok('Leo came later', pg_temp.err(format('select public.ring_turn_put(%L,2,''point'',''{"s":0}'')',g))='you came later');
  j := pg_temp.act(3,g,2,'line','{"t":"I am late"}'); perform pg_temp.ok('but he may talk', jsonb_array_length(pg_temp.r(j,2)->'lines')=1);
  -- the host leaves in the middle: goes on, somebody else is host
  perform pg_temp.me(1); perform public.ring_leave(g); j := pg_temp.look(2,g); perform pg_temp.ok('Mia is host now', (j->>'mine')::boolean); perform pg_temp.ok('no pause with three', not (j->>'pause')::boolean);
  j := pg_temp.act(2,g,2,'point','{"s":3}'); j := pg_temp.act(2,g,2,'ready','{}'); j := pg_temp.act(4,g,2,'point','{"s":1}'); j := pg_temp.act(4,g,2,'ready','{}'); perform pg_temp.ok('two are sure, round over', pg_temp.r(j,2)->>'ph'='done' and pg_temp.r(j,3)->>'ph'='ask');
  perform pg_temp.me(3); perform public.ring_leave(g); j := pg_temp.look(2,g); perform pg_temp.ok('two left: pause, not the end', (j->>'pause')::boolean and j->>'done' is null);
  j := public.ring_add(g, jsonb_build_array(jsonb_build_object('id',pg_temp.id(3)), jsonb_build_object('id',pg_temp.id(1))))->'game'; perform pg_temp.ok('they come back to their chairs', not (j->>'pause')::boolean and jsonb_array_length(j->'seats')=4);
end $$;
do $$ declare g uuid := gen_random_uuid(); j jsonb; c text; i int; begin
  -- one link for a group: seven people
  delete from circle_people where owner_id=pg_temp.id(1) and person_id=pg_temp.id(8);
  perform pg_temp.me(1); j := public.ring_start(g,'fire',jsonb_build_array('{"me":1}'::jsonb, jsonb_build_object('id',pg_temp.id(2))), true)->'game'; c := j->>'code'; perform pg_temp.ok('picked friend stays with a link', jsonb_array_length(j->'seats')=2 and (j->>'free')::int=4 and c is not null);
  j := pg_temp.look(1,g); j := pg_temp.act(1,g,1,'answer',pg_temp.ans(j,1)); 
  for i in 3..4 loop perform pg_temp.me(i); j := public.ring_sit(c)->'game'; perform pg_temp.ok('sits '||i, j is not null); j := pg_temp.look(i,g); j := pg_temp.act(i,g,1,'answer',pg_temp.ans(j,1)); end loop;
  j := pg_temp.look(2,g); j := pg_temp.act(2,g,1,'answer',pg_temp.ans(j,1)); perform pg_temp.ok('all here are done, but the link is open', pg_temp.r(j,1)->>'ph'='ask' and (j->>'way')::boolean and (pg_temp.r(j,1)->>'can')::boolean);
  -- the host leaves: the link goes on
  perform pg_temp.me(1); perform public.ring_leave(g); j := pg_temp.look(2,g); perform pg_temp.ok('the new host does not see the old link', j->>'code' is null and (j->>'free')::int=2 and (j->>'mine')::boolean);
  perform pg_temp.me(5); perform pg_temp.ok('peek', public.ring_peek(c)->>'from'='Manu'); j := public.ring_sit(c)->'game'; perform pg_temp.ok('the link still works', j is not null);
  perform pg_temp.me(1); j := public.ring_sit(c)->'game'; perform pg_temp.ok('the old host comes back by the own link, to the old chair', (select x->>'s' from jsonb_array_elements(j->'seats') x where x ? 'me')='0' and (j->>'free')::int=0);
  perform pg_temp.me(6); perform pg_temp.ok('the seventh has no place', public.ring_sit(c) is null and public.ring_peek(c) is null);
end $$;
do $$ declare g uuid; j jsonb; n int:=0; h int[]:='{0,0,0,0,0}'; i int; begin
  -- who is the odd one in round one, five by link, one after the other
  for n in 1..300 loop g:=gen_random_uuid(); delete from ring_game; perform pg_temp.me(1); j := public.ring_start(g,'fire',jsonb_build_array('{"me":1}'::jsonb,jsonb_build_object('id',pg_temp.id(2)),jsonb_build_object('id',pg_temp.id(3)),jsonb_build_object('id',pg_temp.id(4)),jsonb_build_object('id',pg_temp.id(5))))->'game';
    for i in reverse 5..2 loop perform pg_temp.look(i,g); end loop; i := (select (data->>'imp')::int from ring_round where game_id=g); h[i+1]:=h[i+1]+1; end loop; raise info 'odd one by seat (opened 0,4,3,2,1): %', h;
end $$;
select count(*) push from push_news;
