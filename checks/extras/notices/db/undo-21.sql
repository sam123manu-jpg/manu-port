begin;
do $$ declare t text; begin foreach t in array array['flower_gift','moment_to','play_seat','draw_seat','play_part','play','draw_game','draw_guess','circle_wait'] loop execute format('drop trigger if exists push_see on public.%I', t); end loop; end $$;
drop function if exists public.push_see(), public.push_add(uuid, uuid, text, uuid, interval, timestamptz), public.push_yes(text, text, text, text, text), public.push_all(boolean), public.push_set(boolean, boolean, boolean, text, text), public.push_no(text), public.push_due(text, integer), public.push_gone(text, text[]), public.push_ok(text);
drop table if exists public.push_news, public.push_on, public.push_me, public.push_key;
notify pgrst, 'reload schema';
commit;
