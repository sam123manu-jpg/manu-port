-- Happy, 23 Dec 2026: count how much Happy is used, without names.
-- One row = one day and one thing, with a total. No person, no phone, no address, no text. Safe to run again.
create table if not exists public.counts (
  day date not null,
  k   text not null,
  n   bigint not null default 0 check (n >= 0),
  primary key (day, k)
);
alter table public.counts enable row level security;
revoke all on table public.counts from public, anon, authenticated;

-- Anyone may add to a total. Only the names below, at most 500 of a thing at a time. Nobody can read or lower anything here.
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

-- Only Manu's account can read the totals.
create or replace function public.count_read(days int default 90) returns table(day date, k text, n bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_postcard_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  return query select c.day, c.k, c.n from public.counts c
    where c.day > (now() at time zone 'Europe/Madrid')::date - least(greatest(days, 1), 800) order by c.day, c.k;
end $$;
revoke all on function public.count_read(int) from public, anon, authenticated;
grant execute on function public.count_read(int) to authenticated;

-- check: every line must say true
select 'nobody reads the table' as what, not has_table_privilege('anon','public.counts','select') and not has_table_privilege('authenticated','public.counts','select') as ok
union all select 'nobody writes the table', not has_table_privilege('anon','public.counts','insert,update,delete') and not has_table_privilege('authenticated','public.counts','insert,update,delete')
union all select 'visitors can add', has_function_privilege('anon','public.count_up(jsonb)','execute')
union all select 'visitors cannot read totals', not has_function_privilege('anon','public.count_read(int)','execute')
union all select 'rules on', (select relrowsecurity from pg_class where oid = 'public.counts'::regclass);
