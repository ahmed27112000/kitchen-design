#!/bin/sh
# KITCHEN STUDIO PRO — macOS: دوس مرتين وهيفتح البرنامج في المتصفح أوفلاين
cd "$(dirname "$0")"
if command -v node >/dev/null 2>&1; then
  (sleep 1; open "http://127.0.0.1:8791") &
  exec node app/server.js
else
  echo "محتاج Node.js من nodejs.org مرة واحدة، أو افتح phone.html في المتصفح على طول."
  open phone.html
fi
