/* lab.js — قشرة المختبر التفاعلي: الخطوات، التنبيهات، الاختبار القصير، حفظ الإنجاز + أدوات السحب والإفلات المشتركة */
(function(){
'use strict';
const C=window.Chem, $=C.$, $$=C.$$;
const NS='http://www.w3.org/2000/svg';

/* ---------- أدوات مشتركة للمشاهد ---------- */
const kit=C.kit={};
kit.svgPoint=(svg,e)=>{ const pt=svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; const m=svg.getScreenCTM(); return m?pt.matrixTransform(m.inverse()):{x:0,y:0}; };
kit.el=(tag,attrs,html)=>{ const e=document.createElementNS(NS,tag); for(const k in (attrs||{})) e.setAttribute(k,attrs[k]); if(html) e.innerHTML=html; return e; };
kit.anim=(ms,fn,done)=>{ const t0=performance.now(); let raf; const step=t=>{ const k=Math.min(1,(t-t0)/ms); fn(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,k); if(k<1) raf=requestAnimationFrame(step); else if(done) done(); }; raf=requestAnimationFrame(step); return ()=>cancelAnimationFrame(raf); };
kit.dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* سحب عنصر SVG: onTap عند النقر البسيط، onDrop(point) تعيد true لقبول الإفلات */
kit.drag=function(svg,node,o){
  let start=null, moved=false, base={x:0,y:0}, enabled=true;
  const getT=()=>{ const t=node.getAttribute('transform')||''; const m=t.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/); return m?{x:+m[1],y:+m[2]}:{x:0,y:0}; };
  node.style.cursor='grab'; node.style.touchAction='none'; node.classList.add('dragger');
  node.addEventListener('pointerdown',e=>{ if(o.enabled&&!o.enabled()) { if(o.onBlocked) o.onBlocked(); return; } e.preventDefault(); node.setPointerCapture(e.pointerId); start=kit.svgPoint(svg,e); base=getT(); moved=false; if(o.onStart) o.onStart(base); });
  node.addEventListener('pointermove',e=>{ if(!start) return; const p=kit.svgPoint(svg,e); const dx=p.x-start.x, dy=p.y-start.y; if(!moved&&Math.hypot(dx,dy)<6) return; moved=true;
    const np={x:base.x+dx,y:base.y+dy}; node.setAttribute('transform',`translate(${np.x} ${np.y})`+(o.extra?o.extra():'')); if(o.onMove) o.onMove(p,np,e); });
  const end=e=>{ if(!start) return; const p=kit.svgPoint(svg,e); const wasMoved=moved; start=null;
    try{ node.releasePointerCapture(e.pointerId); }catch(_){}
    if(!wasMoved){ if(o.onTap) o.onTap(node); return; }
    const ok=o.onDrop?o.onDrop(p,getT()):false; if(!ok&&o.home!==false) kit.glide(node,base,o.extra); };
  node.addEventListener('pointerup',end); node.addEventListener('pointercancel',end);
};
kit.glide=(node,to,extra,ms)=>{ const t=node.getAttribute('transform')||''; const m=t.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/); const from=m?{x:+m[1],y:+m[2]}:{x:0,y:0};
  return kit.anim(ms||280,k=>node.setAttribute('transform',`translate(${from.x+(to.x-from.x)*k} ${from.y+(to.y-from.y)*k})`+(extra?extra():''))); };

/* ---------- فتح مختبر ---------- */
C.lab={};
C.lab.open=function(root,lab,opt){
  let cur=0, done=[], scene=null, finished=false;
  const steps=lab.steps;
  root.innerHTML=`<div class="labshell fade-in">
    <div class="labhead"><div class="row" style="align-items:flex-start;gap:12px"><div class="grow"><span class="chip">${lab.kind==='tool'?'أداة تعليمية تفاعلية':'تجربة مختبرية'} — ${lab.pageLabel}</span><h1 style="margin-top:6px">${C.t(lab.title)}</h1><p style="margin:0"><b>الهدف:</b> ${C.t(lab.goal)}</p></div></div>
      <div class="mats" style="margin-top:8px">${lab.materials.map(m=>`<span>${C.t(m)}</span>`).join('')}</div>
      <div class="labtools" style="margin-top:10px"><button class="btn small ghost" id="lb-how">${C.icon('hint',16)} تعليمات</button><button class="btn small ghost" id="lb-rs">${C.icon('reset',16)} إعادة التجربة</button><button class="btn small gray" id="lb-sd">${C.icon('bolt',16)} الصوت: ${C.store.get().settings.sound?'يعمل':'متوقف'}</button></div></div>
    <div class="labgrid"><div class="stepsbox"><h3>${C.icon('list',20)} خطوات العمل</h3><div id="lb-steps"></div></div>
      <div><div class="stage-box" id="lb-stage"></div><div id="lb-panels"></div></div></div>
    <div id="lb-finish"></div></div>`;
  const stageEl=$('#lb-stage',root), panels=$('#lb-panels',root);
  function drawSteps(){
    $('#lb-steps',root).innerHTML=steps.map((s,i)=>`<div class="lstep ${done.includes(s.id)?'ok':i===cur?'cur':'wait'}" data-i="${i}"><span class="nb">${done.includes(s.id)?'✓':C.ar(i+1)}</span><span>${C.t(s.text)}</span></div>`).join('');
    const c=$('.lstep.cur',root); if(c&&c.scrollIntoView&&window.innerWidth>=900) c.scrollIntoView({block:'nearest'});
  }
  let hintT;
  const bar=(msg,cls,ms)=>{ let b=$('.hintbar',stageEl); if(!b){ b=document.createElement('div'); b.className='hintbar'; stageEl.insertBefore(b,stageEl.firstChild); } b.className='hintbar '+(cls||''); b.textContent=C.plain(msg); b.classList.remove('hide'); clearTimeout(hintT); if(ms) hintT=setTimeout(()=>{ if(cur<steps.length) bar(C.plain(steps[cur].text)); else b.classList.add('hide'); },ms); };
  const api={
    stage:stageEl, panels, lab,
    cur:()=>cur<steps.length?steps[cur].id:null,
    isDone:id=>done.includes(id),
    complete(id){ if(finished||steps[cur]?.id!==id) return false; done.push(id); cur++; C.sfx('ok'); drawSteps();
      if(cur>=steps.length){ bar('أحسنت! أنهيتَ خطوات النشاط 🎉','good'); setTimeout(showFinish,700); } else { bar('✓ أحسنت. الخطوة التالية: '+steps[cur].text,'good',2600); } return true; },
    warn(msg){ C.sfx('bad'); bar(msg,'bad',2800); }, good(msg){ bar(msg,'good',2600); }, hint(msg){ bar(msg); },
    wrongStep(){ if(cur<steps.length){ C.sfx('bad'); bar('ليست هذه الخطوة المطلوبة الآن. المطلوب: '+steps[cur].text,'bad',3200); } },
    panel(html){ const d=document.createElement('div'); d.className='panel fade-in'; d.innerHTML=html; panels.appendChild(d); if(window.innerWidth<900){ const r=d.getBoundingClientRect(); if(r.top>window.innerHeight-60) d.scrollIntoView({behavior:'smooth',block:'nearest'}); } return d; },
    clearPanels(){ panels.innerHTML=''; }
  };
  function mount(){ finished=false; cur=0; done=[]; stageEl.innerHTML=''; panels.innerHTML=''; $('#lb-finish',root).innerHTML=''; drawSteps();
    const f=C.labScenes[lab.scene]; if(!f){ stageEl.innerHTML='<p class="center">المشهد غير متوفر</p>'; return; }
    if(scene&&scene.destroy) scene.destroy(); scene=f(stageEl,api,lab)||{}; bar(steps[0].text); }
  function showFinish(){
    finished=true; const box=$('#lb-finish',root);
    box.innerHTML=`<div class="panel fade-in"><h3>${C.icon('eye',20)} المشاهدات والنتائج</h3><ul class="pts">${lab.results.map(r=>`<li>${C.t(r)}</li>`).join('')}</ul>
      <div class="box" style="margin-top:14px"><span class="tag">الاستنتاج</span>${C.t(lab.conclusion)}</div>${lab.teacherNote?`<div class="box note" style="margin-top:14px"><span class="tag">ملاحظة للمدرس</span>${C.t(lab.teacherNote)}</div>`:''}
      <div class="box note" style="margin-top:14px"><span class="tag">السلامة</span>${C.cfg.labDisclaimer}</div></div>
      <div class="panel"><h3>${C.icon('question',20)} اختبر فهمك</h3><div id="lb-quiz"></div></div>`;
    box.scrollIntoView({behavior:'smooth'});
    C.quiz.run($('#lb-quiz',box),lab.quiz,{title:'اختبار قصير: '+lab.title,autostart:true,noshuffle:true,onFinish:r=>{ const d=C.store.get(); d.labs[opt.key]={done:true,score:r.pct,t:Date.now()}; C.store.save(); if(opt.onDone) opt.onDone(); C.toast(C.pick(C.cfg.encouragement.lab),'ok'); }});
  }
  $('#lb-how',root).onclick=()=>{ const m=document.createElement('div'); m.className='modal'; m.innerHTML=`<div><h3>كيف أستخدم هذا النشاط؟</h3><p>${C.t(lab.how)}</p><p class="muted">اتبع الخطوات بالترتيب؛ ستظهر رسالة تنبيه إذا نفّذتَ خطوة في غير موضعها.</p><div class="box note"><span class="tag">السلامة</span>${C.cfg.labDisclaimer}</div><button class="btn" style="margin-top:12px;width:100%">حسناً</button></div>`; document.body.appendChild(m); m.onclick=e=>{ if(e.target===m||e.target.tagName==='BUTTON') m.remove(); }; };
  $('#lb-rs',root).onclick=()=>{ mount(); C.toast('أُعيدت التجربة من البداية'); };
  $('#lb-sd',root).onclick=function(){ const s=C.store.get().settings; s.sound=!s.sound; C.store.save(); this.innerHTML=C.icon('bolt',16)+' الصوت: '+(s.sound?'يعمل':'متوقف'); C.sfx('ok'); };
  mount();
};
})();
