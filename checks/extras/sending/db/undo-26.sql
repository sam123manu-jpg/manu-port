-- Way back of migrate-26: the functions of before. The column taken stays (nothing reads it then).
begin;
set local lock_timeout = '4s';
drop trigger if exists wait_shut on public.circle_wait;
CREATE OR REPLACE FUNCTION public.end_invites()
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  update public.circle_invites i set ended_at = now() where i.maker_id = (select auth.uid()) and i.ended_at is null $function$;

CREATE OR REPLACE FUNCTION public.cir_plain(u uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c text;
begin
  select i.code into c from public.circle_invites i
   where i.maker_id = u and i.group_id is null and i.hello = '' and i.ended_at is null
     and i.created_at > coalesce((select max(b.created_at) from public.circle_blocks b where b.owner_id = u), '-infinity')
   order by i.created_at desc limit 1;
  if c is null then
    c := public.cir_code();
    insert into public.circle_invites (code, maker_id, created_at) values (c, u, clock_timestamp());
  end if;
  return c;
end $function$;

CREATE OR REPLACE FUNCTION public.make_invite(hello text, grp text DEFAULT NULL::text, name text DEFAULT NULL::text, gid uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := auth.uid(); c text; g uuid; h text := left(btrim(coalesce(make_invite.hello, '')), 140); t timestamptz; gn text := left(btrim(coalesce(grp, '')), 30);
begin
  if u is null then raise exception 'sign in first'; end if;
  insert into public.circle_me (user_id, name) values (u, public.cir_name(make_invite.name)) on conflict (user_id) do nothing;
  if gid is not null then
    select x.id into g from public.circle_groups x where x.id = gid and x.maker_id = u and x.shared;
    if g is null then raise exception 'not your group'; end if;
  elsif gn <> '' then
    select x.id into g from public.circle_groups x where x.maker_id = u and x.shared and lower(x.name) = lower(gn) limit 1;
    if g is null then
      if (select count(*) from public.circle_groups x where x.maker_id = u) >= 30 then raise exception 'too many groups'; end if;
      insert into public.circle_groups (maker_id, name, shared) values (u, gn, true) returning id into g;
      insert into public.circle_group_members (group_id, user_id) values (g, u);
    end if;
  end if;
  -- older than the last time you removed somebody: that link would not let them back in, so make a new one
  select greatest((select max(b.created_at) from public.circle_blocks b where b.owner_id = u), (select max(gm.out_at) from public.circle_group_members gm where gm.group_id = g)) into t;
  select i.code into c from public.circle_invites i where i.maker_id = u and i.group_id is not distinct from g and i.hello = h and i.ended_at is null and i.created_at > coalesce(t, '-infinity') order by i.created_at desc limit 1;
  if c is null then
    if (select count(*) from public.circle_invites i where i.maker_id = u and i.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
    c := public.cir_code();
    insert into public.circle_invites (code, maker_id, group_id, hello, created_at) values (c, u, g, h, clock_timestamp());
  end if;
  return jsonb_build_object('code', c, 'group', g, 'gname', (select x.name from public.circle_groups x where x.id = g));
end $function$;

CREATE OR REPLACE FUNCTION public.invite_peek(code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := auth.uid(); i public.circle_invites; g public.circle_groups; s text := 'ok'; o timestamptz;
begin
  select * into i from public.circle_invites x where x.code = invite_peek.code and x.ended_at is null;
  if i.code is null then return jsonb_build_object('state', 'ended'); end if;
  if i.group_id is not null then select * into g from public.circle_groups x where x.id = i.group_id; end if;
  if u is not null then
    if i.maker_id = u then s := 'mine';
    elsif exists (select 1 from public.circle_blocks b where b.owner_id = i.maker_id and b.person_id = u and b.created_at >= i.created_at) then return jsonb_build_object('state', 'ended');
    elsif g.id is null then if exists (select 1 from public.circle_people p where p.owner_id = u and p.person_id = i.maker_id and p.own) then s := 'in'; end if;
    else select gm.out_at into o from public.circle_group_members gm where gm.group_id = g.id and gm.user_id = u;
      if found then if o is null then s := 'in'; elsif o >= i.created_at then return jsonb_build_object('state', 'ended'); end if; end if;
    end if;
  end if;
  if s = 'ok' and (case when g.id is null then (select count(*) from public.circle_people p where p.owner_id = i.maker_id and p.own) >= 150
                        else (select count(*) from public.circle_group_members gm where gm.group_id = g.id and gm.out_at is null) >= 20 end) then s := 'full'; end if;
  return jsonb_build_object('state', s, 'name', (select n.name from public.circle_me n where n.user_id = i.maker_id), 'hello', i.hello, 'group', g.name,
                            'id', case when s = 'in' then i.maker_id end);
end $function$;

CREATE OR REPLACE FUNCTION public.join_invite(code text, name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := auth.uid(); i public.circle_invites; g public.circle_groups; o timestamptz; m record; had boolean; h uuid; mine boolean;
begin
  if u is null then raise exception 'sign in first'; end if;
  select * into i from public.circle_invites x where x.code = join_invite.code and x.ended_at is null;
  if i.code is null then raise exception 'bad code'; end if;
  if i.maker_id = u then return jsonb_build_object('state', 'mine'); end if;
  if exists (select 1 from public.circle_blocks b where b.owner_id = i.maker_id and b.person_id = u and b.created_at >= i.created_at) then raise exception 'bad code'; end if;
  insert into public.circle_me (user_id, name) values (u, public.cir_name(join_invite.name)) on conflict (user_id) do nothing;
  -- one at a time, so that a circle can't get too full when two people join in the same second
  perform 1 from public.circle_me x where x.user_id = i.maker_id for update;
  had := public.cir_linked(i.maker_id, u);
  if i.group_id is null then
    if exists (select 1 from public.circle_people p where p.owner_id = u and p.person_id = i.maker_id and p.own) then return jsonb_build_object('state', 'in', 'id', i.maker_id); end if;
    if (select count(*) from public.circle_people p where p.owner_id = i.maker_id and p.own) >= 150
       or (select count(*) from public.circle_people p where p.owner_id = u and p.own) >= 150 then raise exception 'circle full'; end if;
    delete from public.circle_blocks b where (b.owner_id = i.maker_id and b.person_id = u) or (b.owner_id = u and b.person_id = i.maker_id);
    perform public.cir_meet(i.maker_id, u, true, i.code);
  else
    select * into g from public.circle_groups x where x.id = i.group_id for update;
    select gm.out_at into o from public.circle_group_members gm where gm.group_id = g.id and gm.user_id = u;
    if found and o is null then return jsonb_build_object('state', 'in', 'id', i.maker_id, 'group', g.name); end if;
    if o >= i.created_at then raise exception 'bad code'; end if;
    if (select count(*) from public.circle_group_members gm where gm.group_id = g.id and gm.out_at is null) >= 20 then raise exception 'circle full'; end if;
    delete from public.circle_blocks b where (b.owner_id = i.maker_id and b.person_id = u) or (b.owner_id = u and b.person_id = i.maker_id);
    insert into public.circle_group_members as x (group_id, user_id) values (g.id, u) on conflict (group_id, user_id) do update set out_at = null, created_at = now();
    for m in select gm.user_id from public.circle_group_members gm where gm.group_id = g.id and gm.out_at is null and gm.user_id <> u loop
      -- two people who removed each other stay apart, also in one group
      if not exists (select 1 from public.circle_blocks b where (b.owner_id = m.user_id and b.person_id = u) or (b.owner_id = u and b.person_id = m.user_id)) then
        -- who comes with your link is your own person, also when the link is for a group. So they stay when the group goes (not above 150 own people)
        mine := m.user_id = i.maker_id and (select count(*) from public.circle_people p where p.owner_id = i.maker_id and p.own) < 150
                                       and (select count(*) from public.circle_people p where p.owner_id = u and p.own) < 150;
        perform public.cir_meet(m.user_id, u, mine, i.code); end if;
    end loop;
    update public.circle_people p set known = true where p.owner_id = u and p.person_id = i.maker_id;
  end if;
  -- the welcome note is the first note they find
  if i.hello <> '' and not had then
    insert into public.moments (author_id, body, welcome) values (i.maker_id, i.hello, true) returning id into h;
    insert into public.moment_to (moment_id, user_id) values (h, u);
  end if;
  -- notes from the days when nobody was there yet: the first person who joins finds them
  with w as (update public.moments x set waits = false, solo = true where x.author_id = i.maker_id and x.waits and x.gone_at is null returning x.id)
  insert into public.moment_to (moment_id, user_id) select w.id, u from w on conflict do nothing;
  return jsonb_build_object('state', 'new', 'id', i.maker_id, 'group', g.name, 'hello', h);
end $function$;

CREATE OR REPLACE FUNCTION public.seat_else(code text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare m uuid;
begin
  select i.maker_id into m from public.circle_invites i where i.code = seat_else.code and i.ended_at is null and i.group_id is null;
  if m is null then return null; end if;
  return public.cir_plain(m);
end $function$;

CREATE OR REPLACE FUNCTION public.wait_all()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sign in first'; end if;
  delete from public.circle_wait w where w.maker_id = u and w.made_at < now() - interval '90 days' and (w.user_id is not null or w.ended_at is not null or not exists (select 1 from public.wait_open(u) o where o.wait = w.id));
  return jsonb_build_object(
    'open', coalesce((select jsonb_agg(q.j order by q.at desc) from (
        select greatest(w.made_at, max(o.at)) at, jsonb_build_object('name', w.name, 'code', w.code, 'sent', w.sent_at, 'at', greatest(w.made_at, max(o.at)),
               -- who became your friend after you made this seat, by another way: maybe it is the same person
               'maybe', (select jsonb_agg(jsonb_build_object('id', p.person_id, 'name', m.name) order by p.created_at desc) from public.circle_people p join public.circle_me m on m.user_id = p.person_id
                          where p.owner_id = u and p.own and p.created_at > w.made_at and not exists (select 1 from public.circle_wait y where y.maker_id = u and y.user_id = p.person_id)),
               'items', coalesce(jsonb_agg(jsonb_build_object('t', o.k, 'id', o.id, 'code', o.code) || o.x order by o.at) filter (where o.id is not null), '[]'::jsonb)) j
          from public.circle_wait w join public.circle_invites i on i.code = w.code and i.ended_at is null left join public.wait_open(u) o on o.wait = w.id
         where w.maker_id = u and w.user_id is null and w.ended_at is null group by w.id
        union all   -- from before: a link for each thing. They get one seat when you open it or send something more
        select max(o.at), jsonb_build_object('name', min(o.name), 'at', max(o.at), 'old', true, 'items', jsonb_agg(jsonb_build_object('t', o.k, 'id', o.id, 'code', o.code) || o.x order by o.at))
          from public.wait_open(u) o where o.wait is null and not exists (select 1 from public.circle_wait w where w.maker_id = u and w.user_id is null and w.ended_at is null and lower(w.name) = lower(o.name))
         group by lower(o.name)) q), '[]'::jsonb),
    'here', coalesce((select jsonb_agg(jsonb_build_object('id', w.user_id, 'name', w.name, 'at', w.here_at, 'items', public.wait_got(w.id, w.user_id)) order by w.here_at desc)
          from public.circle_wait w where w.maker_id = u and w.user_id is not null and w.here_at > now() - interval '14 days' and public.cir_linked(u, w.user_id)), '[]'::jsonb));
end $function$;

CREATE OR REPLACE FUNCTION public.wait_peek(code text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object('from', m.name, 'to', w.name, 'items', coalesce((select jsonb_agg(jsonb_build_object('t', o.k, 'code', o.code) || o.x order by o.at) from public.wait_open(w.maker_id) o where o.wait = w.id), '[]'::jsonb))
    from public.circle_invites i join public.circle_wait w on w.id = i.wait_id join public.circle_me m on m.user_id = w.maker_id
   where i.code = wait_peek.code and i.ended_at is null and w.user_id is null and w.ended_at is null $function$;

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
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) into o from (
    select jsonb_build_object('user', q.user_id, 'lang', me.lang, 'from', left(coalesce((select nullif(p.nick, '') from public.circle_people p where p.owner_id = q.user_id and p.person_id = q.from_id), (select c.name from public.circle_me c where c.user_id = q.from_id), ''), 24),
      'fid', q.from_id, 'kinds', jsonb_agg(distinct q.kind), 'n', count(*), 'ref', (array_agg(q.ref order by q.at desc))[1],
      'to', (select jsonb_agg(jsonb_build_object('url', s.url, 'p256', s.p256, 'auth', s.auth)) from public.push_on s where s.user_id = q.user_id)) j
    from keep q join me on me.user_id = q.user_id group by q.user_id, me.lang, q.from_id) z where j -> 'to' <> 'null'::jsonb;
  return o;
end $function$;

drop function if exists public.wait_shut(); drop function if exists public.wait_note(text, text); drop function if exists public.push_there(uuid, text, uuid);
drop function if exists public.cir_shut(text, uuid); drop function if exists public.cir_named(text); drop function if exists public.cir_one();
commit;
notify pgrst, 'reload schema';
