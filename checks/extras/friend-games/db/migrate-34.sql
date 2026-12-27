-- Happember: a guess without an account is kept (27 Dec 2026). Before, it lay only in that one browser: whoever closed a private window lost it, and the one who drew never heard of it.
-- Now the server keeps it under a random number of that phone. The one who drew sees it at once and gets the usual notice. Signing in on that phone, or saying "Yes, that was me" with the same link, makes it yours.
-- Runs after migrate-31.sql. Safe to run twice. Way back: undo-34.sql. The page of before keeps working: without a number nothing is kept, as before.
begin;
set local lock_timeout = '4s';
alter table public.draw_seat add column if not exists guest uuid;      -- the number of a phone without an account. Never sent to anybody
create unique index if not exists draw_seat_guest on public.draw_seat (guest) where guest is not null;

drop function if exists public.draw_ask(text, text, integer);
drop function if exists public.draw_ask(text, text, integer, uuid, boolean);
drop function if exists public.draw_iam(uuid, text);
-- a guess without an account. key = the number of that phone, name = the first name they gave: then it is kept. Without a name nobody gets a seat. word empty = "tell me". pick = one of the nine words
create or replace function public.draw_ask(code text, word text default null, step int default 1, key uuid default null, pick boolean default false, name text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare c record; p public.draw_game; q public.draw_guess; n smallint; hit boolean; r jsonb; t text := public.draw_free(draw_ask.word, 60); me text := public.draw_free(draw_ask.name, 24);
begin
  select * into c from public.draw_code(draw_ask.code);
  if c.g is null then return null; end if;
  select * into p from public.draw_game y where y.id = c.g and y.kind = 'guess';
  if p.id is null then return null; end if;
  hit := t is not null and public.draw_hit(t, p.word);
  r := jsonb_build_object('right', hit) || case when hit then jsonb_build_object('word', p.word) else '{}'::jsonb end;   -- whoever knows it sees it written
  if draw_ask.key is null then return r; end if;
  perform 1 from public.draw_game y where y.id = p.id for update;
  select x.seat into n from public.draw_seat x where x.guest = draw_ask.key;
  if n is not null and not exists (select 1 from public.draw_seat x where x.guest = draw_ask.key and x.game_id = p.id and x.user_id is null and x.left_at is null) then return r || '{"kept": false}'; end if;
  if n is null then
    if c.grp then
      if me is null then return r || '{"kept": false}'; end if;
      -- one link for many: a seat of its own, at most five of them for each drawing. It takes no place away from a friend with an account
      if (select count(*) from public.draw_seat x where x.game_id = p.id and x.guest is not null and x.code is null) >= 5 then return r || '{"kept": false}'; end if;
      select (max(x.seat) + 1)::smallint into n from public.draw_seat x where x.game_id = p.id;
      if n > 30 then return r || '{"kept": false}'; end if;
      insert into public.draw_seat (game_id, seat, guest, name, joined_at) values (p.id, n, draw_ask.key, me, now());
    else
      -- the link of one friend: the first phone has it. A second one plays along, and nothing of it is kept
      update public.draw_seat x set guest = draw_ask.key, name = coalesce(x.name, me), joined_at = now() where x.game_id = p.id and x.seat = c.s and x.user_id is null and x.guest is null returning x.seat into n;
      if n is null then return r || '{"kept": false}'; end if;
    end if;
  end if;
  insert into public.draw_guess (game_id, seat, step) values (p.id, n, 3) on conflict do nothing;
  update public.draw_guess y set step = greatest(y.step, least(10, draw_ask.step)) where y.game_id = p.id and y.seat = n and y.right_at is null and y.gave_at is null returning * into q;
  if q.game_id is null then return r || '{"kept": true}'; end if;
  if t is null then update public.draw_guess y set gave_at = now(), step = 10 where y.game_id = p.id and y.seat = n;
  elsif draw_ask.pick then
    if hit then update public.draw_guess y set right_at = now(), step = greatest(1, least(10, draw_ask.step)) where y.game_id = p.id and y.seat = n;
    elsif t = any (p.opts) and not exists (select 1 from jsonb_array_elements(q.words) z where z ->> 0 = t) then update public.draw_guess y set words = y.words || jsonb_build_array(jsonb_build_array(t, y.step)) where y.game_id = p.id and y.seat = n; end if;
  elsif (select count(*) from jsonb_array_elements(q.said) z where (z ->> 1)::int = q.step) < 3 or hit then
    update public.draw_guess y set said = y.said || jsonb_build_array(case when hit then jsonb_build_array(t, y.step, 1) else jsonb_build_array(t, y.step) end), right_at = case when hit then now() end where y.game_id = p.id and y.seat = n;
  end if;
  update public.draw_game y set at = now() where y.id = p.id;
  perform public.draw_care(p.id);
  return r || jsonb_build_object('kept', true) || case when t is null then jsonb_build_object('word', p.word) else '{}'::jsonb end;   -- "tell me": it is kept that they gave up
end $$;
-- "Were you this person?": what was guessed with this link under the same first name, by somebody without an account. Only when it happened and how many tries, never the guesses
create or replace function public.draw_who(code text, name text) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('s', x.seat, 'name', x.name, 'at', coalesce(q.right_at, q.gave_at, x.joined_at), 'n', jsonb_array_length(q.said) + jsonb_array_length(q.words), 'right', q.right_at is not null) order by x.joined_at desc), '[]'::jsonb)
  from public.draw_code(draw_who.code) c join public.draw_seat x on x.game_id = c.g join public.draw_guess q on q.game_id = x.game_id and q.seat = x.seat
  where c.grp and x.guest is not null and x.code is null and x.user_id is null and x.left_at is null and lower(btrim(x.name)) = lower(btrim(draw_who.name)) $$;

-- a guess gets its person: the one who drew hears it like any other guess, and the laughs it got so far count for them
create or replace function public.draw_found(g uuid, s smallint, u uuid) returns void language plpgsql security definer set search_path = '' as $$
declare v record; p public.draw_game;
begin
  update public.draw_guess q set right_at = null where q.game_id = g and q.seat = s and q.right_at is not null;
  if found then update public.draw_guess q set right_at = now() where q.game_id = g and q.seat = s; end if;
  select * into p from public.draw_game y where y.id = g;
  for v in select y.user_id by_, t.body from public.draw_vote x join public.draw_seat y on y.game_id = g and y.seat = x.seat and y.user_id is not null join public.draw_texts(g) t on t.seat = x.to_seat and t.i = x.i where x.game_id = g and x.to_seat = s loop
    perform public.laugh_add(v.by_, u, 'draw', g, v.body, case when p.own then p.word else replace(p.word, '-', ' ') end, case when p.own then p.maker_id end); end loop;
  update public.draw_game y set at = now() where y.id = g;
  perform public.draw_care(g);
end $$;
-- the guess of seat a goes to seat b, which has said nothing yet
create or replace function public.draw_merge(g uuid, a smallint, b smallint, u uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.draw_guess q where q.game_id = g and q.seat = b and (q.right_at is not null or q.gave_at is not null or q.said <> '[]' or q.words <> '[]'))
    or not exists (select 1 from public.draw_guess q where q.game_id = g and q.seat = a) then return false; end if;
  delete from public.draw_guess q where q.game_id = g and q.seat = b;
  update public.draw_guess q set seat = b where q.game_id = g and q.seat = a;
  update public.draw_vote v set to_seat = b where v.game_id = g and v.to_seat = a;
  delete from public.draw_seat x where x.game_id = g and x.seat = a;
  update public.draw_seat x set joined_at = now() where x.game_id = g and x.seat = b;
  perform public.draw_found(g, b, u);
  return true;
end $$;

drop function if exists public.draw_sit(text);
create or replace function public.draw_sit(code text, key uuid default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c record; k uuid; h uuid; x public.draw_seat; m smallint;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- what this phone guessed before it had an account
  if draw_sit.key is not null then
    select * into x from public.draw_seat y where y.guest = draw_sit.key and y.user_id is null and y.left_at is null;
    if x.game_id is not null then
      select p.maker_id into k from public.draw_game p where p.id = x.game_id for update;
      m := public.draw_mine(x.game_id);
      if k = u then return public.draw_out(x.game_id); end if;
      if m is not null then perform public.draw_merge(x.game_id, x.seat, m, u); return public.draw_out(x.game_id); end if;
      if not public.cir_linked(k, u) or exists (select 1 from public.draw_seat y where y.game_id = x.game_id and y.user_id = u) then return null; end if;
      if x.code is null then update public.draw_game p set free = greatest(p.free - 1, 0), code = case when p.free > 1 then p.code end where p.id = x.game_id; end if;
      update public.draw_seat y set user_id = u, name = null, guest = null, code = coalesce(y.code, draw_sit.code), joined_at = now() where y.game_id = x.game_id and y.seat = x.seat;
      perform public.draw_found(x.game_id, x.seat, u);
      return public.draw_out(x.game_id, true);
    end if;
  end if;
  -- already in, with this very link or before
  select y.game_id into h from public.draw_seat y where y.code = draw_sit.code and y.user_id = u; if h is not null then return public.draw_out(h); end if;
  select * into c from public.draw_code(draw_sit.code);
  if c.g is null then return null; end if;
  select p.maker_id into k from public.draw_game p where p.id = c.g for update;
  if k = u or public.draw_mine(c.g) is not null then return public.draw_out(c.g); end if;
  if not public.cir_linked(k, u) or exists (select 1 from public.draw_seat y where y.game_id = c.g and y.user_id = u) then return null; end if;
  select * into c from public.draw_code(draw_sit.code);   -- once more, now that nobody else can take it
  if c.g is null then return null; end if;
  if c.grp then
    insert into public.draw_seat (game_id, seat, user_id, code, joined_at) values (c.g, c.s, u, draw_sit.code, now());
    update public.draw_game p set free = p.free - 1, code = case when p.free > 1 then p.code end, at = now() where p.id = c.g;
  else
    -- the link of one friend: what was guessed with it on another phone is theirs
    update public.draw_seat y set user_id = u, name = null, guest = null, joined_at = now() where y.game_id = c.g and y.seat = c.s;
    update public.draw_game p set at = now() where p.id = c.g;
    perform public.draw_found(c.g, c.s, u);
  end if;
  return public.draw_out(c.g, true);
end $$;
-- "Yes, that was me": a guess that came by the link for a group, from a window that is gone
create or replace function public.draw_claim(g uuid, s int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); m smallint := public.draw_mine(g); k uuid;
begin
  if m is null then raise exception 'no seat'; end if;
  select p.maker_id into k from public.draw_game p where p.id = g for update;
  if k = u or not exists (select 1 from public.draw_seat x where x.game_id = g and x.seat = draw_claim.s and x.guest is not null and x.code is null and x.user_id is null and x.left_at is null)
    or not public.draw_merge(g, draw_claim.s::smallint, m, u) then raise exception 'not free'; end if;
  return public.draw_out(g, true);
end $$;

-- four small places in functions that stay as they are otherwise
do $m$
declare s text; r record;
begin
  for r in select * from (values
    ('public.draw_json(uuid,uuid,boolean)', $q$'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end$q$, $q$'guest', case when s.guest is not null and s.user_id is null then true end, 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null and s.guest is null) then true end$q$),
    ('public.draw_json(uuid,uuid,boolean)', $q$then jsonb_build_object('fun', public.draw_fun(z.id, z.me)) else '{}'::jsonb end$q$, $q$then jsonb_build_object('fun', public.draw_fun(z.id, z.me)) when z.kind = 'guess' then jsonb_build_object('lost', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat, 'at', coalesce(q.right_at, q.gave_at, x.joined_at), 'n', jsonb_array_length(q.said) + jsonb_array_length(q.words), 'right', q.right_at is not null, 'name', x.name) order by x.joined_at desc) from public.draw_seat x join public.draw_guess q on q.game_id = x.game_id and q.seat = x.seat where x.game_id = z.id and x.guest is not null and x.code is null and x.user_id is null and x.left_at is null), '[]'::jsonb)) else '{}'::jsonb end$q$),
    ('public.draw_peek(text)', $q$'from', m.name, 'late'$q$, $q$'from', m.name, 'grp', c.grp, 'to', case when not c.grp then (select s.name from public.draw_seat s where s.game_id = p.id and s.seat = c.s) end, 'late'$q$),
    ('public.draw_texts(uuid)', $q$s.left_at is null and s.user_id is not null$q$, $q$s.left_at is null and (s.user_id is not null or s.guest is not null)$q$)) v(f, a, b) loop
    s := pg_get_functiondef(r.f::regprocedure);
    if position(r.b in s) > 0 then continue; end if;
    if (length(s) - length(replace(s, r.a, ''))) / length(r.a) <> 1 then raise exception '% is different', r.f; end if;
    execute replace(s, r.a, r.b);
  end loop;
end $m$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('draw_ask', 'draw_who', 'draw_found', 'draw_merge', 'draw_sit', 'draw_claim') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('draw_sit', 'draw_claim') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('draw_ask', 'draw_who') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'a guess without an account can be kept' as what, has_function_privilege('anon', 'public.draw_ask(text,text,integer,uuid,boolean,text)', 'execute') as ok
union all select 'only with an account it gets a person', not has_function_privilege('anon', 'public.draw_claim(uuid,integer)', 'execute') and not has_function_privilege('anon', 'public.draw_sit(text,uuid)', 'execute')
union all select 'the inner parts are shut', not has_function_privilege('authenticated', 'public.draw_merge(uuid,smallint,smallint,uuid)', 'execute') and not has_function_privilege('authenticated', 'public.draw_found(uuid,smallint,uuid)', 'execute')
union all select 'the list knows them', position('''lost''' in pg_get_functiondef('public.draw_json(uuid,uuid,boolean)'::regprocedure)) > 0;
