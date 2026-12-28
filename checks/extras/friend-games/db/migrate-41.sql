-- Happember: fair endings (28 Dec 2026). NOT RUN on the real database yet. After migrate-40. Safe to run twice. Way back: undo-41.sql
-- Manu, 28 Dec 13:26: a friend hunted, ended the game, and he lost without a turn. 13:34: yes to these rules, "vote after 3 hours".
-- One rule for every game that sits on ring (Imposter by the Fire, Hide Ember):
--   nobody ends a round or a game for somebody else. A round ends when everybody who sits in it has played (ring_enough)
--   the one button that is left: round one starts without friends who have never opened the game. The host has it, after three hours everybody who has played (ring_may)
--   the vote: three or more in the game, only about somebody who has kept the others waiting for three hours, only by who has done their part. More than half of those, two at least (ring_votable, ring_votes_need). Only playing ends it (ring_kick_votes)
--   who leaves, leaves for good, and only for themselves. Too few left once the first round has opened: the game closes and nobody has won (ring_care, ring_short)
--   the number of rounds stands as soon as the first round has opened (ring_rounds)
--   who removes or blocks a friend goes out of the running games they share, never the friend (ring_apart)
--   Hide Ember: the only one who hunted has not won. Imposter: the imposter left in the middle, so the round does not count
begin;
set local lock_timeout = '4s';
do $$ begin if to_regprocedure('public.ring_begun(uuid)') is null then raise exception 'migrate-40 is missing'; end if; end $$;

-- as many as the game needs have done the first half
create or replace function public.ring_least(g uuid, n int) returns boolean language sql stable security definer set search_path = '' as $$
  select cardinality(public.ring_who(g, 'in', ring_least.n, 1)) >= (select k.least from public.ring_kind k join public.ring_game p on p.kind = k.kind where p.id = g) $$;
create or replace function public.ring_opened(g uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ring_round r where r.game_id = g and r.open_at is not null) $$;
-- may it go on without who is missing? Only in the first half of round one, and only without friends who have never opened the game
create or replace function public.ring_enough(g uuid, n int, half int) returns boolean language sql stable security definer set search_path = '' as $$
  select ring_enough.half = 1 and ring_enough.n = 1 and public.ring_least(g, 1) and not exists (select 1 from public.ring_seat s
    where s.game_id = g and s.joined_at is not null and s.seat = any (public.ring_who(g, 'sit', 1, 1)) and s.seat <> all (public.ring_who(g, 'in', 1, 1))) $$;
create or replace function public.ring_full(g uuid, n int, half int) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if ring_full.half = 1 then return public.ring_who(g, 'sit', n, 1) <@ public.ring_who(g, 'in', n, 1) and public.ring_least(g, n)
    -- round one, and a link is still out: only the host knows whether somebody is on the way
    and (ring_full.n > 1 or not public.ring_way(g)); end if;
  return public.ring_who(g, 'sit', n, 2) <@ public.ring_who(g, 'in', n, 2);
end $$;
-- whose button that is: the host's. A host who sleeps owes nothing here, so nobody could vote: three hours after the last one has played it is everybody's who has played
create or replace function public.ring_may(g uuid, n int, s smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.ring_hostseat(g) is null or s = public.ring_hostseat(g)
    or (s = any (public.ring_who(g, 'in', ring_may.n, 1)) and (select max(t.at) from public.ring_turn t where t.game_id = g and t.n = ring_may.n) < now() - interval '3 hours'), false) $$;

-- ---------- the vote ----------
-- the votes about somebody go when they have played, and all of them when a half is over (no seat). Saying "I'm here" is not playing
create or replace function public.ring_kick_votes(g uuid, s smallint default null) returns void language sql security definer set search_path = '' as $$
  delete from public.ring_vote v where v.game_id = g and (ring_kick_votes.s is null or v.who = ring_kick_votes.s and not exists (select 1 from public.ring_half(g) w where v.who = any (w.owes))) $$;
create or replace function public.ring_votable(g uuid, s smallint, me smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(s <> me and cardinality(public.ring_people(g)) >= 3 and s = any (public.ring_people(g)) and s is distinct from public.ring_only(g) and exists (select 1 from public.ring_half(g) w
    where s = any (w.owes) and me = any (w.made) and cardinality(w.made) >= 2 and not (w.half = 2 and s = any (w.busy))   -- the clock of their hunt runs: that is over in a moment
      and greatest(w.since, (select x.joined_at from public.ring_seat x where x.game_id = g and x.seat = s)) < now() - interval '3 hours'), false) $$;
create or replace function public.ring_votes_need(g uuid) returns int language sql stable security definer set search_path = '' as $$
  select greatest(2, coalesce((select cardinality(w.made) / 2 + 1 from public.ring_half(g) w), 2))::int $$;
-- old pages still have the button. It changes nothing any more
create or replace function public.ring_here(g uuid) returns jsonb language sql security definer set search_path = '' as $$ select public.ring_out(g) $$;

-- ---------- somebody goes ----------
-- too few are left: the game is over and nobody has won. What was won so far can still be seen, the round that ran goes
create or replace function public.ring_short(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.ring_round r where r.game_id = g and r.done_at is null;
  delete from public.ring_vote v where v.game_id = g;
  update public.ring_seat s set left_at = now() where s.game_id = g and s.left_at is null and s.user_id is null and s.guest is null;
  update public.ring_game p set done_at = now(), at = now(), code = null, free = 0, data = p.data || jsonb_build_object('res', public.ring_score(g) || '{"win":[],"by":"short"}'::jsonb) where p.id = g and p.done_at is null;
end $$;
create or replace function public.ring_care(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if cardinality(public.ring_people(g)) = 0 then delete from public.ring_game p where p.id = g; return; end if;
  update public.ring_game p set maker_id = public.ring_pick(g)
    where p.id = g and not exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = p.maker_id and s.left_at is null);
  -- before the first round has opened it waits for one more ('pause' in ring_json). A friend who was asked and has never looked does not count
  if exists (select 1 from public.ring_game p join public.ring_kind k on k.kind = p.kind where p.id = g and p.done_at is null and public.ring_hook(p.kind, 'sit') and public.ring_opened(g)
      and (select count(*) from public.ring_seat s where s.game_id = g and s.joined_at is not null and s.seat = any (public.ring_people(g))) < k.least) then perform public.ring_short(g); end if;
end $$;
-- two people who don't know each other any more, or one blocked the other. A running game: who did it goes out, so nobody can throw a friend out like this. A finished one: as before, it stays with the host. Nobody is told
create or replace function public.ring_apart() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record; a uuid; b uuid; me uuid := auth.uid();
begin
  if tg_op = 'DELETE' then a := old.owner_id; b := old.person_id; else a := new.owner_id; b := new.person_id; me := coalesce(me, a); end if;
  if (select count(*) from auth.users z where z.id in (a, b)) < 2 then return null; end if;
  for r in select p.id, p.maker_id, p.done_at, x.seat xs, y.seat ys from public.ring_game p join public.ring_seat x on x.game_id = p.id and x.user_id = a and x.left_at is null join public.ring_seat y on y.game_id = p.id and y.user_id = b and y.left_at is null
            where tg_op <> 'DELETE' or p.maker_id in (a, b) loop
    perform public.ring_exit(r.id, case when r.done_at is null and me = a then r.xs when r.done_at is null and me = b then r.ys when r.maker_id = a then r.ys else r.xs end, true);
  end loop;
  return null;
end $$;

-- ---------- the places in other functions. What 30 to 40 changed in them stays ----------
do $m$
declare s text; r record;
begin
  for r in select * from (values
    ('public.ring_rounds(uuid,integer)', $q$if p.done_at is not null then raise exception 'it is over'; end if;$q$, $q$if p.done_at is not null then raise exception 'it is over'; end if; if public.ring_opened(g) then raise exception 'not now, the rounds are fixed'; end if;$q$),
    ('public.ring_vote_put(uuid,integer,boolean)', $q$v.seat = any (public.ring_people(g))$q$, $q$v.seat = any (w.made)$q$),
    ('public.ring_exit(uuid,smallint,boolean)', $q$  perform public.ring_care(g);$q$, $q$  delete from public.ring_vote v where v.game_id = g and (v.who = s or v.seat = s);
  perform public.ring_care(g);$q$),
    -- who has nothing to do in the second half (they wrote the question) waits like everybody who is done: may nudge and vote
    ('public.ring_half(uuid)', $q$  b := array($q$, $q$  if h = 2 then a := array(select x from unnest(a) x union (select x from unnest(public.ring_who(g, 'in', r.n, 1)) x intersect select x from unnest(public.ring_people(g)) x except select x from unnest(public.ring_who(g, 'sit', r.n, 2)) x) order by 1); end if;
  b := array($q$),
    -- who has played and left stays out. Who was asked and never looked can be asked again
    ('public.ring_sit(text,uuid)', $q$  if exists (select 1 from public.ring_seat s where s.game_id = c.g and s.user_id = u) then$q$, $q$  if exists (select 1 from public.ring_seat s where s.game_id = c.g and s.user_id = u and s.left_at is not null and s.joined_at is not null) then return null; end if;
  if exists (select 1 from public.ring_seat s where s.game_id = c.g and s.user_id = u) then$q$),
    ('public.ring_add(uuid,jsonb,boolean)', $q$    if k + p.free >= m then$q$, $q$    if x ? 'id' and exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = (x ->> 'id')::uuid and s.left_at is not null and s.joined_at is not null) then raise exception 'has left'; end if;
    if k + p.free >= m then$q$),
    ('public.hide_sum(uuid,integer,integer)', $q$(e.ms = (select max(w.ms) from e w where w.hunted) or not exists (select 1 from e w where w.hunted and w.ms is not null))$q$, $q$e.ms = (select max(w.ms) from e w where w.hunted)$q$),
    ('public.fire_end(uuid,integer)', $q$if i is null then how := 'none';$q$, $q$if i is null then how := case when miss is not null and coalesce((r.data ->> 'had')::boolean, false) then 'left' else 'none' end;$q$),
    ('public.fire_end(uuid,integer)', $q$s.user_id is not null where y.game_id = g and y.n = r.n and y.k = 'point'$q$, $q$s.user_id is not null where how <> 'left' and y.game_id = g and y.n = r.n and y.k = 'point'$q$),
    ('public.fire_end(uuid,integer)', $q$'sus', case when how = 'away' then$q$, $q$'sus', case when how in ('away', 'left') then$q$),
    ('public.fire_end(uuid,integer)', $q$if how = 'away' then w := jsonb_build_object(i::text, 2);$q$, $q$if how = 'left' then w := '{}'; elsif how = 'away' then w := jsonb_build_object(i::text, 2);$q$)) v(f, a, b) loop
    s := pg_get_functiondef(r.f::regprocedure);
    if position(r.b in s) > 0 then continue; end if;
    if (length(s) - length(replace(s, r.a, ''))) / length(r.a) <> 1 then raise exception '% is different: %', r.f, r.a; end if;
    execute replace(s, r.a, r.b);
  end loop;
end $m$;
-- the answers open: had = the odd one is among them. Gone at the end = the odd one left, and that is no "nobody was it"
create or replace function public.fire_open(g uuid, n int) returns void language sql security definer set search_path = '' as $$
  update public.ring_round r set data = r.data || jsonb_build_object('had', exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'answer' and t.seat = (r.data ->> 'imp')::smallint)) where r.game_id = g and r.n = fire_open.n $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('ring_least','ring_opened','ring_enough','ring_full','ring_may','ring_kick_votes','ring_votable','ring_votes_need','ring_here','ring_short','ring_care','ring_apart','fire_open') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname = 'ring_here' then execute format('grant execute on function %s to authenticated', f.n); end if;
  end loop; end $$;
-- votes from before stand under other rules. Games that wait for "one more" in the middle can never go on: they close
delete from public.ring_vote;
do $$ declare r record; begin for r in select p.id from public.ring_game p where p.done_at is null and public.ring_opened(p.id) loop perform public.ring_care(r.id); end loop; end $$;
commit;
notify pgrst, 'reload schema';

select 'the inner rooms are shut' what, not has_function_privilege('authenticated', 'public.ring_short(uuid)', 'execute') and not has_function_privilege('authenticated', 'public.ring_care(uuid)', 'execute') ok
union all select 'friends can still vote', has_function_privilege('authenticated', 'public.ring_vote_put(uuid,integer,boolean)', 'execute')
union all select 'no running game is stuck with too few', not exists (select 1 from public.ring_game p join public.ring_kind k on k.kind = p.kind where p.done_at is null and public.ring_opened(p.id) and (select count(*) from public.ring_seat s where s.game_id = p.id and s.joined_at is not null and s.seat = any (public.ring_people(p.id))) < k.least);
