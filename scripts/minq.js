/* minq.js — قسم «الأسئلة الوزارية» (الصف الثالث المتوسط). البيانات في data/<stage>/chem/chN/minq.json */
(function(){
'use strict';
const C=window.Chem, V=C.views, $=C.$, $$=C.$$, U=C.ui;
const CATS=[['def','التعاريف'],['why','التعليلات'],['fill','أكمل الفراغات'],['mcq','الاختيار من متعدد'],['tf','صح وخطأ مع التصحيح'],['cmp','المقارنات'],['list','التعداد (اذكر)'],['prop','الخواص الفيزيائية والكيميائية'],['use','الاستعمالات'],['prep','طرائق التحضير والكشف'],['eqn','المعادلات الكيميائية'],['calc','المسائل الحسابية'],['draw','الرسم والتجارب'],['misc','متفرقات وزارية']];
const CN=Object.fromEntries(CATS);
const yrs=q=>(q.years||[]).map(x=>x.y).filter(Boolean);
const rep=q=>(q.years||[]).length;           // التكرار الموثّق فقط
const ans=a=>(a||[]).map(x=>typeof x==='string'?`<p>${C.t(x)}</p>`:(x.fig&&C.fig?`<div class="mq-fig">${C.fig.make(x.fig)}</div>`:'')).join('');
const card=(q,i)=>{
  const yr=(q.years||[]).map(x=>`<span class="mq-tag y">${C.esc(x.y||'')}${x.r?' — '+C.esc(x.r):''}</span>`).join('');
  return `<article class="mq-card" id="${q.id}" data-cat="${q.cat}"><header><span class="mq-n">${C.ar(i+1)}</span><span class="mq-tag">${CN[q.cat]}</span>${yr}${rep(q)>1?`<span class="mq-tag rep">تكرر ${C.ar(rep(q))} مرات (موثّق)</span>`:''}${q.review?'<span class="mq-tag warn">تحتاج مراجعة المدرس</span>':''}</header>
  <div class="mq-q">${C.t(q.q).replace(/\n/g,'<br>')}</div>
  <div class="mq-meta">${q.book?`صفحة الكتاب: ${C.ar(q.book)}`:'صفحة الكتاب: —'} · صفحة ملف الوزاريات: ${[].concat(q.min).map(C.ar).join('، ')} · <span class="muted">${q.id}</span></div>
  <div class="mq-ans" hidden>${ans(q.a)}${q.note?`<div class="box note"><span class="tag">تنبيه للمدرس</span> ${C.t(q.note)}</div>`:''}</div>
  <button class="btn small ghost mq-tg" aria-expanded="false">إظهار الإجابة</button></article>`; };
const docHtml=(ctx,D,withA)=>`<div class="mq-doc"><h2>الأسئلة الوزارية — ${C.esc(ctx.chap.name)}</h2><p class="muted">${C.esc(ctx.stageObj.name)} — ${withA?'مع الإجابات النموذجية (من الكتاب)':'أسئلة فقط'} — ${C.esc(C.cfg.author||'')}</p>`+
  CATS.filter(([k])=>D.questions.some(q=>q.cat===k)).map(([k,t])=>`<h3>${t}</h3>`+D.questions.filter(q=>q.cat===k).map((q,i)=>`<div class="mq-p"><b>${C.ar(i+1)}.</b> ${C.t(q.q)}${(q.years||[]).length?` <small>[${(q.years||[]).map(x=>C.esc((x.y||'')+(x.r?' '+x.r:''))).join('، ')}]</small>`:''}${withA?`<div class="mq-pa">${ans(q.a)}</div>`:''}</div>`).join('')).join('')+'</div>';
V.min=async function(stageId,subjId,chapId,sub,mode){
  const ctx=C.ctx(stageId,subjId,chapId); if(!ctx||!ctx.chap) return V.notfound(); C.setTheme(ctx.chap);
  let D; try{ D=await C.load(ctx.chap.path+'minq.json'); }catch(e){ return V.notfound(); }
  const crumbs=U.chapCrumbs(ctx,'الأسئلة الوزارية');
  if(sub==='doc'){ const wa=mode==='a'; U.page({title:'الأسئلة الوزارية',back:U.chapHref(ctx,'min'),crumbs,body:docHtml(ctx,D,wa)}); return; }
  const used=CATS.filter(([k])=>D.questions.some(q=>q.cat===k));
  const years=[...new Set(D.questions.flatMap(yrs))].sort(), rounds=[...new Set(D.questions.flatMap(q=>(q.years||[]).map(x=>x.r)).filter(Boolean))];
  const pdf=D.pdfDir?`<a class="btn small" href="${D.pdfDir}min-q.pdf" download>${C.icon('download',16)} PDF أسئلة فقط</a><a class="btn small" href="${D.pdfDir}min-a.pdf" download>${C.icon('download',16)} PDF مع الإجابات</a>`:'';
  const st={cat:'',y:'',r:'',q:'',top:false};
  U.page({title:'الأسئلة الوزارية',back:U.chapHref(ctx),crumbs,wide:true,body:`
  <div class="box note" style="margin:6px 0"><span class="tag">المصدر</span> ${C.esc(D.source||'')}</div>
  <div class="mq-bar"><input id="mq-s" type="search" placeholder="ابحث بكلمة في الأسئلة والإجابات…" aria-label="بحث">
   <select id="mq-c" aria-label="نوع السؤال"><option value="">كل الأنواع</option>${used.map(([k,t])=>`<option value="${k}">${t} (${C.ar(D.questions.filter(q=>q.cat===k).length)})</option>`).join('')}</select>
   <select id="mq-y" aria-label="السنة"><option value="">كل السنوات</option>${years.map(y=>`<option>${C.esc(y)}</option>`).join('')}</select>
   <select id="mq-r" aria-label="الدور"><option value="">كل الأدوار</option>${rounds.map(y=>`<option>${C.esc(y)}</option>`).join('')}</select>
   <label class="mq-chk"><input type="checkbox" id="mq-t"> الأكثر تكراراً (موثّق)</label></div>
  <div class="row" style="flex-wrap:wrap;gap:8px;margin:8px 0"><button class="btn small" id="mq-sa">إظهار كل الإجابات</button><button class="btn small ghost" id="mq-ha">إخفاء كل الإجابات</button><button class="btn small ghost" id="mq-all">عرض الكل</button><button class="btn small ghost" id="mq-pq">${C.icon('print',16)} طباعة الأسئلة</button><button class="btn small ghost" id="mq-pa">${C.icon('print',16)} طباعة مع الإجابات</button>${pdf}</div>
  <div class="mq-counts" id="mq-cnt"></div><div id="mq-list"></div>
  ${(D.review||[]).length?`<details class="mq-rev"><summary>قائمة المراجعة (${C.ar(D.review.length)}): أسئلة تعذّر التحقق منها</summary>${D.review.map(r=>`<div class="mq-p"><b>${C.esc(r.id)}</b> — ص${C.ar(r.min)}: ${C.t(r.text||'')}<br><small class="muted">${C.t(r.why||'')}</small></div>`).join('')}</details>`:''}`});
  const draw=()=>{ const n=C.norm(st.q);
    const L=D.questions.filter(q=>(!st.cat||q.cat===st.cat)&&(!st.y||yrs(q).includes(st.y))&&(!st.r||(q.years||[]).some(x=>x.r===st.r))&&(!st.top||rep(q)>1)&&(!n||C.norm(q.q+' '+(q.a||[]).map(x=>typeof x==='string'?x:'').join(' ')).includes(n)));
    $('#mq-cnt').innerHTML=`<b>${C.ar(L.length)}</b> من ${C.ar(D.questions.length)} سؤالاً · `+used.map(([k,t])=>`<span class="mq-tag">${t}: ${C.ar(L.filter(q=>q.cat===k).length)}</span>`).join(' ');
    $('#mq-list').innerHTML=used.map(([k,t])=>{ const g=L.filter(q=>q.cat===k); return g.length?`<h3 class="sec-title">${t}</h3>`+g.map((q,i)=>card(q,i)).join(''):''; }).join('')||'<p class="muted">لا توجد نتائج مطابقة.</p>';
    $$('.mq-tg').forEach(b=>b.onclick=()=>{ const a=b.previousElementSibling.matches('.mq-ans')?b.previousElementSibling:b.parentNode.querySelector('.mq-ans'); a.hidden=!a.hidden; b.textContent=a.hidden?'إظهار الإجابة':'إخفاء الإجابة'; b.setAttribute('aria-expanded',String(!a.hidden)); }); };
  const bind=(id,k,ev)=>$(id).addEventListener(ev||'input',e=>{ st[k]=e.target.type==='checkbox'?e.target.checked:e.target.value; draw(); });
  bind('#mq-s','q'); bind('#mq-c','cat','change'); bind('#mq-y','y','change'); bind('#mq-r','r','change'); bind('#mq-t','top','change');
  const setAll=v=>{ $$('.mq-ans').forEach(a=>a.hidden=!v); $$('.mq-tg').forEach(b=>{ b.textContent=v?'إخفاء الإجابة':'إظهار الإجابة'; }); };
  $('#mq-sa').onclick=()=>setAll(true); $('#mq-ha').onclick=()=>setAll(false);
  $('#mq-all').onclick=()=>{ Object.assign(st,{cat:'',y:'',r:'',q:'',top:false}); ['#mq-s','#mq-c','#mq-y','#mq-r'].forEach(i=>$(i).value=''); $('#mq-t').checked=false; draw(); };
  const pr=a=>{ const w=$('#mq-list'); const old=w.innerHTML; const dv=document.createElement('div'); dv.id='mq-printdoc'; dv.innerHTML=docHtml(ctx,D,a); document.body.appendChild(dv); document.body.classList.add('print-mq'); window.print(); setTimeout(()=>{ dv.remove(); document.body.classList.remove('print-mq'); },500); };
  $('#mq-pq').onclick=()=>pr(false); $('#mq-pa').onclick=()=>pr(true);
  draw();
};
})();
