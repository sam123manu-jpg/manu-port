-- Happember: things you do for a friend, the shared base (2 Jan 2027). migrate-60. Needs 17, 18, 21, 22, 25, 26 and 41.
-- Three new tables and one table of rules. Six functions of "waiting friends" (migrate-18), friends_news and two of the notices get one more branch each. No row that exists is changed.
-- The page never reads a table. It calls the functions below, and each of them only touches what belongs to the person who calls.
-- A new thing (visit, pot, ball, joke) = one row in with_kind, in its own migration. Safe to run twice. Way back: undo-60.sql. Test: test60.js
begin;
set local lock_timeout = '4s';
do $$ begin
  if to_regprocedure('public.flower_open(uuid)') is null or to_regprocedure('public.push_there(uuid,text,uuid)') is null or to_regprocedure('public.cir_named(text)') is null or to_regclass('public.glad') is null then raise exception 'an earlier migration is missing'; end if;
end $$;

-- ---------- tables ----------
create table if not exists public.with_kind (
  kind     text primary key check (kind ~ '^[a-z]{2,12}$'),
  days     smallint,                                 -- not used any more (Manu, 2 Jan 2027: nothing that a friend gave runs out)
  one      boolean not null default false,           -- one open at a time for each pair
  free     smallint not null default 3,              -- with "one": after so many days a new one may go too. The older one stays where it is
  room     smallint not null default 100,            -- so many people at most by one link
  fire     boolean not null default false,           -- everybody who came by the link sees the answers of all (a campfire). Without it they are for the sender alone
  hide     boolean not null default false,           -- the friend does not hear who sent it until it is answered
  tell     boolean not null default true,            -- "Mia has it" may also be a notice
  link     boolean not null default true,            -- may go to a new person by link
  grp      boolean not null default false,           -- one link for a whole chat: everybody who opens it gets their own
  edit     boolean not null default false,           -- the sender may change it until somebody has it
  x_max    int not null default 4000,                -- size of the thing and of the answer
  a_max    int not null default 2000
);
insert into public.with_kind (kind, grp) values ('evening', true) on conflict do nothing;

-- what was made. One row, however many people get it
create table if not exists public.with_thing (
  id      uuid primary key,                          -- made on the phone: the same number sent twice makes one thing
  from_id uuid references auth.users(id) on delete set null,
  kind    text not null references public.with_kind(kind),
  x       jsonb not null check (jsonb_typeof(x) = 'object'),
  day     date,                                      -- opens on this day, 18:00 on the friend's own clock
  at      timestamptz not null default now()
);
create index if not exists with_thing_from on public.with_thing (from_id, at desc);
-- one row for each person who gets it
create table if not exists public.with_to (
  id       uuid primary key default gen_random_uuid(),
  thing_id uuid not null references public.with_thing(id) on delete cascade,
  to_id    uuid references auth.users(id) on delete set null,
  name     text check (name is null or char_length(name) between 1 and 24),   -- a friend who still has to come
  code     text,
  at       timestamptz not null default now(),       -- since when it is with this person
  has_at   timestamptz,                              -- opened it, or said "Later"
  later    boolean not null default false,
  done_at  timestamptz,
  a        jsonb check (a is null or jsonb_typeof(a) = 'object'),     -- the answer. The first one counts
  find     jsonb check (find is null or jsonb_typeof(find) = 'object' and octet_length(find::text) <= 1000), -- what came home without the friend (visits)
  off_at   timestamptz,                              -- not wanted, or the two parted. The sender is not told
  away_to  boolean not null default false,           -- put away from the cupboard, each for themselves
  away_from boolean not null default false,
  guest    text check (guest is null or char_length(guest) between 20 and 40)   -- came by the link of a group and has no account: the number that only this phone and its link know
);
-- one link for a whole chat. It never asks how many: everybody who opens it gets a row of their own in with_to
create table if not exists public.with_link (
  code     text primary key,
  thing_id uuid not null unique references public.with_thing(id) on delete cascade,
  room     smallint not null,
  at       timestamptz not null default now(),
  ended_at timestamptz
);
create unique index if not exists with_to_pair on public.with_to (thing_id, to_id) where to_id is not null;
create unique index if not exists with_to_code on public.with_to (code) where code is not null;
create unique index if not exists with_to_guest on public.with_to (thing_id, guest) where guest is not null;
create index if not exists with_to_guests on public.with_to (guest) where guest is not null;
create index if not exists with_to_me on public.with_to (to_id, at desc) where to_id is not null;
-- what comes back: has, later, done, and small ones that belong to one thing. from_id null + name = a guest by link
create table if not exists public.with_sign (
  id      uuid primary key default gen_random_uuid(),
  to_id   uuid not null references auth.users(id) on delete cascade,
  from_id uuid references auth.users(id) on delete cascade,
  name    text,
  kind    text not null references public.with_kind(kind),
  sign    text not null check (sign ~ '^[a-z]{2,12}$'),
  ref     uuid not null,                             -- with_to.id, or the pot
  x       jsonb check (x is null or octet_length(x::text) <= 1000),
  at      timestamptz not null default now(),
  told_at timestamptz
);
create unique index if not exists with_sign_once on public.with_sign (to_id, ref, sign, coalesce(from_id, '00000000-0000-0000-0000-000000000000'), coalesce(name, ''));
create index if not exists with_sign_new on public.with_sign (to_id, at desc) where told_at is null;
create index if not exists with_sign_from on public.with_sign (from_id);
create index if not exists with_sign_ref on public.with_sign (ref);
do $$ declare t text; begin
  foreach t in array array['with_kind', 'with_thing', 'with_to', 'with_sign', 'with_link'] loop
    execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop; end $$;

-- ---------- inside ----------
-- a row that the friend can still answer
create or replace function public.with_live(t public.with_to, k public.with_kind) returns boolean language sql stable set search_path = '' as $f$
  select t.off_at is null and t.done_at is null $f$;
-- how many others got the same thing: a number, true for the link of a chat, nothing when it is for one
create or replace function public.with_also(t uuid) returns jsonb language sql stable security definer set search_path = '' as $f$
  select case when exists (select 1 from public.with_link l where l.thing_id = with_also.t) then 'true'::jsonb else (select case when count(*) > 1 then to_jsonb(count(*) - 1) end from public.with_to w where w.thing_id = with_also.t) end $f$;
-- when a closed box opens: 18:00 of that day where this person lives, as far as we know it
create or replace function public.with_due(u uuid, d date) returns timestamptz language sql stable security definer set search_path = '' as $f$
  select (d + time '18:00') at time zone coalesce((select m.tz from public.push_me m where m.user_id = u), 'UTC') $f$;
-- good news for somebody. Other migrations call it too (the pot: people in one pot need not be friends). f null = a guest with this name
create or replace function public.with_tell(u uuid, f uuid, name text, kind text, sign text, ref uuid, x jsonb default null, wait interval default '45 seconds', push boolean default true) returns boolean
language plpgsql security definer set search_path = '' as $f$
declare i uuid; t uuid; many boolean := false;
begin
  if u is null or u = f then return false; end if;
  insert into public.with_sign (to_id, from_id, name, kind, sign, ref, x) values (u, f, case when f is null then public.cir_name(with_tell.name) end, with_tell.kind, with_tell.sign, with_tell.ref, with_tell.x) on conflict do nothing returning id into i;
  if i is null then return false; end if;
  -- one thing = one notice: the answer takes the place of "has it" while that one still waits
  if push then
    select w.thing_id into t from public.with_to w where w.id = with_tell.ref;
    many := t is not null and (exists (select 1 from public.with_link l where l.thing_id = t) or (select count(*) from public.with_to w where w.thing_id = t) > 2);
    if not many then perform public.push_add(u, f, case when with_tell.sign in ('has', 'later', 'done', 'day', 'saw', 'lives', 'secret') then 'with' || with_tell.sign else 'withback' end, with_tell.ref, wait);
      -- the answer takes the place of "has it" while that one still waits
      if with_tell.sign = 'day' then delete from public.push_news n where n.user_id = u and n.ref = with_tell.ref and n.kind = 'withsaw'; end if;
      if with_tell.sign in ('done', 'later') then delete from public.push_news n where n.user_id = u and n.ref = with_tell.ref and n.kind in ('withhas', 'withlater') and n.kind <> 'with' || with_tell.sign; end if;
    -- given to many: "has it" is only in the app, and the answers of some time are one notice. The first after twenty minutes, then at most every six hours
    elsif with_tell.sign not in ('has', 'later') and not exists (select 1 from public.push_news n where n.user_id = u and n.kind = 'withmany' and n.ref = t) then
      perform public.push_add(u, null, 'withmany', t, case when exists (select 1 from public.with_sign s join public.with_to w on w.id = s.ref where w.thing_id = t and s.to_id = u and s.id <> i and s.sign not in ('has', 'later') and s.at > now() - interval '6 hours') then interval '6 hours' else interval '20 minutes' end);
    end if;
  end if;
  return true;
end $f$;
create or replace function public.with_come(t uuid) returns void language plpgsql security definer set search_path = '' as $f$
declare r record;
begin
  select w.id, w.to_id, h.from_id, h.day, h.kind, h.id thing, k.hide into r from public.with_to w join public.with_thing h on h.id = w.thing_id join public.with_kind k on k.kind = h.kind where w.id = with_come.t;
  -- several of one kind from one person on one day ring once
  if r.to_id is not null and not (r.day is null and exists (select 1 from public.with_to w join public.with_thing h on h.id = w.thing_id where w.to_id = r.to_id and h.from_id = r.from_id and h.kind = r.kind and h.id <> r.thing and h.day is null and w.has_at is null and w.off_at is null and w.at > now() - interval '24 hours')) then perform public.push_add(r.to_id, case when r.hide then null else r.from_id end, 'with', r.id, '45 seconds', case when r.day is not null then public.with_due(r.to_id, r.day) end); end if;
end $f$;

-- the campfire: who sits there and what they brought, the first one first. id = the row of the one who asks
create or replace function public.with_ring(t uuid, id uuid) returns jsonb language sql stable security definer set search_path = '' as $f$
  select case when exists (select 1 from public.with_thing h join public.with_kind k on k.kind = h.kind where h.id = with_ring.t and k.fire) then coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('name', coalesce(w.name, (select m.name from public.circle_me m where m.user_id = w.to_id), ''), 'a', w.a, 'at', w.done_at, 'me', case when w.id = with_ring.id then true end)) order by w.done_at)
    from public.with_to w where w.thing_id = with_ring.t and w.done_at is not null and w.a <> '{}'::jsonb), '[]'::jsonb) end $f$;

-- ---------- what the page calls ----------
-- everything of one person. Nothing here says since when a friend has something, or that a friend does not want it
create or replace function public.with_all() returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  return jsonb_build_object('now', now(),
    -- for me, the oldest first. All of it, also after months: the page shows it as "While you were away"
    'come', coalesce((select jsonb_agg(q.j order by q.t) from (select w.at t,
        jsonb_strip_nulls(jsonb_build_object('id', w.id, 'kind', h.kind, 'x', case when k.hide then null else h.x end, 'day', h.day, 'at', w.at, 'has', case when w.has_at is not null then true end, 'later', case when w.later then true end, 'also', public.with_also(h.id)))
          || case when k.hide or h.from_id is null then '{}'::jsonb else public.flower_who(u, h.from_id) end j
       from public.with_to w join public.with_thing h on h.id = w.thing_id join public.with_kind k on k.kind = h.kind
      where w.to_id = u and public.with_live(w, k) order by w.at limit 300) q), '[]'::jsonb),
    -- what I sent. st: way, has, later, done, home (the place is free again)
    'gave', coalesce((select jsonb_agg(q.j order by q.t desc) from (select w.at t, jsonb_strip_nulls(jsonb_build_object('id', w.id, 'thing', h.id, 'kind', h.kind, 'x', h.x, 'day', h.day, 'at', w.at, 'a', w.a, 'find', w.find, 'away', case when w.away_from then true end,
          'st', case when w.done_at is not null then 'done' when w.later then 'later' when w.has_at is not null then 'has' when k.one and w.at < now() - make_interval(days => k.free) then 'home' else 'way' end,
          'code', case when w.to_id is null and w.done_at is null then w.code end, 'guest', case when w.to_id is null then true end))
          || case when w.to_id is null then jsonb_build_object('name', coalesce(w.name, '')) else public.flower_who(u, w.to_id) end j
       from public.with_to w join public.with_thing h on h.id = w.thing_id join public.with_kind k on k.kind = h.kind where h.from_id = u order by w.at desc limit 400) q), '[]'::jsonb),
    -- my links for a whole chat
    'links', coalesce((select jsonb_agg(q.j order by q.t desc) from (select l.at t, jsonb_strip_nulls(jsonb_build_object('thing', h.id, 'kind', h.kind, 'x', h.x, 'day', h.day, 'at', l.at, 'code', l.code, 'end', case when l.ended_at is not null then true end)) j
       from public.with_link l join public.with_thing h on h.id = l.thing_id where h.from_id = u order by l.at desc limit 60) q), '[]'::jsonb),
    -- friends with the same name: since when they are here, so that the page can tell them apart
    'same', coalesce((select jsonb_object_agg(q.p, q.a) from (select c.person_id p, c.created_at a, count(*) over (partition by lower(coalesce(c.nick, m.name))) n from public.circle_people c join public.circle_me m on m.user_id = c.person_id where c.owner_id = u) q where q.n > 1), '{}'::jsonb),
    -- the cupboard: what I got and opened
    'kept', coalesce((select jsonb_agg(q.j order by q.t desc) from (select w.at t, jsonb_strip_nulls(jsonb_build_object('id', w.id, 'kind', h.kind, 'x', h.x, 'a', w.a, 'at', w.at, 'away', case when w.away_to then true end)) || case when h.from_id is null then jsonb_build_object('name', '') else public.flower_who(u, h.from_id) end j
       from public.with_to w join public.with_thing h on h.id = w.thing_id where w.to_id = u and w.done_at is not null order by w.at desc limit 200) q), '[]'::jsonb),
    'news', coalesce((select jsonb_agg(q.j order by q.t desc) from (select s.at t, jsonb_strip_nulls(jsonb_build_object('id', s.id, 'kind', s.kind, 'sign', s.sign, 'ref', s.ref, 'x', s.x, 'at', s.at)) || case when s.from_id is null then jsonb_build_object('name', s.name) else public.flower_who(u, s.from_id) end j
       from public.with_sign s where s.to_id = u and s.told_at is null order by s.at desc limit 300) q), '[]'::jsonb));
end $f$;

-- send. people = friends, names = new people, each with a link of their own. busy = friends who still have your last one
create or replace function public.with_give(t uuid, kind text, x jsonb, people uuid[] default '{}', names text[] default '{}', day date default null, link boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $f$
#variable_conflict use_column
declare u uuid := public.flower_me(); k public.with_kind; p uuid; n text; c text; z timestamptz; i uuid; busy uuid[] := '{}'; cnt int := 0;
begin
  if exists (select 1 from public.with_thing h where h.id = with_give.t) then
    if not exists (select 1 from public.with_thing h where h.id = with_give.t and h.from_id = u) then raise exception 'bad id'; end if;
    return public.with_all() || '{"busy":[]}'::jsonb;
  end if;
  select * into k from public.with_kind q where q.kind = with_give.kind;
  if k.kind is null then raise exception 'bad kind'; end if;
  if with_give.x is null or jsonb_typeof(with_give.x) <> 'object' or octet_length(with_give.x::text) > k.x_max then raise exception 'too big'; end if;
  people := array(select distinct q from unnest(coalesce(with_give.people, '{}')) q where q is not null);
  names := array(select distinct on (lower(public.cir_name(q))) public.cir_name(q) from unnest(coalesce(with_give.names, '{}')) q where btrim(coalesce(q, '')) <> '');
  if with_give.link and not k.grp then raise exception 'no link'; end if;
  if cardinality(people) + cardinality(names) = 0 and not with_give.link then raise exception 'for whom'; end if;
  if cardinality(people) > 20 or cardinality(names) > 5 then raise exception 'too many people'; end if;
  if cardinality(names) > 0 and not k.link then raise exception 'no link'; end if;
  if with_give.day is not null and (with_give.day < current_date - 1 or with_give.day > current_date + 366) then raise exception 'bad day'; end if;
  perform 1 from public.circle_me m where m.user_id = u for update;
  if not found then raise exception 'no name'; end if;
  if (select count(*) from public.with_thing h where h.from_id = u and h.at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.with_thing (id, from_id, kind, x, day) values (with_give.t, u, k.kind, with_give.x, with_give.day);
  foreach p in array people loop
    if p = u or not public.cir_linked(u, p) then raise exception 'not your friend'; end if;
    if k.one then
      -- saved with "Later" does not take the place
      if exists (select 1 from public.with_to w join public.with_thing h on h.id = w.thing_id where h.from_id = u and h.kind = k.kind and w.to_id = p and w.done_at is null and not w.later and w.at > now() - make_interval(days => k.free)) then busy := busy || p; continue; end if;
    end if;
    insert into public.with_to (thing_id, to_id) values (with_give.t, p) returning id into i; cnt := cnt + 1;
    perform public.with_come(i);
  end loop;
  if cardinality(names) > 0 and (select count(*) from public.circle_invites v where v.maker_id = u and v.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
  foreach n in array names loop
    -- a little older than the invite for everybody, so that one never becomes this one
    c := public.cir_plain(u); select v.created_at into z from public.circle_invites v where v.code = c;
    c := public.cir_code(); insert into public.circle_invites (code, maker_id, created_at) values (c, u, z - interval '1 microsecond');
    insert into public.with_to (thing_id, name, code) values (with_give.t, n, c); cnt := cnt + 1;   -- the trigger wait_on puts it on the seat of this name
  end loop;
  if with_give.link then insert into public.with_link (code, thing_id, room) values (public.cir_code(), with_give.t, k.room);
  elsif cnt = 0 then delete from public.with_thing h where h.id = with_give.t; end if;
  return public.with_all() || jsonb_build_object('busy', to_jsonb(busy));
end $f$;

-- change it while nobody has it
create or replace function public.with_edit(t uuid, x jsonb) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); k public.with_kind;
begin
  select q.* into k from public.with_thing h join public.with_kind q on q.kind = h.kind where h.id = with_edit.t and h.from_id = u for update of h;
  if k.kind is null or not k.edit or jsonb_typeof(with_edit.x) is distinct from 'object' or octet_length(with_edit.x::text) > k.x_max then return false; end if;
  perform 1 from public.with_to w where w.thing_id = with_edit.t for update;
  if exists (select 1 from public.with_to w where w.thing_id = with_edit.t and w.has_at is not null) then return false; end if;
  update public.with_thing h set x = with_edit.x where h.id = with_edit.t;
  return true;
end $f$;

-- take it back from one person while they do not have it. false = it is with your friend
create or replace function public.with_back(id uuid) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); t uuid; c text;
begin
  delete from public.with_to w using public.with_thing h where w.id = with_back.id and h.id = w.thing_id and h.from_id = u and w.has_at is null and w.done_at is null returning w.thing_id, w.code into t, c;
  if t is null then return false; end if;
  if c is not null then update public.circle_invites i set ended_at = now() where i.code = c and i.maker_id = u and i.ended_at is null and not exists (select 1 from public.circle_wait w where w.code = c); end if;
  delete from public.push_news n where n.ref = with_back.id and n.kind = 'with';
  delete from public.with_thing h where h.id = t and not exists (select 1 from public.with_to w where w.thing_id = t) and not exists (select 1 from public.with_link l where l.thing_id = t);
  return true;
end $f$;

-- the friend opens it: now I get what is in it (things that hide their sender give it here, still without a name). null = it is gone
create or replace function public.with_open(id uuid) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); w public.with_to; h public.with_thing; k public.with_kind; new_ boolean;
begin
  select * into w from public.with_to q where q.id = with_open.id and q.to_id = u for update;
  select * into h from public.with_thing q where q.id = w.thing_id; select * into k from public.with_kind q where q.kind = h.kind;
  if w.id is null or not (w.done_at is not null or public.with_live(w, k)) then return null; end if;
  if w.done_at is null then
    new_ := w.has_at is null;
    update public.with_to q set has_at = coalesce(q.has_at, now()), later = false where q.id = w.id;
    -- your friend sits down with it right now: that is news by itself (Manu, 2 Jan 2027)
    if new_ then perform public.with_tell(h.from_id, u, null, h.kind, 'has', w.id, null, '2 minutes', k.tell); end if;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('id', w.id, 'kind', h.kind, 'x', h.x, 'a', w.a, 'at', w.at, 'all', public.with_ring(h.id, w.id)));
end $f$;
create or replace function public.with_later(id uuid) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); r record;
begin
  select w.id, h.from_id, h.kind, k.tell into r from public.with_to w join public.with_thing h on h.id = w.thing_id join public.with_kind k on k.kind = h.kind where w.id = with_later.id and w.to_id = u and public.with_live(w, k) for update of w;
  if r.id is null then return false; end if;
  update public.with_to w set later = true, has_at = coalesce(w.has_at, now()) where w.id = r.id;
  delete from public.with_sign s where s.ref = r.id and s.sign = 'has' and s.told_at is null;
  perform public.with_tell(r.from_id, u, null, r.kind, 'later', r.id, null, '45 seconds', r.tell);
  return true;
end $f$;
-- not for me. Nobody hears it
create or replace function public.with_no(id uuid) returns void language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  update public.with_to w set off_at = now() where w.id = with_no.id and w.to_id = u and w.done_at is null and w.off_at is null;
  -- opened a moment ago and put away: no notice comes of it any more
  if found then delete from public.push_news n where n.ref = with_no.id and n.kind like 'with_%'; end if;
end $f$;
create or replace function public.with_end(w public.with_to, a jsonb, f uuid) returns boolean language plpgsql security definer set search_path = '' as $f$
declare h public.with_thing; k public.with_kind;
begin
  select * into h from public.with_thing q where q.id = w.thing_id; select * into k from public.with_kind q where q.kind = h.kind;
  if w.id is null or not public.with_live(w, k) then return false; end if;
  if jsonb_typeof(a) is distinct from 'object' or octet_length(a::text) > k.a_max then raise exception 'too big'; end if;
  update public.with_to q set a = with_end.a, done_at = now(), has_at = coalesce(q.has_at, now()), later = false where q.id = w.id;
  delete from public.with_sign s where s.ref = w.id and s.sign in ('has', 'later') and s.told_at is null;
  -- {} = "Good night": finished without an answer. The sender hears only "has it", if not yet
  if with_end.a <> '{}'::jsonb then perform public.with_tell(h.from_id, f, w.name, h.kind, 'done', w.id, nullif(jsonb_strip_nulls(jsonb_build_object('act', left(a ->> 'act', 20), 'h', left(a ->> 'h', 20))), '{}'::jsonb));
  else perform public.with_tell(h.from_id, f, w.name, h.kind, 'has', w.id, null, '2 minutes', k.tell and w.has_at is null); end if;
  return true;
end $f$;
-- the answer. The first one counts, also when the page was open on two phones
create or replace function public.with_answer(id uuid, a jsonb) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); w public.with_to;
begin
  select * into w from public.with_to q where q.id = with_answer.id and q.to_id = u for update;
  return public.with_end(w, a, u);
end $f$;
-- the list goes on: what I gave, or what I have, before this moment
create or replace function public.with_older(gave boolean, before timestamptz) returns jsonb language sql stable security definer set search_path = '' as $f$
  select coalesce(jsonb_agg(q.j order by q.t desc), '[]'::jsonb) from (select w.at t, jsonb_strip_nulls(jsonb_build_object('id', w.id, 'thing', h.id, 'kind', h.kind, 'x', h.x, 'at', w.at, 'a', w.a, 'find', case when with_older.gave then w.find end, 'guest', case when with_older.gave and w.to_id is null then true end,
      'st', case when w.done_at is not null then 'done' when w.later then 'later' when w.has_at is not null then 'has' else 'way' end)) || case when with_older.gave and w.to_id is null then jsonb_build_object('name', coalesce(w.name, '')) when not with_older.gave and h.from_id is null then jsonb_build_object('name', '') else public.flower_who(public.flower_me(), case when with_older.gave then w.to_id else h.from_id end) end j
    from public.with_to w join public.with_thing h on h.id = w.thing_id
   where w.at < with_older.before and case when with_older.gave then h.from_id = public.flower_me() and not w.away_from else w.to_id = public.flower_me() and w.done_at is not null and not w.away_to end order by w.at desc limit 100) q $f$;
-- a small sign that belongs to a thing, in either direction: lives ("your hat is still on"), day ("that made my day"), secret ...
create or replace function public.with_say(id uuid, sign text, x jsonb default null) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); r record;
begin
  if with_say.sign not in ('lives', 'day', 'saw', 'secret') then raise exception 'bad sign'; end if;
  select w.to_id, h.from_id, h.kind, w.done_at, w.has_at into r from public.with_to w join public.with_thing h on h.id = w.thing_id where w.id = with_say.id and (w.to_id = u or h.from_id = u);
  if r.has_at is null or r.to_id is null or r.from_id is null or not public.cir_linked(u, case when r.to_id = u then r.from_id else r.to_id end) then return false; end if;
  if with_say.sign in ('day', 'saw') and r.from_id <> u or with_say.sign not in ('day', 'saw') and r.to_id <> u then return false; end if;
  return public.with_tell(case when r.to_id = u then r.from_id else r.to_id end, u, null, r.kind, with_say.sign, with_say.id, with_say.x, case when with_say.sign = 'saw' then interval '2 minutes' else interval '45 seconds' end, true);
end $f$;
create or replace function public.with_told(ids uuid[]) returns void language sql security definer set search_path = '' as $f$
  update public.with_sign s set told_at = now() where s.to_id = public.flower_me() and s.id = any (ids) and s.told_at is null $f$;
-- what came home without the friend. Once
create or replace function public.with_found(id uuid, x jsonb) returns boolean language plpgsql security definer set search_path = '' as $f$
begin
  update public.with_to w set find = with_found.x from public.with_thing h where w.id = with_found.id and h.id = w.thing_id and h.from_id = public.flower_me() and w.find is null;
  return found;
end $f$;
-- the cupboard: put away, or take out again. Only for me
create or replace function public.with_away(ids uuid[], away boolean) returns void language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  update public.with_to w set away_to = with_away.away where w.id = any (ids) and w.to_id = u;
  update public.with_to w set away_from = with_away.away from public.with_thing h where w.id = any (ids) and h.id = w.thing_id and h.from_id = u;
end $f$;

-- ---------- a new person by link ----------
-- who has the link may look and answer once, without an account. null = the link is closed, or somebody with an account has it
create or replace function public.with_guest(code text, a jsonb default null, has boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare w public.with_to; h public.with_thing; k public.with_kind; m text; ok boolean;
begin
  select q.* into w from public.with_to q join public.circle_invites i on i.code = q.code and i.ended_at is null where q.code = with_guest.code and q.to_id is null for update of q;
  select * into h from public.with_thing q where q.id = w.thing_id; select * into k from public.with_kind q where q.kind = h.kind;
  select n.name into m from public.circle_me n where n.user_id = h.from_id;
  if w.id is null or m is null or not k.link or not (w.done_at is not null or public.with_live(w, k)) then return null; end if;
  if h.from_id is distinct from auth.uid() then   -- the sender tries the link: nothing counts
    if with_guest.a is not null then ok := public.with_end(w, with_guest.a, null);
    elsif with_guest.has and w.has_at is null then
      update public.with_to q set has_at = now() where q.id = w.id; perform public.with_tell(h.from_id, null, w.name, h.kind, 'has', w.id, null, '2 minutes', k.tell);
    end if;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('id', w.id, 'kind', h.kind, 'x', h.x, 'day', h.day, 'at', w.at, 'from', m, 'to', w.name, 'ok', ok, 'also', public.with_also(h.id), 'done', case when w.done_at is not null or ok then true end));
end $f$;
-- the same person with an account: it is theirs, with the answer that lies there
create or replace function public.with_take(code text) returns uuid language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); w public.with_to; f uuid;
begin
  select * into w from public.with_to q where q.code = with_take.code for update;
  select h.from_id into f from public.with_thing h where h.id = w.thing_id;
  if w.id is null or f is null or f = u or (w.to_id is not null and w.to_id <> u) or not public.cir_linked(f, u) then return null; end if;
  if w.to_id is null then
    if exists (select 1 from public.with_to q where q.thing_id = w.thing_id and q.to_id = u) then return null; end if;
    update public.with_to q set to_id = u, at = case when q.done_at is null and q.has_at is null then now() else q.at end where q.id = w.id;
  end if;
  return w.id;
end $f$;

-- ---------- one link for a whole chat ----------
-- what: look (tells nobody, takes no place), open, later, answer, no. Who has an account gets a row like from a friend and goes on with the functions above. Who has none has a number of their own (guest).
-- gives {kind, from, day, x ...}; st: new, has, done. full = all places are taken, end = closed, mine = the sender tries it. null = there is no such link
create or replace function public.with_seat(code text, guest text default null, what text default 'look', name text default null, a jsonb default null) returns jsonb language plpgsql security definer set search_path = '' as $f$
#variable_conflict use_column
declare u uuid := auth.uid(); l public.with_link; h public.with_thing; k public.with_kind; w public.with_to; m text; ok boolean; g text := case when auth.uid() is null then with_seat.guest end;
begin
  select * into l from public.with_link q where q.code = with_seat.code; if l.code is null then return null; end if;
  if with_seat.what <> 'look' then perform 1 from public.with_link q where q.code = l.code for update; end if;
  select * into h from public.with_thing q where q.id = l.thing_id; select * into k from public.with_kind q where q.kind = h.kind;
  select n.name into m from public.circle_me n where n.user_id = h.from_id;
  if u is not null and u = h.from_id then return jsonb_strip_nulls(jsonb_build_object('mine', true, 'thing', h.id, 'kind', h.kind, 'day', h.day, 'from', m, 'x', case when k.fire then h.x end, 'all', public.with_ring(h.id, null))); end if;
  if u is not null and exists (select 1 from public.circle_blocks b where (b.owner_id = u and b.person_id = h.from_id) or (b.owner_id = h.from_id and b.person_id = u)) then return null; end if;
  if u is not null then select * into w from public.with_to q where q.thing_id = h.id and q.to_id = u for update;
  elsif g is not null then select * into w from public.with_to q where q.thing_id = h.id and q.guest = g and q.to_id is null for update; end if;
  if w.id is null then
    if m is null or l.ended_at is not null then return jsonb_build_object('end', true, 'kind', h.kind, 'from', coalesce(m, '')); end if;
    if (select count(*) from public.with_to q where q.thing_id = h.id) >= l.room then -- who finds a campfire full may still look around. An ended link shows a stranger nothing
      return jsonb_strip_nulls(jsonb_build_object('full', true, 'kind', h.kind, 'from', m, 'x', case when k.fire then h.x end, 'all', public.with_ring(h.id, null))); end if;
    if with_seat.what in ('open', 'later', 'answer') then
      if u is null and (g is null or char_length(g) not between 20 and 40) then raise exception 'no number'; end if;
      if u is not null and not exists (select 1 from public.circle_me n where n.user_id = u) then
        insert into public.circle_me (user_id, name) values (u, public.cir_name(coalesce(nullif(btrim(with_seat.name), ''), 'Friend'))) on conflict do nothing; end if;
      insert into public.with_to (thing_id, to_id, guest) values (h.id, u, g) returning * into w;
    end if;
  end if;
  if w.id is not null then
    if with_seat.what = 'no' then update public.with_to q set off_at = now() where q.id = w.id and q.done_at is null; return null; end if;
    if u is null and with_seat.name is not null and btrim(with_seat.name) <> '' and w.done_at is null then update public.with_to q set name = public.cir_name(with_seat.name) where q.id = w.id returning * into w; end if;
    if with_seat.what = 'open' and w.has_at is null or with_seat.what = 'later' and w.done_at is null then
      update public.with_to q set has_at = coalesce(q.has_at, now()), later = with_seat.what = 'later' where q.id = w.id returning * into w;
      -- somebody without a name is no news yet
      if u is not null and h.from_id is not null then perform public.with_tell(h.from_id, u, null, h.kind, case when with_seat.what = 'later' then 'later' else 'has' end, w.id, null, '2 minutes', false); end if;
    elsif with_seat.what = 'answer' and with_seat.a is not null then ok := public.with_end(w, with_seat.a, u); select * into w from public.with_to q where q.id = w.id; end if;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('kind', h.kind, 'from', coalesce(m, ''), 'day', h.day, 'ok', ok, 'also', true, 'id', w.id, 'name', w.name, 'st', case when w.done_at is not null then 'done' when w.later then 'later' when w.has_at is not null then 'has' else 'new' end,
    'x', case when w.has_at is not null or k.fire then h.x end, 'a', w.a, 'all', public.with_ring(h.id, w.id),
    -- who liked it may come in: the open invite of the sender, as everybody can send it themselves
    'join', case when w.done_at is not null and m is not null and (u is null or not public.cir_linked(u, h.from_id)) then public.cir_plain(h.from_id) end));
end $f$;
-- close my link, or open it again. Who has it keeps it
create or replace function public.with_link_end(thing uuid, open_ boolean default false) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  update public.with_link l set ended_at = case when with_link_end.open_ then null else coalesce(l.ended_at, now()) end from public.with_thing h where h.id = l.thing_id and h.from_id = u and l.thing_id = with_link_end.thing;
  return found;
end $f$;
-- with a new account: what I opened as a guest is mine
create or replace function public.with_mine(guest text) returns int language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); n int;
begin
  if with_mine.guest is null or char_length(with_mine.guest) < 20 then return 0; end if;
  update public.with_to w set to_id = u, guest = null, name = null from public.with_thing h where h.id = w.thing_id and w.guest = with_mine.guest and w.to_id is null and h.from_id is distinct from u
    and not exists (select 1 from public.with_to q where q.thing_id = w.thing_id and q.to_id = u);
  get diagnostics n = row_count; return n;
end $f$;

-- ---------- two people part ----------
-- the friend no longer finds it. The sender sees what they would see anyway, so nobody learns of it here
create or replace function public.with_blocked() returns trigger language plpgsql security definer set search_path = '' as $f$
begin
  update public.with_to w set off_at = coalesce(w.off_at, now()) from public.with_thing h where h.id = w.thing_id and w.done_at is null and ((h.from_id = new.owner_id and w.to_id = new.person_id) or (h.from_id = new.person_id and w.to_id = new.owner_id));
  delete from public.with_sign s where s.told_at is null and ((s.to_id = new.owner_id and s.from_id = new.person_id) or (s.to_id = new.person_id and s.from_id = new.owner_id));
  return null;
end $f$;
drop trigger if exists with_blocked on public.circle_blocks;
create trigger with_blocked after insert or update on public.circle_blocks for each row execute function public.with_blocked();

-- ---------- one more branch in what exists. Each text must be there exactly once, or nothing is changed ----------
create or replace function pg_temp.more(f regprocedure, a text, b text) returns void language plpgsql as $f$
declare s text := pg_get_functiondef(f);
begin
  if position(b in s) > 0 then return; end if;
  if (length(s) - length(replace(s, a, ''))) / length(a) <> 1 then raise exception '% is different: %', f, a; end if;
  execute replace(s, a, b);
end $f$;
select pg_temp.more('public.wait_open(uuid)', 'where g.from_id = wait_open.maker and g.to_id is null and g.name is not null', $q$where g.from_id = wait_open.maker and g.to_id is null and g.name is not null
  union all
  select t.code, 'with', t.id, null::smallint, t.name, t.at, i.wait_id, jsonb_build_object('kind', h.kind)
    from public.with_to t join public.with_thing h on h.id = t.thing_id join public.circle_invites i on i.code = t.code and i.ended_at is null
   where h.from_id = wait_open.maker and t.to_id is null and t.name is not null$q$);
select pg_temp.more('public.wait_give(uuid,uuid)', 'else perform public.flower_take(o.code); end if;', $q$elsif o.k = 'with' then perform public.with_take(o.code); else perform public.flower_take(o.code); end if;$q$);
select pg_temp.more('public.wait_got(uuid,uuid)', 'where i.wait_id = w and g.to_id = u and g.no_at is null) q', $q$where i.wait_id = w and g.to_id = u and g.no_at is null
    union all
    select 'with', t.id, jsonb_build_object('kind', h.kind), t.at from public.circle_invites i join public.with_to t on t.code = i.code join public.with_thing h on h.id = t.thing_id where i.wait_id = w and t.to_id = u and t.off_at is null) q$q$);
select pg_temp.more('public.wait_pull(uuid,uuid,text,uuid)', 'else perform public.flower_back(o.id);', $q$elsif o.k = 'with' then perform public.with_back(o.id);
    else perform public.flower_back(o.id);$q$);
select pg_temp.more('public.wait_name(text,text)', 'return public.wait_all();', $q$update public.with_to g set name = n from public.circle_invites i where i.wait_id = w.id and g.code = i.code and g.to_id is null and g.name is not null;
  return public.wait_all();$q$);
select pg_temp.more('public.wait_on()', $q$else g := (r ->> 'id')::uuid; u := (r ->> 'from_id')::uuid; end if;$q$, $q$elsif tg_table_name = 'with_to' then g := (r ->> 'id')::uuid; select h.from_id into u from public.with_thing h where h.id = (r ->> 'thing_id')::uuid;
  else g := (r ->> 'id')::uuid; u := (r ->> 'from_id')::uuid; end if;$q$);
select pg_temp.more('public.cir_named(text)', 'or exists (select 1 from public.flower_gift g where g.code = c)', 'or exists (select 1 from public.flower_gift g where g.code = c) or exists (select 1 from public.with_to t where t.code = c)');
select pg_temp.more('public.push_there(uuid,text,uuid)', $q$when push_there.kind = 'note' then$q$, $q$when push_there.kind = 'with' then exists (select 1 from public.with_to t join public.with_thing h on h.id = t.thing_id join public.with_kind k on k.kind = h.kind where t.id = push_there.ref and t.to_id = u and t.has_at is null and public.with_live(t, k))
    when push_there.kind ~ '^with(has|later|done|day|saw|lives|secret)$' then exists (select 1 from public.with_sign s where s.ref = push_there.ref and s.to_id = u and s.sign = substr(push_there.kind, 5) and s.told_at is null)
    when push_there.kind = 'withmany' then exists (select 1 from public.with_sign s join public.with_to t on t.id = s.ref where t.thing_id = push_there.ref and s.to_id = u and s.told_at is null)
    when push_there.kind = 'note' then$q$);
-- with the notices of the flowers (migrate-42): small news never takes the last two of the four a day, it waits for the next day
do $$ begin if to_regprocedure('public.push_small(text)') is not null then perform pg_temp.more('public.push_small(text)', $q$'taken', 'duel_open'$q$, $q$'taken', 'withhas', 'withlater', 'withsaw', 'withlives', 'duel_open'$q$); end if; end $$;
select pg_temp.more('public.push_due(text,integer)', $q$'bloom', 'back', 'hangs')$q$, $q$'bloom', 'back', 'hangs', 'with', 'withback', 'withmany', 'withhas', 'withlater', 'withdone', 'withday', 'withsaw', 'withlives', 'withsecret')$q$);
select pg_temp.more('public.friends_news()', $q$'note', (select count(*)$q$, $q$'with', (select count(*) || '/' || coalesce(extract(epoch from max(t.at))::bigint, 0) from public.with_to t where t.to_id = auth.uid()) || '/' || (select count(*) || '/' || coalesce(extract(epoch from max(s.at))::bigint, 0) from public.with_sign s where s.to_id = auth.uid()),
    'note', (select count(*)$q$);
drop trigger if exists wait_on on public.with_to;
create trigger wait_on after insert or update of code on public.with_to for each row when (new.code is not null and new.name is not null) execute function public.wait_on();

-- ---------- who may call what ----------
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and p.proname like 'with\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('with_all', 'with_give', 'with_edit', 'with_back', 'with_open', 'with_later', 'with_no', 'with_answer', 'with_say', 'with_told', 'with_found', 'with_away', 'with_guest', 'with_take', 'with_seat', 'with_link_end', 'with_mine', 'with_older') then execute format('grant execute on function %s to authenticated', f.s); end if;
    if f.n in ('with_guest', 'with_seat') then execute format('grant execute on function %s to anon', f.s); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;
