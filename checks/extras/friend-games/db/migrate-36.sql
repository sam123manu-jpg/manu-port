-- Happember: the door of the games in rounds (27 Dec 2026). NOT RUN on the real database yet. After 28, 29, 34, 35 and 30. Safe to run twice. Way back: undo-36.sql
-- Somebody with a link sits down with a first name only, and plays. The account comes later, and brings the seat along. What stands behind it:
--   ring_seat.guest   who sits there without an account: a hash of the secret number that this one window keeps. It never goes to a page
--   ring_me()         who asks: the account, or else the guest that ring_as let in. New functions of a game ask ring_mine(g) for the seat and never auth.uid()
--   <kind>_found(g, seat, u)   may exist for a game: a guest seat got its account, so give it the laughs that waited
begin;
set local lock_timeout = '4s';
alter table public.ring_seat add column if not exists guest uuid;
alter table public.ring_seat add column if not exists grp boolean not null default false;   -- came by the link for a group
create unique index if not exists ring_seat_guest on public.ring_seat (guest, game_id) where guest is not null;

create or replace function public.ring_hash(key uuid) returns uuid language sql immutable set search_path = '' as $$ select md5('happember ring guest ' || key::text)::uuid $$;
create or replace function public.ring_me() returns uuid language sql stable security definer set search_path = '' as $$ select coalesce(auth.uid(), nullif(current_setting('ring.guest', true), '')::uuid) $$;
create or replace function public.ring_mine(g uuid) returns smallint language sql stable security definer set search_path = '' as $$
  select s.seat from public.ring_seat s where s.game_id = g and s.left_at is null and (s.user_id = (select auth.uid()) or ((select auth.uid()) is null and s.user_id is null and s.guest = (select public.ring_me()))) $$;
-- the people who sit there now, with an account or without. If nobody has one, nobody can keep the game: then nobody is there
create or replace function public.ring_people(g uuid) returns smallint[] language sql stable security definer set search_path = '' as $$
  select coalesce(case when bool_or(s.user_id is not null) then array_agg(s.seat order by s.seat) end, '{}') from public.ring_seat s where s.game_id = g and s.left_at is null and (s.user_id is not null or s.guest is not null) $$;
create or replace function public.ring_code(c text) returns table (g uuid, s smallint, grp boolean) language sql stable security definer set search_path = '' as $$
  select x.game_id, x.seat, false from public.ring_seat x join public.circle_invites i on i.code = x.code and i.ended_at is null where x.code = c and x.user_id is null and x.guest is null and x.left_at is null
    and not exists (select 1 from public.ring_game p where p.code = c)
  union all select p.id, (select max(x.seat) + 1 from public.ring_seat x where x.game_id = p.id)::smallint, true from public.ring_game p join public.circle_invites i on i.code = p.code and i.ended_at is null where p.code = c and p.free > 0 limit 1 $$;
-- is this person a friend of whoever sent this link? (join_invite was here)
create or replace function public.ring_known(code text, u uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.circle_invites i where i.code = ring_known.code and (i.maker_id = u or public.cir_linked(i.maker_id, u))) $$;

-- the places in other functions that have to know guests. What 35 changed in them stays
do $m$
declare s text; r record;
begin
  for r in select * from (values
    ('public.ring_json(uuid,uuid)', $q$'me', case when s.user_id = u then true end$q$, $q$'me', case when s.seat = me.seat then true end, 'guest', case when s.user_id is null and s.guest is not null and s.left_at is null then true end$q$),
    ('public.ring_json(uuid,uuid)', $q$'code', case when s.user_id is null and p.maker_id = u then (select$q$, $q$'code', case when s.user_id is null and s.guest is null and p.maker_id = u then (select$q$),
    ('public.ring_json(uuid,uuid)', $q$me.user_id = u and me.left_at is null$q$, $q$(me.user_id = u or (me.user_id is null and me.guest = u)) and me.left_at is null$q$),
    ('public.ring_out(uuid)', $q$public.ring_json(g, (select auth.uid()))$q$, $q$public.ring_json(g, (select public.ring_me()))$q$),
    ('public.ring_past(uuid,integer)', $q$r.n, (select auth.uid()), public.ring_mine(g)$q$, $q$r.n, (select public.ring_me()), public.ring_mine(g)$q$),
    ('public.ring_exit(uuid,smallint,boolean)', $q$left_at = now(), code = null, hung = null, hung_n = null, name = null where$q$, $q$left_at = now(), code = null, hung = null, hung_n = null, name = null, guest = null where$q$),
    ('public.ring_one(uuid)', $q$where s.game_id = g and s.user_id = auth.uid() and s.joined_at is not null$q$, $q$where s.game_id = g and s.seat = public.ring_mine(g) and s.joined_at is not null$q$),
    ('public.ring_way(uuid)', $q$s.user_id is null and s.left_at is null and s.code is not null$q$, $q$s.user_id is null and s.guest is null and s.left_at is null and s.code is not null$q$),
    ('public.ring_all()', $q$where p.maker_id = u and s.user_id is null and s.left_at is null and i.ended_at is not null$q$, $q$where p.maker_id = u and s.user_id is null and s.guest is null and s.left_at is null and i.ended_at is not null$q$)) v(f, a, b) loop
    s := pg_get_functiondef(r.f::regprocedure);
    if position(r.b in s) > 0 then continue; end if;
    if (length(s) - length(replace(s, r.a, ''))) / length(r.a) <> 1 then raise exception '% is different: %', r.f, r.a; end if;
    execute replace(s, r.a, r.b);
  end loop;
end $m$;

-- ---------- before they sit down ----------
-- which game, who sent the link, and is there a place? state: open | full (the link for a group has no place left) | taken (somebody sits on the chair of this link) | ended (the game is over or gone, or the link is)
create or replace function public.ring_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  with c as (select x.g, x.s, x.grp, 0 o from public.ring_code(ring_peek.code) x
       union all select x.game_id, x.seat, x.grp, 1 from public.ring_seat x where x.code = ring_peek.code and x.left_at is null
       union all select p.id, null, true, 2 from public.ring_game p where p.code = ring_peek.code order by o limit 1)
  select coalesce((select jsonb_build_object('id', p.id, 'kind', p.kind, 'began', p.began_at, 'from', m.name, 'people', cardinality(public.ring_people(p.id)), 'grp', c.grp,
      'to', case when c.o = 0 and not c.grp then (select s.name from public.ring_seat s where s.game_id = p.id and s.seat = c.s) end,
      'state', case when p.done_at is not null or i.ended_at is not null then 'ended' when c.o = 0 then 'open' when c.grp then 'full' else 'taken' end)
    from c join public.ring_game p on p.id = c.g join public.circle_invites i on i.code = ring_peek.code join public.circle_me m on m.user_id = i.maker_id), '{"state": "ended"}'::jsonb) $$;
-- a first name, and you sit there. The same number again gives the same chair
create or replace function public.ring_come(code text, key uuid, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare h uuid := public.ring_hash(ring_come.key); n text := left(btrim(regexp_replace(coalesce(ring_come.name, ''), '\s+', ' ', 'g')), 24); c record; i uuid;
begin
  if auth.uid() is not null then return public.ring_sit(ring_come.code, ring_come.key); end if;
  if h is null or n = '' then raise exception 'no name'; end if;
  perform set_config('ring.guest', h::text, true);
  select x.game_id into i from public.ring_seat x where x.guest = h and x.code = ring_come.code and x.left_at is null;
  if i is null then
    select * into c from public.ring_code(ring_come.code); if c.g is null then return null; end if;
    perform 1 from public.ring_game p where p.id = c.g for update;
    select * into c from public.ring_code(ring_come.code); if c.g is null or not exists (select 1 from public.ring_game p where p.id = c.g and p.done_at is null) then return null; end if;   -- once more, now that nobody else can take it
    i := c.g;
    if c.grp then
      insert into public.ring_seat (game_id, seat, guest, name, code, grp, joined_at, seen_at) values (i, c.s, h, n, ring_come.code, true, now(), now());
      update public.ring_game p set free = p.free - 1, code = case when p.free > 1 then p.code end, at = now() where p.id = i;
    else
      update public.ring_seat x set guest = h, name = n, joined_at = now(), seen_at = now() where x.game_id = i and x.seat = c.s;
      update public.ring_game p set at = now() where p.id = i;
    end if;
  end if;
  return public.ring_one(i);
end $$;
-- everything a guest does goes through here, with the number of the window. what: one, put, seen, past, next, leave, and from 37 vote, here, nudge
create or replace function public.ring_as(key uuid, g uuid, what text default 'one', a jsonb default '{}') returns jsonb language plpgsql security definer set search_path = '' as $$
declare h uuid := public.ring_hash(ring_as.key); r jsonb;
begin
  if auth.uid() is not null then raise exception 'you have an account'; end if;
  if h is null then raise exception 'no seat'; end if;
  perform set_config('ring.guest', h::text, true);
  if public.ring_mine(g) is null then raise exception 'no seat'; end if;
  case what
    when 'one' then r := public.ring_one(g);
    when 'put' then r := public.ring_turn_put(g, (a ->> 'n')::int, a ->> 'k', a -> 'body');
    when 'seen' then perform public.ring_seen(g); r := '{}';
    when 'past' then r := public.ring_past(g, (a ->> 'before')::int);
    when 'leave' then perform public.ring_leave(g); r := '{}';
    when 'next' then r := public.ring_next(g, (a ->> 'n')::int, (a ->> 'half')::int);
    -- these come with 37
    when 'vote' then execute 'select public.ring_vote_put($1, $2::smallint, $3)' using g, (a ->> 'who')::int, (a ->> 'yes')::boolean; r := public.ring_out(g);
    when 'here' then execute 'select public.ring_here($1)' using g; r := public.ring_out(g);
    when 'nudge' then execute 'select to_jsonb(public.ring_nudge($1, $2::smallint))' into r using g, (a ->> 'who')::int;
    else raise exception 'not without an account';
  end case;
  perform set_config('ring.guest', '', true);
  return r;
end $$;

-- ---------- "Were you this person?" ----------
-- guests who came with this link: the name, when they were here last and how much they did. Without an account you have to know the name
create or replace function public.ring_was(code text, name text default null) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('s', x.seat, 'name', x.name, 'at', greatest(x.joined_at, x.seen_at), 'n', (select count(*) from public.ring_turn t where t.game_id = x.game_id and t.seat = x.seat)) order by greatest(x.joined_at, x.seen_at) desc), '[]'::jsonb)
    from public.ring_seat x join public.ring_game p on p.id = x.game_id and p.done_at is null
    where x.code = ring_was.code and x.guest is not null and x.user_id is null and x.left_at is null
      and (lower(btrim(x.name)) = lower(btrim(ring_was.name)) or (ring_was.name is null and (select auth.uid()) is not null)) $$;
-- the chair of a guest (a) goes to this account. Has the account a chair here that it used already, that one stays and the other is given up
create or replace function public.ring_join(g uuid, a smallint, u uuid) returns void language plpgsql security definer set search_path = '' as $$
declare b smallint; k text; c text;
begin
  select s.seat into b from public.ring_seat s where s.game_id = g and s.user_id = u and s.left_at is null;
  if b is not null and (exists (select 1 from public.ring_turn t where t.game_id = g and t.seat = b) or exists (select 1 from public.ring_game p where p.id = g and p.maker_id = u)
      or not exists (select 1 from public.ring_turn t where t.game_id = g and t.seat = a)) then
    select s.code into c from public.ring_seat s where s.game_id = g and s.seat = a and s.grp;
    perform public.ring_exit(g, a);
    if c is not null then update public.ring_game p set free = p.free + 1, code = coalesce(p.code, c) where p.id = g and p.done_at is null; end if;   -- one person, one place: the other one is free again
    return;
  end if;
  select s.code into c from public.ring_seat s where s.game_id = g and s.user_id = u and s.grp and s.left_at is null;
  if c is not null then update public.ring_game p set free = p.free + 1, code = coalesce(p.code, c) where p.id = g and p.done_at is null; end if;
  delete from public.ring_seat s where s.game_id = g and s.user_id = u;
  update public.ring_seat s set user_id = u, guest = null, name = null, joined_at = coalesce(s.joined_at, now()) where s.game_id = g and s.seat = a;
  update public.ring_game p set at = now() where p.id = g returning p.kind into k;
  if to_regprocedure(format('public.%I(uuid,smallint,uuid)', k || '_found')) is not null then execute format('select public.%I($1, $2, $3)', k || '_found') using g, a, u; end if;
end $$;
-- after join_invite: they sit down. key = the number of this window, if they played here before they signed in
drop function if exists public.ring_sit(text);
create or replace function public.ring_sit(code text, key uuid default null) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
-- "Yes, that was me": with an account, and after join_invite
create or replace function public.ring_claim(code text, s int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); i uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select x.game_id into i from public.ring_seat x where x.code = ring_claim.code and x.seat = ring_claim.s and x.guest is not null and x.user_id is null and x.left_at is null;
  if i is null then raise exception 'not free'; end if;
  perform 1 from public.ring_game p where p.id = i for update;
  if not exists (select 1 from public.ring_seat x where x.game_id = i and x.seat = ring_claim.s and x.guest is not null and x.user_id is null and x.left_at is null)
    or exists (select 1 from public.ring_game p where p.id = i and p.maker_id = u) or (public.ring_mine(i) is null and not public.ring_known(ring_claim.code, u)) then raise exception 'not free'; end if;
  perform public.ring_join(i, ring_claim.s::smallint, u);
  return public.ring_one(i);
end $$;

-- ---------- what waited for the account: laughs, from me and for me ----------
create or replace function public.fire_found(g uuid, s smallint, u uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  for v in select r.id, r.data, t.body, a.user_id by_, b.user_id to_, b.seat at_, r.n from public.ring_round r join public.ring_turn t on t.game_id = g and t.n = r.n and t.k = 'laugh' and t.body ->> 's' is not null
      join public.ring_seat a on a.game_id = g and a.seat = t.seat and a.user_id is not null join public.ring_seat b on b.game_id = g and b.seat = (t.body ->> 's')::smallint and b.user_id is not null
      where r.game_id = g and s in (a.seat, b.seat) loop
    perform public.laugh_add(v.by_, v.to_, 'fire', v.id, coalesce((select case when (v.body ->> 'i')::int = -1 then coalesce(x.body ->> 't', x.body ->> 'v', '') else x.body -> (v.body ->> 'i')::int ->> 't' end
        from public.ring_turn x where x.game_id = g and x.n = v.n and x.seat = v.at_ and x.k = case when (v.body ->> 'i')::int = -1 then 'answer' else 'line' end), ''), coalesce(v.data ->> 'an', left(v.data ->> 'a', 60)),
      case when v.data ? 'own' then (select z.user_id from public.ring_seat z where z.game_id = g and z.seat = (v.data ->> 'by')::smallint) end);
  end loop;
end $$;
create or replace function public.hide_found(g uuid, s smallint, u uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v record;
begin
  for v in select r.id, a.user_id by_, b.user_id to_, coalesce(h.body ->> 'say', '') say from public.ring_round r join public.ring_turn t on t.game_id = g and t.n = r.n and t.k = 'laugh' and t.body ->> 'to' is not null
      join public.ring_seat a on a.game_id = g and a.seat = t.seat and a.user_id is not null join public.ring_seat b on b.game_id = g and b.seat = (t.body ->> 'to')::smallint and b.user_id is not null
      join public.ring_turn h on h.game_id = g and h.n = r.n and h.seat = b.seat and h.k = 'hide' where r.game_id = g and s in (a.seat, b.seat) loop
    perform public.laugh_add(v.by_, v.to_, 'hide', v.id, v.say, null); end loop;
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('ring_hash','ring_me','ring_mine','ring_people','ring_code','ring_known','ring_peek','ring_come','ring_as','ring_was','ring_join','ring_sit','ring_claim','fire_found','hide_found') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('ring_sit','ring_claim') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('ring_peek','ring_come','ring_as','ring_was') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'a guest can sit down and play' as what, has_function_privilege('anon', 'public.ring_come(text,uuid,text)', 'execute') and has_function_privilege('anon', 'public.ring_as(uuid,uuid,text,jsonb)', 'execute') as ok
union all select 'only with an account it gets a person', not has_function_privilege('anon', 'public.ring_claim(text,integer)', 'execute') and not has_function_privilege('anon', 'public.ring_sit(text,uuid)', 'execute')
union all select 'the inner parts are shut', not has_function_privilege('authenticated', 'public.ring_join(uuid,smallint,uuid)', 'execute') and not has_function_privilege('anon', 'public.ring_turn_put(uuid,integer,text,jsonb)', 'execute') and not has_function_privilege('authenticated', 'public.ring_json(uuid,uuid)', 'execute')
union all select 'the game knows guests', position('''guest''' in pg_get_functiondef('public.ring_json(uuid,uuid)'::regprocedure)) > 0;
