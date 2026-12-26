#!/bin/bash
# plan.sh   what has to run? Nothing of the app or the checks changed (for example only the portfolio) = no app checks. Branch soak/<rounds>x<copies>-... = the same version again and again.
cd "$(dirname "$0")/../../../.."; git fetch -q --depth=80 origin main:refs/remotes/origin/main
looks='["movement","tap-1","tap-2"]'  # only warns, and nobody waits for it
all=$(grep -v '^#' checks/extras/gate/robot/groups.txt | grep -vE '^(movement|tap-[0-9]) ' | cut -d'|' -f1 | tr -d ' ' | grep . | sed 's/.*/"&"/' | paste -sd,)
rounds=1; copies='[0]'; app=yes
if [[ "$GITHUB_REF" =~ ^refs/heads/soak/([0-9]+)x([0-9]+)(-only-([a-z0-9+-]+))? ]]; then looks='[]'; rounds=${BASH_REMATCH[1]}; copies="[$(seq -s, 1 ${BASH_REMATCH[2]})]"; o=${BASH_REMATCH[4]}; [ -n "$o" ] && all=$(echo "$o" | tr '+' '\n' | sed 's/.*/"&"/' | paste -sd,)
elif [[ "$GITHUB_REF" == refs/heads/try/en-* ]]; then all=$(echo "$all" | sed 's/,"pages-2"//')  # English only (send.sh try --english)
elif git diff --quiet origin/main HEAD -- happy checks .github; then app=no; fi
echo "groups=[$all]"; echo "looks=$looks"; echo "rounds=$rounds"; echo "copies=$copies"; echo "app=$app"
