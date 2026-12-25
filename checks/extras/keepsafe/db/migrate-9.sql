-- Happy, 24 Dec 2026: nothing gets lost (faults 13, 16 and 17 of the launch list). Runs after migrate-8.sql. Safe to run twice. Way back: undo-9.sql
-- It deletes nothing. It changes two functions, adds one, makes two size limits larger, and marks people who came by a group link as own people of the one who sent it.
begin;
set local lock_timeout = '4s';

-- stop when the live functions are not the ones this was written for
do $$ declare t text; begin
  select md5(btrim(regexp_replace(p.prosrc, '\s+', ' ', 'g'))) into t from pg_proc p where p.oid = 'public.circle_home()'::regprocedure;
  if t not in ('37ea0160f9299f2b0e2ee8662120e949', '9e503915892dfe372950c36dc8d820cb') then raise exception 'circle_home is not the one from migrate-8: %', t; end if;
  select md5(btrim(regexp_replace(p.prosrc, '\s+', ' ', 'g'))) into t from pg_proc p where p.oid = 'public.join_invite(text,text)'::regprocedure;
  if t not in ('21e911e4a48b5d1acb76de15f4a67815', '88ce520ac013a1ff58cb60b10415023b', 'a77b344132201b6d747410a798672f86') then raise exception 'join_invite is not the one from migrate-8: %', t; end if;
end $$;

-- ---------- 13: room for real letters ----------
do $$ declare c record; begin
  for c in select conrelid::regclass t, conname from pg_constraint where contype = 'c' and conrelid = 'public.user_state'::regclass and pg_get_constraintdef(oid) like '%pg_column_size(data)%'
           union all select conrelid::regclass, conname from pg_constraint where contype = 'c' and conrelid = 'public.jar_notes'::regclass and pg_get_constraintdef(oid) like '%char_length(body)%' loop
    execute format('alter table %s drop constraint %I', c.t, c.conname);
  end loop; end $$;
alter table public.user_state add constraint user_state_data_check check (pg_column_size(data) < 400000);
alter table public.jar_notes  add constraint jar_notes_body_check  check (char_length(body) <= 1000);

-- ---------- 16: the letter of a friend you invited opens on a heavy day ----------
-- the page tells: you saw that they joined, and you did not say "I don't know this person". Only for people who came with your own link
create or replace function public.people_ok(ids uuid[]) returns integer
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n integer;
begin
  if u is null then raise exception 'sign in first'; end if;
  update public.circle_people p set known = true where p.owner_id = u and p.person_id = any(ids) and p.own and not p.known;
  get diagnostics n = row_count; return n;
end $$;
revoke all on function public.people_ok(uuid[]) from public, anon;
grant execute on function public.people_ok(uuid[]) to authenticated;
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
    'people', coalesce((select jsonb_agg(jsonb_build_object('id', p.person_id, 'name', n.name, 'nick', p.nick, 'quiet', p.quiet, 'at', p.created_at, 'came', p.came, 'own', p.own, 'w', p.wrote_at, 'known', p.known) order by p.created_at, n.name)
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

-- ---------- 17: your own people stay when you leave a group, or take somebody out ----------
create or replace function public.join_invite(code text, name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); i public.circle_invites; g public.circle_groups; o timestamptz; m record; had boolean; h uuid; mine boolean;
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
        -- who comes with your link is your own person, also when the link is for a group. So they stay when the group goes (not above 150 own people)
        mine := m.user_id = i.maker_id and (select count(*) from public.circle_people p where p.owner_id = i.maker_id and p.own) < 150
                                       and (select count(*) from public.circle_people p where p.owner_id = u and p.own) < 150;
        perform public.cir_meet(m.user_id, u, mine, i.code); end if;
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
-- the people who came by a group link before today
do $$ declare r record; begin
  for r in select p.owner_id a, p.person_id b from public.circle_people p join public.circle_invites i on i.code = p.code and i.maker_id = p.owner_id
            where i.group_id is not null and not p.own order by p.created_at loop
    if (select count(*) from public.circle_people p where p.owner_id = r.a and p.own) < 150 and (select count(*) from public.circle_people p where p.owner_id = r.b and p.own) < 150 then
      update public.circle_people p set own = true where (p.owner_id = r.a and p.person_id = r.b) or (p.owner_id = r.b and p.person_id = r.a);
    end if;
  end loop; end $$;
commit;

-- how it looks after (no names, no words)
select (select count(*) from public.circle_me) people, (select count(*) from public.circle_people) pairs, (select count(*) from public.circle_people where own) own, (select count(*) from public.circle_people where known) known,
       (select count(*) from public.moments) notes, (select count(*) from public.moment_to) copies, (select count(*) from public.user_state) accounts, (select count(*) from public.jar_notes) jar;
