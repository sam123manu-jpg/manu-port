-- Happy, 24 Dec 2026: plan 1 and 2 of the eight parts. Runs after migrate-9.sql. Safe to run twice. Way back: undo-10.sql
-- It deletes nothing and changes no row. New: rename_me() (the name your people see) and a table for the letters to yourself.
begin;
set local lock_timeout = '4s';

-- ---------- 1: "What I call you" also changes the name your people see ----------
-- only your own name. A nickname that a friend gave you is theirs and stays. Without a circle nothing happens
create or replace function public.rename_me(name text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); v text := btrim(coalesce(rename_me.name, ''));
begin
  if u is null then raise exception 'sign in first'; end if;
  if v = '' then return false; end if;
  update public.circle_me m set name = public.cir_name(v) where m.user_id = u;
  return found;
end $$;
revoke all on function public.rename_me(text) from public, anon;
grant execute on function public.rename_me(text) to authenticated;

-- ---------- 2: every letter to yourself has its own place, so long letters never fill the account ----------
create table if not exists public.letters (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id         text not null check (char_length(id) between 1 and 60),
  body       text not null default '' check (char_length(body) <= 4000),
  opens      text not null default 'low' check (opens in ('low', 'date')),
  open_on    date,
  written_at timestamptz not null default now(),
  opened_at  timestamptz,
  done       boolean not null default false,
  gone       boolean not null default false,   -- deleted on one phone: the empty line stays, so another phone does not bring it back
  primary key (user_id, id)
);
alter table public.letters enable row level security;
revoke all on public.letters from public, anon, authenticated;
grant select, insert, update, delete on public.letters to authenticated;
-- 1,000 letters a person, so that nobody can fill the database
create or replace function public.letters_has_room() returns boolean
language sql stable security definer set search_path = '' as $$
  select count(*) < 1000 from public.letters where user_id = (select auth.uid()) $$;
revoke all on function public.letters_has_room() from public, anon;
grant execute on function public.letters_has_room() to authenticated;
drop policy if exists "own letters read" on public.letters;
drop policy if exists "own letters add" on public.letters;
drop policy if exists "own letters change" on public.letters;
drop policy if exists "own letters delete" on public.letters;
create policy "own letters read"   on public.letters for select to authenticated using (user_id = (select auth.uid()));
create policy "own letters add"    on public.letters for insert to authenticated with check (user_id = (select auth.uid()) and (select public.letters_has_room()));
create policy "own letters change" on public.letters for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own letters delete" on public.letters for delete to authenticated using (user_id = (select auth.uid()));
commit;

-- how it looks after (no names, no words)
select (select count(*) from public.circle_me) people, (select count(*) from public.circle_people) pairs, (select count(*) from public.moments) notes,
       (select count(*) from public.user_state) accounts, (select count(*) from public.jar_notes) jar, (select count(*) from public.letters) letters;
