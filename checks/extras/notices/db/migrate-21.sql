-- migrate-21: a notice on the phone when the app is closed. Needs 11, 15, 17 and 18.
-- Nothing is written for somebody who did not say "Yes, tell me". No trigger can stop what it watches: every fault is swallowed.
-- The way back: undo-21.sql. Test: testn.js
begin;

-- what a person wants to hear. Off means off: the row stays, so the app never asks again
create table public.push_me (
  user_id uuid primary key references auth.users(id) on delete cascade,
  gifts boolean not null default true,
  games boolean not null default true,
  quiet boolean not null default true,
  tz text not null default 'UTC' check (char_length(tz) <= 64),
  lang text not null default 'en' check (lang ~ '^[a-z]{2}$'),
  at timestamptz not null default now()
);
-- the phones and computers that said yes
create table public.push_on (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null unique check (url ~ '^https://' and char_length(url) <= 1000),
  p256 text not null check (char_length(p256) between 80 and 100),
  auth text not null check (char_length(auth) between 16 and 40),
  made_at timestamptz not null default now(),
  ok_at timestamptz
);
create index push_on_user on public.push_on (user_id);
-- what still has to be told. No words of anybody: only who, what kind, and which thing
create table public.push_news (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  from_id uuid references auth.users(id) on delete cascade,
  kind text not null,
  ref uuid not null,
  due timestamptz not null,
  at timestamptz not null default now(),
  unique (user_id, kind, ref)
);
create index push_news_due on public.push_news (due);
-- the sender proves itself with a key. Only its fingerprint is kept
create table public.push_key (fp text primary key);
alter table public.push_me enable row level security;
alter table public.push_on enable row level security;
alter table public.push_news enable row level security;
alter table public.push_key enable row level security;
revoke all on public.push_me, public.push_on, public.push_news, public.push_key from anon, authenticated;

-- one more thing to tell. Things of one friend within 45 seconds become one notice
create function public.push_add(u uuid, f uuid, kind text, ref uuid, wait interval default '45 seconds', later timestamptz default null) returns void
language plpgsql security definer set search_path to '' as $f$
#variable_conflict use_column
begin
  if u is null or u = f or not exists (select 1 from public.push_on o where o.user_id = u) then return; end if;
  if f is not null and exists (select 1 from public.circle_people p where p.owner_id = u and p.person_id = f and p.quiet) then return; end if;
  insert into public.push_news (user_id, from_id, kind, ref, due) values (u, f, push_add.kind, push_add.ref, greatest(now() + push_add.wait, coalesce(push_add.later, now())))
    on conflict (user_id, kind, ref) do update set due = excluded.due, from_id = excluded.from_id, at = now();
exception when others then return;
end $f$;

create function public.push_see() returns trigger language plpgsql security definer set search_path to '' as $f$
declare r record; me uuid := auth.uid();
begin
  if tg_table_name = 'flower_gift' then
    if new.to_id is not null then perform public.push_add(new.to_id, new.from_id, case when new.v = 'sd' then 'seed' else 'gift' end, new.id); end if;
  elsif tg_table_name = 'moment_to' then
    select m.author_id, m.lock_kind, m.open_at, m.welcome into r from public.moments m where m.id = new.moment_id;
    -- a note for a heavy day stays a surprise, and the welcome note is found while joining
    if r.author_id is not null and not r.welcome and r.lock_kind <> 'low' then perform public.push_add(new.user_id, r.author_id, 'note', new.moment_id, '45 seconds', case when r.lock_kind = 'date' then r.open_at end); end if;
  elsif tg_table_name = 'play_seat' then
    if new.user_id is not null then select p.maker_id into r from public.play p where p.id = new.play_id; if new.joined_at is null then perform public.push_add(new.user_id, r.maker_id, 'play', new.play_id); end if; end if;
  elsif tg_table_name = 'draw_seat' then
    if new.user_id is not null then select p.maker_id, p.kind into r from public.draw_game p where p.id = new.game_id; if new.joined_at is null then perform public.push_add(new.user_id, r.maker_id, case when r.kind = 'guess' then 'guess' else 'draw' end, new.game_id); end if; end if;
  elsif tg_table_name = 'play_part' then
    -- one notice for a visit: ten minutes after the last piece
    if me is not null and new.laid > old.laid then
      for r in select s.user_id from public.play_seat s join public.play p on p.id = s.play_id where s.play_id = new.play_id and s.user_id is not null and s.user_id <> me and s.left_at is null and p.done_at is null loop
        perform public.push_add(r.user_id, me, 'laid', new.play_id, '10 minutes'); end loop; end if;
  elsif tg_table_name = 'play' then
    if new.done_at is not null and old.done_at is null then
      for r in select s.user_id from public.play_seat s where s.play_id = new.id and s.user_id is not null and s.left_at is null and s.user_id is distinct from me loop
        delete from public.push_news n where n.user_id = r.user_id and n.kind = 'laid' and n.ref = new.id;
        perform public.push_add(r.user_id, coalesce(me, new.maker_id), 'played', new.id); end loop; end if;
  elsif tg_table_name = 'draw_game' then
    if new.done_at is not null and old.done_at is null and new.kind <> 'guess' then
      for r in select s.user_id from public.draw_seat s where s.game_id = new.id and s.user_id is not null and s.left_at is null and s.user_id is distinct from me loop
        perform public.push_add(r.user_id, coalesce(me, new.maker_id), 'drawn', new.id); end loop; end if;
  elsif tg_table_name = 'draw_guess' then
    if new.right_at is not null and old.right_at is null then
      select p.maker_id, s.user_id into r from public.draw_game p join public.draw_seat s on s.game_id = p.id and s.seat = new.seat where p.id = new.game_id;
      perform public.push_add(r.maker_id, r.user_id, 'knows', new.game_id); end if;
  elsif tg_table_name = 'circle_wait' then
    if new.user_id is not null and old.user_id is null then perform public.push_add(new.maker_id, new.user_id, 'here', new.id); end if;
  end if;
  return null;
exception when others then return null;
end $f$;
create trigger push_see after insert on public.flower_gift for each row execute function public.push_see();
create trigger push_see after insert on public.moment_to for each row execute function public.push_see();
create trigger push_see after insert on public.play_seat for each row execute function public.push_see();
create trigger push_see after insert on public.draw_seat for each row execute function public.push_see();
create trigger push_see after update of laid on public.play_part for each row execute function public.push_see();
create trigger push_see after update of done_at on public.play for each row execute function public.push_see();
create trigger push_see after update of done_at on public.draw_game for each row execute function public.push_see();
create trigger push_see after update of right_at on public.draw_guess for each row execute function public.push_see();
create trigger push_see after update of user_id on public.circle_wait for each row execute function public.push_see();

-- "Yes, tell me" on this phone
create function public.push_yes(url text, p256 text, auth text, tz text, lang text) returns jsonb
language plpgsql security definer set search_path to '' as $f$
#variable_conflict use_column
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sign in first'; end if;
  insert into public.push_me as m (user_id, tz, lang) values (u, coalesce((select z.name from pg_catalog.pg_timezone_names z where z.name = push_yes.tz limit 1), 'UTC'), push_yes.lang)
    on conflict (user_id) do update set tz = excluded.tz, lang = excluded.lang, at = now(),
      gifts = m.gifts or not (m.gifts or m.games), games = m.games or not (m.gifts or m.games);   -- both were off: this yes turns them on again
  insert into public.push_on (user_id, url, p256, auth) values (u, push_yes.url, push_yes.p256, push_yes.auth)
    on conflict (url) do update set user_id = excluded.user_id, p256 = excluded.p256, auth = excluded.auth, made_at = now();
  delete from public.push_on o where o.user_id = u and o.id not in (select q.id from public.push_on q where q.user_id = u order by q.made_at desc limit 8);
  return public.push_all();
end $f$;
-- what is on. Opening the app also means: you see the news yourself, so nothing old is told any more
create function public.push_all(seen boolean default false) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sign in first'; end if;
  if push_all.seen then delete from public.push_news n where n.user_id = u and n.due < now() + interval '15 minutes'; end if;
  return coalesce((select jsonb_build_object('gifts', m.gifts, 'games', m.games, 'quiet', m.quiet, 'phones', (select count(*) from public.push_on o where o.user_id = u)) from public.push_me m where m.user_id = u), '{}'::jsonb);
end $f$;
create function public.push_set(gifts boolean, games boolean, quiet boolean, tz text default null, lang text default null) returns jsonb
language plpgsql security definer set search_path to '' as $f$
#variable_conflict use_column
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sign in first'; end if;
  insert into public.push_me as m (user_id, gifts, games, quiet) values (u, push_set.gifts, push_set.games, push_set.quiet)
    on conflict (user_id) do update set gifts = excluded.gifts, games = excluded.games, quiet = excluded.quiet, at = now(),
      tz = coalesce((select z.name from pg_catalog.pg_timezone_names z where z.name = push_set.tz limit 1), m.tz), lang = coalesce(push_set.lang, m.lang);
  return public.push_all();
end $f$;
-- this phone no longer (sign out)
create function public.push_no(url text) returns void language sql security definer set search_path to '' as $f$
  delete from public.push_on o where o.url = push_no.url and o.user_id = auth.uid() $f$;

create function public.push_ok(k text) returns boolean language sql stable security definer set search_path to '' as $f$
  select exists (select 1 from public.push_key x where x.fp = encode(sha256(convert_to(push_ok.k, 'UTF8')), 'hex')) $f$;
-- for the sender: what is due now, one line for each friend. It is taken out at once, so nobody hears a thing twice
create function public.push_due(k text, most integer default 12) returns jsonb
language plpgsql security definer set search_path to '' as $f$
declare o jsonb;
begin
  if not public.push_ok(k) then raise exception 'no'; end if;
  delete from public.push_news n where n.at < now() - interval '3 days' and n.due < now() - interval '3 days';
  with me as (
    select m.*, extract(hour from now() at time zone m.tz) h from public.push_me m where exists (select 1 from public.push_news n where n.user_id = m.user_id and n.due <= now())
  ), pairs as (
    select n.user_id, n.from_id, min(n.due) d from public.push_news n join me on me.user_id = n.user_id
     where n.due <= now() and not (me.quiet and (me.h >= 22 or me.h < 8))
     group by n.user_id, n.from_id order by min(n.due) limit least(greatest(push_due.most, 1), 40)
  ), gone as (
    delete from public.push_news n using pairs p where n.user_id = p.user_id and n.from_id is not distinct from p.from_id and n.due <= now() returning n.*
  ), keep as (
    select g.* from gone g join me on me.user_id = g.user_id
     where case when g.kind in ('gift', 'seed', 'note', 'here') then me.gifts else me.games end
       and (g.from_id is null or public.cir_linked(g.user_id, g.from_id))
  )
  select coalesce(jsonb_agg(j), '[]'::jsonb) into o from (
    select jsonb_build_object('user', q.user_id, 'lang', me.lang, 'from', left(coalesce((select nullif(p.nick, '') from public.circle_people p where p.owner_id = q.user_id and p.person_id = q.from_id), (select c.name from public.circle_me c where c.user_id = q.from_id), ''), 24),
      'fid', q.from_id, 'kinds', jsonb_agg(distinct q.kind), 'n', count(*), 'ref', (array_agg(q.ref order by q.at desc))[1],
      'to', (select jsonb_agg(jsonb_build_object('url', s.url, 'p256', s.p256, 'auth', s.auth)) from public.push_on s where s.user_id = q.user_id)) j
    from keep q join me on me.user_id = q.user_id group by q.user_id, me.lang, q.from_id) z where j -> 'to' <> 'null'::jsonb;
  return o;
end $f$;
-- for the sender: these addresses do not exist any more
create function public.push_gone(k text, ends text[]) returns integer
language plpgsql security definer set search_path to '' as $f$
declare n integer;
begin
  if not public.push_ok(k) then raise exception 'no'; end if;
  delete from public.push_on o where o.url = any (push_gone.ends); get diagnostics n = row_count; return n;
end $f$;

revoke all on function public.push_add(uuid, uuid, text, uuid, interval, timestamptz), public.push_see(), public.push_ok(text), public.push_yes(text, text, text, text, text), public.push_all(boolean), public.push_set(boolean, boolean, boolean, text, text), public.push_no(text), public.push_due(text, integer), public.push_gone(text, text[]) from public, anon, authenticated;
grant execute on function public.push_yes(text, text, text, text, text), public.push_all(boolean), public.push_set(boolean, boolean, boolean, text, text), public.push_no(text) to authenticated;
grant execute on function public.push_due(text, integer), public.push_gone(text, text[]) to anon;
notify pgrst, 'reload schema';
commit;
