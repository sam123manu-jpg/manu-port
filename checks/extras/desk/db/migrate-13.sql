-- Manu's marks on features (Keep, Show it more, Improve, Take out). Runs after migrate-12.sql. Safe to run twice. Way back: undo-13.sql
begin;
create table if not exists public.desk_marks (
  k text primary key check (k ~ '^~?[a-z]{2,20}$'),
  m text not null check (m in ('keep','show','fix','out')),
  note text not null default '' check (char_length(note) <= 200),
  at timestamptz not null default now()
);
alter table public.desk_marks enable row level security;
revoke all on table public.desk_marks from public, anon, authenticated;

create or replace function public.desk_marks_get() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.desk_only();
  return coalesce((select jsonb_object_agg(d.k, jsonb_build_object('m', d.m, 'note', d.note, 'at', d.at)) from public.desk_marks d), '{}'::jsonb);
end $$;

-- mark null = take the mark away
create or replace function public.desk_mark(feature text, mark text, line text default '') returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.desk_only();
  if mark is null then delete from public.desk_marks d where d.k = feature; return; end if;
  insert into public.desk_marks as d (k, m, note) values (feature, mark, btrim(left(coalesce(line, ''), 200)))
  on conflict (k) do update set m = excluded.m, note = excluded.note, at = now();
end $$;
revoke all on function public.desk_marks_get(), public.desk_mark(text, text, text) from public, anon;
grant execute on function public.desk_marks_get(), public.desk_mark(text, text, text) to authenticated;
commit;

-- check: every line must say true
select 'the marks are shut' as what, not exists (select 1 from unnest(array['anon','authenticated']) r where has_table_privilege(r, 'public.desk_marks', 'select,insert,update,delete')) as ok
union all select 'visitors can not mark', not has_function_privilege('anon', 'public.desk_mark(text,text,text)', 'execute') and not has_function_privilege('anon', 'public.desk_marks_get()', 'execute')
union all select 'rules on', (select relrowsecurity from pg_class where oid = 'public.desk_marks'::regclass);
