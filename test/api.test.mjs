import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { readXlsx } from '../xlsx.mjs';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lamsa-'));
const PORT = 4100 + Math.floor(Math.random() * 90);
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT, SAMPLE_LOAD: '0', DB_PATH: path.join(dir, 't.db') }, stdio: 'inherit' });
await new Promise(r => setTimeout(r, 1500));
const B = `http://localhost:${PORT}`; let pass = 0, cookie = '';
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'content-type': 'application/json', cookie }, body: b ? JSON.stringify(b) : undefined }); let j = null; const ct = r.headers.get('content-type') || ''; if (ct.includes('json')) j = await r.json(); return { s: r.status, j, r }; };
const t = async (n, f) => { try { await f(); pass++; console.log('ok', n); } catch (e) { console.log('FAIL', n, e.message); process.exitCode = 1; } };
const site = (await call('GET', '/api/site')).j;
const svc = (name) => site.services.find(s => s.name === name);
const area = site.areas[0];
const phone = (i) => '010' + String(10000000 + i);
const rq = (o = {}) => ({ serviceIds: [svc('مانيكير').id], areaId: area.id, day: site.days[2].day, win: 'noon', name: 'منى أحمد', phone: phone(1), address: 'شارع التسعين، عمارة ٥', ...o });

await t('site: services, areas, 3 windows, 10 days, demo flag on', () => { assert.equal(site.services.length, 12); assert.ok(site.areas.length >= 5); assert.equal(site.windows.length, 3); assert.equal(site.days.length, 10); assert.equal(site.demo, true); });
await t('first day is tomorrow in Cairo time', () => { const cairo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()); const tm = new Date(cairo + 'T00:00:00Z'); tm.setUTCDate(tm.getUTCDate() + 1); assert.equal(site.days[0].day, tm.toISOString().slice(0, 10)); });
await t('quote math: 1 service no discount; 2 = 5%; 3 = 10%, rounded to whole EGP', async () => {
  const a = svc('مانيكير'), b = svc('باديكير'), c = svc('قص وتصفيف');
  let q = (await call('POST', '/api/quote', { serviceIds: [a.id], areaId: area.id })).j; assert.equal(q.total, a.price + area.fee); assert.equal(q.discount, 0);
  q = (await call('POST', '/api/quote', { serviceIds: [a.id, b.id], areaId: area.id })).j; assert.equal(q.discount, Math.round((a.price + b.price) * 0.05)); assert.equal(q.total, a.price + b.price - q.discount + area.fee);
  q = (await call('POST', '/api/quote', { serviceIds: [a.id, b.id, c.id], areaId: area.id })).j; assert.equal(q.discount, Math.round((a.price + b.price + c.price) * 0.10)); assert.equal(q.minutes, a.minutes + b.minutes + c.minutes);
  assert.equal(Number.isInteger(q.total), true);
});
await t('quote ignores client prices and duplicate ids', async () => { const a = svc('مانيكير'); const q = (await call('POST', '/api/quote', { serviceIds: [a.id, a.id], price: 1, total: 1, areaId: area.id })).j; assert.equal(q.subtotal, a.price); });
await t('validation: no service, no area, bad phone, short address, bad day/window', async () => {
  assert.equal((await call('POST', '/api/request', rq({ serviceIds: [] }))).s, 400);
  assert.equal((await call('POST', '/api/request', rq({ areaId: 999 }))).s, 400);
  assert.equal((await call('POST', '/api/request', rq({ phone: '123' }))).s, 400);
  assert.equal((await call('POST', '/api/request', rq({ address: 'x' }))).s, 400);
  assert.equal((await call('POST', '/api/request', rq({ day: '2020-01-01' }))).s, 400);
  assert.equal((await call('POST', '/api/request', rq({ win: 'night' }))).s, 400);
});
await t('duration must fit the window (180 min window rejects long ritual, 240 pm fits)', async () => {
  const ids = [svc('بروتين للشعر').id, svc('مساج كامل الجسم').id]; // 150+60=210
  const r1 = await call('POST', '/api/request', rq({ serviceIds: ids, win: 'am' })); assert.equal(r1.s, 400); assert.ok(r1.j.error.includes('210'));
  const r2 = await call('POST', '/api/request', rq({ serviceIds: ids, win: 'pm', phone: phone(2), day: site.days[3].day })); assert.equal(r2.s, 201); assert.equal(r2.j.minutes, 210);
});
let first;
await t('valid request stored with server-computed total, status new; arabic digits in phone accepted', async () => {
  const r = await call('POST', '/api/request', rq({ phone: '٠١٠٠٠٠٠٠٠٠١', total: 1 })); assert.equal(r.s, 201); first = r.j;
  assert.equal(first.total, svc('مانيكير').price + area.fee); assert.match(first.ref, /^LM-[0-9A-F]{6}$/);
});
await t('same phone + same slot duplicate blocked', async () => { assert.equal((await call('POST', '/api/request', rq({ phone: '01000000001' }))).s, 409); });
await t('track needs matching ref and phone', async () => {
  assert.equal((await call('GET', `/api/track?ref=${first.ref}&phone=01000000001`)).j.status, 'new');
  assert.equal((await call('GET', `/api/track?ref=${first.ref}&phone=01000000009`)).s, 404);
});
await t('slot capacity under concurrency: teams=2, 6 parallel -> exactly 2 accepted', async () => {
  const day = site.days[5].day;
  const res = await Promise.all([0, 1, 2, 3, 4, 5].map(i => call('POST', '/api/request', rq({ day, win: 'am', phone: phone(50 + i), name: 'عميلة ' + i }))));
  assert.equal(res.filter(r => r.s === 201).length, 2); assert.equal(res.filter(r => r.s === 409).length, 4);
  const s2 = (await call('GET', '/api/site')).j; assert.equal(s2.days[5].wins.find(w => w.id === 'am').left, 0);
});
await t('admin routes need login', async () => { assert.equal((await call('GET', '/api/admin/requests')).s, 401); assert.equal((await call('GET', '/api/admin/requests.xlsx')).s, 401); });
const APW = 'T' + Math.random().toString(36).slice(2, 12);
await t('first run: login refused until setup; weak password refused; setup once; no default password', async () => {
  assert.equal((await call('GET', '/api/admin/status')).j.needsSetup, true);
  assert.equal((await call('POST', '/api/admin/login', { password: 'admin' })).s, 409);
  assert.equal((await call('POST', '/api/admin/setup', { password: 'short' })).s, 400);
  assert.equal((await call('POST', '/api/admin/setup', { password: APW })).s, 201);
  assert.equal((await call('POST', '/api/admin/setup', { password: APW + 'x' })).s, 409);
  assert.equal((await call('POST', '/api/admin/login', { password: 'wrong-password' })).s, 401);
});
await t('login sets httpOnly cookie', async () => { const r = await call('POST', '/api/admin/login', { password: APW }); assert.equal(r.s, 200); const c = r.r.headers.get('set-cookie'); assert.ok(c.includes('HttpOnly')); cookie = c.split(';')[0]; });
let id;
await t('admin lists and searches', async () => { const l = (await call('GET', '/api/admin/requests?q=' + encodeURIComponent('منى'))).j.requests; assert.ok(l.length >= 2); id = l.find(r => r.ref === first.ref).id; assert.ok(l[0].items.length >= 1); });
await t('status flow and note', async () => {
  assert.equal((await call('POST', `/api/admin/requests/${id}/status`, { status: 'scheduled' })).j.status, 'scheduled');
  assert.equal((await call('POST', `/api/admin/requests/${id}/status`, { status: 'bogus' })).s, 400);
  const n = (await call('POST', `/api/admin/requests/${id}/notes`, { body: 'اتفقنا ٣ العصر' })).j.notes; assert.equal(n.length, 1);
});
await t('declined request frees the slot; reopening a full slot is refused', async () => {
  const day = site.days[5].day;
  const rows = (await call('GET', '/api/admin/requests')).j.requests.filter(r => r.day === day && r.win === 'am');
  assert.equal(rows.length, 2);
  await call('POST', `/api/admin/requests/${rows[0].id}/status`, { status: 'declined' });
  assert.equal((await call('POST', '/api/request', rq({ day, win: 'am', phone: phone(90), name: 'عميلة جديدة' }))).s, 201);
  const re = await call('POST', `/api/admin/requests/${rows[0].id}/status`, { status: 'new' }); assert.equal(re.s, 409);
});
await t('teams setting changes capacity; invalid refused', async () => {
  assert.equal((await call('POST', '/api/admin/settings', { teams: 0 })).s, 400);
  assert.equal((await call('POST', '/api/admin/settings', { teams: 3 })).j.teams, 3);
  const s = (await call('GET', '/api/site')).j; assert.equal(s.days[5].wins.find(w => w.id === 'am').left, 1);
});
await t('price/fee edits apply to new quotes; inactive service hidden', async () => {
  const a = svc('مانيكير');
  assert.equal((await call('POST', `/api/admin/services/${a.id}`, { price: 10, active: true })).s, 400);
  assert.equal((await call('POST', `/api/admin/services/${a.id}`, { price: 250, active: true })).s, 200);
  assert.equal((await call('POST', '/api/quote', { serviceIds: [a.id], areaId: area.id })).j.subtotal, 250);
  await call('POST', `/api/admin/services/${a.id}`, { price: 250, active: false });
  assert.equal((await call('POST', '/api/quote', { serviceIds: [a.id], areaId: area.id })).s, 400);
  assert.equal((await call('POST', `/api/admin/areas/${area.id}`, { fee: 5000, active: true })).s, 400);
});
await t('earlier request keeps its original total after price edit', async () => { const r = (await call('GET', '/api/admin/requests')).j.requests.find(x => x.ref === first.ref); assert.equal(r.total, svc('مانيكير').price + area.fee); });
await t('xlsx export is a real workbook with Arabic headers and request rows', async () => {
  const r = await call('GET', '/api/admin/requests.xlsx'); assert.equal(r.s, 200); assert.ok(r.r.headers.get('content-type').includes('spreadsheetml'));
  const buf = Buffer.from(await r.r.arrayBuffer()); assert.equal(buf.slice(0, 2).toString(), 'PK');
  const x = readXlsx(buf)['الطلبات']; assert.equal(x[0][0], 'رقم الطلب'); assert.ok(x.some(r => r[0] === first.ref)); const row = x.find(r => r[0] === first.ref); assert.equal(typeof row[10], 'number');
});
await t('hostile text is stored as text in xlsx, not formula', async () => {
  await call('POST', '/api/admin/settings', { teams: 10 });
  const r = await call('POST', '/api/request', rq({ name: '=HYPERLINK("http://x","y")', phone: phone(70), day: site.days[7].day, win: 'pm', serviceIds: [svc('قص وتصفيف').id] })); assert.equal(r.s, 201);
  const buf = Buffer.from(await (await call('GET', '/api/admin/requests.xlsx')).r.arrayBuffer());
  const x = readXlsx(buf)['الطلبات']; const row = x.find(r => String(r[1]).startsWith('=HYPERLINK')); assert.ok(row, 'name kept verbatim'); const raw = buf.toString('latin1'); assert.ok(!raw.includes('<f>')); // text cells only, no formula tags (note: deflated, so also checked via reader)
});
srv.kill(); console.log(`# pass ${pass}`);
