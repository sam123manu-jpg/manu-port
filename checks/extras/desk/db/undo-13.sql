-- Way back from migrate-13.sql. Manu's marks are deleted with it; the rest of the desk stays
begin;
drop function if exists public.desk_marks_get(), public.desk_mark(text, text, text);
drop table if exists public.desk_marks;
commit;
select 'gone' as what, to_regclass('public.desk_marks') is null as ok;
