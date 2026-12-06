/* footer.js — تذييل موحّد يظهر في كل الصفحات. كل بياناته من config/platform.json */
(function(){
'use strict';
const C=window.Chem;
C.footer={
  html(){
    const c=C.cfg, y=new Date().getFullYear(), from=c.copyrightStartYear||y, yr=from<y?from+' – '+y:String(y);
    const mail=c.contact&&c.contact.email, wa=c.contact&&c.contact.whatsapp;
    return `<footer class="sitefoot"><div class="sf-in">
      <div class="sf-brand"><span class="sf-logo">${C.icon('atom',26)}</span><div><b>${C.esc(c.name)}</b><div class="sf-by">${C.esc(c.badge||'')}</div></div></div>
      ${C.stats?C.stats.html():''}
      <div class="sf-contact">
        ${mail?`<a class="sf-item" href="mailto:${C.esc(mail)}"><span class="sf-ic">${C.icon('mail',18)}</span><span><small>البريد الإلكتروني</small><b dir="ltr">${C.esc(mail)}</b></span></a>`:''}
        ${wa?`<button class="sf-item" type="button" data-copy="${C.esc(wa)}" aria-label="نسخ معرّف واتساب"><span class="sf-ic wa">${C.icon('chat',18)}</span><span><small>معرّف واتساب (اضغط للنسخ)</small><b dir="ltr">${C.esc(wa)}</b></span><span class="sf-cp">${C.icon('copy',16)}</span></button>`:''}
      </div>
      <div class="sf-charity">${C.icon('heart',18)}<div><b>${C.esc((c.charity&&c.charity.line1)||'')}</b><div>${C.esc(c.author||'')}</div><div class="sf-dua">${C.esc((c.charity&&c.charity.dua)||'')}</div></div></div>
      <div class="sf-links"><a href="#/about">${C.icon('info',16)} ${C.esc((c.about&&c.about.title)||'عن المنصة')}</a></div>
      <div class="sf-rights">${C.esc(c.rights||'')} © ${C.ar(yr)}</div>
    </div></footer>`;
  },
  bind(root){
    if(C.stats) C.stats.paint();
    (root||document).querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
      const t=b.dataset.copy; let ok=false;
      try{ await navigator.clipboard.writeText(t); ok=true; }catch(_){
        try{ const a=document.createElement('textarea'); a.value=t; a.style.cssText='position:fixed;opacity:0'; document.body.appendChild(a); a.select(); ok=document.execCommand('copy'); a.remove(); }catch(__){} }
      C.toast(ok?'تم نسخ معرّف واتساب: '+t:'تعذّر النسخ تلقائياً، المعرّف: '+t, ok?'ok':undefined);
    });
  },
  /* بطاقة «عن المنصة» تُستعمل في الرئيسية وفي صفحة مستقلة */
  about(){
    const a=C.cfg.about; if(!a) return '';
    return `<section class="about card" id="about"><div class="ab-ic">${C.icon('flask',34)}</div><div class="ab-tx"><span class="chip">${C.esc(a.title)}</span><h2>${C.esc(a.heading)}</h2>${a.paragraphs.map(p=>`<p>${C.esc(p)}</p>`).join('')}${(C.cfg.principles&&C.cfg.principles.length)?`<ul class="ab-pr">${C.cfg.principles.map(x=>`<li>${C.icon('check',16)}<span>${C.esc(x)}</span></li>`).join('')}</ul>`:''}<div class="ab-mission">${C.icon('bolt',20)}<b>${C.esc(a.mission)}</b></div></div></section>`;
  }
};
})();
