\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
\set QUIET 1
insert into auth.users(id,email) select ('00000000-0000-0000-0000-00000000000'||c)::uuid, c||'@t' from unnest(array['a','b','c','d']) c;
insert into public.circle_me(user_id,name) select id, case left(email,1) when 'a' then 'Ann' when 'b' then 'Ben' when 'c' then 'Cy' else 'Dee' end from auth.users where email like '_@t';
insert into public.circle_people(owner_id,person_id) select x.id,y.id from auth.users x, auth.users y where x.id<>y.id and x.email in ('a@t','b@t') and y.email in ('a@t','b@t');
insert into public.push_me(user_id,tz,lang,quiet) select id,'UTC','en',false from auth.users where email like '_@t';
insert into public.push_on(user_id,url,p256,auth) select id,'https://x.y/'||email,repeat('a',88),repeat('b',22) from auth.users where email like '_@t';
create function pg_temp.me(c text) returns text language sql as $$ select set_config('request.jwt.claim.sub',case when c='' then '' else '00000000-0000-0000-0000-00000000000'||c end,false) $$;
create function pg_temp.ok(t text, b boolean) returns text language sql as $$ select case when b then 'ok   ' else 'BAD  ' end || t $$;
create function pg_temp.bad(t text, s text) returns text language plpgsql as $$ begin execute s; return 'BAD  went through: '||t; exception when others then return 'ok   refused: '||t||' ('||sqlerrm||')'; end $$;
\set g '''10000000-0000-0000-0000-000000000001'''
\set a '''00000000-0000-0000-0000-00000000000a'''
\set l '''20000000-0000-0000-0000-000000000001'''
\set m '''20000000-0000-0000-0000-000000000002'''
create temp table q0 as select pg_temp.me('a') z;
select pg_temp.ok('made and named', public.flower_kin_put(jsonb_build_array(jsonb_build_object('i',:l,'k','uL','t','  Lu<na  ','a',jsonb_build_array('u'),'b',jsonb_build_array('L'))))=1);
select pg_temp.ok('clean name', (select t from public.flower_kin where id=:l)='Lu na');
select pg_temp.ok('a new name', public.flower_kin_put(jsonb_build_array(jsonb_build_object('i',:l,'k','uL','t','Luna','a',jsonb_build_array('u'),'b',jsonb_build_array('L'))))=1);
create temp table q1 as select public.flower_give2(:g,'00000000-0000-0000-0000-00000000000b',null,'~uL5','red','hi','sd') z;
select pg_temp.ok('goes along', public.flower_kin_on(:g, jsonb_build_object('uL',:l,'pC',:l)));
create temp table q2 as select pg_temp.me('b') z;
select pg_temp.ok('a friend gets name and maker', (select x#>>'{come,0,kn,uL,t}'='Luna' and x#>>'{come,0,kn,uL,by}'='Ann' and x#>'{come,0,kn,pC}' is null from (select public.flower_json(public.flower_me()) x) q));
select pg_temp.ok('no renaming by others', public.flower_kin_put(jsonb_build_array(jsonb_build_object('i',:l,'k','uL','t','Mine','a',jsonb_build_array('u'),'b',jsonb_build_array('L'))))=0);
select pg_temp.ok('a child', public.flower_kin_put(jsonb_build_array(jsonb_build_object('i',:m,'k','pL','t','Solveig','a',jsonb_build_array('uL',:l),'b',jsonb_build_array('p'))))=1);
select pg_temp.ok('the maker of the parent hears it', exists(select 1 from public.glad where to_id=:a and kind='back' and thing=:m and x->>'p'='Luna'));
select pg_temp.ok('with a notice', (select string_agg(kind,',') from public.push_news where user_id=:a)='answer');
create temp table q3 as select pg_temp.me('a') z;
select pg_temp.ok('the news are there', public.glad_news()#>>'{news,0,kind}'='back');
select pg_temp.ok('push still there', (select public.push_there(:a,'answer',:m)));
select pg_temp.ok('the page', (select j#>>'{down,0,t}'='Solveig' and j#>>'{down,0,by}'='Ben' and j#>>'{me,me}'='true' from (select public.flower_kin_see(:l) j) q));
create temp table q4 as select pg_temp.me('c') z;
select pg_temp.ok('a stranger sees no names of people and no children', (select j#>>'{me,by}' is null and jsonb_array_length(j->'down')=0 from (select public.flower_kin_see(:l) j) q));
-- it went to somebody with its name: the name stays. A name given later is read by friends only
select pg_temp.me('a');
select pg_temp.ok('the name stays', public.flower_kin_put(jsonb_build_array(jsonb_build_object('i',:l,'k','uL','t','Mean','a',jsonb_build_array('u'),'b',jsonb_build_array('L'))))=0 and (select t='Luna' and fx from public.flower_kin where id=:l));
select public.flower_kin_put('[{"i":"20000000-0000-0000-0000-000000000009","k":"pC","t":"","a":["p"],"b":["C"]}]');
select public.flower_give2('10000000-0000-0000-0000-000000000009','00000000-0000-0000-0000-00000000000b',null,'~pC5','red','','sd') is null;
select public.flower_kin_on('10000000-0000-0000-0000-000000000009','{"pC":"20000000-0000-0000-0000-000000000009"}');
select pg_temp.ok('a first name is still possible', public.flower_kin_put('[{"i":"20000000-0000-0000-0000-000000000009","k":"pC","t":"Late","a":["p"],"b":["C"]}]')=1);
select pg_temp.me('b');
select pg_temp.ok('a friend reads it', public.flower_kin_see('20000000-0000-0000-0000-000000000009')#>>'{me,t}'='Late');
select pg_temp.me('c');
select pg_temp.ok('nobody else does', public.flower_kin_see('20000000-0000-0000-0000-000000000009')#>>'{me,t}' is null);
-- opened quietly, or a heavy day: nobody hears of the child
select pg_temp.me('b');
delete from public.glad;
select public.glad_send('hush','10000000-0000-0000-0000-000000000009');
select public.flower_kin_put('[{"i":"20000000-0000-0000-0000-000000000010","k":"pp","t":"","a":["pC","20000000-0000-0000-0000-000000000009"],"b":["p"]}]');
select pg_temp.ok('quiet: no news', not exists(select 1 from public.glad));
select public.flower_kin_put('[{"i":"20000000-0000-0000-0000-000000000011","k":"pL","t":"","q":1,"a":["uL","20000000-0000-0000-0000-000000000001"],"b":["p"]}]');
select pg_temp.ok('heavy day: no news', not exists(select 1 from public.glad));
delete from auth.users where id=:a;
create temp table q5 as select pg_temp.me('b') z;
select pg_temp.ok('the account is gone, the flower stays', (select j#>>'{up,0,t}'='Luna' and j#>>'{up,0,by}' is null from (select public.flower_kin_see(:m) j) q));
