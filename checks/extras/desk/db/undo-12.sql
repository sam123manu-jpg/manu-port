-- Way back from migrate-12.sql: the desk goes, the count is as before. What people allowed and their steps are deleted with it
begin;
drop function if exists public.desk_totals(int), public.desk_people(), public.desk_person(uuid), public.desk_wrote(uuid), public.desk_forget(uuid), public.desk_quiet(uuid), public.desk_only(),
  public.my_steps(jsonb, text), public.may_set(boolean, boolean, boolean, text, text, text), public.may_get(), public.fault_up(jsonb);
drop table if exists public.steps, public.may_log, public.may, public.faults;
create or replace function public.count_up(items jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if items is null or jsonb_typeof(items) <> 'object' or pg_column_size(items) > 2000 then return; end if;
  insert into public.counts as c (day, k, n)
  select (now() at time zone 'Europe/Madrid')::date, e.key, least(e.value::numeric, 500)::bigint
  from jsonb_each_text(items) e
  where e.key in ('visit','day','week','month','new',
                  'story.new','story.again','ember.new','ember.again',
                  'feed.q1','feed.q2','feed.q3','feed.q4','feed.q5')
    and e.value ~ '^[1-9][0-9]{0,5}$'
  order by e.key
  on conflict (day, k) do update set n = c.n + excluded.n;
end $$;
revoke all on function public.count_up(jsonb) from public, anon, authenticated;
grant execute on function public.count_up(jsonb) to anon, authenticated;
drop function if exists public.desk_place(text, boolean);
commit;
select 'gone' as what, to_regclass('public.steps') is null as ok;
