-- The way back from migrate-35.sql. Run migrate-28.sql and then migrate-29.sql once more right after it: they bring the old rules back
begin;
set local lock_timeout = '4s';
drop trigger if exists ring_tell on public.ring_seat;
drop trigger if exists ring_tell on public.ring_round;
delete from public.ring_turn t using public.ring_game p where p.id = t.game_id and p.kind = 'fire' and t.k = 'ready';
delete from public.push_news where kind = 'ring';
drop function if exists public.ring_tell(), public.fire_sit(uuid, int, int), public.fire_in(uuid, int, int), public.fire_busy(uuid, int), public.fire_new(uuid, int), public.fire_look(uuid, smallint), public.fire_open(uuid, int), public.fire_end(uuid, int),
  public.ring_next(uuid, int, int), public.ring_step(uuid, int), public.ring_full(uuid, int, int), public.ring_enough(uuid, int, int), public.ring_now(uuid), public.ring_mark(uuid, text, int), public.ring_way(uuid), public.ring_need(uuid, int), public.ring_who(uuid, text, int, int), public.ring_hook(text, text),
  public.ring_done(uuid, int), public.ring_last(uuid, int), public.ring_more(uuid, uuid), public.ring_kick_votes(uuid, smallint), public.ring_may(uuid, int, smallint), public.ring_pick(uuid);
alter table public.ring_seat drop column if exists look_at;
alter table public.ring_kind drop column if exists early;
update public.ring_kind set least = 4 where kind = 'fire';
-- the old rules wait for an evening
update public.ring_round r set due_at = public.ring_eve(p.tz, now(), '3 hours') from public.ring_game p where p.id = r.game_id and r.done_at is null and r.due_at is null;
drop function if exists public.ring_seen(uuid);
commit;
