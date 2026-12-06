/* nh3.js — نشاط ص13: تكافؤ النتروجين في الأمونيا */
(function(){
'use strict';
const C=window.Chem, F=C.fig, kit=C.kit, $=C.$;
const FONT='font-family="Cairo,Tahoma,sans-serif"';
C.labScenes.nh3=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#f3f8ff"/>`;
  let ed=C.AtomEditor(svg,{cx:320,cy:170,scale:1.5,z:7,e:0,onBlocked:m=>api.warn(m),onChange:a=>{ if(api.cur()==='s1'&&a.e===7){ api.complete('s1'); } if(api.cur()==='s6'&&a.e===10&&a.z===7) { api.complete('s6'); } }});
  /* النتروجين: السماح بإضافة الإلكترونات حتى 7 في الخطوة الأولى */
  ed.add=function(){ const e=ed.e; if(api.cur()==='s1'){ if(e>=7) return false; ed.set(7,e+1); return true; } if(api.cur()==='s6'){ if(e>=10){ api.warn('اكتمل الغلاف بـ 8 إلكترونات.'); return false; } ed.set(7,e+1); return true; } api.wrongStep(); return false; };
  ed.remove=function(){ if(ed.e<=0) return false; if(api.cur()==='s1'||api.cur()==='s6'){ ed.set(7,ed.e-1); return true; } return false; };
  const src=kit.el('g',{transform:'translate(70 340)'}); src.innerHTML='<circle r="14" fill="#ec4899" stroke="#fff" stroke-width="2"/><text y="5" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">−</text><text x="26" y="5" font-size="13" font-weight="700" fill="#a43d73" '+FONT+'>إلكترون</text>'; svg.appendChild(src);
  kit.drag(svg,src,{onTap:()=>ed.add(),onDrop:p=>{ if(kit.dist(p,{x:320,y:170})<130) ed.add(); return false; }});
  /* ذرات الهيدروجين */
  const Hs=[0,1,2].map(i=>{ const g=kit.el('g',{transform:`translate(${100+i*0} ${90+i*80})`},`<circle r="20" fill="#fde68a" stroke="#b45309" stroke-width="2"/><text y="6" text-anchor="middle" font-size="18" font-weight="800" fill="#7c2d12" ${FONT}>H</text><circle cx="0" cy="-26" r="7" fill="#ec4899"/>`); g.dataset.used=''; svg.appendChild(g); return g; });
  const homes=Hs.map((g,i)=>({x:540,y:90+i*80})); Hs.forEach((g,i)=>g.setAttribute('transform',`translate(${homes[i].x} ${homes[i].y})`));
  let bonded=0; const bondSpots=[{x:320,y:60},{x:240,y:230},{x:400,y:230}];
  Hs.forEach((g,i)=>kit.drag(svg,g,{enabled:()=>api.cur()==='s3',onBlocked:()=>{ if(!api.isDone('s3')) api.wrongStep(); },onDrop:p=>{ if(kit.dist(p,{x:320,y:170})<130){ const s=bondSpots[bonded++]; g.setAttribute('transform',`translate(${s.x} ${s.y})`); g.style.pointerEvents='none'; svg.insertBefore(kit.el('line',{x1:320,y1:170,x2:s.x,y2:s.y,stroke:'#0d9488','stroke-width':4,'stroke-dasharray':'6 4'}),g); if(bonded===3){ api.complete('s3'); } else api.good('أحسنت! ما زالت هناك '+(3-bonded)+' ذرة هيدروجين.'); return true; } api.warn('اسحب ذرة الهيدروجين نحو ذرة النتروجين في الوسط.'); return false; }}));
  /* الأسئلة (خطوات 2، 4، 5) */
  const t=setInterval(()=>{ if(!document.body.contains(stage)){clearInterval(t);return;} const s=api.cur(); if(s&&!$('#ask'+s,stage.parentNode)&&['s2','s4','s5'].includes(s)) mk(s); },300);
  function mk(s){
    const Q={s2:['كم إلكتروناً في الغلاف الخارجي لذرة النتروجين؟',['3','5','7','8'],1,'عدد الإلكترونات (2 ، 5): الغلاف الخارجي فيه 5.'],
      s4:['ما تكافؤ النتروجين في $NH_3$؟',['1','2','3','5'],2,'ساهم بثلاثة إلكترونات.'],
      s5:['عدد تأكسد النتروجين في $NH_3$ (مع العلم أن عدد تأكسد $H$ = +1):',['+3','−3','0','+1'],1,'$x+3(+1)=0$ ⇒ $x=-3$']}[s];
    const p=api.panel(`<div id="ask${s}"><h3>${C.icon('question',20)} ${C.t(Q[0])}</h3><div class="chips">${Q[1].map((o,i)=>`<button class="chipb" data-i="${i}">${C.t(o.includes('$')?o:'$'+o+'$')}</button>`).join('')}</div></div>`);
    p.querySelectorAll('.chipb').forEach(b=>b.onclick=()=>{ if(+b.dataset.i===Q[2]){ b.classList.add('sel'); p.querySelectorAll('.chipb').forEach(x=>x.disabled=true); api.good(C.plain(Q[3])); api.complete(s); } else { b.style.opacity=.4; api.warn('حاول مرة أخرى: '+C.plain(Q[3])); } });
  }
  return {destroy(){ clearInterval(t); }};
};
})();
