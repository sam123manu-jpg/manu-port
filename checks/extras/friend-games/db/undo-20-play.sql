-- takes the puzzle half of migrate-20 back: the new functions and the two columns go, then the text of migrate-11 follows, which makes its functions as they were. No game is lost
begin;
set local lock_timeout = '4s';
drop function if exists public.play_leave(uuid, uuid);
drop function if exists public.play_places(uuid), public.play_chair(uuid), public.play_ember(uuid), public.play_copy(uuid, uuid, uuid), public.play_yes(uuid), public.play_help(uuid, int), public.play_add(uuid, jsonb, int[]), public.play_past(timestamptz);
drop index if exists public.play_began;
alter table public.play drop column if exists began_by;
alter table public.play_part drop column if exists help;
-- Happember: games with friends, step 1, the big puzzle (25 Dec 2026). RAN on the real database 25 Dec 2026, 22:03 UTC, with Manu's yes (as migrate-11-short.sql, the same without comments).
-- Adds six tables and their functions. It changes nothing that exists: circle_people and circle_blocks only get one more trigger each. Safe to run twice. Way back: undo-11.sql
-- The page never reads a table. It calls the functions below, and each of them looks first if you have a seat in that game.

-- ---------- tables ----------
create table if not exists public.play (
  id       uuid primary key,
  kind     text not null default 'puzzle' check (kind in ('puzzle')),
  maker_id uuid references auth.users(id) on delete set null,
  pic      text not null check (pic ~ '^[a-z0-9-]{2,40}$'),              -- which of the puzzle photos
  shape    text not null check (shape in ('P','L')),
  n        smallint not null check (n in (48,96,144)),
  sd       integer not null,                                              -- the number that makes the cut
  cut      smallint not null default 1,                                   -- the way of cutting: a new version of the page keeps the old one for games that go on
  secret   boolean not null default false,
  word     text check (word is null or word ~ '^[a-z0-9-]{2,30}$'),       -- what the secret picture shows
  began_at timestamptz not null default now(),
  at       timestamptz not null default now(),                            -- somebody last did something
  done_at  timestamptz
);
create index if not exists play_maker on public.play (maker_id, began_at desc);
create index if not exists play_old on public.play (at) where done_at is null;
create table if not exists public.play_seat (
  play_id   uuid not null references public.play(id) on delete cascade,
  seat      smallint not null check (seat between 0 and 5),
  user_id   uuid references auth.users(id) on delete set null,
  ember     boolean not null default false,
  name      text check (name is null or char_length(name) between 1 and 24),   -- only for a friend who still has to come by the link
  code      text,                                                         -- the link that belongs to this chair
  joined_at timestamptz,                                                  -- sat down: from then on people they don't know see their name
  seen_at   timestamptz,
  saw       integer[] not null default '{}',                              -- the pieces that lay there when they last looked, one number for each part
  left_at   timestamptz,
  away_at   timestamptz,                                                  -- put a FINISHED puzzle away: it is gone for them, the others keep it as it was, with every name
  hung      boolean not null default false,
  primary key (play_id, seat)
);
alter table public.play_seat add column if not exists away_at timestamptz;
create unique index if not exists play_seat_user on public.play_seat (user_id, play_id) where user_id is not null;
create index if not exists play_seat_code on public.play_seat (code) where code is not null;
create table if not exists public.play_part (
  play_id uuid not null references public.play(id) on delete cascade,
  part    smallint not null check (part between 0 and 5),
  seat    smallint,                                                       -- whose part. null = for everyone
  laid    integer not null default 0 check (laid between 0 and 16777215), -- 24 pieces, one bit each
  at      timestamptz,
  by_seat smallint,
  primary key (play_id, part)
);
create table if not exists public.play_line (                             -- one slip of paper for each person
  play_id uuid not null references public.play(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body    text not null check (char_length(body) between 1 and 80),
  at      timestamptz not null default now(),
  primary key (play_id, user_id)
);
create table if not exists public.play_guess (
  play_id  uuid not null references public.play(id) on delete cascade,
  user_id  uuid not null references auth.users(id) on delete cascade,
  words    text[] not null default '{}',                                  -- everything they guessed, in order
  right_at timestamptz,
  first    boolean not null default false,                                -- gets the ribbon
  primary key (play_id, user_id)
);
do $$ declare t text; begin
  foreach t in array array['play','play_seat','play_part','play_line','play_guess'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop; end $$;

-- ---------- small helpers, not callable from outside ----------
create or replace function public.play_mine(g uuid) returns smallint language sql stable security definer set search_path = '' as $$
  select s.seat from public.play_seat s where s.play_id = g and s.user_id = (select auth.uid()) and s.left_at is null and s.away_at is null $$;
-- one game as this person may see it. A name of somebody you don't know shows only after they sat down
create or replace function public.play_json(g uuid, u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'pic', p.pic, 'o', p.shape, 'n', p.n, 'sd', p.sd, 'cut', p.cut, 'secret', p.secret, 'word', p.word, 'mine', p.maker_id = u, 'began', p.began_at, 'at', p.at, 'done', p.done_at,
    'seen', me.seen_at, 'saw', to_jsonb(me.saw), 'hung', me.hung, 'joined', me.joined_at is not null,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end, 'ember', case when s.ember then true end,
                 'maker', case when s.user_id = p.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.ember then null when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and p.maker_id = u then s.code end,
                 'here', case when s.joined_at is not null or s.ember then true end,
                 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end)) order by s.seat)
               from public.play_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.play_id = p.id),
    'parts', (select jsonb_agg(jsonb_build_object('s', x.seat, 'l', x.laid, 'at', x.at, 'by', x.by_seat) order by x.part) from public.play_part x where x.play_id = p.id),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', s.seat, 'body', l.body, 'at', l.at) order by l.at) from public.play_line l join public.play_seat s on s.play_id = l.play_id and s.user_id = l.user_id and s.left_at is null where l.play_id = p.id), '[]'::jsonb),
    'guess', coalesce((select jsonb_agg(jsonb_build_object('s', s.seat, 'right', q.right_at is not null, 'first', q.first, 'at', q.right_at,
                 -- what the others guessed shows only when you know it yourself, or when the puzzle is finished
                 'words', case when q.user_id = u or p.done_at is not null or exists (select 1 from public.play_guess z where z.play_id = p.id and z.user_id = u and z.right_at is not null) then to_jsonb(q.words) end) order by q.right_at nulls last)
               from public.play_guess q join public.play_seat s on s.play_id = q.play_id and s.user_id = q.user_id where q.play_id = p.id), '[]'::jsonb))
  from public.play p join public.play_seat me on me.play_id = p.id and me.user_id = u and me.left_at is null and me.away_at is null where p.id = g $$;
-- somebody goes: their parts are for everyone. Nobody left: the game goes too. Only one person left: Ember takes the empty chair
create or replace function public.play_care(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare k integer; e smallint;
begin
  select count(*) into k from public.play_seat s where s.play_id = g and s.left_at is null and s.away_at is null and s.user_id is not null;
  if k = 0 then delete from public.play p where p.id = g; return; end if;
  update public.play_part x set seat = null from public.play_seat s where x.play_id = g and s.play_id = g and s.seat = x.seat and (s.left_at is not null or (s.user_id is null and not s.ember and s.code is null));
  if k = 1 and exists (select 1 from public.play p where p.id = g and p.done_at is null) and not exists (select 1 from public.play_seat s where s.play_id = g and s.left_at is null and (s.ember or s.code is not null and s.user_id is null)) then
    select min(q.i)::smallint into e from generate_series(0, 5) q(i) where not exists (select 1 from public.play_seat s where s.play_id = g and s.seat = q.i);
    if e is null then select min(s.seat) into e from public.play_seat s where s.play_id = g and s.user_id is null; if e is not null then delete from public.play_seat s where s.play_id = g and s.seat = e; end if; end if;
    if e is not null then
      insert into public.play_seat (play_id, seat, ember, joined_at) values (g, e, true, now());
      update public.play_part x set seat = e where x.play_id = g and x.seat is null and x.laid < 16777215;
    end if;
  end if;
end $$;
-- two people who don't know each other any more: "goes" gets an own copy with Ember, the others go on. What lies there stays. Nobody is told
create or replace function public.play_split(g uuid, goes uuid) returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := gen_random_uuid(); s smallint; e smallint;   -- e: Ember's chair, only while the puzzle is not finished
begin
  select x.seat into s from public.play_seat x where x.play_id = g and x.user_id = goes and x.left_at is null for update;
  if s is null then return; end if;
  if exists (select 1 from public.play_seat x where x.play_id = g and x.user_id = goes and x.away_at is null and (x.joined_at is not null or x.hung)) then   -- a game they never sat down at, or put away, just goes
    if exists (select 1 from public.play p where p.id = g and p.done_at is null) then e := case when s = 0 then 1 else 0 end; end if;
    insert into public.play (id, kind, maker_id, pic, shape, n, sd, cut, secret, word, began_at, at, done_at) select c, p.kind, goes, p.pic, p.shape, p.n, p.sd, p.cut, p.secret, p.word, p.began_at, p.at, p.done_at from public.play p where p.id = g;
    insert into public.play_seat (play_id, seat, user_id, joined_at, seen_at, saw, hung) select c, s, goes, x.joined_at, x.seen_at, x.saw, x.hung from public.play_seat x where x.play_id = g and x.seat = s;
    if e is not null then insert into public.play_seat (play_id, seat, ember, joined_at) values (c, e, true, now()); end if;
    insert into public.play_part (play_id, part, seat, laid, at, by_seat) select c, x.part, case when x.seat = s then s else e end, x.laid, x.at, case when x.by_seat = s then s end from public.play_part x where x.play_id = g;
    insert into public.play_guess (play_id, user_id, words, right_at, first) select c, goes, x.words, x.right_at, x.first from public.play_guess x where x.play_id = g and x.user_id = goes;
  end if;
  delete from public.play_line l where l.play_id = g and l.user_id = goes;
  delete from public.play_guess l where l.play_id = g and l.user_id = goes;
  delete from public.play_seat x where x.play_id = g and x.seat = s;
  update public.play_part x set seat = null where x.play_id = g and x.seat = s;
  update public.play_part x set by_seat = null where x.play_id = g and x.by_seat = s;
  if (select p.maker_id from public.play p where p.id = g) = goes then update public.play p set maker_id = (select x.user_id from public.play_seat x where x.play_id = g and x.user_id is not null and x.left_at is null order by x.seat limit 1) where p.id = g; end if;
  perform public.play_care(g);
end $$;

-- the pair is gone: their games part ways, if one of them started it
create or replace function public.play_apart() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  -- one of the two deleted the account: the empty chair is play_gone's work, below
  if (select count(*) from auth.users a where a.id in (old.owner_id, old.person_id)) < 2 then return null; end if;
  for r in select p.id, p.maker_id from public.play p join public.play_seat a on a.play_id = p.id and a.user_id = old.owner_id and a.left_at is null join public.play_seat b on b.play_id = p.id and b.user_id = old.person_id and b.left_at is null
            where p.maker_id in (old.owner_id, old.person_id) loop
    perform public.play_split(r.id, case when r.maker_id = old.owner_id then old.person_id else old.owner_id end);
  end loop;
  return null;
end $$;
drop trigger if exists play_apart on public.circle_people;
create trigger play_apart after delete on public.circle_people for each row execute function public.play_apart();
-- you removed a person who also sits in a game of somebody else: you get your own copy of that one
create or replace function public.play_blocked() returns trigger language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in select p.id from public.play p join public.play_seat a on a.play_id = p.id and a.user_id = new.owner_id and a.left_at is null join public.play_seat b on b.play_id = p.id and b.user_id = new.person_id and b.left_at is null loop
    perform public.play_split(r.id, new.owner_id);
  end loop;
  return null;
end $$;
drop trigger if exists play_blocked on public.circle_blocks;
create trigger play_blocked after insert or update on public.circle_blocks for each row execute function public.play_blocked();
-- an account is deleted: the chair stays empty, laid pieces stay without a name
create or replace function public.play_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.play p where p.id = new.play_id) then
    update public.play_part x set by_seat = null where x.play_id = new.play_id and x.by_seat = new.seat;
    update public.play_seat s set code = null, left_at = coalesce(s.left_at, now()) where s.play_id = new.play_id and s.seat = new.seat;
    perform public.play_care(new.play_id);
  end if;
  return null;
end $$;
drop trigger if exists play_gone on public.play_seat;
create trigger play_gone after update of user_id on public.play_seat for each row when (old.user_id is not null and new.user_id is null) execute function public.play_gone();

-- ---------- what the page calls ----------
-- all my games: the open ones and the newest finished ones. Clears away every unfinished game that nobody opened for 90 days, also of people who never come back
create or replace function public.play_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); r record;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- a chair whose link you ended somewhere else ("end my old links") waits for nobody
  for r in select s.play_id, s.seat from public.play p join public.play_seat s on s.play_id = p.id join public.circle_invites i on i.code = s.code where p.maker_id = u and s.user_id is null and s.left_at is null and i.ended_at is not null loop
    update public.play_seat s set code = null, left_at = now() where s.play_id = r.play_id and s.seat = r.seat; perform public.play_care(r.play_id);
  end loop;
  delete from public.play p where p.done_at is null and p.at < now() - interval '90 days' and not exists (select 1 from public.play_seat s where s.play_id = p.id and s.seen_at > now() - interval '90 days');
  return jsonb_build_object('now', now(), 'games', coalesce((select jsonb_agg(public.play_json(q.id, u) order by q.at desc) from (
    select p.id, p.at, row_number() over (partition by p.done_at is null order by p.at desc) k, p.done_at from public.play p join public.play_seat s on s.play_id = p.id where s.user_id = u and s.left_at is null and s.away_at is null) q
    where q.k <= case when q.done_at is null then 40 else 60 end), '[]'::jsonb));
end $$;
create or replace function public.play_one(g uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', now(), 'game', public.play_json(g, (select auth.uid()))) $$;

-- a new game. seats: [{"me":1},{"id":"…"},{"name":"Leo"},{"ember":1}], the place in the list is the chair. owner: for each part the chair, or -1 for everyone. The same id sent twice makes one game
create or replace function public.play_start(g uuid, pic text, shape text, n int, sd int, secret boolean, word text, seats jsonb, owner int[], cut int default 1) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x jsonb; i int := 0; k int := jsonb_array_length(seats); h uuid; c text; seen boolean := false; t timestamptz;
begin
  if u is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.play p where p.id = g) then
    if public.play_mine(g) is null then raise exception 'bad id'; end if;
    return public.play_one(g);
  end if;
  if k not between 2 and 6 or cardinality(owner) <> play_start.n / 24 or k > play_start.n / 24 then raise exception 'bad seats'; end if;
  perform 1 from public.circle_me m where m.user_id = u for update;
  if (select count(*) from public.play p where p.maker_id = u and p.done_at is null) >= 6 then raise exception 'six games'; end if;
  if (select count(*) from public.play p where p.maker_id = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.play (id, maker_id, pic, shape, n, sd, cut, secret, word) values (g, u, play_start.pic, play_start.shape, play_start.n, play_start.sd, play_start.cut, coalesce(play_start.secret, false), play_start.word);
  for x in select * from jsonb_array_elements(seats) loop
    if x ? 'me' then
      if seen then raise exception 'bad seats'; end if; seen := true;
      insert into public.play_seat (play_id, seat, user_id, joined_at, seen_at) values (g, i, u, now(), now());
    elsif x ? 'ember' then insert into public.play_seat (play_id, seat, ember, joined_at) values (g, i, true, now());
    elsif x ? 'id' then
      h := (x ->> 'id')::uuid;
      if not public.cir_linked(u, h) then raise exception 'not your friend'; end if;
      insert into public.play_seat (play_id, seat, user_id) values (g, i, h);
    else
      -- a friend who is not here yet: a link of their own. It is a little older than the invite for everybody, so that one never becomes this one
      if (select count(*) from public.circle_invites v where v.maker_id = u and v.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
      c := public.cir_plain(u); select v.created_at into t from public.circle_invites v where v.code = c;
      c := public.cir_code();
      insert into public.circle_invites (code, maker_id, created_at) values (c, u, t - interval '1 microsecond');
      insert into public.play_seat (play_id, seat, name, code) values (g, i, public.cir_name(x ->> 'name'), c);
    end if;
    i := i + 1;
  end loop;
  if not seen then raise exception 'bad seats'; end if;
  insert into public.play_part (play_id, part, seat) select g, (o.nr - 1)::smallint, case when o.s between 0 and k - 1 then o.s::smallint end from unnest(owner) with ordinality o(s, nr);
  return public.play_one(g);
end $$;

-- pieces I laid. It only ever adds, so an old page or two people at once can't take anything away. chair: Ember's, when she laid them
create or replace function public.play_lay(g uuid, part int, laid int, chair int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s smallint := public.play_mine(g); b smallint; o int;
begin
  if s is null then raise exception 'no seat'; end if;
  b := s;
  if chair is not null and chair <> s then
    if not exists (select 1 from public.play_seat x where x.play_id = g and x.seat = chair and x.ember) then raise exception 'not your chair'; end if;
    b := chair;
  end if;
  perform 1 from public.play p where p.id = g for update;
  select x.laid into o from public.play_part x where x.play_id = g and x.part = play_lay.part;
  if o is null then raise exception 'no such part'; end if;
  if (o | play_lay.laid) <> o then
    update public.play_part x set laid = o | play_lay.laid, at = now(), by_seat = b where x.play_id = g and x.part = play_lay.part;
    update public.play p set at = now(), done_at = case when p.done_at is null and not exists (select 1 from public.play_part x where x.play_id = g and x.laid < 16777215) then now() else p.done_at end where p.id = g;
  end if;
  update public.play_seat x set joined_at = coalesce(x.joined_at, now()) where x.play_id = g and x.seat = s;
  return public.play_one(g);
end $$;
-- a part that is for everyone, or that nobody touched for seven days, becomes mine
create or replace function public.play_take(g uuid, part int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.play_mine(g); x public.play_part; o timestamptz;
begin
  if s is null then raise exception 'no seat'; end if;
  select * into x from public.play_part y where y.play_id = g and y.part = play_take.part for update;
  if x.play_id is null then raise exception 'no such part'; end if;
  if x.seat is distinct from s then
    if x.seat is not null and not exists (select 1 from public.play_seat y where y.play_id = g and y.seat = x.seat and y.ember) then
      -- when did that person last lay a piece here, anywhere in this game? Never: count from the start
      select greatest(p.began_at, coalesce((select max(y.at) from public.play_part y where y.play_id = g and y.by_seat = x.seat), p.began_at)) into o from public.play p where p.id = g;
      if o > now() - interval '7 days' then raise exception 'not free'; end if;
    end if;
    update public.play_part y set seat = s where y.play_id = g and y.part = play_take.part;
    update public.play_seat y set joined_at = coalesce(y.joined_at, now()) where y.play_id = g and y.seat = s;
  end if;
  return public.play_one(g);
end $$;
-- I looked: these pieces lay there
create or replace function public.play_seen(g uuid, saw int[]) returns void language sql security definer set search_path = '' as $$
  update public.play_seat s set seen_at = now(), saw = (select array_agg(coalesce(q.v, 0) & 16777215 order by q.k) from unnest(play_seen.saw[1:6]) with ordinality q(v, k))
   where s.play_id = g and s.user_id = (select auth.uid()) and s.left_at is null $$;
-- one slip of paper. Empty words take it away
create or replace function public.play_say(g uuid, body text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare b text := left(btrim(regexp_replace(coalesce(play_say.body, ''), '\s+', ' ', 'g')), 80);
begin
  if public.play_mine(g) is null then raise exception 'no seat'; end if;
  if b = '' then delete from public.play_line l where l.play_id = g and l.user_id = auth.uid();
  else
    insert into public.play_line as l (play_id, user_id, body) values (g, auth.uid(), b) on conflict (play_id, user_id) do update set body = excluded.body, at = now();
    update public.play p set at = now() where p.id = g;
    update public.play_seat x set joined_at = coalesce(x.joined_at, now()) where x.play_id = g and x.user_id = auth.uid();
  end if;
  return public.play_one(g);
end $$;
-- I think I know what it is. known: until when this page had news from the others. Who guessed right in the same moment, without a chance to know, gets the ribbon too
create or replace function public.play_try(g uuid, word text, known timestamptz default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); w text; ok boolean; f timestamptz;
begin
  if public.play_mine(g) is null then raise exception 'no seat'; end if;
  select p.word into w from public.play p where p.id = g and p.secret for update;
  if w is null then raise exception 'no secret'; end if;
  ok := w = play_try.word;
  insert into public.play_guess as q (play_id, user_id, words) values (g, u, array[left(play_try.word, 30)]) on conflict (play_id, user_id) do update set words = case when q.right_at is null and not (q.words @> excluded.words) and cardinality(q.words) < 12 then q.words || excluded.words else q.words end;
  if ok then
    select min(q.right_at) into f from public.play_guess q where q.play_id = g and q.right_at is not null;
    update public.play_guess q set right_at = now(), first = f is null or (known is not null and known < f and f > now() - interval '1 day') where q.play_id = g and q.user_id = u and q.right_at is null;
    update public.play p set at = now() where p.id = g;
  end if;
  update public.play_seat x set joined_at = coalesce(x.joined_at, now()) where x.play_id = g and x.user_id = u;
  return public.play_one(g);
end $$;
create or replace function public.play_leave(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  -- a finished puzzle: it goes off your table only. Your name stays on the picture your friends have. The last one takes it along
  if exists (select 1 from public.play p where p.id = g and p.done_at is not null) then
    update public.play_seat s set away_at = now(), hung = false where s.play_id = g and s.user_id = auth.uid() and s.left_at is null and s.away_at is null;
    if found then perform public.play_care(g); end if;
    return;
  end if;
  update public.play_seat s set left_at = now() where s.play_id = g and s.user_id = auth.uid() and s.left_at is null;
  if not found then return; end if;
  delete from public.play_line l where l.play_id = g and l.user_id = auth.uid();
  -- the chairs that wait for somebody by a link go with the person who sent it
  if exists (select 1 from public.play p where p.id = g and p.maker_id = auth.uid()) then
    update public.play_seat s set code = null, left_at = now() where s.play_id = g and s.user_id is null and not s.ember and s.left_at is null;
    update public.play p set maker_id = (select x.user_id from public.play_seat x where x.play_id = g and x.user_id is not null and x.left_at is null order by x.seat limit 1) where p.id = g;
  end if;
  perform public.play_care(g);
end $$;
create or replace function public.play_hang(g uuid, up boolean) returns void language sql security definer set search_path = '' as $$
  update public.play_seat s set hung = up where s.play_id = g and s.user_id = (select auth.uid()) and s.left_at is null and s.away_at is null $$;
-- the chair you sent a link for is free again, and the link ends
create or replace function public.play_back(g uuid, chair int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if not exists (select 1 from public.play p where p.id = g and p.maker_id = auth.uid()) then raise exception 'not your game'; end if;
  select s.code into c from public.play_seat s where s.play_id = g and s.seat = chair and s.user_id is null and s.code is not null;
  if c is not null then
    update public.circle_invites i set ended_at = now() where i.code = c and i.maker_id = auth.uid();
    update public.play_seat s set code = null, left_at = now() where s.play_id = g and s.seat = chair;
    perform public.play_care(g);
  end if;
  return public.play_one(g);
end $$;

-- ---------- a friend with the link ----------
-- before they sign in: who asks, and the puzzle as it lies there. No names except the one who sent the link
create or replace function public.play_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'pic', p.pic, 'o', p.shape, 'n', p.n, 'sd', p.sd, 'cut', p.cut, 'secret', p.secret, 'word', p.word, 'began', p.began_at, 'at', p.at, 'from', m.name, 'to', s.name, 'seat', s.seat, 'people', (select count(*) from public.play_seat x where x.play_id = p.id and x.left_at is null),
     'parts', (select jsonb_agg(jsonb_build_object('s', x.seat, 'l', x.laid, 'at', x.at, 'by', x.by_seat) order by x.part) from public.play_part x where x.play_id = p.id))
    from public.play_seat s join public.play p on p.id = s.play_id join public.circle_invites i on i.code = s.code and i.ended_at is null join public.circle_me m on m.user_id = p.maker_id
   where s.code = play_peek.code and s.user_id is null and s.left_at is null and p.done_at is null $$;
-- after join_invite: they sit down. The first one who comes with the link gets the chair
create or replace function public.play_sit(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); s public.play_seat; k uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select * into s from public.play_seat x where x.code = play_sit.code for update;
  if s.play_id is null then return null; end if;
  if s.user_id = u then return public.play_one(s.play_id); end if;
  select p.maker_id into k from public.play p where p.id = s.play_id;
  if s.user_id is not null or s.left_at is not null or k = u or not public.cir_linked(k, u) or public.play_mine(s.play_id) is not null then return null; end if;
  update public.play_seat x set user_id = u, name = null, joined_at = now() where x.play_id = s.play_id and x.seat = s.seat;
  update public.play p set at = now() where p.id = s.play_id;
  return public.play_one(s.play_id);
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'play\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('play_all','play_one','play_start','play_lay','play_take','play_seen','play_say','play_try','play_leave','play_hang','play_back','play_sit') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname = 'play_peek' then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;

select (select count(*) from public.play) games, (select count(*) from public.circle_me) people, (select count(*) from public.circle_people) pairs, (select count(*) from public.moments) notes;
