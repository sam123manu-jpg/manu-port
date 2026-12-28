-- Takes migrate-37 back. Games that run go on for ever again, and the host is who came first. Run migrate-35 once more afterwards: it puts its own simple versions back.
begin;
drop trigger if exists ring_three on public.ring_game; drop trigger if exists ring_brought on public.ring_seat;
drop function if exists public.ring_three(), public.ring_brought(), public.ring_only(uuid), public.ring_rounds(uuid,int), public.ring_vote_put(uuid,int,boolean), public.ring_here(uuid), public.ring_nudge(uuid,int), public.ring_abandon(uuid,int), public.ring_end(uuid), public.ring_again(uuid,text,uuid,int,text),
  public.ring_go_out(uuid,smallint,uuid), public.ring_finish(uuid), public.ring_score(uuid), public.ring_half(uuid), public.ring_hostseat(uuid), public.ring_nudgable(uuid,smallint,timestamptz), public.ring_votable(uuid,smallint,smallint), public.ring_votes_need(uuid),
  public.ring_done(uuid,int), public.ring_last(uuid,int), public.ring_more(uuid,uuid), public.ring_kick_votes(uuid,smallint), public.ring_may(uuid,int,smallint), public.ring_pick(uuid);
drop table if exists public.ring_vote, public.ring_poke;
commit;
