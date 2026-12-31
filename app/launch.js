// المشغّل: يشغّل السيرفر المحلي ويفتح المتصفح على البرنامج.
'use strict';
const { spawn, exec } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = Number(process.env.KITCHEN_PORT || 8791);
const URL = 'http://127.0.0.1:' + PORT;
function openBrowser() {
  if (process.platform === 'win32') exec('start "" "' + URL + '"');
  else if (process.platform === 'darwin') exec('open "' + URL + '"');
  else exec('xdg-open "' + URL + '"');
}
function ping(cb) {
  const req = http.get(URL + '/api/state', res => { res.resume(); cb(res.statusCode === 200); });
  req.on('error', () => cb(false));
  req.setTimeout(1500, () => { req.destroy(); cb(false); });
}
ping(already => {
  if (already) { openBrowser(); return; }
  const child = spawn(process.execPath, [path.join(__dirname, 'server.js')], { stdio: 'inherit', env: process.env });
  let opened = false;
  const iv = setInterval(() => ping(ok => {
    if (ok && !opened) { opened = true; clearInterval(iv); openBrowser(); }
  }), 400);
  setTimeout(() => clearInterval(iv), 15000);
  child.on('exit', code => {
    if (code === 10) { openBrowser(); process.exit(0); }
    try {
      const dataDir = path.join(__dirname, '..', 'data');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(path.join(dataDir, 'last-start.log'), 'server exited code ' + code + ' at ' + new Date().toISOString());
    } catch (e) {}
    process.exit(code || 1);
  });
});
