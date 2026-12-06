/* formula.js — أداة كتابة الصيغ الكيميائية بطريقة تبادل أعداد التأكسد (ص37–39) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
const CAT=[['K','K',1,0],['Na','Na',1,0],['Li','Li',1,0],['NH₄','NH4',1,1],['H','H',1,0],['Mg','Mg',2,0],['Ca','Ca',2,0],['Ba','Ba',2,0],['Cu','Cu',2,0],['Fe²⁺','Fe',2,0],['Fe³⁺','Fe',3,0],['Al','Al',3,0]];
const ANI=[['Cl','Cl',1,0],['Br','Br',1,0],['I','I',1,0],['OH','OH',1,1],['NO₃','NO3',1,1],['O','O',2,0],['S','S',2,0],['CO₃','CO3',2,1],['SO₄','SO4',2,1],['PO₄','PO4',3,1]];
const gcd=(a,b)=>b?gcd(b,a%b):a;
const fx=f=>C.t('$'+f.replace(/([A-Za-z\)])(\d+)/g,'$1_$2')+'$');
const part=(sym,n,poly)=>poly&&n>1?`(${sym})${n}`:sym+(n>1?n:'');
const build=(c,a)=>{ let nc=a[2], na=c[2]; const g=gcd(nc,na); nc/=g; na/=g; return {f:part(c[1],nc,c[3])+part(a[1],na,a[3]),nc,na,g,rawc:a[2],rawa:c[2]}; };
const TARGETS=[
 ['يوديد البوتاسيوم','K','I','KI'],['أوكسيد المغنيسيوم','Mg','O','MgO'],['نترات الكالسيوم','Ca','NO3','Ca(NO3)2'],['كبريتات الألمنيوم','Al','SO4','Al2(SO4)3'],['فوسفات الكالسيوم','Ca','PO4','Ca3(PO4)2']];
C.labScenes.formula=function(stage,api){
  stage.innerHTML=`<div id="fm" style="padding:14px;direction:rtl"><p id="ftask" class="center" style="font-size:18px;font-weight:800;margin:0 0 8px"></p>
   <div class="muted" style="margin:6px 0 2px">الأيون الموجب (الفلز / المجموعة الموجبة):</div><div class="chips" id="fc"></div>
   <div class="muted" style="margin:10px 0 2px">الأيون السالب (اللافلز / المجموعة السالبة):</div><div class="chips" id="fa"></div>
   <div id="fwork" class="panel" style="margin-top:12px;text-align:center"></div></div>`;
  const root=$('#fm',stage); let c=null, a=null;
  const chip=(arr,i,kind)=>`<button class="chipb" data-k="${kind}" data-i="${i}" dir="ltr">${arr[0]}<sup>${kind==='c'?'+':'−'}${arr[2]}</sup></button>`;
  const cur=()=>{ const s=api.cur(); const k=s?+s.slice(1)-1:-1; return TARGETS[k]; };
  const task=()=>{ const t=cur(); $('#ftask',root).innerHTML=t?`اكتب صيغة <b>${t[0]}</b>`:'أحسنت! أتممت كتابة الصيغ المطلوبة.'; };
  $('#fc',root).innerHTML=CAT.map((x,i)=>chip(x,i,'c')).join(''); $('#fa',root).innerHTML=ANI.map((x,i)=>chip(x,i,'a')).join('');
  const show=()=>{ const w=$('#fwork',root); if(!c||!a){ w.innerHTML='<span class="muted">اختر أيوناً موجباً وأيوناً سالباً لترى خطوات كتابة الصيغة.</span>'; return; }
    const r=build(c,a), cs=c[0].replace(/[⁺²³]/g,''), as_=a[0];
    w.innerHTML=`<div style="line-height:2.1"><div><b>1)</b> نكتب الفلز يساراً واللافلز يميناً: <span dir="ltr"><b>${c[0].replace(/[⁺²³]/g,'')} ${as_}</b></span></div>
     <div><b>2)</b> نكتب عدد التأكسد فوق كل منهما: <span dir="ltr"><b>${cs}<sup>+${c[2]}</sup> ${as_}<sup>−${a[2]}</sup></b></span></div>
     <div><b>3)</b> نتبادل الأرقام: عدد ${cs} = ${a[2]} وعدد ${as_} = ${c[2]}${r.g>1?` ← ثم نقسم على العامل المشترك ${r.g}`:''}</div>
     <div><b>4)</b> الصيغة: <span style="font-size:26px;font-weight:800" dir="ltr">${fx(r.f)}</span></div>
     <div class="muted">تحقق: (+${c[2]} × ${r.nc}) + (−${a[2]} × ${r.na}) = ${c[2]*r.nc-a[2]*r.na}</div></div>`;
    const t=cur(); if(!t) return; if(r.f===t[3]&&c[1]===t[1]&&a[1]===t[2]){ const s=api.cur(); api.complete(s); chips(); task(); }
    else api.warn('هذان الأيونان يعطيان '+C.plain('$'+r.f+'$')+' — ليستا صيغة المطلوب. اختر الأيونين المناسبين لـ'+t[0]+'.');
  };
  const chips=()=>{ root.querySelectorAll('.chipb').forEach(b=>{ b.classList.remove('sel'); }); c=null; a=null; };
  root.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if(!cur()){ return; } const arr=(b.dataset.k==='c'?CAT:ANI)[+b.dataset.i];
    root.querySelectorAll(`.chipb[data-k="${b.dataset.k}"]`).forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); if(b.dataset.k==='c') c=arr; else a=arr; show(); });
  task(); show();
  const t=kit.onStep(stage,api,{ s6:()=>{ task(); kit.ask(api,'q6','مجموع أعداد التأكسد الموجبة والسالبة في أي مركب يساوي:',['صفراً','واحداً','شحنة الأيون الموجب','عدد الذرات'],0,'s6','انظر خطوة «تحقق» في الأداة: كانت النتيجة دائماً صفراً.'); } });
  const t2=setInterval(()=>{ if(!document.body.contains(stage)){ clearInterval(t2); return; } task(); },300);
  return {destroy(){ clearInterval(t); clearInterval(t2); }};
};
})();
