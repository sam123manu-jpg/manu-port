-- the way back from migrate-18.sql. Friends, games, flowers and every link stay; each thing has its own link again
begin;
drop trigger if exists wait_on on public.play_seat;
drop trigger if exists wait_on on public.draw_seat;
drop trigger if exists wait_on on public.flower_gift;
drop trigger if exists wait_came on public.circle_people;
do $$ declare f record; begin
  for f in select p.oid::regprocedure s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and (p.proname like 'wait\_%' or p.proname = 'friends_news') loop execute format('drop function if exists %s cascade', f.s); end loop; end $$;
alter table public.circle_invites drop column if exists wait_id;
drop table if exists public.circle_wait;
notify pgrst, 'reload schema';
commit;
