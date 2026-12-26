-- migrate-24 (26 Dec 2026): the six flowers that open only sometimes (N U S V X Q) count as rare when a dry bunch leaves one flower in the flower book. The page chooses in the same order (mid in index.html).
-- One function that only calculates: no table, no row and no right changes. Safe to repeat. Way back: undo-24.sql
begin;
set local lock_timeout = '4s';
do $$ begin
  if to_regprocedure('public.flower_dry(uuid)') is null then raise exception 'migrate-19 is missing'; end if;
end $$;
-- a mixed one first, then the giver's own, then one that opens only sometimes, then the flower of the week, or one from the middle
create or replace function public.flower_mid(k text) returns text language sql immutable set search_path = '' as $$ select coalesce(substring(k from '~[A-Za-z]{2}[0-9a-z]'), substring(k from '[ABDEHKLR][0-9a-z]'), substring(k from '[NUSVXQ][0-9a-z]'), substring(k from '[FGJMYZ][0-9a-z]'), substr(k, (length(k) / 4) * 2 + 1, 2)) $$;
revoke all on function public.flower_mid(text) from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
