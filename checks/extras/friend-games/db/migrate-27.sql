-- Happember: "Guess my drawing" gets funny (27 Dec 2026). Typed first thoughts, words of your own, one laugh for each drawing, old jokes that come back, and the flame that grows with every laugh.
-- Runs after migrate-26.sql. Safe to run twice. Way back: undo-27.sql
-- The page of before keeps working: draw_start only gets two more fields that may be left out, and everything else is an addition.
-- No word is ever blocked or changed. A word can be taken out of the pile by anybody who was in that game, and "Something is not okay here" now also shows Manu the typed guesses.
begin;
set local lock_timeout = '4s';

-- ---------- the laugh: one small piece for every game with friends ----------
-- A game calls laugh_add(by, to, game, ref, body, about) once for each laugh. ref = the id of that game, body = what was funny, about = what it was about. Everything else (the sum, the flame, the best lines) comes from here
create table if not exists public.laugh (
  id      uuid primary key default gen_random_uuid(),
  game    text not null check (game ~ '^[a-z]{2,12}$'),
  ref     uuid not null,
  by_user uuid references auth.users(id) on delete set null,
  to_user uuid not null references auth.users(id) on delete cascade,
  body    text not null default '' check (char_length(body) <= 80),
  about   text check (about is null or char_length(about) <= 60),
  gone    boolean not null default false,                                     -- taken out of the words of the group. The laugh itself stays
  at      timestamptz not null default now(),
  check (by_user is distinct from to_user)
);
create unique index if not exists laugh_once on public.laugh (game, ref, by_user);
create index if not exists laugh_to on public.laugh (to_user, at desc);
alter table public.laugh enable row level security;
revoke all on public.laugh from public, anon, authenticated;

-- one person gives one laugh in one game. The second one is not counted
create or replace function public.laugh_add(by_u uuid, to_u uuid, game text, ref uuid, body text, about text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if by_u is null or to_u is null or by_u = to_u then return false; end if;
  insert into public.laugh (game, ref, by_user, to_user, body, about) values (laugh_add.game, laugh_add.ref, by_u, to_u, left(coalesce(laugh_add.body, ''), 80), left(laugh_add.about, 60)) on conflict do nothing;
  return found;
end $$;
-- what happyLaugh on the page wants: my number, the numbers of my friends, and my last lines that made somebody laugh. Somebody who is no friend any more has no name
create or replace function public.laugh_sum(u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('n', (select count(*) from public.laugh l where l.to_user = u),
    'of', coalesce((select jsonb_object_agg(q.to_user, q.n) from (select l.to_user, count(*) n from public.laugh l join public.circle_people c on c.owner_id = u and c.person_id = l.to_user group by 1) q), '{}'::jsonb),
    'best', coalesce((select jsonb_agg(jsonb_build_object('t', q.body, 'about', q.about, 'by', coalesce(c.nick, case when c.person_id is not null then m.name end, 'A friend')) order by q.at desc)
       from (select * from public.laugh l where l.to_user = u and l.body <> '' order by l.at desc limit 20) q left join public.circle_people c on c.owner_id = u and c.person_id = q.by_user left join public.circle_me m on m.user_id = q.by_user), '[]'::jsonb)) $$;
create or replace function public.laugh_mine() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  return public.laugh_sum(auth.uid());
end $$;

-- ---------- the drawing game ----------
alter table public.draw_game add column if not exists own boolean not null default false;    -- the word is free text: written by the one who draws, or an old joke
alter table public.draw_game add column if not exists joke uuid;                             -- the laugh it comes from
alter table public.draw_game drop constraint if exists draw_game_word_check;
alter table public.draw_game add constraint draw_game_word_check check (word is null or case when own then char_length(word) between 1 and 60 else word ~ '^[a-z0-9-]{2,30}$' end);
alter table public.draw_guess add column if not exists said jsonb not null default '[]';     -- what they typed: [["a sad croissant",3],["whale",4,1]]. The third number: 1 = that was it, 2 = the one who drew says that it counts
alter table public.draw_guess add column if not exists help smallint not null default 0;    -- 1 = how many letters, 2 = and one of them, 3 = two ...
alter table public.draw_game add column if not exists clue smallint check (clue between 1 and 5);  -- a word of somebody's own: 1 someone we know, 2 a thing, 3 a place, 4 a film or a song, 5 something that happened
create table if not exists public.draw_vote (                                                -- who made you laugh: one answer for each person and drawing. to_seat null = nobody this time
  game_id uuid not null,
  seat    smallint not null,
  to_seat smallint,
  i       smallint,
  at      timestamptz not null default now(),
  primary key (game_id, seat),
  foreign key (game_id, seat) references public.draw_seat (game_id, seat) on delete cascade,
  foreign key (game_id, to_seat) references public.draw_seat (game_id, seat) on delete cascade,
  check (to_seat is distinct from seat), check ((to_seat is null) = (i is null))
);
alter table public.draw_vote enable row level security;
revoke all on public.draw_vote from public, anon, authenticated;

-- free text: no line breaks, no empty ones, not too long
create or replace function public.draw_free(t text, most int) returns text language sql immutable set search_path = '' as $$
  select nullif(btrim(left(btrim(regexp_replace(coalesce(t, ''), '[\s[:cntrl:]]+', ' ', 'g')), most)), '') $$;
-- two texts are the same word: big and small letters, accents, "a" or "the" in front, spaces and the ending of many do not count
create or replace function public.draw_norm(t text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(translate(lower(replace(btrim(coalesce(t, '')), '-', ' ')), 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿ', 'aaaaaaceeeeiiiinooooouuuuyy'), '^(an?|the|my|our|your|his|her|their|some)\s+', ''), '[[:space:][:punct:]]+', '', 'g'), 'ies$', 'y'), '(ch|sh|x|ss)es$', '\1'), '([^s])s$', '\1') $$;
create or replace function public.draw_same(a text, b text) returns boolean language sql immutable set search_path = '' as $$
  select public.draw_norm(a) = public.draw_norm(b) and public.draw_norm(a) <> '' $$;
-- other names for the words of the game: say = what somebody types, word = the word it stands for. An empty word = a word of its own, and never a typing slip ("plant" is no plane)
create table if not exists public.draw_alike (say text not null, word text not null, primary key (say, word));
alter table public.draw_alike enable row level security;
revoke all on public.draw_alike from public, anon, authenticated;
truncate public.draw_alike;
insert into public.draw_alike (say, word) select distinct public.draw_norm(a), public.draw_norm(split_part(l, ': ', 1)) from regexp_split_to_table($w$cinnamon-roll: cinnamon bun, cinnamon swirl, cinnamon bread, cinnabon, bun, swirl bun, sweet roll, danish
ferris-wheel: big wheel, observation wheel, giant wheel, fair wheel, london eye
party-hat: birthday hat, birthday cap, party cone, cone hat, paper hat
christmas-tree: xmas tree, x-mas tree, holiday tree, decorated tree, fir tree, pine tree
ice-cream: ice cream cone, icecream cone, gelato, soft serve, ice cream cornet, cornet, ice lolly cone
watering-can: water can, watering pot, garden can, sprinkler can
roller-skate: roller skates, rollerskates, skate, roller blade, rollerblade, inline skate, quad skate, roller shoe
fire-engine: fire truck, firetruck, fire brigade, fire car, fire lorry, fire department truck
palm-tree: palm, coconut tree, coconut palm, beach tree
hot-air-balloon: air balloon, balloon ride, hot balloon, balloon with a basket, balloon basket, montgolfier
cup-of-tea: tea, tea cup, teacup, cup, mug, cup of coffee, coffee, coffee cup, mug of tea, mug of coffee, coffee mug, tea mug, hot drink, hot chocolate, cuppa, brew
bow-tie: bow, bowtie, dickie bow, fly tie
snail: garden snail, slug, slug with a house
lollipop: lolly, lolli, sucker, candy, sweet, candy on a stick, sweet on a stick, chupa chups
rose: red rose
storm: thunderstorm, thunder, lightning, rain cloud, thunder cloud, stormy cloud, bad weather, rain, lightning storm
ear: human ear
snake: serpent, cobra, python, viper, worm snake
roundabout: merry go round, carousel, carrousel, carousell
fingerprint: thumbprint, finger print, thumb print, finger mark
seashell: shell, sea shell, scallop, clam, conch, clam shell
sun: sunshine
flower: daisy, blossom, bloom, sunflower, tulip
clock: wall clock, watch, alarm clock, alarm
pizza: pizza slice, slice of pizza
wheel: tyre, tire, cartwheel, cart wheel, car wheel, bike wheel
spider: tarantula, daddy longlegs
compass: magnetic compass
lemon: lime
football: soccer ball, soccer, ball
mountain: mountains, hill, peak, mount everest, everest, mount fuji, alps, matterhorn
tent: camping tent, camping, teepee, tipi, wigwam
volcano: erupting volcano, eruption, etna, vesuvius
roof: rooftop, house roof, roof top
pyramid: pyramids, egypt, egyptian pyramid
rocket: spaceship, space ship, space rocket, space shuttle, shuttle, spacecraft, rocketship, rocket ship, missile
strawberry: berry
dog: puppy, doggy, doggie, pup, hound, pooch, dachshund, poodle, labrador, doggo
cat: kitten, kitty, pussycat, pussy cat, tomcat, kittycat
horse: pony, stallion, mare, foal, mustang
cow: bull, calf, cattle, ox, dairy cow
giraffe: girafe, giraff
sheep: lamb, ram, ewe
lion: king of the jungle, lion king, simba, lioness
table: desk, dining table, dinner table, kitchen table, coffee table
crocodile: croc, alligator, gator, crocodille, caiman
pig: piggy, piglet, hog, swine, peppa pig, pork
duck: duckling, ducky, rubber duck, mallard
penguin: pinguin, pingu, emperor penguin
chicken: hen, rooster, cock, cockerel, chick
owl: night owl, barn owl, hedwig
parrot: parakeet, macaw, budgie, cockatoo
swan: white swan
teapot: tea pot, kettle, tea kettle, teakettle, pot of tea
flamingo: pink bird
dove: pigeon, bird of peace, peace bird, peace dove
car: automobile, taxi, cab, sports car, race car, racing car, motorcar
bus: school bus, coach, double decker, double decker bus, tour bus
train: locomotive, steam train, railway, steam engine, choo choo, choo choo train, railroad
tractor: farm tractor
skateboard: skate board, longboard, long board
shoe: sneaker, trainer, boot, running shoe, sports shoe, nike, footwear
sofa: couch, settee, loveseat, love seat, armchair, divan
tortoise: turtle, sea turtle, land turtle
fish: goldfish, gold fish, nemo, tuna, salmon
whale: blue whale, orca, killer whale, sperm whale, moby dick, humpback, humpback whale
submarine: sub, uboat, u boat, yellow submarine
shark: great white, great white shark, jaws, hammerhead
leaf: leaves, autumn leaf, tree leaf, maple leaf
eye: eyeball, eye ball
boat: ship, sailboat, sail boat, sailing boat, sailing ship, yacht, vessel, sailing
plane: airplane, aeroplane, aircraft, jet, jet plane, air plane, airliner
banana: bananna
feather: quill, bird feather
umbrella: brolly, parasol, rain umbrella
mushroom: toadstool, fungus, shroom, champignon, fungi
lamp: desk lamp, table lamp, light, bedside lamp, reading lamp, floor lamp
jellyfish: medusa, jelly fish, jelly, portuguese man of war
tree: oak, oak tree, apple tree, big tree
balloon: birthday balloon, party balloon, helium balloon
broccoli: brocoli, broccolli, brocolli, brokkoli
parachute: skydiver, sky diver, skydiving, parachutist, paraglider, chute
bear: brown bear, grizzly, grizzly bear, teddy, teddy bear, teddybear, polar bear
monkey: ape, chimp, chimpanzee, gorilla
panda: panda bear, giant panda
mouse: rat, mice, mickey mouse
rabbit: bunny, bunny rabbit, hare, easter bunny
clown: jester, circus clown, joker, pierrot
astronaut: spaceman, space man, cosmonaut, spacewoman, space traveller, space traveler, man on the moon
snowman: snow man, frosty, olaf, frosty the snowman, snow person, snowwoman
robot: android, bot, droid, cyborg
potato: spud, tater, potatoe
octopus: octopuses, octopi, squid, kraken, octapus
crab: crabby
ant: ants
beetle: bug, scarab
hedgehog: porcupine, sonic, hedge hog, spiky animal
ladybird: ladybug, lady bug, lady bird, ladybeetle, lady beetle
bee: bumblebee, bumble bee, honey bee, honeybee, wasp, hornet
butterfly: moth, butter fly
scorpion: scorpio
lobster: crayfish, langoustine, crawfish, prawn
house: home, cottage, hut, cabin
castle: palace, fortress, fort, fairytale castle
lighthouse: light house, light tower, beacon
church: chapel, cathedral, kirk
birdhouse: bird house, nesting box, nest box, bird box, nestbox, bird feeder
letterbox: mailbox, mail box, post box, postbox, letter box
fridge: refrigerator, freezer, fridge freezer, frige
telephone: phone, old phone, handset, landline, telefone
book: open book, novel, notebook
present: gift, gift box, christmas present, birthday present, parcel, box with a bow, wrapped gift
pencil: pen, crayon, colored pencil, coloured pencil
candle: candlelight, candle light, birthday candle, wax candle
carrot: carot, carrott
toothbrush: tooth brush, electric toothbrush
guitar: electric guitar, acoustic guitar, bass guitar, ukulele, bass
violin: fiddle, viola, cello
spoon: teaspoon, tablespoon, soup spoon, wooden spoon
key: house key, door key, old key
broom: broomstick, broom stick, witch broom, witches broom, witchs broom, brush, sweeping brush, sweeper, besom
flute: recorder, whistle, pan flute
bathtub: bath, tub, bath tub, bathing tub, jacuzzi
soup: bowl of soup, soup bowl, hot soup, bowl, stew, ramen, broth
basket: picnic basket, shopping basket, hamper, wicker basket
bucket: pail, beach bucket
hat: cap, top hat, sunhat, sun hat, cowboy hat, bowler hat, fedora
crown: tiara, kings crown, queens crown, royal crown
cake: birthday cake, wedding cake, gateau, chocolate cake, cheesecake
muffin: cupcake, cup cake, fairy cake, blueberry muffin
nest: birds nest, bird nest, eggs in a nest
glasses: spectacles, specs, sunglasses, eyeglasses, eye glasses, shades, sun glasses, reading glasses
bicycle: bike, cycle, push bike, pushbike, road bike, mountain bike, bicicle
cherries: cherry
headphones: headset, head phones, earphones, ear phones, earmuffs
motorbike: motorcycle, motor bike, motor cycle, moped, scooter, vespa, harley, dirt bike, harley davidson
scissors: pair of scissors, shears, sissors
binoculars: field glasses, spyglass, opera glasses
dumbbell: dumbell, weights, weight, barbell, dumb bell, gym weight, dumbbells
kite: flying kite, dragon kite
$w$, '\n') l cross join lateral unnest(string_to_array(split_part(l, ': ', 2), ', ')) a where l <> '' and public.draw_norm(a) <> public.draw_norm(split_part(l, ': ', 1)) on conflict do nothing;
insert into public.draw_alike (say, word) select distinct public.draw_norm(split_part(l, ': ', 1)), '' from regexp_split_to_table($w$cinnamon-roll: cinnamon bun, cinnamon swirl, cinnamon bread, cinnabon, bun, swirl bun, sweet roll, danish
ferris-wheel: big wheel, observation wheel, giant wheel, fair wheel, london eye
party-hat: birthday hat, birthday cap, party cone, cone hat, paper hat
christmas-tree: xmas tree, x-mas tree, holiday tree, decorated tree, fir tree, pine tree
ice-cream: ice cream cone, icecream cone, gelato, soft serve, ice cream cornet, cornet, ice lolly cone
watering-can: water can, watering pot, garden can, sprinkler can
roller-skate: roller skates, rollerskates, skate, roller blade, rollerblade, inline skate, quad skate, roller shoe
fire-engine: fire truck, firetruck, fire brigade, fire car, fire lorry, fire department truck
palm-tree: palm, coconut tree, coconut palm, beach tree
hot-air-balloon: air balloon, balloon ride, hot balloon, balloon with a basket, balloon basket, montgolfier
cup-of-tea: tea, tea cup, teacup, cup, mug, cup of coffee, coffee, coffee cup, mug of tea, mug of coffee, coffee mug, tea mug, hot drink, hot chocolate, cuppa, brew
bow-tie: bow, bowtie, dickie bow, fly tie
snail: garden snail, slug, slug with a house
lollipop: lolly, lolli, sucker, candy, sweet, candy on a stick, sweet on a stick, chupa chups
rose: red rose
storm: thunderstorm, thunder, lightning, rain cloud, thunder cloud, stormy cloud, bad weather, rain, lightning storm
ear: human ear
snake: serpent, cobra, python, viper, worm snake
roundabout: merry go round, carousel, carrousel, carousell
fingerprint: thumbprint, finger print, thumb print, finger mark
seashell: shell, sea shell, scallop, clam, conch, clam shell
sun: sunshine
flower: daisy, blossom, bloom, sunflower, tulip
clock: wall clock, watch, alarm clock, alarm
pizza: pizza slice, slice of pizza
wheel: tyre, tire, cartwheel, cart wheel, car wheel, bike wheel
spider: tarantula, daddy longlegs
compass: magnetic compass
lemon: lime
football: soccer ball, soccer, ball
mountain: mountains, hill, peak, mount everest, everest, mount fuji, alps, matterhorn
tent: camping tent, camping, teepee, tipi, wigwam
volcano: erupting volcano, eruption, etna, vesuvius
roof: rooftop, house roof, roof top
pyramid: pyramids, egypt, egyptian pyramid
rocket: spaceship, space ship, space rocket, space shuttle, shuttle, spacecraft, rocketship, rocket ship, missile
strawberry: berry
dog: puppy, doggy, doggie, pup, hound, pooch, dachshund, poodle, labrador, doggo
cat: kitten, kitty, pussycat, pussy cat, tomcat, kittycat
horse: pony, stallion, mare, foal, mustang
cow: bull, calf, cattle, ox, dairy cow
giraffe: girafe, giraff
sheep: lamb, ram, ewe
lion: king of the jungle, lion king, simba, lioness
table: desk, dining table, dinner table, kitchen table, coffee table
crocodile: croc, alligator, gator, crocodille, caiman
pig: piggy, piglet, hog, swine, peppa pig, pork
duck: duckling, ducky, rubber duck, mallard
penguin: pinguin, pingu, emperor penguin
chicken: hen, rooster, cock, cockerel, chick
owl: night owl, barn owl, hedwig
parrot: parakeet, macaw, budgie, cockatoo
swan: white swan
teapot: tea pot, kettle, tea kettle, teakettle, pot of tea
flamingo: pink bird
dove: pigeon, bird of peace, peace bird, peace dove
car: automobile, taxi, cab, sports car, race car, racing car, motorcar
bus: school bus, coach, double decker, double decker bus, tour bus
train: locomotive, steam train, railway, steam engine, choo choo, choo choo train, railroad
tractor: farm tractor
skateboard: skate board, longboard, long board
shoe: sneaker, trainer, boot, running shoe, sports shoe, nike, footwear
sofa: couch, settee, loveseat, love seat, armchair, divan
tortoise: turtle, sea turtle, land turtle
fish: goldfish, gold fish, nemo, tuna, salmon
whale: blue whale, orca, killer whale, sperm whale, moby dick, humpback, humpback whale
submarine: sub, uboat, u boat, yellow submarine
shark: great white, great white shark, jaws, hammerhead
leaf: leaves, autumn leaf, tree leaf, maple leaf
eye: eyeball, eye ball
boat: ship, sailboat, sail boat, sailing boat, sailing ship, yacht, vessel, sailing
plane: airplane, aeroplane, aircraft, jet, jet plane, air plane, airliner
banana: bananna
feather: quill, bird feather
umbrella: brolly, parasol, rain umbrella
mushroom: toadstool, fungus, shroom, champignon, fungi
lamp: desk lamp, table lamp, light, bedside lamp, reading lamp, floor lamp
jellyfish: medusa, jelly fish, jelly, portuguese man of war
tree: oak, oak tree, apple tree, big tree
balloon: birthday balloon, party balloon, helium balloon
broccoli: brocoli, broccolli, brocolli, brokkoli
parachute: skydiver, sky diver, skydiving, parachutist, paraglider, chute
bear: brown bear, grizzly, grizzly bear, teddy, teddy bear, teddybear, polar bear
monkey: ape, chimp, chimpanzee, gorilla
panda: panda bear, giant panda
mouse: rat, mice, mickey mouse
rabbit: bunny, bunny rabbit, hare, easter bunny
clown: jester, circus clown, joker, pierrot
astronaut: spaceman, space man, cosmonaut, spacewoman, space traveller, space traveler, man on the moon
snowman: snow man, frosty, olaf, frosty the snowman, snow person, snowwoman
robot: android, bot, droid, cyborg
potato: spud, tater, potatoe
octopus: octopuses, octopi, squid, kraken, octapus
crab: crabby
ant: ants
beetle: bug, scarab
hedgehog: porcupine, sonic, hedge hog, spiky animal
ladybird: ladybug, lady bug, lady bird, ladybeetle, lady beetle
bee: bumblebee, bumble bee, honey bee, honeybee, wasp, hornet
butterfly: moth, butter fly
scorpion: scorpio
lobster: crayfish, langoustine, crawfish, prawn
house: home, cottage, hut, cabin
castle: palace, fortress, fort, fairytale castle
lighthouse: light house, light tower, beacon
church: chapel, cathedral, kirk
birdhouse: bird house, nesting box, nest box, bird box, nestbox, bird feeder
letterbox: mailbox, mail box, post box, postbox, letter box
fridge: refrigerator, freezer, fridge freezer, frige
telephone: phone, old phone, handset, landline, telefone
book: open book, novel, notebook
present: gift, gift box, christmas present, birthday present, parcel, box with a bow, wrapped gift
pencil: pen, crayon, colored pencil, coloured pencil
candle: candlelight, candle light, birthday candle, wax candle
carrot: carot, carrott
toothbrush: tooth brush, electric toothbrush
guitar: electric guitar, acoustic guitar, bass guitar, ukulele, bass
violin: fiddle, viola, cello
spoon: teaspoon, tablespoon, soup spoon, wooden spoon
key: house key, door key, old key
broom: broomstick, broom stick, witch broom, witches broom, witchs broom, brush, sweeping brush, sweeper, besom
flute: recorder, whistle, pan flute
bathtub: bath, tub, bath tub, bathing tub, jacuzzi
soup: bowl of soup, soup bowl, hot soup, bowl, stew, ramen, broth
basket: picnic basket, shopping basket, hamper, wicker basket
bucket: pail, beach bucket
hat: cap, top hat, sunhat, sun hat, cowboy hat, bowler hat, fedora
crown: tiara, kings crown, queens crown, royal crown
cake: birthday cake, wedding cake, gateau, chocolate cake, cheesecake
muffin: cupcake, cup cake, fairy cake, blueberry muffin
nest: birds nest, bird nest, eggs in a nest
glasses: spectacles, specs, sunglasses, eyeglasses, eye glasses, shades, sun glasses, reading glasses
bicycle: bike, cycle, push bike, pushbike, road bike, mountain bike, bicicle
cherries: cherry
headphones: headset, head phones, earphones, ear phones, earmuffs
motorbike: motorcycle, motor bike, motor cycle, moped, scooter, vespa, harley, dirt bike, harley davidson
scissors: pair of scissors, shears, sissors
binoculars: field glasses, spyglass, opera glasses
dumbbell: dumbell, weights, weight, barbell, dumb bell, gym weight, dumbbells
kite: flying kite, dragon kite
$w$, '\n') l where l <> '' on conflict do nothing;
insert into public.draw_alike (say, word) select w, '' from unnest(string_to_array('airline bacon barry benny blood blush boom booth bosom both bowie brash brom brood brook broome bruh brushe budge bundy bush cabot caddy cain candie capping carat caro carol cart caste cayman cell champ chanel check cheery chic chico chime chip chuck chump cindy clamping click cloak coffer compa cora cornea corner corset cough cramping crock crouch crow crowd crowe cute daily dairy diva druid duchy ducking everett father flaming flowed fluke freeze frie fringe frost gloss grass hadley hailey haley hammer hanley harlem harper hartley harvey hawley hayley horde horne horned horner hose housed hurley jeter joke joked jolly lease leon lighting linking loave lowly macau money moose morse mose mousse moved muse navel nobel noel palate pane pawn peggy phoned phony piazza ping place plan planet plank plano plant plate pooh poole poppy porch pouch preset prevent prone quell quilt rabbi racket raman ramon raven recorded robo rocked rocker root roster sail sake salman salmond salomon salon saloon samba sear seine sell setter settle shack shaded shady shake shale shall shame shane shank shape shard share sharp shave shea sheen sheer sheet shelf shelly shep sher shine shooter sine skater slade slate sleep sleeper slider smear smell smiling snape snare sonia soon spade spark speaker spear spell spicer spine spoof squad stake stark state steep steeper store stormy story sucked swear sweat sweep sweeter swell swept swing swipe tabled tablet taker tale taper tara taser tate telephoned trail trailer trained trainee trait traitor tran tryin tuttle twain villa voila waterman weigh while whistler whole wight witch wright', ' ')) w on conflict do nothing;
-- how many letters are different: one too many, one missing, one wrong, or two swapped
create or replace function public.draw_slip(a text, b text) returns int language plpgsql immutable set search_path = '' as $$
declare n int := length(a); m int := length(b); p int[]; q int[]; r int[]; c int; i int; j int;
begin
  if abs(n - m) > 2 then return 9; end if;
  q := array(select generate_series(0, m));
  for i in 1..n loop
    r := array[i];
    for j in 1..m loop
      c := case when substr(a, i, 1) = substr(b, j, 1) then 0 else 1 end;
      r[j + 1] := least(q[j + 1] + 1, r[j] + 1, q[j] + c);
      if i > 1 and j > 1 and substr(a, i, 1) = substr(b, j - 1, 1) and substr(a, i - 1, 1) = substr(b, j, 1) then r[j + 1] := least(r[j + 1], p[j - 1] + 1); end if;
    end loop;
    p := q; q := r;
  end loop;
  return q[m + 1];
end $$;
-- is this the word? The same word, another name for it, or a typing slip. a and b are already plain
create or replace function public.draw_near(a text, b text) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if a = '' or b = '' then return false; end if;
  if a = b or exists (select 1 from public.draw_alike k where (k.say = a and k.word = b) or (k.say = b and k.word = a))
    or exists (select 1 from public.draw_alike k join public.draw_alike l on l.word = k.word where k.say = a and l.say = b and k.word <> '') then return true; end if;
  if exists (select 1 from public.draw_alike k where k.say = a) then return false; end if;
  if length(a) > length(b) and regexp_replace(a, '(.)\1+', '\1', 'g') = regexp_replace(b, '(.)\1+', '\1', 'g') then return true; end if;  -- "owll"
  return exists (select 1 from (select b x union all select k.say from public.draw_alike k where k.word = b) z
    where length(z.x) >= 5 and left(z.x, 1) = left(a, 1) and public.draw_slip(a, z.x) <= case when length(z.x) >= 9 then 2 else 1 end);
end $$;
-- a typed guess against the word: also "a very big whale" and "a whale with a hat" for a whale. Only for one word: a longer one of somebody's own has to be all there
-- "Manu's face", "a portrait of Manu" and "Manu" are the same drawing
create or replace function public.draw_who(t text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(btrim(t), '^((a|the)\s+)?(face|head|portrait|picture|photo|drawing|selfie)\s+of\s+', '', 'i'), '(['']s|[\u2019]s|s['']|s[\u2019])\s+(face|head|portrait|picture|photo|drawing|selfie|smile)$', '', 'i') $$;
create or replace function public.draw_hit(guess text, word text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare a text := public.draw_norm(guess); b text := public.draw_norm(word); t text[]; n int; k int; x text;
begin
  if public.draw_near(a, b) or public.draw_near(public.draw_norm(public.draw_who(guess)), public.draw_norm(public.draw_who(word))) then return true; end if;
  if exists (select 1 from public.draw_alike z where z.say = a) or (btrim(word) ~ '\s' and not exists (select 1 from public.draw_alike z where z.say = b)) then return false; end if;
  x := regexp_replace(btrim(regexp_replace(regexp_replace(lower(guess), '-', ' ', 'g'), '[[:punct:]]+', ' ', 'g')), '\s+(with|in|on|at|under|and|or|that|who|without|for|wearing|holding|doing|riding|before|after|by|to|is|as|from|not)\s.*$', '');
  t := regexp_split_to_array(btrim(x), '\s+'); n := coalesce(array_length(t, 1), 0);
  for k in 1..least(4, n) loop if public.draw_near(public.draw_norm(array_to_string(t[n - k + 1:n], ' ')), b) then return true; end if; end loop;
  return false;
end $$;
-- the letters of a word as a help. most = how many may be shown: a third, at least one, and two always stay hidden
create or replace function public.draw_most(w text) returns int language sql immutable set search_path = '' as $$
  select greatest(0, least(greatest(1, n / 3), n - 2)) from (select length(regexp_replace(w, '[[:space:][:punct:]]', '', 'g')) n) z $$;
create or replace function public.draw_letters(w text, help int, seed text) returns jsonb language sql immutable set search_path = '' as $$
  with c as (select ch, i, ch !~ '[[:space:][:punct:]]' as letter from regexp_split_to_table(replace(w, '-', ' '), '') with ordinality z(ch, i)),
    r as (select i, row_number() over (order by md5(seed || i)) k from c where letter)
  select jsonb_build_object('t', string_agg(case when not c.letter or r.k <= help - 1 then c.ch else '_' end, '' order by c.i), 'more', help <= public.draw_most(w)) from c left join r using (i) $$;
-- every typed guess that was wrong, of everybody who did not leave
create or replace function public.draw_texts(g uuid) returns table (seat smallint, i smallint, body text) language sql stable security definer set search_path = '' as $$
  select q.seat, (z.i - 1)::smallint, z.v ->> 0 from public.draw_guess q join public.draw_seat s on s.game_id = q.game_id and s.seat = q.seat and s.left_at is null and s.user_id is not null
    cross join lateral jsonb_array_elements(q.said) with ordinality z(v, i) where q.game_id = g and jsonb_array_length(z.v) < 3 $$;
-- since when you can choose who made you laugh: everybody has guessed, or two days are over and somebody has. null = not yet, or the drawing was taken back
create or replace function public.draw_ripe(g uuid) returns timestamptz language sql stable security definer set search_path = '' as $$
  select case when p.done_at is not null then p.done_at when p.began_at < now() - interval '2 days' and exists (select 1 from public.draw_guess q where q.game_id = g and coalesce(q.right_at, q.gave_at) is not null) then p.began_at + interval '2 days' end
    from public.draw_game p where p.id = g and p.kind = 'guess' and not exists (select 1 from public.draw_part x where x.game_id = g and x.gone) $$;
-- may this seat choose? Only who knows the word, and only when somebody else typed something
create or replace function public.draw_may(g uuid, s smallint) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.draw_seat y join public.draw_game p on p.id = y.game_id where y.game_id = g and y.seat = s and y.user_id is not null and y.left_at is null and y.away_at is null
      and (y.user_id = p.maker_id or exists (select 1 from public.draw_guess q where q.game_id = g and q.seat = s and coalesce(q.right_at, q.gave_at) is not null)))
    and exists (select 1 from public.draw_texts(g) t where t.seat <> s) $$;
-- the laughs of a drawing as one seat may see them: a laugh for me at once, the others when I have chosen myself. everyone = all who may choose have done it, or two more days are over
create or replace function public.draw_fun(g uuid, s smallint) returns jsonb language sql stable security definer set search_path = '' as $$
  with r as (select public.draw_ripe(g) open_at, public.draw_may(g, s) may, exists (select 1 from public.draw_vote v where v.game_id = g and v.seat = s) voted)
  select jsonb_build_object('open', r.open_at, 'can', r.open_at is not null and r.may and not r.voted, 'voted', r.voted,
    'everyone', r.open_at is not null and (r.open_at < now() - interval '2 days' or not exists (select 1 from public.draw_seat y where y.game_id = g and public.draw_may(g, y.seat) and not exists (select 1 from public.draw_vote v where v.game_id = g and v.seat = y.seat))),
    'laughs', coalesce((select jsonb_agg(jsonb_build_object('s', v.to_seat, 'i', v.i, 'by', v.seat, 'at', v.at) order by v.at) from public.draw_vote v where v.game_id = g and v.to_seat is not null and (v.to_seat = s or r.voted or not r.may)), '[]'::jsonb)) from r $$;
-- where an old joke comes from: whose it was, and when
create or replace function public.draw_joke(j uuid, u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object('me', case when l.to_user = u then true end, 'name', case when l.to_user <> u and c.person_id is not null then coalesce(c.nick, m.name) end, 'at', l.at))
    from public.laugh l left join public.circle_people c on c.owner_id = u and c.person_id = l.to_user left join public.circle_me m on m.user_id = l.to_user where l.id = j $$;
-- the old jokes I can draw: guesses that got a laugh in a drawing I am still in, each once, not those I drew already. The newest forty
create or replace function public.draw_pile(u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 't', q.body) || public.draw_joke(q.id, u) order by q.at desc), '[]'::jsonb) from (
    select * from (select distinct on (public.draw_norm(l.body)) l.id, l.body, l.at from public.laugh l join public.draw_seat s on s.game_id = l.ref and s.user_id = u and s.left_at is null
      where l.game = 'draw' and not l.gone and char_length(l.body) between 1 and 60 order by public.draw_norm(l.body), l.at) k
     where not exists (select 1 from public.draw_game p where p.began_by = u and p.own and public.draw_same(p.word, k.body)) order by k.at desc limit 40) q $$;

create or replace function public.draw_json(g uuid, u uuid, everything boolean) returns jsonb language sql stable security definer set search_path = '' as $$
  with z as (select p.*, me.seat me, me.seen_at, me.hung, me.joined_at, p.maker_id = u mine, l.lp, case when l.lp is null then p.done_at end open_at,
      p.kind = 'paper' or p.maker_id = u or q.over_at is not null knows, case when p.kind = 'paper' or p.maker_id = u then case when l.lp is null then p.done_at end else q.over_at end fin,
      l.lp is not null or exists (select 1 from public.draw_part x where x.game_id = p.id and x.by_seat = me.seat) drew
    from public.draw_game p join public.draw_seat me on me.game_id = p.id and me.user_id = u and me.left_at is null and me.away_at is null
      cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, me.seat) end lp) l
      left join lateral (select coalesce(q.right_at, q.gave_at) over_at from public.draw_guess q where q.game_id = p.id and q.seat = me.seat) q on true where p.id = g)
  select jsonb_build_object('id', z.id, 'kind', z.kind, 'pic', z.pic, 'n', z.n, 'sd', z.sd, 'opts', to_jsonb(z.opts), 'own', z.own, 'clue', z.clue, 'hint', case when not z.knows then (select public.draw_letters(z.word, q.help, z.id::text) from public.draw_guess q where q.game_id = z.id and q.seat = z.me and q.help > 0) end, 'joke', case when z.knows then public.draw_joke(z.joke, u) end, 'word', case when z.knows then z.word end, 'mine', z.mine, 'begun', z.began_by is not distinct from u, 'began', z.began_at, 'at', z.at, 'done', z.open_at, 'fin', z.fin, 'late', z.lp is not null,
    'seen', z.seen_at, 'joined', z.joined_at is not null, 'hung', z.hung, 'title', case when z.lp is null then z.title end, 'tby', case when z.lp is null then z.title_seat end, 'free', z.free, 'code', case when z.mine then z.code end,
    'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', s.seat, 'me', case when s.user_id = u then true end, 'ember', case when s.ember then true end,
                 'maker', case when s.user_id = z.maker_id then true end,
                 'id', case when c.person_id is not null then s.user_id end,
                 'name', case when s.ember then null when s.user_id = u then n.name when c.person_id is not null then coalesce(c.nick, n.name) when s.left_at is not null then null when s.user_id is null then s.name when s.joined_at is not null then n.name end,
                 'quiet', case when c.quiet then true end,
                 'code', case when s.user_id is null and z.mine then s.code end,
                 'here', case when s.joined_at is not null or s.ember then true end,
                 'left', case when s.left_at is not null and c.person_id is not null then s.left_at end,
                 'gone', case when s.left_at is not null or (s.user_id is null and not s.ember and s.code is null) then true end)) order by s.seat)
               from public.draw_seat s left join public.circle_me n on n.user_id = s.user_id left join public.circle_people c on c.owner_id = u and c.person_id = s.user_id where s.game_id = z.id),
    'parts', (select jsonb_agg(case when x.part = z.lp then jsonb_build_object('s', z.me, 'by', null, 'at', null, 'done', false, 'gone', false, 'ink', x.late, 'strip', null, 'cols', null)
                 else jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'was', x.was,
                 'on', not x.done and x.ink is not null and x.seat is distinct from z.me,
                 'ink', case when x.gone then null when not x.done then case when x.seat = z.me then x.ink end when everything and (z.kind = 'guess' or z.open_at is not null or x.by_seat = z.me) then x.ink end,
                 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) end order by x.part)
               from public.draw_part x cross join lateral (select z.kind = 'paper' and z.open_at is null and x.done and exists (select 1 from public.draw_part o where o.game_id = z.id and abs(o.part - x.part) = 1 and (o.part = z.lp or not o.done and (o.seat = z.me or o.seat is null and not z.drew))) near) y where x.game_id = z.id),
    'lines', coalesce((select jsonb_agg(jsonb_build_object('s', l.seat, 'body', l.body, 'at', l.at) order by l.at) from public.draw_line l join public.draw_seat s on s.game_id = l.game_id and s.seat = l.seat and s.left_at is null and s.user_id is not null where l.game_id = z.id), '[]'::jsonb),
    'guess', coalesce((select jsonb_agg(jsonb_build_object('s', q.seat, 'step', q.step, 'right', q.right_at is not null, 'gave', q.gave_at is not null, 'at', coalesce(q.right_at, q.gave_at), 'words', q.words, 'said', q.said, 'help', q.help) order by q.right_at nulls last)
               from public.draw_guess q join public.draw_seat s on s.game_id = q.game_id and s.seat = q.seat and s.left_at is null where q.game_id = z.id and (z.knows or q.seat = z.me)), '[]'::jsonb))
    || case when z.kind = 'guess' and z.knows then jsonb_build_object('fun', public.draw_fun(z.id, z.me)) else '{}'::jsonb end
  from z $$;
create or replace function public.draw_all() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := auth.uid(); r record;
begin
  if u is null then raise exception 'sign in first'; end if;
  -- a link you ended somewhere else ("end my old links") waits for nobody
  for r in select s.game_id, s.seat from public.draw_game p join public.draw_seat s on s.game_id = p.id join public.circle_invites i on i.code = s.code where p.maker_id = u and s.user_id is null and s.left_at is null and i.ended_at is not null loop
    update public.draw_seat s set code = null, left_at = now() where s.game_id = r.game_id and s.seat = r.seat; perform public.draw_care(r.game_id);
  end loop;
  for r in select p.id from public.draw_game p join public.circle_invites i on i.code = p.code where p.maker_id = u and i.ended_at is not null loop
    update public.draw_game p set code = null, free = 0 where p.id = r.id; perform public.draw_care(r.id);
  end loop;
  for r in select p.id from public.draw_game p where p.at < now() - interval '90 days' and p.done_at is null and p.kind = 'guess' and not exists (select 1 from public.draw_seat s where s.game_id = p.id and s.seen_at > now() - interval '90 days')
      and exists (select 1 from public.draw_guess q where q.game_id = p.id and (q.right_at is not null or q.gave_at is not null)) loop
    update public.draw_seat s set code = null, left_at = now() from public.draw_game p where p.id = r.id and s.game_id = r.id and s.left_at is null and s.away_at is null and s.user_id is distinct from p.maker_id
      and not exists (select 1 from public.draw_guess q where q.game_id = r.id and q.seat = s.seat and (q.right_at is not null or q.gave_at is not null));
    update public.draw_game p set code = null, free = 0 where p.id = r.id; perform public.draw_care(r.id);
  end loop;
  delete from public.draw_game p where p.at < now() - interval '90 days' and p.done_at is null and not exists (select 1 from public.draw_seat s where s.game_id = p.id and (s.seen_at > now() - interval '90 days' or s.hung is not null));
  return jsonb_build_object('now', now(), 'fun', public.laugh_sum(u), 'pile', public.draw_pile(u), 'places', jsonb_build_object('paper', public.draw_places(u, 'paper'), 'guess', public.draw_places(u, 'guess')), 'games', coalesce((select jsonb_agg(public.draw_json(q.id, u, false) order by q.at desc) from (
    select w.id, w.at, w.fin, row_number() over (partition by w.fin is null order by coalesce(w.fin, w.at) desc) k from public.draw_mylist(u) w) q
    where q.k <= 60), '[]'::jsonb));
end $$;
drop function if exists public.draw_start(uuid, text, text, int, int, text, text[], jsonb, boolean, int, jsonb, jsonb, int[]);
create or replace function public.draw_start(g uuid, kind text, pic text, n int, sd int, word text, opts text[], seats jsonb, grp boolean, part int, ink jsonb, strip jsonb, cols int[], own boolean default false, joke uuid default null, clue int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); x jsonb; i int := 0; k int := jsonb_array_length(seats); m int; gs boolean := draw_start.kind = 'guess'; ow boolean := draw_start.kind = 'guess' and (coalesce(draw_start.own, false) or draw_start.joke is not null); w text := draw_start.word;
begin
  if u is null then raise exception 'sign in first'; end if;
  if exists (select 1 from public.draw_game p where p.id = g) then
    if public.draw_mine(g) is null then raise exception 'bad id'; end if;
    return public.draw_out(g);
  end if;
  if (select count(*) from jsonb_array_elements(seats) e where e ? 'me') <> 1 then raise exception 'bad seats'; end if;
  -- a word of your own, or an old joke of the group: free text, and no nine words
  if ow then
    if draw_start.joke is not null then select z ->> 't' into w from jsonb_array_elements(public.draw_pile(u)) z where z ->> 'id' = draw_start.joke::text; if w is null then raise exception 'no such word'; end if;
    else w := public.draw_free(draw_start.word, 40); end if;
    if w is null then raise exception 'no such word'; end if;
  end if;
  if gs then
    if k > 6 or (k < 2 and not coalesce(grp, false)) or draw_start.n <> 1 or draw_start.part <> 0 or not ow and (cardinality(draw_start.opts) <> 9 or not (draw_start.word = any (draw_start.opts))) then raise exception 'bad seats'; end if;
  elsif k not between 2 and 6 or draw_start.n <> k or coalesce(grp, false) then raise exception 'bad seats'; end if;
  perform 1 from public.circle_me c where c.user_id = u for update;
  if (coalesce(grp, false) or exists (select 1 from jsonb_array_elements(seats) e where e ? 'id' or e ? 'name')) and public.draw_places(u, draw_start.kind) >= (case when gs then 12 else 6 end) then raise exception 'six games'; end if;
  if (select count(*) from public.draw_game p where p.began_by = u and p.began_at > now() - interval '24 hours') >= 20 then raise exception 'too many today'; end if;
  insert into public.draw_game (id, kind, maker_id, began_by, pic, n, sd, word, opts, own, joke, clue) values (g, draw_start.kind, u, u, case when gs then null else draw_start.pic end, draw_start.n, draw_start.sd, case when gs then w end, case when gs and not ow then draw_start.opts else '{}' end, ow, case when ow then draw_start.joke end, case when ow and draw_start.joke is null and draw_start.clue between 1 and 5 then draw_start.clue end);
  for x in select * from jsonb_array_elements(seats) loop
    if x ? 'me' then m := i; insert into public.draw_seat (game_id, seat, user_id, joined_at, seen_at) values (g, i, u, now(), now()); else perform public.draw_chair(g, u, i, x); end if;
    i := i + 1;
  end loop;
  if grp and k < 6 then update public.draw_game p set code = public.draw_link(u), free = 6 - k where p.id = g; end if;
  if gs then insert into public.draw_part (game_id, part, seat) values (g, 0, m); else insert into public.draw_part (game_id, part, seat) select g, q.i, q.i from generate_series(0, k - 1) q(i); end if;
  if not gs and draw_start.part <> m then raise exception 'bad seats'; end if;
  perform public.draw_put(g, draw_start.part, m::smallint, draw_start.ink, draw_start.strip, draw_start.cols);
  return public.draw_out(g);
end $$;

-- what could it be? You write, three times for as much of the drawing as you see. A wrong guess shows nothing new: only you say when you want one more line (draw_more). The nine words are a help at the very end (draw_try)
create or replace function public.draw_first(g uuid, text text, step int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint; w text; t text := public.draw_free(draw_first.text, 60); q public.draw_guess; hit boolean;
begin
  if t is null then raise exception 'no words'; end if;
  s := public.draw_go(g, greatest(3, draw_first.step));
  select p.word into w from public.draw_game p where p.id = g;
  select * into q from public.draw_guess y where y.game_id = g and y.seat = s for update;
  if q.right_at is not null or q.gave_at is not null or (select count(*) from jsonb_array_elements(q.said) z where (z ->> 1)::int = q.step) >= 3 + (case when q.step >= 10 then q.help else 0 end) then return public.draw_out(g); end if;
  hit := public.draw_hit(t, w);
  update public.draw_guess y set said = y.said || jsonb_build_array(case when hit then jsonb_build_array(t, y.step, 1) else jsonb_build_array(t, y.step) end), right_at = case when hit then now() end where y.game_id = g and y.seat = s;
  update public.draw_game p set at = now() where p.id = g;
  perform public.draw_care(g);
  return public.draw_out(g);
end $$;
-- a little help: how many letters, then one letter more each time. Who asks for help does not get the ribbon
create or replace function public.draw_help(g uuid, step int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_go(g, greatest(3, draw_help.step));
begin
  update public.draw_guess q set help = least(q.help + 1, 1 + public.draw_most(p.word)) from public.draw_game p where p.id = g and q.game_id = g and q.seat = s and q.right_at is null and q.gave_at is null;
  return public.draw_out(g);
end $$;
-- "That counts": the one who drew says that a guess was right after all. s, i = whose and which one. It stands from where it was said
create or replace function public.draw_count(g uuid, s int, i int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); q public.draw_guess;
begin
  if not exists (select 1 from public.draw_game p where p.id = g and p.kind = 'guess' and p.maker_id = u) or public.draw_mine(g) is null then raise exception 'not yours'; end if;
  select * into q from public.draw_guess y where y.game_id = g and y.seat = draw_count.s for update;
  if q.game_id is null or i < 0 or q.said -> i is null then raise exception 'no such guess'; end if;
  -- already right by writing: nothing to give
  if exists (select 1 from jsonb_array_elements(q.said) z where jsonb_array_length(z) > 2) then return public.draw_out(g); end if;
  update public.draw_guess y set said = jsonb_set(y.said, array[i::text], (y.said -> i) || '2'::jsonb), step = (y.said -> i ->> 1)::smallint, right_at = now(), gave_at = null where y.game_id = g and y.seat = draw_count.s;
  update public.draw_game p set at = now() where p.id = g;
  perform public.draw_care(g);
  return public.draw_out(g);
end $$;
-- who made you laugh? s, i = whose guess and which one. Both null = nobody this time. One answer, and it stays
create or replace function public.draw_laugh(g uuid, s int default null, i int default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me smallint := public.draw_mine(g); w text; o boolean; t text; k uuid;
begin
  if me is null then raise exception 'no seat'; end if;
  perform 1 from public.draw_game p where p.id = g for update;
  if public.draw_ripe(g) is null or not public.draw_may(g, me) then raise exception 'not yet'; end if;
  if draw_laugh.s is not null then
    select x.body, y.user_id into t, k from public.draw_texts(g) x join public.draw_seat y on y.game_id = g and y.seat = x.seat where x.seat = draw_laugh.s and x.i = draw_laugh.i and x.seat <> me;
    if t is null then raise exception 'no such guess'; end if;
  end if;
  insert into public.draw_vote (game_id, seat, to_seat, i) values (g, me, draw_laugh.s, case when draw_laugh.s is not null then draw_laugh.i end) on conflict do nothing;
  if found and k is not null then
    select p.word, p.own into w, o from public.draw_game p where p.id = g;
    perform public.laugh_add(auth.uid(), k, 'draw', g, t, case when o then w else replace(w, '-', ' ') end);
    update public.draw_game p set at = now() where p.id = g;
  end if;
  return public.draw_out(g);
end $$;
-- an old joke goes out of the words of the group, for everybody. Anyone who was in that drawing may do it. The laugh stays with the one who got it
create or replace function public.draw_drop(id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  update public.laugh l set gone = true from public.laugh k where k.id = draw_drop.id and k.game = 'draw' and l.game = 'draw' and public.draw_same(l.body, k.body) and exists (select 1 from public.draw_seat s where s.game_id = k.ref and s.user_id = u and s.left_at is null)
    and exists (select 1 from public.draw_seat s where s.game_id = l.ref and s.user_id = u and s.left_at is null);
  return public.draw_pile(u);
end $$;
create or replace function public.draw_report(g uuid) returns void language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if public.draw_mine(g) is null then raise exception 'no seat'; end if;
  if (select count(*) from public.draw_flag f where f.user_id = u and f.at > now() - interval '24 hours') >= 10 then return; end if;
  insert into public.draw_flag (game_id, user_id, what) select g, u, jsonb_build_object('kind', p.kind, 'pic', p.pic, 'word', p.word, 'title', p.title,
    'parts', (select jsonb_agg(jsonb_build_object('by', s.user_id, 'ink', x.ink) order by x.part) from public.draw_part x left join public.draw_seat s on s.game_id = g and s.seat = x.by_seat where x.game_id = g and x.done),
    'lines', (select jsonb_agg(jsonb_build_object('by', y.who, 'body', y.body)) from (select s.user_id who, l.body from public.draw_line l join public.draw_seat s on s.game_id = g and s.seat = l.seat where l.game_id = g
        union all select s.user_id, t.body from public.draw_texts(g) t join public.draw_seat s on s.game_id = g and s.seat = t.seat) y)) from public.draw_game p where p.id = g;
end $$;
create or replace function public.draw_peek(code text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'kind', p.kind, 'pic', p.pic, 'n', p.n, 'sd', p.sd, 'opts', to_jsonb(p.opts), 'own', p.own, 'clue', p.clue, 'began', p.began_at, 'at', p.at, 'from', m.name, 'late', l.lp is not null,
     'seats', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', x.seat, 'maker', case when x.user_id = p.maker_id then true end, 'me', case when x.seat = c.s then true end, 'here', case when x.seat = c.s then true end, 'ember', case when x.ember then true end)) order by x.seat) from public.draw_seat x where x.game_id = p.id and x.left_at is null and (p.kind = 'paper' or x.user_id = p.maker_id or x.seat = c.s))
              || case when c.grp then jsonb_build_array(jsonb_build_object('s', c.s, 'me', true, 'here', true)) else '[]'::jsonb end,
     'parts', (select jsonb_agg(case when x.part = l.lp then jsonb_build_object('s', c.s, 'by', null, 'at', null, 'done', false, 'gone', false, 'ink', null, 'strip', null, 'cols', null)
                 else jsonb_build_object('s', x.seat, 'by', x.by_seat, 'at', x.at, 'done', x.done, 'gone', x.gone, 'ink', case when p.kind = 'guess' and not x.gone then x.ink end, 'strip', case when y.near then x.strip end, 'cols', case when y.near then to_jsonb(x.cols) end) end order by x.part)
               from public.draw_part x cross join lateral (select p.kind = 'paper' and x.done and exists (select 1 from public.draw_part o where o.game_id = p.id and abs(o.part - x.part) = 1 and (o.part = l.lp or o.seat = c.s and not o.done)) near) y where x.game_id = p.id))
    from public.draw_code(draw_peek.code) c join public.draw_game p on p.id = c.g join public.circle_me m on m.user_id = p.maker_id cross join lateral (select case when p.kind = 'paper' then public.draw_late(p.id, c.s) end lp) l where p.kind = 'guess' or p.done_at is null or l.lp is not null $$;
-- a guess before they sign in: right or wrong, nothing else. Free text too
create or replace function public.draw_ask(code text, word text, step int default 1) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('right', public.draw_hit(draw_ask.word, p.word)) from public.draw_code(draw_ask.code) c join public.draw_game p on p.id = c.g and p.kind = 'guess' $$;
-- Manu takes a reported drawing away: the typed guesses and a word of somebody's own go with it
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
      update public.draw_guess q set said = '[]' where q.game_id = g and q.said <> '[]';
      update public.laugh l set body = '', about = null, gone = true where l.game = 'draw' and l.ref = g;
      update public.draw_seat x set code = null, left_at = now() where x.game_id = g and x.user_id is null and not x.ember and x.left_at is null;
      update public.draw_game y set title = null, title_seat = null, word = case when y.own then '...' else y.word end, code = null, free = 0, done_at = coalesce(y.done_at, now()) where y.id = g;
    end if;
  end if;
  delete from public.draw_flag f where f.game_id = g and f.at <= upto;
  return p.id is not null;
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'laugh\_%' or p.proname in ('draw_free','draw_norm','draw_same','draw_slip','draw_most','draw_letters','draw_near','draw_who','draw_hit','draw_texts','draw_ripe','draw_may','draw_fun','draw_joke','draw_pile','draw_json','draw_all','draw_start','draw_first','draw_help','draw_count','draw_laugh','draw_drop','draw_report','draw_peek','draw_ask')) loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('laugh_mine','draw_all','draw_start','draw_first','draw_help','draw_count','draw_laugh','draw_drop','draw_report') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('draw_peek','draw_ask') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'the new tables are shut' as what, bool_and(not has_table_privilege('authenticated', t, 'select') and not has_table_privilege('anon', t, 'select')) as ok from unnest(array['public.laugh','public.draw_vote','public.draw_alike']) t
union all select 'one draw_start', (select count(*) = 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'draw_start')
union all select 'visitors can not laugh', not has_function_privilege('anon', 'public.draw_laugh(uuid,int,int)', 'execute') and not has_function_privilege('authenticated', 'public.laugh_add(uuid,uuid,text,uuid,text,text)', 'execute');
