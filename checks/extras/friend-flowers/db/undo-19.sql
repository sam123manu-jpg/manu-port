-- Way back for migrate-19. First bring the old page back, then run this.
-- Bunches with mixed flowers and seeds that people gave each other stay: a rule that is 'not valid' looks only at new rows.
begin;
set local lock_timeout = '4s';
drop function if exists public.flower_dry(uuid);
alter table public.flower_gift drop constraint if exists flower_gift_k_check, drop constraint if exists flower_gift_v_check;
alter table public.flower_gift add constraint flower_gift_k_check check (k ~ '^([A-Za-z][0-9a-z]){1,40}$') not valid, add constraint flower_gift_v_check check (v ~ '^(w[0-5]|p[0-9])?$') not valid;
-- the rule for the pages stays wide: a page with a mixed flower may still be written when a friend goes away
create or replace function public.flower_mid(k text) returns text language sql immutable set search_path = '' as $$ select coalesce(substring(k from '[ABDEHKLR][0-9a-z]'), substring(k from '[FGJMYZ][0-9a-z]'), substr(k, (length(k) / 4) * 2 + 1, 2)) $$;
create or replace function public.flower_press(u uuid, f uuid, p jsonb) returns void language sql security definer set search_path = '' as $$
  insert into public.flower_page (owner_id, id, friend_id, m, r, line, at)
  select u, (p ->> 'g')::uuid, f, coalesce(p ->> 'm', public.flower_mid(p ->> 'k')), coalesce(p ->> 'r', ''), nullif(p ->> 'line', ''), (p ->> 'at')::timestamptz where p ->> 'own' is null
  on conflict do nothing $$;
revoke all on function public.flower_mid(text), public.flower_press(uuid,uuid,jsonb) from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
