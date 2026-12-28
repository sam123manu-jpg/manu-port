-- Takes migrate-40 back: friends can be asked in every round again. Links that stopped stay stopped, everybody who sits there stays. Safe to run twice
begin;
set local lock_timeout = '4s';
drop trigger if exists ring_shuts on public.ring_round;
drop trigger if exists ring_stays on public.ring_game;
do $m$
declare s text; r record;
begin
  for r in select * from (values
    ('public.ring_add(uuid,jsonb,boolean)', $q$ if public.ring_begun(g) then raise exception 'begun'; end if;$q$, ''),
    ('public.ring_add(uuid,jsonb,boolean)', $q$(s.user_id is not null or s.guest is not null or s.code is not null)$q$, $q$(s.user_id is not null or s.code is not null)$q$),
    ('public.ring_json(uuid,uuid)', $q$(s.user_id is not null or s.guest is not null or s.code is not null)$q$, $q$(s.user_id is not null or s.code is not null)$q$)) v(f, a, b) loop
    s := pg_get_functiondef(r.f::regprocedure);
    if position(r.a in s) > 0 then execute replace(s, r.a, r.b); end if;
  end loop;
end $m$;
create or replace function public.ring_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  with c as (select x.g, x.s, x.grp, 0 o from public.ring_code(ring_peek.code) x
       union all select x.game_id, x.seat, x.grp, 1 from public.ring_seat x where x.code = ring_peek.code and x.left_at is null
       union all select p.id, null, true, 2 from public.ring_game p where p.code = ring_peek.code order by o limit 1)
  select coalesce((select jsonb_build_object('id', p.id, 'kind', p.kind, 'began', p.began_at, 'from', m.name, 'people', cardinality(public.ring_people(p.id)), 'grp', c.grp,
      'to', case when c.o = 0 and not c.grp then (select s.name from public.ring_seat s where s.game_id = p.id and s.seat = c.s) end,
      'state', case when p.done_at is not null or i.ended_at is not null then 'ended' when c.o = 0 then 'open' when c.grp then 'full' else 'taken' end)
    from c join public.ring_game p on p.id = c.g join public.circle_invites i on i.code = ring_peek.code join public.circle_me m on m.user_id = i.maker_id), '{"state": "ended"}'::jsonb) $$;
drop function if exists public.ring_shuts(), public.ring_stays(), public.ring_shut(uuid), public.ring_begun(uuid);
commit;
notify pgrst, 'reload schema';
