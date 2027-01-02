-- Happember: Wake the Sun and the Night Owl (2 Jan 2027). After migrate-41, with or without migrate-50 (Clap Clap). Safe to run twice. Way back: undo-51.sql
-- Two kinds on ring, each game is ONE round. Half 1 = the first night ('sun') or who is in ('owl'), half 2 = all the rest. What goes on inside lies in sun_game and sun_move.
--   gifts and places 0 to 5: bread bakery, kites kite hill, flowers garden, music music room, lanterns lantern shop, bells bell tower. Place 6 = the lighthouse
--   a hint = [kind, a, b]: 0 = gift a is wanted (b 1) or not (0), 1 = a or b but not both, 2 = neighbour a is scared (b 1) or not, 3 = a or b or both, 4 = not both a and b, 5 = one of the neighbours a and b is scared and one is not. Who is scared always says what is false
--   SECRET until the end: gifts, scared, owl, and every move of tonight. sun_view is the only way out
begin;
set local lock_timeout = '4s';
do $$ begin if to_regprocedure('public.ring_opened(uuid)') is null then raise exception 'migrate-41 is missing'; end if; end $$;
insert into public.ring_kind (kind, least, most, places) values ('sun', 1, 5, 6), ('owl', 4, 5, 6) on conflict (kind) do update set least = excluded.least, most = excluded.most, places = excluded.places;

create table if not exists public.sun_game (
  game_id uuid primary key references public.ring_game(id) on delete cascade,
  owl     boolean not null default false,
  lvl     int not null default 1,
  night   int not null default 1,
  ph      text not null default 'night' check (ph in ('night', 'vote', 'pick', 'die', 'done')),
  gifts   int[], scared int[], who int,                  -- who = the seat of the owl
  need    int not null default 3, hands int not null default 1,
  logs    int[] not null default '{0,0,0,0,0,0}',
  cloud   int, wood int not null default 2,
  tgt     jsonb not null default '{}',                   -- {seat: whom they guess tonight}
  card    jsonb, used text[] not null default '{}',
  said    jsonb not null default '[]',                   -- [[place, hint]], so nobody tells the same thing twice
  spark   jsonb not null default '{}',
  auto    int[] not null default '{}',                   -- who asked Ember to play for them
  hist    jsonb not null default '[]',                   -- the mornings, open to all
  res     jsonb not null default '{}',
  at      timestamptz not null default now()
);
-- what somebody does tonight. nt 1 to 6 = that night, 7 = the vote on the owl, 8 = the three gifts
create table if not exists public.sun_move (
  game_id uuid not null references public.ring_game(id) on delete cascade, nt int not null, seat int not null, body jsonb not null, em boolean not null default false, at timestamptz not null default now(),
  primary key (game_id, nt, seat));
-- a line to all, or a thank you to one
create table if not exists public.sun_word (
  game_id uuid not null references public.ring_game(id) on delete cascade, id bigint generated always as identity primary key, nt int not null, seat int not null, k text not null check (k in ('line', 'thank', 'clap')), who int, t text, i text, at timestamptz not null default now());
create index if not exists sun_word_g on public.sun_word (game_id, id);
do $$ declare t text; begin foreach t in array array['sun_game','sun_move','sun_word'] loop
  execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from public, anon, authenticated', t); end loop; end $$;

-- ---------- hints ----------
create or replace function public.sun_true(h jsonb, t int[], f int[]) returns boolean language sql immutable set search_path = '' as $$
  select case (h ->> 0)::int when 0 then ((h ->> 1)::int = any (t)) = ((h ->> 2)::int = 1) when 1 then ((h ->> 1)::int = any (t)) <> ((h ->> 2)::int = any (t)) when 2 then ((h ->> 1)::int = any (f)) = ((h ->> 2)::int = 1)
    when 3 then (h ->> 1)::int = any (t) or (h ->> 2)::int = any (t) when 4 then not ((h ->> 1)::int = any (t) and (h ->> 2)::int = any (t)) else ((h ->> 1)::int = any (f)) <> ((h ->> 2)::int = any (f)) end $$;
-- one hint of neighbour p that fits them, and that they have not given yet. First the kind by its weight, then one of that kind
create or replace function public.sun_hint(p int, t int[], f int[], lvl int, owl boolean, said jsonb) returns jsonb language plpgsql volatile set search_path = '' as $$
declare w int[] := case when owl then '{2,1,0,0,0,0}' when lvl < 2 then '{1,0,0,0,0,0}' when lvl < 5 then '{3,3,1,0,0,2}' else '{1,1,0,2,2,1}' end; h jsonb; k int; x int; i int; tot int; tries int := 0;
begin
  select sum(y) into tot from unnest(w) y;
  loop tries := tries + 1;
    x := floor(random() * tot)::int; k := 0; for i in 1..6 loop if x < w[i] then k := i - 1; exit; end if; x := x - w[i]; end loop;
    select q.h into h from (select jsonb_build_array(k, a, b) h from generate_series(0, 5) a, generate_series(0, 5) b
        where case when k in (0, 2) then b < 2 and (k = 0 or a <> p) else a <> b and (k <> 5 or p not in (a, b)) end) q
      where public.sun_true(q.h, t, f) = (p <> all (f))
        and not exists (select 1 from jsonb_array_elements(said) z(e) where (z.e ->> 0)::int = p and (z.e -> 1 = q.h or k not in (0, 2) and z.e -> 1 = jsonb_build_array(k, (q.h ->> 2)::int, (q.h ->> 1)::int)))
      order by random() limit 1;
    if h is not null then return h; end if;
    if tries > 40 then return jsonb_build_array(0, 0, case when (0 = any (t)) = (p <> all (f)) then 1 else 0 end); end if;
  end loop;
end $$;

-- ---------- who plays ----------
create or replace function public.sun_is(g uuid) returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.ring_game p where p.id = g and p.kind in ('sun', 'owl')) $$;
-- everybody who has given a log, or said "I am in". Somebody who only looked in is never waited for
create or replace function public.sun_act(g uuid) returns int[] language sql stable security definer set search_path = '' as $$
  select array(select x::int from unnest(public.ring_people(g)) x where exists (select 1 from public.sun_move m where m.game_id = g and m.seat = x)
    or exists (select 1 from public.ring_turn t where t.game_id = g and t.seat = x and t.k = 'in') order by 1) $$;
-- who has to do something now. An owl that was caught chooses no gifts
create or replace function public.sun_owes(g uuid) returns int[] language sql stable security definer set search_path = '' as $$
  select array(select x from unnest(public.sun_act(g)) x join public.sun_game z on z.game_id = g where z.ph <> 'done' and not (z.ph = 'pick' and z.owl and coalesce((z.res ->> 'caught')::boolean, false) and x = z.who) order by 1) $$;
create or replace function public.sun_nt(z public.sun_game) returns int language sql immutable set search_path = '' as $$ select case z.ph when 'vote' then 7 when 'pick' then 8 else z.night end $$;
-- who is done for now. In the owl's game a night is over for somebody when the hint is told
create or replace function public.sun_made(g uuid) returns int[] language sql stable security definer set search_path = '' as $$
  select array(select m.seat from public.sun_move m join public.sun_game z on z.game_id = g where m.game_id = g and m.nt = public.sun_nt(z) and z.ph in ('night', 'vote', 'pick') and m.seat = any (public.sun_act(g)) and (not z.owl or z.ph <> 'night' or m.body ? 'told') order by 1) $$;
create or replace function public.sun_hands(g uuid) returns int language sql stable security definer set search_path = '' as $$
  select case when z.owl then 1 when r.open_at is not null then z.hands when p.free = 0 and (select count(*) from public.ring_seat s where s.game_id = g and s.left_at is null) = 1 then 4 else 1 end
    from public.sun_game z join public.ring_game p on p.id = z.game_id join public.ring_round r on r.game_id = g and r.n = 1 where z.game_id = g $$;
-- Ember may take one turn for a friend: not seen for a day, or for an hour while more than half of the others are here now. Their own turn replaces hers until the morning
create or replace function public.sun_away(g uuid) returns int[] language sql stable security definer set search_path = '' as $$
  with a as (select x s, coalesce((select y.look_at from public.ring_seat y where y.game_id = g and y.seat = x), '-infinity') l from unnest(public.sun_owes(g)) x), z as (select * from public.sun_game y where y.game_id = g)
  select array(select a.s from a, z where z.ph in ('night', 'vote', 'pick') and a.s <> all (public.sun_made(g)) and public.ring_opened(g)
    and (a.l < now() - interval '24 hours' and z.at < now() - interval '24 hours' or a.l < now() - interval '1 hour' and z.at < now() - interval '1 hour' and 2 * (select count(*) from a b where b.l > now() - interval '2 minutes') > (select count(*) from a) - 1) order by 1) $$;

create or replace function public.sun_plus(j jsonb, s int, n int) returns jsonb language sql immutable set search_path = '' as $$ select j || jsonb_build_object(s::text, coalesce((j ->> s::text)::int, 0) + n) $$;
create or replace function public.sun_ring(g uuid, u uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
begin if u is not null and u is distinct from auth.uid() then perform public.push_add(u, case when public.cir_linked(u, auth.uid()) then auth.uid() end, 'ring', g); end if; exception when others then null; end $$;
-- something opened: a word to everybody who is not looking right now
create or replace function public.sun_bell(g uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare s record; begin for s in select x.user_id from public.ring_seat x where x.game_id = g and x.user_id is not null and x.left_at is null and x.seat = any (public.sun_act(g)) and coalesce(x.look_at, '-infinity') < now() - interval '40 seconds' loop perform public.sun_ring(g, s.user_id); end loop; end $$;

-- ---------- the mountain ----------
-- the three with the most votes; chance decides between equals
create or replace function public.sun_up(g uuid, l jsonb) returns void language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; pk int[]; hit int; tie boolean; v jsonb;
begin
  select * into z from public.sun_game y where y.game_id = g for update;
  with c as (select e::int gift, count(*) n from jsonb_array_elements(l) b(x), jsonb_array_elements_text(b.x) e group by 1), o as (select c.*, row_number() over (order by c.n desc, random()) r from c)
  select array_agg(o.gift order by o.gift) filter (where o.r <= 3), coalesce((select a.n = b.n from o a, o b where a.r = 3 and b.r = 4), false) into pk, tie from o;
  select count(*) into hit from unnest(pk) x where x = any (z.gifts);
  z.res := z.res || jsonb_build_object('pick', to_jsonb(pk), 'hit', hit, 'tie', tie, 'won', hit = 3);
  update public.sun_game y set res = z.res, ph = case when hit = 2 and not z.owl then 'die' else 'done' end, at = now() where y.game_id = g;
  delete from public.sun_move m where m.game_id = g and m.nt = 9;
end $$;

-- ---------- a new night ----------
create or replace function public.sun_eve(g uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; a int[] := public.sun_act(g); m int := cardinality(a); i int; k text; x int; t jsonb := '{}'; s int;
begin
  select * into z from public.sun_game y where y.game_id = g;
  z.card := null;
  if not z.owl then
    z.hands := case when m < 2 then 4 when m = 2 then 2 else 1 end;
    if m > 1 then for i in 1..m loop t := t || jsonb_build_object(a[i]::text, a[1 + (i + (z.night - 2) % (m - 1)) % m]); end loop; end if;
    -- a small surprise for one friend, never on the last night
    if z.lvl > 2 and z.night between 2 and 5 then
      select q.p into x from (select p, z.logs[p + 1] l from generate_series(0, 5) p) q where q.l < z.need order by q.l >= z.need - 1, random() limit 1;
      select c into k from unnest(array['child','log','old','sled','cat','letter','snow','soup']) c where c <> all (z.used) and not (m < 2 and c in ('snow', 'soup')) order by random() limit 1;
      if x is not null and k is not null then z.used := z.used || k; z.card := jsonb_build_object('k', k, 's', a[1 + (z.night - 2) % m], 'x', x); end if; end if;
  end if;
  update public.sun_game y set hands = z.hands, tgt = t, card = z.card, used = z.used, at = now() where y.game_id = g;
  foreach s in array z.auto loop if s = any (public.sun_owes(g)) then perform public.sun_ember(g, s); end if; end loop;
end $$;
-- Ember's turn for somebody: a log where it helps most, an honest word, and no vote
create or replace function public.sun_ember(g uuid, s int) returns void language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; b jsonb; x int; h jsonb;
begin
  select * into z from public.sun_game y where y.game_id = g;
  if z.ph = 'night' and z.owl then
    select m.body into b from public.sun_move m where m.game_id = g and m.nt = z.night and m.seat = s;
    if b is null then
      select p into x from generate_series(0, 5) p where not exists (select 1 from public.sun_move m where m.game_id = g and m.nt = z.night and (m.body ->> 'at')::int = p) order by random() limit 1;
      h := public.sun_hint(x, z.gifts, z.scared, 1, true, z.said); b := jsonb_build_object('at', x, 'h', h); update public.sun_game y set said = y.said || jsonb_build_array(jsonb_build_array(x, h)) where y.game_id = g; end if;
    b := b || jsonb_build_object('told', b -> 'h');
  elsif z.ph = 'night' then
    b := jsonb_build_object('at', (select jsonb_agg(q.p) from (select p from generate_series(0, 5) p, generate_series(1, z.hands) order by z.logs[p + 1] >= z.need, z.logs[p + 1] * -.5 + random() limit z.hands) q));
  else b := '{}'; end if;
  insert into public.sun_move (game_id, nt, seat, body, em) values (g, public.sun_nt(z), s, b, true) on conflict (game_id, nt, seat) do update set body = excluded.body, em = true, at = now();
end $$;

-- ---------- a morning ----------
create or replace function public.sun_morning(g uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; a int[] := public.sun_act(g); v jsonb := '[]'; o jsonb; r record; h jsonb; was int[]; c jsonb; eff text; p int[]; rd int[]; gs jsonb := '[]'; i int;
begin
  select * into z from public.sun_game y where y.game_id = g for update; was := z.logs; o := jsonb_build_object('n', z.night, 'at', now());
  -- 1 the surprise
  if z.card is not null then
    i := coalesce((select (m.body ->> 'card')::int from public.sun_move m where m.game_id = g and m.nt = z.night and m.seat = (z.card ->> 's')::int and not m.em), floor(random() * 2)::int);
    eff := case z.card ->> 'k' when 'child' then (array['man','log'])[i + 1] when 'log' then (array['wood','log'])[i + 1] when 'old' then (array['man','gift'])[i + 1] when 'sled' then (array['log','gift'])[i + 1]
      when 'cat' then (array['man','log'])[i + 1] when 'letter' then (array['log','man'])[i + 1] when 'snow' then (array['wood','spark'])[i + 1] else (array['log','spark'])[i + 1] end;
    c := z.card || jsonb_build_object('o', i, 'e', eff);
    if eff = 'log' then z.logs[(c ->> 'x')::int + 1] := least(z.need, z.logs[(c ->> 'x')::int + 1] + 1); elsif eff = 'wood' then z.wood := z.wood + 1; elsif eff = 'spark' then z.spark := public.sun_plus(z.spark, (c ->> 's')::int, 1);
    else select jsonb_build_array(x, y) into h from generate_series(0, 5) x, generate_series(0, 5) y where x <> y and case when eff = 'man' then (x = any (z.scared)) <> (y = any (z.scared)) else (x = any (z.gifts)) <> (y = any (z.gifts)) end order by random() limit 1; c := c || jsonb_build_object('p', h); end if;
    o := o || jsonb_build_object('card', c); end if;
  -- 2 who was where, and one hint from each place
  for r in select (e #>> '{}')::int pl, jsonb_agg(distinct m.seat) who, count(*)::int n from public.sun_move m, jsonb_array_elements(m.body -> 'at') e where m.game_id = g and m.nt = z.night and m.seat = any (a) group by 1 order by 1 loop
    if r.pl = 6 then i := (select (m.body ->> 'ask')::int from public.sun_move m where m.game_id = g and m.nt = z.night and m.body -> 'at' @> '6' and m.seat = any (a) limit 1); z.wood := z.wood - 1;
      o := o || jsonb_build_object('lamp', jsonb_build_object('who', r.who, 'g', i, 'y', i = any (z.gifts), 'left', z.wood)); continue; end if;
    z.logs[r.pl + 1] := least(z.need, z.logs[r.pl + 1] + r.n);
    h := public.sun_hint(r.pl, z.gifts, z.scared, z.lvl, false, z.said); z.said := z.said || jsonb_build_array(jsonb_build_array(r.pl, h));
    v := v || jsonb_build_array(jsonb_build_object('p', r.pl, 'who', r.who, 'n', r.n, 'h', h));
  end loop;
  o := o || jsonb_build_object('v', v);
  -- 3 the cloud
  if z.cloud is not null then
    select coalesce(array_agg(w::int), '{}') into p from jsonb_array_elements(v) e, jsonb_array_elements_text(e -> 'who') w where (e ->> 'p')::int = z.cloud;
    i := case when cardinality(p) > 0 then 0 when z.logs[z.cloud + 1] > 0 then 1 else 2 end;   -- 0 somebody was there, 1 a log is out, 2 no fire
    if i = 1 then z.logs[z.cloud + 1] := z.logs[z.cloud + 1] - 1; end if;
    o := o || jsonb_build_object('cloud', jsonb_build_object('p', z.cloud, 'r', i, 'who', to_jsonb(p))); end if;
  -- 4 who guessed right. Nobody gets a spark over somebody who gave no log, or for whom Ember went
  for r in select m.seat, (m.body ->> 'guess')::int gu, (z.tgt ->> m.seat::text)::int t, y.body b from public.sun_move m join public.sun_move y on y.game_id = g and y.nt = z.night and y.seat = (z.tgt ->> m.seat::text)::int and not y.em and y.body ? 'at'
      where m.game_id = g and m.nt = z.night and not m.em and m.seat = any (a) and jsonb_typeof(m.body -> 'guess') = 'number' order by m.seat loop
    i := case when r.b -> 'at' @> to_jsonb(r.gu) then r.seat else r.t end; z.spark := public.sun_plus(z.spark, i, 1); gs := gs || jsonb_build_array(jsonb_build_array(r.seat, r.t, r.gu, (i = r.seat)::int)); end loop;
  select coalesce(array_agg(x order by x), '{}') into rd from generate_series(0, 5) x where z.logs[x + 1] >= z.need;
  o := o || jsonb_build_object('gs', gs, 'logs', to_jsonb(z.logs), 'ready', (select coalesce(jsonb_agg(x), '[]') from unnest(rd) x where was[x + 1] < z.need), 'un', (select coalesce(jsonb_agg(x), '[]') from generate_series(0, 5) x where was[x + 1] >= z.need and z.logs[x + 1] < z.need),
    'wk', (select coalesce(jsonb_agg(m.seat), '[]') from public.sun_move m where m.game_id = g and m.nt = z.night and m.body ? 'wake' and m.seat = any (a)), 'em', (select coalesce(jsonb_agg(m.seat), '[]') from public.sun_move m where m.game_id = g and m.nt = z.night and m.em and m.seat = any (a)));
  z.cloud := case when z.lvl > 1 and z.night < 6 then floor(random() * 6)::int end;
  update public.sun_game y set logs = z.logs, wood = z.wood, said = z.said, spark = z.spark, cloud = z.cloud, hist = y.hist || jsonb_build_array(o), night = y.night + 1, at = now() where y.game_id = g;
  if z.night < 6 then perform public.sun_eve(g); return; end if;
  -- the last morning
  update public.sun_game y set night = 6 where y.game_id = g;
  if cardinality(rd) < 3 then update public.sun_game y set ph = 'done', res = y.res || jsonb_build_object('won', false, 'short', cardinality(rd)) where y.game_id = g;
  elsif cardinality(rd) = 3 then perform public.sun_up(g, jsonb_build_array(to_jsonb(rd)));
  else update public.sun_game y set ph = 'pick', card = null where y.game_id = g; foreach i in array z.auto loop if i = any (a) then perform public.sun_ember(g, i); end if; end loop; end if;
end $$;
create or replace function public.sun_morning_owl(g uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; a int[] := public.sun_act(g); o jsonb; i int;
begin
  select * into z from public.sun_game y where y.game_id = g for update;
  o := jsonb_build_object('n', z.night, 'at', now(), 'v', (select coalesce(jsonb_agg(jsonb_build_object('p', (m.body ->> 'at')::int, 's', m.seat, 'h', m.body -> 'told') order by m.at), '[]') from public.sun_move m where m.game_id = g and m.nt = z.night and m.body ? 'h' and m.seat = any (a)),
    'em', (select coalesce(jsonb_agg(m.seat), '[]') from public.sun_move m where m.game_id = g and m.nt = z.night and m.em and m.seat = any (a)))
    || coalesce((select jsonb_build_object('lamp', jsonb_build_object('who', jsonb_build_array(m.seat), 'g', (m.body ->> 'ask')::int, 'y', (m.body ->> 'ask')::int = any (z.gifts), 'left', 0)) from public.sun_move m where m.game_id = g and m.nt = z.night and (m.body ->> 'at')::int = 6 and m.seat = any (a) limit 1), '{}');
  update public.sun_game y set hist = y.hist || jsonb_build_array(o), wood = case when o ? 'lamp' then 0 else y.wood end, ph = case when z.night = 3 then 'vote' else 'night' end, night = least(3, y.night + 1), at = now() where y.game_id = g;
  if z.night < 3 then perform public.sun_eve(g); else foreach i in array z.auto loop if i = any (a) then perform public.sun_ember(g, i); end if; end loop; end if;
end $$;

-- goes on as far as it can. Nothing opens when only Embers have played
create or replace function public.sun_go(g uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; cn int; ow int[]; w int; n int; l jsonb; c int; k int; t int;
begin
  for c in 1..3 loop
    select * into z from public.sun_game y where y.game_id = g for update;
    if z.game_id is null or z.ph in ('die', 'done') or not public.ring_opened(g) then return; end if;
    cn := public.sun_nt(z); ow := public.sun_owes(g);
    if z.ph = 'night' and not z.owl then
      -- more than half want to go: at once
      select count(*) filter (where m.body ? 'wake'), count(*) filter (where not m.em), jsonb_agg(m.body -> 'wake') filter (where m.body ? 'wake') into w, n, l from public.sun_move m where m.game_id = g and m.nt = cn and m.seat = any (ow);
      if w > 0 and (2 * w > cardinality(ow) or ow <@ public.sun_made(g) and 2 * w > n) then
        update public.sun_game y set res = y.res || jsonb_build_object('wk', (select jsonb_agg(m.seat) from public.sun_move m where m.game_id = g and m.nt = cn and m.body ? 'wake' and m.seat = any (ow))) where y.game_id = g;
        perform public.sun_up(g, l); perform public.sun_bell(g); return; end if; end if;
    if cardinality(ow) = 0 or not ow <@ public.sun_made(g) or not exists (select 1 from public.sun_move m where m.game_id = g and m.nt = cn and m.seat = any (ow) and not m.em) then return; end if;
    if z.ph = 'night' then if z.owl then perform public.sun_morning_owl(g); else perform public.sun_morning(g); end if;
    elsif z.ph = 'vote' then
      select q.v, q.n, count(*) filter (where q.n = q.mx) over () into k, n, t from (select (m.body ->> 'v')::int v, count(*) n, max(count(*)) over () mx from public.sun_move m where m.game_id = g and m.nt = 7 and not m.em and m.seat = any (ow) group by 1) q order by q.n desc limit 1;
      update public.sun_game y set ph = 'pick', at = now(), res = y.res || jsonb_build_object('votes', (select jsonb_object_agg(m.seat, (m.body ->> 'v')::int) from public.sun_move m where m.game_id = g and m.nt = 7 and not m.em), 'acc', case when t = 1 then k end, 'caught', t = 1 and k = z.who) where y.game_id = g;
      foreach k in array z.auto loop if k = any (public.sun_owes(g)) then perform public.sun_ember(g, k); end if; end loop;
    else select jsonb_agg(m.body -> 'pick') into l from public.sun_move m where m.game_id = g and m.nt = 8 and m.seat = any (ow) and m.body ? 'pick'; perform public.sun_up(g, l); end if;
    perform public.sun_bell(g);
  end loop;
end $$;

-- ---------- what ring asks. The same for both games ----------
create or replace function public.sun_new(g uuid, n int) returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.ring_game p set data = p.data || '{"count":1}'::jsonb where p.id = g;
  insert into public.ring_round (game_id, n) values (g, sun_new.n);
  insert into public.sun_game (game_id, owl, wood) select g, p.kind = 'owl', case when p.kind = 'owl' then 1 else 2 end from public.ring_game p where p.id = g on conflict do nothing;
end $$;
create or replace function public.sun_sit(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select case when sun_sit.half = 1 then array(select x from unnest(public.ring_need(g, 1)) x where not exists (select 1 from public.ring_turn t where t.game_id = g and t.seat = x and t.k = 'later') order by 1)
    else coalesce((select case when z.ph = 'done' then public.sun_act(g) else public.sun_owes(g) end::smallint[] from public.sun_game z where z.game_id = g), '{}') end $$;
create or replace function public.sun_in(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$
  select case when sun_in.half = 1 then public.sun_act(g)::smallint[]
    else (select case when z.ph = 'done' then public.sun_act(g) when public.sun_owes(g) <@ public.sun_made(g) then '{}' else public.sun_made(g) end::smallint[] from public.sun_game z where z.game_id = g) end $$;
create or replace function public.sun_busy(g uuid, n int) returns smallint[] language sql stable security definer set search_path = '' as $$ select '{}'::smallint[] $$;
create or replace function public.sun_open(g uuid, n int) returns void language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; a int[] := public.sun_act(g); m int := cardinality(a); l int[]; lv int;
begin
  select * into z from public.sun_game y where y.game_id = g for update;
  -- how many of these each of them has finished: the one in the middle counts, so one new friend does not send all back to the beginning
  select array_agg(q.c order by q.c) into l from (select (select count(*)::int from public.ring_seat e join public.sun_game y on y.game_id = e.game_id and y.ph = 'done' and not y.owl where e.user_id = s.user_id and e.left_at is null and e.game_id <> g) + 1 c
    from public.ring_seat s where s.game_id = g and s.seat = any (a)) q;
  lv := least(5, l[(m + 1) / 2]);
  z.gifts := array(select x from generate_series(0, 5) x order by random() limit 3); z.scared := array(select x from generate_series(0, 5) x order by random() limit case when z.owl or lv < 2 then 1 else 2 end);
  update public.sun_game y set lvl = lv, gifts = z.gifts, scared = z.scared, need = case m when 3 then 2 when 5 then 4 else 3 end, who = case when z.owl then a[1 + floor(random() * m)::int] end, at = now() where y.game_id = g;
  if z.owl then
    -- one owl among those who are in. Nobody comes in later
    update public.ring_seat s set left_at = now() where s.game_id = g and s.left_at is null and s.seat <> all (a); perform public.ring_shut(g); perform public.sun_eve(g);
  else perform public.sun_go(g); end if;
end $$;
create or replace function public.sun_end(g uuid, n int) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; w jsonb; a int[] := public.sun_act(g);
begin
  select * into z from public.sun_game y where y.game_id = g;
  if z.owl then select jsonb_object_agg(x, 1) into w from unnest(a) x where (x = z.who) <> coalesce((z.res ->> 'won')::boolean, false);
  elsif (z.res ->> 'won')::boolean and cardinality(a) > 1 then select jsonb_object_agg(q.x, 1) into w from (select x, coalesce((z.spark ->> x::text)::int, 0) k, max(coalesce((z.spark ->> x::text)::int, 0)) over () mx from unnest(a) x) q where q.k = q.mx; end if;
  update public.sun_game y set res = y.res || jsonb_build_object('crown', coalesce((select jsonb_agg(k::int) from jsonb_object_keys(w) k), '[]')) where y.game_id = g;
  return jsonb_build_object('win', coalesce(w, '{}'::jsonb));
end $$;
create or replace function public.sun_gifts(j jsonb) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(jsonb_typeof(j) = 'array' and jsonb_array_length(j) = 3 and (select count(distinct e #>> '{}') = 3 and bool_and(jsonb_typeof(e) = 'number' and e #>> '{}' ~ '^[0-5]$') from jsonb_array_elements(j) e), false) $$;

-- a move. k: in, later, go (the night, the vote or the gifts), tell (owl), thank {s}, line {t, i}, stand {s}, auto {on}, die, laugh {s} (after the end)
create or replace function public.sun_put(g uuid, n int, s smallint, k text, body jsonb, old jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare z public.sun_game; op boolean := public.ring_opened(g); b jsonb := '{}'; x int; h jsonb; cn int; m public.sun_move; o int := case when body ->> 's' ~ '^[0-9]$' then (body ->> 's')::int end; t text;
begin
  select * into z from public.sun_game y where y.game_id = g for update; cn := public.sun_nt(z);
  if k = 'later' then
    if op then raise exception 'too late'; end if; if body is null then return null; end if;
    delete from public.ring_turn y where y.game_id = g and y.seat = s and y.k = 'in'; delete from public.sun_move y where y.game_id = g and y.seat = s; return '{}';
  elsif k = 'in' then
    if not z.owl or op then raise exception 'too late'; end if; delete from public.ring_turn y where y.game_id = g and y.seat = s and y.k = 'later'; return '{}';
  elsif k = 'go' then
    if z.owl and not (op and s = any (public.sun_act(g))) or z.ph in ('die', 'done') or (body ->> 'nt')::int is distinct from cn then raise exception 'too late'; end if;
    if z.ph = 'vote' then x := (body ->> 'v')::int; if x is null or x = s or x <> all (public.sun_act(g)) then raise exception 'bad turn'; end if; b := jsonb_build_object('v', x);
    elsif z.ph = 'pick' then
      if not s = any (public.sun_owes(g)) or not public.sun_gifts(body -> 'pick') or not z.owl and exists (select 1 from jsonb_array_elements_text(body -> 'pick') e where z.logs[e::int + 1] < z.need) then raise exception 'bad turn'; end if; b := jsonb_build_object('pick', body -> 'pick');
    elsif z.owl then
      select * into m from public.sun_move y where y.game_id = g and y.nt = z.night and y.seat = s; if m.seat is not null and not m.em then return old; end if;   -- a hint that was heard is heard
      x := (body ->> 'at')::int; if x is null or x not between 0 and 6 then raise exception 'bad turn'; end if;
      if x = 6 and z.wood < 1 or exists (select 1 from public.sun_move y where y.game_id = g and y.nt = z.night and y.seat <> s and (y.body ->> 'at')::int = x) then raise exception 'door taken'; end if;
      if x = 6 then if coalesce((body ->> 'ask')::int, 9) not between 0 and 5 then raise exception 'bad turn'; end if; b := jsonb_build_object('at', 6, 'ask', (body ->> 'ask')::int, 'told', true);
      else h := public.sun_hint(x, z.gifts, z.scared, 1, true, z.said); update public.sun_game y set said = y.said || jsonb_build_array(jsonb_build_array(x, h)) where y.game_id = g; b := jsonb_build_object('at', x, 'h', h); end if;
    elsif body ? 'wake' then
      if not public.sun_gifts(body -> 'wake') or exists (select 1 from jsonb_array_elements_text(body -> 'wake') e where z.logs[e::int + 1] < z.need) then raise exception 'bad turn'; end if; b := jsonb_build_object('wake', body -> 'wake');
    else
      if jsonb_typeof(body -> 'at') is distinct from 'array' or jsonb_array_length(body -> 'at') not between 1 and public.sun_hands(g) or exists (select 1 from jsonb_array_elements(body -> 'at') e where jsonb_typeof(e) <> 'number' or e #>> '{}' !~ '^[0-6]$') then raise exception 'bad turn'; end if;
      b := jsonb_build_object('at', body -> 'at');
      if body -> 'at' @> '6' then
        if z.night < 2 or z.wood < 1 or coalesce((body ->> 'ask')::int, 9) not between 0 and 5 or (select count(*) from jsonb_array_elements(body -> 'at') e where e = '6') > 1 then raise exception 'bad turn'; end if;
        if exists (select 1 from public.sun_move y where y.game_id = g and y.nt = z.night and y.seat <> s and y.body -> 'at' @> '6') then raise exception 'lamp taken'; end if;
        b := b || jsonb_build_object('ask', (body ->> 'ask')::int); end if; end if;
    if z.ph = 'night' and not z.owl then
      if z.tgt ? s::text and (body ->> 'guess') ~ '^[0-6]$' then b := b || jsonb_build_object('guess', (body ->> 'guess')::int); end if;
      if (z.card ->> 's')::int = s and (body ->> 'card') ~ '^[01]$' then b := b || jsonb_build_object('card', (body ->> 'card')::int); end if; end if;
    insert into public.sun_move (game_id, nt, seat, body) values (g, cn, s, b) on conflict (game_id, nt, seat) do update set body = excluded.body, em = false, at = now();
    update public.sun_game y set auto = array_remove(y.auto, s::int) where y.game_id = g;
    delete from public.ring_turn y where y.game_id = g and y.seat = s and y.k = 'later';
  elsif k = 'tell' then
    select * into m from public.sun_move y where y.game_id = g and y.nt = z.night and y.seat = s;
    if not z.owl or z.ph <> 'night' or m.seat is null or (body ->> 'nt')::int is distinct from z.night then raise exception 'too late'; end if; if m.body ? 'told' then return old; end if;
    h := m.body -> 'h';
    if s = z.who and body ? 'h' then h := body -> 'h';
      if jsonb_typeof(h) is distinct from 'array' or jsonb_array_length(h) <> 3 or not ((h ->> 0) ~ '^[01]$' and (h ->> 1) ~ '^[0-5]$' and (h ->> 2) ~ '^[0-5]$') or h ->> 0 = '0' and h ->> 2 not in ('0', '1') or h ->> 0 = '1' and h ->> 1 = h ->> 2 then raise exception 'bad turn'; end if;
      h := jsonb_build_array((h ->> 0)::int, (h ->> 1)::int, (h ->> 2)::int); end if;
    update public.sun_move y set body = y.body || jsonb_build_object('told', h), at = now() where y.game_id = g and y.nt = z.night and y.seat = s;
  elsif k = 'thank' then
    x := jsonb_array_length(z.hist);   -- for the newest morning, one friend each time
    if z.owl or x < 1 or o is null or o = s or o <> all (public.sun_act(g)) then raise exception 'bad turn'; end if;
    if exists (select 1 from public.sun_word y where y.game_id = g and y.nt = x and y.seat = s and y.k = 'thank') then return old; end if;
    insert into public.sun_word (game_id, nt, seat, k, who) values (g, x, s, 'thank', o);
    if z.ph <> 'done' then update public.sun_game y set spark = public.sun_plus(y.spark, o, 1) where y.game_id = g; end if;
    perform public.sun_ring(g, (select y.user_id from public.ring_seat y where y.game_id = g and y.seat = o and y.left_at is null and coalesce(y.look_at, '-infinity') < now() - interval '1 minute'));
  elsif k = 'line' or k = 'laugh' and body ? 't' then   -- after the end a line comes as a laugh too: the talk goes on
    t := left(btrim(regexp_replace(coalesce(body ->> 't', ''), '\s+', ' ', 'g')), 240); if t = '' then raise exception 'bad turn'; end if;
    if exists (select 1 from public.sun_word y where y.game_id = g and y.seat = s and y.i = left(body ->> 'i', 40)) then return '{}'; end if;
    if (select count(*) from public.sun_word y where y.game_id = g and y.k = 'line') >= 2000 then raise exception 'too many'; end if;
    insert into public.sun_word (game_id, nt, seat, k, t, i) values (g, jsonb_array_length(z.hist), s, 'line', t, left(body ->> 'i', 40));
    -- somebody who is away hears of the first line since they looked, not of each one
    for m.seat in select y.seat from public.ring_seat y where y.game_id = g and y.seat <> s and y.left_at is null and y.user_id is not null and y.look_at < now() - interval '2 minutes' and not exists (select 1 from public.sun_word w where w.game_id = g and w.k = 'line' and w.seat <> y.seat and w.at > y.look_at and w.i is distinct from left(body ->> 'i', 40)) loop
      perform public.sun_ring(g, (select y.user_id from public.ring_seat y where y.game_id = g and y.seat = m.seat)); end loop;
  elsif k = 'stand' then
    if o is null or o <> all (public.sun_away(g)) then return old; end if;   -- they are back: nothing happens
    perform public.sun_ember(g, o);
  elsif k = 'auto' then
    if not op or z.ph = 'done' or not s = any (public.sun_act(g)) then raise exception 'too late'; end if;
    update public.sun_game y set auto = array_remove(y.auto, s::int) || case when coalesce((body ->> 'on')::boolean, false) then array[s::int] else '{}'::int[] end where y.game_id = g;
    if (body ->> 'on')::boolean and z.ph in ('night', 'vote', 'pick') and s = any (public.sun_owes(g)) and s <> all (public.sun_made(g)) then perform public.sun_ember(g, s); end if;
  elsif k = 'die' then
    if z.ph <> 'die' then return old; end if; x := 1 + floor(random() * 6)::int;
    update public.sun_game y set ph = 'done', res = y.res || jsonb_build_object('die', x, 'by', s, 'won', x = 6), at = now() where y.game_id = g;
  elsif k = 'laugh' then   -- it has the name of the laugh, the one turn that ring still takes when a game is over
    if o is null or o = s or z.ph <> 'done' then raise exception 'bad turn'; end if;
    if exists (select 1 from public.sun_word y where y.game_id = g and y.seat = s and y.k = 'clap' and y.who = o) then return old; end if;
    insert into public.sun_word (game_id, nt, seat, k, who) values (g, 9, s, 'clap', o);
    perform public.sun_ring(g, (select y.user_id from public.ring_seat y where y.game_id = g and y.seat = o and y.left_at is null));
  else raise exception 'bad turn'; end if;
  perform public.sun_go(g);
  return '{}';
end $$;

create or replace function public.sun_view(g uuid, n int, u uuid, s smallint) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r public.ring_round; z public.sun_game; j jsonb; me public.sun_move; fin boolean; cn int; act int[] := public.sun_act(g);
begin
  select * into r from public.ring_round y where y.game_id = g and y.n = sun_view.n; select * into z from public.sun_game y where y.game_id = g;
  fin := z.ph = 'done' or r.done_at is not null; cn := public.sun_nt(z); select * into me from public.sun_move y where y.game_id = g and y.nt = cn and y.seat = s;
  j := jsonb_build_object('n', r.n, 'id', r.id, 'began', r.began_at, 'open', r.open_at, 'done', r.done_at, 'mine', case when r.open_at is null then s = any (act) else s = any (public.sun_made(g)) or not s = any (public.sun_owes(g)) and s = any (act) end,
    'later', to_jsonb(array(select t.seat from public.ring_turn t where t.game_id = g and t.k = 'later' order by 1)),
    'night', z.night, 'nt', cn, 'ph', z.ph, 'lvl', z.lvl, 'lg', z.need, 'hands', public.sun_hands(g), 'logs', to_jsonb(z.logs), 'cloud', z.cloud, 'wood', z.wood, 'hist', z.hist, 'act', to_jsonb(act), 'made', to_jsonb(public.sun_made(g)),
    'ems', to_jsonb(array(select m.seat from public.sun_move m where m.game_id = g and m.nt = cn and m.em)), 'auto', to_jsonb(z.auto), 'away', to_jsonb(array_remove(public.sun_away(g), s::int)), 'at', z.at,
    'my', case when me.seat is not null and not me.em then me.body end, 'tgt', z.tgt -> s::text, 'card', case when (z.card ->> 's')::int = s then z.card end, 'sp', coalesce((z.spark ->> s::text)::int, 0),
    'words', coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', w.id, 'n', w.nt, 's', w.seat, 'k', w.k, 'to', w.who, 't', w.t, 'i', w.i, 'at', w.at)) order by w.id) from (select * from public.sun_word y where y.game_id = g order by y.id desc limit 200) w), '[]'::jsonb));
  if not z.owl and z.ph = 'night' then j := j || jsonb_build_object('lamp', exists (select 1 from public.sun_move m where m.game_id = g and m.nt = cn and m.seat <> s and m.body -> 'at' @> '6')); end if;
  if z.owl and z.ph = 'night' then j := j || jsonb_build_object('doors', to_jsonb(array(select (m.body ->> 'at')::int from public.sun_move m where m.game_id = g and m.nt = cn and m.seat <> s))); end if;
  -- the owl knows everything from the first night
  if z.owl and r.open_at is not null then j := j || jsonb_build_object('owl', z.who = s); end if;
  if fin or z.owl and z.who = s then j := j || jsonb_build_object('gifts', to_jsonb(z.gifts), 'scared', to_jsonb(z.scared)); end if;
  -- an owl that was caught: what it really heard
  if z.owl and (fin or (z.res ->> 'caught')::boolean) then j := j || jsonb_build_object('who', z.who, 'heard', (select coalesce(jsonb_agg(jsonb_build_object('n', m.nt, 'p', (m.body ->> 'at')::int, 'h', m.body -> 'h', 'l', m.body -> 'h' <> m.body -> 'told') order by m.nt), '[]') from public.sun_move m where m.game_id = g and m.seat = z.who and m.body ? 'h')); end if;
  if z.ph in ('die', 'done') or z.owl and z.ph = 'pick' then j := j || jsonb_build_object('res', z.res); end if;
  if fin then j := j || jsonb_build_object('spark', z.spark); end if;
  return jsonb_strip_nulls(j || jsonb_build_object('half', case when r.done_at is not null then null when r.open_at is null then 1 else 2 end));
end $$;
-- the second game has its own names for the same doors
create or replace function public.owl_new(g uuid, n int) returns void language sql volatile security definer set search_path = '' as $$ select public.sun_new(g, n) $$;
create or replace function public.owl_sit(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$ select public.sun_sit(g, n, half) $$;
create or replace function public.owl_in(g uuid, n int, half int) returns smallint[] language sql stable security definer set search_path = '' as $$ select public.sun_in(g, n, half) $$;
create or replace function public.owl_busy(g uuid, n int) returns smallint[] language sql stable security definer set search_path = '' as $$ select '{}'::smallint[] $$;
create or replace function public.owl_open(g uuid, n int) returns void language sql volatile security definer set search_path = '' as $$ select public.sun_open(g, n) $$;
create or replace function public.owl_end(g uuid, n int) returns jsonb language sql volatile security definer set search_path = '' as $$ select public.sun_end(g, n) $$;
create or replace function public.owl_put(g uuid, n int, s smallint, k text, body jsonb, old jsonb) returns jsonb language sql volatile security definer set search_path = '' as $$ select public.sun_put(g, n, s, k, body, old) $$;
create or replace function public.owl_view(g uuid, n int, u uuid, s smallint) returns jsonb language sql stable security definer set search_path = '' as $$ select public.sun_view(g, n, u, s) $$;

-- ---------- small doors in ring, for these two games only. They fit before and after migrate-50 ----------
-- the host lit this and went to sleep: anybody who is in may open the first morning
create or replace function public.sun_start(g uuid, s smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ring_game p join public.ring_round r on r.game_id = p.id and r.n = 1 and r.open_at is null join public.ring_seat h on h.game_id = p.id and h.seat = public.ring_hostseat(g)
    where p.id = g and p.kind in ('sun', 'owl') and p.done_at is null and p.began_at < now() - interval '10 minutes' and coalesce(h.look_at, '-infinity') < now() - interval '10 minutes' and s = any (public.sun_act(g)) and cardinality(public.sun_act(g)) > 1) $$;
-- who sits at the table and has not begun: in these games nobody waits for them
create or replace function public.sun_waits(g uuid, l timestamptz) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select case p.kind when 'sun' then false when 'owl' then l > now() - interval '2 minutes' else true end from public.ring_game p where p.id = g), true) $$;
do $m$ declare f record; s text; begin
  for f in select * from (values ('public.ring_may(uuid,integer,smallint)', 'public.ring_hostseat(g) is null or', 'public.ring_hostseat(g) is null or public.sun_start(g, s) or'),
    ('public.ring_enough(uuid,integer,integer)', 'where s.game_id = g and ', 'where s.game_id = g and public.sun_waits(g, s.look_at) and '),
    ('public.ring_votable(uuid,smallint,smallint)', 'and cardinality(public.ring_people(g)) >= 3', 'and cardinality(public.ring_people(g)) >= 3 and not public.sun_is(g)'),
    ('public.ring_peek(text)', $q$when c.o = 0 then 'open'$q$, $q$when p.kind = 'owl' and c.grp and public.ring_opened(p.id) then 'begun' when c.o = 0 then 'open'$q$)) v(fn, a, b) loop
    s := pg_get_functiondef(f.fn::regprocedure); if position(f.b in s) = 0 then if position(f.a in s) = 0 then raise exception '% is different', f.fn; end if; execute replace(s, f.a, f.b); end if; end loop; end $m$;

-- somebody goes: the others do not wait for them. Without the owl there is nothing to find out
create or replace function public.sun_gone() returns trigger language plpgsql security definer set search_path = '' as $$
declare z public.sun_game;
begin
  select y.* into z from public.sun_game y join public.ring_game p on p.id = y.game_id and p.done_at is null where y.game_id = new.game_id; if z.game_id is null or z.ph = 'done' or not public.ring_opened(new.game_id) then return null; end if;
  if z.owl and z.who = new.seat then update public.sun_game y set ph = 'done', res = y.res || '{"won":true,"flew":true}'::jsonb where y.game_id = new.game_id; return null; end if;
  perform public.sun_go(new.game_id); return null;
end $$;
drop trigger if exists sun_gone on public.ring_seat;
create trigger sun_gone after update of left_at on public.ring_seat for each row when (old.left_at is null and new.left_at is not null) execute function public.sun_gone();

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'sun\_%' or p.proname like 'owl\_%') loop execute format('revoke all on function %s from public, anon, authenticated', f.n); end loop; end $$;
commit;
notify pgrst, 'reload schema';
select 'both games are on the list' what, (select count(*) from public.ring_kind where kind in ('sun', 'owl')) = 2 ok
union all select 'the inner rooms are shut', not has_function_privilege('authenticated', 'public.sun_view(uuid,integer,uuid,smallint)', 'execute') and not has_table_privilege('authenticated', 'public.sun_game', 'select') and not has_table_privilege('anon', 'public.sun_move', 'select');
