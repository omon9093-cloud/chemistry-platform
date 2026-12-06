/* teaph.js — نشاط الشاي (ص87) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.teaph=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  const cup=(id,x,lab)=>`<g id="${id}" transform="translate(${x} 215)"><path d="M-52 -70 L-44 60 Q-44 72 -32 72 H32 Q44 72 44 60 L52 -70" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3.5"/><rect id="${id}l" x="-47" y="-35" width="94" height="104" fill="#b45309" fill-opacity=".85"/><text y="100" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0f172a">${lab}</text><text id="${id}t" y="122" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0369a1"></text></g>`;
  const btn=(id,x,t,c,s)=>`<g id="${id}" transform="translate(${x} 48)" style="cursor:pointer"><rect x="-80" y="-24" width="160" height="48" rx="13" fill="${c}" stroke="${s}" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0f172a">${t}</text></g>`;
  svg.innerHTML='<rect width="640" height="380" fill="#f8fafc"/>'+cup('c1',120,'شاي + عصير ليمون')+cup('c2',320,'شاي + صودا الخبز')+cup('c3',520,'شاي + ماء')
    +btn('b1',120,'أضف عصير الليمون','#fef9c3','#eab308')+btn('b2',320,'أضف صودا الخبز','#dbeafe','#3b82f6')+btn('b3',520,'أضف الماء','#e0f2fe','#0ea5e9');
  const go=(c,step,col,txt)=>{ if(api.cur()!==step){ api.wrongStep(); return; } kit.anim(1300,(e,k)=>{ $('#'+c+'l',svg).setAttribute('fill',col(k)); },()=>{ $('#'+c+'t',svg).textContent=txt; api.complete(step); }); };
  const mix=(a,b,k)=>{ const p=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)); const A=p(a),B=p(b); return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')+')'; };
  $('#b1',svg).onclick=()=>go('c1','s1',k=>mix('#b45309','#f0b45a',k),'أفتح');
  $('#b2',svg).onclick=()=>go('c2','s2',k=>mix('#b45309','#5c2d08',k),'أغمق');
  $('#b3',svg).onclick=()=>go('c3','s3',k=>mix('#b45309','#b45309',k),'لا يتغير');
  const t=kit.onStep(stage,api,{
    s4:()=>kit.ask(api,'q4','ما الذي يميّز الحامض عن القاعدة في هذا النشاط؟',['الحامض يفتّح لون الشاي والقاعدة تغمّقه','الحامض يغمّق والقاعدة تفتّح','كلاهما لا يغيّر','الماء يغيّر اللون'],0,'s4','ص87.'),
    s5:()=>kit.ask(api,'q5','لماذا لم يتغير لون الشاي مع الماء؟',['الماء محلول متعادل','الماء حامض','الماء قاعدة','الماء ملح'],0,'s5','ص87.') });
  return {destroy(){ clearInterval(t); }};
};
})();
