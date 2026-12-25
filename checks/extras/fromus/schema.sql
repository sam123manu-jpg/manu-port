-- Happy "From us": private notes between a small circle (max 6). Run once in Supabase SQL editor.
-- Locked notes: body/media are only readable by the recipient after open_at (date lock) or after they unlock it (mood lock).

create table if not exists public.circles (
  id          uuid primary key default gen_random_uuid(),
  name        text not null default 'Our circle' check (char_length(name) <= 40),
  invite_code text not null unique,
  created_at  timestamptz not null default now()
);

create table if not exists public.circle_members (
  circle_id    uuid not null references public.circles(id) on delete cascade,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 24),
  joined_at    timestamptz not null default now(),
  primary key (circle_id, user_id)
);

create table if not exists public.moments (
  id           uuid primary key default gen_random_uuid(),
  circle_id    uuid not null references public.circles(id) on delete cascade,
  author_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recipient_id uuid references auth.users(id) on delete cascade,          -- null = everyone in the circle
  body         text not null default '' check (char_length(body) <= 200),
  kind         text not null default 'text' check (kind in ('text','photo','voice','video')),
  media_path   text check (media_path is null or char_length(media_path) <= 200),
  link_url     text check (link_url is null or (char_length(link_url) <= 500 and link_url ~ '^https://')),
  lock_kind    text not null default 'none' check (lock_kind in ('none','date','low')),
  open_at      timestamptz,                                                -- for lock_kind = 'date'
  created_at   timestamptz not null default now(),
  check (lock_kind <> 'date' or open_at is not null)
);
create index if not exists moments_circle_created on public.moments (circle_id, created_at desc);

create table if not exists public.moment_reactions (
  moment_id  uuid not null references public.moments(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (moment_id, user_id)
);

-- a mood-locked note opened by its reader
create table if not exists public.moment_unlocks (
  moment_id  uuid not null references public.moments(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (moment_id, user_id)
);

alter table public.circles          enable row level security;
alter table public.circle_members   enable row level security;
alter table public.moments          enable row level security;
alter table public.moment_reactions enable row level security;
alter table public.moment_unlocks   enable row level security;

create or replace function public.is_member(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.circle_members where circle_id = c and user_id = auth.uid());
$$;

create or replace function public.can_read_moment(m public.moments) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_member(m.circle_id)
     and (m.recipient_id is null or m.recipient_id = auth.uid() or m.author_id = auth.uid())
     and (m.author_id = auth.uid()
          or m.lock_kind = 'none'
          or (m.lock_kind = 'date' and m.open_at <= now())
          or (m.lock_kind = 'low' and exists (select 1 from public.moment_unlocks u where u.moment_id = m.id and u.user_id = auth.uid())));
$$;

-- circles: members see their circle (invite code included, so any member can invite)
create policy "member reads circle" on public.circles for select to authenticated using (public.is_member(id));
-- members: see the others in your circle; leave yourself
create policy "member reads members" on public.circle_members for select to authenticated using (public.is_member(circle_id));
create policy "leave circle" on public.circle_members for delete to authenticated using (user_id = (select auth.uid()));
create policy "rename self" on public.circle_members for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- moments: read only when allowed (lock enforced here), write as yourself into your circle, delete your own
create policy "read open moments" on public.moments for select to authenticated using (public.can_read_moment(moments));
create policy "write own moments" on public.moments for insert to authenticated
  with check (author_id = (select auth.uid()) and public.is_member(circle_id)
              and (recipient_id is null or exists (select 1 from public.circle_members x where x.circle_id = moments.circle_id and x.user_id = moments.recipient_id)));
create policy "delete own moments" on public.moments for delete to authenticated using (author_id = (select auth.uid()));
-- reactions: add your own on a note you can read; the author and you can see it
create policy "react" on public.moment_reactions for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.moments m where m.id = moment_id and public.can_read_moment(m)));
create policy "see reactions" on public.moment_reactions for select to authenticated
  using (user_id = (select auth.uid()) or exists (select 1 from public.moments m where m.id = moment_id and m.author_id = (select auth.uid())));
create policy "unreact" on public.moment_reactions for delete to authenticated using (user_id = (select auth.uid()));
-- unlocks: only via the function below
create policy "see own unlocks" on public.moment_unlocks for select to authenticated using (user_id = (select auth.uid()));

-- sealed notes waiting for me: metadata only, never body or media
create or replace function public.sealed_moments() returns table (id uuid, author_name text, lock_kind text, open_at timestamptz, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select m.id, cm.display_name, m.lock_kind, m.open_at, m.created_at
  from public.moments m join public.circle_members cm on cm.circle_id = m.circle_id and cm.user_id = m.author_id
  where public.is_member(m.circle_id) and m.author_id <> auth.uid()
    and (m.recipient_id is null or m.recipient_id = auth.uid())
    and not public.can_read_moment(m)
  order by m.created_at desc limit 20;
$$;

-- open every "when you feel low" note waiting for me (called when the reader taps Heavy or Low)
create or replace function public.unlock_low() returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  insert into public.moment_unlocks (moment_id, user_id)
  select m.id, auth.uid() from public.moments m
  where m.lock_kind = 'low' and public.is_member(m.circle_id) and m.author_id <> auth.uid()
    and (m.recipient_id is null or m.recipient_id = auth.uid())
  on conflict do nothing;
  get diagnostics n = row_count; return n;
end $$;

-- join with the secret code (max 6 members)
create or replace function public.join_circle(code text, name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare c uuid; n integer;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  select id into c from public.circles where invite_code = code;
  if c is null then raise exception 'bad code'; end if;
  if exists (select 1 from public.circle_members where circle_id = c and user_id = auth.uid()) then return c; end if;
  select count(*) into n from public.circle_members where circle_id = c;
  if n >= 6 then raise exception 'circle full'; end if;
  insert into public.circle_members (circle_id, user_id, display_name) values (c, auth.uid(), left(trim(name), 24));
  return c;
end $$;

revoke execute on function public.join_circle(text,text), public.unlock_low(), public.sealed_moments() from public, anon;
grant execute on function public.join_circle(text,text), public.unlock_low(), public.sealed_moments() to authenticated;

-- private media: <circle_id>/<user_id>/<file>, 25 MB, photo/voice/video only
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('moments', 'moments', false, 26214400, array['image/jpeg','image/png','image/webp','audio/mp4','audio/mpeg','audio/webm','audio/ogg','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "member uploads own media" on storage.objects for insert to authenticated
  with check (bucket_id = 'moments' and public.is_member(((storage.foldername(name))[1])::uuid) and (storage.foldername(name))[2] = (select auth.uid())::text);
create policy "member reads media of readable notes" on storage.objects for select to authenticated
  using (bucket_id = 'moments' and exists (select 1 from public.moments m where m.media_path = storage.objects.name and public.can_read_moment(m)));
create policy "delete own media" on storage.objects for delete to authenticated
  using (bucket_id = 'moments' and (storage.foldername(name))[2] = (select auth.uid())::text);

-- the one circle (invite code set by the person who runs this file)
insert into public.circles (name, invite_code) values ('Our circle', 'CODE_PLACEHOLDER') on conflict do nothing;

-- v2 (20 Dec): welcome page shows "2 of 6 joined" + initials to someone holding the invite link
create or replace function public.circle_peek(code text) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('n', count(m.user_id), 'i', coalesce(json_agg(upper(left(m.display_name,1)) order by m.joined_at) filter (where m.user_id is not null), '[]'::json))
  from public.circles c left join public.circle_members m on m.circle_id = c.id
  where c.invite_code = code group by c.id;
$$;
revoke all on function public.circle_peek(text) from public;
grant execute on function public.circle_peek(text) to anon, authenticated;
-- From us v3 (20 Dec): special-day name on a note + start your own circle
alter table public.moments add column if not exists occasion text check (char_length(occasion) <= 40);
drop function if exists public.sealed_moments();
create function public.sealed_moments() returns table (id uuid, author_name text, lock_kind text, open_at timestamptz, created_at timestamptz, occasion text)
language sql stable security definer set search_path = public as $$
  select m.id, cm.display_name, m.lock_kind, m.open_at, m.created_at, m.occasion
  from public.moments m join public.circle_members cm on cm.circle_id = m.circle_id and cm.user_id = m.author_id
  where public.is_member(m.circle_id) and m.author_id <> auth.uid()
    and (m.recipient_id is null or m.recipient_id = auth.uid())
    and not public.can_read_moment(m)
  order by m.created_at desc limit 20;
$$;
create or replace function public.create_circle(name text) returns text
language plpgsql security definer set search_path = public as $$
declare c uuid; code text;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.circle_members where user_id = auth.uid()) then raise exception 'already in a circle'; end if;
  code := substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
  insert into public.circles (name, invite_code) values ('Our circle', code) returning id into c;
  insert into public.circle_members (circle_id, user_id, display_name) values (c, auth.uid(), left(trim(name), 24));
  return code;
end $$;
revoke execute on function public.sealed_moments(), public.create_circle(text) from public, anon;
grant execute on function public.sealed_moments(), public.create_circle(text) to authenticated;
