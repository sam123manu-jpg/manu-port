-- Happy, features finished to the end (RAN on the real database 23 Dec 2026, ~10:56 UTC)
-- 1. fix the words of a note you sent: only the words, only your own note, only while you are in that circle, only in the first 3 hours
revoke update on public.moments from anon, authenticated;
grant update (body) on public.moments to authenticated;
drop policy if exists "fix own words" on public.moments;
create policy "fix own words" on public.moments for update to authenticated
  using (author_id = (select auth.uid()) and public.is_member(circle_id) and created_at > now() - interval '3 hours')
  with check (author_id = (select auth.uid()) and public.is_member(circle_id));
-- 2. leave a circle. Your notes stay with your name on them, or go with you
alter table public.moments add column if not exists by_name text check (by_name is null or char_length(by_name) <= 24);
drop policy if exists "no name on a new note" on public.moments;
create policy "no name on a new note" on public.moments as restrictive for insert to authenticated with check (by_name is null);
create or replace function public.leave_circle(take boolean) returns void
language plpgsql security definer set search_path = public as $$
declare c uuid; n text;
begin
  select circle_id, display_name into c, n from public.circle_members where user_id = auth.uid() limit 1;
  if c is null then return; end if;
  if take then delete from public.moments where circle_id = c and author_id = auth.uid();
  else update public.moments set by_name = n where circle_id = c and author_id = auth.uid(); end if;
  delete from public.circle_members where circle_id = c and user_id = auth.uid();
  delete from public.circles where id = c and not exists (select 1 from public.circle_members m where m.circle_id = c);
end $$;
revoke execute on function public.leave_circle(boolean) from public, anon;
grant execute on function public.leave_circle(boolean) to authenticated;
