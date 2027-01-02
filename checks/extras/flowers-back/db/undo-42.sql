-- the way back from migrate-42 (only while migrate-60 and later ones have not run: they change two of these functions too). Deletes the new signs between friends and where arranged flowers stand, nothing else. First put the page of before back
begin;
set local lock_timeout = '4s';
do $$ begin if to_regclass('public.with_sign') is not null then raise exception 'migrate-60 is in: undo that one first'; end if; end $$;
drop function if exists public.flower_give2(uuid,uuid,text,text,text,text,text,text,text), public.glad_news(), public.glad_add(uuid,uuid,text,uuid,text,text,int,jsonb), public.glad_send(text,uuid,int,text,jsonb), public.push_left(uuid,text), public.push_count(jsonb), public.push_max(), public.push_small(text);
CREATE OR REPLACE FUNCTION public.flower_json(u uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'spots', coalesce((select jsonb_agg(public.flower_who(u, s.friend_id) || jsonb_build_object('id', s.id, 'parts', s.parts, 'at', s.at) order by s.at desc) from public.flower_spot s where s.owner_id = u), '[]'::jsonb),
    'come', coalesce((select jsonb_agg(public.flower_who(u, g.from_id) || jsonb_build_object('id', g.id, 'k', g.k, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at) order by g.given_at desc)
               from public.flower_gift g where g.to_id = u and g.got_at is null and g.no_at is null), '[]'::jsonb),
    -- the shelves in the cabin: the last six bunches of each friend. Here they stay fresh, whatever happens in the garden
    'shelf', coalesce((select jsonb_agg(public.flower_who(u, q.from_id) || jsonb_build_object('id', q.id, 'k', q.k, 'r', q.r, 'v', q.v, 'line', coalesce(q.line, ''), 'at', q.given_at) order by q.given_at desc)
               from (select g.*, row_number() over (partition by g.from_id order by g.given_at desc) n from public.flower_gift g where g.to_id = u and g.got_at is not null and g.kept) q where q.n <= 6), '[]'::jsonb),
    'gave', coalesce((select jsonb_agg(q.j order by q.t desc) from (select g.given_at t, jsonb_strip_nulls(jsonb_build_object('id', g.id, 'to', g.to_id, 'name', case when g.to_id is null then g.name else public.flower_who(u, g.to_id) ->> 'name' end,
                 'k', g.k, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at, 'got', g.got_at, 'code', case when g.to_id is null then g.code end)) j
               from public.flower_gift g where g.from_id = u order by g.given_at desc limit 60) q), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(q.j order by q.t desc) from (select p.at t, public.flower_who(u, p.friend_id) || jsonb_build_object('id', p.id, 'm', p.m, 'r', p.r, 'line', coalesce(p.line, ''), 'at', p.at) j
               from public.flower_page p where p.owner_id = u order by p.at desc limit 300) q), '[]'::jsonb),
    -- your flowers in the garden of a friend. Only good news, and only of people you still know
    'news', coalesce((select jsonb_agg(public.flower_who(u, s.owner_id) || jsonb_build_object('what', s.what, 'at', s.new_at, 'k', (select p ->> 'k' from jsonb_array_elements(s.parts) with ordinality e(p, i) where p ->> 'own' is null order by i limit 1)) order by s.new_at desc)
               from public.flower_spot s where s.friend_id = u and s.new_at > coalesce(s.told_at, '-infinity') and public.cir_linked(u, s.owner_id)
                and exists (select 1 from jsonb_array_elements(s.parts) p where p ->> 'own' is null)), '[]'::jsonb)) $function$
;
CREATE OR REPLACE FUNCTION public.flower_give(g uuid, person uuid, name text, k text, r text DEFAULT ''::text, line text DEFAULT NULL::text, v text DEFAULT ''::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := public.flower_me(); c text; t timestamptz; l text := nullif(left(btrim(regexp_replace(coalesce(flower_give.line, ''), '\s+', ' ', 'g')), 80), '');
begin
  if exists (select 1 from public.flower_gift x where x.id = g) then
    if not exists (select 1 from public.flower_gift x where x.id = g and x.from_id = u) then raise exception 'bad id'; end if;
    return public.flower_out(u);
  end if;
  perform 1 from public.circle_me m where m.user_id = u for update;
  if not found then raise exception 'no name'; end if;
  if (select count(*) from public.flower_gift x where x.from_id = u and x.given_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  if person is not null then
    if person = u or not public.cir_linked(u, person) then raise exception 'not your friend'; end if;
  else
    if btrim(coalesce(flower_give.name, '')) = '' then raise exception 'for whom'; end if;
    if (select count(*) from public.circle_invites v where v.maker_id = u and v.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
    -- it is a little older than the invite for everybody, so that one never becomes this one
    c := public.cir_plain(u); select v.created_at into t from public.circle_invites v where v.code = c;
    c := public.cir_code();
    insert into public.circle_invites (code, maker_id, created_at) values (c, u, t - interval '1 microsecond');
  end if;
  insert into public.flower_gift (id, from_id, to_id, name, code, k, r, v, line) values (g, u, person, case when person is null then public.cir_name(flower_give.name) end, c, flower_give.k, coalesce(flower_give.r, ''), coalesce(flower_give.v, ''), l);
  return public.flower_out(u);
end $function$
;
CREATE OR REPLACE FUNCTION public.flower_all()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := public.flower_me();
begin
  delete from public.flower_gift g where g.got_at is null and (g.to_id is null or g.no_at is not null) and g.given_at < now() - interval '90 days';
  return public.flower_out(u);
end $function$
;
CREATE OR REPLACE FUNCTION public.flower_plant(g uuid, d date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := public.flower_me(); x public.flower_gift; s public.flower_spot; p jsonb; y date := public.flower_date(d);
begin
  select * into x from public.flower_gift z where z.id = g and z.to_id = u for update;
  if x.id is null then raise exception 'no such flowers'; end if;
  if x.got_at is not null then return public.flower_out(u); end if;
  p := jsonb_build_object('g', x.id, 'k', x.k, 'm', public.flower_mid(x.k), 'r', x.r, 'v', x.v, 'line', coalesce(x.line, ''), 'at', x.given_at, 'days', 1, 'day', y);
  -- two bunches of one friend planted in the same second
  perform pg_advisory_xact_lock(hashtextextended(u::text || coalesce(x.from_id::text, ''), 0));
  if x.from_id is not null then select * into s from public.flower_spot z where z.owner_id = u and z.friend_id = x.from_id for update; end if;
  if s.id is null then insert into public.flower_spot (owner_id, friend_id, parts, new_at, what) values (u, x.from_id, jsonb_build_array(p), now(), 'new');
  else
    -- a place holds six bunches: the oldest makes room
    s.parts := jsonb_build_array(p) || s.parts;
    while jsonb_array_length(s.parts) > 6 loop perform public.flower_press(u, s.friend_id, s.parts -> -1); s.parts := s.parts - (-1); end loop;
    update public.flower_spot z set parts = s.parts, at = now(), new_at = now(), what = 'new' where z.id = s.id;
  end if;
  update public.flower_gift z set got_at = now() where z.id = g;
  -- the shelf holds six of each friend too. What falls off it does not come back
  update public.flower_gift z set kept = false where z.id in (select q.id from (select h.id, row_number() over (order by h.given_at desc) n from public.flower_gift h
    where h.to_id = u and h.from_id is not distinct from x.from_id and h.got_at is not null and h.kept) q where q.n > 6);
  return public.flower_out(u);
end $function$
;
CREATE OR REPLACE FUNCTION public.flower_peek(code text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('id', g.id, 'from', m.name, 'to', g.name, 'k', g.k, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at)
    from public.flower_gift g join public.circle_invites i on i.code = g.code and i.ended_at is null join public.circle_me m on m.user_id = g.from_id
   where g.code = flower_peek.code and g.to_id is null $function$
;
CREATE OR REPLACE FUNCTION public.wait_open(maker uuid)
 RETURNS TABLE(code text, k text, id uuid, seat smallint, name text, at timestamp with time zone, wait uuid, x jsonb)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select s.code, 'play', p.id, s.seat, s.name, p.began_at, i.wait_id, jsonb_build_object('pic', p.pic)
    from public.play p join public.play_seat s on s.play_id = p.id join public.circle_invites i on i.code = s.code and i.ended_at is null
   where p.maker_id = wait_open.maker and p.done_at is null and s.user_id is null and s.left_at is null and s.name is not null
  union all
  select s.code, 'draw', p.id, s.seat, s.name, p.began_at, i.wait_id, jsonb_build_object('kind', p.kind)
    from public.draw_game p join public.draw_seat s on s.game_id = p.id join public.circle_invites i on i.code = s.code and i.ended_at is null
   where p.maker_id = wait_open.maker and p.done_at is null and s.user_id is null and s.left_at is null and s.name is not null
  union all
  select g.code, 'gift', g.id, null::smallint, g.name, g.given_at, i.wait_id, jsonb_build_object('k', g.k, 'r', g.r, 'v', g.v)
    from public.flower_gift g join public.circle_invites i on i.code = g.code and i.ended_at is null
   where g.from_id = wait_open.maker and g.to_id is null and g.name is not null $function$
;
CREATE OR REPLACE FUNCTION public.glad_all()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := public.flower_me();
begin
  return jsonb_build_object('now', now(),
    'news', coalesce((select jsonb_agg(q.j order by q.t desc) from (select g.at t, public.flower_who(u, g.from_id) || jsonb_strip_nulls(jsonb_build_object('id', g.id, 'kind', g.kind, 'thing', g.thing, 'what', g.what, 'k', g.k, 'n', g.n, 'at', g.at)) j
       from public.glad g where g.to_id = u and g.told_at is null and g.at > now() - interval '30 days' and public.cir_linked(u, g.from_id)
        -- petals come together with the news where the flowers stand. If the friend has not chosen a place yet, a few minutes later
        and (g.kind <> 'petals' or g.at < now() - interval '3 minutes' or exists (select 1 from public.flower_gift x where x.id = g.thing and x.got_at is not null))
       order by g.at desc limit 40) q), '[]'::jsonb),
    'at', coalesce((select jsonb_object_agg(x.id, case when x.yard then 'y' else 's' end) from public.flower_gift x where x.from_id = u and x.got_at is not null and x.to_id is not null and (x.yard or x.kept and x.v <> 'sd') and public.cir_linked(u, x.to_id)), '{}'::jsonb));
end $function$
;
CREATE OR REPLACE FUNCTION public.glad_add(u uuid, f uuid, kind text, thing uuid, what text, k text, n integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare i uuid;
begin
  if u is null or f is null or u = f or not public.cir_linked(u, f) or not public.cir_linked(f, u) then return false; end if;
  insert into public.glad (to_id, from_id, kind, thing, what, k, n) values (u, f, glad_add.kind, glad_add.thing, glad_add.what, glad_add.k, greatest(1, least(7, coalesce(glad_add.n, 1)))) on conflict do nothing returning id into i;
  if i is null then return false; end if;
  -- the notice with the app closed. Petals wait until the flowers have a place
  if to_regprocedure('public.push_add(uuid,uuid,text,uuid,interval,timestamptz)') is not null then
    execute 'select public.push_add($1, $2, $3, $4, $5)' using u, f, case glad_add.kind when 'seed' then 'back' when 'hung' then 'hangs' else glad_add.kind end, glad_add.thing, case when glad_add.kind = 'petals' then interval '3 minutes' else interval '45 seconds' end;
  end if;
  return true;
end $function$
;
CREATE OR REPLACE FUNCTION public.glad_send(kind text, thing uuid, n integer DEFAULT 1, k text DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := public.flower_me(); g public.flower_gift; w text; ok boolean := false; p uuid;
begin
  if glad_send.kind in ('petals', 'bloom', 'seed') then
    select * into g from public.flower_gift x where x.id = glad_send.thing and x.to_id = u and x.no_at is null;
    if g.id is null or g.from_id is null then return false; end if;
    if glad_send.kind <> 'petals' and g.got_at is null then return false; end if;
    -- a seed comes back only from a bunch that has left the shelf
    if glad_send.kind = 'seed' and (g.kept or g.v = 'sd') then return false; end if;
    if glad_send.kind <> 'petals' and coalesce(glad_send.k, '') !~ '^(~[A-Za-z]{2}|[A-Za-z])[0-9a-z]$' then raise exception 'bad flower'; end if;
    return public.glad_add(g.from_id, u, glad_send.kind, g.id, 'gift', case when glad_send.kind = 'petals' then g.k else glad_send.k end, n);
  elsif glad_send.kind in ('bird', 'hung') then
    -- a finished puzzle or drawing: everybody who made it with me hears it
    if exists (select 1 from public.play x join public.play_seat s on s.play_id = x.id where x.id = glad_send.thing and x.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung)) then w := 'play';
    elsif exists (select 1 from public.draw_game x join public.draw_seat s on s.game_id = x.id where x.id = glad_send.thing and x.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung is not null)) then w := 'draw';
    else return false; end if;
    for p in select s.user_id from public.play_seat s where w = 'play' and s.play_id = glad_send.thing and s.user_id is not null and s.user_id <> u and s.left_at is null and s.away_at is null
       union select s.user_id from public.draw_seat s where w = 'draw' and s.game_id = glad_send.thing and s.user_id is not null and s.user_id <> u and s.left_at is null and s.away_at is null loop
      ok := public.glad_add(p, u, glad_send.kind, glad_send.thing, w, null, 1) or ok;
    end loop;
    return ok;
  end if;
  raise exception 'bad kind';
end $function$
;
CREATE OR REPLACE FUNCTION public.push_due(k text, most integer DEFAULT 12)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare o jsonb;
begin
  if not public.push_ok(k) then raise exception 'no'; end if;
  delete from public.push_news n where n.at < now() - interval '3 days' and n.due < now() - interval '3 days';
  with me as (
    select m.*, extract(hour from now() at time zone m.tz) h from public.push_me m where exists (select 1 from public.push_news n where n.user_id = m.user_id and n.due <= now())
  ), pairs as (
    select n.user_id, n.from_id, min(n.due) d from public.push_news n join me on me.user_id = n.user_id
     where n.due <= now() and not (me.quiet and (me.h >= 22 or me.h < 8))
     group by n.user_id, n.from_id order by min(n.due) limit least(greatest(push_due.most, 1), 40)
  ), gone as (
    delete from public.push_news n using pairs p where n.user_id = p.user_id and n.from_id is not distinct from p.from_id and n.due <= now() returning n.*
  ), keep as (
    select g.* from gone g join me on me.user_id = g.user_id
     where case when g.kind in ('gift', 'seed', 'note', 'here', 'petals', 'bird', 'bloom', 'back', 'hangs') then me.gifts else me.games end
       and (g.from_id is null or public.cir_linked(g.user_id, g.from_id))
       and public.push_there(g.user_id, g.kind, g.ref)
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) into o from (
    select jsonb_build_object('user', q.user_id, 'lang', me.lang, 'from', left(coalesce((select nullif(p.nick, '') from public.circle_people p where p.owner_id = q.user_id and p.person_id = q.from_id), (select c.name from public.circle_me c where c.user_id = q.from_id), ''), 24),
      'fid', q.from_id, 'kinds', jsonb_agg(distinct q.kind), 'n', count(*), 'ref', (array_agg(q.ref order by q.at desc))[1],
      'to', (select jsonb_agg(jsonb_build_object('url', s.url, 'p256', s.p256, 'auth', s.auth)) from public.push_on s where s.user_id = q.user_id)) j
    from keep q join me on me.user_id = q.user_id group by q.user_id, me.lang, q.from_id) z where j -> 'to' <> 'null'::jsonb;
  return o;
end $function$
;
CREATE OR REPLACE FUNCTION public.push_there(u uuid, kind text, ref uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case
    when push_there.kind in ('gift', 'seed') then exists (select 1 from public.flower_gift g where g.id = push_there.ref and g.to_id = u and g.no_at is null)
    when push_there.kind = 'note' then exists (select 1 from public.moment_to t join public.moments m on m.id = t.moment_id where t.moment_id = push_there.ref and t.user_id = u and t.hidden = 0 and m.gone_at is null)
    when push_there.kind = 'play' then exists (select 1 from public.play_seat s join public.play p on p.id = s.play_id where p.id = push_there.ref and s.user_id = u and s.left_at is null and p.done_at is null)
    when push_there.kind in ('draw', 'guess') then exists (select 1 from public.draw_seat s join public.draw_game p on p.id = s.game_id where p.id = push_there.ref and s.user_id = u and s.left_at is null and p.done_at is null)
    else true end $function$
;
drop table if exists public.push_day;
delete from public.push_news where kind ~ '^(duel_)?(open|later|touch|answer|lives|day)$';
delete from public.glad where kind in ('open', 'later', 'touch', 'back', 'lives', 'day') or what = 'duel';
alter table public.glad drop constraint if exists glad_kind_check, drop constraint if exists glad_what_check, drop column if exists x;
alter table public.glad add constraint glad_kind_check check (kind in ('petals', 'bloom', 'seed', 'bird', 'hung')), add constraint glad_what_check check (what in ('gift', 'play', 'draw'));
alter table public.flower_gift drop column if exists a, drop column if exists sp, drop column if exists tell, drop column if exists hush;
revoke all on function public.glad_add(uuid,uuid,text,uuid,text,text,int), public.glad_send(text,uuid,int,text) from public, anon, authenticated;
grant execute on function public.glad_send(text,uuid,int,text) to authenticated;
notify pgrst, 'reload schema';
commit;
