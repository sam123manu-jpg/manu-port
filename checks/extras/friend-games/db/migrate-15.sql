-- Happember: drawing with friends (25 Dec 2026): "Draw together" and "Guess my drawing".
-- Adds six tables and their functions. It changes nothing that exists: circle_people and circle_blocks only get one more trigger each. Needs migrate-8 and 9, not 11. Safe to run twice. Way back: undo-15.sql
-- The page never reads a table. It calls the functions below, and each of them looks first if you have a seat in that game. The secret word goes only to the one who drew, and to who knows it or gave up.
begin;
set local lock_timeout = '4s';

-- ---------- tables ----------
create table if not exists public.draw_game (
  id         uuid primary key,
  kind       text not null check (kind in ('paper','guess')),
  maker_id   uuid references auth.users(id) on delete set null,
  pic        text check (pic is null or pic ~ '^[a-z0-9-]{2,30}$'),          -- paper: which of the twelve ideas
  n          smallint not null check (n between 1 and 6),                    -- how many parts
  sd         integer not null,
  word       text check (word is null or word ~ '^[a-z0-9-]{2,30}$'),        -- guess: the secret word
  opts       text[] not null default '{}' check (cardinality(opts) <= 9 and array_to_string(opts, ' ') ~ '^[a-z0-9 -]*$'),   -- the nine words on the slips
  code       text,                                                            -- one link for a group
  free       smallint not null default 0 check (free between 0 and 5),       -- so many can still come in with it
  title      text check (title is null or char_length(title) between 1 and 40),
  title_seat smallint,
  began_at   timestamptz not null default now(),
  at         timestamptz not null default now(),                             -- somebody last did something
  done_at    timestamptz,                                                     -- paper: all parts are in. guess: everybody has guessed
  check ((kind = 'guess') = (word is not null)), check ((kind = 'paper') = (pic is not null))
);
create index if not exists draw_game_maker on public.draw_game (maker_id, began_at desc);
create index if not exists draw_game_old on public.draw_game (at);
create unique index if not exists draw_game_code on public.draw_game (code) where code is not null;
create table if not exists public.draw_seat (
  game_id   uuid not null references public.draw_game(id) on delete cascade,
  seat      smallint not null check (seat between 0 and 30),
  user_id   uuid references auth.users(id) on delete set null,
  ember     boolean not null default false,
  name      text check (name is null or char_length(name) between 1 and 24), -- only for a friend who still has to come by the link
  code      text,                                                             -- the link that belongs to this seat
  joined_at timestamptz,                                                      -- did something here: from then on people they don't know see their name
  seen_at   timestamptz,
  left_at   timestamptz,
  away_at   timestamptz,                                                      -- put away: it is gone for them, the others keep it as it was
  hung      timestamptz,   -- since when it hangs in your cabin; the newest one is on the wall
  primary key (game_id, seat)
);
create unique index if not exists draw_seat_user on public.draw_seat (user_id, game_id) where user_id is not null;
create index if not exists draw_seat_code on public.draw_seat (code) where code is not null;
-- lines are numbers only: [[colour, width, x, y, dx, dy, ...], ...]. So nothing else can ever hide in a drawing
create or replace function public.draw_ok(j jsonb, most int) returns boolean language sql immutable set search_path = '' as $$
  select j is null or (jsonb_typeof(j) = 'array' and octet_length(j::text) <= most and j::text ~ '^[][0-9,. -]*$') $$;
create or replace function public.draw_ok2(j jsonb) returns boolean language sql immutable set search_path = '' as $$
  select j is null or j = 'null'::jsonb or (jsonb_typeof(j) = 'object' and (j - 'a' - 'b') = '{}'::jsonb and public.draw_ok(j -> 'a', 64000) and public.draw_ok(j -> 'b', 64000)) $$;
create table if not exists public.draw_part (
  game_id uuid not null references public.draw_game(id) on delete cascade,
  part    smallint not null check (part between 0 and 5),
  seat    smallint,                                                           -- whose part. null = free
  by_seat smallint,                                                           -- who drew it. null = somebody who is gone
  done    boolean not null default false,
  gone    boolean not null default false,                                     -- taken back after the paper was open
  at      timestamptz,
  ink     jsonb check (public.draw_ok(ink, 64000)),                           -- the page stops at 42 KB, and the database writes a space after each comma. Also a drawing that is not finished: only its owner gets that
  strip   jsonb check (public.draw_ok2(strip)),                               -- one finger along both folds, for the neighbours
  cols    smallint[] not null default '{}' check (cardinality(cols) <= 8),
  primary key (game_id, part)
);
create table if not exists public.draw_guess (
  game_id  uuid not null references public.draw_game(id) on delete cascade,
  seat     smallint not null,
  step     smallint not null default 1 check (step between 1 and 10),         -- so many of the ten steps of lines they see
  words    jsonb not null default '[]',                                       -- wrong words: [["rose",1],["ear",2]]
  right_at timestamptz,
  gave_at  timestamptz,
  primary key (game_id, seat)
);
create table if not exists public.draw_line (                                 -- one slip of paper for each person
  game_id uuid not null references public.draw_game(id) on delete cascade,
  seat    smallint not null,
  body    text not null check (char_length(body) between 1 and 80),
  at      timestamptz not null default now(),
  primary key (game_id, seat)
);
create table if not exists public.draw_flag (                                 -- "Something is not okay here": a copy for Manu, also when the game goes away
  id      bigint generated always as identity primary key,
  game_id uuid not null,
  user_id uuid references auth.users(id) on delete cascade,
  at      timestamptz not null default now(),
  what    jsonb not null
);
do $$ declare t text; begin
  foreach t in array array['draw_game','draw_seat','draw_part','draw_guess','draw_line','draw_flag'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop; end $$;

-- ---------- small helpers, not callable from outside ----------
create or replace function public.draw_mine(g uuid) returns smallint language sql stable security definer set search_path = '' as $$
  select s.seat from public.draw_seat s where s.game_id = g and s.user_id = (select auth.uid()) and s.left_at is null and s.away_at is null $$;
-- one game as this person may see it. everything = with all lines they may see; without it only what they need to draw on.
-- paper: nobody sees a part of somebody else before the last part is in. Only one finger along the fold and the colours, and only next to a part that is theirs or free
create or replace function public.draw_json(g uuid, u uuid, everything boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (select p.*, me.seat me, me.seen_at, me.hung, me.joined_at, p.maker_id = u mine,
      p.kind = 'paper' or p.maker_id = u or exists (select 1 from public.draw_guess q where q.game_id = p.id and q.seat = me.seat and (q.right_at is not null or q.gave_at is not null)) knows,
      exists (select 1 from public.draw_part x where x.game_id = p.id and x.by_seat = me.seat) drew
    from public.draw_game p join public.draw_seat me on me.game_id = p.id and me.user_id = u and me.left_at is null and me.away_at is null where p.id = g)
  select jsonb_build_object('id', z.id, 'kind', z.kind, 'pic', z.pic, 'n', z.n, 'sd', z.sd, 'opts', to_jsonb(z.opts), 'word', case when z.knows then z.word end, 'mine', z.mine, 'began', z.began_at, 'at', z.at, 'done', z.done_at,
    'seen', z.seen_at, 'joined', z.joined_at is not null, 'hung', z.hung, 'title', z.title, 'tby', z.title_seat, 'free', z.free, 'code', case when z.mine then z.code end,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end, 'ember', case when s.ember then true end,
                 'maker', case when s.user_id = z.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.ember then null when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and z.mine then s.code end,
                 'here', case when s.joined_at is not null or s.ember then true end,
                 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end)) order by s.seat)
               from public.draw_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.game_id = z.id),
    'parts', (select jsonb_agg(jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone,
                 'ink', case when x.gone then null when not x.done then case when x.seat = z.me then x.ink end when everything and (z.kind = 'guess' or z.done_at is not null or x.by_seat = z.me) then x.ink end,
                 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) order by x.part)
               from public.draw_part x cross join lateral (select z.kind = 'paper' and z.done_at is null and x.done and exists (select 1 from public.draw_part o where o.game_id = z.id and abs(o.part - x.part) = 1 and not o.done and (o.seat = z.me or o.seat is null and not z.drew)) near) y where x.game_id = z.id),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', l.seat, 'body', l.body, 'at', l.at) order by l.at) from public.draw_line l join public.draw_seat s on s.game_id = l.game_id and s.seat = l.seat and s.left_at is null and s.user_id is not null where l.game_id = z.id), '[]'::jsonb),
    'guess', coalesce((select jsonb_agg(jsonb_build_object('s', q.seat, 'step', q.step, 'right', q.right_at is not null, 'gave', q.gave_at is not null, 'at', coalesce(q.right_at, q.gave_at), 'words', q.words) order by q.right_at nulls last)
               from public.draw_guess q join public.draw_seat s on s.game_id = q.game_id and s.seat = q.seat and s.left_at is null where q.game_id = z.id and (z.knows or q.seat = z.me)), '[]'::jsonb))
  from z $$;
create or replace function public.draw_out(g uuid, everything boolean default false) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', now(), 'game', public.draw_json(g, (select auth.uid()), everything)) $$;
-- somebody goes: the part they did not draw is free. Nobody left: the game goes too. Everybody who was asked has guessed: done
create or replace function public.draw_care(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.draw_seat s where s.game_id = g and s.left_at is null and s.away_at is null and s.user_id is not null) then delete from public.draw_game p where p.id = g; return; end if;
  update public.draw_part x set seat = null, ink = null from public.draw_seat s where x.game_id = g and not x.done and s.game_id = g and s.seat = x.seat and (s.left_at is not null or (s.user_id is null and not s.ember and s.code is null));
  update public.draw_game p set done_at = now() where p.id = g and p.done_at is null and p.kind = 'paper' and not exists (select 1 from public.draw_part x where x.game_id = g and not x.done);
  update public.draw_game p set done_at = now() where p.id = g and p.done_at is null and p.kind = 'guess' and p.free = 0 and not exists (select 1 from public.draw_seat s where s.game_id = g and s.user_id is distinct from p.maker_id and s.left_at is null and s.away_at is null and (s.user_id is not null or s.code is not null)
     and not exists (select 1 from public.draw_guess q where q.game_id = g and q.seat = s.seat and (q.right_at is not null or q.gave_at is not null)));
end $$;
-- the one who began it is gone: the next one who sits there can ask Ember for help
create or replace function public.draw_heir(g uuid, goes uuid) returns void language sql security definer set search_path = '' as $$
  update public.draw_game p set maker_id = (select s.user_id from public.draw_seat s where s.game_id = g and s.user_id is not null and s.user_id <> goes and s.left_at is null and s.away_at is null order by s.seat limit 1) where p.id = g and p.maker_id = goes and p.kind = 'paper' $$;
-- two people who don't know each other any more. A finished paper: "goes" gets an own copy, without the names of the others. Everything else is just gone for them. Nobody is told
create or replace function public.draw_split(g uuid, goes uuid) returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := gen_random_uuid(); s smallint; p public.draw_game;
begin
  select * into p from public.draw_game x where x.id = g for update;
  select x.seat into s from public.draw_seat x where x.game_id = g and x.user_id = goes and x.left_at is null;
  if s is null then return; end if;
  if p.kind = 'paper' and p.done_at is not null and exists (select 1 from public.draw_seat x where x.game_id = g and x.seat = s and x.away_at is null) then
    insert into public.draw_game (id, kind, maker_id, pic, n, sd, title, title_seat, began_at, at, done_at) values (c, 'paper', goes, p.pic, p.n, p.sd, p.title, case when p.title_seat = s then s end, p.began_at, p.at, p.done_at);
    insert into public.draw_seat (game_id, seat, user_id, joined_at, seen_at, hung) select c, s, goes, x.joined_at, x.seen_at, x.hung from public.draw_seat x where x.game_id = g and x.seat = s;
    insert into public.draw_part (game_id, part, seat, by_seat, done, gone, at, ink, cols) select c, x.part, case when x.by_seat = s then s end, case when x.by_seat = s then s end, true, x.gone, x.at, x.ink, x.cols from public.draw_part x where x.game_id = g;
  end if;
  delete from public.draw_line l where l.game_id = g and l.seat = s;
  delete from public.draw_guess l where l.game_id = g and l.seat = s;
  delete from public.draw_seat x where x.game_id = g and x.seat = s;
  update public.draw_part x set seat = null, ink = case when x.done then x.ink end where x.game_id = g and x.seat = s;
  update public.draw_part x set by_seat = null where x.game_id = g and x.by_seat = s;
  update public.draw_game x set title_seat = null where x.id = g and x.title_seat = s;
  perform public.draw_heir(g, goes); perform public.draw_care(g);
end $$;
-- the pair is gone: their games part ways, if one of them started it. A drawing to guess stays with the one who drew it
create or replace function public.draw_apart() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  if (select count(*) from auth.users a where a.id in (old.owner_id, old.person_id)) < 2 then return null; end if;   -- an account was deleted: that is draw_gone's work
  for r in select p.id, p.maker_id from public.draw_game p join public.draw_seat a on a.game_id = p.id and a.user_id = old.owner_id and a.left_at is null join public.draw_seat b on b.game_id = p.id and b.user_id = old.person_id and b.left_at is null
            where p.maker_id in (old.owner_id, old.person_id) loop
    perform public.draw_split(r.id, case when r.maker_id = old.owner_id then old.person_id else old.owner_id end);
  end loop;
  return null;
end $$;
drop trigger if exists draw_apart on public.circle_people;
create trigger draw_apart after delete on public.circle_people for each row execute function public.draw_apart();
-- you removed a person who also sits in a game of somebody else: you go out of that one
create or replace function public.draw_blocked() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in select p.id, p.maker_id, p.kind from public.draw_game p join public.draw_seat a on a.game_id = p.id and a.user_id = new.owner_id and a.left_at is null join public.draw_seat b on b.game_id = p.id and b.user_id = new.person_id and b.left_at is null loop
    perform public.draw_split(r.id, case when r.maker_id = new.owner_id then new.person_id else new.owner_id end);
  end loop;
  return null;
end $$;
drop trigger if exists draw_blocked on public.circle_blocks;
create trigger draw_blocked after insert or update on public.circle_blocks for each row execute function public.draw_blocked();
-- an account is deleted: everything this person drew and wrote goes with it. A drawing to guess goes completely
create or replace function public.draw_gone() returns trigger language plpgsql security definer set search_path = '' as $$
declare p public.draw_game;
begin
  select * into p from public.draw_game x where x.id = new.game_id;
  if p.id is null then return null; end if;
  if p.kind = 'guess' and exists (select 1 from public.draw_part x where x.game_id = p.id and x.by_seat = new.seat) then delete from public.draw_game x where x.id = p.id; return null; end if;
  delete from public.draw_line l where l.game_id = p.id and l.seat = new.seat; delete from public.draw_guess l where l.game_id = p.id and l.seat = new.seat;
  if p.done_at is not null then update public.draw_part x set ink = '[]', strip = null, gone = true, seat = null, by_seat = null where x.game_id = p.id and x.by_seat = new.seat;
  else update public.draw_part x set ink = null, strip = null, cols = '{}', done = false, at = null, seat = null, by_seat = null where x.game_id = p.id and (x.by_seat = new.seat or x.seat = new.seat); end if;
  update public.draw_game x set title = null, title_seat = null where x.id = p.id and x.title_seat = new.seat;
  update public.draw_game x set maker_id = (select s.user_id from public.draw_seat s where s.game_id = p.id and s.user_id is not null and s.left_at is null and s.away_at is null order by s.seat limit 1) where x.id = p.id and not exists (select 1 from auth.users a where a.id = x.maker_id);
  update public.draw_seat s set code = null, name = null, left_at = coalesce(s.left_at, now()) where s.game_id = p.id and s.seat = new.seat;
  perform public.draw_care(p.id);
  return null;
end $$;
drop trigger if exists draw_gone on public.draw_seat;
create trigger draw_gone after update of user_id on public.draw_seat for each row when (old.user_id is not null and new.user_id is null) execute function public.draw_gone();

-- a drawing goes onto its part. chair: Ember's, when she drew it
create or replace function public.draw_put(g uuid, i int, s smallint, ink jsonb, strip jsonb, cols int[]) returns void language plpgsql security definer set search_path = '' as $$
begin
  if ink is null or jsonb_typeof(ink) <> 'array' or jsonb_array_length(ink) = 0 then raise exception 'empty drawing'; end if;
  update public.draw_part x set seat = s, by_seat = s, done = true, gone = false, at = now(), ink = draw_put.ink, strip = nullif(draw_put.strip, 'null'::jsonb), cols = coalesce(draw_put.cols, '{}')::smallint[] where x.game_id = g and x.part = i;
  update public.draw_game p set at = now() where p.id = g;
  update public.draw_seat x set joined_at = coalesce(x.joined_at, now()) where x.game_id = g and x.seat = s;
  perform public.draw_care(g);
end $$;
-- a link of its own for a seat or for a group. It is a little older than the invite for everybody, so that one never becomes this one
create or replace function public.draw_link(u uuid) returns text language plpgsql security definer set search_path = '' as $$
declare c text; t timestamptz;
begin
  if (select count(*) from public.circle_invites v where v.maker_id = u and v.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
  c := public.cir_plain(u); select v.created_at into t from public.circle_invites v where v.code = c;
  c := public.cir_code();
  insert into public.circle_invites (code, maker_id, created_at) values (c, u, t - interval '1 microsecond');
  return c;
end $$;
create or replace function public.draw_chair(g uuid, u uuid, i int, x jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if x ? 'ember' then insert into public.draw_seat (game_id, seat, ember, joined_at) values (g, i, true, now());
  elsif x ? 'id' then
    h := (x ->> 'id')::uuid;
    if not public.cir_linked(u, h) then raise exception 'not your friend'; end if;
    insert into public.draw_seat (game_id, seat, user_id) values (g, i, h);
  else insert into public.draw_seat (game_id, seat, name, code) values (g, i, public.cir_name(x ->> 'name'), public.draw_link(u)); end if;
end $$;

-- ---------- what the page calls ----------
-- all my games: the open ones and the newest finished ones, without the lines. Clears away what nobody opened for 90 days: papers that never got finished, and drawings to guess that nobody hung up
create or replace function public.draw_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); r record;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- a link you ended somewhere else ("end my old links") waits for nobody
  for r in select s.game_id, s.seat from public.draw_game p join public.draw_seat s on s.game_id = p.id join public.circle_invites i on i.code = s.code where p.maker_id = u and s.user_id is null and s.left_at is null and i.ended_at is not null loop
    update public.draw_seat s set code = null, left_at = now() where s.game_id = r.game_id and s.seat = r.seat; perform public.draw_care(r.game_id);
  end loop;
  for r in select p.id from public.draw_game p join public.circle_invites i on i.code = p.code where p.maker_id = u and i.ended_at is not null loop
    update public.draw_game p set code = null, free = 0 where p.id = r.id; perform public.draw_care(r.id);
  end loop;
  delete from public.draw_game p where p.at < now() - interval '90 days' and (p.kind = 'guess' or p.done_at is null) and not exists (select 1 from public.draw_seat s where s.game_id = p.id and (s.seen_at > now() - interval '90 days' or s.hung is not null));
  return jsonb_build_object('now', now(), 'games', coalesce((select jsonb_agg(public.draw_json(q.id, u, false) order by q.at desc) from (
    select p.id, p.at, row_number() over (partition by p.done_at is null order by p.at desc) k, p.done_at from public.draw_game p join public.draw_seat s on s.game_id = p.id where s.user_id = u and s.left_at is null and s.away_at is null) q
    where q.k <= case when q.done_at is null then 40 else 60 end), '[]'::jsonb));
end $$;
-- one game with its lines. An open page asks every 15 seconds and has the lines already: lines = false saves the traffic
create or replace function public.draw_one(g uuid, lines boolean default true) returns jsonb language sql stable security definer set search_path = '' as $$
  select public.draw_out(g, draw_one.lines) $$;

-- a new game together with the first drawing, so nobody ever gets an empty paper. seats: [{"me":1},{"id":"…"},{"name":"Leo"},{"ember":1}], the place in the list is the seat and, on a paper, the part. grp = one link for a group. The same id sent twice makes one game
create or replace function public.draw_start(g uuid, kind text, pic text, n int, sd int, word text, opts text[], seats jsonb, grp boolean, part int, ink jsonb, strip jsonb, cols int[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x jsonb; i int := 0; k int := jsonb_array_length(seats); m int; gs boolean := draw_start.kind = 'guess';
begin
  if u is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.draw_game p where p.id = g) then
    if public.draw_mine(g) is null then raise exception 'bad id'; end if;
    return public.draw_out(g);
  end if;
  if (select count(*) from jsonb_array_elements(seats) e where e ? 'me') <> 1 then raise exception 'bad seats'; end if;
  if gs then
    if k > 6 or (k < 2 and not coalesce(grp, false)) or draw_start.n <> 1 or draw_start.part <> 0 or cardinality(draw_start.opts) <> 9 or not (draw_start.word = any (draw_start.opts)) then raise exception 'bad seats'; end if;
  elsif k not between 2 and 6 or draw_start.n <> k or coalesce(grp, false) then raise exception 'bad seats'; end if;
  perform 1 from public.circle_me c where c.user_id = u for update;
  if (select count(*) from public.draw_game p where p.maker_id = u and p.kind = draw_start.kind and p.done_at is null and p.began_at > now() - interval '30 days') >= (case when gs then 12 else 6 end) then raise exception 'six games'; end if;
  if (select count(*) from public.draw_game p where p.maker_id = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.draw_game (id, kind, maker_id, pic, n, sd, word, opts) values (g, draw_start.kind, u, case when gs then null else draw_start.pic end, draw_start.n, draw_start.sd, case when gs then draw_start.word end, case when gs then draw_start.opts else '{}' end);
  for x in select * from jsonb_array_elements(seats) loop
    if x ? 'me' then m := i; insert into public.draw_seat (game_id, seat, user_id, joined_at, seen_at) values (g, i, u, now(), now()); else perform public.draw_chair(g, u, i, x); end if;
    i := i + 1;
  end loop;
  if grp and k < 6 then update public.draw_game p set code = public.draw_link(u), free = 6 - k where p.id = g; end if;
  if gs then insert into public.draw_part (game_id, part, seat) values (g, 0, m); else insert into public.draw_part (game_id, part, seat) select g, q.i, q.i from generate_series(0, k - 1) q(i); end if;
  if not gs and draw_start.part <> m then raise exception 'bad seats'; end if;
  perform public.draw_put(g, draw_start.part, m::smallint, draw_start.ink, draw_start.strip, draw_start.cols);
  return public.draw_out(g);
end $$;

-- my part of the paper is ready
create or replace function public.draw_done(g uuid, part int, ink jsonb, strip jsonb default null, cols int[] default '{}', chair int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g); b smallint; x public.draw_part; p public.draw_game;
begin
  if s is null then raise exception 'no seat'; end if;
  select * into p from public.draw_game y where y.id = g for update;
  select * into x from public.draw_part y where y.game_id = g and y.part = draw_done.part;
  if x.game_id is null then raise exception 'no such part'; end if;
  b := s;
  if chair is not null and chair <> s then
    if not exists (select 1 from public.draw_seat y where y.game_id = g and y.seat = chair and y.ember) then raise exception 'not your chair'; end if;
    b := chair;
  end if;
  if x.done then if x.by_seat = b then return public.draw_out(g, true); end if; raise exception 'taken'; end if;
  if x.seat is distinct from b and (x.seat is not null or exists (select 1 from public.draw_part y where y.game_id = g and y.by_seat = b)) then raise exception 'not free'; end if;
  -- the part that was mine before is for the others then
  if x.seat is null then update public.draw_part y set seat = null, ink = null where y.game_id = g and y.seat = b and not y.done; end if;
  perform public.draw_put(g, draw_done.part, b, draw_done.ink, draw_done.strip, draw_done.cols);
  update public.draw_seat y set joined_at = coalesce(y.joined_at, now()) where y.game_id = g and y.seat = s;
  return public.draw_out(g, true);
end $$;
-- what I have so far, so I can go on with another device. Nobody else gets it
create or replace function public.draw_keep(g uuid, part int, ink jsonb) returns void language sql security definer set search_path = '' as $$
  update public.draw_part x set ink = draw_keep.ink where x.game_id = g and x.part = draw_keep.part and not x.done and x.seat = public.draw_mine(g) $$;
-- a free part becomes mine
create or replace function public.draw_take(g uuid, part int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g); x public.draw_part;
begin
  if s is null then raise exception 'no seat'; end if;
  perform 1 from public.draw_game y where y.id = g for update;
  select * into x from public.draw_part y where y.game_id = g and y.part = draw_take.part;
  if x.game_id is null then raise exception 'no such part'; end if;
  if x.done or x.seat is distinct from s and (x.seat is not null or exists (select 1 from public.draw_part y where y.game_id = g and (y.by_seat = s or y.seat = s))) then raise exception 'not free'; end if;
  update public.draw_part y set seat = s where y.game_id = g and y.part = draw_take.part;
  update public.draw_seat y set joined_at = coalesce(y.joined_at, now()) where y.game_id = g and y.seat = s;
  return public.draw_out(g);
end $$;
-- Ember draws a part that is free, or that nobody drew for seven days. Only the one who began the paper can ask her
create or replace function public.draw_help(g uuid, part int, ink jsonb, strip jsonb default null, cols int[] default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.draw_game; x public.draw_part; e smallint;
begin
  if public.draw_mine(g) is null then raise exception 'no seat'; end if;
  select * into p from public.draw_game y where y.id = g and y.kind = 'paper' and y.maker_id = auth.uid() for update;
  if p.id is null then raise exception 'not your game'; end if;
  select * into x from public.draw_part y where y.game_id = g and y.part = draw_help.part;
  if x.game_id is null then raise exception 'no such part'; end if;
  if x.done then return public.draw_out(g, true); end if;
  if x.seat is not null and (x.seat = public.draw_mine(g) or p.began_at > now() - interval '7 days') then raise exception 'not free'; end if;
  select s.seat into e from public.draw_seat s where s.game_id = g and s.ember;
  if e is null then select max(s.seat) + 1 into e from public.draw_seat s where s.game_id = g; insert into public.draw_seat (game_id, seat, ember, joined_at) values (g, e, true, now()); end if;
  perform public.draw_put(g, draw_help.part, e, draw_help.ink, draw_help.strip, draw_help.cols);
  return public.draw_out(g, true);
end $$;
create or replace function public.draw_seen(g uuid) returns void language sql security definer set search_path = '' as $$
  update public.draw_seat s set seen_at = now() where s.game_id = g and s.user_id = (select auth.uid()) and s.left_at is null $$;
-- one slip of paper. Empty words take it away
create or replace function public.draw_say(g uuid, body text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b text := left(btrim(regexp_replace(coalesce(draw_say.body, ''), '\s+', ' ', 'g')), 80); s smallint := public.draw_mine(g);
begin
  if s is null then raise exception 'no seat'; end if;
  if b = '' then delete from public.draw_line l where l.game_id = g and l.seat = s;
  else
    insert into public.draw_line as l (game_id, seat, body) values (g, s, b) on conflict (game_id, seat) do update set body = excluded.body, at = now();
    update public.draw_game p set at = now() where p.id = g;
    update public.draw_seat x set joined_at = coalesce(x.joined_at, now()) where x.game_id = g and x.seat = s;
  end if;
  return public.draw_out(g);
end $$;
-- what is it? A wrong word, or "one more line", shows one step more. The page never hears the word before
create or replace function public.draw_go(g uuid, step int) returns smallint language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g);
begin
  if s is null then raise exception 'no seat'; end if;
  perform 1 from public.draw_game p where p.id = g and p.kind = 'guess' and p.maker_id is distinct from auth.uid() for update;
  if not found then raise exception 'nothing to guess'; end if;
  insert into public.draw_guess as q (game_id, seat, step) values (g, s, greatest(1, least(10, draw_go.step))) on conflict (game_id, seat) do update set step = greatest(q.step, excluded.step) where q.right_at is null and q.gave_at is null;
  update public.draw_seat x set joined_at = coalesce(x.joined_at, now()) where x.game_id = g and x.seat = s;
  return s;
end $$;
create or replace function public.draw_try(g uuid, word text, step int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_go(g, draw_try.step); w text; o text[];
begin
  select p.word, p.opts into w, o from public.draw_game p where p.id = g;
  if not (draw_try.word = any (o)) then raise exception 'no such word'; end if;
  if w = draw_try.word then
    update public.draw_guess q set right_at = now() where q.game_id = g and q.seat = s and q.right_at is null and q.gave_at is null;
    if found then update public.draw_game p set at = now() where p.id = g; perform public.draw_care(g); end if;
  else update public.draw_guess q set words = q.words || jsonb_build_array(jsonb_build_array(draw_try.word, q.step)), step = least(10, q.step + 1) where q.game_id = g and q.seat = s and q.right_at is null and q.gave_at is null
         and not exists (select 1 from jsonb_array_elements(q.words) z where z ->> 0 = draw_try.word); end if;
  return public.draw_out(g);
end $$;
create or replace function public.draw_more(g uuid, step int) returns jsonb language plpgsql security definer set search_path = '' as $$
begin perform public.draw_go(g, draw_more.step); return public.draw_out(g); end $$;
create or replace function public.draw_give(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_go(g, 1);
begin
  update public.draw_guess q set gave_at = now(), step = 10 where q.game_id = g and q.seat = s and q.right_at is null and q.gave_at is null;
  if found then update public.draw_game p set at = now() where p.id = g; perform public.draw_care(g); end if;
  return public.draw_out(g);
end $$;
-- the name of a finished paper. The first one who writes it can change it
create or replace function public.draw_title(g uuid, title text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g); t text := nullif(left(btrim(regexp_replace(coalesce(draw_title.title, ''), '\s+', ' ', 'g')), 40), '');
begin
  if s is null then raise exception 'no seat'; end if;
  update public.draw_game p set title = t, title_seat = case when t is not null then s end, at = now() where p.id = g and p.kind = 'paper' and p.done_at is not null and (p.title is null or p.title_seat = s or p.title_seat is null);
  return public.draw_out(g);
end $$;
create or replace function public.draw_hang(g uuid, up boolean) returns void language sql security definer set search_path = '' as $$
  update public.draw_seat s set hung = case when up then now() end where s.game_id = g and s.user_id = (select auth.uid()) and s.left_at is null and s.away_at is null $$;
-- I take back what I drew. Before the paper is open, the part is mine to draw again. After that, its place stays empty for everyone
create or replace function public.draw_undo(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g); p public.draw_game;
begin
  if s is null then raise exception 'no seat'; end if;
  select * into p from public.draw_game y where y.id = g for update;
  if p.kind = 'guess' or p.done_at is not null then update public.draw_part x set ink = '[]', strip = null, cols = '{}', gone = true where x.game_id = g and x.by_seat = s;
  else update public.draw_part x set done = false, by_seat = null, at = null, ink = null, strip = null, cols = '{}' where x.game_id = g and x.by_seat = s; end if;
  if p.kind = 'guess' and p.maker_id = auth.uid() then   -- nobody can guess it any more, and no link leads there
    update public.draw_seat x set code = null, left_at = now() where x.game_id = g and x.user_id is null and x.left_at is null;
    update public.draw_game y set code = null, free = 0, done_at = coalesce(y.done_at, now()) where y.id = g;
  end if;
  return public.draw_out(g);
end $$;
create or replace function public.draw_leave(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g); p public.draw_game;
begin
  if s is null then return; end if;
  select * into p from public.draw_game y where y.id = g for update;
  -- finished, or a drawing to guess: it goes off your table only. Your friends keep theirs, with your name. The last one takes it along
  if p.done_at is not null or p.kind = 'guess' then
    update public.draw_seat x set away_at = now(), hung = null where x.game_id = g and x.seat = s;
    if p.maker_id = auth.uid() then update public.draw_seat x set code = null, left_at = now() where x.game_id = g and x.user_id is null and not x.ember and x.left_at is null; update public.draw_game y set code = null, free = 0 where y.id = g; end if;
  else
    update public.draw_seat x set left_at = now() where x.game_id = g and x.seat = s;
    delete from public.draw_line l where l.game_id = g and l.seat = s;
    if p.maker_id = auth.uid() then update public.draw_seat x set code = null, left_at = now() where x.game_id = g and x.user_id is null and not x.ember and x.left_at is null; end if;
    perform public.draw_heir(g, auth.uid());
  end if;
  perform public.draw_care(g);
end $$;
-- one more friend for a drawing that is on its way, or a link for a group
create or replace function public.draw_add(g uuid, seats jsonb, grp boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.draw_game; x jsonb; k int; i int;
begin
  select * into p from public.draw_game y where y.id = g and y.maker_id = u and y.kind = 'guess' for update;
  if p.id is null or public.draw_mine(g) is null then raise exception 'not your game'; end if;
  if exists (select 1 from public.draw_part y where y.game_id = g and y.gone) then raise exception 'no drawing'; end if;
  select count(*) filter (where s.left_at is null and (s.user_id is not null or s.code is not null) and s.user_id is distinct from u), max(s.seat) + 1 into k, i from public.draw_seat s where s.game_id = g;
  for x in select * from jsonb_array_elements(coalesce(seats, '[]')) loop
    if x ? 'me' or x ? 'ember' then raise exception 'bad seats'; end if;
    if x ? 'id' and exists (select 1 from public.draw_seat s where s.game_id = g and s.user_id = (x ->> 'id')::uuid) then
      update public.draw_seat s set left_at = null, away_at = null where s.game_id = g and s.user_id = (x ->> 'id')::uuid and s.left_at is not null; continue; end if;
    if k + p.free >= 5 then raise exception 'five friends'; end if;
    perform public.draw_chair(g, u, i, x); k := k + 1; i := i + 1;
  end loop;
  if grp and p.free = 0 and k < 5 then update public.draw_game y set code = public.draw_link(u), free = 5 - k where y.id = g; end if;
  update public.draw_game y set done_at = null, at = now() where y.id = g;
  perform public.draw_care(g);
  return public.draw_out(g);
end $$;
-- "Something is not okay here": a copy for Manu, at most 10 a day from one person
create or replace function public.draw_report(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if public.draw_mine(g) is null then raise exception 'no seat'; end if;
  if (select count(*) from public.draw_flag f where f.user_id = u and f.at > now() - interval '24 hours') >= 10 then return; end if;
  insert into public.draw_flag (game_id, user_id, what) select g, u, jsonb_build_object('kind', p.kind, 'pic', p.pic, 'word', p.word, 'title', p.title,
    'parts', (select jsonb_agg(jsonb_build_object('by', s.user_id, 'ink', x.ink) order by x.part) from public.draw_part x left join public.draw_seat s on s.game_id = g and s.seat = x.by_seat where x.game_id = g and x.done),
    'lines', (select jsonb_agg(jsonb_build_object('by', s.user_id, 'body', l.body)) from public.draw_line l join public.draw_seat s on s.game_id = g and s.seat = l.seat where l.game_id = g)) from public.draw_game p where p.id = g;
end $$;

-- ---------- a friend with the link ----------
-- the game that belongs to a link, and the seat. A link for a group has no seat yet: the next number
create or replace function public.draw_code(c text) returns table (g uuid, s smallint, grp boolean) language sql stable security definer set search_path = '' as $$
  select x.game_id, x.seat, false from public.draw_seat x join public.circle_invites i on i.code = x.code and i.ended_at is null where x.code = c and x.user_id is null and x.left_at is null
  union all select p.id, (select max(x.seat) + 1 from public.draw_seat x where x.game_id = p.id)::smallint, true from public.draw_game p join public.circle_invites i on i.code = p.code and i.ended_at is null where p.code = c and p.free > 0 limit 1 $$;
-- before they sign in. No names except the one who sent the link, no word, and of a paper only one finger along the fold
create or replace function public.draw_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'pic', p.pic, 'n', p.n, 'sd', p.sd, 'opts', to_jsonb(p.opts), 'began', p.began_at, 'at', p.at, 'from', m.name,
     'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', x.seat, 'maker', case when x.user_id = p.maker_id then true end, 'me', case when x.seat = c.s then true end, 'here', case when x.seat = c.s then true end, 'ember', case when x.ember then true end)) order by x.seat) from public.draw_seat x where x.game_id = p.id and x.left_at is null and (p.kind = 'paper' or x.user_id = p.maker_id or x.seat = c.s))
              || case when c.grp then jsonb_build_array(jsonb_build_object('s', c.s, 'me', true, 'here', true)) else '[]'::jsonb end,
     'parts', (select jsonb_agg(jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'ink', case when p.kind = 'guess' and not x.gone then x.ink end, 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) order by x.part)
               from public.draw_part x cross join lateral (select p.kind = 'paper' and x.done and exists (select 1 from public.draw_part o where o.game_id = p.id and abs(o.part - x.part) = 1 and o.seat = c.s and not o.done) near) y where x.game_id = p.id))
    from public.draw_code(draw_peek.code) c join public.draw_game p on p.id = c.g join public.circle_me m on m.user_id = p.maker_id where p.kind = 'guess' or p.done_at is null $$;
-- a guess before they sign in: right or wrong, nothing else
create or replace function public.draw_ask(code text, word text, step int default 1) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('right', p.word = draw_ask.word) from public.draw_code(draw_ask.code) c join public.draw_game p on p.id = c.g and p.kind = 'guess' where draw_ask.word = any (p.opts) $$;
-- after join_invite: they sit down. With the link of a seat the first one who comes gets it, with the link for a group the first five
create or replace function public.draw_sit(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c record; k uuid; h uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- already in, with this very link or before
  select x.game_id into h from public.draw_seat x where x.code = draw_sit.code and x.user_id = u; if h is not null then return public.draw_out(h); end if;
  select * into c from public.draw_code(draw_sit.code);
  if c.g is null then return null; end if;
  select p.maker_id into k from public.draw_game p where p.id = c.g for update;
  if k = u or public.draw_mine(c.g) is not null then return public.draw_out(c.g); end if;
  if not public.cir_linked(k, u) or exists (select 1 from public.draw_seat x where x.game_id = c.g and x.user_id = u) then return null; end if;
  select * into c from public.draw_code(draw_sit.code);   -- once more, now that nobody else can take it
  if c.g is null then return null; end if;
  if c.grp then
    insert into public.draw_seat (game_id, seat, user_id, code, joined_at) values (c.g, c.s, u, draw_sit.code, now());
    update public.draw_game p set free = p.free - 1, code = case when p.free > 1 then p.code end, at = now() where p.id = c.g;
  else
    update public.draw_seat x set user_id = u, name = null, joined_at = now() where x.game_id = c.g and x.seat = c.s;
    update public.draw_game p set at = now() where p.id = c.g;
  end if;
  return public.draw_out(c.g, true);
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'draw\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('draw_all','draw_one','draw_start','draw_done','draw_keep','draw_take','draw_help','draw_seen','draw_say','draw_try','draw_more','draw_give','draw_title','draw_hang','draw_undo','draw_leave','draw_add','draw_report','draw_sit') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('draw_peek','draw_ask') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
-- Manu's desk may count one more room, 'draw'. Whatever else is on its list by now stays
do $$ declare d text; begin
  if to_regprocedure('public.desk_place(text,boolean)') is null then return; end if;
  d := pg_get_functiondef('public.desk_place(text,boolean)'::regprocedure);
  if d like '%''draw''%' then return; end if;
  if d not like '%''two'',%' then raise exception 'desk_place looks different now'; end if;
  execute replace(d, '''two'',', '''two'',''draw'',');
end $$;
commit;

select (select count(*) from public.draw_game) drawings, (select count(*) from public.circle_me) people, (select count(*) from public.circle_people) pairs, (select count(*) from public.moments) notes;
