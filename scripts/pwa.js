/* pwa.js — تثبيت المنصة كتطبيق، العمل دون إنترنت، رسائل الاتصال، تحديث تلقائي.
   كل المسارات نسبية (تعمل على GitHub Pages داخل مجلد المستودع). لا يعمل Service Worker على file://. */
(function(){
'use strict';
const C=window.Chem, $=C.$;
const FLAG='chemplat.installed';
const P=C.pwa={ deferred:null, reg:null, status:null, hadController:!!(navigator.serviceWorker&&navigator.serviceWorker.controller) };
const ua=navigator.userAgent||'';
const isIOS=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isAndroid=/android/i.test(ua);
const inApp=/FBAN|FBAV|Instagram|Line\/|Snapchat|TikTok|MicroMessenger|Telegram|; wv\)/i.test(ua);
const standalone=()=>{ try{ return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: minimal-ui)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true; }catch(_){ return navigator.standalone===true; } };
const flagged=()=>{ try{ return localStorage.getItem(FLAG)==='1'; }catch(_){ return false; } };
P.isInstalled=()=>standalone()||flagged();
P.platform=()=>isIOS?'ios':isAndroid?'android':'desktop';
if(standalone()){ try{ localStorage.setItem(FLAG,'1'); }catch(_){} }

/* ---------- التقاط حدث التثبيت (Chrome/Edge/Android) ---------- */
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); P.deferred=e; P.refreshInstallUI(); });
window.addEventListener('appinstalled',()=>{ try{ localStorage.setItem(FLAG,'1'); }catch(_){} P.deferred=null; P.refreshInstallUI(); C.toast('تم تثبيت المنصة بنجاح 🎉','ok'); });
try{ matchMedia('(display-mode: standalone)').addEventListener('change',()=>P.refreshInstallUI()); }catch(_){}
P.refreshInstallUI=()=>{ document.querySelectorAll('[data-installcard]').forEach(el=>{ el.hidden=P.isInstalled(); }); };

/* ---------- بطاقة التثبيت في الرئيسية ---------- */
P.installCard=function(){
  if(P.isInstalled()) return '';
  return `<div class="installcard" data-installcard><div class="ic-lg">${C.icon('download',26)}</div><div class="grow"><b>تثبيت المنصة على هاتفك</b><small>تعمل مثل التطبيق، وتُفتح من الشاشة الرئيسية، وتدعم الدراسة دون إنترنت.</small></div><button class="btn" type="button" data-install>${C.icon('download',18)} تثبيت</button></div>`;
};
P.bindHome=function(root){
  (root||document).querySelectorAll('[data-install]').forEach(b=>b.onclick=()=>P.install());
};
P.install=async function(){
  if(P.deferred){
    try{ P.deferred.prompt(); const r=await P.deferred.userChoice; if(r&&r.outcome==='accepted'){ try{ localStorage.setItem(FLAG,'1'); }catch(_){} } P.deferred=null; P.refreshInstallUI(); return; }catch(_){ }
  }
  P.guide();
};

/* ---------- شرح التثبيت المصوّر ---------- */
const svgwrap=inner=>`<svg viewBox="0 0 220 120" class="ill" role="img" aria-hidden="true"><rect width="220" height="120" rx="14" fill="var(--surface2,#eef5f6)"/>${inner}</svg>`;
const T=(x,y,t,o='')=>`<text x="${x}" y="${y}" font-family="Cairo,Tahoma,sans-serif" text-anchor="middle" ${o}>${t}</text>`;
const hot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#f97316" stroke-width="3"><animate attributeName="r" values="${r};${r+5};${r}" dur="1.4s" repeatCount="indefinite"/></circle>`;
const shareGlyph=(x,y,c='#2563eb')=>`<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M-7 -1v9h14v-9"/><path d="M0 -12v14M-4 -8l4 -4 4 4"/></g>`;
const dots3=(x,y)=>`<g fill="#334155"><circle cx="${x}" cy="${y-6}" r="2.4"/><circle cx="${x}" cy="${y}" r="2.4"/><circle cx="${x}" cy="${y+6}" r="2.4"/></g>`;
const ILL={
  and1:()=>svgwrap(`<rect x="10" y="10" width="200" height="22" rx="11" fill="#fff" stroke="#cbd5e1"/>${T(105,25,'chem-platform.github.io','font-size="9" fill="#64748b"')}${dots3(196,21)}${hot(196,21,12)}<rect x="10" y="44" width="200" height="66" rx="8" fill="#fff" opacity=".7"/>${T(110,82,'الكيمياء التفاعلية','font-size="13" font-weight="800" fill="#0f766e"')}`),
  and2:()=>svgwrap(`<rect x="60" y="8" width="150" height="104" rx="10" fill="#fff" stroke="#cbd5e1"/>${T(135,28,'الإعدادات','font-size="9" fill="#94a3b8"')}<rect x="66" y="38" width="138" height="22" rx="6" fill="#ccfbf1"/>${T(135,53,'تثبيت التطبيق','font-size="11" font-weight="800" fill="#0f766e"')}${hot(135,49,18)}${T(135,84,'إضافة إلى الشاشة الرئيسية','font-size="9" fill="#64748b"')}`),
  and3:()=>svgwrap(`<rect x="35" y="22" width="150" height="76" rx="12" fill="#fff" stroke="#cbd5e1"/>${T(110,46,'تثبيت التطبيق؟','font-size="12" font-weight="800" fill="#0f172a"')}<rect x="52" y="64" width="50" height="22" rx="11" fill="#e2e8f0"/>${T(77,79,'إلغاء','font-size="10" fill="#475569"')}<rect x="116" y="64" width="56" height="22" rx="11" fill="#0d9488"/>${T(144,79,'تثبيت','font-size="10" font-weight="800" fill="#fff"')}${hot(144,75,19)}`),
  ios1:()=>svgwrap(`<rect x="10" y="12" width="200" height="60" rx="8" fill="#fff" opacity=".8"/>${T(110,48,'الكيمياء التفاعلية','font-size="13" font-weight="800" fill="#0f766e"')}<rect x="6" y="84" width="208" height="30" rx="12" fill="#fff" stroke="#cbd5e1"/>${shareGlyph(110,99)}${hot(110,99,15)}<g fill="#94a3b8"><circle cx="40" cy="99" r="4"/><circle cx="180" cy="99" r="4"/></g>`),
  ios2:()=>svgwrap(`<rect x="20" y="8" width="180" height="104" rx="14" fill="#fff" stroke="#cbd5e1"/><rect x="28" y="16" width="164" height="20" rx="6" fill="#f1f5f9"/><rect x="28" y="42" width="164" height="24" rx="6" fill="#ccfbf1"/>${T(112,58,'إضافة إلى الشاشة الرئيسية','font-size="10" font-weight="800" fill="#0f766e"')}<g transform="translate(176 54)" fill="none" stroke="#0f766e" stroke-width="2"><rect x="-6" y="-6" width="12" height="12" rx="3"/><path d="M0-3v6M-3 0h6"/></g>${hot(176,54,13)}<rect x="28" y="72" width="164" height="20" rx="6" fill="#f1f5f9"/>`),
  ios3:()=>svgwrap(`<rect x="20" y="10" width="180" height="100" rx="14" fill="#fff" stroke="#cbd5e1"/>${T(110,30,'إضافة إلى الشاشة الرئيسية','font-size="10" fill="#475569"')}<rect x="30" y="40" width="30" height="30" rx="8" fill="#0d9488"/>${T(120,60,'الكيمياء التفاعلية','font-size="11" font-weight="800" fill="#0f172a"')}${T(176,24,'إضافة','font-size="11" font-weight="800" fill="#2563eb"')}${hot(176,21,16)}`),
  home:()=>svgwrap(`<g fill="#cbd5e1"><rect x="26" y="20" width="30" height="30" rx="8"/><rect x="78" y="20" width="30" height="30" rx="8"/><rect x="130" y="20" width="30" height="30" rx="8"/><rect x="26" y="68" width="30" height="30" rx="8"/><rect x="130" y="68" width="30" height="30" rx="8"/></g><rect x="78" y="68" width="30" height="30" rx="8" fill="#0d9488"/><g transform="translate(93 83)" fill="none" stroke="#fff" stroke-width="1.6"><ellipse rx="10" ry="3.800"/><ellipse rx="10" ry="3.800" transform="rotate(60)"/><ellipse rx="10" ry="3.800" transform="rotate(120)"/></g><circle cx="93" cy="83" r="2.600" fill="#fb923c"/>${hot(93,83,20)}${T(93,112,'الكيمياء','font-size="8" fill="#334155"')}`),
  pc1:()=>svgwrap(`<rect x="8" y="10" width="204" height="100" rx="8" fill="#fff" stroke="#cbd5e1"/><rect x="8" y="10" width="204" height="22" rx="8" fill="#e2e8f0"/><rect x="40" y="15" width="130" height="12" rx="6" fill="#fff"/>${T(105,24,'chem-platform.github.io','font-size="8" fill="#64748b"')}<g transform="translate(184 21)" fill="none" stroke="#0d9488" stroke-width="2" stroke-linecap="round"><rect x="-6" y="-5" width="12" height="9" rx="1.500"/><path d="M0-1v5M-2 1.500L0 4l2-2.500" transform="translate(0 -3)"/></g>${hot(184,21,13)}${T(110,76,'الكيمياء التفاعلية','font-size="13" font-weight="800" fill="#0f766e"')}`),
  pc2:()=>svgwrap(`<rect x="45" y="12" width="130" height="96" rx="12" fill="#fff" stroke="#cbd5e1"/>${T(110,34,'تثبيت الكيمياء التفاعلية؟','font-size="10" font-weight="800" fill="#0f172a"')}<rect x="60" y="72" width="44" height="22" rx="11" fill="#e2e8f0"/>${T(82,87,'إلغاء','font-size="10" fill="#475569"')}<rect x="114" y="72" width="50" height="22" rx="11" fill="#0d9488"/>${T(139,87,'تثبيت','font-size="10" font-weight="800" fill="#fff"')}${hot(139,83,18)}`)
};
const GUIDE={
 android:{title:'أندرويد (Chrome)',steps:[['افتح الموقع في متصفح Chrome، ثم اضغط على النقاط الثلاث ⋮ أعلى الشاشة.','and1'],['اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».','and2'],['اضغط «تثبيت» للتأكيد.','and3'],['ستجد أيقونة المنصة في شاشتك الرئيسية، افتحها مثل أي تطبيق.','home']],tip:'إن ظهر لك شريط «تثبيت» أسفل الصفحة فاضغط عليه مباشرة. ويمكنك أيضاً استعمال زر «تثبيت» في الصفحة الرئيسية للمنصة.'},
 ios:{title:'آيفون وآيباد (Safari)',steps:[['افتح الموقع في متصفح Safari (ليس Chrome)، ثم اضغط زر المشاركة ⬆︎ أسفل الشاشة.','ios1'],['مرّر القائمة واختر «إضافة إلى الشاشة الرئيسية».','ios2'],['اضغط «إضافة» أعلى الشاشة.','ios3'],['ستجد أيقونة المنصة في شاشتك الرئيسية، افتحها مثل أي تطبيق.','home']],tip:'على آيفون لا يوجد زر تثبيت تلقائي؛ التثبيت يتم من Safari فقط. ملاحظة: تقدّمك ونتائجك داخل التطبيق المثبّت منفصلان عن متصفح Safari.'},
 desktop:{title:'الحاسوب (Chrome / Edge)',steps:[['افتح الموقع في Chrome أو Edge، وابحث عن أيقونة التثبيت في نهاية شريط العنوان.','pc1'],['اضغط «تثبيت» في النافذة التي تظهر.','pc2'],['ستُفتح المنصة في نافذة مستقلة، وتجد اختصارها في قائمة ابدأ أو سطح المكتب.','home']],tip:'في Firefox وSafari على الحاسوب يمكنك استعمال المنصة من المتصفح مباشرة؛ ميزة التثبيت متاحة في Chrome وEdge.'}
};
P.guide=function(which){
  const tabs=['android','ios','desktop']; let cur=which||P.platform();
  const m=document.createElement('div'); m.className='modal pwaguide'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true');
  const draw=()=>{ const g=GUIDE[cur];
    m.innerHTML=`<div><div class="row" style="margin-bottom:8px"><h3 class="grow" style="margin:0">${C.icon('download',22)} تثبيت المنصة على جهازك</h3><button class="iconbtn" data-x aria-label="إغلاق">${C.icon('close',20)}</button></div>
      ${inApp?`<div class="box note" style="margin-bottom:10px"><span class="tag">تنبيه</span>أنت تفتح المنصة داخل متصفح تطبيق آخر (فيسبوك/تلغرام...). افتح الرابط في <b>${isIOS?'Safari':'Chrome'}</b> أولاً ثم ثبّتها.</div>`:''}
      <div class="tabs">${tabs.map(t=>`<button class="tab ${t===cur?'on':''}" data-t="${t}">${GUIDE[t].title}</button>`).join('')}</div>
      <ol class="gsteps">${g.steps.map((s,i)=>`<li><span class="gn">${C.ar(i+1)}</span><div>${ILL[s[1]]()}<p>${s[0]}</p></div></li>`).join('')}</ol>
      <div class="box note"><span class="tag">ملاحظة</span>${g.tip}</div>
      <div class="muted" style="font-size:.85em;margin:10px 0">بعد التثبيت تعمل المنصة دون إنترنت، وتتحدّث تلقائياً عند توفر الاتصال دون إعادة تثبيت.</div>
      <button class="btn" style="width:100%" data-x>فهمت</button></div>`;
    m.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ cur=b.dataset.t; draw(); });
    m.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>m.remove()); };
  m.onclick=e=>{ if(e.target===m) m.remove(); }; document.body.appendChild(m); draw();
};

/* ---------- رسالة انقطاع الاتصال ---------- */
const bar=()=>document.getElementById('offbar');
let backT;
function net(){
  const b=bar(); if(!b) return; clearTimeout(backT);
  if(!navigator.onLine){ b.hidden=false; b.className='offbar off'; b.innerHTML=`${C.icon('lock',16)} <span>أنت غير متصل — الدروس والاختبارات والمختبر تعمل دون إنترنت</span>`; document.body.classList.add('is-offline'); }
  else if(document.body.classList.contains('is-offline')){ document.body.classList.remove('is-offline'); b.className='offbar on'; b.innerHTML=`${C.icon('check',16)} <span>عاد الاتصال بالإنترنت</span>`; b.hidden=false; backT=setTimeout(()=>{ b.hidden=true; },3000); if(C.stats){ C.stats.refresh(); C.stats.track(location.hash); } if(P.reg) P.reg.update().catch(()=>{}); }
}
window.addEventListener('online',net); window.addEventListener('offline',net);

/* ---------- Service Worker ---------- */
function updBar(){ if(document.getElementById('updbar')) return; const d=document.createElement('div'); d.id='updbar'; d.className='updbar'; d.innerHTML=`<span>${C.icon('bolt',16)} تم تحديث المنصة إلى نسخة أحدث.</span><button class="btn small" type="button">تحديث الآن</button>`; d.querySelector('button').onclick=()=>location.reload(); document.body.appendChild(d); }
P.start=function(){
  net();
  if(!('serviceWorker' in navigator)||!(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return;
  navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data||{};
    if(d.type==='STATUS'){ P.status=d; document.dispatchEvent(new CustomEvent('pwa-status',{detail:d})); }
    if(d.type==='PDF_PROGRESS'||d.type==='PDF_DONE'||d.type==='PRECACHE_PROGRESS') document.dispatchEvent(new CustomEvent('pwa-progress',{detail:d}));
    if(d.type==='PDF_DONE'){ C.toast(d.fail?'تعذّر حفظ بعض الملفات، تأكد من الاتصال وحاول مجدداً':'تم حفظ ملفات PDF للاستخدام دون إنترنت ✓',d.fail?undefined:'ok'); P.ask('CHECK_STATUS'); }
  });
  navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(P.hadController) updBar(); P.hadController=true; });
  navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).then(r=>{ P.reg=r; setInterval(()=>r.update().catch(()=>{}),30*60*1000); r.update().catch(()=>{}); }).catch(e=>console.warn('SW',e));
  navigator.serviceWorker.ready.then(()=>P.ask('CHECK_STATUS'));
};
P.ask=function(type){ const c=navigator.serviceWorker&&navigator.serviceWorker.controller; if(c) c.postMessage({type}); else if(P.reg&&P.reg.active) P.reg.active.postMessage({type}); };
P.savePdfs=function(){ if(!navigator.onLine){ C.toast('تحتاج إلى اتصال بالإنترنت لحفظ الملفات'); return; } if(!(navigator.serviceWorker&&(navigator.serviceWorker.controller||(P.reg&&P.reg.active)))){ C.toast('الحفظ دون إنترنت غير متاح في هذا الوضع (افتح المنصة من رابطها المنشور)'); return; } C.toast('جارٍ حفظ الملفات…'); P.ask('CACHE_PDFS'); };
P.checkUpdate=async function(){ if(!P.reg){ C.toast('التحديث التلقائي غير متاح في هذا الوضع'); return; } if(!navigator.onLine){ C.toast('لا يوجد اتصال بالإنترنت'); return; } try{ await P.reg.update(); C.toast('تم الفحص — أنت على أحدث نسخة متاحة','ok'); }catch(_){ C.toast('تعذّر الفحص الآن'); } };

/* ---------- بطاقة «الاستخدام دون إنترنت» للإعدادات وزر حفظ PDF ---------- */
P.settingsCard=function(){
  const swOk='serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname));
  return `<div class="card" id="offcard" style="margin-top:14px"><b>${C.icon('download',20)} الاستخدام دون إنترنت والتثبيت</b>
    <p class="muted" id="offstat">${swOk?'جارٍ فحص حالة الحفظ…':'الحفظ دون إنترنت يعمل عند فتح المنصة من رابطها المنشور (https).'}</p>
    <div class="row" style="flex-wrap:wrap;gap:8px"><button class="btn small" data-savepdf>${C.icon('download',16)} حفظ ملفات PDF دون إنترنت</button><button class="btn small ghost" data-chkupd>${C.icon('reset',16)} البحث عن تحديث</button>${P.isInstalled()?'':`<button class="btn small soft" data-install>${C.icon('download',16)} تثبيت المنصة</button>`}</div></div>`;
};
P.bindCard=function(root){
  const r=root||document;
  r.querySelectorAll('[data-savepdf]').forEach(b=>b.onclick=()=>P.savePdfs());
  r.querySelectorAll('[data-chkupd]').forEach(b=>b.onclick=()=>P.checkUpdate());
  r.querySelectorAll('[data-install]').forEach(b=>b.onclick=()=>P.install());
  const paint=s=>{ const el=document.getElementById('offstat'); if(!el||!s) return; el.innerHTML=`${C.icon('check',16)} التطبيق محفوظ للعمل دون إنترنت (${C.ar(s.core)} ملفاً، الإصدار <span dir="ltr">${s.version}</span>). ملفات PDF المحفوظة: <b>${C.ar(s.pdf)}</b> من ${C.ar(s.pdfTotal)}.`; };
  if(P.status) paint(P.status); P.ask('CHECK_STATUS'); document.addEventListener('pwa-status',e=>paint(e.detail),{once:false});
};
P.pdfButton=function(){ return `<div class="card row" style="margin-bottom:12px;flex-wrap:wrap;gap:8px"><span class="grow muted">${C.icon('download',18)} احفظ النماذج والإجابات على جهازك لتفتحها دون إنترنت.</span><button class="btn small ghost" data-savepdf>حفظ ملفات PDF دون إنترنت</button></div>`; };
})();
