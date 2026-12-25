-- Way back from migrate-14.sql: the puzzle is not counted any more, what was counted stays
create or replace function public.desk_place(k text, calm boolean) returns boolean
language sql immutable set search_path = '' as $$
  select k = any (array['home','tour','news','slow','sunrise','shake','sit','simple','feedfix','onestep','habits','learn','movies','read','ton','card','kept','jar','cir','fut','tell','me'])
      or (calm and k = any (array['calm','min','heavy','help'])) $$;
select 'back' as what, not public.desk_place('two', true) as ok;
