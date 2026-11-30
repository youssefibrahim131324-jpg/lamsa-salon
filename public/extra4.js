(() => {
const $ = s => document.querySelector(s);
const en = () => document.documentElement.classList.contains('en');
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
/* 1. availability heatmap */
function heat() {
  const days = $('#days'); if (!days || typeof D === 'undefined' || !D.days) return;
  let h = $('#heat'); if (!h) { h = document.createElement('div'); h.id = 'heat'; h.className = 'heat'; days.before(h); }
  const mx = {}; D.windows.forEach(w => { mx[w.id] = Math.max(1, ...D.days.map(d => d.wins.find(x => x.id == w.id).left)); });
  const e = en(); const lg = (a, b) => e ? b : a;
  const dn = iso => new Intl.DateTimeFormat(e ? 'en-GB' : 'ar-EG', { weekday: innerWidth < 600 ? 'narrow' : 'short', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
  const key = JSON.stringify(D.days) + e + day + win; if (h.dataset.k === key) return; h.dataset.k = key;
  h.innerHTML = `<h6>${lg('الأماكن المتاحة في الأيام الجاية', 'Open spots across the next days')} <small>${lg('(بيانات حجز نموذجية)', '(sample booking data)')}</small></h6><div class="hleg"><i style="--c:#7d8d6d"></i>${lg('متاح', 'Open')}<i style="--c:#d9a24f"></i>${lg('بيمتلي', 'Filling')}<i style="--c:#b4553f"></i>${lg('آخر مكان', 'Last spot')}<i class="z"></i>${lg('ممتلئ', 'Full')}</div><div class="hg" style="grid-template-columns:auto repeat(${D.days.length},1fr)"><span></span>${D.days.map(d => `<b>${dn(d.day)}</b>`).join('')}${D.windows.map(w => `<em>${w.label}</em>` + D.days.map(d => { const l = d.wins.find(x => x.id == w.id).left; const r = l / mx[w.id]; const on = day == d.day && win == w.id; return `<button type="button" class="hc ${l == 0 ? 'z' : ''} ${on ? 'on' : ''}" data-d="${d.day}" data-w="${w.id}" style="--c:${l == 1 ? '#b4553f' : r <= .5 ? '#d9a24f' : '#7d8d6d'}" title="${l}" ${l == 0 ? 'disabled' : ''}>${l ? (e ? l : AR(l)) : ''}</button>`; }).join('')).join('')}</div>`;
  h.querySelectorAll('.hc:not(.z)').forEach(b => b.onclick = () => { const d = document.querySelector(`.day[data-d="${b.dataset.d}"]`); if (d && !d.disabled) d.click(); const w = document.querySelector(`.win[data-w="${b.dataset.w}"]`); if (w && !w.disabled) w.click(); else if (typeof toast === 'function') toast(e ? 'Your services run longer than this window' : 'مدة خدماتك أطول من الفترة دي'); });
}
const dd = $('#days'); if (dd) { const o = new MutationObserver(() => { clearTimeout(heat.t); heat.t = setTimeout(heat, 80); }); o.observe(dd, { childList: true }); const ww = $('#wins'); if (ww) o.observe(ww, { childList: true }); }
setTimeout(heat, 900);
/* 2. share on WhatsApp */
function share() {
  const v = $('#visit'); if (!v || !v.innerHTML.trim()) { const b = $('#wabtn'); if (b) b.remove(); return; }
  const it = D.services.filter(s => picked.has(s.id)); let b = $('#wabtn');
  if (!b) { b = document.createElement('button'); b.id = 'wabtn'; b.type = 'button'; b.className = 'cardbtn wa'; (document.querySelector('#cardbtn') || v).after(b);
    b.onclick = () => { const it = D.services.filter(s => picked.has(s.id)); const e = en(); const L = it.map(s => '• ' + (e && window.__enName ? window.__enName(s.name) : s.name)).join('\n'); const m = it.reduce((a, s) => a + s.minutes, 0);
      const t = (e ? 'My Lamsa ritual:\n' : 'طقسي في لمسة:\n') + L + `\n${m} ${e ? 'min' : 'دقيقة'}`; window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); }; }
  b.textContent = en() ? 'Share on WhatsApp' : 'ابعتيه واتساب لصاحبتك';
}
const sm = $('#sum'); if (sm) new MutationObserver(() => { clearTimeout(share.t); share.t = setTimeout(share, 250); }).observe(sm, { childList: true, subtree: true });
setInterval(share, 1200);
/* 3. calm mode: generated ambient pad, off by default */
let ac, nodes = [], on = false;
function calm(flag) {
  if (flag) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.06, ac.currentTime + 3); g.connect(ac.destination);
    [220, 277.18, 329.63, 415.3].forEach((f, i) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; const lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = .07 + i * .03; lg.gain.value = 1.8; lf.connect(lg); lg.connect(o.detune); const og = ac.createGain(); og.gain.value = .25; o.connect(og); og.connect(g); o.start(); lf.start(); nodes.push(o, lf); });
    nodes.push({ stop() { g.gain.linearRampToValueAtTime(0, ac.currentTime + 1); } , _g: g}); }
  else { nodes.forEach(n => { try { n.stop(ac.currentTime + 1.2); } catch { } }); nodes = []; }
  on = flag; document.body.classList.toggle('calm', flag); const b = $('#calmbtn'); if (b) { b.classList.toggle('on', flag); b.setAttribute('aria-pressed', flag); }
}
const top = $('.top'); if (top) { const b = document.createElement('button'); b.id = 'calmbtn'; b.type = 'button'; b.className = 'calmbtn'; b.setAttribute('aria-label', 'calm sound'); b.title = 'Calm'; b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'; b.onclick = () => calm(!on); top.append(b); }
})();
