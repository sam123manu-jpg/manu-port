-- Happember: after the first round nobody new comes in (28 Dec 2026). NOT RUN on the real database yet. After migrate-37 (and 30, 36). Safe to run twice. Way back: undo-40.sql
-- Manu, 28 Dec 13:22: "if we have made a room and a round, we shouldn't be able to invite people there once we have played one round. Then we should create like a new round to play new players."
-- One rule for every game that sits on ring (Imposter by the Fire, Hide Ember). The moment round one is over:
--   the open link of the game stops (free = 0), and so does a link for one friend that nobody has used: that chair goes
--   nobody can be asked any more (ring_add: 'begun'). New friends = a new game
--   who sits there stays, and so does a friend who was asked in the app before and has not looked yet. Who came by a link and opens it in another window still gets the old chair
--   ring_peek says 'begun' to somebody new with an old link
-- It also counts friends without an account who came along from the game before (ring_again, they have no link): the game said "one more and it goes on" although nobody was missing
begin;
set local lock_timeout = '4s';
do $$ begin if to_regprocedure('public.ring_again(uuid,text,uuid,int,text)') is null then raise exception 'migrate-37 is missing'; end if; end $$;

create or replace function public.ring_begun(g uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ring_round r where r.game_id = g and r.n = 1 and r.done_at is not null) $$;
create or replace function public.ring_shut(g uuid) returns void language sql security definer set search_path = '' as $$
  update public.ring_seat s set left_at = now() where s.game_id = g and s.left_at is null and s.user_id is null and s.guest is null and s.code is not null;
  update public.ring_game p set free = 0 where p.id = g and p.free > 0 $$;
-- round one ends: the door closes, in the same moment and whoever ended it
create or replace function public.ring_shuts() returns trigger language plpgsql security definer set search_path = '' as $$
begin perform public.ring_shut(new.game_id); return null; end $$;
drop trigger if exists ring_shuts on public.ring_round;
create trigger ring_shuts after update of done_at on public.ring_round for each row when (new.n = 1 and old.done_at is null and new.done_at is not null) execute function public.ring_shuts();
-- and it stays closed: ring_join gives a place back when one person had two chairs
create or replace function public.ring_stays() returns trigger language plpgsql security definer set search_path = '' as $$
begin if public.ring_begun(new.id) then new.free := 0; end if; return new; end $$;
drop trigger if exists ring_stays on public.ring_game;
create trigger ring_stays before update of free on public.ring_game for each row when (new.free > 0) execute function public.ring_stays();

-- the places in other functions. What 35, 36 and 37 changed in them stays
do $m$
declare s text; r record;
begin
  for r in select * from (values
    ('public.ring_add(uuid,jsonb,boolean)', $q$if p.done_at is not null then raise exception 'it is over'; end if;$q$, $q$if p.done_at is not null then raise exception 'it is over'; end if; if public.ring_begun(g) then raise exception 'begun'; end if;$q$),
    ('public.ring_add(uuid,jsonb,boolean)', $q$(s.user_id is not null or s.code is not null)$q$, $q$(s.user_id is not null or s.guest is not null or s.code is not null)$q$),
    ('public.ring_json(uuid,uuid)', $q$(s.user_id is not null or s.code is not null)$q$, $q$(s.user_id is not null or s.guest is not null or s.code is not null)$q$)) v(f, a, b) loop
    s := pg_get_functiondef(r.f::regprocedure);
    if position(r.b in s) > 0 then continue; end if;
    if (length(s) - length(replace(s, r.a, ''))) / length(r.a) <> 1 then raise exception '% is different: %', r.f, r.a; end if;
    execute replace(s, r.a, r.b);
  end loop;
end $m$;

-- as in 36, and new: 'begun' = the first round is over, and the one who asks does not sit there
create or replace function public.ring_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  with c as (select x.g, x.s, x.grp, 0 o from public.ring_code(ring_peek.code) x
       union all select x.game_id, x.seat, x.grp, 1 from public.ring_seat x where x.code = ring_peek.code and x.left_at is null
       union all select p.id, null, true, 2 from public.ring_game p where p.code = ring_peek.code
       union all select x.game_id, x.seat, true, 3 from public.ring_seat x where x.code = ring_peek.code and x.left_at is not null and x.user_id is null and x.guest is null order by o limit 1)
  select coalesce((select jsonb_build_object('id', p.id, 'kind', p.kind, 'began', p.began_at, 'from', m.name, 'people', cardinality(public.ring_people(p.id)), 'grp', c.grp,
      'to', case when c.o = 0 and not c.grp then (select s.name from public.ring_seat s where s.game_id = p.id and s.seat = c.s) end,
      'state', case when p.done_at is not null or i.ended_at is not null then 'ended' when c.o = 0 then 'open' when c.grp and public.ring_begun(p.id) then 'begun' when c.grp then 'full' else 'taken' end)
    from c join public.ring_game p on p.id = c.g join public.circle_invites i on i.code = ring_peek.code join public.circle_me m on m.user_id = i.maker_id), '{"state": "ended"}'::jsonb) $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('ring_begun','ring_shut','ring_shuts','ring_stays') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n); end loop; end $$;
-- games that run already and have a round behind them
select public.ring_shut(p.id) from public.ring_game p where p.done_at is null and public.ring_begun(p.id);
commit;
notify pgrst, 'reload schema';

select 'the inner rooms are shut' what, not has_function_privilege('authenticated', 'public.ring_shut(uuid)', 'execute') ok
union all select 'the door closes by itself', exists (select 1 from pg_trigger where tgname = 'ring_shuts') and exists (select 1 from pg_trigger where tgname = 'ring_stays')
union all select 'a link can still be asked about', has_function_privilege('anon', 'public.ring_peek(text)', 'execute')
union all select 'no running game with a round behind it has an open link', not exists (select 1 from public.ring_game p where p.done_at is null and p.free > 0 and public.ring_begun(p.id));
