-- the way back from migrate-60: everything of with_* goes, the older functions are as before. What people sent with it is gone
begin;
set local lock_timeout = '4s';
create or replace function pg_temp.more(f regprocedure, a text, b text) returns void language plpgsql as $f$
declare s text := pg_get_functiondef(f);
begin
  if position(a in s) = 0 then return; end if;
  execute replace(s, a, b);
end $f$;
select pg_temp.more('public.wait_open(uuid)', $q$where g.from_id = wait_open.maker and g.to_id is null and g.name is not null
  union all
  select t.code, 'with', t.id, null::smallint, t.name, t.at, i.wait_id, jsonb_build_object('kind', h.kind)
    from public.with_to t join public.with_thing h on h.id = t.thing_id join public.circle_invites i on i.code = t.code and i.ended_at is null
   where h.from_id = wait_open.maker and t.to_id is null and t.name is not null$q$, 'where g.from_id = wait_open.maker and g.to_id is null and g.name is not null');
select pg_temp.more('public.wait_give(uuid,uuid)', $q$elsif o.k = 'with' then perform public.with_take(o.code); else perform public.flower_take(o.code); end if;$q$, 'else perform public.flower_take(o.code); end if;');
select pg_temp.more('public.wait_got(uuid,uuid)', $q$where i.wait_id = w and g.to_id = u and g.no_at is null
    union all
    select 'with', t.id, jsonb_build_object('kind', h.kind), t.at from public.circle_invites i join public.with_to t on t.code = i.code join public.with_thing h on h.id = t.thing_id where i.wait_id = w and t.to_id = u and t.off_at is null) q$q$, 'where i.wait_id = w and g.to_id = u and g.no_at is null) q');
select pg_temp.more('public.wait_pull(uuid,uuid,text,uuid)', $q$elsif o.k = 'with' then perform public.with_back(o.id);
    else perform public.flower_back(o.id);$q$, 'else perform public.flower_back(o.id);');
select pg_temp.more('public.wait_name(text,text)', $q$update public.with_to g set name = n from public.circle_invites i where i.wait_id = w.id and g.code = i.code and g.to_id is null and g.name is not null;
  return public.wait_all();$q$, 'return public.wait_all();');
select pg_temp.more('public.wait_on()', $q$elsif tg_table_name = 'with_to' then g := (r ->> 'id')::uuid; select h.from_id into u from public.with_thing h where h.id = (r ->> 'thing_id')::uuid;
  else g := (r ->> 'id')::uuid; u := (r ->> 'from_id')::uuid; end if;$q$, $q$else g := (r ->> 'id')::uuid; u := (r ->> 'from_id')::uuid; end if;$q$);
select pg_temp.more('public.cir_named(text)', 'or exists (select 1 from public.flower_gift g where g.code = c) or exists (select 1 from public.with_to t where t.code = c)', 'or exists (select 1 from public.flower_gift g where g.code = c)');
select pg_temp.more('public.push_there(uuid,text,uuid)', $q$when push_there.kind = 'with' then exists (select 1 from public.with_to t join public.with_thing h on h.id = t.thing_id join public.with_kind k on k.kind = h.kind where t.id = push_there.ref and t.to_id = u and t.has_at is null and public.with_live(t, k))
    when push_there.kind ~ '^with(has|later|done|day|saw|lives|secret)$' then exists (select 1 from public.with_sign s where s.ref = push_there.ref and s.to_id = u and s.sign = substr(push_there.kind, 5) and s.told_at is null)
    when push_there.kind = 'withmany' then exists (select 1 from public.with_sign s join public.with_to t on t.id = s.ref where t.thing_id = push_there.ref and s.to_id = u and s.told_at is null)
    when push_there.kind = 'note' then$q$, $q$when push_there.kind = 'note' then$q$);
-- with the notices of the flowers (migrate-42): small news never takes the last two of the four a day, it waits for the next day
do $$ begin if to_regprocedure('public.push_small(text)') is not null then perform pg_temp.more('public.push_small(text)', $q$'taken', 'withhas', 'withlater', 'withsaw', 'withlives', 'duel_open'$q$, $q$'taken', 'duel_open'$q$); end if; end $$;
select pg_temp.more('public.push_due(text,integer)', $q$'bloom', 'back', 'hangs', 'with', 'withback', 'withmany', 'withhas', 'withlater', 'withdone', 'withday', 'withsaw', 'withlives', 'withsecret')$q$, $q$'bloom', 'back', 'hangs')$q$);
select pg_temp.more('public.friends_news()', $q$'with', (select count(*) || '/' || coalesce(extract(epoch from max(t.at))::bigint, 0) from public.with_to t where t.to_id = auth.uid()) || '/' || (select count(*) || '/' || coalesce(extract(epoch from max(s.at))::bigint, 0) from public.with_sign s where s.to_id = auth.uid()),
    'note', (select count(*)$q$, $q$'note', (select count(*)$q$);
update public.circle_invites i set ended_at = now() from public.with_to t where i.code = t.code and i.ended_at is null and not exists (select 1 from public.circle_wait w where w.code = i.code);
delete from public.push_news n where n.kind in ('with', 'withback');
drop trigger if exists with_blocked on public.circle_blocks;
do $$ declare f record; begin
  for f in select p.oid::regprocedure s from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and p.proname like 'with\_%' loop execute format('drop function if exists %s cascade', f.s); end loop; end $$;
drop table if exists public.with_link, public.with_sign, public.with_to, public.with_thing, public.with_kind cascade;
notify pgrst, 'reload schema';
commit;
