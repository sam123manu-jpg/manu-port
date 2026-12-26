-- migrate-20-play.sql and migrate-20-draw.sql in one file, for the test kit (gate/kitfix.sh). On the real database migrate-20-hang.sql follows once
-- Happember: games menu and leaving a game, the puzzle half (26 Dec 2026). NOT RUN on the real database yet.
-- Builds on migrate-11. Adds two columns and six functions, and makes seven functions of migrate-11 new. No row goes away. The page that is live now goes on working with it. Safe to run twice. Way back: undo-20-play.sql
begin;
set local lock_timeout = '4s';

-- who BEGAN a game. It never changes, so a game you took over from somebody who left takes no place of yours
alter table public.play add column if not exists began_by uuid references auth.users(id) on delete set null;
update public.play p set began_by = p.maker_id where p.began_by is null and p.maker_id is not null;
create index if not exists play_began on public.play (began_by) where done_at is null;
-- Ember lends a hand in the part of somebody who is away. The part stays theirs, and when they lay here again she stops
alter table public.play_part add column if not exists help boolean not null default false;

-- ---------- small helpers, not callable from outside ----------
-- the places somebody has taken: games they began, not finished, with one more person in them (or a link that waits for one). Games with Ember alone take none
create or replace function public.play_places(u uuid) returns integer language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.play p where p.began_by = u and p.done_at is null
     and exists (select 1 from public.play_seat a where a.play_id = p.id and a.user_id = u and a.left_at is null)
     and exists (select 1 from public.play_seat b where b.play_id = p.id and b.left_at is null and not b.ember and b.user_id is distinct from u and (b.user_id is not null or b.code is not null)) $$;
-- a chair for one more. All six numbers used: a chair that somebody left goes, and what they laid stays without a name
create or replace function public.play_chair(g uuid) returns smallint language plpgsql security definer set search_path = '' as $$
declare e smallint;
begin
  select min(q.i)::smallint into e from generate_series(0, 5) q(i) where not exists (select 1 from public.play_seat s where s.play_id = g and s.seat = q.i);
  if e is null then
    select s.seat into e from public.play_seat s where s.play_id = g and s.left_at is not null and not s.ember order by s.user_id is not null, s.left_at limit 1;
    if e is not null then
      update public.play_part x set by_seat = null where x.play_id = g and x.by_seat = e;
      delete from public.play_seat s where s.play_id = g and s.seat = e;
    end if;
  end if;
  return e;
end $$;
-- Ember sits down, or sits here already
create or replace function public.play_ember(g uuid) returns smallint language plpgsql security definer set search_path = '' as $$
declare e smallint;
begin
  select s.seat into e from public.play_seat s where s.play_id = g and s.ember order by s.left_at is not null, s.seat limit 1;
  if e is not null then update public.play_seat s set left_at = null where s.play_id = g and s.seat = e and s.left_at is not null; return e; end if;
  e := public.play_chair(g);
  if e is not null then insert into public.play_seat (play_id, seat, ember, joined_at) values (g, e, true, now()); end if;
  return e;
end $$;
-- one game as this person may see it. As in migrate-11, and three things more: own (you began it), left (when somebody gave up their place, only for people), h (Ember helps in this part)
create or replace function public.play_json(g uuid, u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'pic', p.pic, 'o', p.shape, 'n', p.n, 'sd', p.sd, 'cut', p.cut, 'secret', p.secret, 'word', p.word, 'mine', p.maker_id = u, 'own', p.began_by = u, 'began', p.began_at, 'at', p.at, 'done', p.done_at,
    'seen', me.seen_at, 'saw', to_jsonb(me.saw), 'hung', me.hung, 'joined', me.joined_at is not null,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end, 'ember', case when s.ember then true end,
                 'maker', case when s.user_id = p.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.ember then null when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and p.maker_id = u then s.code end,
                 'here', case when s.joined_at is not null or s.ember then true end,
                 'left', case when s.user_id is not null then s.left_at end,
                 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end)) order by s.seat)
               from public.play_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.play_id = p.id),
    'parts', (select jsonb_agg(jsonb_build_object('s', x.seat, 'l', x.laid, 'at', x.at, 'by', x.by_seat) || case when x.help then '{"h":true}'::jsonb else '{}'::jsonb end order by x.part) from public.play_part x where x.play_id = p.id),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', s.seat, 'body', l.body, 'at', l.at) order by l.at) from public.play_line l join public.play_seat s on s.play_id = l.play_id and s.user_id = l.user_id and s.left_at is null where l.play_id = p.id), '[]'::jsonb),
    'guess', coalesce((select jsonb_agg(jsonb_build_object('s', s.seat, 'right', q.right_at is not null, 'first', q.first, 'at', q.right_at,
                 -- what the others guessed shows only when you know it yourself, or when the puzzle is finished
                 'words', case when q.user_id = u or p.done_at is not null or exists (select 1 from public.play_guess z where z.play_id = p.id and z.user_id = u and z.right_at is not null) then to_jsonb(q.words) end) order by q.right_at nulls last)
               from public.play_guess q join public.play_seat s on s.play_id = q.play_id and s.user_id = q.user_id where q.play_id = p.id), '[]'::jsonb))
  from public.play p join public.play_seat me on me.play_id = p.id and me.user_id = u and me.left_at is null and me.away_at is null where p.id = g $$;
-- somebody goes: their parts are for everyone. Nobody left: the game goes too. Only one person left: Ember takes the empty chair
create or replace function public.play_care(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare k integer; e smallint; had boolean;
begin
  select count(*) into k from public.play_seat s where s.play_id = g and s.left_at is null and s.away_at is null and s.user_id is not null;
  if k = 0 then delete from public.play p where p.id = g; return; end if;
  update public.play_part x set seat = null from public.play_seat s where x.play_id = g and s.play_id = g and s.seat = x.seat and (s.left_at is not null or (s.user_id is null and not s.ember and s.code is null));
  if exists (select 1 from public.play p where p.id = g and p.done_at is not null) then return; end if;
  had := exists (select 1 from public.play_seat s where s.play_id = g and s.left_at is null and s.ember);
  if k = 1 and not had and not exists (select 1 from public.play_seat s where s.play_id = g and s.left_at is null and s.code is not null and s.user_id is null) then
    e := public.play_ember(g);
    if e is not null then update public.play_part x set seat = e, help = false where x.play_id = g and x.seat is null and x.laid < 16777215; end if;
  elsif had then
    -- she helped in a part, and its owner went: then it is hers
    update public.play_part x set seat = (select min(s.seat) from public.play_seat s where s.play_id = g and s.left_at is null and s.ember), help = false where x.play_id = g and x.seat is null and x.help;
  end if;
end $$;
-- an own copy with Ember. What lies there stays, only my own pieces keep a name
create or replace function public.play_copy(g uuid, goes uuid, c uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s smallint; e smallint;   -- e: Ember's chair, only while the puzzle is not finished
begin
  select x.seat into s from public.play_seat x where x.play_id = g and x.user_id = goes and x.left_at is null;
  if s is null then return; end if;
  if exists (select 1 from public.play p where p.id = g and p.done_at is null) then e := case when s = 0 then 1 else 0 end; end if;
  insert into public.play (id, kind, maker_id, began_by, pic, shape, n, sd, cut, secret, word, began_at, at, done_at) select c, p.kind, goes, goes, p.pic, p.shape, p.n, p.sd, p.cut, p.secret, p.word, p.began_at, p.at, p.done_at from public.play p where p.id = g;
  insert into public.play_seat (play_id, seat, user_id, joined_at, seen_at, saw, hung) select c, s, goes, x.joined_at, x.seen_at, x.saw, x.hung from public.play_seat x where x.play_id = g and x.seat = s;
  if e is not null then insert into public.play_seat (play_id, seat, ember, joined_at) values (c, e, true, now()); end if;
  insert into public.play_part (play_id, part, seat, laid, at, by_seat) select c, x.part, case when x.seat = s then s else e end, x.laid, x.at, case when x.by_seat = s then s end from public.play_part x where x.play_id = g;
  insert into public.play_guess (play_id, user_id, words, right_at, first) select c, goes, x.words, x.right_at, x.first from public.play_guess x where x.play_id = g and x.user_id = goes;
end $$;
-- two people who don't know each other any more: "goes" gets an own copy with Ember, the others go on. What lies there stays. Nobody is told
create or replace function public.play_split(g uuid, goes uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s smallint;
begin
  select x.seat into s from public.play_seat x where x.play_id = g and x.user_id = goes and x.left_at is null for update;
  if s is null then return; end if;
  -- a game they never sat down at, or put away, just goes
  if exists (select 1 from public.play_seat x where x.play_id = g and x.user_id = goes and x.away_at is null and (x.joined_at is not null or x.hung)) then perform public.play_copy(g, goes, gen_random_uuid()); end if;
  delete from public.play_line l where l.play_id = g and l.user_id = goes;
  delete from public.play_guess l where l.play_id = g and l.user_id = goes;
  delete from public.play_seat x where x.play_id = g and x.seat = s;
  update public.play_part x set seat = null where x.play_id = g and x.seat = s;
  update public.play_part x set by_seat = null where x.play_id = g and x.by_seat = s;
  if (select p.maker_id from public.play p where p.id = g) = goes then update public.play p set maker_id = (select x.user_id from public.play_seat x where x.play_id = g and x.user_id is not null and x.left_at is null order by x.seat limit 1) where p.id = g; end if;
  perform public.play_care(g);
end $$;

-- ---------- what the page calls ----------
-- a new game. As in migrate-11, only the count of places is new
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
  -- six places for games with friends. With Ember as many as you like, up to thirty of all kinds
  if exists (select 1 from jsonb_array_elements(seats) q(v) where not (q.v ? 'me') and not (q.v ? 'ember')) and public.play_places(u) >= 6 then raise exception 'six games'; end if;
  if (select count(*) from public.play p where p.maker_id = u and p.done_at is null) >= 30 then raise exception 'six games'; end if;
  if (select count(*) from public.play p where p.maker_id = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.play (id, maker_id, began_by, pic, shape, n, sd, cut, secret, word) values (g, u, u, play_start.pic, play_start.shape, play_start.n, play_start.sd, play_start.cut, coalesce(play_start.secret, false), play_start.word);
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
-- pieces I laid. As in migrate-11; new: whoever lays in their own part again needs no help there any more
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
    update public.play_part x set laid = o | play_lay.laid, at = now(), by_seat = b, help = x.help and x.seat is distinct from b where x.play_id = g and x.part = play_lay.part;
    update public.play p set at = now(), done_at = case when p.done_at is null and not exists (select 1 from public.play_part x where x.play_id = g and x.laid < 16777215) then now() else p.done_at end where p.id = g;
  end if;
  update public.play_seat x set joined_at = coalesce(x.joined_at, now()) where x.play_id = g and x.seat = s;
  return public.play_one(g);
end $$;
-- a friend began a game with me, and I say yes
create or replace function public.play_yes(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update public.play_seat s set joined_at = now() where s.play_id = g and s.user_id = auth.uid() and s.left_at is null and s.joined_at is null;
  return public.play_one(g);
end $$;
-- Ember helps in the part of somebody who is away, on any day. A part for everyone becomes hers. The others go on as before
create or replace function public.play_help(g uuid, part int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.play_mine(g); e smallint; o smallint;
begin
  if s is null then raise exception 'no seat'; end if;
  perform 1 from public.play p where p.id = g and p.done_at is null for update;
  if not found then return public.play_one(g); end if;
  if not exists (select 1 from public.play_part x where x.play_id = g and x.part = play_help.part) then raise exception 'no such part'; end if;
  e := public.play_ember(g);
  if e is null then raise exception 'no chair'; end if;
  select x.seat into o from public.play_part x where x.play_id = g and x.part = play_help.part;
  if o is null then update public.play_part x set seat = e where x.play_id = g and x.part = play_help.part;
  elsif o <> e then update public.play_part x set help = true where x.play_id = g and x.seat = o and x.laid < 16777215;
  end if;
  update public.play_seat x set joined_at = coalesce(x.joined_at, now()) where x.play_id = g and x.seat = s;
  return public.play_one(g);
end $$;
-- a free place goes to somebody else. who: {"id":"…"} a friend, or {"name":"Leo"} somebody who still has to come by a link. parts: which ones, or none = every part without a person, and if there is no such part, those of friends who never came.
-- Free is: for everyone, Ember's, or of somebody who never came. Only the person who looks after the game can do it
create or replace function public.play_add(g uuid, who jsonb, parts int[] default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); h uuid; s smallint; c text; t timestamptz; r record; n int; mine boolean; free smallint[];
begin
  if u is null then raise exception 'sign in first'; end if;
  perform 1 from public.circle_me m where m.user_id = u for update;
  select p.began_by = u into mine from public.play p where p.id = g and p.maker_id = u and p.done_at is null for update;
  if not found or public.play_mine(g) is null then raise exception 'not your game'; end if;
  -- the parts that are free
  select array_agg(x.part) into free from public.play_part x left join public.play_seat y on y.play_id = g and y.seat = x.seat
   where x.play_id = g and x.laid < 16777215 and case when play_add.parts is null then y.seat is null or y.ember else x.part = any (play_add.parts) and (y.seat is null or y.ember or y.joined_at is null) end;
  if free is null and play_add.parts is null then
    select array_agg(x.part) into free from public.play_part x join public.play_seat y on y.play_id = g and y.seat = x.seat where x.play_id = g and x.laid < 16777215 and y.joined_at is null and not y.ember;
  end if;
  if free is null or (play_add.parts is not null and cardinality(free) <> (select count(distinct q) from unnest(play_add.parts) q)) then raise exception 'not free'; end if;
  if who ? 'id' then
    h := (who ->> 'id')::uuid;
    if h = u or not public.cir_linked(u, h) then raise exception 'not your friend'; end if;
  elsif public.cir_name(who ->> 'name') is null then raise exception 'no name';
  end if;
  if coalesce(mine, false) and public.play_places(u) >= 6 and not exists (select 1 from public.play_seat y where y.play_id = g and y.left_at is null and not y.ember and y.user_id is distinct from u and (y.user_id is not null or y.code is not null)) then raise exception 'six games'; end if;
  -- whoever sat there and never came: their place closes, and nobody reads that they left. (The friend who gets it now may be one of them)
  for r in select distinct y.seat, y.user_id from public.play_part x join public.play_seat y on y.play_id = g and y.seat = x.seat where x.play_id = g and x.part = any (free) and not y.ember and y.joined_at is null and (h is null or y.user_id is distinct from h) loop
    if r.user_id is null then update public.play_seat y set code = null, left_at = now() where y.play_id = g and y.seat = r.seat;
    else delete from public.play_seat y where y.play_id = g and y.seat = r.seat; end if;
    update public.play_part x set seat = null where x.play_id = g and x.seat = r.seat;
  end loop;
  if h is not null then
    select y.seat into s from public.play_seat y where y.play_id = g and y.user_id = h;
    if s is not null then update public.play_seat y set left_at = null, away_at = null, joined_at = null, seen_at = null, saw = '{}' where y.play_id = g and y.seat = s and y.left_at is not null;
    else
      s := public.play_chair(g);
      if s is null then raise exception 'no chair'; end if;
      insert into public.play_seat (play_id, seat, user_id) values (g, s, h);
    end if;
  else
    if (select count(*) from public.circle_invites v where v.maker_id = u and v.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
    s := public.play_chair(g);
    if s is null then raise exception 'no chair'; end if;
    c := public.cir_plain(u); select v.created_at into t from public.circle_invites v where v.code = c;
    c := public.cir_code();
    insert into public.circle_invites (code, maker_id, created_at) values (c, u, t - interval '1 microsecond');
    insert into public.play_seat (play_id, seat, name, code) values (g, s, public.cir_name(who ->> 'name'), c);
  end if;
  update public.play_part x set seat = s, help = false where x.play_id = g and x.part = any (free);
  -- Ember has no part left: she gets up
  update public.play_seat y set left_at = now() where y.play_id = g and y.ember and y.left_at is null and not exists (select 1 from public.play_part x where x.play_id = g and (x.seat = y.seat or x.help));
  update public.play p set at = now() where p.id = g;
  return public.play_one(g);
end $$;
-- I leave. copy: a number for my own copy with Ember, when I want to go on without the others
drop function if exists public.play_leave(uuid);
create or replace function public.play_leave(g uuid, copy uuid default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sign in first'; end if;
  -- the answer got lost on the way and the page asks again
  if copy is not null and exists (select 1 from public.play p where p.id = copy) then
    if public.play_mine(copy) is null then raise exception 'bad id'; end if;
    return public.play_one(copy);
  end if;
  perform 1 from public.play p where p.id = g for update;
  -- a finished puzzle: it goes off your table only. Your name stays on the picture your friends have. The last one takes it along
  if exists (select 1 from public.play p where p.id = g and p.done_at is not null) then
    update public.play_seat s set away_at = now(), hung = false where s.play_id = g and s.user_id = u and s.left_at is null and s.away_at is null;
    if found then perform public.play_care(g); end if;
    return null;
  end if;
  if public.play_mine(g) is null then return null; end if;
  if copy is not null then
    perform public.play_copy(g, u, copy);
    update public.play p set at = now() where p.id = copy;
    update public.play_seat s set joined_at = coalesce(s.joined_at, now()) where s.play_id = copy and s.user_id = u;
  end if;
  update public.play_seat s set left_at = now() where s.play_id = g and s.user_id = u and s.left_at is null;
  delete from public.play_line l where l.play_id = g and l.user_id = u;
  -- the chairs that wait for somebody by a link go with the person who sent it
  if exists (select 1 from public.play p where p.id = g and p.maker_id = u) then
    update public.play_seat s set code = null, left_at = now() where s.play_id = g and s.user_id is null and not s.ember and s.left_at is null;
    update public.play p set maker_id = (select x.user_id from public.play_seat x where x.play_id = g and x.user_id is not null and x.left_at is null order by x.joined_at is null, x.seat limit 1) where p.id = g;
  end if;
  -- nobody of the others ever came: there is nothing they could go on with
  if not exists (select 1 from public.play_seat s where s.play_id = g and s.user_id is not null and s.left_at is null and s.joined_at is not null) then delete from public.play p where p.id = g;
  else
    update public.play p set at = now() where p.id = g;
    perform public.play_care(g);
  end if;
  return case when copy is not null then public.play_one(copy) end;
end $$;
-- every finished game, the newest first, two hundred at a time. Light: enough for its small picture, for the month and to find it. before: go on after this one
create or replace function public.play_past(before timestamptz default null) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', now(), 'more', count(*) > 200, 'games', coalesce(jsonb_agg(q.j order by q.done_at desc) filter (where q.k <= 200), '[]'::jsonb)) from (
    select p.done_at, row_number() over (order by p.done_at desc) k, jsonb_build_object('id', p.id, 'pic', p.pic, 'o', p.shape, 'n', p.n, 'sd', p.sd, 'cut', p.cut, 'word', p.word, 'done', p.done_at, 'hung', me.hung,
       'who', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('ember', case when s.ember then true end, 'id', case when c.person_id is not null then s.user_id end, 'name', case when s.ember then null when c.person_id is not null then coalesce(c.nick, n.name) else n.name end)) order by s.seat)
                from public.play_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = me.user_id and c.person_id = s.user_id
               where s.play_id = p.id and s.user_id is distinct from me.user_id and s.left_at is null and (s.ember or s.joined_at is not null and s.user_id is not null)), '[]'::jsonb),
       'say', coalesce((select jsonb_agg(l.body order by l.at) from public.play_line l join public.play_seat s on s.play_id = l.play_id and s.user_id = l.user_id and s.left_at is null where l.play_id = p.id), '[]'::jsonb)) j
      from public.play p join public.play_seat me on me.play_id = p.id where me.user_id = (select auth.uid()) and me.left_at is null and me.away_at is null and p.done_at is not null and (before is null or p.done_at < before)
     order by p.done_at desc limit 201) q $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'play\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('play_all','play_one','play_start','play_lay','play_take','play_seen','play_say','play_try','play_leave','play_hang','play_back','play_sit','play_yes','play_help','play_add','play_past') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname = 'play_peek' then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
-- Happember: the drawing games for the new games menu (26 Dec 2026). Runs after migrate-15.sql, inside the one migrate-20.sql. Safe to run twice.
-- New: Ember draws a missing part at any time, and the friend can still draw it later. A free part can go to somebody else.
-- "Play" the first time. A place counts only for a game you began that still has another person in it. Every finished drawing stays and can be loaded.
begin;
alter table public.draw_game add column if not exists began_by uuid references auth.users(id) on delete set null;   -- who began it. Never changes, also when the one who owns it leaves
update public.draw_game set began_by = maker_id where began_by is null;
alter table public.draw_part add column if not exists was smallint;   -- Ember drew it, but it was the part of this seat: they can still draw it
alter table public.draw_part add column if not exists late jsonb check (public.draw_ok(late, 64000));   -- what they had begun on it
create index if not exists draw_game_began on public.draw_game (began_by, began_at desc);

-- the part that Ember drew while it was mine. After 90 days it stays as it is
create or replace function public.draw_late(g uuid, s smallint) returns smallint language sql stable security definer set search_path = '' as $$
  select x.part from public.draw_part x where x.game_id = g and x.was = s and x.done and not x.gone and x.at > now() - interval '90 days' order by x.part limit 1 $$;
-- one game as this person may see it. everything = with all lines they may see; without it only what they need to draw on.
-- paper: nobody sees a part of somebody else before the last part is in. Only one finger along the fold and the colours, and only next to a part that is theirs or free.
-- lp = Ember drew my part: for me the paper is not open yet, until I draw it or look (draw_look)
create or replace function public.draw_json(g uuid, u uuid, everything boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (select p.*, me.seat me, me.seen_at, me.hung, me.joined_at, p.maker_id = u mine, l.lp, case when l.lp is null then p.done_at end open_at,
      p.kind = 'paper' or p.maker_id = u or q.over_at is not null knows, case when p.kind = 'paper' or p.maker_id = u then case when l.lp is null then p.done_at end else q.over_at end fin,
      l.lp is not null or exists (select 1 from public.draw_part x where x.game_id = p.id and x.by_seat = me.seat) drew
    from public.draw_game p join public.draw_seat me on me.game_id = p.id and me.user_id = u and me.left_at is null and me.away_at is null
      cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, me.seat) end lp) l
      left join lateral (select coalesce(q.right_at, q.gave_at) over_at from public.draw_guess q where q.game_id = p.id and q.seat = me.seat) q on true where p.id = g)
  select jsonb_build_object('id', z.id, 'kind', z.kind, 'pic', z.pic, 'n', z.n, 'sd', z.sd, 'opts', to_jsonb(z.opts), 'word', case when z.knows then z.word end, 'mine', z.mine, 'begun', z.began_by is not distinct from u, 'began', z.began_at, 'at', z.at, 'done', z.open_at, 'fin', z.fin, 'late', z.lp is not null,
    'seen', z.seen_at, 'joined', z.joined_at is not null, 'hung', z.hung, 'title', case when z.lp is null then z.title end, 'tby', case when z.lp is null then z.title_seat end, 'free', z.free, 'code', case when z.mine then z.code end,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end, 'ember', case when s.ember then true end,
                 'maker', case when s.user_id = z.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.ember then null when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and z.mine then s.code end,
                 'here', case when s.joined_at is not null or s.ember then true end,
                 'left', case when s.left_at is not null and c.person_id is not null then s.left_at end,
                 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end)) order by s.seat)
               from public.draw_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.game_id = z.id),
    'parts', (select jsonb_agg(case when x.part = z.lp then jsonb_build_object('s', z.me, 'by', null, 'at', null, 'done', false, 'gone', false, 'ink', x.late, 'strip', null, 'cols', null)
                 else jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'was', x.was,
                 'on', not x.done and x.ink is not null and x.seat is distinct from z.me,
                 'ink', case when x.gone then null when not x.done then case when x.seat = z.me then x.ink end when everything and (z.kind = 'guess' or z.open_at is not null or x.by_seat = z.me) then x.ink end,
                 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) end order by x.part)
               from public.draw_part x cross join lateral (select z.kind = 'paper' and z.open_at is null and x.done and exists (select 1 from public.draw_part o where o.game_id = z.id and abs(o.part - x.part) = 1 and (o.part = z.lp or not o.done and (o.seat = z.me or o.seat is null and not z.drew))) near) y where x.game_id = z.id),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', l.seat, 'body', l.body, 'at', l.at) order by l.at) from public.draw_line l join public.draw_seat s on s.game_id = l.game_id and s.seat = l.seat and s.left_at is null and s.user_id is not null where l.game_id = z.id), '[]'::jsonb),
    'guess', coalesce((select jsonb_agg(jsonb_build_object('s', q.seat, 'step', q.step, 'right', q.right_at is not null, 'gave', q.gave_at is not null, 'at', coalesce(q.right_at, q.gave_at), 'words', q.words) order by q.right_at nulls last)
               from public.draw_guess q join public.draw_seat s on s.game_id = q.game_id and s.seat = q.seat and s.left_at is null where q.game_id = z.id and (z.knows or q.seat = z.me)), '[]'::jsonb))
  from z $$;
-- somebody goes: the part they did not draw is free, and what Ember drew for them stays hers. Nobody left: the game goes too. Everybody who was asked has guessed: done
create or replace function public.draw_care(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.draw_seat s where s.game_id = g and s.left_at is null and s.away_at is null and s.user_id is not null) then delete from public.draw_game p where p.id = g; return; end if;
  update public.draw_part x set seat = null, ink = null from public.draw_seat s where x.game_id = g and not x.done and s.game_id = g and s.seat = x.seat and (s.left_at is not null or (s.user_id is null and not s.ember and s.code is null));
  update public.draw_part x set was = null, late = null where x.game_id = g and x.was is not null and not exists (select 1 from public.draw_seat s where s.game_id = g and s.seat = x.was and s.left_at is null and s.away_at is null and (s.user_id is not null or s.code is not null));
  update public.draw_game p set done_at = now() where p.id = g and p.done_at is null and p.kind = 'paper' and not exists (select 1 from public.draw_part x where x.game_id = g and not x.done);
  update public.draw_game p set done_at = now() where p.id = g and p.done_at is null and p.kind = 'guess' and p.free = 0 and not exists (select 1 from public.draw_seat s where s.game_id = g and s.user_id is distinct from p.maker_id and s.left_at is null and s.away_at is null and (s.user_id is not null or s.code is not null)
     and not exists (select 1 from public.draw_guess q where q.game_id = g and q.seat = s.seat and (q.right_at is not null or q.gave_at is not null)));
end $$;
-- the one who owns it is gone: the next one who sits there can ask Ember for help. Somebody who has been there comes before somebody who has not opened it yet
create or replace function public.draw_heir(g uuid, goes uuid) returns void language sql security definer set search_path = '' as $$
  update public.draw_game p set maker_id = (select s.user_id from public.draw_seat s where s.game_id = g and s.user_id is not null and s.user_id <> goes and s.left_at is null and s.away_at is null order by s.joined_at is null, s.seat limit 1) where p.id = g and p.maker_id = goes and p.kind = 'paper' $$;

-- two people who don't know each other any more, as before. New: somebody for whom the paper was not open yet gets no copy of it
create or replace function public.draw_split(g uuid, goes uuid) returns void language plpgsql security definer set search_path = '' as $$
declare c uuid := gen_random_uuid(); s smallint; p public.draw_game;
begin
  select * into p from public.draw_game x where x.id = g for update;
  select x.seat into s from public.draw_seat x where x.game_id = g and x.user_id = goes and x.left_at is null;
  if s is null then return; end if;
  if p.kind = 'paper' and p.done_at is not null and public.draw_late(g, s) is null and exists (select 1 from public.draw_seat x where x.game_id = g and x.seat = s and x.away_at is null) then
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

-- how many of my places are taken: games I began, not finished, where I still sit and another person has a seat or a link. Games with Ember alone, and games that came to me because somebody left, take none
create or replace function public.draw_places(u uuid, k text) returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.draw_game p where p.began_by = u and p.kind = k and p.done_at is null and p.began_at > now() - interval '30 days'
    and exists (select 1 from public.draw_seat s where s.game_id = p.id and s.user_id = u and s.left_at is null and s.away_at is null)
    and (p.free > 0 or exists (select 1 from public.draw_seat s where s.game_id = p.id and s.user_id is distinct from u and s.left_at is null and s.away_at is null and (s.user_id is not null or s.code is not null))) $$;
-- every game I still have, and since when it is finished for me: a paper when it opened, a drawing of mine when everybody has guessed, a drawing of a friend when I know what it is
create or replace function public.draw_mylist(u uuid) returns table (id uuid, at timestamptz, fin timestamptz) language sql stable security definer set search_path = '' as $$
  select p.id, p.at, case when p.kind = 'paper' then case when public.draw_late(p.id, s.seat) is null then p.done_at end when p.maker_id = u then p.done_at else (select coalesce(q.right_at, q.gave_at) from public.draw_guess q where q.game_id = p.id and q.seat = s.seat) end
    from public.draw_game p join public.draw_seat s on s.game_id = p.id where s.user_id = u and s.left_at is null and s.away_at is null $$;
-- all my games: the open ones and the newest finished ones, without the lines. Clears away what nobody finished and nobody opened for 90 days. A finished one always stays.
-- A drawing that some have guessed and the others never opened counts as finished then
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
  for r in select p.id from public.draw_game p where p.at < now() - interval '90 days' and p.done_at is null and p.kind = 'guess' and not exists (select 1 from public.draw_seat s where s.game_id = p.id and s.seen_at > now() - interval '90 days')
      and exists (select 1 from public.draw_guess q where q.game_id = p.id and (q.right_at is not null or q.gave_at is not null)) loop
    update public.draw_seat s set code = null, left_at = now() from public.draw_game p where p.id = r.id and s.game_id = r.id and s.left_at is null and s.away_at is null and s.user_id is distinct from p.maker_id
      and not exists (select 1 from public.draw_guess q where q.game_id = r.id and q.seat = s.seat and (q.right_at is not null or q.gave_at is not null));
    update public.draw_game p set code = null, free = 0 where p.id = r.id; perform public.draw_care(r.id);
  end loop;
  delete from public.draw_game p where p.at < now() - interval '90 days' and p.done_at is null and not exists (select 1 from public.draw_seat s where s.game_id = p.id and (s.seen_at > now() - interval '90 days' or s.hung is not null));
  return jsonb_build_object('now', now(), 'places', jsonb_build_object('paper', public.draw_places(u, 'paper'), 'guess', public.draw_places(u, 'guess')), 'games', coalesce((select jsonb_agg(public.draw_json(q.id, u, false) order by q.at desc) from (
    select w.id, w.at, w.fin, row_number() over (partition by w.fin is null order by coalesce(w.fin, w.at) desc) k from public.draw_mylist(u) w) q
    where q.k <= 60), '[]'::jsonb));
end $$;
-- older finished ones, page by page: before = the oldest "fin" you have. Without the lines
create or replace function public.draw_old(before timestamptz default null, most int default 60) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); k int := greatest(1, least(100, coalesce(most, 60)));
begin
  if u is null then raise exception 'sign in first'; end if;
  return (with w as (select q.id, q.fin, row_number() over (order by q.fin desc, q.id) n from public.draw_mylist(u) q where q.fin is not null and (draw_old.before is null or q.fin < draw_old.before) order by q.fin desc, q.id limit k + 1)
    select jsonb_build_object('now', now(), 'more', count(*) > k, 'games', coalesce(jsonb_agg(public.draw_json(w.id, u, false) order by w.n) filter (where w.n <= k), '[]'::jsonb)) from w);
end $$;
-- the lines of the pictures in view, at most twelve at once
create or replace function public.draw_some(ids uuid[]) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('now', now(), 'games', coalesce(jsonb_agg(j.x) filter (where j.x is not null), '[]'::jsonb)) from (select distinct i.id from unnest(draw_some.ids[1:12]) i(id)) i cross join lateral (select public.draw_json(i.id, (select auth.uid()), true) x) j $$;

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
  if (coalesce(grp, false) or exists (select 1 from jsonb_array_elements(seats) e where e ? 'id' or e ? 'name')) and public.draw_places(u, draw_start.kind) >= (case when gs then 12 else 6 end) then raise exception 'six games'; end if;
  if (select count(*) from public.draw_game p where p.began_by = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.draw_game (id, kind, maker_id, began_by, pic, n, sd, word, opts) values (g, draw_start.kind, u, u, case when gs then null else draw_start.pic end, draw_start.n, draw_start.sd, case when gs then draw_start.word end, case when gs then draw_start.opts else '{}' end);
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

-- "Play": from now on it is a game of mine too. Until then the page asks
create or replace function public.draw_yes(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if public.draw_mine(g) is null then raise exception 'no seat'; end if;
  update public.draw_seat s set joined_at = coalesce(s.joined_at, now()), seen_at = now() where s.game_id = g and s.user_id = auth.uid();
  return public.draw_out(g, true);
end $$;
-- my part of the paper is ready. Also when Ember drew it in the meantime: then mine takes the place of hers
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
  if x.done and x.by_seat = b then return public.draw_out(g, true); end if;
  if x.done and (x.was is distinct from b or x.gone) then raise exception 'taken'; end if;
  if not x.done and x.seat is distinct from b and (x.seat is not null or exists (select 1 from public.draw_part y where y.game_id = g and (y.by_seat = b or y.was = b))) then raise exception 'not free'; end if;
  -- the part that was mine before is for the others then
  if x.seat is null then update public.draw_part y set seat = null, ink = null where y.game_id = g and y.seat = b and not y.done; end if;
  update public.draw_part y set was = null, late = null where y.game_id = g and y.part = draw_done.part;
  perform public.draw_put(g, draw_done.part, b, draw_done.ink, draw_done.strip, draw_done.cols);
  update public.draw_seat y set joined_at = coalesce(y.joined_at, now()) where y.game_id = g and y.seat = s;
  return public.draw_out(g, true);
end $$;
-- what I have so far, so I can go on with another device. Nobody else gets it
create or replace function public.draw_keep(g uuid, part int, ink jsonb) returns void language sql security definer set search_path = '' as $$
  update public.draw_part x set ink = case when x.done then x.ink else draw_keep.ink end, late = case when x.done then draw_keep.ink end where x.game_id = g and x.part = draw_keep.part and (not x.done and x.seat = public.draw_mine(g) or x.done and x.was = public.draw_mine(g)) $$;
-- a free part becomes mine
create or replace function public.draw_take(g uuid, part int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g); x public.draw_part;
begin
  if s is null then raise exception 'no seat'; end if;
  perform 1 from public.draw_game y where y.id = g for update;
  select * into x from public.draw_part y where y.game_id = g and y.part = draw_take.part;
  if x.game_id is null then raise exception 'no such part'; end if;
  if x.done or x.seat is distinct from s and (x.seat is not null or exists (select 1 from public.draw_part y where y.game_id = g and (y.by_seat = s or y.seat = s or y.was = s))) then raise exception 'not free'; end if;
  update public.draw_part y set seat = s where y.game_id = g and y.part = draw_take.part;
  update public.draw_seat y set joined_at = coalesce(y.joined_at, now()) where y.game_id = g and y.seat = s;
  return public.draw_out(g);
end $$;
-- Ember draws a part that is free, or that is not drawn yet, at any time. Only the one who owns the paper can ask her. The friend it belonged to can still draw it, and what they had begun is kept for them
create or replace function public.draw_help(g uuid, part int, ink jsonb, strip jsonb default null, cols int[] default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.draw_game; x public.draw_part; e smallint;
begin
  if public.draw_mine(g) is null then raise exception 'no seat'; end if;
  select * into p from public.draw_game y where y.id = g and y.kind = 'paper' and y.maker_id = auth.uid() for update;
  if p.id is null then raise exception 'not your game'; end if;
  select * into x from public.draw_part y where y.game_id = g and y.part = draw_help.part;
  if x.game_id is null then raise exception 'no such part'; end if;
  if x.done then return public.draw_out(g, true); end if;
  if x.seat = public.draw_mine(g) then raise exception 'not free'; end if;
  select s.seat into e from public.draw_seat s where s.game_id = g and s.ember;
  if e is null then select max(s.seat) + 1 into e from public.draw_seat s where s.game_id = g; insert into public.draw_seat (game_id, seat, ember, joined_at) values (g, e, true, now()); end if;
  if x.seat is not null and x.seat <> e then update public.draw_part y set was = x.seat, late = x.ink where y.game_id = g and y.part = draw_help.part; end if;
  perform public.draw_put(g, draw_help.part, e, draw_help.ink, draw_help.strip, draw_help.cols);
  return public.draw_out(g, true);
end $$;
-- Ember drew my part, and I want to see the paper as it is
create or replace function public.draw_look(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g);
begin
  if s is null then raise exception 'no seat'; end if;
  update public.draw_part x set was = null, late = null where x.game_id = g and x.was = s;
  return public.draw_out(g, true);
end $$;
-- a free part, or the part of somebody who has never opened the game, goes to somebody else. seat = {"id":"…"} or {"name":"Leo"}, as in draw_start
create or replace function public.draw_pass(g uuid, part int, seat jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.draw_game; x public.draw_part; h public.draw_seat; i int;
begin
  select * into p from public.draw_game y where y.id = g and y.maker_id = u and y.kind = 'paper' for update;
  if p.id is null or public.draw_mine(g) is null then raise exception 'not your game'; end if;
  if (draw_pass.seat ? 'id') = (draw_pass.seat ? 'name') or draw_pass.seat ? 'me' or draw_pass.seat ? 'ember' then raise exception 'bad seats'; end if;
  select * into x from public.draw_part y where y.game_id = g and y.part = draw_pass.part;
  if x.game_id is null then raise exception 'no such part'; end if;
  if x.done then raise exception 'taken'; end if;
  if draw_pass.seat ? 'id' then
    select * into h from public.draw_seat s where s.game_id = g and s.user_id = (draw_pass.seat ->> 'id')::uuid;
    if h.game_id is not null and (h.left_at is null and h.away_at is null or exists (select 1 from public.draw_part y where y.game_id = g and y.by_seat = h.seat)) then raise exception 'here already'; end if;
    if not public.cir_linked(u, (draw_pass.seat ->> 'id')::uuid) then raise exception 'not your friend'; end if;
    i := h.seat;
  end if;
  if x.seat is not null then
    select * into h from public.draw_seat s where s.game_id = g and s.seat = x.seat;
    if h.user_id = u or h.joined_at is not null then raise exception 'not free'; end if;
    update public.draw_seat s set code = null, left_at = now() where s.game_id = g and s.seat = x.seat;
  end if;
  if i is not null then update public.draw_seat s set left_at = null, away_at = null, joined_at = null, seen_at = null where s.game_id = g and s.seat = i;
  else
    select max(s.seat) + 1 into i from public.draw_seat s where s.game_id = g;
    if i > 30 then raise exception 'too many today'; end if;
    perform public.draw_chair(g, u, i, draw_pass.seat);
  end if;
  update public.draw_part y set seat = i, ink = null where y.game_id = g and y.part = draw_pass.part;
  update public.draw_game y set at = now() where y.id = g;
  perform public.draw_care(g);
  return public.draw_out(g);
end $$;
-- out of this game. "Not this one", leaving and putting away look the same for the others
create or replace function public.draw_leave(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g); p public.draw_game;
begin
  if s is null then return; end if;
  select * into p from public.draw_game y where y.id = g for update;
  -- finished, or a drawing to guess: it goes off your table only. Your friends keep theirs, with your name. The last one takes it along
  if (p.done_at is not null and public.draw_late(g, s) is null) or p.kind = 'guess' then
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
-- before they sign in. No names except the one who sent the link, no word, and of a paper only one finger along the fold. The link still works when Ember drew the part in the meantime
create or replace function public.draw_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'pic', p.pic, 'n', p.n, 'sd', p.sd, 'opts', to_jsonb(p.opts), 'began', p.began_at, 'at', p.at, 'from', m.name, 'late', l.lp is not null,
     'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', x.seat, 'maker', case when x.user_id = p.maker_id then true end, 'me', case when x.seat = c.s then true end, 'here', case when x.seat = c.s then true end, 'ember', case when x.ember then true end)) order by x.seat) from public.draw_seat x where x.game_id = p.id and x.left_at is null and (p.kind = 'paper' or x.user_id = p.maker_id or x.seat = c.s))
              || case when c.grp then jsonb_build_array(jsonb_build_object('s', c.s, 'me', true, 'here', true)) else '[]'::jsonb end,
     'parts', (select jsonb_agg(case when x.part = l.lp then jsonb_build_object('s', c.s, 'by', null, 'at', null, 'done', false, 'gone', false, 'ink', null, 'strip', null, 'cols', null)
                 else jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'ink', case when p.kind = 'guess' and not x.gone then x.ink end, 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) end order by x.part)
               from public.draw_part x cross join lateral (select p.kind = 'paper' and x.done and exists (select 1 from public.draw_part o where o.game_id = p.id and abs(o.part - x.part) = 1 and (o.part = l.lp or o.seat = c.s and not o.done)) near) y where x.game_id = p.id))
    from public.draw_code(draw_peek.code) c join public.draw_game p on p.id = c.g join public.circle_me m on m.user_id = p.maker_id cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, c.s) end lp) l where p.kind = 'guess' or p.done_at is null or l.lp is not null $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('draw_late','draw_places','draw_mylist','draw_old','draw_some','draw_yes','draw_look','draw_pass') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('draw_old','draw_some','draw_yes','draw_look','draw_pass') then execute format('grant execute on function %s to authenticated', f.n); end if;
  end loop; end $$;
commit;
