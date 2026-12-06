/* atom.js — محرر الذرة التفاعلي (يُستعمل في «أداة بناء الذرة والأيون» وفي نشاط النتروجين) */
(function(){
'use strict';
const C=window.Chem, F=C.fig, kit=C.kit, $=C.$, $$=C.$$;
const EL=[['H','Hydrogen',1,1],['He','Helium',2,4],['Li','Lithium',3,7],['Be','Beryllium',4,9],['B','Boron',5,11],['C','Carbon',6,12],['N','Nitrogen',7,14],['O','Oxygen',8,16],['F','Fluorine',9,19],['Ne','Neon',10,20],['Na','Sodium',11,23],['Mg','Magnesium',12,24],['Al','Aluminium',13,27],['Si','Silicon',14,28],['P','Phosphorus',15,31],['S','Sulfur',16,32],['Cl','Chlorine',17,35],['Ar','Argon',18,40]];
C.ELEMENTS=EL;
const NOBLE=[2,10,18];

/* قواعد الكتاب (ص9): 1–3 إلكترونات ← تفقد، 5–7 ← تكتسب، 4 ← تساهم، المشبع ← مستقر */
C.ionRule=function(z,e){
  const cfg=F.config(z), v=cfg[cfg.length-1];
  const lost=z-e, gained=e-z;
  const canRemove=()=>{ if(gained>0) return {ok:true}; if(NOBLE.includes(z)) return {ok:false,msg:'العنصر النبيل مستقر؛ غلافه الخارجي مملوء فلا يفقد إلكترونات.'};
    if(v>=1&&v<=3) return lost<v?{ok:true}:{ok:false,msg:'أُزيلت إلكترونات التكافؤ كلها؛ الغلاف الذي تحته أصبح مشبعاً (مستقراً) ولا يحتاج لفقدان المزيد.'};
    if(v===4) return {ok:false,msg:'ذرة غلافها الخارجي 4 إلكترونات تميل إلى المساهمة بها لا إلى الفقدان (ص 9).'};
    return {ok:false,msg:'الذرات التي في غلافها الخارجي (5–7) إلكترونات تميل إلى اكتساب الإلكترونات لا فقدانها (ص 9).'}; };
  const canAdd=()=>{ if(lost>0) return {ok:true}; if(NOBLE.includes(z)) return {ok:false,msg:'العنصر النبيل مستقر؛ غلافه الخارجي مملوء فلا يكتسب إلكترونات.'};
    if(v>=5&&v<=7) return gained<8-v?{ok:true}:{ok:false,msg:'صار الغلاف الخارجي مشبعاً بـ 8 إلكترونات، فلا حاجة لاكتساب المزيد.'};
    if(v===4) return {ok:false,msg:'ذرة غلافها الخارجي 4 إلكترونات تميل إلى المساهمة بها لا إلى الاكتساب (ص 9).'};
    return {ok:false,msg:'الذرات التي في غلافها الخارجي (1–3) إلكترونات تميل إلى فقدانها لا اكتسابها (ص 9).'}; };
  return {canAdd,canRemove,valence:v};
};

/* محرر الذرة: يرسم ذرة في <g> ويدعم إضافة/إزالة الإلكترونات بالسحب أو بالضغط */
C.AtomEditor=function(svg,o){
  const g=kit.el('g',{transform:`translate(${o.cx} ${o.cy}) scale(${o.scale||1.5})`}); svg.appendChild(g);
  let z=o.z||0, e=o.e==null?z:o.e; const R=100;
  const hit=kit.el('circle',{cx:o.cx,cy:o.cy,r:(o.hitR||R)*(o.scale||1.5)/1.5*1.1,fill:'transparent'}); svg.appendChild(hit);
  const api={ get z(){return z}, get e(){return e}, get charge(){return z-e},
    set(nz,ne){ z=nz; e=ne==null?nz:ne; draw(); },
    add(){ const r=C.ionRule(z,e).canAdd(); if(!r.ok){ if(o.onBlocked) o.onBlocked(r.msg); return false; } e++; draw(true); return true; },
    remove(){ const r=C.ionRule(z,e).canRemove(); if(!r.ok){ if(o.onBlocked) o.onBlocked(r.msg); return false; } e--; draw(true); return true; },
    el:g, hit, destroy(){ g.remove(); hit.remove(); } };
  function draw(pop){
    if(!z){ g.innerHTML=''; return; }
    const q=z-e, cs=q===0?'':(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':'-');
    const hotN=Math.abs(q); const a=F.atomG({z,e,charge:cs||undefined,hot:q<0?hotN:0,ghost:q>0?hotN:0});
    g.innerHTML=a.g; if(pop){ g.style.transition='none'; g.animate([{opacity:.6},{opacity:1}],{duration:260}); }
    if(o.onChange) o.onChange(api);
  }
  /* سحب إلكترون من الغلاف الخارجي لإزالته */
  hit.style.touchAction='none'; hit.style.cursor='grab';
  hit.addEventListener('pointerdown',ev=>{ if(!z) return; ev.preventDefault(); hit.setPointerCapture(ev.pointerId); const start=kit.svgPoint(svg,ev); let ghost=null, moved=false;
    const mv=m=>{ const p=kit.svgPoint(svg,m); if(!moved&&kit.dist(p,start)<8) return; moved=true; if(!ghost){ ghost=kit.el('circle',{r:9,fill:'#ec4899',stroke:'#fff','stroke-width':2}); svg.appendChild(ghost); } ghost.setAttribute('cx',p.x); ghost.setAttribute('cy',p.y); };
    const up=u=>{ hit.removeEventListener('pointermove',mv); hit.removeEventListener('pointerup',up); try{hit.releasePointerCapture(u.pointerId);}catch(_){}
      if(ghost){ const p=kit.svgPoint(svg,u); ghost.remove(); if(kit.dist(p,{x:o.cx,y:o.cy})>(o.hitR||R)*(o.scale||1.5)/1.5*1.15) api.remove(); else if(o.onBlocked&&false){} } };
    hit.addEventListener('pointermove',mv); hit.addEventListener('pointerup',up); });
  draw(); return api;
};

/* ---------- مشهد: أداة بناء الذرة والأيون ---------- */
C.labScenes.atom=function(stage,api,lab){
  const svg=kit.el('svg',{viewBox:'0 0 640 380',xmlns:'http://www.w3.org/2000/svg'}); stage.appendChild(svg);
  svg.innerHTML=`<defs><linearGradient id="bgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset="1" stop-color="#cfe9ee" stop-opacity=".2"/></linearGradient></defs><rect width="640" height="380" fill="url(#bgA)"/><text id="ph" x="320" y="180" text-anchor="middle" font-size="22" font-weight="700" fill="#64808a" font-family="Cairo,Tahoma,sans-serif">اختر عنصراً من الجدول أدناه ↓</text>`;
  let ed=null, sel=null, ch1=false, ch2=false;
  const pan=api.panel(`<h3>العناصر (جدول ص 14)</h3><div class="chips" id="ec"></div><div id="ro"></div><div id="chl"></div>`);
  $('#ec',pan).innerHTML=EL.map(x=>`<button class="chipb" data-z="${x[2]}"><span class="chem">${x[0]}</span></button>`).join('');
  const tray=kit.el('g',{transform:'translate(320 340)'}); tray.innerHTML=`<rect x="-120" y="-24" width="240" height="48" rx="24" fill="#fff" stroke="#e4a1c2" stroke-dasharray="5 4"/><text x="-8" y="6" text-anchor="end" font-size="13" font-weight="700" fill="#a43d73" font-family="Cairo,Tahoma,sans-serif">اسحب إلكتروناً إلى الذرة</text>`;
  const src=kit.el('g',{transform:'translate(70 340)'}); src.innerHTML='<circle r="12" fill="#ec4899" stroke="#fff" stroke-width="2"/><text y="4" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">−</text>';
  /* أزرار +/− */
  const btns=kit.el('g'); btns.innerHTML=`<g id="bm" transform="translate(40 190)" style="cursor:pointer"><circle r="26" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><text y="9" text-anchor="middle" font-size="30" font-weight="800" fill="#475569">−</text></g><g id="bp" transform="translate(600 190)" style="cursor:pointer"><circle r="26" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#475569">+</text></g>`;
  const note=m=>api.warn(m);
  function ro(a){
    const z=a.z,e=a.e,q=z-e, el=EL[z-1], cfg=F.config(e), type=q===0?'ذرة متعادلة':q>0?'أيون موجب (كتيون)':'أيون سالب (أنيون)';
    const sym=el[0]+(q===0?'':'^'+(Math.abs(q)>1?Math.abs(q):'')+(q>0?'+':'-'));
    const outer=cfg.length?cfg[cfg.length-1]:0, sat=(outer===8||(cfg.length===1&&outer===2));
    $('#ro',pan).innerHTML=`<div class="readout"><div>البروتونات<b>${z}</b></div><div>الإلكترونات<b>${e}</b></div><div>الشحنة<b dir="ltr">${q>0?'+'+q:q}</b></div></div>
      <div class="card" style="padding:10px;text-align:center"><b style="color:var(--c-dark)">${type}</b> — <span class="chem" style="font-size:1.15em">${C.t('$'+sym+'$').replace(/<[^>]+>/,'').replace(/<\/span>$/,'')||''}</span> (${EL[z-1][1]})<br>التوزيع الإلكتروني: <b dir="ltr">(${cfg.join(' , ')||'—'})</b> — إلكترونات الغلاف الخارجي: <b>${outer}</b> — ${sat?'<span style="color:var(--ok)">الغلاف الخارجي مشبع ✓</span>':'<span class="muted">الغلاف الخارجي غير مشبع</span>'}</div>`;
    if(api.cur()==='s2'&&q>0) api.complete('s2'); else if(api.cur()==='s3'&&q<0) api.complete('s3');
    if(api.cur()==='s4'){ const d1=z===13&&e===10, d2=z===7&&e===10; if(d1&&!ch1){ch1=true;mark(1);} if(d2&&!ch2){ch2=true;mark(2);} if(ch1&&ch2) api.complete('s4'); }
  }
  function mark(n){ const b=$('#c'+n,pan); if(b){ b.style.background='var(--ok-soft)'; b.style.borderColor='var(--ok)'; b.innerHTML+=' ✓'; } api.good('تحدٍّ ناجح! أحسنت ✓'); }
  function challengesUI(){ $('#chl',pan).innerHTML=`<h3 style="margin-top:12px">${C.icon('trophy',20)} تحديان من أسئلة الكتاب (ص 9)</h3><div class="chips"><span class="chipb" id="c1">1) كوّن أيون الألمنيوم ${C.t('$Al^{3+}$')} (العدد الذري 13)</span><span class="chipb" id="c2">2) كوّن أيون النتروجين ${C.t('$N^{3-}$')} (العدد الذري 7)</span></div>`; }
  function pick(z){ if(ed) ed.destroy(); const ph=$('#ph',svg); if(ph) ph.remove(); ed=C.AtomEditor(svg,{cx:320,cy:170,scale:1.55,z,onChange:ro,onBlocked:note});
    $$('.chipb',pan).forEach(b=>b.classList.toggle('sel',+b.dataset.z===z)); sel=z; api.complete('s1'); if(api.cur()==='s4'||ed) { if(api.cur()==='s4') challengesUI(); } }
  C.$$('#ec .chipb',pan).forEach(b=>b.onclick=()=>pick(+b.dataset.z));
  svg.appendChild(tray); svg.appendChild(src); svg.appendChild(btns);
  const need=()=>{ if(!ed){ api.warn('اختر عنصراً أولاً.'); return false; } return true; };
  $('#bp',svg).onclick=()=>{ if(need()) ed.add(); }; $('#bm',svg).onclick=()=>{ if(need()) ed.remove(); };
  kit.drag(svg,src,{onTap:()=>{ if(need()) ed.add(); },onDrop:p=>{ if(!need()) return false; if(kit.dist(p,{x:320,y:170})<120){ ed.add(); } return false; }});
  /* عند الوصول لخطوة التحديات تظهر القائمة */
  const t=setInterval(()=>{ if(!document.body.contains(stage)){ clearInterval(t); return; } if(api.cur()==='s4'&&!$('#c1',pan)) challengesUI(); },400);
  return {destroy(){ clearInterval(t); }};
};
})();
