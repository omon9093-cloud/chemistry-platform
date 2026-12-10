/* m3.js — مشاهد مختبر الصف الثالث المتوسط (مبنية على البيانات: lab.cfg).
   orbbuild: ملء الأوربيتالات (أوفباو + هوند) — lewisbuild: رمز لويس — pgfind: الدورة والزمرة
   seqorder: ترتيب عناصر — calc: مسائل رقمية بخطوات — ملاحظة: كل خطوة (sN) = عنصر من القائمة */
(function(){
'use strict';
const C=window.Chem, $=C.$, S=C.labScenes;
const AUF=['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p'], NB={s:1,p:3,d:5,f:7}, CAP=k=>2*NB[k.slice(-1)];
const config=z=>{ const out=[]; let r=z; for(const k of AUF){ if(r<=0) break; const t=Math.min(r,CAP(k)); out.push([k,t]); r-=t; } return out; };
const cfgText=z=>config(z).map(([k,e])=>`${k}<sup>${e}</sup>`).join(' ');
const valence=z=>{ const c=config(z), n=Math.max(...c.map(([k])=>+k[0])); return c.filter(([k])=>+k[0]===n).reduce((a,[,e])=>a+e,0); };
const period=z=>Math.max(...config(z).map(([k])=>+k[0]));
const digits=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace('٫','.').replace(',','.').replace('٬','').trim();
C.m3={config,cfgText,valence,period};
const wrap=(stage,html)=>{ const d=document.createElement('div'); d.className='m3box'; d.style.cssText='background:#f8fafc;border-radius:14px;padding:12px;direction:rtl'; d.innerHTML=html; stage.appendChild(d); return d; };
const head=(t,x)=>`<div style="text-align:center;margin-bottom:8px"><div style="font-size:1.5em;font-weight:800;color:#0f172a">${t}</div><div class="muted" style="font-size:.9em">${x||''}</div></div>`;

/* 1) بناء الترتيب الإلكتروني على الأوربيتالات */
S.orbbuild=function(stage,api,lab){
  const T=lab.cfg.targets; let ti=0, occ, placed;
  const rowsTo=k=>AUF.slice(0,AUF.indexOf(k)+1);
  const box=wrap(stage,''); 
  const init=()=>{ const z=T[ti].z; const last=config(z).slice(-1)[0][0]; const rows=AUF.slice(0,Math.max(AUF.indexOf(last)+2,3)); occ={}; rows.forEach(k=>occ[k]=new Array(NB[k.slice(-1)]).fill(0)); placed=0; draw(); };
  const next=()=>{ for(const k of AUF){ if(!occ[k]) break; if(occ[k].reduce((a,b)=>a+b,0)<CAP(k)){ let i=occ[k].indexOf(0); if(i<0) i=occ[k].indexOf(1); return [k,i]; } } return null; };
  function draw(){ const t=T[ti], rows=Object.keys(occ).reverse();
    box.innerHTML=head(`العنصر ${t.name?t.name+' ':''}(${t.sym}) — العدد الذري ${t.z}`,`ضع ${t.z} إلكتروناً بالنقر على الأوربيتالات (مبدأ أوفباو ثم قاعدة هوند). وُضع: ${placed} من ${t.z}`)+
    `<div style="display:flex;flex-direction:column;gap:6px;align-items:center">`+rows.map(k=>`<div style="display:flex;align-items:center;gap:6px"><b style="width:34px;text-align:center;font-size:1.05em">${k}</b>${occ[k].map((v,i)=>`<button class="ob" data-k="${k}" data-i="${i}" style="width:44px;height:44px;border:2px solid #b45309;background:#fff8d6;border-radius:6px;font-size:1.3em;font-weight:800;color:#dc2626;cursor:pointer">${v===0?'':v===1?'↑':'↑↓'}</button>`).join('')}</div>`).join('')+`</div>
    <div style="text-align:center;margin-top:10px"><button class="btn small ghost" id="ob-h">تلميح</button> <button class="btn small ghost" id="ob-r">إعادة العنصر</button></div><div id="ob-t" style="text-align:center;margin-top:8px;font-weight:700"></div>`;
    $$('.ob',box).forEach(b=>b.onclick=()=>click(b.dataset.k,+b.dataset.i)); $('#ob-r',box).onclick=init;
    $('#ob-h',box).onclick=()=>{ const n=next(); if(n) api.hint('المستوى الذي يُملأ الآن حسب أوفباو: '+n[0]+(occ[n[0]].some(v=>v===0)?' — ضع إلكتروناً مفرداً في أوربيتال فارغ (هوند).':' — ازدوج الآن في أوربيتال فيه إلكترون واحد.')); }; }
  const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
  function click(k,i){ const sid='s'+(ti+1); if(api.cur()!==sid) return api.wrongStep(); const n=next(); if(placed>=T[ti].z||!n) return;
    if(k!==n[0]) return api.warn('مبدأ أوفباو: تُملأ المستويات من الأوطأ إلى الأعلى طاقة؛ المطلوب الآن المستوى '+n[0]+'.');
    if(i!==n[1]){ const free=occ[k].indexOf(0)>=0; return api.warn(free?'قاعدة هوند: لا تزدوج الإلكترونات قبل أن يشغل كل أوربيتال إلكتروناً مفرداً.':'ضع الإلكترون في أوربيتال فيه إلكترون واحد لإكمال الازدواج.'); }
    occ[k][i]++; placed++; C.sfx('ok'); draw();
    if(placed===T[ti].z){ const z=T[ti].z; $('#ob-t',box).innerHTML=`✓ الترتيب الإلكتروني: <span class="chem">${cfgText(z)}</span>`; api.complete(sid); if(ti<T.length-1){ ti++; setTimeout(init,1400); } } }
  init();
  return {destroy(){}};
};

/* 2) رمز لويس */
S.lewisbuild=function(stage,api,lab){
  const T=lab.cfg.targets; let ti=0, dots;
  const box=wrap(stage,'');
  const init=()=>{ dots=[[0,0],[0,0],[0,0],[0,0]]; draw(); };
  const pos=(s,j)=>{ const cx=130,cy=100,o=(j?1:-1)*9; return s===0?[cx+o,cy-48]:s===2?[cx+o,cy+44]:s===1?[cx+52,cy-2+o]:[cx-52,cy-2+o]; };
  function draw(){ const t=T[ti], tot=dots.flat().reduce((a,b)=>a+b,0);
    let svg=`<svg viewBox="0 0 260 200" style="max-width:300px;width:100%"><text x="130" y="112" text-anchor="middle" font-size="40" font-weight="800" font-family="Cambria,serif" fill="#0f172a">${t.sym}</text>`;
    for(let s=0;s<4;s++) for(let j=0;j<2;j++){ const [x,y]=pos(s,j); svg+=`<circle class="lw" data-s="${s}" data-j="${j}" cx="${x}" cy="${y}" r="${dots[s][j]?6:7}" fill="${dots[s][j]?'#e11d48':'#fff'}" stroke="#e11d48" stroke-width="${dots[s][j]?1:1.5}" stroke-dasharray="${dots[s][j]?'':'3 2'}" style="cursor:pointer"/>`; }
    svg+='</svg>';
    box.innerHTML=head(`${t.name?t.name+' ':''}(${t.sym}) — العدد الذري ${t.z}`,`الترتيب الإلكتروني: <span class="chem">${cfgText(t.z)}</span>`)+`<div style="text-align:center">${svg}</div><div style="text-align:center"><button class="btn" id="lw-ok">تحقق من رمز لويس</button> <button class="btn small ghost" id="lw-r">مسح</button><div id="lw-t" style="margin-top:8px;font-weight:700">النقاط الموضوعة: ${tot}</div></div>`;
    $$('.lw',box).forEach(c=>c.onclick=()=>{ const s=+c.dataset.s,j=+c.dataset.j; if(j===1&&!dots[s][0]){ dots[s][0]=1; } else dots[s][j]=dots[s][j]?0:1; draw(); });
    $('#lw-r',box).onclick=init; $('#lw-ok',box).onclick=()=>{ const sid='s'+(ti+1); if(api.cur()!==sid) return api.wrongStep(); const v=valence(t.z);
      if(tot!==v) return api.warn(`عدد النقاط يساوي عدد إلكترونات الغلاف الخارجي؛ هنا ${v} (آخر مستوى رئيسي n=${period(t.z)}).`);
      const sides=dots.map(d=>d[0]+d[1]); if(v<=4&&sides.some(x=>x>1)&&sides.filter(x=>x>0).length<v) return api.warn('وزّع النقاط فرادى على الجهات الأربع أولاً (لا تزيد على نقطتين في الجهة).');
      C.sfx('ok'); api.complete(sid); if(ti<T.length-1){ ti++; setTimeout(init,900); } }; }
  const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
  init(); return {destroy(){}};
};

/* 3) الدورة والزمرة من الترتيب الإلكتروني */
S.pgfind=function(stage,api,lab){
  const T=lab.cfg.targets; let ti=0, sel;
  const box=wrap(stage,''); const G=['IA','IIA','IIIA','IVA','VA','VIA','VIIA','VIIIA (صفر)'];
  const init=()=>{ sel={p:null,g:null}; draw(); };
  const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
  function draw(){ const t=T[ti];
    box.innerHTML=head(`${t.name?t.name+' ':''}(${t.sym}) — العدد الذري ${t.z}`,`الترتيب الإلكتروني: <span class="chem">${cfgText(t.z)}</span>`)+
    `<div><b>الدورة:</b> `+[1,2,3,4].map(n=>`<button class="btn small ${sel.p===n?'':'ghost'}" data-p="${n}">${n}</button>`).join(' ')+`</div><div style="margin-top:8px"><b>الزمرة:</b> `+G.map((g,i)=>`<button class="btn small ${sel.g===i?'':'ghost'}" data-g="${i}">${g}</button>`).join(' ')+`</div><div style="text-align:center;margin-top:12px"><button class="btn" id="pg-ok">تحقق</button></div>`;
    $$('[data-p]',box).forEach(b=>b.onclick=()=>{ sel.p=+b.dataset.p; draw(); }); $$('[data-g]',box).forEach(b=>b.onclick=()=>{ sel.g=+b.dataset.g; draw(); });
    $('#pg-ok',box).onclick=()=>{ const sid='s'+(ti+1); if(api.cur()!==sid) return api.wrongStep(); const P=period(t.z), g=valence(t.z)-1;
      if(sel.p!==P) return api.warn('رقم الدورة = أعلى رقم لمستوى الطاقة الرئيسي (n) في الترتيب الإلكتروني.');
      if(sel.g!==g) return api.warn('رقم الزمرة = عدد إلكترونات الغلاف الخارجي (المستوى الرئيسي الأخير) = '+valence(t.z)+'.');
      C.sfx('ok'); api.complete(sid); if(ti<T.length-1){ ti++; setTimeout(init,900); } }; }
  init(); return {destroy(){}};
};

/* 4) ترتيب عناصر قائمة: lab.cfg.sets=[{title,items:[بالترتيب الصحيح],hint}] */
S.seqorder=function(stage,api,lab){
  const Sx=lab.cfg.sets; let si=0, pick;
  const box=wrap(stage,''); const rnd=a=>{ const r=a.slice(); for(let i=r.length-1;i>0;i--){ const j=(i*7+3)%(i+1); [r[i],r[j]]=[r[j],r[i]]; } if(r.join()===a.join()) r.reverse(); return r; };
  const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
  const init=()=>{ pick=[]; draw(); };
  function draw(){ const s=Sx[si], sh=rnd(s.items);
    box.innerHTML=head(s.title,'انقر العناصر بالترتيب المطلوب')+`<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">`+sh.map(it=>`<button class="btn ${pick.includes(it)?'':'ghost'}" data-i="${C.esc(it)}" ${pick.includes(it)?'disabled':''}>${it}</button>`).join('')+`</div><div style="text-align:center;margin-top:12px;font-weight:800;min-height:28px">${pick.map((x,i)=>(i?' ‹ ':'')+x).join('')}</div><div style="text-align:center"><button class="btn small ghost" id="sq-r">مسح</button></div>`;
    $$('[data-i]',box).forEach(b=>b.onclick=()=>{ const sid='s'+(si+1); if(api.cur()!==sid) return api.wrongStep(); const it=b.dataset.i, want=s.items[pick.length];
      if(it!==want) return api.warn(s.hint||'ليس هذا هو العنصر التالي في الترتيب.'); pick.push(it); C.sfx('ok'); draw();
      if(pick.length===s.items.length){ api.complete(sid); if(si<Sx.length-1){ si++; setTimeout(init,1000); } } });
    $('#sq-r',box).onclick=init; }
  init(); return {destroy(){}};
};

/* 5) مسائل رقمية: lab.cfg.problems=[{q,ans,tol,unit,steps:[...],ok}] */
S.calc=function(stage,api,lab){
  const P=lab.cfg.problems; let pi=0, tries=0;
  const box=wrap(stage,''); const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
  function draw(){ const p=P[pi];
    box.innerHTML=head('مسألة '+(pi+1)+' من '+P.length,'')+`<div style="font-size:1.1em;line-height:2;background:#fff;border-radius:10px;padding:10px">${C.t(p.q)}</div><div style="text-align:center;margin-top:10px"><input id="cl-i" inputmode="decimal" placeholder="اكتب الناتج (بالأرقام العربية أو الإنجليزية)" style="padding:10px;border:2px solid #cbd5e1;border-radius:10px;font:inherit;width:70%"> <span>${C.esc(p.unit||'')}</span></div><div style="text-align:center;margin-top:8px"><button class="btn" id="cl-ok">تحقق</button> <button class="btn small ghost" id="cl-h">أظهر خطوات الحل</button></div><div id="cl-s" style="margin-top:8px"></div>`;
    $('#cl-ok',box).onclick=check; $('#cl-i',box).onkeydown=e=>{ if(e.key==='Enter') check(); };
    $('#cl-h',box).onclick=()=>{ $('#cl-s',box).innerHTML='<ol style="line-height:2">'+p.steps.map(s=>'<li>'+C.t(s)+'</li>').join('')+'</ol>'; }; }
  function check(){ const sid='s'+(pi+1); if(api.cur()!==sid) return api.wrongStep(); const p=P[pi], v=parseFloat(digits($('#cl-i',box).value));
    if(isNaN(v)) return api.warn('اكتب رقماً.'); const tol=p.tol==null?Math.abs(p.ans)*0.01+1e-9:p.tol;
    if(Math.abs(v-p.ans)<=tol){ C.sfx('ok'); $('#cl-s',box).innerHTML='<div class="box" style="background:#ecfdf5"><b>✓ صحيح.</b><ol style="line-height:2">'+p.steps.map(s=>'<li>'+C.t(s)+'</li>').join('')+'</ol></div>'; api.complete(sid); if(pi<P.length-1){ pi++; setTimeout(draw,1800); } }
    else { tries++; api.warn(tries>1?'راجع خطوات الحل بالضغط على «أظهر خطوات الحل».':'الناتج غير صحيح، تأكد من القانون والوحدات ثم حاول مجدداً.'); } }
  draw(); return {destroy(){}};
};
/* 6) مصنِّف عام بالسحب: lab.cfg = إعدادات C.binSort */
S.m3sort=function(stage,api,lab){ const t=C.binSort(stage,api,lab.cfg); return {destroy(){ clearInterval(t); }}; };

/* 7) كشف اللهب: lab.cfg.metals=[{id,name,color,hex}], lab.cfg.rounds=[id,...] ؛ كل جولة = خطوة */
S.flametest=function(stage,api,lab){
  const M=lab.cfg.metals, R=lab.cfg.rounds; let ri=0, shown=false;
  const box=wrap(stage,''); const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
  const flame=(hex,on)=>`<svg viewBox="0 0 200 220" style="max-width:220px;width:100%"><rect x="85" y="150" width="30" height="60" fill="#94a3b8"/><rect x="70" y="205" width="60" height="10" rx="4" fill="#475569"/>${on?`<path d="M100 150 Q60 100 92 40 Q104 80 128 64 Q150 110 108 150 Z" fill="${hex}" opacity=".9"/><path d="M100 148 Q82 118 98 92 Q112 116 116 136 Z" fill="#fff" opacity=".6"/>`:`<path d="M100 150 Q88 130 100 112 Q112 130 100 150 Z" fill="#60a5fa" opacity=".8"/>`}</svg>`;
  const draw=()=>{ const m=M.find(x=>x.id===R[ri]);
    box.innerHTML=head('الجولة '+(ri+1)+' من '+R.length,'مركب مجهول يُدخَل في لهب مصباح بنزن (محاكاة للمشاهدة فقط)')+`<div style="text-align:center">${flame(m.hex,shown)}</div>`+
    (shown?`<div style="text-align:center;font-weight:800;margin:6px 0">لون اللهب: ${m.color}</div><div style="text-align:center">`+M.map(x=>`<button class="btn small ghost" data-m="${x.id}">${x.name}</button>`).join(' ')+`</div><div style="text-align:center;margin-top:6px" class="muted">أي فلز يحتويه المركب؟</div>`
      :`<div style="text-align:center;margin-top:10px"><button class="btn" id="fl-go">أدخل المركب في اللهب</button></div>`);
    if(!shown) $('#fl-go',box).onclick=()=>{ const sid='s'+(ri+1); if(api.cur()!==sid) return api.wrongStep(); shown=true; C.sfx('ok'); draw(); };
    else $$('[data-m]',box).forEach(b=>b.onclick=()=>{ const sid='s'+(ri+1); if(api.cur()!==sid) return api.wrongStep();
      if(b.dataset.m!==m.id) return api.warn('تأمل لون اللهب: لكل فلز لون مميز (ص43).');
      C.sfx('ok'); api.good('✓ '+m.name+': '+m.color); api.complete(sid); if(ri<R.length-1){ ri++; shown=false; setTimeout(draw,1100); } }); };
  draw(); return {destroy(){}};
};

})();
