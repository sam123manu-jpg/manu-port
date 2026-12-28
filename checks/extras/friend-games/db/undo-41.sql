-- Takes migrate-41 back: the rules of 35, 37 and 40 as they were (the functions exactly as the database gave them before 41). Games that 41 has closed stay closed. Safe to run twice
begin;
set local lock_timeout = '4s';
CREATE OR REPLACE FUNCTION public.fire_end(g uuid, n integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$;
CREATE OR REPLACE FUNCTION public.fire_open(g uuid, n integer)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$select$function$;
CREATE OR REPLACE FUNCTION public.hide_sum(g uuid, n integer, lim integer)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  with h as (select t.seat, coalesce(z.body -> 'f', '[]') f, coalesce(z.body -> 'see', '{}') v from public.ring_turn t left join public.ring_turn z on z.game_id = g and z.n = hide_sum.n and z.seat = t.seat and z.k = 'hunt' where t.game_id = g and t.n = hide_sum.n and t.k = 'look'),
  x as (select t.seat s, h.seat w, (select (q ->> 1)::int from jsonb_array_elements(h.f) q where (q ->> 0)::int = t.seat) at, least(15000, coalesce((h.v ->> t.seat::text)::int, 0)) up from public.ring_turn t left join h on h.seat <> t.seat where t.game_id = g and t.n = hide_sum.n and t.k = 'hide'),
  e as (select x.s, round(avg(coalesce(x.at, lim) + x.up) filter (where x.w is not null))::int ms, coalesce(round(avg(x.up) filter (where x.w is not null)), 0)::int plus, count(x.w) filter (where x.at is null)::int free, exists (select 1 from h where h.seat = x.s) hunted from x group by x.s)
  select coalesce(jsonb_agg(jsonb_build_object('s', e.s, 'ms', e.ms, 'plus', e.plus, 'free', e.free, 'win', coalesce(e.hunted and (e.ms = (select max(w.ms) from e w where w.hunted) or not exists (select 1 from e w where w.hunted and w.ms is not null)), false)) order by e.ms desc nulls last, e.s), '[]') from e $function$;
CREATE OR REPLACE FUNCTION public.ring_add(g uuid, seats jsonb, grp boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := auth.uid(); p public.ring_game; m int; x jsonb; k int; i int;
begin
  select * into p from public.ring_game y where y.id = g and y.maker_id = u for update;
  if p.id is null or public.ring_mine(g) is null then raise exception 'not your game'; end if;
  if p.done_at is not null then raise exception 'it is over'; end if; if public.ring_begun(g) then raise exception 'begun'; end if;
  select q.most into m from public.ring_kind q where q.kind = p.kind;
  select count(*) filter (where s.left_at is null and (s.user_id is not null or s.guest is not null or s.code is not null)), max(s.seat) + 1 into k, i from public.ring_seat s where s.game_id = g;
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
end $function$;
CREATE OR REPLACE FUNCTION public.ring_apart()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r record; a uuid; b uuid;
begin
  if tg_op = 'DELETE' then a := old.owner_id; b := old.person_id; else a := new.owner_id; b := new.person_id; end if;
  if (select count(*) from auth.users z where z.id in (a, b)) < 2 then return null; end if;
  for r in select p.id, p.maker_id, x.seat xs, y.seat ys from public.ring_game p join public.ring_seat x on x.game_id = p.id and x.user_id = a and x.left_at is null join public.ring_seat y on y.game_id = p.id and y.user_id = b and y.left_at is null
            where tg_op <> 'DELETE' or p.maker_id in (a, b) loop
    perform public.ring_exit(r.id, case when r.maker_id = a then r.ys else r.xs end, true);
  end loop;
  return null;
end $function$;
CREATE OR REPLACE FUNCTION public.ring_care(g uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if cardinality(public.ring_people(g)) = 0 then delete from public.ring_game p where p.id = g; return; end if;
  update public.ring_game p set maker_id = public.ring_pick(g)
    where p.id = g and not exists (select 1 from public.ring_seat s where s.game_id = g and s.user_id = p.maker_id and s.left_at is null);
end $function$;
CREATE OR REPLACE FUNCTION public.ring_enough(g uuid, n integer, half integer)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s smallint[] := public.ring_who(g, 'sit', n, 2); c int := cardinality(s); d int;
begin
  if ring_enough.half = 1 then return c >= (select k.least from public.ring_kind k join public.ring_game p on p.kind = k.kind where p.id = g); end if;
  select count(*) into d from unnest(public.ring_who(g, 'in', n, 2)) x where x = any (s);
  return d >= case when c < 3 then least(1, c) else (c + 1) / 2 end;
end $function$;
CREATE OR REPLACE FUNCTION public.ring_exit(g uuid, s smallint, wipe boolean DEFAULT false)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  delete from public.ring_turn t using public.ring_round r where t.game_id = g and t.seat = s and r.game_id = g and r.n = t.n and (wipe or r.done_at is null);
  update public.ring_seat x set left_at = now(), code = null, hung = null, hung_n = null, name = null, guest = null where x.game_id = g and x.seat = s;
  perform public.ring_care(g);
  perform public.ring_go(g);
end $function$;
CREATE OR REPLACE FUNCTION public.ring_full(g uuid, n integer, half integer)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if ring_full.half = 1 then return public.ring_who(g, 'sit', n, 1) <@ public.ring_who(g, 'in', n, 1) and public.ring_enough(g, n, 1)
    -- round one, and a link is still out: only the host knows whether somebody is on the way
    and (ring_full.n > 1 or not public.ring_way(g)); end if;
  return public.ring_who(g, 'sit', n, 2) <@ public.ring_who(g, 'in', n, 2);
end $function$;
CREATE OR REPLACE FUNCTION public.ring_half(g uuid)
 RETURNS TABLE(n integer, half integer, made smallint[], owes smallint[], busy smallint[], since timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r public.ring_round; h int; a smallint[]; b smallint[];
begin
  if not exists (select 1 from public.ring_game p where p.id = g and p.done_at is null) then return; end if;
  select * into r from public.ring_round x where x.game_id = g and x.done_at is null order by x.n limit 1; if r.n is null then return; end if;
  h := case when r.open_at is null then 1 else 2 end;
  a := array(select x from unnest(public.ring_who(g, 'in', r.n, h)) x intersect select x from unnest(public.ring_people(g)) x order by 1);
  b := array(select x from unnest(public.ring_who(g, 'sit', r.n, h)) x intersect select x from unnest(public.ring_people(g)) x except select x from unnest(a) x order by 1);
  return query select r.n, h, a, b, public.ring_who(g, 'busy', r.n, h), case when h = 2 then r.open_at else greatest(r.began_at, (select x.done_at from public.ring_round x where x.game_id = g and x.n = r.n - 1)) end;
end $function$;
CREATE OR REPLACE FUNCTION public.ring_here(g uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if public.ring_mine(g) is not null then perform public.ring_kick_votes(g, public.ring_mine(g)); end if;
  return public.ring_out(g);
end $function$;
CREATE OR REPLACE FUNCTION public.ring_kick_votes(g uuid, s smallint DEFAULT NULL::smallint)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  delete from public.ring_vote v where v.game_id = g and v.who = s $function$;
CREATE OR REPLACE FUNCTION public.ring_may(g uuid, n integer, s smallint)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(public.ring_hostseat(g) is null or s = public.ring_hostseat(g) or (cardinality(public.ring_people(g)) = 2 and exists (select 1 from public.ring_half(g) w where w.half = 2 and s = any (w.made))), false) $function$;
CREATE OR REPLACE FUNCTION public.ring_rounds(g uuid, count integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$;
CREATE OR REPLACE FUNCTION public.ring_sit(code text, key uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := auth.uid(); h uuid := public.ring_hash(ring_sit.key); c record; x record; i uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  if h is not null then
    select s.game_id, s.seat into x from public.ring_seat s where s.guest = h and s.code = ring_sit.code and s.user_id is null and s.left_at is null;
    if x.game_id is not null then
      perform 1 from public.ring_game p where p.id = x.game_id for update;
      if public.ring_mine(x.game_id) is null and not public.ring_known(ring_sit.code, u) then return null; end if;
      perform public.ring_join(x.game_id, x.seat, u);
      return public.ring_one(x.game_id);
    end if;
  end if;
  -- who sits there already gets to the table, also when there is no place any more
  select s.game_id into i from public.ring_seat s where s.code = ring_sit.code and public.ring_mine(s.game_id) is not null limit 1; if i is not null then return public.ring_one(i); end if;
  select * into c from public.ring_code(ring_sit.code);
  if c.g is null then return null; end if;
  perform 1 from public.ring_game p where p.id = c.g for update;
  if public.ring_mine(c.g) is not null then return public.ring_one(c.g); end if;
  if not public.ring_known(ring_sit.code, u) then return null; end if;
  select * into c from public.ring_code(ring_sit.code);   -- once more, now that nobody else can take it
  if c.g is null then return null; end if;
  if exists (select 1 from public.ring_seat s where s.game_id = c.g and s.user_id = u) then
    update public.ring_seat s set left_at = null, joined_at = now(), code = case when c.grp then ring_sit.code end, grp = c.grp where s.game_id = c.g and s.user_id = u;
    if not c.grp then update public.ring_seat s set left_at = now(), code = null, name = null where s.game_id = c.g and s.seat = c.s; end if;
  elsif c.grp then insert into public.ring_seat (game_id, seat, user_id, code, grp, joined_at) values (c.g, c.s, u, ring_sit.code, true, now());
  else update public.ring_seat s set user_id = u, name = null, joined_at = now() where s.game_id = c.g and s.seat = c.s; end if;
  if c.grp then update public.ring_game p set free = p.free - 1, code = case when p.free > 1 then p.code end where p.id = c.g; end if;
  return public.ring_one(c.g);
end $function$;
CREATE OR REPLACE FUNCTION public.ring_votable(g uuid, s smallint, me smallint)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(s <> me and s = any (public.ring_people(g)) and me = any (public.ring_people(g)) and cardinality(public.ring_people(g)) >= 3 and s is distinct from public.ring_only(g) and exists (select 1 from public.ring_game p where p.id = g and p.done_at is null), false) $function$;
CREATE OR REPLACE FUNCTION public.ring_vote_put(g uuid, who integer, yes boolean DEFAULT true)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$;
CREATE OR REPLACE FUNCTION public.ring_votes_need(g uuid)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select ((cardinality(public.ring_people(g)) - 1) / 2 + 1)::int $function$;
drop function if exists public.ring_short(uuid), public.ring_least(uuid, int), public.ring_opened(uuid);
commit;
notify pgrst, 'reload schema';
