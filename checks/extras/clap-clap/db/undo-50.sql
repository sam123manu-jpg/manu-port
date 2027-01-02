-- The way back from migrate-50.sql (Clap Clap). Running games of this kind go, all other games stay. The page that is live without the game never asks for it
begin;
set local lock_timeout = '4s';
drop trigger if exists clap_gone on public.ring_seat;
delete from public.ring_game where kind = 'clap';
do $m$ declare s text := pg_get_functiondef('public.ring_may(uuid,integer,smallint)'::regprocedure); begin execute replace(s, ' or public.clap_start(g, s)', ''); end $m$;
do $m$ declare s text := pg_get_functiondef('public.ring_enough(uuid,integer,integer)'::regprocedure); begin execute replace(s, $q$ and (s.look_at > now() - interval '2 minutes' or not exists (select 1 from public.ring_game y where y.id = g and y.kind = 'clap'))$q$, ''); end $m$;
do $m$ declare s text := pg_get_functiondef('public.ring_votable(uuid,smallint,smallint)'::regprocedure); begin execute replace(s, $q$not exists (select 1 from public.ring_game y where y.id = g and y.kind = 'clap') and $q$, ''); end $m$;
do $m$ declare s text := pg_get_functiondef('public.push_due(text,integer)'::regprocedure); begin execute replace(s, 'public.clap_word(q.user_id, q.kind, q.ref)', 'q.kind'); end $m$;
do $m$ declare s text := pg_get_functiondef('public.ring_peek(text)'::regprocedure); begin execute replace(s, $q$(public.ring_begun(p.id) or p.kind = 'clap' and public.ring_opened(p.id))$q$, 'public.ring_begun(p.id)'); end $m$;
do $$ declare f record; begin for f in select p.oid::regprocedure::text n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'clap\_%' loop execute format('drop function if exists %s cascade', f.n); end loop; end $$;
drop table if exists public.clap_match, public.clap_pol, public.clap_climb, public.clap_luck;
delete from public.ring_kind where kind = 'clap';
alter table public.ring_game drop constraint if exists ring_game_free_check, add constraint ring_game_free_check check (free between 0 and 7);
do $m$ declare s text := pg_get_functiondef('public.ring_turn_put(uuid,integer,text,jsonb)'::regprocedure); begin execute replace(s, $q$ring_turn_put.k not in ('laugh', 'bow')$q$, $q$ring_turn_put.k <> 'laugh'$q$); end $m$;
commit;
notify pgrst, 'reload schema';
