#!/bin/bash
# over.sh <happy folder>: sign-in and notices over days (extras/over-time/tests/over.js), three of its parts at a time.
# All at once is too much for a computer with 4 cores: a notice then comes after the moment at which the test looks.
N=$(cd "$1" && pwd) || exit 1; O=$(cd "$(dirname "$0")/../../over-time/tests" 2>/dev/null && pwd || echo /mnt/project-files/happy-web/extras/over-time/tests)
export N O SITE=$(dirname "$N")
W=$(mktemp -d); export W
# every part must end well by itself: a part that dies or says nothing is a fault too
K=$(grep -oE 'const N=[0-9]+' "$O/over.js" | head -1 | cut -d= -f2); K=${K:-8}; L=$((K-1))
seq 0 $L | xargs -P "${2:-3}" -I{} bash -c 'DB=over_{} PR=$((5560+{})) timeout 260 node "$O/over.js" "$N" all {} >"$W/{}" 2>&1; echo $? >"$W/{}.end"'
cat "$W"/[0-9]; bad=0
for i in $(seq 0 $L); do grep -q '^ok ' "$W/$i" && [ "$(cat "$W/$i.end")" = 0 ] || { echo "BAD  part $i: $(grep '^NO' "$W/$i" | head -3 | cut -c1-200 | tr '\n' ';' || true) (end $(cat "$W/$i.end"))"; bad=1; }; done
echo "$(cat "$W"/[0-9] | grep -c '^ok ') points right"; rm -rf "$W"; exit $bad
