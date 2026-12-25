-- Happember, 25 Dec 2026: Manu's desk. Runs after migrate-10.sql (migrate-11 of the friends' games may come before or after). Safe to run twice. Way back: undo-12.sql
-- It deletes nothing and changes no row. New: more names in the anonymous count, a list of faults, and the use of people who said yes (may, may_log, steps).
begin;
set local lock_timeout = '4s';

-- ---------- 1. the anonymous count learns new names. Still only totals per day ----------
-- one list of all places. calm = places that are never kept for a single person
create or replace function public.desk_place(k text, calm boolean) returns boolean
language sql immutable set search_path = '' as $$
  select k = any (array['home','tour','news','slow','sunrise','shake','sit','simple','feedfix','onestep','habits','learn','movies','read','ton','card','kept','jar','cir','fut','tell','me'])
      or (calm and k = any (array['calm','min','heavy','help'])) $$;
revoke all on function public.desk_place(text, boolean) from public, anon, authenticated;

create or replace function public.count_up(items jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if items is null or jsonb_typeof(items) <> 'object' or pg_column_size(items) > 4000 then return; end if;
  insert into public.counts as c (day, k, n)
  select (now() at time zone 'Europe/Madrid')::date, e.key, least(e.value::numeric, 500)::bigint
  from jsonb_each_text(items) e
  where (e.key in ('visit','day','week','month','new','again',
                   'story.new','story.again','ember.new','ember.again',
                   'feed.q1','feed.q2','feed.q3','feed.q4','feed.q5',
                   'step.lan','step.pile','step.see','step.why','step.house','step.home','step.in',
                   'from.friend','from.linkedin','from.instagram','from.youtube','from.facebook','from.whatsapp','from.search','from.other','from.direct')
         or (e.key like 'room.%' and public.desk_place(substr(e.key, 6), true))
         or (e.key like 'left.%' and public.desk_place(substr(e.key, 6), true))
         or (e.key like 'back.%' and public.desk_place(substr(e.key, 6), true)))
    and e.value ~ '^[1-9][0-9]{0,5}$'
  order by e.key
  on conflict (day, k) do update set n = c.n + excluded.n;
  -- the promise of 90 days (steps, part 3) holds also when nobody with a yes comes by: any visit clears what is older
  delete from public.steps t where t.at < now() - interval '90 days';
end $$;
revoke all on function public.count_up(jsonb) from public, anon, authenticated;
grant execute on function public.count_up(jsonb) to anon, authenticated;

-- ---------- 2. what broke. Our own short words only, never the text of an error: it could hold something a person wrote ----------
create table if not exists public.faults (
  day   date not null,
  code  text not null check (code in ('script','picture','sound','code','server')),
  place text not null,
  dev   text not null check (dev in ('iPhone','iPad','Android','Mac','Windows','Other')),
  spot  text not null default '' check (spot ~ '^[A-Za-z0-9._/:-]{0,80}$'),
  n     bigint not null default 0 check (n >= 0),
  primary key (day, code, place, dev, spot)
);
alter table public.faults enable row level security;
revoke all on table public.faults from public, anon, authenticated;

create or replace function public.fault_up(items jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Europe/Madrid')::date; r record;
begin
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 20 or pg_column_size(items) > 4000 then return; end if;
  for r in select x->>'c' c, x->>'p' p, x->>'d' d, coalesce(x->>'s', '') s from jsonb_array_elements(items) x where jsonb_typeof(x) = 'object' loop
    continue when r.c is null or r.c not in ('script','picture','sound','code','server') or r.p is null or not public.desk_place(r.p, true)
               or r.d is null or r.d not in ('iPhone','iPad','Android','Mac','Windows','Other') or r.s !~ '^[A-Za-z0-9._/:-]{0,80}$';
    -- a flood of made-up spots stops at 300 a day; known ones still count
    update public.faults f set n = f.n + 1 where f.day = d and f.code = r.c and f.place = r.p and f.dev = r.d and f.spot = r.s;
    if not found and (select count(*) from public.faults f where f.day = d) < 300 then
      insert into public.faults as f (day, code, place, dev, spot, n) values (d, r.c, r.p, r.d, r.s, 1)
      on conflict (day, code, place, dev, spot) do update set n = f.n + 1;
    end if;
  end loop;
end $$;
revoke all on function public.fault_up(jsonb) from public, anon, authenticated;
grant execute on function public.fault_up(jsonb) to anon, authenticated;

-- ---------- 3. people who said yes ----------
create table if not exists public.may (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  see      boolean not null default false,          -- "Manu may see what I use"
  write    boolean not null default false,          -- "Manu may write to me"
  name     text not null default '' check (char_length(name) <= 24),
  lang     text not null default 'en' check (char_length(lang) <= 8),
  dev      text not null default '' check (char_length(dev) <= 40),
  see_at   timestamptz,                             -- since when; nothing older is ever kept
  asked_at timestamptz not null default now(),
  wrote_at timestamptz                              -- when Manu last opened a letter to this person
);
-- the proof: what was answered, when, and which words were shown. It goes with the account
create table if not exists public.may_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(), see boolean not null, write boolean not null, words text not null
);
create index if not exists may_log_user on public.may_log(user_id);
create table if not exists public.steps (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null,
  kind text not null check (kind in ('open','fault','bye')),
  k text not null check (char_length(k) <= 20),
  dev text not null default '' check (char_length(dev) <= 40)
);
create index if not exists steps_user_at on public.steps(user_id, at desc);
create index if not exists steps_at on public.steps(at);
alter table public.may enable row level security;
alter table public.may_log enable row level security;
alter table public.steps enable row level security;
revoke all on table public.may, public.may_log, public.steps from public, anon, authenticated;

create or replace function public.may_get() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('asked', true, 'see', m.see, 'write', m.write) from public.may m where m.user_id = (select auth.uid())),
                  jsonb_build_object('asked', false, 'see', false, 'write', false)) $$;
revoke all on function public.may_get() from public, anon;
grant execute on function public.may_get() to authenticated;

-- a no to "see" deletes the whole history in the same moment
create or replace function public.may_set(see boolean, write boolean, old16 boolean, name text, lang text, words text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); s boolean := coalesce(may_set.see, false); w boolean := coalesce(may_set.write, false);
begin
  if u is null then raise exception 'sign in first'; end if;
  if (s or w) and not coalesce(old16, false) then raise exception 'only from 16'; end if;
  insert into public.may as m (user_id, see, write, name, lang, see_at)
  values (u, s, w, case when s or w then left(btrim(coalesce(may_set.name, '')), 24) else '' end, left(coalesce(may_set.lang, 'en'), 8), case when s then now() end)
  on conflict (user_id) do update set see = excluded.see, write = excluded.write, name = excluded.name, lang = excluded.lang,
    see_at = case when not excluded.see then null when m.see then m.see_at else now() end, dev = case when excluded.see then m.dev else '' end,
    wrote_at = case when excluded.see or excluded.write then m.wrote_at end;
  insert into public.may_log(user_id, see, write, words)
    select u, s, w, left(coalesce(may_set.words, ''), 40) where (select count(*) from public.may_log l where l.user_id = u) < 200;
  if not s then delete from public.steps t where t.user_id = u; end if;
  return public.may_get();
end $$;
revoke all on function public.may_set(boolean, boolean, boolean, text, text, text) from public, anon;
grant execute on function public.may_set(boolean, boolean, boolean, text, text, text) to authenticated;

-- the app sends steps only after a yes, and the database asks again. Calm places are refused here too
create or replace function public.my_steps(items jsonb, dev text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); m public.may; room int;
begin
  if u is null then return false; end if;
  select * into m from public.may x where x.user_id = u for update;
  if not found or not m.see then return false; end if;
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 100 or pg_column_size(items) > 20000 then return true; end if;
  delete from public.steps t where t.at < now() - interval '90 days';
  room := 4000 - (select count(*) from public.steps t where t.user_id = u);
  insert into public.steps(user_id, at, kind, k, dev)
  select u, y.at, y.kind, y.k, left(coalesce(my_steps.dev, ''), 40) from (
    select to_timestamp((x->>'t')::numeric / 1000) at, coalesce(x->>'e', 'open') kind, x->>'k' k
    from jsonb_array_elements(items) x where jsonb_typeof(x) = 'object' and x->>'t' ~ '^[0-9]{13}$') y
  where y.at > greatest(m.see_at, now() - interval '3 days') - interval '5 seconds' and y.at < now() + interval '5 minutes'
    and ((y.kind in ('open','bye') and public.desk_place(y.k, false)) or (y.kind = 'fault' and y.k in ('script','picture','sound','code','server')))
  order by y.at limit greatest(room, 0);
  update public.may x set dev = left(coalesce(my_steps.dev, ''), 40) where x.user_id = u and x.dev is distinct from left(coalesce(my_steps.dev, ''), 40);
  return true;
end $$;
revoke all on function public.my_steps(jsonb, text) from public, anon;
grant execute on function public.my_steps(jsonb, text) to authenticated;

-- ---------- 4. the desk. Only for accounts in postcard_owners; every function asks by itself ----------
create or replace function public.desk_only() returns void language plpgsql stable security definer set search_path = '' as $$
begin if not public.is_postcard_owner() then raise exception 'not allowed' using errcode = '42501'; end if; end $$;
revoke all on function public.desk_only() from public, anon, authenticated;

create or replace function public.desk_totals(days int default 60) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare f date := (now() at time zone 'Europe/Madrid')::date - least(greatest(days, 1), 400);
begin
  perform public.desk_only();
  return jsonb_build_object(
    'counts', coalesce((select jsonb_agg(jsonb_build_array(c.day, c.k, c.n)) from public.counts c where c.day > f), '[]'),
    'faults', coalesce((select jsonb_agg(jsonb_build_array(x.day, x.code, x.place, x.dev, x.spot, x.n)) from public.faults x where x.day > f), '[]'),
    'accounts', (select count(*) from auth.users u where u.email_confirmed_at is not null),
    'accounts7', (select count(*) from auth.users u where u.email_confirmed_at is not null and u.created_at > now() - interval '7 days'),
    'asked', (select count(*) from public.may), 'see', (select count(*) from public.may m where m.see), 'write', (select count(*) from public.may m where m.write),
    'files', (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o));
end $$;

-- the people who said yes, one line each
create or replace function public.desk_people() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.desk_only();
  return coalesce((select jsonb_agg(jsonb_build_object('id', m.user_id, 'name', m.name, 'email', u.email, 'lang', m.lang, 'dev', m.dev, 'see', m.see, 'write', m.write,
      'since', m.see_at, 'joined', u.created_at, 'wrote', m.wrote_at, 'last', s.last, 'days', coalesce(s.days, 0), 'rooms', coalesce(r.rooms, '[]'), 'end', e.k, 'fault', w.k, 'fault_at', w.at)
      order by s.last desc nulls last)
    from public.may m join auth.users u on u.id = m.user_id
    left join lateral (select max(t.at) last, count(distinct (t.at at time zone 'Europe/Madrid')::date) days from public.steps t where t.user_id = m.user_id) s on true
    left join lateral (select jsonb_agg(jsonb_build_array(z.k, z.n) order by z.n desc, z.k) rooms from (select t.k, count(*) n from public.steps t where t.user_id = m.user_id and t.kind = 'open' and t.k not in ('home','tour','me') group by t.k) z) r on true
    left join lateral (select t.k from public.steps t where t.user_id = m.user_id and t.kind = 'open' order by t.at desc, t.id desc limit 1) e on true
    left join lateral (select t.k, t.at from public.steps t where t.user_id = m.user_id and t.kind = 'fault' order by t.at desc, t.id desc limit 1) w on true
    where m.see or m.write), '[]');
end $$;

create or replace function public.desk_person(person uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.desk_only();
  return coalesce((select jsonb_agg(jsonb_build_array(z.at, z.kind, z.k, z.dev) order by z.at, z.id) from
    (select t.* from public.steps t join public.may m on m.user_id = t.user_id and m.see where t.user_id = person order by t.at desc, t.id desc limit 1500) z), '[]');
end $$;

-- Manu opened a letter to somebody: only for people who said he may write
create or replace function public.desk_wrote(person uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  perform public.desk_only();
  update public.may m set wrote_at = now() where m.user_id = person and m.write;
  return found;
end $$;

create or replace function public.desk_forget(person uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform public.desk_only();
  delete from public.steps t where t.user_id = person; get diagnostics n = row_count; return n;
end $$;
-- somebody answered "stop" to a letter: Manu switches the letters off for them, and that is written down too
create or replace function public.desk_quiet(person uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare s boolean;
begin
  perform public.desk_only();
  update public.may m set write = false where m.user_id = person and m.write returning m.see into s;
  if not found then return false; end if;
  insert into public.may_log(user_id, see, write, words) values (person, s, false, 'asked Manu to stop');
  return true;
end $$;
revoke all on function public.desk_totals(int), public.desk_people(), public.desk_person(uuid), public.desk_wrote(uuid), public.desk_forget(uuid), public.desk_quiet(uuid) from public, anon;
grant execute on function public.desk_totals(int), public.desk_people(), public.desk_person(uuid), public.desk_wrote(uuid), public.desk_forget(uuid), public.desk_quiet(uuid) to authenticated;
commit;

-- check: every line must say true
select 'the new tables are shut' as what, not exists (select 1 from unnest(array['faults','may','may_log','steps']) t, unnest(array['anon','authenticated']) r where has_table_privilege(r, 'public.' || t, 'select,insert,update,delete')) as ok
union all select 'visitors can not open the desk', not has_function_privilege('anon', 'public.desk_people()', 'execute')
union all select 'rules on', (select bool_and(relrowsecurity) from pg_class where oid in ('public.faults'::regclass, 'public.may'::regclass, 'public.may_log'::regclass, 'public.steps'::regclass));
