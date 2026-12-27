-- Happember: sharing (27 Dec 2026). Somebody who played sends a drawing on: just the picture, or as a round to guess. Whoever gets the link can hang it in the own cabin, also without an account,
-- and can ask the artist (or the sender) to be friends. The artist is not asked before, but sees it, can take the drawing back everywhere, and can say that nobody may ask.
-- One part for every game: a game makes its link with art_new, from a function of its own. Drawings use art_share, Hide Ember has its own (change 30 and later).
-- Runs after migrate-27.sql. Safe to run twice. Way back: undo-31.sql. The page of before keeps working: nothing old is changed.
begin;
set local lock_timeout = '4s';

-- may people who got something of mine ask to be friends, and is my name on it? One answer for both
alter table public.circle_me add column if not exists asks boolean not null default true;

create table if not exists public.art_link (                      -- one row for each link that somebody sent
  id       uuid primary key default gen_random_uuid(),
  code     text not null unique default public.cir_code(),
  game     text not null check (game ~ '^[a-z]{2,12}$'),
  ref      uuid not null,                                         -- the round of that game
  by_user  uuid not null references auth.users(id) on delete cascade,
  art_user uuid references auth.users(id) on delete cascade,      -- whose work it is. Empty = the sender's own
  play     boolean not null default false,                        -- a round to play, or only to look at
  open     jsonb not null default '{}',                           -- what everybody with the link sees at once
  shut     jsonb not null default '{}',                           -- what comes only when the round begins
  beat     integer,                                               -- how well the sender did. The game knows what it means
  cap      integer,                                               -- the longest time for a round, in thousandths of a second. Empty = no clock
  guests   integer not null default 0,                            -- cabins of people without an account
  at       timestamptz not null default now()
);
create unique index if not exists art_link_once on public.art_link (by_user, game, ref, play);
create index if not exists art_link_ref on public.art_link (game, ref);
create index if not exists art_link_art on public.art_link (art_user, at desc);
create table if not exists public.art_shut (game text not null, ref uuid not null, at timestamptz not null default now(), primary key (game, ref));   -- the artist took it back
create table if not exists public.art_try (                       -- somebody played it
  id uuid primary key default gen_random_uuid(), link_id uuid not null references public.art_link(id) on delete cascade, user_id uuid references auth.users(id) on delete set null,
  at timestamptz not null default clock_timestamp(), done_at timestamptz, hit boolean, res integer);
create index if not exists art_try_link on public.art_try (link_id, at desc);
create table if not exists public.art_wall (user_id uuid not null references auth.users(id) on delete cascade, link_id uuid not null references public.art_link(id) on delete cascade, at timestamptz not null default now(), up boolean not null default true, primary key (user_id, link_id));   -- up = on the wall now. Else it lies with the finished games
create index if not exists art_wall_link on public.art_wall (link_id);
create table if not exists public.circle_ask (                    -- one question for each pair, ever. Nobody is told about a no
  from_user uuid not null references auth.users(id) on delete cascade, to_user uuid not null references auth.users(id) on delete cascade,
  link_id uuid references public.art_link(id) on delete set null, at timestamptz not null default now(), said_at timestamptz, yes boolean, primary key (from_user, to_user), check (from_user <> to_user));
create index if not exists circle_ask_to on public.circle_ask (to_user) where said_at is null;
do $$ declare t text; begin foreach t in array array['art_link','art_shut','art_try','art_wall','circle_ask'] loop
  execute format('alter table public.%I enable row level security', t); execute format('revoke all on public.%I from public, anon, authenticated', t); end loop; end $$;

-- a drawing that goes away takes its links along
create or replace function public.art_draw_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin delete from public.art_link l where l.game = 'draw' and l.ref = old.id; delete from public.art_shut s where s.game = 'draw' and s.ref = old.id; return old; end $$;
drop trigger if exists art_draw_gone on public.draw_game;
create trigger art_draw_gone after delete on public.draw_game for each row execute function public.art_draw_gone();

-- does it still hang anywhere? Not when the artist took it back, and not when the lines are gone
create or replace function public.art_live(l public.art_link) returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.art_shut s where s.game = l.game and s.ref = l.ref)
     and (l.game <> 'draw' or exists (select 1 from public.draw_part x where x.game_id = l.ref and x.done and not x.gone and x.ink is not null)) $$;
create or replace function public.art_name(u uuid) returns text language sql stable security definer set search_path = '' as $$ select m.name from public.circle_me m where m.user_id = u $$;
create or replace function public.art_asks_ok(u uuid) returns boolean language sql stable security definer set search_path = '' as $$ select coalesce((select m.asks from public.circle_me m where m.user_id = u), false) $$;
-- how two people stand: me, friend, sent (asked and no answer that I may know), may, no
create or replace function public.art_how(u uuid, o uuid) returns text language sql stable security definer set search_path = '' as $$
  select case when u = o then 'me' when u is not null and public.cir_linked(u, o) then 'friend' when u is not null and exists (select 1 from public.circle_ask a where a.from_user = u and a.to_user = o) then 'sent'
    when public.art_asks_ok(o) then 'may' else 'no' end $$;

-- a new link, or the one from before. Only for the functions of the games
create or replace function public.art_new(u uuid, game text, ref uuid, artist uuid, play boolean, open jsonb, shut jsonb, beat int, cap int default null) returns public.art_link
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare l public.art_link; a uuid := nullif(artist, u);
begin
  if u is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.art_shut s where s.game = art_new.game and s.ref = art_new.ref) then raise exception 'taken back'; end if;
  update public.art_link x set open = coalesce(art_new.open, '{}') where x.by_user = u and x.game = art_new.game and x.ref = art_new.ref and x.play = art_new.play returning * into l;   -- the same link again, with what they chose this time
  if found then return l; end if;
  if (select count(*) from public.art_link x where x.by_user = u and x.at > now() - interval '24 hours') >= 40 then raise exception 'too many today'; end if;
  insert into public.art_link (game, ref, by_user, art_user, play, open, shut, beat, cap) values (art_new.game, art_new.ref, u, a, art_new.play, coalesce(art_new.open, '{}'), coalesce(art_new.shut, '{}'), art_new.beat, art_new.cap)
    on conflict (by_user, game, ref, play) do update set open = excluded.open returning * into l;
  return l;
end $$;

-- a link as somebody with it may see it. The word of a round comes only when it is over
create or replace function public.art_json(l public.art_link, u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('id', l.id, 'code', l.code, 'game', l.game, 'ref', case when l.by_user = u or l.art_user = u then l.ref end, 'play', l.play, 'at', l.at, 'beat', l.beat, 'cap', l.cap,
      'from', public.art_name(l.by_user), 'by', public.art_how(u, l.by_user), 'own', l.art_user is null,
      'art', case when l.art_user is not null and (public.art_asks_ok(l.art_user) or u is not null and (u = l.art_user or public.cir_linked(u, l.art_user))) then public.art_name(l.art_user) end,
      'ask', case when l.art_user is not null then public.art_how(u, l.art_user) end,
      'hung', (select w.at from public.art_wall w where w.link_id = l.id and w.user_id = u and w.up)))
    || l.open
    || case when l.game = 'draw' then coalesce((select jsonb_build_object('sd', p.sd, 'began', p.began_at, 'mine_', p.own, 'clue', p.clue, 'ink', x.ink,
         'word', case when not l.play or l.by_user = u or l.art_user = u or exists (select 1 from public.art_try t where t.link_id = l.id and t.user_id = u and t.done_at is not null) then p.word end)
         from public.draw_game p join public.draw_part x on x.game_id = p.id and x.part = 0 where p.id = l.ref), '{}'::jsonb) else '{}'::jsonb end $$;

-- a drawing goes out. Everybody in the round may, once they know what it is. The artist is not asked (Manu, 27 Dec)
-- said = which of my own wrong guesses goes under it. Never a guess of somebody else
create or replace function public.art_share(g uuid, play boolean, said int default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p public.draw_game; s smallint := public.draw_mine(g); q public.draw_guess; l public.art_link;
begin
  if u is null then raise exception 'sign in first'; end if;
  select * into p from public.draw_game x where x.id = g and x.kind = 'guess';
  if p.id is null or s is null then raise exception 'no seat'; end if;
  if not exists (select 1 from public.draw_part x where x.game_id = g and x.done and not x.gone and x.ink is not null) then raise exception 'taken back'; end if;
  select * into q from public.draw_guess x where x.game_id = g and x.seat = s;
  if p.maker_id is distinct from u and (q.game_id is null or q.right_at is null and q.gave_at is null) then raise exception 'not yet'; end if;
  l := public.art_new(u, 'draw', g, p.maker_id, art_share.play, jsonb_strip_nulls(jsonb_build_object('said', case when q.said->art_share.said->>2 is null then q.said->art_share.said->>0 end)), '{}', case when q.right_at is not null then q.step end);
  return public.art_json(l, u);
end $$;

-- somebody opens a link, with or without an account
create or replace function public.art_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select public.art_json(l, auth.uid()) from public.art_link l where l.code = art_peek.code and public.art_live(l) $$;
-- a guess: right or wrong, nothing else
create or replace function public.art_say(code text, say text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('right', public.draw_hit(left(art_say.say, 60), p.word)) from public.art_link l join public.draw_game p on p.id = l.ref where l.code = art_say.code and l.game = 'draw' and l.play and public.art_live(l) $$;
-- the round begins: what was shut comes, and the clock of the server starts. Too many in one hour: they still play, only nobody counts it.
-- try = the round this phone began already: it goes on, past = how long it runs (ms), so a page that loads again starts no new clock. With an account the server finds it by itself
create or replace function public.art_begin(code text, try uuid default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare l public.art_link; t uuid; o public.art_try;
begin
  select * into l from public.art_link x where x.code = art_begin.code and x.play; if l.id is null or not public.art_live(l) then return null; end if;
  select * into o from public.art_try y where y.link_id = l.id and (y.id = art_begin.try or auth.uid() is not null and y.user_id = auth.uid()) order by (y.id = art_begin.try) desc nulls last, y.at limit 1;
  if o.id is not null then return jsonb_build_object('try', o.id, 'shut', l.shut, 'past', (extract(epoch from clock_timestamp() - o.at) * 1000)::bigint, 'over', o.done_at is not null); end if;
  if (select count(*) from public.art_try y where y.link_id = l.id and y.at > now() - interval '1 hour') < 120 and (select count(*) from public.art_try y where y.link_id = l.id) < 5000 then
    insert into public.art_try (link_id, user_id) values (l.id, auth.uid()) returning id into t; end if;
  return jsonb_build_object('try', t, 'shut', l.shut);
end $$;
-- the round is over. With a clock the server takes the time itself; a drawing says how many lines, and the guess that was right. Gives the word
create or replace function public.art_done(try uuid, code text, hit boolean, step int default null, say text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare l public.art_link; t public.art_try; w text; h boolean := coalesce(hit, false); r int;
begin
  select * into l from public.art_link x where x.code = art_done.code and x.play; if l.id is null or not public.art_live(l) then return null; end if;
  if l.game = 'draw' then select p.word into w from public.draw_game p where p.id = l.ref; h := h and public.draw_hit(left(coalesce(art_done.say, ''), 60), w); r := case when h then least(10, greatest(1, coalesce(step, 10))) end; end if;
  select * into t from public.art_try x where x.id = art_done.try and x.link_id = l.id for update;
  if t.id is not null and t.done_at is null then
    if l.cap is not null then r := case when h then least(l.cap, (extract(epoch from clock_timestamp() - t.at) * 1000)::int) end; end if;
    update public.art_try x set done_at = now(), hit = h, res = r, user_id = coalesce(x.user_id, auth.uid()) where x.id = t.id;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('word', w, 'hit', h, 'res', coalesce(r, t.res), 'beat', l.beat));
end $$;
-- on the wall of my cabin (true), down again but kept (false), or gone for me (null). Without an account only a number goes up and down: the picture is on that phone. was = it hung there without an account and now comes along, so it is not counted twice
create or replace function public.art_hang(code text, up boolean, was boolean default false) returns boolean language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare u uuid := auth.uid(); l public.art_link;
begin
  select * into l from public.art_link x where x.code = art_hang.code; if l.id is null or not public.art_live(l) then return false; end if;
  if u is null then update public.art_link x set guests = least(999, greatest(0, x.guests + case when art_hang.up then 1 else -1 end)) where x.id = l.id; return true; end if;
  if art_hang.was then update public.art_link x set guests = greatest(0, x.guests - 1) where x.id = l.id; end if;
  if art_hang.up is null then delete from public.art_wall w where w.user_id = u and w.link_id = l.id; return true; end if;
  if (select count(*) from public.art_wall w where w.user_id = u) >= 200 then delete from public.art_wall w where w.user_id = u and w.link_id = (select o.link_id from public.art_wall o where o.user_id = u and o.link_id <> l.id order by o.up, o.at limit 1); end if;
  insert into public.art_wall (user_id, link_id, up) values (u, l.id, art_hang.up) on conflict (user_id, link_id) do update set at = case when excluded.up and not art_wall.up then now() else art_wall.at end, up = excluded.up; return true;
end $$;

-- "Ask Mia to be friends". whom = 'by' the sender, else the artist. No words of their own. The answer never says that somebody said no or blocked you
create or replace function public.art_ask(code text, whom text, name text default null) returns text language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); l public.art_link; o uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  select * into l from public.art_link x where x.code = art_ask.code; if l.id is null or not public.art_live(l) then return 'gone'; end if;
  o := case when whom = 'by' then l.by_user else coalesce(l.art_user, l.by_user) end;
  if o = u then return 'me'; end if;
  insert into public.circle_me (user_id, name) values (u, public.cir_name(art_ask.name)) on conflict (user_id) do nothing;
  if public.cir_linked(u, o) then return 'friend'; end if;
  perform pg_advisory_xact_lock(hashtextextended(least(u, o)::text || greatest(u, o)::text, 31));
  if exists (select 1 from public.circle_blocks b where b.owner_id = o and b.person_id = u) then return 'sent'; end if;
  -- they asked me already: that is a yes from both
  if exists (select 1 from public.circle_ask a where a.from_user = o and a.to_user = u and a.said_at is null) then
    update public.circle_ask a set said_at = now(), yes = true where a.from_user = o and a.to_user = u; perform public.cir_meet(u, o, true, null); return 'friend'; end if;
  if exists (select 1 from public.circle_ask a where a.from_user = u and a.to_user = o) then return 'sent'; end if;
  if not public.art_asks_ok(o) then return 'no'; end if;
  if (select count(*) from public.circle_ask a where a.from_user = u and a.at > now() - interval '24 hours') >= 5 then return 'later'; end if;
  if (select count(*) from public.circle_ask a where a.to_user = o and a.said_at is null) >= 20 then return 'later'; end if;
  insert into public.circle_ask (from_user, to_user, link_id) values (u, o, l.id);
  return 'sent';
end $$;
create or replace function public.art_answer(who uuid, yes boolean) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'sign in first'; end if;
  update public.circle_ask a set said_at = now(), yes = coalesce(art_answer.yes, false) where a.from_user = who and a.to_user = u and a.said_at is null;
  if not found then return public.cir_linked(u, who); end if;
  if coalesce(art_answer.yes, false) then delete from public.circle_blocks b where b.owner_id = u and b.person_id = who; perform public.cir_meet(u, who, true, null); return true; end if;
  return false;
end $$;
-- my name on what friends send on, and may people ask me? off = only the picture
create or replace function public.art_open(yes boolean) returns boolean language plpgsql security definer set search_path = '' as $$
begin update public.circle_me m set asks = coalesce(art_open.yes, true) where m.user_id = auth.uid(); return coalesce(art_open.yes, true); end $$;
-- the artist takes a drawing back: every link ends and it comes off every wall. Again = it may go out again
create or replace function public.art_back(g uuid, back boolean) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.draw_game p where p.id = g and p.maker_id = auth.uid()) then raise exception 'not yours'; end if;
  if back then insert into public.art_shut (game, ref) values ('draw', g) on conflict do nothing; else delete from public.art_shut s where s.game = 'draw' and s.ref = g; end if; return back;
end $$;
-- "Something is not okay here", also from somebody without an account. Manu sees it in the same list as before
create or replace function public.art_report(code text) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); l public.art_link;
begin
  select * into l from public.art_link x where x.code = art_report.code; if l.id is null or l.game <> 'draw' then return; end if;
  if u is null and (select count(*) from public.draw_flag f where f.game_id = l.ref and f.user_id is null) >= 5 or u is not null and (select count(*) from public.draw_flag f where f.user_id = u and f.at > now() - interval '24 hours') >= 10 then return; end if;
  insert into public.draw_flag (game_id, user_id, what) select p.id, u, jsonb_build_object('kind', p.kind, 'pic', p.pic, 'word', p.word, 'title', p.title, 'shared', true,
    'parts', (select jsonb_agg(jsonb_build_object('by', p.maker_id, 'ink', x.ink)) from public.draw_part x where x.game_id = p.id and x.done), 'lines', null) from public.draw_game p where p.id = l.ref;
end $$;

-- everything of sharing for me, in one answer. codes = what hangs on this phone. dead = the artist took it back. Works without an account too, then only dead comes
create or replace function public.art_home(codes text[] default '{}') returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select auth.uid() u)
  select jsonb_strip_nulls(jsonb_build_object('now', now(),
    'dead', (select coalesce(jsonb_agg(c), '[]') from unnest(codes[1:200]) c where not exists (select 1 from public.art_link l where l.code = c and public.art_live(l))),
    'open', case when me.u is not null then public.art_asks_ok(me.u) end,
    'walls', case when me.u is not null then (select coalesce(jsonb_agg(public.art_json(l, me.u) order by w.at desc), '[]') from public.art_wall w join public.art_link l on l.id = w.link_id where w.user_id = me.u and public.art_live(l)) end,
    'asks', case when me.u is not null then (select coalesce(jsonb_agg(jsonb_build_object('who', a.from_user, 'name', public.art_name(a.from_user), 'at', a.at, 'g', case when l.art_user = me.u or l.by_user = me.u then l.ref end, 'game', l.game, 'from', case when l.by_user <> me.u then public.art_name(l.by_user) end) order by a.at), '[]')
        from public.circle_ask a left join public.art_link l on l.id = a.link_id where a.to_user = me.u and a.said_at is null) end,
    'met', case when me.u is not null then (select coalesce(jsonb_agg(jsonb_build_object('who', a.to_user, 'name', public.art_name(a.to_user), 'at', a.said_at) order by a.said_at desc), '[]') from public.circle_ask a where a.from_user = me.u and a.yes and a.said_at > now() - interval '14 days' and public.cir_linked(me.u, a.to_user)) end,
    -- what I sent: how it went for the others
    'sent', case when me.u is not null then (select coalesce(jsonb_agg(z.j order by z.t desc), '[]') from (select l.at t, jsonb_build_object('code', l.code, 'game', l.game, 'g', l.ref, 'play', l.play, 'beat', l.beat, 'at', l.at, 'walls', l.guests + (select count(*) from public.art_wall w where w.link_id = l.id and w.up and w.user_id <> me.u),
          'n', (select count(*) from public.art_try t where t.link_id = l.id and t.done_at is not null and t.user_id is distinct from me.u), 'tries', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('name', case when t.user_id is not null and (public.art_asks_ok(t.user_id) or public.cir_linked(me.u, t.user_id)) then public.art_name(t.user_id) end, 'hit', t.hit, 'res', t.res, 'at', t.done_at)) order by t.done_at desc), '[]') from (select * from public.art_try t where t.link_id = l.id and t.done_at is not null and t.user_id is distinct from me.u order by t.done_at desc limit 5) t)) j
        from public.art_link l where l.by_user = me.u and public.art_live(l) order by l.at desc limit 40) z) end,
    -- my drawings that friends sent on
    'mine', case when me.u is not null then (select coalesce(jsonb_agg(jsonb_build_object('g', z.ref, 'game', z.game, 'by', z.by, 'walls', z.walls, 'at', z.at) order by z.at desc), '[]') from (select l.ref, l.game, max(l.at) at, jsonb_agg(distinct public.art_name(l.by_user)) by, sum(l.guests + (select count(*) from public.art_wall w where w.link_id = l.id and w.up and w.user_id <> me.u)) walls
        from public.art_link l where l.art_user = me.u and public.art_live(l) group by l.ref, l.game order by max(l.at) desc limit 40) z) end,
    'back', case when me.u is not null then (select coalesce(jsonb_agg(s.ref), '[]') from public.art_shut s join public.draw_game p on p.id = s.ref and p.maker_id = me.u where s.game = 'draw') end)) from me $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'art\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('art_share','art_ask','art_answer','art_open','art_back') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('art_peek','art_say','art_begin','art_done','art_hang','art_report','art_home') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'the new tables are shut' as what, bool_and(not has_table_privilege('authenticated', t, 'select') and not has_table_privilege('anon', t, 'select')) as ok from unnest(array['public.art_link','public.art_shut','public.art_try','public.art_wall','public.circle_ask']) t
union all select 'visitors can look, not send', has_function_privilege('anon', 'public.art_peek(text)', 'execute') and not has_function_privilege('anon', 'public.art_share(uuid,boolean,integer)', 'execute') and not has_function_privilege('authenticated', 'public.art_new(uuid,text,uuid,uuid,boolean,jsonb,jsonb,integer,integer)', 'execute');
