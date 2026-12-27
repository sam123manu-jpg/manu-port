-- Happember: gifts that stay (26 Dec 2026). migrate-25. Needs migrate-17, 18, 19 and 24.
-- One new column (flower_gift.opened_at), three new small functions (flower_open, seat_else, seat_who), three functions with one changed line each.
-- No row is deleted or changed. The page of today works with it, and the new page works without it.
-- Safe to run twice. Way back: undo-25.sql
begin;
set local lock_timeout = '4s';
do $$ begin
  if to_regprocedure('public.flower_dry(uuid)') is null or to_regprocedure('public.wait_peek(text)') is null then raise exception 'an earlier migration is missing'; end if;
end $$;

-- the friend has pulled the ribbon: from now on the flowers are theirs. The giver is never told
alter table public.flower_gift add column if not exists opened_at timestamptz;
create or replace function public.flower_open(g uuid) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  update public.flower_gift x set opened_at = now() where x.id = flower_open.g and x.to_id = u and x.opened_at is null;
  return true;
end $$;

-- take it back, as long as nobody has opened it. ok = false: it is with your friend
create or replace function public.flower_back(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); c text; f boolean;
begin
  delete from public.flower_gift x where x.id = g and x.from_id = u and x.got_at is null and x.opened_at is null returning x.code into c;
  f := found;
  if c is not null then update public.circle_invites i set ended_at = now() where i.code = c and i.maker_id = u and i.ended_at is null; end if;
  return public.flower_out(u, jsonb_build_object('ok', f));
end $$;

-- cleared away after 90 days: links that nobody used, and flowers that a friend did not want. What was sent to a friend waits for them
create or replace function public.flower_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  delete from public.flower_gift g where g.got_at is null and (g.to_id is null or g.no_at is not null) and g.given_at < now() - interval '90 days';
  return public.flower_out(u);
end $$;

-- a bunch leaves the shelf. When a seed goes into the seed drawer, the words that came with it go into the flower book
create or replace function public.flower_off(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); x public.flower_gift;
begin
  update public.flower_gift z set kept = false where z.id = flower_off.g and z.to_id = u and z.got_at is not null and z.kept returning z.* into x;
  if x.id is not null and x.v = 'sd' and coalesce(x.line, '') <> '' then
    insert into public.flower_page (owner_id, id, friend_id, m, r, line, at) values (u, x.id, x.from_id, x.k, '', x.line, x.given_at) on conflict do nothing;
  end if;
  return public.flower_out(u);
end $$;

-- "I'm not Rosa": somebody else has the link. They get the giver's link for everybody, and what waits on Rosa's seat stays there
create or replace function public.seat_else(code text) returns text language plpgsql security definer set search_path = '' as $$
declare m uuid;
begin
  select i.maker_id into m from public.circle_invites i where i.code = seat_else.code and i.ended_at is null and i.group_id is null;
  if m is null then return null; end if;
  return public.cir_plain(m);
end $$;

-- a used link in another browser: who sits there already. Only who has the link can ask, and the name stands in the link too
create or replace function public.seat_who(code text) returns text language sql stable security definer set search_path = '' as $$
  select w.name from public.circle_invites i join public.circle_wait w on w.id = i.wait_id where i.code = seat_who.code and i.ended_at is null and w.user_id is not null
$$;

do $$ declare f text; begin
  foreach f in array array['flower_open(uuid)', 'flower_back(uuid)', 'flower_all()', 'flower_off(uuid)', 'seat_else(text)', 'seat_who(text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop; end $$;
grant execute on function public.seat_else(text) to anon;
grant execute on function public.seat_who(text) to anon;
notify pgrst, 'reload schema';
commit;
