#!/bin/sh
# KITCHEN STUDIO PRO — Linux
cd "$(dirname "$0")"
(sleep 1; xdg-open "http://127.0.0.1:8791" >/dev/null 2>&1) &
exec node app/server.js
