-- Manu's desk shows drawings that people reported (table draw_flag, migrate-15.sql). Runs after migrate-15.sql. Safe to run twice. Way back: undo-16.sql
-- Nothing new is stored. No names, no emails, no ids of people leave the database: a person is only "1", "2" within one drawing.
begin;

-- several people can report the same drawing: that is one line here. Shown is the fullest copy, so nobody can hide by taking the drawing back after the first report
create or replace function public.desk_reports() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.desk_only();
  return jsonb_build_object(
    'total', (select count(distinct f.game_id) from public.draw_flag f),
    'list', coalesce((select jsonb_agg(jsonb_build_object(
        'g', w.game_id, 'at', w.first, 'upto', w.last, 'people', w.people,
        'kind', w.what->>'kind', 'pic', w.what->>'pic', 'word', w.what->>'word', 'title', w.what->>'title',
        'here', exists (select 1 from public.draw_part x where x.game_id = w.game_id and x.done and not x.gone),
        'parts', coalesce((select jsonb_agg(jsonb_build_object('who', array_position(w.who, e.v->>'by'), 'ink', e.v->'ink',
             'again', (select count(distinct o.game_id) from public.draw_flag o where o.game_id <> w.game_id and o.what->'parts' @> jsonb_build_array(jsonb_build_object('by', e.v->>'by')))) order by e.i)
           from jsonb_array_elements(w.parts) with ordinality e(v, i)), '[]'::jsonb),
        'lines', coalesce((select jsonb_agg(jsonb_build_object('who', array_position(w.who, e.v->>'by'), 'body', e.v->>'body') order by e.i)
           from jsonb_array_elements(w.lines) with ordinality e(v, i)), '[]'::jsonb)) order by w.first, w.game_id)
      from (select k.*, (select array_agg(z.b order by z.i) from (select a.v->>'by' b, min(a.i) i from jsonb_array_elements(k.parts || k.lines) with ordinality a(v, i) where a.v->>'by' is not null group by 1) z) who
        from (select distinct on (f.game_id) f.game_id, f.what,
                case when jsonb_typeof(f.what->'parts') = 'array' then f.what->'parts' else '[]'::jsonb end parts,
                case when jsonb_typeof(f.what->'lines') = 'array' then f.what->'lines' else '[]'::jsonb end lines,
                min(f.at) over (partition by f.game_id) first, max(f.at) over (partition by f.game_id) last,
                (select count(distinct d.user_id) from public.draw_flag d where d.game_id = f.game_id) people
              from public.draw_flag f order by f.game_id, length(f.what::text) desc, f.id desc) k
        order by k.first, k.game_id limit 12) w), '[]'::jsonb));
end $$;

-- nothing wrong with it: Manu's copy goes. upto = the newest report on the page. What came in after that stays
create or replace function public.desk_report_close(g uuid, upto timestamptz) returns integer
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  perform public.desk_only();
  delete from public.draw_flag f where f.game_id = g and f.at <= upto; get diagnostics n = row_count; return n;
end $$;

-- take it away for everyone, the same way as when somebody takes back their own drawing (draw_undo). A paper that is not finished goes as a whole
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

revoke all on function public.desk_reports(), public.desk_report_close(uuid, timestamptz), public.desk_report_take(uuid, timestamptz) from public, anon;
grant execute on function public.desk_reports(), public.desk_report_close(uuid, timestamptz), public.desk_report_take(uuid, timestamptz) to authenticated;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'three functions, visitors can not call them' as what, (select count(*) = 3 and bool_and(p.prosecdef and not has_function_privilege('anon', p.oid, 'execute') and has_function_privilege('authenticated', p.oid, 'execute')) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('desk_reports','desk_report_close','desk_report_take')) as ok
union all select 'each one asks first if it is Manu', (select bool_and(p.prosrc like '%perform public.desk_only();%') from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('desk_reports','desk_report_close','desk_report_take'))
union all select 'the reports themselves stay shut', not has_table_privilege('authenticated', 'public.draw_flag', 'select') and not has_table_privilege('anon', 'public.draw_flag', 'select');
