/* conduct2.js — أداة توصيل المحاليل للتيار الكهربائي (ص25 وص27): كلوريد الصوديوم مقابل السكروز */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.conduct=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  const bk={x:320,y:250};
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/>
   <rect x="215" y="190" width="210" height="130" rx="12" fill="#e0f2fe" stroke="#475569" stroke-width="3"/><rect id="liq" x="218" y="215" width="204" height="102" rx="9" fill="#7dd3fc" opacity="0"/>
   <g id="ions"></g>
   <rect x="40" y="40" width="70" height="40" rx="6" fill="#f59e0b" stroke="#92400e" stroke-width="3"/><text x="75" y="66" text-anchor="middle" font-size="13" font-weight="800" fill="#451a03" ${FONT}>بطارية</text>
   <path id="wire1" d="M110 54 H270" stroke="#334155" stroke-width="4" fill="none"/>
   <path id="wire2" d="M40 66 H20 V150 H320" stroke="#334155" stroke-width="4" fill="none"/>
   <circle id="bulb" cx="340" cy="60" r="26" fill="#e2e8f0" stroke="#475569" stroke-width="3"/><path d="M330 72 q4 -14 10 0 q4 -14 10 0" stroke="#64748b" stroke-width="2.5" fill="none"/><g id="rays" opacity="0" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"><path d="M340 18 v-14 M303 30 l-10 -10 M377 30 l10 -10 M300 60 h-14 M380 60 h14"/></g>
   <path d="M366 60 H430 V150" stroke="#334155" stroke-width="4" fill="none"/><path d="M270 54 H314" stroke="#334155" stroke-width="4"/>
   <text x="320" y="352" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a" ${FONT}>كأس زجاجية</text><text id="lbl" x="320" y="238" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a" ${FONT}></text>`;
  const liq=$('#liq',svg), ions=$('#ions',svg), bulb=$('#bulb',svg), rays=$('#rays',svg), lbl=$('#lbl',svg);
  const probeHome={x:0,y:0};
  const probe=kit.el('g',{id:'probe',transform:'translate(0 0)'},`<rect x="304" y="140" width="14" height="60" fill="#475569" rx="3"/><rect x="418" y="140" width="14" height="60" fill="#475569" rx="3"/><text x="311" y="132" text-anchor="middle" font-size="11" fill="#334155" ${FONT}>أنود</text><text x="425" y="132" text-anchor="middle" font-size="11" fill="#334155" ${FONT}>كاثود</text><rect x="296" y="120" width="144" height="86" fill="transparent"/>`);
  svg.appendChild(probe);
  let sol=null, dipped=false, tested={nacl:false,sugar:false}, timer=null, raf=null;
  const stop=()=>{ if(raf) cancelAnimationFrame(raf); raf=null; };
  const showSolution=(k)=>{ sol=k; liq.setAttribute('opacity','1'); lbl.textContent=k==='nacl'?'محلول كلوريد الصوديوم':'محلول السكروز'; ions.innerHTML=''; bulb.setAttribute('fill','#e2e8f0'); rays.setAttribute('opacity','0'); probe.setAttribute('transform','translate(0 0)'); dipped=false; stop();
    const n=10; for(let i=0;i<n;i++){ const x=236+Math.random()*168, y=235+Math.random()*60;
      if(k==='nacl'){ const pos=i%2===0; ions.appendChild(kit.el('g',{transform:`translate(${x} ${y})`,class:'ion','data-pos':pos?1:0},`<circle r="9" fill="${pos?'#fbbf24':'#5eead4'}" stroke="#fff" stroke-width="2"/><text y="4" text-anchor="middle" font-size="13" font-weight="800" ${FONT}>${pos?'+':'−'}</text>`)); }
      else ions.appendChild(kit.el('g',{transform:`translate(${x} ${y})`,class:'ion'},`<circle r="7" fill="#c4b5fd" stroke="#7c3aed"/><circle cx="9" cy="3" r="5" fill="#ddd6fe" stroke="#7c3aed"/>`)); } };
  const bind=(id)=>{ const b=$('#'+id,stage.parentNode); return b; };
  const chooser=api.panel(`<div id="solch"><h3>${C.icon('flask',20)} اختر المحلول</h3><div class="chips"><button class="chipb" data-k="nacl">محلول كلوريد الصوديوم (ملح الطعام)</button><button class="chipb" data-k="sugar">محلول السكروز (السكر)</button></div></div>`);
  chooser.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ const k=b.dataset.k, s=api.cur();
    const want=(s==='s1')?'nacl':(s==='s3')?'sugar':null;
    if(!want){ api.wrongStep(); return; } if(k!==want){ api.warn('الخطوة الحالية تطلب اختبار '+(want==='nacl'?'محلول كلوريد الصوديوم':'محلول السكروز')+'.'); return; }
    showSolution(k); api.hint('الآن أنزل القطبين في المحلول: اسحبهما إلى داخل الكأس أو اضغط عليهما.'); });
  const dip=()=>{ if(!sol){ api.warn('اختر المحلول أولاً.'); return; } const s=api.cur(); if(s==='s2'||s==='s4') return; if(s!=='s1'&&s!=='s3'){ api.wrongStep(); return; } if(dipped) return; dipped=true;
    probe.setAttribute('transform','translate(0 70)'); const on=sol==='nacl';
    if(on){ bulb.setAttribute('fill','#fde047'); rays.setAttribute('opacity','1'); const els=[...ions.querySelectorAll('.ion')].map(g=>{ const m=g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/); return {g,x:+m[1],y:+m[2],pos:g.dataset.pos==='1'}; });
      const t0=performance.now(); const step=t=>{ const k=Math.min(1,(t-t0)/1800); els.forEach(o=>{ const tx=o.pos?418:306, nx=o.x+(tx-o.x)*k*.8; o.g.setAttribute('transform',`translate(${nx} ${o.y})`); }); if(k<1) raf=requestAnimationFrame(step); }; raf=requestAnimationFrame(step); }
    else { bulb.setAttribute('fill','#e2e8f0'); rays.setAttribute('opacity','0'); }
    api.good(on?'تتحرك الأيونات إلى القطب المخالف لشحنتها فيتوهج المصباح.':'الجزيئات غير مشحونة: لا يتوهج المصباح.');
    api.complete(s);
    const p=api.panel(`<div id="obs${s}"><h3>${C.icon('eye',20)} ماذا لاحظت؟</h3><div class="chips"><button class="chipb" data-v="1">توهّج المصباح</button><button class="chipb" data-v="0">لم يتوهج المصباح</button></div></div>`);
    p.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if((b.dataset.v==='1')===on){ p.querySelectorAll('.chipb').forEach(x=>x.disabled=true); b.classList.add('sel'); tested[sol]=true; setTimeout(()=>{ api.complete(s==='s1'?'s2':'s4'); dipped=false; },300); } else { b.style.opacity=.4; api.warn('راقب المصباح مرة أخرى.'); } }); };
  kit.drag(svg,probe,{onTap:dip,onDrop:p=>{ if(p.y>170&&p.x>200&&p.x<440) dip(); return false; }});
  const t=kit.onStep(stage,api,{ s5:()=>kit.ask(api,'q5','لماذا يوصل محلول كلوريد الصوديوم التيار الكهربائي ولا يوصله محلول السكروز؟',['لأن محلول كلوريد الصوديوم فيه أيونات حرة مشحونة، وجزيئات السكر غير مشحونة','لأن السكر لا يذوب في الماء','لأن الملح فلز','لأن المصباح معطّل في المحلول الثاني'],0,'s5','تذكّر: ما الذي ينقل التيار في المحلول؟') });
  return {destroy(){ stop(); clearInterval(t); }};
};
})();
