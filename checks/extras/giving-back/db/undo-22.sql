-- the way back from migrate-22. Deletes the good news that waits, nothing else
begin;
set local lock_timeout = '4s';
drop trigger if exists glad_blocked on public.circle_blocks;
drop function if exists public.glad_blocked(), public.glad_told(uuid[]), public.glad_all(), public.glad_yard(uuid[]), public.glad_send(text, uuid, int, text), public.glad_add(uuid, uuid, text, uuid, text, text, int);
drop table if exists public.glad;
alter table public.flower_gift drop column if exists yard;
create or replace function public.friends_news() returns jsonb
language sql stable security definer set search_path to '' as $f$
  select jsonb_build_object(
    'play', (select count(*) || '/' || coalesce(extract(epoch from max(p.at))::bigint, 0) from public.play_seat s join public.play p on p.id = s.play_id where s.user_id = auth.uid() and s.left_at is null),
    'draw', (select count(*) || '/' || coalesce(extract(epoch from max(p.at))::bigint, 0) from public.draw_seat s join public.draw_game p on p.id = s.game_id where s.user_id = auth.uid() and s.left_at is null),
    'gift', (select count(*) || '/' || coalesce(extract(epoch from max(g.given_at))::bigint, 0) from public.flower_gift g where g.to_id = auth.uid()),
    'here', (select count(*) || '/' || coalesce(extract(epoch from max(p.created_at))::bigint, 0) from public.circle_people p where p.owner_id = auth.uid()),
    'note', (select count(*) from public.moment_to t where t.user_id = auth.uid() and t.hidden = 0)) $f$;
notify pgrst, 'reload schema';
commit;
