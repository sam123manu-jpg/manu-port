-- the way back from migrate-43. Deletes the links and who took flowers from them. Bunches that people with an account took stay with them.
begin;
set local lock_timeout = '4s';
CREATE OR REPLACE FUNCTION public.flower_json(u uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'spots', coalesce((select jsonb_agg(public.flower_who(u, s.friend_id) || jsonb_build_object('id', s.id, 'parts', s.parts, 'at', s.at) order by s.at desc) from public.flower_spot s where s.owner_id = u), '[]'::jsonb),
    'come', coalesce((select jsonb_agg(public.flower_who(u, g.from_id) || jsonb_build_object('id', g.id, 'k', g.k, 'a', g.a, 'sp', g.sp, 'tell', g.tell, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at) order by g.given_at desc)
               from public.flower_gift g where g.to_id = u and g.got_at is null and g.no_at is null), '[]'::jsonb),
    -- the shelves in the cabin: the last six bunches of each friend. Here they stay fresh, whatever happens in the garden
    'shelf', coalesce((select jsonb_agg(public.flower_who(u, q.from_id) || jsonb_build_object('id', q.id, 'k', q.k, 'a', q.a, 'tell', q.tell, 'r', q.r, 'v', q.v, 'line', coalesce(q.line, ''), 'at', q.given_at) order by q.given_at desc)
               from (select g.*, row_number() over (partition by g.from_id order by g.given_at desc) n from public.flower_gift g where g.to_id = u and g.got_at is not null and g.kept) q where q.n <= 500), '[]'::jsonb),
    'gave', coalesce((select jsonb_agg(q.j order by q.t desc) from (select g.given_at t, jsonb_strip_nulls(jsonb_build_object('id', g.id, 'to', g.to_id, 'name', case when g.to_id is null then g.name else public.flower_who(u, g.to_id) ->> 'name' end,
                 'k', g.k, 'a', g.a, 'sp', nullif(g.sp, ''), 'tell', g.tell, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at, 'got', case when not g.hush then g.got_at end, 'code', case when g.to_id is null then g.code end)) j
               from public.flower_gift g where g.from_id = u order by g.given_at desc limit 300) q), '[]'::jsonb),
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
  if (select count(*) from public.flower_gift x where x.from_id = u and x.given_at > now() - interval '24 hours') >= 60 or person is not null and (select count(*) from public.flower_gift x where x.from_id = u and x.to_id = person and x.given_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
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
CREATE OR REPLACE FUNCTION public.push_see()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r record; me uuid := auth.uid();
begin
  if tg_table_name = 'flower_gift' then
    if new.to_id is not null then perform public.push_add(new.to_id, new.from_id, case when new.v = 'sd' then 'seed' else 'gift' end, new.id); end if;
  elsif tg_table_name = 'moment_to' then
    select m.author_id, m.lock_kind, m.open_at, m.welcome into r from public.moments m where m.id = new.moment_id;
    -- a note for a heavy day stays a surprise, and the welcome note is found while joining
    if r.author_id is not null and not r.welcome and r.lock_kind <> 'low' then perform public.push_add(new.user_id, r.author_id, 'note', new.moment_id, '45 seconds', case when r.lock_kind = 'date' then r.open_at end); end if;
  elsif tg_table_name = 'play_seat' then
    if new.user_id is not null then select p.maker_id into r from public.play p where p.id = new.play_id; if new.joined_at is null then perform public.push_add(new.user_id, r.maker_id, 'play', new.play_id); end if; end if;
  elsif tg_table_name = 'draw_seat' then
    if new.user_id is not null then select p.maker_id, p.kind into r from public.draw_game p where p.id = new.game_id; if new.joined_at is null then perform public.push_add(new.user_id, r.maker_id, case when r.kind = 'guess' then 'guess' else 'draw' end, new.game_id); end if; end if;
  elsif tg_table_name = 'play_part' then
    -- one notice for a visit: ten minutes after the last piece
    if me is not null and new.laid > old.laid then
      for r in select s.user_id from public.play_seat s join public.play p on p.id = s.play_id where s.play_id = new.play_id and s.user_id is not null and s.user_id <> me and s.left_at is null and p.done_at is null loop
        perform public.push_add(r.user_id, me, 'laid', new.play_id, '10 minutes'); end loop; end if;
  elsif tg_table_name = 'play' then
    if new.done_at is not null and old.done_at is null then
      for r in select s.user_id from public.play_seat s where s.play_id = new.id and s.user_id is not null and s.left_at is null and s.user_id is distinct from me loop
        delete from public.push_news n where n.user_id = r.user_id and n.kind = 'laid' and n.ref = new.id;
        perform public.push_add(r.user_id, coalesce(me, new.maker_id), 'played', new.id); end loop; end if;
  elsif tg_table_name = 'draw_game' then
    if new.done_at is not null and old.done_at is null and new.kind <> 'guess' then
      for r in select s.user_id from public.draw_seat s where s.game_id = new.id and s.user_id is not null and s.left_at is null and s.user_id is distinct from me loop
        perform public.push_add(r.user_id, coalesce(me, new.maker_id), 'drawn', new.id); end loop; end if;
  elsif tg_table_name = 'draw_guess' then
    if new.right_at is not null and old.right_at is null then
      select p.maker_id, s.user_id into r from public.draw_game p join public.draw_seat s on s.game_id = p.id and s.seat = new.seat where p.id = new.game_id;
      perform public.push_add(r.maker_id, r.user_id, 'knows', new.game_id); end if;
  elsif tg_table_name = 'circle_wait' then
    if new.user_id is not null and old.user_id is null then perform public.push_add(new.maker_id, new.user_id, 'here', new.id); end if;
  end if;
  return null;
exception when others then return null;
end $function$
;
CREATE OR REPLACE FUNCTION public.glad_send(kind text, thing uuid, n integer DEFAULT 1, k text DEFAULT NULL::text, x jsonb DEFAULT NULL::jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := public.flower_me(); g public.flower_gift; w text; ok boolean := false; p uuid; y jsonb; l text;
begin
  if glad_send.kind in ('petals', 'bloom', 'seed', 'open', 'later', 'touch', 'hush') then
    select * into g from public.flower_gift z where z.id = glad_send.thing and z.to_id = u and z.no_at is null;
    if g.id is null or g.from_id is null then return false; end if;
    if glad_send.kind = 'hush' then
      update public.flower_gift z set hush = true where z.id = g.id and not exists (select 1 from public.glad q where q.thing = g.id and q.from_id = u and q.kind in ('open', 'touch'));
      return true;
    end if;
    if glad_send.kind in ('open', 'later') then
      if not g.tell then return false; end if;
      -- later means: the ribbon is still on
      if glad_send.kind = 'later' and (g.opened_at is not null or g.got_at is not null) then return false; end if;
      return public.glad_add(g.from_id, u, glad_send.kind, g.id, 'gift', null, 1, case when glad_send.kind = 'open' and g.sp <> '' and glad_send.x ->> 'sp' = g.sp then jsonb_strip_nulls(jsonb_build_object('sp', g.sp,
        -- after how many letters they knew it
        'n', case when g.sp = 'say' and glad_send.x ->> 'n' ~ '^[1-9][0-9]?$' then (glad_send.x ->> 'n')::int end, 'of', case when g.sp = 'say' and glad_send.x ->> 'of' ~ '^[1-9][0-9]?$' then (glad_send.x ->> 'of')::int end)) end);
    elsif glad_send.kind = 'touch' then
      l := left(btrim(regexp_replace(coalesce(glad_send.x ->> 'w', ''), '\s+', ' ', 'g')), 80);
      y := jsonb_strip_nulls(jsonb_build_object('on', case when glad_send.x ->> 'on' in ('words', 'flower', 'all') then glad_send.x ->> 'on' else 'all' end,
             'i', case when glad_send.x ->> 'i' ~ '^[0-9]$|^[1-3][0-9]$' then (glad_send.x ->> 'i')::int end, 'w', nullif(l, '')));
      update public.flower_gift z set hush = false where z.id = g.id and z.hush;
      return public.glad_add(g.from_id, u, 'touch', g.id, 'gift', null, n, y);
    end if;
    if glad_send.kind <> 'petals' and (g.got_at is null or g.hush) then return false; end if;
    -- a seed comes back only from a bunch that has left the shelf
    if glad_send.kind = 'seed' and (g.kept or g.v = 'sd') then return false; end if;
    if glad_send.kind <> 'petals' and coalesce(glad_send.k, '') !~ '^(~[A-Za-z]{2}|[A-Za-z])[0-9a-z]$' then raise exception 'bad flower'; end if;
    return public.glad_add(g.from_id, u, glad_send.kind, g.id, 'gift', case when glad_send.kind = 'petals' then g.k else glad_send.k end, n);
  elsif glad_send.kind = 'day' then
    -- the giver answers a touch or petals, once
    select * into g from public.flower_gift z where z.id = glad_send.thing and z.from_id = u and z.to_id is not null;
    if g.id is null or not exists (select 1 from public.glad z where z.to_id = u and z.from_id = g.to_id and z.thing = g.id and z.kind in ('touch', 'petals')) then return false; end if;
    return public.glad_add(g.to_id, u, 'day', g.id, 'gift', null, 1);
  elsif glad_send.kind in ('bird', 'hung') then
    -- a finished puzzle or drawing: everybody who made it with me hears it
    if exists (select 1 from public.play z join public.play_seat s on s.play_id = z.id where z.id = glad_send.thing and z.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung)) then w := 'play';
    elsif exists (select 1 from public.draw_game z join public.draw_seat s on s.game_id = z.id where z.id = glad_send.thing and z.done_at is not null and s.user_id = u and s.left_at is null and (glad_send.kind = 'bird' or s.hung is not null)) then w := 'draw';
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
    select z.user_id, z.from_id, z.d from (select n.user_id, n.from_id, me.tz, min(n.due) d, bool_and(public.push_small(n.kind)) lo, row_number() over (partition by n.user_id order by bool_and(public.push_small(n.kind)), min(n.due)) i from public.push_news n join me on me.user_id = n.user_id
     where n.due <= now() and not (me.quiet and (me.h >= 22 or me.h < 8))
       and public.push_there(n.user_id, n.kind, n.ref) and (n.from_id is null or public.cir_linked(n.user_id, n.from_id))
     group by n.user_id, n.from_id, me.tz) z where z.i <= public.push_left(z.user_id, z.tz) - case when z.lo then 2 else 0 end order by z.d limit least(greatest(push_due.most, 1), 40)
  ), gone as (
    delete from public.push_news n using pairs p where n.user_id = p.user_id and n.from_id is not distinct from p.from_id and n.due <= now() returning n.*
  ), keep as (
    select g.* from gone g join me on me.user_id = g.user_id
     where case when g.kind in ('gift', 'seed', 'note', 'here', 'open', 'later', 'found', 'touch', 'answer', 'lives', 'day', 'petals', 'bird', 'bloom', 'back', 'hangs') then me.gifts else me.games end
       and (g.from_id is null or public.cir_linked(g.user_id, g.from_id))
       and public.push_there(g.user_id, g.kind, g.ref)
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) into o from (
    select jsonb_build_object('user', q.user_id, 'lang', me.lang, 'from', left(coalesce((select nullif(p.nick, '') from public.circle_people p where p.owner_id = q.user_id and p.person_id = q.from_id), (select c.name from public.circle_me c where c.user_id = q.from_id), ''), 24),
      'fid', q.from_id, 'kinds', jsonb_agg(distinct q.kind), 'n', count(*), 'ref', (array_agg(q.ref order by q.at desc))[1],
      'to', (select jsonb_agg(jsonb_build_object('url', s.url, 'p256', s.p256, 'auth', s.auth)) from public.push_on s where s.user_id = q.user_id)) j
    from keep q join me on me.user_id = q.user_id group by q.user_id, me.lang, q.from_id) z where j -> 'to' <> 'null'::jsonb;
  perform public.push_count(o);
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
    when push_there.kind ~ '^(duel_)?(open|later|touch|answer|lives|day)$' then exists (select 1 from public.glad g where g.to_id = u and g.thing = push_there.ref and g.told_at is null and g.kind = case regexp_replace(push_there.kind, '^duel_', '') when 'answer' then 'back' else regexp_replace(push_there.kind, '^duel_', '') end)
    when push_there.kind = 'found' then exists (select 1 from public.glad g where g.to_id = u and g.thing = push_there.ref and g.told_at is null and g.kind = 'open' and g.x is not null)
    when push_there.kind = 'note' then exists (select 1 from public.moment_to t join public.moments m on m.id = t.moment_id where t.moment_id = push_there.ref and t.user_id = u and t.hidden = 0 and m.gone_at is null)
    when push_there.kind = 'play' then exists (select 1 from public.play_seat s join public.play p on p.id = s.play_id where p.id = push_there.ref and s.user_id = u and s.left_at is null and p.done_at is null)
    when push_there.kind in ('draw', 'guess') then exists (select 1 from public.draw_seat s join public.draw_game p on p.id = s.game_id where p.id = push_there.ref and s.user_id = u and s.left_at is null and p.done_at is null)
    else true end $function$
;
drop function if exists public.flower_links(uuid), public.flower_link_make(uuid,text,text,text,text,text,int,text), public.flower_link_look(text,text), public.flower_link_take(text,text,uuid,text,boolean), public.flower_link_say(text,text,text,jsonb,boolean), public.flower_link_set(uuid,text,uuid);
alter table public.flower_gift drop column if exists via;
drop table if exists public.flower_claim, public.flower_link;
delete from public.push_news where kind = 'taken';
notify pgrst, 'reload schema';
commit;
