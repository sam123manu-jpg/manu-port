-- takes migrate-11 back: the games go, everything else stays as it was
begin;
drop trigger if exists play_apart on public.circle_people;
drop trigger if exists play_blocked on public.circle_blocks;
do $$ declare f record; begin
  drop table if exists public.play_guess, public.play_line, public.play_part, public.play_seat, public.play cascade;
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'play\_%' loop execute format('drop function %s', f.n); end loop; end $$;
commit;
