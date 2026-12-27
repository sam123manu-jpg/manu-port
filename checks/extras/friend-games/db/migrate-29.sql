-- Happember: Imposter by the Fire (27 Dec 2026). A game in rounds on the common ground of migrate-28. NOT RUN on the real database yet.
-- Runs after migrate-28.sql. Safe to run twice. Way back: undo-29.sql
-- Everybody answers the same question, in secret, but one friend gets another one and does not know it. Two evenings make one round:
--   ask     until the first evening at seven: everybody answers. Nobody hears who has answered
--   argue   until the next one: all answers are open, under the question that most people got. Everybody writes up to three lines and points at somebody, or at nobody
--   done    who it was. One laugh each. In the same moment the next question is there
-- Some rounds have nobody. The one who was chosen and did not answer: also a round with nobody.
-- The question of the odd one never leaves the server before the end, except to the odd one, and there as "your question", like for everybody.
begin;
set local lock_timeout = '4s';
insert into public.ring_kind (kind, least, most, places) values ('fire', 4, 6, 6) on conflict (kind) do update set least = excluded.least, most = excluded.most, places = excluded.places;

-- the questions, two that belong together. k = how you answer: who (a friend), num, word, ink (a small drawing)
create table if not exists public.fire_pair (
  id      integer primary key,
  k       text not null check (k in ('who','num','word','ink')),
  a       text not null check (char_length(a) between 4 and 90),
  b       text not null check (char_length(b) between 4 and 90),
  on_     boolean not null default true
);
-- questions that friends write for their own fire
create table if not exists public.fire_own (
  id      uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.ring_game(id) on delete cascade,
  seat    smallint not null,
  k       text not null check (k in ('who','num','word','ink')),
  a       text not null check (char_length(a) between 4 and 90),
  b       text not null check (char_length(b) between 4 and 90),
  at      timestamptz not null default now(),
  used_n  integer,
  foreign key (game_id, seat) references public.ring_seat (game_id, seat) on delete cascade
);
create index if not exists fire_own_game on public.fire_own (game_id) where used_n is null;
do $$ declare t text; begin
  foreach t in array array['fire_pair','fire_own'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop; end $$;
insert into public.fire_pair (id, k, a, b) values
  (1, 'who', 'Who would survive a zombie attack?', 'Who cries at adverts?'),
  (2, 'who', 'Who would you call from prison?', 'Who would you never lend money to?'),
  (3, 'who', 'Who would be the best boss?', 'Who would be a terrible flatmate?'),
  (4, 'who', 'Who could talk their way out of a speeding ticket?', 'Who would cause a scene at a wedding?'),
  (5, 'who', 'Who would win a cooking show?', 'Who has burned water?'),
  (6, 'who', 'Who would you trust with your phone for a day?', 'Who reads other people’s messages on the bus?'),
  (7, 'who', 'Who would make the best spy?', 'Who can’t keep a secret for five minutes?'),
  (8, 'who', 'Who will be famous one day?', 'Who will still be paying off a gym they never visit?'),
  (9, 'who', 'Who gives the best advice?', 'Who gives the worst advice with the most confidence?'),
  (10, 'who', 'Who would you want beside you on a desert island?', 'Who would you vote off the island first?'),
  (11, 'who', 'Who is secretly a cat?', 'Who is secretly eighty years old?'),
  (12, 'who', 'Who would forget their own birthday?', 'Who starts planning their birthday in spring?'),
  (13, 'who', 'Who would adopt six dogs?', 'Who talks to their plants?'),
  (14, 'who', 'Who would win an argument with a wall?', 'Who apologises to furniture?'),
  (15, 'who', 'Who would run a marathon for a free T-shirt?', 'Who would take the lift for one floor?'),
  (16, 'who', 'Who is always early?', 'Who says "five minutes away" from the shower?'),
  (17, 'who', 'Who would you let choose your haircut?', 'Who should never be near scissors?'),
  (18, 'who', 'Who could live without the internet?', 'Who has too many tabs open right now?'),
  (19, 'who', 'Who would become a millionaire by accident?', 'Who would lose a winning lottery ticket?'),
  (20, 'who', 'Who tells the best stories?', 'Who tells the same story every time?'),
  (21, 'who', 'Who would be the villain in a film?', 'Who would die first in a horror film?'),
  (22, 'who', 'Who would sing in front of a thousand people?', 'Who sings the wrong words at full volume?'),
  (23, 'who', 'Who would you want as your lawyer?', 'Who would confess to something they didn’t do?'),
  (24, 'who', 'Who would move to another country tomorrow?', 'Who packs three suitcases for a weekend?'),
  (25, 'who', 'Who would share their last chip with you?', 'Who says "I’m not hungry" and then eats yours?'),
  (26, 'who', 'Who would make a good king or queen?', 'Who would start a cult by accident?'),
  (27, 'who', 'Who gets on with everybody’s parents?', 'Who flirts without noticing?'),
  (28, 'who', 'Who would you take to a posh dinner?', 'Who would get thrown out of a museum?'),
  (29, 'who', 'Who would fix your computer?', 'Who thinks the cloud is in the sky?'),
  (30, 'who', 'Who would win at hide and seek?', 'Who has fallen asleep in the strangest place?'),
  (31, 'who', 'Who would notice first that you got a haircut?', 'Who wouldn’t notice if you grew a beard?'),
  (32, 'who', 'Who would climb Everest?', 'Who gets out of breath tying their shoes?'),
  (33, 'who', 'Who would you trust to pack your parachute?', 'Who presses buttons to see what they do?'),
  (34, 'who', 'Who would be the strictest teacher?', 'Who was asked to leave the classroom most often?'),
  (35, 'who', 'Who has the best taste in music?', 'Whose playlist would clear a room?'),
  (36, 'who', 'Who would write a book about their life?', 'Who already talks like a podcast?'),
  (37, 'num', 'How many times a day do you check your phone?', 'How many times a day do you think about lunch?'),
  (38, 'num', 'How many hours do you sleep on a perfect Sunday?', 'How many hours could you survive in a lift with a stranger?'),
  (39, 'num', 'How many slices of pizza can you eat?', 'How many cups of coffee are too many?'),
  (40, 'num', 'How many strangers out of ten could you beat at arm wrestling?', 'How good are you at dancing, out of ten?'),
  (41, 'num', 'How many minutes do you take in the shower?', 'How many minutes late are you usually?'),
  (42, 'num', 'How many alarms do you set?', 'How many times do you say sorry in a day?'),
  (43, 'num', 'How many days could you wear the same socks?', 'How many days could you go without the internet?'),
  (44, 'num', 'How many unread messages do you have right now?', 'How many contacts in your phone are strangers by now?'),
  (45, 'num', 'At what age are people really grown up?', 'How old do you feel on a Monday morning?'),
  (46, 'num', 'How many biscuits count as one portion?', 'How many pillows does a bed need?'),
  (47, 'num', 'How many friends would help you move a sofa?', 'How many people know your most embarrassing story?'),
  (48, 'num', 'How many steps did you walk on your laziest day?', 'How many photos did you take on your last holiday?'),
  (49, 'num', 'How many euros would it take for you to shave your head?', 'How much is too much for a pair of shoes?'),
  (50, 'num', 'How many countries could you point to on a map?', 'How many songs do you know completely by heart?'),
  (51, 'num', 'How many minutes could you stay silent at a party?', 'How many minutes could you talk about cheese?'),
  (52, 'num', 'How many hot dogs could you eat in an hour?', 'How many times have you seen your favourite film?'),
  (53, 'num', 'How many plants have you killed?', 'How many umbrellas have you lost?'),
  (54, 'num', 'How many kisses is normal when you greet somebody?', 'How many times do you press the lift button?'),
  (55, 'num', 'How many hours of TV can you watch in one go?', 'How many hours of work a day are enough?'),
  (56, 'num', 'How brave are you, out of ten?', 'How tidy is your room right now, out of ten?'),
  (57, 'num', 'How many children is too many?', 'How many cats is too many?'),
  (58, 'num', 'How many weeks could you live with your parents again?', 'How many weeks does your phone survive before the screen breaks?'),
  (59, 'num', 'How many seconds do you wait before you eat something hot?', 'How many seconds is food on the floor still fine?'),
  (60, 'num', 'How many chairs do you own?', 'How many pairs of shoes do you really wear?'),
  (61, 'word', 'What would you save from a burning house?', 'What would you be embarrassed to show your grandma?'),
  (62, 'word', 'What smells better than it tastes?', 'What do you eat when nobody is watching?'),
  (63, 'word', 'What should never be on a pizza?', 'What is always at the back of your fridge?'),
  (64, 'word', 'What would you ban if you were president?', 'What do you complain about most?'),
  (65, 'word', 'What’s the worst thing to hear from a surgeon?', 'What’s the worst thing to hear on a first date?'),
  (66, 'word', 'What would your autobiography be called?', 'What will be written on your gravestone?'),
  (67, 'word', 'What do you need to feel at home?', 'What do you always forget when you travel?'),
  (68, 'word', 'What would you bring to a picnic?', 'What would you use as a weapon in the kitchen?'),
  (69, 'word', 'What makes a good friend?', 'What makes a good sandwich?'),
  (70, 'word', 'What scares you more than it should?', 'What did you find in your last pair of old trousers?'),
  (71, 'word', 'What’s the best present for somebody you hate?', 'What’s the best present for your mother?'),
  (72, 'word', 'What would you shout from a mountain?', 'What do you say when you stub your toe?'),
  (73, 'word', 'What’s the first thing you do in the morning?', 'What do you do when you should be working?'),
  (74, 'word', 'What would aliens find strange about us?', 'What do you find strange about rich people?'),
  (75, 'word', 'What animal would be rudest if it could talk?', 'What animal is most like your family?'),
  (76, 'word', 'What’s a good name for a boat?', 'What’s a bad name for a baby?'),
  (77, 'word', 'What would you do with a million euros first?', 'What would you do on your last day on earth?'),
  (78, 'word', 'What’s your secret talent?', 'What’s your worst habit?'),
  (79, 'word', 'What makes a party good?', 'What makes a funeral good?'),
  (80, 'word', 'What do you hide when guests come?', 'What do you show guests first?'),
  (81, 'word', 'What’s in every handbag?', 'What’s in every garage?'),
  (82, 'word', 'What would you never buy second hand?', 'What would you steal from a hotel?'),
  (83, 'word', 'What does love smell like?', 'What does a Monday smell like?'),
  (84, 'word', 'What’s the best excuse for being late?', 'What’s the best excuse for leaving a party?'),
  (85, 'word', 'What’s the sound of happiness?', 'What sound makes you leave the room?'),
  (86, 'word', 'What would you be arrested for?', 'What would you win a medal for?'),
  (87, 'word', 'What did you want to be when you were six?', 'What job would you be worst at?'),
  (88, 'word', 'What’s overrated?', 'What’s always worth the money?'),
  (89, 'word', 'What do dogs think about all day?', 'What do you think about in the shower?'),
  (90, 'word', 'What’s missing in this group?', 'What’s missing in your kitchen?'),
  (91, 'word', 'What would you put on a flag for us?', 'What would you put on your own coat of arms?'),
  (92, 'word', 'What’s the worst superpower?', 'What’s your most useless skill?'),
  (93, 'ink', 'Draw your perfect holiday.', 'Draw your worst holiday.'),
  (94, 'ink', 'Draw your boss, or a teacher you had.', 'Draw a monster under the bed.'),
  (95, 'ink', 'Draw how you feel on Mondays.', 'Draw how you look when you’re hungry.'),
  (96, 'ink', 'Draw your dream house.', 'Draw a prison.'),
  (97, 'ink', 'Draw the last thing you ate.', 'Draw something you found on the beach.'),
  (98, 'ink', 'Draw love.', 'Draw a really bad cold.'),
  (99, 'ink', 'Draw a haircut you once had.', 'Draw a strange bird.'),
  (100, 'ink', 'Draw what’s in your pocket.', 'Draw a present nobody wants.'),
  (101, 'ink', 'Draw yourself in thirty years.', 'Draw your favourite vegetable as a person.'),
  (102, 'ink', 'Draw a party.', 'Draw a traffic jam.'),
  (103, 'ink', 'Draw your bed right now.', 'Draw a volcano.'),
  (104, 'ink', 'Draw a perfect breakfast.', 'Draw a planet nobody has found yet.'),
  (105, 'ink', 'Draw music.', 'Draw a headache.'),
  (106, 'ink', 'Draw your family as animals.', 'Draw your friends as food.'),
  (107, 'ink', 'Draw a hero.', 'Draw somebody who missed the bus.'),
  (108, 'ink', 'Draw the sea.', 'Draw a bad hair day.')
on conflict (id) do update set k = excluded.k, a = excluded.a, b = excluded.b;

-- ---------- inside ----------
-- an and bn = number of the pair and which of the two ("12b"): the page has the questions in all languages (FQ in ember/cabin.js, in the order of the numbers). A changed or new question: here and there
-- a new question. What a round remembers (never sent as it is): k, a (what most people get), b, an, bn, imp (the seat of the odd one, or null), pair or own, by (who wrote it)
create or replace function public.fire_ask(g uuid, m int, t timestamptz) returns void language plpgsql security definer set search_path = '' as $$
declare d jsonb; p record; o record; z text; i smallint; pool smallint[]; swap boolean := random() < .5;
begin
  select x.tz into z from public.ring_game x where x.id = g;
  -- one that a friend wrote comes first, but never two in a row
  select * into o from public.fire_own w where w.game_id = g and w.used_n is null and w.seat = any (public.ring_people(g)) and not exists (select 1 from public.ring_round r where r.game_id = g and r.n = m - 1 and r.data ? 'own') order by w.at limit 1;
  if o.id is not null then
    d := jsonb_build_object('k', o.k, 'a', o.a, 'b', o.b, 'own', o.id, 'by', o.seat); update public.fire_own w set used_n = m where w.id = o.id;
  else
    -- not one of this fire, and first of all none that one of these friends had at another one. Not the same kind twice in a row. Drawings come more seldom
    select q.*, (exists (select 1 from public.ring_round r join public.ring_seat s on s.game_id = r.game_id and s.user_id in (select y.user_id from public.ring_seat y where y.game_id = g and y.left_at is null) where r.data ->> 'pair' = q.id::text)) old into p
      from public.fire_pair q where q.on_ order by (exists (select 1 from public.ring_round r where r.game_id = g and r.data ->> 'pair' = q.id::text)), old, q.k = coalesce((select r.data ->> 'k' from public.ring_round r where r.game_id = g and r.n = m - 1), ''), q.k = 'ink' and random() < .5, (m = 1 and q.k <> 'who'), random() limit 1;
    d := jsonb_build_object('k', p.k, 'a', case when swap then p.b else p.a end, 'b', case when swap then p.a else p.b end, 'pair', p.id, 'an', p.id || case when swap then 'b' else 'a' end, 'bn', p.id || case when swap then 'a' else 'b' end);
  end if;
  -- who is the odd one? Somebody who answered the last time, so that few rounds are lost. Never who wrote the question
  pool := array(select u.s from unnest(public.ring_people(g)) u(s) where u.s is distinct from (d ->> 'by')::smallint and (m = 1 or exists (select 1 from public.ring_turn y where y.game_id = g and y.n = m - 1 and y.seat = u.s)));
  if cardinality(pool) = 0 then pool := array(select u.s from unnest(public.ring_people(g)) u(s) where u.s is distinct from (d ->> 'by')::smallint); end if;
  i := pool[1 + floor(random() * cardinality(pool))::int];
  if m > 2 and random() < .07 then i := null; end if;
  insert into public.ring_round (game_id, n, began_at, due_at, data) values (g, m, t, public.ring_eve(z, t, '3 hours'), d || jsonb_build_object('imp', i));
  update public.ring_game x set at = t where x.id = g;
end $$;
-- how many fingers point at each seat (-1 = at nobody). The finger of the odd one does not count: else they could always make a tie
create or replace function public.fire_count(g uuid, m int) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(q.s, q.c), '{}'::jsonb) from (select coalesce((t.body ->> 's')::int, -1) s, count(*) c from public.ring_turn t join public.ring_round r on r.game_id = t.game_id and r.n = t.n where t.game_id = g and t.n = m and t.k = 'point' and t.seat is distinct from (r.data ->> 'imp')::smallint group by 1) q $$;
create or replace function public.fire_end(g uuid, m int, t timestamptz) returns void language plpgsql security definer set search_path = '' as $$
declare r public.ring_round; i smallint; miss smallint; c jsonb; how text; x record; sus jsonb; most int;
begin
  select * into r from public.ring_round y where y.game_id = g and y.n = m for update;
  i := (r.data ->> 'imp')::smallint;
  if i is not null and not exists (select 1 from public.ring_turn y where y.game_id = g and y.n = m and y.seat = i and y.k = 'answer') then miss := i; i := null; end if;   -- the odd one never answered: everybody may know that at the end
  c := public.fire_count(g, m);
  if i is null then how := 'none';
  elsif coalesce((c ->> i::text)::int, 0) > coalesce((select max(v.value::int) from jsonb_each_text(c) v where v.key <> i::text), 0) then how := 'caught'; else how := 'away'; end if;
  -- the friend with the most fingers who had nothing to do with it
  select max(v.value::int) into most from jsonb_each_text(c) v where v.key <> '-1' and v.key is distinct from i::text;
  select coalesce(jsonb_agg(v.key::int order by v.key), '[]') into sus from jsonb_each_text(c) v where v.key <> '-1' and v.key is distinct from i::text and v.value::int = most and most >= 2;
  update public.ring_round y set done_at = t, due_at = null, data = y.data || jsonb_build_object('imp', i, 'miss', miss, 'how', how, 'sus', case when how = 'away' then '[]'::jsonb else sus end) where y.game_id = g and y.n = m;
  -- a spark for everybody who pointed at the odd one, or rightly at nobody, and for the odd one who got away and said something for it
  for x in select s.user_id from public.ring_turn y join public.ring_seat s on s.game_id = g and s.seat = y.seat and s.user_id is not null where y.game_id = g and y.n = m and y.k = 'point' and y.seat is distinct from i and (y.body ->> 's')::smallint is not distinct from i
     union select s.user_id from public.ring_seat s where how = 'away' and s.game_id = g and s.seat = i and s.user_id is not null and exists (select 1 from public.ring_turn y where y.game_id = g and y.n = m and y.seat = i and y.k = 'line') loop
    perform public.laugh_spark(x.user_id, 'fire', r.id); end loop;
end $$;
-- one spark without a laugh: for something clever. The same thing never counts twice
create or replace function public.laugh_spark(to_u uuid, game text, ref uuid) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if to_u is null or exists (select 1 from public.laugh l where l.game = laugh_spark.game and l.ref = laugh_spark.ref and l.to_user = to_u and l.by_user is null and l.body = '') then return false; end if;
  insert into public.laugh (game, ref, by_user, to_user, body, gone) values (laugh_spark.game, laugh_spark.ref, null, to_u, '', true);
  return true;
end $$;

-- ---------- the three functions that ring calls ----------
create or replace function public.fire_go(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare r public.ring_round; z text; c int; e int := 0; w int; people int;
begin
  -- nearly always there is nothing to do: look before you take the lock
  if exists (select 1 from public.ring_round x where x.game_id = g) and not exists (select 1 from public.ring_round x where x.game_id = g and x.due_at <= now()) then return; end if;
  select p.tz into z from public.ring_game p where p.id = g and p.done_at is null for update;
  if z is null then return; end if;
  if not exists (select 1 from public.ring_round x where x.game_id = g) then perform public.fire_ask(g, 1, now()); return; end if;
  loop
    e := e + 1; exit when e > 40;
    select * into r from public.ring_round x where x.game_id = g and x.due_at <= now() order by x.due_at limit 1;
    exit when r.n is null;
    if r.open_at is null then
      select count(*) into c from public.ring_turn t where t.game_id = g and t.n = r.n and t.k = 'answer';
      w := coalesce((r.data ->> 'wait')::int, 0);
      if c >= 3 then update public.ring_round x set open_at = r.due_at, due_at = public.ring_eve(z, r.due_at, '20 hours') where x.game_id = g and x.n = r.n; update public.ring_game p set at = r.due_at where p.id = g;
      -- three answers are needed. The question waits one more evening, twice, and then until somebody comes and asks for it (while friends are still on their way: a week)
      elsif w < (case when r.n = 1 then 7 else 2 end) then update public.ring_round x set due_at = public.ring_eve(z, r.due_at, '20 hours'), data = x.data || jsonb_build_object('wait', w + 1) where x.game_id = g and x.n = r.n;
      else update public.ring_round x set due_at = null, data = x.data || '{"low":true}' where x.game_id = g and x.n = r.n; end if;
    else
      perform public.fire_end(g, r.n, r.due_at);
      perform public.fire_ask(g, r.n + 1, r.due_at);
    end if;
  end loop;
end $$;
create or replace function public.fire_put(g uuid, n int, s smallint, k text, body jsonb, old jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.ring_round; q text; t text; v bigint; to_ smallint; L jsonb; about text; hit record;
begin
  select * into r from public.ring_round x where x.game_id = g and x.n = fire_put.n;
  q := r.data ->> 'k';
  if fire_put.k = 'answer' then
    if r.open_at is not null then raise exception 'too late'; end if;
    -- the fire was low, and somebody came back
    if r.data ? 'low' then update public.ring_round x set data = x.data - 'low' - 'wait', due_at = public.ring_eve((select p.tz from public.ring_game p where p.id = g), now(), '3 hours') where x.game_id = g and x.n = r.n; end if;
    if body is null then return null; end if;
    if q = 'who' then to_ := (body ->> 's')::smallint; if not (to_ = any (public.ring_people(g)) or exists (select 1 from public.ring_seat x where x.game_id = g and x.seat = to_ and x.left_at is null and x.code is not null)) then raise exception 'nobody there'; end if; return jsonb_build_object('s', to_);
    elsif q = 'num' then v := (body ->> 'v')::bigint; if v not between 0 and 999999999 then raise exception 'no such number'; end if; return jsonb_build_object('v', v);
    elsif q = 'word' then t := public.draw_free(body ->> 't', 40); if t is null then raise exception 'no words'; end if; return jsonb_build_object('t', t);
    else if not coalesce(public.draw_ok(body -> 'ink', 20000), false) or jsonb_typeof(body -> 'ink') <> 'array' or jsonb_array_length(body -> 'ink') = 0 then raise exception 'empty drawing'; end if; return jsonb_build_object('ink', body -> 'ink'); end if;
  elsif fire_put.k = 'line' then
    if r.open_at is null then raise exception 'not yet'; end if; if r.done_at is not null then raise exception 'too late'; end if;
    L := coalesce(old, '[]');
    -- take back the last one, as long as nobody can have laughed at it
    if body is null then return case when jsonb_array_length(L) > 1 then L - (jsonb_array_length(L) - 1) end; end if;
    t := public.draw_free(body ->> 't', 80); if t is null then raise exception 'no words'; end if;
    if L -> -1 ->> 't' = t then return L; end if;                                 -- the same one sent twice
    if jsonb_array_length(L) >= 3 then raise exception 'three lines'; end if;
    update public.ring_game p set at = now() where p.id = g;
    return L || jsonb_build_array(jsonb_build_object('t', t, 'at', now()));
  elsif fire_put.k = 'point' then
    if r.open_at is null then raise exception 'not yet'; end if; if r.done_at is not null then raise exception 'too late'; end if;
    if s = (r.data ->> 'by')::smallint then raise exception 'you wrote it'; end if;
    if body is null then return null; end if;
    to_ := (body ->> 's')::smallint;
    if to_ is not null and (to_ = s or not exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = to_ and x.k = 'answer')) then raise exception 'nobody there'; end if;
    return jsonb_build_object('s', to_);
  elsif fire_put.k = 'laugh' then
    if r.done_at is null then raise exception 'not yet'; end if;
    if old is not null then return old; end if;                                    -- one laugh, once
    if body is null or body ->> 's' is null then return '{"s":null}'; end if;
    to_ := (body ->> 's')::smallint;
    -- a line (0 to 2), or the answer itself (-1): so a brave answer is worth something, and nobody plays it safe. A drawing and a name have no words to keep
    if (body ->> 'i')::int = -1 then select coalesce(x.body ->> 't', x.body ->> 'v', '') line, z.user_id into hit from public.ring_turn x join public.ring_seat z on z.game_id = g and z.seat = x.seat where x.game_id = g and x.n = r.n and x.k = 'answer' and x.seat = to_;
    elsif (body ->> 'i')::int between 0 and 2 then select x.body -> (fire_put.body ->> 'i')::int ->> 't' line, z.user_id into hit from public.ring_turn x join public.ring_seat z on z.game_id = g and z.seat = x.seat where x.game_id = g and x.n = r.n and x.k = 'line' and x.seat = to_;
    else raise exception 'no such line'; end if;
    if hit.line is null or to_ = s then raise exception 'no such line'; end if;
    -- what it was about: the number of the question, or the words of a friend who wrote it (they go with that friend's account)
    about := coalesce(r.data ->> 'an', left(r.data ->> 'a', 60));
    -- the third laugh in a row for the same friend is a laugh, but no spark more: two friends can not feed each other every evening
    if (select count(*) from public.ring_turn x where x.game_id = g and x.seat = s and x.k = 'laugh' and x.n in (r.n - 1, r.n - 2) and x.body ->> 's' = to_::text) < 2 then perform public.laugh_add(auth.uid(), hit.user_id, 'fire', r.id, hit.line, about, case when r.data ? 'own' then (select x.user_id from public.ring_seat x where x.game_id = g and x.seat = (r.data ->> 'by')::smallint) end); end if;
    return jsonb_build_object('s', to_, 'i', (body ->> 'i')::int);
  end if;
  raise exception 'no such turn';
end $$;
create or replace function public.fire_view(g uuid, n int, u uuid, s smallint) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r public.ring_round; j jsonb; odd boolean; here smallint[]; voted boolean;
begin
  select * into r from public.ring_round x where x.game_id = g and x.n = fire_view.n;
  odd := coalesce(s = coalesce(r.data ->> 'imp', r.data ->> 'miss')::smallint, false);
  j := jsonb_build_object('n', r.n, 'k', r.data ->> 'k', 'began', r.began_at, 'due', r.due_at, 'my', r.data ->> case when odd then 'b' else 'a' end, 'myn', r.data ->> case when odd then 'bn' else 'an' end, 'ph', case when r.done_at is not null then 'done' when r.open_at is not null then 'argue' else 'ask' end,
    'mine', (select x.body from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'answer'), 'own', s = (r.data ->> 'by')::smallint);
  if r.open_at is null then return j || jsonb_build_object('wait', coalesce((r.data ->> 'wait')::int, 0), 'low', r.data ? 'low'); end if;
  -- somebody who left is not shown any more, only what was between two ends
  here := array(select x.seat from public.ring_seat x where x.game_id = g and (x.left_at is null or r.done_at is not null));
  j := j || jsonb_build_object('q', r.data ->> 'a', 'qn', r.data ->> 'an', 'open', r.open_at,
    'answers', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat) || jsonb_build_object('v', x.body) order by md5(r.id::text || x.seat)) from public.ring_turn x where x.game_id = g and x.n = r.n and x.k = 'answer' and x.seat = any (here)), '[]'::jsonb),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat, 'i', l.i - 1, 't', l.v ->> 't', 'at', l.v ->> 'at') order by l.v ->> 'at') from public.ring_turn x cross join lateral jsonb_array_elements(x.body) with ordinality l(v, i) where x.game_id = g and x.n = r.n and x.k = 'line' and x.seat = any (here)), '[]'::jsonb),
    'point', (select x.body from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'point'));
  if r.done_at is null then return j; end if;
  voted := exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.seat = s and x.k = 'laugh');
  return j || jsonb_build_object('done', r.done_at, 'b', r.data ->> 'b', 'bn', r.data ->> 'bn', 'imp', (r.data ->> 'imp')::int, 'miss', (r.data ->> 'miss')::int, 'how', r.data ->> 'how', 'sus', r.data -> 'sus', 'by', (r.data ->> 'by')::int, 'voted', voted,
    'points', coalesce((select jsonb_agg(jsonb_build_object('s', x.seat, 'to', x.body -> 's')) from public.ring_turn x where x.game_id = g and x.n = r.n and x.k = 'point'), '[]'::jsonb),
    'can', not voted and exists (select 1 from public.ring_turn x where x.game_id = g and x.n = r.n and x.k in ('line', 'answer') and x.seat <> s),
    -- everybody has chosen, or a day is over: then there is a funniest one
    'all', r.done_at < now() - interval '20 hours' or not exists (select 1 from unnest(public.ring_people(g)) p(x) where exists (select 1 from public.ring_turn y where y.game_id = g and y.n = r.n and y.seat = p.x) and not exists (select 1 from public.ring_turn y where y.game_id = g and y.n = r.n and y.seat = p.x and y.k = 'laugh')),
    -- the laughs for me at once, all of them when I have chosen myself
    'laughs', coalesce((select jsonb_agg(jsonb_build_object('by', x.seat, 's', x.body -> 's', 'i', x.body -> 'i', 'at', x.at) order by x.at) from public.ring_turn x where x.game_id = g and x.n = r.n and x.k = 'laugh' and x.body ->> 's' is not null and (voted or x.body ->> 's' = s::text)), '[]'::jsonb));
end $$;

-- ---------- what the page calls besides ring ----------
-- a question of our own. a = what most people get, b = what one friend gets. Ten can wait at one fire, three from one person
create or replace function public.fire_write(g uuid, k text, a text, b text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.ring_mine(g); x text := public.draw_free(fire_write.a, 80); y text := public.draw_free(fire_write.b, 80);
begin
  if s is null or not exists (select 1 from public.ring_game p where p.id = g and p.kind = 'fire' and p.done_at is null) then raise exception 'no seat'; end if;
  if x is null or y is null or char_length(x) < 4 or char_length(y) < 4 or public.draw_same(x, y) then raise exception 'two questions'; end if;
  perform 1 from public.ring_game p where p.id = g for update;
  if (select count(*) from public.fire_own w where w.game_id = g and w.used_n is null and w.seat = s) >= 3 or (select count(*) from public.fire_own w where w.game_id = g and w.used_n is null) >= 10 then raise exception 'enough'; end if;
  insert into public.fire_own (game_id, seat, k, a, b) values (g, s, fire_write.k, x, y);
  return public.fire_mine(g);
end $$;
-- the ones I wrote that still wait. Nobody sees those of the others
create or replace function public.fire_mine(g uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'k', w.k, 'a', w.a, 'b', w.b) order by w.at), '[]'::jsonb) from public.fire_own w where w.game_id = g and w.used_n is null and w.seat = public.ring_mine(g) $$;
create or replace function public.fire_drop(g uuid, id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from public.fire_own w where w.game_id = g and w.id = fire_drop.id and w.used_n is null and w.seat = public.ring_mine(g);
  return public.fire_mine(g);
end $$;

-- somebody goes: the questions of theirs that nobody played yet go too. The account is deleted: all of them. What was asked in an evening stays with that evening, without a name
create or replace function public.fire_gone() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.fire_own w where w.game_id = new.game_id and w.seat = new.seat and (new.user_id is null or w.used_n is null);
  return null;
end $$;
drop trigger if exists fire_gone on public.ring_seat;
create trigger fire_gone after update of user_id, left_at on public.ring_seat for each row when ((old.user_id is not null and new.user_id is null) or (old.left_at is null and new.left_at is not null)) execute function public.fire_gone();

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'fire\_%' or p.proname = 'laugh_spark') loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('fire_write','fire_mine','fire_drop') then execute format('grant execute on function %s to authenticated', f.n); end if;
  end loop; end $$;
commit;

select 'questions' what, (select count(*) from public.fire_pair)::text ok
union all select 'nobody can read them', (not has_table_privilege('authenticated', 'public.fire_pair', 'select') and not has_table_privilege('anon', 'public.fire_pair', 'select') and not has_table_privilege('authenticated', 'public.fire_own', 'select'))::text
union all select 'the inner rooms are shut', (not has_function_privilege('authenticated', 'public.fire_view(uuid,int,uuid,smallint)', 'execute') and not has_function_privilege('authenticated', 'public.laugh_spark(uuid,text,uuid)', 'execute'))::text;
