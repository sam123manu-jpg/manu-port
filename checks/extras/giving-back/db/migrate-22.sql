-- Happember: good news for the one who gave (26 Dec 2026). migrate-22. Needs migrate-11, 15, 17, 18 and 19.
-- One new table (glad) and one new column (flower_gift.yard). friends_news gets one more number. Nothing that exists is deleted.
-- The page never reads the table. It calls the functions below, and each of them only touches what belongs to the person who calls.
-- Only good news is kept here. Nothing says that a gift was seen, that nobody opened it, or that it was thrown away.
-- Safe to run twice. Way back: undo-22.sql
begin;
set local lock_timeout = '4s';

do $$ begin
  if to_regclass('public.flower_gift') is null or to_regprocedure('public.flower_dry(uuid)') is null or to_regprocedure('public.friends_news()') is null or to_regclass('public.play_seat') is null or to_regclass('public.draw_seat') is null then raise exception 'an earlier migration is missing'; end if;
end $$;

-- to_id = who gave, from_id = the friend who got it
-- petals: "I love them" (n = how many, 1 to 7). bloom: a flower that came from the gift is in bloom. seed: a seed of it comes back (k = which flower)
-- bird: a paper bird for a finished puzzle or drawing. hung: that picture hangs in the friend's cabin
create table if not exists public.glad (
  id      uuid primary key default gen_random_uuid(),
  to_id   uuid not null references auth.users(id) on delete cascade,
  from_id uuid not null references auth.users(id) on delete cascade,
  kind    text not null check (kind in ('petals', 'bloom', 'seed', 'bird', 'hung')),
  thing   uuid not null,                                    -- the bunch, or the game
  what    text not null check (what in ('gift', 'play', 'draw')),
  k       text check (k ~ '^(~[A-Za-z]{2}[0-9a-z]|[A-Za-z][0-9a-z]){1,40}$'),
  n       smallint not null default 1 check (n between 1 and 7),
  at      timestamptz not null default now(),
  told_at timestamptz,
  unique (to_id, from_id, kind, thing)                      -- each good news once
);
create index if not exists glad_new on public.glad (to_id, at desc) where told_at is null;
create index if not exists glad_from on public.glad (from_id);
alter table public.glad enable row level security;
revoke all on public.glad from public, anon, authenticated;
-- something of this bunch grows in the garden of the person who got it
alter table public.flower_gift add column if not exists yard boolean not null default false;

create or replace function public.glad_add(u uuid, f uuid, kind text, thing uuid, what text, k text, n int) returns boolean language plpgsql security definer set search_path = '' as $f$
declare i uuid;
begin
  if u is null or f is null or u = f or not public.cir_linked(u, f) or not public.cir_linked(f, u) then return false; end if;
  insert into public.glad (to_id, from_id, kind, thing, what, k, n) values (u, f, glad_add.kind, glad_add.thing, glad_add.what, glad_add.k, greatest(1, least(7, coalesce(glad_add.n, 1)))) on conflict do nothing returning id into i;
  if i is null then return false; end if;
  -- the notice with the app closed. Petals wait until the flowers have a place
  if to_regprocedure('public.push_add(uuid,uuid,text,uuid,interval,timestamptz)') is not null then
    execute 'select public.push_add($1, $2, $3, $4, $5)' using u, f, case glad_add.kind when 'seed' then 'back' when 'hung' then 'hangs' else glad_add.kind end, glad_add.thing, case when glad_add.kind = 'petals' then interval '3 minutes' else interval '45 seconds' end;
  end if;
  return true;
end $f$;

-- what the page calls. thing = a bunch that somebody gave me, or a game that I played
create or replace function public.glad_send(kind text, thing uuid, n int default 1, k text default null) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); g public.flower_gift; w text; ok boolean := false; p uuid;
begin
  if glad_send.kind in ('petals', 'bloom', 'seed') then
    select * into g from public.flower_gift x where x.id = glad_send.thing and x.to_id = u and x.no_at is null;
    if g.id is null or g.from_id is null then return false; end if;
    if glad_send.kind <> 'petals' and g.got_at is null then return false; end if;
    -- a seed comes back only from a bunch that has left the shelf
    if glad_send.kind = 'seed' and (g.kept or g.v = 'sd') then return false; end if;
    if glad_send.kind <> 'petals' and coalesce(glad_send.k, '') !~ '^(~[A-Za-z]{2}|[A-Za-z])[0-9a-z]$' then raise exception 'bad flower'; end if;
    return public.glad_add(g.from_id, u, glad_send.kind, g.id, 'gift', case when glad_send.kind = 'petals' then g.k else glad_send.k end, n);
  elsif glad_send.kind in ('bird', 'hung') then
    -- a finished puzzle or drawing: everybody who made it with me hears it
    if exists (select 1 from public.play x join public.play_seat s on s.play_id = x.id where x.id = glad_send.thing and x.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung)) then w := 'play';
    elsif exists (select 1 from public.draw_game x join public.draw_seat s on s.game_id = x.id where x.id = glad_send.thing and x.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung is not null)) then w := 'draw';
    else return false; end if;
    for p in select s.user_id from public.play_seat s where w = 'play' and s.play_id = glad_send.thing and s.user_id is not null and s.user_id <> u and s.left_at is null and s.away_at is null
       union select s.user_id from public.draw_seat s where w = 'draw' and s.game_id = glad_send.thing and s.user_id is not null and s.user_id <> u and s.left_at is null and s.away_at is null loop
      ok := public.glad_add(p, u, glad_send.kind, glad_send.thing, w, null, 1) or ok;
    end loop;
    return ok;
  end if;
  raise exception 'bad kind';
end $f$;

-- the bunches that something in my garden came from, all of them. What is not in the list grows there no longer
create or replace function public.glad_yard(gs uuid[]) returns void language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  update public.flower_gift x set yard = (x.id = any (coalesce(gs, '{}'))) where x.to_id = u and x.got_at is not null and x.yard is distinct from (x.id = any (coalesce(gs, '{}')));
end $f$;

-- my news, and where my flowers stand now: s = on the friend's shelf, y = in the friend's garden
create or replace function public.glad_all() returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  return jsonb_build_object('now', now(),
    'news', coalesce((select jsonb_agg(q.j order by q.t desc) from (select g.at t, public.flower_who(u, g.from_id) || jsonb_strip_nulls(jsonb_build_object('id', g.id, 'kind', g.kind, 'thing', g.thing, 'what', g.what, 'k', g.k, 'n', g.n, 'at', g.at)) j
       from public.glad g where g.to_id = u and g.told_at is null and g.at > now() - interval '30 days' and public.cir_linked(u, g.from_id)
        -- petals come together with the news where the flowers stand. If the friend has not chosen a place yet, a few minutes later
        and (g.kind <> 'petals' or g.at < now() - interval '3 minutes' or exists (select 1 from public.flower_gift x where x.id = g.thing and x.got_at is not null))
       order by g.at desc limit 40) q), '[]'::jsonb),
    'at', coalesce((select jsonb_object_agg(x.id, case when x.yard then 'y' else 's' end) from public.flower_gift x where x.from_id = u and x.got_at is not null and x.to_id is not null and (x.yard or x.kept and x.v <> 'sd') and public.cir_linked(u, x.to_id)), '{}'::jsonb));
end $f$;
create or replace function public.glad_told(ids uuid[]) returns void language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  update public.glad g set told_at = now() where g.to_id = u and g.id = any (ids) and g.told_at is null;
end $f$;

-- when two people part, the news between them goes, in both directions
create or replace function public.glad_blocked() returns trigger language plpgsql security definer set search_path = '' as $f$
begin
  delete from public.glad g where (g.to_id = new.owner_id and g.from_id = new.person_id) or (g.to_id = new.person_id and g.from_id = new.owner_id);
  return null;
end $f$;
drop trigger if exists glad_blocked on public.circle_blocks;
create trigger glad_blocked after insert or update on public.circle_blocks for each row execute function public.glad_blocked();

-- the very small question of an open page (migrate-18), with one more part
create or replace function public.friends_news() returns jsonb
language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object(
    'play', (select count(*) || '/' || coalesce(extract(epoch from max(p.at))::bigint, 0) from public.play_seat s join public.play p on p.id = s.play_id where s.user_id = auth.uid() and s.left_at is null),
    'draw', (select count(*) || '/' || coalesce(extract(epoch from max(p.at))::bigint, 0) from public.draw_seat s join public.draw_game p on p.id = s.game_id where s.user_id = auth.uid() and s.left_at is null),
    'gift', (select count(*) || '/' || coalesce(extract(epoch from max(g.given_at))::bigint, 0) from public.flower_gift g where g.to_id = auth.uid()),
    'here', (select count(*) || '/' || coalesce(extract(epoch from max(p.created_at))::bigint, 0) from public.circle_people p where p.owner_id = auth.uid()),
    'note', (select count(*) from public.moment_to t where t.user_id = auth.uid() and t.hidden = 0),
    'glad', (select count(*) || '/' || coalesce(extract(epoch from max(g.at))::bigint, 0) from public.glad g where g.to_id = auth.uid())
         || '/' || (select count(*) from public.flower_gift g where g.from_id = auth.uid() and g.got_at is not null)) $f$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and (p.proname like 'glad\_%' or p.proname = 'friends_news') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('glad_send', 'glad_yard', 'glad_all', 'glad_told', 'friends_news') then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;
