// برنامج تصميم المطابخ — سيرفر محلي أوفلاين، بيفتح في المتصفح على جهاز العميل بس.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const update = require('./lib/update');

const ROOT = path.join(__dirname, '..');
const PUBLIC = path.join(__dirname, 'public');
const DATA = process.env.KITCHEN_DATA_DIR || path.join(ROOT, 'data');
const PORT = Number(process.env.KITCHEN_PORT || 8791);
fs.mkdirSync(DATA, { recursive: true });
const PROJECTS_FILE = path.join(DATA, 'projects.json');

function readProjects() {
  for (const f of [PROJECTS_FILE, PROJECTS_FILE + '.bak']) {
    try { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (Array.isArray(d)) return d; } catch (e) {}
  }
  return [];
}
function writeProjects(list) {
  // كتابة ذرية: ملف مؤقت + fsync + نسخة احتياطية من السابق قبل الاستبدال
  const tmp = PROJECTS_FILE + '.tmp';
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, JSON.stringify(list, null, 1), null, 'utf8'); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  try { if (fs.existsSync(PROJECTS_FILE)) fs.copyFileSync(PROJECTS_FILE, PROJECTS_FILE + '.bak'); } catch (e) {}
  fs.renameSync(tmp, PROJECTS_FILE);
  try { fs.copyFileSync(PROJECTS_FILE, PROJECTS_FILE + '.bak'); } catch (e) {}
}
function validDesign(d) {
  return d && typeof d === 'object' && d.walls && ['N','E','S','W'].every(k => Number(d.walls[k]) > 0)
    && Array.isArray(d.pieces) && d.pieces.every(x => x && isFinite(x.w) && isFinite(x.d) && isFinite(x.h));
}
function json(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { chunks.push(c); size += c.length; if (size > 20 * 1024 * 1024) req.destroy(); });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch (e) { reject(new Error('بيانات مش مظبوطة')); }
    });
    req.on('error', reject);
  });
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    const p = url.pathname;
    // حماية: البرنامج محلي بس
    const host = String(req.headers.host || '');
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) return json(res, 403, { error: 'البرنامج بيشتغل على الجهاز ده بس' });
    // حماية CSRF: أي POST لازم ييجي من صفحة البرنامج نفسها، مش موقع خارجي
    if (req.method === 'POST') {
      const origin = String(req.headers.origin || '');
      if (origin && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin))
        return json(res, 403, { error: 'طلب من مصدر خارجي مرفوض' });
    }

    if (p === '/api/state') return json(res, 200, { version: update.currentVersion(), projects: readProjects().length });
    if (p === '/api/projects' && req.method === 'GET') return json(res, 200, { projects: readProjects() });
    if (p === '/api/projects' && req.method === 'POST') {
      const body = await readBody(req);
      if (!body || !body.name || !validDesign(body.design)) return json(res, 400, { error: 'اسم المشروع وتصميم سليم (حوائط وقطع) لازمين' });
      const list = readProjects();
      const now = new Date().toISOString();
      let proj = body.id ? list.find(x => x.id === body.id) : null;
      if (proj) { proj.name = String(body.name); proj.client = String(body.client || ''); proj.design = body.design; proj.updatedAt = now; }
      else {
        proj = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name: String(body.name), client: String(body.client || ''), design: body.design, createdAt: now, updatedAt: now };
        list.unshift(proj);
      }
      writeProjects(list);
      return json(res, 200, { ok: true, project: { id: proj.id, name: proj.name, updatedAt: proj.updatedAt } });
    }
    if (p === '/api/projects/delete' && req.method === 'POST') {
      const body = await readBody(req);
      writeProjects(readProjects().filter(x => x.id !== body.id));
      return json(res, 200, { ok: true });
    }
    if (p === '/api/update/check' && req.method === 'POST') {
      const body = await readBody(req).catch(() => ({}));
      const r = await update.check(body && body.url ? String(body.url) : '');
      return json(res, 200, { current: r.current, latest: r.latest, available: r.available, notes: r.notes });
    }
    if (p === '/api/update/apply' && req.method === 'POST') {
      const body = await readBody(req).catch(() => ({}));
      const r = await update.check(body && body.url ? String(body.url) : '');
      if (!r.available) return json(res, 200, { ok: false, message: 'إنت على أحدث نسخة (' + r.current + ')' });
      const staged = await update.stage(r.info, DATA);
      json(res, 200, { ok: true, version: r.latest, files: staged.count, message: 'التحديث نزل وبيتطبق، البرنامج هيقفل ويفتح لوحده' });
      setTimeout(() => {
        try { update.startUpdater(ROOT, staged.staging, DATA, { pid: process.pid }); } catch (e) {}
        setTimeout(() => process.exit(0), 400);
      }, 600);
      return;
    }
    if (p.startsWith('/api/')) return json(res, 404, { error: 'مش موجود' });

    const rel = p === '/' ? 'index.html' : decodeURIComponent(p.slice(1));
    const file = path.normalize(path.join(PUBLIC, rel));
    if (!file.startsWith(PUBLIC)) return json(res, 403, { error: 'ممنوع' });
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('مش موجود'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(buf);
    });
  } catch (e) {
    json(res, 500, { error: String(e && e.message || e) });
  }
});
server.listen(PORT, '127.0.0.1', () => {
  console.log('Kitchen Design ' + update.currentVersion() + ' — http://127.0.0.1:' + PORT);
});
server.on('error', e => {
  if (e.code === 'EADDRINUSE') { console.log('البرنامج شغال أصلًا على http://127.0.0.1:' + PORT); process.exit(10); }
  console.error(e); process.exit(1);
});
