-- The way back from migrate-29.sql: takes Imposter by the Fire away, with its games. The sparks that came from it stay in the flame
begin;
set local lock_timeout = '4s';
delete from public.ring_game where kind = 'fire';
delete from public.ring_kind where kind = 'fire';
drop table if exists public.fire_own, public.fire_pair cascade;
do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'fire\_%' or p.proname = 'laugh_spark') loop execute format('drop function if exists %s cascade', f.n); end loop; end $$;
commit;
