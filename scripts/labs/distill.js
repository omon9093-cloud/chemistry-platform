/* distill.js — جهاز التقطير (ص58) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.distill=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 400'}); stage.appendChild(svg);
  const lab=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="800" ${FONT} fill="#334155">${t}</text>`;
  svg.innerHTML=`<rect width="640" height="400" fill="#f8fafc"/>
  <g id="burner" transform="translate(110 322)" style="cursor:pointer"><rect x="-30" y="0" width="60" height="22" rx="6" fill="#64748b"/><path id="flame" d="M0 -2 C-16 -22 -6 -30 0 -50 C6 -30 16 -22 0 -2" fill="#f97316" opacity="0"/>${lab(100,16,'مصدر حراري')}</g>
  <g id="flask" transform="translate(110 214)" style="cursor:pointer"><circle cx="0" cy="40" r="52" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3.5"/><path id="liq" d="M-48 40 H48 A52 52 0 0 1 -48 40Z" fill="#bfdbfe" fill-opacity=".85"/><rect x="-12" y="-30" width="24" height="42" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3"/>${lab(112,60,'دورق التقطير')}</g>
  <path d="M122 188 L300 140 L470 190" fill="none" stroke="#475569" stroke-width="10" stroke-linecap="round"/>
  <path d="M122 188 L300 140 L470 190" fill="none" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"/>
  <g id="cond" transform="translate(360 170) rotate(12)"><rect x="-70" y="-18" width="140" height="36" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/>${lab(0,-26,'المكثف (ماء بارد)')}</g>
  <g id="thermo" transform="translate(110 150)"><rect x="-4" y="-40" width="8" height="64" rx="4" fill="#fff" stroke="#475569" stroke-width="2.5"/><rect id="mer" x="-2" y="20" width="4" height="0" fill="#ef4444"/><text id="tt" x="30" y="-6" font-size="14" font-weight="800" ${FONT} fill="#ef4444" direction="ltr">25°</text>${lab(0,-48,'محرار')}</g>
  <g id="recv" transform="translate(520 280)"><path d="M-36 -40 L-44 60 H44 L36 -40Z" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3.5"/><rect id="rw" x="-40" y="60" width="80" height="0" fill="#dbeafe"/>${lab(0,84,'دورق الاستقبال')}</g>
  <g id="drops"></g><g id="steam"></g>`;
  let heated=false, done=false, T=25;
  const setT=t=>{ $('#tt',svg).textContent=Math.round(t)+'°'; $('#mer',svg).setAttribute('height',Math.min(60,(t-25)*0.8)); $('#mer',svg).setAttribute('y',20-Math.min(60,(t-25)*0.8)); };
  $('#burner',svg).onclick=$('#flask',svg).onclick=()=>{
    if(api.cur()==='s1'){ $('#flame',svg).setAttribute('opacity','1'); heated=true; api.complete('s1'); }
    else if(api.cur()==='s2'&&heated&&!done){ done=true;
      kit.anim(6000,(e,k)=>{ T=25+75*Math.min(1,k*1.6); setT(T);
        const hv=Math.max(0,(k-.3)/.7);
        $('#liq',svg).setAttribute('opacity',1-hv*.6);
        $('#steam',svg).innerHTML=k>.3?Array.from({length:5},(_,i)=>`<circle cx="${130+((k*300+i*50)%330)}" cy="${215-((k*300+i*50)%330)*.2}" r="3" fill="#cbd5e1" opacity=".8"/>`).join(''):'';
        $('#drops',svg).innerHTML=k>.6?`<circle cx="470" cy="${200+((k*40)%1)*60}" r="3.5" fill="#60a5fa"/>`:'';
        const rw=Math.max(0,(k-.6)/.4)*70; $('#rw',svg).setAttribute('y',60-rw); $('#rw',svg).setAttribute('height',rw); },
        ()=>{ $('#steam',svg).innerHTML=''; $('#drops',svg).innerHTML=''; $('#flame',svg).setAttribute('opacity','0'); api.complete('s2'); }); }
    else if(api.cur()==='s2'&&!heated) api.hint('ابدأ بتشغيل مصدر الحرارة.');
    else if(api.cur()!=='s1'&&api.cur()!=='s2') api.wrongStep(); };
  const t=kit.onStep(stage,api,{
    s3:()=>kit.ask(api,'q3','أين يتجمع الماء المقطّر؟',['في دورق التقطير','في دورق الاستقبال','في المحرار','في المكثف دائماً'],1,'s3','راجع ص58.'),
    s4:()=>kit.ask(api,'q4','ما وظيفة المكثف؟',['تسخين البخار','تبريد البخار ليتحول إلى سائل','قياس الحرارة','حفظ الماء'],1,'s4','التكاثف يحتاج إلى تبريد.'),
    s5:()=>kit.ask(api,'q5','تعتمد عملية التقطير على الاختلاف في:',['اللون','درجة الغليان','الحجم','الكتلة'],1,'s5','ص58.') });
  return {destroy(){ clearInterval(t); }};
};
})();
