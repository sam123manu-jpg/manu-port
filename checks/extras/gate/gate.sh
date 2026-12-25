#!/bin/bash
# THE GATE. One command before every push of Happember. It says PASS or FAIL.
#   bash gate.sh <new happy folder> --mine "FVS EMB REST" [--less "KSF: why it goes away"] [--hosts "a.com: why"] [--clone <manu-port clone>]
# --mine: the blocks your update changes. Read README.md once.
G=$(cd "$(dirname "$0")"; pwd); mkdir -p /tmp/gate
need=""; [ -f /usr/lib/x86_64-linux-gnu/girepository-1.0/WebKit2-4.1.typelib ] || need="libwebkit2gtk-4.1-0 gir1.2-webkit2-4.1 xvfb python3-gi"
if [ -n "$need" ]; then echo "     getting Safari's engine (once, about a minute)"; (apt-get install -y $need || { apt-get update; apt-get install -y $need; }) >/tmp/gate/apt.log 2>&1 || echo "BAD  Safari's engine could not be installed, see /tmp/gate/apt.log"; fi
exec python3 -I "$G/gate.py" "$@"
