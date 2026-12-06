/* neutralize.js — نشاط تفاعل التعادل (ص88–89) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.neutralize=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 420'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="420" fill="#f8fafc"/>
  <g id="stand"><rect x="90" y="388" width="170" height="10" rx="4" fill="#475569"/><rect x="170" y="40" width="8" height="350" fill="#64748b"/></g>
  <g id="bur" transform="translate(300 40)"><rect x="-12" y="0" width="24" height="170" rx="4" fill="#fff" fill-opacity=".6" stroke="#475569" stroke-width="3"/><rect id="bl" x="-9" y="10" width="18" height="150" fill="#fde68a" fill-opacity=".5"/><path d="M-6 170 H6 V190 L0 200 L-6 190Z" fill="#475569"/><text y="-8" text-anchor="middle" font-size="12" font-weight="800" ${FONT} fill="#334155">HCl مخفف</text></g>
  <g id="drops"></g>
  <g id="flask" transform="translate(300 300)"><path d="M-14 -60 V-20 L-60 70 Q-66 88 -48 88 H48 Q66 88 60 70 L14 -20 V-60" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3.5"/><path id="fl" d="M-44 40 L-58 72 Q-62 86 -48 86 H48 Q62 86 58 72 L44 40Z" fill="#e5e7eb" fill-opacity=".85"/><text y="112" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#334155">محلول NaOH</text></g>
  <g id="bphe" transform="translate(500 70)" style="cursor:pointer"><rect x="-70" y="-20" width="140" height="40" rx="12" fill="#fce7f3" stroke="#ec4899" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#9d174d">أضف فينولنفثالين</text></g>
  <g id="badd" transform="translate(500 125)" style="cursor:pointer"><rect x="-70" y="-20" width="140" height="40" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#1e40af">أضف قطرة HCl</text></g>
  <g id="bpp" transform="translate(500 180)" style="cursor:pointer"><rect x="-70" y="-20" width="140" height="40" rx="12" fill="#f1f5f9" stroke="#64748b" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#334155">اختبر بالورقتين</text></g>
  <g id="bht" transform="translate(500 235)" style="cursor:pointer"><rect x="-70" y="-20" width="140" height="40" rx="12" fill="#fee2e2" stroke="#ef4444" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#991b1b">سخّن حتى يتبخر الماء</text></g>
  <text id="cnt" x="500" y="285" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0f172a"></text><g id="paper"></g><g id="salt"></g>`;
  let n=0, phe=false, neutral=false;
  const fl=$('#fl',svg);
  $('#bphe',svg).onclick=()=>{ if(api.cur()!=='s1'){ api.wrongStep(); return; } phe=true; fl.setAttribute('fill','#ec4899'); api.complete('s1'); };
  $('#badd',svg).onclick=()=>{ if(api.cur()!=='s2'){ api.wrongStep(); return; } if(!phe) return; if(neutral) return; n++; $('#cnt',svg).textContent='عدد القطرات: '+n;
    const d=kit.el('circle',{cx:300,cy:236,r:4,fill:'#3b82f6'}); $('#drops',svg).appendChild(d); kit.anim(450,(e,k)=>d.setAttribute('cy',236+k*62),()=>d.remove());
    const k=Math.min(1,n/8); const r=Math.round(236+(229-236)*k), g=Math.round(72+(231-72)*k), b=Math.round(153+(235-153)*k); fl.setAttribute('fill',`rgb(${r},${g},${b})`);
    if(n>=8){ neutral=true; fl.setAttribute('fill','#e5e7eb'); api.good('اختفى اللون الوردي: وصلنا إلى التعادل!'); api.complete('s2'); } };
  $('#bpp',svg).onclick=()=>{ if(api.cur()!=='s3'){ api.wrongStep(); return; } $('#paper',svg).innerHTML=`<rect x="380" y="330" width="46" height="18" fill="#2563eb"/><rect x="440" y="330" width="46" height="18" fill="#ef4444"/><text x="403" y="366" text-anchor="middle" font-size="12" font-weight="800" ${FONT} fill="#334155">الزرقاء: لم تتغير</text><text x="463" y="382" text-anchor="middle" font-size="12" font-weight="800" ${FONT} fill="#334155">الحمراء: لم تتغير</text>`; api.complete('s3'); };
  $('#bht',svg).onclick=()=>{ if(api.cur()!=='s4'){ api.wrongStep(); return; } kit.anim(2400,(e,k)=>{ fl.setAttribute('opacity',1-k*.9); },()=>{ fl.setAttribute('opacity','0'); $('#salt',svg).innerHTML=Array.from({length:24},(_,i)=>`<rect x="${252+(i%12)*8}" y="${78-Math.floor(i/12)*7}" width="6" height="6" fill="#fff" stroke="#94a3b8" stroke-width=".8" transform="translate(0 295)"/>`).join('')+`<text x="300" y="414" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#0f172a">ملح الطعام NaCl</text>`; api.complete('s4'); }); };
  const t=kit.onStep(stage,api,{
    s5:()=>kit.ask(api,'q5','ما ناتج تفاعل التعادل بين HCl و NaOH؟',['ملح وماء','غاز وماء','حامض جديد','قاعدة جديدة'],0,'s5','ص89.'),
    s6:()=>kit.ask(api,'q6','ما التفاعل الأيوني الذي يكوّن الماء في التعادل؟',['H⁺ + OH⁻ → H₂O','Na⁺ + Cl⁻ → H₂O','H⁺ + Cl⁻ → NaCl','Na⁺ + OH⁻ → HCl'],0,'s6','ص89.') });
  return {destroy(){ clearInterval(t); }};
};
})();
