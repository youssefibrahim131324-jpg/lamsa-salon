(() => {
const $ = s => document.querySelector(s);
const en = () => document.documentElement.classList.contains('en');
const sec = $('#ritual'); if (!sec) return;
const wrap = document.createElement('section'); wrap.className = 'room'; wrap.id = 'room';
wrap.innerHTML = `<div class="room-in"><div class="room-t"><p class="eyebrow" data-a="أوضتك بعد ما نيجي" data-e="Your room, once we arrive">أوضتك بعد ما نيجي</p><h3 data-a="شوفي ركن الجلسة قبل ما يتجهز" data-e="Preview your session corner">شوفي ركن الجلسة قبل ما يتجهز</h3><p class="rd" id="rdesc"></p><ul class="rl" id="rlist"></ul></div>
<svg viewBox="0 0 640 360" class="rs" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop id="s1" offset="0" stop-color="#bfe0ee"/><stop id="s2" offset="1" stop-color="#f6e7d2"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff3c8" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></radialGradient></defs>
<rect width="640" height="360" fill="#f3e4d4"/><rect y="270" width="640" height="90" fill="#d9bfa4"/><path d="M0 270h640" stroke="#c9ad90" stroke-width="3"/>
<g class="win"><rect x="236" y="34" width="168" height="150" rx="12" fill="#fffaf3" stroke="#c9ad90" stroke-width="4"/><rect x="246" y="44" width="148" height="130" rx="6" fill="url(#sky)"/><circle id="sun" cx="320" cy="110" r="18" fill="#ffd27a"/><circle id="sunglow" cx="320" cy="110" r="60" fill="url(#glow)"/><path d="M320 44v130M246 109h148" stroke="#fffaf3" stroke-width="4"/><path d="M236 34q-20 60-10 150M404 34q20 60 10 150" fill="none" stroke="#e9c6b8" stroke-width="10" opacity=".8"/></g>
<ellipse cx="320" cy="322" rx="250" ry="22" fill="#e9c6b8" opacity=".6"/>
<g class="lay" data-c="hair"><ellipse cx="80" cy="120" rx="42" ry="58" fill="#fffaf3" stroke="#c9ad90" stroke-width="4"/><ellipse cx="80" cy="120" rx="32" ry="48" fill="#dfeaf0"/><rect x="50" y="232" width="62" height="14" rx="7" fill="#b4553f"/><rect x="74" y="246" width="14" height="40" fill="#8f3f2d"/><ellipse cx="81" cy="288" rx="30" ry="6" fill="#8f3f2d"/><path d="M46 214q35-34 70 0v18H46z" fill="#c8654d"/><g transform="translate(120 190) rotate(-20)"><rect width="46" height="16" rx="8" fill="#2e2420"/><rect x="36" y="4" width="22" height="8" rx="3" fill="#7a6a60"/></g></g>
<g class="lay" data-c="relax"><rect x="170" y="238" width="220" height="30" rx="10" fill="#fffaf3" stroke="#c9ad90" stroke-width="3"/><rect x="170" y="226" width="220" height="16" rx="8" fill="#9fb08c"/><rect x="176" y="218" width="60" height="14" rx="7" fill="#fff"/><rect x="186" y="268" width="8" height="30" fill="#8f3f2d"/><rect x="366" y="268" width="8" height="30" fill="#8f3f2d"/><g class="cand"><rect x="400" y="248" width="16" height="30" rx="3" fill="#fff"/><path class="fl" d="M408 220c-9 10-6 18 0 22 6-4 9-12 0-22z" fill="#f4b860"/><circle cx="408" cy="232" r="22" fill="url(#glow)"/></g></g>
<g class="lay" data-c="skin"><rect x="430" y="236" width="70" height="8" rx="3" fill="#8f3f2d"/><rect x="438" y="244" width="6" height="52" fill="#8f3f2d"/><rect x="486" y="244" width="6" height="52" fill="#8f3f2d"/><path d="M448 236q17 22 34 0z" fill="#fffaf3" stroke="#c9ad90" stroke-width="3"/><path class="st" d="M458 224q-8-12 0-22M472 224q8-12 0-22" fill="none" stroke="#b9a89a" stroke-width="3" stroke-linecap="round"/></g>
<g class="lay" data-c="nails"><rect x="520" y="236" width="100" height="8" rx="3" fill="#b4553f"/><rect x="530" y="244" width="6" height="52" fill="#8f3f2d"/><rect x="604" y="244" width="6" height="52" fill="#8f3f2d"/><rect x="542" y="214" width="14" height="22" rx="3" fill="#d9a24f"/><rect x="560" y="218" width="12" height="18" rx="3" fill="#e0a58f"/><rect x="576" y="212" width="14" height="24" rx="3" fill="#7d8d6d"/><path d="M600 236v-46q0-16 14-16" fill="none" stroke="#2e2420" stroke-width="4" stroke-linecap="round"/><circle cx="614" cy="178" r="9" fill="#f4b860"/></g>
<g class="plant"><path d="M590 300c-10-30-4-56 10-76 8 24 6 48-10 76z" fill="#7d8d6d"/><path d="M590 300c14-24 30-34 48-34-6 22-24 34-48 34z" fill="#9fb08c"/><rect x="578" y="296" width="30" height="34" rx="6" fill="#c8654d" transform="translate(-4 0)"/></g>
</svg></div>`;
sec.append(wrap);
const SKY = { am: ['#bfe0ee', '#fbe6c8', 320, 120], noon: ['#8cc8ea', '#e8f3f8', 320, 78], pm: ['#e9a58f', '#8f5a7a', 360, 130] };
const NAMES = { hair: ['شعر', 'Hair', 'كرسي ومراية وسشوار', 'Chair, mirror and dryer'], relax: ['استرخاء', 'Relaxation', 'سرير مساج وشمعة', 'Massage bed and candle'], skin: ['بشرة', 'Skin', 'ترابيزة بخار وماسكات', 'Steam table and masks'], nails: ['أظافر', 'Nails', 'ترابيزة طلاء ولمبة', 'Polish table and lamp'] };
const CAT = { 'شعر': 'hair', 'بشرة': 'skin', 'استرخاء': 'relax', 'أظافر': 'nails' };
function upd() {
  if (typeof D === 'undefined') return; const e = en(); const on = new Set(D.services.filter(s => picked.has(s.id)).map(s => CAT[s.cat]));
  wrap.querySelectorAll('.lay').forEach(g => g.classList.toggle('on', on.has(g.dataset.c)));
  const w = SKY[typeof win !== 'undefined' && win ? win : 'noon'] || SKY.noon; $('#s1').setAttribute('stop-color', w[0]); $('#s2').setAttribute('stop-color', w[1]); $('#sun').setAttribute('cx', w[2]); $('#sun').setAttribute('cy', w[3]); $('#sunglow').setAttribute('cx', w[2]); $('#sunglow').setAttribute('cy', w[3]);
  $('#rlist').innerHTML = [...on].map(c => `<li><b>${NAMES[c][e ? 1 : 0]}</b> ${NAMES[c][e ? 3 : 2]}</li>`).join('');
  $('#rdesc').textContent = on.size ? (e ? 'This is what we set up in a corner of your room. Everything folds away after the session.' : 'ده اللي بنجهزه في ركن من أوضتك. وكله بيتلم بعد الجلسة.') : (e ? 'Pick services and watch the corner set itself up. The window light follows the time window you choose.' : 'اختاري خدمات وشوفي الركن بيتجهز. ونور الشباك بيتغير حسب الفترة اللي تختاريها.');
  wrap.querySelectorAll('[data-a]').forEach(n => n.textContent = e ? n.dataset.e : n.dataset.a);
}
const obs = new MutationObserver(() => { clearTimeout(upd.t); upd.t = setTimeout(upd, 80); }); ['#svc', '#wins', '#sum'].forEach(s => { const n = $(s); if (n) obs.observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); });
setInterval(upd, 1200); setTimeout(upd, 700);
})();
