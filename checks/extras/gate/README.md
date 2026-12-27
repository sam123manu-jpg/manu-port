# The gate: one command before every push of Happember (25 Dec 2026)

**Going live since 25 Dec 21:00 UTC: robot/send.sh try <clone>, Manu's OK, robot/send.sh live <clone>, after.sh.** GitHub refuses everything on main without a pass. The commands below are for a quick look on your own computer (gate.sh <happy folder> --only "^Find").
```
bash gate.sh <happy folder> --mine "FVS EMB REST"        # PASS or FAIL. 25 checks, about 16 minutes. Start it in the background, or run it again when it says NOT FINISHED: it goes on where it stopped
bash gate.sh <happy folder> --slip                       # 1 second, right before git push: are these the tested files, and has nobody pushed in between?
bash after.sh <clone>                                    # after the push: waits for the live address, opens it in eight languages (40 s)
bash back.sh <clone> <commit>                            # the way back: one new commit without that update, all languages. It does not push
```
Order: fresh live, your work, faster/splice.py, rename.py, languages/make.py, then the gate. It needs a clone of manu-port (--clone <folder>, else /home/user/sam123manu-jpg/manu-port).
- `--mine` = the blocks you changed (names from `<!-- FVS START -->`; REST = outside the blocks; new blocks too). Any other changed block stops you.
- `--less "KSF: the old card is replaced by the new one; img/a.webp: not used any more"` = what goes away on purpose, with the reason. This takes the place of "lower on purpose" in the old --check lists: the new version is compared with what is LIVE, not with an old number.
- `--hosts "a.com: reason"` = a new outside service, only after Manu's yes. `--only "Find|Safari"` = some checks while you repair. A pass for a push needs all of them.
- A FAIL is never talked away. Is the check wrong? Repair the check and say so in this file. `known.txt` = faults that the live version has too, with who repairs them.
- A check that fails beside others is run again alone. If it passes then, the line says "second try": look at it when the same one does it often.
- New feature = new check: one line in `more.txt` (name | command, exit code 0 = well). A fault that a person found = first a check that shows it, then the repair.
- After changing the gate: `python3 -I proof/break.py [numbers]` puts 19 faults into copies. All must be caught.
- A live database change: add its file to the list in `kitfix.sh`, or the made-up people test old rules. Every database change needs an undo file, and the page that is live must work with the old AND the new database.
- Files: `checks/lost.py` `fresh.py` `files.js` `langs.sh` `open.js` `safari.py` `live.js`, `checks/people/` (1 update and way back, 2 account on two phones, 3 friends and a stranger), `passes/` (one slip for each tested version).

## Once per update (Manu, 25 Dec 22:37)
Between 21:00 and 22:24 the robot ran the full check 10 times for 4 updates. So:
- While you build: only the tests of your own part (your own test script, or `gate.sh <happy folder> --only "^Name"`).
- The full robot run: once, on the finished version, when nothing more will change. `send.sh live` uses that pass, it checks nothing again.
- A count, a word, a small repair: no update of its own. It waits and travels with the next bigger one.
- `send.sh who <clone>` shows other updates that wait. Two that are ready go as one: the second thread stands its work on the first one's branch (origin/try/N), builds the languages, one try. pack.sh keeps the first one's tests.
- An urgent repair may go alone.

## Short check for small updates (Manu, 27 Dec 14:49)
"If the thing that you're changing has no dependency on anything else, I don't understand the full check for something that's this small." So the robot decides by itself, nobody has to ask for it:
- SMALL update = the base (groups.txt: every page in eight languages, Safari, every button, sign-in, saved things, Back, first visit) and only those checks of more.txt that look at the parts it touches.
- BIG or unclear update = everything. `touch.py` runs everything when: a block or file is not in parts.txt, or the whole app stands on it (opening, phone layout, languages, sign-in page ...); the database, the gate or a shared test tool changed; more than 80 places changed; ten updates in a row were short; or you say `send.sh try <clone> --full` (or "Full: reason" in the commit message).
- `send.sh try` prints which parts are touched, what runs and what is left out. The robot asks touch.py again by itself, so a line in a message can not make a check shorter. The lock still wants the same "gate".
- NEW BLOCK, new part of cabin.js: one line in `parts.txt` ("block ABC | home, friends"). NEW TEST in more.txt: its name in the parts it looks at (in no part = it runs every time), and its seconds in times.txt (not there = 120). Without that nothing breaks, more runs than needed.
- `python3 -I touch.py <clone> [from] [to]` shows the choice without sending anything.
- After a change of the rules: `proof/parts.py` breaks 14 functions in 14 parts, one after the other. At GitHub all checks run on each broken copy, and every check that finds a fault must be one that the short check would have chosen. 27 Dec: 14 faults. The tests found 12 of them, and for each of the 12 the short check chose at least one test that finds it. Six more tests that also noticed a fault were not chosen: they stand in parts.txt now. Two faults (a sent gift is not shown, a puzzle is not saved in one place) were found by no test at all, short or full. Also seen: most of these tests still only warn, because they have not run 50 times.
- Two tests on one computer can disturb each other: "alone" in the third part of more.txt. The full check runs on 19 computers side by side; GitHub gives about 20, so two updates at once take longer.
- A test may read a variable of the shell: the list of checks is called GATE_CHECKS and not ONLY, because some tests read ONLY (27 Dec, five tests stopped for nothing).

## Languages only after "push it live" (Manu, 26 Dec 01:23)
- A BIG update: build it in English, no make.py. `send.sh try <clone> --english` = the same checks, only for the English page; the seven other pages are still the live ones. It ends as "english", and the lock wants "gate", so it can never go live like that.
- Manu tries it. After his "push it live": fresh live, translate, make.py, `send.sh try <clone>` once with all eight languages, then `send.sh live <clone>`. No second question to him.
- A small update: languages at once, one try.

## Every button answers a finger (checks/tap.js, 26 Dec)
Back was dead on the flower pages: an invisible layer lay over it. The tests had gone back by code, and code reaches a button through any layer. Now one check for all rooms: it takes the rooms from Find by itself, touches their buttons at their place on the screen, looks at the screens behind them, and touches Back there.
- `node checks/tap.js <happy folder> phone home,sit` = some rooms only; `phone 2/4` = the second of four shares, about 80 seconds each. `V=1` tells each step. A room without a tile in Find: add its word to WORD. The robot runs eight shares on two computers (groups tap-1 phone, tap-2 laptop). 56 runs on GitHub on 26 Dec without one wrong stop: since then it can stop an update.
- It is BAD only if a person SEES the button (it takes the button away and compares two pictures), it is out of reach three times at the same place with all pictures loaded, the layer on top paints nothing there itself, and the touch does not just close that layer. Seen windows on top, dimmed pages and things that pass under a bar at the top are no faults.
- "NOT LOOKED AT ... no time" = the computer was too slow for all buttons. Never read that as a pass for those rooms.
- CHANGED tap.js? Run it on old versions too: it must still find Back and Sound in "Flowers" (a60218eb, phone, sit) and the newspaper button on Home (2555107d, phone, home). A repair on 26 Dec made it blind for all of them, and only this showed it.
- Memory: checks/heavy.js goes into each cabin game, stays 5 seconds, goes back and measures. 2555107d is over 1,500 MB after the meadow, right is about 500 MB.
- Blind: screens for signed-in people, First Light, buttons drawn in a canvas. Tests of your own part must cover those, with a finger.

## Arabic shows every room like English (checks/mirror.js, 26 Dec)
Arabic is turned around. The big cabin slid out of the screen there, and only a picture showed it. The check opens each room of Find in both languages on a phone size and compares WHICH buttons a finger reaches (class names, not words, and not only how many: behind a lost room it reaches the page). Right is 93 to 100%, a pushed-away cabin gives 55%, BAD is under 65%, twice. In an English-only try a new room is not in Arabic yet: there it only warns, that is right.

## What it can not see
A real iPhone (touch, Face ID, bars, memory), real emails, the real Supabase, YouTube, if a picture looks good, if words are right for a native reader. So look at pictures of what you changed, on a phone and a laptop.
## Learned while building it
- over-time N1 stopped a good update twice (25 Dec 23:10, the drawing games): on a slow computer Manu's own postcard came on Home before the friend's note and lay on it. The live version does the same when the test waits 6 seconds longer. Repaired in mk() of over.js: its people have answered the postcard.
- innerWidth grows with a page that is too wide on a phone. A check that compares with it is blind: compare with the width of the phone.
- The test kit had no storage list and stood two database changes behind live: sign-in never finished syncing, and no test said so.
- comeback.js, hover.js, friends/test.js and over.js (through checks/over.sh, three browsers at a time) fail when many tests run beside them: they have their own turn at the end. Eight browsers at once on 4 cores made a letter come 1 second late and the check failed for nothing (25 Dec).

## Audit of the checks (25 Dec, Manu: "won't they block updates that have no problems?")
- Replay of the last 148 real updates: 19 were stopped, 13 of them good. Now 6: 5 changed pictures with an old name, 1 new outside service. Counting repair marks is out; "exactly an older block, or 3 and more old lines come back" is in (fresh.py).
- A check may stop an update only after 50 runs on the same good version with no double fault and at most 2% single faults. Others stand in warn.txt and say LOOK. A test that passes alone but fails beside others (two people wait for each other, moments of a movement) gets "alone" in the third part of its line in more.txt: then nothing runs beside it.
- Measure a check: branch soak/<rounds>x<copies>-only-<group>+<group>, read it with robot/show.sh <commit>.
- Tests come from the live version (checks/ on main), not from the shared folder: a test for something that is not live yet stops everybody else.

## The robot (robot/)
checks.yml = the workflow. plan.sh = what has to run. run.sh = one group on one computer, without internet. groups.txt = the groups. pack.sh + scan.py = what goes into the public repository, and a look for private things. send.sh = try / wait / live. Limits from here: no tags, no deleting of branches, no change of GitHub settings (Manu's Chrome, he types the email code).
- The way back was wrong from 21:00 to 23:50 on 25 Dec, nobody used it in that time: back.sh took out one commit, but an update is several since the robot came, so only its tests went. Now it takes out the whole update, name any commit of it. The gate knows a version that was live before, file by file ("a way back: exactly the version that was live as ..."), and asks for no reasons and no new languages then. "Less:" lines count in every commit of an update.
- after.sh said "live" on 25 Dec 21:39 while Cloudflare had not built the update: it only looked at index.html, which was the same. Now it looks at the files of the last six commits that touched the app. "NOT LIVE YET" (exit code 3) = Cloudflare is late or hangs; the app has no fault and nothing must be taken back.
- Cloudflare builds one version at a time. One build that hangs holds up all later ones: happember > Deployments, cancel it there (ask Manu first).
- Cloudflare hides email addresses on the pages it sends out (privacy/). live.js called that a fault on 25 Dec (0ca42d7); it now reads the address back and compares it.

A line in extras/languages/ stays until a version WITHOUT it is live: a line taken out too early stops the build for every thread (25 Dec, desk.txt). New lines can stand beside old ones.

## Every stop says why (Manu, 25 Dec 20:17)
Each FAIL shows what was found, WHY IT MATTERS (why.txt, one line for each check, also for yours) and WHOSE FAULT. For that the gate runs the same check on the live version:
- APP = the live version passes, so the fault is new in your update.
- NOT THE UPDATE = the live version has the same fault. TEST = it fails there in another way: the test or the computer is broken. TEST? = cut off or crashed without a fault it can name.
Tell Manu each one in one plain line. All stops are kept in stops.tsv; a check that stops twice in a week for a wrong reason goes to warn.txt until it is repaired.
A test that can't tap a button names what lies on top of it: print why(e) and not only the first line of the error (over-time/tests/over.js).

## Changed: "no push messages to the phone" (over-time, A9), 26 Dec 14:35 UTC
Until then the app had no notifications and the test said so. Manu 26 Dec 14:07 UTC: "push this update live" (notifications). The test now says: only the block NTC may ask or send, in one place, and there is never a number on the icon. notices/check/notice-gate.js shows that the browser is asked only after a tap.
