-- Happember: "ring", the common ground of the games with friends that are played in rounds (27 Dec 2026). NOT RUN on the real database yet.
-- Runs after migrate-27.sql. Adds five tables and their functions, and changes nothing that exists: circle_people and circle_blocks only get one more trigger each. Safe to run twice. Way back: undo-28.sql
-- A game has seats and rounds. In a round everybody makes turns, in their own time. What the others may see of a turn is decided here, never on the page.
-- A game of its own (Imposter by the Fire is 'fire') brings three functions, with the name of its kind in front:
--   <kind>_put(g, n, s, k, body, old) returns jsonb   may this seat make this turn? Gives back what is kept, null takes the turn away, or raises
--   <kind>_go(g) returns void                         time went by, or a turn was made: open a round, end it, begin the next one. Is called before every look at the game, so it must be quick when there is nothing to do
--   <kind>_view(g, n, u, s) returns jsonb             one round as this person may see it
-- and a row in ring_kind. The page never reads a table.
begin;
set local lock_timeout = '4s';

-- ---------- tables ----------
create table if not exists public.ring_kind (
  kind   text primary key check (kind ~ '^[a-z]{2,8}$'),
  least  smallint not null,                                                   -- with fewer people the game is over
  most   smallint not null,
  places smallint not null default 6                                          -- so many open ones may one person begin
);
create table if not exists public.ring_game (
  id       uuid primary key,
  kind     text not null references public.ring_kind(kind),
  maker_id uuid references auth.users(id) on delete set null,                 -- whose game it is now: who sees the links and can bring in one more
  began_by uuid references auth.users(id) on delete set null,                 -- who began it. Never changes
  tz       text not null default 'UTC' check (char_length(tz) <= 64),
  data     jsonb not null default '{}',                                       -- what the game itself has to remember. Never goes to the page as it is
  code     text,                                                              -- one link for a group
  free     smallint not null default 0 check (free between 0 and 7),          -- so many can still come in with it
  began_at timestamptz not null default now(),
  at       timestamptz not null default now(),                                -- when something happened that everybody may know of
  done_at  timestamptz
);
create index if not exists ring_game_began on public.ring_game (began_by, began_at desc);
create unique index if not exists ring_game_code on public.ring_game (code) where code is not null;
create table if not exists public.ring_seat (
  game_id   uuid not null references public.ring_game(id) on delete cascade,
  seat      smallint not null check (seat between 0 and 60),
  user_id   uuid references auth.users(id) on delete set null,
  name      text check (name is null or char_length(name) between 1 and 24),  -- only for a friend who still has to come by the link
  code      text,
  joined_at timestamptz,                                                      -- has opened the game. Not: has played
  seen_at   timestamptz,
  left_at   timestamptz,
  hung      timestamptz,                                                      -- since when something of it hangs in your cabin
  hung_n    integer,                                                          -- which round
  primary key (game_id, seat)
);
create unique index if not exists ring_seat_user on public.ring_seat (user_id, game_id) where user_id is not null;
create index if not exists ring_seat_code on public.ring_seat (code) where code is not null;
create table if not exists public.ring_round (
  game_id  uuid not null references public.ring_game(id) on delete cascade,
  n        integer not null check (n >= 1),
  id       uuid not null default gen_random_uuid(),                           -- for the laughs: laugh_add(..., ref)
  began_at timestamptz not null default now(),
  due_at   timestamptz,                                                       -- when the next thing happens by itself
  open_at  timestamptz,                                                       -- since when the turns are open to all
  done_at  timestamptz,
  data     jsonb not null default '{}',                                       -- the secrets of the round. Never goes to the page as it is
  primary key (game_id, n)
);
create table if not exists public.ring_turn (
  game_id uuid not null,
  n       integer not null,
  seat    smallint not null,
  k       text not null check (k ~ '^[a-z]{2,8}$'),
  body    jsonb not null,
  at      timestamptz not null default now(),
  primary key (game_id, n, seat, k),
  foreign key (game_id, n) references public.ring_round (game_id, n) on delete cascade,
  foreign key (game_id, seat) references public.ring_seat (game_id, seat) on delete cascade
);
do $$ declare t text; begin
  foreach t in array array['ring_kind','ring_game','ring_seat','ring_round','ring_turn'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop; end $$;

-- ---------- small helpers, not callable from outside ----------
create or replace function public.ring_mine(g uuid) returns smallint language sql stable security definer set search_path = '' as $$
  select s.seat from public.ring_seat s where s.game_id = g and s.user_id = (select auth.uid()) and s.left_at is null $$;
-- the people who sit there now
create or replace function public.ring_people(g uuid) returns smallint[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(s.seat order by s.seat), '{}') from public.ring_seat s where s.game_id = g and s.user_id is not null and s.left_at is null $$;
-- the first evening at this hour, in the place where the game was begun, that is at least so far away
create or replace function public.ring_eve(tz text, t timestamptz, gap interval default '0', hour int default 19) returns timestamptz language sql stable set search_path = '' as $$
  select case when x.e >= t + gap then x.e else ((((t + gap) at time zone tz)::date + 1) + make_interval(hours => hour)) at time zone tz end
    from (select (((t + gap) at time zone tz)::date + make_interval(hours => hour)) at time zone tz e) x $$;
create or replace function public.ring_go(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare k text;
begin
  select p.kind into k from public.ring_game p where p.id = g and p.done_at is null;
  if k is not null then execute format('select public.%I($1)', k || '_go') using g; end if;
end $$;
create or replace function public.ring_see(g uuid, kind text, n int, u uuid, s smallint) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare j jsonb;
begin
  execute format('select public.%I($1, $2, $3, $4)', kind || '_view') into j using g, n, u, s;
  return j;
end $$;
-- one game as this person may see it, with its newest three rounds
create or replace function public.ring_json(g uuid, u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'mine', p.maker_id = u, 'begun', p.began_by = u, 'began', p.began_at, 'at', p.at, 'done', p.done_at, 'seen', me.seen_at, 'joined', me.joined_at is not null,
    'hung', me.hung, 'hungn', me.hung_n, 'free', p.free, 'code', case when p.maker_id = u then p.code end,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end,
                 'maker', case when s.user_id = p.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and p.maker_id = u then s.code end,
                 'here', case when s.joined_at is not null then true end,
                 'gone', case when s.left_at is not null or (s.user_id is null and s.code is null) then true end)) order by s.seat)
               from public.ring_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.game_id = p.id),
    'rounds', coalesce((select jsonb_agg(public.ring_see(p.id, p.kind, r.n, u, me.seat) order by r.n desc) from (select x.n from public.ring_round x where x.game_id = p.id order by x.n desc limit 3) r), '[]'::jsonb))
  from public.ring_game p join public.ring_seat me on me.game_id = p.id and me.user_id = u and me.left_at is null where p.id = g $$;
create or replace function public.ring_out(g uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', now(), 'game', public.ring_json(g, (select auth.uid())), 'fun', public.laugh_sum((select auth.uid()))) $$;
-- somebody goes. Nobody left: the game goes too. Too few for this game, and nobody else on the way: it is over
create or replace function public.ring_care(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if cardinality(public.ring_people(g)) = 0 then delete from public.ring_game p where p.id = g; return; end if;
  update public.ring_game p set maker_id = (select s.user_id from public.ring_seat s where s.game_id = g and s.user_id is not null and s.left_at is null order by s.joined_at is null, s.seat limit 1)
    where p.id = g and not exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = p.maker_id and s.left_at is null);
  update public.ring_game p set done_at = now(), at = now(), code = null, free = 0 from public.ring_kind k where p.id = g and k.kind = p.kind and p.done_at is null
     and p.free + (select count(*) from public.ring_seat s where s.game_id = g and s.left_at is null and (s.user_id is not null or s.code is not null)) < k.least;
end $$;
-- out of the game. What they did in a round that still runs goes with them
create or replace function public.ring_exit(g uuid, s smallint, wipe boolean default false) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.ring_turn t using public.ring_round r where t.game_id = g and t.seat = s and r.game_id = g and r.n = t.n and (wipe or r.done_at is null);
  update public.ring_seat x set left_at = now(), code = null, hung = null, hung_n = null, name = null where x.game_id = g and x.seat = s;
  if exists (select 1 from public.ring_seat x join public.ring_game p on p.id = x.game_id and p.maker_id = x.user_id where x.game_id = g and x.seat = s) then   -- links that wait belong to who made them
    update public.ring_seat x set code = null, name = null, left_at = now() where x.game_id = g and x.user_id is null and x.left_at is null;
    update public.ring_game p set code = null, free = 0 where p.id = g;
  end if;
  perform public.ring_care(g);
end $$;
-- how many of my places are taken: games I began, not over, where I still sit
create or replace function public.ring_places(u uuid, k text) returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.ring_game p join public.ring_seat s on s.game_id = p.id and s.user_id = u and s.left_at is null where p.began_by = u and p.kind = k and p.done_at is null $$;
create or replace function public.ring_chair(g uuid, u uuid, i int, x jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if x ? 'id' then
    h := (x ->> 'id')::uuid;
    if not public.cir_linked(u, h) then raise exception 'not your friend'; end if;
    insert into public.ring_seat (game_id, seat, user_id) values (g, i, h);
  elsif x ? 'name' then insert into public.ring_seat (game_id, seat, name, code) values (g, i, public.cir_name(x ->> 'name'), public.draw_link(u));
  else raise exception 'bad seats'; end if;
end $$;

-- two people who don't know each other any more, or one blocked the other: one of them goes out of the game. Nobody is told
create or replace function public.ring_apart() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record; a uuid; b uuid;
begin
  if tg_op = 'DELETE' then a := old.owner_id; b := old.person_id; else a := new.owner_id; b := new.person_id; end if;
  if (select count(*) from auth.users z where z.id in (a, b)) < 2 then return null; end if;
  for r in select p.id, p.maker_id, x.seat xs, y.seat ys from public.ring_game p join public.ring_seat x on x.game_id = p.id and x.user_id = a and x.left_at is null join public.ring_seat y on y.game_id = p.id and y.user_id = b and y.left_at is null
            where tg_op <> 'DELETE' or p.maker_id in (a, b) loop
    perform public.ring_exit(r.id, case when r.maker_id = a then r.ys else r.xs end, true);
  end loop;
  return null;
end $$;
drop trigger if exists ring_apart on public.circle_people;
create trigger ring_apart after delete on public.circle_people for each row execute function public.ring_apart();
drop trigger if exists ring_blocked on public.circle_blocks;
create trigger ring_blocked after insert or update on public.circle_blocks for each row execute function public.ring_apart();
-- an account is deleted: everything this person did here goes with it
create or replace function public.ring_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.ring_exit(new.game_id, new.seat, true);
  return null;
end $$;
drop trigger if exists ring_gone on public.ring_seat;
create trigger ring_gone after update of user_id on public.ring_seat for each row when (old.user_id is not null and new.user_id is null) execute function public.ring_gone();

-- ---------- what the page calls ----------
-- all my games: the open ones and the newest finished ones
create or replace function public.ring_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); r record;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- a link you ended somewhere else waits for nobody
  for r in select s.game_id, s.seat from public.ring_game p join public.ring_seat s on s.game_id = p.id join public.circle_invites i on i.code = s.code where p.maker_id = u and s.user_id is null and s.left_at is null and i.ended_at is not null loop
    update public.ring_seat s set code = null, left_at = now() where s.game_id = r.game_id and s.seat = r.seat; perform public.ring_care(r.game_id);
  end loop;
  for r in select p.id from public.ring_game p join public.circle_invites i on i.code = p.code where p.maker_id = u and i.ended_at is not null loop
    update public.ring_game p set code = null, free = 0 where p.id = r.id; perform public.ring_care(r.id);
  end loop;
  for r in select p.id from public.ring_game p join public.ring_seat s on s.game_id = p.id and s.user_id = u and s.left_at is null where p.done_at is null order by p.id loop perform public.ring_go(r.id); end loop;
  return jsonb_build_object('now', now(), 'fun', public.laugh_sum(u),
    'places', (select coalesce(jsonb_object_agg(k.kind, public.ring_places(u, k.kind)), '{}'::jsonb) from public.ring_kind k),
    'games', coalesce((select jsonb_agg(public.ring_json(q.id, u) order by q.at desc) from (select p.id, p.at, row_number() over (partition by p.done_at is null order by p.at desc) k from public.ring_game p join public.ring_seat s on s.game_id = p.id and s.user_id = u and s.left_at is null) q where q.k <= 40), '[]'::jsonb));
end $$;
create or replace function public.ring_one(g uuid) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if public.ring_mine(g) is not null then perform public.ring_go(g); end if;
  return public.ring_out(g);
end $$;
-- older rounds, ten at a time, the newest first
create or replace function public.ring_past(g uuid, before int) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', now(), 'rounds', coalesce((select jsonb_agg(public.ring_see(g, p.kind, r.n, (select auth.uid()), public.ring_mine(g)) order by r.n desc)
     from public.ring_game p cross join lateral (select x.n from public.ring_round x where x.game_id = p.id and x.n < ring_past.before and x.done_at is not null order by x.n desc limit 10) r where p.id = g and public.ring_mine(g) is not null), '[]'::jsonb)) $$;
-- a new game. seats: [{"me":1},{"id":"…"},{"name":"Leo"}], the place in the list is the seat. grp = one link for a group. The same id sent twice makes one game.
-- turns: what I do in the first round at once, {"answer": {...}}
create or replace function public.ring_start(g uuid, kind text, seats jsonb, grp boolean default false, tz text default 'UTC', turns jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x jsonb; i int := 0; k int := jsonb_array_length(seats); r public.ring_kind; z record;
begin
  if u is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.ring_game p where p.id = g) then
    if public.ring_mine(g) is null then raise exception 'bad id'; end if;
    return public.ring_out(g);
  end if;
  select * into r from public.ring_kind q where q.kind = ring_start.kind;
  if r.kind is null then raise exception 'no such game'; end if;
  if (select count(*) from jsonb_array_elements(seats) e where e ? 'me') <> 1 or k > r.most or (k < r.least and not coalesce(grp, false)) then raise exception 'bad seats'; end if;
  perform 1 from public.circle_me c where c.user_id = u for update;
  if public.ring_places(u, r.kind) >= r.places then raise exception 'six games'; end if;
  if (select count(*) from public.ring_game p where p.began_by = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.ring_game (id, kind, maker_id, began_by, tz) values (g, r.kind, u, u, coalesce((select t.name from pg_catalog.pg_timezone_names t where t.name = ring_start.tz limit 1), 'UTC'));
  for x in select * from jsonb_array_elements(seats) loop
    if x ? 'me' then insert into public.ring_seat (game_id, seat, user_id, joined_at, seen_at) values (g, i, u, now(), now()); else perform public.ring_chair(g, u, i, x); end if;
    i := i + 1;
  end loop;
  if grp and k < r.most then update public.ring_game p set code = public.draw_link(u), free = r.most - k where p.id = g; end if;
  perform public.ring_go(g);
  for z in select * from jsonb_each(coalesce(ring_start.turns, '{}')) loop perform public.ring_turn_put(g, 1, z.key, z.value); end loop;
  return public.ring_out(g);
end $$;
-- something I do in a round
create or replace function public.ring_turn_put(g uuid, n int, k text, body jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.ring_mine(g); p public.ring_game; o jsonb; b jsonb;
begin
  if s is null then raise exception 'no seat'; end if;
  select * into p from public.ring_game y where y.id = g for update;
  if p.done_at is not null then raise exception 'it is over'; end if;
  perform public.ring_go(g);
  if octet_length(coalesce(ring_turn_put.body, 'null')::text) > 90000 then raise exception 'too big'; end if;
  if not exists (select 1 from public.ring_round r where r.game_id = g and r.n = ring_turn_put.n) then raise exception 'no such round'; end if;
  select t.body into o from public.ring_turn t where t.game_id = g and t.n = ring_turn_put.n and t.seat = s and t.k = ring_turn_put.k;
  execute format('select public.%I($1, $2, $3, $4, $5, $6)', p.kind || '_put') into b using g, ring_turn_put.n, s, ring_turn_put.k, nullif(ring_turn_put.body, 'null'::jsonb), o;
  if b is null then delete from public.ring_turn t where t.game_id = g and t.n = ring_turn_put.n and t.seat = s and t.k = ring_turn_put.k;
  else insert into public.ring_turn as t (game_id, n, seat, k, body) values (g, ring_turn_put.n, s, ring_turn_put.k, b) on conflict on constraint ring_turn_pkey do update set body = excluded.body, at = now(); end if;
  update public.ring_seat x set joined_at = coalesce(x.joined_at, now()) where x.game_id = g and x.seat = s;
  perform public.ring_go(g);
  return public.ring_out(g);
end $$;
create or replace function public.ring_seen(g uuid) returns void language sql security definer set search_path = '' as $$
  update public.ring_seat s set seen_at = now(), joined_at = coalesce(s.joined_at, now()) where s.game_id = g and s.user_id = (select auth.uid()) and s.left_at is null $$;
create or replace function public.ring_hang(g uuid, up boolean, n int default null) returns void language sql security definer set search_path = '' as $$
  update public.ring_seat s set hung = case when up then now() end, hung_n = case when up then ring_hang.n end where s.game_id = g and s.user_id = (select auth.uid()) and s.left_at is null
    and (not up or exists (select 1 from public.ring_round r where r.game_id = g and r.n = ring_hang.n and r.done_at is not null)) $$;
create or replace function public.ring_leave(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s smallint := public.ring_mine(g);
begin
  if s is null then return; end if;
  perform 1 from public.ring_game p where p.id = g for update;
  perform public.ring_exit(g, s);
end $$;
-- one more friend, or a link for a group. Somebody who left can come back
create or replace function public.ring_add(g uuid, seats jsonb, grp boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.ring_game; m int; x jsonb; k int; i int;
begin
  select * into p from public.ring_game y where y.id = g and y.maker_id = u for update;
  if p.id is null or public.ring_mine(g) is null then raise exception 'not your game'; end if;
  if p.done_at is not null then raise exception 'it is over'; end if;
  select q.most into m from public.ring_kind q where q.kind = p.kind;
  select count(*) filter (where s.left_at is null and (s.user_id is not null or s.code is not null)), max(s.seat) + 1 into k, i from public.ring_seat s where s.game_id = g;
  for x in select * from jsonb_array_elements(coalesce(seats, '[]')) loop
    if x ? 'id' and exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = (x ->> 'id')::uuid and s.left_at is null) then continue; end if;
    if k + p.free >= m then raise exception 'full'; end if;
    if x ? 'id' and exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = (x ->> 'id')::uuid) then
      if not public.cir_linked(u, (x ->> 'id')::uuid) then raise exception 'not your friend'; end if;
      update public.ring_seat s set left_at = null, joined_at = null, seen_at = null where s.game_id = g and s.user_id = (x ->> 'id')::uuid; k := k + 1; continue; end if;
    perform public.ring_chair(g, u, i, x); k := k + 1; i := i + 1;
  end loop;
  if grp and p.free = 0 and k < m then update public.ring_game y set code = public.draw_link(u), free = m - k where y.id = g; end if;
  perform public.ring_go(g);
  return public.ring_out(g);
end $$;
-- "Something is not okay here": a copy for Manu's desk, in the table of the drawings, at most 10 a day from one person. what = the texts of the newest rounds that this person can see
create or replace function public.ring_report(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if public.ring_mine(g) is null then raise exception 'no seat'; end if;
  if (select count(*) from public.draw_flag f where f.user_id = u and f.at > now() - interval '24 hours') >= 10 then return; end if;
  insert into public.draw_flag (game_id, user_id, what) select g, u, jsonb_build_object('kind', p.kind, 'parts', '[]'::jsonb,
    'lines', (select jsonb_agg(jsonb_build_object('by', s.user_id, 'body', left(t.k || ': ' || t.body::text, 400)) order by t.at) from (select * from public.ring_turn t where t.game_id = g and exists (select 1 from public.ring_round r where r.game_id = g and r.n = t.n and r.open_at is not null) order by t.at desc limit 40) t join public.ring_seat s on s.game_id = g and s.seat = t.seat)) from public.ring_game p where p.id = g;
end $$;

-- ---------- a friend with the link ----------
create or replace function public.ring_code(c text) returns table (g uuid, s smallint, grp boolean) language sql stable security definer set search_path = '' as $$
  select x.game_id, x.seat, false from public.ring_seat x join public.circle_invites i on i.code = x.code and i.ended_at is null where x.code = c and x.user_id is null and x.left_at is null
  union all select p.id, (select max(x.seat) + 1 from public.ring_seat x where x.game_id = p.id)::smallint, true from public.ring_game p join public.circle_invites i on i.code = p.code and i.ended_at is null where p.code = c and p.free > 0 limit 1 $$;
-- before they sign in: which game, and who asks. No other names
create or replace function public.ring_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'began', p.began_at, 'from', m.name, 'people', cardinality(public.ring_people(p.id)))
    from public.ring_code(ring_peek.code) c join public.ring_game p on p.id = c.g and p.done_at is null join public.circle_me m on m.user_id = p.maker_id $$;
-- after join_invite: they sit down. With the link of a seat the first one who comes gets it, with the link for a group as many as there are places
create or replace function public.ring_sit(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c record; k uuid; h uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select x.game_id into h from public.ring_seat x where x.code = ring_sit.code and x.user_id = u and x.left_at is null; if h is not null then return public.ring_one(h); end if;
  select * into c from public.ring_code(ring_sit.code);
  if c.g is null then return null; end if;
  select p.maker_id into k from public.ring_game p where p.id = c.g for update;
  if k = u or public.ring_mine(c.g) is not null then return public.ring_one(c.g); end if;
  if not public.cir_linked(k, u) then return null; end if;
  select * into c from public.ring_code(ring_sit.code);   -- once more, now that nobody else can take it
  if c.g is null then return null; end if;
  delete from public.ring_seat x where x.game_id = c.g and x.user_id = u;   -- was here before, and left
  if c.grp then
    insert into public.ring_seat (game_id, seat, user_id, code, joined_at) values (c.g, c.s, u, ring_sit.code, now());
    update public.ring_game p set free = p.free - 1, code = case when p.free > 1 then p.code end where p.id = c.g;
  else
    update public.ring_seat x set user_id = u, name = null, joined_at = now() where x.game_id = c.g and x.seat = c.s;
  end if;
  return public.ring_one(c.g);
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'ring\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('ring_all','ring_one','ring_past','ring_start','ring_turn_put','ring_seen','ring_hang','ring_leave','ring_add','ring_report','ring_sit') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname = 'ring_peek' then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;

select 'tables are shut' what, not bool_or(has_table_privilege('authenticated', 'public.' || t, 'select') or has_table_privilege('anon', 'public.' || t, 'select')) ok from unnest(array['ring_kind','ring_game','ring_seat','ring_round','ring_turn']) t
union all select 'visitors can not play', not has_function_privilege('anon', 'public.ring_turn_put(uuid,int,text,jsonb)', 'execute')
union all select 'the inner rooms are shut', not has_function_privilege('authenticated', 'public.ring_json(uuid,uuid)', 'execute') and not has_function_privilege('authenticated', 'public.ring_exit(uuid,smallint,boolean)', 'execute');
