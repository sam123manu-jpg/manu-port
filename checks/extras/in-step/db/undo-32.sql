-- way back from migrate-32.sql: who has no account plays on their own phone only, until they sign in. What they laid or drew stays in the games.
-- The page keeps working: without these two functions it does what it did before.
begin;
drop function if exists public.play_guest(text, int, int);
drop function if exists public.draw_guest(text, int, jsonb, jsonb, int[], boolean);
commit;
notify pgrst, 'reload schema';
