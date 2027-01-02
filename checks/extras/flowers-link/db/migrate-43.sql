-- Happember: one link with flowers for several people (2 Jan 2027). migrate-43. Needs migrate-42. Who runs 42 once more has to run this one once more too.
-- Two new tables (flower_link, flower_claim), one new column (flower_gift.via), five new functions that the page calls. Six small changes inside functions that exist.
-- No row is deleted. The page of today works with it, and the new page works without it (no link button then).
-- Safe to run twice. Way back: undo-43.sql
begin;
set local lock_timeout = '4s';
do $$ begin if to_regprocedure('public.flower_give2(uuid,uuid,text,text,text,text,text,text,text)') is null then raise exception 'migrate-42 is missing'; end if; end $$;
create or replace function pg_temp.more(f text, a text, b text) returns void language plpgsql as $m$
declare s text := pg_get_functiondef(f::regprocedure);
begin
  if position(b in s) > 0 then return; end if;
  if (length(s) - length(replace(s, a, ''))) / length(a) <> 1 then raise exception '% is different: %', f, a; end if;
  execute replace(s, a, b);
end $m$;

create table if not exists public.flower_link (
  id uuid primary key, from_id uuid not null references auth.users(id) on delete cascade, code text not null unique,
  k text not null check (k ~ '^(~[A-Za-z]{2}[0-9a-z]|[A-Za-z][0-9a-z]){1,40}$'), sp text not null default '' check (sp in ('', 'note', 'ice', 'say')), a text not null default '' check (a ~ '^(1([0-9a-z]{8}){1,40})?$'),
  r text not null default '' check (r in ('', 'red', 'sun', 'sky', 'cream', 'rose')), v text not null default '' check (v ~ '^(w[0-5]|p[0-9])?$'),
  line text check (line is null or char_length(line) between 1 and 80), room int not null check (room between 1 and 50),
  at timestamptz not null default now(), ended_at timestamptz, missed_at timestamptz, seen_at timestamptz not null default now());
create index if not exists flower_link_from on public.flower_link (from_id, at desc);
-- one row = one person who took the flowers. key = the phone, for people without an account
create table if not exists public.flower_claim (
  id uuid primary key, link_id uuid not null references public.flower_link(id) on delete cascade, key text, user_id uuid references auth.users(id) on delete cascade,
  name text check (name is null or char_length(name) between 1 and 24), at timestamptz not null default now(), x jsonb, touch_at timestamptz, wish boolean not null default false, hidden boolean not null default false,
  unique (link_id, key), unique (link_id, user_id));
-- hush = taken without a name (also on a heavy day): the giver sees that somebody has them, not who. thanked_at = the giver said "That made my day" to everybody
alter table public.flower_claim add column if not exists hush boolean not null default false;
alter table public.flower_link add column if not exists thanked_at timestamptz;
create index if not exists flower_claim_user on public.flower_claim (user_id);
alter table public.flower_link enable row level security; alter table public.flower_claim enable row level security;
revoke all on public.flower_link, public.flower_claim from public, anon, authenticated;
-- the bunch of somebody with an account is a normal gift, so window, garden, pots and seeds work. via = the link it came with
alter table public.flower_gift add column if not exists via uuid references public.flower_link(id) on delete set null;
create index if not exists flower_gift_via on public.flower_gift (via) where via is not null;

-- the links of the giver, with everybody who took the flowers. Names only, never how many looked
create or replace function public.flower_links(u uuid) returns jsonb language sql stable security definer set search_path = '' as $f$
  select coalesce(jsonb_agg(q.j order by q.t desc), '[]'::jsonb) from (select l.at t, jsonb_strip_nulls(jsonb_build_object('id', l.id, 'code', l.code, 'k', l.k, 'a', l.a, 'r', l.r, 'v', l.v, 'line', coalesce(l.line, ''), 'room', l.room, 'at', l.at, 'thx', case when l.thanked_at is not null then true end,
      'over', case when l.ended_at is not null then true end, 'miss', case when l.missed_at is not null then true end, 'mn', case when l.missed_at > l.seen_at then true end, 'seen', l.seen_at, 'got', (select count(*) from public.flower_claim c where c.link_id = l.id),
      'who', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', c.id, 'name', case when c.hush then null when c.user_id is not null then public.flower_who(u, c.user_id) ->> 'name' else c.name end, 'f', case when not c.hush and public.cir_linked(u, c.user_id) then c.user_id end,
            'at', c.at, 'x', c.x, 'wish', case when c.wish and not public.cir_linked(u, c.user_id) then true end, 'new', case when greatest(c.at, c.touch_at) > l.seen_at then true end)) order by c.at)
          from public.flower_claim c where c.link_id = l.id and not c.hidden), '[]'::jsonb))) j
    from public.flower_link l where l.from_id = u order by l.at desc limit 100) q $f$;

create or replace function public.flower_link_make(g uuid, k text, r text default '', v text default '', a text default '', line text default null, room int default 50, sp text default '') returns jsonb language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); w text := coalesce(flower_link_make.a, ''); n int;
begin
  if exists (select 1 from public.flower_link l where l.id = g) then
    if not exists (select 1 from public.flower_link l where l.id = g and l.from_id = u) then raise exception 'bad id'; end if;
    return public.flower_out(u);
  end if;
  perform 1 from public.circle_me m where m.user_id = u for update;
  if not found then raise exception 'no name'; end if;
  if flower_link_make.room is null or flower_link_make.room not between 1 and 50 then raise exception 'bad number'; end if;
  if (select count(*) from public.flower_link l where l.from_id = u and l.ended_at is null and l.room > (select count(*) from public.flower_claim c where c.link_id = l.id)) >= 40 then raise exception 'too many links'; end if;
  if (select count(*) from public.flower_link l where l.from_id = u and l.at > now() - interval '24 hours') >= 10 then raise exception 'too many today'; end if;
  n := (select count(*) from regexp_matches(coalesce(flower_link_make.k, ''), '~[A-Za-z]{2}[0-9a-z]|[A-Za-z][0-9a-z]', 'g'));
  if w <> '' and (length(w) - 1) / 8 > n then raise exception 'bad places'; end if;
  insert into public.flower_link (id, from_id, code, k, a, r, v, line, room, sp) values (g, u, public.cir_code(), flower_link_make.k, w, coalesce(flower_link_make.r, ''), coalesce(flower_link_make.v, ''),
    nullif(left(btrim(regexp_replace(coalesce(flower_link_make.line, ''), '\s+', ' ', 'g')), 80), ''), flower_link_make.room,
    case when flower_link_make.sp = 'ice' or flower_link_make.sp in ('note', 'say') and btrim(coalesce(flower_link_make.line, '')) <> '' then flower_link_make.sp else '' end);
  return public.flower_out(u);
end $f$;

-- a link stays open until the giver closes it. Nothing ends by itself
-- what somebody with the link sees. s: open = there is one for you, have = you have them already, own = your own link, full = all gone (also after Stop, and for blocked people)
create or replace function public.flower_link_look(code text, key text default null) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare u uuid := auth.uid(); l public.flower_link; c public.flower_claim; s text;
begin
  select * into l from public.flower_link z where z.code = flower_link_look.code;
  if l.id is null then return null; end if;
  select * into c from public.flower_claim z where z.link_id = l.id and (z.user_id = u or (z.key = flower_link_look.key and (z.user_id is null or u is null))) order by (z.user_id = u) desc nulls last limit 1;
  if l.from_id = u then s := 'own'; elsif c.id is not null then s := 'have';
  elsif l.ended_at is not null or exists (select 1 from public.circle_blocks b where (b.owner_id = l.from_id and b.person_id = u) or (b.owner_id = u and b.person_id = l.from_id)) then s := 'full';
  elsif (select count(*) from public.flower_claim z where z.link_id = l.id) >= l.room then
    s := 'full'; update public.flower_link z set missed_at = now() where z.id = l.id and (z.missed_at is null or z.missed_at <= z.seen_at);
  else s := 'open'; end if;
  return (select jsonb_strip_nulls(jsonb_build_object('s', s, 'id', l.id, 'from', m.name, 'k', l.k, 'a', l.a, 'sp', nullif(l.sp, ''), 'r', l.r, 'v', l.v, 'line', coalesce(l.line, ''), 'at', l.at, 'room', l.room, 'g', c.id, 'name', c.name, 'thx', case when c.id is not null and not c.hidden and l.thanked_at is not null then true end, 'mate', case when u is not null and public.cir_linked(u, l.from_id) then true end)) from public.circle_me m where m.user_id = l.from_id);
end $f$;

-- take them: one for each person. g = the number that the phone gives its bunch. Somebody who took them without an account and has one now: the same bunch moves into the account
drop function if exists public.flower_link_take(text, text, uuid, text);
create or replace function public.flower_link_take(code text, key text, g uuid, name text default null, hush boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare u uuid := auth.uid(); l public.flower_link; c public.flower_claim; n int;
begin
  if coalesce(flower_link_take.key, '') !~ '^[0-9a-z-]{16,40}$' or flower_link_take.g is null then raise exception 'bad key'; end if;
  select * into l from public.flower_link z where z.code = flower_link_take.code for update;
  if l.id is null then return null; end if;
  if l.from_id = u then return jsonb_build_object('s', 'own'); end if;
  select * into c from public.flower_claim z where z.link_id = l.id and (z.user_id = u or (z.key = flower_link_take.key and (z.user_id is null or u is null))) order by (z.user_id = u) desc nulls last limit 1;
  if c.id is null then
    n := (select count(*) from public.flower_claim z where z.link_id = l.id);
    if n >= l.room or l.ended_at is not null or exists (select 1 from public.circle_blocks b where (b.owner_id = l.from_id and b.person_id = u) or (b.owner_id = u and b.person_id = l.from_id)) then
      if n >= l.room and l.ended_at is null then update public.flower_link z set missed_at = now() where z.id = l.id and (z.missed_at is null or z.missed_at <= z.seen_at); end if;
      return jsonb_build_object('s', 'full'); end if;
    insert into public.flower_claim (id, link_id, hush, key, user_id, name) values (flower_link_take.g, l.id, coalesce(flower_link_take.hush, false),
      -- a phone that two people use: the key belongs to the first of them
      case when not exists (select 1 from public.flower_claim z where z.link_id = l.id and z.key = flower_link_take.key) then flower_link_take.key end, u,
      case when btrim(coalesce(flower_link_take.name, '')) <> '' then public.cir_name(flower_link_take.name) end) returning * into c;
    -- the first three are told soon, the others together later. Never one notice for each
    if to_regprocedure('public.push_add(uuid,uuid,text,uuid,interval,timestamptz)') is not null and not exists (select 1 from public.push_news w where w.user_id = l.from_id and w.kind = 'taken' and w.ref = l.id) then
      perform public.push_add(l.from_id, null, 'taken', l.id, case when n < 3 then interval '5 minutes' else interval '12 hours' end);
    end if;
  end if;
  if u is not null and not exists (select 1 from public.flower_gift z where z.id = c.id) then
    update public.flower_claim z set user_id = u where z.id = c.id and z.user_id is null;
    insert into public.flower_gift (id, from_id, to_id, k, a, sp, r, v, line, given_at, tell, via, opened_at, hush) values (c.id, l.from_id, u, l.k, l.a, l.sp, l.r, l.v, l.line, c.at, false, l.id, now(), c.hush);
  end if;
  return jsonb_build_object('s', 'have', 'g', c.id) || case when u is not null then public.flower_out(u) else '{}'::jsonb end;
end $f$;

-- what the taker says afterwards: a name, what did them good, "I would like to be your friend"
create or replace function public.flower_link_say(code text, key text, name text default null, x jsonb default null, wish boolean default null) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := auth.uid(); c public.flower_claim;
begin
  select z.* into c from public.flower_claim z join public.flower_link l on l.id = z.link_id where l.code = flower_link_say.code and (z.user_id = u or (z.key = flower_link_say.key and z.user_id is null)) order by (z.user_id = u) desc nulls last limit 1 for update of z;
  if c.id is null then return false; end if;
  update public.flower_claim z set
    name = case when btrim(coalesce(flower_link_say.name, '')) <> '' then public.cir_name(flower_link_say.name) else z.name end,
    x = case when flower_link_say.x is null then z.x else jsonb_strip_nulls(jsonb_build_object('on', case when flower_link_say.x ->> 'on' in ('words', 'flower') then flower_link_say.x ->> 'on' else 'all' end, 'i', case when flower_link_say.x ->> 'i' ~ '^[0-9]$|^[1-3][0-9]$' then (flower_link_say.x ->> 'i')::int end)) end,
    touch_at = case when flower_link_say.x is null and flower_link_say.name is null and not coalesce(flower_link_say.wish, false) then z.touch_at else now() end,
    wish = case when z.user_id is null then false else coalesce(flower_link_say.wish, z.wish) end,
    hush = z.hush and flower_link_say.name is null and not coalesce(flower_link_say.wish, false) where z.id = c.id;
  return true;
end $f$;

-- what the giver does with a link: seen, stop, more (five more), hide and add (c = one person)
create or replace function public.flower_link_set(g uuid, what text, c uuid default null) returns jsonb language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); l public.flower_link; w uuid;
begin
  select * into l from public.flower_link z where z.id = flower_link_set.g and z.from_id = u for update;
  if l.id is null then raise exception 'no such link'; end if;
  if what = 'seen' then update public.flower_link z set seen_at = now() where z.id = l.id; delete from public.push_news n where n.user_id = u and n.kind = 'taken' and n.ref = l.id;
  elsif what = 'stop' then update public.flower_link z set ended_at = coalesce(z.ended_at, now()) where z.id = l.id;
  elsif what = 'open' then update public.flower_link z set ended_at = null where z.id = l.id;   -- Undo after Stop
  elsif what = 'more' then
    if l.room >= 50 then raise exception 'no more'; end if;
    update public.flower_link z set room = least(50, z.room + 5), ended_at = null, missed_at = null, seen_at = now() where z.id = l.id;
  elsif what = 'thank' then
    -- once, to everybody who is a friend and did not take them quietly. A guest has no place where it could stand
    if l.thanked_at is null and exists (select 1 from public.flower_claim z where z.link_id = l.id and z.x is not null) then
      update public.flower_link z set thanked_at = now() where z.id = l.id;
      perform public.glad_add(z.user_id, u, 'day', z.id, 'gift', null, 1) from public.flower_claim z where z.link_id = l.id and z.user_id is not null and not z.hush and not z.hidden and public.cir_linked(u, z.user_id);
    end if;
  elsif what = 'hide' then update public.flower_claim z set hidden = true where z.id = flower_link_set.c and z.link_id = l.id;
  elsif what = 'show' then update public.flower_claim z set hidden = false where z.id = flower_link_set.c and z.link_id = l.id;
  elsif what = 'add' then
    -- both said yes: the one who took the flowers asked, the giver answers
    select z.user_id into w from public.flower_claim z where z.id = flower_link_set.c and z.link_id = l.id and z.wish;
    if w is null or exists (select 1 from public.circle_blocks b where (b.owner_id = u and b.person_id = w) or (b.owner_id = w and b.person_id = u)) then raise exception 'not possible'; end if;
    if (select count(*) from public.circle_people p where p.owner_id = u and p.own) >= 150 or (select count(*) from public.circle_people p where p.owner_id = w and p.own) >= 150 then raise exception 'circle full'; end if;
    perform public.cir_meet(u, w, true, null);
  else raise exception 'bad word'; end if;
  return public.flower_out(u);
end $f$;

-- ---------- small changes in functions that exist ----------
select pg_temp.more('public.flower_json(uuid)', $q$    'spots', coalesce($q$, $q$    'links', public.flower_links(u),
    'spots', coalesce($q$);
select pg_temp.more('public.flower_json(uuid)', $q$where g.from_id = u order by g.given_at desc limit 300$q$, $q$where g.from_id = u and g.via is null order by g.given_at desc limit 300$q$);
-- the page knows that these came with a link: via = its code
select pg_temp.more('public.flower_json(uuid)', $q$'line', coalesce(g.line, ''), 'at', g.given_at) order by$q$, $q$'line', coalesce(g.line, ''), 'via', (select l.code from public.flower_link l where l.id = g.via), 'at', g.given_at) order by$q$);
select pg_temp.more('public.flower_give(uuid,uuid,text,text,text,text,text)', $q$where x.from_id = u and x.given_at >$q$, $q$where x.from_id = u and x.via is null and x.given_at >$q$);
select pg_temp.more('public.push_see()', $q$if new.to_id is not null then perform public.push_add(new.to_id, new.from_id, case when new.v$q$, $q$if new.to_id is not null and new.via is null then perform public.push_add(new.to_id, new.from_id, case when new.v$q$);
-- what did them good goes to the page of the link, also when they are no friends
select pg_temp.more('public.glad_send(text,uuid,int,text,jsonb)', $q$      return public.glad_add(g.from_id, u, 'touch', g.id, 'gift', null, n, y);$q$,
  $q$      if g.via is not null then update public.flower_claim c set x = y, touch_at = now() where c.id = g.id; return found; end if;
      return public.glad_add(g.from_id, u, 'touch', g.id, 'gift', null, n, y);$q$);
select pg_temp.more('public.push_due(text,integer)', $q$in ('gift', 'seed', 'note',$q$, $q$in ('gift', 'seed', 'taken', 'note',$q$);
select pg_temp.more('public.push_there(uuid,text,uuid)', $q$    when push_there.kind in ('gift', 'seed') then$q$, $q$    when push_there.kind = 'taken' then exists (select 1 from public.flower_link l join public.flower_claim c on c.link_id = l.id where l.id = push_there.ref and l.from_id = u and greatest(c.at, c.touch_at) > l.seen_at)
    when push_there.kind in ('gift', 'seed') then$q$);

do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and p.proname ~ '^flower_link' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n <> 'flower_links' then execute format('grant execute on function %s to authenticated', f.s); end if;
    if f.n in ('flower_link_look', 'flower_link_take', 'flower_link_say') then execute format('grant execute on function %s to anon', f.s); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;
