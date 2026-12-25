#!/bin/bash
# screen.sh <command...>   runs a command on an own screen that nobody sees. Xvfb looks for a free number by itself (-displayfd).
# xvfb-run failed for nothing in 1 of 10 runs: the last screen with the same number was not quite gone (25 Dec, "Server is already active").
d=$(mktemp); Xvfb -displayfd 3 -screen 0 1400x900x24 -nolisten tcp -noreset 3>"$d" >/dev/null 2>&1 & x=$!
trap 'kill $x 2>/dev/null; wait $x 2>/dev/null; rm -f "$d"' EXIT
for i in $(seq 1 150); do [ -s "$d" ] && break; kill -0 $x 2>/dev/null || break; sleep .1; done
[ -s "$d" ] || { echo "BAD  the test screen does not start (this computer, not the app)"; exit 1; }
DISPLAY=:$(tr -d '\n' <"$d") "$@"
