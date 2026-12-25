-- Happy: Kept thumbnails (20 Dec). Picture URL per saved card so Kept looks the same on every device.
alter table public.saves add column if not exists img text check (img is null or (char_length(img) <= 500 and (img like 'https://%' or img like 's/img/%')));

create or replace function public.merge_saves(items jsonb)
returns void language sql security invoker as $$
  insert into public.saves (user_id, slug, kind, title, img, created_at)
  select (select auth.uid()), x->>'slug', x->>'kind', left(x->>'title', 200),
         nullif(x->>'img',''), coalesce((x->>'at')::timestamptz, now())
  from jsonb_array_elements(items) x
  on conflict (user_id, slug) do nothing;
$$;
revoke execute on function public.merge_saves(jsonb) from anon, public;
grant execute on function public.merge_saves(jsonb) to authenticated;
