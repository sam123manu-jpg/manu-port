-- Way back for migrate-24: the rule of migrate-19. The pages in the flower books stay as they are.
begin;
set local lock_timeout = '4s';
create or replace function public.flower_mid(k text) returns text language sql immutable set search_path = '' as $$ select coalesce(substring(k from '~[A-Za-z]{2}[0-9a-z]'), substring(k from '[ABDEHKLR][0-9a-z]'), substring(k from '[FGJMYZ][0-9a-z]'), substr(k, (length(k) / 4) * 2 + 1, 2)) $$;
revoke all on function public.flower_mid(text) from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
