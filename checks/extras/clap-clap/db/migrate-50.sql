-- Happember: Clap Clap, the duel of hand signs (2 Jan 2027). NOT RUN on the real database yet. After migrate-41. Safe to run twice. Way back: undo-50.sql
-- It sits on ring like the other games with friends (kind "clap"), with ONE round for each game: half 1 = who is in, half 2 = the duels. So host, links, guests, votes, leaving and the end are the ones every game has.
--   the matches lie in clap_match. Two people: one match. Three to sixteen: rounds of short duels, winners meet winners and losers meet losers, and in the last round the two best play the final and everybody else plays for a place. So it fits any number who come by one link. An odd number: one Ember fills in, never twice for the same friend if it can be helped
--   a sign belongs to one numbered beat of one match. It is shown to nobody until both are there. Twice the same, two windows, too late: nothing happens
--   seats in a match: 0 and up = a friend, -1 to -9 = an Ember, -10 and below = an Ember who plays for friend number (-10 - seat), because that friend left or is away
--   signs: 0 charge, 1 shield, 2 mirror, 3 big shield, 4 fireball (2), 5 beam (3), 6 comet (5), 7 sunrise (10)
--   both begin with ten health and no charge. A hit takes as much health, and as many charges, as the attack costs. Who has no health left has lost
--   the last breath: very rarely the hit that should end a friend leaves them one health and at least four charges. Who has died often without it gets it sooner (clap_chance, clap_luck)
begin;
set local lock_timeout = '4s';
do $$ begin if to_regprocedure('public.ring_opened(uuid)') is null then raise exception 'migrate-41 is missing'; end if; end $$;
-- a link of a game could bring seven at most
alter table public.ring_game drop constraint if exists ring_game_free_check, add constraint ring_game_free_check check (free between 0 and 15);
insert into public.ring_kind (kind, least, most, places) values ('clap', 2, 16, 6) on conflict (kind) do update set least = excluded.least, most = excluded.most, places = excluded.places;

create table if not exists public.clap_match (
  game_id uuid not null references public.ring_game(id) on delete cascade,
  no      smallint not null,
  rnd     smallint not null,                       -- which round of the tournament
  a       smallint, b smallint,
  trn     boolean not null default false,          -- part of a tournament
  st      text not null default 'wait' check (st in ('wait', 'run', 'done')),
  beat    int not null default 1,                  -- the sign that is asked for now
  ca      smallint not null default 0, cb smallint not null default 0,
  ha      smallint not null default 10 check (ha between 0 and 10), hb smallint not null default 10 check (hb between 0 and 10),   -- health
  la      boolean not null default false, lb boolean not null default false,                                                     -- has had the last breath in this duel
  sa      smallint, sb smallint,                   -- SECRET until both are there
  log     jsonb not null default '[]',             -- [[0|1|2 who got the last breath, sign a, sign b, charges a, charges b, 0|1|2 who landed a hit, health a, health b]]
  won     smallint,                                -- 1 = a, 2 = b
  at      timestamptz not null default now(),
  show_at timestamptz not null default now(),      -- both phones open the signs at this moment
  place   smallint,                                -- the winner takes this place, the loser the next one
  primary key (game_id, no)
);
create table if not exists public.clap_pol (a smallint, b smallint, p smallint[] not null, primary key (a, b));
create table if not exists public.clap_climb (
  user_id uuid primary key references auth.users(id) on delete cascade,
  best int not null default 0 check (best between 0 and 9999), camp int not null default 0 check (camp between 0 and 999), sun boolean not null default false, at timestamptz not null default now());
-- how often somebody has lost a duel since their last breath
create table if not exists public.clap_luck (user_id uuid primary key references auth.users(id) on delete cascade, n int not null default 0);
do $$ declare t text; begin foreach t in array array['clap_match','clap_pol','clap_climb','clap_luck'] loop
  execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from public, anon, authenticated', t); end loop; end $$;
insert into public.clap_pol (a, b, p) values
(0,0,'{100,0,0,0,0,0,0,0}'),(1,0,'{100,0,0,0,0,0,0,0}'),(0,1,'{100,0,0,0,0,0,0,0}'),(1,1,'{100,0,0,0,0,0,0,0}'),
(2,0,'{67,0,0,0,33,0,0,0}'),(0,2,'{66,34,0,0,0,0,0,0}'),(2,1,'{84,0,0,0,16,0,0,0}'),(1,2,'{52,48,0,0,0,0,0,0}'),
(2,2,'{34,53,0,0,13,0,0,0}'),(3,0,'{0,0,0,0,0,100,0,0}'),(0,3,'{100,0,0,0,0,0,0,0}'),(3,1,'{76,0,0,0,20,4,0,0}'),
(1,3,'{75,0,25,0,0,0,0,0}'),(3,2,'{37,44,0,0,0,19,0,0}'),(2,3,'{56,0,38,0,6,0,0,0}'),(3,3,'{43,0,43,0,0,15,0,0}'),
(4,0,'{0,0,0,0,0,100,0,0}'),(0,4,'{100,0,0,0,0,0,0,0}'),(4,1,'{82,0,0,0,0,18,0,0}'),(1,4,'{81,0,19,0,0,0,0,0}'),
(4,2,'{32,50,0,0,0,18,0,0}'),(2,4,'{61,0,32,0,7,0,0,0}'),(4,3,'{37,0,47,0,0,16,0,0}'),(3,4,'{49,0,38,0,0,13,0,0}'),
(4,4,'{44,0,44,0,0,13,0,0}'),(5,0,'{0,0,0,0,0,0,100,0}'),(0,5,'{100,0,0,0,0,0,0,0}'),(5,1,'{64,0,0,0,12,0,24,0}'),
(1,5,'{62,0,12,25,0,0,0,0}'),(5,2,'{22,47,0,0,14,0,16,0}'),(2,5,'{47,0,14,34,4,0,0,0}'),(5,3,'{32,0,46,0,0,13,8,0}'),
(3,5,'{34,0,12,42,0,12,0,0}'),(5,4,'{38,0,45,0,0,12,5,0}'),(4,5,'{33,0,12,43,0,12,0,0}'),(5,5,'{28,0,8,49,0,11,4,0}'),
(6,0,'{0,0,0,0,0,0,100,0}'),(0,6,'{100,0,0,0,0,0,0,0}'),(6,1,'{64,0,0,0,0,9,27,0}'),(1,6,'{61,0,9,30,0,0,0,0}'),
(6,2,'{18,50,0,0,12,0,20,0}'),(2,6,'{47,0,11,38,3,0,0,0}'),(6,3,'{28,0,46,0,0,13,12,0}'),(3,6,'{37,0,12,42,0,9,0,0}'),
(6,4,'{33,0,47,0,0,12,8,0}'),(4,6,'{32,0,10,49,0,10,0,0}'),(6,5,'{24,3,3,53,0,11,6,0}'),(5,6,'{25,0,9,53,6,3,3,0}'),
(6,6,'{26,0,5,55,0,10,4,0}'),(7,0,'{0,0,0,0,0,0,100,0}'),(0,7,'{100,0,0,0,0,0,0,0}'),(7,1,'{59,0,0,0,0,6,35,0}'),
(1,7,'{55,0,6,39,0,0,0,0}'),(7,2,'{14,47,0,0,11,0,28,0}'),(2,7,'{42,0,8,45,5,0,0,0}'),(7,3,'{24,0,48,0,0,12,16,0}'),
(3,7,'{36,0,8,48,0,8,0,0}'),(7,4,'{29,0,49,0,0,11,10,0}'),(4,7,'{33,0,8,51,0,8,0,0}'),(7,5,'{20,0,5,55,6,5,8,0}'),
(5,7,'{26,0,7,57,5,3,2,0}'),(7,6,'{23,0,3,58,0,10,5,0}'),(6,7,'{23,0,7,57,7,2,4,0}'),(7,7,'{24,0,4,60,0,9,4,0}'),
(8,0,'{0,0,0,0,0,0,100,0}'),(0,8,'{100,0,0,0,0,0,0,0}'),(8,1,'{0,0,0,0,0,1,99,0}'),(1,8,'{0,0,0,100,0,0,0,0}'),
(8,2,'{10,46,0,0,10,0,34,0}'),(2,8,'{49,0,6,43,2,0,0,0}'),(8,3,'{20,0,49,0,0,10,21,0}'),(3,8,'{34,0,7,52,0,7,0,0}'),
(8,4,'{25,0,51,0,0,10,13,0}'),(4,8,'{31,0,7,54,0,9,0,0}'),(8,5,'{18,4,0,57,0,10,10,0}'),(5,8,'{24,0,6,58,7,3,2,0}'),
(8,6,'{20,1,2,60,0,9,7,0}'),(6,8,'{22,0,5,59,8,2,3,0}'),(8,7,'{21,1,3,61,0,9,6,0}'),(7,8,'{19,0,5,60,10,1,5,0}'),
(8,8,'{20,0,0,63,0,11,6,0}'),(9,0,'{0,0,0,0,0,0,100,0}'),(0,9,'{100,0,0,0,0,0,0,0}'),(9,1,'{0,0,0,0,0,1,99,0}'),
(1,9,'{0,0,0,100,0,0,0,0}'),(9,2,'{8,52,0,0,7,0,33,0}'),(2,9,'{46,0,5,42,7,0,0,0}'),(9,3,'{15,0,55,0,0,9,21,0}'),
(3,9,'{33,0,6,46,0,14,0,0}'),(9,4,'{19,0,60,0,0,8,13,0}'),(4,9,'{29,0,4,47,0,19,0,0}'),(9,5,'{13,5,0,64,0,8,10,0}'),
(5,9,'{18,0,2,53,20,2,4,0}'),(9,6,'{14,0,7,64,0,8,8,0}'),(6,9,'{15,0,2,53,24,0,7,0}'),(9,7,'{14,0,5,67,0,8,6,0}'),
(7,9,'{12,0,0,52,26,0,10,0}'),(9,8,'{16,0,6,64,0,0,14,0}'),(8,9,'{8,0,0,52,27,0,13,0}'),(9,9,'{19,0,0,41,0,0,40,0}'),
(10,0,'{0,0,0,0,0,0,0,100}'),(0,10,'{100,0,0,0,0,0,0,0}'),(10,1,'{0,0,0,0,0,0,0,100}'),(1,10,'{0,0,0,100,0,0,0,0}'),
(10,2,'{0,0,0,0,0,0,0,100}'),(2,10,'{100,0,0,0,0,0,0,0}'),(10,3,'{0,0,0,0,0,0,0,100}'),(3,10,'{100,0,0,0,0,0,0,0}'),
(10,4,'{0,0,0,0,0,0,0,100}'),(4,10,'{100,0,0,0,0,0,0,0}'),(10,5,'{0,0,0,0,0,0,0,100}'),(5,10,'{0,0,0,100,0,0,0,0}'),
(10,6,'{0,0,0,0,0,0,0,100}'),(6,10,'{0,0,0,0,100,0,0,0}'),(10,7,'{0,0,0,0,0,0,0,100}'),(7,10,'{0,100,0,0,0,0,0,0}'),
(10,8,'{0,0,0,0,0,0,0,100}'),(8,10,'{0,0,0,0,100,0,0,0}'),(10,9,'{0,0,0,0,0,0,0,100}'),(9,10,'{0,0,0,0,100,0,0,0}'),
(10,10,'{0,0,0,0,0,0,0,100}')
on conflict (a, b) do update set p = excluded.p;

-- ---------- the rules of one beat ----------
create or replace function public.clap_cost(s int) returns int language sql immutable set search_path = '' as $$ select (array[0,0,1,1,2,3,5,10])[s + 1] $$;
-- no rule against hiding is needed: who only hides gives the other one the time for ten charges, and nothing stops a Sunrise
create or replace function public.clap_may(s int, c int) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(s between 0 and 7 and public.clap_cost(s) <= c and not (s = 0 and c >= 10), false) $$;
-- 0 = nobody is hit, 1 = a has hit b, 2 = b has hit a
create or replace function public.clap_hit(x int, y int) returns int language sql immutable set search_path = '' as $$
  select case when x >= 4 and y >= 4 then case when x > y then 1 when y > x then 2 else 0 end
    when x >= 4 then case when y = 0 then 1 when y = 1 then case when x = 4 then 0 else 1 end when y = 2 then case when x <= 5 then 2 else 1 end else case when x <= 6 then 0 else 1 end end
    when y >= 4 then case when x = 0 then 2 when x = 1 then case when y = 4 then 0 else 2 end when x = 2 then case when y <= 5 then 1 else 2 end else case when y <= 6 then 0 else 2 end end
    else 0 end $$;
-- what the hit takes, health and charges: what the attack costs. A Mirror gives back the attack that came
create or replace function public.clap_dmg(x int, y int) returns int language sql immutable set search_path = '' as $$
  select case public.clap_hit(x, y) when 1 then public.clap_cost(case when x = 2 then y else x end) when 2 then public.clap_cost(case when y = 2 then x else y end) else 0 end $$;
-- the last breath: one time in twenty. After twelve lost duels without it the chance climbs, after twenty it is six in ten, and seven in ten at most
create or replace function public.clap_chance(n int) returns float language sql immutable set search_path = '' as $$ select case when n <= 12 then .05 else least(.7, .05 + .55 * (n - 12) / 8.0) end $$;
create or replace function public.clap_breath(g uuid, seat int) returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare u uuid; k int; yes boolean;
begin
  if clap_breath.seat < 0 then return false; end if;   -- an Ember has no luck
  select s.user_id into u from public.ring_seat s where s.game_id = g and s.seat = clap_breath.seat;
  if u is null then return random() < public.clap_chance(0); end if;
  insert into public.clap_luck as l (user_id) values (u) on conflict (user_id) do update set n = l.n returning l.n into k;
  yes := random() < public.clap_chance(k);
  update public.clap_luck l set n = case when yes then 0 else l.n + 1 end where l.user_id = u;
  return yes;
end $$;
-- what an Ember does: mostly the best play, one time in four anything she can pay
create or replace function public.clap_ember(me int, you int) returns int language plpgsql volatile set search_path = '' as $$
declare p smallint[]; x float; i int; ok int[] := array(select s from generate_series(0, 7) s where public.clap_may(s, me)); tot int;
begin
  if random() > .25 then
    select q.p into p from public.clap_pol q where q.a = me and q.b = you;
    select sum(p[s + 1]) into tot from unnest(ok) s;
    if coalesce(tot, 0) > 0 then x := random() * tot; foreach i in array ok loop x := x - p[i + 1]; if x <= 0 and p[i + 1] > 0 then return i; end if; end loop; end if;
  end if;
  return ok[1 + floor(random() * cardinality(ok))::int];
end $$;

-- ---------- the table ----------
-- which friend a side belongs to: -12 is the Ember who plays for friend 2
create or replace function public.clap_of(s int) returns smallint language sql immutable set search_path = '' as $$ select (case when s <= -10 then -10 - s else s end)::smallint $$;
-- who stands where: most duels won first, then the health that was left. Only friends who are still in it
create or replace function public.clap_rank(g uuid) returns smallint[] language plpgsql stable security definer set search_path = '' as $$
begin return array(select i.s from unnest(public.clap_in(g, 1, 1)) i(s)
    left join lateral (select count(*) filter (where z.w) n, coalesce(sum(z.d), 0) d from (select public.clap_of(m.a) s, m.won = 1 w, m.ha - m.hb d from public.clap_match m where m.game_id = g and m.st = 'done'
      union all select public.clap_of(m.b), m.won = 2, m.hb - m.ha from public.clap_match m where m.game_id = g and m.st = 'done') z where z.s = i.s) q on true
    order by q.n desc, q.d desc, md5(g::text || i.s)); end $$;
-- the next round of a tournament. From the top down everybody gets the nearest one they have not met yet, so winners meet winners. The first duel of the last round is the final
create or replace function public.clap_next(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare l smallint[] := public.clap_rank(g); tot int := (select (p.data ->> 'rt')::int from public.ring_game p where p.id = g); r int := (select coalesce(max(m.rnd), 0) + 1 from public.clap_match m where m.game_id = g);
  n int := (select coalesce(max(m.no), 0) from public.clap_match m where m.game_id = g); x smallint; y smallint; e smallint; k int := 0;
begin
  if r > tot or cardinality(l) < 2 then return; end if;
  -- an odd number: an Ember comes for the last one in the row who has not had one
  if cardinality(l) % 2 = 1 then
    select q.s into e from unnest(l) with ordinality q(s, o) where q.o > 1 or r = 1 order by exists (select 1 from public.clap_match m where m.game_id = g and ((m.a = q.s and m.b between -9 and -1) or (m.b = q.s and m.a between -9 and -1))), q.o desc limit 1;
    l := array_remove(l, e); end if;
  while cardinality(l) > 1 loop
    x := l[1]; l := l[2:];
    select q.s into y from unnest(l) with ordinality q(s, o) order by exists (select 1 from public.clap_match m where m.game_id = g and (public.clap_of(m.a), public.clap_of(m.b)) in ((x, q.s), (q.s, x))), q.o limit 1;
    l := array_remove(l, y); k := k + 1;
    insert into public.clap_match (game_id, no, rnd, trn, a, b, st, show_at, place) values (g, n + k, r, true, x, y, 'run', now() + interval '1 second', case when r = tot then 2 * k - 1 end);
  end loop;
  if e is not null then k := k + 1; insert into public.clap_match (game_id, no, rnd, trn, a, b, st, show_at, place) values (g, n + k, r, true, e, -r, 'run', now() + interval '1 second', case when r = tot then 2 * k - 1 end); end if;
end $$;
-- one beat, if everything for it is there. Ember chooses in the same moment, from what both could see before
create or replace function public.clap_beat(g uuid, m int) returns void language plpgsql security definer set search_path = '' as $$
declare x public.clap_match; h int; d int; na int; nb int; va int; vb int; lk int := 0; fin int; live boolean;
begin
  select * into x from public.clap_match q where q.game_id = g and q.no = m for update;
  if x.st <> 'run' then return; end if;
  -- two Embers: nobody has to watch that
  if x.a < 0 and x.b < 0 then
    fin := 1 + floor(random() * 2)::int; va := 1 + floor(random() * 10)::int;
    update public.clap_match q set st = 'done', won = fin, ha = case when fin = 1 then va else 0 end, hb = case when fin = 2 then va else 0 end, at = now() where q.game_id = g and q.no = m;
  else
    if x.a < 0 and x.sb is not null then x.sa := public.clap_ember(x.ca, x.cb); end if;
    if x.b < 0 and x.sa is not null then x.sb := public.clap_ember(x.cb, x.ca); end if;
    if x.sa is null or x.sb is null then return; end if;
    h := public.clap_hit(x.sa, x.sb); d := public.clap_dmg(x.sa, x.sb);
    -- a charge that is hit does not count
    na := least(10, x.ca - public.clap_cost(x.sa) + case when x.sa = 0 and h <> 2 then 1 else 0 end); nb := least(10, x.cb - public.clap_cost(x.sb) + case when x.sb = 0 and h <> 1 then 1 else 0 end);
    va := x.ha; vb := x.hb;
    if h = 2 then va := greatest(0, va - d); na := greatest(0, na - d); elsif h = 1 then vb := greatest(0, vb - d); nb := greatest(0, nb - d); end if;
    if va = 0 and not x.la and public.clap_breath(g, x.a) then va := 1; na := greatest(4, na); lk := 1; end if;
    if vb = 0 and not x.lb and public.clap_breath(g, x.b) then vb := 1; nb := greatest(4, nb); lk := 2; end if;
    fin := case when vb = 0 then 1 when va = 0 then 2 end;
    live := x.a >= 0 and x.b >= 0;
    update public.clap_match q set sa = null, sb = null, log = x.log || jsonb_build_array(jsonb_build_array(lk, x.sa, x.sb, na, nb, h, va, vb)), beat = x.beat + 1,
      ca = na, cb = nb, ha = va, hb = vb, la = x.la or lk = 1, lb = x.lb or lk = 2,
      at = now(), show_at = now() + case when live then interval '650 milliseconds' else interval '0' end, st = case when fin is null then 'run' else 'done' end, won = fin
      where q.game_id = g and q.no = m;
    -- since when everybody waits: for the vote of the three hours (ring_half)
    update public.ring_round y set open_at = now() where y.game_id = g and y.n = 1 and y.open_at < now() - interval '1 minute';
  end if;
  -- the last duel of this round: the next round begins. Nobody else has to do anything for it
  if fin is not null and x.trn and not exists (select 1 from public.clap_match q where q.game_id = g and q.st <> 'done') then perform public.clap_next(g); end if;
end $$;

-- ---------- what ring asks ----------
create or replace function public.clap_new(g uuid, n int) returns void language sql volatile security definer set search_path = '' as $$
  update public.ring_game p set data = p.data || '{"count":1}'::jsonb where p.id = g;
  insert into public.ring_round (game_id, n) values (g, clap_new.n) $$;
-- half 1: everybody who was asked, but nobody waits for who said "later". Half 2: who still has a duel
create or replace function public.clap_sit(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select case when clap_sit.half = 1 then array(select x from unnest(public.ring_need(g, 1)) x where not exists (select 1 from public.ring_turn t where t.game_id = g and t.n = 1 and t.seat = x and t.k = 'later') order by 1)
    else array(select distinct s.seat from public.ring_seat s join public.clap_match m on m.game_id = g and m.st = 'run' and s.seat in (m.a, m.b) where s.game_id = g and s.seat = any (public.ring_people(g)) order by 1) end $$;
-- half 2: who owes nothing right now
create or replace function public.clap_in(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select case when clap_in.half = 1 then array(select t.seat from public.ring_turn t where t.game_id = g and t.n = 1 and t.k = 'in' and t.seat = any (public.ring_people(g)) order by 1)
    else array(select s.seat from public.ring_seat s where s.game_id = g and s.seat = any (public.ring_people(g)) and not exists (select 1 from public.clap_match m where m.game_id = g and m.st = 'run' and ((m.a = s.seat and m.sa is null) or (m.b = s.seat and m.sb is null))) order by 1) end $$;
create or replace function public.clap_busy(g uuid, n int) returns smallint[] language sql stable security definer set search_path = '' as $$ select '{}'::smallint[] $$;
-- chance says who meets whom first. Two friends: one duel. More: 2, 3 or 4 rounds, so that the two best can meet at the end
create or replace function public.clap_open(g uuid, n int) returns void language plpgsql volatile security definer set search_path = '' as $$
declare w smallint[] := public.clap_in(g, 1, 1); c int := cardinality(w);
begin
  delete from public.clap_match m where m.game_id = g;
  perform public.ring_shut(g);   -- it has begun: nobody new comes in, the link says so
  if c <= 2 then insert into public.clap_match (game_id, no, rnd, a, b, st, show_at, place) values (g, 1, 1, w[1], w[2], 'run', now() + interval '1 second', 1); return; end if;
  update public.ring_game p set data = p.data || jsonb_build_object('rt', case when c <= 4 then 2 when c <= 8 then 3 else 4 end) where p.id = g;
  perform public.clap_next(g);
end $$;
-- the places, among people only: an Ember never takes one. Who left before the end has none, who leaves afterwards keeps it
create or replace function public.clap_places(g uuid) returns smallint[] language sql stable security definer set search_path = '' as $$
  select array(select q.s from (select public.clap_of(case when m.won = 1 then m.a else m.b end) s, m.place p from public.clap_match m where m.game_id = g and m.place is not null and m.st = 'done'
    union all select public.clap_of(case when m.won = 1 then m.b else m.a end), m.place + 1 from public.clap_match m where m.game_id = g and m.place is not null and m.st = 'done') q
    join public.ring_seat z on z.game_id = g and z.seat = q.s join public.ring_game y on y.id = g where z.left_at is null or z.left_at > y.done_at order by q.p) $$;
-- an Ember may play this ONE duel for a friend who is away, so that one sleeping friend does not hold up all the others: they have not looked for ten minutes while more than half of the others are here now, or for a whole day. They stay in the tournament, and the next duel is theirs again
create or replace function public.clap_away(g uuid) returns smallint[] language sql stable security definer set search_path = '' as $$
  with p as (select s.seat, coalesce(s.look_at, '-infinity') l from public.ring_seat s where s.game_id = g and s.seat = any (public.ring_people(g)))
  select array(select p.seat from p join public.clap_match m on m.game_id = g and m.st = 'run' and m.trn and ((m.a = p.seat and m.sa is null) or (m.b = p.seat and m.sb is null))
    where (p.l < now() - interval '10 minutes' and m.at < now() - interval '10 minutes' and 2 * (select count(*) from p x where x.l > now() - interval '2 minutes') > (select count(*) from p))
      or (p.l < now() - interval '24 hours' and m.at < now() - interval '24 hours') order by 1) $$;
-- the host lit this and fell asleep: anybody who is in may start, as soon as three are in
create or replace function public.clap_start(g uuid, s smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ring_game p join public.ring_round r on r.game_id = p.id and r.n = 1 and r.open_at is null join public.ring_seat h on h.game_id = p.id and h.seat = public.ring_hostseat(g)
    where p.id = g and p.kind = 'clap' and p.done_at is null and p.began_at < now() - interval '10 minutes' and coalesce(h.look_at, '-infinity') < now() - interval '10 minutes' and s = any (public.clap_in(g, 1, 1)) and cardinality(public.clap_in(g, 1, 1)) > 2) $$;
create or replace function public.clap_end(g uuid, n int) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare p smallint[] := public.clap_places(g);
begin return jsonb_build_object('win', case when cardinality(p) > 0 then jsonb_build_object(p[1]::text, 1) else '{}'::jsonb end); end $$;

-- a habit of the winner that is really there: at least five times the chance, and four out of five times done. Else Ember says nothing. {k, c}
create or replace function public.clap_habit(log jsonb, side int) returns jsonb language sql immutable set search_path = '' as $$
  with l as (select o, (e ->> side)::int s, (e ->> (side + 2))::int after from jsonb_array_elements(log) with ordinality x(e, o)),
   z as (select l.*, coalesce(lag(after) over (order by o), 0) c, lag(s) over (order by o) before from l),
   h as (select 'fires' k, c, count(*) filter (where s >= 4) y, count(*) n from z where c between 2 and 5 group by c
     union all select 'after', s, count(*), (select count(*) from z where before = 1) from z where before = 1 group by s
     union all select 'never', 2, count(*) filter (where s = 2), count(*) from z where c >= 1)
  select jsonb_build_object('k', k, 'c', c) from h where (k <> 'never' and n >= 5 and y * 5 >= n * 4) or (k = 'never' and y = 0 and n >= 16) order by k = 'never', y::float / greatest(n, 1) desc, n desc limit 1 $$;

-- two small doors in ring, for this game only: who may start when the host sleeps, and a friend who took a chair but went away without an answer does not hold up the start
do $m$ declare s text := pg_get_functiondef('public.ring_may(uuid,integer,smallint)'::regprocedure); a text := 'select coalesce(public.ring_hostseat(g) is null or'; b text := 'select coalesce(public.ring_hostseat(g) is null or public.clap_start(g, s) or';
begin if position(b in s) = 0 then if position(a in s) = 0 then raise exception 'ring_may is different'; end if; execute replace(s, a, b); end if; end $m$;
do $m$ declare s text := pg_get_functiondef('public.ring_enough(uuid,integer,integer)'::regprocedure); a text := 's.joined_at is not null and s.seat'; b text := $q$s.joined_at is not null and (s.look_at > now() - interval '2 minutes' or not exists (select 1 from public.ring_game y where y.id = g and y.kind = 'clap')) and s.seat$q$;
begin if position(b in s) = 0 then if position(a in s) = 0 then raise exception 'ring_enough is different'; end if; execute replace(s, a, b); end if; end $m$;

-- nobody is voted out of a tournament: an Ember plays one duel for a friend who is away (clap_away), and they still see everything that happened when they come back, also after months. A duel of two waits for ever
do $m$ declare s text := pg_get_functiondef('public.ring_votable(uuid,smallint,smallint)'::regprocedure); a text := 'select coalesce(s <> me and'; b text := $q$select coalesce(not exists (select 1 from public.ring_game y where y.id = g and y.kind = 'clap') and s <> me and$q$;
begin if position(b in s) = 0 then if position(a in s) = 0 then raise exception 'ring_votable is different'; end if; execute replace(s, a, b); end if; end $m$;

-- a late friend reads that it has begun
do $m$ declare s text := pg_get_functiondef('public.ring_peek(text)'::regprocedure); a text := 'when c.grp and public.ring_begun(p.id) then'; b text := $q$when c.grp and (public.ring_begun(p.id) or p.kind = 'clap' and public.ring_opened(p.id)) then$q$;
begin if position(b in s) = 0 then if position(a in s) = 0 then raise exception 'ring_peek is different'; end if; execute replace(s, a, b); end if; end $m$;

-- what a notice says: what really happened, read in the moment it goes out. A duel lives from "Mia has clapped" and "Mia beat you with a Mirror". The words are in the worker (words.js)
create or replace function public.clap_word(u uuid, kind text, ref uuid) returns text language plpgsql stable security definer set search_path = '' as $$
declare p public.ring_game; r public.ring_round; s smallint; x public.clap_match; e jsonb; w int; mine boolean; c int; t text;
begin
  if clap_word.kind <> 'ring' then return clap_word.kind; end if;
  select * into p from public.ring_game y where y.id = clap_word.ref and y.kind = 'clap'; if p.id is null then return clap_word.kind; end if;
  select z.seat into s from public.ring_seat z where z.game_id = p.id and z.user_id = u and z.left_at is null; select * into r from public.ring_round y where y.game_id = p.id and y.n = 1;
  if s is null or r.game_id is null then return clap_word.kind; end if;
  if p.done_at is not null then
    if p.data #>> '{res,by}' = 'short' then return clap_word.kind; end if;
    -- the newest of these three: the end, applause for me, a bow to me
    select q.t into t from (select 'clwell' t, (w.e ->> 'at')::timestamptz at from public.ring_turn y cross join lateral jsonb_array_elements(y.body -> 'l') w(e) where y.game_id = p.id and y.k = 'laugh' and (w.e ->> 'to')::int = s
      union all select 'clbow', y.at from public.ring_turn y where y.game_id = p.id and y.k = 'bow' and exists (select 1 from public.ring_turn l where l.game_id = p.id and l.k = 'laugh' and l.seat = s and l.body -> 'l' @> jsonb_build_array(jsonb_build_object('to', y.seat)))) q order by q.at desc limit 1;
    if t is not null then return t; end if;
    select * into x from public.clap_match m where m.game_id = p.id and m.no = 1 and not m.trn; if x.no is null then return 'clend'; end if;
    e := x.log -> -1; return case when (x.won = 1) = (x.a = s) then 'clwon' else 'cllost' || (e ->> x.won::int) end;
  end if;
  if r.open_at is null then return case when exists (select 1 from public.ring_turn y where y.game_id = p.id and y.seat = s and y.k = 'in') then clap_word.kind when coalesce((p.data ->> 't')::boolean, false) then 'cltour' else 'clask' end; end if;
  select * into x from public.clap_match m where m.game_id = p.id and m.st = 'run' and ((m.a = s and m.sa is null) or (m.b = s and m.sb is null)); if x.no is null then return clap_word.kind; end if;
  mine := x.a = s; c := case when mine then x.cb else x.ca end;
  return case when c >= 10 then 'clten' when c = 9 then 'clnine' when case when mine then x.sb else x.sa end is not null then 'clturn' else 'clopen' end;
end $$;
do $m$ declare s text := pg_get_functiondef('public.push_due(text,integer)'::regprocedure); a text := 'jsonb_agg(distinct q.kind)'; b text := 'jsonb_agg(distinct public.clap_word(q.user_id, q.kind, q.ref))';
begin if position(b in s) = 0 then if position(a in s) = 0 then raise exception 'push_due is different'; end if; execute replace(s, a, b); end if; end $m$;

-- a bow is an answer to a friend who clapped: it comes after the game
do $m$ declare s text := pg_get_functiondef('public.ring_turn_put(uuid,integer,text,jsonb)'::regprocedure); a text := $q$ring_turn_put.k <> 'laugh'$q$; b text := $q$ring_turn_put.k not in ('laugh', 'bow')$q$;
begin if position(b in s) = 0 then if position(a in s) = 0 then raise exception 'ring_turn_put is different'; end if; execute replace(s, a, b); end if; end $m$;

-- a move. k: in {t: tournament}, later {w}, sign {m, b, s}, stand {s} (an Ember plays this duel for a friend who is away), laugh {m, b, to} (well played, on one beat of somebody), bow, say {w}
create or replace function public.clap_put(g uuid, n int, s smallint, k text, body jsonb, old jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r public.ring_round; x public.clap_match; q int; c int; o smallint; u uuid;
begin
  select * into r from public.ring_round y where y.game_id = g and y.n = clap_put.n;
  if k = 'in' then
    if r.open_at is not null then raise exception 'too late'; end if;
    if body is null then return null; end if;
    delete from public.ring_turn t where t.game_id = g and t.n = clap_put.n and t.seat = s and t.k = 'later';
    -- who begins says what it is. A duel has one chair for one friend
    if s = public.ring_hostseat(g) and body ? 't' then update public.ring_game p set data = p.data || jsonb_build_object('t', coalesce((body ->> 't')::boolean, false)), free = case when coalesce((body ->> 't')::boolean, false) then p.free else least(p.free, 1) end where p.id = g; end if;
    return '{}';
  elsif k = 'later' then
    if r.open_at is not null then raise exception 'too late'; end if;
    if body is null then return null; end if;
    if coalesce(body ->> 'w', '') not in ('tonight', 'weekend', 'day') then raise exception 'bad turn'; end if;
    delete from public.ring_turn t where t.game_id = g and t.n = clap_put.n and t.seat = s and t.k = 'in';
    return jsonb_build_object('w', body ->> 'w');
  elsif k = 'sign' then
    if r.open_at is null or r.done_at is not null then raise exception 'too late'; end if;
    select * into x from public.clap_match m where m.game_id = g and m.no = (body ->> 'm')::int for update;
    if x.no is null or not coalesce(s in (x.a, x.b), false) then raise exception 'bad turn'; end if;
    q := (body ->> 's')::int; c := case when x.a = s then x.ca else x.cb end;
    -- an old beat, or a second tap: what stands there stays
    if x.st <> 'run' or x.beat is distinct from (body ->> 'b')::int or (case when x.a = s then x.sa else x.sb end) is not null then return old; end if;
    if not public.clap_may(q, c) then raise exception 'bad turn'; end if;
    update public.clap_match m set sa = case when x.a = s then q else m.sa end, sb = case when x.b = s then q else m.sb end where m.game_id = g and m.no = x.no;
    perform public.clap_beat(g, x.no);
    -- the other one is away and it is theirs: a word to them. One sign, one word, so it can never be more than they play
    o := case when x.a = s then x.b else x.a end;
    if o >= 0 then
      select z.user_id into u from public.ring_seat z where z.game_id = g and z.seat = o and z.left_at is null and coalesce(z.look_at, '-infinity') < now() - interval '1 minute';
      if u is not null then begin perform public.push_add(u, case when public.cir_linked(u, auth.uid()) then auth.uid() end, 'ring', g); exception when others then null; end; end if; end if;
    return jsonb_build_object('m', x.no, 'b', x.beat);
  elsif k = 'stand' then
    o := (body ->> 's')::smallint; if not coalesce(o = any (public.clap_away(g)), false) then return old; end if;   -- they are back: nothing happens
    select * into x from public.clap_match m where m.game_id = g and m.st = 'run' and o in (m.a, m.b) for update;
    update public.clap_match m set a = case when x.a = o then (-10 - o)::smallint else m.a end, b = case when x.b = o then (-10 - o)::smallint else m.b end, at = now() where m.game_id = g and m.no = x.no;
    perform public.clap_beat(g, x.no);
    return jsonb_build_object('s', o);
  elsif k = 'laugh' then   -- well played. It has the name of the laugh, the one turn that ring still takes when a game is over
    if body is null then return null; end if;
    select * into x from public.clap_match m where m.game_id = g and m.no = (body ->> 'm')::int;
    if x.no is null or jsonb_typeof(body -> 'to') is distinct from 'number' or (body ->> 'to')::int = s or not (body ->> 'to')::int in (x.a, x.b) or (body ->> 'b')::int not between 0 and jsonb_array_length(x.log) - 1 then raise exception 'bad turn'; end if;
    if old -> 'l' @> jsonb_build_array(jsonb_build_object('to', (body ->> 'to')::int)) then return old; end if;   -- once for each friend, but for as many friends as you like
    -- it reaches them, also when they have put the phone away
    select z.user_id into u from public.ring_seat z where z.game_id = g and z.seat = (body ->> 'to')::int and z.left_at is null;
    if u is not null then begin perform public.push_add(u, case when public.cir_linked(u, auth.uid()) then auth.uid() end, 'ring', g); exception when others then null; end; end if;
    return jsonb_build_object('l', coalesce(old -> 'l', '[]'::jsonb) || jsonb_build_array(jsonb_build_object('m', x.no, 'b', (body ->> 'b')::int, 'to', (body ->> 'to')::int, 'at', now())));
  elsif k = 'say' then   -- a word thrown across the table: one of a few, it is gone after some seconds
    if (body ->> 'w')::int not between 0 and 7 then raise exception 'bad turn'; end if;
    return jsonb_build_object('w', (body ->> 'w')::int);
  elsif k = 'bow' then return case when body is null then null else '{}'::jsonb end;
  end if;
  raise exception 'bad turn';
end $$;

create or replace function public.clap_view(g uuid, n int, u uuid, s smallint) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r public.ring_round; p public.ring_game; j jsonb; x public.clap_match; side int; h jsonb;
begin
  select * into r from public.ring_round y where y.game_id = g and y.n = clap_view.n; select * into p from public.ring_game y where y.id = g;
  j := jsonb_build_object('n', r.n, 'id', r.id, 'began', r.began_at, 'open', r.open_at, 'done', r.done_at, 't', coalesce((p.data ->> 't')::boolean, false),
    'ins', to_jsonb(public.clap_in(g, 1, 1)), 'mine', exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = s and t.k = 'in'),
    'later', coalesce((select jsonb_object_agg(t.seat, t.body || jsonb_build_object('at', t.at)) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'later'), '{}'::jsonb),
    'wells', coalesce((select jsonb_agg(jsonb_build_object('by', t.seat) || w.e order by w.e ->> 'at') from public.ring_turn t cross join lateral jsonb_array_elements(t.body -> 'l') w(e) where t.game_id = g and t.n = r.n and t.k = 'laugh'), '[]'::jsonb),
    'says', coalesce((select jsonb_object_agg(t.seat, t.body || jsonb_build_object('at', t.at)) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'say' and t.at > now() - interval '20 seconds'), '{}'::jsonb),
    'bows', coalesce((select jsonb_agg(jsonb_build_object('by', t.seat, 'at', t.at)) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'bow'), '[]'::jsonb),
    -- of a duel somebody only watches, the last beats are enough. What was chosen for a beat that is still open goes to nobody but who chose it
    'ms', coalesce((select jsonb_agg(jsonb_build_object('no', m.no, 'rnd', m.rnd, 'a', m.a, 'b', m.b, 'st', m.st, 'beat', m.beat, 'ca', m.ca, 'cb', m.cb, 'ha', m.ha, 'hb', m.hb, 'ia', m.sa is not null, 'ib', m.sb is not null,
        'won', m.won, 'at', m.at, 'show', m.show_at, 'place', m.place, 'my', case when s = m.a then m.sa when s = m.b then m.sb end,
        'log', case when s in (public.clap_of(m.a), public.clap_of(m.b)) or m.st = 'done' or r.done_at is not null then m.log else coalesce((select jsonb_agg(e order by o) from jsonb_array_elements(m.log) with ordinality l(e, o) where o > jsonb_array_length(m.log) - 3), '[]'::jsonb) end, 'from', case when s in (public.clap_of(m.a), public.clap_of(m.b)) or m.st = 'done' or r.done_at is not null then 0 else greatest(0, jsonb_array_length(m.log) - 3) end) order by m.no)
      from public.clap_match m where m.game_id = g), '[]'::jsonb));
  if coalesce((p.data ->> 'rt')::int, 0) > 0 then j := j || jsonb_build_object('rt', (p.data ->> 'rt')::int) || case when r.done_at is null then jsonb_build_object('away', to_jsonb(array_remove(public.clap_away(g), s))) else '{}'::jsonb end; end if;
  if r.done_at is not null then
    j := j || jsonb_build_object('places', to_jsonb(public.clap_places(g)));
    -- Ember's word to who lost a duel of two: one habit of the winner. The winner only hears that there was one
    select * into x from public.clap_match m where m.game_id = g and m.no = 1 and not exists (select 1 from public.clap_match z where z.game_id = g and z.no = 2);
    if x.won is not null and s in (x.a, x.b) then h := public.clap_habit(x.log, x.won);
      if h is not null then side := case when x.a = s then 1 else 2 end; j := j || case when side = x.won then '{"told":true}'::jsonb else jsonb_build_object('tip', h) end; end if; end if;
  end if;
  return j || jsonb_strip_nulls(jsonb_build_object('half', case when r.done_at is not null then null when r.open_at is null then 1 else 2 end));
end $$;

-- somebody goes in the middle: an Ember takes the chair, so nobody else has to stop. A duel of two closes by itself (ring_care)
create or replace function public.clap_gone() returns trigger language plpgsql security definer set search_path = '' as $$
declare m record; e smallint := (-10 - new.seat)::smallint;
begin
  if not exists (select 1 from public.ring_game p where p.id = new.game_id and p.kind = 'clap' and p.done_at is null) then return null; end if;
  for m in select * from public.clap_match q where q.game_id = new.game_id and q.st <> 'done' and q.trn and new.seat in (q.a, q.b) order by q.no loop
    update public.clap_match q set a = case when q.a = new.seat then e else q.a end, b = case when q.b = new.seat then e else q.b end, sa = case when q.a = new.seat then null else q.sa end, sb = case when q.b = new.seat then null else q.sb end, at = now() where q.game_id = m.game_id and q.no = m.no;
    perform public.clap_beat(m.game_id, m.no);
  end loop;
  return null;
end $$;
drop trigger if exists clap_gone on public.ring_seat;
create trigger clap_gone after update of left_at on public.ring_seat for each row when (old.left_at is null and new.left_at is not null) execute function public.clap_gone();

-- ---------- the climb: how high, and where the camp stands ----------
create or replace function public.clap_up(best int default 0, camp int default 0, sun boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sign in first'; end if;
  if coalesce(clap_up.best, 0) > 0 or coalesce(clap_up.sun, false) then
    insert into public.clap_climb as c (user_id, best, camp, sun) values (u, least(9999, greatest(0, clap_up.best)), least(999, greatest(0, clap_up.camp)), coalesce(clap_up.sun, false))
      on conflict (user_id) do update set at = case when excluded.best > c.best then now() else c.at end, best = greatest(c.best, excluded.best), camp = greatest(c.camp, excluded.camp), sun = c.sun or excluded.sun;
  end if;
  return jsonb_build_object('me', (select jsonb_build_object('best', c.best, 'camp', c.camp, 'sun', c.sun) from public.clap_climb c where c.user_id = u),
    'friends', coalesce((select jsonb_agg(jsonb_build_object('id', c.user_id, 'name', coalesce(f.nick, n.name), 'best', c.best, 'sun', c.sun) order by c.best desc) from public.clap_climb c join public.circle_people f on f.owner_id = u and f.person_id = c.user_id join public.circle_me n on n.user_id = c.user_id
      where c.best > 0 and not exists (select 1 from public.circle_blocks b where (b.owner_id = u and b.person_id = c.user_id) or (b.owner_id = c.user_id and b.person_id = u))), '[]'::jsonb),
    -- the last five duels with each friend, newest first: true = mine
    'duels', coalesce((select jsonb_object_agg(z.o, z.l) from (select y.o, jsonb_agg(y.w order by y.d desc) l from (select e.user_id o, (m.won = 1) = (m.a = s.seat) w, p.done_at d, row_number() over (partition by e.user_id order by p.done_at desc) k
        from public.ring_seat s join public.ring_game p on p.id = s.game_id and p.kind = 'clap' and p.done_at is not null join public.clap_match m on m.game_id = p.id and m.no = 1 and m.won is not null and s.seat in (m.a, m.b) and not exists (select 1 from public.clap_match q where q.game_id = p.id and q.no = 2)
        join public.ring_seat e on e.game_id = p.id and e.seat <> s.seat and e.seat in (m.a, m.b) and e.user_id is not null where s.user_id = u) y where y.k <= 5 group by y.o) z), '{}'::jsonb));
end $$;

-- is there anything new? Asked twice a second while a duel is open, so it is as light as can be: one word that changes when something changes. Then the page asks for the game itself. key = the number of a friend without an account (ring_as)
create or replace function public.clap_tick(g uuid, key uuid default null) returns text language plpgsql volatile security definer set search_path = '' as $$
declare s smallint; v text;
begin
  if auth.uid() is null and key is not null then perform set_config('ring.guest', public.ring_hash(key)::text, true); end if;
  s := public.ring_mine(g); if s is null then return ''; end if;
  update public.ring_seat x set look_at = now() where x.game_id = g and x.seat = s and x.joined_at is not null and (x.look_at is null or x.look_at < now() - interval '3 seconds');
  select md5(coalesce((select string_agg(concat_ws(',', m.no, m.st, m.beat, m.a, m.b, m.sa is null, m.sb is null), ';' order by m.no) from public.clap_match m where m.game_id = g), '')
    || coalesce((select string_agg(concat_ws(',', x.seat, x.left_at is null, x.joined_at is null, x.look_at > now() - interval '15 seconds'), ';' order by x.seat) from public.ring_seat x where x.game_id = g), '')
    || coalesce((select string_agg(t.seat || t.k || case when t.k = 'sign' then '' else t.at::text end, ';' order by t.seat, t.k) from public.ring_turn t where t.game_id = g), '')
    || (select concat_ws(',', p.done_at, p.data ->> 'again', p.maker_id) from public.ring_game p where p.id = g)) into v;
  perform set_config('ring.guest', '', true);
  return v;
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'clap\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname = 'clap_tick' then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
    if f.proname = 'clap_up' then execute format('grant execute on function %s to authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

select 'the game is on the list' what, exists (select 1 from public.ring_kind where kind = 'clap') ok
union all select 'the inner rooms are shut', not has_function_privilege('authenticated', 'public.clap_view(uuid,integer,uuid,smallint)', 'execute') and not has_function_privilege('anon', 'public.clap_up(integer,integer,boolean)', 'execute') and not has_table_privilege('authenticated', 'public.clap_match', 'select')
union all select 'Ember knows every moment', (select count(*) from public.clap_pol) = 121;
