-- Happember: families of flowers (2 Jan 2027). migrate-44. Needs migrate-42 and 43. Who runs one of them once more has to run this one once more too.
-- One new table (flower_kin: a flower that somebody made out of two others, its name, its maker and its parents), one new column on flower_gift and flower_link (kn), three functions that the page calls.
-- No row is deleted. The page of today works with it, and the new page works without it (then families stay on the phone).
-- Safe to run twice. Way back: undo-44.sql
begin;
set local lock_timeout = '4s';
do $$ begin if to_regprocedure('public.flower_links(uuid)') is null then raise exception 'migrate-43 is missing'; end if; end $$;
create or replace function pg_temp.more(f text, a text, b text) returns void language plpgsql as $m$
declare s text := pg_get_functiondef(f::regprocedure);
begin
  if position(b in s) > 0 then return; end if;
  if (length(s) - length(replace(s, a, ''))) / length(a) <> 1 then raise exception '% is different: %', f, a; end if;
  execute replace(s, a, b);
end $m$;

-- k = the kind (shape and colours). pa, pb = the parents when they have a family of their own, ka, kb = their kinds. by_id empty = the account is gone, the flower stays
create table if not exists public.flower_kin (
  id uuid primary key, by_id uuid references auth.users(id) on delete set null, k text not null check (k ~ '^[A-Za-z]{2}$'), t text check (t is null or char_length(t) between 1 and 18),
  ka text not null check (ka ~ '^[A-Za-z]{1,2}$'), kb text not null check (kb ~ '^[A-Za-z]{1,2}$'),
  pa uuid references public.flower_kin(id) on delete set null, pb uuid references public.flower_kin(id) on delete set null, at timestamptz not null default now());
create index if not exists flower_kin_by on public.flower_kin(by_id, at desc);
create index if not exists flower_kin_pa on public.flower_kin(pa) where pa is not null;
create index if not exists flower_kin_pb on public.flower_kin(pb) where pb is not null;
alter table public.flower_kin enable row level security;
-- fx = it went to somebody with this name: the name stays. late = it got its name only after it was given: then only friends read it
alter table public.flower_kin add column if not exists fx boolean not null default false;
alter table public.flower_kin add column if not exists late boolean not null default false;
revoke all on public.flower_kin from public, anon, authenticated;
-- {"uL": "the flower it is"}: for each mixed kind in the bunch
alter table public.flower_gift add column if not exists kn jsonb check (kn is null or jsonb_typeof(kn) = 'object' and length(kn::text) <= 700);
alter table public.flower_link add column if not exists kn jsonb check (kn is null or jsonb_typeof(kn) = 'object' and length(kn::text) <= 700);

-- one flower as u may see it. The maker has a name only for friends, others read "from a friend" on the page
create or replace function public.flower_kin_out(u uuid, x public.flower_kin) returns jsonb language sql stable security definer set search_path = '' as $f$
  select jsonb_strip_nulls(jsonb_build_object('i', x.id, 'k', x.k, 't', case when not x.late or x.by_id = u or public.cir_linked(u, x.by_id) then x.t end, 'fx', case when x.fx then true end, 'at', x.at, 'me', case when x.by_id = u then true end,
    'by', case when x.by_id <> u and public.cir_linked(u, x.by_id) then nullif(public.flower_who(u, x.by_id) ->> 'name', '') end,
    'a', array_to_json(array_remove(array[x.ka, x.pa::text], null))::jsonb, 'b', array_to_json(array_remove(array[x.kb, x.pb::text], null))::jsonb)) $f$;
create or replace function public.flower_kin_map(u uuid, kn jsonb) returns jsonb language sql stable security definer set search_path = '' as $f$
  select jsonb_object_agg(e.key, public.flower_kin_out(u, x)) from jsonb_each_text(case when jsonb_typeof(flower_kin_map.kn) = 'object' then flower_kin_map.kn else '{}'::jsonb end) e join public.flower_kin x on x.id::text = e.value $f$;

-- the page tells which flowers you made. The same flower again = a new name. Whoever made a parent hears of the child, once
create or replace function public.flower_kin_put(l jsonb) returns int language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); e jsonb; x public.flower_kin; w uuid; n int := 0; nm text; p uuid[];
begin
  if jsonb_typeof(l) <> 'array' or jsonb_array_length(l) > 12 then raise exception 'bad list'; end if;
  for e in select * from jsonb_array_elements(l) loop
    if coalesce(e ->> 'i', '') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then raise exception 'bad id'; end if;
    nm := nullif(left(btrim(regexp_replace(coalesce(e ->> 't', ''), '[<>{}[:cntrl:][:space:]]+', ' ', 'g')), 18), '');
    select * into x from public.flower_kin z where z.id = (e ->> 'i')::uuid;
    if x.id is not null then
      if x.by_id = u and x.t is distinct from nm and nm is not null and not (x.fx and x.t is not null) then update public.flower_kin z set t = nm, late = x.fx where z.id = x.id; n := n + 1; end if;
      continue;
    end if;
    if (select count(*) from public.flower_kin z where z.by_id = u) >= 400 or (select count(*) from public.flower_kin z where z.by_id = u and z.at > now() - interval '24 hours') >= 60 then raise exception 'too many today'; end if;
    p := array(select case when e -> c ->> 1 ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then (select z.id from public.flower_kin z where z.id = (e -> c ->> 1)::uuid and z.k = e -> c ->> 0) end from unnest(array['a', 'b']) with ordinality q(c, o) order by o);
    insert into public.flower_kin (id, by_id, k, t, ka, kb, pa, pb) values ((e ->> 'i')::uuid, u, e ->> 'k', nm, e -> 'a' ->> 0, e -> 'b' ->> 0, p[1], p[2]) returning * into x;
    n := n + 1;
    for w in select distinct z.by_id from public.flower_kin z where z.id = any(p) and z.by_id is not null and z.by_id <> u loop
      -- on a heavy day, or when u opened every bunch with this flower quietly, nobody hears of the child
      continue when e ->> 'q' = '1' or (exists (select 1 from public.flower_gift z join public.flower_kin y on y.id = any(p) and y.by_id = w and z.kn ->> y.k = y.id::text where z.to_id = u and z.from_id = w and z.hush)
        and not exists (select 1 from public.flower_gift z join public.flower_kin y on y.id = any(p) and y.by_id = w and z.kn ->> y.k = y.id::text where z.to_id = u and z.from_id = w and not z.hush));
      perform public.glad_add(w, u, 'back', x.id, 'gift', '~' || x.k || '5', 1, jsonb_strip_nulls(jsonb_build_object('kin', 1, 'p', (select z.t from public.flower_kin z where z.id = any(p) and z.by_id = w order by z.t nulls last limit 1))));
    end loop;
  end loop;
  return n;
end $f$;
-- a bunch, a seed or a link that I just gave: which flowers are in it
create or replace function public.flower_kin_on(g uuid, kn jsonb) returns boolean language plpgsql security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); m jsonb;
begin
  m := (select jsonb_object_agg(q.key, q.value) from (select e.key, e.value from jsonb_each_text(case when jsonb_typeof(flower_kin_on.kn) = 'object' then flower_kin_on.kn else '{}'::jsonb end) e join public.flower_kin x on x.id::text = e.value and x.k = e.key limit 12) q);
  if m is null then return false; end if;
  update public.flower_gift z set kn = m where z.id = flower_kin_on.g and z.from_id = u and z.kn is null;
  if found then update public.flower_kin z set fx = true where z.by_id = u and not z.fx and z.id::text in (select e.value from jsonb_each_text(m) e); return true; end if;
  update public.flower_link z set kn = m where z.id = flower_kin_on.g and z.from_id = u and z.kn is null;
  if not found then return false; end if;
  update public.flower_kin z set fx = true where z.by_id = u and not z.fx and z.id::text in (select e.value from jsonb_each_text(m) e);
  return true;
end $f$;
-- one flower, its two parents, and its children: mine and those of my friends
create or replace function public.flower_kin_see(i uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $f$
declare u uuid := public.flower_me(); x public.flower_kin;
begin
  select * into x from public.flower_kin z where z.id = flower_kin_see.i;
  if x.id is null then return null; end if;
  return jsonb_build_object('me', public.flower_kin_out(u, x),
    'up', coalesce((select jsonb_agg(public.flower_kin_out(u, z)) from public.flower_kin z where z.id in (x.pa, x.pb)), '[]'::jsonb),
    'down', coalesce((select jsonb_agg(q.j order by q.at desc) from (select z.at, public.flower_kin_out(u, z) j from public.flower_kin z where (z.pa = x.id or z.pb = x.id) and (z.by_id = u or public.cir_linked(u, z.by_id)) order by z.at desc limit 12) q), '[]'::jsonb));
end $f$;

select pg_temp.more('public.flower_json(uuid)', $q$'id', g.id, 'k', g.k, 'a', g.a, 'sp', g.sp, 'tell'$q$, $q$'id', g.id, 'k', g.k, 'kn', public.flower_kin_map(u, coalesce(g.kn, (select l.kn from public.flower_link l where l.id = g.via))), 'a', g.a, 'sp', g.sp, 'tell'$q$);
select pg_temp.more('public.flower_json(uuid)', $q$'id', q.id, 'k', q.k, 'a', q.a,$q$, $q$'id', q.id, 'k', q.k, 'kn', public.flower_kin_map(u, coalesce(q.kn, (select l.kn from public.flower_link l where l.id = q.via))), 'a', q.a,$q$);

do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and p.proname ~ '^flower_kin' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n in ('flower_kin_put', 'flower_kin_on', 'flower_kin_see') then execute format('grant execute on function %s to authenticated', f.s); end if;
  end loop; end $$;
notify pgrst, 'reload schema';
commit;
