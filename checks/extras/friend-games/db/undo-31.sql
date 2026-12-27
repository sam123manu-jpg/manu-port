-- way back from migrate-31.sql: the links stop. Friends who met this way stay friends. The tables stay, so nothing is lost if the change comes back
begin;
drop trigger if exists art_draw_gone on public.draw_game;
do $$ declare f record; begin for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'art\_%' order by (p.proname = 'art_live')::int, p.proname loop execute format('drop function if exists %s cascade', f.n); end loop; end $$;
commit;
notify pgrst, 'reload schema';
