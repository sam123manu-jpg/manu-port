-- The way back from migrate-30.sql: takes Hide Ember away, with its games. The laughs stay in the flame. Run it before undo-28
begin;
set local lock_timeout = '4s';
do $$ begin
  if to_regclass('public.ring_game') is not null then delete from public.ring_game where kind = 'hide'; delete from public.ring_kind where kind = 'hide'; end if; end $$;
do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'hide\_%' loop execute format('drop function if exists %s cascade', f.n); end loop; end $$;
commit;
