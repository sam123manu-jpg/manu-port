-- Happember: flowers for a friend (25 Dec 2026). migrate-17. Ran on the real database 26 Dec 2026, 00:46 UTC.
-- Adds three tables and their functions. It changes nothing that exists: circle_blocks only gets one more trigger. Needs migrate-8 and 9, and for the desk 15. Safe to run twice. Way back: undo-flowers.sql
-- The page never reads a table. It calls the functions below, and each of them only touches what belongs to the person who calls.
begin;
set local lock_timeout = '4s';

-- ---------- tables ----------
-- a bunch on its way to a friend. It stays in "Flowers you gave" after it was planted
create table if not exists public.flower_gift (
  id       uuid primary key,
  from_id  uuid references auth.users(id) on delete set null,
  to_id    uuid references auth.users(id) on delete cascade,              -- null = a friend who still has to come by the link
  name     text check (name is null or char_length(name) between 1 and 24), -- what is written on the free chair
  code     text,                                                          -- the link that belongs to this bunch
  k        text not null check (k ~ '^([A-Za-z][0-9a-z]){1,40}$'),        -- the flowers: a letter for the kind, a digit for the place in the bunch
  r        text not null default '' check (r in ('', 'red', 'sun', 'sky', 'cream', 'rose')),
  v        text not null default '' check (v ~ '^(w[0-5]|p[0-9])?$'),       -- how it is dressed: paper 0 to 5 or pot 0 to 9
  line     text check (line is null or char_length(line) between 1 and 80),
  given_at timestamptz not null default now(),
  got_at   timestamptz,                                                   -- planted
  no_at    timestamptz,                                                   -- not planted, the person said no. The giver is not told
  kept     boolean not null default true                                  -- it stands on the shelf in the cabin of the person who got it
);
create index if not exists flower_gift_from on public.flower_gift (from_id, given_at desc);
create index if not exists flower_gift_to on public.flower_gift (to_id, given_at desc);
create unique index if not exists flower_gift_code on public.flower_gift (code) where code is not null;
-- a place in somebody's garden: up to six bunches of one friend, side by side. parts = the newest first: [{g,k,m,r,v,line,at,own,days,day,asked,sd}]
-- days = days on which the owner was in the garden since it was planted: 1 buds, 2 to 4 in bloom, 5 and 6 golden, from 7 on seed heads. day = the last of these days
-- asked = "Leave them", she does not ask again. sd = it has been in seed before: its rare flower grows in the owner's meadow
create table if not exists public.flower_spot (
  id        uuid primary key default gen_random_uuid(),
  owner_id  uuid not null references auth.users(id) on delete cascade,
  friend_id uuid references auth.users(id) on delete set null,
  parts     jsonb not null check (jsonb_typeof(parts) = 'array' and jsonb_array_length(parts) between 1 and 6),
  at        timestamptz not null default now(),                           -- the last time a bunch was planted here
  new_at    timestamptz,                                                  -- good news for the giver: planted, or in bloom again (at most once a week)
  what      text check (what in ('new', 'again')),
  told_at   timestamptz
);
create unique index if not exists flower_spot_pair on public.flower_spot (owner_id, friend_id) where friend_id is not null;
create index if not exists flower_spot_friend on public.flower_spot (friend_id) where friend_id is not null;
-- the flower book: one pressed flower of every bunch that made room
create table if not exists public.flower_page (
  owner_id  uuid not null references auth.users(id) on delete cascade,
  id        uuid not null,                                                -- the number of the bunch, so a bunch has one page
  friend_id uuid references auth.users(id) on delete set null,
  m         text not null check (m ~ '^[A-Za-z][0-9a-z]$'),
  r         text not null default '',
  line      text,
  at        timestamptz not null,
  primary key (owner_id, id)
);
create index if not exists flower_page_friend on public.flower_page (friend_id) where friend_id is not null;
do $$ declare t text; begin
  foreach t in array array['flower_gift','flower_spot','flower_page'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop; end $$;

-- ---------- small helpers, not callable from outside ----------
-- the flower that goes into the book: a rare one if there is one (first the kinds that belong to one person, then those of the week), or one from the middle
create or replace function public.flower_mid(k text) returns text language sql immutable set search_path = '' as $$ select coalesce(substring(k from '[ABDEHKLR][0-9a-z]'), substring(k from '[FGJMYZ][0-9a-z]'), substr(k, (length(k) / 4) * 2 + 1, 2)) $$;
-- the day of the phone. It can be one day away from the day of the server, not more
create or replace function public.flower_date(d date) returns date language sql stable set search_path = '' as $$ select greatest(least(coalesce(d, current_date), current_date + 1), current_date - 1) $$;
-- one flower of a bunch goes into the book. What somebody picked for themselves does not
create or replace function public.flower_press(u uuid, f uuid, p jsonb) returns void language sql security definer set search_path = '' as $$
  insert into public.flower_page (owner_id, id, friend_id, m, r, line, at)
  select u, (p ->> 'g')::uuid, f, coalesce(p ->> 'm', public.flower_mid(p ->> 'k')), coalesce(p ->> 'r', ''), nullif(p ->> 'line', ''), (p ->> 'at')::timestamptz where p ->> 'own' is null
  on conflict do nothing $$;
create or replace function public.flower_who(u uuid, f uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('f', f, 'name', coalesce((select coalesce(c.nick, n.name) from public.circle_me n left join public.circle_people c on c.owner_id = u and c.person_id = n.user_id where n.user_id = f), ''), -- '' = the account is gone, the page says "Someone" in its language
   
    'link', case when public.cir_linked(u, f) then true end, 'quiet', (select case when c.quiet then true end from public.circle_people c where c.owner_id = u and c.person_id = f))) $$;
-- everything of one person
create or replace function public.flower_json(u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'spots', coalesce((select jsonb_agg(public.flower_who(u, s.friend_id) || jsonb_build_object('id', s.id, 'parts', s.parts, 'at', s.at) order by s.at desc) from public.flower_spot s where s.owner_id = u), '[]'::jsonb),
    'come', coalesce((select jsonb_agg(public.flower_who(u, g.from_id) || jsonb_build_object('id', g.id, 'k', g.k, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at) order by g.given_at desc)
               from public.flower_gift g where g.to_id = u and g.got_at is null and g.no_at is null), '[]'::jsonb),
    -- the shelves in the cabin: the last six bunches of each friend. Here they stay fresh, whatever happens in the garden
    'shelf', coalesce((select jsonb_agg(public.flower_who(u, q.from_id) || jsonb_build_object('id', q.id, 'k', q.k, 'r', q.r, 'v', q.v, 'line', coalesce(q.line, ''), 'at', q.given_at) order by q.given_at desc)
               from (select g.*, row_number() over (partition by g.from_id order by g.given_at desc) n from public.flower_gift g where g.to_id = u and g.got_at is not null and g.kept) q where q.n <= 6), '[]'::jsonb),
    'gave', coalesce((select jsonb_agg(q.j order by q.t desc) from (select g.given_at t, jsonb_strip_nulls(jsonb_build_object('id', g.id, 'to', g.to_id, 'name', case when g.to_id is null then g.name else public.flower_who(u, g.to_id) ->> 'name' end,
                 'k', g.k, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at, 'got', g.got_at, 'code', case when g.to_id is null then g.code end)) j
               from public.flower_gift g where g.from_id = u order by g.given_at desc limit 60) q), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(q.j order by q.t desc) from (select p.at t, public.flower_who(u, p.friend_id) || jsonb_build_object('id', p.id, 'm', p.m, 'r', p.r, 'line', coalesce(p.line, ''), 'at', p.at) j
               from public.flower_page p where p.owner_id = u order by p.at desc limit 300) q), '[]'::jsonb),
    -- your flowers in the garden of a friend. Only good news, and only of people you still know
    'news', coalesce((select jsonb_agg(public.flower_who(u, s.owner_id) || jsonb_build_object('what', s.what, 'at', s.new_at, 'k', (select p ->> 'k' from jsonb_array_elements(s.parts) with ordinality e(p, i) where p ->> 'own' is null order by i limit 1)) order by s.new_at desc)
               from public.flower_spot s where s.friend_id = u and s.new_at > coalesce(s.told_at, '-infinity') and public.cir_linked(u, s.owner_id)
                and exists (select 1 from jsonb_array_elements(s.parts) p where p ->> 'own' is null)), '[]'::jsonb)) $$;
create or replace function public.flower_out(u uuid, o jsonb default '{}') returns jsonb language sql stable security definer set search_path = '' as $$ select o || jsonb_build_object('now', now(), 'all', public.flower_json(u)) $$;
create or replace function public.flower_me() returns uuid language plpgsql stable set search_path = '' as $$ begin if auth.uid() is null then raise exception 'sign in first'; end if; return auth.uid(); end $$;
-- the place that s means: the number of a friend, or of the place itself when the friend's account is gone
create or replace function public.flower_find(u uuid, s uuid) returns public.flower_spot language sql volatile security definer set search_path = '' as $$
  select x.* from public.flower_spot x where x.owner_id = u and (x.friend_id = s or x.id = s) order by x.friend_id = s desc nulls last limit 1 for update $$;

-- ---------- what the page calls ----------
-- clears away what nobody planted for 90 days, also of people who never come back
create or replace function public.flower_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  delete from public.flower_gift g where g.got_at is null and g.given_at < now() - interval '90 days';
  return public.flower_out(u);
end $$;
-- give a bunch: to a friend, or to a name on a free chair (that makes a link of its own). The same number sent twice makes one bunch
create or replace function public.flower_give(g uuid, person uuid, name text, k text, r text default '', line text default null, v text default '') returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); c text; t timestamptz; l text := nullif(left(btrim(regexp_replace(coalesce(flower_give.line, ''), '\s+', ' ', 'g')), 80), '');
begin
  if exists (select 1 from public.flower_gift x where x.id = g) then
    if not exists (select 1 from public.flower_gift x where x.id = g and x.from_id = u) then raise exception 'bad id'; end if;
    return public.flower_out(u);
  end if;
  perform 1 from public.circle_me m where m.user_id = u for update;
  if not found then raise exception 'no name'; end if;
  if (select count(*) from public.flower_gift x where x.from_id = u and x.given_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  if person is not null then
    if person = u or not public.cir_linked(u, person) then raise exception 'not your friend'; end if;
  else
    if btrim(coalesce(flower_give.name, '')) = '' then raise exception 'for whom'; end if;
    if (select count(*) from public.circle_invites v where v.maker_id = u and v.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
    -- it is a little older than the invite for everybody, so that one never becomes this one
    c := public.cir_plain(u); select v.created_at into t from public.circle_invites v where v.code = c;
    c := public.cir_code();
    insert into public.circle_invites (code, maker_id, created_at) values (c, u, t - interval '1 microsecond');
  end if;
  insert into public.flower_gift (id, from_id, to_id, name, code, k, r, v, line) values (g, u, person, case when person is null then public.cir_name(flower_give.name) end, c, flower_give.k, coalesce(flower_give.r, ''), coalesce(flower_give.v, ''), l);
  return public.flower_out(u);
end $$;
-- take it back, as long as it is not planted. ok = false: it already grows there
create or replace function public.flower_back(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); c text; f boolean;
begin
  delete from public.flower_gift x where x.id = g and x.from_id = u and x.got_at is null returning x.code into c;
  f := found;
  if c is not null then update public.circle_invites i set ended_at = now() where i.code = c and i.maker_id = u and i.ended_at is null; end if;
  return public.flower_out(u, jsonb_build_object('ok', f));
end $$;
create or replace function public.flower_plant(g uuid, d date) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_gift; s public.flower_spot; p jsonb; y date := public.flower_date(d);
begin
  select * into x from public.flower_gift z where z.id = g and z.to_id = u for update;
  if x.id is null then raise exception 'no such flowers'; end if;
  if x.got_at is not null then return public.flower_out(u); end if;
  p := jsonb_build_object('g', x.id, 'k', x.k, 'm', public.flower_mid(x.k), 'r', x.r, 'v', x.v, 'line', coalesce(x.line, ''), 'at', x.given_at, 'days', 1, 'day', y);
  -- two bunches of one friend planted in the same second
  perform pg_advisory_xact_lock(hashtextextended(u::text || coalesce(x.from_id::text, ''), 0));
  if x.from_id is not null then select * into s from public.flower_spot z where z.owner_id = u and z.friend_id = x.from_id for update; end if;
  if s.id is null then insert into public.flower_spot (owner_id, friend_id, parts, new_at, what) values (u, x.from_id, jsonb_build_array(p), now(), 'new');
  else
    -- a place holds six bunches: the oldest makes room
    s.parts := jsonb_build_array(p) || s.parts;
    while jsonb_array_length(s.parts) > 6 loop perform public.flower_press(u, s.friend_id, s.parts -> -1); s.parts := s.parts - (-1); end loop;
    update public.flower_spot z set parts = s.parts, at = now(), new_at = now(), what = 'new' where z.id = s.id;
  end if;
  update public.flower_gift z set got_at = now() where z.id = g;
  -- the shelf holds six of each friend too. What falls off it does not come back
  update public.flower_gift z set kept = false where z.id in (select q.id from (select h.id, row_number() over (order by h.given_at desc) n from public.flower_gift h
    where h.to_id = u and h.from_id is not distinct from x.from_id and h.got_at is not null and h.kept) q where q.n > 6);
  return public.flower_out(u);
end $$;
create or replace function public.flower_no(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  update public.flower_gift x set no_at = now() where x.id = g and x.to_id = u and x.got_at is null and x.no_at is null;
  return public.flower_out(u);
end $$;
-- a bunch leaves the shelf in the cabin. In the garden nothing changes
create or replace function public.flower_off(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  update public.flower_gift x set kept = false where x.id = g and x.to_id = u and x.got_at is not null;
  return public.flower_out(u);
end $$;
-- the owner is in the garden today: one more day for every bunch
create or replace function public.flower_day(d date) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); y date := public.flower_date(d);
begin
  update public.flower_spot s set parts = (select jsonb_agg(case when (p ->> 'day')::date < y then p || jsonb_build_object('days', least(99, (p ->> 'days')::int + 1), 'day', y) else p end order by i) from jsonb_array_elements(s.parts) with ordinality e(p, i))
   where s.owner_id = u and exists (select 1 from jsonb_array_elements(s.parts) p where (p ->> 'day')::date < y);
  return public.flower_out(u);
end $$;
-- gone to seed: the bunches gs bloom again, stay as they are, or new ones that you picked take their place
create or replace function public.flower_again(s uuid, gs uuid[], d date) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_spot := public.flower_find(u, s); y date := public.flower_date(d); w boolean;
begin
  if x.id is not null and exists (select 1 from jsonb_array_elements(x.parts) p where (p ->> 'g')::uuid = any (gs) and (p ->> 'days')::int >= 7) then
    w := coalesce(x.new_at, '-infinity') < now() - interval '7 days';
    update public.flower_spot z set new_at = case when w then now() else z.new_at end, what = case when w then 'again' else z.what end,
      parts = (select jsonb_agg(case when (p ->> 'g')::uuid = any (gs) and (p ->> 'days')::int >= 7 then (p - 'asked') || jsonb_build_object('days', 2, 'day', y, 'sd', 1) else p end order by i) from jsonb_array_elements(x.parts) with ordinality e(p, i)) where z.id = x.id;
  end if;
  return public.flower_out(u);
end $$;
create or replace function public.flower_leave(s uuid, gs uuid[]) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_spot := public.flower_find(u, s);
begin
  if x.id is not null then
    update public.flower_spot z set parts = (select jsonb_agg(case when (p ->> 'g')::uuid = any (gs) then p || '{"asked":true}'::jsonb else p end order by i) from jsonb_array_elements(x.parts) with ordinality e(p, i)) where z.id = x.id;
  end if;
  return public.flower_out(u);
end $$;
create or replace function public.flower_fresh(s uuid, gs uuid[], d date, g uuid, k text, r text default '', v text default '') returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_spot := public.flower_find(u, s); q jsonb; n jsonb;
begin
  if x.id is null then raise exception 'no such place'; end if;
  if flower_fresh.k !~ '^([A-Za-z][0-9a-z]){1,40}$' or coalesce(flower_fresh.r, '') not in ('', 'red', 'sun', 'sky', 'cream', 'rose') or coalesce(flower_fresh.v, '') !~ '^(w[0-5]|p[0-9])?$' then raise exception 'bad flowers'; end if;
  if exists (select 1 from jsonb_array_elements(x.parts) p where p ->> 'g' = g::text) then return public.flower_out(u); end if;
  n := jsonb_build_array(jsonb_build_object('g', g, 'k', flower_fresh.k, 'm', public.flower_mid(flower_fresh.k), 'r', coalesce(flower_fresh.r, ''), 'v', coalesce(flower_fresh.v, ''), 'line', '', 'at', now(), 'own', 1, 'days', 1, 'day', public.flower_date(d)));
  for q in select p from jsonb_array_elements(x.parts) with ordinality e(p, i) order by i loop
    if (q ->> 'g')::uuid = any (gs) then perform public.flower_press(u, x.friend_id, q); else n := n || q; end if;
  end loop;
  while jsonb_array_length(n) > 6 loop perform public.flower_press(u, x.friend_id, n -> -1); n := n - (-1); end loop;
  update public.flower_spot z set parts = n where z.id = x.id;
  return public.flower_out(u);
end $$;
-- the bunches gs leave the garden. One flower of each stays in the book. When none is left, the place is free again
create or replace function public.flower_clear(s uuid, gs uuid[]) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_spot := public.flower_find(u, s); q jsonb; n jsonb := '[]';
begin
  if x.id is not null then
    for q in select p from jsonb_array_elements(x.parts) with ordinality e(p, i) order by i loop
      if (q ->> 'g')::uuid = any (gs) then perform public.flower_press(u, x.friend_id, q); else n := n || q; end if;
    end loop;
    if jsonb_array_length(n) = 0 then delete from public.flower_spot z where z.id = x.id; else update public.flower_spot z set parts = n where z.id = x.id; end if;
  end if;
  return public.flower_out(u);
end $$;
create or replace function public.flower_tear(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  delete from public.flower_page p where p.owner_id = u and p.id = g;
  return public.flower_out(u);
end $$;
-- the giver has seen the good news
create or replace function public.flower_told(f uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  update public.flower_spot s set told_at = now() where s.owner_id = f and s.friend_id = u;
  return public.flower_out(u);
end $$;

-- ---------- a friend with the link ----------
-- before they sign in: who picked the flowers, and the flowers
create or replace function public.flower_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', g.id, 'from', m.name, 'to', g.name, 'k', g.k, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at)
    from public.flower_gift g join public.circle_invites i on i.code = g.code and i.ended_at is null join public.circle_me m on m.user_id = g.from_id
   where g.code = flower_peek.code and g.to_id is null $$;
-- after join_invite: the flowers are theirs. The first one who comes with the link gets them. g = null: somebody else was first
create or replace function public.flower_take(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_gift;
begin
  select * into x from public.flower_gift z where z.code = flower_take.code for update;
  if x.id is null or x.from_id is null or x.from_id = u or (x.to_id is not null and x.to_id <> u) or not public.cir_linked(x.from_id, u) then return public.flower_out(u); end if;
  if x.to_id is null then update public.flower_gift z set to_id = u where z.id = x.id; end if;
  return public.flower_out(u, jsonb_build_object('g', x.id));
end $$;

-- ---------- when somebody deletes their account ----------
-- their flowers stay where they grow, but the words they wrote go with their name
create or replace function public.flower_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_table_name = 'flower_spot' then new.parts := (select jsonb_agg(p || '{"line":""}' order by i) from jsonb_array_elements(new.parts) with ordinality e(p, i)); else new.line := null; end if;
  return new;
end $$;
drop trigger if exists flower_gone on public.flower_gift;
create trigger flower_gone before update of from_id on public.flower_gift for each row when (old.from_id is not null and new.from_id is null) execute function public.flower_gone();
drop trigger if exists flower_gone on public.flower_spot;
create trigger flower_gone before update of friend_id on public.flower_spot for each row when (old.friend_id is not null and new.friend_id is null) execute function public.flower_gone();
drop trigger if exists flower_gone on public.flower_page;
create trigger flower_gone before update of friend_id on public.flower_page for each row when (old.friend_id is not null and new.friend_id is null) execute function public.flower_gone();

-- ---------- when two people part ----------
-- you removed somebody: their flowers leave your garden, your shelf and your book, and what is still on its way between you goes too.
-- The other garden stays as it is, nobody is told. The name there stays, only the buttons to write to you are gone
create or replace function public.flower_blocked() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.flower_spot s where s.owner_id = new.owner_id and s.friend_id = new.person_id;
  delete from public.flower_page p where p.owner_id = new.owner_id and p.friend_id = new.person_id;
  update public.flower_gift g set kept = false where g.to_id = new.owner_id and g.from_id = new.person_id;
  delete from public.flower_gift g where g.got_at is null and ((g.from_id = new.owner_id and g.to_id = new.person_id) or (g.from_id = new.person_id and g.to_id = new.owner_id));
  return null;
end $$;
drop trigger if exists flower_blocked on public.circle_blocks;
create trigger flower_blocked after insert or update on public.circle_blocks for each row execute function public.flower_blocked();

-- ---------- Manu's desk may count two more rooms, 'flw' and 'grd'. Whatever else is on its list by now stays ----------
do $$ declare d text; begin
  if to_regprocedure('public.desk_place(text,boolean)') is null then return; end if;
  d := pg_get_functiondef('public.desk_place(text,boolean)'::regprocedure);
  if d like '%''flw''%' then return; end if;
  if d not like '%''draw'',%' then raise exception 'desk_place looks different now'; end if;
  execute replace(d, '''draw'',', '''draw'',''flw'',''grd'',');
end $$;

-- ---------- who may call what ----------
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'flower\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('flower_all','flower_give','flower_back','flower_plant','flower_no','flower_day','flower_again','flower_leave','flower_fresh','flower_clear','flower_off','flower_tear','flower_told','flower_peek','flower_take') then
      execute format('grant execute on function %s to authenticated', f.s);
    end if;
    if f.n = 'flower_peek' then execute format('grant execute on function %s to anon', f.s); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;
