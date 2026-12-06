/* ch2kit.js — أدوات مشتركة لمشاهد مختبر الفصل الثاني */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
kit.FONT='font-family="Cairo,Tahoma,sans-serif"';
/* أداة قابلة للسحب إلى منطقة هدف، وتعمل أيضاً بالنقر (تنفّذ الفعل مباشرةً) */
kit.tool=function(svg,node,zone,act){
  kit.drag(svg,node,{
    onTap:()=>{ act(true); },
    onDrop:p=>{ if(kit.dist(p,zone)<zone.r) act(false); return false; }
  });
};
/* سؤال اختيار من متعدد داخل لوحة المختبر */
kit.ask=function(api,id,title,opts,ok,step,wrong){
  const p=api.panel(`<div id="${id}"><h3>${C.icon('question',20)} ${title}</h3><div class="chips">${opts.map((o,i)=>`<button class="chipb" data-i="${i}">${o}</button>`).join('')}</div></div>`);
  p.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{
    if(+b.dataset.i===ok){ b.classList.add('sel'); p.querySelectorAll('.chipb').forEach(x=>x.disabled=true); api.complete(step); }
    else { b.style.opacity=.4; api.warn(wrong||'فكّر مرة أخرى.'); } });
  return p;
};
/* مراقب يستدعي الدالة عند الوصول إلى خطوة معيّنة (مرة واحدة) */
kit.onStep=function(stage,api,map){
  const fired={}; const t=setInterval(()=>{ if(!document.body.contains(stage)){ clearInterval(t); return; }
    const s=api.cur(); if(s&&map[s]&&!fired[s]){ fired[s]=1; map[s](); } },250);
  return t;
};
})();
