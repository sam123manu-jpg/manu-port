-- Way back from migrate-36.sql: nobody sits down without an account any more. Who sits there now without one goes out of the game (what they said stays in rounds that are over)
begin;
set local lock_timeout = '4s';
do $$ declare r record; begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'ring_seat' and column_name = 'guest') then
    for r in select x.game_id, x.seat from public.ring_seat x where x.guest is not null and x.user_id is null and x.left_at is null loop
      if exists (select 1 from public.ring_game p where p.id = r.game_id) then perform public.ring_exit(r.game_id, r.seat); end if; end loop;
  end if;
end $$;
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
    ('public.ring_all()', $q$where p.maker_id = u and s.user_id is null and s.left_at is null and i.ended_at is not null$q$, $q$where p.maker_id = u and s.user_id is null and s.guest is null and s.left_at is null and i.ended_at is not null$q$)) v(f, b, a) loop
    s := pg_get_functiondef(r.f::regprocedure);
    if position(r.b in s) > 0 then continue; end if;
    if (length(s) - length(replace(s, r.a, ''))) / length(r.a) <> 1 then raise exception '% is different: %', r.f, r.a; end if;
    execute replace(s, r.a, r.b);
  end loop;
end $m$;
create or replace function public.ring_mine(g uuid) returns smallint language sql stable security definer set search_path = '' as $$
  select s.seat from public.ring_seat s where s.game_id = g and s.user_id = (select auth.uid()) and s.left_at is null $$;
create or replace function public.ring_people(g uuid) returns smallint[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(s.seat order by s.seat), '{}') from public.ring_seat s where s.game_id = g and s.user_id is not null and s.left_at is null $$;
create or replace function public.ring_code(c text) returns table (g uuid, s smallint, grp boolean) language sql stable security definer set search_path = '' as $$
  select x.game_id, x.seat, false from public.ring_seat x join public.circle_invites i on i.code = x.code and i.ended_at is null where x.code = c and x.user_id is null and x.left_at is null
  union all select p.id, (select max(x.seat) + 1 from public.ring_seat x where x.game_id = p.id)::smallint, true from public.ring_game p join public.circle_invites i on i.code = p.code and i.ended_at is null where p.code = c and p.free > 0 limit 1 $$;
-- as 35 has them
create or replace function public.ring_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'began', p.began_at, 'from', m.name, 'people', cardinality(public.ring_people(p.id)))
    from public.ring_code(ring_peek.code) c join public.ring_game p on p.id = c.g and p.done_at is null join public.circle_invites i on i.code = ring_peek.code join public.circle_me m on m.user_id = i.maker_id $$;
drop function if exists public.ring_sit(text, uuid);
create or replace function public.ring_sit(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c record; k uuid; h uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select x.game_id into h from public.ring_seat x where x.code = ring_sit.code and x.user_id = u and x.left_at is null; if h is not null then return public.ring_one(h); end if;
  select * into c from public.ring_code(ring_sit.code);
  if c.g is null then return null; end if;
  perform 1 from public.ring_game p where p.id = c.g for update;
  if public.ring_mine(c.g) is not null then return public.ring_one(c.g); end if;
  select i.maker_id into k from public.circle_invites i where i.code = ring_sit.code;
  if k is distinct from u and not public.cir_linked(k, u) then return null; end if;
  select * into c from public.ring_code(ring_sit.code);   -- once more, now that nobody else can take it
  if c.g is null then return null; end if;
  if exists (select 1 from public.ring_seat x where x.game_id = c.g and x.user_id = u) then
    update public.ring_seat x set left_at = null, joined_at = now(), code = case when c.grp then ring_sit.code end where x.game_id = c.g and x.user_id = u;
    if not c.grp then update public.ring_seat x set left_at = now(), code = null, name = null where x.game_id = c.g and x.seat = c.s; end if;
  elsif c.grp then insert into public.ring_seat (game_id, seat, user_id, code, joined_at) values (c.g, c.s, u, ring_sit.code, now());
  else update public.ring_seat x set user_id = u, name = null, joined_at = now() where x.game_id = c.g and x.seat = c.s; end if;
  if c.grp then update public.ring_game p set free = p.free - 1, code = case when p.free > 1 then p.code end where p.id = c.g; end if;
  return public.ring_one(c.g);
end $$;
drop function if exists public.ring_come(text, uuid, text), public.ring_as(uuid, uuid, text, jsonb), public.ring_was(text, text), public.ring_claim(text, int), public.ring_join(uuid, smallint, uuid), public.ring_known(text, uuid), public.fire_found(uuid, smallint, uuid), public.hide_found(uuid, smallint, uuid), public.ring_me(), public.ring_hash(uuid);
alter table public.ring_seat drop column if exists guest, drop column if exists grp;
do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('ring_mine','ring_people','ring_code','ring_peek','ring_sit') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname = 'ring_sit' then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname = 'ring_peek' then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';
