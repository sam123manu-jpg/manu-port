\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
\set QUIET 1
insert into auth.users(id,email) values ('00000000-0000-0000-0000-00000000000a','a@t'),('00000000-0000-0000-0000-00000000000b','b@t'),('00000000-0000-0000-0000-00000000000c','c@t');
insert into public.circle_me(user_id,name) values ('00000000-0000-0000-0000-00000000000a','Ann'),('00000000-0000-0000-0000-00000000000b','Ben'),('00000000-0000-0000-0000-00000000000c','Cy');
insert into public.circle_people(owner_id,person_id) select x.id,y.id from auth.users x, auth.users y where x.id<>y.id and x.email like '_@t' and y.email like '_@t';
insert into public.push_me(user_id,tz,lang,quiet) select id,'UTC','en',false from auth.users where email like '_@t';
insert into public.push_on(user_id,url,p256,auth) select id,'https://x.y/'||email,repeat('a',88),repeat('b',22) from auth.users where email like '_@t';
create function pg_temp.me(c text) returns text language sql as $$ select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000'||c,false) $$;
create function pg_temp.ok(t text, b boolean) returns text language sql as $$ select case when b then 'ok   ' else 'BAD  ' end || t $$;
create function pg_temp.bad(t text, s text) returns text language plpgsql as $$ begin execute s; return 'BAD  went through: '||t; exception when others then return 'ok   refused: '||t||' ('||sqlerrm||')'; end $$;
\set g '''10000000-0000-0000-0000-000000000001'''
\set b '''00000000-0000-0000-0000-00000000000b'''
\set a '''00000000-0000-0000-0000-00000000000a'''
create temp table _q as select pg_temp.me('a') z;
create temp table r1 as select public.flower_give2(:g,:b,null,'a1~uL5b3','red','hi','w1','1aaaaaaaabbbbbbbbcccccccc') j;
select pg_temp.ok('the giver sees the places', (select j#>>'{all,gave,0,a}' from r1)='1aaaaaaaabbbbbbbbcccccccc');
select pg_temp.bad('more places than flowers', $$select public.flower_give2(gen_random_uuid(),'00000000-0000-0000-0000-00000000000b',null,'a1','red','','','1aaaaaaaabbbbbbbb')$$);
select pg_temp.bad('strange signs', $$select public.flower_give2(gen_random_uuid(),'00000000-0000-0000-0000-00000000000b',null,'a1','red','','','1<script>')$$);
select pg_temp.ok('open by the giver does nothing', not public.glad_send('open',:g));
create temp table _q2 as select pg_temp.me('b') z;
select pg_temp.ok('the friend sees the places', public.flower_all()#>>'{all,come,0,a}'='1aaaaaaaabbbbbbbbcccccccc' and (public.flower_all()#>>'{all,come,0,tell}')='true');
select pg_temp.ok('later', public.glad_send('later',:g));
select pg_temp.ok('later only once', not public.glad_send('later',:g));
select pg_temp.ok('open', public.glad_send('open',:g));
select pg_temp.ok('notice waits ten minutes', (select due > now()+interval '9 minutes' from public.push_news where user_id=:a and kind='open'));
select pg_temp.ok('later is no news any more', not exists(select 1 from public.push_news where user_id=:a and kind='later') and (select told_at is not null from public.glad where kind='later'));
select public.flower_open(:g) is null;
select pg_temp.ok('touch', public.glad_send('touch',:g,4,null,'{"on":"flower","i":2,"w":"  so   nice ","z":"bad"}'));
select pg_temp.ok('touch is clean', (select x='{"on":"flower","i":2,"w":"so nice"}' and n=4 from public.glad where kind='touch'));
select pg_temp.ok('no more "has it" notice', not exists(select 1 from public.push_news where user_id=:a and kind='open'));
select pg_temp.ok('touch again changes it', public.glad_send('touch',:g,6,null,'{"on":"words"}'));
select pg_temp.ok('and makes no second notice', (select x='{"on":"words"}' and n=6 from public.glad where kind='touch') and (select count(*)=1 from public.push_news where user_id=:a));
select pg_temp.ok('old call of glad_send still works', public.glad_send(kind:='petals',thing:=:g,n:=3,k:=null));
select pg_temp.ok('old call of glad_add still works', public.glad_add(:a,:b,'bird',gen_random_uuid(),'play',null,1));
select pg_temp.ok('the friend cannot send day', not public.glad_send('day',:g));
select public.flower_plant(:g,current_date) is null;
select pg_temp.ok('the garden keeps the places', (select parts#>>'{0,a}' from public.flower_spot where owner_id=:b)='1aaaaaaaabbbbbbbbcccccccc' and public.flower_all()#>>'{all,shelf,0,a}'='1aaaaaaaabbbbbbbbcccccccc');
create temp table _q3 as select pg_temp.me('a') z;
select pg_temp.ok('the old page sees only old kinds', not exists(select 1 from jsonb_array_elements(public.glad_all()->'news') n where n->>'kind' in ('open','later','touch')));
select pg_temp.ok('the new page sees the touch, without "has it"', (select string_agg(n->>'kind',',' order by n->>'kind') from jsonb_array_elements(public.glad_news()->'news') n)='bird,petals,touch');
select pg_temp.ok('the sign stands at the bunch', public.glad_news()#>>'{signs,10000000-0000-0000-0000-000000000001,kind}'='touch');
select pg_temp.ok('day', public.glad_send('day',:g) and not public.glad_send('day',:g));
-- four a day
insert into public.push_key select encode(sha256('kkk'),'hex');
create or replace function public.push_ok(k text) returns boolean language sql as 'select true';
delete from public.push_news;
insert into auth.users(id,email) select ('00000000-0000-0000-0000-0000000001'||lpad(i::text,2,'0'))::uuid,'f'||i from generate_series(10,16) i;
insert into public.circle_me(user_id,name) select id,email from auth.users where email like 'f%';
insert into public.circle_people(owner_id,person_id) select :a,id from auth.users where email like 'f%';
insert into public.circle_people(owner_id,person_id) select id,:a from auth.users where email like 'f%';
insert into public.push_news(user_id,from_id,kind,ref,due) select :a,id,'petals',gen_random_uuid(),now()-interval '1 minute' from auth.users where email like 'f%';
select pg_temp.ok('four now', jsonb_array_length(public.push_due('k',40))=4);
select pg_temp.ok('none more today, three wait', jsonb_array_length(public.push_due('k',40))=0 and (select count(*)=3 from public.push_news where user_id=:a));
update public.push_day set day=day-1;
select pg_temp.ok('tomorrow the other three', jsonb_array_length(public.push_due('k',40))=3);
set role authenticated;
select pg_temp.bad('glad_add from outside', $$select public.glad_add(null,null,'open',gen_random_uuid(),'gift',null,1)$$);
select pg_temp.bad('push_day from outside', $$select * from public.push_day$$);
reset role;
-- a surprise
select pg_temp.me('a');
create temp table s1 as select gen_random_uuid() g;
select pg_temp.ok('the words are hidden', public.flower_give2(g,:b,null,'a1','red','hi','w1','','note')#>>'{all,gave,0,sp}'='note') from s1;
select pg_temp.ok('no words, nothing to hide', public.flower_give2(gen_random_uuid(),:b,null,'a1','red','','w1','','note')#>>'{all,gave,0,sp}' is null);
select pg_temp.ok('ice needs no words', public.flower_give2(gen_random_uuid(),:b,null,'a1','red','','w1','','ice')#>>'{all,gave,0,sp}'='ice');-- opened quietly: nothing that follows tells it
select pg_temp.me('a');
create temp table h1 as select gen_random_uuid() g;
select public.flower_give2(g,:b,null,'a1','red','','') is null from h1;
select pg_temp.me('b');
select pg_temp.ok('quiet', public.glad_send('hush',g)) from h1;
select public.flower_plant(g,current_date) is null from h1;
select pg_temp.ok('no bloom, no seed', not public.glad_send('bloom',g,1,'a1') and not public.glad_send('seed',g,1,'a1')) from h1;
select pg_temp.me('a');
select pg_temp.ok('no date and no place', (select e->>'got' is null from jsonb_array_elements(public.flower_all()#>'{all,gave}') e where (e->>'id')::uuid=g) and not (public.glad_news()->'at') ? g::text) from h1;
select pg_temp.me('b');
select pg_temp.ok('a touch ends it', public.glad_send('touch',g,2,null,'{"on":"all"}')) from h1;
select pg_temp.ok('and then it is not quiet any more', not (select hush from public.flower_gift z where z.id=g)) from h1;
-- small news never takes the last two notices, and an answer goes first
delete from public.push_news; delete from public.push_day; delete from public.glad;
insert into public.glad(to_id,from_id,kind,thing,what,n) select :a,id,'open',gen_random_uuid(),'gift',1 from auth.users where email like 'f%';
insert into public.push_news(user_id,from_id,kind,ref,due) select :a,from_id,'open',thing,now()-interval '5 minutes' from public.glad;
insert into public.glad(to_id,from_id,kind,thing,what,n) values (:a,:b,'touch','20000000-0000-0000-0000-000000000001','gift',1);
insert into public.push_news(user_id,from_id,kind,ref,due) values (:a,:b,'touch','20000000-0000-0000-0000-000000000001',now()-interval '1 minute');
create temp table p1 as select public.push_due('k',40) j;
select pg_temp.ok('the answer and one small one', jsonb_array_length(j)=2 and j::text like '%touch%') from p1;
select pg_temp.ok('small ones stop at two', jsonb_array_length(public.push_due('k',40))=0);
update public.push_day set day=day-1;
select pg_temp.ok('the rest comes tomorrow, nothing is dropped', jsonb_array_length(public.push_due('k',40))=2 and (select count(*)>0 from public.push_news where user_id=:a and kind='open'));
-- the note is found: news of its own
delete from public.push_news; delete from public.glad;
create temp table n1 as select gen_random_uuid() g;
select pg_temp.me('a');
select public.flower_give2(g,:b,null,'a1','red','hi','w1','','note') is null from n1;
select pg_temp.me('b');
select public.glad_send('open',g) from n1;
update public.glad set told_at=now();
select pg_temp.ok('found', public.glad_send('open',g,1,null,'{"sp":"note"}')) from n1;
select pg_temp.ok('it is new again, with one notice', (select told_at is null and x->>'sp'='note' from public.glad where kind='open') and (select string_agg(kind,',')='found' from public.push_news where user_id=:a) and public.push_there(:a,'found',g)) from n1;
select public.glad_send('touch',g,2,null,'{"on":"words"}') from n1;
select pg_temp.ok('a touch right after: one notice', (select string_agg(kind,',')='touch' from public.push_news where user_id=:a));
