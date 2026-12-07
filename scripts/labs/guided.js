/* guided.js — مشاهد الصف الأول المتوسط الموجهة بالبيانات + ملء المدارات + مصنفات */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT, S=C.labScenes;
const btn=(id,x,y,t,w)=>`<g id="${id}" transform="translate(${x} ${y})" style="cursor:pointer"><rect x="${-(w||180)/2}" y="-20" width="${w||180}" height="40" rx="12" fill="#f97316"/><text y="7" text-anchor="middle" font-size="16" font-weight="800" ${FONT} fill="#fff">${t}</text></g>`;
/* مشهد موجّه: lab.stages = [{act, view:{name,args}|html, cap, fly:'out'|'in'}...] والأسئلة lab.asks = {stepId:{title,opts,ok,wrong}} */
S.guided=function(stage,api,lab){
  const box=document.createElement('div'); box.className='gview'; box.style.cssText='background:#f8fafc;border-radius:14px;padding:12px;text-align:center;min-height:300px;position:relative;overflow:hidden';
  box.innerHTML='<div class="gfig" style="min-height:230px;display:flex;align-items:center;justify-content:center"></div><div class="gcap" style="font-weight:800;margin:8px 0;color:#0f172a;min-height:24px"></div><button class="btn gobtn" style="margin:6px auto"></button>';
  stage.appendChild(box); const fig=$('.gfig',box), cap=$('.gcap',box), go=$('.gobtn',box); let idx=0;
  const stagesDef=lab.stages||[];
  const render=(st)=>{ fig.style.opacity=0; setTimeout(()=>{ fig.innerHTML=st.html?st.html:C.fig.make({name:st.view.name,args:st.view.args||{},alt:st.cap||''}); fig.style.transition='opacity .45s'; fig.style.opacity=1; },180); cap.textContent=st.cap||''; };
  const fly=(kind)=>{ const c=document.createElement('div'); c.style.cssText='position:absolute;width:18px;height:18px;border-radius:50%;background:#ef4444;border:2px solid #991b1b;top:42%;'+(kind==='out'?'right:52%':'left:2%')+';transition:all .9s ease;z-index:3'; box.appendChild(c); requestAnimationFrame(()=>{ c.style.right=''; if(kind==='out'){ c.style.right='-4%'; c.style.top='20%'; c.style.opacity='0'; } else { c.style.left='48%'; c.style.top='46%'; } }); setTimeout(()=>c.remove(),1000); };
  const first=stagesDef[0]; if(first&&first.start) render(first.start);
  const nextAct=()=>{ const st=stagesDef[idx]; go.style.display=st?'':'none'; if(st) go.textContent=st.act; };
  const poll=setInterval(()=>{ const st=stagesDef[idx]; const show=!!st&&api.cur()===st.step; go.style.display=show?'':'none'; if(show) go.textContent=st.act; },150);
  go.onclick=()=>{ const st=stagesDef[idx]; if(!st) return; const sid=api.cur(); if(!sid||!/^a/.test(st.step||'')&&false) return;
    if(api.cur()!==st.step){ api.wrongStep(); return; }
    if(st.fly) fly(st.fly); render(st); C.sfx('ok'); idx++; api.complete(st.step); nextAct(); };
  const map={}; Object.keys(lab.asks||{}).forEach(k=>{ const a=lab.asks[k]; map[k]=()=>{ kit.ask(api,'q'+k.slice(1),a.title,a.opts,a.ok,k,a.wrong); }; });
  const t=kit.onStep(stage,api,Object.assign({},map));
  return {destroy(){ clearInterval(t); clearInterval(poll); }};
};

/* ملء المدارات: lab.cfg.targets=[{z,name}] */
S.orbitfill=function(stage,api,lab){
  const T=lab.cfg.targets; let ti=0, cnt=[0,0,0], cap=[2,8,8];
  const svg=kit.el('svg',{viewBox:'0 0 640 400'}); stage.appendChild(svg);
  const draw=()=>{ const t=T[ti]; let h=`<rect width="640" height="400" fill="#f8fafc"/><text x="320" y="34" text-anchor="middle" font-size="20" font-weight="800" ${FONT} fill="#0f172a">${t.name} — العدد الذري ${t.z}</text>`;
    const cx=320, cy=215; [3,2,1].forEach(o=>{ const r=40+o*40; h+=`<circle class="orb" data-o="${o}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#38bdf8" stroke-width="${cnt[o-1]>=cap[o-1]?4:2.5}" stroke-dasharray="${cnt[o-1]>=cap[o-1]?'':'7 5'}" style="cursor:pointer"/><text x="${cx+r*.72+6}" y="${cy-r*.72-4}" font-size="14" font-weight="800" ${FONT} fill="#0369a1">مدار ${o} (${cnt[o-1]}/${cap[o-1]})</text>`;
      for(let j=0;j<cnt[o-1];j++){ const a=-Math.PI/2+2*Math.PI*j/Math.max(cnt[o-1],1); h+=`<circle cx="${cx+r*Math.cos(a)}" cy="${cy+r*Math.sin(a)}" r="8" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>`; } });
    const used=cnt.reduce((a,b)=>a+b,0);
    h+=`<circle cx="${cx}" cy="${cy}" r="24" fill="#22c55e" stroke="#166534" stroke-width="2.5"/><text x="${cx}" y="${cy+5}" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#fff">+${t.z}</text>`;
    h+=`<text x="320" y="384" text-anchor="middle" font-size="14" font-weight="700" ${FONT} fill="#475569">أضفت ${used} من ${t.z} إلكتروناً — اضغط على المدار لإضافة إلكترون</text>`;
    svg.innerHTML=h; svg.querySelectorAll('.orb').forEach(c=>c.addEventListener('click',()=>add(+c.dataset.o))); };
  const add=o=>{ if(api.cur()!=='s'+(ti+1)) return api.wrongStep(); const t=T[ti]; const used=cnt.reduce((a,b)=>a+b,0); if(used>=t.z) return;
    for(let k=0;k<o-1;k++) if(cnt[k]<cap[k]){ api.warn('املأ المدار الأقرب إلى النواة أولاً (ص31).'); return; }
    if(cnt[o-1]>=cap[o-1]){ api.warn('هذا المدار ممتلئ (السعة القصوى '+cap[o-1]+').'); return; }
    cnt[o-1]++; C.sfx('ok'); draw();
    if(cnt.reduce((a,b)=>a+b,0)===t.z){ api.good('✓ التوزيع: '+cnt.filter(x=>x).join(' ، ')); ti++; cnt=[0,0,0]; const done=api.complete('s'+ti); if(ti<T.length) setTimeout(draw,900); } };
  draw();
  return {destroy(){}};
};
})();
