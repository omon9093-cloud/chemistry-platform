/* rust.js — نشاط ص36: تجربة صدأ الحديد (محاكاة مختصرة لأسبوع) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
const TUBES=[
 {t:'هواء فقط',lv:1,txt:'صدأ قليل'},
 {t:'مادة ماصة للرطوبة',lv:0,txt:'لا صدأ'},
 {t:'ماء مقطر',lv:2,txt:'صدأ واضح'},
 {t:'ماء مغلي + زيت',lv:0,txt:'لا صدأ'},
 {t:'ماء مقطر + ملح',lv:3,txt:'صدأ كثير'}];
const X=i=>70+i*125;
C.labScenes.rust=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 400'}); stage.appendChild(svg);
  let g=`<rect width="640" height="400" fill="#f8fafc"/><rect x="20" y="318" width="600" height="8" rx="4" fill="#cbd5e1"/>`;
  TUBES.forEach((tb,i)=>{ const x=X(i);
    let fillc='';
    if(i===2) fillc=`<rect x="-28" y="-60" width="56" height="150" fill="#bfdbfe" opacity=".75"/>`;
    if(i===3) fillc=`<rect x="-28" y="-60" width="56" height="150" fill="#dbeafe" opacity=".8"/><rect x="-28" y="-60" width="56" height="26" fill="#fde68a" opacity=".95"/>`;
    if(i===4) fillc=`<rect x="-28" y="-60" width="56" height="150" fill="#bfdbfe" opacity=".75"/>`+[-18,-6,8,20,-12,14].map((d,k)=>`<rect x="${d}" y="${74-(k%2)*6}" width="7" height="7" fill="#fff" stroke="#cbd5e1"/>`).join('');
    if(i===1) fillc=[-18,-6,8,20,-12,14].map((d,k)=>`<circle cx="${d}" cy="${80-(k%2)*7}" r="5" fill="#f1f5f9" stroke="#94a3b8"/>`).join('');
    g+=`<g id="tb${i}" transform="translate(${x} 200)" style="cursor:pointer"><rect x="-32" y="-84" width="64" height="184" rx="10" fill="#fff" fill-opacity=".5" stroke="#64748b" stroke-width="3"/><g>${fillc}</g>
      <g id="nail${i}" opacity="0"><rect x="-3" y="-40" width="6" height="110" rx="2" fill="#64748b" stroke="#334155"/><rect x="-10" y="-46" width="20" height="8" rx="3" fill="#64748b" stroke="#334155"/><g id="rs${i}" opacity="0" stroke="#b45309" stroke-linecap="round"><path d="M-6 -20 L6 -12 M-7 8 L7 16 M-6 34 L6 42 M-5 -2 L5 4" stroke-width="5"/><path d="M-8 -38 h16" stroke-width="5"/></g></g>
      <rect id="st${i}" x="-34" y="-96" width="68" height="14" rx="4" fill="#92400e" opacity="${i===1?1:0}"/>
      <text id="no${i}" y="-108" text-anchor="middle" font-size="18" font-weight="800" ${FONT} fill="#0f172a" opacity="0">${i+1}</text></g>
      <text x="${x}" y="345" text-anchor="middle" font-size="12" font-weight="700" ${FONT} fill="#334155">${tb.t}</text>
      <text id="res${i}" x="${x}" y="366" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#b45309" opacity="0">${tb.txt}</text>`; });
  g+=`<g id="nsrc" transform="translate(50 40)" style="cursor:grab"><rect x="-38" y="-24" width="76" height="46" rx="12" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2.5"/><rect x="-3" y="-16" width="6" height="30" rx="2" fill="#64748b" stroke="#334155"/><rect x="-10" y="-20" width="20" height="6" rx="3" fill="#64748b" stroke="#334155"/><text y="36" text-anchor="middle" font-size="12" font-weight="700" ${FONT} fill="#334155">مسمار</text></g>
   <g id="numbtn" transform="translate(205 38)" style="cursor:pointer"><rect x="-62" y="-20" width="124" height="40" rx="12" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#92400e">ترقيم الأنابيب</text></g>
   <g id="waitbtn" transform="translate(365 38)" style="cursor:pointer"><rect x="-70" y="-20" width="140" height="40" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#075985">مرور أسبوع ⏳</text></g>
   <g id="lens" transform="translate(560 40)" style="cursor:grab"><circle r="24" fill="#e0f2fe" fill-opacity=".6" stroke="#0369a1" stroke-width="5"/><path d="M18 18 L42 44" stroke="#78350f" stroke-width="7" stroke-linecap="round"/><text y="52" x="-6" text-anchor="middle" font-size="12" font-weight="700" ${FONT} fill="#334155">عدسة مكبرة</text></g>
   <text id="day" x="320" y="388" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#475569">اليوم 0</text>`;
  svg.innerHTML=g;
  const placed=new Set(), seen=new Set(); let numbered=false, waited=false;
  const put=i=>{ if(placed.has(i)) return; placed.add(i); $('#nail'+i,svg).setAttribute('opacity','1'); if(placed.size===5) api.complete('s1'); };
  const near=p=>{ for(let i=0;i<5;i++){ if(Math.abs(p.x-X(i))<58&&Math.abs(p.y-200)<130) return i; } return -1; };
  TUBES.forEach((_,i)=>{ $('#tb'+i,svg).addEventListener('click',()=>{
    const s=api.cur();
    if(s==='s1') put(i);
    else if(s==='s4'){ if(!waited){ return; } inspect(i); }
    else if(s) api.wrongStep(); }); });
  kit.drag(svg,$('#nsrc',svg),{ onTap:()=>{ if(api.cur()!=='s1'){ api.wrongStep(); return; } api.hint('اسحب المسمار إلى أنبوب، أو اضغط على الأنبوب نفسه.'); },
    onDrop:p=>{ if(api.cur()!=='s1'){ api.wrongStep(); return false; } const i=near(p); if(i>=0){ put(i); } return false; } });
  $('#numbtn',svg).onclick=()=>{ if(api.cur()!=='s2'){ api.wrongStep(); return; } TUBES.forEach((_,i)=>$('#no'+i,svg).setAttribute('opacity','1')); numbered=true; api.complete('s2'); };
  $('#waitbtn',svg).onclick=()=>{ if(api.cur()!=='s3'){ api.wrongStep(); return; } if(waited) return; waited=true;
    kit.anim(3200,(e,k)=>{ $('#day',svg).textContent='اليوم '+Math.round(k*7); TUBES.forEach((tb,i)=>{ const r=$('#rs'+i,svg); r.setAttribute('opacity',tb.lv? Math.min(1,k*tb.lv/3):0); }); },()=>{ api.complete('s3'); }); };
  const inspect=i=>{ seen.add(i); const r=$('#res'+i,svg); r.setAttribute('opacity','1'); if(TUBES[i].lv===0) r.setAttribute('fill','#15803d');
    if(seen.size===5) setTimeout(()=>api.complete('s4'),300); };
  kit.drag(svg,$('#lens',svg),{ onTap:()=>{ if(api.cur()!=='s4'){ api.wrongStep(); return; } api.hint('اسحب العدسة إلى كل أنبوب (أو اضغط على الأنبوب) لتفحص المسمار.'); },
    onDrop:p=>{ if(api.cur()!=='s4'){ api.wrongStep(); return false; } const i=near(p); if(i>=0) inspect(i); return false; } });
  const t=kit.onStep(stage,api,{
    s5:()=>kit.ask(api,'q5','ما العاملان اللذان يسببان الصدأ حسب استنتاج الكتاب؟',['الماء (الرطوبة) والهواء (الأوكسجين)','الضوء والحرارة','الزيت والملح','الظلام والبرودة'],0,'s5','انظر: الأنابيب التي لم تصدأ هي التي حُرم المسمار فيها من الرطوبة أو من الهواء.'),
    s6:()=>kit.ask(api,'q6','أي المسامير صدأ بأسرع صورة وأكثرها؟',['المسمار في الماء المقطر مع الملح','المسمار في المادة الماصة للرطوبة','المسمار في الماء المغلي مع الزيت','لا فرق بينها'],0,'s6','لاحظ الأنبوب الذي ظهر فيه أكثر صدأ.')});
  return {destroy(){ clearInterval(t); }};
};
})();
