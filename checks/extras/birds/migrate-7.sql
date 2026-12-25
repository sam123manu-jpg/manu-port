-- Happy: paper birds for circle notes + stamps on the Sunday postcard. RAN on the real database 24 Dec 2026, 00:05 UTC.
-- Safe to run twice. Run it BEFORE the new page goes live; the old page keeps working with it.
begin;
-- 1. birds. An old "smile" counts as one bird. last_at moves when somebody holds an old note again on another day
alter table public.moment_reactions add column if not exists birds smallint not null default 1 check (birds between 1 and 7);
alter table public.moment_reactions add column if not exists last_at timestamptz;
update public.moment_reactions set last_at = created_at where last_at is null;
alter table public.moment_reactions alter column last_at set default now();
alter table public.moment_reactions alter column last_at set not null;
create or replace function public.send_birds(note uuid, n int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from public.moments m where m.id = note and m.author_id <> auth.uid() and public.can_read_moment(m)) then
    raise exception 'not your note'; end if;
  insert into public.moment_reactions as r (moment_id, user_id, birds) values (note, auth.uid(), least(greatest(n, 1), 7))
  on conflict (moment_id, user_id) do update set
    birds   = case when r.last_at > now() - interval '20 hours' then greatest(r.birds, excluded.birds) else excluded.birds end,
    last_at = case when r.last_at > now() - interval '20 hours' then r.last_at else now() end;
end $$;
revoke all on function public.send_birds(uuid, int) from public, anon;
grant execute on function public.send_birds(uuid, int) to authenticated;
-- 2. stamps. No name, no account, no time: only which stamp, and a random key that lives on the reader's phone (one new key per postcard)
create table if not exists public.postcard_stamps (
  card  bigint not null references public.postcards(id) on delete cascade,
  k     uuid not null,
  stamp text not null check (stamp in ('bed','rain','tea','walk','sofa','night','else')),
  primary key (card, k));
alter table public.postcard_stamps enable row level security;
revoke all on public.postcard_stamps from anon, authenticated;
create or replace function public.put_stamp(card_id bigint, key uuid, s text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if key is null or not exists (select 1 from public.postcards p where p.id = card_id and p.created_at > now() - interval '9 days') then
    raise exception 'no such postcard'; end if;
  if (select count(*) from public.postcard_stamps t where t.card = card_id) >= 5000 then raise exception 'full'; end if;
  insert into public.postcard_stamps as t (card, k, stamp) values (card_id, key, s)
  on conflict (card, k) do update set stamp = excluded.stamp;
end $$;
create or replace function public.stamp_counts(card_id bigint) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(stamp, n), '{}'::jsonb) from (select stamp, count(*) n from public.postcard_stamps where card = card_id group by stamp) x;
$$;
revoke all on function public.put_stamp(bigint, uuid, text) from public;
revoke all on function public.stamp_counts(bigint) from public;
grant execute on function public.put_stamp(bigint, uuid, text) to anon, authenticated;
grant execute on function public.stamp_counts(bigint) to anon, authenticated;
commit;
notify pgrst, 'reload schema';
select 'ok' as result;
