(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CC = { 'شعر': '#b4553f', 'بشرة': '#e0a58f', 'استرخاء': '#7d8d6d', 'أظافر': '#d9a24f' };
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
/* 1. intro curtain, once per session */
if (!sessionStorage.getItem('lamsa-intro') && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  sessionStorage.setItem('lamsa-intro', 1);
  const c = document.createElement('div'); c.className = 'curtain';
  c.innerHTML = '<svg viewBox="0 0 400 200" aria-hidden="true"><text x="200" y="135" text-anchor="middle" class="ct">لمسة</text></svg><i class="cd"></i>';
  document.body.append(c); document.body.classList.add('lock');
  setTimeout(() => c.classList.add('go'), 1500); setTimeout(() => { c.remove(); document.body.classList.remove('lock'); }, 2400);
}
/* 2. scroll progress + header shadow */
const pg = document.createElement('div'); pg.className = 'prog'; document.body.append(pg);
const top = $('.top');
addEventListener('scroll', () => { const h = document.documentElement; pg.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - innerHeight)})`; if (top) top.classList.toggle('stuck', scrollY > 30); }, { passive: true });
/* 3. marquee ribbon under hero */
const hero = $('#hero');
if (hero) { const words = ['سشوار', 'جواشا', 'مساج', 'مانيكير', 'بروتين', 'ماسك', 'باديكير', 'سبا القدم']; const row = words.map(w => `<span>${w}</span><b>✦</b>`).join('');
  const m = document.createElement('div'); m.className = 'ribbon'; m.setAttribute('aria-hidden', 'true'); m.innerHTML = `<div class="rt">${row}${row}${row}${row}</div>`; hero.after(m); }
/* 4. visit timeline inside the summary */
function visit() {
  const sum = $('#sum'); if (!sum || typeof D === 'undefined') return;
  let v = $('#visit'); if (!v) { v = document.createElement('div'); v.id = 'visit'; v.className = 'visit'; const mt = sum.querySelector('.meter'); (mt || sum).after(v); }
  const items = D.services.filter(s => picked.has(s.id)); const en = document.documentElement.classList.contains('en');
  const key = items.map(s => s.id).join(',') + en; if (v.dataset.k === key) return; v.dataset.k = key;
  if (!items.length) { v.innerHTML = ''; return; }
  let t = 0; const tot = items.reduce((a, s) => a + s.minutes, 0);
  v.innerHTML = `<h6>${en ? 'Your visit, in order' : 'ترتيب زيارتك'}</h6><ol>${items.map((s, i) => { const a = t; t += s.minutes; return `<li style="--c:${CC[s.cat] || '#b4553f'};--d:${i * 90}ms"><i></i><span>${s.name}</span><em>${AR(a)}–${AR(t)}${en ? '' : ''}</em></li>`; }).join('')}</ol>`;
}
const sm = $('#sum'); if (sm) new MutationObserver(() => { clearTimeout(visit.t); visit.t = setTimeout(visit, 60); }).observe(sm, { childList: true, subtree: true });
setTimeout(visit, 800);
/* 5. animated counters */
$$('.stats b, .hero2 .stats b').forEach(b => { const n = parseInt(String(b.textContent).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10); if (!n || n > 60) return; let st = null; const dur = 900; const run = t => { st = st || t; const p = Math.min(1, (t - st) / dur); b.textContent = AR(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(run); }; b.textContent = AR(0); setTimeout(() => requestAnimationFrame(run), 2000); });
/* 6. section dividers: a drawn line under each .sec-head */
$$('.sec-head').forEach(h => { if (h.querySelector('.drawn')) return; h.insertAdjacentHTML('beforeend', '<svg class="drawn" viewBox="0 0 200 12" aria-hidden="true"><path d="M2 7c20-8 40 8 60 0s40-8 60 0 40 8 76 0" fill="none" stroke="#b4553f" stroke-width="2.5" stroke-linecap="round"/></svg>'); });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .4 });
$$('.sec-head').forEach(h => io.observe(h));
})();
