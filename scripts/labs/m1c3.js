/* m1c3.js — مختبرات الفصل الثالث (الصف الأول المتوسط) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, S=C.labScenes;
const NAME={H:'الهيدروجين',He:'الهيليوم',Li:'الليثيوم',Be:'البريليوم',B:'البورون',C:'الكاربون',N:'النتروجين',O:'الأوكسجين',F:'الفلور',Ne:'النيون',Na:'الصوديوم',Mg:'المغنيسيوم',Al:'الألمنيوم',Si:'السيليكون',P:'الفسفور',S:'الكبريت',Cl:'الكلور',Ar:'الأرغون',K:'البوتاسيوم',Ca:'الكالسيوم',Fe:'الحديد',Cu:'النحاس',Zn:'الخارصين',Br:'البروم',Kr:'الكربتون',Hg:'الزئبق',Ag:'الفضة',Au:'الذهب',Pb:'الرصاص',Ge:'الجرمانيوم',As:'الزرنيخ',Sb:'الأنتيمون',Po:'البولونيوم',Ni:'النيكل',I:'اليود',Xe:'الزينون',Rn:'الرادون'};
const GRP=g=>g;
/* مستكشف الجدول الدوري: lab.cfg.targets=[{s,q}] — يضغط الطالب على العنصر المطلوب */
S.ptfind=function(stage,api,lab){
  const T=lab.cfg.targets; const wrap=document.createElement('div'); wrap.style.cssText='background:#f8fafc;border-radius:14px;padding:8px;text-align:center';
  wrap.innerHTML='<div class="pq" style="font-weight:800;margin:4px 0;color:#0f172a;min-height:26px"></div><div class="pf"></div><div class="pi" style="margin-top:6px;font-weight:700;background:#fff;border:2px solid #cbd5e1;border-radius:12px;padding:8px;min-height:44px">اضغط على أي عنصر لترى موقعه</div>';
  stage.appendChild(wrap); const pf=$('.pf',wrap), pi=$('.pi',wrap), pq=$('.pq',wrap);
  pf.innerHTML=C.fig.make({name:'ptable',args:{},alt:'الجدول الدوري'});
  const cell=s=>C.PT.cells.find(c=>c.s===s);
  const upd=()=>{ const cu=api.cur(); const k=cu?+cu.slice(1)-1:T.length; pq.textContent=T[k]?T[k].q:'أحسنت!'; };
  const poll=setInterval(()=>{ if(api.cur()) upd(); },300);
  pf.addEventListener('click',e=>{ const g=e.target.closest('[data-s]'); if(!g) return; const c=cell(g.dataset.s); if(!c) return;
    const cls=C.PT.CLS[c.cls]; const pos=c.f?'ضمن سلسلة اللانثنيدات/الأكتينيدات (خارج الدورات الرئيسة)':('الدورة '+C.ar(Math.floor(c.p))+' — الزمرة '+C.ar(c.g));
    pi.innerHTML='<b style="font-size:1.2em">'+c.s+'</b> ('+(NAME[c.s]||'')+') — العدد الذري '+C.ar(c.z)+' — '+pos+' — '+cls;
    const cur=api.cur(); const k=cur?+cur.slice(1)-1:-1; if(!T[k]) return;
    if(c.s===T[k].s){ C.sfx('ok'); api.good('✓ صحيح: '+c.s+' — '+pos); api.complete(cur); upd(); }
    else api.warn('ليس هذا العنصر المطلوب، تأمل الدورة (الصف) والزمرة (العمود).'); });
  upd();
  return {destroy(){ clearInterval(poll); }};
};
const sortScene=(items,bins,hint,asks,fmt)=>function(stage,api){
  const t=C.binSort(stage,api,{items,bins,hint,asks,fmt}); return {destroy(){ clearInterval(t); }};
};
const B3=[['f','فلزات','#dbeafe','#3b82f6'],['n','لافلزات','#dcfce7','#22c55e'],['m','أشباه فلزات','#ffedd5','#f97316']];
S.ptclass=sortScene([['الحديد Fe','f','ص57'],['النحاس Cu','f','ص57'],['الصوديوم Na','f','ص59'],['الألمنيوم Al','f','ص57'],['الكبريت S','n','ص61'],['الأوكسجين O','n','ص61'],['النتروجين N','n','ص61'],['الكلور Cl','n','ص61'],['البورون B','m','ص62'],['السيليكون Si','m','ص62']],B3,'الفلزات يسار الخط المتعرج واللافلزات يمينه وأشباه الفلزات عليه (ص56).',[{step:'s2',title:'ما موقع الفلزات في الجدول؟',opts:['يسار الخط المتعرج','يمين الخط المتعرج','على الخط المتعرج','وسط الجدول فقط'],ok:0,wrong:'ص56.'}]);
S.ptperiod=sortScene([['H','a','ص52'],['He','a','ص52'],['Li','b','ص52'],['Be','b','ص52'],['B','b','ص53'],['C','b','ص53'],['N','b','ص53'],['O','b','ص53'],['F','b','ص53'],['Ne','b','ص53']],[['a','الدورة الأولى','#dbeafe','#3b82f6'],['b','الدورة الثانية','#fef3c7','#f59e0b']],'الدورة الأولى فيها عنصران، والثانية بعدها ثمانية عناصر (ص52–53).',[{step:'s2',title:'ماذا يحدد رقم الدورة؟',opts:['عدد المدارات الإلكترونية','عدد الإلكترونات الخارجية','الكتلة الذرية','الحالة الفيزيائية'],ok:0,wrong:'ص52.'}],false);
S.ptfamily=sortScene([['Li ليثيوم','a','ص59'],['Na صوديوم','a','ص59'],['K بوتاسيوم','a','ص59'],['Be بريليوم','b','ص59'],['Mg مغنيسيوم','b','ص59'],['Ca كالسيوم','b','ص59'],['F فلور','c','ص66'],['Cl كلور','c','ص66'],['Br بروم','c','ص66'],['He هيليوم','d','ص66'],['Ne نيون','d','ص66'],['Ar أرغون','d','ص66']],[['a','فلزات قلوية','#fee2e2','#ef4444'],['b','قلوية ترابية','#fef3c7','#f59e0b'],['c','هالوجينات','#dcfce7','#22c55e'],['d','غازات خاملة','#e0e7ff','#6366f1']],'الزمرة 1 قلوية، 2 ترابية، 7 هالوجينات، 8 خاملة (ص59–66).',[{step:'s2',title:'ماذا تعني كلمة هالوجين؟',opts:['مكوّن الأملاح','مكوّن الماء','خامل','سريع الاشتعال'],ok:0,wrong:'ص66.'}],false);
})();
