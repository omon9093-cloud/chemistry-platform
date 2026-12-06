/* classify.js — أداة تصنيف المركبات إلى أيونية وتساهمية (ص24–28) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
const ITEMS=[
 ['NaCl','كلوريد الصوديوم','i','مثال الكتاب للمركب الأيوني (ص24)'],['NaOH','هيدروكسيد الصوديوم','i','جدول (2-1) ص25'],['MgO','أوكسيد المغنيسيوم','i','جدول (2-1) ص25'],['Ca(NO₃)₂','نترات الكالسيوم','i','جدول (2-1) ص25'],['(NH₄)₂CO₃','كربونات الأمونيوم','i','جدول (2-1) ص25'],
 ['CO₂','ثنائي أوكسيد الكاربون','c','جدول (2-2) ص27'],['H₂O','الماء','c','جدول (2-2) ص27'],['NH₃','الأمونيا','c','جدول (2-2) ص27'],['CH₄','الميثان','c','جدول (2-2) ص27'],['HCl','كلوريد الهيدروجين','c','جدول (2-2) ص27'],['السكر','السكروز','c','مركب تساهمي يذوب ولا يكوّن أيونات (ص27)']];
C.labScenes.classify=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/>
   <g id="binI"><rect x="30" y="215" width="285" height="150" rx="16" fill="#fef3c7" stroke="#f59e0b" stroke-width="3" stroke-dasharray="8 5"/><text x="172" y="238" text-anchor="middle" font-size="16" font-weight="800" fill="#92400e" ${FONT}>مركبات أيونية</text></g>
   <g id="binC"><rect x="325" y="215" width="285" height="150" rx="16" fill="#ede9fe" stroke="#8b5cf6" stroke-width="3" stroke-dasharray="8 5"/><text x="467" y="238" text-anchor="middle" font-size="16" font-weight="800" fill="#5b21b6" ${FONT}>مركبات تساهمية</text></g>`;
  const bins={i:{x:30,y:215,w:285,h:150,n:0,el:$('#binI',svg)},c:{x:325,y:215,w:285,h:150,n:0,el:$('#binC',svg)}};
  const inBin=(p,b)=>p.x>b.x&&p.x<b.x+b.w&&p.y>b.y&&p.y<b.y+b.h;
  let placed=0, selected=null; const order=ITEMS.map((_,i)=>i).sort(()=>Math.random()-.5);
  order.forEach((idx,pos)=>{ const it=ITEMS[idx], col=pos%6, row=Math.floor(pos/6), home={x:62+col*103,y:50+row*74};
    const g=kit.el('g',{transform:`translate(${home.x} ${home.y})`},`<rect x="-46" y="-26" width="92" height="52" rx="12" fill="#fff" stroke="#94a3b8" stroke-width="2.5"/><text y="-2" text-anchor="middle" font-size="${it[0].length>7?12:15}" font-weight="800" fill="#0f172a" ${FONT}>${it[0]}</text><text y="15" text-anchor="middle" font-size="9.5" fill="#475569" ${FONT}>${it[1]}</text>`);
    svg.appendChild(g); let done=false;
    const drop=(bk)=>{ if(done) return; if(api.cur()!=='s1'){ api.wrongStep(); return; }
      if(bk===it[2]){ done=true; const b=bins[bk]; const slot=b.n++; const x=b.x+50+(slot%3)*92, y=b.y+62+Math.floor(slot/3)*54; kit.glide(g,{x,y},null,300); g.style.pointerEvents='none'; g.querySelector('rect').setAttribute('fill',bk==='i'?'#fde68a':'#ddd6fe'); g.setAttribute('data-done','1'); placed++; api.good('صحيح — '+it[3]); if(placed===ITEMS.length) setTimeout(()=>api.complete('s1'),400); }
      else { api.warn('ليس في هذه المجموعة. فكّر: هل يتكوّن من فلز ولافلز (أيونات) أم من جزيئات؟'); kit.glide(g,home,null,250); } };
    kit.drag(svg,g,{ onTap:()=>{ if(done) return; if(selected&&selected!==g) selected.querySelector('rect').setAttribute('stroke','#94a3b8'); selected=g; g.querySelector('rect').setAttribute('stroke','#f97316'); g._drop=drop; api.hint('اضغط الآن على المجموعة المناسبة (أيونية أو تساهمية) أو اسحب البطاقة إليها.'); },
      onDrop:(p)=>{ if(inBin(p,bins.i)) drop('i'); else if(inBin(p,bins.c)) drop('c'); return false; } }); });
  [['i'],['c']].forEach(([k])=>{ bins[k].el.style.cursor='pointer'; bins[k].el.addEventListener('click',()=>{ if(selected&&selected._drop&&!selected.getAttribute('data-done')){ const f=selected; selected=null; f.querySelector('rect').setAttribute('stroke','#94a3b8'); f._drop(k); } }); });
  const t=kit.onStep(stage,api,{
    s2:()=>kit.ask(api,'q2','أي المجموعتين تمتاز بدرجة انصهار وغليان مرتفعة؟',['المركبات الأيونية','المركبات التساهمية'],0,'s2','راجع الجدول (2-3) ص28: الترابط الأيوني قوي.'),
    s3:()=>kit.ask(api,'q3','لماذا يوصل محلول كلوريد الصوديوم التيار الكهربائي بينما لا يوصله محلول السكر؟',['في محلول الملح أيونات حرة مشحونة، وفي محلول السكر جزيئات غير مشحونة','لأن السكر مركب أيوني','لأن الملح لا يذوب في الماء','لأن السكر يتفكك إلى أيونات'],0,'s3','فكّر في الشحنات الحرة في المحلول.') });
  return {destroy(){ clearInterval(t); }};
};
})();
