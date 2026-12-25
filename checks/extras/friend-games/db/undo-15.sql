-- takes migrate-draw back: the drawings go, everything else stays as it was
begin;
drop trigger if exists draw_apart on public.circle_people;
drop trigger if exists draw_blocked on public.circle_blocks;
do $$ declare f record; begin
  drop table if exists public.draw_flag, public.draw_line, public.draw_guess, public.draw_part, public.draw_seat, public.draw_game cascade;
  for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'draw\_%' loop execute format('drop function %s', f.n); end loop; end $$;
do $$ begin if to_regprocedure('public.desk_place(text,boolean)') is not null then execute replace(pg_get_functiondef('public.desk_place(text,boolean)'::regprocedure), '''draw'',', ''); end if; end $$;
commit;
