-- Happy, 23 Dec 2026 (bug hunt): a signed-in person who knew a circle's id could move their own membership into it and read its notes.
-- From now on people can only change their own name in a circle. Joining still works with the invite code (join_circle).
-- Safe to run again.
revoke update on table public.circle_members from anon, authenticated;
grant update (display_name) on table public.circle_members to authenticated;

-- check: both lines must say true
select 'can change the name' as what, has_column_privilege('authenticated', 'public.circle_members', 'display_name', 'update') as ok
union all
select 'cannot move to another circle', not has_column_privilege('authenticated', 'public.circle_members', 'circle_id', 'update')
  and not has_column_privilege('authenticated', 'public.circle_members', 'user_id', 'update')
  and not has_table_privilege('anon', 'public.circle_members', 'update');
