/* m1c1.js — مشاهد مختبر الصف الأول المتوسط، الفصل الأول (ص6–20) */
(function(){
'use strict';
const C=window.Chem, kit=C.kit, $=C.$, FONT=kit.FONT, S=C.labScenes;
const NS=(w,h)=>kit.el('svg',{viewBox:`0 0 ${w} ${h}`});
const btn=(id,x,y,t,w)=>`<g id="${id}" transform="translate(${x} ${y})" style="cursor:pointer"><rect x="${-(w||150)/2}" y="-20" width="${w||150}" height="40" rx="12" fill="#f97316"/><text y="7" text-anchor="middle" font-size="16" font-weight="800" ${FONT} fill="#fff">${t}</text></g>`;

/* 1) قطرات الماء على ورق الألمنيوم (ص6) */
S.dropsfoil=function(stage,api){
  const svg=NS(640,380); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/><rect x="30" y="170" width="360" height="170" rx="14" fill="#cbd5e1" stroke="#94a3b8" stroke-width="3"/><text x="210" y="326" text-anchor="middle" font-size="13" font-weight="700" ${FONT} fill="#475569">ورق الألمنيوم</text>
  <g id="cup" transform="translate(520 220)"><path d="M-48 -70 L-42 80 Q-42 90 -32 90 H32 Q42 90 42 80 L48 -70" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3.5"/><rect id="cw" x="-44" y="-20" width="88" height="106" fill="#bfdbfe" fill-opacity=".8"/><g id="dye"></g><text y="118" text-anchor="middle" font-size="13" font-weight="800" ${FONT} fill="#334155">كوب ماء</text></g>
  <g id="drops"></g><g id="ctl">${btn('b1',210,60,'ضع 4 قطرات',160)}</g>`;
  const dr=$('#drops',svg); let drops=[];
  const mk=(x,y,r)=>{ const e=kit.el('ellipse',{cx:x,cy:y,rx:r,ry:r*.8,fill:'#60a5fa','fill-opacity':.85,stroke:'#2563eb','stroke-width':2}); dr.appendChild(e); return e; };
  const ctl=$('#ctl',svg); const setBtn=(id,t,w)=>{ ctl.innerHTML=btn(id,210,60,t,w); $('#'+id,svg).onclick=handlers[id]; };
  const handlers={
   b1(){ if(api.cur()!=='s1') return api.wrongStep(); [[120,250],[165,235],[140,285],[185,280]].forEach(p=>drops.push(mk(p[0],p[1],14))); api.complete('s1'); setBtn('b2','اجمع القطرات معاً',170); },
   b2(){ if(api.cur()!=='s2') return api.wrongStep(); const big=mk(150,262,26); drops.forEach(d=>{ kit.anim(500,(e)=>{ d.setAttribute('opacity',1-e); },()=>d.remove()); }); drops=[big]; api.good('اندمجت القطرات في قطرة واحدة أكبر'); api.complete('s2'); setBtn('b3','قسّم القطرة بالعود',170); },
   b3(){ if(api.cur()!=='s3') return api.wrongStep(); const b=drops[0]; b.setAttribute('rx',15); b.setAttribute('ry',12); b.setAttribute('cx',125); const c=mk(190,262,15); drops.push(c); api.good('انقسمت القطرة إلى قطرتين'); api.complete('s3'); setBtn('b4','أضف الصبغة للكوب',170); },
   b4(){ if(api.cur()!=='s4') return api.wrongStep(); const g=$('#dye',svg); let n=0; const id=setInterval(()=>{ n++; for(let i=0;i<6;i++){ const c=kit.el('circle',{cx:-5+Math.random()*10,cy:-18,r:2.6,fill:'#ef4444','fill-opacity':.8}); g.appendChild(c); const tx=(Math.random()-.5)*78, ty=Math.random()*100; kit.anim(1800,k=>{ c.setAttribute('cx',-5+tx*k); c.setAttribute('cy',-18+(ty)*k); }); } if(n>8){ clearInterval(id); $('#cw',svg).setAttribute('fill','#fca5a5'); api.complete('s4'); ctl.innerHTML=''; } },220); },
  };
  setBtn('b1','ضع 4 قطرات',160);
  return kit.onStep(stage,api,{ s5:()=>kit.ask(api,'q5','هل جزيئات المادة تتحرك؟ وما دليلك من النشاط؟',['نعم، فالصبغة انتشرت وحدها في الماء','لا، لأن الماء ساكن','فقط في الغازات','فقط عند التسخين'],0,'s5','انتشار الصبغة من تلقاء نفسها يدل على حركة الجزيئات (ص6–8).') });
};

/* 2) حركة الجزيئات في الحالات الثلاث وأثر الحرارة (ص8–10) */
S.molecules=function(stage,api){
  const svg=NS(640,400); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="400" fill="#f8fafc"/><rect x="30" y="50" width="580" height="260" rx="14" fill="#fff" stroke="#94a3b8" stroke-width="3"/><g id="ps"></g>
  <text id="lab" x="320" y="34" text-anchor="middle" font-size="18" font-weight="800" ${FONT} fill="#0f172a"></text>
  <g id="ctl" transform="translate(320 350)"></g>`;
  const ps=$('#ps',svg), lab=$('#lab',svg), ctl=$('#ctl',svg);
  const N=30; let mode='solid', temp=1, P=[];
  const reset=()=>{ ps.innerHTML=''; P=[]; for(let i=0;i<N;i++){ const c=kit.el('circle',{r:11,fill:'#38bdf8',stroke:'#0369a1','stroke-width':2}); ps.appendChild(c); let x,y,vx=0,vy=0;
      if(mode==='solid'){ x=140+(i%6)*70; y=100+Math.floor(i/6)*40; } else if(mode==='liquid'){ x=70+Math.random()*500; y=180+Math.random()*110; vx=(Math.random()-.5)*2; vy=(Math.random()-.5)*2; } else { x=50+Math.random()*540; y=70+Math.random()*220; vx=(Math.random()-.5)*6; vy=(Math.random()-.5)*6; }
      P.push({c,x,y,hx:x,hy:y,vx,vy,ph:Math.random()*6}); } };
  const names={solid:'الحالة الصلبة: اهتزاز حول مواضع ثابتة',liquid:'الحالة السائلة: اهتزاز وانتقال ودوران',gas:'الحالة الغازية: حركة عشوائية في كل الاتجاهات'};
  const col={solid:'#38bdf8',liquid:'#2dd4bf',gas:'#fb923c'};
  let raf, t=0; const loop=()=>{ t+=.12*temp; P.forEach(p=>{ if(mode==='solid'){ p.x=p.hx+Math.sin(t*3+p.ph)*3*temp; p.y=p.hy+Math.cos(t*3+p.ph)*3*temp; }
      else { const k=temp; p.x+=p.vx*k; p.y+=p.vy*k; const y0=mode==='liquid'?170:62, y1=mode==='liquid'?298:298; if(p.x<45||p.x>595) p.vx*=-1; if(p.y<y0||p.y>y1) p.vy*=-1; p.x=Math.max(45,Math.min(595,p.x)); p.y=Math.max(y0,Math.min(y1,p.y)); if(mode==='liquid'&&Math.random()<.02){ p.vx+=(Math.random()-.5); p.vy+=(Math.random()-.5);} }
      p.c.setAttribute('cx',p.x); p.c.setAttribute('cy',p.y); p.c.setAttribute('fill',mode==='gas'?col.gas:col[mode]); }); raf=requestAnimationFrame(loop); };
  const show=m=>{ mode=m; lab.textContent=names[m]; reset(); };
  const bs=(id,x,t)=>`<g id="${id}" transform="translate(${x} 0)" style="cursor:pointer"><rect x="-70" y="-20" width="140" height="40" rx="12" fill="#0ea5e9"/><text y="7" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#fff">${t}</text></g>`;
  ctl.innerHTML=bs('m1',-200,'صلب')+bs('m2',-50,'سائل')+bs('m3',100,'غاز')+bs('m4',250,'سخّن ▲');
  const need={m1:'s1',m2:'s2',m3:'s3'};
  ['m1','m2','m3'].forEach((id,i)=>$('#'+id,svg).onclick=()=>{ const m=['solid','liquid','gas'][i]; if(api.cur()===need[id]){ show(m); api.complete(need[id]); } else if(api.isDone(need[id])){ show(m); } else api.wrongStep(); });
  $('#m4',svg).onclick=()=>{ if(api.cur()!=='s4') return api.wrongStep(); temp=Math.min(2.6,temp+.6); api.good('ارتفعت الطاقة الحرارية: الجزيئات أسرع'); if(temp>=2.2){ api.complete('s4'); } };
  show('solid'); loop();
  const t0=kit.onStep(stage,api,{ s5:()=>kit.ask(api,'q5','لماذا تتحرك جزيئات الماء الساخن أسرع من الباردة؟',['لأن التسخين يكسبها طاقة حركية','لأن حجمها يكبر','لأن عددها يزيد','لأن الماء يتحول إلى صلب'],0,'s5','ص10.') });
  return {destroy(){ cancelAnimationFrame(raf); clearInterval(t0); }};
};

/* 3) الصبغة في الماء الساخن والبارد (ص10) */
S.dyehotcold=function(stage,api){
  const svg=NS(640,380); stage.appendChild(svg);
  const cup=(id,x,t,c)=>`<g id="${id}" transform="translate(${x} 200)"><path d="M-62 -90 L-54 100 Q-54 112 -42 112 H42 Q54 112 54 100 L62 -90" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3.5"/><rect id="${id}w" x="-58" y="-40" width="116" height="148" fill="${c}" fill-opacity=".7"/><g id="${id}d"></g><text y="140" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#334155">${t}</text><text id="${id}t" y="162" text-anchor="middle" font-size="15" font-weight="800" ${FONT} fill="#0369a1" direction="ltr"></text></g>`;
  svg.innerHTML=`<rect width="640" height="380" fill="#f8fafc"/>`+cup('H',190,'ماء ساخن','#fecaca')+cup('K',450,'ماء بارد','#bfdbfe')+`<g id="ctl">${btn('go',320,40,'ابدأ',150)}</g>`;
  const ctl=$('#ctl',svg); let fin=0; const times={H:4,K:12};
  const setBtn=(t)=>{ ctl.innerHTML=btn('go',320,40,t,190); $('#go',svg).onclick=go; };
  const go=()=>{ if(api.cur()==='s1'){ api.complete('s1'); setBtn('أضف قطرة صبغة'); }
    else if(api.cur()==='s2'){ ['H','K'].forEach(id=>{ const c=kit.el('circle',{cx:0,cy:-40,r:5,fill:'#dc2626'}); $('#'+id+'d',svg).appendChild(c); kit.anim(500,k=>c.setAttribute('cy',-40+40*k)); }); api.complete('s2'); setBtn('راقب الانتشار'); }
    else if(api.cur()==='s3'){ ctl.innerHTML=''; ['H','K'].forEach(id=>{ const g=$('#'+id+'d',svg); g.innerHTML=''; for(let i=0;i<30;i++){ const c=kit.el('circle',{cx:0,cy:0,r:3,fill:'#dc2626','fill-opacity':.7}); g.appendChild(c); const tx=(Math.random()-.5)*104, ty=Math.random()*130-30; const T=times[id]*1000/2; kit.anim(T,(e)=>c.setAttribute('transform',`translate(${tx*e} ${ty*e})`)); }
        kit.anim(times[id]*500,(e)=>{ $('#'+id+'t',svg).textContent=(e*times[id]).toFixed(1)+' ث'; },()=>{ $('#'+id+'t',svg).textContent=times[id]+' ث'; if(++fin===2) api.complete('s3'); }); }); }
    else api.wrongStep(); };
  setBtn('اسكب الماء في الكوبين');
  return kit.onStep(stage,api,{ s4:()=>kit.ask(api,'q4','في أي الكوبين انتشرت الصبغة أسرع؟',['الكوب الذي فيه الماء الساخن','الكوب الذي فيه الماء البارد','بالسرعة نفسها','لم تنتشر'],0,'s4','راجع ص10.'),
    s5:()=>kit.ask(api,'q5','ما تفسير ذلك؟',['اكتسبت جزيئات الماء الساخن طاقة حركية فتحركت أسرع','الماء الساخن أخف وزناً فقط','الصبغة تذوب في الساخن فقط','لا يوجد تفسير'],0,'s5','ص10.') });
};

/* 4) اختر طريقة الفصل */
S.sepchoose=function(stage,api){
  const t=C.binSort(stage,api,{ items:[
    ['الرمل والماء','f','ص12: مادة صلبة غير ذائبة'],['الطباشير والماء','f','ص12'],
    ['الزيت والماء','s','ص13: اختلاف الكثافة'],
    ['الملح من مياه البحر','e','ص13: حقول الملح'],
    ['بلازما الدم','c','ص14: الطرد المركزي'],['الزبدة من الحليب','c','ص14'],['الماء من الملابس في الغسالة','c','ص14'],
    ['السكر من عصير قصب السكر','k','ص14: البلورة']],
    bins:[['f','الترشيح','#dbeafe','#3b82f6'],['s','قمع الفصل','#fef3c7','#f59e0b'],['e','التبخير','#dcfce7','#22c55e'],['c','الطرد المركزي','#ede9fe','#8b5cf6'],['k','التبلور','#fee2e2','#ef4444']],
    hint:'فكّر: هل المادة صلبة غير ذائبة؟ سائلان غير ممتزجين؟ صلب ذائب؟ أم يُفصل بقوة الدوران؟ (ص12–14)',
    asks:[{step:'s2',title:'ما الخاصية التي يعتمد عليها قمع الفصل؟',opts:['الاختلاف في الكثافة','الاختلاف في اللون','مرور التيار الكهربائي','انتشار المكونات في الورقة'],ok:0,wrong:'ص13.'},
          {step:'s3',title:'تُفصل مكونات الحبر الملون بـ:',opts:['الكروماتوغرافيا الورقية','قمع الفصل','الترشيح','التبخير'],ok:0,wrong:'ص15: الانتشار بسرعات مختلفة خلال الورقة.'}] });
  return {destroy(){ clearInterval(t); }};
};

/* 5) التحليل الكهربائي للماء (ص15) */
S.electrolysis=function(stage,api){
  const svg=NS(640,420); stage.appendChild(svg);
  svg.innerHTML=`<rect width="640" height="420" fill="#f8fafc"/>
  <g id="bat" transform="translate(320 56)"><rect x="-60" y="-22" width="120" height="44" rx="8" fill="#334155"/><text x="-40" y="7" font-size="22" font-weight="800" fill="#fca5a5">−</text><text x="40" y="7" font-size="22" font-weight="800" fill="#86efac" text-anchor="end">+</text><text y="5" text-anchor="middle" font-size="12" font-weight="800" ${FONT} fill="#fff">بطارية</text></g>
  <path id="w1" d="M260 56 H190 V190" fill="none" stroke="#64748b" stroke-width="4"/><path id="w2" d="M380 56 H450 V190" fill="none" stroke="#64748b" stroke-width="4"/>
  <rect x="120" y="150" width="400" height="230" rx="16" fill="#fff" fill-opacity=".6" stroke="#475569" stroke-width="3.5"/><rect x="124" y="190" width="392" height="186" rx="12" fill="#bfdbfe" fill-opacity=".7"/>
  <rect x="180" y="190" width="20" height="150" rx="4" fill="#1f2937"/><rect x="440" y="190" width="20" height="150" rx="4" fill="#1f2937"/>
  <text x="190" y="368" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0f172a">الكاثود (−)</text><text x="450" y="368" text-anchor="middle" font-size="14" font-weight="800" ${FONT} fill="#0f172a">الأنود (+)</text>
  <g id="tube1"></g><g id="tube2"></g><text id="l1" x="212" y="172" text-anchor="middle" font-size="12.5" font-weight="800" ${FONT} fill="#0369a1"></text><text id="l2" x="428" y="172" text-anchor="middle" font-size="12.5" font-weight="800" ${FONT} fill="#0369a1"></text>
  <g id="ctl">${btn('go',320,128,'أضف ملح الطعام',180)}</g>`;
  const ctl=$('#ctl',svg); let bub=null, nH=0, nO=0;
  const setBtn=t=>{ ctl.innerHTML=btn('go',320,128,t,200); $('#go',svg).onclick=go; };
  const bubble=(x,cls)=>{ const c=kit.el('circle',{cx:x+(Math.random()-.5)*10,cy:330,r:3+Math.random()*2,fill:'#fff',stroke:'#38bdf8','stroke-width':1.5}); svg.appendChild(c); kit.anim(1600,k=>{ c.setAttribute('cy',330-130*k); c.setAttribute('opacity',1-k*.7); },()=>c.remove()); };
  const go=()=>{ if(api.cur()==='s1'){ $('#w1',svg).setAttribute('stroke','#475569'); api.complete('s1'); setBtn('صل القطبين بالبطارية'); }
    else if(api.cur()==='s2'){ $('#w1',svg).setAttribute('stroke','#f97316'); $('#w2',svg).setAttribute('stroke','#f97316'); api.complete('s2'); setBtn('شغّل التيار'); }
    else if(api.cur()==='s3'){ ctl.innerHTML=''; let k=0; bub=setInterval(()=>{ k++; bubble(190); if(k%2===0) bubble(190); bubble(450); if(k%2===0) nH++; }, 260);
      kit.anim(0,()=>{}); setTimeout(()=>{ clearInterval(bub); $('#l1',svg).textContent='غاز الهيدروجين (حجمان)'; $('#l2',svg).textContent='غاز الأوكسجين (حجم)'; api.complete('s3'); },4200); }
    else api.wrongStep(); };
  setBtn('أضف ملح الطعام');
  const t=kit.onStep(stage,api,{
    s4:()=>kit.ask(api,'q4','أي غاز يتحرر عند الكاثود (القطب السالب)؟',['الهيدروجين','الأوكسجين','النتروجين','الكلور'],0,'s4','ص15.'),
    s5:()=>kit.ask(api,'q5','ما نسبة حجم الهيدروجين إلى الأوكسجين الناتجين؟',['2 : 1','1 : 2','1 : 1','3 : 2'],0,'s5','ص15: حجمان من الهيدروجين وحجم من الأوكسجين.') });
  return {destroy(){ clearInterval(bub); clearInterval(t); }};
};

/* 6) تصنيف المواد (طبيعية/صناعية) ص17 */
S.matsort=function(stage,api){
  const t=C.binSort(stage,api,{ items:[
    ['البترول','n','ص17'],['الهواء','n','ص17'],['الماء','n','ص17'],['الحليب','n','ص17'],['القطن','n','ص17'],
    ['العصائر','d','ص17: مشتقة من مواد طبيعية'],['الأجبان','d','ص17: مشتقة'],
    ['البلاستك','s','ص17: غير متوافرة في الطبيعة'],['الأصباغ','s','ص17'],['النايلون','s','ص17']],
    bins:[['n','طبيعية','#dcfce7','#22c55e'],['d','صناعية مشتقة من طبيعية','#fef3c7','#f59e0b'],['s','صناعية غير متوافرة في الطبيعة','#fee2e2','#ef4444']],
    hint:'هل وُجدت في الطبيعة دون تدخل الإنسان؟ أم صُنعت من مادة طبيعية؟ أم لا توجد في الطبيعة أصلاً؟ (ص17)',
    asks:[{step:'s2',title:'ما المقصود بالمواد الصناعية؟',opts:['مواد تُصنع بتفاعلات كيميائية','مواد توجد في الطبيعة فقط','مواد لا تتفاعل أبداً','مواد غازية فقط'],ok:0,wrong:'ص17.'}] });
  return {destroy(){ clearInterval(t); }};
};

/* 7) المنظفات والمطهرات والمعقمات ص20 */
S.cleaners=function(stage,api){
  const t=C.binSort(stage,api,{ items:[
    ['نزع الأوساخ الصلبة أو السائلة','c','ص20: منظف'],['صابون صلب أو سائل','c','ص20'],
    ['قتل الفايروسات على مقابض الأبواب','d','ص20: مطهر'],['تنظيف المنضدة والنوافذ من الفايروسات','d','ص20'],['تعقيم الحمامات','d','ص20'],
    ['مطهر اليدين','a','ص20: معقم'],['غسول الفم','a','ص20']],
    bins:[['c','منظفات','#dbeafe','#3b82f6'],['d','مطهرات','#fef3c7','#f59e0b'],['a','معقمات','#dcfce7','#22c55e']],
    hint:'المنظفات تنزع الأوساخ، المطهرات تقتل الفايروسات على السطوح، المعقمات على جلد الإنسان (ص20).',
    asks:[{step:'s2',title:'أين تُستعمل المعقمات؟',opts:['على جلد الإنسان','على الأسطح فقط','في السيارات','في الأرض'],ok:0,wrong:'ص20.'}] });
  return {destroy(){ clearInterval(t); }};
};
})();
