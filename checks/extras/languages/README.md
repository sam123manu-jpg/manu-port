# Happy in more languages (23 Dec 2026)

WHEN (Manu, 26 Dec 2026): a big update stays English while he tries it. Translate and run make.py only after his "push it live", once, right before send.sh try. A small update: at once.

English `happy/index.html` is the only master. Every other language is a page made from it: `hi.html`, `es.html`, `pt.html` (Portugal), `br.html` (Brazil), `de.html`, `fr.html`, `ar.html` (right to left). The first five LIVE since 23 Dec 22:20 UTC (4cfdbe8), French and Arabic since 24 Dec 01:10 UTC (8936692). `before-7-languages/` = the tools before that.

## Steps for every push
1. Finish the English page first.
2. `python3 -I lantern/splice.py <happy/index.html> --check` must say 19 of 19.
3. `python3 -I make.py <happy folder>` (about 20 seconds, all seven languages). It must say "every text has a translation".
   "MISSING" lists new English texts. Write them in `tr/` (English|Hindi|Spanish) and in `tr3/extra.txt` (English|Portugal|Brazil|German) and in `tr4/extra.txt` or any `tr4/extra-*.txt` (English|French|Arabic), meaning first, not word for word. `--force` leaves them English.
   NEW AND SIMPLER (24 Dec): one line per text for all seven languages in any `all/*.txt`: `+|English|Hindi|Spanish|Portugal|Brazil|German|French|Arabic`. `+|BLOCK::English|...` = only in that block, `>|BLOCK::first words|...` = search words, `=` keeps the English, `¦` = next bubble. `all/cabin-room.txt` = the room of Ember's cabin (LIVE 24 Dec 07:13 UTC, 6067aa5).
   A new or changed room name in Find: `ROOT=<happy folder> node ../find/shelf/house.js en,hi,es,pt,br,de,fr,ar mac,phone` must say "all names on their shelves".
4. Push the English page together with, for each language `<l>`: `<l>.html`, `calm/<l>.html`, `books/<l>`, `ember/<l>` (week.json and cabin.js), `s/<l>` (pages behind shared links) and `reset/index.html`.

## The games in Ember's cabin (`ember/cabin.js`)
- LIVE in all seven languages since 24 Dec 08:39 UTC (b9b1fd6). `SHORT-ON-PURPOSE.txt` = texts made shorter to fit; keep them short.
- They are a script of their own, so `make.py` writes one per language: `ember/<l>/cabin.js`, and `<l>.html` asks for that one with its own `?v=`. The English file is only read.
- Words: `all/cabin-games.txt` (`+|cabJs::English|...`). Code that needs English words, dates, lists and small CSS: `patch-cab.json` ("pre" = before the texts are changed, then one list per language). A count in it that does not fit stops the build: then the English code has changed there, look at it.
- What somebody answered (`mem`) is always kept in English, so the games know it in every language. Flower names stand in `patch-cab.json` ("Object.entries"), because the English ones are also names of pictures.
- After a change of the games: `tests/games/` (README lines on top of each file): `bub.js` = is a line of hers too long, `stat.js` = names of dishes, `pair.js` = two plates side by side, `jigq.js` = the puzzle, and the normal tests of `../cabin/tests/` with `en.js` (what a text is in English) and `watch.js` (notes every text that does not fit). `copies.sh` makes the test copies.

## Arabic (right to left)
- `rtl.js` turns the CSS of the page around (left and right change places). `rtl.json`, "scene" = parts whose CSS is NOT turned: drawn scenes, games, pictures, things that fly. A new scene with things placed by left or right: add its outer class there, then open it in Arabic (`tests/bird.js` is an example).
- Text that people write themselves gets `unicode-bidi:plaintext` ("extra" in `rtl.json`).
- Letters: the Arabic and Hindi letters use the same font names AND the same weights as the Latin ones (`FACES()` in `lang.js`). With other weights, English words fall back to the phone's own font.

## Shared links, new password page, emails (LIVE 23 Dec 22:35 UTC, 4aa0de2)
- `share.py` + `share.txt`: the 121 pages behind shared links, `happy/s/<l>/<slug>/`, and 38 preview pictures per language `happy/s/<l>/img/`. `make.py` runs it. Pictures are only drawn again when their words change (`share-made.json` = what is already drawn). Never delete a share page.
- `reset.py` + `reset.txt`: the "new password" page `happy/reset/` in every language (one page, `?l=pt`).
- `mail/`: the texts that stand in Supabase > Authentication > Emails since 23 Dec 22:43 UTC, written by `mail.py`. signup-* = "Confirm sign up", magic-* = "Magic link or OTP", reset-* = "Reset password". `before/` = the old texts. French and Arabic are in them too. A subject line may have 255 characters at most. A new language needs a new line there and in Supabase.

## Files
- `tr/*.txt`, `tr/les-*.txt`: Hindi and Spanish. `tr3/*.txt`: Portugal, Brazil, German. `tr4/*.txt`: French and Arabic. (`tr3/GLOSSARY.md` = names and voice, `units-v2.json` = the numbered English texts, `extra*.txt` = texts by their English words).
- `patch.json`, `patch-calm.json`, `patch-cab.json`: search words, dates, numbers, small CSS.
- `lang.js`, `compile.py`, `lessons.py`, `make.py`: the tool. A language in a call that has a missing text stops the build; other languages are not looked at.
- `lantern/`: the lantern screen, the language line in Ember's settings, the entry in Find, the two pictures (`art.py`).
- `fonts/noto-deva.woff2`: Hindi letters, `fonts/rubik-arab.woff2`: Arabic letters.
- `all/*.txt`: all seven languages in one line (use this for new texts). `tests/cabl.js <langs> <phone|lap>` = the cabin in a language.
- `tests/` (set `ROOT=<happy folder>`): `lan.js` (first visit), `srch.js` (search), `scan.js` (22 places), `fit.js` + `fitcmp.py` (texts that do not fit, compared with English), `num.py` and `neg.py` (numbers and "not"), `gen.py` (texts that guess the reader's gender), `syntax.js`.

## Voice
Ember is "she". Hindi "aap", Spanish "tú", Portugal the polite third person ("o seu"), never "tu" or "você", Brazil "você", German "du", French "vous", Arabic: simple modern standard Arabic. Never guess if the reader is a man or a woman. Titles of films, books and songs, speech and friends' notes stay in their own language.

## Two traps (24 Dec 2026)
- Code that compares a shown English text (`=== 'Take down'`, `textContent === 'Pause'`) does nothing in the other languages: the text is translated, the compared word is not. Compare an id. `python3 tests/cmpw.py <happy>/index.html <happy>/hi.html` lists such words (Any, World, film, photo, rain ... in the list are fine), `python3 tests/attrs.py <happy> es` finds class names that were translated.
- One English word in two places can need two translations ("Play" for music and for a theatre play, "Save" on a button and "savings"): `+|BLOCK::Play|...`.
- More tests: `tests/wlang.js` (film languages in Watch), `tests/num.js` (emergency number by time zone), `tests/games/madeL.js` (take down and put back in the cabin).
