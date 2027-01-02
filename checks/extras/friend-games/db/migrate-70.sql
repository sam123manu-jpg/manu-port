-- Happember: "Can you find her?" (2 Jan 2027). NOT RUN on the real database yet.
-- A dare to share from Hide Ember: after a round somebody sends their own painted Ember on. Whoever opens the link looks for her against the clock, with or without an account.
-- Runs after migrate-31.sql (sharing) and migrate-41.sql. Adds two columns and its own functions, changes nothing that exists. Safe to run twice. Way back: undo-70.sql. The page of before keeps working.
begin;
set local lock_timeout = '4s';
do $$ begin if to_regclass('public.art_link') is null or to_regprocedure('public.hide_view(uuid,integer,uuid,smallint)') is null then raise exception 'migrate-30 and 31 are missing'; end if; end $$;

-- the first name somebody gives before the hunt, so the sender hears who tried. counted = it stands in the list (not the sender, not somebody who was in that round and knows the spot)
alter table public.art_try add column if not exists name text check (char_length(name) <= 24);
alter table public.art_try add column if not exists counted boolean not null default true;

-- a name goes with the account
create or replace function public.hide_dare_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin update public.art_try t set name = null where t.user_id = old.id; return old; end $$;
drop trigger if exists hide_dare_gone on auth.users;
create trigger hide_dare_gone before delete on auth.users for each row execute function public.hide_dare_gone();

-- who tried one dare and how it went. me = my own try. The five quickest, and me
create or replace function public.hide_dare_board(link uuid, me uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  with t as (select x.id, x.name, x.hit, x.res, x.at from public.art_try x where x.link_id = link and x.counted),
  f as (select t.*, row_number() over (order by t.res, t.at) as place from t where t.hit),
  l as (select a.beat from public.art_link a where a.id = link)
  select jsonb_strip_nulls(jsonb_build_object(
    'n', (select count(*) from t), 'found', (select count(*) from f),
    'best', (select least(min(f.res), (select l.beat from l)) from f),
    'top', (select coalesce(jsonb_agg(jsonb_build_object('name', f.name, 'ms', f.res, 'you', f.id is not distinct from me) order by f.place), '[]') from f where f.place <= 5),
    'you', (select jsonb_build_object('ms', f.res, 'place', f.place) from f where f.id = me))) $$;

-- the link of one of my hidden Embers, new or the one from before. Only after the round is over: before that it would give her place away to the others who still hunt
create or replace function public.hide_dare(g uuid, n int) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare u uuid := auth.uid(); s smallint := public.ring_mine(g); r public.ring_round; e jsonb; b int; l public.art_link;
begin
  if u is null then raise exception 'sign in first'; end if;
  if s is null then raise exception 'no seat'; end if;
  select z.* into r from public.ring_round z join public.ring_game p on p.id = z.game_id and p.kind = 'hide' where z.game_id = g and z.n = hide_dare.n;
  if r.id is null or r.done_at is null then raise exception 'not yet'; end if;
  select t.body into e from public.ring_turn t where t.game_id = g and t.n = hide_dare.n and t.seat = s and t.k = 'hide';
  if e is null then raise exception 'gone'; end if;
  -- with two hiders the friend looked for one Ember only, like somebody with the link: that time is the first one to beat
  if (select count(*) from public.ring_turn t where t.game_id = g and t.n = hide_dare.n and t.k = 'hide') = 2 then
    select (q ->> 1)::int into b from public.ring_turn t, jsonb_array_elements(t.body -> 'f') q where t.game_id = g and t.n = hide_dare.n and t.k = 'hunt' and t.seat <> s and (q ->> 0)::int = s limit 1;
  end if;
  -- a copy of the place and the paint: the dare stays when the old paintings of the game are gone
  l := public.art_new(u, 'hide', r.id, null, true, jsonb_build_object('room', r.data -> 'room', 'all', (r.data ->> 'all')::int), jsonb_build_object('e', e), b, (r.data ->> 'all')::int);
  return jsonb_build_object('code', l.code);
end $$;

-- somebody opens the link. Before their own hunt: the best time and how many looked, no names and never where she is
create or replace function public.hide_dare_peek(code text, try uuid default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare u uuid := auth.uid(); l public.art_link; t public.art_try; done boolean; b jsonb;
begin
  select * into l from public.art_link x where x.code = hide_dare_peek.code and x.game = 'hide' and x.play; if l.id is null then return null; end if;
  select * into t from public.art_try y where y.link_id = l.id and (y.id = hide_dare_peek.try or u is not null and y.user_id = u) order by (y.id = hide_dare_peek.try) desc nulls last, y.at limit 1;
  done := t.id is not null and (t.done_at is not null or t.at < clock_timestamp() - make_interval(secs => l.cap / 1000.0 + 120));
  b := public.hide_dare_board(l.id, t.id);
  if not done and u is distinct from l.by_user then b := b - 'top' - 'you'; end if;
  return b || l.open || jsonb_strip_nulls(jsonb_build_object('code', l.code, 'from', public.art_name(l.by_user), 'mine', case when u = l.by_user then true end,
    'done', case when done then true end, 'hit', t.hit, 'res', t.res, 'e', case when done or u = l.by_user then l.shut -> 'e' end));
end $$;

-- the clock starts: only now her place comes. try = the hunt this phone began already: it goes on, and no new clock starts
-- keys = the guest keys of this phone in games, so that who was in that very round does not stand in the list
create or replace function public.hide_dare_begin(code text, try uuid default null, name text default null, keys uuid[] default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare u uuid := auth.uid(); l public.art_link; o public.art_try; t uuid; n text; g uuid; c boolean;
begin
  select * into l from public.art_link x where x.code = hide_dare_begin.code and x.game = 'hide' and x.play; if l.id is null then return null; end if;
  select * into o from public.art_try y where y.link_id = l.id and (y.id = hide_dare_begin.try or u is not null and y.user_id = u) order by (y.id = hide_dare_begin.try) desc nulls last, y.at limit 1;
  if o.id is not null then return jsonb_build_object('try', o.id, 'e', l.shut -> 'e', 'past', (extract(epoch from clock_timestamp() - o.at) * 1000)::bigint, 'over', o.done_at is not null); end if;
  n := nullif(left(btrim(regexp_replace(coalesce(hide_dare_begin.name, ''), '\s+', ' ', 'g')), 24), '');
  n := coalesce(n, left(public.art_name(u), 24));
  if n is null and u is distinct from l.by_user then raise exception 'no name'; end if;
  select r.game_id into g from public.ring_round r where r.id = l.ref;
  c := u is distinct from l.by_user and not exists (select 1 from public.ring_seat s where s.game_id = g and (u is not null and s.user_id = u
       or s.guest in (select public.ring_hash(k) from unnest(hide_dare_begin.keys[1:20]) k)));
  -- a link in a big group: everybody plays. Beyond these numbers nobody new is written down
  if (select count(*) from public.art_try y where y.link_id = l.id and y.at > now() - interval '1 hour') < 600 and (select count(*) from public.art_try y where y.link_id = l.id) < 5000 then
    insert into public.art_try (link_id, user_id, name, counted) values (l.id, u, n, c) returning id into t; end if;
  return jsonb_build_object('try', t, 'e', l.shut -> 'e', 'counted', c);
end $$;

-- the hunt is over. ms = how long the phone says it took, misses = wrong taps, 3 seconds each. The clock of the server holds the phone's number within 5 seconds
create or replace function public.hide_dare_done(try uuid, code text, hit boolean, ms int default null, misses int default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare l public.art_link; t public.art_try; el int; took int; h boolean; r int; f uuid; first boolean;
begin
  select * into l from public.art_link x where x.code = hide_dare_done.code and x.game = 'hide' and x.play; if l.id is null then return null; end if;
  select * into t from public.art_try x where x.id = hide_dare_done.try and x.link_id = l.id for update;
  if t.id is not null and t.done_at is null then
    el := least(2000000000, extract(epoch from clock_timestamp() - t.at) * 1000)::int;
    took := greatest(0, least(el, greatest(el - 5000, coalesce(hide_dare_done.ms, el)))) + 3000 * least(200, greatest(0, coalesce(hide_dare_done.misses, 0)));
    h := coalesce(hide_dare_done.hit, false) and took <= l.cap + 1000;
    r := case when h then least(l.cap, took) end;
    update public.art_try x set done_at = now(), hit = h, res = r, user_id = coalesce(x.user_id, auth.uid()) where x.id = t.id returning x.* into t;
    -- a word on the phone for the sender: at once for the first one, then all who come in the next hours in one
    if t.counted then
      f := case when auth.uid() is not null and public.cir_linked(l.by_user, auth.uid()) then auth.uid() end;
      first := not exists (select 1 from public.art_try x where x.link_id = l.id and x.counted and x.done_at is not null and x.id <> t.id);
      if first then perform public.push_add(l.by_user, f, 'dare', l.id);
      elsif not exists (select 1 from public.push_news p where p.user_id = l.by_user and p.kind = 'dare' and p.ref = l.id) then perform public.push_add(l.by_user, f, 'dare', l.id, '3 hours'); end if;
    end if;
  end if;
  return public.hide_dare_board(l.id, t.id) || jsonb_strip_nulls(jsonb_build_object('hit', coalesce(t.hit, false), 'res', t.res));
end $$;

-- the sender closes the link. It stays open until then
create or replace function public.hide_dare_close(code text) returns boolean language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare i uuid;
begin
  delete from public.art_link l where l.code = hide_dare_close.code and l.game = 'hide' and l.by_user = auth.uid() returning l.id into i;
  if i is null then return false; end if;
  delete from public.push_news p where p.kind = 'dare' and p.ref = i; return true;
end $$;

-- my dares and everybody who tried them. A hunt that was left in the middle counts as "did not find her" once its time is long gone
create or replace function public.hide_dares() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(z.j order by z.last desc), '[]') from (
    select greatest(l.at, coalesce((select max(t.at) from public.art_try t where t.link_id = l.id and t.counted), l.at)) as last,
      public.hide_dare_board(l.id, null) - 'top' || l.open || jsonb_strip_nulls(jsonb_build_object('code', l.code, 'at', l.at, 'e', l.shut -> 'e',
        'tries', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('name', q.name, 'hit', coalesce(q.hit, false), 'ms', q.res, 'at', q.at)) order by q.at desc), '[]')
                  from (select * from public.art_try t where t.link_id = l.id and t.counted and (t.done_at is not null or t.at < now() - make_interval(secs => l.cap / 1000.0 + 120)) order by t.at desc limit 200) q))) as j
    from public.art_link l where l.by_user = auth.uid() and l.game = 'hide' order by last desc limit 40) z $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'hide\_dare%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('hide_dare', 'hide_dare_close', 'hide_dares') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('hide_dare_peek', 'hide_dare_begin', 'hide_dare_done') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'visitors can play, not make or close' as what, has_function_privilege('anon', 'public.hide_dare_begin(text,uuid,text,uuid[])', 'execute') and not has_function_privilege('anon', 'public.hide_dare(uuid,integer)', 'execute') and not has_function_privilege('anon', 'public.hide_dare_close(text)', 'execute') as ok
union all select 'the board is not a door', not has_function_privilege('anon', 'public.hide_dare_board(uuid,uuid)', 'execute') and not has_function_privilege('authenticated', 'public.hide_dare_board(uuid,uuid)', 'execute');
