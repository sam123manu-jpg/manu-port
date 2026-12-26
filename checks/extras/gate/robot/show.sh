#!/bin/bash
# show.sh <commit or branch> [wait seconds]   what the robot says about an update
R=sam123manu-jpg/manu-port; S=$1; W=${2:-0}; t=0
while :; do J=$(gh api "repos/$R/commits/$S/check-runs?per_page=100&filter=latest" 2>/dev/null); left=$(echo "$J" | jq '[.check_runs[]|select(.app.slug=="github-actions" and .status!="completed")]|length'); g=$(echo "$J" | jq -r '.check_runs[]|select(.name=="gate" or .name=="english")|.status' | head -1)
 [ "$g" = completed ] && break; [ $t -ge $W ] && break; sleep 15; t=$((t+15)); done
echo "$J" | jq -r '.check_runs[]|select(.app.slug=="github-actions")|[.name,.status,(.conclusion//"-"),(if .completed_at and .started_at then ((.completed_at|fromdate)-(.started_at|fromdate)|tostring)+" s" else "" end),(.id|tostring)]|@tsv' | sort | cut -f1-4
echo "$J" | jq -r '.check_runs[]|select(.app.slug=="github-actions" and .output.annotations_count>0)|.id' | while read i; do gh api "repos/$R/check-runs/$i/annotations?per_page=50" --jq '.[]|select(.title!="")|"  "+.annotation_level+"  "+.title+": "+(.message|gsub("\n";"\n        "))'; done | cut -c1-900
