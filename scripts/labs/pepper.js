/* pepper.js — نشاط ص23: الفلفل الأسود والصابون السائل */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.pepper=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  const dish={x:320,y:250,rx:170,ry:62};
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/>
   <ellipse cx="${dish.x}" cy="${dish.y+10}" rx="${dish.rx+8}" ry="${dish.ry+10}" fill="#cbd5e1" opacity=".5"/>
   <ellipse id="pdish" cx="${dish.x}" cy="${dish.y}" rx="${dish.rx}" ry="${dish.ry}" fill="#f1f5f9" stroke="#64748b" stroke-width="3"/>
   <ellipse id="pwater" cx="${dish.x}" cy="${dish.y}" rx="${dish.rx-8}" ry="${dish.ry-6}" fill="#bae6fd" opacity="0"/>
   <g id="pdots"></g>
   <text x="320" y="338" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a" ${FONT}>الإناء الزجاجي</text>`;
  const water=$('#pwater',svg), dots=$('#pdots',svg);
  const mk=(id,x,y,inner)=>{ const g=kit.el('g',{id,transform:`translate(${x} ${y})`},inner); svg.appendChild(g); return g; };
  const jug=mk('jug',70,100,`<path d="M-26 -34 h52 v60 q0 12 -12 12 h-28 q-12 0 -12 -12 z" fill="#7dd3fc" stroke="#0369a1" stroke-width="2.5"/><path d="M26 -20 q16 4 16 18" stroke="#0369a1" stroke-width="3" fill="none"/><text y="52" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>ماء</text>`);
  const shaker=mk('shaker',190,95,`<rect x="-20" y="-30" width="40" height="64" rx="8" fill="#334155" stroke="#0f172a" stroke-width="2.5"/><rect x="-20" y="-40" width="40" height="14" rx="5" fill="#94a3b8"/><circle cx="-8" cy="-33" r="1.6" fill="#0f172a"/><circle cx="2" cy="-33" r="1.6" fill="#0f172a"/><circle cx="10" cy="-33" r="1.6" fill="#0f172a"/><text y="58" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>فلفل أسود</text>`);
  const soap=mk('soap',570,100,`<path d="M-18 -10 h36 v52 q0 8 -8 8 h-20 q-8 0 -8 -8 z" fill="#f9a8d4" stroke="#be185d" stroke-width="2.5"/><rect x="-6" y="-30" width="12" height="22" fill="#be185d"/><path d="M-6 -30 h26 v6" stroke="#be185d" stroke-width="4" fill="none"/><text y="72" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>صابون سائل</text>`);
  const fingerHome={x:470,y:130};
  const finger=mk('finger',fingerHome.x,fingerHome.y,`<rect x="-14" y="-6" width="28" height="70" rx="14" fill="#fcd9b6" stroke="#b45309" stroke-width="2.5"/><ellipse id="fsoap" cx="0" cy="60" rx="14" ry="9" fill="#f9a8d4" opacity="0"/><text y="86" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>إصبعي</text>`);
  const fsoap=$('#fsoap',finger);
  const R=()=>Math.random();
  let pepper=[], soaped=false, filled=false, sprinkled=false, dipped=false, rush=false;
  const spot=(zone)=>({x:dish.x+(R()*2-1)*(dish.rx-40)*zone, y:dish.y+(R()*2-1)*(dish.ry-18)*zone});
  const inDish=p=>{ const dx=(p.x-dish.x)/(dish.rx+20), dy=(p.y-dish.y)/(dish.ry+30); return dx*dx+dy*dy<1; };
  /* 1: ملء الإناء بالماء */
  kit.tool(svg,jug,{x:dish.x,y:dish.y,r:150},(tap)=>{
    if(api.cur()!=='s1'){ api.wrongStep(); return; }
    kit.glide(jug,{x:dish.x-30,y:dish.y-70},null,350); setTimeout(()=>{ water.setAttribute('opacity','1'); filled=true; kit.glide(jug,{x:70,y:100},null,350); api.complete('s1'); },380); });
  /* 2: رش الفلفل */
  kit.tool(svg,shaker,{x:dish.x,y:dish.y,r:150},()=>{
    if(api.cur()!=='s2'){ api.wrongStep(); return; }
    kit.glide(shaker,{x:dish.x,y:dish.y-80},null,350);
    setTimeout(()=>{ for(let i=0;i<70;i++){ const q=spot(1), c=kit.el('circle',{cx:q.x,cy:q.y,r:2.4,fill:'#1e293b'}); dots.appendChild(c); pepper.push({c,x:q.x,y:q.y}); } sprinkled=true; kit.glide(shaker,{x:190,y:95},null,350); api.complete('s2'); },380); });
  const nudge=()=>{ pepper.forEach(p=>{ const dx=p.x-dish.x, dy=p.y-dish.y, d=Math.hypot(dx,dy)||1; if(d<46){ p.x=dish.x+dx/d*46; p.y=dish.y+dy/d*28; p.c.setAttribute('cx',p.x); p.c.setAttribute('cy',p.y); } }); };
  const rushOut=()=>{ rush=true; const t0=performance.now(); const start=pepper.map(p=>({x:p.x,y:p.y})); const step=t=>{ const k=Math.min(1,(t-t0)/1100), e=1-Math.pow(1-k,3);
    pepper.forEach((p,i)=>{ const dx=start[i].x-dish.x, dy=start[i].y-dish.y, d=Math.hypot(dx,dy)||1, tx=dish.x+dx/d*(dish.rx-14), ty=dish.y+dy/d*(dish.ry-10); p.x=start[i].x+(tx-start[i].x)*e; p.y=start[i].y+(ty-start[i].y)*e; p.c.setAttribute('cx',p.x); p.c.setAttribute('cy',p.y); }); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  /* الإصبع: 3 غمس بلا صابون ، 4 غمس في الصابون ثم في الماء */
  kit.drag(svg,finger,{
    onTap:()=>{ if(api.cur()==='s3'||api.cur()==='s4') api.hint('اسحب الإصبع إلى الهدف المطلوب (وسط الماء أو قنينة الصابون).'); else api.wrongStep(); },
    onDrop:(p)=>{ const s=api.cur();
      if(kit.dist(p,{x:570,y:140})<80){ if(s==='s4'){ soaped=true; fsoap.setAttribute('opacity','1'); api.good('تغطّى إصبعك بالصابون السائل. الآن ضعه في وسط الماء.'); } else api.wrongStep(); return false; }
      if(inDish(p)){
        if(s==='s3'){ nudge(); dipped=true; api.complete('s3'); return false; }
        if(s==='s4'){ if(!soaped){ api.warn('اغمس إصبعك أولاً في الصابون السائل.'); return false; } rushOut(); fsoap.setAttribute('opacity','0'); setTimeout(()=>api.complete('s4'),1200); return false; }
        api.wrongStep(); return false; }
      return false; } });
  const t=kit.onStep(stage,api,{ s5:()=>kit.ask(api,'q5','ما سبب اندفاع ذرات الفلفل الأسود إلى أطراف الإناء؟',[
      'الصابون يقلّل التجاذب بين جزيئات الماء قرب الإصبع (يقلّل التوتر السطحي) فتسحب جزيئات الماء المحيطة الفلفل نحو الأطراف',
      'الفلفل يتفاعل كيميائياً مع الصابون فيتفكك',
      'الماء يتبخر عند وضع الإصبع',
      'الفلفل مادة أيونية تنجذب إلى جدار الإناء'],0,'s5','ليس هذا هو التفسير. تذكّر معلومة التوتر السطحي في نص النشاط.') });
  return {destroy(){ clearInterval(t); }};
};
})();
