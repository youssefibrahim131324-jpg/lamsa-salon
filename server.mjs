import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { buildXlsx } from './xlsx.mjs';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3200);
const DB_PATH = process.env.DB_PATH || path.join(__dir, 'data', 'lamsa.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
db.exec(`
CREATE TABLE IF NOT EXISTS services(id INTEGER PRIMARY KEY, cat TEXT, name TEXT, blurb TEXT, minutes INT, price INT, active INT DEFAULT 1, sort INT);
CREATE TABLE IF NOT EXISTS areas(id INTEGER PRIMARY KEY, name TEXT, fee INT, active INT DEFAULT 1);
CREATE TABLE IF NOT EXISTS requests(id INTEGER PRIMARY KEY, ref TEXT UNIQUE, name TEXT, phone TEXT, area_id INT REFERENCES areas(id), address TEXT, day TEXT, win TEXT, notes TEXT, status TEXT, subtotal INT, discount INT, fee INT, total INT, minutes INT, created_at TEXT, updated_at TEXT);
CREATE TABLE IF NOT EXISTS request_items(id INTEGER PRIMARY KEY, request_id INT REFERENCES requests(id), service_id INT, name TEXT, price INT, minutes INT);
CREATE TABLE IF NOT EXISTS req_notes(id INTEGER PRIMARY KEY, request_id INT REFERENCES requests(id), body TEXT, created_at TEXT);
CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, expires INT);
`);
const now = () => new Date().toISOString();
const setting = (k) => db.prepare('SELECT v FROM settings WHERE k=?').get(k)?.v;
const putSetting = (k, v) => db.prepare('INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').run(k, v);
const hashPw = (pw, salt = crypto.randomBytes(16).toString('hex')) => salt + ':' + crypto.scryptSync(pw, salt, 32).toString('hex');
const checkPw = (pw, stored) => { const [s, h] = stored.split(':'); const c = hashPw(pw, s).split(':')[1]; return crypto.timingSafeEqual(Buffer.from(c), Buffer.from(h)); };

// Time windows. A request must fit inside its window. Demo assumptions, owner-editable only for capacity.
export const WINDOWS = [
  { id: 'am', label: 'صباحًا', range: '١٠ – ١', minutes: 180 },
  { id: 'noon', label: 'بعد الظهر', range: '١ – ٤', minutes: 180 },
  { id: 'pm', label: 'مساءً', range: '٤ – ٨', minutes: 240 },
];
// Bundle discount, whole percent of the services subtotal. Demo rule.
export const bundlePct = (n) => (n >= 3 ? 10 : n === 2 ? 5 : 0);
export function price(items, fee) {
  const subtotal = items.reduce((a, i) => a + i.price, 0);
  const discount = Math.round(subtotal * bundlePct(items.length) / 100);
  return { subtotal, discount, fee, total: subtotal - discount + fee, minutes: items.reduce((a, i) => a + i.minutes, 0) };
}

if (!db.prepare('SELECT count(*) c FROM services').get().c) {
  const s = db.prepare('INSERT INTO services(cat,name,blurb,minutes,price,sort) VALUES(?,?,?,?,?,?)');
  let n = 0;
  [['شعر', 'سشوار ومكواة', 'تسريحة ناعمة تثبت على اليوم كله', 60, 350],
   ['شعر', 'بروتين للشعر', 'جلسة تنعيم وتغذية للشعر المتعب', 150, 1400],
   ['شعر', 'قص وتصفيف', 'قصّة على شكل وشك وطبيعة شعرك', 75, 450],
   ['بشرة', 'تنظيف بشرة عميق', 'تنظيف وتقشير وماسك حسب نوع بشرتك', 70, 600],
   ['بشرة', 'ماسك الترطيب', 'ترطيب هادي وإضاءة للبشرة الجافة', 40, 300],
   ['بشرة', 'جلسة جواشا للوجه', 'مساج للوجه والرقبة لتخفيف الشد', 35, 280],
   ['استرخاء', 'مساج الظهر والرقبة', 'مساج بالزيوت لفك شد الكتفين', 45, 500],
   ['استرخاء', 'مساج كامل الجسم', 'ساعة كاملة من الهدوء بزيت دافئ', 60, 800],
   ['استرخاء', 'سبا القدم', 'نقع وتقشير ومساج للقدمين', 45, 350],
   ['أظافر', 'مانيكير', 'تشذيب وترطيب وطلاء من اختيارك', 45, 220],
   ['أظافر', 'باديكير', 'عناية كاملة بالقدم والأظافر', 60, 300],
   ['أظافر', 'مانيكير + باديكير', 'الاتنين في زيارة واحدة', 100, 480]].forEach(r => s.run(r[0], r[1], r[2], r[3], r[4], n++));
  const a = db.prepare('INSERT INTO areas(name,fee) VALUES(?,?)');
  [['مدينة نصر', 60], ['مصر الجديدة', 60], ['المعادي', 70], ['التجمع الخامس', 90], ['الشيخ زايد', 100], ['الزمالك', 70]].forEach(r => a.run(r[0], r[1]));
}
if (setting('demo') === undefined) putSetting('demo', '1');
const SAMPLE = process.env.SAMPLE_LOAD !== '0';
if (setting('teams') === undefined) putSetting('teams', SAMPLE ? '4' : '2');
if (!setting('admin_hash') && process.env.ADMIN_PASSWORD) putSetting('admin_hash', hashPw(process.env.ADMIN_PASSWORD));

const STATUSES = ['new', 'contacted', 'scheduled', 'done', 'declined', 'cancelled'];
const HOLDING = ['new', 'contacted', 'scheduled'];
const tx = (fn) => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } };
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const teams = () => Math.max(1, Math.min(10, parseInt(setting('teams')) || 2));
// Sample occupancy (sample site only): a fixed pattern so the availability map looks like a real, busy salon. Real requests add on top.
const sampleLoad = (day, win) => { if (!SAMPLE || setting('demo') !== '1') return 0; let h = 0; for (const ch of day + win) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const dow = new Date(day + 'T00:00:00Z').getUTCDay(); const wk = (dow === 5 || dow === 6) ? 1 : 0; const r = (h % 7); const base = r < 2 ? 0 : r < 4 ? 1 : r < 6 ? 2 : 3; return Math.min(teams(), base + wk + (win === 'pm' ? 1 : 0) - (win === 'am' ? 1 : 0) + (wk && r > 4 ? 1 : 0)); };
const held = (day, win) => db.prepare(`SELECT count(*) c FROM requests WHERE day=? AND win=? AND status IN ('new','contacted','scheduled')`).get(day, win).c + Math.max(0, sampleLoad(day, win));
const fmtDay = (d) => d.toISOString().slice(0, 10);

function days() {
  const out = []; const cairo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()); const base = new Date(cairo + 'T00:00:00Z');
  for (let i = 1; i <= 10; i++) {
    const d = new Date(base); d.setUTCDate(d.getUTCDate() + i); const day = fmtDay(d);
    out.push({ day, dow: d.getUTCDay(), wins: WINDOWS.map(w => ({ id: w.id, left: Math.max(teams() - held(day, w.id), 0) })) });
  }
  return out;
}
function siteData() {
  return {
    demo: setting('demo') === '1', windows: WINDOWS,
    services: db.prepare('SELECT id,cat,name,blurb,minutes,price FROM services WHERE active=1 ORDER BY sort').all(),
    areas: db.prepare('SELECT id,name,fee FROM areas WHERE active=1 ORDER BY name').all(),
    days: days(), bundle: [[2, bundlePct(2)], [3, bundlePct(3)]],
  };
}
function resolve(b) {
  const ids = [...new Set((Array.isArray(b.serviceIds) ? b.serviceIds : []).map(Number).filter(Number.isInteger))].slice(0, 8);
  if (!ids.length) throw new HttpError(400, 'اختاري خدمة واحدة على الأقل');
  const items = ids.map(id => db.prepare('SELECT id,name,price,minutes FROM services WHERE id=? AND active=1').get(id));
  if (items.some(x => !x)) throw new HttpError(400, 'فيه خدمة مش متاحة');
  const area = db.prepare('SELECT * FROM areas WHERE id=? AND active=1').get(Number(b.areaId));
  if (!area) throw new HttpError(400, 'اختاري المنطقة');
  return { items, area, ...price(items, area.fee) };
}

const clean = (s, n = 200) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const toLatin = (s) => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const phoneOk = (p) => /^(\+?20|0)?1[0125]\d{8}$/.test(p.replace(/[\s-]/g, ''));
const refCode = () => 'LM-' + crypto.randomBytes(3).toString('hex').toUpperCase();

function createRequest(b) {
  const name = clean(b.name, 80), phone = toLatin(clean(b.phone, 20)), address = clean(b.address, 200);
  if (name.length < 3) throw new HttpError(400, 'اكتبي الاسم');
  if (!phoneOk(phone)) throw new HttpError(400, 'رقم الموبايل غير صحيح');
  if (address.length < 6) throw new HttpError(400, 'اكتبي العنوان بالتفصيل');
  const day = clean(b.day, 10), win = WINDOWS.find(w => w.id === b.win);
  if (!win) throw new HttpError(400, 'اختاري الفترة');
  if (!days().some(d => d.day === day)) throw new HttpError(400, 'اليوم ده خارج الأيام المتاحة للطلب');
  return tx(() => {
    const r = resolve(b);
    if (r.minutes > win.minutes) throw new HttpError(400, `مدة الخدمات ${r.minutes} دقيقة أطول من فترة ${win.label} (${win.minutes} دقيقة). اختاري فترة أطول أو قلّلي الخدمات`);
    if (held(day, win.id) >= teams()) throw new HttpError(409, 'الفترة دي اتملت، اختاري فترة تانية');
    const dup = db.prepare(`SELECT ref FROM requests WHERE phone=? AND day=? AND win=? AND status IN ('new','contacted','scheduled')`).get(phone, day, win.id);
    if (dup) throw new HttpError(409, `فيه طلب لنفس الفترة برقم ${dup.ref}`);
    const ref = refCode();
    const info = db.prepare(`INSERT INTO requests(ref,name,phone,area_id,address,day,win,notes,status,subtotal,discount,fee,total,minutes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,'new',?,?,?,?,?,?,?)`)
      .run(ref, name, phone, r.area.id, address, day, win.id, clean(b.notes, 400), r.subtotal, r.discount, r.fee, r.total, r.minutes, now(), now());
    const ins = db.prepare('INSERT INTO request_items(request_id,service_id,name,price,minutes) VALUES(?,?,?,?,?)');
    r.items.forEach(i => ins.run(info.lastInsertRowid, i.id, i.name, i.price, i.minutes));
    return { ref, status: 'new', subtotal: r.subtotal, discount: r.discount, fee: r.fee, total: r.total, minutes: r.minutes, day, win: win.id };
  });
}
function setStatus(id, status) {
  if (!STATUSES.includes(status)) throw new HttpError(400, 'حالة غير معروفة');
  return tx(() => {
    const a = db.prepare('SELECT * FROM requests WHERE id=?').get(id);
    if (!a) throw new HttpError(404, 'الطلب غير موجود');
    if (['done', 'declined', 'cancelled'].includes(a.status) && status !== a.status) {
      if (HOLDING.includes(status) && held(a.day, a.win) >= teams()) throw new HttpError(409, 'الفترة اتملت، مينفعش يرجع الطلب');
    }
    db.prepare('UPDATE requests SET status=?, updated_at=? WHERE id=?').run(status, now(), id);
    return db.prepare('SELECT * FROM requests WHERE id=?').get(id);
  });
}

const rateMap = new Map();
function limited(key, max, windowMs) { const t = Date.now(); const arr = (rateMap.get(key) || []).filter(x => t - x < windowMs); arr.push(t); rateMap.set(key, arr); return arr.length > max; }
function authed(req) {
  const m = /(?:^|;\s*)sid=([a-f0-9]{48})/.exec(req.headers.cookie || ''); if (!m) return false;
  const s = db.prepare('SELECT expires FROM sessions WHERE token=?').get(m[1]); return !!s && s.expires > Date.now();
}
const readBody = (req) => new Promise((res, rej) => { let d = ''; req.on('data', c => { d += c; if (d.length > 50_000) { rej(new HttpError(413, 'too large')); req.destroy(); } }); req.on('end', () => { try { res(d ? JSON.parse(d) : {}); } catch { rej(new HttpError(400, 'bad json')); } }); });
const send = (res, code, obj, headers = {}) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers }); res.end(JSON.stringify(obj)); };
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.ttf': 'font/ttf' };
const SL = { new: 'جديد', contacted: 'تم التواصل', scheduled: 'ميعاد متفق عليه', done: 'اتنفذ', declined: 'اعتذرنا', cancelled: 'ملغي' };

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x'); const p = url.pathname;
    if (p.startsWith('/api/')) {
      const ip = req.socket.remoteAddress;
      if (p === '/api/site' && req.method === 'GET') return send(res, 200, siteData());
      if (p === '/api/quote' && req.method === 'POST') { const r = resolve(await readBody(req)); return send(res, 200, { subtotal: r.subtotal, discount: r.discount, fee: r.fee, total: r.total, minutes: r.minutes, pct: bundlePct(r.items.length) }); }
      if (p === '/api/request' && req.method === 'POST') {
        if (limited('rq' + ip, 20, 3600_000)) throw new HttpError(429, 'محاولات كتير، جرّبي بعد شوية');
        return send(res, 201, createRequest(await readBody(req)));
      }
      if (p === '/api/track' && req.method === 'GET') {
        const a = db.prepare(`SELECT r.ref,r.status,r.day,r.win,r.total,r.minutes FROM requests r WHERE r.ref=? AND r.phone=?`).get(clean(url.searchParams.get('ref'), 12).toUpperCase(), toLatin(clean(url.searchParams.get('phone'), 20)));
        if (!a) throw new HttpError(404, 'مفيش طلب بالبيانات دي');
        return send(res, 200, { ...a, statusLabel: SL[a.status] });
      }
      if (p === '/api/admin/status' && req.method === 'GET') return send(res, 200, { needsSetup: !setting('admin_hash'), authed: authed(req) });
      if (p === '/api/admin/setup' && req.method === 'POST') {
        const pw = String((await readBody(req)).password || ''); if (pw.length < 8) throw new HttpError(400, 'كلمة السر ٨ حروف على الأقل');
        return tx(() => { if (setting('admin_hash')) throw new HttpError(409, 'تم الإعداد بالفعل'); putSetting('admin_hash', hashPw(pw)); return send(res, 201, { ok: true }); });
      }
      if (p === '/api/admin/login' && req.method === 'POST') {
        if (!setting('admin_hash')) throw new HttpError(409, 'لازم الإعداد الأول');
        if (limited('login' + ip, 8, 600_000)) throw new HttpError(429, 'محاولات كتير');
        const b = await readBody(req);
        if (!checkPw(String(b.password || ''), setting('admin_hash'))) throw new HttpError(401, 'كلمة السر غلط');
        const tok = crypto.randomBytes(24).toString('hex');
        db.prepare('INSERT INTO sessions VALUES(?,?)').run(tok, Date.now() + 12 * 3600_000);
        return send(res, 200, { ok: true }, { 'set-cookie': `sid=${tok}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200` });
      }
      if (p.startsWith('/api/admin/')) {
        if (!authed(req)) throw new HttpError(401, 'سجّلي الدخول');
        const list = (where = '', args = []) => db.prepare(`SELECT r.*, a.name area_name FROM requests r JOIN areas a ON a.id=r.area_id ${where} ORDER BY r.day, r.id`).all(...args).map(r => ({ ...r, items: db.prepare('SELECT name,price,minutes FROM request_items WHERE request_id=?').all(r.id) }));
        if (p === '/api/admin/overview') {
          const counts = Object.fromEntries(db.prepare('SELECT status, count(*) c FROM requests GROUP BY status').all().map(r => [r.status, r.c]));
          const pipeline = db.prepare(`SELECT COALESCE(SUM(total),0) s FROM requests WHERE status IN ('new','contacted','scheduled')`).get().s;
          const done = db.prepare(`SELECT COALESCE(SUM(total),0) s FROM requests WHERE status='done'`).get().s;
          return send(res, 200, { counts, pipeline, done, teams: teams(), services: db.prepare('SELECT * FROM services ORDER BY sort').all(), areas: db.prepare('SELECT * FROM areas ORDER BY name').all(), days: days() });
        }
        if (p === '/api/admin/requests' && req.method === 'GET') {
          const st = url.searchParams.get('status'); const q = clean(url.searchParams.get('q'), 40);
          let rows = list(); if (st) rows = rows.filter(r => r.status === st);
          if (q) rows = rows.filter(r => r.name.includes(q) || r.phone.includes(q) || r.ref.includes(q.toUpperCase()));
          return send(res, 200, { requests: rows });
        }
        if (p === '/api/admin/requests.xlsx' && req.method === 'GET') {
          const W = Object.fromEntries(WINDOWS.map(w => [w.id, w.label]));
          const rows = list();
          const buf = buildXlsx([{ name: 'الطلبات', widths: [12, 20, 16, 14, 12, 12, 34, 14, 12, 12, 12, 16], rows: [['رقم الطلب', 'الاسم', 'الموبايل', 'المنطقة', 'اليوم', 'الفترة', 'الخدمات', 'إجمالي الخدمات', 'خصم', 'مصاريف الانتقال', 'الإجمالي', 'الحالة'],
            ...rows.map(r => [r.ref, r.name, r.phone, r.area_name, r.day, W[r.win], r.items.map(i => i.name).join(' + '), r.subtotal, r.discount, r.fee, r.total, SL[r.status]])] }]);
          res.writeHead(200, { 'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'content-disposition': 'attachment; filename="lamsa-requests.xlsx"', 'content-length': buf.length }); return res.end(buf);
        }
        let m;
        if ((m = /^\/api\/admin\/requests\/(\d+)\/status$/.exec(p)) && req.method === 'POST') return send(res, 200, setStatus(Number(m[1]), (await readBody(req)).status));
        if ((m = /^\/api\/admin\/requests\/(\d+)\/notes$/.exec(p))) {
          const id = Number(m[1]); if (!db.prepare('SELECT 1 FROM requests WHERE id=?').get(id)) throw new HttpError(404, 'غير موجود');
          if (req.method === 'POST') { const body = clean((await readBody(req)).body, 500); if (!body) throw new HttpError(400, 'اكتبي الملاحظة'); db.prepare('INSERT INTO req_notes(request_id,body,created_at) VALUES(?,?,?)').run(id, body, now()); }
          return send(res, 200, { notes: db.prepare('SELECT body, created_at FROM req_notes WHERE request_id=? ORDER BY id DESC').all(id) });
        }
        if ((m = /^\/api\/admin\/services\/(\d+)$/.exec(p)) && req.method === 'POST') {
          const b = await readBody(req); const pr = parseInt(b.price);
          if (!(pr >= 50 && pr <= 20000)) throw new HttpError(400, 'سعر غير صحيح');
          db.prepare('UPDATE services SET price=?, active=? WHERE id=?').run(pr, b.active ? 1 : 0, Number(m[1])); return send(res, 200, { ok: true });
        }
        if ((m = /^\/api\/admin\/areas\/(\d+)$/.exec(p)) && req.method === 'POST') {
          const b = await readBody(req); const fee = parseInt(b.fee);
          if (!(fee >= 0 && fee <= 1000)) throw new HttpError(400, 'قيمة غير صحيحة');
          db.prepare('UPDATE areas SET fee=?, active=? WHERE id=?').run(fee, b.active ? 1 : 0, Number(m[1])); return send(res, 200, { ok: true });
        }
        if (p === '/api/admin/settings' && req.method === 'POST') {
          const b = await readBody(req);
          if (b.teams !== undefined) { const t = parseInt(b.teams); if (!(t >= 1 && t <= 10)) throw new HttpError(400, 'عدد الفرق من ١ إلى ١٠'); putSetting('teams', String(t)); }
          if (b.demo !== undefined) putSetting('demo', b.demo ? '1' : '0');
          return send(res, 200, { demo: setting('demo') === '1', teams: teams() });
        }
        if (p === '/api/admin/logout') { db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now()); return send(res, 200, { ok: true }, { 'set-cookie': 'sid=; Max-Age=0; Path=/' }); }
        throw new HttpError(404, 'not found');
      }
      throw new HttpError(404, 'not found');
    }
    const f = p === '/' ? '/index.html' : p === '/admin' ? '/admin.html' : p;
    const full = path.normalize(path.join(__dir, 'public', f));
    if (!full.startsWith(path.join(__dir, 'public')) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'content-type': MIME[path.extname(full)] || 'application/octet-stream', 'x-content-type-options': 'nosniff', 'cache-control': 'public, max-age=300' });
    fs.createReadStream(full).pipe(res);
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.code, { error: e.message });
    console.error(e); send(res, 500, { error: 'خطأ في السيرفر' });
  }
});
if (process.env.NO_LISTEN !== '1') server.listen(PORT, process.env.HOST || '127.0.0.1', () => console.log('لمسة on http://localhost:' + PORT));
