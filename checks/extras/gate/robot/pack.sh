#!/bin/bash
# pack.sh <manu-port clone> ["over-time xmas-card"]   puts the checks and the language sources into <clone>/checks, so that the robot on GitHub can run them. Only what it needs; then looks for anything private (scan.py). send.sh calls it.
# Tests come from the version your work stands on (checks/ in the clone: the live one, or the waiting update of another thread), not from the shared folder: there a thread may already have a test for something that is not live, and it would stop everybody else (25 Dec). Your update changes tests? Name their folders in extras/, the second argument.
# The language sources always come from the shared folder, because the pages are built from there.
set -e
X=/mnt/project-files/happy-web/extras; D=$1/checks; [ -d "$1/.git" ] || { echo "no clone in $1"; exit 1; }
[ "$X" -ef "$D/extras" ] && { echo "BAD  extras is the clone itself"; exit 1; }
W=$(mktemp -d); mkdir -p $W/extras; cd $X
c(){ for p in "$@"; do mkdir -p "$W/extras/$(dirname "$p")"; cp -r "$p" "$W/extras/$(dirname "$p")/"; done; }
c gate/{gate.sh,gate.py,touch.py,parts.txt,times.txt,kitfix.sh,known.txt,warn.txt,more.txt,before.txt,why.txt,README.md,checks,proof,robot}
for f in languages/*; do case $f in */next4|*/before-7-languages|*/draft|*/mail|*/tests|*/PLAN.md) ;; *) c "$f";; esac; done
c learn/share/og.html learn/share/build.py learn/share/gift.html
c safe-words/tests safe-words/sfw.html steady/tests/{steady,st,ini,cr,srv}.js opening/tests/{opening,cr,srvh,st,ini,ini-new,ini-old}.js find/tests/{search,lib}.js launch-day/tests about-back/tests/back-fast.js last-hunt/run2/w.js
c to-manu/tests ember-looks/tests/lib.js human-words/friends/test.js human-words/try/demo.js feed-back/tests/comeback.js home-hover/tests/hover.js xmas-card/tests/look.js over-time/tests
c launch-qa/testkit/{setup.sh,qa,postgrest.tar.xz}
c auth/schema.sql auth/migrate-2.sql auth/migrate-3.sql fromus/schema.sql h2/postcards.sql memories/migrate-4.sql bugs3/sql/migrate-5.sql detail/migrate-6.sql birds/migrate-7.sql count/counts.sql circle2/migrate-8.sql keepsafe/db/migrate-9.sql eight/db/migrate-10.sql
# what other threads added: the folder of each test in gate/more.txt, and the database changes in gate/kitfix.sh
for p in $(grep -v '^#' gate/more.txt | grep -oE '\{X\}/[A-Za-z0-9_./-]+' | cut -c5- | xargs -rn1 dirname | sort -u) $(grep -oE '[A-Za-z0-9_/-]+/migrate-[0-9]+\.sql' gate/kitfix.sh | sort -u); do [ -e "$p" ] && { [ -e "$W/extras/$p" ] || c "$p"; } || { echo "BAD  gate/more.txt or kitfix.sh names $p, which is not there"; exit 1; }; done
# a test of a database change also needs its way back (undo-*.sql in the same folder)
for d in $(grep -oE '[A-Za-z0-9_/-]+/migrate-[0-9]+\.sql' gate/kitfix.sh | xargs -rn1 dirname | grep -vE "^(keepsafe|eight)/" | sort -u); do for u in $d/undo-*.sql; do [ -e "$u" ] && c "$u"; done; done
# the test kit: only the parts that the checks start, as readable files
mkdir -p $W/k $W/extras/launch-qa/testkit/kit/t; tar -xzf launch-qa/testkit/kit.tgz -C $W/k
(cd $W/k; cp -r up.sh pg $W/extras/launch-qa/testkit/kit/; cp t/{backend,kit,lib,rep}.js t/package*.json $W/extras/launch-qa/testkit/kit/t/)
rm -rf $W/k; find $W -name .DS_Store -exec rm -f {} +; find $W -name __pycache__ -prune -exec rm -rf {} +
python3 -I $X/gate/robot/scan.py $W/extras || { echo "BAD  something private is in the files, nothing was copied"; rm -rf $W; exit 1; }
if git -C "$1" cat-file -e HEAD:checks/extras 2>/dev/null; then
  mkdir $W/live; git -C "$1" archive HEAD checks/extras | tar -x -C $W/live; O=$W/live/checks/extras
  for d in $(cd $W/extras; ls; cd $O; ls) ; do echo $d; done | sort -u | while read d; do
    case $d in languages|learn) continue;; esac
    diff -rq $W/extras/$d $O/$d >/dev/null 2>&1 && continue
    case " $2 " in *" $d "*) echo "     with your new tests: $d";; *) echo "     stays as it is live: $d (the shared folder has another one. Yours? Say: --with \"$d\")"; rm -rf $W/extras/$d; [ -e $O/$d ] && cp -r $O/$d $W/extras/$d;; esac
  done
fi
# the lists in gate/ may name a file of a folder that "stays as it is live": then that file goes along by itself (25 Dec: --with "gate" without "desk", the test database could not start)
{ grep -oE '[A-Za-z0-9_/-]+/migrate-[0-9]+\.sql' $W/extras/gate/kitfix.sh; grep -v '^#' $W/extras/gate/more.txt | grep -oE '\{X\}/[A-Za-z0-9_./-]+' | cut -c5-; } | sort -u | while read f; do
  [ -e "$W/extras/$f" ] && continue; [ -e "$f" ] || { echo "BAD  gate/ names $f, which is nowhere"; exit 1; }
  mkdir -p "$W/extras/$(dirname "$f")"; case $f in *.sql) cp "$f" "$W/extras/$f";; *) cp -rn "$(dirname "$f")/." "$W/extras/$(dirname "$f")/";; esac; echo "     goes along, gate/ needs it: $f"; done || { rm -rf $W; exit 1; }
mkdir -p $D; rm -rf $D/extras; mv $W/extras $D/extras; rm -rf $W; du -sh $D | cut -f1
