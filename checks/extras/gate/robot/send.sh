#!/bin/bash
# send.sh   the only way to the live app since 25 Dec: GitHub takes nothing on main that the robot has not passed.
#   bash send.sh try <clone> [--with "over-time letters"]   (--with: folders in extras/ with tests that your update changes or adds)
#                                        your commit(s) stand in <clone> on top of origin/main. Adds the checks of today, sends it to a side branch, waits for the robot (about 5 minutes). Needs no OK: nothing is live.
#                                        ONCE per update, on the finished one (Manu, 25 Dec 22:37). While you build, run only the tests of your own part. Small things wait for the next bigger update.
#                                        SMALL update (27 Dec): the robot runs the base and only the checks of the parts you touched, about 5 minutes; it says which ones it leaves out. Everything, about 9 minutes: a big update, or --full. Rules: parts.txt
#   bash send.sh try <clone> --english   a BIG update while Manu tries it: English only, make.py is not needed (Manu, 26 Dec 01:23). It can never go live like this. After his "push it live": translate, make.py, commit, send.sh try (all eight languages, once), send.sh live
#   bash send.sh who <clone>             which other updates wait to go live? Two that are ready go as one
#   bash send.sh wait <clone> [minutes]  looks again
#   bash send.sh live <clone>            after Manu's OK: the same commit goes live, only if it has passed and nobody else was faster. Then run after.sh
# In the message of your commit, when needed:   Less: KSF: reason        (goes away on purpose; "Less: OLD: way back of 1234abc" for a way back)
#                                               Hosts: a.com: reason     (a new outside service, after Manu's yes)
en=; with=; full=; H=$(cd "$(dirname "$0")"; pwd); W=$1; C=$2; shift 2; while [ $# -gt 0 ]; do case $1 in --with) with=$2; shift;; --english) en=1;; --full) full=1;; [0-9]*) min=$1;; esac; shift; done; R=sam123manu-jpg/manu-port
[ -d "$C/.git" ] || { sed -n 2,13p "$0"; exit 1; }; cd "$C" || exit 1
git fetch -q origin main || { echo "BAD  GitHub does not answer"; exit 1; }
base(){ git merge-base --is-ancestor origin/main HEAD || { echo "FAIL  somebody else went live in between ($(git log -1 --format='%h %s' origin/main | cut -c1-90)). Take fresh live, put your work in again, build the languages, then: send.sh try"; exit 1; }; }
gate(){ gh api "repos/$R/commits/$(git rev-parse HEAD)/check-runs?check_name=${1:-gate}&filter=latest" --jq '[.check_runs[]|select(.app.slug=="github-actions")][0]|(.status//"none")+" "+(.conclusion//"-")' 2>/dev/null; }
# updates of other threads on the side branches that are not live yet, of the last 6 hours
who(){ git fetch -q origin '+refs/heads/try/*:refs/remotes/origin/try/*' 2>/dev/null; live=$(git log -60 --format=%s origin/main); mine=$(git log --format=%s origin/main..HEAD); n=0
  for b in $(git for-each-ref --format='%(refname:short)' refs/remotes/origin/try); do [ $(git log -1 --format=%ct $b) -gt $(( $(date +%s)-21600 )) ] || continue
    t=$(git log --format=%s origin/main..$b | grep -vE '^The checks of today$|^Test of the robot|Never for main' | head -1); [ -n "$t" ] || continue; grep -qxF "$t" <<<"$live"$'\n'"$mine" && continue
    case $b in */en-*) n=$((n+1)); echo "TRIED IN ENGLISH  ${b#origin/}  $(git log -1 --format='%h %cd' --date=format:'%H:%M UTC' $b), not translated yet:  $(cut -c1-110 <<<"$t")"; continue;; esac
    g=$(gh api "repos/$R/commits/$(git rev-parse $b)/check-runs?check_name=gate&filter=latest" --jq '[.check_runs[]|select(.app.slug=="github-actions")][0]|(.conclusion//"still running")' 2>/dev/null); git merge-base --is-ancestor origin/main $b && f="on the newest live version" || f="on an OLD live version, must be built again"
    n=$((n+1)); echo "WAITS  ${b#origin/}  $(git log -1 --format='%h %cd' --date=format:'%H:%M UTC' $b)  robot: ${g:-still running}, $f:  $(cut -c1-110 <<<"$t")"; done
  [ $n = 0 ] && echo "no other update waits" || echo "Go as one if you can: ask that thread, stand your work on its branch (git reset or rebase onto origin/try/N), build the languages, one try for both. Manu's yes is needed for each part."; }
case $W in
who) who;;
try) base; [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && { echo "nothing new in $C: commit your work first"; exit 1; }
  [ -z "$(git status --porcelain -- happy .github)" ] || { echo "BAD  $C has work that is not in a commit"; git status --short | head -5; exit 1; }
  [ -n "$en" ] && [[ " $with " != *" gate "* ]] && with="$with gate"
  who; bash $H/pack.sh "$C" "$with" || exit 1; { [[ " $with " = *" gate "* ]] || ! git cat-file -e origin/main:.github/workflows/checks.yml 2>/dev/null; } && cp $H/checks.yml .github/workflows/checks.yml; git add checks .github
  cm(){ git commit -q --allow-empty $1 -m "The checks of today

$2Checked: $3

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"; }; f=${full:+Full: the sender wants everything$'\n'}; cm "" "$f" all
  # small update: only the base and the checks of the parts it touches. touch.py decides, the robot asks it again by itself
  if [ ! -e checks/extras/gate/touch.py ]; then echo "     the robot of this version runs everything"; elif t=$(python3 -I checks/extras/gate/touch.py . origin/main HEAD); then echo "$t"; [[ "$t" != SHORT* ]] || cm --amend "$f" short; else echo "BAD  touch.py broke off: $t"; exit 1; fi
  # six side branches, used again and again: the first one that is free
  for i in $([ -n "$en" ] && echo en-1 en-2 en-3 en-4 || echo 1 2 3 4 5 6); do s=$(gh api "repos/$R/actions/runs?branch=try/$i&per_page=1" --jq '.workflow_runs[0].status//"completed"' 2>/dev/null); [ "$s" = completed ] && break; done
  git push -q -f origin HEAD:refs/heads/try/$i 2>&1 | grep -iE "error|fatal|reject"; echo "sent as try/$i: $(git log -1 --format=%h)  https://github.com/$R/actions"; sleep 40; exec bash "$0" wait "$C" 8;;
wait) bash $H/show.sh $(git rev-parse HEAD) $(( ${min:-9} * 60 )); g=$(gate); [ "$g" = "none -" ] && { e=$(gate english); [ "$e" = "completed success" ] && { echo; echo "PASS IN ENGLISH  Show it to Manu. When he says \"push it live\": fresh live, translate the new texts, make.py, commit, send.sh try $C (all languages, once), then send.sh live $C. No second question to him"; exit 0; }; [ "$e" = "none -" ] || g=$e; }
  case $g in "completed success") echo; echo "PASS  Now ask Manu, then: send.sh live $C";; completed*) echo; echo "FAIL  Read the lines above. Repair it, commit, send.sh try again. A fault that is not yours or not real: message the thread \"Set the checks before every update\", never work around it"; exit 1;; *) echo; echo "NOT READY  ($g) once more: send.sh wait $C"; exit 3;; esac;;
live) base; g=$(gate); [ "$g" = "completed success" ] || { [ "$(gate english)" = "completed success" ] && echo "FAIL  this commit was only tried in English. Translate the new texts, make.py, commit, then: send.sh try $C" || echo "FAIL  this commit has no pass ($g). First: send.sh try $C"; exit 1; }
  git push origin HEAD:refs/heads/${BR:-main} 2>&1 | tail -4; git fetch -q origin ${BR:-main}; [ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] && echo "LIVE in 1 to 2 minutes: $(git log -1 --format=%h). Now: bash $(dirname $H)/after.sh $C" || { echo "FAIL  GitHub did not take it"; exit 1; };;
*) sed -n 2,13p "$0"; exit 1;;
esac
