# Notices when the app is closed (26 Dec 2026, thread "Improve sending and receiving with friends"). NOT live, no yes to live
Manu 26 Dec 11:46 UTC: "Yes, build it to try" on the pictures happy-web/send-receive/4-notices.jpg and 5-notices-laptop.jpg (source: ../send-receive/mock/notif.js). English, a separate copy, he tests on his own phone.
- db/migrate-21.sql, undo-21.sql, testn.js (39 fine). push_me = switches, push_on = phones that said yes, push_news = what is due (no words of anybody), push_key = fingerprint of the sender's key. Triggers push_see watch gifts, notes, seats, pieces, finished games, guesses, waiting friends. One notice for each friend (45 s), pieces 10 minutes after the last one, quiet 22 to 8 in the person's own time zone, a quiet friend stays quiet, a note for a heavy day is never told.
- worker/ = Cloudflare worker, cron every minute: push_due, seals (RFC 8291) and signs (RFC 8292), push_gone. words.js = the words. tests/worker.mjs (14 fine) opens the sealed letter as a phone would. Free plans: 1,440 runs a day, at most 45 letters a run.
- TO TRY ON A REAL PHONE: a branch gets <branch>.happember.pages.dev (https). Needs with Manu: the worker in his Cloudflare, migrate-21, a key pair.
- STILL TO BUILD: sw.js, manifest, icons 192/512, block in index.html (the question on the seat page, iPhone page "Put me on your Home Screen", About me > "When the app is closed", push_all(seen) when the app opens, push_no at sign out), privacy page row.
- Traps: `end` is a reserved word; plpgsql mixes up columns and parameters with one name, and push_add swallows every fault, so only testn.js shows it.

## State 26 Dec 12:30 UTC
Page part built (src/ntc.html, src/splice.py, files/). Tests: db/testn.js 39, tests/worker.mjs 16, tests/sw.js 6 (real Chromium), tests/page.js (needs /home/user/lp kit2.js; yes, no, ios, opened on phone and laptop, all right).
Decided here: "Not now" = asked once more after 30 days, then never. A question after opening waits until nothing else is open. The sender only writes to Google, Apple, Mozilla and Microsoft addresses.
TO TRY needs, in this order: sending and receiving live (migrate-18), migrate-21 in the real database, his Cloudflare worker with a key pair, a preview branch. All with Manu's yes. The private key never goes into the repo or this folder.

## Keys, 26 Dec 13:10 UTC (replaces "with a key pair" above)
Nobody types a secret. The worker makes KEY and VAPID itself in its KV store (binding KV) on the first run; its address shows only {pub, fp}. SET UP, only after Manu's yes on the card of 13:03: 1 migrate-21 in the real database; 2 KV store + worker with SB, ANON, APP and the cron; 3 open the worker's address, take pub and fp; 4 fp into push_key, pub as var PUB of the worker; 5 PUB=<pub> src/splice.py on fresh live, push as a try branch, test address <branch>.happember.pages.dev. OUT again: delete the worker, undo-21.sql, delete the branch.

## Set up 26 Dec 13:03 to 13:10 UTC (Manu tapped "Yes, set it up for my test" 13:03)
- migrate-21 is in the real database (13:05). Worker happember-notices and KV store happember-notices (93077a892b6c4c1b9275b5df521a759e) in his Cloudflare, clock every minute. Its code = worker/out/one-line.mjs. Address: https://happember-notices.sam123-manu.workers.dev/ . Test branch: phone-test, https://phone-test.happember.pages.dev .
- LATER, before live: words for petals, bloom, back, hangs, bird (thread "Make giving and receiving feel rewarding", migrate-22 calls push_add itself), and petals, bloom, back count as gifts in push_due. Until then they say "News from Mia".
