(() => {
const $ = s => document.querySelector(s), AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
// progress bar
const pb = document.createElement('div'); pb.id = 'pbar'; document.body.appendChild(pb);
addEventListener('scroll', () => { pb.style.transform = `scaleX(${Math.min(1, scrollY / (document.documentElement.scrollHeight - innerHeight || 1))})`; }, { passive: true });
// hero words stagger
document.querySelectorAll('.hv-h1 .w').forEach((w, i) => w.style.setProperty('--i', i));
// hero mouse interaction + scroll parallax
const hv = $('#hero'); let mx = 0, my = 0;
if (hv && !matchMedia('(pointer:coarse)').matches) hv.addEventListener('mousemove', e => {
  const r = hv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
  hv.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hv.style.setProperty('--my', (e.clientY - r.top) + 'px');
  hv.querySelectorAll('[data-d]').forEach(el => { const d = +el.dataset.d; el.style.setProperty('--tx', (mx * d * -1) + 'px'); el.style.setProperty('--ty', (my * d) + 'px'); });
});
addEventListener('scroll', () => { const y = Math.min(scrollY, 900); if (hv) { const st = $('.hv-stage'); if (st) st.style.transform = `translateY(${y * .08}px)`; const tx = $('.hv-text'); if (tx) tx.style.transform = `translateY(${y * -.05}px)`; } }, { passive: true });
// section reveals
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('main > section:not(.hv)').forEach(s => { if (s.getBoundingClientRect().top > innerHeight) { s.classList.add('sec-reveal'); io.observe(s); } });
// ritual: lead text, drag to tray, ladder, share card
const lead = $('#rtlead'); if (lead) lead.innerHTML = '<span>اسحبي أي خدمة وسيبيها على «طقسك»، أو اضغطي عليها.</span>';
const sum = $('#sum'), calc = $('#calc');
if (sum && calc) {
  const tray = document.createElement('div'); tray.className = 'tray'; tray.textContent = 'سيبي الخدمة هنا'; sum.insertBefore(tray, $('#picked'));
  const lad = document.createElement('div'); lad.className = 'ladder'; lad.innerHTML = '<i>١ خدمة</i><i>٢ · ٥٪</i><i>٣+ · ١٠٪</i>'; calc.before(lad);
  const sb = document.createElement('button'); sb.className = 'sharebtn'; sb.type = 'button'; sb.textContent = 'اعملي كارت طقسك وشاركيه'; $('#next').after(sb);
  const upd = () => { const n = document.querySelectorAll('#picked > div:not(.mut)').length; const k = n >= 3 ? 2 : n == 2 ? 1 : n ? 0 : -1; lad.querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i == k)); sb.disabled = !n; tray.style.display = n ? 'none' : ''; };
  new MutationObserver(upd).observe($('#picked'), { childList: true }); upd();
  // drag
  let g = null, gh = null;
  document.addEventListener('pointerdown', e => { const r = e.target.closest('.row'); if (!r || e.button) return; g = { r, x: e.clientX, y: e.clientY, on: false }; });
  document.addEventListener('pointermove', e => {
    if (!g) return;
    if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) { g.on = true; g.r.classList.add('drag'); gh = document.createElement('div'); gh.className = 'dghost'; gh.textContent = g.r.querySelector('h4').textContent; document.body.appendChild(gh); }
    if (g.on) { gh.style.left = e.clientX + 'px'; gh.style.top = e.clientY + 'px'; const b = sum.getBoundingClientRect(); sum.classList.toggle('over', e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom); e.preventDefault(); }
  }, { passive: false });
  const end = e => { if (!g) return; if (g.on) { const over = sum.classList.contains('over'); g.r.classList.remove('drag'); sum.classList.remove('over'); gh && gh.remove(); if (over && g.r.getAttribute('aria-checked') != 'true') g.r.click(); window.__noclick = true; setTimeout(() => window.__noclick = false, 60); } g = null; };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('click', e => { if (window.__noclick && e.target.closest('.row')) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.row')) e.preventDefault(); });
  // share card
  const modal = document.createElement('div'); modal.id = 'sharemodal'; modal.innerHTML = '<div class="bx"><img alt="كارت طقسك"><div class="a"><a class="d" download="lamsa-ritual.png">حفظ الصورة</a><span class="g">واتساب</span></div><div class="a"><span class="c">إغلاق</span></div></div>'; document.body.appendChild(modal);
  modal.onclick = e => { if (e.target == modal || e.target.classList.contains('c')) modal.classList.remove('on'); };
  const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  async function card() {
    await document.fonts.load('700 60px Aref'); await document.fonts.load('400 30px Readex');
    const items = [...document.querySelectorAll('#picked > div:not(.mut)')].map(d => [d.children[0].textContent, d.children[1].textContent]);
    const tot = (calc.querySelector('.tot dd') || {}).textContent || '', disc = [...calc.querySelectorAll('div')].find(d => /خصم/.test(d.textContent) && d.querySelector('dd'));
    const mins = ($('#mins').textContent || '').split('(')[0].trim();
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.direction = 'rtl';
    const im = await loadImg('/img/p6663432.jpg');
    const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#8a4425'); gr.addColorStop(1, '#3a1f14'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    if (im) { x.save(); x.beginPath(); x.roundRect(60, 60, W - 120, 520, [260, 260, 24, 24]); x.clip(); const s = Math.max((W - 120) / im.width, 520 / im.height); x.drawImage(im, 60 + (W - 120 - im.width * s) / 2, 60 - 40, im.width * s, im.height * s); const g2 = x.createLinearGradient(0, 300, 0, 580); g2.addColorStop(0, 'rgba(58,31,20,0)'); g2.addColorStop(1, 'rgba(58,31,20,.85)'); x.fillStyle = g2; x.fillRect(60, 60, W - 120, 520); x.restore(); }
    x.strokeStyle = 'rgba(232,207,163,.55)'; x.lineWidth = 2; x.strokeRect(30, 30, W - 60, H - 60);
    x.textAlign = 'center'; x.fillStyle = '#f7dfae'; x.font = '700 120px Aref'; x.fillText('طقسي', W / 2, 520);
    x.font = '300 30px Readex'; x.fillStyle = '#e8cfa3'; x.fillText('من لمسة · صالون وسبا لحد باب البيت', W / 2, 640);
    let y = 740; x.textAlign = 'right'; x.font = '400 38px Readex';
    items.slice(0, 7).forEach(([n, p]) => { x.fillStyle = '#fff3dc'; x.textAlign = 'right'; x.fillText(n, W - 110, y); x.fillStyle = '#e8cfa3'; x.textAlign = 'left'; x.fillText(p, 110, y); x.strokeStyle = 'rgba(232,207,163,.25)'; x.setLineDash([4, 8]); x.beginPath(); x.moveTo(110, y + 22); x.lineTo(W - 110, y + 22); x.stroke(); x.setLineDash([]); y += 66; });
    if (items.length > 7) { x.fillStyle = '#e8cfa3'; x.textAlign = 'right'; x.fillText('و' + AR(items.length - 7) + ' كمان', W - 110, y); }
    x.textAlign = 'center'; x.fillStyle = '#e8cfa3'; x.font = '300 32px Readex'; x.fillText(mins, W / 2, 1130);
    if (disc) { x.fillStyle = '#c9e2a8'; x.fillText(disc.querySelector('dt').textContent.trim(), W / 2, 1180); }
    x.fillStyle = '#f7dfae'; x.font = '700 76px Aref'; x.fillText(tot ? 'الإجمالي ' + tot : '', W / 2, 1270);
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  sb.onclick = async () => {
    sb.textContent = 'بنجهّز الكارت...'; const b = await card(); sb.textContent = 'اعملي كارت طقسك وشاركيه'; if (!b) return;
    const url = URL.createObjectURL(b); modal.querySelector('img').src = url; modal.querySelector('.d').href = url; modal.classList.add('on');
    modal.querySelector('.g').onclick = async () => { const f = new File([b], 'lamsa-ritual.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: 'طقسي من لمسة' }); return; } catch (e) { return; } } location.href = 'https://wa.me/?text=' + encodeURIComponent('طقسي من لمسة: ' + location.origin); };
  };
}
})();
