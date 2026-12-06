/* saltnames.js — تسمية الأملاح (ص91) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
const SUBS='₀₁₂₃₄₅₆₇₈₉';
const fx=s=>s.replace(/([A-Za-z\)])(\d+)/g,(m,a,d)=>a+d.split('').map(x=>SUBS[+x]).join(''));
C.labScenes.saltnames=function(stage,api){
  const sets=[
   ['s1','أملاح اللافلز الواحد: اسم اللافلز + يد + اسم الفلز',[['KI','يوديد البوتاسيوم'],['NaCl','كلوريد الصوديوم'],['FeCl2','كلوريد الحديد II']],['يوديد البوتاسيوم','كلوريد الصوديوم','كلوريد الحديد II','يوديك البوتاسيوم','كلوريك الصوديوم']],
   ['s2','أملاح المجموعات الذرية: اسم المجموعة + اسم الفلز',[['Na2CO3','كربونات الصوديوم'],['AgNO3','نترات الفضة'],['NaHCO3','كربونات الصوديوم الهيدروجينية'],['NaNO3','نترات الصوديوم'],['(NH4)3PO4','فوسفات الأمونيوم'],['CaCO3','كربونات الكالسيوم'],['NH4NO3','نترات الأمونيوم'],['BaSO4','كبريتات الباريوم']],['كربونات الصوديوم','نترات الفضة','كربونات الصوديوم الهيدروجينية','نترات الصوديوم','فوسفات الأمونيوم','كربونات الكالسيوم','نترات الأمونيوم','كبريتات الباريوم']]];
  stage.innerHTML='<div id="nm" style="padding:14px;direction:rtl"></div>'; const box=$('#nm',stage);
  const state={}; sets.forEach(s=>state[s[0]]={i:0,ok:0,done:false});
  const draw=()=>{ const cur=api.cur(); const s=sets.find(x=>x[0]===cur);
    if(!s){ box.innerHTML='<div style="text-align:center;padding:24px;font-weight:700">أحسنت! أكملت التسمية.</div>'; return; }
    const st=state[s[0]], it=s[2][st.i]; if(!it){ return; }
    const opts=s[3].slice().sort(()=>Math.random()-.5);
    box.innerHTML=`<div style="font-weight:700;margin-bottom:10px;color:#475569">${s[1]}</div><div style="text-align:center;font-size:34px;font-weight:800;direction:ltr;margin:12px 0;color:#0f172a">${fx(it[0])}</div><div style="text-align:center;margin-bottom:8px;font-weight:700">ما اسمه؟ (${st.i+1}/${s[2].length})</div><div class="chips">`+opts.map(o=>`<button class="chipb" data-n="${o}">${o}</button>`).join('')+'</div>';
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(b.dataset.n===it[1]){ C.sfx&&C.sfx('ok'); api.good('✓ صحيح: '+it[1]); st.i++; if(st.i>=s[2].length){ api.complete(s[0]); setTimeout(draw,200); } else draw(); } else { api.warn('ليس صحيحاً، راجع القاعدة وأعد المحاولة.'); } }); };
  const t=kit.onStep(stage,api,{ s1:draw,s2:draw,
    s3:()=>{ box.innerHTML=''; kit.ask(api,'q3','أي الملحين هيدروجيني؟',['NaHSO₄','Na₂SO₄','NaCl','CaCl₂'],0,'s3','يحتفظ الملح الهيدروجيني ببعض هيدروجين الحامض (ص90).'); },
    s4:()=>{ box.innerHTML=''; kit.ask(api,'q4','ملح ينتج من تفاعل حامض مع قاعدة، ما التفاعل؟',['تفاعل التعادل','تفاعل التفكك','تفاعل الاتحاد','الاحتراق'],0,'s4','ص89.'); } });
  draw();
  return {destroy(){ clearInterval(t); }};
};
})();
