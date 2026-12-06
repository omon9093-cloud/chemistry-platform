/* dissolve.js — العوامل المؤثرة في سرعة الذوبان (ص64–65) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.dissolve=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  const cup=(id,x,t)=>`<g id="${id}" transform="translate(${x} 200)"><path d="M-48 -70 L-42 70 Q-42 80 -32 80 H32 Q42 80 42 70 L48 -70" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3.5"/><rect x="-44" y="-30" width="88" height="106" fill="#bfdbfe" fill-opacity=".7"/><g id="${id}s"></g><text y="106" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#334155">${t}</text><text id="${id}t" y="126" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0369a1" direction="ltr"></text></g>`;
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/>`+cup('P',150,'مسحوق السكر')+cup('Q',320,'مكعب السكر')+cup('R',490,'مكعب + تحريك')
    +`<g id="go" transform="translate(320 40)" style="cursor:pointer"><rect x="-70" y="-20" width="140" height="40" rx="12" fill="#f97316"/><text y="7" text-anchor="middle" font-size="16" font-weight="800" ${FONT} fill="#fff">أضف السكر وابدأ</text></g>`;
  const cups={P:{n:60,time:4},Q:{n:1,time:14},R:{n:1,time:7}}; let started=false;
  const fill=(id)=>{ const g=$('#'+id+'s',svg); g.innerHTML=id==='P'?Array.from({length:40},(_,i)=>`<circle cx="${-30+(i%10)*6.5}" cy="${52-Math.floor(i/10)*5}" r="2.2" fill="#f8fafc" stroke="#94a3b8" stroke-width=".5"/>`).join(''):`<rect x="-14" y="42" width="28" height="28" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/>`; };
  $('#go',svg).onclick=()=>{ if(api.cur()==='s1'){ ['P','Q','R'].forEach(fill); api.complete('s1'); } else if(api.cur()==='s2'&&!started){ started=true;
      let fin=0; ['P','Q','R'].forEach(id=>{ const T=cups[id].time*1000/2; kit.anim(T,(e,k)=>{ $('#'+id+'s',svg).setAttribute('opacity',1-k); $('#'+id+'t',svg).textContent=Math.round(e/1000*2)+' ث'; },()=>{ $('#'+id+'s',svg).innerHTML=''; $('#'+id+'t',svg).textContent=cups[id].time+' ث'; if(++fin===3) api.complete('s2'); }); }); }
    else api.wrongStep(); };
  const t=kit.onStep(stage,api,{
    s3:()=>kit.ask(api,'q3','أيّ الأكواب ذاب فيه السكر أسرع؟ ولماذا؟',['مسحوق السكر لأن مساحة سطحه أكبر','مكعب السكر لأنه أثقل','كلها بالسرعة نفسها','المكعب لأنه أكبر'],0,'s3','ص64: كلما زادت مساحة السطح زادت السرعة.'),
    s4:()=>kit.ask(api,'q4','ما أثر التحريك في سرعة الذوبان؟',['يزيدها','يقللها','لا أثر','يوقفها'],0,'s4','قارن الكوب الثاني والثالث (ص64).'),
    s5:()=>kit.ask(api,'q5','ما أثر رفع درجة الحرارة في ذوبان الغاز في السائل؟',['يزيد ذوبانيته','يقلل ذوبانيته','لا أثر','يحوله إلى صلب'],1,'s5','ص65.') });
  return {destroy(){ clearInterval(t); }};
};
})();
