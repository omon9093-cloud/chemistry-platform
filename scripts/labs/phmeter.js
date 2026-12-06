/* phmeter.js — مقياس pH وورقة الكاشف العام (ص85–86) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
const COL=['#dc2626','#ea580c','#f97316','#facc15','#eab308','#a3c928','#65b72f','#16a34a','#14b8a6','#3b82f6','#4f46e5','#7c3aed','#9333ea','#a855f7','#c084fc'];
const ITEMS=[['بطارية',0],['حامض المعدة',1],['ليمون',2],['خل',3],['طماطة',4],['قهوة',5],['حليب',6],['ماء',7],['دم',8],['صودا الخبز',9],['مضاد حموضة',10],['محلول الأمونيا',11],['صابون',12],['مبيض الملابس',13],['منظف الصرف الصحي',14]];
const TASK={s1:'خل',s2:'ماء',s3:'صابون',s4:'ليمون'};
C.labScenes.phmeter=function(stage,api){
  stage.innerHTML=`<div id="pm" style="padding:14px;direction:rtl"><p id="ptask" class="center" style="font-size:18px;font-weight:800;margin:0 0 8px"></p><div class="chips" id="pc"></div>
  <div id="pstrip" style="display:flex;gap:2px;margin:14px 0 4px;direction:ltr">${COL.map((c,i)=>`<div data-i="${i}" style="flex:1;height:34px;background:${c};color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;border-radius:4px;opacity:.45">${i}</div>`).join('')}</div>
  <div class="row" style="justify-content:space-between;font-size:12px;font-weight:800"><span style="color:#7c3aed">أكثر قاعدية</span><span style="color:#16a34a">متعادل</span><span style="color:#dc2626">أكثر حامضية</span></div>
  <div id="pres" class="panel" style="margin-top:12px;text-align:center"></div></div>`;
  const root=$('#pm',stage);
  $('#pc',root).innerHTML=ITEMS.map((x,i)=>`<button class="chipb" data-i="${i}">${x[0]}</button>`).join('');
  const task=()=>{ const t=TASK[api.cur()]; $('#ptask',root).innerHTML=t?`اغمس ورقة الكاشف العام في: <b>${t}</b>`:'أحسنت! أتممت الاختبارات.'; };
  task();
  const t0=setInterval(()=>{ if(!document.body.contains(stage)){ clearInterval(t0); return; } task(); },300);
  root.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ const it=ITEMS[+b.dataset.i]; const ph=it[1];
    root.querySelectorAll('#pstrip div').forEach((d,i)=>d.style.opacity=i===ph?'1':'.3');
    const kind=ph<7?'حامضي':ph>7?'قاعدي':'متعادل';
    $('#pres',root).innerHTML=`<div style="font-size:18px;font-weight:800;margin-bottom:6px">${it[0]}</div><div style="display:inline-block;width:70px;height:26px;border-radius:6px;background:${COL[ph]};vertical-align:middle"></div> <b dir="ltr" style="font-size:20px">pH = ${ph}</b> — ${kind}`;
    const want=TASK[api.cur()]; if(want){ if(it[0]===want){ api.good('✓ '+it[0]+': pH = '+ph+' ('+kind+')'); api.complete(api.cur()); } else api.warn('هذه ليست المادة المطلوبة الآن، لكن يمكنك استكشاف قيمتها.'); } });
  const t=kit.onStep(stage,api,{
    s5:()=>kit.ask(api,'q5','أي المحاليل التالية أكثر حامضية؟',['pH = 1','pH = 7','pH = 9','pH = 13'],0,'s5','كلما قل pH زادت الحموضة (ص86).'),
    s6:()=>kit.ask(api,'q6','المحلول الذي قيمة pH له 7 يكون:',['متعادلاً','حامضياً','قاعدياً','ملحياً'],0,'s6','ص85.') });
  return {destroy(){ clearInterval(t); clearInterval(t0); }};
};
})();
