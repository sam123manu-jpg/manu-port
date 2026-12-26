-- migrate-18: a friend who is not here yet ("waiting friend"). One link brings everything that was sent to them.
-- Needs 11 (puzzle), 15 (drawing), 17 (flowers). Changes no existing function and no existing row.
-- The way back: undo-18.sql. Test: testw.js
begin;

create table public.circle_wait (
  id uuid primary key default gen_random_uuid(),
  maker_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  code text not null references public.circle_invites(code) on delete cascade,
  made_at timestamptz not null default now(),
  sent_at timestamptz,
  user_id uuid references auth.users(id) on delete cascade,
  here_at timestamptz,
  ended_at timestamptz
);
-- one open seat per name
create unique index circle_wait_open on public.circle_wait (maker_id, lower(name)) where user_id is null and ended_at is null;
create index circle_wait_here on public.circle_wait (maker_id, here_at) where user_id is not null;
create index circle_wait_user on public.circle_wait (user_id) where user_id is not null;
create index circle_wait_code on public.circle_wait (code);
alter table public.circle_wait enable row level security;
revoke all on public.circle_wait from anon, authenticated;

alter table public.circle_invites add column wait_id uuid references public.circle_wait(id) on delete set null;
create index circle_invites_wait on public.circle_invites (wait_id) where wait_id is not null;

-- everything that is still open, with the link it was made with. One row for each thing
create function public.wait_open(maker uuid) returns table (code text, k text, id uuid, seat smallint, name text, at timestamptz, wait uuid, x jsonb)
language sql stable security definer set search_path to '' as $f$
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
   where g.from_id = wait_open.maker and g.to_id is null and g.name is not null $f$;

-- what was sent to this name before, each with its own link, goes to this seat.
-- Two seats of one game can't go to one person: only the first one is for this seat
create function public.wait_pick(u uuid, w uuid, nm text) returns void
language sql security definer set search_path to '' as $f$
  update public.circle_invites i set wait_id = wait_pick.w from
    (select distinct on (o.k, o.id) o.code from public.wait_open(wait_pick.u) o where lower(o.name) = lower(wait_pick.nm) and o.wait is null order by o.k, o.id, o.seat) q
   where i.code = q.code and i.wait_id is null $f$;

-- the seat for this name: the open one, or a new one. A new one also collects what was sent to the same name before
create function public.wait_for(u uuid, n text) returns uuid
language plpgsql security definer set search_path to '' as $f$
declare w public.circle_wait; c text; t timestamptz; nm text := public.cir_name(n);
begin
  perform 1 from public.circle_me m where m.user_id = u for update;
  select * into w from public.circle_wait x where x.maker_id = u and lower(x.name) = lower(nm) and x.user_id is null and x.ended_at is null;
  if w.id is not null then
    if exists (select 1 from public.circle_invites i where i.code = w.code and i.ended_at is null) then return w.id; end if;
    update public.circle_wait x set ended_at = now() where x.id = w.id;   -- all links were ended, so this one starts again
  end if;
  -- a little older than the invite for everybody, so that one never becomes this one
  c := public.cir_plain(u); select v.created_at into t from public.circle_invites v where v.code = c;
  c := public.cir_code();
  insert into public.circle_invites (code, maker_id, created_at) values (c, u, t - interval '1 microsecond');
  insert into public.circle_wait (maker_id, name, code) values (u, nm, c) returning * into w;
  update public.circle_invites i set wait_id = w.id where i.code = c;
  perform public.wait_pick(u, w.id, nm);
  return w.id;
end $f$;

-- a new thing with a name on it goes to that seat by itself. Also a free place in a game that gets a new name and a new link
create function public.wait_on() returns trigger
language plpgsql security definer set search_path to '' as $f$
declare u uuid; w uuid; g uuid; r jsonb := to_jsonb(new);
begin
  if new.code is null or new.name is null then return null; end if;
  if tg_table_name = 'play_seat' then g := (r ->> 'play_id')::uuid; select p.maker_id into u from public.play p where p.id = g;
  elsif tg_table_name = 'draw_seat' then g := (r ->> 'game_id')::uuid; select p.maker_id into u from public.draw_game p where p.id = g;
  else g := (r ->> 'id')::uuid; u := (r ->> 'from_id')::uuid; end if;
  if u is null then return null; end if;
  w := public.wait_for(u, new.name);
  if exists (select 1 from public.wait_open(u) o where o.id = g and o.wait = w) then return null; end if;
  update public.circle_invites i set wait_id = w where i.code = new.code;
  return null;
end $f$;
create trigger wait_on after insert or update of code on public.play_seat for each row when (new.code is not null and new.name is not null) execute function public.wait_on();
create trigger wait_on after insert or update of code on public.draw_seat for each row when (new.code is not null and new.name is not null) execute function public.wait_on();
create trigger wait_on after insert or update of code on public.flower_gift for each row when (new.code is not null and new.name is not null) execute function public.wait_on();

-- the person sits down: everything on the seat is theirs. Only the first person who comes
create function public.wait_give(w uuid, u uuid) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare s public.circle_wait; o record; r jsonb := '[]';
begin
  select * into s from public.circle_wait x where x.id = w for update;
  if s.id is null or s.maker_id = u or s.ended_at is not null or (s.user_id is not null and s.user_id <> u) or not public.cir_linked(s.maker_id, u) then return null; end if;
  for o in select * from public.wait_open(s.maker_id) z where z.wait = w order by z.at loop
    begin   -- one thing that fails must not keep the others back. It stays on the seat for the next try
      if o.k = 'play' then perform public.play_sit(o.code); elsif o.k = 'draw' then perform public.draw_sit(o.code); else perform public.flower_take(o.code); end if;
    exception when others then raise warning 'wait_give %: %', o.k, sqlerrm; end;
  end loop;
  if s.user_id is null then update public.circle_wait x set user_id = u, here_at = now() where x.id = w; end if;
  return public.wait_got(w, u);
end $f$;

-- what this person got from that seat
create function public.wait_got(w uuid, u uuid) returns jsonb
language sql stable security definer set search_path to '' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('t', q.k, 'id', q.id) || q.x order by q.at), '[]'::jsonb) from (
    select 'play' k, p.id, jsonb_build_object('pic', p.pic) x, p.began_at at from public.circle_invites i join public.play_seat s on s.code = i.code join public.play p on p.id = s.play_id where i.wait_id = w and s.user_id = u and s.left_at is null
    union all
    select 'draw', p.id, jsonb_build_object('kind', p.kind), p.began_at from public.circle_invites i join public.draw_seat s on s.code = i.code join public.draw_game p on p.id = s.game_id where i.wait_id = w and s.user_id = u and s.left_at is null
    union all
    select 'gift', g.id, jsonb_build_object('k', g.k, 'r', g.r, 'v', g.v), g.given_at from public.circle_invites i join public.flower_gift g on g.code = i.code where i.wait_id = w and g.to_id = u and g.no_at is null) q $f$;

-- in the same moment as the friendship, also when the app is closed right then
create function public.wait_came() returns trigger
language plpgsql security definer set search_path to '' as $f$
declare w uuid;
begin
  select i.wait_id into w from public.circle_invites i where i.code = new.code;
  if w is not null and new.person_id = auth.uid() then perform public.wait_give(w, new.person_id); end if;
  return null;
end $f$;
create trigger wait_came after insert on public.circle_people for each row when (new.came and new.code is not null) execute function public.wait_came();

-- ---------- what the app may call ----------
-- after joining, for a friend who is here already, and to try again
create function public.wait_sit(code text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare u uuid := auth.uid(); w uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select i.wait_id into w from public.circle_invites i where i.code = wait_sit.code and i.ended_at is null;
  if w is null then return null; end if;
  return (select jsonb_build_object('from', x.maker_id, 'items', g) from public.circle_wait x, public.wait_give(w, u) g where x.id = w and g is not null);
end $f$;

-- before joining: what lies on the seat. The app asks for each thing with its own code
create function public.wait_peek(code text) returns jsonb
language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object('from', m.name, 'to', w.name, 'items', coalesce((select jsonb_agg(jsonb_build_object('t', o.k, 'code', o.code) || o.x order by o.at) from public.wait_open(w.maker_id) o where o.wait = w.id), '[]'::jsonb))
    from public.circle_invites i join public.circle_wait w on w.id = i.wait_id join public.circle_me m on m.user_id = w.maker_id
   where i.code = wait_peek.code and i.ended_at is null and w.user_id is null and w.ended_at is null $f$;

-- my friends who are not here yet, and who came in the last 14 days
create function public.wait_all() returns jsonb
language plpgsql security definer set search_path to '' as $f$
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
end $f$;

-- the one link of this name. It makes the seat when there is none
create function public.wait_link(name text, sent boolean default false, hello text default null) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare u uuid := auth.uid(); w uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  if btrim(coalesce(wait_link.name, '')) = '' then raise exception 'for whom'; end if;
  if not exists (select 1 from public.circle_me m where m.user_id = u) then raise exception 'no name'; end if;
  select x.id into w from public.circle_wait x where x.maker_id = u and lower(x.name) = lower(public.cir_name(wait_link.name)) and x.user_id is null and x.ended_at is null;
  if w is null and (select count(*) from public.circle_invites v where v.maker_id = u and v.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
  w := public.wait_for(u, wait_link.name);
  -- the first note they find, when you wrote one with the invite
  if btrim(coalesce(hello, '')) <> '' then update public.circle_invites i set hello = left(btrim(wait_link.hello), 140) from public.circle_wait x where x.id = w and i.code = x.code; end if;
  if sent then update public.circle_wait x set sent_at = now() where x.id = w; end if;
  return public.wait_all();
end $f$;

-- the things on this seat go back, all of them or one. The flowers come back in the answer
create function public.wait_pull(u uuid, w uuid, nm text, one uuid) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare o record; b jsonb := '[]';
begin
  for o in select * from public.wait_open(u) z where ((w is not null and z.wait = w) or (z.wait is null and lower(z.name) = lower(nm))) and (one is null or z.id = one) order by z.at loop
    if o.k = 'play' then perform public.play_back(o.id, o.seat);
    elsif o.k = 'draw' then
      update public.draw_seat s set code = null, left_at = now() where s.game_id = o.id and s.seat = o.seat and s.user_id is null;
      update public.circle_invites i set ended_at = now() where i.code = o.code;
      perform public.draw_care(o.id);
    else perform public.flower_back(o.id); b := b || jsonb_build_array(o.x); end if;
  end loop;
  return b;
end $f$;

-- my open seat with this name, and nobody else touches it now
create function public.wait_mine(u uuid, n text) returns public.circle_wait
language plpgsql security definer set search_path to '' as $f$
declare w public.circle_wait;
begin
  if u is null then raise exception 'sign in first'; end if;
  perform 1 from public.circle_me m where m.user_id = u for update;
  select * into w from public.circle_wait x where x.maker_id = u and lower(x.name) = lower(public.cir_name(n)) and x.user_id is null and x.ended_at is null for update;
  return w;
end $f$;

-- take the invite back: nothing is given, every link of this name ends
create function public.wait_out(name text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare u uuid := auth.uid(); w public.circle_wait := public.wait_mine(auth.uid(), wait_out.name); b jsonb;
begin
  b := public.wait_pull(u, w.id, public.cir_name(wait_out.name), null);
  if w.id is not null then
    update public.circle_wait x set ended_at = now() where x.id = w.id;
    update public.circle_invites i set ended_at = now() where i.wait_id = w.id and i.ended_at is null;
  end if;
  return public.wait_all() || jsonb_build_object('back', b);
end $f$;

-- take one thing back. The seat, its link and the other things stay
create function public.wait_one(name text, thing uuid) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare w public.circle_wait := public.wait_mine(auth.uid(), wait_one.name); c text; b jsonb;
begin
  if w.id is null or thing is null then raise exception 'no seat'; end if;
  b := public.wait_pull(auth.uid(), w.id, null, thing);
  -- the link of the seat never ends with one thing
  if exists (select 1 from public.circle_invites i where i.code = w.code and i.ended_at is not null) then raise exception 'seat link'; end if;
  return public.wait_all() || jsonb_build_object('back', b);
end $f$;

-- the name was wrong. The link stays the same
create function public.wait_name(name text, better text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare u uuid := auth.uid(); w public.circle_wait := public.wait_mine(auth.uid(), wait_name.name); n text := public.cir_name(better);
begin
  if btrim(coalesce(better, '')) = '' then raise exception 'for whom'; end if;
  if w.id is null then raise exception 'no seat'; end if;
  if lower(n) <> lower(w.name) and (exists (select 1 from public.circle_wait x where x.maker_id = u and lower(x.name) = lower(n) and x.user_id is null and x.ended_at is null)
     or exists (select 1 from public.wait_open(u) o where o.wait is null and lower(o.name) = lower(n))) then raise exception 'taken'; end if;
  update public.circle_wait x set name = n where x.id = w.id;
  update public.play_seat s set name = n from public.circle_invites i where i.wait_id = w.id and s.code = i.code and s.user_id is null and s.name is not null;
  update public.draw_seat s set name = n from public.circle_invites i where i.wait_id = w.id and s.code = i.code and s.user_id is null and s.name is not null;
  update public.flower_gift g set name = n from public.circle_invites i where i.wait_id = w.id and g.code = i.code and g.to_id is null and g.name is not null;
  return public.wait_all();
end $f$;

-- the friend is here already, by another way: you say who it is, and everything on the seat goes to them. As when you send it to a friend
create function public.wait_move(name text, person uuid) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare u uuid := auth.uid(); w public.circle_wait := public.wait_mine(auth.uid(), wait_move.name); c text := current_setting('request.jwt.claims', true); s text := current_setting('request.jwt.claim.sub', true);
begin
  if w.id is null then raise exception 'no seat'; end if;
  if person is null or person = u or not public.cir_linked(u, person) or not public.cir_linked(person, u) then raise exception 'not friends'; end if;
  -- for this one step the things are taken in the name of the friend. When it fails, all of it goes back
  perform set_config('request.jwt.claims', (coalesce(nullif(c, ''), '{}')::jsonb || jsonb_build_object('sub', person))::text, true);
  if coalesce(s, '') <> '' then perform set_config('request.jwt.claim.sub', person::text, true); end if;
  perform public.wait_give(w.id, person);
  perform set_config('request.jwt.claims', coalesce(c, ''), true);
  if coalesce(s, '') <> '' then perform set_config('request.jwt.claim.sub', s, true); end if;
  if auth.uid() is distinct from u then raise exception 'who'; end if;
  update public.flower_gift g set given_at = now() from public.circle_invites i where i.wait_id = w.id and g.code = i.code and g.to_id = person;   -- it is new for them today
  return public.wait_all();
end $f$;

-- a very small question for a page that stays open: did anything of my friends change? Each part changes when there is something to fetch
create function public.friends_news() returns jsonb
language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object(
    'play', (select count(*) || '/' || coalesce(extract(epoch from max(p.at))::bigint, 0) from public.play_seat s join public.play p on p.id = s.play_id where s.user_id = auth.uid() and s.left_at is null),
    'draw', (select count(*) || '/' || coalesce(extract(epoch from max(p.at))::bigint, 0) from public.draw_seat s join public.draw_game p on p.id = s.game_id where s.user_id = auth.uid() and s.left_at is null),
    'gift', (select count(*) || '/' || coalesce(extract(epoch from max(g.given_at))::bigint, 0) from public.flower_gift g where g.to_id = auth.uid()),
    'here', (select count(*) || '/' || coalesce(extract(epoch from max(p.created_at))::bigint, 0) from public.circle_people p where p.owner_id = auth.uid()),
    'note', (select count(*) from public.moment_to t where t.user_id = auth.uid() and t.hidden = 0)) $f$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and (p.proname like 'wait\_%' or p.proname = 'friends_news') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('wait_sit','wait_peek','wait_all','wait_link','wait_out','wait_one','wait_name','wait_move','friends_news') then execute format('grant execute on function %s to authenticated', f.s); end if;
    if f.n = 'wait_peek' then execute format('grant execute on function %s to anon', f.s); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;
