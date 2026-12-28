-- Happember: who plays with a link and has no account is in step with the others (28 Dec 2026). Before, the page of a guest stayed as it was when the link was opened,
-- and the pieces or the part of the paper lay only on that phone: the friend who began it read "not here yet".
-- Now whoever holds the link of one place, which nobody has taken with an account, can lay pieces and draw the part of that place, and sees what the others do. Pieces are only ever added.
-- Signing in with the same link makes the place yours, with everything that lies there, as before (play_sit, draw_sit).
-- Runs after migrate-34.sql. Safe to run twice. Way back: undo-32.sql. The page of before keeps working: it doesn't know these two functions.
begin;
set local lock_timeout = '4s';

-- a puzzle by its link. Without a part it only looks. laid = the pieces of that part, one bit for each. null = the link is closed, or somebody with an account has the place
create or replace function public.play_guest(code text, part int default null, laid int default null) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare s public.play_seat; o int; r jsonb;
begin
  select x.* into s from public.play_seat x join public.circle_invites i on i.code = x.code and i.ended_at is null where x.code = play_guest.code and x.user_id is null and x.left_at is null;
  if s.play_id is null then return null; end if;
  if play_guest.part is not null and play_guest.laid is not null and not exists (select 1 from public.play p where p.id = s.play_id and p.maker_id = auth.uid()) then
    perform 1 from public.play p where p.id = s.play_id for update;
    -- once more, now that nobody else can take the place
    if not exists (select 1 from public.play_seat x where x.play_id = s.play_id and x.seat = s.seat and x.code = play_guest.code and x.user_id is null and x.left_at is null) then return null; end if;
    select x.laid into o from public.play_part x where x.play_id = s.play_id and x.part = play_guest.part;
    if o is null then raise exception 'no such part'; end if;
    if (o | play_guest.laid) <> o then
      update public.play_part x set laid = o | play_guest.laid, at = now(), by_seat = s.seat, help = x.help and x.seat is distinct from s.seat where x.play_id = s.play_id and x.part = play_guest.part;
      update public.play p set at = now(), done_at = case when p.done_at is null and not exists (select 1 from public.play_part x where x.play_id = s.play_id and x.laid < 16777215) then now() else p.done_at end where p.id = s.play_id;
      update public.play_seat x set joined_at = coalesce(x.joined_at, now()) where x.play_id = s.play_id and x.seat = s.seat;
    end if;
  end if;
  select jsonb_build_object('id', p.id, 'pic', p.pic, 'o', p.shape, 'n', p.n, 'sd', p.sd, 'cut', p.cut, 'secret', p.secret, 'word', p.word, 'began', p.began_at, 'at', p.at, 'done', p.done_at, 'from', m.name, 'to', s.name, 'seat', s.seat,
      'people', (select count(*) from public.play_seat x where x.play_id = p.id and x.left_at is null),
      'parts', (select jsonb_agg(jsonb_build_object('s', x.seat, 'l', x.laid, 'at', x.at, 'by', x.by_seat) order by x.part) from public.play_part x where x.play_id = p.id))
    into r from public.play p join public.circle_me m on m.user_id = p.maker_id
   where p.id = s.play_id and (p.done_at is null or exists (select 1 from public.play_part x where x.play_id = p.id and x.by_seat = s.seat));   -- a finished one shows itself only to who laid a piece in it
  return case when r is not null then jsonb_build_object('now', now(), 'game', r) end;
end $$;

-- a paper by its link, the same way. ink = the finished part. lines = bring the drawings too: of the own part always, of the others when the paper is open
create or replace function public.draw_guest(code text, part int default null, ink jsonb default null, strip jsonb default null, cols int[] default '{}', lines boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare c record; p public.draw_game; x public.draw_part; r jsonb; open boolean;
begin
  select * into c from public.draw_code(draw_guest.code);
  if c.g is null or c.grp then return null; end if;
  select * into p from public.draw_game y where y.id = c.g and y.kind = 'paper';
  if p.id is null then return null; end if;
  if draw_guest.part is not null and p.maker_id is distinct from auth.uid() then
    select * into p from public.draw_game y where y.id = c.g for update;
    if not exists (select 1 from public.draw_code(draw_guest.code) z where z.g = c.g and z.s = c.s) then return null; end if;
    select * into x from public.draw_part y where y.game_id = c.g and y.part = draw_guest.part;
    if x.game_id is null then raise exception 'no such part'; end if;
    if not (x.done and x.by_seat = c.s) then
      -- the same rules as for somebody with an account (draw_done): your own part, or a free one when you have drawn none
      if x.done and (x.was is distinct from c.s or x.gone) then raise exception 'taken'; end if;
      if not x.done and x.seat is distinct from c.s and (x.seat is not null or exists (select 1 from public.draw_part y where y.game_id = c.g and (y.by_seat = c.s or y.was = c.s))) then raise exception 'not free'; end if;
      if x.seat is null then update public.draw_part y set seat = null, ink = null where y.game_id = c.g and y.seat = c.s and not y.done; end if;
      update public.draw_part y set was = null, late = null where y.game_id = c.g and y.part = draw_guest.part;
      perform public.draw_put(c.g, draw_guest.part, c.s, draw_guest.ink, draw_guest.strip, draw_guest.cols);
      select * into p from public.draw_game y where y.id = c.g;
    end if;
  end if;
  r := public.draw_peek(draw_guest.code);
  open := p.done_at is not null and (r is null or not (r ->> 'late')::boolean);
  if open and not exists (select 1 from public.draw_part y where y.game_id = c.g and y.by_seat = c.s) then return null; end if;   -- it is finished, and nothing in it is yours
  if open then
    select jsonb_build_object('id', p.id, 'kind', p.kind, 'pic', p.pic, 'n', p.n, 'sd', p.sd, 'began', p.began_at, 'at', p.at, 'done', p.done_at, 'title', p.title, 'tby', p.title_seat, 'from', m.name, 'grp', false, 'to', (select s.name from public.draw_seat s where s.game_id = p.id and s.seat = c.s), 'late', false,
        'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', y.seat, 'maker', case when y.user_id = p.maker_id then true end, 'me', case when y.seat = c.s then true end, 'here', true, 'ember', case when y.ember then true end)) order by y.seat) from public.draw_seat y where y.game_id = p.id and (y.left_at is null or exists (select 1 from public.draw_part z where z.game_id = p.id and z.by_seat = y.seat))),
        'parts', (select jsonb_agg(jsonb_build_object('s', y.seat, 'by', y.by_seat, 'at', y.at, 'done', y.done, 'gone', y.gone, 'ink', case when draw_guest.lines and not y.gone then y.ink end, 'strip', null, 'cols', null) order by y.part) from public.draw_part y where y.game_id = p.id))
      into r from public.circle_me m where m.user_id = p.maker_id;
  elsif draw_guest.lines and r is not null then
    r := jsonb_set(r, '{parts}', (select jsonb_agg(case when y.by_seat = c.s and y.done then z.v || jsonb_build_object('ink', y.ink) else z.v end order by z.i) from jsonb_array_elements(r -> 'parts') with ordinality z(v, i) join public.draw_part y on y.game_id = c.g and y.part = z.i - 1));
  end if;
  return case when r is not null then jsonb_build_object('now', now(), 'game', r) end;
end $$;

revoke all on function public.play_guest(text, int, int) from public, anon, authenticated;
revoke all on function public.draw_guest(text, int, jsonb, jsonb, int[], boolean) from public, anon, authenticated;
grant execute on function public.play_guest(text, int, int) to anon, authenticated;
grant execute on function public.draw_guest(text, int, jsonb, jsonb, int[], boolean) to anon, authenticated;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'pieces with a link arrive' as what, has_function_privilege('anon', 'public.play_guest(text,integer,integer)', 'execute') as ok
union all select 'a part of the paper with a link arrives', has_function_privilege('anon', 'public.draw_guest(text,integer,jsonb,jsonb,integer[],boolean)', 'execute')
union all select 'the tables stay shut', not has_table_privilege('anon', 'public.play_seat', 'select') and not has_table_privilege('anon', 'public.draw_part', 'select')
union all select 'the inner part stays shut', not has_function_privilege('anon', 'public.draw_put(uuid,integer,smallint,jsonb,jsonb,integer[])', 'execute');
