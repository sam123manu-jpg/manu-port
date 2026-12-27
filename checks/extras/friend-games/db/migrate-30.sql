-- Happember: "Hide Ember" (27 Dec 2026). NOT RUN on the real database yet.
-- Runs after migrate-28.sql (the common ground of the games in rounds). Adds its functions and one row, changes nothing that exists. Safe to run twice. Way back: undo-30.sql
-- A round: everybody hides a white Ember in the same room and paints her, then everybody hunts for the others. The most seconds win: the time hidden, and a bonus for being looked at without being seen.
--   turns: hide {x, y, p, ink, say}   look {}: the hunt begins, the clock runs from here   hunt {f, m, see, over}   go {}: don't wait for the others   maps {on}: the places in the draw   in {}: I begin to paint here   laugh {to}
--   the next round begins as soon as a hunt opens, so one visit can be: hunt, then hide again. It opens when the one before is over
-- Where somebody hides is told to nobody before that person's own clock runs.
begin;
set local lock_timeout = '4s';
do $$ begin if to_regclass('public.ring_kind') is null then raise exception 'migrate-28 is missing'; end if; end $$;
insert into public.ring_kind (kind, least, most, places) values ('hide', 2, 6, 6) on conflict (kind) do update set least = excluded.least, most = excluded.most, places = excluded.places;

-- the places in the draw. Everybody in the game may choose them, two at least. The flower field ('bloom') is the hard one, it is only there when somebody ticked it
create or replace function public.hide_maps(g uuid) returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce((select array_agg(m) from public.ring_game p, jsonb_array_elements_text(p.data -> 'maps') m where p.id = g), array['shop','beds','town','cabin','hill']) $$;
-- a place for round n: one of them by chance, but not one of the last few. With two in the draw nobody can know what comes, and it is never the same one three times in a row.
-- shop, beds, town and bloom are put together by the phones from the number s, another order every round. The others are pictures with a side and a light
create or replace function public.hide_room(g uuid, n int) returns jsonb language sql volatile security definer set search_path = '' as $$
  with m as (select public.hide_maps(g) a), l as (select z.data -> 'room' ->> 'r' r, row_number() over (order by z.n desc) i from public.ring_round z where z.game_id = g and z.n < hide_room.n),
  k as (select case when cardinality(m.a) = 2 then case when (select r from l where i = 1) = (select r from l where i = 2) then 1 else 0 end else (cardinality(m.a) - 1) / 2 end no from m),
  x as (select u.r, u.r in ('shop', 'beds', 'town', 'bloom') big from m, unnest(m.a) u(r) where not exists (select 1 from l, k where l.i <= k.no and l.r = u.r) order by random() limit 1)
  select jsonb_strip_nulls(jsonb_build_object('r', x.r, 'f', case when x.big then 0 else floor(random() * 2)::int end, 'l', case when x.r = 'town' then 0 when x.big then floor(random() * 2)::int else floor(random() * 3)::int end, 's', case when x.big then floor(random() * 1000000)::int end)) from x $$;
drop function if exists public.hide_room(uuid);
-- is this person's hunt over? Said so, or the clock ran out. Two minutes more for a slow connection
create or replace function public.hide_over(g uuid, n int, s smallint, lim int) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ring_turn t where t.game_id = g and t.n = hide_over.n and t.seat = s and t.k = 'hunt' and (t.body ->> 'over')::boolean)
      or exists (select 1 from public.ring_turn t where t.game_id = g and t.n = hide_over.n and t.seat = s and t.k = 'look' and t.at < now() - make_interval(secs => lim / 1000.0 + 120)) $$;

create or replace function public.hide_put(g uuid, n int, s smallint, k text, body jsonb, old jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare r public.ring_round; x numeric; y numeric; p int; e jsonb; lim int; a int; o jsonb; seats smallint[]; f jsonb := '[]'; m jsonb := '[]'; v jsonb := '{}'; t int; c text; c_ text[];
begin
  select * into r from public.ring_round z where z.game_id = g and z.n = hide_put.n;
  if body is null then raise exception 'it stays'; end if;
  if k = 'hide' then
    if r.open_at is not null then raise exception 'too late'; end if;
    if old is not null then return old; end if;                               -- once is once. The same one sent twice is no mistake
    if body ->> 'r' <> r.data -> 'room' ->> 'r' then raise exception 'other place'; end if;   -- painted for a place that is gone
    x := (body ->> 'x')::numeric; y := (body ->> 'y')::numeric; p := (body ->> 'p')::int;
    if x is null or y is null or p is null or x not between 0 and 10000 or y not between 0 and 10000 or p not between 0 and 3 then raise exception 'bad place'; end if;
    if jsonb_typeof(body -> 'ink') is distinct from 'array' or jsonb_array_length(body -> 'ink') not between 1 and 700 then raise exception 'no paint'; end if;
    -- a line is numbers and nothing else: colour, brush, first point, steps
    if exists (select 1 from jsonb_array_elements(body -> 'ink') l where jsonb_typeof(l) <> 'array') then raise exception 'bad paint'; end if;
    if exists (select 1 from jsonb_array_elements(body -> 'ink') l where jsonb_array_length(l) < 4 or jsonb_array_length(l) % 2 = 1 or exists (select 1 from jsonb_array_elements(l) z where jsonb_typeof(z) <> 'number')) then raise exception 'bad paint'; end if;
    return jsonb_strip_nulls(jsonb_build_object('x', round(x), 'y', round(y), 'p', p, 'ink', body -> 'ink', 'say', public.draw_free(body ->> 'say', 40)));
  elsif k = 'maps' then                                                      -- which places are in the draw
    select array_agg(q.v order by q.i) into c_ from unnest(array['shop','beds','town','cabin','snug','hill','yard','peak','bloom']) with ordinality q(v, i) where jsonb_typeof(body -> 'on') = 'array' and body -> 'on' ? q.v;
    if coalesce(cardinality(c_), 0) < 2 then raise exception 'two at least'; end if;
    update public.ring_game z set data = z.data || jsonb_build_object('maps', to_jsonb(c_), 'mapby', s), at = now() where z.id = g;
    -- the next place changes at once, unless somebody is in it already
    update public.ring_round z set data = z.data || jsonb_build_object('room', public.hide_room(g, z.n)) where z.game_id = g and z.open_at is null and z.data -> 'room' ->> 'r' <> all (c_)
      and not exists (select 1 from public.ring_turn t where t.game_id = g and t.n = z.n and t.k in ('hide', 'in'));
    return jsonb_build_object('on', to_jsonb(c_));
  elsif k = 'in' then                                                        -- I begin to paint: from now on this place stays
    if r.open_at is not null then raise exception 'too late'; end if;
    return '{}';
  elsif k = 'go' then
    if r.open_at is not null then return '{}'; end if;
    if not exists (select 1 from public.ring_game z join public.ring_seat w on w.game_id = z.id and w.seat = s and w.user_id = z.maker_id where z.id = g) then raise exception 'not your game'; end if;
    if (select count(*) from public.ring_turn z where z.game_id = g and z.n = hide_put.n and z.k = 'hide') < 2 then raise exception 'too few'; end if;
    return '{}';
  elsif k = 'look' then
    if r.open_at is null or r.done_at is not null then raise exception 'not open'; end if;
    if old is not null then raise exception 'it runs'; end if;                -- the clock of before counts
    return '{}';
  elsif k = 'hunt' then
    if r.open_at is null then raise exception 'not open'; end if;
    select extract(epoch from now() - z.at) * 1000 into a from public.ring_turn z where z.game_id = g and z.n = hide_put.n and z.seat = s and z.k = 'look';
    if a is null then raise exception 'not begun'; end if;
    lim := (r.data ->> 'all')::int;
    if r.done_at is not null or (old ->> 'over')::boolean or a > lim + 120000 then return coalesce(old, '{"f":[],"m":[],"over":true}'); end if;   -- what comes too late changes nothing
    select array_agg(z.seat) into seats from public.ring_turn z where z.game_id = g and z.n = hide_put.n and z.k = 'hide' and z.seat <> s;
    if jsonb_typeof(body -> 'm') = 'array' then select coalesce(jsonb_agg(q.z order by q.i), '[]') into m from (select z, i from jsonb_array_elements(body -> 'm') with ordinality w(z, i) where jsonb_typeof(z) = 'array' and jsonb_array_length(z) = 3 and jsonb_typeof(z -> 0) = 'number' and jsonb_typeof(z -> 1) = 'number' and jsonb_typeof(z -> 2) = 'number' and i <= 60) q; end if;
    -- a find that was there stays as it was. A new one can not be earlier than the last one
    f := coalesce(old -> 'f', '[]');
    if jsonb_typeof(body -> 'f') = 'array' then
      for e in select z from jsonb_array_elements(body -> 'f') z loop
        if jsonb_typeof(e) <> 'array' or (e ->> 0)::smallint <> all (seats) or exists (select 1 from jsonb_array_elements(f) z where z -> 0 = e -> 0) then continue; end if;
        t := greatest(0, least(lim, (e ->> 1)::numeric))::int;
        if t > a + 3000 * jsonb_array_length(m) + 1500 then raise exception 'not yet'; end if;
        f := f || jsonb_build_array(jsonb_build_array(e -> 0, t));
      end loop; end if;
    foreach p in array seats loop c := p::text; if jsonb_typeof(body -> 'see' -> c) = 'number' then v := v || jsonb_build_object(c, greatest(0, least(lim, coalesce((select (z ->> 1)::int from jsonb_array_elements(f) z where z ->> 0 = c), lim), (body -> 'see' ->> c)::numeric))::int); end if; end loop;
    return jsonb_build_object('f', f, 'm', m, 'see', v, 'over', coalesce((body ->> 'over')::boolean, false) or jsonb_array_length(f) >= cardinality(seats));
  elsif k = 'laugh' then
    if r.done_at is null then raise exception 'not yet'; end if;
    if old is not null then return old; end if;
    p := (body ->> 'to')::int;
    if p is null then return '{}'; end if;                                    -- nobody this time
    if p = s then raise exception 'not yourself'; end if;
    select z.body into o from public.ring_turn z where z.game_id = g and z.n = hide_put.n and z.k = 'hide' and z.seat = p;
    if o is null then raise exception 'nobody hid there'; end if;
    perform public.laugh_add((select w.user_id from public.ring_seat w where w.game_id = g and w.seat = s), (select w.user_id from public.ring_seat w where w.game_id = g and w.seat = p), 'hide', r.id, coalesce(o ->> 'say', ''), null);
    return jsonb_build_object('to', p);
  end if;
  raise exception 'no such turn';
end $$;

-- the end of a round. For each hunter an Ember has the seconds until she was found, or the whole time of that hunt, and a bonus: the seconds that this hunter looked right at her
-- without seeing her, 15 at most, so that a phone left lying on the table gives nobody the game. Then the middle of all who hunted. Who did not hunt can not win
create or replace function public.hide_sum(g uuid, n int, lim int) returns jsonb language sql stable security definer set search_path = '' as $$
  with h as (select t.seat, coalesce(z.body -> 'f', '[]') f, coalesce(z.body -> 'see', '{}') v from public.ring_turn t left join public.ring_turn z on z.game_id = g and z.n = hide_sum.n and z.seat = t.seat and z.k = 'hunt' where t.game_id = g and t.n = hide_sum.n and t.k = 'look'),
  x as (select t.seat s, h.seat w, (select (q ->> 1)::int from jsonb_array_elements(h.f) q where (q ->> 0)::int = t.seat) at, least(15000, coalesce((h.v ->> t.seat::text)::int, 0)) up from public.ring_turn t left join h on h.seat <> t.seat where t.game_id = g and t.n = hide_sum.n and t.k = 'hide'),
  e as (select x.s, round(avg(coalesce(x.at, lim) + x.up) filter (where x.w is not null))::int ms, coalesce(round(avg(x.up) filter (where x.w is not null)), 0)::int plus, count(x.w) filter (where x.at is null)::int free, exists (select 1 from h where h.seat = x.s) hunted from x group by x.s)
  select coalesce(jsonb_agg(jsonb_build_object('s', e.s, 'ms', e.ms, 'plus', e.plus, 'free', e.free, 'win', coalesce(e.hunted and e.ms = (select max(w.ms) from e w where w.hunted), false)) order by e.ms desc nulls last, e.s), '[]') from e $$;

create or replace function public.hide_go(g uuid) returns void language plpgsql volatile security definer set search_path = '' as $$
declare r public.ring_round; who smallint[]; hid int; hunted int; looked int; wait int; res jsonb; lim int; i int := 0; first timestamptz;
begin
  if not exists (select 1 from public.ring_round z where z.game_id = g) then insert into public.ring_round (game_id, n, data) values (g, 1, jsonb_build_object('room', public.hide_room(g, 1))) on conflict do nothing; return; end if;
  loop
    i := i + 1; exit when i > 4;
    select * into r from public.ring_round z where z.game_id = g and z.done_at is null order by z.n limit 1; exit when r.n is null;
    if r.open_at is null then
      select count(*), min(t.at) into hid, first from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'hide';
      if hid < 2 then exit; end if;
      -- who is waited for: everybody in the first round, later only who did something in the round before. One who sleeps can always come back and stops nobody
      select coalesce(array_agg(w), '{}') into who from unnest(public.ring_people(g)) w where r.n = 1 or exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n - 1 and t.seat = w and t.k in ('hide', 'look'))
        or exists (select 1 from public.ring_seat z where z.game_id = g and z.seat = w and z.joined_at > (select q.open_at from public.ring_round q where q.game_id = g and q.n = r.n - 1));
      -- somebody may still come with a link: they have the same day
      select (select count(*) from public.ring_seat s where s.game_id = g and s.left_at is null and s.user_id is null and s.code is not null) + (select p.free from public.ring_game p where p.id = g) into wait;
      if r.due_at is null then r.due_at := first + interval '24 hours'; update public.ring_round z set due_at = r.due_at where z.game_id = g and z.n = r.n; end if;
      exit when not (now() >= r.due_at or exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'go')
        or (wait = 0 and not exists (select 1 from unnest(who) w where not exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = w and t.k = 'hide'))));
      perform 1 from public.ring_game p where p.id = g for update;
      update public.ring_round z set open_at = now(), due_at = now() + interval '24 hours', data = z.data || jsonb_build_object('all', case when hid >= 4 then 90000 else 60000 end + case when r.data -> 'room' ->> 'r' = 'bloom' then 30000 else 0 end) where z.game_id = g and z.n = r.n and z.open_at is null;
      if found then
        update public.ring_game p set at = now() where p.id = g;
        insert into public.ring_round (game_id, n, data) values (g, r.n + 1, jsonb_build_object('room', public.hide_room(g, r.n + 1))) on conflict do nothing;
        -- the page shows the last three rounds and no older ones. Paintings are big (up to 40 kB), so older ones go. Who won how often stays in the game
        delete from public.ring_turn t where t.game_id = g and t.n < r.n - 2;
      end if;
    else
      lim := (r.data ->> 'all')::int;
      select coalesce(array_agg(t.seat), '{}') into who from public.ring_turn t where t.game_id = g and t.n = r.n and (t.k = 'hide' or t.k = 'look' and not exists (select 1 from public.ring_turn z where z.game_id = g and z.n = r.n and z.k = 'hide' and z.seat = t.seat)) and t.seat = any (public.ring_people(g));
      select count(*) filter (where public.hide_over(g, r.n, w, lim)), count(*) filter (where exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = w and t.k = 'look')) into hunted, looked from unnest(who) w;
      -- all have hunted, or a day went by and somebody has. Nobody waits for a hunt that runs right now longer than its clock
      exit when not (hunted > 0 and hunted = cardinality(who) or (now() >= r.due_at and hunted > 0 and hunted = looked));
      perform 1 from public.ring_game p where p.id = g for update;
      res := public.hide_sum(g, r.n, lim);
      update public.ring_round z set done_at = now(), due_at = null, data = z.data || jsonb_build_object('res', res) where z.game_id = g and z.n = r.n and z.done_at is null;
      if found then update public.ring_game p set at = now(), data = jsonb_set(p.data, '{wins}', coalesce(p.data -> 'wins', '{}') || coalesce((select jsonb_object_agg(x ->> 's', coalesce((p.data -> 'wins' ->> (x ->> 's'))::int, 0) + 1) from jsonb_array_elements(res) x where (x ->> 'win')::boolean), '{}')) where p.id = g; end if;
    end if;
  end loop;
end $$;

-- what one person may see of a round. Before their own clock runs: who has hidden, never where
create or replace function public.hide_view(g uuid, n int, u uuid, s smallint) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('n', r.n, 'id', r.id, 'began', r.began_at, 'due', r.due_at, 'open', r.open_at, 'done', r.done_at, 'room', r.data -> 'room', 'all', (r.data ->> 'all')::int,
      'hid', coalesce((select jsonb_agg(t.seat order by t.at) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'hide'), '[]'::jsonb),
      'last', case when r.open_at is null then (select max(t.at) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'hide' and t.seat <> s) end,
      'ready', coalesce((select jsonb_agg(w order by w) from unnest(public.ring_people(g)) w where r.open_at is not null and public.hide_over(g, r.n, w, (r.data ->> 'all')::int)), '[]'::jsonb),
      'mine', (select t.body from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = s and t.k = 'hide'),
      'look', (select t.at from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = s and t.k = 'look'),
      'hunt', (select t.body from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = s and t.k = 'hunt'),
      'over', case when r.open_at is not null and public.hide_over(g, r.n, s, (r.data ->> 'all')::int) then true end,
      'list', case when r.done_at is not null or exists (select 1 from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = s and t.k = 'look')
        then (select jsonb_agg(jsonb_build_object('s', t.seat) || t.body order by t.at) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'hide' and t.seat <> s) end,
      'res', case when r.done_at is not null then r.data -> 'res' end,
      'hunts', case when r.done_at is not null then (select jsonb_agg(jsonb_build_object('s', t.seat) || t.body) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'hunt') end,
      'laugh', (select t.body from public.ring_turn t where t.game_id = g and t.n = r.n and t.seat = s and t.k = 'laugh'),
      -- a laugh for you shows at once, the others once you have given yours
      'laughs', (select jsonb_agg(jsonb_build_object('by', t.seat, 'to', t.body -> 'to', 'at', t.at)) from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'laugh' and t.body ? 'to' and (t.seat = s or (t.body ->> 'to')::int = s or exists (select 1 from public.ring_turn z where z.game_id = g and z.n = r.n and z.seat = s and z.k = 'laugh'))),
      'maps', to_jsonb(public.hide_maps(g)), 'mapby', (select p.data -> 'mapby' from public.ring_game p where p.id = g),
      'wins', case when r.done_at is not null then (select p.data -> 'wins' from public.ring_game p where p.id = g) end))
    from public.ring_round r where r.game_id = g and r.n = hide_view.n $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'hide\_%' loop execute format('revoke all on function %s from public, anon, authenticated', f.n); end loop; end $$;
commit;

select 'only the common ground can call it' what, not bool_or(has_function_privilege('authenticated', p.oid, 'execute')) ok from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'hide\_%'
union all select 'the game is on the list', exists (select 1 from public.ring_kind where kind = 'hide');
