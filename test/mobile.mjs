// Mobile 390 journey + motion frames + hostile xlsx fixture. usage: node test/mobile.mjs
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mb-')); const PORT = 4400 + Math.floor(Math.random() * 90);
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT, DB_PATH: path.join(dir, 's.db') }, stdio: 'ignore' });
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9356', '--window-size=390,844', `--user-data-dir=${dir}/c`, 'about:blank'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 4500));
const B = `http://localhost:${PORT}`; const sleep = ms => new Promise(r => setTimeout(r, ms));
const tabs = await (await fetch('http://localhost:9356/json')).json(); const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (pend[m.id]) pend[m.id](m); };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async js => (await cdp('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })).result?.result?.value;
fs.mkdirSync('shots', { recursive: true }); fs.rmSync('shots/frames', { recursive: true, force: true }); fs.mkdirSync('shots/frames');
const png = async n => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`shots/${n}.png`, Buffer.from(r.result.data, 'base64')); };
let ok = 0; const chk = (n, c) => { console.log(c ? 'ok' : 'FAIL', n); if (c) ok++; else process.exitCode = 1; };
// hostile fixture via API
const site = await (await fetch(B + '/api/site')).json(); const mani = site.services.find(s => s.name === 'مانيكير');
const hostile = ['=HYPERLINK("http://evil.test","x")', '+1+1', '@SUM(1,1)', '-2+3', '0', '=cmd|\' /C calc\'!A0'];
for (let i = 0; i < hostile.length; i++) {
  const r = await fetch(B + '/api/request', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ serviceIds: [mani.id], areaId: site.areas[0].id, day: site.days[3 + (i >> 1)].day, win: ['am', 'noon', 'pm'][i % 3], name: hostile[i], phone: i === 0 ? '٠١٠١٢٣٤٥٦٧٨' : '0101000000' + i, address: 'شارع ' + hostile[i] + ' عمارة ٥' }) });
  if (r.status !== 201) console.log('hostile reject', i, r.status, await r.text());
}
await cdp('Page.enable'); await cdp('Runtime.enable');
await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
let n = 0, rec = true; const fr = async () => { const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 72 }); if (!r.result) { console.log(JSON.stringify(r).slice(0,300)); process.exit(1) } fs.writeFileSync(`shots/frames/f${String(n++).padStart(4, '0')}.jpg`, Buffer.from(r.result.data, 'base64')); }; const ssl = async ms => { const t = Date.now(); while (Date.now() - t < ms) await fr(); };
await cdp('Page.navigate', { url: B }); await sleep(1800); await png('m-hero');
for (let y = 0; y < 700; y += 60) { await ev(`window.scrollTo(0,${y})`); await ssl(70); }
const rows = i => ev(`document.querySelectorAll('.row')[${i}].click()`);
await ev(`document.querySelector('#ritual').scrollIntoView()`); await ssl(500);
await rows(0); await ssl(300); await ev(`document.querySelector('[data-c="بشرة"]').click()`); await ssl(300); await rows(0); await ssl(300);
await ev(`const a=document.querySelector('#area');a.value=a.options[2].value;a.dispatchEvent(new Event('change'))`); await ssl(900);
await ev(`document.querySelector('#picked').scrollIntoView({block:'center'})`); await ssl(400); await png('m-builder');
await ev(`document.querySelector('#when').scrollIntoView()`); await ssl(600);
await ev(`document.querySelector('#f-name').value='منى أحمد';document.querySelector('#f-phone').value='01099887766';document.querySelector('#f-addr').value='التجمع الخامس، شارع التسعين، عمارة ٥'`);
await ev(`document.querySelectorAll('.day')[4].click()`); await ssl(300); await ev(`document.querySelector('.win[data-w="noon"]').click()`); await ssl(400); await png('m-form');
await ev(`document.querySelector('#go').click()`); await ssl(1300); await ev(`document.querySelector('#done').scrollIntoView({block:'center'})`); await ssl(500); await png('m-done');
const done = await ev(`document.querySelector('#done').innerText`); chk('mobile confirmation shows ref + not confirmed', /LM-[0-9A-F]{6}/.test(done) && done.includes('مش حجز مؤكد'));
rec = false; await sleep(300);
chk('no overflow at 390', await ev(`document.documentElement.scrollWidth<=390`));
await cdp('Page.navigate', { url: B + '/admin' }); await sleep(900);
const APW = 'T' + Math.random().toString(36).slice(2, 12);
await ev(`document.querySelector('#pw').value=${JSON.stringify(APW)};document.querySelector('#f').requestSubmit()`); await sleep(1400);
await png('m-admin');
const cards = await ev(`document.querySelectorAll('.card').length`); chk('admin lists 6 requests', cards === 6); console.log('cards', cards, 'sw', await ev('document.documentElement.scrollWidth'));
await ev(`const s=document.querySelector('[data-s]');s.value='contacted';s.dispatchEvent(new Event('change'))`); await sleep(800); await png('m-admin-status');
await ev(`document.querySelector('[data-t="cfg"]').click()`); await sleep(700); await png('m-admin-cfg');
chk('admin no overflow at 390', await ev(`document.documentElement.scrollWidth<=390`));
// xlsx via API session
const lg = await fetch(B + '/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: APW }) });
const ck = lg.headers.get('set-cookie').split(';')[0];
const x = await fetch(B + '/api/admin/requests.xlsx', { headers: { cookie: ck } }); fs.writeFileSync('shots/lamsa-requests.xlsx', Buffer.from(await x.arrayBuffer()));
console.log('frames', n, fs.readdirSync('shots/frames').length); console.log(ok, 'mobile checks passed'); chrome.kill(); srv.kill(); process.exit(process.exitCode || 0);
