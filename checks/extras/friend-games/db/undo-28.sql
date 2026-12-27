-- The way back from migrate-28.sql (and from the games on it: run undo-30 and undo-29 first). Takes the games in rounds away, with everything in them. The laughs that came from them stay in the flame
begin;
set local lock_timeout = '4s';
drop trigger if exists ring_apart on public.circle_people;
drop trigger if exists ring_blocked on public.circle_blocks;
drop table if exists public.ring_turn, public.ring_round, public.ring_seat, public.ring_game, public.ring_kind cascade;
do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'ring\_%' loop execute format('drop function if exists %s cascade', f.n); end loop; end $$;
commit;
