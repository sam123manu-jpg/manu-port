-- the way back from migrate-44. Deletes the names and families of flowers. The flowers themselves stay.
begin;
set local lock_timeout = '4s';
delete from public.glad where kind = 'back' and x ->> 'kin' = '1';
CREATE OR REPLACE FUNCTION public.flower_json(u uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select jsonb_build_object(
    'links', public.flower_links(u),
    'spots', coalesce((select jsonb_agg(public.flower_who(u, s.friend_id) || jsonb_build_object('id', s.id, 'parts', s.parts, 'at', s.at) order by s.at desc) from public.flower_spot s where s.owner_id = u), '[]'::jsonb),
    'come', coalesce((select jsonb_agg(public.flower_who(u, g.from_id) || jsonb_build_object('id', g.id, 'k', g.k, 'a', g.a, 'sp', g.sp, 'tell', g.tell, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'via', (select l.code from public.flower_link l where l.id = g.via), 'at', g.given_at) order by g.given_at desc)
               from public.flower_gift g where g.to_id = u and g.got_at is null and g.no_at is null), '[]'::jsonb),
    -- the shelves in the cabin: the last six bunches of each friend. Here they stay fresh, whatever happens in the garden
    'shelf', coalesce((select jsonb_agg(public.flower_who(u, q.from_id) || jsonb_build_object('id', q.id, 'k', q.k, 'a', q.a, 'tell', q.tell, 'r', q.r, 'v', q.v, 'line', coalesce(q.line, ''), 'at', q.given_at) order by q.given_at desc)
               from (select g.*, row_number() over (partition by g.from_id order by g.given_at desc) n from public.flower_gift g where g.to_id = u and g.got_at is not null and g.kept) q where q.n <= 500), '[]'::jsonb),
    'gave', coalesce((select jsonb_agg(q.j order by q.t desc) from (select g.given_at t, jsonb_strip_nulls(jsonb_build_object('id', g.id, 'to', g.to_id, 'name', case when g.to_id is null then g.name else public.flower_who(u, g.to_id) ->> 'name' end,
                 'k', g.k, 'a', g.a, 'sp', nullif(g.sp, ''), 'tell', g.tell, 'r', g.r, 'v', g.v, 'line', coalesce(g.line, ''), 'at', g.given_at, 'got', case when not g.hush then g.got_at end, 'code', case when g.to_id is null then g.code end)) j
               from public.flower_gift g where g.from_id = u and g.via is null order by g.given_at desc limit 300) q), '[]'::jsonb),
    'pages', coalesce((select jsonb_agg(q.j order by q.t desc) from (select p.at t, public.flower_who(u, p.friend_id) || jsonb_build_object('id', p.id, 'm', p.m, 'r', p.r, 'line', coalesce(p.line, ''), 'at', p.at) j
               from public.flower_page p where p.owner_id = u order by p.at desc limit 300) q), '[]'::jsonb),
    -- your flowers in the garden of a friend. Only good news, and only of people you still know
    'news', coalesce((select jsonb_agg(public.flower_who(u, s.owner_id) || jsonb_build_object('what', s.what, 'at', s.new_at, 'k', (select p ->> 'k' from jsonb_array_elements(s.parts) with ordinality e(p, i) where p ->> 'own' is null order by i limit 1)) order by s.new_at desc)
               from public.flower_spot s where s.friend_id = u and s.new_at > coalesce(s.told_at, '-infinity') and public.cir_linked(u, s.owner_id)
                and exists (select 1 from jsonb_array_elements(s.parts) p where p ->> 'own' is null)), '[]'::jsonb)) $function$
;
drop function if exists public.flower_kin_see(uuid), public.flower_kin_on(uuid,jsonb), public.flower_kin_put(jsonb), public.flower_kin_map(uuid,jsonb), public.flower_kin_out(uuid,public.flower_kin);
alter table public.flower_gift drop column if exists kn;
alter table public.flower_link drop column if exists kn;
drop table if exists public.flower_kin;
notify pgrst, 'reload schema';
commit;
