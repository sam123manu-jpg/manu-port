-- Happy: your circle = your people (24 Dec 2026). NOT RUN on the real database yet: needs Manu's yes.
-- Safe to run twice. Run it BEFORE the new page goes live: the old page keeps working with it.
-- The old tables circles and circle_members stay as they are, so undo-8.sql can bring the old rules back.
-- New tables have no rules for direct reading: everything goes through the functions below.
begin;

-- ---------- tables ----------
create table if not exists public.circle_me (                    -- the name your people see
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 24),
  created_at timestamptz not null default now()
);
create table if not exists public.circle_people (                -- two rows for each pair: what one knows about the other
  owner_id  uuid not null references auth.users(id) on delete cascade,
  person_id uuid not null references auth.users(id) on delete cascade,
  nick      text check (nick is null or char_length(nick) between 1 and 24),
  quiet     boolean not null default false,                      -- their notes stay off Home. They never find out
  own       boolean not null default false,                      -- connected by an invite between these two, not only by a group
  came      boolean not null default false,                      -- the person came to you (you see "Mia joined your circle")
  known     boolean not null default false,                      -- you came to them, wrote to them or sent a bird: their letters may open on a heavy day
  code      text,                                                -- the invite they came with
  wrote_at  timestamptz,
  created_at timestamptz not null default now(),
  primary key (owner_id, person_id),
  check (owner_id <> person_id)
);
create index if not exists circle_people_person on public.circle_people (person_id);
create table if not exists public.circle_blocks (                -- "Remove Anna": an invite made before this moment does not let Anna back in
  owner_id   uuid not null references auth.users(id) on delete cascade,
  person_id  uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner_id, person_id)
);
create table if not exists public.circle_groups (                -- shared = everyone in it knows it and meets each other. Not shared = a list only you see
  id         uuid primary key default gen_random_uuid(),
  maker_id   uuid references auth.users(id) on delete set null,
  name       text not null check (char_length(name) between 1 and 30),
  shared     boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists circle_groups_maker on public.circle_groups (maker_id);
create table if not exists public.circle_group_members (
  group_id   uuid not null references public.circle_groups(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  out_at     timestamptz,                                        -- taken out by the person who made the group
  primary key (group_id, user_id)
);
create index if not exists circle_group_members_user on public.circle_group_members (user_id);
create table if not exists public.circle_invites (
  code       text primary key,
  maker_id   uuid not null references auth.users(id) on delete cascade,
  group_id   uuid references public.circle_groups(id) on delete cascade,
  hello      text not null default '' check (char_length(hello) <= 140),
  created_at timestamptz not null default now(),
  ended_at   timestamptz
);
create index if not exists circle_invites_maker on public.circle_invites (maker_id, created_at desc);
create table if not exists public.moment_to (                    -- who gets a note
  moment_id uuid not null references public.moments(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade,
  opened_at timestamptz,                                         -- never shown to the writer
  hidden    smallint not null default 0,                         -- 1 = the reader removed the note, 2 = the reader removed the person
  primary key (moment_id, user_id)
);
create index if not exists moment_to_user on public.moment_to (user_id);
alter table public.moments alter column circle_id drop not null;
alter table public.moments add column if not exists solo    boolean not null default false;  -- "Only for you"
alter table public.moments add column if not exists waits   boolean not null default false;  -- written when nobody was there: the first person who joins finds it
alter table public.moments add column if not exists welcome boolean not null default false;  -- the first note, it came with an invite. It does not count for the 30 notes a day, and does not stand in Sent
alter table public.moments add column if not exists gone_at timestamptz;                     -- taken back. Really deleted a little later
create index if not exists moments_author on public.moments (author_id, created_at desc);

do $$ declare t text; begin
  foreach t in array array['circle_me','circle_people','circle_blocks','circle_groups','circle_group_members','circle_invites','moment_to'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop; end $$;

-- ---------- small helpers, not callable from outside ----------
create or replace function public.cir_code() returns text language sql volatile set search_path = '' as $$
  select substr(replace(gen_random_uuid()::text, '-', ''), 1, 12) $$;
create or replace function public.cir_name(n text) returns text language sql immutable set search_path = '' as $$
  select coalesce(nullif(left(btrim(regexp_replace(coalesce(n, ''), '\s+', ' ', 'g')), 24), ''), 'A friend') $$;
create or replace function public.cir_linked(a uuid, b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.circle_people p where p.owner_id = a and p.person_id = b) $$;
-- b comes to a
create or replace function public.cir_meet(a uuid, b uuid, is_own boolean, c text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if a = b then return; end if;
  insert into public.circle_people as p (owner_id, person_id, own, came, known, code) values (a, b, is_own, true, false, c), (b, a, is_own, false, is_own, null)
  on conflict (owner_id, person_id) do update set own = p.own or excluded.own, known = p.known or excluded.known;
  -- notes that went away with a removed person come back
  update public.moment_to t set hidden = 0 from public.moments m
   where m.id = t.moment_id and t.hidden = 2 and ((t.user_id = a and m.author_id = b) or (t.user_id = b and m.author_id = a));
end $$;
-- the group was the only reason that these two know each other
create or replace function public.cir_unmeet(a uuid, b uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.circle_people p
   where ((p.owner_id = a and p.person_id = b) or (p.owner_id = b and p.person_id = a)) and not p.own
     and not exists (select 1 from public.circle_group_members x join public.circle_group_members y on y.group_id = x.group_id
                       join public.circle_groups g on g.id = x.group_id
                      where g.shared and x.user_id = a and y.user_id = b and x.out_at is null and y.out_at is null) $$;
-- an invite that works for everybody you have not removed
create or replace function public.cir_plain(u uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  select i.code into c from public.circle_invites i
   where i.maker_id = u and i.group_id is null and i.hello = '' and i.ended_at is null
     and i.created_at > coalesce((select max(b.created_at) from public.circle_blocks b where b.owner_id = u), '-infinity')
   order by i.created_at desc limit 1;
  if c is null then
    c := public.cir_code();
    insert into public.circle_invites (code, maker_id, created_at) values (c, u, clock_timestamp());
  end if;
  return c;
end $$;

-- a person who is not in your circle any more is in none of your lists
create or replace function public.cir_people_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.circle_group_members gm using public.circle_groups g
   where g.id = gm.group_id and not g.shared and g.maker_id = old.owner_id and gm.user_id = old.person_id;
  return null;
end $$;
drop trigger if exists cir_people_gone on public.circle_people;
create trigger cir_people_gone after delete on public.circle_people for each row execute function public.cir_people_gone();
-- the maker of a shared group goes: the person who is in it longest takes care of it. An empty group goes too
create or replace function public.cir_group_care() returns trigger language plpgsql security definer set search_path = '' as $$
declare g public.circle_groups; n uuid;
begin
  select * into g from public.circle_groups x where x.id = old.group_id;
  if g.id is null or not g.shared then return null; end if;
  select gm.user_id into n from public.circle_group_members gm where gm.group_id = g.id and gm.out_at is null order by gm.created_at, gm.user_id limit 1;
  if n is null then delete from public.circle_groups x where x.id = g.id;
  elsif g.maker_id is null or g.maker_id = old.user_id then
    update public.circle_groups x set maker_id = n where x.id = g.id;
    update public.circle_invites i set ended_at = now() where i.group_id = g.id and i.ended_at is null;
  end if;
  return null;
end $$;
drop trigger if exists cir_group_care on public.circle_group_members;
create trigger cir_group_care after delete on public.circle_group_members for each row execute function public.cir_group_care();
create or replace function public.cir_list_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin delete from public.circle_groups g where g.id = new.id and g.maker_id is null and not g.shared; return null; end $$;
drop trigger if exists cir_list_gone on public.circle_groups;
create trigger cir_list_gone after update of maker_id on public.circle_groups for each row when (new.maker_id is null) execute function public.cir_list_gone();

-- about 30 notes a day for one writer. Stops spam, a person never sees it
create or replace function public.cir_note_new() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.author_id = (select auth.uid()) and (select count(*) from public.moments m where m.author_id = new.author_id and not m.welcome and m.created_at > now() - interval '24 hours') >= 30 then
    raise exception 'too many notes today'; end if;
  return new;
end $$;
drop trigger if exists cir_note_new on public.moments;
create trigger cir_note_new before insert on public.moments for each row execute function public.cir_note_new();
-- a note from the page of before today: it names a circle, not people. It goes to the people of that circle who are still connected
create or replace function public.cir_note_old() returns trigger language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if new.circle_id is null then return null; end if;
  insert into public.moment_to (moment_id, user_id)
  select new.id, x.user_id from public.circle_members x
   where x.circle_id = new.circle_id and x.user_id <> new.author_id and (new.recipient_id is null or x.user_id = new.recipient_id) and public.cir_linked(new.author_id, x.user_id)
  on conflict do nothing;
  get diagnostics n = row_count;
  update public.moments m set solo = (n = 1), waits = (n = 0) where m.id = new.id;
  return null;
end $$;
drop trigger if exists cir_note_old on public.moments;
create trigger cir_note_old after insert on public.moments for each row execute function public.cir_note_old();

-- ---------- who can read a note ----------
create or replace function public.can_read_moment(m public.moments) returns boolean
language sql stable security definer set search_path = '' as $$
  select m.gone_at is null and (m.author_id = (select auth.uid())
     or (exists (select 1 from public.moment_to t where t.moment_id = m.id and t.user_id = (select auth.uid()) and t.hidden = 0)
         and (m.lock_kind = 'none'
              or (m.lock_kind = 'date' and m.open_at <= now())
              or (m.lock_kind = 'low' and exists (select 1 from public.moment_unlocks u where u.moment_id = m.id and u.user_id = (select auth.uid())))))) $$;
drop policy if exists "fix own words" on public.moments;
create policy "fix own words" on public.moments for update to authenticated
  using (author_id = (select auth.uid()) and gone_at is null and created_at > now() - interval '3 hours')
  with check (author_id = (select auth.uid()));

-- files of notes: <you>/<note>.<kind>. 25 MB a file, 60 MB a person (the free plan holds 1 GB in all)
create or replace function public.moments_has_room() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(sum((o.metadata->>'size')::bigint), 0) < 62914560 from storage.objects o
   where o.bucket_id = 'moments' and (select auth.uid())::text in (split_part(o.name, '/', 1), split_part(o.name, '/', 2)) $$;
drop policy if exists "member uploads own media" on storage.objects;
create policy "member uploads own media" on storage.objects for insert to authenticated
  with check (bucket_id = 'moments' and public.moments_has_room()
              and (split_part(name, '/', 1) = (select auth.uid())::text
                   or (split_part(name, '/', 2) = (select auth.uid())::text and public.is_member(split_part(name, '/', 1)::uuid))));
drop policy if exists "delete own media" on storage.objects;
create policy "delete own media" on storage.objects for delete to authenticated
  using (bucket_id = 'moments' and (select auth.uid())::text in (split_part(name, '/', 1), split_part(name, '/', 2)));

-- ---------- what the page asks ----------
-- everything about your circle in one answer. People who are gone keep a name under the notes they wrote
create or replace function public.circle_home() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); me public.circle_me;
begin
  if u is null then raise exception 'sign in first'; end if;
  delete from public.moments m where m.author_id = u and m.gone_at < now() - interval '15 minutes';
  select * into me from public.circle_me x where x.user_id = u;
  return jsonb_build_object(
    'me', case when me.user_id is null then null else jsonb_build_object('name', me.name, 'at', me.created_at) end,
    'code', case when me.user_id is null then null else public.cir_plain(u) end,
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', p.person_id, 'name', n.name, 'nick', p.nick, 'quiet', p.quiet, 'at', p.created_at, 'came', p.came, 'own', p.own, 'w', p.wrote_at) order by p.created_at, n.name)
                 from public.circle_people p join public.circle_me n on n.user_id = p.person_id where p.owner_id = u), '[]'::jsonb),
    'groups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'shared', g.shared, 'mine', g.maker_id = u, 'ids', g.ids) order by g.created_at) from (
                 select g.*, (select coalesce(jsonb_agg(gm.user_id order by gm.created_at), '[]'::jsonb) from public.circle_group_members gm
                               where gm.group_id = g.id and gm.out_at is null and gm.user_id <> u and public.cir_linked(u, gm.user_id)) ids
                   from public.circle_groups g where (g.maker_id = u and not g.shared)
                     or (g.shared and exists (select 1 from public.circle_group_members gm where gm.group_id = g.id and gm.user_id = u and gm.out_at is null))) g), '[]'::jsonb),
    'past', coalesce((select jsonb_agg(jsonb_build_object('id', n.user_id, 'name', n.name)) from public.circle_me n where n.user_id <> u and not public.cir_linked(u, n.user_id) and n.user_id in (
                 select m.author_id from public.moment_to t join public.moments m on m.id = t.moment_id where t.user_id = u and t.hidden = 0
                 union select t.user_id from public.moment_to t join public.moments m on m.id = t.moment_id where m.author_id = u)), '[]'::jsonb));
end $$;

-- what a friend sees before joining: your name, the welcome note, the group. Nothing about your other people
create or replace function public.invite_peek(code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid(); i public.circle_invites; g public.circle_groups; s text := 'ok'; o timestamptz;
begin
  select * into i from public.circle_invites x where x.code = invite_peek.code and x.ended_at is null;
  if i.code is null then return jsonb_build_object('state', 'ended'); end if;
  if i.group_id is not null then select * into g from public.circle_groups x where x.id = i.group_id; end if;
  if u is not null then
    if i.maker_id = u then s := 'mine';
    elsif exists (select 1 from public.circle_blocks b where b.owner_id = i.maker_id and b.person_id = u and b.created_at >= i.created_at) then return jsonb_build_object('state', 'ended');
    elsif g.id is null then if exists (select 1 from public.circle_people p where p.owner_id = u and p.person_id = i.maker_id and p.own) then s := 'in'; end if;
    else select gm.out_at into o from public.circle_group_members gm where gm.group_id = g.id and gm.user_id = u;
      if found then if o is null then s := 'in'; elsif o >= i.created_at then return jsonb_build_object('state', 'ended'); end if; end if;
    end if;
  end if;
  if s = 'ok' and (case when g.id is null then (select count(*) from public.circle_people p where p.owner_id = i.maker_id and p.own) >= 150
                        else (select count(*) from public.circle_group_members gm where gm.group_id = g.id and gm.out_at is null) >= 20 end) then s := 'full'; end if;
  return jsonb_build_object('state', s, 'name', (select n.name from public.circle_me n where n.user_id = i.maker_id), 'hello', i.hello, 'group', g.name,
                            'id', case when s = 'in' then i.maker_id end);
end $$;

create or replace function public.join_invite(code text, name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); i public.circle_invites; g public.circle_groups; o timestamptz; m record; had boolean; h uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select * into i from public.circle_invites x where x.code = join_invite.code and x.ended_at is null;
  if i.code is null then raise exception 'bad code'; end if;
  if i.maker_id = u then return jsonb_build_object('state', 'mine'); end if;
  if exists (select 1 from public.circle_blocks b where b.owner_id = i.maker_id and b.person_id = u and b.created_at >= i.created_at) then raise exception 'bad code'; end if;
  insert into public.circle_me (user_id, name) values (u, public.cir_name(join_invite.name)) on conflict (user_id) do nothing;
  -- one at a time, so that a circle can't get too full when two people join in the same second
  perform 1 from public.circle_me x where x.user_id = i.maker_id for update;
  had := public.cir_linked(i.maker_id, u);
  if i.group_id is null then
    if exists (select 1 from public.circle_people p where p.owner_id = u and p.person_id = i.maker_id and p.own) then return jsonb_build_object('state', 'in', 'id', i.maker_id); end if;
    if (select count(*) from public.circle_people p where p.owner_id = i.maker_id and p.own) >= 150
       or (select count(*) from public.circle_people p where p.owner_id = u and p.own) >= 150 then raise exception 'circle full'; end if;
    delete from public.circle_blocks b where (b.owner_id = i.maker_id and b.person_id = u) or (b.owner_id = u and b.person_id = i.maker_id);
    perform public.cir_meet(i.maker_id, u, true, i.code);
  else
    select * into g from public.circle_groups x where x.id = i.group_id for update;
    select gm.out_at into o from public.circle_group_members gm where gm.group_id = g.id and gm.user_id = u;
    if found and o is null then return jsonb_build_object('state', 'in', 'id', i.maker_id, 'group', g.name); end if;
    if o >= i.created_at then raise exception 'bad code'; end if;
    if (select count(*) from public.circle_group_members gm where gm.group_id = g.id and gm.out_at is null) >= 20 then raise exception 'circle full'; end if;
    delete from public.circle_blocks b where (b.owner_id = i.maker_id and b.person_id = u) or (b.owner_id = u and b.person_id = i.maker_id);
    insert into public.circle_group_members as x (group_id, user_id) values (g.id, u) on conflict (group_id, user_id) do update set out_at = null, created_at = now();
    for m in select gm.user_id from public.circle_group_members gm where gm.group_id = g.id and gm.out_at is null and gm.user_id <> u loop
      -- two people who removed each other stay apart, also in one group
      if not exists (select 1 from public.circle_blocks b where (b.owner_id = m.user_id and b.person_id = u) or (b.owner_id = u and b.person_id = m.user_id)) then
        perform public.cir_meet(m.user_id, u, false, i.code); end if;
    end loop;
    update public.circle_people p set known = true where p.owner_id = u and p.person_id = i.maker_id;
  end if;
  -- the welcome note is the first note they find
  if i.hello <> '' and not had then
    insert into public.moments (author_id, body, welcome) values (i.maker_id, i.hello, true) returning id into h;
    insert into public.moment_to (moment_id, user_id) values (h, u);
  end if;
  -- notes from the days when nobody was there yet: the first person who joins finds them
  with w as (update public.moments x set waits = false, solo = true where x.author_id = i.maker_id and x.waits and x.gone_at is null returning x.id)
  insert into public.moment_to (moment_id, user_id) select w.id, u from w on conflict do nothing;
  return jsonb_build_object('state', 'new', 'id', i.maker_id, 'group', g.name, 'hello', h);
end $$;

-- an invite for a friend, or for a family or group (its name makes the group). The same words give the same link again
create or replace function public.make_invite(hello text, grp text default null, name text default null, gid uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c text; g uuid; h text := left(btrim(coalesce(make_invite.hello, '')), 140); t timestamptz; gn text := left(btrim(coalesce(grp, '')), 30);
begin
  if u is null then raise exception 'sign in first'; end if;
  insert into public.circle_me (user_id, name) values (u, public.cir_name(make_invite.name)) on conflict (user_id) do nothing;
  if gid is not null then
    select x.id into g from public.circle_groups x where x.id = gid and x.maker_id = u and x.shared;
    if g is null then raise exception 'not your group'; end if;
  elsif gn <> '' then
    select x.id into g from public.circle_groups x where x.maker_id = u and x.shared and lower(x.name) = lower(gn) limit 1;
    if g is null then
      if (select count(*) from public.circle_groups x where x.maker_id = u) >= 30 then raise exception 'too many groups'; end if;
      insert into public.circle_groups (maker_id, name, shared) values (u, gn, true) returning id into g;
      insert into public.circle_group_members (group_id, user_id) values (g, u);
    end if;
  end if;
  -- older than the last time you removed somebody: that link would not let them back in, so make a new one
  select greatest((select max(b.created_at) from public.circle_blocks b where b.owner_id = u), (select max(gm.out_at) from public.circle_group_members gm where gm.group_id = g)) into t;
  select i.code into c from public.circle_invites i where i.maker_id = u and i.group_id is not distinct from g and i.hello = h and i.ended_at is null and i.created_at > coalesce(t, '-infinity') order by i.created_at desc limit 1;
  if c is null then
    if (select count(*) from public.circle_invites i where i.maker_id = u and i.created_at > now() - interval '24 hours') >= 60 then raise exception 'too many invites today'; end if;
    c := public.cir_code();
    insert into public.circle_invites (code, maker_id, group_id, hello, created_at) values (c, u, g, h, clock_timestamp());
  end if;
  return jsonb_build_object('code', c, 'group', g, 'gname', (select x.name from public.circle_groups x where x.id = g));
end $$;
-- every link you ever sent stops working
create or replace function public.end_invites() returns void
language sql security definer set search_path = '' as $$
  update public.circle_invites i set ended_at = now() where i.maker_id = (select auth.uid()) and i.ended_at is null $$;

-- a note for the people you chose. The same id sent twice arrives once. Answers who gets it
create or replace function public.leave_note(id uuid, to_ids uuid[], body text, kind text default 'text', media_path text default null, link_url text default null,
                                             lock_kind text default 'none', open_at timestamptz default null, occasion text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); r uuid[]; a uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select m.author_id into a from public.moments m where m.id = leave_note.id;
  if a = u then return (select coalesce(jsonb_agg(t.user_id), '[]'::jsonb) from public.moment_to t where t.moment_id = leave_note.id); end if;
  if a is not null then raise exception 'bad id'; end if;
  select array_agg(p.person_id) into r from public.circle_people p where p.owner_id = u and p.person_id = any(to_ids);
  if r is null then raise exception 'nobody'; end if;
  if leave_note.kind = 'video' and cardinality(r) > 10 then raise exception 'film to more than 10'; end if;
  if leave_note.media_path is not null and (split_part(leave_note.media_path, '/', 1) <> u::text or leave_note.kind = 'text') then raise exception 'not your file'; end if;
  if btrim(coalesce(leave_note.body, '')) = '' and leave_note.media_path is null and leave_note.link_url is null then raise exception 'empty'; end if;
  insert into public.moments (id, author_id, body, kind, media_path, link_url, lock_kind, open_at, occasion, solo)
  values (leave_note.id, u, coalesce(leave_note.body, ''), leave_note.kind, leave_note.media_path, leave_note.link_url, leave_note.lock_kind,
          case when leave_note.lock_kind = 'date' then leave_note.open_at end, case when leave_note.lock_kind = 'date' then leave_note.occasion end, cardinality(r) = 1);
  insert into public.moment_to (moment_id, user_id) select leave_note.id, x from unnest(r) x;
  update public.circle_people p set known = true, wrote_at = now() where p.owner_id = u and p.person_id = any(r);
  return to_jsonb(r);
end $$;
-- take a note back (gone for everyone at once), or bring it back in the first 15 minutes
create or replace function public.take_back(note uuid, undo boolean default false) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.moments m set gone_at = case when undo then null else now() end where m.id = note and m.author_id = auth.uid() and (m.gone_at is null) = not undo;
  return found;
end $$;
-- you read these notes. The writer never sees this: it only decides what goes back when you remove a person
create or replace function public.notes_opened(ids uuid[]) returns void
language sql security definer set search_path = '' as $$
  update public.moment_to t set opened_at = now() where t.user_id = (select auth.uid()) and t.moment_id = any(ids) and t.opened_at is null $$;
-- a note you do not want to see any more. Nobody finds out
create or replace function public.drop_note(note uuid, undo boolean default false) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.moment_to t set hidden = case when undo then 0 else 1 end where t.moment_id = note and t.user_id = auth.uid() and t.hidden = case when undo then 1 else 0 end;
  return found;
end $$;

create or replace function public.set_person(person uuid, nick text, quiet boolean) returns void
language sql security definer set search_path = '' as $$
  update public.circle_people p set nick = nullif(left(btrim(coalesce(set_person.nick, '')), 24), ''), quiet = coalesce(set_person.quiet, false)
   where p.owner_id = (select auth.uid()) and p.person_id = person $$;
-- remove a person. No message to them. Your notes that they did not open go back, their notes go away from you.
-- stranger: the link they came with stops working too. Answers which of your files nobody needs any more
create or replace function public.remove_person(person uuid, stranger boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c text; f jsonb; ids uuid[];
begin
  if u is null then raise exception 'sign in first'; end if;
  select p.code into c from public.circle_people p where p.owner_id = u and p.person_id = person;
  if not found then return '[]'::jsonb; end if;
  delete from public.circle_people p where (p.owner_id = u and p.person_id = person) or (p.owner_id = person and p.person_id = u);
  insert into public.circle_blocks as b (owner_id, person_id, created_at) values (u, person, clock_timestamp()) on conflict (owner_id, person_id) do update set created_at = excluded.created_at;
  with d as (delete from public.moment_to t using public.moments m where m.id = t.moment_id and m.author_id = u and t.user_id = person and t.opened_at is null returning t.moment_id)
  select array_agg(d.moment_id) into ids from d;
  with g as (delete from public.moments m where m.id = any(ids) and m.author_id = u and not exists (select 1 from public.moment_to t where t.moment_id = m.id) returning m.media_path)
  select coalesce(jsonb_agg(g.media_path) filter (where g.media_path is not null), '[]'::jsonb) into f from g;
  update public.moment_to t set hidden = 2 from public.moments m where m.id = t.moment_id and m.author_id = person and t.user_id = u and t.hidden = 0;
  if stranger and c is not null then update public.circle_invites i set ended_at = now() where i.code = c and i.maker_id = u and i.ended_at is null; end if;
  return f;
end $$;

-- a list that only you see. The people in it do not know
create or replace function public.save_group(gid uuid, name text, ids uuid[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); g uuid; n text := left(btrim(coalesce(save_group.name, '')), 30);
begin
  if u is null then raise exception 'sign in first'; end if;
  if n = '' then raise exception 'no name'; end if;
  if gid is null then
    if (select count(*) from public.circle_groups x where x.maker_id = u) >= 30 then raise exception 'too many groups'; end if;
    insert into public.circle_groups (maker_id, name) values (u, n) returning id into g;
  else
    update public.circle_groups x set name = n where x.id = gid and x.maker_id = u returning x.id into g;
    if g is null then raise exception 'not your group'; end if;
    if (select x.shared from public.circle_groups x where x.id = g) then return g; end if;
    delete from public.circle_group_members gm where gm.group_id = g and gm.user_id <> all(coalesce(ids, '{}'));
  end if;
  insert into public.circle_group_members (group_id, user_id) select g, p.person_id from public.circle_people p where p.owner_id = u and p.person_id = any(ids) on conflict do nothing;
  return g;
end $$;
-- your own list: it goes, the people stay. A shared group: you leave it, and stay connected to the people you also know outside it
create or replace function public.leave_group(gid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); g public.circle_groups; m record;
begin
  select * into g from public.circle_groups x where x.id = gid;
  if g.id is null then return; end if;
  if not g.shared then delete from public.circle_groups x where x.id = gid and x.maker_id = u; return; end if;
  delete from public.circle_group_members gm where gm.group_id = gid and gm.user_id = u and gm.out_at is null;
  if not found then return; end if;
  for m in select gm.user_id from public.circle_group_members gm where gm.group_id = gid and gm.out_at is null loop perform public.cir_unmeet(u, m.user_id); end loop;
end $$;
-- only the person who made the shared group can take somebody out
create or replace function public.take_out(gid uuid, person uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); m record;
begin
  if person = u or not exists (select 1 from public.circle_groups x where x.id = gid and x.maker_id = u and x.shared) then raise exception 'not your group'; end if;
  update public.circle_group_members gm set out_at = clock_timestamp() where gm.group_id = gid and gm.user_id = person and gm.out_at is null;
  if not found then return; end if;
  for m in select gm.user_id from public.circle_group_members gm where gm.group_id = gid and gm.out_at is null loop perform public.cir_unmeet(person, m.user_id); end loop;
end $$;

-- the notes you can read, newest first. It starts from your own notes, so it stays quick when Happy has many people
-- since: when you could first read it (written, or opened: its day came, or a heavy day opened it)
create or replace function public.my_notes(lim int default 60) returns table (id uuid, author_id uuid, body text, kind text, media_path text, link_url text, lock_kind text, open_at timestamptz,
                                                                              created_at timestamptz, occasion text, by_name text, solo boolean, since timestamptz)
language sql stable security definer set search_path = '' as $$
  select * from (
    select m.id, m.author_id, m.body, m.kind, m.media_path, m.link_url, m.lock_kind, m.open_at, m.created_at, m.occasion, m.by_name, m.solo,
           case m.lock_kind when 'date' then m.open_at when 'low' then x.created_at else m.created_at end as since
      from public.moment_to t join public.moments m on m.id = t.moment_id
      left join public.moment_unlocks x on x.moment_id = m.id and x.user_id = t.user_id
     where t.user_id = (select auth.uid()) and t.hidden = 0 and m.gone_at is null
       and (m.lock_kind = 'none' or (m.lock_kind = 'date' and m.open_at <= now()) or (m.lock_kind = 'low' and x.created_at is not null))) q
  order by q.since desc limit least(greatest(coalesce(lim, 60), 1), 200) $$;

-- ---------- letters for a heavy day ----------
drop function if exists public.sealed_moments();
create function public.sealed_moments() returns table (id uuid, author_name text, lock_kind text, open_at timestamptz, created_at timestamptz, occasion text, author_id uuid, solo boolean)
language sql stable security definer set search_path = '' as $$
  select m.id, coalesce(p.nick, n.name, m.by_name, 'A friend'), m.lock_kind, m.open_at, m.created_at, m.occasion, m.author_id, m.solo
  from public.moment_to t join public.moments m on m.id = t.moment_id
    left join public.circle_people p on p.owner_id = t.user_id and p.person_id = m.author_id
    left join public.circle_me n on n.user_id = m.author_id
  where t.user_id = (select auth.uid()) and t.hidden = 0 and m.gone_at is null and not public.can_read_moment(m)
  order by m.created_at desc limit 60 $$;
-- a heavy day opens one letter: the oldest one from somebody you know. The others wait for another day
create or replace function public.unlock_low() returns integer
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n integer;
begin
  if u is null or exists (select 1 from public.moment_unlocks x where x.user_id = u and x.created_at > now() - interval '16 hours') then return 0; end if;
  insert into public.moment_unlocks (moment_id, user_id)
  select m.id, u from public.moment_to t join public.moments m on m.id = t.moment_id
    left join public.circle_people p on p.owner_id = u and p.person_id = m.author_id
   where t.user_id = u and t.hidden = 0 and m.gone_at is null and m.lock_kind = 'low' and coalesce(p.known, true)
     and not exists (select 1 from public.moment_unlocks x where x.moment_id = m.id and x.user_id = u)
   order by m.created_at limit 1
  on conflict do nothing;
  get diagnostics n = row_count; return n;
end $$;
-- you tap a letter and open it yourself: always possible
create or replace function public.open_letter(note uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.moment_unlocks (moment_id, user_id)
  select m.id, t.user_id from public.moment_to t join public.moments m on m.id = t.moment_id
   where m.id = note and t.user_id = auth.uid() and t.hidden = 0 and m.gone_at is null and m.lock_kind = 'low' on conflict do nothing;
  return found;
end $$;
create or replace function public.send_birds(note uuid, n int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from public.moments m where m.id = note and m.author_id <> auth.uid() and public.can_read_moment(m)) then
    raise exception 'not your note'; end if;
  insert into public.moment_reactions as r (moment_id, user_id, birds) values (note, auth.uid(), least(greatest(n, 1), 7))
  on conflict (moment_id, user_id) do update set
    birds   = case when r.last_at > now() - interval '20 hours' then greatest(r.birds, excluded.birds) else excluded.birds end,
    last_at = case when r.last_at > now() - interval '20 hours' then r.last_at else now() end;
  update public.circle_people p set known = true from public.moments m where m.id = note and p.owner_id = auth.uid() and p.person_id = m.author_id and not p.known;
end $$;
-- the writer sees whom a note went to. A reader sees only that it is for them
grant select (moment_id, user_id) on public.moment_to to authenticated;
create or replace function public.cir_wrote(note uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.moments m where m.id = note and m.author_id = (select auth.uid())) $$;
drop policy if exists "who gets my note" on public.moment_to;
create policy "who gets my note" on public.moment_to for select to authenticated using (public.cir_wrote(moment_id));

-- ---------- the page of before today, until every phone has the new one ----------
create or replace function public.circle_peek(code text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('n', case when i.group_id is null then 1 else least(5, (select count(*) from public.circle_group_members gm where gm.group_id = i.group_id and gm.out_at is null)) end,
                           'i', json_build_array(upper(left(n.name, 1))))
  from public.circle_invites i join public.circle_me n on n.user_id = i.maker_id where i.code = circle_peek.code and i.ended_at is null $$;
create or replace function public.join_circle(code text, name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare c uuid;
begin
  perform public.join_invite(join_circle.code, join_circle.name);
  select x.id into c from public.circles x where x.invite_code = join_circle.code;
  if c is null then return auth.uid(); end if;
  insert into public.circle_members (circle_id, user_id, display_name) values (c, auth.uid(), public.cir_name(join_circle.name)) on conflict do nothing;
  return c;
end $$;
create or replace function public.create_circle(name text) returns text
language plpgsql security definer set search_path = '' as $$
declare c uuid; k text;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.circle_members m where m.user_id = auth.uid()) then raise exception 'already in a circle'; end if;
  insert into public.circle_me (user_id, name) values (auth.uid(), public.cir_name(create_circle.name)) on conflict (user_id) do nothing;
  k := public.cir_plain(auth.uid());
  insert into public.circles (name, invite_code) values ('Our circle', k) on conflict (invite_code) do update set name = excluded.name returning id into c;
  insert into public.circle_members (circle_id, user_id, display_name) values (c, auth.uid(), public.cir_name(create_circle.name)) on conflict do nothing;
  return k;
end $$;
create or replace function public.leave_circle(take boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c uuid; n text;
begin
  select m.circle_id, m.display_name into c, n from public.circle_members m where m.user_id = u limit 1;
  if c is null then return; end if;
  if take then update public.moments m set gone_at = now() where m.circle_id = c and m.author_id = u; end if;
  delete from public.circle_people p using public.circle_members x where x.circle_id = c and ((p.owner_id = u and p.person_id = x.user_id) or (p.person_id = u and p.owner_id = x.user_id));
  delete from public.circle_members m where m.circle_id = c and m.user_id = u;
end $$;

-- ---------- who may call what ----------
do $$ declare f record; begin
  for f in select p.oid::regprocedure as s, p.proname as n from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in
    ('cir_code','cir_name','cir_linked','cir_meet','cir_unmeet','cir_plain','cir_people_gone','cir_group_care','cir_list_gone','cir_note_new','cir_note_old','cir_wrote',
     'moments_has_room','circle_home','invite_peek','join_invite','make_invite','end_invites','leave_note','take_back','notes_opened','drop_note','set_person','remove_person',
     'save_group','leave_group','take_out','my_notes','sealed_moments','unlock_low','open_letter','send_birds','circle_peek','join_circle','create_circle','leave_circle') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n not like 'cir\_%' or f.n = 'cir_wrote' then execute format('grant execute on function %s to authenticated', f.s); end if;
    if f.n in ('invite_peek','circle_peek') then execute format('grant execute on function %s to anon', f.s); end if;
  end loop; end $$;

-- ---------- today's people and notes move over (only the first time) ----------
do $$ begin
  if exists (select 1 from public.circle_me) then return; end if;
  insert into public.circle_me (user_id, name, created_at)
    select distinct on (m.user_id) m.user_id, public.cir_name(m.display_name), m.joined_at from public.circle_members m order by m.user_id, m.joined_at;
  -- everyone who is in one circle today stays connected to everyone in it
  insert into public.circle_people (owner_id, person_id, own, came, known, code, created_at)
    select a.user_id, b.user_id, true, b.joined_at > a.joined_at, true, case when b.joined_at > a.joined_at then c.invite_code end, greatest(a.joined_at, b.joined_at)
      from public.circle_members a join public.circle_members b on b.circle_id = a.circle_id and b.user_id <> a.user_id join public.circles c on c.id = a.circle_id
    on conflict do nothing;
  -- three or more people in one circle: that is a group where everybody meets everybody
  insert into public.circle_groups (id, maker_id, name, shared, created_at)
    select c.id, (select m.user_id from public.circle_members m where m.circle_id = c.id order by m.joined_at, m.user_id limit 1), 'Our circle', true, c.created_at
      from public.circles c where (select count(*) from public.circle_members m where m.circle_id = c.id) > 2;
  insert into public.circle_group_members (group_id, user_id, created_at)
    select m.circle_id, m.user_id, m.joined_at from public.circle_members m join public.circle_groups g on g.id = m.circle_id;
  -- links that people sent before today still work
  insert into public.circle_invites (code, maker_id, group_id, created_at)
    select c.invite_code, (select m.user_id from public.circle_members m where m.circle_id = c.id order by m.joined_at, m.user_id limit 1), (select g.id from public.circle_groups g where g.id = c.id), c.created_at
      from public.circles c where exists (select 1 from public.circle_members m where m.circle_id = c.id);
  -- each note goes to exactly the people who can read it today
  insert into public.moment_to (moment_id, user_id, opened_at)
    select n.id, m.user_id, case when n.lock_kind = 'none' or (n.lock_kind = 'date' and n.open_at <= now()) or exists (select 1 from public.moment_unlocks x where x.moment_id = n.id and x.user_id = m.user_id) then n.created_at end
      from public.moments n join public.circle_members m on m.circle_id = n.circle_id and m.user_id <> n.author_id and (n.recipient_id is null or n.recipient_id = m.user_id)
    on conflict do nothing;
  update public.moments n set solo = (x.k = 1), waits = (x.k = 0 and exists (select 1 from public.circle_members m where m.user_id = n.author_id and m.circle_id = n.circle_id))
    from (select n2.id, (select count(*) from public.moment_to t where t.moment_id = n2.id) k from public.moments n2) x where x.id = n.id;
end $$;
commit;
notify pgrst, 'reload schema';
-- check after running: every line must say 0
select 'people without a name' as what, count(*) from public.circle_members m where not exists (select 1 from public.circle_me x where x.user_id = m.user_id)
union all select 'pairs that got lost', count(*) from public.circle_members a join public.circle_members b on b.circle_id = a.circle_id and b.user_id <> a.user_id where not exists (select 1 from public.circle_people p where p.owner_id = a.user_id and p.person_id = b.user_id)
union all select 'readers who lost a note', count(*) from public.moments n join public.circle_members m on m.circle_id = n.circle_id and m.user_id <> n.author_id and (n.recipient_id is null or n.recipient_id = m.user_id) where not exists (select 1 from public.moment_to t where t.moment_id = n.id and t.user_id = m.user_id)
union all select 'readers who got a note that was not for them', count(*) from public.moment_to t join public.moments n on n.id = t.moment_id where n.circle_id is not null and not exists (select 1 from public.circle_members m where m.circle_id = n.circle_id and m.user_id = t.user_id)
union all select 'tables without rules', count(*) from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and not c.relrowsecurity;
