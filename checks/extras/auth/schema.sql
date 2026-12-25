-- Happy: saves + synced settings. Run once in Supabase SQL editor.
-- Every row belongs to one user (guest or signed in). Row Level Security: a user sees and changes only their own rows.

create table if not exists public.saves (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  slug       text not null check (char_length(slug) between 1 and 80),
  kind       text not null check (kind in ('story','clip','joke','smart','gold','num','simple','film','book')),
  title      text not null check (char_length(title) <= 200),
  created_at timestamptz not null default now(),
  primary key (user_id, slug)
);

create table if not exists public.user_state (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb check (pg_column_size(data) < 64000),
  updated_at timestamptz not null default now()
);

alter table public.saves      enable row level security;
alter table public.user_state enable row level security;

create policy "own saves"  on public.saves      for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own state"  on public.user_state for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Merge guest saves into the signed-in account when a person signs in on a second device.
-- Called by the signed-in user with the guest's saves they still hold locally (never another user's id).
create or replace function public.merge_saves(items jsonb)
returns void language sql security invoker as $$
  insert into public.saves (user_id, slug, kind, title)
  select (select auth.uid()), x->>'slug', x->>'kind', left(x->>'title', 200)
  from jsonb_array_elements(items) x
  on conflict (user_id, slug) do nothing;
$$;
