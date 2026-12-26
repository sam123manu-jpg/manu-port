-- Happember: the garden that you plant yourself (26 Dec 2026). migrate-19. Needs migrate-17.
-- Three things, and nothing that exists is changed or deleted:
-- 1. a bunch may hold mixed flowers. One of them is written ~uL5: the shape of u in the colours of L, place 5
-- 2. a single seed can be given to a friend. It is a bunch with v = 'sd'
-- 3. flower_dry: a bunch on the shelf is dry, or its flowers went into the ground. One flower of it goes into the book
-- The garden itself needs no table: it is kept in user_state, with everything else that belongs to one person.
-- Safe to run twice. Way back: undo-19.sql
begin;
set local lock_timeout = '4s';

do $$ begin
  if to_regclass('public.flower_gift') is null or to_regprocedure('public.flower_mid(text)') is null then raise exception 'migrate-17 is missing'; end if;
end $$;

-- the new rules let through everything that the old ones did, so no row can stop them
alter table public.flower_gift drop constraint if exists flower_gift_k_check, drop constraint if exists flower_gift_v_check;
alter table public.flower_gift
  add constraint flower_gift_k_check check (k ~ '^(~[A-Za-z]{2}[0-9a-z]|[A-Za-z][0-9a-z]){1,40}$'),
  add constraint flower_gift_v_check check (v ~ '^(w[0-5]|p[0-9]|sd)?$' and (v <> 'sd' or k ~ '^(~[A-Za-z]{2}[0-9a-z]|[A-Za-z][0-9a-z])$')); -- a seed is one flower
alter table public.flower_page drop constraint if exists flower_page_m_check;
alter table public.flower_page add constraint flower_page_m_check check (m ~ '^(~[A-Za-z]{2}|[A-Za-z])[0-9a-z]$');

-- the flower that goes into the book: a mixed one first, then a rare one, or one from the middle
create or replace function public.flower_mid(k text) returns text language sql immutable set search_path = '' as $$ select coalesce(substring(k from '~[A-Za-z]{2}[0-9a-z]'), substring(k from '[ABDEHKLR][0-9a-z]'), substring(k from '[FGJMYZ][0-9a-z]'), substr(k, (length(k) / 4) * 2 + 1, 2)) $$;
-- a seed never goes into the book, only flowers do
create or replace function public.flower_press(u uuid, f uuid, p jsonb) returns void language sql security definer set search_path = '' as $$
  insert into public.flower_page (owner_id, id, friend_id, m, r, line, at)
  select u, (p ->> 'g')::uuid, f, coalesce(p ->> 'm', public.flower_mid(p ->> 'k')), coalesce(p ->> 'r', ''), nullif(p ->> 'line', ''), (p ->> 'at')::timestamptz where p ->> 'own' is null and coalesce(p ->> 'v', '') <> 'sd'
  on conflict do nothing $$;

-- the bunch g leaves the shelf, and one flower of it goes into the book
create or replace function public.flower_dry(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_gift;
begin
  update public.flower_gift z set kept = false where z.id = flower_dry.g and z.to_id = u and z.got_at is not null and z.kept returning z.* into x;
  if x.id is not null then
    perform public.flower_press(u, x.from_id, jsonb_build_object('g', x.id, 'k', x.k, 'v', x.v, 'r', x.r, 'line', coalesce(x.line, ''), 'at', x.given_at));
  end if;
  return public.flower_out(u);
end $$;

-- ---------- who may call what: the same as before, and flower_dry for people who are signed in ----------
do $$ declare f text; begin
  foreach f in array array['public.flower_mid(text)', 'public.flower_press(uuid,uuid,jsonb)', 'public.flower_dry(uuid)'] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop; end $$;
grant execute on function public.flower_dry(uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
