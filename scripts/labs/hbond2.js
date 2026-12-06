/* hbond2.js — أداة الرابطة الهيدروجينية والماء (ص30–31) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.hbond=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 380'}); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/><g id="ga"></g><g id="gb" opacity="0"></g><text id="cap" x="320" y="360" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a" ${FONT}></text>`;
  const ga=$('#ga',svg), gb=$('#gb',svg), cap=$('#cap',svg);
  const molSvg=(ch)=>`<circle r="19" fill="#ef6a4c" stroke="#fff" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" ${FONT}>O</text>`+[-1,1].map(s=>`<circle cx="${s*25}" cy="20" r="11" fill="#bfdbfe" stroke="#fff" stroke-width="2"/><text x="${s*25}" y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a" ${FONT}>H</text>`).join('')+`<g class="chg" opacity="${ch?1:0}"><text y="-26" text-anchor="middle" font-size="15" font-weight="800" fill="#dc2626" ${FONT}>‎δ−‎</text><text x="-34" y="46" text-anchor="middle" font-size="14" font-weight="800" fill="#2563eb" ${FONT}>‎δ+‎</text><text x="34" y="46" text-anchor="middle" font-size="14" font-weight="800" fill="#2563eb" ${FONT}>‎δ+‎</text></g>`;
  const M0=kit.el('g',{transform:'translate(190 170)'},molSvg(false)); ga.appendChild(M0);
  const M1=kit.el('g',{transform:'translate(470 170)'},molSvg(false)); ga.appendChild(M1);
  const bond=kit.el('path',{d:'',stroke:'#7c3aed','stroke-width':3,'stroke-dasharray':'6 5',fill:'none'}); ga.insertBefore(bond,M0);
  const lab=kit.el('text',{x:330,y:130,'text-anchor':'middle','font-size':14,'font-weight':800,fill:'#6d28d9','font-family':'Cairo,Tahoma,sans-serif',opacity:0},'رابطة هيدروجينية'); ga.appendChild(lab);
  cap.textContent='جزيئا ماء (رسم مبسّط)';
  let shown=false, bonded=false;
  const showCharges=()=>{ ga.querySelectorAll('.chg').forEach(g=>g.setAttribute('opacity','1')); shown=true; };
  M0.style.cursor='pointer'; M0.addEventListener('click',()=>{ if(api.cur()==='s1'){ showCharges(); api.complete('s1'); } else if(api.cur()===null||shown){ } else api.wrongStep(); });
  kit.drag(svg,M1,{ onTap:()=>{ if(api.cur()==='s1') api.warn('اضغط أولاً على جزيء الماء الأول لتظهر الشحنات الجزئية.'); },
    onDrop:(p)=>{ if(api.cur()!=='s2'){ api.wrongStep(); return false; }
      if(kit.dist(p,{x:190,y:170})<230){ M1.setAttribute('transform','translate(360 190)'); showCharges(); bond.setAttribute('d','M214 190 L336 192'); lab.setAttribute('opacity','1'); bonded=true; api.complete('s2'); return true; }
      api.warn('قرّب الجزيء الثاني من الأول حتى ينجذب طرفه السالب إلى هيدروجين الجزيء الأول.'); return false; } });
  /* المرحلة ب: ستة جزيئات ماء، سائل ↔ جليد */
  const Lq=[[150,110],[270,80],[400,120],[190,240],[330,270],[470,215]], Ice=(()=>{ const a=[]; for(let i=0;i<6;i++){ const g=Math.PI/3*i-Math.PI/2; a.push([320+118*Math.cos(g),185+118*Math.sin(g)]); } return a; })();
  const mols=Lq.map((p,i)=>{ const g=kit.el('g',{transform:`translate(${p[0]} ${p[1]}) scale(.8)`},molSvg(true)); gb.appendChild(g); return g; });
  const pairsL=[[0,1],[3,4],[2,5]], pairsI=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]];
  const bl=pairsI.map(()=>{ const l=kit.el('line',{stroke:'#7c3aed','stroke-width':2.4,'stroke-dasharray':'5 5'}); gb.insertBefore(l,gb.firstChild); return l; });
  let k=0, raf=null, target=0;
  const draw=()=>{ mols.forEach((g,i)=>{ const x=Lq[i][0]+(Ice[i][0]-Lq[i][0])*k, y=Lq[i][1]+(Ice[i][1]-Lq[i][1])*k; g.setAttribute('transform',`translate(${x} ${y}) scale(.8)`); });
    bl.forEach((l,j)=>{ const pr=pairsI[j], inL=pairsL.some(q=>(q[0]===pr[0]&&q[1]===pr[1])); const a=mols[pr[0]].getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/), b=mols[pr[1]].getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/);
      l.setAttribute('x1',a[1]); l.setAttribute('y1',a[2]); l.setAttribute('x2',b[1]); l.setAttribute('y2',b[2]); l.setAttribute('opacity',inL?1:k); }); };
  draw();
  const go=(t)=>{ target=t; if(raf) cancelAnimationFrame(raf); const from=k, t0=performance.now(); const step=n=>{ const q=Math.min(1,(n-t0)/700); k=from+(target-from)*q; draw(); if(q<1) raf=requestAnimationFrame(step); }; raf=requestAnimationFrame(step); };
  const phaseB=()=>{ ga.setAttribute('opacity','0'); ga.style.pointerEvents='none'; gb.setAttribute('opacity','1'); cap.textContent='الماء السائل (جزيئات في حركة دائمة، بعضها مرتبط بروابط هيدروجينية)';
    const p=api.panel(`<div id="thm"><h3>${C.icon('sun',20)} درجة الحرارة: <b id="tv" dir="ltr">10 °C</b></h3><input id="tr" type="range" min="-10" max="20" value="10" style="width:100%" aria-label="درجة الحرارة"><div class="muted" style="font-size:.85em">حرّك المؤشر إلى ما تحت الصفر المئوي.</div></div>`);
    const r=p.querySelector('#tr'), tv=p.querySelector('#tv');
    r.oninput=()=>{ const v=+r.value; tv.textContent=v+' °C'; if(v<0&&target!==1){ go(1); cap.textContent='الجليد: الجزيئات مترابطة بروابط هيدروجينية بترتيب منتظم وبينها فراغات (الحجم أكبر)'; if(api.cur()==='s3') api.complete('s3'); } else if(v>=0&&target!==0){ go(0); cap.textContent='الماء السائل (الجزيئات أكثر تقارباً)'; } }; };
  const t=kit.onStep(stage,api,{ s3:phaseB, s4:()=>kit.ask(api,'q4','لماذا يزداد حجم الماء عند تجمده؟',['لأن جزيئات الماء في الجليد مترابطة بروابط هيدروجينية بترتيب منتظم تتخلله فراغات','لأن الجليد يمتص الماء من الهواء','لأن جزيئات الماء تتفكك إلى ذرات','لأن الجزيئات تتقارب في الجليد أكثر من السائل'],0,'s4','راجع شكل (2) ص31: ما الذي يظهر بين الجزيئات في الجليد؟') });
  return {destroy(){ if(raf) cancelAnimationFrame(raf); clearInterval(t); }};
};
})();
