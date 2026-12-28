-- Happember: one rule for all games in rounds, and Imposter by the Fire on it (28 Dec 2026). NOT RUN on the real database yet.
-- Runs after migrate-29.sql (and 34). Safe to run twice, also after migrate-37. Way back: undo-35.sql, then migrate-28.sql and migrate-29.sql once more
-- Manu played the first real round on 27 Dec and decided how games go on: NO CLOCK. A round goes on by itself when everybody is done, or when the host says so. Nobody is thrown out for being slow.
--
-- PART ONE, ring: the same for every game. A round has two halves: 1 = everybody makes something (answers, hides, draws), 2 = everybody looks (points, hunts, guesses).
-- A kind of game brings these functions, with its name in front, and ring does the rest. <kind>_go is only asked for kinds that have no <kind>_sit:
--   _put(g, n, s, k, body, old) jsonb, _view(g, n, u, s) jsonb   as before (migrate-28)
--   _in(g, n, half) smallint[]     who is done with this half
--   _sit(g, n, half) smallint[]    who takes part in it. Half 1: ring_need(g, n). Half 2: who made something and still sits there
--   _new(g, n) void                makes round n: one row in ring_round, due_at stays empty
--   _open(g, n) void               half 2 begins (open_at is set already)
--   _end(g, n) jsonb               closes the round and gives back {"win": {"<seat>": stars}}. ring keeps "win" in the round and sets done_at
--   _busy(g, n) smallint[]         who is in the middle of it right now. In half 2 the host has to wait for them
--   _look(g, s) void               may be missing. This friend has just opened the game
--   ring_kind.early                the next round begins when this one opens, not when it ends
-- What the page calls: ring_next(g, n, half), the one button of the host, for both halves. half says what the host saw: if the round went on in that second, nothing happens twice.
-- For migrate-37 there are places to fill, made here in their simplest form and only if they are not there yet: ring_done(g, n), ring_last(g, n), ring_more(g, u), ring_kick_votes(g, seat), ring_may(g, n, seat), ring_pick(g).
--
-- PART TWO, Imposter: own answers to "who", three friends are enough, the odd one of the first round is one of the first three who open the question, stars.
-- Everybody may see who has answered and who is sure. It says nothing about who is the odd one
begin;
set local lock_timeout = '4s';

-- ==================== PART ONE: ring ====================
alter table public.ring_kind add column if not exists early boolean not null default false;
alter table public.ring_seat add column if not exists look_at timestamptz;                     -- when this phone last asked for the game while it was open. For "is here right now", nothing else
do $do$ begin
  if to_regprocedure('public.ring_done(uuid,integer)') is null then create function public.ring_done(g uuid, n int) returns boolean language sql security definer set search_path = '' as 'select true'; end if;          -- a round has ended: does the game go on?
  if to_regprocedure('public.ring_last(uuid,integer)') is null then create function public.ring_last(g uuid, n int) returns boolean language sql stable security definer set search_path = '' as 'select false'; end if;  -- is this the last one? Asked when the next round would begin early
  if to_regprocedure('public.ring_more(uuid,uuid)') is null then create function public.ring_more(g uuid, u uuid) returns jsonb language sql stable security definer set search_path = '' as 'select ''{}''::jsonb'; end if;
  if to_regprocedure('public.ring_kick_votes(uuid,smallint)') is null then create function public.ring_kick_votes(g uuid, s smallint) returns void language sql security definer set search_path = '' as 'select'; end if;       -- null: a half ended. A seat: this friend did something
  -- may this seat press the host's button? 37 says more. Here: the host
  if to_regprocedure('public.ring_may(uuid,integer,smallint)') is null then create function public.ring_may(g uuid, n int, s smallint) returns boolean language sql stable security definer set search_path = '' as 'select exists (select 1 from public.ring_game p join public.ring_seat x on x.game_id = p.id and x.user_id = p.maker_id and x.left_at is null where p.id = $1 and x.seat = $3)'; end if;
  -- the host is gone: who is the next one? 37 picks by chance. Here: who came first
  if to_regprocedure('public.ring_pick(uuid)') is null then create function public.ring_pick(g uuid) returns uuid language sql volatile security definer set search_path = '' as 'select x.user_id from public.ring_seat x where x.game_id = $1 and x.user_id is not null and x.left_at is null order by x.joined_at is null, x.joined_at, x.seat limit 1'; end if;
end $do$;

create or replace function public.ring_hook(kind text, f text) returns boolean language sql stable set search_path = '' as $$
  select to_regprocedure('public.' || ring_hook.kind || '_' || ring_hook.f || case when ring_hook.f = 'look' then '(uuid,smallint)' else '(uuid,integer,integer)' end) is not null $$;
-- _in, _sit and _busy of a kind
create or replace function public.ring_who(g uuid, f text, n int, half int) returns smallint[] language plpgsql stable security definer set search_path = '' as $$
declare k text; a smallint[];
begin
  select p.kind into k from public.ring_game p where p.id = g;
  if ring_who.f = 'busy' then execute format('select public.%I($1, $2)', k || '_busy') into a using g, ring_who.n; else execute format('select public.%I($1, $2, $3)', k || '_' || ring_who.f) into a using g, ring_who.n, ring_who.half; end if;
  return coalesce(a, '{}');
end $$;
-- whose move we wait for in the first half. Round one: everybody who sits there or was asked by name. Later: who did something in the round before, and who came since. One friend who sleeps never holds up the others twice, and one move brings them back
create or replace function public.ring_need(g uuid, n int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(s.seat order by s.seat), '{}') from public.ring_seat s where s.game_id = g and s.seat = any (public.ring_people(g)) and (ring_need.n = 1
    or s.joined_at >= (select r.began_at from public.ring_round r where r.game_id = g and r.n = ring_need.n - 1)
    or exists (select 1 from public.ring_turn t where t.game_id = g and t.seat = s.seat and t.n in (ring_need.n - 1, ring_need.n))) $$;
-- can somebody still come by a link that is out?
create or replace function public.ring_way(g uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ring_game p where p.id = g and p.free > 0) or exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id is null and s.left_at is null and s.code is not null) $$;
-- are there enough to go on without the others? First half: as many as the game needs. Second half: half of who takes part, two at least (one if only two take part)
create or replace function public.ring_enough(g uuid, n int, half int) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare s smallint[] := public.ring_who(g, 'sit', n, 2); c int := cardinality(s); d int;
begin
  if ring_enough.half = 1 then return c >= (select k.least from public.ring_kind k join public.ring_game p on p.kind = k.kind where p.id = g); end if;
  select count(*) into d from unnest(public.ring_who(g, 'in', n, 2)) x where x = any (s);
  return d >= case when c < 3 then least(1, c) else (c + 1) / 2 end;
end $$;
-- is everybody done with the half that runs?
create or replace function public.ring_full(g uuid, n int, half int) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if ring_full.half = 1 then return public.ring_who(g, 'sit', n, 1) <@ public.ring_who(g, 'in', n, 1) and public.ring_enough(g, n, 1)
    -- round one, and a link is still out: only the host knows whether somebody is on the way
    and (ring_full.n > 1 or not public.ring_way(g)); end if;
  return public.ring_who(g, 'sit', n, 2) <@ public.ring_who(g, 'in', n, 2);
end $$;
-- the round that runs: the oldest one that has not ended
create or replace function public.ring_now(g uuid) returns public.ring_round language sql stable security definer set search_path = '' as $$
  select r.* from public.ring_round r where r.game_id = g and r.done_at is null order by r.n limit 1 $$;
-- one step: the half that runs is over
create or replace function public.ring_step(g uuid, m int) returns void language plpgsql security definer set search_path = '' as $$
declare k public.ring_kind; r public.ring_round; w jsonb; t timestamptz := now();
begin
  select q.* into k from public.ring_kind q join public.ring_game p on p.kind = q.kind where p.id = g;
  select * into r from public.ring_round x where x.game_id = g and x.n = m for update;
  if r.done_at is not null then return; end if;
  if r.open_at is null then
    update public.ring_round x set open_at = t, due_at = null where x.game_id = g and x.n = m;
    execute format('select public.%I($1, $2)', k.kind || '_open') using g, m;
    if k.early and not public.ring_last(g, m) and not exists (select 1 from public.ring_round x where x.game_id = g and x.n = m + 1) then execute format('select public.%I($1, $2)', k.kind || '_new') using g, m + 1; end if;
  else
    execute format('select public.%I($1, $2)', k.kind || '_end') into w using g, m;
    update public.ring_round x set done_at = t, due_at = null, data = x.data || jsonb_build_object('win', coalesce(w -> 'win', '{}'::jsonb)) where x.game_id = g and x.n = m;
    if public.ring_done(g, m) and not exists (select 1 from public.ring_round x where x.game_id = g and x.n = m + 1) and exists (select 1 from public.ring_game p where p.id = g and p.done_at is null) then execute format('select public.%I($1, $2)', k.kind || '_new') using g, m + 1; end if;
  end if;
  update public.ring_game p set at = t where p.id = g;
  perform public.ring_kick_votes(g, null);
end $$;
-- is called before every look at a game and after every move, so it must be quick when there is nothing to do
create or replace function public.ring_go(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare k text; r public.ring_round; e int := 0;
begin
  select p.kind into k from public.ring_game p where p.id = g and p.done_at is null;
  if k is null then return; end if;
  if not public.ring_hook(k, 'sit') then execute format('select public.%I($1)', k || '_go') using g; return; end if;
  r := public.ring_now(g);
  if r.n is not null and not public.ring_full(g, r.n, case when r.open_at is null then 1 else 2 end) then return; end if;
  perform 1 from public.ring_game p where p.id = g and p.done_at is null for update;
  if not found then return; end if;
  loop
    e := e + 1; exit when e > 6;
    r := public.ring_now(g);
    if r.n is null then
      -- the very first round, or one that got lost
      exit when not exists (select 1 from public.ring_game p where p.id = g and p.done_at is null);
      execute format('select public.%I($1, $2)', k || '_new') using g, coalesce((select max(x.n) from public.ring_round x where x.game_id = g), 0) + 1;
      r := public.ring_now(g); exit when r.n is null;
    end if;
    exit when not public.ring_full(g, r.n, case when r.open_at is null then 1 else 2 end);
    perform public.ring_step(g, r.n);
  end loop;
end $$;
-- the one button of the host (ring_may says who else): go on without who is missing. Raises 'not your game', 'too late' (it went on already), 'too few', 'one hunts' (somebody is in the middle of the second half)
create or replace function public.ring_next(g uuid, n int, half int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.ring_round;
begin
  perform 1 from public.ring_game p where p.id = g and p.done_at is null for update;
  if not found or public.ring_mine(g) is null then raise exception 'not your game'; end if;
  perform public.ring_go(g);
  r := public.ring_now(g);
  if r.n is distinct from ring_next.n or ring_next.half is distinct from (case when r.open_at is null then 1 else 2 end) then raise exception 'too late'; end if;
  if not public.ring_may(g, r.n, public.ring_mine(g)) then raise exception 'not your game'; end if;
  if not public.ring_enough(g, r.n, ring_next.half) then raise exception 'too few'; end if;
  if ring_next.half = 2 and cardinality(public.ring_who(g, 'busy', r.n, 2)) > 0 then raise exception 'one hunts'; end if;
  perform public.ring_step(g, r.n);
  perform public.ring_go(g);
  return public.ring_out(g);
end $$;

-- one game as this person may see it, with its newest three rounds. New since 35: least, most, pause, way, more, and for each round in, need, busy, win
create or replace function public.ring_mark(g uuid, kind text, n int) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r public.ring_round; h int;
begin
  if not public.ring_hook(ring_mark.kind, 'sit') then return '{}'; end if;
  select * into r from public.ring_round x where x.game_id = g and x.n = ring_mark.n;
  if r.done_at is not null then return jsonb_build_object('win', coalesce(r.data -> 'win', '{}'::jsonb)); end if;
  h := case when r.open_at is null then 1 else 2 end;
  return jsonb_build_object('half', h, 'in', to_jsonb(public.ring_who(g, 'in', r.n, h)), 'need', to_jsonb(public.ring_who(g, 'sit', r.n, h)), 'busy', to_jsonb(public.ring_who(g, 'busy', r.n, h)), 'can', public.ring_enough(g, r.n, h));
end $$;
create or replace function public.ring_json(g uuid, u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'mine', p.maker_id = u, 'begun', p.began_by = u, 'began', p.began_at, 'at', p.at, 'done', p.done_at, 'seen', me.seen_at, 'joined', me.joined_at is not null,
    'hung', me.hung, 'hungn', me.hung_n, 'free', p.free, 'code', case when p.maker_id = u then (select i.code from public.circle_invites i where i.code = p.code and i.maker_id = u) end,
    'least', k.least, 'most', k.most, 'way', public.ring_way(p.id),
    -- somebody left, and now they are too few. The game waits for one more, it never ends for that
    'pause', p.done_at is null and p.free + (select count(*) from public.ring_seat s where s.game_id = p.id and s.left_at is null and (s.user_id is not null or s.code is not null)) < k.least,
    'more', public.ring_more(p.id, u),
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end,
                 'maker', case when s.user_id = p.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and p.maker_id = u then (select i.code from public.circle_invites i where i.code = s.code and i.maker_id = u) end,
                 'here', case when s.joined_at is not null then true end,
                 'now', case when s.look_at > now() - interval '15 seconds' then true end,
                 'gone', case when s.left_at is not null or (s.user_id is null and s.code is null) then true end)) order by s.seat)
               from public.ring_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.game_id = p.id),
    'rounds', coalesce((select jsonb_agg(public.ring_see(p.id, p.kind, r.n, u, me.seat) || public.ring_mark(p.id, p.kind, r.n) order by r.n desc) from (select x.n from public.ring_round x where x.game_id = p.id order by x.n desc limit 3) r), '[]'::jsonb))
  from public.ring_game p join public.ring_kind k on k.kind = p.kind join public.ring_seat me on me.game_id = p.id and me.user_id = u and me.left_at is null where p.id = g $$;

-- somebody goes. Nobody left: the game goes too. The host went: ring_pick says who is next. Too few: it waits ('pause' in ring_json)
create or replace function public.ring_care(g uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if cardinality(public.ring_people(g)) = 0 then delete from public.ring_game p where p.id = g; return; end if;
  update public.ring_game p set maker_id = public.ring_pick(g)
    where p.id = g and not exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = p.maker_id and s.left_at is null);
end $$;
-- out of the game. What they did in a round that still runs goes with them. A link that is out goes on working, also when the host leaves
create or replace function public.ring_exit(g uuid, s smallint, wipe boolean default false) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.ring_turn t using public.ring_round r where t.game_id = g and t.seat = s and r.game_id = g and r.n = t.n and (wipe or r.done_at is null);
  update public.ring_seat x set left_at = now(), code = null, hung = null, hung_n = null, name = null where x.game_id = g and x.seat = s;
  perform public.ring_care(g);
  perform public.ring_go(g);
end $$;
-- a friend with the link. The link belongs to who sent it, not to who is host now. Who was here before gets the old chair back, with the stars
create or replace function public.ring_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'began', p.began_at, 'from', m.name, 'people', cardinality(public.ring_people(p.id)))
    from public.ring_code(ring_peek.code) c join public.ring_game p on p.id = c.g and p.done_at is null join public.circle_invites i on i.code = ring_peek.code join public.circle_me m on m.user_id = i.maker_id $$;
create or replace function public.ring_sit(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c record; k uuid; h uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select x.game_id into h from public.ring_seat x where x.code = ring_sit.code and x.user_id = u and x.left_at is null; if h is not null then return public.ring_one(h); end if;
  select * into c from public.ring_code(ring_sit.code);
  if c.g is null then return null; end if;
  perform 1 from public.ring_game p where p.id = c.g for update;
  if public.ring_mine(c.g) is not null then return public.ring_one(c.g); end if;
  select i.maker_id into k from public.circle_invites i where i.code = ring_sit.code;
  if k is distinct from u and not public.cir_linked(k, u) then return null; end if;
  select * into c from public.ring_code(ring_sit.code);   -- once more, now that nobody else can take it
  if c.g is null then return null; end if;
  if exists (select 1 from public.ring_seat x where x.game_id = c.g and x.user_id = u) then
    update public.ring_seat x set left_at = null, joined_at = now(), code = case when c.grp then ring_sit.code end where x.game_id = c.g and x.user_id = u;
    if not c.grp then update public.ring_seat x set left_at = now(), code = null, name = null where x.game_id = c.g and x.seat = c.s; end if;
  elsif c.grp then insert into public.ring_seat (game_id, seat, user_id, code, joined_at) values (c.g, c.s, u, ring_sit.code, now());
  else update public.ring_seat x set user_id = u, name = null, joined_at = now() where x.game_id = c.g and x.seat = c.s; end if;
  if c.grp then update public.ring_game p set free = p.free - 1, code = case when p.free > 1 then p.code end where p.id = c.g; end if;
  return public.ring_one(c.g);
end $$;
create or replace function public.ring_one(g uuid) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if public.ring_mine(g) is not null then
    update public.ring_seat s set look_at = now() where s.game_id = g and s.user_id = auth.uid() and s.joined_at is not null and (s.look_at is null or s.look_at < now() - interval '3 seconds');
    perform public.ring_go(g);
  end if;
  return public.ring_out(g);
end $$;
-- the game is open on this phone. Who has it open hears nothing about it on the phone
create or replace function public.ring_seen(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s smallint := public.ring_mine(g); k text;
begin
  if s is null then return; end if;
  delete from public.push_news n where n.user_id = auth.uid() and n.kind = 'ring' and n.ref = g;
  update public.ring_seat x set seen_at = now(), look_at = now(), joined_at = coalesce(x.joined_at, now()) where x.game_id = g and x.seat = s;
  select p.kind into k from public.ring_game p where p.id = g and p.done_at is null;
  if k is not null and public.ring_hook(k, 'look') then execute format('select public.%I($1, $2)', k || '_look') using g, s; end if;
end $$;
-- something I do in a round. As before, and a move takes the votes about this friend away
create or replace function public.ring_turn_put(g uuid, n int, k text, body jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.ring_mine(g); p public.ring_game; o jsonb; b jsonb;
begin
  if s is null then raise exception 'no seat'; end if;
  select * into p from public.ring_game y where y.id = g for update;
  -- a laugh for the last round may come after the end
  if p.done_at is not null and ring_turn_put.k <> 'laugh' then raise exception 'it is over'; end if;
  perform public.ring_go(g);
  if octet_length(coalesce(ring_turn_put.body, 'null')::text) > 90000 then raise exception 'too big'; end if;
  if not exists (select 1 from public.ring_round r where r.game_id = g and r.n = ring_turn_put.n) then raise exception 'no such round'; end if;
  select t.body into o from public.ring_turn t where t.game_id = g and t.n = ring_turn_put.n and t.seat = s and t.k = ring_turn_put.k;
  execute format('select public.%I($1, $2, $3, $4, $5, $6)', p.kind || '_put') into b using g, ring_turn_put.n, s, ring_turn_put.k, nullif(ring_turn_put.body, 'null'::jsonb), o;
  if b is null then delete from public.ring_turn t where t.game_id = g and t.n = ring_turn_put.n and t.seat = s and t.k = ring_turn_put.k;
  else insert into public.ring_turn as t (game_id, n, seat, k, body) values (g, ring_turn_put.n, s, ring_turn_put.k, b) on conflict on constraint ring_turn_pkey do update set body = excluded.body, at = now(); end if;
  update public.ring_seat x set joined_at = coalesce(x.joined_at, now()), look_at = now() where x.game_id = g and x.seat = s;
  perform public.ring_kick_votes(g, s);
  perform public.ring_go(g);
  return public.ring_out(g);
end $$;
-- ---------- one more friend, also while a link is open. Who was picked stays picked when a link goes out ----------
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
    if k + p.free >= m then
      -- a place of the open link goes to the friend who is asked by name
      if p.free = 0 then raise exception 'full'; end if;
      p.free := p.free - 1; update public.ring_game y set free = p.free, code = case when p.free > 0 then y.code end where y.id = g;
    end if;
    if x ? 'id' and exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = (x ->> 'id')::uuid) then
      if not public.cir_linked(u, (x ->> 'id')::uuid) then raise exception 'not your friend'; end if;
      update public.ring_seat s set left_at = null, joined_at = null, seen_at = null where s.game_id = g and s.user_id = (x ->> 'id')::uuid; k := k + 1; continue; end if;
    perform public.ring_chair(g, u, i, x); k := k + 1; i := i + 1;
  end loop;
  if grp and k < m and (p.free = 0 or not exists (select 1 from public.circle_invites i join public.ring_game y on y.code = i.code where y.id = g and i.maker_id = u and i.ended_at is null)) then update public.ring_game y set code = public.draw_link(u), free = m - k where y.id = g; end if;
  perform public.ring_go(g);
  return public.ring_out(g);
end $$;

-- ---------- a word on the phone ----------
-- a chair is yours, the answers are open, we know who it was. Goes with everything else that waits for you ("News from Mia"), and only to who said yes to notifications
create or replace function public.ring_tell() returns trigger language plpgsql security definer set search_path = '' as $$
declare s record; me uuid := auth.uid();
begin
  if tg_table_name = 'ring_seat' then
    if new.user_id is not null and new.joined_at is null and new.left_at is null then perform public.push_add(new.user_id, (select p.maker_id from public.ring_game p where p.id = new.game_id), 'ring', new.game_id); end if;
  elsif (old.open_at is null and new.open_at is not null) or (old.done_at is null and new.done_at is not null) then
    for s in select x.user_id from public.ring_seat x where x.game_id = new.game_id and x.user_id is not null and x.left_at is null and x.joined_at is not null and x.user_id is distinct from me loop
      perform public.push_add(s.user_id, case when public.cir_linked(s.user_id, me) then me end, 'ring', new.game_id); end loop;
  end if;
  return null;
exception when others then return null;
end $$;
drop trigger if exists ring_tell on public.ring_seat;
create trigger ring_tell after insert on public.ring_seat for each row execute function public.ring_tell();
drop trigger if exists ring_tell on public.ring_round;
create trigger ring_tell after update of open_at, done_at on public.ring_round for each row execute function public.ring_tell();


-- ==================== PART TWO: Imposter by the Fire ====================
update public.ring_kind set least = 3 where kind = 'fire';
-- "My uncle's" would give the odd one away
update public.fire_pair set b = 'Who would clear a room with their playlist?' where id = 35;
drop function if exists public.fire_full(uuid), public.fire_in(uuid, int), public.fire_need(uuid, int), public.fire_vote(uuid, int), public.fire_sure(uuid, int), public.fire_end(uuid, int, timestamptz), public.fire_ask(uuid, int, timestamptz), public.fire_go(uuid);
-- a round goes on when friends are done, not when an evening comes
update public.ring_round r set due_at = null, data = r.data - 'low' - 'wait' from public.ring_game p where p.id = r.game_id and p.kind = 'fire' and r.done_at is null;

-- who takes part. The second half: everybody who has answered points, but not who wrote the question
create or replace function public.fire_sit(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select case when fire_sit.half = 1 then public.ring_need(g, fire_sit.n) else (select coalesce(array_agg(t.seat order by t.seat), '{}') from public.ring_turn t join public.ring_round r on r.game_id = g and r.n = t.n
    where t.game_id = g and t.n = fire_sit.n and t.k = 'answer' and t.seat = any (public.ring_people(g)) and t.seat is distinct from (r.data ->> 'by')::smallint) end $$;
-- who is done: has answered, or is sure
create or replace function public.fire_in(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(t.seat order by t.seat), '{}') from public.ring_turn t where t.game_id = g and t.n = fire_in.n and t.k = case when fire_in.half = 1 then 'answer' else 'ready' end and t.seat = any (public.ring_people(g)) $$;
-- who has the question open right now and has not answered yet. Pointing never has to be waited for
create or replace function public.fire_busy(g uuid, n int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(s.seat order by s.seat), '{}') from public.ring_seat s join public.ring_round r on r.game_id = g and r.n = fire_busy.n and r.open_at is null
    where s.game_id = g and s.left_at is null and s.look_at > now() - interval '15 seconds' and (not r.data ? 'pick' or r.data -> 'ord' @> to_jsonb(array[s.seat])) and not exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = s.seat and t.k = 'answer') $$;

-- the question, and the odd one
create or replace function public.fire_new(g uuid, n int) returns void language plpgsql security definer set search_path = '' as $$
declare d jsonb; p record; o record; i smallint; h smallint; pool smallint[]; swap boolean := random() < .5; m int := fire_new.n;
begin
  -- one that a friend wrote comes first, but never two in a row. Not with three people: who wrote it can't be the odd one, and then only one is left
  select * into o from public.fire_own w where w.game_id = g and w.used_n is null and cardinality(public.ring_people(g)) > 3 and w.seat = any (public.ring_people(g)) and not exists (select 1 from public.ring_round r where r.game_id = g and r.n = m - 1 and r.data ? 'own') order by w.at limit 1;
  if o.id is not null then
    d := jsonb_build_object('k', o.k, 'a', o.a, 'b', o.b, 'own', o.id, 'by', o.seat); update public.fire_own w set used_n = m where w.id = o.id;
  else
    -- not one of this fire, and first of all none that one of these friends had at another one. Not the same kind twice in a row. Drawings come more seldom
    select q.*, (exists (select 1 from public.ring_round r join public.ring_seat s on s.game_id = r.game_id and s.user_id in (select y.user_id from public.ring_seat y where y.game_id = g and y.left_at is null) where r.data ->> 'pair' = q.id::text)) old into p
      from public.fire_pair q where q.on_ order by (exists (select 1 from public.ring_round r where r.game_id = g and r.data ->> 'pair' = q.id::text)), old, q.k = coalesce((select r.data ->> 'k' from public.ring_round r where r.game_id = g and r.n = m - 1), ''), q.k = 'ink' and random() < .5, (m = 1 and q.k not in ('who', 'word')), random() limit 1;
    d := jsonb_build_object('k', p.k, 'a', case when swap then p.b else p.a end, 'b', case when swap then p.a else p.b end, 'pair', p.id, 'an', p.id || case when swap then 'b' else 'a' end, 'bn', p.id || case when swap then 'a' else 'b' end);
  end if;
  if m = 1 then
    -- the first round: most of them are still on their way, and some never come. So the odd one is one of the first three who OPEN the question (pick = which of them, ord = who has opened it). Whoever begins opens it first
    select s.seat into h from public.ring_seat s join public.ring_game q on q.id = g and q.maker_id = s.user_id where s.game_id = g and s.left_at is null;
    i := floor(random() * 3)::smallint;
    d := d || jsonb_build_object('pick', i, 'ord', to_jsonb(array_remove(array[h], null)), 'imp', case when i = 0 then h end);
  else
    -- later: somebody who did something the last time. Never who wrote the question
    pool := array(select u.s from unnest(public.ring_people(g)) u(s) where u.s is distinct from (d ->> 'by')::smallint and exists (select 1 from public.ring_turn y where y.game_id = g and y.n = m - 1 and y.seat = u.s));
    if cardinality(pool) = 0 then pool := array(select u.s from unnest(public.ring_people(g)) u(s) where u.s is distinct from (d ->> 'by')::smallint); end if;
    i := pool[1 + floor(random() * cardinality(pool))::int];
    if m > 2 and random() < .07 then i := null; end if;
    d := d || jsonb_build_object('imp', i);
  end if;
  insert into public.ring_round (game_id, n, data) values (g, m, d);
end $$;
-- a friend opens the first question: now it is settled which one they get
create or replace function public.fire_look(g uuid, s smallint) returns void language plpgsql security definer set search_path = '' as $$
declare r public.ring_round; o jsonb;
begin
  select * into r from public.ring_round x where x.game_id = g and x.n = 1 and x.open_at is null and x.data ? 'pick' and not x.data -> 'ord' @> to_jsonb(array[s]) for update;
  if r.n is null then return; end if;
  -- somebody else took a chair in the same second
  o := (r.data -> 'ord') || to_jsonb(s);
  update public.ring_round x set data = x.data || jsonb_build_object('ord', o, 'imp', case when jsonb_array_length(o) = (r.data ->> 'pick')::int + 1 then to_jsonb(s) else r.data -> 'imp' end) where x.game_id = g and x.n = 1;
end $$;
create or replace function public.fire_open(g uuid, n int) returns void language sql security definer set search_path = '' as 'select';
-- who was it? One star for everybody who pointed at the odd one, two for the odd one who got away. Nobody was it: one star for who said so
create or replace function public.fire_end(g uuid, n int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.ring_round; i smallint; miss smallint; c jsonb; how text; x record; sus jsonb; most int; w jsonb;
begin
  select * into r from public.ring_round y where y.game_id = g and y.n = fire_end.n;
  i := (r.data ->> 'imp')::smallint;
  if i is not null and not exists (select 1 from public.ring_turn y where y.game_id = g and y.n = r.n and y.seat = i and y.k = 'answer') then miss := i; i := null; end if;   -- the odd one never answered: everybody may know that at the end
  c := public.fire_count(g, r.n);
  if i is null then how := 'none';
  elsif coalesce((c ->> i::text)::int, 0) > coalesce((select max(v.value::int) from jsonb_each_text(c) v where v.key <> i::text), 0) then how := 'caught'; else how := 'away'; end if;
  -- the friend with the most fingers who had nothing to do with it
  select max(v.value::int) into most from jsonb_each_text(c) v where v.key <> '-1' and v.key is distinct from i::text;
  select coalesce(jsonb_agg(v.key::int order by v.key), '[]') into sus from jsonb_each_text(c) v where v.key <> '-1' and v.key is distinct from i::text and v.value::int = most and most >= 2;
  update public.ring_round y set data = y.data || jsonb_build_object('imp', i, 'miss', miss, 'how', how, 'sus', case when how = 'away' then '[]'::jsonb else sus end) where y.game_id = g and y.n = r.n;
  -- a spark for everybody who pointed at the odd one, or rightly at nobody, and for the odd one who got away and said something for it
  for x in select s.user_id from public.ring_turn y join public.ring_seat s on s.game_id = g and s.seat = y.seat and s.user_id is not null where y.game_id = g and y.n = r.n and y.k = 'point' and y.seat is distinct from i and (y.body ->> 's')::smallint is not distinct from i
     union select s.user_id from public.ring_seat s where how = 'away' and s.game_id = g and s.seat = i and s.user_id is not null and exists (select 1 from public.ring_turn y where y.game_id = g and y.n = r.n and y.seat = i and y.k = 'line') loop
    perform public.laugh_spark(x.user_id, 'fire', r.id); end loop;
  if how = 'away' then w := jsonb_build_object(i::text, 2);
  else select coalesce(jsonb_object_agg(y.seat::text, 1), '{}') into w from public.ring_turn y where y.game_id = g and y.n = r.n and y.k = 'point' and y.seat is distinct from i and (y.body ->> 's')::smallint is not distinct from i; end if;
  return jsonb_build_object('win', w);
end $$;

-- ---------- what somebody does, and what they may see ----------
create or replace function public.fire_put(g uuid, n int, s smallint, k text, body jsonb, old jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.ring_round; q text; t text; v bigint; to_ smallint; L jsonb; about text; hit record;
begin
  select * into r from public.ring_round x where x.game_id = g and x.n = fire_put.n;
  q := r.data ->> 'k';
  if fire_put.k = 'answer' then
    if r.open_at is not null then raise exception 'too late'; end if;
    -- in the first round nobody has a question before they looked at it
    if r.data ? 'pick' and not r.data -> 'ord' @> to_jsonb(array[s]) then raise exception 'look first'; end if;
    if body is null then return null; end if;
    if q = 'who' and not body ? 't' then to_ := (body ->> 's')::smallint; if not (to_ = any (public.ring_people(g)) or exists (select 1 from public.ring_seat x where x.game_id = g and x.seat = to_ and x.left_at is null and x.code is not null)) then raise exception 'nobody there'; end if; return jsonb_build_object('s', to_);
    elsif q = 'num' then v := (body ->> 'v')::bigint; if v not between 0 and 999999999 then raise exception 'no such number'; end if; return jsonb_build_object('v', v);
    elsif q in ('word', 'who') then t := public.draw_free(body ->> 't', 40); if t is null then raise exception 'no words'; end if; return jsonb_build_object('t', t);
    else if not coalesce(public.draw_ok(body -> 'ink', 20000), false) or jsonb_typeof(body -> 'ink') <> 'array' or jsonb_array_length(body -> 'ink') = 0 then raise exception 'empty drawing'; end if; return jsonb_build_object('ink', body -> 'ink'); end if;
  elsif fire_put.k = 'line' then
    if r.open_at is null then raise exception 'not yet'; end if; if r.done_at is not null then raise exception 'too late'; end if;
    L := coalesce(old, '[]');
    -- take back the last one, as long as nobody can have laughed at it
    if body is null then return case when jsonb_array_length(L) > 1 then L - (jsonb_array_length(L) - 1) end; end if;
    t := public.draw_free(body ->> 't', 80); if t is null then raise exception 'no words'; end if;
    if L -> -1 ->> 't' = t then return L; end if;                                 -- the same one sent twice
    if jsonb_array_length(L) >= 5 then raise exception 'enough lines'; end if;
    update public.ring_game p set at = now() where p.id = g;
    return L || jsonb_build_array(jsonb_build_object('t', t, 'at', now()));
  elsif fire_put.k = 'point' then
    if r.open_at is null then raise exception 'not yet'; end if; if r.done_at is not null then raise exception 'too late'; end if;
    if s = (r.data ->> 'by')::smallint then raise exception 'you wrote it'; end if;
    if not exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'answer') then raise exception 'you came later'; end if;
    -- another finger: then I am not sure any more
    if old is distinct from body then delete from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'ready'; end if;
    if body is null then return null; end if;
    to_ := (body ->> 's')::smallint;
    if to_ is not null and (to_ = s or not exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = to_ and x.k = 'answer')) then raise exception 'nobody there'; end if;
    return jsonb_build_object('s', to_);
  elsif fire_put.k = 'laugh' then
    if r.done_at is null then raise exception 'not yet'; end if;
    if old is not null then return old; end if;                                    -- one laugh, once
    if body is null or body ->> 's' is null then return '{"s":null}'; end if;
    to_ := (body ->> 's')::smallint;
    -- a line (0 to 4), or the answer itself (-1): so a brave answer is worth something, and nobody plays it safe. A drawing and a name have no words to keep
    if (body ->> 'i')::int = -1 then select coalesce(x.body ->> 't', x.body ->> 'v', '') line, z.user_id into hit from public.ring_turn x join public.ring_seat z on z.game_id = g and z.seat = x.seat where x.game_id = g and x.n = r.n and x.k = 'answer' and x.seat = to_;
    elsif (body ->> 'i')::int between 0 and 4 then select x.body -> (fire_put.body ->> 'i')::int ->> 't' line, z.user_id into hit from public.ring_turn x join public.ring_seat z on z.game_id = g and z.seat = x.seat where x.game_id = g and x.n = r.n and x.k = 'line' and x.seat = to_;
    else raise exception 'no such line'; end if;
    if hit.line is null or to_ = s then raise exception 'no such line'; end if;
    -- what it was about: the number of the question, or the words of a friend who wrote it (they go with that friend's account)
    about := coalesce(r.data ->> 'an', left(r.data ->> 'a', 60));
    -- the third laugh in a row for the same friend is a laugh, but no spark more: two friends can not feed each other every evening
    if (select count(*) from public.ring_turn x where x.game_id = g and x.seat = s and x.k = 'laugh' and x.n in (r.n - 1, r.n - 2) and x.body ->> 's' = to_::text) < 2 then perform public.laugh_add(auth.uid(), hit.user_id, 'fire', r.id, hit.line, about, case when r.data ? 'own' then (select x.user_id from public.ring_seat x where x.game_id = g and x.seat = (r.data ->> 'by')::smallint) end); end if;
    return jsonb_build_object('s', to_, 'i', (body ->> 'i')::int);
  -- "This is my guess". When everybody has said so, we see who it was
  elsif fire_put.k = 'ready' then
    if r.open_at is null then raise exception 'not yet'; end if; if r.done_at is not null then raise exception 'too late'; end if;
    if body is null then return null; end if;
    if not exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'point') then raise exception 'point first'; end if;
    return '{}';
  end if;
  raise exception 'no such turn';
end $$;
create or replace function public.fire_view(g uuid, n int, u uuid, s smallint) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r public.ring_round; j jsonb; odd boolean; hid boolean; here smallint[]; voted boolean;
begin
  select * into r from public.ring_round x where x.game_id = g and x.n = fire_view.n;
  odd := coalesce(s = coalesce(r.data ->> 'imp', r.data ->> 'miss')::smallint, false);
  -- the first round: no question before this friend has opened it (fire_look)
  hid := r.data ? 'pick' and not r.data -> 'ord' @> to_jsonb(array[s]);
  j := jsonb_build_object('n', r.n, 'k', r.data ->> 'k', 'began', r.began_at, 'due', r.began_at + interval '1 day' /* only for pages from before 28 Dec */, 'my', case when not hid then r.data ->> case when odd then 'b' else 'a' end end, 'myn', case when not hid then r.data ->> case when odd then 'bn' else 'an' end end, 'ph', case when r.done_at is not null then 'done' when r.open_at is not null then 'argue' else 'ask' end,
    'mine', (select x.body from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'answer'), 'own', s = (r.data ->> 'by')::smallint);
  if r.open_at is null then return j; end if;
  -- somebody who left is not shown any more, only what was between two ends
  here := array(select x.seat from public.ring_seat x where x.game_id = g and (x.left_at is null or r.done_at is not null));
  j := j || jsonb_build_object('q', r.data ->> 'a', 'qn', r.data ->> 'an', 'open', r.open_at,
    'answers', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat) || jsonb_build_object('v', x.body) order by md5(r.id::text || x.seat)) from public.ring_turn x where x.game_id = g and x.n = r.n and x.k = 'answer' and x.seat = any (here)), '[]'::jsonb),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat, 'i', l.i - 1, 't', l.v ->> 't', 'at', l.v ->> 'at') order by l.v ->> 'at') from public.ring_turn x cross join lateral jsonb_array_elements(x.body) with ordinality l(v, i) where x.game_id = g and x.n = r.n and x.k = 'line' and x.seat = any (here)), '[]'::jsonb),
    'point', (select x.body from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'point'));
  if r.done_at is null then return j; end if;
  voted := exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'laugh');
  return j || jsonb_build_object('done', r.done_at, 'b', r.data ->> 'b', 'bn', r.data ->> 'bn', 'imp', (r.data ->> 'imp')::int, 'miss', (r.data ->> 'miss')::int, 'how', r.data ->> 'how', 'sus', r.data -> 'sus', 'by', (r.data ->> 'by')::int, 'voted', voted,
    'points', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat, 'to', x.body -> 's')) from public.ring_turn x where x.game_id = g and x.n = r.n and x.k = 'point'), '[]'::jsonb),
    'can', not voted and exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.k in ('line', 'answer') and x.seat <> s),
    -- everybody has chosen, or a day is over: then there is a funniest one
    'all', r.done_at < now() - interval '20 hours' or not exists (select 1 from unnest(public.ring_people(g)) p(x) where exists (select 1 from public.ring_turn y where y.game_id = g and y.n = r.n and y.seat = p.x) and not exists (select 1 from public.ring_turn y where y.game_id = g and y.n = r.n and y.seat = p.x and y.k = 'laugh')),
    -- the laughs for me at once, all of them when I have chosen myself
    'laughs', coalesce((select jsonb_agg(jsonb_build_object('by', x.seat, 's', x.body -> 's', 'i', x.body -> 'i', 'at', x.at) order by x.at) from public.ring_turn x where x.game_id = g and x.n = r.n and x.k = 'laugh' and x.body ->> 's' is not null and (voted or x.body ->> 's' = s::text)), '[]'::jsonb));
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'fire\_%' or p.proname in ('ring_done','ring_last','ring_more','ring_kick_votes','ring_may','ring_pick','ring_hook','ring_who','ring_need','ring_way','ring_enough','ring_full','ring_now','ring_step','ring_go','ring_next','ring_mark','ring_json','ring_care','ring_exit','ring_peek','ring_sit','ring_one','ring_seen','ring_turn_put','ring_add','ring_tell')) loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('fire_write','fire_mine','fire_drop','ring_next','ring_sit','ring_one','ring_seen','ring_turn_put','ring_add') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname = 'ring_peek' then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;

select 'three are enough' what, (select least = 3 from public.ring_kind where kind = 'fire') ok
union all select 'the inner rooms are shut', not has_function_privilege('authenticated', 'public.ring_step(uuid,int)', 'execute') and not has_function_privilege('authenticated', 'public.fire_view(uuid,int,uuid,smallint)', 'execute') and not has_function_privilege('anon', 'public.ring_next(uuid,int,int)', 'execute')
union all select 'the host has one button', has_function_privilege('authenticated', 'public.ring_next(uuid,int,int)', 'execute')
union all select 'no round has a clock', not exists (select 1 from public.ring_round r where r.done_at is null and r.due_at is not null);
