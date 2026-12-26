-- Way back from migrate-16.sql: the desk can't show reports any more. The reports stay where they are
drop function if exists public.desk_reports(), public.desk_report_close(uuid, timestamptz), public.desk_report_take(uuid, timestamptz);
notify pgrst, 'reload schema';
select 'back' as what, to_regprocedure('public.desk_reports()') is null as ok;
