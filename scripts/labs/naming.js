/* naming.js — تسمية الحوامض والقواعد (ص73–77) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
const SUBS='₀₁₂₃₄₅₆₇₈₉';
const fx=s=>s.replace(/([A-Za-z\)])(\d+)/g,(m,a,d)=>a+d.split('').map(x=>SUBS[+x]).join(''));
C.labScenes.naming=function(stage,api){
  const sets=[
   ['s1','الحوامض الثنائية (لا أوكسجينية): حامض + هيدرو + اللافلز + يك',[['HCl','حامض الهيدروكلوريك'],['HBr','حامض الهيدروبروميك'],['HI','حامض الهيدرويوديك'],['HF','حامض الهيدروفلوريك']],['حامض الهيدروكلوريك','حامض الهيدروبروميك','حامض الهيدرويوديك','حامض الهيدروفلوريك','حامض الكلوريك']],
   ['s2','الحوامض الأوكسجينية: (وز) للأقل و(يك) للكافي',[['H2SO3','حامض الكبريتوز'],['HNO2','حامض النتروز'],['H2SO4','حامض الكبريتيك'],['HNO3','حامض النتريك'],['H3PO4','حامض الفسفوريك']],['حامض الكبريتوز','حامض النتروز','حامض الكبريتيك','حامض النتريك','حامض الفسفوريك']],
   ['s3','القواعد: هيدروكسيد + اسم الفلز',[['KOH','هيدروكسيد البوتاسيوم'],['NaOH','هيدروكسيد الصوديوم'],['Ca(OH)2','هيدروكسيد الكالسيوم'],['Mg(OH)2','هيدروكسيد المغنيسيوم'],['LiOH','هيدروكسيد الليثيوم'],['Al(OH)3','هيدروكسيد الألمنيوم']],['هيدروكسيد البوتاسيوم','هيدروكسيد الصوديوم','هيدروكسيد الكالسيوم','هيدروكسيد المغنيسيوم','هيدروكسيد الليثيوم','هيدروكسيد الألمنيوم']]];
  stage.innerHTML='<div id="nm" style="padding:14px;direction:rtl"></div>'; const box=$('#nm',stage);
  const state={}; sets.forEach(s=>state[s[0]]={i:0,ok:0,done:false});
  const draw=()=>{ const cur=api.cur(); const s=sets.find(x=>x[0]===cur);
    if(!s){ box.innerHTML='<div style="text-align:center;padding:24px;font-weight:700">أحسنت! أكملت التسمية.</div>'; return; }
    const st=state[s[0]], it=s[2][st.i]; if(!it){ return; }
    const opts=s[3].slice().sort(()=>Math.random()-.5);
    box.innerHTML=`<div style="font-weight:700;margin-bottom:10px;color:#475569">${s[1]}</div><div style="text-align:center;font-size:34px;font-weight:800;direction:ltr;margin:12px 0;color:#0f172a">${fx(it[0])}</div><div style="text-align:center;margin-bottom:8px;font-weight:700">ما اسمه؟ (${st.i+1}/${s[2].length})</div><div class="chips">`+opts.map(o=>`<button class="chipb" data-n="${o}">${o}</button>`).join('')+'</div>';
    box.querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(b.dataset.n===it[1]){ C.sfx&&C.sfx('ok'); api.good('✓ صحيح: '+it[1]); st.i++; if(st.i>=s[2].length){ api.complete(s[0]); setTimeout(draw,200); } else draw(); } else { api.warn('ليس صحيحاً، راجع القاعدة وأعد المحاولة.'); } }); };
  const t=kit.onStep(stage,api,{ s1:draw,s2:draw,s3:draw,
    s4:()=>{ box.innerHTML=''; kit.ask(api,'q4','ما اسم المركب $Ca(OH)_2$؟',['هيدروكسيد الكالسيوم','كلوريد الكالسيوم','كربونات الكالسيوم','حامض الكالسيوم'],0,'s4','ص77.'); } });
  draw();
  return {destroy(){ clearInterval(t); }};
};
})();
