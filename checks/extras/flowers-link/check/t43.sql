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
create temp table q0 as select pg_temp.me('a') z;
create temp table r1 as select public.flower_link_make(:g,'a1b2','red','w1','1aaaaaaaabbbbbbbb',' hi   you ',3)#>'{all,links,0}' j;
select pg_temp.ok('the link is there', (select j->>'line'='hi you' and j->>'room'='3' and j->'who'='[]' from r1));
select pg_temp.ok('twice is once', jsonb_array_length(public.flower_link_make(:g,'a1b2')#>'{all,links}')=1);
select pg_temp.bad('51 people', $$select public.flower_link_make(gen_random_uuid(),'a1','','','','',51)$$);
select pg_temp.bad('a seed', $$select public.flower_link_make(gen_random_uuid(),'a1','','sd')$$);
select j->>'code' c from r1 \gset
\set c '''':c''''
select pg_temp.ok('own', public.flower_link_look(:c)->>'s'='own' and public.flower_link_take(:c,'aaaaaaaaaaaaaaaa',gen_random_uuid())->>'s'='own');
create temp table q1 as select pg_temp.me('') z;
select pg_temp.ok('a guest sees it', public.flower_link_look(:c,'k111111111111111')@>'{"s":"open","from":"Ann","k":"a1b2"}');
select pg_temp.ok('looking takes nothing', not exists(select 1 from public.flower_claim));
select pg_temp.ok('a guest takes it', public.flower_link_take(:c,'k111111111111111','20000000-0000-0000-0000-000000000001')='{"s":"have","g":"20000000-0000-0000-0000-000000000001"}');
select pg_temp.ok('twice is one', public.flower_link_take(:c,'k111111111111111',gen_random_uuid())->>'g'='20000000-0000-0000-0000-000000000001');
select pg_temp.ok('says a name and what did good', public.flower_link_say(:c,'k111111111111111',' Mia ','{"on":"flower","i":1,"z":3}',true));
select pg_temp.ok('kept clean', (select name='Mia' and x='{"on":"flower","i":1}' and not wish from public.flower_claim));
select pg_temp.ok('a strange key says nothing', not public.flower_link_say(:c,'k999999999999999','X'));
create temp table q2 as select pg_temp.me('b') z;
select pg_temp.ok('a friend takes it, as a gift', public.flower_link_take(:c,'k222222222222222','20000000-0000-0000-0000-000000000002')#>>'{all,come,0,id}'='20000000-0000-0000-0000-000000000002');
select pg_temp.ok('no notice "Flowers from"', not exists(select 1 from public.push_news where kind='gift'));
select pg_temp.ok('touch lands on the link', public.glad_send('touch','20000000-0000-0000-0000-000000000002',3,null,'{"on":"words"}'));
select pg_temp.ok('on the row, no sign', (select x->>'on'='words' from public.flower_claim where name is null) and not exists(select 1 from public.glad));
select public.flower_plant('20000000-0000-0000-0000-000000000002',current_date) is null;
create temp table q3 as select pg_temp.me('c') z;
select pg_temp.ok('a stranger takes the last one', public.flower_link_take(:c,'k333333333333333','20000000-0000-0000-0000-000000000003')#>>'{all,come,0,name}'='Ann');
select pg_temp.ok('and may ask to be friends', public.flower_link_say(:c,'k333333333333333',null,null,true));
create temp table q4 as select pg_temp.me('d') z;
select pg_temp.ok('all gone', public.flower_link_take(:c,'k444444444444444',gen_random_uuid())='{"s":"full"}' and public.flower_link_look(:c,'k444444444444444')@>'{"s":"full","k":"a1b2"}');
create temp table q5 as select pg_temp.me('a') z;
create temp table r2 as select public.flower_all()#>'{all}' j;
select pg_temp.ok('the giver sees all three', (select j#>>'{links,0,who,0,name}'='Mia' and j#>>'{links,0,who,1,name}'='Ben' and j#>>'{links,0,who,2,wish}'='true' and j#>>'{links,0,miss}'='true' and j#>'{links,0,who,2,f}' is null from r2));
select pg_temp.ok('"gave" stays empty', (select j->'gave'='[]' from r2));
select pg_temp.ok('one notice, soon', (select count(*)=1 and bool_and(due < now()+interval '6 minutes') from public.push_news where user_id=:a and kind='taken'));
update public.push_news set due=now()-interval '1 second';
select pg_temp.ok('it may go out', public.push_there(:a,'taken',:g));
select pg_temp.ok('friends after both said yes', public.flower_link_set(:g,'add','20000000-0000-0000-0000-000000000003')#>'{all,links,0,who,2,f}' is not null);
select pg_temp.ok('both ways', public.cir_linked('00000000-0000-0000-0000-00000000000c',:a));
select pg_temp.bad('add a guest', $$select public.flower_link_set('10000000-0000-0000-0000-000000000001','add','20000000-0000-0000-0000-000000000001')$$);
select pg_temp.ok('hide a name', jsonb_array_length(public.flower_link_set(:g,'hide','20000000-0000-0000-0000-000000000001')#>'{all,links,0,who}')=2);
select public.flower_link_set(:g,'seen') is null;
select pg_temp.ok('seen: no notice, no news', not public.push_there(:a,'taken',:g) and public.flower_all()#>'{all,links,0,who,1,new}' is null);
select pg_temp.ok('five more', public.flower_link_set(:g,'more')#>>'{all,links,0,room}'='8');
create temp table q6 as select pg_temp.me('d') z;
select pg_temp.bad('a stranger stops it', $$select public.flower_link_set('10000000-0000-0000-0000-000000000001','stop')$$);
select pg_temp.ok('now there is one', public.flower_link_look(:c,'k444444444444444')->>'s'='open');
insert into public.circle_blocks(owner_id,person_id) values (:a,'00000000-0000-0000-0000-00000000000d');
select pg_temp.ok('blocked = all gone', public.flower_link_take(:c,'k444444444444444',gen_random_uuid())->>'s'='full');
delete from public.circle_blocks;
create temp table q7 as select pg_temp.me('') z;
select public.flower_link_take(:c,'k444444444444444','20000000-0000-0000-0000-000000000004') is null;
create temp table q8 as select pg_temp.me('d') z;
select pg_temp.ok('a guest gets an account: the same bunch', public.flower_link_take(:c,'k444444444444444',gen_random_uuid())#>>'{all,come,0,id}'='20000000-0000-0000-0000-000000000004' and (select count(*)=4 from public.flower_claim));
create temp table q9 as select pg_temp.me('a') z;
select public.flower_link_set(:g,'stop') is null;
create temp table q10 as select pg_temp.me('') z;
select pg_temp.ok('stopped', public.flower_link_look(:c,'k555555555555555')->>'s'='full' and public.flower_link_look(:c,'k111111111111111')->>'s'='have');
-- without a number there is room for fifty. Taken quietly: no name, until they say one. Thank you to everybody, once
select pg_temp.me('a');
create temp table o1 as select public.flower_link_make('10000000-0000-0000-0000-000000000077','a1b2')#>'{all,links,0}' j;
select pg_temp.ok('room for fifty', j->>'room'='50') from o1;
select pg_temp.me('b');
select pg_temp.ok('taken quietly', public.flower_link_take(j->>'code','k222222222222222','20000000-0000-0000-0000-000000000077',null,true)->>'s'='have') from o1;
select pg_temp.ok('the touch works', public.glad_send('touch','20000000-0000-0000-0000-000000000077',3,null,'{"on":"all"}'));
select pg_temp.me('a');
create temp table o2 as select (select e from jsonb_array_elements(public.flower_all()#>'{all,links}') e where e->>'id'='10000000-0000-0000-0000-000000000077') j;
select pg_temp.ok('no name, no person', j#>>'{who,0,name}' is null and j#>>'{who,0,f}' is null and j#>>'{who,0,x,on}'='all') from o2;
select pg_temp.me('c');
select public.flower_link_take(j->>'code','k333333333333333','20000000-0000-0000-0000-000000000078') is null from o1;
select pg_temp.me('a');
delete from public.glad;
select public.flower_link_set('10000000-0000-0000-0000-000000000077','thank') is null;
select public.flower_link_set('10000000-0000-0000-0000-000000000077','thank') is null;
select pg_temp.ok('thanks go to the friend with a name, once', (select count(*)=1 and min(to_id::text)='00000000-0000-0000-0000-00000000000c' from public.glad where kind='day'));
select pg_temp.me('b');
select pg_temp.ok('wants to be friends: now the name is there', public.flower_link_say(j->>'code','k222222222222222',null,null,true)) from o1;
select pg_temp.ok('no longer quiet', not (select hush from public.flower_claim where id='20000000-0000-0000-0000-000000000077'));
select pg_temp.me('a');
delete from auth.users where id=:a;
create temp table q11 as select pg_temp.me('d') z;
select pg_temp.ok('the giver is gone, the flowers stay', public.flower_all()#>>'{all,come,0,k}'='a1b2' and public.flower_link_look(:c) is null);
