-- Happember: "Guess my drawing" gets funny (27 Dec 2026). Typed first thoughts, words of your own, one laugh for each drawing, old jokes that come back, and the flame that grows with every laugh.
-- Runs after migrate-26.sql. Safe to run twice. Way back: undo-27.sql
-- The page of before keeps working: draw_start only gets two more fields that may be left out, and everything else is an addition.
-- No word is ever blocked or changed. A word can be taken out of the pile by anybody who was in that game, and "Something is not okay here" now also shows Manu the typed guesses.
begin;
set local lock_timeout = '4s';

-- ---------- the laugh: one small piece for every game with friends ----------
-- A game calls laugh_add(by, to, game, ref, body, about) once for each laugh. ref = the id of that game, body = what was funny, about = what it was about. Everything else (the sum, the flame, the best lines) comes from here
create table if not exists public.laugh (
  id      uuid primary key default gen_random_uuid(),
  game    text not null check (game ~ '^[a-z]{2,12}$'),
  ref     uuid not null,
  by_user uuid references auth.users(id) on delete set null,
  to_user uuid not null references auth.users(id) on delete cascade,
  body    text not null default '' check (char_length(body) <= 80),
  about   text check (about is null or char_length(about) <= 60),
  gone    boolean not null default false,                                     -- taken out of the words of the group. The laugh itself stays
  at      timestamptz not null default now(),
  check (by_user is distinct from to_user)
);
create unique index if not exists laugh_once on public.laugh (game, ref, by_user);
create index if not exists laugh_to on public.laugh (to_user, at desc);
alter table public.laugh enable row level security;
revoke all on public.laugh from public, anon, authenticated;

-- one person gives one laugh in one game. The second one is not counted
create or replace function public.laugh_add(by_u uuid, to_u uuid, game text, ref uuid, body text, about text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if by_u is null or to_u is null or by_u = to_u then return false; end if;
  insert into public.laugh (game, ref, by_user, to_user, body, about) values (laugh_add.game, laugh_add.ref, by_u, to_u, left(coalesce(laugh_add.body, ''), 80), left(laugh_add.about, 60)) on conflict do nothing;
  return found;
end $$;
-- what happyLaugh on the page wants: my number, the numbers of my friends, and my last lines that made somebody laugh. Somebody who is no friend any more has no name
create or replace function public.laugh_sum(u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('n', (select count(*) from public.laugh l where l.to_user = u),
    'of', coalesce((select jsonb_object_agg(q.to_user, q.n) from (select l.to_user, count(*) n from public.laugh l join public.circle_people c on c.owner_id = u and c.person_id = l.to_user group by 1) q), '{}'::jsonb),
    'best', coalesce((select jsonb_agg(jsonb_build_object('t', q.body, 'about', q.about, 'by', coalesce(c.nick, case when c.person_id is not null then m.name end, 'A friend')) order by q.at desc)
       from (select * from public.laugh l where l.to_user = u and l.body <> '' order by l.at desc limit 20) q left join public.circle_people c on c.owner_id = u and c.person_id = q.by_user left join public.circle_me m on m.user_id = q.by_user), '[]'::jsonb)) $$;
create or replace function public.laugh_mine() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  return public.laugh_sum(auth.uid());
end $$;

-- ---------- the drawing game ----------
alter table public.draw_game add column if not exists own boolean not null default false;    -- the word is free text: written by the one who draws, or an old joke
alter table public.draw_game add column if not exists joke uuid;                             -- the laugh it comes from
alter table public.draw_game drop constraint if exists draw_game_word_check;
alter table public.draw_game add constraint draw_game_word_check check (word is null or case when own then char_length(word) between 1 and 60 else word ~ '^[a-z0-9-]{2,30}$' end);
alter table public.draw_guess add column if not exists said jsonb not null default '[]';     -- what they typed: [["a sad croissant",1],["whale",2,1]]. The third number = that was it
alter table public.draw_guess add column if not exists had boolean;                          -- own words: "did you have it?", said by the one who guessed
create table if not exists public.draw_vote (                                                -- who made you laugh: one answer for each person and drawing. to_seat null = nobody this time
  game_id uuid not null,
  seat    smallint not null,
  to_seat smallint,
  i       smallint,
  at      timestamptz not null default now(),
  primary key (game_id, seat),
  foreign key (game_id, seat) references public.draw_seat (game_id, seat) on delete cascade,
  foreign key (game_id, to_seat) references public.draw_seat (game_id, seat) on delete cascade,
  check (to_seat is distinct from seat), check ((to_seat is null) = (i is null))
);
alter table public.draw_vote enable row level security;
revoke all on public.draw_vote from public, anon, authenticated;

-- free text: no line breaks, no empty ones, not too long
create or replace function public.draw_free(t text, most int) returns text language sql immutable set search_path = '' as $$
  select nullif(btrim(left(btrim(regexp_replace(coalesce(t, ''), '[\s[:cntrl:]]+', ' ', 'g')), most)), '') $$;
-- two texts are the same word: big and small letters, accents, "a" or "the" in front, spaces and an s at the end do not count
create or replace function public.draw_norm(t text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(regexp_replace(translate(lower(replace(btrim(coalesce(t, '')), '-', ' ')), 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿ', 'aaaaaaceeeeiiiinooooouuuuyy'), '^(an?|the|my|some)\s+', ''), '[[:space:][:punct:]]+', '', 'g'), 's$', '') $$;
create or replace function public.draw_same(a text, b text) returns boolean language sql immutable set search_path = '' as $$
  select public.draw_norm(a) = public.draw_norm(b) and public.draw_norm(a) <> '' $$;
-- every typed guess that was wrong, of everybody who did not leave
create or replace function public.draw_texts(g uuid) returns table (seat smallint, i smallint, body text) language sql stable security definer set search_path = '' as $$
  select q.seat, (z.i - 1)::smallint, z.v ->> 0 from public.draw_guess q join public.draw_seat s on s.game_id = q.game_id and s.seat = q.seat and s.left_at is null and s.user_id is not null
    cross join lateral jsonb_array_elements(q.said) with ordinality z(v, i) where q.game_id = g and jsonb_array_length(z.v) < 3 $$;
-- since when you can choose who made you laugh: everybody has guessed, or two days are over and somebody has. null = not yet, or the drawing was taken back
create or replace function public.draw_ripe(g uuid) returns timestamptz language sql stable security definer set search_path = '' as $$
  select case when p.done_at is not null then p.done_at when p.began_at < now() - interval '2 days' and exists (select 1 from public.draw_guess q where q.game_id = g and coalesce(q.right_at, q.gave_at) is not null) then p.began_at + interval '2 days' end
    from public.draw_game p where p.id = g and p.kind = 'guess' and not exists (select 1 from public.draw_part x where x.game_id = g and x.gone) $$;
-- may this seat choose? Only who knows the word, and only when somebody else typed something
create or replace function public.draw_may(g uuid, s smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.draw_seat y join public.draw_game p on p.id = y.game_id where y.game_id = g and y.seat = s and y.user_id is not null and y.left_at is null and y.away_at is null
      and (y.user_id = p.maker_id or exists (select 1 from public.draw_guess q where q.game_id = g and q.seat = s and coalesce(q.right_at, q.gave_at) is not null)))
    and exists (select 1 from public.draw_texts(g) t where t.seat <> s) $$;
-- the laughs of a drawing as one seat may see them: a laugh for me at once, the others when I have chosen myself. everyone = all who may choose have done it, or two more days are over
create or replace function public.draw_fun(g uuid, s smallint) returns jsonb language sql stable security definer set search_path = '' as $$
  with r as (select public.draw_ripe(g) open_at, public.draw_may(g, s) may, exists (select 1 from public.draw_vote v where v.game_id = g and v.seat = s) voted)
  select jsonb_build_object('open', r.open_at, 'can', r.open_at is not null and r.may and not r.voted, 'voted', r.voted,
    'everyone', r.open_at is not null and (r.open_at < now() - interval '2 days' or not exists (select 1 from public.draw_seat y where y.game_id = g and public.draw_may(g, y.seat) and not exists (select 1 from public.draw_vote v where v.game_id = g and v.seat = y.seat))),
    'laughs', coalesce((select jsonb_agg(jsonb_build_object('s', v.to_seat, 'i', v.i, 'by', v.seat, 'at', v.at) order by v.at) from public.draw_vote v where v.game_id = g and v.to_seat is not null and (v.to_seat = s or r.voted or not r.may)), '[]'::jsonb)) from r $$;
-- where an old joke comes from: whose it was, and when
create or replace function public.draw_joke(j uuid, u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('me', case when l.to_user = u then true end, 'name', case when l.to_user <> u and c.person_id is not null then coalesce(c.nick, m.name) end, 'at', l.at))
    from public.laugh l left join public.circle_people c on c.owner_id = u and c.person_id = l.to_user left join public.circle_me m on m.user_id = l.to_user where l.id = j $$;
-- the old jokes I can draw: guesses that got a laugh in a drawing I am still in, each once, not those I drew already. The newest forty
create or replace function public.draw_pile(u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 't', q.body) || public.draw_joke(q.id, u) order by q.at desc), '[]'::jsonb) from (
    select * from (select distinct on (public.draw_norm(l.body)) l.id, l.body, l.at from public.laugh l join public.draw_seat s on s.game_id = l.ref and s.user_id = u and s.left_at is null
      where l.game = 'draw' and not l.gone and char_length(l.body) between 1 and 60 order by public.draw_norm(l.body), l.at) k
     where not exists (select 1 from public.draw_game p where p.began_by = u and p.own and public.draw_same(p.word, k.body)) order by k.at desc limit 40) q $$;

create or replace function public.draw_json(g uuid, u uuid, everything boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (select p.*, me.seat me, me.seen_at, me.hung, me.joined_at, p.maker_id = u mine, l.lp, case when l.lp is null then p.done_at end open_at,
      p.kind = 'paper' or p.maker_id = u or q.over_at is not null knows, case when p.kind = 'paper' or p.maker_id = u then case when l.lp is null then p.done_at end else q.over_at end fin,
      l.lp is not null or exists (select 1 from public.draw_part x where x.game_id = p.id and x.by_seat = me.seat) drew
    from public.draw_game p join public.draw_seat me on me.game_id = p.id and me.user_id = u and me.left_at is null and me.away_at is null
      cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, me.seat) end lp) l
      left join lateral (select coalesce(q.right_at, q.gave_at) over_at from public.draw_guess q where q.game_id = p.id and q.seat = me.seat) q on true where p.id = g)
  select jsonb_build_object('id', z.id, 'kind', z.kind, 'pic', z.pic, 'n', z.n, 'sd', z.sd, 'opts', to_jsonb(z.opts), 'own', z.own, 'joke', case when z.knows then public.draw_joke(z.joke, u) end, 'word', case when z.knows then z.word end, 'mine', z.mine, 'begun', z.began_by is not distinct from u, 'began', z.began_at, 'at', z.at, 'done', z.open_at, 'fin', z.fin, 'late', z.lp is not null,
    'seen', z.seen_at, 'joined', z.joined_at is not null, 'hung', z.hung, 'title', case when z.lp is null then z.title end, 'tby', case when z.lp is null then z.title_seat end, 'free', z.free, 'code', case when z.mine then z.code end,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end, 'ember', case when s.ember then true end,
                 'maker', case when s.user_id = z.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.ember then null when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and z.mine then s.code end,
                 'here', case when s.joined_at is not null or s.ember then true end,
                 'left', case when s.left_at is not null and c.person_id is not null then s.left_at end,
                 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end)) order by s.seat)
               from public.draw_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.game_id = z.id),
    'parts', (select jsonb_agg(case when x.part = z.lp then jsonb_build_object('s', z.me, 'by', null, 'at', null, 'done', false, 'gone', false, 'ink', x.late, 'strip', null, 'cols', null)
                 else jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'was', x.was,
                 'on', not x.done and x.ink is not null and x.seat is distinct from z.me,
                 'ink', case when x.gone then null when not x.done then case when x.seat = z.me then x.ink end when everything and (z.kind = 'guess' or z.open_at is not null or x.by_seat = z.me) then x.ink end,
                 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) end order by x.part)
               from public.draw_part x cross join lateral (select z.kind = 'paper' and z.open_at is null and x.done and exists (select 1 from public.draw_part o where o.game_id = z.id and abs(o.part - x.part) = 1 and (o.part = z.lp or not o.done and (o.seat = z.me or o.seat is null and not z.drew))) near) y where x.game_id = z.id),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', l.seat, 'body', l.body, 'at', l.at) order by l.at) from public.draw_line l join public.draw_seat s on s.game_id = l.game_id and s.seat = l.seat and s.left_at is null and s.user_id is not null where l.game_id = z.id), '[]'::jsonb),
    'guess', coalesce((select jsonb_agg(jsonb_build_object('s', q.seat, 'step', q.step, 'right', q.right_at is not null, 'gave', q.gave_at is not null, 'at', coalesce(q.right_at, q.gave_at), 'words', q.words, 'said', q.said, 'had', q.had) order by q.right_at nulls last)
               from public.draw_guess q join public.draw_seat s on s.game_id = q.game_id and s.seat = q.seat and s.left_at is null where q.game_id = z.id and (z.knows or q.seat = z.me)), '[]'::jsonb))
    || case when z.kind = 'guess' and z.knows then jsonb_build_object('fun', public.draw_fun(z.id, z.me)) else '{}'::jsonb end
  from z $$;
create or replace function public.draw_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); r record;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- a link you ended somewhere else ("end my old links") waits for nobody
  for r in select s.game_id, s.seat from public.draw_game p join public.draw_seat s on s.game_id = p.id join public.circle_invites i on i.code = s.code where p.maker_id = u and s.user_id is null and s.left_at is null and i.ended_at is not null loop
    update public.draw_seat s set code = null, left_at = now() where s.game_id = r.game_id and s.seat = r.seat; perform public.draw_care(r.game_id);
  end loop;
  for r in select p.id from public.draw_game p join public.circle_invites i on i.code = p.code where p.maker_id = u and i.ended_at is not null loop
    update public.draw_game p set code = null, free = 0 where p.id = r.id; perform public.draw_care(r.id);
  end loop;
  for r in select p.id from public.draw_game p where p.at < now() - interval '90 days' and p.done_at is null and p.kind = 'guess' and not exists (select 1 from public.draw_seat s where s.game_id = p.id and s.seen_at > now() - interval '90 days')
      and exists (select 1 from public.draw_guess q where q.game_id = p.id and (q.right_at is not null or q.gave_at is not null)) loop
    update public.draw_seat s set code = null, left_at = now() from public.draw_game p where p.id = r.id and s.game_id = r.id and s.left_at is null and s.away_at is null and s.user_id is distinct from p.maker_id
      and not exists (select 1 from public.draw_guess q where q.game_id = r.id and q.seat = s.seat and (q.right_at is not null or q.gave_at is not null));
    update public.draw_game p set code = null, free = 0 where p.id = r.id; perform public.draw_care(r.id);
  end loop;
  delete from public.draw_game p where p.at < now() - interval '90 days' and p.done_at is null and not exists (select 1 from public.draw_seat s where s.game_id = p.id and (s.seen_at > now() - interval '90 days' or s.hung is not null));
  return jsonb_build_object('now', now(), 'fun', public.laugh_sum(u), 'pile', public.draw_pile(u), 'places', jsonb_build_object('paper', public.draw_places(u, 'paper'), 'guess', public.draw_places(u, 'guess')), 'games', coalesce((select jsonb_agg(public.draw_json(q.id, u, false) order by q.at desc) from (
    select w.id, w.at, w.fin, row_number() over (partition by w.fin is null order by coalesce(w.fin, w.at) desc) k from public.draw_mylist(u) w) q
    where q.k <= 60), '[]'::jsonb));
end $$;
drop function if exists public.draw_start(uuid, text, text, int, int, text, text[], jsonb, boolean, int, jsonb, jsonb, int[]);
create or replace function public.draw_start(g uuid, kind text, pic text, n int, sd int, word text, opts text[], seats jsonb, grp boolean, part int, ink jsonb, strip jsonb, cols int[], own boolean default false, joke uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x jsonb; i int := 0; k int := jsonb_array_length(seats); m int; gs boolean := draw_start.kind = 'guess'; ow boolean := draw_start.kind = 'guess' and (coalesce(draw_start.own, false) or draw_start.joke is not null); w text := draw_start.word;
begin
  if u is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.draw_game p where p.id = g) then
    if public.draw_mine(g) is null then raise exception 'bad id'; end if;
    return public.draw_out(g);
  end if;
  if (select count(*) from jsonb_array_elements(seats) e where e ? 'me') <> 1 then raise exception 'bad seats'; end if;
  -- a word of your own, or an old joke of the group: free text, and no nine words
  if ow then
    if draw_start.joke is not null then select z ->> 't' into w from jsonb_array_elements(public.draw_pile(u)) z where z ->> 'id' = draw_start.joke::text; if w is null then raise exception 'no such word'; end if;
    else w := public.draw_free(draw_start.word, 40); end if;
    if w is null then raise exception 'no such word'; end if;
  end if;
  if gs then
    if k > 6 or (k < 2 and not coalesce(grp, false)) or draw_start.n <> 1 or draw_start.part <> 0 or not ow and (cardinality(draw_start.opts) <> 9 or not (draw_start.word = any (draw_start.opts))) then raise exception 'bad seats'; end if;
  elsif k not between 2 and 6 or draw_start.n <> k or coalesce(grp, false) then raise exception 'bad seats'; end if;
  perform 1 from public.circle_me c where c.user_id = u for update;
  if (coalesce(grp, false) or exists (select 1 from jsonb_array_elements(seats) e where e ? 'id' or e ? 'name')) and public.draw_places(u, draw_start.kind) >= (case when gs then 12 else 6 end) then raise exception 'six games'; end if;
  if (select count(*) from public.draw_game p where p.began_by = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.draw_game (id, kind, maker_id, began_by, pic, n, sd, word, opts, own, joke) values (g, draw_start.kind, u, u, case when gs then null else draw_start.pic end, draw_start.n, draw_start.sd, case when gs then w end, case when gs and not ow then draw_start.opts else '{}' end, ow, case when ow then draw_start.joke end);
  for x in select * from jsonb_array_elements(seats) loop
    if x ? 'me' then m := i; insert into public.draw_seat (game_id, seat, user_id, joined_at, seen_at) values (g, i, u, now(), now()); else perform public.draw_chair(g, u, i, x); end if;
    i := i + 1;
  end loop;
  if grp and k < 6 then update public.draw_game p set code = public.draw_link(u), free = 6 - k where p.id = g; end if;
  if gs then insert into public.draw_part (game_id, part, seat) values (g, 0, m); else insert into public.draw_part (game_id, part, seat) select g, q.i, q.i from generate_series(0, k - 1) q(i); end if;
  if not gs and draw_start.part <> m then raise exception 'bad seats'; end if;
  perform public.draw_put(g, draw_start.part, m::smallint, draw_start.ink, draw_start.strip, draw_start.cols);
  return public.draw_out(g);
end $$;

-- what could it be? Anything goes, and nothing is wrong. With nine words you type once, before they come. A word of somebody's own has no nine words: three tries, each wrong one shows three steps more, and after the last one the word shows
create or replace function public.draw_first(g uuid, text text, step int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint; w text; ow boolean; t text := public.draw_free(draw_first.text, 60); n int; hit boolean;
begin
  if t is null then raise exception 'no words'; end if;
  s := public.draw_go(g, draw_first.step);
  select p.word, p.own into w, ow from public.draw_game p where p.id = g;
  select jsonb_array_length(q.said) into n from public.draw_guess q where q.game_id = g and q.seat = s and q.right_at is null and q.gave_at is null;
  if n is null or n >= (case when ow then 3 else 1 end) then return public.draw_out(g); end if;
  hit := public.draw_same(t, w);
  update public.draw_guess q set said = q.said || jsonb_build_array(case when hit then jsonb_build_array(t, q.step, 1) else jsonb_build_array(t, q.step) end), right_at = case when hit then now() end,
    step = case when hit or not ow then q.step when n = 2 then 10 else least(10, q.step + 3) end, gave_at = case when ow and not hit and n = 2 then now() end where q.game_id = g and q.seat = s;
  update public.draw_game p set at = now() where p.id = g;
  perform public.draw_care(g);
  return public.draw_out(g);
end $$;
-- a word of somebody's own is over, and it was none of my three: "Did you have it?" Only I can say that. Yes = I knew it with my last try
create or replace function public.draw_had(g uuid, had boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_mine(g);
begin
  if s is null then raise exception 'no seat'; end if;
  update public.draw_guess q set had = draw_had.had, right_at = case when draw_had.had then q.gave_at end, gave_at = case when draw_had.had then null else q.gave_at end, step = case when draw_had.had then (q.said -> -1 ->> 1)::smallint else q.step end
    from public.draw_game p where p.id = g and p.own and q.game_id = g and q.seat = s and q.gave_at is not null and q.had is null and jsonb_array_length(q.said) > 0;
  return public.draw_out(g);
end $$;
-- who made you laugh? s, i = whose guess and which one. Both null = nobody this time. One answer, and it stays
create or replace function public.draw_laugh(g uuid, s int default null, i int default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me smallint := public.draw_mine(g); w text; o boolean; t text; k uuid;
begin
  if me is null then raise exception 'no seat'; end if;
  perform 1 from public.draw_game p where p.id = g for update;
  if public.draw_ripe(g) is null or not public.draw_may(g, me) then raise exception 'not yet'; end if;
  if draw_laugh.s is not null then
    select x.body, y.user_id into t, k from public.draw_texts(g) x join public.draw_seat y on y.game_id = g and y.seat = x.seat where x.seat = draw_laugh.s and x.i = draw_laugh.i and x.seat <> me;
    if t is null then raise exception 'no such guess'; end if;
  end if;
  insert into public.draw_vote (game_id, seat, to_seat, i) values (g, me, draw_laugh.s, case when draw_laugh.s is not null then draw_laugh.i end) on conflict do nothing;
  if found and k is not null then
    select p.word, p.own into w, o from public.draw_game p where p.id = g;
    perform public.laugh_add(auth.uid(), k, 'draw', g, t, case when o then w else replace(w, '-', ' ') end);
    update public.draw_game p set at = now() where p.id = g;
  end if;
  return public.draw_out(g);
end $$;
-- an old joke goes out of the words of the group, for everybody. Anyone who was in that drawing may do it. The laugh stays with the one who got it
create or replace function public.draw_drop(id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  update public.laugh l set gone = true from public.laugh k where k.id = draw_drop.id and k.game = 'draw' and l.game = 'draw' and public.draw_same(l.body, k.body) and exists (select 1 from public.draw_seat s where s.game_id = k.ref and s.user_id = u and s.left_at is null)
    and exists (select 1 from public.draw_seat s where s.game_id = l.ref and s.user_id = u and s.left_at is null);
  return public.draw_pile(u);
end $$;
create or replace function public.draw_report(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if public.draw_mine(g) is null then raise exception 'no seat'; end if;
  if (select count(*) from public.draw_flag f where f.user_id = u and f.at > now() - interval '24 hours') >= 10 then return; end if;
  insert into public.draw_flag (game_id, user_id, what) select g, u, jsonb_build_object('kind', p.kind, 'pic', p.pic, 'word', p.word, 'title', p.title,
    'parts', (select jsonb_agg(jsonb_build_object('by', s.user_id, 'ink', x.ink) order by x.part) from public.draw_part x left join public.draw_seat s on s.game_id = g and s.seat = x.by_seat where x.game_id = g and x.done),
    'lines', (select jsonb_agg(jsonb_build_object('by', y.who, 'body', y.body)) from (select s.user_id who, l.body from public.draw_line l join public.draw_seat s on s.game_id = g and s.seat = l.seat where l.game_id = g
        union all select s.user_id, t.body from public.draw_texts(g) t join public.draw_seat s on s.game_id = g and s.seat = t.seat) y)) from public.draw_game p where p.id = g;
end $$;
create or replace function public.draw_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'pic', p.pic, 'n', p.n, 'sd', p.sd, 'opts', to_jsonb(p.opts), 'own', p.own, 'began', p.began_at, 'at', p.at, 'from', m.name, 'late', l.lp is not null,
     'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', x.seat, 'maker', case when x.user_id = p.maker_id then true end, 'me', case when x.seat = c.s then true end, 'here', case when x.seat = c.s then true end, 'ember', case when x.ember then true end)) order by x.seat) from public.draw_seat x where x.game_id = p.id and x.left_at is null and (p.kind = 'paper' or x.user_id = p.maker_id or x.seat = c.s))
              || case when c.grp then jsonb_build_array(jsonb_build_object('s', c.s, 'me', true, 'here', true)) else '[]'::jsonb end,
     'parts', (select jsonb_agg(case when x.part = l.lp then jsonb_build_object('s', c.s, 'by', null, 'at', null, 'done', false, 'gone', false, 'ink', null, 'strip', null, 'cols', null)
                 else jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'ink', case when p.kind = 'guess' and not x.gone then x.ink end, 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) end order by x.part)
               from public.draw_part x cross join lateral (select p.kind = 'paper' and x.done and exists (select 1 from public.draw_part o where o.game_id = p.id and abs(o.part - x.part) = 1 and (o.part = l.lp or o.seat = c.s and not o.done)) near) y where x.game_id = p.id))
    from public.draw_code(draw_peek.code) c join public.draw_game p on p.id = c.g join public.circle_me m on m.user_id = p.maker_id cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, c.s) end lp) l where p.kind = 'guess' or p.done_at is null or l.lp is not null $$;
-- a guess before they sign in: right or wrong, nothing else. Free text too
create or replace function public.draw_ask(code text, word text, step int default 1) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('right', public.draw_same(p.word, draw_ask.word)) from public.draw_code(draw_ask.code) c join public.draw_game p on p.id = c.g and p.kind = 'guess' $$;
-- Manu takes a reported drawing away: the typed guesses and a word of somebody's own go with it
create or replace function public.desk_report_take(g uuid, upto timestamptz) returns boolean
language plpgsql security definer set search_path = '' as $$
declare p public.draw_game;
begin
  perform public.desk_only();
  select * into p from public.draw_game y where y.id = g for update;
  if p.id is not null then
    if p.kind = 'paper' and p.done_at is null then delete from public.draw_game y where y.id = g;
    else
      update public.draw_part x set ink = '[]', strip = null, cols = '{}', gone = true where x.game_id = g;
      delete from public.draw_line l where l.game_id = g;
      update public.draw_guess q set said = '[]' where q.game_id = g and q.said <> '[]';
      update public.laugh l set body = '', about = null, gone = true where l.game = 'draw' and l.ref = g;
      update public.draw_seat x set code = null, left_at = now() where x.game_id = g and x.user_id is null and not x.ember and x.left_at is null;
      update public.draw_game y set title = null, title_seat = null, word = case when y.own then '...' else y.word end, code = null, free = 0, done_at = coalesce(y.done_at, now()) where y.id = g;
    end if;
  end if;
  delete from public.draw_flag f where f.game_id = g and f.at <= upto;
  return p.id is not null;
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'laugh\_%' or p.proname in ('draw_free','draw_norm','draw_same','draw_texts','draw_ripe','draw_may','draw_fun','draw_joke','draw_pile','draw_json','draw_all','draw_start','draw_first','draw_had','draw_laugh','draw_drop','draw_report','draw_peek','draw_ask')) loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('laugh_mine','draw_all','draw_start','draw_first','draw_had','draw_laugh','draw_drop','draw_report') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('draw_peek','draw_ask') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'the new tables are shut' as what, bool_and(not has_table_privilege('authenticated', t, 'select') and not has_table_privilege('anon', t, 'select')) as ok from unnest(array['public.laugh','public.draw_vote']) t
union all select 'one draw_start', (select count(*) = 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'draw_start')
union all select 'visitors can not laugh', not has_function_privilege('anon', 'public.draw_laugh(uuid,int,int)', 'execute') and not has_function_privilege('authenticated', 'public.laugh_add(uuid,uuid,text,uuid,text,text)', 'execute');
