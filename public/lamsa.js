(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const AR = n => Number(n).toLocaleString('ar-EG'), egp = n => AR(n) + ' ج';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const api = async (u, b) => { const r = await fetch(u, b ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) } : {}); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || j.message || 'حصلت مشكلة'); return j; };
const IMG = { 'شعر': 'p5240690', 'بشرة': 'p6663432', 'استرخاء': 'p5042607', 'أظافر': 'p5234849' };
const POS = { 'شعر': '50% 20%', 'بشرة': '50% 25%', 'استرخاء': '40% 40%', 'أظافر': '50% 75%' };
let D, picked = new Set(), area = null, day = null, win = null, q = null, seq = 0, cur = null;
// chrome
const pb = $('#pbar'), hd = $('#hd'); let ly = 0;
addEventListener('scroll', () => { const y = scrollY; pb.style.transform = `scaleX(${Math.min(1, y / (document.documentElement.scrollHeight - innerHeight || 1))})`; hd.classList.toggle('s', y > 60); hd.classList.toggle('h', y > ly && y > 400); ly = y; const hi = $('.hero-img'); if (y < innerHeight) hi.style.transform = `translateY(${y * .18}px)`; }, { passive: true });
const hero = $('#hero'); if (!matchMedia('(pointer:coarse)').matches) hero.addEventListener('mousemove', e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', e.clientX - r.left + 'px'); hero.style.setProperty('--my', e.clientY - r.top + 'px'); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1 });
const rv = () => $$('.sh,.wp,.wrap,.form,.tform').forEach(e => { if (!e.classList.contains('rv')) { e.classList.add('rv'); io.observe(e); } });
const svc = id => D.services.find(s => s.id == id);
function worlds() {
  const cats = [...new Set(D.services.map(s => s.cat))];
  $('#wp').innerHTML = cats.map((c, i) => `<div class="w ${i == 0 ? 'on' : ''}" data-c="${esc(c)}"><img src="/img/${IMG[c] || 'p6663432'}.jpg" alt="" style="object-position:${POS[c] || '50% 30%'}" loading="lazy"><span class="n"></span><div class="w-t"><h3>${esc(c)}</h3><div class="sv">${D.services.filter(s => s.cat == c).map(s => `<button type="button" class="s" data-s="${s.id}"><i>✓</i><b>${esc(s.name)}</b><small>${AR(s.minutes)} د</small><em>${egp(s.price)}</em></button>`).join('')}</div></div></div>`).join('');
  $$('.w').forEach(w => w.onclick = e => { const b = e.target.closest('.s'); if (b) { const id = +b.dataset.s; picked.has(id) ? picked.delete(id) : picked.add(id); upd(); return; } $$('.w').forEach(x => x.classList.toggle('on', x == w)); });
}
function pct() { let p = 0; (D.bundle || []).forEach(([n, x]) => { if (picked.size >= n) p = x; }); return p; }
async function upd() {
  $$('.s').forEach(b => b.classList.toggle('on', picked.has(+b.dataset.s)));
  $$('.w').forEach(w => { const n = [...picked].filter(id => svc(id).cat == w.dataset.c).length; w.classList.toggle('has', n > 0); w.querySelector('.n').textContent = AR(n); });
  const items = [...picked].map(svc), sub = items.reduce((a, s) => a + s.price, 0), mins = items.reduce((a, s) => a + s.minutes, 0), p = pct(), disc = Math.round(sub * p / 100);
  $('#rb-pills').innerHTML = items.map(s => `<span>${esc(s.name)}</span>`).join('');
  $('#rb-total').textContent = egp(sub - disc);
  $('#rb-sub').textContent = items.length ? `${AR(items.length)} خدمة · ${AR(mins)} دقيقة` + (p ? ` · خصم ${AR(p)}٪` : '') + (area ? '' : ' · قبل الانتقال') : '';
  $('#ribbon').classList.toggle('on', items.length > 0 && !nearEnd());
  q = null; if (items.length && area) { const s = ++seq; try { const r = await api('/api/quote', { serviceIds: [...picked], areaId: area }); if (s == seq) { q = r; $('#rb-total').textContent = egp(r.total); $('#rb-sub').textContent += ' · شامل الانتقال'; } } catch (e) { } }
  sumUp(); wins();
}
function sumUp() {
  const items = [...picked].map(svc), mins = items.reduce((a, s) => a + s.minutes, 0), sub = items.reduce((a, s) => a + s.price, 0), p = pct(), disc = Math.round(sub * p / 100), ar = D.areas.find(a => a.id == area), w = D.windows.find(x => x.id == win);
  $('#sm-l').innerHTML = items.length ? items.map(s => `<div><span>${esc(s.name)}</span><em>${egp(s.price)}</em></div>`).join('') : '<p class="mt">لسه ما اخترتيش خدمات.</p>';
  $('#sm-a').textContent = ar ? ar.name : '—';
  $('#sm-d').textContent = day && w ? new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(day + 'T12:00:00')) + ' · ' + w.label : '—';
  $('#sm-m').textContent = mins ? AR(mins) + ' دقيقة' : '—';
  $('#sm-x').hidden = !disc; $('#sm-xv').textContent = '− ' + egp(disc); $('#sm-f').hidden = !ar; if (ar) $('#sm-fv').textContent = egp(ar.fee);
  $('#sm-tot').textContent = egp(sub - disc + (ar ? ar.fee : 0));
}
const nearEnd = () => { const y = $('#you').getBoundingClientRect(); return y.top < innerHeight * .5; };
addEventListener('scroll', () => { $('#ribbon').classList.toggle('on', picked.size > 0 && !nearEnd()); }, { passive: true });
function when() {
  $('#areas').innerHTML = D.areas.map(a => `<button type="button" class="chip" data-a="${a.id}">${esc(a.name)}<small>${egp(a.fee)}</small></button>`).join('');
  $$('#areas .chip').forEach(b => b.onclick = () => { area = +b.dataset.a; $$('#areas .chip').forEach(x => x.classList.toggle('on', x == b)); upd(); });
  const F = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }), N = new Intl.DateTimeFormat('ar-EG', { day: 'numeric' }), M = new Intl.DateTimeFormat('ar-EG', { month: 'short' });
  $('#days').innerHTML = D.days.map(d => { const t = new Date(d.day + 'T12:00:00'), full = d.wins.every(w => !w.left); return `<button type="button" class="d" data-d="${d.day}" ${full ? 'disabled' : ''}><span>${F.format(t)}</span><b>${N.format(t)}</b><span>${M.format(t)}</span></button>`; }).join('');
  $$('.d').forEach(b => b.onclick = () => { day = b.dataset.d; win = null; $$('.d').forEach(x => x.classList.toggle('on', x == b)); wins(); sumUp(); });
  wins();
}
function wins() {
  const dd = D.days.find(d => d.day == day), mins = [...picked].reduce((a, id) => a + svc(id).minutes, 0);
  $('#wins').innerHTML = D.windows.map(w => { const l = dd ? (dd.wins.find(x => x.id == w.id) || {}).left : 0, off = !dd || !l || (mins && mins > w.minutes); return `<button type="button" class="chip ${win == w.id ? 'on' : ''}" data-w="${w.id}" ${off ? 'disabled' : ''}>${esc(w.label)}<small>${esc(w.range)}${dd && l ? ' · متاح ' + AR(l) : ''}</small></button>`; }).join('');
  $$('#wins .chip').forEach(b => b.onclick = () => { win = b.dataset.w; wins(); sumUp(); });
}
// share card
const loadImg = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
async function card(items, total, mins, p) {
  await document.fonts.load('700 60px Aref'); await document.fonts.load('400 30px Readex');
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.direction = 'rtl';
  const im = await loadImg('/img/p6663432.jpg'), g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#8a4425'); g.addColorStop(1, '#3a1f14'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (im) { x.save(); x.beginPath(); x.roundRect(60, 60, W - 120, 520, [260, 260, 24, 24]); x.clip(); const s = Math.max((W - 120) / im.width, 520 / im.height); x.drawImage(im, 60 + (W - 120 - im.width * s) / 2, 20, im.width * s, im.height * s); const g2 = x.createLinearGradient(0, 300, 0, 580); g2.addColorStop(0, 'rgba(58,31,20,0)'); g2.addColorStop(1, 'rgba(58,31,20,.85)'); x.fillStyle = g2; x.fillRect(60, 60, W - 120, 520); x.restore(); }
  x.strokeStyle = 'rgba(232,207,163,.55)'; x.lineWidth = 2; x.strokeRect(30, 30, W - 60, H - 60);
  x.textAlign = 'center'; x.fillStyle = '#f7dfae'; x.font = '700 120px Aref'; x.fillText('طقسي', W / 2, 520); x.font = '300 30px Readex'; x.fillStyle = '#e8cfa3'; x.fillText('لمسة · صالون وسبا لحد باب البيت', W / 2, 640);
  let y = 740; x.font = '400 38px Readex'; items.slice(0, 7).forEach(s => { x.fillStyle = '#fff3dc'; x.textAlign = 'right'; x.fillText(s.name, W - 110, y); x.fillStyle = '#e8cfa3'; x.textAlign = 'left'; x.fillText(egp(s.price), 110, y); x.strokeStyle = 'rgba(232,207,163,.25)'; x.setLineDash([4, 8]); x.beginPath(); x.moveTo(110, y + 22); x.lineTo(W - 110, y + 22); x.stroke(); x.setLineDash([]); y += 66; });
  x.textAlign = 'center'; x.fillStyle = '#e8cfa3'; x.font = '300 32px Readex'; x.fillText(`${AR(mins)} دقيقة` + (p ? ` · خصم ${AR(p)}٪` : ''), W / 2, 1190);
  x.fillStyle = '#f7dfae'; x.font = '700 80px Aref'; x.fillText(egp(total), W / 2, 1285);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
$('#dcl').onclick = () => $('#done').classList.remove('on');
$('#f').onsubmit = async e => {
  e.preventDefault(); const er = $('#err'), bt = $('#send'); er.hidden = true;
  const fail = m => { er.hidden = false; er.textContent = m; };
  if (!picked.size) return fail('اختاري خدمة الأول'); if (!area) return fail('اختاري المنطقة'); if (!day || !win) return fail('اختاري اليوم والفترة');
  bt.disabled = true;
  try {
    const items = [...picked].map(svc), mins = items.reduce((a, s) => a + s.minutes, 0), p = pct();
    const r = await api('/api/request', { serviceIds: [...picked], areaId: area, day, win, name: $('#f-name').value, phone: $('#f-phone').value, address: $('#f-addr').value, notes: $('#f-notes').value });
    const total = (q && q.total) || r.total || 0; const blob = await card(items, total, mins, p); const url = URL.createObjectURL(blob);
    $('#dimg').src = url; $('#dsave').href = url; $('#dref').textContent = r.ref || ''; $('#done').classList.add('on');
    $('#dwa').onclick = async () => { const f = new File([blob], 'lamsa-ritual.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { } return; } window.open('https://wa.me/?text=' + encodeURIComponent('طقسي من لمسة'), '_blank', 'noopener'); };
    picked.clear(); upd();
  } catch (x) { fail(x.message); } bt.disabled = false;
};
$('#tf').onsubmit = async e => { e.preventDefault(); const o = $('#tres'); try { const r = await api('/api/track?ref=' + encodeURIComponent($('#t-ref').value.trim()) + '&phone=' + encodeURIComponent($('#t-phone').value.trim())); o.innerHTML = `${esc(r.statusLabel)}<small>${r.day ? esc(new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(r.day + 'T12:00:00'))) : ''} · ${egp(r.total)}</small>`; } catch (x) { o.innerHTML = `<small>${esc(x.message)}</small>`; } };
$$('#nts .chip').forEach(b => b.onclick = () => { const t = $('#f-notes'), v = b.textContent; b.classList.toggle('on'); t.value = b.classList.contains('on') ? (t.value ? t.value + '، ' : '') + v : t.value.replace(v, '').replace(/^، |، $|، ، /g, '').trim(); });
(async () => { D = await api('/api/site'); worlds(); when(); rv(); upd(); })();
})();
