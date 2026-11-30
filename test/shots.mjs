// CDP screenshot/journey driver. usage: node test/shots.mjs
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-')); const PORT = 4300 + Math.floor(Math.random() * 90);
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT, DB_PATH: path.join(dir, 's.db') }, stdio: 'ignore' });
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=9355', '--window-size=1440,900', `--user-data-dir=${dir}/c`, 'about:blank'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 4500));
const tabs = await (await fetch('http://localhost:9355/json')).json(); const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; ws.onmessage = e => { const m = JSON.parse(e.data); if (pend[m.id]) pend[m.id](m); };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => (await cdp('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })).result?.result?.value;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const shot = async (name, w = 1440, h = 900) => { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }); await sleep(400); const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync('shots', { recursive: true }); fs.writeFileSync(`shots/${name}.png`, Buffer.from(r.result.data, 'base64')); };
const B = `http://localhost:${PORT}`; let ok = 0; const chk = (n, c) => { console.log(c ? 'ok' : 'FAIL', n); if (c) ok++; else process.exitCode = 1; };
const full = async (name, w, h) => { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }); await sleep(600); const H = await ev('document.documentElement.scrollHeight'); const r = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: H, scale: 1 } }); fs.writeFileSync(`shots/${name}.png`, Buffer.from(r.result.data, 'base64')); };
const scroll = (sel) => ev(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'start'})`);
const errs = []; ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.text); });
await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate', { url: B }); await sleep(1500);
chk('demo ribbon visible', await ev(`!document.querySelector('#demo').hidden`));
chk('services render with prices', await ev(`document.querySelectorAll('.row').length>=3`));
// build a ritual: hair + skin
await ev(`document.querySelector('.row').click()`); await sleep(200);
await ev(`document.querySelector('[data-c="بشرة"]').click()`); await sleep(200); await ev(`document.querySelector('.row').click()`); await sleep(200);
await ev(`document.querySelector('[data-c="استرخاء"]').click()`); await sleep(200); await ev(`document.querySelectorAll('.row')[0].click()`); await sleep(300);
chk('3 services picked shows picked list', await ev(`document.querySelectorAll('#picked div').length===3`));
await ev(`const a=document.querySelector('#area');a.value=a.options[2].value;a.dispatchEvent(new Event('change'))`); await sleep(700);
const calc = await ev(`document.querySelector('#calc').innerText`);
chk('server quote shows 10% bundle discount and total', calc.includes('خصم الباقة') && calc.includes('الإجمالي'));
await scroll('#ritual'); await sleep(300); await shot_('ritual');
async function shot_(n, w = 1440, h = 900) { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 }); await sleep(400); const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync('shots', { recursive: true }); fs.writeFileSync(`shots/${n}.png`, Buffer.from(r.result.data, 'base64')); }
// submit without day -> validation
await ev(`document.querySelector('#f-name').value='منى أحمد';document.querySelector('#f-phone').value='01012345678';document.querySelector('#f-addr').value='التجمع الخامس، شارع التسعين، عمارة ٥'`);
await ev(`document.querySelector('#go').click()`); await sleep(400);
chk('missing day/window shows validation', (await ev(`document.querySelector('#err').innerText`)).includes('اختاري اليوم'));
await ev(`document.querySelectorAll('.day')[2].click()`); await sleep(300);
chk('three windows shown, evening window selectable', await ev(`(()=>{const m=[...document.querySelectorAll('.win')];return m.length===3 && !m.find(x=>x.dataset.w==='pm').disabled})()`));
await ev(`document.querySelector('.win[data-w="pm"]').click()`); await sleep(300);
await scroll('#when'); await sleep(300); await shot_('when');
await ev(`document.querySelector('#go').click();document.querySelector('#go').click()`); await sleep(1200);
const done = await ev(`document.querySelector('#done').innerText`);
chk('confirmation shows ref and says not confirmed', /LM-[0-9A-F]{6}/.test(done) && done.includes('مش حجز مؤكد'));
const ref = (/LM-[0-9A-F]{6}/.exec(done) || [''])[0];
await shot_('done'); 
// double click created only one request
await cdp('Page.navigate', { url: B + '/admin' }); await sleep(900);
chk('admin first run shows setup (no default password)', (await ev(`document.body.innerText`)).includes('الإعداد الأول'));
const APW = 'T' + Math.random().toString(36).slice(2, 12);
await ev(`document.querySelector('#pw').value=${JSON.stringify(APW)};document.querySelector('#f').requestSubmit()`); await sleep(1300);
chk('admin lists the request', (await ev(`document.body.innerText`)).includes(ref));
chk('only one request despite double click', await ev(`document.querySelectorAll('.card').length===1`));
await shot_('admin');
await ev(`const s=document.querySelector('[data-s]');s.value='scheduled';s.dispatchEvent(new Event('change'))`); await sleep(900);
chk('status changed in UI', await ev(`document.querySelector('.chip').innerText.includes('ميعاد')`));
await ev(`document.querySelector('[data-t="cfg"]').click()`); await sleep(700); await shot_('admin-cfg');
// track page
await cdp('Page.navigate', { url: B }); await sleep(1200);
await ev(`document.querySelector('#t-ref').value=${JSON.stringify(ref)};document.querySelector('#t-phone').value='01012345678';document.querySelector('#tform').requestSubmit()`); await sleep(700);
chk('track shows scheduled status', (await ev(`document.querySelector('#tres').innerText`)).includes('ميعاد'));
await full('site-full', 1440, 900); await full('site-full-m', 390, 800);
chk('no horizontal overflow at 390', await ev(`document.documentElement.scrollWidth<=390`));
chk('no JS errors', errs.length === 0);
console.log(ok, 'UI checks passed'); chrome.kill(); srv.kill(); process.exit(process.exitCode || 0);
