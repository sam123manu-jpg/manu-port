#!/bin/bash
# db.sh <name> <port>: a fresh private copy of the database + its own data server on that port
N=$1; PT=$2; D=/tmp/hpg; P="psql -h $D -p 5497 -U postgres -q"
for p in $(pgrep -f "rest-$PT.conf"); do kill $p 2>/dev/null; done; sleep .4
$P -c "drop database if exists $N with (force)" 2>/dev/null; $P -c "create database $N template tpl" || exit 1
cat > /tmp/hpg/rest-$PT.conf <<C
db-uri = "postgres://authenticator@localhost:5497/$N"
db-schemas = "public"
db-anon-role = "anon"
jwt-secret = "happy-test-secret-happy-test-secret-1234"
server-port = $PT
server-host = "127.0.0.1"
db-pool = 6
C
nohup setsid /home/user/qa/pg/postgrest /tmp/hpg/rest-$PT.conf > /tmp/hpg/rest-$PT.log 2>&1 < /dev/null &
for i in $(seq 1 40); do curl -s -o /dev/null http://127.0.0.1:$PT/ && break; sleep .1; done
echo "database $N ready on port $PT"
