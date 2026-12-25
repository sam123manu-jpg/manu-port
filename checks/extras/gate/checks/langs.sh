#!/bin/bash
# langs.sh <new happy folder>   builds the seven languages again from the new English page, on a copy, and compares. Different = make.py was not the last step, or somebody edited a language page by hand.
# Works on a copy of extras/languages, so the shared folder stays as it is.
X=/mnt/project-files/happy-web/extras; T=$(mktemp -d /tmp/gate-lang.XXXX); mkdir $T/x; cp -r $X/languages $T/x/languages; cp -r "$1" $T/made
cd $T/x/languages && python3 -I make.py $T/made >$T/log 2>&1; r=$?
if [ $r != 0 ] || ! grep -q "every text has a translation" $T/log; then grep -iE "missing|error|stop" $T/log | head -12 | sed 's/^/BAD  /'; tail -2 $T/log; echo "1 BAD: a language can't be built"; rm -rf $T; exit 1; fi
D=$(diff -rq $T/made "$1" | grep -v DS_Store); rm -rf $T
[ -z "$D" ] && echo "all seven languages are made from this English page" && exit 0
echo "$D" | head -12 | sed 's/^/BAD  /'; echo "$(echo "$D" | wc -l) BAD: language pages do not fit the English page. Run make.py as the last step"; exit 1
