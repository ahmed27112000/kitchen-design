// تحديث البرنامج من جوه: يفحص version.json على GitHub، ينزّل الملفات المتغيرة،
// يتأكد من بصمة كل ملف، يستبدل ملفات البرنامج بس، ومشاريع العميل في data ما بتتلمسش.
'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const crypto = require('crypto');
const { spawn } = require('child_process');

const REPO = 'ahmed27112000/kitchen-design';
const VERSION_URLS = [
  'https://raw.githubusercontent.com/' + REPO + '/main/version.json',
  'https://cdn.jsdelivr.net/gh/' + REPO + '@main/version.json'
];
const RAW_BASES = [
  'https://raw.githubusercontent.com/' + REPO + '/main/',
  'https://cdn.jsdelivr.net/gh/' + REPO + '@main/'
];

function currentVersion() {
  try { return require('../package.json').version; } catch (e) { return '0.0.0'; }
}
function cmpVersion(a, b) {
  const pa = String(a || '0').split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) { if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1; }
  return 0;
}
function getBuffer(url, redirects) {
  redirects = redirects || 0;
  return new Promise((resolve, reject) => {
    let u; try { u = new URL(url); } catch (e) { return reject(new Error('رابط التحديث مش صحيح')); }
    if (u.protocol !== 'https:' && !(u.protocol === 'http:' && /^(127\.0\.0\.1|localhost)$/.test(u.hostname)))
      return reject(new Error('رابط التحديث لازم يكون https'));
    u.searchParams.set('t', String(Date.now()));
    const mod = u.protocol === 'https:' ? https : http;
    const req = mod.get(u, { timeout: 30000, headers: { 'User-Agent': 'kitchen-design-updater', 'Cache-Control': 'no-cache' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects < 5) {
        res.resume(); return resolve(getBuffer(new URL(res.headers.location, u).toString(), redirects + 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('السيرفر رد بكود ' + res.statusCode)); }
      const chunks = []; let size = 0;
      res.on('data', c => { chunks.push(c); size += c.length; if (size > 30 * 1024 * 1024) req.destroy(new Error('الملف كبير زيادة')); });
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('الاتصال بطيء — جرّب تاني')));
    req.on('error', e => reject(new Error('مش قادر يوصل للسيرفر: ' + (e.code || e.message))));
  });
}
async function fetchVersionInfo(customUrl) {
  const urls = customUrl ? [customUrl] : VERSION_URLS;
  let lastErr;
  for (const url of urls) {
    try {
      const buf = await getBuffer(url);
      const info = JSON.parse(buf.toString('utf8'));
      if (!info.version || !Array.isArray(info.files)) throw new Error('ملف النسخة مش مظبوط');
      return info;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('فحص التحديث فشل');
}
async function check(customUrl) {
  const info = await fetchVersionInfo(customUrl || process.env.KITCHEN_UPDATE_URL || '');
  const cur = currentVersion();
  return { current: cur, latest: info.version, available: cmpVersion(info.version, cur) > 0, notes: info.notes || '', info };
}
function safeRel(p) {
  const s = String(p || '').replace(/\\/g, '/');
  if (!s || s.startsWith('/') || s.split('/').includes('..')) throw new Error('مسار ملف مش آمن: ' + p);
  if (s === 'data' || s.startsWith('data/') || s === 'node.exe') throw new Error('التحديث ممنوع يلمس: ' + p);
  return s;
}
// ينزّل ملفات النسخة الجديدة في فولدر مؤقت ويتأكد من بصمة كل ملف قبل أي استبدال
async function stage(info, dataDir) {
  const staging = path.join(dataDir, 'updates', 'stage-' + info.version);
  fs.rmSync(staging, { recursive: true, force: true });
  fs.mkdirSync(staging, { recursive: true });
  let total = 0;
  for (const f of info.files) {
    const rel = safeRel(f.path);
    let buf = null, lastErr;
    for (const base of (info.baseUrl ? [info.baseUrl] : RAW_BASES)) {
      try { buf = await getBuffer(base + rel.split('/').map(encodeURIComponent).join('/')); break; }
      catch (e) { lastErr = e; }
    }
    if (!buf) throw lastErr || new Error('تنزيل ' + rel + ' فشل');
    const sha = crypto.createHash('sha256').update(buf).digest('hex');
    if (f.sha256 && sha !== f.sha256) throw new Error('بصمة ملف ' + rel + ' مش مطابقة — التحديث اتلغى وبياناتك سليمة');
    if (f.size && buf.length !== f.size) throw new Error('حجم ملف ' + rel + ' مش مطابق — التحديث اتلغى');
    const dest = path.join(staging, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, buf);
    total += buf.length;
  }
  return { staging, total, count: info.files.length };
}
// سكربت الاستبدال: يستنى البرنامج يقفل، ينسخ الجديد فوق القديم (من غير data وnode.exe)، ويشغّل البرنامج تاني
function startUpdater(rootDir, staging, dataDir, opts) {
  opts = opts || {};
  const pid = opts.pid || process.pid;
  const isWin = process.platform === 'win32';
  const script = path.join(dataDir, 'updates', isWin ? 'apply-update.bat' : 'apply-update.sh');
  fs.mkdirSync(path.dirname(script), { recursive: true });
  let body;
  if (isWin) {
    body = [
      '@echo off', 'chcp 65001 >nul',
      ':wait', 'tasklist /FI "PID eq ' + pid + '" 2>nul | find "' + pid + '" >nul',
      'if not errorlevel 1 ( ping -n 2 127.0.0.1 >nul & goto wait )',
      'set "BACKUP=' + path.join(dataDir, 'updates', 'backup-before-update') + '"',
      'if exist "%BACKUP%" rmdir /s /q "%BACKUP%"',
      'robocopy "' + rootDir + '" "%BACKUP%" /E /XD data /XF node.exe >nul',
      'robocopy "' + staging + '" "' + rootDir + '" /E /XD data /XF node.exe >nul',
      'if errorlevel 8 robocopy "%BACKUP%" "' + rootDir + '" /E /XD data /XF node.exe >nul',
      'start "" "' + path.join(rootDir, 'START.bat') + '"',
      'del /q "' + script + '" >nul 2>nul'
    ].join('\r\n');
  } else {
    body = [
      '#!/bin/sh',
      'while kill -0 ' + pid + ' 2>/dev/null; do sleep 1; done',
      'BACKUP="' + path.join(dataDir, 'updates', 'backup-before-update') + '"',
      'rm -rf "$BACKUP" && mkdir -p "$BACKUP"',
      '(cd "' + rootDir + '" && tar cf - --exclude=data --exclude=node.exe .) | (cd "$BACKUP" && tar xf -)',
      'if ! cp -r "' + staging + '/." "' + rootDir + '/"; then cp -r "$BACKUP/." "' + rootDir + '/"; fi',
      'cd "' + rootDir + '" && nohup node app/server.js >> data/server.log 2>&1 &',
      'rm -f "' + script + '"'
    ].join('\n');
  }
  fs.writeFileSync(script, body, 'utf8');
  if (!isWin) fs.chmodSync(script, 0o755);
  const child = isWin
    ? spawn('cmd.exe', ['/c', 'start', '', '/min', script], { detached: true, stdio: 'ignore', windowsHide: true })
    : spawn('/bin/sh', [script], { detached: true, stdio: 'ignore' });
  child.unref();
  return script;
}
module.exports = { currentVersion, cmpVersion, check, stage, startUpdater, safeRel, VERSION_URLS };
