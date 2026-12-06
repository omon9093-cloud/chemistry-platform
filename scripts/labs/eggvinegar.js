/* eggvinegar.js — نشاط البيضة المطاطية (ص75) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.eggvinegar=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/>
  <g transform="translate(330 220)"><path d="M-80 -110 L-72 100 Q-72 112 -60 112 H60 Q72 112 72 100 L80 -110" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="4"/><rect id="vin" x="-76" y="-40" width="152" height="148" fill="#fde68a" fill-opacity=".55"/><text y="140" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#334155">خل أبيض (حامض)</text><g id="bub"></g>
   <g id="egg" transform="translate(0 -150)" style="cursor:grab"><ellipse id="shell" rx="40" ry="52" fill="#f5deb3" stroke="#a16207" stroke-width="3"/><ellipse id="memb" rx="36" ry="48" fill="#fefce8" fill-opacity="0" stroke="#fde68a" stroke-width="2"/></g></g>
  <g id="wait" transform="translate(90 90)" style="cursor:pointer"><rect x="-70" y="-22" width="140" height="44" rx="13" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><text y="7" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#075985">مرور 24 ساعة ⏳</text></g>
  <text id="clk" x="90" y="150" text-anchor="middle" font-size="16" font-weight="800" ${FONT} fill="#0f172a"></text>`;
  let inVin=false, t=0; const egg=$('#egg',svg);
  const sink=()=>{ if(api.cur()!=='s1'){ api.wrongStep(); return; } inVin=true; kit.glide(egg,{x:330,y:240},null,500); setTimeout(()=>api.complete('s1'),600); };
  kit.drag(svg,egg,{ onTap:sink, onDrop:p=>{ if(p.x>230&&p.x<430&&p.y>130){ sink(); return true; } return false; } });
  $('#wait',svg).onclick=()=>{ if(api.cur()!=='s2'){ api.wrongStep(); return; } if(!inVin) return;
    kit.anim(4500,(e,k)=>{ $('#clk',svg).textContent=Math.round(k*24)+' ساعة';
      $('#shell',svg).setAttribute('fill-opacity',1-k); $('#shell',svg).setAttribute('stroke-opacity',1-k); $('#memb',svg).setAttribute('fill-opacity',k);
      $('#bub',svg).innerHTML=k<.9?Array.from({length:8},(_,i)=>`<circle cx="${-50+i*14}" cy="${60-((k*400+i*37)%110)}" r="${2+i%3}" fill="#fff" stroke="#fbbf24" opacity=".8"/>`).join(''):''; },
      ()=>{ $('#bub',svg).innerHTML=''; api.complete('s2'); }); };
  const tm=kit.onStep(stage,api,{
    s3:()=>kit.ask(api,'q3','ماذا حدث لقشرة البيضة؟',['ذابت واختفت','لم تتغير','تحولت إلى ذهب','تلونت بالأزرق'],0,'s3','ص75.'),
    s4:()=>kit.ask(api,'q4','ما الذي أذاب القشرة؟',['الحامض الموجود في الخل','الماء','الملح','الحرارة'],0,'s4','ص75.'),
    s5:()=>kit.ask(api,'q5','القشرة مصنوعة أساساً من:',['كربونات الكالسيوم','كلوريد الصوديوم','السكر','الحديد'],0,'s5','ص75.') });
  return {destroy(){ clearInterval(tm); }};
};
})();
