-- Sunday postcard (21 Dec 2026). Everyone reads; only owners (Manu's accounts) post.
create table if not exists public.postcard_owners(user_id uuid primary key);
alter table public.postcard_owners enable row level security;
insert into public.postcard_owners(user_id) values
 ('006dc402-ec18-4474-b574-5760936d2d49'),('c1b3f877-aa8a-4264-b3fd-8235f8985e10') on conflict do nothing;
create table if not exists public.postcards(
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 body text not null check (char_length(body) between 1 and 240),
 photo_path text check (photo_path is null or char_length(photo_path)<200),
 author uuid not null default auth.uid());
alter table public.postcards enable row level security;
drop policy if exists "postcards read" on public.postcards;
create policy "postcards read" on public.postcards for select using (true);
drop policy if exists "postcards owner insert" on public.postcards;
create policy "postcards owner insert" on public.postcards for insert to authenticated
 with check (author=auth.uid() and exists(select 1 from public.postcard_owners o where o.user_id=auth.uid()));
drop policy if exists "postcards owner delete" on public.postcards;
create policy "postcards owner delete" on public.postcards for delete to authenticated
 using (exists(select 1 from public.postcard_owners o where o.user_id=auth.uid()));
create or replace function public.is_postcard_owner() returns boolean language sql stable security definer set search_path=public
 as $$ select exists(select 1 from public.postcard_owners where user_id=auth.uid()) $$;
revoke all on function public.is_postcard_owner() from public;
grant execute on function public.is_postcard_owner() to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('postcards','postcards',true,3000000,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
drop policy if exists "postcards upload owner" on storage.objects;
create policy "postcards upload owner" on storage.objects for insert to authenticated
 with check (bucket_id='postcards' and exists(select 1 from public.postcard_owners o where o.user_id=auth.uid()));
select 'ok' as result;
