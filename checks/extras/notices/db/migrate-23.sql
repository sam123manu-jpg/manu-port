-- 23: news for the giver (petals, bird, bloom, back, hangs, of migrate-22) belongs to the switch "Gifts and notes". Only the one line in push_due changes
do $m$
declare s text := pg_get_functiondef('public.push_due(text, integer)'::regprocedure); a text := $q$g.kind in ('gift', 'seed', 'note', 'here')$q$; b text := $q$g.kind in ('gift', 'seed', 'note', 'here', 'petals', 'bird', 'bloom', 'back', 'hangs')$q$;
begin
  if position(b in s) > 0 then return; end if;
  if position(a in s) = 0 then raise exception 'push_due is different'; end if;
  execute replace(s, a, b);
end $m$;
