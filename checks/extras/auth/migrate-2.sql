-- Happy: v2 after Neon review (20 Dec). Adds a note per saved item; merge keeps existing rows.
alter table public.saves add column if not exists note text check (char_length(note) <= 280);

create or replace function public.merge_saves(items jsonb)
returns void language sql security invoker as $$
  insert into public.saves (user_id, slug, kind, title, created_at)
  select (select auth.uid()), x->>'slug', x->>'kind', left(x->>'title', 200),
         coalesce((x->>'at')::timestamptz, now())
  from jsonb_array_elements(items) x
  on conflict (user_id, slug) do nothing;
$$;

revoke execute on function public.merge_saves(jsonb) from anon, public;
grant execute on function public.merge_saves(jsonb) to authenticated;

-- Keep-alive target: a tiny public read that touches the database (no user data).
create or replace function public.ping() returns int language sql stable as $$ select 1 $$;
grant execute on function public.ping() to anon, authenticated;
