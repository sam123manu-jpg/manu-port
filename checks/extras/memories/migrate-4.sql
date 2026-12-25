-- Happy, 22 Dec 2026: Smile jar in the account (words, photo, voice, film) + "your Ember" in user_state.
-- Only adds things. Safe to run twice. Each person sees and changes only their own rows and files.

create table if not exists public.user_state (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 64000),
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
drop policy if exists "own state" on public.user_state;
create policy "own state" on public.user_state for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table if not exists public.jar_notes (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id          text not null check (char_length(id) between 1 and 60),
  body        text not null default '' check (char_length(body) <= 280),
  kind        text not null default 'line' check (kind in ('line','photo','voice','video')),
  media_path  text check (char_length(media_path) <= 200),
  src         text check (char_length(src) <= 200),        -- a book the line comes from
  by_name     text check (char_length(by_name) <= 120),
  book        text check (char_length(book) <= 60),
  from_name   text check (char_length(from_name) <= 24),   -- a friend whose From us note was put in the jar
  origin      text check (char_length(origin) <= 60),      -- that note's id, so it goes in once
  happened_at timestamptz,
  close       boolean not null default false,
  tuck_at     timestamptz,
  created_at  timestamptz not null default now(),
  primary key (user_id, id),
  check (media_path is null or split_part(media_path, '/', 1) = user_id::text)
);
alter table public.jar_notes enable row level security;
drop policy if exists "own jar" on public.jar_notes;
create policy "own jar" on public.jar_notes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- private files: <user_id>/<file>. 25 MB a file, 60 MB a person (the free plan holds 1 GB in all).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jar', 'jar', false, 26214400, array['image/jpeg','image/png','image/webp','audio/mp4','audio/mpeg','audio/webm','audio/ogg','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.jar_has_room() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((metadata->>'size')::bigint), 0) < 62914560
  from storage.objects where bucket_id = 'jar' and (storage.foldername(name))[1] = (select auth.uid())::text;
$$;
revoke execute on function public.jar_has_room() from public, anon;
grant execute on function public.jar_has_room() to authenticated;

drop policy if exists "jar add" on storage.objects;
create policy "jar add" on storage.objects for insert to authenticated
  with check (bucket_id = 'jar' and (storage.foldername(name))[1] = (select auth.uid())::text and public.jar_has_room());
drop policy if exists "jar read" on storage.objects;
create policy "jar read" on storage.objects for select to authenticated
  using (bucket_id = 'jar' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "jar delete" on storage.objects;
create policy "jar delete" on storage.objects for delete to authenticated
  using (bucket_id = 'jar' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- delete my own account: everything that belongs to it goes with it (all tables above and From us use "on delete cascade").
-- The app removes the person's own files first, through the storage API.
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = (select auth.uid());
end $$;
revoke execute on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

-- 22 Dec check: a note could point at someone else's file (if its secret path was known) and so open it.
-- Now a note can only carry a file from your own folder in that circle.
drop policy if exists "write own moments" on public.moments;
create policy "write own moments" on public.moments for insert to authenticated
  with check (author_id = (select auth.uid()) and public.is_member(circle_id)
              and (recipient_id is null or exists (select 1 from public.circle_members x where x.circle_id = moments.circle_id and x.user_id = moments.recipient_id))
              and (media_path is null or (split_part(media_path, '/', 1) = circle_id::text and split_part(media_path, '/', 2) = author_id::text)));

-- 22 Dec check: the postcard rule looked in a list that nobody may read, so it refused the owner too. Same rule, asked through the function made for it.
drop policy if exists "postcards owner insert" on public.postcards;
create policy "postcards owner insert" on public.postcards for insert to authenticated with check (author = (select auth.uid()) and public.is_postcard_owner());
drop policy if exists "postcards owner delete" on public.postcards;
create policy "postcards owner delete" on public.postcards for delete to authenticated using (public.is_postcard_owner());
drop policy if exists "postcards upload owner" on storage.objects;
create policy "postcards upload owner" on storage.objects for insert to authenticated with check (bucket_id = 'postcards' and public.is_postcard_owner());

-- check after running: every table must say true, and "someone else's file" must be 0
select c.relname as table_name, c.relrowsecurity as rules_on from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'
union all select 'notes with someone else''s file: ' || count(*), count(*) = 0 from public.moments where media_path is not null and (split_part(media_path, '/', 1) <> circle_id::text or split_part(media_path, '/', 2) <> author_id::text);
