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

-- what it was about, when somebody wrote that themselves (a word of their own). It goes when their account goes
create table if not exists public.laugh_about (id uuid primary key references public.laugh (id) on delete cascade, by_user uuid not null references auth.users(id) on delete cascade, body text not null check (char_length(body) between 1 and 60));
alter table public.laugh_about enable row level security;
revoke all on public.laugh_about from public, anon, authenticated;

-- one person gives one laugh in one game. The second one is not counted. whose = who wrote "about" themselves, or nothing when it is a word of the game
create or replace function public.laugh_add(by_u uuid, to_u uuid, game text, ref uuid, body text, about text, whose uuid default null) returns boolean language plpgsql security definer set search_path = '' as $$
declare n uuid;
begin
  if by_u is null or to_u is null or by_u = to_u then return false; end if;
  insert into public.laugh (game, ref, by_user, to_user, body, about) values (laugh_add.game, laugh_add.ref, by_u, to_u, left(coalesce(laugh_add.body, ''), 80), case when whose is null then left(laugh_add.about, 60) end) on conflict do nothing returning id into n;
  if n is not null and whose is not null and laugh_add.about <> '' then insert into public.laugh_about (id, by_user, body) values (n, whose, left(laugh_add.about, 60)); end if;
  return n is not null;
end $$;
-- what happyLaugh on the page wants: my number, the numbers of my friends, and my last lines that made somebody laugh. Somebody who is no friend any more has no name
create or replace function public.laugh_sum(u uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('n', (select count(*) from public.laugh l where l.to_user = u),
    'of', coalesce((select jsonb_object_agg(q.to_user, q.n) from (select l.to_user, count(*) n from public.laugh l join public.circle_people c on c.owner_id = u and c.person_id = l.to_user group by 1) q), '{}'::jsonb),
    'best', coalesce((select jsonb_agg(jsonb_build_object('t', q.body, 'about', coalesce(q.about, (select a.body from public.laugh_about a where a.id = q.id)), 'by', coalesce(c.nick, case when c.person_id is not null then m.name end, 'A friend')) order by q.at desc)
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
alter table public.draw_guess add column if not exists lang text not null default 'en' check (lang ~ '^[a-z]{2}$');  -- the language of their page, for the letters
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
-- two texts are the same word, in any of the eight languages: big and small letters, accents, "a" or "the" in front, spaces, signs and the ending of many do not count. Hindi: with or without the dot. Arabic: with or without "al", all kinds of alif are one
create or replace function public.draw_norm(t text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
    translate(regexp_replace(normalize(lower(replace(replace(replace(replace(btrim(coalesce(t, '')), '-', ' '), 'ß', 'ss'), 'œ', 'oe'), 'æ', 'ae')), NFD), '[\u0300-\u036F\u0640\u064B-\u0655\u0670\u093C\u200B-\u200D]', '', 'g'), 'øıةىँ', 'oiهيं'),
    '^(an?|the|my|our|your|his|her|their|some|un|una|uno|unos|unas|el|la|los|las|mi|um|uma|uns|umas|o|os|as|meu|minha|der|die|das|den|dem|ein|eine|einen|einem|mein|meine|le|les|des|du|mon|ma|mes|ek|एक)\s+(?=\S)|^[ld][''’](?=\S{2})', ''),
    '(^|\s)ال(?=\S{2})', '\1', 'g'), '[\s!-/:-@\[-`{-~¡¿«»“”„‘’‚…·،؛؟।–—]+', '', 'g'), 'ies$', 'y'), '(ch|sh|x|ss)es$', '\1'), '([^s])s$', '\1') $$;
create or replace function public.draw_same(a text, b text) returns boolean language sql immutable set search_path = '' as $$
  select public.draw_norm(a) = public.draw_norm(b) and public.draw_norm(a) <> '' $$;
-- other names for the words of the game: say = what somebody types, word = the word it stands for. An empty word = a word of its own, and never a typing slip ("plant" is no plane)
-- first = in this language the thing comes first, "perro grande" is a dog
create table if not exists public.draw_alike (say text not null, word text not null, first boolean not null default false, primary key (say, word));
-- the 140 words of the game in the other languages, as the page writes them. For the letters of a hint
create table if not exists public.draw_name (word text not null, lang text not null, name text not null, primary key (word, lang));
alter table public.draw_name enable row level security;
revoke all on public.draw_name from public, anon, authenticated;
alter table public.draw_alike enable row level security;
revoke all on public.draw_alike from public, anon, authenticated;
truncate public.draw_alike, public.draw_name;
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
insert into public.draw_name (word, lang, name) select split_part(l, '|', 1), z.lang, split_part(l, '|', z.i + 1) from regexp_split_to_table($w$cinnamon-roll|सिनेमन रोल|rollo de canela|rolo de canela|rolinho de canela|Zimtschnecke|roulé à la cannelle|لفافة قرفة
ferris-wheel|जायंट व्हील|noria gigante|roda-gigante|roda-gigante|Riesenrad|grande roue|دولاب الملاهي
party-hat|पार्टी हैट|gorro de fiesta|chapéu de festa|chapéu de festa|Partyhut|chapeau de fête|قبعة حفلة
christmas-tree|क्रिसमस ट्री|árbol de Navidad|árvore de Natal|árvore de Natal|Tannenbaum|sapin de Noël|شجرة الميلاد
ice-cream|आइसक्रीम|helado|gelado|sorvete|Eis|glace|آيس كريم
watering-can|वॉटरिंग कैन|regadera|regador|regador|Gießkanne|arrosoir|مرشّة
roller-skate|रोलर स्केट|patín|patim|patins|Rollschuh|patin à roulettes|حذاء بعجلات
fire-engine|फ़ायर ब्रिगेड|camión de bomberos|carro de bombeiros|carro de bombeiros|Feuerwehrauto|camion de pompiers|سيارة إطفاء
palm-tree|नारियल का पेड़|palmera|palmeira|palmeira|Palme|palmier|نخلة
hot-air-balloon|हॉट एयर बैलून|globo aerostático|balão de ar quente|balão de ar quente|Heißluftballon|montgolfière|منطاد
cup-of-tea|चाय का कप|taza de té|chávena de chá|xícara de chá|Tasse Tee|tasse de thé|كوب شاي
bow-tie|बो टाई|corbatín|laço|gravata-borboleta|Fliege zum Anzug|nœud papillon|بابيون
snail|घोंघा|caracol|caracol|caracol|Schnecke|escargot|حلزون
lollipop|लॉलीपॉप|piruleta|chupa-chupa|pirulito|Lolli|sucette|مصاصة
rose|गुलाब|rosa|rosa|rosa|Rose|rose|وردة
storm|तूफ़ान|tormenta|tempestade|tempestade|Sturm|tempête|عاصفة
ear|कान|oreja|orelha|orelha|Ohr|oreille|أذن
snake|साँप|serpiente|cobra|cobra|Schlange|serpent|أفعى
roundabout|गोल चक्कर|glorieta|rotunda|rotatória|Kreisverkehr|rond-point|دوّار
fingerprint|उँगली का निशान|huella|impressão digital|impressão digital|Fingerabdruck|empreinte|بصمة
seashell|सीप|concha de mar|búzio|concha do mar|Muschel|coquillage|صدفة
sun|सूरज|sol|sol|sol|Sonne|soleil|شمس
flower|फूल|flor|flor|flor|Blume|fleur|زهرة
clock|घड़ी|reloj|relógio|relógio|Uhr|horloge|ساعة
pizza|पिज़्ज़ा|pizza|piza|pizza|Pizza|pizza|بيتزا
wheel|पहिया|rueda|roda|roda|Rad|roue|عجلة
spider|मकड़ी|araña|aranha|aranha|Spinne|araignée|عنكبوت
compass|दिशा-सूचक|brújula|bússola|bússola|Kompass|boussole|بوصلة
lemon|नींबू|limón|limão|limão|Zitrone|citron|ليمونة
football|फ़ुटबॉल|balón|bola de futebol|bola de futebol|Fußball|ballon de foot|كرة قدم
mountain|पहाड़|montaña|montanha|montanha|Berg|montagne|جبل
tent|टेंट|tienda de campaña|tenda|barraca|Zelt|tente|خيمة
volcano|ज्वालामुखी|volcán|vulcão|vulcão|Vulkan|volcan|بركان
roof|छत|tejado|telhado|telhado|Dach|toit|سقف
pyramid|पिरामिड|pirámide|pirâmide|pirâmide|Pyramide|pyramide|هرم
rocket|रॉकेट|cohete|foguetão|foguete|Rakete|fusée|صاروخ
strawberry|स्ट्रॉबेरी|fresa|morango|morango|Erdbeere|fraise|فراولة
dog|कुत्ता|perro|cão|cachorro|Hund|chien|كلب
cat|बिल्ली|gato|gato|gato|Katze|chat|قطة
horse|घोड़ा|caballo|cavalo|cavalo|Pferd|cheval|حصان
cow|गाय|vaca|vaca|vaca|Kuh|vache|بقرة
giraffe|जिराफ़|jirafa|girafa|girafa|Giraffe|girafe|زرافة
sheep|भेड़|oveja|ovelha|ovelha|Schaf|mouton|خروف
lion|शेर|león|leão|leão|Löwe|lion|أسد
table|मेज़|mesa|mesa|mesa|Tisch|table|طاولة
crocodile|मगरमच्छ|cocodrilo|crocodilo|crocodilo|Krokodil|crocodile|تمساح
pig|सूअर|cerdo|porco|porco|Schwein|cochon|خنزير
duck|बत्तख|pato|pato|pato|Ente|canard|بطة
penguin|पेंगुइन|pingüino|pinguim|pinguim|Pinguin|manchot|بطريق
chicken|मुर्गी|gallina|galinha|galinha|Huhn|poule|دجاجة
owl|उल्लू|búho|mocho|coruja|Eule|hibou|بومة
parrot|तोता|loro|papagaio|papagaio|Papagei|perroquet|ببغاء
swan|हंस|cisne|cisne|cisne|Schwan|cygne|بجعة
teapot|चायदानी|tetera|bule|bule|Teekanne|théière|إبريق شاي
flamingo|फ़्लेमिंगो|flamenco|flamingo|flamingo|Flamingo|flamant rose|فلامنغو
dove|कबूतर|paloma|pomba|pomba|Taube|colombe|حمامة
car|कार|auto|carro|carro|Auto|voiture|سيارة
bus|बस|autobús|autocarro|ônibus|Bus|bus|حافلة
train|ट्रेन|tren|comboio|trem|Zug|train|قطار
tractor|ट्रैक्टर|tractor|trator|trator|Traktor|tracteur|جرّار
skateboard|स्केटबोर्ड|skate|skate|skate|Skateboard|skate|لوح تزلج
shoe|जूता|zapato|sapato|sapato|Schuh|chaussure|حذاء
sofa|सोफ़ा|sofá|sofá|sofá|Sofa|canapé|أريكة
tortoise|कछुआ|tortuga|tartaruga|tartaruga|Schildkröte|tortue|سلحفاة
fish|मछली|pez|peixe|peixe|Fisch|poisson|سمكة
whale|व्हेल|ballena|baleia|baleia|Wal|baleine|حوت
submarine|पनडुब्बी|submarino|submarino|submarino|U-Boot|sous-marin|غواصة
shark|शार्क|tiburón|tubarão|tubarão|Hai|requin|قرش
leaf|पत्ता|hoja de árbol|folha de árvore|folha de árvore|Blatt|feuille d’arbre|ورقة شجر
eye|आँख|ojo|olho|olho|Auge|œil|عين
boat|नाव|barco|barco|barco|Boot|bateau|قارب
plane|हवाई जहाज़|avión|avião|avião|Flugzeug|avion|طائرة
banana|केला|plátano|banana|banana|Banane|banane|موزة
feather|पंख|pluma de ave|pena|pena|Feder|plume|ريشة
umbrella|छाता|paraguas|guarda-chuva|guarda-chuva|Regenschirm|parapluie|مظلة
mushroom|मशरूम|seta|cogumelo|cogumelo|Pilz|champignon|فطر
lamp|लैंप|lámpara|candeeiro|abajur|Lampe|lampe|مصباح
jellyfish|जेलीफ़िश|medusa|alforreca|água-viva|Qualle|méduse|قنديل بحر
tree|पेड़|árbol|árvore|árvore|Baum|arbre|شجرة
balloon|ग़ुब्बारा|globo|balão|balão|Luftballon|ballon|بالون
broccoli|ब्रोकली|brócoli|brócolos|brócolis|Brokkoli|brocoli|بروكلي
parachute|पैराशूट|paracaídas|paraquedas|paraquedas|Fallschirm|parachute|باراشوت
bear|भालू|oso|urso|urso|Bär|ours|دب
monkey|बंदर|mono|macaco|macaco|Affe|singe|قرد
panda|पांडा|panda|panda|panda|Panda|panda|باندا
mouse|चूहा|ratón|rato|rato|Maus|souris|فأر
rabbit|ख़रगोश|conejo|coelho|coelho|Hase|lapin|أرنب
clown|जोकर|payaso|palhaço|palhaço|Clown|clown|مهرّج
astronaut|अंतरिक्ष यात्री|astronauta|astronauta|astronauta|Astronaut|astronaute|رائد فضاء
snowman|स्नोमैन|muñeco de nieve|boneco de neve|boneco de neve|Schneemann|bonhomme de neige|رجل ثلج
robot|रोबोट|robot|robô|robô|Roboter|robot|روبوت
potato|आलू|papa|batata|batata|Kartoffel|pomme de terre|بطاطس
octopus|ऑक्टोपस|pulpo|polvo|polvo|Krake|pieuvre|أخطبوط
crab|केकड़ा|cangrejo|caranguejo|caranguejo|Krabbe|crabe|سلطعون
ant|चींटी|hormiga|formiga|formiga|Ameise|fourmi|نملة
beetle|गुबरैला|escarabajo|escaravelho|besouro|Käfer|scarabée|خنفساء
hedgehog|कँटीला चूहा|erizo|ouriço|ouriço|Igel|hérisson|قنفذ
ladybird|लेडीबग|mariquita|joaninha|joaninha|Marienkäfer|coccinelle|دعسوقة
bee|मधुमक्खी|abeja|abelha|abelha|Biene|abeille|نحلة
butterfly|तितली|mariposa|borboleta|borboleta|Schmetterling|papillon|فراشة
scorpion|बिच्छू|escorpión|escorpião|escorpião|Skorpion|scorpion|عقرب
lobster|लॉब्स्टर|langosta|lagosta|lagosta|Hummer|homard|كركند
house|घर|casa|casa|casa|Haus|maison|بيت
castle|क़िला|castillo|castelo|castelo|Burg|château|قلعة
lighthouse|लाइटहाउस|faro|farol|farol|Leuchtturm|phare|منارة
church|चर्च|iglesia|igreja|igreja|Kirche|église|كنيسة
birdhouse|पंछी का घर|casita de pájaros|casa de pássaros|casa de passarinho|Vogelhaus|nichoir|بيت عصافير
letterbox|लेटर बॉक्स|buzón|caixa do correio|caixa de correio|Briefkasten|boîte aux lettres|صندوق بريد
fridge|फ़्रिज|refrigerador|frigorífico|geladeira|Kühlschrank|frigo|ثلاجة
telephone|टेलीफ़ोन|teléfono|telefone|telefone|Telefon|téléphone|هاتف
book|किताब|libro|livro|livro|Buch|livre|كتاب
present|तोहफ़ा|regalo|presente|presente|Geschenk|cadeau|هدية
pencil|पेंसिल|lápiz|lápis|lápis|Bleistift|crayon|قلم رصاص
candle|मोमबत्ती|vela|vela|vela|Kerze|bougie|شمعة
carrot|गाजर|zanahoria|cenoura|cenoura|Karotte|carotte|جزرة
toothbrush|टूथब्रश|cepillo de dientes|escova de dentes|escova de dentes|Zahnbürste|brosse à dents|فرشاة أسنان
guitar|गिटार|guitarra|guitarra|violão|Gitarre|guitare|غيتار
violin|वायलिन|violín|violino|violino|Geige|violon|كمان
spoon|चम्मच|cuchara|colher|colher|Löffel|cuillère|ملعقة
key|चाबी|llave|chave|chave|Schlüssel|clé|مفتاح
broom|झाड़ू|escoba|vassoura|vassoura|Besen|balai|مكنسة
flute|बाँसुरी|flauta|flauta|flauta|Flöte|flûte|ناي
bathtub|बाथटब|bañera|banheira|banheira|Badewanne|baignoire|حوض استحمام
soup|सूप|sopa|sopa|sopa|Suppe|soupe|شوربة
basket|टोकरी|canasta|cesto|cesta|Korb|panier|سلة
bucket|बाल्टी|balde|balde|balde|Eimer|seau|دلو
hat|टोपी|sombrero|chapéu|chapéu|Hut|chapeau|قبعة
crown|मुकुट|corona|coroa|coroa|Krone|couronne|تاج
cake|केक|pastel|bolo|bolo|Kuchen|gâteau|كعكة
muffin|मफ़िन|muffin|queque|muffin|Muffin|muffin|مافن
nest|घोंसला|nido|ninho|ninho|Nest|nid|عش
glasses|चश्मा|gafas|óculos|óculos|Brille|lunettes|نظارة
bicycle|साइकिल|bicicleta|bicicleta|bicicleta|Fahrrad|vélo|دراجة
cherries|चेरी|cerezas|cerejas|cerejas|Kirschen|cerises|كرز
headphones|हेडफ़ोन|auriculares|auscultadores|fones de ouvido|Kopfhörer|casque audio|سماعات
motorbike|मोटरसाइकिल|moto|mota|moto|Motorrad|moto|دراجة نارية
scissors|कैंची|tijeras|tesoura|tesoura|Schere|ciseaux|مقص
binoculars|दूरबीन|binoculares|binóculos|binóculos|Fernglas|jumelles|منظار
dumbbell|डंबल|mancuerna|haltere|haltere|Hantel|haltère|دمبل
kite|पतंग|cometa|papagaio de papel|pipa|Papierdrachen|cerf-volant|طائرة ورقية$w$, E'\n') l cross join (values ('hi', 1), ('es', 2), ('pt', 3), ('br', 4), ('de', 5), ('fr', 6), ('ar', 7)) z(lang, i);
insert into public.draw_alike (say, word, first) select q.say, q.word, bool_or(q.f) and not exists (select 1 from public.draw_alike e where e.say = q.say) from (
  select public.draw_norm(a) say, public.draw_norm(split_part(l, '|', 1)) word, z.f from regexp_split_to_table($w$cinnamon-roll|सिनेमन रोल, दालचीनी रोल, cinnamon roll|rollo de canela, rol de canela, caracola, bollo de canela, caracol de canela|rolo de canela, rolinho de canela, caracol de canela, pão de canela|Zimtschnecke, Schnecke, Zimtrolle, Hefeschnecke|roulé à la cannelle, roulé, brioche à la cannelle, pain aux raisins, escargot|لفافة قرفة, سينامون, سينابون
ferris-wheel|जायंट व्हील, झूला, बड़ा झूला, jhula, giant wheel|noria gigante, noria, rueda de la fortuna, rueda gigante, vuelta al mundo, rueda de chicago|roda-gigante, roda gigante|Riesenrad, Rummelrad, Rad|grande roue, grand roue, roue|دولاب الملاهي, العجلة الدوارة, ساقية
party-hat|पार्टी हैट, जन्मदिन की टोपी, टोपी, topi|gorro de fiesta, gorro, gorro de cumpleaños, sombrero de fiesta, cono|chapéu de festa, chapéu de aniversário, chapéu, chapeuzinho|Partyhut, Partyhütchen, Geburtstagshut, Hut, Hütchen|chapeau de fête, chapeau pointu, chapeau d'anniversaire, chapeau|قبعة حفلة, طرطور, قبعة عيد ميلاد
christmas-tree|क्रिसमस ट्री, christmas tree, क्रिसमस का पेड़|árbol de Navidad, árbol navideño, pino, pino de navidad, arbolito|árvore de Natal, pinheiro, pinheiro de Natal, árvore|Tannenbaum, Weihnachtsbaum, Christbaum, Tanne|sapin de Noël, arbre de Noël, sapin|شجرة الميلاد, شجرة عيد الميلاد, شجرة الكريسماس
ice-cream|आइसक्रीम, ice cream, कुल्फ़ी, kulfi|helado, cono de helado, cucurucho, nieve, barquillo|gelado, sorvete, casquinha, cone, gelado de cone|Eis, Eiscreme, Eistüte, Eiswaffel, Speiseeis|glace, cornet, cornet de glace, crème glacée|آيس كريم, بوظة, مثلجات, جيلاتي
watering-can|वॉटरिंग कैन, पानी का डिब्बा, फुहारा, hazara, हज़ारा|regadera, jarra, regadora|regador, rega dor|Gießkanne, Kanne|arrosoir, arosoir|مرشّة, رشاش, مرش, إبريق سقي
roller-skate|रोलर स्केट, स्केट, रोलर स्केट्स, skates|patín, patines, patín de ruedas|patim, patins, patins de rodas, patim de rodas|Rollschuh, Rollschuhe, Inliner, Inlineskate, Rollerskate|patin à roulettes, patins, rollers, roller, patins à roulettes|حذاء بعجلات, سكيت, مزلاج, حذاء تزلج
fire-engine|फ़ायर ब्रिगेड, दमकल, damkal, आग बुझाने वाली गाड़ी|camión de bomberos, bombero, bomberos, carro de bomberos, autobomba, camión|carro de bombeiros, caminhão de bombeiros, camião de bombeiros, bombeiros, carro dos bombeiros|Feuerwehrauto, Feuerwehr, Feuerwehrwagen, Löschfahrzeug|camion de pompiers, pompier, pompiers, camion pompier, voiture de pompiers|سيارة إطفاء, إطفائية, سيارة الإطفاء, مطافئ
palm-tree|नारियल का पेड़, खजूर, ताड़, नारियल, nariyal, khajoor|palmera, palma, cocotero|palmeira, palma, coqueiro|Palme, Palmenbaum, Kokospalme|palmier, cocotier, palme|نخلة, شجرة نخيل, نخيل
hot-air-balloon|हॉट एयर बैलून, ग़ुब्बारा, gubbara, balloon|globo aerostático, globo, montgolfiera, globo de aire caliente|balão de ar quente, balão|Heißluftballon, Ballon, Fesselballon|montgolfière, ballon, ballon à air chaud, mongolfière|منطاد, بالون, بالون هوائي
cup-of-tea|चाय का कप, चाय, chai, कप, cup, प्याला|taza de té, taza, té, café, taza de café|chávena de chá, xícara de chá, chá, café, xícara, chávena, caneca, xícara de café, chávena de café|Tasse Tee, Tasse, Tee, Kaffee, Tasse Kaffee, Teetasse, Kaffeetasse, Becher|tasse de thé, tasse, thé, café, tasse de café|كوب شاي, شاي, كوب, فنجان, قهوة, فنجان شاي, فنجان قهوة
bow-tie|बो टाई, bow tie, टाई|corbatín, pajarita, corbata de moño, humita, corbata, lazo|laço, gravata-borboleta, laçarote, gravata, papillon, gravata borboleta|Fliege zum Anzug, Fliege, Schleife|nœud papillon, noeud pap, noeud, nœud|بابيون, ربطة عنق, فيونكة, بابيونة
snail|घोंघा, ghongha, snail|caracol, babosa|caracol, lesma|Schnecke, Nacktschnecke, Weinbergschnecke|escargot, limace, colimaçon|حلزون, بزاقة
lollipop|लॉलीपॉप, lollipop, टॉफ़ी, toffee|piruleta, chupetín, paleta, chupachups, chupa chups, colombina, dulce, caramelo|chupa-chupa, pirulito, chupa chupa, rebuçado, doce|Lolli, Lutscher, Dauerlutscher, Bonbon|sucette, chupa chups, bonbon|مصاصة, مصاص, حلوى, لوليبوب
rose|गुलाब, gulab|rosa, flor, rosas|rosa, flor, rosas|Rose, Rosen, Blume|rose, fleur|وردة, زهرة, ورد, وردة حمراء
storm|तूफ़ान, toofan, आँधी, बारिश, बिजली, barish, bijli, बादल|tormenta, tempestad, trueno, rayo, lluvia, nube, relámpago, tormenta eléctrica|tempestade, trovoada, trovão, raio, relâmpago, chuva, nuvem, temporal|Sturm, Gewitter, Unwetter, Blitz, Donner, Regen, Regenwolke, Gewitterwolke|tempête, orage, éclair, tonnerre, pluie, nuage, foudre|عاصفة, رعد, برق, مطر, غيمة, إعصار
ear|कान, kaan|oreja, oído|orelha, ouvido|Ohr, Ohren|oreille, oreilles|أذن, آذان
snake|साँप, saanp, नाग, naag, सर्प|serpiente, culebra, víbora, cobra, boa|cobra, serpente, jiboia, víbora|Schlange, Kobra, Viper, Natter|serpent, cobra, vipère, couleuvre|أفعى, ثعبان, حية, كوبرا
roundabout|गोल चक्कर, gol chakkar, चौराहा|glorieta, rotonda, redondel, óvalo, tiovivo, carrusel|rotunda, rotatória, rotatoria, carrossel|Kreisverkehr, Kreisel, Karussell|rond-point, manège, carrefour giratoire, carrousel|دوّار, دوار, مفترق طرق
fingerprint|उँगली का निशान, अँगूठे का निशान, fingerprint, अंगूठा|huella, huella dactilar, huella digital|impressão digital, digital, impressão, dedada|Fingerabdruck, Fingerabdrücke, Daumenabdruck|empreinte, empreinte digitale, empreintes|بصمة, بصمة إصبع, بصمة اليد
seashell|सीप, शंख, shankh, seep, shell|concha de mar, concha, caracola, almeja|búzio, concha do mar, concha, vieira, conchinha|Muschel, Muscheln, Jakobsmuschel|coquillage, coquille, coquille saint-jacques|صدفة, محارة, قوقعة
sun|सूरज, suraj, सूर्य|sol, solecito|sol, solzinho|Sonne, Sonnenschein|soleil, le soleil|شمس, الشمس
flower|फूल, phool, पुष्प|flor, florecita, margarita, girasol, tulipán|flor, margarida, girassol, tulipa, florzinha|Blume, Gänseblümchen, Sonnenblume, Tulpe, Blüte|fleur, marguerite, tournesol, tulipe, pâquerette|زهرة, ورد, وردة, عباد الشمس
clock|घड़ी, ghadi, घड़ियाल|reloj, reloj de pared, despertador|relógio, despertador, relógio de parede|Uhr, Wanduhr, Wecker, Armbanduhr, Uhrzeit|horloge, montre, réveil, pendule|ساعة, ساعة حائط, منبه
pizza|पिज़्ज़ा, pizza, पिज़ा|pizza, porción de pizza, trozo de pizza|piza, pizza, fatia de pizza|Pizza, Pizzastück, Stück Pizza|pizza, part de pizza, pizzas|بيتزا, قطعة بيتزا, بيزا
wheel|पहिया, pahiya, टायर, चक्का, tyre|rueda, llanta, neumático, rueda de carro|roda, pneu, roda de carro|Rad, Reifen, Autoreifen, Wagenrad|roue, pneu|عجلة, دولاب, إطار
spider|मकड़ी, makdi, मकड़|araña, tarántula, arañita|aranha, tarântula|Spinne, Tarantel, Vogelspinne|araignée, tarentule, mygale|عنكبوت, عنكبوتة
compass|दिशा-सूचक, compass, कम्पास, कंपास|brújula, compás|bússola, compasso|Kompass, Windrose|boussole, rose des vents|بوصلة, كومباس
lemon|नींबू, nimbu, निम्बू|limón, lima|limão, lima|Zitrone, Limette, Limone|citron, citron vert, lime|ليمونة, ليمون, ليم
football|फ़ुटबॉल, football, गेंद, gend, ball, बॉल, फुटबॉल|balón, pelota, balón de fútbol, pelota de fútbol, fútbol|bola de futebol, bola, futebol|Fußball, Ball, Fussball|ballon de foot, ballon, foot, ballon de football, balle|كرة قدم, كرة, كرة القدم, فوتبول
mountain|पहाड़, pahad, पर्वत, parvat, चोटी|montaña, monte, cerro, montañas, volcán nevado|montanha, monte, serra, montanhas|Berg, Berge, Gebirge, Gipfel, Matterhorn|montagne, montagnes, mont, sommet|جبل, جبال, قمة
tent|टेंट, tent, तंबू, tambu, तम्बू|tienda de campaña, carpa, tienda, casa de campaña, camping|tenda, barraca, acampamento|Zelt, Zelte, Camping, Campingzelt|tente, camping, tipi, tente de camping|خيمة, مخيم, خيام
volcano|ज्वालामुखी, jwalamukhi|volcán, volcán en erupción, erupción|vulcão, vulcão em erupção, erupção|Vulkan, Vulkanausbruch|volcan, éruption, volcan en éruption|بركان, بركان ثائر
roof|छत, chhat, छप्पर|tejado, techo, tejas|telhado, teto, tecto, telha|Dach, Hausdach|toit, toiture, toit de maison|سقف, سطح
pyramid|पिरामिड, pyramid, पिरामिड्स|pirámide, pirámides, egipto|pirâmide, pirâmides, egito, egipto|Pyramide, Pyramiden, Ägypten|pyramide, pyramides, égypte|هرم, أهرام, أهرامات, مصر
rocket|रॉकेट, rocket, अंतरिक्ष यान|cohete, nave espacial, nave, cohete espacial, misil|foguetão, foguete, nave, nave espacial, míssil|Rakete, Raumschiff, Raumfähre, Mondrakete|fusée, navette, vaisseau spatial, navette spatiale, missile|صاروخ, مركبة فضائية, سفينة فضاء, مكوك
strawberry|स्ट्रॉबेरी, strawberry|fresa, frutilla|morango, moranguinho|Erdbeere, Erdbeeren|fraise, fraises|فراولة, فريز, توت
dog|कुत्ता, kutta, पिल्ला, pilla, कुतिया|perro, perrito, cachorro, can|cão, cachorro, cachorrinho, cãozinho, cadela|Hund, Welpe, Hündchen, Dackel, Pudel|chien, chiot, toutou, caniche|كلب, جرو, كلاب
cat|बिल्ली, billi, बिल्ला, बिलौटा|gato, gatito, minino, michi, gata|gato, gatinho, gatinha, gata|Katze, Kätzchen, Kater, Mieze|chat, chaton, minou, chatte|قطة, قط, هرة, بسة, قطة صغيرة
horse|घोड़ा, ghoda, घोड़ी, टट्टू|caballo, yegua, poni, potro|cavalo, égua, pônei, pónei, potro|Pferd, Pony, Stute, Fohlen, Hengst|cheval, poney, jument, poulain|حصان, فرس, خيل, مهر
cow|गाय, gaay, gai, बैल, बछड़ा|vaca, toro, ternera, vaquita, ternero, buey|vaca, boi, touro, vitela, bezerro|Kuh, Kalb, Bulle, Stier, Rind|vache, taureau, veau, bœuf|بقرة, عجل, ثور
giraffe|जिराफ़, giraffe, जिराफ|jirafa, girafa|girafa, girafas|Giraffe, Girafe|girafe, girafes|زرافة, زرافات
sheep|भेड़, bhed, मेमना, भेड़ें|oveja, cordero, borrego, ovejita, carnero|ovelha, cordeiro, carneiro, borrego|Schaf, Lamm, Schaaf, Schäfchen|mouton, agneau, brebis, bélier|خروف, نعجة, حمل, غنمة, خاروف
lion|शेर, sher, सिंह, बब्बर शेर|león, leona|leão, leoa|Löwe, Löwin, Loewe|lion, lionne|أسد, لبؤة, ليث
table|मेज़, mez, टेबल|mesa, escritorio, mesita|mesa, secretária, escrivaninha, mesinha|Tisch, Schreibtisch, Esstisch, Tische|table, bureau, table à manger|طاولة, مكتب, مائدة, ترابيزة
crocodile|मगरमच्छ, magarmach, magarmachh, घड़ियाल|cocodrilo, caimán, aligátor, lagarto|crocodilo, jacaré|Krokodil, Alligator, Kroko|crocodile, alligator, caïman, croco|تمساح, تماسيح, تمساحة
pig|सूअर, suar, सुअर|cerdo, puerco, cochino, chancho, marrano, cerdito|porco, porquinho, leitão, porca|Schwein, Ferkel, Sau, Schweinchen|cochon, porc, porcelet, truie|خنزير, خنزيرة
duck|बत्तख, battakh, batakh, बतख|pato, patito, pata|pato, patinho, pata|Ente, Entchen, Erpel, Gummiente, Badeente|canard, caneton, colvert|بطة, بط, بطة صغيرة
penguin|पेंगुइन, penguin|pingüino, pingüinos|pinguim, pinguins|Pinguin, Pinguine|manchot, pingouin|بطريق, بطاريق
chicken|मुर्गी, murgi, मुर्गा, murga, चूज़ा, चिकन|gallina, pollo, gallo, pollito|galinha, frango, galo, pintinho, pinto|Huhn, Henne, Hahn, Hähnchen, Küken|poule, poulet, coq, poussin|دجاجة, ديك, كتكوت, فرخة, صوص
owl|उल्लू, ullu|búho, lechuza, tecolote, mochuelo|mocho, coruja|Eule, Uhu, Kauz|hibou, chouette|بومة, بوم
parrot|तोता, tota|loro, papagayo, guacamayo, cotorra, perico|papagaio, arara, periquito|Papagei, Papagai, Ara, Sittich|perroquet, perruche, ara|ببغاء, ببغاوة
swan|हंस, hans, बत्तख|cisne, cisnes|cisne, cisnes|Schwan, Schwäne|cygne, cygnes|بجعة, إوزة, وزة, تم
teapot|चायदानी, केतली, ketli|tetera, jarra de té, pava|bule, chaleira, bule de chá|Teekanne, Kanne, Teekessel, Kessel|théière, bouilloire, théiere|إبريق شاي, إبريق, غلاية, براد شاي
flamingo|फ़्लेमिंगो, flamingo|flamenco, flamingo|flamingo|Flamingo, Flamingos|flamant rose, flamant, flamand rose|فلامنغو, فلامينجو, نحام
dove|कबूतर, kabutar, फ़ाख्ता|paloma, paloma de la paz, pichón|pomba, pombo, pombinha, pomba da paz|Taube, Friedenstaube|colombe, pigeon, tourterelle|حمامة, حمام, يمامة
car|कार, gaadi, गाड़ी, car|auto, coche, carro, automóvil, taxi|carro, automóvel, táxi, carrinho|Auto, Wagen, PKW, Taxi, Rennwagen|voiture, auto, automobile, bagnole, taxi|سيارة, عربية, تاكسي, عربة
bus|बस, bus|autobús, camión, colectivo, guagua, bus, autobus, ómnibus|autocarro, ônibus|Bus, Omnibus, Reisebus, Schulbus|bus, autobus, autocar, car|حافلة, باص, أوتوبيس, اتوبيس
train|ट्रेन, रेलगाड़ी, relgaadi, rail, train|tren, ferrocarril, locomotora, metro|comboio, trem, locomotiva, metrô, metro|Zug, Bahn, Eisenbahn, Lok, Lokomotive|train, locomotive, tgv|قطار, ترين
tractor|ट्रैक्टर, tractor|tractor, tractores|trator, tractor|Traktor, Trecker, Schlepper, Traktoren|tracteur, tracteurs|جرّار, تراكتور
skateboard|स्केटबोर्ड, skateboard, स्केट|skate, monopatín, patineta, tabla de skate|skate, skateboard, prancha de skate|Skateboard, Longboard, Rollbrett|skate, planche à roulettes, skateboard|لوح تزلج, سكيت بورد, سكيتبورد, لوح التزلج
shoe|जूता, joota, juta, जूते, चप्पल, jute|zapato, zapatilla, tenis, zapatos, bota|sapato, ténis, tênis, bota, sapatilha, sapatos|Schuh, Schuhe, Turnschuh, Sneaker, Stiefel|chaussure, basket, baskets, chaussures, botte, soulier|حذاء, كندرة, جزمة, بوط
sofa|सोफ़ा, sofa, सोफा, दीवान|sofá, sillón, diván, butaca|sofá, sofa, poltrona, divã|Sofa, Couch, Sessel|canapé, sofa, divan, fauteuil|أريكة, كنبة, صوفا
tortoise|कछुआ, kachua, कछुवा|tortuga, tortuga marina, tortuguita|tartaruga, cágado, jabuti, tartaruga marinha|Schildkröte, Kröte, Schildkröten, Meeresschildkröte|tortue, tortue de mer|سلحفاة, سلحفة
fish|मछली, machli, machhli|pez, pescado, pececito, pez dorado|peixe, peixinho, peixe dourado|Fisch, Fische, Goldfisch|poisson, poisson rouge, poissons|سمكة, سمك, سمكة ذهبية
whale|व्हेल, whale, व्हेल मछली, ह्वेल|ballena, cachalote, orca, ballena azul|baleia, cachalote, orca, baleia azul|Wal, Walfisch, Orca, Blauwal, Pottwal|baleine, cachalot, orque, baleine bleue|حوت, أوركا, الحوت الأزرق
submarine|पनडुब्बी, pandubbi|submarino, sumergible|submarino, submarino amarelo|U-Boot, Unterseeboot, U Boot, UBoot|sous-marin, sousmarin|غواصة, غواصات
shark|शार्क, shark, शार्क मछली|tiburón, tiburon blanco, tiburón blanco|tubarão, tubarão branco|Hai, Haifisch, weißer Hai|requin, grand requin blanc|قرش, سمكة قرش, سمك القرش
leaf|पत्ता, patta, पत्ती, patti|hoja de árbol, hoja|folha de árvore, folha|Blatt, Blätter, Laub, Laubblatt|feuille d’arbre, feuille, feuille d'automne|ورقة شجر, ورقة, ورقة شجرة
eye|आँख, aankh, aank, आंख|ojo, ojos|olho, olhos|Auge, Augen|œil, yeux, oeil|عين, عيون
boat|नाव, naav, नौका, जहाज़, jahaz, नाँव|barco, velero, bote, buque, nave, lancha|barco, navio, veleiro, bote, lancha, barquinho|Boot, Schiff, Segelboot, Segelschiff|bateau, voilier, navire, barque|قارب, سفينة, مركب, زورق, يخت
plane|हवाई जहाज़, hawai jahaz, जहाज़, विमान, हवाईजहाज, plane|avión, aeroplano, avioneta, jet|avião, aeroplano, avioneta, jato|Flugzeug, Flieger, Jet, Düsenjet|avion, jet, aeroplane|طائرة, طيارة, نفاثة
banana|केला, kela|plátano, banana, banano, guineo, cambur, plátanos|banana, bananas|Banane, Bananen|banane, bananes|موزة, موز
feather|पंख, pankh, पर, feather|pluma de ave, pluma, plumas|pena, penas, pluma, plumagem|Feder, Federn, Schreibfeder|plume, plumes|ريشة, ريش
umbrella|छाता, chhata, chata, छतरी, chhatri|paraguas, sombrilla, parasol, quitasol|guarda-chuva, sombrinha, guarda-sol, chapéu de chuva, chapéu-de-chuva|Regenschirm, Schirm, Sonnenschirm|parapluie, parasol, ombrelle|مظلة, شمسية
mushroom|मशरूम, mushroom, कुकुरमुत्ता, खुंभ, मशरुम|seta, hongo, champiñón, setas, hongos|cogumelo, cogumelos, champignon|Pilz, Fliegenpilz, Champignon, Pilze|champignon, champignons, amanite|فطر, مشروم, عيش الغراب
lamp|लैंप, lamp, लैम्प, बत्ती, batti, दीपक|lámpara, lámpara de mesa, luz, velador|candeeiro, abajur, lâmpada, luminária, luz|Lampe, Schreibtischlampe, Tischlampe, Licht, Leuchte, Stehlampe|lampe, lampe de bureau, lampadaire, lumière, abat-jour|مصباح, لمبة, أباجورة, ضوء
jellyfish|जेलीफ़िश, jellyfish, जेली फिश|medusa, aguamala, agua viva, aguaviva|alforreca, água-viva, medusa, água viva, mãe-d'água|Qualle, Medusa, Feuerqualle|méduse, medusa|قنديل بحر, ميدوزا, قناديل البحر
tree|पेड़, ped, वृक्ष|árbol, arbolito, roble, manzano|árvore, carvalho, macieira|Baum, Laubbaum, Eiche, Bäume, Apfelbaum|arbre, arbres, chêne, pommier|شجرة, أشجار
balloon|ग़ुब्बारा, gubbara, gubbare, balloon, बैलून|globo, bomba, globos, bombita, vejiga|balão, balões, bexiga|Luftballon, Ballon, Luftballons|ballon, baudruche, ballon de baudruche|بالون, بالونة, نفاخة, بلونة
broccoli|ब्रोकली, broccoli|brócoli, brocoli, brécol|brócolos, brócolis, brocolos, brocolis|Brokkoli, Brokkoliröschen, Broccoli, Brokoli|brocoli, brocolis|بروكلي, بروكولي, بركولي
parachute|पैराशूट, parachute|paracaídas, paracaidista, paracaidas|paraquedas, paraquedista, pára-quedas|Fallschirm, Fallschirmspringer|parachute, parachutiste|باراشوت, مظلة هبوط, مظلي
bear|भालू, bhalu, रीछ|oso, osito, oso pardo, oso polar, osito de peluche|urso, ursinho, urso polar, urso de peluche|Bär, Teddy, Teddybär, Braunbär, Eisbär, Baer|ours, ourson, nounours, ours brun|دب, دبدوب, دب قطبي
monkey|बंदर, bandar, लंगूर, वानर|mono, chango, simio, gorila, chimpancé, mico|macaco, gorila, chimpanzé, mico, símio|Affe, Gorilla, Schimpanse, Äffchen|singe, gorille, chimpanzé, ouistiti|قرد, سعدان, غوريلا, شمبانزي
panda|पांडा, panda|panda, oso panda|panda, urso panda|Panda, Pandabär|panda, ours panda|باندا, دب الباندا
mouse|चूहा, chuha, चुहिया, मूषक|ratón, rata, ratoncito, laucha|rato, ratinho, ratazana, camundongo|Maus, Mäuschen, Ratte|souris, rat, souriceau|فأر, فأرة, جرذ
rabbit|ख़रगोश, khargosh, खरगोश|conejo, conejito, liebre|coelho, coelhinho, lebre|Hase, Kaninchen, Osterhase, Häschen, Karnickel|lapin, lièvre, lapin de Pâques|أرنب, ارنوب, أرنبة
clown|जोकर, joker, clown, विदूषक|payaso, payasito, bufón, arlequín|palhaço, bobo da corte, palhaços|Clown, Harlekin, Kasper|clown, bouffon, arlequin|مهرّج, بهلوان
astronaut|अंतरिक्ष यात्री, astronaut, अन्तरिक्ष यात्री|astronauta, cosmonauta|astronauta, cosmonauta|Astronaut, Kosmonaut, Raumfahrer|astronaute, cosmonaute, spationaute|رائد فضاء, رجل فضاء, رائد الفضاء
snowman|स्नोमैन, snowman, बर्फ़ का आदमी|muñeco de nieve, hombre de nieve, mono de nieve|boneco de neve, homem de neve|Schneemann, Schneefrau, Schnemann|bonhomme de neige, bonhomme neige|رجل ثلج, رجل الثلج
robot|रोबोट, robot|robot, androide|robô, androide, robot|Roboter, Android, Robotter|robot, androïde|روبوت, الي, إنسان آلي, رجل آلي
potato|आलू, aalu, aloo, alu|papa, patata, papas|batata, batatas|Kartoffel, Erdapfel, Kartoffeln|pomme de terre, patate|بطاطس, بطاطا
octopus|ऑक्टोपस, octopus, अष्टभुज|pulpo, calamar, pulpos|polvo, lula, polvos|Krake, Oktopus, Tintenfisch, Kraken|pieuvre, poulpe, calmar|أخطبوط, حبار
crab|केकड़ा, kekda, kekra|cangrejo, jaiba, cangrejito|caranguejo, siri|Krabbe, Krebs, Taschenkrebs|crabe, tourteau|سلطعون, سرطان, سرطان البحر, كابوريا
ant|चींटी, chinti, cheenti|hormiga, hormigas|formiga, formigas|Ameise, Ameisen|fourmi, fourmis|نملة, نمل
beetle|गुबरैला, gubraila, कीड़ा, भँवरा|escarabajo, bicho, insecto, cucaracha|escaravelho, besouro, inseto, bicho|Käfer, Insekt, Hirschkäfer|scarabée, insecte, bousier|خنفساء, حشرة, خنفسة, جعل
hedgehog|कँटीला चूहा, साही, sahi, काँटा चूहा|erizo, puercoespín, erizos|ouriço, porco-espinho, ouriço cacheiro|Igel, Stachelschwein|hérisson, porc-épic|قنفذ, شيهم
ladybird|लेडीबग, ladybug, लेडी बग, लेडीबर्ड|mariquita, vaquita de san antonio, catarina, chinita, vaquita|joaninha, joaninhas|Marienkäfer, Glückskäfer|coccinelle, bête à bon Dieu|دعسوقة, أم علي, الدعسوقة
bee|मधुमक्खी, madhumakkhi, मक्खी, भौंरा|abeja, avispa, abejorro, abejita|abelha, vespa, abelhão, abelhinha|Biene, Hummel, Wespe, Honigbiene|abeille, guêpe, bourdon|نحلة, دبور, نحل
butterfly|तितली, titli|mariposa, polilla, mariposas|borboleta, mariposa, traça, borboletas|Schmetterling, Falter, Motte|papillon, papillons, papillon de nuit|فراشة, فراشات
scorpion|बिच्छू, bichhu, bichu|escorpión, alacrán|escorpião, lacrau|Skorpion, Skorpione|scorpion, scorpions|عقرب, عقارب
lobster|लॉब्स्टर, lobster, झींगा, jhinga|langosta, bogavante, cangrejo de río|lagosta, lagostim, camarão|Hummer, Languste, Flusskrebs|homard, langouste, écrevisse|كركند, لوبستر, جراد البحر, استاكوزا
house|घर, ghar, मकान, makaan, झोपड़ी|casa, hogar, casita, cabaña|casa, lar, casinha, cabana|Haus, Häuschen, Hütte, Zuhause, Heim|maison, cabane, maisonnette|بيت, منزل, دار, كوخ
castle|क़िला, kila, किला, महल, mahal, qila|castillo, palacio, fortaleza|castelo, palácio, fortaleza|Burg, Schloss, Festung, Palast, Schloß|château, palais, forteresse, chateau fort|قلعة, قصر, حصن
lighthouse|लाइटहाउस, lighthouse, प्रकाश स्तंभ, लाइट हाउस|faro, torre, faro de mar|farol, farolim, torre|Leuchtturm, Turm|phare, tour, le phare|منارة, فنار
church|चर्च, church, गिरजाघर, girja|iglesia, capilla, catedral, templo|igreja, capela, catedral|Kirche, Kapelle, Dom, Kathedrale, Kirchturm|église, chapelle, cathédrale|كنيسة, كاتدرائية
birdhouse|पंछी का घर, चिड़िया का घर, chidiya ka ghar, घोंसला|casita de pájaros, casa de pájaros, pajarera, casa para pájaros, nido|casa de pássaros, casa de passarinho, casa de passarinhos, casinha de pássaros, ninho|Vogelhaus, Vogelhäuschen, Nistkasten, Futterhäuschen|nichoir, cabane à oiseaux, maison d'oiseau, mangeoire|بيت عصافير, بيت الطيور, عش
letterbox|लेटर बॉक्स, डाक पेटी, पत्र पेटी, letter box, पोस्ट बॉक्स|buzón, buzón de correo, correo, casilla|caixa do correio, caixa de correio, correio, marco do correio|Briefkasten, Postkasten|boîte aux lettres, boite aux lettres, boîte à lettres, boite a lettre|صندوق بريد, صندوق البريد, بريد
fridge|फ़्रिज, fridge, रेफ़्रिजरेटर|refrigerador, nevera, heladera, frigorífico|frigorífico, geladeira, refrigerador, frigorifico, geleira|Kühlschrank, Eisschrank, Kühltruhe|frigo, réfrigérateur, frigidaire, congélateur|ثلاجة, براد
telephone|टेलीफ़ोन, phone, फ़ोन, दूरभाष, telephone|teléfono, celular, móvil, telefono|telefone, celular, telemóvel|Telefon, Handy, Fernsprecher|téléphone, portable, tel|هاتف, تلفون, تليفون, جوال, موبايل
book|किताब, kitaab, kitab, पुस्तक, pustak|libro, libreta, cuaderno, libros|livro, caderno, livros|Buch, Heft, Bücher|livre, cahier, bouquin|كتاب, كتب, دفتر
present|तोहफ़ा, tohfa, गिफ़्ट, gift, उपहार, uphar|regalo, caja de regalo, obsequio, paquete|presente, prenda, embrulho, caixa de presente|Geschenk, Päckchen, Paket, Weihnachtsgeschenk|cadeau, paquet, paquet cadeau|هدية, هدايا, صندوق هدية
pencil|पेंसिल, pencil, क़लम, kalam, पेन, pen|lápiz, lapicero, pluma, bolígrafo, crayón|lápis, caneta, lápis de cor|Bleistift, Stift, Buntstift, Kugelschreiber|crayon, stylo, crayon de couleur, crayon à papier|قلم رصاص, قلم, قلم حبر
candle|मोमबत्ती, mombatti, मोमबती|vela, velas, vela de cumpleaños, candela|vela, velas|Kerze, Kerzen|bougie, bougies, chandelle|شمعة, شموع, شمع
carrot|गाजर, gajar|zanahoria, zanahorias|cenoura, cenouras|Karotte, Möhre, Karotten, Mohrrübe, Rübe|carotte, carottes|جزرة, جزر
toothbrush|टूथब्रश, toothbrush, ब्रश, दातुन|cepillo de dientes, cepillo|escova de dentes, escova, escova dental|Zahnbürste, Bürste|brosse à dents, brosse, brosse a dent|فرشاة أسنان, فرشاة, فرشة أسنان
guitar|गिटार, guitar, सितार|guitarra, guitarra eléctrica, ukelele|guitarra, violão, viola, cavaquinho|Gitarre, E-Gitarre, Ukulele|guitare, guitare électrique, ukulélé|غيتار, جيتار, عود, قيثارة
violin|वायलिन, violin, सारंगी|violín, violonchelo, viola|violino, viola, violoncelo|Geige, Violine, Bratsche, Cello|violon, violoncelle, alto|كمان, كمنجة
spoon|चम्मच, chammach, chamach, चमचा|cuchara, cucharita, cucharón|colher, colherzinha|Löffel, Teelöffel, Esslöffel, Kochlöffel|cuillère, petite cuillère, cuiller, cuillere|ملعقة, معلقة
key|चाबी, chaabi, chabi, कुंजी|llave, llaves|chave, chaves|Schlüssel, Hausschlüssel|clé, clef, clés|مفتاح, مفاتيح
broom|झाड़ू, jhaadu, jhadu|escoba, escobas, cepillo|vassoura, escova, vassouras|Besen, Hexenbesen|balai, balai de sorcière, brosse|مكنسة, مقشة
flute|बाँसुरी, bansuri, baansuri, बांसुरी, मुरली|flauta, quena, clarinete|flauta, flautim, clarinete|Flöte, Blockflöte, Querflöte|flûte, flûte à bec, flute traversière|ناي, فلوت, مزمار, صفارة
bathtub|बाथटब, bathtub, टब, tub, नहाने का टब|bañera, tina, bañadera, baño|banheira, banho|Badewanne, Wanne, Bad|baignoire, bain|حوض استحمام, بانيو, مغطس
soup|सूप, soup, शोरबा|sopa, caldo, plato de sopa, tazón|sopa, caldo, prato de sopa, tigela|Suppe, Teller Suppe, Suppenteller, Brühe, Eintopf, Schüssel|soupe, potage, bol de soupe, bouillon, bol|شوربة, حساء, شوربه
basket|टोकरी, tokri, डलिया, टोकरा|canasta, cesta, cesto, canasto|cesto, cesta, cabaz|Korb, Körbchen, Picknickkorb, Einkaufskorb|panier, corbeille, panier de pique-nique|سلة, سلة تسوق
bucket|बाल्टी, baalti, balti|balde, cubeta, cubo, tobo|balde, balde de praia|Eimer, Kübel|seau, bac|دلو, جردل, سطل
hat|टोपी, topi, हैट, पगड़ी|sombrero, gorra, gorro, sombrero de copa|chapéu, boné, gorro, cartola|Hut, Mütze, Kappe, Zylinder, Cowboyhut|chapeau, casquette, bonnet, haut-de-forme|قبعة, برنيطة, طاقية, كاب
crown|मुकुट, mukut, ताज, taj|corona, corona de rey, tiara|coroa, tiara, coroa de rei|Krone, Königskrone, Diadem|couronne, diadème, tiare|تاج, تاج ملكي
cake|केक, cake|pastel, torta, tarta, queque, bizcocho, pastel de cumpleaños|bolo, torta, bolo de aniversário|Kuchen, Torte, Geburtstagstorte, Geburtstagskuchen|gâteau, gâteau d'anniversaire, tarte|كعكة, كيك, كيكة, تورتة, جاتوه
muffin|मफ़िन, muffin, कपकेक, कप केक|muffin, magdalena, cupcake, panquecito, ponquecito, mantecada|queque, muffin, cupcake, bolinho|Muffin, Cupcake, Törtchen|muffin, cupcake, madeleine|مافن, كب كيك, كيكة صغيرة
nest|घोंसला, ghonsla, नीड़|nido, nido de pájaros, nido de pájaro|ninho, ninho de pássaros|Nest, Vogelnest|nid, nid d'oiseau|عش, عش طيور
glasses|चश्मा, chashma, ऐनक, chasma|gafas, lentes, anteojos, gafas de sol, espejuelos|óculos, óculos de sol|Brille, Sonnenbrille, Brillen|lunettes, lunettes de soleil|نظارة, نظارات, نضارة, نظارة شمسية
bicycle|साइकिल, cycle, साईकिल, bicycle|bicicleta, bici, cicla|bicicleta, bicla, bike|Fahrrad, Rad, Velo, Bike, Rennrad|vélo, bicyclette, vtt, velo|دراجة, بسكليت, بسكلتة, عجلة
cherries|चेरी, cherry|cerezas, cereza, guinda|cerejas, cereja, ginja|Kirschen, Kirsche, Süßkirsche|cerises, cerise, griotte|كرز, كرزة, كرزتان
headphones|हेडफ़ोन, headphone, हैडफ़ोन, इयरफ़ोन, earphones|auriculares, audífonos, cascos|auscultadores, fones de ouvido, headphones, fones, auriculares, headset, fone|Kopfhörer, Ohrhörer, Headset, Ohrenschützer|casque audio, écouteurs, casque|سماعات, سماعة, سماعات رأس, سماعات الأذن
motorbike|मोटरसाइकिल, motorcycle, बाइक, bike, मोटर साइकिल, स्कूटर|moto, motocicleta, vespa|mota, moto, motocicleta, scooter|Motorrad, Moped, Roller, Vespa, Mofa|moto, motocyclette, mobylette, scooter|دراجة نارية, موتوسيكل, موتور, دباب, سكوتر
scissors|कैंची, kainchi, qainchi|tijeras, tijera|tesoura, tesouras|Schere, Scheren, Bastelschere|ciseaux, paire de ciseaux, ciseau|مقص, مقصات
binoculars|दूरबीन, doorbin, durbin|binoculares, prismáticos, largavistas, gemelos|binóculos, binóculo|Fernglas, Feldstecher, Ferngläser|jumelles, longue-vue|منظار, ناظور, مناظير
dumbbell|डंबल, dumbbell, डम्बल|mancuerna, pesa, pesas, mancuernas, barra|haltere, halteres, peso, pesos|Hantel, Hanteln, Gewicht, Gewichte, Langhantel|haltère, haltères, poids|دمبل, أثقال, دمبلز, حديد
kite|पतंग, patang, पतंगें|cometa, papalote, barrilete, volantín, papagayo, chiringa|papagaio de papel, pipa, papagaio, pandorga, raia|Papierdrachen, Drachen, Drache|cerf-volant, cerfs-volants|طائرة ورقية, طيارة ورق, طائرة ورق$w$, E'\n') l cross join (values (1, false), (2, true), (3, true), (4, false), (5, true), (6, false)) z(i, f) cross join lateral unnest(string_to_array(split_part(l, '|', z.i + 1), ', ')) a) q
  where q.say <> '' and q.say <> q.word group by q.say, q.word on conflict do nothing;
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
  if a = b or exists (select 1 from public.draw_alike k where k.say = a and k.word = b) then return true; end if;
  -- a word of somebody's own ("my couch"): any two names of the same thing. Not for a word of the game: a shoe is "basket" in French, and still no basket
  if not exists (select 1 from public.draw_alike k where k.word = b) and exists (select 1 from public.draw_alike k join public.draw_alike l on l.word = k.word where k.word <> '' and l.say = b and (k.say = a or k.word = a)) then return true; end if;
  if exists (select 1 from public.draw_alike k where k.say = a) then return false; end if;
  if length(a) > length(b) and regexp_replace(a, '(.)\1+', '\1', 'g') = regexp_replace(b, '(.)\1+', '\1', 'g') then return true; end if;  -- "owll"
  return exists (select 1 from (select b x union all select k.say from public.draw_alike k where k.word = b) z
    where length(z.x) >= 5 and left(z.x, 1) = left(a, 1) and public.draw_slip(a, z.x) <= case when length(z.x) >= 9 then 2 else 1 end);
end $$;
-- a typed guess against the word: also "a very big whale" and "a whale with a hat" for a whale. Only for one word: a longer one of somebody's own has to be all there
-- "Manu's face", "a portrait of Manu" and "Manu" are the same drawing
create or replace function public.draw_who(t text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(regexp_replace(btrim(t),
    '^((an?|the|la|el|una?|uma?|o|le|une|das|ein|der)\s+)?((face|head|portrait|picture|photo|drawing|selfie)\s+of|(cara|cabeza|cabeça|rosto|retrato|foto|desenho|dibujo)\s+(del?|d[aeo])|(visage|tête|portrait|photo|dessin)\s+(du|de)|(gesicht|kopf|porträt|bild|foto)\s+von|(visage|tête|portrait|photo|dessin)\s+d[''’]|وجه|صورة|رأس)\s*(?=\S)', '', 'i'),
    '([''’]s|s[''’])\s+(face|head|portrait|picture|photo|drawing|selfie|smile)$', '', 'i'), '\s+(का|की|के)\s+(चेहरा|सिर|फ़ोटो|फोटो|तस्वीर)$', '') $$;
create or replace function public.draw_hit(guess text, word text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare a text := public.draw_norm(guess); b text := public.draw_norm(word); t text[]; n int; k int; x text;
begin
  if public.draw_near(a, b) or public.draw_near(public.draw_norm(public.draw_who(guess)), public.draw_norm(public.draw_who(word))) then return true; end if;
  if exists (select 1 from public.draw_alike z where z.say = a) or (btrim(word) ~ '\s' and not exists (select 1 from public.draw_alike z where z.say = b)) then return false; end if;
  x := btrim(regexp_replace(regexp_replace(lower(guess), '-', ' ', 'g'), '[!-/:-@\[-`{-~¡¿«»“”„‘’‚…·،؛؟।–—]+', ' ', 'g'));
  x := regexp_replace(x, '\s+(with|in|on|at|under|and|or|that|who|without|for|wearing|holding|doing|riding|before|after|by|to|is|as|from|not|con|en|y|sobre|sin|que|com|em|na|no|sem|e|mit|im|am|auf|und|ohne|der|die|das|avec|dans|sur|et|sans|qui|مع|في|على|و)\s.*$', '');
  t := regexp_split_to_array(btrim(x), '\s+'); n := coalesce(array_length(t, 1), 0);
  for k in 1..least(4, n) loop if public.draw_near(public.draw_norm(array_to_string(t[n - k + 1:n], ' ')), b) then return true; end if; end loop;
  -- "un perro grande": the thing comes first. But "casa de pájaros" is no house
  if t[1] ~ '^(un|una|uno|el|la|los|las|um|uma|o|a|os|as|une|le|les|des|du)$' then t := t[2:n]; n := n - 1; end if;
  for k in 1..least(3, n - 1) loop
    if t[k + 1] !~ '^(del?|d[aeo]s?|du|des|d|para|pour|à|au|aux|a)$' and exists (select 1 from public.draw_alike z where z.first and z.say = public.draw_norm(array_to_string(t[1:k], ' ')) and z.word = b) then return true; end if;
  end loop;
  return false;
end $$;
-- the letters of a word as a help. most = how many may be shown: a third, at least one, and two always stay hidden
-- A Hindi letter with its signs is one letter
create or replace function public.draw_abc(w text) returns table (ch text, i bigint, letter boolean) language sql immutable set search_path = '' as $$
  select m[1], i, m[1] !~ '[\s!-/:-@\[-`{-~¡¿«»“”„‘’‚…·،؛؟।–—]' from regexp_matches(regexp_replace(replace(w, '-', ' '), '[\u064B-\u0652]', '', 'g'), '((?:[\u0904-\u0939\u0958-\u0961](?:\u094D\u200D?[\u0904-\u0939\u0958-\u0961]|[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963])*)|.)', 'g') with ordinality z(m, i) $$;
create or replace function public.draw_most(w text) returns int language sql immutable set search_path = '' as $$
  select greatest(0, least(greatest(1, n / 3), n - 2)) from (select count(*)::int n from public.draw_abc(w) where letter) z $$;
create or replace function public.draw_letters(w text, help int, seed text) returns jsonb language sql immutable set search_path = '' as $$
  with c as (select * from public.draw_abc(w)), r as (select i, row_number() over (order by md5(seed || i)) k from c where letter)
  select jsonb_build_object('t', string_agg(case when not c.letter or r.k <= help - 1 then c.ch else '_' end, '' order by c.i), 'more', help <= public.draw_most(w)) || case when w ~ '[\u0590-\u06FF]' then '{"r": true}'::jsonb else '{}'::jsonb end from c left join r using (i) $$;
-- the word as somebody with this language reads it
create or replace function public.draw_called(w text, own boolean, lang text) returns text language sql stable security definer set search_path = '' as $$
  select case when own then w else coalesce((select n.name from public.draw_name n where n.word = w and n.lang = draw_called.lang), replace(w, '-', ' ')) end $$;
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
  select jsonb_build_object('id', z.id, 'kind', z.kind, 'pic', z.pic, 'n', z.n, 'sd', z.sd, 'opts', to_jsonb(z.opts), 'own', z.own, 'clue', z.clue, 'hint', case when not z.knows then (select public.draw_letters(public.draw_called(z.word, z.own, q.lang), q.help, z.id::text) from public.draw_guess q where q.game_id = z.id and q.seat = z.me and q.help > 0) end, 'joke', case when z.knows then public.draw_joke(z.joke, u) end, 'word', case when z.knows then z.word end, 'mine', z.mine, 'begun', z.began_by is not distinct from u, 'began', z.began_at, 'at', z.at, 'done', z.open_at, 'fin', z.fin, 'late', z.lp is not null,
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
create or replace function public.draw_help(g uuid, step int, lang text default 'en') returns jsonb language plpgsql security definer set search_path = '' as $$
declare s smallint := public.draw_go(g, greatest(3, draw_help.step));
begin
  update public.draw_guess q set lang = case when draw_help.lang ~ '^[a-z]{2}$' then draw_help.lang else 'en' end, help = least(q.help + 1, 1 + public.draw_most(public.draw_called(p.word, p.own, draw_help.lang))) from public.draw_game p where p.id = g and q.game_id = g and q.seat = s and q.right_at is null and q.gave_at is null;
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
declare me smallint := public.draw_mine(g); w text; o boolean; t text; k uuid; m uuid;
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
    select p.word, p.own, p.maker_id into w, o, m from public.draw_game p where p.id = g;
    perform public.laugh_add(auth.uid(), k, 'draw', g, t, case when o then w else replace(w, '-', ' ') end, case when o then m end);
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
      delete from public.laugh_about a using public.laugh l where l.id = a.id and l.game = 'draw' and l.ref = g;
      update public.draw_seat x set code = null, left_at = now() where x.game_id = g and x.user_id is null and not x.ember and x.left_at is null;
      update public.draw_game y set title = null, title_seat = null, word = case when y.own then '...' else y.word end, code = null, free = 0, done_at = coalesce(y.done_at, now()) where y.id = g;
    end if;
  end if;
  delete from public.draw_flag f where f.game_id = g and f.at <= upto;
  return p.id is not null;
end $$;

do $$ declare f record; begin
  for f in select p.oid::regprocedure::text n, p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace and (p.proname like 'laugh\_%' or p.proname in ('draw_free','draw_norm','draw_same','draw_slip','draw_most','draw_letters','draw_abc','draw_called','draw_near','draw_who','draw_hit','draw_texts','draw_ripe','draw_may','draw_fun','draw_joke','draw_pile','draw_json','draw_all','draw_start','draw_first','draw_help','draw_count','draw_laugh','draw_drop','draw_report','draw_peek','draw_ask')) loop
    execute format('revoke all on function %s from public, anon, authenticated', f.n);
    if f.proname in ('laugh_mine','draw_all','draw_start','draw_first','draw_help','draw_count','draw_laugh','draw_drop','draw_report') then execute format('grant execute on function %s to authenticated', f.n); end if;
    if f.proname in ('draw_peek','draw_ask') then execute format('grant execute on function %s to anon, authenticated', f.n); end if;
  end loop; end $$;
commit;
notify pgrst, 'reload schema';

-- check: every line must say true
select 'the new tables are shut' as what, bool_and(not has_table_privilege('authenticated', t, 'select') and not has_table_privilege('anon', t, 'select')) as ok from unnest(array['public.laugh','public.laugh_about','public.draw_vote','public.draw_alike','public.draw_name']) t
union all select 'one draw_start', (select count(*) = 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'draw_start')
union all select 'visitors can not laugh', not has_function_privilege('anon', 'public.draw_laugh(uuid,int,int)', 'execute') and not has_function_privilege('authenticated', 'public.laugh_add(uuid,uuid,text,uuid,text,text,uuid)', 'execute');
