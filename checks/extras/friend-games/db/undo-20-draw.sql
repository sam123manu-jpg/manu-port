-- takes migrate-20-draw back. Afterwards run migrate-15.sql once more: it puts the older functions back. No drawing is lost; the three new columns stay empty and do no harm
begin;
drop function if exists public.draw_old(timestamptz, int), public.draw_some(uuid[]), public.draw_yes(uuid), public.draw_look(uuid), public.draw_pass(uuid, int, jsonb);
update public.draw_part set was = null, late = null where was is not null;
commit;
