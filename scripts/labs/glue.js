/* glue.js — نشاط ص6: الصمغ والجبس */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$;
C.labScenes=C.labScenes||{};
const FONT='font-family="Cairo,Tahoma,sans-serif"';
C.labScenes.glue=function(stage,api,lab){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#fdf8ef"/><rect y="300" width="640" height="80" fill="#e9d8b8"/>
   <g id="cup1" transform="translate(150 250)"><path d="M-45 -70 L-35 50 L35 50 L45 -70 Z" fill="#fff" fill-opacity=".6" stroke="#6b7a86" stroke-width="3"/><path id="f1" d="" fill="#fff" stroke="#cfd6dc"/><text y="75" text-anchor="middle" font-size="15" font-weight="700" fill="#475569" ${FONT}>كأس (1)</text></g>
   <g id="cup2" transform="translate(320 250)"><path d="M-45 -70 L-35 50 L35 50 L45 -70 Z" fill="#fff" fill-opacity=".6" stroke="#6b7a86" stroke-width="3"/><path id="f2" d="" fill="#d8d4cc"/><text y="75" text-anchor="middle" font-size="15" font-weight="700" fill="#475569" ${FONT}>كأس (2)</text></g>
   <rect x="470" y="310" width="150" height="48" rx="8" fill="#c9a66b" stroke="#8c6d3a"/><text x="545" y="340" text-anchor="middle" font-size="14" font-weight="700" fill="#4a3a1a" ${FONT}>لوح العجن</text><g id="blob"></g>`;
  const mk=(id,x,y,inner)=>{ const g=kit.el('g',{id,transform:`translate(${x} ${y})`},inner); svg.appendChild(g); return g; };
  const bottle=mk('bottle',60,90,`<rect x="-26" y="-10" width="52" height="86" rx="12" fill="#fff" stroke="#6b7a86" stroke-width="3"/><rect x="-10" y="-34" width="20" height="26" fill="#f59e0b" stroke="#b45309"/><text y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#334155" ${FONT}>صمغ</text><text y="58" text-anchor="middle" font-size="12" fill="#64748b" ${FONT}>أبيض</text>`);
  const plaster=mk('plaster',470,90,`<path d="M-34 -4 L-26 66 L26 66 L34 -4 Z" fill="#e5e7eb" stroke="#6b7a86" stroke-width="3"/><ellipse cy="-4" rx="34" ry="10" fill="#f3f4f6" stroke="#6b7a86" stroke-width="3"/><text y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#334155" ${FONT}>جبس بناء</text>`);
  const spoon=mk('spoon',580,170,`<rect x="-4" y="-40" width="8" height="90" rx="4" fill="#38bdf8" stroke="#0369a1"/><ellipse cy="-52" rx="14" ry="20" fill="#7dd3fc" stroke="#0369a1"/><text y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#475569" ${FONT}>ملعقة</text>`);
  const lvl={c1:0,c2:0}; const fill=(id,l,col)=>{ const y=50-l*54; $('#'+id,svg).setAttribute('d',l?`M${-35-(50-y)*.07} ${y} L-35 50 L35 50 L${35+(50-y)*.07} ${y} Z`:''); if(col) $('#'+id,svg).setAttribute('fill',col); };
  const over=(p,id)=>{ const g=$('#'+id,svg); const m=g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/); return kit.dist(p,{x:+m[1],y:+m[2]-20})<75; };
  const need=(id,msg)=>()=> { if(api.cur()!==id){ api.wrongStep(); return false; } return true; };
  kit.drag(svg,bottle,{enabled:()=>api.cur()==='s1',onBlocked:()=>api.wrongStep(),onDrop:p=>{ if(over(p,'cup1')){ lvl.c1=1; fill('f1',1); bottle.setAttribute('transform','translate(60 90)'); api.complete('s1'); obs('s2','الصمغ الأبيض',['سائل لزج أبيض','صلب جاف','غاز'],0); return true;} api.warn('اسحب القنينة إلى الكأس (1).'); return false; }});
  kit.drag(svg,plaster,{enabled:()=>api.cur()==='s3',onBlocked:()=>api.wrongStep(),onDrop:p=>{ if(over(p,'cup2')){ lvl.c2=1; fill('f2',1); plaster.setAttribute('transform','translate(470 90)'); api.complete('s3'); obs('s4','جبس البناء',['مسحوق أبيض ناعم','سائل شفاف','قطعة صلبة ملساء'],0); return true;} api.warn('اسحب وعاء الجبس إلى الكأس (2).'); return false; }});
  const cup2=$('#cup2',svg); cup2.style.touchAction='none';
  kit.drag(svg,cup2,{enabled:()=>api.cur()==='s5',onBlocked:()=>api.wrongStep(),onDrop:p=>{ if(over(p,'cup1')){ fill('f2',0); lvl.c2=0; lvl.c1=1.5; fill('f1',1.4,'#efe9dc'); cup2.setAttribute('transform','translate(320 250)'); api.complete('s5'); return true;} api.warn('ضع الكأس (2) فوق الكأس (1) لإضافة الجبس.'); return false; }});
  /* المزج: حرّك الملعقة داخل الكأس 1 */
  let stir=0,lastA=null;
  kit.drag(svg,spoon,{enabled:()=>api.cur()==='s6',onBlocked:()=>api.wrongStep(),home:false,
    onMove:(p)=>{ const c={x:150,y:200}; if(kit.dist(p,c)<60){ const a=Math.atan2(p.y-c.y,p.x-c.x); if(lastA!=null){ let d=a-lastA; if(d>Math.PI)d-=2*Math.PI; if(d<-Math.PI)d+=2*Math.PI; stir+=Math.abs(d); } lastA=a; $('#f1',svg).setAttribute('fill',`hsl(40 ${Math.min(30,stir*3)}% ${92-Math.min(18,stir*2)}%)`); if(stir>9&&api.cur()==='s6'){ api.complete('s6'); $('#f1',svg).setAttribute('fill','#e7dcc3'); } } },
    onDrop:(p)=>{ if(api.cur()==='s6'){ api.warn('حرّك الملعقة دائرياً داخل الكأس (1) حتى يمتزج الخليط.'); } spoon.setAttribute('transform','translate(580 170)'); return true; }});
  /* العجن: اسحب الخليط من الكأس إلى اللوح ثم افركه */
  const mix=mk('mix',150,185,`<ellipse rx="34" ry="18" fill="#e7dcc3" stroke="#a89a78" stroke-width="2"/><text y="5" text-anchor="middle" font-size="12" font-weight="700" fill="#6b5b36" ${FONT}>الخليط</text>`);
  mix.style.display='none'; let knead=0,onBoard=false,lp=null;
  const t0=setInterval(()=>{ if(!document.body.contains(stage)){clearInterval(t0);return;} if(api.cur()==='s7'&&mix.style.display==='none'){ mix.style.display=''; fill('f1',0.2,'#efe9dc'); } },250);
  kit.drag(svg,mix,{enabled:()=>api.cur()==='s7',onBlocked:()=>api.wrongStep(),home:false,
    onMove:(p)=>{ if(p.x>470&&p.y>300){ onBoard=true; if(lp) knead+=kit.dist(p,lp); lp=p; if(knead>420&&api.cur()==='s7'){ api.complete('s7'); mix.setAttribute('transform','translate(545 300)'); $('ellipse',mix).setAttribute('fill','#cfe3f5'); $('ellipse',mix).setAttribute('rx',40); $('text',mix).textContent='Flubber'; obs('s8','المادة الجديدة بعد العجن',['مادة مرنة لزجة تُشكَّل باليد (تختلف عن الصمغ والجبس)','مسحوق جاف مثل الجبس','سائل أبيض مثل الصمغ'],0); } } },
    onDrop:(p)=>{ if(!onBoard){ api.warn('اسحب الخليط إلى لوح العجن ثم افركه ذهاباً وإياباً.'); mix.setAttribute('transform','translate(150 185)'); } return true; }});
  $('#blob',svg).appendChild(kit.el('g'));
  /* لوحة الملاحظات: اختيار الوصف الصحيح */
  function obs(stepId,name,opts,ok){
    const idx=opts.map((o,i)=>i); const order=C.shuffle(idx.slice());
    const p=api.panel(`<h3>${C.icon('eye',20)} سجّل خصائص: ${name}</h3><div class="chips">${order.map(i=>`<button class="chipb" data-i="${i}">${opts[i]}</button>`).join('')}</div>`);
    p.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if(+b.dataset.i===ok){ b.classList.add('sel'); p.querySelectorAll('.chipb').forEach(x=>x.disabled=true); api.complete(stepId); if(stepId==='s8') predict(); } else { b.style.opacity=.4; api.warn('راقب الصورة جيداً وأعد الاختيار.'); } });
  }
  function predict(){
    const op=['مادة تشبه الجبس أكثر وتميل إلى أن تكون أقل مرونة','مادة أكثر مرونة وتشبه الصمغ الأبيض أكثر','المادة نفسها تماماً بالخصائص نفسها'];
    const p=api.panel(`<h3>${C.icon('hint',20)} توقّع (الخطوة الأخيرة)</h3><p>لو استعملنا كمية أقل من الجبس، ماذا تتوقع؟</p><div class="chips">${op.map((o,i)=>`<button class="chipb" data-i="${i}">${o}</button>`).join('')}</div><p class="muted" style="font-size:.85em">تنبيه: الكتاب لا يذكر إجابة هذا السؤال؛ هذا استنتاج للمناقشة مع المدرس.</p>`);
    p.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if(+b.dataset.i===1){ b.classList.add('sel'); api.complete('s9'); } else { b.style.opacity=.4; api.warn('فكّر: كلما قلّ الجبس بقيت خصائص الصمغ أظهر.'); } });
  }
  return {destroy(){ clearInterval(t0); }};
};
})();
