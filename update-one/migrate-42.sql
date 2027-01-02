-- Happember: flowers the way you arranged them, and signs between friends (2 Jan 2027). migrate-42. Needs migrate-17, 19, 22, 25 and 26.
-- Flowers: two new columns (flower_gift.a = where each flower stands, flower_gift.tell = the giver may hear that the friend has them), one new function (flower_give2).
-- Signs: table glad gets more kinds and one column x. glad_add and glad_send get one more part at the end, so the calls of today still work. One new function (glad_news).
-- Notices: at most four a day for one person, everything together. What is over waits for the next day.
-- No row is deleted. The page of today works with it, and the new page works without it.
-- Safe to run twice. Way back: undo-42.sql
begin;
set local lock_timeout = '4s';
do $$ begin
  if to_regprocedure('public.flower_open(uuid)') is null or to_regprocedure('public.glad_told(uuid[])') is null or to_regprocedure('public.push_there(uuid,text,uuid)') is null then raise exception 'an earlier migration is missing'; end if;
end $$;
-- one changed piece of a function that exists. Already there: nothing happens. Not found, or found twice: everything stops
create or replace function pg_temp.more(f text, a text, b text) returns void language plpgsql as $m$
declare s text := pg_get_functiondef(f::regprocedure);
begin
  if position(b in s) > 0 then return; end if;
  if (length(s) - length(replace(s, a, ''))) / length(a) <> 1 then raise exception '% is different: %', f, a; end if;
  execute replace(s, a, b);
end $m$;

-- ---------- 1. how the flowers stand ----------
-- a = '1' and 8 signs for each flower of k, in the same order. '' = they stand as they always did
alter table public.flower_gift add column if not exists a text not null default '' check (a ~ '^(1([0-9a-z]{8}){1,40})?$');
-- "Mia has your flowers" only for flowers given from now on. Before, the promise was that the giver is not told
alter table public.flower_gift add column if not exists tell boolean not null default false;
alter table public.flower_gift alter column tell set default true;
-- sp = a surprise: '' opens as always, 'note' = the words are hidden between the flowers, 'ice' = the bunch is frozen, 'say' = the words are written in the sky with flowers
alter table public.flower_gift add column if not exists sp text not null default '' check (sp in ('', 'note', 'ice', 'say'));
-- hush = the friend opened them quietly, or on a heavy day. Then nothing that follows tells it either: no date, no place, no bloom, no seed, no new flower. It ends when the friend says something
alter table public.flower_gift add column if not exists hush boolean not null default false;
drop function if exists public.flower_give2(uuid,uuid,text,text,text,text,text,text);
-- a whole group at once: sixty gifts a day, and still at most twenty of them for one person
select pg_temp.more('public.flower_give(uuid,uuid,text,text,text,text,text)', $q$x.given_at > now() - interval '24 hours') >= 20 then$q$, $q$x.given_at > now() - interval '24 hours') >= 60 or person is not null and (select count(*) from public.flower_gift x where x.from_id = u and x.to_id = person and x.given_at > now() - interval '24 hours') >= 20 then$q$);

create or replace function public.flower_give2(g uuid, person uuid, name text, k text, r text default '', line text default null, v text default '', a text default '', sp text default '') returns jsonb language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); w text := coalesce(flower_give2.a, ''); n int;
begin
  n := (select count(*) from regexp_matches(coalesce(flower_give2.k, ''), '~[A-Za-z]{2}[0-9a-z]|[A-Za-z][0-9a-z]', 'g'));
  if w <> '' and (w !~ '^1([0-9a-z]{8}){1,40}$' or (length(w) - 1) / 8 > n) then raise exception 'bad places'; end if;
  perform public.flower_give(flower_give2.g, flower_give2.person, flower_give2.name, flower_give2.k, flower_give2.r, flower_give2.line, flower_give2.v);
  -- the same bunch sent twice keeps the first places
  update public.flower_gift x set a = w where x.id = flower_give2.g and x.from_id = u and x.a = '' and w <> '' and x.got_at is null;
  update public.flower_gift x set sp = flower_give2.sp where x.id = flower_give2.g and x.from_id = u and x.v <> 'sd' and x.opened_at is null and x.got_at is null and flower_give2.sp = case when x.line is null then 'ice' else flower_give2.sp end and flower_give2.sp in ('note', 'ice', 'say');
  return public.flower_out(u);
end $f$;

-- everywhere the flowers are read, their places come along
select pg_temp.more('public.flower_json(uuid)', $q$'id', g.id, 'k', g.k, 'r', g.r,$q$, $q$'id', g.id, 'k', g.k, 'a', g.a, 'sp', g.sp, 'tell', g.tell, 'r', g.r,$q$);
select pg_temp.more('public.flower_json(uuid)', $q$'id', q.id, 'k', q.k, 'r', q.r,$q$, $q$'id', q.id, 'k', q.k, 'a', q.a, 'tell', q.tell, 'r', q.r,$q$);
select pg_temp.more('public.flower_json(uuid)', $q$                 'k', g.k, 'r', g.r,$q$, $q$                 'k', g.k, 'a', g.a, 'sp', nullif(g.sp, ''), 'tell', g.tell, 'r', g.r,$q$);
select pg_temp.more('public.flower_plant(uuid,date)', $q$'k', x.k, 'm',$q$, $q$'k', x.k, 'a', x.a, 'm',$q$);
select pg_temp.more('public.flower_peek(text)', $q$'k', g.k, 'r', g.r,$q$, $q$'k', g.k, 'a', g.a, 'sp', g.sp, 'tell', g.tell, 'r', g.r,$q$);
select pg_temp.more('public.wait_open(uuid)', $q$jsonb_build_object('k', g.k, 'r',$q$, $q$jsonb_build_object('k', g.k, 'a', g.a, 'sp', g.sp, 'r',$q$);

select pg_temp.more('public.flower_json(uuid)', $q$'got', g.got_at,$q$, $q$'got', case when not g.hush then g.got_at end,$q$);
-- flowers for a friend who is not here yet wait for ever, like all others. "Flowers you gave" goes further back
select pg_temp.more('public.flower_all()', $q$(g.to_id is null or g.no_at is not null)$q$, $q$g.no_at is not null$q$);
select pg_temp.more('public.flower_json(uuid)', $q$where g.from_id = u order by g.given_at desc limit 60$q$, $q$where g.from_id = u order by g.given_at desc limit 300$q$);
select pg_temp.more('public.glad_all()', $q$x.from_id = u and x.got_at is not null$q$, $q$x.from_id = u and not x.hush and x.got_at is not null$q$);

-- ---------- 2. signs between friends ----------
-- open: your friend has it. later: your friend keeps it for a quiet moment. touch: it did your friend good. back: something comes back. lives: it still stands or is worn. day: the answer to a touch, and the circle is closed
-- x: what belongs to the sign, small. For flowers {on: 'words' | 'flower' | 'all', i: which flower, w: a few words}
alter table public.glad drop constraint if exists glad_kind_check, drop constraint if exists glad_what_check;
alter table public.glad
  add constraint glad_kind_check check (kind in ('petals', 'bloom', 'seed', 'bird', 'hung', 'open', 'later', 'touch', 'back', 'lives', 'day')),
  add constraint glad_what_check check (what in ('gift', 'play', 'draw', 'duel'));
alter table public.glad add column if not exists x jsonb check (x is null or jsonb_typeof(x) = 'object' and length(x::text) <= 600);

-- u hears it, f did it. A second sign of the same kind changes the first one and makes no second notice
-- the notice of a duel is called duel_open, duel_touch and so on, and belongs to the switch for games
drop function if exists public.glad_add(uuid, uuid, text, uuid, text, text, int);
create or replace function public.glad_add(u uuid, f uuid, kind text, thing uuid, what text, k text, n int, x jsonb default null) returns boolean language plpgsql security definer set search_path = '' as $f$
declare i uuid; m int := greatest(1, least(7, coalesce(glad_add.n, 1))); nw boolean := glad_add.kind in ('open', 'later', 'touch', 'back', 'lives', 'day'); pre text := case when glad_add.what = 'duel' then 'duel_' else '' end;
begin
  if u is null or f is null or u = f or not public.cir_linked(u, f) or not public.cir_linked(f, u) then return false; end if;
  insert into public.glad (to_id, from_id, kind, thing, what, k, n, x) values (u, f, glad_add.kind, glad_add.thing, glad_add.what, glad_add.k, m, glad_add.x) on conflict do nothing returning id into i;
  if i is null then
    if glad_add.kind in ('touch', 'back') then
      update public.glad g set n = greatest(g.n, m), x = coalesce(glad_add.x, g.x), at = now(), told_at = null
       where g.to_id = u and g.from_id = f and g.kind = glad_add.kind and g.thing = glad_add.thing and (greatest(g.n, m), coalesce(glad_add.x, g.x)) is distinct from (g.n, g.x);
      return found;
    end if;
    -- the hidden note is found, the ice has melted: your friend cared enough to look. That is news of its own, and it takes the place of "has your flowers"
    if glad_add.kind = 'open' and glad_add.x is not null then
      update public.glad g set x = glad_add.x, at = now(), told_at = null where g.to_id = u and g.from_id = f and g.kind = 'open' and g.thing = glad_add.thing and g.x is null
         and not exists (select 1 from public.glad q where q.to_id = u and q.from_id = f and q.thing = g.thing and q.kind in ('touch', 'petals'));
      if not found then return false; end if;
      if to_regprocedure('public.push_add(uuid,uuid,text,uuid,interval,timestamptz)') is not null then
        delete from public.push_news w where w.user_id = u and w.ref = glad_add.thing and w.kind in ('open', 'later');
        execute 'select public.push_add($1, $2, $3, $4, $5)' using u, f, 'found', glad_add.thing, interval '3 minutes';
      end if;
      return true;
    end if;
    return false;
  end if;
  if nw and glad_add.kind <> 'day' then
    -- an answer says more than "has it": the smaller news is not shown or sent any more
    update public.glad g set told_at = now() where g.to_id = u and g.from_id = f and g.thing = glad_add.thing and g.told_at is null and g.id <> i
       and (g.kind = 'later' and glad_add.kind <> 'later' or g.kind = 'open' and glad_add.kind <> 'open');
  end if;
  if to_regprocedure('public.push_add(uuid,uuid,text,uuid,interval,timestamptz)') is not null then
    delete from public.push_news w where nw and w.user_id = u and w.from_id = f and w.ref = glad_add.thing and w.kind in (pre || 'open', pre || 'later', 'found') and w.kind <> pre || glad_add.kind;
    execute 'select public.push_add($1, $2, $3, $4, $5)' using u, f,
      case when nw then pre || case glad_add.kind when 'back' then 'answer' else glad_add.kind end when glad_add.kind = 'seed' then 'back' when glad_add.kind = 'hung' then 'hangs' else glad_add.kind end,
      -- petals wait until the flowers have a place. "Mia has your flowers" waits ten minutes: perhaps an answer comes first
      glad_add.thing, case glad_add.kind when 'petals' then interval '3 minutes' when 'open' then interval '10 minutes' when 'touch' then interval '2 minutes' else interval '45 seconds' end;
  end if;
  return true;
end $f$;

-- what the page calls for open, later, touch and day. Everything else as before
drop function if exists public.glad_send(text, uuid, int, text);
create or replace function public.glad_send(kind text, thing uuid, n int default 1, k text default null, x jsonb default null) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); g public.flower_gift; w text; ok boolean := false; p uuid; y jsonb; l text;
begin
  if glad_send.kind in ('petals', 'bloom', 'seed', 'open', 'later', 'touch', 'hush') then
    select * into g from public.flower_gift z where z.id = glad_send.thing and z.to_id = u and z.no_at is null;
    if g.id is null or g.from_id is null then return false; end if;
    if glad_send.kind = 'hush' then
      update public.flower_gift z set hush = true where z.id = g.id and not exists (select 1 from public.glad q where q.thing = g.id and q.from_id = u and q.kind in ('open', 'touch'));
      return true;
    end if;
    if glad_send.kind in ('open', 'later') then
      if not g.tell then return false; end if;
      -- later means: the ribbon is still on
      if glad_send.kind = 'later' and (g.opened_at is not null or g.got_at is not null) then return false; end if;
      return public.glad_add(g.from_id, u, glad_send.kind, g.id, 'gift', null, 1, case when glad_send.kind = 'open' and g.sp <> '' and glad_send.x ->> 'sp' = g.sp then jsonb_strip_nulls(jsonb_build_object('sp', g.sp,
        -- after how many letters they knew it
        'n', case when g.sp = 'say' and glad_send.x ->> 'n' ~ '^[1-9][0-9]?$' then (glad_send.x ->> 'n')::int end, 'of', case when g.sp = 'say' and glad_send.x ->> 'of' ~ '^[1-9][0-9]?$' then (glad_send.x ->> 'of')::int end)) end);
    elsif glad_send.kind = 'touch' then
      l := left(btrim(regexp_replace(coalesce(glad_send.x ->> 'w', ''), '\s+', ' ', 'g')), 80);
      y := jsonb_strip_nulls(jsonb_build_object('on', case when glad_send.x ->> 'on' in ('words', 'flower', 'all') then glad_send.x ->> 'on' else 'all' end,
             'i', case when glad_send.x ->> 'i' ~ '^[0-9]$|^[1-3][0-9]$' then (glad_send.x ->> 'i')::int end, 'w', nullif(l, '')));
      update public.flower_gift z set hush = false where z.id = g.id and z.hush;
      return public.glad_add(g.from_id, u, 'touch', g.id, 'gift', null, n, y);
    end if;
    if glad_send.kind <> 'petals' and (g.got_at is null or g.hush) then return false; end if;
    -- a seed comes back only from a bunch that has left the shelf
    if glad_send.kind = 'seed' and (g.kept or g.v = 'sd') then return false; end if;
    if glad_send.kind <> 'petals' and coalesce(glad_send.k, '') !~ '^(~[A-Za-z]{2}|[A-Za-z])[0-9a-z]$' then raise exception 'bad flower'; end if;
    return public.glad_add(g.from_id, u, glad_send.kind, g.id, 'gift', case when glad_send.kind = 'petals' then g.k else glad_send.k end, n);
  elsif glad_send.kind = 'day' then
    -- the giver answers a touch or petals, once
    select * into g from public.flower_gift z where z.id = glad_send.thing and z.from_id = u and z.to_id is not null;
    if g.id is null or not exists (select 1 from public.glad z where z.to_id = u and z.from_id = g.to_id and z.thing = g.id and z.kind in ('touch', 'petals')) then return false; end if;
    return public.glad_add(g.to_id, u, 'day', g.id, 'gift', null, 1);
  elsif glad_send.kind in ('bird', 'hung') then
    -- a finished puzzle or drawing: everybody who made it with me hears it
    if exists (select 1 from public.play z join public.play_seat s on s.play_id = z.id where z.id = glad_send.thing and z.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung)) then w := 'play';
    elsif exists (select 1 from public.draw_game z join public.draw_seat s on s.game_id = z.id where z.id = glad_send.thing and z.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung is not null)) then w := 'draw';
    else return false; end if;
    for p in select s.user_id from public.play_seat s where w = 'play' and s.play_id = glad_send.thing and s.user_id is not null and s.user_id <> u and s.left_at is null and s.away_at is null
       union select s.user_id from public.draw_seat s where w = 'draw' and s.game_id = glad_send.thing and s.user_id is not null and s.user_id <> u and s.left_at is null and s.away_at is null loop
      ok := public.glad_add(p, u, glad_send.kind, glad_send.thing, w, null, 1) or ok;
    end loop;
    return ok;
  end if;
  raise exception 'bad kind';
end $f$;

-- nothing runs out: who comes back after months still hears everything
-- the page of today asks glad_all and knows only the old kinds. The new page asks glad_news: all kinds, and under "signs" the last sign of each bunch that I gave
select pg_temp.more('public.glad_all()', $q$where g.to_id = u and g.told_at is null and$q$, $q$where g.to_id = u and g.kind in ('petals', 'bloom', 'seed', 'bird', 'hung') and g.told_at is null and$q$);
create or replace function public.glad_news() returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare u uuid := public.flower_me();
begin
  return public.glad_all() || jsonb_build_object(
    'news', coalesce((select jsonb_agg(q.j order by q.t desc) from (select g.at t, public.flower_who(u, g.from_id) || jsonb_strip_nulls(jsonb_build_object('id', g.id, 'kind', g.kind, 'thing', g.thing, 'what', g.what, 'k', g.k, 'n', g.n, 'x', g.x, 'at', g.at)) j
       from public.glad g where g.to_id = u and g.told_at is null and public.cir_linked(u, g.from_id)
        and (g.kind <> 'petals' or g.at < now() - interval '3 minutes' or exists (select 1 from public.flower_gift z where z.id = g.thing and z.got_at is not null))
       order by g.at desc limit 300) q), '[]'::jsonb),
    'signs', coalesce((select jsonb_object_agg(s.thing, s.j) from (select g.thing, jsonb_strip_nulls(jsonb_build_object('kind', g.kind, 'n', g.n, 'x', g.x, 'at', g.at, 'day', case when exists (select 1 from public.glad d where d.from_id = u and d.thing = g.thing and d.kind = 'day') then 1 end)) j,
         row_number() over (partition by g.thing order by case g.kind when 'touch' then 0 when 'petals' then 1 when 'open' then 2 else 3 end, g.at desc) i
       from public.glad g join (select z.id from public.flower_gift z where z.from_id = u order by z.given_at desc limit 300) v on v.id = g.thing
       where g.to_id = u and g.kind in ('open', 'later', 'touch', 'petals') and public.cir_linked(u, g.from_id)) s where s.i = 1), '{}'::jsonb));
end $f$;

-- ---------- 3. notices: four a day for one person, everything together ----------
-- how many notices a person got on the day of their own clock. No words and no names
create table if not exists public.push_day (
  user_id uuid primary key references auth.users(id) on delete cascade,
  day date not null,
  n smallint not null default 0
);
alter table public.push_day enable row level security;
revoke all on public.push_day from public, anon, authenticated;
create or replace function public.push_max() returns int language sql immutable set search_path = '' as 'select 4';
create or replace function public.push_left(u uuid, tz text) returns int language sql stable security definer set search_path = '' as $f$
  select public.push_max() - coalesce((select d.n from public.push_day d where d.user_id = u and d.day = (now() at time zone push_left.tz)::date), 0) $f$;
create or replace function public.push_count(o jsonb) returns void language sql security definer set search_path = '' as $f$
  insert into public.push_day as d (user_id, day, n)
  select m.user_id, (now() at time zone m.tz)::date, count(*) from jsonb_array_elements(push_count.o) j join public.push_me m on m.user_id = (j ->> 'user')::uuid group by m.user_id, m.tz
  on conflict (user_id) do update set n = case when d.day = excluded.day then d.n else 0 end + excluded.n, day = excluded.day $f$;
-- small news never takes the last two notices of a day, so an answer always finds room. What is over waits for the next day, nothing is dropped
create or replace function public.push_small(kind text) returns boolean language sql immutable set search_path = '' as $f$
  select push_small.kind in ('open', 'later', 'lives', 'bloom', 'hangs', 'taken', 'duel_open', 'duel_later') $f$;
-- one notice = the news of one friend. Gifts, notes and answers before small news, then the oldest first, as many as are left today
select pg_temp.more('public.push_due(text,integer)', $q$select n.user_id, n.from_id, min(n.due) d from public.push_news n join me on me.user_id = n.user_id
     where n.due <= now() and not (me.quiet and (me.h >= 22 or me.h < 8))
     group by n.user_id, n.from_id order by min(n.due) limit least(greatest(push_due.most, 1), 40)$q$,
  $q$select z.user_id, z.from_id, z.d from (select n.user_id, n.from_id, me.tz, min(n.due) d, bool_and(public.push_small(n.kind)) lo, row_number() over (partition by n.user_id order by bool_and(public.push_small(n.kind)), min(n.due)) i from public.push_news n join me on me.user_id = n.user_id
     where n.due <= now() and not (me.quiet and (me.h >= 22 or me.h < 8))
       and public.push_there(n.user_id, n.kind, n.ref) and (n.from_id is null or public.cir_linked(n.user_id, n.from_id))
     group by n.user_id, n.from_id, me.tz) z where z.i <= public.push_left(z.user_id, z.tz) - case when z.lo then 2 else 0 end order by z.d limit least(greatest(push_due.most, 1), 40)$q$);
select pg_temp.more('public.push_due(text,integer)', $q$  return o;
end$q$, $q$  perform public.push_count(o);
  return o;
end$q$);
select pg_temp.more('public.push_due(text,integer)', $q$'note', 'here', 'petals',$q$, $q$'note', 'here', 'open', 'later', 'found', 'touch', 'answer', 'lives', 'day', 'petals',$q$);
-- a sign that was seen in the app needs no notice any more
select pg_temp.more('public.push_there(uuid,text,uuid)', $q$    when push_there.kind = 'note' then$q$, $q$    when push_there.kind ~ '^(duel_)?(open|later|touch|answer|lives|day)$' then exists (select 1 from public.glad g where g.to_id = u and g.thing = push_there.ref and g.told_at is null and g.kind = case regexp_replace(push_there.kind, '^duel_', '') when 'answer' then 'back' else regexp_replace(push_there.kind, '^duel_', '') end)
    when push_there.kind = 'found' then exists (select 1 from public.glad g where g.to_id = u and g.thing = push_there.ref and g.told_at is null and g.kind = 'open' and g.x is not null)
    when push_there.kind = 'note' then$q$);

-- ---------- the flower window keeps every bunch of every friend. 500 of one friend are sent at most, so that the page stays light ----------
select pg_temp.more('public.flower_json(uuid)', $q$where q.n <= 6), '[]'::jsonb),$q$, $q$where q.n <= 500), '[]'::jsonb),$q$);
select pg_temp.more('public.flower_plant(uuid,date)', $q$h.got_at is not null and h.kept) q where q.n > 6);$q$, $q$h.got_at is not null and h.kept) q where q.n > 100000);$q$);

-- ---------- who may call what ----------
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and p.proname in ('glad_add', 'glad_send', 'glad_news', 'flower_give2', 'push_max', 'push_small', 'push_left', 'push_count') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('glad_send', 'glad_news', 'flower_give2') then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;
