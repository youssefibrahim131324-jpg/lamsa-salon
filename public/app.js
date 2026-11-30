const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AR = (n) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const egp = (n) => AR(Number(n).toLocaleString('en-US')) + ' ج';
const PRESETS = [['ليلة هدوء', 'للتعب وشد الكتفين', ['مساج الظهر والرقبة', 'ماسك الترطيب', 'سبا القدم'], '/img/p6724463.jpg'], ['جاهزة للمناسبة', 'شعر وأظافر في زيارة واحدة', ['سشوار ومكواة', 'مانيكير + باديكير', 'ماسك الترطيب'], '/img/p5240690.jpg'], ['إشراقة سريعة', 'ساعتين تفرق في وشك', ['جلسة جواشا للوجه', 'تنظيف بشرة عميق', 'مانيكير'], '/img/p6418002.jpg']];
let D, cat, picked = new Set(), day = null, win = null, quoteSeq = 0, last = null;
const dayName = (iso) => new Intl.DateTimeFormat('ar-EG', { weekday: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
const dayNum = (iso) => new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
const toast = (m) => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 2600); };
async function api(u, b) { const r = await fetch(u, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : {}); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'حصل خطأ'); return j; }

async function load() {
  D = await api('/api/site');
  { const dm = $('#demo'); if (dm) dm.hidden = true; }
  const cats = [...new Set(D.services.map(s => s.cat))]; cat = cat && cats.includes(cat) ? cat : cats[0];
  $('#tabs').innerHTML = cats.map(c => `<button type="button" class="tab ${c == cat ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => { cat = b.dataset.c; load2(); });
  $('#area').innerHTML = `<option value="">اختاري المنطقة…</option>` + D.areas.map(a => `<option value="${a.id}">${esc(a.name)} · انتقال ${egp(a.fee)}</option>`).join('');
  $('#arealist').innerHTML = D.areas.map(a => `<li>${esc(a.name)}<span>انتقال ${egp(a.fee)}</span></li>`).join('');
  $('#area').onchange = refresh;
  renderSvc(); renderDays(); refresh();
}
function load2() { document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.c == cat)); renderSvc(); }
function renderSvc() {
  $('#svc').innerHTML = D.services.filter(s => s.cat == cat).map(s => `<div class="row ${picked.has(s.id) ? 'on' : ''}" data-s="${s.id}" role="checkbox" aria-checked="${picked.has(s.id)}" tabindex="0"><span class="ck">✓</span><div><h4>${esc(s.name)}</h4><p>${esc(s.blurb)}</p></div><div class="pr">${egp(s.price)}<small>${AR(s.minutes)} دقيقة</small></div></div>`).join('');
  document.querySelectorAll('.row').forEach(r => { const tog = () => { const id = Number(r.dataset.s); picked.has(id) ? picked.delete(id) : picked.add(id); renderSvc(); refresh(); }; r.onclick = tog; r.onkeydown = e => { if (e.key == ' ' || e.key == 'Enter') { e.preventDefault(); tog(); } }; });
}
async function refresh() {
  const items = D.services.filter(s => picked.has(s.id));
  $('#picked').innerHTML = items.length ? items.map(s => `<div><span>${esc(s.name)}</span><span>${egp(s.price)}</span></div>`).join('') : '<p class="mut">لسه ما اخترتيش حاجة.</p>';
  const mins = items.reduce((a, s) => a + s.minutes, 0);
  $('#mins').textContent = `المدة ${AR(mins)} دقيقة` + (mins ? ` (${AR(Math.floor(mins / 60))} ساعة و${AR(mins % 60)} دقيقة)` : '');
  $('#bar').style.width = Math.min(100, mins / 240 * 100) + '%';
  const areaId = $('#area').value;
  if (!items.length || !areaId) { $('#calc').innerHTML = `<div class="mut small">اختاري خدمة والمنطقة عشان نحسب لك.</div>`; last = null; syncWins(); return; }
  const seq = ++quoteSeq;
  try {
    const q = await api('/api/quote', { serviceIds: [...picked], areaId: Number(areaId) });
    if (seq !== quoteSeq) return; last = q;
    $('#calc').innerHTML = `<div><dt>الخدمات</dt><dd>${egp(q.subtotal)}</dd></div>${q.discount ? `<div style="color:#4c6a3f"><dt>خصم الباقة ${AR(q.pct)}٪</dt><dd>− ${egp(q.discount)}</dd></div>` : ''}<div><dt>الانتقال</dt><dd>${egp(q.fee)}</dd></div><div class="tot"><dt>الإجمالي</dt><dd>${egp(q.total)}</dd></div>`;
  } catch (e) { $('#calc').innerHTML = `<div class="err">${esc(e.message)}</div>`; last = null; }
  syncWins();
}
function renderDays() {
  $('#days').innerHTML = D.days.map(d => { const full = d.wins.every(w => w.left == 0); return `<button type="button" class="day ${day == d.day ? 'on' : ''} ${full ? 'full' : ''}" data-d="${d.day}" ${full ? 'disabled' : ''}>${esc(dayName(d.day))}<b>${esc(dayNum(d.day))}</b></button>`; }).join('');
  document.querySelectorAll('.day').forEach(b => b.onclick = () => { day = b.dataset.d; win = null; renderDays(); syncWins(); });
  syncWins();
}
function syncWins() {
  const dd = D.days.find(d => d.day == day); const mins = D.services.filter(s => picked.has(s.id)).reduce((a, s) => a + s.minutes, 0);
  $('#wins').innerHTML = D.windows.map(w => { const left = dd ? dd.wins.find(x => x.id == w.id).left : 0; const tooLong = mins > w.minutes; const dis = !dd || left == 0 || tooLong;
    return `<button type="button" class="win ${win == w.id ? 'on' : ''}" data-w="${w.id}" ${dis ? 'disabled' : ''}><b>${esc(w.label)}</b>${esc(w.range)}<br><small>${!dd ? 'اختاري يوم الأول' : left == 0 ? 'اتملت' : tooLong ? 'أقصر من مدة خدماتك' : AR(left) + ' مكان للطلب'}</small></button>`; }).join('');
  document.querySelectorAll('.win').forEach(b => b.onclick = () => { win = b.dataset.w; syncWins(); });
  if (win && document.querySelector(`.win[data-w="${win}"]`)?.disabled) { win = null; syncWins(); }
}
$('#form').onsubmit = async (e) => {
  e.preventDefault(); const er = $('#err'); er.hidden = true; const btn = $('#go');
  if (!picked.size) { er.hidden = false; er.textContent = 'اختاري خدمة واحدة على الأقل'; return; }
  if (!$('#area').value) { er.hidden = false; er.textContent = 'اختاري المنطقة'; return; }
  if (!day || !win) { er.hidden = false; er.textContent = 'اختاري اليوم والفترة'; return; }
  btn.disabled = true;
  try {
    const r = await api('/api/request', { serviceIds: [...picked], areaId: Number($('#area').value), day, win, name: $('#f-name').value, phone: $('#f-phone').value, address: $('#f-addr').value, notes: $('#f-notes').value });
    const W = D.windows.find(w => w.id == r.win);
    $('#form').hidden = true; const dn = $('#done'); dn.hidden = false;
    dn.innerHTML = `<svg class="okmark" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" pathLength="1"/><path d="M20 33l8 8 17-18" pathLength="1"/></svg><h3>وصل طلبك</h3><p>رقم الطلب: <span class="ref">${esc(r.ref)}</span><button type="button" class="copy" id="cp">نسخ الرقم</button></p><p class="mut">ده طلب مبدئي مش حجز مؤكد. الفريق هيتصل بيكي يأكد الميعاد.</p><dl><div><dt>اليوم</dt><dd>${esc(dayName(r.day))} ${esc(dayNum(r.day))}</dd></div><div><dt>الفترة</dt><dd>${esc(W.label)} (${esc(W.range)})</dd></div><div><dt>الخدمات</dt><dd>${egp(r.subtotal)}</dd></div>${r.discount ? `<div><dt>خصم الباقة</dt><dd>− ${egp(r.discount)}</dd></div>` : ''}<div><dt>الانتقال</dt><dd>${egp(r.fee)}</dd></div><div><dt><b>الإجمالي</b></dt><dd><b>${egp(r.total)}</b></dd></div></dl><button class="btn" id="again">طلب جديد</button>`;
    dn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#cp').onclick = () => { navigator.clipboard?.writeText(r.ref).then(() => toast('اتنسخ رقم الطلب'), () => toast(r.ref)); }; steps();
    $('#again').onclick = () => { picked.clear(); day = win = null; $('#form').hidden = false; dn.hidden = true; ['#f-name', '#f-phone', '#f-addr', '#f-notes'].forEach(s => $(s).value = ''); load(); location.hash = '#ritual'; };
  } catch (x) { er.hidden = false; er.textContent = x.message; load().catch(() => { }); } finally { btn.disabled = false; }
};
$('#tform').onsubmit = async (e) => {
  e.preventDefault();
  try { const r = await api(`/api/track?ref=${encodeURIComponent($('#t-ref').value)}&phone=${encodeURIComponent($('#t-phone').value)}`); const order = ['new', 'contacted', 'scheduled', 'done']; const names = ['وصل الطلب', 'اتصلنا بيكي', 'الميعاد اتحدد', 'تمت الجلسة']; const idx = order.indexOf(r.status);
    $('#tres').innerHTML = `<span class="tl-h">الطلب ${esc(r.ref)}: ${esc(r.statusLabel)}. ${esc(dayName(r.day))} ${esc(dayNum(r.day))}.</span>` + (idx >= 0 ? `<ol class="tl">${names.map((n, i) => `<li class="${i < idx ? 'ok' : i == idx ? 'cur' : ''}"><i></i>${n}</li>`).join('')}</ol>` : ''); }
  catch (x) { $('#tres').textContent = x.message; }
};

// ---- v2: presets, steps, dock, soonest slot, remembered details
const SK = 'lamsa-v2';
const ids = () => D.services.filter(s => picked.has(s.id));
function renderPresets() {
  const byName = Object.fromEntries(D.services.map(s => [s.name, s]));
  const list = PRESETS.filter(p => p[2].every(n => byName[n]));
  $('#presets').hidden = !list.length;
  $('#presetlist').innerHTML = list.map((p, i) => { const it = p[2].map(n => byName[n]); const sub = it.reduce((x, s) => x + s.price, 0), m = it.reduce((x, s) => x + s.minutes, 0); const pct = it.length >= 3 ? 10 : it.length == 2 ? 5 : 0; const on = it.every(s => picked.has(s.id)) && picked.size == it.length;
    return `<button type="button" class="pset ${on ? 'on' : ''}" data-p="${i}"><div class="pimg" style="background-image:url(${p[3]})"></div><h4>${esc(p[0])}</h4><span>${esc(p[1])}</span><span>${esc(p[2].join(' + '))}</span><em>${egp(Math.round(sub * (100 - pct) / 100))}<small> بعد خصم الباقة · ${AR(m)} دقيقة</small></em></button>`; }).join('');
  document.querySelectorAll('.pset').forEach(b => b.onclick = () => { const p = list[Number(b.dataset.p)]; picked.clear(); p[2].forEach(n => picked.add(byName[n].id)); cat = byName[p[2][0]].cat; load2(); renderPresets(); refresh(); toast('اخترنا لك ' + p[0]); });
}
function steps() {
  const s = [picked.size > 0, !!$('#area').value, !!(day && win), $('#f-name').value.trim() && $('#f-phone').value.trim() && $('#f-addr').value.trim()];
  const cur = s.findIndex(x => !x);
  document.querySelectorAll('#steps li').forEach((li, i) => { li.classList.toggle('ok', !!s[i]); li.classList.toggle('now', i == cur); });
  const items = ids(), tot = last ? egp(last.total) : '';
  $('#dock').hidden = !(document.body.classList.contains('past')) || $('#done').hidden === false;
  $('#dk-s').textContent = items.length ? `${AR(items.length)} خدمة${last ? ' · الإجمالي' : ''}` : 'اختاري خدمة تبدأي بيها';
  $('#dk-t').textContent = tot;
  $('#dk-b').textContent = cur < 0 ? 'ابعتي الطلب' : cur < 2 ? 'كمّلي' : cur == 2 ? 'اختاري الميعاد' : 'كمّلي بياناتك';
  $('#dk-b').dataset.go = cur < 0 ? 'send' : cur < 2 ? '#ritual' : '#when';
  return cur;
}
function soonest() {
  const mins = ids().reduce((x, s) => x + s.minutes, 0); if (!mins || !D.days) { $('#soon').hidden = true; return; }
  for (const d of D.days) for (const w of D.windows) { const l = d.wins.find(x => x.id == w.id); if (l && l.left > 0 && mins <= w.minutes) { const b = $('#soon'); b.hidden = false; b.textContent = `أقرب فترة متاحة: ${dayName(d.day)} ${dayNum(d.day)}، ${w.label} (${w.range}). اضغطي لاختيارها`; b.onclick = () => { day = d.day; win = w.id; renderDays(); syncWins(); steps(); }; return; } }
  $('#soon').hidden = true;
}
let ready = false;
function save() { if (!ready) return; try { localStorage.setItem(SK, JSON.stringify({ p: [...picked], a: $('#area').value, n: $('#f-name').value, t: $('#f-phone').value, d: $('#f-addr').value })); } catch { } }
function restore() { try { const o = JSON.parse(localStorage.getItem(SK) || 'null'); if (!o) return; (o.p || []).forEach(i => { if (D.services.some(s => s.id == i)) picked.add(i); }); if (o.a && D.areas.some(a => a.id == o.a)) $('#area').value = o.a; $('#f-name').value = o.n || ''; $('#f-phone').value = o.t || ''; $('#f-addr').value = o.d || ''; } catch { } }
const _renderSvc = renderSvc; renderSvc = function () { _renderSvc(); const cnt = {}; ids().forEach(s => cnt[s.cat] = (cnt[s.cat] || 0) + 1); document.querySelectorAll('.tab').forEach(b => { const c = cnt[b.dataset.c]; b.innerHTML = esc(b.dataset.c) + (c ? `<b>${AR(c)}</b>` : ''); }); };
const _refresh = refresh; refresh = async function () { await _refresh(); renderPresets(); soonest(); steps(); save(); };
const _syncWins = syncWins; syncWins = function () { _syncWins(); if (typeof soonest == 'function' && D) { soonest(); steps(); } };
const _load = load; load = async function () { const first = !D; await _load(); if (first) { restore(); ready = true; renderSvc(); await refresh(); } };
['#f-name', '#f-phone', '#f-addr'].forEach(s => $(s).addEventListener('input', () => { steps(); save(); }));
const past = () => document.body.classList.toggle('past', scrollY > innerHeight * .6);
addEventListener('scroll', () => { past(); if (D) steps(); }, { passive: true }); past();
$('#dk-b').onclick = () => { const g = $('#dk-b').dataset.go; if (g == 'send') $('#form').requestSubmit(); else document.querySelector(g).scrollIntoView({ behavior: 'smooth' }); };
load();

// ---- v5: categories + tilt
document.querySelectorAll('.cat').forEach(b => b.querySelectorAll('svg *').forEach(p => p.setAttribute('pathLength', '1')));
document.querySelectorAll('.cat').forEach(b => b.onclick = () => { if (D) { cat = b.dataset.cat; load2(); } document.querySelector('#ritual').scrollIntoView({ behavior: 'smooth' }); });
(() => { const art = document.querySelector('.h2-art'); if (!art || matchMedia('(pointer:coarse)').matches) return; document.querySelector('.hero2').addEventListener('mousemove', e => { const r = innerWidth, x = (e.clientX / r - .5), y = (e.clientY / innerHeight - .5); art.style.transform = `perspective(1200px) rotateY(${(-x * 6).toFixed(2)}deg) rotateX(${(y * 4).toFixed(2)}deg)`; }); })();
// ---- v4: motion
(() => {
  const h1 = document.querySelector('.hero2 h1'); let k = 0; if (!h1) return;
  h1.innerHTML = h1.innerHTML.split(/(<[^>]+>)/).map(t => t.startsWith('<') ? t : (/^\s/.test(t) ? ' ' : '') + t.trim().split(' ').filter(Boolean).map(w => `<span class="w" style="animation-delay:${(k++ * .12 + .1).toFixed(2)}s">${w}</span>`).join(' ') + (/\s$/.test(t) ? ' ' : '')).join('');
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-rv');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.rv, .sec-head, .cat, .how li, .areas li, details, .gallery figure, .builder').forEach(el => { el.classList.add('rv'); io.observe(el); });
  window.__revealAll = () => document.querySelectorAll('.rv').forEach(e => e.classList.add('in'));
  const cnt = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; cnt.unobserve(e.target); const n = Number(e.target.dataset.n); const t0 = performance.now(); const f = t => { const p = Math.min(1, (t - t0) / 1400); e.target.textContent = AR(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); }; rm ? e.target.textContent = AR(n) : requestAnimationFrame(f); }), { threshold: .6 });
  document.querySelectorAll('[data-n]').forEach(el => cnt.observe(el));
  const par = [...document.querySelectorAll('[data-par]')];
  if (!rm) { let tk = false; addEventListener('scroll', () => { if (tk) return; tk = true; requestAnimationFrame(() => { tk = false; par.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (el.classList.contains('giant')) { el.style.transform = `translateX(50%) translateY(${(-r.top * .1).toFixed(1)}px)`; return; } if (r.bottom < -200 || r.top > innerHeight + 200) return; el.style.transform = `translateY(${(r.top * Number(el.dataset.par)).toFixed(1)}px)`; }); }); }, { passive: true }); }
})();
// ---- v6: icons, ticket meter, petals, cursor, magnetic
const ICO = { 'شعر': '<path d="M12 3c-4 0-6 3-6 7 0 4 1 6 1 10M12 3c4 0 6 3 6 7 0 4-1 6-1 10M9 11c2 1 4 1 6 0"/>', 'بشرة': '<circle cx="12" cy="13" r="7"/><path d="M9.5 12.5q1 1 2 0M13 12.5q1 1 2 0M10 16q2 1.5 4 0M18 3c1 2 1.5 3 0 4-1.500-1-1-2 0-4z"/>', 'استرخاء': '<ellipse cx="12" cy="19" rx="8" ry="2.5"/><ellipse cx="12" cy="14.5" rx="5.5" ry="2"/><path d="M12 3c-2 3-2.500 5 0 6.500 2.500-1.500 2-3.500 0-6.500z"/>', 'أظافر': '<rect x="8" y="11" width="8" height="10" rx="2"/><rect x="10" y="6" width="4" height="5" rx="1"/><path d="M12 6V3"/>' };
const WI = { am: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 6v3M5 10l2 2M19 10l-2 2"/>', noon: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.500 5.500l1.500 1.500M17 17l1.500 1.500M5.500 18.500L7 17M17 7l1.500-1.500"/>', pm: '<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>' };
const CC = { 'شعر': '#b4553f', 'بشرة': '#e0a58f', 'استرخاء': '#7d8d6d', 'أظافر': '#d9a24f' };
const _rs2 = renderSvc; renderSvc = function () { _rs2(); document.querySelectorAll('.row h4').forEach(h => h.insertAdjacentHTML('afterbegin', `<span class="ico"><svg viewBox="0 0 24 24">${ICO[cat] || ''}</svg></span>`)); };
const _rf2 = refresh; refresh = async function () { await _rf2(); let m = document.querySelector('.meter .segs'); if (!m) { document.querySelector('#bar').style.display = 'none'; document.querySelector('.meter').insertAdjacentHTML('beforeend', '<div class="segs"></div>'); m = document.querySelector('.meter .segs'); } const it = D.services.filter(s => picked.has(s.id)); m.innerHTML = it.length ? it.map(s => `<i style="flex:${s.minutes};background:${CC[s.cat] || '#b4553f'}" title="${esc(s.name)}"></i>`).join('') : '<i style="flex:1;background:var(--sand)"></i>'; };
const _sw2 = syncWins; syncWins = function () { _sw2(); document.querySelectorAll('.win').forEach(b => { if (!b.querySelector('.wi')) b.insertAdjacentHTML('afterbegin', `<svg class="wi" viewBox="0 0 24 24">${WI[b.dataset.w] || ''}</svg>`); }); };
(() => {
  const colors = ['#e9a38c', '#f3c9b8', '#b4553f', '#e0a58f', '#c9d3b4'];
  const burst = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; for (let i = 0; i < 46; i++) { const p = document.createElement('div'); p.className = 'petal'; p.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % 5]};--dx:${(Math.random() * 240 - 120).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;animation-duration:${(2.6 + Math.random() * 2.4).toFixed(1)}s;animation-delay:${(Math.random() * .8).toFixed(2)}s`; document.body.append(p); setTimeout(() => p.remove(), 6500); } };
  new MutationObserver(() => { if (!$('#done').hidden) burst(); }).observe($('#done'), { attributes: true, attributeFilter: ['hidden'] });
  window.__petals = burst;
  if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const c = document.createElement('div'); c.className = 'curs'; document.body.append(c); let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }); (function f() { cx += (x - cx) * .2; cy += (y - cy) * .2; c.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
    document.addEventListener('mouseover', e => c.classList.toggle('big', !!e.target.closest('a,button,.row,.day,.win,.cat,summary,.pset')));
    document.querySelectorAll('.btn').forEach(b => { b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - .5) * 10}px,${((e.clientY - r.top) / r.height - .5) * 8}px)`; }); b.addEventListener('mouseleave', () => b.style.transform = ''); });
  }
})();
