#!/bin/bash
# pack.sh <manu-port clone>   puts the checks and the language sources into <clone>/checks, so that the robot on GitHub can run them. Only what it needs; then looks for anything private (scan.py). send.sh calls it.
set -e
X=/mnt/project-files/happy-web/extras; D=$1/checks; [ -d "$1/.git" ] || { echo "no clone in $1"; exit 1; }
[ "$X" -ef "$D/extras" ] && { echo "BAD  extras is the clone itself"; exit 1; }
W=$(mktemp -d); mkdir -p $W/extras; cd $X
c(){ for p in "$@"; do mkdir -p "$W/extras/$(dirname "$p")"; cp -r "$p" "$W/extras/$(dirname "$p")/"; done; }
c gate/{gate.sh,gate.py,kitfix.sh,known.txt,warn.txt,more.txt,README.md,checks,proof,robot}
for f in languages/*; do case $f in */next4|*/before-7-languages|*/draft|*/mail|*/tests|*/PLAN.md) ;; *) c "$f";; esac; done
c learn/share/og.html learn/share/build.py learn/share/gift.html
c safe-words/tests safe-words/sfw.html steady/tests/{steady,st,ini,cr,srv}.js opening/tests/{opening,cr,srvh,st,ini,ini-new,ini-old}.js find/tests/{search,lib}.js launch-day/tests about-back/tests/back-fast.js last-hunt/run2/w.js
c to-manu/tests ember-looks/tests/lib.js human-words/friends/test.js human-words/try/demo.js feed-back/tests/comeback.js home-hover/tests/hover.js xmas-card/tests/look.js over-time/tests
c launch-qa/testkit/{setup.sh,qa,postgrest.tar.xz}
c auth/schema.sql auth/migrate-2.sql auth/migrate-3.sql fromus/schema.sql h2/postcards.sql memories/migrate-4.sql bugs3/sql/migrate-5.sql detail/migrate-6.sql birds/migrate-7.sql count/counts.sql circle2/migrate-8.sql keepsafe/db/migrate-9.sql eight/db/migrate-10.sql
# the test kit: only the parts that the checks start, as readable files
mkdir -p $W/k $W/extras/launch-qa/testkit/kit/t; tar -xzf launch-qa/testkit/kit.tgz -C $W/k
(cd $W/k; cp -r up.sh pg $W/extras/launch-qa/testkit/kit/; cp t/{backend,kit,lib,rep}.js t/package*.json $W/extras/launch-qa/testkit/kit/t/)
rm -rf $W/k; find $W -name .DS_Store -exec rm -f {} +; find $W -name __pycache__ -prune -exec rm -rf {} +
python3 -I $X/gate/robot/scan.py $W/extras || { echo "BAD  something private is in the files, nothing was copied"; rm -rf $W; exit 1; }
mkdir -p $D; rm -rf $D/extras; mv $W/extras $D/extras; rm -rf $W; du -sh $D | cut -f1
