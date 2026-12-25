#!/bin/bash
# up.sh <tester> <nr>: own database, own data server, own test browser. Run it again to start fresh.
N=$1; I=$2; R=$((5500+I)); T=$((7100+I)); mkdir -p /home/user/qa/run
for p in $(pgrep -f "rep.js $N $T "); do kill $p 2>/dev/null; done; sleep 1; rm -f /home/user/qa/run/$N.log
bash /home/user/qa/pg/db.sh qa_$N $R || exit 1
cd /home/user/qa/t; nohup setsid node rep.js $N $T qa_$N $R > /home/user/qa/run/$N.log 2>&1 < /dev/null & echo $T > /home/user/qa/run/$N.port
for i in $(seq 1 60); do grep -q ready /home/user/qa/run/$N.log 2>/dev/null && break; sleep .2; done; tail -1 /home/user/qa/run/$N.log
