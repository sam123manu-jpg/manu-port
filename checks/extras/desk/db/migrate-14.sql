-- The count learns one more room: "two" = Play with a friend. Runs after migrate-13.sql. Safe to run twice. Way back: undo-14.sql
begin;
create or replace function public.desk_place(k text, calm boolean) returns boolean
language sql immutable set search_path = '' as $$
  select k = any (array['home','tour','news','slow','sunrise','shake','sit','two','simple','feedfix','onestep','habits','learn','movies','read','ton','card','kept','jar','cir','fut','tell','me'])
      or (calm and k = any (array['calm','min','heavy','help'])) $$;
revoke all on function public.desk_place(text, boolean) from public, anon, authenticated;
commit;

-- check: every line must say true
select 'the puzzle counts' as what, public.desk_place('two', false) as ok
union all select 'the other rooms still count', (select bool_and(public.desk_place(x, false)) from unnest(array['home','tour','news','slow','sunrise','shake','sit','simple','feedfix','onestep','habits','learn','movies','read','ton','card','kept','jar','cir','fut','tell','me']) x)
union all select 'calm rooms only in the totals', (select bool_and(public.desk_place(x, true) and not public.desk_place(x, false)) from unnest(array['calm','min','heavy','help']) x)
union all select 'nothing else counts', not public.desk_place('i feel sad', true)
union all select 'nobody can call it from outside', not has_function_privilege('anon', 'public.desk_place(text,boolean)', 'execute') and not has_function_privilege('authenticated', 'public.desk_place(text,boolean)', 'execute');
