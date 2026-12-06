/* balance.js — أداة ميزان المعادلات الكيميائية (ص44–46) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
const A=(f)=>{ const at={}; f.replace(/([A-Z][a-z]?)(\d*)|\(([^)]+)\)(\d+)/g,(m,e,n,grp,gn)=>{ if(e){ at[e]=(at[e]||0)+(+n||1); } else { grp.replace(/([A-Z][a-z]?)(\d*)/g,(mm,ee,nn)=>{ at[ee]=(at[ee]||0)+(+nn||1)*(+gn); }); } return m; }); return at; };
const fx=f=>C.t('$'+f.replace(/([A-Za-z\)])(\d+)/g,'$1_$2')+'$');
const EQ=[
 {L:['CO','O2'],R:['CO2'],sol:[2,1,2],p:46},
 {L:['Mg','O2'],R:['MgO'],sol:[2,1,2],p:46},
 {L:['CH4','O2'],R:['CO2','H2O'],sol:[1,2,1,2],p:45},
 {L:['Fe','O2'],R:['Fe2O3'],sol:[4,3,2],p:46}];
const gcd=(a,b)=>b?gcd(b,a%b):a;
C.labScenes.balance=function(stage,api){
  stage.innerHTML=`<div id="bal" style="padding:14px;direction:rtl"><div id="bdone" class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"></div><div id="bmain"></div></div>`;
  const root=$('#bal',stage), main=$('#bmain',root), dn=$('#bdone',root);
  let idx=0, coef=[];
  function stepId(){ return 's'+(idx+1); }
  function render(){
    if(idx>=EQ.length){ main.innerHTML='<p class="center"><b>أحسنت! وازنتَ المعادلات الأربع.</b></p>'; return; }
    const e=EQ[idx], sp=[...e.L,...e.R]; if(coef.length!==sp.length) coef=sp.map(()=>1);
    const cell=(f,i)=>`<span style="display:inline-flex;align-items:center;gap:4px;background:#fff;border:2px solid #cbd5e1;border-radius:14px;padding:6px 8px;margin:4px"><button class="btn small ghost" data-d="${i}:-1" aria-label="إنقاص">−</button><b dir="ltr" style="min-width:24px;text-align:center;font-size:20px">${coef[i]}</b><button class="btn small ghost" data-d="${i}:1" aria-label="زيادة">+</button><span style="font-size:19px;margin-inline-start:6px" dir="ltr">${fx(f)}</span></span>`;
    const left=e.L.map((f,i)=>cell(f,i)).join('<b style="font-size:20px"> + </b>'), right=e.R.map((f,i)=>cell(f,e.L.length+i)).join('<b style="font-size:20px"> + </b>');
    const els=[...new Set(sp.flatMap(f=>Object.keys(A(f))))];
    const cnt=(arr,off,el)=>arr.reduce((s,f,i)=>s+(A(f)[el]||0)*coef[off+i],0);
    const rows=els.map(el=>{ const l=cnt(e.L,0,el), r=cnt(e.R,e.L.length,el); return `<tr><td><b>${el}</b></td><td class="center">${l}</td><td class="center">${r}</td><td class="center" style="font-size:18px">${l===r?'✅':'❌'}</td></tr>`; }).join('');
    const bal=els.every(el=>cnt(e.L,0,el)===cnt(e.R,e.L.length,el));
    const tot=els.reduce((s,el)=>s+cnt(e.L,0,el)-cnt(e.R,e.L.length,el),0);
    const tilt=bal?0:Math.max(-14,Math.min(14,tot*3));
    main.innerHTML=`<p class="muted" style="margin:0 0 6px">المعادلة ${idx+1} من ${EQ.length} — ص${e.p}</p>
     <div class="row" style="align-items:center;gap:6px;flex-wrap:wrap;direction:ltr;justify-content:center">${left}<b style="font-size:24px">→</b>${right}</div>
     <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;justify-content:center;margin-top:12px">
      <svg viewBox="0 0 160 90" width="150" aria-label="ميزان"><g transform="rotate(${tilt} 80 30)"><rect x="12" y="26" width="136" height="6" rx="3" fill="#475569"/><path d="M12 32 v22 M148 32 v22" stroke="#475569" stroke-width="2"/><rect x="2" y="54" width="46" height="8" rx="4" fill="${bal?'#16a34a':'#f59e0b'}"/><rect x="112" y="54" width="46" height="8" rx="4" fill="${bal?'#16a34a':'#f59e0b'}"/></g><path d="M80 30 L66 82 H94 Z" fill="#94a3b8"/></svg>
      <table class="t" style="min-width:240px"><thead><tr><th>الذرة</th><th>المتفاعلات</th><th>النواتج</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
     <div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="bchk" ${bal?'':'disabled'}>${bal?'تحقق من الموازنة':'وازن أولاً'}</button></div>`;
    main.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ if(api.cur()!==stepId()){ api.wrongStep(); return; } const [i,d]=b.dataset.d.split(':').map(Number); coef[i]=Math.max(1,Math.min(9,coef[i]+d)); render(); });
    const chk=$('#bchk',main); if(chk) chk.onclick=()=>{ if(api.cur()!==stepId()){ api.wrongStep(); return; }
      const g=coef.reduce(gcd); if(g>1){ api.warn('المعادلة موزونة لكنها ليست بأبسط صورة؛ اقسم المعاملات على عامل مشترك.'); return; }
      const txt=e.L.map((f,i)=>(coef[i]>1?coef[i]:'')+f).join(' + ')+' → '+e.R.map((f,i)=>(coef[e.L.length+i]>1?coef[e.L.length+i]:'')+f).join(' + ');
      dn.insertAdjacentHTML('beforeend',`<span class="chip" dir="ltr" style="background:#dcfce7">✓ ${C.t('$'+txt.replace(/([A-Za-z\)])(\d+)/g,'$1_$2')+'$')}</span>`);
      api.complete(stepId()); idx++; coef=[]; if(idx<EQ.length) render(); else { main.innerHTML='<p class="center"><b>أحسنت! وازنتَ المعادلات الأربع.</b></p>'; } };
  }
  render();
  const t=kit.onStep(stage,api,{ s5:()=>kit.ask(api,'q5','عند موازنة معادلة، ما الذي نغيّره؟',['المعاملات (الأعداد الكبيرة قبل الصيغ)','الأرقام الصغيرة داخل الصيغة','أسماء المواد','الرموز'],0,'s5','تغيير الأرقام الصغيرة يغيّر المادة نفسها.') });
  return {destroy(){ clearInterval(t); }};
};
})();
