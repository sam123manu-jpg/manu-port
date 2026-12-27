-- way back from migrate-27.sql: the functions of before. Drawings with a word of somebody's own go (the old page can't show them), everything else stays. The laughs stay in their table, so nobody loses a flame if the change comes back
begin;
delete from public.draw_game where own;
drop function if exists public.draw_start(uuid, text, text, int, int, text, text[], jsonb, boolean, int, jsonb, jsonb, int[], boolean, uuid, int);
drop function if exists public.draw_first(uuid, text, int), public.draw_help(uuid, int, text), public.draw_count(uuid, int, int), public.draw_laugh(uuid, int, int), public.draw_drop(uuid), public.laugh_mine();
create or replace function public.draw_json(g uuid, u uuid, everything boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (select p.*, me.seat me, me.seen_at, me.hung, me.joined_at, p.maker_id = u mine, l.lp, case when l.lp is null then p.done_at end open_at,
      p.kind = 'paper' or p.maker_id = u or q.over_at is not null knows, case when p.kind = 'paper' or p.maker_id = u then case when l.lp is null then p.done_at end else q.over_at end fin,
      l.lp is not null or exists (select 1 from public.draw_part x where x.game_id = p.id and x.by_seat = me.seat) drew
    from public.draw_game p join public.draw_seat me on me.game_id = p.id and me.user_id = u and me.left_at is null and me.away_at is null
      cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, me.seat) end lp) l
      left join lateral (select coalesce(q.right_at, q.gave_at) over_at from public.draw_guess q where q.game_id = p.id and q.seat = me.seat) q on true where p.id = g)
  select jsonb_build_object('id', z.id, 'kind', z.kind, 'pic', z.pic, 'n', z.n, 'sd', z.sd, 'opts', to_jsonb(z.opts), 'word', case when z.knows then z.word end, 'mine', z.mine, 'begun', z.began_by is not distinct from u, 'began', z.began_at, 'at', z.at, 'done', z.open_at, 'fin', z.fin, 'late', z.lp is not null,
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
    'guess', coalesce((select jsonb_agg(jsonb_build_object('s', q.seat, 'step', q.step, 'right', q.right_at is not null, 'gave', q.gave_at is not null, 'at', coalesce(q.right_at, q.gave_at), 'words', q.words) order by q.right_at nulls last)
               from public.draw_guess q join public.draw_seat s on s.game_id = q.game_id and s.seat = q.seat and s.left_at is null where q.game_id = z.id and (z.knows or q.seat = z.me)), '[]'::jsonb))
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
  return jsonb_build_object('now', now(), 'places', jsonb_build_object('paper', public.draw_places(u, 'paper'), 'guess', public.draw_places(u, 'guess')), 'games', coalesce((select jsonb_agg(public.draw_json(q.id, u, false) order by q.at desc) from (
    select w.id, w.at, w.fin, row_number() over (partition by w.fin is null order by coalesce(w.fin, w.at) desc) k from public.draw_mylist(u) w) q
    where q.k <= 60), '[]'::jsonb));
end $$;
create or replace function public.draw_start(g uuid, kind text, pic text, n int, sd int, word text, opts text[], seats jsonb, grp boolean, part int, ink jsonb, strip jsonb, cols int[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x jsonb; i int := 0; k int := jsonb_array_length(seats); m int; gs boolean := draw_start.kind = 'guess';
begin
  if u is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.draw_game p where p.id = g) then
    if public.draw_mine(g) is null then raise exception 'bad id'; end if;
    return public.draw_out(g);
  end if;
  if (select count(*) from jsonb_array_elements(seats) e where e ? 'me') <> 1 then raise exception 'bad seats'; end if;
  if gs then
    if k > 6 or (k < 2 and not coalesce(grp, false)) or draw_start.n <> 1 or draw_start.part <> 0 or cardinality(draw_start.opts) <> 9 or not (draw_start.word = any (draw_start.opts)) then raise exception 'bad seats'; end if;
  elsif k not between 2 and 6 or draw_start.n <> k or coalesce(grp, false) then raise exception 'bad seats'; end if;
  perform 1 from public.circle_me c where c.user_id = u for update;
  if (coalesce(grp, false) or exists (select 1 from jsonb_array_elements(seats) e where e ? 'id' or e ? 'name')) and public.draw_places(u, draw_start.kind) >= (case when gs then 12 else 6 end) then raise exception 'six games'; end if;
  if (select count(*) from public.draw_game p where p.began_by = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.draw_game (id, kind, maker_id, began_by, pic, n, sd, word, opts) values (g, draw_start.kind, u, u, case when gs then null else draw_start.pic end, draw_start.n, draw_start.sd, case when gs then draw_start.word end, case when gs then draw_start.opts else '{}' end);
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
create or replace function public.draw_report(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if public.draw_mine(g) is null then raise exception 'no seat'; end if;
  if (select count(*) from public.draw_flag f where f.user_id = u and f.at > now() - interval '24 hours') >= 10 then return; end if;
  insert into public.draw_flag (game_id, user_id, what) select g, u, jsonb_build_object('kind', p.kind, 'pic', p.pic, 'word', p.word, 'title', p.title,
    'parts', (select jsonb_agg(jsonb_build_object('by', s.user_id, 'ink', x.ink) order by x.part) from public.draw_part x left join public.draw_seat s on s.game_id = g and s.seat = x.by_seat where x.game_id = g and x.done),
    'lines', (select jsonb_agg(jsonb_build_object('by', s.user_id, 'body', l.body)) from public.draw_line l join public.draw_seat s on s.game_id = g and s.seat = l.seat where l.game_id = g)) from public.draw_game p where p.id = g;
end $$;
create or replace function public.draw_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'pic', p.pic, 'n', p.n, 'sd', p.sd, 'opts', to_jsonb(p.opts), 'began', p.began_at, 'at', p.at, 'from', m.name, 'late', l.lp is not null,
     'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', x.seat, 'maker', case when x.user_id = p.maker_id then true end, 'me', case when x.seat = c.s then true end, 'here', case when x.seat = c.s then true end, 'ember', case when x.ember then true end)) order by x.seat) from public.draw_seat x where x.game_id = p.id and x.left_at is null and (p.kind = 'paper' or x.user_id = p.maker_id or x.seat = c.s))
              || case when c.grp then jsonb_build_array(jsonb_build_object('s', c.s, 'me', true, 'here', true)) else '[]'::jsonb end,
     'parts', (select jsonb_agg(case when x.part = l.lp then jsonb_build_object('s', c.s, 'by', null, 'at', null, 'done', false, 'gone', false, 'ink', null, 'strip', null, 'cols', null)
                 else jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'ink', case when p.kind = 'guess' and not x.gone then x.ink end, 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) end order by x.part)
               from public.draw_part x cross join lateral (select p.kind = 'paper' and x.done and exists (select 1 from public.draw_part o where o.game_id = p.id and abs(o.part - x.part) = 1 and (o.part = l.lp or o.seat = c.s and not o.done)) near) y where x.game_id = p.id))
    from public.draw_code(draw_peek.code) c join public.draw_game p on p.id = c.g join public.circle_me m on m.user_id = p.maker_id cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, c.s) end lp) l where p.kind = 'guess' or p.done_at is null or l.lp is not null $$;
create or replace function public.draw_ask(code text, word text, step int default 1) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('right', p.word = draw_ask.word) from public.draw_code(draw_ask.code) c join public.draw_game p on p.id = c.g and p.kind = 'guess' where draw_ask.word = any (p.opts) $$;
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
      update public.draw_seat x set code = null, left_at = now() where x.game_id = g and x.user_id is null and not x.ember and x.left_at is null;
      update public.draw_game y set title = null, title_seat = null, code = null, free = 0, done_at = coalesce(y.done_at, now()) where y.id = g;
    end if;
  end if;
  delete from public.draw_flag f where f.game_id = g and f.at <= upto;
  return p.id is not null;
end $$;
drop function if exists public.draw_fun(uuid, smallint), public.draw_pile(uuid), public.draw_joke(uuid, uuid), public.draw_may(uuid, smallint), public.draw_ripe(uuid), public.draw_texts(uuid), public.draw_hit(text, text), public.draw_who(text), public.draw_letters(text, int, text), public.draw_called(text, boolean, text), public.draw_most(text), public.draw_abc(text), public.draw_near(text, text), public.draw_slip(text, text), public.draw_same(text, text), public.draw_norm(text), public.draw_free(text, int), public.laugh_sum(uuid), public.laugh_add(uuid, uuid, text, uuid, text, text, uuid);
drop table if exists public.draw_vote, public.draw_alike, public.draw_name;
alter table public.draw_guess drop column if exists said, drop column if exists help, drop column if exists lang;
alter table public.draw_game drop constraint if exists draw_game_word_check;
alter table public.draw_game drop column if exists own, drop column if exists joke, drop column if exists clue;
alter table public.draw_game add constraint draw_game_word_check check (word is null or word ~ '^[a-z0-9-]{2,30}$');
do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('draw_json','draw_all','draw_start','draw_report','draw_peek','draw_ask') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('draw_all','draw_start','draw_report') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('draw_peek','draw_ask') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';
