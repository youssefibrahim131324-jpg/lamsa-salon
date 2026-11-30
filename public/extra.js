(() => {
const $ = s => document.querySelector(s);
const CAT = { 'شعر': 'hair', 'بشرة': 'skin', 'استرخاء': 'relax', 'أظافر': 'nails' };
const ART = {
hair: '<path d="M120 40c-38 0-56 34-52 80 3 34-6 56-22 72 30 2 52-8 62-26 10 18 32 28 62 26-16-16-25-38-22-72 4-46-14-80-52-80z" fill="#f6d9c8" opacity=".95"/><path d="M120 44c-6 40-4 90 0 140M98 56c-12 40-10 86 0 128M142 56c12 40 10 86 0 128" fill="none" stroke="#c8654d" stroke-width="3" stroke-linecap="round" opacity=".6"/><g fill="#fff"><path d="M190 52l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M52 150l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>',
skin: '<ellipse cx="120" cy="105" rx="52" ry="66" fill="#f6d9c8"/><path d="M92 92q10-8 20 0M128 92q10-8 20 0" fill="none" stroke="#8f3f2d" stroke-width="3.5" stroke-linecap="round"/><path d="M104 130q16 14 32 0" fill="none" stroke="#8f3f2d" stroke-width="3.5" stroke-linecap="round"/><path d="M60 40c30 0 40 20 30 40-30 0-40-20-30-40zM190 160c-30 0-40-20-30-40 30 0 40 20 30 40z" fill="#9fb08c"/><circle cx="96" cy="112" r="7" fill="#e9a58f" opacity=".7"/><circle cx="144" cy="112" r="7" fill="#e9a58f" opacity=".7"/>',
relax: '<g fill="#fff"><ellipse cx="120" cy="168" rx="52" ry="14"/><ellipse cx="120" cy="146" rx="40" ry="12" fill="#f6d9c8"/><ellipse cx="120" cy="127" rx="28" ry="10"/></g><path d="M120 100c-12-14-4-24 0-34 4 10 12 20 0 34z" fill="#f4b860"/><rect x="112" y="98" width="16" height="0" fill="#fff"/><path d="M70 70q14-16 0-32M170 80q14-16 0-32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
nails: '<path d="M80 190V110q0-12 10-12t10 12v-40q0-12 10-12t10 12v-8q0-12 10-12t10 12v14q0-10 10-10t10 10v70q0 30-30 40H110q-30-10-30-40z" fill="#f6d9c8" stroke="#fff" stroke-width="3"/><g fill="#8f3f2d"><rect x="82" y="102" width="16" height="14" rx="6"/><rect x="102" y="62" width="16" height="14" rx="6"/><rect x="122" y="56" width="16" height="14" rx="6"/><rect x="142" y="68" width="16" height="14" rx="6"/></g><rect x="176" y="120" width="22" height="48" rx="6" fill="#fff"/><rect x="182" y="106" width="10" height="16" rx="3" fill="#8f3f2d"/>'
};
const INC = {
hair: [['أدوات ساخنة معقمة', 'Sterilised heat tools'], ['منتجات حسب نوع شعرك', 'Products picked for your hair'], ['مرايا ومنشفة مجهزة', 'Mirror and towels provided']],
skin: [['تحليل سريع للبشرة', 'Quick skin check'], ['منتجات تناسب حساسيتك', 'Products matched to your sensitivity'], ['أدوات للاستخدام مرة واحدة', 'Single-use tools']],
relax: [['سرير مساج قابل للطي', 'Folding massage bed'], ['زيت دافئ', 'Warm oil'], ['موسيقى وشموع لو حابة', 'Music and candles if you like']],
nails: [['أدوات معقمة ومغلفة', 'Sealed sterilised tools'], ['طلاء من اختيارك', 'Polish of your choice'], ['ترطيب ختامي', 'Finishing hand cream']]
};
/* ---------- dictionary ---------- */
const T = {};
const add = (ar, en) => { T[ar] = en; };
[
['لمسة | صالون وسبا لحد باب البيت (نسخة نموذجية)','Lamsa | Salon and spa at your door (sample version)'],
['نسخة نموذجية · الأسعار والمناطق والمواعيد بيانات توضيحية والطلب هنا مش حجز مؤكد','Sample version · prices, areas and times are illustrative and a request is not a confirmed booking'],
['لمسة','Lamsa'],['الخدمات','Services'],['إزاي بيشتغل','How it works'],['المناطق','Areas'],['أسئلة','FAQ'],['متابعة طلب','Track a request'],['اطلبي زيارة','Request a visit'],
['خطوات الطلب','Request steps'],['المنطقة','Area'],['الميعاد','Time'],['بياناتك','Your details'],
['صالون وسبا لحد باب البيت','Salon and spa at your door'],['ارتاحي،','Relax,'],['إحنا اللي','we are the ones'],['هنيجي.','coming to you.'],
['اختاري الجلسات اللي تحبيها، وحددي منطقتك وفترة تناسبك، وابعتي الطلب في دقيقتين. فريقنا بيكلمك يتفق معاكي على الميعاد.','Pick the sessions you like, choose your area and a time window, and send the request in two minutes. Our team calls you to agree the exact time.'],
['ابني طقسك','Build your ritual'],['إزاي بيشتغل؟','How does it work?'],['أقسام خدمة','service categories'],['فترات في اليوم','windows a day'],['أيام قدامك','days ahead'],
['طلب مبدئي','Preliminary request'],['بدون دفع مقدّم','No deposit'],['جلسة في بيتك','Session at home'],['خصم الباقة حتى ١٠٪','Bundle discount up to 10%'],
['أربع عوالم، زيارة واحدة','Four worlds, one visit'],['اختاري قسم تبدأي منه، وزوّدي من أي قسم تاني.','Start from one category and add from any other.'],
['الشعر','Hair'],['سشوار، بروتين، قص','Blow-dry, keratin, cut'],['اكتشفي ←','Explore →'],['البشرة','Skin'],['تنظيف، ماسك، جواشا','Cleanse, mask, gua sha'],
['الاسترخاء','Relaxation'],['مساج وسبا القدم','Massage and foot spa'],['الأظافر','Nails'],['مانيكير وباديكير','Manicure and pedicure'],
['سشوار','Blow-dry'],['جواشا','Gua sha'],['مساج','Massage'],['مانيكير','Manicure'],['بروتين','Keratin'],['ماسك','Mask'],['باديكير','Pedicure'],['سبا القدم','Foot spa'],
['اختاري خدمة أو أكتر. كل ما زودتي، الخصم بيكبر.','Pick one service or more. The more you add, the bigger the discount.'],['باقات جاهزة، اضغطي واختاري','Ready-made bundles, tap to choose'],
['طقسك','Your ritual'],['لسه ما اخترتيش حاجة.','Nothing chosen yet.'],['منطقتك','Your area'],['كمّلي: اختاري الفترة','Continue: choose a time window'],
['الفترة والعنوان','Time and address'],['الفترة طلب مبدئي. الفريق بيأكد معاكي الميعاد بالظبط على التليفون.','The time window is a preliminary request. The team confirms the exact time by phone.'],
['الاسم','Name'],['الموبايل','Mobile'],['العنوان بالتفصيل','Full address'],['ملاحظات (اختياري)','Notes (optional)'],['ابعتي الطلب','Send the request'],
['ما فيش دفع دلوقتي. الحساب بيتم بعد الجلسة، والسعر المعروض تقديري للنسخة النموذجية.','No payment now. You pay after the session; the price shown is an estimate in this sample version.'],
['في بيتك، بوقتك،','At home, on your time,'],['من غير زحمة ولا مواصلات.','no traffic, no commute.'],['الفكرة','The idea'],['صالون كامل،','A full salon,'],['بس في أوضتك.','just in your room.'],
['من غير مواصلات ولا انتظار ولا زحمة. بنجيب الأدوات والزيوت والمنتجات، وإنتي بس تريحي.','No commute, no waiting, no crowds. We bring the tools, oils and products, you just relax.'],
['خدمة تختاري منها','services to choose from'],['اللي بنجيبه معانا','What we bring'],['كل حاجة جاهزة لحد باب بيتك.','Everything ready, right to your door.'],
['أدواتنا المعقمة','Sterilised tools'],['أدوات مخصوصة ومغلفة لكل زيارة، مش مشتركة.','Sealed tools for each visit, never shared.'],
['زيوت ومنتجات','Oils and products'],['زيوت دافئة وماسكات حسب نوع بشرتك وشعرك.','Warm oils and masks matched to your skin and hair.'],
['سرير مساج قابل للطي','Folding massage bed'],['بيتفرد في ركن من الأوضة وبيتلم بعد الجلسة.','Sets up in a corner of the room and folds away after.'],
['أجواء هادية','A calm atmosphere'],['شموع وموسيقى خفيفة لو حابة، أو صمت تام.','Candles and soft music if you like, or complete silence.'],
['تختاري','You choose'],['الخدمات والمنطقة والفترة اللي تناسبك.','The services, area and time window that suit you.'],['تبعتي الطلب','You send the request'],['بتاخدي رقم طلب. ما فيش دفع مقدّم.','You get a request number. No deposit.'],
['نكلمك','We call you'],['الفريق بيتصل ويتفق معاكي على الميعاد النهائي.','The team calls and agrees the final time with you.'],['نيجيلك','We come to you'],['الجلسة في بيتك، والحساب بعدها.','The session is at your home, payment after.'],
['المناطق ومصاريف الانتقال','Areas and travel fees'],['المناطق والمصاريف دي توضيحية في النسخة النموذجية.','Areas and fees here are illustrative in the sample version.'],
['أسئلة بتتسأل','Common questions'],['هل الطلب ده حجز مؤكد؟','Is this request a confirmed booking?'],['لا. الطلب مبدئي وبيحجز لك مكان في الفترة لحد ما الفريق يكلمك ويأكد أو يقترح بديل.','No. It is preliminary and holds a place in the window until the team calls to confirm or suggest an alternative.'],
['إزاي بيتحسب السعر؟','How is the price calculated?'],['مجموع الخدمات، ناقص خصم الباقة (٥٪ لخدمتين و١٠٪ لتلاتة أو أكتر)، زائد مصاريف الانتقال للمنطقة. الحساب بيتم في السيرفر، مش في الصفحة.','Services total, minus the bundle discount (5% for two, 10% for three or more), plus the area travel fee. It is calculated on the server, not the page.'],
['ليه مش كل الخدمات تنفع في فترة واحدة؟','Why can\u2019t every service fit one window?'],['لكل فترة مدة محددة. لو مدة خدماتك أطول من الفترة، الصفحة بتنبهك وتقترح فترة أطول.','Each window has a set length. If your services run longer, the page warns you and suggests a longer window.'],
['الصور دي لفريقكم؟','Are these photos of your team?'],['لا. دي صور مجانية من Pexels لتوضيح الشكل في النسخة النموذجية.','No. They are free Pexels photos to show the look in the sample version.'],
['جاهزة تريحي؟','Ready to relax?'],['دقيقتين وتبعتي طلبك.','Two minutes and your request is sent.'],['ابني طقسك دلوقتي','Build your ritual now'],['اعرفي حالته','Check its status'],
['دخول الإدارة','Admin login'],['لسه ما اخترتيش','Nothing yet'],['كمّلي','Continue'],['اسمك','Your name'],
['الشارع، رقم العمارة، الدور','Street, building number, floor'],['حساسية من منتج معين، تفضيلات…','Allergies, preferences…'],['رقم الطلب LM-XXXXXX','Request number LM-XXXXXX'],
['شعر','Hair'],['بشرة','Skin'],['استرخاء','Relaxation'],['أظافر','Nails'],
['سشوار ومكواة','Blow-dry and straightening'],['بروتين للشعر','Hair keratin'],['قص وتصفيف','Cut and styling'],['تنظيف بشرة عميق','Deep facial cleanse'],['ماسك الترطيب','Hydrating mask'],['جلسة جواشا للوجه','Facial gua sha'],
['مساج الظهر والرقبة','Back and neck massage'],['مساج كامل الجسم','Full-body massage'],['مانيكير + باديكير','Manicure + pedicure'],
['تسريحة ناعمة تثبت على اليوم كله','A soft style that lasts all day'],['جلسة تنعيم وتغذية للشعر المتعب','Smoothing and nourishing for tired hair'],['قصّة على شكل وشك وطبيعة شعرك','A cut that suits your face and hair type'],
['تنظيف وتقشير وماسك حسب نوع بشرتك','Cleanse, exfoliate and mask for your skin type'],['ترطيب هادي وإضاءة للبشرة الجافة','Gentle hydration and glow for dry skin'],['مساج للوجه والرقبة لتخفيف الشد','Face and neck massage to ease tension'],
['مساج بالزيوت لفك شد الكتفين','Oil massage to release tight shoulders'],['ساعة كاملة من الهدوء بزيت دافئ','A full hour of calm with warm oil'],['نقع وتقشير ومساج للقدمين','Soak, scrub and massage for the feet'],
['تشذيب وترطيب وطلاء من اختيارك','Shaping, moisturising and polish of your choice'],['عناية كاملة بالقدم والأظافر','Full foot and nail care'],['الاتنين في زيارة واحدة','Both in one visit'],
['ليلة هدوء','Quiet night'],['للتعب وشد الكتفين','For tiredness and tight shoulders'],['جاهزة للمناسبة','Event ready'],['شعر وأظافر في زيارة واحدة','Hair and nails in one visit'],['إشراقة سريعة','Quick glow'],
['مدينة نصر','Nasr City'],['مصر الجديدة','Heliopolis'],['المعادي','Maadi'],['التجمع الخامس','Fifth Settlement'],['الشيخ زايد','Sheikh Zayed'],['الزمالك','Zamalek'],
['اختاري المنطقة…','Choose an area…'],['اختاري المنطقة','Choose an area'],['اختاري الميعاد','Choose a time'],['اختاري اليوم والفترة','Choose day and window'],['كمّلي بياناتك','Complete your details'],['اختاري خدمة تبدأي بيها','Pick a service to start'],
['اختاري خدمة واحدة على الأقل','Pick at least one service'],['اختاري خدمة والمنطقة عشان نحسب لك.','Pick a service and an area and we will calculate.'],['الإجمالي التقديري','Estimated total'],['الانتقال','Travel'],['اليوم','Day'],
['نسخ الرقم','Copy number'],['اتنسخ رقم الطلب','Request number copied'],['وصل طلبك','Your request arrived'],['طلب جديد','New request'],['صباحًا','Morning'],['بعد الظهر','Afternoon'],['مساءً','Evening'],
['الاثنين','Monday'],['الثلاثاء','Tuesday'],['الأربعاء','Wednesday'],['الخميس','Thursday'],['الجمعة','Friday'],['السبت','Saturday'],['الأحد','Sunday'],['يناير','Jan'],['فبراير','Feb'],['مارس','Mar'],['أبريل','Apr'],['مايو','May'],['يونيو','Jun'],['يوليو','Jul'],['أغسطس','Aug'],['سبتمبر','Sep'],['أكتوبر','Oct'],['نوفمبر','Nov'],['ديسمبر','Dec'],['بعد خصم الباقة','after bundle discount'],['ساعتين تفرق في وشك','Two hours make a difference to your face'],['أقصر من مدة خدماتك','shorter than your services'],['أقرب فترة متاحة:','Soonest window:'],['اضغطي لاختيارها','tap to choose it'],['أقرب موعد','Soonest slot'],['ساعة','h'],['الخدمات','Services'],['اختاري يوم الأول','Pick a day first'],['المدة','Duration'],['نسخة نموذجية للعرض. الأسعار والمناطق والمواعيد توضيحية، ومفيش دفع أو تأكيد حجز حقيقي. الصور من','Sample version for display. Prices, areas and times are illustrative, with no real payment or booking confirmation. Photos from'],['وفق ترخيصها. الخطوط Amiri وReadex Pro بترخيص OFL.','under their licence. Fonts Amiri and Readex Pro under OFL.'],['تم الاختيار ✓','Selected ✓'],['مش عارفة تختاري؟','Not sure what to pick?'],['٣ أسئلة وهنقترح لك طقسك','Three questions and we suggest your ritual'],['الأماكن المتاحة في الأيام الجاية','Open spots across the next days'],['ابعتيه واتساب لصاحبتك','Share on WhatsApp'],['ترتيب زيارتك','Your visit, in order'],['جديد','New'],['تم التواصل','Contacted'],['ميعاد متفق عليه','Time agreed'],['اتنفذ','Completed'],['اعتذرنا','Declined'],['ملغي','Cancelled'],['ضيفي للطقس','Add to ritual'],['اتضافت','Added'],['تفاصيل','Details'],['اللي بتشمله الجلسة','Included'],['دقيقة','min'],['ج','EGP'],['إغلاق','Close']
].forEach(([a, b]) => add(a, b));
const RX = [
[/^المدة (\S+) دقيقة$/, (m) => `Duration ${m[1]} min`],[/^(\S+) دقيقة$/, m => `${m[1]} min`],[/^(\S+) خدمة$/, m => `${m[1]} services`],[/^(\S+) ج$/, m => `${m[1]} EGP`],
[/^انتقال (.+) ج$/, m => `travel ${m[1]} EGP`],[/^(.+) · انتقال (.+) ج$/, m => `${T[m[1]] || m[1]} · travel ${m[2]} EGP`],[/^خصم الباقة (\S+)٪$/, m => `Bundle discount ${m[1]}%`],
[/^رقم الطلب: (.+)$/, m => `Request number: ${m[1]}`],[/^(.+) \((.+) ساعة و(.+) دقيقة\)$/, m => `${m[1]} (${m[2]} h ${m[3]} min)`],[/^اخترنا لك (.+)$/, m => `We picked: ${m[1]}`]
];
const D9 = '٠١٢٣٤٥٦٧٨٩';
const en = s => s.replace(/[٠-٩]/g, d => D9.indexOf(d)).replace(/٪/g, '%');
function tr(s) { const k = s.trim(); if (!k) return null; if (T[k]) return s.replace(k, T[k]); for (const [r, f] of RX) { const m = k.match(r); if (m) return s.replace(k, en(f(m))); } if (!/[\u0621-\u064a]/.test(k) && /[٠-٩]/.test(k)) return s.replace(k, en(k));
  if (!/[\u0621-\u064a]/.test(k)) return null;
  let o = k; for (const key of KEYS) if (o.includes(key)) o = o.split(key).join(T[key]);
  o = en(o).replace(/ ج(?=\b|$)/g, ' EGP').replace(/(\d) ج/g, '$1 EGP').replace(/دقيقة/g, 'min').replace(/،/g, ',');
  return o !== k ? s.replace(k, o) : null; }
const KEYS = Object.keys(T).filter(x => x.length >= 5).sort((a, b) => b.length - a.length);
let lang = localStorage.getItem('lamsa-lang') || 'ar';
const orig = new WeakMap(), oattr = new WeakMap(); let busy = false;
function walk(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const arr = [];
  while ((n = w.nextNode())) { if (n.parentElement && /^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)) continue; arr.push(n); }
  arr.forEach(n => { if (lang === 'en') { const t = tr(n.nodeValue); if (t != null && t !== n.nodeValue) { if (!orig.has(n)) orig.set(n, n.nodeValue); n.nodeValue = t; } } else if (orig.has(n)) { n.nodeValue = orig.get(n); orig.delete(n); } });
  (root.querySelectorAll ? root : document).querySelectorAll('[placeholder],[aria-label],option').forEach(e => { ['placeholder', 'aria-label'].forEach(a => { const v = e.getAttribute(a); if (!v) return; if (lang === 'en') { const t = tr(v); if (t && t !== v) { if (!oattr.has(e)) oattr.set(e, {}); oattr.get(e)[a] = oattr.get(e)[a] || v; e.setAttribute(a, t); } } else if (oattr.has(e) && oattr.get(e)[a]) { e.setAttribute(a, oattr.get(e)[a]); } }); });
}
function hero() { const h = document.querySelector('h1'); if (!h) return; if (lang === 'en') { if (!h.dataset.o) h.dataset.o = h.innerHTML; if (!h.dataset.e) { h.dataset.e = 1; h.innerHTML = 'Relax,<br><em>we\u2019ll come</em> to you.'; } } else if (h.dataset.o && h.dataset.e) { h.innerHTML = h.dataset.o; delete h.dataset.e; } }
function apply() {
  if (busy) return; busy = true;
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl'; document.documentElement.classList.toggle('en', lang === 'en');
  if (lang === 'en') { if (!document.documentElement.dataset.t) document.documentElement.dataset.t = document.title; document.title = 'Lamsa | Salon and spa at your door (sample version)'; } else if (document.documentElement.dataset.t) document.title = document.documentElement.dataset.t;
  hero(); walk(document.body); const b = $('#langbtn'); if (b) b.textContent = lang === 'en' ? 'العربية' : 'EN'; busy = false;
}
function setLang(l) { lang = l; localStorage.setItem('lamsa-lang', l); apply(); }
let tm; new MutationObserver(() => { if (lang !== 'en' || busy) return; clearTimeout(tm); tm = setTimeout(apply, 40); }).observe(document.body, { childList: true, subtree: true, characterData: true });
/* ---------- toggle button ---------- */
const top = document.querySelector('.top'); if (top) { const b = document.createElement('button'); b.id = 'langbtn'; b.className = 'langbtn'; b.type = 'button'; b.textContent = 'EN'; b.setAttribute('aria-label', 'Language'); b.onclick = () => setLang(lang === 'en' ? 'ar' : 'en'); top.append(b); }
/* ---------- service detail ---------- */
const nm = s => lang === 'en' ? (T[s] || s) : s;
function openDetail(id) {
  const s = (typeof D !== "undefined" && D.services) && D.services.find(x => x.id == id); if (!s) return;
  const k = CAT[s.cat] || 'hair', inc = INC[k], isEn = lang === 'en';
  const el = document.createElement('div'); el.className = 'dmodal';
  el.innerHTML = `<div class="dbox" role="dialog" aria-modal="true"><button class="dx" aria-label="close">×</button><div class="dart ${k}"><svg viewBox="0 0 240 220" aria-hidden="true"><circle cx="120" cy="110" r="96" fill="rgba(255,255,255,.12)"/><circle cx="120" cy="110" r="74" fill="none" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 7"/>${ART[k]}</svg></div><div class="dbody"><p class="eyebrow">${nm(s.cat)}</p><h3>${nm(s.name)}</h3><p class="dd">${nm(s.blurb)}</p><div class="dmeta"><span><b>${s.minutes}</b> ${isEn ? 'min' : 'دقيقة'}</span><span><b>${Number(s.price).toLocaleString('en-US')}</b> ${isEn ? 'EGP' : 'ج'}</span></div><h5>${isEn ? 'What\u2019s included' : 'اللي بتشمله الجلسة'}</h5><ul>${inc.map(i => `<li>${i[isEn ? 1 : 0]}</li>`).join('')}</ul><button class="btn wide dadd">${isEn ? 'Add to ritual' : 'ضيفي للطقس'}</button></div></div>`;
  document.body.append(el); requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 250); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc);
  el.onclick = e => { if (e.target === el || e.target.closest('.dx')) close(); };
  el.querySelector('.dadd').onclick = () => { const r = document.querySelector(`.row[data-s="${id}"]`); if (r && !r.classList.contains('on')) r.click(); close(); };
}
function addInfo() { document.querySelectorAll('#svc .row:not([data-i])').forEach(r => { r.dataset.i = 1; const b = document.createElement('button'); b.type = 'button'; b.className = 'infob'; b.textContent = 'i'; b.setAttribute('aria-label', 'details'); b.dataset.id = r.dataset.s; r.querySelector('div').append(b); }); }
document.addEventListener('click', e => { const b = e.target.closest('.infob'); if (b) { e.stopPropagation(); e.preventDefault(); openDetail(b.dataset.id); } }, true);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('infob')) { e.stopPropagation(); } }, true);
const sv = $('#svc'); if (sv) new MutationObserver(addInfo).observe(sv, { childList: true });
addInfo(); setTimeout(() => { addInfo(); if (lang === 'en') apply(); }, 600); if (lang === 'en') apply();
window.__setLang = setLang; window.__enName = n => T[n] || n;
})();
