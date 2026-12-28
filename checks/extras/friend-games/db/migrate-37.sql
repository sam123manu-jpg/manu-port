-- Happember: a game has rounds, a host and a winner (28 Dec 2026). NOT RUN on the real database yet.
-- Runs after migrate-35 (the round rule, ring_go) and migrate-36 (friends without an account) and works for every game that sits on ring. Safe to run twice. Way back: undo-37.sql, then migrate-35 once more
-- Manu decided on 27 Dec 2026: the host says how many rounds. Who wins the set wins the game, and winning feeds Ember's flame next to the laughs. No timer, nobody is thrown out for being slow.
--   A host who goes may choose the next one, else it is one of the friends by chance. Taking somebody out is a vote of more than half of the other players, never one person alone. A game that nobody joined can be ended. A friendly nudge for who has not played in some time.
-- ring_game.data: count = so many rounds (none = goes on for ever, games from before), res = who won, again = the game that came after, ended = nobody ever came
begin;
set local lock_timeout = '4s';
do $$ begin if to_regprocedure('public.ring_next(uuid,int,int)') is null then raise exception 'migrate-35 is missing'; end if; if to_regprocedure('public.ring_me()') is null then raise exception 'migrate-36 is missing'; end if; end $$;

create table if not exists public.ring_vote (          -- "go on without Tom": who says so
  game_id uuid not null,
  seat    smallint not null,
  who     smallint not null,
  at      timestamptz not null default now(),
  primary key (game_id, who, seat),
  foreign key (game_id, seat) references public.ring_seat (game_id, seat) on delete cascade,
  foreign key (game_id, who) references public.ring_seat (game_id, seat) on delete cascade,
  check (seat <> who)
);
create table if not exists public.ring_poke (          -- k: 'nudge' = a friendly one, 'still' = "are you still in?", once for each half of a round
  game_id uuid not null,
  n       integer not null,
  half    smallint not null,
  who     smallint not null,
  by_seat smallint,
  k       text not null check (k in ('nudge', 'still')),
  at      timestamptz not null default now(),
  foreign key (game_id, who) references public.ring_seat (game_id, seat) on delete cascade
);
create index if not exists ring_poke_game on public.ring_poke (game_id, who, at desc);
alter table public.ring_vote enable row level security;
alter table public.ring_poke enable row level security;
revoke all on public.ring_vote, public.ring_poke from public, anon, authenticated;

-- three rounds, until the host says something else
create or replace function public.ring_three() returns trigger language plpgsql security definer set search_path = '' as $$
begin new.data := '{"count":3}'::jsonb || new.data; return new; end $$;
drop trigger if exists ring_three on public.ring_game;
create trigger ring_three before insert on public.ring_game for each row execute function public.ring_three();

-- ---------- helpers, not callable from outside ----------
-- the half that everybody waits for right now: who has done it, who still owes it, who is in the middle of it, since when
create or replace function public.ring_half(g uuid) returns table (n int, half int, made smallint[], owes smallint[], busy smallint[], since timestamptz) language plpgsql stable security definer set search_path = '' as $$
declare r public.ring_round; h int; a smallint[]; b smallint[];
begin
  if not exists (select 1 from public.ring_game p where p.id = g and p.done_at is null) then return; end if;
  select * into r from public.ring_round x where x.game_id = g and x.done_at is null order by x.n limit 1; if r.n is null then return; end if;
  h := case when r.open_at is null then 1 else 2 end;
  a := array(select x from unnest(public.ring_who(g, 'in', r.n, h)) x intersect select x from unnest(public.ring_people(g)) x order by 1);
  b := array(select x from unnest(public.ring_who(g, 'sit', r.n, h)) x intersect select x from unnest(public.ring_people(g)) x except select x from unnest(a) x order by 1);
  return query select r.n, h, a, b, public.ring_who(g, 'busy', r.n, h), case when h = 2 then r.open_at else greatest(r.began_at, (select x.done_at from public.ring_round x where x.game_id = g and x.n = r.n - 1)) end;
end $$;
create or replace function public.ring_hostseat(g uuid) returns smallint language sql stable security definer set search_path = '' as $$
  select s.seat from public.ring_game p join public.ring_seat s on s.game_id = p.id and s.user_id = p.maker_id and s.left_at is null where p.id = g $$;
-- the next host: by chance, one of those who played in this round or the one before. Nobody did: one who has come. A friend without an account can not be it, a game belongs to an account
create or replace function public.ring_pick(g uuid) returns uuid language sql volatile security definer set search_path = '' as $$
  select s.user_id from public.ring_seat s where s.game_id = g and s.user_id is not null and s.left_at is null
   order by exists (select 1 from public.ring_turn t where t.game_id = g and t.seat = s.seat and t.n >= (select max(x.n) - 1 from public.ring_round x where x.game_id = g and (x.open_at is not null or exists (select 1 from public.ring_turn y where y.game_id = g and y.n = x.n)))) desc, s.joined_at is not null desc, random() limit 1 $$;
-- who may press "go on": the host. With two in the game also the other one, once the answers are open: a vote of one against one makes no sense, and nobody shall be stuck behind a friend who sleeps
create or replace function public.ring_may(g uuid, n int, s smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.ring_hostseat(g) is null or s = public.ring_hostseat(g) or (cardinality(public.ring_people(g)) = 2 and exists (select 1 from public.ring_half(g) w where w.half = 2 and s = any (w.made))), false) $$;
-- this person moves, or says "I'm here": the votes about them go. The end of a half (no seat) changes nothing, a vote may take days
create or replace function public.ring_kick_votes(g uuid, s smallint default null) returns void language sql security definer set search_path = '' as $$
  delete from public.ring_vote v where v.game_id = g and v.who = s $$;
-- is this the last round?
create or replace function public.ring_last(g uuid, n int) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(ring_last.n >= (select (p.data ->> 'count')::int from public.ring_game p where p.id = g), false) $$;
-- the lanterns of each seat, and how often somebody laughed because of them
create or replace function public.ring_score(g uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'score', coalesce((select jsonb_object_agg(q.k, q.v) from (select e.key k, sum(e.value::int) v from public.ring_round r cross join lateral jsonb_each_text(case when jsonb_typeof(r.data -> 'win') = 'object' then r.data -> 'win' else '{}'::jsonb end) e where r.game_id = g and r.done_at is not null group by 1) q), '{}'::jsonb),
    'laughs', coalesce((select jsonb_object_agg(q.k, q.v) from (select coalesce(t.body ->> 's', t.body ->> 'to') k, count(*) v from public.ring_turn t where t.game_id = g and t.k = 'laugh' and coalesce(t.body ->> 's', t.body ->> 'to') is not null group by 1) q), '{}'::jsonb)) $$;
-- the game is over: most lanterns, then most laughs, then they share it. Kept once, so that a late laugh never changes who won
create or replace function public.ring_finish(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare p public.ring_game; z jsonb; w smallint[]; a smallint[]; by_ text; played int; s record; fed smallint[] := '{}';
begin
  select * into p from public.ring_game x where x.id = g for update;
  if p.id is null or p.done_at is not null then return; end if;
  z := public.ring_score(g);
  a := public.ring_people(g);
  select array_agg(x order by x) into w from unnest(a) x where coalesce((z -> 'score' ->> x::text)::int, 0) = (select max(coalesce((z -> 'score' ->> y::text)::int, 0)) from unnest(a) y);
  by_ := 'stars';                                                         -- stars = the lanterns on the page
  if cardinality(w) > 1 then
    by_ := 'laughs';
    a := w; select array_agg(x order by x) into w from unnest(a) x where coalesce((z -> 'laughs' ->> x::text)::int, 0) = (select max(coalesce((z -> 'laughs' ->> y::text)::int, 0)) from unnest(a) y);
    if cardinality(w) > 1 then by_ := 'shared'; end if;
  end if;
  -- no lantern for anybody and no laugh either: nobody won this one
  if z -> 'score' = '{}'::jsonb and by_ = 'shared' then w := null; by_ := 'nobody'; end if;
  update public.ring_game x set done_at = now(), at = now(), code = null, free = 0, data = x.data || jsonb_build_object('res', z || jsonb_build_object('win', coalesce(to_jsonb(w), '[]'::jsonb), 'by', by_)) where x.id = g;
  delete from public.ring_vote v where v.game_id = g;
  -- a win feeds the flame: one spark, five a day at most, and only for a real game: three who played, or two over three rounds
  select count(distinct t.seat) into played from public.ring_turn t where t.game_id = g;
  if played >= 3 or played = 2 and (select count(*) from public.ring_round x where x.game_id = g and x.done_at is not null) >= 3 then
    for s in select x.user_id, x.seat from public.ring_seat x where x.game_id = g and x.seat = any (w) and x.user_id is not null loop
      if (select count(*) from public.laugh l join public.ring_game q on q.id = l.ref where l.to_user = s.user_id and l.by_user is null and l.at > now() - interval '24 hours') < 5 then perform public.laugh_spark(s.user_id, p.kind, g); fed := fed || s.seat; end if;
    end loop; end if;
  -- the page says so to those who got one
  if fed <> '{}' then update public.ring_game x set data = jsonb_set(x.data, '{res,fed}', to_jsonb(fed)) where x.id = g; end if;
end $$;
-- a round is over. true = the next one comes
create or replace function public.ring_done(g uuid, n int) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.ring_last(g, n) then return true; end if;
  perform public.ring_finish(g);
  return false;
end $$;
-- out of the game: leaves, or was voted out. It was the host: the next one is who the host chose, or one by chance
create or replace function public.ring_go_out(g uuid, s smallint, next_ uuid default null) returns void language plpgsql security definer set search_path = '' as $$
declare host boolean := s = public.ring_hostseat(g);
begin
  delete from public.ring_vote v where v.game_id = g and (v.who = s or v.seat = s);
  perform public.ring_exit(g, s);
  if host then update public.ring_game p set maker_id = coalesce(next_, public.ring_pick(g)), at = now() where p.id = g; end if;
  perform public.ring_go(g);
end $$;

-- ---------- what the page gets with every game ----------
create or replace function public.ring_more(g uuid, u uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare p public.ring_game; w record; me smallint; host smallint; o jsonb; el int; nu smallint[]; ou smallint[];
begin
  select * into p from public.ring_game x where x.id = g;
  select s.seat into me from public.ring_seat s where s.game_id = g and (s.user_id = u or (s.user_id is null and s.guest = u)) and s.left_at is null;
  host := public.ring_hostseat(g);
  o := jsonb_strip_nulls(jsonb_build_object('count', p.data -> 'count', 'host', host, 'res', p.data -> 'res', 'again', p.data -> 'again')) || public.ring_score(g);
  if p.done_at is not null or me is null then return o; end if;
  select * into w from public.ring_half(g);
  if w.n is null then return o; end if;
  -- alone so far: the game can be ended
  o := o || jsonb_build_object('may', public.ring_may(g, w.n, me), 'owes', to_jsonb(w.owes), 'alone', not exists (select 1 from public.ring_seat s where s.game_id = g and s.seat <> me and s.joined_at is not null and s.left_at is null));
  if exists (select 1 from public.ring_vote v where v.game_id = g and v.who = me) then o := o || '{"still":true}'; end if;
  if exists (select 1 from public.ring_poke k where k.game_id = g and k.who = me and k.k = 'nudge' and k.n = w.n and k.half = w.half) and me = any (w.owes) then
    o := o || jsonb_build_object('knock', (select k.by_seat from public.ring_poke k where k.game_id = g and k.who = me and k.k = 'nudge' order by k.at desc limit 1)); end if;
  -- the only one with an account: nobody can take them out, the game would be gone for all. The page says how to go on
  if public.ring_only(g) is distinct from null and public.ring_only(g) <> me then o := o || jsonb_build_object('only', public.ring_only(g)); end if;
  select array_agg(x) into ou from unnest(public.ring_people(g)) x where public.ring_votable(g, x, me);
  o := o || jsonb_build_object('need', public.ring_votes_need(g)) || jsonb_build_object('out', coalesce((select jsonb_object_agg(x, jsonb_build_object('n', (select count(*) from public.ring_vote v where v.game_id = g and v.who = x), 'mine', exists (select 1 from public.ring_vote v where v.game_id = g and v.who = x and v.seat = me))) from unnest(ou) x), '{}'::jsonb));
  if not me = any (w.made) then return o; end if;
  select array_agg(x) into nu from unnest(w.owes) x where public.ring_nudgable(g, x, w.since);
  return o || jsonb_build_object('nudge', coalesce(to_jsonb(nu), '[]'::jsonb),
    'nudged', coalesce((select jsonb_agg(distinct k.who) from public.ring_poke k where k.game_id = g and k.k = 'nudge' and k.at > now() - interval '20 hours' and k.who = any (w.owes)), '[]'::jsonb));
end $$;
-- somebody has not played in some time: three hours since the turn came or they sat down, and no nudge in the last day
create or replace function public.ring_nudgable(g uuid, s smallint, since timestamptz) returns boolean language sql stable security definer set search_path = '' as $$
  select greatest(ring_nudgable.since, (select x.joined_at from public.ring_seat x where x.game_id = g and x.seat = s)) < now() - interval '3 hours'
     and not exists (select 1 from public.ring_poke k where k.game_id = g and k.who = s and k.k = 'nudge' and k.at > now() - interval '20 hours') $$;
-- the vote to take somebody out: any time, about anybody, the host too. More than half of the OTHER players say so: two of three, two of four, three of five, three of six. The last vote that is needed does it at once.
-- With two in the game there is no vote
create or replace function public.ring_only(g uuid) returns smallint language sql stable security definer set search_path = '' as $$
  select case when count(*) = 1 then min(s.seat) end from public.ring_seat s where s.game_id = g and s.left_at is null and s.user_id is not null $$;
create or replace function public.ring_votable(g uuid, s smallint, me smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(s <> me and s = any (public.ring_people(g)) and me = any (public.ring_people(g)) and cardinality(public.ring_people(g)) >= 3 and s is distinct from public.ring_only(g) and exists (select 1 from public.ring_game p where p.id = g and p.done_at is null), false) $$;
create or replace function public.ring_votes_need(g uuid) returns int language sql stable security definer set search_path = '' as $$
  select ((cardinality(public.ring_people(g)) - 1) / 2 + 1)::int $$;

-- ---------- what the page calls ----------
create or replace function public.ring_rounds(g uuid, count int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.ring_game; low int; k public.ring_kind; top int;
begin
  select * into p from public.ring_game x where x.id = g for update;
  if p.id is null or p.maker_id is distinct from auth.uid() or public.ring_mine(g) is null then raise exception 'not your game'; end if;
  if p.done_at is not null then raise exception 'it is over'; end if;
  if ring_rounds.count is null or ring_rounds.count not between 1 and 9 then raise exception 'one to nine'; end if;
  -- never below a round that somebody has played in
  select coalesce(max(x.n), 1) into low from public.ring_round x where x.game_id = g and (x.open_at is not null or exists (select 1 from public.ring_turn t where t.game_id = g and t.n = x.n));
  if ring_rounds.count < low then raise exception 'already played'; end if;
  update public.ring_game x set data = x.data || jsonb_build_object('count', ring_rounds.count), at = now() where x.id = g;
  delete from public.ring_round x where x.game_id = g and x.n > ring_rounds.count;
  select * into k from public.ring_kind x where x.kind = p.kind;
  select max(x.n) into top from public.ring_round x where x.game_id = g;
  if not exists (select 1 from public.ring_round x where x.game_id = g and x.done_at is null) then
    if top >= ring_rounds.count then perform public.ring_finish(g); else execute format('select public.%I($1, $2)', p.kind || '_new') using g, top + 1; end if;
  -- more rounds than before, in a game where the next one begins while this one is still open
  elsif k.early and top < ring_rounds.count and exists (select 1 from public.ring_round x where x.game_id = g and x.n = top and x.open_at is not null) then execute format('select public.%I($1, $2)', p.kind || '_new') using g, top + 1; end if;
  return public.ring_out(g);
end $$;
create or replace function public.ring_vote_put(g uuid, who int, yes boolean default true) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me smallint := public.ring_mine(g); w record; have int; s smallint := who::smallint; u uuid;
begin
  if me is null then raise exception 'no seat'; end if;
  perform 1 from public.ring_game p where p.id = g for update;
  if not coalesce(yes, true) then delete from public.ring_vote v where v.game_id = g and v.seat = me and v.who = s; return public.ring_out(g); end if;
  if not public.ring_votable(g, s, me) then raise exception 'not now'; end if;
  insert into public.ring_vote (game_id, seat, who) values (g, me, s) on conflict do nothing;
  select * into w from public.ring_half(g);
  select count(*) into have from public.ring_vote v where v.game_id = g and v.who = s and v.seat = any (public.ring_people(g));
  if have >= public.ring_votes_need(g) then perform public.ring_go_out(g, s);
  elsif not exists (select 1 from public.ring_poke k where k.game_id = g and k.who = s and k.k = 'still' and k.n = w.n and k.half = w.half) then
    -- "are you still in?", once for each half
    insert into public.ring_poke (game_id, n, half, who, by_seat, k) values (g, w.n, w.half, s, me, 'still');
    select x.user_id into u from public.ring_seat x where x.game_id = g and x.seat = s;
    if u is not null then perform public.push_add(u, case when public.cir_linked(u, auth.uid()) then auth.uid() end, 'still', g, '0 seconds'); end if;
  end if;
  return public.ring_out(g);
end $$;
create or replace function public.ring_here(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if public.ring_mine(g) is not null then perform public.ring_kick_votes(g, public.ring_mine(g)); end if;
  return public.ring_out(g);
end $$;
-- a friendly nudge. told = false: this phone can not be reached from here, so the page offers a line to send yourself
create or replace function public.ring_nudge(g uuid, who int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me smallint := public.ring_mine(g); w record; s smallint := who::smallint; u uuid; told boolean;
begin
  if me is null then raise exception 'no seat'; end if;
  perform 1 from public.ring_game p where p.id = g for update;
  select * into w from public.ring_half(g);
  if w.n is null or not me = any (w.made) or not s = any (w.owes) then raise exception 'not now'; end if;
  if not public.ring_nudgable(g, s, w.since) then raise exception 'nudged'; end if;
  insert into public.ring_poke (game_id, n, half, who, by_seat, k) values (g, w.n, w.half, s, me, 'nudge');
  select x.user_id into u from public.ring_seat x where x.game_id = g and x.seat = s;
  told := exists (select 1 from public.push_on o join public.push_me m on m.user_id = o.user_id where o.user_id = u and m.games) and not exists (select 1 from public.circle_people c where c.owner_id = u and c.person_id = auth.uid() and c.quiet);
  if told then perform public.push_add(u, case when public.cir_linked(u, auth.uid()) then auth.uid() end, 'nudge', g, '0 seconds'); end if;
  return public.ring_out(g) || jsonb_build_object('told', told);
end $$;
-- the host goes, the game stays. next = the seat of the friend who shall be host, null = by chance
create or replace function public.ring_abandon(g uuid, next int default null) returns void language plpgsql security definer set search_path = '' as $$
declare me smallint := public.ring_mine(g); u uuid;
begin
  if me is null then return; end if;
  perform 1 from public.ring_game p where p.id = g for update;
  if ring_abandon.next is not null then
    if me is distinct from public.ring_hostseat(g) then raise exception 'not your game'; end if;
    select s.user_id into u from public.ring_seat s where s.game_id = g and s.seat = ring_abandon.next and s.seat <> me and s.left_at is null;
    if u is null then raise exception 'nobody there'; end if;
  end if;
  perform public.ring_go_out(g, me, u);
end $$;
-- nobody ever came: the game is over for good. Its links stay known, so that who opens one later reads that it is no longer available
create or replace function public.ring_end(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare p public.ring_game; me smallint := public.ring_mine(g);
begin
  select * into p from public.ring_game x where x.id = g for update;      -- ring_sit takes the same lock: who is first, counts
  if p.id is null or me is null or p.maker_id is distinct from auth.uid() then raise exception 'not your game'; end if;
  if p.done_at is not null then raise exception 'it is over'; end if;
  if exists (select 1 from public.ring_seat s where s.game_id = g and s.seat <> me and s.joined_at is not null and s.left_at is null) then raise exception 'somebody came'; end if;
  update public.circle_invites i set ended_at = now() where i.ended_at is null and i.group_id is null and (i.code = p.code or i.code in (select s.code from public.ring_seat s where s.game_id = g and s.code is not null));
  delete from public.push_news n where n.ref = g and n.kind in ('ring', 'nudge', 'still');
  update public.ring_seat s set left_at = now() where s.game_id = g and s.left_at is null;
  update public.ring_game x set done_at = now(), at = now(), free = 0, data = x.data || '{"ended":true}' where x.id = g;
end $$;
-- a friend without an account can sit in more than one game: the first one, and the one after it. The account brings all of them along
create or replace function public.ring_brought() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.ring_seat s set user_id = new.user_id, guest = null, name = null where s.guest = old.guest and s.user_id is null and s.left_at is null and s.game_id <> new.game_id
    and not exists (select 1 from public.ring_seat x where x.game_id = s.game_id and x.user_id = new.user_id);
  return null;
end $$;
drop trigger if exists ring_brought on public.ring_seat;
create trigger ring_brought after update of user_id on public.ring_seat for each row when (old.user_id is null and new.user_id is not null and old.guest is not null) execute function public.ring_brought();
-- the same people, any game, and who taps is the host. Two tap at the same moment: the second one lands in the game of the first
create or replace function public.ring_again(g uuid, kind text, id uuid, count int default null, tz text default 'UTC') returns jsonb language plpgsql security definer set search_path = '' as $$
declare me smallint := public.ring_mine(g); u uuid := auth.uid(); p public.ring_game; k public.ring_kind; s record; i int := 1; old uuid;
begin
  if me is null then raise exception 'no seat'; end if;
  select * into p from public.ring_game x where x.id = g for update;
  if p.done_at is null then raise exception 'not over'; end if;
  old := (p.data ->> 'again')::uuid;
  if old is not null and exists (select 1 from public.ring_game x where x.id = old and x.done_at is null) and public.ring_mine(old) is not null then return public.ring_out(old) || '{"theirs":true}'; end if;
  select * into k from public.ring_kind q where q.kind = ring_again.kind;
  if k.kind is null then raise exception 'no such game'; end if;
  perform 1 from public.circle_me c where c.user_id = u for update;
  if public.ring_places(u, k.kind) >= k.places then raise exception 'six games'; end if;
  if (select count(*) from public.ring_game x where x.began_by = u and x.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  if (select count(*) from public.ring_seat x where x.game_id = g and x.left_at is null and (x.user_id is not null or x.guest is not null)) < k.least then raise exception 'too few'; end if;
  insert into public.ring_game (id, kind, maker_id, began_by, tz, data) values (ring_again.id, k.kind, u, u, coalesce((select t.name from pg_catalog.pg_timezone_names t where t.name = ring_again.tz limit 1), 'UTC'), jsonb_build_object('count', greatest(1, least(9, coalesce(ring_again.count, (p.data ->> 'count')::int, 3)))));
  insert into public.ring_seat (game_id, seat, user_id, joined_at, seen_at) values (ring_again.id, 0, u, now(), now());
  -- everybody who still sat there. Not who has blocked me or whom I have blocked
  for s in select x.user_id, x.guest, x.name from public.ring_seat x where x.game_id = g and x.left_at is null and (x.user_id is not null or x.guest is not null) and x.user_id is distinct from u
      and not exists (select 1 from public.circle_blocks b where x.user_id is not null and ((b.owner_id = u and b.person_id = x.user_id) or (b.owner_id = x.user_id and b.person_id = u))) order by x.seat limit k.most - 1 loop
    insert into public.ring_seat (game_id, seat, user_id, guest, name) values (ring_again.id, i, s.user_id, s.guest, case when s.guest is not null then s.name end); i := i + 1;
  end loop;
  update public.ring_game x set data = x.data || jsonb_build_object('again', ring_again.id) where x.id = g;
  perform public.ring_go(ring_again.id);
  return public.ring_out(ring_again.id);
end $$;

-- a friend without an account who came along from the game before has no link of his own. That is no empty chair
do $m$ declare s text := pg_get_functiondef('public.ring_json(uuid,uuid)'::regprocedure); a text := '(s.user_id is null and s.code is null)'; begin
  if position('(s.user_id is null and s.guest is null and s.code is null)' in s) > 0 then return; end if;
  if position(a in s) = 0 then raise exception 'ring_json is different'; end if;
  execute replace(s, a, '(s.user_id is null and s.guest is null and s.code is null)');
end $m$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('ring_three','ring_half','ring_hostseat','ring_pick','ring_may','ring_kick_votes','ring_last','ring_score','ring_finish','ring_done','ring_go_out','ring_more','ring_nudgable','ring_votable','ring_only','ring_brought','ring_votes_need','ring_rounds','ring_vote_put','ring_here','ring_nudge','ring_abandon','ring_end','ring_again') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('ring_rounds','ring_vote_put','ring_here','ring_nudge','ring_abandon','ring_end','ring_again') then execute format('grant execute on function %s to authenticated', f.n); end if;
  end loop; end $$;
commit;

select 'the inner rooms are shut' what, not has_function_privilege('authenticated', 'public.ring_go_out(uuid,smallint,uuid)', 'execute') and not has_function_privilege('authenticated', 'public.ring_finish(uuid)', 'execute') and not has_table_privilege('authenticated', 'public.ring_vote', 'select') ok
union all select 'visitors can not vote', not has_function_privilege('anon', 'public.ring_vote_put(uuid,int,boolean)', 'execute')
union all select 'a new game has three rounds', exists (select 1 from pg_trigger where tgname = 'ring_three');
