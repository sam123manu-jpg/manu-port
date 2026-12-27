#!/bin/bash
# plan.sh   what has to run? Nothing of the app or the checks changed (for example only the portfolio) = no app checks. Branch soak/<rounds>x<copies>-... = the same version again and again.
cd "$(dirname "$0")/../../../.."; git fetch -q --depth=80 origin main:refs/remotes/origin/main
# which checks: touch.py (small update = the base and the parts it touches; big or unclear = everything). If touch.py itself breaks, nothing passes
[[ "$GITHUB_REF" == refs/heads/soak/* ]] && export TOUCH_ALL=1
t=$(python3 -I checks/extras/gate/touch.py . origin/main HEAD --plan 2>/tmp/say) || { cat /tmp/say >&2; exit 1; }
v(){ sed -n "s/^$1=//p" <<<"$t"; }; looks=$(v looks); lists=$(v lists); all=$(v groups | sed 's/^\[//;s/\]$//')  # looks: these only warn, and nobody waits for them
cat /tmp/say >&2
rounds=1; copies='[0]'; app=yes
if [[ "$GITHUB_REF" =~ ^refs/heads/soak/([0-9]+)x([0-9]+)(-only-([a-z0-9+-]+))? ]]; then looks='[]'; rounds=${BASH_REMATCH[1]}; copies="[$(seq -s, 1 ${BASH_REMATCH[2]})]"; o=${BASH_REMATCH[4]}; [ -n "$o" ] && all=$(echo "$o" | tr '+' '\n' | sed 's/.*/"&"/' | paste -sd,)
elif [[ "$GITHUB_REF" == refs/heads/try/en-* ]]; then all=$(echo "$all" | sed 's/,"pages-2"//')  # English only (send.sh try --english)
elif git diff --quiet origin/main HEAD -- happy checks .github; then app=no; fi
echo "groups=[$all]"; echo "looks=$looks"; echo "rounds=$rounds"; echo "copies=$copies"; echo "app=$app"; echo "lists=$lists"
[ $app = no ] || echo "::notice title=$(head -1 /tmp/say | cut -d: -f1 | cut -c1-90)::$(sed 's/%/%25/g' /tmp/say | cut -c1-900 | paste -sd'~' | sed 's/~/%0A/g')" >&2
