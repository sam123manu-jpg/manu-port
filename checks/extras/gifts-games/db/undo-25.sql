-- Way back of migrate-25: the functions of migrate-17 again. The column opened_at stays (nothing reads it then), so no knowledge is lost.
begin;
set local lock_timeout = '4s';
create or replace function public.flower_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  delete from public.flower_gift g where g.got_at is null and g.given_at < now() - interval '90 days';
  return public.flower_out(u);
end $$;
create or replace function public.flower_back(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me(); c text; f boolean;
begin
  delete from public.flower_gift x where x.id = g and x.from_id = u and x.got_at is null returning x.code into c;
  f := found;
  if c is not null then update public.circle_invites i set ended_at = now() where i.code = c and i.maker_id = u and i.ended_at is null; end if;
  return public.flower_out(u, jsonb_build_object('ok', f));
end $$;
create or replace function public.flower_off(g uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := public.flower_me();
begin
  update public.flower_gift x set kept = false where x.id = g and x.to_id = u and x.got_at is not null;
  return public.flower_out(u);
end $$;
drop function if exists public.flower_open(uuid);
drop function if exists public.seat_else(text);
drop function if exists public.seat_who(text);
notify pgrst, 'reload schema';
commit;
