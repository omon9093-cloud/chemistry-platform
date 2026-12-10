/* m1c4.js — مختبرات الفصل الرابع: موازنة المعادلات والتصنيف */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, S=C.labScenes;
const SUBS='₀₁₂₃₄₅₆₇₈₉', sub=s=>s.replace(/(\d)/g,d=>SUBS[+d]);
const count=(m)=>{ const r={}; const P=(str,mul)=>{ const re=/\(([^()]*)\)(\d*)|([A-Z][a-z]?)(\d*)/g; let x; while((x=re.exec(str))){ if(x[1]!==undefined) P(x[1],mul*(+(x[2]||1))); else r[x[3]]=(r[x[3]]||0)+mul*(+(x[4]||1)); } }; P(m,1); return r; };
/* موازنة المعادلات: lab.cfg.eqs=[{L:[..],R:[..],sol:[..]}] */
const _balanceM2=S.balance; /* مشهد موازنة الصف الثاني (ص44–46) يبقى لمختبرات بلا cfg */
S.balance=function(stage,api,lab){
  if(!(lab&&lab.cfg&&lab.cfg.eqs)&&_balanceM2) return _balanceM2(stage,api,lab);
  const E=lab.cfg.eqs; const wrap=document.createElement('div'); wrap.style.cssText='background:#f8fafc;border-radius:14px;padding:10px;text-align:center';
  stage.appendChild(wrap); let ei=-1, co=[];
  const draw=()=>{ const cu=api.cur(); const k=cu?+cu.slice(1)-1:E.length; if(k>=E.length){ wrap.innerHTML='<div style="font-weight:800;padding:30px">أحسنت! وازنت جميع المعادلات ✓</div>'; return; }
    if(k!==ei){ ei=k; co=E[k].L.concat(E[k].R).map(()=>1);
      if(E[k].sol.every(c=>c===1)){ const kk=k; setTimeout(()=>{ if(ei===kk&&api.cur()==='s'+(kk+1)){ C.sfx('ok'); api.good('✓ هذه المعادلة موزونة أصلاً: كل المعاملات (1) وعدد كل ذرة متساوٍ في الطرفين'); api.complete('s'+(kk+1)); setTimeout(draw,700); } },2600); } }
    const e=E[k], all=e.L.concat(e.R), nL=e.L.length;
    const term=(m,i)=>`<span style="display:inline-flex;flex-direction:column;align-items:center;margin:0 6px"><span style="direction:ltr;font-size:1.5em;font-weight:800">${co[i]>1?co[i]:''}${sub(m)}</span><span><button class="bm" data-i="${i}" data-d="-1" style="font-size:1.2em;width:34px;height:34px;border-radius:8px;border:2px solid #94a3b8;background:#fff">−</button> <button class="bm" data-i="${i}" data-d="1" style="font-size:1.2em;width:34px;height:34px;border-radius:8px;border:2px solid #f97316;background:#fff7ed">+</button></span></span>`;
    const lhs=e.L.map((m,i)=>term(m,i)).join('<b> + </b>'), rhs=e.R.map((m,i)=>term(m,nL+i)).join('<b> + </b>');
    const els=[...new Set(all.flatMap(m=>Object.keys(count(m))))];
    const tot=(arr,off)=>{ const t={}; arr.forEach((m,i)=>{ const c=count(m); for(const x in c) t[x]=(t[x]||0)+c[x]*co[off+i]; }); return t; };
    const tl=tot(e.L,0), tr=tot(e.R,nL);
    let rows=els.map(x=>`<tr><td style="padding:4px 14px;font-weight:800">${x}</td><td>${tl[x]||0}</td><td>${tr[x]||0}</td><td style="font-weight:800;color:${(tl[x]||0)===(tr[x]||0)?'#16a34a':'#dc2626'}">${(tl[x]||0)===(tr[x]||0)?'✓':'✗'}</td></tr>`).join('');
    const fig=C.fig.make({name:'eqn',args:{left:e.L.map((m,i)=>({m,c:co[i]})),right:e.R.map((m,i)=>({m,c:co[nL+i]}))},alt:'نموذج المعادلة'});
    wrap.innerHTML=`<div style="font-weight:800;margin-bottom:6px">المعادلة ${C.ar(k+1)} من ${C.ar(E.length)} — اجعل عدد ذرات كل عنصر متساوياً</div><div style="direction:ltr;display:flex;justify-content:center;align-items:center;flex-wrap:wrap">${lhs}<span style="font-size:1.6em;margin:0 10px;color:#ef4444">→</span>${rhs}</div><div style="max-width:420px;margin:6px auto">${fig}</div><table style="margin:6px auto;border-collapse:collapse;background:#fff;border-radius:10px"><tr style="background:#e0f2fe"><th style="padding:4px 12px">العنصر</th><th>المتفاعلات</th><th>النواتج</th><th></th></tr>${rows}</table>`;
    wrap.querySelectorAll('.bm').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i, d=+b.dataset.d; co[i]=Math.max(1,Math.min(9,co[i]+d)); C.sfx('tick'); check(); draw(); }); };
  const check=()=>{ const cu=api.cur(); if(!cu) return; const e=E[+cu.slice(1)-1]; const all=e.L.concat(e.R), nL=e.L.length;
    const tot=(arr,off)=>{ const t={}; arr.forEach((m,i)=>{ const c=count(m); for(const x in c) t[x]=(t[x]||0)+c[x]*co[off+i]; }); return t; };
    const tl=tot(e.L,0), tr=tot(e.R,nL); const ok=Object.keys(tl).every(x=>tl[x]===tr[x])&&Object.keys(tr).every(x=>tl[x]===tr[x]);
    if(!ok) return;
    if(co.join()===e.sol.join()){ C.sfx('ok'); api.good('✓ المعادلة موزونة بأصغر الأعداد'); api.complete(cu); setTimeout(draw,700); }
    else api.warn('موزونة، لكن استعمل أصغر الأعداد الصحيحة.'); };
  const t=setInterval(()=>{ const cu=api.cur(); const k=cu?+cu.slice(1)-1:E.length; if(k!==ei) draw(); },300);
  draw();
  return {destroy(){ clearInterval(t); }};
};
const sortScene=(items,bins,hint,asks,fmt)=>function(stage,api){ const t=C.binSort(stage,api,{items,bins,hint,asks,fmt}); return {destroy(){ clearInterval(t); }}; };
S.rxntype=sortScene([['NH3 + HCl → NH4Cl','a','ص74'],['2HgO → 2Hg + O2','b','ص74'],['2Ca + O2 → 2CaO','c','ص74'],['Zn + CuSO4 → ZnSO4 + Cu','d','ص75'],['AgNO3 + HCl → AgCl + HNO3','e','ص75'],['2NaCl → Cl2 + 2Na','b','ص87'],['H2 + Cl2 → 2HCl','a','ص81'],['2Mg + O2 → 2MgO','c','ص79']],
 [['a','اتحاد','#dcfce7','#22c55e'],['b','تحلل','#fee2e2','#ef4444'],['c','احتراق','#ffedd5','#f97316'],['d','استبدال أحادي','#dbeafe','#3b82f6'],['e','استبدال ثنائي','#ede9fe','#8b5cf6']],
 'الاتحاد: مادتان ← واحدة. التحلل: واحدة ← أكثر. الاحتراق: مع الأوكسجين. الاستبدال: عنصر يحل محل عنصر (ص74–75).',[{step:'s2',title:'ما الفرق بين الاتحاد والتحلل؟',opts:['الاتحاد مادتان أو أكثر ← مادة، والتحلل مادة ← أكثر','لا فرق','الاتحاد يحتاج أوكسجين','التحلل يكوّن راسباً'],ok:0,wrong:'ص74.'}],true);
S.rxnsym=sortScene([['(s)','st','ص84: الحالة الصلبة'],['(l)','st','ص84: الحالة السائلة'],['(g)','st','ص84: الحالة الغازية'],['(aq)','st','ص84: محلول مائي'],['Δ','cd','ص84: تسخين'],['Pt','cd','ص84: عامل حفاز'],['+','sp','ص84: فصل المتفاعلات'],['→','sp','ص84: بين المتفاعلات والنواتج']],
 [['st','حالة المادة','#dbeafe','#3b82f6'],['cd','ظروف التفاعل','#ffedd5','#f97316'],['sp','فواصل المعادلة','#dcfce7','#22c55e']],'الحالة تكتب بعد الصيغة، والظروف فوق السهم أو تحته (ص84).',[{step:'s2',title:'ماذا يدل الرمز (aq)؟',opts:['مذابة في الماء (محلول مائي)','غاز','صلب','تسخين'],ok:0,wrong:'ص84.'}],false);
})();
