(() => {
const $ = s => document.querySelector(s);
const isEn = () => document.documentElement.classList.contains('en');
const L = (a, e) => isEn() ? e : a;
const CC = { 'شعر': '#b4553f', 'بشرة': '#e0a58f', 'استرخاء': '#7d8d6d', 'أظافر': '#d9a24f' };
const MOOD = {
  tired: ['مساج الظهر والرقبة', 'سبا القدم', 'ماسك الترطيب', 'مساج كامل الجسم'],
  event: ['سشوار ومكواة', 'مانيكير', 'ماسك الترطيب', 'باديكير'],
  dull: ['تنظيف بشرة عميق', 'جلسة جواشا للوجه', 'ماسك الترطيب', 'مانيكير'],
  treat: ['مساج كامل الجسم', 'جلسة جواشا للوجه', 'مانيكير', 'سشوار ومكواة']
};
const Q = [
  { k: 'mood', q: ['حاسة بإيه الأسبوع ده؟', 'How are you feeling this week?'], o: [['tired', 'تعبانة ومحتاجة أفك', 'Tired, need to unwind'], ['event', 'عندي مناسبة قريبة', 'I have an event coming'], ['dull', 'بشرتي محتاجة إشراقة', 'My skin needs a glow'], ['treat', 'عايزة أدلع نفسي', 'I want to treat myself']] },
  { k: 'time', q: ['معاكي وقت قد إيه؟', 'How much time do you have?'], o: [[60, 'ساعة أو أقل', 'An hour or less'], [130, 'ساعتين تقريبًا', 'About two hours'], [260, 'اليوم كله ليا', 'All the time you need']] },
  { k: 'focus', q: ['أكتر حاجة تهمك؟', 'What matters most?'], o: [['شعر', 'شعري', 'My hair'], ['بشرة', 'بشرتي', 'My skin'], ['استرخاء', 'جسمي', 'My body'], ['أظافر', 'إيديا ورجليا', 'My hands and feet']] }
];
function recommend(a) {
  const by = Object.fromEntries(D.services.map(s => [s.name, s]));
  let list = MOOD[a.mood].map(n => by[n]).filter(Boolean);
  const f = D.services.find(s => s.cat == a.focus);
  if (f) list = [f, ...list.filter(s => s.id != f.id)];
  const out = []; let t = 0;
  for (const s of list) { if (out.length && t + s.minutes > a.time) continue; if (out.length >= 4) break; out.push(s); t += s.minutes; }
  return out;
}
function quiz() {
  const a = {}; let i = 0; const el = document.createElement('div'); el.className = 'dmodal qz';
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 250); };
  const draw = () => {
    if (i >= Q.length) {
      const r = recommend(a); const pct = r.length >= 3 ? 10 : r.length == 2 ? 5 : 0; const sub = r.reduce((x, s) => x + s.price, 0); const m = r.reduce((x, s) => x + s.minutes, 0);
      const nm = n => isEn() && typeof T !== 'undefined' ? n : n;
      el.querySelector('.dbox').innerHTML = `<button class="dx" aria-label="close">×</button><div class="qres"><p class="eyebrow">${L('طقسك المناسب', 'Your ritual')}</p><h3>${L('اخترنا لك الأنسب', 'We picked this for you')}</h3><ul>${r.map((s, n) => `<li style="--c:${CC[s.cat]};animation-delay:${n * 120}ms"><i></i><span data-q>${s.name}</span><em>${s.minutes} ${L('د', 'min')}</em></li>`).join('')}</ul><p class="qt">${m} ${L('دقيقة', 'min')} · ${Math.round(sub * (100 - pct) / 100).toLocaleString('en-US')} ${L('ج بعد الخصم', 'EGP after discount')}</p><button class="btn wide qgo">${L('استخدمي الطقس ده', 'Use this ritual')}</button><button class="qre">${L('ابدئي من الأول', 'Start over')}</button></div>`;
      el.querySelector('.qgo').onclick = () => { picked.clear(); r.forEach(s => picked.add(s.id)); cat = r[0].cat; load2(); renderPresets(); refresh(); close(); document.querySelector('#svc').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
      el.querySelector('.qre').onclick = () => { i = 0; draw(); }; return;
    }
    const q = Q[i];
    el.querySelector('.dbox').innerHTML = `<button class="dx" aria-label="close">×</button><div class="qbody"><div class="qdots">${Q.map((_, n) => `<i class="${n <= i ? 'on' : ''}"></i>`).join('')}</div><h3>${L(q.q[0], q.q[1])}</h3><div class="qopts">${q.o.map((o, n) => `<button class="qo" data-v="${o[0]}" style="animation-delay:${n * 70}ms">${L(o[1], o[2])}</button>`).join('')}</div></div>`;
    el.querySelectorAll('.qo').forEach(b => b.onclick = () => { a[q.k] = isNaN(b.dataset.v) ? b.dataset.v : Number(b.dataset.v); i++; draw(); });
  };
  el.innerHTML = '<div class="dbox qbox" role="dialog" aria-modal="true"></div>'; draw(); document.body.append(el); requestAnimationFrame(() => el.classList.add('in'));
  el.onclick = e => { if (e.target === el || e.target.closest('.dx')) close(); };
  document.addEventListener('keydown', function f(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', f); } });
}
const head = $('#ritual .sec-head');
if (head) { const b = document.createElement('button'); b.type = 'button'; b.className = 'quizbtn'; b.innerHTML = '<span>✦</span><b>مش عارفة تختاري؟</b><small>٣ أسئلة وهنقترح لك طقسك</small>'; b.onclick = quiz; head.after(b); }
/* ritual card download */
function card() {
  const it = D.services.filter(s => picked.has(s.id)); if (!it.length) return;
  const en = isEn(), W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#c8654d'); g.addColorStop(1, '#8f3f2d'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.arc(W - 80, 120, 300, 0, 7); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 3; x.font = '700 520px Amiri'; x.textAlign = 'center'; x.direction = 'rtl'; x.strokeText('لمسة', W / 2, H - 120);
  x.fillStyle = '#fffaf3'; roundRect(x, 70, 70, W - 140, H - 140, 50); x.fill();
  x.direction = en ? 'ltr' : 'rtl'; x.textAlign = en ? 'left' : 'right'; const ax = en ? 130 : W - 130;
  x.fillStyle = '#b4553f'; x.font = '600 30px Readex, sans-serif'; x.fillText(en ? 'YOUR RITUAL' : 'طقسك', ax, 180);
  x.fillStyle = '#2e2420'; x.font = '700 110px Amiri'; x.fillText(en ? 'Lamsa' : 'لمسة', ax, 300);
  let y = 420, t = 0;
  it.forEach(s => { t += s.minutes; x.fillStyle = CC[s.cat] || '#b4553f'; x.beginPath(); x.arc(en ? 140 : W - 140, y - 14, 14, 0, 7); x.fill(); x.fillStyle = '#2e2420'; x.font = '700 54px Amiri'; x.fillText(en && window.__enName ? window.__enName(s.name) : s.name, en ? 180 : W - 180, y); y += 96; });
  const pct = it.length >= 3 ? 10 : it.length == 2 ? 5 : 0; const sub = it.reduce((a, s) => a + s.price, 0);
  x.strokeStyle = '#decdb9'; x.setLineDash([10, 10]); x.beginPath(); x.moveTo(130, H - 330); x.lineTo(W - 130, H - 330); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#7a6a60'; x.font = '400 34px Readex, sans-serif'; x.fillText(`${t} ${en ? 'min' : 'دقيقة'}${pct ? ' · ' + (en ? 'bundle -' : 'خصم ') + pct + '%' : ''}`, ax, H - 270);
  x.fillStyle = '#8f3f2d'; x.font = '700 96px Amiri'; x.fillText(`${Math.round(sub * (100 - pct) / 100).toLocaleString('en-US')} ${en ? 'EGP' : 'ج'}`, ax, H - 185);
  x.fillStyle = '#7a6a60'; x.font = '400 26px Readex, sans-serif'; x.fillText(en ? 'Estimate before travel · sample version' : 'تقدير قبل الانتقال · نسخة نموذجية', ax, H - 112);
  const a = document.createElement('a'); a.download = 'lamsa-ritual.png'; a.href = c.toDataURL('image/png'); a.click();
}
function roundRect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function ensure() { const v = $('#visit'); if (!v) return; let b = $('#cardbtn'); if (!v.innerHTML.trim()) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'cardbtn'; b.type = 'button'; b.className = 'cardbtn'; b.onclick = card; v.after(b); } b.textContent = L('⬇ نزّلي كارت طقسك', '⬇ Save your ritual card'); }
const sm = $('#sum'); if (sm) new MutationObserver(() => { clearTimeout(ensure.t); ensure.t = setTimeout(ensure, 120); }).observe(sm, { childList: true, subtree: true });
setTimeout(ensure, 1000);
})();
