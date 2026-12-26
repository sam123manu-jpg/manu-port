-- the way back from migrate-flowers.sql. All given flowers, places and pages go. Friends, notes and invites stay
begin;
drop trigger if exists flower_blocked on public.circle_blocks;
do $$ declare f record; begin
  for f in select p.oid::regprocedure s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'flower\_%' loop execute format('drop function if exists %s cascade', f.s); end loop; end $$;
do $$ begin if to_regprocedure('public.desk_place(text,boolean)') is not null then execute replace(pg_get_functiondef('public.desk_place(text,boolean)'::regprocedure), '''flw'',''grd'',', ''); end if; end $$;
drop table if exists public.flower_page, public.flower_spot, public.flower_gift;
notify pgrst, 'reload schema';
commit;
