/* sepmix.js — نشاط ص55 و ص60: فصل مكونات المخلوط (ترويق، ترشيح، تبخر) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT;
C.labScenes.sepmix=function(stage,api){
  const svg=kit.el('svg',{viewBox:'0 0 640 400'}); stage.appendChild(svg);
  const bk=(id,x,lab)=>`<g id="${id}" transform="translate(${x} 250)" style="cursor:grab"><path d="M-44 -70 L-38 56 Q-38 66 -28 66 H28 Q38 66 38 56 L44 -70" fill="#fff" fill-opacity=".5" stroke="#64748b" stroke-width="3.5"/><rect id="${id}w" x="-40" y="-20" width="80" height="0" fill="#bfdbfe" fill-opacity=".8"/><g id="${id}p"></g><text y="92" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#334155">${lab}</text></g>`;
  svg.innerHTML=`<rect width="640" height="400" fill="#f8fafc"/><rect x="30" y="352" width="580" height="8" rx="4" fill="#cbd5e1"/>
   <g id="funnel" transform="translate(330 120)"><path d="M-50 -34 H50 L8 36 V64 H-8 V36 Z" fill="#e0f2fe" fill-opacity=".5" stroke="#475569" stroke-width="3"/><path id="paper" d="M-40 -28 L0 30 L40 -28" fill="none" stroke="#a16207" stroke-width="3"/><g id="fres"></g><text y="-48" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#334155">قمع وورقة ترشيح</text></g>
   <g id="burner" transform="translate(520 300)" style="cursor:pointer"><rect x="-26" y="10" width="52" height="40" rx="6" fill="#64748b"/><path id="flame" d="M0 8 C-14 -10 -6 -18 0 -34 C6 -18 14 -10 0 8" fill="#f97316" opacity="0"/><text y="68" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#334155">مصدر حراري</text></g>
   <g id="catch" transform="translate(330 305)"><path d="M-34 -30 L-30 40 H30 L34 -30" fill="#fff" fill-opacity=".4" stroke="#64748b" stroke-width="3"/><rect id="catw" x="-30" y="40" width="60" height="0" fill="#bfdbfe" fill-opacity=".85"/><text y="64" text-anchor="middle" font-size="12" font-weight="800" ${FONT} fill="#334155">الراشح</text></g>
   <g id="flour" transform="translate(70 70)" style="cursor:grab"><rect x="-34" y="-26" width="68" height="52" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#92400e">دقيق</text></g>
   <g id="sugar" transform="translate(160 70)" style="cursor:grab"><rect x="-34" y="-26" width="68" height="52" rx="10" fill="#f1f5f9" stroke="#64748b" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#334155">سكر</text></g>
   <g id="wait" transform="translate(470 40)" style="cursor:pointer"><rect x="-44" y="-18" width="88" height="36" rx="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#075985">انتظار ⏳</text></g>`
   + bk('A',110,'بيكر الدقيق') + bk('B',220,'بيكر السكر').replace('translate(220 250)','translate(215 250)');
  // تحريك أماكن: A و B
  const A=$('#A',svg), B=$('#B',svg); A.setAttribute('transform','translate(90 250)'); B.setAttribute('transform','translate(205 250)');
  const S={ A:{water:0,flour:false,stirred:false,settled:false,filtered:false}, B:{water:0,sugar:false,stirred:false,filtered:false,evap:false} };
  const lvl=(id,h)=>{ const w=$('#'+id+'w',svg); w.setAttribute('y',46-h); w.setAttribute('height',h); };
  lvl('A',66); lvl('B',66); S.A.water=66; S.B.water=66;
  const parts=(id,n,col,cls,spread)=>{ const g=$('#'+id+'p',svg); g.innerHTML=''; for(let i=0;i<n;i++){ const x=-34+Math.random()*68, y=-14+Math.random()*(spread||56); g.appendChild(kit.el('circle',{cx:x,cy:y,r:2.2,fill:col,class:cls})); } };
  const homeA={x:90,y:250}, homeB={x:205,y:250};
  const place=(node,home)=>kit.glide(node,home,null,300);
  /* دقيق / سكر */
  kit.tool(svg,$('#flour',svg),{x:90,y:250,r:90},()=>{ if(api.cur()!=='s1'){ api.wrongStep(); return; } S.A.flour=true; parts('A',70,'#d6b46a','fl',60); $('#Aw',svg).setAttribute('fill','#e7d8b0'); api.complete('s1'); });
  $('#A',svg).addEventListener('click',()=>{ if(api.cur()==='s2'&&S.A.flour){ S.A.stirred=true; api.complete('s2'); } else if(api.cur()==='s6'&&S.B.sugar&&!S.B.stirred){ } });
  kit.tool(svg,$('#sugar',svg),{x:205,y:250,r:90},()=>{ if(api.cur()!=='s5'){ api.wrongStep(); return; } S.B.sugar=true; parts('B',30,'#f8fafc','sg',40); api.hint('أضيف السكر. الآن حرّك البيكر (اضغط عليه).'); });
  $('#B',svg).addEventListener('click',()=>{ if(api.cur()==='s5'&&S.B.sugar&&!S.B.stirred){ S.B.stirred=true; kit.anim(1400,(e,k)=>{ $('#Bp',svg).setAttribute('opacity',1-k); },()=>{ $('#Bp',svg).innerHTML=''; $('#Bw',svg).setAttribute('fill','#dbeafe'); api.complete('s5'); }); } });
  $('#wait',svg).onclick=()=>{ if(api.cur()!=='s3'){ api.wrongStep(); return; } if(S.A.settled) return; S.A.settled=true;
    kit.anim(2400,(e,k)=>{ $('#Ap',svg).querySelectorAll('circle').forEach((c,i)=>{ const y0=+c.dataset.y0||(c.dataset.y0=c.getAttribute('cy'),+c.dataset.y0); c.setAttribute('cy',+y0+(52-y0)*k*(.55+(i%5)/10)); }); },()=>{ api.complete('s3'); }); };
  /* ترشيح: سحب البيكر إلى القمع */
  const filt=(which)=>{ const st=S[which]; const node=which==='A'?A:B, home=which==='A'?homeA:homeB;
    kit.glide(node,{x:330,y:58},()=> ' rotate(-35)',350);
    setTimeout(()=>{ const f=$('#fres',svg); const catw=$('#catw',svg);
      if(which==='A'){ f.innerHTML=Array.from({length:14},(_,i)=>`<circle cx="${-26+i*4}" cy="${12-Math.abs(i-7)*1.8}" r="2.6" fill="#d6b46a"/>`).join(''); $('#Ap',svg).innerHTML=''; }
      kit.anim(1400,(e,k)=>{ catw.setAttribute('y',40-30*k); catw.setAttribute('height',30*k); catw.setAttribute('fill',which==='A'?'#bfdbfe':'#dbeafe'); lvl(which,66*(1-k)); },()=>{ kit.glide(node,home,()=>' rotate(0)',300); st.filtered=true; api.complete(which==='A'?'s4':'s6'); }); },380); };
  kit.drag(svg,A,{ extra:()=>' rotate(0)', onTap:()=>{}, onDrop:p=>{ if(kit.dist(p,{x:330,y:140})<90){ if(api.cur()!=='s4'){ api.wrongStep(); return false; } filt('A'); return true; } return false; } });
  kit.drag(svg,B,{ extra:()=>' rotate(0)', onTap:()=>{ if(api.cur()==='s5') $('#B',svg).dispatchEvent(new Event('click')); }, onDrop:p=>{ if(kit.dist(p,{x:330,y:140})<90){ if(api.cur()!=='s6'){ api.wrongStep(); return false; } filt('B'); return true; } if(kit.dist(p,{x:520,y:260})<90){ if(api.cur()!=='s7'){ api.wrongStep(); return false; } heat(); return true; } return false; } });
  const heat=()=>{ kit.glide(B,{x:520,y:250},()=>' rotate(0)',350); $('#flame',svg).setAttribute('opacity','1'); lvl('B',66);
    setTimeout(()=>{ $('#Bw',svg).setAttribute('fill','#bfdbfe'); kit.anim(2600,(e,k)=>{ lvl('B',66*(1-k)); },()=>{ $('#Bp',svg).innerHTML=Array.from({length:22},(_,i)=>`<circle cx="${-22+(i%11)*4.4}" cy="${60-Math.floor(i/11)*5}" r="2.4" fill="#f8fafc" stroke="#94a3b8" stroke-width=".6"/>`).join(''); $('#Bp',svg).setAttribute('opacity','1'); $('#flame',svg).setAttribute('opacity','0'); api.complete('s7'); }); },400); };
  $('#burner',svg).onclick=()=>{ if(api.cur()==='s7') api.hint('اسحب بيكر السكر فوق مصدر الحرارة.'); else api.wrongStep(); };
  const t=kit.onStep(stage,api,{ s8:()=>kit.ask(api,'q8','أي المخلوطين متجانس (محلول)؟',['السكر في الماء','الدقيق في الماء','كلاهما','لا أحد منهما'],0,'s8','لاحظ أيهما لم تُميَّز مكوناته ولم ينفصل بالترشيح.') });
  return {destroy(){ clearInterval(t); }};
};
})();
