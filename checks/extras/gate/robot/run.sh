#!/bin/bash
# run.sh <group> [how many times]   Started by .github/workflows/checks.yml on GitHub's computer, as root. Sets up one group of checks (groups.txt) and runs it without internet, with made-up people only: nothing here can reach the real app or its database.
# One run: the job is red only if gate.py says so (its exit code). A warning (LOOK) is not red, and a gate.py that breaks off is never a pass (both wrong until 25 Dec 21:30).
# With a number: the same checks again and again on the same version, to find a check that fails by chance.
R=$(cd "$(dirname "$0")/../../../.."; pwd); E=$R/checks/extras; G=$E/gate; g=$1; n=${2:-1}
only=$(grep "^$g |" $G/robot/groups.txt | cut -d'|' -f2- | sed 's/^ *//'); # the tests that other threads bring (more.txt) run together on one computer
[ "$only" = @more ] && only="^($(grep -v '^#' $G/more.txt | grep '|' | cut -d'|' -f1 | sed 's/ *$//' | sed 's/[][().*+?{}^$]/\\&/g' | paste -sd'|'))"
[ -n "$only" ] || { echo "::error::no group $g"; exit 1; }
export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers DEBIAN_FRONTEND=noninteractive GATE_OFFLINE=1 GATE_MINUTES=40 HOME=/root
mkdir -p /mnt/project-files/happy-web /tmp/s /tmp/w/friends /tmp/comeback /tmp/gate/log /home/user; ln -sfn $E /mnt/project-files/happy-web/extras; git config --global --add safe.directory '*'
s0=$(date +%s)
setup(){ set -e
  if [ $g != quick ]; then mkdir -p /opt/node-tools /opt/node22/lib; cd /opt/node-tools; npm i --silent --no-audit --no-fund playwright@1.63.0; rm -rf /opt/node22/lib/node_modules; ln -sfn /opt/node-tools/node_modules /opt/node22/lib/node_modules; npx playwright install --with-deps chromium; apt-get install -y -q fonts-noto-color-emoji fonts-liberation; fi
  # letters keep their exact width, as on a phone. GitHub's computer rounds each letter up to a whole pixel otherwise, and words get up to 10% too wide (25 Dec)
  mkdir -p /etc/fonts; echo '<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><match target="pattern"><edit name="hinting" mode="assign" binding="strong"><bool>false</bool></edit><edit name="hintstyle" mode="assign" binding="strong"><const>hintnone</const></edit></match><match target="font"><edit name="hinting" mode="assign"><bool>false</bool></edit><edit name="hintstyle" mode="assign"><const>hintnone</const></edit></match></fontconfig>' >/etc/fonts/local.conf
  # what the language tool asks from npm at its first start (languages/make.py)
  if [ $g = quick ]; then mkdir -p /tmp/happy-lang; cd /tmp/happy-lang; npm init -y >/dev/null; npm i --silent --no-audit --no-fund --ignore-scripts acorn@8 acorn-walk@8 parse5@7; fi
  case $g in safari) apt-get install -y -q libwebkit2gtk-4.1-0 gir1.2-webkit2-4.1 xvfb python3-gi;; esac
  case $g in saved-things|over-days|more) K=$E/launch-qa/testkit; Q=/home/user/qa; mkdir -p $Q/site $Q/runs $Q/shots; cp -r $K/kit/. $Q/; tar -xJf $K/postgrest.tar.xz -C $Q/pg; cp $K/qa /usr/local/bin/qa; chmod +x /usr/local/bin/qa $Q/up.sh $Q/pg/*; (cd $Q/t; npm i --silent --no-audit --no-fund); systemctl stop postgresql || true; ls /usr/lib/postgresql; [ -x /usr/lib/postgresql/16/bin/initdb ] || apt-get install -y -q postgresql-16;; esac
}
(setup) >/tmp/setup.log 2>&1 || { tail -30 /tmp/setup.log; echo "::error title=$g::the computer could not be set up: $(tail -1 /tmp/setup.log | cut -c1-200)"; exit 1; }
echo "ready after $(( $(date +%s)-s0 )) s"
# what goes away on purpose, and a new outside service, stand in the message of the update:  Less: KSF: reason   Hosts: a.com: reason
M=$(git -C $R log -1 --format=%B); less=$(echo "$M" | sed -n 's/^Less: *//p' | paste -sd';'); hosts=$(echo "$M" | sed -n 's/^Hosts: *//p' | paste -sd';')
cp -r $R/happy /tmp/new-happy; mkdir -p /tmp/n; rm -rf /tmp/n/happy; mv /tmp/new-happy /tmp/n/happy
[ $g != saved-things ] || git -C $R fetch -q --depth=1 origin $(grep -o "^OLD=.[0-9a-f]*" $G/gate.py | cut -c6-) || echo "::warning::the version of 23 December could not be fetched"
export R G g n only less hosts
unshare -n bash -c '
ip link set lo up; ip link add d0 type dummy; ip addr add 10.9.9.2/24 dev d0; ip link set d0 up
case $g in saved-things|more) export HTTPS_PROXY=http://127.0.0.1:9;; esac
case $g in saved-things|over-days|more) bash /home/user/qa/pg/pg-up.sh && bash $G/kitfix.sh || { echo "::error title=$g::the test database does not start"; exit 1; };; esac
bad=0; for i in $(seq $n); do rm -rf /tmp/gate/done; python3 -I $G/gate.py /tmp/n/happy --clone $R --only "$only" --less "$less" --hosts "$hosts" >/tmp/out.txt 2>&1; r=$?; [ $n = 1 ] && cat /tmp/out.txt || { echo "== round $i"; grep -vE "^PASS .* s\)$" /tmp/out.txt; }; grep -E "^(PASS|FAIL|LOOK) " /tmp/out.txt | grep -E " s\)" >>/tmp/all.txt; [ $n = 1 ] && exit $r; [ $r = 0 ] || bad=1; grep -qE "^(FAIL|LOOK) " /tmp/out.txt && { bad=1; cat /tmp/out.txt | grep -E "BAD|NO |Error|FAIL" | head -8 >>/tmp/bad.txt; }; done; exit $bad'
r=$?
[ -s /tmp/out.txt ] || exit 1 # the checks did not even start, the reason is said above
if [ $n = 1 ]; then
  grep -h '^LOOK ' /tmp/out.txt | grep -E ' s\)' | cut -c1-240 | while read l; do echo "::warning title=$g, does not stop the update::$l"; done
  [ $r = 0 ] && echo "::notice title=$g::$(grep -c ^PASS /tmp/all.txt) checks pass, $(( $(date +%s)-s0 )) s" || echo "::error title=$g::$( { grep -hE '^FAIL.* s\)|BAD  |NO  |STOP |FAILED ' /tmp/out.txt | head -5; grep -hE '^ +(WHY IT MATTERS|WHOSE FAULT|THE TEST STOPPED)' /tmp/out.txt | head -6; grep -qE '^FAIL ' /tmp/out.txt || { echo "the checks broke off, this is not about the app:"; tail -4 /tmp/out.txt; }; } | sed 's/^ *//' | cut -c1-330 | paste -sd'~' | sed 's/~/%0A/g')"
  exit $r
fi
# rounds: how often did each check fail once, and how often twice
echo "::notice title=$g x$n::$(sed -E 's/  \([0-9]+ s\)/|/' /tmp/all.txt | awk -F'|' '{k=substr($1,6);t[k]++;if($1~/^(FAIL|LOOK)/)d[k]++;else if($2~/second try/)s[k]++}END{for(k in t)printf "%s: %d runs, %d failed once, %d failed twice; ",k,t[k],s[k],d[k]}')"
grep -h "second try" /tmp/all.txt | cut -c1-260 | sort | uniq -c | head -6 | while read l; do echo "::warning title=$g once::$l"; done
[ -s /tmp/bad.txt ] && sort /tmp/bad.txt | uniq -c | sort -rn | head -8 | cut -c1-260 | while read l; do echo "::warning title=$g twice::$l"; done
echo "::notice title=$g time::$(( $(date +%s)-s0 )) s"; exit 0
