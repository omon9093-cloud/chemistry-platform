/* indicators.js — الدلائل الكيميائية (ص83–84) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.indicators=function(stage,api){
  const IND=[['lit','ورقة زهرة الشمس','#2563eb'],['phe','الفينولنفثالين','#e5e7eb'],['mo','المثيل البرتقالي','#f59e0b']];
  const RES={lit:{a:['#ef4444','أحمر'],b:['#2563eb','أزرق']},phe:{a:['#f8fafc','عديم اللون'],b:['#ec4899','وردي']},mo:{a:['#ef4444','أحمر'],b:['#facc15','أصفر']}};
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  let h='<rect width="640" height="380" fill="#f8fafc"/>';
  [['a','محلول حامضي (HCl)',190],['b','محلول قاعدي (NaOH)',450]].forEach(([k,t,x])=>{ h+=`<g id="bk_${k}" transform="translate(${x} 250)" style="cursor:pointer"><path d="M-55 -80 L-48 70 Q-48 82 -36 82 H36 Q48 82 48 70 L55 -80" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="4"/><rect id="lq_${k}" x="-51" y="-30" width="102" height="108" fill="#e5e7eb" fill-opacity=".55"/><text y="112" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0f172a">${t}</text><text id="rs_${k}" y="134" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#0369a1"></text></g>`; });
  IND.forEach((d,i)=>{ const x=130+i*190; h+=`<g class="ind" data-k="${d[0]}" transform="translate(${x} 48)" style="cursor:pointer"><rect id="ib_${d[0]}" x="-82" y="-26" width="164" height="52" rx="13" fill="#fff" stroke="#94a3b8" stroke-width="2.5"/><circle cx="-58" cy="0" r="10" fill="${d[2]}" stroke="#64748b"/><text x="10" y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0f172a">${d[1]}</text></g>`; });
  svg.innerHTML=h; let sel=null; const done={lit:{},phe:{},mo:{}};
  const reset=()=>{ ['a','b'].forEach(k=>{ $('#lq_'+k,svg).setAttribute('fill','#e5e7eb'); $('#rs_'+k,svg).textContent=''; }); };
  svg.querySelectorAll('.ind').forEach(g=>g.onclick=()=>{ const k=g.dataset.k; const want={s1:'lit',s2:'phe',s3:'mo'}[api.cur()]; if(!want){ api.wrongStep(); return; } if(k!==want){ api.warn('اختر الدليل المطلوب في الخطوة الحالية.'); return; }
    sel=k; reset(); IND.forEach(d=>$('#ib_'+d[0],svg).setAttribute('stroke',d[0]===k?'#f97316':'#94a3b8')); api.hint('الآن اضغط على كل كأس لإضافة الدليل.'); });
  ['a','b'].forEach(k=>$('#bk_'+k,svg).onclick=()=>{ if(!sel){ api.hint('اختر دليلاً أولاً.'); return; } const r=RES[sel][k]; $('#lq_'+k,svg).setAttribute('fill',r[0]); $('#lq_'+k,svg).setAttribute('fill-opacity','.9'); $('#rs_'+k,svg).textContent=r[1]; C.sfx&&C.sfx('ok'); done[sel][k]=1;
    if(done[sel].a&&done[sel].b){ const st={lit:'s1',phe:'s2',mo:'s3'}[sel]; if(api.cur()===st){ api.good('✓ تم اختبار الدليل في الحامض والقاعدة'); sel=null; api.complete(st); } } });
  const t=kit.onStep(stage,api,{
    s4:()=>kit.ask(api,'q4','ما لون الفينولنفثالين في المحلول القاعدي؟',['وردي','عديم اللون','أصفر','أحمر'],0,'s4','ص84.'),
    s5:()=>kit.ask(api,'q5','ورقة زهرة الشمس الزرقاء في المحلول الحامضي تصبح:',['حمراء','زرقاء','خضراء','صفراء'],0,'s5','ص84.') });
  return {destroy(){ clearInterval(t); }};
};
})();
