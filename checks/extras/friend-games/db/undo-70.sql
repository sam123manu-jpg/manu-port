-- the way back of migrate-70.sql. Put the page back first. Safe to run twice. The links of dares and their lists go.
begin;
set local lock_timeout = '4s';
drop trigger if exists hide_dare_gone on auth.users;
delete from public.push_news where kind = 'dare';
delete from public.art_link where game = 'hide';
drop function if exists public.hide_dare(uuid, int), public.hide_dare_peek(text, uuid), public.hide_dare_begin(text, uuid, text, uuid[]), public.hide_dare_done(uuid, text, boolean, int, int), public.hide_dare_close(text), public.hide_dares(), public.hide_dare_board(uuid, uuid), public.hide_dare_gone();
alter table public.art_try drop column if exists name, drop column if exists counted;
commit;
notify pgrst, 'reload schema';
