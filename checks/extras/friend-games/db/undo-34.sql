-- way back from migrate-34.sql: a guess without an account lies only in its own browser again. What was kept stays in the tables, unseen, and comes back with the change
begin;
drop function if exists public.draw_claim(uuid, integer);
drop function if exists public.draw_who(text, text);
drop function if exists public.draw_ask(text, text, integer, uuid, boolean, text);
drop function if exists public.draw_sit(text, uuid);
drop function if exists public.draw_merge(uuid, smallint, smallint, uuid);
drop function if exists public.draw_found(uuid, smallint, uuid);
create or replace function public.draw_ask(code text, word text, step int default 1) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('right', public.draw_hit(draw_ask.word, p.word)) from public.draw_code(draw_ask.code) c join public.draw_game p on p.id = c.g and p.kind = 'guess' $$;
create or replace function public.draw_sit(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); c record; k uuid; h uuid;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- already in, with this very link or before
  select x.game_id into h from public.draw_seat x where x.code = draw_sit.code and x.user_id = u; if h is not null then return public.draw_out(h); end if;
  select * into c from public.draw_code(draw_sit.code);
  if c.g is null then return null; end if;
  select p.maker_id into k from public.draw_game p where p.id = c.g for update;
  if k = u or public.draw_mine(c.g) is not null then return public.draw_out(c.g); end if;
  if not public.cir_linked(k, u) or exists (select 1 from public.draw_seat x where x.game_id = c.g and x.user_id = u) then return null; end if;
  select * into c from public.draw_code(draw_sit.code);   -- once more, now that nobody else can take it
  if c.g is null then return null; end if;
  if c.grp then
    insert into public.draw_seat (game_id, seat, user_id, code, joined_at) values (c.g, c.s, u, draw_sit.code, now());
    update public.draw_game p set free = p.free - 1, code = case when p.free > 1 then p.code end, at = now() where p.id = c.g;
  else
    update public.draw_seat x set user_id = u, name = null, joined_at = now() where x.game_id = c.g and x.seat = c.s;
    update public.draw_game p set at = now() where p.id = c.g;
  end if;
  return public.draw_out(c.g, true);
end $$;
do $m$
declare s text; r record;
begin
  for r in select * from (values
    ('public.draw_json(uuid,uuid,boolean)', $q$'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end$q$, $q$'guest', case when s.guest is not null and s.user_id is null then true end, 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null and s.guest is null) then true end$q$),
    ('public.draw_json(uuid,uuid,boolean)', $q$then jsonb_build_object('fun', public.draw_fun(z.id, z.me)) else '{}'::jsonb end$q$, $q$then jsonb_build_object('fun', public.draw_fun(z.id, z.me)) when z.kind = 'guess' then jsonb_build_object('lost', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat, 'at', coalesce(q.right_at, q.gave_at, x.joined_at), 'n', jsonb_array_length(q.said) + jsonb_array_length(q.words), 'right', q.right_at is not null, 'name', x.name) order by x.joined_at desc) from public.draw_seat x join public.draw_guess q on q.game_id = x.game_id and q.seat = x.seat where x.game_id = z.id and x.guest is not null and x.code is null and x.user_id is null and x.left_at is null), '[]'::jsonb)) else '{}'::jsonb end$q$),
    ('public.draw_peek(text)', $q$'from', m.name, 'late'$q$, $q$'from', m.name, 'grp', c.grp, 'to', case when not c.grp then (select s.name from public.draw_seat s where s.game_id = p.id and s.seat = c.s) end, 'late'$q$),
    ('public.draw_texts(uuid)', $q$s.left_at is null and s.user_id is not null$q$, $q$s.left_at is null and (s.user_id is not null or s.guest is not null)$q$)) v(f, a, b) loop
    s := pg_get_functiondef(r.f::regprocedure);
    if position(r.b in s) = 0 then continue; end if;
    if (length(s) - length(replace(s, r.b, ''))) / length(r.b) <> 1 then raise exception '% is different', r.f; end if;
    execute replace(s, r.b, r.a);
  end loop;
end $m$;
revoke all on function public.draw_ask(text, text, integer), public.draw_sit(text) from public, anon, authenticated;
grant execute on function public.draw_ask(text, text, integer) to anon, authenticated;
grant execute on function public.draw_sit(text) to authenticated;
commit;
notify pgrst, 'reload schema';
