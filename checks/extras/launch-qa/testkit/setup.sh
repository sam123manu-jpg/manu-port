#!/bin/bash
# setup.sh [path of a manu-port clone]: builds the test kit in /home/user/qa in about a minute.
# Everything is local and muted: made-up people, a private copy of the database rules, the page from your clone.
# Afterwards read /home/user/qa/README.md. Start a test browser: bash /home/user/qa/up.sh me 1   Then: qa me '<js>'
set -e
K=/mnt/project-files/happy-web/extras/launch-qa/testkit/; Q=/home/user/qa; R=${1:-/home/user/sam123manu-jpg/manu-port}
mkdir -p $Q/site $Q/runs $Q/shots; cd $Q
tar -xzf $K/kit.tgz; tar -xzf $K/lead-checks.tgz; tar -xzf $K/tester-scripts.tgz -C runs; tar -xJf $K/postgrest.tar.xz -C pg
cp $K/qa /usr/local/bin/qa; chmod +x /usr/local/bin/qa up.sh pg/*.sh pg/postgrest
(cd t && npm i --silent --no-audit --no-fund)
rm -rf site/happy; C=$(git -C "$R" rev-parse -q --verify origin/main || git -C "$R" rev-parse HEAD); git -C "$R" archive "$C" happy | tar -x -C site; git -C "$R" rev-parse --short "$C" > site/COMMIT
bash pg/pg-up.sh | tail -4
bash /mnt/project-files/happy-web/extras/gate/kitfix.sh  # database changes 9 and later, and the file list of the storage
echo "ready: page $(cat site/COMMIT). To test your own version, copy your happy folder over $Q/site/happy (never the other way round)."
